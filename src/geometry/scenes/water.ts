import * as THREE from 'three';
import { mark } from '../../render/shading';
import type { Pt2 } from '../../types';
import { softNoise } from './noise';

/** Still water in basins and ponds: ripples, reflections, depth by the distance to the shore, ice. */

/** metres from the shore that the map can tell */
const REACH = 3;
export const RINGS = 32;

export interface Sheet {
  ring: Pt2[];
  y: number;
  /** colour at the shore and where it is deep */
  shallow: string;
  deep: string;
  /** strength of the ripples */
  lively: number;
  /** its place in `uHidden` */
  slot?: number;
  /** things that stand in the water: x, z, radius */
  islands?: Array<[number, number, number]>;
}

function shoreDistance(ring: Pt2[], x: number, z: number): number {
  let best = Infinity;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[j], [bx, bz] = ring[i];
    const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    const ex = x - ax - dx * t, ez = z - az - dz * t;
    best = Math.min(best, ex * ex + ez * ez);
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
  }
  return inside ? Math.sqrt(best) : 0;
}

/** One mesh with all sheets; `cell`: texels of the shore map across each. */
export function buildSheets(sheets: Sheet[], cell: number, shared: Record<string, THREE.IUniform>): { mesh: THREE.Mesh; uniforms: WaterUniforms } {
  const cols = Math.ceil(Math.sqrt(sheets.length)), size = cols * cell;
  const map = new Uint8Array(size * size);
  const pos: number[] = [], shore: number[] = [], shallow: number[] = [], deep: number[] = [], kind: number[] = [], index: number[] = [];
  const c = new THREE.Color();
  sheets.forEach((s, n) => {
    const xs = s.ring.map((p) => p[0]), zs = s.ring.map((p) => p[1]);
    const [x0, z0, x1, z1] = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    const span = Math.max(x1 - x0, z1 - z0) * (cell / (cell - 3));
    const [u0, v0] = [(n % cols) * cell, Math.floor(n / cols) * cell];
    let widest = 0;
    for (let j = 0; j < cell; j++)
      for (let i = 0; i < cell; i++) {
        const x = x0 + ((i - 1) / cell) * span, z = z0 + ((j - 1) / cell) * span;
        let d = shoreDistance(s.ring, x, z);
        for (const [ix, iz, r] of s.islands ?? []) d = Math.min(d, Math.max(0, Math.hypot(x - ix, z - iz) - r));
        widest = Math.max(widest, d);
        map[(v0 + j) * size + u0 + i] = Math.min(255, (d / REACH) * 255);
      }
    const base = pos.length / 3;
    const steep = 1 / Math.min(REACH, Math.max(0.25, widest * 0.75));
    for (const [x, z] of s.ring) {
      pos.push(x, s.y, z);
      shore.push((u0 + 1.5 + ((x - x0) / span) * cell) / size, (v0 + 1.5 + ((z - z0) / span) * cell) / size);
      c.set(s.shallow).toArray(shallow, shallow.length);
      c.set(s.deep).toArray(deep, deep.length);
      kind.push(s.lively, steep, s.slot ?? -1);
    }
    for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(s.ring.map(([x, z]) => new THREE.Vector2(x, z)), [])) {
      const up = (s.ring[b][1] - s.ring[a][1]) * (s.ring[d][0] - s.ring[a][0]) - (s.ring[b][0] - s.ring[a][0]) * (s.ring[d][1] - s.ring[a][1]) > 0;
      index.push(base + a, base + (up ? b : d), base + (up ? d : b));
    }
  });
  const shores = new THREE.DataTexture(map, size, size, THREE.RedFormat);
  shores.magFilter = shores.minFilter = THREE.LinearFilter;
  shores.unpackAlignment = 1;
  shores.needsUpdate = true;

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 2));
  g.setAttribute('aShallow', new THREE.Float32BufferAttribute(shallow, 3));
  g.setAttribute('aDeep', new THREE.Float32BufferAttribute(deep, 3));
  g.setAttribute('aWater', new THREE.Float32BufferAttribute(kind, 3));
  g.setIndex(index);

  const uniforms: WaterUniforms = {
    uShore: { value: shores },
    uNoise: { value: softNoise() },
    uFlow: { value: 0 },
    uGust: { value: 0.4 },
    uIce: { value: 0 },
    uRings: { value: Array.from({ length: RINGS }, () => new THREE.Vector3(0, 0, -1)) },
    uRinged: { value: 0 },
    uAround: { value: new THREE.Color('#ffffff') },
    uHidden: { value: new Float32Array(SLOTS) },
    ...shared,
  };
  const mesh = new THREE.Mesh(g, waterMaterial(uniforms));
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

/** One visibility flag per fountain, including the paired bowls and wall fountains. */
export const SLOTS = 40;

export interface WaterUniforms extends Record<string, THREE.IUniform> {
  /** seconds */
  uFlow: { value: number };
  uGust: { value: number };
  uIce: { value: number };
  /** x, z, age in seconds (negative: none) */
  uRings: { value: THREE.Vector3[] };
  uRinged: { value: number };
  /** what trees round about leave of the sky's reflection */
  uAround: { value: THREE.Color };
  uHidden: { value: Float32Array };
}

function waterMaterial(u: WaterUniforms): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.09 });
  mark(mat, 'G_CLEAN', 'G_NO_SNOW');
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec2 aShore;
attribute vec3 aShallow, aDeep, aWater;
uniform float uHidden[ ${SLOTS} ];
varying vec2 vShore, vSpot, vWater;
varying vec3 vShallow, vDeep;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vShore = aShore;
vWater = aWater.xy;
vShallow = aShallow;
vDeep = aDeep;
if ( aWater.z >= 0.0 && uHidden[ int( aWater.z ) ] > 0.5 ) transformed = vec3( 0.0, - 1e4, 0.0 );
vSpot = ( modelMatrix * vec4( position, 1.0 ) ).xz;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vShore, vSpot, vWater;
varying vec3 vShallow, vDeep;
uniform sampler2D uShore, uNoise;
uniform float uFlow, uGust, uIce;
uniform vec3 uRings[ ${RINGS} ];
uniform int uRinged;
uniform vec3 uAround;
vec2 wSlope( vec2 p ) { return texture2D( uNoise, p ).ba - 0.5; }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float wShore = texture2D( uShore, vShore ).r * ${REACH.toFixed(1)};
vec2 wTilt = vec2( 0.0 );
{
  float deep = smoothstep( 0.0, 1.0, wShore * vWater.y );
  if ( uIce > 0.5 ) {
    float drift = texture2D( uNoise, vSpot * 0.07 ).r * 0.65 + texture2D( uNoise, vSpot * 0.23 ).g * 0.35;
    vec3 col = mix( vec3( 0.33, 0.45, 0.5 ), vec3( 0.72, 0.79, 0.82 ), smoothstep( 0.36, 0.66, drift ) );
    float crack = abs( texture2D( uNoise, vSpot * 0.045 + 0.3 ).g - 0.5 );
    col = mix( vec3( 0.82, 0.88, 0.9 ), col, smoothstep( 0.0, 0.006 + fwidth( crack ), crack ) );
    diffuseColor.rgb = mix( vec3( 0.78, 0.83, 0.84 ), col, smoothstep( 0.1, 0.7, wShore ) );
    wTilt = wSlope( vSpot * 0.4 ) * 0.05;
  } else {
    // three trains of ripples that cross each other, longer ones where it is calm
    vec2 spot = vSpot * ( 0.35 + 0.65 * min( 1.0, vWater.x ) );
    vec2 a = spot * 0.21 + uFlow * vec2( 0.021, 0.013 );
    vec2 b = mat2( 0.8, 0.6, - 0.6, 0.8 ) * spot * 0.47 - uFlow * vec2( 0.037, - 0.022 );
    vec2 c = mat2( 0.28, - 0.96, 0.96, 0.28 ) * spot * 1.13 + uFlow * vec2( 0.06, 0.05 );
    wTilt = wSlope( a ) * 0.42 + wSlope( b ) * mat2( 0.8, 0.6, - 0.6, 0.8 ) * 0.34 + wSlope( c ) * mat2( 0.28, - 0.96, 0.96, 0.28 ) * 0.2 * vWater.x;
    wTilt *= vWater.x * ( 0.55 + 0.75 * uGust );
    for ( int i = 0; i < uRinged; i ++ ) {
      float age = uRings[ i ].z;
      if ( age < 0.0 ) continue;
      vec2 from = vSpot - uRings[ i ].xy;
      float r = length( from ), away = ( r - 0.2 - age * 0.42 ) / 0.09;
      wTilt += from / max( r, 0.01 ) * away * exp( - away * away ) * 0.5 * ( 1.0 - age / 2.6 );
    }
    diffuseColor.rgb = mix( vShallow, vDeep, deep );
    // light that the ripples gather on the floor
    vec2 bent = vSpot + wTilt * 0.5;
    float net = 1.0 - abs( texture2D( uNoise, bent * 0.52 + uFlow * 0.017 ).r - texture2D( uNoise, bent * 0.49 - uFlow * 0.015 + 0.4 ).g ) * 5.0;
    float pale = dot( diffuseColor.rgb, vec3( 0.3, 0.6, 0.1 ) );
    diffuseColor.rgb *= 1.0 + smoothstep( 0.1, 1.0, net ) * 0.13 * smoothstep( 0.05, 0.4, pale );
    diffuseColor.rgb *= 0.55 + 0.45 * smoothstep( 0.0, 0.09, wShore );
  }
}`
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif ( uIce > 0.5 ) roughnessFactor = 0.5;')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
vec3 wLevel = normal;
normal = normalize( ( viewMatrix * vec4( - wTilt.x, 1.0, - wTilt.y, 0.0 ) ).xyz );`
      )
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nradiance *= uAround;')
      // ripples are no edges for the ink
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngNormalOut.rgb = wLevel * 0.5 + 0.5;');
  };
  mat.customProgramCacheKey = () => 'tiny-wien-water-v3';
  return mat;
}

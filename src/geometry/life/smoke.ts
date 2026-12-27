import * as THREE from 'three';
import { mark } from '../../render/shading';
import { softNoise } from '../scenes/noise';

export interface SmokeSource {
  x: number;
  y: number;
  z: number;
  hidden?: () => boolean;
}

/** How a plume looks: width at its foot and how much it widens, height, seconds to the top, thickness 0..1. */
interface Kind {
  width: number;
  spread: number;
  height: number;
  time: number;
  dense: number;
}
const KINDS = {
  chimney: { width: 0.5, spread: 4.4, height: 8, time: 8, dense: 0.5 },
  vent: { width: 0.42, spread: 3, height: 3.6, time: 4.6, dense: 0.42 },
  manhole: { width: 0.75, spread: 2, height: 2.5, time: 4.4, dense: 0.4 },
} satisfies Record<string, Kind>;

export interface PlumeSource extends SmokeSource {
  kind: keyof typeof KINDS;
}

const STEPS = 14;

export interface Plumes {
  mesh: THREE.Mesh;
  /** hides those whose source is hidden */
  update: () => void;
  /** share of each kind in use, 0..1 */
  setShare: (share: Partial<Record<keyof typeof KINDS, number>>) => void;
}

/** Each plume is one ribbon that faces the viewer and bends with the wind; the billows in it rise with the air that carries them. */
export function buildPlumes(sources: PlumeSource[]): Plumes {
  const lot = (i: number) => 0.01 + ((i * 0.7549) % 0.98);
  const g = new THREE.InstancedBufferGeometry();
  const strip: number[] = [], index: number[] = [];
  for (let i = 0; i <= STEPS; i++) strip.push(-1, i / STEPS, 0, 1, i / STEPS, 0);
  for (let i = 0; i < STEPS; i++) index.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  g.setAttribute('position', new THREE.Float32BufferAttribute(strip, 3));
  g.setIndex(index);
  const from = new THREE.InstancedBufferAttribute(new Float32Array(sources.length * 4), 4);
  const shape = new THREE.InstancedBufferAttribute(new Float32Array(sources.length * 4), 4);
  const dense = new THREE.InstancedBufferAttribute(new Float32Array(sources.length), 1);
  g.setAttribute('iFrom', from);
  g.setAttribute('iShape', shape);
  g.setAttribute('iDense', dense);
  g.instanceCount = 0;

  const mat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  mark(mat, 'G_GHOST');
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uNoise = { value: softNoise() };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec4 iFrom, iShape;
attribute float iDense;
uniform float gTime, gWind;
varying vec4 vPlume;
varying vec3 vSide;
varying float vDense;
/** the air that left the foot \`s\` of its way ago */
vec3 airAt( float s ) {
  float left = gTime / iShape.w - s, wind = gWind * ( 1.0 + 0.25 * sin( gTime * 0.21 + iFrom.x * 0.05 ) );
  float up = iShape.z / ( 1.0 + 0.9 * gWind );
  vec3 p = vec3( 0.0, up * s * ( 1.25 - 0.25 * s ), 0.0 );
  p.xz += vec2( 0.92, 0.39 ) * wind * iShape.z * 1.25 * s * s;
  p += s * iShape.z * 0.07 * vec3( sin( left * 7.0 + iFrom.w * 40.0 ) + 0.4 * sin( left * 13.0 + iFrom.w * 7.0 ), 0.0, cos( left * 6.1 + iFrom.w * 23.0 ) );
  return p;
}`
      )
      .replace(
        '#include <project_vertex>',
        `float s = position.y;
vec3 at = airAt( s ), way = airAt( s + 0.12 ) - airAt( s - 0.12 );
vec3 toRight = vec3( viewMatrix[ 0 ][ 0 ], viewMatrix[ 1 ][ 0 ], viewMatrix[ 2 ][ 0 ] );
vec3 toTop = vec3( viewMatrix[ 0 ][ 1 ], viewMatrix[ 1 ][ 1 ], viewMatrix[ 2 ][ 1 ] );
vec3 toEye = vec3( viewMatrix[ 0 ][ 2 ], viewMatrix[ 1 ][ 2 ], viewMatrix[ 2 ][ 2 ] );
// leaning upwards, so that it does not twist where the wind blows towards the viewer
vec2 lean = normalize( vec2( dot( way, toRight ), dot( way, toTop ) + 0.4 * length( way ) ) );
vec3 side = toRight * lean.y - toTop * lean.x;
float wide = 0.5 * iShape.x * ( 1.0 + iShape.y * pow( s, 0.75 ) );
vPlume = vec4( position.x, s, ( gTime / iShape.w - s ) * iShape.z, wide );
vPlume.z += iFrom.w * 50.0;
vSide = side;
vDense = iDense;
vec4 mvPosition = viewMatrix * vec4( iFrom.xyz + at + side * position.x * wide * 1.35 + toEye * 0.3, 1.0 );
gl_Position = projectionMatrix * mvPosition;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec4 vPlume;
varying vec3 vSide;
varying float vDense;
uniform sampler2D uNoise;
uniform vec3 gHorizon, gZenith, gSunLight;
uniform float gSkyPower;
float puffs( vec2 p ) { return texture2D( uNoise, p * 0.085 ).g * 0.62 + texture2D( uNoise, p * 0.21 + 0.37 ).r * 0.38; }
// metres in the moving air; the billows grow as the plume widens
float billow( vec2 p, float s ) { return mix( puffs( p * 1.9 ), puffs( p * 0.75 + 0.5 ), smoothstep( 0.05, 0.7, s ) ); }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  float s = vPlume.y, across = vPlume.x * 1.35;
  vec2 p = vec2( across * vPlume.w, vPlume.z );
  p += ( texture2D( uNoise, p * 0.07 + 0.11 ).rg - 0.5 ) * 1.1;
  float n = billow( p, s );
  float core = max( 0.0, 1.0 - across * across );
  float body = smoothstep( 0.42 + 0.16 * s, 0.98, n * 0.72 + core * 0.52 );
  float lift = billow( p + vec2( 0.3, 0.24 ), s ) - n;
  float light = clamp( 0.62 - lift * 1.6 + 0.2 * across * sign( vSide.x + 1e-4 ), 0.0, 1.0 );
  vec3 air = 0.5 * ( gHorizon + gZenith ) * gSkyPower;
  diffuseColor.rgb = air * ( 0.62 + 0.3 * light ) + gSunLight * 0.13 * ( 0.35 + light );
  diffuseColor.a = body * core * vDense * smoothstep( 0.0, 0.07, s ) * pow( 1.0 - s, 1.35 );
  if ( diffuseColor.a < 0.004 ) discard;
}`
      );
  };
  mat.customProgramCacheKey = () => 'tiny-wien-plume-v2';
  const mesh = new THREE.Mesh(g, mat);
  mesh.name = 'smoke';
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;

  const share = { chimney: 0, vent: 1, manhole: 0 };
  const shown = new Uint8Array(sources.length);
  return {
    mesh,
    update: () => {
      let changed = false;
      sources.forEach((s, i) => {
        const on = lot(i) < share[s.kind] && !s.hidden?.() ? 1 : 0;
        changed ||= on !== shown[i];
        shown[i] = on;
      });
      if (!changed) return;
      let k = 0;
      sources.forEach((s, i) => {
        if (!shown[i]) return;
        const { width, spread, height, time, dense: d } = KINDS[s.kind], own = 0.8 + 0.4 * ((i * 0.618) % 1);
        from.setXYZW(k, s.x, s.y, s.z, (i * 0.618) % 1);
        shape.setXYZW(k, width * own, spread, height * own, time);
        dense.setX(k++, d);
      });
      for (const a of [from, shape, dense]) a.needsUpdate = true;
      g.instanceCount = k;
    },
    setShare: (next) => void Object.assign(share, next),
  };
}

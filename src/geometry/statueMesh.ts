import { porchLight } from '../render/porchLight';
import { copyMaterial } from '../render/copyMaterial';
import { stoneScale, weatherEdges } from './statueWeather';
import { dressPlinths } from './plinth';
import * as THREE from 'three';
import { FLOODS } from '../render/floods';
import { mark } from '../render/shading';
import { linearPaint, type StatueLod } from './statueBytes';
export { statueBytes, type StatueLod } from './statueBytes';

/** Warm floodlight strength at night, 0 by day. */
export const statueGlow = { value: 0 };

export const statueMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.06 });
mark(statueMaterial, 'G_STATUE');
statueMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.uGlow = statueGlow;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float aMetal, aCover, aWeather;\nvarying float vMetal, vWeather;\nvarying vec4 vStone;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWeather = aWeather; vMetal = aMetal; vStone = vec4( position.xz * length( modelMatrix[ 0 ].xyz ), ( mod( aCover, 8.0 ) - 1.0 ) / 6.0, floor( aCover / 8.0 ) * 0.001 );');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\n#define G_SCULPTURE\nuniform float uGlow;')
    .replace('void main() {', `${porchLight}\nvoid main() {`)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{
  // Reliefs on the Riesentor use the city light grid, whose probes
  // stand outside the porch. Match the facade's sky aperture. The
  // axes are ORIGIN and TURN from stephansdom.ts, west lip x=-33.75.
  vec2 local = mat2( 0.819152, -0.573576, 0.573576, 0.819152 ) * ( gW.xz - vec2( 219.82, -275.37 ) );
  if ( local.x > -33.75 && local.x < -30.2 && abs( local.y - .8 ) < 2.68 && gW.y < 8. ) {
    vec2 aperture = westAperture( vec3( local.x, gW.y, local.y ), inverseTransformDirection( normal, viewMatrix ).y );
    // The city grid has already supplied the sky term. Only add the
    // light returned by the sunlit square through this opening.
    reflectedLight.indirectDiffuse += material.diffuseColor * aperture.y * gSunLight * gCloud( gW.xz ) * max( gSolar.y, 0. ) / PI;
  }
}`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{
  // three lamps in the pavement around it, one of them stronger than the others
  vec3 to = inverseTransformDirection( normal, viewMatrix );
  float lit = 0.04 + 0.95 * max( 0.0, dot( to, vec3( 0.66, - 0.40, 0.63 ) ) ) + 0.42 * max( 0.0, dot( to, vec3( - 0.85, - 0.40, 0.34 ) ) ) + 0.22 * max( 0.0, dot( to, vec3( 0.10, - 0.36, - 0.93 ) ) );
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.74, 0.42) * uGlow * lit;
}`);
};

// The Freyung photographs show iron trails below four outlets, a green
// waterline and a polished wet shoulder on the inside of the basin.
export const freyungStone = copyMaterial(statueMaterial);
freyungStone.onBeforeCompile = (shader, renderer) => {
  statueMaterial.onBeforeCompile(shader, renderer);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform float gFreeze;')
    .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
{
  vec2 a = abs( vStone.xy );
  float y = vStone.w, r = length( a );
  float speck = texture( gGrain, vStone.xy * 0.92 + y * 0.13 ).g;
  float stream = ( 1. - smoothstep( .04, .18, min( a.x, a.y ) ) )
      * ( 1. - smoothstep( 1., 1.18, r ) ) * ( 1. - smoothstep( 1.95, 2.04, y ) );
  float line = 1. - smoothstep( .018, .08, abs( y - 1.17 ) + .028 * ( speck - .5 ) );
  float rim = 1. - smoothstep( 1.06, 1.21, length( vec2( max( a.x, a.y ) - 1.32, min( a.x, a.y ) ) ) );
  float algae = line * max( rim, 1. - smoothstep( .74, .94, r ) ) * smoothstep( .2, .71, speck );
  float wet = max( algae, stream * smoothstep( 1., 1.17, y ) ) * ( 1. - gFreeze );
  diffuseColor.rgb *= mix( vec3( 1. ), vec3( .91, .53, .24 ), stream * smoothstep( 1.12, 1.32, y ) );
  diffuseColor.rgb *= mix( vec3( 1. ), vec3( .58, .71, .37 ), algae );
  diffuseColor.rgb *= 1. - .27 * wet;
  roughnessFactor = mix( roughnessFactor, .18, wet );
}`);
};
freyungStone.customProgramCacheKey = () => 'wet-freyung';

/** The statue being shown: lit from over the viewer's left shoulder where the sun does not reach it. */
export const shownStatueMaterial = copyMaterial(statueMaterial);
shownStatueMaterial.onBeforeCompile = (shader, renderer) => {
  statueMaterial.onBeforeCompile(shader, renderer);
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `float key = max( dot( normal, normalize( vec3( -0.5, 0.62, 0.6 ) ) ), 0.0 );
outgoingLight = max( outgoingLight, diffuseColor.rgb * ( 0.16 + 0.95 * key * key ) );
#include <opaque_fragment>`
  );
};
shownStatueMaterial.customProgramCacheKey = () => 'statue-shown';

/** the floodlights as the figures on its walls get them: from the front, but without anything in the way */
const flooded = (() => {
  const f = (x: number) => x.toFixed(3), a = THREE.MathUtils.degToRad(-35);
  const lamps = FLOODS.map(([p, q, , bright, hue]) => {
    const at = new THREE.Vector3(...p).applyAxisAngle(new THREE.Vector3(0, 1, 0), a), c = new THREE.Color(hue);
    const to = new THREE.Vector3(...q).applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
    return `lamp( vec3( ${f(at.x + 219.82)}, ${f(at.y - 7.1)}, ${f(at.z - 275.37)} ), vec3( ${f(to.x + 219.82)}, ${f(to.y - 7.1)}, ${f(to.z - 275.37)} ), vec3( ${f(c.r * bright)}, ${f(c.g * bright)}, ${f(c.b * bright)} ), n );`;
  });
  return `varying vec3 vWorldN, vWorldP;
vec3 lamp( vec3 from, vec3 at, vec3 hue, vec3 n ) {
  vec3 to = from - vWorldP, aim = at - from;
  float d2 = dot( to, to ), l2 = dot( aim, aim );
  return hue * ( max( 0.0, dot( n, to ) ) * inversesqrt( d2 ) * min( l2 / d2, 3.0 ) * smoothstep( 0.80, 0.94, - dot( to, aim ) * inversesqrt( d2 * l2 ) ) );
}
vec3 flooded() {
  vec3 n = normalize( vWorldN );
  return ${lamps.map((l) => l.replace(/;$/, '')).join('\n    + ')};
}`;
})();

/** Figures on the walls of the cathedral as one sees them on foot: smoke has blackened what the rain does not reach. */
export const sootyStatueMaterial = copyMaterial(statueMaterial);
sootyStatueMaterial.onBeforeCompile = (shader, renderer) => {
  statueMaterial.onBeforeCompile(shader, renderer);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying float vUp;\nvarying vec3 vWorldN, vWorldP;')
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvUp = objectNormal.y;')
    .replace('#include <project_vertex>', `#include <project_vertex>
{ mat4 m = modelMatrix;
#ifdef USE_INSTANCING
  m = m * instanceMatrix;
#endif
  vWorldN = mat3( m ) * objectNormal; vWorldP = ( m * vec4( transformed, 1.0 ) ).xyz; }`);
  // lit by the same lamps as the walls behind it
  shader.fragmentShader = shader.fragmentShader
    .replace('vec3(1.0, 0.74, 0.42) * uGlow * lit', '( flooded() * 0.9 + vec3( 0.16, 0.14, 0.11 ) ) * uGlow')
    .replace('#include <common>', `#include <common>\nvarying float vUp;\n${flooded}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
{ float pale = dot( diffuseColor.rgb, vec3( 0.3, 0.55, 0.15 ) );
  diffuseColor.rgb *= mix( vec3( 0.38, 0.355, 0.32 ), vec3( 0.66, 0.62, 0.57 ), smoothstep( - 0.7, 0.75, vUp ) ) * mix( 1.5, 1.0, smoothstep( 0.12, 0.45, pale ) ); }`);
};
sootyStatueMaterial.customProgramCacheKey = () => 'statue-sooty';

/** 0 to 1: how surely a baked colour (sRGB, 0..255) is bronze: a dull green, darker ones even with a trace of it */
function bronze(r: number, g: number, b: number): number {
  if (g < b || b < r * 0.8 || (g - Math.min(r, b)) / g > 0.45) return 0;
  const trace = g > 105 ? 0.09 : 0.02;
  return THREE.MathUtils.clamp((g / Math.max(1, r) - 1) / trace, 0, 1);
}
/** share of bronze above which water from it stains the stone below */
const STAINS = 0.12;

/** the wet stone under the water */
const FLOOR = [0.26, 0.24, 0.2].map((v) => v * 65535);

/** Rain shadow in the unused fourth position short. A column of samples a few
 * centimetres across catches lips, noses and folds missed by the street sky grid.
 * Ignore height changes below 1½ cells. Only the packed result goes to the GPU. */
function rainShadow(pos: Int16Array, rgb: Uint8Array, l: StatueLod, fresh: boolean) {
  const span = Math.max(l.hi[0] - l.lo[0], l.hi[2] - l.lo[2]);
  const cell = Math.max(0.045, span / 192);
  const width = Math.ceil(span / cell) + 3;
  const top = new Int16Array(width * width).fill(-32768);
  const scale = l.s / cell;
  const column = (i: number) => Math.floor(pos[i] * scale + width / 2) + width * Math.floor(pos[i + 2] * scale + width / 2);
  for (let i = 0; i < pos.length; i += 4) {
    const j = column(i);
    top[j] = Math.max(top[j], pos[i + 1]);
  }
  for (let i = 0; i < pos.length; i += 4) {
    // Inset reliefs use their own material. Plinths appended at runtime have no baked colour byte.
    if (rgb[i + 3] === 32) { pos[i + 3] = -1; continue; }
    const j = column(i), y = pos[i + 1] + 1.5 / scale;
    const cover = Number(top[j] > y) * 2 + Number(top[j - 1] > y) + Number(top[j + 1] > y)
      + Number(top[j - width] > y) + Number(top[j + width] > y);
    // Use local height for the plinth. The street grid can be several steps
    // away from the foot of a monument on sloping ground. Low three bits are
    // the rain shadow (zero for freshly cleaned stone), the rest millimetres.
    const mm = Math.round(1000 * (l.c[1] + pos[i + 1] * l.s));
    pos[i + 3] = Math.min(4095, Math.max(0, mm)) * 8 + (fresh ? 0 : cover + 1);
  }
}

/** Wrap one shape (statueBytes) without copying it; `sink`: metres from the water, drawn by scenes/fountains.ts, down to the floor. */
export function statueMesh(bin: ArrayBuffer, l: StatueLod, sink = 0.08, finish: '' | 'zinc' | 'clean' | 'bookmatched' | 'planter' | 'grotto' | 'porch' = '', near = true): THREE.Mesh {
  const g = new THREE.BufferGeometry();
  const inter = (arr: Int16Array | Int8Array | Uint8Array, normalized: boolean) =>
    new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(arr, 4), 3, 0, normalized);
  let o = 0;
  const pos = new Int16Array(bin, o, l.n * 4);
  o += l.n * 8;
  const nor = new Int8Array(bin, o, l.n * 4);
  o += l.n * 4;
  const rgb = new Uint8Array(bin, o, l.n * 4);
  o += l.n * 4;
  // baked colours are sRGB; vertex colours are consumed as linear
  const lin = linearPaint(rgb);
  // baked water is known by its colour
  for (let i = 0; i < lin.length; i += 4) {
    if (lin[i + 2] <= lin[i + 1] || lin[i + 2] - lin[i] < 16000 || lin[i + 1] - lin[i] < 13000) continue;
    lin.set(FLOOR, i);
    // in the pond all of it goes under
    if (nor[i + 1] > 120 || sink > 0.5) pos[i + 1] = Math.max(-32767, pos[i + 1] - sink / l.s);
  }
  let metal = 0, x0 = 32767, x1 = -32767, z0 = 32767, z1 = -32767, top = -32767;
  for (let i = 0; i < rgb.length; i += 4) {
    // Dull zinc carbonate on the castings is grey, without the copper runoff.
    if (finish === 'zinc' && rgb[i + 1] > rgb[i]) {
      const grey = lin[i + 1];
      lin[i] = grey * 0.89;
      lin[i + 2] = grey * 0.98;
      lin[i + 3] = 0;
      continue;
    }
    // Warm carved sandstone in the older palette reads as ochre in
    // sunlight. Bring it towards buff limestone, leaving iron-rich red
    // terracotta, gilding, polished granite and the dark cavity tint alone.
    const red = rgb[i], green = rgb[i + 1], blue = rgb[i + 2];
    if (red > 140 && green > 0.8 * red && blue > 0.55 * red && blue < 0.8 * red && rgb[i + 3] === 255) {
      const buff = Math.min(1, (red - 140) / 50, (green / red - 0.8) * 24, (0.8 - blue / red) * 10);
      lin[i + 1] += (lin[i] - lin[i + 1]) * 0.46 * buff;
      lin[i + 2] += (lin[i] - lin[i + 2]) * 0.54 * buff;
    }
    if (finish !== 'clean' && rgb[i + 3] === 255) {
      const fraction = (l.c[1] + pos[i + 1] * l.s - l.lo[1]) / Math.max(0.01, l.hi[1] - l.lo[1]);
      const factor = stoneScale(red, green, blue, fraction);
      lin[i] *= factor;
      lin[i + 1] *= factor;
      lin[i + 2] *= factor;
    }
    // The exterior corbels and beasts are carved from the same warm
    // limestone as the Riesentor. Retain the baked modelling and soot
    // in both meshes, without assigning a bronze surface to the shadows.
    if (finish === 'porch') {
      lin[i] *= .92;
      lin[i + 1] *= .80;
      lin[i + 2] *= .63;
      lin[i + 3] = 0;
      continue;
    }
    if (finish === 'grotto') {
      const x = Math.abs(l.c[0] + pos[i] * l.s), y = l.c[1] + pos[i + 1] * l.s, z = l.c[2] + pos[i + 2] * l.s;
      // A low kerb with a flush outer paving course. Keep the basin floor,
      // masonry feet and water at their measured elevations.
      if (y >= 2.88) {
        // The balcony is cut from the same pale limestone as the parapets.
        // Retain the relief shading baked into each baluster.
        const stone = Math.min(61440, 0.81 * lin[i + 1] + 37600);
        lin[i] = stone;
        lin[i + 1] = stone * 0.967;
        lin[i + 2] = stone * 0.913;
      } else if (y < 0.42 && z >= 0.14 && x * x + ((z - 0.15) / 0.93) ** 2 > 6.68) {
        if (y > 0.02) pos[i + 1] = Math.round((0.02 + (y - 0.02) * 0.626 - l.c[1]) / l.s);
      } else if (x > 1.58 && y > 0.46 && y < 2.86) {
        // The overhang shades the eroded lower edge of each course.
        const band = (y - 0.64) / 0.58;
        const k = 0.79 - 0.29 * Math.max(0, 1 - Math.abs(band - Math.round(band)) * 7);
        lin[i] = Math.min(65535, lin[i] * 1.104 * k);
        lin[i + 1] *= 1.01 * k;
        lin[i + 2] *= 0.856 * k;
      } else if (z < -0.022 && y > 1.02 && y < 2.04 && x < 1.32) {
        // The niche is lined with coloured fragments. Group the scan
        // samples in radial courses on the quarter-sphere of the vault.
        const angle = Math.atan2(y - 1.02, l.c[0] + pos[i] * l.s);
        const row = Math.floor(Math.hypot(x, y - 1.02) * 5);
        const sector = Math.floor((angle + row * 0.16) * (row + 1.7));
        const k = 0.5 + 0.5 * Math.sin(22 * sector + row * 45);
        lin[i] *= 0.76 + 0.61 * k;
        lin[i + 1] *= 1.17 - 0.1 * k;
        lin[i + 2] *= 0.63;
      } else if (x < 1.61 && y < 0.96) {
        const moss = Math.max(0, 1 - Math.abs(y - 0.217) / 0.082);
        lin[i] *= 0.53 - 0.22 * moss;
        lin[i + 1] *= 0.59 + 0.08 * moss;
        lin[i + 2] *= 0.51 - 0.21 * moss;
      }
    }
    // The grey cut panels share their colour with some cast metals.
    // Reserve .11 between the granite and step codes only on sawn marble.
    if (finish === 'bookmatched' && green > red && blue > green && blue - red < 32) {
      lin[i + 3] = 7209;
      continue;
    }
    // The olive leaves in the Elisabeth bowls overlap the verdigris palette.
    const amount = finish === 'planter' ? 0 : bronze(rgb[i], rgb[i + 1], rgb[i + 2]);
    lin[i + 3] = amount * 52428;
    if (!rgb[i + 3] || amount < 0.6) continue;
    metal += amount;
    x0 = Math.min(x0, pos[i]);
    x1 = Math.max(x1, pos[i]);
    z0 = Math.min(z0, pos[i + 2]);
    z1 = Math.max(z1, pos[i + 2]);
    top = Math.max(top, pos[i + 1]);
  }
  // Water from the casting cannot reach the outer edges of the steps.
  if (metal > l.n * STAINS) {
    for (let i = 0; i < lin.length; i += 4) {
      if (pos[i + 1] < top && pos[i] >= x0 && pos[i] <= x1 && pos[i + 2] >= z0 && pos[i + 2] <= z1)
        lin[i + 3] = Math.max(19660, lin[i + 3]);
    }
  }
  // The bake recognises letters by repeated little faces. Balusters, dentils
  // and rosettes in pale stone can match too. Only polish dark or gilt lettering.
  for (let i = 3; i < lin.length; i += 4) {
    if (!rgb[i] && Math.min(rgb[i - 3], rgb[i - 2], rgb[i - 1]) < 135) lin[i] = 65535;
    else if (rgb[i] === 128 || rgb[i] === 64) lin[i] = rgb[i] === 128 ? 5243 : 2621;
  }
  const ix = l.wide ? new Uint32Array(bin, o, l.i) : new Uint16Array(bin, o, l.i);
  const mesh = near ? dressPlinths(pos, nor, rgb, lin, ix, l) : { pos, nor, lin, ix };
  rainShadow(mesh.pos, rgb, l, finish === 'clean');
  const points = inter(mesh.pos, false);
  g.setAttribute('position', points);
  g.setAttribute('aCover', new THREE.InterleavedBufferAttribute(points.data, 1, 3, false));
  if (near && finish !== 'clean') weatherEdges(mesh.pos, mesh.nor, mesh.ix, l.s);
  else for (let i = 3; i < mesh.nor.length; i += 4) mesh.nor[i] = 0;
  const normals = inter(mesh.nor, true);
  g.setAttribute('normal', normals);
  g.setAttribute('aWeather', new THREE.InterleavedBufferAttribute(normals.data, 1, 3, true));
  const paint = new THREE.InterleavedBuffer(mesh.lin, 4);
  g.setAttribute('color', new THREE.InterleavedBufferAttribute(paint, 3, 0, true));
  g.setAttribute('aMetal', new THREE.InterleavedBufferAttribute(paint, 1, 3, true));
  g.setIndex(new THREE.BufferAttribute(mesh.ix, 1));
  const m = new THREE.Mesh(g, statueMaterial);
  m.position.set(...l.c);
  m.scale.setScalar(l.s);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

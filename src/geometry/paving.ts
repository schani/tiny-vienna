import * as THREE from 'three';
import { mark } from '../render/shading';

/**
 * Paving worked out stone by stone in the shader: no tile repeats, each stone has its own size, slant, height and tone, and edges stay
 * sharp at any zoom. Texture coordinates are metres, v across the courses. After the photographs in reference/streets.
 */
export interface Paving {
  /** depth of a course and mean length of a stone in metres */
  course: number;
  length: number;
  /** how far joints stray from an even beat, 0..0.45: between courses, between stones */
  stray: [number, number];
  joint: number;
  /** radius of the corners, width of the rounded edge and its height */
  worn: number;
  round: number;
  crown: number;
  /** most a stone leans, as a slope, and how far the courses wander in metres */
  lean: number;
  wander: number;
  /** bands of courses bowed into arcs: width and rise in metres */
  arcs?: [number, number];
  tones: string[];
  bed: string;
  /** 0..1: grass and moss in the joints */
  moss: number;
}

export const PAVING = {
  /** Großsteinpflaster */
  sett: { course: 0.18, length: 0.2, stray: [0.1, 0.24], joint: 0.013, worn: 0.05, round: 0.075, crown: 0.032, lean: 0.08, wander: 0.05, tones: ['#8e8981', '#a09a90', '#7f7a73', '#9b9388', '#898785', '#a0988a', '#77736e', '#948c82'], bed: '#4f4a42', moss: 0.45 },
  /** Josefsplatz: large setts of grey, beige and brownish granite (reference/streets/josefsplatz/1.jpg) */
  josef: { course: 0.195, length: 0.22, stray: [0.1, 0.27], joint: 0.015, worn: 0.055, round: 0.08, crown: 0.035, lean: 0.09, wander: 0.07, tones: ['#a8a198', '#b0a594', '#a58f7c', '#908e8c', '#b3ada3', '#b19f86', '#96897b', '#bab0a1'], bed: '#544d42', moss: 0.75 },
  /** Kleinsteinpflaster in segmental arcs (reference/streets/annagasse/1.jpg) */
  smallsett: { course: 0.097, length: 0.1, stray: [0.12, 0.22], joint: 0.007, worn: 0.024, round: 0.036, crown: 0.015, lean: 0.08, wander: 0.025, arcs: [1.4, 0.28], tones: ['#8f897f', '#7c776f', '#a19a8d', '#86827c', '#97907f', '#74706a', '#8a8885', '#9f988d'], bed: '#4d4841', moss: 0.3 },
  /** sidewalk slabs */
  granite: { course: 0.5, length: 0.85, stray: [0.12, 0.3], joint: 0.006, worn: 0.012, round: 0.012, crown: 0.004, lean: 0.006, wander: 0.004, tones: ['#a19e98', '#928f89', '#aaa7a1', '#8b8883', '#9e9b95', '#b0aca4', '#979288', '#a5a19c'], bed: '#56524b', moss: 0.2 },
  /** Graben: mid-grey slabs in transverse courses (reference/streets/graben/11,15,16.jpg) */
  graben: { course: 0.52, length: 0.95, stray: [0.1, 0.3], joint: 0.005, worn: 0.01, round: 0.01, crown: 0.003, lean: 0.005, wander: 0.003, tones: ['#9a9792', '#8b8883', '#a19e97', '#827f7b', '#97948e', '#8f8c87', '#a5a19a', '#94918b'], bed: '#4f4c47', moss: 0.1 },
  /** Kärntner Straße: patchwork of light and dark granite (reference/streets/kaerntner-strasse/4-6.jpg) */
  kaerntner: { course: 0.57, length: 0.95, stray: [0.18, 0.4], joint: 0.005, worn: 0.01, round: 0.01, crown: 0.003, lean: 0.005, wander: 0.003, tones: ['#b0ada7', '#a8a59f', '#aeaaa4', '#a19e98', '#8f8c87', '#97948e', '#706d69', '#b4b1aa'], bed: '#4b4844', moss: 0.05 },
  /** Stephansplatz: light granite sprinkled with darker slabs (reference/streets/stephansplatz/3.jpg) */
  steffl: { course: 0.56, length: 0.7, stray: [0.18, 0.28], joint: 0.005, worn: 0.008, round: 0.01, crown: 0.003, lean: 0.004, wander: 0.002, tones: ['#aeaca8', '#a8a6a2', '#b3b1ad', '#a3a19d', '#83817f', '#abaaa6', '#7a7877', '#a5a3a0'], bed: '#6a6762', moss: 0.05 },
  /** concrete pavers */
  paver: { course: 0.2, length: 0.4, stray: [0, 0], joint: 0.004, worn: 0.008, round: 0.012, crown: 0.004, lean: 0.012, wander: 0.004, tones: ['#aba69d', '#a19d94', '#b0aba2', '#a39e95', '#a8a39a', '#9b978e', '#ada89f', '#a6a299'], bed: '#5f5b53', moss: 0.35 },
} satisfies Record<string, Paving>;

/** mended patches, cracks and sealed seams, chippings */
export const ASPHALT = {
  asphalt: { tone: '#74726e', patch: [9, 3.2], cracks: 1 },
  guss: { tone: '#7d7a75', patch: [5, 2.2], cracks: 0.6 },
} satisfies Record<string, { tone: string; patch: [number, number]; cracks: number }>;

export const isPaving = (k: string): k is Kind => k in PAVING || k in ASPHALT;

const COMMON = /* glsl */ `
uniform sampler2D gGrain;
uniform vec3 pTones[ 8 ], pBed, pMean;
uniform vec4 pStone, pEdge, pLay, pArc;
float pRough = 0.9;
/** slope of the surface along the texture coordinates */
vec2 pSlope = vec2( 0.0 );
vec4 pHash( vec2 p ) {
  vec4 q = fract( vec4( p.xyxy ) * vec4( 0.1031, 0.1030, 0.0973, 0.1099 ) );
  q += dot( q, q.wzxy + 33.33 );
  return fract( ( q.xxyz + q.yzzw ) * q.zywx );
}
/** cell of \`x\` on a line whose joints stray from the whole numbers: xy its ends, z its number */
vec3 pCell( float x, float stray, float seed ) {
  float i = floor( x );
  float a = i + stray * ( pHash( vec2( i, seed ) ).x * 2.0 - 1.0 );
  float b = i + 1.0 + stray * ( pHash( vec2( i + 1.0, seed ) ).x * 2.0 - 1.0 );
  if ( x < a ) return vec3( i - 1.0 + stray * ( pHash( vec2( i - 1.0, seed ) ).x * 2.0 - 1.0 ), a, i - 1.0 );
  if ( x > b ) return vec3( b, i + 2.0 + stray * ( pHash( vec2( i + 2.0, seed ) ).x * 2.0 - 1.0 ), i + 1.0 );
  return vec3( a, b, i );
}
`;

const STONES = /* glsl */ `
vec3 pave( vec2 at ) {
  float fine = max( length( dFdx( at ) ), length( dFdy( at ) ) );
  vec4 broad = texture( gGrain, at * 0.021 );
  vec4 grit = texture( gGrain, at * 1.7 );
  vec4 wide = texture( gGrain, at * 0.16 );
  vec2 p = at + pLay.w * ( vec2( broad.b, broad.a ) - 0.5 + 2.0 * ( wide.rg - 0.5 ) * vec2( 0.4, 1.0 ) );
  float slant = 0.0;
  if ( pArc.x > 0.0 ) {
    float t = fract( p.x / pArc.x );
    p.y += pArc.y * 4.0 * t * ( 1.0 - t );
    slant = pArc.y * 4.0 * ( 1.0 - 2.0 * t ) / pArc.x;
  }
  vec3 row = pCell( p.y / pStone.x, pLay.x, 3.7 );
  vec4 r = pHash( vec2( row.z, 11.0 ) );
  vec3 col = pCell( p.x / pStone.y + r.x * 9.0, pLay.y, row.z * 1.37 );
  vec4 h = pHash( vec2( col.z, row.z ) + 0.5 );
  vec2 size = vec2( ( col.y - col.x ) * pStone.y, ( row.y - row.x ) * pStone.x );
  vec2 q = vec2( ( p.x / pStone.y + r.x * 9.0 - col.x ) * pStone.y, p.y - row.x * pStone.x ) - size * 0.5;
  // no two stones are cut alike
  float turn = ( h.x - 0.5 ) * pLay.z * 1.2;
  q += vec2( - q.y, q.x ) * turn;
  vec4 k = pHash( vec2( row.z, col.z ) + 7.5 );
  float corner = pStone.w * ( 0.5 + k.x );
  vec2 half_ = size * 0.5 - pStone.z * ( 0.6 + 1.1 * k.yz ) - pStone.w * 0.1 * ( wide.rg - 0.5 );
  vec2 e = abs( q ) - half_ + corner;
  float d = length( max( e, 0.0 ) ) + min( max( e.x, e.y ), 0.0 ) - corner;
  vec2 out_ = ( e.x > 0.0 && e.y > 0.0 ? normalize( e ) : e.x > e.y ? vec2( 1.0, 0.0 ) : vec2( 0.0, 1.0 ) ) * sign( q );
  float on = smoothstep( fine * 0.7 + 0.0005, - fine * 0.7 - 0.0005, d );
  float rim = clamp( 1.0 + d / pEdge.x, 0.0, 1.0 );

  vec4 deep = texture( gGrain, at * 0.6 + h.xy );
  vec3 tone = pTones[ int( h.y * 7.99 ) ];
  // veins, grain and wear
  tone *= 0.93 + 0.14 * h.z + 0.34 * ( grit.g - 0.5 ) + 0.2 * ( deep.g - 0.5 );
  tone *= 1.0 - 0.22 * rim * rim;
  vec3 bed = pBed * ( 0.75 + 0.7 * grit.g );
  float moss = pEdge.w * smoothstep( 0.42, 0.62, wide.r * 0.75 + grit.r * 0.25 );
  bed = mix( bed, vec3( 0.075, 0.088, 0.036 ) * ( 0.6 + 0.9 * grit.g ), moss );
  // moss creeps over the edges
  on *= 1.0 - moss * 0.3 * smoothstep( 0.65, 1.0, rim ) * smoothstep( 0.45, 0.6, grit.r );
  vec3 color = mix( bed * 0.72, tone, on );

  pSlope = out_ * ( - 2.0 * rim * pEdge.y / pEdge.x ) + pEdge.z * ( k.xw * 2.0 - 1.0 );
  pSlope = pSlope * on + ( grit.ba - 0.5 ) * 0.3;
  pSlope.x += pSlope.y * slant;
  pRough = mix( 0.97, 0.74 + 0.16 * h.w, on );

  // from afar only the mean is left
  float near = 1.0 - smoothstep( 0.22, 0.6, fine / min( pStone.x, pStone.y ) );
  pSlope *= near;
  pRough = mix( 0.9, pRough, near );
  return mix( pMean, color, near );
}
`;

const SEALED = /* glsl */ `
vec3 pave( vec2 at ) {
  float fine = max( length( dFdx( at ) ), length( dFdy( at ) ) );
  vec4 grit = texture( gGrain, at * 1.9 );
  vec4 mid = texture( gGrain, at * 0.11 );
  vec4 wide = texture( gGrain, at * 0.019 );
  vec3 color = pTones[ 0 ] * ( 1.0 + 0.4 * ( grit.g - 0.5 ) + 0.22 * ( mid.r - 0.5 ) + 0.2 * ( wide.r - 0.5 ) );
  // light chippings
  color += 0.09 * smoothstep( 0.66, 0.78, grit.g ) * ( 1.0 - smoothstep( 0.004, 0.012, fine ) );
  // mended patches with sealed edges
  vec3 row = pCell( at.y / pArc.y, 0.42, 5.3 );
  vec3 col = pCell( at.x / pArc.x + pHash( vec2( row.z, 2.0 ) ).x * 5.0, 0.42, row.z );
  vec4 h = pHash( vec2( col.z, row.z ) + 0.5 );
  vec2 size = vec2( ( col.y - col.x ) * pArc.x, ( row.y - row.x ) * pArc.y ) * 0.5;
  vec2 q = vec2( ( at.x / pArc.x + pHash( vec2( row.z, 2.0 ) ).x * 5.0 - col.x ) * pArc.x, at.y - row.x * pArc.y ) - size;
  if ( h.x > 0.72 ) {
    vec2 e = abs( q ) - size * ( 0.35 + 0.55 * h.zw ) + 0.02 * ( mid.ba - 0.5 );
    float d = max( e.x, e.y );
    color *= mix( 1.0, 0.8 + 0.34 * h.y, smoothstep( fine, - fine, d ) );
    color *= 1.0 - 0.5 * smoothstep( 0.022 + fine, 0.012, abs( d ) ) * min( 1.0, 0.03 / max( fine, 1e-4 ) );
    pSlope = - 0.25 * smoothstep( 0.03, 0.0, abs( d ) ) * sign( q ) * ( e.x > e.y ? vec2( 1.0, 0.0 ) : vec2( 0.0, 1.0 ) );
  }
  // cracks where two clouds meet
  vec4 wide2 = texture( gGrain, at * 0.043 + 0.17 );
  float crack = abs( wide2.r - 0.5 + 0.05 * ( mid.r - 0.5 ) + 0.012 * ( grit.r - 0.5 ) );
  float lines = smoothstep( 0.0035 + fine * 0.05, 0.001, crack ) * smoothstep( 0.52, 0.64, wide.r * 0.8 + wide2.g * 0.2 );
  color *= 1.0 - 0.6 * pArc.z * lines * min( 1.0, 0.02 / max( fine, 1e-4 ) );
  pSlope += ( grit.ba - 0.5 ) * 0.45 * ( 1.0 - smoothstep( 0.01, 0.03, fine ) );
  pRough = 0.86 + 0.1 * grit.g;
  return color;
}
`;

const COLOR = /* glsl */ `diffuseColor.rgb *= pave( vUv );`;
const NORMAL = /* glsl */ `
{
  vec3 ax = dFdx( vViewPosition ), ay = dFdy( vViewPosition );
  vec2 tx = dFdx( vUv ), ty = dFdy( vUv );
  float det = tx.x * ty.y - tx.y * ty.x;
  if ( abs( det ) > 1e-12 ) {
    // vViewPosition points at the camera
    vec3 alongU = - ( ax * ty.y - ay * tx.y ) / det, alongV = - ( ay * tx.x - ax * ty.x ) / det;
    normal = normalize( normal - pSlope.x * alongU - pSlope.y * alongV );
  }
}
`;

function hook(uniforms: Record<string, THREE.IUniform>, body: string, shader: THREE.WebGLProgramParametersWithUniforms): void {
  Object.assign(shader.uniforms, uniforms);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\n${COMMON}${body}`)
    .replace('#include <map_fragment>', COLOR)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = pRough;')
    .replace('#include <normal_fragment_maps>', NORMAL);
}

const tones = (list: string[]) => Array.from({ length: 8 }, (_, i) => new THREE.Color(list[i % list.length]));

type Kind = keyof typeof PAVING | keyof typeof ASPHALT;
const made = new Map<Kind, THREE.MeshStandardMaterial>();
/** needs `uv` in metres */
export function pavingMaterial(kind: Kind): THREE.MeshStandardMaterial {
  const mat = made.get(kind) ?? make(kind);
  made.set(kind, mat);
  return mat;
}

function make(kind: Kind): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.9, vertexColors: true });
  mat.defines = { ...mat.defines, USE_UV: '' };
  mark(mat, 'G_PAVED');
  if (kind in ASPHALT) {
    const a = ASPHALT[kind as keyof typeof ASPHALT];
    const uniforms = { pTones: { value: tones([a.tone]) }, pBed: { value: new THREE.Color() }, pMean: { value: new THREE.Color() }, pStone: { value: new THREE.Vector4() }, pEdge: { value: new THREE.Vector4() }, pLay: { value: new THREE.Vector4() }, pArc: { value: new THREE.Vector4(...a.patch, a.cracks, 0) } };
    mat.onBeforeCompile = (shader) => hook(uniforms, SEALED, shader);
    mat.defines.P_SEALED = '';
    return mat;
  }
  const p: Paving = PAVING[kind as keyof typeof PAVING];
  /** share of the ground that is stone */
  const stone = (1 - (2.3 * p.joint) / p.course) * (1 - (2.3 * p.joint) / p.length);
  const bed = new THREE.Color(p.bed);
  const mean = p.tones.reduce((sum, t) => sum.add(new THREE.Color(t)), new THREE.Color(0, 0, 0)).multiplyScalar(0.93 / p.tones.length);
  const uniforms = {
    pTones: { value: tones(p.tones) },
    pBed: { value: bed },
    /** what is seen from afar */
    pMean: { value: bed.clone().multiplyScalar(0.72).lerp(mean, stone) },
    pStone: { value: new THREE.Vector4(p.course, p.length, p.joint, p.worn) },
    pEdge: { value: new THREE.Vector4(p.round, p.crown, p.lean, p.moss) },
    pLay: { value: new THREE.Vector4(...p.stray, p.lean, p.wander) },
    pArc: { value: new THREE.Vector4(...(p.arcs ?? [0, 0]), 0, 0) },
  };
  mat.onBeforeCompile = (shader) => hook(uniforms, STONES, shader);
  return mat;
}

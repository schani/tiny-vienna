import { cafeDatum } from '../palmenhaus/lamps';
import { WALKER_LIGHT } from '../passageLight';
import { sharedFile } from '../../sharedFile';
import { free } from '../../render/free';
import { release as releaseAttr } from '../../render/compact';
import { need } from '../../need';
import * as THREE from 'three';
import { mark } from '../../render/shading';
import { air } from '../../render/breeze';
import type { BodyKind } from './figures';
import type { Answer, Ask } from './squeeze.worker';

/**
 * The people one meets on foot: real models with photographs for skin and clothes, out of scripts/bake_people.py. They have no mesh of
 * places of their own: the corners of all of them lie in one picture, and the triangles of each say which to read, so that a corner is
 * worked out once for all that meet in it. All who are the same person at the same fineness are one draw.
 */

interface Person {
  name: string; kind: 'man' | 'woman' | 'child'; hair: boolean;
  joints: { shoulder: [number, number, number]; elbow: number; wrist: number; neck: [number, number] };
  /** how light the clothes are that may be dyed: above and below */
  mean: [number, number];
  /** colours from afar: top, trousers, skin, hair, shoes */
  far: [string, string, string, string, string];
  first: number; lods: Array<[number, number]>;
  /** how far the clothes reach round the chest, see scripts/pack_people.mjs */
  wrap: string;
}
const LEGS = { man: [0.915, 0.092, 0.5, 0.085], woman: [0.865, 0.088, 0.475, 0.08], child: [0.6, 0.066, 0.325, 0.06] };

const WIDE = 2048, HEAD = 18, SIDE = 1024, HAIR = 512;
/** the bit of WEAR.MOZART, see bodyMesh.ts */
const WIG = 21;
/** the bit of WEAR.BEANIE */
const HAT = 7;
/**
 * The inside of a knitted hat for man, woman and child: how high its rim is over where the neck begins, and how far in front, half its width
 * and half its length; its height is the last. The rim goes up to the forehead by TILT.
 */
export const HATS = { man: [0.158, 0.027, 0.086, 0.105, 0.129], woman: [0.138, 0.0225, 0.081, 0.1, 0.124], child: [0.116, 0.021, 0.073, 0.09, 0.116] } as const;
export const TILT = 0.29;
/** metres from somebody on foot up to which each fineness is drawn; beyond the last the plain figures take over */
export const REAL_OFF = [7, 17, 42, 110];
/** the fineness of what throws a shade by lamplight, and up to which anybody does */
export const SHADE_AS = 2;

const none = () => new THREE.DataTexture(new Uint32Array(4), 1, 1, THREE.RGBAIntegerFormat, THREE.UnsignedIntType);
const uniforms = { uFolk: { value: none() as THREE.Texture }, uFolkSkin: { value: null as THREE.Texture | null }, uFolkHair: { value: null as THREE.Texture | null } };

/** For what somebody carries: where the middle of the chest is, and how far the clothes reach from there in a direction. */
export const strapped = { uFolk: uniforms.uFolk };
export const WRAP = /* glsl */ `
uniform highp usampler2D uFolk;
float wrapByte( int i ) {
  int at = ( int( iLookA.z >> 24 ) - 1 ) * ${HEAD} + 4 + ( i >> 4 );
  return float( texelFetch( uFolk, ivec2( at % ${WIDE}, at / ${WIDE} ), 0 )[ ( i >> 2 ) & 3 ] >> uint( ( i & 3 ) * 8 ) & 255u );
}
/** shoulder, and how high elbow and wrist are, of the real man or woman */
void armOf( inout vec3 at, inout vec2 below ) {
  int i = ( int( iLookA.z >> 24 ) - 1 ) * ${HEAD} + 2;
  vec4 b = uintBitsToFloat( texelFetch( uFolk, ivec2( i % ${WIDE}, i / ${WIDE} ), 0 ) );
  i++;
  at = vec3( sign( at.x ) * b.x, b.yz );
  below = vec2( b.w, uintBitsToFloat( texelFetch( uFolk, ivec2( i % ${WIDE}, i / ${WIDE} ), 0 ).x ) );
}
/** where the neck begins */
vec3 neckOf() { int i = ( int( iLookA.z >> 24 ) - 1 ) * ${HEAD} + 3; return vec3( 0.0, uintBitsToFloat( texelFetch( uFolk, ivec2( i % ${WIDE}, i / ${WIDE} ), 0 ).yz ) ); }
vec3 wrapFrom() { return vec3( 0.0, wrapByte( 221 ) / 128.0, ( wrapByte( 222 ) - 128.0 ) / 512.0 ); }
float wrapFar( vec3 d ) {
  vec2 q = vec2( atan( abs( d.x ), d.z ) / 3.14159265 * 12.0, ( asin( clamp( d.y, -1.0, 1.0 ) ) / 3.14159265 + 0.5 ) * 16.0 ), i = min( floor( q ), vec2( 11.0, 15.0 ) ), f = q - i;
  int at = int( i.y ) * 13 + int( i.x );
  return mix( mix( wrapByte( at ), wrapByte( at + 1 ), f.x ), mix( wrapByte( at + 13 ), wrapByte( at + 14 ), f.x ), f.y ) / 400.0;
}
`;

const list = (k: 'man' | 'woman' | 'child', tall: number) => (tall ? HATS[k][4].toFixed(4) : `vec4( ${HATS[k].slice(0, 4).map((v) => v.toFixed(4)).join(', ')} )`);
const pick = (tall: number) => `neck.y > 1.45 ? ${list('man', tall)} : neck.y > 1.2 ? ${list('woman', tall)} : ${list('child', tall)}`;
/** Reads the corner of an instance: what the bones need of it, and what it looks like. `who` counts from 1. */
export const WHO = /* glsl */ `
uniform highp usampler2D uFolk;
vec4 aChain, aBone;
uniform vec3 uClothAir;
flat varying vec4 vWho;
flat varying vec4 vDye;
varying vec2 vSkin;
varying vec2 vWeave;
flat varying float vStripe;
uvec4 folk( int i ) { return texelFetch( uFolk, ivec2( i % ${WIDE}, i / ${WIDE} ), 0 ); }
/** hair and head fit under the hat */
vec3 underHat( vec3 p, vec3 neck ) {
  const vec2 up = vec2( ${Math.cos(TILT).toFixed(4)}, ${(-Math.sin(TILT)).toFixed(4)} ), ahead = vec2( ${Math.sin(TILT).toFixed(4)}, ${Math.cos(TILT).toFixed(4)} );
  vec4 r = ${pick(0)}; float tall = ${pick(1)};
  vec2 from = neck.yz + r.xy, q = p.yz - from;
  float h = dot( q, up ), z = dot( q, ahead );
  if ( h < 0.0 ) return p;
  h = min( h, tall * 0.97 );
  float t = max( 0.0, h - tall * 0.25 ) / ( tall * 0.75 ), most = 0.96 * sqrt( 1.0 - t * t ), far = length( vec2( p.x, z ) / r.zw );
  if ( far > most ) { p.x *= most / far; z *= most / far; }
  p.yz = from + up * h + ahead * z;
  return p;
}
vec2 folkPair( uint v ) { return vec2( ivec2( int( v << 16 ) >> 16, int( v ) >> 16 ) ) / 16000.0; }
/** false: nothing here */
bool folkCorner( out vec3 p, out vec3 n ) {
  p = n = vec3( 0.0 );
  int who = int( iLookA.z >> 24 ) - 1;
  if ( who < 0 ) return false;
  uvec4 h0 = folk( who * ${HEAD} ), v = folk( int( h0.x ) + gl_VertexID );
  vec4 a = uintBitsToFloat( folk( who * ${HEAD} + 1 ) ), b = uintBitsToFloat( folk( who * ${HEAD} + 2 ) ), c = uintBitsToFloat( folk( who * ${HEAD} + 3 ) );
  p = vec3( folkPair( v.x ), float( int( v.y << 16 ) >> 16 ) / 16000.0 );
  vec2 o = vec2( float( int( v.y << 8 ) >> 24 ), float( int( v.y ) >> 24 ) ) / 127.0;
  n = vec3( o, 1.0 - abs( o.x ) - abs( o.y ) );
  if ( n.z < 0.0 ) n.xy = ( 1.0 - abs( n.yx ) ) * vec2( n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0 );
  n = normalize( n );
  vSkin = vec2( float( v.z & 65535u ), float( v.z >> 16 ) ) / 65535.0;
  int part = int( v.w & 15u ), layer = int( v.w >> 16 & 3u ), zone = int( v.w >> 18 & 3u );
  // no strands stick out of a powdered wig
  bool wig = ( iLookB.w >> ${WIG} & 1u ) == 1u;
  if ( wig && layer == 2 ) return false;
#ifdef NO_STRANDS
  if ( layer == 2 ) return false;
#endif
  // strips of hair take the light as one round head of it, not each as a card
  if ( layer == 2 ) n = normalize( mix( n * sign( dot( n, p - vec3( 0.0, c.y + 0.15, c.z + 0.03 ) ) + 1e-5 ), normalize( p - vec3( 0.0, c.y + 0.15, c.z + 0.03 ) ), 0.85 ) );
  if ( ( iLookB.w >> ${HAT} & 1u ) == 1u && ( part == 5 || layer == 2 ) ) p = underHat( p, vec3( 0.0, c.yz ) );
  aBone = vec4( float( part ), float( v.w >> 4 & 4095u ) / 1300.0, 0.0, 0.0 );
  // a: hip, half width of hips, knee, ankle; b: shoulder, elbow; c: wrist, neck
  if ( part == 0 ) aChain = vec4( a.x, 0.0, 0.0, 0.0 );
  else if ( part <= 2 ) aChain = vec4( part == 1 ? - a.y : a.y, a.x, a.z, a.w );
  else if ( part <= 4 ) { aChain = vec4( part == 3 ? - b.x : b.x, b.y, b.w, c.x ); aBone.w = b.z; }
  else { aChain = vec4( a.x, c.y, 0.0, 0.0 ); aBone.w = c.z; }
  vWho = vec4( float( h0.y >> 8 ), float( layer ), float( h0.y & 255u ), wig ? 1.0 : 0.0 );
  // Pattern in rest space so it moves with the garment. The same point
  // must have identical coordinates on either side of a UV seam.
  vWeave = vec2( p.y + .009 * sin( p.x * 21.0 + p.z * 13.0 ), p.x + .35 * p.z ) * 17.0;
  vStripe = zone == 1 && !wig ? float( ( iLookB.x >> 7 ) & 7u ) : 0.0;
  // Give at the waist between the belt and the ribcage, taper at both
  // ends. The same world wind moves the trees, and the shadow pass uses
  // this same deformation. No offset at the head, shoes or hands.
  float hem = max( 0.0, 1.0 - abs( p.y - a.x - .095 ) * 6.0 );
  hem *= 1.0 - smoothstep( .16, .235, abs( p.x ) );
  vec2 breeze = vec2( dot( uClothAir.xy, vec2( iTurn.y, -iTurn.x ) ), dot( uClothAir.xy, iTurn.xy ) );
  p.xz += breeze * hem * (.004 + .002 * sin( 31.0 * p.x + 23.0 * p.z + p.y * 38.0 ));
  // which clothes are dyed, and which are as they were bought
  uint dye = iLookA.w >> 24;
  bool dyed = ( zone == 1 && ( dye & 1u ) == 1u ) || ( zone == 2 && ( dye & 2u ) == 2u );
  uint col = zone == 1 ? iLookA.x : iLookA.y;
  vec3 s = vec3( float( ( col >> 16 ) & 255u ), float( ( col >> 8 ) & 255u ), float( col & 255u ) ) / 255.0;
  vDye = vec4( s * s * ( 0.31 + 0.69 * s ), dyed ? uintBitsToFloat( zone == 1 ? h0.z : h0.w ) : 0.0 );
  return true;
}
`;

const LOOKS = /* glsl */ `
flat varying vec4 vWho;
flat varying vec4 vDye;
varying vec2 vSkin;
varying vec2 vWeave;
flat varying float vStripe;
uniform highp sampler2DArray uFolkSkin, uFolkHair;
`;
const DRESSED = /* glsl */ `
{
  vec4 c;
  if ( vWho.y > 1.5 ) {
    c = texture( uFolkHair, vec3( vSkin, vWho.z ) );
    // strands are thin: from afar less of each is enough
    if ( c.a < 0.42 ) discard;
  // one size finer than usual: in the small ones a face is a few squeezed blocks, all red spots
  } else c = texture( uFolkSkin, vec3( vSkin, vWho.x * 2.0 + vWho.y ), -1.0 - 0.6 * vWho.y );
  vec2 span = fwidth( vWeave );
  if ( vDye.a > 0.0 ) {
    float l = dot( c.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) / vDye.a;
    c.rgb = mix( c.rgb * dot( vDye.rgb, vec3( 0.333 ) ) / vDye.a, vDye.rgb * clamp( l, 0.0, 2.6 ), 0.88 );
    // Let rows merge into their mean colour at a distance.
    if ( vStripe > 5.5 ) {
      vec2 line = (1.0 - smoothstep( vec2(.055), vec2(.15), abs( fract( vWeave ) - .5 ) ) - .205)
          * (1.0 - smoothstep( vec2(.12), vec2(.48), span ));
      c.rgb *= 1.0 - .42 * line.x - ( vStripe > 6.5 ? .28 * line.y : 0.0 );
    }
    // the shirt under the coat stays white
    if ( vWho.w > 0.5 ) c.rgb = mix( c.rgb, vec3( min( l * vDye.a * 1.3, 0.75 ) ), smoothstep( 5.0, 10.0, l ) );
  }
  // photographs of cloth and skin are brighter than those are
  diffuseColor.rgb *= c.rgb * 0.64;
}`;

interface Looks { material: THREE.Material; depth: THREE.Material; shade: THREE.Material }
let made: Looks | null = null;
/** what they are made of; `bones` moves a corner as it moves those of the plain figures */
export function citizenLooks(bones: string, uNow: THREE.IUniform, shade: (name: string, pose: string, call: string, own: Record<string, THREE.IUniform>) => THREE.Material): Looks {
  return (made ??= (() => {
    const own = { ...uniforms, uNow, uClothAir: air }, pose = `${bones}`;
    // strands float over the head and would throw blocks of shade on the hair below; the head throws that of the hair as well
    const cast = `#define NO_STRANDS\n${pose}`;
    const call = 'vec3 bP, objectNormal;\nif ( folkCorner( bP, objectNormal ) ) bPose( bP, objectNormal ); else bP = vec3( 0.0, -1e4, 0.0 );';
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.74, metalness: 0, side: THREE.DoubleSide });
    mark(m, 'G_CLEAN', 'G_NO_SNOW');
    m.defines = { ...m.defines, G_GLASSHOUSE: '' };
    m.onBeforeCompile = (shader) => {
      shader.uniforms.cafeDatum = cafeDatum;
      Object.assign(shader.uniforms, own);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${pose}varying float vFade;`)
        .replace('#include <beginnormal_vertex>', `${call}\nvFade = bBody.w;`)
        .replace('#include <begin_vertex>', 'vec3 transformed = bP;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nuniform float cafeDatum;\n${LOOKS}varying float vFade;`)
        .replace('#include <opaque_fragment>', WALKER_LIGHT)
        .replace('#include <color_fragment>', `if ( vFade > 0.0 ) { float rank = fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ); if ( vFade >= 2.0 ? rank >= vFade - 2.0 : rank < vFade ) discard; }\n${DRESSED}`)
        // hair looks out of the head on either side of a strip
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif ( vWho.y > 1.5 ) { normal *= faceDirection; nonPerturbedNormal = normal; }');
    };
    m.customProgramCacheKey = () => 'tiny-wien-citizen-v4';
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    depth.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, own);
      shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${cast}`).replace('#include <begin_vertex>', `${call}\n// a little slimmer, or a face the sun grazes gets streaks of its own shade\nvec3 transformed = bP - objectNormal * 0.012;`);
    };
    depth.customProgramCacheKey = () => 'tiny-wien-citizen-depth-v2';
    return { material: m, depth, shade: shade('citizens', cast, 'if ( folkCorner( p, n ) ) bPose( p, n ); else p = vec3( 0.0, -1e4, 0.0 );', own) };
  })());
}

let people: Person[] = [];
export const jointsOf = (who: number) => people[who - 1]?.joints;
/** whose pictures have arrived */
const here: boolean[] = [];
/** the triangles of everybody, one after the other */
let triangles: THREE.BufferAttribute | null = null;
/** three.js wants places: as many as somebody has corners at most, and nobody reads them */
let places: THREE.BufferAttribute | null = null;
/** the shape of one person, as part of what all share; `who` counts from 1 */
export function citizenShape(who: number, fine: number): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry(), [first, count] = people[who - 1].lods[fine];
  g.index = triangles;
  g.setAttribute('position', places!);
  g.setDrawRange(first, count);
  return g;
}
/** The sun throws the shade of a coarser shape: the same corners, other triangles. */
export function lightShade(mesh: THREE.Mesh, who: number, fine: number): void {
  if (fine >= SHADE_AS) return;
  const { lods } = people[who - 1], [own, shade] = [lods[fine], lods[fine + 1]];
  mesh.onBeforeShadow = (_r, _o, _c, _s, g) => g.setDrawRange(shade[0], shade[1]);
  mesh.onAfterShadow = (_r, _o, _c, _s, g) => g.setDrawRange(own[0], own[1]);
}
export const citizensReady = (): boolean => people.length > 0;
export const isHere = (who: number): boolean => here[who - 1] === true;

const ofKind: Record<string, number[]> = { man: [], woman: [], child: [] };
// Rocketbox street cast. Keep the original geometry and texture indices even
// for uniforms: there is no delivery, forestry or gardening job in this crowd.
const WORK = ['Delivery_Male_01', 'Gardener_Male_01', 'Wood_Male_01'];
const WET = ['Female_Adult_04', 'Female_Adult_07', 'Female_Adult_14', 'Male_Adult_18'];
const COATS = ['Female_Adult_09', 'Business_Female_02', 'Male_Adult_03', 'Male_Adult_04', 'Male_Adult_05', 'Male_Adult_17'];
const BARE = ['Female_Adult_03', 'Male_Adult_01', 'Female_Child_01', 'Male_Child_02'];
const LIGHT = ['Female_Adult_01', 'Female_Adult_08', 'Female_Adult_13', 'Female_Adult_17', 'Male_Adult_08', 'Male_Adult_09', 'Male_Adult_11', 'Male_Adult_16', 'Male_Adult_20', 'Business_Male_06', 'Business_Male_07'];
/** Long sleeves for those lingering at the Christmas market. */
const WARM = [...WET, ...COATS, 'Female_Adult_05', 'Business_Female_01', 'Business_Female_04', 'Male_Adult_02', 'Male_Adult_07', 'Male_Adult_12', 'Business_Male_01', 'Business_Male_02'];
let indoors = new Set<string>();
export function keepWarm(season: string, wet = false): void {
  indoors = new Set(WORK);
  if (!wet) for (const name of WET) indoors.add(name);
  if (season === 'summer' || season === 'spring') for (const name of COATS) indoors.add(name);
  if (season !== 'summer' || wet) for (const name of BARE) indoors.add(name);
  if (season === 'winter') for (const name of LIGHT) indoors.add(name);
}
keepWarm('spring');
const warmChoice = (i: number) => WARM.includes(people[i].name) && !indoors.has(people[i].name);
export const choices = (kind: BodyKind): number => ofKind[kind]?.filter(warmChoice).length ?? 0;
/** Fabric islands in this scan. Never tint a face or a hand along with the shirt. */
export const cloth = (who: number): number => {
  const mean = people[who - 1]?.mean;
  return mean ? (mean[0] ? 1 : 0) | (mean[1] ? 2 : 0) : 0;
};
export interface Guise { /** 1.. */ who: number; dye: number; person: Person }
/** who somebody is; `r` 0..1 decides; in a costume: a suit whose coat may be dyed */
export function guise(kind: BodyKind, r: number, suit: boolean, costume = false, warm = false): Guise | null {
  const all = ofKind[kind === 'lady' ? 'woman' : kind === 'costume' ? 'man' : kind] ?? [];
  const some = all.filter((i) => {
    const { name, mean } = people[i];
    if (indoors.has(name)) return false;
    if (kind === 'child') return true;
    if (warm) return warmChoice(i);
    return name.startsWith('Business') === suit && (!costume || mean[0] > 0);
  });
  if (!some.length) return null;
  const x = r * some.length, f = x % 1;
  let i = some[Math.min(some.length - 1, Math.floor(x))];
  // These printed shirts have skin in the same fabric island and cannot
  // take dye. Give their original bright colours less weight in a crowd.
  if (!warm && !suit && f > 0.23 && ['Female_Adult_01', 'Female_Adult_03'].includes(people[i].name)) {
    const options = some.filter(j => people[j].mean[0]);
    if (options.length) i = options[Math.floor(f * options.length)];
  }
  // Keep around a fifth in the original colours.
  return { who: i + 1, dye: costume ? 1 : suit ? 0 : (f < 0.19 ? 0 : f < 0.58 ? 1 : f < 0.67 ? 2 : 3), person: people[i] };
}

/** For those who draw them elsewhere, see render/guests.ts. */
export const citizenLook = `${DRESSED}`, citizenVaryings = LOOKS;
export const citizens = {
  uniforms,
  /** clothes of somebody indoors, into `look` from `at` on, as BodyMesh.dress does it; returns who it is, 1.. */
  dress(kind: BodyKind, r: number, look: Uint32Array, at: number, R: () => number): number {
    const g = guise(kind, r, false);
    if (!g) return 0;
    const pick = (l: number[]) => l[Math.floor(R() * l.length)], hex = (k: number) => parseInt(g.person.far[k].slice(1), 16);
    look.set([pick([0x3b4452, 0x5a4a42, 0x6e7278, 0x2f3a36, 0x7a6a58, 0x4a2f33]), pick([0x2a2d34, 0x3a3f4a, 0x4c463e, 0x1f2226]), hex(2) + g.who * 2 ** 24, hex(3) + g.dye * 2 ** 24, 0, hex(4), 0, 0], at);
    return g.who;
  },
};

const gridOf = (data: Uint32Array): THREE.DataTexture => {
  const h = Math.ceil(data.length / 4 / WIDE), full = new Uint32Array(WIDE * h * 4);
  full.set(data);
  const t = new THREE.DataTexture(full, WIDE, h, THREE.RGBAIntegerFormat, THREE.UnsignedIntType);
  t.internalFormat = 'RGBA32UI';
  t.needsUpdate = true;
  t.onUpdate = () => {
    free(full);
    (t.image as { data: unknown }).data = null;
  };
  return t;
};

/** the table at the beginning of people.bin takes up less */
const TABLE = 65536;
/** the shapes of everybody, which only somebody on foot needs */
let shapes: ((urgent: boolean) => Promise<void>) | null = null, coming: Promise<void> | undefined;
export const shapeCitizens = (urgent = false): Promise<void> => shapes ? (coming ??= shapes(urgent).catch((e) => console.error('nobody to be met', e))) : Promise.resolve();

/** Who they are. To be called before the crowd is built; without the file everybody stays a plain figure. */
export async function loadCitizens(base: string, walking = false): Promise<void> {
  try {
    // Separate production files: the cast for map assignments, or the
    // entire mesh (including the cast) in one request for a walking link.
    const url = `${base}people/people.bin`, packed = typeof __BUILD__ !== 'undefined' && !!__BUILD__;
    const full = (urgent: boolean) => need(url + (packed ? '.gz' : ''), (r) => packed
      ? new Response(r.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      : r.arrayBuffer(), { priority: urgent ? 'high' : 'low' });
    const first = walking ? await full(true) : packed ? await need(url + '.head', (r) => r.arrayBuffer())
      : await need(url, (r) => r.arrayBuffer(), { headers: { range: `bytes=0-${TABLE - 1}` }, cache: 'no-store' });
    const n = new Uint32Array(first, 0, 1)[0], table = JSON.parse(new TextDecoder().decode(new Uint8Array(first, 4, n))) as { corners: number; indices: number; people: Person[] };
    const head = table.people.length * HEAD, all = new Uint32Array(head * 4), real = new Float32Array(all.buffer), bytes = new Uint8Array(all.buffer);
    let hair = 0, skin = 0;
    table.people.forEach((p, i) => {
      const o = i * HEAD * 4, l = LEGS[p.kind], j = p.joints;
      const cast = p.name !== 'Female_Child_02';
      all.set([head + p.first, cast ? skin++ * 256 + (p.hair ? hair++ : 0) : 0], o);
      real.set(p.mean, o + 2);
      real.set([l[0], l[1], l[2], l[3], ...j.shoulder, j.elbow, j.wrist, ...j.neck, 0], o + 4);
      // The radial scan takes the last hit. A steep ray can hit the head
      // after leaving the shoulder, pulling one corner of a bag strap up
      // to the ear. Bound the samples before the shader interpolates them.
      const wrap = Uint8Array.from(atob(p.wrap), (c) => c.charCodeAt(0));
      const rise = j.neck[0] - wrap[221] / 128;
      for (let row = 9; row <= 16; row++) {
        const limit = Math.floor(400 * rise / Math.sin((row - 8) * Math.PI / 16));
        for (let k = row * 13; k < (row + 1) * 13; k++) wrap[k] = Math.min(wrap[k], limit);
      }
      bytes.set(wrap, (o + 16) * 4);
      // The long robe encloses both arms and the hood conceals the face
      // in profile. Keep its geometry index stable, but omit its texture layers.
      if (cast) ofKind[p.kind].push(i);
    });
    uniforms.uFolk.value = gridOf(all);
    shapes = async (urgent) => {
      const data = walking || first.byteLength > TABLE ? first : await full(urgent);
      const whole = new Uint32Array((head + table.corners) * 4), old = uniforms.uFolk.value;
      whole.set(all);
      whole.set(new Uint32Array(data, 4 + n, table.corners * 4), head * 4);
      // The schoolchildren share a 60 cm hip height but have different
      // necks. Broaden and lengthen the skull about each neck, fading out
      // across the collar. All four triangle sets share these corners.
      const coords = new Int16Array(whole.buffer);
      for (const [i, p] of table.people.entries()) if (p.kind === 'child') {
        const [y, z] = p.joints.neck.map((v) => v * 16000);
        for (let j = head + p.first; j < head + (table.people[i + 1]?.first ?? table.corners); j++) {
          const at = 8 * j, rise = coords[at + 1] - y;
          const grow = 0.125 * Math.min(1, Math.max(0, rise / 640));
          coords[at] = Math.round(coords[at] * (1 + grow));
          coords[at + 1] += Math.round(rise * grow);
          coords[at + 2] += Math.round((coords[at + 2] - z) * grow);
        }
      }
      uniforms.uFolk.value = gridOf(whole);
      free(whole);
      old.dispose();
      triangles = new THREE.BufferAttribute(new Uint16Array(data, 4 + n + table.corners * 16, table.indices).slice(), 1);
      releaseAttr(triangles);
      free(new Uint8Array(data));
      shapes = null;
    };
    const most = Math.max(...table.people.map((p, i) => (table.people[i + 1]?.first ?? table.corners) - p.first));
    places = new THREE.BufferAttribute(new Uint8Array(most * 4), 4);
    people = table.people;
  } catch (e) {
    console.error('nobody to be met', e);
  }
}

let wanted = false, overview = false;
const arrived: number[] = [];
export const arrival = (who: number, now: number) => Math.min(1, Math.max(0, (now - arrived[who - 1]) / 300));
/** Screen height (px) of each cast member currently visible within 80 m (1-indexed by `who`). */
const needPx = new Float32Array(128);
let missingNear = 0, missingVisible = 0, seenVisible = 0, haveFocus = false, holdBackground = false;
const waiters: Array<() => void> = [];
const wake = () => { while (waiters.length) waiters.pop()!(); };
export function beginCitizenFocus(): void {
  needPx.fill(0);
  missingNear = missingVisible = 0;
  seenVisible = 0;
  haveFocus = true;
}
export function noteCitizen(who: number, px: number, range: number): void {
  if (!who || who >= needPx.length || range > 80) return;
  seenVisible++;
  if (range <= 15) px += 10000; // serve the opening foreground before distant adults
  const fresh = needPx[who] === 0;
  if (px > needPx[who]) needPx[who] = px;
  if (!here[who - 1]) {
    if (range <= 15) missingNear++;
    missingVisible++;
    if (fresh) wake();
  }
}
export function holdBackgroundCitizens(hold: boolean): void {
  holdBackground = hold;
  if (!hold) wake();
}
export function citizensNearReady(foregroundOnly = false): boolean {
  if (!people.length) return true;
  if (haveFocus && seenVisible === 0) return true;
  if (!triangles) return false;
  return haveFocus && (foregroundOnly ? missingNear : missingVisible) === 0;
}
/** Fetches how they look, a few at a time; `renderer` gets the pictures. */
export function dressCitizens(renderer: THREE.WebGLRenderer, base: string, small = false): void {
  if (wanted || !people.length || (small && overview)) return;
  if (small) overview = true;
  else wanted = true;
  const cast = people.filter(p => p.name !== 'Female_Child_02');
  const ids = cast.map(p => people.indexOf(p));
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const plain = gl.getExtension('WEBGL_compressed_texture_s3tc'), s3 = gl.getExtension('WEBGL_compressed_texture_s3tc_srgb');
  const blocks = !!plain && !!s3, less = blocks ? 1 : 2, heads = cast.filter((p) => p.hair).length;
  const store = (side: number, layers: number, format: number): THREE.DataArrayTexture => {
    const raw = gl.createTexture()!, t = new THREE.DataArrayTexture(null, side, side, layers);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, raw);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(side) + 1, format, side, side, layers);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const an = gl.getExtension('EXT_texture_filter_anisotropic');
    if (an) gl.texParameteri(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    Object.assign(renderer.properties.get(t) as object, { __webglTexture: raw, __webglInit: true, __version: 0 });
    return t;
  };
  const side = (small ? 128 : SIDE) / less, hair = (small ? 64 : HAIR) / less;
  const skin = store(side, cast.length * 2, blocks ? s3!.COMPRESSED_SRGB_S3TC_DXT1_EXT : gl.SRGB8_ALPHA8);
  const strands = store(hair, Math.max(1, heads), blocks ? s3!.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT : gl.SRGB8_ALPHA8);
  const release = (t: THREE.Texture | null) => {
    if (!t) return;
    gl.deleteTexture((renderer.properties.get(t) as { __webglTexture: WebGLTexture }).__webglTexture);
    renderer.properties.remove(t);
  };
  const publish = () => {
    release(uniforms.uFolkSkin.value);
    release(uniforms.uFolkHair.value);
    uniforms.uFolkSkin.value = skin;
    uniforms.uFolkHair.value = strands;
    renderer.resetState();
  };
  const show = (i: number) => {
    if (!here[i]) arrived[i] = holdBackground ? 0 : performance.now();
    here[i] = true;
  };
  const upgrade = !small && !!uniforms.uFolkSkin.value;
  if (!small && !upgrade) publish();
  renderer.resetState();

  const put = (t: THREE.DataArrayTexture, side: number, layer: number, gaps: boolean, row: Uint8Array[]): void => {
    const raw = (renderer.properties.get(t) as { __webglTexture: WebGLTexture }).__webglTexture;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, raw);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    row.forEach((d, l) => {
      const n = side >> l;
      if (blocks) gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, l, 0, 0, layer, n, n, 1, gaps ? s3!.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT : s3!.COMPRESSED_SRGB_S3TC_DXT1_EXT, d);
      else gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, l, 0, 0, layer, n, n, 1, gl.RGBA, gl.UNSIGNED_BYTE, d);
    });
    renderer.resetState();
  };
  const workers = (small ? [0, 1] : [0, 1, 2]).map(() => new Worker(new URL('./squeeze.worker.ts', import.meta.url), { type: 'module' }));
  const root = new URL(`${base}people/`, location.href).href;
  const queue = cast.map((_, i) => i).sort((a, b) => ((a * 7) % cast.length) - ((b * 7) % cast.length));
  const ask = (w: Worker, q: Ask) => new Promise<Answer>((done) => {
    w.onmessage = ({ data }: MessageEvent<Answer>) => done(data);
    w.onerror = () => done({ url: q.url, sizes: [], error: 'the worker broke' });
    w.postMessage(q);
  });
  // One contiguous photo sheet per sampler. Keep the small pair visible
  // during a walk-in until all of the full-resolution layers are ready.
  if (small) {
    void Promise.all([
      ask(workers[0], { url: root + 'overview.webp', side, many: cast.length * 2, columns: 10, gaps: false, blocks, priority: 'high' }),
      ask(workers[1], { url: root + 'locks.webp', side: hair, many: heads, columns: 10, gaps: true, blocks, priority: 'high' }),
      shapeCitizens(true),
    ]).then(([a, b]) => {
      workers.forEach(w => w.terminate());
      if (wanted || a.error || b.error || !triangles) {
        release(skin);
        release(strands);
        if (!wanted) dressCitizens(renderer, base);
        return;
      }
      a.sizes.forEach((row, k) => put(skin, side, k, false, row));
      b.sizes.forEach((row, k) => put(strands, hair, k, true, row));
      publish();
      ids.forEach(show);
    });
    return;
  }
  const pickNext = (): { i: number; urgent: boolean } | null => {
    if (!queue.length) return null;
    let best = -1, bestPx = 0;
    for (let k = 0; k < queue.length; k++) {
      const px = needPx[ids[queue[k]] + 1];
      if (px > bestPx) { bestPx = px; best = k; }
    }
    if (best >= 0) return { i: queue.splice(best, 1)[0], urgent: true };
    if (holdBackground) return null;
    return { i: queue.shift()!, urgent: false };
  };
  let failed = false;
  void Promise.all(workers.map(async (w) => {
    await shapeCitizens(true);
    if (!triangles) return w.terminate();
    for (;;) {
      const next = pickNext();
      if (!next) {
        if (!queue.length) break;
        await new Promise<void>((r) => waiters.push(r));
        continue;
      }
      const { i, urgent } = next, p = cast[i], priority: RequestPriority = urgent ? 'high' : 'low';
      const a = await ask(w, { url: root + sharedFile('data/people', p.name + '.webp'), side: SIDE / less, many: 2, gaps: false, blocks, priority });
      const b = p.hair ? await ask(w, { url: root + sharedFile('data/people', p.name + '-hair.webp'), side: HAIR / less, many: 1, gaps: true, blocks, priority }) : null;
      if (a.error || b?.error) {
        failed = true;
        console.error('somebody did not arrive', a.error ?? b?.error);
        continue;
      }
      a.sizes.forEach((row, k) => put(skin, SIDE / less, i * 2 + k, false, row));
      if (b) put(strands, HAIR / less, cast.slice(0, i).filter((o) => o.hair).length, true, b.sizes[0]);
      if (!upgrade) show(ids[i]);
    }
    w.terminate();
  })).then(() => {
    if (!upgrade) return;
    if (failed) { release(skin); release(strands); return; }
    publish();
  });
}

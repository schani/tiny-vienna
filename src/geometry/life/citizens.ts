import { need } from '../../need';
import * as THREE from 'three';
import { mark } from '../../render/shading';
import type { BodyKind } from './figures';
import type { Answer, Ask } from './squeeze.worker';

/**
 * The people one meets on foot: real models with photographs for skin and clothes, out of scripts/bake_people.py. They have no mesh of
 * their own: the corners of all of them lie in one picture, and each instance reads those of whoever it is, so a whole crowd is one draw.
 */

interface Person {
  name: string; kind: 'man' | 'woman' | 'child'; hair: boolean;
  joints: { shoulder: [number, number, number]; elbow: number; wrist: number; neck: [number, number] };
  /** how light the clothes are that may be dyed: above and below */
  mean: [number, number];
  /** colours from afar: top, trousers, skin, hair, shoes */
  far: [string, string, string, string, string];
  first: number; lods: Array<[number, number]>;
}
const LEGS = { man: [0.915, 0.092, 0.5, 0.085], woman: [0.865, 0.088, 0.475, 0.08], child: [0.6, 0.066, 0.325, 0.06] };

const WIDE = 2048, HEAD = 6, SIDE = 1024, HAIR = 512;
/** the bit of WEAR.MOZART, see bodyMesh.ts */
const WIG = 21;
/** metres from somebody on foot at which they get coarser, and at which the plain figures take over */
export const REAL_OFF = [9, 30, 110];

const none = () => new THREE.DataTexture(new Uint32Array(4), 1, 1, THREE.RGBAIntegerFormat, THREE.UnsignedIntType);
const uniforms = { uFolk: { value: none() as THREE.Texture }, uFolkRow: { value: none() as THREE.Texture }, uFolkSkin: { value: null as THREE.Texture | null }, uFolkHair: { value: null as THREE.Texture | null } };

/** Reads the corner of an instance: what the bones need of it, and what it looks like. `who` counts from 1. */
export const WHO = /* glsl */ `
uniform highp usampler2D uFolk, uFolkRow;
uniform int uFine;
vec4 aChain, aBone;
flat varying vec4 vWho;
flat varying vec4 vDye;
varying vec2 vSkin;
uvec4 folk( int i ) { return texelFetch( uFolk, ivec2( i % ${WIDE}, i / ${WIDE} ), 0 ); }
vec2 folkPair( uint v ) { return vec2( ivec2( int( v << 16 ) >> 16, int( v ) >> 16 ) ) / 16000.0; }
/** false: nothing here */
bool folkCorner( out vec3 p, out vec3 n ) {
  p = n = vec3( 0.0 );
  int who = int( iLookA.z >> 24 ) - 1;
  if ( who < 0 ) return false;
  uvec4 h0 = folk( who * ${HEAD} ), row = folk( who * ${HEAD} + 1 + uFine / 2 );
  uvec2 r = uFine % 2 == 0 ? row.xy : row.zw;
  if ( gl_VertexID >= int( r.y ) ) return false;
  int at = int( r.x ) + gl_VertexID;
  uint k = texelFetch( uFolkRow, ivec2( at % ${WIDE}, at / ${WIDE} ), 0 ).r;
  uvec4 v = folk( int( h0.x + k ) );
  vec4 a = uintBitsToFloat( folk( who * ${HEAD} + 3 ) ), b = uintBitsToFloat( folk( who * ${HEAD} + 4 ) ), c = uintBitsToFloat( folk( who * ${HEAD} + 5 ) );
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
  aBone = vec4( float( part ), float( v.w >> 4 & 4095u ) / 1300.0, 0.0, 0.0 );
  // a: hip, half width of hips, knee, ankle; b: shoulder, elbow; c: wrist, neck
  if ( part == 0 ) aChain = vec4( a.x, 0.0, 0.0, 0.0 );
  else if ( part <= 2 ) aChain = vec4( part == 1 ? - a.y : a.y, a.x, a.z, a.w );
  else if ( part <= 4 ) { aChain = vec4( part == 3 ? - b.x : b.x, b.y, b.w, c.x ); aBone.w = b.z; }
  else { aChain = vec4( a.x, c.y, 0.0, 0.0 ); aBone.w = c.z; }
  vWho = vec4( float( who ), float( layer ), float( h0.y ), wig ? 1.0 : 0.0 );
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
uniform highp sampler2DArray uFolkSkin, uFolkHair;
`;
const DRESSED = /* glsl */ `
{
  vec4 c;
  if ( vWho.y > 1.5 ) {
    c = texture( uFolkHair, vec3( vSkin, vWho.z ) );
    // strands are thin: from afar less of each is enough
    if ( c.a < 0.42 ) discard;
  } else c = texture( uFolkSkin, vec3( vSkin, vWho.x * 2.0 + vWho.y ) );
  if ( vDye.a > 0.0 ) {
    float l = dot( c.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) / vDye.a;
    c.rgb = mix( c.rgb * dot( vDye.rgb, vec3( 0.333 ) ) / vDye.a, vDye.rgb * clamp( l, 0.0, 2.6 ), 0.88 );
    // the shirt under the coat stays white
    if ( vWho.w > 0.5 ) c.rgb = mix( c.rgb, vec3( min( l * vDye.a * 1.3, 0.75 ) ), smoothstep( 5.0, 10.0, l ) );
  }
  // photographs of cloth and skin are brighter than those are
  diffuseColor.rgb *= c.rgb * 0.64;
}`;

interface Looks { material: THREE.Material; depth: THREE.Material; shade: THREE.Material }
let made: Looks[] | null = null;
/** what they are made of at each fineness; `bones` moves a corner as it moves those of the plain figures */
export function citizenLooks(bones: string, uNow: THREE.IUniform, shade: (name: string, pose: string, call: string, own: Record<string, THREE.IUniform>) => THREE.Material): Looks[] {
  return (made ??= [0, 1, 2].map((fine) => {
    const own = { ...uniforms, uNow, uFine: { value: fine } }, pose = `${bones}`;
    // strands float over the head and would throw blocks of shade on the hair below; the head throws that of the hair as well
    const cast = `#define NO_STRANDS\n${pose}`;
    const call = 'vec3 bP, objectNormal;\nif ( folkCorner( bP, objectNormal ) ) bPose( bP, objectNormal ); else bP = vec3( 0.0, -1e4, 0.0 );';
    const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.74, metalness: 0, side: THREE.DoubleSide });
    mark(m, 'G_CLEAN', 'G_NO_SNOW');
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, own);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${pose}varying float vFade;`)
        .replace('#include <beginnormal_vertex>', `${call}\nvFade = bBody.w;`)
        .replace('#include <begin_vertex>', 'vec3 transformed = bP;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${LOOKS}varying float vFade;`)
        .replace('#include <color_fragment>', `if ( vFade > 0.0 && fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ) < vFade ) discard;\n${DRESSED}`)
        // hair looks out of the head on either side of a strip
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif ( vWho.y > 1.5 ) { normal *= faceDirection; nonPerturbedNormal = normal; }');
    };
    m.customProgramCacheKey = () => 'tiny-wien-citizen';
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    depth.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, own);
      shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${cast}`).replace('#include <begin_vertex>', `${call}\nvec3 transformed = bP;`);
    };
    depth.customProgramCacheKey = () => 'tiny-wien-citizen-depth';
    return { material: m, depth, shade: shade(`citizens-${fine}`, cast, 'if ( folkCorner( p, n ) ) bPose( p, n ); else p = vec3( 0.0, -1e4, 0.0 );', own) };
  }));
}

let people: Person[] = [];
/** whose pictures have arrived */
const here: boolean[] = [];
const sizes = [0, 0, 0];
const shapes: THREE.BufferGeometry[] = [];
/** a shape without places: as many corners as the finest of them has */
export function citizenShape(fine: number): THREE.BufferGeometry {
  if (!shapes[fine]) {
    const g = (shapes[fine] = new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(new Uint8Array(sizes[fine] * 4), 4));
  }
  return shapes[fine];
}
export const citizensReady = (): boolean => people.length > 0;
export const isHere = (who: number): boolean => here[who - 1] === true;

const ofKind: Record<string, number[]> = { man: [], woman: [], child: [] };
/** bare shoulders or shorts, and short sleeves or a shirt alone */
const BARE = ['Female_Adult_03', 'Male_Adult_01'], LIGHT = ['Female_Adult_01', 'Female_Adult_08', 'Female_Adult_13', 'Female_Adult_17', 'Male_Adult_09', 'Male_Adult_11', 'Male_Adult_16', 'Male_Adult_20', 'Business_Male_06', 'Business_Male_07'];
let indoors: string[] = [];
/** who stays at home in the season; whoever is dressed from now on is somebody else */
export function keepWarm(season: string): void {
  indoors = season === 'winter' ? [...BARE, ...LIGHT] : season === 'autumn' ? BARE : [];
}
export interface Guise { /** 1.. */ who: number; dye: number; person: Person }
/** who somebody is; `r` 0..1 decides; in a costume: a suit whose coat may be dyed */
export function guise(kind: BodyKind, r: number, suit: boolean, costume = false): Guise | null {
  const all = ofKind[kind === 'lady' ? 'woman' : kind === 'costume' ? 'man' : kind] ?? [];
  const some = kind === 'child' ? all : all.filter((i) => people[i].name.startsWith('Business') === suit && (!costume || people[i].mean[0] > 0) && !indoors.includes(people[i].name));
  if (!some.length) return null;
  const x = r * some.length, i = some[Math.min(some.length - 1, Math.floor(x))], f = x % 1;
  // a third as in the photograph
  return { who: i + 1, dye: costume ? 1 : suit ? 0 : (f < 0.36 ? 0 : f < 0.6 ? 1 : f < 0.72 ? 2 : 3), person: people[i] };
}

const gridOf = (data: Uint32Array | Uint16Array, step: number): THREE.DataTexture => {
  const h = Math.ceil(data.length / step / WIDE), full = new (data.constructor as Uint32ArrayConstructor)(WIDE * h * step);
  full.set(data);
  const t = step === 4 ? new THREE.DataTexture(full, WIDE, h, THREE.RGBAIntegerFormat, THREE.UnsignedIntType) : new THREE.DataTexture(full, WIDE, h, THREE.RedIntegerFormat, THREE.UnsignedShortType);
  t.internalFormat = step === 4 ? 'RGBA32UI' : 'R16UI';
  t.needsUpdate = true;
  return t;
};

/** To be called before the crowd is built; without the file everybody stays a plain figure. */
export async function loadCitizens(base: string): Promise<void> {
  try {
    const data = await need(`${base}people/people.bin`, (r) => r.arrayBuffer());
    const n = new Uint32Array(data, 0, 1)[0], table = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, n))) as { corners: number; indices: number; people: Person[] };
    const corners = new Uint32Array(data, 4 + n, table.corners * 4), rows = new Uint16Array(data, 4 + n + table.corners * 16, table.indices), head = table.people.length * HEAD;
    const all = new Uint32Array((head + table.corners) * 4), real = new Float32Array(all.buffer);
    let hair = 0;
    table.people.forEach((p, i) => {
      const o = i * HEAD * 4, l = LEGS[p.kind], j = p.joints;
      all.set([head + p.first, p.hair ? hair++ : 0], o);
      real.set(p.mean, o + 2);
      all.set(p.lods.flat(), o + 4);
      real.set([l[0], l[1], l[2], l[3], ...j.shoulder, j.elbow, j.wrist, ...j.neck, 0], o + 12);
      p.lods.forEach(([, count], k) => (sizes[k] = Math.max(sizes[k], count)));
      ofKind[p.kind].push(i);
    });
    all.set(corners, head * 4);
    uniforms.uFolk.value = gridOf(all, 4);
    uniforms.uFolkRow.value = gridOf(rows, 1);
    people = table.people;
  } catch (e) {
    console.error('nobody to be met', e);
  }
}

let wanted = false;
/** Fetches how they look, a few at a time; `renderer` gets the pictures. */
export function dressCitizens(renderer: THREE.WebGLRenderer, base: string): void {
  if (wanted || !people.length) return;
  wanted = true;
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const plain = gl.getExtension('WEBGL_compressed_texture_s3tc'), s3 = gl.getExtension('WEBGL_compressed_texture_s3tc_srgb');
  const blocks = !!plain && !!s3, less = blocks ? 1 : 2, heads = people.filter((p) => p.hair).length;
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
  const skin = store(SIDE / less, people.length * 2, blocks ? s3!.COMPRESSED_SRGB_S3TC_DXT1_EXT : gl.SRGB8_ALPHA8);
  const strands = store(HAIR / less, Math.max(1, heads), blocks ? s3!.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT : gl.SRGB8_ALPHA8);
  uniforms.uFolkSkin.value = skin;
  uniforms.uFolkHair.value = strands;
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
  const workers = [0, 1].map(() => new Worker(new URL('./squeeze.worker.ts', import.meta.url), { type: 'module' }));
  const root = new URL(`${base}people/`, location.href).href;
  const queue = people.map((_, i) => i).sort((a, b) => ((a * 7) % people.length) - ((b * 7) % people.length));
  const ask = (w: Worker, q: Ask) => new Promise<Answer>((done) => {
    w.onmessage = ({ data }: MessageEvent<Answer>) => done(data);
    w.onerror = () => done({ url: q.url, sizes: [], error: 'the worker broke' });
    w.postMessage(q);
  });
  void Promise.all(workers.map(async (w) => {
    for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
      const p = people[i];
      const a = await ask(w, { url: `${root}${p.name}.webp`, side: SIDE / less, many: 2, gaps: false, blocks });
      const b = p.hair ? await ask(w, { url: `${root}${p.name}-hair.webp`, side: HAIR / less, many: 1, gaps: true, blocks }) : null;
      if (a.error || b?.error) {
        console.error('somebody did not arrive', a.error ?? b?.error);
        continue;
      }
      a.sizes.forEach((row, k) => put(skin, SIDE / less, i! * 2 + k, false, row));
      if (b) put(strands, HAIR / less, people.slice(0, i).filter((o) => o.hair).length, true, b.sizes[0]);
      here[i] = true;
    }
    w.terminate();
  }));
}

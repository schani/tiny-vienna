import * as THREE from 'three';
import { breath, due } from '../render/breath';
import { note } from '../render/recipes';
import { G } from '../render/shading';

/**
 * What the roofs are covered with, in patches of clean outline: scripts/build_cover.py found them on the orthophoto.
 * The roof materials take their colour from it wherever it knows one.
 */
export type Box = [x0: number, z0: number, x1: number, z1: number];
export interface Cover {
  w: number;
  h: number;
  x0: number;
  z0: number;
  step: number;
  /** where a piece cut out of it begins */
  left: number;
  top: number;
  /** sRGB, 3 per entry */
  palette: Uint8Array;
  cells: Uint8Array;
}
let cover: Cover | null = null;

export enum Ground {
  Plain,
  Leaves,
  Paving,
}
/** warm and pale: slabs or boards of a terrace */
const kindOf = (r: number, g: number, b: number, i: number): Ground => (i === 1 ? Ground.Leaves : r > 112 && r - b > 9 && r - g > 3 && r - g < 21 && r - b < 58 ? Ground.Paving : Ground.Plain);

/** Some servers unpack the file on the way. */
async function read(packed: ArrayBuffer): Promise<Cover> {
  const raw = new Uint8Array(packed, 0, 2)[0] === 0x1f ? await new Response(new Response(packed).body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : packed;
  const head = new DataView(raw);
  const [w, h] = [head.getUint16(0, true), head.getUint16(2, true)];
  return { w, h, x0: head.getFloat32(4, true), z0: head.getFloat32(8, true), step: head.getFloat32(12, true), left: 0, top: 0, palette: new Uint8Array(raw, 16, 768), cells: new Uint8Array(raw, 784, w * h) };
}
export async function openCover(packed: ArrayBuffer | null): Promise<void> {
  cover = packed && (await read(packed));
}
/** All of it takes up over a hundred megabytes: the workers get only what lies around their houses, and once they all have it the page lets go. */
export function cutCover([x0, z0, x1, z1]: Box, of = cover): Cover | null {
  if (!of) return null;
  const clamp = (v: number, most: number) => Math.max(0, Math.min(most, v));
  const [i0, i1] = [x0 - 3, x1 + 3].map((x) => clamp(Math.floor((x - of.x0) / of.step), of.w));
  const [j0, j1] = [z0 - 3, z1 + 3].map((z) => clamp(Math.floor((z - of.z0) / of.step), of.h));
  const cells = new Uint8Array((i1 - i0) * (j1 - j0));
  for (let j = j0; j < j1; j++) cells.set(of.cells.subarray(j * of.w + i0, j * of.w + i1), (j - j0) * (i1 - i0));
  return { w: i1 - i0, h: j1 - j0, x0: of.x0, z0: of.z0, step: of.step, left: i0, top: j0, palette: of.palette.slice(), cells };
}
export const layCover = (c: Cover | null): void => void (cover = c);
export const readCover = async (file: Blob | null, box: Box): Promise<Cover | null> => file && cutCover(box, await read(await file.arrayBuffer()));

const at = (x: number, z: number): number => {
  if (!cover) return 0;
  const i = Math.floor((x - cover.x0) / cover.step) - cover.left, j = Math.floor((z - cover.z0) / cover.step) - cover.top;
  return i < 0 || j < 0 || i >= cover.w || j >= cover.h ? 0 : cover.cells[j * cover.w + i];
};
/** colour of the roof at a place, null where it is not known */
export function coverColor(x: number, z: number): THREE.Color | null {
  const i = at(x, z);
  if (i < 2) return null;
  const p = cover!.palette;
  return new THREE.Color().setRGB(p[i * 3] / 255, p[i * 3 + 1] / 255, p[i * 3 + 2] / 255, THREE.SRGBColorSpace);
}
export function coverKind(x: number, z: number): Ground {
  const i = at(x, z);
  if (!i) return Ground.Plain;
  const p = cover!.palette;
  return kindOf(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], i);
}

/** rows of tiles that go to the graphics card at once */
const STRIP = 16;
/** pixels of the patches in one of the soft picture for afar */
const COARSE = 8;

/** cells along a tile of the picture, and tiles in a row of it */
const TILE = 16, ROW = 256;
/** Most of the city is street or one large roof: only tiles with a border in them are kept, and one of each plain kind. `where`: the tiles in their places */
async function tiled({ w, h, cells }: Cover): Promise<{ tiles: Uint8Array; count: number; where: Uint32Array; across: number; down: number }> {
  const [across, down] = [Math.ceil(w / TILE), Math.ceil(h / TILE)], where = new Uint32Array(across * down), plain = new Map<number, number>();
  let tiles = new Uint8Array(TILE * TILE * 4096), count = 0;
  const add = (): number => {
    if ((count + 1) * TILE * TILE > tiles.length) {
      const more = new Uint8Array(tiles.length * 2);
      more.set(tiles);
      tiles = more;
    }
    return count++;
  };
  // the first is empty: whatever lies outside
  plain.set(0, add());
  for (let j = 0; j < down; j++) {
    if (due()) await breath();
    for (let i = 0; i < across; i++) {
      const from = j * TILE * w + i * TILE, wide = Math.min(TILE, w - i * TILE), high = Math.min(TILE, h - j * TILE), first = cells[from];
      let same = wide === TILE && high === TILE;
      for (let v = 0; same && v < high; v++) for (let u = 0; u < wide; u++) if (cells[from + v * w + u] !== first) { same = false; break; }
      let n = same ? plain.get(first) : undefined;
      if (n === undefined) {
        n = add();
        for (let v = 0; v < high; v++) tiles.set(cells.subarray(from + v * w, from + v * w + wide), (n * TILE + v) * TILE);
        if (same) plain.set(first, n);
      }
      where[j * across + i] = n;
    }
  }
  return { tiles, count, where, across, down };
}

/** Hands the patches to the graphics card. */
export async function showCover(renderer: THREE.WebGLRenderer): Promise<void> {
  if (!cover) return;
  const { w, h, palette, cells, x0, z0, step } = cover, { tiles, count, where, across, down } = await tiled(cover);
  // tens of megabytes in one go would hold up the page
  const store = new THREE.WebGLRenderTarget(ROW * TILE, Math.ceil(count / ROW) * TILE, { format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  renderer.initRenderTarget(store);
  const fine = store.texture;
  const gl = renderer.getContext() as WebGL2RenderingContext, raw = (renderer.properties.get(fine) as { __webglTexture: WebGLTexture }).__webglTexture;
  for (let n = 0; n < count; n += ROW * STRIP) {
    const high = Math.min(STRIP, Math.ceil((count - n) / ROW)), row = ROW * TILE, picture = new Uint8Array(row * high * TILE);
    for (let k = n; k < Math.min(count, n + ROW * high); k++) {
      const to = (((k - n) / ROW) | 0) * TILE * row + (k % ROW) * TILE;
      for (let v = 0; v < TILE; v++) picture.set(tiles.subarray((k * TILE + v) * TILE, (k * TILE + v + 1) * TILE), to + v * row);
    }
    // not by copyTextureToTexture: it asks the card for its settings and so waits each time until all it was given before is done
    renderer.state.activeTexture(gl.TEXTURE0);
    renderer.state.bindTexture(gl.TEXTURE_2D, raw);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, (n / ROW) * TILE, row, high * TILE, gl.RED, gl.UNSIGNED_BYTE, picture);
    if (due()) await breath();
  }

  // the colours in the first row, below them column and row of the tile for each place
  const wide = Math.max(256, across), table = new Uint16Array(wide * (down + 1) * 4), half = THREE.DataUtils.toHalfFloat;
  const c = new THREE.Color();
  for (let i = 0; i < 256; i++) {
    const [r, g, b] = [palette[i * 3], palette[i * 3 + 1], palette[i * 3 + 2]];
    c.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
    table.set([c.r, c.g, c.b, kindOf(r, g, b, i)].map(half), i * 4);
  }
  const small = Array.from({ length: Math.max(ROW, Math.ceil(count / ROW)) }, (_, i) => half(i));
  where.forEach((n, i) => {
    const o = (((i / across) | 0) + 1) * wide + (i % across);
    table[o * 4] = small[n % ROW];
    table[o * 4 + 1] = small[(n / ROW) | 0];
  });
  const colors = new THREE.DataTexture(table, wide, down + 1, THREE.RGBAFormat, THREE.HalfFloatType);
  colors.needsUpdate = true;

  const [fw, fh] = [Math.floor(w / COARSE), Math.floor(h / COARSE)];
  const soft = new Uint8Array(fw * fh * 4);
  for (let j = 0; j < fh; j++) {
    if (due()) await breath();
    for (let i = 0; i < fw; i++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let v = 1; v < COARSE; v += 2)
        for (let u = 1; u < COARSE; u += 2) {
          const k = cells[(j * COARSE + v) * w + i * COARSE + u];
          if (!k) continue;
          r += palette[k * 3];
          g += palette[k * 3 + 1];
          b += palette[k * 3 + 2];
          n++;
        }
      if (n) soft.set([r / n, g / n, b / n, 255], (j * fw + i) * 4);
    }
  }
  // colour runs over the eaves, or streets would darken them in the smaller pictures
  for (let round = 0; round < 6; round++) {
    const had = soft.slice();
    for (let j = 1; j < fh - 1; j++) {
      if (due()) await breath();
      for (let i = 1; i < fw - 1; i++) {
        const o = (j * fw + i) * 4;
        if (had[o + 3]) continue;
        for (const q of [o - 4, o + 4, o - fw * 4, o + fw * 4]) if (had[q + 3]) soft.set(had.subarray(q, q + 4), o);
      }
    }
  }
  const far = new THREE.DataTexture(soft, fw, fh, THREE.RGBAFormat, THREE.UnsignedByteType);
  far.colorSpace = THREE.SRGBColorSpace;
  far.generateMipmaps = true;
  far.minFilter = THREE.LinearMipmapLinearFilter;
  far.magFilter = THREE.LinearFilter;
  far.needsUpdate = true;

  G.gCover.value = fine;
  G.gCoverColors.value = colors;
  G.gCoverFar.value = far;
  G.gCoverBox.value.set(x0, z0, step, step * COARSE);
}

const COLOR = /* glsl */ `
#ifdef USE_COLOR
vec3 gBase = vColor;
float gKind = 0.0;
if ( gCoverBox.z > 0.0 && ( normalize( vNormal ) * mat3( viewMatrix ) ).y > 0.25 ) {
  vec3 w = cameraPosition - vViewPosition * mat3( viewMatrix );
  float wide = max( length( dFdx( w.xz ) ), length( dFdy( w.xz ) ) );
  vec4 far = texture( gCoverFar, ( w.xz - gCoverBox.xy ) / gCoverBox.w / vec2( textureSize( gCoverFar, 0 ) ) );
  if ( far.a > 0.5 ) gBase = far.rgb / far.a;
  float near = 1.0 - smoothstep( 0.25, 0.7, wide );
  if ( near > 0.0 ) {
    // nobody laid them along a grid: the borders waver by a finger's breadth
    vec2 q = ( w.xz - gCoverBox.xy + 0.02 * vec2( sin( w.z * 2.3 + sin( w.x * 1.7 ) ), sin( w.x * 2.1 + sin( w.z * 1.9 ) ) ) ) / gCoverBox.z - 0.5;
    ivec2 i = ivec2( floor( q ) ), last = ( textureSize( gCoverColors, 0 ) - ivec2( 0, 1 ) ) * ${TILE} - 1;
    vec2 f = q - floor( q );
    // the covering with the most of the surroundings wins, so that borders run straight between the pixels
    vec4 k, s = vec4( 0.0 );
    for ( int n = 0; n < 4; n ++ ) k[ n ] = coverAt( clamp( i + ivec2( n & 1, n >> 1 ), ivec2( 0 ), last ) );
    float best = k.x, second = 0.0, most = 1.0;
    if ( any( notEqual( k, k.xxxx ) ) ) {
      for ( int n = 0; n < 16; n ++ ) {
        ivec2 o = ivec2( n & 3, n >> 2 ) - 1;
        vec2 d = vec2( o ) - f;
        float at = n == 5 ? k.x : n == 6 ? k.y : n == 9 ? k.z : n == 10 ? k.w : coverAt( clamp( i + o, ivec2( 0 ), last ) );
        s += exp( - 0.8 * dot( d, d ) ) * vec4( equal( k, vec4( at ) ) );
      }
      s *= step( 0.5, k );
      most = max( max( s.x, s.y ), max( s.z, s.w ) );
      best = most == s.x ? k.x : most == s.y ? k.y : most == s.z ? k.z : k.w;
      vec4 rest = s * vec4( notEqual( k, vec4( best ) ) );
      second = max( max( rest.x, rest.y ), max( rest.z, rest.w ) ) / most;
      most = 1.0;
    }
    if ( best > 0.5 ) {
      vec4 c = texelFetch( gCoverColors, ivec2( int( best ), 0 ), 0 );
      // a joint or a strip of flashing between two of them
      float joint = second > 0.0 ? smoothstep( 0.1, 0.0, ( most - second ) ) * ( 1.0 - smoothstep( 0.02, 0.08, wide ) ) : 0.0;
      gBase = mix( gBase, c.rgb * ( 1.0 - 0.3 * joint ), near );
      gKind = c.a;
    }
    if ( gKind > 1.5 && wide < 0.12 ) {
#ifdef G_DECK
      // slabs of half a metre
      vec2 slab = vMapUv * G_DECK / vec2( 0.6, 0.4 );
      slab.x += 0.5 * mod( floor( slab.y ), 2.0 );
      vec2 e = ( 0.5 - abs( fract( slab ) - 0.5 ) ) * vec2( 0.6, 0.4 );
      float gap = 1.0 - smoothstep( 0.005, 0.012 + wide, min( e.x, e.y ) );
      gBase *= ( 0.93 + 0.14 * fract( sin( dot( floor( slab ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) ) * ( 1.0 - 0.45 * gap * ( 1.0 - smoothstep( 0.03, 0.12, wide ) ) );
#endif
    }
  }
}
diffuseColor.rgb *= gBase;
#endif
`;
const PARS = /* glsl */ `
#include <common>
uniform sampler2D gCover, gCoverFar;
uniform highp sampler2D gCoverColors;
uniform vec4 gCoverBox;
float coverAt( ivec2 p ) {
  ivec2 tile = ivec2( texelFetch( gCoverColors, p / ${TILE} + ivec2( 0, 1 ), 0 ).xy + 0.5 );
  return floor( texelFetch( gCover, tile * ${TILE} + p % ${TILE}, 0 ).r * 255.0 + 0.5 );
}
`;

/** Makes a roof material take its colour from the patches. `deck`: metres per repeat of its picture, where terraces can lie on it. */
export function covered<T extends THREE.MeshStandardMaterial>(mat: T, deck?: number): T {
  const own = mat.onBeforeCompile;
  const key = mat.customProgramCacheKey();
  mat.onBeforeCompile = (shader, renderer) => {
    own.call(mat, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', PARS).replace('#include <color_fragment>', COLOR);
  };
  note(mat, 'covered', deck);
  mat.customProgramCacheKey = () => `${key} covered`;
  if (deck) mat.defines = { ...mat.defines, G_DECK: deck.toFixed(3) };
  return mat;
}

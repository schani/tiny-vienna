import * as THREE from 'three';
import { breath, due } from '../render/breath';
import { free } from '../render/free';
import { note } from '../render/recipes';
import { G } from '../render/shading';
import { COARSE, Ground, kindOf, pack, read, ROW, STRIP, TILE, type Box, type Cover, type Packed } from './coverPack';

export { Ground, type Box, type Cover };

/**
 * What the roofs are covered with, in patches of clean outline: scripts/build_cover.py found them on the orthophoto.
 * The roof materials take their colour from it wherever it knows one.
 */
let cover: Cover | null = null;
/** Compact tiled form kept on the page until every square of houses has its piece. */
let packedCover: { box: Packed['box']; w: number; h: number; palette: Uint8Array; strips: Uint8Array[]; table: Uint16Array; wide: number; releaseTable: () => void } | null = null;

/** Exact integer decode of IEEE 754 half-float values (0..2048). */
const unhalf = (h: number): number => {
  if (!h) return 0;
  const e = ((h >> 10) & 31) - 15;
  const m = (h & 1023) | 1024;
  return e >= 10 ? m << (e - 10) : m >> (10 - e);
};

export async function openCover(packed: ArrayBuffer | null): Promise<void> {
  layCover(packed && (await read(packed)));
}

/** Keeps the already-tiled patches for cutting house squares (used by ?bake, which does not call showCover). */
export async function openPacked(packed: Promise<Packed> | null): Promise<void> {
  if (!packed) return;
  const { box, w, h, palette, strips, table, wide, soft } = await packed;
  free(soft);
  packedCover = { box, w, h, palette, strips, table, wide, releaseTable: () => free(table) };
}

/** All of it takes up over a hundred megabytes: the workers get only what lies around their houses, and once they all have it the page lets go. */
export function cutCover([x0, z0, x1, z1]: Box, of = cover): Cover | null {
  const clamp = (v: number, most: number) => Math.max(0, Math.min(most, v));
  if (of) {
    const [i0, i1] = [x0 - 3, x1 + 3].map((x) => clamp(Math.floor((x - of.x0) / of.step), of.w));
    const [j0, j1] = [z0 - 3, z1 + 3].map((z) => clamp(Math.floor((z - of.z0) / of.step), of.h));
    const cells = new Uint8Array((i1 - i0) * (j1 - j0));
    for (let j = j0; j < j1; j++) cells.set(of.cells.subarray(j * of.w + i0, j * of.w + i1), (j - j0) * (i1 - i0));
    return { w: i1 - i0, h: j1 - j0, x0: of.x0, z0: of.z0, step: of.step, left: i0, top: j0, palette: of.palette.slice(), cells };
  }
  const p = packedCover;
  if (!p) return null;
  const [bx0, bz0, step] = p.box;
  const [i0, i1] = [x0 - 3, x1 + 3].map((x) => clamp(Math.floor((x - bx0) / step), p.w));
  const [j0, j1] = [z0 - 3, z1 + 3].map((z) => clamp(Math.floor((z - bz0) / step), p.h));
  const outW = i1 - i0, outH = j1 - j0, cells = new Uint8Array(outW * outH);
  if (outW > 0 && outH > 0) {
    const rowWidth = ROW * TILE;
    const ti0 = Math.floor(i0 / TILE), ti1 = Math.floor((i1 - 1) / TILE);
    const tj0 = Math.floor(j0 / TILE), tj1 = Math.floor((j1 - 1) / TILE);
    for (let tj = tj0; tj <= tj1; tj++) {
      const v0 = Math.max(0, j0 - tj * TILE), v1 = Math.min(TILE, j1 - tj * TILE);
      const tRowOff = (tj + 1) * p.wide;
      for (let ti = ti0; ti <= ti1; ti++) {
        const o = (tRowOff + ti) * 4;
        const col = unhalf(p.table[o]), tRow = unhalf(p.table[o + 1]);
        const strip = p.strips[(tRow / STRIP) | 0];
        const baseY = (tRow % STRIP) * TILE, baseX = col * TILE;
        const u0 = Math.max(0, i0 - ti * TILE), u1 = Math.min(TILE, i1 - ti * TILE);
        const len = u1 - u0;
        for (let v = v0; v < v1; v++) {
          const src = (baseY + v) * rowWidth + baseX + u0;
          const dst = (tj * TILE + v - j0) * outW + (ti * TILE + u0 - i0);
          cells.set(strip.subarray(src, src + len), dst);
        }
      }
    }
  }
  return { w: outW, h: outH, x0: bx0, z0: bz0, step, left: i0, top: j0, palette: p.palette.slice(), cells };
}

export function layCover(c: Cover | null): void {
  if (cover && cover !== c) free(cover.cells);
  cover = c;
  if (!c && packedCover) {
    for (const s of packedCover.strips) free(s);
    packedCover.releaseTable();
    packedCover = null;
  }
}

export async function readCover(file: Blob | null, box: Box): Promise<Cover | null> {
  if (!file) return null;
  const full = await read(await file.arrayBuffer());
  const piece = cutCover(box, full);
  free(full.cells);
  return piece;
}

const at = (x: number, z: number): number => {
  if (cover) {
    const i = Math.floor((x - cover.x0) / cover.step) - cover.left, j = Math.floor((z - cover.z0) / cover.step) - cover.top;
    return i < 0 || j < 0 || i >= cover.w || j >= cover.h ? 0 : cover.cells[j * cover.w + i];
  }
  const p = packedCover;
  if (!p) return 0;
  const i = Math.floor((x - p.box[0]) / p.box[2]), j = Math.floor((z - p.box[1]) / p.box[2]);
  if (i < 0 || j < 0 || i >= p.w || j >= p.h) return 0;
  const o = (((j / TILE) | 0) + 1) * p.wide + ((i / TILE) | 0);
  const col = unhalf(p.table[o * 4]), tRow = unhalf(p.table[o * 4 + 1]);
  return p.strips[(tRow / STRIP) | 0][((tRow % STRIP) * TILE + (j % TILE)) * (ROW * TILE) + col * TILE + (i % TILE)];
};
const activePalette = (): Uint8Array => (cover ?? packedCover)!.palette;
/** colour of the roof at a place, null where it is not known */
export function coverColor(x: number, z: number): THREE.Color | null {
  const i = at(x, z);
  if (i < 2) return null;
  const p = activePalette();
  return new THREE.Color().setRGB(p[i * 3] / 255, p[i * 3 + 1] / 255, p[i * 3 + 2] / 255, THREE.SRGBColorSpace);
}
export function coverKind(x: number, z: number): Ground {
  const i = at(x, z);
  if (!i) return Ground.Plain;
  const p = activePalette();
  return kindOf(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], i);
}

/** Packing takes half a second: a worker does it, or the page if there is none. To be asked for before the line is full of other things. */
export const packCover = (file: Blob): Promise<Packed> =>
  new Promise<Packed>((done, fail) => {
    const worker = new Worker(new URL('./cover.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<Packed | null>) => {
      worker.terminate();
      if (data) done(data);
      else fail(new Error('cover'));
    };
    worker.onerror = fail;
    worker.postMessage(file);
  }).catch(async () => pack(await read(await file.arrayBuffer())));

/** Hands the patches to the graphics card. `keep`: retain the tiled strips until `layCover(null)` so house builders can cut pieces from them. */
export async function showCover(renderer: THREE.WebGLRenderer, packed: Promise<Packed> | null, keep = false): Promise<void> {
  if (!packed) return;
  const { box, w, h, palette, strips, table, wide, soft, across } = await packed, [x0, z0, step] = box, row = ROW * TILE;
  // tens of megabytes in one go would hold up the page
  const store = new THREE.WebGLRenderTarget(row, strips.reduce((s, p) => s + p.length, 0) / row, { format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  renderer.initRenderTarget(store);
  const fine = store.texture;
  const gl = renderer.getContext() as WebGL2RenderingContext, raw = (renderer.properties.get(fine) as { __webglTexture: WebGLTexture }).__webglTexture;
  let from = 0;
  for (const strip of strips) {
    // not by copyTextureToTexture: it asks the card for its settings and so waits each time until all it was given before is done
    renderer.state.activeTexture(gl.TEXTURE0);
    renderer.state.bindTexture(gl.TEXTURE_2D, raw);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, from, row, strip.length / row, gl.RED, gl.UNSIGNED_BYTE, strip);
    from += strip.length / row;
    if (!keep) free(strip);
    if (due()) await breath();
  }
  const colors = new THREE.DataTexture(table, wide, table.length / wide / 4, THREE.RGBAFormat, THREE.HalfFloatType);
  colors.needsUpdate = true;
  let uploaded = false, cutDone = !keep;
  const dropTable = () => {
    if (!uploaded || !cutDone) return;
    free(table);
    (colors.image as { data: unknown }).data = null;
  };
  colors.onUpdate = () => {
    uploaded = true;
    dropTable();
  };
  if (keep) {
    packedCover = { box, w, h, palette, strips, table, wide, releaseTable: () => { cutDone = true; dropTable(); } };
  }
  const far = new THREE.DataTexture(soft, across, soft.length / across / 4, THREE.RGBAFormat, THREE.UnsignedByteType);
  far.colorSpace = THREE.SRGBColorSpace;
  far.generateMipmaps = true;
  far.minFilter = THREE.LinearMipmapLinearFilter;
  far.magFilter = THREE.LinearFilter;
  far.needsUpdate = true;
  far.onUpdate = () => {
    free(soft);
    (far.image as { data: unknown }).data = null;
  };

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

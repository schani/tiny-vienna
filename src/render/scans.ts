import * as THREE from 'three';
import { rock } from '../geometry/wallStone';
import list from './scans.json';

/**
 * Surfaces photographed from life (polyhaven.com, ambientcg.com, Wikimedia Commons, all CC0; scripts/bake_surfaces.py): one array of pictures each for colour with
 * height and for slope, roughness and hollows, shared by all materials. The colour is that of the scan divided by its mean, so that every wall
 * keeps its own. They come after the first picture stands; until then, and where the graphics card knows neither format, surfaces are drawn as
 * the shaders make them up.
 */
export type Surface = keyof typeof list;
interface Info { metres: number; deep: number; lean: number; rough: number }
const NAMES = Object.keys(list) as Surface[];
const INFO = Object.values(list) as Info[];
const SIZE = 1024, LEVELS = 11;

const array = () => {
  const t = new THREE.DataArrayTexture(null, 1, 1, 1);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
/** shared by all materials, see shading.ts */
export const SCANS = {
  gScanC: { value: array() },
  gScanN: { value: array() },
  /** 0..1: how far each has come */
  gScanOn: { value: new Float32Array(NAMES.length) },
};

const floats = (k: keyof Info) => `float[](${INFO.map((i) => i[k].toFixed(5)).join(',')})`;
export const SCAN_PARS = /* glsl */ `
uniform highp sampler2DArray gScanC, gScanN;
uniform float gScanOn[ ${NAMES.length} ];
${NAMES.map((n, i) => `#define S_${n.toUpperCase()} ${i}`).join('\n')}
const float gScanSize[ ${NAMES.length} ] = ${floats('metres')};
const float gScanDeep[ ${NAMES.length} ] = ${floats('deep')};
const float gScanLean[ ${NAMES.length} ] = ${floats('lean')};
struct Scan {
  /** colour over its mean */
  vec3 tone;
  /** height in metres above the middle, share of 0..1 */
  float high, up;
  /** along u and v */
  vec2 slope;
  float rough, open;
};
Scan gScanMix( Scan a, Scan b, float t ) { return Scan( mix( a.tone, b.tone, t ), mix( a.high, b.high, t ), mix( a.up, b.up, t ), mix( a.slope, b.slope, t ), mix( a.rough, b.rough, t ), mix( a.open, b.open, t ) ); }
const Scan gScanNone = Scan( vec3( 1.0 ), 0.0, 0.5, vec2( 0.0 ), 0.9, 1.0 );
/** \`p\`, \`dx\`, \`dy\`: metres on the surface and their steps from pixel to pixel; v runs up. As it was scanned: for what has courses. */
Scan gScanRaw( int k, vec2 p, vec2 dx, vec2 dy ) {
  float s = 1.0 / gScanSize[ k ];
  vec2 at = vec2( p.x, - p.y ) * s;
  dx = vec2( dx.x, - dx.y ) * s; dy = vec2( dy.x, - dy.y ) * s;
  vec4 c = textureGrad( gScanC, vec3( at, float( k ) ), dx, dy ), n = textureGrad( gScanN, vec3( at, float( k ) ), dx, dy );
  return Scan( c.rgb / 0.214, ( c.a - 0.5 ) * gScanDeep[ k ], c.a, vec2( 0.5 - n.rg ) * 2.0 * gScanLean[ k ], n.b, n.a );
}
#if defined( G_MINERAL ) && ( G_MINERAL == ${rock.rubble} || G_MINERAL == ${rock.conglomerate} || G_MINERAL == ${rock.fineAggregate} )
// Two independent reliefs share the same array index. Each has its
// own luminance, slopes and height. Keep the same UV gradient throughout
// the short parallax search, including at disocclusions.
vec4 gReliefSample( bool rubble, vec2 uv, vec2 dx, vec2 dy ) {
  vec3 p = vec3( uv, float( S_RELIEF ) );
  return rubble ? textureGrad( gScanC, p, dx, dy ) : textureGrad( gScanN, p, dx, dy );
}
Scan gRelief( bool rubble, bool fine, vec2 p, vec2 dx, vec2 dy, vec2 view ) {
  vec2 scale = vec2( 1., -1. ) / ( rubble ? 6. : fine ? .55 : 1.02 );
  float deep = rubble ? .042 : fine ? .0049 : .009;
  // A small, slowly varying offset breaks the periodic alignment of
  // the sockets. Carry its Jacobian into the mip choice.
  mat2 freq = mat2( 5.7, -4.2, 3.8, 6.3 ) * ( rubble ? .28 : 1. );
  vec2 phase = freq * p;
  float amount = rubble ? .072 : .019;
  vec2 uv = ( p + amount * sin( phase ) ) * scale;
  vec2 change = amount * cos( phase );
  dx = ( dx + change * ( freq * dx ) ) * scale;
  dy = ( dy + change * ( freq * dy ) ) * scale;
  vec4 hit = gReliefSample( rubble, uv, dx, dy );
  vec2 ray = view * scale * deep;
  // The displaced section is smaller than a pixel beyond this range.
  float span = length( ray ) / max( max( length( dx ), length( dy ) ), 1.e-6 );
  ray *= smoothstep( .5, 2., span );
  if ( span > .5 ) {
    float shift = hit.a - .5;
    hit = gReliefSample( rubble, uv + ray * shift, dx, dy );
    shift = mix( shift, hit.a - .5, .5 );
    hit = gReliefSample( rubble, uv + ray * shift, dx, dy );
  }
  Scan result = gScanNone;
  result.up = hit.a;
  result.high = ( hit.a - .5 ) * deep;
  result.tone = vec3( hit.r / .45 );
  result.slope = ( .5 - hit.gb ) * ( rubble ? 1.8 : 2.8 );
  return result;
}
#endif
#if defined( G_MINERAL ) && ( G_MINERAL == ${rock.granite} || G_MINERAL == ${rock.conglomerate} || G_MINERAL == ${rock.fineAggregate} )
/** A cut through granite or aggregate. A fixed tile is conspicuous on a large
 * polished panel. Blend the three neighbouring cuts in a triangular grid.
 * Rotate each gradient with its UVs and carry the slope back to the wall. */
Scan gStoneCuts( vec2 p, vec2 dx, vec2 dy, bool aggregate, bool fine, vec2 view ) {
  vec2 cell = mat2( 1., 0., -0.57735, 1.1547 ) * p * ( aggregate ? ( fine ? 2.7 : 1.65 ) : 9. );
  vec2 id = floor( cell ), f = fract( cell );
  float corner = step( 1., f.x + f.y );
  vec3 w = vec3( abs( 1. - f.x - f.y ), abs( f.x - corner ), abs( f.y - corner ) );
  w *= w;
  // Keep distinct clasts intact across most of each triangle. Granite
  // grain instead needs constant variance where the three cuts meet.
  if ( aggregate ) {
    w *= w;
    w /= dot( w, vec3( 1. ) );
  } else w /= length( w );
  Scan result = gScanNone;
  for ( int i = 0; i < 3; ++i ) {
    vec2 h = id + ( i == 0 ? vec2( corner ) : i == 1 ? vec2( 1. - corner, corner ) : vec2( corner, 1. - corner ) );
    vec3 seed = fract( h.xyx * vec3( 0.1031, 0.1030, 0.0973 ) );
    seed += dot( seed, seed.yzx + 33.33 );
    seed = fract( ( seed.xxy + seed.yzz ) * seed.zyx );
    float a = seed.z * 6.2831853;
    mat2 rot = mat2( cos( a ), sin( a ), -sin( a ), cos( a ) );
    float scale = aggregate ? mix( .92, 1.08, seed.x ) : mix( 5.8, 9.8, seed.x );
    vec2 pos = rot * ( p * scale ) + seed.xy, ax = rot * ( dx * scale ), ay = rot * ( dy * scale );
    // WebGL does not let ?: choose between structures
    Scan cut;
#if G_MINERAL == ${rock.granite}
    cut = gScanRaw( S_GRANITE, pos, ax, ay );
#else
    cut = gRelief( false, fine, pos, ax, ay, rot * view );
#endif
    result.tone += ( cut.tone - 1. ) * w[i];
    result.slope += ( cut.slope * rot ) * ( ( aggregate ? 1. : .28 ) * w[i] );
  }
  return result;
}
#endif
/** Without repeats: each region, as wide as \`patch_\` of a repeat, shows another part of the scan, and the higher of two wins where they meet. */
Scan gScan( int k, vec2 p, vec2 dx, vec2 dy, float wander ) {
  float l = wander * 9.0, i = floor( l ), f = l - i;
  if ( f < 0.3 ) {
    vec2 oa = fract( sin( vec2( 3.0, 7.0 ) * i ) * 43.7 ) * gScanSize[ k ];
    return gScanRaw( k, p + oa, dx, dy );
  }
  if ( f > 0.7 ) {
    vec2 ob = fract( sin( vec2( 3.0, 7.0 ) * ( i + 1.0 ) ) * 43.7 ) * gScanSize[ k ];
    return gScanRaw( k, p + ob, dx, dy );
  }
  vec2 oa = fract( sin( vec2( 3.0, 7.0 ) * i ) * 43.7 ) * gScanSize[ k ], ob = fract( sin( vec2( 3.0, 7.0 ) * ( i + 1.0 ) ) * 43.7 ) * gScanSize[ k ];
  Scan a = gScanRaw( k, p + oa, dx, dy ), b = gScanRaw( k, p + ob, dx, dy );
  return gScanMix( a, b, smoothstep( 0.35, 0.65, f + 0.3 * ( b.up - a.up ) * ( 1.0 - abs( 2.0 * f - 1.0 ) / 0.4 ) ) );
}
/** Same as gScanRaw / gScan, but reads colour and height only (skips gScanN where slope, roughness and hollows are unused). */
vec4 gScanColorRaw( int k, vec2 p, vec2 dx, vec2 dy ) {
  float s = 1.0 / gScanSize[ k ];
  vec2 at = vec2( p.x, - p.y ) * s;
  dx = vec2( dx.x, - dx.y ) * s; dy = vec2( dy.x, - dy.y ) * s;
  vec4 c = textureGrad( gScanC, vec3( at, float( k ) ), dx, dy );
  return vec4( c.rgb / 0.214, c.a );
}
vec4 gScanColorW( int k, vec2 p, vec2 dx, vec2 dy, float wander, out float blend ) {
  float l = wander * 9.0, i = floor( l ), f = l - i;
  if ( f < 0.3 ) {
    blend = 0.0;
    vec2 oa = fract( sin( vec2( 3.0, 7.0 ) * i ) * 43.7 ) * gScanSize[ k ];
    return gScanColorRaw( k, p + oa, dx, dy );
  }
  if ( f > 0.7 ) {
    blend = 1.0;
    vec2 ob = fract( sin( vec2( 3.0, 7.0 ) * ( i + 1.0 ) ) * 43.7 ) * gScanSize[ k ];
    return gScanColorRaw( k, p + ob, dx, dy );
  }
  vec2 oa = fract( sin( vec2( 3.0, 7.0 ) * i ) * 43.7 ) * gScanSize[ k ], ob = fract( sin( vec2( 3.0, 7.0 ) * ( i + 1.0 ) ) * 43.7 ) * gScanSize[ k ];
  vec4 a = gScanColorRaw( k, p + oa, dx, dy ), b = gScanColorRaw( k, p + ob, dx, dy );
  blend = smoothstep( 0.35, 0.65, f + 0.3 * ( b.a - a.a ) * ( 1.0 - abs( 2.0 * f - 1.0 ) / 0.4 ) );
  return mix( a, b, blend );
}
vec4 gScanColor( int k, vec2 p, vec2 dx, vec2 dy, float wander ) {
  float unused;
  return gScanColorW( k, p, dx, dy, wander, unused );
}
vec2 gScanSlopeRaw( int k, vec2 p, vec2 dx, vec2 dy ) {
  float s = 1.0 / gScanSize[ k ];
  vec2 at = vec2( p.x, - p.y ) * s;
  dx = vec2( dx.x, - dx.y ) * s; dy = vec2( dy.x, - dy.y ) * s;
  return vec2( 0.5 - textureGrad( gScanN, vec3( at, float( k ) ), dx, dy ).rg ) * 2.0 * gScanLean[ k ];
}
vec2 gScanSlopeW( int k, vec2 p, vec2 dx, vec2 dy, float wander, float blend ) {
  float i = floor( wander * 9.0 );
  if ( blend <= 0.0 ) {
    vec2 oa = fract( sin( vec2( 3.0, 7.0 ) * i ) * 43.7 ) * gScanSize[ k ];
    return gScanSlopeRaw( k, p + oa, dx, dy );
  }
  if ( blend >= 1.0 ) {
    vec2 ob = fract( sin( vec2( 3.0, 7.0 ) * ( i + 1.0 ) ) * 43.7 ) * gScanSize[ k ];
    return gScanSlopeRaw( k, p + ob, dx, dy );
  }
  vec2 oa = fract( sin( vec2( 3.0, 7.0 ) * i ) * 43.7 ) * gScanSize[ k ], ob = fract( sin( vec2( 3.0, 7.0 ) * ( i + 1.0 ) ) * 43.7 ) * gScanSize[ k ];
  return mix( gScanSlopeRaw( k, p + oa, dx, dy ), gScanSlopeRaw( k, p + ob, dx, dy ), blend );
}
`;

/** what has come, for reports */
export const arrived = { bytes: 0, memory: 0, format: '', took: 0 };

/** Fetches them, the ones first that are asked for first. `ready`: called whenever one can be seen, so that a still picture is painted anew. */
export async function fetchScans(renderer: THREE.WebGLRenderer, base = 'data/surfaces/', first: Surface[] = [], ready: (name: Surface) => void = () => undefined): Promise<void> {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const astc = gl.getExtension('WEBGL_compressed_texture_astc'), bptc = gl.getExtension('EXT_texture_compression_bptc');
  if (!astc && !bptc) return;
  const block = astc ? 6 : 4, format = astc ? 31 : 6;
  const formats = astc ? [astc.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR, astc.COMPRESSED_RGBA_ASTC_6x6_KHR] : [bptc!.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT, bptc!.COMPRESSED_RGBA_BPTC_UNORM_EXT];
  arrived.format = astc ? 'ASTC 6x6' : 'BC7';
  const start = performance.now();
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const textures: WebGLTexture[] = [];
  for (const [i, f] of formats.entries()) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, LEVELS, f, SIZE, SIZE, NAMES.length);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, i ? 4 : 8);
    // three only binds it
    Object.assign(renderer.properties.get(i ? SCANS.gScanN.value : SCANS.gScanC.value) as object, { __webglTexture: t, __webglInit: true });
    textures.push(t);
    renderer.state.unbindTexture();
    // to find the memory takes the driver a tenth of a second
    await new Promise((r) => requestAnimationFrame(r));
  }
  const workers = [0, 1].map(() => new Worker(new URL('./scans.worker.ts', import.meta.url), { type: 'module' }));
  const waiting = new Map<number, (m: { levels?: Uint8Array[]; size?: number; error?: string }) => void>();
  for (const w of workers) w.onmessage = ({ data }) => (waiting.get(data.id)?.(data), waiting.delete(data.id));
  const root = new URL(base, document.baseURI).href;
  let id = 0;
  const order = [...first, ...NAMES.filter((n) => !first.includes(n))], queue = order.slice();
  const each = async (w: Worker) => {
    for (let name; (name = queue.shift()); ) {
      const k = NAMES.indexOf(name);
      const [c, n] = await Promise.all(['c', 'n'].map((kind) => new Promise<{ levels?: Uint8Array[]; size?: number; error?: string }>((done) => {
        waiting.set(id, done);
        w.postMessage({ id: id++, base: root, file: `${name}-${kind}.ktx2`, format });
      })));
      if (!c.levels || !n.levels) { console.warn(`surface ${name}: ${c.error ?? n.error}`); continue; }
      for (const [i, m] of [c, n].entries()) {
        arrived.bytes += m.size!;
        for (const [l, px] of m.levels!.entries()) {
          const s = Math.max(1, SIZE >> l);
          gl.bindTexture(gl.TEXTURE_2D_ARRAY, textures[i]);
          gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, l, 0, 0, k, s, s, 1, formats[i], px);
        }
        renderer.state.unbindTexture();
        // a few hundred kilobytes a frame
        await new Promise((r) => requestAnimationFrame(r));
      }
      SCANS.gScanOn.value[k] = 1;
      ready(name);
    }
  };
  await Promise.all(workers.map(each));
  for (const w of workers) w.terminate();
  arrived.memory = 2 * NAMES.length * Array.from({ length: LEVELS }, (_, l) => Math.ceil(Math.max(1, SIZE >> l) / block) ** 2 * 16).reduce((a, b) => a + b);
  arrived.took = performance.now() - start;
}

import * as THREE from 'three';
import type { Answer, Ask } from './life/squeeze.worker';

/**
 * The people who serve and sit in shops, out of scripts/bake_shopfolk.py: photographed from a ring of places, with how far each spot stands
 * out. The rooms behind the panes are only computed, so nobody made of triangles can stand in them; the shader follows the line of sight
 * into these pictures instead.
 */
const SIDE = 2048, MANY = 5;
export const shopFolk = { uShopFolk: { value: null as THREE.Texture | null }, uShopFolkHere: { value: 0 } };

export const SHOP_FOLK = /* glsl */ `
uniform highp sampler2DArray uShopFolk;
uniform float uShopFolkHere;
/** Somebody seen from \`a\` along \`d\`, both in their own frame (they look to -z); fine: metres a pixel is wide there. How far away they are met, or -1. */
float sFolk( vec3 a, vec3 d, vec4 h, bool sits, float fine, out vec3 col, out vec3 n ) {
  float foot = sits ? 0.0 : 0.72, high = sits ? 1.5 : 1.15, wide = high * 340.0 / 512.0, many = sits ? 8.0 : 6.0;
  vec3 b = vec3( - a.x, a.y, - a.z - ( sits ? 0.15 : 0.12 ) ), e = vec3( - d.x, d.y, - d.z );
  // nobody stands quite still
  b.x += 0.007 * sin( gTime * 0.55 + h.y * 40.0 ) * smoothstep( foot + 0.1, foot + high, b.y );
  float around = degrees( atan( - e.x, - e.z ) );
  float view = sits ? mod( around / 45.0 + 8.0, 8.0 ) : clamp( ( around + 75.0 ) / 30.0, 0.0, 4.999 );
  float first = ( sits ? 48.0 : 0.0 ) + many * floor( h.x * ( sits ? 5.999 : 7.999 ) ), w = smoothstep( 0.25, 0.75, fract( view ) ), lod = clamp( log2( fine * 512.0 / high ), 0.0, 4.0 );
  vec4 sum = vec4( 0.0 );
  float far_ = 0.0;
  n = vec3( 0.0 );
  for ( int k = 0; k < 2; k ++ ) {
    float share = k == 0 ? 1.0 - w : w, i = mod( floor( view ) + float( k ), many ), turn = sits ? radians( 45.0 * i ) : radians( 30.0 * i - 75.0 );
    if ( share < 0.004 ) continue;
    vec3 to = vec3( sin( turn ), 0.0, cos( turn ) ), right = vec3( to.z, 0.0, - to.x );
    float cell = first + i, page = floor( cell / 24.0 ), slot = cell - page * 24.0, out_ = 0.05, s = 0.0;
    vec2 at = vec2( mod( slot, 6.0 ) * 340.0, floor( slot / 6.0 ) * 512.0 ), uv = vec2( 0.0 ), edge = vec2( 0.6 / 340.0, 0.6 / 512.0 ) * exp2( lod );
    vec4 face = vec4( 0.0 );
    for ( int j = 0; j < 5; j ++ ) {
      s = ( out_ - dot( b, to ) ) / min( dot( e, to ), - 0.2 );
      vec3 q = b + e * s;
      uv = vec2( dot( q, right ) / wide + 0.5, ( foot + high - q.y ) / high );
      vec2 in_ = clamp( uv, edge * 2.0, 1.0 - edge * 2.0 );
      face = textureLod( uShopFolk, vec3( ( vec2( mod( page, 2.0 ), floor( page * 0.5 ) ) * 1024.0 + ( at + in_ * vec2( 340.0, 512.0 ) ) * 0.5 ) / 2048.0, 4.0 ), max( 0.0, lod - 1.0 ) );
      out_ = mix( out_, ( face.a - 0.6 ) / 0.7, j < 2 ? 1.0 : 0.7 );
    }
    vec4 c = textureLod( uShopFolk, vec3( ( at + clamp( uv, edge, 1.0 - edge ) * vec2( 340.0, 512.0 ) ) / 2048.0, page ), lod );
    if ( uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 ) c.a = 0.0;
    float weight = share * c.a;
    vec2 f = face.rg * 2.0 - 1.0;
    sum += vec4( pow( c.rgb, vec3( 2.2 ) ) * weight, weight );
    far_ += s * weight;
    n += weight * ( right * f.x + vec3( 0.0, f.y, 0.0 ) + to * sqrt( max( 0.02, 1.0 - dot( f, f ) ) ) );
  }
  if ( sum.a < 0.5 ) return - 1.0;
  col = sum.rgb / sum.a;
  n = normalize( n * vec3( - 1.0, 1.0, - 1.0 ) );
  return far_ / sum.a;
}
`;

let wanted = false;
/** Fetches them; until they are here a plain figure stands in for each. */
export function dressShopFolk(renderer: THREE.WebGLRenderer, base: string): void {
  if (wanted) return;
  wanted = true;
  const gl = renderer.getContext() as WebGL2RenderingContext, s3 = gl.getExtension('WEBGL_compressed_texture_s3tc');
  const blocks = !!s3, side = blocks ? SIDE : SIDE / 2, format = blocks ? s3!.COMPRESSED_RGBA_S3TC_DXT5_EXT : gl.RGBA8;
  const worker = new Worker(new URL('./life/squeeze.worker.ts', import.meta.url), { type: 'module' });
  worker.onerror = () => console.error('nobody serves in the shops');
  worker.onmessage = ({ data }: MessageEvent<Answer>) => {
    worker.terminate();
    if (data.error) return void console.error('nobody serves in the shops', data.error);
    const raw = gl.createTexture()!, t = new THREE.DataArrayTexture(null, side, side, MANY);
    const layer = (i: number): void => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, raw);
      if (i === 0) {
        gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(side) + 1, format, side, side, MANY);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      data.sizes[i].forEach((d, l) => {
        const n = side >> l;
        if (blocks) gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, l, 0, 0, i, n, n, 1, format, d);
        else gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, l, 0, 0, i, n, n, 1, gl.RGBA, gl.UNSIGNED_BYTE, d);
      });
      renderer.resetState();
      // one picture per frame
      if (i + 1 < MANY) return void requestAnimationFrame(() => layer(i + 1));
      Object.assign(renderer.properties.get(t) as object, { __webglTexture: raw, __webglInit: true, __version: 0 });
      shopFolk.uShopFolk.value = t;
      shopFolk.uShopFolkHere.value = 1;
    };
    layer(0);
  };
  worker.postMessage({ url: new URL(`${base}people/shopfolk.webp`, location.href).href, side, many: MANY, gaps: true, blocks } satisfies Ask);
}

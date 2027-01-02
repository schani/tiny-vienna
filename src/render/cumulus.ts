import { CloudBeam } from './cloudBeam';
import { drift } from './breeze';
import * as THREE from 'three';
import { free } from './free';
import { need } from '../need';

/**
 * Heaps of cloud over the city, as volumes. Shapes, the way light is followed through them and the small network that knows how often it is
 * scattered are those of Neural Clouds by Kyle McDonald (MIT licence, github.com/kylemcdonald/neural-clouds); scripts/pack_clouds.py packs them.
 *
 * To follow every pixel of the screen through them would cost more than all the city. Down in the street they stay as they are for seconds,
 * so they are painted a tile at a time into a picture of the whole sky (the half ball folded flat into a square), and only drift between.
 * Painted is how much sunlight and how much skylight each spot sends down, not a colour: that follows the hour at once.
 */
const SIDE = 2560, TILE = 160;
/** the first picture is a small one, so that there is a sky soon; fine tiles then take its place */
const ROUGH = 640;
/** a metre here is so many metres of the volumes, so the clouds are somewhat smaller than those; their base is so high above the street */
const PER_METRE = 1 / 0.45, BASE = 1150;
const EYE = 524 - BASE * PER_METRE;

/** the volume of sunlight: so many cells across and up */
const WIDE = 192, HIGH = 64;

const FIELD = /* glsl */ `const vec3 size = vec3( 12288.0, 4096.0, 12288.0 );
const float extinction = 0.072;
float sat( float x ) { return clamp( x, 0.0, 1.0 ); }
`;
const DENSITY = /* glsl */ `float density( vec3 p ) {
  float d = textureLod( field, p / size, 0.0 ).r;
  if ( d < 0.0001 ) return 0.0;
  return sat( 1.4 * d - 0.84 * textureLod( fine, p * ( 20.0 / 12288.0 ), 0.0 ).r );
}
`;

/** Along a point source's own ray, independent of the resolution, jitter
 * and history of the sky painting. See cloudBeam.ts for the street equivalent. */
export const CLOUD_RAY = /* glsl */ `
uniform highp sampler3D field, fine, gaps;
uniform vec2 uCloudOrigin;
${FIELD}
${DENSITY}
float hash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float noise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 );
  return mix( mix( hash( i ), hash( i + vec2( 1, 0 ) ), f.x ), mix( hash( i + vec2( 0, 1 ) ), hash( i + vec2( 1, 1 ) ), f.x ), f.y );
}
float heap( vec2 p ) {
  float s = 0.0, a = 0.5;
  for ( int i = 0; i < 6; i ++ ) { s += a * noise( p ); p = mat2( 0.8, 0.6, - 0.6, 0.8 ) * p * 2.07 + 3.1; a *= 0.5; }
  return s;
}
/** Strands of thin ice high above the heaps, out of Neural Clouds (Kyle McDonald, MIT licence) */
float cirrus( vec3 d ) {
  vec2 p = mat2( 0.93, 0.37, - 0.37, 0.93 ) * d.xz / ( 0.12 + max( 0.0, d.y ) ) * vec2( 1.48, 4.8 ), wind = -mat2( 0.93, 0.37, -0.37, 0.93 ) * gDrift * vec2( 0.005, 0.016 );
  p += vec2( 1.12, 1.47 ) * noise( 0.68 * p + wind ) + 0.38 * noise( 1.43 * p );
  float f = noise( p );
  p.x *= 0.62;
  f += 0.47 * noise( p * 3.15 + wind ) + 0.26 * noise( p * 7.8 ) + 0.15 * noise( p * 16.0 ) + 0.085 * noise( p * 32.0 );
  return smoothstep( 1.038, 1.75, f ) * smoothstep( 0.012, 0.24, d.y );
}

float cloudTransmission( float tau ) { return exp( -tau ); }
float cloudRay( vec3 d, vec2 originXZ ) {
  vec3 origin = vec3( originXZ.x, ${EYE.toFixed(1)}, originXZ.y );
  float up = max( d.y, 0.004 );
  float t = ( 344.0 - origin.y ) / up, end = min( ( 4040.0 - origin.y ) / up, 34000.0 );
  float tau = 0.0;
  for ( int i = 0; i < 640; i ++ ) {
    if ( t >= end || tau >= 12.0 ) break;
    vec3 start = origin + t * d;
    float away = ( 0.625 - textureLod( gaps, start / size, 0.0 ).r ) * 2048.0;
    if ( away > 124.0 ) { t += away - 72.0; continue; }
    float stride = min( end - t, clamp( 4.0 + 0.0024 * t, 5.0, 64.0 ) );
    tau += density( start + d * ( 0.5 * stride ) ) * stride * extinction;
    t += stride;
  }
  return cloudTransmission( tau );
}
`;

const COMMON = /* glsl */ `precision highp float;
precision highp sampler3D;
uniform sampler3D field, fine, gaps, shape, sunVolume, sunBlur;
${FIELD}
`;
const VERTEX = 'in vec3 position;\nvoid main() { gl_Position = vec4( position.xy, 1.0, 1.0 ); }';

/** how deep under cloud each cell lies on the way to the sun */
const SUN = /* glsl */ `${COMMON}
uniform vec3 sun;
uniform float altitude;
out vec4 light;
void main() {
  vec2 xz = gl_FragCoord.xy / ${WIDE}.0;
  vec3 ray = sun / size, p = vec3( xz.x, altitude, xz.y ) + ray * ( max( 0.0, ( 380.0 - altitude * size.y ) / sun.y ) + 19.0 );
  float tau = 0.0;
  for ( int i = 0; i < 720; i ++ ) {
    if ( p.y > 0.91 || tau >= 36.0 ) break;
    float gap = ( 0.625 - textureLod( gaps, p, 0.0 ).r ) * 2048.0 - 72.0;
    if ( gap >= 76.0 ) { p += ray * 38.0 * floor( gap / 38.0 ); continue; }
    for ( int j = 0; j < 4; j ++ ) {
      float d = textureLod( field, p, 0.0 ).r;
      tau += max( 1.4 * d - 0.456, 0.12 * d ) * 38.0 * extinction;
      p += ray * 38.0;
    }
  }
  light = vec4( sqrt( min( 1.0, tau / 36.0 ) ), exp( - 0.55 * tau ), 0.0, 1.0 );
}`;

/** what gets through on the whole, close by and further round */
const BLUR = /* glsl */ `precision highp float;
precision highp sampler3D;
uniform sampler3D filterSource;
uniform float slice;
uniform int axis;
out vec4 visibility;
float tap( vec3 p ) { return textureLod( filterSource, p, 0.0 ).g; }
void main() {
  vec3 p = vec3( gl_FragCoord.xy / ${WIDE / 2}.0, slice );
  const vec3 scale = 1.0 / vec3( 12288.0, 12288.0, 4096.0 );
  if ( axis < 0 ) {
    vec3 delta = scale * sqrt( max( 0.0, 89.0 * 89.0 - 128.0 * 128.0 * 0.21 ) );
    float local = 0.0;
    for ( int i = 0; i < 8; i ++ ) local += tap( p + ( vec3( i & 1, ( i >> 1 ) & 1, ( i >> 2 ) & 1 ) * 2.0 - 1.0 ) * delta );
    visibility = vec4( local * 0.125, local * 0.125, 0.0, 1.0 );
  } else {
    vec3 d = ( axis == 0 ? vec3( 1.0, 0.0, 0.0 ) : axis == 1 ? vec3( 0.0, 1.0, 0.0 ) : vec3( 0.0, 0.0, 1.0 ) ) * scale * 200.0;
    vec2 c = textureLod( filterSource, p, 0.0 ).rg;
    visibility = vec4( c.r, 0.212 * c.g + 0.184 * ( tap( p + d ) + tap( p - d ) ) + 0.121 * ( tap( p + 2.0 * d ) + tap( p - 2.0 * d ) ) + 0.062 * ( tap( p + 3.0 * d ) + tap( p - 3.0 * d ) ) + 0.027 * ( tap( p + 4.0 * d ) + tap( p - 4.0 * d ) ), 0.0, 1.0 );
  }
}`;

/** Folds the half ball of the sky into a square, and back; and where a spot of the sky was `drift` ago (metres the clouds have gone since). */
export const FOLD = /* glsl */ `
vec2 skyFold( vec3 d ) { vec2 p = d.xz / ( abs( d.x ) + abs( d.y ) + abs( d.z ) ); return vec2( p.x + p.y, p.x - p.y ) * 0.5 + 0.5; }
vec3 skyUnfold( vec2 uv ) { vec2 q = uv * 2.0 - 1.0, p = vec2( q.x + q.y, q.x - q.y ) * 0.5; return normalize( vec3( p.x, 1.0 - abs( p.x ) - abs( p.y ), p.y ) ); }
vec3 skyBefore( vec3 d, vec2 drift ) { return normalize( vec3( d.x - drift.x * d.y / ${(BASE + 350).toFixed(1)}, d.y, d.z - drift.y * d.y / ${(BASE + 350).toFixed(1)} ) ); }
`;

const PAINT = /* glsl */ `${COMMON}
uniform sampler2D before;
uniform vec3 sun;
uniform vec2 gone, since;
uniform float jitter, reuse, side;
out vec4 frag;
${FOLD}
NETWORK
// without any pattern, as the square is folded: lines in it would show as rays in the sky
float hash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
${DENSITY}
float sunDepth( vec3 p, float seed, vec3 off ) {
  float tail = textureLod( sunVolume, ( ( p + sun * 420.0 + off * 64.0 ) / size ).xzy, 0.0 ).r, tau = 36.0 * tail * tail;
  for ( int i = 0; i < 5; i ++ ) {
    float lo = float( i * i ) * 16.8, hi = float( ( i + 1 ) * ( i + 1 ) ) * 16.8;
    tau += density( p + sun * mix( lo, hi, seed ) ) * ( hi - lo ) * extinction;
    seed = fract( seed + 0.61803399 );
  }
  return tau;
}
float hg( float mu, float g ) { float d = 1.0 + g * g - 2.0 * g * mu; return ( 1.0 - g * g ) * inversesqrt( d ) / d; }
void main() {
  vec3 rd = skyUnfold( gl_FragCoord.xy / side ), origin = vec3( gone.x, ${EYE.toFixed(1)}, gone.y );
  float mu = clamp( dot( rd, sun ), - 1.0, 1.0 ), hg2 = 0.9 * hg( mu, 0.78 ) + 0.1 * hg( mu, - 0.24 ), angle = sqrt( 0.5 * ( 1.0 - mu ) ), up = max( rd.y, 0.004 );
  float t = ( 344.0 - origin.y ) / up, end = min( ( 4040.0 - origin.y ) / up, 34000.0 );
  float xi = fract( hash( gl_FragCoord.xy ) + jitter ), seed = fract( hash( gl_FragCoord.yx + 27.0 ) + fract( jitter * 3.0 ) );
  float T = 1.0, z = 0.0;
  vec2 sum = vec2( 0.0 );
  // The light lies in cells of 30 to 60 m. Read anywhere within half a cell, its flat steps between them melt (a quadratic instead of a linear blend).
  vec3 any = fract( hash( gl_FragCoord.xy + 91.7 ) + jitter + vec3( 0.0, 0.33, 0.71 ) );
  for ( int i = 0; i < 320; i ++ ) {
    if ( t >= end || T < 0.004 ) break;
    vec3 start = origin + t * rd;
    float away = ( 0.625 - textureLod( gaps, start / size, 0.0 ).r ) * 2048.0, stride = min( end - t, clamp( 8.0 + 0.0048 * t, 9.0, 80.0 ) );
    if ( away > 72.0 + min( 52.0, stride ) ) { t += away - 72.0; continue; }
    vec3 p = start + rd * ( xi * stride );
    t += stride;
    float rho = density( p );
    if ( rho <= 0.0004 ) continue;
    any = fract( any + vec3( 0.8191725, 0.6710436, 0.5497005 ) );
    vec3 off = any - 0.5, wide = ( p + off * 64.0 ) / size;
    float tau = sunDepth( p, seed, off );
    vec4 shapeInfo = textureLod( shape, wide, 0.0 );
    vec3 slope = shapeInfo.xyz - 0.5;
    vec4 f0 = vec4( 1.0 / ( 1.0 + tau ), textureLod( sunBlur, ( ( p + off * 128.0 ) / size ).xzy, 0.0 ).rg, sat( ( textureLod( gaps, wide, 0.0 ).r - 0.59 ) * 4.0 ) );
    vec2 bounce = indirect( f0, vec4( rho, p.y / size.y, angle, sun.y ), vec4( dot( slope, sun ), dot( slope, rd ), slope.y, shapeInfo.w ) );
    float opacity = 1.0 - exp( - rho * stride * extinction ), w = T * opacity;
    sum += vec2( hg2 * exp( - tau ) * 0.48 + bounce.x * 0.53, bounce.y ) * w;
    z += w * ( t - 0.5 * stride );
    T *= 1.0 - opacity;
    seed = fract( seed + 0.382 );
  }
  float a = 1.0 - T;
  vec4 now = vec4( sqrt( clamp( sum / vec2( 4.0, 1.5 ), 0.0, 1.0 ) ), sqrt( clamp( z / 34000.0, 0.0, 1.0 ) ), a );
  // a little of what was seen before takes the grain out
  frag = reuse > 0.0 ? mix( now, textureLod( before, skyFold( skyBefore( rd, since ) ), 0.0 ), reuse ) : now;
}`;

/** for the sky: sampler and drift of the clouds, how much of them there is yet */
const cloudPhase = new THREE.Vector2();
const cloudStart = new THREE.Vector2(2827, 2686);

/** Wrap only the initial translation of the periodic water volume. Large
 * coordinates lose precision on the GPU. Ice is a separate noise field and
 * follows the unwrapped displacement. Never wrap between panorama tiles. */
export function startClouds(phase: THREE.Vector2) {
  cloudPhase.copy(phase);
  const period = 12288 / PER_METRE;
  cloudStart.set(2827 + (29 * phase.x) % period, 2686 + (29 * phase.y) % period);
}

export const cloudDrift = { value: new THREE.Vector2() };
export const cumulus = {
  field: { value: null as THREE.Texture | null },
  fine: { value: null as THREE.Texture | null },
  gaps: { value: null as THREE.Texture | null },
  uCloudOrigin: { value: new THREE.Vector2() },
  uHeaps: { value: null as THREE.Texture | null },
  uHeapsGone: { value: new THREE.Vector2() },
  uHeapsHere: { value: 0 },
};
/** how much of the sun comes through over the streets: at the eye, and how that changes eastwards and southwards by the metre */
export const veil = new THREE.Vector3(1, 0, 0);

/** bytes in one frame: 19 MB at once would hold up the page for a tenth of a second */
const SLAB = 1.5e6;
/** Takes a volume to the graphics card slab by slab; three only binds it afterwards. */
async function pour(renderer: THREE.WebGLRenderer, t: THREE.Data3DTexture, data: Uint8Array, beam?: CloudBeam): Promise<void> {
  const gl = renderer.getContext() as WebGL2RenderingContext, { width: w, height: h, depth: d } = t.image, four = t.format === THREE.RGBAFormat;
  const volume = gl.createTexture()!, layer = data.length / d, layers = Math.max(1, Math.floor(SLAB / layer)), way = (v: THREE.Wrapping) => (v === THREE.RepeatWrapping ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  const bind = () => {
    renderer.state.activeTexture(gl.TEXTURE0);
    renderer.state.bindTexture(gl.TEXTURE_3D, volume);
  };
  bind();
  gl.texStorage3D(gl.TEXTURE_3D, 1, four ? gl.RGBA8 : gl.R8, w, h, d);
  for (const [what, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, way(t.wrapS)], [gl.TEXTURE_WRAP_T, way(t.wrapT)], [gl.TEXTURE_WRAP_R, way(t.wrapR)]]) gl.texParameteri(gl.TEXTURE_3D, what, v);
  for (let z = 0; z < d; z += layers) {
    const n = Math.min(layers, d - z);
    bind();
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, z, w, h, n, four ? gl.RGBA : gl.RED, gl.UNSIGNED_BYTE, data.subarray(z * layer, (z + n) * layer));
    if (beam) {
      let start = performance.now();
      for (let i = z; i < z + n; i++) {
        beam.pack(data, i);
        if (performance.now() - start >= 1.5) {
          await new Promise(r => requestAnimationFrame(r));
          start = performance.now();
        }
      }
    }
    await new Promise((r) => requestAnimationFrame(r));
  }
  (t.image as unknown as { data: Uint8Array | null }).data = null;
  Object.assign(renderer.properties.get(t) as object, { __webglTexture: volume, __webglInit: true });
}

/** what a pass draws with, and into */
export type Pass = [THREE.Scene, THREE.Mesh, THREE.Camera, THREE.Material[], THREE.WebGLRenderTarget];

export class Cumulus {
  private state: 'none' | 'coming' | 'here' | 'failed' = 'none';
  private readonly quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.Camera();
  private readonly uniforms = Object.fromEntries(
    ['field', 'fine', 'gaps', 'shape', 'sunVolume', 'sunBlur', 'filterSource', 'before'].map((k) => [k, { value: null as THREE.Texture | null }]),
  ) as Record<string, THREE.IUniform>;
  private readonly beam = new CloudBeam();
  private elapsed = 0;
  private readonly direct = new THREE.Vector3(1, 0, 0);
  private readonly sun = this.material(SUN);
  private readonly blur = this.material(BLUR);
  private readonly paint = this.material(PAINT.replace('NETWORK', NETWORK));
  private readonly deep = this.volume(WIDE, HIGH);
  private readonly soft = [this.volume(WIDE / 2, HIGH / 2), this.volume(WIDE / 2, HIGH / 2)];
  private pictures: THREE.WebGLRenderTarget[] = [];
  /** where the sun stood when its light was last followed, and is followed now */
  private readonly lit = new THREE.Vector3();
  private readonly towards = new THREE.Vector3();
  /** next slice of the sunlight; next tile of the picture */
  private slice = 0;
  private tile = 0;
  private rounds = 0;
  /** where the clouds were, in metres from the start: now, in the picture that is shown and in that which is painted */
  private readonly gone = new THREE.Vector2(2827, 2686);
  private readonly shown = new THREE.Vector2();
  private readonly painted = new THREE.Vector2();


  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly base: string) {
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
    Object.assign(this.uniforms, { ...cumulus, sun: { value: this.towards }, altitude: { value: 0 }, slice: { value: 0 }, axis: { value: 0 }, gone: { value: new THREE.Vector2() }, since: { value: new THREE.Vector2() }, side: { value: SIDE }, jitter: { value: 0 }, reuse: { value: 0 } });
    for (const m of [this.sun, this.blur, this.paint]) m.uniforms = this.uniforms;
  }

  private material(fragmentShader: string): THREE.RawShaderMaterial {
    return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERTEX, fragmentShader, depthTest: false, depthWrite: false });
  }

  private volume(wide: number, high: number): THREE.WebGL3DRenderTarget {
    // Sunlight and its blur read only red and green. The other channels were always zero and one.
    const t = new THREE.WebGL3DRenderTarget(wide, wide, high, { depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, format: THREE.RGFormat, type: THREE.UnsignedByteType });
    t.texture.wrapS = t.texture.wrapT = THREE.RepeatWrapping;
    t.texture.wrapR = THREE.ClampToEdgeWrapping;
    return t;
  }

  private async load(): Promise<void> {
    this.state = 'coming';
    try {
      const raw = await need(`${this.base}sky/cumulus.bin`, async (r) => new Uint8Array(await new Response(r.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()));
      try {
        let from = 0;
        const next = async (name: string, w: number, h: number, d: number, channels: number, repeat = false): Promise<void> => {
          const n = w * h * d * channels;
          // Only `fine` (0.9 MB) is retained on CPU for CloudBeam; upload the other volumes directly from `raw`.
          const data = name === 'fine' ? raw.slice(from, (from += n)) : raw.subarray(from, (from += n));
          const t = new THREE.Data3DTexture(data, w, h, d);
          t.format = channels === 4 ? THREE.RGBAFormat : THREE.RedFormat;
          t.minFilter = t.magFilter = THREE.LinearFilter;
          t.wrapS = t.wrapR = THREE.RepeatWrapping;
          t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
          t.unpackAlignment = 1;
          if (name === 'fine') this.beam.fine = data;
          await pour(this.renderer, t, data, name === 'field' ? this.beam : undefined);
          this.uniforms[name].value = t;
        };
        await next('field', 384, 128, 384, 1);
        await next('fine', 96, 96, 96, 1, true);
        await next('gaps', 192, 64, 192, 1);
        await next('shape', 192, 64, 192, 4);
      } finally {
        free(raw);
      }
      this.state = 'here';
    } catch (e) {
      this.state = 'failed';
      console.error('no clouds', e);
    }
  }

  /** what it draws with, for having the programs made beforehand */
  get pass(): Pass {
    return [this.scene, this.quad, this.camera, [this.sun, this.blur, this.paint], this.deep as unknown as THREE.WebGLRenderTarget];
  }

  private draw(m: THREE.RawShaderMaterial, target: THREE.WebGLRenderTarget | THREE.WebGL3DRenderTarget, layer = 0): void {
    this.quad.material = m;
    this.renderer.setRenderTarget(target as THREE.WebGLRenderTarget, layer);
    this.renderer.render(this.scene, this.camera);
  }

  /** Release the two 2560×2560 sky panoramas (52.4 MB GPU) when returning to the map. */
  drop(): void {
    for (const p of this.pictures) p.dispose();
    this.pictures = [];
    this.tile = 0;
    this.rounds = 0;
    this.uniforms.before.value = null;
    cumulus.uHeaps.value = null;
    cumulus.uHeapsHere.value = 0;
  }

  /** One frame's share. `sun`: towards what lights them; `dt`: seconds; `eye`: who looks. */
  step(sun: THREE.Vector3, dt: number, _eye: THREE.Vector3): void {
    if (this.state === 'none') void this.load();
    // At the cloud base about 9.5 m/s in fair weather.
    cloudDrift.value.addVectors(cloudPhase, drift.value);
    this.gone.copy(cloudStart).addScaledVector(drift.value, 29);
    if (this.state !== 'here') return;
    const u = this.uniforms, { renderer } = this;
    const before = { target: renderer.getRenderTarget(), clear: renderer.autoClear };
    renderer.autoClear = false;
    const slices = HIGH + (HIGH / 2) * 4;
    // while the hour is dragged along, the last one is finished first
    if (this.tile === 0 && this.slice >= slices && this.lit.angleTo(this.low(sun)) > 0.012) this.slice = 0;
    if (this.slice === 0) this.towards.copy(this.low(sun)), this.lit.copy(this.towards), (this.rounds = 0);
    if (this.slice < slices) {
      for (let k = 0; k < 6 && this.slice < slices; k++, this.slice++) {
        const s = this.slice;
        if (s < HIGH) {
          u.altitude.value = (s + 0.5) / HIGH;
          this.draw(this.sun, this.deep, s);
        } else {
          const n = HIGH / 2, axis = Math.floor((s - HIGH) / n) - 1, i = (s - HIGH) % n;
          u.axis.value = axis;
          u.slice.value = (i + 0.5) / n;
          u.filterSource.value = axis < 0 ? this.deep.texture : this.soft[axis % 2 === 0 ? 0 : 1].texture;
          this.draw(this.blur, this.soft[axis % 2 === 0 ? 1 : 0], i);
        }
      }
      if (this.slice >= slices) {
        u.sunVolume.value = this.deep.texture;
        u.sunBlur.value = this.soft[1].texture;
      }
    } else {
      if (!this.pictures.length)
        this.pictures = [SIDE, ROUGH].map((side) => {
          const t = new THREE.WebGLRenderTarget(side, side, { depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter });
          t.scissorTest = true;
          return t;
        });
      const [shown, painted] = this.pictures, across = painted.width / TILE;
      if (this.tile === 0) {
        this.painted.copy(this.gone);
        u.gone.value.copy(this.gone).multiplyScalar(-PER_METRE);
        u.since.value.copy(this.gone).sub(this.shown);
        u.before.value = shown.texture;
        u.side.value = painted.width;
        u.jitter.value = (this.rounds * 0.61803399) % 1;
        u.reuse.value = this.rounds === 0 ? 0 : Math.min(0.7, this.rounds / (this.rounds + 1));
      }
      // slower where the rest already takes its time
      const many = dt < 0.02 ? 3 : dt < 0.034 ? 2 : 1;
      for (let k = 0; k < many && this.tile < across * across; k++, this.tile++) {
        painted.scissor.set((this.tile % across) * TILE, Math.floor(this.tile / across) * TILE, TILE, TILE);
        this.draw(this.paint, painted);
      }
      if (this.tile >= across * across) {
        this.tile = 0;
        if (painted.width === SIDE) this.rounds++;
        this.shown.copy(this.painted);
        this.pictures.reverse();
        cumulus.uHeaps.value = painted.texture;
        // the small one has done its duty
        if (shown.width !== SIDE) shown.setSize(SIDE, SIDE), shown.scissor.set(0, 0, TILE, TILE);
      }
    }
    // The panorama is centred on the walker. Its origin already moves
    // with the wind. Adding eye.xz again sends the ray to another cloud.
    cumulus.uCloudOrigin.value.copy(this.gone).multiplyScalar(-PER_METRE);
    this.shade(sun, dt);
    renderer.setRenderTarget(before.target);
    renderer.autoClear = before.clear;
    if (cumulus.uHeaps.value) cumulus.uHeapsHere.value = Math.min(1, cumulus.uHeapsHere.value + Math.min(dt, 0.1) / 3);
    cumulus.uHeapsGone.value.copy(this.gone).sub(this.shown);
  }

  /** nobody follows the light of a sun that is all but down */
  private readonly flat = new THREE.Vector3();
  private low(sun: THREE.Vector3): THREE.Vector3 {
    return this.flat.set(sun.x, Math.max(sun.y, 0.09), sun.z).normalize();
  }

  /** The cloud base moves about a metre between samples. Interpolate
   * the direct beam and its slope every frame, including clock changes. */
  private shade(sun: THREE.Vector3, dt: number): void {
    this.elapsed += dt;
    if (sun.y > 0 && this.elapsed >= 0.1) {
      this.elapsed = 0;
      this.beam.follow(sun, cumulus.uCloudOrigin.value, cloudDrift.value, EYE, PER_METRE, this.direct);
    }
    if (sun.y <= 0) this.direct.set(1, 0, 0);
    veil.lerp(this.direct, 1 - Math.exp(-Math.min(dt, 0.1) / 0.8));
  }
}

/** Written by offline/train.py of Neural Clouds: x is scattered sunlight, y light of the sky. */
const NETWORK = /* glsl */ `vec2 indirect(vec4 f0, vec4 f1, vec4 f2) {
    vec4 a0 = max(vec4(0.), vec4(-1.09778500, -0.34817815, -0.70445818, -0.37495327)
        + mat4(0.06744228, 3.80118132, 2.81200242, 4.65962410, 0.58484590, -0.63440531, 0.71113163, -0.52282375, 1.03000259, 1.11328900, 1.14353216, 0.75254589, 0.04947038, 0.03695907, 0.04758091, -0.72999722) * f0
        + mat4(-0.00107728, 0.02254560, -0.04370935, -0.30211771, -0.72906345, 0.52150398, -0.73788053, -0.33341759, 0.02156386, 0.02583048, -0.06471819, 0.45520023, 3.48261809, 1.34436142, -0.03644193, -0.23704356) * f1
        + mat4(-0.07572326, -0.07225307, 0.38165486, -0.15789373, 0.10015871, -0.11842754, -0.20750672, 0.34131289, -0.21990362, -0.01061143, -0.19528663, -0.13341753, 0.33932304, -0.08851009, 1.53913939, 0.09926021) * f2);
    vec4 a1 = max(vec4(0.), vec4(-1.40105689, 0.28124285, 0.31123409, -2.31580281)
        + mat4(0.75159377, 2.00856423, 0.87149072, -0.13910635, 0.52387768, -0.48809916, -0.77966911, 1.68646967, -0.46450797, 0.55733138, 1.21790409, 2.31195402, 0.61821848, 0.05979792, -0.05693312, 1.68190014) * f0
        + mat4(-0.16615614, -0.01384717, 0.08122983, 0.50005478, 4.35317326, 2.01837397, 1.50467336, -0.35571608, -0.17364247, -0.08721844, 0.04999055, -0.39506164, 0.34038526, 0.41074669, 0.50204968, -0.30848205) * f1
        + mat4(-0.40633944, -0.07853928, 0.17424691, 0.57143039, 0.46137014, 0.03068693, -0.21005206, 0.52090824, 1.53235197, 0.92544657, 0.32369521, -0.64320302, -1.67704487, -0.66450173, -1.78779209, 1.93949771) * f2);
    vec4 b0 = max(vec4(0.), vec4(-0.28512159, 0.02946470, -0.15176478, -0.20621404)
        + mat4(-0.23663628, -0.19400634, 0.13294575, -0.47960827, -0.27763611, 0.49905413, 0.41502768, -0.33016163, 0.28062466, 0.24051756, 0.18387082, -0.45369855, 0.08723466, -0.42045921, 0.01462807, -0.21298718) * a0
        + mat4(-0.11605467, -0.58288664, 0.30180520, 0.14076933, -0.41777062, 0.69017106, 0.10062442, -0.37408054, 0.11927874, -0.31227377, 0.20006299, -0.36352280, 0.01832790, 0.09858465, 0.24384767, -0.48187941) * a1);
    vec4 b1 = max(vec4(0.), vec4(0.20090126, -0.06027352, -0.20850495, 0.02531539)
        + mat4(0.31694403, 0.16266324, 0.13470209, -0.36615026, -0.41910559, -0.26028693, -0.35646528, 0.93252063, -0.65417224, 0.07629416, 0.18330681, 0.34215173, 1.02407086, 0.00491754, -0.18417856, -1.02568746) * a0
        + mat4(0.20848437, 0.27225617, -0.08115356, -0.09809109, -0.00930809, 0.39586949, -0.46079659, 0.20098077, -0.33173484, 0.07212485, -0.15577580, -0.69441706, 0.46132508, 0.09668696, 0.14500652, 0.25365362) * a1);
    vec2 s = max(vec2(0.), vec2(0.24390414, 0.31549719)
        + mat4x2(-0.14884283, -0.21473466, 0.27779832, 0.18750863, 0.22995678, -0.13151845, -0.03808877, 0.03682747) * b0
        + mat4x2(-0.79302907, -0.01627927, -0.08850312, 0.29711452, -0.15546115, 0.25292069, 0.81784004, -0.06999067) * b1);
    return s * s;
}`;

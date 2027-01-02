import * as THREE from 'three';
import { enlarge } from './enlarge';
import { edgeDepth } from '../outline';
import { borderField, defocus, gather, seesOutside } from './border';
import { air } from '../render/breeze';
import { request } from '../render/programs';
import { NOOK_AT, Nooks } from './nooks';
import { SPEED, wind } from '../geometry/flora/wind';

/** What the last pass has to know about the moment. */
export interface Mood {
  night: number;
  /** towards the light, in view space */
  sun: THREE.Vector3;
  /** 0..1 */
  rain: number;
  snow: number;
  wet: number;
  horizon: THREE.Color;
  /** 0..1, and its colour in linear light */
  fog: number;
  mist: THREE.Color;
  lift: THREE.Color;
  gain: THREE.Color;
  contrast: number;
  saturation: number;
}

/** Size of the finished picture, drawn pixels across each of its pixels, and its pixels per CSS pixel. */
export interface Grid {
  w: number;
  h: number;
  samples: number;
  ratio: number;
}

/** pixels of the finished picture, for the largest screens */
const MOST = 7.5e6;

const vertexShader = 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';

/** Seconds the shutter stays open for somebody who runs through the streets. */
const SHUTTER = 1 / 55;
const STREAK = 14;

/**
 * Smooths what is left of the stairs along edges, after Timothy Lottes' FXAA.
 * What rushes past the runner leaves a streak from where it was when the shutter opened.
 */
const SMOOTH = /* glsl */ `
precision highp float;
uniform highp sampler2D tDepth;
uniform sampler2D tNormal;
/** whether trees bend in the wind near the eye */
uniform bool uMoving;
/** screen now to screen before, and the share of that way the shutter is open for; 0 off the street */
uniform mat4 uBefore;
uniform float uOpen;
uniform int uSamples;
/** the picture has no stairs already */
uniform bool uClean;
uniform sampler2D tPicture;
uniform vec2 uTexel;
varying vec2 vUv;
float luma( vec3 c ) { return dot( c, vec3( 0.299, 0.587, 0.114 ) ); }
${defocus}
vec3 at( vec2 o ) { return textureLod( tPicture, vUv + o * uTexel, 0.0 ).rgb; }
bool streak() {
  if ( uOpen <= 0.0 ) return false;
  float d = texelFetch( tDepth, ivec2( gl_FragCoord.xy ) * uSamples, 0 ).r;
  vec4 was = uBefore * vec4( vec3( vUv, d ) * 2.0 - 1.0, 1.0 );
  if ( was.w <= 0.0 ) return false;
  vec2 way = ( was.xy / was.w * 0.5 + 0.5 - vUv ) * uOpen;
  vec2 pixels = way / uTexel;
  float len = length( pixels ), most = 0.075 / uTexel.y;
  if ( len < 1.5 ) return false;
  way *= min( 1.0, most / len );
  // the samples lie elsewhere in every pixel, so that few are enough
  float shift = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  vec3 sum = vec3( 0.0 );
  for ( int i = 0; i < ${STREAK}; i ++ ) {
    vec3 c = textureLod( tPicture, vUv + way * ( ( float( i ) + shift ) / ${STREAK}.0 - 0.5 ), 0.0 ).rgb;
    // light adds up, not its display values
    sum += c * c;
  }
  gl_FragColor = vec4( sqrt( sum / ${STREAK}.0 ), 1.0 );
  return true;
}
/** how far a leaf or a bough there has gone while the shutter was open, in pixels; see WRITE_SPEED of the trees */
vec2 speedAt( vec2 p, ivec2 maxNorm ) {
  vec4 n = texelFetch( tNormal, clamp( ivec2( p ), ivec2( 0 ), maxNorm ) * uSamples, 0 );
  vec3 v = n.rgb * 2.0 - 1.0;
  return n.a <= 0.0 || abs( v.z ) > 0.02 || dot( v, v ) > 0.55 ? vec2( 0.0 ) : v.xy * ${SPEED.most} / uTexel;
}
/** leaves and boughs smear along their own way, over what stands still behind them, and not over what is in front */
bool blown() {
  if ( ! uMoving ) return false;
  ivec2 maxNorm = textureSize( tNormal, 0 ) / uSamples - 1;
  vec2 here = gl_FragCoord.xy, own = speedAt( here, maxNorm ), way = own;
  float shift = fract( 52.9829189 * fract( dot( here, vec2( 0.06711056, 0.00583715 ) ) ) ), most = dot( own, own );
  float a0 = shift * 1.04719755;
  vec2 rot = vec2( cos( a0 ), sin( a0 ) );
  const mat2 step60 = mat2( 0.5, 0.8660254, -0.8660254, 0.5 );
  for ( int i = 0; i < 6; i ++ ) {
    float r = i % 2 == 0 ? 4.0 : 11.0;
    vec2 v = speedAt( here + r * rot, maxNorm );
    rot = step60 * rot;
    float l = dot( v, v );
    if ( l > most && l > r * r ) { most = l; way = v; }
  }
  if ( most < 1.7 ) return false;
  float mine = length( own ), depth = texelFetch( tDepth, ivec2( here ) * uSamples, 0 ).r, all = 1.0;
  vec3 c = at( vec2( 0.0 ) ), sum = c * c;
  for ( int i = 0; i < 10; i ++ ) {
    vec2 o = way * ( ( float( i ) + shift ) / 10.0 - 0.5 ), v = speedAt( here + o, maxNorm );
    float far_ = length( o ) - 0.7;
    // it passed over here, or this pixel passed over it
    bool passed = length( v ) * 0.5 > far_ && ( mine > 1.0 || texelFetch( tDepth, ivec2( here + o ) * uSamples, 0 ).r < depth );
    if ( ! passed && mine * 0.5 < far_ ) continue;
    c = at( o );
    sum += c * c;
    all += 1.0;
  }
  gl_FragColor = vec4( sqrt( sum / all ), 1.0 );
  return true;
}
vec3 fetchPic( ivec2 p, ivec2 last ) { return texelFetch( tPicture, clamp( p, ivec2( 0 ), last ), 0 ).rgb; }
void inFocus( vec3 mid ) {
  if ( streak() || blown() ) return;
  if ( uClean ) { gl_FragColor = vec4( mid, 1.0 ); return; }
  ivec2 here = ivec2( gl_FragCoord.xy ), last = textureSize( tPicture, 0 ) - 1;
  float m = luma( mid );
  float n = luma( fetchPic( here + ivec2( 0, 1 ), last ) ), s = luma( fetchPic( here + ivec2( 0, - 1 ), last ) ),
        e = luma( fetchPic( here + ivec2( 1, 0 ), last ) ), w = luma( fetchPic( here + ivec2( - 1, 0 ), last ) );
  float hi = max( m, max( max( n, s ), max( e, w ) ) ), lo = min( m, min( min( n, s ), min( e, w ) ) );
  float range = hi - lo;
  gl_FragColor = vec4( mid, 1.0 );
  if ( range < max( 0.035, hi * 0.11 ) ) return;
  float ne = luma( fetchPic( here + ivec2( 1, 1 ), last ) ), nw = luma( fetchPic( here + ivec2( - 1, 1 ), last ) ),
        se = luma( fetchPic( here + ivec2( 1, - 1 ), last ) ), sw = luma( fetchPic( here + ivec2( - 1, - 1 ), last ) );
  float across = abs( n + s - 2.0 * m ) * 2.0 + abs( ne + se - 2.0 * e ) + abs( nw + sw - 2.0 * w );
  float along = abs( e + w - 2.0 * m ) * 2.0 + abs( ne + nw - 2.0 * n ) + abs( se + sw - 2.0 * s );
  bool flat_ = across >= along;
  float a = flat_ ? s : w, b = flat_ ? n : e;
  float da = abs( a - m ), db = abs( b - m );
  vec2 side = flat_ ? vec2( 0.0, 1.0 ) : vec2( 1.0, 0.0 );
  if ( da >= db ) side = - side;
  float edge = 0.5 * ( m + ( da >= db ? a : b ) ), steep = 0.25 * max( da, db );
  vec2 run = flat_ ? vec2( 1.0, 0.0 ) : vec2( 0.0, 1.0 );
  float p = 0.0, q = 0.0, lp = 0.0, lq = 0.0;
  bool endP = false, endQ = false;
  float stride = 1.0;
  for ( int i = 0; i < 8; i ++ ) {
    if ( ! endP ) { p += stride; lp = luma( at( side * 0.5 + run * p ) ) - edge; endP = abs( lp ) >= steep; }
    if ( ! endQ ) { q += stride; lq = luma( at( side * 0.5 - run * q ) ) - edge; endQ = abs( lq ) >= steep; }
    if ( endP && endQ ) break;
    if ( i > 2 ) stride += 0.5;
  }
  bool nearer = p < q;
  float shift = ( ( nearer ? lp : lq ) < 0.0 ) != ( m < edge ) ? 0.5 - min( p, q ) / ( p + q ) : 0.0;
  float all = ( 2.0 * ( n + s + e + w ) + ne + nw + se + sw ) / 12.0;
  float speck = smoothstep( 0.0, 1.0, clamp( abs( all - m ) / range, 0.0, 1.0 ) );
  // Four scene samples have already integrated subpixel coverage. Only
  // correct remaining stair steps there. At native resolution preserve
  // straight strokes with matching neighbours along their length.
  float support = flat_ ? abs( w - m ) + abs( e - m ) : abs( n - m ) + abs( s - m );
  float subpixel = uSamples > 1 ? 0.0 : speck * speck * 0.6 * smoothstep( 0.0, range, support );
  gl_FragColor.rgb = at( side * max( shift, subpixel ) );
}
void main() {
  vec4 here = texelFetch( tPicture, ivec2( gl_FragCoord.xy ), 0 );
  float radius = here.a * uRadius;
  if ( radius < 1.8 ) {
    inFocus( here.rgb );
    if ( radius == 0.0 ) return;
    here.rgb = gl_FragColor.rgb;
  }
  gl_FragColor = vec4( soften( here ), 1.0 );
}`;

/** the depths around a place on the screen, in 24 bits */
const PROBE = 7;
const DEPTHS = /* glsl */ `
uniform highp sampler2D tDepth;
uniform vec2 uAt;
uniform float uStep;
void main() {
  vec2 p = uAt + ( gl_FragCoord.xy - ${(PROBE / 2).toFixed(1)} ) * uStep;
  float d = floor( texelFetch( tDepth, clamp( ivec2( p ), ivec2( 0 ), textureSize( tDepth, 0 ) - 1 ), 0 ).r * 16777215.0 );
  gl_FragColor = vec4( floor( d / 65536.0 ), mod( floor( d / 256.0 ), 256.0 ), mod( d, 256.0 ), 255.0 ) / 255.0;
}`;

/** how bright the scene is, in so many places each way: the logarithm, and whether it is more than sky */
const METER = 16;
const EYES_ROWS = 4;
/** brightness of a view that needs no getting used to */
const SHADE = 0.2;
/** how far they open at most, by day and at dusk, which has to stay dark. Fitted to 71 photographs of these streets: walls and paving come to L 41 on them, to 29 on the darkest tenth */
const WIDEST = [1.25, 9];
/**
 * First pass of the exposure meter: 16x4 parallel threads, each summing 4 of the 16x16 grid samples
 * so the GPU does not stall on 256 serial uncached fetches on a single thread.
 */
const EYES_SAMPLE = /* glsl */ `
precision highp float;
precision highp int;
uniform highp sampler2D tDepth, tColor;
uniform float uMost;
layout( location = 0 ) out vec4 outSums;
layout( location = 1 ) out vec4 outSky;
void main() {
  ivec2 tile = ivec2( gl_FragCoord.xy );
  vec2 size = vec2( textureSize( tColor, 0 ) );
  float sum = 0.0, n = 0.0, highlights = 0.0, ground = 0.0;
  float day = smoothstep( 1.25, 9.0, uMost );
  float skyLight = 0.0, hot = 0.0;
#ifdef SUN_METER
  vec2 lit = vec2( 0.0 );
#endif
  int baseRow = tile.y * ${METER / EYES_ROWS};
  for ( int r = 0; r < ${METER / EYES_ROWS}; r ++ ) {
    ivec2 p = ivec2( ( vec2( float( tile.x ), float( baseRow + r ) ) + 0.5 ) / ${METER.toFixed(1)} * size );
    vec4 sampleLight = texelFetch( tColor, p, 0 );
    vec3 c = min( sampleLight.rgb, vec3( 4.0 ) );
    float luminance = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
    if ( texelFetch( tDepth, p, 0 ).r > 0.99999 ) {
      // Meter bright cloud separately. A sliver of sky in a lane should
      // not overwhelm the dark walls. Count against the entire frame.
      skyLight += smoothstep( 0.55, 1.0, luminance );
      hot += smoothstep( 1.2, 1.8, luminance );
      continue;
    }
    vec2 offset = vec2( p ) / size - 0.5;
    float weight = 1.0 + day * ( 0.5 - 3.0 * dot( offset, offset ) );
    sum += weight * log2( max( luminance, 0.001 ) );
    highlights += smoothstep( 0.45, 0.70, luminance );
#ifdef SUN_METER
    // Diffuse surfaces lit by the sun retain a little indirect light.
    // Reject emissive windows and cap the influence of isolated glints.
    float sun = smoothstep( 0.49, 0.72, sampleLight.a ) * ( 1.0 - smoothstep( 0.94, 0.99, sampleLight.a ) )
      * smoothstep( 0.20, 0.40, luminance );
    lit += sun * vec2( 1.0, min( luminance, 1.0 ) );
#endif
    // A grey road in sun can fill the foreground without a single
    // highlight. Count directly lit midtones in the lower frame. Alpha
    // holds the direct light fraction. Exclude saturated grass and leaves.
    float spread = max( c.r, max( c.g, c.b ) ) - min( c.r, min( c.g, c.b ) );
    float neutral = 1.0 - smoothstep( 0.23, 0.50, spread / max( luminance, 0.001 ) );
    float below = 1.0 - smoothstep( 0.32, 0.56, float( p.y ) / size.y );
    ground += below * neutral * smoothstep( 0.55, 0.80, sampleLight.a )
      * smoothstep( 0.145, 0.215, luminance ) * ( 1.0 - smoothstep( 0.265, 0.36, luminance ) );
    n += weight;
  }
  outSums = vec4( sum, n, highlights, ground );
  outSky = vec4( skyLight, hot, 0.0, 0.0 );
#ifdef SUN_METER
  outSky.zw = lit;
#endif
}`;
/**
 * Eyes that get used to the shade of a narrow street: how much wider they open for what was drawn last. The sky limits highlights but does not set middle grey.
 * Laid thinly over what they were, in one pixel of its own, so that nothing has to come back from the graphics card.
 */
const EYES = /* glsl */ `
uniform highp sampler2D tSums, tSky;
uniform float uMost;
void main() {
  float day = smoothstep( 1.25, 9.0, uMost );
  vec4 sums = vec4( 0.0 );
  vec4 sky = vec4( 0.0 );
  for ( int y = 0; y < ${EYES_ROWS}; y ++ ) for ( int x = 0; x < ${METER}; x ++ ) {
    sums += texelFetch( tSums, ivec2( x, y ), 0 );
    sky += texelFetch( tSky, ivec2( x, y ), 0 );
  }
  float sum = sums.x, n = sums.y, highlights = sums.z, ground = sums.w;
  float skyLight = sky.x, hot = sky.y;
  // in a deep lane there is nothing bright left that would hold them back
  float mean = exp2( sum / max( n, 1.0 ) );
  float want = ${SHADE} / mean;
  float wide = n < ${(METER * METER * 0.02).toFixed(1)} ? 1.0 : clamp( pow( want, 0.8 ) * pow( max( 1.0, want / 2.0 ), 0.6 ), 1.0, uMost );
  // Close at most one stop on a bright square. Keep a dead band around
  // middle grey and leave dusk and artificial light at their own exposure.
  wide *= mix( 1.0, clamp( 0.28 / mean, 0.5, 1.0 ), day );
  // A roofed passage can be two orders of magnitude below a street.
  // Extend the range only below the lane calibration. Integrate the last
  // stops logarithmically so a turn does not cause a jump in brightness.
  float dim = day * ( 1.0 - smoothstep( 0.004, 0.018, mean ) );
  wide += 3.0 * log2( 1.0 + 3.71 * dim ) * smoothstep( 8.0, 9.0, wide );
  float protect = day * smoothstep( 0.005, 0.02, hot / ${(METER * METER).toFixed(1)} );
  wide = mix( wide, min( wide, 1.0 ), protect );
#ifdef SUN_METER
  // Let a small patch of sun limit the long exposure gradually. A broad
  // sunlit front sets the exposure by its own luminance. Apply the limit
  // before temporal blending so a turn into a passage opens the eye slowly.
  float fraction = sky.z / ${(METER * METER).toFixed(1)};
  float litMean = sky.w / max( sky.z, 0.001 );
  float limit = mix( 1.72, 0.70, smoothstep( 0.047, 0.097, fraction ) ) / max( litMean, 0.20 );
  wide = mix( wide, min( wide, clamp( limit, 1.0, 3.0 ) ), day * smoothstep( 0.006, 0.028, fraction ) );
#endif
  highlights += day * skyLight;
  // Count bright surfaces against the full frame. A few glints in a
  // narrow lane should not close the aperture. Filter the fraction
  // over time before choosing the exposure in the vertex shader.
  // Qualify the foreground before temporal blending. Otherwise the
  // aperture of a dark lane and the paving of the previous bright square
  // can combine to give a brief exposure change on entering the lane.
  ground *= smoothstep( 1.60, 1.90, wide );
  gl_FragColor = vec4( wide, vec2( highlights, ground ) / ${(METER * METER).toFixed(1)}, protect );
}`;

/**
 * From the drawn scene to the screen:
 *  1. The scene is drawn with linear HDR colour and view-space normals, at least twice as fine as CSS pixels
 *  2. One pass draws thin ink on depth steps and creases, lightens edges facing the light, adds glow, wet reflections
 *     and falling rain or snow, and grades
 *  3. Edges are smoothed
 */
export class Pipeline {
  sceneTarget!: THREE.WebGLRenderTarget;
  private readonly outside = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  private readonly gatherMat: THREE.ShaderMaterial;
  private pictureTarget!: THREE.WebGLRenderTarget;
  private postScene = new THREE.Scene();
  private postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad: THREE.Mesh;
  private postMat: THREE.ShaderMaterial;
  private display?: THREE.WebGLRenderTarget;
  private readonly enlargeMat: THREE.ShaderMaterial;
  private smoothMat: THREE.ShaderMaterial;
  private readonly probeMat: THREE.ShaderMaterial;
  private readonly probe = new THREE.WebGLRenderTarget(PROBE, PROBE, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  /** the shade in corners and under things */
  private readonly nooks = new Nooks();
  private readonly eyesSampleMat: THREE.RawShaderMaterial;
  private readonly eyesWork: THREE.WebGLRenderTarget;
  private readonly eyesMat: THREE.ShaderMaterial;
  private readonly eyes = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  private opened = false;
  /** whether the target holds a picture: a new one is black, and eyes would open for that */
  private drawn = false;
  readonly grid: Grid = { w: 1, h: 1, samples: 1, ratio: 1 };

  private readonly streetField = borderField();
  private readonly mapField: ReturnType<typeof borderField>;

  constructor(private renderer: THREE.WebGLRenderer, sides?: number[][]) {
    this.mapField = sides ? borderField(sides) : this.streetField;
    const over = { vertexShader, depthTest: false, depthWrite: false, toneMapped: false } as const;
    this.gatherMat = new THREE.ShaderMaterial({ ...over, uniforms: { tPicture: { value: null } }, fragmentShader: gather });
    this.enlargeMat = new THREE.ShaderMaterial({ ...over, uniforms: { tImage: { value: null }, uDetail: { value: 1 } }, fragmentShader: enlarge });
    this.smoothMat = new THREE.ShaderMaterial({ ...over, uniforms: { uMapEdge: { value: false }, tOutside: { value: null }, uRadius: { value: 0 }, uClean: { value: false }, tPicture: { value: null }, uTexel: { value: new THREE.Vector2() }, tDepth: { value: null }, uBefore: { value: new THREE.Matrix4() }, uOpen: { value: 0 }, uSamples: { value: 1 }, tNormal: { value: null }, uMoving: wind.uMoving }, fragmentShader: SMOOTH });
    this.probeMat = new THREE.ShaderMaterial({ ...over, uniforms: { tDepth: { value: null }, uAt: { value: new THREE.Vector2() }, uStep: { value: 1 } }, fragmentShader: DEPTHS });
    // Use the constant blend factor for time so the fourth channel can
    // integrate the clipped fraction on exactly the same time scale.
    const workType = this.renderer.extensions.has('EXT_color_buffer_float') ? THREE.FloatType : THREE.HalfFloatType;
    this.eyesWork = new THREE.WebGLRenderTarget(METER, EYES_ROWS, { count: 2, type: workType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    this.eyesSampleMat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: 'in vec3 position; void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
      fragmentShader: EYES_SAMPLE,
      depthTest: false,
      depthWrite: false,
      uniforms: { tDepth: { value: null }, tColor: { value: null }, uMost: { value: WIDEST[0] } },
    });
    this.eyesMat = new THREE.ShaderMaterial({ ...over, transparent: true,
      blending: THREE.CustomBlending, blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor,
      uniforms: { tSums: { value: this.eyesWork.textures[0] }, tSky: { value: this.eyesWork.textures[1] }, uMost: { value: WIDEST[0] } }, fragmentShader: EYES });
    this.postMat = new THREE.ShaderMaterial({
      ...over,
      vertexShader: /* glsl */ `
        uniform highp sampler2D tEyes;
        uniform float uExposure, uAdapt, uNightFactor;
        uniform vec2 uReach, uLens, uResolution;
        varying float vExposure, vOpen, vHighlights, vShort, vLimit, vMid, vMid3, vKnee, vReachNum, vReachDen;
        varying vec2 vInvRes2;
        varying vec3 vTint;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vReachNum = uReach.x * uReach.y;
          vReachDen = uReach.y - uReach.x;
          vInvRes2 = 2.0 * uLens / uResolution;
          vec4 meter = texelFetch(tEyes, ivec2(0), 0);
          float aperture = mix(1.0, max(0.5, meter.r), uAdapt);
          vExposure = uExposure * min(aperture, 1.0);
          vOpen = max(aperture, 1.0);
          if (vOpen > 9.0) vOpen = 9.0 * exp2((vOpen - 9.0) / 3.0);
          vKnee = 0.25 + 0.025 * max(0.0, min(vOpen, 24.0) - 1.5);
          vTint = mix(vec3(1.0), mix(vec3(1.03, 1.0, 0.94), vec3(1.06, 1.0, 0.88), uNightFactor), smoothstep(1.3, 4.5, vOpen));
          // A sunlit wall calls for half the correction of a sunlit square.
          float bright = 0.5 *
            (smoothstep(0.006, 0.036, meter.g) + smoothstep(0.082, 0.14, meter.g));
          // The foreground needs protection when deep shade elsewhere
          // has opened the aperture. Both measurements adapt together.
          float ground = smoothstep(0.10, 0.17, meter.b);
          vHighlights = smoothstep(0.76, 0.97, uAdapt) * max(bright, ground);
          // At the widest apertures the long exposure already rolls off
          // steeply. Ease the limit back to keep the response increasing.
          vLimit = mix(0.535887, 0.435275, ground * (1.0 - smoothstep(2.6, 6.0, aperture)));
          vLimit += 0.29 * max(0.0, 1.0 - 9.0 / vOpen);
          vMid = mix(0.175, 0.163, ground);
          vMid3 = vMid * vMid * vMid;
          vShort = 0.565 / min(aperture, 1.0);
          // The same 1.2 stop limit used on bright paving protects a large
          // sunlit cloud. Fade it out before the lens opens deep in a lane.
          float sky = meter.a * (1.0 - smoothstep(1.0, 2.6, aperture));
          vShort = mix(vShort, 0.435 / min(aperture, 1.0), sky);
          vLimit = mix(vLimit, 0.435, sky);
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }`,
      uniforms: {
        ...this.nooks.uniforms,
        ...this.mapField,
        uOutside: { value: false },
        uPaper: { value: new THREE.Color() },
        tColor: { value: null },
        tDepth: { value: null },
        tNormal: { value: null },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uSamples: { value: 1 },
        /** pixels per CSS pixel */
        uRatio: { value: 1 },
        uInkColor: { value: new THREE.Color('#2a2018') },
        uHighlightColor: { value: new THREE.Color('#fff5dc') },
        uOutlineStrength: { value: 0.34 },
        uHighlightStrength: { value: 0.22 },
        uNightFactor: { value: 0.0 },
        uDepthGain: { value: 1.0 },
        uSun: { value: new THREE.Vector3(-0.46, 0.82, 0.34) },
        uViewSun: { value: new THREE.Vector3() },
        uTime: { value: 0 },
        uRain: { value: 0 },
        uSnow: { value: 0 },
        uWet: { value: 0 },
        uHorizon: { value: new THREE.Color() },
        uFog: { value: 0 },
        uMist: { value: new THREE.Color() },
        uLift: { value: new THREE.Color(0, 0, 0) },
        uGain: { value: new THREE.Color(1, 1, 1) },
        uContrast: { value: 1 },
        uSaturation: { value: 1.08 },
        /** metres per pixel, tilt of the camera, pan in CSS pixels */
        uMetres: { value: 1 },
        uTilt: { value: 0.6 },
        uPan: { value: new THREE.Vector2() },
        uCrosswind: { value: 0 },
        uSnowDrift: { value: 0 },
        /** screen to world */
        uWorld: { value: new THREE.Matrix4() },
        /** on foot: 1, world to screen, eye, near and far end of the depths */
        uFoot: { value: 0 },
        uClip: { value: new THREE.Matrix4() },
        uEye: { value: new THREE.Vector3() },
        uReach: { value: new THREE.Vector2(0.1, 2500) },
        /** half the width and height of the view, one metre off */
        uLens: { value: new THREE.Vector2(1, 1) },
        uZenith: { value: new THREE.Color() },
        /** how far the eyes have opened, and whether there is a roof overhead */
        uExposure: { value: 1 },
        /** how far the eyes get used to the light */
        uAdapt: { value: 0 },
        tEyes: { value: this.eyes.texture },
        uInside: { value: 0 },
      },
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D tBorder;
        uniform vec4 uBorder;
        uniform bool uOutside;
        uniform vec3 uPaper;
        uniform sampler2D tColor;
        uniform highp sampler2D tDepth;
        uniform sampler2D tNormal;
        uniform vec2 uResolution;
        uniform int uSamples;
        uniform vec3 uInkColor;
        uniform vec3 uHighlightColor;
        uniform float uOutlineStrength;
        uniform float uHighlightStrength;
        uniform float uNightFactor;
        uniform float uDepthGain;
        uniform vec3 uSun, uViewSun;
        uniform vec3 uMist;
        uniform float uRatio, uFog, uTime, uRain, uSnow, uWet, uContrast, uSaturation, uMetres, uTilt;
        uniform vec3 uHorizon, uLift, uGain;
        uniform vec2 uPan;
        uniform float uCrosswind, uSnowDrift;
        uniform mat4 uWorld, uClip;
        uniform float uFoot;
        uniform float uInside;
        varying float vExposure, vOpen, vHighlights, vShort, vLimit, vMid, vMid3, vKnee, vReachNum, vReachDen;
        varying vec2 vInvRes2;
        varying vec3 vTint;
        uniform vec3 uEye, uZenith;
        uniform vec2 uReach, uLens;

        varying vec2 vUv;

        vec3 acesFilm(vec3 x) {
          return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
        }

        vec3 linearToSRGB(vec3 c) {
          return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
        }

        // Monotone Hermite interpolation of the daylight L* pairs from the
        // Vienna camera comparison. Each cubic uses t in [0,1] on its interval.
        float printLightness(float L) {
          vec4 k;
          float t;
          if (L < 3.0) { t = (L - 0.0) / 3.0; k = vec4(0.0, 2.5416667, -0.011079, -0.0305877); }
          else if (L < 12.0) { t = (L - 3.0) / 9.0; k = vec4(2.5, 7.283237, -0.6904032, 0.4071662); }
          else if (L < 25.0) { t = (L - 12.0) / 13.0; k = vec4(9.5, 10.2901199, -0.4941043, 0.7039843); }
          else if (L < 43.0) { t = (L - 25.0) / 18.0; k = vec4(20.0, 15.8038123, 1.1017996, 0.5943882); }
          else if (L < 57.0) { t = (L - 43.0) / 14.0; k = vec4(37.5, 15.3926702, 3.7309602, -1.6236303); }
          else if (L < 68.0) { t = (L - 57.0) / 11.0; k = vec4(55.0, 14.1300496, 1.1194235, -0.7494731); }
          else if (L < 80.0) { t = (L - 68.0) / 12.0; k = vec4(69.5, 15.404157, 0.4820085, -0.8861655); }
          else if (L < 88.0) { t = (L - 80.0) / 8.0; k = vec4(84.5, 9.1397849, 0.8469055, -1.4866904); }
          else if (L < 95.0) { t = (L - 88.0) / 7.0; k = vec4(93.0, 5.5768341, -1.564013, 0.4871789); }
          else if (L < 100.0) { t = (L - 95.0) / 5.0; k = vec4(97.5, 2.7931034, -0.2885878, -0.0045156); }
          else return 100.0;
          return k.x + t * (k.y + t * (k.z + t * k.w));
        }

        // Transform D65 XYZ relative to white. Moving all three Lab roots
        // by the same amount preserves hue. Only darkened pixels lose chroma.
        vec3 daylightPrint(vec3 c) {
          vec3 rgb = mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
          // xyz / white and srgb * white folded into constant matrices (D65 white = 0.95047, 1.0, 1.08883)
          const mat3 xyzW = mat3(0.4339499, 0.2126729, 0.0177566,
                                 0.3762098, 0.7151522, 0.1094680,
                                 0.1898403, 0.0721750, 0.8727754);
          const mat3 srgbW = mat3(3.0799545, -0.9212583, 0.0528874,
                                 -1.5371385,  1.8760108, -0.2040259,
                                 -0.5428160,  0.0452475, 1.1511385);
          vec3 v = xyzW * rgb;
          vec3 f = mix(7.787037 * v + 16.0 / 116.0, pow(v, vec3(1.0 / 3.0)), step(vec3(0.00885645), v));
          float L = max(116.0 * f.y - 16.0, 0.0);
          float M = printLightness(L);
          f = (M + 16.0) / 116.0 + (f - f.y) * clamp(M / max(L, 1.0), 0.8, 1.0);
          v = mix((f - 16.0 / 116.0) / 7.787037, f * f * f, step(vec3(6.0 / 29.0), f));
          rgb = clamp(srgbW * v, 0.0, 1.0);
          return mix(12.92 * rgb, 1.055 * pow(rgb, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), rgb));
        }

        float luma(vec3 c) {
          return dot(c, vec3(0.299, 0.587, 0.114));
        }

        /**
         * AgX by Troy Sobotka, in Benjamin Wrensch's short form: bright things turn pale and keep their drawing, as on film.
         * Slope and power at its end are fitted to photographs of these streets.
         */
        vec3 agx(vec3 c) {
          const mat3 IN = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104);
          const mat3 OUT = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
          vec3 v = (clamp(log2(max(IN * c, vec3(1e-10))), -12.47393, 4.026069) + 12.47393) / 16.5, v2 = v * v, v4 = v2 * v2;
          v = 15.5 * v4 * v2 - 40.14 * v4 * v + 31.96 * v4 - 6.868 * v2 * v + 0.4298 * v2 + 0.1191 * v - 0.00232;
          v = pow(max(v * 1.2, vec3(0.0)), vec3(1.45));
          // the curve alone makes dark things 1.4 to 1.7 times too colourful (brown turned crimson, shade blue); this leaves 1.1 everywhere
          float grey = dot(v, vec3(0.2126, 0.7152, 0.0722));
          v = mix(vec3(grey), v, mix(0.75, 1.15, smoothstep(0.1, 0.7, grey)));
          return clamp(OUT * v, 0.0, 1.0);
        }

        // the church has been lit and exposed for a curve of its own
        float highlights = 0.0;
        vec3 tonemapColor(vec3 hdr, float shade, float wide) {
          // eyes and cameras draw the shade up and leave walls in the sun and the sky nearly as they are
          float luminance = dot(hdr, vec3(0.2126, 0.7152, 0.0722));
          float bright = luminance * vExposure;
          float gain = vOpen * (bright + vKnee) / (vKnee + vOpen * bright);
          if (highlights > 0.0) {
            // Blend the two exposures in scene light before the camera
            // response. Keep the long exposure in shade. Limit the short
            // one to 0.9 EV below it, up to 1.2 EV for a sunlit road.
#ifdef SUN_METER
            // Compress only the part above the knee. Below it the long
            // exposure is exact, even when bright paving fills the view.
            float excess = max(0.0, 1.0 - 2.0 * vMid / max(luminance, 1e-5));
            float weight = excess * excess;
#else
            float y3 = luminance * luminance * luminance;
            float weight = y3 / (y3 + vMid3);
#endif
            gain = mix(gain, clamp(vShort, vLimit * gain, gain), highlights * weight);
          }
          gain += shade * max(0.0, wide - gain);
          hdr *= gain * vTint;
          if (uInside >= 1.0) return linearToSRGB(acesFilm(hdr * (1.12 * vExposure)));
          vec3 c = agx(hdr * vExposure);
          return uInside > 0.0 ? mix(c, linearToSRGB(acesFilm(hdr * (1.12 * vExposure))), uInside) : c;
        }

        vec3 tonemapColor(vec3 hdr) { return tonemapColor(hdr, 0.0, 0.0); }

        struct Pixel {
          vec3 normal;
          float depth;
          float gloss;
          /** leaves: they lie too thick for ink and round edges */
          bool leafy;
          /** of sheet metal and glass: no worn edges */
          bool sharp;
          bool narrow;
          bool captured;
        };

        /** nearest surface in a pixel */
        Pixel pixel(ivec2 p) {
          p = clamp(p, ivec2(0), ivec2(uResolution) - 1) * uSamples;
          Pixel o = Pixel(vec3(0.0), 2.0, 0.0, false, false, false, false);
          ivec2 at = p;
          if (uSamples == 1) {
            o.depth = texelFetch(tDepth, p, 0).r;
          } else {
            for (int y = 0; y < uSamples; y++)
              for (int x = 0; x < uSamples; x++) {
                float d = texelFetch(tDepth, p + ivec2(x, y), 0).r;
                if (d < o.depth) {
                  o.depth = d;
                  at = p + ivec2(x, y);
                }
              }
          }
          vec4 n = texelFetch(tNormal, at, 0);
          // what moves in the wind has the shortest, see WRITE_SPEED of the trees
          vec3 way = n.rgb * 2.0 - 1.0;
          float way2 = dot(way, way);
          o.leafy = way2 < 0.55 && n.a > 0.0;
          o.normal = o.leafy ? vec3(0.0, 0.0, 1.0) : way * inversesqrt(max(way2, 1e-12));
          o.gloss = 1.0 - n.a;
          // see G_SHARP in render/shading.ts
          // Baked shop interiors encode a normal of length 0.85.
          o.captured = abs(way2 - 0.7225) < 0.017;
          o.sharp = !o.captured && way2 < 0.8;
          o.narrow = !o.captured && way2 < 0.94;
          return o;
        }
        /** light that comes from all around is weaker in corners; alpha: the share of light that comes straight */
        float nook = 1.0;
        vec3 lightAt(ivec2 p) {
          vec4 c = texelFetch(tColor, p, 0);
          return c.rgb * mix(nook, 1.0, clamp(c.a, 0.0, 1.0));
        }
        // The foreground meter sees only paving below the walker. A black
        // coat, doorway or shop sign must not open the shutter for the road.
        vec3 gWorldPos = vec3(0.0);
        float foreground(Pixel p) {
          if (uFoot < 0.5 || p.captured || p.depth >= 0.99999 || vOpen >= 6.5) return 0.0;
          // The world up axis in view space, undoing the projection.
          float up = dot(p.normal, vec3(uClip[1].xy * uLens, -uClip[1].w));
          return smoothstep(0.5, 1.25, uEye.y - gWorldPos.y) * smoothstep(0.5, 0.9, up)
            * (1.0 - smoothstep(3.8, 6.5, vOpen)) * (1.0 - smoothstep(0.0, 0.24, max(uInside, uNightFactor)));
        }

        // Each bilinear fetch averages four HDR samples. Reject the far
        // side of a shadow before averaging. The lightness of the neighbours
        // determines the exposure, leaving the grain and joints in the road.
        float localExposure(float y) {
          vec2 d = vec2(3.5) / uResolution;
          const vec3 Y = vec3(0.2126, 0.7152, 0.0722);
          vec4 s = vec4(dot(textureLod(tColor, vUv + d, 0.0).rgb, Y),
                        dot(textureLod(tColor, vUv - d, 0.0).rgb, Y),
                        dot(textureLod(tColor, vUv + vec2(d.x, -d.y), 0.0).rgb, Y),
                        dot(textureLod(tColor, vUv - vec2(d.x, -d.y), 0.0).rgb, Y));
          vec4 w = 1.0 - smoothstep(vec4(0.012), vec4(0.035), abs(s - y));
          float base = (dot(s, w) + 0.25 * y) / (dot(w, vec4(1.0)) + 0.25);
          float mean = max(0.017, base);
          return 0.056 / (mean * vExposure) * clamp(1.0 + 0.5 * (y - base) / mean, 0.65, 1.35);
        }
        vec3 colorAt(ivec2 p, float foregroundWeight) {
          p = clamp(p, ivec2(0), ivec2(uResolution) - 1) * uSamples;
          if (uSamples == 1) {
            vec4 sampleLight = texelFetch(tColor, p, 0);
            float sun = clamp(sampleLight.a, 0.0, 1.0);
            float shade = foregroundWeight * (1.0 - smoothstep(0.55, 0.84, sun));
            float wide = 0.0;
            if (shade > 0.0) {
              float value = dot(sampleLight.rgb, vec3(0.2126, 0.7152, 0.0722));
              shade *= 1.0 - smoothstep(0.05, 0.095, value);
              if (shade > 0.0) wide = localExposure(value);
            }
            return tonemapColor(sampleLight.rgb * mix(nook, 1.0, sun), shade, wide);
          }
          vec3 c = vec3(0.0);
          for (int y = 0; y < uSamples; y++)
            for (int x = 0; x < uSamples; x++) {
              vec4 sampleLight = texelFetch(tColor, p + ivec2(x, y), 0);
              float sun = clamp(sampleLight.a, 0.0, 1.0);
              float shade = foregroundWeight * (1.0 - smoothstep(0.55, 0.84, sun));
              float wide = 0.0;
              if (shade > 0.0) {
                float value = dot(sampleLight.rgb, vec3(0.2126, 0.7152, 0.0722));
                shade *= 1.0 - smoothstep(0.05, 0.095, value);
                if (shade > 0.0) wide = localExposure(value);
              }
              c += tonemapColor(sampleLight.rgb * mix(nook, 1.0, sun), shade, wide);
            }
          return c / float(uSamples * uSamples);
        }
        float depthAt(ivec2 p) {
          return texelFetch(tDepth, clamp(p, ivec2(0), ivec2(uResolution) - 1) * uSamples, 0).r;
        }

        float hash(vec2 p) {
          vec3 q = fract(vec3(p.xyx) * 0.1031);
          q += dot(q, q.yzx + 33.33);
          return fract((q.x + q.y) * q.z);
        }

        /** smooth patches */
        float patches(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
        }

        // Level ground mirrors straight up the screen; the ray meets the house fronts that face the viewer.
        vec3 mirror(vec2 at, float depth, float shift) {
          float rise = uMetres / max(0.2, sin(2.0 * uTilt));
          float away = rise * cos(2.0 * uTilt) / 4000.0;
          float stride = uRatio;
          for (int k = 1; k < 96; k++) {
            float up = float(k) * stride;
            vec2 q = at + vec2(shift, up);
            if (q.y >= uResolution.y) break;
            float ray = depth + away * up;
            float d = depthAt(ivec2(q));
            if (d < ray - 0.00012 && d > ray - 0.004) {
              // back to the edge that was stepped over
              float back = d < ray - 0.00012 - away * stride ? 0.0 : 0.5 * stride;
              return tonemapColor(texture2D(tColor, (q - vec2(0.0, back)) / uResolution).rgb);
            }
          }
          return tonemapColor(uHorizon * (1.0 - 0.7 * uNightFactor));
        }

        float metres(float d) { return vReachNum / (uReach.y - d * vReachDen); }
${NOOK_AT}
        /** the same from eye height: follows the ray that wet ground throws back */
        vec3 mirrorAhead(vec2 at, float depth, float ripple) {
          vec4 h = uWorld * vec4(vec3(at / uResolution, depth) * 2.0 - 1.0, 1.0);
          vec3 p = h.xyz / h.w, d = normalize(p - uEye);
          d = normalize(vec3(d.x, abs(d.y) + 0.02, d.z) + vec3(0.0, ripple, 0.0));
          float t = 0.25;
          for (int k = 0; k < 44; k++) {
            vec4 c = uClip * vec4(p + d * t, 1.0);
            vec2 q = c.xy / c.w * 0.5 + 0.5;
            if (c.w < uReach.x || q.x < 0.0 || q.x > 1.0 || q.y > 1.0 || q.y < 0.0) break;
            float seen = metres(depthAt(ivec2(q * uResolution)));
            if (seen < c.w - 0.05 && seen > c.w - max(1.2, t * 0.35)) return tonemapColor(texture2D(tColor, q).rgb);
            t *= 1.15;
          }
          return tonemapColor(mix(uHorizon, uZenith, sqrt(max(0.0, d.y))) * (1.0 - 0.7 * uNightFactor));
        }

        /** where something is, seen from the eye */
        vec3 spot(vec2 q, float d) { return vec3(q * vInvRes2 - uLens, -1.0) * metres(d); }
        /**
         * Nothing real has an edge like a knife. Light turns round it over some centimetres, so what both sides get is mixed there;
         * where nothing lies behind, the surface turns away from the viewer.
         */
        vec3 rounded(vec2 q, Pixel p, vec3 col) {
          vec3 here = spot(q, p.depth);
          float wide = -here.z * 2.0 * uLens.y / uResolution.y;
          if (wide > (p.narrow ? 0.0096 : 0.0496)) return col;
          vec3 w = gWorldPos;
          vec2 stone = vec2(w.x + 0.62 * w.z, w.y + 0.45 * w.z - 0.3 * w.x);
          float radius = p.narrow ? 0.006 : mix(0.022, 0.031, smoothstep(0.45, 1.55, uEye.y - w.y));
          radius *= 0.72 + 0.56 * patches(stone * 3.7);
          float reach = radius / wide;
          if (reach < 0.8) return col;
          // Four probes across the projected fillet. For two intersecting planes the
          // distance to the other plane at tangency is R (1 - cos(angle)).
          // This gives a continuous profile even when the bevel spans dozens of pixels.
          float roll = 0.0, light = 1.0;
          vec3 turn = p.normal;
          for (int k = 0; k < 4; k++) {
            vec2 axis = k < 2 ? vec2(1, 0) : vec2(0, 1);
            vec2 o = axis * (k % 2 == 0 ? 1.0 : -1.0) * (1.45 * reach);
            ivec2 i = clamp(ivec2(q + o), ivec2(0), ivec2(uResolution) - 1);
            vec3 to = spot(vec2(i) + 0.5, depthAt(i)) - here;
            float off = dot(to, p.normal);
            if (off > -0.025 * radius) continue;
            vec3 n = texelFetch(tNormal, i * uSamples, 0).rgb * 2.0 - 1.0;
            bool surface = dot(n, n) > 0.8;
            if (surface) n = normalize(n);
            float bend = 1.0 - dot(n, p.normal);
            float gap = dot(to, n);
            if (surface && bend > 0.12 && gap >= -0.05 * radius && gap < radius * bend && dot(to, to) < 16.0 * radius * radius) {
              float r = 1.0 - max(gap, 0.0) / (radius * bend);
              if (r <= roll) continue;
              roll = r;
              turn = n;
              // Transfer luminance only, leaving veins, colour and grit on their own stone.
              float other = luma(tonemapColor(lightAt(i * uSamples)));
              light = clamp(other / max(luma(col), 0.02), 0.32, 3.1);
            } else if (off < -1.5 * radius && to.z < 0.0) {
              // Silhouette or a deep joint. Locate the lip along the probe without
              // borrowing the colour of whatever happens to be behind it.
              float lo = 0.0, hi = 1.0;
              for (int j = 0; j < 4; j++) {
                float mid = 0.5 * (lo + hi);
                vec2 at = floor(mix(q, vec2(i) + 0.5, mid)) + 0.5;
                if (dot(spot(at, depthAt(ivec2(at))) - here, p.normal) < -0.25 * radius) hi = mid;
                else lo = mid;
              }
              float r = 1.0 - (lo + hi) * 0.725;
              if (r <= roll) continue;
              roll = r;
              turn = vec3(normalize(o), 0.0);
              light = 0.78;
            }
          }
          if (roll <= 0.0) return col;
          float t = roll * (0.65 + 0.35 * roll);
          vec3 bent = normalize(mix(p.normal, turn, 0.5 * t));
          float sun = max(dot(bent, uViewSun), 0.0) - mix(max(dot(p.normal, uViewSun), 0.0), max(dot(turn, uViewSun), 0.0), 0.5 * t);
          float worn = patches(stone * 37.0);
          col *= 1.0 + smoothstep(0.8, 2.2, reach) * (0.5 * t * (light - 1.0) + 0.38 * sun * (1.0 - uNightFactor) + t * (0.14 * worn - 0.028));
          return col;
        }

        void main() {
          vec2 place = vUv * uResolution;
          ivec2 at = ivec2(floor(place));
          vec2 css = place / uRatio;
          Pixel pC = pixel(at);
          if (!pC.captured && uInside == 0.0) highlights = vHighlights;
          if (pC.depth < 1.0) {
            vec4 h = uWorld * vec4(vec3(vUv, pC.depth) * 2.0 - 1.0, 1.0);
            gWorldPos = h.xyz / h.w;
          }
          float radius = 0.0, dissolve = 0.0;
          if (uOutside && pC.depth < 1.0) {
            float beyond = textureLod(tBorder, (gWorldPos.xz - uBorder.xy) * uBorder.zw, 0.0).r * 255.0 - 40.0;
            if (uFoot > 0.5) radius = smoothstep(3.0, 185.0, beyond);
            else {
              // The cut model ends on a ledge. Fade it to the same paper
              // as the clear pixels before the vertical side begins.
              radius = smoothstep(-30.0, 0.0, beyond);
              dissolve = smoothstep(-21.0, -3.0, beyond);
              radius *= 1.0 - smoothstep(0.96, 1.0, dissolve);
            }
            radius = min(radius, 254.0 / 255.0);
          } else if (uOutside && uFoot > 0.5) radius = 1.0;
          if (pC.depth < 0.99999 && uInside < 0.5) {
            float far = uFoot > 0.5 ? metres(pC.depth) : pC.depth * 4000.0 - 2220.0;
            nook = nookAt(vUv, far, uFoot > 0.5 ? 0.02 + 0.015 * far : 0.25);
          }
          vec3 raw = colorAt(at, foreground(pC));
          vec3 col = raw;
          // the church has real edges, and gets its pictures smoothed over time
          if (uFoot > 0.5 && uInside < 0.5 && pC.depth < 1.0 && radius < 0.25 && !pC.leafy && !pC.sharp) col = rounded(place, pC, col);

          if (uWet > 0.0 && uInside < 0.5 && pC.gloss > 0.04 && (pC.depth < 0.9995 || uFoot > 0.5 && pC.depth < 1.0)) {
            // slow ripples
            float shift = uRatio * mix(0.6, 1.4, 1.0 - pC.gloss) * sin(css.y * 0.8 + uTime * 3.1 + 1.5 * sin(css.x * 0.05 + uTime));
            if (uFoot > 0.5) {
              // a film of water on uneven stone: what it mirrors is drawn out towards the eye, and strongest far ahead
              vec3 eye = gWorldPos - uEye;
              float c = abs(normalize(eye).y), dull = 1.0 - pC.gloss;
              // Fixed to the paving. A drop changes the reflected direction
              // on the two sides of the ring with opposite signs.
              vec2 q = gWorldPos.xz * 3.1, cell = floor(q);
              vec2 offset = fract(q) - 0.5 - 0.36 * (vec2(hash(cell), hash(cell + 33.0)) - 0.5);
              float age = fract(uTime * 1.7 + hash(cell + 19.0));
              float range = length(offset), crest = (range - 0.39 * age) * 25.0;
              float ripple = uRain * 0.17 * crest * exp(-crest * crest) * (1.0 - age)
                           * dot(offset, eye.xz) / max(0.001, range * length(eye.xz))
                           * (1.0 - smoothstep(4.0, 13.0, length(eye)));
              float grain = (hash(floor(q * 9.0)) - 0.5) * 0.09 * dull;
              vec3 m = 0.5 * (mirrorAhead(place, pC.depth, ripple + grain + 0.012) + mirrorAhead(place, pC.depth, ripple - grain + 0.012 + 0.16 * dull));
              float t = sqrt(0.4375 + 0.5625 * c * c);
              vec2 f = vec2(c - 1.3333*t, 1.3333*c - t) / vec2(c + 1.3333*t, 1.3333*c + t);
              float amount = smoothstep(0.0, 0.55, pC.gloss) * min(0.85, 0.5 * dot(f, f));
              col = mix(col, m, amount);
            } else col = mix(col, max(mirror(place, pC.depth, shift), col * 0.55), pC.gloss * mix(0.36, 0.62, uNightFactor));
            // rings of single drops
            vec2 cell = floor(css / 11.0);
            float turn = uTime * 1.6 + hash(cell) * 7.0;
            float life = fract(turn);
            if (uRain > 0.0 && uFoot < 0.5 && hash(cell + floor(turn) * 17.0) > 1.0 - 0.3 * uRain) {
              vec2 in5 = (css - (cell + 0.5) * 11.0) * vec2(1.0, 1.0 / max(0.3, sin(uTilt)));
              col += 0.16 * (1.0 - life) * smoothstep(0.9, 0.0, abs(length(in5) - life * 4.6));
            }
          }

          float rawDepth = pC.depth;
          // Depth thresholds below are tuned for city-scale zoom; close-ups amplify depth so metre-scale sculpture gets ink too.
          float dC = rawDepth * uDepthGain;
          if (rawDepth < 0.9995 && uFoot < 0.5 && !pC.leafy) {
            Pixel pN = pixel(at + ivec2(0, 1));
            Pixel pS = pixel(at - ivec2(0, 1));
            Pixel pE = pixel(at + ivec2(1, 0));
            Pixel pW = pixel(at - ivec2(1, 0));
            float dN = pN.depth * uDepthGain;
            float dS = pS.depth * uDepthGain;
            float dE = pE.depth * uDepthGain;
            float dW = pW.depth * uDepthGain;

            // Orthographic depth is linear across 4000m (0.001 ~ 4m).
            // Positive diff means current pixel is in front of neighbor.
            float eN = dN - dC;
            float eS = dS - dC;
            float eE = dE - dC;
            float eW = dW - dC;

            float depthEdge = max(max(eN, eS), max(eE, eW));

            // Thin features (spires, finials, chimneys, balconies) sit in front of both neighbours.
            float thinH = smoothstep(0.0018, 0.0046, min(eE, eW));
            float thinV = smoothstep(0.0018, 0.0046, min(eN, eS));
            float thinFeature = max(thinH, thinV);

            // Silhouettes first, small steps fainter; thin things hardly, or they would clump
            float majorSil = smoothstep(0.0030, 0.0074, depthEdge);
            float minorSil = smoothstep(0.0017, 0.0038, depthEdge) * 0.30;
            float silhouette = max(majorSil, minorSil);
            silhouette *= mix(1.0, 0.36, thinFeature);

            // Sunlit ridges and cornices apart from concave creases
            vec3 nC = pC.normal;
            vec3 diffs[4] = vec3[4](nC - pN.normal, nC - pS.normal, nC - pE.normal, nC - pW.normal);
            vec2 offsets[4] = vec2[4](vec2(0.0, 1.0), vec2(0.0, -1.0), vec2(1.0, 0.0), vec2(-1.0, 0.0));
            float dNeighbors[4] = float[4](dN, dS, dE, dW);

            float sunFacing = clamp(dot(nC, uSun) * 0.55 + 0.65, 0.35, 1.2);

            float concave = 0.0;
            float convex = 0.0;

            for (int i = 0; i < 4; i++) {
              float mag = length(diffs[i]);
              // Ignore normal jumps across a large depth discontinuity
              if (abs(dNeighbors[i] - dC) < 0.0052 && mag > 0.24) {
                float geomConvex = dot(diffs[i], vec3(-offsets[i], 0.0));
                if (geomConvex > 0.12) {
                  convex = max(convex, smoothstep(0.24, 0.66, mag) * sunFacing);
                } else if (geomConvex < -0.14) {
                  concave = max(concave, smoothstep(0.32, 0.80, mag));
                }
              }
            }

            float sunlitSideEdge = smoothstep(0.0022, 0.0058, max(uSun.y > 0.0 ? eN : eS, uSun.x > 0.0 ? eE : eW)) * thinFeature * sunFacing * 0.45;
            convex = max(convex, sunlitSideEdge);

            float hiAmt = convex * uHighlightStrength * (1.0 - uNightFactor * 0.72) * (1.0 - majorSil * 0.65);
            // real edges are chipped and dirty: they catch the light in places only
            vec3 w = (uWorld * vec4(vec3(vUv, rawDepth) * 2.0 - 1.0, 1.0)).xyz;
            vec2 spot = vec2(w.x + 0.62 * w.z, w.y + 0.45 * w.z - 0.3 * w.x);
            float chipped = 0.6 * patches(spot * 1.3) + 0.4 * patches(spot * 4.7);
            hiAmt *= 1.7 * smoothstep(0.3, 0.75, chipped);

            float inkAmt = (0.72 + 0.56 * chipped) * max(silhouette * uOutlineStrength, concave * uOutlineStrength * 0.44);
            col = mix(col, min(vec3(1.0), col * 1.16 + uHighlightColor * 0.24), clamp(hiAmt, 0.0, 0.72));
            // what is lost in the mist has no outline either
            if (uFog > 0.0) inkAmt *= mix(1.0, smoothstep(0.06, 0.4, distance(raw, tonemapColor(uMist))), uFog);
            vec3 ink = mix(uInkColor, vec3(0.06, 0.08, 0.14), uNightFactor);
            col = mix(col, col * 0.34 + ink * 0.66, clamp(inkAmt, 0.0, 0.88));
          }

          // Glow around lamps, signs and lit windows
          if (uNightFactor > 0.05) {
            vec3 glow = vec3(0.0);
            float turn = hash(vec2(at)) * 6.283;
            for (int i = 0; i < 20; i++) {
              float r = 1.0 + float(i) * 0.3;
              vec2 o = vec2(cos(float(i) * 2.4 + turn), sin(float(i) * 2.4 + turn)) * r * uRatio;
              vec3 h = texture2D(tColor, (place + o) / uResolution).rgb;
              glow += max(h * vExposure - 0.95, 0.0) * (1.0 - r / 8.0);
            }
            col += min(glow * 0.05, vec3(0.5)) * uNightFactor * (1.0 - uInside);
          }

          // Falling rain and snow, in several depths
          if (uRain > 0.0 && uInside < 1.0) {
            for (int i = 0; i < 3; i++) {
              float n = float(i);
              vec2 p = css + uPan * (0.6 + n * 0.3) + vec2(-n * 11.0, 0.0);
              p.x += p.y * (0.14 * uCrosswind);
              float wide = 1.6;
              float lane = floor(p.x / wide);
              float y = p.y + uTime * (420.0 + n * 160.0) + hash(vec2(lane, n)) * 300.0;
              float cell = floor(y / 62.0), on = step(1.0 - 0.13 * uRain, hash(vec2(lane, cell + n * 7.0)));
              float t = mod(y, 62.0) / (13.0 + n * 6.0);
              float drop = (t < 1.0 ? sin(t * 3.1416) : 0.0) * smoothstep(0.62, 0.1, abs(fract(p.x / wide) - 0.5) * wide);
              col = mix(col, vec3(0.78, 0.84, 0.92) * (1.0 - 0.45 * uNightFactor), on * drop * 0.34 * (1.0 - uInside));
            }
          }
          if (uSnow > 0.0 && uInside < 1.0) {
            for (int i = 0; i < 4; i++) {
              float n = float(i);
              vec2 p = css + uPan * (0.5 + n * 0.25);
              p.y += uTime * (22.0 + n * 11.0);
              p.x += sin(uTime * (0.5 + n * 0.13) + p.y * 0.02) * 5.0 - uSnowDrift;
              float size = 17.0 + n * 8.0;
              vec2 c = floor(p / size);
              float r = 0.75 + n * 0.32;
              vec2 f = p - c * size - 2.5 - vec2(hash(c + n), hash(c + n + 31.0)) * (size - 5.0);
              float flake = smoothstep(r + 0.45, r - 0.45, length(f));
              if (hash(c + n * 13.0) < 0.6 * uSnow) col = mix(col, vec3(0.95, 0.97, 1.0) * (1.0 - 0.3 * uNightFactor), flake * 0.85 * (1.0 - uInside));
            }
          }

          if (dissolve > 0.0) col = mix(col, tonemapColor(uPaper), dissolve);
          // Grade
          // by day light and film do it all
          float graded = max(uInside, uNightFactor);
          if (graded < 1.0) {
            // Compared with 41 photographs from the same places, walls in the sun came out too dull and dark things too pale, like
            // seen through a veil: more light with a soft shoulder, then darks and lights pulled apart round the middle grey
            // (the map from above has its light already)
            float more = mix(1.08, 1.4, uFoot), apart = mix(1.2, 1.42, uFoot);
            vec3 lit = pow(max(col, vec3(0.0)), vec3(2.2)) * more;
            lit = pow(lit / (1.0 + lit * (1.0 - 1.0 / more)), vec3(1.0 / 2.2));
            float l = clamp(dot(lit, vec3(0.2126, 0.7152, 0.0722)), 1e-4, 1.0);
            float drawn = l < 0.45 ? 0.45 * pow(l / 0.45, apart) : 1.0 - 0.55 * pow((1.0 - l) / 0.55, apart);
            col = mix(clamp(lit * (drawn / l), 0.0, 1.0), col, graded);
          }
          col = clamp(col * uGain + uLift * (1.0 - col) * graded, 0.0, 1.0);
          col = mix(vec3(luma(col)), col, mix(1.0, uSaturation, graded));
          col = clamp((col - 0.5) * mix(1.0, uContrast, graded) + 0.5, 0.0, 1.0);

          vec2 vigUv = vUv * 2.0 - 1.0;
          col *= 1.0 - dot(vigUv, vigUv) * 0.042;
          // Retain the existing exposure of lit panes and interior scenes.
          float daylight = (1.0 - uInside) * (1.0 - uNightFactor);
          if (daylight > 0.0 && !pC.captured) col = mix(col, daylightPrint(col), daylight);
          // hides the steps of 8-bit colour in the sky and in fog
          col += (hash(vec2(at) + 0.5) - 0.5) / 255.0;

          gl_FragColor = vec4(col, radius);
        }
      `,
    });

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMat);
    this.postScene.add(this.quad);
  }

  setMood(m: Mood) {
    const u = this.postMat.uniforms;
    u.uNightFactor.value = m.night;
    u.uSun.value.copy(m.sun);
    u.uRain.value = m.rain;
    u.uSnow.value = m.snow;
    u.uWet.value = m.wet;
    u.uHorizon.value.copy(m.horizon);
    u.uFog.value = m.fog;
    u.uMist.value.copy(m.mist);
    u.uLift.value.copy(m.lift);
    u.uGain.value.copy(m.gain);
    u.uContrast.value = m.contrast;
    u.uSaturation.value = m.saturation;
  }

  private windTime = 0;
  private crosswind(camera: THREE.Camera, time: number): void {
    const u = this.postMat.uniforms, m = camera.matrixWorld.elements;
    u.uCrosswind.value = air.value.x * m[0] + air.value.y * m[2];
    u.uSnowDrift.value += 16 * u.uCrosswind.value * (time - this.windTime);
    this.windTime = time;
  }

  /** `metres`: height of the view; `pan`: view centre along the screen's axes, in metres */
  setView(zoom: number, tilt: number, metres: number, pan: { x: number; y: number }, time: number, camera: THREE.Camera, paper: THREE.Color) {
    const u = this.postMat.uniforms;
    u.tBorder = this.mapField.tBorder;
    u.uPaper.value.copy(paper);
    u.uWorld.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    this.crosswind(camera, time);
    const { h, ratio } = this.grid;
    const css = (metres / h) * ratio;
    const m = camera.matrixWorld.elements, t = -m[13] / m[9];
    // A disc round the footprint of the view, including the tallest spire.
    const reach = Math.hypot(metres * this.grid.w / h / 2, metres / 2 + 160) / Math.sin(tilt);
    u.uOutside.value = edgeDepth(m[12] + t * m[8], m[14] + t * m[10]) < reach + 40;
    u.uDepthGain.value = Math.max(1, zoom / 3);
    // from the street things have no outlines; figures seen from closer still get theirs back
    const drawn = 1 - 0.9 * THREE.MathUtils.smoothstep(zoom, 9, 36) * (1 - THREE.MathUtils.smoothstep(zoom, 90, 200));
    u.uOutlineStrength.value = 0.34 * drawn;
    u.uHighlightStrength.value = 0.22 * drawn;
    u.uTilt.value = tilt;
    u.uMetres.value = metres / h;
    u.uPan.value.set((pan.x / css) % 4096, (pan.y / css) % 4096);
    u.uTime.value = time;
    const half = metres / 2;
    this.nooks.view([(half * this.grid.w) / h, half], null);
  }

  /** world to screen in the last frame on foot */
  private before: THREE.Matrix4 | null = null;

  /** The same for somebody in the street, or null for the map; `gap`: seconds since the last frame. */
  setStreet(camera: THREE.PerspectiveCamera | null, zenith: THREE.Color, yaw: number, pitch: number, time: number, gap: number) {
    const u = this.postMat.uniforms;
    u.uFoot.value = camera ? 1 : 0;
    if (camera) u.uViewSun.value.copy(u.uSun.value).transformDirection(camera.matrixWorldInverse);
    u.uOutside.value = !!camera;
    if (camera) u.tBorder = this.streetField.tBorder;
    const blur = this.smoothMat.uniforms;
    if (!camera) {
      if (this.display) this.enlargeMat.uniforms.uDetail.value = 1;
      blur.uOpen.value = 0;
      this.before = null;
      return;
    }
    u.uWorld.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    this.crosswind(camera, time);
    u.uClip.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    // after a hitch the last frame says nothing about how things move; when standing still skip the streak depth read
    let moved = false;
    if (this.before) {
      const a = this.before.elements, b = u.uClip.value.elements;
      for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-7) { moved = true; break; }
    }
    blur.uOpen.value = moved && gap < 0.2 ? Math.min(1.5, SHUTTER / Math.max(gap, 0.004)) : 0;
    if (moved && this.before) blur.uBefore.value.multiplyMatrices(this.before, u.uWorld.value);
    else blur.uBefore.value.identity();
    if (this.display && this.before) {
      // At walking speed, keep the linear footprint. A narrow kernel makes
      // subpixel details pulse as they cross the sample grid. Fade over a
      // few frames in either direction, reaching an exact fixed point.
      const weight = this.enlargeMat.uniforms.uDetail;
      const m = blur.uBefore.value.elements;
      const turn = Math.hypot(m[8] + m[12], m[9] + m[13]);
      // Approximate pixel travel at one metre, including the turn of the far ray.
      const motion = this.grid.h * Math.max(turn, camera.position.distanceTo(u.uEye.value));
      const target = 1 - THREE.MathUtils.smoothstep(motion, 0.01, 0.5);
      weight.value += THREE.MathUtils.clamp(target - weight.value, -0.25, 0.125);
    } else if (this.display) {
      this.enlargeMat.uniforms.uDetail.value = 1;
    }
    this.before = (this.before ?? new THREE.Matrix4()).copy(u.uClip.value);
    u.uEye.value.copy(camera.position);
    u.uReach.value.set(camera.near, camera.far);
    u.uLens.value.set(1 / camera.projectionMatrix.elements[0], 1 / camera.projectionMatrix.elements[5]);
    u.uZenith.value.copy(zenith);
    this.nooks.view([u.uLens.value.x, u.uLens.value.y], [camera.near, camera.far]);
    // rain and snow stay behind when one looks round
    const css = this.grid.h / this.grid.ratio / THREE.MathUtils.degToRad(camera.fov);
    u.uPan.value.set((-yaw * css) % 4096, (pitch * css) % 4096);
    u.uTime.value = time;
  }

  /** A/B trial on the same scene target. Off by default. */
  setSunMeter(enabled: boolean) {
    for (const material of [this.eyesSampleMat, this.eyesMat, this.postMat]) {
      if (enabled === ('SUN_METER' in material.defines)) continue;
      if (enabled) material.defines.SUN_METER = 1;
      else delete material.defines.SUN_METER;
      material.needsUpdate = true;
    }
  }

  /** `exposure`: how far the eyes have opened; `inside`: 1 under a roof */
  setEyes(exposure: number, inside: number, adapt = 0) {
    const day = THREE.MathUtils.smoothstep(adapt, 0.76, 0.97);
    this.postMat.uniforms.uAdapt.value = adapt;
    const most = THREE.MathUtils.lerp(WIDEST[0], WIDEST[1], day);
    this.eyesSampleMat.uniforms.uMost.value = this.eyesMat.uniforms.uMost.value = most;
    // sunlit walls came out a quarter of a stop brighter than on photographs
    this.postMat.uniforms.uExposure.value = exposure * THREE.MathUtils.lerp(1, 0.86, day);
    this.postMat.uniforms.uInside.value = inside;
    this.smoothMat.uniforms.uClean.value = inside > 0.5;
  }

  /** Fits the picture to a page of this size in CSS pixels on a screen of `density` pixels each. */
  resize(width: number, height: number, density: number, thrift = 0) {
    const [cw, ch] = [Math.max(1, width), Math.max(1, height)];
    // fine screens get their own pixels, coarse ones several samples for each
    const coarse = density < 1.5;
    /** `thrift` 0..3: fewer pixels for slow devices */
    const less = coarse ? [1, 1, 0.8, 0.66][thrift] : [1, 0.75, 0.6, 0.5][thrift];
    const ratio = coarse ? less : less * Math.min(density, 2, Math.max(1, Math.sqrt(MOST / (cw * ch))));
    const samples = coarse && !thrift && cw * ch * 4 < MOST * 1.4 ? 2 : 1;
    const [w, h] = [Math.max(1, Math.round(cw * ratio)), Math.max(1, Math.round(ch * ratio))];
    Object.assign(this.grid, { w, h, samples, ratio });
    this.renderer.setPixelRatio(1);
    // Resolve the cheaper scene at its own resolution before enlargement.
    // Native screens and supersampling keep the direct path to the canvas.
    const output = ratio / less;
    const dw = Math.round(cw * output), dh = Math.round(ch * output);
    this.renderer.setSize(dw, dh, false);
    this.display?.dispose();
    this.display = dw > w || dh > h ? new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }) : undefined;
    this.enlargeMat.uniforms.tImage.value = this.display?.texture ?? null;

    this.sceneTarget?.dispose();
    this.pictureTarget?.dispose();
    const depthTexture = new THREE.DepthTexture(w * samples, h * samples);
    // the stencil is for the tint of a chosen building
    depthTexture.format = THREE.DepthStencilFormat;
    depthTexture.type = THREE.UnsignedInt248Type;
    depthTexture.minFilter = depthTexture.magFilter = THREE.NearestFilter;
    const plain = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: false } as const;
    this.sceneTarget = new THREE.WebGLRenderTarget(w * samples, h * samples, { ...plain, stencilBuffer: true, count: 2, type: THREE.HalfFloatType, depthTexture });
    this.sceneTarget.textures[1].type = THREE.UnsignedByteType;
    this.pictureTarget = new THREE.WebGLRenderTarget(w, h, { ...plain, depthBuffer: false });

    const u = this.postMat.uniforms;
    u.tColor.value = this.sceneTarget.textures[0];
    u.tNormal.value = this.smoothMat.uniforms.tNormal.value = this.sceneTarget.textures[1];
    u.tDepth.value = this.probeMat.uniforms.tDepth.value = this.smoothMat.uniforms.tDepth.value = depthTexture;
    this.smoothMat.uniforms.uSamples.value = samples;
    this.eyesSampleMat.uniforms.tDepth.value = depthTexture;
    this.eyesSampleMat.uniforms.tColor.value = this.sceneTarget.textures[0];
    u.uResolution.value.set(w, h);
    u.uSamples.value = samples;
    u.uRatio.value = ratio;
    this.outside.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    this.gatherMat.uniforms.tPicture.value = this.smoothMat.uniforms.tPicture.value = this.pictureTarget.texture;
    this.smoothMat.uniforms.uTexel.value.set(1 / w, 1 / h);
    this.nooks.resize(this.sceneTarget, w, h, samples);
    this.drawn = false;
  }

  /** asks for the shader programs of the scene and of the passes over it */
  prepare(scene: THREE.Scene, camera: THREE.Camera, part: THREE.Object3D = scene) {
    request(this.renderer, scene, camera, this.sceneTarget, true, part);
    if (part !== scene) return;
    for (const [mat, target] of [[this.postMat, this.pictureTarget], [this.smoothMat, null], ...this.nooks.passes] as const) {
      this.quad.material = mat;
      request(this.renderer, this.postScene, this.postCamera, target);
    }
  }

  /** Picking and the walking camera do not render the opening map. */
  prepareControls(): void {
    for (const [mat, target] of [[this.probeMat, this.probe], [this.eyesSampleMat, this.eyesWork], [this.eyesMat, this.eyes], [this.gatherMat, this.outside]] as const) {
      this.quad.material = mat;
      request(this.renderer, this.postScene, this.postCamera, target);
    }
  }

  /** Depth (0..1) of most of what was last drawn within `reach` CSS pixels of a place (-1..1); null for the background. Waits for the graphics card. */
  depthAt(x: number, y: number, reach = 6): number | null {
    const { w, h, samples, ratio } = this.grid;
    const u = this.probeMat.uniforms;
    u.uAt.value.set(((x + 1) / 2) * w * samples, ((y + 1) / 2) * h * samples);
    u.uStep.value = (reach / 3) * ratio * samples;
    this.quad.material = this.probeMat;
    this.renderer.setRenderTarget(this.probe);
    this.renderer.render(this.postScene, this.postCamera);
    const px = new Uint8Array(PROBE * PROBE * 4);
    this.renderer.readRenderTargetPixels(this.probe, 0, 0, PROBE, PROBE, px);
    this.renderer.setRenderTarget(null);
    const depths = Array.from({ length: PROBE * PROBE }, (_, i) => (px[i * 4] * 65536 + px[i * 4 + 1] * 256 + px[i * 4 + 2]) / 16777215)
      .filter((d) => d > 0 && d < 0.9999)
      .sort((a, b) => a - b);
    return depths.length > (PROBE * PROBE) / 3 ? depths[depths.length >> 1] : null;
  }

  /** Lets the eyes get used to what was drawn last. */
  adapt(dt: number): void {
    if (!this.drawn) return;
    // In daylight let a passing pedestrian move the meter only slowly.
    const rate = THREE.MathUtils.lerp(2.2, 1.25, THREE.MathUtils.smoothstep(this.postMat.uniforms.uAdapt.value, 0.76, 0.97));
    this.eyesMat.blendAlpha = this.opened ? 1 - Math.exp(-dt * rate) : 1;
    this.opened = true;
    const clears = this.renderer.autoClear;
    this.renderer.autoClear = false;
    this.quad.material = this.eyesSampleMat;
    this.renderer.setRenderTarget(this.eyesWork);
    this.renderer.render(this.postScene, this.postCamera);
    this.quad.material = this.eyesMat;
    this.renderer.setRenderTarget(this.eyes);
    this.renderer.render(this.postScene, this.postCamera);
    this.renderer.autoClear = clears;
    this.renderer.setRenderTarget(null);
  }

  /** `draw` paints the scene into the target it gets */
  render(draw: (target: THREE.WebGLRenderTarget) => void, horizon?: import('../render/horizon').Horizon | null) {
    draw(this.sceneTarget);
    this.drawn = true;

    if (this.postMat.uniforms.uInside.value < 0.5)
      this.nooks.draw((mat, target) => {
        this.quad.material = mat;
        this.renderer.setRenderTarget(target);
        this.renderer.render(this.postScene, this.postCamera);
      });

    const u = this.postMat.uniforms;
    if (u.uInside.value >= 1 || (horizon && !seesOutside(u.uEye.value, u.uClip.value, horizon))) u.uOutside.value = false;
    this.quad.material = this.postMat;
    this.renderer.setRenderTarget(this.pictureTarget);
    this.renderer.render(this.postScene, this.postCamera);

    const blur = this.smoothMat.uniforms;
    const street = u.uOutside.value && u.uFoot.value > 0;
    blur.uMapEdge.value = !street;
    if (street) {
      this.quad.material = this.gatherMat;
      this.renderer.setRenderTarget(this.outside);
      this.renderer.render(this.postScene, this.postCamera);
      blur.uRadius.value = 7 * this.grid.ratio;
    } else if (u.uOutside.value) {
      blur.uRadius.value = THREE.MathUtils.clamp(2 / u.uMetres.value, 2 * this.grid.ratio, 5 * this.grid.ratio);
    }
    blur.tOutside.value = street ? this.outside.texture : null;
    this.quad.material = this.smoothMat;
    this.renderer.setRenderTarget(this.display ?? null);
    this.renderer.render(this.postScene, this.postCamera);
    if (this.display) {
      this.quad.material = this.enlargeMat;
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.postScene, this.postCamera);
    }
  }
}

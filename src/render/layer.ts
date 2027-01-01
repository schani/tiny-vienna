import { opticalDepth } from './extinction';
import * as THREE from 'three';
import { drift } from './breeze';
import { SKY_NOISE } from './shading';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const TILES = [8, 64, 512];

/**
 * A finished picture of everything that stands still: colour, normals, share of sunlight and depth, somewhat larger than the screen.
 * All sight lines are parallel, so panning only slides it and zooming only scales it; when the view turns, each sight line is
 * followed down through its depths until a new one is ready.
 */
export class Layer {
  readonly target: THREE.WebGLRenderTarget;
  readonly camera = new THREE.OrthographicCamera();
  /** simplified shapes */
  far = false;
  /** only a sketch from the simplified shapes, until the real picture is painted */
  draft = false;
  /** what is finished so far: at first what was in view, then the margin as well */
  painted: Rect | null = null;
  /** drawn live while this picture is shown */
  loose: THREE.Mesh[] = [];
  /** least and greatest depth in tiles of 8, 64 and 512 pixels, in metres from about the middle */
  readonly ranges: THREE.WebGLRenderTarget[];
  /** the `painted` they were taken of */
  ranged: Rect | null = null;

  constructor(readonly w: number, readonly h: number, r11 = false) {
    const depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    depthTexture.minFilter = depthTexture.magFilter = THREE.NearestFilter;
    this.target = new THREE.WebGLRenderTarget(w, h, { count: 3, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, stencilBuffer: false, depthTexture });
    if (r11) {
      this.target.textures[0].format = THREE.RGBFormat;
      this.target.textures[0].internalFormat = 'R11F_G11F_B10F';
    }
    this.target.textures[1].type = this.target.textures[2].type = THREE.UnsignedByteType;
    this.ranges = TILES.map((t) => new THREE.WebGLRenderTarget(Math.ceil(w / t), Math.ceil(h / t), { format: THREE.RGFormat, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }));
  }

  dispose() {
    this.target.depthTexture!.dispose();
    this.target.dispose();
    for (const t of this.ranges) t.dispose();
  }
}

/** Where a pixel of one picture lies in another: rows for x, y, the depth to add and the depth there. */
export interface Warp {
  x: THREE.Vector3;
  y: THREE.Vector3;
  z: THREE.Vector3;
  d: THREE.Vector3;
  /** how x, y, depth and the added depth change along the sight line from the ground to the height `TOP` */
  lift: THREE.Vector4;
}
export const newWarp = (): Warp => ({ x: new THREE.Vector3(), y: new THREE.Vector3(), z: new THREE.Vector3(), d: new THREE.Vector3(), lift: new THREE.Vector4() });

/** metres from the lowest ground in view to the tip of the cathedral */
const TOP = 172;
/** most steps along a sight line */
const STEPS = 180;
/** things are taken to be this deep: 22 m */
const THICK = (22 / 4000).toFixed(5);

const near = new THREE.Vector3();
const far = new THREE.Vector3();
const at = new THREE.Vector3();
/** For the ground at height `y`. */
export function warpTo(from: THREE.Camera, w: number, h: number, to: Layer, y: number, out: Warp): Warp {
  const pts = [[0, 0, y], [w, 0, y], [0, h, y], [0, 0, y + TOP]].map(([px, py, height]) => {
    near.set((px / w) * 2 - 1, (py / h) * 2 - 1, -1).unproject(from);
    far.set((px / w) * 2 - 1, (py / h) * 2 - 1, 1).unproject(from);
    const t = (height - near.y) / (far.y - near.y);
    at.lerpVectors(near, far, t).project(to.camera);
    return [((at.x + 1) / 2) * to.w, ((at.y + 1) / 2) * to.h, t - (at.z + 1) / 2, (at.z + 1) / 2];
  });
  out.lift.fromArray([0, 1, 3, 2].map((i) => pts[3][i] - pts[0][i]));
  [out.x, out.y, out.z, out.d].forEach((row, i) => row.set((pts[1][i] - pts[0][i]) / w, (pts[2][i] - pts[0][i]) / h, pts[0][i]));
  if (Math.abs(out.x.x - 1) < 1e-6 && Math.abs(out.y.y - 1) < 1e-6 && Math.abs(out.x.y) < 1e-6 && Math.abs(out.y.x) < 1e-6) {
    out.x.set(1, 0, Math.round(out.x.z));
    out.y.set(0, 1, Math.round(out.y.z));
    out.z.set(0, 0, out.z.z);
  }
  return out;
}

const vertexShader = 'void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
const over = { depthFunc: THREE.AlwaysDepth, toneMapped: false, glslVersion: THREE.GLSL3 } as const;

/**
 * Real edges are rounded by plaster, paint and wear, and the light turns around them over some centimetres.
 * Near an edge the light of both sides is mixed, but not their colours: lead does not run into tiles; where nothing lies behind it, the surface turns away from the viewer.
 */
const ROUND = /* glsl */ `
uniform vec3 uSunward;
uniform float uRound;
/** world to the view of the picture */
uniform mat3 uLook;
vec3 viewNormal( vec4 n ) { return normalize( n.rgb * 2.0 - 1.0 ); }
/** light on a surface, but for a factor: that of the sky, and what the sun adds to it */
vec3 lightOn( vec3 n, vec3 up, vec3 part ) { return ( 0.62 + 0.38 * dot( n, up ) ) / ( 1.0 - min( part, vec3( 0.9 ) ) ); }
/** q: place in the picture, w: in the world */
void rounded( vec2 q, vec3 w ) {
  // worn more in some places than in others, and always in the same ones
  vec2 m = vec2( w.x + 0.62 * w.z, w.y + 0.45 * w.z - 0.3 * w.x );
  float radius = uRound * ( 0.45 + 0.75 * gNoise( m * 2.1 ) + 0.55 * gNoise( m * 8.3 + 5.0 ) );
  float reach = min( radius / uMetres0, 18.0 );
  if ( reach < 1.0 ) return;
  ivec2 at = ivec2( q ), last = ivec2( uSize0 ) - 1;
  float d0 = texelFetch( uDepth0, at, 0 ).r;
  vec3 n0 = viewNormal( texelFetch( uNormal0, at, 0 ) );
  // how the depth changes along the surface, per metre
  vec2 slope = n0.xy / max( n0.z, 0.12 );
  vec3 up = uLook * vec3( 0.0, 1.0, 0.0 ), light = lightOn( n0, up, texelFetch( uSun0, at, 0 ).rgb );
  vec3 own = texelFetch( uColor0, at, 0 ).rgb, paint = own / light, like = vec3( 0.0 ), other = vec3( 0.0 ), turn = n0;
  float mine = 1.0, both = 1.0, count = 0.0;
  vec2 open = vec2( 0.0 );
  bool edge = false;
  for ( int k = 0; k < 26; k ++ ) {
    if ( k == 8 && ! edge ) return;
    // first a ring that finds edges, then the disc within
    float r = k < 8 ? 1.0 : sqrt( ( float( k ) - 7.5 ) / 18.0 ) * 0.95, a = k < 8 ? float( k ) * 0.7854 : float( k ) * 2.39996;
    vec2 o = r * reach * vec2( cos( a ), sin( a ) );
    ivec2 i = clamp( ivec2( q + o ), ivec2( 0 ), last );
    float d = texelFetch( uDepth0, i, 0 ).r;
    vec3 n = viewNormal( texelFetch( uNormal0, i, 0 ) );
    float off = ( d - d0 ) * 4000.0 - dot( slope, o ) * uMetres0;
    bool flush = dot( n, n0 ) > 0.965 && abs( off ) < 0.6 * radius;
    if ( ! flush ) edge = true;
    if ( abs( off ) < 3.0 * radius ) {
      vec3 c = texelFetch( uColor0, i, 0 ).rgb;
      turn += n;
      both += 1.0;
      if ( flush ) {
        own += c;
        mine += 1.0;
      } else {
        vec3 l = lightOn( n, up, texelFetch( uSun0, i, 0 ).rgb ), gap = abs( c / l - paint );
        float strange = smoothstep( 0.12, 0.4, ( gap.r + gap.g + gap.b ) / max( paint.r + paint.g + paint.b, 1e-3 ) );
        like += c * ( 1.0 - strange );
        other += l / light * strange;
      }
    } else if ( off > 0.0 ) open += o / reach;
    count += 1.0;
  }
  vec3 mean = max( own / mine, vec3( 1e-4 ) );
  vec3 ratio = clamp( ( mine + like / mean + other ) / both, vec3( 0.35 ), vec3( 2.5 ) );
  float share = smoothstep( 1.0, 2.2, reach );
  color *= mix( vec3( 1.0 ), ratio, share );
  vec3 n1 = normalize( turn );
  vec2 away = open / count;
  if ( dot( away, away ) > 1e-4 ) {
    vec3 bent = normalize( n0 + vec3( away * 2.6, 0.0 ) );
    vec3 sun = uLook * uSunward;
    float s0 = dot( n0, sun ), direct = s0 > 0.04 ? clamp( max( dot( bent, sun ), 0.0 ) / s0, 0.2, 1.7 ) : 1.0;
    float around = ( 0.62 + 0.38 * dot( bent, up ) ) / ( 0.62 + 0.38 * dot( n0, up ) );
    color *= mix( vec3( 1.0 ), mix( vec3( around ), vec3( direct ), sunPart ), share );
  }
  // no crease is left for the ink
  normal.rgb = mix( normal.rgb, n1 * 0.5 + 0.5, share );
}
`;

const SURFACE = /* glsl */ `
/** depth of what a pixel shows; far away where nothing is painted */
float surface( highp sampler2D depths, sampler2D suns, ivec2 i ) {
  float a = texelFetch( suns, i, 0 ).a;
  // relief is not in the depths
  return a < 0.5 ? 2.5 : texelFetch( depths, i, 0 ).r + ( a > 0.96 ? 0.0 : ( 0.75 - a ) / 1000.0 );
}
`;

const read = (n: number) => /* glsl */ `
uniform sampler2D uColor${n}, uNormal${n}, uSun${n}, uRangeA${n}, uRangeB${n}, uRangeC${n};
uniform highp sampler2D uDepth${n};
uniform vec3 uX${n}, uY${n}, uZ${n}, uD${n};
uniform vec4 uLift${n};
uniform vec2 uSize${n};
/** metres per pixel */
uniform float uMetres${n};
/**
 * What a sight line meets first in the picture, as the height there (1: TOP, 0: the ground); q, d: where it reaches the ground.
 * It goes from pixel to pixel, and over whole tiles that lie altogether behind or in front of it.
 */
float meets${n}( vec2 q, float d ) {
  float len = length( uLift${n}.xy ), fall = - uLift${n}.z / len, total = len * 1.05;
  vec2 dir = - uLift${n}.xy / len;
  dir = mix( dir, vec2( 1e-5 ), lessThan( abs( dir ), vec2( 1e-5 ) ) );
  q += uLift${n}.xy;
  d += uLift${n}.z;
  // steep walls fall away by this much from one pixel to the next
  float steep = 16.0 * uMetres${n} / 4000.0;
  float s = 0.0, open = 1.0, gap = 0.0, since = - 1.0, wide = 0.0;
  int level = 3;
  for ( int k = 0; k < ${STEPS} && s < total; k ++ ) {
    vec2 at = q + dir * s;
    float tile = float( 1 << ( 3 * level ) );
    vec2 rim = ( ( floor( at / tile ) + step( 0.0, dir ) ) * tile - at ) / dir;
    float next = min( s + max( min( rim.x, rim.y ), 0.0 ) + 0.02, total );
    float from = d + fall * s, to = d + fall * next, ahead = min( from, to ), last = max( from, to );
    bool back = false;
    if ( all( greaterThanEqual( at, vec2( 0.0 ) ) ) && all( lessThan( at, uSize${n} ) ) ) {
      if ( level > 0 ) {
        ivec2 i = ivec2( at / tile );
        vec2 range = ( ( level == 1 ? texelFetch( uRangeA${n}, i, 0 ) : level == 2 ? texelFetch( uRangeB${n}, i, 0 ) : texelFetch( uRangeC${n}, i, 0 ) ).rg + 2220.0 ) / 4000.0;
        back = ahead > range.y;
        // edges are found to the pixel
        if ( back ? since < 0.0 : last >= range.x ) {
          level --;
          continue;
        }
      } else {
        float there = surface( uDepth${n}, uSun${n}, ivec2( at ) );
        back = last > there;
        if ( back && from - there < steep ) return 1.0 - mix( s, next, clamp( ( there - from ) / max( to - from, 1e-9 ), 0.0, 1.0 ) ) / len;
        if ( back && since < 0.0 ) {
          // it passes behind the edge of something
          since = s;
          gap = from - there;
          vec2 before = at - dir * 0.05;
          open = s > 0.0 && all( greaterThanEqual( before, vec2( 0.0 ) ) ) && all( lessThan( before, uSize${n} ) ) ? surface( uDepth${n}, uSun${n}, ivec2( before ) ) - from : 1.0;
          // which may be a pole or a tower with more to see behind it
          wide = clamp( ( gap < THICK ? 1.2 : 14.0 ) / uMetres${n}, 4.0, 1500.0 );
        }
      }
    }
    if ( ! back ) since = - 1.0;
    // the unseen side of that thing, or what goes on further back
    else if ( next - since > wide ) break;
    s = next;
    level = min( level + 1, 3 );
  }
  // not from the very rim, which is that of a gutter or a shadow as often as not
  return since >= 0.0 ? 1.0 - ( open < gap || gap > 2.0 / 4000.0 ? max( since - 5.0, 0.0 ) : since + 2.0 ) / len : 0.0;
}
bool layer${n}( vec3 p ) {
  vec2 q = vec2( dot( uX${n}, p ), dot( uY${n}, p ) );
  float up = 0.0;
  bool turned = dot( uLift${n}.xy, uLift${n}.xy ) > 1.0;
  if ( turned ) {
    up = meets${n}( q, dot( uD${n}, p ) );
    q += uLift${n}.xy * up;
  }
  bool soft = abs( uX${n}.x - 1.0 ) + abs( uX${n}.y ) > 1e-4;
  if ( any( lessThan( q, vec2( 0.0 ) ) ) || any( greaterThanEqual( q, uSize${n} ) ) ) return false;
  spot = q;
  ivec2 i = ivec2( q );
  depth = texelFetch( uDepth${n}, i, 0 ).r;
  color = texelFetch( uColor${n}, i, 0 ).rgb;
  normal = texelFetch( uNormal${n}, i, 0 );
  vec4 s = texelFetch( uSun${n}, i, 0 );
  // not painted yet
  if ( s.a < 0.5 ) return false;
  sunPart = s.rgb;
  relief = s.a;
  if ( soft ) {
    // stretched or turned: blend the four nearest pixels
    vec2 f = q - 0.5, low = floor( f );
    f -= low;
    vec4 sum = vec4( 0.0 ), bend = vec4( 0.0 );
    float all = 0.0;
    for ( int k = 0; k < 4; k ++ ) {
      ivec2 o = ivec2( k & 1, k >> 1 );
      ivec2 j = clamp( ivec2( low ) + o, ivec2( 0 ), ivec2( uSize${n} ) - 1 );
      vec2 m = mix( 1.0 - f, f, vec2( o ) );
      float d = texelFetch( uDepth${n}, j, 0 ).r;
      float part = texelFetch( uSun${n}, j, 0 ).a < 0.5 || ( d < 0.99999 ) != ( depth < 0.99999 ) ? 0.0 : m.x * m.y;
      sum += vec4( texelFetch( uColor${n}, j, 0 ).rgb, d ) * part;
      bend += texelFetch( uNormal${n}, j, 0 ) * part;
      all += part;
    }
    if ( all > 0.0 ) {
      color = sum.rgb / all;
      depth = sum.a / all;
      normal = bend / all;
    }
  }
  if ( depth < 0.99999 ) {
    if ( turned ) depth = dot( uD${n}, p ) + ( uLift${n}.z + uLift${n}.w ) * up;
    depth += dot( uZ${n}, p );
  }
  return true;
}`;
const layerUniforms = (n: number) => ({
  [`uColor${n}`]: { value: null as THREE.Texture | null },
  [`uNormal${n}`]: { value: null as THREE.Texture | null },
  [`uSun${n}`]: { value: null as THREE.Texture | null },
  [`uDepth${n}`]: { value: null as THREE.Texture | null },
  [`uX${n}`]: { value: new THREE.Vector3() },
  [`uY${n}`]: { value: new THREE.Vector3() },
  [`uZ${n}`]: { value: new THREE.Vector3() },
  [`uD${n}`]: { value: new THREE.Vector3() },
  [`uLift${n}`]: { value: new THREE.Vector4() },
  [`uSize${n}`]: { value: new THREE.Vector2() },
  [`uMetres${n}`]: { value: 1 },
  ...Object.fromEntries([...'ABC'].map((k) => [`uRange${k}${n}`, { value: null as THREE.Texture | null }])),
});

/** Lays the still pictures under the moving things, with what changes all the time: clouds, haze and the shadows of what moves. */
export const underlay = () =>
  new THREE.ShaderMaterial({
    ...over,
    uniforms: {
      ...layerUniforms(0),
      ...layerUniforms(1),
      uBack: { value: new THREE.Color() },
      uFogColor: { value: new THREE.Color() },
      uFogDensity: { value: 0 },
      gHaze: { value: 0 },
      gDrift: drift,
      gTime: { value: 0 },
      gClouds: { value: 0 },
      gVeil: { value: new THREE.Vector4(1, 0, 0, 0) },
      /** screen to world */
      uWorld: { value: new THREE.Matrix4() },
      uView: { value: new THREE.Matrix4() },
      uShade: { value: null as THREE.Texture | null },
      uShadeMatrix: { value: new THREE.Matrix4() },
      uShadeBias: { value: new THREE.Vector2() },
      uPixels: { value: new THREE.Vector2() },
      uSunward: { value: new THREE.Vector3() },
      /** usual radius of an edge in metres; 0 where it would be less than a pixel */
      uRound: { value: 0 },
      uLook: { value: new THREE.Matrix3() },
    },
    vertexShader,
    fragmentShader: /* glsl */ `
layout( location = 0 ) out highp vec4 outColor;
layout( location = 1 ) out highp vec4 outNormal;
#include <packing>
uniform vec3 uBack, uFogColor;
uniform vec4 gVeil;
uniform float uFogDensity, gHaze, gTime, gClouds;
uniform mat4 uWorld, uView, uShadeMatrix;
uniform sampler2D uShade;
uniform vec2 uShadeBias, uPixels;
float depth, relief;
vec2 spot;
vec3 color, sunPart;
vec4 normal;
${SKY_NOISE}
#define THICK ${THICK}
${SURFACE}
${read(0)}
${ROUND}
${read(1)}
float lit( vec2 uv, float d ) { return step( d, texture( uShade, uv ).r ); }
float shade( vec3 w ) {
  vec3 s = ( uShadeMatrix * vec4( w + normalize( normal.rgb * 2.0 - 1.0 ) * mat3( uView ) * uShadeBias.y, 1.0 ) ).xyz;
  if ( any( lessThan( s, vec3( 0.0 ) ) ) || any( greaterThan( s, vec3( 1.0 ) ) ) ) return 1.0;
  s.z += uShadeBias.x;
  vec2 size = vec2( textureSize( uShade, 0 ) );
  vec2 p = s.xy * size - 0.5, f = fract( p );
  vec2 a = ( floor( p ) + 0.5 ) / size, e = 1.0 / size;
  return mix( mix( lit( a, s.z ), lit( a + vec2( e.x, 0.0 ), s.z ), f.x ), mix( lit( a + vec2( 0.0, e.y ), s.z ), lit( a + e, s.z ), f.x ), f.y );
}
void main() {
  vec3 p = vec3( gl_FragCoord.xy, 1.0 );
  bool fine = layer0( p );
  if ( ! fine && ! layer1( p ) ) depth = 1.0;
  if ( depth >= 0.99999 ) {
    outColor = vec4( uBack, 1.0 );
    outNormal = vec4( 0.5, 0.5, 1.0, 1.0 );
    gl_FragDepth = 1.0;
    return;
  }
  vec3 w = ( uWorld * vec4( vec3( gl_FragCoord.xy / uPixels, depth ) * 2.0 - 1.0, 1.0 ) ).xyz;
  if ( fine ) {
    if ( uRound > 0.0 ) rounded( spot, w );
    // the picture's own view may be an older one
    normal.rgb = mat3( uView ) * ( ( normal.rgb * 2.0 - 1.0 ) * uLook ) * 0.5 + 0.5;
  }
  float straight = ( sunPart.r + sunPart.g + sunPart.b ) / 3.0;
  if ( straight > 0.0 ) {
    float left = gCloud( w.xz ) * shade( w );
    color *= 1.0 - sunPart * ( 1.0 - left );
    straight *= left / max( 1.0 - straight * ( 1.0 - left ), 1e-3 );
  }
  float away = depth * 4000.0 - 1500.0;
  float fog = 1.0 - exp( - ${opticalDepth('uFogDensity', 'away')} );
  fog = max( fog, gHaze * smoothstep( - 350.0, 900.0, away - 720.0 ) );
  outColor = vec4( mix( color, uFogColor, fog ), 1.0 - ( 1.0 - straight ) * ( 1.0 - fog ) );
  outNormal = normal;
  gl_FragDepth = depth;
}`,
  });

export function setLayer(mat: THREE.ShaderMaterial, n: number, l: Layer | null, warp: Warp): void {
  const u = mat.uniforms;
  u[`uSize${n}`].value.set(l?.w ?? 0, l?.h ?? 0);
  if (!l) return;
  [u[`uColor${n}`].value, u[`uNormal${n}`].value, u[`uSun${n}`].value] = l.target.textures;
  u[`uDepth${n}`].value = l.target.depthTexture;
  l.ranges.forEach((t, i) => (u[`uRange${'ABC'[i]}${n}`].value = t.texture));
  u[`uMetres${n}`].value = 2 / l.camera.projectionMatrix.elements[0] / l.w;
  u[`uX${n}`].value.copy(warp.x);
  u[`uY${n}`].value.copy(warp.y);
  u[`uZ${n}`].value.copy(warp.z);
  u[`uD${n}`].value.copy(warp.d);
  u[`uLift${n}`].value.copy(warp.lift);
}

/** Takes over what a new picture shares with the last one. */
export const shifted = () =>
  new THREE.ShaderMaterial({
    ...over,
    uniforms: layerUniforms(0),
    vertexShader,
    fragmentShader: /* glsl */ `
layout( location = 0 ) out highp vec4 outColor;
layout( location = 1 ) out highp vec4 outNormal;
layout( location = 2 ) out highp vec4 outSun;
float depth, relief;
vec2 spot;
vec3 color, sunPart;
vec4 normal;
#define THICK ${THICK}
${SURFACE}
${read(0)}
void main() {
  if ( ! layer0( vec3( gl_FragCoord.xy, 1.0 ) ) ) discard;
  outColor = vec4( color, 1.0 );
  outNormal = normal;
  outSun = vec4( sunPart, relief );
  gl_FragDepth = min( depth, 1.0 );
}`,
  });

/** Marks the empty rest of a part as painted: there is only sky. */
export const blank = () =>
  new THREE.ShaderMaterial({
    ...over,
    depthFunc: THREE.EqualDepth,
    depthWrite: false,
    uniforms: { uBack: { value: new THREE.Color() } },
    vertexShader: 'void main() { gl_Position = vec4( position.xy, 1.0, 1.0 ); }',
    fragmentShader: /* glsl */ `
layout( location = 0 ) out highp vec4 outColor;
layout( location = 1 ) out highp vec4 outNormal;
layout( location = 2 ) out highp vec4 outSun;
uniform vec3 uBack;
void main() {
  outColor = vec4( uBack, 1.0 );
  outNormal = vec4( 0.5, 0.5, 1.0, 1.0 );
  outSun = vec4( 0.0, 0.0, 0.0, 1.0 );
}`,
  });

/** Takes the least and greatest depths of tiles, from the picture or from the next smaller tiles. */
export const ranging = (first: boolean) =>
  new THREE.ShaderMaterial({
    ...over,
    depthTest: false,
    depthWrite: false,
    uniforms: { uFrom: { value: null as THREE.Texture | null }, uSun: { value: null as THREE.Texture | null } },
    vertexShader,
    fragmentShader: /* glsl */ `
layout( location = 0 ) out highp vec4 outRange;
uniform highp sampler2D uFrom;
uniform sampler2D uSun;
${SURFACE}
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy ) * 8, last = textureSize( uFrom, 0 ) - 1;
  vec2 range = vec2( 1e4, - 1e4 );
  for ( int y = 0; y < 8; y ++ ) for ( int x = 0; x < 8; x ++ ) {
    ivec2 i = min( at + ivec2( x, y ), last );
    // the slack covers what half floats lose
    vec2 r = ${first ? 'vec2( - 0.3, 0.3 ) + surface( uFrom, uSun, i ) * 4000.0 - 2220.0' : 'texelFetch( uFrom, i, 0 ).rg'};
    range = vec2( min( range.x, r.x ), max( range.y, r.y ) );
  }
  outRange = vec4( range, 0.0, 1.0 );
}`,
  });

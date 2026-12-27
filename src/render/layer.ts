import * as THREE from 'three';
import { SKY_NOISE } from './shading';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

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
  /** what is finished so far: at first what was in view, then the margin as well */
  painted: Rect | null = null;
  /** drawn live while this picture is shown */
  loose: THREE.Mesh[] = [];

  constructor(readonly w: number, readonly h: number) {
    const depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    depthTexture.minFilter = depthTexture.magFilter = THREE.NearestFilter;
    this.target = new THREE.WebGLRenderTarget(w, h, { count: 3, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, stencilBuffer: false, depthTexture });
    this.target.textures[1].type = this.target.textures[2].type = THREE.UnsignedByteType;
  }

  dispose() {
    this.target.depthTexture!.dispose();
    this.target.dispose();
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
const STEPS = 64;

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
 * Nothing old has a straight edge: how far a point of the picture is out of place, by where it lies across the view, in metres.
 * The picture carries it along, so panning, zooming and turning do not make it swim.
 */
const WAVER = /* glsl */ `
vec2 waver( vec2 m ) {
  vec2 slow = m + 0.9 * sin( m.yx * 0.71 + vec2( 0.4, 2.1 ) );
  vec2 mid = m + 0.23 * sin( m.yx * 2.9 + vec2( 1.3, 0.2 ) );
  return 0.026 * sin( slow.yx * vec2( 1.33, 1.51 ) + slow * vec2( 0.52, - 0.44 ) )
    + 0.006 * sin( mid.yx * vec2( 4.7, 4.1 ) - mid * vec2( 1.7, - 2.2 ) + vec2( 2.0, 0.7 ) )
    + 0.0025 * sin( m.yx * vec2( 15.1, 13.7 ) + 1.4 * sin( m * 7.3 ) );
}
`;

const read = (n: number, wavers = true) => /* glsl */ `
#define THICK ${(22 / 4000).toFixed(5)}
uniform sampler2D uColor${n}, uNormal${n}, uSun${n};
uniform highp sampler2D uDepth${n};
uniform vec3 uX${n}, uY${n}, uZ${n}, uD${n};
uniform vec4 uLift${n};
uniform vec2 uSize${n};
${wavers ? `uniform vec4 uPlane${n};` : ''}
/** how far a point is behind what the picture shows */
float behind${n}( vec2 q, float d ) {
  if ( any( lessThan( q, vec2( 0.0 ) ) ) || any( greaterThanEqual( q, uSize${n} ) ) ) return - 1.0;
  ivec2 i = ivec2( q );
  return texelFetch( uSun${n}, i, 0 ).a < 0.5 ? - 1.0 : d - texelFetch( uDepth${n}, i, 0 ).r;
}
bool layer${n}( vec3 p ) {
  vec2 q = vec2( dot( uX${n}, p ), dot( uY${n}, p ) );
  float up = 0.0;
  int steps = min( ${STEPS}, int( length( uLift${n}.xy ) * 1.2 ) );
  if ( steps > 1 ) {
    // the view has turned: what does the sight line meet first?
    float d = dot( uD${n}, p ), size = 1.05 / float( steps );
    float gap = - 1.0, hidden = - 1.0;
    for ( int k = 0; k <= steps; k ++ ) {
      up = 1.0 - float( k ) * size;
      gap = behind${n}( q + uLift${n}.xy * up, d + uLift${n}.z * up );
      if ( gap > 0.0 && gap < THICK ) break;
      // behind a tower there may be more to see
      if ( gap > 0.0 && hidden < 0.0 ) hidden = up;
    }
    if ( gap <= 0.0 || gap >= THICK ) up = max( hidden, 0.0 );
    for ( int k = 0; k < 4; k ++ ) {
      size *= 0.5;
      if ( behind${n}( q + uLift${n}.xy * ( up + size ), d + uLift${n}.z * ( up + size ) ) > 0.0 ) up += size;
    }
    q += uLift${n}.xy * up;
  }
  bool soft = abs( uX${n}.x - 1.0 ) + abs( uX${n}.y ) > 1e-4;
  ${wavers ? `if ( uPlane${n}.w > 0.0 ) {
    vec2 to = q + waver( uPlane${n}.xy + q * uPlane${n}.z ) * uPlane${n}.w;
    ivec2 i = ivec2( to );
    // not at the rim of what is painted
    if ( all( greaterThanEqual( to, vec2( 0.0 ) ) ) && all( lessThan( to, uSize${n} ) ) && texelFetch( uSun${n}, i, 0 ).a > 0.5 ) {
      q = to;
      soft = true;
    }
  }` : ''}
  if ( any( lessThan( q, vec2( 0.0 ) ) ) || any( greaterThanEqual( q, uSize${n} ) ) ) return false;
  ivec2 i = ivec2( q );
  depth = texelFetch( uDepth${n}, i, 0 ).r;
  color = texelFetch( uColor${n}, i, 0 ).rgb;
  normal = texelFetch( uNormal${n}, i, 0 );
  vec4 s = texelFetch( uSun${n}, i, 0 );
  // not painted yet
  if ( s.a < 0.5 ) return false;
  sunPart = s.rgb;
  if ( soft ) {
    // stretched, turned or out of true: blend the four nearest pixels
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
    if ( steps > 1 ) depth = dot( uD${n}, p ) + ( uLift${n}.z + uLift${n}.w ) * up;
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
  /** where the picture's corner lies across the view, metres per pixel, pixels per metre that things are out of place */
  [`uPlane${n}`]: { value: new THREE.Vector4() },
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
      gTime: { value: 0 },
      gClouds: { value: 0 },
      /** screen to world */
      uWorld: { value: new THREE.Matrix4() },
      uView: { value: new THREE.Matrix4() },
      uShade: { value: null as THREE.Texture | null },
      uShadeMatrix: { value: new THREE.Matrix4() },
      uShadeBias: { value: new THREE.Vector2() },
      uPixels: { value: new THREE.Vector2() },
    },
    vertexShader,
    fragmentShader: /* glsl */ `
layout( location = 0 ) out highp vec4 outColor;
layout( location = 1 ) out highp vec4 outNormal;
#include <packing>
uniform vec3 uBack, uFogColor;
uniform float uFogDensity, gHaze, gTime, gClouds;
uniform mat4 uWorld, uView, uShadeMatrix;
uniform sampler2D uShade;
uniform vec2 uShadeBias, uPixels;
float depth;
vec3 color, sunPart;
vec4 normal;
${SKY_NOISE}
${WAVER}
${read(0)}
${read(1)}
float lit( vec2 uv, float d ) { return step( d, unpackRGBAToDepth( texture( uShade, uv ) ) ); }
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
  if ( ! layer0( p ) && ! layer1( p ) ) depth = 1.0;
  if ( depth >= 0.99999 ) {
    outColor = vec4( uBack, 1.0 );
    outNormal = vec4( 0.5, 0.5, 1.0, 1.0 );
    gl_FragDepth = 1.0;
    return;
  }
  if ( sunPart.r + sunPart.g + sunPart.b > 0.0 ) {
    vec3 w = ( uWorld * vec4( vec3( gl_FragCoord.xy / uPixels, depth ) * 2.0 - 1.0, 1.0 ) ).xyz;
    color *= 1.0 - sunPart * ( 1.0 - gCloud( w.xz ) * shade( w ) );
  }
  float away = depth * 4000.0 - 1500.0;
  float fog = 1.0 - exp( - uFogDensity * uFogDensity * away * away );
  fog = max( fog, gHaze * smoothstep( - 350.0, 900.0, away - 720.0 ) );
  outColor = vec4( mix( color, uFogColor, fog ), 1.0 );
  outNormal = normal;
  gl_FragDepth = depth;
}`,
  });

const corner = new THREE.Vector3();
/** `zoom`: how close the view is */
export function setLayer(mat: THREE.ShaderMaterial, n: number, l: Layer | null, warp: Warp, zoom = 0): void {
  const u = mat.uniforms;
  u[`uSize${n}`].value.set(l?.w ?? 0, l?.h ?? 0);
  if (!l) return;
  [u[`uColor${n}`].value, u[`uNormal${n}`].value, u[`uSun${n}`].value] = l.target.textures;
  u[`uDepth${n}`].value = l.target.depthTexture;
  u[`uX${n}`].value.copy(warp.x);
  u[`uY${n}`].value.copy(warp.y);
  u[`uZ${n}`].value.copy(warp.z);
  u[`uD${n}`].value.copy(warp.d);
  u[`uLift${n}`].value.copy(warp.lift);
  // statues are drawn from closer up, and were made by better hands
  const e = l.camera.projectionMatrix.elements;
  const metres = 2 / e[0] / l.w;
  corner.set(0, 0, 0).applyMatrix4(l.camera.matrixWorldInverse);
  const crooked = l.far ? 0 : 1 - THREE.MathUtils.smoothstep(zoom, 90, 200);
  u[`uPlane${n}`].value.set((-1 - e[12]) / e[0] - corner.x, (-1 - e[13]) / e[5] - corner.y, metres, crooked / metres);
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
float depth;
vec3 color, sunPart;
vec4 normal;
${read(0, false)}
void main() {
  if ( ! layer0( vec3( gl_FragCoord.xy, 1.0 ) ) ) discard;
  outColor = vec4( color, 1.0 );
  outNormal = normal;
  outSun = vec4( sunPart, 1.0 );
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

import * as THREE from 'three';
import type { Piece } from '../geometry/dom/encode';
import { grainTexture } from './grain';
import { BOX, DEPTH_ONLY, FRAGMENT, GLASS_COLOR, VERTEX } from './naveShader';

/**
 * Draws the inside of the cathedral. Its light: what comes from the sky through the windows, what the lamps give and how often both
 * are thrown from wall to wall is baked into a grid; the sun shines through the coloured glass anew for every position; dust makes its
 * beams visible; what stands close together shades each other; the polished floor mirrors the room.
 */

/** light of the grid as it comes out of the file */
interface Field { light: Uint16Array; dir: Uint8Array }
export interface Baked { sky: Field; lamps: Field; /** one after the other for each direction of the sun */ suns: Uint8Array; towards: number[][] }

/** shapes are swapped at these distances, metres */
const NEAR = 15, MID = 42;
const SHADE = [3072, 2048] as const;

const HALF = `
in vec3 position;
out vec2 vAt;
void main() { vAt = position.xy * 0.5 + 0.5; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`;

/** how much of the room around each point stands in its light, from depths alone; packed with the depth to blur along surfaces only */
const AO = /* glsl */ `
precision highp float;
in vec2 vAt;
out vec4 outColor;
uniform highp sampler2D tDepth;
uniform mat4 uBack;
uniform vec2 uPixels, uLens;
uniform vec2 uReach;
float metres( vec2 at ) { float d = textureLod( tDepth, at, 0.0 ).r; return uReach.x * uReach.y / ( uReach.y - d * ( uReach.y - uReach.x ) ); }
vec3 spot( vec2 at ) { float z = metres( at ); return vec3( ( at * 2.0 - 1.0 ) * uLens, - 1.0 ) * z; }
void main() {
  vec3 p = spot( vAt );
  if ( - p.z > 900.0 ) { outColor = vec4( 1.0, 0.0, 0.0, 1.0 ); return; }
  vec2 e = 1.0 / uPixels;
  vec3 l = spot( vAt - vec2( e.x, 0.0 ) ), r = spot( vAt + vec2( e.x, 0.0 ) ), b = spot( vAt - vec2( 0.0, e.y ) ), t = spot( vAt + vec2( 0.0, e.y ) );
  vec3 dx = abs( l.z - p.z ) < abs( r.z - p.z ) ? p - l : r - p, dy = abs( b.z - p.z ) < abs( t.z - p.z ) ? p - b : t - p;
  vec3 n = normalize( cross( dx, dy ) ), v = normalize( - p );
  float noise = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  float other = fract( dot( gl_FragCoord.xy, vec2( 0.754877, 0.569840 ) ) );
  const float FAR = 1.5;
  // pixels that one and a half metres take
  float wide = min( FAR / ( - p.z * 2.0 * uLens.y ) * uPixels.y, uPixels.y * 0.22 );
  float open = 0.0;
  const int WAYS = 3, STEPS = 7;
  for ( int i = 0; i < WAYS; i ++ ) {
    float a = ( float( i ) + noise ) * 3.14159265 / float( WAYS );
    vec2 way = vec2( cos( a ), sin( a ) );
    vec3 d = vec3( way, 0.0 ), along = normalize( d - dot( d, v ) * v ), side = normalize( cross( along, v ) );
    vec3 flat_ = n - side * dot( n, side );
    float len = length( flat_ );
    float g = ( dot( flat_, along ) < 0.0 ? - 1.0 : 1.0 ) * acos( clamp( dot( flat_, v ) / max( len, 1e-4 ), - 1.0, 1.0 ) );
    vec2 best = vec2( cos( g - 1.5708 ), cos( g + 1.5708 ) ), least = best;
    for ( int s = 0; s < STEPS; s ++ ) {
      float u = ( float( s ) + other ) / float( STEPS );
      float o = max( 1.5, u * u * wide );
      for ( int k = 0; k < 2; k ++ ) {
        vec3 q = spot( vAt + ( k == 0 ? - 1.0 : 1.0 ) * way * o / uPixels ) - p;
        float dist = length( q ), c = dot( q / dist, v );
        c = mix( least[ k ], c, clamp( 1.6 - 1.6 * dist / FAR, 0.0, 1.0 ) );
        best[ k ] = max( best[ k ], c );
      }
    }
    float h0 = - acos( best.x ), h1 = acos( best.y );
    float sg = sin( g ), cg = cos( g );
    open += len * 0.25 * ( ( cg + 2.0 * h0 * sg - cos( 2.0 * h0 - g ) ) + ( cg + 2.0 * h1 * sg - cos( 2.0 * h1 - g ) ) );
  }
  outColor = vec4( clamp( open / float( WAYS ), 0.0, 1.0 ), clamp( - p.z / 120.0, 0.0, 1.0 ), 0.0, 1.0 );
}`;
const BLUR = /* glsl */ `
precision highp float;
in vec2 vAt;
out vec4 outColor;
uniform sampler2D tPicture;
uniform vec2 uWay;
void main() {
  vec4 m = textureLod( tPicture, vAt, 0.0 );
  vec3 sum = vec3( m.r, 0.0, 0.0 ); float w = 1.0;
  for ( int i = - 4; i <= 4; i ++ ) {
    if ( i == 0 ) continue;
    vec4 s = textureLod( tPicture, vAt + uWay * float( i ), 0.0 );
    float k = exp( - float( i * i ) / 9.0 ) * max( 0.0, 1.0 - abs( s.g - m.g ) / ( 0.012 * m.g + 0.0006 ) );
    sum.r += s.r * k; w += k;
  }
  outColor = vec4( sum.r / w, m.g, 0.0, 1.0 );
}`;
/** light that dust throws toward the eye along each sight line, and a little of what shines */
const DUST = /* glsl */ `
precision highp float;
precision highp sampler3D;
precision highp sampler2DShadow;
in vec2 vAt;
out vec4 outColor;
uniform highp sampler2D tDepth;
uniform sampler2D tPicture;
uniform mat4 uWorld, uShadeAt;
uniform sampler2DShadow uShade;
uniform sampler2D uGlow, uGrain;
uniform sampler3D uSkyL;
uniform vec3 uEye, uSun, uSunLight, uDaylight;
uniform float uExposure, uTime;
vec3 inside( vec3 p ) { return step( vec3( - 30.6, 0.2, - 31.0 ), p ) * step( p, vec3( 72.2, 28.0, 33.0 ) ); }
void main() {
  float d = textureLod( tDepth, vAt, 0.0 ).r;
  vec4 h = uWorld * vec4( vec3( vAt, d ) * 2.0 - 1.0, 1.0 );
  vec3 way = h.xyz / h.w - uEye;
  float len = min( length( way ), 75.0 );
  way = normalize( way );
  float shift = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  const int N = 40;
  vec3 sum = vec3( 0.0 );
  float c = dot( way, uSun ), phase = 0.25 + 0.75 * pow( max( 0.0, 0.5 + 0.5 * c ), 5.0 ) * 2.2;
  if ( uSunLight.g > 0.003 ) for ( int i = 0; i < N; i ++ ) {
    float u = ( float( i ) + shift ) / float( N ), t = u * u * len, dt = 2.0 * u * len / float( N );
    vec3 p = uEye + way * t;
    vec3 k = inside( p );
    if ( k.x * k.y * k.z < 0.5 ) continue;
    vec4 s = uShadeAt * vec4( p, 1.0 );
    float v = texture( uShade, vec3( s.xy, s.z - 0.0002 ) );
    if ( v <= 0.0 ) continue;
    vec3 g = texture( uGlow, s.xy ).rgb;
    float thick = 0.55 + 0.9 * texture( uGrain, p.xz * 0.021 + vec2( p.y * 0.017 + uTime * 0.0006, uTime * 0.0004 ) ).r;
    sum += g * g * v * thick * dt;
  }
  sum *= uSunLight * phase * 0.0001;
  // haze of the room itself
  vec3 mid = uEye + way * len * 0.5;
  vec3 a = texture( uSkyL, ( mid - vec3( ${BOX.from.map((v) => v.toFixed(1)).join(', ')} ) ) / vec3( ${BOX.size.map((v) => v.toFixed(1)).join(', ')} ) ).rgb;
  sum += a * uDaylight * len * 0.00005;
  outColor = vec4( sum, length( h.xyz / h.w - uEye ) );
}`;
/** the same light smoothed, without taking it over the edges of what stands before something else */
const SETTLE = /* glsl */ `
precision highp float;
in vec2 vAt;
out vec4 outColor;
uniform sampler2D tPicture;
uniform vec2 uWay;
void main() {
  vec4 m = textureLod( tPicture, vAt, 0.0 );
  vec3 c = m.rgb; float w = 1.0;
  for ( int i = - 6; i <= 6; i ++ ) {
    if ( i == 0 ) continue;
    vec4 s = textureLod( tPicture, vAt + uWay * float( i ), 0.0 );
    float k = exp( - float( i * i ) / 14.0 ) * max( 0.0, 1.0 - abs( s.a - m.a ) / ( 0.6 + 0.08 * m.a ) );
    c += s.rgb * k; w += k;
  }
  outColor = vec4( c / w, m.a );
}`;
const BRIGHT = /* glsl */ `
precision highp float;
in vec2 vAt;
out vec4 outColor;
uniform sampler2D tPicture;
uniform vec2 uPixels;
uniform float uExposure;
void main() {
  vec3 c = vec3( 0.0 );
  for ( int y = 0; y < 4; y ++ ) for ( int x = 0; x < 4; x ++ ) {
    vec3 s = textureLod( tPicture, vAt + ( vec2( x, y ) - 1.5 ) * 2.0 / uPixels, 0.0 ).rgb * uExposure;
    c += min( s, 14.0 ) * smoothstep( 1.0, 3.0, max( s.r, max( s.g, s.b ) ) ) / ( 1.0 + 0.15 * max( s.r, s.g ) );
  }
  outColor = vec4( c / 16.0 / uExposure, 1.0 );
}`;
const SPREAD = /* glsl */ `
precision highp float;
in vec2 vAt;
out vec4 outColor;
uniform sampler2D tPicture;
uniform vec2 uWay;
void main() {
  vec3 c = vec3( 0.0 ); float w = 0.0;
  for ( int i = - 7; i <= 7; i ++ ) { float k = exp( - float( i * i ) / 18.0 ); c += textureLod( tPicture, vAt + uWay * float( i ), 0.0 ).rgb * k; w += k; }
  outColor = vec4( c / w, 1.0 );
}`;
const ADD = /* glsl */ `
precision highp float;
in vec2 vAt;
layout( location = 0 ) out vec4 outColor;
layout( location = 1 ) out vec4 outNormal;
uniform sampler2D tMore;
uniform float uMore;
void main() { outColor = vec4( textureLod( tMore, vAt, 0.0 ).rgb * uMore, 0.0 ); outNormal = vec4( 0.0 ); }`;

/** what the light is like outside */
export interface Moment { sun: THREE.Vector3; sunLight: THREE.Color; zenith: THREE.Color; horizon: THREE.Color; night: number; time: number }

type U = Record<string, { value: unknown }>;
interface Shape { mesh: THREE.Mesh; level: Piece['level']; mid: THREE.Vector3; half: THREE.Vector3; clear: boolean; casts: boolean; door: boolean }

/** stretches a part of the picture, in pixels, over the whole of it */
export function partOf(p: THREE.Vector4, w: number, h: number): THREE.Matrix4 {
  const [sx, sy] = [w / p.z, h / p.w];
  return new THREE.Matrix4().set(sx, 0, 0, sx * (1 - (2 * p.x + p.z) / w), 0, sy, 0, sy * (1 - (2 * p.y + p.w) / h), 0, 0, 1, 0, 0, 0, 0, 1);
}

export class Nave {
  readonly uniforms: U;
  private readonly shapes: Shape[] = [];
  private readonly scene = new THREE.Scene();
  private readonly eye = new THREE.PerspectiveCamera();
  private readonly main: THREE.RawShaderMaterial;
  private readonly plain: THREE.RawShaderMaterial;
  private readonly mirror: THREE.RawShaderMaterial;
  private readonly caster: THREE.RawShaderMaterial;
  private readonly glow: THREE.RawShaderMaterial;
  private readonly quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private readonly flat = new THREE.Scene();
  private readonly shade: THREE.WebGLRenderTarget;
  private under: THREE.WebGLRenderTarget | null = null;
  private halves: THREE.WebGLRenderTarget[] = [];
  private quarters: THREE.WebGLRenderTarget[] = [];
  private shadeFor = '';
  private suns: THREE.Data3DTexture[] = [];
  private towards: THREE.Vector3[] = [];
  private readonly passes: Record<'ao' | 'blur' | 'dust' | 'settle' | 'bright' | 'spread' | 'add', THREE.RawShaderMaterial>;
  private readonly inv = new THREE.Matrix4();
  /** how much the eyes have opened */
  exposure = 1;

  constructor(private readonly renderer: THREE.WebGLRenderer, readonly place: THREE.Matrix4) {
    this.inv.copy(place).invert();
    const blank = (r: number) => { const t = new THREE.Data3DTexture(new Uint8Array([r, r, r, 128]), 1, 1, 1); t.needsUpdate = true; return t; };
    const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    white.needsUpdate = true;
    this.shade = new THREE.WebGLRenderTarget(SHADE[0], SHADE[1], { type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    const depth = new THREE.DepthTexture(SHADE[0], SHADE[1], THREE.UnsignedIntType);
    depth.compareFunction = THREE.LessEqualCompare;
    depth.minFilter = depth.magFilter = THREE.LinearFilter;
    this.shade.depthTexture = depth;
    const v = (x: unknown) => ({ value: x });
    this.uniforms = {
      uClip: v(new THREE.Matrix4()), uLook: v(new THREE.Matrix3()), uEye: v(new THREE.Vector3()), uPixels: v(new THREE.Vector2(1, 1)),
      uSkyL: v(blank(80)), uSkyD: v(blank(128)), uLampL: v(blank(60)), uLampD: v(blank(128)), uSunA: v(blank(128)), uSunB: v(blank(128)), uSunMix: v(0), uDust: v(null), uBaked: v(0),
      uGrain: v(grainTexture()), uSheet: v(white), uGlow: v(this.shade.texture), uShade: v(depth), uShadeAt: v(new THREE.Matrix4()), uAo: v(white), uUnder: v(white),
      uSun: v(new THREE.Vector3(0, 1, 0)), uSunLight: v(new THREE.Color()), uZenith: v(new THREE.Color()), uHorizon: v(new THREE.Color()),
      uLamps: v(1), uNight: v(0), uTime: v(0), uDay: v(1), uGain: v(1),
    };
    const make = (fragmentShader: string, defines: Record<string, unknown> = {}, more: THREE.ShaderMaterialParameters = {}) =>
      new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'precision highp float;\nprecision highp int;\n' + VERTEX, fragmentShader, uniforms: this.uniforms as THREE.ShaderMaterialParameters['uniforms'], defines, side: THREE.DoubleSide, ...more });
    this.main = make(FRAGMENT, { TAPS: 9 }, { depthFunc: THREE.LessEqualDepth });
    this.plain = make(DEPTH_ONLY, {}, { colorWrite: false });
    this.mirror = make(FRAGMENT, { TAPS: 2, MIRROR: 1 });
    this.caster = make(DEPTH_ONLY, {}, { colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.2, polygonOffsetUnits: 2 });
    this.glow = make(GLASS_COLOR, {}, { depthWrite: false });
    const pass = (fragmentShader: string, more: THREE.ShaderMaterialParameters = {}, own: U = {}) =>
      new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'precision highp float;\n' + HALF, fragmentShader, depthTest: false, depthWrite: false, uniforms: { ...own } as THREE.ShaderMaterialParameters['uniforms'], ...more });
    const u = this.uniforms;
    this.passes = {
      ao: pass(AO, {}, { tDepth: v(null), uPixels: v(new THREE.Vector2()), uLens: v(new THREE.Vector2()), uReach: v(new THREE.Vector2()) }),
      blur: pass(BLUR, {}, { tPicture: v(null), uWay: v(new THREE.Vector2()) }),
      dust: pass(DUST, {}, { tDepth: v(null), uWorld: v(new THREE.Matrix4()), uShadeAt: u.uShadeAt, uShade: u.uShade, uGlow: u.uGlow, uGrain: u.uGrain, uSkyL: u.uSkyL, uEye: u.uEye, uSun: u.uSun, uSunLight: u.uSunLight, uDaylight: v(new THREE.Color()), uTime: u.uTime }),
      bright: pass(BRIGHT, {}, { tPicture: v(null), uPixels: v(new THREE.Vector2()), uExposure: v(1) }),
      spread: pass(SPREAD, {}, { tPicture: v(null), uWay: v(new THREE.Vector2()) }),
      settle: pass(SETTLE, {}, { tPicture: v(null), uWay: v(new THREE.Vector2()) }),
      add: pass(ADD, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true }, { tPicture: v(null), tMore: v(null), uMore: v(0.16) }),
    };
    this.quad.frustumCulled = false;
    this.flat.add(this.quad);
    this.eye.matrixAutoUpdate = this.eye.matrixWorldAutoUpdate = false;
    this.scene.matrixWorldAutoUpdate = false;
  }

  add(pieces: Piece[]): void {
    for (const p of pieces) {
      const g = new THREE.BufferGeometry();
      const free = (a: THREE.BufferAttribute) => a.onUpload(function (this: THREE.BufferAttribute) { this.array = new (this.array.constructor as Uint8ArrayConstructor)(0); });
      const at = new THREE.BufferAttribute(p.at, 4);
      at.gpuType = THREE.IntType;
      g.setAttribute('aAt', free(at));
      g.setAttribute('aNor', free(new THREE.BufferAttribute(p.nor, 4, true)));
      g.setAttribute('aCol', free(new THREE.BufferAttribute(p.col, 4, true)));
      g.setAttribute('aUv', free(new THREE.BufferAttribute(p.uv, 2, true)));
      g.setIndex(free(new THREE.BufferAttribute(p.index, 1)));
      // three counts corners by an attribute called position otherwise
      g.setDrawRange(0, p.index.length);
      const mesh = new THREE.Mesh(g, this.main);
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      this.shapes.push({ mesh, level: p.level, mid: new THREE.Vector3(...p.mid), half: new THREE.Vector3(...p.half), clear: !!p.clear, casts: p.level === 'all' || p.level === 'mid', door: !!p.door });
    }
    this.shadeFor = '';
  }
  sheet(t: THREE.Texture): void {
    this.uniforms.uSheet.value = t;
  }
  light(b: Baked): void {
    const grid = (data: Uint8Array | Uint16Array, [w, h, d]: readonly number[]) => {
      const t = new THREE.Data3DTexture(data as Uint8Array<ArrayBuffer>, w, h, d);
      t.format = THREE.RGBAFormat;
      if (data instanceof Uint16Array) t.type = THREE.HalfFloatType;
      t.minFilter = t.magFilter = THREE.LinearFilter;
      t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping;
      t.unpackAlignment = 1;
      t.needsUpdate = true;
      return t;
    };
    const u = this.uniforms;
    u.uSkyL.value = grid(b.sky.light, BOX.cells);
    u.uSkyD.value = grid(b.sky.dir, BOX.cells);
    u.uLampL.value = grid(b.lamps.light, BOX.cells);
    u.uLampD.value = grid(b.lamps.dir, BOX.cells);
    const m = b.suns.length / b.towards.length;
    this.suns = b.towards.map((_, i) => grid(b.suns.subarray(i * m, (i + 1) * m), BOX.coarse));
    this.towards = b.towards.map((d) => new THREE.Vector3().fromArray(d));
    (this.passes.dust.uniforms as U).uSkyL = u.uSkyL;
    u.uBaked.value = 1;
  }

  /** where somebody stands, in the cathedral's axes */
  local(p: THREE.Vector3): THREE.Vector3 {
    return p.clone().applyMatrix4(this.inv);
  }

  /** `lamps`: 0 off .. 1 */
  setMoment(m: Moment, lamps: number): void {
    const u = this.uniforms;
    const sun = (u.uSun.value as THREE.Vector3).copy(m.sun).transformDirection(this.inv);
    // seen from inside, sky and sun are what they are outside
    (u.uSunLight.value as THREE.Color).copy(m.sunLight).multiplyScalar((1 - m.night) * 1);
    (u.uZenith.value as THREE.Color).copy(m.zenith);
    (u.uHorizon.value as THREE.Color).copy(m.horizon);
    u.uNight.value = m.night;
    u.uTime.value = m.time;
    u.uDay.value = 1 - 0.75 * m.night;
    u.uLamps.value = lamps;
    (this.passes.dust.uniforms.uDaylight.value as THREE.Color).copy(m.zenith).lerp(m.horizon, 0.55).multiplyScalar(u.uDay.value as number);
    if (this.suns.length) {
      // the two baked directions closest to the sun
      const near = this.towards.map((d, i): [number, number] => [Math.acos(Math.min(1, d.dot(sun))), i]).sort((a, b) => a[0] - b[0]);
      const [a, b] = near[0][1] < near[1][1] ? [near[0], near[1]] : [near[1], near[0]];
      u.uSunA.value = this.suns[a[1]];
      u.uSunB.value = this.suns[b[1]];
      u.uSunMix.value = a[0] / Math.max(1e-4, a[0] + b[0]);
    }
  }

  private paint(m: THREE.RawShaderMaterial, to: THREE.WebGLRenderTarget | null): void {
    this.quad.material = m;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.flat, this.eye);
  }
  private draw(list: Shape[], m: THREE.Material, to: THREE.WebGLRenderTarget | null): void {
    this.scene.children = list.map((s) => ((s.mesh.material = m), s.mesh));
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.scene, this.eye);
    this.scene.children = [];
  }

  /** shadows and colours that the sun throws through the windows; drawn again when it has moved */
  private castSun(): void {
    const u = this.uniforms;
    const sun = u.uSun.value as THREE.Vector3;
    if ((u.uSunLight.value as THREE.Color).g < 0.003) return;
    const key = `${sun.x.toFixed(3)} ${sun.y.toFixed(3)} ${sun.z.toFixed(3)} ${this.shapes.length}`;
    if (key === this.shadeFor) return;
    this.shadeFor = key;
    // the longer side of the picture along the nave
    const mid = new THREE.Vector3(21, 13, 0.8);
    const along = new THREE.Vector3(1, 0, 0).addScaledVector(sun, -sun.x).normalize();
    const up = new THREE.Vector3().crossVectors(sun, along);
    const turn = new THREE.Matrix4().makeBasis(along, up, sun).setPosition(mid);
    const view = turn.clone().invert();
    const lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = lo.clone().negate();
    const q = new THREE.Vector3();
    for (const x of [-31, 73]) for (const y of [0, 28]) for (const z of [-31, 33]) {
      if (Math.abs(z) > 18 && (x < 0 ? false : x > 60)) continue;
      q.set(x, y, z).applyMatrix4(view);
      lo.min(q);
      hi.max(q);
    }
    const ortho = new THREE.Matrix4().makeOrthographic(lo.x - 1, hi.x + 1, hi.y + 1, lo.y - 1, -hi.z - 1, -lo.z + 1);
    const clip = ortho.multiply(view);
    const keep = (u.uClip.value as THREE.Matrix4).clone();
    (u.uClip.value as THREE.Matrix4).copy(clip);
    (u.uShadeAt.value as THREE.Matrix4).set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(clip);
    const { renderer } = this;
    const [shade, glow] = [u.uShade.value, u.uGlow.value];
    u.uShade.value = u.uGlow.value = null;
    renderer.setRenderTarget(this.shade);
    renderer.setClearColor(0xffffff, 1);
    renderer.clear();
    this.draw(this.shapes.filter((s) => s.casts && !s.clear), this.caster, this.shade);
    this.draw(this.shapes.filter((s) => s.clear && s.level !== 'near' && s.level !== 'far'), this.glow, this.shade);
    renderer.setClearColor(0x000000, 0);
    [u.uShade.value, u.uGlow.value] = [shade, glow];
    (u.uClip.value as THREE.Matrix4).copy(keep);
  }

  private fit(w: number, h: number): void {
    const [a, b] = [Math.ceil(w / 2), Math.ceil(h / 2)];
    if (this.halves[0]?.width === a && this.halves[0].height === b) return;
    this.release();
    const make = (x: number, y: number, type: THREE.TextureDataType, more: THREE.RenderTargetOptions = {}) => new THREE.WebGLRenderTarget(x, y, { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...more });
    this.halves = [make(a, b, THREE.HalfFloatType), make(a, b, THREE.HalfFloatType)];
    const [c, d] = [Math.ceil(w / 4), Math.ceil(h / 4)];
    this.quarters = [0, 1, 2, 3].map(() => make(c, d, THREE.HalfFloatType));
    this.under = make(c, d, THREE.HalfFloatType, { depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  }
  /** Puts shapes onto the graphics card, some megabytes at a time; true when all are there. */
  warm(megabytes: number): boolean {
    const some: Shape[] = [];
    for (let left = megabytes * 1e6; left > 0 && this.warmed < this.shapes.length; this.warmed++) {
      const s = this.shapes[this.warmed];
      some.push(s);
      left -= Object.values(s.mesh.geometry.attributes).reduce((n, a) => n + (a as THREE.BufferAttribute).array.byteLength, 0) + s.mesh.geometry.index!.array.byteLength;
    }
    if (some.length) {
      const auto = this.renderer.autoClear;
      this.renderer.autoClear = false;
      (this.uniforms.uClip.value as THREE.Matrix4).makeScale(0, 0, 0);
      this.tiny ??= new THREE.WebGLRenderTarget(2, 2);
      const keep = [this.uniforms.uShade.value, this.uniforms.uGlow.value];
      this.draw(some, this.plain, this.tiny);
      [this.uniforms.uShade.value, this.uniforms.uGlow.value] = keep;
      this.renderer.setRenderTarget(null);
      this.renderer.autoClear = auto;
    }
    return this.warmed >= this.shapes.length;
  }
  private warmed = 0;
  private tiny: THREE.WebGLRenderTarget | null = null;
  /** asks for the shader programs; they are ready when it is done */
  async compile(target: THREE.WebGLRenderTarget): Promise<void> {
    const mesh = this.shapes[0].mesh.clone();
    const keep = this.renderer.getRenderTarget();
    const jobs: Array<Promise<unknown>> = [];
    const ask = (m: THREE.Material, to: THREE.WebGLRenderTarget | null) => {
      const s = new THREE.Scene();
      const one = mesh.clone();
      one.material = m;
      s.add(one);
      this.renderer.setRenderTarget(to);
      jobs.push(this.renderer.compileAsync(s, this.eye));
    };
    for (const m of [this.main, this.plain]) ask(m, target);
    for (const m of [this.mirror, this.caster, this.glow, ...Object.values(this.passes)]) ask(m, this.shade);
    this.renderer.setRenderTarget(keep);
    await Promise.all(jobs);
  }
  dispose(): void {
    this.release();
    this.tiny?.dispose();
    this.shade.dispose();
    for (const s of this.shapes) s.mesh.geometry.dispose();
    this.shapes.length = 0;
    for (const k of ['uSkyL', 'uSkyD', 'uLampL', 'uLampD', 'uGrain', 'uSheet']) (this.uniforms[k].value as THREE.Texture | null)?.dispose();
    for (const t of this.suns) t.dispose();
    for (const m of [this.main, this.plain, this.mirror, this.caster, this.glow, ...Object.values(this.passes)]) m.dispose();
  }
  /** the pictures between, while nobody is near */
  release(): void {
    for (const t of [...this.halves, ...this.quarters, this.under]) t?.dispose();
    this.halves = [];
    this.quarters = [];
    this.under = null;
  }

  /** shapes that somebody sees, coarser with distance; `clip` as in uClip */
  private seen(clip: THREE.Matrix4, eye: THREE.Vector3, coarse = false, part: THREE.Matrix4 | null = null): Shape[] {
    const f = new THREE.Frustum().setFromProjectionMatrix(part ? part.multiply(clip) : clip);
    const box = new THREE.Box3();
    const at = new Map<Shape, number>();
    return this.shapes.filter((s) => {
      box.min.copy(s.mid).sub(s.half);
      box.max.copy(s.mid).add(s.half);
      if (!f.intersectsBox(box) || (s.door && eye.x < -31)) return false;
      const d = box.distanceToPoint(eye);
      at.set(s, d);
      if (s.level === 'all') return true;
      if (coarse) return s.level === 'far';
      return s.level === (d < NEAR ? 'near' : d < MID ? 'mid' : 'far');
    }).sort((a, b) => at.get(a)! - at.get(b)!);
  }

  /**
   * Into `target`, over what is there already, in front of or behind it by its depths. `door`: only this part of the picture,
   * in pixels, as when one looks in from the square.
   */
  render(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera, door: THREE.Vector4 | null = null): void {
    const { renderer, uniforms: u, passes } = this;
    const [w, h] = [target.width, target.height];
    this.fit(w, h);
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    this.castSun();
    const eye = this.local(new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld));
    const view = new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse, this.place);
    const clip = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, view);
    (u.uEye.value as THREE.Vector3).copy(eye);
    (u.uLook.value as THREE.Matrix3).setFromMatrix4(view);
    const uClip = u.uClip.value as THREE.Matrix4;

    // the room upside down under the floor
    const under = this.under!;
    const level = eye.x > 33.8 && Math.abs(eye.z - 0.8) < 6 ? 0.72 : 0.24;
    if (!door && eye.y > level) {
      uClip.copy(clip).multiply(new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * level, 0, 0, 1, 0, 0, 0, 0, 1));
      (u.uPixels.value as THREE.Vector2).set(under.width, under.height);
      const keep = u.uUnder.value;
      u.uUnder.value = null;
      renderer.setRenderTarget(under);
      renderer.clear();
      this.draw(this.seen(uClip, new THREE.Vector3(eye.x, 2 * level - eye.y, eye.z), true), this.mirror, under);
      u.uUnder.value = keep;
    }
    uClip.copy(clip);
    (u.uPixels.value as THREE.Vector2).set(w, h);
    const list = this.seen(clip, eye, false, door && partOf(door, w, h));
    const cut = (on: boolean) => { target.scissorTest = on && !!door; if (door) target.scissor.copy(door); };
    cut(true);
    this.draw(list, this.plain, target);

    // near things shade each other
    const [a, b] = this.halves;
    const p = camera.projectionMatrix.elements;
    const ao = passes.ao.uniforms;
    ao.tDepth.value = target.depthTexture;
    ao.uPixels.value.set(a.width, a.height);
    ao.uLens.value.set(1 / p[0], 1 / p[5]);
    ao.uReach.value.set(camera.near, camera.far);
    this.paint(passes.ao, a);
    const blur = passes.blur.uniforms;
    for (const [from, to, x, y] of [[a, b, 1 / a.width, 0], [b, a, 0, 1 / a.height]] as const) {
      blur.tPicture.value = from.texture;
      blur.uWay.value.set(x, y);
      this.paint(passes.blur, to);
    }
    // beams in the dust
    const [d0, d1, g0, g1] = this.quarters;
    const dust = passes.dust.uniforms;
    dust.tDepth.value = target.depthTexture;
    dust.uWorld.value.copy(clip).invert();
    this.paint(passes.dust, d0);
    for (const [from, to, x, y] of [[d0, d1, 1 / d0.width, 0], [d1, d0, 0, 1 / d0.height]] as const) {
      passes.settle.uniforms.tPicture.value = from.texture;
      passes.settle.uniforms.uWay.value.set(x, y);
      this.paint(passes.settle, to);
    }
    u.uDust.value = d0.texture;
    u.uAo.value = a.texture;
    u.uUnder.value = under.texture;
    this.draw(list, this.main, target);
    u.uUnder.value = u.uAo.value = u.uDust.value = null;

    // the glare of windows and flames
    const spread = passes.spread.uniforms;
    const smear = (one: THREE.WebGLRenderTarget, two: THREE.WebGLRenderTarget, by: number) => {
      for (const [from, to, x, y] of [[one, two, by / one.width, 0], [two, one, 0, by / one.height]] as const) {
        spread.tPicture.value = from.texture;
        spread.uWay.value.set(x, y);
        this.paint(passes.spread, to);
      }
    };
    passes.bright.uniforms.tPicture.value = target.textures[0];
    passes.bright.uniforms.uPixels.value.set(w, h);
    passes.bright.uniforms.uExposure.value = this.exposure;
    this.paint(passes.bright, g0);
    const px = Math.max(1, g0.height / 420);
    smear(g0, g1, px);
    smear(g0, g1, px * 2.7);
    passes.add.uniforms.tMore.value = g0.texture;
    this.paint(passes.add, target);
    cut(false);
    renderer.setRenderTarget(target);
    renderer.autoClear = auto;
  }
}

import * as THREE from 'three';
import { G } from '../../render/shading';
import { THICKEST, WIDE } from './format';

/**
 * How trees move. One field of gusts blows over the whole city. Trunk, limbs, the boughs on them and the branches on those are each a damped
 * spring that hangs on the one before, with its own weight and so its own beat: a gust reaches one side of a crown first, limbs give way,
 * swing back past their rest and settle. A spring's answer to the gusts is known without going there step by step (the gusts of the last
 * seconds, each weighed by how the spring still remembers it), so any moment can be drawn by itself, and the moment before it for the blur.
 */

/** trees near the eye that bend so; the others only lean a little */
export const SLOTS = 128;
/** joints of a tree, two numbers of four for each: how it is turned now and how hard the wind blows there, and the same when the shutter opened */
const JOINTS = 256, ROWS = SLOTS / 2;
/** metres from the eye within which they bend in full, and where it has faded to nothing */
const NEAR = 70, FAR = 120;
/** metres from the eye within which what moves is blurred */
export const BLURRED = 26;

export const wind = {
  uJoints: { value: null as THREE.DataTexture | null },
  uBends: { value: null as THREE.Texture | null },
  /** seconds the shutter is open */
  uShutter: { value: 1 / 100 },
  /** whether anything moves so that it leaves a blur; the finished picture asks for it */
  uMoving: { value: false },
};

/** What moves writes its way over the screen while the shutter was open into the picture of the normals, where leaves and wood have no normal to tell: a short vector, as no normal is. */
export const SPEED = { most: 0.016, longest: 0.7 };
export const WRITE_SPEED = /* glsl */ `
  {
    vec2 far_ = vSpeed / ${SPEED.most};
    gNormalOut.rgb = vec3( 0.5 + 0.5 * far_ * min( 1.0, ${SPEED.longest} / max( 1e-6, length( far_ ) ) ), 0.5 );
  }`;

/** where the wind blows to */
export const WAY = new THREE.Vector3(1, 0, 0.42).normalize();

/** Turns places and directions of a tree with everything they hang on. `when`, `past`: which moment is asked for. */
export const BLOW = /* glsl */ `
uniform highp sampler2D uJoints, uBends;
uniform float uShutter;
uniform bool uMoving;
#define WAY vec3( ${WAY.x.toFixed(4)}, 0.0, ${WAY.z.toFixed(4)} )
float when;
int past;
void moment( float t, int p ) { when = t; past = p; }
/** turns a direction about the axis w by its length */
vec3 turned( vec3 v, vec3 w ) {
  float a = length( w );
  if ( a < 1e-4 ) return v;
  w /= a;
  return v * cos( a ) + cross( w, v ) * sin( a ) + w * dot( w, v ) * ( 1.0 - cos( a ) );
}
struct Bent { vec3 p, x, y; float gust; };
/** x, y: two directions that go with it */
Bent blow( Tree t, int joint, vec3 p, vec3 x, vec3 y ) {
  Bent b = Bent( p, x, y, 0.0 );
  if ( t.slot < 0 ) return b;
  vec3 rest = p;
  ivec2 row = ivec2( ( t.slot % 2 ) * ${JOINTS * 2}, t.slot / 2 );
  for ( int k = 0; k < 4; k ++ ) {
    int at = ( t.joints + joint ) * 2;
    vec4 j = texelFetch( uJoints, spot( at ), 0 ), bend = texelFetch( uBends, row + ivec2( joint * 2 + past, 0 ), 0 );
    if ( k == 0 ) b.gust = bend.w;
    vec3 pivot = ( t.m * vec4( raised( j.xyz, t.raise ), 1.0 ) ).xyz;
    float s = min( 1.0, distance( rest, pivot ) / ( j.w * t.scale.y ) );
    // stiff at its foot, supple towards its end
    vec3 w = bend.xyz * ( joint == 0 ? s * s : s * ( 0.35 + 0.65 * s ) );
    b.p = pivot + turned( b.p - pivot, w );
    b.x = turned( b.x, w );
    b.y = turned( b.y, w );
    if ( joint == 0 ) break;
    rest = pivot;
    joint = int( texelFetch( uJoints, spot( at + 1 ), 0 ).w );
  }
  return b;
}`;

/** the wind at any place and moment; needs `gWind` */
export const GUST = /* glsl */ `
#define WAY vec3( ${WAY.x.toFixed(4)}, 0.0, ${WAY.z.toFixed(4)} )
#define ACROSS vec3( ${(-WAY.z).toFixed(4)}, 0.0, ${WAY.x.toFixed(4)} )
float hash( float n ) { return fract( sin( n * 12.9898 ) * 43758.5453 ); }
float hash2( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float noise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( hash2( i ), hash2( i + vec2( 1, 0 ) ), f.x ), mix( hash2( i + vec2( 0, 1 ) ), hash2( i + vec2( 1, 1 ) ), f.x ), f.y );
}
/** The wind at a moment: x along its way, y across, z up; 1 is a hard gust. Gusts come as fronts that cross the city at some metres a second, with long pauses on a fine day. */
vec3 gust( vec2 at, float high, float t ) {
  float along = dot( at, WAY.xz ), side = dot( at, ACROSS.xz );
  // the front is no straight line, and faster higher up
  float s = t - along / 8.5 + 1.1 * noise( vec2( side * 0.045, t * 0.05 ) ) + 0.05 * high, g = 0.0, P = 9.0, cell = floor( s / P );
  float often = 0.45 + 0.6 * gWind;
  for ( int k = 0; k < 2; k ++ ) {
    float c = cell - float( k ), a = hash( c + 3.7 );
    if ( a > often ) continue;
    float u = s - c * P - 4.0 * hash( c * 1.7 + 0.3 ), l = 2.0 + 4.0 * hash( c * 2.3 + 5.1 );
    g = max( g, mix( 0.5, 1.0, hash( c * 3.1 + 9.4 ) ) * smoothstep( 0.0, 0.8, u ) * ( 1.0 - smoothstep( l * 0.55, l * 1.4, u ) ) );
  }
  float n = noise( vec2( s * 1.15, side * 0.11 ) ), m = noise( vec2( s * 1.5 + 40.0, side * 0.16 + high * 0.1 ) ), o = noise( vec2( s * 1.8 + 80.0, along * 0.14 + side * 0.09 ) );
  float v = 0.08 * ( 0.4 + 1.2 * n ) + g * ( 0.3 + 0.55 * n + 1.15 * noise( vec2( s * 2.6 + 17.0, side * 0.27 + high * 0.17 ) ) );
  return v * vec3( 1.0, ( m - 0.5 ) * 2.4, ( o - 0.5 ) * 2.2 );
}`;

const BENDS = /* glsl */ `
precision highp float;
uniform highp sampler2D uJoints, uTrees, uSlots;
uniform float gTime, gWind, uShutter;
${GUST}
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy );
  int slot = at.y * 2 + at.x / ${JOINTS * 2}, joint = ( at.x % ${JOINTS * 2} ) / 2;
  vec4 mine = texelFetch( uSlots, ivec2( slot, 0 ), 0 );
  // how it was when the shutter opened is asked only close by
  if ( joint >= int( mine.y ) || ( at.x % 2 == 1 && mine.w < 0.5 ) ) discard;
  int id = int( mine.x );
  ivec2 q = ivec2( ( id % ${Math.floor(WIDE / 7)} ) * 7, id / ${Math.floor(WIDE / 7)} );
  mat4 m = transpose( mat4( texelFetch( uTrees, q, 0 ), texelFetch( uTrees, q + ivec2( 1, 0 ), 0 ), texelFetch( uTrees, q + ivec2( 2, 0 ), 0 ), vec4( 0, 0, 0, 1 ) ) );
  int from = ( int( texelFetch( uTrees, q + ivec2( 6, 0 ), 0 ).w ) + joint ) * 2;
  vec4 a = texelFetch( uJoints, ivec2( from % ${WIDE}, from / ${WIDE} ), 0 ), b = texelFetch( uJoints, ivec2( ( from + 1 ) % ${WIDE}, ( from + 1 ) / ${WIDE} ), 0 );
  // b: turned way as two numbers, thickness and level, the one it hangs on
  float level = floor( b.z ), r = fract( b.z ) * ${THICKEST.toFixed(1)};
  vec3 way = vec3( b.x, 1.0 - abs( b.x ) - abs( b.y ), b.y );
  float fold_ = max( - way.y, 0.0 );
  way.x += way.x >= 0.0 ? - fold_ : fold_;
  way.z += way.z >= 0.0 ? - fold_ : fold_;
  way = normalize( mat3( m ) * way );
  float size = length( m[ 1 ].xyz ), l = a.w * size, luck = hash2( vec2( float( joint ) * 1.37, float( id ) * 0.71 ) );
  vec3 tip = ( m * vec4( a.xyz, 1.0 ) ).xyz + way * l * 0.8;
  float slender = clamp( l / max( 0.004, r * size ) / 70.0, 0.55, 1.6 );
  float give = ( level < 0.5 ? 0.05 : level < 1.5 ? 0.42 : level < 2.5 ? 0.78 : 1.1 ) * slender * ( 0.8 + 0.4 * luck ) * mine.z;
  float beat = 6.2832 * ( level < 0.5 ? 1.15 : level < 1.5 ? 1.05 : level < 2.5 ? 1.2 : 1.35 ) / sqrt( max( 0.5, l ) ) * ( 0.85 + 0.3 * hash( luck * 91.0 ) );
  float damp = level < 0.5 ? 0.1 : level < 1.5 ? 0.13 : level < 2.5 ? 0.17 : 0.21, rate = damp * beat, ring = beat * sqrt( 1.0 - damp * damp );
  float memory = min( 10.0, 2.6 / rate ), dt = mine.w < 0.5 ? memory / 22.0 : max( memory / 44.0, min( memory / 18.0, 0.16 ) );
  // one of the two places is for now, the other for when the shutter opened
  float moment_ = gTime - ( at.x % 2 == 0 ? 0.0 : uShutter );
  vec3 now = vec3( 0.0 );
  for ( int i = 0; i < 45; i ++ ) {
    float ago = ( float( i ) + 0.5 ) * dt;
    vec3 v = gust( tip.xz, tip.y, moment_ - ago + dt );
    // drag goes with the square of the speed
    vec3 f = v * ( 0.12 + length( v ) );
    float x = ago - dt;
    if ( x > memory ) break;
    // x: how long ago; what is still to come has no weight
    float h = x > 0.0 ? exp( - rate * x ) * sin( ring * x ) : 0.0;
    now += f * h;
  }
  float unit_ = beat * beat / ring * dt;
  // the force of the wind goes nearly with its square, so that a fine day is gentle
  vec3 f = now * unit_ * give * min( 1.6, 0.5 * gWind * gWind );
  // it gives way ever less
  f *= 1.0 / ( 1.0 + 0.34 * length( f ) );
  vec3 blown = gust( tip.xz, tip.y, moment_ );
  gl_FragColor = vec4( cross( way, WAY ) * f.x + cross( way, ACROSS ) * f.y + cross( way, vec3( 0, 1, 0 ) ) * f.z, length( blown ) * min( 1.5, gWind ) * mine.z );
}`;

/** what the joints of the trees near the eye do, worked out once for every picture */
export class Wind {
  private readonly target = new THREE.WebGLRenderTarget(JOINTS * 4, ROWS, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, generateMipmaps: false });
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly list = new Float32Array(SLOTS * 4);
  private readonly slots = new THREE.DataTexture(this.list, SLOTS, 1, THREE.RGBAFormat, THREE.FloatType);
  /** how many trees bend */
  count = 0;
  /** whether one is near enough for a blur */
  private near = false;
  constructor(trees: { value: THREE.Texture | null }) {
    wind.uBends.value = this.target.texture;
    const quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({ name: 'wind in the trees', vertexShader: 'void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }', fragmentShader: BENDS, depthTest: false, depthWrite: false, uniforms: { uTrees: trees, uJoints: wind.uJoints, uShutter: wind.uShutter, uSlots: { value: this.slots }, gTime: G.gTime, gWind: G.gWind } })
    );
    quad.frustumCulled = false;
    this.scene.add(quad);
    this.scene.matrixWorldAutoUpdate = false;
  }
  clear(): void {
    this.count = 0;
    this.near = false;
  }
  /** Gives a tree its place among those that bend, or -1. `away`: metres from the eye, 0 on the map. */
  take(tree: number, joints: number, away: number): number {
    if (this.count >= SLOTS || away >= FAR || !joints) return -1;
    const blurs = away > 0 && away < BLURRED + 1;
    this.near ||= blurs;
    this.list.set([tree, joints, 1 - THREE.MathUtils.smoothstep(away, NEAR, FAR), blurs ? 1 : 0], this.count * 4);
    this.slots.needsUpdate = true;
    return this.count++;
  }
  update(renderer: THREE.WebGLRenderer): void {
    // in a breeze leaves go by no more than a dot meanwhile
    wind.uMoving.value = this.near && G.gWind.value > 0.6;
    if (!this.count || !wind.uJoints.value) return;
    const old = renderer.getRenderTarget(), { target } = this;
    target.scissorTest = true;
    target.scissor.set(0, 0, JOINTS * 4, Math.ceil(this.count / 2));
    renderer.setRenderTarget(target);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(old);
  }
}

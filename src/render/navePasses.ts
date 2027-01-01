import type { Hall } from './hall';
import { bath, FACING, GRAIN, NOISE, WHOLE } from './naveShader';

/** Passages over the whole picture of the inside of a hall, and what floats in its air; see nave.ts. */

const vec = (v: readonly number[]) => v.map((x) => x.toFixed(1)).join(', ');
const HEAD = 'precision highp float;\nprecision highp int;\n';
export const WHOLE_VERTEX = HEAD + WHOLE;
const UNFOLD = `vec3 unfold( vec2 o ) { vec3 v = vec3( o, 1.0 - abs( o.x ) - abs( o.y ) ); if ( v.z < 0.0 ) v.xy = ( 1.0 - abs( v.yx ) ) * vec2( v.x < 0.0 ? - 1.0 : 1.0, v.y < 0.0 ? - 1.0 : 1.0 ); return normalize( v ); }`;
const METRES = `uniform vec2 uReach;\nfloat metres( float d ) { return uReach.x * uReach.y / ( uReach.y - d * ( uReach.y - uReach.x ) ); }`;

/** how much of the room around each point stands in its light, and from which side most of it comes */
export const AO = /* glsl */ `${HEAD}precision highp usampler2D;
in vec2 vAt;
out vec4 outColor;
uniform highp sampler2D tDepth;
uniform usampler2D tNor;
uniform vec2 uPixels, uLens, uShift;
uniform mat3 uLook;
uniform float uFrame;
${METRES}
${UNFOLD}
${FACING}
vec3 spot( vec2 at ) { float z = metres( textureLod( tDepth, at, 0.0 ).r ); return vec3( ( at * 2.0 - 1.0 - uShift ) * uLens, - 1.0 ) * z; }
void main() {
  vec3 p = spot( vAt );
  if ( textureLod( tDepth, vAt, 0.0 ).r >= 1.0 ) { outColor = vec4( 1.0, 0.5, 0.5, 0.5 ); return; }
  vec2 size = vec2( textureSize( tNor, 0 ) );
  vec3 n = uLook * unfold( vec2( texelFetch( tNor, ivec2( vAt * size ), 0 ).xy ) / 65535.0 * 2.0 - 1.0 ), v = normalize( - p );
  n = facingNormal( n, v );
  p += n * 0.002 + v * 0.0012 * - p.z;
  float noise = fract( 52.9829189 * fract( dot( gl_FragCoord.xy + 5.588238 * uFrame, vec2( 0.06711056, 0.00583715 ) ) ) );
  float other = fract( dot( gl_FragCoord.xy, vec2( 0.754877, 0.569840 ) ) + uFrame * 0.61803 );
  const float FAR = 1.5;
  float wide = min( FAR / ( - p.z * 2.0 * uLens.y ) * uPixels.y, uPixels.y * 0.25 );
  float open = 0.0;
  vec3 bent = vec3( 0.0 );
  const int WAYS = 2, STEPS = 8;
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
      float o = max( 1.2 + float( s ), u * u * wide );
      for ( int k = 0; k < 2; k ++ ) {
        vec3 q = spot( vAt + ( k == 0 ? - 1.0 : 1.0 ) * way * o / uPixels ) - p;
        float dist = length( q ), c = dot( q / dist, v );
        c = mix( least[ k ], c, clamp( 1.6 - 1.6 * dist / FAR, 0.0, 1.0 ) );
        best[ k ] = max( best[ k ], c );
      }
    }
    float h0 = - acos( clamp( best.x, - 1.0, 1.0 ) ), h1 = acos( clamp( best.y, - 1.0, 1.0 ) );
    float sg = sin( g ), cg = cos( g );
    open += len * 0.25 * ( ( cg + 2.0 * h0 * sg - cos( 2.0 * h0 - g ) ) + ( cg + 2.0 * h1 * sg - cos( 2.0 * h1 - g ) ) );
    float mid = 0.5 * ( h0 + h1 );
    bent += ( v * cos( mid ) + along * sin( mid ) ) * ( h1 - h0 ) * len;
  }
  bent = normalize( bent + n * 0.2 );
  outColor = vec4( clamp( open / float( WAYS ), 0.0, 1.0 ), bent * 0.5 + 0.5 );
}`;
/** smoothed along surfaces, not over their edges */
export const BLUR = /* glsl */ `${HEAD}
in vec2 vAt;
out vec4 outColor;
uniform sampler2D tPicture;
uniform highp sampler2D tDepth;
uniform vec2 uWay;
${METRES}
void main() {
  vec4 sum = textureLod( tPicture, vAt, 0.0 ); float w = 1.0, z = metres( textureLod( tDepth, vAt, 0.0 ).r );
  float a = metres( textureLod( tDepth, vAt - uWay, 0.0 ).r ), b = metres( textureLod( tDepth, vAt + uWay, 0.0 ).r );
  // how the surface leans, so that a slanting one does not count as an edge
  float lean = abs( a - z ) < abs( b - z ) ? z - a : b - z;
  for ( int i = - 4; i <= 4; i ++ ) {
    if ( i == 0 ) continue;
    vec2 at = vAt + uWay * float( i );
    float d = metres( textureLod( tDepth, at, 0.0 ).r );
    float k = exp( - float( i * i ) / 8.0 ) * max( 0.0, 1.0 - abs( d - z - lean * float( i ) ) / ( 0.008 * z + 0.01 ) );
    sum += textureLod( tPicture, at, 0.0 ) * k; w += k;
  }
  outColor = sum / w;
}`;
/** light that dust throws toward the eye along each sight line, and a little of what shines */
export const dust = ({ box, air }: Hall) => /* glsl */ `${HEAD}precision highp sampler3D;
precision highp sampler2DShadow;
in vec2 vAt;
out vec4 outColor;
uniform highp sampler2D tDepth;
uniform mat4 uWorld, uShadeAt;
uniform sampler2DShadow uShade;
uniform sampler2D uGlow;
${bath(box)}
${GRAIN}
uniform vec3 uEye, uSun, uSunLight, uDaylight;
uniform float uTime, uFrame, uLamps;
vec3 inside( vec3 p ) { return step( vec3( ${vec(air.from)} ), p ) * step( p, vec3( ${vec(air.to)} ) ); }
void main() {
  float d = textureLod( tDepth, vAt, 0.0 ).r;
  vec4 h = uWorld * vec4( vec3( vAt, d ) * 2.0 - 1.0, 1.0 );
  vec3 way = h.xyz / h.w - uEye;
  float len = min( length( way ), ${air.long.toFixed(1)} );
  way = normalize( way );
  float shift = fract( 52.9829189 * fract( dot( gl_FragCoord.xy + 5.588238 * uFrame, vec2( 0.06711056, 0.00583715 ) ) ) );
  const int N = 32;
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
    float thick = 0.45 + 1.1 * texture( uGrain, vec3( 0.5 * ( p.xz * 0.021 + vec2( p.y * 0.017 + uTime * 0.0022, uTime * 0.0013 ) ), 0.0 ) ).r;
    sum += g * g * v * thick * dt;
  }
  sum *= uSunLight * phase * 0.0001;
  // haze of the room itself
  for ( int i = 0; i < 3; i ++ ) {
    vec3 p = ( uEye + way * len * ( float( i ) + shift ) / 3.0 - vec3( ${vec(box.from)} ) ) / vec3( ${vec(box.size)} );
    sum += ( bathed( p, 0.0 ).rgb * uDaylight * 0.00005 + bathed( p, 1.0 ).rgb * uLamps * 0.0003 ) * len / 3.0;
  }
  outColor = vec4( sum, length( h.xyz / h.w - uEye ) );
}`;
/** the same light smoothed, without taking it over the edges of what stands before something else */
export const SETTLE = /* glsl */ `${HEAD}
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

/** One picture after the other, each shifted by a part of a pixel, become one that is finer than any of them. */
export const GATHER = /* glsl */ `${HEAD}
in vec2 vAt;
out vec4 outColor;
uniform sampler2D tNow, tBefore;
uniform highp sampler2D tDepth;
uniform mat4 uBefore;
uniform vec2 uInner, uOuter, uJitter;
uniform float uFresh, uExposure, uLoose, uCorrection;
vec3 squeeze( vec3 c ) { c *= uExposure; return c / ( 1.0 + max( c.r, max( c.g, c.b ) ) ); }
vec3 release( vec3 c ) { return c / max( 1e-4, 1.0 - max( c.r, max( c.g, c.b ) ) ) / uExposure; }
vec3 split( vec3 c ) { return vec3( dot( c, vec3( 0.25, 0.5, 0.25 ) ), 0.5 * ( c.r - c.b ), dot( c, vec3( - 0.25, 0.5, - 0.25 ) ) ); }
vec3 join( vec3 c ) { float t = c.x - c.z; return vec3( t + c.y, c.x + c.z, t - c.y ); }
vec4 before( vec2 uv ) {
  // cubic, in five looks, so that nothing blurs by being looked at again and again
  vec2 p = uv * uOuter, c = floor( p - 0.5 ) + 0.5, f = p - c;
  vec2 w0 = f * ( - 0.5 + f * ( 1.0 - 0.5 * f ) ), w1 = 1.0 + f * f * ( - 2.5 + 1.5 * f ), w2 = f * ( 0.5 + f * ( 2.0 - 1.5 * f ) ), w3 = f * f * ( - 0.5 + 0.5 * f );
  vec2 w12 = w1 + w2, a = ( c - 1.0 ) / uOuter, b = ( c + w2 / w12 ) / uOuter, d = ( c + 2.0 ) / uOuter;
  vec4 s = textureLod( tBefore, vec2( b.x, a.y ), 0.0 ) * w12.x * w0.y + textureLod( tBefore, vec2( a.x, b.y ), 0.0 ) * w0.x * w12.y + textureLod( tBefore, b, 0.0 ) * w12.x * w12.y
    + textureLod( tBefore, vec2( d.x, b.y ), 0.0 ) * w3.x * w12.y + textureLod( tBefore, vec2( b.x, d.y ), 0.0 ) * w12.x * w3.y;
  return max( s / ( w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y ), 0.0 );
}
void main() {
  vec2 at = vAt * uInner;
  ivec2 mid = ivec2( floor( at + uJitter ) ), top = ivec2( uInner ) - 1;
  vec4 sum = vec4( 0.0 );
  float total = 0.0, best = 0.0, deep = 1.0, live = 0.0;
  vec3 mean = vec3( 0.0 ), square = vec3( 0.0 ), lo = vec3( 1e9 ), hi = vec3( - 1e9 );
  for ( int y = - 1; y <= 1; y ++ ) for ( int x = - 1; x <= 1; x ++ ) {
    ivec2 i = clamp( mid + ivec2( x, y ), ivec2( 0 ), top );
    vec4 c = texelFetch( tNow, i, 0 );
    // Coverage occupies [0,1]. Add 2 for guests or a moving flame.
    live = max( live, c.a );
    c.a = mod( c.a, 2.0 );
    c.rgb = split( squeeze( c.rgb ) );
    vec2 d = vec2( mid + ivec2( x, y ) ) + 0.5 - uJitter - at;
    float w = exp( ( uLoose == 0.0 ? -3.0 : -2.2 ) * dot( d, d ) );
    sum += c * w; total += w; best = max( best, w );
    mean += c.rgb; square += c.rgb * c.rgb;
    lo = min( lo, c.rgb ); hi = max( hi, c.rgb );
    deep = min( deep, texelFetch( tDepth, i, 0 ).r );
  }
  sum /= total;
  if ( uCorrection != 0.0 ) {
    vec4 base = vec4( release( join( sum.rgb ) ), sum.a );
    vec4 prev = texelFetch( tBefore, ivec2( gl_FragCoord.xy ), 0 );
    if ( uCorrection < 0.0 ) outColor = max( live, prev.a ) > 1.5 ? vec4( 0.0 ) : prev - base;
    else if ( live > 1.5 ) outColor = base;
    else outColor = vec4( max( base.rgb + prev.rgb, 0.0 ), clamp( base.a + prev.a, 0.0, 1.0 ) );
    return;
  }
  // No reprojection or neighbourhood clipping at a fixed eye. A fine line
  // missed in one sample must not erase the samples in which it was visible.
  if ( uLoose == 0.0 ) {
    vec4 c = sum;
    if ( uFresh < 1.0 && live < 1.5 ) {
      vec4 history = texelFetch( tBefore, ivec2( gl_FragCoord.xy ), 0 );
      // Remember the swept area too. A visitor can have walked out
      // of this pixel before we finish gathering the background.
      live = max( live, history.a );
      if ( live < 1.5 ) {
        history.rgb = split( squeeze( history.rgb ) );
        c = mix( history, sum, uFresh );
      }
    }
    outColor = vec4( max( release( join( c.rgb ) ), 0.0 ), c.a + ( live > 1.5 ? 2.0 : 0.0 ) );
    return;
  }
  mean /= 9.0;
  vec3 spread = sqrt( max( vec3( 0.0 ), square / 9.0 - mean * mean ) ) * uLoose + 0.002;
  vec4 was = uBefore * vec4( vec3( vAt, deep ) * 2.0 - 1.0, 1.0 );
  vec2 uv = was.xy / was.w * 0.5 + 0.5;
  if ( live > 1.5 || was.w <= 0.0 || any( lessThan( uv, vec2( 0.0 ) ) ) || any( greaterThan( uv, vec2( 1.0 ) ) ) || uFresh >= 1.0 ) { outColor = vec4( release( join( sum.rgb ) ), sum.a ); return; }
  vec4 old = before( uv );
  old.rgb = split( squeeze( old.rgb ) );
  // what it cannot have been goes
  vec3 off = ( old.rgb - mean ) / spread;
  float far = max( abs( off.x ), max( abs( off.y ), abs( off.z ) ) );
  if ( far > 1.0 ) old.rgb = mean + ( old.rgb - mean ) / far;
  float fresh = uFresh * clamp( best * 1.3, 0.15, 1.0 );
  // a sudden change of light, as of a flame, is taken over sooner
  vec4 c = mix( old, sum, clamp( fresh * ( 1.0 + 0.6 * max( 0.0, far - 1.0 ) ), 0.0, 1.0 ) );
  outColor = vec4( max( release( join( c.rgb ) ), 0.0 ), c.a );
}`;
export const BRIGHT = /* glsl */ `${HEAD}
in vec2 vAt;
out vec4 outColor;
uniform sampler2D tPicture;
uniform vec2 uPixels;
uniform float uExposure;
void main() {
  vec3 c = vec3( 0.0 );
  for ( int y = 0; y < 4; y ++ ) for ( int x = 0; x < 4; x ++ ) {
    vec3 s = textureLod( tPicture, vAt + ( vec2( x, y ) - 1.5 ) / uPixels, 0.0 ).rgb * uExposure;
    c += min( s, 14.0 ) * smoothstep( 1.0, 3.0, max( s.r, max( s.g, s.b ) ) ) / ( 1.0 + 0.15 * max( s.r, s.g ) );
  }
  outColor = vec4( c / 16.0 / uExposure, 1.0 );
}`;
export const SPREAD = /* glsl */ `${HEAD}
in vec2 vAt;
out vec4 outColor;
uniform sampler2D tPicture;
uniform vec2 uWay;
void main() {
  vec3 c = vec3( 0.0 ); float w = 0.0;
  for ( int i = - 7; i <= 7; i ++ ) { float k = exp( - float( i * i ) / 18.0 ); c += textureLod( tPicture, vAt + uWay * float( i ), 0.0 ).rgb * k; w += k; }
  outColor = vec4( c / w, 1.0 );
}`;
/** into the picture of the city, with the depth it would have there */
export const HAND = /* glsl */ `${HEAD}precision highp usampler2D;
in vec2 vAt;
layout( location = 0 ) out vec4 outColor;
layout( location = 1 ) out vec4 outNormal;
uniform sampler2D tPicture, tMore;
uniform highp sampler2D tDepth;
uniform usampler2D tNor;
uniform mat3 uLook, uBalance;
uniform vec2 uCity, uOuter;
uniform float uMore, uGain, uSharp, uExposure, uShadowLift;
${METRES}
${UNFOLD}
float light( vec3 c ) { float l = dot( c, vec3( 0.25, 0.6, 0.15 ) ) * uExposure; return l / ( 1.0 + l ); }
void main() {
  ivec2 i = ivec2( vAt * uOuter ), top = ivec2( uOuter ) - 1;
  vec4 c = texelFetch( tPicture, i, 0 );
  c.a = mod( c.a, 2.0 );
  if ( c.a < 0.02 ) discard;
  // a little crisper than it came out, but never beyond what stands beside it
  float m = light( c.rgb ), lo = m, hi = m, sum = 0.0;
  for ( int k = 0; k < 4; k ++ ) {
    float s = light( texelFetch( tPicture, clamp( i + ivec2( k == 0 ? 1 : k == 1 ? - 1 : 0, k == 2 ? 1 : k == 3 ? - 1 : 0 ), ivec2( 0 ), top ), 0 ).rgb );
    lo = min( lo, s ); hi = max( hi, s ); sum += s;
  }
  float want = clamp( m + ( m - sum * 0.25 ) * uSharp, lo, hi );
  vec3 col = c.rgb * ( want / max( m, 1e-4 ) );
  col = ( col + textureLod( tMore, vAt, 0.0 ).rgb * uMore ) * uGain;
  float d = textureLod( tDepth, vAt, 0.0 ).r, z = metres( d );
  gl_FragDepth = d >= 1.0 ? 0.99999 : clamp( uCity.y * ( z - uCity.x ) / ( z * ( uCity.y - uCity.x ) ), 0.0, 0.99999 );
  vec2 size = vec2( textureSize( tNor, 0 ) );
  vec3 n = uLook * unfold( vec2( texelFetch( tNor, ivec2( vAt * size ), 0 ).xy ) / 65535.0 * 2.0 - 1.0 );
  // The eye sees into the nave despite the bright glass. Compress contrast
  // in linear light, with a common gain for all three colour channels.
  col = max( uBalance * col, vec3( 0.0 ) );
  float luminance = dot( col, vec3( 0.2126, 0.7152, 0.0722 ) ) * uExposure;
  outColor = vec4( col * ( 1.0 + uShadowLift / ( 1.0 + 18.0 * luminance ) ), c.a );
  outNormal = vec4( n * 0.5 + 0.5, 1.0 );
}`;

/** Six looks from one place, side by side, bent into one square. */
export const WRAP = /* glsl */ `${HEAD}
in vec2 vAt;
out vec4 outColor;
uniform sampler2D tPicture;
${UNFOLD}
void main() {
  vec3 d = unfold( vAt * 2.0 - 1.0 ), a = abs( d );
  float z, k; vec2 uv;
  if ( a.x >= a.y && a.x >= a.z ) { z = a.x; uv = vec2( d.x > 0.0 ? - d.z : d.z, d.y ) / z; k = d.x > 0.0 ? 0.0 : 1.0; }
  else if ( a.y >= a.z ) { z = a.y; uv = vec2( d.x, d.y > 0.0 ? - d.z : d.z ) / z; k = d.y > 0.0 ? 2.0 : 3.0; }
  else { z = a.z; uv = vec2( d.z > 0.0 ? d.x : - d.x, d.y ) / z; k = d.z > 0.0 ? 4.0 : 5.0; }
  uv = clamp( uv, - 0.99, 0.99 );
  vec3 c = textureLod( tPicture, ( vec2( mod( k, 3.0 ), floor( k / 3.0 ) ) + uv * 0.5 + 0.5 ) / vec2( 3.0, 2.0 ), 0.0 ).rgb;
  outColor = vec4( min( c, vec3( 12.0 ) ), 1.0 );
}`;

const AIR = `uniform highp sampler2D tDepth;
uniform vec2 uPixels;
${METRES}
/** share of it that stands before what is there already */
float before( float z, float soft ) { return clamp( ( metres( texelFetch( tDepth, ivec2( gl_FragCoord.xy ), 0 ).r ) - z ) / soft + 0.5, 0.0, 1.0 ); }`;
/** A candle's flame: a leaf of light that leans, shivers and stretches; blue at its foot, dark round the wick. */
export const FLAME_VERTEX = /* glsl */ `${HEAD}
in vec3 position;
in vec4 aFlame;
uniform float uChandeliers;
out float vLevel;
uniform mat4 uClip;
uniform vec3 uEye;
uniform float uTime;
out vec2 vAt;
out vec3 vLife;
out float vZ;
${NOISE}
void main() {
  float seed = hash( aFlame.xz * 7.13 ), t = uTime + seed * 60.0, h = aFlame.w;
  // draughts wander through the church, each flame nods to them in its own time
  float draught = max( 0.0, sin( uTime * 0.31 + aFlame.x * 0.13 ) * sin( uTime * 0.17 + 2.0 + aFlame.z * 0.21 ) - 0.35 );
  float shiver = 0.5 * sin( t * 5.3 + 2.0 * sin( t * 1.7 ) ) + 0.3 * sin( t * 12.7 + 1.5 * sin( t * 3.1 ) ) + 0.2 * sin( t * 27.0 );
  float tall = 1.0 + 0.10 * shiver + 0.10 * sin( t * 2.1 ) - 0.35 * draught;
  vec2 lean = vec2( sin( t * 1.3 + 1.7 * sin( t * 0.6 ) ), cos( t * 1.1 + 1.3 * sin( t * 0.7 ) ) ) * ( 0.05 + 0.5 * draught ) + vec2( 0.6, 0.3 ) * draught * ( 1.0 + 0.5 * sin( t * 15.0 ) );
  vec2 q = position.xy * 0.5 + vec2( 0.0, 0.5 );
  float up = q.y * 1.7 - 0.3;
  vec3 at = aFlame.xyz + vec3( 0.0, up * h * tall, 0.0 );
  at.xz += lean * h * max( 0.0, up ) * max( 0.0, up );
  vec3 look = at - uEye;
  vec3 side = normalize( vec3( - look.z, 0.0, look.x ) + 1e-6 );
  at += side * q.x * h * 1.1;
  vAt = vec2( q.x * 1.1, up );
  vLife = vec3( shiver, seed, draught );
  vLevel = aFlame.y > 5.0 ? uChandeliers : 1.0;
  gl_Position = uClip * vec4( at, 1.0 );
  vZ = gl_Position.w;
}`;
export const FLAME_FRAGMENT = /* glsl */ `${HEAD}
in vec2 vAt;
in vec3 vLife;
in float vLevel;
in float vZ;
out vec4 outColor;
uniform float uTime, uBright;
${AIR}
void main() {
  float y = vAt.y, t = uTime * 9.0 + vLife.y * 40.0;
  float x = vAt.x + 0.018 * sin( y * 11.0 - t ) * smoothstep( 0.2, 1.0, y );
  // the outline of a leaf: round below, drawn out to a point
  float u = clamp( y, 0.0, 1.0 );
  float w = 0.205 * pow( u + 0.035, 0.42 ) * pow( 1.0 - u, 0.72 ) * 1.55;
  float body = smoothstep( w, w * 0.45, abs( x ) ) * smoothstep( - 0.03, 0.02, y ) * smoothstep( 1.02, 0.82, y );
  float heart = smoothstep( w * 0.75, 0.0, abs( x ) ) * smoothstep( 0.12, 0.42, y ) * smoothstep( 1.0, 0.55, y );
  float wick = smoothstep( 0.10, 0.02, length( vec2( x * 1.6, y - 0.10 ) ) );
  vec3 c = mix( vec3( 1.0, 0.36, 0.06 ), vec3( 1.0, 0.66, 0.24 ), smoothstep( 0.0, 0.7, heart ) ) * body * ( 0.35 + 1.0 * smoothstep( 0.05, 0.45, y ) );
  c += vec3( 1.0, 0.80, 0.46 ) * heart * 1.5;
  c = mix( c, c * vec3( 0.35, 0.22, 0.2 ), wick * 0.85 );
  c += vec3( 0.05, 0.16, 0.85 ) * smoothstep( 0.24, 0.0, y ) * smoothstep( w * 1.25, w * 0.7, abs( x ) ) * smoothstep( - 0.05, 0.02, y ) * 0.22;
  // the glow of hot air round it
  float r = length( vec2( x, ( y - 0.42 ) * 0.62 ) );
  c += vec3( 1.0, 0.46, 0.14 ) * 0.055 * pow( max( 0.0, 1.0 - r / 0.42 ), 2.0 );
  float visible = before( vZ, 0.02 );
  outColor = vec4( c * uBright * vLevel * ( 1.0 + 0.12 * vLife.x ) * visible, visible > 0.0 ? 2.0 : 0.0 );
}`;
/** Dust that drifts by and lights up where the sun or a lamp catches it. */
export const moteVertex = ({ box, air }: Hall) => /* glsl */ `${HEAD}precision highp sampler3D;
precision highp sampler2DShadow;
in vec3 position;
in vec4 aMote;
uniform mat4 uClip, uShadeAt;
uniform vec3 uEye, uSunLight, uSun;
uniform float uTime, uLamps, uFar;
uniform vec2 uPixels;
uniform sampler2DShadow uShade;
uniform sampler2D uGlow;
${bath(box)}
out vec2 vAt;
out vec3 vC;
out float vZ;
void main() {
  float t = uTime + aMote.w * 100.0;
  vec3 box = vec3( 9.0, 6.0, 9.0 );
  vec3 at = aMote.xyz * box + vec3( 0.05 * t + 0.35 * sin( t * 0.13 + aMote.x * 40.0 ), - 0.012 * t + 0.25 * sin( t * 0.17 + aMote.z * 40.0 ), 0.03 * t + 0.35 * cos( t * 0.11 + aMote.y * 40.0 ) );
  at = uEye + ( fract( ( at - uEye ) / box + 0.5 ) - 0.5 ) * box;
  vec4 s = uShadeAt * vec4( at, 1.0 );
  float v = uSunLight.g > 0.003 ? textureLod( uShade, vec3( s.xy, s.z - 0.0002 ), 0.0 ) : 0.0;
  vec3 g = textureLod( uGlow, s.xy, 0.0 ).rgb;
  vec3 look = at - uEye; float d = length( look );
  float phase = 0.35 + 1.6 * pow( max( 0.0, 0.5 + 0.5 * dot( look / d, uSun ) ), 4.0 );
  vec3 l = bathed( ( at - vec3( ${vec(box.from)} ) ) / vec3( ${vec(box.size)} ), 1.0 ).rgb * uLamps;
  vec4 c = uClip * vec4( at, 1.0 );
  // smaller than a pixel it is only fainter
  float size = 0.0011 * ( 0.5 + aMote.w ), px = size / max( c.w, 0.05 ) * uFar * uPixels.y, big = max( px, 0.9 );
  vC = ( g * g * v * uSunLight * phase * 0.35 + l * 0.7 ) * min( 1.0, px * px / ( big * big ) ) * smoothstep( 4.4, 3.0, d ) * smoothstep( 0.25, 0.6, d ) * step( at.y, ${air.top.toFixed(1)} );
  // turning, it glints
  vC *= 0.6 + 0.8 * pow( 0.5 + 0.5 * sin( t * ( 1.0 + 3.0 * aMote.w ) ), 4.0 );
  vAt = position.xy;
  c.xy += position.xy * big * 2.0 / uPixels * c.w;
  vZ = c.w;
  gl_Position = vC.r + vC.g + vC.b < 1e-5 ? vec4( 2.0, 2.0, 2.0, 1.0 ) : c;
}`;
export const MOTE_FRAGMENT = /* glsl */ `${HEAD}
in vec2 vAt;
in vec3 vC;
in float vZ;
out vec4 outColor;
${AIR}
void main() { float r = dot( vAt, vAt ); outColor = vec4( vC * max( 0.0, 1.0 - r ) * before( vZ, 0.01 ), 0.0 ); }`;

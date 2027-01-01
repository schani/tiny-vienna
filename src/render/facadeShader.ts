import { MARBLE } from './domMarble';
import { opticalDepth } from './extinction';
import { OUTSIDE } from '../geometry/dom/outside';
import { FROM_CORNER, GRAIN, NOISE, RELIEF, SHINE } from './naveShader';
import { AO, HAND } from './navePasses';
import { PARS } from './shading';

/** Shaders for the outside of the cathedral, see facade.ts. Places are reckoned in the cathedral's own axes; the light grids of the city lie in the world. */

const WHAT = OUTSIDE.map((s, i) => `const int ${s.toUpperCase()} = ${i};`).join('\n');

/** niches and pinnacles are deeper than anything indoors */
export const AO_OUT = AO.replace('const float FAR = 1.5;', 'const float FAR = 3.2;').replace('const int WAYS = 2, STEPS = 8;', 'const int WAYS = 2, STEPS = 10;');
/** the depth of whatever lies in a dot, also where the last picture just missed it */
export const HAND_OUT = HAND.replace('float d = textureLod( tDepth, vAt, 0.0 ).r, z = metres( d );', `float d = 1.0;
  { ivec2 e = textureSize( tDepth, 0 ), o = ivec2( vAt * vec2( e ) ); for ( int y = - 1; y <= 1; y ++ ) for ( int x = - 1; x <= 1; x ++ ) d = min( d, texelFetch( tDepth, clamp( o + ivec2( x, y ), ivec2( 0 ), e - 1 ), 0 ).r ); }
  float z = metres( d );`).replace(', tMore;', ';').replace('col = ( col + textureLod( tMore, vAt, 0.0 ).rgb * uMore ) * uGain;', 'col *= uGain;');

/** floodlights round the cathedral, see facade.ts; tiles of their shadow map in a row */
export const LAMPS = 12, LAMP_ROW = 4;
export const FACADE = /* glsl */ `precision highp float;
precision highp int;
precision highp sampler3D;
precision highp usampler2D;
precision highp sampler2DShadow;
#define G_PAVED
in vec2 vAt;
layout( location = 0 ) out vec4 outColor;
uniform sampler2D tBase;
${MARBLE}
uniform usampler2D tNor;
uniform highp sampler2D tDepth;
uniform mat4 uWorld, uPlace, uClip;
uniform mat3 uLook;
uniform sampler2D uAo;
uniform sampler2DShadow uShade;
uniform mat4 uShadeAt;
uniform sampler2DShadow uLampShade;
uniform mat4 uLampAt[ ${LAMPS} ];
uniform vec4 uLampFrom[ ${LAMPS} ], uLampHue[ ${LAMPS} ];
uniform float uLampsLit;
uniform vec3 uEye, uSun, uFillTo, uFill, uSkyLight, uGroundLight, uFogColor;
uniform float uFrame, uWide, uWindows, uFog, uNight, uTexel;
uniform vec2 uPixels;
${GRAIN}
${WHAT}
${NOISE}
${FROM_CORNER}
${PARS}
const float PI = 3.14159265;
vec3 P, V, N;
float away, wide, chance;
vec3 stepX, stepY;
float dice( float k ) { return fract( chance + k * 0.61803399 ); }
${RELIEF}
${SHINE}

/** share of the sun that arrives */
float sunny( vec3 even ) {
  float c = dot( even, uSun );
  if ( c <= 0.0 ) return 0.0;
  vec4 s = uShadeAt * vec4( P + even * ( 0.02 + uTexel * ( 0.5 + 1.2 * ( 1.0 - c ) ) ), 1.0 );
  if ( any( lessThan( s.xyz, vec3( 0.0 ) ) ) || any( greaterThan( s.xyz, vec3( 1.0 ) ) ) ) return 1.0;
  float turn = 6.283 * dice( 2.0 ), sum = 0.0;
  vec2 r = 0.055 * vec2( length( vec3( uShadeAt[ 0 ].x, uShadeAt[ 1 ].x, uShadeAt[ 2 ].x ) ), length( vec3( uShadeAt[ 0 ].y, uShadeAt[ 1 ].y, uShadeAt[ 2 ].y ) ) );
  for ( int i = 0; i < 8; i ++ ) {
    float a = turn + float( i ) * 2.39996, d = sqrt( ( float( i ) + dice( 3.0 ) ) / 8.0 );
    sum += texture( uShade, vec3( s.xy + vec2( cos( a ), sin( a ) ) * d * r, s.z ) );
  }
  sum /= 8.0;
  if ( sum <= 0.0 ) return 0.0;
  // what is finer than that map: a short way toward the sun through the picture itself
  float reach = min( 0.45, 0.012 * away + 0.06 ), hit = 0.0;
  for ( int i = 0; i < 7; i ++ ) {
    float t = reach * ( float( i ) + dice( 8.0 ) ) / 7.0;
    vec4 q = uClip * vec4( P + even * ( 0.004 + 0.0012 * away ) + uSun * t, 1.0 );
    vec3 u = q.xyz / q.w * 0.5 + 0.5;
    if ( any( lessThan( u.xy, vec2( 0.0 ) ) ) || any( greaterThan( u.xy, vec2( 1.0 ) ) ) ) break;
    float seen = textureLod( tDepth, u.xy, 0.0 ).r;
    // how many metres that lies before the ray
    vec4 b = uWorld * vec4( vec3( u.xy, seen ) * 2.0 - 1.0, 1.0 );
    float d = distance( uEye, P + uSun * t ) - distance( uEye, b.xyz / b.w );
    if ( d > 0.006 + 0.0015 * away && d < 0.12 + 0.6 * t ) { hit = 1.0; break; }
  }
  return sum * ( 1.0 - hit );
}

/** light of the floodlights that arrives, with the shades of all that stands before it */
vec3 flooded( vec3 even, vec3 n ) {
  vec3 sum = vec3( 0.0 );
  vec3 at = P + even * ( 0.05 + 0.0006 * away );
  float turn = 6.283 * dice( 5.0 ), most = 0.0;
  vec3 best = vec3( 0.0 );
  int who = - 1;
  for ( int i = 0; i < ${LAMPS}; i ++ ) {
    vec3 to = uLampFrom[ i ].xyz - P;
    float d2 = dot( to, to );
    to *= inversesqrt( d2 );
    float c = dot( n, to ), flat_ = dot( even, to );
    if ( c <= 0.0 || flat_ <= 0.0 ) continue;
    vec4 q = uLampAt[ i ] * vec4( at + even * 0.10 * ( 1.0 - flat_ ), 1.0 );
    if ( q.w <= 0.0 ) continue;
    vec3 u = q.xyz / q.w;
    float rim = length( u.xy );
    if ( rim > 0.98 || u.z > 1.0 ) continue;
    vec2 tile = vec2( float( i % ${LAMP_ROW} ), float( i / ${LAMP_ROW} ) );
    float lit = 0.0;
    for ( int k = 0; k < 6; k ++ ) {
      float a = turn + float( k ) * 2.39996, r = sqrt( ( float( k ) + dice( 6.0 ) ) / 6.0 ) * 0.0032;
      vec2 o = clamp( ( u.xy + vec2( cos( a ), sin( a ) ) * r ) * 0.5 + 0.5, 0.002, 0.998 );
      lit += texture( uLampShade, vec3( ( tile + o ) / vec2( ${LAMP_ROW}.0, ${LAMPS / LAMP_ROW}.0 ), u.z * 0.5 + 0.5 ) );
    }
    vec3 e = uLampHue[ i ].rgb * ( uLampHue[ i ].a / d2 * c * lit / 6.0 * smoothstep( 0.98, 0.55, rim ) );
    sum += e;
    if ( e.g > most ) { most = e.g; best = e; who = i; }
  }
  if ( who >= 0 && most > 0.02 ) {
    // what is finer than that map, for the brightest of them
    vec3 to = normalize( uLampFrom[ who ].xyz - P );
    float reach = min( 0.6, 0.014 * away + 0.08 );
    for ( int i = 0; i < 7; i ++ ) {
      float t = reach * ( float( i ) + dice( 8.0 ) ) / 7.0;
      vec4 q = uClip * vec4( P + even * ( 0.004 + 0.0012 * away ) + to * t, 1.0 );
      vec3 u = q.xyz / q.w * 0.5 + 0.5;
      if ( any( lessThan( u.xy, vec2( 0.0 ) ) ) || any( greaterThan( u.xy, vec2( 1.0 ) ) ) ) break;
      vec4 b = uWorld * vec4( vec3( u.xy, textureLod( tDepth, u.xy, 0.0 ).r ) * 2.0 - 1.0, 1.0 );
      float d = distance( uEye, P + to * t ) - distance( uEye, b.xyz / b.w );
      if ( d > 0.006 + 0.0015 * away && d < 0.12 + 0.6 * t ) { sum -= best * 0.9; break; }
    }
  }
  return sum;
}

/** how far centuries of coal smoke have blackened the stone: the north tower was never cleaned, the west front has been */
float sooted( vec3 p ) {
  float s = p.z < 0.0 ? 0.40 : 0.36;
  if ( p.x > 36.0 ) s = 0.24;
  if ( p.z > 16.0 && p.x > 14.0 && p.x < 37.0 ) s = 0.46 + 0.14 * smoothstep( 30.0, 95.0, p.y );
  if ( p.z < - 16.0 && p.x > 14.0 && p.x < 37.0 ) s = p.y > 43.4 ? 0.2 : 0.9 - 0.4 * smoothstep( 28.0, 43.0, p.y );
  if ( p.x < - 18.0 ) s = 0.20;
  // the great portal has been cleaned with lasers
  if ( p.x < - 28.0 && abs( p.z - 0.8 ) < 7.0 && p.y < 12.0 ) s = 0.0;
  return s;
}

/** the nearest lead of a net of lozenges or squares: x distance in metres, yz which pane */
vec3 leads( vec2 q, vec2 size, bool skew ) {
  vec2 u = q / size;
  if ( skew ) u = vec2( u.x + u.y, u.x - u.y );
  vec2 i = floor( u ), f = u - i, e = min( f, 1.0 - f ) * ( skew ? size.x * size.y / length( size ) : 1.0 ) * ( skew ? vec2( 1.0 ) : size );
  return vec3( min( e.x, e.y ), i );
}

void main() {
  float deep = texelFetch( tDepth, ivec2( gl_FragCoord.xy ), 0 ).r;
  if ( deep >= 1.0 ) { outColor = vec4( 0.0 ); return; }
  vec4 base_ = texelFetch( tBase, ivec2( gl_FragCoord.xy ), 0 );
  uvec4 nor_ = texelFetch( tNor, ivec2( gl_FragCoord.xy ), 0 );
  vec4 h = uWorld * vec4( vec3( vAt, deep ) * 2.0 - 1.0, 1.0 );
  P = h.xyz / h.w;
  int stuff = int( base_.a * 255.0 + 0.5 );
  vec3 look = P - uEye;
  away = length( look );
  V = - look / away;
  chance = fract( 52.9829189 * fract( dot( gl_FragCoord.xy + 5.588238 * uFrame, vec2( 0.06711056, 0.00583715 ) ) ) );
  vec3 even = unfold( vec2( nor_.xy ) / 65535.0 * 2.0 - 1.0 );
  if ( dot( even, V ) < 0.0 ) even = dot( even, V ) < - 0.25 ? - even : normalize( even - dot( even, V ) * 1.01 * V );
  wide = uWide * away;
  {
    vec4 a = uWorld * vec4( vec3( vAt + vec2( 1.0 / uPixels.x, 0.0 ), deep ) * 2.0 - 1.0, 1.0 ), b = uWorld * vec4( vec3( vAt + vec2( 0.0, 1.0 / uPixels.y ), deep ) * 2.0 - 1.0, 1.0 );
    vec3 ra = a.xyz / a.w - uEye, rb = b.xyz / b.w - uEye;
    float nv = - max( 0.08, dot( even, V ) ) * away;
    stepX = ra * clamp( nv / min( - 1e-4, dot( ra, even ) ), 0.5, 2.0 ) - look;
    stepY = rb * clamp( nv / min( - 1e-4, dot( rb, even ) ), 0.5, 2.0 ) - look;
  }
  side_ = sideOf( even );
  bool scan = ( nor_.w & 1u ) == 1u;
  vec2 crest = scan ? vec2( float( nor_.z >> 8u ), float( nor_.z & 255u ) ) / 127.5 - 1.0 : vec2( 0.0 );
  float open_ = scan ? float( nor_.w >> 8u ) / 255.0 : 1.0;
  vec3 paint = base_.rgb * base_.rgb;
  wide = max( wide, 0.35 * ( length( stepX ) + length( stepY ) ) );
  Stuff_ s = Stuff_( paint, 0.88, 0.0, 0.04, vec3( 0.0 ), vec3( 0.0 ), 0.0, 0.0, 1.0, 0.0, 0.0 );
  vec3 across = normalize( vec3( - even.z, 0.0, even.x ) + vec3( 1e-5, 0.0, 0.0 ) );
  vec2 q = vec2( dot( P, across ), P.y );
  vec2 qx = vec2( dot( stepX, across ), stepX.y ), qy = vec2( dot( stepY, across ), stepY.y );
  #define RUN( k ) textureGrad( uGrain, vec3( q * ( k ) * 0.5, 0.0 ), qx * ( k ) * 0.5, qy * ( k ) * 0.5 )

  // near things stand in each other's light
  float ao = 1.0; vec3 bent = even;
  {
    vec2 size = vec2( textureSize( uAo, 0 ) ), at = vAt * size - 0.5, i = floor( at ), u = at - i;
    vec4 a = vec4( 0.0 ); float all = 0.0;
    for ( int k = 0; k < 4; k ++ ) {
      vec2 o = vec2( k & 1, k >> 1 ), c = clamp( i + o, vec2( 0.0 ), size - 1.0 ), w = mix( 1.0 - u, u, o ), at_ = ( c + 0.5 ) / size;
      vec4 g = uWorld * vec4( vec3( at_, textureLod( tDepth, at_, 0.0 ).r ) * 2.0 - 1.0, 1.0 );
      float f = ( w.x * w.y + 0.002 ) / ( 0.002 * away + 0.004 + abs( dot( g.xyz / g.w - P, even ) ) );
      a += texelFetch( uAo, ivec2( c ), 0 ) * f; all += f;
    }
    a /= all;
    ao = a.r;
    vec3 b = a.gba * 2.0 - 1.0;
    if ( dot( b, b ) > 0.1 ) bent = normalize( transpose( uLook ) * b );
  }
  if ( scan ) ao = min( ao, mix( 1.0, open_ * 1.05, 0.9 ) );

  mat3 turn = mat3( uPlace );
  vec3 W = ( uPlace * vec4( P, 1.0 ) ).xyz, nW = turn * even;
  vec4 sky = gOpenSky( W + nW * 1.3 );
  float above = P.y - 0.2, open = clamp( sky.y * 4.0, 0.0, 1.0 );
  vec4 cloud = grit( P, 0.055 ), patch_ = grit( P + 3.1, 0.31 );

  bool stone = stuff == STONE || stuff == BLOCK;
  float glassy = 0.0;
  if ( stone ) {
    if ( stuff == BLOCK ) {
      Laid l = laid( q / 1.35 );
      l.joint *= 1.35;
      // one quarry for centuries; now and then a stone put in later, paler, and one that took more smoke
      vec3 tone = mix( vec3( 0.95, 0.97, 1.0 ), vec3( 1.05, 1.0, 0.92 ), l.stone.y );
      tone *= mix( 0.91, 1.07, l.stone.x ) * ( l.stone.z > 0.94 ? vec3( 0.85, 0.83, 0.80 ) : l.stone.z < 0.05 ? vec3( 1.11, 1.08, 1.03 ) : vec3( 1.0 ) );
      s.base *= tone * ( 1.0 + 0.30 * ( patch_.r - 0.5 ) + 0.26 * ( grit( P + 9.0 * l.stone, 1.3 ).r - 0.5 ) );
      float ragged = l.joint + 0.0045 * ( grit( P, 4.0 ).r - 0.5 ) + 0.005 * ( grit( P, 17.0 ).g - 0.5 ) + 0.004 * ( grit( P, 53.0 ).b - 0.5 ), soft = max( wide * 0.7, 0.0008 );
      float gap = ( 1.0 - smoothstep( 0.0042 - soft, 0.0042 + soft, ragged ) ) * clamp( max( 0.0084 / soft, 0.8 * smoothstep( 110.0, 25.0, away ) ), 0.0, 1.0 ), brink = 1.0 - smoothstep( 0.0, max( 0.022, 1.3 * wide ), ragged );
      vec2 e = - l.way * brink * ( 1.0 - gap ) * 0.6 * clamp( 0.02 / wide, 0.0, 1.0 );
      s.slope += across * e.x + vec3( 0.0, e.y, 0.0 );
      // each stone lies a little otherwise than the next
      s.slope += ( across * ( l.stone.y - 0.5 ) + vec3( 0.0, l.stone.z - 0.5, 0.0 ) ) * 0.07;
      s.base = mix( s.base * ( 1.0 + 0.10 * brink * ( 1.0 - gap ) ), s.base * vec3( 0.42, 0.40, 0.38 ), gap * 0.8 );
    } else {
      s.base *= 1.0 + 0.30 * ( patch_.r - 0.5 );
      if ( ! scan ) {
        // carved members are put together of pieces, each from another block
        float r = floor( q.y / 0.74 ), y0 = r * 0.74 + 0.2 * hash( vec2( r, 9.0 ) );
        if ( q.y < y0 ) { r -= 1.0; y0 = r * 0.74 + 0.2 * hash( vec2( r, 9.0 ) ); }
        float y1 = ( r + 1.0 ) * 0.74 + 0.2 * hash( vec2( r + 1.0, 9.0 ) );
        vec3 b = hash3( vec2( r, floor( ( P.x + P.z ) * 0.9 ) ) );
        s.base *= mix( vec3( 0.96, 0.97, 1.0 ), vec3( 1.04, 1.0, 0.94 ), b.y ) * mix( 0.90, 1.08, b.x );
        float j = min( q.y - y0, y1 - q.y ) + 0.004 * ( grit( P, 11.0 ).r - 0.5 ), soft = max( wide * 0.7, 0.0008 );
        s.base *= 1.0 - 0.4 * ( 1.0 - smoothstep( 0.0025 - soft, 0.0025 + soft, j ) ) * clamp( max( 0.005 / soft, 0.5 * smoothstep( 60.0, 15.0, away ) ), 0.0, 1.0 ) * step( abs( even.y ), 0.6 );
      }
    }
    s.base = mix( vec3( dot( s.base, vec3( 0.3, 0.55, 0.15 ) ) ), s.base, 0.78 ) * vec3( 0.92, 0.915, 0.925 );
    // Rain runs down in long fingers and keeps clean what it washes; where none gets, coal smoke has made black crusts, thickest in the hollows
    float finger = 0.50 * RUN( vec2( 0.47, 0.021 ) ).r + 0.30 * RUN( vec2( 1.9, 0.052 ) ).r + 0.20 * RUN( vec2( 6.3, 0.17 ) ).r - 0.5;
    finger *= smoothstep( 0.95, 0.5, abs( even.y ) );
    float soot = sooted( P ), hollow = 1.0 - ao;
    float wet_ = clamp( 0.35 + 0.65 * even.y, 0.0, 1.0 ) * ( 0.4 + 0.6 * open );
    float crust = smoothstep( 0.30, 1.0, hollow * 0.95 + 0.55 * soot - 0.55 * wet_ + 1.5 * finger + 0.55 * ( cloud.r - 0.5 ) + 0.25 * ( patch_.g - 0.5 ) + 0.34 * smoothstep( - 0.25, - 0.8, even.y ) );
    // cleaned, and light from the square's bright paving finds its way in
    bool portal = P.x < - 24.0 && abs( P.z - 0.8 ) < 5.0 && P.y < 12.0;
    if ( portal ) { crust *= 0.3; ao = 0.45 + 0.55 * ao; s.glow += s.base * ao * uSkyLight * 0.16 * smoothstep( - 30.6, - 28.0, P.x ); }
    float grey = dot( s.base, vec3( 0.3, 0.55, 0.15 ) );
    float trail = smoothstep( 0.03, 0.19, finger );
    s.base *= mix( vec3( 1.0 ), vec3( 0.60, 0.565, 0.52 ), trail * ( 0.35 + 0.6 * soot ) );
    s.base = mix( s.base, vec3( grey ) * vec3( 0.30, 0.275, 0.245 ), crust * ( 0.40 + 0.6 * soot ) );
    s.base *= 1.0 + 0.24 * smoothstep( - 0.02, - 0.2, finger ) * wet_ * ( 1.0 - crust );
    if ( scan ) s.base *= mix( vec3( 0.95 ), vec3( 0.46, 0.43, 0.39 ), clamp( - crest.x * 0.55 - crest.y * 0.45, 0.0, 1.0 ) ) * ( 1.0 + 0.22 * clamp( crest.x * 0.6 + crest.y * 0.3, 0.0, 1.0 ) );
    // the street splashes knee-high, hands and shoulders polish; lichen where it stays damp
    s.base *= mix( 0.66, 1.0, smoothstep( 0.0, 1.5, above + 0.9 * ( patch_.r - 0.5 ) + 1.2 * finger ) );
    float moss = smoothstep( 0.45, 0.9, even.y + 0.5 * ( patch_.g - 0.5 ) ) * smoothstep( 0.4, 0.62, cloud.g * 0.5 + patch_.r * 0.5 );
    s.base = mix( s.base, grey * vec3( 0.52, 0.53, 0.38 ), 0.6 * moss );
    s.rough = 0.92;
    s.polish = 0.03;
    endless( s, 0.22, 0.42, 0.4 );
    // worn places as large as a hand, where the skin of the stone has come off
    float scaled = smoothstep( 0.60, 0.68, grit( P + 5.7, 0.73 ).r * 0.6 + patch_.g * 0.4 );
    s.base *= 1.0 + 0.16 * scaled;
  } else if ( stuff == GLASS ) {
    // paint tells how a window is leaded, see OutKit.pane
    float code = base_.r / max( 0.01, base_.g );
    int kind = code < 1.4 ? 0 : code < 2.35 ? 1 : 2;
    vec3 l = kind == 0 ? leads( q + vec2( 0.0, 0.13 * hash( vec2( floor( q.x / 0.19 ), 4.0 ) ) ), vec2( 0.19, 0.27 ), false ) : kind == 1 ? leads( q, vec2( 0.13, 0.17 ), true ) : leads( q, vec2( 0.15, 0.19 ), false );
    // iron bars across, a hand's breadth apart as wide as a field of glass
    float bar = abs( fract( q.y / 0.92 ) - 0.5 ) * 0.92;
    bar = 0.46 - bar;
    float soft = max( wide * 0.6, 0.0008 );
    float lead = ( 1.0 - smoothstep( 0.005 - soft, 0.005 + soft, l.x ) ) * clamp( 0.010 / soft, 0.0, 1.0 ), iron = ( 1.0 - smoothstep( 0.016 - soft, 0.016 + soft, bar ) ) * clamp( 0.032 / soft, 0.0, 1.0 );
    vec3 d = hash3( l.yz + 17.0 * float( kind ) );
    vec3 hue = kind == 0 ? ( d.x < 0.22 ? vec3( 0.5, 0.10, 0.08 ) : d.x < 0.46 ? vec3( 0.08, 0.14, 0.46 ) : d.x < 0.6 ? vec3( 0.52, 0.38, 0.09 ) : d.x < 0.7 ? vec3( 0.08, 0.30, 0.14 ) : vec3( 0.30, 0.30, 0.27 ) )
      : kind == 1 ? mix( vec3( 0.34, 0.42, 0.44 ), vec3( 0.52, 0.52, 0.44 ), d.y ) : mix( vec3( 0.40, 0.44, 0.42 ), vec3( 0.54, 0.50, 0.40 ), d.y );
    // behind it lies the dark church; dust on the panes catches some light
    s.base = mix( hue * 0.03 + 0.006, vec3( 0.040, 0.039, 0.037 ) * ( kind == 1 ? 2.2 : 1.0 ), 0.35 + 0.35 * patch_.r ) * ( 0.7 + 0.6 * d.z );
    s.rough = 0.10 + 0.10 * d.z;
    s.polish = 0.045;
    s.slope = ( across * ( d.x - 0.5 ) + vec3( 0.0, d.y - 0.5, 0.0 ) ) * 0.075 + back( grit( P, 2.3 ).ba - 0.5 ) * 0.05;
    glassy = 1.0;
    float dull = max( lead, iron );
    s.base = mix( s.base, vec3( 0.030, 0.029, 0.028 ), dull );
    s.rough = mix( s.rough, 0.7, dull );
    glassy *= 1.0 - dull;
    // lamps within
    vec3 warm = vec3( 1.0, 0.56, 0.20 ) * mix( vec3( 1.0 ), hue / dot( hue, vec3( 0.3, 0.55, 0.15 ) ) * ( 0.55 + 0.45 * d.y ), kind == 0 ? 0.26 : 0.2 ) * ( kind == 0 ? 0.34 : 0.55 );
    s.glow = warm * uWindows * ( 0.09 + 0.07 * d.z ) * ( 0.6 + 0.8 * cloud.r ) * ( 1.0 - dull );
  } else if ( stuff == SHEET ) {
    s.base *= 1.0 + 0.3 * ( cloud.r - 0.5 ) + 0.2 * ( patch_.r - 0.5 );
    float seam = abs( fract( q.x / 0.6 ) - 0.5 ) * 0.6, soft = max( wide * 0.7, 0.001 );
    seam = 0.3 - seam;
    s.base *= 1.0 - 0.35 * ( 1.0 - smoothstep( 0.012 - soft, 0.012 + soft, seam ) ) * clamp( 0.024 / soft, 0.0, 1.0 );
    s.rough = 0.6; s.metal = 0.25;
    endless( s, 0.08, 0.2, 4.0 );
  } else if ( stuff == GILT ) {
    s.metal = 1.0; s.rough = 0.30 + 0.2 * patch_.r; s.base = max( s.base, vec3( 0.72, 0.47, 0.16 ) ) * ( 0.85 + 0.3 * patch_.g );
    endless( s, 0.06, 0.1, 6.0 );
  } else if ( stuff == WOOD ) {
    vec4 g = flatGrain( q * vec2( 9.0, 0.7 ), qx * vec2( 9.0, 0.7 ), qy * vec2( 9.0, 0.7 ) );
    s.base *= 0.75 + 0.5 * g.r; s.slope += across * ( g.b - 0.5 ) * 0.4; s.rough = 0.62;
    endless( s, 0.12, 0.2, 6.0 );
  } else if ( stuff == MEMORIAL ) {
    s.rough = .78;
    if ( uCarving > 0. && away < 14. ) {
      vec3 cut = engraving( P, stepX, stepY ) * uCarving * ( 1. - smoothstep( 9., 14., away ) );
      s.slope += vec3( 0., -cut.y, cut.x );
      s.base *= ( 1. + cut.z ) * ( 1. + cut.z );
    }
  } else if ( stuff == TILE ) {
    s.rough = 0.45; s.base *= 0.9 + 0.2 * patch_.r;
  } else if ( stuff == GLOOM ) {
    s.base *= 0.5; s.rough = 0.95;
  } else {
    s.rough = 0.72;
    s.base *= 1.0 + 0.3 * ( patch_.r - 0.5 );
    endless( s, 0.16, 0.25, 4.0 );
  }

  // weather
  float up = clamp( even.y, 0.0, 1.0 ), gloss = 0.0;
  if ( gWet > 0.0 && glassy < 0.5 ) {
    float wet = gWet * mix( 0.55, 1.0, up ) * smoothstep( 0.05, 0.35, open ) * ( 0.4 + 0.6 * ao );
    s.base *= 1.0 - 0.45 * wet;
    s.rough = mix( s.rough, 0.34, 0.7 * wet );
  }
  if ( gSnow > 0.0 ) {
    float lie = smoothstep( 0.42, 0.72, up ) * smoothstep( 0.10, 0.45, open ) * smoothstep( 0.35, 0.7, ao + 0.4 * ( patch_.r - 0.5 ) );
    float cover = lie * smoothstep( 1.0 - gSnow, 1.35 - gSnow, lie * 0.85 + patch_.g * 0.35 );
    // some sticks to the wind's side
    cover = max( cover, gSnow * 0.35 * smoothstep( 0.56, 0.7, patch_.r * 0.5 + grit( P, 1.9 ).r * 0.5 ) * smoothstep( - 0.1, 0.5, - even.x + 0.4 * even.y ) * open );
    s.base = mix( s.base, vec3( 0.86, 0.90, 0.98 ), cover );
    s.slope *= 1.0 - 0.6 * cover;
    s.metal *= 1.0 - cover;
  }
  s.rough = clamp( s.rough, 0.05, 1.0 );
  vec3 slope = s.slope - even * dot( s.slope, even );
  vec3 n = normalize( even - slope );
  if ( dot( n, V ) < 0.02 ) n = normalize( n + V * ( 0.03 - dot( n, V ) ) );
  N = n;

  // light from sky, street and lamps out of the city's grids, from where nothing stands in its way
  vec3 toward = normalize( mix( n, bent + ( n - even ), 0.55 * ( 1.0 - ao ) + 0.15 ) );
  vec3 soft = gIndirect( W, turn * toward, sky, uSkyLight, uGroundLight ) / PI;
  soft += uFill * max( 0.0, dot( n, uFillTo ) ) / PI;
  if ( uLampsLit > 0.0 ) {
    vec3 e = flooded( even, n ) * uLampsLit;
    // and what the bright paving and the houses across throw back
    e += vec3( 1.0, 0.92, 0.76 ) * uLampsLit * 0.16 * ( 0.55 - 0.45 * n.y ) * exp( - max( above, 0.0 ) / 26.0 );
    soft += e / PI;
  }

  vec3 diffuse = s.base * ( 1.0 - s.metal );
  vec3 many = max( vec3( ao ), ( ( ( ao * ( 2.0404 * diffuse - 0.3324 ) ) + ( - 4.7951 * diffuse + 0.6417 ) ) * ao + ( 2.7552 * diffuse + 0.6903 ) ) * ao );
  vec3 f0 = mix( vec3( s.polish ), s.base, s.metal );
  lit = soft * many;
  shine = vec3( 0.0 );
  vec3 sunLight = gSunLight * gCloud( W.xz );
  if ( sunLight.g > 0.001 ) { float sun = sunny( even ); if ( sun > 0.0 ) shineOn( s, n, uSun, sunLight * sun / PI, 0.01, f0 ); }

  vec3 r = reflect( - V, n ), rW = turn * r;
  float nv = clamp( dot( n, V ), 0.0, 1.0 );
  vec3 F = f0 + ( max( vec3( 1.0 - s.rough ), f0 ) - f0 ) * pow( 1.0 - nv, 5.0 );
  float occl = clamp( pow( nv + ao, exp2( - 16.0 * s.rough - 1.0 ) ) - 1.0 + ao, 0.0, 1.0 ) * clamp( 1.0 + 1.4 * dot( r, even ), 0.0, 1.0 );
  vec3 seen = gSkyImage( rW, s.rough ) * mix( 0.2, 1.0, gSeen( sky, rW ) );
  if ( glassy > 0.0 ) {
    // roofs of the square stand between the panes and the sky
    float roofs = 0.20 + 0.10 * hash( floor( rW.xz * 14.0 ) ) ;
    seen *= mix( 0.22, 1.0, smoothstep( roofs - 0.05, roofs + 0.05, rW.y - above * 0.012 ) );
  }
  shine += seen * F * occl;
  vec3 c = diffuse * lit + shine + s.glow;
  c = mix( c, uFogColor, 1.0 - exp( - ${opticalDepth('uFog', 'away')} ) );
  if ( any( isnan( c ) ) || any( isinf( c ) ) ) c = vec3( 0.0 );
  outColor = vec4( clamp( c, 0.0, 400.0 ), 1.0 );
}`;

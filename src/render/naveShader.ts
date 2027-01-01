import { CLUSTER_POSITION } from './clusterCorners';
import { SLAB_GLSL } from './slabs';
import { DETAIL_UV } from './domDetail';
import type { Box, Hall } from './hall';

/**
 * Shaders for the inside of a hall, see nave.ts. Everything is reckoned in the hall's own axes, in metres. Shapes are first
 * drawn as what they are, colour, stuff and direction; then every pixel is lit once, however many triangles lie in it.
 */

const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
const limit = (v: number | string) => (typeof v === 'number' ? f(v) : v);
export const vec = (v: readonly number[]) => `vec3( ${v.map(f).join(', ')} )`;
const what = (stuff: readonly string[]) => stuff.map((s, i) => `const int ${s.toUpperCase()} = ${i};`).join('\n');

/** Looks up the baked light. A Mac allows a program 16 pictures and no more, so those that belong together lie in one, one behind the other. */
export const bath = (box: Box) => /* glsl */ `
precision highp sampler3D;
uniform sampler3D uBath;
/** k: 0 light of the sky, 1 of the lamps, 2 and 3 where they come from */
vec4 bathed( vec3 c, float k ) { return texture( uBath, vec3( c.xy, ( clamp( c.z, ${0.5}/${box.cells[2]}.0, 1.0 - 0.5/${box.cells[2]}.0 ) + k ) * 0.25 ) ); }`;
/** noise in layer 0, repeated twice each way, relief in layer 1 */
export const GRAIN = /* glsl */ `
precision highp sampler2DArray;
uniform sampler2DArray uGrain;`;

export const NOISE = /* glsl */ `
float hash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
vec3 hash3( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) ); q += dot( q, q.yxz + 33.33 ); return fract( ( q.xxy + q.yzz ) * q.zyx ); }
`;
const STAIN = /* glsl */ `
// a picture of a window, taken in a museum, is paler than light that comes through the glass itself
vec3 stain( vec3 c ) { float l = dot( c, vec3( 0.3, 0.55, 0.15 ) ); return pow( max( mix( vec3( l ), c, 1.12 ), 0.0 ), vec3( 1.55 ) ) * 1.15; }
`;

/** how many lamps a cell of the grid that tells which of them reach a place may name */
export const MOST = 12;
/** pixels of the picture that holds the shadows of the lamps */
export const ATLAS = 4096;

export const FROM_CORNER = /* glsl */ `
vec3 unfold( vec2 o ) { vec3 v = vec3( o, 1.0 - abs( o.x ) - abs( o.y ) ); if ( v.z < 0.0 ) v.xy = ( 1.0 - abs( v.yx ) ) * vec2( v.x < 0.0 ? - 1.0 : 1.0, v.y < 0.0 ? - 1.0 : 1.0 ); return normalize( v ); }
vec2 fold( vec3 n ) { vec2 p = n.xy / ( abs( n.x ) + abs( n.y ) + abs( n.z ) ); return n.z < 0.0 ? ( 1.0 - abs( p.yx ) ) * vec2( p.x < 0.0 ? - 1.0 : 1.0, p.y < 0.0 ? - 1.0 : 1.0 ) : p; }
`;
// A smoothed normal can lean just beyond the silhouette. Keep it tangent
// there, but turn a two-sided surface over for both lighting and occlusion.
export const FACING = /* glsl */ `
vec3 facingNormal( vec3 n, vec3 v ) {
  float c = dot( n, v );
  return c < -0.25 ? -n : c < 0.0 ? normalize( n - 1.01 * c * v ) : n;
}
`;
export const SHAPE_VERTEX = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
${CLUSTER_POSITION}
layout( location = 1 ) in vec2 aNor;
layout( location = 2 ) in vec4 aCol;
uniform mat4 uClip, uPlace;
uniform vec4 uTint;
out vec3 vN;
out vec4 vC;
out float vHigh;
flat out int vStuff;
${FROM_CORNER}
void main() {
  vec3 aAt = clusterPosition();
  vN = mat3( uPlace ) * unfold( aNor );
  vC = aCol;
  vHigh = aAt.y;
  vStuff = uTint.a < 0.0 ? int( aCol.a * 255.0 + 0.5 ) : int( uTint.a );
  gl_Position = uClip * ( uPlace * vec4( aAt, 1.0 ) );
}`;
export const SHAPE_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec3 vN;
in vec4 vC;
in float vHigh;
flat in int vStuff;
uniform vec4 uTint;
uniform float uCut;
layout( location = 0 ) out vec4 oBase;
layout( location = 1 ) out uvec4 oNor;
${FROM_CORNER}
void main() {
  if ( vHigh < uCut ) discard;
  bool scan = uTint.a >= 0.0;
  oBase = vec4( scan ? sqrt( uTint.rgb ) : vC.rgb, float( vStuff ) / 255.0 );
  uvec3 r = uvec3( clamp( vC.rgb, 0.0, 1.0 ) * 255.0 + 0.5 );
  oNor = uvec4( uvec2( ( fold( normalize( vN + 1e-7 ) ) * 0.5 + 0.5 ) * 65535.0 + 0.5 ), scan ? r.r * 256u + r.g : 32896u, scan ? r.b * 256u + 1u : 65280u );
}`;
/** the same for a hall with books: of a spine it keeps which one it is and the place on it, see `BOOK_` */
export const withBooks = (code: string, { stuff }: Hall): string => {
  const is = `vStuff == ${stuff.indexOf('book')}`;
  const c = code
    .replace('flat out int vStuff;', 'flat out int vStuff;\nflat out float vKind;').replace('  vHigh = aAt.y;', '  vHigh = aAt.y;\n  vKind = aCol.r;')
    .replace('flat in int vStuff;', 'flat in int vStuff;\nflat in float vKind;');
  return c.includes('oNor') ? c.replace(/\}$/, `  if ( ${is} ) { oBase.r = vKind; oNor.zw = uvec2( clamp( vC.gb, 0.0, 1.0 ) * 65534.0 ) & 0xfffeu; }\n}`) : c;
};
export const DEPTH_FRAGMENT = `#version 300 es
precision mediump float;
void main() {}`;
/** paintings and inscriptions, which have a place on the sheet of pictures */
export const PICTURE_VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout( location = 0 ) in vec3 aAt;
layout( location = 1 ) in vec3 aNor;
layout( location = 2 ) in vec2 aUv;
layout( location = 3 ) in vec2 aWhat;
uniform mat4 uClip;
out vec3 vN;
out vec2 vUv;
out vec2 vWhat;
out vec3 vDetail;
${DETAIL_UV}
void main() { vDetail = detailUv(aUv); vN = aNor; vUv = aUv; vWhat = aWhat; gl_Position = uClip * vec4( aAt, 1.0 ); }`;
export const PICTURE_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec3 vN;
in vec2 vUv;
in vec2 vWhat;
uniform sampler2D uSheet, uPrint, uChoir, uAisles, uChapel, uIcon;
uniform float uIconBlend, uPreviewReady;
uniform sampler2D uPreview;
uniform vec4 uDetail;
in vec3 vDetail;
layout( location = 0 ) out vec4 oBase;
layout( location = 1 ) out uvec4 oNor;
${FROM_CORNER}
${SLAB_GLSL}
// Rectangles counted from the foot of the flipped preview. The library
// has one sheet of its own and uses the full rectangle.
vec3 preview(vec2 uv,vec3 rect,vec3 fallback) {
  if (uPreviewReady<.5) return fallback;
  if (uSlabs<0.) return texture(uPreview,uv).rgb;
  vec2 q=vec2(0.,rect.z)+clamp(uv*rect.xy,vec2(.5),rect.xy-.5);
  return texture(uPreview,q/vec2(256.,792.)).rgb;
}
void main() {
  vec3 surfaceN = normalize(vN);
  vec3 color;
  if (vUv.x >= 3.0) {
    color = mix(preview(vUv-vec2(3,0),vec3(200.,128.,0.),vec3(0.13, 0.067, 0.033)), texture(uIcon, vUv - vec2(3,0)).rgb, uIconBlend);
  } else if (vUv.x > 2.0) {
    color = mix(preview(vUv-vec2(2,0),vec3(128.,154.,128.),vec3(0.17, 0.12, 0.085)), texture(uChapel, vUv - vec2(2,0)).rgb, uDetail.w);
  } else if (vUv.x > 1.0) {
    color = mix(preview(vUv-vec2(1,0),vec3(256.,510.,282.),vec3(0.84, 0.77, 0.64)), texture(uPrint, vUv - vec2(1,0)).rgb, uDetail.x);
  } else {
    color = texture(uSheet, vUv).rgb;
    if (vDetail.z < -.5 && uSlabs >= 0. && abs(vWhat.x-18.) < .5) color = inscription(vDetail, surfaceN);
    else if (vDetail.z > 1.5 && uDetail.z > 0.0) color = mix(color, texture(uAisles, vDetail.xy).rgb, uDetail.z);
    else if (vDetail.z > 0.5 && vDetail.z < 1.5 && uDetail.y > 0.0) color = mix(color, texture(uChoir, vDetail.xy).rgb, uDetail.y);
  }
  oBase = vec4( sqrt( color * vWhat.y ), vWhat.x / 255.0 );
  oNor = uvec4( uvec2( ( fold( surfaceN ) * 0.5 + 0.5 ) * 65535.0 + 0.5 ), 32896u, 65280u );
}`;
/** what the sun sees of the stained windows, which are on that sheet, too */
export const through = ({ stuff }: Hall) => /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec3 vN;
in vec2 vUv;
in vec2 vWhat;
uniform sampler2D uSheet;
layout( location = 0 ) out vec4 outColor;
${what(stuff)}
${STAIN}
void main() {
  if ( int( vWhat.x + 0.5 ) != STAINED ) discard;
  outColor = vec4( sqrt( min( stain( texture( uSheet, vUv ).rgb * vWhat.y ) * 1.6, 1.0 ) ), 1.0 );
}`;
/** what the sun sees of the windows: the colour that comes through */
export const GLASS_VERTEX = SHAPE_VERTEX.replace('flat out int vStuff;', 'flat out int vStuff;\nout vec3 vP;').replace('gl_Position =', 'vP = aAt;\n  gl_Position =');
export const glass = ({ stuff, glsl }: Hall) => /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec3 vN;
in vec4 vC;
in vec3 vP;
flat in int vStuff;
layout( location = 0 ) out vec4 outColor;
${what(stuff)}
${NOISE}
${glsl.panes}
void main() {
  vec3 n = normalize( vN );
  vec2 q = vec2( dot( vP.xz, normalize( vec2( - n.z, n.x ) + 1e-5 ) ), vP.y );
  vec4 c = mosaic( q, 0.03, vC.rgb * vC.rgb );
  outColor = vec4( sqrt( min( c.rgb * c.w, 1.0 ) ), 1.0 );
}`;

/** a passage over the whole picture */
export const WHOLE = /* glsl */ `
in vec3 position;
out vec2 vAt;
void main() { vAt = position.xy * 0.5 + 0.5; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`;

/** grain without end, squared stones; needs P, wide, stepX, stepY and dice */
export const RELIEF = /* glsl */ `
// ---------------------------------------------------------------- surfaces

/** the two axes along which a face is painted; where it lies between, chance decides from pixel to pixel */
int side_;
int sideOf( vec3 n ) { vec3 a = n * n; a *= a; a *= a; float r = dice( 1.0 ) * ( a.x + a.y + a.z ); return r < a.x ? 0 : r < a.x + a.y ? 1 : 2; }
vec2 onto( vec3 p ) { return side_ == 0 ? p.zy : side_ == 1 ? p.xz : p.xy; }
vec3 back( vec2 g ) { return side_ == 0 ? vec3( 0.0, g.y, g.x ) : side_ == 1 ? vec3( g.x, 0.0, g.y ) : vec3( g, 0.0 ); }
vec4 grit( vec3 p, float s ) { s *= 0.5; return textureGrad( uGrain, vec3( onto( p ) * s, 0.0 ), onto( stepX ) * s, onto( stepY ) * s ); }
vec4 flatGrain( vec2 q, vec2 dx, vec2 dy ) { return textureGrad( uGrain, vec3( q * 0.5, 0.0 ), dx * 0.5, dy * 0.5 ); }
// A rotating tangent multiplies the apparent frequency by distance from
// the origin / shaft radius. Use fixed projections with matching gradients.
float rainPlane( vec2 p, vec2 dx, vec2 dy ) {
  vec2 a = vec2( 0.47, 0.021 ), b = vec2( 1.9, 0.052 ), c = vec2( 6.3, 0.17 );
  return 0.50 * flatGrain( p * a, dx * a, dy * a ).r + 0.30 * flatGrain( p * b, dx * b, dy * b ).r + 0.20 * flatGrain( p * c, dx * c, dy * c ).r - 0.5;
}
float rainFingers( vec3 n ) {
  float k = smoothstep( 0.12, 0.88, n.x * n.x );
  float a = k < 1.0 ? rainPlane( P.xy, stepX.xy, stepY.xy ) : 0.0;
  float b = k > 0.0 ? rainPlane( P.zy, stepX.zy, stepY.zy ) : 0.0;
  return mix( a, b, k ) * ( 1.0 - smoothstep( 0.5, 0.95, abs( n.y ) ) );
}
/** height and slope of rough ground, tiling every 1 / s metres */
vec4 rough_( vec3 p, float s ) { vec4 r = textureGrad( uGrain, vec3( onto( p ) * s, 1.0 ), onto( stepX ) * s, onto( stepY ) * s ); return vec4( r.r - 0.5, ( r.gb - 0.5 ) * 2.0, r.a - 0.5 ); }

struct Stuff_ { vec3 base; float rough, metal, polish; vec3 slope; vec3 glow; float wax, thick, soil, under, sheen; };

/** Detail that never ends: whatever the distance, there is grain a few pixels wide, and the one before it, each fading over into the next.
 *  Slopes stay the same from one size to the next, as with broken stone. */
void endless( inout Stuff_ s, float strong, float tone, float from ) {
  float k = log2( 1.0 / max( wide * 90.0, 1e-5 ) ), i = floor( k ), f = k - i;
  vec4 a = vec4( 0.0 );
  for ( int q = 0; q < 3; q ++ ) {
    float o = i - float( q ), size = exp2( o );
    if ( size < from ) break;
    float w = q == 0 ? f : q == 2 ? 1.0 - f : 1.0;
    a += rough_( P + 3.7 * mod( o, 7.0 ), size ) * w;
  }
  s.slope += back( a.yz ) * strong;
  s.base *= max( 0.0, 1.0 + a.x * tone );
  s.rough = clamp( s.rough + a.w * tone * 0.35, 0.03, 1.0 );
}

/** A wall of squared stones in rows of uneven height, no two joints above each other. x: to the nearest joint, y: number of the stone */
struct Laid { float joint; vec3 stone; vec2 in_; vec2 way; };
float course( float i ) { return 0.31 * i + 0.075 * ( hash( vec2( i, 3.7 ) ) - 0.5 ); }
Laid laid( vec2 q ) {
  float r = floor( q.y / 0.31 );
  if ( q.y < course( r ) ) r -= 1.0; else if ( q.y >= course( r + 1.0 ) ) r += 1.0;
  float y0 = course( r ), y1 = course( r + 1.0 );
  // each row has stones of a length of its own; a joint may move by a third of that, so that the one meant is this or a neighbour
  float len = mix( 0.46, 0.86, hash( vec2( r, 11.0 ) ) ), x = q.x / len + 7.31 * hash( vec2( r, 5.0 ) ), c = floor( x );
  #define EDGE( k ) ( ( k ) + 0.62 * ( hash( vec2( k, r ) ) - 0.5 ) )
  if ( x < EDGE( c ) ) c -= 1.0; else if ( x >= EDGE( c + 1.0 ) ) c += 1.0;
  float x0 = EDGE( c ), x1 = EDGE( c + 1.0 );
  vec4 d = vec4( ( x - x0 ) * len, ( x1 - x ) * len, q.y - y0, y1 - q.y );
  Laid l;
  l.joint = min( min( d.x, d.y ), min( d.z, d.w ) );
  l.stone = hash3( vec2( c, r + 57.0 ) );
  l.in_ = d.xz;
  l.way = l.joint == d.x ? vec2( 1.0, 0.0 ) : l.joint == d.y ? vec2( - 1.0, 0.0 ) : l.joint == d.z ? vec2( 0.0, 1.0 ) : vec2( 0.0, - 1.0 );
  return l;
}
`;

export const SHINE = /* glsl */ `
vec3 lit, shine;
/** light of one direction on the surface; c is what falls on a face turned to it, over pi */
void shineOn( Stuff_ s, vec3 n, vec3 l, vec3 c, float size, vec3 f0 ) {
  float nl = dot( n, l );
  // through wax and skin light comes round the edge
  float around_ = s.wax * 0.5;
  float d = max( 0.0, ( nl + around_ ) / ( ( 1.0 + around_ ) * ( 1.0 + around_ ) ) );
  lit += c * d * mix( vec3( 1.0 ), vec3( 1.0, 0.72, 0.42 ) * 1.2, s.wax * ( 1.0 - max( 0.0, nl ) ) );
  if ( nl <= 0.0 ) return;
  vec3 h = normalize( l + V );
  float a = max( 0.0016, s.rough * s.rough ), wider = clamp( a + size * 0.5, 0.0, 1.0 ), a2 = wider * wider;
  float nh = max( 0.0, dot( n, h ) ), nv = max( 0.02, dot( n, V ) ), q = nh * nh * ( a2 - 1.0 ) + 1.0;
  float keep = a / wider;
  float D = a2 / ( PI * q * q ) * keep * keep;
  float k = ( s.rough + 1.0 ) * ( s.rough + 1.0 ) / 8.0;
  float G = 1.0 / ( ( nl * ( 1.0 - k ) + k ) * ( nv * ( 1.0 - k ) + k ) );
  float f = pow( 1.0 - max( 0.0, dot( h, V ) ), 5.0 );
  shine += c * PI * nl * min( D * G * 0.25, 60.0 ) * ( f0 + ( 1.0 - f0 ) * f );
}
`;

export const light = ({ box, stuff, lamps, room, glsl }: Hall) => /* glsl */ `
precision highp float;
precision highp int;
precision highp sampler3D;
precision highp usampler3D;
precision highp usampler2D;
precision highp sampler2DShadow;
in vec2 vAt;
layout( location = 0 ) out vec4 outColor;

uniform sampler2D tBase;
uniform usampler2D tNor;
uniform highp sampler2D tDepth;
uniform mat4 uWorld;
${bath(box)}
${GRAIN}
uniform sampler3D uSuns;
uniform vec3 uSunAt;
uniform float uSunMix, uBaked;
uniform sampler2D uGlow, uAo, uUnder, uDust, uLights, uRoom;
uniform usampler3D uReach;
uniform sampler2DShadow uShade, uLampShade;
uniform mat4 uShadeAt;
uniform mat3 uLook;
uniform vec3 uEye, uSun, uSunLight, uZenith, uHorizon;
uniform float uLamps, uTime, uDay, uFrame, uWide, uRooms;
uniform vec2 uPixels;
${what(stuff)}
${NOISE}
${STAIN}
${glsl.panes}
${FACING}
${FROM_CORNER}
const float PI = 3.14159265;

// ---------------------------------------------------------------- the pixel

vec3 P, V, N, face_;
float away, wide, chance;
/** how the place on the surface moves from pixel to pixel */
vec3 stepX, stepY;
float dice( float k ) { return fract( chance + k * 0.61803399 ); }

vec3 cell( vec3 p ) { return ( p - ${vec(box.from)} ) / ${vec(box.size)}; }
struct Bath { vec3 light; vec3 dir; };
/** light from the grid: how much passes, and the way most of it comes; of the lamps only what walls throw back */
Bath bath( vec3 p ) {
  vec3 c = cell( p );
  vec3 a = bathed( c, 0.0 ).rgb, b = bathed( c, 1.0 ).rgb;
  vec3 d = bathed( c, 2.0 ).rgb * 2.0 - 1.0, e = bathed( c, 3.0 ).rgb * 2.0 - 1.0;
  float deep = clamp( c.z, 0.5/${box.coarse[2]}.0, 1.0 - 0.5/${box.coarse[2]}.0 );
  vec4 s = mix( texture( uSuns, vec3( c.xy, ( deep + uSunAt.x ) / uSunAt.z ) ), texture( uSuns, vec3( c.xy, ( deep + uSunAt.y ) / uSunAt.z ) ), uSunMix );
  vec3 day = ( uZenith * 0.45 + uHorizon * 0.55 ) * uDay;
  vec3 A = a * day, B = b * uLamps, C = s.a * s.a / 16.0 * uSunLight * vec3( 1.0, 0.93, 0.80 );
  vec3 w = vec3( 0.3, 0.6, 0.1 );
  float x = dot( A, w ), y = dot( B, w ), z = dot( C, w );
  Bath r;
  r.light = A + B + C;
  r.dir = ( d * x + e * y + ( s.rgb * 2.0 - 1.0 ) * z ) / max( 1e-6, x + y + z );
${glsl.eyes ?? ''}  if ( uBaked < 0.5 ) { r.light = day * 0.10 + uLamps * vec3( 0.05, 0.035, 0.02 ); r.dir = vec3( 0.0, 0.25, 0.0 ); }
  return r;
}
/** what falls on a surface that faces n, over pi */
vec3 fall( Bath b, vec3 n ) {
  float l = min( length( b.dir ), 0.98 ), c = l > 1e-4 ? dot( n, b.dir ) / l : 0.0;
  // sharper than a cosine where the light is of one direction; the mean over all n stays the same
  float q = max( 0.0, 0.5 + 0.5 * c ), p = 1.0 + 2.0 * l, a = ( 1.0 - l ) / ( 1.0 + l );
  return b.light * ( a + ( 1.0 - a ) * ( p + 1.0 ) * pow( q, p ) );
}

${RELIEF}
/** the sun through the glass: colour, with an edge as soft as the way is long */
vec3 sunlight( vec3 p, vec3 n, int taps ) {
  float c = dot( n, uSun );
  if ( c <= 0.0 || uSunLight.g < 0.003 ) return vec3( 0.0 );
  vec4 s = uShadeAt * vec4( p + n * 0.035, 1.0 );
  if ( any( lessThan( s.xyz, vec3( 0.0 ) ) ) || any( greaterThan( s.xyz, vec3( 1.0 ) ) ) ) return vec3( 0.0 );
  float turn = 6.283 * dice( 2.0 );
  vec2 r = 0.075 * vec2( length( vec3( uShadeAt[ 0 ].x, uShadeAt[ 1 ].x, uShadeAt[ 2 ].x ) ), length( vec3( uShadeAt[ 0 ].y, uShadeAt[ 1 ].y, uShadeAt[ 2 ].y ) ) );
  vec3 tint = vec3( 0.0 );
  for ( int i = 0; i < taps; i ++ ) {
    float a = turn + float( i ) * 2.39996, d = sqrt( ( float( i ) + dice( 3.0 ) ) / float( taps ) );
    vec2 o = vec2( cos( a ), sin( a ) ) * d * r;
    float v = texture( uShade, vec3( s.xy + o, s.z - 0.0001 ) );
    if ( v > 0.0 ) { vec3 g = textureLod( uGlow, s.xy + o * 1.7, 0.0 ).rgb; tint += g * g * v; }
  }
  return tint / float( taps );
}

${glsl.crowd ?? ''}${glsl.around}
/** The room as it was seen from the nearest of some places in it, bent so that near walls stay where they are. Rows: places; columns: how blurred. */
vec3 room( vec3 p, vec3 r, float rough ) {
  if ( uRooms < 0.5 ) return around( p, r, rough );
  int best = 0; float least = 1e9, total = 0.0; vec3 sum = vec3( 0.0 );
  int n = int( uRooms );
  int second = 0; float next = 1e9;
  for ( int i = 0; i < n; i ++ ) {
    vec4 c = texelFetch( uLights, ivec2( i, 4 ), 0 );
    float d = distance( c.xyz * vec3( 1.0, 0.5, 1.0 ), p * vec3( 1.0, 0.5, 1.0 ) );
    if ( d < least ) { next = least; second = best; least = d; best = i; } else if ( d < next ) { next = d; second = i; }
  }
  // chance picks between the two nearest, time makes a mixture of it
  if ( dice( 5.0 ) * ( least + next ) > next ) best = second;
  vec3 c = texelFetch( uLights, ivec2( best, 4 ), 0 ).xyz;
  // where the ray leaves the part of the room round that place
  vec3 lo = vec3( c.x - ${limit(room.wide)}, ${limit(room.low)}, c.z - ${limit(room.deep)} ), hi = vec3( c.x + ${limit(room.wide)}, ${limit(room.high)}, c.z + ${limit(room.deep)} );
  vec3 t = max( ( lo - p ) / r, ( hi - p ) / r );
  vec3 h = p + r * max( 0.0, min( t.x, min( t.y, t.z ) ) ) - c;
  float level = clamp( rough * 6.0, 0.0, 5.0 );
  vec2 o = fold( normalize( h ) ) * 0.5 + 0.5;
  float px = exp2( ceil( level ) ) * 0.5 / 128.0;
  o = clamp( o, vec2( px ), vec2( 1.0 - px ) );
  vec2 at = ( vec2( float( best & 3 ), float( best >> 2 ) ) + o ) / vec2( 4.0, 4.0 );
  return textureLod( uRoom, at, level ).rgb;
}

// ---------------------------------------------------------------- lamps

/** share of a lamp that arrives */
float lampShade( vec4 tile, vec3 lamp, vec3 aim, float near, vec3 p, float soft ) {
  if ( tile.z <= 0.0 ) return 1.0;
  vec3 d = p - lamp;
  vec2 uv; float z;
  vec2 at = tile.xy;
  if ( tile.w > 0.5 ) {
    // one picture along the way it shines
    vec3 f = normalize( aim ), s = normalize( cross( f, abs( f.y ) > 0.99 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 ) ) ), u = cross( s, f );
    z = dot( d, f );
    uv = vec2( dot( d, s ), dot( d, u ) ) / ( z * tile.w );
    if ( z < near || abs( uv.x ) > 1.0 || abs( uv.y ) > 1.0 ) return 1.0;
  } else {
    // six, in two rows of three
    vec3 a = abs( d );
    float k;
    if ( a.x >= a.y && a.x >= a.z ) { z = a.x; uv = vec2( d.x > 0.0 ? - d.z : d.z, d.y ) / z; k = d.x > 0.0 ? 0.0 : 1.0; }
    else if ( a.y >= a.z ) { z = a.y; uv = vec2( d.x, d.y > 0.0 ? - d.z : d.z ) / z; k = d.y > 0.0 ? 2.0 : 3.0; }
    else { z = a.z; uv = vec2( d.z > 0.0 ? d.x : - d.x, d.y ) / z; k = d.z > 0.0 ? 4.0 : 5.0; }
    if ( z < near ) return 1.0;
    at += vec2( mod( k, 3.0 ), floor( k / 3.0 ) ) * tile.z;
  }
  const float FAR = 40.0;
  float bias = 0.005 + 0.8 * z * 2.0 * max( tile.w > 0.5 ? tile.w : 1.0, 0.3 ) / ( tile.z * ${ATLAS}.0 );
  float w = FAR * ( z - bias - near ) / ( ( z - bias ) * ( FAR - near ) );
  float turn = 6.283 * dice( 6.0 ), sum = 0.0, r = max( soft / z, 1.3 / ( tile.z * ${ATLAS}.0 ) ), edge = 1.0 - 2.5 / ( tile.z * ${ATLAS}.0 );
  for ( int i = 0; i < SOFT; i ++ ) {
    float a = turn + float( i ) * 2.39996, q = sqrt( ( float( i ) + dice( 7.0 ) ) / float( SOFT ) );
    vec2 o = clamp( uv + vec2( cos( a ), sin( a ) ) * q * r, - edge, edge );
    sum += textureLod( uLampShade, vec3( at + ( o * 0.5 + 0.5 ) * tile.z, w ), 0.0 );
  }
  return sum / float( SOFT );
}

${SHINE}
void lamps( Stuff_ s, vec3 n, vec3 even, vec3 f0, float ao ) {
  vec3 g = cell( P );
  if ( any( lessThan( g, vec3( 0.0 ) ) ) || any( greaterThanEqual( g, vec3( 1.0 ) ) ) ) return;
  ivec3 c = ivec3( g * vec3( ${lamps.map(f).join(', ')} ) );
  for ( int k = 0; k < ${MOST / 4}; k ++ ) {
    uvec4 ids = texelFetch( uReach, ivec3( c.xy, c.z * ${MOST / 4} + k ), 0 );
    for ( int e = 0; e < 4; e ++ ) {
      if ( ids[ e ] == 255u ) return;
      int id = int( ids[ e ] );
      vec4 at = texelFetch( uLights, ivec2( id, 0 ), 0 ), col = texelFetch( uLights, ivec2( id, 1 ), 0 );
      vec3 d = at.xyz - P;
      float d2 = dot( d, d ), dist = sqrt( d2 );
      vec3 l = d / dist;
      float facing_ = dot( even, l );
      if ( facing_ < - 0.3 * ( 0.2 + s.wax ) ) continue;
      float cut = clamp( 1.0 - pow( dist / col.a, 4.0 ), 0.0, 1.0 );
      float p = cut * cut / max( d2, 0.05 );
      vec4 aim = texelFetch( uLights, ivec2( id, 2 ), 0 );
      if ( aim.w > - 1.0 ) {
        float u = clamp( ( - dot( l, aim.xyz ) - aim.w ) / ( 1.0 - aim.w ) / 0.5, 0.0, 1.0 );
        p *= u * u * ( 3.0 - 2.0 * u );
      }
      if ( p * max( col.r, col.g ) * uLamps < 1e-5 ) continue;
      vec4 tile = texelFetch( uLights, ivec2( id, 3 ), 0 );
      float near = fract( at.w ) * 4.0, size = floor( at.w ) * 0.01;
      p *= lampShade( tile, at.xyz, aim.xyz, near, P + even * ( 0.006 + 2.6 * dist * ( tile.w > 0.5 ? tile.w : 1.0 ) / max( 1.0, tile.z * ${ATLAS}.0 ) ), size );
      if ( p <= 0.0 ) continue;
      // small hollows lie in their own shadow
      p *= mix( clamp( abs( facing_ ) + ao * 1.6 - 0.6, 0.0, 1.0 ), 1.0, step( 0.98, ao ) );
      shineOn( s, n, l, col.rgb * uLamps * p / PI, clamp( size / dist, 0.0, 0.5 ), f0 );
    }
  }
}

// ---------------------------------------------------------------- everything together

/** nodules of pale lime in red clay: x how far inside one, y which */
vec3 nodules( vec2 q ) {
  vec2 b = floor( q ), g = q - b;
  float d1 = 9.0, d2 = 9.0; vec2 id = b;
  for ( int y = - 1; y <= 1; y ++ ) for ( int x = - 1; x <= 1; x ++ ) {
    vec2 n = vec2( x, y ), o = hash3( b + n ).xy;
    vec2 v = n + o - g; float d = dot( v, v );
    if ( d < d1 ) { d2 = d1; d1 = d; id = b + n; } else d2 = min( d2, d );
  }
  return vec3( sqrt( d2 ) - sqrt( d1 ), hash( id + 3.0 ), hash( id + 17.0 ) );
}

void main() {
  float deep = texelFetch( tDepth, ivec2( gl_FragCoord.xy ), 0 ).r;
  vec4 base_ = texelFetch( tBase, ivec2( gl_FragCoord.xy ), 0 );
  uvec4 nor_ = texelFetch( tNor, ivec2( gl_FragCoord.xy ), 0 );
  if ( deep >= 1.0 ) { outColor = vec4( 0.004, 0.0032, 0.0024, 0.0 ); return; }
  vec4 h = uWorld * vec4( vec3( vAt, deep ) * 2.0 - 1.0, 1.0 );
  P = h.xyz / h.w;
  int stuff = int( base_.a * 255.0 + 0.5 );
  vec3 look = P - uEye;
  away = length( look );
  V = - look / away;
  // blue noise would be better still; this one has no lumps, and moves on with every picture
  chance = fract( 52.9829189 * fract( dot( gl_FragCoord.xy + 5.588238 * uFrame, vec2( 0.06711056, 0.00583715 ) ) ) );
  vec3 even = unfold( vec2( nor_.xy ) / 65535.0 * 2.0 - 1.0 );
  even = facingNormal( even, V );
  wide = uWide * away;
  {
    // rays of the neighbours against the plane of the surface
    vec4 a = uWorld * vec4( vec3( vAt + vec2( 1.0 / uPixels.x, 0.0 ), deep ) * 2.0 - 1.0, 1.0 ), b = uWorld * vec4( vec3( vAt + vec2( 0.0, 1.0 / uPixels.y ), deep ) * 2.0 - 1.0, 1.0 );
    vec3 ra = a.xyz / a.w - uEye, rb = b.xyz / b.w - uEye;
    float nv = - max( 0.08, dot( even, V ) ) * away;
    stepX = ra * clamp( nv / min( - 1e-4, dot( ra, even ) ), 0.5, 2.0 ) - look;
    stepY = rb * clamp( nv / min( - 1e-4, dot( rb, even ) ), 0.5, 2.0 ) - look;
  }
  side_ = sideOf( even );
  bool scan = ( nor_.w & 1u ) == 1u;
  // of a scan: small and large hollows and ridges, -1..1, and how open it lies
  vec2 crest = scan ? vec2( float( nor_.z >> 8u ), float( nor_.z & 255u ) ) / 127.5 - 1.0 : vec2( 0.0 );
  float open_ = scan ? float( nor_.w >> 8u ) / 255.0 : 1.0;
  vec3 paint = base_.rgb * base_.rgb;
  float grazing = length( stepX ) + length( stepY );
  wide = max( wide, 0.35 * grazing );

  Stuff_ s = Stuff_( paint, 0.85, 0.0, 0.04, vec3( 0.0 ), vec3( 0.0 ), 0.0, 0.0, 1.0, 0.0, 0.0 );
  vec3 across = normalize( vec3( - even.z, 0.0, even.x ) + vec3( 1e-5, 0.0, 0.0 ) );
  vec2 q = vec2( dot( P, across ), P.y );

${glsl.glass}

${glsl.surfaces}

  float ao = 1.0;
  vec3 bent = even;
#ifndef MIRROR
  {
    // from a picture half as fine, only from where the same surface lies
    vec2 size = vec2( textureSize( uAo, 0 ) ), at = vAt * size - 0.5, i = floor( at ), u = at - i;
    vec4 a = vec4( 0.0 ); float all = 0.0;
    for ( int k = 0; k < 4; k ++ ) {
      vec2 o = vec2( k & 1, k >> 1 ), c = clamp( i + o, vec2( 0.0 ), size - 1.0 ), w = mix( 1.0 - u, u, o ), at_ = ( c + 0.5 ) / size;
      vec4 q = uWorld * vec4( vec3( at_, textureLod( tDepth, at_, 0.0 ).r ) * 2.0 - 1.0, 1.0 );
      float off = abs( dot( q.xyz / q.w - P, even ) );
      float f = ( w.x * w.y + 0.002 ) / ( 0.002 * away + 0.004 + off );
      a += texelFetch( uAo, ivec2( c ), 0 ) * f; all += f;
    }
    a /= all;
    ao = a.r;
    vec3 b = a.gba * 2.0 - 1.0;
    if ( dot( b, b ) > 0.1 ) bent = normalize( transpose( uLook ) * b );
  }
#else
  ao = 0.85;
#endif
  if ( scan ) {
    // dust and candle soot settle in the folds, ridges are rubbed pale
    float hollow = clamp( - crest.x * 0.55 - crest.y * 0.45, 0.0, 1.0 ), ridge = clamp( crest.x * 0.6 + crest.y * 0.3, 0.0, 1.0 );
    if ( s.metal < 0.5 ) {
      s.base *= mix( vec3( 1.0 ), vec3( 0.50, 0.42, 0.33 ), hollow * 0.8 );
      s.base *= mix( vec3( 1.0 ), vec3( 0.66, 0.58, 0.48 ), ( 1.0 - open_ ) * 0.65 );
      s.base = min( s.base * ( 1.0 + 0.22 * ridge ), vec3( 0.86 ) );
    } else { s.base *= mix( 1.0, 0.45, hollow ); s.rough = clamp( s.rough + 0.3 * hollow - 0.08 * ridge, 0.1, 1.0 ); }
    ao = min( ao, mix( 1.0, open_ * 1.05, 0.9 ) );
  }
  // what lies level gathers dust, what one can reach has darkened
  float level = smoothstep( 0.55, 0.95, even.y ) * smoothstep( 1.4, 2.6, ${glsl.high} ) * step( 0.5, float( stuff != FLOOR ) );
  s.base = mix( s.base, vec3( 0.25, 0.225, 0.19 ), 0.45 * level * ( 1.0 - 0.6 * s.metal ) );
  s.metal *= 1.0 - 0.4 * level;
  s.rough = mix( s.rough, 0.95, 0.5 * level );
  if ( stuff == BLOCK || stuff == PLAIN ) s.base *= mix( 0.70, 1.0, smoothstep( 0.3, 2.6, ${glsl.high} + 0.8 * patch_.r ) );
  s.base *= mix( vec3( 1.0 ), vec3( 0.74, 0.67, 0.58 ), ( 1.0 - smoothstep( 0.25, 0.75, ao ) ) * ( 1.0 - s.metal ) );
  s.rough = clamp( s.rough, 0.045, 1.0 );

  vec3 slope = s.slope - even * dot( s.slope, even );
  // finer than a pixel, a rough surface is only duller
  vec3 n = normalize( even - slope );
  if ( dot( n, V ) < 0.02 ) n = normalize( n + V * ( 0.03 - dot( n, V ) ) );
  N = n;

${glsl.crowd ? '  ao *= crowd( P, even );\n' : ''}  Bath here = bath( P + even * 0.62 );
  // light comes from where nothing stands in its way
  vec3 toward = normalize( mix( n, bent + ( n - even ), 0.55 * ( 1.0 - ao ) + 0.15 ) );
  vec3 soft = fall( here, toward );
  vec3 diffuse = s.base * ( 1.0 - s.metal );
  // light goes from wall to wall in narrow places and takes their colour
  vec3 many = max( vec3( ao ), ( ( ( ao * ( 2.0404 * diffuse - 0.3324 ) ) + ( - 4.7951 * diffuse + 0.6417 ) ) * ao + ( 2.7552 * diffuse + 0.6903 ) ) * ao );
  vec3 f0 = mix( vec3( s.polish ), s.base, s.metal );
  lit = soft * many;
  shine = vec3( 0.0 );

  vec3 sun = sunlight( P, even, TAPS );
${glsl.crowd ? '  if ( sun.g > 0.0 ) sun *= unshaded( P, uSun );\n' : ''}  if ( sun.r + sun.g + sun.b > 0.0 ) shineOn( s, n, uSun, sun * uSunLight / PI * 1.15, 0.01, f0 );
  if ( uLamps > 0.0 ) lamps( s, n, even, f0, ao );

  vec3 r = reflect( - V, n );
  float nv = clamp( dot( n, V ), 0.0, 1.0 );
  vec3 F = f0 + ( max( vec3( 1.0 - s.rough ), f0 ) - f0 ) * pow( 1.0 - nv, 5.0 );
  float occl = clamp( pow( nv + ao, exp2( - 16.0 * s.rough - 1.0 ) ) - 1.0 + ao, 0.0, 1.0 );
  // Guests write material 250. Tell the gather pass not to retain them
  // or their reflections as permanent fine detail of the room.
  bool live = stuff == 250;
  // the mirror image must not come from under the surface
  occl *= clamp( 1.0 + 1.4 * dot( r, even ), 0.0, 1.0 );
#ifndef MIRROR
  vec3 seen;
  if ( s.under > 0.0 ) {
    vec2 at = vAt + ( n.xz - even.xz ) * 0.9 * min( 1.0, 6.0 / away );
    float lod = clamp( s.rough * 7.0 - 0.6, 0.0, 4.5 );
    vec4 reflection = textureLod( uUnder, at, lod );
    seen = reflection.rgb;
    live = live || reflection.a > 1.001;
    occl = mix( occl, 1.0, 0.6 );
  } else seen = room( P, r, s.rough );
  shine += seen * F * occl;
#else
  shine += fall( here, r ) * F * 0.6;
#endif
  // fibres that stand off catch the light at the rim
  vec3 c = diffuse * lit + shine + s.sheen * diffuse * soft * pow( 1.0 - nv, 3.0 ) * 2.0 + s.glow;
#ifndef MIRROR
  {
    // the light in the air before it, from a small picture whose alpha is the distance
    vec2 size = vec2( textureSize( uDust, 0 ) ), at = vAt * size - 0.5, i = floor( at ), u = at - i;
    vec4 m = vec4( 0.0 );
    for ( int k = 0; k < 4; k ++ ) {
      vec2 o = vec2( k & 1, k >> 1 );
      vec4 t = texelFetch( uDust, ivec2( clamp( i + o, vec2( 0.0 ), size - 1.0 ) ), 0 );
      vec2 w = mix( 1.0 - u, u, o );
      m += vec4( t.rgb, 1.0 ) * ( w.x * w.y + 0.001 ) / ( 0.02 + abs( t.a - away ) / away );
    }
    c += m.rgb / m.a;
  }
#endif
  if ( any( isnan( c ) ) || any( isinf( c ) ) ) c = vec3( 0.0 );
  outColor = vec4( clamp( c, 0.0, 400.0 ), live ? 3.0 : 1.0 );
}`;

import { STUFF } from '../geometry/dom/insideKit';

/**
 * Shaders for the inside of the cathedral, see nave.ts. Everything is reckoned in the cathedral's own axes, in metres. Shapes are first
 * drawn as what they are, colour, stuff and direction; then every pixel is lit once, however many triangles lie in it.
 */

/** corner, size in metres and cells of the grid the light is baked into, see scripts/bake_dom_light.ts */
export const BOX = { from: [-31.5, 0, -35.2], size: [106, 29, 72], cells: [106, 29, 72], coarse: [53, 15, 36] } as const;

const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
const vec = (v: readonly number[]) => `vec3( ${v.map(f).join(', ')} )`;
const WHAT = STUFF.map((s, i) => `const int ${s.toUpperCase()} = ${i};`).join('\n');

/** Looks up the baked light. A Mac allows a program 16 pictures and no more, so those that belong together lie in one, one behind the other. */
export const BATH = /* glsl */ `
precision highp sampler3D;
uniform sampler3D uBath;
/** k: 0 light of the sky, 1 of the lamps, 2 and 3 where they come from */
vec4 bathed( vec3 c, float k ) { return texture( uBath, vec3( c.xy, ( clamp( c.z, ${0.5}/${BOX.cells[2]}.0, 1.0 - 0.5/${BOX.cells[2]}.0 ) + k ) * 0.25 ) ); }`;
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
export const PANES = /* glsl */ `
/** Colour of the leaded glass at a place on the wall; w: 1 in the panes, 0 on the leads. Clear antique panes with a cool or a warm breath, now and then a deep blue, yellow, violet or green one; more of them in some windows. Glass with a colour of its own is one piece. */
vec4 mosaic( vec2 q, float wide, vec3 paint ) {
  if ( min( paint.r, min( paint.g, paint.b ) ) < 0.9 ) return vec4( paint * 0.8, 1.0 );
  vec2 s = vec2( 0.196, 0.262 );
  vec2 c = q / s, i = floor( c ), g = ( c - i ) * s;
  vec3 h = hash3( i + 31.0 );
  float b = q.x / 7.8, k = floor( b ), rich = mix( hash( vec2( k, 5.0 ) ), hash( vec2( k + 1.0, 5.0 ) ), smoothstep( 0.4, 0.6, b - k ) );
  float deep = mix( 0.10, 0.34, rich * rich );
  // some panes are cut in two
  if ( h.z > 0.86 ) { float m = step( s.y * 0.5, g.y ); h = hash3( i * 2.0 + vec2( m, 77.0 ) ); g.y = mod( g.y, s.y * 0.5 ); s.y *= 0.5; }
  float t = h.x / deep;
  vec3 tint = t < 0.30 ? vec3( 0.40, 0.55, 0.88 ) : t < 0.46 ? vec3( 0.52, 0.42, 0.80 ) : t < 0.66 ? vec3( 0.92, 0.74, 0.30 ) : t < 0.80 ? vec3( 0.42, 0.76, 0.66 ) : t < 0.90 ? vec3( 0.80, 0.52, 0.56 ) : t < 1.0 ? vec3( 0.30, 0.38, 0.78 )
    : mix( vec3( 0.80, 0.89, 0.90 ), h.y < 0.55 ? vec3( 0.86, 0.90, 0.95 ) : h.y < 0.8 ? vec3( 0.90, 0.90, 0.82 ) : vec3( 0.84, 0.82, 0.92 ), 0.8 );
  tint *= 0.84 + 0.22 * h.z + 0.10 * ( g.x / s.x - 0.5 ) * ( h.y - 0.5 );
  vec2 e = min( g, s - g );
  float lead = smoothstep( 0.0035, 0.0035 + max( 0.004, wide ), min( e.x, e.y ) );
  return vec4( tint * sqrt( tint ), mix( 0.93, lead, clamp( 0.05 / max( wide, 1e-4 ), 0.0, 1.0 ) ) );
}
`;

/** cells of the grid that tells which lamps reach a place, and how many each may name */
export const LAMPS = { cells: [36, 10, 24], most: 12 } as const;
/** pixels of the picture that holds the shadows of the lamps */
export const ATLAS = 4096;

export const FROM_CORNER = /* glsl */ `
vec3 unfold( vec2 o ) { vec3 v = vec3( o, 1.0 - abs( o.x ) - abs( o.y ) ); if ( v.z < 0.0 ) v.xy = ( 1.0 - abs( v.yx ) ) * vec2( v.x < 0.0 ? - 1.0 : 1.0, v.y < 0.0 ? - 1.0 : 1.0 ); return normalize( v ); }
vec2 fold( vec3 n ) { vec2 p = n.xy / ( abs( n.x ) + abs( n.y ) + abs( n.z ) ); return n.z < 0.0 ? ( 1.0 - abs( p.yx ) ) * vec2( p.x < 0.0 ? - 1.0 : 1.0, p.y < 0.0 ? - 1.0 : 1.0 ) : p; }
`;
export const SHAPE_VERTEX = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
layout( location = 0 ) in vec3 aAt;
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
void main() { vN = aNor; vUv = aUv; vWhat = aWhat; gl_Position = uClip * vec4( aAt, 1.0 ); }`;
export const PICTURE_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec3 vN;
in vec2 vUv;
in vec2 vWhat;
uniform sampler2D uSheet;
layout( location = 0 ) out vec4 oBase;
layout( location = 1 ) out uvec4 oNor;
${FROM_CORNER}
void main() {
  oBase = vec4( sqrt( texture( uSheet, vUv ).rgb * vWhat.y ), vWhat.x / 255.0 );
  oNor = uvec4( uvec2( ( fold( normalize( vN ) ) * 0.5 + 0.5 ) * 65535.0 + 0.5 ), 32896u, 65280u );
}`;
/** what the sun sees of the stained windows, which are on that sheet, too */
export const THROUGH_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec3 vN;
in vec2 vUv;
in vec2 vWhat;
uniform sampler2D uSheet;
layout( location = 0 ) out vec4 outColor;
${WHAT}
${STAIN}
void main() {
  if ( int( vWhat.x + 0.5 ) != STAINED ) discard;
  outColor = vec4( sqrt( min( stain( texture( uSheet, vUv ).rgb * vWhat.y ) * 1.6, 1.0 ) ), 1.0 );
}`;
/** what the sun sees of the windows: the colour that comes through */
export const GLASS_VERTEX = SHAPE_VERTEX.replace('flat out int vStuff;', 'flat out int vStuff;\nout vec3 vP;').replace('gl_Position =', 'vP = aAt;\n  gl_Position =');
export const GLASS_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec3 vN;
in vec4 vC;
in vec3 vP;
flat in int vStuff;
layout( location = 0 ) out vec4 outColor;
${WHAT}
${NOISE}
${PANES}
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

export const LIGHT = /* glsl */ `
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
${BATH}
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
${WHAT}
${NOISE}
${STAIN}
${PANES}
${FROM_CORNER}
const float PI = 3.14159265;

// ---------------------------------------------------------------- the pixel

vec3 P, V, N, face_;
float away, wide, chance;
/** how the place on the surface moves from pixel to pixel */
vec3 stepX, stepY;
float dice( float k ) { return fract( chance + k * 0.61803399 ); }

vec3 cell( vec3 p ) { return ( p - ${vec(BOX.from)} ) / ${vec(BOX.size)}; }
struct Bath { vec3 light; vec3 dir; };
/** light from the grid: how much passes, and the way most of it comes; of the lamps only what walls throw back */
Bath bath( vec3 p ) {
  vec3 c = cell( p );
  vec3 a = bathed( c, 0.0 ).rgb, b = bathed( c, 1.0 ).rgb;
  vec3 d = bathed( c, 2.0 ).rgb * 2.0 - 1.0, e = bathed( c, 3.0 ).rgb * 2.0 - 1.0;
  float deep = clamp( c.z, 0.5/${BOX.coarse[2]}.0, 1.0 - 0.5/${BOX.coarse[2]}.0 );
  vec4 s = mix( texture( uSuns, vec3( c.xy, ( deep + uSunAt.x ) / uSunAt.z ) ), texture( uSuns, vec3( c.xy, ( deep + uSunAt.y ) / uSunAt.z ) ), uSunMix );
  vec3 day = ( uZenith * 0.45 + uHorizon * 0.55 ) * uDay;
  vec3 A = a * day, B = b * uLamps, C = s.a * s.a / 16.0 * uSunLight * vec3( 1.0, 0.93, 0.80 );
  vec3 w = vec3( 0.3, 0.6, 0.1 );
  float x = dot( A, w ), y = dot( B, w ), z = dot( C, w );
  Bath r;
  r.light = A + B + C;
  r.dir = ( d * x + e * y + ( s.rgb * 2.0 - 1.0 ) * z ) / max( 1e-6, x + y + z );
  if ( uBaked < 0.5 ) { r.light = day * 0.10 + uLamps * vec3( 0.05, 0.035, 0.02 ); r.dir = vec3( 0.0, 0.25, 0.0 ); }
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

/** a mirror image of the room: windows in the aisle walls, lamps, stone */
vec3 around( vec3 p, vec3 r, float rough ) {
  Bath far = bath( p + r * ( 2.5 + 3.0 * dice( 4.0 ) ) );
  vec3 c = fall( far, r ) * 0.55;
  float side = r.z > 0.0 ? 1.0 : - 1.0;
  float t = ( 0.8 + side * 16.9 - p.z ) / ( abs( r.z ) < 1e-3 ? 1e-3 * side : r.z );
  if ( t > 0.0 && t < 60.0 ) {
    vec3 h = p + r * t;
    float soft = 0.15 + rough * t * 1.1;
    float bay = abs( mod( h.x + 18.6, 4.9 ) - 2.45 );
    float w = smoothstep( 1.25 + soft, 1.25 - min( soft, 1.2 ), bay ) * smoothstep( 6.0 - soft, 6.0 + soft, h.y ) * smoothstep( 18.0 + soft, 18.0 - soft, h.y );
    w *= smoothstep( - 18.6, - 17.0, h.x ) * smoothstep( 60.0, 57.0, h.x );
    c = mix( c, ( uZenith * 0.45 + uHorizon * 0.55 ) * uDay * 0.75, 0.6 * w * min( 1.0, 1.4 / soft ) );
  }
  return c;
}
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
  vec3 lo = vec3( c.x - 9.0, 0.2, c.z - 6.0 ), hi = vec3( c.x + 9.0, 24.0, c.z + 6.0 );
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
  ivec3 c = ivec3( g * vec3( ${LAMPS.cells.map(f).join(', ')} ) );
  for ( int k = 0; k < ${LAMPS.most / 4}; k ++ ) {
    uvec4 ids = texelFetch( uReach, ivec3( c.xy, c.z * ${LAMPS.most / 4} + k ), 0 );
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
  if ( dot( even, V ) < 0.0 ) even = dot( even, V ) < - 0.25 ? - even : normalize( even - dot( even, V ) * 1.01 * V );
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

  if ( stuff == GLASS || stuff == STAINED ) {
    // the colours of a stained window are its picture
    vec4 c = stuff == GLASS ? mosaic( q, wide, paint ) : vec4( 1.0 );
    // bright sky above, houses below; the sun behind it makes the glass burn
    vec3 out_ = - V;
    vec3 sky = mix( uHorizon, uZenith, 0.25 + 0.5 * clamp( out_.y, 0.0, 1.0 ) ) * uDay;
    sky *= mix( 0.45, 1.0, smoothstep( - 0.05, 0.16, out_.y + 0.05 * grit( P, 0.055 ).r ) );
    float through = max( 0.0, dot( out_, uSun ) );
    sky += uSunLight * ( 0.05 + 0.35 * pow( through, 6.0 ) + 1.5 * pow( through, 60.0 ) ) * max( 0.0, dot( - even, uSun ) );
    // old panes are uneven, blown and full of streaks
    vec4 w = grit( P, 1.9 ), w2 = grit( P * vec3( 1.0, 0.2, 1.0 ), 9.0 );
    float ripple = 0.80 + 0.25 * w.r + 0.16 * w2.g;
    vec3 glow = ( stuff == STAINED ? stain( paint ) : c.rgb * 0.52 ) * ripple * sky * c.w;
    outColor = vec4( glow + fall( bath( P + even * 0.7 ), even ) * ( 0.03 + 0.04 * c.rgb ) + around( P, reflect( - V, normalize( even + 0.05 * back( w.ba - 0.5 ) ) ), 0.1 ) * 0.05, 1.0 );
    return;
  }

  // broad stains and the soot of candles
  vec4 cloud = grit( P, 0.055 ), patch_ = grit( P + 3.1, 0.31 );
  float dirt = smoothstep( 0.35, 0.85, cloud.r + 0.35 * ( patch_.r - 0.5 ) );
  float near_ = smoothstep( 6.0, 1.0, away );

  // damp has run down for centuries and taken the dust along, in long fingers that begin and end softly
  float finger = 0.0;
  if ( ( stuff == BLOCK || stuff == PLAIN ) && ! scan ) {
    vec2 qx = vec2( dot( stepX, across ), stepX.y ), qy = vec2( dot( stepY, across ), stepY.y ), a = vec2( 0.47, 0.021 ), b = vec2( 1.9, 0.052 ), c = vec2( 6.3, 0.17 );
    finger = ( 0.50 * flatGrain( q * a, qx * a, qy * a ).r + 0.30 * flatGrain( q * b, qx * b, qy * b ).r + 0.20 * flatGrain( q * c, qx * c, qy * c ).r - 0.5 ) * smoothstep( 0.95, 0.5, abs( even.y ) );
  }

  if ( stuff == BLOCK ) {
    Laid l = laid( q / 1.18 );
    l.joint *= 1.18;
    // stones from several quarries and seven centuries: grey, ochre, a few nearly brown
    vec3 tone = mix( vec3( 0.93, 0.95, 0.97 ), vec3( 1.06, 0.99, 0.88 ), l.stone.y );
    tone *= mix( 0.87, 1.10, l.stone.x ) * ( l.stone.z > 0.94 ? vec3( 0.84, 0.78, 0.70 ) : vec3( 1.0 ) );
    s.base *= tone * ( 1.0 + 0.30 * ( patch_.r - 0.5 ) + 0.22 * ( grit( P + 9.0 * l.stone, 1.3 ).r - 0.5 ) );
    // tooled by hand: strokes of the chisel slanting over each stone, another way on the next
    float a = ( l.stone.z - 0.5 ) * 1.6 + 0.8, ca = cos( a ), sa = sin( a );
    vec2 t = mat2( ca, sa, - sa, ca ) * q, tx = mat2( ca, sa, - sa, ca ) * vec2( dot( stepX, across ), stepX.y ), ty = mat2( ca, sa, - sa, ca ) * vec2( dot( stepY, across ), stepY.y );
    vec2 k = vec2( 13.0, 1.6 );
    vec4 strokes = flatGrain( t * k, tx * k, ty * k );
    float tooled = 0.55 + 0.45 * l.stone.y;
    vec2 sl = vec2( strokes.b - 0.5, 0.0 ) * 0.34 * tooled; sl = vec2( ca * sl.x, sa * sl.x );
    s.slope += across * sl.x + vec3( 0.0, sl.y, 0.0 );
    // edges a little rounded and chipped, the joint thin, filled with lime
    float ragged = l.joint + 0.009 * ( grit( P, 4.0 ).r - 0.5 ) + 0.004 * ( grit( P, 17.0 ).g - 0.5 );
    float soft = max( wide * 0.7, 0.0006 );
    float gap = ( 1.0 - smoothstep( 0.0038 - soft, 0.0038 + soft, ragged ) ) * clamp( 0.0076 / soft, 0.0, 1.0 );
    float brink = 1.0 - smoothstep( 0.0, 0.020, ragged );
    vec2 e = - l.way * brink * ( 1.0 - gap ) * 0.62 * clamp( 0.02 / wide, 0.0, 1.0 );
    s.slope += across * e.x + vec3( 0.0, e.y, 0.0 );
    // each stone lies a little otherwise than the next
    s.slope += ( across * ( l.stone.y - 0.5 ) + vec3( 0.0, l.stone.z - 0.5, 0.0 ) ) * 0.08;
    // most joints have lost their lime
    s.base = mix( s.base, mix( s.base * vec3( 0.46, 0.43, 0.39 ), vec3( 0.34, 0.31, 0.26 ), smoothstep( 0.55, 0.7, patch_.g ) ), gap * 0.72 );
    s.base *= 1.0 - 0.10 * brink;
    s.base *= mix( 1.0, 0.68, dirt * 0.75 );
    s.base *= mix( vec3( 1.0 ), vec3( 0.66, 0.61, 0.54 ), smoothstep( 0.03, 0.19, finger ) * 0.62 ) * ( 1.0 + 0.16 * smoothstep( - 0.02, - 0.2, finger ) );
    // where the skin of a stone has come off
    float scaled = smoothstep( 0.60, 0.68, grit( P + 5.7, 0.73 ).r * 0.6 + patch_.g * 0.4 );
    s.base *= 1.0 + 0.15 * scaled;
    s.rough = 0.90 - 0.10 * l.stone.z;
    endless( s, 0.28, 0.40, 0.5 );
  } else if ( stuff == PLAIN ) {
    s.base *= 1.0 + 0.42 * ( cloud.r - 0.5 ) + 0.28 * ( patch_.r - 0.5 );
    s.base = mix( s.base, s.base * vec3( 1.09, 0.99, 0.84 ), smoothstep( 0.4, 0.7, cloud.g ) );
    if ( ! scan ) {
      // piers and shafts are put together of drums
      float r = floor( q.y / 0.83 );
      if ( q.y < r * 0.83 + 0.2 * hash( vec2( r, 9.0 ) ) ) r -= 1.0;
      float y0 = r * 0.83 + 0.2 * hash( vec2( r, 9.0 ) ), y1 = ( r + 1.0 ) * 0.83 + 0.2 * hash( vec2( r + 1.0, 9.0 ) );
      float j = min( q.y - y0, y1 - q.y ) + 0.003 * ( grit( P, 11.0 ).r - 0.5 ), soft = max( wide * 0.7, 0.0005 );
      vec3 b = hash3( vec2( r, floor( ( P.x + P.z ) * 0.9 ) ) );
      s.base *= mix( vec3( 0.95, 0.97, 1.0 ), vec3( 1.05, 1.0, 0.93 ), b.y ) * ( 0.90 + 0.20 * hash( vec2( r, 21.0 ) ) ) * mix( 0.95, 1.05, b.x );
      s.base *= mix( vec3( 1.0 ), vec3( 0.68, 0.63, 0.56 ), smoothstep( 0.05, 0.22, finger ) * 0.24 );
      s.base *= 1.0 - 0.45 * ( 1.0 - smoothstep( 0.0024 - soft, 0.0024 + soft, j ) ) * clamp( 0.0048 / soft, 0.0, 1.0 ) * step( abs( even.y ), 0.6 );
    }
    s.base *= mix( 1.0, 0.70, dirt * 0.7 );
    endless( s, 0.24, 0.36, scan ? 3.0 : 0.5 );
    s.rough = 0.86;
  } else if ( stuff == PLASTER ) {
    s.base *= 1.0 + 0.20 * ( patch_.r - 0.5 ) + 0.10 * ( cloud.r - 0.5 );
    // fine cracks and the damp of centuries
    float crack = abs( grit( P + 1.3 * vec3( patch_.r ), 0.42 ).r - 0.5 );
    s.base *= 1.0 - 0.30 * ( 1.0 - smoothstep( 0.0, 0.006 + wide * 1.5, crack ) ) * smoothstep( 0.5, 0.65, cloud.g ) * clamp( 0.01 / wide, 0.0, 1.0 );
    s.base = mix( s.base, s.base * vec3( 0.78, 0.74, 0.68 ), dirt * 0.6 );
    s.rough = 0.95;
    endless( s, 0.16, 0.16, 2.0 );
  } else if ( stuff == MARBLE || stuff == RED ) {
    float dark = dot( paint, vec3( 0.4, 0.5, 0.1 ) );
    vec4 a1 = grit( P + 1.0, 1.1 ), a2 = grit( P + 5.0, 3.7 ), a3 = grit( P + 2.0, 11.0 );
    // the stone was folded and crushed: every line in it bends at all sizes at once
    vec3 bent_ = 0.34 * ( a1.rgb - 0.5 ) + 0.11 * ( a2.rgb - 0.5 ) + 0.035 * ( a3.rgb - 0.5 );
    float some = smoothstep( 0.36, 0.66, grit( P + 9.0, 0.37 ).r );
    if ( paint.r > paint.b * 1.45 && dark < 0.3 ) {
      // limestone of Adnet: pale and red lumps, large and small, in seams of dark clay that come and go
      vec2 b = onto( P ) * 11.0 + 9.0 * bent_.xy;
      vec3 k = nodules( b ), k2 = nodules( onto( P ) * 29.0 + 21.0 * bent_.yz + 4.0 );
      float far = clamp( wide * 40.0, 0.0, 1.0 ), rag = 0.30 * ( a3.r - 0.5 ) + 0.16 * ( a2.r - 0.5 );
      float body = smoothstep( 0.02, 0.42, k.x + rag ), pale = smoothstep( 0.42, 1.0, k.y ) * body;
      vec3 light = min( paint * vec3( 1.30, 1.72, 1.85 ) + vec3( 0.040, 0.036, 0.033 ), vec3( 0.52, 0.44, 0.39 ) );
      s.base = mix( paint * vec3( 0.74, 0.72, 0.72 ), light, 0.72 * pale );
      s.base = mix( s.base, mix( paint * 0.62, light, k2.y ), 0.42 * smoothstep( 0.05, 0.3, k2.x + rag ) * smoothstep( 0.4, 0.8, k.z ) );
      s.base *= 0.74 + 0.26 * a1.g + 0.22 * a2.g + 0.14 * a3.g;
      float seam = ( 1.0 - smoothstep( 0.0, 0.05 + 0.22 * a1.r * k.z, k.x + 0.8 * rag ) ) * smoothstep( 0.32, 0.62, a1.b + 0.3 * ( k.z - 0.5 ) );
      s.base = mix( s.base, paint * vec3( 0.40, 0.30, 0.29 ), seam * 0.8 * ( 1.0 - 0.5 * far ) );
      // threads of white spar, some as wide as a finger
      vec3 w = P + 0.7 * bent_;
      float thread = abs( 0.70 * grit( w, 0.31 ).r + 0.22 * grit( w + 3.0, 1.3 ).r + 0.08 * a3.g - 0.5 );
      s.base = mix( s.base, vec3( 0.46, 0.39, 0.33 ), exp( - thread / ( 0.0012 + 0.011 * some * some + 0.4 * wide ) ) * 0.75 * some );
    } else {
      vec3 w = P + bent_, v = P * 1.0 + 1.6 * bent_ + 7.0;
      float bold = abs( 0.66 * grit( w, 0.42 ).r + 0.24 * grit( w + 3.0, 1.5 ).r + 0.10 * a3.r - 0.5 ) * 2.0;
      float fine = abs( 0.62 * grit( v, 1.15 ).r + 0.26 * grit( v + 3.0, 3.9 ).r + 0.12 * a3.g - 0.5 ) * 2.0;
      bool black = dark < 0.03;
      s.base *= 0.56 + 0.40 * grit( P + 0.5 * bent_, 0.72 ).r + 0.26 * a1.g + 0.20 * a2.g + 0.12 * a3.g;
      vec3 spar = black ? vec3( 0.24, 0.225, 0.20 ) : paint * 1.45 + 0.08, shade = black ? paint * 0.5 : paint * vec3( 0.46, 0.42, 0.40 );
      // smoke beside the veins
      s.base = mix( s.base, shade, 0.45 * exp( - fine / 0.16 ) * a1.r );
      s.base = mix( s.base, shade, 0.65 * exp( - fine / ( 0.012 + 0.5 * wide ) ) * smoothstep( 0.35, 0.65, a1.b ) );
      s.base = mix( s.base, spar, ( black ? 0.06 : 0.16 ) * exp( - bold / 0.13 ) );
      s.base = mix( s.base, spar, ( black ? 0.7 : 0.6 ) * exp( - bold / ( 0.004 + 0.04 * some * some + 0.6 * wide ) ) * ( 0.25 + 0.75 * some ) );
    }
    s.rough = 0.13 + 0.16 * patch_.g + 0.10 * smoothstep( 0.55, 0.8, cloud.g );
    s.polish = 0.05;
    // hands and dusters have left hair-fine scratches
    s.slope += back( rough_( P, 1.7 ).yz ) * 0.012;
    endless( s, 0.012, 0.05, 8.0 );
  } else if ( stuff == GILT || stuff == BRASS || stuff == SILVER || stuff == LEAF ) {
    s.metal = 1.0;
    vec4 g = grit( P, 1.9 ), hammer = rough_( P, 6.0 );
    s.rough = ( stuff == GILT ? 0.30 : stuff == LEAF ? 0.36 : 0.20 ) + 0.22 * ( g.r - 0.5 ) + 0.12 * ( patch_.g - 0.5 );
    s.base *= 0.92 + 0.3 * ( patch_.r - 0.5 );
    if ( stuff == GILT || stuff == LEAF ) {
      // gold leaf on red clay, worn through on the ridges, cracked with the chalk under it
      float worn = smoothstep( 0.80, 0.93, g.r + 0.25 * ( patch_.r - 0.5 ) + 0.5 * crest.x );
      s.base = mix( s.base, vec3( 0.20, 0.062, 0.032 ), worn * 0.75 );
      s.metal = 1.0 - 0.8 * worn;
      s.rough = mix( s.rough, 0.7, worn );
      s.slope += back( hammer.yz ) * 0.10;
      float craze = abs( grit( P, 3.3 ).r - 0.5 );
      s.base *= 1.0 - 0.35 * ( 1.0 - smoothstep( 0.0, 0.008 + 2.0 * wide, craze ) ) * near_;
    } else {
      // tarnish where nobody rubs
      float dull = smoothstep( 0.45, 0.75, cloud.r + 0.4 * ( g.r - 0.5 ) );
      s.base = mix( s.base, s.base * vec3( 0.52, 0.42, 0.32 ), dull * 0.55 );
      s.rough += 0.22 * dull;
      s.slope += back( hammer.yz ) * 0.03;
    }
    endless( s, 0.05, 0.12, 6.0 );
  } else if ( stuff == WOOD ) {
    vec3 a = abs( even );
    // fibres run up, on what lies flat along the longer way
    bool lying = a.y > max( a.x, a.z );
    vec2 along = lying ? vec2( P.x, P.z ) : q, dx = lying ? stepX.xz : vec2( dot( stepX, across ), stepX.y ), dy = lying ? stepY.xz : vec2( dot( stepY, across ), stepY.y );
    along.x += 0.02 * ( grit( P, 0.9 ).r - 0.5 );
    vec2 k1 = vec2( 5.0, 0.23 ), k2 = vec2( 19.0, 0.35 ), k3 = vec2( 70.0, 2.2 );
    vec4 ring = flatGrain( along * k1, dx * k1, dy * k1 ), line = flatGrain( along * k2, dx * k2, dy * k2 ), pore = flatGrain( along * k3, dx * k3, dy * k3 );
    s.base *= 0.62 + 0.50 * ring.r + 0.34 * ( line.r - 0.5 ) + 0.40 * ( pore.g - 0.5 );
    s.base = mix( s.base, s.base * vec3( 1.25, 1.02, 0.78 ), smoothstep( 0.5, 0.8, ring.g ) );
    s.slope += ( lying ? vec3( 1.0, 0.0, 0.0 ) : across ) * ( ( line.b - 0.5 ) * 0.10 + ( pore.b - 0.5 ) * 0.16 );
    // wax and three hundred years of sleeves
    s.rough = 0.36 + 0.20 * line.g + 0.18 * patch_.r - 0.08 * near_ * pore.r;
    endless( s, 0.03, 0.12, 10.0 );
  } else if ( stuff == IRON ) {
    s.metal = 0.75;
    vec4 g = grit( P, 2.9 );
    s.rough = 0.44 + 0.3 * g.r;
    s.base *= 0.7 + 0.5 * g.r;
    s.base = mix( s.base, vec3( 0.10, 0.045, 0.022 ), 0.5 * smoothstep( 0.62, 0.78, g.r + 0.3 * ( patch_.r - 0.5 ) ) );
    s.slope += back( rough_( P, 9.0 ).yz ) * 0.14;
  } else if ( stuff == CLOTH ) {
    // warp and weft
    vec2 u = onto( P ) * 900.0;
    float seen = clamp( 0.0005 / max( wide, 1e-6 ) - 0.4, 0.0, 1.0 );
    float weave = ( sin( u.x ) * sin( u.y ) ) * seen;
    s.base *= 0.88 + 0.24 * patch_.g + 0.16 * weave;
    s.slope += back( vec2( cos( u.x ) * sin( u.y ), sin( u.x ) * cos( u.y ) ) ) * 0.22 * seen;
    s.rough = 1.0;
    s.sheen = 0.35;
    endless( s, 0.10, 0.12, 8.0 );
  } else if ( stuff == PAINT || stuff == SCRIPT ) {
    s.rough = stuff == PAINT ? 0.26 + 0.12 * patch_.r : 0.5;
    if ( stuff == PAINT ) {
      // canvas under old varnish, crackled
      vec2 u = q * 2400.0; float seen = clamp( 0.00025 / max( wide, 1e-6 ) - 0.3, 0.0, 1.0 );
      s.slope += ( across * cos( u.x ) * sin( u.y ) + vec3( 0.0, sin( u.x ) * cos( u.y ), 0.0 ) ) * 0.12 * seen + ( across * ( grit( P, 2.3 ).b - 0.5 ) + vec3( 0.0, grit( P, 2.3 ).a - 0.5, 0.0 ) ) * 0.05;
      vec3 k = nodules( q * 60.0 + 1.5 * vec2( grit( P, 3.0 ).r, grit( P + 2.0, 3.0 ).r ) );
      s.base *= 1.0 - 0.45 * ( 1.0 - smoothstep( 0.0, 0.05 + 60.0 * wide, k.x ) ) * clamp( 0.0012 / wide, 0.0, 1.0 );
    } else endless( s, 0.05, 0.10, 6.0 );
  } else if ( stuff == FLOOR ) {
    // squares of 46 cm laid on their corners
    float side = 0.46;
    mat2 t45 = mat2( 0.70711, 0.70711, - 0.70711, 0.70711 );
    vec2 d = t45 * vec2( P.x, P.z - 0.8 ) / side, dx = stepX.xz, dy = stepY.xz;
    vec2 i = floor( d ), u = d - i;
    float even_ = mod( i.x + i.y, 2.0 );
    vec3 k = hash3( i + 400.0 );
    vec2 e2 = min( u, 1.0 - u ) * side;
    vec2 o = k.xy * 5.0;
    #define ON( s_, o_ ) flatGrain( P.xz * s_ + o_, dx * s_, dy * s_ )
    vec4 m1 = ON( 0.9, o ), m2 = ON( 3.3, o.yx ), m3 = ON( 11.0, o ), walk = ON( 0.045, 0.0 );
    vec3 red = mix( vec3( 0.150, 0.070, 0.050 ), vec3( 0.235, 0.118, 0.086 ), k.z );
    // chance has cut the slabs from different beds: some full of pale lumps, some plain
    float lumps = smoothstep( 0.52, 0.70, m2.r + 0.10 * ( m1.g - 0.5 ) );
    red = mix( red, red * 1.7 + 0.045, lumps * mix( 0.25, 0.75, k.x ) );
    red *= 0.72 + 0.42 * m1.r + 0.22 * m3.r;
    red = mix( red, red * 0.45, ( 1.0 - smoothstep( 0.0, 0.03, abs( m2.g - 0.5 ) ) ) * 0.5 * smoothstep( 0.02, 0.004, wide ) );
    vec3 white = mix( vec3( 0.36, 0.335, 0.285 ), vec3( 0.50, 0.475, 0.415 ), k.z );
    white *= 0.78 + 0.32 * m1.r + 0.14 * m3.r;
    float vein = abs( ON( 0.55, o + 0.2 * m1.rg ).r - 0.5 );
    white = mix( white, white * vec3( 0.58, 0.55, 0.52 ), ( 1.0 - smoothstep( 0.0, 0.018, vein ) ) * 0.6 );
    if ( paint.r < 0.5 ) { red = vec3( 0.022, 0.021, 0.022 ) * ( 0.7 + m1.r ) + 0.12 * ( 1.0 - smoothstep( 0.0, 0.02, vein ) ); white = mix( vec3( 0.55, 0.52, 0.47 ), vec3( 0.68, 0.65, 0.60 ), k.z ) * ( 0.84 + 0.3 * m1.r ); }
    float far = clamp( ( wide - 0.10 ) * 3.0, 0.0, 1.0 );
    s.base = mix( even_ < 0.5 ? red : white, 0.5 * ( red + white ), far );
    // worn by feet: dull ways between the pews, polished hollows, edges chipped
    float worn = smoothstep( 0.35, 0.7, walk.r + 0.25 * ( m1.r - 0.5 ) );
    s.base = mix( s.base, s.base * vec3( 0.76, 0.73, 0.69 ), 0.6 * worn );
    float j = min( e2.x, e2.y ) + 0.0035 * ( m3.r - 0.5 ) - 0.004 * smoothstep( 0.72, 0.8, m2.r );
    float soft = max( wide * 0.75, 0.0004 );
    float gap = ( 1.0 - smoothstep( 0.0013 - soft, 0.0013 + soft, j ) ) * clamp( 0.0026 / soft, 0.0, 1.0 );
    s.base = mix( s.base, vec3( 0.045, 0.038, 0.031 ), gap * 0.9 );
    s.rough = mix( 0.12, 0.30, worn ) + 0.12 * m2.g + 0.08 * ( m3.g - 0.5 ) + 0.4 * gap;
    vec2 lean = ( k.xy - 0.5 ) * 0.007 + ( ON( 0.4, 0.0 ).ba - 0.5 ) * 0.012 + ( m2.ba - 0.5 ) * 0.010 * worn;
    // every slab sinks a little toward its edge
    vec2 rim = ( smoothstep( 0.012, 0.0, u * side ) - smoothstep( 0.012, 0.0, ( 1.0 - u ) * side ) ) * 0.10 * clamp( 0.006 / wide, 0.0, 1.0 );
    lean += rim * t45;
    s.slope += vec3( lean.x, 0.0, lean.y );
    s.under = 1.0;
    endless( s, 0.010 + 0.02 * worn, 0.07, 6.0 );
  } else if ( stuff == WAX ) {
    s.rough = 0.38 + 0.2 * patch_.g;
    s.wax = 1.0;
    // the flame shines through the upper end
    s.glow = vec3( 1.0, 0.50, 0.17 ) * smoothstep( 0.70, 0.95, paint.g ) * 1.5 * uLamps;
    s.slope += back( rough_( P, 4.0 ).yz ) * 0.10;
  } else if ( stuff == SKIN ) {
    // stucco, alabaster and white marble
    s.rough = 0.50 + 0.14 * ( patch_.g - 0.5 ) - 0.10 * smoothstep( 0.0, 0.5, crest.x );
    s.wax = 0.12;
    s.base *= 0.90 + 0.18 * cloud.r + 0.10 * ( patch_.r - 0.5 );
    float vein = abs( grit( P + 0.4 * vec3( patch_.r ), 0.5 ).r - 0.5 );
    s.base *= 1.0 - 0.12 * ( 1.0 - smoothstep( 0.0, 0.03, vein ) );
    endless( s, 0.075, 0.10, 4.0 );
  } else if ( stuff == LAMP ) s.glow = paint * vec3( 6.0, 4.5, 2.9 ) * 0.5 * uLamps;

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
  float level = smoothstep( 0.55, 0.95, even.y ) * smoothstep( 1.4, 2.6, P.y ) * step( 0.5, float( stuff != FLOOR ) );
  s.base = mix( s.base, vec3( 0.25, 0.225, 0.19 ), 0.45 * level * ( 1.0 - 0.6 * s.metal ) );
  s.metal *= 1.0 - 0.4 * level;
  s.rough = mix( s.rough, 0.95, 0.5 * level );
  if ( stuff == BLOCK || stuff == PLAIN ) s.base *= mix( 0.70, 1.0, smoothstep( 0.3, 2.6, P.y + 0.8 * patch_.r ) );
  s.base *= mix( vec3( 1.0 ), vec3( 0.74, 0.67, 0.58 ), ( 1.0 - smoothstep( 0.25, 0.75, ao ) ) * ( 1.0 - s.metal ) );
  s.rough = clamp( s.rough, 0.045, 1.0 );

  vec3 slope = s.slope - even * dot( s.slope, even );
  // finer than a pixel, a rough surface is only duller
  vec3 n = normalize( even - slope );
  if ( dot( n, V ) < 0.02 ) n = normalize( n + V * ( 0.03 - dot( n, V ) ) );
  N = n;

  Bath here = bath( P + even * 0.62 );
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
  if ( sun.r + sun.g + sun.b > 0.0 ) shineOn( s, n, uSun, sun * uSunLight / PI * 1.15, 0.01, f0 );
  if ( uLamps > 0.0 ) lamps( s, n, even, f0, ao );

  vec3 r = reflect( - V, n );
  float nv = clamp( dot( n, V ), 0.0, 1.0 );
  vec3 F = f0 + ( max( vec3( 1.0 - s.rough ), f0 ) - f0 ) * pow( 1.0 - nv, 5.0 );
  float occl = clamp( pow( nv + ao, exp2( - 16.0 * s.rough - 1.0 ) ) - 1.0 + ao, 0.0, 1.0 );
  // the mirror image must not come from under the surface
  occl *= clamp( 1.0 + 1.4 * dot( r, even ), 0.0, 1.0 );
#ifndef MIRROR
  vec3 seen;
  if ( s.under > 0.0 ) {
    vec2 at = vAt + ( n.xz - even.xz ) * 0.9 * min( 1.0, 6.0 / away );
    float lod = clamp( s.rough * 7.0 - 0.6, 0.0, 4.5 );
    seen = textureLod( uUnder, at, lod ).rgb;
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
  outColor = vec4( clamp( c, 0.0, 400.0 ), 1.0 );
}`;

import * as THREE from 'three';
import catalogue from './models.json';
import { mark } from '../../render/shading';
import { BLOW, BLURRED, wind, WRITE_SPEED } from './wind';
import { LONGEST, REACH, TAU, THICKEST, WIDE } from './format';

/**
 * How leaves and bark are lit. Every shoot knows how much crown lies between it and the light from any side (`tau`), so that a crown is dark
 * inside and bright at its edge also where the shadow map is too coarse to show it. Shoots are ordered so that each prefix samples the crown: from afar only the
 * first are drawn, larger, and each shrinks away before its turn to go comes, so nothing pops.
 */

/** On foot the least shoots of a tree so many metres away are drawn larger than on the map, and fewer: it is their corners that cost there, not their dots. The shader reckons the same. */
export const coarse = (away: number): number => 1 + 0.35 * THREE.MathUtils.smoothstep(away, 4, 14) + 0.6 * THREE.MathUtils.smoothstep(away, 14, 60);
const COARSE = 'mix( 1.0, 1.35, smoothstep( 4.0, 14.0, off_ ) ) + 0.6 * smoothstep( 14.0, 60.0, off_ )';
/** drawn width in pixels below which shoots begin to stand for one another, in the picture and in the finer shadows, and how large one may get against its crown */
export const FEW = 24, FEW_SHADED = 20;
const HUGE = 0.66;
/** Shoots of that size, and still smaller in the picture than they should be: they lie a dozen deep in a crown of a few dots, where a few do. */
const thin = (over: number): number => Math.max(0.1, Math.max(1, over) ** -0.75);
const THIN = 'max( 0.1, pow( max( 1.0, want / most ), - 0.75 ) )';

export const needleLayers = catalogue.leaves.map(({ name }) => ['pinus', 'taxus', 'picea'].includes(name));

export const flora = {
  uLeafLook: { value: null as THREE.Texture | null },
  uLeafForm: { value: null as THREE.Texture | null },
  /** boughs of two and four times the width of a shoot, for afar */
  uBarkLook: { value: null as THREE.Texture | null },
  uBarkForm: { value: null as THREE.Texture | null },
  /** lists of all shoots, of the points of all branches and of all trees, see `field.ts` */
  uShoots: { value: null as THREE.DataTexture | null },
  uPoints: { value: null as THREE.DataTexture | null },
  uTrees: { value: null as THREE.DataTexture | null },
  /** light that comes to every tree from around, see `AMBIENT_FRAGMENT` */
  uAmbient: { value: null as THREE.Texture | null },
  /** optical depth of the crown before a shoot beyond which it is left out */
  uDeep: { value: 2.6 },
  /** which of them shows flowers, chestnut candles and goldenrain panicles come next */
  uBloom: { value: -1 },
  /** size of its pictures against the usual, 1: has one without leaves */
  uLeafKind: { value: Array.from({ length: 24 }, () => new THREE.Vector2(1, 0)) },
  uBarkSize: { value: Array.from({ length: 12 }, () => new THREE.Vector2(1, 1)) },
};
/** what the year does to leaves that fall: how far they have turned, how many are left, how large they are, 1: only the twigs */
export interface Year { uTurn: { value: number }; uLeft: { value: number }; uGrown: { value: number }; uBare: { value: number } }
export const newYear = (): Year => ({ uTurn: { value: 0 }, uLeft: { value: 1 }, uGrown: { value: 1 }, uBare: { value: 0 } });

/** trees far off: the crown leans as one; `at`: metres in the tree. Those near by: `wind.ts` */
const SWAY = /* glsl */ `
vec3 sway( vec3 at ) {
  float high = clamp( at.y / 14.0, 0.0, 1.4 );
  return vec3( gAir.x, 0.0, gAir.y ) * ( 0.24 * high * high * gAir.z );
}`;

/** The matrix of a mesh says which part of the list it draws: first portion, sides and rings of its pattern, height of the picture;
 * then how many pixels wide shoots are to be, and dots per metre of a shadow map */
const LISTS = /* glsl */ `
uniform highp usampler2D uShoots, uPoints;
uniform highp sampler2D uTrees, uList;
#define PATTERN modelMatrix[ 0 ]
ivec2 spot( int i ) { return ivec2( i % ${WIDE}, i / ${WIDE} ); }
vec4 bytes( uint v ) { return vec4( int( v << 24 ) >> 24, int( v << 16 ) >> 24, int( v << 8 ) >> 24, int( v ) >> 24 ) / 127.0; }
vec3 open( vec2 f ) {
  vec3 n = vec3( f.x, 1.0 - abs( f.x ) - abs( f.y ), f.y );
  float t = max( - n.y, 0.0 );
  n.x += n.x >= 0.0 ? - t : t;
  n.z += n.z >= 0.0 ? - t : t;
  return normalize( n );
}
/**
 * own: radius of the crown, mean width of a shoot, 1: stands bare in winter; paint: colour, picture and leaves that are gone;
 * bark: first point, picture, tone; girth against the model; candles: 1 white, 2 red, 3 goldenrain, -1 yew arils; raise: lowest limbs of the model, of this tree, height
 */
struct Tree { mat4 m; vec3 scale, own, bark, raise; vec4 paint, list; float girth, candles; int id, slot, joints, part; };
/** piece: which shoot or piece of a branch, or -1 */
Tree tree( out int piece, out vec2 corner ) {
  Tree t;
  int w = int( PATTERN.y ) + 1, each = w * ( int( PATTERN.z ) + 1 ), mine = gl_VertexID % each;
  vec4 lot = texelFetch( uList, spot( gl_InstanceID + int( PATTERN.x ) ), 0 );
  piece = gl_VertexID / each;
  if ( piece >= int( abs( lot.z ) ) ) { piece = - 1; return t; }
  piece += int( lot.y );
  // close by every shoot is some sprigs
  int kids = lot.z < 0.0 ? 3 : max( 1, int( modelMatrix[ 1 ][ 2 ] ) );
  t.part = kids > 1 ? piece % kids : - 1;
  piece /= kids;
  t.slot = int( lot.w );
  corner = vec2( mine % w, mine / w );
  int id = t.id = int( lot.x );
  ivec2 at = ivec2( ( id % ${Math.floor(WIDE / 7)} ) * 7, id / ${Math.floor(WIDE / 7)} );
  vec4 a = texelFetch( uTrees, at, 0 ), b = texelFetch( uTrees, at + ivec2( 1, 0 ), 0 ), c = texelFetch( uTrees, at + ivec2( 2, 0 ), 0 );
  t.m = transpose( mat4( a, b, c, vec4( 0.0, 0.0, 0.0, 1.0 ) ) );
  t.scale = vec3( length( t.m[ 0 ].xyz ), length( t.m[ 1 ].xyz ), length( t.m[ 2 ].xyz ) );
  t.paint = texelFetch( uTrees, at + ivec2( 3, 0 ), 0 );
  t.list = texelFetch( uTrees, at + ivec2( 4, 0 ), 0 );
  vec4 e = texelFetch( uTrees, at + ivec2( 5, 0 ), 0 );
  vec4 f = texelFetch( uTrees, at + ivec2( 6, 0 ), 0 );
  t.raise = f.xyz;
  t.joints = int( f.w );
  float falls = step( 32.0, e.y );
  t.bark = vec3( e.x, floor( e.y ) - 32.0 * falls, fract( e.y ) * 2.0 );
  t.girth = e.z;
  t.candles = e.w;
  t.own = vec3( t.list.zw, falls );
  return t;
}
/** trees by a roadway have lost their lower limbs: the trunk is longer, the crown shorter by as much */
vec3 raised( vec3 at, vec3 raise ) {
  at.y = at.y < raise.x ? at.y * raise.y / raise.x : raise.y + ( at.y - raise.x ) * ( raise.z - raise.y ) / ( raise.z - raise.x );
  return at;
}
/** the joint that something hangs on */
int jointOf( uvec2 q ) { return int( ( q.x & 3u ) | ( ( ( q.x >> 16 ) & 3u ) << 2 ) | ( ( q.y & 3u ) << 4 ) | ( ( ( q.y >> 16 ) & 3u ) << 6 ) ); }
/** drawn pixels for a metre there */
float denseAt( vec3 p ) {
  if ( modelMatrix[ 1 ][ 1 ] > 0.0 ) return modelMatrix[ 1 ][ 1 ];
  float away = projectionMatrix[ 2 ][ 3 ] == 0.0 ? 1.0 : max( 0.5, - ( viewMatrix * vec4( p, 1.0 ) ).z );
  return projectionMatrix[ 1 ][ 1 ] * PATTERN.w * 0.5 / away;
}
/** from there to the eye */
vec3 lookFrom( vec3 p ) {
  return projectionMatrix[ 2 ][ 3 ] == 0.0 ? vec3( viewMatrix[ 0 ][ 2 ], viewMatrix[ 1 ][ 2 ], viewMatrix[ 2 ][ 2 ] ) : normalize( cameraPosition - p );
}`;

const AMBIENT = /* glsl */ `
uniform highp sampler2D uAmbient;
/** light from above and from below at the height y in a tree */
void ambient( Tree t, float y, out vec3 up, out vec3 down ) {
  ivec2 at = ivec2( ( t.id % ${WIDE / 4} ) * 4, t.id / ${WIDE / 4} );
  float high = clamp( y / t.raise.z * 1.35 - 0.2, 0.0, 1.0 );
  up = mix( texelFetch( uAmbient, at, 0 ).rgb, texelFetch( uAmbient, at + ivec2( 2, 0 ), 0 ).rgb, high );
  down = mix( texelFetch( uAmbient, at + ivec2( 1, 0 ), 0 ).rgb, texelFetch( uAmbient, at + ivec2( 3, 0 ), 0 ).rgb, high );
}`;
/** Sky, walls, paving and lamps as they light a tree: worked out once for a picture at two heights in each, since to do so for every corner of every shoot costs more than all else. */
export const AMBIENT_FRAGMENT = /* glsl */ `
#include <common>
#include <lights_pars_begin>
uniform highp sampler2D uTrees;
uniform vec3 uAbove, uBelow;
void main() {
  ivec2 p = ivec2( gl_FragCoord.xy );
  int id = p.y * ${WIDE / 4} + p.x / 4, k = p.x % 4;
  ivec2 at = ivec2( ( id % ${Math.floor(WIDE / 7)} ) * 7, id / ${Math.floor(WIDE / 7)} );
  if ( at.y >= textureSize( uTrees, 0 ).y ) discard;
  float high = texelFetch( uTrees, at + ivec2( 6, 0 ), 0 ).z;
  vec4 up = vec4( 0.0, high * ( k < 2 ? 0.15 : 0.85 ), 0.0, 1.0 );
  vec3 w = vec3( dot( texelFetch( uTrees, at, 0 ), up ), dot( texelFetch( uTrees, at + ivec2( 1, 0 ), 0 ), up ), dot( texelFetch( uTrees, at + ivec2( 2, 0 ), 0 ), up ) );
  gl_FragColor = vec4( gIndirect( w, vec3( 0.0, k % 2 == 0 ? 1.0 : - 1.0, 0.0 ), gOpenSky( w + vec3( 0.0, 1.3, 0.0 ) ), uAbove, uBelow ), 1.0 );
}`;

const SHOOTS = /* glsl */ `
uniform float uDeep, uLeft, uGrown, uBare, uBloom;
uniform vec2 uLeafKind[ 24 ];
${BLOW}
${SWAY}
/** the first picture of boughs */
#define AFAR ${catalogue.leaves.length}.0
struct Shoot { vec3 was, root, p, across, along, face, uv, tint; float luck, wide, near, sky; vec4 tau; mat3 turn; vec3 own; Tree tree; float high; };
Shoot shoot() {
  Shoot s;
  int id;
  vec2 corner;
  Tree t = tree( id, corner );
  s.wide = 0.0;
  if ( id < 0 ) return s;
  s.own = t.own;
  s.tree = t;
  uvec4 raw = texelFetch( uShoots, spot( int( t.list.x ) + id ), 0 );
  mat4 m = t.m;
  vec3 scale = t.scale;
  s.turn = mat3( m[ 0 ].xyz / scale.x, m[ 1 ].xyz / scale.y, m[ 2 ].xyz / scale.z );
  vec3 at = vec3( unpackSnorm2x16( raw.x ), unpackSnorm2x16( raw.y & 0xffffu ).x ) * ${REACH.toFixed(1)};
  at = raised( at, t.raise );
  s.high = at.y;
  float size = float( ( raw.y >> 16 ) & 255u ) / 255.0;
  s.sky = float( raw.y >> 24 ) / 255.0;
  vec4 frame = bytes( raw.z );
  s.tau = bytes( raw.w );
  s.root = ( m * vec4( at, 1.0 ) ).xyz;
  s.along = normalize( mat3( m ) * open( frame.xy ) );
  s.face = s.turn * open( frame.zw );
  float luck = float( ( id * 7919 ) % 251 ), layer = floor( t.paint.w ), hung = 1.0 - fract( t.paint.w );
  // Summer panicles cover more of the sunlit crown than chestnut candles.
  bool panicle = t.candles > 2.5;
  bool candle = t.candles > 0.5 && s.sky > ( panicle ? 0.32 : 0.42 ) && float( ( id * 13 ) % 100 ) < ( panicle ? 78.0 : 34.0 ) && t.part < 1;
  if ( candle ) layer = uBloom + ( panicle ? 2.0 : 1.0 ), size = 0.27;
  // what is not to be seen goes no further: the wind is the dearest part
  vec2 kind = uLeafKind[ int( layer + 0.5 ) ];
  float dense = denseAt( s.root ), room = ( scale.x + scale.z ) * 0.5, mine = kind.x * size * 2.0 * clamp( sqrt( room ), 0.85, 1.25 );
  // Upright summer panicles are 25–35 cm long regardless of tree age.
  if ( candle ) mine = panicle ? 0.25 + 0.10 * fract( luck * 0.43 ) : mine * 0.5;
  // The 30 cm pine cell includes transparent margins around the brush.
  // A small bough spans twice the width of an individual spray.
  bool needles = kind.y < 0.0, pine = kind.y == -1.0, yew = kind.y == -3.0;
  if ( needles ) mine = ( yew ? 0.75 : 0.59 ) * kind.x * ( 0.94 + 0.12 * fract( luck * 0.43 ) );
  float few = modelMatrix[ 1 ][ 0 ], off_ = distance( m[ 3 ].xz, cameraPosition.xz ) - t.own.x * room;
  if ( modelMatrix[ 1 ][ 1 ] <= 0.0 && projectionMatrix[ 2 ][ 3 ] != 0.0 ) few *= ${COARSE};
  float want = few / ( t.own.y * room * dense ), most = max( 1.0, ${HUGE} * t.own.x / t.own.y ), more = clamp( want, 1.0, most );
  float fraction = ${THIN};
  float keep = 1.18 * pow( more, - 1.8 ) * fraction * uLeft * hung;
  // The first stage already enlarges the surviving boughs. At the
  // cap, thinning continues. A fraction p of the boughs needs 1/p
  // times the area, hence 1/sqrt(p) times the edge length.
  float expansion = 0.0;
  if ( ! candle && ( needles || uBare < 0.5 ) ) {
    // The near cards overlap, so the projected union grows more slowly
    // than their sum. Keep the centre of each aggregate within the
    // original crown as the footprint expands.
    float grown = more * pow( fraction, needles ? -0.30 : -0.43 );
    float spread = ( grown - 1.0 ) * t.own.y / t.own.x;
    expansion = min( 0.65, spread * ( needles ? 0.3 : 0.35 * ( kind.x - 0.38 ) ) );
    more = grown * mix( 1.0, needles ? 0.73 : 0.97, smoothstep( 1.0, 3.0, more ) );
  }
  s.wide = mine * more * uGrown * ( 1.0 - smoothstep( keep * 0.85, keep, ( float( id ) + 0.5 ) / t.list.y ) );
  // over a roadway they are cut to one height
  if ( t.raise.y > t.raise.x * 1.02 ) s.wide *= smoothstep( t.raise.y * 0.9, t.raise.y, at.y + s.along.y * mine * 0.5 );
#ifdef FACES
  // and what lies behind so much of the crown is not seen at all
  float hidden = ( s.tau.x + dot( s.tau.yzw, lookFrom( s.root ) * s.turn ) ) * ${TAU.toFixed(1)} * uLeft * hung * ( 1.0 - uBare * t.own.z );
  s.wide *= 1.0 - smoothstep( uDeep * 0.8, uDeep, hidden );
#endif
  // nor what is outside the picture by more than a shoot is long and the wind throws it
  vec4 seen_ = projectionMatrix * viewMatrix * vec4( s.root, 1.0 );
  if ( any( greaterThan( abs( seen_.xy ), vec2( seen_.w ) + ( 3.5 + s.wide ) * vec2( length( vec2( projectionMatrix[ 0 ][ 0 ], projectionMatrix[ 1 ][ 0 ] ) ), projectionMatrix[ 1 ][ 1 ] ) ) ) ) s.wide = 0.0;
  if ( s.wide <= 0.0 ) return s;
  Bent bent_ = blow( t, jointOf( raw.xy ), s.root, s.along, s.face );
#ifdef SPEEDS
  s.was = vec3( 0.0 );
  // further off nothing moves by a dot while the shutter is open
  if ( uMoving && t.slot >= 0 && projectionMatrix[ 2 ][ 3 ] != 0.0 && distance( s.root, cameraPosition ) < ${BLURRED.toFixed(1)} ) {
    past = 1;
    Bent then_ = blow( t, jointOf( raw.xy ), s.root, s.along, s.face );
    past = 0;
    s.was = then_.p - bent_.p + ( then_.x - bent_.x ) * t.own.y * scale.y * 0.6;
  }
#endif
  float gust = bent_.weight * gAir.z;
  s.root = bent_.p;
  s.along = bent_.x;
  if ( pine ) s.along = normalize( s.along + vec3( 0.0, 0.7 + 0.25 * fract( luck * 0.45 ), 0.0 ) );
  if ( yew ) s.along = normalize( s.along - vec3( 0.0, 0.39 + 0.26 * fract( luck * 0.45 ), 0.0 ) );
  s.face = bent_.y;
  if ( bent_.weight < 1.0 ) s.root += ( 1.0 - bent_.weight ) * sway( at * scale );
  // Yew needles grow in two ranks, facing the sky on either side
  // of a hanging twig. A vertical card reads as one pointed leaf.
  if ( yew ) s.face += vec3( 0.0, 0.49, 0.0 );
  s.face = normalize( s.face - s.along * dot( s.face, s.along ) );
  s.luck = fract( luck * 0.618 + float( max( 0, t.part ) ) * 0.381 );
  s.tint = t.paint.rgb;
  if ( candle ) {
    s.root += s.along * ( panicle ? 0.45 : 0.3 );
    s.along = normalize( s.along * 0.18 + vec3( 0.0, 1.0, 0.0 ) );
    vec3 look = lookFrom( s.root );
    s.face = normalize( look - s.along * dot( look, s.along ) );
    s.tint = panicle ? vec3( 1.0, 1.0, 0.12 ) : t.candles > 1.5 ? vec3( 0.86, 0.2, 0.27 ) : vec3( 1.0, 0.97, 0.9 );
  }
  // one that stands for others stays where its middle was
  if ( expansion > 0.0 ) {
    float height = max( 0.5, t.raise.z - t.raise.y );
    vec3 centre = ( m * vec4( 0.0, t.raise.y + height * 0.55, 0.0, 1.0 ) ).xyz;
    vec3 shrink = vec3( 1.0, min( 1.0, 2.0 * t.own.x / height ), 1.0 );
    s.root += ( centre - s.root - s.along * mine * 0.5 ) * shrink * expansion;
    // With less overlap we see into the crown. Approximate the shorter
    // path through leaves at its original outer surface.
    s.sky = mix( s.sky, 1.0, expansion * ( needles ? 0.3 : 0.13 ) );
    s.tau *= 1.0 - min( 0.35, expansion * ( needles ? 0.75 : 0.55 ) );
  }
  s.root -= s.along * mine * ( more - 1.0 ) * 0.5;
  if ( t.part >= 0 && ! candle ) {
    float k = float( t.part );
    if ( pine ) {
      // Three narrow strips at sixty degrees around the same woody stem.
      float turn = k * 1.04719755;
      s.face = s.face * cos( turn ) + cross( s.along, s.face ) * sin( turn );
    } else {
      float a = k * 2.4 + luck, lean = k < 0.5 ? 0.12 : 0.62 + 0.4 * fract( luck * 0.17 + k * 0.37 );
      vec3 side = cross( s.along, s.face ), to = side * cos( a ) + s.face * sin( a ) * 0.75;
      if ( ! needles ) s.root += s.along * mine * ( k < 0.5 ? 0.42 : 0.1 + 0.11 * k );
      s.along = normalize( s.along * cos( lean ) + to * sin( lean ) );
      s.face = normalize( s.face + to * 0.5 * sin( luck * 3.1 + k * 1.9 ) + side * 0.6 * cos( luck * 1.7 + k * 2.3 ) );
      s.face = normalize( s.face - s.along * dot( s.face, s.along ) );
    }
    float factor = pine ? 0.5 : 0.5 * ( 0.86 + 0.3 * s.luck );
    mine *= factor;
    s.wide *= factor;
  }
  if ( gust > 0.0 && ! candle ) {
    // the leaves stream away from the wind and flutter, the harder it blows the faster, and show their pale undersides
    float push = gust * gust, t0 = when * ( 7.0 + 9.0 * s.luck ) + s.luck * 40.0 + luck, shake = 0.05 * min( 1.0, gust * 4.0 ) + 0.5 * min( 1.2, gust );
    vec2 heading = gAir.xy / max( gAir.z, 1e-6 );
    vec3 side = cross( s.along, s.face ), go = vec3( heading.x, 0.0, heading.y ) * min( 0.9, 0.9 * push ) + side * shake * ( sin( t0 ) + 0.5 * sin( t0 * 2.3 + 1.0 ) ) + s.face * shake * 0.8 * sin( t0 * 1.31 + 2.0 );
    vec3 along = normalize( s.along + go );
    float roll = shake * 1.7 * sin( t0 * 0.83 + s.luck * 9.0 ) + min( 1.5, 1.6 * push ) * sin( s.luck * 31.0 );
    s.face = normalize( s.face - along * dot( s.face, along ) );
    s.face = s.face * cos( roll ) + cross( along, s.face ) * sin( roll );
    s.along = along;
  }
  s.near = candle ? 0.0 : smoothstep( 40.0, 80.0, dense * mine );
#ifdef FACES
  // seen from the edge a flat picture is a line, as no shoot is
  vec3 look = lookFrom( s.root + s.along * mine * 0.4 );
  s.wide *= max( 0.7 * s.near, smoothstep( 0.05, 0.17, abs( dot( look, s.face ) ) ) );
#endif
  if ( s.wide <= 0.0 ) return s;
  float x = corner.x / PATTERN.y, y = corner.y / PATTERN.z;
  // Crop the empty margins of the single shoot, in both geometry and UV.
  if ( needles && t.part >= 0 ) x = 0.5 + ( x - 0.5 ) * ( pine ? 0.65 : 0.83 );
  s.across = cross( s.along, s.face );
  vec3 wideways = s.across, upwards = s.along, bent = vec3( 0.0 );
  if ( candle && panicle ) wideways *= 1.4;
#ifdef FACES
  if ( PATTERN.y > 1.5 ) {
    // folded along its middle and hanging over towards the tip, each a little otherwise
    float fold = s.near * mix( 0.25, 0.75, s.luck ), hang = s.near * mix( 0.1, 0.5, fract( s.luck * 7.3 ) ), a = x - 0.5;
    vec3 down = vec3( 0.0, - 1.0, 0.0 );
    down -= s.along * dot( down, s.along );
    bent = s.face * ( - fold * abs( a ) * 0.6 ) + down * hang * y * y * 0.55;
    vec3 u = s.across - s.face * fold * 0.6 * ( a == 0.0 ? 0.0 : sign( a ) ), v = s.along + down * hang * y * 1.1;
    s.across = normalize( u );
    s.along = normalize( v );
    s.face = normalize( cross( s.across, s.along ) );
    s.across = cross( s.along, s.face );
  }
#endif
  // A horse chestnut's palmate fans hang from the ends of the stalks.
  // Bend the whole fan in both the shadow and the colour pass.
  if ( abs( layer - ${catalogue.leaves.findIndex((l) => l.name === 'aesculus')}.0 ) < 0.5 && ! candle )
    bent.y -= ( 0.12 + 0.14 * s.luck ) * y * y;
  // Yew sprays hang even when represented by a single flat bough.
  if ( yew ) bent.y -= ( 0.12 + 0.18 * s.luck ) * y * y;
  // the tip of a shoot trembles
  vec3 tremble = bent_.weight < 1.0 ? s.face * ( 1.0 - bent_.weight ) * gAir.z * 0.05 * sin( when * ( 3.1 + s.luck ) + s.luck * 40.0 ) * y : vec3( 0.0 );
  s.p = s.root + ( wideways * ( x - 0.5 ) + upwards * ( y - 0.03 ) + bent + tremble ) * s.wide;
  bool bare = uBare * t.own.z * kind.y > 0.5;
  // where one stands for many it shows a bough, with leaves of their true size
  float boughs = more * ( 0.8 + 0.4 * fract( luck * 0.37 ) );
  bool afar = ! candle && t.part < 0;
  float cell = afar ? ( boughs > 1.42 ? 1.0 : 0.0 ) + ( bare ? 2.0 : 0.0 ) : bare ? 3.0 : mod( luck + ( needles ? float( t.part ) : 0.0 ), kind.y > 0.5 ? 3.0 : 4.0 ), flip = mod( floor( luck / 3.0 ), 2.0 );
  if ( yew ) {
    bool fruit = t.candles < -0.5 && mod( luck, 5.0 ) < 1.0;
    if ( afar ) cell += fruit ? 2.0 : 0.0;
    else cell = fruit && t.part == 0 ? 3.0 : mod( luck + float( t.part ), 3.0 );
  } else if ( needles && afar ) cell += mod( luck, 2.0 ) * 2.0;
  s.uv = vec3( ( vec2( mod( cell, 2.0 ), floor( cell * 0.5 ) ) + mix( vec2( 0.006 ), vec2( 0.994 ), vec2( flip > 0.5 ? 1.0 - x : x, 1.0 - y ) ) ) * 0.5, layer + ( afar ? AFAR : 0.0 ) );
  if ( flip > 0.5 ) s.across = - s.across;
  return s;
}`;

/** shadows: close by from the map, just off the leaf itself; where its dots are coarse, from outside the crown, whose own shade is known */
const shadeAt = (coarse: string, at: string) => /* glsl */ `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  mat4 sm = directionalShadowMatrix[ 0 ];
  float dot_ = 1.0 / max( 1e-6, length( vec3( sm[ 0 ][ 0 ], sm[ 1 ][ 0 ], sm[ 2 ][ 0 ] ) ) * directionalLightShadows[ 0 ].shadowMapSize.x );
  ${coarse} = smoothstep( 0.07, 0.26, dot_ );
#ifdef FACES
  // In the map a single enlarged spray can cast for a whole group. Its
  // sunward half would shade the leaves it represents. Step past the
  // extra half-width, at most to the outside of this crown.
  if ( isOrthographic ) {
    float scale = 0.5 * ( s.tree.scale.x + s.tree.scale.z );
    float span = min( ${FEW_SHADED.toFixed(1)} * dot_, ${HUGE} * s.own.x * scale );
    off = min( wayOut, off + 0.5 * max( 0.0, span - s.own.y * scale ) );
  }
#endif
  ${at} = sm * vec4( place + sunward * mix( off + dot_ * 1.2, wayOut, ${coarse} ), 1.0 );
#else
  ${coarse} = 1.0;
#endif`;

const LEAF_VERTEX = /* glsl */ `
invariant gl_Position;
#define FACES
#define SPEEDS
varying vec2 vSpeed;
varying vec3 vViewPosition, vUvw, vAcross, vAlong, vTint, vFromUp, vFromDown;
/** place in the shadow map; how coarse that is, and 2 more where the picture is mirrored */
varying vec4 vLit, vShadow;
varying float vCrownDepth;
#include <common>
#include <fog_pars_vertex>
#include <lights_pars_begin>
#include <shadowmap_pars_vertex>
uniform float gWind, uTurn;
${LISTS}
${AMBIENT}
${SHOOTS}
void main() {
  moment( gTime, 0 );
  Shoot s = shoot();
  if ( s.wide <= 0.0 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
  vec4 mvPosition = viewMatrix * vec4( s.p, 1.0 );
  gl_Position = projectionMatrix * mvPosition;
  {
    vec4 was = projectionMatrix * ( mvPosition + vec4( mat3( viewMatrix ) * s.was, 0.0 ) );
    vSpeed = 0.5 * ( gl_Position.xy / gl_Position.w - was.xy / was.w );
  }
  vViewPosition = - mvPosition.xyz;
  vUvw = s.uv;
  mat3 eye = mat3( viewMatrix );
  vAcross = eye * s.across;
  vAlong = eye * s.along;
  vTint = s.tint;
  vec3 place = s.p, sunward = normalize( directionalLights[ 0 ].direction * eye );
  float leaves = uLeft * mix( 1.0, 0.25, uBare * s.own.z );
  vec4 tau = s.tau * ${TAU.toFixed(1)} * leaves;
  vec3 inTree = sunward * s.turn;
  float before = max( 0.0, tau.x + dot( tau.yzw, inTree ) );
  float wayOut = before * 0.9 + 0.5, off = 0.1;
  float coarse_;
  vec4 at_ = vec4( 0.0 );
  ${shadeAt('coarse_', 'at_')}
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  // The same estimate of the outer surface as for coarse shadows, in depth units.
  vCrownDepth = - ( sm * vec4( sunward, 0.0 ) ).z * wayOut;
#endif
  vShadow = vec4( at_.xyz, coarse_ + ( dot( cross( s.across, s.along ), s.face ) < 0.0 ? 2.0 : 0.0 ) );
  // the ground below lies in the shade of the crown itself
  float sky = pow( s.sky, leaves * 1.15 ), below = exp( - max( 0.0, tau.x - tau.z ) * 0.7 ) * mix( 1.0, 0.45, leaves );
  vec3 up, down;
  ambient( s.tree, s.high, up, down );
  // light that leaves have thrown on to one another is green
  // what falls on leaves in the sun goes on from there, half through them, half back: that is what makes the inside of a crown glow
  float clouds = gCloud( s.root.xz );
  vec3 around = ( up * sky + down * below ) * 0.5 + directionalLights[ 0 ].color * clouds * 0.5 * exp( - before * 0.55 );
  around *= vec3( 0.12, 0.145, 0.075 ) * mix( vec3( 1.0 ), s.tint * vec3( 1.0, 0.75, 1.0 ), uTurn ) * leaves;
  // The light grid already knows the ground colour. A lower tier sees
  // it directly, while another tier between here and the ground cuts it off.
  // Keep scattered light local to the illuminated sprays.
  if ( s.own.z > 0.5 ) {
    below *= 1.0 + leaves * below * 1.35;
    around *= 0.24 + 0.76 * max( sky, below );
    // Where an enlarged spray stands for many, it also carries the light
    // that the uppermost layer transmitted to its neighbours.
    sky = mix( sky, sqrt( sky ), coarse_ );
  }
  vFromUp = up * sky + around;
  vFromDown = down * below + around;
  // sun through the crown; sky seen; how far it has turned; luck
  // every tree has its own time; the tips turn first, and what has lost leaves is further on
  float late = fract( float( s.tree.id ) * 0.618 ) * ( 1.0 - fract( s.tree.paint.w ) );
  float turned = clamp( uTurn * ( 1.9 - 1.7 * late * late ) - 0.6 * s.luck - 0.55 * ( 1.0 - sky ), 0.0, 1.0 );
  vLit = vec4( exp( - before * ( 0.6 - 0.22 * coarse_ * s.own.z ) ) * clouds, sky, turned, s.luck );
  #include <fog_vertex>
}`;

/** Snow as it lies on boughs and twigs, thicker than the thin ones are themselves: how much of it is seen where the surface looks up by `up`. Runs after the shared light, whose snow is made for roofs and streets. */
const SNOW = /* glsl */ `
float gFlakes( vec3 w, float open, float up, float from, float to ) {
  float heaps = 0.6 * gNoise( w.xz * 3.1 + w.y ) + 0.4 * gNoise( w.xz * 9.0 - w.y * 2.0 );
  return gSnow * smoothstep( from, to, up + 0.7 * ( heaps - 0.5 ) ) * smoothstep( 0.02, 0.2, open * 4.0 );
}
const vec3 WHITE = vec3( 0.86, 0.9, 0.97 );`;

// Hashed alpha testing (Wyman and McGuire, 2017). Both adjacent grids are
// anchored in the atlas. Restore a uniform distribution after interpolation.
const FRINGE = /* glsl */ `
float hashTwig( vec2 cell ) {
  vec3 a = fract( vec3( cell.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
  a += dot( a, a.yzx + 33.33 );
  return fract( ( a.x + a.y ) * a.z );
}
float leafCut( vec3 coord, float a, float usual ) {
  float layer = mod( floor( coord.z + 0.5 ), ${catalogue.leaves.length}.0 );
  if ( ${needleLayers.flatMap((yes, i) => yes ? [`layer != ${i}.0`] : []).join(' && ')} ) return usual;
  vec2 pix = coord.xy * vec2( textureSize( uLeafLook, 0 ).xy );
  vec2 dx = dFdx( pix ), dy = dFdy( pix );
  // On an edge-on bough, a square based on the longest derivative
  // stretches across many pixels. Limit the grid by the projected area.
  float area = abs( dx.x * dy.y - dx.y * dy.x );
  float level = 0.5 * log2( max( 1.0, area ) );
  // Avoid exposing the adjacent cell when the footprint spans a
  // substantial part of this one on nearly edge-on boughs.
  vec2 border = 0.5 - abs( fract( coord.xy * 2.0 ) - 0.5 );
  if ( any( lessThan( border * vec2( textureSize( uLeafLook, 0 ).xy ), abs( dx ) + abs( dy ) ) ) ) return 1.1;
  if ( a <= 0.06 || a >= 0.84 ) return usual;
  vec2 pos = pix * exp2( - floor( level ) );
  float t = fract( level ), h = mix( hashTwig( floor( pos ) ), hashTwig( floor( pos * 0.5 ) ), t );
  float b = max( min( t, 1.0 - t ), 0.0001 ), tail = min( h, 1.0 - h );
  float cdf = tail < b ? tail * tail / ( 2.0 * b * ( 1.0 - b ) ) : ( tail - 0.5 * b ) / ( 1.0 - b );
  float r = h < 0.5 ? cdf : 1.0 - cdf;
  return mix( usual, 0.1 + 0.74 * r, smoothstep( 0.45, 1.85, level ) );
}
`;

const LEAF_FRAGMENT = /* glsl */ `
varying vec2 vSpeed;
varying vec3 vUvw, vAcross, vAlong, vTint, vFromUp, vFromDown;
varying vec4 vLit, vShadow;
varying float vCrownDepth;
uniform highp sampler2DArray uLeafLook, uLeafForm;
${FRINGE}
uniform float uBare, uBloom;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <bsdfs>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <lights_lambert_pars_fragment>
${SNOW}
#include <shadowmap_pars_fragment>
#ifdef VEIL
void main() {
  float a = texture( uLeafLook, vUvw ).a;
  if ( a < leafCut( vUvw, a, 0.5 ) ) discard;
  gl_FragColor = vec4( 0.0 );
}
#else
void main() {
  vec4 look = texture( uLeafLook, vUvw ), form = texture( uLeafForm, vUvw );
  // the others are cut out by the depth that is drawn first: a card that cuts dots out works them all out, seen or not
#if defined( HAZE )
  if ( look.a < 0.04 ) discard;
#elif defined( CUTS )
  if ( look.a < leafCut( vUvw, look.a, 0.5 ) ) discard;
#endif
  float kind = mod( vUvw.z + 0.5, ${catalogue.leaves.length}.0 ) - 0.5;
  float mirrored = step( 1.5, vShadow.w ), vCoarse = vShadow.w - 2.0 * mirrored;
  vec3 vFace = cross( vAcross, vAlong ) * ( 1.0 - 2.0 * mirrored );
  vec2 lean = vec2( form.a, form.g ) * 2.0 - 1.0;
  vec3 viewDir = normalize( vViewPosition );
  vec3 normal = normalize( vAcross * lean.x + vAlong * lean.y + vFace * sqrt( max( 0.04, 1.0 - dot( lean, lean ) ) ) );
  // the lower side is paler and dull
  bool under = dot( normal, viewDir ) < 0.0;
  if ( dot( vFace, viewDir ) < 0.0 != under ) normal = normalize( normal - 1.6 * dot( normal, viewDir ) * viewDir ), under = dot( vFace, viewDir ) < 0.0;
  if ( under ) normal = - normal;
  vec3 nonPerturbedNormal = normal;
  bool needles = ${needleLayers.flatMap((yes, i) => yes ? [`abs( kind - ${i}.0 ) < 0.5`] : []).join(' || ')};
  float grey = dot( look.rgb, vec3( 0.3, 0.6, 0.1 ) ), wood = smoothstep( 0.05, 0.02, form.r ) ;
  vec3 green = look.rgb * mix( vTint, vec3( 1.0 ), vLit.z );
  vec3 leaf = mix( green, vTint * ( 0.34 + grey * 5.2 ), smoothstep( 0.0, 1.0, vLit.z * 1.5 - 0.5 * fract( vLit.w * 7.0 + grey * 3.0 ) ) );
  // no two alike: some duller, some yellower
  float own = fract( vLit.w * 13.0 ), other = fract( vLit.w * 29.0 + 0.3 );
  leaf *= ( 0.66 + 0.5 * own ) * mix( vec3( 0.9, 1.0, 1.06 ), vec3( 1.1, 1.0, 0.82 ), other );
  // the leaves of a copper beech or a blood plum are wine red
  float red = smoothstep( 1.7, 2.1, vTint.r / vTint.g ) * ( 1.0 - vLit.z );
  // leaves in the shade are dark and bluish, the young ones at the tips yellower
  leaf *= mix( mix( vec3( 0.63, 0.79, 0.66 ), vec3( 0.89, 0.96, 0.84 ), smoothstep( 0.0, 0.5, vLit.y ) ), vec3( 1.22, 1.08, 0.66 ), smoothstep( 0.45, 0.95, vLit.y ) * smoothstep( 0.55, 0.95, vLit.w ) * ( 1.0 - max( vLit.z, red ) ) );
  // in photographs of crowns red is 0.5 to 0.8 of green and blue 0.15 to 0.3
  leaf = mix( vec3( dot( leaf, vec3( 0.3, 0.6, 0.1 ) ) ) * mix( vec3( 0.93, 1.01, 0.75 ), vec3( 0.96, 0.52, 0.6 ), red ), leaf, mix( 0.66, 0.15, red ) ) * mix( 0.88, 1.0, vCoarse );
  // Warm the tips of exposed needles. Only broad leaves get
  // the warm grey mix and the vein contrast of the herbarium scans.
  if ( needles ) {
    // The register tint is for broad leaves. A yew stays blue-green
    // even when the autumn sun catches the ends of its shoots.
    leaf = look.rgb * mix( vec3( 1.0 ), vTint, 0.28 ) * ( 0.66 + 0.23 * own );
  }
  // The grey of the leaf scans would bleach the yellow petals.
  if ( abs( kind - uBloom - 2.0 ) < 0.5 ) leaf = green;
  leaf = mix( leaf, look.rgb, wood );
  // veins that are pale in the light are dark against it
  float petal = step( abs( kind - uBloom - 1.0 ), 1.25 ), vein = mix( pow( clamp( grey / 0.105, 0.5, 2.0 ), - 1.5 ), 1.0, petal );
  vec3 through = leaf * ( needles ? 1.0 : vein ) * mix( mix( mix( vec3( 1.55, 1.56, 0.82 ), vec3( 1.1, 0.6, 0.62 ), red ), vec3( 1.3, 1.2, 0.55 ), vLit.z ), vec3( 0.8, 0.75, 0.75 ), petal ) * ( form.r * form.r ) * 2.0 * ( 1.0 - wood );
  if ( under && petal < 0.5 ) leaf = mix( leaf, dot( leaf, vec3( 0.3, 0.6, 0.1 ) ) * vec3( 1.08, 1.12, 0.92 ), ( needles ? 0.4 : 0.24 ) * ( 1.0 - wood ) ) * mix( 1.15, 1.0, wood );
  vec4 diffuseColor = vec4( leaf, 1.0 );
  vec3 totalEmissiveRadiance = vec3( 0.0 );
  float specularStrength = 1.0;
  #include <lights_lambert_fragment>
  leaf = diffuseColor.rgb;
  // A tuft reflects light between needles even when little passes through
  // each needle. The back of a single flat leaf misses this diffuse light.
  // A filtered needle and a dark twig can both have near-zero transmission.
  // Keep some scattered light on both, attenuating it inside the crown.
  float exposed = needles ? ( 0.2 + 0.8 * vLit.y + 0.58 * gSnow ) * ( under ? 0.8 : 1.0 ) : 1.0;
  vec3 tuft = leaf * clamp( 1.25 - 2.5 * form.r, 0.0, 1.0 ) * ( 1.0 - ( needles ? 0.35 : 1.0 ) * wood ) * ( 1.0 - red ) * exposed;
  if ( gSnow > 0.0 ) {
    // on needles in cushions, on bare twigs all along
    float lies = gFlakes( gW, gS.y, gN.y * ( 0.55 + 0.45 * vLit.y ), mix( 0.2, - 0.6, wood ), mix( 0.65, 0.15, wood ) );
    leaf = mix( leaf, WHITE, lies );
    through *= 1.0 - lies;
    tuft *= 1.0 - lies;
  }
  vec3 toSun = directionalLights[ 0 ].direction;
  float shade = 1.0;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  DirectionalLightShadow q = directionalLightShadows[ 0 ];
  // four dots of the map, blended, are enough on leaves: a wider and dearer filter is not to be seen there
  vec3 at = vShadow.xyz;
  if ( at.x > 0.0 && at.x < 1.0 && at.y > 0.0 && at.y < 1.0 && at.z < 1.0 ) {
    vec2 dot_ = at.xy * q.shadowMapSize - 0.5, part = fract( dot_ );
    ivec2 o = ivec2( floor( dot_ ) ), i = ivec2( 1, 0 );
    vec4 gap = vec4( at.z + q.shadowBias ) - vec4( texelFetch( directionalShadowMap[ 0 ], o, 0 ).r, texelFetch( directionalShadowMap[ 0 ], o + i.xy, 0 ).r, texelFetch( directionalShadowMap[ 0 ], o + i.yx, 0 ).r, texelFetch( directionalShadowMap[ 0 ], o + i.xx, 0 ).r );
    vec4 free = step( gap, vec4( 0.0 ) );
    // The first leaf in the shadow map is opaque. Within the same broadleaf
    // crown let sun through that layer and attenuate it by the baked optical
    // depth. Outside the crown a building or another tree still cuts it off.
    if ( ! needles ) {
      vec4 inside = clamp( 1.0 - gap / max( vCrownDepth, 1e-7 ), 0.0, 1.0 );
      // A coarse shadow texel covers a group of shoots. Its first hit
      // cannot black out the whole group. Account for the gaps here,
      // leaving the optical depth to the multiplication below.
      float pass = mix( 0.39 * vLit.x, isOrthographic ? 0.64 : 0.0, vCoarse );
      free += ( 1.0 - free ) * inside * ( pass * ( 1.0 - wood ) * ( 1.0 - gSnow ) );
    }
    shade = mix( 1.0, mix( mix( free.x, free.y, part.x ), mix( free.z, free.w, part.x ), part.y ), q.shadowIntensity );
  }
#endif
  shade *= mix( 1.0, vLit.x, vCoarse );
  float deep = form.b;
  vec3 sun = directionalLights[ 0 ].color * shade;
  float facing = dot( normal, toSun );
  if ( needles ) {
    // Crossed strips have unrelated normals. Use the shoot axis and the
    // open sky above this tier for the tuft, keeping some needle relief.
    vec3 up = viewMatrix[ 1 ].xyz;
    vec3 tip = normalize( up + 0.9 * vAlong );
    facing = mix( facing, dot( tip, toSun ), 0.63 );
    // Sunlit tips of Austrian pines turn olive. Keep the blue skylight
    // in the shade and the untinted snow on top of the shoots.
    if ( abs( kind - ${catalogue.leaves.findIndex((l) => l.name === 'pinus')}.0 ) < 0.5 ) sun *= mix( vec3( 1.54, 1.22, 0.91 ), vec3( 1.0 ), max( wood, gSnow ) );
  }
  // Thin outer leaflets transmit more yellow-green than they reflect.
  // Apply to the direct beam alone so that dark gaps stay dark.
  if ( ! needles ) {
    float exposed = ( 1.0 - max( max( red, vLit.z ), max( petal, wood ) ) ) * deep;
    sun *= 1.0 + exposed * ( 0.43 * vLit.y - 0.24 );
    through *= 1.0 + exposed * vLit.y * vec3( 0.46, 0.35, 0.02 );
  }
  gSunPart = RECIPROCAL_PI * sun * ( leaf * max( facing, 0.0 ) * mix( 0.6, 1.0, deep ) + through * max( - facing, 0.0 ) );
  // A card averages many leaf surfaces. Only a fraction share the
  // filtered normal well enough to reflect a highlight together.
  // Apply the same roughness loss to sunlight and reflected sky.
  vec3 nW = normal * mat3( viewMatrix ), half_ = normalize( toSun + viewDir );
  float dull = under ? 0.25 : 1.0, graze = 0.03 + 0.16 * pow( 1.0 - max( 0.0, dot( normal, viewDir ) ), 5.0 );
  gSunPart += sun * dull * ( needles ? 0.004 : 0.012 ) * mix( 1.0, 0.5, vCoarse ) * pow( max( 0.0, dot( normal, half_ ) ), 22.0 ) * step( 0.0, facing ) * ( 1.0 - wood );
  float rise = 0.5 + 0.5 * nW.y;
  if ( needles ) rise = mix( rise, 0.74, 0.7 );
  vec3 seen = mix( vFromDown, vFromUp, rise ), behind = mix( vFromUp, vFromDown, rise );
  // A spray includes backlit leaflets on either side of its mean normal.
  // The Freyung shade comparison puts diffuse transmission at 1.5 times
  // the single direction estimate. Keep the beam and the woody parts.
  float spread = needles ? 1.0 : 1.0 + 0.5 * ( 1.0 - wood );
  vec3 light = gSunPart + RECIPROCAL_PI * deep * ( leaf * seen + spread * through * behind );
  // Overcast daylight still reaches the gaps between needles.
  // Only light on the visible side of a tuft replaces the scattered light.
#if NUM_HEMI_LIGHTS > 0
  vec3 scattered = 0.56 * hemisphereLights[ 0 ].skyColor + 0.22 * directionalLights[ 0 ].color;
  vec3 bounce = vec3( 0.80, 1.0, 0.72 ) * scattered * tuft * clamp( 1.0 - 2.0 * sun.g * ( needles ? max( facing, 0.0 ) : 1.0 ), 0.0, 1.0 );
  light += RECIPROCAL_PI * deep * bounce;
#endif

  // hair and wax are rough: of the sky they show no picture, only its light from that side
  light += RECIPROCAL_PI * ( needles ? 0.02 : 0.16 ) * dull * graze * deep * ( 1.0 - wood ) * mix( vFromDown, vFromUp, 0.5 + 0.5 * ( reflect( - viewDir, normal ) * mat3( viewMatrix ) ).y );
#if NUM_DIR_LIGHTS > 1
  light += RECIPROCAL_PI * directionalLights[ 1 ].color * leaf * max( 0.0, dot( normal, directionalLights[ 1 ].direction ) ) * vLit.y;
#endif
  gl_FragColor = vec4( light, 1.0 );
  #include <fog_fragment>
  #include <dithering_fragment>
  // no ink round leaves
  ${WRITE_SPEED}
#ifdef HAZE
  gl_FragColor.a = look.a;
  gNormalOut.a = gSunOut.a = 0.0;
#endif
}
#endif`;

const LEAF_SHADOW_VERTEX = /* glsl */ `
varying vec3 vUvw;
#include <common>
uniform float gWind, gTime;
${LISTS}
${SHOOTS}
void main() {
  moment( gTime, 0 );
  Shoot s = shoot();
  vUvw = s.uv;
  gl_Position = projectionMatrix * viewMatrix * vec4( s.p, 1.0 );
  if ( s.wide <= 0.0 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
}`;
const LEAF_SHADOW_FRAGMENT = /* glsl */ `
varying vec3 vUvw;
uniform highp sampler2DArray uLeafLook;
${FRINGE}
uniform float uBare;
#include <common>
#include <packing>
void main() {
  float a = texture( uLeafLook, vUvw ).a;
  // bare twigs are thinner than the dots of the map
  if ( a < leafCut( vUvw, a, mix( 0.5, 0.22, uBare ) ) ) discard;
  gl_FragColor = packDepthToRGBA( gl_FragCoord.z );
}`;

const BOUGH = /* glsl */ `
${LISTS}
${BLOW}
${SWAY}
struct Point { vec3 p, along, side; float r, far, thick, sky; bool last, trunk; int joint; };
Point point( int i ) {
  uvec4 q = texelFetch( uPoints, spot( i ), 0 );
  Point p;
  p.p = vec3( unpackSnorm2x16( q.x ), unpackSnorm2x16( q.y & 0xffffu ).x ) * ${REACH.toFixed(1)};
  p.r = float( q.y >> 16 ) / 65535.0 * ${THICKEST.toFixed(1)};
  p.far = float( q.z & 16383u ) / 16383.0 * ${LONGEST.toFixed(1)};
  float t = float( ( q.z >> 14 ) & 511u ) / 511.0;
  p.thick = t * t * ${THICKEST.toFixed(1)};
  p.sky = float( ( q.z >> 23 ) & 127u ) / 127.0;
  p.last = ( ( q.z >> 30 ) & 1u ) == 1u;
  p.trunk = ( q.z >> 31 ) == 1u;
  vec4 d = bytes( q.w );
  p.along = open( d.xy );
  p.side = open( d.zw );
  p.joint = jointOf( q.xy );
  return p;
}
/** skin: way round, metres along, thickness, metres round; front: how a ribbon that faces the eye bulges towards it */
struct Bough { vec3 was, p, n, front, foot, own; vec2 bark; vec4 skin; float sky, round_, high, solid, level, cap; Tree tree; };
bool bough( out Bough b ) {
  int id;
  vec2 corner;
  Tree t = tree( id, corner );
  if ( id < 0 ) return false;
  id += int( t.bark.x );
  Point a = point( id );
  if ( a.last ) return false;
  Point z = point( id + 1 );
  mat4 m = t.m;
  b.foot = m[ 3 ].xyz;
  b.own = t.own;
  b.tree = t;
  // the older the tree, the thicker the wood that carries it; twigs are twigs
  vec2 stout = mix( vec2( 1.0 ), vec2( t.girth ), smoothstep( 0.02, 0.12, a.thick ) );
  a.r *= stout.x;
  z.r *= stout.y;
  a.thick *= stout.x;
  b.bark = t.bark.zy;
  float s = corner.y / PATTERN.z, l = length( z.p - a.p );
  // between the points wood bends in a curve
  vec3 at = mix( a.p, z.p, s ), along = mix( a.along, z.along, s );
  if ( s > 0.0 && s < 1.0 ) {
    float q = 1.0 - s;
    at = a.p * ( 1.0 + 2.0 * s ) * q * q + z.p * s * s * ( 3.0 - 2.0 * s ) + l * ( a.along * s * q * q - z.along * s * s * q );
    along = 6.0 * s * q * ( z.p - a.p ) / l + a.along * q * ( 1.0 - 3.0 * s ) + z.along * s * ( 3.0 * s - 2.0 );
  }
  along = normalize( along );
  at = raised( at, t.raise );
  b.high = at.y;
  float r = mix( a.r, z.r, s ), far = mix( a.far, z.far, s );
  b.sky = mix( a.sky, z.sky, s );
  b.solid = 1.0;
  // Measure the root collar from the soil, independently of the crown's
  // stretch. The silhouette settles back to the measured girth by 1 m.
  float height = max( 0.0, at.y * t.scale.y ), turn = a.thick * 91.0;
  float collar = min( 0.96, 0.32 + a.thick * t.scale.x );
  float swell = a.trunk ? 1.0 - smoothstep( 0.0, collar, height ) : 0.0;
  b.skin = vec4( 0.0, far, r, a.thick * 6.283 );
  vec3 u = mix( a.side, z.side, s );
  Bent hung = blow( t, a.joint, ( m * vec4( at, 1.0 ) ).xyz, normalize( mat3( m ) * along ), normalize( mat3( m ) * u ) );
  b.level = smoothstep( 0.03, 0.4, 1.0 - abs( hung.x.y ) );
  b.cap = 0.0;
  // so high lies the snow on it
  float heap = 0.0;
#ifdef SPEEDS
  heap = gSnow * b.level * mix( 0.007, 0.03, smoothstep( 0.0, 0.05, r ) );
#endif
#ifdef SPEEDS
  b.was = vec3( 0.0 );
  if ( uMoving && t.slot >= 0 && projectionMatrix[ 2 ][ 3 ] != 0.0 && distance( hung.p, cameraPosition ) < ${BLURRED.toFixed(1)} ) {
    past = 1;
    Bent then_ = blow( t, a.joint, ( m * vec4( at, 1.0 ) ).xyz, normalize( mat3( m ) * along ), normalize( mat3( m ) * u ) );
    past = 0;
    b.was = then_.p - hung.p;
  }
#endif
  if ( hung.weight < 1.0 ) hung.p += ( 1.0 - hung.weight ) * sway( at * t.scale );
  if ( PATTERN.y < 1.5 ) {
    vec3 p = hung.p, look = lookFrom( p ), side = normalize( cross( hung.x, look ) );
    float x = corner.x * 2.0 - 1.0, true_ = r * ( 1.0 + swell * 0.2 ) * ( t.scale.x + t.scale.z ) * 0.5;
#ifdef HAZE
    // thinner than a dot: a dot wide, and so much of it as there is
    float wide = max( true_, 0.6 / denseAt( p ) );
    b.solid = true_ / wide;
#else
    float wide = max( true_, 0.5 / denseAt( p ) );
#endif
    b.p = p + side * x * wide;
    if ( heap > 0.0 ) {
      heap *= smoothstep( 0.0, 0.5, abs( side.y ) );
      if ( side.y * x > 0.0 ) b.p += side * x * heap;
      b.cap = ( heap + wide * 0.35 * step( 0.001, heap ) ) / ( 2.0 * wide + heap );
    }
    b.n = side * x;
    b.front = normalize( cross( side, hung.x ) );
    b.front *= sign( dot( b.front, look ) );
    b.round_ = x;
    b.skin.x = x * 0.25;
    return true;
  }
  vec3 x = hung.x, v = normalize( hung.y - x * dot( hung.y, x ) ), w = cross( x, v );
  // only the half that is turned to the eye is there, and a little more, for old trunks have bulges
  vec3 to = lookFrom( hung.p );
  float q = atan( dot( to, w ), dot( to, v ) ) + ( corner.x / PATTERN.y - 0.5 ) * ( PATTERN.y > 8.0 ? 3.9 : 3.4 ), way = q / 6.28318, roots = 4.0 + mod( floor( turn ), 3.0 ), phase = q * roots + turn + 0.7 * sin( q * 2.0 + turn ), lobe = 0.5 + 0.5 * cos( phase );
  // old trunks are not round
  float uneven = a.trunk || a.thick > 0.09 ? 1.0 + 0.045 * sin( q * 3.0 + turn + far * 0.7 ) + 0.03 * sin( q * 5.0 + far * 1.9 ) : 1.0;
  vec3 n = v * cos( q ) + w * sin( q );
  // roots run out from an old trunk like buttresses
  float ridge = lobe * lobe, reach = swell * ( 0.18 + 0.26 * swell ) * smoothstep( 0.03, 0.24, a.thick );
  float flare = 0.055 * swell + reach * ridge;
  if ( a.trunk && a.thick > 0.24 ) {
    // A local swelling below a scaffold limb on an old trunk.
    float knot = max( 0.0, cos( q * 2.0 + turn ) ) * ( 1.0 - smoothstep( 0.0, 0.42, abs( at.y - t.raise.y * 0.8 ) ) );
    uneven += 0.11 * knot * knot;
  }
  b.p = hung.p + n * r * ( t.scale.x + t.scale.z ) * 0.5 * uneven * ( 1.0 + flare );
  b.p.y += heap * smoothstep( 0.1, 0.7, n.y );
  // The sides of each rib face away from its crest.
  b.n = normalize( n + cross( x, n ) * ( reach * roots * lobe * sin( phase ) ) + x * flare );
  b.front = vec3( 0.0 );
  b.round_ = 0.0;
  b.skin.x = way;
  return true;
}`;
const WOOD_VERTEX = /* glsl */ `
#define SPEEDS
varying vec2 vSpeed;
varying vec3 vViewPosition, vNormal, vFront, vFromUp, vFromDown;
varying vec4 vSkin, vLit;
varying float vCoarse, vRound, vTone, vLayer, vSolid;
#include <common>
#include <fog_pars_vertex>
#include <lights_pars_begin>
#include <shadowmap_pars_vertex>
uniform float gWind, uLeft, uBare;
uniform vec2 uBarkSize[ 12 ];
${BOUGH}
${AMBIENT}
void main() {
  moment( gTime, 0 );
  Bough b;
  if ( ! bough( b ) ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
  vec3 n = normalize( b.n * 0.8 + b.front * 0.6 ), place = b.p;
  vec4 skin = b.skin;
  vec4 mvPosition = viewMatrix * vec4( place, 1.0 );
  gl_Position = projectionMatrix * mvPosition;
  {
    vec4 was = projectionMatrix * ( mvPosition + vec4( mat3( viewMatrix ) * b.was, 0.0 ) );
    vSpeed = 0.5 * ( gl_Position.xy / gl_Position.w - was.xy / was.w );
  }
  vViewPosition = - mvPosition.xyz;
  mat3 eye = mat3( viewMatrix );
  vNormal = eye * b.n;
  vFront = eye * b.front;
  vRound = b.round_;
  vSolid = b.solid;
  // The yew also uses the cherry scan. Carry the evergreen flag with
  // the tint so the dark, red underbark stays confined to these trees.
  vTone = b.own.z < 0.5 ? -b.bark.x : b.bark.x;
  vLayer = b.bark.y;
  vec2 size = uBarkSize[ int( vLayer + 0.5 ) ];
  // Older planes shed larger plates. The same scan stretches over fewer
  // repeats and follows the twists of the stem.
  if ( abs( vLayer - ${catalogue.barks.findIndex((b) => b.name === 'plane')}.0 ) < 0.5 ) {
    float old = smoothstep( 0.12, 0.42, skin.w / 6.283 );
    size *= 1.0 + old * 0.68;
    skin.y += old * 0.13 * sin( skin.x * 12.566 + skin.y * 1.3 );
  }
  // the pattern closes round every bough; young ones have a finer one
  float fine = clamp( skin.w / size.x, 0.3, 1.0 ), round_ = max( 1.0, floor( skin.w / ( size.x * fine ) + 0.5 ) );
  vSkin = vec4( skin.x * round_, - skin.y / ( size.y * fine ), skin.z, place.y - b.foot.y );
  vec3 sunward = normalize( directionalLights[ 0 ].direction * eye );
  float leaves = uLeft * mix( 1.0, 0.2, uBare * b.own.z ), sky = pow( max( 0.02, b.sky ), leaves );
  float wayOut = b.own.x * ( 1.0 - sky ) + 0.4, off = 0.03 + skin.z * 0.1;
  place += n * 0.03;
  ${shadeAt('vCoarse', 'vDirectionalShadowCoord[ 0 ]')}
  vec3 up, down;
  ambient( b.tree, b.high, up, down );
  // of the light from the sides a bough gets one half, and more or less as it leans
  vFromUp = mix( down, up, clamp( 0.8 + 0.2 * n.y, 0.0, 1.0 ) ) * mix( 0.26, 1.0, sky );
  vFromDown = mix( down, up, clamp( 0.2 + 0.2 * n.y, 0.0, 1.0 ) ) * mix( 0.6, 1.0, sky );
  vLit = vec4( mix( sky, 1.0, 0.1 ) * gCloud( place.xz ), sky, b.level, b.cap );
  #include <fog_vertex>
}`;
const WOOD_FRAGMENT = /* glsl */ `
varying vec2 vSpeed;
varying vec3 vNormal, vFront, vFromUp, vFromDown;
varying vec4 vSkin, vLit;
varying float vCoarse, vRound, vTone, vLayer, vSolid;
uniform highp sampler2DArray uBarkLook, uBarkForm;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <bsdfs>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <lights_lambert_pars_fragment>
${SNOW}
#include <shadowmap_pars_fragment>
void main() {
  vec3 uvw = vec3( vSkin.xy, vLayer );
  vec4 look = texture( uBarkLook, uvw );
  vec3 normal = normalize( vNormal + vFront * sqrt( max( 0.0, 1.0 - vRound * vRound ) ) ), nonPerturbedNormal = normal;
  float young = smoothstep( 0.05, 0.012, vSkin.z );
  {
    // across and along the bough as the picture lies on it
    vec3 dp1 = dFdx( - vViewPosition ), dp2 = dFdy( - vViewPosition );
    vec2 d1 = dFdx( vSkin.xy ), d2 = dFdy( vSkin.xy );
    vec3 a = cross( dp2, normal ), b = cross( normal, dp1 ), t = a * d1.x + b * d2.x, u = a * d1.y + b * d2.y;
    float s = inversesqrt( max( 1e-20, max( dot( t, t ), dot( u, u ) ) ) );
    vec2 lean = texture( uBarkForm, uvw ).ag * 2.0 - 1.0;
    normal = normalize( normal + ( t * s * lean.x - u * s * lean.y ) * mix( 1.15, 0.3, young ) );
  }
  // Reserved above the natural bark range (0.85–1.15). Limewash
  // follows the actual trunk, including its bend and bark relief.
  bool limed = vTone > 1.5;
  vec3 bark = look.rgb * ( limed ? 1.0 : abs( vTone ) );
  bark = mix( bark, vec3( dot( bark, vec3( 0.4, 0.5, 0.1 ) ) ) * vec3( 1.0, 0.91, 0.8 ), 0.6 * young );
  // old bark in the city is grey more than brown
  bark = mix( bark, vec3( dot( bark, vec3( 0.35, 0.55, 0.1 ) ) ) * vec3( 1.06, 1.03, 0.97 ), 0.8 - 0.35 * young );
  // Plate edges shelter the floor of the furrows even in direct light.
  if ( ! isOrthographic && vTone > 0.0 ) bark *= mix( 0.36 + 0.76 * smoothstep( 0.19, 0.61, look.a ), 1.0, young );
  if ( vTone < 0.0 ) {
    bool yew = abs( vLayer - ${catalogue.barks.findIndex((b) => b.name === 'cherry')}.0 ) < 0.5;
    // The height scan gives the deep grooves between plates of bark.
    float fissure = mix( 0.28, 1.0, smoothstep( 0.17, 0.66, look.a ) );
    bark = look.rgb * abs( vTone ) * fissure * ( yew ? vec3( 0.32, 0.16, 0.13 ) : vec3( 0.17, 0.137, 0.115 ) );
  }
  if ( limed ) {
    float paint = 1.0 - smoothstep( 1.81, 1.87, vSkin.w + .09 * look.a );
    bark = mix( bark, vec3( .66, .64, .565 ) * ( .57 + .58 * look.a ), .86 * paint );
  }
  vec3 nW0 = nonPerturbedNormal * mat3( viewMatrix );
  // algae on the side away from the sun and low down, a stain from the wet foot
  float damp = smoothstep( 0.1, 0.9, - nW0.z * 0.7 - nW0.x * 0.3 + 0.35 * ( look.a - 0.4 ) ) * smoothstep( 7.0, 0.5, vSkin.w ) * ( 1.0 - young );
  bark = mix( bark, bark * vec3( 0.82, 0.98, 0.6 ), 0.55 * damp );
  bark *= mix( 0.62, 1.0, smoothstep( 0.0, 0.5, vSkin.w + 0.2 * look.a ) );
  vec4 diffuseColor = vec4( bark, 1.0 );
  vec3 totalEmissiveRadiance = vec3( 0.0 );
  float specularStrength = 1.0;
  #include <lights_lambert_fragment>
  bark = diffuseColor.rgb;
  if ( gSnow > 0.0 ) {
    float heaps = 0.6 * gNoise( gW.xz * 2.3 + gW.y ) + 0.4 * gNoise( gW.xz * 7.0 - gW.y * 2.0 ), open = smoothstep( 0.02, 0.2, gS.y * 4.0 );
    // on a thin bough a cap along its upper edge, on a stout one what looks up
    float lies = vLit.w > 0.0 ? smoothstep( - 0.08, 0.08, 0.5 + 0.5 * abs( vRound ) * sign( nW0.y ) - 1.0 + vLit.w * ( 0.5 + heaps ) )
      : vLit.z * smoothstep( 0.3, 0.55, nW0.y + 0.6 * ( heaps - 0.5 ) );
    bark = mix( bark, WHITE, gSnow * open * lies );
  }
  float shade = 1.0;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  DirectionalLightShadow q = directionalLightShadows[ 0 ];
  shade = getShadow( directionalShadowMap[ 0 ], q.shadowMapSize, q.shadowIntensity, q.shadowBias, q.shadowRadius, vDirectionalShadowCoord[ 0 ] );
#endif
  shade *= mix( 1.0, vLit.x, vCoarse );
  float deep = mix( 0.45 + 0.9 * look.a, 1.0, max( young, 0.3 ) );
  gSunPart = RECIPROCAL_PI * directionalLights[ 0 ].color * shade * bark * max( 0.0, dot( normal, directionalLights[ 0 ].direction ) ) * min( 1.0, deep );
  float rise = 0.5 + 0.5 * clamp( ( normal * mat3( viewMatrix ) ).y * 1.6, - 1.0, 1.0 );
  vec3 light = gSunPart + RECIPROCAL_PI * bark * min( 1.1, deep ) * mix( vFromDown, vFromUp, rise );
#if NUM_DIR_LIGHTS > 1
  light += RECIPROCAL_PI * directionalLights[ 1 ].color * bark * max( 0.0, dot( normal, directionalLights[ 1 ].direction ) ) * vLit.y;
#endif
  gl_FragColor = vec4( light, 1.0 );
  #include <fog_fragment>
  #include <dithering_fragment>
  ${WRITE_SPEED}
#ifdef HAZE
  gl_FragColor.a = vSolid;
  gNormalOut.a = gSunOut.a = 0.0;
#endif
}`;
const WOOD_SHADOW_VERTEX = /* glsl */ `
#include <common>
uniform float gWind, gTime;
${BOUGH}
void main() {
  moment( gTime, 0 );
  Bough b;
  gl_Position = bough( b ) ? projectionMatrix * viewMatrix * vec4( b.p, 1.0 ) : vec4( 2.0, 2.0, 2.0, 1.0 );
}`;
const WOOD_SHADOW_FRAGMENT = /* glsl */ `
#include <common>
#include <packing>
void main() { gl_FragColor = packDepthToRGBA( gl_FragCoord.z ); }`;

/** what is thinner than a dot of the picture: drawn over what lies behind it with the share of the dot it takes up */
const HAZY = { defines: { G_CROWN: '', HAZE: '' }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } as const;

type List = { value: THREE.DataTexture | null };
/** `live`, `cast`: what is to be drawn of the trees, in the picture and in the shadows */
export interface Skin { mat: THREE.ShaderMaterial; /** for bare twigs from afar */ haze: THREE.ShaderMaterial; shadow: THREE.ShaderMaterial; /** only the depth, drawn before all else */ veil: THREE.ShaderMaterial; /** cuts itself out and needs no depth before it: for what is close and has many corners */ cuts: THREE.ShaderMaterial; live: List; cast: List }
const skin = (name: string, own: Record<string, { value: unknown }>, [live, cast]: [List, List], vertexShader: string, fragmentShader: string, cut: boolean, vertexShadow: string, fragmentShadow: string): Skin => {
  const lists = { uShoots: flora.uShoots, uPoints: flora.uPoints, uTrees: flora.uTrees, uAmbient: flora.uAmbient, ...wind };
  // G_CROWN: shades itself, corners and all
  const make = (more: THREE.ShaderMaterialParameters) => new THREE.ShaderMaterial({ name, ...more, vertexShader, fragmentShader, side: THREE.DoubleSide, lights: true, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...own, ...lists, uDeep: flora.uDeep } });
  const shadow = new THREE.ShaderMaterial({ name: `${name} shadow`, vertexShader: vertexShadow, fragmentShader: fragmentShadow, side: THREE.DoubleSide, uniforms: { ...own, ...lists } });
  const mat = make({ defines: { G_CROWN: '' } }), haze = make(HAZY);
  // the depth of the leaves comes first and cuts them out; then only what is seen gets its light. Both ask the same shader where the corners are, so the depths are the same.
  const veil = make({ defines: { G_CROWN: '', VEIL: '' }, colorWrite: false });
  const cuts = cut ? make({ defines: { G_CROWN: '', CUTS: '' } }) : mat;
  if (cut) Object.assign(mat, { depthFunc: THREE.EqualDepth, depthWrite: false });
  mat.uniforms.uList = haze.uniforms.uList = veil.uniforms.uList = cuts.uniforms.uList = live;
  shadow.uniforms.uList = cast;
  for (const m of new Set([mat, haze, veil, cuts])) mark(m, 'G_CLEAN', 'G_NO_SNOW');
  return { mat, haze, shadow, veil, cuts, live, cast };
};
/** leaves and bark of all trees */
export const skins = (year: Year): { leaf: Skin; wood: Skin } => {
  const lists: [List, List] = [{ value: null }, { value: null }];
  return {
    leaf: skin('leaves', { ...year, uLeafKind: flora.uLeafKind, uBloom: flora.uBloom, uLeafLook: flora.uLeafLook, uLeafForm: flora.uLeafForm }, lists, LEAF_VERTEX, LEAF_FRAGMENT, true, LEAF_SHADOW_VERTEX, LEAF_SHADOW_FRAGMENT),
    wood: skin('bark', { uLeft: year.uLeft, uBare: year.uBare, uBarkLook: flora.uBarkLook, uBarkForm: flora.uBarkForm, uBarkSize: flora.uBarkSize }, lists, WOOD_VERTEX, WOOD_FRAGMENT, false, WOOD_SHADOW_VERTEX, WOOD_SHADOW_FRAGMENT),
  };
};

/** share of the shoots that can be seen where a metre has so many pixels */
export const share = (dense: number, size: number, crown: number, few = FEW): number => {
  const want = few / (size * dense), most = Math.max(1, (HUGE * crown) / size), more = Math.min(Math.max(1, want), most);
  return Math.min(1, 1.18 * more ** -1.8 * thin(want / most));
};

import { cafeDatum } from '../palmenhaus/lamps';
import { WALKER_LIGHT } from '../passageLight';
import * as THREE from 'three';
import { G as CITY, GRID_CELL, mark } from '../../render/shading';
import type { Area } from '../../render/detail';
import { onLifeView, lifeView } from './kit';
import { arrival, beginCitizenFocus, citizenLooks, citizenShape, citizensReady, guise, isHere, lightShade, noteCitizen, SHADE_AS, strapped, WHO, WRAP } from './citizens';
import type { BodyKind } from './figures';

/**
 * People and birds: one skeleton, moved in the vertex shader. The page hands over where each foot stands on the ground;
 * hip, knee and ankle follow from that, so a planted foot stays where it is whatever the body above it does.
 */

/** Which bone a corner follows. */
export const BONE = { TORSO: 0, LEG_L: 1, LEG_R: 2, ARM_L: 3, ARM_R: 4, HEAD: 5, SKIRT: 6, HANGS_L: 7, HANGS_R: 8, PROP: 9, WING: 10 } as const;

/** Colours: the first seven are chosen per person, 7-10 depend on what they wear, the rest are fixed. */
export const TINT = {
  TOP: 0, BOTTOM: 1, SKIN: 2, HAIR: 3, ACCENT: 4, SHOES: 5, COAT: 6, FOREARM: 7, SLEEVE: 8, SHIN: 9, THIGH: 10,
  WHITE: 11, GOLD: 12, BLACK: 13, RED: 14, STEEL: 15, WOOD: 16, PAPER: 17, LIPS: 18, GREEN: 19, MUG: 20,
} as const;
const FIXED = ['#ece9e2', '#b8933f', '#1c1b1d', '#8d2327', '#8b8f94', '#7a5a3c', '#e9e0cc', '#a8584c', '#4f6b45'];

/** Things to wear, carry or show; bits of a person's mask. 0 is always there. */
export const WEAR = {
  SHORT_HAIR: 1, LONG_HAIR: 2, BUN: 3, BOB: 4, BEARD: 5, CAP: 6, BEANIE: 7, SUNHAT: 8, BOWLER: 9, JACKET: 10, COAT: 11, SKIRT: 12, GOWN: 13,
  BACKPACK: 14, CROSSBODY: 15, CARRIER: 16, UMBRELLA: 17, SCARF: 18, PHONE: 19, FLAG: 20, MOZART: 21, ACCORDION: 22, SHIRTFRONT: 23, VEIL: 24,
  // The picnic players use the costume meshes. Ordinary walkers can use
  // the same bit for luggage without a second mask or a new attribute.
  BLANKET: 25, CHESS: 26, CASE: 26, BOOK: 27, BARE_FOREARMS: 28, BARE_SHINS: 29, BARE_ARMS: 30, TIGHTS: 31,
} as const;
/** A mug of punch in the right hand. No bit of the mask is left for it: see `mug` in Look. */
export const MUG = 32;
/** Scarf and knitted hat that fit the real people, who have them on by the bits of SCARF and BEANIE; both lie round where the neck begins. */
export const WOOL_SCARF = 33, WOOL_HAT = 34;
/** glazes: those of the three markets */
const GLAZES = ['#6e1a18', '#1f3a57', '#b9ad92'];
/** where the hand holds it, seen from the wrist of an arm that hangs down */
const GRIP = 'vec3( - 0.052, - 0.092, 0.018 )';
export const wears = (...w: number[]): number => w.reduce((m, b) => m | (1 << b), 0) >>> 0;

/** floats per person: place 4, turn 4, left foot 4, right foot 4, left arm 4, right arm 4, body 4 */
export const POSE = 28;
export const P = {
  X: 0, Y: 1, Z: 2, SCALE: 3,
  SIN: 4, COS: 5, HEAD_YAW: 6, HEAD_PITCH: 7,
  /** where the sole stands under the ankle, in the body's own frame and scale; then height and pitch (heel up positive) */
  LX: 8, LZ: 9, LY: 10, LP: 11, RX: 12, RZ: 13, RY: 14, RP: 15,
  /** forwards at the shoulder, bend of the elbow, how far the bend turns inwards; the foot's yaw against the body */
  LA: 16, LE: 17, LI: 18, LYAW: 19, RA: 20, RE: 21, RI: 22, RYAW: 23,
  LEAN: 24, DROP: 25, SWAY: 26, FADE: 27,
} as const;
/**
 * From afar the page looks after each person only now and then; in between the shader walks them on at the same speed.
 * Then FADE is GLIDES or more, and these stand in for the feet, the yaw of the feet, and pelvis and sway.
 */
export const GLIDES = 4;
export const G = {
  SPEED: 8, TURN: 9, SINCE: 10, PHASE: 11, CLIMB: 12, STEP: 13, BUILD: 14, SWING_L: 19, SWING_R: 23,
  /** where each foot stands or left the ground: across and along, metres from where the body was */
  LX: 15, LZ: 24, RX: 25, RZ: 26,
} as const;
/** hip, ankle and half the width of the hips in one number, to the millimetre */
export const buildOf = (hip: number, ankle: number, hipX: number): number => (Math.round(hip * 1000) * 128 + Math.round(ankle * 1000)) * 128 + Math.round(hipX * 1000);
/** the furthest anybody is bent off their way until the next footfall, radians */
export const BEND = 0.8;
/** seconds after which the shader's clock begins anew */
export const CLOCK = 1024;
export const bodyClock = { value: 0 };
export const setBodyClock = (seconds: number): void => void (bodyClock.value = seconds % CLOCK);
const NAMES = ['iPlace', 'iTurn', 'iFootL', 'iFootR', 'iArmL', 'iArmR', 'iBody'];

/** distance from under the ankle to the ball of the foot and to the heel, as a share of the height of the hip */
export const BALL = 0.145, HEEL = -0.055;
/** share of a step the foot lands ahead of the hip, and leaves the ground behind it */
export const AHEAD = 0.48, BEHIND = 0.72;
const DOWN = (AHEAD + BEHIND).toFixed(4);
/** the feet of those who walk come down closer together than the hips are */
export const NARROW = 0.6;
/** of the arms, for each hip height the feet are apart */
export const ARM_SWING = 0.52;
const REACH = 0.9995;

const WALKED_ON = /* glsl */ `
/** across, along and yaw of someone after t seconds, and a place in their frame seen from where they were */
vec3 bWay( float t ) {
  float b = clamp( iFootL.y * t * 0.5, - ${BEND}, ${BEND} );
  return vec3( vec2( sin( b ), cos( b ) ) * iFootL.x * t * ( 1.0 - b * b / 6.0 ), 2.0 * b );
}
vec2 bTurned( vec2 v, float a ) { return vec2( v.x * cos( a ) + v.y * sin( a ), v.y * cos( a ) - v.x * sin( a ) ); }

/** A foot that came down u steps ago and stands at, or left, from. xyzw as in iFootL; how far the hip must come down for the leg to reach. */
vec4 bStride( float u, vec2 from, float side, vec3 now, float age, vec3 build, float effort, out float drop ) {
  float stride = iFootR.y, hip = build.x, ankle = build.y;
  vec2 at = from;
  float left = 2.0 - u;
  u += iFootL.x * age / stride;
  if ( u > 2.0 ) {
    // down by now, and soon up again
    vec3 w = bWay( left * stride / iFootL.x );
    at = from = w.xy + bTurned( vec2( side, ${AHEAD} * stride ), w.z );
    left += 2.0;
    u -= 2.0;
  }
  if ( u > ${DOWN} ) {
    vec3 w = bWay( left * stride / iFootL.x );
    at = mix( from, w.xy + bTurned( vec2( side, ${AHEAD} * stride ), w.z ), smoothstep( ${DOWN}, 2.0, u ) );
  }
  at = bTurned( at - now.xy, - now.z ) / iPlace.w;
  float t = u < 2.0 ? max( 0.0, ( u - ${DOWN} ) / ${(2 - AHEAD - BEHIND).toFixed(4)} ) : 0.0;
  float off = 0.68 * effort, on = 0.3 * effort, lift = 0.0, pitch = 0.0;
  if ( t > 0.0 ) {
    pitch = t < 0.45 ? off + ( 0.1 * effort - off ) * smoothstep( 0.0, 0.45, t ) : 0.1 * effort - ( 0.1 * effort + on ) * smoothstep( 0.45, 1.0, t );
    lift = sin( PI * t ) * ( 0.035 + 0.02 * effort ) * hip / 0.915;
  } else {
    float k = at.y / max( 0.25 * hip, stride / iPlace.w );
    pitch = k > 0.24 ? - on * min( 1.0, ( k - 0.24 ) / ${(AHEAD - 0.24).toFixed(4)} ) : k < -0.16 ? off * pow( min( 1.0, ( -0.16 - k ) / ${(BEHIND - 0.16).toFixed(4)} ), 1.4 ) : 0.0;
  }
  float piv = ( pitch > 0.0 ? ${BALL.toFixed(4)} : ${HEEL.toFixed(4)} ) * hip, c = cos( pitch ), s = sin( pitch );
  float leg = ( hip - ankle ) * 0.985, z = at.y + piv - c * piv + s * ankle, x = abs( at.x ) - build.z;
  drop = ( hip - lift - s * piv - c * ankle - sqrt( max( 0.01, leg * leg - z * z - x * x ) ) ) * max( 0.0, 1.0 - 4.0 * t );
  return vec4( at, lift, pitch );
}

/** Takes the pose as it is, or walks someone on from where the page last saw them. */
void bState() {
  bPlace = iPlace; bTurn = iTurn; bFootL = iFootL; bFootR = iFootR; bArmL = iArmL; bArmR = iArmR; bBody = iBody;
  if ( iBody.w < ${GLIDES}.0 ) return;
  float age = mod( uNow - iFootL.z, ${CLOCK}.0 );
  vec3 now = bWay( age ), build = mod( floor( iFootR.z / vec3( 16384.0, 128.0, 1.0 ) ), vec3( 1024.0, 128.0, 128.0 ) ) * 0.001;
  bPlace.xyz += vec3( now.x * iTurn.y + now.y * iTurn.x, iFootR.x * iFootL.x * age, now.y * iTurn.y - now.x * iTurn.x );
  float c = cos( now.z ), s = sin( now.z );
  bTurn.xy = vec2( iTurn.x * c + iTurn.y * s, iTurn.y * c - iTurn.x * s );
  float effort = min( 1.0, iFootL.x / 0.7 ), side = build.z * iPlace.w * ${NARROW}, dl, dr;
  bFootL = bStride( iFootL.w, vec2( iFootR.w, iBody.x ), - side, now, age, build, effort, dl );
  bFootR = bStride( mod( iFootL.w + 1.0, 2.0 ), iBody.yz, side, now, age, build, effort, dr );
  float swing = ( bFootR.y - bFootL.y ) * ( 0.915 / build.x ) * ${ARM_SWING};
  bArmL.xy += vec2( 1.0, 0.9 * step( 0.0, swing ) ) * swing * iArmL.w;
  bArmR.xy -= vec2( 1.0, 0.9 * step( swing, 0.0 ) ) * swing * iArmR.w;
  bArmL.w = - 0.05;
  bArmR.w = 0.05;
  bBody = vec4( build.z > 0.0 ? 0.035 : 0.0, max( 0.004, max( dl, dr ) ), 0.0, iBody.w - ${GLIDES}.0 );
}
`;
/** what a body reads and how somebody is walked on; then the bones of people */
export const SKELETON = /* glsl */ `
attribute vec4 iPlace, iTurn, iFootL, iFootR, iArmL, iArmR, iBody;
attribute uvec4 iLookA, iLookB;
uniform float uNow;
vec4 bPlace, bTurn, bFootL, bFootR, bArmL, bArmR, bBody;
${WALKED_ON}`;
const OWN = /* glsl */ `
attribute vec4 aChain;
attribute vec4 aBone;
${WRAP}`;
const BONES = /* glsl */ `

struct Bone { mat3 m; vec3 from; vec3 to; };
vec3 bAt( Bone b, vec3 p ) { return b.to + b.m * ( p - b.from ); }
bool bWears( int g ) { return g == ${MUG} ? ( iLookA.w >> 26 ) > 0u : ( ( iLookB.w >> uint( g < 32 ? g : 0 ) ) & 1u ) == 1u; }

mat3 bTorso; vec3 bWaist, bShift;
vec3 bUpper( vec3 p, float w ) { return bShift + bWaist + mix( p - bWaist, bTorso * ( p - bWaist ), w ); }

/** hip to ankle: thigh, shin and foot */
void bLeg( vec3 hip, vec3 chainY, vec4 foot, float yaw, float bend, out Bone thigh, out Bone shin, out Bone sole ) {
  float l1 = chainY.x - chainY.y, l2 = chainY.y - chainY.z;
  vec3 f = vec3( sin( yaw ), 0.0, cos( yaw ) ), up = vec3( 0.0, 1.0, 0.0 );
  float piv = ( foot.w > 0.0 ? ${BALL.toFixed(4)} : ${HEEL.toFixed(4)} ) * chainY.x;
  float c = cos( foot.w ), s = sin( foot.w );
  vec3 ff = f * c - up * s, uu = up * c + f * s;
  vec3 ankle = vec3( foot.x, foot.z, foot.y ) + ( f - ff ) * piv + uu * chainY.z;
  vec3 h = hip + bShift, v = ankle - h;
  float r = length( v );
  vec3 t = v / r;
  r = min( r, ( l1 + l2 ) * ${REACH} );
  ankle = h + t * r;
  vec3 knees = normalize( vec3( sin( yaw * 0.8 ), 0.0, cos( yaw * 0.8 ) ) );
  vec3 x = normalize( cross( knees, t ) );
  float ca = clamp( ( l1 * l1 + r * r - l2 * l2 ) / ( 2.0 * l1 * r ), -1.0, 1.0 );
  vec3 k = h + t * l1 * ca + cross( t, x ) * bend * l1 * sqrt( 1.0 - ca * ca );
  vec3 t1 = normalize( k - h ), t2 = normalize( ankle - k );
  thigh = Bone( mat3( x, - t1, cross( t1, x ) ), hip, h );
  shin = Bone( mat3( x, - t2, cross( t2, x ) ), vec3( hip.x, chainY.y, hip.z ), k );
  sole = Bone( mat3( cross( uu, ff ), uu, ff ), vec3( hip.x, chainY.z, hip.z ), ankle );
}

/** at: the shoulder */
void bArm( vec4 arm, vec3 at, float elbow, out Bone upper, out Bone fore ) {
  float s = sign( at.x ), a = 0.055;
  vec3 u = vec3( s * sin( a ), - cos( arm.x ) * cos( a ), sin( arm.x ) * cos( a ) );
  vec3 f = vec3( 0.0, sin( arm.x ), cos( arm.x ) );
  vec3 x = normalize( cross( f, u ) );
  f = cross( u, x );
  upper = Bone( mat3( x, - u, f ), at, at );
  vec3 d = normalize( u * cos( arm.y ) + ( f * cos( arm.z ) - vec3( s, 0.0, 0.0 ) * sin( arm.z ) ) * sin( arm.y ) );
  vec3 c = cross( u, d );
  float k = 1.0 / ( 1.0 + max( -0.98, dot( u, d ) ) );
  mat3 turn = mat3( vec3( 1.0 - k * ( c.y * c.y + c.z * c.z ), k * c.x * c.y + c.z, k * c.x * c.z - c.y ),
                    vec3( k * c.x * c.y - c.z, 1.0 - k * ( c.x * c.x + c.z * c.z ), k * c.y * c.z + c.x ),
                    vec3( k * c.x * c.z + c.y, k * c.y * c.z - c.x, 1.0 - k * ( c.x * c.x + c.y * c.y ) ) );
  fore = Bone( turn * upper.m, vec3( at.x, elbow, at.z ), at + u * ( at.y - elbow ) );
}

void bPose( inout vec3 p, inout vec3 n ) {
  bState();
  int code = int( aBone.x + 0.5 );
  int part = code & 15, wear = code >> 4;
  // only what somebody carries, if the body is drawn elsewhere: see citizens.ts
  bool bare = bWears( 0 );
  if ( bPlace.w == 0.0 || ( wear > 0 && ! bWears( wear ) ) || ( bare && wear == 0 ) ) { p = vec3( 0.0, -1e4, 0.0 ); return; }
  float u = aBone.y;
  float girth = float( iLookA.x >> 24 ) / 255.0 * 0.5 - 0.12;
  float wide = float( iLookA.y >> 24 ) / 255.0;
  bool jacket = bWears( ${WEAR.JACKET} );

  bWaist = vec3( 0.0, 0.0, 0.0 );
  bShift = vec3( bBody.z, - bBody.y, 0.0 );
  float tw = clamp( bFootL.y - bFootR.y, -1.0, 1.0 ) * 0.16;
  float cl = cos( bBody.x ), sl = sin( bBody.x ), ct = cos( tw ), st = sin( tw );
  // lean about the hip, shoulders turning against the legs
  bTorso = mat3( 1.0, 0.0, 0.0, 0.0, cl, sl, 0.0, - sl, cl ) * mat3( ct, 0.0, - st, 0.0, 1.0, 0.0, st, 0.0, ct );

  if ( part == ${BONE.TORSO} ) {
    bWaist.y = aChain.x;
#ifndef REAL
    p.xz *= 1.0 + girth * u * ( 1.0 - 0.35 * u );
#endif
    // lace and buttons lie on a thicker coat
    if ( bare && wear == ${WEAR.MOZART} ) { p.z += 0.03; p.y += 0.035; }
#ifndef REAL
    // straps lie on the clothes of whoever wears them, and a backpack touches the back
    if ( bare && ( wear == ${WEAR.BACKPACK} || wear == ${WEAR.CROSSBODY} ) ) {
      bool pack = wear == ${WEAR.BACKPACK};
      vec3 from = wrapFrom(), q = p - from, d = normalize( q );
      float on = pack ? smoothstep( -0.1, -0.05, p.z ) : smoothstep( aChain.x + 0.12, aChain.x + 0.24, p.y );
      float out_ = wrapFar( d ) + 0.012 + 0.008 * clamp( dot( n, d ) * 1.6, -1.0, 1.0 ) + ( int( aBone.z ) == ${TINT.BLACK} ? 0.004 : 0.0 );
      if ( pack ) p.z += ( from.z - wrapFar( vec3( 0.0, 0.0, -1.0 ) ) + 0.095 ) * ( 1.0 - on );
      p = mix( p, from + d * out_, on );
    }
    if ( wear == ${WOOL_SCARF} ) {
      // the end that hangs down lies on the coat
      float on = aChain.y * smoothstep( -0.05, -0.13, p.y );
      p += neckOf();
      vec3 from = wrapFrom(), q = p - from, d = normalize( q );
      p = mix( p, from + d * ( wrapFar( d ) + 0.014 + 0.01 * clamp( dot( n, d ) * 1.6, -1.0, 1.0 ) ), on );
    }
#endif
    p = bUpper( p, u );
    n = mix( n, bTorso * n, u );
  } else if ( part <= ${BONE.LEG_R} ) {
    vec4 foot = part == ${BONE.LEG_L} ? bFootL : bFootR;
    float yaw = part == ${BONE.LEG_L} ? bArmL.w : bArmR.w;
    float thick = 1.0 + girth * 0.5;
#ifndef REAL
    if ( u < 2.5 ) {
      if ( bWears( ${WEAR.BARE_SHINS} ) || bWears( ${WEAR.TIGHTS} ) || bWears( ${WEAR.MOZART} ) ) thick *= ( u > 1.4 || bWears( ${WEAR.SKIRT} ) ) ? 0.76 : 1.08;
      else thick *= 0.88 + wide * ( 0.12 + 0.3 * smoothstep( 0.8, 2.0, u ) );
      p.xz = aChain.x * vec2( 1.0, 0.0 ) + ( p.xz - aChain.x * vec2( 1.0, 0.0 ) ) * thick;
    }
#endif
    Bone thigh, shin, sole;
    bLeg( vec3( aChain.xy, aBone.w ), aChain.yzw, foot, yaw, aBone.w < 0.0 ? -1.0 : 1.0, thigh, shin, sole );
    vec3 a, b; mat3 ma, mb;
    if ( u < 1.0 ) { a = p + bShift; ma = mat3( 1.0 ); b = bAt( thigh, p ); mb = thigh.m; }
    else if ( u < 2.0 ) { a = bAt( thigh, p ); ma = thigh.m; b = bAt( shin, p ); mb = shin.m; u -= 1.0; }
    else { a = bAt( shin, p ); ma = shin.m; b = bAt( sole, p ); mb = sole.m; u -= 2.0; }
    n = mix( ma * n, mb * n, u );
    p = mix( a, b, u );
  } else if ( part == ${BONE.SKIRT} ) {
    Bone tl, sl2, fl, tr, sr, fr;
    float x0 = aChain.x;
    bLeg( vec3( - x0, aChain.y, 0.0 ), aChain.yzw, bFootL, bArmL.w, 1.0, tl, sl2, fl );
    bLeg( vec3( x0, aChain.y, 0.0 ), aChain.yzw, bFootR, bArmR.w, 1.0, tr, sr, fr );
    p.xz *= 1.0 + girth * ( 1.0 - u ) * 0.45 + girth * 0.5 * u;
    float k = smoothstep( aChain.z + 0.12, aChain.z - 0.12, p.y );
    vec3 a = mix( bAt( tl, p ), bAt( sl2, p ), k ), b = mix( bAt( tr, p ), bAt( sr, p ), k );
    // cloth lies on the leg that is further out on its side
    float front = clamp( p.z / 0.1, -1.0, 1.0 );
    vec3 d = ( a - b ) * 0.5;
    vec3 q = ( a + b ) * 0.5 + d * sign( d.z + d.y * 0.01 ) * front;
    n = normalize( mix( n, 0.5 * ( tl.m + tr.m ) * n, u ) );
    p = mix( p + bShift, q, u );
  } else if ( part == ${BONE.HEAD} ) {
    vec3 neck = vec3( 0.0, aChain.y, aBone.w );
    float cy = cos( bTurn.z * u ), sy = sin( bTurn.z * u ), cp = cos( bTurn.w * u ), sp = sin( bTurn.w * u );
    mat3 m = mat3( cy, 0.0, - sy, 0.0, 1.0, 0.0, sy, 0.0, cy ) * mat3( 1.0, 0.0, 0.0, 0.0, cp, sp, 0.0, - sp, cp );
    bWaist.y = aChain.x;
    // the head of a real man sits higher and is rounder
#ifndef REAL
    if ( wear == ${WOOL_HAT} ) { neck = neckOf(); p += neck; } else
#endif
    if ( bare ) { float up = aChain.y > 1.45 ? 0.066 : 0.012; p.xz *= 1.1; p.y += up; p.z += 0.014; neck.y += up; }
    p = bUpper( neck + m * ( p - neck ), 1.0 );
    n = bTorso * m * n;
  } else if ( part <= ${BONE.HANGS_R} ) {
    vec4 arm = part == ${BONE.ARM_L} || part == ${BONE.HANGS_L} ? bArmL : bArmR;
    Bone upper, fore;
    bWaist.y = aChain.y * 0.63;
#ifndef REAL
    if ( wear == ${MUG} ) {
      // held level in the hand, and tipped only to drink
      vec3 at = vec3( aChain.xy, aBone.w );
      vec2 below = aChain.zw;
      if ( bare ) armOf( at, below );
      bArm( arm, at, below.x, upper, fore );
      float tip = - 0.85 * smoothstep( 0.62, 0.86, arm.x ), c = cos( tip ), s = sin( tip );
      mat3 m = mat3( 1.0, 0.0, 0.0, 0.0, c, s, 0.0, - s, c );
      p = bUpper( bAt( fore, vec3( at.x, below.y, at.z ) + ${GRIP} ), 1.0 ) + m * p;
      n = m * n;
    } else {
#endif
    bArm( arm, vec3( aChain.xy, aBone.w ), aChain.z, upper, fore );
    if ( part >= ${BONE.HANGS_L} ) {
      vec3 wrist = vec3( aChain.x, aChain.w, aBone.w );
      p = bUpper( bAt( fore, wrist ), 1.0 ) + p - wrist;
      // their shoulders are wider
      if ( bare ) { p.x += sign( aChain.x ) * ( aChain.y > 1.4 ? 0.022 : 0.0 ); p.y += 0.035; }
    } else {
#ifndef REAL
      vec3 at = vec3( aChain.x, 0.0, aBone.w );
      float thick = 1.0 + girth * 0.4;
      if ( u < 2.5 ) thick *= jacket ? 1.14 : bWears( ${WEAR.BARE_ARMS} ) || ( u > 1.4 && bWears( ${WEAR.BARE_FOREARMS} ) ) ? 0.84 : 1.0;
      p.xz = at.xz + ( p.xz - at.xz ) * thick;
      p.x += sign( at.x ) * max( 0.0, girth ) * 0.1;
#endif
      vec3 a, b; mat3 ma, mb;
      if ( u < 1.0 ) { a = p; ma = mat3( 1.0 ); b = bAt( upper, p ); mb = upper.m; }
      else { a = bAt( upper, p ); ma = upper.m; b = bAt( fore, p ); mb = fore.m; u = min( u - 1.0, 1.0 ); }
      p = bUpper( mix( a, b, u ), 1.0 );
      n = bTorso * mix( ma * n, mb * n, u );
    }
#ifndef REAL
    }
#endif
  } else if ( part == ${BONE.WING} ) {
    // from the shoulder, the outer half once more
    float s = sign( aChain.x ), a = s * bArmL.x * ( 1.0 + 0.5 * u );
    vec3 at = vec3( aChain.xy, 0.0 );
    mat3 m = mat3( cos( a ), sin( a ), 0.0, - sin( a ), cos( a ), 0.0, 0.0, 0.0, 1.0 );
    bWaist.y = aChain.z;
    p = bUpper( at + m * ( p - at ), 1.0 );
    n = bTorso * m * n;
  }
  mat3 turn = mat3( bTurn.y, 0.0, - bTurn.x, 0.0, 1.0, 0.0, bTurn.x, 0.0, bTurn.y );
  p = bPlace.xyz + turn * p * bPlace.w;
  n = turn * n;
}
`;

const LOOK = /* glsl */ `
vec3 bColor( uint c ) { vec3 s = vec3( float( ( c >> 16 ) & 255u ), float( ( c >> 8 ) & 255u ), float( c & 255u ) ) / 255.0; return s * s * ( 0.31 + 0.69 * s ); }
vec3 bTint() {
  int slot = int( aBone.z );
  float shade = fract( aBone.z ) / 0.98;
  bool legs = slot == ${TINT.SHIN} || slot == ${TINT.THIGH};
  if ( slot == ${TINT.SHIN} && bWears( ${WEAR.MOZART} ) ) slot = ${TINT.WHITE};
  else if ( legs ) slot = bWears( ${WEAR.TIGHTS} ) && ( slot == ${TINT.SHIN} || bWears( ${WEAR.SKIRT} ) ) ? ${TINT.SHOES} : bWears( ${WEAR.BARE_SHINS} ) && ( slot == ${TINT.SHIN} || bWears( ${WEAR.SKIRT} ) ) ? ${TINT.SKIN} : ${TINT.BOTTOM};
  else if ( slot == ${TINT.SLEEVE} ) slot = bWears( ${WEAR.JACKET} ) ? ${TINT.COAT} : bWears( ${WEAR.BARE_ARMS} ) ? ${TINT.SKIN} : ${TINT.TOP};
  else if ( slot == ${TINT.FOREARM} ) slot = bWears( ${WEAR.JACKET} ) ? ${TINT.COAT} : bWears( ${WEAR.BARE_ARMS} ) || bWears( ${WEAR.BARE_FOREARMS} ) ? ${TINT.SKIN} : ${TINT.TOP};
  vec3 c;
  if ( slot < 4 ) c = bColor( iLookA[ slot ] );
  else if ( slot < 7 ) c = bColor( iLookB[ slot - 4 ] );
  else if ( slot == ${TINT.MUG} ) c = GLAZE[ int( iLookA.w >> 26 ) - 1 ];
  else c = FIXED_TINT[ slot - 11 ];
  return c * shade;
}
`;

const fixedTint = () => {
  const c = new THREE.Color();
  const list = (name: string, of: string[]) => `const vec3 ${name}[ ${of.length} ] = vec3[ ${of.length} ]( ${of.map((h) => `vec3( ${c.set(h).toArray().map((v) => v.toFixed(4)).join(', ')} )`).join(', ')} );\n`;
  return list('FIXED_TINT', FIXED) + list('GLAZE', GLAZES);
};

/** threads, and wear in patches; both fade before they would shimmer */
const CLOTH = /* glsl */ `
float hash_( vec3 p ) { p = fract( p * 0.3183099 + vec3( 0.71, 0.113, 0.419 ) ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float soft_( vec3 p ) {
  vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( mix( hash_( i ), hash_( i + vec3( 1, 0, 0 ) ), f.x ), mix( hash_( i + vec3( 0, 1, 0 ) ), hash_( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
              mix( mix( hash_( i + vec3( 0, 0, 1 ) ), hash_( i + vec3( 1, 0, 1 ) ), f.x ), mix( hash_( i + vec3( 0, 1, 1 ) ), hash_( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
}
float cloth( vec3 p ) {
  float far = length( fwidth( p ) );
  float worn = 0.9 + 0.2 * mix( 0.5, 0.65 * soft_( p * 26.0 ) + 0.35 * soft_( p * 90.0 ), clamp( 1.6 - far * 120.0, 0.0, 1.0 ) );
  vec2 q = vec2( p.x + p.z, p.y ) * 2400.0;
  return worn * ( 1.0 + 0.13 * sin( q.x ) * sin( q.y ) * clamp( 1.4 - far * 1600.0, 0.0, 1.0 ) );
}
`;

let material: THREE.MeshStandardMaterial | null = null;
let depth: THREE.MeshDepthMaterial | null = null;

function bodyMaterial(): THREE.MeshStandardMaterial {
  if (material) return material;
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.82, metalness: 0 });
  mark(m, 'G_CLEAN', 'G_NO_SNOW');
  m.defines = { ...m.defines, G_GLASSHOUSE: '' };
  m.onBeforeCompile = (shader) => {
    shader.uniforms.cafeDatum = cafeDatum;
    Object.assign(shader.uniforms, strapped, { uNow: bodyClock });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${SKELETON}${OWN}${BONES}${fixedTint()}${LOOK}varying vec3 vTint, vOwn;\nvarying float vFade;`)
      .replace('#include <beginnormal_vertex>', 'vec3 bP = position, objectNormal = normal;\nbPose( bP, objectNormal );\nvTint = bTint();\nvOwn = position;\nvFade = bBody.w;')
      .replace('#include <begin_vertex>', 'vec3 transformed = bP;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float cafeDatum;\nvarying vec3 vTint, vOwn;\nvarying float vFade;\n${CLOTH}`)
      .replace('#include <opaque_fragment>', WALKER_LIGHT)
      .replace('#include <color_fragment>', 'if ( vFade > 0.0 ) { float rank = fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ); if ( vFade >= 2.0 ? rank >= vFade - 2.0 : rank < vFade ) discard; }\ndiffuseColor.rgb *= vTint * cloth( vOwn );');
  };
  m.customProgramCacheKey = () => 'tiny-wien-body-v6';
  return (material = m);
}

function bodyDepth(): THREE.MeshDepthMaterial {
  if (depth) return depth;
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, strapped, { uNow: bodyClock });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${SKELETON}${OWN}${BONES}`)
      .replace('#include <begin_vertex>', 'vec3 transformed = position, bN = vec3( 0.0, 1.0, 0.0 );\nbPose( transformed, bN );');
  };
  m.customProgramCacheKey = () => 'tiny-wien-body-depth-v5';
  return (depth = m);
}

/**
 * The shadow somebody throws on the paving by the light of the lamps round them: the body itself, laid down away from where most of that
 * light comes from. `pose` and `call` place a corner as they do for the body.
 */
export function lampShade(name: string, pose: string, call: string, own: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  const { gBox, gOn, gLampOn, gLampMix, gLamps, gLampDir, gGround, gHorizon } = CITY;
  const m = new THREE.ShaderMaterial({
    defines: name === 'citizens' || name === 'people' ? { RIDER_FLOOR: 1 } : {},
    glslVersion: THREE.GLSL3, name: `lamp-shade-${name}`, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    // each spot of the ground is darkened once, however many limbs lie over it
    stencilWrite: true, stencilRef: 2, stencilFunc: THREE.NotEqualStencilFunc, stencilFuncMask: 2, stencilWriteMask: 2, stencilZPass: THREE.ReplaceStencilOp,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -24,
    uniforms: { ...own, gBox, gOn, gLampOn, gLampMix, gLamps, gLampDir, gGround, gHorizon },
    vertexShader: `precision highp sampler3D;
#define PI 3.14159265
uniform vec4 gBox;
uniform float gOn, gLampOn, gLampMix;
uniform vec3 gHorizon;
uniform sampler3D gLamps, gLampDir;
uniform sampler2D gGround;
out vec2 vDark;
${pose}
${GRID_CELL}
void main() {
  vec3 p = position, n = vec3( 0.0, 1.0, 0.0 );
  ${call}
#ifdef RIDER_FLOOR
  bPlace.y -= float( iLookB.x >> 24 ) * 0.01;
#endif
  // so that somebody is lit, and from one side, the light at their knees and at their chest counts
  vec3 at = bPlace.xyz + vec3( 0.0, 1.1, 0.0 ), c = gCell( at );
  vec3 l = texture( gLamps, c ).rgb, d = texture( gLampDir, c ).rgb * 2.0 - 1.0;
  float side = length( d );
  d /= max( side, 1e-3 );
  float e = dot( l * l, vec3( 0.3, 0.6, 0.1 ) ) * 6.0 * gLampOn * gOn * gLampMix;
  // the lamp hangs over the street: no shadow is longer than some four times what throws it
  d.y = max( d.y, 0.24 );
  float up = max( 0.0, p.y - bPlace.y );
  vDark = vec2( 0.86 * e / ( e + 0.16 + 1.6 * max( 0.0, gHorizon.g - 0.12 ) ) * smoothstep( 0.12, 0.5, side ) * step( bBody.w, 0.5 ), up );
  p = vec3( p.x - d.x / d.y * up, bPlace.y + 0.012, p.z - d.z / d.y * up );
  gl_Position = vDark.x < 0.03 ? vec4( 0.0, 0.0, 2.0, 1.0 ) : projectionMatrix * viewMatrix * vec4( p, 1.0 );
}`,
    fragmentShader: `in vec2 vDark;
layout( location = 0 ) out vec4 outColor;
layout( location = 1 ) out vec4 outNormal;
void main() {
  // paler where it is far from what throws it
  outColor = vec4( 0.004, 0.005, 0.009, vDark.x * mix( 1.0, 0.45, clamp( vDark.y / 1.8, 0.0, 1.0 ) ) );
  outNormal = vec4( 0.0 );
}`,
  });
  return m;
}
let shadeOfPeople: THREE.ShaderMaterial | null = null;
/** the bones of a real person and how to read their corners; needs `#define REAL` before it */
export const REAL_POSE = `${SKELETON}${WHO}${BONES}`;
export const realLooks = () => citizenLooks(`#define REAL\n${REAL_POSE}`, bodyClock, lampShade);
/** what stays in the hands and on the backs of those who are drawn as real people */
const CARRIED = (wears(WEAR.BACKPACK, WEAR.CROSSBODY, WEAR.CARRIER, WEAR.UMBRELLA, WEAR.PHONE, WEAR.FLAG, WEAR.BOOK, WEAR.CHESS, WEAR.BLANKET, WEAR.ACCORDION, WEAR.MOZART, WEAR.BOWLER) | 1) >>> 0;
const bodyShade = () => (shadeOfPeople ??= lampShade('people', SKELETON + OWN + BONES, 'bPose( p, n );', { ...strapped, uNow: bodyClock }));

/** what somebody is made of, if not a person */
export interface Kind {
  material: THREE.Material;
  depth: THREE.Material;
  /** see lampShade */
  shade?: THREE.Material;
}

/** the same person close up, across a square and from high above */
export interface Shapes {
  near: THREE.BufferGeometry;
  mid: THREE.BufferGeometry;
  far: THREE.BufferGeometry;
}

export interface Look {
  top: number;
  bottom: number;
  skin: number;
  hair: number;
  accent: number;
  shoes: number;
  coat: number;
  /** Floor under a rider above the street, metres. */
  floor?: number;
  /** of WEAR */
  mask: number;
  /** 0..1, 0.24 is slim */
  girth: number;
  /** 0..1 of the trouser legs */
  wide: number;
  /** a mug in the hand, 1.. of GLAZES */
  mug?: number;
  /** 0..1, who of the real people it is; else chance decides */
  who?: number;
  /** only of those in coat or jacket */
  warm?: boolean;
  /** colour of the scarf over a real coat */
  scarf?: number;
}

/** metres from somebody on foot at which people change to their middle and to their far shape */
const STEPS_OFF = [26, 95];
/** the same for what real people carry */
const THINGS_OFF = [10, 40];
/** bit, shape, and up to how far it is drawn */
const WOOL = [[WEAR.SCARF, WOOL_SCARF, 42], [WEAR.BEANIE, WOOL_HAT, 80]] as const;
const bodies: BodyMesh[] = [];
/** Pixels along the body, allowing for the width of the shoulders when
 * looking straight down. Perspective uses view depth, not ground distance. */
export function bodyPixels(camera: THREE.Camera, height: number, x: number, y: number, z: number, tall: number): number {
  const e = camera.matrixWorldInverse.elements, p = camera.projectionMatrix.elements;
  let depth = 1;
  if (p[15] !== 1) {
    const mid = y + tall * 0.5;
    depth = -(e[2] * x + e[6] * mid + e[10] * z + e[14]);
    const side = e[0] * x + e[4] * mid + e[8] * z + e[12];
    const up = e[1] * x + e[5] * mid + e[9] * z + e[13];
    // Offscreen bodies still cast shadows. Leave a generous margin for
    // a stride, outstretched arms, flags and a turn across the near plane.
    if (depth < -1.5 || Math.abs(side) > depth / p[0] + 2 || Math.abs(up) > depth / p[5] + 3) return 0;
    depth = Math.max(0.1, depth);
  }
  return tall * height * 0.5 * p[5] * Math.max(0.34, Math.hypot(e[4], e[5])) / depth;
}
// At 1600 physical pixels and a 62° vertical field, an upright adult
// spans about 2300 px at one metre. Keep the original frontal detail.
const REFERENCE_HEIGHT = 2300;
export const PHOTO_PIXELS = [330, 136, 55, 19];
export function peopleFrom(eye: THREE.Vector3 | null, camera?: THREE.Camera, height = 0, inside?: Area): void {
  if (eye && camera) beginCitizenFocus();
  const map = !eye && camera ? bodyPixels(camera, height, 0, 0, 0, 1) : 0;
  for (const b of bodies) b.sort(eye, camera, height, map, inside);
}

/** worn only by the plain figures */
const PLAIN = wears(WEAR.VEIL, WEAR.GOWN);
/** worn with a suit */
const SUIT = wears(WEAR.SHIRTFRONT, WEAR.MOZART, WEAR.BOWLER);
const NOT_REAL = wears(WEAR.SKIRT, WEAR.TIGHTS, WEAR.BARE_SHINS, WEAR.COAT, WEAR.JACKET, WEAR.SHIRTFRONT, WEAR.CAP, WEAR.SUNHAT, WEAR.BEARD, WEAR.BARE_ARMS, WEAR.BARE_FOREARMS);

/** Of a figure only one thing that somebody carries, over the same corners. */
const carriedOf = (g: THREE.BufferGeometry, thing: number): THREE.BufferGeometry => partOf(g, (wear) => wear === thing);
/** The rest: a plain figure without what only real people wear. */
const plainOf = (g: THREE.BufferGeometry): THREE.BufferGeometry => partOf(g, (wear) => wear !== WOOL_SCARF && wear !== WOOL_HAT);
const partOf = (g: THREE.BufferGeometry, wanted: (wear: number) => boolean): THREE.BufferGeometry => {
  const out = new THREE.BufferGeometry(), index = g.index!, bone = g.getAttribute('aBone'), kept: number[] = [];
  for (const [n, a] of Object.entries(g.attributes)) out.setAttribute(n, a);
  for (let i = 0; i < index.count; i += 3) {
    if (wanted(Math.round(bone.getX(index.getX(i))) >> 4)) kept.push(index.getX(i), index.getX(i + 1), index.getX(i + 2));
  }
  out.setIndex(kept);
  return out;
};

interface Group {
  mesh: THREE.Mesh;
  /** on the ground, by lamplight */
  shade: THREE.Mesh | null;
  shapes: THREE.InstancedBufferGeometry[];
  poses: THREE.InstancedInterleavedBuffer;
  looks: THREE.InstancedInterleavedBuffer;
  n: number;
  room: number;
  /** the same person once more, when the first are full */
  next?: Group;
}

/** Everyone of one build, drawn in one go. `p` holds POSE floats per person. */
export class BodyMesh {
  readonly mesh: THREE.Mesh;
  readonly p: Float32Array;
  readonly look: Uint32Array;
  count = 0;
  private readonly shapes: THREE.InstancedBufferGeometry[];
  private readonly plain: THREE.BufferGeometry[];
  /** with the wool of the real people */
  private readonly whole: THREE.BufferGeometry[];
  /** see carriedOf, by thing and fineness */
  private readonly things = new Map<number, THREE.BufferGeometry>();
  private readonly poses: THREE.InstancedInterleavedBuffer;
  private readonly looks: THREE.InstancedInterleavedBuffer;
  /** who each instance is, and which instance each person is, -1 for nobody */
  private readonly drawn: Int32Array;
  private readonly at: Int32Array;
  /** instances in the picture */
  private n = 0;
  /** the first of them get a new pose every frame */
  private lively = 0;
  /** people looked at by the last commit */
  private known = 0;
  /** instances with a new pose or look: first, end, first, end … */
  private readonly moved: number[] = [];
  private readonly changed: number[] = [];

  /** `real`: whose place real people take close up; `crowded`: so many in one place that on the map the small shape has to do for them */
  constructor(shapes: Shapes, readonly capacity: number, name: string, private readonly kind?: Kind, private readonly real?: BodyKind, crowded = false) {
    this.p = new Float32Array(capacity * POSE);
    this.look = new Uint32Array(capacity * 8);
    this.drawn = new Int32Array(capacity).fill(-1);
    this.at = new Int32Array(capacity).fill(-1);
    this.poses = new THREE.InstancedInterleavedBuffer(new Float32Array(capacity * POSE), POSE, 1);
    this.poses.setUsage(THREE.DynamicDrawUsage);
    this.looks = new THREE.InstancedInterleavedBuffer(new Uint32Array(capacity * 8), 8, 1);
    this.whole = [shapes.near, shapes.mid, shapes.far];
    this.plain = real ? this.whole.map(plainOf) : this.whole;
    this.shapes = this.plain.map((g) => BodyMesh.dressed(g, this.poses, this.looks));
    const shown = (lod: 0 | 1 | 2) => this.shapes[crowded && lod ? 2 : lod];
    this.mesh = this.drawnAs(shown(lifeView.lod), name);
    bodies.push(this);
    onLifeView((lod) => (this.mesh.geometry = shown(lod)));
  }

  private static dressed(g: THREE.BufferGeometry, poses: THREE.InstancedInterleavedBuffer, looks: THREE.InstancedInterleavedBuffer): THREE.InstancedBufferGeometry {
    const out = new THREE.InstancedBufferGeometry();
    out.index = g.index;
    out.setDrawRange(g.drawRange.start, g.drawRange.count);
    for (const [n, a] of Object.entries(g.attributes)) out.setAttribute(n, a);
    NAMES.forEach((n, i) => out.setAttribute(n, new THREE.InterleavedBufferAttribute(poses, 4, i * 4)));
    out.setAttribute('iLookA', new THREE.InterleavedBufferAttribute(looks, 4, 0));
    out.setAttribute('iLookB', new THREE.InterleavedBufferAttribute(looks, 4, 4));
    out.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
    out.instanceCount = 0;
    return out;
  }
  private drawnAs(g: THREE.BufferGeometry, name: string, kind = this.kind): THREE.Mesh {
    const m = new THREE.Mesh(g, kind?.material ?? bodyMaterial());
    m.name = name;
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    m.customDepthMaterial = kind?.depth ?? bodyDepth();
    return m;
  }

  /** one group for each distance and for each real person at each distance, while individual detail is visible */
  private mapShade?: THREE.Mesh;
  private groups: Group[] | null = null;
  /** those of the real people and of what they carry: the last one started for each person or thing and fineness, which leads to those before it */
  private readonly crowd = new Map<number, Group>();

  /** `shades`: the shape that throws a shade by lamplight, if any does */
  private group(shape: THREE.BufferGeometry, name: string, room: number, kind?: Kind, shades?: THREE.BufferGeometry): Group {
    const poses = new THREE.InstancedInterleavedBuffer(new Float32Array(room * POSE), POSE, 1);
    const looks = new THREE.InstancedInterleavedBuffer(new Uint32Array(room * 8), 8, 1);
    poses.setUsage(THREE.DynamicDrawUsage);
    looks.setUsage(THREE.DynamicDrawUsage);
    const g = BodyMesh.dressed(shape, poses, looks), mesh = this.drawnAs(g, `${this.mesh.name} ${name}`, kind), { parent } = this.mesh;
    parent!.add(mesh);
    let shade: THREE.Mesh | null = null;
    const dark = kind ? kind.shade : bodyShade(), shapes = [g];
    if (shades && dark) {
      if (shades !== shape) shapes.push(BodyMesh.dressed(shades, poses, looks));
      shade = new THREE.Mesh(shapes[shapes.length - 1], dark);
      shade.name = `${this.mesh.name} ${name} shade`;
      shade.frustumCulled = false;
      parent!.add(shade);
    }
    const made: Group = { mesh, shade, shapes, poses, looks, n: 0, room };
    this.groups!.push(made);
    return made;
  }

  private static drop(g: Group): void {
    g.mesh.removeFromParent();
    g.shade?.removeFromParent();
    // frees the copies, not what the shapes share
    for (const s of g.shapes) {
      for (const n of Object.keys(s.attributes)) if (!NAMES.includes(n) && !n.startsWith('iLook')) s.deleteAttribute(n);
      s.index = null;
      s.dispose();
    }
  }

  /** A view normally contains only a small fraction of the district.
   * Grow in batches instead of reserving the entire population three times. */
  private plainGroup(step: number): Group {
    const key = step; // real people start at key 4, accessories below zero
    let g = this.crowd.get(key);
    while (g && g.n === g.room) g = g.next;
    if (!g) {
      const shape = this.plain[step];
      g = this.group(shape, String(step), Math.min(128, this.capacity), this.kind, step < 2 ? shape : undefined);
      g.next = this.crowd.get(key);
      this.crowd.set(key, g);
    }
    return g;
  }

  /** where the next with this thing goes, or null if it has no shape at this fineness */
  private holding(thing: number, step: number): Group | null {
    const key = -(thing * 4 + step);
    let shape = this.things.get(key), g = this.crowd.get(key);
    if (!shape) this.things.set(key, (shape = carriedOf(this.whole[step], thing)));
    if (!shape.index!.count) return null;
    while (g && g.n === g.room) g = g.next;
    if (!g) {
      // what lies on somebody throws no shade of its own
      const shades = thing < MUG || (thing === WOOL_HAT && !step);
      g = this.group(shape, `thing ${thing}/${step}`, 12, this.kind, step < 2 && shades ? shape : undefined);
      g.mesh.castShadow = shades;
      g.next = this.crowd.get(key);
      this.crowd.set(key, g);
    }
    return g;
  }

  /** where the next of these people goes */
  private among(who: number, fine: number): Group {
    const key = who * 4 + fine;
    let g = this.crowd.get(key);
    while (g && g.n === g.room) g = g.next;
    if (!g) {
      const shape = citizenShape(who, fine);
      g = this.group(shape, `${who}/${fine}`, 6, realLooks(), fine < SHADE_AS ? citizenShape(who, SHADE_AS) : fine === SHADE_AS ? shape : undefined);
      lightShade(g.mesh, who, fine);
      g.next = this.crowd.get(key);
      this.crowd.set(key, g);
    }
    return g;
  }

  /** Share one plain batch only below the smallest photo size on the map. */
  sort(eye: THREE.Vector3 | null, camera?: THREE.Camera, height = 0, map = 0, inside?: Area): void {
    if (!eye && (!this.real || map < 9)) {
      if (this.groups) this.mesh.visible = this.n > 0;
      for (const g of this.groups ?? []) BodyMesh.drop(g);
      this.groups = null;
      this.crowd.clear();
      return;
    }
    if (!this.mesh.parent) return;
    this.groups ??= [];
    const now = performance.now(), tall = this.real === 'child' ? 1.21 : this.real === 'woman' || this.real === 'lady' ? 1.66 : 1.78;
    const real = this.real !== undefined && citizensReady(), { p, look, drawn, groups } = this;
    for (const g of groups) g.n = 0;
    for (let k = 0; k < this.n; k++) {
      const i = drawn[k], o = i * POSE, l = i * 8;
      if (inside && !inside(p[o], p[o + 2], 2)) continue;
      const range = eye ? Math.hypot(p[o] - eye.x, p[o + 2] - eye.z) : Infinity;
      if (eye && range < 0.8 && Math.abs(p[o + 1] - eye.y + 1.2) < 1.5) continue;
      const metres = tall * p[o + P.SCALE];
      const projected = !eye ? map * metres : camera && this.real ? bodyPixels(camera, height, p[o], p[o + 1], p[o + 2], metres) : REFERENCE_HEIGHT / range;
      // A short child on a low-resolution screen must still be wholly
      // photographic nearby. Zero means outside the camera, shadow only.
      const px = range <= 15 && projected > 0 ? Math.max(PHOTO_PIXELS[3] + 8, projected) : projected;
      const d = REFERENCE_HEIGHT / px;
      // At the 19–27 px handoff the smallest stand-in already resolves
      // the silhouette. Avoid drawing an entire mid-detail outfit beneath it.
      const step = real && px <= PHOTO_PIXELS[3] + 8 ? 2 : d < STEPS_OFF[0] ? 0 : d < STEPS_OFF[1] ? 1 : 2;
      // Keep the map and the first 30 m on foot unchanged. Beyond that,
      // gradually move the 1,330 → 500 triangle transition up by 11 px.
      // Use the same threshold for selection and the complementary fade.
      const farEdge = PHOTO_PIXELS[2] + (eye ? 11 * Math.min(1, Math.max(0, (range - 30) / 5)) : 0);
      const wantWho = this.real && px > PHOTO_PIXELS[3] ? (look[l + 2] >>> 24) : 0;
      if (eye && wantWho) noteCitizen(wantWho, px, range);
      const fine = !real ? -1 : px > PHOTO_PIXELS[0] ? 0 : px > PHOTO_PIXELS[1] ? 1 :
        px > farEdge ? 2 : px > PHOTO_PIXELS[3] ? 3 : -1;
      const who = fine < 0 ? 0 : look[l + 2] >>> 24;
      if (!who || !isHere(who)) {
        BodyMesh.copy(this.plainGroup(who ? Math.max(1, step) : step), p, o, look, l, look[l + 7]);
        continue;
      }
      // Both sides use the same stationary screen-door test. Geometry
      // changes within the photo set reuse the very same rig and UVs.
      const blend = Math.min(arrival(who, now), (px - PHOTO_PIXELS[3]) / 8);
      const mask = look[l + 7], from = p[o + P.FADE] % GLIDES;
      if (blend < 1 && from === 0) BodyMesh.copy(this.plainGroup(Math.max(1, step)), p, o, look, l, mask, 2 + (1 - blend));
      const edge = fine === 2 ? farEdge : PHOTO_PIXELS[fine], mix = fine < 3 && blend === 1 && !from ? Math.min(1, (px - edge) / (edge * 0.06)) : 1;
      if (mix < 1) BodyMesh.copy(this.among(who, fine + 1), p, o, look, l, mask, 2 + (1 - mix));
      BodyMesh.copy(this.among(who, fine), p, o, look, l, mask, from ? 0 : 1 - Math.min(blend, mix));
      for (let rest = (look[l + 7] & CARRIED & ~1) >>> 0; rest; rest &= rest - 1) {
        const thing = 31 - Math.clz32(rest & -rest), g = this.holding(thing, d < THINGS_OFF[0] ? 0 : d < THINGS_OFF[1] ? 1 : 2);
        if (g) BodyMesh.copy(g, p, o, look, l, ((1 << thing) | 1) >>> 0);
      }
      for (const [bit, thing, until] of WOOL) {
        const g = look[l + 7] >>> bit & 1 && d < until ? this.holding(thing, d < 5 ? 0 : d < 16 ? 1 : 2) : null;
        if (g) BodyMesh.copy(g, p, o, look, l, 1);
      }
      const mug = look[l + 3] >>> 26 && d < 60 && this.holding(MUG, d < 4 ? 0 : d < 14 ? 1 : 2);
      if (mug) BodyMesh.copy(mug, p, o, look, l, 1);
    }
    for (const g of groups) {
      g.mesh.visible = g.n > 0;
      if (g.shade) g.shade.visible = g.n > 0 && CITY.gLampOn.value > 0.3;
      for (const s of g.shapes) s.instanceCount = g.n;
      if (!g.n) continue;
      for (const b of [g.poses, g.looks]) {
        b.clearUpdateRanges();
        b.addUpdateRange(0, g.n * b.stride);
        b.needsUpdate = true;
      }
    }
    this.mesh.visible = false;
  }

  private static copy(g: Group, p: Float32Array, o: number, look: Uint32Array, l: number, mask: number, fade = 0): void {
    const to = g.poses.array as Float32Array, dress = g.looks.array as Uint32Array;
    for (let q = 0, at = g.n * POSE; q < POSE; q++) to[at + q] = p[o + q];
    for (let q = 0, at = g.n * 8; q < 7; q++) dress[at + q] = look[l + q];
    to[g.n * POSE + P.FADE] += fade;
    dress[g.n * 8 + 7] = mask;
    g.n++;
  }

  alloc(): number {
    if (this.count >= this.capacity) return -1;
    const i = this.count++;
    this.p.fill(0, i * POSE, i * POSE + POSE);
    return i;
  }

  hide(i: number): void {
    this.p[i * POSE + P.SCALE] = 0;
  }

  dress(i: number, l: Look, plain = false): void {
    const byte = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
    // costumes and what covers a face or a whole body are for the plain figures
    const g = this.real && !plain && !(l.mask & PLAIN) ? guise(this.real, l.who ?? (Math.imul(i + 1, 0x9e3779b1) >>> 0) / 2 ** 32, (l.mask & SUIT) !== 0, (l.mask & (1 << WEAR.MOZART)) !== 0, l.warm) : null;
    if (g) {
      // the plain figure that stands in from afar wears the same
      // These scans include a raised hood or cap. A second
      // knitted hat would leave the peak sticking out below its cuff.
      if (['Male_Adult_17', 'Male_Adult_18', 'Wood_Male_01'].includes(g.person.name)) l = { ...l, mask: l.mask & ~(1 << WEAR.BEANIE) };
      const hex = (k: number) => parseInt(g.person.far[k].slice(1), 16);
      if (l.mask & ((1 << WEAR.JACKET) | (1 << WEAR.COAT))) l = { ...l, top: l.coat };
      l = { ...l, top: g.dye & 1 && g.person.mean[0] ? l.top : hex(0), bottom: g.dye & 2 && g.person.mean[1] ? l.bottom : hex(1), skin: hex(2), hair: hex(3), shoes: hex(4), mask: (l.mask & ~NOT_REAL) >>> 0, girth: 0.24 };
      l.coat = l.scarf ?? l.top;
    }
    this.look.set([l.top + byte(l.girth) * 2 ** 24, l.bottom + byte(l.wide) * 2 ** 24, l.skin + (g?.who ?? 0) * 2 ** 24, l.hair + ((g?.dye ?? 0) + 4 * (l.mug ?? 0)) * 2 ** 24, l.accent + Math.round((l.floor ?? 0) * 100) * 2 ** 24, l.shoes, l.coat, l.mask], i * 8);
    if (this.at[i] >= 0) this.recolor(this.at[i]);
  }

  /** Change only the two cloth colours and the dye bits. Preserve the mug, size and skin. */
  tint(i: number, top: number, bottom: number, dye: number): void {
    const at = i * 8, a = this.look;
    a[at] = (a[at] & 0xff000000) | top;
    a[at + 1] = (a[at + 1] & 0xff000000) | bottom;
    a[at + 3] = (a[at + 3] & 0xfcffffff) | (dye << 24);
    if (this.at[i] >= 0) this.recolor(this.at[i]);
  }

  setMask(i: number, mask: number): void {
    this.look[i * 8 + 7] = mask;
    if (this.at[i] >= 0) this.recolor(this.at[i]);
  }

  /** how many are in the picture, and who is the n-th */
  get shown(): number {
    return this.n;
  }
  who(n: number): number {
    return this.drawn[n];
  }

  /** puts someone, or their new pose, into the picture */
  put(i: number): void {
    let n = this.at[i];
    if (n < 0) {
      n = this.at[i] = this.n++;
      this.drawn[n] = i;
      this.recolor(n);
    }
    this.repose(n);
  }

  /** Keeps those with a new pose every frame side by side for the upload. */
  liven(i: number, on: boolean): void {
    const n = this.at[i];
    if (n < 0 || n < this.lively === on) return;
    const to = on ? this.lively++ : --this.lively, other = this.drawn[to];
    if (n === to) return;
    this.drawn[to] = i;
    this.drawn[n] = other;
    this.at[i] = to;
    this.at[other] = n;
    for (const k of [n, to]) {
      this.repose(k);
      this.recolor(k);
    }
  }

  /** takes someone out of the picture */
  take(i: number): void {
    this.liven(i, false);
    const n = this.at[i];
    if (n < 0) return;
    this.at[i] = -1;
    const last = --this.n;
    if (n === last) return;
    this.at[(this.drawn[n] = this.drawn[last])] = n;
    this.repose(n);
    this.recolor(n);
  }

  private repose(n: number): void {
    const { p } = this, to = this.poses.array as Float32Array;
    for (let k = 0, o = this.drawn[n] * POSE, at = n * POSE; k < POSE; k++) to[at + k] = p[o + k];
    note(this.moved, n);
  }

  private recolor(n: number): void {
    const to = this.looks.array as Uint32Array;
    for (let k = 0, o = this.drawn[n] * 8, at = n * 8; k < 8; k++) to[at + k] = this.look[o + k];
    note(this.changed, n);
  }

  /** everyone in view, as they stand in `p` */
  commit(inside: Area = lifeView.inside): void {
    const { p, count } = this;
    for (let i = count; i < this.known; i++) this.take(i);
    this.known = count;
    for (let i = 0; i < count; i++) {
      const o = i * POSE;
      if (p[o + P.SCALE] !== 0 && inside(p[o], p[o + 2], 2)) this.put(i);
      else this.take(i);
    }
    this.send();
  }

  /** hands what has changed to the graphics card */
  send(): void {
    for (const g of this.shapes) g.instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.mapShade) this.mapShade.visible = false;
    if (!this.groups && this.n && CITY.gLampOn.value > 0.3 && !lifeView.far && this.mesh.name !== 'birds') {
      // On the map all poses are in one buffer. Reuse the smallest figure
      // for the lamp projection, even when the map shows the finest one.
      const dark = this.kind ? this.kind.shade : bodyShade();
      if (dark) {
        if (!this.mapShade) {
          this.mapShade = new THREE.Mesh(this.shapes[2], dark);
          this.mapShade.frustumCulled = false;
          this.mapShade.name = this.mesh.name + ' map shade';
          this.mesh.add(this.mapShade);
        }
        this.mapShade.visible = true;
      }
    }
    upload(this.poses, this.moved);
    upload(this.looks, this.changed);
  }
}

/** Adds one to a list of a few spans: to a new one, or by stretching the nearest. */
function note(spans: number[], n: number): void {
  let best = -1, gap = spans.length < 10 ? 2 : Infinity;
  for (let k = 0; k < spans.length; k += 2) {
    const d = n < spans[k] ? spans[k] - n : n >= spans[k + 1] ? n - spans[k + 1] : -1;
    if (d < 0) return;
    if (d >= gap) continue;
    gap = d;
    best = k;
  }
  if (best < 0) spans.push(n, n + 1);
  else {
    spans[best] = Math.min(spans[best], n);
    spans[best + 1] = Math.max(spans[best + 1], n + 1);
  }
}

function upload(b: THREE.InstancedInterleavedBuffer, spans: number[]): void {
  if (!spans.length) return;
  // not drawn for a while: all at once
  if (b.updateRanges.length > 20) {
    b.clearUpdateRanges();
    b.addUpdateRange(0, b.array.length);
  } else for (let k = 0; k < spans.length; k += 2) b.addUpdateRange(spans[k] * b.stride, (spans[k + 1] - spans[k]) * b.stride);
  spans.length = 0;
  b.needsUpdate = true;
}

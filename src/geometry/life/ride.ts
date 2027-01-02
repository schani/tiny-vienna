import * as THREE from 'three';
import { lampShade } from './bodyMesh';
import { G, mark } from '../../render/shading';
import { FAR_ZOOM, type Area } from '../../render/detail';
import { standingLift } from '../terrain';
import { rideAtlas, rideSize } from './rideAtlas';
import { LIVERY } from './livery';
import { riders } from './riders';
import { CABIN } from './cabin';
import { carMaterials, glowOf, MAPS, WORLD, type Lamp } from './carShader';
import { lifeUniforms, lifeView } from './kit';

/** Joints of a standing horse, fore and hind: z, y of knee or hock, fetlock, and where the hoof meets the ground. */
export const HORSE = {
  fore: { hip: [0.47, 1.12], knee: [0.478, 0.52], fetlock: [0.45, 0.205], toe: [0.55, 0] },
  hind: { hip: [-0.66, 1.16], knee: [-0.99, 0.565], fetlock: [-1.02, 0.225], toe: [-0.94, 0] },
} as const;

const v2 = (p: readonly [number, number] | readonly number[]) => `vec2(${p[0].toFixed(3)}, ${p[1].toFixed(3)})`;

const JOINTS = /* glsl */ `
attribute vec4 aTint;
attribute vec4 aJoint;
attribute vec2 aMap;
attribute vec4 iA;
attribute vec4 iB;
attribute vec4 iC;
/** vehicles: metres rolled, steering, doors + 2 * indicators, brake + 2 * hidden; horses: strides, their length, trot, pace + 2 * hidden */
attribute vec4 iMove;
uniform float uTime;

void rTurn( inout vec2 p, inout vec2 n, float a ) {
  float c = cos( a ), s = sin( a );
  p = vec2( p.x * c - p.y * s, p.x * s + p.y * c );
  n = vec2( n.x * c - n.y * s, n.x * s + n.y * c );
}
/** carries a limb from a0-b0 to a-b */
void rLimb( inout vec2 p, inout vec2 n, vec2 a0, vec2 b0, vec2 a, vec2 b ) {
  vec2 d0 = b0 - a0, d = b - a;
  p -= a0;
  rTurn( p, n, atan( d.y, d.x ) - atan( d0.y, d0.x ) );
  p += a;
}
vec2 rKnee( vec2 h, vec2 f, float l1, float l2, float bend ) {
  vec2 d = f - h;
  float r = length( d );
  vec2 u = d / r;
  float a = ( l1 * l1 - l2 * l2 + r * r ) / ( 2.0 * r );
  return h + u * a + vec2( - u.y, u.x ) * bend * sqrt( max( 0.0, l1 * l1 - a * a ) );
}
/** a hoof on the ground stays where it is while the body passes over it */
void rLeg( inout vec2 p, inout vec2 n, float leg, float part ) {
  bool hind = leg > 1.5;
  float right = mod( leg, 2.0 );
  vec2 h0 = hind ? ${v2(HORSE.hind.hip)} : ${v2(HORSE.fore.hip)};
  vec2 k0 = hind ? ${v2(HORSE.hind.knee)} : ${v2(HORSE.fore.knee)};
  vec2 f0 = hind ? ${v2(HORSE.hind.fetlock)} : ${v2(HORSE.fore.fetlock)};
  vec2 g0 = hind ? ${v2(HORSE.hind.toe)} : ${v2(HORSE.fore.toe)};
  float trot = iMove.z, pace = mod( iMove.w, 2.0 ), stride = iMove.y;
  float when = hind ? right * 0.5 : right * 0.5 + mix( 0.25, 0.5, trot );
  float u = fract( iMove.x + when );
  float down = mix( 0.62, 0.44, trot );
  float reach = down * stride * 0.5;
  float z, up = 0.0, fold = 0.0;
  if ( u < down ) z = reach - u * stride;
  else {
    float t = ( u - down ) / ( 1.0 - down ), t2 = t * t, t3 = t2 * t;
    float m = - stride * ( 1.0 - down );
    z = - reach * ( 2.0 * t3 - 3.0 * t2 + 1.0 ) + reach * ( 3.0 * t2 - 2.0 * t3 ) + m * ( t3 - 2.0 * t2 + t ) + m * ( t3 - t2 );
    float s = sin( 3.14159 * t );
    up = pace * mix( 0.09, 0.17, trot ) * s * sqrt( s );
    fold = pace * mix( 0.7, 1.1, trot ) * sin( 3.14159 * min( 1.0, t * 1.25 ) );
  }
  vec2 g = g0 + vec2( z, up );
  vec2 toe = g0 - f0, none = vec2( 0.0 );
  rTurn( toe, none, - fold );
  vec2 f = g - toe;
  vec2 h = h0 + vec2( z * ( hind ? 0.12 : 0.3 ), 0.0 );
  float l1 = distance( h0, k0 ), l2 = distance( k0, f0 );
  vec2 d = f - h;
  float most = ( l1 + l2 ) * 0.998;
  if ( length( d ) > most ) f = h + d * most / length( d );
  vec2 k = rKnee( h, f, l1, l2, hind ? -1.0 : 1.0 );
  if ( part < 0.5 ) rLimb( p, n, h0, k0, h, k );
  else if ( part < 1.5 ) rLimb( p, n, k0, f0, k, f );
  else rLimb( p, n, f0, g0, f, g );
}
void rJoint( inout vec3 p, inout vec3 n ) {
  float j = floor( aJoint.w + 0.5 );
  if ( j < 0.5 ) return;
  if ( j == 28.0 ) {
    // Reins: fixed at the driver's hands, turning with the pair at the pad.
    vec2 q = p.zx - vec2( aJoint.z, 0. ), b = n.zx;
    rTurn( q, b, iMove.y * smoothstep( 0.36, 2.85, q.x ) );
    p.zx = q + vec2( aJoint.z, 0. ); n.zx = b;
    return;
  }
  vec3 at = aJoint.xyz;
  vec3 q = p - at;
  if ( j < 2.5 || j > 26.5 ) {
    vec2 a = q.yz, b = n.yz;
    rTurn( a, b, iMove.x / at.y );
    q.yz = a;
    n.yz = b;
  }
  if ( j > 1.5 && j < 3.5 || j > 26.5 ) {
    if ( j > 26.5 ) q.x += at.x;
    vec2 a = q.zx, b = n.zx;
    rTurn( a, b, iMove.y );
    q.zx = a;
    n.zx = b;
    if ( j > 26.5 ) q.x -= at.x;
  }
  if ( j < 3.5 || j > 26.5 ) {
    p = q + at;
    return;
  }
  if ( j < 5.5 ) {
    float o = mod( iMove.z, 2.0 );
    p.z += at.x * smoothstep( 0.1, 1.0, o );
    p.x += at.y * smoothstep( 0.0, 0.3, o );
    return;
  }
  // horses: aJoint.x is how far down the leg, 0 upper, 1 cannon, 2 foot; aJoint.y how much it follows
  float pace = mod( iMove.w, 2.0 ), beat = iMove.x * 12.566;
  vec3 stood = p, faced = n;
  if ( j > 6.5 && j < 7.5 ) {
    vec2 c = vec2( 1.3, 0.55 ), a = p.yz - c, b = n.yz;
    rTurn( a, b, aJoint.y * ( - pace * mix( 0.05, 0.02, iMove.z ) * sin( beat + 0.8 ) + ( 1.0 - pace ) * ( 0.02 + 0.09 * sin( uTime * 0.37 + iA.a * 9.0 ) ) ) );
    p.yz = a + c;
    n.yz = b;
  } else if ( j > 7.5 && j < 8.5 ) {
    vec2 c = vec2( 0.0, 1.42 ), a = p.xy - c, b = n.xy;
    rTurn( a, b, 0.09 * sin( uTime * 1.3 + iA.a * 17.0 ) );
    p.xy = a + c;
    n.xy = b;
  }
  float bob = pace * mix( 0.012, 0.03, iMove.z ) * cos( beat );
  p.y += bob;
  if ( j < 9.5 ) return;
  float l = floor( ( j - 9.5 ) / 3.0 ), part = min( floor( aJoint.x ), 1.0 );
  vec2 a = stood.zy, b = faced.zy, c = a, d = b;
  rLeg( a, b, l, part );
  rLeg( c, d, l, part + 1.0 );
  float bend = clamp( aJoint.x - part, 0.0, 1.0 );
  p.zy = mix( p.zy, mix( a, c, bend ), aJoint.y );
  n.zy = mix( n.zy, mix( b, d, bend ), aJoint.y );
}
`;

const VARYINGS = /* glsl */ `
varying vec3 vTint;
varying vec3 vPaint;
varying float vRough;
varying vec3 vGlow;
varying vec2 vMap;
/** head, tail + brake, indicators of this side, hidden */
varying vec4 vLamp;
/** place on the vehicle, and the line of sight, both along its own axes; the last of the first: a number of its own */
varying vec4 vIn;
varying vec3 vRay;
/** where the windscreen ends */
varying float vNose;
varying vec2 vSway;
`;

const COLOURS = /* glsl */ `
{
  float hue = floor( aTint.w );
  vRough = fract( aTint.w );
  vPaint = iA.rgb;
  vTint = hue < 0.5 ? iA.rgb : hue < 1.5 ? iB.rgb : hue < 2.5 ? iC.rgb : aTint.rgb;
  if ( hue > 12.5 ) vTint = iB.rgb * aTint.r * 2.0;
  else if ( hue > 11.5 ) vTint = mix( mix( iA.rgb, iB.rgb, aTint.g ) * aTint.r * 2.0, vec3( 0.042, 0.031, 0.024 ), aTint.b );
  vMap = aMap;
  // Trams carry a one-based paint row in the integer part of U.
  // A mapped panel has no use for the solid tint.
  if ( aMap.x >= 1.0 ) { vTint.r = -floor( aMap.x ); vMap.x = fract( aMap.x ); }
  if ( hue > 9.5 && hue < 11.5 ) vMap += hue < 10.5 ? vec2( mod( iB.a, 4.0 ) * RA_PLATE.x, - floor( iB.a / 4.0 ) * RA_PLATE.y ) : vec2( mod( iC.a, 4.0 ) * RA_DEST.x, - floor( iC.a / 4.0 ) * RA_DEST.y );
  if ( hue == 9.0 && iB.r < 0.0 ) vTint.gb = iB.gr;
  if ( hue == 11.0 ) vTint.g = -1.0;
  float blink = floor( iMove.z * 0.5 ), beat = step( 0.5, fract( uTime * 1.5 ) );
  float left = mod( blink, 2.0 ) * beat, right = floor( blink * 0.5 ) * beat;
  float brake = step( 0.5, mod( iMove.w, 2.0 ) );
  float tail = uNight * 0.8 + brake * 1.6, head = 0.12 + uNight * 1.9;
  vLamp = vec4( head, tail, ( position.x > 0.0 ? left : right ) * 2.2, floor( iMove.w * 0.5 ) * 0.01 );
  vIn = vec4( transformed, iA.a );
  vNose = aJoint.x;
  vSway = aMap.x >= 1.0 ? vec2( iB.a, iMove.y ) : vec2( 0.0 );
  mat3 turned = mat3( modelMatrix ) * mat3( instanceMatrix );
  vRay = ( isOrthographic ? - vec3( viewMatrix[ 0 ][ 2 ], viewMatrix[ 1 ][ 2 ], viewMatrix[ 2 ][ 2 ] ) : ( modelMatrix * instanceMatrix * vec4( transformed, 1.0 ) ).xyz - cameraPosition ) * turned;
  vGlow = vec3( 0.0 );
  if ( hue > 3.5 && hue < 8.5 ) vGlow = aTint.rgb * ( hue < 4.5 ? head : hue < 5.5 ? tail : hue < 6.5 ? left * 2.2 : hue < 7.5 ? right * 2.2 : 0.25 + 1.1 * uNight );
}
`;

const SURFACE = /* glsl */ `
if ( vLamp.w > 0.0 && fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) < vLamp.w ) discard;
vec3 rGlow = vGlow;
float rRough = vRough;
vec3 rBase = vTint;
float rPane = 0.0, rNose = 0.0;
float rPixel = max( length( dFdx( vViewPosition ) ), length( dFdy( vViewPosition ) ) );
{
  vec3 c = texture2D( uAtlas, vMap ).rgb;
  vec2 m = texture2D( uAtlasKind, vMap ).rg;
  // Front route boards. One orange diode per two source texels.
  // Integrate to the original filtered lettering below two pixels.
  vec2 led = vMap * uRideSize * 0.5;
  vec2 stepLed = fwidth( led );
  float pitch = max( stepLed.x, stepLed.y );
  if ( vTint.g < -0.5 && pitch < 0.5 ) {
    vec2 centre = ( floor( led ) + 0.5 ) * 2.0 / uRideSize;
    float coverage = 1.0 - smoothstep( 0.37 - pitch * 0.5, 0.37 + pitch * 0.5, length( fract( led ) - 0.5 ) );
    float bulb = textureLod( uAtlasKind, centre, 1.0 ).g;
    float light = smoothstep( 0.37, 0.66, bulb ) * coverage;
    float nearDot = 1.0 - smoothstep( 0.21, 0.5, pitch );
    c = mix( c, mix( vec3( 0.006, 0.007, 0.009 ), vec3( 1.6, 0.59, 0.022 ), light ), nearDot );
    m.g = mix( m.g, 0.35 + 0.37 * light, nearDot );
  }
  rLivery( int( floor( -vTint.r + 0.5 ) ) - 1, vMap, c, m );
  if ( vMap.x >= 0.0 ) {
    float paint = m.r, shine = smoothstep( 0.1, 0.3, m.g );
    rBase = max( c - paint, 0.0 ) + vPaint * paint * min( vec3( 1.0 ), c / max( paint, 0.01 ) );
    rRough = mix( 0.75, mix( 0.06, 0.3, paint ), shine );
    float lamp = smoothstep( 0.82, 0.96, m.g ), sign = smoothstep( 0.55, 0.68, m.g ) * ( 1.0 - lamp );
    // between gloss and pane the picture is a ramp: cut where it is half way, however close one stands
    // A filtered lamp rim can have the same material value as
    // glazing. Keep the ramp inside its own interval and reject
    // luminous texels before tracing a view into the saloon.
    float edge = min( 0.056, fwidth( m.g ) * 0.7 + 0.004 );
    float pane = smoothstep( 0.41 - edge, 0.41 + edge, m.g ) * ( 1.0 - smoothstep( 0.56 - edge, 0.56 + edge, m.g ) );
    pane *= 1.0 - smoothstep( 0.042, 0.095, max( c.r, max( c.g, c.b ) ) );
    if ( vTint.g < -0.5 ) pane = 0.0;
    rPane = pane;
    // screens are drawn in a colour that says who sits behind
    rNose = c.r > max( c.g, c.b ) + 0.008 ? 1.0 : c.b > max( c.r, c.g ) + 0.008 ? 2.0 : 0.0;
    rBase *= 1.0 - pane;
    // The car number is painted on both ends, below the arrows
    // on the ULF and above the destination on the Badner Bahn.
    if ( vTint.b < -500.0 && abs( vIn.x ) < 0.19 && abs( vIn.z ) > 3.5 ) {
      bool ulf = vTint.b < -700.0;
      float scale = ulf ? 0.126 : 0.083;
      vec2 pos = vec2( vIn.z > 0.0 ? vIn.x : -vIn.x, vIn.y - ( ulf ? 0.81 : 3.024 ) ) / scale;
      if ( abs( pos.y ) < 0.75 && abs( pos.x ) < 1.14 ) {
        float digit = mod( floor( floor( -vTint.b + 0.5 ) / ( pos.x < -0.38 ? 100.0 : pos.x < 0.38 ? 10.0 : 1.0 ) ), 10.0 );
        pos.x -= 0.76 * floor( pos.x / 0.76 + 0.5 );
        float aa = max( 0.001, rPixel / scale );
        float ink = clamp( 0.5 + ( 0.078 - rNumeral( pos, digit ) ) / aa, 0.0, 1.0 );
        rBase = mix( rBase, vec3( 0.9, 0.9, 0.86 ), ink * ( 1.0 - smoothstep( 0.35, 0.7, aa ) ) );
      }
    }
    rRough = mix( rRough, 0.02, pane );
    // spray and dust, low down above all
    vec4 spot = texture( gGrain, vec2( vIn.z * 0.31 + vIn.x * 0.4, vIn.y * 0.5 ) + vIn.w * 5.0 ), fine = texture( gGrain, vec2( vIn.z * 1.9 + vIn.x, vIn.y * 1.7 ) );
    float splash = smoothstep( 1.0, 0.1, vIn.y + 0.7 * ( spot.r - 0.5 ) + 0.3 * ( fine.r - 0.5 ) );
    float film = clamp( ( 0.04 + 0.35 * fract( vIn.w * 7.3 ) ) * ( splash * splash + 0.16 * spot.g ), 0.0, 0.5 ) * ( 1.0 - lamp ) * ( 1.0 - sign ) * ( 1.0 - 0.6 * gWet );
    rBase = mix( rBase, vec3( 0.2, 0.183, 0.155 ), film );
    rRough = mix( rRough, 0.7, film );
    bool red = c.r - c.g > 0.45, amber = c.r - c.b > 0.6 && ! red;
    if ( amber ) rBase *= 1.0 - 0.6 * lamp;
    float head = vTint.b < -300.0 ? 0.12 + 6.88 * uNight : vLamp.x;
    rGlow = c * ( lamp * ( red ? vLamp.y : amber ? vLamp.z : head ) + sign * 0.9 );
  }
}
if ( vMap.x < -1.5 ) {
  // hairs of a coat lie along the body; pale ones have dapples
  float hairs = texture( gGrain, vec2( vIn.z * 3.0 + vIn.y * 1.1, vIn.y * 23.0 + vIn.z * 4.0 + vIn.x * 13.0 ) ).r, blot = textureLod( gGrain, vec2( vIn.z * 1.6 + vIn.x * 0.5, vIn.y * 1.6 ) + vIn.w * 3.0, 3.5 ).g, pale = smoothstep( 0.12, 0.4, vPaint.g );
  rBase *= 0.93 + 0.14 * mix( hairs, 0.5, pale * 0.7 );
  rBase *= 1.0 - 0.22 * pale * smoothstep( 0.38, 0.6, blot );
  rRough = clamp( rRough + 0.25 * ( hairs - 0.5 ), 0.3, 1.0 );
}
diffuseColor.rgb *= rBase;
`;

const FLEET = /* glsl */ `
// Distances in figure heights to the centreline of the painted strokes.
// Only the digits used by the two rosters are needed.
float rStroke( vec2 p, vec2 a, vec2 b ) {
  vec2 v = b - a;
  return length( p - a - v * clamp( dot( p - a, v ) / dot( v, v ), 0.0, 1.0 ) );
}
float rNumeral( vec2 p, float n ) {
  if ( n == 0.0 ) return abs( length( vec2( p.x, max( abs( p.y ) - 0.19, 0.0 ) ) ) - 0.23 );
  if ( n == 1.0 ) return min( rStroke( p, vec2( -0.18, 0.27 ), vec2( 0.04, 0.42 ) ), rStroke( p, vec2( 0.04, 0.42 ), vec2( 0.04, -0.42 ) ) );
  if ( n == 7.0 ) return min( rStroke( p, vec2( -0.24, 0.42 ), vec2( 0.24, 0.42 ) ), rStroke( p, vec2( 0.24, 0.42 ), vec2( -0.13, -0.42 ) ) );
  if ( n == 8.0 ) return abs( length( vec2( p.x, abs( p.y ) - 0.21 ) ) - 0.21 );
  if ( n == 3.0 ) {
    vec2 q = vec2( p.x, abs( p.y ) - 0.21 );
    return q.x < 0.0 && q.y < 0.0 ? length( q + vec2( 0.0, 0.21 ) ) : abs( length( q ) - 0.21 );
  }
  // 5
  float bowl = p.x < 0.0 && p.y > -0.2 ? rStroke( p, vec2( -0.2, 0.04 ), vec2( 0.0, 0.04 ) ) : abs( length( p + vec2( 0.0, 0.19 ) ) - 0.23 );
  return min( bowl, min( rStroke( p, vec2( -0.2, 0.04 ), vec2( -0.18, 0.42 ) ), rStroke( p, vec2( -0.18, 0.42 ), vec2( 0.21, 0.42 ) ) ) );
}
`;

/** the room behind the panes, and through it the other side of the street */
const THROUGH = /* glsl */ `
if ( rPane > 0.01 ) {
  vec3 look = normalize( gW - cameraPosition );
  if ( isOrthographic ) look = - vec3( viewMatrix[ 0 ][ 2 ], viewMatrix[ 1 ][ 2 ], viewMatrix[ 2 ][ 2 ] );
  vec3 p = vIn.xyz;
  float other = 1.52 * floor( vIn.w * 57.0 );
  p.z += other;
  float travel = length( vViewPosition );
  bool tramWindow = vTint.r < -0.5 || rNose > 1.5;
  float detail = tramWindow ? 1.0 - smoothstep( 25.0, 29.0, travel ) : 0.0;
  float cover = 0.0;
  vec4 rider = vec4( 0.0 );
  if ( detail > 0.0 && uRiderScale.x > 0.0 ) {
    // Interpolate coverage, never the packed IDs, normals or depth.
    ivec2 size = textureSize( uRiders, 0 );
    vec2 sampleAt = gl_FragCoord.xy * uRiderScale * vec2( size ) - 0.5;
    vec2 f = fract( sampleAt );
    float best = 0.0;
    for ( int i = 0; i < 4; ++i ) {
      ivec2 stepAt = ivec2( i & 1, i >> 1 );
      vec2 w = mix( 1.0 - f, f, vec2( stepAt ) );
      vec4 hit = texelFetch( uRiders, clamp( ivec2( floor( sampleAt ) ) + stepAt, ivec2( 0 ), size - 1 ), 0 );
      if ( hit.a <= travel || floor( hit.b / 64.0 ) != floor( vIn.w * 32.0 ) ) continue;
      float weight = w.x * w.y;
      cover += weight;
      if ( weight > best ) { best = weight; rider = hit; }
    }
    rider.a -= travel;
  }
  Cabin c = bLook( -vTint.b, vTint.g, other, p, normalize( vRay ), rNose, vNose + other, 0.75, uNight, rider, detail, cover, vSway, rPixel );
  vec3 up = hemisphereLights[ 0 ].skyColor, down = hemisphereLights[ 0 ].groundColor;
  vec3 light = gIndirect( gW, normalize( gN + vec3( 0.0, 0.3, 0.0 ) ), gS, up, down ) * 0.3 * ( 0.35 + 0.65 * exp( - c.far * 0.35 ) ) + vec3( 1.0, 0.93, 0.8 ) * 1.5 * uNight;
  // Daylight enters from both sides, not just from the dark side we
  // are looking through. Ceiling strips also light the seats by day.
  float tram = tramWindow ? 1.0 : 0.0;
  light += tram * ( ( up + down ) * 0.215 + vec3( 0.52, 0.5, 0.47 ) );
  vec3 seen = c.tone * light * RECIPROCAL_PI + c.glow;
  if ( c.open > 0.0 ) {
    cPlain = length( vViewPosition ) > 40.0;
    seen = mix( seen, cWorld( gW + look * ( c.far + 0.4 ), look, gS ) * 0.45, c.open );
  }
  // Existing street reflection stays on the outside of the glass.
  // A thin green tint, with a line of dirt just above the glazing bead.
  float edge = 1.0 - smoothstep( 0.0, 0.065, abs( p.y - 1.44 ) );
  float soil = edge * textureLod( gGrain, p.zy * vec2( 0.5, 1.5 ), 1.0 ).g;
  vec3 through = mix( vec3( 0.68 ), vec3( 0.68, 0.75, 0.72 ) * ( 1.0 - 0.24 * soil ), tram );
  outgoingLight += seen * through * rPane;
}
#include <opaque_fragment>
`;

export const rideUniforms = { uAtlas: { value: null as THREE.Texture | null }, uAtlasKind: { value: null as THREE.Texture | null } };

const vertex = (code: string, normals: boolean, plate: [number, number], dest: [number, number]): string => {
  const pair = (p: [number, number]) => `vec2( ${p[0].toFixed(6)}, ${p[1].toFixed(6)} )`;
  code = code.replace('#include <common>', `#include <common>\n#define RA_PLATE ${pair(plate)}\n#define RA_DEST ${pair(dest)}\n${normals ? `uniform float uNight;\n${VARYINGS}` : ''}${JOINTS}`);
  if (!normals) return code.replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 none = vec3( 0.0, 1.0, 0.0 ); rJoint( transformed, none ); }');
  return code
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal, rAt = position;\nrJoint( rAt, objectNormal );')
    .replace('#include <begin_vertex>', `vec3 transformed = rAt;\n${COLOURS}`);
};

// The same lamp field and stencil as walkers. Vehicle matrices already
// carry the road grade. Use the ground under each corner for long trams.
const projections = new Map<boolean, THREE.ShaderMaterial>();
export function roadShade(body: THREE.InstancedMesh, articulated: boolean): THREE.InstancedMesh {
  let mat = projections.get(articulated);
  if (!mat) {
    mat = lampShade(articulated ? 'rides' : 'cars',
      (articulated ? JOINTS : 'attribute vec4 iMove; attribute vec4 aAt;') + '\nvec4 bPlace, bBody;',
      `${articulated ? 'rJoint( p, n );' : 'p = aAt.xyz * 1e-4;'}
       bPlace = instanceMatrix * vec4( p.x, 0., p.z, 1. );
       p = ( instanceMatrix * vec4( p, 1. ) ).xyz;
       bBody = vec4( 0., 0., 0., floor( iMove.w * 0.5 ) * 0.01 );`, lifeUniforms);
    projections.set(articulated, mat);
  }
  const shade = new THREE.InstancedMesh(body.geometry, mat, 0);
  shade.name = body.name + ' lamp shade';
  shade.frustumCulled = false;
  shade.instanceMatrix = body.instanceMatrix;
  body.add(shade);
  return shade;
}

export function projectRide(shade: THREE.InstancedMesh, body: THREE.InstancedMesh, shape = body.geometry): void {
  shade.visible = G.gLampOn.value > 0.3 && !lifeView.far;
  shade.count = body.count;
  if (!shade.visible) return;
  // A projected silhouette needs the coarse outline only. Share its
  // buffers but take the pose from this batch, including the horse gait.
  if (shape.getAttribute('iMove')) shade.geometry = shape;
  else if (shade.geometry.index !== shape.index) {
    const g = new THREE.BufferGeometry();
    g.setIndex(shape.index);
    g.setDrawRange(shape.drawRange.start, shape.drawRange.count);
    for (const [key, a] of Object.entries(shape.attributes)) g.setAttribute(key, a);
    for (const key of ['iMove', 'iA', 'iB', 'iC']) {
      const attr = body.geometry.getAttribute(key);
      if (attr) g.setAttribute(key, attr);
    }
    // Share bounds with the source LOD: its CPU corners may already be released after GPU upload.
    g.boundingBox = shape.boundingBox;
    g.boundingSphere = shape.boundingSphere;
    shade.geometry = g;
  }
}

// Screen-space occlusion cannot see the far side of a thin wheel or a
// raised hoof. Integrate a soft footprint about each support on the same
// graded road plane as its instance. Follow the animated toe, including lift.
const contactMaterials = new Map<boolean, THREE.ShaderMaterial>();
export function fiakerContact(body: THREE.InstancedMesh, horse: boolean): THREE.InstancedMesh {
  let material = contactMaterials.get(horse);
  if (!material) {
    material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
      vertexShader: `
        ${JOINTS}
        out vec2 vAt;
        out float vStrength;
        void main() {
          float k = position.y, side = mod( k, 2. ) < 0.5 ? 1. : -1.;
          vec2 at, span;
          vAt = position.xz;
          vStrength = 0.41;
          ${horse ? `
            if ( k < 4. ) {
              vec2 toe = k < 2. ? ${v2(HORSE.fore.toe)} : ${v2(HORSE.hind.toe)}, dummy = vec2( 0. );
              rLeg( toe, dummy, k, 2. );
              at = vec2( side * ( k < 2. ? 0.184 : 0.176 ), toe.x );
              span = vec2( 0.17, 0.21 ) + max( 0., toe.y );
              vStrength *= exp( -12. * max( 0., toe.y ) );
            } else {
              at = vec2( 0., -0.16 ); span = vec2( 0.65, 1.48 ); vStrength = 0.21;
            }` : `
            if ( k < 4. ) {
              float a = k < 2. ? iMove.y : 0.;
              at = vec2( side * 0.66 * cos( a ), ( k < 2. ? 1.85 : 0. ) - side * 0.66 * sin( a ) );
              span = vec2( 0.12, 0.27 );
            } else {
              at = vec2( 0., 0.86 ); span = vec2( 1.14, 1.96 ); vStrength = 0.31;
            }`}
          vStrength *= 1. - floor( iMove.w * 0.5 ) * 0.01;
          vec2 q = at + span * vAt;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( q.x, 0.009, q.y, 1. );
        }`,
      fragmentShader: `
        in vec2 vAt;
        in float vStrength;
        layout(location=0) out vec4 outColor;
        layout(location=1) out vec4 outNormal;
        void main() {
          float w = max( 0., 1. - dot( vAt, vAt ) );
          outColor = vec4( 0.006, 0.005, 0.009, w * w * vStrength );
          outNormal = vec4( 0. );
        }`,
    });
    contactMaterials.set(horse, material);
  }
  const g = new THREE.BufferGeometry(), p: number[] = [], ix: number[] = [];
  for (let k = 0; k < 5; k++) {
    const i = k * 4;
    p.push(-1, k, -1, 1, k, -1, 1, k, 1, -1, k, 1);
    ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  g.setIndex(ix);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('iMove', body.geometry.getAttribute('iMove'));
  const shade = new THREE.InstancedMesh(g, material, 0);
  shade.instanceMatrix = body.instanceMatrix;
  shade.name = body.name + ' contact';
  shade.frustumCulled = false;
  body.add(shade);
  return shade;
}

let material: THREE.MeshStandardMaterial | null = null;
let depth: THREE.MeshDepthMaterial | null = null;

export function materials(): [THREE.MeshStandardMaterial, THREE.MeshDepthMaterial] {
  if (material && depth) return [material, depth];
  const { color, kind, plate, dest, detail } = rideAtlas();
  rideUniforms.uAtlas.value = color;
  rideUniforms.uAtlasKind.value = kind;
  material = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  mark(material, 'G_CLEAN', 'G_NO_SNOW', 'G_SHARP');
  // the underbody alone is so close to the road that the bias of the shadow lets stripes of sun through
  material.shadowSide = THREE.DoubleSide;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, lifeUniforms, rideUniforms, riders, { uLivery: { value: detail }, uRideSize: { value: rideSize }, gWalls: G.gWalls });
    shader.vertexShader = vertex(shader.vertexShader, true, plate, dest);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform sampler2D uAtlas, uAtlasKind, gWalls;\nuniform float uNight;\n${FLEET}\n${LIVERY}\n${VARYINGS}`)
      .replace('#include <color_fragment>', SURFACE)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rRough;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += rGlow;')
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${WORLD}\n${CABIN}`)
      .replace('#include <lights_fragment_maps>', `cPlain = length( vViewPosition ) > 60.0;\n${MAPS}\n// both faces of a pane mirror\nradiance *= 1.0 + rPane;`)
      .replace('#include <opaque_fragment>', THROUGH);
  };
  material.customProgramCacheKey = () => 'tiny-wien-ride';
  depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = lifeUniforms.uTime;
    shader.vertexShader = vertex(shader.vertexShader, false, plate, dest);
  };
  depth.customProgramCacheKey = () => 'tiny-wien-ride-depth';
  return [material, depth];
}

/** from this zoom on every bolt is drawn */
const NEAR_ZOOM = 8;
export interface Eye { x: number; z: number }
/** zoom of the view, for the choice of shapes, where somebody stands in the street, and where one sees into cars */
export const rideView = { zoom: 1, eye: null as Eye | null, near: { x: 0, z: 0, r: 0 } };

/** 0 close, 1 across a square, 2 from high above; built when first wanted */
export type Shapes = ((lod: number) => THREE.BufferGeometry) & { lamps?: Lamp[] };
export function shapes(build: (lod: number) => THREE.BufferGeometry, lamps?: Lamp[]): Shapes {
  const done: THREE.BufferGeometry[] = [];
  return Object.assign((lod: number) => (done[lod] ??= build(lod)), { lamps });
}
/** shapes in use that will be wanted closer up */
const later: Array<Set<Shapes>> = [new Set(), new Set()];
/** builds one of them */
export function buildAhead(): void {
  for (const lod of [1, 0]) for (const s of later[lod]) {
    later[lod].delete(s);
    s(lod);
    return;
  }
}

/** Where many vehicles of a kind are, what they look like and how they move. */
export abstract class Fleet {
  abstract readonly mesh: THREE.Object3D;
  protected readonly m: Float32Array;
  protected readonly looks: Float32Array[];
  protected readonly moves: Float32Array;
  private readonly free: number[] = [];
  protected count = 0;

  /** `floor`: height of the paving, relief left out; without it that is the `y` of each pose. `axles`: their z, between which it lies on the slope */
  constructor(readonly capacity: number, protected readonly size: number, private readonly axles: [number, number], private readonly floor?: (x: number, z: number) => number) {
    this.m = new Float32Array(capacity * 16);
    this.looks = [0, 1, 2].map(() => new Float32Array(capacity * 4).fill(1));
    this.moves = new Float32Array(capacity * 4);
  }

  abstract commit(zoom?: number, inside?: Area, eye?: Eye | null): void;

  take(): number {
    const i = this.free.pop() ?? (this.count < this.capacity ? this.count++ : -1);
    if (i >= 0) this.hide(i);
    return i;
  }

  drop(i: number): void {
    this.hide(i);
    this.free.push(i);
  }

  hide(i: number): void {
    this.m[i * 16 + 15] = 0;
  }

  /** instance colours, and a number that shifts plates (second) or destinations (third) */
  dress(i: number, colors: THREE.ColorRepresentation[], plate = 0, dest = 0): void {
    colors.forEach((c, k) => tint.set(c).toArray(this.looks[k], i * 4));
    this.looks[0][i * 4 + 3] = (i * 0.618 + this.size * 7.3) % 1;
    this.looks[1][i * 4 + 3] = plate;
    this.looks[2][i * 4 + 3] = dest;
  }

  pose(i: number, x: number, y: number, z: number, yaw: number, s = 1, slope = true, tilt = 0): void {
    const o = i * 16, { m, floor, axles: [f, b] } = this;
    const c = Math.cos(yaw), n = Math.sin(yaw);
    m[o] = c * s; m[o + 1] = 0; m[o + 2] = -n * s; m[o + 3] = 0;
    m[o + 4] = 0; m[o + 5] = s; m[o + 6] = 0; m[o + 7] = 0;
    m[o + 8] = n * s; m[o + 9] = 0; m[o + 10] = c * s; m[o + 11] = 0;
    m[o + 12] = x; m[o + 14] = z; m[o + 15] = 1;
    if (!slope) {
      m[o + 13] = y;
      m[o + 9] = tilt;
      return;
    }
    const rise = (at: number) => {
      const px = x + n * at, pz = z + c * at;
      return standingLift(px, y, pz) + (floor ? floor(px, pz) : y);
    };
    const front = rise(f), back = rise(b);
    m[o + 9] = (front - back) / (f - b);
    m[o + 1] = (standingLift(x + c * 0.8, y, z - n * 0.8) - standingLift(x - c * 0.8, y, z + n * 0.8)) / 1.6;
    m[o + 13] = back - b * m[o + 9];
  }

  /** a point of vehicle `i` in the world */
  toWorld(i: number, x: number, y: number, z: number, out: Float32Array, at: number): void {
    const { m } = this, o = i * 16;
    for (let k = 0; k < 3; k++) out[at + k] = m[o + k] * x + m[o + 4 + k] * y + m[o + 8 + k] * z + m[o + 12 + k];
  }

  /** The B paint colour is unused on trams. Keep the same fleet
   * number on every section, including the other cab. */
  fleet(i: number, number: number, door: number): void {
    this.looks[1][i * 4] = -number;
    this.looks[1][i * 4 + 1] = door;
  }

  /** A tram has neither a registration plate nor a steering axle.
   * Use their two existing instance channels for the hand loops. */
  sway(i: number, along: number, across: number): void {
    this.looks[1][i * 4 + 3] = along;
    this.moves[i * 4 + 1] = across;
  }

  /** what the joints follow, see `iMove`; `hidden` 0..1 dissolves it */
  move(i: number, a: number, b: number, c: number, d: number, hidden = 0): void {
    const o = i * 4, g = this.moves;
    g[o] = a;
    g[o + 1] = b;
    g[o + 2] = c;
    g[o + 3] = d + 2 * Math.round(hidden * 100);
  }
}

/** All vehicles, horses or carriage parts of one shape. */
export class RideMesh extends Fleet {
  readonly mesh: THREE.InstancedMesh;
  private readonly shapes: THREE.BufferGeometry[] = [];
  private readonly attrs: THREE.InstancedBufferAttribute[];
  private readonly contact?: THREE.InstancedMesh;
  private readonly shade?: THREE.InstancedMesh;
  private readonly glow: THREE.InstancedMesh | null = null;

  constructor(private readonly source: Shapes, capacity: number, name: string, floor?: (x: number, z: number) => number, axles?: [number, number]) {
    const box = source(2).boundingBox!, reach = Math.min(Math.abs(box.max.z), Math.abs(box.min.z)) * 0.65;
    super(capacity, box.min.distanceTo(box.max), axles ?? [reach, -reach], floor);
    const attribute = (size: number) => new THREE.InstancedBufferAttribute(new Float32Array(capacity * size), size).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
    this.attrs = [0, 1, 2, 3].map(() => attribute(4));
    for (const l of later) l.add(source);
    const [mat, deep] = materials();
    this.mesh = new THREE.InstancedMesh(this.shape(2), mat, capacity);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.name = name;
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.customDepthMaterial = deep;
    this.mesh.count = 0;
    if (name === 'coaches') this.contact = fiakerContact(this.mesh, false);
    if (name !== 'helmets' && !name.includes('parked')) this.shade = roadShade(this.mesh, true);
    if (!source.lamps) return;
    const g = glowOf(source.lamps), z = source.lamps.find((l) => !l.tail)?.at[2] ?? 0;
    g.setAttribute('iLook', this.attrs[0]);
    g.setAttribute('iMove', this.attrs[3]);
    this.glow = new THREE.InstancedMesh(g, carMaterials({ wheel: new THREE.Vector4(z - 0.9, 0, 0.3, 0.8), drives: 1 }, true).clear, capacity);
    this.glow.instanceMatrix = this.mesh.instanceMatrix;
    this.glow.name = `${name}-glow`;
    this.glow.frustumCulled = false;
    this.glow.renderOrder = 3;
    this.mesh.add(this.glow);
  }

  private shape(lod: number): THREE.BufferGeometry {
    if (this.shapes[lod]) return this.shapes[lod];
    const g = this.source(lod), s = new THREE.BufferGeometry();
    s.setIndex(g.index);
    for (const [n, a] of Object.entries(g.attributes)) s.setAttribute(n, a);
    ['iA', 'iB', 'iC', 'iMove'].forEach((n, i) => s.setAttribute(n, this.attrs[i]));
    s.boundingSphere = g.boundingSphere;
    s.boundingBox = g.boundingBox;
    return (this.shapes[lod] = s);
  }

  /** Hands what is in view to the graphics card. */
  commit(zoom = rideView.zoom, inside: Area = lifeView.inside): void {
    const { m, mesh, attrs, looks, moves, size, count } = this;
    mesh.geometry = this.shape(zoom < FAR_ZOOM ? 2 : zoom < NEAR_ZOOM ? 1 : 0);
    const to = mesh.instanceMatrix.array as Float32Array;
    const into = attrs.map((a) => a.array as Float32Array);
    let n = 0;
    for (let i = 0; i < count; i++) {
      const o = i * 16;
      if (m[o + 15] === 0 || !inside(m[o + 12], m[o + 14], size)) continue;
      const at = n * 16;
      for (let k = 0; k < 16; k++) to[at + k] = m[o + k];
      for (let k = 0, f = i * 4, t = n * 4; k < 4; k++) {
        into[0][t + k] = looks[0][f + k];
        into[1][t + k] = looks[1][f + k];
        into[2][t + k] = looks[2][f + k];
        into[3][t + k] = moves[f + k];
      }
      n++;
    }
    mesh.count = n;
    if (this.contact) this.contact.count = n;
    if (this.shade) projectRide(this.shade, mesh, this.shape(2));
    if (this.glow) {
      this.glow.count = n;
      this.glow.visible = lifeUniforms.uNight.value > 0.02;
    }
    mesh.visible = n > 0;
    if (!n) return;
    for (const a of [mesh.instanceMatrix, ...attrs]) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, n * a.itemSize);
      a.needsUpdate = true;
    }
  }
}

const tint = new THREE.Color();

import * as THREE from 'three';
import { G, mark } from '../../render/shading';
import { lifeUniforms, RIDER } from './kit';
import { plates } from './plates';

/**
 * How cars look: lacquer under a clear coat, panes one can see through, lamps behind their covers, tyres, dirt. Colour, roughness and metal lie in the
 * corners (scripts/vehicles/bake.py), so the only picture of its own is that of the number plates. What shiny parts mirror is looked up along a ray over
 * the height map of the city: true skylines and the colours of the houses, with windows drawn in.
 */

/** what a corner is made of, and what turns it; as in scripts/vehicles/bake.py */
export const KIND = { OWN: 0, PAINT: 1, GLASS: 2, COVER: 3, HEAD: 4, TAIL: 5, BLINK: 6, PLATE: 7, TYRE: 8, MIRROR: 9, SHADE: 10, SIGN: 12, BEAM: 13, HALO: 14 } as const;

const JOINTS = /* glsl */ `
/** joint + 256 * kind in the last */
attribute vec4 aAt;
attribute vec4 iLook;
/** metres rolled, steering, doors + 2 * indicators, brake + 2 * hidden */
attribute vec4 iMove;
/** z of the axles, radius of the wheels, their distance from the middle */
uniform vec4 uWheel;
uniform float uDrives, uNight;
vec2 cTurn( vec2 p, float a ) { float c = cos( a ), s = sin( a ); return vec2( p.x * c - p.y * s, p.x * s + p.y * c ); }
void cJoint( inout vec3 p, inout vec3 n, float j ) {
  if ( j < 0.5 ) return;
  vec3 at = vec3( uWheel.w > 0.2 ? sign( p.x ) * uWheel.w : 0.0, uWheel.z, j < 1.5 ? uWheel.y : uWheel.x );
  if ( j > 3.5 ) {
    // pedals
    vec2 c = vec2( ${RIDER.crank.map((v) => v.toFixed(4)).join(', ')} );
    float a = iMove.x * ${((Math.PI * 2) / RIDER.turn).toFixed(5)};
    p.zy = cTurn( p.zy - c, - a ) + c;
    n.zy = cTurn( n.zy, - a );
    return;
  }
  // forks of two-wheelers lean back
  float lean = uWheel.w < 0.2 ? 0.4 * ( p.y - uWheel.z ) : 0.0;
  p -= at;
  if ( j < 2.5 ) {
    float a = mod( iMove.x / uWheel.z, 6.2831853 );
    p.yz = cTurn( p.yz, a );
    n.yz = cTurn( n.yz, a );
  }
  if ( j > 1.5 ) {
    p.z += lean;
    p.zx = cTurn( p.zx, iMove.y );
    n.zx = cTurn( n.zx, iMove.y );
    p.z -= lean;
  }
  p += at;
}
`;

const VARYINGS = /* glsl */ `
varying vec4 vTone;
varying vec4 vFin;
flat varying float vKind;
/** place on the car, before anything turns */
varying vec3 vAt;
varying vec3 vPaint;
/** a number of its own, blinking on this side, brake, hidden */
varying vec4 vState;
`;

const VERTEX = /* glsl */ `
attribute vec2 aNor;
attribute vec4 aTone;
attribute vec4 aFin;
uniform float uTime;
${VARYINGS}`;

const PLACE = /* glsl */ `
float cCode = aAt.w < 0.0 ? aAt.w + 65536.0 : aAt.w;
float cKind = floor( cCode / 256.0 ), cJ = cCode - 256.0 * cKind;
vec3 cAt = aAt.xyz * 1e-4;
// what lies on the road reaches further than the numbers do; there only where lamps burn
bool cGlow = cKind > 13.5;
if ( cKind > 12.5 && ! cGlow ) cAt = uDrives * uNight > 0.02 ? cAt * vec3( 7.0, 1.0, 7.0 ) : vec3( 0.0 );
`;

const FRAGMENT = /* glsl */ `
uniform sampler2D uPlates, gTop, gWalls;
uniform float uNight, uDrives;
uniform vec4 uWheel;
${VARYINGS}
/** share of the light that dirt and hollows leave to mirror images */
float cClear = 1.0;
/** light that reaches into hollows */
float cShut = 1.0;
int cKind = 0;
`;

/** Colour and finish of the surface; runs once its normal is known. */
const SURFACE = /* glsl */ `
{
  cKind = int( vKind + 0.5 );
  // a shut line thinner than a pixel is a soft line, not a row of black dots
  float thin = smoothstep( 0.12, 0.45, fwidth( vTone.a ) );
  cShut = cKind == 1 ? mix( vTone.a, max( vTone.a, 0.42 ), thin ) : vTone.a;
  if ( vState.w > 0.0 && fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) < vState.w ) discard;
  vec3 base = vTone.rgb, eye = normalize( vViewPosition ), lie = normalize( normal * mat3( viewMatrix ) );
  float rough = vFin.x, metal = vFin.y, seed = vState.x, pixel = length( fwidth( vAt ) );
  float facing = abs( dot( normal, eye ) );
  vec3 glow = vec3( 0.0 );
  // some were washed yesterday, others never
  float care = fract( seed * 3.71 ), dirty = 0.08 + 0.92 * care * care * care;
  vec4 spot = texture( gGrain, vec2( vAt.z * 0.53 + vAt.x * 0.41, vAt.y * 0.61 + vAt.x * 0.23 ) + seed * 7.0 );
  vec4 fine = texture( gGrain, vec2( vAt.z + vAt.x * 0.7, vAt.y + vAt.x * 0.6 ) * 2.9 + seed * 3.0 );
#ifndef CAR_GLASS
  if ( cKind == 1 ) {
    base = vPaint;
    float pale = min( base.r, min( base.g, base.b ) );
    // two of three have flakes in the paint: bright where they face the eye, dark at the edges
    float flakes = step( 0.36, fract( seed * 7.31 ) ) * ( 1.0 - smoothstep( 0.6, 0.72, pale ) );
    base *= mix( 1.0, mix( 0.5, 1.28, pow( facing, 1.4 ) ), flakes );
    vec3 cell = floor( vAt * 700.0 );
    float grain = fract( sin( dot( cell, vec3( 12.9898, 78.233, 37.719 ) ) + dot( floor( eye * 60.0 ), vec3( 3.1, 5.7, 9.2 ) ) ) * 43758.5453 );
    base *= 1.0 + flakes * ( 0.45 * grain * grain - 0.15 ) * ( 1.0 - smoothstep( 0.0012, 0.005, pixel ) );
    rough = 0.045;
  } else if ( cKind == 7 ) {
    vec2 of = vec2( mod( vState.x * 997.0, 4.0 ), mod( floor( vState.x * 997.0 / 4.0 ), 8.0 ) );
    base = texture( uPlates, ( vec2( 0.0, 8.0 ) + vec2( floor( of.x ), - floor( of.y ) ) + clamp( vFin.zw, 0.01, 0.99 ) ) / vec2( 4.0, 9.0 ) ).rgb;
    rough = 0.38;
  } else if ( cKind == 8 ) {
    float front = step( abs( vAt.z - uWheel.x ), abs( vAt.z - uWheel.y ) );
    vec2 q = vAt.yz - vec2( uWheel.z, mix( uWheel.y, uWheel.x, front ) );
    float r = length( q ) / uWheel.z, a = atan( q.y, q.x );
    float close = 1.0 - smoothstep( 0.0015, 0.007, pixel );
    float tread = smoothstep( 0.955, 0.975, r );
    // sidewall: ribs where it bulges and a band of raised letters
    float rib = smoothstep( 0.3, 0.0, abs( fract( r * 46.0 ) - 0.5 ) ) * step( 0.9, r ) + step( 0.45, fract( a * 23.0 + 0.3 * sin( a * 57.0 ) ) ) * step( 0.55, fract( a * 1.27 ) ) * smoothstep( 0.012, 0.004, abs( r - 0.835 ) );
    float across = abs( abs( vAt.x ) - uWheel.w ), groove = max( smoothstep( 0.0045, 0.002, abs( across - 0.022 ) ), smoothstep( 0.0045, 0.002, abs( across - 0.062 ) ) );
    groove = max( groove, 0.8 * smoothstep( 0.3, 0.12, abs( fract( a * 11.5 + across * 14.0 ) - 0.5 ) * 2.0 ) * step( 0.028, across ) );
    base = vec3( 0.017 ) * ( 1.0 + close * ( 0.9 * rib * ( 1.0 - tread ) ) ) * ( 1.0 - 0.75 * close * groove * tread );
    base = mix( base, vec3( 0.13, 0.12, 0.105 ), ( 0.1 + 0.32 * dirty ) * ( 0.35 + 0.9 * spot.r ) * mix( 1.0, 0.7, tread ) );
    rough = 0.72;
    metal = 0.0;
  } else if ( cKind == 2 ) {
    // from afar no pane is seen through
    base = vec3( 0.014, 0.016, 0.017 );
    rough = 0.03;
  } else if ( cKind == 9 ) {
    base = vec3( 0.78 );
    rough = 0.0;
    metal = 1.0;
  } else if ( cKind == 4 ) {
    float on = max( uNight, 0.35 ) * uDrives;
    glow = vec3( 1.0, 0.97, 0.9 ) * 7.0 * on;
  } else if ( cKind == 5 ) glow = vec3( 1.0, 0.035, 0.02 ) * ( 1.5 * uNight * uDrives + 5.0 * vState.z * uDrives );
  else if ( cKind == 6 ) glow = vec3( 1.0, 0.32, 0.02 ) * 6.0 * vState.y;
  else if ( cKind == 12 ) {
    base = texture( uPlates, clamp( vFin.zw, 0.02, 0.98 ) / vec2( 4.0, 9.0 ) ).rgb;
    rough = 0.3;
    glow = base * base * ( 0.25 + 1.6 * uNight ) * uDrives;
  }
  if ( cKind != 8 && cKind != 7 ) {
    // spray from the road along the sills and round the wheels, dust on what faces up
    float splash = smoothstep( 0.85, 0.1, vAt.y + 0.7 * ( spot.r - 0.5 ) + 0.35 * ( fine.r - 0.5 ) );
    float film = dirty * ( 0.62 * splash * splash + 0.09 * ( 0.4 + spot.g ) + 0.16 * smoothstep( 0.5, 1.0, lie.y ) * spot.r );
    film *= cKind == 0 && vTone.a < 0.25 ? 0.4 : 1.0;
    film = clamp( film, 0.0, 0.85 );
    base = mix( base, vec3( 0.2, 0.183, 0.155 ), film * ( 1.0 - 0.6 * gWet ) );
    rough = mix( rough, 0.75, min( 1.0, film * 1.5 ) );
    metal *= 1.0 - film;
    cClear = 1.0 - min( 0.9, film * 1.3 );
  }
#else
  base = vec3( 0.0 );
  if ( cKind >= 10 ) cClear = 0.0;
  rough = 0.02;
  metal = 0.0;
#endif
  if ( gWet > 0.0 && ( cKind == 1 || cKind == 2 || cKind == 3 ) ) {
    // drops: a round lens in every other cell, two sizes, and runs down the sides
    vec3 bend = vec3( 0.0 );
    vec2 flat_ = abs( lie.y ) > 0.6 ? vAt.xz : abs( vNormal.z ) > 2.0 ? vAt.xy : vec2( vAt.z + vAt.x * 0.6, vAt.y );
    for ( int k = 0; k < 2; k ++ ) {
      vec2 p = flat_ * ( k == 0 ? 70.0 : 150.0 ) + float( k ) * 3.7;
      vec2 c = floor( p ), f = fract( p ) - 0.5 - 0.5 * ( vec2( gHash( c + seed ), gHash( c + 19.0 ) ) - 0.5 );
      float size = 0.36 * gHash( c + 41.0 ), d = length( f );
      if ( gHash( c + 5.0 ) < 0.62 * gWet && d < size ) bend += vec3( f.x, 0.0, f.y ) / size;
    }
    float close = 1.0 - smoothstep( 0.003, 0.01, pixel );
    normal = normalize( normal + mat3( viewMatrix ) * ( abs( lie.y ) > 0.6 ? bend : vec3( bend.x, bend.z, bend.x ) ) * 0.55 * close );
  }
  if ( gSnow > 0.0 ) {
    float lies = smoothstep( 0.35, 0.8, lie.y + 0.35 * ( spot.r - 0.5 ) ) * smoothstep( 0.35, 0.6, vAt.y ) * ( 1.0 - uDrives * 0.75 ) * smoothstep( 1.0 - gSnow, 1.2 - gSnow, 0.55 + 0.5 * spot.g );
    base = mix( base, vec3( 0.86, 0.9, 0.97 ), lies );
    rough = mix( rough, 0.9, lies );
    metal *= 1.0 - lies;
    cClear *= 1.0 - lies;
#ifdef CAR_GLASS
    diffuseColor.a = lies;
#endif
  }
  diffuseColor.rgb = base;
  roughnessFactor = rough;
  metalnessFactor = metal;
  totalEmissiveRadiance = glow;
}
`;

/** What lies in a direction: sky with its clouds, the houses along the street, the road. */
export const WORLD = /* glsl */ `
/** set for what is far off: a street of plain walls will do */
bool cPlain = false;
float cTop( vec2 p ) {
  vec2 u = ( p - gBox.xy ) / gBox.zw;
  return textureLod( gTop, vec2( u.x, 1.0 - u.y ), 0.0 ).r;
}
vec3 cSky( vec3 r ) {
  float y = max( r.y, 0.0 );
  vec3 sky = mix( gHorizon, gZenith, pow( y, 0.55 ) );
  vec2 p = r.xz / ( y + 0.18 ) * 1.4 + gTime * 0.004;
  float puff = smoothstep( 0.5, 0.78, gNoise( p ) * 0.6 + gNoise( p * 2.3 + 5.0 ) * 0.28 + gNoise( p * 5.1 ) * 0.12 );
  return mix( sky, gHorizon * 1.12, puff * min( 1.0, gClouds * 1.9 ) * smoothstep( 0.0, 0.2, y ) ) * gSkyPower;
}
vec3 cWorld( vec3 w, vec3 r, vec4 open ) {
  if ( gOn <= 0.0 ) return gSkyImage( r, 0.0 );
  vec3 sky = cSky( r ), up = hemisphereLights[ 0 ].skyColor, down = hemisphereLights[ 0 ].groundColor;
  float street = gStreet( w.xz );
  vec3 road = gIndirect( w, vec3( 0.0, - 1.0, 0.0 ), open, up, down ) * RECIPROCAL_PI;
  // the car itself keeps the light from the road beside it
  road *= mix( 0.45, 1.0, smoothstep( 0.0, 2.2, ( w.y - street ) / max( 0.02, - r.y ) * length( r.xz ) ) );
  if ( cPlain ) {
  float rim = clamp( 1.15 - 2.2 * open.w, 0.05, 0.8 );
  vec3 wall = gIndirect( w, normalize( vec3( r.x, 0.0, r.z ) + 1e-4 ), open, up, down ) * RECIPROCAL_PI * 0.55;
  return mix( road, mix( wall, sky, smoothstep( rim - 0.12, rim + 0.12, r.y ) ), smoothstep( - 0.1, 0.02, r.y ) );
  }
  float t = 0.7, last = 0.0;
  bool hit = false;
  if ( r.y > - 0.4 ) for ( int k = 0; k < 17; k ++ ) {
    vec3 p = w + r * t;
    float h = cTop( p.xz );
    if ( p.y < h && h > street + 2.2 ) { hit = true; break; }
    if ( r.y < 0.0 && p.y < street ) break;
    last = t;
    t *= 1.36;
  }
  if ( ! hit ) return mix( road, sky, smoothstep( - 0.03, 0.03, r.y ) );
  for ( int k = 0; k < 5; k ++ ) {
    float m = 0.5 * ( last + t );
    vec3 p = w + r * m;
    if ( p.y < cTop( p.xz ) ) t = m; else last = m;
  }
  vec3 q = w + r * t;
  if ( q.y < street ) return road;
  vec2 g = vec2( cTop( q.xz + vec2( 1.6, 0.0 ) ) - cTop( q.xz - vec2( 1.6, 0.0 ) ), cTop( q.xz + vec2( 0.0, 1.6 ) ) - cTop( q.xz - vec2( 0.0, 1.6 ) ) );
  vec3 n = vec3( - g.x, 0.0, - g.y );
  n = dot( n, n ) > 0.1 && dot( n, r ) < 0.0 ? normalize( n ) : - normalize( vec3( r.x, 1e-3, r.z ) );
  vec3 wall = texture( gWalls, ( q.xz - n.xz * 0.8 - gBox.xy ) / gBox.zw ).rgb;
  float high = q.y - street, top = cTop( q.xz - n.xz * 1.5 ) - street;
  // storeys and axes of windows, softer with the distance
  float along = abs( n.x ) > abs( n.z ) ? q.z : q.x, soft = clamp( t * 0.008, 0.03, 0.3 );
  vec2 cell = vec2( along / 2.7, ( high - 0.9 ) / 3.9 ), f = abs( fract( cell ) - vec2( 0.5, 0.45 ) );
  float pane = smoothstep( 0.21 + soft, 0.21 - soft, f.x ) * smoothstep( 0.3 + soft, 0.3 - soft, f.y ) * step( high, top - 1.2 ) * ( 1.0 - smoothstep( 60.0, 120.0, t ) );
  float ledge = smoothstep( 0.1 + soft, 0.02, abs( fract( cell.y + 0.02 ) - 0.5 ) - 0.4 );
  float roof = smoothstep( top - 1.0, top - 0.2, high ) * step( 6.0, top );
  vec4 there = gOpenSky( q + n * 2.0 );
  vec3 light = gIndirect( q + n * 1.2, n, there, up, down );
#if NUM_DIR_LIGHTS > 0
  vec3 sun = directionalLights[ 0 ].direction * mat3( viewMatrix );
  float on = max( 0.0, dot( n, sun ) );
  if ( on > 0.0 ) {
    float s = 2.0;
    for ( int k = 0; k < 6; k ++ ) {
      vec3 p = q + n * 1.4 + sun * s;
      on *= smoothstep( -0.5, 1.5, p.y - cTop( p.xz ) );
      s *= 1.75;
    }
    light += on * directionalLights[ 0 ].color;
  }
#endif
  vec3 c = wall * light * RECIPROCAL_PI * ( 1.0 - 0.18 * ledge );
  c = mix( c, light * RECIPROCAL_PI * vec3( 0.2, 0.17, 0.15 ), roof );
  float lit = step( 0.62, gHash( floor( cell ) + 3.0 ) );
  c = mix( c, 0.22 * gHorizon * gSkyPower * there.w + 0.1 * light * RECIPROCAL_PI + vec3( 1.0, 0.72, 0.4 ) * 0.9 * uNight * lit, pane * ( 1.0 - roof ) );
  // shops, and what stands along the walls
  float shop = smoothstep( 0.45 + soft * 0.3, 0.4 - soft * 0.3, abs( fract( cell.x * 0.5 ) - 0.5 ) ) * smoothstep( 0.3, 0.7, high ) * smoothstep( 3.1, 2.7, high ) * step( 0.45, gHash( floor( cell.xx * 0.5 ) ) );
  c = mix( c, c * 0.6 + vec3( 1.0, 0.8, 0.55 ) * uNight * shop * 0.3, smoothstep( 3.4, 2.8, high ) );
  return c;
}
`;

export const MAPS = /* glsl */ `
#if defined( RE_IndirectSpecular )
{
  vec3 cR = reflect( - geometryViewDir, geometryNormal ) * mat3( viewMatrix );
#ifdef CAR_FAR
  cPlain = true;
  radiance += material.roughness > 0.4 ? gSkyImage( cR, material.roughness ) * mix( 0.2, 1.0, gSeen( gS, cR ) ) : cWorld( gW, cR, gS );
#else
  vec3 dull = gSkyImage( cR, material.roughness ) * mix( 0.2, 1.0, gSeen( gS, cR ) );
  float k = smoothstep( 0.45, 0.2, material.roughness );
  radiance += k > 0.0 ? mix( dull, cWorld( gW, cR, gS ), k ) : dull;
#endif
}
#endif
`;

const OCCLUSION = /* glsl */ `
{
  float shut = cShut;
  reflectedLight.indirectDiffuse *= shut;
  float mirrors = smoothstep( 0.05, 0.55, shut ) * cClear;
  reflectedLight.indirectSpecular *= mirrors;
  reflectedLight.directSpecular *= cClear;
}
`;

const CLEAR_OUT = /* glsl */ `
#ifdef CAR_GLASS
{
  float faced = clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 ), f = 0.04 + 0.96 * pow( 1.0 - faced, 5.0 );
  // both faces of the pane mirror
  vec3 shine = ( reflectedLight.directSpecular + reflectedLight.indirectSpecular ) * 1.75;
  // clear in front, some have dark panes behind the driver
  float back = smoothstep( 0.0, 0.15, uWheel.x - 1.7 - vAt.z ) * step( 0.55, fract( vState.x * 5.13 ) );
  float through = cKind == 3 ? 0.96 : mix( 0.7, 0.2, back );
  through *= pow( max( 0.05, faced ), 0.12 ) * ( 1.0 - 1.6 * f * ( 1.0 - f * 0.4 ) );
  // the next fineness has dark panes: they are dark by the time it comes
  if ( ! isOrthographic ) through *= 1.0 - 0.9 * smoothstep( 16.0, 33.0, length( vViewPosition ) );
  float veil = ( 1.0 - cClear ) * 0.0 + diffuseColor.a * gSnow;
  float a = clamp( 1.0 - through, 0.03, 1.0 );
  vec3 dust = ( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse );
  outgoingLight = shine / a;
  diffuseColor.a = a;
  if ( veil > 0.01 ) {
    outgoingLight = mix( outgoingLight, dust, veil );
    diffuseColor.a = mix( a, 1.0, veil );
  }
  if ( cKind == 10 ) {
    outgoingLight = vec3( 0.0 );
    diffuseColor.a = vTone.a * 0.9;
  }
  if ( cKind > 13 ) {
    float r = length( vAt.xy ), on = cKind == 14 ? uNight : 0.6 * uNight + 1.2 * vState.z;
    float ray = 0.35 * exp( - 9.0 * abs( vAt.x * 0.8 + vAt.y * 0.6 ) ) + 0.35 * exp( - 9.0 * abs( vAt.x * 0.6 - vAt.y * 0.8 ) );
    float halo = ( 0.5 * exp( - r * 9.0 ) + 0.09 * exp( - r * 3.2 ) * ( 1.0 + ray ) ) * smoothstep( 1.0, 0.6, r ) * vTone.a;
    outgoingLight = ( cKind == 14 ? vec3( 1.0, 0.95, 0.86 ) * 1.6 : vec3( 1.0, 0.05, 0.03 ) * 0.8 ) * halo * on * 33.0;
    diffuseColor.a = 0.03;
  }
  if ( cKind == 13 ) {
    // two cones on the road, cut off above and fading where they meet it at a grazing angle
    vec2 q = vAt.xz;
    float far = q.y - uWheel.x - 0.7, pool = 0.0;
    for ( int k = -1; k < 2; k += 2 ) {
      float off = ( q.x - float( k ) * 0.62 ) / ( 0.45 + 0.2 * max( 0.0, far ) );
      pool += exp( - off * off * 1.4 );
    }
    pool *= smoothstep( 0.6, 2.6, far ) * smoothstep( 21.0, 5.0, far ) / ( 1.0 + far * far * 0.012 );
    outgoingLight = vec3( 1.0, 0.94, 0.82 ) * ( 0.7 + 0.6 * texture( gGrain, gW.xz * 0.7 ).r ) * pool * uNight * 1.6;
    diffuseColor.a = 0.03;
  }
}
#endif
`;

const swap = (code: string, from: string, to: string): string => {
  if (!code.includes(from)) throw new Error(`three's shader has no ${from}`);
  return code.replace(from, to);
};

function vertex(code: string, lit: boolean): string {
  code = swap(code, '#include <common>', `#include <common>\n${JOINTS}${lit ? VERTEX : ''}`);
  if (!lit) return swap(code, '#include <begin_vertex>', `${PLACE}vec3 transformed = cAt, cNone = vec3( 0.0, 1.0, 0.0 );\ncJoint( transformed, cNone, cJ );`);
  code = swap(code, '#include <beginnormal_vertex>', `${PLACE}
vec3 objectNormal = vec3( aNor, 1.0 - abs( aNor.x ) - abs( aNor.y ) );
objectNormal.xy -= ( step( 0.0, objectNormal.xy ) * 2.0 - 1.0 ) * max( - objectNormal.z, 0.0 );
objectNormal = normalize( objectNormal );
vec3 cTurned = cAt;
cJoint( cTurned, objectNormal, cJ );`);
  code = swap(code, '#include <project_vertex>', `#include <project_vertex>
if ( cGlow ) {
  // how much of the lamp shines this way; it grows with the distance, as it does for the eye
  vec3 cOut = normalize( ( modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, cKind < 14.5 ? 1.0 : - 1.0, 0.0 ) ).xyz );
  float cAway = length( mvPosition.xyz ), cSeen = max( 0.0, dot( cOut, - mvPosition.xyz / cAway ) );
  vTone.a = cSeen * cSeen * uDrives;
  float cWide = ( cKind < 14.5 ? 0.42 : 0.24 ) * ( 0.7 + 0.02 * min( cAway, 90.0 ) );
  mvPosition.xyz *= 1.0 - 0.25 / cAway;
  mvPosition.xy += aNor * ( cSeen * uDrives * ( uNight + mod( iMove.w, 2.0 ) * step( 14.5, cKind ) ) > 0.02 ? cWide : 0.0 );
  gl_Position = projectionMatrix * mvPosition;
}`);
  return swap(code, '#include <begin_vertex>', `vec3 transformed = cTurned;
{
  vKind = cKind;
  vAt = cAt;
  vTone = vec4( pow( aTone.rgb, vec3( 2.2 ) ), aTone.a );
  vFin = aFin;
  vPaint = iLook.rgb;
  float blink = floor( iMove.z * 0.5 ), beat = step( 0.5, fract( uTime * 1.5 ) );
  if ( cGlow ) vAt = vec3( aNor, 0.0 );
  vState = vec4( iLook.a, ( cAt.x > 0.0 ? mod( blink, 2.0 ) : floor( blink * 0.5 ) ) * beat, step( 0.5, mod( iMove.w, 2.0 ) ), floor( iMove.w * 0.5 ) * 0.01 );
}`);
}

function fragment(code: string): string {
  code = swap(code, '#include <common>', `#include <common>\n${FRAGMENT}`);
  code = swap(code, '#include <normal_fragment_maps>', SURFACE);
  code = swap(code, '#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${WORLD}`);
  code = swap(code, '#include <lights_fragment_maps>', MAPS);
  code = swap(code, '#include <aomap_fragment>', OCCLUSION);
  return swap(code, '#include <opaque_fragment>', `${CLEAR_OUT}\n#include <opaque_fragment>`);
}

/** aside, up, ahead, on both sides; `tail`: a red one behind */
export interface Lamp { at: [number, number, number]; tail?: boolean }
/** Halos round lamps and their light on the road, for what is not made of car corners. */
export function glowOf(lamps: Lamp[]): THREE.BufferGeometry {
  const at: number[] = [], nor: number[] = [], index: number[] = [];
  const corner = (x: number, y: number, z: number, kind: number, a = 0, b = 1) => {
    at.push(x * 1e4, y * 1e4, z * 1e4, kind * 256);
    nor.push(a, b);
    return at.length / 4 - 1;
  };
  const quad = ([a, b, c, d]: number[]) => index.push(a, b, c, a, c, d);
  for (const { at: [x, y, z], tail } of lamps) for (const s of x ? [1, -1] : [1]) quad([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => corner(x * s, y, z, KIND.HALO + (tail ? 1 : 0), a, b)));
  const head = lamps.find((l) => !l.tail);
  if (head) for (let k = 0, last: number[] = []; k < 6; k++) {
    const z = (head.at[2] + 20 * (k / 5) ** 1.5) / 7, w = (2.2 + 0.7 * k) / 7, row = [corner(-w, 0.03, z, KIND.BEAM), corner(w, 0.03, z, KIND.BEAM)];
    if (k) quad([last[0], row[0], row[1], last[1]]);
    last = row;
  }
  const g = new THREE.BufferGeometry(), n = at.length / 4;
  const of = (v: number[], size: number) => new THREE.BufferAttribute(new Float32Array(v), size);
  g.setAttribute('aAt', of(at, 4)).setAttribute('position', g.getAttribute('aAt')).setAttribute('aNor', of(nor, 2));
  g.setAttribute('aTone', of(new Array(n * 4).fill(0), 4)).setAttribute('aFin', of(new Array(n * 4).fill(0), 4));
  g.setIndex(index);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40);
  return g;
}

export interface CarLook {
  /** z of the axles, radius of the wheels, their distance from the middle */
  wheel: THREE.Vector4;
  /** 1 on the road, 0 parked: no lamps, more snow */
  drives: number;
}

/** Materials of one model: solid, clear, and that of its shadow. All models share their programs. */
export function carMaterials({ wheel, drives }: CarLook, far: boolean): { solid: THREE.Material; clear: THREE.Material; depth: THREE.Material } {
  const own = { uWheel: { value: wheel }, uDrives: { value: drives } };
  const lit = (glass: boolean) => {
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, ...(glass && { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }) });
    mark(m, 'G_CLEAN', 'G_NO_SNOW', 'G_SHARP');
    Object.assign(m.defines!, glass && { CAR_GLASS: '' }, far && { CAR_FAR: '' });
    m.shadowSide = THREE.DoubleSide;
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, lifeUniforms, own, { uPlates: { value: plates() }, gTop: G.gTop, gWalls: G.gWalls });
      shader.vertexShader = vertex(shader.vertexShader, true);
      shader.fragmentShader = fragment(shader.fragmentShader);
    };
    m.customProgramCacheKey = () => `tiny-wien-car ${glass} ${far}`;
    return m;
  };
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, own, { uNight: lifeUniforms.uNight });
    shader.vertexShader = vertex(shader.vertexShader, false);
  };
  depth.customProgramCacheKey = () => 'tiny-wien-car-depth';
  return { solid: lit(false), clear: lit(true), depth };
}

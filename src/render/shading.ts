import { materialHooks as hooks } from './copyMaterial';
import { cafeDatum, cafeFloor } from '../geometry/palmenhaus/lamps';
import { greenhouse } from './greenhouse';
import { rock } from '../geometry/wallStone';
import { ROTUNDA } from '../geometry/heroes/hofburgWays';
import { TWILIGHT } from './twilight';
import { opticalDepth } from './extinction';
import { timeShader } from '../geometry/clockHands';
import { WINDOW_ROOMS } from './windowRooms';
import { paintShader } from './tints';
import { gridShader } from './streetGrid';
import { streamBed } from './stream';
import { waves, WATER_LIGHT, WATER_PARS, WATER_SURFACE } from './waves';
import { air, drift } from './breeze';
import { cumulus, FOLD } from './cumulus';
import * as THREE from 'three';
import { grainTexture } from './grain';
import { SCAN_PARS, SCANS } from './scans';

/**
 * What every lit material shares: light from the baked grid, sky reflections, weather and the normals for the ink pass.
 * It is patched into three's shader chunks, so materials written elsewhere need nothing special.
 * Import this before any material is compiled.
 */

/** Height of the light grid above the street; its layers are finer near the ground. */
export const GRID_TOP = 48;
export const GRID_CURVE = 1.6;
/** the most light of the sun that the grid can hold after a bounce, as a share of the sun itself */
export const SUN_MOST = 1.0;

export const G = {
  gCafeDatum: cafeDatum,
  gSky: { value: null as THREE.Texture | null },
  gSkyBounce: { value: null as THREE.Texture | null },
  gSunBounceA: { value: null as THREE.Texture | null },
  gSunBounceB: { value: null as THREE.Texture | null },
  gSunMix: { value: 0 },
  gLamps: { value: null as THREE.Texture | null },
  gLampDir: { value: null as THREE.Texture | null },
  gGround: { value: null as THREE.Texture | null },
  gBox: { value: new THREE.Vector4(0, 0, 1, 1) },
  /** heights of the city seen from above, north on top, and the colours of its walls: for what cars mirror */
  gTop: { value: null as THREE.Texture | null },
  gWalls: { value: null as THREE.Texture | null },
  /** 0 until the grid is baked */
  gOn: { value: 0 },
  gLampOn: { value: 0 },
  gStairFrame: { value: new THREE.Vector4() },
  gStairRoom: { value: new THREE.Vector4() },
  gStairLayout: { value: 0 },
  gWindowUse: { value: new THREE.Vector4() },
  gLampMix: { value: 1 },
  gSunLight: { value: new THREE.Color() },
  gRoomSun: { value: new THREE.Color() },
  /** lightens the shade while buildings are flattened to show the street */
  gOpen: { value: 0 },
  /** 1 while blades stand on the lawns around the viewer */
  gBlades: { value: 0 },
  gZenith: { value: new THREE.Color('#7fa6d6') },
  gHorizon: { value: new THREE.Color('#e9e3d2') },
  gEarth: { value: new THREE.Color('#8d8272') },
  /** how the light of the sky is spread, against an even one: on upright walls, and at the bottom of a deep yard that sees only what is overhead */
  gSolar: { value: new THREE.Vector4(0, 1, 0, 0) },
  gDome: { value: new THREE.Vector4(1, 1, 1, 1) },
  gSkyPower: { value: 1 },
  gTime: { value: 0 },
  gCloth: { value: 0 },
  gHands: { value: new THREE.Vector4(1, 0, 1, 0) },
  gAir: air,
  gDrift: drift,
  gWind: { value: 0.35 },
  gClouds: { value: 0 },
  /** on foot: how much sun the clouds let through at 0, 0, and how that changes by the metre eastwards and southwards; w: whether it counts */
  gVeil: { value: new THREE.Vector4(1, 0, 0, 0) },
  gSnow: { value: 0 },
  gWet: { value: 0 },
  /** density per metre, top of the layer above the street */
  gMist: { value: new THREE.Vector2(0, 14) },
  gHaze: { value: 0 },
  /** 1 close up, 0 from afar: surface marks smaller than a pixel only flicker */
  gClose: { value: 1 },
  gFlood: { value: 0 },
  /** Local reflection atlas and probe centre, with the initial ray distance in w */
  gFreeze: { value: 0 },
  gSwimming: { value: 0 },
  gWakes: { value: new Float32Array(16 * 4) },
  gPool: { value: null as THREE.Texture | null },
  gPoolAt: { value: new THREE.Vector4(0, 0, 0, 0) },
  gPoolClip: { value: new THREE.Matrix4() },
  gStreamBed: { value: null as THREE.Texture | null },
  gWaves: { value: null as THREE.Texture | null },
  gMirror: { value: null as THREE.Texture | null },
  gMirrorAt: { value: new THREE.Vector4(0, 0, 0, 0) },
  ...cumulus,
  gCoverSky: { value: 0.4 },
  gGrain: { value: grainTexture() },
  /** what the roofs are covered with, see geometry/cover.ts */
  gCover: { value: null as THREE.Texture | null },
  gCoverColors: { value: null as THREE.Texture | null },
  gCoverFar: { value: null as THREE.Texture | null },
  /** corner on the map, metres per pixel up close (0: nothing known) and from afar */
  gCoverBox: { value: new THREE.Vector4() },
};

/** where in the grid a place is; needs `gGround` and `gBox` */
export const GRID_CELL = /* glsl */ `float gStreet( vec2 xz ) { return textureLod( gGround, ( xz - gBox.xy ) / gBox.zw, 0.0 ).r; }
vec3 gCell( vec3 w ) {
  float h = clamp( ( w.y - gStreet( w.xz ) ) / ${GRID_TOP.toFixed(1)}, 0.0, 1.0 );
  ${Math.abs(1 / GRID_CURVE - 0.625) < 1e-6 ? 'float s = sqrt( h ); float z = s * sqrt( sqrt( s ) );' : `float z = pow( h, ${(1 / GRID_CURVE).toFixed(4)} );`}
  return vec3( ( w.xz - gBox.xy ) / gBox.zw, z );
}
`;

/** needs `gDrift`, `gClouds` and `gVeil` */
export const SKY_NOISE = /* glsl */ `uniform vec2 gDrift;
float gHash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
float gNoise( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( gHash( i ), gHash( i + vec2( 1, 0 ) ), f.x ), mix( gHash( i + vec2( 0, 1 ) ), gHash( i + vec2( 1, 1 ) ), f.x ), f.y );
}
/** soft patches drifting with the wind */
float gCloud( vec2 xz ) {
  // Allow a small circumsolar component under cloud. The hemisphere
  // already supplies diffuse sky, separately from this direct beam.
  if ( gVeil.w > 0.5 ) return clamp( gVeil.x + dot( gVeil.yz, xz ), 0.04, 1.0 );
  vec2 p = xz / 210.0 - gDrift * 0.035;
  return 1.0 - gClouds * smoothstep( 0.5, 0.72, gNoise( p ) * 0.68 + gNoise( p * 2.7 + 7.0 ) * 0.32 );
}
`;

/**
 * How a mown lawn varies from place to place, for the ground and for the blades that stand on it: rgb the tint, a: how much earth shows.
 * Needs gNoise.
 */
export const LAWN = /* glsl */ `
vec4 gTurf( vec2 p ) {
  // The mower leaves long, faint passes. Keep most of the variation at blade scale.
  vec2 q = mat2( -0.746, 0.666, 0.666, 0.746 ) * ( p - vec2( -416.7, -43.6 ) );
  float pass = gNoise( q * vec2( 0.035, 0.58 ) ), small = gNoise( p * 0.83 );
  // Warp and rotate the clumps with the longer changes in moisture
  // and mowing direction, so their widths vary across the lawn.
  float tuft = gNoise( q * 4.65 + vec2( small - pass, small + pass ) * 1.82 );
  vec3 tint = vec3( 0.745 + 0.18 * pass + 0.12 * small + 0.21 * tuft );
  // Closely cropped grass exposes the low moss between clumps in damp
  // hollows. Both ground and geometry follow the same world-space patches.
  if ( ! isOrthographic ) {
    float moss = smoothstep( 0.61, 0.85, small ) * ( 1.0 - smoothstep( 0.2, 0.64, tuft ) );
    // Short damp grass stays green. The tips of dry clumps bleach first.
    // Preserve the aerial average when clumps are smaller than a pixel.
    float straw = smoothstep( 0.69, 0.96, tuft + 0.08 * ( pass - small ) );
    vec3 blades = mix( vec3( 0.88, 1.02, 0.73 ), vec3( 1.09, 1.05, 0.84 ), straw );
    tint *= mix( blades * ( 0.88 + 0.24 * tuft ), vec3( 0.46, 0.70, 0.35 ), moss );
  }
  float worn = 0.0;
  // Heldenplatz, from the city's summer orthophoto. Measure along and across the road
  // from the corner by the Neue Burg. A scuffed shoulder and a faint diagonal trace.
  if ( all( lessThan( abs( q - vec2( 10.0, 17.0 ) ), vec2( 15.0, 23.0 ) ) ) ) {
    float edge = 1.0 - smoothstep( 0.0, 2.4, abs( q.y ) + 0.11 * max( q.x, 0.0 ) + 0.9 * ( small - 0.5 ) );
    // The narrow track bends by the parked cars. The pale strip is
    // cooler than the bare shoulder, with grass growing through it.
    float bend = 0.006 * ( q.x - 10.0 ) * ( q.x - 10.0 ) + 0.42 * ( 1.0 - smoothstep( 0.0, 2.7, q.x ) );
    float line = abs( q.y - 23.0 - 0.56 * q.x - bend + 0.12 * ( small - 0.5 ) );
    float track = ( 1.0 - smoothstep( 0.0, 0.14, line ) ) * ( 1.0 - smoothstep( 20.0, 23.0, q.x ) );
    float trace = track * ( 0.13 + 0.19 * smoothstep( 0.24, 0.78, small ) );
    float density = 0.72 + 0.48 * tuft;
    worn = max( edge, trace ) * density;
    tint *= 1.0 + ( vec3( 1.15, 0.47, 0.1 ) * edge + vec3( 0.86, 0.52, 1.02 ) * trace ) * density;
  }
  return vec4( tint, worn );
}
`;

export const PARS = /* glsl */ `
uniform highp sampler3D gSky, gSkyBounce, gSunBounceA, gSunBounceB, gLamps, gLampDir;
uniform sampler2D gGround;
#if defined(G_CLOTH) && (defined(G_FLEX) || defined(G_UMBRELLA))
varying vec2 vFabric;
#endif
#ifndef G_PAVED
uniform sampler2D gGrain;
#endif
uniform vec4 gBox, gVeil;
uniform vec3 gRoomSun, gSunLight, gZenith, gHorizon, gEarth;
uniform vec2 gMist;
uniform vec4 gDome, gSolar;
#ifdef G_STAIR
uniform vec4 gStairFrame, gStairRoom;
uniform float gStairLayout;
#endif
#ifdef G_MIRROR
uniform sampler2D gMirror;
uniform vec4 gMirrorAt;
#endif
#if defined(G_WATER) || defined(G_MIRROR) || defined(G_GLAZING)
uniform sampler2D uHeaps;
uniform vec2 uHeapsGone;
uniform float uHeapsHere, gCoverSky;
${FOLD}
${TWILIGHT}
#endif
uniform float gCafeDatum, gOn, gLampOn, gLampMix, gSunMix, gOpen, gSkyPower, gTime, gClouds, gSnow, gWet, gClose, gFlood, gBlades;
/** what the sun itself adds to the colour */
vec3 gSunPart = vec3( 0.0 );
// how far what is seen lies behind the surface that is drawn, along the sight line in metres
float gBehind = 0.0;
#if defined( G_PANES ) || defined( G_STATUE ) || defined( G_GILT ) || defined( G_INOX )
/** how much of what is drawn here is a window pane or as smooth as one, what that throws back of light from straight ahead, and which way it leans */
float gPane = 0.0, gPaneShine = 0.17, gPaneBlur = 0.035;
vec3 gPaneTo = vec3( 0.0, 0.0, 1.0 );
#endif

${SKY_NOISE}${WATER_PARS}${GRID_CELL}/** xyz: where the open sky lies, w: how much of it there is */
vec4 gOpenSky( vec3 w ) {
  vec4 s = textureLod( gSky, gCell( w ), 0.0 );
  return mix( vec4( 0.0, 0.25, 0.0, 0.5 ), vec4( ( s.rgb - 0.5 ) * 0.5, s.a * 0.5 ), gOn );
}
float gSeen( vec4 sky, vec3 n ) {
  float v = clamp( sky.w + 2.0 * dot( n, sky.xyz ), 0.0, 1.0 );
  // what lies level gets cos² of the height of the roofs around, which is what the grid holds; the sum above gives a street a fifth too little
  v = mix( v, min( 4.0 * sky.y, 1.0 ), smoothstep( 0.6, 1.0, n.y ) );
  return mix( v, max( v, 0.3 + 0.35 * n.y ), gOpen );
}
/**
 * Light thrown back by walls and paving, on a surface facing n: each grid has the light itself in its lower half and the way it comes from in the upper one.
 * How it goes round is after Geomerics' formula: all of it arrives, and none is less than nothing.
 */
vec3 gBounced( highp sampler3D grid, vec3 c, vec3 n, out float canopy, out float buried ) {
  float z = clamp( c.z, 0.03125, 0.96875 ) * 0.5;
  vec4 sampleLight = textureLod( grid, vec3( c.xy, z ), 0.0 );
  canopy = sampleLight.a;
  vec4 direction = textureLod( grid, vec3( c.xy, z + 0.5 ), 0.0 );
  buried = direction.a;
  vec3 light = sampleLight.rgb;
  if ( light.r + light.g + light.b <= 0.0 ) return vec3( 0.0 );
  vec3 way = direction.rgb * 2.0 - 1.0;
  float side = min( length( way ), 0.95 ), a = ( 1.0 - side ) / ( 1.0 + side ), p = 1.0 + 2.0 * side;
  float q = 0.5 + 0.5 * dot( n, way ) / max( side, 0.01 );
  return light * light * ( a + ( 1.0 - a ) * ( p + 1.0 ) * pow( clamp( q, 0.0, 1.0 ), p ) );
}
vec3 gBounced( highp sampler3D grid, vec3 c, vec3 n ) {
  float z = clamp( c.z, 0.03125, 0.96875 ) * 0.5;
  vec3 light = textureLod( grid, vec3( c.xy, z ), 0.0 ).rgb;
  if ( light.r + light.g + light.b <= 0.0 ) return vec3( 0.0 );
  vec3 way = textureLod( grid, vec3( c.xy, z + 0.5 ), 0.0 ).rgb * 2.0 - 1.0;
  float side = min( length( way ), 0.95 ), a = ( 1.0 - side ) / ( 1.0 + side ), p = 1.0 + 2.0 * side;
  float q = 0.5 + 0.5 * dot( n, way ) / max( side, 0.01 );
  return light * light * ( a + ( 1.0 - a ) * ( p + 1.0 ) * pow( clamp( q, 0.0, 1.0 ), p ) );
}
#if defined( G_PAVED ) || defined( G_TIMBER )
vec3 gLocalLight = vec3( 0.0 ), gLocalDir = vec3( 0.0 );
#endif
${greenhouse}
vec3 gIndirect( vec3 w, vec3 n, vec4 sky, vec3 skyColor, vec3 groundColor, float leaves ) {
#ifdef G_GLASSHOUSE
  vec2 localVault = housePoint(w);
  if (inVault(localVault)) return vaultLight(w,n,skyColor,gSunLight,localVault);
#endif
  vec3 beam = gSunLight;
#if defined( G_PANES ) && !defined( G_TIMBER )
  beam = gRoomSun;
  skyColor *= gDome.w;
  groundColor *= gDome.w;
  leaves = 0.0;
#endif
#ifndef G_PANES
  // First directional moment of the clear dusk sky. Horizontal surfaces
  // see mostly blue overhead, west-facing walls receive the low warm band.
  if ( gSolar.w > 0.0 ) {
    float facing = max( 0.0, dot( n.xz, gSolar.xz ) );
    vec3 tint = mix( vec3( 0.96, 0.89, 1.06 ), vec3( 0.74, 0.84, 1.12 ), max( n.y, 0.0 ) );
    skyColor *= mix( vec3( 1.0 ), tint + vec3( 0.32, 0.04, -0.18 ) * facing, gSolar.w );
  }
#endif
  float seen = gSeen( sky, n );
  vec3 plain = mix( groundColor, skyColor, 0.5 * n.y + 0.5 );
#ifdef G_BASE
  // the base of the map lies beyond the light worked out for the streets
  return plain;
#endif
  if ( gOn <= 0.0 ) return plain;
  // On thin canopies a full cell down would put the sample under the paving.
#ifdef G_PANES
  vec3 c = gCell( w + n * 2.6 );
#else
  float reach = mix( 2.6, 0.4, smoothstep( 0.0, 0.9, -n.y ) );
  vec3 c = gCell( w + n * reach );
#endif
  vec3 warm = vec3( 0.0 );
  if ( beam.r + beam.g + beam.b > 0.001 ) {
    warm = gSunMix < 1.0 ? gBounced( gSunBounceA, c, n ) : vec3( 0.0 );
    if ( gSunMix > 0.0 ) warm = mix( warm, gBounced( gSunBounceB, c, n ), gSunMix );
  }
  // The grid already uses corrected paints and discounts window area at the source.
  float canopy, buried;
  vec3 cool = gBounced( gSkyBounce, c, n, canopy, buried );
  seen *= 1.0 - leaves * canopy;
#ifdef G_PANES
  // Keep the illumination of captured rooms at its bake calibration.
  warm = mix( vec3( dot( warm, vec3( 0.3, 0.6, 0.1 ) ) ), warm, 0.35 );
  cool = mix( vec3( dot( cool, vec3( 0.3, 0.6, 0.1 ) ) ), cool, 0.35 );
#endif
  // 1 where the sky is seen down to the horizon, 0 where only the zenith is
  float wide = clamp( 2.0 - 2.0 * sky.y / max( sky.w, 0.02 ), 0.0, 1.0 );
  vec3 e = skyColor * seen * mix( gDome.y, 1.0, wide ) * mix( gDome.x, 1.0, clamp( n.y, 0.0, 1.0 ) ) + cool * skyColor + warm * ${SUN_MOST.toFixed(2)} * beam;
#if !defined( G_PANES ) && !defined( G_CROWN ) && !defined( G_SPRIG ) && !defined( G_LAWN ) && !defined( G_ROSE ) && !defined( G_CUPOLA )
  // In a deep court the 24 rays of the first bounce can all miss the
  // narrow strip of upper wall in sun. Estimate its view factor from
  // the elevation of the skyline. Add only the missing diffuse return.
  float opening = clamp( 4.0 * sky.y, 0.0, 1.0 );
  float court = ( 1.0 - smoothstep( 0.07, 0.33, opening ) ) * smoothstep( 0.0, 0.20, gSolar.y );
  if ( court > 0.0 ) {
    float band = min( 0.32, sqrt( opening ) );
    vec3 incident = skyColor + beam * ( max( 0.0, gSolar.y ) * gCloud( w.xz ) );
    vec3 returnLight = incident * vec3( 0.36, 0.32, 0.27 ) * ( 0.024 + 0.36 * band );
    e += court * max( vec3( 0.0 ), returnLight * ( 1.0 + 0.28 * n.y ) - e );
  }
  // Cells moved to the roof see the entire sky. Inside the covered
  // part only a small diffuse return comes round the corners.
  e = mix( e, skyColor * 0.009, buried * smoothstep( 0.0, 0.20, gSolar.y ) );
#endif
  if ( gLampOn > 0.0 ) {
    c = gCell( w + n * 0.9 );
    vec3 l = textureLod( gLamps, c, 0.0 ).rgb;
    vec3 d = textureLod( gLampDir, c, 0.0 ).rgb * 2.0 - 1.0;
    vec3 local = l * l * 6.0 * gLampOn * gLampMix * ( 1.0 - 0.35 * gSnow );
    // Retain only diffuse spill on surfaces facing away from a lamp.
    e += local * ( 0.12 + 1.3 * max( 0.0, dot( n, d ) ) );
#if defined( G_PAVED ) || defined( G_TIMBER )
    gLocalLight = local;
    gLocalDir = d;
#endif
  }
  return mix( plain, e, gOn );
}
// Trees already integrate the optical depth of their own leaves.
vec3 gIndirect( vec3 w, vec3 n, vec4 sky, vec3 skyColor, vec3 groundColor ) {
  return gIndirect( w, n, sky, skyColor, groundColor, 0.0 );
}
/** painted sky for reflections, blurred by roughness */
vec3 gSkyImage( vec3 r, float rough ) {
  float soft = 0.05 + rough * 0.75;
  float up = smoothstep( -soft, soft, r.y );
  vec3 sky = mix( gHorizon, gZenith, pow( clamp( r.y, 0.0, 1.0 ), 0.55 ) );
  return mix( gEarth, mix( sky, 0.5 * ( gHorizon + gZenith ), rough * 0.6 ), up ) * gSkyPower;
}
#if defined(G_WATER) || defined(G_MIRROR) || defined(G_GLAZING)
// Same moving field and lighting as heaven.ts, one tap through the glass.
vec3 gGlassSky( vec3 r ) {
  vec3 sky = gSkyImage( r, 0.0 );
  float side = 0.0;
  vec3 afterglow = vec3( 0.0 );
  if ( gSolar.w > 0.0 && r.y > -0.05 ) {
    side = 0.5 + 0.5 * dot( normalize( r.xz + 1e-5 ), normalize( gSolar.xz + 1e-5 ) );
    sky = twilightSky( sky / gSkyPower, max( r.y, 0.0 ), side, gSolar.y, gSolar.w * smoothstep( -0.05, 0.05, r.y ), afterglow ) * gSkyPower;
  }
  float fair = uHeapsHere * ( 1. - smoothstep( 0.2, 0.7, gCoverSky ) );
  if ( r.y > 0.003 && fair > 0.0 ) {
    vec4 h = textureLod( uHeaps, skyFold( skyBefore( r, uHeapsGone ) ), 0.0 );
    vec3 dome = mix( 0.12 * gHorizon + 0.95 * gZenith, 0.55 * gHorizon + 0.45 * gZenith, 0.8 );
    vec3 cloud = ( gSunLight * 0.8 * h.r * h.r + dome * 2.4 * h.g * h.g ) * gSkyPower;
    if ( gSolar.w > 0.0 ) cloud = twilightCloud( cloud, afterglow * gSkyPower, side, gSolar.y, gSolar.w, h.r, h.a );
    float distance_ = 15300. * h.b * h.b / max( h.a, 0.05 );
    sky += fair * smoothstep( 0.003, 0.05, r.y ) * exp( -0.00006 * distance_ ) * ( cloud - sky * h.a );
  }
  if ( r.y > 0.015 && fair < 1. ) {
    vec2 q = r.xz / ( r.y + 0.09 ) * 0.62 - gDrift * 0.0135;
    float edge = mix( 0.60, 0.30, gCoverSky );
    float thick = gNoise( q ) * 0.5 + gNoise( mat2( 0.8, 0.6, -0.6, 0.8 ) * q * 2.07 + 3.1 ) * 0.25 + 0.12;
#ifdef G_CONSERVATORY
    // The fallback dome has pale heaps even before the volume is ready.
    vec3 pale = gHorizon * 1.25 * gSkyPower + .29 * gSunLight;
    float body = smoothstep( edge - .08, edge + .08, thick ) * smoothstep( .015, .14, r.y );
    sky = mix( sky, pale, ( 1. - fair ) * body * .84 * ( 1. - smoothstep( .6, 1., gCoverSky ) ) );
#else
    sky *= 1. + ( 1. - fair ) * smoothstep( edge, edge + 0.17, thick ) * ( thick - 0.52 ) * 0.36;
#endif
  }
  return sky;
}
#endif
#ifdef G_MIRROR
// The depth in alpha is distance from the probe, in metres. Each lookup
// intersects that sphere from the actual pane, then projects the new point.
vec4 gSector( vec3 d ) {
  vec2 a = abs( d.xz );
  float major = max( a.x, a.y );
  if ( abs( d.y ) >= 1.65 * major ) return vec4( 0.0 );
  vec2 face = a.x > a.y ? vec2( 0., step( d.x, 0. ) ) : vec2( 1., step( d.z, 0. ) );
  float u = a.x > a.y ? sign( d.x ) * d.z : -sign( d.z ) * d.x;
  vec2 at = clamp( 0.5 + 0.5 * vec2( u, d.y / 1.65 ) / major, 0.0005, 0.9995 );
  return textureLod( gMirror, ( face + at ) * 0.5, 0.0 );
}
// A probe outside a concave corner cannot see the backs of the adjacent
// bays. Intersect their curved envelopes locally. Soften the silhouette
// over the width of a mullion, and keep only ambient light in this recess.
float gBay( vec3 w, vec3 r, vec2 centre, float radius, float top ) {
  vec2 d = centre - w.xz;
  float a = max( 0.0001, dot( r.xz, r.xz ) );
  float b = dot( r.xz, d );
  float disc = b * b - a * ( dot( d, d ) - radius * radius );
  float t = ( b - sqrt( max( 0., disc ) ) ) / a;
  // Where arcs overlap the entry can already be behind the pane.
  // Only count inward rays there, never the pane's own convex surface.
  return smoothstep( 0., 0.12, b ) * smoothstep( -0.06, 0.06, disc )
       * smoothstep( -0.15, 0.15, top - w.y - max( 0., t ) * r.y );
}
// Along a nearby frontage the distance seen by the probe can be quite
// different from the distance along the pane's ray. Intersect the surveyed
// wall first. The capture supplies colour, never the outline of the roof.
float gFront( vec2 w, vec2 r, vec2 a, vec2 b ) {
  vec2 side = b - a, n = vec2( side.y, -side.x );
  float den = dot( n, r );
  if ( abs( den ) < 0.001 ) return 1e3;
  float t = dot( n, a - w ) / den;
  float u = dot( w - a + r * t, side );
  return t > 0. && u >= 0. && u <= dot( side, side ) ? t : 1e3;
}
vec3 gFrontColour( vec3 d, vec3 sky, float height ) {
  vec4 h = gSector( d );
  float fit = 1. - smoothstep( 0.6, 3., abs( h.a - length( d ) ) );
  if ( fit < 1. ) {
    // The parapet can hide the cornice from the probe, or a nearer
    // mullion can cover the ray. Borrow light from the storey below.
    d.y -= 4.;
    vec4 below = gSector( d );
    float ok = 1. - smoothstep( 0.8, 3., abs( below.a - length( d ) ) );
    vec3 fill = ( 0.19 * gHorizon + 0.07 * gZenith ) * gSkyPower;
    h.rgb = mix( mix( fill, below.rgb, ok ), h.rgb, fit );
  }
  return mix( h.rgb, sky, smoothstep( 30.15, 30.6, height ) );
}
vec3 gCurtain( vec3 w, vec3 r, float above ) {
  vec3 o = w - gMirrorAt.xyz;
  float along = dot( o, r ), lateral = max( 0., dot( o, o ) - along * along );
  float t = gMirrorAt.w;
  bool haas = gMirrorAt.w > 40.;
  float recess = 0.;
  if ( haas ) {
    vec3 local = vec3( w.x, above, w.z );
    recess = max( gBay( local, r, vec2( 130.4, -250.2 ), 4.95, 33.3 ),
             max( gBay( local, r, vec2( 125.6, -249. ), 3.4, 27.2 ),
                  gBay( local, r, vec2( 104., -259. ), 23.65, 28.4 ) ) );
    // Start the east-facing rays at the depth of the west front or
    // south tower. A fixed short first step can clear a narrow spire
    // entirely, leaving no depth sample from which to refine the hit.
    if ( r.x > 0.32 ) {
      // The two west spires are eleven metres apart in depth. Split
      // around their midpoint as seen from the pane, not the probe.
      float east = 226.;
      if ( r.z < -0.32 * r.x ) {
        vec2 middle = vec2( 196.5, -290.6 ) - w.xz;
        east = middle.x * r.z < middle.y * r.x ? 202. : 191.;
      }
      t = ( east - w.x ) / r.x;
    }
  }
  vec3 shade = ( 0.08 * gHorizon + 0.035 * gZenith ) * gSkyPower;
  if ( recess >= 1. ) return shade;
  if ( haas ) {
    // The two blocks beside the square (w110546361 to the north,
    // w185195993 and w185195996 to the south) have large parallax.
    // Sampling past their eaves can put a roof in otherwise clear sky.
    float front = 1e3;
    if ( r.z < -0.5 ) {
      front = gFront( w.xz, r.xz, vec2( 117.09, -279.71 ), vec2( 137.23, -264.5 ) );
    } else if ( r.z > 0.25 ) {
      front = min( gFront( w.xz, r.xz, vec2( 144.36, -210.54 ), vec2( 152.56, -230.40 ) ),
                   gFront( w.xz, r.xz, vec2( 152.56, -230.40 ), vec2( 173.28, -227.17 ) ) );
    }
    if ( front < 100. ) {
      float y = above + front * r.y;
      vec3 sky = gGlassSky( r );
      vec3 image = y > 30.6 ? sky : gFrontColour( o + front * r, sky, y );
      return mix( image, shade, recess );
    }
    // Against clear sky the narrow upper spire has no second surface
    // behind it. The zero-depth background makes bilinear depth equal
    // to coverage times range. Marching through those partial texels
    // instead would invent a dark foreground edge several metres away.
    if ( r.x > 0.32 && above + t * r.y > 78. && abs( w.z + t * r.z + 240. ) < 12. ) {
      vec3 d = o + t * r;
      vec4 hit = gSector( d );
      float cover = min( 1., hit.a / length( d ) );
      return mix( hit.rgb + ( 1. - cover ) * gGlassSky( r ), shade, recess );
    }
  }
  for ( int i = 0; i < 4; ++i ) {
    vec4 hit = gSector( o + t * r );
    if ( hit.a <= 0.0 || ( haas && hit.a < 20. ) ) break;
    float next = sqrt( max( 0., hit.a * hit.a - lateral ) ) - along;
    if ( next < 1. || hit.a * hit.a <= lateral ) break;
    float error = abs( next - t );
    if ( error < 0.12 || i == 3 ) {
      float miss = smoothstep( 0.75, 4., error );
      return mix( hit.rgb, shade, max( recess, miss ) );
    }
    t = next;
  }
  return mix( gGlassSky( r ), shade, recess );
}
#endif
#if defined( G_PANES ) || defined( G_STATUE ) || defined( G_GILT ) || defined( G_INOX )
/**
 * What a window at w shows along r: sky and clouds above the roofs, or the house across the street, found in the heights of the city.
 * n: out of the wall it sits in; steps: how carefully to look.
 */
vec3 gAcrossSky( vec3 r ) {
#if defined(G_MIRROR) || defined(G_GLAZING)
  return gGlassSky( r );
#else
  vec3 sky = mix( gHorizon, gZenith, pow( clamp( r.y, 0.0, 1.0 ), 0.55 ) ) * gSkyPower;
  if ( r.y > 0.02 && gClouds > 0.01 ) {
    vec2 q = r.xz / ( r.y + 0.09 ) * 0.62 - gDrift * 0.0135;
    float heap = 0.5 * gNoise( q ) + 0.27 * gNoise( q * 2.07 + 3.1 ) + 0.15 * gNoise( q * 4.3 + 9.0 );
    sky = mix( sky, 0.8 * gHorizon + 0.16 * gSunLight, 0.8 * smoothstep( 0.52, 0.68, heap ) );
  }
  return sky;
#endif
}
vec3 gAcross( vec3 w, vec3 r, vec3 n, float steps ) {
  float flatway = max( length( r.xz ), 0.05 ), far = 2.2 / flatway, before = 0.8 / flatway, hit = 0.0;
  float grow = pow( 40.0, 1.0 / steps );
  float skyline = 1.;
  vec2 at0 = ( w.xz - gBox.xy ) / gBox.zw, atDir = r.xz / gBox.zw;
  for ( float i = 0.0; i < steps; i ++ ) {
    float py = w.y + r.y * far;
    if ( py > 180.0 && r.y > 0.0 ) break;
    vec2 at = at0 + atDir * far;
    if ( at != clamp( at, 0.0, 1.0 ) ) break;
    vec2 high = textureLod( gGround, at, 0.0 ).rg;
    // Keep the angular margin to the roof so the reflected skyline can
    // soften without a second march or another texture.
    float clearance = py - max( high.x, high.y );
    skyline = min( skyline, clearance / far );
    if ( clearance < 0. ) { hit = far; break; }
    before = far;
    far *= grow;
  }
  // Over a wide square the reflection march can run out of range before
  // meeting the paving. Fade the sky near the horizon only for missed rays,
  // so the last ground sample does not cut a hard line through the window.
  if ( hit == 0.0 ) {
    vec3 sky = gAcrossSky( r );
    return gPaneBlur > 0. ? sky * mix( .06, 1., smoothstep( -.025, .095, r.y ) ) : sky;
  }
  float rim = gPaneBlur > 0. ? smoothstep( .035, .08, r.y ) * smoothstep( -gPaneBlur, 0., skyline ) : 0.;
  for ( int i = 0; i < 5; i ++ ) {
    float half1 = 0.5 * ( before + hit );
    vec2 high = textureLod( gGround, at0 + atDir * half1, 0.0 ).rg;
    if ( max( high.x, high.y ) > w.y + r.y * half1 ) hit = half1; else before = half1;
  }
  vec3 p = w + r * hit, back = vec3( r.x, 0.0, r.z ) / flatway;
  float street = gStreet( p.xz ), up = p.y - street;
  // light that comes from there, just outside of it
  vec3 c = gCell( p - r * min( 2.0, 0.4 * hit ) );
  vec3 way = up > 1.0 ? back : r;
  vec3 warm = gSunMix < 1.0 ? gBounced( gSunBounceA, c, way ) : vec3( 0.0 );
  if ( gSunMix > 0.0 ) warm = mix( warm, gBounced( gSunBounceB, c, way ), gSunMix );
  vec3 seen = ( warm * gSunLight + gBounced( gSkyBounce, c, way ) * ( gZenith + gHorizon ) * 1.57 * gSkyPower ) * 0.318;
  if ( gLampOn > 0.0 ) { vec3 l = textureLod( gLamps, c, 0.0 ).rgb; seen += l * l * 0.5 * gLampOn * gLampMix; }
  // its windows are dark, its cornice and string courses catch the light
  if ( up > 1.0 ) {
    vec2 q = vec2( dot( p.xz, vec2( - n.z, n.x ) ) / 2.9, ( up - 0.9 ) / 3.9 );
    vec2 f = abs( fract( q ) - 0.5 ), soft = vec2( 0.03 + 0.0022 * hit );
    vec2 hole = smoothstep( vec2( 0.2, 0.26 ) + soft, vec2( 0.2, 0.26 ) - soft, f );
    seen *= 1.0 - 0.62 * hole.x * hole.y;
    seen *= 1.0 + 0.22 * smoothstep( 0.05, 0.0, abs( fract( q.y ) - 0.04 ) ) - 0.2 * smoothstep( 0.07, 0.0, abs( fract( q.y ) - 0.95 ) );
  }
  float skyMix = max( rim, 0.12 * smoothstep( 40.0, 160.0, hit ) );
  return skyMix > 0.0 ? mix( seen, gAcrossSky( r ), skyMix ) : seen;
}
#endif
`;

/** Soot, streaks, damp, moss, cracks and stains by where a surface is, which way it faces and how much sky it sees. */
const PATINA = /* glsl */ `
/** noise that shows no repeats: two layers askew */
vec4 gGrit( vec2 p ) {
  return 0.5 + 0.72 * ( texture( gGrain, p ) + texture( gGrain, mat2( 0.31, 0.53, - 0.53, 0.31 ) * p + 0.37 ) - 1.0 );
}
vec4 gGritLod( vec2 p, float lod ) {
  mat2 m = mat2( 0.31, 0.53, - 0.53, 0.31 );
  return 0.5 + 0.72 * ( textureLod( gGrain, p, lod ) + textureLod( gGrain, m * p + 0.37, lod - 0.7 ) - 1.0 );
}
/** how far the normal leans out of the smooth surface, in the world */
vec3 gLean = vec3( 0.0 );
float gSlopeVariance = 0.0;
// Project screen derivatives onto each material axis before integrating
// the normal distribution. GGX alpha is the square of roughness.
vec2 gFootprint( vec2 dx, vec2 dy ) { return sqrt( dx * dx + dy * dy ); }
vec2 gFilteredSlope( vec2 slope, vec2 span, float low, float high ) {
  vec2 keep = 1.0 - smoothstep( vec2( low ), vec2( high ), span );
  vec2 mean = slope * keep;
  gSlopeVariance += max( 0.0, dot( slope, slope ) - dot( mean, mean ) );
  return mean;
}
/** how far a tile lies out of the plane of its roof, along x and z */
vec2 gLaid = vec2( 0.0 );
/** relief of a covering along its courses and up the slope, and the light left in its gaps */
vec2 gTile = vec2( 0.0 );
float gGap = 1.0;
/** metres across a pixel */
float gPixel = 0.05;
#ifdef G_STATUE
/** 1 letters, 0.8 bronze, 0.3 stone below bronze, 0.18 cut stone, 0.14/0.15 cut granite, 0.11 sawn marble, 0.08 granite, 0.04 porphyry, 0 other stone */
varying float vMetal, vWeather;
varying vec4 vStone;
/** the grain seen from whichever side the surface faces */
vec4 gAround( vec2 p, float y, float side, float top, vec2 scale ) {
  // Both vertical projections collapse to crossing stripes on level stone.
  // Blend samples on the curve, never world coordinates. Interpolating
  // distant UVs on a small moulding would erase its grain through mipmaps.
  vec4 plan = texture( gGrain, p * scale.x );
  if ( top >= 1.0 ) return plan;
  vec4 upright = mix( texture( gGrain, vec2( p.x, y ) * scale ),
    texture( gGrain, vec2( p.y, y ) * scale + 0.43 ), side );
  return mix( upright, plan, top );
}
// The fourth colour byte marks polished granite regardless of the colour of its feldspar.
float gGranite() {
  return 1.0 - smoothstep( 0.001, 0.006, min( abs( vMetal - 0.08 ), abs( vMetal - 0.04 ) ) );
}
void gPatina( inout vec3 c, vec3 w, vec3 n, float above, float seen ) {
  vec2 p = vec2( 0.8 * w.x + 0.6 * w.z, 0.6 * w.x - 0.8 * w.z );
  vec2 facing = abs( vec2( 0.8 * n.x + 0.6 * n.z, 0.6 * n.x - 0.8 * n.z ) );
  float side = smoothstep( - 0.25, 0.25, facing.x - facing.y );
  float top = smoothstep( 0.45, 0.75, abs( n.y ) );
  // drops leave runs a hand wide and as long as the figure
  vec4 blot = gAround( p, w.y, side, top, vec2( 0.47 ) );
  float run = 0.5 * gAround( p, w.y, side, top, vec2( 0.83, 0.09 ) ).r + 0.3 * gAround( p, w.y + 3.0, side, top, vec2( 3.1, 0.31 ) ).r + 0.2 * blot.g - 0.5;
  // on top it lies in patches
  run = mix( run, 0.7 * ( texture( gGrain, w.xz * 0.61 ).r - 0.5 ), smoothstep( 0.45, 0.75, abs( n.y ) ) );
  // The Labor pillar has a finer mica grain than the weathered limestone.
  vec4 grit = gAround( p, w.y, side, top, vec2( mix( 3.1, 5.6, gGranite() ) ) );
  float metal = smoothstep( 0.45, 0.7, vMetal );
  vec3 plain = c;
  float light = dot( c, vec3( 0.3, 0.55, 0.15 ) );
  float open = 0.35 + 0.65 * smoothstep( 0.1, 0.7, seen );
  // The coarse mesh has no fine folds. Fade the signed bend before the
  // switch, keeping the larger rain shadow and exposure at both distances.
  float bend = vWeather * ( 1.0 - smoothstep( 0.006, 0.023, gPixel ) );
  float hollow = max( -bend, 0.0 );
  float ridge = max( bend, 0.0 ) * open * ( 1.0 - max( vStone.z, 0.0 ) );
  // bronze: rain turns it pale green, shelter leaves it black-brown
  // Exposure sets the large forms. Keep streaks weaker than the change from a ledge to its underside.
  float washed = 0.28 * bend + ( 0.43 + 0.36 * n.y ) * open + 0.43 * run + 0.10 * ( blot.r - 0.5 ) + 0.12 * ( grit.r - 0.5 );
  vec3 black = mix( c * vec3( 0.34, 0.31, 0.27 ), vec3( 0.021, 0.02, 0.016 ), 0.35 );
  vec3 pale = mix( c * 1.35, vec3( 0.27, 0.47, 0.4 ), 0.3 + 0.4 * smoothstep( 0.05, 0.3, light ) );
  vec3 bronze = mix( black, c, smoothstep( 0.02, 0.42, washed ) );
  bronze = mix( bronze, pale, 0.7 * smoothstep( 0.35, 0.92, washed ) );
  bronze = mix( bronze, bronze * vec3( 1.25, 0.93, 0.66 ), 0.5 * ( 1.0 - smoothstep( 0.1, 0.45, washed ) ) );
  bronze *= 0.86 + 0.5 * ( grit.g - 0.36 );
  // Let texture break up the boundary between exposed copper and dark bronze.
  float edge = smoothstep( 0.03, 0.14, light ) * ( 1.0 - smoothstep( 0.14, 0.35, light ) );
  float speckle = grit.g - 0.5;
  bronze = mix( plain, bronze, 0.28 ) * ( 1.0 + ( 0.38 + edge ) * speckle );
  vec4 rain = gAround( p, w.y, side, top, vec2( 1.6, 0.34 ) );
  bronze *= 1.0 - 0.76 * smoothstep( 0.045, 0.2, light ) * smoothstep( 0.55, 0.64, mix( rain.g, grit.g, 0.25 + 0.7 * smoothstep( 0.35, 0.8, abs( n.y ) ) ) + 0.24 * ( grit.r - 0.5 ) );
  bronze *= mix( vec3( 1.31, 0.94, 0.86 ), vec3( 1.0 ), smoothstep( 0.018, 0.14, light ) );
  // Basic copper salts collect on rain-facing bronze and in narrow
  // streams below it. Keep recesses dark and polished letters bare.
  float exposed = open * smoothstep( -0.36, 0.75, n.y );
  float trail = smoothstep( 0.045, 0.205, run + 0.12 * ( rain.r - 0.5 ) );
  float salts = ( 0.13 * open + 0.47 * exposed + 0.52 * trail * open * ( 1.0 - top ) )
    * smoothstep( 0.008, 0.052, light ) * ( 0.7 + 0.6 * blot.r );
  salts += ridge * trail * ( 1.0 - top ) * 0.44;
  bronze = mix( bronze, vec3( 0.136, 0.267, 0.219 ) * ( 0.76 + 0.48 * grit.g ), min( 0.86, salts ) );
  bronze *= ( 1.0 - 0.63 * hollow ) * ( 1.0 + 0.31 * open + 0.63 * speckle );
  // The baked palette includes sky bleaching and cavity colour. Bring the
  // brightest diffuse reflectances back down before direct light is added.
  float chalk = smoothstep( 0.38, 0.68, c.b / max( c.r, 0.01 ) );
  float marble = smoothstep( 0.52, 0.79, light );
  float age = vStone.z < 0.0 ? 0.25 : 1.0;
  float cover = max( vStone.z, 0.0 );
  float height = max( vStone.w, above - 1.5 );
  float wall = 1.0 - abs( n.y );
  float foot = 1.0 - smoothstep( 0.06, 0.88, height + 0.4 * run );
  float shade = cover * 0.66 + ( 1.0 - open ) * 0.34;
  float recess = smoothstep( 0.15, 0.83, shade - 0.72 * n.y + 0.25 * run );
  // Airborne carbon sticks below edges. At their outer lip water picks it
  // up again, leaving fine grey tracks that fade as the stone dries.
  float flow = run + 0.34 * ( rain.r - 0.5 ) + 0.24 * ( rain.g - 0.5 );
  // A vertical wash is a soft veil. Only the wettest narrow paths
  // below a projecting lip accumulate a distinct dark run.
  float drip = smoothstep( 0.06, 0.4, flow ) * ( 0.16 + 0.84 * cover ) * wall;
  float crust = recess * ( 0.62 + 0.38 * smoothstep( 0.35, 0.62, rain.r + 0.5 * speckle ) );
  float damp = max( 0.55 * foot, max( n.y * ( 0.33 + 0.67 * cover ), -n.z ) * open );
  // Foot traffic scours exposed treads. Leave the back under the rail,
  // sheltered areas and low grain where water stands progressively wetter.
  float tread = max( n.y, 0.0 ) * ( 1.0 - smoothstep( 0.61, 0.77, height ) );
  float track = 1.0 - smoothstep( 0.45, 2.2, abs( vStone.x ) );
  float wear = tread * ( 1.0 - cover ) * ( 0.58 + 0.42 * track );
  float pool = smoothstep( 0.63, 0.79, blot.r + 0.45 * run ) * ( 1.0 - track );
  float moisture = 1.0 - wear * ( 1.0 - pool );
  float film = damp * moisture * smoothstep( 0.54, 0.73, blot.r + 0.55 * run + 0.45 * speckle );
  float soil = ( 0.22 * crust + 0.19 * drip + 0.19 * foot * ( 1.0 - 0.55 * wear ) ) * ( 0.68 + 0.5 * blot.r );
  // A linear shoulder preserves the order of stones across the transition.
  float excess = max( light - 0.48, 0.0 ) / max( light, 0.48 );
  vec3 stone = c * ( 1.0 - chalk * 0.69 * excess * ( 0.55 + 0.45 * age ) );
  // Direct rain keeps exposed ridges and parapet figures light.
  float washedStone = ( 1.0 - cover ) * open * smoothstep( -0.18, 0.56, n.y );
  // Reserve most of the lift for warm ashlar. The upper end of the
  // marble palette already includes sun bleaching from the bake.
  float buff = smoothstep( 0.035, 0.14, c.r - c.b ) * ( 1.0 - smoothstep( 0.69, 0.82, light ) );
  stone *= 1.0 + ( 0.075 + 0.16 * buff ) * washedStone * chalk * smoothstep( 0.28, 0.58, light );
  // Limestone is warm buff. Keep iron-rich red stone and polished
  // granite separate from the slightly pink cast of a washed scan.
  float pink = smoothstep( 0.003, 0.032, c.r - c.g ) * ( 1.0 - smoothstep( 0.07, 0.16, c.r - c.g ) );
  stone = mix( stone, vec3( dot( stone, vec3( 0.3, 0.55, 0.15 ) ) ), 0.67 * pink * chalk * ( 1.0 - gGranite() ) );
  stone *= 1.0 + mix( 0.91, 0.66, marble ) * speckle * ( 1.0 - 0.65 * wear );
  float porous = age * smoothstep( 0.10, 0.49, light ) * ( 1.0 - gGranite() );
  stone *= 1.0 - porous * ( min( 0.4, soil ) * mix( 1.0, 0.82, marble ) + film * vec3( 0.16, 0.13, 0.21 ) );
  // Black gypsum crust survives in the lee of projecting stone, but
  // only where water has not already scoured the surface. Use the fine
  // relief as the broken boundary of the deposit, not as a uniform tint.
  float lee = smoothstep( 0.38, 0.89, shade - 0.58 * n.y );
  float carbon = 0.18 + 0.82 * smoothstep( 0.26, 0.86, rain.r + 0.15 * run + 0.24 * speckle );
  float raw = age * chalk * smoothstep( 0.04, 0.28, light ) * ( 1.0 - gGranite() );
  // The baked middle tones already carry cavity shading. Preserve the
  // exposed stone between dark veins when adding a second layer of soot.
  float middle = smoothstep( 0.09, 0.23, light ) * ( 1.0 - smoothstep( 0.33, 0.49, light ) );
  stone *= 1.0 - 0.15 * raw * smoothstep( 0.29, 0.46, light );
  stone *= 1.0 + 0.46 * raw * middle * smoothstep( 0.08, 0.43, abs( bend ) + 0.25 * n.y );
  float pore = 1.0 - smoothstep( 0.23, 0.4, grit.g );
  float deposit = max( hollow, lee * carbon ) * ( 1.0 - 0.68 * ridge );
  stone *= 1.0 + raw * ( 0.27 * ridge - 0.42 * deposit - 0.19 * drip - 0.18 * pore );
  // Lichen colonises rough, damp upper faces outside the worn path.
  float colony = smoothstep( 0.59, 0.75, blot.g + 0.32 * run + 0.31 * speckle );
  stone *= 1.0 - vec3( 0.29, 0.21, 0.46 ) * colony * raw * moisture * smoothstep( 0.38, 0.86, n.y );
  // Mineral bands run through the block, across mouldings and over the
  // return. Derive their folds from the existing two scales of stone grain.
  float band = blot.r + 0.24 * ( grit.r - 0.5 ) + 0.08 * speckle;
  float vein = 1.0 - smoothstep( 0.003, 0.026 + gPixel, abs( band - 0.64 ) );
  float crystal = smoothstep( 0.43, 0.66, light ) * chalk * ( 1.0 - gGranite() );
  stone *= 1.0 - crystal * vec3( 0.26, 0.19, 0.11 )
    * ( 0.8 * smoothstep( 0.37, 0.75, band ) + 0.48 * vein * ( 1.0 - smoothstep( 0.008, 0.04, gPixel ) ) );
  // Blue-grey marble panels. The two halves of a sawn slab are
  // opened like a book. Follow the bedding round the return and use
  // the same coordinate for both scales of the dark folded seams.
  if ( abs( vMetal - 0.11 ) < 0.003 && c.b > c.g ) {
    float across = abs( vStone.x ) + 0.63 * vStone.y;
    vec2 cutAt = vec2( across, w.y );
    float lod = log2( max( 0.001, gPixel * 256.0 ) );
    vec2 bed = textureLod( gGrain, cutAt * vec2( 0.39, 0.078 ), lod - 1.36 ).rg;
    float fold = across + 0.17 * ( bed.r - 0.5 ) + 0.026 * ( bed.g - 0.5 );
    float grain = textureLod( gGrain, vec2( fold * 1.36, w.y * 0.12 ), lod + 0.45 ).r;
    float seams = smoothstep( 0.46, 0.78, grain + 0.28 * ( bed.r - 0.5 ) );
    stone = mix( stone, vec3( dot( stone, vec3( 0.3, 0.55, 0.15 ) ) ), 0.78 )
      * ( 1.06 + 0.46 * ( bed.r - 0.5 ) - 0.44 * seams );
  }
  // Ferruginous splash and run-off concentrate at the foot and below fittings.
  float oxide = smoothstep( 0.53, 0.76, 0.56 * rain.r + 0.44 * blot.r + 0.27 * flow + 0.16 * speckle );
  stone *= 1.0 - vec3( 0.07, 0.14, 0.21 ) * oxide * porous * moisture
    * max( foot, wall * ( 1.0 - smoothstep( 0.62, 1.42, height ) ) );
  // Cut stones below the figure. Keep joints in the local frame across
  // risers and treads. Widen chipped mortar only at the grain's pits.
  vec2 slabSpan = gFootprint( dFdx( vStone.xy ), dFdy( vStone.xy ) );
  vec2 rate = slabSpan / max( gPixel, 0.0001 );
  // Near courses have physical joints. The pale slab approximation
  // remains on the coarse mesh and on uncut paving.
  bool cut = abs( vMetal - 0.16 ) < 0.025;
  if ( cut ) {
    float lichen = smoothstep( 0.56, 0.76, band + 0.36 * speckle + 0.42 * run );
    stone *= 1.0 - vec3( 0.23, 0.19, 0.28 ) * lichen * damp * ( 1.0 - wear );
    // Relative luminance deciles sampled from the first reference photos.
    // The grain tile's 10th and 90th percentiles are 0.26 and 0.75.
    // Schiller red granite, Goethe and Beethoven grey, Mozart marble.
    vec2 range = vMetal < 0.145 ? vec2( 0.65, 1.37 ) :
      ( vMetal < 0.16 ? vec2( 0.75, 1.29 ) : vec2( 0.89, 1.09 ) );
    float mineral = mix( range.x, range.y, clamp( ( grit.g - 0.26 ) / 0.49, -0.25, 1.25 ) );
    // Dark sawn granite shows patches of pale feldspar even in shade.
    // Keep the stepped edge lighter than the damp bed beneath it.
    float greyGranite = 1.0 - smoothstep( 0.003, 0.009, abs( vMetal - 0.15 ) );
    float feldspar = smoothstep( 0.52, 0.72, grit.g + 0.24 * ( rain.g - 0.5 ) );
    stone *= 1.0 + greyGranite * ( 0.68 + 0.64 * feldspar + 0.37 * ( blot.g - 0.5 ) - 0.23 * drip );
    stone *= mineral * mineral * ( 1.0 - 0.14 * tread - 0.08 * foot );
  }
  if ( !cut && height < 1.7 && light > 0.21 && chalk > 0.0 && min( slabSpan.x, slabSpan.y ) < 0.06 ) {
    vec2 slab = vStone.xy + vec2( 0.68, 0.46 );
    vec2 piece = floor( slab / vec2( 1.36, 0.92 ) );
    vec2 edgeDist = abs( slab - ( piece + 0.5 ) * vec2( 1.36, 0.92 ) );
    // A joint parallel to a wall must not stain the entire wall.
    vec2 gaps = vec2( 0.68, 0.46 ) - edgeDist + 0.1 * ( 1.0 - smoothstep( 0.0, 0.18, rate ) );
    float seam = min( gaps.x, gaps.y );
    float pit = smoothstep( 0.59, 0.78, grit.g );
    float width = 0.0035 + 0.009 * pit;
    vec2 size = max( 0.7 * slabSpan, vec2( 0.001 ) );
    vec2 coverage = smoothstep( -size, size, gaps + width ) - smoothstep( -size, size, gaps - width );
    coverage *= 1.0 - smoothstep( vec2( 0.022 ), vec2( 0.06 ), slabSpan );
    float joint = 1.0 - ( 1.0 - coverage.x ) * ( 1.0 - coverage.y );
    float block = smoothstep( 0.94, 0.998, max( abs( n.y ), 1.0 - abs( n.y ) ) );
    float paving = chalk * block * ( 1.0 - smoothstep( 0.75, 1.7, height ) );
    float close = 1.0 - smoothstep( 0.022, 0.06, gPixel );
    // A damp margin follows the mortar. The tread itself is abraded grey,
    // with a darker border where the lowest stone meets the path.
    float moss = ( 1.0 - smoothstep( 0.006, 0.055, seam ) ) * smoothstep( 0.28, 0.66, band + run );
    float corner = 1.0 - smoothstep( 0.016, 0.13, max( gaps.x, gaps.y ) );
    moss *= 1.0 - 0.63 * wear;
    moss += 0.64 * corner * ( 1.0 - moss ) * tread;
    stone *= 1.0 - oxide * porous * tread * close * moss * vec3( 0.09, 0.19, 0.35 );
    float edge = 1.0 - smoothstep( 0.14, 0.19, height );
    float slabTone = 0.23 * ( gHash( piece ) - 0.5 );
    stone *= 1.0 - paving * ( 0.30 * tread + 0.32 * edge * wall );
    stone *= 1.0 - paving * ( 0.46 * joint + close * ( slabTone
      + vec3( 0.31, 0.24, 0.38 ) * moss * age ) );
  }
  // Splash darkens the water-absorbing surface of grey stone. Keep it
  // close to the pavement, off the high steps and the scoured treads.
  float wetFoot = wall * ( 1.0 - cover ) * ( 1.0 - smoothstep( 0.43, 0.79, height ) ) * age;
  stone *= 1.0 - ( cut ? 0.29 : 0.53 ) * wetFoot * ( 1.0 - smoothstep( 0.23, 0.44, light ) );
  // Black mica, pale quartz and larger patches of feldspar.
  if ( gGranite() > 0.0 ) {
    float crystal = grit.g;
    float mica = 1.0 - smoothstep( 0.30, 0.46, crystal );
    float quartz = smoothstep( 0.48, 0.65, crystal );
    float contrast = vMetal < 0.06 ? 0.24 : 1.0;
    stone = mix( stone, mix( stone * ( 1.39 - 1.12 * mica ), vec3( 0.93 ), 0.83 * quartz ), contrast * gGranite() );
  }
  // Only a narrow trace of verdigris directly below a bronze casting.
  float wash = smoothstep( 0.1, 0.25, vMetal ) * smoothstep( 0.5, 0.68, blot.r ) * smoothstep( 0.04, 0.25, run );
  stone = mix( stone, light * vec3( 0.55, 0.86, 0.72 ), 0.12 * wash );
  c = mix( stone, bronze, metal );
  // gold does not tarnish, it only gets dusty
  c = mix( c, plain * ( 0.88 + 0.3 * ( blot.r - 0.5 ) + 0.25 * ( grit.g - 0.5 ) ), 0.8 * smoothstep( 0.3, 0.18, plain.b / max( 0.01, plain.r ) ) * smoothstep( 0.3, 0.45, plain.g / max( 0.01, plain.r ) ) * smoothstep( 0.1, 0.22, light ) );
  // what stands out gets rubbed clean
  c = mix( c, plain * ( 1.15 + 0.4 * ( grit.r - 0.5 ) ), 0.85 * smoothstep( 0.85, 0.98, vMetal ) );
  // chisel, casting skin and a hundred years of rain
  vec2 slope = ( grit.ba - 0.5 ) * 0.42 + ( blot.ba - 0.5 ) * 0.2;
  vec2 t = mix( vec2( 0.8, 0.6 ), vec2( 0.6, - 0.8 ), side );
  vec2 dx = dFdx( p ), dy = dFdy( p );
  vec2 span = mix( gFootprint( vec2( mix( dx.x, dx.y, side ), dFdx( w.y ) ), vec2( mix( dy.x, dy.y, side ), dFdy( w.y ) ) ), gFootprint( dx, dy ), top );
  slope = gFilteredSlope( slope * ( 1.0 + 0.52 * raw - 0.38 * marble * ( 1.0 - age ) ), span, 0.012, 0.05 );
  gLean = - mix( vec3( t.x * slope.x, slope.y, t.y * slope.x ), vec3( dot( slope, vec2( 0.8, 0.6 ) ), 0.0, dot( slope, vec2( 0.6, -0.8 ) ) ), top );
}
#else
#ifdef G_PLASTER
/** 1 on the wall, 0 on panes and frames */
float gWall = 1.0;
/** 0 painted last year, 1 never since the war */
float gWorn = 0.5;
/** 1 on fire walls and backs, which nobody paints */
#ifdef G_BACK
float gBack = 1.0;
#else
float gBack = 0.0;
#endif
/** The same walls, with the marks as they were photographed. */
void gPhotographed( inout vec3 c, vec2 at, vec2 ax, vec2 ay, float gLod, vec3 n, float above, float under ) {
  vec4 roam = textureLod( gGrain, at * vec2( 0.017, 0.013 ), gLod - 5.88 );
  // Finish belongs to the house, independent of when it was painted.
  // A fresh float finish has sub-millimetre sand. Only a few houses
  // have roughcast, with coarser mortar also showing through worn plinths.
  float roughcast = 0.0;
#ifdef G_FLOOD
  roughcast = smoothstep( 0.90, 0.99, gHash( vec2( floor( vFlood.z + 0.5 ), 71.0 ) ) );
#endif
  float plinth = smoothstep( 0.9, 0.28, above ) * smoothstep( 0.58, 0.94, gWorn );
  float exposed = max( max( roughcast, plinth ), gBack * 0.15 );
  // The paint is rubbed down within reach, and the float passes over
  // each patch a different number of times. Reuse the weather envelope
  // (grain channel G spans about 23–92 cm) before changing the scale.
  float reach = ( 1.0 - smoothstep( 0.2, 0.65, abs( above - 1.1 ) ) ) * gWorn;
  float worked = smoothstep( 0.24, 0.78, roam.g + 0.22 * reach );
  float scale = mix( 2.6, 1.0, roughcast );
  Scan fine = gScanRaw( S_PLASTER, at * scale, ax * scale, ay * scale );
  Scan old = gScan( S_AGED, at * 0.62, ax * 0.62, ay * 0.62, roam.r );
  // light and dark places of a weathered wall, larger than life and as they are
  vec4 runs = gScanColor( S_RUNS, at * vec2( 0.9, 0.4 ), ax * vec2( 0.9, 0.4 ), ay * vec2( 0.9, 0.4 ), roam.g );
  float foulBlend;
  vec4 foul = gScanColorW( S_MOSSY, at * 0.55, ax * 0.55, ay * 0.55, fract( roam.r + 0.4 ), foulBlend );
  float stain = smoothstep( 1.05, 0.25, dot( foul.rgb, vec3( 0.3, 0.55, 0.15 ) ) ), run = smoothstep( 1.12, 0.55, runs.g );
  float grey = dot( c, vec3( 0.3, 0.55, 0.15 ) );
  float grain = mix( 0.20, 0.31, exposed ) * mix( 1.3, 0.7, worked );
  c *= mix( vec3( 1.0 ), fine.tone, mix( 0.23, 0.31, exposed ) )
     * mix( vec3( 1.0 ), old.tone, mix( 0.022, 0.16, exposed ) );
  c *= mix( vec3( 1.0 ), vec3( 1.03, 1.0, 0.95 ), roam.g );
  vec2 slope = gTile + fine.slope * grain + old.slope * mix( 0.016, 0.14, exposed );
  float open = mix( 1.0, min( fine.open, old.open ), mix( 0.42, 0.74, exposed ) );
  // Render ages by water: soot stays where it is dry, rain washes it down in runs, the foot is splashed and damp
  float eaves = 40.0;
#ifdef G_FLOOD
  eaves = vFlood.w - at.y;
#endif
  float dry = smoothstep( 1.9, - 0.6, eaves - 0.9 - 3.4 * run - 1.6 * ( roam.b - 0.5 ) ) * step( - 1.0, eaves );
  float low = smoothstep( 8.0, 0.4, above - 5.0 * ( stain - 0.3 ) );
  float rain = clamp( 0.45 - 0.55 * dot( n.xz, vec2( 0.83, 0.55 ) ), 0.0, 1.0 ) * ( 1.0 - under );
  float soot = 0.05 + 0.42 * dry * ( 0.45 + 0.75 * run ) + 0.3 * low * stain * ( 1.0 - 0.4 * rain ) + 0.12 * under * ( 0.4 + 0.8 * stain );
  soot += ( 0.2 + 0.34 * gBack ) * run * smoothstep( 0.35, 0.65, roam.a ) + 0.2 * gBack * stain;
  soot *= 0.12 + gWorn;
  float splash = smoothstep( 0.9, 0.06, above - 0.55 * ( stain - 0.35 ) - 0.3 * ( roam.g - 0.5 ) );
  soot += splash * ( 0.14 + 0.3 * gWorn ) * ( 0.45 + 0.9 * stain );
  c *= mix( vec3( 1.0 ), vec3( 0.39, 0.345, 0.285 ), clamp( soot, 0.0, 0.8 ) );
  c = mix( c, vec3( dot( c, vec3( 0.3, 0.55, 0.15 ) ) ), 0.07 * gWorn + 0.12 * gBack );
  // damp climbs to an uneven line; green where it never dries
  float wet = smoothstep( 0.4, 0.8, gWorn );
  float tide = 0.4 + 1.5 * smoothstep( 0.35, 0.7, roam.r ) + 1.3 * ( stain - 0.4 ) - above;
  float damp = wet * smoothstep( - 0.3, 0.25, tide );
  if ( damp > 0.0 ) {
    c *= mix( vec3( 1.0 ), foul.rgb * vec3( 0.86, 0.87, 0.8 ), damp * 0.85 );
    slope += gScanSlopeW( S_MOSSY, at * 0.55, ax * 0.55, ay * 0.55, fract( roam.r + 0.4 ), foulBlend ) * damp * 0.8;
  }
  c = mix( c, vec3( grey * 1.05 ), 0.2 * wet * smoothstep( - 0.4, - 0.1, tide ) * smoothstep( 0.12, - 0.08, tide ) );
  // where damp sits for decades the paint scales off the undercoat, on backs down to the brick
  float loose = tide - 0.7 + 1.5 * ( roam.b - 0.5 ) - 1.1 * ( 1.0 - smoothstep( 0.6, 0.95, gWorn ) );
  float scaly = smoothstep( - 0.25, 0.2, loose ) * step( 0.55, gWorn );
  if ( scaly > 0.0 ) {
    Scan scale = gScan( S_FLAKING, at * 0.9, ax * 0.9, ay * 0.9, fract( roam.g + 0.23 ) );
    float off = smoothstep( 0.9, 0.62, dot( scale.tone, vec3( 0.333 ) ) ) * scaly;
    c = mix( c * mix( vec3( 1.0 ), scale.tone * 0.9, scaly * 0.6 * ( 1.0 - off ) ), mix( vec3( 0.33, 0.315, 0.285 ), c, 0.35 ) * ( 0.5 + 0.8 * dot( scale.tone, vec3( 0.333 ) ) ), off );
    slope = mix( slope, scale.slope, scaly );
    open = min( open, mix( 1.0, scale.open, scaly ) );
  }
  float bare = gBack * smoothstep( 0.42, 0.5, loose + 0.6 * ( stain - 0.4 ) ) * gScanOn[ S_BRICK ];
  if ( bare > 0.0 ) {
    Scan brick = gScanRaw( S_BRICK, at, ax, ay );
    vec3 clay = vec3( 0.25, 0.165, 0.125 ) * brick.tone * ( 1.0 - 0.4 * stain );
    c = mix( c, clay, bare );
    slope = mix( slope, brick.slope, bare );
    open = mix( open, brick.open, bare );
  }
  // what was drawn by hand is never quite level
  slope += ( textureLod( gGrain, at * vec2( 0.043, 0.037 ) + 0.2, gLod - 4.54 ).ba - 0.5 ) * ( 0.03 + 0.06 * gWorn );
  // Resolve the pits between sand grains. One normal/occlusion fetch
  // (no limestone colour), broken up at the sub-millimetre scale. Both
  // footprints follow the float. Centre the darkening so it fades to
  // the same wash when the grains are too small to see.
  float pores = gScanOn[ S_STONE ] * ( 1.0 - smoothstep( 0.00065, 0.0025, gPixel ) );
  if ( pores > 0.0 ) {
    // Keep the zoom constant within the house. Warping the sample by a
    // few millimetres varies spacing gently without moving distant UVs.
    float zoom = mix( 1.23, 0.94, roughcast ) / gScanSize[ S_STONE ];
    // Limewash fills the pores and leaves horizontal brush ridges.
    // Stretch in wall space before rotating into each sample.
    vec2 stroke = mix( vec2( 0.44, 1.35 ), vec2( 1.0 ), roughcast );
    mat2 brush = mat2( stroke.x, 0.0, 0.0, stroke.y );
    mat2 uv = mat2( 0.8, 0.6, 0.6, -0.8 ) * brush * zoom;
    mat2 detail = mat2( 29.0, -17.0, 17.0, 29.0 ) * brush;
    vec4 sand = textureGrad( gGrain, detail * at + roam.rg, detail * ax, detail * ay );
    vec2 offset = roam.gb * 0.044 + ( sand.ba - 0.5 ) * 0.0018;
    vec4 pit = textureGrad( gScanN, vec3( uv * at + offset, float( S_STONE ) ), uv * ax, uv * ay );
    float hollow = max( 0.0, 1.0 - pit.a );
    vec2 lip = mat2( 0.8, 0.6, -0.6, 0.8 ) * clamp( ( 0.5 - pit.rg ) * 5.0, vec2( -1.0 ), vec2( 1.0 ) );
    float finish = mix( 0.75, 1.0, exposed ) * ( 1.0 + 0.33 * roughcast ) * mix( 1.24, 0.74, worked );
    finish *= 1.0 - 0.24 * rain * run - 0.15 * ( 1.0 - gWorn );
    slope += pores * finish * ( lip * ( 0.51 + 0.10 * roughcast + hollow ) + ( sand.ba - 0.5 ) * 0.85 );
    float occlusion = mix( 1.0, exp( -6.5 * hollow ), 0.76 + 0.10 * roughcast );
    c *= mix( 1.0, occlusion * ( mix( 1.57, 1.64, roughcast ) + 1.1 * ( sand.g - 0.5 ) ), min( 1.0, pores * finish ) );
  }
  // The bake maps the 99.5th percentile of absolute slope to 0.9 of
  // gScanLean. Estimate sigma with a Gaussian (2.807 sigma), allowing
  // for the exposed fraction of the plaster normal. Mip averaging removes variance.
  vec2 texels = gFootprint( ax, ay ) * ( 1024.0 * scale / gScanSize[ S_PLASTER ] );
  vec2 lost = 1.0 - 1.0 / max( vec2( 1.0 ), texels * texels );
  float sigma = 0.9 * grain * gScanLean[ S_PLASTER ] / 2.807;
  gSlopeVariance += dot( lost, vec2( sigma * sigma ) );
  c *= mix( 0.6, 1.0, open );
  gLean = - ( abs( n.x ) > abs( n.z ) ? vec3( 0.0, slope.y, slope.x ) : vec3( slope.x, slope.y, 0.0 ) );
}
/**
 * Render ages by water. Under the eaves it stays dry and keeps its soot, further down rain washes it in long fingers,
 * at the foot it is splashed from below and damp from within. Only there does the coat come off.
 */
void gRender( inout vec3 c, vec2 at, vec2 ax, vec2 ay, vec3 n, float above, float under ) {
  float gLod = log2( max( 1e-4, max( length( ax ), length( ay ) ) * 256.0 ) );
  if ( gScanOn[ S_PLASTER ] * gScanOn[ S_AGED ] * gScanOn[ S_MOSSY ] * gScanOn[ S_FLAKING ] > 0.0 ) {
    gPhotographed( c, at, ax, ay, gLod, n, above, under );
    return;
  }
  vec4 broad = textureLod( gGrain, at * 0.071, gLod - 3.82 );
  vec4 grit = gGritLod( at * 0.83, gLod - 0.27 );
  float grey = dot( c, vec3( 0.3, 0.55, 0.15 ) );
  float finger = 0.55 * textureLod( gGrain, vec2( at.x * 0.13, at.y * 0.009 + 0.3 ), gLod - 2.94 ).r
    + 0.3 * textureLod( gGrain, vec2( at.x * 0.57, at.y * 0.017 ), gLod - 0.81 ).r
    + 0.15 * textureLod( gGrain, vec2( at.x * 2.3, at.y * 0.043 + 0.4 ), gLod + 1.2 ).r - 0.5;
  float eaves = 40.0;
#ifdef G_FLOOD
  eaves = vFlood.w - at.y;
#endif
  float dry = smoothstep( 1.6, - 0.8, eaves - 1.3 - 9.0 * finger ) * step( - 1.0, eaves );
  float low = smoothstep( 9.0, 0.5, above - 14.0 * finger );
  // most rain comes from the west and north-west; narrow lanes and courtyards get none
  float rain = clamp( 0.45 - 0.55 * dot( n.xz, vec2( 0.83, 0.55 ) ), 0.0, 1.0 ) * ( 1.0 - under );
  float soot = 0.14 + 0.5 * dry + 0.4 * low * ( 1.0 - 0.4 * rain ) + 0.24 * under;
  float trail = smoothstep( 0.02, 0.2, finger ) * smoothstep( 0.3, 0.7, textureLod( gGrain, vec2( at.x * 0.09, at.y * 0.031 + 0.7 ), gLod - 3.47 ).r );
  soot += ( 0.34 + 0.3 * gBack ) * trail - 0.16 * rain * smoothstep( 0.0, - 0.16, finger );
  soot *= 0.1 + gWorn;
  // the street splashes knee-high
  float splash = smoothstep( 0.75, 0.05, above - 0.45 * ( grit.r - 0.5 ) - 0.9 * finger );
  soot += splash * ( 0.16 + 0.24 * gWorn ) * ( 0.7 + 0.6 * grit.g );
  c *= mix( vec3( 1.0 ), vec3( 0.36, 0.335, 0.3 ), clamp( soot, 0.0, 0.8 ) );
  c = mix( c, vec3( dot( c, vec3( 0.3, 0.55, 0.15 ) ) ), 0.25 * gWorn );
  c *= 1.0 + 0.07 * ( grit.r - 0.5 ) + 0.09 * ( broad.g - 0.5 );
  // damp climbs to an uneven line and leaves salt there
  float wet = smoothstep( 0.45, 0.8, gWorn );
  float tide = 0.3 + 1.3 * smoothstep( 0.35, 0.7, textureLod( gGrain, vec2( at.x * 0.061, 0.37 ), gLod - 4.04 ).r ) + 1.2 * ( broad.r - 0.5 ) + 0.5 * ( textureLod( gGrain, at * vec2( 0.31, 0.19 ), gLod - 1.69 ).r - 0.5 ) + 0.3 * ( grit.r - 0.5 ) - above;
  c *= mix( vec3( 1.0 ), vec3( 0.76, 0.755, 0.72 ), wet * smoothstep( - 0.25, 0.2, tide ) );
  c = mix( c, vec3( grey * 1.08 ), 0.22 * wet * smoothstep( - 0.4, - 0.1, tide ) * smoothstep( 0.12, - 0.08, tide ) );
  // scrawls rolled over in a paint that never quite matches
  float lot = at.x / 6.5 + 17.0 * gWorn, piece = floor( lot );
  float dice = gHash( vec2( piece, 31.0 + floor( 97.0 * gWorn ) ) );
  vec2 inset = vec2( ( abs( fract( lot ) - 0.5 ) - 0.12 - 0.3 * gHash( vec2( piece, 3.0 ) ) ) * 6.5, abs( above - 1.35 ) - 0.55 - 0.4 * gHash( vec2( piece, 9.0 ) ) ) + 0.05 * ( grit.rg - 0.5 );
  c *= 1.0 + ( dice > 0.93 ? - 0.07 : 0.08 ) * step( 0.84, dice ) * ( 1.0 - gBack ) * smoothstep( 0.02, - 0.02, max( inset.x, inset.y ) );
  // where damp sits for decades the paint scales off the grey undercoat, on backs down to the brick
  float loose = tide - 0.55 + 1.3 * ( broad.b - 0.5 ) + 0.3 * ( grit.r - 0.5 ) + 0.12 * ( grit.g - 0.5 ) - 1.1 * ( 1.0 - smoothstep( 0.6, 0.95, gWorn ) );
  float off = smoothstep( 0.0, 0.05, loose ) * step( 0.6, gWorn );
  float rim = smoothstep( - 0.07, 0.0, loose ) * step( 0.6, gWorn ) - off;
  vec3 coat = mix( vec3( 0.33, 0.315, 0.285 ), c, 0.3 ) * ( 0.84 + 0.32 * grit.g );
  float bare = gBack * smoothstep( 0.4, 0.46, loose );
  if ( bare > 0.0 ) {
    vec2 brick = vec2( at.x * 3.85, at.y * 13.3 );
    brick.x += 0.5 * mod( floor( brick.y ), 2.0 );
    vec2 q = abs( fract( brick ) - 0.5 );
    float joint = max( smoothstep( 0.42, 0.48, q.x ), smoothstep( 0.33, 0.45, q.y ) ) * ( 1.0 - smoothstep( 0.02, 0.06, gPixel ) );
    vec3 clay = mix( vec3( 0.23, 0.16, 0.125 ), vec3( 0.3, 0.235, 0.19 ), gHash( floor( brick ) ) ) * ( 0.75 + 0.5 * grit.g );
    // old mortar clouds the bricks
    clay = mix( clay, coat, max( joint, 0.65 * smoothstep( 0.4, 0.6, broad.g ) ) );
    coat = mix( coat, clay, bare );
  }
  c = mix( c, coat, off );
  c *= 1.0 + 0.1 * rim - 0.16 * smoothstep( 0.1, 0.0, loose ) * off;
  // the float left long waves and strokes, the mortar is sandy
  float close = 1.0 - smoothstep( 0.05, 0.14, gPixel );
  vec4 stroke = textureLod( gGrain, vec2( at.x * 0.29 + at.y * 0.07, at.y * 0.41 ), gLod - 1.29 );
  vec4 sand = textureGrad( gGrain, at * 2.3, ax * 2.3, ay * 2.3 );
  vec2 slope = ( textureLod( gGrain, at * vec2( 0.043, 0.037 ) + 0.2, gLod - 4.54 ).ba - 0.5 ) * ( 0.16 + 0.2 * gWorn ) + ( textureLod( gGrain, at * vec2( 0.017, 0.014 ) + 0.6, gLod - 5.88 ).ba - 0.5 ) * 0.22 + ( ( stroke.ba - 0.5 ) * 0.055 + ( grit.ba - 0.5 ) * 0.075 ) * close + gFilteredSlope( ( sand.ba - 0.5 ) * 0.13, gFootprint( ax, ay ), 0.012, 0.04 );
  slope += ( grit.ba - 0.5 ) * 1.6 * rim * close;
  gLean = - ( abs( n.x ) > abs( n.z ) ? vec3( 0.0, slope.y, slope.x ) : vec3( slope.x, slope.y, 0.0 ) );
}
#endif
#ifdef G_TIMBER
/** how much the stone drawn here is polished */
float gPolish = 0.0;
/** Polished stone: dark ones are granite full of crystals, coloured ones marble with veins. */
void gStonework( inout vec3 c, vec2 at, float above ) {
  float most = max( c.r, max( c.g, c.b ) ), tint = ( most - min( c.r, min( c.g, c.b ) ) ) / max( most, 0.004 );
  vec4 cloud = texture( gGrain, at * 0.23 );
  float marble = smoothstep( 0.25, 0.42, tint ), near = 1.0 - smoothstep( 0.004, 0.013, gPixel );
  vec3 stone = c * ( 0.8 + 0.4 * cloud.r );
  if ( marble < 1.0 && near > 0.0 ) {
    // Two interlocking fields of dark minerals and sparse pale crystals.
    // The 256-wide grit channel has a 1–4 texel grain. Filter it with the
    // footprint on the slab, including oblique views near the glass.
    float lod = log2( max( .001, gPixel * 512. ) );
    float mica = textureLod( gGrain, at * 2., lod ).g;
    float quartz = textureLod( gGrain, mat2( 2.8, 2.1, -2.1, 2.8 ) * at, lod + .81 ).g;
    vec3 cut = stone * ( .78 + .44 * mica ) + .009 * smoothstep( .68, .95, quartz ) * ( .4 + mica );
    stone = mix( stone, cut, near * ( 1. - marble ) );
  }
  if ( marble > 0.0 ) {
    vec2 bend = at + 0.34 * ( texture( gGrain, at * 0.11 ).ba - 0.5 ) + 0.09 * ( cloud.ba - 0.5 );
    float v = texture( gGrain, bend * vec2( 0.21, 0.37 ) ).r, fine = texture( gGrain, bend.yx * vec2( 0.9, 0.55 ) ).g;
    float vein = smoothstep( 0.035, 0.0, abs( v - 0.5 ) ) * 0.7 + smoothstep( 0.03, 0.0, abs( fine - 0.52 ) ) * 0.4;
    stone = mix( stone, mix( stone * ( 0.55 + 0.9 * fine ), stone * 2.2 + 0.05, vein * ( 0.35 + 0.65 * cloud.g ) ), marble );
  }
  // dust and splashes at the foot
  float dust = 0.22 * smoothstep( 0.5, 0.0, above ) * ( 0.4 + cloud.g );
  c = mix( stone, vec3( 0.2, 0.185, 0.165 ), dust * 0.5 );
  gPolish = 1.0 - 0.75 * dust;
}
#endif
void gExposedPatina( inout vec3 c, vec3 w, vec3 n, float above, float seen ) {
#ifdef G_PLASTER
  vec3 clean = c;
#endif
  bool alongZ = abs( n.x ) > abs( n.z );
  float side = alongZ ? w.z : w.x;
  vec2 wx = dFdx( w.xz ), wy = dFdy( w.xz );
#ifdef G_PLASTER
  vec2 wallAt = vec2( side, w.y ), wallAx = dFdx( wallAt ), wallAy = dFdy( wallAt );
  if ( abs( n.y ) < 0.3 ) {
#if defined( G_BACK ) && defined( G_FLOOD )
    gWorn = 0.4 + 0.6 * gHash( vec2( floor( vFlood.z + 0.5 ), 5.0 ) );
#endif
    if ( gWall > 0.0 ) gRender( c, wallAt, wallAx, wallAy, n, above, smoothstep( 0.55, 0.15, seen ) );
    c = mix( clean * ( 1.0 - 0.1 * gWorn ), c, gWall );
    // the whitest lime is off-white after a year in the street
    c *= 1.0 - 0.18 * smoothstep( 0.45, 0.8, dot( c, vec3( 0.3, 0.6, 0.1 ) ) );
    gLean *= gWall;
    gSlopeVariance *= gWall * gWall;
    return;
  }
#endif
#if defined( G_TIMBER ) && defined( USE_MAP )
  // Menu cases and taped notices share the existing street reflection.
  if ( vMapUv.x > 704./1024. && vMapUv.x < 832./1024. && vMapUv.y > 128./704. && vMapUv.y < 256./704. ) {
    gPolish = .78;
    return;
  }
#endif
  // some houses were painted last year, others long ago
  float ageLod = log2( max( 1e-4, max( length( wx ), length( wy ) ) * 256.0 * 0.0061 ) );
  float grey = dot( c, vec3( 0.3, 0.55, 0.15 ) );
  // Light ashlar, balusters and carved trim. unify() also gives untextured
  // materials a 1x1 white map and non-buildings a zero building number.
#if defined( G_FLOOD ) && !defined( G_PANES ) && !defined( G_TIMBER ) && !defined( G_PLASTER )
  bool masonry = vFlood.z > 0.5;
#ifdef USE_MAP
  masonry = masonry && textureSize( map, 0 ).x == 1;
#endif
  if ( masonry ) c *= 1.0 - 0.17 * smoothstep( 0.55, 0.85, min( c.g, c.r ) ) * smoothstep( 0.24, 0.49, c.b );
#endif
  if ( abs( n.y ) < 0.93 ) {
    if ( n.y > 0.25 ) {
      float age = smoothstep( 0.3, 0.72, textureLod( gGrain, w.xz * 0.0061, ageLod ).r );
      vec4 broad = texture( gGrain, vec2( side, w.y ) * 0.071 );
      vec4 grit = gGrit( vec2( side, w.y ) * 0.83 );
      // rain runs down: narrow, far-reaching streaks that begin and end softly
      float run = texture( gGrain, vec2( side * 0.61, w.y * 0.021 ) ).r * 0.6 + texture( gGrain, vec2( side * 2.3, w.y * 0.047 + 0.4 ) ).r * 0.4;
      // none where the sky is out of sight, in passages and arcades
      float streak = smoothstep( 0.48, 0.7, run ) * smoothstep( 0.3, 0.6, broad.r ) * smoothstep( 0.03, 0.2, seen );
      // sloping roofs shed most of it: one even film of soot, faint runs down the slope
      float tile = step( c.g, c.r );
      c *= 1.0 - ( 0.06 + 0.12 * age ) - 0.09 * streak * ( 0.4 + 0.6 * age );
      c *= 1.0 + 0.12 * ( grit.r - 0.5 ) + 0.1 * ( broad.g - 0.5 );
      c = mix( c, vec3( grey ), 0.1 * age );
      // algae and moss keep to the slopes that face north or lie in the shade, thickest down by the gutter; copper kills them
      float north = smoothstep( 0.1, 0.6, - n.z ) * 0.65 + 0.35 * smoothstep( 0.8, 0.4, seen );
      c = mix( c, vec3( 0.13, 0.13, 0.085 ), 0.34 * north * ( 0.35 + 0.65 * age ) * tile * smoothstep( 0.25, 0.8, grit.r * 0.6 + grit.g * 0.4 ) * step( 7.0, above ) );
      // the battens sag between the rafters
      vec2 sag = ( texture( gGrain, w.xz * 0.031 ).ba - 0.5 ) * 0.42;
      gLean = vec3( ( grit.b - 0.5 ) * 0.3 + sag.x + gLaid.x, 0.0, ( grit.a - 0.5 ) * 0.3 + sag.y + gLaid.y );
      if ( gScanOn[ S_MOSSY ] * gScanOn[ S_RUNS ] > 0.0 ) {
        vec3 rise = normalize( vec3( 0.0, 1.0, 0.0 ) - n * n.y ), along = cross( rise, n );
        vec2 at = vec2( dot( w, along ), dot( w, rise ) ), ax = dFdx( at ), ay = dFdy( at );
        vec4 roam = texture( gGrain, at * vec2( 0.021, 0.017 ) );
        // lichen in crusts, and what the rain has brought down
        vec4 crust = gScanColor( S_MOSSY, at * 0.8, ax * 0.8, ay * 0.8, roam.r ), wash = gScanColor( S_RUNS, at * vec2( 0.8, 0.35 ), ax * vec2( 0.8, 0.35 ), ay * vec2( 0.8, 0.35 ), roam.g );
        float lies = tile * ( 0.25 + 0.6 * north + 0.25 * age ), metal = 1.0 - tile;
        c *= mix( vec3( 1.0 ), crust.rgb * vec3( 0.98, 1.0, 0.95 ), min( 0.8, lies ) ) * mix( 1.0, wash.g, 0.35 + 0.35 * age );
        gLean = gLean * 0.4 - along * gTile.x - rise * gTile.y;
      }
      c *= gGap;
#if defined( G_TIMBER ) && defined( USE_MAP )
    } else if ( vMapUv.x > 0.875 && vMapUv.y < 128. / 704. ) {
      // polished stone, on the sheet of trims (shopTextures.ts)
      gStonework( c, vec2( side, w.y ), above );
    } else if ( gScanOn[ S_WOOD ] > 0.0 && vMapUv.x < 0.4375 && vMapUv.y > 128. / 704. && ( vMapUv.y < 576. / 704. || vMapUv.x < 0.375 ) ) {
      // joinery on the sheet of trims (shopTextures.ts): the grain of the wood under many coats of paint, which wears off where hands and feet get to it
      vec2 at = vec2( side, w.y ), ax = dFdx( at ), ay = dFdy( at );
      Scan wood = gScan( S_WOOD, at, ax, ay, texture( gGrain, at * vec2( 0.09, 0.02 ) ).r );
      vec4 foul = gScanColor( S_MOSSY, at * 0.8, ax * 0.8, ay * 0.8, 0.3 );
      float worn = 0.12 + 0.4 * smoothstep( 0.8, 0.0, above ), stain = smoothstep( 1.05, 0.25, dot( foul.rgb, vec3( 0.3, 0.55, 0.15 ) ) );
      c *= mix( vec3( 1.0 ), wood.tone, worn ) * ( 1.0 - 0.45 * stain * smoothstep( 0.7, 0.0, above ) - 0.08 * stain );
      vec2 slope = wood.slope * ( 0.16 + 0.35 * worn );
      gLean = - ( alongZ ? vec3( 0.0, slope.y, slope.x ) : vec3( slope.x, slope.y, 0.0 ) ) * ( 1.0 - abs( n.y ) );
#endif
    } else if ( gScanOn[ S_STONE ] * gScanOn[ S_RUNS ] * gScanOn[ S_MOSSY ] > 0.0 ) {
      float age = smoothstep( 0.3, 0.72, textureLod( gGrain, w.xz * 0.0061, ageLod ).r );
      float under = smoothstep( 0.55, 0.15, seen );
      vec2 at = vec2( side, w.y ), ax = dFdx( at ), ay = dFdy( at );
      vec4 roam = texture( gGrain, at * vec2( 0.017, 0.013 ) );
      // what has a colour of its own is painted or metal: little shows through that
      float bare = 1.0 - smoothstep( 0.25, 0.6, ( max( c.r, max( c.g, c.b ) ) - min( c.r, min( c.g, c.b ) ) ) / max( 0.02, max( c.r, max( c.g, c.b ) ) ) ) * 0.7;
      // Only tagged stone members in the walking view. Retain the two scan
      // arrays, and the original scan pair on the map and on other materials.
#ifdef G_MINERAL
      Scan face;
      Scan pits = gScanNone;
      if ( isOrthographic ) {
        face = gScan( S_STONE, at, ax, ay, roam.r );
        pits = gScanRaw( S_AGED, at * 0.8, ax * 0.8, ay * 0.8 );
      } else {
        float detail = 1.0 - smoothstep( 0.004, 0.014, gPixel );
#if G_MINERAL == ${rock.rubble}
        if ( gScanOn[ S_RELIEF ] > 0.0 ) {
          vec3 eye = normalize( cameraPosition - w );
          vec2 view = vec2( alongZ ? eye.z : eye.x, eye.y ) / max( .55, abs( dot( eye, n ) ) );
          face = gRelief( true, false, at, ax, ay, view );
          // Brown-grey rubble below the pale remnants of lime render.
          float value = max( .12, .85 + ( face.tone.r - .85 ) * 1.64 );
          face.tone = value * vec3( .308, .309, .348 );
          face.slope *= .65;
        } else {
          face = gScan( S_STONE, at * 2.1, ax * 2.1, ay * 2.1, roam.r );
        }
        if ( detail < 1.0 ) pits = gScanRaw( S_AGED, at * 0.8, ax * 0.8, ay * 0.8 );
        if ( detail > 0.0 ) {
          // Quiet matrix between pebbles, fine shell fragments, or the
          // horizontal beds of sandstone. Keep the measured slope direction.
          vec2 k = vec2( 0.66, 0.81 );
          Scan grain = gScanRaw( S_STONE, at * k + 0.17, ax * k, ay * k );
          grain.tone *= clamp( 1.0 + ( grain.up - 0.5 ) * 1.3, 0.52, 1.4 );
          grain.slope *= vec2( 0.53 );
          pits = gScanMix( pits, grain, detail );
        }
#elif G_MINERAL == ${rock.conglomerate} || G_MINERAL == ${rock.fineAggregate}
        if ( gScanOn[ S_RELIEF ] > 0.0 ) {
          vec3 eye = normalize( cameraPosition - w );
          vec2 view = vec2( alongZ ? eye.z : eye.x, eye.y ) / max( .55, abs( dot( eye, n ) ) );
#if G_MINERAL == ${rock.fineAggregate}
          face = gStoneCuts( at, ax, ay, true, true, view );
#else
          face = gStoneCuts( at, ax, ay, true, false, view );
#endif
          // Cool slate, ochre and cream inclusions. Hold the matrix
          // neutral between them and leave the socket walls in shade.
          float value = face.tone.r;
          float ochre = smoothstep( 1.06, 1.26, value ) * ( 1. - smoothstep( 1.26, 1.55, value ) );
          face.tone *= mix( vec3( .81, .97, 1.27 ), vec3( 1. ), smoothstep( .38, .94, value ) );
          face.tone *= mix( vec3( 1. ), vec3( 1.19, .94, .62 ), ochre );
#if G_MINERAL == ${rock.fineAggregate}
          face.tone = mix( vec3( 1. ), face.tone, .84 ) * vec3( 1.025, 1., .89 );
          // Ochre slabs are bare too. Their colour alone would otherwise
          // give them the low contrast intended for a painted surface.
          bare = .72;
          face.slope *= .35;
#else
          face.slope *= .65;
#endif
        } else {
          face = gScan( S_STONE, at * 2.1, ax * 2.1, ay * 2.1, roam.r );
        }
        if ( detail < 1.0 ) pits = gScanRaw( S_AGED, at * 0.8, ax * 0.8, ay * 0.8 );
        if ( detail > 0.0 ) {
          vec2 k = vec2( 1.7 );
          Scan grain = gScanRaw( S_STONE, at * k + 0.17, ax * k, ay * k );
          grain.tone *= clamp( 1.0 + ( grain.up - 0.5 ) * 1.3, 0.52, 1.4 );
          grain.slope *= vec2( 0.30 );
          pits = gScanMix( pits, grain, detail );
        }
#elif G_MINERAL == ${rock.granite}
        if ( gScanOn[ S_GRANITE ] > 0.0 ) {
          face = gStoneCuts( at, ax, ay, false, false, vec2( 0. ) );
        } else {
          face = gScan( S_STONE, at * 2.1, ax * 2.1, ay * 2.1, roam.r );
          face.tone = mix( vec3( 1.0 ), face.tone, 0.78 );
          face.slope *= 0.61;
          // Slower variations follow bedding. The geometry already carries
          // the tone of each stone, and the wall runoff pass below adds soot.
          vec2 bed = vec2( 1.2, 1.5 );
          vec4 veins = gScanColorRaw( S_AGED, at * bed, ax * bed, ay * bed );
          face.tone *= clamp( 1.0 + ( veins.a - 0.52 ) * 0.46, 0.68, 1.26 );
          if ( detail < 1.0 ) pits = gScanRaw( S_AGED, at * 0.8, ax * 0.8, ay * 0.8 );
          if ( detail > 0.0 ) {
            vec2 k = vec2( 0.66, 0.81 );
            Scan grain = gScanRaw( S_STONE, at * k + 0.17, ax * k, ay * k );
            grain.tone *= clamp( 1.0 + ( grain.up - 0.5 ) * 1.3, 0.52, 1.4 );
            grain.slope *= vec2( 0.53 );
            pits = gScanMix( pits, grain, detail );
          }
        }
#else
#if G_MINERAL == ${rock.sandstone}
        float scale = 1.75;
#else
        float scale = 2.1;
#endif
        face = gScan( S_STONE, at * scale, ax * scale, ay * scale, roam.r );
        face.tone = mix( vec3( 1.0 ), face.tone, 0.78 );
        face.slope *= 0.61;
        // Slower variations follow bedding. The geometry already carries
        // the tone of each stone, and the wall runoff pass below adds soot.
#if G_MINERAL == ${rock.sandstone}
        vec2 bed = vec2( 0.51, 2.7 );
        vec4 veins = gScanColorRaw( S_AGED, at * bed, ax * bed, ay * bed );
        face.tone *= clamp( 1.0 + ( veins.a - 0.52 ) * 0.69, 0.68, 1.26 );
#else
        vec2 bed = vec2( 1.2, 1.5 );
        vec4 veins = gScanColorRaw( S_AGED, at * bed, ax * bed, ay * bed );
        face.tone *= clamp( 1.0 + ( veins.a - 0.52 ) * 0.46, 0.68, 1.26 );
#endif
        if ( detail < 1.0 ) pits = gScanRaw( S_AGED, at * 0.8, ax * 0.8, ay * 0.8 );
        if ( detail > 0.0 ) {
          // Quiet matrix between pebbles, fine shell fragments, or the
          // horizontal beds of sandstone. Keep the measured slope direction.
#if G_MINERAL == ${rock.sandstone}
          vec2 k = vec2( 0.24, 0.74 );
          vec2 slopeScale = vec2( 0.36, 0.72 );
#else
          vec2 k = vec2( 0.66, 0.81 );
          vec2 slopeScale = vec2( 0.53 );
#endif
          Scan grain = gScanRaw( S_STONE, at * k + 0.17, ax * k, ay * k );
          grain.tone *= clamp( 1.0 + ( grain.up - 0.5 ) * 1.3, 0.52, 1.4 );
          grain.slope *= slopeScale;
          pits = gScanMix( pits, grain, detail );
        }
#endif
      }
#else
      Scan face = gScan( S_STONE, at, ax, ay, roam.r );
      Scan pits = gScanRaw( S_AGED, at * 0.8, ax * 0.8, ay * 0.8 );
#endif
      vec4 runs = gScanColor( S_RUNS, at * vec2( 1.2, 0.5 ), ax * vec2( 1.2, 0.5 ), ay * vec2( 1.2, 0.5 ), roam.g );
      vec4 foul = gScanColor( S_MOSSY, at * 0.55, ax * 0.55, ay * 0.55, fract( roam.r + 0.4 ) );
      float stain = smoothstep( 1.05, 0.25, dot( foul.rgb, vec3( 0.3, 0.55, 0.15 ) ) ), run = smoothstep( 1.12, 0.55, runs.g );
      c *= mix( vec3( 1.0 ), face.tone * mix( vec3( 1.0 ), pits.tone, 0.3 + 0.3 * age ), bare );
      float dirt = ( 0.12 + 0.22 * age ) * stain + ( 0.16 + 0.24 * age ) * run * smoothstep( 0.03, 0.2, seen ) * smoothstep( 0.3, 0.6, roam.a ) + 0.1 * under * ( 0.4 + 0.8 * stain ) + 0.25 * smoothstep( - 0.2, - 0.7, n.y );
      float damp = smoothstep( 0.25, - 0.45, above - 0.5 * stain - 0.6 * roam.r - 0.25 * age );
      dirt += damp * ( 0.1 + 0.35 * stain );
      c *= mix( vec3( 1.0 ), vec3( 0.4, 0.36, 0.31 ), min( 0.8, dirt ) );
      c = mix( c, vec3( grey ), 0.12 * age );
      c = mix( c, c * mix( foul.rgb, vec3( dot( foul.rgb, vec3( 0.333 ) ) ), 0.5 ), damp * 0.5 * bare );
      c *= gGap;
      vec2 slope = gTile + ( face.slope * 1.5 + pits.slope * ( 0.6 + 0.4 * age ) ) * bare;
      c *= mix( 1.0, face.open * pits.open, 0.4 * bare );
      gLean = - ( alongZ ? vec3( 0.0, slope.y, slope.x ) : vec3( slope.x, slope.y, 0.0 ) ) * ( 1.0 - abs( n.y ) );
    } else {
      float under = smoothstep( 0.55, 0.15, seen );
      float age = smoothstep( 0.3, 0.72, textureLod( gGrain, w.xz * 0.0061, ageLod ).r );
      vec4 broad = texture( gGrain, vec2( side, w.y ) * 0.071 );
      vec4 grit = gGrit( vec2( side, w.y ) * 0.83 );
      float run = texture( gGrain, vec2( side * 0.61, w.y * 0.021 ) ).r * 0.6 + texture( gGrain, vec2( side * 2.3, w.y * 0.047 + 0.4 ) ).r * 0.4;
      float streak = smoothstep( 0.48, 0.7, run ) * smoothstep( 0.3, 0.6, broad.r ) * smoothstep( 0.03, 0.2, seen );
      float soot = smoothstep( 0.42, 0.72, broad.r * 0.75 + grit.r * 0.25 );
      float dirt = ( 0.19 + 0.2 * age ) * soot + ( 0.24 + 0.22 * age ) * streak + 0.18 * under * ( 0.4 + 0.6 * broad.r ) + 0.25 * smoothstep( - 0.2, - 0.7, n.y );
      // splashed foot and rising damp with a ragged edge
      float damp = smoothstep( 0.2, - 0.5, above - 1.7 * broad.g - 0.9 * grit.r - 0.5 * age );
      dirt += damp * ( 0.17 + 0.22 * grit.r );
      c *= mix( vec3( 1.0 ), vec3( 0.4, 0.36, 0.31 ), min( 0.8, dirt ) );
      // washed out and blotchy
      c = mix( c, vec3( grey ), 0.2 * age * broad.r );
      c *= 1.0 + 0.2 * ( grit.r - 0.5 ) + 0.16 * ( broad.g - 0.5 ) + 0.12 * ( grit.g - 0.5 );
      c = mix( c, c * vec3( 0.7, 0.8, 0.54 ), damp * under * 0.2 );
      // lime blooms above the damp
      float tide = smoothstep( 0.0, 0.25, above - 1.7 * broad.g - 0.9 * grit.r - 0.5 * age ) * smoothstep( 0.6, 0.25, above - 1.7 * broad.g - 0.9 * grit.r - 0.5 * age );
      c = mix( c, vec3( grey * 1.18 ), 0.3 * age * tide );
#ifdef G_FLOOD
      if ( vFlood.z > 0.5 && gPixel < 0.14 ) {
        float close = 1.0 - smoothstep( 0.05, 0.14, gPixel );
        // mortar was drawn by hand: long waves, strokes of the float, sand
        vec4 wave = texture( gGrain, vec2( side, w.y ) * vec2( 0.043, 0.037 ) + 0.2 );
        vec4 stroke = texture( gGrain, vec2( side * 0.29 + w.y * 0.07, w.y * 0.41 ) );
        vec4 sand = texture( gGrain, vec2( side, w.y ) * 2.3 );
        vec2 slope = ( wave.ba - 0.5 ) * 0.1 + ( stroke.ba - 0.5 ) * 0.05 * close + ( grit.ba - 0.5 ) * 0.08 * close + ( sand.ba - 0.5 ) * 0.14 * ( 1.0 - smoothstep( 0.012, 0.04, gPixel ) );
        gLean = - ( alongZ ? vec3( 0.0, slope.y, slope.x ) : vec3( slope.x, slope.y, 0.0 ) );
      }
#endif
    }
  } else {
    if ( n.y < 0.0 ) c *= 0.8;
    else if ( above > 1.0 ) {
      float age = smoothstep( 0.3, 0.72, textureLod( gGrain, w.xz * 0.0061, ageLod ).r );
      vec4 broad = texture( gGrain, w.xz * 0.047 );
      vec4 grit = gGrit( w.xz * 0.43 );
      // Aerial photos show flat roofs in one tone each: dust settles evenly and gravel hides the rest.
      // It only gathers, and stays damp enough for algae, where walls and parapets keep sun and wind away.
      float copper = step( c.r * 1.06, c.g );
      float bright = smoothstep( 0.4, 0.75, grey );
      vec4 wide = texture( gGrain, w.xz * 0.0137 + 0.3 );
      c *= mix( vec3( 1.0 ), vec3( 0.84, 0.82, 0.78 ), ( 0.3 + 0.7 * age ) * ( 1.0 - 0.5 * bright ) );
      c *= 1.0 + ( 0.1 * ( wide.r - 0.5 ) + 0.07 * ( broad.r - 0.5 ) + 0.05 * ( grit.r - 0.5 ) ) * ( 1.0 - 0.6 * bright );
      float corner = smoothstep( 0.82, 0.45, seen ) * ( 0.6 + 0.8 * ( grit.r - 0.3 ) );
      c *= 1.0 - 0.16 * corner;
      c = mix( c, grey * vec3( 0.78, 0.82, 0.6 ), 0.22 * corner * ( 1.0 - copper ) * ( 1.0 - bright ) * smoothstep( 0.35, 0.65, broad.g ) );
      gLean = - vec3( gTile.x + gLaid.x * 0.4, 0.0, gTile.y + gLaid.y * 0.4 );
      c *= gGap;
    } else {
#if defined( G_PAVED )
      if ( gScanOn[ S_GUSS ] > 0.0 ) {
        return;
      }
#elif defined( USE_MAP ) && ( defined( G_LAWN ) || defined( G_PATH ) || defined( G_SOIL ) || defined( G_CONCRETE ) )
      if ( gScanOn[ S_LAWN ] * gScanOn[ S_PATH ] * gScanOn[ S_SOIL ] * gScanOn[ S_GUSS ] > 0.0 ) {
        // the drawing gives only its mean
        c *= textureLod( map, vMapUv, 12.0 ).rgb / max( texture( map, vMapUv ).rgb, vec3( 0.004 ) );
        vec2 p = w.xz, ax = dFdx( p ), ay = dFdy( p );
        vec4 roam = texture( gGrain, p * 0.019 );
        Scan s;
#if defined( G_LAWN )
        vec4 turf = gTurf( p );
        s = gScan( S_LAWN, p, ax, ay, roam.r );
        // The mean grass texture already includes dark roots. Viewed
        // obliquely the tips cover most of them. Reserve the darker
        // overhead colour for views near the orthophoto angle.
        float away = distance( w, cameraPosition );
        vec3 tips = vec3( 0.425, 0.48, 0.155 );
        vec3 grass = isOrthographic
          ? mix( vec3( 0.354, 0.422, 0.226 ), vec3( 0.246, 0.29, 0.209 ), smoothstep( 0.32, 1.0, viewMatrix[ 1 ].z ) )
          : mix( tips, vec3( 0.42, 0.465, 0.11 ), gBlades * ( 1.0 - smoothstep( 5.0, 15.0, away ) ) );
        s.tone = mix( vec3( 1.0 ), s.tone, 0.85 );
        c *= grass * turf.rgb * s.tone;
        // The height scan supplies the interstices when the projected
        // blades are subpixel. Its mip levels filter the relief in distance.
        if ( ! isOrthographic ) c *= clamp( 1.0 + ( s.up - 0.5 ) * 1.3, 0.46, 1.4 );
        s.slope *= isOrthographic ? 0.35 : 0.64;
        float bare = smoothstep( 0.35, 0.75, turf.a + 0.9 * ( 0.5 - s.up ) ) * 0.72;
        if ( bare > 0.0 ) {
          Scan earth = gScan( S_SOIL, p, ax, ay, roam.g );
          c = mix( c, vec3( 0.15, 0.118, 0.085 ) * earth.tone, bare );
          s = gScanMix( s, earth, bare );
        }
#elif defined( G_PATH )
        s = gScan( S_PATH, p, ax, ay, roam.r );
        Scan loose = gScan( S_GRAVEL, p * 0.8, ax * 0.8, ay * 0.8, roam.g );
        // walkers push the loose stones to the sides, and rain leaves its marks
        float lies = smoothstep( 0.5, 0.75, texture( gGrain, p * 0.13 ).r + 0.35 * ( loose.up - 0.5 ) ) * 0.75;
        s = gScanMix( s, loose, lies );
        vec4 trace = gScanColor( S_GUSS, p * 0.6, ax * 0.6, ay * 0.6, roam.b );
        c *= vec3( 0.72, 0.69, 0.63 ) * s.tone * mix( vec3( 1.0 ), trace.rgb * trace.rgb, 0.7 ) * ( 0.9 + 0.3 * ( roam.r - 0.5 ) );
#elif defined( G_SOIL )
        s = gScan( S_SOIL, p, ax, ay, roam.r );
        c *= vec3( 0.8, 0.74, 0.66 ) * s.tone;
#else
        s = gScan( S_GUSS, p, ax, ay, roam.r );
        // poured years ago: a third of the light, not the half that fresh concrete throws back
        c *= vec3( 0.68, 0.665, 0.63 ) * s.tone * s.tone;
        s.slope *= 0.6;
#endif
        c *= mix( 0.6, 1.0, s.open );
        gLean = - vec3( s.slope.x, 0.0, s.slope.y );
        return;
      }
#endif
      // trodden and driven over: broad stains, spills, chewing gum
      vec4 broad = texture( gGrain, w.xz * 0.047 );
      vec4 grit = gGrit( w.xz * 0.43 );
      float worn = smoothstep( 0.4, 0.68, broad.r * 0.7 + grit.r * 0.3 );
      c *= 1.0 - 0.24 * worn - 0.16 * smoothstep( 0.52, 0.86, grit.r ) + 0.08 * ( grit.g - 0.5 );
      // spills run out and dry with a dark rim
      vec4 wide = texture( gGrain, w.xz * 0.31 + 0.7 );
      float spill = wide.r * 0.7 + broad.g * 0.3;
      c *= 1.0 - 0.13 * smoothstep( 0.6, 0.63, spill ) - 0.16 * smoothstep( 0.014, 0.0, abs( spill - 0.61 ) ) * gClose;
      for ( int k = 0; k < 2; k ++ ) {
        vec2 spot = w.xz * ( k == 0 ? 1.9 : 3.3 ) + float( k ) * 0.37, cell = floor( spot );
        float at = gHash( cell );
        float gum = smoothstep( 0.075, 0.045, length( fract( spot ) - 0.2 - 0.6 * vec2( gHash( cell + 7.0 ), gHash( cell + 13.0 ) ) ) ) * step( 0.72, at );
        c *= 1.0 - gClose * gum * ( at > 0.92 ? - 0.2 : 0.34 );
      }
#ifdef G_WORN
      // tyres and salt take the paint off in flakes
      vec4 flake = gGrit( w.xz * 1.3 );
      float gone = smoothstep( 0.5, 0.56, flake.r * 0.55 + flake.g * 0.2 + broad.r * 0.25 + 0.1 * ( worn - 0.5 ) );
      c = mix( c * 0.86, vec3( 0.16, 0.155, 0.145 ), 0.85 * gone );
#endif
      // grime along walls and kerbs, where nobody treads
      c *= 1.0 - 0.3 * smoothstep( 0.6, 0.2, seen );
    }
  }
}
void gPatina( inout vec3 c, vec3 w, vec3 n, float above, float seen ) {
  // Keep the transition across a curved springing continuous in colour,
  // slope and roughness. Sheltered surfaces collect soot but no run-off.
  float dry = smoothstep( 0.04, 0.35, -n.y );
  vec3 clean = c;
  if ( dry < 1.0 ) gExposedPatina( c, w, n, above, seen );
  if ( dry > 0.0 ) {
    // Triplanar grain on the haunches. Flat ceilings need one sample.
    vec3 axis = n * n;
    axis *= axis;
    axis /= dot( axis, vec3( 1.0 ) );
    float lod = log2( max( 1e-4, gPixel * 120.32 ) );
    vec2 lime = axis.y * textureLod( gGrain, w.xz * 0.47, lod ).rg;
    if ( axis.x > 0.0 ) lime += axis.x * textureLod( gGrain, w.zy * 0.47, lod ).rg;
    if ( axis.z > 0.0 ) lime += axis.z * textureLod( gGrain, w.xy * 0.47, lod ).rg;
    float soot = ( 0.06 + 0.09 * ( 1.0 - seen ) ) * ( 0.65 + 0.7 * lime.r );
    c = mix( c, clean * ( 1.0 - soot ) * ( 0.96 + 0.08 * lime.g ), dry );
    gLean *= 1.0 - dry;
    gSlopeVariance *= ( 1.0 - dry ) * ( 1.0 - dry );
  }
}
#endif
`;

/** Runs where a lit material has its colour and normal but no light yet. */
const SURFACE = /* glsl */ `
#define G_LIT
vec3 gW = cameraPosition + ( - vViewPosition ) * mat3( viewMatrix );
vec3 gN = normalize( normal * mat3( viewMatrix ) );
#ifdef G_CROWN
// trees bring their own light: only rain, snow and mist ask what lies around them
bool gAsk = gWet > 0.0 || gSnow > 0.0;
vec4 gS = gAsk ? gOpenSky( gW + gN * 1.3 ) : vec4( 0.0, 1.0, 0.0, 1.0 );
float gAbove = gAsk || gMist.x > 0.0 ? gW.y - gStreet( gW.xz ) : 9.0;
#elif defined( G_CLEAN ) && !defined( G_FLOOD ) && !defined( G_INOX ) && !defined( G_CUPOLA ) && !defined( G_WATER )
vec4 gS = gOpenSky( gW + gN * 1.3 );
float gAbove = gWet > 0.0 || gSnow > 0.0 || gMist.x > 0.0 ? gW.y - gStreet( gW.xz ) : 9.0;
#else
vec4 gS = gOpenSky( gW + gN * 1.3 );
float gAbove = gW.y - gStreet( gW.xz );
#endif
#ifdef G_HOTHOUSE_LAMP
  totalEmissiveRadiance *= gLampOn;
#elif defined(G_HOTHOUSE_WALL)
  // Warm limewash with a narrow contact shadow under the cornice.
  vec2 plaster = vec2(housePoint(gW).x, gW.y-gCafeDatum+${cafeFloor});
  // Spill around the three diffusers on the rear wall (gallery.ts).
  vec2 lamp = plaster.x < -57.17 ? vec2(-62.43,3.78) :
    (plaster.x < -46.305 ? vec2(-51.91,5.91) : vec2(-40.7,3.64));
  vec2 delta = (plaster - lamp)*vec2(.84,1.);
  float lampD2 = dot(delta,delta);
  totalEmissiveRadiance += vec3(1.,.46,.16)*gLampOn*.065/pow(.115+lampD2,1.5);
  float grit = gNoise(plaster*128.);
  // The aperture narrows under the return. Soot gathers along the
  // cornice and at the foot of the vertical cable runs, not mid-wall.
  float cove = smoothstep(4.18,7.04,plaster.y);
  float dust = (1.-smoothstep(1.11,1.58,plaster.y)) * gNoise(plaster*vec2(6.,2.));
  float cable = (1.-smoothstep(.009,.047,abs(delta.x))) * (1.-step(0.,delta.y));
  diffuseColor.rgb *= vec3(1.03,.94,.94)*(.98+.04*grit)*
    (1.-.18*cove-.18*smoothstep(6.66,6.87,plaster.y)-.13*dust-.15*cable);
#endif
float gGloss = 0.0;
/** for the ink lines, which follow the shape and not its grain */
vec3 gEven = normal;
#ifdef G_INOX
  // Keep the polish in the plane of the sheet. Interpolated bevel
  // normals would stretch the fine lines diagonally across the panel.
  vec2 plane = abs( gN.y ) > .7 ? gW.xz : vec2( abs( gN.x ) > abs( gN.z ) ? gW.z : gW.x, gW.y );
  float hSheet = gW.y - gStreet( gW.xz ) - .2;
  float clouds = gNoise( plane * 5.2 ) - .5;
  float marks = gNoise( plane * vec2( 27., 3.5 ) ) - .5;
#ifdef G_DRUM
  // Longitudinal brushing and runoff below the rolled edge. Texture
  // derivatives filter the narrow tracks as the bin recedes.
  vec2 along = vec2( dot( gW.xz, vec2(.79,.61) ), gW.y );
  vec2 tracks = texture( gGrain, along * vec2( 2.8, .013 ) ).rg;
  float run = smoothstep( .54, .79, tracks.g ) * smoothstep( .24, .84, hSheet + .16 * clouds );
  float wall = 1. - smoothstep( .08, .6, abs( gN.y ) );
  diffuseColor.rgb *= 1. + wall * ( .36 * ( tracks.r - .5 ) - .24 * run );
  roughnessFactor += wall * ( .12 * run + .18 * ( tracks.r - .5 ) );
#endif
  float foot = 1. - smoothstep( .15, .55, hSheet + .18 * clouds );
  float hands = 1. - smoothstep( .02, .21, abs( hSheet - 1.09 ) );
  float oil = hands * smoothstep( .32, .72, gNoise( plane * vec2( 15., 28. ) ) );
  diffuseColor.rgb *= 1. + .18 * clouds + .066 * marks - foot * (.22 + .2 * clouds) + hands * .1 - .12 * oil;
  roughnessFactor += .08 * foot + .11 * oil - .06 * hands + .08 * marks - .045 * abs( gN.y );
#endif
#ifdef G_CUPOLA
  // Light transmitted by the eight frosted attic windows. The stone
  // below picks up diffuse skylight and a warm bounce from the sconces.
  vec3 attic = (gZenith + gHorizon) * .5 * gSkyPower;
  // Lime plaster scatters the cool daylight and warms it on each bounce.
  vec3 bounce = mix(attic,vec3(dot(attic,vec3(.27,.62,.11))),.79) * vec3(1.42,1.14,.724);
  vec3 sconces = vec3(1.,.48,.18) * (.26 + gLampOn);
  vec2 localHall = gW.xz - vec2(${ROTUNDA.c[0].toFixed(5)}, ${ROTUNDA.c[1].toFixed(5)});
  // The bird net is a horizontal plane. Project onto it in metres, filter
  // the strands across each pixel and fade before the Nyquist limit.
  vec3 sight = gW - cameraPosition;
  vec2 net = (localHall - sight.xz * (gAbove - 14.25) / max(.5,sight.y)) / .14;
  vec2 span = max(fwidth(net),vec2(.001));
  vec2 strands = (.008 / span) * (1. - smoothstep(vec2(.13),vec2(.32),span))
    * (1. - smoothstep(.12*span,.83*span,abs(fract(net)-.5)));
  float meshLight = 1. - clamp(strands.x+strands.y,0.,.55) * step(14.25,gAbove) * step(gAbove-14.25,sight.y);
  if (diffuseColor.b > 2. * diffuseColor.r) {
    totalEmissiveRadiance = bounce * 4.;
    diffuseColor.rgb = vec3(.12);
  } else if (diffuseColor.r > 6. * diffuseColor.g && diffuseColor.r > .45) {
    totalEmissiveRadiance = 2.5 * sconces;
    diffuseColor.rgb = vec3(.82,.77,.68);
  } else {
    // Ground-in soot below the projecting lip, warm daylight returned
    // from the shaft reveals, and wear at hand height on the piers.
    float cornice = 1. - smoothstep(.0,.73,abs(gAbove-14.75));
    float hands = (1. - smoothstep(1.1,1.88,gAbove)) * smoothstep(7.42,8.,length(localHall));
    diffuseColor.rgb *= vec3(1.,.933,.78) * (1. - .28*cornice - .15*hands);
    float transfer = smoothstep(10.,29.,gAbove);
    float around = atan(localHall.y,localHall.x);
    float underWell = pow(max(.0,.5+.5*cos(8.*around+.14)),4.);
    float dy = gAbove - 26.65;
    float glow = underWell / (1. + .31*dy*dy);
    // Distance beyond the inner ellipsoid. Only the shafts go through
    // this wall. Their linings get brighter towards the attic glass.
    vec3 shellCoord = vec3(localHall / ${ROTUNDA.r.toFixed(2)}, (gAbove-16.5)/18.5);
    float shaft = smoothstep(1.,1.094,dot(shellCoord,shellCoord)) * smoothstep(19.,22.,gAbove);
    float lip = underWell * (1.-smoothstep(.0,1.95,abs(gAbove-26.21)));
    diffuseColor.rgb *= 1. - .18 * lip * (1. - shaft);
    // Angular distance from the two piers flanking each main portal.
    float flank = 2.15 * (cos(4.*around+.029)+.283);
    float lamp = smoothstep(7.35,8.,length(localHall)) / (1. + 2.*pow(abs(gAbove-4.37),2.) + 4.*flank*flank);
    // Keep the bulbs warm. The eye partially adapts to their colour
    // on lime plaster, as in Nioc's Michaelerkuppel photograph (2017).
    sconces = mix(sconces, vec3(.716,.551,.397) * (.26 + gLampOn), smoothstep(0.,1.,gLampOn));
    // The sixteen uplights behind the gallery overlap on the vault.
    // Integrate the ring as the near and opposite arcs. Recesses behind
    // the lips of the eight windows get only scattered light.
    float rise = gAbove - 16.1;
    float ringLight = smoothstep(0.,1.,rise) * gLampOn * (1. - .95 * shaft);
    if (ringLight > 0.) {
      vec2 outward = localHall / max(.05,length(localHall));
      vec2 nearArc = outward * ${(ROTUNDA.r - .26).toFixed(2)} - localHall;
      vec2 farArc = -outward * 5.5 - localHall;
      vec3 nearDir = normalize(vec3(nearArc.x,-rise,nearArc.y));
      vec3 farDir = normalize(vec3(farArc.x,-rise,farArc.y));
      float facing = .35 * max(0.,dot(gN,nearDir)) + .65 * max(0.,dot(gN,farDir));
      float falloff = 1. / (1. + .0028 * rise * rise);
      totalEmissiveRadiance += diffuseColor.rgb * vec3(.92,1.,1.17) * ringLight * falloff * (.45 + facing) * .40;
    }
    totalEmissiveRadiance += diffuseColor.rgb * (bounce * (.166+.61*transfer+.49*glow+2.28*shaft) * (.83+.34*gN.x+.24*gN.z) + sconces * (.11-.046*transfer+.61*lamp));
  }
  totalEmissiveRadiance *= meshLight;
  diffuseColor.rgb *= meshLight;
#endif
${WATER_SURFACE}
{
#ifndef G_CLEAN
  gPixel = max( length( dFdx( vViewPosition ) ), length( dFdy( vViewPosition ) ) );
#ifdef G_SHINGLE
  // The tread is fine grit. Outside it the larger grains stand proud.
  vec2 bed = housePoint( gW );
  float track = abs( bed.x - 34.22 - .14 * sin( bed.y * 1.6 ) );
  float loose = smoothstep( .12, .38, track + .12 * ( gNoise( bed * 9. ) - .5 ) );
  // The four nearest centres suffice when the jitter is bounded.
  vec2 point = bed * 49. - .5;
  vec2 cell = floor( point ), at = fract( point );
  float nearest = 1., colour = 0.;
  for ( int j = 0; j <= 1; j++ ) for ( int i = 0; i <= 1; i++ ) {
    vec2 d = vec2( float(i), float(j) ), id = cell + d;
    vec2 delta = at - d - .54 * ( vec2( gHash( id ), gHash( id + .38 ) ) - .5 );
    float dist = dot( delta, delta );
    if ( dist < nearest ) {
      nearest = dist;
      colour = gHash( id + .75 );
    }
  }
  float grit = gHash( floor( bed * 168. ) ) - .5;
  float stones = .7 + .97 * colour - .84 * nearest;
  float contrast = 1. - smoothstep( .005, .024, gPixel );
  diffuseColor.rgb *= mix( 1., mix( .78 + .32 * grit, stones + .38 * grit, loose ), contrast );
#endif
#ifdef G_GARDEN_STONE
  // Pitting in the exposed limestone. Prefer vertical runs on the cheeks
  // and a continuous dark crust in the rain shadow of projecting ledges.
  if ( gPixel < .028 ) {
    vec2 rockFace = abs( gN.y ) > .77 ? gW.xz : vec2( abs( gN.z ) > abs( gN.x ) ? gW.x : gW.z, gW.y );
    float fleck = gHash( floor( rockFace * 234. ) );
    float trace = gNoise( rockFace * vec2( 21., 2.4 ) );
    float pores = ( 1. - smoothstep( .003, .009, gPixel ) ) * smoothstep( .68, .97, fleck );
    float shelter = 1. - smoothstep( -.78, -.04, gN.y );
    float crust = smoothstep( .62, .96, trace + .38 * shelter + .23 * pores );
    diffuseColor.rgb *= 1. - shelter * ( .16 + .29 * trace );
    diffuseColor.rgb *= 1. - ( 1. - smoothstep( .011, .028, gPixel ) ) *
      ( .37 * pores + .31 * crust + .041 * trace );
  }
#endif
#ifdef G_CASEMENT
  // No room behind a glass roof, railing or the return of a box.
  totalEmissiveRadiance = vec3(0.);
  if (vUv.x > -999999.) {
    // Coverage of the frame omitted from a coarse pane. Preserve the
    // room and its illumination on the uncovered fraction.
    float steps = max(0.,floor(vUv.y/16384.+.5)), covered = steps/16.;
    vec2 address = vUv - vec2(0.,16384.*steps);
    vec2 key = floor(address*.5+.25), pane = address-2.*key;
    vec2 size = (mod(key,8.)+2.)*vec2(.25,.4);
    vec3 eye = (isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition))*mat3(viewMatrix);
    vec2 slope = -vec2(dot(eye,vec3(gN.z,0.,-gN.x)),eye.y)/max(.12,dot(eye,gN));
    // Keep individual dressings on narrow bays that share one flat.
    vec2 id = floor(key/8.);
    float opening = mod(id.x,127.);
    id.x = floor(id.x/5.3+.5);
#ifdef G_FLOOD
    id.x += 15.*mod(floor(vFlood.z+.5),127.);
    id.y += 37.*mod(floor(vFlood.z+.5),83.);
#endif
    vec3 indoor;
    vec3 room = wRoom(pane,size,slope,id,opening,gPixel,indoor);
    if (covered > 0.) {
      // A rectangular rim, not a wash over the whole room. The square
      // of the Chebyshev radius is uniform in area. Filter in that
      // coordinate, reflecting the kernel at the edge for subpixel rails.
      vec2 radius = abs(2.*pane-1.);
      float r = max(radius.x,radius.y), width = clamp(4.*gPixel/size.x,.001,1.);
      float border = clamp((covered+r*r-1.)/width+.5,max(0.,1.-2.*(1.-covered)/width),min(1.,2.*covered/width));
      covered = mix(covered,border,.5);
      vec3 pair = floor(sqrt(max(diffuseColor.rgb,vec3(0.)))*255.+.5);
      vec3 paint = mod(pair,32.)/31.;
      diffuseColor.rgb = mix(floor(pair/32.)*room/7.,paint*paint,covered);
    } else diffuseColor.rgb *= room;
    totalEmissiveRadiance = indoor*(1.-covered);
    gPaneShine = .054*(1.-covered);
  }
#endif
  vec3 clean = diffuseColor.rgb;
#ifdef G_STAIR
  // Cut granite has a fine mineral grain. The outdoor plaster's
  // ground-height splash mask would cover the entire underground wall.
  vec2 cut = abs(gN.y)>.7 ? gW.xz : vec2(abs(gN.x)>abs(gN.z) ? gW.z : gW.x,gW.y);
  vec4 fleck = texture(gGrain,cut*1.47);
  float closeStone = 1.-smoothstep(.005,.026,gPixel);
  diffuseColor.rgb *= 1.+closeStone*(.068*(fleck.g-.5)+.035*(fleck.r-.5));
  gLean = .009*closeStone*(fleck.bag-.5);
  // The splash line follows the descending treads. Short runs start
  // below the coping, smears follow the handrails, never the ceiling.
  if (abs(gN.y)<.25 && vUv.y<4.) {
    float splash = 1.-smoothstep(.025,.23,vUv.y);
    float hands = 1.-smoothstep(.035,.15,abs(vUv.y-.95));
    float rain = smoothstep(-.64,-.08,gAbove)*(1.-smoothstep(-.08,.02,gAbove));
    vec2 wear = texture(gGrain,cut*vec2(1.22,.071)).rg;
    diffuseColor.rgb *= 1.-.13*splash-.035*hands*wear.g-.09*rain*smoothstep(.52,.72,wear.r);
  }
  // Steady electric light, baked only on surfaces inside this opening.
  totalEmissiveRadiance += diffuseColor.rgb * vec3(.83,.80,.75) * vUv.x;
#ifdef STANDARD
  if(vUv.x>.001) {
    float wipe=texture(gGrain,cut*vec2(1.45,.13)).r-.5;
    roughnessFactor=clamp(.39+.14*wipe+.045*abs(gN.y),.31,.49);
    // Intersect the reflected view ray with the actual luminaire plane.
    // A curved cove at the Oper, a centre line in the Stephansplatz bay,
    // and the two rows beside the stringers on the other approaches.
    vec3 beam=reflect(normalize(gW-cameraPosition),gN);
    float t=(gStairRoom.z-gW.y)/max(.001,beam.y);
    vec2 rel=gW.xz-gStairFrame.xy, along=gStairFrame.zw;
    vec2 side=vec2(along.y,-along.x);
    vec2 q=rel+t*beam.xz;
    float u=abs(dot(q,side)), v=dot(q,along)+gStairRoom.y*.5;
    float w=gStairRoom.x*.5, start=gStairRoom.w;
    if(gStairLayout>0. && beam.y>.045 && t>0. && t<14. && u<w-.12 && v>start && v<gStairRoom.y) {
      float gap=abs(v-start-.24);
      if(gStairLayout==1.) {
        float radial=length(q)-min(w-.24,2.65);
        gap=min(gap,min(abs(radial),abs(radial+.205)));
      } else {
        if(gStairLayout!=2.) gap=min(gap,abs(u-w+.22));
        if(gStairLayout!=3.) gap=min(gap,u);
      }
      float blur=.047+roughnessFactor*t*.091;
      float reflection=exp(-gap*gap/(blur*blur))/(1.+.35*t);
      totalEmissiveRadiance+=vec3(.24,.235,.22)*reflection;
    }
  }
#endif
#ifdef G_PANES
  // The street panorama is only visible above the flight.
  gPane = .68*(1.-smoothstep(.15,.6,abs(gN.y)))*(1.-smoothstep(.01,.05,gPixel))*step(vUv.x,.001);
  gPaneShine = .085;
  gPaneBlur = .09;
  gPaneTo = normalize(normal + mat3(viewMatrix)*gLean);
#endif
#elif defined(G_SHEET)
  // Folded and painted metal used to take both the stone scan and its
  // pitted normals. Each pit reflected a different piece of bright sky.
  vec2 sheet = vec2( abs( gN.x ) > abs( gN.z ) ? gW.z : gW.x, gW.y );
  vec4 mill = texture( gGrain, sheet * vec2( .62, .14 ) );
  float dust = ( 1. - smoothstep( 0., .52, gAbove ) ) * ( .3 + mill.r );
  diffuseColor.rgb = mix( clean * ( .94 + .12 * mill.g ), vec3( .15, .132, .11 ), .12 * dust );
  gLean = .012 * ( vec3( -gN.z, 0., gN.x ) * ( mill.b - .5 ) + vec3( 0., mill.a - .5, 0. ) );
  // Only nearby dark vertical panels have an appreciable street image.
  gPane = .52 * ( 1. - smoothstep( .003, .012, gPixel ) ) * ( 1. - smoothstep( .025, .08, max( clean.r, max( clean.g, clean.b ) ) ) )
        * ( 1. - smoothstep( .1, .45, abs( gN.y ) ) ) * ( 1. - .6 * dust );
  gPaneShine = .052;
  gPaneBlur = .065;
  gPaneTo = normalize( normal + mat3( viewMatrix ) * gLean );
#elif defined(G_CLOTH) && (defined(G_FLEX) || defined(G_UMBRELLA))
  // Dyed canvas has its own weave below. Keep the broad fading of
  // exposed folds without inheriting the default mineral surface.
  diffuseColor.rgb *= 0.98 + 0.04 * texture( gGrain, vFabric * .37 ).r;
#else
  gPatina( diffuseColor.rgb, gW, gN, gAbove, clamp( gS.w + 2.0 * dot( gN, gS.xyz ), 0.0, 1.0 ) );
#endif
#ifdef STANDARD
  // little sticks to glass
#ifdef G_STATUE
  // Bright gilding follows the same skyline as glass. Keep the dark bronze matt.
  float gold = smoothstep( 0.29, 0.47, clean.r ) * smoothstep( 0.1, 0.2, clean.g )
             * ( 1.0 - smoothstep( 0.12, 0.22, clean.b / max( clean.r, 0.01 ) ) );
  float oxidation = smoothstep( 0.025, 0.27, clean.g );
  roughnessFactor = mix( roughnessFactor, mix( 0.355, 0.81, oxidation ), smoothstep( 0.45, 0.7, vMetal ) );
  roughnessFactor = mix( roughnessFactor, 0.26, gGranite() );
  if ( abs( vMetal - 0.16 ) < 0.025 ) {
    float rubbed = smoothstep( 0.78, 0.97, gN.y ) * ( 1.0 - smoothstep( 0.65, 1.7, vStone.w ) );
    roughnessFactor = mix( roughnessFactor, 0.34, rubbed * ( 1.0 - max( vStone.z, 0.0 ) ) );
  }
  roughnessFactor = mix( roughnessFactor, 0.18, gold );
  metalnessFactor = mix( metalnessFactor, 0.91, gold );
#endif
#ifdef G_GILT
  // Hammer marks in the leaf, exposed copper in damp, downward-facing folds.
  vec4 hammer = texture( gGrain, ( gW.xz + vec2( 0.49, 0.73 ) * gW.y ) * 0.46 );
  float leaf = 1.0 - smoothstep( 0.007, 0.03, gPixel );
  float bare = leaf * smoothstep( 0.54, 0.8, hammer.r - 0.19 * gN.y );
  clean = mix( clean, mix( vec3( 0.19, 0.073, 0.022 ), vec3( 0.08, 0.24, 0.17 ), smoothstep( 0.64, 0.77, hammer.r ) ), bare );
  roughnessFactor += bare * 0.37;
  metalnessFactor -= bare * 0.51;
  normal = normalize( normal + mat3( viewMatrix ) * ( hammer.bag - 0.5 ) * 0.095 * leaf );
#endif
  float rough = smoothstep( 0.15, 0.4, roughnessFactor );
  diffuseColor.rgb = mix( clean, diffuseColor.rgb, 0.25 + 0.75 * rough );
  gLean *= rough;
  if ( gSlopeVariance > 0.0 ) {
    float alpha = roughnessFactor * roughnessFactor;
    roughnessFactor = min( 1.0, sqrt( sqrt( alpha * alpha + rough * rough * gSlopeVariance ) ) );
  }
#endif
#if defined(G_CLOTH) && (defined(G_FLEX) || defined(G_UMBRELLA))
  // Awnings use dyed canvas. Crossed yarns catch the light in turn.
  // Fade each direction before its period spans fewer than two pixels.
  vec2 yarn = vFabric*vec2(680.,820.);
  vec2 screen = fwidth(yarn);
  vec2 weave = 1.-smoothstep(vec2(.18),vec2(.47),screen);
  if(max(weave.x,weave.y)>0.) {
    vec4 lint=textureLod(gGrain,vFabric*3.4,log2(max(.001,gPixel*870.)));
    vec2 phase = 6.283185*(yarn+.19*(lint.ba-.5));
    // Alternate over/under at every crossing. The fine twists within
    // each thread disappear a little before the strands themselves.
    float crossing = cos(.5*phase.x)*cos(.5*phase.y)*weave.x*weave.y;
    vec2 thread = (.5+.5*cos(phase))*weave;
    vec2 twist = (1.-smoothstep(vec2(.18),vec2(.46),screen*4.)) * cos(phase*4.+.3*sin(phase.yx));
    vec2 over = vec2(.5)+vec2(.5,-.5)*crossing;
    vec2 slope = sin(phase)*weave*(.05+.23*over)+twist*.045;
    vec3 across = abs(gN.y)>.98 ? vec3(1.,0.,0.) : normalize(vec3(gN.z,0.,-gN.x));
    gLean += across*slope.x + cross(gN,across)*slope.y;
    diffuseColor.rgb *= 1.+.24*dot(thread-.5*weave,over)+.055*dot(twist,thread)
                      +(.48*(lint.g-.5)+.12*(lint.r-.5))*max(weave.x,weave.y);
  }
#endif
  normal = normalize( normal + mat3( viewMatrix ) * gLean );
#if defined( G_TIMBER ) && defined( USE_MAP )
  if ( gPolish > 0.0 ) {
    roughnessFactor = mix( 0.32, 0.09, gPolish );
    // slabs are never quite level
    vec2 at = vec2( abs( gN.x ) > abs( gN.z ) ? gW.z : gW.x, gW.y );
    vec2 lean = 0.009 * ( texture( gGrain, at * 0.017 ).ba - 0.5 );
    gPane = gPolish;
    gPaneShine = 0.045;
    gPaneTo = normalize( normal + mat3( viewMatrix ) * ( vec3( - gN.z, 0.0, gN.x ) * lean.x + vec3( 0.0, lean.y, 0.0 ) ) );
  }
#endif
#endif
  float up = clamp( gN.y, 0.0, 1.0 );
  float open = clamp( gS.y * 4.0, 0.0, 1.0 );
  if ( gWet > 0.0 ) {
    float wet = gWet * mix( 0.45, 1.0, up ) * smoothstep( 0.05, 0.35, open );
    float puddle = smoothstep( 0.62, 0.68, gNoise( gW.xz * 0.11 ) * 0.8 + gNoise( gW.xz * 0.6 ) * 0.2 );
    // lawns drink the rain
    float lawn = smoothstep( 1.04, 1.18, diffuseColor.g / max( 0.01, max( diffuseColor.r, diffuseColor.b ) ) );
    puddle *= 1.0 - lawn;
    diffuseColor.rgb *= 1.0 - wet * mix( 0.42, 0.55, puddle * up );
    gGloss = wet * smoothstep( 0.94, 0.99, gN.y ) * smoothstep( 0.8, 0.5, abs( gAbove - 0.1 ) ) * mix( ( 1.0 - lawn ) * mix( 0.3, 0.62, gClose ), 1.0, puddle );
  }
#ifndef G_NO_SNOW
  if ( gSnow > 0.0 ) {
    float street = smoothstep( 0.9, 0.3, gAbove ) * step( 0.9, gN.y );
    float patchy = gNoise( gW.xz * 0.6 ) * 0.6 + gNoise( gW.xz * 2.3 ) * 0.4;
    float lie = smoothstep( 0.52, 0.76, up ) * smoothstep( 0.02, 0.2, open );
#ifdef G_ROAD
    // driven on: a film of slush, and snow left in between
    float left = smoothstep( 0.44, 0.62, patchy + 0.16 * ( gNoise( gW.xz * 7.0 ) - 0.5 ) + 0.1 * ( gNoise( gW.xz * 23.0 ) - 0.5 ) );
    lie *= mix( 0.26, 0.9, left );
#else
    lie *= mix( 1.0, smoothstep( 0.2, 0.5, patchy ) * 0.9, street );
#endif
    float cover = lie * smoothstep( 1.0 - gSnow, 1.35 - gSnow, lie * 0.85 + patchy * 0.35 );
    // steep roofs keep only a dusting
    cover = max( cover, gSnow * smoothstep( 0.2, 0.55, gN.y ) * open * mix( 0.3, 0.55 * smoothstep( 0.5, 0.75, patchy ), gClose ) );
#ifdef G_ROAD
    diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.5, 0.52, 0.55 ), vec3( 0.88, 0.92, 1.0 ), left ), cover );
#else
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.88, 0.92, 1.0 ), cover );
#endif
  }
#endif
#ifdef G_STAIN
  // Marks of water on a wall, vUv.y from 0 at the top to 1 below. Red: a run from the end of a sill, else a veil under a ledge; green: chance
  {
    vec2 at = vec2( abs( gN.x ) > abs( gN.z ) ? gW.z : gW.x, gW.y );
    float strand = 0.6 * texture( gGrain, vec2( at.x * 0.9, at.y * 0.05 + vColor.g ) ).r + 0.4 * texture( gGrain, vec2( at.x * 3.1, at.y * 0.13 ) ).r;
    float cloud = texture( gGrain, at * 0.19 ).g, down = vUv.y, thick;
    if ( vColor.r > 0.5 ) thick = smoothstep( 1.0 - 0.45 * down, 0.05, abs( vUv.x * 2.0 - 1.0 ) + 0.9 * ( strand - 0.5 ) ) * ( 0.35 + 0.8 * vColor.g ) * ( 1.0 - down );
    else thick = exp( - down * mix( 7.0, 1.6, smoothstep( 0.36, 0.66, strand ) ) ) * ( 0.45 + 0.7 * cloud ) * ( 1.0 - down );
    diffuseColor = vec4( 0.085, 0.074, 0.06, 0.46 * thick );
  }
#endif
}
`;

const NORMAL_OUT = /* glsl */ `
#ifdef G_LIT
  float gThrough = 1.0;
  if ( gMist.x > 0.0 ) {
    float slope = max( 0.3, abs( viewMatrix[ 1 ][ 2 ] ) );
    float through = max( 0.0, gMist.y - max( gAbove, 0.0 ) ) / slope;
    gThrough = exp( - gMist.x * through );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, gHorizon * gSkyPower, 1.0 - gThrough );
  }
#if defined( OPAQUE ) && ! defined( G_LEAF ) && ! defined( G_CROWN )
  // how much of it comes straight: the rest is weaker in corners, see postprocess/nooks.ts
  gl_FragColor.a = 1.0 - clamp( dot( reflectedLight.indirectDiffuse, vec3( 0.3, 0.6, 0.1 ) ) * gThrough / max( dot( gl_FragColor.rgb, vec3( 0.3, 0.6, 0.1 ) ), 1e-4 ), 0.0, 1.0 );
#endif
  vec3 gSunShare = clamp( gSunPart * gThrough / max( gl_FragColor.rgb, vec3( 1e-4 ) ), 0.0, 1.0 );
#ifdef G_PAVED
  // joints are no edges
  vec3 gNo = normalize( nonPerturbedNormal ) * 0.5 + 0.5;
#else
  vec3 gNo = normalize( gEven ) * 0.5 + 0.5;
#endif
#ifdef G_SHARP
  // a shorter normal tells the pass over the picture to leave the edges as they are
  gNo = ( gNo - 0.5 ) * 0.78 + 0.5;
#elif defined( G_TIMBER ) || defined( G_PLASTER )
  // A narrow arris. Leave room for rounding to the nearest byte on each axis.
  gNo = ( gNo - 0.5 ) * 0.94 + 0.5;
#endif
#else
  vec3 gNo = vec3( 0.5, 0.5, 1.0 );
  vec3 gSunShare = vec3( 0.0 );
  float gGloss = 0.0;
#endif
#ifdef G_GHOST
  // smoke and spray leave the outlines behind them alone
  gNormalOut = vec4( 0.0 );
#elif defined( OPAQUE )
  // alpha: 1 dry .. 0 mirror-wet
  gNormalOut = vec4( gNo, 1.0 - gGloss );
#else
  gNormalOut = vec4( gNo, gl_FragColor.a );
#endif
#if defined( G_LIT ) && defined( OPAQUE )
  // alpha: 1 painted, but 0.5..0.95 where relief lies off its surface by up to 0.8 m, for pictures that turn
  gSunOut = vec4( gSunShare, gBehind == 0.0 ? 1.0 : 0.75 - 0.25 * clamp( gBehind, - 0.8, 0.95 ) );
#else
  gSunOut = vec4( gSunShare, gl_FragColor.a );
#endif
`;

const chunk = THREE.ShaderChunk as Record<string, string>;
const swap = (name: string, from: string, to: string) => {
  if (!chunk[name].includes(from)) throw new Error(`three's ${name} has changed`);
  chunk[name] = chunk[name].replace(from, to);
};

// On the conservatory the map carries the crowns reflected in the panes.
// It is sampled along the reflected ray, never in the glass's own UVs.
chunk.map_fragment = '#ifndef G_CONSERVATORY\n' + chunk.map_fragment + '\n#endif\n';

// see `Stage.castShadows`
swap('shadowmap_pars_fragment', 'unpackRGBAToDepth( texture2D( depths, uv ) )', 'textureLod( depths, uv, 0.0 ).r');
// Stage passes the walking map's texel pitch through radius (unused by PCFSoft).
// Keep the stock lookup for shop windows, which also sample the street from inside.
swap('shadowmap_vertex', 'shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias', `shadowWorldNormal *
#if defined( SHADOWMAP_TYPE_PCF_SOFT ) && !defined( G_PANES )
  #ifdef G_CLOTH
    // A double-sided sheet may be wound either way. Bias towards the sun.
    ( dot( shadowWorldNormal, vec3( directionalShadowMatrix[ i ][ 0 ].z, directionalShadowMatrix[ i ][ 1 ].z, directionalShadowMatrix[ i ][ 2 ].z ) ) > 0.0 ? -1.0 : 1.0 ) *
  #endif
  min( directionalLightShadows[ i ].shadowNormalBias, 0.85 * directionalLightShadows[ i ].shadowRadius )
#else
  directionalLightShadows[ i ].shadowNormalBias
#endif
`);

// A cardinal cubic B-spline has continuous weights and slopes across texel
// boundaries. The outer pair goes to zero as it leaves the 4x4 footprint.
// We have raw D16 depths, so correct the receiver plane at each sample
// before comparing (Castaño, Shadow Mapping Summary, bias and filtering).
swap('shadowmap_pars_fragment', 'float getShadow( sampler2D shadowMap', `
bool gSkipShadow = false;
#if defined( SHADOWMAP_TYPE_PCF_SOFT ) && !defined( G_PANES ) && !defined( G_ROSE ) && !defined( G_SPRIG )
vec4 gCubicWeights( float f ) {
  float a = 1.0 - f;
  return vec4( a*a*a, 4.0 - 6.0*f*f + 3.0*f*f*f, 4.0 - 6.0*a*a + 3.0*a*a*a, f*f*f ) / 6.0;
}
#endif
float getShadow( sampler2D shadowMap`);
swap('shadowmap_pars_fragment', 'shadowCoord.z += shadowBias;', `
#if defined( SHADOWMAP_TYPE_PCF_SOFT ) && !defined( G_PANES ) && !defined( G_ROSE ) && !defined( G_SPRIG )
  // Differentiate outside the frustum and back-face branches. A one-texel move
  // on the orthographic projection covers shadowRadius metres in either axis.
  vec3 plane = cross( dFdx( shadowCoord.xyz ), dFdy( shadowCoord.xyz ) );
#endif
  if ( gSkipShadow ) return 0.0;
  shadowCoord.z += shadowBias;`);
swap('shadowmap_pars_fragment', 'uv -= f * texelSize;', `uv -= f * texelSize;
#if defined( G_ROSE ) || defined( G_SPRIG )
  // Like tree leaves (flora/materials.ts), tiny leaflets and grass blades are
  // much smaller than a shadow texel; a 4-tap bilinear fetch matches them without
  // the 16-tap architectural cubic filter or receiver-plane derivatives.
  if ( shadowRadius < 1.0 ) {
    vec2 dot_ = shadowCoord.xy * shadowMapSize - 0.5, part = fract( dot_ );
    ivec2 o = clamp( ivec2( floor( dot_ ) ), ivec2( 0 ), ivec2( shadowMapSize ) - 2 );
    vec4 z = vec4( texelFetch( shadowMap, o, 0 ).r,
                   texelFetch( shadowMap, o + ivec2( 1, 0 ), 0 ).r,
                   texelFetch( shadowMap, o + ivec2( 0, 1 ), 0 ).r,
                   texelFetch( shadowMap, o + ivec2( 1, 1 ), 0 ).r );
    vec4 free = step( vec4( shadowCoord.z ), z );
    float lit = mix( mix( free.x, free.y, part.x ), mix( free.z, free.w, part.x ), part.y );
    return mix( 1.0, lit, shadowIntensity );
  }
#elif !defined( G_PANES )
  if ( shadowRadius < 1.0 ) {
    // 1400 m far minus 50 m near. Bound the slope where the receiver
    // turns edge-on. A D16 depth step is 20.6 mm over this range.
    float scale = 1350.0 / shadowRadius;
    vec2 slope = -plane.xy * sign( plane.z ) / max( abs( plane.z ), 1e-16 );
    slope = clamp( slope * texelSize * scale, vec2( -3.0 ), vec2( 3.0 ) );
    vec4 wx = gCubicWeights( f.x ), wy = gCubicWeights( f.y );
    vec4 bx = vec4( 1.0 - f.x, 1.0, 1.0, f.x ) / 3.0;
    vec4 by = vec4( 1.0 - f.y, 1.0, 1.0, f.y ) / 3.0;
    vec4 offset = vec4( -1.0, 0.0, 1.0, 2.0 );
    vec4 across = ( offset - f.x ) * slope.x - max( 0.4, 0.011 / shadowRadius );
    vec4 baseAcross = vec4( shadowCoord.z - shadowBias ) * scale + across;
    ivec2 base = ivec2( floor( shadowCoord.xy * shadowMapSize - 0.5 ) );
    ivec2 maxIdx = ivec2( shadowMapSize ) - 1;
    ivec4 cx = clamp( ivec4( base.x ) + ivec4( -1, 0, 1, 2 ), ivec4( 0 ), ivec4( maxIdx.x ) );
    ivec4 cy = clamp( ivec4( base.y ) + ivec4( -1, 0, 1, 2 ), ivec4( 0 ), ivec4( maxIdx.y ) );
    float cover = 0.0, broad = 0.0, distanceSum = 0.0;
    for ( int row = 0; row < 4; row ++ ) {
      int y = cy[ row ];
      vec4 z = vec4( texelFetch( shadowMap, ivec2( cx.x, y ), 0 ).r,
                     texelFetch( shadowMap, ivec2( cx.y, y ), 0 ).r,
                     texelFetch( shadowMap, ivec2( cx.z, y ), 0 ).r,
                     texelFetch( shadowMap, ivec2( cx.w, y ), 0 ).r );
      vec4 gap = baseAcross - z * scale + ( offset[ row ] - f.y ) * slope.y;
      vec4 blocked = step( vec4( 0.0 ), gap );
      if ( blocked.x + blocked.y + blocked.z + blocked.w > 0.0 ) {
        cover += dot( wx, blocked ) * wy[ row ];
        broad += dot( bx, blocked ) * by[ row ];
        distanceSum += dot( wx, max( gap, vec4( 0.0 ) ) ) * wy[ row ];
      }
    }
    if ( cover <= 0.0 ) return 1.0;
    if ( cover >= 0.9999 && broad >= 0.9999 ) return 1.0 - shadowIntensity;
    // 0.53 degrees of sun. Reconstruct a steep contact edge from the
    // weighted coverage, then widen it continuously as the blocker recedes.
    float width = 0.00925 * distanceSum / max( cover, 0.001 );
    float contact = smoothstep( 0.25, 0.75, cover );
    float shade = mix( contact, cover, smoothstep( 0.35, 1.6, width ) );
    shade = mix( shade, broad, smoothstep( 1.6, 3.0, width ) );
    return 1.0 - shade * shadowIntensity;
  }
#endif`);
swap('lights_physical_pars_fragment', 'vec3 irradiance = dotNL * directLight.color;', `#ifndef USE_CLEARCOAT
	if ( dotNL <= 0.0 || ( directLight.color.r + directLight.color.g + directLight.color.b ) <= 0.0 ) return;
#endif
	vec3 irradiance = dotNL * directLight.color;`);
chunk.dithering_pars_fragment += '\nlayout( location = 1 ) out highp vec4 gNormalOut;\nlayout( location = 2 ) out highp vec4 gSunOut;\n';
chunk.dithering_fragment += NORMAL_OUT;
chunk.lights_pars_begin += `${PARS}
#if defined(G_CASEMENT) || defined(G_WINDOW_GRID)
${WINDOW_ROOMS}
#endif
#ifndef G_CLEAN
#ifndef G_PAVED
${SCAN_PARS}
#endif
#ifdef G_LAWN
${LAWN}
#endif
${PATINA}
#endif
`;
chunk.lights_physical_fragment = SURFACE + chunk.lights_physical_fragment + /* glsl */ `
#ifdef G_WATER
  material.specularColor = vec3( 0.02037 );
#endif
`;
chunk.lights_lambert_fragment = SURFACE + chunk.lights_lambert_fragment;
swap('lights_fragment_begin', 'getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal )', 'gIndirect( gW, gN, gS, hemisphereLights[ i ].skyColor, hemisphereLights[ i ].groundColor, gDome.z )');
swap('lights_fragment_begin', 'getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= gCloud( gW.xz );');
{
  const shadowCall = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;';
  swap('lights_fragment_begin', shadowCall, `#if !defined( USE_CLEARCOAT ) && !defined( G_CLOTH ) && !defined( G_ROSE ) && !defined( G_SPRIG )
		gSkipShadow = dot( geometryNormal, directLight.direction ) <= 0.0;
		#else
		gSkipShadow = false;
		#endif
		${shadowCall}
		gSkipShadow = false;`);
}
{
  // the sun comes first of the directional lights
  const [before, after] = chunk.lights_fragment_begin.split('directLight.color *= gCloud( gW.xz );');
  const lit = 'material, reflectedLight );';
  if (!after?.includes(lit)) throw new Error("three's lights_fragment_begin has changed");
  // Reserve headroom on sun-facing stone for the contrast expansion in
  // the final grade. Apply the shoulder before recording the sun term so
  // sky occlusion still subtracts exactly the light we added.
  const sun = /* glsl */ `
#if UNROLLED_LOOP_INDEX == 0
  #ifdef G_CLOTH
    // The same cloud and shadow lookup lights both faces. The dye filters
    // the light twice on its way through the woven fibres.
    float backSun = max( 0.0, -dot( geometryNormal, directLight.direction ) );
    vec3 dye = material.diffuseColor;
    vec3 pass = 0.16 * dye * dye;
    reflectedLight.directDiffuse *= 1.0 - pass;
    reflectedLight.directDiffuse += RECIPROCAL_PI * directLight.color * backSun * pass;
  #endif
  #if defined( G_ROSE ) || ( defined( G_SPRIG ) && ! defined( TUFTS ) )
    // Leaf tissue transmits yellow-green light and absorbs most of the blue.
    // Screen it with the same cloud and shadow tests as direct sunlight.
    float backLeaf = max( 0., -dot( geometryNormal, directLight.direction ) );
    reflectedLight.directDiffuse += RECIPROCAL_PI * directLight.color * material.diffuseColor * vec3( .49, .45, .093 ) * backLeaf;
  #endif
  #ifdef G_SCULPTURE
    float paleSun = min( reflectedLight.directDiffuse.r, min( reflectedLight.directDiffuse.g, reflectedLight.directDiffuse.b ) );
    reflectedLight.directDiffuse *= 1.0 - 0.56 * max( paleSun - 0.19, 0.0 ) / max( paleSun, 0.19 );
  #endif
  #if defined( G_SPRIG ) && defined( TUFTS )
    // Transmitted sunlight passes through the same shadow test as the
    // reflected beam. Towards the roots, neighbouring blades screen both.
    float forwardLight = max( 0.0, dot( - geometryViewDir, directLight.direction ) );
    reflectedLight.directDiffuse += RECIPROCAL_PI * directLight.color * material.diffuseColor * vec3( 1.0, 0.93, 0.46 )
      * vTip * ( 0.17 + 0.85 * forwardLight * forwardLight );
    reflectedLight.directDiffuse *= 0.48 + 0.79 * vTip;
  #endif
  #ifdef P_SEALED
    // Dry aggregate masks part of the solar reflection between chips.
    // Preserve the reflection from wet films, snow and concrete fields.
    if ( pArc.w == 0.0 ) reflectedLight.directSpecular *= mix( 0.5, 1.0, max( gWet, gSnow ) );
  #endif
  gSunPart = reflectedLight.directDiffuse + reflectedLight.directSpecular;
#endif
`;
  chunk.lights_fragment_begin = `${before}directLight.color *= gCloud( gW.xz );
#ifdef G_GLASSHOUSE
  if (inVault(housePoint(gW))) directLight.color *= .75;
#endif
${after.replace(lit, lit + sun)}`;
}
chunk.lights_fragment_maps += /* glsl */ `
#ifdef G_LAWN
  // A horizontal surface sees the whole sky. Beneath the tips only
  // the gaps admit skylight, even where blades merge in the distance.
  if ( ! isOrthographic ) irradiance *= vec3( 0.46, 0.54, 0.62 );
#elif defined( G_SPRIG ) && defined( TUFTS )
  if ( ! isOrthographic ) irradiance *= 0.28 + 0.67 * vTip;
#elif defined( G_SPRIG ) && NUM_HEMI_LIGHTS > 0
  // Sprigs are two-sided. Light arriving from behind a leaf still sees
  // the surrounding buildings and canopy, including in the shadow of a tree.
  irradiance += vec3( .49, .45, .093 ) * gIndirect( gW, -gN, gS,
    hemisphereLights[ 0 ].skyColor, hemisphereLights[ 0 ].groundColor, gDome.z );
#endif
#ifdef G_ROSE
  // The neighbouring leaflets occlude blue skylight, especially inside
  // the crown. Keep the narrow glint of direct sun on the upper cuticle.
  // The undersides see light scattered back by the lawn. Scale with
  // ambient irradiance so the bounce follows cloud cover and dusk.
  float lawnView = .5 - .5 * gN.y;
  irradiance *= vec3( .63, .54, .32 ) + lawnView * vec3( .53, .52, .14 );
#elif defined( G_LEAF ) && NUM_DIR_LIGHTS > 0
  #if defined( G_GLASSHOUSE ) && NUM_HEMI_LIGHTS > 0
    // The glazed side illuminates the back of the blade even where a
    // steel rib masks the solar disc. Pass more green than blue through.
    vec2 leafRoom = housePoint(gW);
    if (leafRoom.x < -32.8 && inVault(leafRoom)) {
      vec3 transmitted = vaultLight(gW,-gN,hemisphereLights[0].skyColor,gSunLight,leafRoom);
      irradiance += vec3(.26,.32,.17) * transmitted;
    }
  #endif
  // sun through the leaves
  irradiance += directionalLights[ 0 ].color * gCloud( gW.xz ) * 0.3 * max( 0.0, 0.25 - dot( geometryNormal, directionalLights[ 0 ].direction ) );
#endif
#ifdef G_FLOOD
  // floodlights at the foot shine up the walls
  irradiance += abs( vFlood.x ) * gFlood * ( vFlood.x < 0.0 ? vec3( 0.78, 0.88, 0.92 ) : vec3( 1.0, 0.8, 0.54 ) ) * 1.6 * clamp( 0.62 - 0.5 * gN.y, 0.0, 1.0 ) * ( 0.35 + 0.65 * exp( - max( gAbove, 0.0 ) / 34.0 ) );
#endif
#if defined( RE_IndirectSpecular )
  vec3 gR = reflect( - geometryViewDir, geometryNormal ) * mat3( viewMatrix );
  float gDull = 1.0;
#ifdef G_ROSE
  gDull = .055 + .31 * smoothstep( .016, .18, material.diffuseColor.g );
#endif
#if defined( G_PAVED ) || defined( G_TIMBER )
  // The length of the mean direction measures how concentrated the
  // incident light is. Opposing windows cannot make a single sharp glint.
  if ( gLampOn > 0.0 && gOn > 0.0 ) {
    float focus = length( gLocalDir );
    vec3 toward = gLocalDir / max( focus, 0.001 );
    float spread = 0.09 + material.roughness * material.roughness + ( 1.0 - min( focus, 1.0 ) );
    float lobe = max( 0.0, dot( gR, toward ) );
    float shape = spread / ( spread * spread + 2.0 * ( 1.0 - lobe ) );
    radiance += gLocalLight * ( gOn * focus * lobe * shape * shape * RECIPROCAL_PI * max( 0.0, dot( gN, toward ) ) );
  }
#endif
#ifdef G_INOX
  float satin = .24 * (1. - smoothstep( 16., 35., length( vViewPosition ) ));
  if ( satin > 0. ) {
    radiance += satin * gAcross( gW, gR, gN, 7. );
    gDull -= satin;
  }
#endif
${WATER_LIGHT}
#if defined( G_STATUE ) || defined( G_GILT )
  if ( metalnessFactor > 0.5 && gPixel < 0.045 ) {
    float shine = 1.0 - smoothstep( 0.018, 0.045, gPixel );
    radiance += shine * gAcross( gW, gR, gN, 9.0 );
    gDull -= shine;
  }
#endif
#if defined(G_MIRROR) || defined(G_GLAZING)
  {
    vec3 n = gN;
    float silver = 0.26;
#ifdef G_CONSERVATORY
    // Both sides of a lapped pane share its deflection, edge and dirt.
    // Measure the filter in pane units and fade the grid at a distance.
    vec2 pane = vec2( vUv.x, -vUv.y );
    vec2 pixel = max( fwidth( pane ), vec2( .0001 ) );
    float joint = 0., grime = 0., tone = 0.;
    vec3 acrossPane = normalize( vec3( -n.z, 0., n.x ) + vec3( .0001 ) );
    vec3 alongPane = cross( n, acrossPane );
    if ( pane.y > 10. ) {
      float halfPane = fract( pane.x ) * 2. - 1.;
      float belly = 1. - halfPane * halfPane;
      pane.y += .064 * belly;
      vec2 address = floor( pane ), st = fract( pane );
      tone = gHash( address + 1.7 ) - .5;
      vec2 dist = min( st, 1. - st );
      vec2 seam = 1. - smoothstep( vec2( .026, .012 ) - pixel * .55, vec2( .026, .012 ) + pixel * .55, dist );
      float nearPane = 1. - smoothstep( .09, .45, max( pixel.x, pixel.y ) );
      joint = max( seam.x, .86 * seam.y ) * nearPane;
      grime = ( 1. - smoothstep( .012, .14 + .09 * tone, st.y ) ) * nearPane;
      n = normalize( n + nearPane * ( acrossPane * ( .047 * ( st.x - .5 ) + .024 * tone ) +
        alongPane * ( .063 * ( st.y - .5 ) + .052 * tone + .049 * grime ) ) );
      silver = gl_FrontFacing ? .84 + .14 * tone : .55;
      diffuseColor.a = mix( ( gl_FrontFacing ? .74 : .46 ) + .22 * tone, .98, joint );
    } else if ( gl_FrontFacing ) {
      vec2 address = floor( vUv );
      tone = gHash( address + 4.2 ) - .5;
      vec2 warp = .018 * ( fract( vUv ) - .5 ) + .024 * vec2( tone, gHash( address + .14 ) - .5 );
      n = normalize( n + warp.x * acrossPane + warp.y * alongPane );
      silver = .84 + .14 * tone;
      diffuseColor.a = .71 + .16 * tone;
    }
#endif
#ifndef OPAQUE
    // At grazing incidence the reflection covers the room behind the pane.
    diffuseColor.a = mix( diffuseColor.a, 1., pow( 1. - abs( dot( geometryViewDir, geometryNormal ) ), 5. ) );
#endif
#if defined(G_MIRROR) && defined(OPAQUE)
    // UVs run edge to edge on each pane. A small tilt and the slope of a
    // shallow paraboloid, with a cylindrical bend on the two round bays.
    vec2 seed = floor( vUv * 0.5 + 0.25 );
    vec2 uv = vUv - 2. * seed - 0.5;
    vec2 lean = 0.003 * ( vec2( gHash( seed ), gHash( seed + 3. ) ) - 0.5 ) + 0.002 * uv;
    // The geometry already turns from facet to facet. Only a fraction
    // of that turn is continuous within the individual sheets.
    lean.x += uv.x * min( 0.012, seed.x * 0.001 );
    n = normalize( n + vec3( n.z * lean.x, lean.y, -n.x * lean.x ) );
    silver = mix( 0.20, 0.51, smoothstep( 2., 9., gAbove ) );
    // The floor edge, ceiling and blind behind each pane share the
    // perspective of the room lights, including during daylight.
    float rows = 1. + mod( floor( seed.y / 3. ), 3. );
    float level = ( mod( seed.y, 3. ) + uv.y + 0.5 ) / rows;
    vec3 toEye = geometryViewDir * mat3( viewMatrix );
    float run = ( 1. - level ) * 3.95 * max( 0.01, dot( toEye, n ) ) / max( 0.04, -toEye.y );
    float ceiling = 1. - smoothstep( 1.8, 2.0, run );
    float blind = smoothstep( 0.66, 0.68, level + 0.35 * ( gHash( seed + 7. ) - 0.5 ) );
    material.diffuseColor *= 0.22 + 0.28 * ceiling + 0.25 * blind;
    if ( totalEmissiveRadiance.r > 0.001 ) {
      float strip = 1. - smoothstep( 0.05, 0.16, abs( run - 1.6 ) );
      float glow = 0.10 + 0.14 * smoothstep( 0., 0.85, level ) + 0.32 * exp( -abs( run - 1.6 ) ) + 0.58 * strip;
      float frame = smoothstep( 0.0, 0.09, min( level, 1. - level ) );
      totalEmissiveRadiance *= glow * frame * ( 0.70 + 0.30 * gHash( seed + 7. ) );
    }
#endif
    vec3 eye = geometryViewDir * mat3( viewMatrix );
    vec3 ray = reflect( -eye, n );
    float f = silver + ( 1. - silver ) * pow( 1. - clamp( dot( eye, n ), 0., 1. ), 5. );
#ifdef G_MIRROR
    vec3 image = gMirrorAt.w > 0. && distance( gW, gMirrorAt.xyz ) < 42. ? gCurtain( gW, ray, gAbove ) : gAcross( gW, ray, n, 16. );
#ifdef OPAQUE
    float grey = dot( image, vec3( 0.213, 0.715, 0.072 ) );
    image = mix( image, vec3( grey ), 0.48 ) * vec3( 0.99, 1.04, 0.89 );
    image *= 0.81 + 0.19 * smoothstep( 0., 0.045, min( level, 1. - level ) );
#else
    // Uncoated display glazing. Alpha already carries the Fresnel term.
    f = 0.64 + 0.36 * f;
#endif
#else
#ifdef G_VESTIBULE
    // A covered way sees the pendant, not the street sky. Intersect the
    // reflected ray with the lamp plane using slopes in the local basis.
    vec3 across = normalize( cross( vec3(0.,1.,0.), n ) );
    vec2 delta = vec2( dot(ray,across), ray.y ) / max(0.01,dot(ray,n)) - vUv;
    float radius = length( delta * vec2(1.,0.78) );
    float blur = max(0.004, fwidth(radius));
    float lantern = 1. - smoothstep(0.022-blur, 0.022+blur, radius);
    vec3 image = vec3(0.014,0.017,0.018) + vec3(1.,0.70,0.37) *
      (0.18 + 1.9*gLampOn) * (lantern + 0.09*exp(-16.*radius));
#else
#ifdef G_CONSERVATORY
    // No roof crosses the open garden above the tree line. March only
    // towards the wings and the paving, where hard reflections matter.
    float outwards = dot( ray.xz, garden );
    vec3 image = ( outwards > .15 && ray.y > .075 ) || ray.y > .64
      ? gGlassSky( ray ) : gAcross( gW, ray, n, 7. );
#else
    vec3 image = gAcross( gW, ray, n, 12. );
#endif
#endif
#endif
#ifdef G_CONSERVATORY
    if ( gl_FrontFacing ) {
      // Parallax from the two rows of trees beyond the balustrade. Preserve
      // the reflected city between the branches and above the crowns.
      vec2 place = housePoint( gW );
      if ( outwards > .15 && ray.y < .83 ) {
        vec2 slope = vec2( dot( ray.xz, vec2( garden.y, -garden.x ) ), ray.y ) / outwards;
        vec2 origin = vec2( place.x + 102.4, gW.y );
        vec2 uv1 = ( origin + slope * ( 27. - place.y ) ) / vec2( 204.8, 25.6 );
        vec2 uv2 = ( origin + slope * ( 55. - place.y ) ) / vec2( 204.8, 25.6 );
        vec2 nearTree = texture( map, uv1 ).rg, farTree = texture( map, uv2 ).ba;
        vec2 crown = max( nearTree * step( .0, uv1.y ) * step( uv1.y, 1. ),
                          farTree * step( .0, uv2.y ) * step( uv2.y, 1. ) );
        float leaves = crown.x * ( 1. - .91 * gSnow );
        vec3 tree = mix( vec3( .011, .022, .019 ), vec3( .071, .117, .052 ), leaves ) * gSkyPower;
        image = mix( image, tree, smoothstep( .045, .65, max( leaves, crown.y ) ) * .94 );
      }
    }
    if ( pane.y > 10. ) {
      if ( !gl_FrontFacing ) image = mix( image, gHorizon * vec3( 1.13, 1.01, .87 ) * gSkyPower, .56 );
      image *= ( 1. + .34 * tone ) * ( 1. - .58 * grime );
      image = mix( image, vec3( .049, .053, .042 ) * gSkyPower, joint );
      f = mix( f, 1., joint );
    }
#endif
    totalEmissiveRadiance = mix( totalEmissiveRadiance, image * vec3( 0.89, 0.96, 1. ), f );
    reflectedLight.directDiffuse *= 1. - f;
    material.diffuseColor *= 1. - f;
    gDull = 0.;
  }
#endif
#ifdef G_PANES
#ifdef G_PANE
  // the material is nothing but glass
  if ( gPixel < 0.2 && abs( gN.y ) < 0.5 ) {
    vec3 aside = normalize( vec3( - gN.z, 0.0, gN.x ) );
    vec2 q = vec2( dot( gW, aside ), gW.y ), sash = floor( q / vec2( 0.62, 1.3 ) );
#ifdef G_CASEMENT
    // Hinge tilt belongs to a leaf. It cannot change halfway up a pane
    // because the world coordinate crossed a multiple of the nominal size.
    vec2 address = vUv - vec2(0.,16384.*max(0.,floor(vUv.y/16384.+.5)));
    vec2 axis=floor(.5*address+.25), leaf=address-2.*axis;
    vec2 tilt=axis*3.+step(vec2(.5,.707),leaf);
    vec2 lean=.018*(vec2(gHash(tilt),gHash(tilt+7.3))-.5)+.002*(leaf-.5);
#else
    q = q * vec2( 3.1, 1.7 ) + 57.0 * gHash( sash );
    float here = gNoise( q );
    vec2 lean = 0.04 * ( vec2( gHash( sash + 3.0 ), gHash( sash + 9.0 ) ) - 0.5 ) + 0.08 * ( vec2( gNoise( q + vec2( 0.15, 0.0 ) ), gNoise( q + vec2( 0.0, 0.15 ) ) ) - here );
#endif
    gPane = 1.0 - smoothstep( 0.09, 0.2, gPixel );
    gPaneTo = normalize( geometryNormal + mat3( viewMatrix ) * ( aside * lean.x + vec3( 0.0, lean.y, 0.0 ) ) );
  }
#endif
  if ( gPane > 0.0 ) {
    // two casements one behind the other: four surfaces of glass and more
    vec3 r = reflect( - geometryViewDir, gPaneTo ) * mat3( viewMatrix );
    float slight = 1.0 - clamp( dot( geometryViewDir, gPaneTo ), 0.0, 1.0 ), f = gPaneShine + ( 1.0 - gPaneShine ) * slight * slight * slight * slight * slight;
    vec3 out1 = normalize( vec3( gN.x, 0.0, gN.z ) + 1e-4 );
    if ( dot( r, out1 ) < 0.02 ) r = normalize( r + out1 * ( 0.02 - dot( r, out1 ) ) );
    totalEmissiveRadiance = totalEmissiveRadiance * ( 1.0 - 0.6 * f * gPane ) + gPane * f * gAcross( gW, r, out1, 16.0 );
    material.diffuseColor *= 1.0 - f * gPane;
    gDull = 1.0 - gPane;
  }
#endif
#ifdef G_GLASSHOUSE
  // The reflected lobe sees the same vault, foliage and earth as
  // diffuse light. Preserve the direct glints on the top of the leaf.
  vec2 underGlass = housePoint(gW);
  if (inVault(underGlass)) {
    float glassView = clamp(.38 + .37*gR.y + .16*dot(gR.xz,garden),.04,.86);
    float foliage = underGlass.x < -32.8 ? .36 : .63;
    gDull *= glassView * foliage;
  }
#endif
  if ( gDull > 0.0 ) radiance += gDull * gSkyImage( gR, material.roughness ) * mix( 0.2, 1.0, gSeen( gS, gR ) );
#endif
`;
// flat leaves carry the light of the plant they belong to: the same from both sides
swap('normal_fragment_begin', 'normal *= faceDirection;', '#ifndef G_SPRIG\n\t\tnormal *= faceDirection;\n\t\t#endif');
swap('fog_pars_fragment', '#ifdef USE_FOG', '#ifdef USE_FOG\n\tuniform float gHaze;');
swap('fog_fragment', 'fogDensity * fogDensity * vFogDepth * vFogDepth', opticalDepth('fogDensity', 'vFogDepth'));
swap('fog_fragment', 'gl_FragColor.rgb = mix(', 'fogFactor = max( fogFactor, gHaze * smoothstep( - 350.0, 900.0, vFogDepth - 720.0 ) );\n\tgl_FragColor.rgb = mix(');

// every material gets the shared uniforms, also those with a shader hook of their own
type Hook = THREE.Material['onBeforeCompile'];

// Hooks often call their predecessor (e.g. cutaway). Decode exactly once,
// after the outer hook has added the building attribute and the depth pass.
let nesting = 0;
// Wind stays in world metres, including on rotated, non-uniformly scaled
// instances. The same hinge moves the paint and its underlying surface.
function windShader(source: string): string {
  return `
uniform vec3 gAir;
uniform float gCloth;
#ifdef G_FLEX
  attribute vec2 aFlex;
#endif
#if defined(G_CLOTH) && (defined(G_FLEX) || defined(G_UMBRELLA))
  varying vec2 vFabric;
#endif
` + source.replace('#include <begin_vertex>', `#include <begin_vertex>
  mat3 basisAir = mat3(modelMatrix);
  #ifdef USE_INSTANCING
    basisAir *= mat3(instanceMatrix);
  #endif
  vec3 flow = vec3(gAir.x, 0., gAir.y) * smoothstep(.015,.08,gAir.z) * basisAir;
  #ifdef G_UMBRELLA
    // Thread spacing is measured on the unbent canopy in metres. The
    // hanging skirt needs its vertical coordinate instead of radial depth.
    #ifdef G_CLOTH
    vec3 clothAt = position * vec3(length(basisAir[0]),length(basisAir[1]),length(basisAir[2]));
    vFabric = abs(normal.y)>.35 ? clothAt.xz : vec2(abs(normal.x)>abs(normal.z)?clothAt.z:clothAt.x,clothAt.y);
    #endif
    // Only the skirt can move. Even the lowest sag between ribs is held.
    flow /= max(vec3(.0001), vec3(dot(basisAir[0],basisAir[0]),dot(basisAir[1],basisAir[1]),dot(basisAir[2],basisAir[2])));
    transformed += flow * (.018 + .005 * sin(gCloth)) * smoothstep(.055,.17,-position.y);
  #elif defined(G_HUNG)
    // Small-angle rotation about the cable, common to hat and bowl.
    vec2 lean = flow.xz * (.026 + .004 * sin(.5 * gCloth));
    transformed.xz += (.55 - position.y) * lean;
    transformed.y += dot(lean, position.xz);
  #else
    #ifdef G_FLEX
      vec2 slack = aFlex;
      #ifdef G_CLOTH
        // Coordinates on the unbent roll. They follow the hem in wind.
        vec3 roll = abs(normal.y)>.98 ? vec3(1.,0.,0.) : normalize(vec3(normal.z,0.,-normal.x));
        vFabric = vec2(dot(position,roll),dot(position,cross(normal,roll)));
      #endif
    #else
      vec2 slack = uv;
    #endif
    transformed += flow * (slack.x + .34 * sin(gCloth) * slack.y);
  #endif`);
}

Object.defineProperty(THREE.Material.prototype, 'onBeforeCompile', {
  configurable: true,
  get(this: THREE.Material): Hook {
    const own = hooks.get(this);
    return (shader, renderer) => {
      nesting++;
      try {
        own?.call(this, shader, renderer);
      } finally {
        nesting--;
      }
      if (!nesting && this.defines) {
        const d = this.defines;
        if ('G_FLAG' in d || 'G_FLEX' in d || 'G_HUNG' in d || 'G_UMBRELLA' in d)
          shader.vertexShader = windShader(shader.vertexShader);
      }
      if (!nesting && this.defines?.G_HANDS !== undefined) shader.vertexShader = timeShader(shader.vertexShader);
      if (!nesting && !(this as THREE.RawShaderMaterial).isRawShaderMaterial) shader.vertexShader = paintShader(gridShader(shader.vertexShader));
      if (this.defines?.G_STREAM !== undefined) G.gStreamBed.value ??= streamBed();
      if (this.defines?.G_WATER !== undefined) G.gWaves.value ??= waves();
      Object.assign(shader.uniforms, G, SCANS);
    };
  },
  set(this: THREE.Material, fn: Hook) {
    hooks.set(this, fn);
  },
});
THREE.Material.prototype.customProgramCacheKey = function (this: THREE.Material) {
  return hooks.get(this)?.toString() ?? '';
};

/** Paving cleared of snow, things kept clean, and so on. */
export function mark(mat: THREE.Material, ...flags: Array<'G_FLEX' | 'G_HUNG' | 'G_UMBRELLA' | 'G_FLAG' | 'G_CLOTH' | 'G_WATER' | 'G_RIVER' | 'G_INOX' | 'G_ROAD' | 'G_CLEAN' | 'G_NO_SNOW' | 'G_ROSE' | 'G_LEAF' | 'G_GHOST' | 'G_MIRROR' | 'G_GLAZING' | 'G_PANES' | 'G_PANE' | 'G_SHEET' | 'G_TIMBER' | 'G_PAVED' | 'G_STATUE' | 'G_PLASTER' | 'G_BACK' | 'G_WORN' | 'G_BASE' | 'G_SPRIG' | 'G_LAWN' | 'G_PATH' | 'G_SOIL' | 'G_CONCRETE' | 'G_SHARP' | 'G_STAIN' | 'G_STAIR'>): void {
  if (flags.includes('G_MIRROR') || flags.includes('G_GLAZING')) flags.push('G_PANES');
  if (flags.includes('G_FLAG') || flags.includes('G_MIRROR') || flags.includes('G_RIVER') || flags.includes('G_STAIR')) mat.defines = { ...mat.defines, USE_UV: '' };
  mat.defines = { ...mat.defines, ...Object.fromEntries(flags.map((f) => [f, ''])) };
}

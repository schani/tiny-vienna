import * as THREE from 'three';
import { mark } from '../../render/shading';
import { REACH, SKIN, TAU } from './format';

/**
 * How leaves and bark are lit. Every shoot knows how much crown lies between it and the light from any side (`aTau`), so that a crown is dark
 * inside and bright at its edge also where the shadow map is too coarse to show it. Shoots lie in the list in random order: from afar only the
 * first are drawn, larger, and each shrinks away before its turn to go comes, so nothing pops.
 */

/** drawn width in pixels below which shoots begin to stand for one another, in the picture and in the finer shadows, and how large one may get against its crown */
export const FEW = 38, FEW_SHADED = 13;
const HUGE = 0.66;

export const flora = {
  uLeafLook: { value: null as THREE.Texture | null },
  uLeafForm: { value: null as THREE.Texture | null },
  uBarkLook: { value: null as THREE.Texture | null },
  uBarkForm: { value: null as THREE.Texture | null },
  /** optical depth of the crown before a shoot beyond which it is left out */
  uDeep: { value: 2.6 },
  /** which of them shows flowers */
  uBloom: { value: -1 },
  /** size of its pictures against the usual, 1: has one without leaves */
  uLeafKind: { value: Array.from({ length: 24 }, () => new THREE.Vector2(1, 0)) },
  uBarkSize: { value: Array.from({ length: 12 }, () => new THREE.Vector2(1, 1)) },
};
/** what the year does to leaves that fall: how far they have turned, how many are left, how large they are, 1: only the twigs */
export interface Year { uTurn: { value: number }; uLeft: { value: number }; uGrown: { value: number }; uBare: { value: number } }
export const newYear = (): Year => ({ uTurn: { value: 0 }, uLeft: { value: 1 }, uGrown: { value: 1 }, uBare: { value: 0 } });

/** the crown leans as one, its boughs a little by themselves; `at`: metres in the tree */
const SWAY = /* glsl */ `
vec3 sway( vec3 at, vec3 foot ) {
  float t = foot.x * 0.05 + foot.z * 0.04 - gTime * 0.9, high = clamp( at.y / 14.0, 0.0, 1.4 );
  float out_ = length( at.xz ) * 0.16;
  return gWind * high * high * vec3( 0.09 * sin( t ) + 0.05 * out_ * sin( gTime * 1.9 + at.x * 0.9 + at.y * 0.5 + t ), 0.03 * out_ * sin( gTime * 1.6 + at.z * 1.1 + t * 2.0 ), 0.05 * sin( t * 1.3 + 1.0 ) + 0.05 * out_ * cos( gTime * 1.7 + at.z * 0.8 + t ) );
}`;

const SHOOTS = /* glsl */ `
attribute vec4 aAt, aFrame, aLook, aTau;
/** radius of the crown, -, mean width of a shoot, 1: stands bare in winter */
attribute vec4 aTree;
uniform float uTall, uFew, uDeep, uLeft, uGrown, uBare;
uniform vec2 uLeafKind[ 24 ];
${SWAY}
vec3 open( vec2 f ) {
  vec3 n = vec3( f.x, 1.0 - abs( f.x ) - abs( f.y ), f.y );
  float t = max( - n.y, 0.0 );
  n.x += n.x >= 0.0 ? - t : t;
  n.z += n.z >= 0.0 ? - t : t;
  return normalize( n );
}
struct Shoot { vec3 root, p, across, along, face, uv, tint; float luck, wide; mat3 turn; };
Shoot shoot() {
  Shoot s;
  mat4 m = modelMatrix * instanceMatrix;
  vec3 scale = vec3( length( m[ 0 ].xyz ), length( m[ 1 ].xyz ), length( m[ 2 ].xyz ) );
  s.turn = mat3( m[ 0 ].xyz / scale.x, m[ 1 ].xyz / scale.y, m[ 2 ].xyz / scale.z );
  vec3 at = aAt.xyz * ${REACH.toFixed(1)};
  s.root = ( m * vec4( at, 1.0 ) ).xyz;
  s.root += sway( at * scale, m[ 3 ].xyz );
  s.along = normalize( mat3( m ) * open( aFrame.xy ) );
  s.face = open( aFrame.zw );
  s.face = s.turn * s.face;
  s.face = normalize( s.face - s.along * dot( s.face, s.along ) );
  float luck = floor( aLook.y * 255.0 + 0.5 );
  s.luck = fract( luck * 0.618 );
  float layer = 0.0, hung = 1.0;
  s.tint = vec3( 1.0 );
#ifdef USE_INSTANCING_COLOR
  layer = floor( instanceColor.r * 0.25 );
  // leaves that are gone from this tree, in eighths
  float gone = floor( instanceColor.g * 0.25 );
  hung = 1.0 - gone / 8.0;
  s.tint = vec3( instanceColor.r - 4.0 * layer, instanceColor.g - 4.0 * gone, instanceColor.b );
#endif
  vec2 kind = uLeafKind[ int( layer + 0.5 ) ];
  // drawn pixels for a metre here
  float away = projectionMatrix[ 2 ][ 3 ] == 0.0 ? 1.0 : max( 0.5, - ( viewMatrix * vec4( s.root, 1.0 ) ).z );
  float dense = projectionMatrix[ 1 ][ 1 ] * uTall * 0.5 / away;
  float room = ( scale.x + scale.z ) * 0.5, mine = kind.x * aLook.x * 2.0 * clamp( sqrt( room ), 0.85, 1.25 );
  float more = clamp( uFew / ( aTree.z * dense ), 1.0, max( 1.0, ${HUGE} * aTree.x * room / aTree.z ) );
  // one that stands for others stays where its middle was
  s.root -= s.along * mine * ( more - 1.0 ) * 0.5;
  float keep = 1.18 * pow( more, - 1.8 ) * uLeft * hung;
  s.wide = mine * more * uGrown * ( 1.0 - smoothstep( keep * 0.85, keep, aAt.w ) );
#ifdef FACES
  // seen from the edge a flat picture is a line, as no shoot is
  vec3 look = projectionMatrix[ 2 ][ 3 ] == 0.0 ? vec3( viewMatrix[ 0 ][ 2 ], viewMatrix[ 1 ][ 2 ], viewMatrix[ 2 ][ 2 ] ) : normalize( cameraPosition - s.root - s.along * mine * 0.4 );
  s.wide *= smoothstep( 0.05, 0.17, abs( dot( look, s.face ) ) );
  // and what lies behind so much of the crown is not seen at all
  float hidden = ( aTau.x + dot( aTau.yzw, look * s.turn ) ) * ${TAU.toFixed(1)} * uLeft * hung * ( 1.0 - uBare * aTree.w );
  s.wide *= 1.0 - smoothstep( uDeep * 0.8, uDeep, hidden );
#endif
  float corner = floor( aLook.w * 3.0 + 0.5 ), x = mod( corner, 2.0 ), y = floor( corner * 0.5 );
  s.across = cross( s.along, s.face );
  // the tip of a shoot trembles
  vec3 tremble = s.face * gWind * 0.05 * sin( gTime * 3.1 + s.luck * 40.0 + s.root.x ) * y;
  s.p = s.root + ( s.across * ( x - 0.5 ) + s.along * ( y - 0.03 ) + tremble ) * s.wide;
  bool bare = uBare * aTree.w * kind.y > 0.5;
  float cell = bare ? 3.0 : mod( luck, kind.y > 0.5 ? 3.0 : 4.0 ), flip = mod( floor( luck / 3.0 ), 2.0 );
  s.uv = vec3( ( vec2( mod( cell, 2.0 ), floor( cell * 0.5 ) ) + mix( vec2( 0.006 ), vec2( 0.994 ), vec2( flip > 0.5 ? 1.0 - x : x, 1.0 - y ) ) ) * 0.5, layer );
  if ( flip > 0.5 ) s.across = - s.across;
  return s;
}`;

/** shadows: close by from the map, just off the leaf itself; where its dots are coarse, from outside the crown, whose own shade is known */
const SHADE_AT = /* glsl */ `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  mat4 sm = directionalShadowMatrix[ 0 ];
  float dot_ = 1.0 / max( 1e-6, length( vec3( sm[ 0 ][ 0 ], sm[ 1 ][ 0 ], sm[ 2 ][ 0 ] ) ) * directionalLightShadows[ 0 ].shadowMapSize.x );
  vCoarse = smoothstep( 0.07, 0.26, dot_ );
  vDirectionalShadowCoord[ 0 ] = sm * vec4( place + sunward * mix( off + dot_ * 1.2, wayOut, vCoarse ), 1.0 );
#else
  vCoarse = 1.0;
#endif`;

const LEAF_VERTEX = /* glsl */ `
#define FACES
varying vec3 vViewPosition, vUvw, vAcross, vAlong, vFace, vTint, vFromUp, vFromDown;
varying vec4 vLit;
varying float vCoarse;
#include <common>
#include <fog_pars_vertex>
#include <lights_pars_begin>
#include <shadowmap_pars_vertex>
uniform float gWind, uTurn;
${SHOOTS}
void main() {
  Shoot s = shoot();
  vec4 mvPosition = viewMatrix * vec4( s.p, 1.0 );
  gl_Position = projectionMatrix * mvPosition;
  if ( s.wide <= 0.0 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
  vViewPosition = - mvPosition.xyz;
  vUvw = s.uv;
  mat3 eye = mat3( viewMatrix );
  vAcross = eye * s.across;
  vAlong = eye * s.along;
  vFace = eye * s.face;
  vTint = s.tint;
  vec3 place = s.p, sunward = normalize( directionalLights[ 0 ].direction * eye );
  float leaves = uLeft * mix( 1.0, 0.25, uBare * aTree.w );
  vec4 tau = aTau * ${TAU.toFixed(1)} * leaves;
  vec3 inTree = sunward * s.turn;
  float before = max( 0.0, tau.x + dot( tau.yzw, inTree ) );
  float wayOut = before * 0.9 + 0.5, off = 0.1;
  ${SHADE_AT}
  // the ground below lies in the shade of the crown itself
  float sky = pow( aLook.z, leaves ), below = exp( - max( 0.0, tau.x - tau.z ) * 0.7 ) * mix( 1.0, 0.45, leaves );
  vec4 openSky = gOpenSky( s.root + vec3( 0.0, 1.3, 0.0 ) );
  vec3 skyC = hemisphereLights[ 0 ].skyColor, earthC = hemisphereLights[ 0 ].groundColor;
  vec3 up = gIndirect( s.root, vec3( 0.0, 1.0, 0.0 ), openSky, skyC, earthC ), down = gIndirect( s.root, vec3( 0.0, - 1.0, 0.0 ), openSky, skyC, earthC );
  // light that leaves have thrown on to one another is green
  vec3 around = ( up * sky + down * below ) * 0.5;
  vFromUp = up * mix( sky, 1.0, 0.04 ) + around * vec3( 0.12, 0.17, 0.05 );
  vFromDown = down * mix( below, 1.0, 0.1 ) + around * vec3( 0.12, 0.17, 0.05 );
  // sun through the crown; sky seen; how far it has turned; luck
  float turned = clamp( uTurn * 1.7 - 0.7 * s.luck - 0.35 * ( 1.0 - sky ), 0.0, 1.0 );
  vLit = vec4( exp( - before * 0.68 ) * gCloud( s.root.xz ), sky, turned, s.luck );
  #include <fog_vertex>
}`;

const LEAF_FRAGMENT = /* glsl */ `
varying vec3 vUvw, vAcross, vAlong, vFace, vTint, vFromUp, vFromDown;
varying vec4 vLit;
varying float vCoarse;
uniform highp sampler2DArray uLeafLook, uLeafForm;
uniform float uBare, uBloom;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <bsdfs>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
void main() {
  vec4 look = texture( uLeafLook, vUvw );
  if ( look.a < 0.5 ) discard;
  vec4 form = texture( uLeafForm, vUvw );
  vec2 lean = vec2( form.a, form.g ) * 2.0 - 1.0;
  vec3 viewDir = normalize( vViewPosition );
  vec3 normal = normalize( vAcross * lean.x + vAlong * lean.y + vFace * sqrt( max( 0.04, 1.0 - dot( lean, lean ) ) ) );
  // the lower side is paler and dull
  bool under = dot( normal, viewDir ) < 0.0;
  if ( dot( vFace, viewDir ) < 0.0 != under ) normal = normalize( normal - 1.6 * dot( normal, viewDir ) * viewDir ), under = dot( vFace, viewDir ) < 0.0;
  if ( under ) normal = - normal;
  vec3 nonPerturbedNormal = normal;
  float grey = dot( look.rgb, vec3( 0.3, 0.6, 0.1 ) ), wood = smoothstep( 0.05, 0.02, form.r ) ;
  vec3 green = look.rgb * mix( vTint, vec3( 1.0 ), vLit.z );
  vec3 leaf = mix( green, vTint * ( 0.16 + grey * 3.8 ), smoothstep( 0.0, 1.0, vLit.z * 1.5 - 0.5 * fract( vLit.w * 7.0 + grey * 3.0 ) ) );
  leaf *= 0.86 + 0.28 * fract( vLit.w * 13.0 );
  leaf = mix( vec3( dot( leaf, vec3( 0.3, 0.6, 0.1 ) ) ) * vec3( 1.06, 1.0, 0.86 ), leaf, 0.8 ) * mix( 1.0, 1.2, vCoarse );
  leaf = mix( leaf, look.rgb, wood );
  // veins that are pale in the light are dark against it
  float petal = step( abs( vUvw.z - uBloom ), 0.5 ), vein = mix( pow( clamp( grey / 0.105, 0.5, 2.0 ), - 1.5 ), 1.0, petal );
  vec3 through = leaf * vein * mix( mix( vec3( 0.95, 1.1, 0.3 ), vec3( 0.95, 0.85, 0.4 ), vLit.z ), vec3( 0.8, 0.75, 0.75 ), petal ) * ( form.r * form.r ) * 2.0 * ( 1.0 - wood );
  if ( under && petal < 0.5 ) leaf = mix( leaf, dot( leaf, vec3( 0.3, 0.6, 0.1 ) ) * vec3( 1.08, 1.12, 0.92 ), 0.4 * ( 1.0 - wood ) ) * mix( 1.15, 1.0, wood );
  vec4 diffuseColor = vec4( leaf, 1.0 );
  vec3 totalEmissiveRadiance = vec3( 0.0 );
  float specularStrength = 1.0;
  #include <lights_lambert_fragment>
  leaf = diffuseColor.rgb;
  vec3 toSun = directionalLights[ 0 ].direction;
  float shade = 1.0;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  DirectionalLightShadow q = directionalLightShadows[ 0 ];
  shade = getShadow( directionalShadowMap[ 0 ], q.shadowMapSize, q.shadowIntensity, q.shadowBias, q.shadowRadius, vDirectionalShadowCoord[ 0 ] );
#endif
  shade *= mix( 1.0, vLit.x, vCoarse );
  float deep = form.b;
  vec3 sun = directionalLights[ 0 ].color * shade;
  float facing = dot( normal, toSun );
  gSunPart = RECIPROCAL_PI * sun * ( leaf * max( facing, 0.0 ) * mix( 0.6, 1.0, deep ) + through * max( - facing, 0.0 ) );
  // a waxed skin throws the sun and the pale sky back
  vec3 nW = normal * mat3( viewMatrix ), half_ = normalize( toSun + viewDir );
  float dull = under ? 0.25 : 1.0, graze = 0.03 + 0.3 * pow( 1.0 - max( 0.0, dot( normal, viewDir ) ), 5.0 );
  gSunPart += sun * dull * 0.075 * mix( 1.0, 0.5, vCoarse ) * pow( max( 0.0, dot( normal, half_ ) ), 22.0 ) * step( 0.0, facing ) * ( 1.0 - wood );
  float rise = 0.5 + 0.5 * nW.y;
  vec3 seen = mix( vFromDown, vFromUp, rise ), behind = mix( vFromUp, vFromDown, rise );
  vec3 light = gSunPart + RECIPROCAL_PI * deep * ( leaf * seen + through * behind );
  light += dull * graze * vLit.y * deep * ( 1.0 - wood ) * gSkyImage( reflect( - viewDir, normal ) * mat3( viewMatrix ), 0.5 ) * 0.8;
#if NUM_DIR_LIGHTS > 1
  light += RECIPROCAL_PI * directionalLights[ 1 ].color * leaf * max( 0.0, dot( normal, directionalLights[ 1 ].direction ) ) * vLit.y;
#endif
  gl_FragColor = vec4( light, 1.0 );
  #include <fog_fragment>
  #include <dithering_fragment>
  // no ink round leaves
  gNormalOut.rgb = vec3( 0.5 );
}`;

const LEAF_SHADOW_VERTEX = /* glsl */ `
varying vec3 vUvw;
#include <common>
uniform float gWind, gTime;
${SHOOTS}
void main() {
  Shoot s = shoot();
  vUvw = s.uv;
  gl_Position = s.wide > 0.0 ? projectionMatrix * viewMatrix * vec4( s.p, 1.0 ) : vec4( 2.0, 2.0, 2.0, 1.0 );
}`;
const LEAF_SHADOW_FRAGMENT = /* glsl */ `
varying vec3 vUvw;
uniform highp sampler2DArray uLeafLook;
#include <common>
#include <packing>
void main() {
  if ( texture( uLeafLook, vUvw ).a < 0.5 ) discard;
  gl_FragColor = packDepthToRGBA( gl_FragCoord.z );
}`;

const BOUGH = /* glsl */ `
attribute vec4 aAt, aNormal, aSkin, aTree;
#define SKIN ( aSkin * vec4( ${SKIN.map((v) => v.toFixed(2)).join()} ) )
${SWAY}
vec3 bough( out vec3 n, out vec3 foot ) {
  mat4 m = modelMatrix * instanceMatrix;
  vec3 at = aAt.xyz * ${REACH.toFixed(1)}, p = ( m * vec4( at, 1.0 ) ).xyz;
  vec3 scale = vec3( length( m[ 0 ].xyz ), length( m[ 1 ].xyz ), length( m[ 2 ].xyz ) );
  n = normalize( mat3( m ) * ( aNormal.xyz / ( scale * scale ) ) );
  foot = m[ 3 ].xyz;
  return p + sway( at * scale, foot );
}`;
const WOOD_VERTEX = /* glsl */ `
varying vec3 vViewPosition, vNormal, vTint, vFromUp, vFromDown;
varying vec4 vSkin, vLit;
varying float vCoarse, vSide, vLayer;
#include <common>
#include <fog_pars_vertex>
#include <lights_pars_begin>
#include <shadowmap_pars_vertex>
uniform float gWind, uLeft, uBare;
uniform vec2 uBarkSize[ 12 ];
${BOUGH}
void main() {
  vec3 n, foot, place = bough( n, foot );
  vec4 skin = SKIN;
  vec4 mvPosition = viewMatrix * vec4( place, 1.0 );
  gl_Position = projectionMatrix * mvPosition;
  vViewPosition = - mvPosition.xyz;
  vNormal = mat3( viewMatrix ) * n;
  vLayer = 0.0;
  vTint = vec3( 1.0 );
#ifdef USE_INSTANCING_COLOR
  vLayer = floor( instanceColor.r * 0.25 );
  vTint = vec3( instanceColor.r - 4.0 * vLayer, instanceColor.gb );
#endif
  vec2 size = uBarkSize[ int( vLayer + 0.5 ) ];
  // the pattern closes round every bough; young ones have a finer one
  float fine = clamp( skin.w / size.x, 0.3, 1.0 ), round_ = max( 1.0, floor( skin.w / ( size.x * fine ) + 0.5 ) );
  vSkin = vec4( skin.x * round_, - skin.y / ( size.y * fine ), skin.z, place.y - foot.y );
  mat3 eye = mat3( viewMatrix );
  vec3 sunward = normalize( directionalLights[ 0 ].direction * eye );
  float leaves = uLeft * mix( 1.0, 0.2, uBare * aTree.w ), sky = pow( max( 0.02, aNormal.w ), leaves );
  float wayOut = aTree.x * ( 1.0 - sky ) + 0.4, off = 0.03 + skin.z * 0.1;
  place += n * 0.03;
  ${SHADE_AT}
  vec4 openSky = gOpenSky( place + n * 1.3 );
  vec3 skyC = hemisphereLights[ 0 ].skyColor, earthC = hemisphereLights[ 0 ].groundColor;
  vFromUp = gIndirect( place, normalize( n + vec3( 0.0, 0.6, 0.0 ) ), openSky, skyC, earthC ) * mix( 0.26, 1.0, sky );
  vFromDown = gIndirect( place, normalize( n - vec3( 0.0, 0.6, 0.0 ) ), openSky, skyC, earthC ) * mix( 0.6, 1.0, sky );
  vLit = vec4( mix( sky, 1.0, 0.1 ) * gCloud( place.xz ), sky, 0.0, 0.0 );
  vSide = n.y;
  #include <fog_vertex>
}`;
const WOOD_FRAGMENT = /* glsl */ `
varying vec3 vNormal, vTint, vFromUp, vFromDown;
varying vec4 vSkin, vLit;
varying float vCoarse, vSide, vLayer;
uniform highp sampler2DArray uBarkLook, uBarkForm;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <bsdfs>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
void main() {
  vec3 uvw = vec3( vSkin.xy, vLayer );
  vec4 look = texture( uBarkLook, uvw );
  vec3 normal = normalize( vNormal ), nonPerturbedNormal = normal;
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
  vec3 bark = look.rgb * vTint;
  bark = mix( bark, vec3( dot( bark, vec3( 0.4, 0.5, 0.1 ) ) ) * vec3( 1.0, 0.86, 0.7 ), 0.6 * young );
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
  gNormalOut.rgb = vec3( 0.5 );
}`;
const WOOD_SHADOW_VERTEX = /* glsl */ `
#include <common>
uniform float gWind, gTime;
${BOUGH}
void main() {
  vec3 n, foot;
  gl_Position = projectionMatrix * viewMatrix * vec4( bough( n, foot ), 1.0 );
}`;
const WOOD_SHADOW_FRAGMENT = /* glsl */ `
#include <common>
#include <packing>
void main() { gl_FragColor = packDepthToRGBA( gl_FragCoord.z ); }`;

export interface Skin { mat: THREE.ShaderMaterial; shadow: THREE.ShaderMaterial }
const skin = (name: string, own: Record<string, { value: unknown }>, vertexShader: string, fragmentShader: string, side: THREE.Side, vertexShadow: string, fragmentShadow: string): Skin => {
  // G_CROWN: shades itself, corners and all
  const mat = new THREE.ShaderMaterial({ name, defines: { G_CROWN: '' }, vertexShader, fragmentShader, side, lights: true, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...own, uTall: { value: 1000 }, uFew: { value: FEW }, uDeep: flora.uDeep } });
  const shadow = new THREE.ShaderMaterial({ name: `${name} shadow`, vertexShader: vertexShadow, fragmentShader: fragmentShadow, side: THREE.DoubleSide, uniforms: { ...own, uTall: { value: 4096 }, uFew: { value: FEW_SHADED } } });
  mark(mat, 'G_CLEAN');
  return { mat, shadow };
};
export const leafSkin = (year: Year): Skin => skin('leaves', { ...year, uLeafKind: flora.uLeafKind, uBloom: flora.uBloom, uLeafLook: flora.uLeafLook, uLeafForm: flora.uLeafForm }, LEAF_VERTEX, LEAF_FRAGMENT, THREE.DoubleSide, LEAF_SHADOW_VERTEX, LEAF_SHADOW_FRAGMENT);
export const woodSkin = (year: Year): Skin => skin('bark', { uLeft: year.uLeft, uBare: year.uBare, uBarkLook: flora.uBarkLook, uBarkForm: flora.uBarkForm, uBarkSize: flora.uBarkSize }, WOOD_VERTEX, WOOD_FRAGMENT, THREE.FrontSide, WOOD_SHADOW_VERTEX, WOOD_SHADOW_FRAGMENT);

/** share of the shoots that can be seen where a metre has so many pixels */
export const share = (dense: number, size: number, crown: number, few = FEW): number => {
  const more = Math.min(Math.max(1, few / (size * dense)), Math.max(1, (HUGE * crown) / size));
  return Math.min(1, 1.18 * more ** -1.8);
};

import * as THREE from 'three';
import { note } from '../render/recipes';
import { mark } from '../render/shading';
import { RELIEF, WALL_LEVEL, type Sheet } from './facadeSheets';
import { AWAY, NOTCH } from './growing';

/** Storeys from here up are drawn plain: courtyards and backs. */
export const PLAIN_STOREY = 100;
/** from here up: wall without windows */
export const BLANK_STOREY = 200;
/** Axes from here up use the next column of the sheet. */
export const COLUMN_AXES = 1000;

const PARS = /* glsl */ `
varying vec3 vTrim;
varying vec3 vCells;
/** size of a cell in metres; metres from the ends of the wall */
varying vec4 vWall;
uniform float uPier;
/** no window: one would not fit here whole */
bool fBlind = false;
vec2 fOn( vec2 at ) { return vec2( fBlind ? uPier : at.x, at.y ); }
uniform sampler2D uRooms;
uniform vec3 uGrid;
/** pixels of the sheet, of which a smaller copy may be in place */
uniform vec2 uSheet;
uniform vec4 uOpening[ 4 ];
/** recess of the openings, rise of a round head, reach of the mouldings */
uniform vec3 uDeep;
uniform vec3 uFrame;
uniform vec4 uAccent;
float fSun = 1.0;
vec3 fGlow = vec3( 0.0 );
vec3 fFlat;
float fGloss = 0.0;
vec2 fDx, fDy, fHx, fHy;
float fRow, fColumn;
float fRowOf( float storey ) { return uGrid.y < 1.5 ? 0.0 : uGrid.y < 2.5 ? mod( storey, 2.0 ) : storey < 0.0 || storey > 90.0 ? 3.0 : storey < 2.0 ? storey : 2.0 + mod( storey, 2.0 ); }
/** metres the relief stands out of the wall; reads on into the storeys above and below */
float fOut( vec2 at, float storey ) {
  at = fOn( at );
  float up = uGrid.y < 1.5 ? 0.0 : floor( at.y );
  float row = up == 0.0 ? fRow : fRowOf( storey + up );
  return ( textureGrad( map, vec2( ( fColumn + at.x ) / uGrid.x, ( row + clamp( at.y - up, 0.002, 0.998 ) ) / uGrid.y ), fHx, fHy ).r - ${WALL_LEVEL.toFixed(2)} ) * ${RELIEF.toFixed(2)};
}
vec4 fSheet( vec2 at ) { at = fOn( at ); return textureGrad( map, vec2( ( fColumn + at.x ) / uGrid.x, ( fRow + clamp( at.y, 0.002, 0.998 ) ) / uGrid.y ), fDx, fDy ); }
/** height alone, its edges as round as plaster and paint leave them */
float fRise( vec2 at ) { at = fOn( at ); return textureGrad( map, vec2( ( fColumn + at.x ) / uGrid.x, ( fRow + clamp( at.y, 0.002, 0.998 ) ) / uGrid.y ), fHx, fHy ).r; }
/** metres from the edge of the opening, negative within */
float fEdge( vec2 at, vec4 o, vec2 size ) {
  vec2 q = abs( at - 0.5 * ( o.xy + o.zw ) ) - 0.5 * ( o.zw - o.xy );
  q *= size;
  float d = max( q.x, q.y );
  float spring = o.w - uDeep.y;
  if ( uDeep.y > 0.0 && at.y > spring ) d = length( ( at - vec2( 0.5, spring ) ) * size ) - 0.5 * ( o.z - o.x ) * size.x;
  return d;
}
float fHash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
`;

const FACE = /* glsl */ `
vec2 cells = vCells.xy;
vec2 cell = floor( cells ), at = cells - cell;
// about metres, for noise; the measured size of a cell flickers from pixel to pixel
vec2 spread = cells * vec2( 3.4, 3.8 );
fRow = fRowOf( cell.y );
fColumn = mod( floor( vCells.z + 0.5 ), uGrid.x );
vec2 gx = dFdx( cells ), gy = dFdy( cells );
// a little sharper than usual, or glazing bars wash out
fDx = 0.62 * gx / uGrid.xy;
fDy = 0.62 * gy / uGrid.xy;
fFlat = normalize( vNormal );
vec3 px = dFdx( - vViewPosition ), py = dFdy( - vViewPosition );
float det = gx.x * gy.y - gx.y * gy.x;
// a wall without a grid
bool bare = abs( det ) < 1e-9;
vec3 T = bare ? vec3( 1.0, 0.0, 0.0 ) : ( px * gy.y - py * gx.y ) / det, B = bare ? vec3( 0.0, 1.0, 0.0 ) : ( py * gx.x - px * gy.x ) / det;
vec2 size = vec2( length( T ), length( B ) );
// solid stone: its mouldings stand out by themselves
bool framed = vWall.y > 0.01, solid = framed && vWall.x < 0.001;
if ( framed ) {
  // measured from pixel to pixel the size is off by a few per cent, another few at every pixel, and all edges grow hairs
  vec3 up = viewMatrix[ 1 ].xyz, across = normalize( cross( fFlat, up ) );
  float way = dot( T, across ) < 0.0 ? - 1.0 : 1.0;
  size = vec2( solid ? 3.0 : vWall.x, vWall.y );
  T = across * way / size.x;
  B = normalize( up - fFlat * dot( up, fFlat ) ) / size.y;
  vec4 o = uOpening[ int( fRow ) ];
  vec2 room = way > 0.0 ? vWall.zw : vWall.wz;
  room -= vec2( at.x - o.x, o.z - at.x ) * size.x;
  fBlind = solid || min( room.x, room.y ) < 0.2;
} else {
  T /= size.x * size.x;
  B /= size.y * size.y;
}
vec3 eye = isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vViewPosition );
float pixel = max( length( px ), length( py ) );
const float SOFT = 0.022;
fHx = pixel < SOFT && ! bare ? vec2( SOFT / size.x / uGrid.x, 0.0 ) : fDx;
fHy = pixel < SOFT && ! bare ? vec2( 0.0, SOFT / size.y / uGrid.y ) : fDy;
// laid out by eye: no two windows sit quite alike, no moulding runs quite level
if ( ! bare && ! solid && pixel < 0.2 ) at += ( vec2( at.y - 0.5, 0.5 - at.x ) * size.yx * 0.006 * ( vec2( fHash( cell + 3.7 ), fHash( cell + 8.9 ) ) - 0.5 ) + 0.008 * ( vec2( gNoise( cells * vec2( 0.61, 0.83 ) + 3.0 ), gNoise( cells * vec2( 0.57, 0.77 ) + 31.0 ) ) - 0.5 ) ) / size;
vec2 slant = - vec2( dot( eye, T ), dot( eye, B ) ) / max( 0.12, dot( eye, fFlat ) );
float near = 1.0 - smoothstep( 0.09, 0.2, pixel );
// across a square mouldings are too small to have a shape, but they still throw shade
float middling = 1.0 - smoothstep( 0.22, 0.5, pixel );
bool blank = bare || ( uGrid.y > 1.5 && cell.y > ${(BLANK_STOREY - 10).toFixed(1)} );
// the eye's ray comes in over the mouldings and ends on the first it meets
float reach3 = solid ? 0.0 : uDeep.z * near, high = 0.0;
if ( ! blank && reach3 > 0.004 ) {
  // steps longer than a moulding is thick leave a sawtooth along its rim
  float STEPS = clamp( ceil( length( slant * size ) * reach3 / max( pixel, 0.012 ) ), 14.0, 110.0 );
  float from = reach3, to = 0.0;
  bool met = false;
  for ( float i = 1.0; i <= STEPS; i ++ ) {
    to = reach3 * ( 1.0 - i / STEPS );
    if ( fOut( at - slant * to, cell.y ) * near > to + 0.001 ) { met = true; break; }
    from = to;
  }
  if ( met ) {
    for ( int i = 0; i < 5; i ++ ) {
      float half1 = 0.5 * ( from + to );
      if ( fOut( at - slant * half1, cell.y ) * near > half1 ) to = half1; else from = half1;
    }
    high = to;
    at -= slant * high;
    vec2 over = vec2( floor( at.x ), uGrid.y < 1.5 ? 0.0 : floor( at.y ) );
    cell += over;
    at -= over;
    spread = ( cell + at ) * vec2( 3.4, 3.8 );
    fRow = fRowOf( cell.y );
  }
}
vec4 hole = fBlind ? vec4( 9.0, 9.0, 9.1, 9.1 ) : uOpening[ int( fRow ) ];
float edge = blank ? 9.0 : fEdge( at, hole, size );
vec2 seen = at + slant * uDeep.x * near;
float within = 1.0 - smoothstep( - 0.5 * pixel, 0.5 * pixel, edge );
float beyond = 1.0 - smoothstep( - 0.5 * pixel, 0.5 * pixel, fEdge( seen, hole, size ) );
vec4 face = blank ? vec4( ${WALL_LEVEL.toFixed(2)}, 0.945, 0.0, 1.0 ) : fSheet( at );
if ( high > 0.0 ) {
  // the flanks of a moulding have its colour, not that of the wall it stands on
  vec2 tx = uGrid.xy / uSheet;
  vec2 climb = vec2( fOut( at + vec2( tx.x, 0.0 ), cell.y ) - fOut( at - vec2( tx.x, 0.0 ), cell.y ), fOut( at + vec2( 0.0, tx.y ), cell.y ) - fOut( at - vec2( 0.0, tx.y ), cell.y ) ) / ( 2.0 * tx * size );
  float steep = length( climb );
  if ( steep > 0.3 ) face.gb = mix( face.gb, fSheet( at + climb / steep * 2.2 * tx.y * size.y / size ).gb, smoothstep( 0.3, 1.0, steep ) );
}
vec4 deep = near > 0.0 && ! blank ? fSheet( seen ) : face;
vec3 wall = vColor;
vec3 trim = uAccent.a > 0.0 ? uAccent.rgb : vTrim.r > 0.0 ? vTrim : vColor;
float mottle = 1.0 + 0.035 * ( gNoise( spread * 0.9 + cell.y * 7.0 ) - 0.5 ) + 0.03 * ( gNoise( spread * 4.0 ) - 0.5 ) * near;
vec3 plaster = mix( wall, trim, face.b ) * ( 1.0 - 1.45 * ( 1.0 - face.g ) ) * mottle;
gBack = blank || cell.y > ${(PLAIN_STOREY - 10).toFixed(1)} ? 1.0 : 0.0;
#ifdef G_FLOOD
gWorn = fHash( vec2( floor( vFlood.z + 0.5 ), 5.0 ) );
#endif
gWorn = mix( 0.12 + 0.88 * gWorn, 0.4 + 0.6 * gWorn, gBack );
if ( ! blank && middling > 0.0 ) {
  // corners between wall and mouldings get less of the sky
  vec2 wide = vec2( max( 0.11, 0.8 * pixel ) ) / size;
  float around = 0.25 * ( fOut( at + vec2( wide.x, 0.0 ), cell.y ) + fOut( at - vec2( wide.x, 0.0 ), cell.y ) + fOut( at + vec2( 0.0, wide.y ), cell.y ) + fOut( at + vec2( 0.0, 2.0 * wide.y ), cell.y ) );
  plaster *= 1.0 - middling * mix( 0.6, 0.45, near ) * smoothstep( 0.0, 0.13, around - ( face.r - ${WALL_LEVEL.toFixed(2)} ) * ${RELIEF.toFixed(2)} );
  // every field between the mouldings was plastered and painted on another day
  plaster *= 0.965 + 0.07 * fHash( cell * vec2( 1.0, 3.0 ) + floor( at.y * 2.0 ) * 0.5 ) * middling;
}
if ( ! blank && near > 0.0 && within < 1.0 ) {
  float strand = gNoise( vec2( spread.x * 9.0, spread.y * 0.6 ) );
  float cloud = gNoise( spread * vec2( 1.7, 0.5 ) );
  // no rain gets under what sticks out: soot, thinning downwards; on top lies dust, which rain splashes up the wall
  float roofed = 0.0, dusty = 0.0;
  float ragged = 0.55 + 0.9 * mix( strand, gNoise( spread * vec2( 31.0, 4.0 ) ), 0.4 );
  for ( int i = 1; i < 7; i ++ ) {
    float d = 0.065 * float( i ) * ragged / size.y;
    roofed += 0.19 * smoothstep( 0.03, 0.22, fSheet( at + vec2( 0.0, d ) ).r - face.r );
    if ( i < 4 ) dusty += 0.33 * smoothstep( 0.03, 0.22, fSheet( at - vec2( 0.0, 0.4 * d ) ).r - face.r );
  }
  // beside the frame, which keeps the rain off
  float side = max( hole.x - at.x, at.x - hole.z ) * size.x;
  float beside = exp( - 5.5 * max( side, 0.0 ) ) * smoothstep( hole.y - 0.02, hole.y + 0.1, at.y ) * smoothstep( hole.w + 0.25 / size.y, hole.w, at.y ) * ( 0.35 + 0.65 * cloud );
  // water leaves the sill at its ends and runs down in thinning trails, past the floor below
  float storey = at.y > hole.w ? cell.y + 1.0 : cell.y;
  float below = ( at.y > hole.w ? 1.0 + hole.y - at.y : hole.y - at.y ) * size.y - 0.06;
  float right = step( 0.5, at.x );
  float luck = fHash( vec2( cell.x + right * 0.37, storey + 5.3 ) );
  float reach = 0.4 + 2.6 * luck * luck;
  float down = clamp( below / reach, 0.0, 1.0 );
  float wander = 0.05 * ( gNoise( vec2( spread.y * 0.9, cell.x * 7.0 + right * 3.0 ) ) - 0.5 );
  float trail = smoothstep( 0.085 - 0.05 * down, 0.0, abs( side - 0.05 - wander ) ) * step( 0.0, below ) * ( 1.0 - down ) * ( 0.4 + 0.6 * strand );
  float sheet = step( 0.0, below ) * exp( - 1.6 * below ) * step( side, 0.02 ) * smoothstep( 0.4, 0.75, strand );
  float grime = 0.62 * roofed * ( 0.55 + 0.45 * cloud ) + 0.6 * dusty * ( 0.5 + 0.5 * strand ) + 0.38 * beside + ( 0.35 + 0.65 * luck ) * trail + 0.3 * sheet;
  plaster *= mix( vec3( 1.0 ), vec3( 0.36, 0.335, 0.3 ), near * min( 0.78, ( 0.3 + 1.1 * gWorn ) * grime ) );
  // the corners of openings crack first
  float torn = fHash( cell + 91.0 + right );
  if ( torn > 0.965 - 0.09 * gWorn && at.y > hole.w && side > -0.4 ) {
    vec2 from = vec2( side, ( at.y - hole.w ) * size.y );
    float course = from.x - from.y * ( 0.25 + 0.5 * fHash( cell + 13.0 ) ) - 0.09 * ( gNoise( vec2( from.y * 6.0, torn * 90.0 ) ) - 0.5 ) - 0.03 * ( gNoise( vec2( from.y * 23.0, torn * 50.0 ) ) - 0.5 );
    plaster *= 1.0 - 0.55 * near * smoothstep( 0.004 + 0.6 * pixel, 0.0, abs( course ) ) * min( 1.0, 0.02 / pixel ) * smoothstep( 1.1, 0.5, from.y );
  }
}
// sunlight on the relief
#if NUM_DIR_LIGHTS > 0
vec3 toSun = directionalLights[ 0 ].direction;
float facing = dot( toSun, fFlat );
vec2 sunward = vec2( dot( toSun, T ), dot( toSun, B ) ) / max( 0.15, facing );
sunward *= min( 1.0, 1.5 / length( sunward * size ) );
if ( middling > 0.0 && facing > 0.0 && ! blank && ! solid ) {
  float dark = 0.0;
  if ( within < 1.0 ) {
    float foot = ( face.r - ${WALL_LEVEL.toFixed(2)} ) * ${RELIEF.toFixed(2)};
    float looks = near > 0.0 ? 12.0 : 4.0;
    for ( float i = 1.0; i <= looks; i ++ ) {
      float up = uDeep.z * i / looks;
      if ( foot + up > uDeep.z ) break;
      dark = max( dark, smoothstep( 0.0, 0.02, fOut( at + sunward * up, cell.y ) - foot - up ) );
    }
  }
  float inner = within > 0.0 ? smoothstep( - 0.03, 0.02, fEdge( seen + sunward * uDeep.x, hole, size ) ) : 0.0;
  fSun = 1.0 - mix( middling * dark * 0.95, max( near, 0.7 * middling ) * inner * beyond, within );
}
#endif
if ( within > 0.0 ) {
  float pick = fHash( cell + 0.5 ), other = fHash( cell + 19.7 );
  vec2 pane = ( seen + slant * 0.16 * near - hole.xy ) / ( hole.zw - hole.xy );
  if ( other > 0.5 ) pane.x = 1.0 - pane.x;
  float room = floor( pick * 16.0 );
  vec2 inRoom = clamp( pane, 0.02, 0.98 );
  vec2 grain = vec2( 1.0 / 8.0, 0.5 ) / ( hole.zw - hole.xy );
  vec3 behind = textureGrad( uRooms, ( vec2( mod( room, 8.0 ), floor( room / 8.0 ) ) + inRoom ) * vec2( 0.125, 0.5 ), gx * grain, gy * grain ).rgb;
  // each casement leans a little differently and shows another piece of sky or of the house across the street
  float leaf = pane.x < 0.5 ? 0.0 : 1.0;
  float tilt = fHash( cell + leaf * 3.1 + 7.3 );
  float sheen = smoothstep( 0.15, 0.95, pane.y * 0.75 + ( tilt - 0.5 ) * 0.9 + 0.22 * gNoise( pane * vec2( 1.3, 2.1 ) + tilt * 40.0 ) );
  // from afar the sky in them is painted, from close by it is looked up, see gAcross
  vec3 glass = mix( behind * 0.62 + mix( vec3( 0.012, 0.016, 0.02 ), vec3( 0.13, 0.17, 0.21 ), sheen ), behind * 0.45 + 0.004, near );
  vec3 sash = uFrame * deep.g * ( 0.96 + 0.06 * other );
  float isGlass = deep.b * beyond;
  vec3 opening = mix( sash, glass, deep.b );
  // reveal: soffit dark, sill bright
  vec2 out2 = ( seen - 0.5 * ( hole.xy + hole.zw ) ) * size;
  vec2 half2 = 0.5 * ( hole.zw - hole.xy ) * size;
  float upper = out2.y - half2.y, lower = - half2.y - out2.y, aside = abs( out2.x ) - half2.x;
  float jamb = upper > max( lower, aside ) ? 0.5 : lower > aside ? 0.97 : 0.74;
  opening = mix( trim * jamb, opening, beyond );
  // the reveal keeps the light out of its corners
  opening *= 1.0 - near * 0.3 * smoothstep( - 0.16, 0.0, fEdge( seen, hole, size ) ) * beyond;
  diffuseColor.rgb = mix( plaster, opening, within );
  fGloss = isGlass * within;
  if ( fGloss * near > 0.01 ) {
    gPane = fGloss * near;
    // drawn glass is wavy, and no casement hangs quite straight
    vec2 q = ( cell + seen ) * size * vec2( 3.1, 1.7 ) + tilt * 57.0;
    float here = gNoise( q ) + 0.4 * gNoise( q * 2.7 );
    vec2 wave = vec2( gNoise( q + vec2( 0.15, 0.0 ) ) + 0.4 * gNoise( q * 2.7 + vec2( 0.4, 0.0 ) ), gNoise( q + vec2( 0.0, 0.15 ) ) + 0.4 * gNoise( q * 2.7 + vec2( 0.0, 0.4 ) ) ) - here;
    vec2 lean = 0.05 * ( vec2( tilt, fHash( cell + leaf * 5.7 + 2.9 ) ) - 0.5 ) + 0.07 * wave;
    gPaneTo = normalize( fFlat + normalize( T ) * lean.x + normalize( B ) * lean.y );
  }
  float lit = step( 0.52, fHash( cell + 41.3 ) );
  vec3 lamp = mix( vec3( 1.0, 0.8, 0.52 ), vec3( 1.0, 0.92, 0.78 ), other );
  fGlow = fGloss * lit * lamp * ( 0.42 + 0.85 * behind.r + 0.25 * pane.y );
} else {
  diffuseColor.rgb = plaster;
}
gWall = 1.0 - within;
`;

const BUMP = /* glsl */ `
if ( near > 0.0 && ! blank && ! solid && fGloss < 1.0 ) {
  vec2 spot = mix( at, seen, within );
  // from close by the slope is that of a few texels, not of a pixel, or edges break into steps
  vec2 e = max( 1.7 * uGrid.xy / uSheet, vec2( pixel ) / size );
  vec2 rise = 0.5 * vec2( fRise( spot + vec2( e.x, 0.0 ) ) - fRise( spot - vec2( e.x, 0.0 ) ), fRise( spot + vec2( 0.0, e.y ) ) - fRise( spot - vec2( 0.0, e.y ) ) ) / e * ${RELIEF.toFixed(2)};
  vec3 slope = rise.x * T + rise.y * B;
  slope *= min( 1.0, 2.6 / max( length( slope ), 1e-3 ) );
  normal = normalize( mix( fFlat, normalize( fFlat - slope ), near * ( 1.0 - fGloss ) ) );
}
`;

export function facadeMaterial(sheet: Sheet, rooms: THREE.Texture, accent?: string): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ map: sheet.map, emissive: new THREE.Color('#ffc46b'), emissiveIntensity: 0, vertexColors: true, roughness: 0.9, metalness: 0.02 });
  mark(mat, 'G_PLASTER');
  return glazed(mat, rooms, {
    grid: sheet.grid, pier: sheet.pier, openings: sheet.openings.map((o) => o.toArray()), deep: [sheet.recess, sheet.arch, sheet.tall],
    frame: sheet.frame, accent: accent ? [...new THREE.Color(accent).toArray(), 1] : [0, 0, 0, 0],
  });
}

/** the numbers of a sheet that the shader needs */
export interface Glazing { grid: [number, number, number]; pier: Sheet['pier']; openings: number[][]; deep: number[]; frame: string; accent: number[] }

/** Gives a wall windows with depth and rooms behind them. */
export function glazed(mat: THREE.MeshStandardMaterial, rooms: THREE.Texture, of: Glazing): THREE.MeshStandardMaterial {
  const sheet = (mat.map?.userData.whole ?? mat.map?.image ?? { width: 1024, height: 1024 }) as { width: number; height: number };
  mark(mat, 'G_PANES');
  const uniforms = {
    uSheet: { value: new THREE.Vector2(sheet.width, sheet.height) },
    uRooms: { value: rooms },
    uGrid: { value: new THREE.Vector3(...of.grid) },
    uPier: { value: of.pier },
    uOpening: { value: of.openings.map((o) => new THREE.Vector4(...o)) },
    uDeep: { value: new THREE.Vector3(...of.deep) },
    uFrame: { value: new THREE.Color(of.frame) },
    uAccent: { value: new THREE.Vector4(...of.accent) },
  };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aTrim;\nattribute vec4 aWall;\nvarying vec4 vWall;\nvarying vec3 vTrim;\nvarying vec3 vCells;\nuniform vec3 uGrid;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vTrim = aTrim * aTrim;
vWall = vec4( aWall.xy * 0.001, aWall.zw * ${NOTCH.toFixed(3)} - ${AWAY.toFixed(1)} );
// apart from the column: numbers in the thousands leave no digits for the slope from pixel to pixel
vCells = vec3( vMapUv * uGrid.xz, 0.0 );
vCells.z = step( ${(COLUMN_AXES / 2).toFixed(1)}, vCells.x );
vCells.x -= vCells.z * ${COLUMN_AXES.toFixed(1)};`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${PARS}`)
      .replace('#include <map_fragment>', FACE)
      .replace('#include <color_fragment>', '')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( roughness, 0.12, fGloss );')
      .replace('#include <normal_fragment_maps>', BUMP)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= fGlow;')
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('gCloud( gW.xz );', 'gCloud( gW.xz ) * fSun;'))
      // ink lines follow the wall, not its mouldings
      .replace('#include <dithering_fragment>', 'gEven = fFlat;\ngBehind = ( within * uDeep.x * near - high ) / max( 0.12, dot( eye, fFlat ) );\n#include <dithering_fragment>');
  };
  note(mat, 'facade', rooms, of);
  mat.customProgramCacheKey = () => 'facade';
  return mat;
}

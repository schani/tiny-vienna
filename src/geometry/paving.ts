import { note } from '../render/recipes';
import * as THREE from 'three';
import { SCAN_PARS } from '../render/scans';
import { mark } from '../render/shading';

/**
 * Paving worked out stone by stone in the shader: no tile repeats, and each stone has its own size, slant, height and tone. Slabs have
 * sunk and shifted over the years, their edges are knocked off, some are cracked or have been replaced, and dirt lies in the joints. Texture coordinates are metres, v across the courses. After the photographs in reference/streets.
 */
export interface Paving {
  /** depth of a course and mean length of a stone in metres */
  course: number;
  length: number;
  /** how far joints stray from an even beat, 0..0.45: between courses, between stones */
  stray: [number, number];
  joint: number;
  /** radius of the corners, width of the rounded edge and its height */
  worn: number;
  round: number;
  crown: number;
  /** how deep the joints are, and how far a stone may have sunk below its neighbours, in metres */
  deep: number;
  sunk: number;
  /** most a stone leans, as a slope, and how far the courses wander in metres */
  lean: number;
  wander: number;
  /** bands of courses bowed into arcs: width and rise in metres */
  arcs?: [number, number];
  tones: string[];
  bed: string;
  /** 0..1: grass and moss in the joints */
  moss: number;
  /** 0..1: chipped edges, broken corners, cracks and mended places of large slabs */
  old?: number;
  /** 0..1: stains, chewing gum and what many feet leave behind */
  dirt?: number;
  /** 0..1: how alike stones of one tone are, and one place of the street the next */
  even?: number;
}

export const PAVING = {
  /** Großsteinpflaster */
  sett: { course: 0.18, length: 0.2, stray: [0.1, 0.24], joint: 0.013, worn: 0.05, round: 0.075, crown: 0.032, deep: 0.034, sunk: 0.012, lean: 0.08, wander: 0.05, tones: ['#928a80', '#a59c8f', '#7f776e', '#a0958a', '#8d8984', '#a69a87', '#776f67', '#988e80'], bed: '#4f4a42', moss: 0.45, dirt: 0.6 },
  /** Josefsplatz: large setts of grey, beige and brownish granite (reference/streets/josefsplatz/1.jpg) */
  josef: { course: 0.195, length: 0.22, stray: [0.1, 0.27], joint: 0.015, worn: 0.055, round: 0.08, crown: 0.035, deep: 0.036, sunk: 0.013, lean: 0.09, wander: 0.07, tones: ['#a8a198', '#b0a594', '#a58f7c', '#908e8c', '#b3ada3', '#b19f86', '#96897b', '#bab0a1'], bed: '#544d42', moss: 0.3, dirt: 0.5 },
  /** Kleinsteinpflaster in segmental arcs (reference/streets/annagasse/1.jpg) */
  smallsett: { course: 0.097, length: 0.1, stray: [0.12, 0.22], joint: 0.007, worn: 0.024, round: 0.036, crown: 0.015, deep: 0.02, sunk: 0.007, lean: 0.08, wander: 0.025, arcs: [1.4, 0.28], tones: ['#8f897f', '#7c776f', '#a19a8d', '#86827c', '#97907f', '#74706a', '#8a8885', '#9f988d'], bed: '#4d4841', moss: 0.3, dirt: 0.6 },
  /** sidewalk slabs */
  granite: { course: 0.5, length: 0.85, stray: [0.17, 0.36], joint: 0.0055, worn: 0.018, round: 0.015, crown: 0.006, deep: 0.026, sunk: 0.013, lean: 0.016, wander: 0.022, tones: ['#918e8a', '#817e7a', '#9a9794', '#7b7977', '#8a8682', '#9d9a96', '#858280', '#8e8b85'], bed: '#54524f', moss: 0.4, old: 1, dirt: 0.75 },
  /** In der Burg: slabs of an arm's length, warm beige to brown-grey, pale joints (reference/streets/in-der-burg/3.jpg) */
  burg: { course: 0.37, length: 0.58, stray: [0.12, 0.3], joint: 0.011, worn: 0.018, round: 0.024, crown: 0.006, deep: 0.018, sunk: 0.011, lean: 0.013, wander: 0.02, tones: ['#9a938b', '#8c847c', '#a29b93', '#857a71', '#968f88', '#a59d92', '#8f8a86', '#9b9084'], bed: '#8d8678', moss: 0.12, old: 0.8, dirt: 0.9 },
  /** Graben: mid-grey slabs in transverse courses (reference/streets/graben/11,15,16.jpg) */
  graben: { course: 0.45, length: 0.98, stray: [0.33, 0.4], joint: 0.0034, worn: 0.012, round: 0.009, crown: 0.0035, deep: 0.018, sunk: 0.007, lean: 0.009, wander: 0.012, tones: ['#8a8986', '#898885', '#8c8a87', '#888783', '#8b8a88', '#8d8c88', '#787a7c', '#717476'], bed: '#4a4947', moss: 0.1, old: 0.3, dirt: 0.45, even: 0.7 },
  /** Herrengasse: pale granite, here and there a brownish slab (reference/streets/herrengasse/1.jpg) */
  herren: { course: 0.42, length: 0.9, stray: [0.3, 0.38], joint: 0.0032, worn: 0.012, round: 0.009, crown: 0.0035, deep: 0.016, sunk: 0.006, lean: 0.008, wander: 0.01, tones: ['#a4a099', '#a29e97', '#a6a29b', '#a19d96', '#a5a19a', '#a39f98', '#a7a39c', '#8d857a'], bed: '#524f4a', moss: 0.08, old: 0.25, dirt: 0.4, even: 0.7 },
  /** Neuer Markt: large, evenly cut slabs of 2022, one grey (reference/streets/neuer-markt/5.jpg) */
  neumarkt: { course: 0.6, length: 1.05, stray: [0.12, 0.3], joint: 0.0034, worn: 0.012, round: 0.009, crown: 0.0035, deep: 0.018, sunk: 0.006, lean: 0.008, wander: 0.01, tones: ['#706e6c', '#6c6a68', '#747371', '#686765', '#72706e', '#6e6d6b', '#777573', '#6a6867'], bed: '#494745', moss: 0.05, old: 0.25, dirt: 0.5, even: 0.5 },
  /** Kärntner Straße: patchwork of light and dark granite (reference/streets/kaerntner-strasse/4-6.jpg) */
  kaerntner: { course: 0.57, length: 0.95, stray: [0.2, 0.42], joint: 0.0034, worn: 0.012, round: 0.009, crown: 0.0035, deep: 0.022, sunk: 0.01, lean: 0.011, wander: 0.014, tones: ['#8f8d8a', '#83817e', '#8c8a87', '#787673', '#686664', '#84817e', '#5b5957', '#94918e'], bed: '#4a4846', moss: 0.12, old: 0.6, dirt: 0.5, even: 0.5 },
  /** Stephansplatz: light granite sprinkled with darker slabs (reference/streets/stephansplatz/3.jpg) */
  steffl: { course: 0.56, length: 0.7, stray: [0.2, 0.33], joint: 0.0034, worn: 0.012, round: 0.009, crown: 0.0035, deep: 0.022, sunk: 0.01, lean: 0.01, wander: 0.013, tones: ['#858481', '#7e7d7a', '#8a8986', '#787774', '#6c6a68', '#83827e', '#605e5d', '#807f7c'], bed: '#696765', moss: 0.14, old: 0.6, dirt: 0.5, even: 0.5 },
  /** Granite cut twice as long as wide, in rows (reference/streets/naglergasse/1.jpg, bognergasse/1.jpg) */
  paver: { course: 0.2, length: 0.4, stray: [0.06, 0.16], joint: 0.006, worn: 0.014, round: 0.016, crown: 0.005, deep: 0.013, sunk: 0.006, lean: 0.022, wander: 0.014, tones: ['#928b82', '#847d75', '#9a948a', '#7c7771', '#8b857b', '#9d978d', '#868079', '#8f887d'], bed: '#5f5b53', moss: 0.45, old: 0.5, dirt: 0.8 },
  /** slabs of concrete a river runs over, or walkers beside it (reference/landmarks/wienfluss) */
  lining: { course: 2.4, length: 3.5, stray: [0.03, 0.06], joint: 0.016, worn: 0.03, round: 0.03, crown: 0.005, deep: 0.02, sunk: 0.012, lean: 0.006, wander: 0.012, tones: ['#a09a8e', '#98927f', '#a69f92', '#938d80', '#9e9789', '#8e887b', '#a39c8d', '#999284'], bed: '#57523f', moss: 0.8, old: 0.9, dirt: 1 },
} satisfies Record<string, Paving>;

/** mended patches, cracks and sealed seams, chippings */
export const ASPHALT = {
  // Dorotheergasse and Spiegelgasse, see scripts/check_road_colour.mjs.
  // Rolled asphalt reflects about 11% after the street tint and sealed finish.
  asphalt: { tone: '#64635f', patch: [9, 3.2], cracks: 1, age: [0, 0.34] },
  guss: { tone: '#6d6b65', patch: [5, 2.2], cracks: 0.85, age: [1, 1] },
  /** the carriageway of Herrengasse: pale concrete in fields (reference/streets/herrengasse/1.jpg) */
  beton: { tone: '#99938a', patch: [5, 3.4], cracks: 0, age: [0, 0.45], fields: true },
} satisfies Record<string, { tone: string; patch: [number, number]; cracks: number; age: [number, number]; fields?: boolean }>;

export const isPaving = (k: string): k is Kind => k in PAVING || k in ASPHALT;

const COMMON = /* glsl */ `
uniform sampler2D gGrain;
${SCAN_PARS}
/** the texture coordinates' steps from pixel to pixel, before any relief */
vec2 pAx, pAy;
float pLod = 0.0;
vec4 pGrain( vec2 p, float s ) { return textureLod( gGrain, p, pLod + log2( s ) ); }
vec4 pGrain2( vec2 p, vec2 s ) { return textureLod( gGrain, p, pLod + log2( max( s.x, s.y ) ) ); }
/** share of the light that finds its way into the hollows of the scan */
float pOpen = 1.0;
uniform vec3 pTones[ 8 ], pBed, pMean;
uniform vec4 pStone, pEdge, pLay, pArc;
/** wear and dirt */
uniform vec2 pAge;
/** depth of the joints, how far stones have sunk */
uniform vec2 pDepth;
/** where the sight line runs through the ground: metres along the texture coordinates per metre of depth */
vec2 pSight = vec2( 0.0 );
/** share of the sunlight that gets down here */
float pSun = 1.0;
float pRough = 0.9;
/** slope of the surface along the texture coordinates */
vec2 pSlope = vec2( 0.0 );
vec4 pHash( vec2 p ) {
  vec4 q = fract( vec4( p.xyxy ) * vec4( 0.1031, 0.1030, 0.0973, 0.1099 ) );
  q += dot( q, q.wzxy + 33.33 );
  return fract( ( q.xxyz + q.yzzw ) * q.zywx );
}
/** cell of \`x\` on a line whose joints stray from the whole numbers: xy its ends, z its number */
vec3 pCell( float x, float stray, float seed ) {
  float i = floor( x );
  float a = i + stray * ( pHash( vec2( i, seed ) ).x * 2.0 - 1.0 );
  float b = i + 1.0 + stray * ( pHash( vec2( i + 1.0, seed ) ).x * 2.0 - 1.0 );
  if ( x < a ) return vec3( i - 1.0 + stray * ( pHash( vec2( i - 1.0, seed ) ).x * 2.0 - 1.0 ), a, i - 1.0 );
  if ( x > b ) return vec3( b, i + 2.0 + stray * ( pHash( vec2( i + 2.0, seed ) ).x * 2.0 - 1.0 ), i + 1.0 );
  return vec3( a, b, i );
}
/** What feet, rain and rubbish leave on a pavement. */
vec3 pPatina( vec3 color, vec2 at, float fine, inout float rough ) {
  if ( gScanOn[ S_GUSS ] > 0.0 ) {
    // water, dust and feet as they were photographed, at twice their size
    vec4 roam = texture( gGrain, at * 0.0137 + 0.31 );
    vec4 old = gScanColor( S_GUSS, at * 0.47, pAx * 0.47, pAy * 0.47, roam.r );
    float mark_ = dot( old.rgb, vec3( 0.3, 0.55, 0.15 ) );
    color *= mix( 1.0, 0.22 + 0.78 * mark_ * mark_, pAge.y * 0.85 ) * mix( vec3( 1.0 ), vec3( 1.06, 1.05, 1.03 ) - vec3( 0.22, 0.23, 0.25 ) * smoothstep( 0.38, 0.7, roam.r ), pAge.y );
    if ( fine < 0.03 ) {
      // trodden chewing gum, thickest where people stand about
      vec2 g = at / 0.31, c = floor( g );
      vec4 h = pHash( c + 91.7 );
      if ( h.x < pAge.y * mix( 0.02, 0.16, smoothstep( 0.4, 0.7, roam.g ) ) ) {
        vec2 o = ( g - c - 0.25 - 0.5 * h.yz ) * 0.31;
        float r = 0.005 + 0.009 * h.w * h.w, d = length( o ) + 0.05 * ( old.a - 0.5 ) * gScanDeep[ S_GUSS ];
        color *= mix( 1.0, mix( 0.66, 1.16, step( 0.8, fract( h.w * 13.0 ) ) ), smoothstep( r + fine * 0.6 + 0.001, r - fine * 0.6 - 0.001, d ) * ( 1.0 - smoothstep( 0.012, 0.03, fine ) ) );
      }
    }
    return color;
  }
  vec4 far_ = texture( gGrain, at * 0.0137 + 0.31 ), mid = texture( gGrain, at * 0.083 + 0.62 ), small = texture( gGrain, at * 0.47 );
  // the trodden middle is paler, corners nobody sweeps are darker and browner
  float grime = smoothstep( 0.34, 0.74, far_.r * 0.55 + mid.r * 0.45 );
  color *= mix( vec3( 1.0 ), mix( vec3( 1.1, 1.095, 1.08 ), vec3( 0.7, 0.68, 0.64 ), grime ), pAge.y );
  // dried puddles with a rim
  float pool = mid.r * 0.7 + small.r * 0.3 - 0.5;
  color *= 1.0 - pAge.y * ( 0.15 * smoothstep( - 0.02, 0.15, pool ) + 0.045 * smoothstep( 0.02, 0.0, abs( pool - 0.08 + 0.05 * ( small.g - 0.5 ) ) ) * ( 1.0 - smoothstep( 0.01, 0.05, fine ) ) );
  // spilt oil and coffee
  if ( fine < 0.12 ) {
    vec2 c = floor( at / 1.9 );
    for ( int k = 0; k < 2; k ++ ) {
      vec4 h = pHash( c * 1.31 + float( k ) * 17.3 );
      if ( h.x > 0.4 ) continue;
      vec2 o = at - ( c + 0.3 + 0.4 * h.yz ) * 1.9;
      float r = 0.06 + 0.42 * h.w * h.w, d = length( o * ( 1.0 + 0.5 * vec2( h.y, h.z ) ) ) + ( small.r - 0.5 ) * 0.42 + ( mid.g - 0.5 ) * 0.1;
      float spot = 0.75 * smoothstep( r * 1.15, r * 0.3, d );
      color *= 1.0 - pAge.y * spot * mix( vec3( 0.3, 0.32, 0.35 ), vec3( 0.2, 0.27, 0.36 ), step( 0.5, fract( h.w * 7.0 ) ) );
      rough -= 0.12 * spot * pAge.y;
    }
  }
  // trodden chewing gum, thickest where people stand about
  if ( fine < 0.02 ) {
    vec2 g = at / 0.27, c = floor( g );
    vec4 h = pHash( c + 91.7 );
    if ( h.x < pAge.y * mix( 0.03, 0.26, grime ) ) {
      vec2 o = ( g - c - 0.25 - 0.5 * h.yz ) * 0.27;
      float r = 0.004 + 0.009 * h.w * h.w, d = length( o ) + ( pGrain( at * 2.7, 2.7 ).r - 0.5 ) * 0.008;
      float on = smoothstep( r + fine * 0.6 + 0.001, r - fine * 0.6 - 0.001, d ) * ( 1.0 - smoothstep( 0.008, 0.02, fine ) );
      color = mix( color, color * mix( 0.62, 1.2, step( 0.86, fract( h.w * 13.0 ) ) ), on * 0.8 );
    }
  }
  return color;
}
/** nearest crack of a net of them: distance in metres, and a number that belongs to it */
vec2 pCracks( vec2 p, float size ) {
  p /= size;
  vec2 c = floor( p ), best = vec2( 0.0 ), key = vec2( 0.0 );
  float least = 9.0, gap = 9.0;
  for ( int y = - 1; y <= 1; y ++ ) for ( int x = - 1; x <= 1; x ++ ) {
    vec2 g = c + vec2( x, y ), o = g + 0.1 + 0.8 * pHash( g + 4.7 ).xy - p;
    float d = dot( o, o );
    if ( d < least ) { least = d; best = o; key = g; }
  }
  float which = 0.0;
  for ( int y = - 1; y <= 1; y ++ ) for ( int x = - 1; x <= 1; x ++ ) {
    vec2 g = c + vec2( x, y );
    if ( g == key ) continue;
    vec2 o = g + 0.1 + 0.8 * pHash( g + 4.7 ).xy - p;
    float d = dot( 0.5 * ( o + best ), normalize( o - best ) );
    // the same number from both sides
    if ( d < gap ) { gap = d; which = pHash( ( g + key ) * 0.5 + 0.13 ).x; }
  }
  return vec2( gap * size, which );
}
`;

const STONES = /* glsl */ `
struct Stone {
  /** from the middle of the stone, its half size, which way its nearest edge faces */
  vec2 q, half_, out_;
  /** below 0 on the stone */
  float d, slant;
  vec4 h, k, fate;
  /** ends and number of its course and of its place in it, and how far that course is pushed along */
  vec3 row, col;
  float shift;
};
vec4 pChips, pWide;
/** 1 with the scans: stones are cut straighter than the made-up ones */
float pReal = 0.0;
/** how full of dirt the joints are, where the march ended, how much relief is left at this distance */
float pFill = 0.0, pLow = 0.0, pRelief = 0.0;
/** how far it is from here to where the stone rounds off: up to there its top is flat */
float pFlat = 0.0;
Stone pHere;
vec2 pAt, pWarp;
/** the stone at \`p\`; if that is still the one in \`s\`, its numbers are kept */
void pStoneAt( inout Stone s, vec2 p, bool fresh ) {
  s.slant = 0.0;
  if ( pArc.x > 0.0 ) {
    float t = fract( p.x / pArc.x );
    p.y += pArc.y * 4.0 * t * ( 1.0 - t );
    s.slant = pArc.y * 4.0 * ( 1.0 - 2.0 * t ) / pArc.x;
  }
  vec2 u = p / pStone.yx;
  if ( fresh || u.y < s.row.x || u.y > s.row.y || u.x + s.shift < s.col.x || u.x + s.shift > s.col.y ) {
    s.row = pCell( u.y, pLay.x, 3.7 );
    s.shift = pHash( vec2( s.row.z, 11.0 ) ).x * 9.0;
    s.col = pCell( u.x + s.shift, pLay.y, s.row.z * 1.37 );
    s.h = pHash( vec2( s.col.z, s.row.z ) + 0.5 );
    s.k = pHash( vec2( s.row.z, s.col.z ) + 7.5 );
    s.fate = pHash( vec2( s.col.z, s.row.z ) * 1.7 + 31.3 );
    // joints are as wide as they came out, and edges get knocked off
    s.half_ = vec2( ( s.col.y - s.col.x ) * pStone.y, ( s.row.y - s.row.x ) * pStone.x ) * 0.5 - pStone.z * ( 0.3 + 1.5 * s.k.yz * s.k.yz + 0.5 * s.k.zw ) - pStone.w * 0.1 * ( pWide.rg - 0.5 );
    s.half_ -= pAge.x * ( 0.011 * ( pChips.r - 0.5 ) + 0.02 * smoothstep( 0.6, 0.78, pChips.r ) ) * ( 1.0 - 0.55 * pReal );
  }
  vec2 q = vec2( u.x + s.shift - 0.5 * ( s.col.x + s.col.y ), u.y - 0.5 * ( s.row.x + s.row.y ) ) * pStone.yx;
  // no two stones are cut alike
  q += vec2( - q.y, q.x ) * ( s.h.x - 0.5 ) * pLay.z * 1.2;
  s.q = q;
  float corner = pStone.w * ( 0.5 + s.k.x ) * ( 1.0 - 0.6 * pReal );
  vec2 e = abs( q ) - s.half_ + corner;
  s.d = length( max( e, 0.0 ) ) + min( max( e.x, e.y ), 0.0 ) - corner;
  s.out_ = ( e.x > 0.0 && e.y > 0.0 ? normalize( e ) : e.x > e.y ? vec2( 1.0, 0.0 ) : vec2( 0.0, 1.0 ) ) * sign( q );
  if ( pAge.x > 0.0 && s.fate.x < 0.2 * pAge.x ) {
    // a corner has come off
    vec2 which = vec2( s.fate.y < 0.5 ? - 1.0 : 1.0, fract( s.fate.y * 2.0 ) < 0.5 ? - 1.0 : 1.0 );
    float off = dot( q * which - s.half_, normalize( vec2( 0.6 + s.fate.z, 0.6 + s.fate.w ) ) ) + 0.02 + 0.07 * s.fate.z * s.fate.w + 0.03 * ( pChips.r - 0.5 );
    if ( off > s.d ) { s.d = off; s.out_ = which * 0.7; }
  }
}
float pTop( Stone s ) { return - s.d - max( 0.0026, pEdge.x * ( 0.6 + 0.9 * pChips.g ) ); }
float pRim( Stone s ) { return clamp( 1.0 + s.d / ( pEdge.x * ( 0.6 + 0.9 * pChips.g ) ), 0.0, 1.0 ); }
/** metres below the highest stones */
float pBelow( Stone s ) {
  float rim = pRim( s );
  // some have sunk, all lie a little askew
  rim = mix( rim, rim * rim, 0.6 * pReal );
  float top = pDepth.y * s.k.w * s.k.w + pEdge.y * ( 1.0 - 0.4 * pReal ) * rim * rim + dot( s.half_, vec2( pEdge.z ) ) * 0.5 - dot( s.q, pEdge.z * ( s.k.xw * 2.0 - 1.0 ) ) * 0.5;
  float bed = pDepth.x * ( 1.0 - 0.82 * pFill ) + pDepth.y * 0.4;
  return mix( max( bed, top + 0.001 ), max( top, 0.0 ), smoothstep( 0.0035, - 0.0025, s.d ) );
}
/** follows the sight line down to the stone it meets */
void pMarch( inout vec2 at, inout Stone s, float fine ) {
  pRelief = 1.0 - smoothstep( 0.015, 0.045, fine );
  pStoneAt( s, pWarp, true );
  if ( pRelief <= 0.0 ) return;
  vec2 way = pSight * pRelief;
  float steep = length( way ), most = pDepth.x + pDepth.y * 1.4;
  way *= min( 1.0, 9.0 / max( steep, 1e-4 ) );
  float count = ceil( mix( 7.0, 18.0, clamp( steep / 7.0, 0.0, 1.0 ) ) ), stride = most / count;
  float t = 0.0, last = 0.0, over = 0.0, before = 0.0, start = 0.0;
  // most sight lines meet the flat top of the stone they come in over, and where is reckoned
  float flat_ = pTop( s ), run = length( way );
  if ( flat_ > 0.0 ) {
    t = pBelow( s ) / max( 0.3, 1.0 + 0.5 * pEdge.z * dot( way, s.k.xw * 2.0 - 1.0 ) );
    if ( t * run <= flat_ ) { at += way * t; pWarp += way * t; pStoneAt( s, pWarp, false ); return; }
    start = floor( flat_ / ( run * stride ) );
    last = max( 0.0, start - 1.0 ) * stride;
    t = 0.0;
  }
  for ( float i = start; i < count + 0.5; i ++ ) {
    t = i * stride;
    pStoneAt( s, pWarp + way * t, false );
    over = pBelow( s ) - t;
    if ( over <= 0.0 ) break;
    last = t; before = over;
  }
  if ( t > 0.0 && over <= 0.0 ) {
    float a = last, b = t;
    for ( int i = 0; i < 4; i ++ ) {
      float m = 0.5 * ( a + b );
      pStoneAt( s, pWarp + way * m, false );
      if ( pBelow( s ) > m ) a = m; else b = m;
    }
    t = b;
  }
  at += way * t;
  pWarp += way * t;
  pStoneAt( s, pWarp, false );
}
/** \`to\`: metres along the texture coordinates per metre up, towards the sun */
void pShade( vec2 to ) {
  if ( pRelief <= 0.0 || pLow < 0.002 ) return;
  to *= min( 1.0, 6.0 / max( length( to ), 1e-4 ) );
  // nothing stands up from the flat top of a stone
  if ( length( to ) * pLow * 0.875 < pFlat ) return;
  float blocked = 0.0;
  Stone s = pHere;
  for ( float i = 1.0; i < 7.5; i ++ ) {
    float up = pLow * i / 8.0;
    pStoneAt( s, pWarp + to * up, false );
    blocked = max( blocked, ( pLow - up - pBelow( s ) ) / ( 0.0012 + 0.12 * up ) );
  }
  pSun = 1.0 - pRelief * clamp( blocked, 0.0, 1.0 );
}
/** one stone stands for as many as lie in 2^l by 2^l of them */
vec3 pHeap( vec2 p, vec2 l ) {
  vec2 c = p / exp2( l );
  c.x += 9.0 * pHash( vec2( floor( c.y ), 3.0 + 7.0 * l.y ) ).x;
  vec4 h = pHash( floor( c ) + 5.3 * l + 0.5 );
  return pTones[ int( h.y * 7.99 ) ] * ( 1.0 + 0.28 * ( h.z - 0.5 ) * ( 1.0 - pArc.z ) );
}
/**
 * Stones too small for a pixel, against their mean: the eye goes on seeing rows and single light and dark ones, where a true mean is
 * one brown. Seen at a slant a pixel covers many rows but only part of a stone's length, so each way has its own measure.
 */
vec3 pHeaps( vec2 p ) {
  vec2 l = max( vec2( 0.0 ), log2( 1.5 * ( abs( pAx ) + abs( pAy ) ) / pStone.yx ) ), lo = floor( l ), t = smoothstep( 0.0, 1.0, l - lo );
  p /= pStone.yx;
  vec3 heap = mix( mix( pHeap( p, lo ), pHeap( p, lo + vec2( 1.0, 0.0 ) ), t.x ), mix( pHeap( p, lo + vec2( 0.0, 1.0 ) ), pHeap( p, lo + 1.0 ), t.x ), t.y );
  return mix( vec3( 1.0 ), heap / ( pMean * 1.12 ), max( 0.3, 1.0 - 0.14 * ( l.x + l.y ) ) );
}
vec3 pave( vec2 at ) {
  pReal = gScanOn[ S_GRANITE ];
  float fine = max( length( pAx ), length( pAy ) );
  pLod = log2( max( 1e-4, fine * 256.0 ) );
  float near = 1.0 - smoothstep( 0.35, 0.95, fine / min( pStone.x, pStone.y ) );
  vec4 broad = texture( gGrain, at * 0.021 );
  pWide = texture( gGrain, at * 0.16 );
  pWarp = at + pLay.w * ( vec2( broad.b, broad.a ) - 0.5 + 2.0 * ( pWide.rg - 0.5 ) * vec2( 0.4, 1.0 ) * ( 1.0 - 0.7 * pReal ) );
  vec2 farScale = 1.0 / ( 128.0 * vec2( pStone.y, pStone.x ) );
  vec3 outColor;
  if ( near <= 0.0 ) {
    pRelief = 0.0;
    pSlope = vec2( 0.0 );
    pRough = 0.9;
    if ( pReal > 0.0 ) pOpen = textureLod( gScanN, vec3( 0.0, 0.0, float( S_GRANITE ) ), 10.0 ).a * textureLod( gScanN, vec3( 0.0, 0.0, float( S_ASPHALT ) ), 10.0 ).a;
    vec4 mixed = pGrain2( at * farScale + 0.17, farScale );
    vec3 far = pMean * ( 1.0 + ( 0.4 * ( mixed.r - 0.5 ) + 0.16 * ( pWide.r - 0.5 ) ) * ( 1.0 - 0.6 * pArc.z ) ) * mix( vec3( 1.04, 1.0, 0.94 ), vec3( 0.97, 1.0, 1.05 ), mixed.g );
    outColor = far * pHeaps( pWarp );
  } else {
  pChips = pGrain( at * 1.13 + 0.4, 1.13 );
  // joints swept full of dirt are nearly level with the stones
  pFill = max( 0.45 * pReal, smoothstep( 0.5, 0.74, pGrain( at * 0.31 + 0.8, 0.31 ).r ) );
  Stone s;
  pMarch( at, s, fine );
  pHere = s;
  pLow = pBelow( s );
  pFlat = pTop( s );
  vec4 grit = pGrain( at * 1.7, 1.7 ), wide = pWide, chips = pChips, h = s.h, k = s.k, fate = s.fate;
  vec2 q = s.q, out_ = s.out_, size = s.half_ * 2.0;
  float d = s.d, slant = s.slant;
  // Each edge sees the pixel projected onto its own normal. A long footprint
  // down the street must not blur a lengthwise joint across the street.
  float skew = ( h.x - 0.5 ) * pLay.z * 1.2;
  vec2 dx = pAx + vec2( 0.0, slant * pAx.x ), dy = pAy + vec2( 0.0, slant * pAy.x );
  dx += vec2( -dx.y, dx.x ) * skew;
  dy += vec2( -dy.y, dy.x ) * skew;
  vec2 span = sqrt( dx * dx + dy * dy );
  float across = length( vec2( dot( dx, out_ ), dot( dy, out_ ) ) );
  float wear = mix( 0.0006, 0.0032, min( 1.0, pAge.x * 1.5 ) );
  vec2 soft = 0.7 * span + wear;
  // Subtract the CDFs at both sides of each finite strip. Their integral
  // is the physical gap, including when the entire joint fits in one pixel.
  vec2 inset = max( vec2( 0.0 ), 0.5 * pStone.yx * vec2( s.col.y - s.col.x, s.row.y - s.row.x ) - s.half_ );
  vec2 edge = abs( q ) - s.half_;
  vec2 cover = smoothstep( -soft, soft, edge ) - smoothstep( -soft, soft, edge - 2.0 * inset );
  float bevel = 0.7 * across + wear;
  float rounded = 1.0 - smoothstep( -bevel, bevel, d );
  float on = mix( rounded, ( 1.0 - cover.x ) * ( 1.0 - cover.y ), smoothstep( pStone.z, 3.0 * pStone.z, fine ) );
  float rim = pRim( s );
  // Parallax needs the full footprint. The shoulder, its cavity and
  // specular lobe can still be seen across the short axis after it stops.
  float resolved = 1.0 - smoothstep( 0.6 * pEdge.x, 3.0 * pEdge.x, across );
  float relief = max( pRelief, resolved );

  vec4 deep = pGrain( at * 0.6 + h.xy, 0.6 );
  vec3 tone = pTones[ int( h.y * 7.99 ) ];
  // painted they had to be told apart, the rock itself is greyer
  tone = mix( tone, vec3( dot( tone, vec3( 0.333 ) ) ), 0.25 * pReal );
  // some have been replaced, and are not as grey yet
  if ( fate.z > 1.0 - 0.07 * pAge.x ) tone = tone * 1.14 + vec3( 0.012, 0.008, 0.0 );
  // veins, grain and wear
  Scan face = gScanNone;
  if ( pReal > 0.0 && on > 0.0 ) {
    // each was cut from another place of the rock and laid any way round
    float way = floor( k.y * 4.0 );
    mat2 turn = way < 1.0 ? mat2( 1, 0, 0, 1 ) : way < 2.0 ? mat2( 0, 1, - 1, 0 ) : way < 3.0 ? mat2( - 1, 0, 0, - 1 ) : mat2( 0, - 1, 1, 0 );
    vec2 from = turn * q + 5.0 * h.xz;
    face = gScanRaw( S_GRANITE, from, turn * pAx, turn * pAy );
    // and has been out in the rain since: the skin of old asphalt has the same pits
    Scan skin = gScanRaw( S_ASPHALT, from * 1.3, turn * pAx * 1.3, turn * pAy * 1.3 );
    face.slope = ( face.slope * 1.3 + skin.slope * 0.35 ) * turn;
    face.open *= skin.open;
    // much of its sparkle is under dirt
    tone *= mix( vec3( 1.0 ), face.tone, 0.62 ) * mix( 1.0, dot( skin.tone, vec3( 0.333 ) ), 0.45 ) * ( 1.0 + 0.28 * ( h.z - 0.5 ) * ( 1.0 - pArc.z ) );
  } else tone *= 0.93 + 0.14 * h.z + 0.34 * ( grit.g - 0.5 ) + 0.2 * ( deep.g - 0.5 ) + 0.26 * pAge.x * ( deep.r - 0.5 );
  tone *= 1.0 - 0.22 * resolved * rim * rim * ( 1.0 - 0.5 * pReal );
  // dirt creeps in from the joints
  // (a hand's breadth on old pavements, hardly a finger's on those that are washed)
  float creep = pAge.y * smoothstep( ( - 0.03 - 0.1 * chips.r * k.x ) * mix( 0.25, 1.0, smoothstep( 0.45, 1.0, pAge.y ) ), 0.0, d + 0.05 * pAge.y * ( deep.r - 0.5 ) );
  tone *= 1.0 - vec3( 0.26, 0.28, 0.32 ) * creep;
  float split = 0.0;
  if ( pAge.x > 0.0 && fate.w < 0.13 * pAge.x && fine < 0.02 ) {
    // cracked right through
    float a = fate.y * 3.1416;
    split = smoothstep( 0.0035 + fine * 0.5, 0.0, abs( dot( q - size * 0.25 * ( k.yw - 0.5 ), vec2( sin( a ), cos( a ) ) ) + 0.09 * ( deep.r - 0.5 ) + 0.02 * ( chips.g - 0.5 ) ) - 0.0007 );
    tone *= 1.0 - 0.62 * split * min( 1.0, 0.006 / max( fine, 1e-4 ) );
  }
  // sand, soil or old mortar
  vec3 bed = pBed * ( 0.75 + 0.7 * grit.g ) * mix( 1.0, 0.75 + 0.95 * wide.g * k.w, pAge.y );
  float moss = pEdge.w * smoothstep( 0.42, 0.62, wide.r * 0.75 + grit.r * 0.25 );
  Scan dust = gScanNone;
  if ( gScanOn[ S_SOIL ] > 0.0 && on < 1.0 ) {
    dust = gScanRaw( S_SOIL, at, pAx, pAy );
    // sand is swept into the joints and lies in them as pale as the stones
    bed = mix( pBed, vec3( dot( pBed, vec3( 0.333 ) ) ), 0.4 ) * mix( 0.9, 2.1, pFill ) * dust.tone;
  }
  bed = mix( bed, vec3( 0.075, 0.088, 0.036 ) * ( 0.6 + 0.9 * grit.g ), moss );
#ifdef P_LINING
  // Silt remains in the open joints. The quickest growth is at the
  // damp seams on the concrete apron left by the retreating water.
  // Recast patches interrupt the old aggregate at complete slab edges.
  if ( fate.y > 0.86 ) tone = mix( tone, vec3( 0.42, 0.415, 0.38 ) * ( 0.73 + 0.45 * grit.r ), 0.68 );
  float growth = smoothstep( 0.39, 0.66, wide.r * 0.5 + deep.r * 0.35 + grit.r * 0.24 );
  float seam = smoothstep( -0.095, -0.012, d + ( chips.r - 0.5 ) * 0.09 );
  tone = mix( tone, vec3( 0.054, 0.073, 0.016 ) * ( 0.48 + grit.g ), seam * growth );
  bed *= 0.64;
#endif
  // moss creeps over the edges
  on *= 1.0 - moss * 0.3 * smoothstep( 0.65, 1.0, rim ) * smoothstep( 0.45, 0.6, grit.r );
  on = mix( on, 1.0, 0.45 * pAge.x * pFill );
  // little light gets down into a joint, and stones that have sunk are framed by their neighbours
  float pit = smoothstep( 0.002, pDepth.x, pLow );
  vec3 color = mix( bed * mix( 0.8, 0.42, pit * mix( 0.5, 1.0, relief ) ), tone * ( 1.0 - 0.3 * relief * pit * rim ), on );

  pSlope = resolved * out_ * ( - mix( 2.0 * rim, 2.0 * rim * rim * rim, pReal ) * pEdge.y / pEdge.x ) + pEdge.z * ( k.xw * 2.0 - 1.0 );
  // the flank of a stone falls away into the joint
  pSlope -= out_ * 1.1 * relief * ( 1.0 - pFill ) * smoothstep( - 0.007, - 0.001, d ) * smoothstep( 0.006, 0.001, d );
  pSlope = pSlope * mix( on, 1.0, relief * 0.5 ) + ( pReal > 0.0 ? mix( dust.slope, face.slope, on ) : ( grit.ba - 0.5 ) * 0.3 ) + pAge.x * ( ( deep.ba - 0.5 ) * 0.1 + ( wide.ba - 0.5 ) * 0.05 );
  pSlope.x += pSlope.y * slant;
  pRough = mix( 0.97, 0.74 + 0.16 * h.w, on );
#ifndef P_LINING
  // Shoes polish high spots on exposed stone. Use the filtered wear maps
  // and let the lobe broaden again as the footfalls become subpixel.
  float highStone = on * ( 1.0 - resolved * rim ) * ( 1.0 - pit ) * ( 1.0 - max( creep, split ) );
  float polish = highStone * face.open * smoothstep( 0.18, 0.78, wide.r * 0.6 + deep.g * 0.4 );
  pRough = mix( pRough, 0.49 + 0.06 * h.w, polish * ( 1.0 - smoothstep( 0.015, 0.07, fine ) ) );
#endif
  // Add the unresolved second moment of the two opposing shoulders to
  // squared GGX alpha (perceptual roughness to the fourth power).
  float slope = 2.0 * pEdge.y / pEdge.x;
  float variance = ( 1.0 - resolved * resolved ) * slope * slope * mix( 0.33333, 0.14286, pReal );
  float shoulder = clamp( ( pEdge.x + 0.5 * across + d ) / max( across, 0.0001 ), 0.0, 1.0 );
  pRough = min( 1.0, sqrt( sqrt( pow( pRough, 4.0 ) + variance * shoulder * on ) ) );
  pOpen = mix( dust.open, face.open, on );
  if ( pAge.x > 0.9 ) {
    // here and there a hole was filled with asphalt
    vec2 c = floor( at / vec2( 8.3, 5.7 ) );
    vec4 m = pHash( c + 3.3 );
    if ( m.x < 0.2 ) {
      vec2 o = at - ( c + 0.3 + 0.4 * m.yz ) * vec2( 8.3, 5.7 );
      vec2 b = abs( o ) - vec2( 0.3 + 0.7 * m.w, 0.22 + 0.4 * m.z ) + 0.1 * ( wide.rg - 0.5 ) + 0.03 * ( chips.rg - 0.5 );
      float in_ = smoothstep( 0.006 + fine, - 0.006 - fine, max( b.x, b.y ) );
      color = mix( color, vec3( 0.105, 0.102, 0.098 ) * ( 0.75 + 0.5 * grit.g + 0.3 * deep.r ), in_ );
      pSlope = mix( pSlope, ( grit.ba - 0.5 ) * 0.45, in_ );
      pRough = mix( pRough, 0.9, in_ );
    }
  }

  // from afar only the mean is left
  // but light and dark stones never lie quite evenly: a patch of them is still a little lighter than the next
  vec3 far = color;
  if ( near < 1.0 ) {
    vec4 mixed = pGrain2( at * farScale + 0.17, farScale );
    far = pMean * ( 1.0 + ( 0.4 * ( mixed.r - 0.5 ) + 0.16 * ( wide.r - 0.5 ) ) * ( 1.0 - 0.6 * pArc.z ) ) * mix( vec3( 1.04, 1.0, 0.94 ), vec3( 0.97, 1.0, 1.05 ), mixed.g );
    far *= pHeaps( pWarp );
  }
  pSlope *= near;
  pRough = mix( 0.9, pRough, near );
  outColor = mix( far, color, near );
  }
  return pPatina( outColor, at, fine, pRough );
}
`;

const SEALED = /* glsl */ `
vec3 pave( vec2 at ) {
  float fine = max( length( pAx ), length( pAy ) );
  pLod = log2( max( 1e-4, fine * 256.0 ) );
  vec4 mid = texture( gGrain, at * 0.11 );
  vec4 wide = texture( gGrain, at * 0.019 );
  float pReal = gScanOn[ S_ASPHALT ];
  bool rolled = pAge.x == 0.0 && pArc.w == 0.0;
  vec4 grit = pReal > 0.0 ? vec4( 0.5 ) : texture( gGrain, at * 1.9 );
  vec3 color;
  Scan skin = gScanNone;
  float weak = smoothstep( 0.5, 0.6, wide.r * 0.75 + texture( gGrain, at * 0.043 + 0.17 ).r * 0.25 );
  if ( pReal > 0.0 ) {
    float roam = texture( gGrain, at * 0.023 + 0.6 ).r;
    // cast asphalt was spread by hand and rubbed with sand, the other rolled
    // Fine aggregate in the wearing course. Scale the pixel footprint
    // with the scan so oblique rays see the same grade of chippings.
    float scale = rolled ? 1.76 : 1.0;
    skin = gScan( pAge.x > 0.0 ? S_GUSS : S_ASPHALT, at * scale, pAx * scale, pAy * scale, roam );
    float torn = pAge.x * pArc.z * smoothstep( 0.25, 0.75, weak ) * gScanOn[ S_CRACKED ];
    if ( torn > 0.0 ) {
      Scan net = gScan( S_CRACKED, at, pAx, pAy, fract( roam + 0.37 ) );
      // between the cracks the old skin goes on
      float crack = smoothstep( 0.42, 0.2, net.up );
      skin = gScanMix( skin, net, torn * max( pAge.x > 0.0 ? 0.15 : 0.45, crack ) );
    }
    color = pTones[ 0 ] * mix( vec3( 1.0 ), skin.tone, rolled ? 0.54 : 0.9 ) * ( 1.0 + 0.14 * ( mid.r - 0.5 ) + 0.16 * ( wide.r - 0.5 ) );
    pOpen = mix( 1.0, skin.open, rolled ? 0.56 : 1.0 );
    pSlope = skin.slope * ( rolled ? 0.43 : 1.0 );
  } else {
    color = pTones[ 0 ] * ( 1.0 + 0.4 * ( grit.g - 0.5 ) + 0.22 * ( mid.r - 0.5 ) + 0.2 * ( wide.r - 0.5 ) );
    // light chippings
    color += 0.09 * smoothstep( 0.66, 0.78, grit.g ) * ( 1.0 - smoothstep( 0.004, 0.012, fine ) );
  }
  // mended patches with sealed edges
  if ( pArc.w > 0.0 ) {
    // cast in fields, each a little different, with a cut filled with tar between them
    vec2 f = at / pArc.xy, c = floor( f + 0.5 ), o = abs( f - c ) * pArc.xy;
    color *= 0.95 + 0.1 * pHash( floor( f ) + 2.5 ).x;
    float cut = min( o.x, o.y );
    color *= 1.0 - 0.6 * smoothstep( 0.008 + fine * 0.6, 0.002, cut ) * min( 1.0, 0.012 / max( fine, 1e-4 ) );
  } else if ( pAge.x > 0.0 ) {
    // Cast pavement. Carriageway trench cuts follow utility covers in grime.ts.
    vec3 row = pCell( at.y / pArc.y, 0.42, 5.3 );
    float rShift = pHash( vec2( row.z, 2.0 ) ).x * 5.0;
    vec3 col = pCell( at.x / pArc.x + rShift, 0.42, row.z );
    vec4 h = pHash( vec2( col.z, row.z ) + 0.5 );
    if ( h.x > 0.72 ) {
      vec2 size = vec2( ( col.y - col.x ) * pArc.x, ( row.y - row.x ) * pArc.y ) * 0.5;
      vec2 q = vec2( ( at.x / pArc.x + rShift - col.x ) * pArc.x, at.y - row.x * pArc.y ) - size;
      vec4 fray = pGrain( at * 0.42 + 0.7, 0.42 );
      // cut by hand, a little askew, and frayed since
      q += vec2( - q.y, q.x ) * 0.09 * ( h.w - 0.5 );
      vec2 e = abs( q ) - size * ( 0.35 + 0.55 * h.zw ) + 0.16 * ( mid.rb - 0.5 ) + 0.05 * ( fray.rg - 0.5 );
      float d = max( e.x, e.y );
      color *= mix( 1.0, 0.8 + 0.34 * h.y, smoothstep( fine, - fine, d ) );
      color *= 1.0 - 0.5 * smoothstep( 0.5, 0.62, fray.r * 0.6 + mid.g * 0.4 + 0.2 * h.y ) * smoothstep( 0.024 + fine, 0.006, abs( d ) ) * min( 1.0, 0.03 / max( fine, 1e-4 ) );
      pSlope += - 0.7 * smoothstep( 0.022, 0.0, abs( d ) ) * sign( q ) * ( e.x > e.y ? vec2( 1.0, 0.0 ) : vec2( 0.0, 1.0 ) );
    }
  }
  // seams between the lengths that were laid in one go
  if ( pAge.x > 0.0 ) {
    float seam = pCell( at.x / 7.0 + 0.02 * mid.r, 0.3, 8.1 ).x * 7.0 - at.x - 0.14 * ( mid.r - 0.5 );
    color *= 1.0 - 0.38 * smoothstep( 0.012 + fine, 0.004, abs( seam ) ) * min( 1.0, 0.016 / max( fine, 1e-4 ) );
  }
  // where the ground has given way it breaks into a net of cracks, some filled with tar
  if ( pAge.x > 0.0 && weak > 0.0 && fine < 0.06 && pReal <= 0.0 ) {
    vec2 c = pCracks( at + 0.55 * ( mid.rb - 0.5 ) + 0.1 * ( pGrain( at * 0.9, 0.9 ).rb - 0.5 ), 1.5 );
    float tar = step( 0.87, c.y ), open = step( c.y, 0.5 );
    float line = smoothstep( mix( 0.0045, 0.022, tar ) + fine * 0.6, mix( 0.001, 0.014, tar ), c.x ) * max( open, tar );
    line *= min( 1.0, mix( 0.007, 0.03, tar ) / max( fine, 1e-4 ) );
    color *= 1.0 - mix( 0.72, 0.45, tar ) * pArc.z * weak * line;
    // the edges of a crack crumble and sink
    if ( fine < 0.02 ) pSlope += ( pGrain( at * 0.71 + 0.5, 0.71 ).rg - 0.5 ) * 0.8 * weak * smoothstep( 0.03, 0.0, c.x );
  }
  // it was spread by hand and has given way since: broad hollows, ruts, coarse chippings
  vec4 lie = texture( gGrain, at * 0.037 + 0.4 );
  pSlope += ( lie.ba - 0.5 ) * 0.2 + ( mid.ba - 0.5 ) * 0.17;
  if ( fine < 0.08 ) pSlope += ( pGrain( at * 0.71, 0.71 ).ba - 0.5 ) * 0.2 * ( 1.0 - smoothstep( 0.02, 0.08, fine ) );
  color *= 1.0 - 0.13 * smoothstep( 0.5, 0.75, lie.r );
  if ( pReal <= 0.0 ) pSlope += ( grit.ba - 0.5 ) * 0.7 * ( 1.0 - smoothstep( 0.01, 0.03, fine ) );
  pRough = pReal > 0.0 ? clamp( skin.rough, 0.6, 1.0 ) : 0.86 + 0.1 * grit.g;
  color = pPatina( color, at, fine, pRough );
  if ( pArc.w == 0.0 ) pRough = max( pRough, 0.9 );
  return color;
}
`;

/** Kerb stones end to end along x; y runs from the foot of the face (below 0) round the worn edge and over the top. From 1 on: the stones of a gutter. */
const KERB = /* glsl */ `
vec3 pave( vec2 at ) {
  float fine = max( length( pAx ), length( pAy ) );
  pLod = log2( max( 1e-4, fine * 256.0 ) );
  bool gutter = at.y > 0.9;
  float y = gutter ? at.y - 1.0 : at.y, len = gutter ? 0.55 : 1.02;
  vec4 grit = texture( gGrain, at * 2.3 ), chips = texture( gGrain, at * 1.31 + 0.2 ), mid = texture( gGrain, at * vec2( 0.21, 0.9 ) + 0.5 );
  vec3 cell = pCell( at.x / len, 0.3, 5.1 );
  vec4 h = pHash( vec2( cell.z, gutter ? 7.0 : 3.0 ) );
  vec3 tone = pTones[ int( h.x * 7.99 ) ] * ( 0.95 + 0.1 * h.y );
  // coarse granite
  float pReal = gScanOn[ S_GRANITE ];
  Scan face = gScanNone;
  if ( pReal > 0.0 ) {
    vec2 from = at + 7.0 * h.xy;
    face = gScanRaw( S_GRANITE, from, pAx, pAy );
    Scan skin = gScanRaw( S_ASPHALT, from * 1.2, pAx * 1.2, pAy * 1.2 );
    face.slope = face.slope * 1.3 + skin.slope * 0.4;
    tone *= mix( vec3( 1.0 ), face.tone, 0.65 ) * mix( 1.0, dot( skin.tone, vec3( 0.333 ) ), 0.5 ) * ( 0.88 + 0.24 * h.z );
    pOpen = face.open * skin.open;
  } else tone *= 1.0 + 0.6 * ( grit.g - 0.5 ) + 0.3 * ( chips.g - 0.5 ) + 0.24 * ( mid.r - 0.5 );
  float d = min( at.x / len - cell.x, cell.y - at.x / len ) * len - 0.014 * ( chips.r - 0.35 );
  float wide = 0.002 + 0.008 * h.z * h.z, on = smoothstep( wide - fine * 0.7, wide + 0.004 + fine * 0.7, d );
  on = mix( 1.0, on, min( 1.0, 0.03 / max( fine, 1e-4 ) ) );
  tone *= 1.0 - 0.25 * smoothstep( 0.05, 0.0, d );
  pSlope = ( pReal > 0.0 ? face.slope : ( grit.ba - 0.5 ) * 0.4 + ( chips.ba - 0.5 ) * 0.25 ) + 0.03 * ( h.zw * 2.0 - 1.0 );
  // every stone sits a little higher or lower than the next, its ends rounded off
  pSlope += 0.05 * ( h.zw * 2.0 - 1.0 );
  pSlope.x -= 1.5 * smoothstep( 0.026, 0.002, d ) * ( 1.0 - smoothstep( 0.012, 0.03, fine ) ) * sign( at.x / len - 0.5 * ( cell.x + cell.y ) );
  if ( gutter ) {
    // dished, and the water leaves its dirt at the bottom
    float across = clamp( y / 0.3, 0.0, 1.0 );
    pSlope.y += 0.3 * sin( ( across - 0.5 ) * 6.2832 * 0.8 );
    float bottom = smoothstep( 0.42, 0.05, abs( across - 0.5 ) + 0.3 * ( mid.r - 0.5 ) );
    tone *= 1.0 - vec3( 0.34, 0.36, 0.4 ) * bottom;
    // Tar along the gutter stone. Project the footprint across the seam.
    float acrossPx = 0.7 * length( vec2( pAx.y, pAy.y ) ) + 0.002;
    float joint = min( y, 0.3 - y ), tar = 0.009 + 0.005 * mid.r;
    float seal = smoothstep( -acrossPx, acrossPx, joint + tar ) - smoothstep( -acrossPx, acrossPx, joint - tar );
    tone *= 1.0 - 0.57 * seal;
  }
  if ( ! gutter ) {
    // the edge is polished by soles and knocked off by wheels
    float rim = smoothstep( 0.05, 0.0, abs( y - 0.012 ) );
    float bite = smoothstep( 0.6, 0.72, chips.r * 0.8 + grit.r * 0.2 ) * rim;
    tone *= 1.0 + 0.12 * rim - 0.34 * bite;
    pSlope += bite * 0.5 * ( chips.ba - 0.5 );
    // black from tyres, and from the water that runs along its foot
    float face = smoothstep( 0.0, - 0.03, y );
    float scuff = smoothstep( 0.5, 0.68, pGrain2( vec2( at.x * 0.17, y * 2.1 ) + 0.3, vec2( 0.17, 2.1 ) ).r * 0.7 + mid.r * 0.3 );
    tone *= 1.0 - face * ( 0.16 + 0.42 * scuff + 0.3 * smoothstep( - 0.07, - 0.15, y ) );
    // a joint towards the pavement
    tone *= 1.0 - 0.5 * smoothstep( 0.014, 0.003, abs( y - 0.178 + 0.012 * ( chips.r - 0.5 ) ) ) * min( 1.0, 0.012 / max( fine, 1e-4 ) );
  }
  pRough = mix( 0.97, 0.78 + 0.12 * h.w, on );
  return pPatina( mix( pBed * ( 0.6 + 0.8 * grit.g ), tone, on ), at, fine, pRough );
}
`;

const COLOR = /* glsl */ `
/** the texture coordinates' directions in the picture, per metre */
vec3 pU = vec3( 0.0 ), pV = vec3( 0.0 );
{
  vec3 ax = dFdx( vViewPosition ), ay = dFdy( vViewPosition );
  vec2 tx = dFdx( vUv ), ty = dFdy( vUv );
  float det = tx.x * ty.y - tx.y * ty.x;
  if ( abs( det ) > 1e-12 ) {
    // vViewPosition points at the camera
    pU = - ( ax * ty.y - ay * tx.y ) / det;
    pV = - ( ay * tx.x - ax * ty.x ) / det;
    vec3 eye = isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vViewPosition ), up = normalize( vNormal );
    pSight = - vec2( dot( eye, pU ) / dot( pU, pU ), dot( eye, pV ) / dot( pV, pV ) ) / max( 0.05, dot( eye, up ) );
  }
}
pAx = dFdx( vUv ); pAy = dFdy( vUv );
diffuseColor.rgb *= pave( vUv );
#ifdef P_STONES
// dry granite throws back a quarter to a third of the light, with its dirt and joints
diffuseColor.rgb *= 1.14;
#elif defined( P_SEALED )
diffuseColor.rgb *= 0.8;
#endif
diffuseColor.rgb *= mix( 0.55, 1.0, pOpen );`;
const LINING = /* glsl */ `
#ifdef P_LINING
  vec3 grit = texture( gGrain, vUv * vec2( 0.24, 0.61 ) ).rgb;
  float stain = texture( gGrain, vUv * vec2( 0.019, 0.087 ) ).r;
  float bank = max( 0., vColor.r * 10. - 1.24 ) + ( stain - 0.5 ) * 0.38 + ( grit.r - 0.5 ) * 0.14;
  float damp = 1. - smoothstep( 0.06, 0.58, bank );
  float old = 1. - smoothstep( 0.85, 1.3, bank + 0.46 * stain );
  float line = 1. - smoothstep( 0.02, 0.13, abs( bank - 0.94 + 0.42 * stain ) );
  diffuseColor.rgb *= mix( vec3( 0.73, 0.69, 0.63 ), vec3( 0.44, 0.37, 0.26 ), old );
  diffuseColor.rgb *= 1. - 0.21 * line - 0.26 * stain;
  float slime = smoothstep( 0.23, 0.64, 0.58 * stain + 0.42 * grit.r );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.032, 0.042, 0.013 ) * ( 0.36 + grit.g ), damp * ( 0.42 + 0.56 * slime ) );
  // U follows the course, V crosses the slabs. Water from a drain
  // leaves a narrow run at the wall and a wider fan by the low bed.
  vec3 patchy = texture( gGrain, vUv * vec2( 0.093, 0.137 ) ).rgb;
  float trail = vUv.x + 0.14 * vUv.y + 0.48 * patchy.r + 0.15 * grit.r;
  float drain = floor( trail / 23. ) + ( vUv.y > 0. ? 51. : 0. );
  vec2 outlet = textureLod( gGrain, vec2( drain * 0.0317, 0.38 ), 0. ).rg;
  float run = abs( mod( trail, 23. ) - 4. - 15. * outlet.x );
  float width = 0.22 + 1.48 * exp( -0.43 * max( 0., bank ) ) + 0.44 * grit.r;
  float wash = ( 1. - smoothstep( 0.08, width, run ) ) * smoothstep( 0.26, 0.56, outlet.y );
  float dirt = smoothstep( 0.49, 0.73, patchy.g * 0.51 + grit.g * 0.23 + stain * 0.42 );
  diffuseColor.rgb *= 1. - 0.38 * dirt;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.026, 0.033, 0.017 ) * ( 0.58 + grit.g ), wash * 0.86 );
  pRough = mix( pRough, 0.42, max( damp, wash ) );
#else
  #include <color_fragment>
#endif
`;
const NORMAL = /* glsl */ `
normal = normalize( normal - pSlope.x * pU - pSlope.y * pV );
`;
const SHADE_SUN = /* glsl */ `
#if defined( P_STONES ) && UNROLLED_LOOP_INDEX == 0
if ( directLight.color.r + directLight.color.g + directLight.color.b > 0.001 && dot( pU, pU ) > 0.0 ) {
  vec3 sun = directionalLights[ 0 ].direction;
  float high = dot( sun, nonPerturbedNormal );
  if ( high > 0.0 ) {
    pShade( vec2( dot( sun, pU ) / dot( pU, pU ), dot( sun, pV ) / dot( pV, pV ) ) / max( 0.05, high ) );
    directLight.color *= pSun;
  }
}
#endif`;

function hook(uniforms: Record<string, THREE.IUniform>, body: string, shader: THREE.WebGLProgramParametersWithUniforms): void {
  Object.assign(shader.uniforms, uniforms);
  const dirIdx = THREE.ShaderChunk.lights_fragment_begin.indexOf('#if ( NUM_DIR_LIGHTS > 0 )');
  const lightsDir = THREE.ShaderChunk.lights_fragment_begin.slice(0, dirIdx) + THREE.ShaderChunk.lights_fragment_begin.slice(dirIdx).replace(
    'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );',
    `${SHADE_SUN}\n\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );`
  );
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\n${COMMON}${body}`)
    .replace('#include <map_fragment>', COLOR)
    .replace('#include <color_fragment>', LINING)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = pRough;')
    .replace('#include <normal_fragment_maps>', NORMAL)
    .replace('#include <lights_fragment_begin>', lightsDir);
}

const tones = (list: string[]) => Array.from({ length: 8 }, (_, i) => new THREE.Color(list[i % list.length]));

type Kind = keyof typeof PAVING | keyof typeof ASPHALT | 'kerb';
const made = new Map<Kind, THREE.MeshStandardMaterial>();
/** needs `uv` in metres */
export function pavingMaterial(kind: Kind): THREE.MeshStandardMaterial {
  const mat = made.get(kind) ?? laidWith(new THREE.MeshStandardMaterial({ roughness: 0.9, vertexColors: true }), kind);
  made.set(kind, mat);
  return mat;
}

/** Makes a plain material show paving. */
export function laidWith(mat: THREE.MeshStandardMaterial, kind: Kind): THREE.MeshStandardMaterial {
  note(mat, 'paved', kind);
  mat.defines = { ...mat.defines, USE_UV: '' };
  mark(mat, 'G_PAVED');
  if (kind === 'kerb') {
    const uniforms = { pTones: { value: tones(['#b4b0a7', '#a9a59d', '#bbb7ae', '#a39f97', '#b0aca4', '#aba69b', '#9f9c96', '#b7b2a7']) }, pBed: { value: new THREE.Color('#57524a') }, pAge: { value: new THREE.Vector2(1, 0.8) }, ...Object.fromEntries(['pStone', 'pEdge', 'pLay', 'pArc'].map((k) => [k, { value: new THREE.Vector4() }])), pMean: { value: new THREE.Color() } };
    mat.onBeforeCompile = (shader) => hook(uniforms, KERB, shader);
    mat.userData.mean = new THREE.Color(0.34, 0.325, 0.295);
    mat.defines.P_KERB = '';
    return mat;
  }
  if (kind in ASPHALT) {
    const a = ASPHALT[kind as keyof typeof ASPHALT];
    const uniforms = { pTones: { value: tones([a.tone]) }, pBed: { value: new THREE.Color() }, pMean: { value: new THREE.Color() }, pStone: { value: new THREE.Vector4() }, pEdge: { value: new THREE.Vector4() }, pLay: { value: new THREE.Vector4() }, pArc: { value: new THREE.Vector4(...a.patch, a.cracks, 'fields' in a ? 1 : 0) }, pAge: { value: new THREE.Vector2(...a.age) } };
    mat.onBeforeCompile = (shader) => hook(uniforms, SEALED, shader);
    mat.userData.mean = new THREE.Color(a.tone).multiplyScalar(0.72);
    mat.defines.P_SEALED = '';
    return mat;
  }
  const p: Paving = PAVING[kind as keyof typeof PAVING];
  /** share of the ground that is stone */
  const stone = (1 - (2.3 * p.joint) / p.course) * (1 - (2.3 * p.joint) / p.length);
  const bed = new THREE.Color(p.bed);
  const mean = p.tones.reduce((sum, t) => sum.add(new THREE.Color(t)), new THREE.Color(0, 0, 0)).multiplyScalar(0.93 / p.tones.length);
  const uniforms = {
    pTones: { value: tones(p.tones) },
    pBed: { value: bed },
    /** what is seen from afar */
    pMean: { value: bed.clone().multiplyScalar(0.72).lerp(mean, stone) },
    pStone: { value: new THREE.Vector4(p.course, p.length, p.joint, p.worn) },
    pEdge: { value: new THREE.Vector4(p.round, p.crown, p.lean, p.moss) },
    pLay: { value: new THREE.Vector4(...p.stray, p.lean, p.wander) },
    pArc: { value: new THREE.Vector4(...(p.arcs ?? [0, 0]), p.even ?? 0, 0) },
    pAge: { value: new THREE.Vector2(p.old ?? 0, p.dirt ?? 0) },
    pDepth: { value: new THREE.Vector2(p.deep, p.sunk) },
  };
  mat.defines.P_STONES = '';
  if (kind === 'lining') mat.defines.P_LINING = '';
  mat.onBeforeCompile = (shader) => hook(uniforms, STONES, shader);
  // how bright it is on the whole, for the light it throws back at the houses
  mat.userData.mean = uniforms.pMean.value.clone().multiplyScalar(1.1);
  return mat;
}

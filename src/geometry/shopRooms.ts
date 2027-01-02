import { art } from './shopArt';
import { INTERIOR, interiorUniforms } from '../render/interiorShader';
import { SHOP_FOLK, shopFolk } from './shopFolk';
import * as THREE from 'three';
import { roomView, roomy, SEEN } from '../render/rooms';
import { note } from '../render/recipes';

/**
 * What lies behind the shop windows. Every shop is one room of its own size, with its own floor, ceiling, walls, lamps and furniture,
 * and a display behind the glass. Apart from the people, the pane follows each line of sight into the room and works out what it meets,
 * so all panes and doors of a shop look into the same room from their own places.
 */
export type DisplayTile =
  | 'fashion' | 'fashion2' | 'men' | 'luxury' | 'luxury2' | 'jewelry' | 'watches' | 'shoes' | 'books' | 'art' | 'antiques' | 'cafe' | 'restaurant' | 'bar'
  | 'sweets' | 'food' | 'supermarket' | 'pharmacy' | 'beauty' | 'optician' | 'gift' | 'tech' | 'bank' | 'hotel' | 'tobacco' | 'cinema' | 'vacant'
  | 'generic' | 'generic2' | 'chocolate' | 'fastfood' | 'bags' | 'florist' | 'music' | 'hair' | 'lace' | 'tins' | 'ribbon' | 'home' | 'loft';

/** behind the glass */
const enum Goods { None, Dresses, Suits, Bags, Shoes, Jewels, Books, Pictures, Vases, Cakes, Boxes, Bottles, Flowers, Screens, Curtains, Plants }
/** in the middle of the room */
const enum Hall { None, Cafe, Dining, Bar, Racks, Tables, Aisles, Vitrines, Sofas, Desks, Statues, Salon, Fitting, Eyewear, Watches, Records }
/** along the walls; those from Books to Boards at the back have a counter before them where one serves */
const enum Wall { Pictures, Panels, Books, Bottles, Boxes, Rail, Niches, Boards, Drapes, Salon, Tiles }
const enum Lamps { Spots, Pendants, Globes, Panels, Chandelier, Tracks }
const enum Ceiling { Flat, Coffers, Vault, Beams }

interface Room {
  goods: Goods[];
  hall: Hall[];
  back: Wall[];
  side: Wall[];
  lamps: Lamps[];
  ceiling?: Ceiling[];
  /** a counter in front of the back wall */
  serves?: boolean;
}

const OLD = [Ceiling.Vault, Ceiling.Flat, Ceiling.Beams, Ceiling.Vault, Ceiling.Coffers];
const FASHION: Room = { goods: [Goods.Dresses, Goods.Dresses, Goods.Bags], hall: [Hall.Racks, Hall.Racks, Hall.Tables, Hall.Sofas], back: [Wall.Rail, Wall.Drapes, Wall.Niches], side: [Wall.Rail, Wall.Niches, Wall.Rail, Wall.Pictures], lamps: [Lamps.Spots, Lamps.Tracks, Lamps.Panels, Lamps.Globes] };
const LUXURY: Room = { goods: [Goods.Bags, Goods.Dresses, Goods.Bags], hall: [Hall.Sofas, Hall.Vitrines, Hall.Tables], back: [Wall.Niches, Wall.Panels, Wall.Drapes], side: [Wall.Niches, Wall.Niches, Wall.Panels], lamps: [Lamps.Spots, Lamps.Chandelier, Lamps.Tracks], ceiling: [Ceiling.Flat, Ceiling.Coffers] };
const JEWELS: Room = { goods: [Goods.Jewels], hall: [Hall.Vitrines, Hall.Vitrines, Hall.Desks], back: [Wall.Panels, Wall.Niches, Wall.Drapes], side: [Wall.Panels, Wall.Niches, Wall.Pictures], lamps: [Lamps.Chandelier, Lamps.Spots, Lamps.Globes], ceiling: [Ceiling.Coffers, Ceiling.Flat] };
const SHELVED: Room = { goods: [Goods.Boxes, Goods.Bottles, Goods.Vases], hall: [Hall.Tables, Hall.Aisles, Hall.Vitrines], back: [Wall.Boxes, Wall.Bottles, Wall.Niches], side: [Wall.Boxes, Wall.Niches, Wall.Bottles, Wall.Pictures], lamps: [Lamps.Pendants, Lamps.Spots, Lamps.Tracks, Lamps.Globes], ceiling: OLD, serves: true };
const LOBBY: Room = { goods: [Goods.Plants, Goods.None], hall: [Hall.Sofas, Hall.Desks], back: [Wall.Panels, Wall.Pictures], side: [Wall.Pictures, Wall.Panels], lamps: [Lamps.Panels, Lamps.Globes, Lamps.Chandelier], ceiling: [Ceiling.Flat, Ceiling.Coffers], serves: true };

const ROOMS: Record<Exclude<DisplayTile, 'vacant'>, Room> = {
  fashion: FASHION,
  fashion2: FASHION,
  men: { ...FASHION, goods: [Goods.Suits, Goods.Suits, Goods.Shoes], back: [Wall.Rail, Wall.Panels] },
  luxury: LUXURY,
  luxury2: LUXURY,
  bags: { ...LUXURY, goods: [Goods.Bags] },
  shoes: { ...LUXURY, goods: [Goods.Shoes], hall: [Hall.Fitting], side: [Wall.Niches], back: [Wall.Niches, Wall.Panels] },
  jewelry: JEWELS,
  watches: { ...JEWELS, hall: [Hall.Watches] },
  books: { goods: [Goods.Books], hall: [Hall.Tables, Hall.Aisles, Hall.Tables], back: [Wall.Books], side: [Wall.Books], lamps: [Lamps.Pendants, Lamps.Globes, Lamps.Spots], ceiling: OLD },
  music: { goods: [Goods.Books], hall: [Hall.Records], back: [Wall.Books], side: [Wall.Books, Wall.Niches], lamps: [Lamps.Tracks, Lamps.Globes] },
  art: { goods: [Goods.Pictures], hall: [Hall.Statues, Hall.None, Hall.Statues, Hall.Desks], back: [Wall.Pictures, Wall.Salon], side: [Wall.Pictures, Wall.Salon], lamps: [Lamps.Tracks, Lamps.Spots, Lamps.Panels], ceiling: [Ceiling.Flat, Ceiling.Vault, Ceiling.Flat] },
  antiques: { goods: [Goods.Vases, Goods.Pictures, Goods.Vases], hall: [Hall.Statues, Hall.Desks, Hall.Sofas], back: [Wall.Salon, Wall.Niches], side: [Wall.Salon, Wall.Boxes, Wall.Panels], lamps: [Lamps.Chandelier, Lamps.Globes], ceiling: OLD },
  cafe: { goods: [Goods.None, Goods.Cakes, Goods.None], hall: [Hall.Cafe], back: [Wall.Panels, Wall.Bottles, Wall.Boards, Wall.Boxes], side: [Wall.Panels, Wall.Pictures, Wall.Salon, Wall.Books, Wall.Tiles], lamps: [Lamps.Globes, Lamps.Pendants, Lamps.Chandelier, Lamps.Pendants], ceiling: OLD, serves: true },
  restaurant: { goods: [Goods.None], hall: [Hall.Dining, Hall.Dining, Hall.Cafe], back: [Wall.Bottles, Wall.Panels, Wall.Salon, Wall.Bottles], side: [Wall.Panels, Wall.Pictures, Wall.Salon, Wall.Bottles, Wall.Drapes], lamps: [Lamps.Pendants, Lamps.Chandelier, Lamps.Globes, Lamps.Pendants], ceiling: [Ceiling.Vault, Ceiling.Beams, Ceiling.Flat, Ceiling.Vault], serves: true },
  fastfood: { goods: [Goods.None], hall: [Hall.Cafe, Hall.Bar], back: [Wall.Boards], side: [Wall.Tiles, Wall.Pictures], lamps: [Lamps.Pendants, Lamps.Panels, Lamps.Tracks], serves: true },
  bar: { goods: [Goods.None, Goods.Bottles, Goods.None], hall: [Hall.Bar, Hall.Bar, Hall.Sofas], back: [Wall.Bottles], side: [Wall.Panels, Wall.Pictures, Wall.Bottles, Wall.Salon], lamps: [Lamps.Pendants, Lamps.Globes], ceiling: OLD, serves: true },
  sweets: { goods: [Goods.Cakes], hall: [Hall.Cafe, Hall.Vitrines, Hall.Cafe], back: [Wall.Boxes, Wall.Panels, Wall.Bottles], side: [Wall.Panels, Wall.Boxes, Wall.Pictures], lamps: [Lamps.Globes, Lamps.Chandelier, Lamps.Pendants], ceiling: OLD, serves: true },
  chocolate: { goods: [Goods.Boxes, Goods.Cakes], hall: [Hall.Vitrines, Hall.Tables], back: [Wall.Boxes], side: [Wall.Boxes, Wall.Panels], lamps: [Lamps.Chandelier, Lamps.Spots, Lamps.Globes], ceiling: OLD, serves: true },
  food: { goods: [Goods.Bottles, Goods.Boxes], hall: [Hall.Aisles, Hall.Vitrines, Hall.Tables], back: [Wall.Bottles, Wall.Boxes], side: [Wall.Bottles, Wall.Boxes, Wall.Tiles], lamps: [Lamps.Pendants, Lamps.Panels, Lamps.Globes], ceiling: OLD, serves: true },
  supermarket: { goods: [Goods.Boxes, Goods.None], hall: [Hall.Aisles], back: [Wall.Boxes, Wall.Bottles], side: [Wall.Boxes, Wall.Bottles], lamps: [Lamps.Panels] },
  tins: { goods: [Goods.Boxes], hall: [Hall.Vitrines, Hall.Tables], back: [Wall.Boxes], side: [Wall.Boxes], lamps: [Lamps.Globes, Lamps.Chandelier], ceiling: OLD, serves: true },
  pharmacy: { goods: [Goods.Bottles, Goods.Boxes], hall: [Hall.Vitrines, Hall.Aisles, Hall.None], back: [Wall.Bottles, Wall.Boxes], side: [Wall.Bottles, Wall.Boxes], lamps: [Lamps.Panels, Lamps.Globes, Lamps.Chandelier], ceiling: OLD, serves: true },
  beauty: { ...SHELVED, goods: [Goods.Bottles, Goods.Boxes], back: [Wall.Bottles, Wall.Niches], lamps: [Lamps.Spots, Lamps.Panels, Lamps.Tracks], ceiling: undefined },
  hair: { goods: [Goods.Bottles, Goods.None], hall: [Hall.Salon], back: [Wall.Panels, Wall.Bottles], side: [Wall.Panels], lamps: [Lamps.Pendants, Lamps.Spots, Lamps.Panels] },
  optician: { goods: [Goods.Jewels], hall: [Hall.Eyewear], back: [Wall.Niches], side: [Wall.Pictures, Wall.Niches], lamps: [Lamps.Spots, Lamps.Panels, Lamps.Tracks] },
  gift: { ...SHELVED, goods: [Goods.Boxes, Goods.Vases], side: [Wall.Niches, Wall.Boxes] },
  home: { ...SHELVED, goods: [Goods.Vases, Goods.Boxes, Goods.Vases], hall: [Hall.Tables, Hall.Sofas], side: [Wall.Niches, Wall.Pictures] },
  generic: SHELVED,
  generic2: { ...FASHION, goods: [Goods.Bags, Goods.Shoes, Goods.Dresses] },
  florist: { goods: [Goods.Flowers], hall: [Hall.Tables], back: [Wall.Tiles, Wall.Niches], side: [Wall.Niches], lamps: [Lamps.Pendants, Lamps.Globes], ceiling: OLD, serves: true },
  tech: { goods: [Goods.Screens], hall: [Hall.Tables], back: [Wall.Boxes, Wall.Niches], side: [Wall.Niches, Wall.Boxes], lamps: [Lamps.Panels, Lamps.Tracks] },
  bank: { ...LOBBY, hall: [Hall.Desks] },
  hotel: LOBBY,
  tobacco: { goods: [Goods.Boxes, Goods.Books], hall: [Hall.None, Hall.Vitrines], back: [Wall.Boxes], side: [Wall.Boxes], lamps: [Lamps.Panels, Lamps.Spots], serves: true },
  cinema: { ...LOBBY, goods: [Goods.None], hall: [Hall.Sofas], side: [Wall.Salon], back: [Wall.Boards, Wall.Drapes] },
  lace: { goods: [Goods.Curtains], hall: [Hall.Sofas, Hall.Desks], back: [Wall.Pictures, Wall.Books, Wall.Panels], side: [Wall.Pictures], lamps: [Lamps.Pendants, Lamps.Globes, Lamps.Chandelier] },
  /** the floor above the shops: a bright showroom of which one sees the ceiling and little else from the street, so it is kept cheap */
  loft: { goods: [Goods.None, Goods.Dresses, Goods.Bags, Goods.Plants, Goods.None], hall: [Hall.None], back: [Wall.Panels, Wall.Pictures, Wall.Drapes], side: [Wall.Pictures, Wall.Panels], lamps: [Lamps.Panels, Lamps.Tracks, Lamps.Panels, Lamps.Spots], ceiling: [Ceiling.Flat] },
  ribbon: { goods: [Goods.None, Goods.Curtains, Goods.Plants], hall: [Hall.Desks, Hall.Sofas], back: [Wall.Books, Wall.Pictures], side: [Wall.Pictures, Wall.Books], lamps: [Lamps.Panels, Lamps.Pendants] },
};

/** The shop a pane belongs to, in metres along the front from its left end. */
export interface Unit {
  model?: number;
  /** place of its left end in the street frame */
  from: number;
  width: number;
  seed: number;
}

/** a number that stays the same for the same shop, 0..1 */
const dice = (seed: number, k: number) => {
  let n = Math.imul(Math.floor(seed * 0xffffff) ^ Math.imul(k + 1, 0x9e3779b1), 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return ((n ^ (n >>> 16)) >>> 0) / 0x100000000;
};

/**
 * What the shader has to know about a pane.
 * room: its width and height, what is inside, how far along the shop it begins;
 * shop: height of its foot, width of the shop, seed, and the stretch of glass it is part of in centimetres.
 */
export function roomOf(kind: Exclude<DisplayTile, 'vacant'>, w: number, h: number, x: number, y: number, unit: Unit, run: [number, number], door: boolean, empty = door): { room: Four; shop: Four } {
  const room = ROOMS[kind];
  const pick = <T>(list: T[], k: number) => list[Math.floor(dice(unit.seed, k) * list.length)];
  // bit 22: a door, bit 23: nothing stands behind this pane
  const code = pick(room.goods, 1) + 16 * pick(room.hall, 2) + 256 * pick(room.back, 3) + 4096 * pick(room.side, 4) + 65536 * pick(room.lamps, 5) + 524288 * pick(room.ceiling ?? [Ceiling.Flat, Ceiling.Flat, Ceiling.Coffers], 6) + 2097152 * (room.serves ? 1 : 0) + 4194304 * (door ? 1 : 0) + 8388608 * (empty ? 1 : 0);
  const cm = (v: number) => Math.min(4095, Math.max(0, Math.round(v * 100)));
  // A negative width also holds the model number, without a new vertex stream.
  const span = unit.model ? -(unit.model * 64 + unit.width) : unit.width;
  return { room: [w, h, code, x], shop: [y, span, unit.seed, cm(run[0]) * 4096 + cm(run[1])] };
}
type Four = [number, number, number, number];

const ROOM = /* glsl */ `
flat varying vec4 vRoom, vShop;
flat varying vec3 vOut;
varying vec2 vPane;
int sGoods, sHall, sBack, sSide, sLamps, sCeil;
bool sServes;
int sDisplay;
uniform sampler2D uArt;
uniform float uArtMix;
float sFirst;
/** width, height, depth of the room; seed; where the display begins and ends, how high it stands */
vec3 sBox;
float sSeed, sBench;
vec2 sRun;
/** eight numbers that belong to the shop */
vec4 sA, sB;
/** hoisted per-shop constants (computed once before sSee instead of every raymarch step) */
vec2 sLGrid, sLCell, sHallLo, sHallHi, sHallC, sHallN;
float sLampDropY, sWallH, sCntHalf, sCntX, sDispMid, sDispHalf, sDispTall, sDispW, sDispN, sDispRows, sDispDeep, sGrainLod;
vec4 sCntHash;
bool sHasHall;
/** nearest thing so far: distance, what it is, and where on it one is */
float sNear, sId;
vec4 sAt;
/** nothing further away than this is known for sure; along a line of sight or light: from there on something else may be nearest */
float sSafe;
/** such a line: whether one is followed, and its way; the same along a wall and out of it, and along shelves and rails */
bool sRay = false;
vec3 sWay = vec3( 0.0 );
float sAlong, sOutward, qShelfAlong, qShelfOutward, qBarAlong;
/** whether it is one of sight; for one of light, the lamp it leads to */
bool sSight = false;
vec3 sOwn = vec3( - 9.0 );
/** Along the line of sight: which way it goes, else 0. Then floor, walls and a flat ceiling are left out, for where they are met is reckoned, and what lies behind. */
vec3 sTo = vec3( 0.0 );
// The posed figures provide sight hits. Coarse bodies cast shadows and darken their seats.
bool sCast, sOccupied;

vec4 sHash( vec2 p ) {
  vec4 q = fract( vec4( p.xyxy ) * vec4( 0.1031, 0.1030, 0.0973, 0.1099 ) );
  q += dot( q, q.wzxy + 33.33 );
  return fract( ( q.xxyz + q.yzzw ) * q.zywx );
}
/** things are drawn smaller by this */
float sScale = 1.0;
void put( float d, float id, vec4 at ) { d *= sScale; if ( d < sNear ) { sNear = d; sId = id; sAt = at; } }
/** something lies within, not nearer than this: enough for the length of a step, but nothing that throws a shadow */
void hull( float d, float id, vec4 at ) { if ( sRay ) sSafe = min( sSafe, d ); else put( d, id, at ); }
// What the parts of the room ask for is looked at once, at the end: a program in which every shelf calls every bottle is too long to compile.
/** one of the goods, someone, clothes on a bar, shelves */
int qThing, qShelf;
vec3 qThingAt, qClothesAt, qShelfAt;
vec4 qThingHas, qClothesHas, qShelfHas;
vec3 qBar;
float qSize, qShelfOff, qBarOff;
bool qClothes;
float sTailor = 1., qPrintSide;
void thing( int kind, vec3 p, vec4 h, float size ) {
  float d = length( p ) * size, old = length( qThingAt ) * qSize;
  if ( qThing > 0 ) sSafe = min( sSafe, max( 0.04, max( d, old ) - 0.45 ) );
  if ( qThing > 0 && old < d ) return;
  qThing = kind; qThingAt = p; qThingHas = h; qSize = size;
}
float box3( vec3 p, vec3 b, float r ) { vec3 q = abs( p ) - b + r; return length( max( q, 0.0 ) ) + min( max( q.x, max( q.y, q.z ) ), 0.0 ) - r; }
void shelves( vec3 p, float half_, float top, float deep, int what, float seed ) {
  float off = box3( p - vec3( 0.0, top * 0.5, deep * 0.5 ), vec3( half_, top * 0.5, deep * 0.5 ), 0.0 );
  if ( qShelf >= 0 ) {
    // of those on the wall and those in the room the nearer ones
    sSafe = min( sSafe, max( 0.02, max( off, qShelfOff ) ) );
    if ( off >= qShelfOff ) return;
  }
  qShelfOff = off; qShelfOutward = sOutward;
  qShelf = what; qShelfAlong = sAlong; qShelfAt = p; qShelfHas = vec4( half_, top, deep, seed );
}
float cyl( vec3 p, float r, float h ) { vec2 q = vec2( length( p.xz ) - r, abs( p.y ) - h ); return min( max( q.x, q.y ), 0.0 ) + length( max( q, 0.0 ) ); }
float stick( vec3 p, vec3 a, vec3 b, float r ) { vec3 q = p - a, l = b - a; return length( q - l * clamp( dot( q, l ) / dot( l, l ), 0.0, 1.0 ) ) - r; }
float egg( vec3 p, vec3 r ) { float a = length( p / r ), b = length( p / ( r * r ) ); return a * ( a - 1.0 ) / max( b, 1e-3 ); }
/** along y from radius a at -h to b at h */
float cone( vec3 p, float a, float b, float h ) { float t = clamp( p.y / ( 2.0 * h ) + 0.5, 0.0, 1.0 ); vec2 q = vec2( ( length( p.xz ) - mix( a, b, t ) ) * 0.88, abs( p.y ) - h ); return min( max( q.x, q.y ), 0.0 ) + length( max( q, 0.0 ) ); }
/** lies in the xy plane */
float hoop( vec3 p, float R, float r ) { return length( vec2( length( p.xy ) - R, p.z ) ) - r; }
float melt( float a, float b, float k ) { float h = max( k - abs( a - b ), 0.0 ) / k; return min( a, b ) - h * h * k * 0.25; }
/** how far the line runs until it leaves a cell; x: where in it, d: how fast that changes. Creeping up to the edge took most of the steps. */
float leaves( float x, float half_, float d ) {
  float a = d < 0.0 ? - x : x;
  return a > half_ ? 9.0 : ( half_ - a ) / max( abs( d ), 1e-4 ) + 0.008;
}
/** how far the line runs until it comes into a box, 9 if never */
float enters( vec3 p, vec3 d, vec3 lo, vec3 hi ) {
  d = vec3( abs( d.x ) < 1e-5 ? 1e-5 : d.x, abs( d.y ) < 1e-5 ? 1e-5 : d.y, abs( d.z ) < 1e-5 ? 1e-5 : d.z );
  vec3 a = ( lo - p ) / d, b = ( hi - p ) / d, n = min( a, b ), f = max( a, b );
  float t = max( n.x, max( n.y, n.z ) );
  return t > min( f.x, min( f.y, f.z ) ) || min( f.x, min( f.y, f.z ) ) < 0.0 ? 9.0 : max( 0.0, t );
}
vec2 spin( vec2 p, float a ) { float s = sin( a ), c = cos( a ); return vec2( c * p.x + s * p.y, c * p.y - s * p.x ); }

// ---- things, each standing on y = 0. Kinds: 1 skin, 2 cloth, 3 hair, 4 leather, 5 polished wood, 6 metal, 7 gold, 8 porcelain, 9 cake, 10 berries,
// 11 paper and cartons, 12 glass bottle, 13 leaves, 14 blossoms, 15 screen, 16 lampshade, 17 marble, 18 velvet, 19 picture, 20 linen, 21 shelf, 22 glowing board

void sFigure( vec3 p, vec4 h, bool suit ) {
  float around = length( p.xz ) - 0.42;
  if ( around > 0.35 ) { hull( around * sScale, 1.0, h ); return; }
  p.xz = spin( p.xz, ( h.x - 0.5 ) * 1.3 );
  float body = min( egg( p - vec3( 0.0, 1.63, 0.0 ), vec3( 0.082, 0.115, 0.1 ) ), stick( p, vec3( 0.0, 1.35, 0.0 ), vec3( 0.0, 1.55, 0.0 ), 0.045 ) );
  vec3 q = vec3( abs( p.x ), p.yz );
  put( min( body, cyl( p - vec3( 0.0, 0.01, 0.0 ), 0.16, 0.01 ) ), 1.0, h );
  float arm = min( stick( q, vec3( 0.19, 1.36, 0.0 ), vec3( 0.25, 1.08, 0.02 ), 0.047 ), stick( q, vec3( 0.25, 1.08, 0.02 ), vec3( 0.21 + 0.06 * h.z, 0.84, - 0.08 ), 0.036 ) );
  float chest = melt( egg( p - vec3( 0.0, 1.27, 0.0 ), vec3( 0.2, 0.2, 0.125 ) ), egg( p - vec3( 0.0, 1.02, 0.0 ), vec3( 0.155, 0.17, 0.115 ) ), 0.09 );
  if ( suit ) {
    float coat = min( melt( chest, cone( vec3( p.x, p.y - 0.95, p.z * 1.4 ), 0.205, 0.17, 0.16 ), 0.08 ), arm );
    put( coat, 2.0, vec4( h.y, p.y, p.x, h.z ) );
    put( stick( q, vec3( 0.085, 0.85, 0.0 ), vec3( 0.1, 0.06, 0.0 ), 0.075 ), 2.0, vec4( fract( h.y + ( h.w > 0.5 ? 0.0 : 0.37 ) ), 0.0, 9.0, h.w ) );
    put( egg( q - vec3( 0.1, 0.04, - 0.04 ), vec3( 0.045, 0.045, 0.12 ) ), 4.0, vec4( h.y ) );
  } else if ( h.w > 0.45 ) {
    // a coat or a dress down to the calf
    float low = 0.42 + 0.35 * h.z, wave = 0.012 * sin( atan( p.x, p.z ) * 9.0 + h.x * 9.0 ) * smoothstep( 1.0, 0.6, p.y );
    float skirt = cone( vec3( p.x, p.y - 0.5 * ( 1.02 + low ), p.z * 1.15 ), 0.27 + 0.1 * h.x, 0.13, 0.5 * ( 1.02 - low ) ) + wave;
    float cloth = melt( chest, skirt, 0.07 );
    if ( h.x > 0.5 ) cloth = min( cloth, arm ); else put( arm + 0.012, 1.0, h );
    put( cloth, 2.0, vec4( h.y, p.y, p.x, h.z ) );
    put( stick( q, vec3( 0.075, 0.8, 0.0 ), vec3( 0.06, 0.05, 0.0 ), 0.043 ), 1.0, h );
  } else {
    // blouse and trousers
    put( min( chest, arm ), 2.0, vec4( h.y, p.y, p.x, h.z ) );
    put( min( stick( q, vec3( 0.08, 0.92, 0.0 ), vec3( 0.1, 0.06, 0.0 ), 0.072 + 0.03 * h.x ), egg( p - vec3( 0.0, 0.93, 0.0 ), vec3( 0.17, 0.13, 0.13 ) ) ), 2.0, vec4( fract( h.y + 0.41 ), 0.0, 9.0, h.w ) );
  }
}
void sBody( vec3 p, bool sits ) {
  if ( !sCast ) return;
  if ( sits ) p.y += .36;
  float d = min( length( p - vec3( 0., 1.59, 0. ) ) - .104, stick( p, vec3( 0., .92, 0. ), vec3( 0., 1.32, 0. ), .16 ) );
  if ( sits ) d = min( d, stick( p, vec3( 0., .89, 0. ), vec3( 0., .89, -.37 ), .10 ) );
  put( d, 1., vec4( 0. ) );
}
void sBag( vec3 p, vec4 h ) {
  float s = 0.85 + 0.4 * h.x, tall = h.z > 0.5 ? 1.0 : 0.7;
  p /= s;
  float in_ = 1.0 - 0.25 * clamp( p.y / 0.25, 0.0, 1.0 );
  put( box3( vec3( p.x / in_, p.y - 0.125 * tall, p.z / in_ ), vec3( 0.165, 0.125 * tall, 0.065 ), 0.022 ) * 0.75 * s, 4.0, vec4( h.y, p.xy, h.w ) );
  vec3 q = p - vec3( 0.0, 0.24 * tall, 0.0 );
  put( max( hoop( vec3( q.x, q.y * 0.8, abs( q.z ) - 0.025 ), 0.085, 0.008 ), - q.y ) * 0.8 * s, 4.0, vec4( h.y, 0.3, 0.0, h.w ) );
  put( box3( p - vec3( 0.0, 0.17 * tall, - 0.058 ), vec3( 0.022, 0.014, 0.008 ), 0.004 ) * s, 7.0, h );
}
void sShoes( vec3 p, vec4 h ) {
  p.xz = spin( p.xz, 0.5 + h.x );
  p.x = abs( p.x ) - 0.065;
  float heel = h.z > 0.45 ? 0.075 : 0.012;
  float lift = heel * smoothstep( - 0.03, 0.1, p.z );
  float shoe = melt( egg( p - vec3( 0.0, 0.024, - 0.07 ), vec3( 0.04, 0.03, 0.09 ) ), egg( p - vec3( 0.0, 0.045 + lift, 0.06 ), vec3( 0.034, 0.045, 0.07 ) ), 0.05 );
  shoe = max( shoe, - egg( p - vec3( 0.0, 0.09 + lift, 0.055 ), vec3( 0.026, 0.05, 0.055 ) ) );
  if ( h.w > 0.7 ) shoe = min( shoe, stick( p, vec3( 0.0, 0.08, 0.06 ), vec3( 0.0, 0.26, 0.065 ), 0.04 ) );
  put( min( shoe, stick( p, vec3( 0.0, 0.0, 0.1 ), vec3( 0.0, heel, 0.095 ), 0.008 + 0.012 * step( heel, 0.05 ) ) ) * 0.8, 4.0, vec4( h.y, 0.3, 0.0, h.w ) );
}
void sVase( vec3 p, vec4 h ) {
  float H = 0.24 + 0.3 * h.x, t = clamp( p.y / H, 0.0, 1.0 );
  float r = H * ( 0.13 + 0.2 * sin( 3.1416 * pow( t, 0.6 + 1.1 * h.z ) ) + 0.05 * smoothstep( 0.86, 1.0, t ) );
  float d = max( length( p.xz ) - r, abs( p.y - H * 0.5 ) - H * 0.5 ) * 0.62;
  put( d, 8.0, vec4( h.y, t, atan( p.x, p.z ), h.w ) );
}
void sCake( vec3 p, vec4 h ) {
  float up = 0.1 + 0.18 * h.x;
  put( min( min( cyl( p - vec3( 0.0, up, 0.0 ), 0.155, 0.006 ), cyl( p, 0.075, 0.012 ) ), stick( p, vec3( 0.0 ), vec3( 0.0, up, 0.0 ), 0.013 ) ), 8.0, vec4( 0.0, 0.0, 0.0, 1.0 ) );
  float tall = 0.032 + 0.03 * h.z;
  vec3 q = p - vec3( 0.0, up + 0.006 + tall, 0.0 );
  float a = atan( q.x, q.z );
  // a slice is missing here and there
  float cake = cyl( q, 0.12, tall - 0.008 ) - 0.008;
  if ( h.w > 0.5 ) cake = max( cake, - max( q.x * 0.8 - q.z * 0.6, - q.x * 0.3 - q.z * 0.95 ) );
  put( cake, 9.0, vec4( h.y, q.y / tall, a, h.z ) );
  float n = 8.0 + floor( 4.0 * h.w ), k = ( floor( a / 6.2832 * n ) + 0.5 ) / n * 6.2832;
  if ( h.w <= 0.5 ) put( length( q - vec3( 0.092 * sin( k ), tall + 0.01, 0.092 * cos( k ) ) ) - 0.017, 10.0, vec4( h.y ) );
}
void sBoxes( vec3 p, vec4 h ) {
  vec3 b = vec3( .085 + .035 * h.x, .07 + .07 * h.z, .086 );
  vec3 q = p - vec3( 0., b.y, 0. );
  put( box3( q, b, .003 ), 11., vec4( h.y, q.x / b.x, q.y / b.y, .3 ) );
}
void sBottle( vec3 p, vec4 h ) {
  float H = 0.1 + 0.09 * h.x, r = 0.026 + 0.02 * h.z;
  put( min( melt( cyl( p - vec3( 0.0, H * 0.5, 0.0 ), r, H * 0.5 ), stick( p, vec3( 0.0, H, 0.0 ), vec3( 0.0, H + 0.06, 0.0 ), 0.012 ), 0.03 ), cyl( p - vec3( 0.0, H + 0.075, 0.0 ), 0.015, 0.014 ) ), 12.0, vec4( h.y, p.y / H, atan( p.x, p.z ), h.w ) );
}
void sFlowers( vec3 p, vec4 h ) {
  float H = 0.2 + 0.15 * h.x;
  put( abs( cone( p - vec3( 0.0, H * 0.5, 0.0 ), 0.085, 0.125, H * 0.5 ) ) - 0.004, h.w > 0.5 ? 6.0 : 8.0, vec4( h.y, 0.5, 0.0, h.w ) );
  vec3 q = p - vec3( 0.0, H + 0.24, 0.0 );
  // heads of flowers stick out of the bunch to different heights
  vec3 g = q * 13.0 + h.xyz * 9.0, c = floor( g ), f = fract( g ) - 0.5;
  vec4 k = sHash( c.xy + c.z * 7.3 );
  float bloom = smoothstep( 0.52, 0.2, length( f - 0.25 * ( k.xyz - 0.5 ) ) ) * step( k.w, 0.75 );
  put( ( egg( q, vec3( 0.17, 0.15 + 0.06 * h.z, 0.17 ) ) - ( 0.03 + 0.04 * k.x ) * bloom - 0.012 * sin( q.x * 90.0 ) * sin( q.y * 80.0 + q.z * 85.0 ) ) * 0.45, bloom > 0.25 ? 14.0 : 13.0, vec4( fract( h.y + 0.22 * step( 0.7, k.y ) ), q ) );
  put( cone( p - vec3( 0.0, H + 0.08, 0.0 ), 0.07, 0.15, 0.09 ), 13.0, vec4( 0.4, p ) );
}
void sPlant( vec3 p, vec4 h ) {
  put( cone( p - vec3( 0.0, 0.16, 0.0 ), 0.12, 0.17, 0.16 ), 8.0, vec4( h.y, 0.5, 0.0, h.w ) );
  float a = atan( -p.x, p.z ), k = 6.2832 / 7.0;
  for ( float i = 0.0; i < 2.0; i ++ ) {
    float b = ( floor( a / k + 0.5 * i ) + 0.5 - 0.5 * i ) * k;
    vec3 q = vec3( spin( p.xz, b ).x, p.y - 0.3, spin( p.xz, b ).y );
    float len = 0.75 + 0.5 * h.x - 0.35 * i, t = clamp( q.y / len, 0.0, 1.0 );
    // broad leaves that hang over
    vec2 mid = vec2( 0.0, 0.42 * t * t + 0.03 );
    put( ( length( max( abs( vec3( q.x - mid.x, q.y - clamp( q.y, 0.0, len ), q.z - mid.y ) ) - vec3( 0.075 * sin( 3.1416 * pow( t, 0.7 ) ), 0.0, 0.004 ), 0.0 ) ) - 0.003 ) * 0.62, 13.0, vec4( h.z, q ) );
  }
}
// Forty wall places, then twenty-four places along the glass. Even
// catalogue numbers are wider works, odd numbers are mounted upright.
void sPicture( vec3 p, float span, float slot, float seed ) {
  float work = mod( sFirst + slot, 64. );
  vec2 mount = (span - .045) * (mod(work, 2.) < .5 ? vec2(1., .8) : vec2(.8, 1.));
  vec2 half_ = mount + .045;
  float frame = box3( p, vec3( half_, .022 ), .006 );
  frame = max( frame, -box3( p + vec3(0., 0., .03), vec3(mount, .03), .002 ) );
  put( frame, seed > .4 ? 7. : 5., vec4(.9) );
  put( box3( p - vec3(0., 0., .004), vec3(mount + .003, .006), .001 ), 19., vec4(p.xy / mount, work, span) );
}
void sEasel( vec3 p, vec4 h, float slot ) {
  float span = min( .39 + .08 * h.x, .5 * sDispW - .025 );
  float rise = mod( sFirst + slot, 2. ) < .5 ? .045 + .8 * (span - .045) : span;
  // The canvas rests against the front legs, above the lip. Test it
  // independently of nearby shelves and wall pictures, even at the corners.
  vec3 q = p - vec3(0., .61, -.06);
  q.yz = spin(q.yz, .16);
  q.y -= rise;
  sPicture(q, span, slot, h.y);
  put( min( stick( vec3( abs( p.x ), p.yz ), vec3( .05, 1.5, .116 ), vec3( .25, .012, -.124 ), .012 ), min( stick( p, vec3( 0., 1.5, .116 ), vec3( 0., .012, .34 ), .012 ), box3( p - vec3( 0., .595, -.055 ), vec3( .27, .012, .05 ), .003 ) ) ), 5., vec4( .4 ) );
}
void sJewels( vec3 p, vec4 h ) {
  if ( sDisplay == 13 ) {
    // Two rims, the bridge and the temples, on a velvet riser.
    put( box3( p - vec3( 0., .035, 0. ), vec3( .095, .035, .075 ), .008 ), 18., vec4( h.y, p ) );
    vec3 q = vec3( abs( p.x ), p.y - .093, p.z + .042 );
    float rims = hoop( vec3( q.x - .034, q.y * 1.22, q.z ), .027, .0032 );
    float bridge = length( vec3( max( q.x - .01, 0. ), q.y - .004, q.z ) ) - .0025;
    float side = stick( q, vec3( .061, .005, 0. ), vec3( .057, -.021, .11 ), .003 );
    put( min( min( rims * .8, bridge ), side ), h.x < .4 ? 7. : 6., vec4( .08 ) );
  } else if ( sDisplay != 14 && h.x > 0.42 ) {
    // a velvet bust with a necklace
    float t = clamp( p.y / 0.26, 0.0, 1.0 );
    float bust = max( length( vec2( p.x, p.z * 1.9 ) ) - mix( 0.11, 0.035, smoothstep( 0.25, 0.85, t ) ), abs( p.y - 0.13 ) - 0.13 ) * 0.55;
    put( bust, 18.0, vec4( sA.x, p.xyz ) );
    vec3 q = p - vec3( 0.0, 0.2, - 0.03 );
    q.yz = spin( q.yz, 0.5 );
    put( ( hoop( q, 0.055 + 0.02 * h.z, 0.0045 + 0.003 * sin( 60.0 * atan( q.x, q.y ) ) ) ) * 0.7, 7.0, h );
    put( length( p - vec3( 0.0, 0.115 - 0.02 * h.z, - 0.062 ) ) - 0.011, 10.0, vec4( h.y ) );
  } else {
    // rings and watches on cushions
    float c = 0.09;
    vec2 i = clamp( floor( p.xz / c + 0.5 ), vec2( - 1.0, 0.0 ), vec2( 1.0, 0.0 ) );
    vec3 q = p - vec3( i.x * c, 0.0, i.y * c );
    put( egg( q - vec3( 0.0, 0.02, 0.0 ), vec3( 0.04, 0.03, 0.045 ) ), 18.0, vec4( sA.x, q ) );
    put( hoop( ( q - vec3( 0.0, 0.055, 0.0 ) ), 0.017, 0.004 ), 7.0, h );
    put( cyl( ( q - vec3( 0.0, 0.052, - 0.038 ) ).xzy, 0.016, 0.004 ), 8.0, vec4( 0.0, 0.0, 0.0, 1.0 ) );
  }
}
void sBooks( vec3 p, vec4 h ) {
  if ( sDisplay == 15 ) {
    // A record sleeve with the vinyl peeking out at the side.
    vec3 q = p - vec3( -.026, .121, 0. );
    put( box3( q, vec3( .12, .121, .008 ), .002 ), 19., vec4( q.xy / .12, floor(h.x * 64.), .12 ) );
    q.x -= .057;
    put( cyl( q.xzy - vec3( 0., .01, 0. ), .115, .002 ), 6., vec4( .02 ) );
    put( box3( p - vec3( 0., .009, .01 ), vec3( .13, .009, .044 ), .002 ), 5., vec4( sA.z ) );
  } else if ( h.x > 0.45 ) {
    vec3 q = p - vec3( 0.0, 0.126, 0.0 );
    q.yz = spin( q.yz, - 0.25 );
    put( box3( q, vec3( 0.085 + 0.02 * h.z, 0.125, 0.012 ), 0.002 ), 11.0, vec4( h.y, q.x / (.085 + .02 * h.z), q.y / .125, 2. ) );
    put( box3( q - vec3( 0.0, - 0.05, 0.045 ), vec3( 0.05, 0.07, 0.004 ), 0.0 ), 6.0, h );
  } else {
    float n = 3.0 + floor( h.z * 7.0 ), i = clamp( floor( p.y / 0.032 ), 0.0, n - 1.0 );
    vec4 k = sHash( vec2( i + h.x * 71.0, h.y * 53.0 ) );
    vec3 q = p - vec3( 0.012 * ( k.x - 0.5 ), ( i + 0.5 ) * 0.032, 0.0 );
    q.xz = spin( q.xz, ( k.y - 0.5 ) * 0.4 );
    put( box3( q, vec3( 0.085 + 0.015 * k.z, 0.0145, 0.115 ), 0.002 ), 11.0, vec4( k.w, q.x / 0.1, q.z / 0.115, 1.0 ) );
  }
}
void sScreen( vec3 p, vec4 h ) {
  vec3 q = p - vec3( 0.0, 0.17, 0.0 );
  q.yz = spin( q.yz, - 0.2 );
  put( box3( q, vec3( 0.19, 0.12, 0.008 ), 0.006 ), 15.0, vec4( q.xy / vec2( 0.18, 0.11 ), h.y, q.z ) );
  put( min( box3( p - vec3( 0.0, 0.006, 0.0 ), vec3( 0.1, 0.006, 0.07 ), 0.003 ), stick( p, vec3( 0.0, 0.01, 0.03 ), vec3( 0.0, 0.14, 0.03 ), 0.01 ) ), 6.0, h );
}
/** a chair facing -z */
void sChair( vec3 p, float bent, vec4 h ) {
  vec3 q = vec3( abs( p.x ), p.y, p.z );
  float legs = stick( vec3( q.x, p.y, abs( p.z ) ), vec3( 0.145, 0.44, 0.145 ), vec3( 0.18, 0.0, 0.185 ), 0.013 );
  if ( bent > 0.5 ) {
    // Thonet: round seat, two hoops of bent beech
    float back = hoop( ( p - vec3( 0.0, 0.66, 0.2 ) ) * vec3( 1.0, 0.72, 1.0 ), 0.17, 0.013 );
    back = min( back, hoop( ( p - vec3( 0.0, 0.63, 0.2 ) ) * vec3( 1.0, 0.62, 1.0 ), 0.1, 0.009 ) );
    put( min( min( legs, back * 0.75 ), cyl( p - vec3( 0.0, 0.455, 0.0 ), 0.2, 0.014 ) ), 5.0, vec4( sA.z ) );
  } else {
    put( min( legs, stick( q, vec3( 0.17, 0.44, 0.18 ), vec3( 0.17, 0.9, 0.24 ), 0.014 ) ), 5.0, vec4( sA.z ) );
    vec3 b = p - vec3( 0.0, 0.74, 0.215 );
    put( min( box3( p - vec3( 0.0, 0.46, 0.0 ), vec3( 0.2, 0.035, 0.2 ), 0.03 ), box3( b, vec3( 0.18, 0.15, 0.025 ), 0.02 ) ), 2.0, vec4( sB.x, 0.5, 9.0, 0.2 ) );
  }
}
void sGlass( vec3 p ) {
  put( min( min( cyl( p, 0.03, 0.003 ), stick( p, vec3( 0.0 ), vec3( 0.0, 0.085, 0.0 ), 0.004 ) ), abs( egg( p - vec3( 0.0, 0.135, 0.0 ), vec3( 0.034, 0.055, 0.034 ) ) ) - 0.002 ), 12.0, vec4( 0.95, 0.5, 0.0, 0.0 ) );
}
/** tables with chairs round them */
void sTable( vec3 p, vec4 h ) {
  bool dining = sHall == 2, high = sHall == 3;
  float R = dining ? 0.42 : high ? 0.3 : 0.34, top = high ? 1.07 : 0.74;
  float turn = h.x * 6.2832, seats = high ? 3.0 : h.y > 0.6 ? 4.0 : h.y > 0.2 ? 2.0 : 3.0;
  if ( dining ) { turn = floor( h.x * 2.0 ) * 1.5708; seats = h.y > 0.35 ? 4.0 : 2.0; }
  if ( sOccupied ) { turn = 1.18 + sSeed * .78; seats = 2.; }
  if ( !sOccupied && dining && sB.y > 0.35 ) {
    // the cloth hangs down in folds
    float a = atan( p.x, p.z );
    vec3 q = vec3( p.x, p.y - 0.555, p.z );
    float drop = 0.19 - 0.05 * smoothstep( 0.3, 0.0, abs( abs( p.x ) - abs( p.z ) ) );
    put( ( box3( vec3( q.x, q.y - 0.19 + drop, q.z ), vec3( R, drop, R ), 0.012 ) - 0.008 * sin( a * 16.0 + h.x * 7.0 ) * smoothstep( 0.17, - 0.15, q.y ) ) * 0.8, 20.0, vec4( p.xz / R, h.z, p.y ) );
    put( stick( vec3( abs( p.x ), p.y, abs( p.z ) ), vec3( 0.33, 0.6, 0.33 ), vec3( 0.34, 0.0, 0.34 ), 0.022 ), 5.0, vec4( sA.z ) );
  } else {
    float board = dining && !sOccupied ? box3( p - vec3( 0.0, top - 0.015, 0.0 ), vec3( R, 0.015, R ), 0.004 ) : cyl( p - vec3( 0.0, top - 0.012, 0.0 ), R, 0.012 );
    put( board, sB.z > 0.5 && ! dining ? 17.0 : 5.0, vec4( sA.z, p.xz, 1.0 ) );
    put( min( stick( p, vec3( 0.0 ), vec3( 0.0, top - 0.03, 0.0 ), 0.026 ), cyl( p - vec3( 0.0, 0.012, 0.0 ), 0.2, 0.012 ) ), 6.0, vec4( 0.1 ) );
  }
  vec3 on = p - vec3( 0.0, top, 0.0 );
  if ( on.y > - 0.05 && on.y < 0.3 ) {
    vec2 s = spin( on.xz, turn );
    vec3 q = vec3( s.x, on.y, abs( s.y ) );
    if ( dining ) {
      put( cyl( q - vec3( 0.0, 0.006, 0.25 ), 0.115, 0.005 ), 8.0, vec4( 0.0, 0.0, 0.0, 1.0 ) );
      sGlass( q - vec3( 0.15, 0.0, 0.13 ) );
      if ( sB.w > 0.4 ) { put( stick( on, vec3( 0.0 ), vec3( 0.0, 0.12, 0.0 ), 0.011 ), 20.0, vec4( 9.0 ) ); put( egg( on - vec3( 0.0, 0.155, 0.0 ), vec3( 0.008, 0.02, 0.008 ) ), 16.0, vec4( 1.0 ) ); }
      else thing( 8, on * 2.6, vec4( 0.2, h.zyw ), 1.0 / 2.6 );
    } else {
      vec3 c = q - vec3( .145, 0.0, 0.135 );
      if ( sOccupied || h.w > 0.35 ) { put( min( cyl( c - vec3( 0.0, 0.004, 0.0 ), 0.062, 0.003 ), abs( cone( c - vec3( 0.0, 0.035, 0.0 ), 0.025, 0.04, 0.026 ) ) - 0.003 ), 8.0, vec4( 0.0, 0.0, 0.0, 1.0 ) ); }
      else sGlass( c );
      put( box3( on - vec3( 0.1, 0.05, 0.0 ), vec3( 0.03, 0.05, 0.003 ), 0.001 ), 11.0, vec4( h.z, on.x * 9.0, on.y * 9.0, 0.2 ) );
    }
  }
  // the nearest of the chairs
  // spin maps world coordinates into the chair frame. Use its inverse to find the sector,
  // wrapping the index before hashing so the same chair continues across the atan seam.
  float a = atan( -p.x, p.z ) - turn, k = 6.2831853 / seats, n = mod( floor( a / k + .5 ), seats );
  vec4 who = sHash( vec2( n, floor( h.z * 977.0 ) ) );
  a = n * k + turn + ( sOccupied ? 0. : ( who.x - .5 ) * .18 );
  float radius = sOccupied ? ( dining ? .645 : .605 ) : ( dining ? .56 : .53 ) + .12 * who.y;
  vec3 c = p;
  c.xz = spin( p.xz, a ) - vec2( 0., radius );
  if ( high ) {
    put( min( cyl( c - vec3( 0.0, 0.76, 0.0 ), 0.17, 0.025 ) - 0.012, 9.0 ), 4.0, vec4( sB.x, 0.3, 0.0, 0.2 ) );
    put( min( stick( vec3( abs( c.x ), c.y, abs( c.z ) ), vec3( 0.08, 0.74, 0.08 ), vec3( 0.16, 0.0, 0.16 ), 0.011 ), hoop( ( c - vec3( 0.0, 0.3, 0.0 ) ).xzy, 0.17, 0.008 ) ), 6.0, vec4( 0.1 ) );
  } else {
    sChair( c, dining ? step( 0.75, sB.x ) : step( sB.x, 0.72 ), who );
    if ( sOccupied ) sBody( c, true );
  }
}
// The hall search extends into the wall bays. Keep the nearer rack and
// stop at the other envelope before deciding again, including for shadow rays.
void clothes( vec3 p, float half_, float bar, float bottom, vec4 h, bool mirrored ) {
  // A ray skimming a long row can otherwise spend all 200 steps just
  // outside it. Stop at the entry face, or skip it if the ray goes past.
  vec3 lo = vec3( -half_ - .012, bottom, -.23 ), hi = vec3( half_ + .012, bar + .02, .23 );
  float off = box3( p - ( lo + hi ) * .5, ( hi - lo ) * .5, 0. );
  if ( sSight && off > .004 ) {
    sSafe = min( sSafe, enters( p, vec3( sAlong, sWay.y, sOutward ), lo, hi ) );
    return;
  }
  if ( qClothes ) {
    sSafe = min( sSafe, max( off, qBarOff ) );
    if ( off >= qBarOff ) return;
  }
  // Back and left wall coordinates reverse the handedness of the rail.
  qPrintSide = mirrored ? -1. : 1.;
  qBarOff = off;
  qClothes = true; qBarAlong = sAlong; qClothesAt = p; qBar = vec3( half_, bar, bottom ); qClothesHas = h;
}
/** clothes on a bar along x, from -half_ to half_ */
void sClothes( vec3 p, float half_, float bar, vec4 h ) {
  float all_ = qBarOff;
  if ( all_ > 0.12 ) { hull( all_, 6.0, vec4( h.w ) ); return; }
  put( stick( p, vec3( - half_, bar, 0.0 ), vec3( half_, bar, 0.0 ), 0.012 ), 6.0, vec4( h.w ) );
  // Keep the hook, turned cuff and folds within their own cell.
  float step_ = .096;
  float i = clamp( floor( p.x / step_ ), floor( -half_ / step_ ) + 1., floor( half_ / step_ ) - 2. );
  vec3 q = p - vec3( ( i + .5 ) * step_, bar - .095, 0. );
  sSafe = min( sSafe, leaves( q.x, step_ * .5, qBarAlong ) );
  vec4 run = sHash( vec2( floor( i / 4. ), h.x * 31. ) );
  if ( mod( i, 4. ) == 3. && run.z > .42 ) return;
  vec4 k = sHash( vec2( i, h.x * 313. ) );
  q.x -= .014 * ( k.y - .5 );
  // Short sleeve shirt, blazer, overcoat, waisted dress, trousers over a stay.
  float cut = floor( k.w * 5. );
  bool pants = cut == 4., dress = cut == 3.;
  float drop = cut == 0. ? .68 : cut == 1. ? .78 : cut == 2. ? 1.17 : dress ? 1.32 : .72;
  drop = min( bar - qBar.z - .12, drop * ( .84 + .10 * run.x + .15 * k.x ) );
  float y = -q.y, z = abs( q.z ), waist = smoothstep( .17, .38, y );
  float width = .156 + .01 * k.x - waist * ( dress ? .046 : .021 )
              + ( dress ? .094 : .021 ) * smoothstep( .38, drop, y );
  float x = q.x, hem = drop;
  if ( sTailor > 0. ) {
    // Creases run down from the shoulders, opening out at the hem.
    float wave = sin( q.z * ( 78. - 16. * waist ) + k.y * 9. + 2. * y );
    x += sTailor * ( .006 * wave + .003 * sin( y * 13. + k.z * 9. ) );
    hem += sTailor * ( .006 * wave - .045 * q.z * ( k.z - .5 ) );
  }
  float cloth;
  if ( pants ) {
    put( stick( q, vec3( 0., -.14, -.166 ), vec3( 0., -.14, .166 ), .007 ), 5., vec4( .08, q.yz, 1. ) );
    cloth = box3( vec3( x, y - .5 * ( hem + .13 ), z - .068 ), vec3( .017, .5 * ( hem - .13 ), .069 - .014 * waist ), .012 );
  } else {
    float thick = cut == 1. || cut == 2. ? .021 : .014;
    cloth = box3( vec3( x, y - .5 * hem, z ), vec3( thick, .5 * hem, width ), .012 );
    float cuff = min( drop - .035, cut == 0. ? .32 : dress ? .235 : .655 ) + .025 * k.y;
    float turn = step( .72, k.y ) * step( 0., q.z );
    cuff -= .071 * turn;
    float arm = box3( vec3( x * .91, y - .5 * cuff, z - .156 - ( .031 - .043 * turn ) * waist ),
                      vec3( thick + .003, .5 * cuff, .054 - .022 * waist ), .016 );
    float shoulder = ( z - .05 - 1.6 * y ) * .53;
    cloth = -melt( -min( cloth, arm ), -shoulder, .014 );
    cloth = max( cloth, ( .058 - z - .72 * y ) * .81 );
    if ( sTailor > 0. ) {
      // Turned collar with two pointed ends, raised above the shirt front.
      float tip = max( z - .076, abs( z - .049 + y * .12 ) + y * .24 - .025 );
      float collar = max( max( tip, -.018 - y ), abs( x ) - thick - .008 );
      float tag = max( abs( q.z - .04 ) - .039, abs( y - .177 ) - .047 );
      if ( k.z < .24 ) collar = min( collar, max( tag, abs( q.x ) - thick - .009 ) );
      cloth = mix( cloth, min( cloth, collar ), sTailor );
    }
  }
  // Negative x distinguishes hanging stock from people. Keep the local
  // coordinates for the weave and stitching, evaluated only at the hit.
  float dye = floor( fract( k.x + run.y ) * 16. );
  float facing = q.x < 0. ? -qPrintSide : qPrintSide;
  put( cloth * .72, 2., vec4( -1. - cut * 16. - dye - k.z, y, q.z, facing * hem ) );
  // A steel hook around the rail, and the two sloping arms of the hanger.
  vec3 hook = q - vec3( 0., .095, 0. );
  float wire = max( hoop( hook.zyx, .016, .004 ), -max( hook.y, hook.z ) );
  wire = min( wire, stick( q, vec3( 0., .095, .016 ), vec3( 0., .035, 0. ), .004 ) );
  put( wire, 6., vec4( .65 ) );
  put( stick( vec3( q.xy, abs( q.z ) ), vec3( 0., .035, 0. ), vec3( 0., -.14, .166 ), .004 + .005 * k.x ), 5., vec4( k.y > .67 ? .95 : .08 + .53 * k.x, q.yz, 1. ) );
}
/** shelves full of goods on a wall: x along it, z out of it; what: 0 books, 1 bottles, 2 boxes, 3 one thing in each niche */
void sShelves( vec3 p, float half_, float top, float deep, int what, float seed ) {
  vec3 q = p - vec3( 0.0, top * 0.5, deep * 0.5 );
  float all_ = box3( q, vec3( half_, top * 0.5, deep * 0.5 ), 0.0 );
  if ( sSight && all_ > 0.004 ) {
    // straight to the front
    sSafe = min( sSafe, enters( p, vec3( qShelfAlong, sWay.y, qShelfOutward ), vec3( - half_, 0.0, 0.0 ) - .002, vec3( half_, top, deep ) + .002 ) );
    return;
  }
  if ( all_ > 0.12 ) { hull( all_, 21.0, vec4( p, seed ) ); return; }
  float w = what == 3 ? 0.62 + 0.3 * sB.y : 0.9, rise = what == 0 ? 0.33 : what == 1 ? 0.36 : what == 3 ? 0.52 : 0.4;
  float bay = floor( p.x / w ), row = clamp( floor( ( p.y - 0.1 ) / rise ), 0.0, floor( ( top - 0.1 ) / rise ) - 1.0 );
  float x = p.x - ( bay + 0.5 ) * w, y = p.y - 0.1 - row * rise;
  float board = box3( vec3( 0.0, y - rise * floor( y / rise + 0.5 ), p.z - deep * 0.5 ), vec3( 9.0, 0.013, deep * 0.5 ), 0.0 );
  float post = box3( vec3( abs( x ) - w * 0.5, 0.0, p.z - deep * 0.5 ), vec3( 0.014, 9.0, deep * 0.5 ), 0.0 );
  float body = max( min( min( board, post ), p.z - 0.012 ), all_ );
  put( max( min( body, p.y < 0.1 ? p.z - deep : 9.0 ), all_ ), 21.0, vec4( p, seed ) );
  // each piece in its own cell
  float cell = what == 0 ? 0.034 : what == 1 ? 0.085 : what == 2 ? 0.17 : w - 0.041;
  float i = clamp( floor( ( x + w * 0.5 - 0.02 ) / cell ), 0.0, floor( ( w - 0.04 ) / cell ) - 1.0 );
  vec4 h = sHash( vec2( i + bay * 53.0, row + seed * 91.0 ) ), g = sHash( vec2( floor( i / 4.0 ) + bay * 17.0, row * 3.0 + seed * 57.0 ) );
  vec3 c = vec3( x + w * 0.5 - 0.02 - ( i + 0.5 ) * cell, y - 0.013, p.z );
  // Test the first cell even just outside the shelf. Returning here would
  // allow a ray entering from the end to step straight through its books.
  if ( p.z > deep + 0.1 ) return;
  // where the shelf ends in the middle of a niche nothing stands that would be cut through
  if ( abs( p.x - c.x ) + min( cell * 0.5, 0.2 ) > half_ ) {
  } else if ( what == 0 ) {
    float H = 0.19 + 0.05 * g.x + 0.05 * h.x;
    if ( h.z < 0.94 ) put( box3( c - vec3( 0.0, H * 0.5, deep * 0.45 ), vec3( cell * ( 0.36 + 0.13 * h.y ), H * 0.5, deep * 0.36 ), 0.003 ), 11.0, vec4( fract( g.y * 0.6 + h.w * 0.5 ), 0.0, c.y / H * 2.0 - 1.0, 1.0 ) );
  } else if ( what == 1 ) {
    if ( g.w < 0.9 ) thing( 11, c - vec3( 0.0, 0.0, deep * 0.6 ), vec4( g.x, g.y, g.z, h.w ), 1.0 );
  } else if ( what == 2 ) {
    vec3 b = vec3( 0.07, 0.05 + 0.1 * g.x, deep * 0.36 );
    if ( h.z < 0.88 ) put( box3( c - vec3( 0.0, b.y, deep * 0.5 ), b, 0.006 ), 11.0, vec4( fract( g.y + 0.13 * floor( h.w * 2.0 ) ), c.x / b.x, c.y / b.y - 1.0, 0.3 ) );
  } else {
    vec3 t = c - vec3( 0.0, 0.0, deep * 0.5 );
    t.z = - t.z;
    if ( sGoods == 13 || sGoods == 5 ) thing( sGoods, t, h, 1.0 ); else if ( sGoods == 4 ) thing( 4, t, h, 1.0 ); else if ( sGoods == 9 ) thing( 9, t, h, 1. ); else if ( sGoods == 8 ) thing( 8, t, vec4( h.x * 0.4, h.yzw ), 1.0 ); else if ( sGoods == 6 || sGoods == 10 ) thing( sGoods, t * 1.25, h, 0.8 );
    else if ( sGoods == 11 ) { t.x -= 0.13 * ( clamp( floor( t.x / 0.13 ), - 1.0, 0.0 ) + 0.5 ); thing( 11, t, h, 1.0 ); sSafe = min( sSafe, leaves( t.x, 0.065, qShelfAlong ) ); }
    else if ( sGoods == 0 || sGoods > 11 || h.x > 0.8 ) thing( 8, t, vec4( 0.2, h.yzw ), 1.0 ); else thing( 3, t, vec4( h.x * 0.5, h.yzw ), 1.0 );
  }
  sSafe = min( sSafe, max( min( leaves( c.x, cell * 0.5, qShelfAlong ), leaves( x, w * 0.5, qShelfAlong ) ), all_ + 0.012 ) );
}
/** x along the wall, z out of it */
void sWall( vec3 p, int kind, float len, float seed, float wall ) {
  float half_ = len * 0.5 - 0.05;
  p.x -= len * 0.5;
  if ( p.z > 0.75 ) {
    if ( ! sRay ) put( p.z - 0.45, 21.0, vec4( p, seed ) );
    else if ( sOutward < 0.0 ) sSafe = min( sSafe, ( p.z - 0.74 ) / - sOutward );
    return;
  }
  float H = sWallH;
  if ( kind == 2 ) { shelves( p, half_, min( H, 2.75 ), 0.28, 0, seed ); return; }
  if ( kind == 3 ) { shelves( vec3( p.x, p.y - 0.9, p.z ), half_, min( H, 2.6 ) - 0.9, 0.24, 1, seed ); { put( box3( p - vec3( 0.0, 0.45, 0.2 ), vec3( half_, 0.45, 0.2 ), 0.01 ), 5.0, vec4( sA.z, p.xy, 2.0 ) ); return; } }
  if ( kind == 4 ) { shelves( p, half_, min( H, 2.45 ), 0.34, 2, seed ); return; }
  if ( kind == 6 ) { shelves( p, half_, min( H, 2.4 ), 0.34, 3, seed ); return; }
  if ( kind == 5 ) {
    // A full bay can run through the glass. Fit the two end panels
    // to the room, sharing a narrow remainder with the adjacent bay.
    float count = max( 1., ceil( ( half_ - .3 ) / 1.9 ) );
    float i = clamp( floor( p.x / 1.9 ), -count, count - 1. );
    float lo = i == -count ? -half_ : i * 1.9;
    float hi = i == count - 1. ? half_ : ( i + 1. ) * 1.9;
    float w = hi - lo;
    vec3 q = vec3( p.x - ( lo + hi ) * .5, p.y, p.z - .28 );
    put( box3( vec3( abs( q.x ) - w * 0.5, p.y - 1.15, p.z - 0.22 ), vec3( 0.02, 1.15, 0.22 ), 0.004 ), 21.0, vec4( p, seed ) );
    put( box3( vec3( q.x, p.y - 2.28, p.z - 0.22 ), vec3( w * .5 + .02, 0.018, 0.22 ), 0.004 ), 21.0, vec4( p, seed ) );
    vec4 h = sHash( vec2( i, seed * 77.0 ) );
    sSafe = min( sSafe, max( leaves( q.x, w * 0.5, sAlong ), p.z - 0.55 ) );
    if ( h.z <= 0.4 ) sSafe = min( sSafe, leaves( p.y - ( p.y > 1.2 ? 2.2 : 0.2 ), 1.0, sWay.y ) );
    if ( h.z > 0.4 ) { clothes( q, w * 0.5 - 0.02, 2.02, 0.11, h, wall != 12. ); }
    else if ( p.y > 1.2 ) clothes( q, w * 0.5 - 0.02, 2.1, 1.2, h.wzyx, wall != 12. );
    else clothes( q, w * 0.5 - 0.02, 1.08, 0.11, h.yxzw, wall != 12. );
    return;
  }
  if ( kind == 8 ) {
    float fold = 0.045 * sin( p.x * 24.0 + 2.0 * sin( p.x * 5.0 + seed * 9.0 ) );
    { put( max( ( p.z - 0.12 - fold ) * 0.55, p.y - H - 0.1 ), 18.0, vec4( fract( sA.x + 0.3 ), p ) ); return; }
  }
  if ( kind == 7 ) {
    // boards with what there is to eat
    float w = 1.25, i = floor( p.x / w );
    vec3 q = vec3( p.x - ( i + 0.5 ) * w, p.y - 2.35, p.z - 0.08 );
    if ( abs( p.x ) < half_ - 0.3 ) put( box3( q, vec3( 0.58, 0.32, 0.03 ), 0.01 ), 22.0, vec4( q.xy / vec2( 0.58, 0.32 ), i + seed * 9.0, q.z ) );
    sSafe = min( sSafe, max( leaves( q.x, w * 0.5, sAlong ), p.z - 0.12 ) );
    { put( box3( p - vec3( 0.0, 0.45, 0.25 ), vec3( half_, 0.45, 0.25 ), 0.01 ), 6.0, vec4( 0.6 ) ); return; }
  }
  if ( kind == 1 || kind == 10 ) {
    // wainscot, and large mirrors above it
    if ( kind == 1 ) {
      float w = 0.62, x = abs( p.x - ( floor( p.x / w ) + 0.5 ) * w );
      float rail = max( p.z - 0.045, p.y - 1.12 );
      rail = max( rail, - max( max( x - 0.24, abs( p.y - 0.58 ) - 0.36 ), 0.02 - p.z ) );
      put( min( rail, box3( p - vec3( 0.0, 1.14, 0.0 ), vec3( 99.0, 0.025, 0.075 ), 0.01 ) ), 5.0, vec4( sA.z, p.xy, 3.0 ) );
    } else put( max( p.z - 0.02, p.y - 1.6 ), 8.0, vec4( sB.x, p.xy, 5.0 ) );
    float w = 1.7 + 0.5 * sB.x, i = floor( p.x / w );
    vec3 q = vec3( p.x - ( i + 0.5 ) * w, p.y - 1.95, 0.03 - p.z );
    if ( kind == 1 ) sSafe = min( sSafe, max( leaves( q.x, w * 0.5, sAlong ), p.z - 0.17 ) );
    if ( abs( ( i + 0.5 ) * w ) < half_ - 0.5 && kind == 1 ) {
      put( max( box3( q, vec3( w * 0.36, 0.52, 0.03 ), 0.01 ), - box3( q, vec3( w * 0.36 - 0.07, 0.45, 0.2 ), 0.0 ) ), 7.0, vec4( 0.9 ) );
      put( box3( q - vec3( 0.0, 0.0, 0.02 ), vec3( w * 0.36 - 0.06, 0.46, 0.006 ), 0.0 ), 6.0, vec4( 2.0, q.xy, 0.0 ) );
    }
    // sconces beside the mirrors, on the borders of the bays: whole ones, also where the next bay has no mirror
    float at = floor( p.x / w + 0.5 ) * w;
    if ( kind == 1 && abs( abs( at ) - w * 0.5 ) < half_ - 0.5 && abs( at ) < half_ )
      put( length( vec3( p.x - at, 0.8 * ( q.y - 0.05 ), p.z - 0.1 ) ) - 0.055, 16.0, vec4( 0.7 ) );
    return;
  }
  // pictures: a few large ones, or the wall hung full of them
  bool full_ = kind == 9;
  float cols = min( wall == 24. ? 8. : 6., floor( (len - .2) / (full_ ? .78 : 1.5 + sB.x) ) );
  if (cols < 1.) return;
  float w = (len - .2) / cols, t = .68;
  float i = clamp( floor(p.x / w + .5 * cols), 0., cols - 1. );
  float j = full_ && H > 2.27 ? step(1.62, p.y) : 0.;
  vec4 h = sHash( vec2( i + .5, j + seed * 61. ) );
  vec3 q = vec3( p.x - ( i + .5 - .5 * cols ) * w, p.y - ( full_ ? 1.28 + j * t : 1.55 ), .03 - p.z );
  float span = full_ ? .255 + .055 * h.x : .42 + .18 * h.x;
  sPicture( wall == 12. ? vec3(-q.x, q.yz) : q, span, wall + i + j * cols, h.z );
  sSafe = min( sSafe, max( min( leaves( q.x, w * 0.5, sAlong ), full_ ? leaves( q.y, t * 0.5, sWay.y ) : 9.0 ), p.z - 0.12 ) );
}
void sCounter( vec3 p, float half_, vec4 h ) {
  float H = .98;
  if ( abs( p.z ) > 1.3 ) {
    if ( ! sRay ) put( abs( p.z ) - 0.8, 5.0, vec4( 0.0 ) );
    else if ( p.z * sWay.z < 0.0 ) sSafe = min( sSafe, ( abs( p.z ) - 1.29 ) / abs( sWay.z ) );
    return;
  }
  put( box3( p - vec3( 0.0, H * 0.5, 0.0 ), vec3( half_, H * 0.5, 0.29 ), 0.01 ), 5.0, vec4( sA.z, p.xy, 3.0 ) );
  put( box3( p - vec3( 0.0, H, 0.0 ), vec3( half_ + 0.05, 0.022, 0.35 ), 0.012 ), sB.z > 0.4 ? 17.0 : 5.0, vec4( sA.z, p.xz, 1.0 ) );
  vec3 on = p - vec3( 0.0, H + 0.022, 0.0 );
  // coffee machine or till
  vec3 m = on - vec3( half_ * ( h.x > 0.5 ? 0.6 : - 0.6 ), 0.0, 0.08 );
  put( min( box3( m - vec3( 0.0, 0.21, 0.05 ), vec3( 0.32, 0.17, 0.16 ), 0.04 ), box3( m - vec3( 0.0, 0.03, 0.0 ), vec3( 0.34, 0.03, 0.22 ), 0.01 ) ), 6.0, vec4( 0.8 ) );
  vec3 c = on - vec3( half_ * ( h.x > 0.5 ? - 0.3 : 0.3 ), 0.0, 0.0 );
  // cakes where there is coffee; elsewhere what the shop sells, or flowers
  if ( sHall != 1 && sGoods != 9 ) {
    if ( sGoods == 10 ) thing( 10, c * 1.4, h, 0.714 );
    else if ( sGoods == 11 ) { float i = clamp( floor( c.x / 0.14 ), - 2.0, 1.0 ); thing( 11, c - vec3( ( i + 0.5 ) * 0.14, 0.0, 0.0 ), sHash( vec2( i, h.y * 99.0 ) ), 1.0 ); sSafe = min( sSafe, leaves( c.x - ( i + 0.5 ) * 0.14, 0.07, sWay.x ) ); }
    else if ( sHall != 3 ) thing( 12, c * 1.3, h, 0.77 );
  } else {
    // The outermost cake stands must still bound the march from the side.
    float i = clamp( floor( c.x / .34 ), -2., 1. );
    c.x -= ( i + .5 ) * .34;
    thing( 9, c, sHash( vec2( i, h.y * 99. ) ), 1. );
    sSafe = min( sSafe, leaves( c.x, .17, sWay.x ) );
  }
  // whoever serves stands behind it
  if ( sBox.x >= 2.4 ) sBody( p - vec3( 0., 0., .58 ), false );
  if ( sHall == 3 || sHall == 1 && h.z > 0.5 ) {
    float w = 0.72, i = clamp( floor( p.x / w ), - floor( half_ / w ), floor( half_ / w ) - 1.0 );
    vec3 c = p - vec3( ( i + 0.5 ) * w, 0.0, - 0.62 );
    put( cyl( c - vec3( 0.0, 0.77, 0.0 ), 0.17, 0.02 ) - 0.014, 4.0, vec4( sB.x, 0.3, 0.0, 0.2 ) );
    put( min( stick( c, vec3( 0.0 ), vec3( 0.0, 0.75, 0.0 ), 0.022 ), min( cyl( c - vec3( 0.0, 0.01, 0.0 ), 0.19, 0.01 ), hoop( ( c - vec3( 0.0, 0.32, 0.0 ) ).xzy, 0.13, 0.009 ) ) ), 6.0, vec4( 0.7 ) );
    sSafe = min( sSafe, leaves( c.x, w * 0.5, sWay.x ) );
  }
}
/** what stands in one cell of the floor */
void sStand( vec3 p, vec4 h ) {
  if ( sHall <= 3 ) { sTable( p, h ); return; }
  if ( sHall == 4 ) {
    float turn = h.x > 0.75 ? 1.5708 : 0.0;
    p.xz = spin( p.xz, turn + ( h.y - 0.5 ) * 0.15 );
    vec2 travel = spin( sWay.xz, turn + ( h.y - 0.5 ) * 0.15 );
    sAlong = travel.x; sOutward = travel.y;
    put( min( stick( vec3( abs( p.x ), p.yz ), vec3( 0.68, 1.45, 0.0 ), vec3( 0.68, 0.02, 0.0 ), 0.013 ), box3( vec3( abs( p.x ) - 0.68, p.y - 0.02, p.z ), vec3( 0.02, 0.02, 0.24 ), 0.0 ) ), 6.0, vec4( sB.w ) );
    { clothes( p, 0.68, 1.45, 0.11, h, false ); return; }
  }
  if ( sHall == 5 ) {
    p.xz = spin( p.xz, ( h.y - 0.5 ) * 0.1 );
    put( box3( p - vec3( 0.0, 0.79, 0.0 ), vec3( 0.75, 0.02, 0.42 ), 0.006 ), 5.0, vec4( sA.z, p.xz, 1.0 ) );
    put( stick( vec3( abs( p.x ), p.y, abs( p.z ) ), vec3( 0.69, 0.78, 0.37 ), vec3( 0.69, 0.0, 0.37 ), 0.024 ), sB.w > 0.5 ? 6.0 : 5.0, vec4( sA.z ) );
    put( box3( p - vec3( 0.0, 0.2, 0.0 ), vec3( 0.7, 0.014, 0.38 ), 0.004 ), 5.0, vec4( sA.z, p.xz, 1.0 ) );
    float lower = step( p.y, 0.62 );
    sSafe = min( sSafe, leaves( p.y - ( lower > 0.5 ? - 0.38 : 1.62 ), 1.0, sWay.y ) );
    vec3 on = p - vec3( 0.0, lower > 0.5 ? 0.214 : 0.81, 0.0 );
    vec2 i = vec2( clamp( floor( on.x / 0.34 ), - 2.0, 1.0 ), on.z < 0.0 ? - 1.0 : 0.0 );
    vec3 q = on - vec3( ( i.x + 0.5 ) * 0.34, 0.0, ( i.y + 0.5 ) * 0.36 );
    vec4 k = sHash( i + 7.0 + h.xy * 83.0 + lower );
    if ( sGoods == 4 ) thing( 4, q, k, 1. ); else if ( sGoods == 6 ) thing( 6, q, k, 1.0 ); else if ( sGoods == 13 ) thing( 13, q * 1.25, k, 0.8 ); else if ( sGoods == 12 ) thing( 12, q * 1.3, k, .769 ); else if ( sGoods == 9 ) thing( 9, q, k, 1. ); else if ( sGoods == 10 ) thing( 10, q, k, 1.0 );
    else if ( sGoods == 11 ) thing( 11, q, k, 1. ); else if ( sGoods == 8 ) thing( 8, q, vec4( k.x * 0.5, k.yzw ), 1.0 );
    else if ( sGoods == 3 ) thing( 3, q * 1.25, k, .8 );
    else {
      // Soft bundles folded with the neck on top. The turned edge faces
      // outwards, with a little variation in how tightly each was folded.
      float n = 2. + floor( k.x * 5. ), r = clamp( floor( q.y / .04 ), 0., n - 1. );
      vec3 knit = q - vec3( .012 * ( fract( r * .37 + k.z ) - .5 ), ( r + .5 ) * .04, 0. );
      float d = box3( knit, vec3( .125 + .008 * k.w, .02, .14 ), .016 );
      float dye = floor( h.w * 4. ) * 4. + floor( k.y * 4. );
      put( d, 2., vec4( -81. - dye, knit.y, knit.x, knit.z ) );
    }
    vec2 way = spin( sWay.xz, ( h.y - 0.5 ) * 0.1 );
    sSafe = min( sSafe, min( leaves( q.x, 0.17, way.x ), leaves( q.z, 0.18, way.y ) ) );
    return;
  }
  if ( sHall == 6 ) {
    // shelves back to back, running into the room
    vec3 q = vec3( p.z, p.y, abs( p.x ) );
    if ( abs( p.z ) > 1.2 ) { hull( abs( p.z ) - 1.0, 21.0, h ); return; }
    sAlong = sWay.z;
    sOutward = p.x > 0.0 ? sWay.x : - sWay.x;
    // beyond the middle the other side counts
    if ( sOutward < 0.0 ) sSafe = min( sSafe, abs( p.x ) / - sOutward + 0.005 );
    { shelves( q, 1.0, 1.5, 0.34, sGoods == 6 ? 0 : sGoods == 11 ? 1 : 2, h.y + step( 0.0, p.x ) ); return; }
  }
  if ( sHall == 7 ) {
    // glass cases on legs of brass
    float H = 0.95;
    put( box3( p - vec3( 0.0, H - 0.09, 0.0 ), vec3( 0.6, 0.09, 0.32 ), 0.01 ), 5.0, vec4( sA.z, p.xy, 2.0 ) );
    vec3 q = vec3( abs( p.x ), p.y, abs( p.z ) );
    float rim = min( stick( q, vec3( 0.59, 0.0, 0.31 ), vec3( 0.59, H + 0.26, 0.31 ), 0.01 ), min( stick( vec3( p.x, p.y, q.z ), vec3( - 0.59, H + 0.26, 0.31 ), vec3( 0.59, H + 0.26, 0.31 ), 0.008 ), stick( q, vec3( 0.59, H + 0.26, - 0.31 ), vec3( 0.59, H + 0.26, 0.31 ), 0.008 ) ) );
    put( rim, 7.0, h );
    float i = clamp( floor( p.x / 0.3 ), - 2.0, 1.0 );
    vec3 on = p - vec3( ( i + 0.5 ) * 0.3, H, 0.0 );
    vec4 k = sHash( vec2( i, h.x * 63.0 ) );
    if ( sGoods == 9 ) thing( 9, on * 1.15, vec4( 0.0, k.yzw ), 0.87 ); else if ( sGoods == 10 ) thing( 10, on * 2.1, k, 0.476 ); else if ( sGoods == 11 ) thing( 11, on, k, 1.0 ); else if ( sGoods == 3 || sGoods == 8 || sGoods == 6 ) thing( sGoods, on * 1.6, k, .625 ); else thing( 5, on, k, 1.0 );
    sSafe = min( sSafe, leaves( on.x, 0.15, sWay.x ) );
    return;
  }
  if ( sHall == 8 ) {
    p.xz = spin( p.xz, h.x > 0.5 ? 1.5708 : 0.0 );
    vec3 q = vec3( p.x, p.y, abs( p.z ) - 0.85 );
    float half_ = p.z > 0.0 ? 0.85 : 0.4, sofa = melt( box3( q - vec3( 0.0, 0.27, 0.0 ), vec3( half_, 0.15, 0.38 ), 0.07 ), box3( q - vec3( 0.0, 0.52, 0.31 ), vec3( half_, 0.27, 0.1 ), 0.08 ), 0.05 );
    sofa = min( sofa, box3( vec3( abs( q.x ) - half_, q.y - 0.36, q.z ), vec3( 0.08, 0.24, 0.38 ), 0.07 ) );
    put( sofa, h.w > 0.5 ? 4.0 : 18.0, vec4( sB.x, 0.3, 0.0, 0.2 ) );
    put( stick( vec3( abs( q.x ), q.y, abs( q.z ) ), vec3( half_ - 0.06, 0.12, 0.3 ), vec3( half_ - 0.04, 0.0, 0.32 ), 0.018 ), 5.0, vec4( sA.z ) );
    put( cyl( p - vec3( 0.0, 0.4, 0.0 ), 0.34, 0.015 ), 17.0, vec4( sA.z, p.xz, 1.0 ) );
    put( min( stick( p, vec3( 0.0 ), vec3( 0.0, 0.4, 0.0 ), 0.03 ), cyl( p - vec3( 0.0, 0.01, 0.0 ), 0.18, 0.01 ) ), 7.0, h );
    if ( h.y > 0.5 ) thing( 8, p - vec3( 0.08, 0.415, 0.0 ), vec4( 0.1, h.zwx ), 1.0 ); else thing( 6, p - vec3( 0.08, 0.415, 0.0 ), vec4( 0.2, h.z, 0.1, h.w ), 1.0 );
    put( box3( p - vec3( 0.0, 0.006, 0.0 ), vec3( 1.15, 0.006, 1.35 ), 0.004 ), 18.0, vec4( fract( sB.x + 0.4 ), p.xz, 7.0 ) );
    return;
  }
  if ( sHall == 9 ) {
    if ( !sOccupied ) p.xz = spin( p.xz, floor( h.x * 4.0 ) * 1.5708 );
    put( box3( p - vec3( 0.0, 0.73, 0.0 ), vec3( 0.75, 0.018, 0.38 ), 0.006 ), 5.0, vec4( sA.z, p.xz, 1.0 ) );
    put( box3( vec3( abs( p.x ) - 0.55, p.y - 0.35, p.z ), vec3( 0.17, 0.35, 0.34 ), 0.006 ), 5.0, vec4( sA.z, p.xy, 2.0 ) );
    thing( 13, ( p - vec3( - 0.15, 0.75, 0.05 ) ) * vec3( 1.0, 1.0, - 1.0 ) * 0.75, h, 1.0 );
    thing( 6, p - vec3( 0.5, 0.75, 0.0 ), vec4( 0.1, h.y, h.z * 0.4, h.w ), 1.0 );
    sChair( vec3( p.x, p.y, p.z - 0.62 ), 0.0, h );
    if ( sOccupied ) sBody( p - vec3( 0., 0., .62 ), true );
    return;
  }
  if ( sHall == 10 ) {
    float H = 0.75 + 0.3 * h.x;
    put( box3( p - vec3( 0.0, H * 0.5, 0.0 ), vec3( 0.19, H * 0.5, 0.19 ), 0.006 ), 17.0, vec4( 0.9, p.xy, 0.0 ) );
    if ( h.y > 0.55 ) { thing( 8, p - vec3( 0.0, H, 0.0 ), h.zwxy, 1.0 ); return; }
    if ( h.y > 0.35 ) { thing( 12, p - vec3( 0.0, H, 0.0 ), h.zwxy, 1.0 ); return; }
    vec3 q = p - vec3( 0.0, H, 0.0 );
    q.xz = spin( q.xz, h.z * 6.0 );
    float a = melt( egg( q - vec3( 0.0, 0.16, 0.0 ), vec3( 0.11, 0.17, 0.08 ) ), egg( q - vec3( 0.03, 0.4, 0.01 ), vec3( 0.075, 0.13, 0.07 ) ), 0.1 );
    a = melt( a, length( q - vec3( 0.0, 0.58, - 0.01 ) ) - 0.062, 0.05 );
    { put( a * 0.9, h.w > 0.5 ? 6.0 : 17.0, vec4( 0.2, q ) ); return; }
  }
  // A whole station has one orientation, including the space either side of the seat.
  p.xz = spin( p.xz, sSeed < .5 ? 1.22 : -1.22 );
  if ( sOccupied ) sBody( p, true );
  if ( sHall == 12 ) {
    put( box3( p - vec3( 0., .41, 0. ), vec3( .68, .055, .245 ), .045 ), 4., vec4( sB.x, .3, 0., .2 ) );
    put( box3( vec3( abs( p.x ) - .54, p.y - .18, p.z ), vec3( .035, .18, .2 ), .008 ), 5., vec4( sA.z ) );
    // A box and a pair waiting to be tried on.
    vec3 box = p - vec3( .43, .465, 0. );
    put( box3( box - vec3( 0., .055, 0. ), vec3( .18, .055, .13 ), .004 ), 11., vec4( .37, box.x, box.y, .3 ) );
    put( box3( box - vec3( 0., .11, 0. ), vec3( .185, .015, .135 ), .003 ), 11., vec4( .6, box.x, box.y, .3 ) );
    thing( 4, box - vec3( 0., .126, 0. ), h, 1. );
    return;
  }
  // Hydraulic salon chair, a stylist behind it and a mirror on a narrow console.
  if ( sOccupied ) sBody( p - vec3( 0., 0., .415 ), false );
  put( min( box3( p - vec3( 0., .40, 0. ), vec3( .27, .065, .235 ), .045 ), box3( p - vec3( 0., .68, .215 ), vec3( .245, .255, .045 ), .04 ) ), 4., vec4( sB.x, .3, 0., .2 ) );
  put( min( cyl( p - vec3( 0., .18, 0. ), .055, .18 ), cyl( p - vec3( 0., .015, 0. ), .26, .015 ) ), 6., vec4( .7 ) );
  vec3 q = p - vec3( 0., 0., -.85 );
  put( box3( q - vec3( 0., .4, 0. ), vec3( .42, .4, .14 ), .018 ), 5., vec4( sA.z, q.xy, 2. ) );
  put( box3( q - vec3( 0., 1.33, -.11 ), vec3( .39, .55, .03 ), .025 ), 7., h );
  put( box3( q - vec3( 0., 1.33, -.08 ), vec3( .36, .52, .008 ), .006 ), 6., vec4( 2., q.xy, 0. ) );
  thing( 11, q - vec3( .26, .8, .04 ), h, 1. );
}
float sCeiling( vec3 p ) {
  if ( sCeil == 2 ) {
    // cross vaults on a square grid
    float n = max( 1.0, floor( sBox.x / 2.9 + 0.5 ) ), m = max( 1.0, floor( sBox.z / 2.9 + 0.5 ) );
    vec2 u = fract( vec2( p.x * n / sBox.x, p.z * m / sBox.z ) ) * 2.0 - 1.0;
    vec2 a = sqrt( max( vec2( 0.0 ), 1.0 - u * u * 0.97 ) );
    return ( sBox.y - 1.15 + 1.1 * max( a.x, a.y ) - p.y ) * 0.62;
  }
  float d = sBox.y - p.y;
  if ( sCeil == 1 ) {
    vec2 q = 0.485 - abs( fract( p.xz / 1.15 ) - 0.5 ) * 1.15;
    d = min( d, min( length( max( vec2( q.x, d - 0.15 ), 0.0 ) ), length( max( vec2( q.y, d - 0.15 ), 0.0 ) ) ) );
  }
  if ( sCeil == 3 ) { float x = abs( fract( p.x / 0.95 + 0.25 ) - 0.5 ) * 0.95; d = min( d, length( max( vec2( x - 0.085, d - 0.17 ), 0.0 ) ) ); }
  return d;
}
/** middle of the lamp nearest to a place */
vec2 sLampGrid() { return sLGrid; }
vec3 sFixture( vec2 at ) {
  // between the beams, not across them
  if ( sCeil == 1 ) at = ( floor( min( at, sBox.xz - 0.6 ) / 1.15 ) + 0.5 ) * 1.15;
  else if ( sCeil == 3 ) at.x = ( floor( min( at.x, sBox.x - 0.6 ) / 0.95 - 0.25 ) + 0.75 ) * 0.95;
  return vec3( at.x, sLampDropY, at.y );
}
vec3 sLampAt( vec3 p ) {
  return sFixture( ( clamp( floor( p.xz / sLCell ), vec2( 0.0 ), sLGrid - 1.0 ) + 0.5 ) * sLCell );
}
void sLight( vec3 p ) {
  vec3 l = sLampAt( p ), q = p - l;
  // the next lamp hangs in the next cell
  vec2 n = sLGrid, c = sLCell, in_ = p.xz - ( clamp( floor( p.xz / c ), vec2( 0.0 ), n - 1.0 ) + 0.5 ) * c;
  sSafe = min( sSafe, min( leaves( in_.x, c.x * 0.5, sWay.x ), sLamps == 5 ? leaves( ( fract( p.z / 0.8 ) - 0.5 ) * 0.8, 0.4, sWay.z ) : leaves( in_.y, c.y * 0.5, sWay.z ) ) );
  // the lamp a line of light leads to throws no shadow
  if ( all( lessThan( abs( l.xz - sOwn.xz ), vec2( 0.05 ) ) ) ) return;
  if ( sLamps == 1 ) {
    put( stick( q, vec3( 0.0, 0.06, 0.0 ), vec3( 0.0, 3.0, 0.0 ), 0.004 ), 6.0, vec4( 0.1 ) );
    float r = 0.13 + 0.12 * sB.w;
    float shade = sB.y > 0.66 ? cone( q, r, 0.03, 0.09 ) : sB.y > 0.33 ? max( length( q + vec3( 0.0, r * 0.4, 0.0 ) ) - r, - q.y - r * 0.4 ) : cyl( q, r * 0.8, 0.1 );
    put( shade, 16.0, vec4( q.y < - 0.07 ? 1.0 : 0.25, sB.x, 0.0, 0.0 ) );
  } else if ( sLamps == 2 ) {
    put( stick( q, vec3( 0.0, 0.1, 0.0 ), vec3( 0.0, 3.0, 0.0 ), 0.008 ), 7.0, vec4( 0.5 ) );
    put( length( q ) - 0.13 - 0.05 * sB.w, 16.0, vec4( 0.8 ) );
  } else if ( sLamps == 4 ) {
    float a = atan( -q.x, q.z ), k = 6.2832 / 8.0, m = floor( a / k ) + 0.5;
    put( min( stick( q, vec3( 0.0, - 0.12, 0.0 ), vec3( 0.0, 3.0, 0.0 ), 0.016 ), egg( q + vec3( 0.0, 0.1, 0.0 ), vec3( 0.05, 0.09, 0.05 ) ) ), 7.0, vec4( 0.5 ) );
    vec2 sp = spin( q.xz, m * k );
    vec3 c = vec3( sp.x, q.y, sp.y );
    put( min( stick( c, vec3( 0.0, - 0.1, 0.0 ), vec3( 0.0, - 0.13, 0.3 ), 0.009 ), stick( c, vec3( 0.0, - 0.13, 0.3 ), vec3( 0.0, - 0.02, 0.42 ), 0.009 ) ), 7.0, vec4( 0.5 ) );
    put( egg( c - vec3( 0.0, 0.04, 0.42 ), vec3( 0.024, 0.05, 0.024 ) ), 16.0, vec4( 1.0 ) );
    // strings of cut glass
    put( length( vec3( c.x, c.y + 0.17, c.z - 0.3 ) ) - 0.017, 12.0, vec4( 0.95, 0.5, 0.0, 0.0 ) );
  } else if ( sLamps == 5 ) {
    vec3 t = p - vec3( l.x, sBox.y - .032, clamp( p.z, 0.4, sBox.z - 0.4 ) );
    put( box3( t, vec3( .018, .034, .02 ), 0.0 ), 6.0, vec4( 0.1 ) );
    float z = floor( p.z / 0.8 ) * 0.8 + 0.4;
    vec3 s = p - vec3( l.x, sBox.y - 0.19, z );
    put( cyl( s - vec3( 0., .09, 0. ), .009, .045 ), 6., vec4( .12 ) );
    s.xy = spin( s.xy, l.x > sBox.x * 0.5 ? 0.5 : - 0.5 );
    put( cyl( s, 0.036, 0.065 ), s.y < - 0.06 ? 16.0 : 6.0, vec4( s.y < - 0.06 ? 1.0 : 0.1 ) );
  }
}
/** distance from a place in the room to whatever is nearest */
float sMap( vec3 p ) {
  bool bare = sTo.z != 0.0;
  sNear = bare ? 9.0 : p.y;
  sId = 0.0;
  sAt = vec4( p, 0.0 );
  sSafe = 9.0;
  sScale = 1.0;
  qThing = 0; qShelf = - 1; qClothes = false;
  if ( ! bare || sCeil > 0 && ( sSight || sCeil != 2 ) && ( sTo.y > 0.0 || p.y > sBox.y - 1.4 ) ) put( sCeiling( p ), 23.0, vec4( p, 0.0 ) );
  if ( ! bare ) {
    put( min( p.x, sBox.x - p.x ), 24.0, vec4( p.zy, 0.0, 0.0 ) );
    put( sBox.z - p.z, 24.0, vec4( p.xy, 1.0, 0.0 ) );
  }
  if ( sLamps != 0 && sLamps != 3 ) {
    if ( p.y > sBox.y - 1.9 ) sLight( p );
    else if ( sRay && sWay.y > 0.0 ) sSafe = min( sSafe, ( sBox.y - 1.89 - p.y ) / sWay.y );
  }
  bool left = p.x < sBox.x * 0.5;
  // a skirting board
  put( max( min( min( p.x, sBox.x - p.x ), sBox.z - p.z ) - 0.018, p.y - 0.11 ), 5.0, vec4( sA.z ) );
  // three hands' breadths behind the display nothing of it is met any more
  if ( sGoods > 0 && sBench >= 0.0 && ! ( sTo.z > 0.0 && p.z > 1.1 ) ) {
    // the display behind the glass
    float mid = sDispMid, half_ = sDispHalf;
    vec3 q = vec3( p.x - mid, p.y - sBench, p.z - 0.42 );
    // how high it stands with the steps and blocks under it
    float tall = sDispTall;
    float zone = sRay ? enters( q, sWay, vec3( - half_ - 0.1, - sBench, - 0.46 ), vec3( half_ + 0.1, tall, 0.46 ) ) : box3( q - vec3( 0.0, 1.0, 0.0 ), vec3( half_, 1.0, 0.36 ), 0.0 ) - 0.29;
    if ( sGoods == 14 ) {
      // curtains, drawn or tied back, with a net between them
      float open = 0.15 + 0.6 * sA.y, side = abs( q.x ) / half_, fold = 0.02 * sin( q.x * 55.0 + 2.0 * sin( q.x * 11.0 ) );
      float hang = ( abs( p.z - 0.16 - fold ) - 0.006 ) * 0.5;
      put( max( hang, ( open - side ) * half_ + 0.1 * q.y * ( 1.0 - open ) ), 20.0, vec4( 9.0, q.xy, 1.0 ) );
    } else if ( zone < 0.01 ) {
      if ( sBench > 0.05 ) put( box3( q - vec3( 0.0, - sBench * 0.5, 0.0 ), vec3( half_, sBench * 0.5, 0.36 ), 0.01 ), sB.z > 0.5 ? 18.0 : 5.0, vec4( sB.z > 0.5 ? sA.x : sA.z, q.xz, 1.0 ) );
      float w = sDispW, n = sDispN;
      float i = clamp( floor( ( q.x + half_ ) / w ), 0.0, n - 1.0 );
      float rows = sDispRows, deep = sDispDeep, j = clamp( floor( ( q.z + 0.36 ) / deep ), 0.0, rows - 1.0 );
      vec4 h = sHash( vec2( i + 3.0, sSeed * 389.0 + j ) );
      vec3 c = vec3( q.x + half_ - ( i + 0.5 ) * w, q.y, q.z + 0.36 - ( j + 0.5 ) * deep );
      if ( rows > 1.5 ) {
        // on steps, the last row highest
        float up = j * 0.13;
        put( box3( vec3( 0.0, q.y - up * 0.5, c.z ), vec3( 9.0, up * 0.5 + 0.004, deep * 0.5 ), 0.0 ), sB.z > 0.5 ? 18.0 : 5.0, vec4( sB.z > 0.5 ? sA.x : sA.z, q.xz, 1.0 ) );
        c.y -= up + 0.004;
      } else if ( sGoods == 3 || sGoods == 4 || sGoods == 8 ) {
        float up = 0.12 + 0.5 * h.w * h.w + 0.12 * mod( i, 2.0 );
        c.z += 0.12 * ( h.z - 0.5 );
        put( box3( c - vec3( 0.0, up * 0.5, 0.0 ), vec3( 0.17, up * 0.5, 0.17 ), 0.006 ), sB.y > 0.5 ? 17.0 : 5.0, vec4( sB.y > 0.5 ? 0.9 : sA.z, c.xy, 0.0 ) );
        c.y -= up;
      }
      if ( sGoods <= 2 ) { c.z -= 0.14 * ( h.z - 0.5 ); if ( n == 1. || h.x + h.y > 0.25 ) thing( sGoods, c, h.yzwx, 1.0 ); }
      else if ( sGoods == 3 ) thing( 3, c, h, 1.0 );
      else if ( sGoods == 4 ) thing( 4, c, h, 1.0 );
      else if ( sGoods == 5 ) thing( 5, c, h, 1.0 );
      else if ( sGoods == 6 ) thing( 6, c, h, 1.0 );
      else if ( sGoods == 7 ) {
        float slot = floor( (sRun.x + (i + .5) * w) / max(1., sBox.x / 24.) );
        sEasel( c, h, 40. + slot );
      }
      else if ( sGoods == 8 ) thing( 8, c, h, 1.0 );
      else if ( sGoods == 9 ) thing( 9, c, h, 1.0 );
      else if ( sGoods == 10 ) thing( 10, c, h, 1.0 );
      else if ( sGoods == 11 ) thing( 11, c, vec4( h.x, fract( sSeed * 7.0 + floor( i / 3.0 ) * 0.21 ), h.zw ), 1.0 );
      else if ( sGoods == 12 ) thing( 12, c, h, 1.0 );
      else if ( sGoods == 13 ) thing( 13, c, h, 1.0 );
      else if ( sGoods == 15 && ( n == 1. || i == 0. || i == n - 1. ) ) thing( 15, c, h, 1.0 );
      sSafe = min( sSafe, leaves( q.x + half_ - ( i + 0.5 ) * w, w * 0.5, sWay.x ) );
      if ( rows > 1.5 ) sSafe = min( sSafe, leaves( q.z + 0.36 - ( j + 0.5 ) * deep, deep * 0.5, sWay.z ) );
    } else sSafe = min( sSafe, zone + 0.002 );
  }
  // the wall that is nearest, and what stands along it
  // (not one that is out of reach already and falls behind)
  if ( bare && ( left ? p.x : sBox.x - p.x ) > 0.75 && sBox.x > 2.0 ) left = sTo.x < 0.0;
  float side = left ? p.x : sBox.x - p.x, back = sBox.z - p.z;
  bool atBack = back < side;
  if ( sRay ) {
    // until the other wall comes within reach of its shelves, or is the nearer one
    float ahead = sWay.x > 0.0 ? sBox.x - p.x : p.x, aside = left ? sWay.x : - sWay.x, closing = atBack ? - aside - sWay.z : aside + sWay.z;
    // A wall rack reaches .28 + .23 m into the corner, a food counter .50.
    // The previous .45 m bound let oblique rays enter through their fronts.
    float other = atBack ? ( ahead - .515 ) / max( abs( sWay.x ), 1e-4 ) : sWay.z > 0.0 ? ( back - .515 ) / sWay.z : 9.0;
    sSafe = min( sSafe, max( other, closing > 0.0 ? abs( side - back ) / closing + 0.005 : 9.0 ) );
    if ( ! atBack && aside > 0.0 ) sSafe = min( sSafe, max( 0.05, ( ahead - .515 ) / aside ) );
    sAlong = atBack ? sWay.x : sWay.z;
    sOutward = atBack ? - sWay.z : aside;
  }
  sWall( atBack ? vec3( p.x, p.y, back ) : vec3( p.z, p.y, side ), atBack ? sBack : sSide, atBack ? sBox.x : sBox.z, sSeed + ( atBack ? 0.71 : left ? 0.0 : 0.37 ), atBack ? 24. : left ? 0. : 12. );
  if ( sServes && ! ( sRay && p.y > 2.0 && sWay.y >= 0.0 ) ) {
    vec3 q = vec3( p.x - sCntX, p.y, p.z - sBox.z + 1.45 );
    sCounter( q, sCntHalf, sCntHash );
  }
  // the middle of the room
  if ( sHasHall ) {
    vec2 lo = sHallLo, hi = sHallHi, c = sHallC, n = sHallN;
    vec2 i = clamp( floor( ( p.xz - lo ) / c ), vec2( 0.0 ), n - 1.0 );
    vec4 h = sHash( i + 11.0 + sSeed * 271.0 );
    vec2 q = p.xz - lo - ( i + 0.5 ) * c;
    float zone = sRay ? enters( p, sWay, vec3( lo.x - 0.29, - 1.0, lo.y - 0.29 ), vec3( hi.x + 0.29, 2.0, hi.y + 0.29 ) ) : p.y < 2.0 ? max( abs( q.x ) - c.x * 0.5, abs( q.y ) - c.y * 0.5 ) - 0.29 : 9.0;
    if ( zone < 0.01 ) {
      sOccupied = ( sHall <= 2 || sHall == 9 || sHall >= 11 ) && i.y == 0. && i.x == floor( sSeed * n.x );
      if ( sHall == 12 && !sOccupied ) {
        // Shoe displays take the remaining floor space, with a clear aisle to the bench.
        if ( h.w > .36 ) {
          put( box3( vec3( q.x, p.y - .32, q.y ), vec3( .36, .32, .23 ), .012 ), 5., vec4( sA.z, q, 1. ) );
          thing( 4, vec3( q.x, p.y - .64, q.y ), h, 1. );
        }
      } else if ( sOccupied || h.w > .1 || n.x * n.y == 1. ) {
        vec2 centre = sOccupied ? q : q - ( h.xy - .5 ) * .15;
        sStand( vec3( centre.x, p.y, centre.y ), h );
      }
      sSafe = min( sSafe, min( leaves( q.x, c.x * 0.5, sWay.x ), leaves( q.y, c.y * 0.5, sWay.z ) ) );
    } else sSafe = min( sSafe, zone + 0.002 );
  }
  if ( qShelf >= 0 ) sShelves( qShelfAt, qShelfHas.x, qShelfHas.y, qShelfHas.z, qShelf, qShelfHas.w );
  if ( qClothes ) sClothes( qClothesAt, qBar.x, qBar.y, qClothesHas );
  if ( qThing > 0 ) {
    float far_ = length( qThingAt - vec3( 0.0, qThing <= 2 ? 0.9 : 0.2, 0.0 ) ) * qSize - ( qThing <= 2 || qThing == 15 ? 1.3 : 0.6 );
    if ( far_ > 0.3 ) hull( far_, 0.0, vec4( p, 0.0 ) );
    else {
      sScale = qSize;
      vec3 q = qThingAt;
      vec4 h = qThingHas;
      if ( qThing <= 2 ) sFigure( q, h, qThing == 2 );
      else if ( qThing == 3 ) sBag( q, h );
      else if ( qThing == 4 ) sShoes( q, h );
      else if ( qThing == 5 ) sJewels( q, h );
      else if ( qThing == 6 ) sBooks( q, h );
      else if ( qThing == 8 ) sVase( q, h );
      else if ( qThing == 9 ) sCake( q, h );
      else if ( qThing == 10 ) sBoxes( q, h );
      else if ( qThing == 11 ) sBottle( q, h );
      else if ( qThing == 12 ) sFlowers( q, h );
      else if ( qThing == 13 ) sScreen( q, h );
      else if ( qThing == 15 ) sPlant( q, h );
      sScale = 1.0;
    }
  }
  return min( sNear, max( sSafe, sRay ? 0.008 : 0.02 ) );
}
// Three rows of 5 x 6 type on a 78 x 94 mm swing ticket. Each glyph packs
// six rows of five bits, with the top row in the low five bits.
vec3 sTicket( vec2 p, float cut, float size ) {
  const uint S = 0x3c10ba0fu, M = 0x2318d771u, L = 0x3f084210u, E = 0x3f087a1fu, I = 0x1c42108eu, D = 0x3d18c63eu;
  const uint W = 0x155ac631u, O = 0x1d18c62eu, N = 0x233ad731u, euro = 0x3a3c8u;
  const uint three = 0x3c10b83eu, seven = 0x1082083fu, nine = 0x1c17c62eu;
  bool silk = cut == 3., wool = cut == 1. || cut == 2.;
  vec3 paper = vec3( .86, .8, .66 );
  uint glyph;
  float pitch;
  int col;
  if ( p.y < -.014 ) {
    p.y += .029;
    pitch = .003;
    glyph = size < .08 ? S : size < .16 ? M : L;
  } else if ( p.y < .014 ) {
    pitch = .0035;
    col = int( floor( p.x / ( 6. * pitch ) + 1.5 ) );
    if ( col < 0 || col > 2 ) return paper;
    p.x -= float( col - 1 ) * 6. * pitch;
    // Mirror the top half of the euro sign around the gap between the strokes.
    if ( col == 0 ) p.y = abs( p.y ) - 2.5 * pitch;
    glyph = col == 0 ? euro : col == 2 || wool ? nine : silk ? seven : three;
  } else {
    p.y -= .029;
    pitch = .002;
    float mid = silk || wool ? 2. : 2.5;
    col = int( floor( p.x / ( 6. * pitch ) + mid + .5 ) );
    if ( col < 0 || float( col ) > 2. * mid ) return paper;
    p.x -= ( float( col ) - mid ) * 6. * pitch;
    // SEIDE, WOLLE, LEINEN
    glyph = silk ? ( col == 0 ? S : col == 1 || col == 4 ? E : col == 2 ? I : D )
          : wool ? ( col == 0 ? W : col == 1 ? O : col == 4 ? E : L )
          : col == 0 ? L : col == 1 || col == 4 ? E : col == 2 ? I : N;
  }
  ivec2 dot_ = ivec2( floor( p / pitch + vec2( 2.5, 3. ) ) );
  if ( any( lessThan( dot_, ivec2( 0 ) ) ) || dot_.x >= 5 || dot_.y >= 6 ) return paper;
  float ink = float( ( glyph >> ( dot_.y * 5 + 4 - dot_.x ) ) & 1u );
  return mix( paper, vec3( .012 ), ink * ( 1. - smoothstep( .65, 1.6, exp2( sGrainLod ) / ( 256. * pitch ) ) ) );
}
vec3 sTint( float k ) {
  // clothes, covers and cartons: mostly quiet colours, some loud ones
  k = fract( k ) * 16.0;
  int i = int( k );
  return ( i == 0 ? vec3( 0.03, 0.032, 0.04 ) : i == 1 ? vec3( 0.55, 0.5, 0.42 ) : i == 2 ? vec3( 0.04, 0.07, 0.15 ) : i == 3 ? vec3( 0.36, 0.05, 0.05 ) : i == 4 ? vec3( 0.7, 0.68, 0.63 ) : i == 5 ? vec3( 0.32, 0.2, 0.1 ) : i == 6 ? vec3( 0.08, 0.13, 0.09 ) : i == 7 ? vec3( 0.42, 0.27, 0.28 ) :
    i == 8 ? vec3( 0.18, 0.24, 0.32 ) : i == 9 ? vec3( 0.6, 0.36, 0.08 ) : i == 10 ? vec3( 0.11, 0.1, 0.1 ) : i == 11 ? vec3( 0.55, 0.42, 0.28 ) : i == 12 ? vec3( 0.06, 0.24, 0.26 ) : i == 13 ? vec3( 0.68, 0.55, 0.52 ) : i == 14 ? vec3( 0.19, 0.05, 0.1 ) : vec3( 0.3, 0.32, 0.22 ) );
}
vec3 sWood( float k ) {
  int i = int( fract( k ) * 6.0 );
  return i == 0 ? vec3( 0.16, 0.075, 0.035 ) : i == 1 ? vec3( 0.34, 0.2, 0.1 ) : i == 2 ? vec3( 0.075, 0.04, 0.026 ) : i == 3 ? vec3( 0.5, 0.36, 0.22 ) : i == 4 ? vec3( 0.62, 0.6, 0.55 ) : vec3( 0.22, 0.12, 0.06 );
}
vec4 sGrain( vec2 uv, float scale ) { return textureLod( gGrain, uv, clamp( sGrainLod + log2( scale ), 0.0, 7.0 ) ); }
vec3 sArtwork( vec2 q, float work, float span ) {
  vec2 tile = vec2(mod(work, 8.), floor(work / 8.));
  // The file is top down. Extend the mat around the work through mip 4.
  vec2 uv = (tile + .5 + clamp(q, -1., 1.) * vec2(.475, -.475)) / 8.;
  float level = clamp(sGrainLod + log2(.7 / span), 0., 4.);
  return mix(vec3(.17, .12, .085), textureLod(uArt, uv, level).rgb, uArtMix);
}
${SHOP_FOLK}/** colour of what has been met; w: how much it shines of itself, in \`shine\` how glossy it is */
vec4 sLook( vec3 p, vec3 n, float id, vec4 at, out float shine ) {
  shine = 0.05;
  if ( id > 30.5 ) { shine = 0.12; return at; }
  vec4 grain = sGrain( ( abs( n.y ) > 0.7 ? p.xz : vec2( p.x + p.z, p.y ) ) * 0.9, 0.9 );
  float rough = 0.85 + 0.3 * grain.r;
  if ( id < 0.5 ) {
    // floors
    int kind = int( sA.w * 6.0 );
    vec3 c;
    shine = 0.25;
    if ( kind == 0 || kind == 1 ) {
      // boards, or a herringbone of oak
      vec2 q = p.xz;
      vec2 id2;
      if ( kind == 1 ) { q = spin( q, 0.7854 ) / 0.09; vec2 g = floor( q ); float m = mod( g.x + g.y, 8.0 ); id2 = m < 4.0 ? vec2( g.x - mod( g.x + g.y, 4.0 ), g.y ) : vec2( g.x, g.y - mod( g.x + g.y, 4.0 ) + 0.5 ); }
      else { float r = floor( q.x / 0.14 ); id2 = vec2( r, floor( q.y / 1.7 + sHash( vec2( r, 1.0 ) ).x * 5.0 ) ); }
      vec4 h = sHash( id2 );
      c = sWood( sB.x + 0.17 ) * ( 0.72 + 0.5 * h.x );
      if ( kind == 0 ) c *= 0.45 + 0.55 * smoothstep( 0.0, 0.06, 0.5 - abs( fract( q.x / 0.14 ) - 0.5 ) );
      c *= 0.8 + 0.4 * sGrain( vec2( p.x * 3.0, p.z * 0.4 ) + h.yz, 1.5 ).r;
    } else if ( kind == 2 ) {
      vec2 g = floor( spin( p.xz, sB.y > 0.5 ? 0.7854 : 0.0 ) / 0.36 );
      c = mix( vec3( 0.55, 0.52, 0.46 ), sB.x > 0.5 ? vec3( 0.045 ) : vec3( 0.22, 0.09, 0.06 ), mod( g.x + g.y, 2.0 ) ) * rough;
      shine = 0.5;
    } else if ( kind == 3 ) { c = vec3( 0.5, 0.47, 0.42 ) * ( 0.8 + 0.5 * sGrain( p.xz * 6.0, 6.0 ).g ) * ( 0.7 + 0.5 * grain.b ); shine = 0.45; }
    else if ( kind == 4 ) { c = mix( vec3( 0.2, 0.2, 0.2 ), vec3( 0.34, 0.33, 0.31 ), grain.r ); shine = 0.3; }
    else { c = mix( sTint( sB.x ), vec3( 0.3 ), 0.45 ) * ( 0.75 + 0.5 * sGrain( p.xz * 9.0, 9.0 ).g ); shine = 0.0; }
    return vec4( c, 0.0 );
  }
  if ( id < 1.5 ) return vec4( at.y == 1.0 ? mix( vec3( 0.62, 0.4, 0.29 ), vec3( 0.2, 0.11, 0.07 ), at.x * at.x ) : mix( vec3( 0.75, 0.72, 0.66 ), vec3( 0.06 ), step( 0.75, sB.w ) ), 0.0 );
  if ( id < 2.5 ) {
    if ( at.x < 0. ) {
      // Neutrals and two house colours, selected independently for each piece.
      float style = -at.x - 1., cut = floor( style / 16. ), dye = mod( floor( style ), 16. );
      float group = floor( dye / 4. );
      dye = mod( dye, 4. ) + ( group < 1. ? 0. : 4. * ( 1. + mod( floor( sA.z * 3. ) + step( 2., group ), 3. ) ) );
      vec3 dark = dye < 4. ? vec3( .039, .046, .061 ) : dye < 8. ? vec3( .105, .059, .035 )
                : dye < 12. ? vec3( .022, .058, .12 ) : vec3( .135, .027, .046 );
      vec3 pale = dye < 4. ? vec3( .63, .61, .55 ) : dye < 8. ? vec3( .67, .48, .29 )
                : dye < 12. ? vec3( .45, .57, .68 ) : vec3( .59, .32, .28 );
      vec3 fabric = mix( pale, dark, mod( dye, 4. ) / 3. );
      float detail = sTailor * ( 1. - smoothstep( -.6, 1.4, sGrainLod ) );
      if ( cut == 5. ) {
        float neck = abs( length( vec2( at.z, abs( at.w ) - .13 ) ) - .062 );
        float rib = .82 + .13 * cos( at.z * 510. );
        float band = 1. - smoothstep( .005, .013, neck );
        float crease = 1. - smoothstep( .001, .005, abs( at.y ) );
        return vec4( fabric * rough * ( 1. - detail * ( ( 1. - rib ) * band + .33 * crease ) ), 0. );
      }
      if ( detail > 0. ) {
        float y = at.y, z = abs( at.z ), pattern = fract( style );
        // One piece in five has a woven stripe, check or small repeat print.
        vec2 twill = smoothstep( vec2( .46 ), vec2( .92 ), cos( at.yz * 370. ) );
        float line = pattern > .94 ? twill.x * twill.y : pattern > .87 ? .5 * ( twill.x + twill.y ) : pattern > .8 ? twill.y : 0.;
        vec3 cloth = mix( fabric, mod( dye, 4. ) > 1.5 ? pale : dark, .68 * line );
        float seam = abs( abs( at.w ) - y - .014 );
        if ( cut != 4. ) {
          float lapel = abs( z - .049 + y * .12 ) + y * .24 - .025;
          float edge = max( z - .076, lapel );
          seam = min( seam, min( abs( z - .012 ), abs( edge ) ) );
          cloth *= 1. + .22 * ( 1. - smoothstep( -.004, .003, edge ) );
          float cuff = cut == 0. ? .295 : cut == 3. ? .21 : .63;
          if ( z > .155 ) seam = min( seam, abs( y - cuff ) );
          float button = length( vec2( z, mod( y, .096 ) - .048 ) );
          if ( y > .082 && y < abs( at.w ) - .055 ) cloth = mix( cloth, dark * .42, 1. - smoothstep( .004, .008, button ) );
          if ( pattern < .24 ) {
            vec2 tag = vec2( at.z - .04, y - .177 );
            if ( abs( at.z - .29 * y ) < .0015 && y > .073 && tag.y < 0. ) cloth *= .4;
            if ( abs( tag.x ) < .039 && abs( tag.y ) < .047 ) {
              tag.x *= sign( at.w );
              return vec4( mix( fabric, sTicket( tag, cut, pattern ), detail ) * rough, 0. );
            }
          }
        }
        fabric = mix( fabric, cloth * ( .56 + .44 * smoothstep( .001, .004, seam ) ), detail );
      }
      return vec4( fabric * rough, 0. );
    }
    vec3 c = sTint( at.x );
    // stripes, checks, prints, buttons
    if ( at.w > 0.8 && at.z != 9.0 ) c = mix( c, vec3( 0.7, 0.66, 0.6 ), step( 0.6, fract( at.y * 14.0 ) ) );
    else if ( at.w > 0.62 ) c *= 0.75 + 0.5 * step( 0.5, fract( ( p.x + p.z ) * 11.0 ) ) * step( 0.5, fract( p.y * 11.0 ) );
    if ( abs( at.z ) < 0.006 && at.y > 1.0 && at.y < 1.42 ) c *= 0.4;
    return vec4( c * ( 0.8 + 0.4 * grain.g ), 0.0 );
  }
  if ( id < 3.5 ) return vec4( mix( vec3( 0.028, 0.02, 0.016 ), at.x > 0.75 ? vec3( 0.42, 0.4, 0.38 ) : vec3( 0.32, 0.19, 0.08 ), smoothstep( 0.3, 0.9, at.x ) ), 0.0 );
  if ( id < 4.5 ) { shine = 0.4; return vec4( ( at.w > 0.75 ? vec3( 0.06, 0.045, 0.04 ) : sTint( at.x * 0.93 + 0.03 ) ) * rough, 0.0 ); }
  if ( id < 5.5 ) {
    shine = 0.3;
    vec3 c = at.x >= 0.9 ? vec3( 0.05, 0.03, 0.02 ) : sWood( at.x );
    c *= 0.72 + 0.56 * sGrain( at.w == 1.0 ? at.yz * vec2( 0.35, 3.1 ) : vec2( ( p.x + p.z ) * 2.9, p.y * 0.35 ), 1.5 ).r;
    if ( at.w == 3.0 ) c *= 1.0 - 0.45 * smoothstep( 0.02, 0.005, abs( abs( fract( at.y / 0.62 ) - 0.5 ) * 0.62 - 0.25 ) ) * step( at.z, 0.95 );
    return vec4( c, 0.0 );
  }
  if ( id < 6.5 ) { shine = 1.0; return at.x > 1.5 ? vec4( vec3( 0.32, 0.31, 0.28 ) * ( 0.7 + 0.5 * grain.r + 0.35 * step( 0.6, fract( at.y * 1.1 + at.z * 0.7 ) ) ), 0.0 ) : vec4( mix( vec3( 0.035 ), vec3( 0.55, 0.55, 0.54 ), at.x ), 0.0 ); }
  if ( id < 7.5 ) { shine = 1.0; return vec4( vec3( 0.55, 0.36, 0.12 ) * rough, 0.0 ); }
  if ( id < 8.5 ) {
    shine = 0.6;
    if ( at.w == 5.0 ) {
      // tiles
      vec2 q = at.yz / vec2( 0.15, 0.075 );
      q.x += 0.5 * mod( floor( q.y ), 2.0 );
      vec2 e = abs( fract( q ) - 0.5 );
      return vec4( mix( at.x > 0.5 ? vec3( 0.68, 0.67, 0.62 ) : at.x > 0.25 ? vec3( 0.1, 0.24, 0.2 ) : vec3( 0.12, 0.2, 0.32 ), vec3( 0.35, 0.33, 0.3 ), step( 0.44, max( e.x, e.y * 0.98 ) ) ) * rough, 0.0 );
    }
    vec3 c = at.w > 0.6 ? vec3( 0.75, 0.73, 0.68 ) : sTint( at.x );
    if ( at.w > 0.6 && at.w < 0.9 ) c = mix( c, vec3( 0.05, 0.1, 0.35 ), step( 0.55, sGrain( vec2( at.z * 0.25, at.y * 0.9 ) + at.x, 0.6 ).r ) );
    return vec4( c, 0.0 );
  }
  if ( id < 9.5 ) {
    vec3 c = at.x < 0.3 ? vec3( 0.075, 0.03, 0.016 ) : at.x < 0.5 ? vec3( 0.72, 0.62, 0.5 ) : at.x < 0.65 ? vec3( 0.66, 0.2, 0.24 ) : at.x < 0.8 ? vec3( 0.42, 0.5, 0.2 ) : vec3( 0.5, 0.29, 0.1 );
    if ( abs( n.y ) < 0.5 && at.w > 0.45 ) c = mix( c, vec3( 0.6, 0.46, 0.28 ), step( 0.5, fract( at.y * 1.5 + 0.1 ) ) );
    shine = 0.3;
    return vec4( c, 0.0 );
  }
  if ( id < 10.5 ) { shine = 0.8; return vec4( at.x > 0.6 ? vec3( 0.55, 0.02, 0.03 ) : at.x > 0.35 ? vec3( 0.04, 0.05, 0.22 ) : vec3( 0.62, 0.55, 0.42 ), 0.0 ); }
  if ( id < 11.5 ) {
    vec3 c = sTint( at.x * 0.97 + sA.x * 0.3 );
    if ( at.x > 0.5 ) c = mix( c, vec3( 0.7, 0.66, 0.58 ), 0.35 );
    if (at.w == 2. && n.z < -.8) return vec4( sArtwork(at.yz, 1. + 2. * floor(at.x * 32.), .125), 0. );
    // spine or carton label
    vec2 q = at.yz;
    if ( at.w == 1.0 ) c = mix( c, vec3( 0.66, 0.56, 0.36 ), 0.7 * step( 0.45, q.y ) * step( q.y, 0.6 ) );
    else c = mix( c, vec3( 0.72, 0.68, 0.6 ), 0.75 * step( abs( q.x ), 0.65 ) * step( abs( q.y - 0.3 ), 0.22 ) * step( 0.3, fract( q.y * 6.0 ) ) );
    return vec4( c * rough, 0.0 );
  }
  if ( id < 12.5 ) {
    shine = 1.0;
    vec3 c = at.x > 0.9 ? vec3( 0.42, 0.45, 0.45 ) : at.x > 0.7 ? vec3( 0.32, 0.15, 0.03 ) : at.x > 0.45 ? vec3( 0.035, 0.09, 0.04 ) : at.x > 0.25 ? vec3( 0.62, 0.62, 0.58 ) : sTint( at.x * 4.0 );
    if ( at.x <= 0.9 && at.y > 0.25 && at.y < 0.75 ) c = mix( c, mix( vec3( 0.7, 0.66, 0.56 ), sTint( at.w ), step( 0.6, at.w ) ), 0.9 );
    return vec4( c, 0.0 );
  }
  if ( id < 13.5 ) return vec4( mix( vec3( 0.05, 0.12, 0.03 ), vec3( 0.12, 0.24, 0.07 ), at.x ) * ( 0.6 + 0.8 * grain.g ), 0.0 );
  if ( id < 14.5 ) return vec4( ( at.x > 0.8 ? vec3( 0.75, 0.55, 0.06 ) : at.x > 0.6 ? vec3( 0.6, 0.05, 0.08 ) : at.x > 0.4 ? vec3( 0.72, 0.7, 0.65 ) : at.x > 0.2 ? vec3( 0.65, 0.28, 0.4 ) : vec3( 0.3, 0.14, 0.45 ) ) * ( 0.7 + 0.6 * grain.g ), 0.0 );
  if ( id < 15.5 ) {
    if ( at.w > 0.0 || max( abs( at.x ), abs( at.y ) ) > 1.0 ) return vec4( vec3( 0.03 ), 0.0 );
    if (abs(at.x) > .765) return vec4(vec3(.016), .06);
    return vec4( sArtwork(vec2(at.x / .765, at.y), 2. * floor(at.z * 32.), .18), .8 );
  }
  if ( id < 16.5 ) return vec4( mix( mix( sTint( at.y ), vec3( 0.6, 0.5, 0.35 ), 0.4 ), vec3( 1.0, 0.86, 0.62 ), at.x ), 0.25 + 3.2 * at.x * at.x );
  if ( id < 17.5 ) {
    shine = 0.6;
    vec4 v = sGrain( at.yz * 0.55 + 0.1, 0.55 );
    float vein = smoothstep( 0.05, 0.0, abs( v.r - 0.5 + 0.25 * ( grain.g - 0.5 ) ) );
    return vec4( at.x > 0.5 ? vec3( 0.66, 0.64, 0.6 ) * ( 1.0 - 0.4 * vein ) : mix( vec3( 0.13, 0.06, 0.05 ), vec3( 0.5, 0.42, 0.36 ), 0.7 * vein ), 0.0 );
  }
  if ( id < 18.5 ) {
    vec3 c = sTint( at.x );
    if ( at.w == 7.0 ) { vec2 e = abs( at.yz ) / vec2( 1.15, 1.35 ); c = mix( c, vec3( 0.5, 0.4, 0.28 ), step( 0.88, max( e.x, e.y ) ) * step( max( e.x, e.y ), 0.94 ) + 0.4 * step( 0.55, sGrain( at.yz * 0.6, 0.6 ).r ) ); }
    // the pile catches the light at the edges
    return vec4( c * ( 0.75 + 0.4 * grain.g ), 0.0 );
  }
  if ( id < 19.5 ) {
    shine = .14;
    return vec4( sArtwork(at.xy, at.z, at.w), 0. );
  }
  if ( id < 20.5 ) {
    if ( at.x == 9.0 && at.w == 1.0 ) return vec4( mix( vec3( 0.74, 0.72, 0.67 ), sTint( sB.x ), step( 0.55, sB.y ) * 0.8 ), 0.12 );
    vec3 c = sB.w > 0.7 ? mix( vec3( 0.7, 0.68, 0.62 ), vec3( 0.5, 0.05, 0.05 ), 0.5 * ( step( 0.5, fract( at.x * 3.0 ) ) + step( 0.5, fract( at.y * 3.0 ) ) ) ) : sB.w > 0.5 ? vec3( 0.32, 0.05, 0.06 ) : vec3( 0.76, 0.74, 0.7 );
    return vec4( at.x == 9.0 ? vec3( 0.75, 0.72, 0.62 ) : c, 0.0 );
  }
  if ( id < 21.5 ) {
    // Local z runs into the bay. Traverse it on the sides of uprights
    // and the tops of shelves so one texel never spans the whole board.
    vec2 uv = abs( n.y ) > .65 ? vec2( at.x * .4, at.z * 3. ) : vec2( ( at.x + at.z ) * 3., at.y * .4 );
    shine = .2;
    return vec4( sWood( sA.z + .33 * step( .6, sB.z ) ) * ( .75 + .5 * sGrain( uv, 1.5 ).r ), 0. );
  }
  if ( id < 22.5 ) {
    if ( at.w < 0.0 || max( abs( at.x ), abs( at.y ) ) > 0.97 ) return vec4( vec3( 0.04 ), 0.0 );
    vec4 h = sHash( vec2( floor( at.z ), floor( at.y * 5.0 + 5.0 ) ) );
    vec3 c = sB.x > 0.5 ? vec3( 0.05, 0.05, 0.055 ) : vec3( 0.85, 0.8, 0.7 );
    float ink = step( abs( fract( at.y * 5.0 ) - 0.5 ), 0.2 ) * ( step( - 0.88, at.x ) * step( at.x, - 0.6 + 0.8 * h.x ) + step( 0.62, at.x ) * step( at.x, 0.86 ) ) * step( 0.25, sGrain( vec2( at.x * 5.0, h.y ), 5.0 ).r );
    c = mix( c, sB.x > 0.5 ? vec3( 0.9, 0.85, 0.7 ) : vec3( 0.12, 0.05, 0.03 ), ink );
    return vec4( c, 0.9 );
  }
  if ( id < 23.5 ) {
    // spots or bright panels let into the ceiling
    vec3 c = sCeil == 3 && n.y > - 0.99 ? sWood( sA.z ) : vec3( 0.72, 0.7, 0.65 );
    if ( sCeil == 3 && abs( fract( p.x / 0.95 + 0.25 ) - 0.5 ) * 0.95 < 0.088 ) c = sWood( sA.z );
    if ( sLamps == 0 || sLamps == 3 ) {
      vec3 l = sLampAt( p );
      if ( sLamps == 3 ) { vec2 q = abs( p.xz - l.xz ) - ( sCeil == 1 ? vec2( 0.4, 0.26 ) : sCeil == 3 ? vec2( 0.14, 0.58 ) : vec2( 0.58, 0.14 ) ); if ( max( q.x, q.y ) < 0.0 ) return vec4( vec3( 1.0, 0.95, 0.86 ), 2.6 ); }
      else { vec2 q = p.xz - l.xz; float r = length( q ); if ( r < 0.05 ) return vec4( vec3( 1.0, 0.9, 0.72 ), 3.2 ); if ( r < 0.062 ) c *= 0.5; }
    }
    return vec4( c * ( 0.92 + 0.16 * grain.r ), 0.0 );
  }
  // the walls: paint, paper or brick
  vec3 paint = sA.x < 0.12 ? vec3( 0.32, 0.05, 0.05 ) : sA.x < 0.24 ? vec3( 0.09, 0.16, 0.12 ) : sA.x < 0.36 ? vec3( 0.62, 0.5, 0.3 ) : sA.x < 0.5 ? vec3( 0.7, 0.67, 0.6 ) : sA.x < 0.62 ? vec3( 0.13, 0.18, 0.26 ) : sA.x < 0.74 ? vec3( 0.55, 0.42, 0.36 ) : sA.x < 0.88 ? vec3( 0.73, 0.72, 0.7 ) : vec3( 0.28, 0.3, 0.24 );
  vec2 q = at.xy;
  if ( sA.y < 0.13 ) {
    vec2 b = q / vec2( 0.26, 0.076 );
    b.x += 0.5 * mod( floor( b.y ), 2.0 );
    vec2 e = abs( fract( b ) - 0.5 );
    paint = mix( mix( vec3( 0.32, 0.13, 0.08 ), vec3( 0.42, 0.24, 0.16 ), sHash( floor( b ) ).x ), vec3( 0.42, 0.38, 0.33 ), step( 0.46, max( e.x, e.y * 1.08 - 0.02 ) ) );
  } else if ( sA.y < 0.45 ) paint *= 0.88 + 0.2 * step( 0.5, fract( q.x / 0.24 ) );
  else if ( sA.y < 0.6 ) { vec2 d = fract( vec2( q.x / 0.3 + 0.5 * mod( floor( q.y / 0.3 ), 2.0 ), q.y / 0.3 ) ) - 0.5; paint *= 1.0 + 0.35 * smoothstep( 0.02, 0.0, abs( length( d * vec2( 1.3, 1.0 ) ) - 0.25 + 0.06 * sin( atan( d.x, d.y ) * 6.0 ) ) - 0.03 ); }
  return vec4( paint * ( 0.9 + 0.2 * grain.r ), 0.0 );
}
/** how much a lamp sends along \`d\`, a unit vector away from it: spots a cone, shaded ones a pool below, globes the same everywhere */
float sBeam( vec3 l, vec3 d ) {
  float down = - d.y;
  if ( sLamps == 0 ) return 13.0 * smoothstep( 0.68, 0.96, down ) + 0.5 * max( 0.0, down );
  if ( sLamps == 1 ) return sB.y > 0.33 ? 10.0 * smoothstep( 0.18, 0.72, down ) + 0.5 : 5.0 + 4.0 * smoothstep( 0.2, 0.8, down );
  if ( sLamps == 2 ) return 4.6;
  if ( sLamps == 3 ) return 9.0 * max( 0.0, down );
  if ( sLamps == 4 ) return 8.0 + 3.0 * d.y;
  return 13.0 * smoothstep( 0.62, 0.95, dot( d, vec3( l.x > sBox.x * 0.5 ? 0.48 : - 0.48, - 0.877, 0.0 ) ) ) + 0.35;
}
/** light of all lamps around on a surface; \`best\`: the one that gives most, xyz its place, w what it gives */
float sLamplight( vec3 p, vec3 n, out vec4 best ) {
  vec2 many = sLampGrid(), c = sBox.xz / many, mid = clamp( floor( p.xz / c ), vec2( 0.0 ), many - 1.0 );
  float sum = 0.0;
  best = vec4( p + vec3( 0.0, 1.0, 0.0 ), 0.0 );
  for ( int k = 0; k < 9; k ++ ) {
    vec2 i = mid + vec2( float( k % 3 ) - 1.0, float( k / 3 ) - 1.0 );
    if ( any( lessThan( i, vec2( 0.0 ) ) ) || any( greaterThanEqual( i, many ) ) ) continue;
    vec3 l = sFixture( ( i + .5 ) * c ), v = l - p;
    float d2 = dot( v, v );
    v /= sqrt( d2 );
    float e = max( 0.0, dot( n, v ) ) * sBeam( l, - v ) / ( d2 + 0.35 );
    if ( e > best.w ) best = vec4( l, e );
    sum += e;
  }
  return sum;
}
/** one edge of a window as seen from a place, for the light that comes in through all of it */
float sEdge( vec3 a, vec3 b, vec3 n ) {
  a = normalize( a ); b = normalize( b );
  vec3 c = cross( a, b );
  float s = length( c );
  return s < 1e-5 ? 0.0 : dot( c / s, n ) * atan( s, dot( a, b ) );
}
/** the panes the shop looks out through: left, foot, right, top; the light that falls on them from outside, but for the sun; way to the sun and its light */
vec4 sOut;
vec3 sDay, sSun, sSunLight;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
#define S_SUN
uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
/** is the sun on the glass, so many metres right of and above the pixel that is drawn? */
float sSunny( vec2 off ) {
  vec3 w = vec3( vOut.z, 0.0, - vOut.x ) * off.x + vec3( 0.0, off.y, 0.0 ) + vOut * 0.12;
  DirectionalLightShadow s = directionalLightShadows[ 0 ];
  return getShadow( directionalShadowMap[ 0 ], s.shadowMapSize, s.shadowIntensity, s.shadowBias, s.shadowRadius, vDirectionalShadowCoord[ 0 ] + directionalShadowMatrix[ 0 ] * vec4( w, 0.0 ) );
}
#endif
/** how far from the eye that is */
float sWhere = 0.0;
/** what one sees from \`eye\` along \`way\`, both in the room; px: metres across a pixel at one metre; off: metres from the eye to the pane */
vec3 sSee( vec3 from, vec3 way, float px, float off, float power ) {
  sTailor = 1. - smoothstep( .002, .006, px * max( 1., off ) );
  // One loop for everything, as the room must be written into the program only once: first along the line of sight, then three steps for
  // the slope, one for the corners, the rest towards the lamp.
  // Only a near sight line grazing a row of tightly spaced hangers needs
  // more than 200 iterations. Leave the normal and lighting allowance intact.
  int most = px > 0.012 ? 60 : sHall == 4 || sSide == 5 || sBack == 5 ? 280 : 200, stage = 0, step_ = 0;
  float t = 0.0, id = 0.0, dark = 0.0, hidden = 1.0, s = 0.05, e = 0.001, far_ = 1.0, wide_ = 0.0, reach_ = 0.0, h_ = 1.0, near_ = 0.0;
  vec3 p = from, n = vec3( 0.0 ), at3 = from, k = vec3( 0.0 ), to = vec3( 0.0, 1.0, 0.0 );
  vec4 at = vec4( 0.0 ), key = vec4( 0.0 );
  float lamps = 0.0, sunny = 0.0, last = 1.0;
  vec3 metCol, metN;
  bool figures = uSeenAs.x == 1. && uShopFolkHere > .5 && vInterior == 0.;
  float met = figures ? sFolk( metCol, metN ) : -1.;
  bool person = false, ready = false;
  // where the bare room ends along the way
  vec3 ends = ( vec3( way.x > 0.0 ? sBox.x : 0.0, way.y > 0.0 ? sBox.y : 0.0, sBox.z ) - from ) / vec3( abs( way.x ) < 1e-5 ? 1e-5 : way.x, abs( way.y ) < 1e-5 ? 1e-5 : way.y, max( way.z, 1e-5 ) );
  float end = max( 0.0, min( abs( ends.x ), min( abs( ends.y ), ends.z ) ) );
  for ( int i = 0; i < 302; i ++ ) {
    sCast = stage >= 2 && !person && figures;
    sTo = stage == 0 && t < end ? vec3( way.xy, max( way.z, 1e-5 ) ) : stage == 4 ? vec3( to.xy, to.z > 0.0 ? to.z : - 1.0 ) : vec3( 0.0 );
    sRay = sTo.z != 0.0;
    sWay = stage == 4 ? to : way;
    sSight = sRay && stage == 0;
    sOwn = stage == 4 ? key.xyz : vec3( - 9.0 );
    float d = sMap( at3 );
    if ( stage == 0 ) {
      if ( met > 0.0 && t >= met ) {
        person = ready = true;
        p = from + way * met;
        id = 31.0;
        at = vec4( metCol, 0.0 );
        n = metN;
      } else if ( sNear < 0.0012 + px * ( t + max( 0.3, off ) ) * 0.75 || t > 14.0 || i >= most ) {
        p = at3;
        id = sId;
        at = sAt;
        // the slope of the bare room is known
        if ( id == 0.0 ) { n = vec3( 0.0, 1.0, 0.0 ); ready = true; }
        else if ( id == 24.0 ) { n = at.z > 0.5 ? vec3( 0.0, 0.0, - 1.0 ) : vec3( p.x < sBox.x * 0.5 ? 1.0 : - 1.0, 0.0, 0.0 ); ready = true; }
        else if ( id == 23.0 && sCeil == 0 ) { n = vec3( 0.0, - 1.0, 0.0 ); ready = true; }
        stage = 1;
        e = 0.0015 + px * ( t + off ) * 0.4;
        // towards the eye, as nothing need be told about the inside of things
        // and with the bare room, which had been left out on the way
        near_ = min( sNear, min( min( p.x, sBox.x - p.x ), min( sBox.z - p.z, sCeil == 0 ? min( p.y, sBox.y - p.y ) : p.y ) ) );
        k = vec3( way.x > 0.0 ? - 1.0 : 1.0, 0.0, 0.0 );
        at3 = p + k * e;
      } else { t = t < end ? min( t + d, end ) : t + d; at3 = from + way * t; }
    } else if ( stage == 1 ) {
      n += k * ( sNear - near_ );
      step_ ++;
      k = step_ == 1 ? vec3( 0.0, way.y > 0.0 ? - 1.0 : 1.0, 0.0 ) : vec3( 0.0, 0.0, - 1.0 );
      at3 = p + k * e;
      if ( step_ == 3 ) {
        n = length( n ) > 1e-6 ? normalize( n ) : - way;
        ready = true;
      }
    } else if ( stage == 2 ) {
      dark = max( 0.0, 0.2 - sNear ) * 4.4;
      if ( dot( n, to ) <= 0.0 ) break;
      // Boards are thinner than a shadow step. Estimate the light reaching into the bay
      // from its open front instead of alternately hitting and missing successive shelves.
      if ( id == 21. ) { hidden = smoothstep( -.08, .33, at.z ) / ( 1. + 2. * dark ); break; }
      // what is a few dots wide throws no shadow that shows
      if ( wide_ > 0.02 ) { hidden = 1.0 / ( 1.0 + 4.0 * dark ); break; }
      stage = 4;
      step_ = 0;
      // A screen-space jitter here was magnified into a crosshatch by the alternating room samples.
      s = .045;
      at3 = p + n * 0.01 + to * s;
    } else {
      // the nearest the way comes to something lies between two steps, not on one: without that every step shows as a ring
      float y = step_ == 0 ? 0.0 : ( sNear * sNear + h_ * h_ - last * last ) / ( 2.0 * h_ );
      if ( y < 0.0 || y > min( h_, max( sNear, 0.0 ) ) ) y = 0.0;
      hidden = min( hidden, 9.0 * ( sNear < 0.0 ? sNear : sqrt( max( 0.0, sNear * sNear - y * y ) ) ) / max( 0.02, s - y ) );
      last = max( sNear, 1e-3 );
      h_ = clamp( min( sNear * 0.75, d ), 0.05, 1.5 );
      s += h_;
      step_ ++;
      if ( hidden < 0.02 || s > reach_ || step_ > 13 ) break;
      at3 = p + n * 0.01 + to * s;
    }
    if ( ready ) {
      ready = false;
      wide_ = px * ( t + off );
      lamps = sLamplight( p, n, key );
      to = key.xyz - p;
      far_ = length( to );
      to /= far_;
      reach_ = far_ - 0.35;
#ifdef S_SUN
      if ( sSun.z < - 0.02 && dot( n, sSun ) > 0.0 ) {
        float back = - p.z / sSun.z;
        vec2 q = p.xy + sSun.xy * back, e2 = min( q - sOut.xy, sOut.zw - q );
        if ( min( e2.x, e2.y ) > 0.0 ) {
          sunny = smoothstep( 0.0, 0.02 + 0.012 * back, min( e2.x, e2.y ) ) * sSunny( q - from.xy );
          if ( sunny > 0.02 ) { to = sSun; reach_ = back; }
        }
      }
#endif
      if ( wide_ > 0.05 ) break;
      stage = 2;
      at3 = p + n * 0.2;
    }
  }
  hidden = clamp( hidden, 0.0, 1.0 );
  sWhere = off + length( p - from );
  sGrainLod = log2( max( 1e-4, wide_ * 256.0 ) );
  float shine;
  vec4 look = sLook( p, n, id, at, shine );
  float ao = 1.0 / ( 1.0 + 1.6 * dark );
  vec3 warm = sLamps == 3 || sLamps == 5 ? vec3( 1.0, 0.93, 0.83 ) : sLamps == 0 ? vec3( 1.0, 0.86, 0.68 ) : vec3( 1.0, 0.78, 0.54 );
  vec3 h = normalize( to - way );
  float glint = pow( max( 0.0, dot( n, h ) ), 60.0 ) * hidden;
  // the lamp that gives most throws a shadow, unless the sun does; what the others give is lost in nooks
  float lit = sunny > 0.02 ? lamps * ao : ( key.w * hidden + ( lamps - key.w ) * ao );
  // what has been round the room fades into its corners and takes on the colour of the floor
  vec3 wall = vec3( min( p.x, sBox.x - p.x ), min( p.y, sBox.y - p.y ), sBox.z - p.z );
  vec3 nook = 1.0 - vec3( 0.34, 0.3, 0.34 ) * exp( - max( wall, 0.0 ) / 0.45 );
  float round_ = ao * nook.x * nook.y * nook.z;
  // light goes round and into a face, not round a box
  if ( person ) round_ *= 1.7;
  vec3 floor_ = mix( vec3( 1.0 ), sWood( sA.z ) * 2.4, 0.4 );
  vec3 light = warm * ( lit + round_ * ( 0.17 + 0.05 * n.y ) * mix( vec3( 1.0 ), floor_, 0.5 - 0.5 * n.y ) ) * power;
  // day, through all of the window, and what of it the room throws back
  vec3 a = vec3( sOut.xy, 0.0 ) - p, c2 = vec3( sOut.zw, 0.0 ) - p, b = vec3( c2.x, a.y, a.z ), d2 = vec3( a.x, c2.y, a.z );
  float window = max( 0.0, abs( p.z ) < 0.02 ? 0.0 : - ( sEdge( a, b, n ) + sEdge( b, c2, n ) + sEdge( c2, d2, n ) + sEdge( d2, a, n ) ) * 0.15915 );
  light += sDay * ( window * ao + 0.13 * round_ * exp( - p.z * 0.25 ) ) + sSunLight * ( sunny * hidden * max( 0.0, dot( n, sSun ) ) );
  vec3 c = look.rgb * light + shine * warm * power * ( 0.9 * glint * ( sunny > 0.02 ? 2.0 : min( 1.0, key.w ) ) + 0.06 * ao * pow( 1.0 - max( 0.0, - dot( n, way ) ), 3.0 ) );
  // lamps shine by day as well, screens and cards are only as bright as the rest
  float own = look.w > 1.0 ? max( power, 0.8 ) : power;
  c = mix( c, look.rgb * look.w * own, step( 0.2, look.w ) ) + look.rgb * look.w * own * step( look.w, 0.2 );
  // a halo around every lamp in sight
  if ( sLamps != 3 && sLamps != 5 && px < 0.03 ) {
    vec2 many = sLampGrid(), cell = sBox.xz / many;
    float high = sLampAt( from ).y - ( sLamps == 1 ? 0.06 : 0.0 ), size = sLamps == 0 || sLamps == 5 ? 0.0006 : 0.0022, glow = 0.0;
    for ( int k = 0; k < 8; k ++ ) {
      // of each row the one that the line comes nearest to
      vec2 i = vec2( 0.0, float( k ) );
      if ( i.y >= many.y ) break;
      i.x = clamp( floor( ( from.x + way.x * ( ( i.y + 0.5 ) * cell.y - from.z ) / max( way.z, 1e-3 ) ) / cell.x ), 0.0, many.x - 1.0 );
      vec3 l = sLampAt( vec3( ( i.x + .5 ) * cell.x, high, ( i.y + .5 ) * cell.y ) ) - from;
      l.y = high - from.y;
      float along = dot( l, way );
      vec3 off = l - way * along;
      glow += step( 0.0, along ) * smoothstep( - 0.25, 0.1, t - along ) * size / ( dot( off, off ) + size * 1.6 );
    }
    c += warm * glow * max( power, 0.55 );
  }
  return c;
}
`;

const PANE = /* glsl */ `
vec2 pane = vPane, size = vRoom.xy;
float px = max( fwidth( pane.x ), fwidth( pane.y ) ), slack = fwidth( gl_FragCoord.z ) + 1e-6;
vec3 vEye = vViewPosition;
// in the picture of the rooms each dot stands for one of the frame, and the next one for the one after the next
bool making = uSeenAs.x == 1.0;
if ( making ) {
  if ( gl_FragCoord.z - slack > texelFetch( uSeen, sDot(), 0 ).r ) discard;
  px *= 0.5;
}
vec3 toEye = ( isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vEye ) ) * mat3( viewMatrix );
float vFacing = max( dot( toEye, vOut ), 0.04 );
{
  // The top bit is used on empty panes. Adding half a unit there can round to the next even code.
  int code = int( vRoom.z );
  sGoods = code & 15; sHall = ( code >> 4 ) & 15; sBack = ( code >> 8 ) & 15; sSide = ( code >> 12 ) & 15; sLamps = ( code >> 16 ) & 7; sCeil = ( code >> 19 ) & 3;
  sServes = ( ( code >> 21 ) & 1 ) == 1;
  // Specialty displays use the same cabinets and tables, with different stock.
  sDisplay = sHall;
  if ( sHall >= 13 ) sHall = sHall == 15 ? 5 : 7;
  // flat panels do not fit into a vault
  if ( sCeil == 2 && ( sLamps == 3 || sLamps == 5 ) ) sLamps = 0;
}
bool empty = vRoom.z > 8388607.0, door = mod( vRoom.z, 8388608.0 ) > 4194303.0;
float inner = min( min( pane.x, size.x - pane.x ), min( pane.y, size.y - pane.y ) );
// frame, with the shade it throws on the pane
float rail = door ? 0.085 : 0.045;
float bars = min( inner - rail, door ? pane.y - 0.24 : 9.0 );
if ( door && size.y > 2.7 ) bars = min( bars, abs( pane.y - 2.25 ) - 0.035 );
float open = clamp( bars / px + 0.5, 0.0, 1.0 ), mine = floor( fract( vShop.z * 97.31 ) * 2000.0 ) + 1.0;
vec3 room = vec3( 0.0 );
bool follow = open > 0.0;
if ( making ) follow = bars > - 3.0 * px;
else if ( follow && uSeenAs.x == 2.0 ) {
  vec4 seen = sSeen( mine );
  room = seen.rgb;
  follow = seen.w < 0.5;
}
vec3 captured = vec3(0.);
float share = 0., capturedDistance = 0.;
if ( follow && !isOrthographic && vInterior > 0. && length(vEye) < 22. ) {
  for(int slot=0;slot<iCount;slot++){
    vec4 item=iRoom[slot];
    if(item.x!=vInterior)continue;
    float h=item.w;
    float above=cameraPosition.y-toEye.y*length(vEye)-iFloor[slot];
    // Each window crops the same room. Preserve the physical scale in
    // both directions and anchor vertical cropping at a pedestrian's eye.
    vec2 frame=iProjection[slot];
    if(vShop.y>frame.x+.62)frame*=vShop.y/frame.x;
    vec2 centre=vec2(.5,(1.70-item.z)/h);
    vec2 offset=vec2(vRoom.w+pane.x-.5*vShop.y,above-1.70);
    vec2 pos=clamp(centre+offset/frame,vec2(.0001),vec2(.9999));
    vec2 slope=-vec2(dot(toEye,vec3(vOut.z,0.,-vOut.x)),toEye.y)/vFacing;
    slope*=iSize[slot].xy/frame;
    float lod=clamp(log2(max(.01,px*min(1350./frame.x,840./frame.y))),0.,4.);
    float night=smoothstep(0.,1.45,emissive.r);
    // The spare near layer shows the room behind the real window goods.
    // Negative alpha marks those samples in the shop-figure pass. The
    // ordinary room remains complete while approaching or streaming.
    float displayFade=making&&iNear.x==vInterior&&iNear.w<0.?
      iNear.z*(1.-smoothstep(8.,12.,vFacing*length(vEye))):0.;
    if(displayFade<1.)captured=iWindow(slot,pos,slope,night,lod,vFacing*length(vEye),capturedDistance);
    if(displayFade>0.){
      vec4 goods=texelFetch(uShopFolk,ivec2(gl_FragCoord.xy),0);
      float z=-goods.a;
      vec3 front=goods.rgb;
      if(z<=0.)front=iTraceLayer(int(iNear.y),slot,pos,slope,night,lod,z);
      front=iShelf(front,slot,slot,pos,slope,z,night);
      captured=mix(captured,front,displayFade);
      capturedDistance=mix(capturedDistance,z,displayFade);
    }
    if(vInterior==iSlats){
      vec2 origin=(pos-vec2(.5,0.))*iSize[slot].xy+vec2(0.,item.z);
      float pixel=px*(making?1.4142:1.)*(1.+.723/(vFacing*length(vEye)));
      float light=iMode[slot]==2.?night:iMode[slot];
      captured=iSlatsAt(captured,origin,slope,light,pixel,capturedDistance);
    }
    // Let warm lamps stand out at dusk, with a soft shoulder for highlights.
    captured*=mix(.34,1.08,night);
    vec3 bright=max(vec3(0.),captured-.76);
    captured+=bright/(1.+bright*4.)-bright;
    capturedDistance/=vFacing;
    share=item.y*(1.-smoothstep(14.,22.,length(vEye)));
    break;
  }
}
if ( follow && share<1. ) {
  sSeed = abs(vShop.z);
  sA = sHash( vec2( sSeed * 811.0, 1.5 ) );
  sB = sHash( vec2( sSeed * 677.0, 8.5 ) );
  sRun = vec2( floor( vShop.w / 4096.0 ), mod( vShop.w, 4096.0 ) ) * 0.01;
  // Antiques start with the old views, galleries can draw from every school.
  sFirst = sGoods == 7 ? (sHall == 8 || sBack == 6 ? 24. : 0.) + floor(sSeed * (sHall == 8 || sBack == 6 ? 10. : 64.)) :
           (sHall == 1 || sHall == 2 ? 0. : sHall == 8 ? 16. : 32.) + floor(sSeed * 16.);
  sBench = sGoods == 0 || empty ? - 1.0 : max( 0.0, vShop.x - 0.04 );
  if ( sGoods == 12 || sGoods == 15 || sGoods == 14 ) sBench = min( sBench, 0.3 );
  // figures need room for their heads
  if ( sGoods <= 2 ) sBench = min( sBench, max( 0.1, vShop.x + size.y - 2.0 ) );
  sBox = vec3( vShop.y, max( 2.7, vShop.x + size.y + 0.25 + 0.7 * sB.z ), 4.2 + 4.5 * sB.w );
  // Keep the floor plan reproducible on CPU and GPU, independent of dot-product contraction in sHash.
  if ( sServes || sHall == 9 || sHall >= 11 ) sBox.z = 5.8 + 2.8 * fract( 13. * sSeed );
  if ( sCeil == 2 ) sBox.y = max( sBox.y, 3.5 );
  // hoist per-shop constants out of the 200-step raymarch loop
  sLGrid = max( vec2( 1.0 ), floor( sBox.xz / ( sLamps == 4 ? 3.4 : sLamps == 3 ? 2.4 : sLamps == 0 ? 1.45 : 1.9 ) + 0.35 ) );
  // Run the lights down the crowns of the crossing barrels. A flat
  // grid left the spots and some globes embedded in the haunches.
  // One row per bay, with paired spots along the crown.
  if ( sCeil == 2 ) {
    sLGrid = max( vec2( 1.0 ), floor( sBox.xz / 2.9 + 0.5 ) );
    if ( sLamps == 0 ) sLGrid.x *= 2.0;
  }
  sLCell = sBox.xz / sLGrid;
  float drop_ = sLamps == 1 ? 1.05 + 0.35 * sA.w : sLamps == 2 ? 0.75 : sLamps == 4 ? 1.0 : 0.06;
  sLampDropY = max( 2.05, sBox.y - drop_ );
  sWallH = sBox.y - ( sCeil == 2 ? 1.1 : 0.45 );
  if ( sServes ) {
    sCntHalf = min( sBox.x * 0.36, 3.0 );
    sCntX = sBox.x * .5;
    sCntHash = sHash( vec2( sSeed * 517.0, 3.0 ) );
  }
  sHasHall = false;
  if ( sHall > 0 ) {
    sHallLo = vec2( 0.5, 1.15 );
    sHallHi = vec2( sBox.x - 0.5, sServes ? sBox.z - 2.3 : sBox.z - 0.55 );
    vec2 room_ = sHallHi - sHallLo;
    vec2 c_ = sHall == 2 ? vec2( 1.75, 1.75 ) : sHall == 8 ? vec2( 2.7, 2.9 ) : sHall == 6 ? vec2( 1.75, 3.2 ) : sHall == 4 ? vec2( 1.8, 1.5 ) : sHall == 5 || sHall == 7 || sHall == 9 ? vec2( 2.0, 1.8 ) : sHall == 3 ? vec2( 1.6, 1.6 ) : vec2( 1.6, 1.55 );
    if ( sHall == 1 || sHall == 2 || sHall >= 11 ) c_ = vec2( sHall == 11 ? 2.25 : 2., 2. );
    sHallN = floor( room_ / c_ );
    // Even a single-bay frontage can fit a bench or a station against the wall.
    if ( sHall >= 11 && sBox.x >= 2.4 ) sHallN.x = max( 1., sHallN.x );
    if ( sHallN.x > 0.5 && sHallN.y > 0.5 ) { sHallC = room_ / sHallN; sHasHall = true; }
  }
  if ( sGoods > 0 && sBench >= 0.0 ) {
    // A hand-built window can extend beyond the end of its shared room.
    sRun = clamp(sRun, .08, max(.08, sBox.x - .08));
    if (sRun.y - sRun.x < .1) sBench = -1.;
    if (sGoods == 7) {
      if (sRun.y - sRun.x < .6) sBench = -1.;
      sBench = min(sBench, sWallH - 1.56);
    }
    sDispMid = 0.5 * ( sRun.x + sRun.y );
    sDispHalf = 0.5 * ( sRun.y - sRun.x );
    sDispTall = sGoods <= 2 ? 1.85 : sGoods == 15 ? 1.8 : sGoods == 7 ? 1.75 : sGoods == 8 ? 1.4 : sGoods == 3 || sGoods == 12 ? 1.25 : sGoods == 4 ? 1.1 : sGoods == 10 ? 1.0 : 0.8;
    float w0 = sGoods <= 2 ? 1.1 : sGoods == 7 ? max(1.05, sBox.x / 24.) : sGoods == 15 ? 1.4 : sGoods == 11 ? 0.15 : sGoods == 5 ? 0.3 : sGoods == 6 ? ( sDisplay == 15 ? .36 : .29 ) : .46;
    sDispN = max( 1.0, floor( 2.0 * sDispHalf / w0 ) );
    sDispW = max(.001, 2.0 * sDispHalf / sDispN);
    sDispRows = sGoods == 5 || sGoods == 6 || sGoods == 11 ? 3.0 : sGoods == 9 || sGoods == 10 || sGoods == 12 ? 2.0 : 1.0;
    sDispDeep = 0.72 / sDispRows;
  }
  vec3 into = vec3( - dot( toEye, vec3( vOut.z, 0.0, - vOut.x ) ), - toEye.y, vFacing );
  vec3 seenAt = vec3( clamp( vRoom.w + pane.x, 0.03, sBox.x - 0.03 ), max( 0.004, vShop.x + pane.y ), 0.0 );
  // on the map a pane is a few dots: what is seen of the room is spread over it
  float cone_ = isOrthographic ? px * 0.35 : px * vFacing / max( 0.4, length( vEye ) );
  // the lamps are set for the evening; by day the street is far brighter than they are
  float power = isOrthographic ? 0.3 + 0.45 * emissive.r : 0.23 + 0.44 * emissive.r;
  sOut = sRun.y > sRun.x + 0.1 ? vec4( sRun.x, vShop.x, sRun.y, vShop.x + size.y ) : vec4( 0.0, vShop.x, sBox.x, vShop.x + size.y );
  sDay = vec3( 0.0 ); sSun = vec3( 0.0, 1.0, 0.0 ); sSunLight = vec3( 0.0 );
  vec3 at_ = cameraPosition + ( - vEye ) * mat3( viewMatrix );
#if NUM_HEMI_LIGHTS > 0
  sDay = 0.85 * RECIPROCAL_PI * gIndirect( at_, vOut, gOpenSky( at_ + vOut * 1.3 ), hemisphereLights[ 0 ].skyColor, hemisphereLights[ 0 ].groundColor );
#endif
#if NUM_DIR_LIGHTS > 0
  vec3 sunAt = directionalLights[ 0 ].direction * mat3( viewMatrix );
  sSun = vec3( dot( sunAt, vec3( vOut.z, 0.0, - vOut.x ) ), sunAt.y, - dot( sunAt, vOut ) );
  sSunLight = gRoomSun * gCloud( at_.xz ) * 0.8 * RECIPROCAL_PI;
#endif
  room = sSee( seenAt, normalize( into ), isOrthographic ? max( cone_, 0.004 ) : cone_, isOrthographic ? 0.0 : length( vEye ), power );
}
if (share>0.) { room=mix(room,captured,share); sWhere=mix(sWhere,capturedDistance,share); }
if ( making ) { gl_FragColor = vec4( room, follow ? sMark( mine, sWhere ) : 0.0 ); return; }
#ifdef G_PANES
// Negative seed marks a case with its own separate indoor glass.
if ( vInterior>0. && vShop.z>=0. && iCount>0 && !isOrthographic ) {
  // One fixed normal per sheet, including the glass above a door.
  float transom = door && size.y > 2.7 ? step(2.25, pane.y) : 0.;
  vec2 sheet = floor(vec2(vRoom.w, vShop.x) * 100. + .5);
  vec2 tilt = (sHash(sheet + vec2(floor(vShop.z * 8192.), transom)).xy - .5) * .009;
  vec3 across = vec3(vOut.z, 0., -vOut.x);
  gPaneTo = normalize(mat3(viewMatrix)*(vOut + tilt.x * across + vec3(0., tilt.y, 0.)));
  float brightGlass=smoothstep(.015,.28,dot(room,vec3(.213,.715,.072)));
  gPaneShine=mix(.044,.037,smoothstep(.0,1.45,emissive.r))*(1.-.62*brightGlass*min(1.,gLampOn));
  gPaneBlur=.026;
  gPane = open;
}
#endif
vec3 frameCol = vColor * ( inner < 0.012 ? 0.7 : 1.0 );
vec2 frameAt = vec2(vRoom.w, vShop.x) + pane;
vec4 enamel = textureLod(gGrain, frameAt * .71, max(0., log2(max(px, .0001) * 182.)));
frameCol *= .92 + .16 * enamel.r - .13 * (1. - smoothstep(.0, .35, frameAt.y)) * enamel.g;
if ( door ) {
  vec2 grip = abs( pane - vec2( size.x - 0.15, 1.1 ) );
  float bar = clamp( ( 0.014 - grip.x ) / px + 0.5, 0.0, 1.0 ) * clamp( ( 0.26 - grip.y ) / px + 0.5, 0.0, 1.0 );
  frameCol = mix( frameCol, vec3( 0.42, 0.32, 0.17 ), bar * open );
  open *= 1.0 - bar;
}
diffuseColor.rgb = mix( frameCol, vec3( 0.015, 0.018, 0.02 ) + ( isOrthographic ? room * 0.25 : vec3( 0.0 ) ), open );
vec3 lit = room * open;
`;

/** Window panes: behind each lies a furnished room, computed in the shader. The vertex colour is that of the frame. */
export const roomMaterial = (): THREE.MeshStandardMaterial => furnished(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0 }));
/** Puts the shop behind the pane. */
export function furnished(mat: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  // Glass and painted frames do not need the two masonry scan arrays.
  // Keep the room grain and the building deformation shared with the wall.
  mat.defines = { ...mat.defines, G_PANES: '', G_CLEAN: '' };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, art, shopFolk, roomView, interiorUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 aRoom, aShop;
flat varying float vInterior;
flat varying vec4 vRoom, vShop;
flat varying vec3 vOut;
varying vec2 vPane;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vRoom = aRoom;
vShop = aShop;
vInterior = max( 0., floor( -aShop.y / 64. ) );
if ( vInterior > 0. ) vShop.y = -aShop.y - vInterior * 64.;
vPane = uv * aRoom.xy;
vOut = normalize( vec3( normal.x, 0.0, normal.z ) );`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>', `#include <shadowmap_pars_fragment>\n${SEEN}${INTERIOR}${ROOM}`)
      .replace('#include <color_fragment>', PANE)
      // In the gallery a separate sheet reflects the opposite case.
      // The shop behind it receives shelf light and no street reflection.
      // Match the tea display by day and retain the existing evening bake.
      .replace('#include <opaque_fragment>', `
if (vShop.z < 0. && vInterior > 0.) {
  float indoor = (1. - smoothstep(0., 1.45, emissive.r)) * open;
  outgoingLight = mix(outgoingLight, lit * .16, indoor);
  gSunPart *= 1. - indoor;
}
#include <opaque_fragment>`)
      // Distinguish captured display pixels from the painted frame without
      // a further attachment. See pixel() in the camera pass.
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
if ( vInterior > 0. && open > 0.5 ) gNormalOut.rgb = ( gNormalOut.rgb - 0.5 ) * 0.85 + 0.5;`)
      // the glass is clean and mirrors the street and the sky, the frame is painted
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( 0.26, isOrthographic ? 0.3 : 0.06, open );')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = lit;');
  };
  roomy(mat);
  note(mat, 'rooms');
  mat.customProgramCacheKey = () => 'shop-room';
  return mat;
}

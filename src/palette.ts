import * as THREE from 'three';
import type { BuildingRecord, FacadeRecord } from './types';

export type BuildingArchetype =
  | 'gruenderzeit'
  | 'palais'
  | 'biedermeier'
  | 'jugendstil'
  | 'modern'
  | 'historic_stone';

// plaster and stone for walls that no photo shows
const NEUTRAL_WALLS = ['#e9e4d8', '#e4dccb', '#dedbd3', '#ece6d9', '#e2ddd2', '#d9d5cc', '#e7dfcf'];

// Rich Viennese rooftop palette
const VIENNA_ROOF_PALETTE = [
  '#c4563d', // sunlit Viennese terracotta
  '#b14a35', // deep clay tile
  '#cf6649', // bright orange-red roof tile
  '#676f78', // Viennese slate
  '#846f5f', // weathered bronze-brown
];

const NAMED_COLORS: Record<string, string> = {
  white: '#f4eee2',
  beige: '#eadbc0',
  cream: '#f4ead4',
  yellow: '#f0d48a',
  ochre: '#e6c382',
  gold: '#e8c166',
  orange: '#df8b5c',
  red: '#bf523e',
  maroon: '#944439',
  brown: '#a17a5d',
  grey: '#cac4ba',
  gray: '#cac4ba',
  lightgrey: '#dfd9cf',
  lightgray: '#dfd9cf',
  darkgrey: '#74787e',
  darkgray: '#74787e',
  black: '#4f545c',
  green: '#57a38c',
  turquoise: '#5aa896',
  blue: '#7292a8',
  pink: '#ebc2b4',
  sand: '#e8d6b8',
};

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function parseOsmColor(raw: string): THREE.Color | null {
  if (!raw) return null;
  const s = raw.trim().toLowerCase().replace(/[\s_-]+/g, '');
  if (NAMED_COLORS[s]) return new THREE.Color(NAMED_COLORS[s]);
  if (/^#[0-9a-f]{3}$|^#[0-9a-f]{6}$/.test(s)) {
    const c = new THREE.Color(s);
    const hsl = { h: 0, s: 0, l: 0 };
    c.getHSL(hsl);
    hsl.s = Math.min(hsl.s, 0.46);
    hsl.l = Math.max(0.28, Math.min(0.9, hsl.l));
    c.setHSL(hsl.h, hsl.s, hsl.l);
    return c;
  }
  return null;
}

export function isMonumentalBuilding(b: BuildingRecord): boolean {
  const n = (b.name || '').toLowerCase();
  return (
    n.includes('stephansdom') ||
    n.includes('staatsoper') ||
    n.includes('hofburg') ||
    n.includes('neue burg') ||
    n.includes('michaeler') ||
    n.includes('leopoldin') ||
    n.includes('reichskanzlei') ||
    n.includes('peterskirche') ||
    n.includes('albertina') ||
    n.includes('kirche') ||
    n.includes('kapelle') ||
    n.includes('kloster') ||
    b.btype === 'church' ||
    b.btype === 'cathedral' ||
    b.btype === 'chapel' ||
    b.btype === 'monastery' ||
    b.btype === 'religious'
  );
}

const ALTSTADT_LANES = [
  'blutgasse',
  'ballgasse',
  'bäckerstraße',
  'domgasse',
  'grünangergasse',
  'kumpfgasse',
  'singerstraße',
  'schönlaterngasse',
  'sonnenfelsgasse',
  'strobelgasse',
  'haarhof',
  'naglergasse',
  'bräunerstraße',
  'dorotheergasse',
  'spiegelgasse',
  'plankengasse',
  'habsburgergasse',
  'goldschmiedgasse',
  'bauernmarkt',
  'graben',
  'wollzeile',
  'weihburggasse',
  'himmelpfortgasse',
  'johannesgasse',
  'annagasse',
  'krugerstraße',
  'rauhensteingasse',
  'köllnerhofgasse',
  'fleischmarkt',
];

const RING_AVENUES = [
  'opernring',
  'kärntner ring',
  'schubertring',
  'burgring',
  'parkring',
  'stubenring',
  'herrengasse',
  'kärntner straße',
  'seilerstätte',
];

function approxFootprintArea(b: BuildingRecord): number {
  const r = b.outer;
  if (!r || r.length < 3) return 0;
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, z1] = r[i];
    const [x2, z2] = r[(i + 1) % r.length];
    a += x1 * z2 - x2 * z1;
  }
  return Math.abs(a) * 0.5;
}

/**
 * Classifies every Innere Stadt building into one of 6 authentic Viennese architectural archetypes:
 *  0: gruenderzeit   — Grand Ringstraße & major avenue blocks with Piano Nobile pediments
 *  1: palais         — Imperial Baroque Palais & noble Höfe with pilasters & carriage portals
 *  2: biedermeier    — Historic Altstadt townhouses with plain plaster fronts
 *  3: jugendstil     — 1900s Viennese Secessionist facades with geometric friezes
 *  4: modern         — Post-war / contemporary flat fronts
 *  5: historic_stone — Ecclesiastical, monastic, and carved ashlar stone monuments
 */
export function classifyBuildingArchetype(b: BuildingRecord): BuildingArchetype {
  const lname = (b.name || '').toLowerCase();
  const laddr = (b.address || '').toLowerCase();

  // Archetype 5: Historic Stone / Ecclesiastical
  if (
    isMonumentalBuilding(b) ||
    /stift|ordenshaus|basilika|sakristei/i.test(lname) ||
    ((b.wallMat === 'stone' || b.wallMat === 'sandstone') &&
      (b.btype === 'museum' || b.btype === 'castle' || b.btype === 'government'))
  ) {
    return 'historic_stone';
  }

  // Archetype 4: Modern / Post-War Infill
  const isCommercialType =
    b.btype === 'office' ||
    b.btype === 'retail' ||
    b.btype === 'hotel' ||
    b.btype === 'service' ||
    b.btype === 'transportation' ||
    b.btype === 'elevator' ||
    b.btype === 'roof' ||
    b.btype === 'bridge';

  const isExplicitModernName =
    lname.includes('haas-haus') ||
    lname.includes('steffl') ||
    lname.includes('soravia') ||
    lname.includes('galerien') ||
    lname.includes('kaufhaus') ||
    lname.includes('bank austria') ||
    lname.includes('erste bank');

  if (
    isExplicitModernName ||
    b.wallMat === 'glass' ||
    b.wallMat === 'concrete' ||
    b.wallMat === 'metal' ||
    (b.roofShape === 'flat' && isCommercialType) ||
    (b.roofShape === 'flat' && !b.isPart && b.h >= 12 && !lname.includes('palais') && !lname.includes('hof'))
  ) {
    return 'modern';
  }

  // Archetype 1: Imperial Baroque Palais & Historic Höfe
  const isPalaisOrHof =
    lname.includes('palais') ||
    lname.includes('winterpalais') ||
    lname.includes('erzbischöf') ||
    lname.includes('domherrenhof') ||
    lname.includes('zwettlhof') ||
    lname.includes('trattnerhof') ||
    lname.includes('kaiserhaus') ||
    lname.includes('ministerium') ||
    lname.includes('kanzlei') ||
    lname.includes('akademie') ||
    lname.includes('schönbrunnerhaus') ||
    /(?:^|\s|-)[a-zäöüß]+hof$/i.test(lname) ||
    b.btype === 'castle' ||
    b.btype === 'government' ||
    b.btype === 'museum' ||
    b.btype === 'university';

  if (isPalaisOrHof) {
    return 'palais';
  }

  // Archetype 3: 1900s Viennese Jugendstil / Secessionist
  const isJugendstilName =
    lname.includes('secession') ||
    lname.includes('anker') ||
    lname.includes('kameel') ||
    lname.includes('bazar') ||
    lname.includes('cafe') ||
    lname.includes('café') ||
    lname.includes('kaffee') ||
    lname.includes('engel') ||
    lname.includes('sparkasse') ||
    lname.includes('zacherl');

  if (isJugendstilName) {
    return 'jugendstil';
  }

  // Archetype 0 vs 2: Grand Gründerzeit (Ringstraße & Major Avenues) vs Altstadt / Biedermeier Townhouse
  const onRingOrGrandAvenue = RING_AVENUES.some((st) => laddr.includes(st));
  if (onRingOrGrandAvenue && b.h >= 22) {
    return 'gruenderzeit';
  }

  const onAltstadtLane = ALTSTADT_LANES.some((st) => laddr.includes(st));
  const area = approxFootprintArea(b);

  if (
    onAltstadtLane ||
    (!b.isPart && b.h < 25.5) ||
    (area > 0 && area < 340 && b.h < 29)
  ) {
    return 'biedermeier';
  }

  return 'gruenderzeit';
}

/** Lab lightness, a and b of a colour in linear light */
function lab({ r, g, b }: THREE.Color): [number, number, number] {
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const [x, y, z] = [f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), f(0.2126 * r + 0.7152 * g + 0.0722 * b), f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089)];
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
/** Lab chroma: 0 grey, 10 cream, 40 the yellow of Schönbrunn */
const chroma = (c: THREE.Color): number => Math.hypot(...(lab(c).slice(1) as [number, number]));
/** the same colour, no brighter, with `k` times its strength */
function weaker(c: THREE.Color, k: number): string {
  const y = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  return `#${new THREE.Color(y + (c.r - y) * k, y + (c.g - y) * k, y + (c.b - y) * k).getHexString()}`;
}
/**
 * Paint of the fronts drawn after photographs: creams were read off walls in the sun. On 78 pairs of a photograph and the same place here
 * whites and the clear yellows (from chroma 23 on) were right, the creams between them half as strong again as they should be.
 */
export function frontPaint(noted: string): string {
  const c = new THREE.Color(noted), [light, a, b] = lab(c), was = Math.hypot(a, b);
  if (was <= 4 || was >= 23 || light < 60 || b < 0 || Math.abs(a) > 0.55 * b) return noted;
  return weaker(c, (was < 16 ? 4 + 0.6 * (was - 4) : 11.2 + 1.686 * (was - 16)) / was);
}
/**
 * The colours of walls were noted too yellow, as the sun shows them. Measured against photographs of nineteen of the same walls: whites are right,
 * creams have nearly twice the colour they should, clear yellows half as much again.
 */
export function paintOf(noted: string): string {
  const c = new THREE.Color(noted), was = chroma(c);
  if (was <= 5) return noted;
  return weaker(c, (was < 20 ? 5 + 0.42 * (was - 5) : 11.3 + 0.83 * (was - 20)) / was);
}
/** the notes of public/data/facades.json with paint as it is */
export function painted(notes: Record<string, FacadeRecord>): Record<string, FacadeRecord> {
  for (const f of Object.values(notes)) {
    for (const k of ['wall', 'base', 'trim'] as const) if (f[k]) f[k] = paintOf(f[k]);
    for (const o of f.features ?? []) if (o.type === 'bay' && o.wall) o.wall = paintOf(o.wall);
  }
  return notes;
}

export function resolveWallColor(b: BuildingRecord): THREE.Color {
  const lname = (b.name || '').toLowerCase();
  if (lname.includes('stephansdom')) return new THREE.Color('#d6cab2');
  if (lname.includes('staatsoper')) return new THREE.Color('#e8d9bf');
  if (lname.includes('peterskirche')) return new THREE.Color('#f4e9d3');
  if (lname.includes('palmenhaus')) return new THREE.Color('#b8dce0');
  if (
    lname.includes('hofburg') ||
    lname.includes('neue burg') ||
    lname.includes('leopoldin') ||
    lname.includes('michaeler')
  ) {
    return new THREE.Color('#ece0c8');
  }

  const parsed = parseOsmColor(b.wallColor);
  if (parsed) return parsed;

  if (b.wallMat === 'glass') return new THREE.Color('#b8d2da');
  if (b.wallMat === 'stone' || b.wallMat === 'sandstone') return new THREE.Color('#e2d6c0');

  return new THREE.Color(NEUTRAL_WALLS[hashString(b.name || b.address || b.id) % NEUTRAL_WALLS.length]);
}

/** `photographed` is the sunlit colour measured in the orthophoto (scripts/build_roofs.py) */
export function resolveRoofColor(b: BuildingRecord, archetype?: BuildingArchetype, photographed?: string): THREE.Color {
  const lname = (b.name || '').toLowerCase();
  if (b.roofMat === 'copper' || b.roofShape === 'dome' || b.roofShape === 'onion') {
    if (lname.includes('stephansdom') && b.roofShape === 'pyramidal') {
      return new THREE.Color('#cabda2');
    }
    return new THREE.Color('#53a38c'); // rich patinated verdigris copper
  }
  if (lname.includes('stephansdom')) {
    if (
      b.roofShape === 'pyramidal' ||
      b.roofShape === 'flat' ||
      b.roofColor.toLowerCase() === '#b3a480' ||
      b.h > 64
    ) {
      return new THREE.Color('#cfc2a8');
    }
    return new THREE.Color('#3a7054');
  }
  if (lname.includes('staatsoper')) return new THREE.Color('#579988');
  if (lname.includes('palmenhaus')) return new THREE.Color('#7dbac4');

  const parsed = parseOsmColor(b.roofColor);
  if (parsed) return parsed;

  const measured = photographed ?? b.orthoRoofColor;
  if (measured) return new THREE.Color(measured);

  const arch = archetype ?? classifyBuildingArchetype(b);
  if (arch === 'modern' && b.roofShape === 'flat') {
    return new THREE.Color('#b6b0a6'); // clean gravel/membrane modern roof
  }
  if (b.roofMat === 'slate' || b.roofMat === 'metal' || b.roofShape === 'flat') {
    return new THREE.Color(b.roofShape === 'flat' ? '#bfb5a4' : '#656e78');
  }
  if (b.roofShape === 'mansard') return new THREE.Color('#5d6671');

  const idx = hashString((b.name || b.id) + '_roof') % VIENNA_ROOF_PALETTE.length;
  return new THREE.Color(VIENNA_ROOF_PALETTE[idx]);
}

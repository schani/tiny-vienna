import * as THREE from 'three';
import type { BuildingRecord, Pt2 } from '../types';
import type { BuildingArchetype } from '../palette';
import { braeunerArches, grabenArches, habsburgArches } from './heroes/grabenhof';
import { haasBays } from './heroes/haasHaus';
import { mergeStatic } from './mergeStatic';
import { buildShopfronts, type ShopData, type ShopPoi, type StreetEdgeJob } from './shopfronts';
import type { Partial2 } from './shopStyles';

/** How a hero's own ground floor takes its businesses, per OSM building id. */
interface HeroFront {
  overlay: 'full' | 'signs';
  gfTop: number;
  shopTop?: number;
  signY?: number;
  signH?: number;
  glassY?: [number, number];
  bayW?: number;
  /** metres the hero's ground-floor wall stands in front of (+) or behind (−) the OSM outline */
  offset?: number;
  archetype?: BuildingArchetype;
  wall?: string;
  /** OSM businesses not visible in the photos */
  drop?: string[];
  /** businesses legible in the photos but missing from OSM: [original edge, t along it, name, category] */
  extra?: Array<[number, number, string, string]>;
  style?: Partial2;
  arched?: boolean;
  rustic?: boolean;
  blinds?: StreetEdgeJob['blinds'];
  /** edges dressed even where no business is known (original OSM edge index) */
  dress?: number[];
  /** stretches of the edge (t from ring[e]) taken by the hero's own portal */
  blockedT?: Array<[number, number]>;
  /** per-edge overrides (original OSM edge index) */
  edges?: Record<number, Partial<HeroFront>>;
  /** hero faces that are not OSM edges: A→B with the outward normal (dz, −dx); businesses at t from A */
  custom?: Array<Partial<HeroFront> & { a: Pt2; b: Pt2; street: string; pois: Array<[number, string, string]> }>;
}

const BLACK_FASCIA: Partial2 = { fasciaCol: '#161616', letterCol: '#f4f4f4', awningCol: undefined, noBlade: true };

const SACHER: HeroFront = {
  // heroes/sacher/shop-1…4, 7, 10, 12 (2026): dark wood-and-glass fronts under wine-red awnings
  overlay: 'full',
  gfTop: 6.1,
  wall: '#ebe7dc',
  style: { frame: 'wood', frameCol: '#2a1c14', letterCol: '#d9b45a', noBlade: true },
  drop: ['Rote Bar', 'Blaue Bar', 'Grüne Bar', 'Hotel Sacher'],
};

// heroes/grabenhof/shop-1…3: white names in the dark arch heads
const ARCH_TRADES: Record<string, string> = { 'BIJOU BRIGITTE': 'jewelry', WELLENDORFF: 'jewelry', 'GIRLS DREAMS': 'jewelry', RAUCH: 'art', STARBUCKS: 'cafe' };
const archNames = (arches: Array<[Pt2, Pt2]>, street: string, names: string[]) =>
  names.map((name, i) => ({ a: arches[i][1], b: arches[i][0], street, pois: [[0.5, name, ARCH_TRADES[name] ?? 'fashion']] as Array<[number, string, string]> }));
/** over the hero's own windows and pilasters */
const SACHER_SIGNS: Partial<HeroFront> = { overlay: 'signs', signY: 5.6, signH: 0.55, offset: 0.2 };

const GRABENHOF: HeroFront = {
  overlay: 'signs',
  gfTop: 6,
  signY: 3.86,
  signH: 0.56,
  glassY: [0.14, 3.3],
  offset: -0.18,
  style: { fasciaCol: undefined, letterCol: '#f4f4f4', awningCol: undefined, bannerCol: undefined, noBlade: true },
};

const KAERNTNERHOF: HeroFront = { overlay: 'signs', gfTop: 5.8, signY: 5.45, signH: 0.5, drop: ['', 'Juwelier Wagner'], style: { fasciaCol: undefined, letterCol: '#ece6d2', bannerCol: undefined, noBlade: true } };

/** Point 0.4 m past b on the line from a: a lone Haas-Haus bay is too narrow for the shop grid. */
const beyond = (a: Pt2, b: Pt2): Pt2 => {
  const k = 0.4 / Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [b[0] + (b[0] - a[0]) * k, b[1] + (b[1] - a[1]) * k];
};

/** Point on Steffl's Kärntner Straße front, s metres from its north end. */
const stefflFront = (s: number): Pt2 => [119.8 - 0.136 * s, -42.5 + 0.991 * s];

const FRONTS: Record<string, HeroFront> = {
  // heroes/sacher/shop-1, 12: café | winter gardens and entrance of the hotel (heroes/operaNeighbours.ts) | two awnings
  r1541459: {
    ...SACHER,
    drop: [...SACHER.drop!, 'Café Sacher Wien'],
    extra: [
      [9, 0.18, 'Sacher', 'restaurant'],
      [8, 0.5, 'Sacher', 'restaurant'],
    ],
    edges: { 9: { blockedT: [[0.36, 1]] } },
  },
  w185709754: {
    ...SACHER,
    extra: [[8, 0.5, 'Café Sacher Wien', 'cafe']],
    edges: { 13: SACHER_SIGNS, 14: SACHER_SIGNS },
  },
  // reference photo of the Albertinaplatz front: Café Mozart takes the northern half
  w185709753: { ...SACHER, extra: [[3, 0.5, 'Cafe Mozart', 'cafe']], edges: { 1: SACHER_SIGNS } },
  // heroes/bristol/shop-1…4: continuous black fascia band with gold letters over the hero's glazing
  w35336495: { overlay: 'signs', gfTop: 7.2, signY: 3.94, signH: 0.68, style: { ...BLACK_FASCIA, letterCol: '#d9b45a' } },
  // heroes/todesco/shop-1…5: rusticated base with round-arched bays
  r156554: {
    overlay: 'full',
    gfTop: 5.7,
    shopTop: 3.3,
    wall: '#dedbd2',
    arched: true,
    rustic: true,
    style: { frame: 'stone', frameCol: '#ddd8cb', noBlade: true },
    drop: ['Anker'],
    extra: [[0, 0.5, 'Anker', 'cafe']],
    dress: [0, 10, 11, 12],
  },
  // heroes/albertina/shop-6: black box entrance of the Filmmuseum in the rusticated wall
  w293340844: { overlay: 'signs', gfTop: 8, signY: 3.4, signH: 1, bayW: 2.6, offset: 1.08, archetype: 'historic_stone', drop: ['filmbar'] },
  // heroes/albertina/shop-8: rust-brown Augustinerkeller plate
  w1039289518: { overlay: 'signs', gfTop: 4.2, signY: 3.1, signH: 0.62 },
  // heroes/haas-haus/shop-4, front-haas-49: ZARA in black on the grey fascias between the piers, DO&CO over the entrance
  w110548902: {
    overlay: 'signs',
    gfTop: 5.8,
    signY: 4.5,
    signH: 0.58,
    bayW: 9,
    archetype: 'modern',
    style: { fasciaCol: undefined, letterCol: '#17181a', awningCol: undefined, bannerCol: undefined, noBlade: true },
    drop: ['Onyx Bar', 'DO&CO am Stephansplatz', 'DO&CO Hotel', 'Zara'],
    custom: [
      ...haasBays.map(([l, r]) => ({ a: beyond(l, r), b: beyond(r, l), street: 'Stock-im-Eisen-Platz', pois: [[0.5, 'Zara', 'fashion']] as Array<[number, string, string]>, offset: 0.46 })),
      { a: [129.43, -249.15], b: [126.18, -246.99], street: 'Stephansplatz', pois: [[0.5, 'DO&CO', 'hotel']], offset: 1.6, signY: 4.32, style: { fasciaCol: undefined, letterCol: '#17181a', awningCol: undefined, canopy: undefined, noBlade: true } },
    ],
  },
  // heroes/looshaus/shop-1…3: gold SCHULLIN on the portico lintel; white awnings on Herrengasse
  w107222887: {
    overlay: 'signs',
    gfTop: 8.6,
    signY: 4.62,
    signH: 0.42,
    style: { awningCol: '#efece4', awningText: false, letterCol: '#c9a24a', noBlade: true },
    drop: ['Schullin Uhren "Im Looshaus"', 'Hamtil & Söhne'],
    custom: [
      // shop-3: no awning over the window in the marble by the corner
      { a: [-252.8, -246.64], b: [-254.16, -250.83], street: 'Herrengasse', pois: [[0.5, 'Hamtil & Söhne', 'gift']], signY: 4.3, signH: 0.4, offset: 0.08, style: { fasciaCol: '#1c1a17', letterCol: '#d6b45c', awningCol: undefined, noBlade: true } },
      {
        a: [-235.72, -242.93],
        b: [-252.69, -246.3],
        street: 'Michaelerplatz',
        pois: [[0.5, 'Schullin Uhren "Im Looshaus"', 'jewelry']],
        offset: 0.3,
        bayW: 17,
        signY: 6.25,
        signH: 0.3,
        style: { fasciaCol: undefined, letterCol: '#d6b45c', awningCol: undefined, noBlade: true },
        // shop-1 (2025): dark green blinds between the columns
        blinds: [
          { s0: -4.86, s1: -2.27, y0: 3.7, y1: 6.05, o: -0.55, col: '#0f5a4a', text: 'Schullin' },
          { s0: -1.33, s1: 1.33, y0: 3.7, y1: 6.05, o: -0.55, col: '#0f5a4a' },
          { s0: 2.27, s1: 4.86, y0: 3.7, y1: 6.05, o: -0.55, col: '#0f5a4a', text: 'Rolex' },
        ],
      },
    ],
  },
  // heroes/hochhaus-herrengasse/shop-1…3: continuous black fascia band over the glazed ground floor
  w1030675366: { overlay: 'signs', gfTop: 7.4, signY: 4.61, signH: 0.62, offset: 0.09, archetype: 'modern', style: { ...BLACK_FASCIA, fasciaCol: undefined, bannerCol: undefined, litSign: true } },
  // heroes/equitable/shop-1…3: navy fascia band, white serif letters: BUCHERER | PILSTL | portal | OMEGA | OMEGA
  w110548909: {
    overlay: 'signs',
    gfTop: 7.4,
    signY: 7.95,
    signH: 0.52,
    offset: 0.17,
    style: { ...BLACK_FASCIA, fasciaCol: undefined, bannerCol: undefined },
    extra: [[14, 0.5, 'Bucherer', 'jewelry']],
    custom: [{ a: [104.98, -207.7], b: [118.7, -204.59], street: 'Stock-im-Eisen-Platz', pois: [[0.84, 'Pilstl', 'jewelry'], [0.16, 'Omega', 'jewelry']], blockedT: [[0.32, 0.68]] }],
  },
  r1541467: { ...KAERNTNERHOF, edges: { 14: { blockedT: [[0.68, 1]] } } },
  w185696195: {
    ...KAERNTNERHOF,
    // heroes/kaerntnerhof/shop-4, 5: navy WAGNER on the cream stone
    custom: [
      { a: [40.86, 170.65], b: [34.56, 190.2], street: 'Kärntner Straße', pois: [[0.5, 'WAGNER', 'jewelry']], offset: 0.06, bayW: 21, signY: 4.95, signH: 0.95, style: { fasciaCol: undefined, letterCol: '#242a45', awningCol: undefined, noBlade: true } },
      // heroes/kaerntnerhof/shop-3: name board on the front edge of the hotel canopy
      { a: [16.58, 156.72], b: [26.76, 159.89], street: 'Führichgasse', pois: [[0.5, 'HOTEL ASTORIA', 'hotel']], offset: 2.2, bayW: 11, signY: 5.02, signH: 0.76, style: { fasciaCol: '#ece6d2', letterCol: '#2a2a2a', awningCol: undefined, noBlade: true } },
    ],
  },
  r2480162: {
    ...GRABENHOF,
    drop: ['Rauch', 'Wellendorff', 'Bijou Brigitte', 'Max Mara', 'Starbucks', 'Girls Dreams'],
    custom: [
      ...archNames(grabenArches, 'Graben', ['MAXMARA', 'MAXMARA', 'BIJOU BRIGITTE', 'BIJOU BRIGITTE', 'WELLENDORFF', 'RAUCH', 'LONGCHAMP', 'LONGCHAMP', 'LONGCHAMP', 'MONTBLANC']),
      ...archNames(braeunerArches, 'Bräunerstraße', ['GIRLS DREAMS', 'STARBUCKS']),
    ],
  },
  r2480159: {
    ...GRABENHOF,
    drop: ['Wolfensson', 'Mont Blanc', 'Longchamp'],
    custom: archNames(habsburgArches, 'Habsburgergasse', ['MONTBLANC', 'WOLFENSSON']),
  },
  // heroes/steffl/shop-1, shops/shop-16: white brand lightboxes in a row over the entrance on Kärntner Straße
  w170277876: {
    overlay: 'signs',
    gfTop: 6.8,
    drop: ['Steffl', 'Sky Cafe, Restaurant, Bar'],
    custom: (
      [['Versace', 1.6], ['Armani', 3.4], ['Marc Jacobs', 9.6], ['Valentino', 12.0], ['Jimmy Choo', 13.8]] as Array<[string, number]>
    ).map(([name, s]) => ({ a: stefflFront(s + 2.4), b: stefflFront(s), street: 'Kärntner Straße', pois: [[0.5, name, 'fashion']] })),
  },
};

function signedArea(r: Pt2[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, z1] = r[i];
    const [x2, z2] = r[(i + 1) % r.length];
    a += x1 * z2 - x2 * z1;
  }
  return a;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function buildHeroShopfronts(
  buildings: BuildingRecord[],
  shops: ShopData,
  isHero: (b: BuildingRecord) => boolean,
  emissives: THREE.MeshStandardMaterial[]
): THREE.Group {
  const index = new Map<string, number>();
  buildings.forEach((b, i) => {
    if (isHero(b)) index.set(b.id, i);
  });
  const poisBy = new Map<string, ShopPoi[]>();
  for (const p of shops.pois) {
    if (!index.has(p.b)) continue;
    if (!poisBy.has(p.b)) poisBy.set(p.b, []);
    poisBy.get(p.b)!.push(p);
  }
  const synthetic = (b: string, e: number, t: number, name: string, cat: string): ShopPoi => ({
    b, e, t, cat, kind: cat, name, brand: '', street: '', hn: '', osm: `hero:${name}`,
  });
  for (const [id, f] of Object.entries(FRONTS)) {
    if (!index.has(id) || !f.extra) continue;
    if (!poisBy.has(id)) poisBy.set(id, []);
    for (const [e, t, name, cat] of f.extra) poisBy.get(id)!.push(synthetic(id, e, t, name, cat));
  }

  const jobs: StreetEdgeJob[] = [];
  const push = (bIdx: number, id: string, e: number, f: HeroFront, A: Pt2, B: Pt2, street: string, kind: string, list: Array<{ poi: ShopPoi; t: number }>) => {
    let [ax, az] = A;
    let [bx, bz] = B;
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 1.5) return;
    const nx = (bz - az) / L;
    const nz = -(bx - ax) / L;
    const off = f.offset ?? 0;
    ax += nx * off;
    az += nz * off;
    bx += nx * off;
    bz += nz * off;
    jobs.push({
      bIdx,
      ax,
      az,
      bx,
      bz,
      street,
      roadKind: kind,
      archetype: f.archetype ?? 'palais',
      gfTop: f.gfTop,
      hash: hash(id) + e * 31,
      pois: list.map(({ poi, t }) => ({ poi, s: t * L })),
      portalS: null,
      houseNumber: '',
      wallCol: new THREE.Color(f.wall ?? '#e6ddcb'),
      arched: !!f.arched,
      rustic: f.rustic,
      blinds: f.blinds,
      overlay: f.overlay,
      shopTop: f.shopTop,
      signY: f.signY,
      signH: f.signH,
      glassY: f.glassY,
      bayW: f.bayW,
      style: f.style,
      blocked: f.blockedT?.map(([t0, t1]) => [t0 * L, t1 * L] as [number, number]),
    });
  };
  for (const [id, f] of Object.entries(FRONTS)) if (index.has(id) && (f.dress || f.custom) && !poisBy.has(id)) poisBy.set(id, []);
  for (const [id, pois] of poisBy) {
    const base = FRONTS[id];
    if (!base) continue;
    const bIdx = index.get(id)!;
    const b = buildings[bIdx];
    const ring = b.outer;
    const n = ring.length;
    const ccw = signedArea(ring) < 0;
    const streets = new Map((shops.facades[id] ?? []).map(([e, street, kind]) => [e, [street, kind]] as const));
    const byEdge = new Map<number, ShopPoi[]>();
    for (const p of pois) {
      if (base.drop?.includes(p.name) && !p.osm.startsWith('hero:')) continue;
      if (!byEdge.has(p.e)) byEdge.set(p.e, []);
      byEdge.get(p.e)!.push(p);
    }
    for (const e of base.dress ?? []) if (!byEdge.has(e)) byEdge.set(e, []);
    for (const [e, list] of byEdge) {
      const f = { ...base, ...(base.edges?.[e] ?? {}) };
      const A = ring[ccw ? (e + 1) % n : e];
      const B = ring[ccw ? e : (e + 1) % n];
      const [street, kind] = streets.get(e) ?? ['', ''];
      const tt = (t: number) => (ccw ? 1 - t : t);
      push(bIdx, id, e, { ...f, blockedT: f.blockedT?.map(([t0, t1]) => [tt(t1), tt(t0)] as [number, number]) }, A, B, street, kind, list.map((poi) => ({ poi, t: tt(poi.t) })));
    }
    (base.custom ?? []).forEach((c, k) => {
      const list = c.pois.map(([t, name, cat]) => ({ poi: synthetic(id, -1 - k, t, name, cat), t }));
      push(bIdx, id, 1000 + k, { ...base, ...c }, c.a, c.b, c.street, '', list);
    });
  }

  const { group } = buildShopfronts(jobs, emissives, 'hero-shopfronts');
  mergeStatic(group);
  group.traverse((o) => {
    o.updateMatrix();
    o.matrixAutoUpdate = false;
  });
  return group;
}

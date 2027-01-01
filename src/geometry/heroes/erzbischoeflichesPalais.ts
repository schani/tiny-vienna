import interiors from '../interiors.json';
import type { BuildingRecord, Pt2 } from '../../types';
import { Part, type V3, type Win } from './iconicKit';
import { foliage } from './edgeKit';
import { along, bands, court, dormer, meets, onEdge, passage, plainRows, roof, roofAt, shell, signs, volute } from './palaceKit';
import { ERZBISCHOF } from './palaceRoofs';

/**
 * Erzbischöfliches Palais, Stephansplatz 7 / Rotenturmstraße 2 / Wollzeile 2 (Giovanni Coccapani 1641, top storey 19th century).
 * Stephansplatz fronts from Commons "Wien Erzbischöfliches Palais" and reference/streets/stephansplatz/furn-4, furn-7;
 * portal from "ERZBISCHOFLICHES PALAIS-VIENNA-Dr. Murali Mohan Gurram (4)" and
 * "Wien, Haus Rotenturmstraße 2 (Erzbischöfliches Palais), Portal"; the latter (2024) shows the tall range restored in white;
 * roofs from the city's LOD2.1 model and the 2025 orthophoto.
 */
const WALL = '#d9d0c3';
const BASE = '#e6dfcf';
const TRIM = '#b9ad98';
const CREAM = '#dfd3ae';
const STONE = '#9a8f7e';
const WHITE = '#f3f1ea';
/** the tall range as restored */
const NEW = { wall: '#eae8e2', base: '#efede8', trim: '#d8d5cd', stone: '#cfccc4' };
const DOOR = '#5b2a24';
const COPPER = 'seam#7fa893';
const TILE = 'tile#65503f';
const TILE_NEW = 'tile#a85b41';
const PLASTER = 'plaster#ddd4c5';
const ASHLAR = '#b7ac9a';
const GLASS = '#4a5560';

/** head of a window of the main floor: a shell between two volutes, or a pointed one under scrolls */
function scallop(p: Part, x: number, y: number, open: boolean) {
  p.box(NEW.stone, x - 0.82, x + 0.82, y, y + 0.42, 0, 0.12);
  p.box(NEW.stone, x - 1, x + 1, y + 0.42, y + 0.6, 0, 0.34);
  const b = y + 0.62;
  shell(p, NEW.stone, x, b, 0.02, open ? 0.78 : 0.6);
  for (const s of [-1, 1] as const) {
    if (open) volute(p, NEW.stone, x + s * 0.78, b + 0.2, 0.04, 0.2, s, 0.22, 1.6);
    else {
      volute(p, NEW.stone, x + s * 0.8, b + 0.2, 0.04, 0.22, s, 0.22, 1.6);
      p.limb(NEW.stone, [x + s * 0.72, b + 0.4, 0.14], [x + s * 0.16, b + 1.02, 0.18], 0.08, 0.1, 8);
      volute(p, NEW.stone, x + s * 0.14, b + 1.04, 0.06, 0.15, -s as 1 | -1, 0.2, 1.4);
    }
  }
}

/** carved apron under a sill */
function apron(p: Part, x: number, y: number) {
  p.box(NEW.stone, x - 0.82, x + 0.82, y - 0.24, y, 0, 0.1);
  foliage(p, NEW.stone, x, y - 0.42, 1.25, 0.55, 0.04);
}

const quoins = (p: Part, x: number, y0: number, y1: number, side: 1 | -1) => {
  const n = Math.round((y1 - y0) / 0.56);
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? 0.62 : 0.92;
    p.box(NEW.trim, side > 0 ? x : x - w, side > 0 ? x + w : x, y0 + (i * (y1 - y0)) / n, y0 + ((i + 0.9) * (y1 - y0)) / n, 0, 0.08);
  }
};

const arches = (xs: number[], skip: (x: number) => boolean): Win[] => xs.filter((x) => !skip(x)).map((x) => ({ x, w: 2.1, lo: 0.2, hi: 4.35, arch: true }));

interface ArchShop { at: number; name: string }
function shops(p: Part, wins: Win[], trim: string, shop?: ArchShop) {
  const model = shop ? 1 + interiors.findIndex((r) => r.building === 'r1541660' && r.name === shop.name) : 0;
  for (const w of wins) {
    if (model && shop && Math.abs(w.x - shop.at) < 0.01)
      p.shop(shop.name === 'Manner Shop Wien 1' ? 'sweets' : 'fashion', w.x - w.w / 2, w.x + w.w / 2, 0.75, w.hi, -0.35, { frame: '#5a4636', arch: 1.05, model });
    else p.pane({ ...w, lo: 0.75 }, -0.35, '#5a4636', 2, 0, 0.09, '#46423c');
    p.box('#6f6152', w.x - w.w / 2, w.x + w.w / 2, 0.2, 0.75, -0.38, -0.28);
    p.surround(trim, w, 0, 0.26, 0.15, 0);
    p.box(trim, w.x - 0.17, w.x + 0.17, w.hi - 0.05, w.hi + 0.5, 0, 0.24);
  }
}

/** tall range: arches, main floor under cartouches, low top storey */
function tall(p: Part, len: number, xs: number[], o: { shop?: ArchShop; gate?: number; ends?: [boolean, boolean] } = {}) {
  const g = o.gate;
  const near = (x: number) => g !== undefined && Math.abs(x - g) < 2.6;
  const low = arches(xs, near);
  const door: Win[] = g === undefined ? [] : [{ x: g, w: 3.1, lo: 0.2, hi: 5, arch: true }];
  const main = xs.map((x): Win => ({ x, w: x === g ? 2.8 : 1.35, lo: 7.35, hi: 10.2 }));
  const top = xs.map((x): Win => ({ x, w: 1.3, lo: 12.9, hi: 15.1 }));
  p.wall(NEW.base, 0, len, 0.2, 6, [...low, ...door], 0, 0.38);
  p.wall(NEW.wall, 0, len, 6, 12.2, main, 0, 0.22);
  p.wall(NEW.wall, 0, len, 12.2, 16.4, top, 0, 0.22);
  bands(p, NEW.base, 0, len, 0.75, 5.6, 0, 0.09, 0.6, [...low, ...door].map((w) => ({ ...w, w: w.w + 0.5 })));
  p.box(NEW.trim, 0, len, 5.65, 5.95, 0, 0.22);
  shops(p, low, NEW.trim, o.shop);
  p.box(NEW.trim, 0, len, 12.35, 12.5, 0, 0.07);
  main.forEach((w) => {
    p.pane(w, -0.2, WHITE, w.x === g ? 4 : 2, 4, 0.08, GLASS);
    p.surround(NEW.trim, w, 0, 0.18, 0.1, 0.16);
    if (w.x === g) p.box(NEW.stone, w.x - 1.55, w.x + 1.55, 10.36, 10.56, 0, 0.3);
    else scallop(p, w.x, 10.35, xs.indexOf(w.x) % 2 === 0);
  });
  top.forEach((w) => {
    p.pane(w, -0.2, WHITE, 2, 4, 0.08, GLASS);
    p.surround(NEW.trim, w, 0, 0.16, 0.08, 0.16);
    p.box(NEW.trim, w.x - 0.8, w.x + 0.8, 15.26, 15.5, 0, 0.1);
    p.box(NEW.stone, w.x - 0.98, w.x + 0.98, 15.5, 15.66, 0, 0.28);
    if (w.x !== g) apron(p, w.x, 12.74);
  });
  if (o.ends?.[0]) quoins(p, 0, 0.3, 16.3, 1);
  if (o.ends?.[1]) quoins(p, len, 0.3, 16.3, -1);
  p.dentils(NEW.trim, 0, len, 16.45, 16.65, 0, 0.3, 0.42, 0.24);
}

/** gate between banded half columns, closed with two dark red leaves */
function portal(p: Part, x: number) {
  const m = NEW.stone;
  p.box(DOOR, x - 1.55, x + 1.55, 0.2, 3.5, -0.4, -0.3);
  p.prism(DOOR, Array.from({ length: 11 }, (_, i): Pt2 => [x + Math.cos((i * Math.PI) / 10) * 1.55, 3.45 + Math.sin((i * Math.PI) / 10) * 1.55]), -0.42, -0.34);
  p.box('#3d1b18', x - 1.55, x + 1.55, 3.4, 3.62, -0.3, -0.2);
  p.box('#3d1b18', x - 0.04, x + 0.04, 0.2, 5, -0.3, -0.26);
  for (const s of [-1, 1]) for (const [y0, y1] of [[0.4, 1.2], [1.4, 3.2]]) p.box('#6f3830', x + s * 0.78 - 0.55, x + s * 0.78 + 0.55, y0, y1, -0.3, -0.26);
  // wedge stones round the arch, patriarchal cross on the keystone
  for (let i = 0; i < 9; i++) p.arc(m, x, 3.45, 1.58, 2.02 + (i === 4 ? 0.45 : 0), 0, i === 4 ? 0.26 : 0.16, (Math.PI * (i + 0.04)) / 9, (Math.PI * (i + 0.96)) / 9, 2);
  p.box(NEW.wall, x - 0.025, x + 0.025, 5.15, 5.75, 0.26, 0.31);
  for (const [w, y] of [[0.11, 5.6], [0.17, 5.45]]) p.box(NEW.wall, x - w, x + w, y - 0.025, y + 0.025, 0.26, 0.31);
  for (const s of [-1, 1]) {
    const c = x + s * 2.32;
    p.box(m, c - 0.62, c + 0.62, 0.2, 0.5, 0, 0.82);
    p.box(m, c - 0.52, c + 0.52, 0.5, 0.9, 0, 0.72);
    p.lathe(m, [[0.42, 0.9], [0.42, 1.02], [0.33, 1.08], ...[0, 1, 2, 3, 4].flatMap((i): Pt2[] => [[0.33, 1.2 + i * 0.7], [0.38, 1.22 + i * 0.7], [0.38, 1.6 + i * 0.7], [0.33, 1.62 + i * 0.7]]), [0.3, 4.72]], c, 0.3, 9);
    p.lathe(m, [[0.3, 4.72], [0.36, 4.78], [0.34, 4.9], [0.5, 5.2]], c, 0.3, 8);
    for (const k of [-1, 1] as const) volute(p, m, c + k * 0.36, 5.05, 0.5, 0.16, k, 0.16, 1.5);
    p.box(m, c - 0.52, c + 0.52, 5.2, 5.32, 0, 0.84);
    p.box(m, c - 0.42, c + 0.42, 5.32, 6.25, 0, 0.7);
    p.box(m, c - 0.56, c + 0.56, 6.25, 6.45, 0, 0.9);
    p.box(m, c - 0.7, c + 0.7, 6.45, 6.7, 0, 1.08);
    p.box(m, c - 0.36, c + 0.36, 6.7, 7.25, 0.15, 0.85, true);
  }
  p.box(m, x - 1.9, x + 1.9, 6.25, 6.45, 0, 0.3);
  p.box(m, x - 1.9, x + 1.9, 6.45, 6.7, 0, 0.46);
}

/** range of two storeys beside the cathedral */
function low(p: Part, len: number, n: number, pirker = false) {
  const xs = Array.from({ length: n }, (_, i) => ((i + 0.5) * len) / n);
  const down = arches(xs, () => false).map((w) => ({ ...w, w: 1.9, hi: 3.9 }));
  const up = xs.map((x): Win => ({ x, w: 1.35, lo: 7.9, hi: 10.9 }));
  p.wall(BASE, 0, len, 0.2, 6, down, 0, 0.38);
  p.wall(WALL, 0, len, 6, 12.1, up, 0, 0.22);
  bands(p, BASE, 0, len, 0.75, 5.6, 0, 0.09, 0.6, down.map((w) => ({ ...w, w: w.w + 0.5 })));
  p.box(CREAM, 0, len, 5.65, 5.95, 0, 0.22);
  shops(p, pirker ? down.filter((_, i) => i !== 3) : down, CREAM);
  if (pirker) {
    const w = down[3], x = w.x, brown = 'sash#915b2d', gold = 'metal#dfb052';
    const model = 1 + interiors.findIndex((r) => r.slug === 'pirker');
    p.surround(CREAM, { ...w, lo: 0.04 }, 0, 0.26, 0.15, 0);
    p.shop('sweets', x - 0.95, x + 0.95, 0.04, w.hi, -0.35, { frame: brown, arch: 0.95, model, door: true });
    p.box(STONE, x - 0.95, x + 0.95, -0.14, 0.04, -0.4, 0.05);
    p.box(brown, x - 0.95, x + 0.95, 2.66, 2.92, -0.35, -0.21);
    p.text(gold, 'PIRKER', x, 3.23, 0.14, -0.34, 0.005, 6.4, true);
    p.text(gold, 'Österreichische Spezialitäten', x, 3.02, 0.074, -0.34, 0.005);
    for (const side of [-1, 1]) {
      const a = x + side * 0.90;
      p.box(brown, a - 0.05, a + 0.05, 0.04, 2.66, -0.35, -0.24);
      // The two iron leaves fold back along the stone reveals.
      for (let row = 0; row < 6; row++) {
        const y = 0.27 + row * 0.42;
        for (const k of [-1, 1]) {
          for (const d of [-1, 1]) p.limb('metal#392b23', [a, y, -0.04 + k * 0.16], [a, y + d * 0.21, -0.04], 0.012, 0.012, 5);
        }
      }
    }
  }
  up.forEach((w) => {
    p.pane(w, -0.2, WHITE, 2, 4, 0.08, GLASS);
    p.surround(TRIM, w, 0, 0.18, 0.09, 0.2);
    p.box(STONE, w.x - 0.98, w.x + 0.98, 11.24, 11.4, 0, 0.26);
  });
  p.dentils(TRIM, 0, len, 12.02, 12.2, 0, 0.28, 0.42, 0.24);
}

const crown = (y: number): Pt2[] => [[0, y - 0.9], [0.1, y - 0.85], [0.12, y - 0.55], [0.34, y - 0.45], [0.62, y - 0.22], [0.66, y], [0.4, y + 0.14], [-0.3, y + 0.3]];
const crownM = [TRIM, TRIM, TRIM, STONE, STONE, COPPER, COPPER];

export function buildErzbischof(b: BuildingRecord): Part {
  const p = new Part();
  const o = b.outer;
  const knee: Pt2 = [236, -327.9];

  // Rotenturmstraße, the middle standing out a little round the gate
  const l = Math.hypot(o[12][0] - o[3][0], o[12][1] - o[3][1]);
  const line = (s: number, d = -0.35): Pt2 => along(o[3], o[12], s, d);
  const corner = line(l);
  const [m0, m1] = [27.55, 33.05];
  const seven = (len: number, near: 0 | 1) => Array.from({ length: 7 }, (_, i) => (near ? 2.15 + i * 3.85 : len - 2.15 - (6 - i) * 3.85));
  p.on(line(0), line(m0), (q, len) => tall(q, len, seven(len, 0), { ends: [true, false] }));
  p.on(line(m1), corner, (q, len) => tall(q, len, seven(len, 1), { shop: { at: 2.15 + 5 * 3.85, name: 'Manner Shop Wien 1' }, ends: [false, true] }));
  p.on(line(m0), line(m0, 0), (q, len) => q.flat(WALL, 0, len, 0.2, 16.6, 0));
  p.on(line(m1, 0), line(m1), (q, len) => q.flat(WALL, 0, len, 0.2, 16.6, 0));
  p.on(line(m0, 0), line(m1, 0), (q, len) => {
    const mid = len / 2;
    tall(q, len, [mid], { gate: mid });
    portal(q, mid);
  });
  // Wollzeile
  p.on(o[0], line(0), (q, len) => {
    const n = 12;
    tall(q, len, Array.from({ length: n }, (_, i) => ((i + 0.5) * len) / n), { ends: [true, true] });
  });
  p.on(corner, knee, (q, len) => tall(q, len, [4, 8.8, 13.5], { shop: { at: 13.5, name: 'Trachtensalon Witzky' }, ends: [true, false] }));
  p.run([o[0], line(0), line(m0), line(m0, 0), line(m1, 0), line(m1), corner, knee, [242.6, -336.8]], crown(17.05), crownM);

  // Stephansplatz with the choir of St. Andrew's chapel
  p.on(knee, o[14], (q, len) => low(q, len, 6));
  p.on(o[17], o[18], (q, len) => low(q, len, 6, true));
  for (let i = 14; i < 17; i++) p.on(o[i], o[i + 1], (q, len) => {
    const w: Win = { x: len / 2, w: 1.15, lo: 2.7, hi: 6.1, arch: true };
    q.wall(ASHLAR, 0, len, 0.2, 12.3, [w], 0, 0.3);
    bands(q, ASHLAR, 0, len, 1.4, 11.6, 0, 0.03, 0.62, [{ ...w, w: 2.4, lo: 2, hi: 9.6 }], 0.04);
    q.pane(w, -0.26, '#6d675c', 3, 5, 0.05, '#4c4a44');
    q.surround(STONE, w, 0, 0.2, 0.14, 0.24);
    for (const s of [-1, 1]) q.pilaster(STONE, w.x + s * 0.92, 0.22, 2.4, 6.4, 0, 0.18);
    q.box(STONE, w.x - 1.15, w.x + 1.15, 6.4, 6.6, 0, 0.3);
    q.prism(STONE, [[w.x - 1.1, 6.6], [w.x + 1.1, 6.6], [w.x, 7.2]], 0, 0.22);
    // oval light over the gable
    for (const [m, u, v, d] of [[STONE, 0.72, 0.5, 0.1], ['#4c4a44', 0.52, 0.33, 0.11]] as const) q.curve(() => q.prism(m, Array.from({ length: 28 }, (_, k): Pt2 => [w.x + Math.cos((k * Math.PI) / 14) * u, 8.5 + Math.sin((k * Math.PI) / 14) * v]), 0, d));
    q.box(STONE, 0, len, 0.2, 1.4, 0, 0.14);
    q.box(STONE, 0, len, 5.65, 5.95, 0, 0.1);
    for (const s of [0, len]) q.box(ASHLAR, Math.max(0, s - 0.3), Math.min(len, s + 0.3), 1.4, 11.7, 0, 0.08);
  });
  p.run([knee, o[14], o[15], o[16], o[17], o[18]], crown(12.65).map(([d, y]): Pt2 => [d * 0.8, y]), crownM);

  const names: Array<[number, number, string, string]> = [[10, 0.585, 'MANNER', 'glow#d98a9a'], [1, 0.459, 'ORIENT TEPPICHE ABAN', '#3b342c'], [1, 0.852, 'PEARLE', 'glow#3f6b4a'],
    [13, 0.259, 'TRACHTEN WITZKY', '#3b342c'], [13, 0.515, 'XCELSIOR', '#3b342c'], [13, 0.784, 'MISSIMI', '#3b342c'], [13, 0.92, 'GIAROLLI OPTIK', '#3b342c'], [17, 0.556, 'PIRKER', '#3b342c']];
  for (const [u, v] of [[line(0), corner], [o[0], line(0)], [corner, knee], [knee, o[14]], [o[17], o[18]]]) signs(p, u, v, o, names, 4.85, 0.36);

  // party walls and yard sides
  for (let i = 18; i < 28; i++) p.on(o[i], o[i + 1], (q, len) =>
    plainRows(q, len, { wall: PLASTER, sash: WHITE, rows: [[1.3, 3.6, 1.3], [7.6, 10, 1.25]], top: i > 24 ? (i === 27 ? 16.8 : 16) : 12.2, bay: 4.2 }));
  p.on(o[28], o[0], (q, len) => q.flat(PLASTER, 0, len, 0.2, 17, 0));

  roof(p, ERZBISCHOF, 12.4, (f: V3[], s) => {
    if (s < 0.1) return COPPER;
    const x = f.reduce((a, v) => a + v[0], 0) / f.length;
    return x > 283 && f.length === 8 ? TILE_NEW : TILE;
  }, COPPER, PLASTER, [o, ...b.holes]);
  // gable end of the tall range over the low roof
  p.on(knee, [245, -340], (q, len) => q.wall(PLASTER, 0, len, 12.3, 16.8, []));
  p.limb('#9e8f78', [256.7, 16.4, -313.7], [256.7, 17.6, -313.7], 0.12, 0.05, 5);
  // copper knob on the hip over the corner
  p.lathe(COPPER, [[0.1, 27.2], [0.08, 28], [0.32, 28.25], [0.32, 28.5], [0.12, 28.7], [0, 29.3]], 233.7, -338.8, 7);

  // the orthophoto's grid: ten pixels a metre from (218, -392)
  const at = (u: number, v: number): Pt2 => [218 + u / 10, -392 + v / 10];
  const face = (n: Pt2) => Math.atan2(n[0], n[1]);
  const nw = face([-0.8, -0.6]);
  const ne = face([0.6, -0.8]);
  const lights = (list: Pt2[], ry: number, w: number, h: number, out: number, wall = PLASTER) => {
    for (const [u, v] of list) {
      const [x, z] = at(u, v);
      const [fx, fz] = [x + Math.sin(ry) * out, z + Math.cos(ry) * out];
      dormer(p, fx, Math.max(12.5, roofAt(ERZBISCHOF, fx, fz)), fz, ry, w, h, 2.6, wall, TILE, 1, WHITE);
    }
  };
  lights([[105, 497], [127, 465], [149, 434], [173, 402], [197, 371], [219, 340], [242, 310], [265, 280], [290, 248], [312, 216], [335, 186], [357, 155], [378, 125]], nw, 1.6, 1.75, 1);
  lights([[452, 98], [480, 122], [546, 170], [574, 188], [604, 213], [633, 236], [664, 259], [694, 281], [733, 310]], ne, 1.6, 1.75, 0.9);
  lights([[262, 490], [290, 450], [318, 411], [343, 377], [374, 333], [405, 297], [432, 258]], nw + Math.PI, 1.6, 1.75, 0.6);
  lights([[470, 250], [512, 280], [550, 310], [587, 335], [622, 365], [655, 388], [688, 412]], ne + Math.PI, 1.6, 1.75, 0.6);
  lights([[95, 567], [130, 590]], ne + Math.PI, 1.6, 1.75, 0.6);
  lights([[220, 650], [287, 700], [545, 890]], ne + Math.PI, 2.3, 1.75, 0.6);
  lights([[305, 570], [388, 622]], ne, 1.5, 1.6, 0.8);

  const ry = Math.atan2(49.5, 36.8);
  for (const [u, v, h] of [[443, 190, 2], [243, 455, 2.4], [176, 548, 2.4], [518, 240, 2], [656, 348, 2], [282, 607, 2], [333, 672, 2], [485, 800, 2], [578, 800, 2], [462, 826, 1.4]]) {
    const [x, z] = at(u, v);
    const y = roofAt(ERZBISCHOF, x, z);
    p.chimney(x, z, y - 0.8, y + h + 1.2, 1.5, 0.85, ry, '#e8e2d6');
  }

  const gate = line(30.3, -0.35);
  const inner = meets(gate, line(30.3, -9), b.holes[0]);
  passage(p, gate, inner, 3.1, 5, '#d9d0bf');
  const yard = b.holes[0];
  court(p, yard, (q, len, a, c) => {
    const s = onEdge(a, c, inner);
    const [mx, mz] = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    // the copper-roofed range on the south-east side and the wing beside the cathedral are lower
    const top = mx - 262 > 0 && mz > -354 ? 16 : mz > -338 ? 13 : 16.8;
    const rows: Array<[number, number, number]> = [[1.3, 3.6, 1.4], [7.4, 10, 1.3]];
    if (top > 14) rows.push([12.8, 14.9, 1.25]);
    plainRows(q, len, { wall: PLASTER, sash: WHITE, rows, top, bay: 4, trim: TRIM, gate: s > 0 ? [s, 3.1, 5] : undefined });
  });
  p.volume(yard, 0, 0.24, '#bdb6a6', null);
  return p;
}

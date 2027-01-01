import { openLandmark } from '../throughHalls';
import type { BuildingRecord, Pt2 } from '../../types';
import { Part, type V3, type Win } from './iconicKit';
import { along, bands, court, dormer, lattice, meets, onEdge, passage, plainRows, roof, roofAt, segHead, waves } from './palaceKit';
import { PALFFY } from './palaceRoofs';

/**
 * Palais Pálffy, Josefsplatz 6 (front rebuilt after 1945), and the corner house Augustinerstraße / Dorotheergasse on the same plot.
 * Palace front from Commons "Palais Palffy", colours from reference/streets/josefsplatz/1 (2022); roofs from LOD2.1 and the 2025 orthophoto.
 */
const WALL = '#ebe5d6';
const TRIM = '#d8cfba';
const STONE = '#c9bea6';
const WHITE = '#f4f2ec';
const PLASTER = 'plaster#ddd5c6';
const HOUSE = '#6d675c';
const HOUSE_TRIM = '#7d766a';
const SHOP = '#3d3a35';
const TILE = 'tile#56423a';
const TIN = 'seam#8e959a';
const DECK = '#b9b2a4';
const GLASS = '#454f56';
const OAK = '#4a2d22';

/** window axes of the palace, two of them over the gate */
const AXES = [1.75, 4.95, 8.15, 11.7, 14.5, 18.6, 21.8, 25];
const SPLIT = 26.6;

function palace(p: Part, len: number) {
  const mid = (AXES[3] + AXES[4]) / 2;
  const gate: Win = { x: mid, w: 3.1, lo: 0.2, hi: 4 };
  const low = AXES.filter((_, i) => i !== 3 && i !== 4).map((x): Win => ({ x, w: 1.45, lo: 1.9, hi: 3.85 }));
  const cellar = low.map((w): Win => ({ x: w.x, w: 1.5, lo: 0.4, hi: 1.15 }));
  const main = AXES.map((x): Win => ({ x, w: 1.25, lo: 6.3, hi: 8.8 }));
  const top = AXES.map((x): Win => ({ x, w: 1.2, lo: 11.9, hi: 13.9 }));
  p.wall(WALL, 0, len, 0.2, 1.5, [gate, ...cellar], 0, 0.3);
  p.wall(WALL, 0, len, 1.5, 5, [gate, ...low], 0, 0.3);
  segHead(p, WALL, gate, 0.75, 0);
  p.wall(WALL, 0, len, 5, 10.6, main, 0, 0.22);
  p.wall(WALL, 0, len, 10.6, 16, top, 0, 0.22);
  bands(p, WALL, 0, len, 0.25, 4.75, 0, 0.09, 0.47, [{ ...gate, w: 4.7 }, ...low, ...cellar].map((w) => ({ ...w, w: w.w + 0.3 })));
  // frieze of running scrolls under the string
  p.box(TRIM, 0, len, 4.8, 4.92, 0, 0.14);
  p.box(TRIM, 0, len, 5.4, 5.62, 0, 0.24);
  waves(p, TRIM, 0, len, 4.92, 5.4, 0, 0.09);
  cellar.forEach((w) => {
    p.flat('#2f2f2d', w.x - 0.75, w.x + 0.75, w.lo, w.hi, -0.28);
    lattice(p, '#55534d', w.x - 0.75, w.x + 0.75, w.lo, w.hi, -0.04, 5);
  });
  low.forEach((w) => {
    p.pane(w, -0.2, WHITE, 2, 0, 0.08, GLASS);
    p.surround(TRIM, w, 0, 0.16, 0.12, 0.14);
  });
  main.forEach((w) => {
    p.pane(w, -0.2, WHITE, 2, 4, 0.07, GLASS);
    p.surround(TRIM, w, 0, 0.18, 0.09, 0.16);
    p.box(TRIM, w.x - 0.85, w.x + 0.85, 8.98, 9.4, 0, 0.1);
    p.dentils(STONE, w.x - 0.7, w.x + 0.7, 9.2, 9.4, 0.1, 0.2, 0.28, 0.16);
    p.box(TRIM, w.x - 1.1, w.x + 1.1, 9.4, 9.58, 0, 0.4);
  });
  p.box(TRIM, 0, len, 10.5, 10.75, 0, 0.16);
  top.forEach((w) => {
    p.pane(w, -0.2, WHITE, 2, 3, 0.07, GLASS);
    p.surround(TRIM, w, 0, 0.18, 0.08, 0.18);
  });
  p.box(TRIM, 0, len, 15.2, 15.4, 0, 0.12);
  p.dentils(WHITE, 0, len, 15.62, 15.86, 0, 0.42, 0.56, 0.28);
  p.run([[0, 0], [len, 0]], [[0.04, 15.55], [0.14, 15.6], [0.18, 15.86], [0.56, 15.9], [0.62, 16.15], [0.8, 16.3], [0.8, 16.42], [-0.2, 16.62]], [TRIM, TRIM, TRIM, TRIM, TRIM, TIN, TIN]);
  // gate between fluted pilasters
  for (const s of [-1, 1]) {
    const c = mid + s * 1.95;
    p.pilaster(STONE, c, 0.7, 0.2, 4.6, 0, 0.3, 0.45);
    for (let i = -2; i <= 2; i++) p.box(TRIM, c + i * 0.13 - 0.03, c + i * 0.13 + 0.03, 0.6, 4.05, 0.3, 0.34);
    p.box(OAK, mid + s * 1.45 - 0.05, mid + s * 1.45 + 0.05, 0.25, 3, -1.8, -0.35, true);
  }
  p.box(STONE, mid - 2.4, mid + 2.4, 4.6, 5.05, 0, 0.4);
  p.box(STONE, mid - 2.6, mid + 2.6, 5.05, 5.25, 0, 0.7);
  p.box(TIN, mid - 2.6, mid + 2.6, 5.25, 5.3, 0, 0.72);
}

/** corner house: shops below, three storeys of white windows in dark render */
function house(p: Part, len: number, n: number, shops: Array<[number, string, string]>) {
  const xs = Array.from({ length: n }, (_, i) => ((i + 0.5) * len) / n);
  const low = xs.map((x): Win => ({ x, w: Math.min(2, len / n - 0.7), lo: 0.2, hi: 3.7 }));
  const rows: Array<[number, number]> = [[6.4, 8.6], [10.2, 12.4], [14, 16.1]];
  p.wall(SHOP, 0, len, 0.2, 4.7, low, 0, 0.3);
  low.forEach((w) => {
    p.pane({ ...w, lo: 0.7 }, -0.26, '#4d4439', 2, 0, 0.08, '#454039');
    p.box('#675c4e', w.x - w.w / 2, w.x + w.w / 2, 0.2, 0.7, -0.3, -0.2);
  });
  p.box(HOUSE_TRIM, 0, len, 4.55, 4.85, 0, 0.18);
  rows.forEach(([lo, hi], r) => {
    const wins = xs.map((x): Win => ({ x, w: 1.1, lo, hi }));
    p.wall(HOUSE, 0, len, r ? (rows[r - 1][1] + lo) / 2 : 4.7, r < 2 ? (hi + rows[r + 1][0]) / 2 : 18, wins, 0, 0.2);
    for (const w of wins) {
      p.pane(w, -0.18, WHITE, 2, 0, 0.08, GLASS);
      p.surround(HOUSE_TRIM, w, 0, 0.14, 0.06, 0.14);
    }
  });
  p.run([[0, 0], [len, 0]], [[0, 17.4], [0.1, 17.45], [0.14, 17.75], [0.5, 17.95], [0.6, 18.25], [-0.2, 18.45]], [HOUSE_TRIM, HOUSE_TRIM, HOUSE_TRIM, HOUSE_TRIM, TIN]);
  for (const [x, name, m] of shops) {
    const w = name.length * 0.27 + 0.5;
    p.box(m, x - w / 2, x + w / 2, 3.85, 4.4, 0, 0.1);
    p.text('glow#f3ead2', name, x, 3.98, 0.28, 0.1, 0.03);
  }
}

export function buildPalffy(b: BuildingRecord): Part {
  const p = new Part();
  const o = b.outer;
  const [north, corner] = [o[6], o[8]];
  const l = Math.hypot(corner[0] - north[0], corner[1] - north[1]);
  const at = (s: number, d = 0) => along(north, corner, s, d);
  p.on(north, at(SPLIT), palace);
  p.on(at(SPLIT), corner, (q, len) => house(q, len, 7, [[len * 0.36, 'LA TAVERNA DEL DUCA', '#4d2a24'], [len * 0.8, 'THE WORLD TO GO', '#2f3a40']]));

  // Dorotheergasse, up to where the taller house starts
  for (let i = 8; i < 16; i++) p.on(o[i], o[i + 1], (q, len) => (len > 2.8 ? house(q, len, Math.max(1, Math.round(len / 2.75)), []) : q.flat(HOUSE, 0, len, 0.2, 18.4, 0)));
  for (let i = 16; i < 21; i++) p.on(o[i], o[i + 1], (q, len) =>
    plainRows(q, len, { wall: HOUSE, sash: WHITE, rows: [[0.6, 3.6, 1.6], [5.4, 7.6, 1.1], [8.9, 11, 1.1], [12.2, 14.2, 1.1], [15.4, 17.3, 1.1], [18.6, 20.6, 1.1]], top: 22, bay: 2.8, trim: TRIM }));
  for (let i = 21; i < 28; i++) {
    const [u, v] = [o[i % 22], o[(i + 1) % 22]];
    p.on(u, v, (q, len) => q.flat(PLASTER, 0, len, 0.2, i === 21 ? 22 : 16, 0));
  }

  roof(p, PALFFY, 15.8, (f: V3[], s) => {
    const y = Math.min(...f.map((v) => v[2]));
    if (s < 0.1) return f.length === 7 && y > 19 ? DECK : undefined;
    return TILE;
  }, TIN, PLASTER, [o, ...b.holes]);

  // the orthophoto's grid
  const px = (u: number, v: number): Pt2 => [-178 + u / 13.17, -60 + v / 13.17];
  const west = Math.atan2(-(corner[1] - north[1]), corner[0] - north[0]);
  const put = (list: Pt2[], ry: number, w: number, h: number, back: number, wall: string, top: string, kind: 0 | 1, sash = WHITE) => {
    for (const [u, v] of list) {
      const [x, z] = px(u, v);
      dormer(p, x, Math.max(16.6, roofAt(PALFFY, x, z)), z, ry, w, h, back, wall, top, kind, sash);
    }
  };
  put([[92, 399], [107, 441], [121, 482], [136, 524], [150, 566], [164, 607], [179, 649]], west, 1.45, 1.6, 2.2, WHITE, TILE, 1);
  put([[195, 727], [206, 755], [217, 784], [229, 812], [241, 841], [253, 869], [264, 897], [276, 926]], west, 1.35, 1.5, 2, WALL, TIN, 0);
  put([[139, 435], [168, 516], [198, 600]], west, 0.7, 0.75, 1.1, WHITE, TILE, 1);
  const south = Math.atan2(-(o[16][1] - o[12][1]), o[16][0] - o[12][0]);
  put([[353, 935], [386, 904], [419, 873], [451, 838], [483, 806], [515, 772], [545, 736], [572, 701], [600, 662]], south, 1.35, 1.5, 2, WALL, TIN, 0);

  for (const [u, v, w] of [[286, 766, 1.8], [307, 822, 1.8], [370, 826, 1.7], [455, 738, 1.5], [488, 697, 1.5], [600, 497, 3.4], [632, 447, 2], [688, 368, 2.4], [560, 548, 1.8], [516, 570, 1.8]]) {
    const [x, z] = px(u, v);
    const y = roofAt(PALFFY, x, z);
    if (y > 0) p.chimney(x, z, y - 0.5, y + 1.6, w, 0.7, u < 300 ? west : south, '#cfc8ba');
  }

  // folded lights over the hall and the back range
  const folds = (u: Pt2, v: Pt2, y: number, n: number, d: number) => p.on(u, v, (q, len) => {
    const w = len / n;
    for (let i = 0; i < n; i++) {
      const [x, m, e] = [i * w, (i + 0.5) * w, (i + 1) * w];
      q.quad('glass#8f9da3', [x, y, d], [m, y + 1.1, d], [m, y + 1.1, 0], [x, y, 0], 1.2);
      q.quad(TIN, [m, y + 1.1, d], [e, y, d], [e, y, 0], [m, y + 1.1, 0]);
      q.tri(TIN, [x, y, d], [e, y, d], [m, y + 1.1, d]);
      q.tri(TIN, [e, y, 0], [x, y, 0], [m, y + 1.1, 0]);
    }
  });
  folds([-151.7, -11.6], [-157.2, -27.6], 22.2, 5, 3.6);
  folds([-149.2, -37.8], [-138.4, -46.2], 17.7, 4, 3.4);

  const gate = at(13.1, -0.3);
  const inner = meets(gate, at(13.1, -8), b.holes[0]);
  if (l > SPLIT) passage(p, gate, inner, 3.1, 4, '#d6cebd');
  for (const h of b.holes) {
    court(p, h, (c, len, a, e) => {
      const s = onEdge(a, e, inner);
      const [mx, mz] = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2];
      plainRows(c, len, { wall: PLASTER, sash: WHITE, rows: [[1.2, 3.4, 1.2], [6.2, 8.4, 1.15], [11.8, 13.8, 1.1]], top: (mx > -142 && mz > -38) || (mx < -149 && mz > -30 && mz < -11) ? 22 : 17, bay: 3.6, gate: s > 0 ? [s, 3.1, 4] : undefined });
    });
    p.volume(h, 0, 0.24, '#8f9a78', null);
  }
  return openLandmark(p, 'inner/r2302029');
}

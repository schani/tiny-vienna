import { type Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { spiral, strip } from '../../heroes/palaceKit';
import { mask } from '../../heroes/ringOrnament';
import { along, C, stamp, teeth } from '../../landmarks/palais-ephrussi/kit';
import { belt, first, ground, ledge, mainCornice, mainStorey, portal, SPRING, top, Y, type Opening } from '../../landmarks/palais-ephrussi/storeys';
import { lower, plain, TOP, upper } from '../../landmarks/palais-ephrussi/towers';
import { letters } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { house, type Side } from './rathausKit';

/**
 * Mölker Bastei 5 / Schottengasse 9 (Carl Tietz, 1869), the back of the block whose front to the Ring is Hansen's Palais Ephrussi: the same storeys,
 * pilasters and women of terracotta run round it, so the members of that model are used here. Other than there the walls between the pilasters are pink,
 * the first storey is dark with soot, the railings are black iron, and glass fronts of shops stand before half of the street storey in the Schottengasse.
 */
const M = {
  cream: '#cfcabc', pale: '#d6d2c6', rough: '#918d83', roughJoint: '#6f6b63', low: '#bdb7ab', lowJoint: '#968f84', pink: '#a87f83', pinkJoint: '#8d686c',
  terra: '#b28c5f', terraDark: '#92704a', iron: '#33343a', frame: '#1d1f21', oak: '#3f2a20',
} as const;
const PAINT = new Map<Mat, Mat>([[C.cream, M.cream], [C.pale, M.pale], [C.rough, M.rough], [C.roughJoint, M.roughJoint], [C.low, M.low], [C.lowJoint, M.lowJoint], [C.brick, M.pink], [C.brickJoint, M.pinkJoint], [C.terra, M.terra], [C.terraDark, M.terraDark], [C.gold, M.iron]]);
/** the members in the colours of this house, set to the height of the palace: `by` metres over the foot */
const painted = (q: Part, by: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); t.tint = t.tint.map((m) => PAINT.get(m) ?? m); q.add(t, 0, by, 0); };
/** the storeys between the pilasters with every other joint of the bricks */
const main = (t: Part, ...o: Parameters<typeof mainStorey> extends [Part, ...infer R] ? R : never): void => {
  const a = new Part(); mainStorey(a, ...o); let from = 0; const keep = (i: number): boolean => a.tint[i] !== C.brickJoint || a.slim[i] !== 0.012 || Math.round((Math.min(a.pos[i * 9 + 1], a.pos[i * 9 + 4], a.pos[i * 9 + 7]) + 0.006 - 12.55) / 0.07) % 2 === 0;
  for (let i = 0; i <= a.tint.length; i++) if (i === a.tint.length || !keep(i)) { if (i > from) { const b = new Part(); b.pos = a.pos.slice(from * 9, i * 9); b.light = a.light.slice(from, i); b.soft = a.soft.slice(from, i); b.slim = a.slim.slice(from, i); b.tint = a.tint.slice(from, i); t.add(b, 0, 0, 0); } from = i + 1; }
};
/** height of the palace's zero over the foot of the two houses */
const [HOUSE, TOWER] = [-0.28, -0.19];

// ---------------------------------------------------------------- women under the eaves

/** a limb or a roll of cloth in one skin along points with their thickness */
const tube = (t: Part, m: Mat, o: Array<[number, number, number, number]>, n = 7): void => t.curve(() => {
  const ring = o.map(([x, y, z, r], i): V3[] => {
    const a = o[Math.max(0, i - 1)], b = o[Math.min(o.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, [e, f, g] = d.map((v) => v / l), up: V3 = Math.abs(g) < 0.85 ? [0, 0, 1] : [0, 1, 0];
    const u: V3 = [f * up[2] - g * up[1], g * up[0] - e * up[2], e * up[1] - f * up[0]], k = Math.hypot(...u), v = u.map((c) => c / k), w = [f * v[2] - g * v[1], g * v[0] - e * v[2], e * v[1] - f * v[0]];
    return Array.from({ length: n }, (_, j): V3 => { const c = Math.cos((j * 2 * Math.PI) / n) * r, q = Math.sin((j * 2 * Math.PI) / n) * r; return [x + v[0] * c + w[0] * q, y + v[1] * c + w[1] * q, z + v[2] * c + w[2] * q]; });
  });
  for (let i = 0; i + 1 < ring.length; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; t.quad(m, ring[i][j], ring[i][k], ring[i + 1][k], ring[i + 1][j]); }
});
/** woman of terracotta, 2.44 m with plinth and cushion, in three poses: mantle over one shoulder, hand at the shoulder, both hands in the cloth */
const woman = (q: Part, x: number, y: number, z: number, k: number): void => stamp(q, `mb5 woman ${k}`, x, y, z, (t) => {
  const m = C.terra, s = k === 1 ? -1 : 1, N = 20;
  t.box(m, -0.25, 0.25, 0, 0.11, -0.22, 0.24);
  // height, half width, half depth, depth of the folds, how far they turn, sway of the hip
  const R: number[][] = [[0.11, 0.27, 0.215, 0.05, 0, 0], [0.45, 0.235, 0.19, 0.045, 0.15, 0.01], [0.8, 0.23, 0.185, 0.03, 0.4, 0.025], [1.0, 0.24, 0.19, 0.018, 0.8, 0.035], [1.18, 0.215, 0.165, 0.014, 1.5, 0.03], [1.33, 0.18, 0.145, 0.012, 2.2, 0.015], [1.45, 0.195, 0.172, 0.008, 2.8, 0], [1.54, 0.22, 0.182, 0.006, 3.0, 0], [1.64, 0.245, 0.155, 0.004, 3.2, 0], [1.72, 0.225, 0.115, 0, 3.4, 0], [1.77, 0.11, 0.085, 0, 3.6, 0], [1.86, 0.062, 0.066, 0, 3.6, 0]];
  const P = (j: number, i: number): V3 => { const [h, a, b, f, g, o] = R[j], u = (i * Math.PI * 2) / N, c = 1 + (f / a) * (Math.sin(u * 7 + g * s + 0.4) + 0.5 * Math.sin(u * 4 - g)); return [Math.sin(u) * a * c + o * s, h, Math.cos(u) * b * c]; };
  t.curve(() => { for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < N; i++) t.quad(m, P(j, i), P(j, i + 1), P(j + 1, i + 1), P(j + 1, i)); });
  // the knee of the leg that rests presses through the cloth
  t.ball(m, [-s * 0.085, 0.7, 0.095], [0.1, 0.32, 0.105], 8);
  // overfold or mantle: a second skin round the hips whose lower edge falls aslant in waves
  const skin = (top: (u: number) => number, low: (u: number) => number, off: number): void => {
    const body = (u: number, h: number, o: number): V3 => { let j = 0; while (j < R.length - 2 && h > R[j + 1][0]) j++; const f = (h - R[j][0]) / (R[j + 1][0] - R[j][0]), v = (i: number): number => R[j][i] + (R[j + 1][i] - R[j][i]) * f; return [Math.sin(u) * (v(1) + o) + v(5) * s, h, Math.cos(u) * (v(2) + o)]; };
    const g = (i: number, l: number): V3 => { const u = (i * Math.PI * 2) / 22, h = low(u) + ((top(u) - low(u)) * l) / 3; return body(u, h, off * (1 - l / 5) + 0.016 + 0.014 * Math.sin(u * 7 + l * 1.1) * (1 - l / 4)); };
    t.curve(() => { for (let l = 0; l < 3; l++) for (let i = 0; i < 22; i++) t.quad(m, g(i, l), g(i + 1, l), g(i + 1, l + 1), g(i, l + 1)); });
  };
  const roll = (a: V3, b: V3, out: number, r: number): void => tube(t, m, [0, 0.25, 0.5, 0.75, 1].map((v): [number, number, number, number] => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v - Math.sin(v * Math.PI) * 0.05, a[2] + (b[2] - a[2]) * v + Math.sin(v * Math.PI) * out, r * (0.75 + 0.5 * Math.sin(v * Math.PI))]), 5);
  if (k === 0) { skin((u) => 1.2 + 0.1 * Math.sin(u), (u) => 0.72 - 0.2 * Math.sin(u) + 0.02 * Math.sin(u * 9), 0.03); for (const i of [0, 1, 2]) roll([-0.2, 1.08 + i * 0.075, 0.09], [0.2, 1.5 + i * 0.075, 0.07], 0.135, 0.034); tube(t, m, [[0.17, 1.66, 0.11, 0.045], [0.21, 1.35, 0.18, 0.055], [0.215, 1.0, 0.21, 0.06], [0.2, 0.62, 0.2, 0.03]]); }
  else if (k === 1) { skin(() => 1.3, (u) => 0.98 + 0.03 * Math.sin(u * 7), 0.045); roll([-0.19, 1.3, 0.05], [0.19, 1.3, 0.05], 0.135, 0.024); }
  else { roll([-0.19, 1.31, 0.05], [0.19, 1.31, 0.05], 0.13, 0.022); for (const i of [-1, 1]) tube(t, m, [[i * 0.24, 1.04, 0.15, 0.04], [i * 0.21, 0.7, 0.2, 0.052], [i * 0.215, 0.35, 0.2, 0.05], [i * 0.21, 0.13, 0.2, 0.03]]); }
  // arms: shoulder, elbow, hand
  const arm = (i: number, e: V3, h: V3): void => { const c = (a: number, b: number, f: number): number => a + (b - a) * f; tube(t, m, [[i * 0.17, 1.69, 0.0, 0.05], [i * 0.235, 1.64, 0.02, 0.07], [c(i * 0.235, e[0], 0.6), c(1.64, e[1], 0.6), c(0.02, e[2], 0.6), 0.06], [...e, 0.054], [...h, 0.03]], 6); t.ball(m, h, [0.038, 0.05, 0.036], 6); };
  if (k === 2) { arm(1, [0.315, 1.34, 0.02], [0.25, 1.06, 0.17]); arm(-1, [-0.315, 1.34, 0.02], [-0.25, 1.06, 0.17]); } else { arm(s, [s * 0.32, 1.35, 0.06], [s * 0.15, 1.63, 0.2]); arm(-s, [-s * 0.31, 1.32, 0.0], [-s * 0.285, 0.98, 0.1]); }
  // head with parted hair and two locks on the shoulders, cushion with a moulded rim
  t.ball(m, [0, 1.98, 0.03], [0.088, 0.122, 0.1], 8); t.ball(m, [0, 2.02, -0.02], [0.125, 0.112, 0.125], 9); t.ball(m, [0, 1.965, 0.13], [0.015, 0.032, 0.02], 5); t.ball(m, [0, 1.885, 0.09], [0.034, 0.026, 0.032], 6);
  for (const i of [-1, 1]) { tube(t, m, [[i * 0.02, 2.085, 0.1, 0.03], [i * 0.085, 2.03, 0.085, 0.036], [i * 0.115, 1.93, 0.03, 0.036], [i * 0.1, 1.82, 0.04, 0.034], [i * 0.115, 1.73, 0.1, 0.03], [i * 0.12, 1.62, 0.155, 0.016]], 5); }
  t.lathe(m, [[0.13, 2.08], [0.165, 2.14], [0.13, 2.18], [0.18, 2.25], [0.25, 2.34]], 0, 0, 11); t.box(m, -0.25, 0.25, 2.33, 2.44, -0.25, 0.25);
});
/** bust of a woman on a tapering shaft beside the window of the tower */
const herm = (q: Part, x: number, y: number, z: number): void => stamp(q, 'mb5 herm', x, y, z, (t) => {
  const m = M.pale; t.lathe(m, [[0.15, 0], [0.17, 0.1], [0.15, 0.22], [0.2, 0.36], [0.21, 0.46], [0.1, 0.52], [0.055, 0.56], [0.06, 0.62]], 0, 0, 10);
  t.ball(m, [0, 0.72, 0.03], [0.078, 0.11, 0.09], 8); t.ball(m, [0, 0.76, -0.01], [0.108, 0.095, 0.11], 8); for (const s of [-1, 1]) { t.ball(m, [s * 0.075, 0.37, 0.14], [0.07, 0.07, 0.05], 6); t.limb(m, [s * 0.09, 0.7, 0.0], [s * 0.12, 0.44, 0.09], 0.032, 0.02, 5); }
  t.lathe(m, [[0.11, 0.84], [0.17, 0.92], [0.18, 0.96]], 0, 0, 10); t.box(m, -0.19, 0.19, 0.94, 1.02, -0.19, 0.19);
});

/** black railing between two pedestals: a rail above and below, scrolls that turn to and from each other, leaves where they meet */
const rail = (q: Part, a: number, b: number, z: number): void => stamp(q, `mb5 rail ${(b - a).toFixed(2)}`, (a + b) / 2, 0, z, (t) => {
  const m = M.iron, L = b - a, y = Y.main1 + 0.02, n = Math.max(1, Math.round(L / 1.15)), w = L / n, r = Math.min(0.24, w * 0.21);
  for (const v of [0.02, 0.78, 0.9]) t.box(m, -L / 2, L / 2, y + v - 0.012, y + v + (v > 0.8 ? 0.025 : 0.012), -0.015, 0.018, true);
  for (let i = 0; i < n; i++) {
    const c = -L / 2 + (i + 0.5) * w;
    for (const s of [-1, 1]) {
      const o = spiral(c + s * w * 0.25, y + 0.4, r, s > 0 ? 0.5 : 0, s * 1.45, 11); strip(t, m, o, o.map((_, j) => 0.036 - j * 0.0012), -0.01, 0.025);
      for (const e of [-1, 1]) { const g = spiral(c + s * w * (e > 0 ? 0.045 : 0.44), y + 0.4 + e * 0.24, 0.08, 0.25, s * e * 1.0, 5); strip(t, m, g, g.map(() => 0.024), -0.01, 0.02); }
    }
    t.box(m, c - 0.012, c + 0.012, y, y + 0.8, -0.01, 0.012);
  }
  t.box(m, -L / 2, -L / 2 + 0.02, y, y + 0.92, -0.012, 0.012); t.box(m, L / 2 - 0.02, L / 2, y, y + 0.92, -0.012, 0.012);
});

// ---------------------------------------------------------------- the two long fronts

/** storeys over the street: `lines` the axes of the pilasters and of the women, `ends` how far the railing keeps from the ends */
const storeys = (t: Part, L: number, xs: number[], pils: number[], figs: number[], ends: [number, number]): void => {
  first(t, 0, L, xs, 1.2, 0.87, 0); main(t, 0, L, pils, xs, 1.17, 1.0, 0.84, 0); top(t, 0, L, figs, xs, [], false);
  const stops = [ends[0], ...figs.flatMap((x) => [x - 0.27, x + 0.27]), L - ends[1]]; for (let i = 0; i < stops.length; i += 2) if (stops[i + 1] - stops[i] > 0.5) rail(t, stops[i], stops[i + 1], 0.44);
  figs.forEach((x, i) => woman(t, x, 21.96, 0.32, i % 3));
  const path: Pt2[] = [[0, 0], [L, 0]]; belt(t, [[0, 0.06], [L, 0.06]]); mainCornice(t, path);
};

/** Mölker Bastei: nine bays, the gate between four columns in the middle */
const LB = 28.18, STEP = LB / 9, BX = Array.from({ length: 9 }, (_, i) => (i + 0.5) * STEP);
const bastei: Side = {
  edges: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28], L: LB, xs: BX, base: [],
  more: (q) => painted(q, HOUSE, (t) => {
    const c = BX[4], shop = (x: number): Opening => ({ x, r: 0.92, ys: SPRING, kind: 'shop' }), gate: Opening[] = [{ x: BX[3], r: 0.86, ys: 3.93, kind: 'shop' }, { x: c, r: 1.32, ys: 3.62, kind: 'gate' }, { x: BX[5], r: 0.86, ys: 3.93, kind: 'shop' }];
    ground(t, 0, LB, { arches: [...BX.slice(0, 3).map(shop), ...gate, ...BX.slice(6).map(shop)], smooth: [[c - 4.75, c + 4.75]], seed: 1 }); portal(t, [c - 4.35, c - 1.78, c + 1.78, c + 4.35], gate);
    ledge(t, [[0, 0], [c - 4.75, 0]]); ledge(t, [[c + 4.75, 0], [LB, 0]]);
    const pils = Array.from({ length: 10 }, (_, i) => Math.min(LB - 0.2, Math.max(0.36, i * STEP))); storeys(t, LB, BX, pils, pils.slice(1, -1), [0.1, 0.5]);
    // number over the gate, name of the tea house on the glass beside it
    t.box('#23272b', c - 0.2, c + 0.2, 4.5, 4.86, -0.3, -0.24); letters(t, '#dedfdc', '5', c, 4.68, 0.24, -0.238, 0.3, 0.005, true);
    letters(t, '#d8c48a', 'DEMMERS TEEHAUS', BX[1], 3.36, 0.13, -0.318, 1.6, 0.008, true);
  }),
};

/** glass front of a shop before two bays: posts and rails of metal, a tall pane above, door and panes below */
const glassFront = (t: Part, a: number, b: number, m: string, o: { name?: string; band: string; door: number }): void => {
  const z = 0.02, hi = 6.12, mid = 3.0;
  t.box(m, a, a + 0.16, 0, hi, -0.1, z + 0.12); t.box(m, b - 0.16, b, 0, hi, -0.1, z + 0.12); t.box(m, a, b, hi - (o.name ? 0.5 : 0.16), hi, -0.1, z + 0.14); t.box(o.band, a + 0.16, b - 0.16, mid, mid + 0.46, -0.1, z + 0.16); t.box(m, a, b, 0, 0.36, -0.1, z + 0.08);
  t.pane({ x: (a + b) / 2, w: b - a - 0.32, lo: mid + 0.46, hi: hi - (o.name ? 0.5 : 0.16) }, z - 0.04, m, 3, 1, 0.045); t.pane({ x: (a + b) / 2, w: b - a - 0.32, lo: 0.36, hi: mid }, z - 0.04, m, 5, 1, 0.06);
  const d = a + (b - a) * o.door; t.box(m, d - 0.56, d - 0.5, 0.1, mid, z - 0.04, z + 0.05); t.box(m, d + 0.5, d + 0.56, 0.1, mid, z - 0.04, z + 0.05); t.box(m, d - 0.5, d + 0.5, 2.3, 2.37, z - 0.04, z + 0.05); t.box('metal#b9bcbc', d + 0.38, d + 0.41, 0.95, 1.6, z + 0.05, z + 0.08);
  if (o.name) letters(t, '#e4e2dc', o.name, (a + b) / 2, hi - 0.25, 0.3, z + 0.142, b - a - 0.6, 0.02, false);
};
/** Schottengasse: seven bays; the last pilaster and the last woman belong to the palace */
const LS = 22.49, SX = Array.from({ length: 7 }, (_, i) => ((i + 0.5) * LS) / 7);
const gasse: Side = {
  edges: [31], L: LS, xs: SX, base: [],
  more: (q) => painted(q, HOUSE, (t) => {
    const w = LS / 7, cut = 4 * w - 0.12;
    ground(t, cut, LS, { arches: SX.slice(4).map((x, i): Opening => ({ x, r: 0.92, ys: SPRING, kind: i === 1 ? 'door' : 'shop' })), seed: 0 });
    // the wall over and between the two glass fronts
    t.wall(M.low, 0, cut, 6.1, Y.ledge0 + 0.05, [], -0.06); t.box(M.low, 0, 0.14, -1, 6.14, -0.1, 0.03); t.box(M.low, cut - 0.1, cut + 0.02, -1, 6.14, -0.1, 0.03); t.wall(M.lowJoint, 0, cut, -1, 6.12, [], -0.12);
    glassFront(t, 0.14, 2 * w - 0.02, M.frame, { name: 'ZUSHIMARKET', band: '#d5d2cb', door: 0.5 }); glassFront(t, 2 * w + 0.02, cut - 0.1, '#8b9093', { band: '#9aa0a2', door: 0.24 });
    ledge(t, [[0, 0], [LS, 0]]);
    const lines = Array.from({ length: 7 }, (_, i) => (i ? i * w : 0.2)); storeys(t, LS, SX, lines, lines.slice(1), [0.5, 0.27]);
    // awning of the bakery over two arches, its name on the edge
    const [a, b] = [SX[4] - 1.2, SX[5] + 1.2], [y0, y1, d] = [2.95, 3.5, 1.15]; for (const [u, v] of [[a, b]]) { t.quad('#6e2f2c', [u, y0, d], [v, y0, d], [v, y1, 0.05], [u, y1, 0.05]); t.quad('#5a2624', [v, y0 - 0.02, d], [u, y0 - 0.02, d], [u, y1 - 0.02, 0.05], [v, y1 - 0.02, 0.05]); t.box('#6e2f2c', u, v, y0 - 0.2, y0, d - 0.02, d, true); t.box('#8b8f90', u - 0.03, v + 0.03, y1, y1 + 0.1, 0.02, 0.16); }
    letters(t, '#efe9dc', 'DER MANN', (a + b) / 2, y0 - 0.1, 0.14, d + 0.002, 2, 0.004, true);
  }),
};
export const b5 = house('moelker', 'B5', { id: 'context-1471', photos: ['commons:Moelkerbastei5.jpg', 'commons:Schottengasse 21.JPG', 'commons:Schottengasse 22.JPG', 'commons:Schottengasse 23.JPG', 'commons:Schottengasse 24.JPG', 'commons:Caryatid Mölker Bastei 5, Vienna.jpg'], top: 24.94, wall: M.cream, trim: M.cream, sash: C.sash, foot: C.granite, storeys: [], sides: [bastei, gasse] });

// ---------------------------------------------------------------- the tower on the corner

const LT = 7.76, LU = 7.9;
/** one street side of the tower; `sign` what is written on the glass */
const tower = (q: Part, L: number, seed: number): void => painted(q, TOWER, (t) => {
  lower(t, L, seed, ''); upper(t, L); for (const s of [-1, 1]) herm(t, L / 2 + s * 0.77, 23.0, -0.28);
  ledge(t, [[0, 0], [L / 2 - 2.06, 0]]); ledge(t, [[L / 2 + 2.06, 0], [L, 0]]);
});
const front: Side = {
  edges: [2, 3, 4, 5, 6, 7, 8, 9, 10], L: LT, xs: [LT / 2], base: [],
  more: (q) => {
    tower(q, LT, 0);
    painted(q, TOWER, (t) => {
      // belt and cornice round the corner, the sides over the roofs, the great cornice with heads of lions on its gutter
      const street: Pt2[] = [[0, -0.6], [0, 0], [LT, 0], [7.85, -7.9], [7.25, -7.9]], out = (d: number): Pt2[] => [[-d, -0.6], [-d, d], [LT + d, d], [7.85 + d, -7.9 - d], [7.25, -7.9 - d]];
      belt(t, out(0.06)); mainCornice(t, street);
      const wide: Pt2[] = [[0, 0], [LT, 0], [8.0, -8.05], [-0.5, -8.08]]; for (const [a, b] of [[2, 3], [3, 0]]) t.on(wide[a], wide[b], (s, l) => plain(s, l, 24.6, true, true));
      const w = 28.45, ring = wide; t.run(ring, [[0.0, w - 0.05], [0.04, w], [0.04, w + 0.15], [0.12, w + 0.17], [0.16, w + 0.24], [0.62, w + 0.27], [0.62, w + 0.4], [0.65, w + 0.42], [0.68, w + 0.52], [0.76, w + 0.7], [0.78, w + 0.74], [0.78, TOP + 0.03], [-0.4, TOP + 0.1]], C.cream, true); teeth(t, C.cream, ring, w + 0.01, w + 0.14, 0.04, 0.11, 0.135, true);
      along(t, ring.slice(0, 3), 1.62, 'mb5 lion', w + 0.55, 0.66, (s) => mask(s, C.terra, 0, 0, 0, 0.26, true));
    });
    // names of both streets and arrow of the tea house on the corner
    bluePlate(q, LT - 0.8, 4.62, 0.09, 'Mölker Bastei', '', 0.8);
    q.box('#d9d6cd', LT - 1.32, LT - 0.12, 5.42, 5.8, 0.02, 0.08); letters(q, '#24262a', 'TEEHAUS', LT - 0.72, 5.61, 0.2, 0.082, 1.0, 0.008, true); q.detail(0.04, () => { for (const y of [5.42, 5.77]) q.box('#a63a34', LT - 1.32, LT - 0.12, y, y + 0.03, 0.08, 0.088); });
  },
};
const side: Side = {
  edges: [11, 12, 13, 14, 15, 16, 17, 18, 19], L: LU, xs: [LU / 2], base: [],
  more: (q) => {
    tower(q, LU, 1); bluePlate(q, 0.9, 4.62, 0.09, 'Schottengasse', '', 0.8); bluePlate(q, 0.45, 7.3, 0.09, '9', '', 0.3);
    letters(q, '#e9ece8', 'STARBUCKS', LU / 2, 3.355, 0.15, -0.318, 1.6, 0.01, false);
  },
};
export const t9 = house('moelker', 'T9', { id: 'context-1472', photos: ['commons:Schottengasse 21.JPG', 'commons:Schottengasse 22.JPG'], top: 28.95, wall: M.cream, trim: M.cream, sash: C.sash, foot: C.granite, storeys: [], sides: [front, side] });

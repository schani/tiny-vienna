import type { FrontMember, FrontPlan, FrontRow, Pieces } from '../plan';
import type { Mat, Part, V3, Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { all, curl, ground, type Hole } from './laneKit';
import { from, NONE, place } from './lineKit';

/** Fleischmarkt 6 between Bauernmarkt 24 and Rotgasse 11: a grey house of about 1905 with a round bay and a lantern turret at either corner, cords with beads between its windows, loops under the eaves. */
export const pieces: Pieces = {};
const W = '#bbb7ac', PANEL = '#9b978d', TRIM = '#ada99e', SASH = 'sash#d9d5c8', ZINC = 'metal#8797a0', ZINC2 = 'metal#73828a', GLASS = '#3d474c', TOP = 24.7;
/** foot of the windows of the four upper storeys */
const LO = [9.15, 13.1, 17.0, 20.9], TALL = 2.2;

/** field of rough plaster under a sill: shoulders swing up to an oval shield, the lower corners are cut out */
const field = (p: Part, x: number, y: number): void => stamp(p, 'bk field', x, y, 0, (q) => {
  const o: Pt2[] = [[-0.52, 0], [0.52, 0], [0.52, 0.1], [0.6, 0.14], [0.6, 0.72], [0.52, 0.76], [0.52, 0.92], [0.3, 0.94], [0.22, 1.08], [-0.22, 1.08], [-0.3, 0.94], [-0.52, 0.92], [-0.52, 0.76], [-0.6, 0.72], [-0.6, 0.14], [-0.52, 0.1]];
  q.prism(PANEL, o, 0, 0.012); q.detail(0.05, () => { stroke(q, TRIM, [...o, o[0]], 0.035, 0.02, 1); q.arc(TRIM, 0, 1.06, 0.1, 0.17, 0, 0.06, 0, Math.PI * 2, 14); q.arc(W, 0, 1.06, 0, 0.09, 0, 0.045, 0, Math.PI * 2, 10); for (const s of [-1, 1]) stroke(q, TRIM, [[s * 0.17, 1.05], [s * 0.3, 1.0], [s * 0.36, 0.94]], 0.05, 0.04, 3); });
});
const sill = (p: Part, x: number, y: number, w = 1.42): void => { p.prism(TRIM, [[x - w / 2, y - 0.12], [x - w / 4, y - 0.07], [x + w / 4, y - 0.07], [x + w / 2, y - 0.12], [x + w / 2, y], [x - w / 2, y]], 0, 0.16); p.box('metal#6f7577', x - w / 2 - 0.02, x + w / 2 + 0.02, y, y + 0.02, 0, 0.19); };
/** a pair of thin cords from the loops under the eaves down to a tassel of beads */
const cords = (p: Part, x: number, k: number): void => p.detail(0.04, () => { for (const [dx, y] of [[-0.13, k % 2 ? 13.2 : 16.4], [0.13, k % 2 ? 12.3 : 17.2]]) { p.box(TRIM, x + dx - 0.012, x + dx + 0.012, y, 21.6, 0, 0.025); for (let i = 0; i < 3; i++) p.ball(TRIM, [x + dx, y - 0.05 - i * 0.1, 0.03], [0.04 - i * 0.006, 0.045, 0.035], 5); } });
/** loops of stucco between the windows of the top storey */
const loops = (p: Part, x: number): void => stamp(p, 'bk loops', x, 21.3, 0, (q) => q.detail(0.06, () => {
  for (const s of [-1, 1]) { stroke(q, TRIM, [[s * 0.42, 2.3], [s * 0.16, 2.05], [s * 0.1, 1.6], [s * 0.36, 1.35], [s * 0.42, 1.62], [s * 0.2, 1.78], [-s * 0.12, 1.3], [-s * 0.05, 0.85], [s * 0.3, 0.7], [s * 0.4, 0.95]], 0.05, 0.05, 3); curl(q, TRIM, s * 0.36, 2.16, 0.09, s, 0.02, 0.07); curl(q, TRIM, s * 0.34, 0.92, 0.08, -s, 0.02, 0.07); stroke(q, TRIM, [[s * 0.05, 0.8], [s * 0.2, 0.45], [s * 0.34, 0.5]], 0.045, 0.045, 3); }
  for (let k = 0; k < 4; k++) q.ball(TRIM, [0, 0.55 - k * 0.12, 0.035], [0.05 - k * 0.008, 0.055, 0.035], 5);
}));
/** crossing arcs in a frame, `n` of them side by side */
const arcs = (p: Part, x0: number, x1: number, y0: number, y1: number, n: number): void => p.detail(0.05, () => { const w = (x1 - x0) / n, h = y1 - y0; for (const [a, b] of [[y0 - 0.05, y0], [y1, y1 + 0.05]]) p.box(TRIM, x0, x1, a, b, 0, 0.04); for (let k = 0; k < n; k++) { const x = x0 + w * k; stroke(p, TRIM, [[x, y0], [x + w * 0.3, y0 + h * 0.35], [x + w * 0.7, y0 + h * 0.35], [x + w, y0]], 0.045, 0.03, 3); stroke(p, TRIM, [[x, y1], [x + w * 0.3, y1 - h * 0.35], [x + w * 0.7, y1 - h * 0.35], [x + w, y1]], 0.045, 0.03, 3); stroke(p, TRIM, [[x, y0], [x + w * 0.22, y0 + h * 0.5], [x, y1]], 0.045, 0.03, 3); stroke(p, TRIM, [[x + w, y0], [x + w * 0.78, y0 + h * 0.5], [x + w, y1]], 0.045, 0.03, 3); } });

const LF = 24.87, LR = 21.59, LB = 16.14, CR = 2.19, CB = 1.79;
const FL = place(2, LF, from(2.85, 9, 2.4)), RO = place(0, LR, from(1.35, 8, 2.5)), BA = place(4, LB, from(2.5, 6, 2.4)), KR = place(1, CR, [CR / 2]), KB = place(3, CB, [CB / 2]);
for (const [name, s] of [['bkUpF', FL], ['bkUpR', RO], ['bkUpB', BA]] as const) pieces[name] = (p) => {
  s.xs.forEach((x, k) => { LO.forEach((y, i) => { if (i) { field(p, x, y - 1.36); sill(p, x, y); } }); if (k) { const m = (x + s.xs[k - 1]) / 2; cords(p, m, k); loops(p, m); } });
  for (let k = 0; k + 1 < s.xs.length; k += 2) arcs(p, s.xs[k] + 0.75, s.xs[k + 1] - 0.75, 8.35, 8.75, 2);
};
/** ring of wall, `r` its radius, over an angle that ends within the walls beside it */
const REACH = 118;
const hoop = (p: Part, m: Mat, c: Pt2, r: number, y0: number, y1: number, d: number, up: Mat = m): void => {
  const n = 26, at = (k: number, e: number): Pt2 => { const a = ((-REACH + (2 * REACH * k) / n) * Math.PI) / 180; return [c[0] + Math.sin(a) * e, c[1] + Math.cos(a) * e]; };
  p.curve(() => { for (let k = 0; k < n; k++) { const [a, b] = [at(k, r + d), at(k + 1, r + d)]; p.quad(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); } });
  for (let k = 0; k < n; k++) { const [a, b, u, v] = [at(k, r + d), at(k + 1, r + d), at(k, r), at(k + 1, r)]; p.quad(up, [a[0], y1, a[1]], [b[0], y1, b[1]], [v[0], y1, v[1]], [u[0], y1, u[1]]); p.quad(m, [u[0], y0, u[1]], [v[0], y0, v[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], 0.8); }
};
/** round bay over the corner with three windows in every storey, its shell below and the lantern turret above */
const corner = (p: Part, long: number): void => {
  const r = 1.98, c: Pt2 = [long / 2, -1.02], half = 17.2, at = (a: number, e = r): Pt2 => [c[0] + Math.sin((a * Math.PI) / 180) * e, c[1] + Math.cos((a * Math.PI) / 180) * e];
  for (const w of [-62, 0, 62]) p.on(at(w - half), at(w + half), (q, l) => {
    const wins = LO.map((lo): Win => ({ x: l / 2, w: 1.08, lo, hi: lo + TALL })); q.wall(W, 0, l, 9.0, 24.0, wins, 0, 0.2); for (const v of wins) q.casement(v, -0.17, SASH, 2, 0, GLASS);
    LO.forEach((y, i) => { if (i) { field(q, l / 2, y - 1.36); sill(q, l / 2, y, l + 0.02); } }); arcs(q, 0.06, l - 0.06, 8.4, 8.85, 2);
  });
  const gap = (a0: number, a1: number): void => { const n = Math.ceil((a1 - a0) / 7); p.curve(() => { for (let k = 0; k < n; k++) p.on(at(a0 + ((a1 - a0) * k) / n), at(a0 + ((a1 - a0) * (k + 1)) / n), (q, l) => q.flat(W, 0, l, 9.0, 24.0, 0)); }); };
  gap(-REACH, -62 - half); gap(-62 + half, -half); gap(half, 62 - half); gap(62 + half, REACH);
  for (const [a, k] of [[-31, 0], [31, 1]]) p.on(at(a - 12), at(a + 12), (q, l) => { cords(q, l / 2, k); loops(q, l / 2); });
  p.curve(() => { const n = 26; for (let k = 0; k < n; k++) p.on(at(-REACH + (2 * REACH * k) / n), at(-REACH + (2 * REACH * (k + 1)) / n), (q, l) => q.flat(W, 0, l, 8.1, 9.05, 0)); });
  hoop(p, TRIM, c, r, 7.86, 8.1, 0.16); hoop(p, TRIM, c, r, 8.1, 8.24, 0.08); hoop(p, TRIM, c, r, 8.96, 9.12, 0.12);
  // ribbed shell under the bay
  const prof: Pt2[] = [[0.9, 6.72], [1.25, 6.86], [1.6, 7.1], [1.88, 7.45], [2.06, 7.88]];
  p.lathe(W, prof, c[0], c[1], 40); p.detail(0.07, () => { for (let k = 0; k < 13; k++) { const a = -96 + k * 16; for (let i = 0; i + 1 < prof.length; i++) { const [u, v] = [at(a, prof[i][0] + 0.02), at(a, prof[i + 1][0] + 0.02)]; p.limb(TRIM, [u[0], prof[i][1], u[1]], [v[0], prof[i + 1][1], v[1]], 0.05, 0.055, 5); } } });
  // eaves round the bay
  hoop(p, TRIM, c, r, 23.75, 23.9, 0.1); hoop(p, W, c, r, 24.0, 24.16, 0.24); hoop(p, W, c, r, 24.16, 24.4, 0.5); hoop(p, W, c, r, 24.4, TOP, 0.66, ZINC2);
  // turret: a drum, a bell with ribs, eight columns, a cap and a point
  const y = TOP, [cx, cz] = c, whole = (m: Mat, l: Pt2[], n = 28): void => p.lathe(m, l, cx, cz, n);
  whole(ZINC2, [[2.3, y], [2.3, y + 0.12], [2.12, y + 0.16]]); whole('#8b938c', [[2.12, y + 0.16], [2.08, y + 0.62]]); whole(ZINC2, [[2.2, y + 0.62], [2.2, y + 0.74], [2.04, y + 0.8]]);
  const bell: Pt2[] = [[2.04, y + 0.8], [1.86, y + 1.15], [1.6, y + 1.5], [1.34, y + 1.95], [1.15, y + 2.45], [1.05, y + 2.95]]; whole(ZINC, bell); p.detail(0.05, () => { for (let k = 0; k < 16; k++) { const a = k * 22.5; for (let i = 0; i + 1 < bell.length; i++) { const [u, v] = [at(a, bell[i][0] + 0.005), at(a, bell[i + 1][0] + 0.005)]; p.limb(ZINC2, [u[0], bell[i][1], u[1]], [v[0], bell[i + 1][1], v[1]], 0.026, 0.026, 4); } } });
  whole(ZINC2, [[1.05, y + 2.95], [1.16, y + 3.0], [1.16, y + 3.14], [1.02, y + 3.18], [1.0, y + 3.45], [1.1, y + 3.5], [1.1, y + 3.58], [0, y + 3.6]]);
  for (let k = 0; k < 8; k++) { const [x, z] = at(k * 45 + 22.5, 0.86); p.limb(ZINC, [x, y + 3.58, z], [x, y + 4.95, z], 0.085, 0.07, 8); p.limb(ZINC2, [x, y + 4.9, z], [x, y + 5.02, z], 0.12, 0.12, 8); p.limb(ZINC2, [x, y + 3.58, z], [x, y + 3.72, z], 0.12, 0.1, 8); const [x2, z2] = at(k * 45 + 67.5, 0.86); for (let i = 0; i < 6; i++) { const f = (t: number): V3 => { const s = t / 6; return [x + (x2 - x) * s, y + 4.85 + Math.sin(Math.PI * s) * 0.24, z + (z2 - z) * s]; }; p.limb(ZINC, f(i), f(i + 1), 0.05, 0.05, 5); } }
  whole(ZINC2, [[0.72, y + 5.02], [1.0, y + 5.02], [1.0, y + 5.2], [1.14, y + 5.28], [1.14, y + 5.36], [0.98, y + 5.42]]); whole(ZINC, [[0.98, y + 5.42], [0.92, y + 5.62], [0.74, y + 5.84], [0.42, y + 6.0], [0.24, y + 6.1], [0.2, y + 6.3], [0.27, y + 6.38], [0.2, y + 6.48], [0.14, y + 6.9], [0.1, y + 7.0], [0.17, y + 7.1], [0.1, y + 7.2], [0.03, y + 7.5], [0, y + 7.55]], 16);
};
pieces.bkBayR = (p) => corner(p, CR); pieces.bkBayB = (p) => corner(p, CB);

// ---------------------------------------------------------------- ground floor and the high windows over it
const dark = (x: number, w: number, kind: Hole['kind'], o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.2, hi: 3.1, is: 'shop', kind, m: 'sash#232527', deep: 0.3, ...o });
const LOWW = '#d2d0ca', FOOT = { wall: LOWW, foot: 0.28, footM: '#6d6c69' };
/** white lip over the shops */
const lip = (p: Part, long: number): void => { p.box(LOWW, 0, long, 4.0, 4.16, 0, 0.24, true); p.box('#35373a', 0, long, 3.94, 4.0, 0, 0.2, true); p.box('#b5b2aa', 0, long, 4.16, 4.3, 0, 0.12); };
const boards = (p: Part, list: Array<[number, number, Mat, string?]>): void => { for (const [x, w, m, s] of list) { p.box(m, x - w / 2 + 0.06, x + w / 2 - 0.06, 4.72, 5.72, -0.2, -0.12); if (s) p.detail(0.03, () => p.text('sash#c9c6bf', s, x, 5.1, 0.2, -0.118, 0.003, 6)); } };
pieces.bkLowF = all(ground(LF, 4.0, [dark(2.4, 3.2, 'cinema', { enter: true, lo: 0.04, hi: 3.0 }), dark(5.9, 2.4, 'cinema'), dark(9.3, 2.5, 'bar', { enter: true, lo: 0.04 }), dark(12.6, 2.5, 'bar'), { x: 15.5, w: 1.6, hi: 2.9, is: 'door', m: 'sash#3b3431', leaves: 2, deep: 0.35 }, dark(18.4, 2.4, 'hair'), dark(22.0, 2.5, 'hair', { enter: true, lo: 0.04 })], FOOT), (p) => {
  lip(p, LF); boards(p, [[FL.xs[6], 1.62, '#6a2a2e', 'Toupets'], [FL.xs[7], 1.62, '#6a2a2e', 'Perücken'], [FL.xs[8], 1.62, '#77797a', 'Friseur']]);
  for (const x of [7.5, 11.0, 14.2]) { p.box('marble#5d2322', x - 0.42, x + 0.42, 0.28, 3.4, 0, 0.03); }
  // letters of the cinema on a grid of bars, its board with the films
  p.detail(0.05, () => { for (let k = 0; k < 34; k++) p.box('metal#6d7072', 0.5 + k * 0.2, 0.54 + k * 0.2, 3.3, 3.92, 0.3, 0.33, true); }); p.text('metal#aeb1b2', 'CINE CENTER', 3.9, 3.34, 0.52, 0.34, 0.08, 7.6); for (const x of [0.6, 3.9, 7.1]) p.box('metal#4d5052', x - 0.03, x + 0.03, 3.55, 3.62, 0, 0.32, true);
  p.on([4.3, 0.9], [4.3, 0.1], (q, l) => { q.box('#3a1517', 0, l, 1.5, 3.15, -0.12, 0, true); q.detail(0.03, () => { for (let k = 0; k < 4; k++) { q.box('sash#8c2a2b', 0.04, l - 0.04, 1.56 + k * 0.4, 1.9 + k * 0.4, 0, 0.01); q.text('sash#e4dfd6', ['SAAL 4', 'SAAL 3', 'SAAL 2', 'SAAL 1'][k], l / 2, 1.66 + k * 0.4, 0.13, 0.012, 0.002, 6.2); } }); });
  p.on([4.18, 0.1], [4.18, 0.9], (q, l) => { q.detail(0.03, () => { for (let k = 0; k < 4; k++) { q.box('sash#8c2a2b', 0.04, l - 0.04, 1.56 + k * 0.4, 1.9 + k * 0.4, 0, 0.01); q.text('sash#e4dfd6', ['SAAL 4', 'SAAL 3', 'SAAL 2', 'SAAL 1'][k], l / 2, 1.66 + k * 0.4, 0.13, 0.012, 0.002, 6.2); } }); });
  // sign of the wig maker
  const s = FL.xs[6] + 1.2; p.box('sash#e6e1d2', s - 0.95, s + 0.95, 4.55, 5.75, 0.35, 0.5, true); p.box('sash#a02c2a', s - 0.95, s + 0.95, 4.55, 4.75, 0.5, 0.504); p.detail(0.03, () => { p.text('sash#b4282a', 'K', s - 0.66, 4.98, 0.62, 0.5, 0.006, 6, true); p.text('sash#2c2b2a', 'arglmayer', s + 0.18, 5.1, 0.27, 0.5, 0.006, 5.7); p.text('sash#4a4745', 'Friseur · Perücken · Toupets', s + 0.12, 4.86, 0.1, 0.5, 0.004, 5.3); }); for (const x of [s - 0.7, s + 0.7]) p.box('metal#7b7d7f', x - 0.02, x + 0.02, 5.1, 5.16, 0, 0.36, true);
});
pieces.bkLowB = all(ground(LB, 4.0, [dark(2.4, 3.0, 'hair', { hi: 2.35 }), { x: 7.5, w: 1.25, hi: 2.7, is: 'door', m: 'sash#4e2c28', leaves: 1, deep: 0.25 }], FOOT), (p) => {
  lip(p, LB); const lat = (a: number, b: number, c: number, d: number): void => { p.box('metal#1d1e20', a, b, c, d, 0, 0.05, true); p.detail(0.03, () => { for (let y = c + 0.08; y < d - 0.03; y += 0.09) p.box('metal#36383a', a + 0.03, b - 0.03, y, y + 0.03, 0.05, 0.062); }); };
  lat(0.7, 4.2, 2.45, 3.85); lat(9.6, 11.6, 1.9, 3.85);
  p.box('sash#6b6e6f', 5.7, 9.2, 3.0, 3.85, 0, 0.05); p.box('sash#5b2f2b', 5.7, 9.2, 2.86, 3.0, 0, 0.07); for (const x of [6.8, 8.2]) p.box('sash#5b2f2b', x - 0.08, x + 0.08, 0, 2.9, 0, 0.06); for (const [a, b] of [[5.7, 6.72], [8.28, 9.2]]) p.shop('hair', a, b, 0.3, 2.86, 0.02, { frame: '#5b2f2b', unit: [5.7, 9.2], seed: 0.4 });
  p.detail(0.03, () => { p.text('sash#a33a36', 'K', 6.25, 3.2, 0.46, 0.05, 0.004, 6, true); p.text('sash#a5605a', 'arglmayer', 6.98, 3.3, 0.2, 0.05, 0.004, 5.7); ['Friseur', 'Perücken', 'Toupets'].forEach((s, k) => p.text('sash#a5605a', s, 8.5, 3.6 - k * 0.2, 0.11, 0.05, 0.004, 5.7)); p.box('#2b4a86', 10.0 - 0.8, 10.0 - 0.5, 3.35, 3.65, 0, 0.03); p.text('sash#f0efe9', '24', 9.35, 3.43, 0.15, 0.03, 0.002, 6); });
  boards(p, [[3.0, 1.5, '#6a2a2e', 'Perücken'], [6.6, 1.5, '#77797a', 'Friseur'], [9.2, 1.5, '#77797a'], [11.8, 1.5, '#6a2a2e'], [14.4, 1.5, '#6a2a2e']]); for (const [a, b] of [[4.55, 5.6], [7.55, 8.25], [10.15, 10.85], [12.75, 13.45]]) arcs(p, a, b, 6.6, 6.95, 2);
});
pieces.bkLowR = all(ground(LR, 4.0, [dark(1.9, 2.5, 'generic2'), dark(5.4, 2.5, 'generic2', { enter: true, lo: 0.04 }), { x: 8.6, w: 1.9, hi: 3.0, is: 'gate', m: 'sash#3b3431', leaves: 2, deep: 0.4 }, dark(12.0, 2.5, 'bar'), dark(15.6, 2.5, 'cinema'), dark(19.0, 2.5, 'cinema')], FOOT), (p) => lip(p, LR));
const cornerLow = (long: number, kind: Hole['kind']) => all(ground(long, 4.0, [dark(long / 2, 1.2, kind, { enter: true, lo: 0.04 })], FOOT), (p: Part) => { lip(p, long); arcs(p, 0.15, long - 0.15, 7.0, 7.35, 3); });
pieces.bkLowKR = cornerLow(CR, 'cinema'); pieces.bkLowKB = all(cornerLow(CB, 'hair'), (p) => { p.on([1.6, 0.05], [1.6, 1.75], (q, l) => { q.box('sash#b5302c', 0, l - 0.5, 3.62, 3.95, 0, 0.08, true); q.box('sash#b5302c', l - 0.5, l, 3.55, 4.02, 0, 0.1, true); q.detail(0.03, () => q.text('sash#f0ece4', 'Friseur · Perücken · Toupets', l / 2, 3.72, 0.13, 0.1, 0.004, 5.4)); }); p.on([1.6, 1.75], [1.6, 0.05], (q, l) => q.detail(0.03, () => q.text('sash#f0ece4', 'Friseur · Perücken · Toupets', l / 2, 3.72, 0.13, 0.03, 0.004, 5.4))); });

// ---------------------------------------------------------------- roof: a glazed storey set back behind the eaves, zinc above it
const RING: Pt2[] = [[335.79, -544.72], [350.19, -560.8], [349.82, -562.96], [328.1, -575.07], [326.33, -574.78], [315.59, -562.73], [323.9, -555.31], [329.67, -561.58], [333.07, -558.54], [327.36, -552.22]];
const A: Pt2 = RING[2], Bp: Pt2 = RING[3], U: Pt2 = [(Bp[0] - A[0]) / LF, (Bp[1] - A[1]) / LF], loc = ([x, z]: Pt2): Pt2 => { const [a, b] = [x - A[0], z - A[1]]; return [a * U[0] + b * U[1], a * -U[1] + b * U[0]]; };
/** the outline with every side moved in by its own distance */
const inset = (d: number[]): Pt2[] => { const l = RING.map(loc), n = l.length, s = Math.sign(l.reduce((t, p, i) => t + p[0] * l[(i + 1) % n][1] - l[(i + 1) % n][0] * p[1], 0)), side = l.map((p, i) => { const q = l[(i + 1) % n], h = Math.hypot(q[0] - p[0], q[1] - p[1]), v: Pt2 = [(q[0] - p[0]) / h, (q[1] - p[1]) / h]; return { p: [p[0] - v[1] * d[i] * s, p[1] + v[0] * d[i] * s] as Pt2, v }; }); return side.map((b, i) => { const a = side[(i + n - 1) % n], k = a.v[0] * b.v[1] - a.v[1] * b.v[0], t = ((b.p[0] - a.p[0]) * b.v[1] - (b.p[1] - a.p[1]) * b.v[0]) / k; return [a.p[0] + a.v[0] * t, a.p[1] + a.v[1] * t]; }); };
pieces.bkRoof = (p) => {
  const base = RING.map(loc), one = inset([1.3, 1.3, 1.3, 1.3, 1.3, 0, 0, 0, 0, 0]), two = inset([4.2, 4.2, 4.2, 4.2, 4.2, 0, 1.5, 1.5, 1.5, 0]);
  p.volume(base, TOP - 0.3, TOP - 0.05, '#85888a', null); p.volume(one, 27.75, 27.9, ZINC2, ZINC2); p.volume(two, 27.9, 30.4, ZINC2, ZINC);
  for (let k = 0; k < 5; k++) p.on(one[k], one[k + 1], (q, l) => { const n = Math.max(1, Math.round(l / 1.35)), w: Win[] = Array.from({ length: n }, (_, i) => ({ x: (l * (i + 0.5)) / n, w: l / n - 0.1, lo: 25.35, hi: 27.4 })); q.wall('metal#58685f', 0, l, TOP - 0.1, 27.8, w, 0, 0.08); for (const v of w) q.pane(v, -0.05, 'metal#58685f', 1, 0, 0.05); q.box(ZINC, -0.1, l + 0.1, 27.7, 27.95, -0.1, 0.3, true); });
  // sides against the neighbour and the yard
  for (const k of [5, 9]) p.on(base[k], base[(k + 1) % 10], (q, l) => q.flat('#a7a399', 0, l, 18, 27.9, 0));
  for (const k of [6, 7, 8]) p.on(base[k], base[k + 1], (q, l) => { const n = Math.max(1, Math.round(l / 2.6)), w: Win[] = [1.2, 5.1, ...LO].flatMap((lo) => Array.from({ length: n }, (_, i): Win => ({ x: (l * (i + 0.5)) / n, w: 1.05, lo, hi: lo + 1.9 }))); q.wall('#b0aca1', 0, l, 0, 27.9, w, 0, 0.2); for (const v of w) q.casement(v, -0.16, SASH, 2, 0, GLASS); });
};

const up = { w: 1.08, frame: 0, sill: false, head: 'none', sash: [2, 2] as Pt2 } as const;
const HOUSE: FrontPlan = {
  house: 'context-127', photos: ['commons:Bauernmarkt 18.JPG', 'commons:Bauernmarkt 14.JPG', 'commons:Bauernmarkt 19.JPG', 'commons:Kornhaeuselhof from Fleischmarkt.JPG', 'commons:Wien-Innenstadt, die Rotgasse.JPG'], shop: -1, open: true, bare: from(0, 32, 1), top: TOP, wall: W, trim: TRIM, sashes: SASH, clear: 1.4,
  lines: [
    { edges: from(7, 6, 1), at: RO.at }, { edges: [13], at: KR.at, rows: { 1: { w: 1.1 }, 2: { at: [] }, 3: { at: [] }, 4: { at: [] }, 5: { at: [] } } }, { edges: from(14, 18, 1), at: FL.at }, { edges: [0], at: KB.at, rows: { 1: { w: 1.0 }, 2: { at: [] }, 3: { at: [] }, 4: { at: [] }, 5: { at: [] } } },
    { edges: [1], at: BA.at, rows: { 1: { at: [3.0, 6.6, 9.2, 11.8, 14.4].map((x) => x / LB), w: 1.5 } } }, ...[2, 3, 4, 5, 6].map((e) => ({ edges: [e], at: [0.5], rows: Object.fromEntries(from(0, 6, 1).map((k) => [k, { at: [] }])) })),
  ],
  rows: [NONE, { y: [4.0, 7.86], w: 1.62, lo: 4.65, hi: 7.0, frame: 0, sill: false, head: 'none', sash: [2, 1] }, ...LO.map((lo, k): FrontRow => ({ ...up, y: [[7.86, 11.9, 15.8, 19.7][k], [11.9, 15.8, 19.7, TOP][k]], lo, hi: lo + TALL }))],
  members: [
    { is: 'belt', y: [7.86, 8.24], d: 0.2, line: [0, 2, 4] }, { is: 'belt', y: [8.96, 9.12], d: 0.13, line: [0, 2, 4] }, { is: 'cornice', y: [24.0, TOP], d: 0.7, under: 'none', roof: ZINC2, line: [0, 2, 4] },
    RO.put('bkUpR'), FL.put('bkUpF'), BA.put('bkUpB'), RO.put('bkLowR'), FL.put('bkLowF'), BA.put('bkLowB'), KR.put('bkLowKR'), KB.put('bkLowKB'), KR.put('bkBayR'), KB.put('bkBayB'), FL.put('bkRoof'),
  ] as FrontMember[],
};
export const fronts: FrontPlan[] = [HOUSE];

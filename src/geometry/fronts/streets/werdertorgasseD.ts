import type { Pt2 } from '../../../types';
import { Part, type V3 } from '../../heroes/iconicKit';
import type { FrontPlan, Pieces } from '../plan';
import { none, placed } from './ringKit';

/**
 * Franz-Josefs-Kai 51 with Werdertorgasse 19, a new house that folds in and out: white ledges at every floor, between them brown sheets
 * printed with leaves, some smooth, some set like scales, and open balconies with glass rails; below two storeys of glass between black posts.
 * Places are metres from the corner of the house, along either street. The city has it as three records without the corner, so the corner is drawn here.
 */
const S = 'werdertor', C = { slab: '#cfcfc9', under: '#a9a9a4', skin: '#776e65', leaf: '#958c81', edge: '#4f4740', dark: '#23292d', post: '#1f2427', rail: 'sky#8fa0a3', wood: '#6d5342' };
type Bit = ['P' | 'R' | 'L', number, number, number?];
const B = [7.25, 10.75, 14.25, 17.75, 21.25, 24.7, 28.06], T = 0.3;
const WERD: Bit[][] = [
  [['L', -0.7, 2.6], ['P', 2.6, 7.6], ['R', 7.6, 10.6], ['P', 10.6, 14.7], ['R', 14.7, 17.8], ['P', 17.8, 18.7], ['L', 18.7, 20], ['R', 20, 24.7], ['P', 24.7, 26.5], ['L', 26.5, 28.8], ['R', 28.8, 29.85]],
  [['P', -0.44, 1.1], ['L', 1.1, 6.3], ['P', 6.3, 11.2], ['R', 11.2, 14.3], ['P', 14.3, 18.4], ['R', 18.4, 21.2], ['P', 21.2, 26.3], ['R', 26.3, 29.85]],
  [['R', -0.6, 3.6], ['P', 3.6, 7.5], ['R', 7.5, 10.6], ['P', 10.6, 11.6], ['L', 11.6, 14.7], ['R', 14.7, 17.7], ['P', 17.7, 18.6], ['L', 18.6, 23.9, 22], ['P', 23.9, 25.7], ['L', 25.7, 28.8], ['R', 28.8, 29.85]],
  [['P', -0.44, 1.1], ['L', 1.1, 6.1], ['P', 6.1, 11.2], ['R', 11.2, 14.3], ['P', 14.3, 18.3], ['L', 18.3, 20.5], ['P', 20.5, 25.4], ['L', 25.4, 27.5], ['P', 27.5, 29.85]],
  [['R', -0.6, 3.6], ['P', 3.6, 7.2], ['L', 7.2, 7.7], ['R', 7.7, 10.6], ['P', 10.6, 11.6], ['L', 11.6, 14.7], ['R', 14.7, 17.8], ['P', 17.8, 21.8], ['R', 21.8, 24.7], ['P', 24.7, 29], ['R', 29, 29.85]],
  [['P', -0.44, 4], ['L', 4, 6.3], ['P', 6.3, 8.1], ['L', 8.1, 13.1, 11], ['P', 13.1, 18.3], ['L', 18.3, 20.4], ['P', 20.4, 22.1], ['L', 22.1, 25.4], ['R', 25.4, 28.9], ['P', 28.9, 29.85]],
];
/** right of about 14 m a tree hides the lower floors; there the pattern goes on by the same rule */
const KAI: Bit[][] = [
  [['L', -0.7, 1.9], ['P', 1.9, 3.9], ['L', 3.9, 7], ['R', 7, 9.3], ['P', 9.3, 10.2], ['L', 10.2, 12.8], ['R', 12.8, 15.2], ['P', 15.2, 18.1], ['L', 18.1, 20.5], ['R', 20.5, 23.2], ['P', 23.2, 29.1]],
  [['P', -0.44, 0.9], ['L', 0.9, 3.5], ['R', 3.5, 6.3], ['P', 6.3, 10.1], ['L', 10.1, 12.2], ['P', 12.2, 16], ['R', 16, 19], ['L', 19, 21], ['P', 21, 25], ['R', 25, 29.1]],
  [['R', -0.6, 3.1], ['P', 3.1, 6.9], ['R', 6.9, 9.7], ['P', 9.7, 13.4], ['R', 13.4, 15.8], ['L', 15.8, 18], ['P', 18, 22], ['R', 22, 25], ['P', 25, 29.1]],
  [['P', -0.44, 0.9], ['L', 0.9, 5.5], ['P', 5.5, 7.1], ['L', 7.1, 12, 9.9], ['P', 12, 13.7], ['L', 13.7, 16.9], ['R', 16.9, 18.9], ['P', 18.9, 23], ['R', 23, 26], ['P', 26, 29.1]],
  [['R', -0.6, 3.1], ['P', 3.1, 6.9], ['L', 6.9, 8.8], ['P', 8.8, 11.6], ['L', 11.6, 14.2], ['R', 14.2, 15.6], ['P', 15.6, 17.1], ['L', 17.1, 20.1], ['R', 20.1, 22.3], ['P', 22.3, 29.1]],
  [['P', -0.44, 3.1], ['R', 3.1, 6.3], ['P', 6.3, 10.1], ['L', 10.1, 12.3], ['P', 12.3, 17.1], ['R', 17.1, 19.6], ['P', 19.6, 23.9], ['R', 23.9, 26.5], ['L', 26.5, 27.6], ['R', 27.6, 29.1]],
];
/** folds: place, and how far the ledge stands out there */
const FOLD_W: Pt2[] = [[0, 0.7], [2.2, 0.28], [5.2, 0.75], [8.6, 0.25], [12.1, 0.75], [15.65, 0.25], [19.4, 0.75], [22.8, 0.25], [26.2, 0.75], [29.85, 0.25]];
const FOLD_K: Pt2[] = [[0, 0.7], [2.2, 0.28], [5.7, 0.85], [9, 0.25], [12.4, 0.85], [15.7, 0.25], [19.1, 0.85], [22.4, 0.25], [25.8, 0.85], [29.08, 0.25]];
const COLS_W = [2.4, 6.8, 9.0, 15.8, 20.8, 24.3, 27.4, 29.65], COLS_K = [2.1, 5.8, 8.1, 14.5, 18.6, 20.8, 25.2, 28.85];
const rnd = (a: number, b: number): number => { const k = Math.sin(a * 12.99 + b * 78.23) * 43758.55; return k - Math.floor(k); };
/** one side of the house: which places it draws, and where a place lies on the plan `out` metres before the wall */
interface Side { fold: Pt2[]; from: number; to: number; /** places run to the right */ right: boolean; at: (s: number, out: number) => Pt2; bits: Bit[][]; cols: number[] }
const out = (f: Pt2[], s: number): number => { for (let i = 0; i + 1 < f.length; i++) if (s <= f[i + 1][0]) return f[i][1] + ((f[i + 1][1] - f[i][1]) * (s - f[i][0])) / (f[i + 1][0] - f[i][0]); return f[f.length - 1][1]; };
/** the glass of the lower storeys folds less, so that it stays before the wall */
const low = (f: Pt2[], s: number): number => 0.08 + (out(f, s) - 0.25) * 0.55;
const lowFace = (q: Part, o: Side, a: number, b: number, d: number, draw: (t: Part, l: number) => void): void => { const [l, r] = o.right ? [a, b] : [b, a]; q.on(o.at(l, low(o.fold, l) + d), o.at(r, low(o.fold, r) + d), draw); };
/** cut from a to b at the folds */
const cuts = (o: Side, a: number, b: number): Pt2[] => { const l = Math.max(a, o.from), r = Math.min(b, o.to); if (r - l < 0.02) return []; const c = [l, ...o.fold.map((f) => f[0]).filter((s) => s > l + 0.05 && s < r - 0.05), r]; return c.slice(1).map((v, i) => [c[i], v]); };
/** flat piece from a to b, `d` before (+) or behind (-) the edge of the ledges at its left and right end */
const face = (q: Part, o: Side, a: number, b: number, dl: number, dr: number, draw: (t: Part, l: number) => void): void => { const [l, r] = o.right ? [a, b] : [b, a]; q.on(o.at(l, out(o.fold, l) + dl), o.at(r, out(o.fold, r) + dr), draw); };
const leaves = (t: Part, l: number, y0: number, y1: number, seed: number): void => t.detail(0.1, () => { const n = Math.round((y1 - y0) * l * 13), X = (v: number): number => Math.max(0, Math.min(l, v)); for (let k = 0; k < n; k++) { const h = 0.17 + 0.09 * rnd(k, seed + 3), y = y0 + 0.2 + ((k + rnd(seed, k)) * (y1 - y0 - 0.5)) / n, x = l * rnd(seed + 5, k * 1.3), a = (rnd(k + 2, seed) - 0.5) * 2.5, w = 0.045 + 0.03 * rnd(seed + 9, k), ux = Math.sin(a), uy = Math.cos(a), P = (u: number, v: number): V3 => [X(x + ux * u - uy * v), y + uy * u + ux * v, 0.004]; t.quad(C.leaf, P(-h, 0), P(-h * 0.1, -w), P(h, 0), P(-h * 0.1, w)); } t.box(C.leaf, l - 0.03, l, y0, y1, 0, 0.005); });
const skin = (q: Part, o: Side): void => {
  o.bits.forEach((row, i) => { const y0 = B[i], y1 = B[i + 1] - T; for (const [kind, a, b, wall] of row) {
    if (kind === 'L') {
      const l = Math.max(a, o.from, 0), r = Math.min(b, o.to); if (r - l < 0.02) continue; const [L, R] = o.right ? [l, r] : [r, l], w = r - l, n = Math.max(1, Math.round(w / 1.35));
      q.on(o.at(L, 0.05), o.at(R, 0.05), (t) => { for (let k = 0; k < n; k++) t.pane({ x: ((k + 0.5) * w) / n, w: w / n, lo: y0 + 0.05, hi: y1 - 0.05 }, 0, 'sash#2a2f32', 1, 1, 0.07, '#3a474b'); });
      const cheek = (s: number): void => { const d = out(o.fold, s) - 0.14, p = o.at(s, 0), u = o.at(s, d), v: V3[] = [[p[0], y0, p[1]], [u[0], y0, u[1]], [u[0], y1, u[1]], [p[0], y1, p[1]]]; q.quad(C.wood, v[0], v[1], v[2], v[3]); q.quad(C.wood, v[3], v[2], v[1], v[0]); };
      if (a > 0 && a >= o.from) cheek(a); if (b <= o.to) cheek(b); if (wall && wall > o.from && wall < o.to) cheek(wall);
      for (const [c, d] of cuts(o, a, b)) face(q, o, c, d, -0.12, -0.12, (t, len) => { t.flat(C.rail, 0, len, y0 + 0.1, y0 + 1.16, 0); t.quad(C.rail, [len, y0 + 0.1, -0.02], [0, y0 + 0.1, -0.02], [0, y0 + 1.16, -0.02], [len, y0 + 1.16, -0.02], 0.8); t.box('metal#b4b8b8', 0, len, y0 + 1.14, y0 + 1.18, -0.03, 0.01); t.box(C.dark, 0, len, y0, y0 + 0.12, -0.05, 0.01); });
      continue;
    }
    const step = kind === 'P' ? 0.62 : 0.46;
    for (const [c, d] of cuts(o, a, b)) { const n = Math.max(1, Math.round((d - c) / step)); for (let k = 0; k < n; k++) { const u = c + ((d - c) * k) / n, v = c + ((d - c) * (k + 1)) / n, near = kind === 'R' ? -0.06 : -0.14, far = kind === 'R' ? -0.2 : -0.14;
      face(q, o, u, v, far, near, (t, l) => { t.flat(C.skin, 0, l, y0, y1, 0); leaves(t, l, y0, y1, u * 3.1 + i * 7.7); if (kind === 'R') { t.quad(C.edge, [l, y0, 0], [l, y0, -0.16], [l, y1, -0.16], [l, y1, 0]); t.quad(C.edge, [l, y1, 0], [l, y1, -0.16], [l, y0, -0.16], [l, y0, 0]); } t.detail(0.06, () => t.box('#d3d3ce', 0, l - 0.03, y1 - 0.09, y1 - 0.05, 0, 0.03)); }); } }
  } });
  // black posts and glass of the two lower storeys, folded like the ledges
  const lim = o.cols.filter((s) => s > o.from - 0.2 && s < o.to + 0.2); for (const s of lim) { const p = Math.min(o.to - 0.17, Math.max(o.from + 0.17, s)); lowFace(q, o, p - 0.17, p + 0.17, 0, (t, l) => t.box(C.post, 0, l, -0.8, B[0] - T, -0.2, 0.2)); }
};
/** two storeys of glass between places a and b */
const glass = (q: Part, o: Side, a: number, b: number, kind: 'pharmacy' | 'generic' | 'steel' | null, unit: Pt2 = [a, b], seed = 5): void => { for (const [c, d] of cuts(o, a, b)) lowFace(q, o, c, d, 0, (t, l) => {
  const top = B[0] - T, F = C.post; if (kind === 'steel') { t.box('#1b2023', 0, l, -0.8, 3.72, -0.05, 0); t.detail(0.04, () => { for (let k = 1; k < l / 0.55; k++) t.box('#0f1214', k * 0.55 - 0.01, k * 0.55 + 0.01, 0, 3.72, 0, 0.004); }); }
  else if (kind) { t.box(F, 0, l, -0.8, 0.32, -0.05, 0.05); t.shop(kind, 0, l, 0.32, 2.72, 0, { frame: C.post, seed, unit: o.right ? [unit[0] - c, unit[1] - c] : [d - unit[1], d - unit[0]] }); if (kind === 'pharmacy') t.flat('#8b9190', 0.08, l - 0.08, 0.36, 0.78, 0.012); t.box(F, 0, l, 2.72, 2.9, -0.05, 0.06); const n = Math.max(1, Math.round(l / 1.3)); for (let k = 0; k < n; k++) t.pane({ x: ((k + 0.5) * l) / n, w: l / n, lo: 2.9, hi: 3.66 }, 0, 'sash#1f2427', 1, 1, 0.08, '#36444a'); t.box(F, 0, l, 3.62, 3.76, -0.05, 0.08); }
  t.box('#17191b', 0, l, 3.72, 4.66, -0.05, 0.06); t.detail(0.03, () => { const n = Math.round(l / 0.42); for (let k = 0; k < n; k++) for (const y of [3.98, 4.38]) t.flat('#cfcfca', ((k + 0.5) * l) / n - 0.025, ((k + 0.5) * l) / n + 0.025, y - 0.025, y + 0.025, 0.064); });
  { const n = Math.max(1, Math.round(l / 1.5)); for (let k = 0; k < n; k++) t.pane({ x: ((k + 0.5) * l) / n, w: l / n, lo: 4.66, hi: top }, 0.005, 'sash#1f2427', 1, 1, 0.05, '#2e3b41'); } t.flat('sky#5f7075', 0, l, 4.66, 6.1, 0.07); t.box('metal#b4b8b8', 0, l, 6.08, 6.12, 0.05, 0.09); t.box(F, 0, l, top - 0.22, top, -0.1, 0.06); }); };
/** the sign of the chemists: a red A with bowl and snake, a green cross beside it */
const sign = (q: Part, o: Side, s: number): void => face(q, o, s - 0.72, s + 0.72, 0.02, 0.02, (t, l) => {
  const x = l / 2, r = '#ab2f37', z = 0.13; t.box('#dfdeda', 0, l, 3.02, 4.46, -0.12, 0.12); t.box('iron#33383b', x - 0.05, x + 0.05, 3.2, 4.2, -0.7, -0.12); t.box(C.dark, 0.02, l - 0.02, 3.0, 3.03, -0.1, 0.1);
  t.detail(0.05, () => { const y = 3.02, line = (p: Pt2[], w: number): void => { for (let k = 0; k + 1 < p.length; k++) { const [a, b] = [p[k], p[k + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / d) * w, ny = ((b[0] - a[0]) / d) * w; t.quad(r, [x + a[0] + nx, y + a[1] + ny, z], [x + a[0] - nx, y + a[1] - ny, z], [x + b[0] - nx, y + b[1] - ny, z], [x + b[0] + nx, y + b[1] + ny, z]); } };
    line([[-0.02, 1.0], [0.04, 1.2], [0.2, 1.28], [0.32, 1.16], [0.26, 1.02], [0.12, 0.72], [-0.02, 0.4], [-0.16, 0.2], [-0.32, 0.14], [-0.44, 0.24], [-0.38, 0.38], [-0.2, 0.42], [0.55, 0.42]], 0.055); line([[0.32, 0.14], [0.32, 0.78]], 0.065); line([[0.16, 0.14], [0.48, 0.14]], 0.045); line([[0.17, 0.86], [0.47, 0.86]], 0.05); line([[0.24, 0.76], [0.4, 0.76]], 0.04); t.flat('#3f7a58', x - 0.56, x - 0.2, y + 0.66, y + 0.78, z); t.flat('#3f7a58', x - 0.44, x - 0.32, y + 0.54, y + 0.9, z + 0.001); });
});
const HW = 29.84, Z = 0.73;
const W: Side = { fold: FOLD_W, from: 0, to: 29.85, right: false, at: (s, d) => [HW - s, Z + d], bits: WERD, cols: COLS_W };
/** the first two metres of the quay, seen from the wall in the Werdertorgasse */
const K0: Side = { fold: FOLD_K, from: 0, to: 2.2, right: true, at: (s, d) => [HW + d, Z - s], bits: KAI, cols: COLS_K };
const K: Side = { ...K0, from: 2.2, to: 29.08, at: (s, d) => [s - 2.02, d], cols: COLS_K.slice(1) };
const ledges = (q: Part, pts: Pt2[]): void => { for (const [i, y] of B.entries()) { q.run(pts, [[-1.35, y - T], [-0.03, y - T], [0, y - T + 0.03], [0, y - 0.02], [-0.03, y], [-1.35, y + 0.005]], [C.under, C.slab, C.slab, C.slab, C.slab]); if (i === B.length - 1) { q.run(pts, [[-0.34, y], [-0.32, y + 1.02]], C.rail); q.run(pts, [[-0.38, y + 1.02], [-0.34, y]], C.rail); q.run(pts, [[-0.38, y + 1.0], [-0.3, y + 1.0], [-0.3, y + 1.05], [-0.38, y + 1.05]], 'metal#b4b8b8'); } } };
const edge = (o: Side, rev = false): Pt2[] => { const c = [o.from, ...o.fold.map((f) => f[0]).filter((s) => s > o.from + 0.01 && s < o.to - 0.01), o.to].map((s) => o.at(s, out(o.fold, s))); return rev ? c.reverse() : c; };
const sideW = (q: Part): void => {
  const corner: Pt2 = [HW + 0.7, Z + 0.7]; ledges(q, [...edge(W, true).slice(0, -1), corner, ...edge(K0).slice(1)]); skin(q, { ...W, from: -1 }); skin(q, { ...K0, from: -1 });
  // dark slit where the sheets of both streets meet
  for (const [i, y] of B.slice(0, 6).entries()) if (i) { const s = i % 2 ? -0.44 : -0.6, a = W.at(s, out(FOLD_W, s) - 0.16), b = K0.at(s, out(FOLD_K, s) - 0.16); q.quad('#20272d', [a[0], y, a[1]], [b[0], y, b[1]], [b[0], B[i + 1] - T, b[1]], [a[0], B[i + 1] - T, a[1]]); }
  glass(q, W, 2.4, 6.8, 'pharmacy', [0, 9], 5); glass(q, W, 6.8, 9.0, 'pharmacy', [0, 9], 5); glass(q, W, 9.0, 15.8, 'generic', [9, 15.8], 9); glass(q, W, 15.8, 29.85, 'steel');
  // the entrance of the chemists cuts the corner under a box of glass
  const p = W.at(2.4, low(FOLD_W, 2.4)), r = K0.at(2.1, low(FOLD_K, 2.1)), top = B[0] - T, up: Pt2[] = [p, [HW + 0.38, Z + 0.38], r];
  q.on(p, r, (t, l) => { const c = l / 2, g = 0.82; t.box(C.post, 0, l, -0.8, 0.05, -0.05, 0.05); t.shop('pharmacy', c - g, c + g, 0.05, 2.62, -0.02, { frame: C.post, door: true, seed: 5, unit: [-7, l + 12] }); for (const s of [-1, 1]) { const a = s < 0 ? 0 : c + g, b = s < 0 ? c - g : l; if (b - a < 0.1) continue; t.shop('pharmacy', a, b, 0.05, 2.62, -0.02, { frame: C.post, seed: 5, unit: [-7, l + 12] }); t.flat('#8b9190', a + 0.08, b - 0.08, 0.12, 1.86, 0.0); } t.box(C.post, 0, l, 2.62, 2.8, -0.05, 0.05); t.box('sky#4f625c', 0.12, l - 0.12, 2.8, 3.56, 0, 0.06); t.text('#c9cdc6', 'APOTHEKE AM WERDERTOR', c, 3.0, 0.13, 0.062, 0.004); });
  for (const [i, [a, b]] of ([[up[0], up[1]], [up[1], up[2]]] as [Pt2, Pt2][]).entries()) q.on(a, b, (t, l) => { t.box('#17191b', 0, l, 3.62, 4.66, -0.05, 0.06); t.detail(0.03, () => { for (let k = 0; k < 5; k++) for (const y of [3.98, 4.38]) t.flat('#cfcfca', ((k + 0.5) * l) / 5 - 0.025, ((k + 0.5) * l) / 5 + 0.025, y - 0.025, y + 0.025, 0.064); }); t.pane({ x: l / 2, w: l, lo: 4.66, hi: top }, -0.1, 'sash#1f2427', 2, 1, 0.07, '#2e3b41'); t.flat('sky#5f7075', 0, l, 4.66, 6.1, 0.04); t.box('metal#b4b8b8', 0, l, 6.08, 6.12, 0.02, 0.06); t.box(C.post, 0, l, top - 0.22, top, -0.1, 0.06); if (i) t.box(C.post, -0.05, 0.05, 3.62, top, -0.02, 0.08); });
  q.tri(C.post, [up[0][0], 3.62, up[0][1]], [up[2][0], 3.62, up[2][1]], [up[1][0], 3.62, up[1][1]], 0.7); sign(q, W, 7.9);
  // the way into the house and a lit strip beside it
  lowFace(q, W, 16.3, 17.1, 0.01, (t, l) => { t.pane({ x: l / 2, w: l, lo: 0.05, hi: 3.6 }, 0.01, 'sash#1f2427', 1, 1, 0.07, '#3d5450'); });
};
const sideK = (q: Part): void => { ledges(q, edge({ ...K, from: 2.12 })); skin(q, K); glass(q, K, 2.2, 5.8, 'pharmacy', [0, 14.5], 5); glass(q, K, 5.8, 8.1, 'pharmacy', [0, 14.5], 5); glass(q, K, 8.1, 14.5, 'pharmacy', [0, 14.5], 5); glass(q, K, 14.5, 20.8, 'generic', [14.5, 29], 6); glass(q, K, 20.8, 29.08, 'generic', [14.5, 29], 6); sign(q, K, 6.95); lowFace(q, K, 8.5, 10.6, 0.02, (t, l) => t.text('#d3d3cd', 'APOTHEKE', l / 2, 2.3, 0.24, 0.03, 0.02)); };
// the wall behind the ledges begins over the shop windows, whose rooms lie behind it
const rows: FrontPlan['rows'] = [none, { y: [2.9, B[6]], at: [] }], same = { photos: ['commons:Franz-Josefs-Kai 51 Wien 01.jpg', 'commons:Franz-Josefs-Kai 51 Wien 02.jpg'], shop: -1, open: true, top: B[6], wall: C.dark, trim: C.slab, rows };
export const frontsD: FrontPlan[] = [
  { ...same, house: 'context-2287', lines: [{ edges: [4], at: [] }, { edges: [5], at: [] }], members: placed(S, [['No19', 0]]) },
  { ...same, house: 'context-2289', lines: [{ edges: [2, 3, 4, 5], at: [] }], members: [] },
  { ...same, house: 'context-2285', lines: [{ edges: [3, 4, 5, 6, 7, 8, 9, 10], at: [] }], members: placed(S, [['Kai51', 0]]) },
];
export const werdertorD: Pieces = { werdertorNo19: sideW, werdertorKai51: sideK };

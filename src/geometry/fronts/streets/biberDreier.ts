import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { jamb, sillOn, sprigs } from './biberTrim';
import { storeyWall, type Win } from './biberWall';
import { ashlar } from './boesKit';
import { letters, type Hole } from './herrengassePieces';
import { house, pipe } from './viertelKit';

/** Predigergasse 3 (about 1870): the only photograph shows it as a narrow strip behind no. 5, with ledges at the same heights, plaster like it and eaves of the same height. The rest is inferred: an ordinary front of its time, five axes and a side of two, jointed ground floor. See photos.md. */

const W: Mat = '#b0a793', T: Mat = '#a49c8c', S: Mat = '#bfb8a9', G: Mat = '#aaa292', J: Mat = '#7f786a', D: Mat = 'sash#d9d8d0', LEAD: Mat = 'metal#5f6463', FOOT: Mat = '#8b867b', TAN = 0.48;
const F: Array<[number, number]> = [[5.2, 7.25], [9.15, 11.3], [13.3, 15.35], [17.3, 19.2], [21.2, 22.85]], Y = [4.2, 8.2, 12.75, 16.8, 20.7, 24.0], w = 1.14;
const face = (q: Part, L: number, X: number[], gate: number, l: number, r: number, seed: number): void => {
  const run = (rows: Array<[number, number, number, Mat]>): void => { for (const [y0, y1, d, m] of rows) q.box(m, -d * l, L + d * r, y0, y1, 0, d, true); };
  const low = X.map((x, i): Win => (i === gate ? { x, w: 1.5, lo: -0.6, hi: 3.35 } : { x, w: 1.1, lo: 1.35, hi: 3.15 })); q.wall(G, 0, L, -0.9, 4.2, low, 0, 0.32); ashlar(q, J, 0, L, low.map((v): Hole => ({ ...v, as: 'none' })), 0.92, 3.95, 0.43);
  for (const [i, v] of low.entries()) { const h = v.w / 2; q.prism(S, [[v.x - 0.13, v.hi - 0.02], [v.x + 0.13, v.hi - 0.02], [v.x + 0.18, v.hi + 0.42], [v.x - 0.18, v.hi + 0.42]], 0, 0.07); if (i !== gate) { q.casement(v, -0.22, D, 2, 2); q.box(i % 2 ? '#c5c3bb' : '#bdb9ae', v.x - h + 0.06, v.x + h - 0.06, v.lo + 0.06, v.lo + 0.95, -0.2, -0.19); sillOn(q, S, v.x, h + 0.1, v.lo, 0.12); continue; }
    q.box('#8f8b83', v.x - h, v.x + h, -0.9, 0.04, -0.5, 0.06); const m: Mat = 'sash#4a4038', p: Mat = 'sash#574b41', z = -0.3; q.box(m, v.x - h, v.x + h, 0.04, 2.5, z - 0.05, z); q.box(p, v.x - h, v.x + h, 2.48, 2.6, z, z + 0.09); q.casement({ ...v, lo: 2.6 }, z, p, 3, 0); for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.62], [0.76, 1.5], [1.64, 2.36]]) { q.box(p, v.x + s * h * 0.5 - 0.27, v.x + s * h * 0.5 + 0.27, a, b, z, z + 0.035); q.box(m, v.x + s * h * 0.5 - 0.2, v.x + s * h * 0.5 + 0.2, a + 0.07, b - 0.07, z + 0.035, z + 0.042); } q.box(p, v.x - 0.035, v.x + 0.035, 0.04, 2.48, z, z + 0.06); q.ball('metal#a58d52', [v.x + 0.11, 1.12, z + 0.09], 0.04, 6); jamb(q, S, v.x, h, 0, v.hi, 0.16, 0.06); }
  let x = -0.08 * l; for (const [a, b] of [...(gate < 0 ? [] : [[X[gate] - 0.93, X[gate] + 0.93]]), [L + 0.08 * r, L + 9]]) { if (a > x) q.box(FOOT, x, a, -0.9, 0.6, 0, 0.08, true); x = b; }
  for (let k = 0; k < 5; k++) storeyWall(q, k ? W : G, D, 0, L, Y[k], Y[k + 1], X.map((x): Win => ({ x, w, lo: F[k][0], hi: F[k][1] })), { seed: seed + k * 3 }); ashlar(q, J, 0, L, X.map((x): Hole => ({ x, w: w + 0.3, lo: F[0][0], hi: F[0][1], as: 'none' })), 5.35, 7.9, 0.43);
  run([[4.2, 4.34, 0.14, S], [4.34, 4.46, 0.22, S], [4.46, 4.48, 0.24, LEAD], [8.02, 8.14, 0.12, T], [8.14, 8.26, 0.25, T], [8.26, 8.29, 0.27, LEAD], [12.78, 12.9, 0.08, T], [12.98, 13.12, 0.15, T], [20.62, 20.76, 0.07, T], [20.88, 21.02, 0.19, T], [21.02, 21.05, 0.21, LEAD], [23.42, 23.52, 0.08, S], [24.0, 24.12, 0.16, T], [24.44, 24.64, 0.6, S], [24.64, 24.7, 0.66, LEAD]]); q.box(W, 0, L, 24.0, 24.44, -0.1, 0.1); const n = Math.round(L / 0.77); for (let k = 0; k < n; k++) bracket(q, T, ((k + 0.5) * L) / n, 24.02, 24.44, 0.1, 0.44, 0.17);
  for (const x of X) { const h = w / 2; for (const k of [0, 1, 2, 3, 4]) { jamb(q, k ? T : S, x, h, ...F[k], 0.14, 0.06); sillOn(q, T, x, h + 0.17, F[k][0], 0.13); }
    q.box(T, x - h - 0.12, x + h + 0.12, 11.46, 11.74, 0, 0.05); for (const s of [-1, 1]) bracket(q, S, x + s * (h + 0.06), 11.44, 11.76, 0, 0.2, 0.13); q.box(S, x - h - 0.27, x + h + 0.27, 11.76, 11.86, 0, 0.26, true); q.box(LEAD, x - h - 0.29, x + h + 0.29, 11.86, 11.89, 0, 0.28); q.prism(S, [[x - h - 0.24, 11.89], [x + h + 0.24, 11.89], [x, 12.24]], 0, 0.14); q.box(S, x - h - 0.02, x + h + 0.02, 8.5, 8.95, 0, 0.04);
    q.box(S, x - h - 0.22, x + h + 0.22, 15.62, 15.72, 0, 0.17, true); q.box(S, x - h - 0.28, x + h + 0.28, 15.72, 15.8, 0, 0.24, true); sprigs(q, S, x, 15.57, 0.8, 0.16, 0.04); q.box(S, x - h - 0.17, x + h + 0.17, 19.42, 19.52, 0, 0.13, true); }
  for (const x of [0.24, L - 0.24]) q.box(T, x - 0.2, x + 0.2, 8.3, 20.6, 0, 0.05);
};
export const Prediger3 = house({
  key: 'prediger3', house: 'context-2937', photos: ['commons:Wien 01 Predigergasse a.jpg'], top: 24.7, foot: -0.9, wall: W, trim: T, base: G, sashes: D,
  sides: [
    { edges: [8], L: 5.11, x: [], draw: (q, L) => { face(q, L, [1.45, 3.75], -1, 0, TAN, 2); pipe(q, 0.13, 24.0, '#8d887c'); } },
    { edges: [0], L: 13.86, x: [], draw: (q, L) => { face(q, L, [1.6, 4.26, 6.93, 9.6, 12.26], 0, TAN, 0, 1); q.box('#25305c', 2.62, 2.94, 2.3, 2.6, 0, 0.035); letters(q, '#e8e8e4', '3', 2.78, 2.45, 0.17, 0.037, 0.2, 0.003, true); } },
  ],
  rows: [], members: [],
});

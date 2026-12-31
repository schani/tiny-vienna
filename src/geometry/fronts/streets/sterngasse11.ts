import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { GLASS } from './councilKit';
import { chance, type Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { ledge } from './marcaurel5';
import { side } from './seitenstettenhof';
import { oldPlate } from './nameplate';
import { acan, knob, volute } from './vorlaufhofParts';
import { wide } from './wollzeileOdd';

/** Sterngasse 11: white house of seven axes between giant pilasters, with a flat new storey over its cornice. See sterngasse11.photos.md. */
export const pieces: Pieces = {};
type V3 = [number, number, number];
const WALL = '#cdcbc8', LOW = '#c9c7c5', TRIM = '#cfcdc9', JOINT = '#8d8a87', PLINTH = '#7c7e7f', RELIEF = '#97918a', LEAD: Mat = 'sash#5f6264', GUTTER: Mat = 'metal#747e7c', SLAB: Mat = 'sash#76736f', GREEN: Mat = 'sash#2b4237', BLUE: Mat = 'sash#2a4149', PALE: Mat = 'sash#3b5a44';
const L = 23, AX = [2.33, 5.72, 8.41, 11.51, 14.62, 17.28, 20.51], W = [1.53, 1.23, 1.23, 1.23, 1.23, 1.23, 1.45], U = [1.45, 1.13, 1.13, 1.13, 1.13, 1.13, 1.45], PX = [0.65, 4.06, 7.08, 9.95, 13.03, 15.92, 18.86, 22.05];
const S1 = { lo: 5.66, hi: 7.97 }, S2 = { lo: 9.8, hi: 12.36 }, S3 = { lo: 14.46, hi: 16.76 }, S4 = { lo: 18.7, hi: 20.82 }, S5 = { lo: 22.55, hi: 24.82 }, IN = -0.28;

export const win = (g: Part, x: number, w: number, { lo, hi }: { lo: number; hi: number }, cross: number, m: Mat, seed: number): void => {
  const t = lo + (hi - lo) * cross, e = w / 2; g.pane({ x, w, lo, hi }, IN, m, 1, 1, 0.075, GLASS); g.box(m, x - e, x + e, t - 0.05, t + 0.05, IN, IN + 0.075); g.box(m, x - 0.05, x + 0.05, lo, hi, IN, IN + 0.05); const c = chance(seed, 5);
  if (c < 0.3) { const y = lo + 0.07 + (t - lo) * (0.1 + 0.5 * chance(seed, 9)); g.flat('sash#bdbdb8', x + 0.05, x + e - 0.07, y, t - 0.05, IN + 0.01); g.detail(0.02, () => { for (let k = y + 0.05; k < t - 0.06; k += 0.07) g.flat('sash#9c9c98', x + 0.05, x + e - 0.07, k, k + 0.012, IN + 0.014); }); if (c < 0.15) g.flat('sash#b9b9b4', x - e + 0.07, x - 0.05, lo + 0.07, t - 0.05, IN + 0.01); }
  else for (const s of [-1, 1]) if (chance(seed, s + 11) < 0.55) g.flat('sash#bcbbb6', s < 0 ? x - e + 0.07 : x + e - 0.07 - w * 0.17, s < 0 ? x - e + 0.07 + w * 0.17 : x + e - 0.07, lo + 0.07, t - 0.05, IN + 0.01);
};
/** moulding that steps out round every pilaster */
const bend = (d: number, e: number): Pt[] => { const p: Pt[] = [[0, 0]]; for (const x of PX) p.push([Math.max(0.02, x - e), 0], [Math.max(0.02, x - e), d], [Math.min(L - 0.02, x + e), d], [Math.min(L - 0.02, x + e), 0]); p.push([L, 0]); return p; };
const straight: Pt[] = [[0, 0], [L, 0]];
/** small moulding of its own with ends going back to the wall */
export const cap = (g: Part, a: number, b: number, prof: Pt[], m: Mat): void => ledge(g, [[a, -0.02], [a, 0], [b, 0], [b, -0.02]], prof, m, [false, false]);
/** band along a curve in the plane of the wall, `t` thick downwards, out to `d` */
export const band = (q: Part, m: Mat, top: Pt[], y: number, t: number, d: number): void => { for (let i = 0; i + 1 < top.length; i++) { const [[a, u], [b, v]] = [top[i], top[i + 1]], p = (x: number, h: number, z: number): V3 => [x, h + y, z]; q.quad(m, p(a, u - t, d), p(b, v - t, d), p(b, v, d), p(a, u, d)); q.quad(m, p(a, u, d), p(b, v, d), p(b, v, 0), p(a, u, 0)); q.quad(m, p(a, u - t, 0), p(b, v - t, 0), p(b, v - t, d), p(a, u - t, d)); } const [a, u] = top[0], [b, v] = top[top.length - 1]; q.quad(m, [a, u - t + y, 0], [a, u - t + y, d], [a, u + y, d], [a, u + y, 0]); q.quad(m, [b, v - t + y, d], [b, v - t + y, 0], [b, v + y, 0], [b, v + y, d]); };
/** hood swung up in the middle; the wide one on two hanging scrolls */
const brow = (g: Part, x: number, big: boolean): void => stamp(g, `s11 brow ${big}`, x, 0, 0, (q) => {
  const e = big ? 1.12 : 0.85, c = big ? 0.56 : 0.44, end = big ? 13.25 : 13.1, rise = big ? 0.4 : 0.2, half: Pt[] = [[e, 0], [c + 0.1, 0.05], [c, big ? 0.13 : 0.06], ...[0.82, 0.6, 0.38, 0.18].map((t): Pt => [c * t, (big ? 0.13 : 0.06) + (rise - (big ? 0.13 : 0.06)) * Math.sqrt(1 - t * t)])], top: Pt[] = [...half.map(([u, v]): Pt => [-u, v]), [0, rise], ...[...half].reverse()];
  const cut = (k: number): Pt[] => top.map(([u, v]) => [u * (1 - k), v]); q.curve(() => { band(q, LEAD, top, end + 0.012, 0.014, big ? 0.245 : 0.205); band(q, TRIM, top, end, 0.06, big ? 0.24 : 0.2); band(q, TRIM, cut(0.03), end - 0.06, 0.09, big ? 0.17 : 0.14); band(q, TRIM, cut(0.07), end - 0.15, 0.1, big ? 0.09 : 0.07); });
  if (big) for (const s of [-1, 1]) { volute(q, TRIM, s * 0.98, 12.9, 0.11, s, 0.02, 0.13, 6); volute(q, TRIM, s * 0.99, 12.52, 0.08, -s, 0.02, 0.09, 6); q.limb(TRIM, [s * 1.0, 12.86, 0.05], [s * 1.0, 12.5, 0.04], 0.05, 0.03, 5); acan(q, TRIM, s * 0.99, 12.14, 0.32, 0.13, 0.01, 0.05); }
  else q.box(TRIM, -0.76, 0.76, 12.56, 12.6, 0, 0.03);
});
/** interlaced rings, large and small in turn, in the parapet under a window */
const rings = (g: Part, x: number, big: boolean): void => stamp(g, `s11 rings ${big}`, x, 0, 0, (q) => {
  const e = big ? 0.97 : 0.74, n = big ? 7 : 5, s = (2 * e) / (big ? 7.6 : 5.7), w = big ? 1.28 : 1.07; q.flat(RELIEF, -e, e, 9.02, 9.6, 0.004); for (const u of [-1, 1]) { const [a, b] = u < 0 ? [-e - 0.22, -e] : [e, e + 0.22]; q.box(WALL, a, b, 8.78, 9.74, 0, 0.055); } q.box(WALL, -e, e, 8.78, 9.03, 0, 0.055); q.box(WALL, -e, e, 9.6, 9.74, 0, 0.055); q.box(LEAD, -w, w, 9.74, 9.79, 0, 0.1);
  let c = -e + (big ? 0.36 : 0.7) * s; for (let k = 0; k < n; k++) { const large = (k % 2 === 0) !== big, r = large ? 0.2 : 0.12, h = large ? 0.25 : 0.17, N = large ? 10 : 8; for (const [f0, f1, d] of [[0.72, 1.12, 0.04], [0.42, 0.6, 0.03]]) for (let i = 0; i < N; i++) { const t = (i * 2 * Math.PI) / N, v = ((i + 1) * 2 * Math.PI) / N, p = (f: number, a: number): V3 => [c + Math.cos(a) * r * f, 9.31 + Math.sin(a) * h * f, d]; q.quad(TRIM, p(f0, t), p(f1, t), p(f1, v), p(f0, v)); } if (k + 1 < n) { const m = c + s * 0.56; for (const y of [9.06, 9.55]) knob(q, TRIM, [m, y, 0.02], [0.05, 0.035, 0.03], 5); } c += s * 1.12; }
});
const capital = (g: Part, x: number): void => stamp(g, 's11 cap', x, 16.1, 0.05, (q) => {
  q.box(TRIM, -0.45, 0.45, 0, 0.06, -0.04, 0.06); q.box(TRIM, -0.4, 0.4, 0.06, 0.74, -0.04, 0.03); q.curve(() => band(q, TRIM, [[-0.5, 0.87], [-0.36, 0.82], [-0.18, 0.79], [0, 0.78], [0.18, 0.79], [0.36, 0.82], [0.5, 0.87]], 0, 0.09, 0.15));
  for (const s of [-1, 1]) { volute(q, TRIM, s * 0.33, 0.55, 0.17, -s, 0.03, 0.17, 7); q.limb(TRIM, [s * 0.07, 0.1, 0.05], [s * 0.2, 0.42, 0.09], 0.035, 0.03, 5); q.limb(TRIM, [s * 0.2, 0.42, 0.09], [s * 0.18, 0.7, 0.1], 0.03, 0.045, 5); acan(q, TRIM, s * 0.3, 0.06, 0.26, 0.2, 0.03, 0.09, s * 0.05); knob(q, TRIM, [s * 0.09, 0.62, 0.05], [0.05, 0.05, 0.05], 5); } acan(q, TRIM, 0, 0.06, 0.42, 0.2, 0.03, 0.12); knob(q, TRIM, [0, 0.55, 0.05], [0.06, 0.09, 0.05], 5);
});
/** one pilaster from the second storey to the cornice */
const giant = (g: Part, x: number): void => { stamp(g, 's11 giant', x, 0, 0, (q) => {
  q.box(WALL, -0.49, 0.49, 8.74, 10.06, 0, 0.06); q.box(TRIM, -0.5, 0.5, 10.06, 10.14, 0, 0.1); q.box(TRIM, -0.47, 0.47, 10.14, 10.2, 0, 0.125); q.box(TRIM, -0.45, 0.45, 10.2, 10.25, 0, 0.1); q.box(WALL, -0.55, 0.55, 10.06, 16.98, 0, 0.035); q.box(WALL, -0.43, 0.43, 10.25, 16.12, 0, 0.08); q.box(WALL, -0.44, 0.44, 16.97, 17.3, 0, 0.12); q.box(TRIM, -0.5, 0.5, 17.18, 17.3, 0, 0.18);
  for (const [a, b] of [[17.5, 18.5], [18.7, 21.64], [21.78, 22.3], [22.5, 25.0]]) { q.box(WALL, -0.46, 0.46, a, b, 0, 0.03); q.box(WALL, -0.38, 0.38, a, b, 0, 0.07); if (b - a > 1.5) { q.box(JOINT, -0.25, 0.25, b - 0.2, b - 0.175, 0.07, 0.074); for (const s of [-1, 1]) q.box('#b3b0ac', s * 0.25 - 0.008, s * 0.25 + 0.008, a + 0.2, b - 0.175, 0.07, 0.073); } }
  q.box(WALL, -0.33, 0.33, 25.12, 26.02, 0, 0.04); q.box(TRIM, -0.25, 0.25, 25.12, 26.02, 0, 0.08); for (const u of [-0.13, 0, 0.13]) q.box(JOINT, u - 0.022, u + 0.022, 25.2, 25.92, 0.08, 0.083);
}); capital(g, x); };
const LEDGES: Array<[Mat, Pt[], Pt[]]> = [
  [TRIM, straight, [[-0.1, 4.8], [0.02, 4.81], [0.04, 4.86], [0.1, 4.89], [0.12, 4.95], [0.12, 5.0], [-0.1, 5.03]]],
  [TRIM, straight, [[-0.1, 8.42], [0.03, 8.43], [0.09, 8.47], [0.1, 8.53], [0.06, 8.57], [0.06, 8.68], [0.12, 8.71], [0.14, 8.76], [-0.1, 8.79]]], [LEAD, straight, [[-0.1, 8.76], [0.145, 8.76], [0.14, 8.775], [-0.1, 8.81]]],
  [TRIM, bend(0.05, 0.52), [[-0.1, 16.98], [0.03, 16.98], [0.03, 17.06], [0.05, 17.07], [0.05, 17.15], [-0.1, 17.16]]],
  [TRIM, straight, [[-0.1, 17.24], [0.05, 17.25], [0.1, 17.3], [0.14, 17.33], [0.25, 17.36], [0.27, 17.44], [0.33, 17.5], [0.36, 17.56], [-0.1, 17.57]]], [LEAD, straight, [[-0.1, 17.56], [0.37, 17.56], [0.36, 17.58], [-0.1, 17.63]]],
  [TRIM, bend(0.05, 0.5), [[-0.1, 18.46], [0.04, 18.47], [0.07, 18.53], [0.17, 18.57], [0.19, 18.64], [0.24, 18.69], [-0.1, 18.7]]], [LEAD, bend(0.05, 0.5), [[-0.1, 18.69], [0.25, 18.69], [0.24, 18.705], [-0.1, 18.73]]],
  [TRIM, bend(0.05, 0.5), [[-0.1, 21.62], [0.05, 21.63], [0.08, 21.68], [0.18, 21.72], [0.2, 21.78], [-0.1, 21.79]]], [LEAD, bend(0.05, 0.5), [[-0.1, 21.78], [0.21, 21.78], [0.2, 21.795], [-0.1, 21.82]]],
  [TRIM, bend(0.05, 0.5), [[-0.1, 22.24], [0.05, 22.25], [0.07, 22.31], [0.16, 22.34], [0.17, 22.39], [0.25, 22.42], [0.28, 22.5], [-0.1, 22.51]]], [LEAD, bend(0.05, 0.5), [[-0.1, 22.5], [0.29, 22.5], [0.28, 22.515], [-0.1, 22.55]]],
  [TRIM, bend(0.05, 0.5), [[-0.1, 24.95], [0.04, 24.96], [0.06, 25.01], [0.16, 25.05], [0.18, 25.12], [-0.1, 25.13]]], [LEAD, bend(0.05, 0.5), [[-0.1, 25.12], [0.19, 25.12], [0.18, 25.135], [-0.1, 25.16]]],
  [TRIM, straight, [[-0.1, 26.0], [0.09, 26.01], [0.09, 26.09], [0.12, 26.11], [0.13, 26.2], [0.16, 26.25], [-0.1, 26.28]]],
  [TRIM, straight, [[-0.1, 26.82], [0.06, 26.83], [0.12, 26.88], [0.26, 26.92], [0.28, 27.0], [0.36, 27.04], [0.42, 27.12], [-0.1, 27.13]]], [GUTTER, straight, [[0.36, 27.11], [0.47, 27.11], [0.51, 27.15], [0.51, 27.24], [0.48, 27.24], [0.46, 27.16], [-0.35, 27.18], [-0.35, 27.11]]],
];

// ---------------------------------------------------------------- ground floor
const leaf = (q: Part, m: Mat, x: number, y: number, r: number, a: number, w: number, z: number): void => { const c = Math.cos(a), s = Math.sin(a), p = (u: number, v: number): Pt => [x + u * c - v * s, y + u * s + v * c]; q.prism(m, [p(0, 0), p(r * 0.3, -w), p(r * 0.7, -w * 0.8), p(r, 0), p(r * 0.7, w * 0.8), p(r * 0.3, w)], z - 0.004, z); };
/** first opening: dark glass with a painted jungle, a door in it */
const jungle = (g: Part): void => {
  const [a, b, z] = [1.17, 3.57, -0.2]; g.flat('sash#18231f', a, b, 0.2, 3.22, z); const D: Mat = 'sash#1e3d2e', E: Mat = 'sash#2c5236', B: Mat = 'sash#4e463a';
  g.prism(B, [[2.05, 0.3], [2.9, 0.3], [2.65, 0.75], [2.6, 2.2], [2.75, 2.7], [2.3, 2.6], [2.28, 0.9]], z, z + 0.006); for (const [x, y, r, t, w, m] of [[2.6, 3.1, 0.7, 3.5, 0.12, D], [2.6, 3.05, 0.6, 5.6, 0.1, D], [1.9, 2.6, 0.5, 2.2, 0.12, D], [2.0, 2.5, 0.5, 4.0, 0.1, E], [3.1, 1.6, 0.55, 2.9, 0.1, E], [3.1, 1.6, 0.5, 3.8, 0.09, E], [3.1, 1.6, 0.6, 4.6, 0.09, E], [3.15, 1.5, 0.45, 2.1, 0.08, E], [1.5, 0.35, 0.4, 0.8, 0.07, E], [1.5, 0.35, 0.45, 1.6, 0.07, E], [1.5, 0.35, 0.4, 2.4, 0.07, E], [2.95, 2.8, 0.5, 0.4, 0.1, D]] as Array<[number, number, number, number, number, Mat]>) leaf(g, m, x, y, r, t, w, z + 0.009);
  g.box('sash#15181a', a + 0.04, a + 0.52, 0.2, 2.02, z, z + 0.03); g.flat(GLASS, a + 0.09, a + 0.47, 0.5, 1.9, z + 0.032); g.box('sash#b48a35', a + 0.61, a + 0.65, 0.7, 1.5, z + 0.02, z + 0.06); // strip of posters
  for (let k = 0; k < 6; k++) g.flat((['sash#6a3f55', 'sash#3f4a63', 'sash#202022', 'sash#7a5560', 'sash#4d3340', 'sash#5c6070'] as Mat[])[k], 3.24, 3.52, 0.6 + k * 0.32, 0.9 + k * 0.32, z + 0.012);
  g.box('sash#a9552a', b - 0.045, b, 0.2, 3.22, z, -0.05); g.box('sash#24201e', a, b, 3.16, 3.22, z, -0.06); g.box('#7a4636', a, b, -1, 0.05, -0.3, 0.02, true); g.box('#7a4636', a, b, 0.05, 0.2, -0.3, -0.08, true); for (const [x, y] of [[a + 0.02, 2.87], [b - 0.08, 2.9]]) knob(g, 'sash#a9763a', [x, y, 0.03], [0.05, 0.05, 0.05], 6);
};
/** second opening: painted board with leaves, louvres and the ape with headphones */
const board = (g: Part): void => {
  const [a, b, z] = [5.55, 8.57, -0.08], O: Mat = 'sash#b4562a'; g.box('sash#1d2a20', a, b, 0.4, 3.8, -0.3, z); for (const [u, v] of [[a, a + 0.035], [b - 0.035, b]]) g.box(O, u, v, 0.4, 3.8, z, z + 0.05); g.box(O, a, b, 3.755, 3.8, z, 0.03); g.box('metal#a9abab', a - 0.03, b + 0.05, 3.71, 3.75, 0, 0.06);
  const G: Mat[] = ['sash#3f7a45', 'sash#5c9440', 'sash#2f6640', 'sash#6c7d3a']; for (const [x, y, r, t, w, k] of [[5.62, 2.2, 1.45, 0.95, 0.2, 0], [5.62, 1.95, 1.1, 0.5, 0.16, 2], [5.95, 3.7, 0.75, 4.0, 0.14, 2], [6.4, 3.15, 0.62, 0.7, 0.13, 1], [6.9, 3.72, 0.5, 4.3, 0.14, 1], [6.95, 3.72, 0.55, 5.3, 0.14, 1], [7.9, 3.7, 0.55, 3.7, 0.13, 1], [7.95, 3.7, 0.5, 5.4, 0.13, 1], [8.05, 2.35, 0.52, 0.5, 0.24, 1], [8.05, 2.35, 0.45, 5.4, 0.22, 1], [7.65, 1.1, 0.9, 0.15, 0.07, 3], [7.65, 1.1, 0.95, 0.6, 0.07, 3], [7.65, 1.1, 0.9, 1.05, 0.07, 3], [7.65, 1.1, 0.7, 5.9, 0.06, 3]] as Array<[number, number, number, number, number, number]>) leaf(g, G[k], x, y, r, t, w, z + 0.006 + k * 0.001);
  for (let k = 0; k < 9; k++) leaf(g, G[k % 2 ? 0 : 2], 5.6 + (k > 5 ? 0.9 : 0), k > 5 ? 0.5 : 0.8, 1.1, 0.15 + (k > 5 ? k - 5 : k) * 0.2, 0.055, z + 0.011);
  for (const [u, v, lo, hi] of [[6.33, 7.78, 2.58, 3.24], [7.86, 8.46, 2.82, 3.26]]) { g.box('sash#4a4433', u, v, lo, hi, z, z + 0.05); const n = Math.round((hi - lo - 0.08) / 0.075); for (let k = 0; k < n; k++) g.box('sash#6b6248', u + 0.05, v - 0.05, lo + 0.05 + k * 0.075, lo + 0.085 + k * 0.075, z + 0.05, z + 0.065); }
  const d = z + 0.012, c = 7.1; g.arc('sash#a24e22', c, 1.78, 0, 0.52, d - 0.006, d, 0, Math.PI * 2, 16); g.arc('sash#8c8c8a', c, 1.98, 0, 0.27, d, d + 0.004, 0, Math.PI * 2, 14); g.arc('sash#9a9a97', c - 0.02, 1.62, 0, 0.27, d, d + 0.005, 0, Math.PI * 2, 14); for (const s of [-1, 1]) { g.arc('sash#dcdcd8', c + s * 0.17, 2.1, 0, 0.16, d, d + 0.008, 0, Math.PI * 2, 12); g.arc('sash#1c1c1c', c + s * 0.17, 2.1, 0, 0.11, d, d + 0.01, 0, Math.PI * 2, 10); g.prism('sash#19191b', s > 0 ? [[c, 1.25], [c + 0.22, 1.14], [c + 0.22, 1.38]] : [[c, 1.25], [c - 0.22, 1.38], [c - 0.22, 1.14]], d, d + 0.01); }
  g.arc('sash#2b2b2d', c, 2.1, 0.3, 0.37, d, d + 0.012, 0.1, Math.PI - 0.1, 10); g.box('sash#dededa', c - 0.2, c + 0.17, 1.5, 1.72, d, d + 0.01); g.box('sash#2a2a2a', c - 0.2, c + 0.17, 1.605, 1.62, d, d + 0.012); for (let k = 1; k < 5; k++) g.box('sash#2a2a2a', c - 0.2 + k * 0.074, c - 0.192 + k * 0.074, 1.5, 1.72, d, d + 0.012);
  g.box(PLINTH, a, b, -1, 0.42, -0.3, 0.03, true);
};
/** wooden door far back in its opening, with an iron fanlight */
const door = (g: Part): void => {
  const [a, b, z] = [10.575, 12.42, -0.82], M: Mat = 'sash#72542f', N: Mat = 'sash#5e4425'; g.box(LOW, a - 0.2, a, -1, 3.83, z, -0.28); g.box(LOW, b, b + 0.2, -1, 3.83, z, -0.28); g.quad(LOW, [a, 3.83, z], [b, 3.83, z], [b, 3.83, -0.28], [a, 3.83, -0.28]); g.box('#6f6d6a', a, b, -1, 0.06, z, 0.04, true); g.flat('sash#201d1a', a, b, 2.6, 3.83, z); g.box(M, a, b, 0.06, 2.56, z, z + 0.05); g.box(N, a, b, 2.5, 2.68, z, z + 0.12, true); g.box(N, (a + b) / 2 - 0.04, (a + b) / 2 + 0.04, 0.06, 2.5, z, z + 0.09);
  for (const s of [-1, 1]) { const c = (a + b) / 2 + s * 0.48; for (const [y0, y1] of [[0.25, 0.7], [0.82, 1.55], [1.66, 2.38]]) { g.box(N, c - 0.3, c + 0.3, y0, y1, z + 0.05, z + 0.065); g.box(M, c - 0.24, c + 0.24, y0 + 0.06, y1 - 0.06, z + 0.065, z + 0.09); } volute(g, 'iron#2b2723', c - 0.14, 3.2, 0.2, 1, z + 0.02, z + 0.05, 7, true); volute(g, 'iron#2b2723', c + 0.2, 3.0, 0.17, -1, z + 0.02, z + 0.05, 7, true); g.box('iron#2b2723', c - 0.45, c + 0.45, 3.5, 3.53, z + 0.02, z + 0.05); }
  g.box('sash#1f3560', a + 0.2, a + 0.52, 3.35, 3.6, z + 0.06, z + 0.075); { const t = new Part(); t.text('sash#dcdcd8', '11', 0, 0, 0.14, 0, 0.004, 6.4); g.add(t, a + 0.36, 3.42, z + 0.077, 0); }
  { const q = new Part(); for (const [m, x0, x1, y0, y1] of [['sash#d6d6d3', 0.24, 0.46, 2.25, 2.55], ['sash#24345c', 0.12, 0.6, 1.98, 2.2], ['sash#d6d6d3', 0.12, 0.6, 1.84, 1.97], ['sash#4a3a2c', 0.12, 0.6, 1.05, 1.82]] as Array<[Mat, number, number, number, number]>) q.box(m, x0 - 0.62, x1 - 0.62, y0, y1, 0, 0.015); g.add(q, b, 0, -0.08, -Math.PI / 2); }
};
const garage = (g: Part): void => { const [a, b] = [18.88, 21.84], F: Mat = 'sash#66686a'; g.box(F, a, b, 2.32, 2.82, -0.3, -0.1); for (const [u, v] of [[a, a + 0.12], [b - 0.34, b]]) g.box(F, u, v, -1, 2.32, -0.3, -0.1); g.flat('sash#4a4b4a', a, b, -1, 2.32, -0.28); for (const y of [0.45, 1.02, 1.6]) g.box('sash#3a3b3b', a, b, y, y + 0.02, -0.28, -0.272); g.box('sash#d8d8d6', 20.22, 20.54, 2.55, 2.8, -0.1, -0.09); g.box('sash#8f3a30', 20.22, 20.54, 2.75, 2.8, -0.1, -0.085); for (const u of [19.0, 19.42]) g.box('sash#c9c7c2', u, u + 0.36, 2.36, 2.53, -0.1, -0.09); knob(g, 'sash#b59a35', [19.08, 2.64, -0.05], [0.1, 0.09, 0.09], 6); };
/** round board across the pavement */
const sign = (g: Part): void => { const I: Mat = 'metal#2a2b2d', q = new Part(); q.box(I, -0.05, 0.05, 3.3, 4.1, 0, 0.06); for (const y of [3.5, 3.95]) q.limb(I, [0, y, 0.03], [0, y, 0.42], 0.022, 0.022, 5); g.add(q, 0.45, 0, 0); const t = new Part(); for (const s of [0, 1]) { const f = new Part(); f.arc('sash#cfc7b0', 0, 0, 0, 0.55, 0, 0.055, 0, Math.PI * 2, 24); f.arc('sash#222224', 0, 0, 0.55, 0.57, -0.055, 0.057, 0, Math.PI * 2, 24); wide(f, 'sash#a8502c', 'FUNKY', 0, 0.27, 0.15, 0.62, 0.057, 0.006); wide(f, 'sash#a8502c', 'MONKEY', 0, -0.42, 0.15, 0.6, 0.057, 0.006); f.arc('sash#2c2c2c', 0, 0.06, 0, 0.17, 0.055, 0.06, 0, Math.PI * 2, 12); f.arc('sash#b9b2a0', 0, -0.07, 0, 0.15, 0.055, 0.063, 0, Math.PI * 2, 12); f.box('sash#2c2c2c', -0.09, 0.09, -0.12, -0.105, 0.06, 0.066); t.add(f, 0, 0, 0, s * Math.PI); } g.add(t, 0.45, 3.78, 0.97, Math.PI / 2); };
const JOINTS = [4.34, 3.86, 3.36, 2.88, 2.38, 1.88, 1.4], HOLES: Win[] = [{ x: 2.37, w: 2.4, lo: -1, hi: 3.22 }, { x: 7.06, w: 3.02, lo: -1, hi: 3.8 }, { x: 11.4975, w: 1.845, lo: -1, hi: 3.83 }, { x: 20.36, w: 2.96, lo: -1, hi: 2.82 }];
const ground = (g: Part): void => {
  g.wall(LOW, 0, L, -1, 4.85, HOLES, 0, 0.3); for (const y of JOINTS) { let a = 0.06; for (const h of [...HOLES, { x: L - 0.12, w: 0, lo: 0, hi: 9 }]) { const b = y < h.hi ? h.x - h.w / 2 : null; if (b === null) continue; g.box(JOINT, a, b, y - 0.014, y + 0.014, -0.01, 0.004); a = h.x + h.w / 2; } }
  for (const [a, b, y] of [[0, 1.17, 0.45], [3.57, 5.55, 0.45], [8.57, 10.575, 0.82], [12.42, 18.88, 0.93], [21.84, L, 0.95]]) { g.box(PLINTH, a, b, -1, y, 0, 0.035); g.box(PLINTH, a, b, y - 0.01, y, 0, 0.04); } jungle(g); board(g); door(g); garage(g); sign(g);
  oldPlate(g, 10.2, 3.68, 'Sterngasse', '11', 0.42, 0); g.box('sash#c9c7c2', 13.0, 13.33, 3.42, 3.8, 0, 0.02); for (let k = 0; k < 4; k++) g.box('sash#3c3c3a', 13.05, 13.28, 3.48 + k * 0.08, 3.52 + k * 0.08, 0.02, 0.024); g.box('sash#c4c3bf', 16.75, 17.38, 0.98, 1.75, 0, 0.015); g.box('sash#dad9d5', 16.87, 17.28, 1.42, 1.57, 0.015, 0.02); for (const x of [0.15, 13.02]) g.box('sash#777a7c', x, x + 0.17, 1.03, 1.27, 0, 0.02); g.box('sash#24345c', 10.24, 10.46, 1.56, 1.74, 0, 0.02);
};

// ---------------------------------------------------------------- storeys
const storeys = (g: Part): void => {
  const row = (m: number[], s: { lo: number; hi: number }): Win[] => AX.map((x, i) => ({ x, w: m[i], ...s })); g.wall(LOW, 0, L, 4.85, 8.6, row(W, S1), 0, 0.3); g.wall(WALL, 0, L, 8.6, 13.4, row(W, S2), 0, 0.3); g.wall(WALL, 0, L, 13.4, 17.4, row(W, S3), 0, 0.3); g.wall(WALL, 0, L, 17.4, 21.7, row(U, S4), 0, 0.3); g.wall(WALL, 0, L, 21.7, 27.15, row(U, S5), 0, 0.3);
  for (const y of [5.63, 6.09, 6.56, 7.05, 7.53, 7.99]) { let a = 0.06; for (let i = 0; i <= AX.length; i++) { const b = i < AX.length ? AX[i] - W[i] / 2 : L - 0.06; if (y === 7.99 && i < AX.length) continue; g.box(JOINT, a, b, y - 0.013, y + 0.013, -0.01, 0.004); if (i < AX.length) a = AX[i] + W[i] / 2; } }
  AX.forEach((x, i) => {
    const big = i === 0 || i === 6, w = W[i], e = w / 2, u = U[i] / 2; win(g, x, w, S1, 0.62, GREEN, 11 + i * 7); win(g, x, w, S2, 0.6, GREEN, 12 + i * 7); win(g, x, w, S3, 0.53, GREEN, 13 + i * 7); win(g, x, U[i], S4, 0.54, BLUE, 14 + i * 7); win(g, x, U[i], S5, 0.52, PALE, 15 + i * 7);
    g.box(LEAD, x - e - 0.02, x + e + 0.02, S1.lo - 0.025, S1.lo, -0.26, 0.04); for (const s of [-1, 1]) g.prism(JOINT, s > 0 ? [[x + 0.15, 8.0], [x + 0.166, 8.0], [x + 0.226, 8.44], [x + 0.21, 8.44]] : [[x - 0.166, 8.0], [x - 0.15, 8.0], [x - 0.21, 8.44], [x - 0.226, 8.44]], -0.01, 0.004); // wedge over the window
    brow(g, x, big); rings(g, x, big); const frame = (lo: number, hi: number, k: number, b: number, d: number): void => { for (const s of [-1, 1]) g.box(TRIM, s < 0 ? x - k - b : x + k, s < 0 ? x - k : x + k + b, lo, hi, 0, d); g.box(TRIM, x - k - b, x + k + b, hi, hi + b, 0, d); }; frame(S2.lo, S2.hi, e, 0.13, 0.03); frame(S3.lo, S3.hi, e, 0.14, 0.025); frame(S4.lo, S4.hi, u, 0.13, 0.03); frame(S5.lo, S5.hi, u, 0.1, 0.03); frame(S5.lo, S5.hi + 0.1, u + 0.1, 0.07, 0.05);
    cap(g, x - e - 0.15, x + e + 0.15, [[-0.02, 14.2], [0.03, 14.21], [0.06, 14.28], [0.14, 14.32], [0.18, 14.4], [-0.02, 14.41]], TRIM); cap(g, x - e - 0.15, x + e + 0.15, [[-0.02, 14.4], [0.19, 14.4], [0.18, 14.42], [-0.02, 14.45]], LEAD); g.box(TRIM, x - e + 0.03, x + e - 0.03, 14.02, 14.05, 0, 0.012); for (const s of [-1, 1]) g.box(TRIM, x + s * (e + 0.07) - 0.1, x + s * (e + 0.07) + 0.1, 13.95, 13.98, 0, 0.012);
    if (i < 4) { g.flat('glass#7f908f', x - e, x + e, 14.46, 14.88, -0.03); g.box('sash#a3b0af', x - e, x + e, 14.875, 14.885, -0.04, -0.028); }
    for (const s of [-1, 1]) g.box('#b3b0ac', x + s * (u + 0.38) - 0.01, x + s * (u + 0.38) + 0.01, 17.6, 18.3, 0, 0.012); g.box('#a5a29e', x - u - 0.38, x + u + 0.38, 18.29, 18.31, 0, 0.012); // field under the fourth storey
    cap(g, x - u - 0.24, x + u + 0.24, [[-0.02, 21.02], [0.05, 21.03], [0.08, 21.08], [0.19, 21.12], [0.21, 21.19], [0.28, 21.27], [-0.02, 21.28]], TRIM); cap(g, x - u - 0.24, x + u + 0.24, [[-0.02, 21.27], [0.29, 21.27], [0.28, 21.285], [-0.02, 21.31]], LEAD); g.box(JOINT, x - u - 0.17, x + u + 0.17, 20.985, 21.005, 0, 0.03);
    g.box(TRIM, x - 0.62, x + 0.62, 25.18, 25.95, 0, 0.02); g.prism(TRIM, [[x - 0.2, 25.18], [x + 0.2, 25.18], [x + 0.32, 25.95], [x - 0.32, 25.95]], 0.02, 0.06);
  });
  for (const x of PX) giant(g, x); for (const [m, path, prof] of LEDGES) ledge(g, path, prof, m);
};
/** new storey: dark slot over the gutter, grey slab leaning out over it */
const attic = (g: Part): void => {
  g.box('sash#37393b', 0, L, 27.1, 27.62, -0.7, -0.4); g.box(SLAB, 0.02, 21.6, 27.57, 28.76, -0.9, 0.55, true); g.box('sash#a19e9a', 0.02, 21.6, 27.57, 27.8, 0.55, 0.6, true); g.box('sash#3a3a3a', 0.02, 21.6, 28.74, 28.8, 0.3, 0.57, true); for (const x of [4.4, 8.7, 13.0, 17.3]) { g.box(LEAD, x - 0.05, x + 0.05, 27.15, 27.57, 0.05, 0.15, true); g.box('sash#5c5a57', x - 0.01, x + 0.01, 27.8, 28.74, 0.55, 0.553); } g.box('metal#5f6669', 21.6, L, 27.1, 28.76, -0.9, -0.3, true); for (let k = 0; k < 3; k++) g.box('metal#50575a', 21.9 + k * 0.4, 21.92 + k * 0.4, 27.2, 28.74, -0.3, -0.27);
};
pieces.sterngasse11 = (p) => side(p, [0, 0], [L, 0], [[-0.06, -0.05, -0.03, -0.02, -0.02, -0.01, 0, 0, 0, 0, 0.01, 0.03, 0.05], [-0.12, -0.11, -0.1, -0.08, -0.06, -0.05, -0.05, -0.05, -0.05, -0.05, -0.05, -0.03, -0.01]], (g) => { ground(g); storeys(g); attic(g); });
export const fronts: FrontPlan[] = [{ house: 'context-1751', photos: ['commons:Miethaus Sterngasse 11, Vienna.jpg', 'commons:Wien 01 Sterngasse c.jpg'], shop: -1, open: true, bare: [8], top: 28.3, wall: WALL, trim: TRIM, sashes: 'sash#2b4237', lines: [{ edges: [8], at: [0.5] }], rows: [NONE], members: [place(0, L, []).put('sterngasse11')] }];

import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { ashlar } from './boesKit';
import type { Win } from './biberWall';
import { letters, type Hole } from './herrengassePieces';
import { house, pipe } from './viertelKit';

/** Franz-Josefs-Kai 7-9 / Biberstraße 17 / Dominikanerbastei 24 (about 1912): long block of dark roughcast, single windows and wide ones of four lights in turn, flat arches in the fifth storey, row of small brackets under a sheet-metal ledge, pale attic, sand-coloured ground floor of jointed blocks. Quay, Biberstraße and the first half of Dominikanerbastei after photographs, the rest of that side by inference, see photos.md. */

const W: Mat = '#857d70', A: Mat = '#b0aa9a', G: Mat = '#968c79', J: Mat = '#6e6557', R: Mat = '#bab3a4', S: Mat = '#7e7567', D: Mat = 'sash#cfcec6', LEAD: Mat = 'metal#5c6164', DARK: Mat = 'sash#3a3734', IRON: Mat = 'iron#3a3b3a', TOP = 27.7;
/** heights of the windows: four storeys, their walls between `Y` */
const V: Pt2[] = [[8.4, 10.9], [12.5, 14.9], [16.5, 18.9], [20.4, 22.65]], Y = [7.4, 11.7, 15.7, 19.65, 24.1], T1 = 1.0;
/** thin pale rim round an opening, sill of sheet metal */
const rim = (q: Part, v: Win, rise = 0): void => { const h = v.w / 2, t = 0.085; for (const s of [-1, 1]) q.box(R, v.x + (s > 0 ? h : -h - t), v.x + (s > 0 ? h + t : -h), v.lo - t, v.hi - rise + (rise ? 0 : t), 0, 0.045); if (!rise) q.box(R, v.x - h, v.x + h, v.hi, v.hi + t, 0, 0.045); q.box(R, v.x - h, v.x + h, v.lo - t, v.lo, 0, 0.045); q.box(LEAD, v.x - h - 0.1, v.x + h + 0.1, v.lo - t - 0.025, v.lo - t, 0, 0.13); };
/** window with a row of small lights at the top; `blind`: share that is covered inside */
const light = (q: Part, v: Win, blind: number): void => { const n = v.w > 1.6 ? 4 : 2, z = -0.2, m = v.hi - (v.hi - v.lo) * 0.27; q.casement(v, z, D, n, 1); q.box(D, v.x - v.w / 2 + 0.03, v.x + v.w / 2 - 0.03, m, m + 0.09, z + 0.03, z + 0.08); if (blind > 0) q.box('#c4c2b8', v.x - v.w / 2 + 0.05, v.x + v.w / 2 - 0.05, blind > 1 ? v.lo + 0.05 : v.hi - (v.hi - v.lo) * blind, v.hi - 0.05, z + 0.012, z + 0.022); };
/** closes the corners of an opening to a flat arch */
const flat = (q: Part, v: Win, rise: number): void => { const n = 8, h = v.w / 2, y = (t: number): number => v.hi - rise * t * t; for (let k = 0; k < n; k++) { const a = -1 + (2 * k) / n, b = a + 2 / n, l: Pt2 = [v.x + a * h, y(a)], r: Pt2 = [v.x + b * h, y(b)]; if (rise * Math.max(a * a, b * b) > 0.01) q.prism(W, [l, r, [r[0], v.hi + 0.01], [l[0], v.hi + 0.01]], -0.22, 0.002); q.prism(R, [l, r, [r[0] * 1, r[1] + 0.085], [l[0], l[1] + 0.085]], 0, 0.045); } };
type Plan = { xs: Win[]; top: number[]; mez: number[]; low: Array<[number, 'bars' | 'door' | 'gate']>; strips: number[]; l: number; r: number; seed: number };
const front = (q: Part, L: number, p: Plan): void => {
  const pick = (i: number, k: number): number => [0.45, 0, 0.7, 2, 0, 0.3, 0, 0.55, 0][(i * 5 + k * 7 + p.seed) % 9], box = (m: Mat, y0: number, y1: number, d: number): void => q.box(m, -d * p.l, L + d * p.r, y0, y1, 0, d, true);
  for (let k = 0; k < 4; k++) { const wins = p.xs.map((v): Win => ({ ...v, lo: V[k][0], hi: V[k][1] })); q.wall(W, 0, L, Y[k], Y[k + 1], wins, 0, 0.22); for (const [i, v] of wins.entries()) { const rise = k === 3 ? (v.w > 1.6 ? 0.42 : 0.26) : 0; light(q, v, pick(i, k)); rim(q, v, rise); if (rise) flat(q, v, rise); } }
  // attic: paler, narrow windows close above the ledge
  const small = p.top.map((x): Win => ({ x, w: T1, lo: 24.62, hi: 26.25 })); q.wall(A, 0, L, 24.1, TOP, small, 0, 0.2); for (const [i, v] of small.entries()) { light(q, v, pick(i, 5)); for (const s of [-1, 1]) q.box('#c9c1ae', v.x + s * (T1 / 2 + 0.03) - 0.03, v.x + s * (T1 / 2 + 0.03) + 0.03, v.lo, v.hi + 0.06, 0, 0.03); q.box('#c9c1ae', v.x - T1 / 2, v.x + T1 / 2, v.hi, v.hi + 0.06, 0, 0.03); }
  box(A, 27.05, 27.15, 0.07); box(A, 27.15, 27.42, 0.16); box(A, 27.42, 27.6, 0.26); box(LEAD, 27.6, TOP + 0.03, 0.31); q.box(LEAD, 0, L, TOP - 0.05, TOP + 0.05, -0.5, 0.05);
  // ledge on small brackets
  box(S, 24.12, 24.24, 0.3); box(S, 24.24, 24.4, 0.62); box(LEAD, 24.4, 24.45, 0.67); const n = Math.round(L / 0.62), u = L / n; for (let k = 0; k < n; k++) { const x = (k + 0.5) * u; q.box(S, x - 0.09, x + 0.09, 23.86, 24.24, 0, 0.46, true); q.detail(0.1, () => q.prism(S, [[x - 0.09, 23.62], [x + 0.09, 23.62], [x + 0.09, 23.86], [x - 0.09, 23.86]], 0, 0.24)); }
  // strips that divide the front, string over the ground floor
  for (const x of p.strips) { q.box(W, x - 0.16, x + 0.16, 7.75, 24.1, 0, 0.06); q.box(A, x - 0.16, x + 0.16, 24.45, 27.1, 0, 0.05); } box(G, 7.3, 7.42, 0.08); box(G, 7.42, 7.62, 0.17); box(LEAD, 7.62, 7.65, 0.18);
  // two lower storeys of jointed plaster
  const mez = p.mez.map((x): Win => ({ x, w: 2.05, lo: 4.25, hi: 6.1 })), low = p.low.map(([x, k]): Win => ({ x, w: k === 'bars' ? 2.9 : k === 'door' ? 1.9 : 2.7, lo: k === 'bars' ? 0.75 : -0.7, hi: k === 'door' ? 2.95 : 2.6 })), hole = (v: Win): Hole => ({ ...v, as: 'none' }); q.wall(G, 0, L, -0.9, 3.6, low, 0, 0.36); q.wall(G, 0, L, 3.6, 7.4, mez, 0, 0.24); for (const [i, v] of mez.entries()) { light(q, v, pick(i, 3)); rim(q, v); }
  ashlar(q, J, 0, L, [...low.map((v) => hole({ ...v, w: v.w + 0.24 })), ...mez.map((v) => hole({ ...v, w: v.w + 0.1 }))].sort((a, b) => a.x - b.x), 0.95, 7.1, 0.56); q.box('#82786a', -0.09 * p.l, L + 0.09 * p.r, -0.9, 0.42, 0, 0.09, true);
  for (const [i, v] of low.entries()) { const kind = p.low[i][1], h = v.w / 2; for (const s of [-1, 1]) q.box(S, v.x + s * (h + 0.06) - 0.06, v.x + s * (h + 0.06) + 0.06, Math.max(v.lo, -0.6), v.hi + 0.12, 0, 0.11); q.box(S, v.x - h, v.x + h, v.hi, v.hi + 0.12, 0, 0.11);
    if (kind === 'bars') { q.box(S, v.x - 0.13, v.x + 0.13, v.lo, v.hi, -0.3, -0.02); q.box(LEAD, v.x - h - 0.12, v.x + h + 0.12, v.lo - 0.04, v.lo, 0, 0.13); for (const s of [-1, 1]) { const c = v.x + s * 0.79; q.casement({ x: c, w: 1.32, lo: v.lo, hi: v.hi }, -0.3, 'sash#8d8a80', 2, 1); q.detail(0.05, () => { for (let k = 0; k < 9; k++) q.box(IRON, c - 0.6 + k * 0.15 - 0.009, c - 0.6 + k * 0.15 + 0.009, v.lo, v.hi, -0.09, -0.072); for (const y of [v.lo + 0.2, (v.lo + v.hi) / 2, v.hi - 0.2]) q.box(IRON, c - 0.66, c + 0.66, y - 0.014, y + 0.014, -0.1, -0.06); }); } }
    else { q.box('#77736c', v.x - h, v.x + h, -0.9, 0.05, -0.4, 0.05); const m: Mat = kind === 'door' ? 'sash#4c3a2b' : 'metal#4b4d4c', k = kind === 'door' ? 2 : 4, w = v.w / k; q.box(m, v.x - h, v.x + h, 0.05, v.hi, -0.36, -0.32); for (let j = 0; j < k; j++) { const a = v.x - h + (j + 0.1) * w, b = v.x - h + (j + 0.9) * w; q.box(m, a, b, 0.2, 0.95, -0.32, -0.29); q.box(kind === 'door' ? 'glass#2f3a3f' : m, a + 0.05, b - 0.05, 1.1, 2.2, -0.32, -0.3); if (kind === 'door') { q.box('glass#2f3a3f', a, b, 2.4, 2.85, -0.32, -0.3); q.box(DARK, a, b, 1.6, 1.64, -0.3, -0.28); } } if (kind === 'door') { q.box(S, v.x - h - 0.3, v.x + h + 0.3, 3.07, 3.2, 0, 0.42, true); q.box(LEAD, v.x - h - 0.32, v.x + h + 0.32, 3.2, 3.23, 0, 0.44); } } }
  for (const x of p.strips) pipe(q, x + 0.3, 23.6, '#8f8778');
};
const sign = (q: Part, x: number, y: number, s: string, w: number): void => { q.box('#25305c', x - w / 2, x + w / 2, y - 0.15, y + 0.15, 0, 0.035); letters(q, '#e8e8e4', s, x, y, w > 0.5 ? 0.11 : 0.17, 0.037, w * 0.82, 0.003, true); };
const one = (x: number): Win => ({ x, w: 1.2, lo: 0, hi: 0 }), wide = (x: number): Win => ({ x, w: 2.3, lo: 0, hi: 0 }), both = <T>(l: T[], m: (v: T) => T): T[] => [...l, ...[...l].reverse().map(m)];
const LQ = 64.11, LB = 26.13, LD = 33.4, mir = (L: number) => (v: Win): Win => ({ ...v, x: L - v.x }), num = (L: number) => (x: number): number => L - x;
export const Kai7 = house({
  key: 'kai7', house: 'context-3078', photos: ['commons:Franz-Josefs-Kai 7–9, Vienna, 2018 (I).jpg', 'commons:Franz-Josefs-Kai 7–9, Vienna, 2018 (II).jpg', 'kartaview:153853027', 'kartaview:153853029'], top: TOP, foot: -0.9, wall: W, trim: S, base: G, sashes: D,
  sides: [
    { edges: [11], L: LB, x: [], draw: (q, L) => { front(q, L, { xs: [...both([one(1.9), one(4.3), wide(8.7)], mir(L)), wide(L / 2)].sort((a, b) => a.x - b.x), top: [...both([1.75, 4.3, 7.8, 9.6], num(L)), L / 2].sort((a, b) => a - b), mez: [2.6, 8.0, 12.4, 16.9, 22.6], low: [[2.6, 'bars'], [8.0, 'gate'], [12.4, 'bars'], [16.9, 'door'], [22.6, 'bars']], strips: [6.2, 11.0, 19.9], l: 0, r: 1.0, seed: 2 }); sign(q, 18.35, 2.3, '17', 0.32); sign(q, L - 0.9, 3.1, '1., Biberstraße', 1.05); } },
    { edges: [12], L: LQ, x: [], draw: (q, L) => { front(q, L, { xs: both([one(1.78), one(4.3), wide(8.62), one(12.6), one(15.1), one(17.55), one(20.05), wide(24.0), one(28.3), one(30.75)], mir(L)), top: both([1.9, 4.45, 7.9, 9.65, 12.9, 14.6, 16.35, 18.2, 19.9, 23.15, 25.0, 28.3, 30.75], num(L)), mez: both([3.04, 8.62, 13.6, 18.7, 24.0, 29.4], num(L)), low: both<[number, 'bars' | 'door' | 'gate']>([[3.04, 'bars'], [8.62, 'bars'], [13.6, 'bars'], [18.7, 'bars'], [24.0, 'bars'], [29.4, 'door']], ([x, k]) => [L - x, k]), strips: both([6.0, 11.2, 21.4], num(L)), l: 1.0, r: 1.0, seed: 0 }); sign(q, L - 27.9, 2.3, '7', 0.32); sign(q, 30.9, 2.3, '9', 0.32); sign(q, 0.95, 3.1, '1., Franz-Josefs-Kai', 1.2); } },
    { edges: [0], L: LD, x: [], draw: (q, L) => { front(q, L, { xs: both([one(1.8), one(4.3), wide(8.6), one(12.7), one(15.2)], mir(L)), top: both([1.8, 4.3, 7.8, 9.5, 12.7, 15.2], num(L)), mez: both([3.05, 8.6, 13.95], num(L)), low: [[3.05, 'bars'], [8.6, 'bars'], [13.95, 'gate'], [19.45, 'bars'], [24.8, 'door'], [30.35, 'bars']], strips: both([6.1, 11.1], num(L)), l: 1.0, r: 0, seed: 5 }); sign(q, 26.2, 2.3, '24', 0.34); sign(q, 0.95, 3.1, '1., Dominikanerbastei', 1.25); } },
  ],
  rows: [], members: [],
});

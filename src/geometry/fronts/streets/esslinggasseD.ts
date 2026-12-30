import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { none, placed, plateOf } from './ringKit';

/**
 * Franz-Josefs-Kai 53 on the corner of Eßlinggasse: smooth house after the war, thin raised frames round deep windows, a pair of windows at each end,
 * tall ground floor with steel windows between piers of stone, a row of blocks under the eaves. The side to the canal repeats what the corner shows.
 */
const S = 'kai53', M = { wall: '#bcb7aa', frame: '#c4bfb3', low: '#868983', stone: '#a2967f', joint: '#756c5b', steel: 'metal#8b9091', slat: '#8f9495', wood: 'sash#a9aaa5', glass: '#4a5459', ledge: '#b0ab9e', tin: 'metal#6d7376', foot: '#74776f' };
const TOP = 25.45, R: Pt2[] = [[7.65, 10.3], [12.12, 14.68], [16.46, 18.85], [20.45, 22.42]], LEV = [6.9, 11.2, 15.5, 19.6, 23.4], RECESS = 0.32;
const H = (x: number, w: number, lo: number, hi: number): Hole => ({ x, w, lo, hi, as: 'none', open: true, ring: 0 });
interface Line { L: number; one: number[]; two: Pt2[]; wide?: number }
/** opening with a thin raised frame round it; a pair has a rounded pier between its lights */
const opening = (t: Part, w: number, lo: number, hi: number, pair: boolean): void => {
  const e = w / 2, z = -RECESS, d = 0.09, f = 0.11; for (const s of [-1, 1]) t.box(M.frame, s * (e + f / 2) - f / 2, s * (e + f / 2) + f / 2, lo - f, hi + f, 0, d); t.box(M.frame, -e, e, hi, hi + f, 0, d); t.box(M.frame, -e, e, lo - f, lo, 0, d); t.quad(M.tin, [-e, lo + 0.005, d], [e, lo + 0.005, d], [e, lo + 0.05, z], [-e, lo + 0.05, z]);
  if (!pair) { t.pane({ x: 0, w, lo, hi }, z, M.wood, 2, 1, 0.07, M.glass); return; } const p = 0.3, v = (w - p * 2) / 2; for (const s of [-1, 1]) t.pane({ x: s * (p + v / 2), w: v, lo, hi }, z, M.wood, 2, 1, 0.07, M.glass); t.box(M.wall, -p, p, lo, hi, z - 0.1, -0.12); t.box(M.wall, -p + 0.08, p - 0.08, lo, hi, -0.12, -0.05);
};
const upper = (o: Line) => (q: Part): void => {
  const cols: [number, number, boolean][] = [...o.one.map((x): [number, number, boolean] => [x, o.wide ?? 1.24, false]), ...o.two.map(([x, w]): [number, number, boolean] => [x, w, true])].sort((a, b) => a[0] - b[0]);
  R.forEach(([lo, hi], k) => { q.wall(M.wall, 0, o.L, LEV[k], LEV[k + 1], cols.map(([x, w]) => H(x, w, lo, hi)), 0, RECESS + 0.02); for (const [x, w, pair] of cols) stamp(q, `kai53 ${k}${w}`, x, 0, 0, (t) => opening(t, w, lo, hi, pair)); }); q.wall(M.wall, 0, o.L, LEV[4], TOP, [], 0, 0.3);
  const n = Math.max(1, Math.round(o.L / 0.56)); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * o.L) / n; q.box(M.frame, x - 0.17, x + 0.17, 23.95, 24.62, 0, 0.36); q.box(M.frame, x - 0.17, x + 0.17, 24.1, 24.62, 0.36, 0.5); }
};
/** steel window of the ground floor in two parts with slats between and under them */
const steel = (t: Part, w: number, cols: number): void => {
  const z = -0.3, e = w / 2; for (const [a, b, r] of [[1.6, 3.46, 2], [3.88, 5.72, 2]]) { t.box(M.glass, -e, e, a, b, z - 0.03, z); for (let k = 0; k <= cols; k++) t.box(M.steel, -e + (k * w) / cols - 0.025, -e + (k * w) / cols + 0.025, a, b, z, z + 0.05); for (let k = 0; k <= r; k++) t.box(M.steel, -e, e, a + (k * (b - a)) / r - 0.025, a + (k * (b - a)) / r + 0.025, z, z + 0.05); }
  for (const [a, b] of [[-1.2, 1.6], [3.46, 3.88]]) { t.box(M.slat, -e, e, a, b, z - 0.05, z + 0.02); t.detail(0.05, () => { for (let y = Math.max(a, -0.1) + 0.06; y < b - 0.04; y += 0.11) t.box(M.slat, -e, e, y, y + 0.05, z + 0.02, z + 0.05); }); } t.box('#3d4142', -0.14, 0.14, 0.42, 0.7, z + 0.05, z + 0.07);
};
/** piers of stone from a to b between the narrow windows, smooth plaster with the wide ones beside them */
const lower = (o: Line, a: number, b: number) => (q: Part): void => {
  const w = 1.34, cols: [number, number][] = [...o.one.map((x): [number, number] => [x, w]), ...o.two.map(([x, v]): [number, number] => [x, v - 0.1])].sort((p, r) => p[0] - r[0]); q.wall(M.low, 0, o.L, -1.4, 6.9, cols.map(([x, v]) => H(x, v, -1.4, 5.76)), 0, 0.36); for (const [x, v] of cols) stamp(q, `kai53 steel ${v}`, x, 0, 0, (t) => steel(t, v, v > 2 ? 3 : 2));
  if (b > a) { q.box(M.stone, a, b, 5.8, 6.42, 0, 0.05); const c = [a, ...o.one.flatMap((x) => [x - w / 2, x + w / 2]), b]; for (let i = 0; i < c.length; i += 2) { const [u, v] = [c[i], c[i + 1]]; q.box(M.stone, u, v, -1.4, 5.8, 0, 0.05); for (let y = 0.55; y < 5.8; y += 0.52) q.flat(M.joint, u, v, y - 0.012, y + 0.012, 0.053); q.box(M.foot, u, v, -1.4, 0.28, 0.05, 0.08); } for (const x of o.one) q.flat(M.joint, x + 1.3, x + 1.32, 5.8, 6.42, 0.053); }
  const f = [0, ...cols.filter(([x]) => x < a || x > b || b <= a).flatMap(([x, v]) => [x - v / 2, x + v / 2]), o.L]; if (b <= a) for (let i = 0; i < f.length; i += 2) q.box(M.foot, f[i], f[i + 1], -1.4, 0.3, 0, 0.03);
};
const E: Line = { L: 28.08, one: [7.3, 10.0, 12.65, 15.3, 17.95, 20.5], two: [[2.47, 2.6], [24.72, 2.35]] }, C: Line = { L: 2.3, one: [1.15], two: [], wide: 1.5 }, K1: Line = { L: 12.71, one: [2.0, 4.65, 7.3], two: [[10.35, 2.4]] }, K2: Line = { L: 12.5, one: [5.2, 7.85, 10.5], two: [[2.15, 2.4]] }, IN: Line = { L: 2.9, one: [1.45], two: [] };
const blank = (L: number) => (q: Part): void => { q.wall(M.wall, 0, L, 6.9, TOP, [], 0, 0.2); q.wall(M.low, 0, L, -1.4, 6.9, [], 0, 0.2); };
const turn = (d: number): Pt2 => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)];
/** the ledge over the ground floor and the eaves run round the corner in one piece */
const ledges = (P: Pt2[]) => (q: Part): void => {
  q.run(P, [[0, 6.42], [0.06, 6.46], [0.1, 6.6], [0.3, 6.68], [0.36, 6.86], [0.36, 6.94]], M.ledge); q.run(P, [[0.36, 6.94], [0.4, 6.96], [0.4, 7.0], [0, 7.08]], M.tin); q.run(P, [[0, 23.78], [0.06, 23.8], [0.06, 23.92], [0, 23.95]], M.frame);
  q.run(P, [[0, 24.6], [0.6, 24.64], [0.66, 24.74], [0.74, 24.8], [0.78, 24.98]], M.ledge); q.run(P, [[0.78, 24.98], [0.86, 25.0], [0.92, 25.12], [0.9, 25.2], [0.8, 25.2], [0, TOP + 0.02]], M.tin);
};
const a = turn(44), b = turn(-45), corner: Pt2[] = [[-K1.L * a[0], -K1.L * a[1]], [0, 0], [C.L, 0], [C.L + E.L * b[0], E.L * b[1]]];
const extras = (q: Part): void => { q.limb(M.tin, [27.72, 0.1, 0.12], [27.72, 24.7, 0.12], 0.06, 0.06, 6); plateOf(q, 0.75, 6.0, 0.02, '1., Eßlinggasse', 1.0); };

export const frontsD: FrontPlan[] = [
  { house: 'context-1946', photos: ['commons:Esslinggasse 06.JPG'], shop: -1, open: true, top: TOP, wall: M.wall, trim: M.frame, sashes: M.wood, lines: [13, 14, 15, 16, 17, 18, 0].map((e) => ({ edges: [e], at: [] })), rows: [none], members: placed(S, [['K2', 0], ['K2l', 0], ['K2r', 0], ['S', 1], ['I', 2], ['Il', 2], ['S', 3], ['K1', 4], ['K1l', 4], ['C', 5], ['Cl', 5], ['Run', 5], ['E', 6], ['El', 6], ['Ex', 6]]) },
];
export const esslingD: Pieces = { [`${S}K2`]: upper(K2), [`${S}K2l`]: lower(K2, 4.2, 11.6), [`${S}K2r`]: ledges([[0, 0], [K2.L, 0]]), [`${S}S`]: blank(3.02), [`${S}I`]: upper(IN), [`${S}Il`]: lower({ ...IN }, 0, 0), [`${S}K1`]: upper(K1), [`${S}K1l`]: lower(K1, 0.9, 8.4), [`${S}C`]: upper(C), [`${S}Cl`]: (q) => { q.wall(M.low, 0, C.L, -1.4, 6.9, [], 0, 0.2); q.box(M.foot, 0, C.L, -1.4, 0.3, 0, 0.03); }, [`${S}Run`]: ledges(corner), [`${S}E`]: upper(E), [`${S}El`]: lower(E, 5.6, 22.6), [`${S}Ex`]: extras };

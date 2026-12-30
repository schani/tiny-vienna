import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel } from '../../heroes/palaceKit';
import type { Pieces } from '../plan';
import { each, from, letters } from './herrengassePieces';
import { both, ledge, number } from './suedwestKit';

/** What only the houses of the Schauflergasse have. Each stands on the plane z = 0 of its front, metres from its left end. */

export const SF = { wall: '#d2ccc6', trim: '#d8d3cd', low: '#cbc4bd', sash: 'sash#d3d2ce', groove: '#8d8780', left: 8.95, mid: 22.21, right: 8.47, w: 1.05, pair: 0.68, sideL: [2.15, 4.93, 7.7], sideR: [1.3, 4.02, 6.7], axes: [3.25, 7.18, 11.1, 15.03, 18.96], base: 4.4, belt: 8.6, top: 26.0 } as const;
/** rows of the front: foot and head of the windows of a storey */
export const ROWS: ReadonlyArray<Pt2> = [[5.95, 7.85], [10.1, 12.3], [14.35, 16.35], [17.95, 19.75], [21.45, 23.15]];
const L = SF, m = L.trim;

/** frame on a sill, one for a single window or one for both of a pair */
const framed = (h: number, k: number) => (t: Part): void => { const [lo, hi] = ROWS[k], wide = k === 1 ? 0.24 : 0.18; panel(t, m, -h - wide, h + wide, lo, hi + wide, 0, wide, 0.05); panel(t, m, -h - wide - 0.06, h + wide + 0.06, lo, hi + wide + 0.06, 0, 0.06, 0.08); if (k === 1) t.run([[-h - 0.42, 0], [h + 0.42, 0]], [[0, lo - 0.2], [0.1, lo - 0.18], [0.2, lo - 0.06], [0.2, lo], [0, lo + 0.02]], m); else ledge(t, m, h + wide + 0.02, lo, 0.13); };
const mezz = (h: number) => (t: Part): void => { panel(t, L.low, -h - 0.12, h + 0.12, ROWS[0][0], ROWS[0][1] + 0.12, 0, 0.12, 0.03); ledge(t, m, h + 0.22, ROWS[0][0], 0.14); };
/** belts, grooves of the mezzanine, storey that stands back over the eaves; `span`: where the smooth field of the upper floors lies */
const shared = (q: Part, len: number, holes: readonly number[], r: number, top: readonly number[], topW: number, roof: number, strips: readonly number[], z = -0.35): void => {
  for (let k = 0; k < 10; k++) { const y = 4.62 + k * 0.42, cut = y > 5.75 && y < 8.0; let at = 0; for (const x of [...(cut ? holes : []), 1e3]) { const e = Math.min(len, x - r); if (e - at > 0.08) q.flat(L.groove, at, e, y, y + 0.035, 0.005); at = Math.max(at, x + r); if (at >= len) break; } }
  q.run([[0, 0], [len, 0]], [[0, 8.36], [0.08, 8.4], [0.1, 8.52], [0.26, 8.62], [0.28, 8.76], [0, 8.86]], m); q.run([[0, 0], [len, 0]], [[0, 4.2], [0.05, 4.22], [0.07, 4.36], [0, 4.4]], m); q.run([[0.4, 0], [len - 0.4, 0]], [[0, 20.72], [0.06, 20.74], [0.12, 20.86], [0, 20.94]], m);
  for (const x of strips) q.box(L.wall, x - 0.42, x + 0.42, 8.86, 20.7, 0, 0.07);
  // teeth under the eaves
  q.detail(0.12, () => { const n = Math.round(len / 0.24); for (let i = 0; i < n; i++) { const x = ((i + 0.5) * len) / n; q.box(m, x - 0.06, x + 0.06, 25.02, 25.24, 0, 0.16); } });
  q.wall(L.wall, 0, len, 25.7, roof, top.map((x) => ({ x, w: topW, lo: 26.35, hi: 27.65 })), z, 0.2); for (const x of top) q.pane({ x, w: topW, lo: 26.35, hi: 27.65 }, z - 0.16, L.sash, 1, 0, 0.07, '#33424a'); q.run([[0, z], [len, z]], [[0, roof - 0.18], [0.08, roof - 0.14], [0.14, roof], [0.12, roof + 0.08], [-0.6, roof + 0.1]], 'metal#4a5250'); q.quad('metal#6d7674', [0, 26.02, 0.6], [len, 26.02, 0.6], [len, 26.12, z], [0, 26.12, z]);
  for (const s of [0, 1]) q.quad(L.wall, ...((s ? [[len, 25.7, z], [len, 25.7, -3], [len, roof, -3], [len, roof, z]] : [[0, 25.7, -3], [0, 25.7, z], [0, roof, z], [0, roof, -3]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]));
};
const side = (len: number, at: readonly number[], leftSide: boolean) => from((q) => {
  const h = L.w / 2; shared(q, len, at, h + 0.14, at, 1.25, 28.15, []); q.box(L.wall, leftSide ? 0 : len - 0.75, leftSide ? 0.75 : len, 8.86, 24.9, 0, 0.09); each(q, 'schaufler mezz one', [...at], mezz(h)); for (const k of [1, 2, 3]) each(q, `schaufler one ${k}`, [...at], framed(h, k));
});
const middle = from((q) => {
  const X = L.axes, p = L.pair, h = p + 0.5, len = L.mid; shared(q, len, X, h + 0.14, Array.from({ length: 10 }, (_, i) => 1.95 + i * 2.034), 1.25, 28.95, [], 0.26);
  for (const x of [0.7, len - 0.7]) q.box(L.wall, x - 0.7, x + 0.7, 8.86, 24.9, 0, 0.09); for (let i = 0; i < 4; i++) { const c = (X[i] + X[i + 1]) / 2; q.box(L.wall, c - 0.44, c + 0.44, 8.86, 20.4, 0, 0.08); } q.box(L.wall, 1.4, len - 1.4, 20.2, 20.72, 0, 0.08);
  each(q, 'schaufler mezz pair', [...X], (t) => { mezz(h)(t); t.box(m, -0.17, 0.17, ROWS[0][0], ROWS[0][1], -0.05, 0.05); }); each(q, 'schaufler wide', [...X], framed(0.85, 1)); for (const k of [2, 3]) each(q, `schaufler pair ${k}`, [...X], framed(h, k));
  // storey of sheet metal on the roof, four wide dormers with flat hoods
  { const z = -1.1, top = 30.75, M: Mat = 'metal#66716d', a = 1.2, b = len - 1.0; q.quad(M, [a, 28.8, z + 0.55], [b, 28.8, z + 0.55], [b - 0.5, top, z], [a + 0.5, top, z]); q.box(M, a + 0.5, b - 0.5, top - 0.1, top + 0.08, z - 3, z + 0.05); for (const s of both) { const x = s < 0 ? a : b, i = s < 0 ? a + 0.5 : b - 0.5; q.quad(M, ...((s < 0 ? [[x, 28.8, z - 3], [x, 28.8, z + 0.55], [i, top, z], [i, top, z - 3]] : [[x, 28.8, z + 0.55], [x, 28.8, z - 3], [i, top, z - 3], [i, top, z]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]])); }
    for (const x of [3.3, 7.5, 15.4, 19.4]) { q.box(M, x - 1.7, x + 1.7, 28.8, 30.85, z - 1, z + 0.62); for (const s of both) { q.pane({ x: x + s * 0.8, w: 1.4, lo: 29.05, hi: 30.7 }, z + 0.64, 'sash#8b9291', 2, 0, 0.05, '#33424a'); q.detail(0.03, () => { for (let k = 0; k < 8; k++) q.box('iron#33383a', x + s * 0.8 - 0.66 + k * 0.188, x + s * 0.8 - 0.64 + k * 0.188, 29.05, 29.75, z + 0.7, z + 0.72); q.box('iron#33383a', x + s * 0.8 - 0.7, x + s * 0.8 + 0.7, 29.73, 29.77, z + 0.69, z + 0.73); }); } q.box('metal#434a4a', x - 1.95, x + 1.95, 30.85, 31.0, z - 1, z + 1.0, true); } for (const x of [10.6, 12.4]) { q.box(M, x - 0.5, x + 0.5, 29.0, 30.5, z - 1, z + 0.5); q.pane({ x, w: 0.8, lo: 29.1, hi: 30.35 }, z + 0.52, 'sash#8b9291', 1, 0, 0.05, '#33424a'); } }
  number(q, 13.35, 3.6, '6', '#d9d8d2'); q.text('#2a2a2b', '6', 13.35, 3.54, 0.13, 0.034, 0, 6.4, true); q.box('#d5d4d0', 15.0, 17.2, 2.95, 3.5, 0.4, 0.5); letters(q, '#3c3b3a', 'RGi', 16.1, 3.22, 0.46, 0.502, 1.9, 0.01, true);
});
export const schaufler: Pieces = { schauflerLeft: side(L.left, L.sideL, true), schauflerMid: middle, schauflerRight: side(L.right, L.sideR, false) };

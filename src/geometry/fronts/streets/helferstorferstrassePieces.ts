import type { Pt2 } from '../../../types';
import { pilaster } from '../../heroes/eastKit';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll, swag } from '../../heroes/palaceKit';
import { mask, wreath } from '../../heroes/ringOrnament';
import { GOLD, type Pieces } from '../plan';
import { letters } from './herrengassePieces';
import { orb } from './minoritenplatzPieces';
import { at, axes, base, bowed, carve, dress, eggGable, pil, roofed, wedges } from './ringKit';
import { ledge, number, pipe, wave } from './suedwestKit';

type V3 = [number, number, number];

/** What only the houses of the Helferstorferstraße have. Each stands on the plane z = 0 of its front, metres from its left end. */

// ---------------------------------------------------------------- no. 3: arches with wedges, in the middle the gate between Ionic pilasters

export const H3 = { L: 20.84, wall: '#cbc4b5', trim: '#c9c1b1', rough: '#c5bdac', foot: '#aaa292', sash: 'sash#4b342b', wood: 'sash#33241f' } as const;
export const X3 = axes(H3.L, 9, 1.55), MID3: [number, number] = [(X3[2] + X3[3]) / 2, (X3[5] + X3[6]) / 2];
const arch3 = { w: 1.42, lo: 0.5, hi: 4.15, arch: true, ring: 0.14, out: 0.07, wedge: 0.5, half: 1.08, m: 'sash#2b2422' } as const;
const plain3 = { top: 5.05, wall: H3.wall, rough: H3.rough, trim: H3.trim, course: 0.42, len: 0.9, deep: 0.08, foot: [0.5, 0.12, H3.foot] as [number, number, string] };
const no3 = base([
  { ...plain3, a: 0, b: MID3[0], holes: [...at([X3[0], X3[2]], { ...arch3, as: 'shop', kind: 'art' }), { ...arch3, x: X3[1], lo: 0.05, as: 'glazed', kind: 'art' }] },
  { ...plain3, course: 0, z: 0.25, a: MID3[0], b: MID3[1], holes: [{ ...arch3, x: X3[3], as: 'shop', kind: 'art', wedge: 0 }, { ...arch3, x: X3[4], w: 1.55, lo: 0, as: 'door', m: H3.wood, wedge: 0 }, { ...arch3, x: X3[5], as: 'shop', kind: 'books', wedge: 0 }] },
  { ...plain3, a: MID3[1], b: H3.L, holes: [{ ...arch3, x: X3[6], lo: 0.05, as: 'glazed', kind: 'books' }, ...at([X3[7], X3[8]], { ...arch3, as: 'shop', kind: 'books' })] },
], (q) => {
  // pilasters on high feet, garlands with a head over each arch
  for (const k of [2.5, 3.5, 4.5, 5.5]) { const i = Math.floor(k), x = (X3[i] + X3[i + 1]) / 2 + (k === 2.5 ? 0.22 : k === 5.5 ? -0.22 : 0); q.box(H3.foot, x - 0.29, x + 0.29, -1, 0.95, 0.25, 0.47); q.box(H3.trim, x - 0.33, x + 0.33, 0.95, 1.05, 0.25, 0.51); pilaster(q, H3.trim, x, 0.42, 1.05, 5.05, 0.25, 0.13, 'ionic'); }
  for (const i of [3, 4, 5]) q.detail(0.1, () => { const x = X3[i], y = i === 4 ? 4.72 : 4.68; if (i === 4) { wreath(q, H3.trim, x - 0.62, 4.45, 0.26, 0.2); wreath(q, H3.trim, x + 0.62, 4.45, 0.26, 0.2); } else mask(q, H3.trim, x, y, 0.27, 0.42); for (const s of [-1, 1]) swag(q, H3.trim, Math.min(x + s * 0.2, x + s * 0.74), Math.max(x + s * 0.2, x + s * 0.74), 4.9, 0.27, 0.32, 0.07, 1); });
  number(q, X3[4], 3.85, '3', '#26345c', 0.06);
  // boards of the shops: frames on the left, old books on the right
  for (const [x, y] of [[(X3[0] + X3[1]) / 2, 2.0], [(X3[1] + X3[2]) / 2, 2.1]]) { q.box('#cfccc6', x - 0.19, x + 0.19, y - 0.32, y + 0.26, 0.08, 0.13); q.box('#a5322f', x - 0.12, x + 0.13, y - 0.02, y + 0.2, 0.13, 0.135); letters(q, '#2b2b2b', 'G&N', x, y - 0.1, 0.12, 0.135, 0.3, 0.004); }
  for (const x of [(X3[6] + X3[7]) / 2, (X3[7] + X3[8]) / 2]) { q.box('#c9c9c6', x - 0.2, x + 0.2, 1.25, 2.0, 0.08, 0.12); q.box('#c9c9c6', x - 0.2, x + 0.2, 2.03, 2.4, 0.08, 0.12); for (let k = 0; k < 4; k++) q.flat('#5c5a56', x - 0.13, x + 0.13, 1.38 + k * 0.14, 1.41 + k * 0.14, 0.123); q.box(GOLD, x - 0.05, x + 0.05, 2.22, 2.32, 0.12, 0.125); }
  for (const x of [(X3[0] + X3[1]) / 2, (X3[1] + X3[2]) / 2]) q.lathe('metal#8f918f', [[0.09, 3.3], [0.09, 3.66]], x, 0.2, 8);
  // the entablature that ties the three axes in the middle together, a balustrade over it
  q.run([[MID3[0], 0.25], [MID3[1], 0.25]], [[0, 13.2], [0.17, 13.22], [0.19, 13.5], [0.16, 13.52], [0.16, 13.72], [0.4, 13.78], [0.46, 13.96], [0.46, 14.02], [0, 14.08]], H3.trim); q.box(H3.trim, MID3[0], MID3[1], 13.2, 14.02, 0, 0.3);
  const side = [0, 1, 2, 6, 7, 8].map((i) => X3[i]), mids = [3, 4, 5].map((i) => X3[i]), piers = [2.5, 3.5, 4.5, 5.5].map((k) => { const i = Math.floor(k); return (X3[i] + X3[i + 1]) / 2 + (k === 2.5 ? 0.28 : k === 5.5 ? -0.28 : 0); });
  for (const x of side) { carve(q, H3.trim, x, 5.72, 0.62, 0.4, 0.05); carve(q, H3.trim, x, 9.84, 0.6, 0.4, 0.05); carve(q, H3.trim, x, 12.92, 0.5, 0.24, 0.06, false); carve(q, H3.trim, x, 17.0, 0.5, 0.2, 0.06, false); } for (const x of mids) { carve(q, H3.trim, x, 9.84, 0.6, 0.4, 0.3); carve(q, H3.trim, x, 13.35, 0.62, 0.2, 0.44, false); }
  dress(q, 'h3 second', side, (t) => roofed(t, H3.trim, 0.72, 12.58, 13.38, { out: 0.42 })); dress(q, 'h3 third', side, (t) => roofed(t, H3.trim, 0.7, 16.73, 17.4, { out: 0.42, rise: 0.46 }));
  dress(q, 'h3 gable', [X3[4]], (t) => roofed(t, H3.trim, 1.0, 17.3, 17.62, { out: 0.5, rise: 0.5, brackets: 0 }), 0.25); q.balustrade(H3.trim, X3[4] - 0.75, X3[4] + 0.75, 9.58, 0.55, 0.42, 0.24, 0.2);
  for (const x of piers) { pil(q, H3.trim, x, 0.5, 10.33, 13.2, 0.15, 0.25, { flutes: 4 }); pil(q, H3.trim, x, 0.5, 14.45, 17.55, 0.15, 0.25, { flutes: 4 }); }
  for (const [i, x] of [X3[0] - 1.12, ...X3.slice(1).map((v, k) => (v + X3[k]) / 2), X3[8] + 1.12].entries()) { const m = i > 2 && i < 7; for (const e of i === 3 ? [-0.36, 0.3] : i === 6 ? [-0.3, 0.36] : [0]) pil(q, H3.trim, x + e, e ? 0.44 : 0.66, 18.62, 21.7, 0.1, m && !(i === 3 && e < 0) && !(i === 6 && e > 0) ? 0.25 : 0, { foot: false, cap: 0.6 }); }
  pipe(q, 0.1, 23.4, 0.1);
});

// ---------------------------------------------------------------- no. 6: yellow, in rough blocks from the pavement to the eaves, a bay with round shoulders on the corner

export const H6 = { long: 24.63, short: 22.98, corner: 4.92, wall: '#cbb88b', trim: '#cebc91', rough: '#c7b384', foot: '#9aa4a1', sash: 'sash#c9cbc6', slate: 'metal#585d61' } as const;
export const X6R = [2.06, 5.45, 7.95, 10.37, 12.94, 15.53, 18.04, 21.57], X6L = [2.5, 6.28, 8.9, 11.6, 14.2, 16.8, 20.46];
const T6 = H6.trim;
/** what frames the windows of one axis from the first storey to the fourth */
const axis6 = (q: Part, xs: readonly number[], gate = -1): void => {
  dress(q, 'h6 first', xs.filter((_, i) => i !== gate), (t) => {
    for (const s of [-1, 1]) { t.box(T6, s * 0.72 - 0.13, s * 0.72 + 0.13, 2.45, 5.0, 0, 0.1); for (const e of [-0.06, 0.06]) t.box(T6, s * 0.72 + e - 0.035, s * 0.72 + e + 0.035, 4.1, 4.75, 0.1, 0.13); scroll(t, T6, s * 0.72, 1.72, 2.26, 0, 0.3, 0.24); }
    wedges(t, T6, 0.58, 4.55, 0.42, 0.14); roofed(t, T6, 0.52, 4.75, 5.12, { out: 0.46, rise: 0.82, brackets: 0 }); carve(t, T6, 0, 5.34, 0.42, 0.34, 0.09, false);
    t.run([[-1.02, 0], [1.02, 0]], [[0, 2.24], [0.28, 2.27], [0.36, 2.36], [0.36, 2.46], [0, 2.5]], T6); t.prism(T6, [[-0.13, 1.62], [0.13, 1.62], [0.24, 2.26], [-0.24, 2.26]], 0, 0.16);
  });
  dress(q, 'h6 second', xs.filter((_, i) => i !== gate || gate > 0), (t) => { panel(t, T6, -0.74, 0.74, 6.5, 8.72, 0, 0.16, 0.08); wedges(t, T6, 0.58, 8.56, 0.36, 0.14); t.box(T6, -0.86, 0.86, 8.9, 9.0, 0, 0.2); carve(t, T6, 0, 9.16, 0.5, 0.36, 0.1); });
  dress(q, 'h6 third', xs, (t) => { panel(t, T6, -0.74, 0.74, 10.45, 13.04, 0, 0.16, 0.08); ledge(t, T6, 0.92, 10.42, 0.26); roofed(t, T6, 0.58, 13.0, 13.62, { out: 0.42, brackets: 0.62 }); wedges(t, T6, 0.5, 12.92, 0.34, 0.12); eggGable(t, T6, 1.0, 13.6, 0.72, 0.45); });
  dress(q, 'h6 fourth', xs, (t) => { panel(t, T6, -0.72, 0.72, 14.75, 16.7, 0, 0.14, 0.08); ledge(t, T6, 0.88, 14.72, 0.24); wedges(t, T6, 0.58, 16.6, 0.52, 0.12); t.run([[-0.98, 0], [0.98, 0]], [[0, 17.2], [0.16, 17.22], [0.3, 17.34], [0.3, 17.42], [0, 17.46]], T6); for (const s of [-1, 1]) orb(t, T6, [s * 0.62, 14.42, 0.1], [0.12, 0.13, 0.1], 6, 4); });
  dress(q, 'h6 fifth', xs, (t) => { bowed(t, T6, 0.55, 20.72, 0.22); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) t.box(T6, s * 0.68 - 0.13, s * 0.68 + 0.13, 18.98 + k * 0.62, 19.28 + k * 0.62, 0, 0.09); wave(t, T6, 0.78, 20.5, 0.15, (u) => 0.26 * (1 - u * u), 0.2, 8); t.prism(T6, [[-0.12, 20.7], [0.12, 20.7], [0.18, 21.14], [-0.18, 21.14]], 0, 0.2); });
};
/** smooth blocks that tie a corner together */
const quoin6 = (q: Part, x0: number, x1: number): void => { for (let k = 0; k < 28; k++) { const y = 9.95 + k * 0.42; if (y > 21.4) break; if (y > 17.9 && y < 18.85) continue; const s = k % 2 ? 0 : 0.18; q.box(T6, x0 + (x0 > 1 ? s : 0), x1 - (x0 > 1 ? 0 : s), y, y + 0.36, 0, 0.12); } };
const low6 = { top: 6.2, wall: H6.wall, rough: H6.rough, trim: T6, course: 0.46, len: 1.3, deep: 0.1, foot: [1.06, 0.13, H6.foot] as [number, number, string], split: 2.0 };
const cell6 = { w: 0.96, ring: 0.1, out: 0.05, m: 'sash#2a2d2b', rows: 3, cols: 2, as: 'sash' } as const, first6 = { w: 1.16, lo: 2.5, hi: 4.55, as: 'sash', m: H6.sash, ring: 0.01, out: 0.01 } as const;
const right6 = base([{ ...low6, a: 0, b: H6.long, holes: [...at(X6R.filter((_, i) => i !== 4), first6), { ...cell6, x: X6R[0], lo: 0.12, hi: 1.62 }, ...at([X6R[1], X6R[2], X6R[3], X6R[5], X6R[6], X6R[7]], { ...cell6, lo: 0.42, hi: 1.36 }), { x: X6R[4], w: 1.3, lo: 0, hi: 4.4, as: 'door', m: 'sash#45261f', light: 'glass', ring: 0.12 }] }], (q) => {
  axis6(q, X6R, 4); quoin6(q, 0, 1.0); quoin6(q, H6.long - 0.8, H6.long); { const t = new Part(); bowed(t, T6, 0.48, 1.62, 0.2); q.add(t, X6R[0], 0, 0); } q.box('#a34640', X6R[4] - 0.62, X6R[4] + 0.62, 2.35, 3.05, 0.42, 0.47); letters(q, '#e9ddc8', 'Hebenstreit', X6R[4], 2.72, 0.2, 0.472, 1.0, 0.004, true); for (const s of [-1, 1]) q.limb('iron#2a2a2a', [X6R[4] + s * 0.5, 3.0, 0], [X6R[4] + s * 0.5, 3.0, 0.45], 0.015, 0.015, 4);
  q.box('#26345c', 0.62, 1.42, 3.5, 3.78, 0.1, 0.13); q.detail(0.03, () => q.text('#e9e8e2', '1., Rockhgasse', 1.02, 3.58, 0.1, 0.132, 0, 6.4, true));
});
const left6 = base([{ ...low6, a: 0, b: H6.short, holes: [...at(X6L.slice(1), first6), { x: X6L[0], w: 2.1, lo: 0, hi: 3.9, arch: true, as: 'door', m: 'sash#33261f', ring: 0.22, out: 0.12, wedge: 0.4 }, ...at([X6L[4], X6L[5], X6L[6]], { ...cell6, lo: 0.1, hi: 1.62 }), { x: X6L[3], w: 1.05, lo: 0, hi: 1.7, as: 'door', m: 'sash#5a5f5d', ring: 0.1 }, ...at([X6L[1], X6L[2]], { w: 2.0, lo: 0.1, hi: 1.62, as: 'shop', kind: 'art', m: 'sash#2a2d2b', ring: 0.08 })] }], (q) => {
  axis6(q, X6L, 0); dress(q, 'h6 gate', [X6L[0]], (t) => { panel(t, T6, -0.74, 0.74, 6.5, 8.72, 0, 0.16, 0.08); wedges(t, T6, 0.58, 8.56, 0.36, 0.14); t.box(T6, -1.45, 1.45, 5.55, 5.85, 0, 1.0); for (const s of [-1, 1]) scroll(t, T6, s * 1.15, 4.3, 5.55, 0, 0.85, 0.32); t.balustrade(T6, -1.2, 1.2, 5.85, 0.9, 0.86, 0.26, 0.2); for (const s of [-1, 1]) { t.box(T6, s * 1.32 - 0.14, s * 1.32 + 0.14, 5.85, 6.85, 0.7, 1.0); t.box(T6, s * 1.32 - 0.1, s * 1.32 + 0.1, 5.85, 6.75, 0, 0.7); } carve(t, T6, 0, 4.75, 0.7, 0.6, 0.12); });
  quoin6(q, H6.short - 1.0, H6.short); quoin6(q, 0, 0.8); for (const x of X6L.slice(4)) { const t = new Part(); bowed(t, T6, 0.48, 1.62, 0.2); q.add(t, x, 0, 0); }
});
/** the corner: a door of the cellar restaurant, a window over it, the bay with three storeys on two brackets, its cap of slate */
const corner6 = base([{ ...low6, a: 0, b: H6.corner, holes: [{ x: 2.46, w: 1.16, lo: 2.5, hi: 4.55, as: 'sash', m: H6.sash, ring: 0.14, out: 0.06 }, { x: 2.46, w: 1.15, lo: 0, hi: 1.86, as: 'glazed', kind: 'restaurant', m: 'sash#7d8584', ring: 0.3, out: 0.1 }] }], (q) => {
  const C = 2.46; quoin6(q, 0, 0.42); quoin6(q, H6.corner - 0.42, H6.corner);
  { const t = new Part(); bowed(t, H6.foot, 0.575, 1.86, 0.3, -0.19, 0.1); q.add(t, C, 0, 0); } q.box(H6.foot, C - 0.9, C + 0.9, 1.86, 2.0, 0, 0.13);
  q.box('sash#c98238', C - 0.82, C + 0.82, 2.04, 2.34, 0.05, 0.12); letters(q, '#3a2114', 'Meer Salzgrotte', C, 2.19, 0.2, 0.122, 1.4, 0.004, true); q.quad('metal#6d6f6c', [C - 1.0, 2.4, 0.62], [C + 1.0, 2.4, 0.62], [C + 1.0, 2.52, 0], [C - 1.0, 2.52, 0]); q.quad('metal#4d4f4c', [C - 1.0, 2.5, 0], [C + 1.0, 2.5, 0], [C + 1.0, 2.38, 0.62], [C - 1.0, 2.38, 0.62], 0.6);
  for (const s of [-1, 1]) { q.box(s < 0 ? '#5b5f5e' : '#a9b9bd', C + s * 1.2 - 0.2, C + s * 1.2 + 0.2, 1.25, 2.25, 0.1, 0.15); q.flat('#d6d4cc', C + s * 1.2 - 0.16, C + s * 1.2 + 0.16, 1.3, s < 0 ? 1.75 : 2.0, 0.153); }
  for (const s of [-1, 1]) { q.box(T6, C + s * 1.05 - 0.26, C + s * 1.05 + 0.26, 1.1, 4.62, 0, 0.16); q.box(T6, C + s * 1.05 - 0.31, C + s * 1.05 + 0.31, 4.62, 4.74, 0, 0.22); const t = new Part(); scroll(t, T6, 0, 4.74, 5.42, 0, 0.92, 0.36); q.add(t, C + s * 1.05, 0, 0); } carve(q, '#a9966d', C, 5.12, 0.75, 0.5, 0.1); for (const s of [-1, 1]) carve(q, '#a9966d', C + s * 1.62, 5.14, 0.28, 0.42, 0.12);
  // outline of the bay: round shoulders, a flat face with sharp edges
  const half: Pt2[] = [[1.98, 0], [1.96, 0.2], [1.86, 0.44], [1.66, 0.64], [1.34, 0.76], [1.34, 0.98]], ring: Pt2[] = [...half.map(([x, z]): Pt2 => [C - x, z]), ...[...half].reverse().map(([x, z]): Pt2 => [C + x, z])];
  const face = (y0: number, y1: number, lo: number, hi: number, m: Mat, course: number): void => { for (let i = 0; i + 1 < ring.length; i++) q.on(ring[i], ring[i + 1], (t, L) => { const wide = L > 2, slit = i === 2 || i === 8, w = wide ? 1.2 : 0.34; const wins = wide || slit ? [{ x: L / 2, w: Math.min(w, L - 0.06), lo, hi }] : []; t.curve(() => t.wall(m, 0, L, y0, y1, wins, 0, 0.2)); for (const v of wins) t.casement(v, -0.18, H6.sash, wide ? 2 : 1, 0, '#33424a'); if (wide) { panel(t, T6, L / 2 - 0.74, L / 2 + 0.74, lo, hi + 0.14, 0, 0.14, 0.07); for (let k = 0; y0 + 0.3 + k * course < y1 - 0.2; k++) { const y = y0 + 0.3 + k * course, inner = y + course > lo - 0.1 && y < hi + 0.2 ? 0.84 : 0; for (const s of inner ? [-1, 1] : [0]) t.box(H6.rough, s < 0 ? 0.02 : s > 0 ? L / 2 + inner : 0.02, s < 0 ? L / 2 - inner : L - 0.02, y, y + course - 0.05, 0, 0.05); } } }); };
  const round = (y0: number, y1: number, d: number, m: Mat = T6): void => { q.run(ring, [[0, y0], [d * 0.45, y0 + 0.02], [d * 0.55, y0 + (y1 - y0) * 0.45], [d * 0.95, y0 + (y1 - y0) * 0.6], [d, y1 - 0.03], [0, y1]], m); };
  q.volume(ring, 5.4, 5.6, T6, T6, [], T6); round(5.36, 5.72, 0.24); face(5.6, 9.3, 6.5, 8.56, H6.wall, 0.44); round(6.2, 6.46, 0.14); face(9.3, 13.35, 10.45, 12.9, H6.wall, 0.46); round(9.3, 9.88, 0.2); face(13.35, 17.65, 14.75, 16.6, H6.wall, 0.46); round(13.2, 13.62, 0.24); round(17.5, 18.2, 0.36);
  q.volume(ring, 18.0, 18.2, T6, null); q.detail(0.15, () => q.on(ring[5], ring[6], (t, L) => { for (let k = 0; k < 9; k++) t.box(T6, 0.1 + (k * (L - 0.38)) / 8, 0.28 + (k * (L - 0.38)) / 8, 17.62, 17.84, 0, 0.3); }));
  { const t = new Part(); wedges(t, T6, 0.58, 8.56, 0.36, 0.13); carve(t, '#8f8468', 0, 9.05, 0.6, 0.5, 0.1); t.box(T6, -0.95, 0.95, 8.74, 8.84, 0, 0.2); roofed(t, T6, 0.58, 13.0, 13.62, { out: 0.36, brackets: 0.8 }); eggGable(t, T6, 1.02, 13.6, 0.75, 0.42, '#d8c99a', 'metal#6d6a60'); ledge(t, T6, 0.92, 10.42, 0.22); ledge(t, T6, 0.88, 14.72, 0.22); wedges(t, T6, 0.58, 16.6, 0.5, 0.1); for (const s of [-1, 1]) orb(t, T6, [s * 0.66, 14.42, 0.1], [0.13, 0.15, 0.1], 6, 4); q.add(t, C, 0, 0.98); }
  // cap
  const tip: V3 = [C, 19.9, 0.42], o = ring.map(([x, z]): V3 => [C + (x - C) * 1.14, 18.2, z * 1.26]), mid = ring.map(([x, z]): V3 => [C + (x - C) * 0.34, 18.75, 0.1 + z * 0.62]); for (let i = 0; i + 1 < o.length; i++) { q.quad(H6.slate, o[i], o[i + 1], mid[i + 1], mid[i]); q.tri(H6.slate, mid[i], mid[i + 1], tip); }
  q.lathe('#cdbb8f', [[0.1, 19.6], [0.17, 19.82], [0.09, 19.9], [0.2, 20.1], [0.18, 20.26], [0.07, 20.4], [0.09, 20.62], [0.02, 21.2]], C, 0.42, 8);
});

export const helferstorfer: Pieces = { helferstorferNo3: no3, helferstorferNo6L: left6, helferstorferNo6C: corner6, helferstorferNo6R: right6 };

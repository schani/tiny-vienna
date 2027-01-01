import { hands } from '../../clockHands';
import type { Pt2 } from '../../../types';
import { statue } from '../../heroes/eastKit';
import { Part } from '../../heroes/iconicKit';
import { frame as panel, volute } from '../../heroes/palaceKit';
import type { Pieces } from '../plan';
import { bay, bayCornice, dressAll, loft, round, type BayFloor, type Dress } from './houseKit';
import { letters, type Hole } from './herrengassePieces';
import { orb } from './minoritenplatzPieces';
import { at, base, carve, plateOf, type Stretch } from './ringKit';
import { number } from './suedwestKit';

/** What only the houses of the Wipplingerstraße have. Each stands on the plane z = 0 of its front, metres from its left end. */

// ---------------------------------------------------------------- no. 5: shells over the windows, a round bay on the corner to the Jordangasse

export const W5 = { wall: '#d2c9b6', trim: '#d6cebd', rough: '#cbc2af', foot: '#a5a39e', sash: 'sash#5b3630' } as const;
const T5 = W5.trim, wood5 = 'sash#4a3a30';
export const X5 = [1.35, 3.79, 6.25, 8.7, 12.0], JOR = [2.1, 5.1, 8.1];
const low5 = { top: 7.72, wall: W5.wall, rough: W5.rough, trim: T5, course: 0.42, len: 9, deep: 0.1, foot: [0.75, 0.16, W5.foot] as [number, number, string], split: 4.52 };
const mezz = { lo: 4.62, hi: 7.14, as: 'sash', m: wood5, ring: 0.09, out: 0.06, rows: 0 } as const;
const storeys5 = (wide: number): Dress[] => [
  { half: wide, lo: 8.95, hi: 11.3, frame: 0.16, strips: true, frieze: 'carve', hood: ['round', 12.12, 0.42, wide > 0.6 ? 0.78 : 0.68], fill: 'shell', bracket: 0.5, sill: 0.16, below: ['carve', 8.16] },
  { half: wide, lo: 13.25, hi: 15.4, frame: 0.16, frieze: 'flower', hood: ['gable', 16.15, 0.4, 0.52], bracket: 0.55, sill: 0.28, feet: true },
  { half: wide, lo: 17.4, hi: 19.25, frame: 0.2, frieze: 'carve', hood: ['level', 19.95, 0.34], bracket: 0, sill: 0.12 }, { half: wide, lo: 20.88, hi: 22.7, frame: 0.15, key: 'stone', sill: 0.1 }];
export const singles5 = storeys5(0.5), pairs5 = storeys5(0.93);
/** post between two lights, with a head on it */
export const post5 = (q: Part, xs: number[], floors = [0, 1, 2]): void => { for (const x of xs) for (const [i, [lo, hi]] of [[8.95, 11.3], [13.25, 15.4], [17.4, 19.25]].entries()) if (floors.includes(i)) { q.box(T5, x - 0.13, x + 0.13, lo, hi, 0, 0.1); q.box(T5, x - 0.17, x + 0.17, hi - 0.12, hi, 0, 0.15); q.detail(0.08, () => orb(q, T5, [x, hi - 0.4, 0.1], [0.08, 0.16, 0.07], 6, 4)); } };
/** ledge between shop and mezzanine, panels over the shops */
export const seam5 = (q: Part, a: number, b: number, z = 0): void => { q.run([[a, z], [b, z]], [[0, 4.3], [0.1, 4.33], [0.2, 4.44], [0.2, 4.5], [0, 4.54]], T5); };
/** smooth blocks at a corner that stands out */
const corner5 = (q: Part, a: number, b: number): void => { for (let k = 0; 8.2 + k * 0.45 < 22.6; k++) { const y = 8.2 + k * 0.45; if (k % 2) continue; q.box(W5.rough, a, b, y, y + 0.38, 0, 0.09); } };
const shop5 = { lo: 0.4, hi: 3.55, as: 'shop', m: 'sash#74776f', ring: 0.08, out: 0.06, rise: 0.12 } as const;
const roma = (q: Part, x: number, y: number, s: number, z: number): void => { q.box('#c9d3d6', x - s, x + s, y - s * 0.62, y + s * 0.62, z, z + 0.02); q.box('#2c5a78', x - s * 0.86, x + s * 0.86, y - s * 0.5, y + s * 0.5, z + 0.02, z + 0.03); letters(q, '#dfe6e8', 'ROMA', x, y, s * 0.62, z + 0.032, s * 1.5, 0.004, false); };
const main5 = base([{ ...low5, a: 0, b: 14.15, holes: [{ x: 1.45, w: 1.33, lo: 0, hi: 3.75, arch: true, as: 'door', m: 'sash#40332b', ring: 0.18, out: 0.1, light: 'glass' }, { x: 6.1, w: 7.6, lo: 0.02, hi: 4.25, as: 'none', open: true }, { x: X5[4], w: 2.55, ...shop5, kind: 'beauty' }, { ...mezz, x: 1.45, w: 1.3 }, { ...mezz, x: 3.67, w: 1.05 }, { ...mezz, x: 5.1, w: 0.75 }, { ...mezz, x: 6.5, w: 1.05 }, { ...mezz, x: X5[3], w: 1.45 }, { ...mezz, x: X5[4], w: 2.5, cols: 3 }] }], (q) => {
  dressAll(q, 'w5 single', T5, X5.slice(0, 4), singles5); dressAll(q, 'w5 pair', T5, [X5[4]], pairs5); post5(q, [X5[4]]); corner5(q, 10.0, 10.5); seam5(q, 0, 2.2); seam5(q, 10.3, 14.15);
  for (const x of [4.45, 5.8]) { q.column(T5, x, 0.1, 4.62, 7.0, 0.09, 8, 0.2); q.box(T5, x - 0.16, x + 0.16, 7.0, 7.12, 0, 0.24); }
  panel(q, T5, 10.85, 13.15, 3.72, 4.2, 0, 0.08, 0.05); q.box('#c9c6bd', 0.75, 2.05, 3.93, 4.22, 0.1, 0.13); q.detail(0.03, () => { for (const [i, s] of ['GAETANO DONIZETTI', 'KOMPONIST'].entries()) letters(q, '#6d6a62', s, 1.4, 4.13 - i * 0.1, 0.07, 0.132, 1.1, 0.002); }); carve(q, T5, 1.45, 3.86, 0.3, 0.34, 0.12);
  // the dry cleaner's: a white box before the wall with two panes, the door set back between them
  const W = '#d9d6cd'; q.box(W, 2.3, 9.9, 2.85, 4.25, -0.1, 0.22); letters(q, '#25262a', 'PUTZEREI', 6.0, 3.58, 0.86, 0.225, 6.0, 0.02); for (const x of [3.0, 9.2]) q.detail(0.04, () => { for (let k = 0; k < 6; k++) q.flat('#8c8a84', x - 0.17, x + 0.17, 3.06 + k * 0.06, 3.09 + k * 0.06, 0.222); });
  q.box('#e4e2dc', 2.2, 10.0, 4.25, 4.33, -0.05, 0.42); q.quad('#dedcd6', [2.2, 2.68, 1.05], [10.0, 2.68, 1.05], [10.0, 2.85, 0.2], [2.2, 2.85, 0.2]); q.quad('#b5b2aa', [2.2, 2.84, 0.2], [10.0, 2.84, 0.2], [10.0, 2.67, 1.05], [2.2, 2.67, 1.05], 0.7); q.box('#dedcd6', 2.2, 10.0, 2.52, 2.69, 1.03, 1.06);
  for (const [a, b] of [[2.42, 5.4], [6.72, 9.78]]) { q.shop('hair', a, b, 0.62, 2.62, 0.06, { frame: W, unit: [2.3, 9.9] }); q.box(W, a - 0.12, a, 0, 2.85, -0.1, 0.14); q.box(W, b, b + 0.12, 0, 2.85, -0.1, 0.14); q.box(W, a, b, 0, 0.62, -0.1, 0.14); q.box(W, a, b, 2.62, 2.85, -0.1, 0.14); }
  for (const [a, b] of [[5.52, 5.52], [6.6, 6.6]]) q.quad(W, [a, 0, -0.9], [b, 0, 0.1], [b, 2.85, 0.1], [a, 2.85, -0.9]); q.quad(W, [6.6, 0, 0.1], [6.6, 0, -0.9], [6.6, 2.85, -0.9], [6.6, 2.85, 0.1]); q.pane({ x: 6.06, w: 1.08, lo: 0.05, hi: 2.4 }, -0.88, 'sash#d9d6cd', 1, 0, 0.09); q.box(W, 5.5, 6.62, 2.4, 2.85, -0.95, -0.85); q.quad(W, [5.5, 2.85, 0.1], [6.62, 2.85, 0.1], [6.62, 2.85, -0.9], [5.5, 2.85, -0.9], 0.6); q.quad('#8b8881', [5.5, 0.02, 0.15], [6.62, 0.02, 0.15], [6.62, 0.02, -0.9], [5.5, 0.02, -0.9]);
  // the hairdressers' supplier: sign out over the street, banner and strip in the window
  q.box('#2c5a78', 10.02, 10.12, 2.95, 3.75, 0.3, 1.5); for (const s of [1, -1]) q.quad('#d8e0e2', [10.07 + s * 0.055, 3.1, 0.9 - s * 0.4], [10.07 + s * 0.055, 3.1, 0.9 - s * -0.4], [10.07 + s * 0.055, 3.6, 0.9 + s * 0.4], [10.07 + s * 0.055, 3.6, 0.9 - s * 0.4]); q.limb('iron#54575a', [10.07, 3.35, 0], [10.07, 3.35, 0.32], 0.03, 0.03, 5);
  q.box('#2c5a78', 12.55, 13.1, 1.75, 3.35, -0.13, -0.11); roma(q, 12.82, 3.1, 0.2, -0.108); q.box('#2f6f7c', 10.75, 13.25, 0.42, 0.98, -0.14, -0.1); letters(q, '#dfe6e6', 'keep styling', 12.0, 0.68, 0.42, -0.095, 2.2, 0.004, false); number(q, 1.45, 3.35, '5', '#26345c', -0.1);
});
/** a wall of the Jordangasse with its axes: pairs of lights at some, single ones at others */
const wide5: Stretch['holes'][number] = { ...mezz, x: 2.2, w: 2.5, cols: 3 };
const jordan1 = base([{ ...low5, a: 0, b: 4.4, holes: [{ x: 2.2, w: 2.55, ...shop5, hi: 3.62, kind: 'beauty' }, wide5] }], (q) => {
  dressAll(q, 'w5 pair', T5, [2.2], [pairs5[0], pairs5[1], pairs5[3]]); post5(q, [2.2]); { const g = new Part(); panel(g, T5, -1.1, 1.1, 17.3, 19.45, 0, 0.2, 0.09); q.add(g, 2.2, 0, 0); } for (const s of [-1, 1]) panel(q, T5, 2.2 + s * 0.55 - 0.32, 2.2 + s * 0.55 + 0.32, 17.55, 19.15, 0, 0.06, 0.04); q.run([[0.9, 0], [3.5, 0]], [[0, 19.6], [0.18, 19.66], [0.34, 19.82], [0.34, 19.92], [0, 19.97]], T5);
  seam5(q, 0, 4.4); panel(q, T5, 1.05, 3.35, 3.74, 4.2, 0, 0.08, 0.05); q.box('#2c5a78', 2.85, 3.4, 1.9, 3.5, -0.13, -0.11); roma(q, 3.12, 3.25, 0.2, -0.108); q.box('#c5b9a8', 0.95, 2.8, 0.42, 3.5, -0.15, -0.125); q.detail(0.3, () => { orb(q, '#b58f78', [1.95, 2.15, -0.12], [0.36, 0.52, 0.03], 10, 6); orb(q, '#2e2826', [1.85, 2.85, -0.11], [0.62, 0.45, 0.03], 10, 5); q.prism('#b58f78', [[1.5, 0.45], [2.55, 0.45], [2.3, 1.4], [2.05, 1.75], [1.8, 1.7], [1.7, 1.35]], -0.125, -0.115); });
  plateOf(q, 0.62, 5.4, 0.1, '1., Jordangasse');
});
const jordan2 = base([{ ...low5, a: 0, b: 10.21, holes: [...at(JOR, { ...mezz, w: 1.62 }), { x: JOR[0], w: 1.6, lo: 0.75, hi: 3.5, as: 'none' }, { x: JOR[1], w: 1.7, ...shop5, kind: 'home' }, { x: JOR[2], w: 1.7, ...shop5, lo: 0.1, as: 'glazed', kind: 'home' }] }], (q) => {
  dressAll(q, 'w5 single2', T5, JOR, singles5.slice(0, 2)); dressAll(q, 'w5 pair2', T5, [JOR[0], JOR[2]], pairs5.slice(2)); post5(q, [JOR[0], JOR[2]], [2]); corner5(q, 0.02, 0.62); corner5(q, 9.6, 10.19); seam5(q, 0, 10.21);
  // niche with a figure, a blind arch over it
  q.arc(T5, JOR[1], 18.9, 0.46, 0.62, 0, 0.12, 0, Math.PI, 12); for (const s of [-1, 1]) q.box(T5, JOR[1] + s * 0.54 - 0.08, JOR[1] + s * 0.54 + 0.08, 17.5, 18.9, 0, 0.12); q.arc('#a39a88', JOR[1], 18.9, 0, 0.46, 0, 0.012, 0, Math.PI, 12); q.flat('#a39a88', JOR[1] - 0.46, JOR[1] + 0.46, 17.5, 18.9, 0.012); q.box(T5, JOR[1] - 0.62, JOR[1] + 0.62, 17.3, 17.5, 0, 0.5); q.lathe(T5, [[0.05, 16.9], [0.32, 17.1], [0.42, 17.3]], JOR[1], 0.05, 8); statue(q, T5, JOR[1], 17.5, 0.2, 1.65, 1); carve(q, T5, JOR[1], 19.75, 0.5, 0.36, 0.08); panel(q, T5, JOR[1] - 0.6, JOR[1] + 0.6, 20.9, 22.4, 0, 0.12, 0.06); q.arc(T5, JOR[1], 22.4, 0.48, 0.6, 0, 0.08, 0, Math.PI, 10);
  panel(q, T5, 1.3, 2.9, 3.72, 4.2, 0, 0.08, 0.05); panel(q, T5, 4.3, 5.9, 3.72, 4.2, 0, 0.08, 0.05); panel(q, T5, 7.3, 8.9, 3.72, 4.2, 0, 0.08, 0.05); q.box('#d9d6cc', 1.35, 2.85, 0.75, 3.5, 0, 0.03); q.box('metal#8f918d', 2.1, 2.75, 2.55, 3.05, 0.03, 0.42);
});
const jordan3 = base([{ ...low5, a: 0, b: 4.49, holes: [{ x: 2.24, w: 2.4, ...shop5, kind: 'home' }, { ...wide5, x: 2.24 }] }], (q) => { dressAll(q, 'w5 pair', T5, [2.24], pairs5); post5(q, [2.24]); seam5(q, 0, 4.49); panel(q, T5, 1.1, 3.4, 3.74, 4.2, 0, 0.08, 0.05); });
/** the corner: door of the shop, a window in a deep arch, over it a round bay of four storeys with a drum for each ledge */
const ring5 = (C: number): Pt2[] => round(C, -0.12, 1.32, [-96, -76, -37, -21, 21, 37, 76, 96]);
const floor5 = (y: [number, number], lo: number, hi: number, more: Partial<BayFloor> = {}): BayFloor => ({ y, lo, hi, wins: { 1: 0.72, 3: 0.82, 5: 0.72 }, ledge: [0.75, 0.3], below: 'panel', ...more });
const turret5 = base([{ ...low5, a: 0, b: 2.26, course: 0.42, holes: [{ x: 1.13, w: 1.42, lo: 0.05, hi: 3.62, as: 'glazed', kind: 'beauty', m: 'sash#2e2f2e', ring: 0.12, out: 0.08 }, { x: 1.13, w: 1.4, lo: 4.62, hi: 7.05, arch: true, as: 'sash', m: wood5, ring: 0.28, out: 0.12 }] }], (q) => {
  const C = 1.13, r = ring5(C); q.box('#4a3338', C - 1.25, C + 1.25, 3.72, 4.2, 0.1, 0.2); letters(q, '#d8d4cf', 'IHR FRISEURBEDARF', C + 0.28, 3.96, 0.2, 0.202, 1.75, 0.004, false); roma(q, C - 0.95, 3.96, 0.2, 0.2); q.run([[C - 1.4, 0], [C + 1.4, 0]], [[0, 4.22], [0.2, 4.26], [0.36, 4.42], [0.36, 4.5], [0, 4.56]], T5); q.detail(0.06, () => { for (const s of [-1, 1]) for (let k = 0; k < 9; k++) q.arc(T5, C + s * 0.84, 4.9 + k * 0.17, 0.03, 0.07, 0.12, 0.15, 0, Math.PI * 2, 6); }); q.detail(0.03, () => letters(q, '#d5d7d4', 'keep styling', C + 0.3, 1.2, 0.16, -0.08, 0.7, 0.003, false));
  loft(q, T5, r, C, -0.12, [[7.12, 0.72], [7.2, 0.8], [7.42, 0.98], [7.62, 1.08], [7.72, 1.12]]); q.run(r, [[0.14, 7.72], [0.17, 7.74], [0.2, 7.86], [0.36, 7.92], [0.4, 8.08], [0.4, 8.14], [0, 8.22]], T5); q.detail(0.06, () => { for (let i = 0; i < 34; i++) { const a = ((-88 + i * 5.33) * Math.PI) / 180, g = new Part(); g.box(T5, -0.035, 0.035, 7.78, 7.88, 0, 0.07); q.add(g, C + 1.5 * Math.sin(a), 0, -0.12 + 1.5 * Math.cos(a), a); } });
  bay(q, { ring: r, wall: T5, trim: T5, sash: W5.sash, curved: true, floors: [floor5([8.2, 12.85], 8.98, 11.35), floor5([12.85, 17.05], 13.4, 15.45), floor5([17.05, 20.65], 17.5, 19.25, { ledge: [0.7, 0.28] }), floor5([20.65, 23.7], 21.0, 22.55, { below: 'plain', ledge: [0.12, 0.05] })] });
  bayCornice(q, T5, r, 23.55, 24.72, 0.85, 0.42); loft(q, 'metal#8c9599', r, C, -0.12, [[24.84, 1], [25.1, 0.7], [25.32, 0.06]]);
});
const stub = (length: number, o: typeof low5): ReturnType<typeof base> => base([{ ...o, a: 0, b: length, holes: [] }]);

// ---------------------------------------------------------------- no. 3: the yellow house with a bay under a dome

export const W3 = { wall: '#b9a67d', trim: '#bdab84', rough: '#b19e75', foot: '#6a5d52', sash: 'sash#3c4a49', copper: 'metal#7fae9c' } as const;
const T3 = W3.trim, C3 = 8.6, copper: string = W3.copper;
export const X3 = [1.41, 3.93, 13.28, 15.79];
const mezz3 = { lo: 4.25, hi: 6.6, as: 'sash', m: W3.sash, ring: 0.07, out: 0.05 } as const;
const storeys3: Dress[] = [
  { half: 0.48, lo: 8.6, hi: 10.95, frame: 0.12, strips: true, frieze: 'blocks', hood: ['swung', 11.6, 0.42, 0.85], fill: 'carve', bracket: 0.5, below: ['balusters', 7.82] },
  { half: 0.48, lo: 13.03, hi: 15.13, frame: 0.12, frieze: 'blocks', hood: ['swung', 15.95, 0.4, 0.55], bracket: 0.6, sill: 0.3, feet: true, below: ['carve', 12.45] },
  { half: 0.47, lo: 17.25, hi: 19.2, frame: 0.12, frieze: 'blocks', hood: ['level', 19.88, 0.36], bracket: 0.35, sill: 0.12 },
  { half: 0.46, lo: 21.2, hi: 22.95, frame: 0.12, frieze: 'blocks', hood: ['level', 23.6, 0.3], bracket: 0.3, sill: 0.26, feet: true, below: ['carve', 20.35] }];
const bay3 = (z = 0): Pt2[] => ([[-2.0, 0], [-1.84, 0.18], [-0.93, 1.09], [-0.6, 1.09], [0.6, 1.09], [0.93, 1.09], [1.84, 0.18], [2.0, 0]] as Pt2[]).map(([x, y]) => [C3 + x, y + z]);
const no3 = base([{ top: 7.4, wall: W3.wall, rough: W3.rough, trim: T3, course: 0.39, len: 9, deep: 0.1, foot: [0.01, 0.01, W3.foot], split: 3.62, a: 0, b: 16.93, holes: [...at(X3, { ...mezz3, w: 1.18 }), { ...mezz3, x: C3 - 2.18, w: 0.74 }, { ...mezz3, x: C3 + 2.18, w: 0.74 }, { ...mezz3, x: C3, w: 1.3, hi: 6.2, arch: true, ring: 0.16, out: 0.08 }, { x: 4.05, w: 8.0, lo: 0, hi: 3.36, as: 'none', open: true }, { x: 10.55, w: 4.9, lo: 0, hi: 3.36, as: 'none', open: true }, { x: 13.9, w: 1.5, lo: 0, hi: 2.95, as: 'door', m: 'sash#27443c', ring: 0.08, out: 0.05 }] as Hole[] }], (q) => {
  dressAll(q, 'w3 axis', T3, X3, storeys3); q.run([[-0.1, 0], [17.03, 0]], [[0, 3.34], [0.2, 3.38], [0.3, 3.52], [0.62, 3.6], [0.7, 3.76], [0.7, 3.86], [0, 3.95]], T3); q.run([[0, 0], [16.93, 0]], [[0, 4.0], [0.14, 4.03], [0.14, 4.14], [0, 4.18]], T3);
  // the bay: a trumpet over the arched window, four storeys, the dome
  const r = bay3(), trumpet = round(C3, 0, 1.0, [-90, -72, -54, -36, -18, 0, 18, 36, 54, 72, 90]).map(([x, z]): Pt2 => [C3 + (x - C3) * 1.95, z * 1.12]); loft(q, T3, trumpet, C3, 0, [[6.42, 0.5], [6.55, 0.62], [6.75, 0.76], [6.95, 0.88], [7.15, 0.97], [7.3, 1.02]].map(([y, s]) => [y, s] as [number, number])); q.arc(T3, C3, 5.55, 0.81, 1.02, 0, 0.22, 0, Math.PI, 14); for (const s of [-1, 1]) q.box(T3, C3 + s * 0.915 - 0.105, C3 + s * 0.915 + 0.105, 3.95, 5.55, 0, 0.22); q.detail(0.06, () => { for (let k = 0; k < 16; k++) { const a = (Math.PI * (k + 0.5)) / 16; orb(q, T3, [C3 + Math.cos(a) * 0.915, 5.55 + Math.sin(a) * 0.915, 0.22], [0.05, 0.05, 0.04], 5, 3); } });
  q.run(trumpet, [[0.02, 7.24], [0.06, 7.28], [0.1, 7.42], [0.26, 7.5], [0.34, 7.68], [0.34, 7.76], [0, 7.84]], T3); q.volume(trumpet, 7.5, 7.8, T3, null);
  const wins = { 1: 0.8, 3: 1.08, 5: 0.8 }; bay(q, { ring: r, wall: W3.wall, trim: T3, sash: W3.sash, floors: [{ y: [7.8, 12.35], lo: 8.6, hi: 10.95, wins, below: 'balusters', frame: 0.09, ledge: [0.45, 0.4] }, { y: [12.35, 16.65], lo: 13.03, hi: 15.15, wins, below: 'panel', frame: 0.09, ledge: [0.5, 0.45] }, { y: [16.65, 20.55], lo: 17.4, hi: 19.3, wins, below: 'balusters', frame: 0.09, ledge: [0.5, 0.45] }, { y: [20.55, 24.1], lo: 21.25, hi: 22.85, wins, below: 'panel', frame: 0.09, ledge: [0.2, 0.1] }] });
  bayCornice(q, T3, r, 24.0, 25.12, 0.75, 0.62, copper); const dome = round(C3, -0.75, 1.72, Array.from({ length: 19 }, (_, i) => -180 + i * 20)); q.volume(dome, 25.0, 25.3, copper, copper); loft(q, 'metal#8b9aa8', dome, C3, -0.75, [[25.3, 1], [26.1, 0.985], [26.8, 0.9], [27.35, 0.72], [27.7, 0.46], [27.85, 0.18], [27.9, 0.02]]); q.detail(0.15, () => { for (let i = 0; i < 18; i += 1) { const a = (i * 20 * Math.PI) / 180, p = (s: number, y: number): [number, number, number] => [C3 + Math.sin(a) * 1.74 * s, y, -0.75 + Math.cos(a) * 1.74 * s]; for (const [s0, y0, s1, y1] of [[1, 25.3, 0.985, 26.1], [0.985, 26.1, 0.9, 26.8], [0.9, 26.8, 0.72, 27.35], [0.72, 27.35, 0.46, 27.7]]) q.limb('metal#7b8a98', p(s0, y0), p(s1, y1), 0.03, 0.03, 3); } }); q.limb('metal#8b9aa8', [C3, 27.8, -0.75], [C3, 29.3, -0.75], 0.07, 0.01, 6); orb(q, 'metal#8b9aa8', [C3, 28.0, -0.75], [0.16, 0.12, 0.16], 8, 4);
  // sausage shop on the left: red stone, louvres, a red awning
  const R = '#8f6a60'; q.box(R, 0.02, 8.05, 2.75, 3.36, -0.12, 0.08); q.quad(R, [0.02, 2.75, 0.1], [8.05, 2.75, 0.1], [8.05, 3.34, 0.4], [0.02, 3.34, 0.4]); for (const x of [0.02, 2.55, 5.1, 7.65]) q.box(R, x, x + 0.4, 0, 2.8, -0.15, 0.1); for (const [i, a] of [0.42, 2.95, 5.5].entries()) { q.detail(0.05, () => { q.flat('#6d6a66', a, a + 2.15, 2.25, 2.75, -0.1); for (let k = 0; k < 7; k++) q.box('metal#a9a8a3', a, a + 2.15, 2.27 + k * 0.07, 2.3 + k * 0.07, -0.1, -0.05); }); q.shop('food', a, a + 2.15, i === 1 ? 0.05 : 0.45, 2.22, -0.14, { frame: '#3b2f2b', unit: [0.02, 8.05], door: i === 1 }); if (i !== 1) q.box(R, a, a + 2.15, 0, 0.45, -0.15, 0.06); }
  q.quad('cloth#8d2f33', [0.1, 1.98, 1.7], [5.5, 1.98, 1.7], [5.5, 2.32, 0.1], [0.1, 2.32, 0.1]); q.quad('cloth#6d2529', [5.5, 1.97, 1.7], [0.1, 1.97, 1.7], [0.1, 2.31, 0.1], [5.5, 2.31, 0.1], 0.7); q.box('metal#c9c6c0', 0.1, 5.5, 1.93, 2.0, 1.68, 1.74); q.box('cloth#8d2f33', 0.12, 5.48, 1.68, 1.93, 1.7, 1.71); q.detail(0.03, () => { for (let k = 0; k < 9; k++) letters(q, '#e8ddd8', 'RADATZ', 0.45 + k * 0.58, 1.8, 0.1, 1.715, 0.42, 0.003, false); }); q.box('#dcd9d3', 0.75, 2.95, 2.45, 3.2, 0.36, 0.48); letters(q, '#5b2f4c', 'RADATZ', 1.85, 2.92, 0.34, 0.485, 1.8, 0.006); q.detail(0.03, () => letters(q, '#3b3338', 'Schmeckt', 1.95, 2.6, 0.17, 0.485, 1.0, 0.004));
  // the deli in the former jeweller's: olive board, slate, a dark shop front; the clock on its sign
  q.box('#6f6847', 8.12, 12.98, 2.55, 3.34, -0.1, 0.14); letters(q, '#e0d9c6', 'SUPERFOOD DELI', 10.5, 2.97, 0.5, 0.145, 4.2, 0.005); q.box('#4e5453', 8.12, 12.98, 2.12, 2.55, -0.1, 0.2); q.box('#23262a', 8.12, 8.4, 0, 2.12, -0.15, 0.1); q.box('#a19c92', 12.72, 12.98, 0, 2.12, -0.15, 0.1); q.box('#23262a', 8.4, 12.72, 0, 0.5, -0.15, 0.05); q.shop('food', 8.4, 10.6, 0.5, 2.12, -0.12, { frame: '#1f2225', unit: [8.12, 12.98] }); q.shop('food', 11.5, 12.72, 0.5, 2.12, -0.12, { frame: '#1f2225', unit: [8.12, 12.98] }); q.shop('food', 10.6, 11.5, 0.05, 2.12, -0.3, { frame: '#1f2225', unit: [8.12, 12.98], door: true });
  { const g = new Part(); g.box('#8a7434', -0.06, 0.06, 4.12, 4.8, 0.3, 2.3); for (const s of [1, -1]) { const e = new Part(); letters(e, '#e0d9c6', 'SUPERFOOD', 0, 4.6, 0.24, 0.065, 1.6, 0.004); letters(e, '#e0d9c6', 'DELI', 0, 4.3, 0.24, 0.065, 1.6, 0.004); g.add(e, 0, 0, 1.3, (s * Math.PI) / 2); const c = new Part(); c.arc('metal#9a6f4f', 0, 5.28, 0.38, 0.45, -0.14, 0.15, 0, Math.PI * 2, 18); c.arc('#dcdcd6', 0, 5.28, 0, 0.38, 0.1, 0.12, 0, Math.PI * 2, 18); c.detail(0.04, () => { for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; c.box('#2b2b2b', Math.sin(a) * 0.31 - 0.015, Math.sin(a) * 0.31 + 0.015, 5.28 + Math.cos(a) * 0.31 - 0.03, 5.28 + Math.cos(a) * 0.31 + 0.03, 0.12, 0.125); } hands(c, '#2b2b2b', 0, 5.28, 0.13, 0.34); }); g.add(c, 0, 0, 1.3, (s * Math.PI) / 2); } q.add(g, 10.0, 0, 0); q.limb('iron#4a4030', [10.0, 4.85, 0], [10.0, 4.85, 1.7], 0.03, 0.03, 5); }
  // the way in with the white cartouche AB, dark boarding on its right
  orb(q, '#cfc9bd', [13.9, 3.2, 0.1], [0.2, 0.18, 0.09], 8, 5); for (const s of [-1, 1] as const) { volute(q, '#cfc9bd', 13.9 + s * 0.2, 3.24, 0.1, 0.1, s, 0.05); } letters(q, '#a59a85', 'AB', 13.9, 3.2, 0.16, 0.185, 0.22, 0.01); q.box('#c5c1b8', 13.08, 13.16, 0, 2.2, 0, 0.1); number(q, 13.3, 1.95, '3', '#26345c', 0.06);
  q.box('#2f3b3a', 14.75, 16.9, 0, 3.0, 0, 0.12); q.pane({ x: 15.45, w: 0.8, lo: 0.1, hi: 2.1 }, 0.125, 'sash#2f3b3a', 1, 0, 0.05, '#20282a'); letters(q, '#dcd3c4', 'Cakesie Sweets', 15.82, 2.55, 0.3, 0.125, 1.9, 0.004);
});

export const wipplingerA: Pieces = { wipplingerNo5: main5, wipplingerNo5C: turret5, wipplingerNo5J1: jordan1, wipplingerNo5J2: jordan2, wipplingerNo5J3: jordan3, wipplingerNo5S1: stub(0.31, low5), wipplingerNo5S2: stub(0.34, low5), wipplingerNo3: no3 };

import type { FrontPlan, FrontRow, Pieces } from '../plan';
import type { Mat, Part } from '../../heroes/iconicKit';
import { peak, swing, volutes } from './hoodKit';
import { all, chance, curl, type Draw, ground, type Hole, IRON, type Pt, sprig } from './laneKit';
import { NONE, from, place } from './lineKit';
import { nameplate } from './nameplate';

export const pieces: Pieces = {};
const CAP = 'metal#7d8385';

// ---------------------------------------------------------------- 5: Zum kleinen Ofenloch, a Renaissance house with scratched plaster in two colours
const W5 = '#aaa595', R5 = '#845b4e', C5 = '#cbc3b0', D5 = '#96907f', P5 = '#c3bca9', BR = 'sash#3c3733', S5 = place(0, 9.56, [2.9, 6.3]), A5 = place(1, 8.7, [3.3, 6.3]), B5 = place(2, 15.76, from(1.4, 5, 2.95));
/** band of triangles, red and cream, from x0 to x1 */
const zigzag = (p: Part, x0: number, x1: number, y: number, h: number): void => {
  p.box(R5, x0, x1, y, y + h, 0, 0.012); const n = Math.max(1, Math.round((x1 - x0) / 0.95)), c = (x1 - x0) / n, z = 0.016;
  for (const v of [y, y + h - 0.035]) p.box(C5, x0, x1, v, v + 0.035, 0, 0.018);
  p.detail(0.03, () => { for (let k = 0; k < n; k++) { const u = x0 + k * c, e = 0.05; p.box(C5, u - 0.012, u + 0.012, y, y + h, 0, 0.018); p.tri(C5, [u + e, y + 0.07, z], [u + c * 0.62, y + h * 0.44, z], [u + e, y + h * 0.6, z]); p.tri(C5, [u + c - e, y + h - 0.07, z], [u + c * 0.4, y + h * 0.56, z], [u + c - e, y + h * 0.42, z]); } });
};
/** blocks at a corner, each of four triangles; `s`: -1 at the right end */
const facets = (p: Part, x: number, s: number, y0: number, y1: number): void => { const h = 0.52, z = 0.012; for (let k = 0; y0 + (k + 1) * h <= y1 + 0.01; k++) { const w = k % 2 ? 0.78 : 1.12, [a, b] = s > 0 ? [x, x + w] : [x - w, x], y = y0 + k * h, m = [(a + b) / 2, y + h / 2] as Pt; p.box(C5, a, b, y, y + h, 0, 0.008); const q: Pt[] = [[a + 0.03, y + 0.03], [b - 0.03, y + 0.03], [b - 0.03, y + h - 0.03], [a + 0.03, y + h - 0.03]]; for (const [i, c] of [[0, R5], [1, C5], [2, C5], [3, R5]] as Array<[number, Mat]>) { const [u, v] = [q[i], q[(i + 1) % 4]]; p.tri(k % 2 && i < 2 ? (i ? R5 : '#734e43') : c, [u[0], u[1], z], [v[0], v[1], z], [m[0], m[1], z]); } } };
/** row of thin bricks scratched into the plaster */
const bricks = (p: Part, long: number, y: number): void => p.detail(0.03, () => { for (let r = 0; r < 2; r++) { p.box(C5, 0, long, y + r * 0.13, y + r * 0.13 + 0.02, 0, 0.006); for (let x = r * 0.2 + 0.1; x < long; x += 0.42) p.box(C5, x, x + 0.018, y + r * 0.13 - 0.12, y + r * 0.13, 0, 0.006); } });
const red = (p: Part, x: number): void => { p.box(R5, x - 0.88, x + 0.88, 4.72, 4.9, 0, 0.17, true); for (const s of [-1, 1]) { p.box(R5, x + s * 0.72 - 0.1, x + s * 0.72 + 0.1, 4.9, 7.0, 0, 0.09); p.box(R5, x + s * 0.66 - 0.1, x + s * 0.66 + 0.1, 8.62, 10.2, 0, 0.08); p.box(P5, x + s * 0.58 - 0.09, x + s * 0.58 + 0.09, 11.72, 13.05, 0, 0.04); } p.box(R5, x - 0.82, x + 0.82, 6.95, 7.12, 0, 0.09); p.box(R5, x - 0.76, x + 0.76, 10.16, 10.32, 0, 0.08); p.box(R5, x - 0.82, x + 0.82, 8.46, 8.62, 0, 0.15, true); swing(p, R5, '#6b463c', x, 10.4, 1.78, 0, 0.3, 'flat', 0.2); p.box(P5, x - 0.67, x + 0.67, 13.02, 13.18, 0, 0.04); p.box(P5, x - 0.78, x + 0.78, 11.6, 11.72, 0, 0.13, true); };
/** what age left on the plaster: paler and darker patches with uneven edges */
const patches = (p: Part, long: number, n: number, seed: number): void => p.detail(0.1, () => { for (let k = 0; k < n; k++) { const x = 0.8 + chance(k, seed) * (long - 1.6), y = [4.5, 7.95, 1.2][k % 3] + chance(k, seed + 1) * 0.35, r = 0.16 + chance(k, seed + 2) * 0.2, m = k % 2 ? '#b8b3a5' : '#9f9a8b'; let a = 0; const q = Array.from({ length: 9 }, (_, i): Pt => { a = (i / 9) * Math.PI * 2; return [x + Math.cos(a) * r * (0.7 + 0.6 * chance(k * 9 + i, 5)), y + Math.sin(a) * r * 1.1 * (0.6 + 0.5 * chance(k * 9 + i, 6))]; }); q.forEach((u, i) => { const v = q[(i + 1) % 9]; p.tri(m, [x, y, 0.004], [u[0], u[1], 0.004], [v[0], v[1], 0.004]); }); } });
const L5 = { wall: W5, foot: 0.45, footM: '#8d887b', footD: 0.02 };
/** window with a shutter of slats */
const louvre = (x: number): Draw => (p) => { p.box('sash#5a5e5e', x - 0.42, x + 0.42, 1.15, 2.3, -0.12, -0.08); p.detail(0.03, () => { for (let k = 0; k < 12; k++) p.box('sash#777b7a', x - 0.38, x + 0.38, 1.2 + k * 0.09, 1.25 + k * 0.09, -0.08, -0.05, true); }); };
const small = (x: number): Hole => ({ x, w: 0.9, lo: 1.1, hi: 2.4, is: 'window', m: BR, sash: [2, 2], trim: 0.12, tm: '#958f80', td: 0.03 }), door = (x: number, w = 1.05): Hole => ({ x, w, hi: 2.45, is: 'door', m: 'sash#3d3128', trim: 0.14, tm: '#958f80', td: 0.04 });
const both = (long: number, xs: number[], seed: number): Draw => (p) => { zigzag(p, 0, long, 3.85, 0.46); zigzag(p, 0, long, 7.36, 0.46); bricks(p, long, 10.98); bricks(p, long, 13.95); xs.forEach((x) => red(p, x)); patches(p, long, Math.round(long * 1.1), seed); };
pieces.kbCourt = all(ground(9.56, 3.85, [small(2.9), small(6.3)], L5), both(9.56, S5.xs, 1), (p) => { facets(p, 9.56, -1, 0.3, 3.8); facets(p, 9.56, -1, 4.35, 7.3); });
pieces.kbLeft = all(ground(8.7, 3.85, [{ ...small(3.3), w: 0.84, hi: 2.35 }, door(5.3), { x: 7.35, w: 1.3, lo: 0.6, hi: 2.5, is: 'shop', kind: 'cafe', m: 'sash#4a3a30', trim: 0.1, tm: '#958f80', td: 0.03 }], L5), louvre(3.3), both(8.7, A5.xs, 2), (p) => {
  facets(p, 0, 1, 0.3, 3.8); facets(p, 0, 1, 4.35, 7.3); for (const [x, y] of [[4.35, 1.7], [6.05, 1.9]]) { p.box('sash#d8d6cd', x - 0.2, x + 0.2, y, y + 0.62, 0, 0.03); p.detail(0.02, () => { for (let k = 0; k < 5; k++) p.box('sash#8b8a84', x - 0.15, x + 0.15 - (k % 2) * 0.06, y + 0.1 + k * 0.09, y + 0.13 + k * 0.09, 0.03, 0.032); }); }
});
pieces.kbRight = all(ground(15.76, 3.85, [{ x: 1.4, w: 1.3, lo: 0.6, hi: 2.5, is: 'shop', kind: 'cafe', m: 'sash#4a3a30', trim: 0.1, tm: '#958f80', td: 0.03 }, { x: 3.6, w: 1.25, hi: 2.55, is: 'shop', kind: 'cafe', enter: true, m: 'sash#4a3a30', trim: 0.1, tm: '#958f80', td: 0.03 }, small(6.4), door(8.9), small(11.2), { x: 13.9, w: 1.4, lo: 0.6, hi: 2.5, is: 'shop', kind: 'books', m: 'sash#4a3a30', trim: 0.1, tm: '#958f80', td: 0.03 }], L5), both(15.76, B5.xs, 3), (p) => { p.limb('metal#b9b7b0', [2.55, 0.1, 0.1], [2.55, 16.6, 0.1], 0.055, 0.055, 7); for (const y of [1.6, 5.0, 8.1, 11.4, 14.4]) p.box('metal#a3a19a', 2.48, 2.62, y, y + 0.07, 0, 0.17); });
const FIVE: FrontPlan = {
  house: 'context-562', photos: ['commons:Kleeblattgasse5.jpg', 'commons:Wien 01 Kleeblattgasse a.jpg'], shop: -1, open: true, bare: [3, 4, 5], top: 17.2, base: W5, wall: W5, trim: P5, sashes: BR,
  lines: [{ edges: [3], at: S5.at }, { edges: [4], at: A5.at }, { edges: [5], at: B5.at }],
  rows: [
    NONE, { y: [3.85, 7.82], w: 1.24, lo: 4.9, hi: 6.95, frame: 0, head: 'none', sill: false, sash: [2, 3] }, { y: [7.82, 10.98], w: 1.12, lo: 8.62, hi: 10.16, frame: 0, head: 'none', sill: false, sash: [2, 3] },
    { y: [10.98, 14.08], w: 0.98, lo: 11.72, hi: 13.02, frame: 0, head: 'none', sill: false, sash: [2, 2], wall: D5 }, { y: [14.08, 17.2], w: 0.98, lo: 14.7, hi: 15.95, frame: 0.12, head: 'none', sill: true, sash: [2, 2], wall: P5 },
  ],
  members: [S5.put('kbCourt'), A5.put('kbLeft'), B5.put('kbRight'), { is: 'cornice', y: [16.55, 17.2], d: 0.45, under: 'none', roof: CAP }],
};

// ---------------------------------------------------------------- 7: Zum großen Ofenloch
const W7 = '#d0cbc4', T7 = '#b6b4ae', H7 = '#a3a29d', K7 = place(0, 11.84, [2.1, 5.95, 9.8]), S7 = 'sash#cfcfca';
/** hood over a frieze with a field cut in at its corners */
const slab7 = (p: Part, x: number, w: number, y0: number, y1: number): void => { p.box(T7, x - w / 2, x + w / 2, y0, y1, 0, 0.04); const a = w / 2 - 0.16; p.prism(W7, [[x - a + 0.08, y0 + 0.08], [x + a - 0.08, y0 + 0.08], [x + a - 0.08, y0 + 0.14], [x + a, y0 + 0.14], [x + a, y1 - 0.1], [x - a, y1 - 0.1], [x - a, y0 + 0.14], [x - a + 0.08, y0 + 0.14]], 0.04, 0.05); swing(p, H7, CAP, x, y1, w + 0.34, 0, 0.34, 'flat', 0.22); };
const field7 = (p: Part, x: number, w: number, y0: number, y1: number): void => { p.box(T7, x - w / 2, x + w / 2, y0, y1, 0, 0.03); for (const s of w > 2 ? [-1, 1] : [0]) { const c = x + s * w * 0.24, h = w > 2 ? w * 0.2 : w * 0.4; p.box(W7, c - h, c + h, y0 + 0.1, y1 - 0.1, 0.03, 0.036); } };
pieces.kbSeven = all(ground(11.84, 3.35, [
  { x: 1.8, w: 1.5, lo: 0.75, hi: 2.5, is: 'shop', kind: 'antiques', m: 'sash#4a4640', trim: 0.16, tm: T7, td: 0.04 }, { x: 5.0, w: 1.5, lo: 0.75, hi: 2.5, is: 'shop', kind: 'antiques', m: 'sash#4a4640', trim: 0.16, tm: T7, td: 0.04 }, { x: 8.1, w: 1.5, lo: 0.75, hi: 2.5, is: 'shop', kind: 'music', m: 'sash#4a4640', trim: 0.16, tm: T7, td: 0.04 }, { x: 10.75, w: 1.15, hi: 2.6, is: 'door', m: 'sash#24312b', fan: 2.3, trim: 0.2, tm: T7, td: 0.06 },
], { wall: W7, foot: 0.4, footM: '#a29d95', footD: 0.03 }), (p, at) => {
  for (const x of K7.xs) { const mid = x === K7.xs[1], w = mid ? 2.0 : 3.1; slab7(p, x, w, 6.18, 6.62); slab7(p, x, w - 0.3, 10.02, 10.32); slab7(p, x, w - 0.5, 13.02, 13.2); field7(p, x, w - 0.35, 3.5, 3.86); if (!mid) field7(p, x, w - 0.5, 7.4, 8.1); field7(p, x, w - 0.6, 11.0, 11.42); if (!mid) for (const [a, b, d] of [[4.02, 6.02, 0.36], [8.3, 9.9, 0.34], [11.6, 12.9, 0.32]]) p.box(T7, x - d / 2, x + d / 2, a, b, -0.2, 0.05); for (const [lo, e] of [[4.02, w / 2 + 0.06], [8.3, w / 2 - 0.1], [11.6, w / 2 - 0.2]]) p.box(H7, x - e, x + e, lo - 0.14, lo, 0, 0.18, true); }
  // grooved strips at both ends, a hood over the door, the saint in his shell
  for (const [a, b] of [[0, 0.5], [11.34, 11.84]]) for (let k = 0; k < 24; k++) p.box(W7, a, b, 3.5 + k * 0.42, 3.88 + k * 0.42, 0, 0.05); p.prism(T7, [[10.05, 2.86], [11.45, 2.86], [11.45, 3.02], [11.2, 3.02], [11.12, 3.14], [10.38, 3.14], [10.3, 3.02], [10.05, 3.02]], 0, 0.12);
  const x = K7.xs[1]; p.box(T7, x - 0.62, x + 0.62, 7.0, 8.16, 0, 0.04); p.box('#8a867c', x - 0.24, x + 0.24, 7.04, 7.72, 0.04, 0.045); p.arc('#949086', x, 7.72, 0, 0.24, 0.04, 0.045, 0, Math.PI, 12); p.detail(0.04, () => { for (let k = 0; k < 7; k++) { const a = (Math.PI * (k + 0.5)) / 7; p.limb('#a6a39b', [x, 7.72, 0.05], [x + Math.cos(a) * 0.22, 7.72 + Math.sin(a) * 0.22, 0.07], 0.012, 0.035, 4); } for (const s of [-1, 1]) p.box(H7, x + s * 0.42 - 0.02, x + s * 0.42 + 0.02, 7.2, 7.85, 0.04, 0.055); }); p.figure('#77736a', x, 7.06, 0.12, 0.72); p.arc(T7, x, 7.72, 0.24, 0.31, 0.04, 0.09, 0, Math.PI, 12);
  p.box('#e1ded3', 11.12, 11.5, 3.42, 3.78, 0.05, 0.07); p.text('sash#1d1d1f', '7', 11.31, 3.5, 0.2, 0.07, 0.003);
});
const two = (w: number, post: number): Partial<FrontRow> => ({ w, parts: 2, post });
const SEVEN: FrontPlan = {
  house: 'context-563', photos: ['commons:Kleeblattgasse7.jpg', 'commons:Durchhaus an der Kleeblattgasse - panoramio.jpg'], shop: -1, open: true, bare: [4], top: 14.4, base: W7, wall: W7, trim: T7, sashes: S7,
  lines: [{ edges: [4], at: K7.at }],
  rows: [
    NONE, { y: [3.35, 7.0], w: 1.45, lo: 4.02, hi: 6.02, frame: 0.16, head: 'none', sill: false, sash: [2, 3], bays: { 0: two(2.6, 0.36), 2: two(2.6, 0.36) } }, { y: [7.0, 10.9], w: 1.12, lo: 8.3, hi: 9.9, frame: 0.14, head: 'none', sill: false, sash: [2, 3], bays: { 0: two(2.4, 0.34), 2: two(2.4, 0.34) } },
    { y: [10.9, 14.4], w: 1.05, lo: 11.6, hi: 12.9, frame: 0.12, head: 'none', sill: false, sash: [2, 2], bays: { 0: two(2.24, 0.32), 2: two(2.24, 0.32) } },
  ],
  members: [K7.put('kbSeven'), { is: 'cornice', y: [13.75, 14.4], d: 0.45, under: 'none', roof: CAP }],
};

// ---------------------------------------------------------------- 9: the narrow house with the passage; only the first 3.7 m of the edge are free
const W9 = '#c3b9a3', ST9 = '#a99f8b', E9 = 24.56, Q9 = place(0, E9, [1.87]);
pieces.kbPassage = all(ground(3.73, 4.9, [{ x: 1.87, w: 2.45, hi: 3.55, rise: 0.75, is: 'open', trim: 0.34, tm: ST9, td: 0.1 }], { wall: W9, foot: 0.6, footM: '#8f887a', footD: 0.05 }), (p, at) => {
  // the vault behind the arch: walls, ceiling, the leaves of the gate turned back, daylight of the court at its end
  const [a, b, d] = [0.62, 3.12, 3.4]; p.box('#8d8a7c', a - 0.1, a, 0, 3.6, -d, -0.28); p.box('#8d8a7c', b, b + 0.1, 0, 3.6, -d, -0.28); p.quad('#a09c8d', [a, 3.5, -0.28], [b, 3.5, -0.28], [b, 3.5, -d], [a, 3.5, -d], 0.7); p.quad('#6d6a62', [a, 0.02, -0.28], [b, 0.02, -0.28], [b, 0.02, -d], [a, 0.02, -d]); p.flat('glow#8f9c8e', a, b, 0, 3.55, -d, 0.8); p.box('sash#22302a', b - 0.12, b - 0.03, 0.05, 2.75, -1.5, -0.32); p.box('sash#22302a', a + 0.03, a + 0.12, 0.05, 2.75, -1.5, -0.32);
  // painted name of the old bakery in the head of the arch
  p.box('#8f866f', a, b, 2.78, 2.95, -0.3, -0.12); p.flat('#b0a88f', a, b, 2.95, 3.54, -0.24); p.text('sash#5b4f3e', 'BÄCKEREI', 1.87, 2.99, 0.26, -0.238, 0.006, 5.7); p.box('#2b2b2b', 1.72, 2.02, 3.28, 3.5, -0.24, -0.2); p.text('sash#d9d6cb', '9', 1.87, 3.31, 0.15, -0.2, 0.004);
  for (const s of [-1, 1]) { p.box(ST9, 1.87 + s * 1.4 - 0.2, 1.87 + s * 1.4 + 0.2, 2.72, 2.86, 0, 0.17, true); p.lathe('#85806f', [[0.28, 0], [0.24, 0.35], [0.13, 0.7], [0, 0.74]], 1.87 + s * 1.5, 0.16, 8); }
  for (const [x, y, w, h, s] of [[0.3, 2.2, 0.5, 0.34, 'OLYM'], [3.42, 2.2, 0.5, 0.34, 'PIA']] as Array<[number, number, number, number, string]>) { p.box('sash#dcdad2', x - w / 2, x + w / 2, y, y + h, 0, 0.12); p.text('sash#8f2f2a', s, x, y + 0.12, 0.13, 0.12, 0.004, 5.6); p.box('sash#3a2f2a', x - 0.17, x + 0.17, 1.2, 2.05, 0, 0.12); }
  nameplate('Kleeblatt', 0.72, 4.05, 0.42)(p, { ...at, x0: 0.52 }); p.box('sash#d8d5ca', 1.35, 2.75, 4.14, 4.38, 0, 0.05); p.text('sash#2b2b2b', 'BÜROSHOP', 2.2, 4.19, 0.14, 0.05, 0.004, 5.6); p.box(ST9, 0, 3.73, 4.62, 4.9, 0, 0.24, true); p.box(ST9, 0, 3.73, 4.5, 4.62, 0, 0.12, true);
  for (const [lo, hi] of [[5.3, 7.4], [9.0, 10.9], [12.3, 14.1], [15.5, 17.2]]) { p.box(ST9, 0.6, 3.14, lo - 0.14, lo, 0, 0.16, true); for (const x of [1.45, 2.29]) p.box('#c9c0a8', x - 0.08, x + 0.08, lo, hi, -0.2, 0.04); swing(p, ST9, CAP, 1.87, hi + 0.2, 2.8, 0, 0.24, 'flat', 0.18); }
});
const NINE: FrontPlan = {
  house: 'context-649', photos: ['commons:Durchhaus an der Kleeblattgasse - panoramio.jpg'], shop: -1, open: true, bare: [[9, 0, 3.73]], top: 20.9, base: W9, wall: W9, trim: '#c9c0a8', sashes: S7,
  lines: [{ edges: [9], at: Q9.at }],
  rows: [NONE, ...[[4.9, 8.4, 5.3, 7.4], [8.4, 11.8, 9.0, 10.9], [11.8, 15.0, 12.3, 14.1], [15.0, 20.9, 15.5, 17.2]].map(([a, b, lo, hi]): FrontRow => ({ y: [a, b], w: 2.35, parts: 3, post: 0.16, lo, hi, frame: 0.1, head: 'none', sill: false, sash: [2, 3] }))],
  members: [Q9.put('kbPassage'), { is: 'cornice', y: [20.1, 20.9], d: 0.45, under: 'none', roof: CAP }],
};

// ---------------------------------------------------------------- 11: closes the lane, a house of about 1870
const W1 = '#cfccc2', T1 = '#d7d4cb', L1 = 27.8, G1 = from(3.0, 5, 5.45), X1 = G1.flatMap((g) => [g - 0.9, g + 0.9]), K1 = place(0, L1, X1), M1 = 'sash#d3d4d0';
/** flat arch of wedges with a carved key over a pair of windows */
const wedge = (p: Part, x: number, y: number): void => { p.prism(T1, [[x - 0.14, y], [x + 0.14, y], [x + 0.2, y + 0.44], [x - 0.2, y + 0.44]], 0, 0.12); for (const s of [-1, 1]) p.box(T1, x + s * 0.68 - 0.07, x + s * 0.68 + 0.07, y - 0.1, y + 0.05, 0, 0.08); };
const kbShop = (g: number, k: number): Hole => (k === 2 ? { x: g, w: 1.9, hi: 3.15, is: 'gate', m: 'sash#4a3d33', fan: 2.45, trim: 0.18, tm: T1, deep: 0.4 } : { x: g, w: 3.0, hi: 3.1, is: 'shop', kind: (['art', 'home', 'generic', 'books', 'antiques'] as const)[k], enter: true, m: 'sash#3b4043', trim: 0.16, tm: T1, td: 0.05, deep: 0.3 });
pieces.kbEleven = all(ground(L1, 6.6, [...G1.map(kbShop), ...X1.map((x): Hole => ({ x, w: 0.92, lo: 4.2, hi: 5.5, rise: 0.16, is: 'window', m: M1, sash: [2, 2], trim: 0.12, tm: T1, td: 0.05 }))], { wall: W1, h: 0.36, d: 0.04, gap: 0.05, foot: 0.6, footM: '#a7a49b', footD: 0.06 }), (p) => {
  p.box('sash#6e2340', G1[0] + 2.0, G1[0] + 2.95, 1.75, 2.75, 0.04, 0.12); p.text('sash#d8cfd3', 'START', G1[0] + 2.475, 2.2, 0.15, 0.12, 0.004, 5.6); p.box(T1, 0, L1, 3.62, 3.8, 0, 0.1, true);
  G1.forEach((g) => {
    for (const s of [-1, 1]) { const x = g + s * 0.9; wedge(p, x, 5.52); wedge(p, x, 10.28); p.detail(0.05, () => { volutes(p, T1, x, 14.52, 0.9, 0.34, 0.02); for (const e of [-1, 1]) sprig(p, T1, x + e * 0.2, 22.5, Math.PI / 2 - e * 0.9, 0.24, 0.1, 0.02, 0.05); }); p.box(T1, x - 0.6, x + 0.6, 8.6 - 0.75, 7.97, 0, 0.12, true); swing(p, T1, CAP, x, 14.95, 1.5, 0, 0.26, 'flat', 0.2); for (const [a, b] of [[11.5, 12.05], [15.5, 15.96], [19.62, 19.98]]) p.box(T1, x - 0.5, x + 0.5, a, b, 0, 0.04, true); }
    // one gable over both windows of the fourth floor, pilasters beside and between them
    peak(p, T1, CAP, g, 18.75, 3.5, 0.62, 0.36); for (const s of [-1, 0, 1]) for (const [a, b] of [[16.0, 18.75], [12.05, 14.95], [20.0, 22.9]]) { p.box(T1, g + s * 1.56 - 0.12, g + s * 1.56 + 0.12, a, b, 0, 0.09); p.box(T1, g + s * 1.56 - 0.17, g + s * 1.56 + 0.17, b - 0.22, b, 0, 0.14, true); } p.detail(0.05, () => { for (const s of [-1, 1]) curl(p, T1, g + s * 0.25, 19.05, 0.12, s, 0.1, 0.18); });
  });
  for (let x = 0.55; x < L1; x += 5.45) for (const y of [6.95, 11.3]) p.box(T1, x - 0.28, x + 0.28, y, y + 0.7, 0, 0.13, true); p.limb(IRON, [5.7, 3.9, 0], [5.7, 3.95, 0.6], 0.02, 0.016, 5);
});
const ELEVEN: FrontPlan = {
  house: 'context-663', photos: ['commons:Wien 01 Kleeblattgasse a.jpg'], shop: -1, open: true, bare: [1], top: 24.8, base: W1, wall: W1, trim: T1, sashes: M1,
  lines: [{ edges: [1], at: K1.at }],
  rows: [
    NONE, { y: [6.6, 11.2], w: 1.02, lo: 8.0, hi: 10.24, frame: 0.12, head: 'none', sill: true, sash: [2, 3], arch: false, face: 'joints', course: 0.4, deep: 0.03 }, { y: [11.2, 15.4], w: 1.02, lo: 12.1, hi: 14.36, frame: 0.12, head: 'none', sill: true, sash: [2, 3], face: 'joints', course: 0.4, deep: 0.03 },
    { y: [15.4, 19.5], w: 1.0, lo: 16.05, hi: 18.3, frame: 0.12, head: 'none', sill: true, sash: [2, 3], face: 'joints', course: 0.4, deep: 0.03 }, { y: [19.5, 24.8], w: 1.0, lo: 20.05, hi: 22.2, frame: 0.14, head: 'none', sill: true, sash: [2, 3], face: 'joints', course: 0.4, deep: 0.03 },
  ],
  members: [K1.put('kbEleven'), { is: 'belt', y: [6.5, 6.8], d: 0.2 }, { is: 'belt', y: [7.65, 7.88], d: 0.14 }, { is: 'belt', y: [11.1, 11.45], d: 0.22 }, { is: 'belt', y: [15.42, 15.52], d: 0.12 }, { is: 'belt', y: [19.4, 19.6], d: 0.14 }, { is: 'cornice', y: [23.5, 24.8], d: 0.8, under: 'corbels', step: 0.72, roof: CAP }],
};
export const fronts: FrontPlan[] = [FIVE, SEVEN, NINE, ELEVEN];

import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import type { Hole } from './herrengassePieces';
import type { Win } from './biberWall';
import { plants } from './laneKit';
import { house } from './viertelKit';

/** An der Hülben 4: white house of the years about 1910; over two hewn storeys three broad bays folded like paper, scrolls under them, small stepped ornaments between the storeys, balusters before the top windows, deep eave that follows the folds. After photographs. See photos.md. */

const W: Mat = '#d5d4d0', W2: Mat = '#c9c8c3', J: Mat = '#aeada8', SASH: Mat = 'sash#d9d8d2', PL: Mat = '#8e9095', LEAD: Mat = 'metal#6f7476', IRON: Mat = 'iron#3b4043', DARK: Mat = '#23282c', COPPER: Mat = 'metal#8fa89c';
const L = 16.28, LOW = 8.05, SOF = 25.2, ROWS: Pt2[] = [[9.45, 12.2], [13.85, 16.25], [17.75, 19.85], [21.45, 23.85]];
/** folded bays: corners in plan, and the windows [face, from, to, lights] */
type Bay = { p: Pt2[]; w: Array<[number, number, number, number]> };
const BAYS: Bay[] = [
  { p: [[0.28, 0], [0.5, 0.36], [2.1, 0.82], [4.28, 0.4], [4.5, 0]], w: [[1, 0.8, 1.85, 2], [2, 2.45, 4.0, 2]] },
  { p: [[4.72, 0], [4.95, 0.4], [8.2, 0.95], [11.45, 0.4], [11.68, 0]], w: [[1, 5.75, 7.5, 3], [2, 8.95, 10.55, 2]] },
  { p: [[11.8, 0], [12.02, 0.4], [13.7, 0.84], [15.62, 0.42], [15.86, 0]], w: [[1, 12.25, 13.45, 2], [2, 13.95, 15.4, 2]] },
];
const curtain = (p: Part, o: Win, z: number, k: number): void => { const h = o.w / 2 - 0.07, u = [0.2, 0.34, 0.14, 0.26][k % 4]; for (const s of [-1, 1]) p.box('#cfccc4', o.x + s * h - (s > 0 ? u : 0), o.x + s * h + (s > 0 ? 0 : u), o.lo + 0.07, o.hi - 0.07, z, z + 0.01); if (k % 3 === 1) p.box('#c6c3ba', o.x - h, o.x + h, o.hi - (o.hi - o.lo) * 0.4, o.hi - 0.07, z, z + 0.012); };
const face = (q: Part, a: Pt2, b: Pt2, wins: Array<[number, number, number]>, seed: number): void => q.on(a, b, (p, l) => {
  const at = (s: number): number => ((s - a[0]) / (b[0] - a[0])) * l, v = wins.map(([s, e, n]) => ({ x: (at(s) + at(e)) / 2, w: at(e) - at(s), n }));
  p.wall(W, 0, l, LOW, SOF, ROWS.flatMap(([lo, hi]) => v.map((o): Win => ({ x: o.x, w: o.w, lo, hi }))), 0, 0.2);
  for (const [r, [lo, hi]] of ROWS.entries()) for (const [i, { x, w, n }] of v.entries()) {
    const o: Win = { x, w, lo, hi }, h = w / 2; p.casement(o, -0.17, SASH, n, 0); curtain(p, o, -0.155, seed + r * 3 + i);
    p.detail(0.03, () => { for (const s of [-1, 1]) { p.box(J, x + s * (h + 0.16) - 0.008, x + s * (h + 0.16) + 0.008, lo, r < 2 ? hi + 1.35 : hi + 0.3, 0, 0.008); } });
    // panel over the window: lines, three bars in steps, a small wedge
    if (r < 2) p.detail(0.03, () => { const y = hi + 0.3; for (const [k, u] of [[0, 0.32], [1, 0.24], [2, 0.16]]) p.box(W2, x - u, x + u, y + k * 0.07, y + k * 0.07 + 0.04, 0, 0.03); for (const s of [-1, 1]) { p.box(J, x + s * h * 0.55 - (s > 0 ? 0 : 0.2), x + s * h * 0.55 + (s > 0 ? 0.2 : 0), y + 0.62, y + 0.635, 0, 0.012); if (!r) p.limb(W2, [x, y + 0.24, 0.01], [x + s * 0.1, y + 0.46, 0.01], 0.014, 0.01, 4); } p.box(J, x - h - 0.16, x + h + 0.16, y + 0.95, y + 0.962, 0, 0.01); });
  }
  // scrolls on the foot of the bay
  for (const { x, w } of v) p.detail(0.05, () => { const y = 8.72; p.box(J, x - w * 0.52, x + w * 0.52, 9.12, 9.15, 0, 0.03); p.ball(W2, [x, y + 0.14, 0], [0.13, 0.16, 0.08], 6); p.limb(W2, [x, y + 0.02, 0.02], [x, y - 0.24, 0.02], 0.07, 0.03, 5); for (const s of [-1, 1]) for (const [d, r, yy] of [[0.27, 0.13, 0.12], [0.55, 0.15, 0.08], [0.42, 0.09, -0.12]]) { if (d > w * 0.5) continue; p.arc(W2, x + s * d, y + yy, r * 0.5, r, 0, 0.06, 0, Math.PI * 2, 9); p.ball(W, [x + s * d, y + yy, 0.02], [r * 0.32, r * 0.32, 0.05], 5); } });
  // balusters under the top windows
  for (const { x, w } of v) { const h = w / 2 + 0.04; p.box(J, x - h, x + h, 20.95, 21.42, 0, 0.004); p.box(W, x - h - 0.08, x + h + 0.08, 21.38, 21.47, 0, 0.17, true); p.box(W, x - h - 0.08, x + h + 0.08, 20.88, 20.95, 0, 0.15, true); const n = Math.round(w / 0.31); for (let k = 0; k < n; k++) p.lathe(W, [[0.035, 20.95], [0.075, 21.05], [0.075, 21.18], [0.035, 21.3], [0.05, 21.38]], x - h + ((k + 0.5) * 2 * h) / n, 0.07, 7); }
  // key pattern under the eave
  p.detail(0.04, () => { const n = Math.floor((l - 0.3) / 0.5), u = (l - 0.3) / Math.max(1, n); for (let k = 0; k < n; k++) { const c = 0.15 + k * u, y = 24.62; for (const [e, f, g, h] of [[0, 0.44, 0.36, 0.41], [0, 0.05, 0, 0.41], [0, 0.32, 0, 0.05], [0.27, 0.32, 0.05, 0.24], [0.13, 0.32, 0.19, 0.24]]) p.box(W2, c + e * u * 2, c + f * u * 2, y + g, y + h, 0, 0.025); } });
});
const upper = (q: Part): void => {
  q.box(W, 0, L, LOW, 25.75, -0.3, 0, true);
  for (const [k, { p, w }] of BAYS.entries()) {
    for (let i = 0; i + 1 < p.length; i++) face(q, p[i], p[i + 1], w.filter(([f]) => f === i).map(([, a, b, n]): [number, number, number] => [a, b, n]), k * 5 + i * 2);
    for (let i = 1; i + 1 < p.length; i++) q.tri(W2, [p[0][0], LOW, 0], [p[i + 1][0], LOW, p[i + 1][1]], [p[i][0], LOW, p[i][1]]);
    const run = (prof: Pt2[], m: Mat): void => q.run(p, prof, m); run([[0, 9.3], [0.07, 9.33], [0.08, 9.4]], W2); run([[0.09, 9.4], [0.1, 9.43], [0, 9.47]], LEAD); for (const y of [13.72, 17.62]) { run([[0, y - 0.1], [0.06, y - 0.08], [0.07, y]], W); run([[0.09, y], [0.09, y + 0.03], [0, y + 0.07]], LEAD); }
    run([[0, 20.12], [0.05, 20.14], [0.05, 20.28], [0.1, 20.3], [0.1, 20.44], [0.15, 20.47], [0.15, 20.62], [0.2, 20.65], [0.2, 20.8], [0, 20.86]], W);
    // narrow panes in the short sides
    for (const e of [0, p.length - 2]) q.on(p[e], p[e + 1], (g, l) => { for (const [lo, hi] of ROWS) { g.box('glass#3a4a54', l * 0.4, l * 0.62, lo + 0.03, hi - 0.03, 0, 0.006); g.box(SASH, l * 0.32, l * 0.4, lo, hi, 0, 0.02); g.box(SASH, l * 0.62, l * 0.7, lo, hi, 0, 0.02); } });
  }
  // eave in the same folds
  const e: Pt2[] = [[0, 0.16], [0.5, 0.4], [2.1, 0.82], [4.2, 0.44], [4.61, 0.3], [5.02, 0.44], [8.2, 0.95], [11.35, 0.44], [11.75, 0.3], [12.12, 0.44], [13.7, 0.84], [15.6, 0.46], [L, 0.2]]; q.run(e, [[-0.45, SOF], [0.5, SOF + 0.05], [0.52, SOF + 0.12], [0.6, SOF + 0.14], [0.62, SOF + 0.36]], W); q.run(e, [[0.66, SOF + 0.34], [0.67, SOF + 0.42], [0, SOF + 0.6]], LEAD);
  for (let i = 0; i + 1 < e.length; i++) q.quad(LEAD, [e[i][0], SOF + 0.6, e[i][1]], [e[i + 1][0], SOF + 0.6, e[i + 1][1]], [e[i + 1][0], SOF + 1.35, -1.3], [e[i][0], SOF + 1.35, -1.3]);
  // terraces behind light railings over the outer bays, green sheet over the middle one
  for (const [a, b] of [[0.7, 4.0], [12.2, 15.7]]) { for (const y of [26.1, 26.45, 26.8]) q.limb(IRON, [a, y, 0.2], [b, y, 0.2], 0.012, 0.012, 4); for (let x = a; x < b + 0.01; x += (b - a) / 4) q.limb(IRON, [x, 25.8, 0.2], [x, 26.85, 0.2], 0.016, 0.016, 5); plants(q, a + 0.3, b - 0.8, 25.95, -0.05, 0.16, 0.7, a > 5 ? 4 : 9); }
  q.prism(COPPER, [[5.1, 25.8], [11.3, 25.8], [10.6, 27.2], [5.8, 27.2]], -1.2, 0.3);
};
const lower = (q: Part, holes: Hole[]): void => {
  const v: Win[] = [{ x: 2.92, w: 1.85, lo: 5.05, hi: 7.6 }, { x: 8.45, w: 4.9, lo: 5.05, hi: 7.7 }, { x: 14.1, w: 2.35, lo: 5.05, hi: 7.7 }], N = [2, 4, 2]; q.wall(W, 0, L, 4.6, LOW, v, 0, 0.34); q.courses(W, 0, L, 1.05, 4.5, 0, 0.05, 0.47, holes.map((h) => ({ ...h, w: h.w + 0.02 })), 0, 0.05); q.courses(W, 0, L, 5.0, LOW, 0, 0.05, 0.47, v, 0, 0.05); const G: Mat = '#7d7c79', H = holes.map((h) => ({ ...h, w: h.w + 0.02 })); q.courses(G, 0, L, 1.05, 4.5, 0, 0.012, 0.47, H, 0, 0); q.courses(G, 0, L, 5.0, LOW, 0, 0.012, 0.47, v, 0, 0); q.box(W, 0, L, 4.52, 4.96, 0, 0.055, true); q.box(W2, 0, L, 4.5, 4.54, 0, 0.085, true);
  for (const [k, o] of v.entries()) { q.casement(o, -0.32, SASH, N[k], 0); curtain(q, o, -0.305, k + 2); const h = o.w / 2; for (const s of [-1, 1]) q.box(W, o.x + s * h - (s > 0 ? 0.1 : 0), o.x + s * h + (s > 0 ? 0 : 0.1), o.lo, o.hi, -0.3, -0.12); q.box(W, o.x - h, o.x + h, o.hi - 0.09, o.hi, -0.3, -0.12); q.box(LEAD, o.x - h - 0.12, o.x + h + 0.12, o.lo - 0.05, o.lo, -0.3, 0.13, true); const y = o.lo + 0.62; q.limb(IRON, [o.x - h - 0.05, y, 0.03], [o.x + h + 0.05, y, 0.03], 0.02, 0.02, 6); for (let i = 0; i < N[k]; i += k === 1 ? 2 : 1) { const x = o.x - h + ((i + (k === 1 ? 1 : 0.9)) * o.w) / N[k]; if (x < o.x + h - 0.2) q.limb(IRON, [x, o.lo, 0.03], [x, y + 0.12, 0.03], 0.014, 0.014, 5); } }
  // foot
  for (const [a, b] of [[0, 2.08], [3.76, 5.98], [10.88, L]]) q.box(PL, a, b, -0.9, 1.05, 0, 0.055, true);
  // entrance: jambs in two steps, dark leaf, letter box, plate
  for (const [d, z] of [[0.0, -0.12], [0.16, -0.3]]) { q.box(W, 2.1 + d, 2.26 + d, -0.6, 4.0, z - 0.3, z); q.box(W, 3.56 - d, 3.72 - d, -0.6, 4.0, z - 0.3, z); q.box(W, 2.1, 3.72, 3.84 - d, 4.0 - d, z - 0.3, z); } q.box('metal#7f8486', 2.42, 2.55, 1.3, 2.3, -0.3, -0.27); q.box(DARK, 4.25, 5.35, 1.78, 2.12, 0.05, 0.075);
  // wide recess: plain wall and a glazed door at its right end
  q.box(W, 6.02, 9.06, -0.6, 4.1, -0.62, -0.42); q.box(PL, 6.02, 9.06, -0.9, 0.95, -0.62, -0.4, true); for (const [d, z] of [[0, -0.1], [0.14, -0.24]]) { q.box(W, 6.02 + d, 6.16 + d, -0.6, 4.1, z - 0.25, z); q.box(W, 6.02, 10.84, 3.96 - d, 4.1 - d, z - 0.25, z); q.box(W, 10.7 - d, 10.84 - d, -0.6, 4.1, z - 0.25, z); }
  for (const x of [9.42, 10.16]) { q.casement({ x, w: 0.72, lo: 2.72, hi: 3.82 }, -0.46, SASH, 1, 1); q.casement({ x, w: 0.72, lo: x < 10 ? 0.05 : 0.95, hi: 2.66 }, -0.46, SASH, 1, 1); } q.box(PL, 9.8, 10.6, -0.6, 0.95, -0.5, -0.36); q.box(IRON, 9.12, 9.72, 1.08, 1.13, -0.36, -0.32); q.arc('glow#e8dcc0', 6.75, 3.55, 0, 0.05, -0.42, -0.36, 0, Math.PI * 2, 8);
  // plate of a firm, no name can be read on it
  q.box('metal#a5702c', 11.0, 12.35, 1.62, 2.15, 0.05, 0.085, true); q.detail(0.03, () => { q.box('#4a3420', 11.3, 12.0, 1.9, 2.0, 0.085, 0.09); q.box('#6b4a24', 11.4, 11.9, 1.74, 1.78, 0.085, 0.09); });
  for (const [d, z] of [[0, -0.1], [0.12, -0.22]]) for (const s of [-1, 1]) q.box(W, 13.9 + s * (1.18 - d) - 0.07, 13.9 + s * (1.18 - d) + 0.07, 0.9, 4.1, z - 0.2, z); q.box(IRON, 13.0, 13.16, 0.55, 0.75, 0.05, 0.07);
};
const HOLES: Hole[] = [
  { x: 2.91, w: 1.62, lo: -0.6, hi: 4.0, as: 'door', m: 'sash#2c2f32', deep: 0.6, ring: 0, open: true } as Hole, { x: 8.43, w: 4.82, lo: -0.9, hi: 4.1, as: 'none', open: true, ring: 0 },
  { x: 13.9, w: 2.36, lo: 0.9, hi: 4.1, as: 'shop', kind: 'generic', m: 'metal#b9bab7', cols: 1, ring: 0, deep: 0.3 } as Hole,
];
export const Welle = house({
  key: 'welle', house: 'context-233', photos: ['commons:An der Hülben 03.JPG', 'commons:Wien 01 An der Hülben a.jpg'], top: 25.6, foot: 4.6, wall: W, trim: W2, base: W, sashes: SASH, rows: [], members: [], ground: { foot: [0.01, 0.01, PL] },
  sides: [{ edges: [15], L, x: [], holes: HOLES, draw: (q) => { lower(q, HOLES); upper(q); q.box('#a9a8a4', 6.0, 10.86, -0.9, 0.03, -0.9, 0.1, true); q.box('#a9a8a4', 2.1, 3.72, -0.9, 0.06, -0.9, 0.12, true); } }],
});

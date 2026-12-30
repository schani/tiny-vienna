import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { frame, sash } from './cornerKit';
import { chance, type Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { oldPlate } from './nameplate';

/** Rabensteig 3, corner of the Seitenstettengasse: plain white house of 1825 that follows the bend of the street, on brackets under the eaves; below the museum of the Wiener Wiesenthal Institut. See rabensteigThree.photos.md. */
export const pieces: Pieces = {};
const WALL = '#d0cfcc', TRIM = '#d6d5d1', LINE = '#a5a4a1', SASH: Mat = 'sash#d7d6d1', DARK: Mat = 'sash#34363a', TIN: Mat = 'sash#77797b', BOLT: Mat = 'sash#8d9094';
const FOOT = -1.3, C0 = 2.86, C1 = 3.24, TOP = 16.42;
/** foot and head of the wooden frames of the four storeys */
const ROWS: Pt[] = [[3.66, 5.79], [7.13, 9.25], [10.66, 12.3], [13.83, 15.4]], W = 1.15;
const E: Pt[] = [[378.09, -587.5], [386.12, -596.89], [388.98, -601.28], [390.12, -604.03], [391.59, -612.61], [389.94, -620.68], [378.99, -620.36], [375.36, -619.92], [375.32, -617.6]];
const F = frame(E[0][0], E[0][1], E[1][0], E[1][1]), P = E.map(([x, z]) => F.at(x, z));

const windowOf = (q: Part, x: number, row: number, seed: number, blind = false): void => stamp(q, `rs3 window ${row} ${seed % 5} ${blind}`, x, 0, 0, (g) => { const [lo, hi] = ROWS[row], h = W / 2, tall = row < 2; sash(g, 0, lo, W, hi - lo, [1, 1], tall ? 0.34 : 0, -0.09, seed % 5, SASH);
  // thin bar in the lower leaves, wooden frame, plaster band around with a finer edge
  for (const s of [-1, 1]) g.box(SASH, s < 0 ? -h + 0.07 : 0.05, s < 0 ? -0.05 : h - 0.07, lo + (hi - lo) * (tall ? 0.3 : 0.5) - 0.014, lo + (hi - lo) * (tall ? 0.3 : 0.5) + 0.014, -0.08, -0.05, true);
  if (blind) for (let i = 0; i < 9; i++) g.box('sash#8b8a87', -h + 0.08, h - 0.08, hi - 0.1 - i * 0.07, hi - 0.06 - i * 0.07, -0.07, -0.04, true);
  for (const [o0, o1, z] of [[0, 0.06, 0.055], [0.06, 0.17, 0.035], [0.17, 0.2, 0.06]]) { for (const s of [-1, 1]) g.box(TRIM, s < 0 ? -h - o1 : h + o0, s < 0 ? -h - o0 : h + o1, lo - o1, hi + o1, 0, z, true); g.box(TRIM, -h - o0, h + o0, hi + o0, hi + o1, 0, z, true); g.box(TRIM, -h - o0, h + o0, lo - o1, lo - o0, 0, z, true); } g.box(TRIM, -h - 0.05, h + 0.05, lo - 0.05, lo, -0.05, 0.1, true); g.box(TIN, -h - 0.02, h + 0.02, lo, lo + 0.012, -0.08, 0.105, true); g.box(TRIM, -h - 0.21, h + 0.21, hi + 0.2, hi + 0.225, 0, 0.075, true); });
const bracket = (q: Part, x: number): void => stamp(q, 'rs3 bracket', x, 0, 0, (g) => { g.prism(TRIM, [[-0.09, 15.72], [0.09, 15.72], [0.12, 16.08], [-0.12, 16.08]], 0, 0.16); g.box(TRIM, -0.12, 0.12, 15.92, 16.1, 0, 0.36, true); g.box(TRIM, -0.14, 0.14, 16.06, 16.12, 0, 0.4, true); });

interface Hole { x: number; w: number; lo: number; hi: number; k: 'glass' | 'door' | 'portal' }
/** shop window in a flat dark steel frame with bolts, set on the wall */
const steelWindow = (q: Part, { x, w, lo, hi, k }: Hole, seed: number): void => { const [a, b] = [x - w / 2, x + w / 2], t = 0.13; for (const [u, v, s, e] of [[a, a + t, lo, hi], [b - t, b, lo, hi], [a + t, b - t, hi - t, hi], [a + t, b - t, lo, lo + t]]) q.box(DARK, u, v, s, e, -0.12, 0.05, true);
  q.detail(0.03, () => { const n = Math.round(w / 0.45), m = Math.round((hi - lo) / 0.45); for (let i = 0; i <= n; i++) for (const y of [hi - t / 2, lo + t / 2]) q.box(BOLT, a + t / 2 + ((w - t) * i) / n - 0.012, a + t / 2 + ((w - t) * i) / n + 0.012, y - 0.012, y + 0.012, 0.05, 0.057, true); for (let i = 1; i < m; i++) for (const u of [a + t / 2, b - t / 2]) q.box(BOLT, u - 0.012, u + 0.012, lo + ((hi - lo) * i) / m - 0.012, lo + ((hi - lo) * i) / m + 0.012, 0.05, 0.057, true); });
  if (k === 'portal') return; q.shop(k === 'door' ? 'generic' : 'art', a + t, b - t, lo + t, hi - t, -0.1, { frame: '#34363a', unit: [a, b], door: k === 'door', seed });
  if (k === 'door') { for (const u of [a + w * 0.34, b - w * 0.24]) q.box(DARK, u - 0.04, u + 0.04, lo + t, hi - 0.55, -0.1, -0.03, true); q.box(DARK, a + t, b - t, hi - 0.6, hi - 0.5, -0.1, -0.02, true); q.limb('metal#a4a7aa', [a + w * 0.4, lo + 0.95, 0.0], [a + w * 0.4, lo + 1.5, 0.0], 0.015, 0.015, 6); } };
/** entrance of the institute: glass across the whole width, name and band of colours, two doors */
const portal = (q: Part, h: Hole): void => { steelWindow(q, h, 0); const [a, b] = [h.x - h.w / 2 + 0.13, h.x + h.w / 2 - 0.13]; q.shop('art', a, b, h.lo + 0.13, 1.86, -0.16, { frame: '#34363a', unit: [a, b], seed: 0.35 }); q.box('sash#b4c4bd', a, b, 1.98, h.hi - 0.13, -0.16, -0.1, true); q.box(DARK, a, b, 1.86, 1.98, -0.14, 0.0, true);
  q.text('#2b2d2f', 'WIENER WIESENTHAL INSTITUT', h.x + 0.1, 2.56, 0.13, -0.095, 0, 7.4); q.text('#2b2d2f', 'FÜR HOLOCAUST-STUDIEN (VWI)', h.x + 0.1, 2.33, 0.13, -0.095, 0, 7.4); const x0 = a + 0.5, l = b - x0 - 0.35; for (const [u, v, m] of [[0, 0.115, '#3b6f86'], [0.115, 0.15, '#6a7fae'], [0.15, 0.18, '#3b6f86'], [0.18, 0.29, '#33479a'], [0.29, 0.46, '#3b6f86'], [0.46, 0.49, '#3d4b63'], [0.49, 0.75, '#3b6f86'], [0.75, 0.87, '#b8392f'], [0.87, 1, '#3b6f86']] as Array<[number, number, Mat]>) q.box(m, x0 + u * l, x0 + v * l, 2.0, 2.26, -0.1, -0.092, true);
  for (const [u, v] of [[a + 0.55, a + 1.75], [b - 1.6, b - 0.72]]) { for (const s of [u, v]) q.box(DARK, s - 0.05, s + 0.05, h.lo + 0.1, 1.86, -0.15, -0.04, true); q.box(DARK, u, v, 1.7, 1.86, -0.15, -0.05, true); q.box(DARK, u, v, h.lo + 0.1, h.lo + 0.24, -0.15, -0.05, true); } q.box(DARK, a + 1.12, a + 1.18, h.lo + 0.1, 1.72, -0.15, -0.05, true); q.text('#d9d9d4', 'EINGANG', b - 1.16, 1.1, 0.07, -0.13, 0); q.box('#1d1f21', b - 0.6, b - 0.4, 0.65, 1.25, -0.12, -0.02, true); q.box('#c9c9c4', b - 0.56, b - 0.44, 1.0, 1.1, -0.02, -0.012, true); q.limb('metal#a4a7aa', [b - 1.5, 0.6, -0.02], [b - 1.5, 1.2, -0.02], 0.016, 0.016, 6); };
const lamp = (q: Part, x: number): void => stamp(q, 'rs3 lamp', x, 0, 0, (g) => { g.limb(DARK, [0, 5.0, 0], [0, 5.06, 0.28], 0.016, 0.016, 5); g.box(DARK, -0.15, 0.15, 5.03, 5.13, 0.22, 0.42, true); g.quad('glow#e8e6df', [-0.12, 5.028, 0.25], [0.12, 5.028, 0.25], [0.12, 5.028, 0.4], [-0.12, 5.028, 0.4]); });
const camera = (q: Part, x: number, y: number, s: number): void => { q.limb(TRIM, [x, y, 0], [x + s * 0.05, y, 0.16], 0.02, 0.02, 5); q.limb('sash#e2e2df', [x - s * 0.05, y - 0.02, 0.16], [x + s * 0.2, y - 0.07, 0.24], 0.042, 0.042, 7); };
interface Side { a: number; b: number; axes: number[]; holes: Hole[]; extra?: (g: Part, l: number) => void }
const SIDES: Side[] = [
  { a: 0, b: 1, axes: [1.45, 4.76, 7.74, 10.02], holes: [{ x: 1.35, w: 1.5, lo: 0.16, hi: 2.45, k: 'glass' }, { x: 4.92, w: 1.65, lo: 0.1, hi: 2.45, k: 'glass' }, { x: 8.8, w: 4.75, lo: -0.45, hi: 2.88, k: 'portal' }], extra: (g) => { g.box('#8b8b8b', 2.84, 3.52, 0.62, 2.45, 0, 0.03, true); g.box('#c3c2c0', 2.88, 3.48, 0.66, 2.41, 0.03, 0.034, true); g.ball('#5a5754', [3.2, 0.98, 0.032], [0.27, 0.3, 0.012], 10); g.ball('#8f8b87', [3.2, 1.62, 0.034], [0.19, 0.29, 0.014], 12); g.ball('#a5a19d', [3.23, 1.56, 0.038], [0.13, 0.2, 0.016], 10); g.ball('#8f8b87', [3.02, 1.1, 0.036], [0.09, 0.17, 0.016], 8);
    g.box('#b9b6ae', 5.98, 6.24, 0.88, 1.2, 0, 0.03, true); g.box('#a93a32', 6.07, 6.15, 1.08, 1.14, 0.03, 0.036, true); for (const x of [6.3, 8.88, 11.36]) lamp(g, x); g.box('sash#7d2a2c', 11.26, 11.52, 2.6, 2.82, 0, 0.02, true); g.box('sash#e6e4dd', 11.28, 11.5, 2.62, 2.8, 0.02, 0.025, true); g.text('#1f1f21', '3', 11.39, 2.64, 0.14, 0.026, 0, 6.4, true); camera(g, 11.0, 3.42, -1); g.ball(DARK, [6.06, 3.38, 0.05], 0.05, 7); g.detail(0.03, () => { for (const x of [2.9, 11.95]) g.limb('sash#b9b8b4', [x, 3.4, 0.02], [x, 16, 0.02], 0.009, 0.009, 4); }); } },
  { a: 1, b: 2, axes: [1.54, 4.5], holes: [{ x: 1.42, w: 2.3, lo: -0.5, hi: 2.52, k: 'door' }, { x: 4.35, w: 1.35, lo: -0.1, hi: 2.45, k: 'glass' }], extra: (g) => camera(g, 0.12, 2.6, 1) },
  { a: 2, b: 3, axes: [], holes: [] },
  { a: 3, b: 4, axes: [1.0, 3.75, 6.6], holes: [{ x: 1.05, w: 1.6, lo: 0, hi: 2.45, k: 'glass' }, { x: 3.8, w: 1.6, lo: 0, hi: 2.45, k: 'glass' }, { x: 6.6, w: 1.6, lo: 0, hi: 2.45, k: 'glass' }] },
  { a: 4, b: 5, axes: [3.03, 5.26], holes: [{ x: 1.2, w: 1.2, lo: 0, hi: 2.5, k: 'glass' }, { x: 4.4, w: 3.2, lo: -0.4, hi: 2.52, k: 'door' }] },
  { a: 5, b: 6, axes: [2.71, 5.88, 10.2], holes: [{ x: 2.7, w: 1.68, lo: -0.12, hi: 2.84, k: 'glass' }, { x: 5.92, w: 1.75, lo: 0.2, hi: 2.84, k: 'glass' }, { x: 10.05, w: 1.35, lo: 0.42, hi: 2.75, k: 'glass' }], extra: (g) => { oldPlate(g, 1.28, 3.7, 'Seitenstetten', 'Gasse.'); camera(g, 0.42, 3.48, 1); g.box('#c9c6bf', 1.6, 1.76, 2.5, 2.8, 0, 0.09, true); g.box('#a8584a', 1.62, 1.74, 2.72, 2.78, 0.09, 0.095, true); g.box('sash#e6e6e4', 7.72, 8.62, 4.86, 5.26, 0, 0.02, true); for (const [t, y] of [['An der Stelle dieses Hauses stand das', 5.15], ['Thor am Katzensteig, ein Theil der', 5.07], ['Umwallung zur Zeit der Babenberger.', 4.99], ['Abgebrochen im Jahre 1825.', 4.91]] as Array<[string, number]>) g.text('#23283f', t, 8.17, y, 0.05, 0.022, 0, 6.2, true); } },
  { a: 6, b: 7, axes: [2.4], holes: [{ x: 2.35, w: 1.1, lo: 0.75, hi: 2.7, k: 'glass' }] },
  // the house stands 1.9 m in front of its neighbour uphill
  { a: 7, b: 8, axes: [], holes: [] },
];
pieces.rabensteigThree = (p) => { const q = new Part(); SIDES.forEach(({ a, b, axes, holes, extra }, s) => { const [A, B] = [P[a], P[b]], l = Math.hypot(B[0] - A[0], B[1] - A[1]), g = new Part();
    g.wall(WALL, 0, l, FOOT, TOP, [...axes.flatMap((x) => ROWS.map(([lo, hi]): Win => ({ x, w: W, lo, hi }))), ...holes.map(({ x, w, lo, hi }): Win => ({ x, w: w - 0.1, lo: lo + 0.05, hi: hi - 0.05 }))], 0, 0.16);
    axes.forEach((x, i) => { for (let r = 0; r < 4; r++) windowOf(g, x, r, Math.floor(chance(s * 5 + i, r + 2) * 5), !s && i === 3 && !r); }); holes.forEach((h, i) => (h.k === 'portal' ? portal(g, h) : steelWindow(g, h, 0.17 + 0.23 * ((s * 2 + i) % 4))));
    const n = Math.max(1, Math.round(l / 0.78)); for (let i = 0; i < n; i++) bracket(g, ((i + 0.5) * l) / n); g.detail(0.06, () => { const m = Math.round(l / 0.16); for (let i = 0; i < m; i++) { const x = ((i + 0.5) * l) / m; g.box(TRIM, x - 0.045, x + 0.045, 15.98, 16.08, 0, 0.09, true); } }); extra?.(g, l); q.add(g, A[0], 0, A[1], Math.atan2(A[1] - B[1], B[0] - A[0])); });
  for (const [x, z] of P.slice(6, 8)) q.limb(WALL, [x, FOOT, z], [x, 16, z], 0.012, 0.012, 4);
  q.run(P, [[0, C0], [0.03, C0 + 0.01], [0.03, C0 + 0.09], [0.06, C0 + 0.1], [0.06, C0 + 0.18], [0.1, C0 + 0.2], [0.13, C0 + 0.27], [0.16, C0 + 0.29], [0.16, C0 + 0.34]], TRIM); q.run(P, [[0.16, C0 + 0.34], [0.17, C0 + 0.35], [0, C1 + 0.02]], TIN);
  for (const y of [6.5, 10.0]) q.run(P, [[0.004, y - 0.014], [0.004, y + 0.014]], LINE); q.run(P, [[0, 13.06], [0.03, 13.07], [0.03, 13.14], [0.06, 13.15], [0.09, 13.24], [0.1, 13.3], [0, 13.34]], TRIM); q.run(P, [[0, 13.0], [0.012, 13.0], [0.012, 13.03], [0, 13.03]], TRIM);
  q.run(P, [[0, 16.08], [0.05, 16.09], [0.05, 16.12], [0.42, 16.13], [0.44, 16.24], [0.5, 16.28], [0.56, 16.38]], TRIM); q.run(P, [[0.56, 16.36], [0.66, 16.36], [0.68, 16.46], [0.6, 16.5], [0, 16.72]], TIN); p.add(q, 0, 0, 0); };

export const fronts: FrontPlan[] = [
  { house: 'context-2588', photos: ['commons:VWI Rabensteig3 01.png', 'commons:Wien 01 Rabensteig c.jpg', 'commons:Haus-Rabensteig 3-01.jpg', 'commons:Katzensteigtor Vienna, Seitenstettengasse 6-Rabensteig 3, GT (2).jpg', 'commons:Wien Rabensteig Bermudadreieck.jpg'], shop: -1, open: true, bare: [10, 11, 12, 13, 14, 0, 1, 2], top: TOP, wall: WALL, trim: TRIM, sashes: SASH, lines: [10, 11, 12, 13, 14, 0, 1, 2].map((e) => ({ edges: [e], at: [0.5] })), rows: [NONE], members: [place(0, F.long, []).put('rabensteigThree')] },
];

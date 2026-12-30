import type { FrontPlan, Pieces } from '../plan';
import type { Mat, Part, Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { festoon, mask, stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { peak, swing } from './hoodKit';
import { chance, curl, type Hole } from './laneKit';
import { from, NONE, place } from './lineKit';

/** Landskrongasse 5 between Wildpretmarkt and Tuchlauben: a white house of about 1900 with a round bay and a domed turret over either corner. */
export const pieces: Pieces = {};
const W = '#d0cdc3', TRIM = '#cbc8be', DEEP = '#bfbbb0', SASH = 'sash#5c3b35', BLIND = '#cfcbc0', GLASS = '#343a3d', DARK = 'metal#4a4947', DOME = 'metal#b9c2c6', EAVES = 25.4, PARAPET = 27.0;
/** foot and head of the windows in the four storeys over the ledge */
const ROWS: Pt2[] = [[8.95, 11.15], [12.95, 15.1], [16.95, 19.1], [20.95, 23.0]];
type Crown = 'peak' | 'round' | 'slab';

/** what dresses one axis: hoods on scrolls, tablets and garlands under the sills */
const dress = (p: Part, x: number, w: number, first: Crown, third: Crown): void => stamp(p, `lk axis ${w}${first}${third}`, x, 0, 0, (q) => {
  const h = w / 2;
  ROWS.forEach(([lo, hi], k) => {
    for (const s of [-1, 1]) q.box(TRIM, s < 0 ? -h - 0.16 : h, s < 0 ? -h : h + 0.16, lo, hi, 0, 0.05, true); q.box(TRIM, -h - 0.16, h + 0.16, hi, hi + 0.16, 0, 0.05, true); q.box(TRIM, -h - 0.26, h + 0.26, lo - 0.13, lo, 0, 0.16, true);
    if (k === 1 || k === 2) q.detail(0.06, () => { for (const s of [-1, 1]) { q.box(TRIM, s * (h + 0.1) - 0.07, s * (h + 0.1) + 0.07, lo - 0.5, lo - 0.13, 0, 0.11, true); q.ball(TRIM, [s * (h + 0.1), lo - 0.56, 0.05], [0.06, 0.08, 0.05], 5); } if (k === 2) festoon(q, TRIM, -h, h, lo - 0.22, 0.06, 0.34, 0.055); });
    if (k === 3) return; const crown = k === 0 ? first : k === 2 ? third : 'slab', y = hi + 0.42;
    q.detail(0.06, () => { for (const s of [-1, 1]) { q.box(TRIM, s * (h + 0.2) - 0.08, s * (h + 0.2) + 0.08, hi - 0.1, y, 0.03, 0.17, true); curl(q, TRIM, s * (h + 0.2), hi - 0.14, 0.09, s, 0.03, 0.15); } });
    if (crown === 'slab') { q.box(TRIM, -h - 0.36, h + 0.36, y, y + 0.09, 0, 0.24, true); q.box(TRIM, -h - 0.42, h + 0.42, y + 0.09, y + 0.16, 0, 0.32, true); return; }
    if (crown === 'peak') peak(q, TRIM, TRIM, 0, y, 2 * h + 0.84, 0.52, 0.32); else swing(q, TRIM, TRIM, 0, y, 2 * h + 0.84, 0.62, 0.32, 'arc');
    q.detail(0.06, () => { if (crown === 'round') { for (let i = 0; i < 7; i++) { const a = Math.PI * (0.1 + (0.8 * i) / 6); q.limb(TRIM, [0, y + 0.06, 0.05], [Math.cos(a) * 0.42, y + 0.06 + Math.sin(a) * 0.36, 0.05], 0.03, 0.055, 4); } } else mask(q, TRIM, 0, y + 0.02, 0.05, 0.32); for (const s of [-1, 1]) stroke(q, TRIM, [[s * 0.16, y - 0.02], [s * 0.4, y - 0.14], [s * (h - 0.05), y - 0.02]], 0.06, 0.05, 3); });
  });
});
const crowns = (k: number, n: number): [Crown, Crown] => [k === 0 || k === n - 1 ? 'peak' : 'round', k === 0 || k === n - 1 ? 'round' : 'slab'];
/** window of two leaves under a wide light, its white blind a little way down */
const glaze = (p: Part, v: Win, k: number, narrow = false): void => { p.casement(v, -0.2, SASH, narrow ? 1 : 2, 0, GLASS); const d = [0.42, 0.42, 1.1, 0.42, 0.7][Math.floor(chance(k, 3) * 5)]; p.box(BLIND, v.x - v.w / 2 + 0.04, v.x + v.w / 2 - 0.04, v.hi - d, v.hi, -0.15, -0.12, true); };
/** mouldings that run along a wall or round the bay: foot, head, how far they stand out */
const RUNS: Array<[number, number, number]> = [[7.55, 7.72, 0.1], [8.42, 8.62, 0.18], [8.62, 8.74, 0.3], [20.3, 20.44, 0.12], [20.44, 20.58, 0.24], [24.3, 24.44, 0.1], [24.86, 25.0, 0.36], [25.0, 25.28, 0.62], [25.28, EAVES, 0.72]];

const face = (name: string, long: number, xs: number[], shops: Hole['kind'][], words?: string): void => { pieces[name] = (p) => {
  const n = xs.length, up = xs.flatMap((x) => ROWS.map(([lo, hi]): Win => ({ x, w: 1.14, lo, hi }))), low = xs.map((x): Win => ({ x, w: 1.35, lo: 4.95, hi: 7.05 }));
  p.wall(W, 0, long, 4.2, 7.55, low, 0, 0.26); p.wall(W, 0, long, 7.55, EAVES, up, 0, 0.24); up.forEach((v, k) => glaze(p, v, k + long)); low.forEach((v, k) => { p.casement(v, -0.22, SASH, 2, 0, k % 3 === 1 ? '#8a7440' : GLASS); p.box(TRIM, v.x - 0.85, v.x + 0.85, 4.83, 4.95, 0, 0.12, true); });
  xs.forEach((x, k) => dress(p, x, 1.14, ...crowns(k, n)));
  // courses of the storey over the shops, small brackets under the ledge and the eaves
  p.detail(0.05, () => { for (let y = 4.55; y < 7.4; y += 0.42) for (let k = 0; k <= n; k++) { const [a, b] = [k ? xs[k - 1] + 0.68 : 0, k < n ? xs[k] - 0.68 : long]; if (b - a > 0.05) p.box(DEEP, a, b, y, y + 0.045, 0, 0.004); } });
  for (const [a, b, d] of RUNS) p.box(b === EAVES ? 'metal#8f989c' : TRIM, 0, long, a, b, 0, d, true);
  p.detail(0.07, () => { for (let x = 0.3; x < long; x += 0.78) { p.box(TRIM, x - 0.09, x + 0.09, 24.5, 24.86, 0, 0.3, true); p.ball(TRIM, [x, 24.52, 0.2], [0.08, 0.07, 0.09], 5); } for (let x = 0.4; x < long; x += 0.62) p.box(TRIM, x - 0.11, x + 0.11, 7.86, 8.42, 0, 0.09, true); });
  if (words) p.detail(0.04, () => p.text(DEEP, words, long * 0.5, 7.24, 0.24, 0.0, 0.02, 7.2, true));
  // parapet with round lights over the outer axes
  p.box(W, 0, long, EAVES, PARAPET, -0.42, -0.12, true); p.box(TRIM, 0, long, PARAPET - 0.14, PARAPET, -0.5, -0.04, true); for (const x of [xs[0], xs[n - 1]]) p.arc('sash#4c5358', x, 25.72, 0, 0.42, -0.12, -0.1, 0, Math.PI, 12);
  // shops in dark metal under a flat roof of glass and iron
  const m = Math.round(long / 4.6), u = long / m; p.box(DARK, 0, long, 3.35, 4.2, -0.1, 0.12, true); p.box(DARK, 0, long, 3.9, 4.2, 0.12, 1.05, true); p.box('metal#6b6a66', 0, long, 4.16, 4.24, 0, 1.09, true);
  for (let k = 0; k < m; k++) p.shop(shops[k % shops.length]!, k * u + 0.16, (k + 1) * u - 0.16, 0.05, 3.35, -0.12, { frame: 'sash#2f2f30', door: k % 2 === 1, seed: chance(k, long) }); for (let k = 0; k <= m; k++) { const x = Math.min(long - 0.16, Math.max(0.16, k * u)); p.box(DARK, x - 0.16, x + 0.16, 0, 3.4, -0.3, 0.08, true); }
}; };
const L6 = 15.04, L11 = 28.76, L0 = 18.99, HOLLOW = [1.67, 1.73, 1.73, 1.81], HOLLOW2 = [1.63, 1.79, 1.81, 1.76];
face('lkWild', L6, from(1.75, 5, 2.72), ['bank', 'generic2', 'tobacco'], 'WINTERBIERHAUS'); face('lkLane', L11, from(2.0, 9, 3.08), ['cafe', 'restaurant', 'restaurant', 'fashion', 'gift', 'restaurant']); face('lkTuch', L0, from(1.95, 6, 3.02), ['fashion', 'shoes', 'fashion2', 'jewelry']);
[...HOLLOW, ...HOLLOW2].forEach((long, k) => { pieces[`lkHollow${k}`] = (p) => { const v: Win = { x: long / 2, w: 1.15, lo: 4.9, hi: 7.0, arch: true }, mid = k % 4 === 1 || k % 4 === 2; p.wall(W, 0, long, 0, 7.9, [{ x: long / 2, w: long - 0.36, lo: 0.05, hi: 3.4 }, ...(mid ? [v] : [])], 0, 0.2); p.shop('cafe', 0.18, long - 0.18, 0.05, 3.4, -0.15, { frame: 'sash#2f2f30', door: k % 4 === 1 }); if (mid) p.casement(v, -0.16, SASH, 2, 0, GLASS); p.box(DARK, 0, long, 3.4, 4.2, 0, 0.1, true); }; });

/** the round corner, drawn in the frame of the front that starts `side` of it: +1 to the right of the bay, -1 to the left */
const turret = (p: Part, c: Pt2, mid: number): void => {
  const r = 2.6, R = 81, at = (a: number, e = r): Pt2 => [c[0] + Math.sin(((a + mid) * Math.PI) / 180) * e, c[1] + Math.cos(((a + mid) * Math.PI) / 180) * e], arcs = (a: number, b: number, draw: (q: Part, l: number, k: number) => void, step = 7, e = r): void => { const n = Math.max(1, Math.round((b - a) / step)); p.curve(() => { for (let k = 0; k < n; k++) p.on(at(a + ((b - a) * k) / n, e), at(a + ((b - a) * (k + 1)) / n, e), (q, l) => draw(q, l, k)); }); };
  const wins: Array<[number, number]> = [[-52, 0.74], [0, 1.14], [52, 0.74]], half = (w: number): number => (Math.asin(w / 2 / r) * 180) / Math.PI + 6; let last = -R;
  wins.forEach(([g, w], i) => { const h = half(w), a = g - h, b = g + h; arcs(last, a, (q, l) => q.flat(W, 0, l, 7.9, EAVES, 0)); last = b; p.on(at(a), at(b), (q, l) => { const v = ROWS.map(([lo, hi]): Win => ({ x: l / 2, w, lo, hi })); q.wall(W, 0, l, 7.9, EAVES, v, 0, 0.24); v.forEach((o, k) => glaze(q, o, k * 3 + i * 5 + Math.round(mid), w < 1)); dress(q, l / 2, w, w < 1 ? 'slab' : 'peak', w < 1 ? 'slab' : 'round'); }); }); arcs(last, R, (q, l) => q.flat(W, 0, l, 7.9, EAVES, 0));
  const hoop = (m: Mat, y0: number, y1: number, d: number, e = r, reach = R): void => { const n = 24; p.curve(() => { for (let k = 0; k < n; k++) { const [a, b] = [-reach + (2 * reach * k) / n, -reach + (2 * reach * (k + 1)) / n], [s, t, u, v] = [at(a, e), at(b, e), at(b, e + d), at(a, e + d)]; p.quad(m, [v[0], y0, v[1]], [u[0], y0, u[1]], [u[0], y1, u[1]], [v[0], y1, v[1]]); p.quad(m, [v[0], y1, v[1]], [u[0], y1, u[1]], [t[0], y1, t[1]], [s[0], y1, s[1]]); p.quad(m, [s[0], y0, s[1]], [t[0], y0, t[1]], [u[0], y0, u[1]], [v[0], y0, v[1]]); } }); };
  for (const [a, b, d] of RUNS) if (a > 8) hoop(b === EAVES ? 'metal#8f989c' : TRIM, a, b, d);
  p.detail(0.07, () => { for (let a = -R + 5; a < R; a += 14) { const [u, v] = [at(a - 2), at(a + 2)]; p.on(u, v, (q, l) => { q.box(TRIM, 0, l, 24.5, 24.86, -0.02, 0.3, true); q.box(TRIM, 0, l, 7.95, 8.42, -0.02, 0.07, true); }); } });
  // shallow bowl under the bay, the roof over the pavement bent round the corner
  p.lathe(TRIM, [[0, 6.9], [0.7, 6.95], [1.5, 7.12], [2.15, 7.42], [r + 0.02, 7.92]], c[0], c[1], 40); hoop(DARK, 3.9, 4.2, 1.05, r - 0.25, R + 12); hoop('metal#6b6a66', 4.16, 4.24, 1.09, r - 0.25, R + 12); p.lathe(DARK, [[0.35, 2.9], [1.3, 3.35], [r - 0.2, 3.92]], c[0], c[1], 28); p.limb(DARK, [c[0], 0, c[1]], [c[0], 3.0, c[1]], 0.24, 0.3, 12);
  // attic and turret: a drum with an oval light under a small round gable, pairs of slots beside it, a flat dome with a point
  const whole = (m: Mat, l: Pt2[], n = 32): void => p.lathe(m, l, c[0], c[1], n), T = 29.35;
  whole(W, [[r - 0.12, EAVES], [r - 0.12, PARAPET - 0.14]]); whole(TRIM, [[r - 0.12, PARAPET - 0.14], [r - 0.02, PARAPET - 0.12], [r - 0.02, PARAPET], [2.3, PARAPET + 0.04]]); whole(W, [[2.3, PARAPET], [2.3, T - 0.34]]); whole(TRIM, [[2.3, T - 0.34], [2.4, T - 0.3], [2.42, T - 0.12], [2.62, T - 0.06], [2.62, T + 0.02]]); whole(DOME, [[2.62, T + 0.02], [2.3, T + 0.14], [1.95, T + 0.5], [1.4, T + 0.82], [0.75, T + 1.02], [0.2, T + 1.08]]); whole('metal#9aa3a7', [[0.2, T + 1.06], [0.16, T + 1.25], [0.09, T + 1.32], [0.13, T + 1.42], [0.05, T + 1.52], [0.025, T + 2.4], [0, T + 2.45]], 10);
  p.detail(0.06, () => { for (let k = 0; k < 16; k++) { const a = k * 22.5, l: Pt2[] = [[2.6, T + 0.04], [2.3, T + 0.15], [1.95, T + 0.51], [1.4, T + 0.83], [0.75, T + 1.03]]; for (let i = 0; i + 1 < l.length; i++) { const [u, v] = [at(a, l[i][0]), at(a, l[i + 1][0])]; p.limb('metal#a7b0b4', [u[0], l[i][1], u[1]], [v[0], l[i + 1][1], v[1]], 0.022, 0.022, 4); } } });
  for (const g of [-58, 58]) p.on(at(g - 17, 2.3), at(g + 17, 2.3), (q, l) => { const x = l / 2, y = 28.05; q.prism(W, from(0, 25, 1).map((k): Pt2 => { const t = (k / 24) * Math.PI; return [x + Math.cos(t) * 0.78, T - 0.1 + Math.sin(t) * 0.42]; }), -0.2, 0.26); swing(q, TRIM, TRIM, x, T - 0.02, 1.8, 0.46, 0.4, 'arc'); q.detail(0.05, () => { const o = (a: number, b: number): Pt2[] => from(0, 21, 1).map((k): Pt2 => [x + Math.cos((k / 20) * Math.PI * 2) * a, y + Math.sin((k / 20) * Math.PI * 2) * b]); stroke(q, TRIM, o(0.42, 0.62), 0.16, 0.24, 1); }); q.prism('sash#4a5359', from(0, 20, 1).map((k): Pt2 => [x + Math.cos((k / 20) * Math.PI * 2) * 0.36, y + Math.sin((k / 20) * Math.PI * 2) * 0.55]), 0.15, 0.2); });
  for (const g of [-14, 14, 98, -98]) p.on(at(g - 6, 2.3), at(g + 6, 2.3), (q, l) => { q.box(TRIM, l / 2 - 0.27, l / 2 + 0.27, 27.4, 28.75, -0.05, 0.05, true); q.box('sash#4a5359', l / 2 - 0.17, l / 2 + 0.17, 27.5, 28.65, 0.05, 0.06); });
  p.on(at(-9, r - 0.12), at(9, r - 0.12), (q, l) => q.arc('sash#4c5358', l / 2, 25.72, 0, 0.42, 0, 0.03, 0, Math.PI, 12));
};
// both bays in the frame of the front to the Landskrongasse: where its line meets the lines of the two side fronts, 2.1 m inside either
const RING: Pt2[] = [[121.06, -532.83], [107.95, -519.09], [112.52, -514.4], [123.05, -525.43], [137.2, -508.3], [127.83, -500.51], [131.77, -495.76], [143.33, -505.38], [141.92, -506.28], [141.39, -507.93], [142.06, -509.52], [143.69, -510.31], [125.36, -532.47], [124.75, -530.96], [123.09, -530.29], [121.48, -531.12]];
const A = RING[11], U: Pt2 = [(RING[12][0] - A[0]) / L11, (RING[12][1] - A[1]) / L11], loc = ([x, z]: Pt2): Pt2 => { const [a, b] = [x - A[0], z - A[1]]; return [a * U[0] + b * U[1], a * -U[1] + b * U[0]]; };
pieces.lkBays = (p) => { p.volume(RING.map(loc), EAVES - 0.3, 26.5, '#8b8d8c', null); turret(p, [-1.44, -2.1], -45); turret(p, [L11 + 1.05, -2.1], 48); };
const HOUSE: FrontPlan = {
  house: 'context-670', photos: ['commons:Wien 01 Landskrongasse a.jpg', 'commons:Wien 01 Wildpretmarkt a.jpg'], shop: -1, open: true, bare: [0, ...from(6, 10, 1)], top: EAVES, wall: W, trim: TRIM, sashes: SASH, clear: 27,
  lines: [...from(6, 10, 1), 0].map((e) => ({ edges: [e], at: [0.5] })), rows: [NONE],
  members: [place(0, L6, []).put('lkWild'), ...HOLLOW.map((l, k) => place(1 + k, l, []).put(`lkHollow${k}`)), place(5, L11, []).put('lkLane'), ...HOLLOW2.map((l, k) => place(6 + k, l, []).put(`lkHollow${k + 4}`)), place(10, L0, []).put('lkTuch'), place(5, L11, []).put('lkBays')],
};
export const fronts: FrontPlan[] = [HOUSE];

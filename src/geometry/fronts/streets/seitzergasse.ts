import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { IRON, LEAD, settle } from './councilKit';
import type { Pt } from './laneKit';
import { NONE, place } from './lineKit';

/** Seitzergasse 2-4, once the bank for work and trade: high black shop frames in a white wall, paired small windows between joints, ribbed strips and balustrades above. One wall that bends softly; x runs from the Tuchlaubenhof to the Bognergasse. Axes and heights come from two photographs solved together. */
export const pieces: Pieces = {};
const WALL = '#cbc8c0', LOW = '#d0ceca', MOULD = '#c6c2b8', RIB = '#c9c5bb', WHITE: Mat = 'sash#e2e1dc', GLASS = '#47525a', BLACK: Mat = 'metal#1b1c1e', MARBLE = '#3c4147', BRASS: Mat = 'metal#8d7446';
const A: Pt = [-80.64, -462.73], Z: Pt = [-92.18, -435.43], L = Math.hypot(Z[0] - A[0], Z[1] - A[1]);
/** middles of the six axes; parts of the wall end between them, so that it can bend there */
const X = [3.1, 7.7, 12.3, 16.95, 21.65, 26.35], CUTS = [0, ...X.slice(1).map((x, i) => (x + X[i]) / 2), L];
const C = 9.5, B = 11.2, S = 14.2, UP = [15.28, 19.2, 23.12], TOP = 27.6, W = 1.5, H = 2.15, LM = 11.5, WM = 1.0, HM = 1.88;
/** the wall leaves the straight line between its ends by up to 0.7 m: the corner of the city's map, rounded over 7 m */
const BEND = 21.55, OUT = 0.74, bow = (x: number): number => { const r = 3.6, line = (u: number): number => (u < BEND ? (OUT * u) / BEND : (OUT * (L - u)) / (L - BEND)), t = (x - BEND + r) / (2 * r); return t <= 0 || t >= 1 ? line(x) : (1 - t) ** 2 * line(BEND - r) + 2 * t * (1 - t) * OUT + t * t * line(BEND + r); };
const STEPS = [0, 6, 12, 17.9, 18.8, 19.7, 20.6, 21.5, 22.4, 23.3, 24.2, 25.2, L], WALK = [0.13, 0.09, 0.04, -0.02, -0.07, -0.13, -0.17, -0.2, -0.22, -0.25, -0.26];
const along = STEPS.map((x): Pt => [x, 0]);
/** wall cut into its axes, each with its openings */
const wall = (q: Part, m: Mat, y0: number, y1: number, wins: Win[], cuts = CUTS, depth = 0.36): void => { for (let i = 0; i + 1 < cuts.length; i++) q.wall(m, cuts[i], cuts[i + 1], y0, y1, wins.filter((w) => w.x > cuts[i] && w.x < cuts[i + 1]), 0, depth); };

/** white window far back in the wall: leaves below a transom, thin bars */
const sash = (q: Part, w: number, h: number, leaves: number): void => {
  const z = -0.3, t = h * 0.64; q.pane({ x: 0, w, lo: 0, hi: h }, z, WHITE, leaves, 0, 0.07, GLASS); q.box(WHITE, -w / 2, w / 2, t - 0.045, t + 0.045, z, z + 0.075, true);
  q.detail(0.03, () => { for (let k = 0; k < leaves; k++) { const c = -w / 2 + ((k + 0.5) * w) / leaves; q.box(WHITE, c - 0.013, c + 0.013, 0.06, h - 0.06, z, z + 0.035, true); } q.box(WHITE, -w / 2, w / 2, t / 2 - 0.013, t / 2 + 0.013, z, z + 0.035, true); }); q.box(LEAD, -w / 2, w / 2, -0.03, 0.015, -0.32, 0.03, true);
};
/** small lid over a window */
const lid = (q: Part, y: number): void => { q.box(MOULD, -W / 2 - 0.1, W / 2 + 0.1, y, y + 0.07, 0, 0.07, true); q.box(MOULD, -W / 2 - 0.16, W / 2 + 0.16, y + 0.07, y + 0.15, 0, 0.14, true); };
const sill = (q: Part): void => { q.box(MOULD, -W / 2 - 0.24, W / 2 + 0.24, -0.2, -0.09, 0, 0.09, true); q.box(MOULD, -W / 2 - 0.28, W / 2 + 0.28, -0.09, 0, -0.1, 0.17, true); q.box(LEAD, -W / 2 - 0.28, W / 2 + 0.28, 0, 0.012, -0.1, 0.18, true); };
/** nine bulging posts under a rail, below the first windows */
const rail = (q: Part): void => {
  const w = 3.15, n = 9; q.box(MOULD, -w / 2, w / 2, 0, 0.09, 0, 0.24, true); q.box(MOULD, -w / 2 - 0.1, w / 2 + 0.1, 0.9, 1.02, -0.1, 0.29, true); q.box(LEAD, -w / 2 - 0.1, w / 2 + 0.1, 1.02, 1.032, -0.1, 0.3, true);
  for (let i = 0; i < n; i++) stamp(q, 'sg post', -w / 2 + 0.2 + (i * (w - 0.4)) / (n - 1), 0.09, 0.13, (g) => g.curve(() => g.lathe(MOULD, [[0.085, 0], [0.085, 0.07], [0.05, 0.11], [0.062, 0.3], [0.092, 0.52], [0.055, 0.68], [0.095, 0.74], [0.095, 0.81]], 0, 0, 7)));
};
/** upright ribs of a strip between two axes */
const strip = (q: Part, a: number, b: number): void => { const y1 = TOP - 1.35; q.box(WALL, a, b, S, y1, 0, 0.07, true); const n = Math.max(2, Math.round((b - a) / 0.185)); for (let i = 0; i < n; i++) { const c = a + ((i + 0.5) * (b - a)) / n; q.box(RIB, c - 0.05, c + 0.05, S + 0.02, y1, 0.07, 0.105, true); } };

const upper = (q: Part): void => {
  const pair = X.flatMap((x) => [x - 0.82, x + 0.82]), small = pair.map((x): Win => ({ x, w: WM, lo: LM, hi: LM + HM })), large = X.flatMap((x) => UP.map((lo): Win => ({ x, w: W, lo, hi: lo + H })));
  wall(q, WALL, B - 0.1, S, small); wall(q, WALL, S, TOP, large);
  for (const x of pair) stamp(q, 'sg small', x, LM, 0, (g) => sash(g, WM, HM, 2));
  // joints: thin shadow lines between the windows
  q.detail(0.05, () => { for (let k = 0; k < 5; k++) { const y = 11.78 + k * 0.4, ends = [0, ...pair.flatMap((x) => [x - WM / 2, x + WM / 2]), L]; for (let i = 0; i < ends.length; i += 2) { const [a, b] = [ends[i], ends[i + 1]], n = b - a > 1.5 ? 4 : 1; for (let j = 0; j < n; j++) q.flat('#8d897f', a + ((b - a) * j) / n, a + ((b - a) * (j + 1)) / n, y, y + 0.045, 0.006); } } });
  X.forEach((x) => UP.forEach((y, k) => { stamp(q, 'sg large', x, y, 0, (g) => { sash(g, W, H, 3); lid(g, H + 0.02); }); if (k) stamp(q, 'sg sill', x, y, 0, sill); }));
  for (const x of X) stamp(q, 'sg rail', x, S + 0.03, 0, rail); const half = 1.72; for (let i = 0; i <= X.length; i++) { const a = i ? X[i - 1] + half : 0, b = i < X.length ? X[i] - half : L; if (b - a > 1.4) { strip(q, a, (a + b) / 2); strip(q, (a + b) / 2, b); } else strip(q, a, b); }
  // louvres of the ventilation under the third row
  for (const x of X.slice(0, 2)) { q.box('#8f8c85', x - 0.2, x + 0.2, 22.0, 22.45, 0, 0.02, true); q.detail(0.03, () => { for (let k = 0; k < 6; k++) q.box('#4b4a47', x - 0.17, x + 0.17, 22.04 + k * 0.066, 22.07 + k * 0.066, 0.02, 0.03, true); }); }
  // ledges: at the foot of the ribs, over the frieze with its row of blocks, under the frieze
  q.run(along, [[0, S - 0.2], [0.05, S - 0.19], [0.06, S - 0.13], [0.13, S - 0.09], [0.17, S - 0.05], [0.17, S], [0, S + 0.04]], MOULD);
  q.run(along, [[0, B - 0.7], [0.05, B - 0.69], [0.07, B - 0.6], [0.12, B - 0.57], [0.12, B - 0.34], [0.42, B - 0.3], [0.45, B - 0.24], [0.45, B - 0.12], [0.52, B - 0.04], [0.52, B], [0, B + 0.1]], MOULD); for (let i = 0, n = 48; i < n; i++) stamp(q, 'sg block', ((i + 0.5) * L) / n, B - 0.55, 0.12, (g) => g.box(MOULD, -0.14, 0.14, 0, 0.22, 0, 0.24, true));
  q.run(along, [[0, C - 0.22], [0.05, C - 0.21], [0.07, C - 0.13], [0.14, C - 0.08], [0.18, C - 0.05], [0.18, C], [0, C + 0.05]], MOULD);
  // cornice with blocks, gutter
  q.run(along, [[0, TOP - 1.35], [0.07, TOP - 1.33], [0.1, TOP - 1.15], [0.2, TOP - 1.05], [0.24, TOP - 0.62], [0.8, TOP - 0.56], [0.84, TOP - 0.36], [0.95, TOP - 0.2], [0.98, TOP - 0.06], [0.98, TOP]], MOULD); for (let i = 0, n = 30; i < n; i++) stamp(q, 'sg bracket', ((i + 0.5) * L) / n, TOP - 0.92, 0.2, (g) => g.box(MOULD, -0.15, 0.15, 0, 0.32, 0, 0.5, true));
  q.run(along, [[0.98, TOP], [0.98, TOP + 0.05], [-0.9, TOP + 0.2]], LEAD);
};

/** black frame that stands out of the wall round a shop two storeys high, with its band for the name */
const frame = (q: Part, a: number, b: number, name: string, door: boolean, seed: number): void => {
  const y0 = 0.02, y1 = 9.15, z = -0.12, e = 0.13, [u, v] = [a + e, b - e]; for (const [s, t] of [[a, u], [v, b]]) q.box(BLACK, s, t, y0 - 0.5, y1, -0.4, 0.26, true); q.box(BLACK, a, b, y1 - 0.12, y1, -0.4, 0.26, true); q.box(BLACK, u, v, y0 - 0.5, 0.36, -0.4, z + 0.06, true);
  q.box(BLACK, u, v, 8.35, y1 - 0.12, -0.4, z + 0.04, true); q.detail(0.03, () => { for (let k = 0; k < 7; k++) q.box('#303236', u + 0.05, v - 0.05, 8.42 + k * 0.08, 8.44 + k * 0.08, z + 0.04, z + 0.06, true); });
  q.shop('bags', u, v, 6.35, 8.35, z, { frame: '#1b1c1e', unit: [u, v], seed, floor: 5.4 }); q.box(BLACK, u, v, 5.62, 6.35, -0.4, z + 0.1, true); q.text('#e9e9e6', name, (a + b) / 2, 5.83, 0.32, z + 0.1, 0.03, 6.8);
  if (door) { const m = (u + v) / 2, w = 1.0; q.box(BLACK, u, v, 3.1, 5.62, -0.4, z + 0.04, true); q.shop('bags', m - w, m + w, 0.1, 3.1, z - 0.1, { frame: '#1b1c1e', unit: [u, v], seed, door: true }); for (const [s, t] of [[u, m - w], [m + w, v]]) q.box(BLACK, s, t, 0, 3.1, -0.4, z + 0.04, true); for (const s of [-0.09, 0.09]) q.box('metal#a7a8a8', m + s - 0.015, m + s + 0.015, 0.85, 1.7, z - 0.1, z - 0.04, true); } else q.shop('bags', u, v, 0.36, 5.62, z, { frame: '#1b1c1e', unit: [u, v], seed });
};
/** window of the bag maker at the bend: three lights in three heights, the name across */
const vuitton = (q: Part, a: number, b: number): void => {
  const z = -0.1, y1 = 9.12, f = 0.13, cols = [a + f, a + 1.05, b - 1.25, b - f]; for (const [s, t] of [[a, a + f], [b - f, b]]) q.box(BLACK, s, t, -0.6, y1, -0.4, 0.24, true); const parts = [a, a + 1.05, (a + b) / 2, b - 1.25, b];
  const bar = (y: number, t: number, d: number): void => { for (let i = 0; i < 4; i++) q.box(BLACK, parts[i], parts[i + 1], y, t, -0.4, d, true); }; bar(y1 - 0.12, y1, 0.24); bar(-0.6, 0.2, z + 0.08); bar(4.36, 4.54, z + 0.1); bar(5.6, 6.36, 0.2);
  for (let i = 0; i < 3; i++) { if (i) q.box(BLACK, cols[i] - 0.065, cols[i] + 0.065, 0.2, y1 - 0.12, z - 0.02, z + 0.09, true); for (const [lo, hi, fl] of [[0.2, 4.36, 0], [4.54, 5.6, 0], [6.36, y1 - 0.12, 5.4]]) q.shop(fl ? 'luxury2' : 'luxury', cols[i], cols[i + 1], lo, hi, z, { frame: '#1b1c1e', unit: [cols[0], cols[3]], seed: 31, floor: fl }); }
  q.text('#ddd6c6', 'LOUIS VUITTON', (a + b) / 2, 5.79, 0.38, 0.2, 0.04, 6.6);
};
/** portal of dark marble, boarded up in both photographs */
const portal = (q: Part, a: number, b: number): void => {
  const [u, v] = [a + 0.98, b - 0.98], z = 0.16; q.box(MARBLE, a, u, -0.5, 9.15, -0.4, z, true); q.box(MARBLE, v, b, -0.5, 9.15, -0.4, z, true); q.box(MARBLE, u, v, 7.98, 9.15, -0.4, z, true); q.box(MARBLE, u, v, -0.5, 0.08, -0.4, z - 0.02, true);
  q.detail(0.04, () => { for (const [x, y, w, t] of [[a + 0.2, 1.2, 0.5, 0.3], [a + 0.1, 4.6, 0.6, -0.4], [v + 0.25, 2.9, 0.55, 0.45], [v + 0.1, 6.7, 0.5, -0.25], [u + 0.4, 8.35, 1.1, 0.35]]) q.prism('#8b9095', t > 0 ? [[x, y], [x + w, y + t], [x + w, y + t + 0.018], [x, y + 0.02]] : [[x, y], [x + w, y + t], [x + w, y + t + 0.02], [x, y + 0.018]], z, z + 0.004); });
  for (const y of [2.3, 4.6, 6.9]) for (const [s, t] of [[a, u], [v, b]]) q.detail(0.04, () => q.flat('#22262a', s, t, y, y + 0.012, z + 0.005));
  q.box('#8f8272', u, v, 5.05, 7.98, -0.3, -0.2, true); q.box('#85745d', u, v, 0.08, 4.9, -0.34, -0.24, true); q.box('#4a4139', u, v, 4.9, 5.05, -0.34, -0.12, true); q.box('#5a4c3c', (u + v) / 2 - 0.02, (u + v) / 2 + 0.02, 0.08, 4.9, -0.24, -0.22, true); q.detail(0.04, () => q.flat('#6b5a45', u, v, 2.5, 2.52, -0.232));
  for (const x of [u - 0.3, v + 0.3]) { q.box(BRASS, x - 0.05, x + 0.05, 1.0, 3.1, z, z + 0.07, true); q.detail(0.05, () => { for (let k = 0; k < 12; k++) q.box('#4d4029', x - 0.035, x + 0.035, 1.06 + k * 0.17, 1.14 + k * 0.17, z + 0.07, z + 0.076, true); }); }
};
const street = (q: Part): void => {
  const shops: Pt[] = [[1.6, 4.6], [6.2, 9.2], [10.8, 13.8]], gate: Pt = [14.75, 19.15], big: Pt = [21.4, 26.5], open = [...shops, gate, big].map(([a, b]): Win => ({ x: (a + b) / 2, w: b - a - 0.06, lo: -0.9, hi: 9.13 })); wall(q, LOW, -0.9, B - 0.1, open, [0, 5.4, 10, 14.3, 20.2, L], 0.5);
  shops.forEach(([a, b], i) => frame(q, a, b, 'RIMOWA', i === 1, i + 4)); portal(q, ...gate); vuitton(q, ...big);
  // sign on an arm, iron hatch, small boxes beside the doors, name of the street
  q.box(IRON, 5.36, 5.44, 3.28, 3.36, 0, 0.2, true); { const g = new Part(); g.box(BLACK, 0, 1.15, 0, 0.46, -0.05, 0.05, true); for (const s of [0, Math.PI]) { const t = new Part(); t.text('#ececea', 'RIMOWA', 0, 0.13, 0.2, 0.05, 0.01, 7); g.add(t, 0.575, 0, 0, s); } q.add(g, 5.4, 3.1, 0.14, -Math.PI / 2); }
  q.box('metal#2a2b2d', 20.05, 20.75, 0.35, 1.6, 0, 0.03, true); q.box('#d9d8d4', 20.2, 20.5, 1.42, 1.52, 0.03, 0.035, true); for (const x of [5.75, 10.35]) q.box('metal#6b6458', x - 0.09, x + 0.09, 1.0, 1.4, 0, 0.03, true);
  q.box('#a3302b', 27.35, 27.97, 4.32, 4.8, 0, 0.022, true); q.box('#e4e3de', 27.39, 27.93, 4.36, 4.76, 0.022, 0.028, true); q.detail(0.02, () => { q.text('#1f1f1f', '1. Stadt', 27.66, 4.64, 0.07, 0.028, 0.002); q.text('#1f1f1f', 'Seitzer', 27.66, 4.5, 0.11, 0.028, 0.002, 6.4, true); q.text('#1f1f1f', 'Gasse', 27.66, 4.4, 0.07, 0.028, 0.002); });
};
pieces.sgHouse = (p) => { const to: Pt = [Math.hypot(-89.71 - A[0], -443.17 - A[1]), 0], u = [(-89.71 - A[0]) / to[0], (-443.17 - A[1]) / to[0]], d = [Z[0] - A[0], Z[1] - A[1]], end: Pt = [d[0] * u[0] + d[1] * u[1], -d[0] * u[1] + d[1] * u[0]]; p.on([0, 0], end, (t) => { const q = new Part(); upper(q); street(q); settle(q, L, [WALK, WALK]); t.add(q.follow(STEPS.slice(1, -1).map((x): Pt => [x, bow(x)]), L), 0, 0, 0); }); };

export const fronts: FrontPlan[] = [{ house: 'w107971609', photos: ['commons:BAWAG001.JPG', 'commons:BAWAG Vienna Aug 2006.jpg', 'commons:Wien 01 Seitzergasse b.jpg', 'commons:Seitzergasse Wien 2022-08-08 02.jpg'], shop: -1, open: true, bare: [4, 5], top: TOP, wall: WALL, trim: MOULD, sashes: WHITE, lines: [{ edges: [4], at: [0.5] }, { edges: [5], at: [0.5] }], rows: [NONE], members: [place(0, 21.56, []).put('sgHouse')] }];

// ---------------------------------------------------------------- Seitzergasse 6, the back of the Tuchlaubenhof: x from the church to no. 2-4
const N0: Pt = [-62.45, -503.17], N1: Pt = [-71.79, -482.89], N2: Pt = [-80.64, -462.73], LONG = Math.hypot(N2[0] - N0[0], N2[1] - N0[1]), MID = LONG - 22.05;
const PLAIN = '#c8c5bd', SOFT = '#c0bdb5', WALK6 = [0.02, 0.04, 0.05, 0.06, 0.07, 0.08, 0.1, 0.11, 0.13], EAVE = 27.2;
/** pairs of windows right of the middle, the same mirrored */
const PAIRS = [6.35, 10.7, 15.1, 19.55].flatMap((d) => [MID - d, MID + d]), ROWS: Pt[] = [[11.36, 13.3], [14.95, 17.05], [18.62, 20.7], [22.32, 24.35]], WP = 1.16, FIELD: Pt = [4.72, 21.3], WB = 1.32;
/** row of windows in a frame: thin piers in each pair, broad ones between the pairs */
const field = (q: Part, side: number): void => {
  const [a, b] = side < 0 ? [MID - FIELD[1], MID - FIELD[0]] : [MID + FIELD[0], MID + FIELD[1]], xs = PAIRS.filter((x) => x > a && x < b).sort((x, y) => x - y).flatMap((x) => [x - 0.72, x + 0.72]);
  ROWS.forEach(([lo, hi], k) => {
    const y0 = k ? ROWS[k - 1][1] + 0.42 : 11.2, y1 = k === 3 ? EAVE : hi + 0.42; q.wall(PLAIN, a, b, y0, y1, xs.map((x): Win => ({ x, w: WP, lo, hi })), 0, 0.42);
    for (const x of xs) stamp(q, `s6 win ${hi - lo > 2.06 ? 1 : hi - lo > 2 ? 2 : 0}`, x, lo, 0, (g) => pane(g, WP, hi - lo));
    // frame above and at the sides, long sill below; plain field of rougher plaster between two rows
    q.box(MOULD, a - 0.1, b + 0.1, hi + 0.08, hi + 0.2, 0, 0.1, true); q.box(MOULD, a - 0.16, b + 0.16, hi + 0.2, hi + 0.42, 0, 0.2, true); for (const x of [a - 0.05, b + 0.05]) { q.box(MOULD, x - 0.06, x + 0.06, k ? lo - 0.1 : 11.2, hi + 0.1, 0, 0.1, true); q.box(MOULD, x - 0.1, x + 0.1, hi - 0.12, hi + 0.08, 0, 0.14, true); }
    if (k) { q.box(MOULD, a - 0.12, b + 0.12, lo - 0.3, lo - 0.16, 0, 0.16, true); q.box(MOULD, a - 0.2, b + 0.2, lo - 0.16, lo, -0.1, 0.27, true); q.box(LEAD, a - 0.2, b + 0.2, lo, lo + 0.012, -0.1, 0.28, true); }
    // slits for air in the broad piers
    q.detail(0.03, () => { for (let i = 1; i + 1 < xs.length; i += 2) for (const d of [0, 0.12]) q.flat('#7d7a72', (xs[i] + xs[i + 1]) / 2 - 0.3, (xs[i] + xs[i + 1]) / 2 + 0.3, lo + 0.12 + d, lo + 0.17 + d, 0.005); });
  });
};
/** white window of two leaves, far back between the piers */
const pane = (q: Part, w: number, h: number): void => { const z = -0.38; q.pane({ x: 0, w, lo: 0, hi: h }, z, WHITE, 2, 0, 0.07, GLASS); q.box(LEAD, -w / 2, w / 2, -0.02, 0.02, -0.4, 0.03, true); };
/** half-round balcony before a window: slab on a swelling foot, iron rail that bellies out */
const balcony = (q: Part): void => {
  const r = 0.92, d = 0.62, n = 10, at = (i: number, k = 1): Pt => { const t = Math.PI * (1 - i / n); return [Math.cos(t) * r * k, Math.sin(t) * d * k]; };
  for (let i = 0; i < n; i++) { const [a, b] = [at(i), at(i + 1)], [c, e] = [at(i, 0.86), at(i + 1, 0.86)], [f, g] = [at(i, 0.35), at(i + 1, 0.35)]; q.quad(MOULD, [a[0], -0.16, a[1]], [b[0], -0.16, b[1]], [b[0], 0, b[1]], [a[0], 0, a[1]]); q.quad(MOULD, [c[0], -0.3, c[1]], [e[0], -0.3, e[1]], [b[0], -0.16, b[1]], [a[0], -0.16, a[1]]); q.quad(MOULD, [f[0], -0.72, f[1]], [g[0], -0.72, g[1]], [e[0], -0.3, e[1]], [c[0], -0.3, c[1]]); q.up(MOULD, [0, 0, 0], [a[0], 0, a[1]], [b[0], 0, b[1]]); }
  for (let i = 0; i < n; i++) { const [a, b] = [at(i, 0.95), at(i + 1, 0.95)]; q.limb(IRON, [a[0], 1.0, a[1]], [b[0], 1.0, b[1]], 0.022, 0.022, 4); q.limb(IRON, [a[0], 0.08, a[1]], [b[0], 0.08, b[1]], 0.014, 0.014, 4); }
  q.detail(0.035, () => { for (let i = 0; i <= 14; i++) { const t = Math.PI * (1 - i / 14), p = (k: number, y: number): [number, number, number] => [Math.cos(t) * r * k, y, Math.sin(t) * d * k]; q.limb(IRON, p(0.95, 0.08), p(1.1, 0.32), 0.011, 0.011, 4); q.limb(IRON, p(1.1, 0.32), p(0.95, 0.66), 0.011, 0.011, 4); q.limb(IRON, p(0.95, 0.66), p(0.95, 1.0), 0.011, 0.011, 4); } });
};
const middle = (q: Part): void => {
  const a = MID - FIELD[0], b = MID + FIELD[0], xs = [-3.1, -1.05, 1.0, 3.1].map((d) => MID + d); // the windows of the middle, a plain strip at each side
  ROWS.forEach(([lo, hi], k) => { const foot = k ? lo - 0.55 : lo, y0 = k ? ROWS[k - 1][1] + 0.42 : 11.2, y1 = k === 3 ? EAVE : hi + 0.42; q.wall(PLAIN, a, b, y0, y1, xs.map((x): Win => ({ x, w: WB, lo: foot, hi })), 0, 0.42); for (const x of xs) { stamp(q, `s6 mid ${k ? (hi - lo > 2.06 ? 1 : 2) : 0}`, x, foot, 0, (g) => pane(g, WB, hi - foot)); if (k) stamp(q, 's6 balcony', x, foot - 0.02, 0, balcony); } });
  q.box(MOULD, MID - 4.1, MID + 4.1, 24.55, 24.77, 0, 0.2, true); for (const s of [-1, 1]) q.box(MOULD, MID + s * 4.05 - 0.06, MID + s * 4.05 + 0.06, 11.2, 24.55, 0, 0.1, true);
};
const LANE: Pt[] = [[0, 0], [5.6, 0], [11, 0], [16.6, 0], [22.3, 0], [27.8, 0], [33.4, 0], [39, 0], [LONG, 0]];
/** lower part: arch in the middle, four windows over four shops at each side */
const foot6 = (q: Part): void => {
  const half = 3.75, spring = 5.85, xs = [6.35, 10.7, 15.1, 19.55].map((d) => MID + d), left = xs.map((x) => 2 * MID - x).reverse(), upperWins = (list: number[]): Win[] => list.map((x) => ({ x, w: 2.8, lo: 6.35, hi: 9.1 })), under = (list: number[]): Win[] => list.map((x) => ({ x, w: 3.0, lo: -0.7, hi: 4.62 }));
  for (const [u, v, list] of [[0, MID - 4.3, left], [MID + 4.3, LONG, xs]] as Array<[number, number, number[]]>) {
    const cuts = [u, ...list.slice(1).map((x, i) => (x + list[i]) / 2), v]; for (let i = 0; i < 4; i++) { q.wall(LOW, cuts[i], cuts[i + 1], 5.4, 11.2, upperWins([list[i]]), 0, 0.3); q.wall(LOW, cuts[i], cuts[i + 1], -0.7, 5.4, under([list[i]]), 0, 0.45); }
    for (const x of list) stamp(q, 's6 bank', x, 6.35, 0, (g) => { const z = -0.2; for (const s of [-1, 1]) g.box(BLACK, s * 1.35 - 0.05, s * 1.35 + 0.05, 0, 2.75, -0.3, 0.02, true); g.box(BLACK, -1.4, 1.4, 0, 0.12, -0.3, 0.02, true); g.box(BLACK, -1.4, 1.4, 2.63, 2.75, -0.3, 0.02, true); g.pane({ x: 0, w: 2.6, lo: 0.12, hi: 2.63 }, z, BLACK, 1, 0, 0.04, '#59574c'); g.box(BLACK, -0.02, 0.02, 0.12, 2.63, z, z + 0.05, true); });
    q.box(MOULD, list[0] - 1.7, list[3] + 1.7, 5.98, 6.12, 0, 0.08, true); q.box(MOULD, list[0] - 1.75, list[3] + 1.75, 6.12, 6.28, 0, 0.16, true); q.box(MOULD, list[0] - 1.8, list[3] + 1.8, 4.78, 4.9, 0, 0.07, true);
  }
  // shops of the saddler right of the arch: black frames that stand out, gold name, sign on an arm
  xs.forEach((x, i) => { const [a, b] = [x - 1.5, x + 1.5], z = -0.05; for (const [s, t] of [[a, a + 0.14], [b - 0.14, b]]) q.box(BLACK, s, t, -0.4, 4.62, -0.4, 0.24, true); q.box(BLACK, a, b, 3.75, 4.62, -0.4, 0.24, true); q.box(BLACK, a, b, -0.4, 0.4, -0.4, 0.1, true); if (i === 3) { q.box(BLACK, a + 0.14, x - 0.75, 0, 3.75, -0.3, 0.04, true); q.box(BLACK, x + 0.75, b - 0.14, 0, 3.75, -0.3, 0.04, true); q.shop('luxury', x - 0.75, x + 0.75, 0.1, 3.75, z - 0.12, { frame: '#1b1c1e', door: true, seed: 12 }); q.text(BRASS, 'HERMÈS', x, 4.05, 0.26, 0.24, 0.02, 7, true); } else q.shop(i % 2 ? 'luxury2' : 'bags', a + 0.14, b - 0.14, 0.4, 3.75, z, { frame: '#1b1c1e', unit: [a, b], seed: 12 + i }); });
  { const x = (xs[1] + xs[2]) / 2, g = new Part(); g.box(BLACK, 0, 1.05, 0, 0.72, -0.05, 0.05, true); for (const s of [0, Math.PI]) { const t = new Part(); t.text('#c9b27c', 'HERMÈS', 0, 0.2, 0.15, 0.05, 0.008, 6.6, true); t.detail(0.02, () => t.text('#c9b27c', 'PARIS', 0, 0.08, 0.07, 0.05, 0.005, 6.6)); t.detail(0.02, () => { t.arc('#c9b27c', -0.02, 0.5, 0.07, 0.085, 0.05, 0.056, 0, 2 * Math.PI, 10); t.arc('#c9b27c', 0.17, 0.48, 0.045, 0.058, 0.05, 0.056, 0, 2 * Math.PI, 10); t.box('#c9b27c', -0.3, -0.08, 0.5, 0.58, 0.05, 0.056); }); g.add(t, 0.525, 0, 0, s); } q.box(IRON, x - 0.03, x + 0.03, 4.3, 4.36, 0, 0.22, true); q.add(g, x, 4.0, 0.16, -Math.PI / 2); }
  // the arch: deep, white, at its back a black glazed wall and a window over it
  q.wall(LOW, MID - 4.3, MID + 4.3, -0.7, 11.2, [{ x: MID, w: 2 * half, lo: -0.7, hi: spring + half, arch: true }], 0, 2.4);
  const z = -2.4, u = MID - half, v = MID + half; q.flat(LOW, u - 0.2, v + 0.2, 4.4, 10, z); q.up('#8b8984', [u, 0.24, 0], [v, 0.24, 0], [v, 0.24, z]); q.up('#8b8984', [u, 0.24, 0], [v, 0.24, z], [u, 0.24, z]);
  for (let k = 0; k < 4; k++) { const [a, b] = [u + (k * 2 * half) / 4, u + ((k + 1) * 2 * half) / 4]; q.shop('restaurant', a + 0.05, b - 0.05, 0.3, 3.1, z + 0.08, { frame: '#1b1c1e', unit: [u, v], seed: 3, door: k === 1 }); q.pane({ x: (a + b) / 2, w: b - a - 0.1, lo: 3.2, hi: 4.3 }, z + 0.08, BLACK, 1, 0, 0.06, GLASS); q.box(BLACK, a - 0.05, a + 0.05, 0.2, 4.4, z, z + 0.16, true); }
  q.box(BLACK, v - 0.05, v + 0.05, 0.2, 4.4, z, z + 0.16, true); for (const y of [0.18, 3.1, 4.3]) q.box(BLACK, u, v, y, y + 0.12, z, z + 0.17, true); q.box(MOULD, u, v, 5.0, 5.14, z, z + 0.1, true); q.box(BLACK, MID - 1.5, MID + 1.5, 6.2, 8.3, z, z + 0.06, true); q.pane({ x: MID, w: 2.8, lo: 6.3, hi: 8.2 }, z + 0.07, BLACK, 2, 0, 0.06, GLASS);
  // restaurant left of the arch: tall black glazed doors, beige awning on crossed black arms, lanterns
  left.forEach((x, i) => { const [a, b] = [x - 1.5, x + 1.5]; for (const s of [a, b - 0.12]) q.box(BLACK, s, s + 0.12, -0.4, 4.62, -0.4, 0.03, true); q.box(BLACK, a, b, 4.5, 4.62, -0.4, 0.03, true); q.box(BLACK, a, b, 3.55, 3.68, -0.4, 0.0, true); q.box(BLACK, a, b, -0.4, 0.28, -0.4, 0.02, true); for (let k = 0; k < 2; k++) { const [s, t] = [a + 0.12 + k * 1.38, a + 1.5 + k * 1.38]; q.shop('restaurant', s, t, 0.28, 3.55, -0.12, { frame: '#1b1c1e', unit: [left[0] - 1.5, left[3] + 1.5], seed: 8, door: i === 2 }); q.pane({ x: (s + t) / 2, w: t - s, lo: 3.68, hi: 4.5 }, -0.12, BLACK, 1, 0, 0.05, GLASS); } });
  const A0 = left[0] - 1.4, A1 = left[3] + 1.7, out = 3.3, hi = 4.75, lo = 3.45, cloth = '#b9ae9b'; for (let k = 0; k < 8; k++) { const [a, b] = [A0 + ((A1 - A0) * k) / 8, A0 + ((A1 - A0) * (k + 1)) / 8]; q.quad(cloth, [a, lo, out], [b, lo, out], [b, hi, 0.1], [a, hi, 0.1]); q.quad('#8d8475', [a, hi - 0.02, 0.1], [b, hi - 0.02, 0.1], [b, lo - 0.02, out], [a, lo - 0.02, out]); q.quad(cloth, [a, lo - 0.3, out + 0.02], [b, lo - 0.3, out + 0.02], [b, lo, out + 0.01], [a, lo, out + 0.01]); q.quad('#8d8475', [b, lo - 0.3, out], [a, lo - 0.3, out], [a, lo, out - 0.01], [b, lo, out - 0.01]); }
  q.box(BLACK, A0, A1, hi - 0.06, hi + 0.08, 0, 0.2, true); q.box(BLACK, A0, A1, lo - 0.06, lo, out - 0.06, out, true);
  for (let k = 0; k <= 4; k++) stamp(q, 's6 arm', A0 + 0.15 + ((A1 - A0 - 0.3) * k) / 4, 0, 0, (g) => { const p = (t: number, d: number): [number, number, number] => [0, hi - 0.12 + (lo - hi) * t - d, 0.12 + (out - 0.2) * t]; for (let i = 0; i < 5; i++) { const [a, b] = [i / 5, (i + 1) / 5]; g.limb(IRON, p(a, 0.04), p(b, 0.52), 0.022, 0.022, 4); g.limb(IRON, p(a, 0.52), p(b, 0.04), 0.022, 0.022, 4); } });
  for (let k = 0; k < 5; k++) stamp(q, 's6 lantern', A0 + 1.4 + ((A1 - A0 - 2.8) * k) / 4, 2.55, 2.3, (g) => { g.lathe('lamp#e8b877', [[0.07, 0.05], [0.15, 0.2], [0.11, 0.36]], 0, 0, 6); for (let i = 0; i < 6; i++) { const t = (i * Math.PI) / 3, c = Math.cos(t), s = Math.sin(t); g.limb(IRON, [c * 0.08, 0.04, s * 0.08], [c * 0.165, 0.2, s * 0.165], 0.011, 0.011, 4); g.limb(IRON, [c * 0.165, 0.2, s * 0.165], [c * 0.12, 0.38, s * 0.12], 0.011, 0.011, 4); } g.lathe('#3a2f26', [[0.13, 0.36], [0.13, 0.41], [0.0, 0.46]], 0, 0, 6); g.limb(IRON, [0, 0.44, 0], [0, 1.0, 0], 0.008, 0.008, 4); });
};
/** ledges run round the corner to the church; one wall that turns by one degree in the middle */
pieces.sgBack = (p) => {
  const d1 = Math.hypot(N1[0] - N0[0], N1[1] - N0[1]), out = ((N1[0] - N0[0]) * (N2[1] - N0[1]) - (N1[1] - N0[1]) * (N2[0] - N0[0])) / LONG;
  const back: Pt = [-56.51, -503.96], u = [(N2[0] - N0[0]) / LONG, (N2[1] - N0[1]) / LONG], b = [back[0] - N0[0], back[1] - N0[1]], turn: Pt = [b[0] * u[0] + b[1] * u[1], -b[0] * u[1] + b[1] * u[0]];
  const v = [(N1[0] - N0[0]) / d1, (N1[1] - N0[1]) / d1], c = [N2[0] - N0[0], N2[1] - N0[1]], end: Pt = [c[0] * v[0] + c[1] * v[1], -c[0] * v[1] + c[1] * v[0]];
  p.on([0, 0], end, (t) => {
    const q = new Part(); field(q, -1); field(q, 1); middle(q); foot6(q); for (const [a, e] of [[0, MID - FIELD[1]], [MID + FIELD[1], LONG]]) q.wall(SOFT, a, e, 11.2, EAVE);
    const line: Pt[] = [turn, ...LANE]; q.run(line, [[0, 10.62], [0.05, 10.63], [0.08, 10.74], [0.2, 10.86], [0.24, 10.94], [0.36, 11.04], [0.38, 11.18], [0, 11.26]], MOULD); q.run(line, [[0, 9.28], [0.05, 9.29], [0.07, 9.37], [0.14, 9.42], [0.18, 9.45], [0.18, 9.5], [0, 9.55]], MOULD);
    q.run(line, [[0, EAVE - 1.5], [0.06, EAVE - 1.49], [0.1, EAVE - 1.3], [0.22, EAVE - 1.18], [0.26, EAVE - 0.72], [0.78, EAVE - 0.66], [0.82, EAVE - 0.42], [0.92, EAVE - 0.24], [0.95, EAVE - 0.06], [0.95, EAVE]], MOULD); for (let i = 0, n = 44; i < n; i++) stamp(q, 's6 coffer', ((i + 0.5) * LONG) / n, EAVE - 1.0, 0.24, (g) => g.box(MOULD, -0.12, 0.12, 0, 0.32, 0, 0.46, true));
    q.run(line, [[0.95, EAVE], [0.95, EAVE + 0.05], [-0.5, EAVE + 0.3]], LEAD); { const l = Math.hypot(turn[0], turn[1]); const g = new Part(); g.wall(PLAIN, 0, l, -0.7, EAVE); q.on(turn, [0, 0], (w) => w.add(g, 0, 0, 0)); }
    settle(q, LONG, [WALK6, WALK6]); t.add(q.follow([[d1, out]], LONG), 0, 0, 0);
  });
};

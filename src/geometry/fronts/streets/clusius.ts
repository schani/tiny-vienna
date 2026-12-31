import interiors from '../../interiors.json';
import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { GLASS, settle } from './councilKit';
import { chance, curl, type Pt, sprig } from './laneKit';
import { NONE, place } from './lineKit';
import { plateOf } from './ringKit';
import { wide } from './wollzeileOdd';
import { blocks } from './wollzeileWest';

/** Wollzeile 10, Strobelgasse 2 and Schulerstraße 5, the Clusius house: one front round three streets; see clusius.photos.md. */
export const pieces: Pieces = {};
const WALL = '#c0b0a1', TRIM = '#c6b7a7', CUT = '#97877a', ROSE = '#a67b74', CREAM = '#cbc3ac', WHITE: Mat = 'sash#dad8d1', BROWN: Mat = 'sash#3a322c', STONE = '#3d3732', GOLD: Mat = 'metal#b8924a', TIN: Mat = 'metal#5c5650', BRICK = '#8d6c5c', ORN = '#a8998a', BLACK: Mat = '#2b2a2b';
// corners in the frame of the front on the Wollzeile: x along it, z into the street
const A: Pt = [401.57, -282.42], L = 16.53, U: Pt = [(387.78 - A[0]) / L, (-291.54 - A[1]) / L], at = (x: number, z: number): Pt => [(x - A[0]) * U[0] + (z - A[1]) * U[1], -(x - A[0]) * U[1] + (z - A[1]) * U[0]];
const O: Pt = [0, 0], E: Pt = [L, 0], P1 = at(383.57, -284.51), P2 = at(364.66, -256.14), P3 = at(382.28, -248.17), WAY = [O, E, P1, P2, P3], L1 = 8.19, L0 = 34.09, LS = 19.34;
/** sill and height of the openings of the four rows: they stand on the ledges */
const ROWS: Pt[] = [[5.57, 2.62], [10.28, 2.42], [14.65, 2.18], [18.75, 1.98]], FRIEZE = 21.95, TOP = 23.1, BAND = 4.5;
const PAIRS = [3.38, 8.36, 13.34], ONE1 = [7.3], ONE0 = [1.36, 3.53, 5.69, 7.86, 10.01, 12.18, 14.31, 16.51, 18.67, 20.81, 23.01, 25.16, 27.31], ONES = Array.from({ length: 6 }, (_, k) => 2.4 + k * 3.02);

/** casement of two leaves under a cross light */
const leaves = (q: Part, x: number, w: number, h: number, m: Mat, k: number): void => {
  const z = -0.2, t = h * 0.6; q.pane({ x, w, lo: 0, hi: h }, z, m, 2, 0, 0.065, GLASS); q.box(m, x - 0.045, x + 0.045, 0, h, z, z + 0.05, true); q.box(m, x - w / 2, x + w / 2, t, t + 0.075, z, z + 0.065, true); q.detail(0.03, () => q.box(m, x - w / 2, x + w / 2, t * 0.48, t * 0.48 + 0.03, z, z + 0.035, true));
  const c = chance(k, 10); if (c < 0.55) for (const s of [-1, 1]) if (c < 0.42 || s > 0) q.flat('sash#b9b4a8', s < 0 ? x - w / 2 + 0.07 : x + w * 0.16, s < 0 ? x - w * 0.16 : x + w / 2 - 0.07, 0.06, h - 0.08, z + 0.012);
};
/** a window or a pair with its frame, carved band and slab, for row `k`; `e` half the opening with its pier */
const window = (q: Part, x: number, k: number, pair: boolean, m: Mat, seed: number): void => {
  const [y, h] = ROWS[k], e = pair ? 1.27 : 0.53, w = pair ? 1.1 : 1.06; const v = Math.floor(chance(seed, 3) * 4);
  stamp(q, `clusius glass ${pair}${k}${m}${v}`, x, y, 0, (g) => { for (const c of pair ? [-0.71, 0.71] : [0]) leaves(g, c, w, h, m, k * 7 + v * 3 + (c > 0 ? 1 : 0)); });
  stamp(q, `clusius frame ${pair}${k}`, x, y, 0, (g) => {
    const f = e + (pair ? 0.26 : 0.22), b = (u0: number, u1: number, y0: number, y1: number, d: number): void => g.box(TRIM, u0, u1, y0, y1, 0, d, true);
    for (const s of [-1, 1]) { const o = (u0: number, u1: number, d: number, y1: number): void => b(Math.min(s * u0, s * u1), Math.max(s * u0, s * u1), 0, y1, d); o(e, e + 0.1, 0.045, h); o(e + 0.1, f, 0.085, h + 0.2); } b(-e - 0.1, e + 0.1, h, h + 0.09, 0.045); b(-f, f, h + 0.09, h + 0.2, 0.085);
    if (pair) { g.box(TRIM, -0.15, 0.15, 0, h, -0.2, 0.04, true); g.box(TRIM, -0.17, 0.17, 0, 0.12, -0.05, 0.07, true); g.detail(0.05, () => { const c = '#6f6459'; g.box(c, -0.17, 0.17, h - 0.26, h - 0.02, 0.0, 0.075, true); g.box(c, -0.21, 0.21, h - 0.05, h, 0, 0.1, true); for (const s of [-1, 1]) curl(g, c, s * 0.15, h - 0.11, 0.065, s, 0.04, 0.11); sprig(g, c, 0, h - 0.27, Math.PI / 2, 0.2, 0.12, 0.08); }); }
    if (k === 3) { b(-f - 0.06, f + 0.06, h + 0.3, h + 0.36, 0.07); g.box(TRIM, -f - 0.12, f + 0.12, h + 0.36, h + 0.44, 0, 0.15, true); return; }
    const t = h + 0.2, d = [0.34, 0.24, 0.18][k]; g.box(TRIM, -f + 0.06, f - 0.06, t, t + d, 0, 0.05, true); g.detail(0.05, () => { const n = Math.round((f * 2 - 0.2) / 0.16), s = (f * 2 - 0.2) / n; for (let i = 0; i < n; i++) { const c = -f + 0.1 + (i + 0.5) * s; for (const a of [-0.8, 0, 0.8]) sprig(g, a ? CUT : DUSK, c, t + 0.03, Math.PI / 2 + a, d * (a ? 0.6 : 0.8), 0.06, 0.05, 0.02); } });
    g.box(TRIM, -f - 0.02, f + 0.02, t + d, t + d + 0.07, 0, 0.12, true); g.box(TRIM, -f - 0.1, f + 0.1, t + d + 0.07, t + d + 0.13, 0, 0.2, true); g.box(TRIM, -f - 0.21, f + 0.21, t + d + 0.13, t + d + 0.26, 0, 0.33, true); const [c, r, y0] = [f + 0.23, 0.35, t + d + 0.26]; g.quad(TIN, [-c, y0, r], [c, y0, r], [c, y0 + 0.07, 0], [-c, y0 + 0.07, 0]); g.quad(TIN, [-c, y0 - 0.03, r], [c, y0 - 0.03, r], [c, y0, r], [-c, y0, r]); for (const s of [-1, 1]) g.tri(TIN, ...(s < 0 ? [[-c, y0, 0], [-c, y0, r], [-c, y0 + 0.07, 0]] : [[c, y0, r], [c, y0, 0], [c, y0 + 0.07, 0]]) as [[number, number, number], [number, number, number], [number, number, number]]);
  });
};
/** panel of burnt clay with palmettes, `half` wide either way */
const palms = (q: Part, x: number, half: number): void => { if (half < 0.12) return; const [y0, y1] = [4.98, 5.38]; q.flat(BRICK, x - half, x + half, y0, y1, 0.004); q.detail(0.05, () => { for (const y of [y0, y1]) q.box(TRIM, x - half - 0.03, x + half + 0.03, y - 0.03, y + 0.02, 0, 0.05, true); for (const s of [-1, 1]) q.box(TRIM, x + s * half - 0.025, x + s * half + 0.025, y0, y1, 0, 0.05, true); const n = Math.max(1, Math.round((half * 2 - 0.08) / 0.17)), w = (half * 2 - 0.08) / n; for (let k = 0; k < n; k++) { const c = x - half + 0.04 + (k + 0.5) * w; for (const [y, s] of [[y0 + 0.05, 1], [y1 - 0.05, -1]] as const) { q.arc(ORN, c, y, 0.045, 0.072, 0.004, 0.022, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : 2 * Math.PI, 5); sprig(q, ORN, c, y, (s * Math.PI) / 2, 0.15, 0.06, 0.008, 0.02); } } }); };
/** panel with a dark roundel between scrolls */
const scrolls = (q: Part, x: number, half: number): void => stamp(q, `clusius scroll ${half}`, x, 0, 0, (g) => { const [y0, y1, m] = [4.98, 5.38, 5.18]; g.flat(BRICK, -half, half, y0, y1, 0.082); g.detail(0.05, () => { for (const y of [y0, y1]) g.box(TRIM, -half - 0.03, half + 0.03, y - 0.03, y + 0.02, 0.05, 0.11, true); for (const s of [-1, 1]) g.box(TRIM, s * half - 0.025, s * half + 0.025, y0, y1, 0.05, 0.11, true);
  g.arc('#3b3631', 0, m, 0, 0.13, 0.08, 0.1, 0, Math.PI * 2, 14); g.arc('#4a443d', 0, m, 0.13, 0.17, 0.08, 0.125, 0, Math.PI * 2, 14); g.ball('#4a443d', [0, m + 0.01, 0.1], [0.055, 0.085, 0.045], 6);
  for (const s of [-1, 1]) for (const v of [-1, 1]) { const r = Math.min(0.085, (half - 0.2) / 3.6); for (let k = 0; k < 2; k++) g.arc(ORN, s * (0.17 + r * 1.2 + k * r * 2), m + v * 0.09, r * 0.55, r, 0.082, 0.1, 0, Math.PI * 2, 8); sprig(g, ORN, s * (0.17 + r * 2.2), m, v * 0.9 * s + (s < 0 ? Math.PI : 0), 0.13, 0.06, 0.085, 0.02); } }); });
const post = (q: Part, x: number, d: number): void => { q.box(TRIM, x - 0.1, x + 0.1, 4.92, 5.42, 0, d, true); q.detail(0.04, () => q.box(CUT, x - 0.035, x + 0.035, 5.0, 5.35, d, d + 0.004)); };
/** walls, rows, frieze and cornice of one side; pairs and single windows by their middles */
const face = (q: Part, long: number, pairs: number[], ones: number[], seed: number, dark: number, ends: Pt): void => {
  const holes = ROWS.flatMap(([y, h]) => [...pairs.flatMap((x) => [x - 0.71, x + 0.71].map((c) => ({ x: c, w: 1.12, lo: y, hi: y + h }))), ...ones.map((x) => ({ x, w: 1.06, lo: y, hi: y + h }))]); q.wall(WALL, 0, long, BAND, TOP - 0.3, holes, 0, 0.2);
  const all = [...pairs.map((x): [number, boolean] => [x, true]), ...ones.map((x): [number, boolean] => [x, false])].sort((a, b) => a[0] - b[0]);
  ROWS.forEach(([y, h], k) => { all.forEach(([x, two], i) => window(q, x, k, two, k < dark ? BROWN : WHITE, seed + i * 5 + k * 17)); const gaps = all.map(([x, two]): Pt => [x - (two ? 1.53 : 0.75), x + (two ? 1.53 : 0.75)]), hood = all.map(([x, two]): Pt => [x - (two ? 1.74 : 0.96), x + (two ? 1.74 : 0.96)]), H = [0.8, 0.7, 0.64, 0.44][k], end = k === 3 ? FRIEZE : ROWS[k + 1][0] - 0.42, c = 0.365, n = Math.round((h + 0.2) / c), y1 = y + ((h + 0.2) * n) / n; blocks(q, CUT, gaps, 0, long, y, y1, c, 0.94); if (end - y1 > H + 0.1) { blocks(q, CUT, hood, 0, long, y1, y1 + H, c, 0.94); blocks(q, CUT, [], 0, long, y1 + H, end, c, 0.94); } else blocks(q, CUT, hood, 0, long, y1, end, c, 0.94); });
  // frieze of burnt clay under the first row: it steps out under each window
  let from = ends[0]; const field = (a: number, b: number): void => { if (b - a > 0.45) palms(q, (a + b) / 2, (b - a) / 2 - 0.1); };
  for (const [x, two] of all) { const e = two ? 1.55 : 0.72; field(from, x - e); q.box(TRIM, x - e, x + e, 4.74, 5.44, 0, 0.08, true); if (two) { for (const s of [-1, 1]) scrolls(q, x + s * 0.71, 0.53); for (const u of [-1.42, 0, 1.42]) post(q, x + u, 0.12); } else { scrolls(q, x, 0.42); for (const u of [-0.6, 0.6]) post(q, x + u, 0.12); } from = x + e; } field(from, long - ends[1]);
  // rows of leaves under the ledges, small vents and leaves in the frieze under the eaves, teeth
  q.detail(0.05, () => { for (const [y] of ROWS.slice(1)) { const n = Math.round(long / 0.22), s = long / n; for (let k = 0; k < n; k++) { const x = (k + 0.5) * s; sprig(q, CUT, x, y - 0.26, -Math.PI / 2, 0.13, 0.13, 0.034, 0.02); } } const n = Math.round(long / 0.3), s = long / n, vents = all.flatMap(([x, two]) => (two ? [x - 0.71, x + 0.71] : [x])); for (let k = 0; k < n; k++) { const x = (k + 0.5) * s; if (!vents.some((v) => Math.abs(v - x) < 0.24)) { for (const t of [-0.9, 0, 0.9]) sprig(q, t ? CUT : TRIM, x, 22.09, Math.PI / 2 + t, t ? 0.19 : 0.27, 0.1, 0.02, 0.035); } } for (const v of vents) { q.arc(TRIM, v, 22.22, 0.13, 0.18, 0.02, 0.06, 0, Math.PI * 2, 12); q.arc('#2a2624', v, 22.22, 0, 0.13, 0.015, 0.025, 0, Math.PI * 2, 12); } });
  q.detail(0.06, () => q.dentils(TRIM, 0, long, 22.5, 22.62, 0.06, 0.2, 0.22, 0.12));
};
/** ground floor of the café from `a` to `b`: rose plaster, white windows of three panes between cream strips, dark stone foot */
const cafe = (q: Part, a: number, b: number, wins: Pt[], door?: number): void => {
  const shop = door === undefined ? [] : interiors.filter((r) => r.slug === 'diglas' || r.slug.startsWith('diglas-'));
  const LO = 0.4, HI = 3.38; q.wall(ROSE, a, b, -0.75, 3.5, [...wins.map(([x, w]) => ({ x, w, lo: LO, hi: HI })), ...(door === undefined ? [] : [{ x: door, w: 1.9, lo: -0.75, hi: HI }])], 0, 0.24); q.wall(ROSE, a, b, 3.5, BAND, [], 0, 0.1);
  let from = a; for (const [x, w] of [...wins, ...(door === undefined ? [] : [[door, 1.9] as Pt])].sort((u, v) => u[0] - v[0])) { const open = x === door; q.box(STONE, from, x - w / 2, -0.75, 0.3, 0, 0.05, true); if (!open) q.box(STONE, x - w / 2, x + w / 2, -0.75, 0.3, 0, 0.05, true); from = x + w / 2;
    for (const s of [-1, 1]) { const [u0, u1] = [x + s * (w / 2), x + s * (w / 2 + 0.17)].sort((c, d) => c - d); q.box(CREAM, u0, u1, 0.3, 3.36, 0, 0.055, true); q.box(CREAM, u0 - 0.03, u1 + 0.03, 3.24, 3.42, 0, 0.09, true); }
    if (open) continue;
    const view = shop.find((r) => !r.bay.length || (r.bay[0] <= x && x <= r.bay[1]));
    const model = view ? interiors.indexOf(view) + 1 : 0;
    const unit: Pt = view?.bay.length ? [view.bay[0], view.bay[1]] : [a, b];
    q.shop('cafe', x - w / 2 + 0.08, x + w / 2 - 0.08, LO + 0.08, HI - 0.08, -0.16, { frame: WHITE, unit, seed: 0.31, model }); const F: Mat = WHITE; for (const s of [-1, 1]) q.box(F, s < 0 ? x - w / 2 : x + w / 2 - 0.09, s < 0 ? x - w / 2 + 0.09 : x + w / 2, LO, HI, -0.2, -0.06, true); for (const [y, h] of [[LO, 0.1], [1.34, 0.08], [2.3, 0.1], [HI - 0.1, 0.1]]) q.box(F, x - w / 2, x + w / 2, y, y + h, -0.2, -0.06, true); q.box(CREAM, x - w / 2 - 0.05, x + w / 2 + 0.05, 0.3, LO, -0.2, 0.1, true); if (!model) q.detail(0.05, () => { const g: Mat = 'glow#e0a878'; q.limb(g, [x, 0.98, -0.12], [x, 1.2, -0.12], 0.17, 0.06, 9); }); }
  q.box(STONE, from, b, -0.75, 0.3, 0, 0.05, true);
};
/** black ground floor of the shop beside it, with a white band over it */
const shop = (q: Part, a: number, b: number, doors: Pt[], ovals: number[]): void => {
  const holes = doors.map(([x, w]) => ({ x, w, lo: -0.6, hi: 2.62 })); q.wall(BLACK, a, b, -0.6, 3.5, holes, 0.03, 0.75); q.box('#cfcecb', a, b, 3.5, BAND, 0, 0.09, true); q.detail(0.05, () => { let from = a; for (const [x, w] of [...doors, [b + 0.5, 1] as Pt]) { q.box('#393839', from, x - w / 2, -0.6, 0.55, 0.03, 0.06, true); for (let u = from + 0.9; u < x - w / 2 - 0.3; u += 0.9) q.box('#1c1b1c', u - 0.008, u + 0.008, 0.55, 3.48, 0.03, 0.034); from = x + w / 2; } q.box('#1c1b1c', a, b, 2.88, 2.9, 0.03, 0.034); });
  for (const [x, w] of doors) { const m: Mat = 'sash#232122'; for (const s of [-0.5, 0.5]) q.pane({ x: x + s * (w / 2), w: w / 2 - 0.02, lo: 0.0, hi: 2.2 }, -0.6, m, 1, 0, 0.09, GLASS); q.box(m, x - w / 2, x + w / 2, 2.2, 2.62, -0.7, -0.6, true); q.box('#55524e', x - w / 2, x + w / 2, -0.6, 0.02, -0.75, 0.05, true); }
  const o = (x: number, r: number): Pt[] => Array.from({ length: 24 }, (_, i): Pt => { const t = (i * Math.PI) / 12; return [x + Math.cos(t) * 0.45 * r, 1.98 + Math.sin(t) * 1.02 * r]; }); for (const x of ovals) { q.prism('#1a1a1b', o(x, 1.12), 0.03, 0.1); q.prism(GLASS, o(x, 1), 0.1, 0.104); q.detail(0.04, () => q.limb('sash#8c7f6e', [x, 1.15, 0.106], [x, 2.35, 0.106], 0.12, 0.04, 6)); }
};
const board = (q: Part, x: number, z0: number, z1: number, y0: number, y1: number, draw: (t: Part) => void): void => { const g = new Part(); g.box('#262628', z0, z1, y0, y1, -0.09, 0.09, true); for (const y of [y0 + 0.3, y1 - 0.3]) g.box('metal#3a3a3c', 0, z0 + 0.02, y - 0.03, y + 0.03, -0.03, 0.03, true); for (const s of [-1, 1]) { const t = new Part(); draw(t); g.add(t, (z0 + z1) / 2, 0, s * 0.092, s > 0 ? 0 : Math.PI); } q.add(g, x, 0, 0, -Math.PI / 2); };
/** what runs along a way of points: ledges, bands and eaves */
const PALE: Mat = '#d0cabb', DUSK: Mat = '#b3a597';
const along = (q: Part, way: Pt[]): void => {
  q.run(way, [[0, 4.48], [0.1, 4.5], [0.14, 4.58], [0.24, 4.62], [0.26, 4.72], [0, 4.76]], PALE); q.run(way, [[0, 4.74], [0.1, 4.75], [0.09, 4.88], [0.03, 4.92], [0, 4.92]], TRIM); q.run(way, [[0, 5.42], [0.1, 5.42], [0.12, 5.46], [0.2, 5.49], [0.22, 5.54]], DUSK); q.run(way, [[0.22, 5.54], [0.24, 5.55], [0, 5.58]], TIN);
  for (const [y] of ROWS.slice(1)) { q.run(way, [[0, y - 0.44], [0.05, y - 0.43], [0.05, y - 0.39], [0.03, y - 0.38], [0.03, y - 0.24], [0.07, y - 0.22], [0.1, y - 0.16], [0.2, y - 0.13], [0.22, y - 0.03]], [TRIM, TRIM, '#a89a8c', '#a89a8c', DUSK, DUSK, DUSK, DUSK]); q.run(way, [[0.22, y - 0.03], [0.24, y - 0.02], [0, y + 0.01]], TIN); }
  q.run(way, [[0, FRIEZE - 0.02], [0.05, FRIEZE], [0.08, FRIEZE + 0.07], [0.02, FRIEZE + 0.09]], TRIM); q.run(way, [[0, 22.42], [0.06, 22.44], [0.06, 22.62], [0.24, 22.64], [0.3, 22.72], [0.66, 22.76], [0.68, 22.9], [0.74, 22.98]], ['#b3a495', '#b3a495', '#a39586', '#a39586', '#a39586', TRIM, TRIM]); q.run(way, [[0.74, 22.98], [0.78, 23.0], [0.78, 23.06], [0, 23.16]], TIN);
};
pieces.clusius = (p) => {
  const q = new Part(), put = (g: Part, a: Pt, b: Pt, long: number, f: number[]): void => { settle(g, long, [f, f]); q.add(g, a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0])); };
  const w = new Part(), s1 = new Part(), s0 = new Part(), sch = new Part();
  face(w, L, PAIRS, [], 1, 2, [0.06, 0.06]); face(s1, L1, [3.3], ONE1, 31, 2, [0.06, 0]); face(s0, L0, [30.9], ONE0, 61, 1, [0, 0.06]); face(sch, LS, [], ONES, 131, 1, [0.06, 0.06]);
  cafe(w, 0, L, PAIRS.flatMap((x, i) => (i === 1 ? [] : [[x - 1.09, 1.24], [x + 1.15, 1.3]] as Pt[])).concat([[6.45, 0.95], [10.85, 0.9]]), 8.55); cafe(s1, 0, L1, [[1.4, 1.3], [3.85, 1.4], [7.3, 1.24]]); cafe(s0, 0, 11.0, ONE0.slice(0, 5).map((x): Pt => [x, 1.24])); shop(s0, 11.0, L0, [[12.5, 2.2], [31.0, 2.2]], ONE0.slice(7)); shop(sch, 0, LS, [[2.4, 1.3]], ONES.slice(1));
  // corner piers stand out a little and end the band
  const pier = (g: Part, a: number, b: number, end: number): void => { g.box(ROSE, a, b, 0.3, 3.4, 0, 0.05, true); g.box(CREAM, end < 0 ? a : b - 0.14, end < 0 ? a + 0.14 : b, 3.5, BAND, 0, 0.05, true); }; pier(w, 15.86, L, 1); pier(w, 0, 0.75, -1); pier(s1, 0, 0.36, -1);
  // porch of the café: dark case with glass over a panelled foot
  { const c = 8.55, e = 0.98, d = 0.95, D: Mat = 'metal#2c2725'; w.box(D, c - e - 0.06, c + e + 0.06, 3.02, 3.36, -0.1, d + 0.08, true); w.box('#4a4540', c - e - 0.05, c + e + 0.05, -0.75, 0.03, -0.3, d + 0.12, true); const side = (g: Part, l: number, n: number): void => { g.box(D, 0, l, 0.02, 0.92, -0.05, 0, true); g.pane({ x: l / 2, w: l, lo: 0.92, hi: 3.02 }, -0.03, D, n, 0, 0.09, 'clear#6f7a7c'); g.detail(0.04, () => { for (let k = 0; k < n; k++) g.box('metal#453d37', (k * l) / n + 0.1, ((k + 1) * l) / n - 0.1, 0.14, 0.8, 0, 0.02, true); g.box(GOLD, 0.06, l - 0.06, 0.93, 0.955, -0.02, 0.012, true); }); };
    w.on([c - e, d], [c + e, d], (g, l) => { side(g, l, 2); g.box(GOLD, l / 2 - 0.09, l / 2 - 0.06, 0.95, 1.45, 0.02, 0.05, true); g.box(GOLD, l / 2 + 0.06, l / 2 + 0.09, 0.95, 1.45, 0.02, 0.05, true); }); w.on([c - e, 0], [c - e, d], (g, l) => side(g, l, 1)); w.on([c + e, d], [c + e, 0], (g, l) => side(g, l, 1)); w.shop('cafe', c - 0.93, c + 0.93, 0.03, 3.3, -0.24, { frame: D, unit: [0, L], door: true, seed: 0.31 }); }
  // letters, plates, tablet, card of the café on a post
  wide(w, GOLD, 'CAFE DIGLAS', 8.36, 3.76, 0.46, 8.9, 0.02, 0.05); { const g = new Part(); wide(g, GOLD, 'CAFE DIGLAS', 0, 3.76, 0.46, 8.7, 0.02, 0.05); const c = 9.4, v = Math.atan2(P1[1] - P2[1], P2[0] - P1[0]); q.add(g, P1[0] + ((P2[0] - P1[0]) * (c - L1)) / L0, 0, P1[1] + ((P2[1] - P1[1]) * (c - L1)) / L0, v); }
  plateOf(w, 15.75, 4.1, 0.0, 'Wollzeile', 0.78); plateOf(s1, 0.75, 4.1, 0.0, 'Strobelgasse', 0.85); plateOf(sch, 0.85, 4.05, 0.09, 'Schulerstraße', 0.95); plateOf(s0, 33.2, 4.05, 0.09, 'Strobelgasse', 0.9);
  w.box('sash#232325', 15.98, 16.26, 2.48, 2.7, 0.05, 0.065, true); w.text('sash#d8d6cf', '10', 16.12, 2.53, 0.13, 0.068, 0.003); w.box('sash#232325', 15.92, 16.32, 2.18, 2.38, 0.05, 0.065, true); w.detail(0.03, () => { for (let k = 0; k < 3; k++) w.box('sash#bdbbb5', 15.98, 16.26 - k * 0.04, 2.33 - k * 0.055, 2.345 - k * 0.055, 0.065, 0.068); });
  { const m: Mat = 'marble#a5a19a', x = 15.6, y = 6.13; w.prism(m, [[x - 0.4, y - 0.33], [x - 0.3, y - 0.28], [x + 0.3, y - 0.28], [x + 0.4, y - 0.33], [x + 0.42, y - 0.2], [x + 0.37, y], [x + 0.42, y + 0.2], [x + 0.4, y + 0.31], [x + 0.3, y + 0.29], [x - 0.3, y + 0.29], [x - 0.4, y + 0.31], [x - 0.42, y + 0.2], [x - 0.37, y], [x - 0.42, y - 0.2]], 0, 0.04); w.detail(0.03, () => { ['Charles de l’Écluse', 'genannt', 'Clusius aus Arras'].forEach((t, i) => wide(w, '#4c4843', t, x, y + 0.13 - i * 0.12, i === 1 ? 0.04 : 0.065, i === 1 ? 0.2 : 0.62, 0.042, 0.002)); for (let k = 0; k < 2; k++) w.box('#5c5852', x - 0.26 + k * 0.08, x + 0.26 - k * 0.08, y - 0.17 - k * 0.05, y - 0.158 - k * 0.05, 0.04, 0.043); }); }
  // name of the shop in the Strobelgasse, over its door at the corner and on boards
  wide(s0, 'metal#a9abad', 'INDIE', 31.0, 2.72, 0.72, 2.7, 0.04, 0.07); board(s0, 11.35, 0.12, 1.55, 2.95, 4.2, (t) => wide(t, 'sash#c9cacb', 'INDIE', 0, 3.1, 0.3, 1.15, 0, 0.004)); board(sch, 3.95, 0.15, 0.85, 4.62, 7.0, (t) => [...'INDIE'].forEach((c, i) => t.text('sash#c9cacb', c, 0, 6.5 - i * 0.44, 0.36, 0, 0.006)));
  sch.box('#8f8779', 1.75, 3.05, 2.62, 3.5, 0.03, 0.07, true); sch.arc('#c9c6bf', 2.4, 3.06, 0.24, 0.3, 0.07, 0.085, 0, Math.PI * 2, 16); sch.detail(0.03, () => { for (let k = 0; k < 12; k++) { const t = (k * Math.PI) / 6; sch.limb('#c9c6bf', [2.4 + Math.cos(t) * 0.06, 3.06 + Math.sin(t) * 0.06, 0.075], [2.4 + Math.cos(t) * 0.24, 3.06 + Math.sin(t) * 0.24, 0.075], 0.008, 0.008, 4); } });
  put(w, O, E, L, [-0.82, -0.81, -0.78, -0.75, -0.72, -0.68, -0.6]); put(s1, E, P1, L1, [-0.6, -0.56, -0.51, -0.46]); put(s0, P1, P2, L0, [-0.46, -0.39, -0.32, -0.28, -0.22, -0.13, -0.09, 0.03, 0.08]); put(sch, P2, P3, LS, [0.08, 0.13, 0.13, 0.15, 0.2, 0.28]);
  along(q, WAY); { const stop = (x: number): Pt => [P1[0] + ((P2[0] - P1[0]) * x) / L0, P1[1] + ((P2[1] - P1[1]) * x) / L0]; q.run([O, E, P1, stop(11.0)], [[0, 3.42], [0.1, 3.43], [0.13, 3.47], [0.13, 3.54], [0, 3.58]], CREAM); }
  p.add(q, 0, 0, 0);
};

export const fronts: FrontPlan[] = [
  { house: 'r1541740', photos: ['commons:Clusiushaus Wien Wollzeile Ecke Strobelgasse 2, Hintergrund Mozarthaus 2024-10-08.jpg', 'commons:Wollzeile Wien 2022-08-08 01.jpg', 'commons:Haus-Schulerstraße 5-01.jpg', 'commons:Wien01 Wollzeile 010 2017-04-05 GuentherZ GD Clusius-Arras 0741.jpg'], shop: -1, open: true, bare: [0, 1, 2, 10], top: TOP, wall: WALL, trim: TRIM, sashes: WHITE, lines: [{ edges: [2], at: [0.5] }, { edges: [1], at: [0.5] }, { edges: [0], at: [0.5] }, { edges: [10], at: [0.5] }], rows: [NONE], members: [place(0, L, []).put('clusius')] },
];

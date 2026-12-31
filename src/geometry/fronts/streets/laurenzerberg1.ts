import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { type Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { go, home, ledge, unit } from './marcaurel5';
import { side } from './seitenstettenhof';
import { wide } from './wollzeileOdd';
import { bands, type Bay, bays, block, DARK, IRON, LEAD, loft, LOW, OLD, porch, portal, rings, swag, TRIM, upper, WALL } from './laurenzerberg1Parts';

/** Fleischmarkt 17, Laurenzerberg 1: corner house with wide bays between pilasters, wreaths over round windows, consoles and garlands under the eaves. See laurenzerberg1.photos.md. Heights over the foot of the house in the city model. */
export const pieces: Pieces = {};
const A: Pt = [564.32, -493.45], B: Pt = [581.83, -484.64], C: Pt = [598.67, -517.64], FOOT = -3.6, TOP = 24.3;
const FX: Array<[number, Bay]> = [[1.79, 'A'], [5.24, 'b'], [7.48, 'b'], [9.72, 'b'], [12.45, 'C'], [16.7, 'A']], LX: Array<[number, Bay]> = [[2.9, 'A'], [7.05, 'C'], [9.79, 'b'], [11.94, 'b'], [15.32, 'A'], [18.7, 'b'], [21.1, 'b'], [23.2, 'b'], [26.38, 'A'], [29.85, 'b'], [32.0, 'b'], [34.75, 'C']];
type Loft = [number, number, 'panel' | 'boards' | 'shut'];
/** shop window: from, to, top, what is behind it, has it a door */
type Shop = [number, number, number, 'generic' | 'gift' | 'food' | 'bar', boolean];
const front = (g: Part, l: number, xs: Array<[number, Bay]>, flat: boolean, lofts: Loft[], shops: Shop[], floor: (x: number) => number, more: Win[], seed: number): void => {
  g.wall(WALL, 0, l, 8.0, TOP, bays(xs, flat), 0, 0.34); upper(g, xs, flat, seed); xs.forEach(([x, b], i) => { block(g, x); if (b === 'b' && xs[i - 1]?.[1] !== 'b') rings(g, x - 0.98); if (b === 'b' && xs[i + 1]?.[1] !== 'b') rings(g, x + 0.98); });
  const span = (x: number, w: number): Pt => [x - w / 2, x + w / 2]; g.wall(LOW, 0, l, 4.4, 8.0, lofts.map(([x, w]): Win => ({ x, w, lo: 4.5, hi: 7.4 })), 0, 0.4); bands(g, 0, l, 4.96, 7.5, lofts.map(([x, w]) => span(x, w))); lofts.forEach(([x, w, how], i) => loft(g, x, w, seed + i, how));
  g.wall(LOW, 0, l, FOOT, 4.4, [...shops.map(([a, b, h]): Win => ({ x: (a + b) / 2, w: b - a, lo: FOOT, hi: h })), ...more], 0, 0.5); bands(g, 0, l, -2.6, 3.5, [...shops.map(([a, b]): Pt => [a, b]), ...more.map((w) => span(w.x, w.w))].sort((p, q) => p[0] - q[0]).map(([a, b]): Pt => [a - 0.02, b + 0.02]));
  shops.forEach(([a, b, h, kind, door], i) => { const y = Math.max(floor(a), floor(b)) + 0.12; g.shop(kind, a, b, y + 0.35, h - 0.45, -0.3, { frame: DARK, unit: [a, b], door, seed: seed + i * 3, floor: y }); g.box('sash#3b3836', a, b, FOOT, y + 0.35, -0.5, -0.24, true); g.box('sash#37413b', a, b, h - 0.45, h, -0.42, -0.26, true); });
};
const fleisch = (g: Part, l: number): void => {
  front(g, l, FX, true, [[1.79, 1.74, 'shut'], [5.3, 1.45, 'boards'], [8.7, 1.45, 'panel'], [12.45, 1.45, 'boards'], [16.7, 1.5, 'shut']], [[0.35, 3.45, 4.3, 'generic', true], [4.3, 6.5, 3.5, 'gift', false], [7.5, 9.9, 3.5, 'gift', true], [11.4, 13.6, 3.5, 'generic', false], [15.1, 18.5, 3.3, 'bar', true]], () => 0.1, [], 3);
  g.box('sash#a9bdae', 0.35, 3.45, 3.3, 4.3, -0.28, -0.2, true); g.text('#2a2a28', 'GLAMOUR', 1.6, 3.42, 0.24, -0.199, 0.004); g.box('#2c2d30', 0.31, 0.67, 5.86, 6.13, 0, 0.02, true); g.text('sash#e0e0dc', '17', 0.49, 5.95, 0.14, 0.021, 0.002);
  // low wall over the eaves beside the neighbour
  g.box(WALL, 0.05, 2.9, 24.55, 25.6, -0.95, -0.55, true); g.box(TRIM, 0.0, 2.95, 25.6, 25.74, -1.0, -0.45, true); g.box(LEAD, -0.02, 2.97, 25.74, 25.76, -1.02, -0.43, true); g.box(WALL, 2.9, 3.9, 24.55, 25.35, -0.95, -0.5, true); g.box(TRIM, 2.86, 3.96, 25.35, 25.47, -1.0, -0.44, true);
};
const HILL = [-0.1, -0.17, -0.24, -0.35, -0.46, -0.57, -0.71, -0.86, -1.02, -1.16, -1.29, -1.41, -1.54, -1.67, -1.8, -1.93, -2.04, -2.17, -2.33, -2.42, -2.47];
const ground = (x: number): number => { const t = (x / 37.05) * (HILL.length - 1), i = Math.min(HILL.length - 2, Math.floor(t)); return HILL[i] + (HILL[i + 1] - HILL[i]) * (t - i); };
const laurenz = (g: Part, l: number): void => {
  const door: Win = { x: 19.1, w: 1.5, lo: FOOT, hi: 2.7, arch: true }; front(g, l, LX, false, [[2.9, 1.5, 'shut'], [7.05, 1.45, 'shut'], [10.65, 2.9, 'shut'], [15.0, 1.45, 'panel'], [18.75, 1.4, 'panel'], [22.1, 1.5, 'panel'], [26.2, 1.5, 'panel'], [29.75, 1.1, 'panel'], [31.55, 1.1, 'panel'], [34.4, 1.4, 'panel']], [[0.7, 4.1, 3.2, 'bar', true], [4.8, 8.5, 3.2, 'food', false], [9.4, 13.0, 2.95, 'generic', false], [13.4, 16.8, 2.95, 'gift', true], [21.3, 23.0, 3.45, 'gift', true], [23.7, 25.3, 3.45, 'gift', false], [26.0, 28.3, 3.45, 'generic', true], [29.1, 31.9, 3.45, 'food', false], [33.0, 35.7, 3.45, 'food', true]], ground, [door], 60);
  porch(g, 7.05); porch(g, 21.1); porch(g, 34.75); swag(g, 10.65, 1.45); swag(g, 18.75, 0.74); swag(g, 22.1, 0.78); swag(g, 30.65, 1.45); portal(g, door.x, ground(door.x) + 0.15);
  for (const y of [5.55, 5.35]) g.limb('iron#77756e', [9.2, y, 0.05], [12.1, y, 0.05], 0.018, 0.018, 5); for (let k = 0; k <= 12; k++) g.limb('iron#77756e', [9.2 + k * 0.242, 5.35, 0.05], [9.2 + k * 0.242 + (k % 2 ? 0.12 : -0.12), 5.55, 0.05], 0.012, 0.012, 4);
  // closed dark hood of the snack bar, its front hanging straight
  hoodOf(g, 0.25, 8.95); g.box('#c6c3ba', 9.1, 15.2, 3.22, 4.36, 0, 0.12, true);
  // glass roof on rods over the next shop
  g.quad('metal#6f7a80', [9.1, 2.88, 1.25], [17.0, 2.88, 1.25], [17.0, 3.14, 0.1], [9.1, 3.14, 0.1]); g.quad('metal#4c5458', [17.0, 2.85, 1.25], [9.1, 2.85, 1.25], [9.1, 3.1, 0.1], [17.0, 3.1, 0.1]); g.box('metal#42484c', 9.1, 17.0, 2.68, 2.9, 1.2, 1.28, true); for (let x = 9.1; x < 17.1; x += 0.79) g.limb('metal#858f94', [x, 3.16, 0.1], [x, 2.9, 1.24], 0.014, 0.014, 4); for (const x of [10.4, 13.0, 15.6]) g.limb(OLD, [x, 3.95, 0.05], [x, 2.93, 1.15], 0.016, 0.016, 5);
  // boards across the pavement
  board(g, 20.55, 2.08, 2.66, 0.15, 2.0, 'sash#6d2457', 'Palazzo Schuhe', 1.62); board(g, 25.65, 2.42, 3.0, 0.15, 0.85, 'sash#5d8a3e', '', 0); board(g, 25.65, 2.36, 3.06, 0.85, 2.6, 'sash#275a35', 'Bauernladen', 1.5);
  // blue-green awning over the fruit
  { const a = 29.0, b = 35.9, y = 1.35, t = 0.55, d = 1.7; g.quad('cloth#2f8a88', [a, t, d], [b, t, d], [b, y, 0.05], [a, y, 0.05]); g.quad('cloth#1f5f5e', [b, t - 0.02, d], [a, t - 0.02, d], [a, y - 0.02, 0.05], [b, y - 0.02, 0.05]); g.box('cloth#2f8a88', a, b, t - 0.22, t, d - 0.01, d + 0.01, true); g.box('metal#c4c2bc', a, b, y - 0.02, y + 0.14, 0, 0.16, true); }
};
const hoodOf = (g: Part, a: number, b: number): void => { const m: Mat = 'cloth#25262b'; const o: Pt[] = [[0.05, 4.34], [0.35, 4.3], [0.62, 4.12], [0.74, 3.85], [0.78, 3.72]]; for (let i = 0; i + 1 < o.length; i++) g.quad(m, [a, o[i + 1][1], o[i + 1][0]], [b, o[i + 1][1], o[i + 1][0]], [b, o[i][1], o[i][0]], [a, o[i][1], o[i][0]]); g.box(m, a, b, 3.05, 3.72, 0.74, 0.79, true); for (const [x, s] of [[a, -1], [b, 1]]) { const p: Pt[] = [[0.05, 3.05], [0.78, 3.05], ...[...o].reverse()], c = p.map(([z, y]): [number, number, number] => [x, y, z]); for (let i = 1; i + 1 < c.length; i++) { if (s > 0) g.tri(m, c[0], c[i + 1], c[i]); else g.tri(m, c[0], c[i], c[i + 1]); if (s > 0) g.tri(m, c[0], c[i], c[i + 1]); else g.tri(m, c[0], c[i + 1], c[i]); } } g.quad('#1b1b1e', [b, 3.06, 0.05], [a, 3.06, 0.05], [a, 3.06, 0.76], [b, 3.06, 0.76]); wide(g, 'sash#b09a2f', 'IMBISS', 5.6, 3.2, 0.36, 3.0, 0.791, 0.006); };
/** sign standing out from the wall, written on both faces */
const board = (g: Part, x: number, y0: number, y1: number, o0: number, o1: number, m: Mat, text: string, w: number): void => { const q = new Part(), e = (o1 - o0) / 2; for (const f of [0, Math.PI]) { const b = new Part(); b.box(m, -e, e, y0, y1, 0, 0.06, true); if (text) wide(b, 'sash#e2dfda', text, 0, y0 + (y1 - y0) * 0.36, (y1 - y0) * 0.36, w, 0.061, 0.003); q.add(b, 0, 0, 0, f); } g.add(q, x, 0, (o0 + o1) / 2, Math.PI / 2); g.limb(IRON, [x, y1 - 0.06, 0], [x, y1 - 0.06, o0 + 0.05], 0.022, 0.022, 5); g.limb(IRON, [x, y0 + 0.08, 0], [x, y0 + 0.08, o0 + 0.05], 0.022, 0.022, 5); };

const DF = unit(A, B), PATH: Pt[] = [go(A, DF, 0, -0.2), A, B, C];
const LEDGES: Array<[Mat, Pt[]]> = [
  [TRIM, [[-0.05, 4.34], [0.05, 4.35], [0.09, 4.42], [0.09, 4.48], [-0.05, 4.5]]],
  [TRIM, [[-0.05, 7.86], [0.06, 7.88], [0.1, 7.98], [0.28, 8.02], [0.3, 8.1], [0.38, 8.12], [0.4, 8.24], [-0.05, 8.27]]], [LEAD, [[-0.02, 8.24], [0.42, 8.24], [0.42, 8.26], [-0.02, 8.34]]],
  [TRIM, [[-0.02, 9.05], [0.04, 9.06], [0.05, 9.14], [-0.02, 9.16]]],
  [TRIM, [[-0.05, 19.36], [0.04, 19.37], [0.05, 19.44], [0.08, 19.46], [0.08, 19.52], [-0.05, 19.54]]],
  [TRIM, [[-0.05, 19.88], [0.06, 19.9], [0.09, 20.0], [0.18, 20.06], [0.34, 20.2], [0.42, 20.32], [0.5, 20.36], [0.52, 20.48], [0.57, 20.5], [0.58, 20.62], [-0.05, 20.66]]], [LEAD, [[-0.02, 20.62], [0.6, 20.62], [0.6, 20.645], [-0.02, 20.76]]],
  [TRIM, [[-0.05, 23.26], [0.05, 23.27], [0.07, 23.33], [0.05, 23.36], [-0.05, 23.37]]],
  [TRIM, [[-0.05, 23.86], [0.05, 23.88], [0.08, 23.96], [0.2, 24.06], [0.26, 24.18], [0.3, 24.22], [0.64, 24.24], [0.66, 24.4], [0.7, 24.42], [0.78, 24.54], [0.8, 24.6], [-0.05, 24.62]]], [LEAD, [[-0.02, 24.6], [0.84, 24.6], [0.86, 24.7], [0.82, 24.71], [-0.1, 24.86]]],
];
pieces.laurenzerberg1 = (p) => { const w = new Part(); side(w, A, B, [[0.2, 0.18, 0.16, 0.14, 0.14, 0.13, 0.13, 0.13, 0.12, 0.1, 0.06, 0.01, -0.05, -0.1], [0.22, 0.2, 0.17, 0.15, 0.14, 0.14, 0.14, 0.12, 0.1, 0.08, 0.06, 0.03, 0, -0.04]], fleisch); side(w, B, C, [HILL, [-0.15, -0.22, -0.29, -0.4, -0.51, -0.62, -0.77, -0.92, -1.08, -1.21, -1.34, -1.46, -1.58, -1.71, -1.84, -1.97, -2.07, -2.18, -2.34, -2.4, -2.46]], laurenz); for (const [m, prof] of LEDGES) ledge(w, PATH, prof, m); home(p, w, A, B); };
export const fronts: FrontPlan[] = [{ house: 'context-991', photos: ['commons:Schwindhof 33379 in A-1010 Wien.jpg', 'commons:Wien 01 Laurenzerberg a.jpg', 'commons:Fleischmarkt 15.jpg'], shop: -1, open: true, bare: [7, 8], top: 24.6, wall: WALL, trim: TRIM, sashes: 'sash#d9d6cf', lines: [{ edges: [7], at: [0.5] }, { edges: [8], at: [0.5] }], rows: [NONE], members: [place(0, 19.6, []).put('laurenzerberg1')] }];

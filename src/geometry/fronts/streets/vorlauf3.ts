import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { type Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { go, home, ledge, unit } from './marcaurel5';
import { cast, corinth } from './marcaurel5Parts';
import { side } from './seitenstettenhof';
import { band, cap, win } from './sterngasse11';
import { knob, volute } from './vorlaufhofParts';
import { cheek, leafage, wide } from './wollzeileOdd';

/** Vorlaufstraße 3: ten axes of cream plaster, the first and the last as bays with giant pilasters; gables, round hoods and masks over plain piers with the glass of a supermarket. See vorlauf3.photos.md. */
export const pieces: Pieces = {};
const WALL = '#c8c1ae', TRIM = '#cdc7b5', LOW = '#c4beb1', JOINT = '#8f897a', SHADE = '#b5ae9b', LEAD: Mat = 'metal#54534f', SASH: Mat = 'sash#d3d1c8', FRAME: Mat = 'metal#4b4d4c', SPAN: Mat = 'metal#8d908b', RED: Mat = 'sash#c1272d', GREEN: Mat = 'sash#1f7044', SNOW: Mat = 'sash#dcdcd8';
const A: Pt = [198.27, -700.63], B: Pt = [195.71, -728.78], D = unit(A, B), L = 28.27, X = Array.from({ length: 10 }, (_, i) => 1.95 + i * 2.708), MID = X.slice(1, 9), BAYS = [X[0], X[9]], E0 = 3.3, E1 = L - 3.3, OUT = 0.22, BAY = 0.38;
const W1 = { w: 1.22, lo: 9.15, hi: 11.7 }, W2 = { w: 1.2, lo: 13.55, hi: 16.05 }, W3 = { w: 1.18, lo: 18.0, hi: 20.25 }, W4 = { w: 1.08, lo: 22.4, hi: 24.15 };
type Size = typeof W1;
const hole = (x: number, s: Size): Win => ({ x, w: s.w, lo: s.lo, hi: s.hi });
const lines = (g: Part, a: number, b: number, ys: number[]): void => { if (b - a > 0.05) g.detail(0.03, () => { for (const y of ys) g.flat(JOINT, a, b, y - 0.011, y + 0.011, 0.004); }); };
/** surround of a window: flat strips on three sides */
const strips = (q: Part, s: Size, b = 0.13, d = 0.05): void => { const e = s.w / 2; for (const t of [-1, 1]) q.box(TRIM, t < 0 ? -e - b : e, t < 0 ? -e : e + b, s.lo, s.hi + b, 0, d); q.box(TRIM, -e, e, s.hi, s.hi + b, 0, d); };
const head = (q: Part, x: number, w: number, y: number, z: number): void => cast(q, (c) => corinth(c, 0, 0, w, 0.42, 0), x, y, z, 1, 1, 1, TRIM);

// ---------------------------------------------------------------- storeys
/** first floor: banded piers with toothed edges, wedges over the windows, a mask as keystone, sills on an apron */
const H1 = 0.335, first = (g: Part, x: number): void => stamp(g, 'v3 first', x, 0, 0, (q) => {
  const e = W1.w / 2; for (let k = 0; k < 8; k++) { const y = 9.12 + k * H1, w = k % 2 ? 0.2 : 0.32; for (const s of [-1, 1]) q.box(TRIM, s < 0 ? -e - w : e, s < 0 ? -e : e + w, y + 0.018, y + H1 - 0.018, 0, 0.09); }
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const a = 0.17 + k * 0.23, b = a + 0.215, o: Pt[] = [[a, 11.7], [b, 11.7], [b + 0.12 + k * 0.05, 12.2], [a + 0.07 + k * 0.05, 12.2]]; q.prism(TRIM, s > 0 ? o : o.map(([u, v]): Pt => [-u, v]).reverse(), 0, 0.09); }
  q.prism(TRIM, [[-0.15, 11.66], [0.15, 11.66], [0.21, 12.28], [-0.21, 12.28]], 0, 0.13); mask(q, TRIM, 0, 11.98, 0.13, 0.42); for (const s of [-1, 1]) volute(q, TRIM, s * 0.12, 12.32, 0.08, s, 0.05, 0.2, 7);
  q.box(TRIM, -0.86, 0.86, 9.0, 9.12, 0, 0.2, true); q.box(TRIM, -0.8, 0.8, 8.9, 9.0, 0, 0.13, true); for (const s of [-1, 1]) q.box(TRIM, s * 0.66 - 0.09, s * 0.66 + 0.09, 8.55, 8.9, 0, 0.1); q.box(SHADE, -0.5, 0.5, 8.55, 8.82, 0, 0.03, true);
});
const piers = (g: Part, a: number, b: number): void => { if (b - a < 0.05) return; for (let k = 0; k < 8; k++) { const y = 9.12 + k * H1; g.box(WALL, a, b, y + 0.018, y + H1 - 0.018, 0, 0.05); } g.flat(SHADE, a, b, 9.12, 11.82, 0.003); };
/** second floor: pilasters with leaf capitals beside the window, gable, a scrolled piece in it, parapet on scrolls under the sill */
const second = (g: Part, x: number): void => stamp(g, 'v3 second', x, 0, 0, (q) => {
  strips(q, W2, 0.1); for (const s of [-1, 1]) { const u = s * 0.84; q.box(TRIM, u - 0.15, u + 0.15, 13.5, 13.72, 0, 0.17, true); q.box(TRIM, u - 0.115, u + 0.115, 13.72, 15.95, 0, 0.12); q.box(SHADE, u - 0.05, u + 0.05, 13.9, 15.8, 0.12, 0.123); head(q, u, 0.27, 15.93, 0.08); volute(q, TRIM, s * 0.82, 13.2, 0.13, s, 0.02, 0.24, 8); q.box(TRIM, u - 0.12, u + 0.12, 12.94, 13.08, 0, 0.2, true); }
  q.box(SHADE, -0.62, 0.62, 13.0, 13.36, 0, 0.04, true); for (let k = 0; k < 5; k++) q.curve(() => q.lathe(TRIM, [[0.05, 13.02], [0.075, 13.12], [0.035, 13.28], [0.055, 13.36]], (k - 2) * 0.24, 0.07, 5, -1.77, 1.77)); q.box(TRIM, -1.02, 1.02, 13.38, 13.5, 0, 0.24, true);
  cap(q, -1.02, 1.02, [[0, 16.36], [0.17, 16.36], [0.17, 16.46], [0.2, 16.48], [0.2, 16.64], [0.3, 16.72], [0.4, 16.74], [0.4, 16.82], [0, 16.84]], TRIM); const t: Pt[] = [[-1.06, 0], [0, 0.62], [1.06, 0]]; q.prism(WALL, [[-1.0, 16.82], [1.0, 16.82], [0, 17.4]], 0, 0.2); band(q, TRIM, t, 16.93, 0.12, 0.42); band(q, LEAD, t.map(([a, b]): Pt => [a * 1.02, b]), 16.955, 0.022, 0.45);
  mask(q, TRIM, 0, 17.02, 0.2, 0.34); for (const s of [-1, 1]) volute(q, TRIM, s * 0.33, 16.93, 0.08, s, 0.18, 0.26, 6); knob(q, TRIM, [0, 16.56, 0.2], [0.16, 0.1, 0.05], 6); for (const s of [-1, 1]) leafage(q, TRIM, s * 0.4, 16.5, 0.16, 4, 0.2, s > 0 ? -0.5 : Math.PI - 0.9, s > 0 ? 0.9 : Math.PI + 0.5);
});
/** third floor: the same with a round hood and hanging leaves beside the capitals */
const third = (g: Part, x: number): void => stamp(g, 'v3 third', x, 0, 0, (q) => {
  strips(q, W3, 0.1); q.box(TRIM, -1.0, 1.0, 17.84, 17.97, 0, 0.19, true); for (const s of [-1, 1]) { const u = s * 0.82; q.box(TRIM, u - 0.14, u + 0.14, 17.97, 18.14, 0, 0.14, true); q.box(TRIM, u - 0.1, u + 0.1, 18.14, 20.1, 0, 0.1); head(q, u, 0.25, 20.08, 0.06); leafage(q, TRIM, u, 19.98, 0.2, 4, 0.1, -2.4, -0.7); q.box(TRIM, u - 0.12, u + 0.12, 17.62, 17.84, 0, 0.14, true); }
  cap(q, -0.98, 0.98, [[0, 20.5], [0.14, 20.5], [0.15, 20.62], [0.19, 20.64], [0.2, 20.76], [0.32, 20.84], [0.38, 20.86], [0.38, 20.93], [0, 20.95]], TRIM);
  const n = 10, r = 1.35, c = 20.93 + 0.5 - r, t0 = Math.asin(1.04 / r), arc = Array.from({ length: n + 1 }, (_, i): Pt => { const a = -t0 + (2 * t0 * i) / n; return [Math.sin(a) * r, Math.cos(a) * r]; }); q.prism(WALL, [[-1.0, 20.93], [1.0, 20.93], ...arc.slice(1, n).reverse().map(([a, b]): Pt => [a * 0.97, c + b - 0.04])], 0, 0.18); band(q, TRIM, arc, c + 0.06, 0.13, 0.4); band(q, LEAD, arc.map(([a, b]): Pt => [a * 1.015, b]), c + 0.085, 0.022, 0.43);
  mask(q, TRIM, 0, 21.13, 0.18, 0.34); for (const s of [-1, 1]) { knob(q, TRIM, [s * 0.34, 21.05, 0.19], [0.12, 0.07, 0.05], 6); knob(q, TRIM, [s * 0.56, 21.0, 0.19], [0.08, 0.05, 0.04], 5); }
});
/** top floor: frame with ears and a small ledge */
const fourth = (g: Part, x: number): void => stamp(g, 'v3 fourth', x, 0, 0, (q) => {
  strips(q, W4, 0.14, 0.06); for (const s of [-1, 1]) { q.box(TRIM, s * 0.73 - 0.06, s * 0.73 + 0.06, 23.75, 24.29, 0, 0.06); knob(q, TRIM, [s * 0.72, 23.68, 0.04], [0.05, 0.09, 0.04], 5); } cap(q, -0.84, 0.84, [[0, 24.29], [0.08, 24.31], [0.17, 24.38], [0.18, 24.44], [0, 24.46]], TRIM); q.box(TRIM, -0.7, 0.7, 22.27, 22.38, 0, 0.13, true); knob(q, TRIM, [0, 24.62, 0.02], [0.13, 0.16, 0.08], 6); for (const s of [-1, 1]) { volute(q, TRIM, s * 0.24, 24.58, 0.1, s, 0, 0.07, 7); leafage(q, TRIM, s * 0.32, 24.56, 0.26, 4, 0.02, s > 0 ? -0.2 : Math.PI - 0.7, s > 0 ? 0.7 : Math.PI + 0.2); }
});
/** hanging piece between two windows of the top floor, with the bracket under the cornice */
const hangs = (g: Part, x: number): void => stamp(g, 'v3 hang', x, 0, 0, (q) => { q.box(TRIM, -0.17, 0.17, 24.7, 25.2, 0, 0.12); volute(q, TRIM, -0.09, 25.05, 0.1, -1, 0.1, 0.2, 7); volute(q, TRIM, 0.09, 25.05, 0.1, 1, 0.1, 0.2, 7); mask(q, TRIM, 0, 24.86, 0.12, 0.26); for (let k = 0; k < 4; k++) knob(q, TRIM, [(k % 2 ? 0.02 : -0.02), 24.6 - k * 0.15, 0.03], [0.11 - k * 0.018, 0.1, 0.06], 6); });

/** bay at either end: banded pilasters below, giant pilasters over two storeys, carved hoods, a gable on the ledge */
const bay = (g: Part): void => {
  const c = 1.95, P = [0.42, 2.98]; const sizes: Size[] = [W1, W2, W3, { ...W4, lo: 22.98, hi: 24.3 }]; g.wall(WALL, 0, E0, 8.3, 28.0, sizes.map((s) => hole(c, s)), 0, 0.36);
  first(g, c); piers(g, 0, 0.12); piers(g, 0.74, c - 0.94); for (const x of P) { for (let k = 0; k < 9; k++) { const y = 8.9 + k * H1; g.box(k % 2 ? TRIM : WALL, x - 0.29, x + 0.29, y + 0.03, y + H1 - 0.03, 0, k % 2 ? 0.2 : 0.14); } g.box(TRIM, x - 0.32, x + 0.32, 8.4, 8.9, 0, 0.22, true); g.box(TRIM, x - 0.33, x + 0.33, 11.93, 12.1, 0, 0.23, true); for (const s of [-1, 1]) volute(g, TRIM, x + s * 0.15, 12.27, 0.12, s, 0.05, 0.22, 7);
    g.box(TRIM, x - 0.34, x + 0.34, 12.95, 13.5, 0, 0.24, true); g.box(TRIM, x - 0.3, x + 0.3, 13.5, 13.68, 0, 0.21, true); g.box(TRIM, x - 0.25, x + 0.25, 13.68, 20.72, 0, 0.15); g.detail(0.06, () => { for (const u of [-0.15, -0.05, 0.05, 0.15]) g.flat(SHADE, x + u - 0.022, x + u + 0.022, 13.95, 20.5, 0.153); }); cast(g, (q) => corinth(q, 0, 0, 0.56, 0.62, 0), x, 20.7, 0.1, 1, 1, 1, TRIM); g.box(TRIM, x - 0.32, x + 0.32, 21.32, 21.75, 0, 0.24, true); g.box(TRIM, x - 0.24, x + 0.24, 22.3, 25.2, 0, 0.12); g.box(TRIM, x - 0.29, x + 0.29, 22.18, 22.4, 0, 0.18, true); g.box(SHADE, x - 0.13, x + 0.13, 22.7, 24.8, 0.12, 0.124); g.box(TRIM, x - 0.28, x + 0.28, 24.98, 25.14, 0, 0.16, true); }
  // window of the second floor under a carved piece with a mask between two scrolls
  { const q = new Part(); strips(q, W2, 0.14, 0.07); q.box(TRIM, -0.95, 0.95, 13.36, 13.5, 0, 0.26, true); q.box(SHADE, -0.7, 0.7, 12.98, 13.34, 0, 0.05, true); for (const s of [-1, 1]) { volute(q, TRIM, s * 0.8, 13.18, 0.14, s, 0.02, 0.24, 8); q.box(TRIM, s * 0.8 - 0.08, s * 0.8 + 0.08, 14.9, 16.2, 0, 0.12); for (let k = 0; k < 5; k++) knob(q, TRIM, [s * 0.8, 15.95 - k * 0.2, 0.13], [0.09 - k * 0.008, 0.1, 0.06], 6); }
    cap(q, -0.95, 0.95, [[0, 16.2], [0.1, 16.22], [0.14, 16.32], [0.28, 16.38], [0.3, 16.46], [0, 16.48]], TRIM); mask(q, TRIM, 0, 16.86, 0.12, 0.5); for (const s of [-1, 1]) { volute(q, TRIM, s * 0.42, 16.74, 0.2, s, 0.02, 0.16, 9); leafage(q, TRIM, s * 0.5, 16.62, 0.42, 5, 0.04, s > 0 ? 0 : Math.PI - 1.2, s > 0 ? 1.2 : Math.PI); knob(q, TRIM, [s * 0.24, 17.24, 0.06], [0.14, 0.08, 0.07], 6); } cap(q, -0.5, 0.5, [[0, 17.36], [0.12, 17.38], [0.2, 17.45], [0.2, 17.5], [0, 17.54]], TRIM); g.add(q, c, 0, 0); }
  { const q = new Part(); strips(q, W3, 0.14, 0.07); q.box(TRIM, -0.86, 0.86, 17.84, 17.97, 0, 0.2, true); for (const s of [-1, 1]) { q.box(TRIM, s * 0.66 - 0.07, s * 0.66 + 0.07, 17.6, 17.84, 0, 0.14, true); leafage(q, TRIM, s * 0.55, 20.62, 0.36, 5, 0.05, s > 0 ? -0.5 : Math.PI - 0.9, s > 0 ? 0.9 : Math.PI + 0.5); volute(q, TRIM, s * 0.3, 20.72, 0.15, s, 0.02, 0.13, 8); } mask(q, TRIM, 0, 20.78, 0.1, 0.46); cap(q, -0.78, 0.78, [[0, 21.1], [0.1, 21.12], [0.22, 21.2], [0.22, 21.27], [0, 21.3]], TRIM); g.add(q, c, 0, 0); }
  // gable over the ledge, small window over it
  { const q = new Part(), t: Pt[] = [[-1.0, 0], [0, 0.55], [1.0, 0]]; q.prism(WALL, [[-0.95, 22.15], [0.95, 22.15], [0.95, 22.22], [0, 22.72], [-0.95, 22.22]], 0, 0.2); band(q, TRIM, t, 22.3, 0.11, 0.36); band(q, LEAD, t, 22.325, 0.022, 0.39); mask(q, TRIM, 0, 22.34, 0.2, 0.26); const e = W4.w / 2; for (const s of [-1, 1]) q.box(TRIM, s < 0 ? -e - 0.13 : e, s < 0 ? -e : e + 0.13, 22.98, 24.42, 0, 0.06); q.box(TRIM, -e, e, 24.3, 24.42, 0, 0.06); cap(q, -0.75, 0.75, [[0, 24.42], [0.08, 24.44], [0.16, 24.5], [0.16, 24.55], [0, 24.57]], TRIM); g.add(q, c, 0, 0); }
};
const sashes = (g: Part, x: number, i: number): void => { win(g, x, W1.w, W1, 0.68, SASH, i * 5 + 1); win(g, x, W2.w, W2, 0.7, SASH, i * 5 + 2); win(g, x, W3.w, W3, 0.7, SASH, i * 5 + 3); win(g, x, W4.w, i % 9 ? W4 : { lo: 22.98, hi: 24.3 }, 0.66, SASH, i * 5 + 4); };

// ---------------------------------------------------------------- ground floor
const GX = [1.5, 3.5, 5.5, 7.5].map((k) => 1.95 + k * 2.708), GW = 3.1, NARROW = [1.95, X[9]], NW = 1.75, TOP = 6.85;
/** the sign of the supermarket: fir tree in a ring */
const fir = (q: Part, r: number, z: number): void => { q.arc(GREEN, 0, 0, 0, r, 0, z, 0, Math.PI * 2, 24); q.arc(SNOW, 0, 0, 0, r * 0.82, z, z + 0.004, 0, Math.PI * 2, 24); for (const [y, w, h] of [[-0.42, 0.52, 0.5], [-0.12, 0.42, 0.45], [0.16, 0.3, 0.42]]) q.prism(GREEN, [[-w * r, y * r], [w * r, y * r], [0, (y + h) * r]], z, z + 0.008); q.flat(GREEN, -0.08 * r, 0.08 * r, -0.62 * r, -0.4 * r, z + 0.007); };
const ground = (g: Part): void => {
  const open = [...NARROW.map((x) => ({ x, w: NW })), ...GX.map((x) => ({ x, w: GW }))].sort((a, b) => a.x - b.x); g.wall(LOW, 0, L, -2.4, 7.7, open.map((o): Win => ({ ...o, lo: -2.4, hi: TOP })), 0, 0.42);
  const cut = [0, ...open.flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2]), L], z = -0.36; for (let i = 0; i < cut.length; i += 2) lines(g, cut[i], cut[i + 1], Array.from({ length: 11 }, (_, k) => 6.32 - k * 0.62));
  open.forEach((o, i) => { const e = o.w / 2, a = o.x - e, b = o.x + e, n = o.w > 2 ? 2 : 1, enter = i === 1; for (let k = 0; k < n; k++) g.pane({ x: a + ((k + 0.5) * o.w) / n, w: o.w / n, lo: 5.42, hi: TOP }, z, FRAME, 1, 1, 0.06, '#454f52'); g.box(SPAN, a, b, 3.45, 5.42, z - 0.05, z + 0.02); g.box(FRAME, a, b, 5.38, 5.44, z, z + 0.06, true);
    if (enter) { g.shop('food', a, b, -0.45, 3.4, -1.1, { frame: '#5d6163', unit: [a, b], door: true, seed: 5 }); for (const s of [-1, 1]) { const u = s < 0 ? a : b - 0.16; g.box(RED, u, u + 0.16, -2.4, 3.3, -0.02, 0.06); g.box('#4a4b49', u, u + 0.16, -2.4, 3.3, -1.1, -0.02); } g.box(RED, a, b, 3.2, 3.42, -0.02, 0.06, true); g.box('#4a4b49', a, b, 3.2, 3.42, -1.1, -0.02, true); g.quad('#5a5853', [a, -0.45, 0.02], [b, -0.45, 0.02], [b, -0.45, -1.1], [a, -0.45, -1.1]); g.box('#6f6c66', a, b, -2.4, -0.45, -0.3, 0.03); }
    else { g.shop(i ? 'food' : 'home', a, b, -0.3, 3.45, z, { frame: '#4b4d4c', unit: [a, b], seed: 6 + i }); g.box('#77736c', a, b, -2.4, -0.3, z, 0.02, true); } });
  // canopy that leaves the wall in a wedge, with the lit sign along its edge; two more signs stand across the pavement
  const y = 3.42, u0: Pt = [3.75, 0.08], u1: Pt = [8.65, 1.5], back: Pt[] = [u0, u1, [8.95, 1.36], [8.95, 0], [3.75, 0]], cl = Math.hypot(u1[0] - u0[0], u1[1] - u0[1]); g.volume(back, y, y + 0.16, 'metal#7c807e', 'metal#8d918e'); g.volume(back, y - 0.03, y, 'metal#5c5f5d', 'metal#5c5f5d', [], 'metal#5c5f5d'); for (const x of [5.6, 8.3]) g.limb('metal#8b8f8d', [x, 5.0, 0.02], [x, y + 0.16, (x - 3.75) * 0.27], 0.015, 0.015, 5);
  { const q = new Part(), m = 3.95, r = 0.4, c = y + 0.62; q.box(SNOW, 0.42, m, c - 0.31, c + 0.31, -0.16, 0, true); q.box(FRAME, 0.4, m, c - 0.33, c - 0.31, -0.17, 0.01, true); q.arc(SNOW, m + 0.05, c + 0.04, 0, r + 0.06, -0.16, 0.012, 0, Math.PI * 2, 24); wide(q, RED, 'SPAR', 2.0, c - 0.22, 0.46, 2.9, 0, 0.03); { const f = new Part(); fir(f, r, 0.012); q.add(f, m + 0.05, c + 0.04, 0.012); } g.add(q, u0[0], 0, u0[1], -Math.asin((u1[1] - u0[1]) / cl)); }
  for (const [x, ring] of [[10.7, 0], [15.0, 1]]) { const s = new Part(); for (const f of [0, 1]) { const q = new Part(); q.box(SNOW, -0.52, 0.52, 3.24, 3.46, 0, 0.04, true); wide(q, RED, 'SPAR', 0, 3.275, 0.15, 0.82, 0.04, 0.004); if (ring) { const t = new Part(); fir(t, 0.43, 0.05); q.add(t, 0, 3.93, 0); } s.add(q, 0, 0, 0, f * Math.PI); } g.add(s, x, 0, 0.8, Math.PI / 2); for (const v of ring ? [3.35, 3.93] : [3.35]) g.limb(FRAME, [x, v, 0], [x, v, 0.4], 0.02, 0.02, 5); }
  for (const x of [3.98, 8.12]) { g.box(FRAME, x - 0.36, x + 0.36, 0.95, 2.05, 0, 0.05); g.flat('#2f3a44', x - 0.31, x + 0.31, 1.0, 2.0, 0.053); }
  // caps of the piers beside the bays
  for (const [a, b] of [[0, 0.98], [2.86, 3.95], [L - 3.95, L - 2.86], [L - 0.98, L]]) cap(g, a + 0.02, b - 0.02, [[0, 7.12], [0.08, 7.14], [0.12, 7.22], [0.24, 7.26], [0.24, 7.34], [0, 7.36]], TRIM); g.box('metal#7a7d7b', 3.72, 3.95, 6.28, 6.5, 0, 0.2, true); for (const x of [E0 - 0.2, E1 + 0.2]) { const o = x < 9 ? x + 0.3 : x - 0.3; g.limb('metal#8b8d88', [x, -0.9, 0.08], [x, 7.6, 0.08], 0.05, 0.05, 6); g.limb('metal#8b8d88', [o, 8.4, OUT + 0.07], [o, 25.3, OUT + 0.07], 0.045, 0.045, 6); }
};
const upper = (g: Part): void => {
  const m = new Part(); m.wall(WALL, E0, E1, 8.3, 28.0, MID.flatMap((x) => [W1, W2, W3, W4].map((s) => hole(x, s))), 0, 0.36);
  MID.forEach((x, i) => { first(m, x); second(m, x); third(m, x); fourth(m, x); sashes(m, x, i + 1); const n = MID[i + 1], a = x + 0.95, b = n ? n - 0.95 : E1; piers(m, x + 0.93, n ? n - 0.93 : E1); if (!i) piers(m, E0, x - 0.93); lines(m, x + 1.0, n ? n - 1.0 : E1, [13.8, 14.2, 14.6, 15.0, 15.4, 15.8]); lines(m, a, b, [18.3, 18.7, 19.1, 19.5, 19.9]); lines(m, x + 0.85, n ? n - 0.85 : E1, [22.7, 23.1, 23.5]); if (n) hangs(m, (x + n) / 2); });
  g.add(m, 0, 0, OUT); for (const k of [0, 1]) { const q = new Part(); bay(q); sashes(q, 1.95, k * 9); g.add(q, k ? E1 : 0, 0, BAY); }
  for (const [x, s] of [[E0, 1], [E1, -1]]) if (s > 0) g.quad(WALL, [x, 8.3, BAY], [x, 8.3, OUT], [x, 28, OUT], [x, 28, BAY]); else g.quad(WALL, [x, 8.3, OUT], [x, 8.3, BAY], [x, 28, BAY], [x, 28, OUT]);
  g.quad(WALL, [0, 8.3, -0.3], [0, 8.3, BAY], [0, 28, BAY], [0, 28, -0.3]); g.quad(WALL, [L, 8.3, BAY], [L, 8.3, -0.3], [L, 28, -0.3], [L, 28, BAY]);
  // blocks under the cornice with roses between them
  const n = 42; for (let k = 0; k < n; k++) { const x = ((k + 0.5) * L) / n, z = x < E0 || x > E1 ? BAY : OUT; stamp(g, 'v3 block', x, 0, z, (q) => { cheek(q, TRIM, [[0, 25.62], [0.12, 25.63], [0.2, 25.74], [0.5, 25.86], [0.62, 25.92], [0.66, 26.08], [0, 26.08]], 0, 0.2); q.box(TRIM, -0.13, 0.13, 26.02, 26.1, 0, 0.7, true); }); stamp(g, 'v3 rose', x + L / n / 2, 0, z, (q) => knob(q, TRIM, [0, 25.86, 0.02], [0.1, 0.1, 0.06], 6)); }
};
/** roof of the map with four box dormers of sheet metal, each over one of the wide openings */
const roof = (g: Part): void => {
  const R: Mat = 'metal#6e706d', BOX: Mat = 'metal#8f9392', lo = 28.1, hi = 31.7, f = 5.54, k = 10.4, slope = (hi - lo) / f; g.quad(R, [0, lo, 0], [L, lo, 0], [L, hi, -f], [0, hi, -f]); g.quad('#85827b', [0, hi, -f], [L, hi, -f], [L, hi, -k], [0, hi, -k]); g.quad(R, [L, 31.4, -10.5], [0, 29.2, -13.05], [0, hi, -k], [L, hi, -k]);
  for (const [x, t] of [[0, 1], [L, 0]]) { const o: Pt[] = [[0, lo - 1], [0, lo], [-f, hi], [-k, hi], [-k - (t ? 2.6 : 0.1), t ? 29.2 : 31.4], [-k - (t ? 2.6 : 0.1), lo - 1]]; for (let i = 1; i + 1 < o.length; i++) for (const v of [[0, i, i + 1], [0, i + 1, i]]) g.tri('#aaa496', [x, o[v[0]][1], o[v[0]][0]], [x, o[v[1]][1], o[v[1]][0]], [x, o[v[2]][1], o[v[2]][0]]); }
  GX.forEach((x, i) => { const e = 1.3, z = -0.42, top = 30.35, b = (top + 0.1 - lo) / slope, q = new Part(); q.wall(BOX, -e, e, lo, top, [{ x: 0, w: 2.2, lo: 28.62, hi: 30.12 }], 0, 0.1); for (const n of [0, 1, 2]) q.pane({ x: (n - 1) * 0.733, w: 0.733, lo: 28.62, hi: 30.12 }, -0.08, SASH, 1, 1, 0.07, (n + i) % 3 ? '#44515a' : '#8b9196'); q.box(BOX, -e - 0.08, e + 0.08, top, top + 0.1, -b - z, 0.12, true); q.box(LEAD, -e - 0.09, e + 0.09, top + 0.1, top + 0.12, -b - z, 0.13, true); g.add(q, x, 0, z); for (const s of [-1, 1]) { const u = x + s * e, v: Array<[number, number, number]> = [[u, lo + slope * 0.42, z], [u, top, z], [u, top, -(top - lo) / slope]]; if (s > 0) g.tri(BOX, v[0], v[2], v[1]); else g.tri(BOX, v[0], v[1], v[2]); } });
  for (const [x, z, w, h] of [[4.4, -8.2, 1.5, 33.1], [14.4, -9.3, 2.6, 33.4], [24.0, -9.6, 1.9, 33.3]]) { g.box('#a39a8b', x - w / 2, x + w / 2, hi - 0.1, h, z - 0.3, z + 0.3); g.box('#8b8880', x - w / 2 - 0.06, x + w / 2 + 0.06, h, h + 0.1, z - 0.36, z + 0.36, true); for (let c = 0.3; c < w; c += 0.42) g.curve(() => g.lathe('#8a6353', [[0.09, h + 0.1], [0.08, h + 0.45]], x - w / 2 + c, z, 7)); }
};
const path = (o: number): Pt[] => [go(A, D, 0, BAY + o), go(A, D, E0, BAY + o), go(A, D, E0, OUT + o), go(A, D, E1, OUT + o), go(A, D, E1, BAY + o), go(A, D, L, BAY + o)];
const LEDGES: Array<[Mat, Pt[]]> = [
  [TRIM, [[-0.4, 7.52], [-0.12, 7.54], [-0.1, 7.66], [0.02, 7.74], [0.06, 7.9], [0.26, 7.98], [0.28, 8.14], [0.34, 8.2], [0.34, 8.3], [-0.4, 8.32]]], [LEAD, [[-0.02, 8.3], [0.36, 8.3], [0.36, 8.33], [-0.02, 8.42]]],
  [TRIM, [[-0.05, 12.42], [0.04, 12.43], [0.07, 12.52], [0.1, 12.55], [0.12, 12.64], [0.32, 12.7], [0.34, 12.82], [0.4, 12.86], [0.4, 12.93], [-0.05, 12.94]]], [LEAD, [[-0.02, 12.92], [0.42, 12.92], [0.42, 12.95], [-0.02, 13.0]]],
  [TRIM, [[-0.05, 17.52], [0.05, 17.53], [0.09, 17.6], [0.1, 17.66], [-0.05, 17.68]]],
  [TRIM, [[-0.05, 21.62], [0.05, 21.63], [0.08, 21.74], [0.12, 21.78], [0.14, 21.88], [0.34, 21.95], [0.36, 22.05], [0.4, 22.08], [0.4, 22.14], [-0.05, 22.15]]], [LEAD, [[-0.02, 22.13], [0.42, 22.13], [0.42, 22.16], [-0.02, 22.22]]],
  [TRIM, [[-0.05, 25.2], [0.06, 25.21], [0.1, 25.3], [0.06, 25.34], [0.06, 25.5], [0.14, 25.56], [0.14, 25.63], [-0.05, 25.64]]], [TRIM, [[-0.05, 26.08], [0.74, 26.08], [0.74, 26.34], [0.78, 26.36], [0.84, 26.5], [0.96, 26.66], [0.98, 26.82], [-0.05, 26.84]]], [LEAD, [[-0.05, 26.82], [1.0, 26.82], [1.0, 26.9], [0.3, 27.4], [-0.4, 28.14], [-0.4, 26.82]]],
];
pieces.vorlauf3 = (p) => {
  const W = new Part(); side(W, A, B, [[0.37, 0.24, 0.11, -0.02, -0.15, -0.29, -0.43, -0.57, -0.72, -0.86, -0.92], [0.33, 0.19, 0.06, -0.06, -0.19, -0.33, -0.47, -0.61, -0.75, -0.89, -0.96]], (g) => { ground(g); upper(g); }); for (const [m, prof] of LEDGES) ledge(W, path(0), prof, m); W.on(A, B, roof); home(p, W, A, B);
};
export const fronts: FrontPlan[] = [{ house: 'context-2743', photos: ['commons:Wien 01 Vorlaufstraße 01 a.jpg', 'commons:Wien 01 Vorlaufstraße a.jpg'], shop: -1, open: true, bare: [1], top: 27.95, clear: 1.4, wall: WALL, trim: TRIM, sashes: SASH, lines: [{ edges: [1], at: [0.5] }], rows: [NONE], members: [place(0, L, []).put('vorlauf3')] }];

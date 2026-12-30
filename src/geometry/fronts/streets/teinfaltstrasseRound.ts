import type { Pt2 } from '../../../types';
import { bend } from '../../heroes/eastKit';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel } from '../../heroes/palaceKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { blocks } from '../../landmarks/palais-ephrussi/kit';
import type { Pieces } from '../plan';
import { GLASS, each, from, ground, letters, type Hole } from './herrengassePieces';
import { both, gabled, leafCap, number, shelf } from './suedwestKit';

/** Teinfaltstraße 11 = Löwelstraße 18, seat of the Social Democrats: orders of pilasters round every window, a round corner under a dome. */

export const T11 = {
  wall: '#cdc6b7', low: '#c2beb4', rough: '#b8b0a0', trim: '#d0cabc', foot: '#b1ada3', sash: 'sash#2c2826', left: 28.1, right: 14.8,
  leftX: [1.75, 5.35, 8.2, 11.05, 13.9, 16.75, 19.6, 22.45, 26.05], rightX: [1.7, 5.5, 7.45, 9.4, 13.2], w: 1.12, lo: [7.85, 12.25, 16.85, 20.85], hi: [10.25, 14.6, 18.9, 22.45],
} as const;
const m: Mat = T11.trim, H = T11.w / 2, RED: Mat = 'metal#a03a34', PALE: Mat = 'metal#d6d5cf', [L1, L2, L3, L4] = T11.lo, [U1, U2, U3, U4] = T11.hi;
/** round gable on its ledge */
export const bow = (t: Part, half: number, y: number, rise: number, d: number): void => {
  shelf(t, m, half, y, d); const h = half - 0.02, R = (h * h + rise * rise) / (2 * rise), c = y + rise - R, a = Math.asin(h / R), n = 10; t.arc(m, 0, c, R - 0.02, R + 0.14, 0, d + 0.03, Math.PI / 2 - a, Math.PI / 2 + a, n);
  t.prism(m, Array.from({ length: n + 1 }, (_, i): Pt2 => { const b = Math.PI / 2 - a + (2 * a * i) / n; return [Math.cos(b) * R, c + Math.sin(b) * R]; }), 0, 0.07); t.arc(m, 0, c, R - 0.2, R - 0.12, 0.07, 0.12, Math.PI / 2 - a * 0.8, Math.PI / 2 + a * 0.8, n);
};
const rolls = (t: Part, x: number, y: number, w: number, d: number): void => { t.box(m, x - w * 0.62, x + w * 0.62, y + 0.17, y + 0.26, 0, d + 0.07); t.box(m, x - w / 2, x + w / 2, y, y + 0.17, 0, d + 0.03); t.detail(0.09, () => { for (const s of both) t.arc(m, x + s * w * 0.52, y + 0.09, 0.02, 0.09, d - 0.02, d + 0.09, 0, Math.PI * 2, 9); }); };
/** post with foot, ionic or leaf capital; `round`: a column */
export const post = (t: Part, x: number, y0: number, y1: number, leafy: boolean, round = false, w = 0.27): void => {
  const d = 0.11; t.box(m, x - w / 2 - 0.05, x + w / 2 + 0.05, y0, y0 + 0.16, 0, d + 0.06);
  if (round) t.lathe(m, [[0.16, y0 + 0.14], [0.17, y0 + 0.22], [0.14, y0 + 0.28], [0.14, y0 + 0.9], [0.12, y1 - 0.26]], x, 0.12, 10); else { t.box(m, x - w / 2, x + w / 2, y0, y1 - 0.26, 0, d); if (leafy) t.detail(0.05, () => { for (const k of [-0.32, 0, 0.32]) t.box(m, x + k * w - 0.018, x + k * w + 0.018, y0 + 0.24, y1 - 0.36, d, d + 0.015); }); }
  if (leafy) leafCap(t, m, x, y1 - 0.3, y1, w, d); else rolls(t, x, y1 - 0.26, w, round ? 0.24 : d);
};
export const teeth = (t: Part, a: number, b: number, y: number, d: number, step = 0.17): void => t.detail(0.07, () => { const n = Math.round((b - a) / step); for (let i = 0; i < n; i++) t.box(m, a + (i + 0.22) * ((b - a) / n), a + (i + 0.78) * ((b - a) / n), y, y + 0.09, 0, d); });
/** windows at X under one entablature on posts; the middle one has the gable */
export const unit = (X: readonly number[], storey: 2 | 3) => (t: Part): void => {
  const leafy = storey === 3, [lo, hi, hood] = leafy ? [L3, U3, 19.66] : [L2, U2, 15.46], E = Math.max(...X.map(Math.abs)) + H, y1 = hi + 0.34, P = E + 0.3, mids = X.slice(1).map((x, i) => (x + X[i]) / 2);
  for (const x of X) panel(t, m, x - H - 0.13, x + H + 0.13, lo, hi, 0, 0.13, 0.05); for (const x of [-P, ...mids, P]) post(t, x, lo, y1, leafy, !leafy && mids.includes(x));
  t.box(m, -P - 0.16, P + 0.16, y1, hood - 0.26, 0, 0.13); teeth(t, -P - 0.18, P + 0.18, hood - 0.33, 0.2); const g = H + 0.62; if (X.length > 1) { shelf(t, m, P + 0.34, hood, 0.28); t.box(m, -g + 0.05, g - 0.05, y1, hood - 0.26, 0, 0.18); }
  if (leafy) gabled(t, m, X.length > 1 ? g : P + 0.3, hood, 0.62, 0.36); else bow(t, X.length > 1 ? g : P + 0.3, hood, 0.74, 0.38);
  if (leafy) { // consoles under the sill
    t.detail(0.09, () => { for (const x of [-P, ...mids, P]) { t.box(m, x - 0.13, x + 0.13, lo - 0.5, lo - 0.3, 0, 0.13); leaf(t, m, [x, lo - 0.34], [x, lo - 0.66], 0.2, 0.02, 0.09, 0, true); } });
  } else { // pedestals and balusters between them
    for (const x of [-P, ...mids, P]) { t.box(m, x - 0.21, x + 0.21, 11.55, lo - 0.1, 0, 0.17); } t.box(m, -P - 0.25, P + 0.25, lo - 0.12, lo, 0, 0.23); t.box(m, -P, P, 11.55, 11.63, 0, 0.15);
    t.detail(0.07, () => { for (const x of X) for (let i = 0; i < 5; i++) t.lathe(m, [[0.05, 11.63], [0.075, 11.74], [0.04, 11.92], [0.06, lo - 0.12]], x - H + ((i + 0.5) * 2 * H) / 5, 0.08, 6); });
  }
};
/** first floor: posts of blocks beside the opening */
export const banded = (h: number) => (t: Part): void => { for (const s of both) { const x = s * (h + 0.2); t.box(T11.wall, x - 0.13, x + 0.13, L1, 10.42, 0, 0.09); for (let k = 0; k < 6; k++) t.box(m, x - 0.17, x + 0.17, L1 + 0.05 + k * 0.4, L1 + 0.33 + k * 0.4, 0, 0.13); t.box(m, x - 0.19, x + 0.19, 10.3, 10.46, 0, 0.16); } t.box(m, -h - 0.07, h + 0.07, U1, 10.42, 0, 0.07); };
export const plain = (X: readonly number[]) => (t: Part): void => { const E = Math.max(...X.map(Math.abs)) + H; for (const x of X) panel(t, m, x - H - 0.17, x + H + 0.17, L4, U4, 0, 0.17, 0.06); t.box(m, -E - 0.2, E + 0.2, U4 + 0.17, 22.76, 0, 0.05); shelf(t, m, E + 0.36, 22.96, 0.28, 0.22); };
const flowers = (t: Part, x: number, y: number): void => t.detail(0.09, () => { for (let k = 0; k < 9; k++) { const v = Math.sin(k * 2.9 + x); t.ball(k % 4 === 1 ? '#a04a50' : k % 2 ? '#4a5a33' : '#5c6b40', [x - 0.38 + k * 0.095, y + 0.05 + 0.08 * v, 0.24 + 0.05 * Math.cos(k * 1.7)], k % 4 === 1 ? 0.055 : [0.11, 0.09, 0.09], 5); } });
/** cooler that sits in the upper light of a window */
const cooler = (t: Part, x: number, y: number, dark: boolean): void => { const c: Mat = dark ? 'metal#3a3936' : 'metal#c3c2bc'; t.box(c, x - 0.3, x + 0.3, y, y + 0.42, -0.2, 0.26); t.detail(0.03, () => { for (let k = 0; k < 5; k++) t.box('metal#55544f', x - 0.24, x + 0.24, y + 0.06 + k * 0.065, y + 0.085 + k * 0.065, 0.26, 0.268); }); };
/** row of granular plates under the first floor */
const plates = (t: Part, a: number, b: number): void => { const n = Math.round((b - a) / 0.98); t.box(m, a, b, 7.02, 7.14, 0, 0.09); for (let i = 0; i < n; i++) { const u = a + (i * (b - a)) / n, v = a + ((i + 1) * (b - a)) / n; t.box(T11.rough, u + 0.09, v - 0.09, 7.18, 7.5, 0, 0.055); } };

const STONE = { wall: T11.low, trim: m, course: 0.42, len: 1.15, deep: 0.022 };
const banner = (t: Part, a: number, b: number, d = 0.12): void => { for (const [k, c] of [RED, PALE, RED].entries()) t.box(c, a, b, 2.75 + k * 0.4, 3.15 + k * 0.4, 0, d); };
/** ground floor: red panels under the banner, windows of the mezzanine over it. Part.wall takes one opening above any point, so these are two strips */
const strips = (q: Part, L: number, X: Array<[number, number]>, door = -1): void => {
  const y0 = 4.0, y1 = 5.62; ground(q, { ...STONE, length: L, top: y0, to: 2.75, holes: X.map(([x, w], i): Hole => ({ x, w, lo: i === door ? 0.05 : 0.38, hi: 2.75, as: 'none', open: true, ring: 0 })) });
  const wins = X.map(([x, w]) => ({ x, w: Math.min(w, 1.3), lo: 4.02, hi: 5.42 })); q.wall(T11.low, 0, L, y0, 7.0, wins, 0, 0.34); for (let i = 0; i < 4; i++) { const h = (y1 - y0) / 4; blocks(q, T11.low, 0.01, L - 0.01, y0 + i * h, y0 + (i + 1) * h, h, 0, 0.022, { wins: wins.map((o) => ({ ...o, w: o.w + 0.02, hi: o.hi + 0.14 })), len: 1.15, shift: i % 2, arches: [] }); }
  for (const o of wins) { q.casement(o, -0.24, T11.sash, 2, 0, GLASS); q.box(T11.low, o.x - o.w / 2 - 0.02, o.x + o.w / 2 + 0.02, o.hi, o.hi + 0.13, 0, 0.05); }
  for (const [i, [x, w]] of X.entries()) { const h = w / 2; q.box('metal#6f2d29', x - h, x + h, 0, 2.76, -0.3, -0.16); panel(q, 'metal#7c342f', x - h + 0.07, x + h - 0.07, 0.48, 2.7, -0.16, 0.07, 0.03); if (i === door) { q.box('metal#8a3b35', x - 0.03, x + 0.03, 0.1, 2.7, -0.16, -0.12); q.limb('metal#c9c8c2', [x + 0.14, 0.95, -0.08], [x + 0.14, 1.55, -0.08], 0.018, 0.018, 6); } else q.box(T11.foot, x - h, x + h, 0.24, 0.38, -0.3, 0.05); }
};
/** blinds let down in some windows of the mezzanine */
const blind = (q: Part, x: number, w: number, y: number): void => { q.box('#a9a7a0', x - w / 2, x + w / 2, y, 5.42, -0.2, -0.14); q.detail(0.03, () => { for (let v = y + 0.04; v < 5.4; v += 0.07) q.box('#8f8d87', x - w / 2, x + w / 2, v, v + 0.015, -0.14, -0.135); }); };

const left = from((q) => {
  const X = T11.leftX, L = T11.left, P = 3.4; { const t = new Part(); strips(t, L - P, X.slice(1).map((x, i): [number, number] => [x - P, i > 6 ? 1.6 : 1.3]), 6); q.add(t, P, 0, 0); } blind(q, X[4], 1.3, 4.02); blind(q, X[8] - 0.32, 0.66, 4.02);
  // gate in a round arch of rough blocks
  ground(q, { ...STONE, length: P, top: 7.0, to: 5.62, holes: [{ x: X[0], w: 1.8, lo: -1, hi: 4.7, arch: true, as: 'door', m: 'sash#33261f', light: 'glass', ring: 0.16, out: 0.1, wedge: 0.55 }] }); number(q, 3.05, 3.0, '11', '#26345c', 0.03);
  banner(q, P + 0.05, L); each(q, 'eleven banded', [...X], banded(H)); each(q, 'eleven second', [...X], unit([0], 2)); each(q, 'eleven third', [...X], unit([0], 3)); each(q, 'eleven plain', [...X], plain([0])); plates(q, 0, L);
  for (const k of [0, 1, 2, 4, 5, 6, 7, 8]) flowers(q, X[k] + (k % 2 ? 0.1 : -0.12), L1); for (const [k, y, dark] of [[1, 9.1, 0], [2, 9.15, 0], [3, 9.05, 1], [5, 9.1, 1], [7, 9.1, 0], [8, 9.2, 1]]) cooler(q, X[k], y, !!dark); cooler(q, X[6], 13.6, false); cooler(q, X[8], 13.7, true);
  for (const x of [X[1] - 1.4, X[7] - 0.3]) q.limb('metal#d1cfc7', [x, 12.1, 0.2], [x - 0.9, 13.3, 1.9], 0.03, 0.02, 6);
});
const right = from((q) => {
  const X = T11.rightX, L = T11.right; const P = 11.7; strips(q, P, [[1.7, 1.55], [4.6, 1.45], [7.2, 1.35], [9.9, 1.35]], 1); blind(q, 4.32, 0.6, 4.02); plates(q, 0, L);
  { const t = new Part(); ground(t, { ...STONE, length: L - P, top: 7.0, to: 5.62, holes: [{ x: 1.3, w: 1.85, lo: -1, hi: 4.9, arch: true, as: 'door', m: 'sash#4a3324', light: 'glass', ring: 0.16, out: 0.1, wedge: 0.5 }] }); number(q, 11.25, 4.6, '18', '#26345c', 0.03); q.add(t, P, 0, 0); }
  each(q, 'eleven banded', [...X], banded(H)); each(q, 'eleven second', [X[0], X[4]], unit([0], 2)); each(q, 'eleven third', [X[0], X[4]], unit([0], 3)); each(q, 'eleven plain', [X[0], X[4]], plain([0]));
  const T = [-1.95, 0, 1.95]; each(q, 'eleven second three', [X[2]], unit(T, 2)); each(q, 'eleven third three', [X[2]], unit(T, 3)); each(q, 'eleven plain three', [X[2]], plain(T)); for (const x of X) flowers(q, x + 0.12, L1); cooler(q, X[3], 9.1, false); cooler(q, X[4], 9.15, false);
  // wall of lamps between the ends of the banner
  banner(q, 0, 0.85); banner(q, 11.2, 11.7); q.box('metal#26282a', 0.85, 11.2, 2.68, 4.02, 0, 0.26); q.detail(0.05, () => { for (let k = 0; k < 17; k++) q.box('metal#3a3d40', 0.87, 11.18, 2.72 + k * 0.077, 2.745 + k * 0.077, 0.26, 0.275); for (let k = 1; k < 11; k++) q.box('metal#1d1e20', 0.85 + k * 0.94, 0.87 + k * 0.94, 2.68, 4.02, 0.26, 0.28); });
  for (const x of [3.5, 5.6, 9.3, 11.3]) q.limb('metal#d1cfc7', [x, 12.1, 0.2], [x + 0.5, 12.5, 1.5], 0.02, 0.014, 5); q.limb('metal#d1cfc7', [0.4, 12.35, 1.5], [14.2, 12.35, 1.5], 0.022, 0.022, 5);
});

/** round corner: drawn flat, wrapped round its cylinder. Centre and radius follow from the outline */
const R = 2.65, CX = 2.61, CZ = -0.48, END = 1.4;
const corner = from((q) => {
  const f = new Part(), h = R * END, S = 2.5, W: Array<[number, number]> = [[-S, 0.9], [0, 1.2], [S, 0.9]], wins = (lo: number, hi: number, arch = false) => W.map(([x, w]) => ({ x, w: x || !arch ? w : 1.1, lo, hi: x || !arch ? hi : 22.85, arch: arch && !x }));
  // walls storey by storey with their openings
  const open = W.map(([x, w]) => ({ x, w: w + 0.05, lo: 0.38, hi: 2.75 })), mezz = wins(4.02, 5.42); f.wall(T11.low, -h, h, -1, 4, open, 0, 0.3); f.wall(T11.low, -h, h, 4, 7.72, mezz, 0, 0.3); f.wall(T11.wall, -h, h, 7.72, 12.1, wins(L1, U1), 0, 0.3); f.wall(T11.wall, -h, h, 12.1, 16.6, wins(L2, U2), 0, 0.3); f.wall(T11.wall, -h, h, 16.6, 20.6, wins(L3, U3), 0, 0.3); f.wall(T11.wall, -h, h, 20.6, 24.9, wins(L4, 22.4, true), 0, 0.3);
  for (const o of [...mezz, ...wins(L1, U1), ...wins(L2, U2), ...wins(L3, U3), ...wins(L4, 22.4, true)]) f.casement(o, -0.22, T11.sash, o.x ? 1 : 2, o.lo > 5 ? 2 : 0, GLASS);
  const course = (m1: Mat, y0: number, y1: number, n: number, d: number, len: number, holes: Array<{ x: number; w: number; lo: number; hi: number }>, pad: number): void => { const s = (y1 - y0) / n; for (let i = 0; i < n; i++) blocks(f, m1, -h + 0.01, h - 0.01, y0 + i * s, y0 + (i + 1) * s, s, 0, d, { wins: holes.map((o) => ({ ...o, w: o.w + pad, hi: o.hi + pad / 2 })), len, shift: i % 2, arches: [] }); };
  course(T11.low, 0, 2.75, 6, 0.022, 1.15, open, 0.02); course(T11.low, 4, 5.62, 4, 0.022, 1.15, mezz, 0.02); for (const [x, w] of W) { f.box('metal#6f2d29', x - w / 2 - 0.03, x + w / 2 + 0.03, 0.3, 2.76, -0.28, -0.15); f.box(T11.foot, x - w / 2 - 0.03, x + w / 2 + 0.03, 0.24, 0.38, -0.28, 0.05); } { const o = mezz[1]; f.box('#a9a7a0', o.x - 0.6, o.x + 0.6, 5.0, 5.42, -0.18, -0.12); }
  banner(f, -h, h); plates(f, -h, h); course(T11.rough, 7.75, 10.45, 7, 0.05, 0.62, wins(L1, U1), 0.8); for (const [x, w] of W) { const t = new Part(); banded(w / 2)(t); f.add(t, x, 0, 0); flowers(f, x + (x ? Math.sign(x) * 0.1 : -0.15), L1); } flowers(f, 0.3, L1);
  // balusters under the side windows, posts of three orders
  f.box(m, -h, h, 11.55, 11.63, 0, 0.15); f.box(m, -h, h, L2 - 0.12, L2, 0, 0.22); for (const x of [-3.2, -1.8, -1.0, 1.0, 1.8, 3.2]) f.box(m, x - 0.2, x + 0.2, 11.55, L2 - 0.1, 0, 0.17); f.detail(0.07, () => { for (const [x, w] of W) for (let i = 0; i < 5; i++) f.lathe(m, [[0.05, 11.63], [0.075, 11.74], [0.04, 11.92], [0.06, L2 - 0.12]], x - w / 2 + ((i + 0.5) * w) / 5, 0.08, 6); });
  for (const [x, w] of W) { panel(f, m, x - w / 2 - 0.12, x + w / 2 + 0.12, L2, U2, 0, 0.12, 0.05); panel(f, m, x - w / 2 - 0.12, x + w / 2 + 0.12, L3, U3, 0, 0.12, 0.05); } for (const x of [-3.2, -1.8, -0.95, 0.95, 1.8, 3.2]) { post(f, x, L2, U2 + 0.34, false); post(f, x, L3, U3 + 0.34, true); } for (const x of [-3.2, -1.8, -0.98, 0.98, 1.8, 3.2]) post(f, x, 20.8, 23.3, true, false, 0.24);
  teeth(f, -h, h, 15.13, 0.2); teeth(f, -h, h, 19.33, 0.2); teeth(f, -h, h, 23.44, 0.16); { const t = new Part(); bow(t, 1.25, 15.46, 0.78, 0.36); gabled(t, m, 1.25, 19.66, 0.66, 0.34); f.add(t, 0, 0, 0); }
  f.detail(0.09, () => { for (const x of [-1.8, -1.0, 1.0, 1.8]) { f.box(m, x - 0.13, x + 0.13, L3 - 0.5, L3 - 0.3, 0, 0.13); leaf(f, m, [x, L3 - 0.34], [x, L3 - 0.66], 0.2, 0.02, 0.09, 0, true); } });
  // top storey: arch in the middle, reliefs of leaves over the side windows
  f.arc(m, 0, 22.3, 0.55, 0.72, 0, 0.1, 0, Math.PI, 12); for (const s of both) { f.box(m, s * 0.635 - 0.085, s * 0.635 + 0.085, L4, 22.3, 0, 0.1); panel(f, m, s * S - 0.55, s * S + 0.55, 22.5, 23.2, 0, 0.07, 0.05); f.detail(0.08, () => { for (const e of both) leaf(f, m, [s * S + e * 0.08, 22.75], [s * S + e * 0.42, 22.95], 0.26, 0.02, 0.07, e * 0.1, true); rosette(f, m, s * S, 22.86, 0.03, 0.12); }); } f.box(m, -0.12, 0.12, 22.95, 23.3, 0, 0.18);
  // brackets under both cornices
  f.detail(0.16, () => { const n = 17; for (let i = 0; i < n; i++) { const x = -h + ((i + 0.5) * 2 * h) / n; f.box(m, x - 0.09, x + 0.09, 10.98, 11.2, 0, 0.4); f.box(m, x - 0.09, x + 0.09, 10.88, 10.98, 0, 0.24); } }); { const n = 11; for (let i = 0; i < n; i++) { const x = -h + ((i + 0.5) * 2 * h) / n; f.box(m, x - 0.13, x + 0.13, 24.02, 24.3, 0, 0.66); f.box(m, x - 0.13, x + 0.13, 23.86, 24.02, 0, 0.4); } }
  bend(q, f, CX, CZ, R, 0, 0.7);
  const ring = (o: Pt2[], c: Mat = m, n = 22): void => q.curve(() => q.lathe(c, o.map(([d, y]): Pt2 => [R + d, y]), CX, CZ, n, -END, END));
  ring([[0, 5.62], [0.05, 5.66], [0.05, 5.8], [0, 5.84]]); ring([[0, 6.3], [0.1, 6.34], [0.12, 6.5], [0.26, 6.6], [0.3, 6.76], [0.1, 6.84], [0, 6.9]]); ring([[0.02, 7.5], [0.08, 7.54], [0.18, 7.64], [0.2, 7.74], [0, 7.8]]); ring([[0, 10.5], [0.06, 10.54], [0.08, 10.8], [0.12, 10.88]]); ring([[0.1, 11.2], [0.44, 11.22], [0.48, 11.38], [0.54, 11.5], [0, 11.6]]);
  for (const [a, b] of [[U2 + 0.34, 15.46], [U3 + 0.34, 19.66]]) ring([[0, a], [0.12, a + 0.02], [0.12, b - 0.26], [0.24, b - 0.2], [0.3, b - 0.06], [0.32, b], [0, b + 0.04]]); ring([[0, 16.5], [0.08, 16.53], [0.2, 16.66], [0.2, 16.78], [0, 16.84]]); ring([[0, 20.5], [0.08, 20.53], [0.18, 20.66], [0.2, 20.78], [0, 20.84]]); ring([[0, 23.3], [0.08, 23.33], [0.1, 23.55], [0.16, 23.7], [0.16, 23.8], [0.04, 23.86]]);
  ring([[0.04, 24.3], [0.74, 24.32], [0.78, 24.5], [0.9, 24.62], [0.92, 24.7]]); ring([[0.92, 24.68], [1.0, 24.72], [1.02, 24.88], [0.94, 24.94], [-0.4, 25.05]], 'metal#4b4c47');
  // drum and dome of slates
  const all = (o: Pt2[], c: Mat, n = 24): void => q.curve(() => q.lathe(c, o, CX, CZ, n)); all([[2.55, 24.7], [2.55, 25.5], [2.42, 25.6], [2.42, 27.7], [2.5, 27.75], [2.52, 27.95], [2.68, 28.1], [2.68, 28.25], [2.36, 28.35]], T11.wall); for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6 + 0.26, t = new Part(); t.box(m, -0.16, 0.16, 25.6, 27.72, -0.05, 0.07); q.add(t, CX + Math.sin(a) * 2.41, 0, CZ + Math.cos(a) * 2.41, a); }
  const D = Array.from({ length: 15 }, (_, i): Pt2 => { const a = (i / 14) * Math.PI * 0.5; return [Math.max(0.12, Math.cos(a) * 2.38), 28.3 + Math.sin(a) * 2.45]; }); all(D, '#62635f', 28); q.detail(0.05, () => { for (let i = 0; i < 13; i++) { const [u, v] = [D[i], D[i + 1]]; for (const k of [0, 0.5]) { const r = u[0] + (v[0] - u[0]) * k, y = u[1] + (v[1] - u[1]) * k; q.lathe('#4c4d4a', [[r + 0.005, y - 0.02], [r + 0.025, y], [r - 0.02, y + 0.02]], CX, CZ, 24); } } });
  q.lathe('metal#53544f', [[0.4, 30.65], [0.34, 30.8], [0.14, 30.9], [0.12, 31.1], [0.24, 31.25], [0.1, 31.45], [0.05, 31.8], [0.09, 32.0], [0.03, 32.2], [0.015, 33.0]], CX, CZ, 9); { const t = new Part(); t.railing('iron#2b2c2d', -1.0, 1.0, 25.0, 1.0, 2.75, 0.13, 0.014); q.add(t, CX, 0, CZ, -0.35); }
  // the red box with the name of the party, flagstaff on the pavement beside it
  const z = CZ + R + 0.62, y = 11.95, s = 1.06; q.box('metal#dcdbd5', CX - s - 0.04, CX + s + 0.04, y - s - 0.04, y + s + 0.04, z, z + 0.3, true); q.box('metal#a53431', CX - s, CX + s, y - s, y + s, z + 0.3, z + 0.32); { const t = new Part(); for (const o of [0, 0.03]) letters(t, 'metal#e6e5df', 'SPÖ', o, 0, 0.86, 0, 1.86, 0.03, false); for (let i = 0; i < t.pos.length; i += 3) t.pos[i] += t.pos[i + 1] * 0.2; q.add(t, CX - 0.02, y - 0.02, z + 0.32); }
  for (const e of both) q.box('iron#3a3b3a', CX + e * 0.7 - 0.04, CX + e * 0.7 + 0.04, y - 0.4, y - 0.3, CZ + R, z); { const a = 0.62, r = R + 1.15, px = CX + Math.sin(a) * r, pz = CZ + Math.cos(a) * r; q.limb('metal#a9aaa6', [px, -0.2, pz], [px, 11.9, pz], 0.06, 0.045, 8); q.ball('metal#a9aaa6', [px, 11.95, pz], 0.08, 7); q.box('metal#8b8c88', px - 0.16, px + 0.16, 2.7, 3.35, pz - 0.36, pz + 0.05, true); for (const v of [3.4, 11.6]) q.limb('iron#4a4b49', [px, v, pz], [CX + Math.sin(a) * R, v, CZ + Math.cos(a) * R], 0.02, 0.02, 5); }
});
export const tein11: Pieces = { teinElevenLeft: left, teinElevenCorner: corner, teinElevenRight: right };

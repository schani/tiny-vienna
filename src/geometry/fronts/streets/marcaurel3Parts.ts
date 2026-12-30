import { type Mat, Part } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { GLASS } from './councilKit';
import { chance, sprig, type Pt } from './laneKit';
import { acan, knob, volute } from './vorlaufhofParts';
import { corinth } from './marcaurel5Parts';
import { cheek } from './wollzeileOdd';

/** Members of Marc-Aurel-Straße 3, in the heights of the straightened photograph; the wall stands at z = 0. */
export type V3 = [number, number, number];
export const WALL = '#c6c2bb', LOW = '#c1bcb4', TRIM = '#c9c5be', ROUGH = '#ada59b', JOINT = '#8b857d', LEAD: Mat = 'sash#6f716f', DARK: Mat = 'sash#3f3331', WHITE: Mat = 'sash#d9dadb', GREY = '#a39f9b', PALE = '#b9b4b0', ZINC: Mat = 'metal#8d939b', ZINCD: Mat = 'metal#737981', ANT: Mat = 'sash#30353b';
/** first and second storey repeat each other this much higher */
export const UP = 3.87, AW = 1.15, A1 = { lo: 5.9, hi: 7.95 }, W3 = { w: 1.16, lo: 13.72, hi: 16.05 }, W4 = { w: 1.14, lo: 17.5, hi: 19.5 }, W5 = { w: 1.14, lo: 21.05, hi: 23.3 }, W6 = { w: 1.15, lo: 24.72, hi: 25.62 };
/** rough bands of the first storey */
export const BANDS: Pt[] = [[8.02, 8.42], [7.06, 7.55], [6.2, 6.7]];

/** window with dark frame, two leaves under a light */
export const win = (g: Part, x: number, lo: number, w: number, h: number, z: number, seed: number, o: { cross?: number; arch?: boolean; one?: boolean } = {}): void => {
  const t = lo + h * (o.cross ?? 0.61), e = w / 2; g.pane({ x, w, lo, hi: lo + h, arch: o.arch }, z, DARK, 1, 1, 0.065, GLASS); g.box(DARK, x - e, x + e, t - 0.045, t + 0.045, z, z + 0.07); if (!o.one) g.box(DARK, x - 0.045, x + 0.045, lo, t, z, z + 0.05); if (!o.arch) g.box('sash#c9c8c4', x - e + 0.065, x + e - 0.065, lo + h - 0.13, lo + h - 0.06, z, z + 0.02);
  const c = chance(seed, 5); for (const s of [-1, 1]) if (chance(seed, s + 11) < 0.62) g.flat('sash#c4c3bf', s < 0 ? x - e + 0.07 : x + (c < 0.5 ? 0.16 : 0.05), s < 0 ? x - (c < 0.5 ? 0.16 : 0.05) : x + e - 0.07, lo + 0.06, t - 0.05, z + 0.012); if (c > 0.78) g.flat('sash#bebdb8', x - e + 0.07, x + e - 0.07, t + 0.05, lo + h - (o.arch ? w * 0.4 : 0.1), z + 0.012);
};
/** two rough ridges one above the other, their ends hipped */
export const ridge = (g: Part, a: number, b: number, [y0, y1]: Pt, dy = 0): void => { const m = (y1 - y0) / 2, d = 0.085, e = Math.min(0.12, (b - a) * 0.2); for (const k of [0, 1]) { const lo = y0 + dy + k * m + 0.012, hi = lo + m - 0.024, c = lo + (hi - lo) * 0.4, p: V3[] = [[a, lo, 0], [b, lo, 0], [b, hi, 0], [a, hi, 0]], l: V3 = [a + e, c, d], r: V3 = [b - e, c, d]; g.quad(ROUGH, p[0], p[1], r, l, 0.86); g.quad(ROUGH, l, r, p[2], p[3]); g.tri(ROUGH, p[0], l, p[3]); g.tri(ROUGH, p[1], p[2], r); } for (const y of [y0 - 0.012, y1 - 0.012]) g.flat(JOINT, a - 0.03, b + 0.03, y + dy, y + dy + 0.02, 0.004); };
/** fan of stones over an arch between two scrolls */
export const fan = (g: Part, x: number, w: number, dy: number, scrolls = true): void => stamp(g, `m3 fan ${w} ${scrolls}`, x, dy, 0, (q) => {
  const e = w / 2, sp = A1.hi - e, st = 5, a = 0.62, at = (t: number, r: number): Pt => [Math.sin(t) * r, sp + Math.cos(t) * r]; for (let k = 0; k < st; k++) { const t0 = -a + (2 * a * k) / st, t1 = t0 + (2 * a) / st - 0.02, cap = (t: number): Pt => { const y = 8.5 - Math.abs(t) * 0.16; return [Math.tan(t) * (y - sp) * 0.86, y]; }; q.prism(k === 2 ? TRIM : LOW, [at(t0, e), at(t1, e), cap(t1), cap(t0)], -0.05, k === 2 ? 0.05 : 0.028); }
  if (scrolls) for (const s of [-1, 1]) scroll(q, s * (e + 0.27), s);
});
/** S-shaped scroll at the end of a rough field; `s` 1: the tail to the right */
const scroll = (q: Part, x: number, s: number): void => { volute(q, TRIM, x, 8.28, 0.15, s, 0, 0.09, 7); const l: Pt[] = [[0.1, 8.17], [0.09, 8.05], [0.16, 7.95], [0.27, 7.95], [0.32, 8.04]]; for (let k = 0; k + 1 < l.length; k++) { const [a, b] = [l[k], l[k + 1]], d = 0.045; q.limb(TRIM, [x + s * a[0], a[1], 0.045], [x + s * b[0], b[1], 0.045], d, d, 4); } };
/** what hangs between the three narrow windows */
export const drop = (g: Part, x: number, dy: number): void => stamp(g, 'm3 drop', x, dy, 0, (q) => { q.prism(LOW, [[-0.2, 8.0], [0.2, 8.0], [0.33, 8.5], [-0.33, 8.5]], -0.02, 0.03); for (const s of [-1, 1]) volute(q, TRIM, s * 0.16, 8.27, 0.13, -s, 0.02, 0.1, 7); knob(q, TRIM, [0, 8.03, 0.05], [0.07, 0.1, 0.05]); knob(q, TRIM, [0, 7.87, 0.04], [0.04, 0.07, 0.04], 5); });
/** pyramids in a row, a wide and a narrow one in turn */
export const diamonds = (g: Part, a: number, b: number): void => { const n = Math.max(1, Math.round((b - a) / 0.8)), s = (b - a) / n, py = (x0: number, x1: number, d: number): void => { const [y0, y1] = [9.1, 9.56], c: V3 = [(x0 + x1) / 2, (y0 + y1) / 2, d], p: V3[] = [[x0, y0, 0.012], [x1, y0, 0.012], [x1, y1, 0.012], [x0, y1, 0.012]]; for (let i = 0; i < 4; i++) g.tri(TRIM, p[i], p[(i + 1) % 4], c); }; g.box(LOW, a, b, 9.05, 9.61, -0.05, 0.012); for (let k = 0; k < n; k++) { py(a + k * s + 0.02, a + (k + 0.63) * s, 0.09); py(a + (k + 0.66) * s, a + (k + 0.99) * s, 0.06); g.flat(JOINT, a + (k + 0.635) * s, a + (k + 0.655) * s, 9.08, 9.58, 0.0135); g.flat(JOINT, a + k * s - 0.005, a + k * s + 0.015, 9.08, 9.58, 0.0135); } };
/** pierced field of rings under a high window */
export const rings = (g: Part, x: number, w: number, z: number): void => stamp(g, `m3 rings ${w}`, x, 0, z, (q) => { const e = w / 2, n = Math.round(w / 0.24), s = w / n; q.flat('#77716a', -e, e, 13.12, 13.56, 0.004); q.box(TRIM, -e - 0.05, -e, 13.1, 13.58, 0, 0.04); q.box(TRIM, e, e + 0.05, 13.1, 13.58, 0, 0.04); for (let k = 0; k < n; k++) { const c = -e + (k + 0.5) * s; for (let i = 0; i < 8; i++) { const [t, u] = [(i * Math.PI) / 4, ((i + 1) * Math.PI) / 4], p = (r: number, v: number): V3 => [c + Math.cos(v) * s * 0.52 * r, 13.34 + Math.sin(v) * 0.22 * r, 0.035]; q.quad(TRIM, p(0.68, t), p(1, t), p(1, u), p(0.68, u)); } } });
/** gable on brackets over the third storey, and the sill of the fourth on two hanging brackets */
export const gable = (g: Part, x: number, h: number, big: boolean): void => stamp(g, `m3 gable ${h}`, x, 0, 0, (q) => {
  const y = 16.52, t = big ? 0.62 : 0.5, d = big ? 0.34 : 0.27; q.box(TRIM, -W3.w / 2 - 0.12, W3.w / 2 + 0.12, 16.05, 16.13, -0.02, 0.05); for (const [a, b, k] of [[-0.42, 0.42, 16.13], [-0.3, 0.3, 16.21]]) q.box(TRIM, a, b, k, k + 0.08, 0, 0.055);
  q.box(WALL, -h + 0.1, h - 0.1, 16.3, y, 0, 0.06); for (const s of [-1, 1]) { cheek(q, TRIM, [[0, 16.08], [0.08, 16.1], [0.12, 16.24], [d * 0.8, 16.36], [d * 0.82, y], [0, y]], s * (h - 0.17), 0.2); volute(q, TRIM, s * (h - 0.17), 16.24, 0.09, s, 0.1, 0.17, 6); }
  q.box(TRIM, -h, h, y, y + 0.06, 0, d, true); q.box(TRIM, -h - 0.05, h + 0.05, y + 0.06, y + 0.12, 0, d + 0.07, true); q.prism(WALL, [[-h, y + 0.12], [h, y + 0.12], [0, y + 0.02 + t]], 0, 0.1); q.prism(ROUGH, [[-h * 0.55, y + 0.2], [h * 0.55, y + 0.2], [0, y + t - 0.12]], 0.1, 0.115);
  for (const s of [-1, 1]) for (const [a, b, e, m] of [[0, 0.07, d, TRIM], [0.07, 0.14, d + 0.07, TRIM], [0.14, 0.158, d + 0.085, LEAD]] as Array<[number, number, number, Mat]>) { const [u, v]: Pt[] = [[s * (h + 0.05), y + 0.02 + a], [0, y + t - 0.04 + a]], p: Pt[] = [u, v, [0, v[1] + b - a], [u[0], u[1] + b - a]]; q.prism(m, s < 0 ? p : [p[1], p[0], p[3], p[2]], 0, e); }
  q.box(TRIM, -h, h, 17.36, 17.43, 0, 0.17, true); q.box(TRIM, -h - 0.05, h + 0.05, 17.43, 17.5, 0, 0.24, true); q.box(LEAD, -h - 0.06, h + 0.06, 17.5, 17.515, -0.3, 0.25, true); for (const s of [-1, 1]) { const u = s * (h - 0.16); volute(q, TRIM, u, 17.24, 0.1, s, 0, 0.15, 7); knob(q, TRIM, [u, 17.05, 0.04], [0.07, 0.11, 0.06], 5); knob(q, TRIM, [u, 16.92, 0.03], [0.04, 0.07, 0.04], 5); q.box(TRIM, u - 0.11, u + 0.11, 17.3, 17.37, 0, 0.16, true); }
});
/** high pilaster of the third and fourth storey: fluted foot, plain shaft, scroll capital with a garland */
export const tall = (g: Part, x: number): void => stamp(g, 'm3 tall', x, 0, 0, (q) => {
  const e = 0.34; q.box(TRIM, -e - 0.08, e + 0.08, 13.72, 13.86, 0, 0.18); q.box(TRIM, -e - 0.04, e + 0.04, 13.86, 13.95, 0, 0.14); q.box(WALL, -e, e, 13.95, 19.05, 0, 0.09); q.box(TRIM, -e - 0.015, e + 0.015, 13.95, 15.5, 0, 0.115); for (let k = 0; k < 5; k++) q.box(JOINT, -0.26 + k * 0.13 - 0.028, -0.26 + k * 0.13 + 0.028, 14.08, 15.36, 0.1, 0.117); q.box(TRIM, -e - 0.03, e + 0.03, 15.5, 15.58, 0, 0.14); q.box(TRIM, -e - 0.07, e + 0.07, 15.58, 15.66, 0, 0.18);
  q.box(TRIM, -e - 0.02, e + 0.02, 19.0, 19.06, 0, 0.12); q.box(TRIM, -e, e, 19.06, 19.5, 0, 0.1); q.box(TRIM, -e - 0.08, e + 0.08, 19.46, 19.57, 0, 0.2, true); for (const s of [-1, 1]) { volute(q, TRIM, s * 0.3, 19.3, 0.16, -s, 0.04, 0.2, 8); knob(q, TRIM, [s * 0.3, 19.04, 0.12], [0.05, 0.08, 0.04], 5); knob(q, TRIM, [s * 0.3, 18.91, 0.11], [0.03, 0.06, 0.03], 4); } for (let k = 0; k < 5; k++) knob(q, TRIM, [-0.2 + k * 0.1, 19.24 - 0.09 * Math.sin((Math.PI * (k + 0.5)) / 5), 0.13], [0.06, 0.06, 0.05], 5); acan(q, TRIM, 0, 19.28, 0.2, 0.2, 0.1, 0.08);
});
/** two hanging tablets beside the head of a window in the fourth storey */
export const tabs = (g: Part, x: number, z = 0): void => { g.box(TRIM, x - 0.09, x + 0.09, 19.12, 19.55, z, z + 0.05); g.box(TRIM, x - 0.11, x + 0.11, 19.06, 19.12, z, z + 0.075); for (const u of [-0.045, 0.02]) g.box(JOINT, x + u, x + u + 0.025, 19.16, 19.5, z + 0.04, z + 0.052); };
/** joints of the smooth courses beside the corners */
export const COURSES = [14.32, 14.62, 15.28, 15.55, 16.18, 16.46, 17.08, 17.37, 17.98, 18.27, 18.85, 19.1];
export const joints = (g: Part, a: number, b: number): void => { for (const y of COURSES) g.box(JOINT, a, b, y, y + 0.022, -0.01, 0.004); };
/** window of the top storey under a hood, a small one over it */
export const top = (g: Part, x: number, seed: number): void => {
  win(g, x, W5.lo, W5.w, W5.hi - W5.lo, -0.34, seed, { cross: 0.6 }); g.pane({ x, w: W6.w, lo: W6.lo, hi: W6.hi }, -0.24, WHITE, 1, 1, 0.09, GLASS); g.box(WHITE, x - W6.w / 2, x + W6.w / 2, 25.08, 25.12, -0.24, -0.18); for (const u of [-0.2, 0.2]) g.box(WHITE, x + u - 0.02, x + u + 0.02, W6.lo, W6.hi, -0.24, -0.185); g.box(WHITE, x - W6.w / 2, x + W6.w / 2, 25.34, 25.37, -0.24, -0.19);
  stamp(g, 'm3 top', x, 0, 0, (q) => { const e = W5.w / 2; for (const s of [-1, 1]) { q.box(TRIM, s < 0 ? -e - 0.13 : e, s < 0 ? -e : e + 0.13, 21.0, 23.42, 0, 0.05); q.box(TRIM, s < 0 ? -0.96 : 0.93, s < 0 ? -0.93 : 0.96, 24.3, 25.82, 0, 0.03); } q.box(TRIM, -e, e, 23.3, 23.42, 0, 0.05); q.box(TRIM, -0.84, 0.84, 23.44, 23.52, 0, 0.12); q.box(TRIM, -0.9, 0.9, 23.52, 23.64, 0, 0.2, true); q.box(TRIM, -0.96, 0.96, 23.64, 23.74, 0, 0.27, true); q.box(LEAD, -0.97, 0.97, 23.74, 23.76, 0, 0.28, true); q.box(LEAD, -0.98, 0.98, 24.27, 24.3, 0, 0.06); q.box(TRIM, -0.96, 0.96, 25.82, 25.86, 0, 0.04); q.box(LEAD, -W6.w / 2 - 0.03, W6.w / 2 + 0.03, 24.69, 24.72, -0.22, 0.05); });
};
/** strip between the top windows with its fluted foot */
export const strip5 = (g: Part, x: number, w: number): void => stamp(g, `m3 strip ${w}`, x, 0, 0, (q) => { const e = w / 2; q.box(TRIM, -e - 0.08, e + 0.08, 21.0, 21.14, 0, 0.16); q.box(TRIM, -e, e, 21.14, 22.6, 0, 0.09); const n = Math.max(2, Math.round(w / 0.12)); for (let k = 0; k < n; k++) { const u = -e + ((k + 0.5) * w) / n; q.box(JOINT, u - 0.024, u + 0.024, 21.24, 22.48, 0.07, 0.092); } q.box(TRIM, -e - 0.03, e + 0.03, 22.6, 22.67, 0, 0.12); q.box(TRIM, -e - 0.06, e + 0.06, 22.67, 22.75, 0, 0.15); });
/** corner pilaster of the towers: fluted foot, shaft, corinthian capital */
export const giant = (g: Part, x: number, w: number, z = 0): void => { const q = new Part(); strip5(q, 0, w); q.box(WALL, -w / 2 + 0.02, w / 2 - 0.02, 22.75, 25.02, 0, 0.07); corinth(q, 0, 25.0, w - 0.04, 0.62, 0.05); q.box(WALL, -w / 2, w / 2, 25.62, 25.72, 0, 0.09); g.add(q, x, 0, z); };
/** front of a tower over the main ledge, middle at x = 0 */
export const HALF = 2.6;
/** `free`: the side that does not meet the cut corner */
export const front = (g: Part, free: number): void => stamp(g, `m3 tower ${free}`, 0, 0, 0, (q) => {
  q.wall(WALL, -HALF, HALF, 20.6, 26.2, [{ x: 0, w: 1.3, lo: 21.2, hi: 23.18 }], 0, 0.1); q.flat(WALL, -0.65, 0.65, 21.2, 23.18, -0.08); for (const [a, d] of [[0.14, 0.05], [0.07, 0.08]]) { for (const s of [-1, 1]) q.box(TRIM, s < 0 ? -0.65 - a : 0.65 + a - 0.07, s < 0 ? -0.65 - a + 0.07 : 0.65 + a, 21.0, 23.18 + a, 0, d); q.box(TRIM, -0.65 - a, 0.65 + a, 23.18 + a - 0.07, 23.18 + a, 0, d); }
  q.box(TRIM, -0.86, 0.86, 23.36, 23.45, 0, 0.12); q.box(TRIM, -0.92, 0.92, 23.45, 23.56, 0, 0.2, true); q.box(TRIM, -0.98, 0.98, 23.56, 23.66, 0, 0.28, true); q.box(LEAD, -0.99, 0.99, 23.66, 23.68, 0, 0.29, true);
  // oval field in a wreath of leaves and scrolls
  { const c = 24.44; for (let i = 0; i < 16; i++) { const [t, u] = [(i * Math.PI) / 8, ((i + 1) * Math.PI) / 8], p = (r: number, v: number, z: number): V3 => [Math.cos(v) * 0.4 * r, c + Math.sin(v) * 0.36 * r, z]; q.quad(TRIM, p(1, t, 0.09), p(1.2, t, 0.1), p(1.2, u, 0.1), p(1, u, 0.09)); q.quad(TRIM, p(1.2, t, 0.1), p(1.28, t, 0), p(1.28, u, 0), p(1.2, u, 0.1)); q.tri(TRIM, [0, c, 0.1], p(1, t, 0.05), p(1, u, 0.05)); sprig(q, TRIM, Math.cos(t) * 0.5, c + Math.sin(t) * 0.45, t + (i % 2 ? 0.7 : -0.7), 0.26, 0.13, 0.03, 0.07); } for (const s of [-1, 1]) for (const [u, y, r] of [[0.52, c + 0.42, 0.15], [0.5, c - 0.42, 0.13], [0.18, c + 0.56, 0.1]]) volute(q, TRIM, s * u, y, r, s, 0, 0.12, 7); knob(q, TRIM, [0, c + 0.55, 0.08], [0.12, 0.14, 0.08], 8); knob(q, TRIM, [0, c - 0.5, 0.07], [0.12, 0.1, 0.07], 7); }
  // half columns
  for (const s of [-1, 1]) { const x = s * 1.3, z = 0.12; q.box(TRIM, x - 0.33, x + 0.33, 20.98, 21.1, 0, 0.44); q.lathe(TRIM, [[0.31, 21.1], [0.31, 21.18], [0.26, 21.24], [0.26, 22.56]], x, z, 12, -1.9, 1.9); for (let k = 0; k < 7; k++) { const a = -1.35 + k * 0.45; q.limb(JOINT, [x + Math.sin(a) * 0.247, 21.36, z + Math.cos(a) * 0.247], [x + Math.sin(a) * 0.247, 22.44, z + Math.cos(a) * 0.247], 0.022, 0.022, 4); } q.lathe(TRIM, [[0.26, 22.56], [0.3, 22.6], [0.31, 22.68], [0.25, 22.72], [0.245, 23.4], [0.215, 25.02]], x, z, 12, -1.9, 1.9); corinth(q, x, 25.0, 0.52, 0.62, 0.3); q.box(WALL, x - 0.28, x + 0.28, 25.62, 25.74, 0, 0.42); giant(q, s * 2.22, 0.62); }
  q.box(TRIM, -HALF, HALF, 25.72, 25.8, 0, 0.42, true); q.box(WALL, -HALF, HALF, 25.8, 26.02, 0, 0.36, true); swing(q, free);
});
/** swung gable over the tower: wings, two shoulders and a peak, a smaller gable in it */
const swing = (q: Part, free: number): void => {
  const E = 26.1, half: Pt[] = [[-3.02, E], [-2.0, E + 0.02], [-1.72, E + 0.1], [-1.5, E + 0.26], [-1.32, E + 0.46], [-1.12, E + 0.56], [-0.92, E + 0.58], [-0.62, E + 0.76], [-0.3, E + 0.94], [0, E + 1.02]], l: Pt[] = [...half, ...half.slice(0, -1).reverse().map(([x, y]): Pt => [-x, y])]; if (free > 0) l[0] = [-HALF + 0.02, E]; else l[l.length - 1] = [HALF - 0.02, E];
  for (let k = 0; k + 1 < l.length; k++) { const [a, b] = [l[k], l[k + 1]], h = (d: number, u: number, m: Mat, t: number): void => q.prism(m, [[a[0], a[1] + d], [b[0], b[1] + d], [b[0], b[1] + u], [a[0], a[1] + u]], -0.25, t); if (Math.abs((a[0] + b[0]) / 2) < HALF) q.prism(WALL, [[a[0], E - 0.1], [b[0], E - 0.1], [b[0], b[1] + 0.02], [a[0], a[1] + 0.02]], -0.2, 0.36); h(-0.02, 0.07, TRIM, 0.42); h(0.07, 0.15, TRIM, 0.47); h(0.15, 0.31, TRIM, 0.55); h(0.31, 0.33, LEAD, 0.57); }
  for (const s of [-1, 1]) { const p: Pt[] = [[s * 1.75, E + 0.14], [0, E + 0.66], [0, E + 0.76], [s * 1.75, E + 0.24]]; q.prism(TRIM, s < 0 ? p : [p[1], p[0], p[3], p[2]], 0.36, 0.5); } q.box(TRIM, -1.8, 1.8, E + 0.06, E + 0.16, 0.36, 0.52, true); q.box(LEAD, -1.82, 1.82, E + 0.16, E + 0.18, 0.36, 0.53, true);
};
/** half figure on a fluted post beside the tower window */
export const herm = (g: Part, x: number): void => stamp(g, 'm3 herm', x, 0, 0, (q) => { q.box(TRIM, -0.17, 0.17, 13.72, 13.9, 0, 0.2); q.box(TRIM, -0.13, 0.13, 13.9, 15.15, 0, 0.13); for (const u of [-0.07, 0, 0.07]) q.box(JOINT, u - 0.015, u + 0.015, 14.0, 15.05, 0.12, 0.132); q.box(TRIM, -0.17, 0.17, 15.15, 15.22, 0, 0.17); cheek(q, TRIM, [[0, 15.22], [0.13, 15.22], [0.16, 15.4], [0.25, 15.62], [0.27, 15.8], [0.18, 15.95], [0, 15.95]], 0, 0.24); knob(q, TRIM, [0, 15.72, 0.25], [0.15, 0.16, 0.07], 7); for (const s of [-1, 1]) { volute(q, TRIM, s * 0.12, 15.42, 0.09, s, 0.1, 0.22, 6); knob(q, TRIM, [s * 0.13, 15.86, 0.16], [0.08, 0.09, 0.08], 5); } q.ball(TRIM, [0, 16.05, 0.2], [0.09, 0.12, 0.1], 6); for (const s of [-1, 1]) knob(q, TRIM, [s * 0.1, 16.03, 0.16], [0.05, 0.13, 0.08], 5); q.box(TRIM, -0.16, 0.16, 16.18, 16.3, 0, 0.27, true); });
export { cheek };

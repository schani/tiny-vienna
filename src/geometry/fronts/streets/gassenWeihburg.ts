import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { oriel } from './bayKit';
import { letters, type Hole } from './herrengassePieces';
import { cartouche } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { archway, field, IRON, pil, scrolls, shell as conch, swagged } from './ringPieces';
import { eaves, house, pipe, type Side } from './viertelKit';

/** Weihburggasse 18-20 after a view across the whole front, and 19, the plain house of the convent over the way, after the edge of two pictures of no. 21; see photos.md. */

/** giant who carries a balcony: naked to the hips, one hand on the hip, the other arm over the bowed head, the cloth round the loins hanging down over the pillar. `s` is the side of the hand on the hip; stands h high from the lowest fold to the crown of the head */
export const atlas = (p: Part, m: Mat, x: number, y: number, z: number, h: number, s: 1 | -1): void => {
  const q = new Part(), B = (a: number, b: number, c: number, r: [number, number, number] | number, n = 8): void => q.ball(m, [s * a, b, c], r, n), S = (a: [number, number, number], b: [number, number, number], r0: number, r1: number, n = 8): void => q.limb(m, [s * a[0], a[1], a[2]], [s * b[0], b[1], b[2]], r0, r1, n);
  // trunk, leaning a little towards the hand on the hip
  S([0, 0.34, 0.02], [0.012, 0.52, 0.03], 0.118, 0.112, 10); S([0.012, 0.52, 0.03], [0, 0.68, 0.03], 0.112, 0.142, 10); B(0, 0.7, 0.03, [0.168, 0.125, 0.118], 12);
  for (const k of [-1, 1]) { B(k * 0.076, 0.728, 0.118, [0.08, 0.056, 0.044]); B(k * 0.178, 0.782, 0.03, [0.064, 0.06, 0.064]); S([k * 0.15, 0.81, 0.0], [k * 0.03, 0.872, 0.03], 0.05, 0.045); S([k * 0.148, 0.67, 0.06], [k * 0.092, 0.47, 0.085], 0.042, 0.034); S([k * 0.02, 0.795, 0.125], [k * 0.15, 0.815, 0.075], 0.016, 0.014, 5); for (const [i, v] of [0.632, 0.587, 0.54].entries()) B(k * 0.035 + 0.006, v, 0.139 - i * 0.006, [0.033, 0.021, 0.018], 6); for (let i = 0; i < 3; i++) S([k * 0.1, 0.655 - i * 0.03, 0.118 - i * 0.004], [k * 0.15, 0.68 - i * 0.03, 0.07], 0.011, 0.009, 4); }
  B(0.004, 0.49, 0.137, [0.045, 0.036, 0.016], 6);
  // arm with the hand on the hip
  S([0.185, 0.79, 0.03], [0.262, 0.69, 0.0], 0.056, 0.05); B(0.228, 0.74, 0.028, [0.05, 0.06, 0.05]); S([0.262, 0.69, 0.0], [0.292, 0.625, -0.004], 0.046, 0.036); B(0.293, 0.612, -0.004, 0.038, 6); S([0.29, 0.61, 0.0], [0.205, 0.53, 0.09], 0.044, 0.027); for (let i = 0; i < 4; i++) S([0.2, 0.525 - i * 0.012, 0.092], [0.13 + i * 0.006, 0.52 - i * 0.022, 0.135 - i * 0.002], 0.013, 0.009, 4);
  // arm over the head, hand hanging beyond it
  S([-0.185, 0.795, 0.03], [-0.262, 0.888, 0.075], 0.058, 0.05); B(-0.225, 0.835, 0.062, [0.052, 0.056, 0.05]); B(-0.264, 0.89, 0.078, 0.044, 6); S([-0.264, 0.89, 0.078], [-0.09, 0.978, 0.118], 0.046, 0.032); S([-0.09, 0.978, 0.118], [0.0, 0.978, 0.15], 0.03, 0.026, 6); for (let i = 0; i < 4; i++) S([0.0, 0.99 - i * 0.013, 0.15], [0.066, 0.97 - i * 0.02, 0.168 - i * 0.003], 0.012, 0.008, 4);
  // bowed head with beard and wild hair
  S([-0.005, 0.8, 0.045], [-0.02, 0.88, 0.09], 0.058, 0.05); B(-0.022, 0.905, 0.112, [0.054, 0.068, 0.062], 10); S([-0.022, 0.896, 0.168], [-0.022, 0.918, 0.172], 0.013, 0.009, 5); B(-0.022, 0.925, 0.165, [0.04, 0.011, 0.014], 6); for (const k of [-1, 1]) { B(-0.022 + k * 0.026, 0.9, 0.158, [0.018, 0.014, 0.014], 5); S([-0.022 + k * 0.004, 0.885, 0.171], [-0.022 + k * 0.032, 0.868, 0.158], 0.01, 0.007, 4); }
  for (const [a, b, c, r] of [[-0.045, 0.86, 0.15, 0.024], [0.0, 0.86, 0.152, 0.024], [-0.022, 0.843, 0.158, 0.028], [-0.03, 0.818, 0.158, 0.021], [-0.012, 0.803, 0.155, 0.015]] as const) B(a, b, c, r, 5); for (let i = 0; i < 13; i++) { const a = -2.5 + i * 0.42; B(-0.022 + Math.sin(a) * 0.058, 0.938 + 0.016 * Math.cos(i * 2.3), 0.106 + Math.cos(a) * 0.05, [0.024, 0.026, 0.023], 5); } for (const k of [-1, 1]) for (let i = 0; i < 3; i++) B(-0.022 + k * 0.06, 0.92 - i * 0.026, 0.1 - i * 0.006, 0.02, 5);
  // cloth: a twisted roll round the loins, folds that swing out at the hip and run down to points
  for (let i = 0; i < 9; i++) { const a = -1.75 + i * 0.44, b = a + 0.46, f = (t: number): [number, number, number] => [Math.sin(t) * 0.142, 0.445 - 0.03 * Math.sin(t + 0.4) + 0.012 * Math.sin(t * 7), 0.02 + Math.cos(t) * 0.125]; S(f(a), f(b), 0.034 + 0.008 * (i % 2), 0.036, 6); }
  S([0, 0.43, 0.01], [0.015, 0.24, 0.015], 0.135, 0.108, 10); S([0.015, 0.24, 0.015], [0.02, 0.07, 0.03], 0.108, 0.05, 9); S([0.12, 0.42, 0.0], [0.2, 0.3, 0.02], 0.05, 0.03, 6); S([0.2, 0.3, 0.02], [0.165, 0.12, 0.03], 0.04, 0.012, 6);
  for (const [a, b, c, d, e, f, r] of [[0.13, 0.44, 0.06, 0.17, 0.2, 0.06, 0.04], [0.095, 0.43, 0.115, 0.115, 0.15, 0.12, 0.036], [0.05, 0.42, 0.142, 0.06, 0.06, 0.13, 0.04], [0.0, 0.43, 0.145, 0.01, 0.0, 0.125, 0.036], [-0.045, 0.43, 0.14, -0.045, 0.1, 0.13, 0.04], [-0.095, 0.44, 0.115, -0.085, 0.18, 0.115, 0.034], [-0.13, 0.45, 0.06, -0.15, 0.25, 0.055, 0.04], [0.14, 0.42, 0.03, 0.03, 0.27, 0.16, 0.03], [-0.13, 0.44, 0.04, 0.02, 0.32, 0.165, 0.028], [0.1, 0.36, 0.12, -0.06, 0.22, 0.15, 0.026]] as const) S([a, b, c], [d, e, f], r, r * 0.42, 6);
  p.add(q, x, y, z, 0, h);
};

const W18: Mat = '#b7b09f', S18: Mat = '#c5beae', S18b: Mat = '#bdb6a5', G18: Mat = '#c0b8a4', SASH18: Mat = 'sash#34362f', SLATE: Mat = 'metal#4c5054', L18 = 39.55, M = L18 / 2;
const half = [1.55, 4.15, 7.0, 9.9, 12.5, 15.1, M - 0.72], X18 = [...half, ...half.map((v) => L18 - v).reverse()], F18: Pt2[] = [[9.9, 12.2], [14.0, 16.15], [17.95, 20.05], [21.6, 23.5]], BAYS = [X18[2], X18[11]], PLAIN = X18.filter((_, i) => ![2, 6, 7, 11].includes(i));
/** swung ledge over a carved field, on two little scrolls */
const swung = (q: Part, x: number, w: number, y: number, rise: number): void => { conch(q, S18, x, y + 0.36, w, rise, 0.34, 0.13); q.box(S18, x - w - 0.02, x - w * 0.55, y + 0.3, y + 0.42, 0, 0.34, true); q.box(S18, x + w * 0.55, x + w + 0.02, y + 0.3, y + 0.42, 0, 0.34, true); q.box(S18b, x - w + 0.08, x + w - 0.08, y - 0.02, y + 0.36, 0, 0.05); q.detail(0.1, () => { stucco(q, S18, x, y + 0.34, w * 0.95); q.ball(S18, [x, y + 0.5, 0.1], [0.14, 0.16, 0.08], 7); for (const s of [-1, 1]) { q.arc(S18, x + s * (w - 0.14), y + 0.14, 0.03, 0.1, 0.05, 0.26, 0, Math.PI * 2, 9); q.box(S18, x + s * (w - 0.14) - 0.08, x + s * (w - 0.14) + 0.08, y - 0.3, y + 0.08, 0.02, 0.14, true); } }); };
/** curls and a little head in a field under a window */
const curls = (q: Part, x: number, w: number, y0: number, y1: number): void => { field(q, S18, x - w, x + w, y0, y1, 0.05, 0.05); q.detail(0.1, () => { const y = (y0 + y1) / 2; q.ball(S18, [x, y, 0.05], [0.11, 0.13, 0.06], 5); for (const s of [-1, 1]) { q.arc(S18, x + s * w * 0.42, y + 0.02, 0.04, 0.1, 0.03, 0.08, 0, Math.PI * 1.7, 7); q.limb(S18, [x + s * w * 0.5, y - 0.07, 0.05], [x + s * w * 0.82, y + 0.08, 0.04], 0.05, 0.02, 4); } }); };
const bay18 = (q: Part, c: number): void => {
  const h = 1.45, out = 0.95; oriel(q, { c, half: h, out, y0: 9.15, y1: 24.35, floors: F18, wall: W18, trim: S18, sash: SASH18, n: 1, w: 1.3, side: 0.5, cols: 2, rows: 2, ledges: false, more: (p, l) => {
    for (const x of [0.26, l - 0.26]) { for (let y = 9.5; y < 23.3; y += 0.42) if (Math.abs(y - 17.2) > 0.4) p.box(S18, x - 0.25, x + 0.25, y + 0.02, y + 0.4, 0, 0.07, true); }
    for (const [i, [lo, hi]] of F18.entries()) { for (const s of [-1, 1]) p.box(S18, l / 2 + s * 0.76 - 0.1, l / 2 + s * 0.76 + 0.1, lo - 0.1, hi + 0.1, 0, 0.08, true); p.box(S18, l / 2 - 1.0, l / 2 + 1.0, lo - 0.18, lo - 0.04, 0, 0.22, true); curls(p, l / 2, 0.78, lo - 0.72, lo - 0.24); if (i < 2) swung(p, l / 2, 1.02, hi + 0.12, 0.34); else if (i === 2) { p.box(S18, l / 2 - 1.0, l / 2 - 0.35, hi + 0.42, hi + 0.56, 0, 0.3, true); p.box(S18, l / 2 + 0.35, l / 2 + 1.0, hi + 0.42, hi + 0.56, 0, 0.3, true); p.limb(S18, [l / 2 - 0.4, hi + 0.5, 0.18], [l / 2, hi + 0.86, 0.18], 0.1, 0.1, 6); p.limb(S18, [l / 2 + 0.4, hi + 0.5, 0.18], [l / 2, hi + 0.86, 0.18], 0.1, 0.1, 6); p.detail(0.1, () => { cartouche(p, S18, l / 2, hi + 0.2, 0.42, 0.06); }); } }
    p.box(S18, -0.12, l + 0.12, 16.95, 17.15, -0.3, 0.16, true); p.box(S18, -0.2, l + 0.2, 17.15, 17.4, -0.3, 0.3, true); scrolls(p, S18, 0.3, l - 0.3, 23.82, 0.34, 0.03); for (const x of [0.3, l - 0.3]) bracket(p, S18, x, 23.55, 24.2, 0, 0.35, 0.24);
  } });
  for (const s of [-1, 1]) for (const [y0, y1, d] of [[16.95, 17.4, 0.16]] as const) q.box(S18, c + s * (h + d / 2) - d / 2, c + s * (h + d / 2) + d / 2, y0, y1, 0, out + 0.1);
  // two big consoles with volutes and hanging fruit
  q.box(S18, c - h - 0.12, c + h + 0.12, 8.72, 8.95, 0, out + 0.12, true); for (const s of [-1, 1]) { const x = c + s * 1.06; bracket(q, S18, x, 6.75, 8.72, 0, 0.95, 0.44); q.arc(S18, x, 8.35, 0.07, 0.2, 0.86, 1.0, 0, Math.PI * 2, 12); q.arc(S18, x, 7.0, 0.05, 0.14, 0.2, 0.42, 0, Math.PI * 2, 10); q.detail(0.1, () => { mask(q, S18, x, 7.75, 0.62, 0.4); for (let k = 0; k < 4; k++) q.ball(S18, [x + (k % 2 ? 0.05 : -0.05), 6.6 - k * 0.14, 0.16 - k * 0.02], [0.1 - k * 0.014, 0.1, 0.09], 6); }); }
  // little house on the eaves under a cap like an onion
  q.box(S18, c - 1.75, c + 1.75, 24.62, 24.95, -0.9, 1.4, true); q.box(W18, c - 0.95, c + 0.95, 24.95, 27.3, -1.0, 0.7); q.pane({ x: c, w: 0.86, lo: 25.35, hi: 27.0, arch: true }, 0.71, SASH18, 2, 2, 0.06); q.arc(S18, c, 26.57, 0.45, 0.62, 0.66, 0.82, 0, Math.PI, 12);
  for (const s of [-1, 1]) { q.box(S18, c + s * 0.78 - 0.16, c + s * 0.78 + 0.16, 24.95, 26.9, 0.6, 0.86, true); q.box(S18, c + s * 0.78 - 0.2, c + s * 0.78 + 0.2, 26.75, 26.95, 0.6, 0.92, true); q.prism(S18, [[c + s * 0.95, 24.95], [c + s * 1.62, 24.95], [c + s * 1.52, 25.35], [c + s * 1.2, 25.55], [c + s * 1.12, 26.1], [c + s * 0.95, 26.3]], 0.2, 0.62); q.arc(S18, c + s * 1.36, 25.2, 0.05, 0.2, 0.6, 0.72, 0, Math.PI * 2, 10); }
  conch(q, S18, c, 27.3, 1.12, 0.42, 0.98, 0.16); q.box(S18, c - 1.12, c - 0.7, 27.2, 27.36, -1.05, 0.98, true); q.box(S18, c + 0.7, c + 1.12, 27.2, 27.36, -1.05, 0.98, true); q.detail(0.1, () => cartouche(q, S18, c, 27.25, 0.6, 0.72));
  q.lathe(SLATE, [[1.12, 27.36], [1.02, 27.7], [0.98, 27.95], [1.04, 28.2], [0.94, 28.6], [0.62, 28.95], [0.3, 29.15], [0.2, 29.35], [0.26, 29.5], [0.3, 29.75], [0.2, 30.0], [0.08, 30.15], [0.03, 31.6]], c, -0.15, 12);
};
/** iron rail that bulges out between two posts */
const belly = (p: Part, l: number, y: number, h = 1.0): void => { for (const v of [0.05, h * 0.86, h]) p.box(IRON, 0, l, y + v - 0.018, y + v + 0.018, -0.018, 0.018); p.detail(0.06, () => { const n = Math.max(2, Math.round(l / 0.17)); for (let k = 0; k <= n; k++) { const x = (l * k) / n; p.limb(IRON, [x, y + 0.05, 0], [x, y + 0.3, 0.13], 0.011, 0.011, 4); p.limb(IRON, [x, y + 0.3, 0.13], [x, y + h * 0.86, 0], 0.011, 0.011, 4); } const m = Math.max(1, Math.round(l / 0.42)); for (let k = 0; k < m; k++) { p.arc(IRON, (l * (k + 0.5)) / m, y + 0.62, 0.1, 0.125, 0.05, 0.075, 0, Math.PI * 1.6, 10); p.arc(IRON, (l * (k + 0.5)) / m, y + 0.36, 0.07, 0.092, 0.12, 0.145, Math.PI, Math.PI * 2.6, 9); } }); };
const gate18 = (q: Part): void => {
  const c = M, T = S18;
  archway(q, T, c, 2.1, 4.75, { rim: 0.3, d: 0.42, key: 0.5 }); for (const s of [-1, 1]) { bracket(q, T, c + s * 1.28, 2.75, 3.75, 0.3, 0.72, 0.34); q.box(T, c + s * 1.28 - 0.2, c + s * 1.28 + 0.2, -0.6, 2.7, 0.3, 0.44); q.detail(0.1, () => { for (let y = 0.2; y < 2.6; y += 0.6) q.box(T, c + s * 1.28 - 0.24, c + s * 1.28 + 0.24, y, y + 0.4, 0.44, 0.52, true); }); }
  for (const s of [-1, 1]) {
    const x = c + s * 1.95; q.box(T, x - 0.5, x + 0.5, -0.6, 0.95, 0.3, 0.98, true); q.box(T, x - 0.56, x + 0.56, 0.95, 1.1, 0.3, 1.04, true); q.box(T, x - 0.44, x + 0.44, 1.1, 1.35, 0.3, 0.92, true);
    // pillar that widens upwards, the giant over it, a cushion and a block under the balcony
    for (const k of [0, 1, 2, 3, 4]) { const y0 = 1.35 + k * 0.78, a = 0.3 + k * 0.034; q.box(T, x - a, x + a, y0, y0 + 0.78, 0.3, 0.72 + k * 0.03); } field(q, T, x - 0.2, x + 0.2, 1.6, 4.5, 0.84, 0.05);
    q.box(T, x - 0.5, x + 0.5, 4.95, 8.35, 0.3, 0.5); atlas(q, '#beb7a6', x, 4.45, 0.62, 3.72, s as 1 | -1); q.box(T, x - 0.56, x + 0.56, 8.06, 8.2, 0.3, 1.05, true); q.detail(0.1, () => { for (const k of [-1, 1]) q.arc(T, x + k * 0.5, 8.12, 0.04, 0.17, 0.95, 1.16, 0, Math.PI * 2, 10); for (let k = -3; k <= 3; k++) q.ball(T, [x + k * 0.12, 8.12, 1.06], [0.05, 0.06, 0.05], 5); }); q.box(T, x - 0.52, x + 0.52, 8.2, 8.72, 0.3, 1.1, true);
  }
  // balcony, swung in plan: out over the giants, back over the gate
  const plan: Pt2[] = [[c - 2.75, 0.3], [c - 2.7, 1.25], [c - 1.2, 1.35], [c - 0.6, 1.62], [c + 0.6, 1.62], [c + 1.2, 1.35], [c + 2.7, 1.25], [c + 2.75, 0.3]];
  for (let i = 0; i + 1 < plan.length; i++) { const [a, b] = [plan[i], plan[i + 1]]; q.on(a, b, (p, l) => { p.box(T, 0, l, 8.72, 8.88, -0.4, -0.08, true); p.box(T, -0.03, l + 0.03, 8.88, 9.1, -0.4, 0.04, true); }); q.quad(T, [a[0], 8.74, 0], [b[0], 8.74, 0], [b[0], 8.74, b[1] - 0.08], [a[0], 8.74, a[1] - 0.08]); q.quad(T, [a[0], 9.1, a[1]], [b[0], 9.1, b[1]], [b[0], 9.1, 0], [a[0], 9.1, 0]); const e = (v: Pt2): Pt2 => [v[0] + (v[0] < c ? 0.1 : -0.1), v[1] - 0.12]; q.on(e(a), e(b), (p, l) => belly(p, l, 9.1)); }
  for (const s of [-1, 1]) q.detail(0.1, () => { stucco(q, T, c + s * 1.0, 8.4, 0.5); swagged(q, T, c + s * 0.5, 0.8, 8.35, 0.16, 0.34); });
  q.box('metal#33322e', c - 0.45, c + 0.45, 5.35, 5.95, 0.42, 0.5, true); letters(q, '#ded9c8', 'PENSION', c, 5.65, 0.17, 0.51, 0.76, 0.004, true); for (const y of [5.25, 6.05]) q.detail(0.06, () => { for (const s of [-1, 1]) q.arc(IRON, c + s * 0.16, y, 0.07, 0.1, 0.44, 0.47, 0, Math.PI * 2, 9); });
};
const crown18 = (q: Part): void => {
  const c = M, T = S18; q.box(SLATE, 16.85, 22.75, 24.9, 28.72, -0.02, 0.04);
  // broken gable over the middle, a tall window under a bow between its halves
  for (const s of [-1, 1]) { const a = c + s * 2.65, b = c + s * 0.95; q.prism(T, s < 0 ? [[a, 24.95], [b, 24.95], [b, 26.1], [a, 25.15]] : [[b, 24.95], [a, 24.95], [a, 25.15], [b, 26.1]], 0, 0.4); q.prism(T, s < 0 ? [[a - 0.12, 25.1], [b, 26.05], [b, 26.32], [a - 0.12, 25.34]] : [[b, 26.05], [a + 0.12, 25.1], [a + 0.12, 25.34], [b, 26.32]], 0, 0.72); }
  q.box(T, c - 0.95, c + 0.95, 24.95, 27.9, -0.6, 0.36); q.pane({ x: c, w: 0.95, lo: 25.4, hi: 27.4, arch: true }, 0.37, SASH18, 2, 3, 0.06); q.arc(T, c, 26.92, 0.49, 0.68, 0.32, 0.5, 0, Math.PI, 12); for (const s of [-1, 1]) { pil(q, T, c + s * 0.82, 0.3, 24.95, 27.55, 0.56, {}); q.detail(0.1, () => stucco(q, T, c + s * 1.12, 26.6, 0.3)); }
  conch(q, T, c, 27.85, 1.2, 0.6, 0.76, 0.2); for (const s of [-1, 1]) q.box(T, c + s * 0.95 - 0.27, c + s * 0.95 + 0.27, 27.7, 27.92, -0.5, 0.76, true); q.detail(0.1, () => cartouche(q, T, c, 27.95, 0.85, 0.42));
};
const shop18 = (x: number, w: number, kind: NonNullable<Hole['kind']>, door = false, lo = 0.45): Hole => ({ x, w, lo: door ? 0.05 : lo, hi: 3.55, as: door ? 'glazed' : 'shop', kind, m: 'metal#2c2d2b', ring: 0 });
const main18: Side = {
  edges: [10], L: L18, x: X18, fore: [[M - 2.85, M + 2.85, 0.3]], rows: Object.fromEntries([2, 3, 4, 5].map((i) => [i, { bays: { 2: null, 11: null } }])),
  holes: [shop18(1.55, 1.5, 'restaurant'), { x: 4.3, w: 1.5, lo: -1, hi: 3.55, as: 'door', m: 'sash#26362b', light: 'glass', ring: 0 }, shop18(8.6, 3.5, 'cafe', false, 0.3), { x: 13.75, w: 1.35, lo: 0.95, hi: 3.4, as: 'sash', m: SASH18, ring: 0 }, { x: M, w: 2.1, lo: -1, hi: 4.75, arch: true, as: 'door', m: 'sash#2b2a26', light: 'glass', ring: 0, deep: 0.5 }, shop18(24.3, 1.3, 'art', true), shop18(27.6, 2.7, 'art'), { x: 31.1, w: 1.1, lo: 1.0, hi: 3.3, as: 'sash', m: SASH18, ring: 0 }, shop18(34.1, 2.6, 'generic2'), { x: 37.55, w: 1.3, lo: -1, hi: 3.5, as: 'door', m: 'sash#2f3a31', light: 'glass', ring: 0 }],
  draw: (q, L) => {
    const T = S18;
    // blocks at the jambs of the ground floor, band for the names of the shops
    for (const [x, w] of [[1.55, 1.5], [4.3, 1.5], [8.6, 3.5], [13.75, 1.35], [24.3, 1.3], [27.6, 2.7], [31.1, 1.1], [34.1, 2.6], [37.55, 1.3]] as const) { for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const e = x + s * (w / 2 + 0.03), o = k % 2 ? 0.2 : 0.4; q.box(G18, Math.min(e, e + s * o), Math.max(e, e + s * o), 0.65 + k * 0.76, 1.33 + k * 0.76, 0, 0.09, true); } q.box(G18, x - w / 2 - 0.3, x + w / 2 + 0.3, 3.62, 3.8, 0, 0.12, true); }
    letters(q, '#37342e', 'BAR FRANCIS', 10.9, 4.28, 0.46, 0.05, 4.6, 0.03, false); q.box('#aeb0ab', 25.4, 29.4, 4.02, 4.5, 0, 0.07, true); letters(q, '#3a3a38', 'KUNSTHANDEL', 27.6, 4.26, 0.26, 0.075, 2.8, 0.01, false);
    // first floor: blocks at the windows, keystones with a rosette, curls below
    for (const x of X18) { if (Math.abs(x - M) < 1) { q.on([x, 0.3], [x + 1, 0.3], (p) => { for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p.box(T, s * 0.58 - (k % 2 ? 0.1 : 0.14), s * 0.58 + (k % 2 ? 0.1 : 0.14), 5.95 + k * 0.52, 6.4 + k * 0.52, 0, 0.09, true); }); continue; } for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const e = x + s * 0.62, o = k % 2 ? 0.2 : 0.46; q.box(T, Math.min(e, e + s * o), Math.max(e, e + s * o), 5.92 + k * 0.54, 6.4 + k * 0.54, 0, 0.12, true); } q.prism(T, [[x - 0.17, 8.05], [x + 0.17, 8.05], [x + 0.24, 8.66], [x - 0.24, 8.66]], 0, 0.24); q.detail(0.1, () => { q.arc(T, x, 8.4, 0.05, 0.11, 0.24, 0.29, 0, Math.PI * 2, 9); for (const s of [-1, 1]) q.limb(T, [x + s * 0.25, 8.5, 0.05], [x + s * 0.85, 8.15, 0.05], 0.05, 0.03, 5); }); curls(q, x, 0.55, 5.3, 5.72); }
    // grooves of the two main storeys between the frames, hoods and fields
    for (const [i, x] of PLAIN.entries()) { swung(q, x, 0.92, 12.34, i % 5 === 0 || i % 5 === 4 ? 0.3 : 0.42); swung(q, x, 0.86, 16.24, 0.22); curls(q, x, 0.62, 13.3, 13.78); q.box(T, x - 0.88, x + 0.88, 20.52, 20.68, 0, 0.32, true); q.box(S18b, x - 0.76, x + 0.76, 20.2, 20.52, 0, 0.06); q.detail(0.1, () => { for (const s of [-1, 1]) { q.arc(T, x + s * 0.34, 20.36, 0.04, 0.1, 0.05, 0.1, 0, Math.PI * 1.7, 7); q.limb(T, [x + s * 0.42, 20.3, 0.07], [x + s * 0.7, 20.42, 0.06], 0.05, 0.02, 4); } q.prism(T, [[x - 0.12, 20.1], [x + 0.12, 20.1], [x + 0.18, 20.6], [x - 0.18, 20.6]], 0, 0.2); }); curls(q, x, 0.62, 20.95, 21.4); for (const s of [-1, 1]) { pil(q, T, x + s * 0.76, 0.18, 9.8, 12.2, 0.1, { base: false }); } curls(q, x, 0.62, 9.25, 9.7); }
    // twin windows of the middle with their shell, shields beside them, tall pilasters over the third floor
    q.on([0, 0.3], [L, 0.3], (p) => {
      swung(p, M, 1.7, 12.42, 0.75); swung(p, M, 1.5, 16.24, 0.34); for (const s of [-1, 1]) { swung(p, M + s * 0.72, 0.62, 20.14, 0.2); cartouche(p, T, M + s * 1.95, 15.1, 0.66, 0.06); p.detail(0.1, () => { p.ball(T, [M + s * 1.95, 15.95, 0.12], [0.14, 0.17, 0.1], 7); p.limb(T, [M + s * 1.95, 14.6, 0.08], [M + s * 1.95, 13.9, 0.05], 0.12, 0.03, 6); }); curls(p, M + s * 0.72, 0.56, 13.3, 13.78); curls(p, M + s * 0.72, 0.56, 20.95, 21.4); for (const x of [1.62, 2.4]) pil(p, T, M + s * x, 0.42, 17.5, 23.3, 0.16, { base: false }); p.detail(0.1, () => { for (const x of [1.62, 2.4]) { stucco(p, T, M + s * x, 23.35, 0.44); p.arc(T, M + s * x, 18.6, 0.07, 0.14, 0.16, 0.2, 0, Math.PI * 2, 10); p.limb(T, [M + s * x, 22.9, 0.18], [M + s * x, 21.5, 0.17], 0.08, 0.03, 5); } }); } for (const y of [9.8, 14.0]) p.box(T, M - 0.12, M + 0.12, y, y + 2.4, 0, 0.1, true);
    });
    for (const x of [2.85, 11.2, 13.8, 16.35, 23.2, 25.75, 28.35, 36.7]) { pil(q, T, x, 0.46, 17.5, 23.3, 0.13, { base: false }); q.detail(0.1, () => { stucco(q, T, x, 23.35, 0.42); q.arc(T, x, 18.6, 0.07, 0.14, 0.13, 0.17, 0, Math.PI * 2, 10); q.limb(T, [x, 22.95, 0.15], [x, 21.7, 0.14], 0.08, 0.03, 5); }); for (const s of [-1, 1]) bracket(q, T, x + s * 0.14, 23.6, 24.25, 0, 0.42, 0.16); }
    for (let i = 0; i < 14; i++) if (![2, 6, 7, 11].includes(i)) scrolls(q, T, X18[i] - 0.95, X18[i] + 0.95, 23.88, 0.36, 0.02); scrolls(q, T, M - 1.3, M + 1.3, 23.88, 0.36, 0.32); gate18(q); for (const c of BAYS) bay18(q, c); crown18(q); eaves(q, L, 24.92, 0.72, 0.4, -0.7, SLATE); pipe(q, 0.13, 24.0); pipe(q, L - 0.13, 24.0);
  },
};
export const Wh18 = house({
  key: 'wh18', house: 'r1570384', photos: ['commons:Weihburggasse 18-20.jpeg'], top: 24.9, foot: 4.9, wall: W18, trim: S18, base: G18, rough: W18, sashes: SASH18, ground: { course: 0, foot: [0.6, 0.08, '#938d7e'] },
  sides: [main18, { edges: [9], L: 3.0, x: [1.5], rows: { 1: { at: [] }, 2: { at: [] }, 3: { at: [] }, 4: { at: [] }, 5: { at: [] } } }],
  rows: plainRow([[4.9, 9.1, 5.95, 8.0], [9.1, 13.2, ...F18[0]], [13.2, 17.2, ...F18[1]], [17.2, 20.8, ...F18[2]], [20.8, 24.9, ...F18[3]]], { w: 1.2, frame: 0.14, sash: [2, 2] }, [{ face: 'bands', course: 0.54, frame: 0.05, w: 1.15 }, { face: 'bands', course: 0.42 }, { face: 'bands', course: 0.42 }, {}, {}]),
  members: [{ is: 'cornice', line: [0, 1], y: [4.75, 5.2], d: 0.36, under: 'none' }, { is: 'cornice', line: [0, 1], y: [8.72, 9.12], d: 0.4, under: 'none' }, { is: 'belt', line: [0], y: [13.05, 13.2], d: 0.12 }, { is: 'cornice', line: [0, 1], y: [16.95, 17.42], d: 0.42, under: 'none' }, { is: 'cornice', line: [0, 1], y: [24.2, 24.9], d: 0.7, under: 'none' }],
});

// ---------------------------------------------------------------- Weihburggasse 19: bare white plaster, few windows in grey painted frames

const W19: Mat = '#d6d6d2', G19: Mat = '#9c9fa1';
export const Wh19 = house({
  key: 'wh19', house: 'w185944296', photos: ['commons:Weihburggasse 21-IMG 1942a.jpg', 'commons:Haus-Weihburggasse 21-01.jpg'], top: 14.2, foot: 5.6, wall: W19, trim: G19, base: W19, sashes: 'sash#dcdad3', ground: { course: 0, foot: [1.25, 0.05, '#b0a99b'] },
  sides: [{ edges: [0], L: 11.33, x: [2.0, 6.2, 10.42], holes: [{ x: 1.75, w: 1.15, lo: -1, hi: 2.45, as: 'door', m: 'sash#4c463c', ring: 0.12 }], draw: (q, L) => {
    for (const x of [2.0, 6.2, 10.42]) { for (const s of [-1, 1]) { q.box(G19, x + s * 0.63 - 0.11, x + s * 0.63 + 0.11, 7.3, 9.75, 0, 0.035); q.box('#85888a', x + s * 0.755 - 0.015, x + s * 0.755 + 0.015, 7.28, 9.78, 0, 0.045); } q.box(G19, x - 0.74, x + 0.74, 9.55, 9.76, 0, 0.035); q.box(G19, x - 0.74, x + 0.74, 7.25, 7.5, 0, 0.05); }
    // behind the seam between ground floor and storey, else the sky shows through a hair's breadth
    q.box(W19, 0.1, L - 0.1, 5.4, 5.8, -0.07, -0.015);
    pipe(q, L - 0.12, 13.6); q.box('metal#4b4e50', 0, L, 13.75, 14.2, 0, 0.36, true); q.box('metal#5b5f61', 0, L, 14.12, 14.26, 0, 0.5, true);
  } }],
  rows: [{ y: [5.6, 14.2], lo: 7.55, hi: 9.5, w: 1.04, frame: 0, sill: false, sash: [2, 3] }], members: [],
});

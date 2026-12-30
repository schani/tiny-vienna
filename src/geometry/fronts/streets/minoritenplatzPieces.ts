import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, lattice, scroll } from '../../heroes/palaceKit';
import { leaf } from '../../heroes/ringOrnament';
import type { Pieces } from '../plan';
import { dormer, each, from, ground, leaves, letters, way, type Hole } from './herrengassePieces';
import { both, ledge, number, pipe } from './suedwestKit';

/** What only the palaces round the Minoritenplatz have. Each stands on the plane z = 0 of its front, metres from its left end. */

type V3 = [number, number, number];
const IRON: Mat = 'iron#1f2123';
/** small round bodies with few sides, softly shaded: there are hundreds of them under the eaves */
export const orb = (q: Part, m: Mat, c: V3, r: V3, seg = 6, rows = 4): void => q.curve(() => { const at = (i: number, j: number): V3 => { const v = (j / rows) * Math.PI, u = (i / seg) * 2 * Math.PI; return [c[0] + Math.sin(v) * Math.sin(u) * r[0], c[1] - Math.cos(v) * r[1], c[2] + Math.sin(v) * Math.cos(u) * r[2]]; }; for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { if (j) q.tri(m, at(i, j), at(i + 1, j), at(i + 1, j + 1)); if (j < rows - 1) q.tri(m, at(i, j), at(i + 1, j + 1), at(i, j + 1)); } });
export const tube = (q: Part, m: Mat, a: V3, b: V3, r: number, e: number, n = 5): void => { const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), t: V3 = [d[0] / l, d[1] / l, d[2] / l], u0: V3 = Math.abs(t[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1], X: V3 = [u0[1] * t[2] - u0[2] * t[1], u0[2] * t[0] - u0[0] * t[2], u0[0] * t[1] - u0[1] * t[0]], k = Math.hypot(...X), x: V3 = [X[0] / k, X[1] / k, X[2] / k], y: V3 = [t[1] * x[2] - t[2] * x[1], t[2] * x[0] - t[0] * x[2], t[0] * x[1] - t[1] * x[0]], at = (p: V3, R: number, i: number): V3 => { const w = (i / n) * 2 * Math.PI, [c, s] = [Math.cos(w) * R, Math.sin(w) * R]; return [p[0] + x[0] * c + y[0] * s, p[1] + x[1] * c + y[1] * s, p[2] + x[2] * c + y[2] * s]; }; q.curve(() => { for (let i = 0; i < n; i++) q.quad(m, at(a, r, i), at(a, r, i + 1), at(b, e, i + 1), at(b, e, i)); }); };

// ---------------------------------------------------------------- Palais Starhemberg: the same axis goes round all four sides

export const STA = { wall: '#d3ccbe', trim: '#d6cfc1', rough: '#cbc3b4', foot: '#bdb4a3', sash: 'sash#a3a9ae' } as const;
export interface Wing { length: number; axes: number[]; portal?: 'eagle' | 'scrolls'; pipes: number[]; dormers?: number[]; wide?: number[]; plate?: Array<[number, string, string]>; flags?: number[]; ground: [number, number] }
const even = (length: number, n: number, pad: number): number[] => Array.from({ length: n }, (_, i) => pad + (i * (length - 2 * pad)) / (n - 1));
export const STARHEMBERG: Record<'Bank' | 'Abraham' | 'Square' | 'Petrarca', Wing> = {
  Bank: { length: 55.47, axes: even(55.47, 13, 3.0), portal: 'scrolls', pipes: [10.5], ground: [-0.4, 0.49], wide: [1.6, 4.6, 7.6, 10.4], plate: [[0.75, 'Bank-', 'gasse'], [54.7, 'Bank-', 'gasse']] },
  Abraham: { length: 36.47, axes: even(36.47, 8, 2.65), pipes: [0.5, 6.5], ground: [0.49, 0.28], plate: [[0.75, 'Abraham a Sancta-', 'Clara-Gasse']] },
  Square: { length: 55.0, axes: even(55.0, 13, 3.0), portal: 'eagle', pipes: [2.5], ground: [0.28, -0.94], dormers: [2, 4, 6, 8, 10], plate: [[54.2, 'Minoriten-', 'Platz']], flags: [4.5, 7.5] },
  Petrarca: { length: 40.76, axes: even(40.76, 9, 2.62), pipes: [0.36, 7.64], ground: [-0.94, -0.4], plate: [[0.75, 'Petrarca-', 'gasse'], [40.0, 'Petrarca-', 'gasse']] },
};
const STRIP = 0.68;
/** middles of the giant pilasters, the two on the corners first and last */
const strips = (w: Wing): number[] => [STRIP + 0.02, ...w.axes.slice(1).map((x, i) => (x + w.axes[i]) / 2), w.length - STRIP - 0.02];

/** frame with ears, frieze and broken round gable with a basket between its halves; y: top of the window */
const METAL: Mat = 'metal#77726a';
const crown = (t: Part, m: Mat, h: number, lo: number, y: number): void => {
  panel(t, m, -h - 0.24, h + 0.24, lo, y + 0.24, 0, 0.24, 0.07); ledge(t, m, h + 0.42, lo, 0.3);
  t.box(m, -h - 0.4, h + 0.4, y + 0.2, y + 0.72, 0, 0.09);
  for (const s of both) { t.box(m, s * (h + 0.22) - 0.17, s * (h + 0.22) + 0.17, y + 0.3, y + 0.68, 0.09, 0.24); t.box(m, s * (h + 0.33) - 0.08, s * (h + 0.33) + 0.08, y - 0.55, y + 0.3, 0, 0.08); }
  const e = h + 0.56, f = y + 0.72, d = 0.45; t.run([[-e, 0], [e, 0]], [[0, f], [d * 0.5, f + 0.05], [d * 0.92, f + 0.12], [d, f + 0.24], [0, f + 0.28]], m);
  const g = f + 0.24, rise = 0.74, R = (e * e + rise * rise) / (2 * rise), n = 3, P = (x: number, r: number): Pt2 => { const a = Math.asin(x / R); return [Math.sin(a) * r, g + rise - R + Math.cos(a) * r]; };
  for (const s of both) {
    const xs = Array.from({ length: n + 1 }, (_, i) => e + 0.02 - (i * (e - 0.38)) / n), way = (o: Pt2[]): Pt2[] => (s > 0 ? o.map(([x, v]): Pt2 => [x, v]) : o.map(([x, v]): Pt2 => [-x, v]).reverse());
    for (let i = 0; i < n; i++) { const [a, b] = [xs[i], xs[i + 1]], z = d + 0.05; t.prism(m, way([P(a, R - 0.2), P(a, R + 0.05), P(b, R + 0.05), P(b, R - 0.2)]), 0, z); const [p, u, v, o] = way([P(a, R + 0.02), P(a, R + 0.065), P(b, R + 0.065), P(b, R + 0.02)]), hi = s > 0 ? [u, v] : [v, u].reverse(), L = hi[0][0] < hi[1][0] ? hi : [hi[1], hi[0]]; t.quad(METAL, [L[0][0], L[0][1], z + 0.03], [L[1][0], L[1][1], z + 0.03], [L[1][0], L[1][1], 0], [L[0][0], L[0][1], 0]); const q = [p, o].sort((A, B) => A[0] - B[0]); t.quad(METAL, [q[0][0], q[0][1], z + 0.03], [q[1][0], q[1][1], z + 0.03], [L[1][0], L[1][1], z + 0.03], [L[0][0], L[0][1], z + 0.03]); }
    t.prism(m, way([[e, g], ...xs.map((x): Pt2 => P(x, R - 0.2)).filter(([, v]) => v > g), [0.4, g]]), 0, 0.1);
    t.box(m, s * 0.98 - 0.08, s * 0.98 + 0.08, g + 0.3, g + 0.74, 0, 0.24); orb(t, m, [s * 0.98, g + 0.85, 0.13], [0.13, 0.13, 0.13], 6, 3);
    leaf(t, m, [s * 0.14, g + 0.03], [s * 0.52, g + 0.16], 0.28, 0.26, 0.14, s * 0.08, true);
  }
  t.prism(m, [[-0.3, g], [0.3, g], [0.17, g + 0.42], [0.25, g + 0.64], [-0.25, g + 0.64], [-0.17, g + 0.42]], 0, 0.32); orb(t, m, [0, g + 0.24, 0.33], [0.17, 0.21, 0.12], 6, 4); t.box(m, -0.28, 0.28, g + 0.64, g + 0.74, 0, 0.42); t.box(m, -0.09, 0.09, g + 0.74, g + 0.87, 0.05, 0.27); orb(t, m, [0, g + 1.0, 0.16], [0.17, 0.17, 0.17], 7, 4);
};
const axis = (t: Part): void => {
  const m = STA.trim;
  for (const [a, b, y0, y1] of [[-0.95, 0.95, 11.05, 11.72], [-0.95, 0.95, 16.5, 16.95]]) panel(t, m, a, b, y0, y1, 0, 0.09, 0.05);
  crown(t, m, 0.8, 6.25, 8.95); crown(t, m, 0.77, 12.05, 14.65);
  panel(t, m, -0.96, 0.96, 17.42, 18.86, 0, 0.16, 0.08); for (const s of both) panel(t, m, s * 0.82 - 0.42, s * 0.82 + 0.42, 19.35, 19.85, 0, 0.06, 0.05);
  scroll(t, m, 0, 18.95, 20.28, 0, 0.72, 0.52); t.box(m, -0.36, 0.36, 20.26, 20.42, 0, 0.84); t.detail(0.09, () => orb(t, m, [0, 19.95, 0.64], [0.15, 0.2, 0.12]));
};
/** child that stands on a small shield under the bracket of the eaves; s: the side of its bent leg */
const putto = (t: Part, m: Mat, s: 1 | -1): void => t.detail(0.07, () => {
  const L = (a: V3, b: V3, r: number, e: number): void => tube(t, m, [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], r, e), y = 17.42;
  L([-0.09, y, 0.2], [-0.1, y + 0.28, 0.24], 0.06, 0.075); L([-0.1, y + 0.28, 0.24], [-0.06, y + 0.56, 0.22], 0.08, 0.11); L([0.16, y + 0.06, 0.16], [0.17, y + 0.32, 0.32], 0.055, 0.075); L([0.17, y + 0.32, 0.32], [0.05, y + 0.56, 0.22], 0.08, 0.11);
  orb(t, m, [0, y + 0.72, 0.23], [0.17, 0.22, 0.14]); orb(t, m, [0, y + 0.94, 0.22], [0.16, 0.13, 0.12]); orb(t, m, [0.02 * s, y + 1.2, 0.25], [0.125, 0.145, 0.13], 7); L([-0.15, y + 0.98, 0.22], [-0.26, y + 0.72, 0.24], 0.055, 0.045); L([-0.26, y + 0.72, 0.24], [-0.1, y + 0.58, 0.36], 0.045, 0.035); L([0.15, y + 0.98, 0.22], [0.25, y + 1.2, 0.2], 0.055, 0.045); L([0.25, y + 1.2, 0.2], [0.12, y + 1.42, 0.24], 0.045, 0.035); L([-0.17, y + 0.52, 0.3], [0.2, y + 0.62, 0.28], 0.05, 0.05);
});
const strip = (s: 1 | -1) => (t: Part): void => {
  const m = STA.trim, w = STRIP; t.box(STA.wall, -w, w, 6.3, 17.05, 0, 0.17); t.box(m, -w - 0.07, w + 0.07, 5.62, 6.24, 0, 0.27); t.run([[-w - 0.07, 0], [-w - 0.07, 0.27], [w + 0.07, 0.27], [w + 0.07, 0]], [[0, 6.2], [0.05, 6.24], [0.04, 6.3], [-0.06, 6.38]], m);
  t.box(STA.wall, -w + 0.04, w - 0.04, 17.2, 20.42, 0, 0.14); t.box(m, -0.42, 0.42, 17.4, 18.9, 0.14, 0.18); scroll(t, m, 0, 18.93, 20.28, 0.09, 0.88, 0.64); t.box(m, -0.43, 0.43, 20.26, 20.42, 0, 1.06); t.detail(0.09, () => { orb(t, m, [0, 19.95, 0.86], [0.13, 0.18, 0.1]); leaf(t, m, [0, 19.1], [0, 19.6], 0.36, 0.52, 0.1, 0, true); });
  t.prism(m, [[-0.1, 16.62], [0.1, 16.62], [0.24, 16.95], [0.3, 17.36], [-0.3, 17.36], [-0.24, 16.95]], 0.1, 0.4); putto(t, m, s);
};
/** courses in pairs of a rough and a smooth one; `gap`: half the width that a portal takes */
const courses = (q: Part, w: Wing, mid: number, gap: number): void => {
  const S = strips(w), y = (k: number): number => 1.0 + k * 0.42, rough = STA.rough, wall = STA.wall;
  const row = (x0: number, x1: number, k: number, z: number): void => { if (x1 - x0 < 0.06) return; const r = k % 2 === 0, d = r ? 0.13 : 0, [a, b] = [y(k) + 0.01, y(k + 1) - 0.01]; if (r) q.box(rough, x0, x1, a, b, 0, z + d, false, 0.97); const n = Math.floor((x1 - x0) / 1.2); for (let i = 1; i <= n; i++) { const x = x0 + ((i - (k % 2) * 0.5) * (x1 - x0)) / n; if (x > x0 + 0.1 && x < x1 - 0.1) q.flat('#a59c8b', x - 0.012, x + 0.012, a, b, z + d + 0.003); } };
  for (const x of S) { if (Math.abs(x - mid) < gap) continue; q.box(wall, x - STRIP, x + STRIP, 0.98, 5.62, 0, 0.13); for (let k = 0; k < 11; k++) row(x - STRIP - 0.03, x + STRIP + 0.03, k, 0.13); q.box(STA.foot, x - STRIP - 0.09, x + STRIP + 0.09, -1, 0.98, 0, 0.32); }
  for (const [i, x] of w.axes.entries()) { const a = S[i] + STRIP + 0.03, b = S[i + 1] - STRIP - 0.03; for (let k = 0; k < 11; k++) { const mm = (y(k) + y(k + 1)) / 2, cut = Math.abs(x - mid) < gap ? gap : (mm > 2.68 && mm < 4.42) || mm < 1.6 ? 1.06 : 0; if (cut) { row(a, x - cut, k, 0); row(x + cut, b, k, 0); } else row(a, b, k, 0); } }
};
/** eagle of the republic with spread wings, about 1.5 high */
const eagle = (q: Part, x: number, y: number, z: number): void => {
  const m: Mat = 'metal#23282a', t = new Part(); t.ball(m, [0, 0.62, 0.05], [0.2, 0.36, 0.14], 9); t.limb(m, [0, 0.85, 0.1], [-0.01, 1.2, 0.16], 0.13, 0.09, 7); t.ball(m, [-0.02, 1.27, 0.18], [0.11, 0.1, 0.1], 8); t.limb(m, [-0.1, 1.27, 0.2], [-0.24, 1.2, 0.2], 0.05, 0.012, 5); for (let k = -1; k < 2; k++) t.box(m, k * 0.07 - 0.025, k * 0.07 + 0.025, 1.34, 1.46, 0.13, 0.2); t.box(m, -0.1, 0.1, 1.33, 1.38, 0.1, 0.22);
  t.prism(m, [[-0.17, 0.9], [-0.17, 0.62], [0, 0.42], [0.17, 0.62], [0.17, 0.9]], 0.16, 0.23);
  for (const s of both) { t.limb(m, [s * 0.14, 0.82, 0.06], [s * 0.42, 1.0, 0.08], 0.1, 0.07, 6); for (let k = 0; k < 7; k++) { const a = 1.12 - k * 0.3, c: Pt2 = [s * (0.36 - k * 0.02), 0.95 - k * 0.07]; leaf(t, m, c, [c[0] + s * Math.cos(a) * 0.46, c[1] + Math.sin(a) * 0.46], 0.3, 0.04 + (k % 2) * 0.02, 0.07, s * 0.05, true); } t.limb(m, [s * 0.12, 0.36, 0.08], [s * 0.3, 0.12, 0.12], 0.07, 0.04, 5); for (const e of [-1, 0, 1]) t.limb(m, [s * 0.3, 0.12, 0.12], [s * 0.34 + e * 0.07, 0.0, 0.16], 0.03, 0.01, 4); }
  for (let k = -2; k < 3; k++) leaf(t, m, [k * 0.04, 0.32], [k * 0.13, -0.14 + Math.abs(k) * 0.05], 0.15, 0.03, 0.06, 0, true); q.add(t, x, y, z);
};
const eaglePortal = (q: Part, C: number): void => {
  const t = new Part(), m: Mat = '#c9c1b2', a = 1.05, spring = 3.4, r = 0.3, n = 12, z = 0.12;
  const P = (k: number, R: number): Pt2 => { const u = (Math.PI * k) / n; return [Math.cos(u) * R, spring + Math.sin(u) * R]; };
  // wall of the portal in blocks round the arch
  for (let k = 0; k < n; k++) t.prism(m, [P(k, a), P(k, 1.5), P(k + 1, 1.5), P(k + 1, a)], 0, z + (k % 2 ? 0.05 : 0.08)); for (const s of both) { for (let k = 0; k < 7; k++) t.box(m, s * 1.6 - 0.55, s * 1.6 + 0.55, 0.95 + k * 0.42, 1.34 + k * 0.42, 0, z + (k % 2 ? 0 : 0.05)); t.box(m, s * 1.75 - 0.42, s * 1.75 + 0.42, 3.4, 5.7, 0, z); }
  t.box(m, -1.4, 1.4, 4.88, 5.9, 0, z); t.box(m, -0.62, 0.62, 4.42, 4.9, 0, z + 0.05); panel(t, m, -1.15, 1.15, 5.5, 5.82, z, 0.06, 0.04);
  for (const s of both) {
    const c = s * 1.68; t.box(STA.foot, c - 0.44, c + 0.44, -1, 0.98, 0, 0.62); t.box(m, c - 0.4, c + 0.4, 0.98, 1.1, 0, 0.6);
    for (let k = 0; k < 7; k++) { const y = 1.1 + k * 0.405, R = k % 2 ? r : r + 0.055; t.lathe(m, [[R - 0.02, y], [R, y + 0.03], [R, y + 0.375], [R - 0.02, y + 0.405]], c, 0.26, 12); }
    t.box(m, c - 0.42, c + 0.42, 3.93, 4.08, 0, 0.66); t.box(m, c - 0.33, c + 0.33, 4.08, 4.62, 0, 0.55); panel(t, m, c - 0.24, c + 0.24, 4.16, 4.54, 0.55, 0.06, 0.04); t.run([[c - 0.36, 0], [c - 0.36, 0.56], [c + 0.36, 0.56], [c + 0.36, 0]], [[0, 4.6], [0.08, 4.64], [0.14, 4.76], [0.28, 4.82], [0.3, 4.98], [-0.2, 5.02]], m);
    const o = (u: number): Pt2 => [2.36 - u * 1.42, 5.0 + 1.02 * Math.sin(u * 1.42)], w = (p: Pt2[]): Pt2[] => (s > 0 ? p : p.map(([x, y]): Pt2 => [-x, y]).reverse());
    for (let i = 0; i < 6; i++) { const [p0, p1] = [o(i / 6), o((i + 1) / 6)]; t.prism(m, w([p0, [p0[0] + 0.05, p0[1] + 0.2], [p1[0] + 0.05, p1[1] + 0.2], p1]), 0, 0.84); t.prism(m, w([[p0[0], Math.max(4.98, p0[1] - 0.22)], p0, p1, [p1[0], Math.max(4.98, p1[1] - 0.22)]]), 0, 0.62); t.prism(m, w([[p0[0], 4.98], p0, p1, [p1[0], 4.98]]), 0, 0.3); }
  }
  eagle(t, 0, 4.42, 0.24); number(t, 0.95, 4.72, '5', '#dcdad2', 0.13); t.text('#30343a', '5', 0.95, 4.66, 0.13, 0.165, 0, 6.4, true);
  { const e = new Part(); way(e, 0, a * 2, spring + 0.36, -0.3, -8, { m: '#b7b0a2' }); t.add(e, 0, -0.36, 0); } q.add(t, C, 0, 0);
  for (const [s, l] of [[-1, ['BUNDESMINISTERIUM', 'FÜR BILDUNG']], [1, ['BUNDESMINISTERIUM', 'FÜR BILDUNG, WISSENSCHAFT UND FORSCHUNG']]] as Array<[number, string[]]>) { const x = C + s * 3.75; q.box('#cfc8ba', x - 0.95, x + 0.95, 1.95, 2.36, 0, 0.16); for (const [i, v] of l.entries()) i ? q.detail(0.03, () => q.text('#3a3732', v, x, 2.02, 0.09, 0.162, 0, v.length > 15 ? 3.2 : 6.4, true)) : letters(q, '#3a3732', v, x, 2.24, 0.13, 0.162, 1.75, 0.012, true); }
};
const scrollPortal = (q: Part, C: number): void => {
  const t = new Part(), m: Mat = '#cbc3b3', a = 1.25; for (const s of both) {
    const c = s * 1.72; t.box(STA.foot, c - 0.5, c + 0.5, -1, 1.0, 0, 0.5); t.box(m, c - 0.42, c + 0.42, 1.0, 5.2, 0, 0.32); t.box(m, c - 0.47, c + 0.47, 1.0, 1.14, 0, 0.4); t.box(m, s * 1.34 - 0.1, s * 1.34 + 0.1, 1.0, 4.95, 0, 0.18);
    for (let k = 0; k < 4; k++) t.box(m, c - 0.33 + k * 0.18, c - 0.23 + k * 0.18, 3.0, 4.0, 0.32, 0.36); t.box(m, c - 0.45, c + 0.45, 3.86, 4.0, 0, 0.42); scroll(t, m, c, 4.02, 5.28, 0.3, 0.42, 0.62);
    t.box(m, c - 0.4, c + 0.4, 5.28, 5.5, 0, 0.7);
  }
  t.box(m, -a - 0.2, a + 0.2, 4.55, 5.4, 0, 0.16); panel(t, m, -1.0, 1.0, 4.98, 5.34, 0.16, 0.07, 0.05); t.prism(m, [[-0.62, 4.48], [0.62, 4.48], [0.75, 4.95], [-0.75, 4.95]], 0.1, 0.3);
  const path: Pt2[] = [[-2.22, 0], [-2.22, 0.66], [-1.24, 0.66], [-1.24, 0.3], [1.24, 0.3], [1.24, 0.66], [2.22, 0.66], [2.22, 0]]; t.run(path, [[0, 5.36], [0.05, 5.42], [0.06, 5.6], [0.18, 5.72], [0.2, 5.86], [0.28, 5.94], [0.28, 6.02], [-0.3, 6.1]], m); t.volume(path, 5.38, 6.08, m, m);
  leaves(t, 'sash#3b3029', 0, a * 2, -0.05, 4.5, -0.28); number(t, 0, 4.62, '5-7', '#d8d6cf', 0.3); t.text('#30343a', '5-7', 0, 4.56, 0.12, 0.335, 0, 6.4, true); q.add(t, C, 0, 0);
};
const plateOf = (q: Part, x: number, a: string, b: string): void => { q.box('#d9d8d2', x - 0.46, x + 0.46, 3.62, 4.12, 0.13, 0.275); panel(q, '#9b4b49', x - 0.44, x + 0.44, 3.64, 4.1, 0.275, 0.025, 0.005); letters(q, '#2c2c2d', a, x, 3.94, 0.17, 0.277, 0.78, 0.003, true); letters(q, '#2c2c2d', b, x, 3.74, 0.11, 0.277, 0.7, 0.003, true); };
const wing = (w: Wing) => from((q) => {
  const { length: L, axes: X } = w, foot = (x: number): number => Math.min(0.82, w.ground[0] + ((w.ground[1] - w.ground[0]) * x) / L + 0.4), S = strips(w), k = Math.floor(X.length / 2), C = w.portal ? X[k] : -99, gap = w.portal ? 2.2 : 0, rest = X.filter((x) => x !== C);
  const gate: Hole[] = w.portal === 'eagle' ? [{ x: C, w: 2.1, lo: -1, hi: 4.45, arch: true, as: 'none', open: true }] : w.portal ? [{ x: C, w: 2.5, lo: -1, hi: 4.5, as: 'none', open: true }] : [];
  ground(q, { length: L, top: 5.62, wall: STA.wall, trim: STA.trim, course: 0, holes: [...gate, ...rest.flatMap((x): Hole[] => [{ x, w: 1.7, lo: 2.85, hi: 4.2, as: 'sash', m: STA.sash, cols: 2, rows: 2, ring: 0.2, out: 0.06 }, { x, w: 1.65, lo: foot(x), hi: 1.3, as: 'slot' }])] });
  each(q, 'starhemberg low', rest, (t) => { ledge(t, STA.trim, 1.05, 2.85, 0.24); t.box(STA.foot, -1.03, 1.03, 1.3, 1.58, 0, 0.12); });
  for (const x of rest) { for (const s of both) q.box(STA.foot, x + s * 0.93 - 0.1, x + s * 0.93 + 0.1, foot(x) - 0.05, 1.3, 0, 0.12); q.box(STA.foot, x - 1.03, x + 1.03, -1.2, foot(x) - 0.02, 0, 0.15); lattice(q, IRON, x - 0.82, x + 0.82, foot(x), 1.3, -0.08, 5); }
  courses(q, w, C, gap); q.box(STA.trim, 0, L, 5.58, 5.68, 0, 0.15);
  each(q, 'starhemberg axis', X, axis); each(q, 'starhemberg strip a', S.filter((_, i) => i % 2 === 0), strip(1)); each(q, 'starhemberg strip b', S.filter((_, i) => i % 2 === 1), strip(-1));
  const belt = S.flatMap((x): Pt2[] => [[Math.max(0, x - STRIP - 0.02), 0], [Math.max(0, x - STRIP - 0.02), 0.17], [Math.min(L, x + STRIP + 0.02), 0.17], [Math.min(L, x + STRIP + 0.02), 0]]).slice(1, -1); q.run(belt, [[0, 17.02], [0.05, 17.05], [0.09, 17.14], [0.2, 17.2], [0.2, 17.29], [0, 17.36]], STA.trim);
  // the corner itself: what stands out goes on round it as far as the next front begins
  for (const [m, d, y0, y1] of [[STA.foot, 0.32, -1, 0.98], [STA.wall, 0.13, 0.98, 5.62], [STA.trim, 0.27, 5.62, 6.24], [STA.wall, 0.17, 6.24, 17.05], [STA.trim, 0.3, 17.1, 17.3], [STA.wall, 0.14, 17.2, 20.42], ...Array.from({ length: 6 }, (_, k): [Mat, number, number, number] => [STA.rough, 0.26, 1.01 + k * 0.84, 1.41 + k * 0.84])] as Array<[Mat, number, number, number]>) q.box(m, -d, 0.1, y0, y1, -0.1, d - 0.002);
  if (w.portal === 'eagle') eaglePortal(q, C); else if (w.portal) scrollPortal(q, C);
  const at = (i: number): number => X[Math.floor(i)] + (i % 1) * (X[1] - X[0]);
  for (const i of w.pipes) pipe(q, at(i) + 0.62, 20.6, 0.38, 'metal#3a3330');
  for (const i of w.dormers ?? []) { const t = new Part(); dormer(t, { w: 1.45, h: 1.55, back: 3.2, wall: 'metal#8d959b', roof: 'metal#858d93', sash: 'sash#dddfde', gable: 0.6, rows: 2 }); q.add(t, X[i], 22.35, -0.85); }
  for (const i of w.wide ?? []) { const t = new Part(), h = 2.5; t.box('metal#8b8f90', -h, h, -0.6, 1.5, -3.4, 0); for (let j = 0; j < 4; j++) t.pane({ x: -h + 0.7 + j * 1.2, w: 0.98, lo: 0.2, hi: 1.25 }, 0.02, 'sash#d6d7d4', 2, 0, 0.06, '#33424a'); t.box('metal#9aa0a2', -h - 0.12, h + 0.12, 1.5, 1.62, -3.4, 0.16); q.add(t, at(i), 22.35, -0.9); }
  for (const [x, a, b] of w.plate ?? []) plateOf(q, x, a, b);
  for (const i of w.flags ?? []) { const x = at(i); q.detail(0.04, () => { q.box(IRON, x - 0.05, x + 0.05, 12.3, 13.9, 0.12, 0.16); q.limb(IRON, [x, 12.45, 0.16], [x, 14.1, 1.5], 0.035, 0.025, 6); q.limb(IRON, [x, 13.75, 0.16], [x, 13.75, 1.2], 0.02, 0.02, 5); for (let j = 0; j < 3; j++) q.on([x - 0.01, 0.16], [x - 0.01, 1.2], (t) => t.arc(IRON, 0.25 + j * 0.27, 13.45 - j * -0.09, 0.09, 0.12, 0, 0.02, 0, Math.PI * 2, 10)); }); }
});

export const minoriten: Pieces = Object.fromEntries(Object.entries(STARHEMBERG).map(([k, w]) => [`minoritenStarhemberg${k}`, wing(w)]));

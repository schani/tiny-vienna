import type { Pt2 } from '../../../types';
import { crownedShield } from '../../heroes/edgeKit';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll, shell } from '../../heroes/palaceKit';
import { blocks } from '../../landmarks/palais-ephrussi/kit';
import { festoon, leaf, mask, rosette } from '../../heroes/ringOrnament';
import type { Pieces } from '../plan';
import { tendrils } from './bankgassePieces';
import { GLASS, each, from, ground, letters, type Hole } from './herrengassePieces';
import { both, bowOf, gabled, hung, ledge, number, plate, rocaille, shelf, wave } from './suedwestKit';

/** Teinfaltstraße 7 on the corner of the Rosengasse: pairs of arched windows, over the corner door a bay of three storeys. */

type V3 = [number, number, number];
export const T7 = { wall: '#d0cec7', low: '#aeaa9e', trim: '#b7b3a6', foot: '#77746c', sash: 'sash#54342a', long: 23.47, rose: 25.27, corner: 3.1, axes: [2.65, 7.4, 11.735, 16.07, 20.82], pairs: [2.65, 7.64, 12.64, 17.63, 22.62] } as const;
const m: Mat = T7.trim;
const H = 1.02, P = 0.3, W1 = (2 * H - P) / 2, A = (W1 + P) / 2;
/** arches, posts and imposts of a pair of windows (or of one) from lo to hi */
const arches = (t: Part, X: readonly number[], w: number, lo: number, hi: number, d = 0.12): void => {
  const y = hi - w / 2, E = Math.max(...X.map(Math.abs)) + w / 2; for (const x of X) { t.arc(m, x, y, w / 2, w / 2 + 0.13, 0, d, 0, Math.PI, 12); t.box(T7.sash, x - w / 2, x + w / 2, y - 0.05, y + 0.05, -0.24, -0.13); }
  for (const x of [-E - 0.13, ...(X.length > 1 ? [0] : []), E + 0.13]) { t.box(m, x - 0.13, x + 0.13, lo, y - 0.08, 0, d); t.box(m, x - 0.18, x + 0.18, y - 0.1, y + 0.05, 0, d + 0.07); t.box(m, x - 0.16, x + 0.16, lo, lo + 0.2, 0, d + 0.05); }
};
const drop = (t: Part, x: number, y: number, z: number, s = 1): void => t.detail(0.07, () => { rosette(t, m, x, y, z, 0.08 * s); leaf(t, m, [x, y - 0.05], [x, y - 0.5 * s], 0.16 * s, z, 0.05, 0, true); });
const mezz = (X: readonly number[], w: number) => (t: Part): void => {
  arches(t, X, w, 4.72, 6.9); ledge(t, m, 1.38, 4.7, 0.2); plate(t, '#c9c7c0', -1.3, 1.3, 4.0, 4.46, 0.05);
  // arch of wedges that spans both, a cartouche between them
  const y = 5.72, r = 1.5, n = 11; for (let k = 0; k < n; k++) { const a = Math.PI * (0.1 + (0.8 * k) / n), b = Math.PI * (0.1 + (0.8 * (k + 1)) / n) - 0.02, big = k === 5 ? 0.12 : 0; t.prism(k === 5 ? m : T7.low, [[Math.cos(a) * r, y + Math.sin(a) * r], [Math.cos(a) * (r + 0.42 + big), y + Math.sin(a) * (r + 0.42 + big)], [Math.cos(b) * (r + 0.42 + big), y + Math.sin(b) * (r + 0.42 + big)], [Math.cos(b) * r, y + Math.sin(b) * r]], 0, 0.07 + big); }
  t.detail(0.08, () => { t.ball(m, [0, 6.86, 0.06], [0.13, 0.19, 0.07], 8); for (const s of both) { leaf(t, m, [s * 0.1, 6.95], [s * 0.62, 7.0], 0.2, 0.03, 0.06, s * 0.09, true); leaf(t, m, [s * 0.06, 6.7], [s * 0.14, 6.4], 0.13, 0.05, 0.05, 0, true); } });
};
const first = (X: readonly number[], w: number) => (t: Part): void => {
  arches(t, X, w, 9.6, 12.15, 0.14); const E = Math.max(...X.map(Math.abs)) + w / 2 + 0.13; for (const x of [-E, ...(X.length > 1 ? [0] : []), E]) { t.box(m, x - 0.15, x + 0.15, 11.8, 12.62, 0, 0.12); t.box(m, x - 0.2, x + 0.2, 8.78, 9.5, 0, 0.16); drop(t, x, 11.5, 0.14); drop(t, x, 12.5, 0.13, 0.7); }
  t.box(m, -E - 0.12, E + 0.12, 12.24, 12.62, 0, 0.05); rocaille(t, m, E * 0.7, 12.42, 0.34, 0.05); for (const x of X) { plate(t, m, x - 0.36, x + 0.36, 8.92, 9.42, 0.06); t.detail(0.07, () => rosette(t, m, x, 9.17, 0.06, 0.13)); } ledge(t, m, E + 0.26, 9.6, 0.2); shelf(t, m, E + 0.42, 13.18, 0.36, 0.34); t.box(m, -E - 0.12, E + 0.12, 12.6, 12.9, 0, 0.12); t.detail(0.05, () => { for (let k = 0; k < 14; k++) t.box(m, -E + (k * 2 * E) / 14, -E + 0.09 + (k * 2 * E) / 14, 12.76, 12.86, 0.12, 0.2); });
};
const second = (X: readonly number[], w: number) => (t: Part): void => {
  arches(t, X, w, 13.95, 16.35); const E = Math.max(...X.map(Math.abs)) + w / 2 + 0.13; t.box(m, -E - 0.14, E + 0.14, 13.2, 13.78, 0, 0.12); t.detail(0.08, () => rocaille(t, m, E * 0.75, 13.5, 0.34, 0.12, false)); ledge(t, m, E + 0.28, 13.95, 0.24);
  for (const s of both) { t.box(m, s * E - 0.14, s * E + 0.14, 16.1, 17.02, 0, 0.13); drop(t, s * E, 16.85, 0.13); } t.box(m, -E, E, 16.44, 17.05, 0, 0.04); wave(t, m, E + 0.36, 17.02, 0.36, bowOf(0.52, 0.72), 0.22, 18); t.prism(m, Array.from({ length: 13 }, (_, i): Pt2 => { const u = 1 - i / 6; return [u * E, 17.03 + bowOf(0.52, 0.72)(u)]; }).concat([[-E, 16.95], [E, 16.95]]), 0, 0.06); t.detail(0.08, () => { t.ball(m, [0, 17.0, 0.08], [0.2, 0.27, 0.08], 9); shell(t, m, 0, 17.32, 0.08, 0.17); for (const s of both) leaf(t, m, [s * 0.2, 16.9], [s * 0.7, 16.8], 0.24, 0.05, 0.07, s * 0.1, true); });
};
const third = (X: readonly number[], w: number) => (t: Part): void => {
  const E = Math.max(...X.map(Math.abs)) + w / 2 + 0.13; for (const x of X) panel(t, m, x - w / 2 - 0.1, x + w / 2 + 0.1, 18.3, 20.42, 0, 0.1, 0.06); for (const x of [-E - 0.05, ...(X.length > 1 ? [0] : []), E + 0.05]) { t.box(m, x - 0.15, x + 0.15, 18.12, 20.72, 0, 0.1); drop(t, x, 20.4, 0.1); } t.box(m, -E - 0.18, E + 0.18, 20.44, 20.78, 0, 0.08); shelf(t, m, E + 0.36, 20.98, 0.28, 0.22); ledge(t, m, E + 0.24, 18.3, 0.16);
};
const fourth = (X: readonly number[], w: number) => (t: Part): void => { arches(t, X, w, 21.6, 23.3, 0.1); const E = Math.max(...X.map(Math.abs)) + w / 2; t.detail(0.08, () => { shell(t, m, 0, 23.35, 0.04, 0.2); for (const s of both) leaf(t, m, [s * (E + 0.13), 21.6], [s * (E + 0.13), 21.15], 0.18, 0, 0.05, 0, true); }); };

/** the four walls' ornament for pairs at X and, where there is one, a single axis with its balconies */
const walls = (t: Part, X: readonly number[], one: number | null): void => {
  const x = X.filter((_, i) => i !== one), two = [-A, A]; each(t, 'seven mezz', x, mezz(two, W1)); each(t, 'seven first', x, first(two, W1)); each(t, 'seven second', x, second(two, W1)); each(t, 'seven third', x, third(two, W1)); each(t, 'seven fourth', x, fourth(two, W1));
  // brackets with heads under the cornice, between the windows
  each(t, 'seven bracket', X.flatMap((c, i) => (i === one ? [] : [c - 1.72, c + 1.72])), (q) => { scroll(q, m, 0, 7.55, 8.25, 0, 0.3, 0.24); q.detail(0.08, () => rosette(q, m, 0, 7.95, 0.24, 0.1)); });
};
/** wall of the ground floor: wide panes between piers of long blocks */
const base = (L: number, holes: Hole[]) => (q: Part): void => {
  // Part.wall takes one opening above any point: the mezzanine is a strip of wall of its own
  const low = holes.filter((h) => h.lo < 4), up = holes.filter((h) => h.lo >= 4), y0 = 4.55, y1 = 8.2, n = 9, h = (y1 - y0) / n;
  ground(q, { length: L, top: y0, wall: T7.low, trim: m, foot: [0.95, 0.06, T7.foot], course: 0.4, len: 99, deep: 0.035, to: y0, holes: low });
  q.wall(T7.low, 0, L, y0, 8.3, up.map(({ x, w, lo, hi, arch }) => ({ x, w, lo, hi, arch })), 0, 0.34);
  const wins = up.map((o) => ({ x: o.x, w: o.w + 0.5, lo: o.lo, hi: o.hi - o.w / 2 })), arches = up.map((o) => ({ x: o.x, y: o.hi - o.w / 2, r: o.w / 2 + 0.25 }));
  for (let i = 0; i < n; i++) { const a = y0 + i * h, c = a + h / 2; blocks(q, T7.low, 0.01, L - 0.01, a, a + h, h, 0, 0.035, { wins, len: 99, shift: i % 2, arches: arches.filter((v) => c > v.y - h / 2) }); }
};
const pane = (x: number, w: number): Hole => ({ x, w, lo: 0.35, hi: 3.3, as: 'shop', kind: 'bank', m: 'sash#6b4a38', ring: 0.05, out: 0.02 });
const holesOf = (X: readonly number[], one: number | null): Hole[] => X.flatMap((x, i): Hole[] => (i === one ? [] : [pane(x, 2.7), { x: x - A, w: W1, lo: 4.72, hi: 6.9, arch: true, as: 'none', open: true, ring: 0.24 }, { x: x + A, w: W1, lo: 4.72, hi: 6.9, arch: true, as: 'none', open: true, ring: 0.24 }]));

const long = from((q) => {
  const { long: L, axes: X } = T7, C = X[2], h = 0.52, wood = 'sash#4a3024';
  base(L, [...holesOf(X, 2), { x: C, w: 1.35, lo: -1, hi: 3.55, arch: true, as: 'door', m: wood, light: 'glass', ring: 0.24, out: 0.14 }, { x: C, w: 1.05, lo: 4.9, hi: 7.1, arch: true, as: 'none', open: true, ring: 0.26 }])(q); fill(q, X, 2); q.casement({ x: C, w: 1.05, lo: 4.9, hi: 7.1, arch: true }, -0.2, T7.sash, 2, 2, GLASS); walls(q, X, 2);
  const t = new Part(); { // door between blocks, small gable, letters of the union
    for (const s of both) { for (let k = 0; k < 9; k++) t.box(m, s * 1.12 - 0.2 - (k % 2) * 0.05, s * 1.12 + 0.2 + (k % 2) * 0.05, 0.02 + k * 0.42, 0.4 + k * 0.42, 0, 0.2); hung(t, m, s * 1.05, 3.85, 4.3, 0.36, 0.26, 0); } t.box(m, -1.2, 1.2, 3.9, 4.3, 0, 0.12); gabled(t, m, 1.42, 4.5, 0.45, 0.4); t.detail(0.1, () => mask(t, m, 0, 3.72, 0.16, 0.36)); letters(t, '#b03a34', 'ÖGB', 0.05, 4.15, 0.55, 0.5, 1.5, 0.1, false); number(t, 1.62, 3.3, '7', '#26345c', 0.04);
    arches(t, [0], 1.05, 4.9, 7.1, 0.14); ledge(t, m, 0.95, 4.88, 0.2); for (const s of both) { hung(t, m, s * 1.12, 6.9, 8.2, 0.7, 0.36, 0.7); t.detail(0.1, () => mask(t, m, s * 1.12, 7.6, 0.6, 0.4)); } const B: Pt2[] = [[-1.65, 0], [-1.55, 0.7], [-0.9, 0.95], [0.9, 0.95], [1.55, 0.7], [1.65, 0]]; t.volume(B, 8.2, 8.78, m, m); t.run(B, [[0, 8.24], [0.06, 8.3], [0.12, 8.6], [0.16, 8.74], [0, 8.82]], m); t.detail(0.08, () => rocaille(t, m, 0.75, 8.5, 0.3, 0.98)); }
  { first([0], 1.05)(t); second([0], 1.05)(t); third([0], 1.05)(t); fourth([0], 1.0)(t);
    // busts that carry the iron balcony
    for (const s of both) { t.limb(m, [s * 0.98, 11.2, 0.12], [s * 0.98, 12.0, 0.28], 0.08, 0.2, 8); t.ball(m, [s * 0.98, 12.15, 0.3], [0.24, 0.24, 0.17], 9); t.ball(m, [s * 0.98, 12.52, 0.38], [0.12, 0.15, 0.13], 8); t.limb(m, [s * 1.18, 12.25, 0.3], [s * 1.3, 12.8, 0.4], 0.07, 0.05, 6); t.limb(m, [s * 0.78, 12.25, 0.3], [s * 0.7, 12.8, 0.4], 0.07, 0.05, 6); } const n = 10, B = Array.from({ length: n + 1 }, (_, k): Pt2 => { const a = Math.PI * (1 - k / n); return [Math.cos(a) * 1.5, Math.sin(a) ** 0.8 * 0.95]; }); t.volume(B, 13.0, 13.2, m, m); t.run(B, [[-0.2, 12.8], [0, 13.0], [0.06, 13.14], [0, 13.22]], m); rail(t, B, 13.22, 0.95); }
  // flag staff without its flag
  t.limb('#d3d0c8', [0.6, 14.4, 0.3], [1.0, 17.0, 2.2], 0.03, 0.02, 6); q.add(t, C, 0, 0);
});
/** iron rail that bulges at the foot, along a path */
const rail = (t: Part, B: readonly Pt2[], y: number, h: number): void => { const iron = 'iron#24272a'; t.run([...B], [[-0.05, y + h - 0.03], [0.02, y + h - 0.03], [0.02, y + h], [-0.05, y + h]], iron); t.run([...B], [[-0.02, y + 0.06], [0.03, y + 0.06], [0.03, y + 0.09], [-0.02, y + 0.09]], iron); t.detail(0.04, () => { for (let i = 0; i + 1 < B.length; i++) { const [a, b] = [B[i], B[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.16)); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, e = -0.1, p = (v: number, o: number): V3 => [x + nx * e * o, y + v, z + nz * e * o]; t.limb(iron, p(0.08, 0.2), p(h * 0.3, 1), 0.01, 0.01, 4); t.limb(iron, p(h * 0.3, 1), p(h * 0.62, 0.2), 0.01, 0.01, 4); t.limb(iron, p(h * 0.62, 0.2), p(h, 0), 0.01, 0.01, 4); } } }); };
/** casements of the mezzanine, whose wall belongs to the ground floor */
const fill = (q: Part, X: readonly number[], one: number | null): void => { for (const [i, x] of X.entries()) if (i !== one) for (const s of both) q.casement({ x: x + s * A, w: W1, lo: 4.72, hi: 6.9, arch: true }, -0.2, T7.sash, 2, 2, GLASS); };
const rose = from((q) => { const X = T7.pairs; base(T7.rose, holesOf(X, null))(q); fill(q, X, null); walls(q, X, null); q.box('#26345c', T7.rose - 1.85, T7.rose - 0.75, 3.7, 4.0, 0.04, 0.07); letters(q, '#e6e4dc', '1. Rosengasse', T7.rose - 1.3, 3.85, 0.13, 0.072, 0.95, 0.003, false); });

const corner = from((q) => {
  const L = T7.corner, C = L / 2, wood = 'metal#8d8a84'; ground(q, { length: L, top: 8.8, wall: T7.low, trim: m, foot: [0.95, 0.06, T7.foot], course: 0.4, len: 99, deep: 0.035, to: 8.2, holes: [{ x: C, w: 1.75, lo: 0.1, hi: 3.6, as: 'glazed', kind: 'bank', m: wood, ring: 0.2, rise: 0.5, out: 0.12 }] });
  const t = new Part();
  // door: moulded jambs, brackets, garland, cornice on four blocks; eagle and letters over the glass
  for (const s of both) { t.box(m, s * 1.24 - 0.12, s * 1.24 + 0.12, 0, 4.0, 0, 0.16); hung(t, m, s * 1.2, 3.5, 4.35, 0.3, 0.24, 0.4); } t.box(m, -1.35, 1.35, 3.78, 4.4, 0, 0.1); t.detail(0.08, () => { festoon(t, m, -0.95, -0.1, 4.15, 0.12, 0.22, 0.1); festoon(t, m, 0.1, 0.95, 4.15, 0.12, 0.22, 0.1); mask(t, m, 0, 4.05, 0.12, 0.38); }); for (const x of [-1.05, -0.35, 0.35, 1.05]) t.box(m, x - 0.1, x + 0.1, 4.36, 4.62, 0, 0.32); shelf(t, m, 1.48, 4.92, 0.46, 0.32); t.box('#2a2627', -0.13, 0.13, 3.0, 3.35, -0.12, -0.1); t.detail(0.03, () => { for (const s of both) for (let k = 0; k < 3; k++) t.limb('#2a2627', [s * 0.1, 3.28 - k * 0.07, -0.1], [s * 0.36, 3.36 - k * 0.12, -0.1], 0.03, 0.015, 4); }); letters(t, '#a8322f', 'GÖD', 0, 2.78, 0.18, -0.1, 0.6, 0.01, false);
  // tablet of leaves and children under a mask
  t.box(m, -1.3, 1.3, 4.92, 5.22, 0, 0.14); crownedShield(t, m, 0, 5.1, 0.1, 2.0, m); t.ball(m, [0, 5.95, 0.12], [0.52, 0.72, 0.1], 12); t.detail(0.1, () => { mask(t, m, 0, 6.85, 0.16, 0.46); for (const s of both) { for (const [x0, y0, x1, y1, w] of [[0.5, 5.3, 1.2, 5.25, 0.36], [0.55, 5.45, 1.15, 5.75, 0.32], [0.6, 5.9, 0.95, 6.4, 0.3], [0.4, 6.6, 0.85, 6.95, 0.3]]) leaf(t, m, [s * x0, y0], [s * x1, y1], w, 0.06, 0.1, s * 0.12, true); t.ball(m, [s * 0.72, 6.62, 0.2], [0.14, 0.2, 0.12], 8); t.ball(m, [s * 0.66, 6.9, 0.22], [0.1, 0.11, 0.1], 7); t.limb(m, [s * 0.75, 6.5, 0.2], [s * 0.95, 6.2, 0.22], 0.08, 0.05, 6); } });
  // foot of the bay: swells out of the wall, shield and scrolls on it
  const w = 1.36, d = 0.78, N = 9; for (let k = 0; k < N; k++) { const f = (v: number) => Math.sin((v / N) * Math.PI * 0.5) ** 0.8, y = (v: number) => 7.15 + (v / N) * 1.35, a = f(k), b = f(k + 1), P1: Pt2[] = [[-w * a, 0], [-w * a * 0.8, d * a], [w * a * 0.8, d * a], [w * a, 0]], P2: Pt2[] = [[-w * b, 0], [-w * b * 0.8, d * b], [w * b * 0.8, d * b], [w * b, 0]]; for (let i = 0; i < 3; i++) t.quad(m, [P1[i][0], y(k), P1[i][1]], [P1[i + 1][0], y(k), P1[i + 1][1]], [P2[i + 1][0], y(k + 1), P2[i + 1][1]], [P2[i][0], y(k + 1), P2[i][1]]); }
  t.detail(0.1, () => { t.ball(m, [0, 8.02, 0.72], [0.36, 0.42, 0.14], 10); for (const s of both) { leaf(t, m, [s * 0.35, 8.2], [s * 1.0, 8.35], 0.3, 0.7, 0.1, s * 0.12, true); leaf(t, m, [s * 0.3, 7.8], [s * 0.7, 8.05], 0.24, 0.62, 0.1, s * 0.1, true); } });
  const path = (e: number): Pt2[] => [[-w - e, 0], [-w - e, d + e], [w + e, d + e], [w + e, 0]], ring = (prof: Pt2[]): void => t.run(path(0), prof, m); ring([[0, 8.46], [0.06, 8.5], [0.1, 8.64], [0.22, 8.74], [0.22, 8.84], [0, 8.9]]);
  // its three storeys
  const win = [{ x: 0, w: 1.5, lo: 9.62, hi: 12.3, arch: true }, { x: 0, w: 1.35, lo: 13.95, hi: 16.75, arch: true }, { x: 0, w: 1.3, lo: 18.35, hi: 20.5 }]; for (const s of both) t.box(m, s * w - (s > 0 ? 0.12 : 0), s * w + (s > 0 ? 0 : 0.12), 8.8, 21.4, 0, d); for (const [i, [a, b]] of ([[8.8, 13.2], [13.2, 17.9], [17.9, 21.4]] as Pt2[]).entries()) { t.wall(m, -w, w, a, b, [win[i]], d, 0.25); t.casement(win[i], d - 0.2, T7.sash, 2, i ? 2 : 0, GLASS); if (i === 0) t.box(T7.sash, -0.75, 0.75, 11.48, 11.58, d - 0.24, d - 0.13); }
  for (const s of both) for (const [a, b] of [[9.6, 12.62], [13.95, 16.95], [18.35, 20.8]] as Pt2[]) { const x = s * (w - 0.2); t.box(m, x - 0.17, x + 0.17, a, b, d, d + 0.09); t.box(m, x - 0.21, x + 0.21, a, a + 0.22, d, d + 0.14); t.box(m, x - 0.22, x + 0.22, b - 0.7, b - 0.56, d, d + 0.16); drop(t, x, b - 0.85, d + 0.09); drop(t, x, b - 0.15, d + 0.09, 0.8); }
  for (const [y, r] of [[11.55, 0.75], [16.075, 0.675]]) { t.arc(m, 0, y, r, r + 0.13, d, d + 0.1, 0, Math.PI, 14); for (const s of both) t.box(m, s * (r + 0.065) - 0.065, s * (r + 0.065) + 0.065, y - 1.9, y, d, d + 0.1); } { const g = new Part(); rocaille(g, m, 0.7, 12.52, 0.36, 0.0); rocaille(g, m, 0.7, 17.05, 0.42, 0.0); rocaille(g, m, 0.6, 9.2, 0.42, 0.02); g.box(m, -1.0, 1.0, 20.62, 20.9, 0, 0.05); t.add(g, 0, 0, d); }
  for (const [y, e] of [[12.62, 0.26], [20.98, 0.24]]) ring([[0, y], [e * 0.4, y + 0.05], [e * 0.5, y + 0.2], [e * 0.95, y + 0.28], [e, y + 0.42], [0, y + 0.48]]); ring([[0, 13.78], [0.08, 13.8], [0.08, 13.92], [0, 13.95]]); ring([[0, 18.14], [0.12, 18.18], [0.12, 18.3], [0, 18.35]]); { const g = new Part(); wave(g, m, w + 0.2, 17.35, 0.28, bowOf(0.5, 0.6), 0.24, 18); g.prism(m, Array.from({ length: 13 }, (_, i): Pt2 => { const u = 1 - i / 6; return [u * (w - 0.1), 17.36 + bowOf(0.5, 0.6)(u)]; }).concat([[-w + 0.1, 17.2], [w - 0.1, 17.2]]), 0, 0.08); g.detail(0.1, () => { g.ball(m, [0, 17.4, 0.12], [0.2, 0.25, 0.08], 9); }); t.add(g, 0, 0, d); } for (const s of both) t.box(m, s * (w + 0.1) - 0.1, s * (w + 0.1) + 0.1, 17.35, 17.59, 0, d + 0.2);
  // iron balcony before the arched window, another with flowers on the roof of the bay
  { const n = 8, B = Array.from({ length: n + 1 }, (_, k): Pt2 => { const a = Math.PI * (1 - k / n); return [Math.cos(a) * 1.02, d + Math.sin(a) * 0.62]; }); t.volume(B, 13.72, 13.9, m, m); t.run(B, [[-0.15, 13.6], [0, 13.72], [0.04, 13.84], [0, 13.9]], m); rail(t, B, 13.9, 0.95); scroll(t, m, 0, 13.0, 13.72, d, 0.5, 0.36); }
  t.volume(path(0), 21.38, 21.46, 'metal#7d807e', m); { const y = 21.46, B = path(0.05); t.run(B, [[-0.05, y + 0.9], [0.02, y + 0.9], [0.02, y + 0.94], [-0.05, y + 0.94]], 'iron#24272a'); t.run(B, [[-0.03, y + 0.08], [0.01, y + 0.08], [0.01, y + 0.11], [-0.03, y + 0.11]], 'iron#24272a'); tendrils(t, 'iron#24272a', -w, w, y + 0.12, y + 0.88, d + 0.04, 4, 0.014); for (const s of both) { const p = s * (w + 0.04); for (const z of [0.2, 0.45]) t.box('iron#24272a', p - 0.01, p + 0.01, y, y + 0.9, z, z + 0.02); t.box('iron#24272a', p - 0.02, p + 0.02, y, y + 1.0, d + 0.02, d + 0.06); } t.detail(0.07, () => { for (let k = 0; k < 34; k++) { const x = -w + 0.05 + (k * (2 * w - 0.1)) / 33, v = Math.sin(k * 2.7); t.ball(k % 3 === 1 ? '#a5535a' : k % 2 ? '#48592f' : '#5a6d3e', [x, y + 0.98 + 0.07 * v, d - 0.06 + 0.07 * Math.cos(k * 1.9)], k % 3 === 1 ? [0.06, 0.05, 0.06] : [0.09, 0.07, 0.09], 5); } }); }
  t.arc(m, 0, 22.7, 0.58, 0.74, 0, 0.12, 0, Math.PI, 14); t.detail(0.08, () => { shell(t, m, 0, 23.5, 0.06, 0.24); for (const s of both) leaf(t, m, [s * 0.75, 23.0], [s * 1.0, 23.55], 0.24, 0, 0.07, s * 0.08, true); });
  q.add(t, C, 0, 0);
});
export const tein7: Pieces = { teinSevenLong: long, teinSevenRose: rose, teinSevenCorner: corner };
export const PAIR = { w: 2 * H, parts: 2, post: P } as const;

import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { festoon, leaf } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { none, placed, plateOf } from './ringKit';
import { ionicCap, leafCap } from './textilKit';

/**
 * Heinrichsgasse 6, orange house with ten axes: pilasters between all windows, bowed gables on the second storey, arched windows at the top, a frieze of tendrils,
 * brackets and an attic over the cornice. Read off the right edge of a photograph of the neighbour; the corner and the side to Rudolfsplatz repeat the same order.
 */
const S = 'heinr6', M = { wall: '#c1a684', light: '#cbb494', field: '#b09270', trim: '#bc9f7c', dark: '#6e594a', low: '#b89b7a', joint: '#7e6750', foot: '#9a8a77', attic: '#cbb394', wood: 'sash#dedcd4', glass: '#4b5152', tin: 'metal#756a60', door: '#3f332b', stone: '#a89a86' };
const TOP = 24.5, L0 = 26.9, L1 = 2.78, L2 = 25.82, at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };
const H = (x: number, w: number, lo: number, hi: number, arch = false): Hole => ({ x, w, lo, hi, arch, as: 'none', open: true, ring: 0 });
const F: [number, number, number, boolean][] = [[6.25, 8.5, 1.24, false], [10.6, 12.75, 1.16, false], [14.5, 16.4, 1.14, false], [18.1, 20.05, 1.08, true]], LEV = [5.3, 9.6, 13.9, 17.5, 21.0];
/** casement with a crossbar high up, set back in a deep opening */
const sash = (t: Part, w: number, lo: number, hi: number, arch: boolean, z = -0.3): void => { const v = lo + (hi - lo) * 0.66; t.pane({ x: 0, w, lo, hi, arch }, z, M.wood, 2, 1, 0.08, M.glass); t.box(M.wood, -w / 2 + 0.03, w / 2 - 0.03, v - 0.05, v + 0.05, z, z + 0.07); t.box(M.wood, -0.05, 0.05, lo, v, z, z + 0.055); };
/** dark shelf under a window on a small bracket; `deep`: carved apron under it */
const shelf = (t: Part, w: number, y: number, deep: boolean, bracket = true): void => { t.run([[-w, 0], [-w, 0.02], [w, 0.02], [w, 0]], [[0, y - 0.16], [0.08, y - 0.13], [0.2, y - 0.08], [0.22, y], [-0.2, y + 0.03]], M.dark); if (bracket) scroll(t, M.light, 0, y - 0.46, y - 0.14, 0, 0.2, 0.18); if (deep) { t.prism(M.field, [[-w + 0.05, y - 0.16], [-w + 0.2, y - 0.62], [w - 0.2, y - 0.62], [w - 0.05, y - 0.16]], 0, 0.05); t.detail(0.08, () => { for (const s of [-1, 1]) { leaf(t, M.trim, [s * 0.14, y - 0.34], [s * (w - 0.12), y - 0.26], 0.2, 0.05, 0.09, s * 0.06, true); leaf(t, M.trim, [s * 0.12, y - 0.46], [s * (w - 0.24), y - 0.54], 0.14, 0.05, 0.08, 0, true); } }); } };
const strip = (t: Part, x: number, w: number, y0: number, y1: number, d: number, cap: 'plain' | 'ionic' | 'leaves' | 'roll'): void => {
  t.box(M.light, x - w / 2, x + w / 2, y0, y1, 0, d); t.box(M.light, x - w / 2 - 0.05, x + w / 2 + 0.05, y0, y0 + 0.24, 0, d + 0.05); if (cap === 'ionic') ionicCap(t, M.light, x, y1, w, d); else if (cap === 'leaves') leafCap(t, M.light, x, y1, w, d);
  else if (cap === 'plain') { t.box(M.light, x - w / 2 - 0.03, x + w / 2 + 0.03, y1 - 0.3, y1 - 0.24, 0, d + 0.03); t.box(M.light, x - w / 2 - 0.06, x + w / 2 + 0.06, y1 - 0.12, y1, 0, d + 0.07); } else { const n = 6; for (let i = 0; i < n; i++) { const a = (i * Math.PI) / (2 * n), b = ((i + 1) * Math.PI) / (2 * n), r = 0.24, c = y1, z = (u: number): number => (d + 0.08) * Math.cos(u), y = (u: number): number => c + r * Math.sin(u); t.quad(M.light, [x - w / 2 - 0.03, y(a), z(a)], [x + w / 2 + 0.03, y(a), z(a)], [x + w / 2 + 0.03, y(b), z(b)], [x - w / 2 - 0.03, y(b), z(b)]); } t.box(M.light, x - w / 2 - 0.03, x + w / 2 + 0.03, y1 - 0.12, y1, 0, d + 0.08); t.box(M.light, x - w / 2 - 0.03, x + w / 2 + 0.03, y1, y1 + 0.2, 0, d * 0.7); }
};
/** what stands on one axis; h: half the way to the next axis */
const bay = (t: Part, h: number): void => {
  // first storey: a field between pilasters
  { const [lo, hi, w] = F[0], e = w / 2; for (const s of [-1, 1]) t.box(M.field, s * (e + 0.1) - 0.1, s * (e + 0.1) + 0.1, lo, hi + 0.12, 0, 0.05); t.box(M.field, -e - 0.2, e + 0.2, hi, hi + 0.14, 0, 0.05); shelf(t, e + 0.14, lo, true); }
  // second storey: a small temple with a bowed gable
  { const [lo, hi, w] = F[1], e = w / 2, c = 0.86, g = 1.16; for (const s of [-1, 1]) strip(t, s * c, 0.27, 9.95, 12.98, 0.13, 'ionic'); shelf(t, e + 0.1, lo, false); t.box(M.trim, -g + 0.1, g - 0.1, 12.98, 13.12, 0, 0.18); t.box(M.field, -g + 0.12, g - 0.12, 13.12, 13.52, 0, 0.13); at(t, 0, 0.13, (u) => { festoon(u, M.light, -0.42, 0.42, 13.42, 0.0, 0.14, 0.05); u.detail(0.08, () => { for (const s of [-1, 1]) leaf(u, M.light, [s * 0.46, 13.42], [s * 0.86, 13.34], 0.18, 0.01, 0.06, s * 0.07, true); }); });
    t.run([[-g, 0], [-g, 0.02], [g, 0.02], [g, 0]], [[0, 13.5], [0.18, 13.52], [0.2, 13.6], [0.38, 13.64], [0.42, 13.74], [0, 13.77]], M.trim); const n = 10, R = (k: number, o: number): Pt2 => { const u = 1 - (2 * k) / n; return [u * (g + o * 0.4), 13.76 + (0.5 + o) * Math.cos((u * Math.PI) / 2.15) - (0.5 + o) * Math.cos(Math.PI / 2.15)]; }; t.prism(M.field, [[-g, 13.74], [g, 13.74], ...Array.from({ length: n - 1 }, (_, i) => R(i + 1, 0))], 0, 0.14); for (let k = 0; k < n; k++) { const a = R(k, 0), b = R(k + 1, 0), a1 = R(k, 0.15), b1 = R(k + 1, 0.15); t.prism(M.trim, [[b[0], b[1]], [a[0], a[1]], [a1[0], a1[1]], [b1[0], b1[1]]], 0, 0.42); } }
  // third storey: level hood between strips with rolled tops
  { const [lo, hi, w] = F[2], e = w / 2, g = h - 0.27; for (const s of [-1, 1]) t.box(M.field, s * (e + 0.09) - 0.09, s * (e + 0.09) + 0.09, lo, hi + 0.1, 0, 0.05); t.box(M.field, -e - 0.18, e + 0.18, hi, hi + 0.12, 0, 0.05); t.box(M.field, -g + 0.1, g - 0.1, hi + 0.2, 16.85, 0, 0.06); t.run([[-g, 0], [-g, 0.02], [g, 0.02], [g, 0]], [[0, 16.82], [0.12, 16.85], [0.16, 16.95], [0.34, 17.0], [0.38, 17.12], [0, 17.16]], M.trim); shelf(t, e + 0.22, lo, false, false); }
  // fourth: arches on imposts, a step of the entablature between the pilasters
  { const [lo, hi, w] = F[3], r = w / 2, sp = hi - r; t.arc(M.light, 0, sp, r, r + 0.16, 0, 0.07, 0, Math.PI, 12); for (const s of [-1, 1]) { t.box(M.light, s * (r + 0.08) - 0.08, s * (r + 0.08) + 0.08, lo, sp, 0, 0.05); t.box(M.trim, s * (r + 0.1) - 0.13, s * (r + 0.1) + 0.13, sp - 0.07, sp + 0.03, 0, 0.12); } t.box(M.dark, -r - 0.14, r + 0.14, lo - 0.1, lo, -0.2, 0.16); t.run([[-h + 0.24, 0], [h - 0.24, 0]], [[0, 20.42], [0.1, 20.45], [0.18, 20.55], [0.2, 20.66], [0, 20.68]], M.trim); }
};
const between = (t: Part): void => { strip(t, 0, 0.42, 5.72, 8.75, 0.13, 'plain'); strip(t, 0, 0.42, 14.0, 16.95, 0.15, 'roll'); strip(t, 0, 0.46, 17.75, 20.68, 0.12, 'leaves'); };
/** arched window of the ground floor between stones with open joints; door: a gate instead */
const LOW: [number, number, number] = [0.95, 4.0, 1.42];
const lowBay = (t: Part, h: number, door: boolean): void => {
  const [lo, hi, w] = LOW, r = w / 2, sp = hi - r; if (door) { t.pane({ x: 0, w, lo: 2.75, hi, arch: true }, -0.36, M.wood, 2, 1, 0.07, M.glass); t.box(M.door, -r, r, -1.2, 2.75, -0.42, -0.36); for (const s of [-1, 1]) for (const [a, b] of [[0.2, 1.0], [1.12, 2.55]]) panel(t, '#51433a', s * 0.35 - 0.26, s * 0.35 + 0.26, a, b, -0.36, 0.05, 0.04); } else { sash(t, w, lo, hi, true, -0.36); t.run([[-r - 0.1, 0], [-r - 0.1, 0.02], [r + 0.1, 0.02], [r + 0.1, 0]], [[0, lo - 0.14], [0.12, lo - 0.1], [0.14, lo], [-0.3, lo + 0.03]], M.stone); }
  // joints run into the opening; the upper ones bend round the arch
  for (let k = 0; k < 6; k++) { const y = 1.32 + k * 0.38; for (const s of [-1, 1]) { const a = r + 0.02, b = h; t.box(M.joint, s > 0 ? a : -b, s > 0 ? b : -a, y, y + 0.05, 0, 0.004); } } t.detail(0.06, () => { for (const a of [0.5, 0.95, 1.4]) for (const s of [-1, 1]) { const c = Math.cos(a), d = Math.sin(a), p = r + 0.04, o = r + 0.42; t.prism(M.joint, ([[s * c * p, sp + d * p], [s * c * o, sp + d * o], [s * c * o - 0.03, sp + d * o + 0.03], [s * c * p - 0.03, sp + d * p + 0.03]] as Pt2[]), 0, 0.004); } }); t.prism(M.light, [[-0.12, hi - 0.02], [0.12, hi - 0.02], [0.19, hi + 0.42], [-0.19, hi + 0.42]], 0, 0.12);
};
const side = (L: number, xs: number[], h: number) => (q: Part): void => {
  for (const [k, [lo, hi, w, arch]] of F.entries()) { q.wall(M.wall, 0, L, LEV[k], LEV[k + 1], xs.map((x) => H(x, w, lo, hi, arch)), 0, 0.34); for (const x of xs) stamp(q, `heinr sash ${k}`, x, 0, 0, (t) => sash(t, w, lo, hi, arch)); }
  xs.forEach((x) => stamp(q, `heinr bay ${h}`, x, 0, 0, (t) => bay(t, h))); const mids = xs.length > 1 ? [xs[0] - h, ...xs.map((x) => x + h)] : [xs[0] - h + 0.2, xs[0] + h - 0.2]; for (const x of mids) stamp(q, 'heinr strip', x, 0, 0, between);
  // carved tendrils in the frieze, brackets under the cornice
  q.wall(M.wall, 0, L, LEV[4], TOP, [], 0, 0.3); const n = Math.round(L / 0.9); for (let k = 0; k < n; k++) stamp(q, `heinr frieze ${k % 2}`, ((k + 0.5) * L) / n, 0, 0, (t) => { t.detail(0.08, () => { const s = k % 2 ? 1 : -1; t.arc(M.light, 0, 21.4, 0.13, 0.19, 0, 0.05, 0, Math.PI * 2, 9); for (const u of [-1, 1]) { leaf(t, M.light, [u * 0.14, 21.4 + s * u * 0.08], [u * 0.42, 21.4 + s * u * 0.2], 0.17, 0.02, 0.06, u * 0.1, true); leaf(t, M.light, [u * 0.18, 21.4 - s * u * 0.1], [u * 0.4, 21.4 - s * u * 0.18], 0.13, 0.02, 0.05, 0, true); } }); });
  const m = Math.round(L / 0.62); for (let k = 0; k < m; k++) stamp(q, 'heinr bracket', ((k + 0.5) * L) / m, 0, 0, (t) => { scroll(t, M.trim, 0, 21.98, 22.5, 0, 0.78, 0.2); t.box(M.field, 0.16, 0.44, 22.02, 22.46, 0, 0.1); });
};
const lower = (L: number, xs: number[], h: number, door: number) => (q: Part): void => { const [lo, hi, w] = LOW; q.wall(M.low, 0, L, -1.4, 5.3, xs.map((x, i) => H(x, w, i === door ? -1.4 : lo, hi, true)), 0, 0.4); xs.forEach((x, i) => stamp(q, `heinr low ${h} ${i === door}`, x, 0, 0, (t) => lowBay(t, h, i === door))); const c = [0, ...(door >= 0 ? [xs[door] - w / 2, xs[door] + w / 2] : []), L]; for (let i = 0; i < c.length; i += 2) { q.box(M.foot, c[i], c[i + 1], -1.4, 0.6, 0, 0.07); q.box(M.foot, c[i], c[i + 1], 0.6, 0.68, 0, 0.1); } };
const even = (n: number, a: number, step: number): number[] => Array.from({ length: n }, (_, k) => a + k * step), X0 = even(10, 1.75, 2.6), X1 = [L1 / 2], X2 = even(10, 1.75, 2.48), R = Math.SQRT1_2;
/** ledges that run round the whole corner, seen from the short side */
const ledges = (q: Part): void => {
  const P: Pt2[] = [[-L0 * R, -L0 * R], [0, 0], [L1, 0], [L1 + L2 * R, -L2 * R]]; const run = (o: Pt2[], m: string): void => q.run(P, o, m);
  run([[0, 5.02], [0.08, 5.06], [0.12, 5.2], [0.34, 5.26], [0.38, 5.42], [0, 5.5]], M.trim); q.detail(0.03, () => run([[0, 4.62], [0.05, 4.64], [0.05, 4.69], [0, 4.71]], M.joint));
  run([[0, 8.76], [0.1, 8.78], [0.12, 8.92], [0.15, 8.94], [0.16, 9.06], [0.06, 9.08], [0.06, 9.34], [0.2, 9.4], [0.42, 9.5], [0.46, 9.66], [0, 9.76]], M.trim);
  run([[0, 17.3], [0.08, 17.33], [0.14, 17.45], [0.34, 17.52], [0.38, 17.66], [0, 17.74]], M.trim); run([[0, 20.7], [0.14, 20.72], [0.16, 20.86], [0.2, 20.9], [0.22, 21.0], [0, 21.04]], M.trim); run([[0, 21.78], [0.1, 21.82], [0.14, 21.94], [0, 21.98]], M.trim);
  run([[0, 22.46], [0.84, 22.5], [0.86, 22.68], [0.93, 22.72], [1.0, 22.92], [1.0, 22.98]], M.trim); run([[1.0, 22.98], [1.02, 23.0], [0, 23.1]], M.tin); run([[0, 24.3], [0.06, 24.32], [0.14, 24.4], [0.16, 24.48], [-0.4, TOP + 0.05]], M.attic);
};
/** attic over the cornice: piers with caps, openwork of rosettes between them, holes for the water */
const attic = (L: number, h: number, xs: number[]) => (q: Part): void => {
  q.wall(M.attic, 0, L, 23.05, 24.35, [], 0.02, 0.3); const ps = xs.length > 1 ? [xs[0] - h, ...xs.filter((_, i) => i % 2 === 1).map((x) => x + h)] : [0.25, L - 0.25]; for (const x of ps) { q.box(M.attic, x - 0.24, x + 0.24, 23.05, TOP + 0.12, 0, 0.14); q.box(M.attic, x - 0.32, x + 0.32, TOP + 0.12, TOP + 0.2, -0.3, 0.22); }
  for (let i = 0; i + 1 < ps.length; i++) { const a = ps[i] + 0.36, b = ps[i + 1] - 0.36; panel(q, M.light, a, b, 23.5, 24.22, 0.02, 0.06, 0.05); const n = Math.max(1, Math.round((b - a) / 0.62)); q.detail(0.08, () => { for (let k = 0; k < n; k++) { const x = a + ((k + 0.5) * (b - a)) / n; q.arc(M.field, x, 23.86, 0.1, 0.24, 0.02, 0.05, 0, Math.PI * 2, 8); q.box(M.light, x - 0.05, x + 0.05, 23.81, 23.91, 0.02, 0.07); } }); q.box('#4e453c', (a + b) / 2 - 0.09, (a + b) / 2 + 0.09, 23.2, 23.32, 0.02, 0.06); }
};
/** red box of the restaurant over the third and fourth axes, light one over the ninth */
const signs = (q: Part): void => { const a = 5.7, b = 10.0; q.box('#b7aea2', a, b, 4.3, 5.0, 0.0, 0.42); q.box('#a5322c', a + 0.05, b - 0.05, 4.34, 4.96, 0.42, 0.44); q.text('#e8d9b8', 'LE WEI', (a + b) / 2, 4.46, 0.38, 0.442, 0.012, 7, true); };
const plates = (q: Part): void => plateOf(q, 24.9, 4.45, 0.02, '1., Heinrichsgasse', 0.8);

export const frontsB: FrontPlan[] = [
  { house: 'context-2028', photos: ['commons:Franzjosefskai45.JPG'], shop: -1, open: true, top: TOP, wall: M.wall, trim: M.trim, sashes: M.wood, lines: [0, 1, 2].map((e) => ({ edges: [e], at: [] })), rows: [none], members: placed(S, [['A', 0], ['Al', 0], ['At', 0], ['As', 0], ['Ap', 0], ['C', 1], ['Cl', 1], ['Ct', 1], ['Run', 1], ['B', 2], ['Bl', 2], ['Bt', 2]]) },
];
export const heinrichsgasseB: Pieces = {
  [`${S}A`]: side(L0, X0, 1.3), [`${S}Al`]: lower(L0, X0, 1.3, 6), [`${S}At`]: attic(L0, 1.3, X0), [`${S}As`]: signs, [`${S}Ap`]: plates, [`${S}C`]: side(L1, X1, L1 / 2), [`${S}Cl`]: lower(L1, X1, L1 / 2, 0), [`${S}Ct`]: attic(L1, 1.3, X1), [`${S}Run`]: ledges, [`${S}B`]: side(L2, X2, 1.24), [`${S}Bl`]: lower(L2, X2, 1.24, 4), [`${S}Bt`]: attic(L2, 1.24, X2),
};

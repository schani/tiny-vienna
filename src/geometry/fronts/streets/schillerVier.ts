import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontRow } from '../plan';
import type { Hole } from './herrengassePieces';
import { rails } from './kaerntnerPieces';
import { sprig, veil } from './opernPieces';
import { blocks, OAK, pil, portico, quoin } from './ringPieces';
import { hoodOn, jamb } from './schillerPieces';
import { perch } from './schillerRow';
import { slimPil, tower } from './towerPieces';
import { even, house, type Side } from './viertelKit';

/** Schillerplatz 4, Elisabethstraße 11, Nibelungengasse 6: a palace round three streets, built as a hotel for the world's fair of 1873. After photographs of Commons, see photos.md. */

const W: Mat = '#cfcdc8', S: Mat = '#d3d1cc', R: Mat = '#c6c4bf', SH: Mat = '#bfbdb8', F: Mat = 'sash#e2e3e0', SHEET: Mat = 'metal#7b8184';
const TOP = 24.3, V: Array<[number, number, number]> = [[6.3, 8.6, 1.26], [11.0, 13.2, 1.26], [15.5, 17.55, 1.24], [19.85, 21.95, 1.2]];
/** under the eaves: scrolls, and garlands that hang between them */
const garlands = (q: Part, L: number): void => {
  q.box(S, 0, L, 22.12, 22.3, 0, 0.1, true); const n = Math.max(2, Math.round(L / 1.72)), u = L / n;
  for (let k = 0; k <= n; k++) { const x = Math.min(L - 0.16, Math.max(0.16, k * u)); bracket(q, S, x, 22.3, 23.42, 0, 0.42, 0.3); }
  for (let k = 0; k < n; k++) stamp(q, `sv garland${u.toFixed(2)}`, (k + 0.5) * u, 22.95, 0, (p) => p.detail(0.1, () => { const r = u * 0.33; for (let i = 0; i < 3; i++) { const a = -1 + (i * 2) / 3, b = a + 2 / 3, y = (t: number): number => -0.26 * (1 - t * t); p.limb(S, [a * r, y(a), 0.05], [b * r, y(b), 0.05], 0.05 + 0.05 * (1 - Math.abs(a)), 0.05 + 0.05 * (1 - Math.abs(b)), 4); } for (const s of [-1, 1]) p.limb(S, [s * r, 0.05, 0.04], [s * r, -0.36, 0.04], 0.06, 0.02, 3); }));
  blocks(q, S, 0, L, 23.42, 23.72, 0.62, 0.72, 0.32); blocks(q, S, 0, L, 9.42, 9.56, 0.32, 0.66, 0.3);
};
const sills = (q: Part, x: number, y: number): void => { for (const s of [-1, 1]) q.box(S, x + s * 0.92 - 0.2, x + s * 0.92 + 0.2, y - 0.98, y - 0.08, 0, 0.14); rails(q, S, x - 0.72, x + 0.72, y - 0.94, 0.78, 0.03, 0.42, 0.2); q.box(S, x - 1.16, x + 1.16, y - 0.16, y - 0.04, 0, 0.2, true); };
/** windows of the upper floors: straight ledges on fluted pilasters, gables on leafy ones, over them plain frames */
const windows = (q: Part, xs: number[], o: { rails?: boolean; bal?: number[] } = {}): void => {
  const post = (x: number, w: number, a: number, b: number, leafy: boolean): void => slimPil(q, S, x, w, a, b, leafy);
  for (const [i, x] of xs.entries()) {
    const b = o.bal?.includes(i);
    jamb(q, S, x, 0.66, 6.3, 8.6, 0.17, 0.09); q.box(S, x - 0.95, x + 0.95, 6.12, 6.3, 0, 0.16, true);
    jamb(q, S, x, 0.63, 11.0, 13.2, 0.14, 0.07); for (const s of [-1, 1]) post(x + s * 0.96, 0.27, 10.98, 13.55, false); q.box(S, x - 1.12, x + 1.12, 13.55, 13.72, 0, 0.2, true); q.box(S, x - 1.1, x + 1.1, 13.72, 13.98, 0, 0.16); q.box(S, x - 1.22, x + 1.22, 13.98, 14.1, 0, 0.3, true);
    jamb(q, S, x, 0.62, 15.5, 17.55, 0.14, 0.07); for (const s of [-1, 1]) post(x + s * 0.95, 0.25, 15.48, 18.02, true); q.box(S, x - 1.1, x + 1.1, 18.02, 18.3, 0, 0.17, true); hoodOn(q, S, W, x, 18.3, 1.26, 'g', { out: 0.38, rise: 0.5, drop: 0 });
    jamb(q, S, x, 0.6, 19.85, 21.95, 0.16, 0.08);
    if (b) { perch(q, S, x, 1.2, 5.25, 0.95, 0.62, 0.34); perch(q, S, x, 1.2, 10.15, 0.95, 0.5, 0.34); sills(q, x, 15.5); }
    else if (o.rails !== false) { sills(q, x, 6.3); sills(q, x, 11.0); sills(q, x, 15.5); }
  }
  // tendrils in low relief between the windows of the top floor
  for (let i = 0; i + 1 < xs.length; i++) { const x = (xs[i] + xs[i + 1]) / 2; if (xs[i + 1] - xs[i] < 3.6) { for (const s of [-1, 1]) q.box(S, x + s * 0.55 - 0.07, x + s * 0.55 + 0.07, 19.85, 21.95, 0, 0.06); sprig(q, S, x, 21.2, 0.66, 0.8, 0.04); q.prism(S, [[x, 20.2], [x + 0.17, 20.5], [x, 20.8], [x - 0.17, 20.5]], 0, 0.06); q.box(S, x - 0.03, x + 0.03, 20.1, 21.7, 0, 0.04); } }
};
/** balustrade over the eaves, its posts between the axes, and the sheet of the roof behind it */
const back = (q: Part, L: number, xs: number[]): void => {
  q.box(SHEET, 0, L, TOP + 0.02, 25.2, 0, 0.03); const at = [0.24, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2).filter((_, i) => xs.length < 5 || i % 2 === 0), L - 0.24];
  at.forEach((x, i) => { q.box(S, x - 0.24, x + 0.24, TOP, 25.2, 0.03, 0.4, true); q.box(S, x - 0.29, x + 0.29, 25.2, 25.33, 0.03, 0.45, true); if (i) rails(q, S, at[i - 1] + 0.24, x - 0.24, TOP, 1.0, 0.22, 0.38, 0.3); });
};
const low = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.3, lo: 0.95, hi: 3.45, as: 'sash', m: F, ring: 0.17, out: 0.1, cols: 2, rows: 3, sill: true, wedge: 0, ...o });
/** a corner tower's side: quoins, one window with three balconies one over the other */
const pavilion = (L: number, edge: number, own?: (q: Part) => void): Side => ({
  edges: [edge], L, x: [L / 2], holes: [low(L / 2, { w: 1.4 })], draw: (q) => {
    const x = L / 2; windows(q, [x], { rails: false }); garlands(q, L); for (const [e, s] of [[0, 1], [L, -1]] as const) { quoin(q, S, e, 10.3, 19.4, s, { w: 0.95, h: 0.4, d: 0.08 }); quoin(q, S, e, 19.75, 22.1, s, { w: 0.95, h: 0.4, d: 0.08 }); }
    for (const s of [-1, 1]) for (const [a, b] of [[0.9, 4.3], [6.2, 9.3]]) pil(q, S, x + s * 1.18, 0.38, a, b, 0.14, { base: false }); perch(q, S, x, 1.5, 5.25, 1.05, 0.7, 0.42); perch(q, S, x, 1.32, 10.15, 1.0, 0.55, 0.36); perch(q, S, x, 1.32, 14.72, 1.0, 0.55, 0.36);
    veil(q, [x], V, Math.round(L * 7 + edge)); own?.(q);
  },
});
/** the storey over the eaves with five arches on every side */
const lookout = (q: Part, w: number, d: number, skew: number): void => {
  const T = tower(q, 0, w, d, skew), at = (l: number): number[] => even(l / 2 - 3.1, l / 2 + 3.1, 5); T.slab(S, TOP, 25.55, 0.24); T.faces(0.24, (p, l) => { for (const x of at(l)) { p.box(SH, x - 0.36, x + 0.36, 24.85, 25.25, 0, 0.012); jamb(p, S, x, 0.36, 24.85, 25.25, 0.08, 0.05); } }); T.slab(S, 25.55, 25.75, 0.42);
  T.wall(W, 25.7, 28.6, 0.26, (l) => at(l).map((x) => ({ x, w: 0.84, lo: 25.9, hi: 27.85, arch: true })), F);
  T.faces(0.26, (p, l) => { for (const x of at(l)) { p.arc(S, x, 27.43, 0.42, 0.58, 0, 0.08, 0, Math.PI, 10); for (const s of [-1, 1]) p.box(S, x + s * 0.5 - 0.08, x + s * 0.5 + 0.08, 25.75, 27.43, 0, 0.06); } for (const x of [0.46, ...at(l).slice(0, -1).map((v) => v + 0.775), l - 0.46]) pil(p, S, x, x < 0.5 || x > l - 0.5 ? 0.62 : 0.4, 25.75, 28.35, 0.13); });
  T.slab(S, 28.35, 28.65, 0.42); T.slab(W, 28.65, 28.95, 0.36); T.faces(0.36, (p, l) => blocks(p, S, 0, l, 28.95, 29.1, 0.2, 0.3, 0.15)); T.slab(S, 29.1, 29.35, 0.7); T.slab(S, 29.35, 29.72, 0.88);
};
const step = (edge: number, L: number): Side => ({ edges: [edge], L, x: [], holes: [], draw: (q) => { q.box(S, 0, L, 22.12, 23.42, 0, 0.1); q.box(S, 0, L, 23.42, 23.72, 0, 0.5); } });
const X6 = even(1.55, 16.7, 6), X10 = even(1.65, 29.88, 10);
const wing = (edge: number, L: number, xs: number[], seed: number, bal: number[], door = -1): Side => ({
  edges: [edge], L, x: xs, holes: xs.map((x, i) => (i === door ? { x, w: 1.9, lo: -1, hi: 3.9, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.24, wedge: 0, deep: 0.5 } : low(x))), draw: (q) => {
    windows(q, xs, { bal }); garlands(q, L); back(q, L, xs); veil(q, xs, V, seed); if (door >= 0) { const x = xs[door]; for (const s of [-1, 1]) { pil(q, S, x + s * 1.36, 0.42, -0.5, 4.2, 0.2, { base: false }); } q.box(S, x - 1.75, x + 1.75, 4.2, 4.42, 0, 0.34, true); q.box(S, x - 1.85, x + 1.85, 4.42, 4.56, 0, 0.44, true); }
  },
});
const M3 = [1.75, 4.78, 7.81];
export const Schi4 = house({
  key: 'schi4', house: 'r2990868', photos: ['commons:Schillerplatz4.jpg', 'commons:Elisabethstraße 11 Ansicht 1.jpg', 'commons:Elisabethstraße 11 Ansicht 2.jpg'], top: TOP, foot: 4.9, wall: W, trim: S, rough: R, base: R, sashes: F, ground: { course: 0.41, len: 1.3, deep: 0.07, from: 0.75, to: 4.55, foot: [0.75, 0.12, '#b5b2aa'] },
  sides: [
    wing(0, 31.54, X10, 3, [2, 7], 5), step(1, 0.77),
    pavilion(8.85, 2, (q) => lookout(q, 8.85, 8.8, -0.72)), pavilion(8.8, 3), step(4, 0.64),
    wing(5, 18.25, X6, 5, [1, 4]), step(6, 0.99),
    { edges: [7], L: 9.56, x: M3, holes: M3.map((x, i): Hole => ({ x, w: i === 1 ? 2.0 : 1.6, lo: -1, hi: 4.0, arch: true, as: i === 1 ? 'door' : 'glazed', kind: 'hotel', m: i === 1 ? OAK : 'sash#4a4038', light: 'glass', ring: 0.18, wedge: 0, deep: 0.45 })), draw: (q, L) => {
      const c = L / 2; windows(q, M3, { rails: false }); garlands(q, L); back(q, L, M3); veil(q, M3, V, 2);
      portico(q, S, c, { at: [-4.1, -1.52, 1.52, 4.1], y1: 4.25, top: 5.25, out: 1.75, r: 0.27, half: 4.5, rail: 0.95 }); q.box('#aaa79f', c - 4.6, c + 4.6, -0.6, 0.08, 0, 1.9, true);
      portico(q, S, c, { at: [-4.1, -1.52, 1.52, 4.1], y0: 5.25, y1: 9.25, top: 10.15, out: 1.05, r: 0.23, half: 4.45, rail: 0.95, order: { ionic: true } }); for (const x of M3) sills(q, x, 15.5);
    } },
    step(8, 0.83), wing(9, 18.18, X6, 7, [1, 4]), step(10, 0.67),
    pavilion(8.57, 11, (q) => lookout(q, 8.57, 8.46, -0.03)), pavilion(8.46, 12), step(13, 0.75),
    wing(14, 31.47, X10, 6, [2, 7], 4),
  ],
  rows: [
    { y: [4.9, 9.9], lo: 6.3, hi: 8.6, w: 1.32, frame: 0, sill: false, sash: [2, 3], face: 'rough', course: 0.41, len: 2.7, deep: 0.07 },
    { y: [9.9, 14.5], lo: 11.0, hi: 13.2, w: 1.26, frame: 0, sill: false, sash: [2, 3] }, { y: [14.5, 19.5], lo: 15.5, hi: 17.55, w: 1.24, frame: 0, sill: false, sash: [2, 3] }, { y: [19.5, TOP], lo: 19.85, hi: 21.95, w: 1.2, frame: 0, sill: false, sash: [2, 3] },
  ] as FrontRow[],
  members: [{ is: 'cornice', y: [4.6, 5.2], d: 0.28, under: 'none' }, { is: 'cornice', y: [9.55, 10.12], d: 0.4, under: 'none' }, { is: 'belt', y: [14.42, 14.62], d: 0.14 }, { is: 'belt', y: [19.42, 19.72], d: 0.24 }, { is: 'cornice', y: [23.66, TOP], d: 1.05, under: 'none' }],
});

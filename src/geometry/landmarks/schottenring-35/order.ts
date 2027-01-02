import type { Pt2 } from '../../../types';
import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { scroll, swag } from '../../heroes/palaceKit';
import { leaf, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { archivolt, frame, hooded, joints } from '../arkaden/kit';
import { segment } from '../arkaden/house';
import { arabesque, coursed } from '../einzelhaus/kit';
import { bevel, bracket, eared, hash, stamp, teeth } from '../palais-ephrussi/kit';

/** Members of the fronts of Schottenring 35, floor by floor. Heights in metres over the street, read in a photograph with a camera fitted to the plan and the axes of the dormers. */

export const [PINK, SEAM, GREY, PALE, GEM, FOOT, BUFF]: Mat[] = ['#e3b79f', '#bd9079', '#c9c5bb', '#d2cec4', '#bfb6a9', '#b0a596', '#c8bda6'];
export const [WOOD, SHOP, ZINC, SLATE]: Mat[] = ['#6e3f2e', 'metal#3a332e', 'metal#8d9594', 'scale#6a605a'];
export const GLASS = '#4a5a64';
/** sills and heads */
export const [STORE, MEZZ, FIRST, SECOND, THIRD, FOURTH]: Pt2[] = [[0.45, 4.9], [6.0, 7.95], [10.66, 12.88], [15.4, 17.72], [20.2, 22.35], [24.5, 26.25]];
/** pedestals, entablature over the shops, its top, cornice under the pink floors and its top, foot of the main cornice, its top */
export const [PLINTH, BEAM, LEDGE, BELT, FLOOR, TOOTH, EAVE] = [2.24, 8.0, 9.62, 13.0, 14.38, 26.75, 28.35];

export const win = (x: number, r: Pt2, w = 1.1): Win => ({ x, w, lo: r[0], hi: r[1] });
/** brown sashes with white curtains drawn aside */
export const glazed = (p: Part, w: Win, z = -0.3): void => {
  p.pane(w, z, WOOD, 2, 0, 0.065, GLASS);
  const h = hash(w.x * 2.7, w.lo);
  if (h < 0.7) for (const s of [-1, 1]) { const [a, b] = [w.x + s * w.w * 0.44, w.x + s * w.w * (0.1 + h * 0.36)]; p.flat('#eceae2', Math.min(a, b), Math.max(a, b), w.lo + 0.08, w.hi - 0.72, z + 0.012, 0.88); }
};

/** stone cut like a long diamond: four faces that rise to a short ridge */
export function gem(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number, seed = 0): void {
  const [h, y] = [(y1 - y0) / 2, (y0 + y1) / 2];
  const e = Math.min(h * 1.25, (x1 - x0) / 2);
  const o: V3[] = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
  const [r, s]: V3[] = [[x0 + e, y, z + d], [x1 - e, y, z + d]];
  const t = 0.94 + 0.12 * hash(x0 * 3.1 + seed, y0 * 1.7);
  p.quad(m, o[0], o[1], s, r, t * 0.8); p.quad(m, o[2], o[3], r, s, t * 1.08); p.tri(m, o[3], o[0], r, t * 0.95); p.tri(m, o[1], o[2], s, t * 0.95);
}
/** wall of diamonds in courses with a flat rim */
export const gems = (p: Part, x0: number, x1: number, y0: number, y1: number, holes: Win[], h = 0.33, len = 0.78, d = 0.13): void => {
  if (x1 - x0 < 0.15) return;
  coursed(x0, x1, y0, y1, h, len, holes, (a, b, c, e, r, i) => { p.box(GEM, a + 0.012, b - 0.012, c + 0.012, e - 0.012, 0, 0.035); gem(p, GEM, a + 0.03, b - 0.03, c + 0.03, e - 0.03, 0.035, d, r + i); });
};
/** corner stones, long and short in turn, each with a pointed face */
export function quoins(p: Part, x: number, side: 1 | -1, y0: number, y1: number): void {
  const n = Math.round((y1 - y0) / 0.41);
  const s = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const l = i % 2 ? 0.86 : 0.6; const [a, b] = side > 0 ? [x, x + l] : [x - l, x]; const [c, d] = [y0 + i * s + 0.012, y0 + (i + 1) * s - 0.012]; p.box(GREY, a, b, c, d, 0, 0.06); gem(p, GREY, a + 0.02, b - 0.02, c + 0.02, d - 0.02, 0.06, 0.09, i); }
}

/** entablature over the two lowest floors: beam, smooth frieze, blocks, cornice */
export function ledge(p: Part, path: Pt2[]): void {
  p.run(path, [[0, BEAM], [0.05, BEAM], [0.05, BEAM + 0.17], [0.09, BEAM + 0.18], [0.09, BEAM + 0.32], [0.14, BEAM + 0.36], [0.02, BEAM + 0.4], [0.02, BEAM + 0.9], [0.08, BEAM + 0.94]], PALE);
  teeth(p, PALE, path, BEAM + 0.94, BEAM + 1.12, 0.02, 0.3, 0.42);
  p.run(path, [[0.08, BEAM + 0.94], [0.08, BEAM + 1.12], [0.38, BEAM + 1.12], [0.38, BEAM + 1.28], [0.44, BEAM + 1.33], [0.5, BEAM + 1.5], [0.5, BEAM + 1.56], [0, LEDGE]], PALE);
}
/** band and cornice under the pink floors */
export function belt(p: Part, path: Pt2[]): void {
  p.run(path, [[0, BELT], [0.05, BELT + 0.02], [0.05, BELT + 0.14], [0.1, BELT + 0.18], [0.03, BELT + 0.24], [0.03, BELT + 0.6], [0.1, BELT + 0.66], [0.1, BELT + 0.74]], PALE);
  teeth(p, PALE, path, BELT + 0.74, BELT + 0.86, 0.05, 0.19, 0.17);
  p.run(path, [[0.1, BELT + 0.74], [0.1, BELT + 0.86], [0.26, BELT + 0.88], [0.38, BELT + 1.02], [0.38, BELT + 1.14], [0.44, BELT + 1.18], [0.44, BELT + 1.27], [0, FLOOR]], PALE);
}
/** main cornice: teeth, corbels with leaves, flowers between, deep slab with a gutter */
export function cornice(p: Part, l: number, corners: [number, number]): void {
  const path: Pt2[] = [[-corners[0], 0], [l + corners[1], 0]];
  p.run(path, [[0, TOOTH - 0.2], [0.06, TOOTH - 0.17], [0.06, TOOTH - 0.04], [0.1, TOOTH]], PALE);
  teeth(p, PALE, [[0, 0], [l, 0]], TOOTH, TOOTH + 0.24, 0.05, 0.2, 0.2);
  p.run(path, [[0.08, TOOTH], [0.08, TOOTH + 0.24], [0.24, TOOTH + 0.26], [0.24, TOOTH + 0.36], [0.06, TOOTH + 0.4], [0.06, TOOTH + 0.95]], PALE);
  const n = Math.round(l / 0.78);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * l) / n;
    stamp(p, 's35corbel', x, TOOTH + 0.42, 0.04, (q) => { bracket(q, PALE, 0, 0, 0.5, 0, 0.78, 0.26); q.box(PALE, -0.17, 0.17, 0.48, 0.56, 0, 0.86); leaf(q, PALE, [0, 0.36], [0, 0.04], 0.24, 0.42, 0.12, 0, true); });
    if (i + 1 < n) stamp(p, 's35flower', x + l / n / 2, TOOTH + 0.67, 0.06, (q) => rosette(q, PALE, 0, 0, 0, 0.17));
  }
  p.run(path, [[0.06, TOOTH + 0.95], [0.9, TOOTH + 0.95], [0.9, TOOTH + 1.12], [0.94, TOOTH + 1.18], [1.05, TOOTH + 1.36], [1.05, TOOTH + 1.42]], PALE);
  p.run(path, [[1.05, TOOTH + 1.42], [1.12, TOOTH + 1.44], [1.12, TOOTH + 1.54], [1.0, TOOTH + 1.55], [0.5, EAVE], [-0.6, EAVE + 0.08]], ZINC);
}

/** round shaft against the wall: garlanded lower third, small leaf capital */
export const shaft = (p: Part, x: number, y0: number, y1: number, z: number, r = 0.15, m: Mat = GREY): void => stamp(p, `s35shaft${m}${y0}${y1}${r}`, x, 0, z, (q) => {
  const h = y1 - y0;
  q.box(m, -r * 1.35, r * 1.35, y0, y0 + 0.09, -r * 1.35, r * 1.35, true);
  q.lathe(m, [[r * 1.3, y0 + 0.09], [r * 1.34, y0 + 0.14], [r * 1.1, y0 + 0.19], [r * 1.18, y0 + 0.23], [r * 1.02, y0 + 0.28], [r * 1.02, y0 + h * 0.3], [r * 1.14, y0 + h * 0.31], [r * 1.14, y0 + h * 0.335], [r * 0.98, y0 + h * 0.345], [r * 0.86, y1 - 0.34], [r * 0.98, y1 - 0.32], [r * 0.98, y1 - 0.28], [r * 0.86, y1 - 0.26], [r * 1.2, y1 - 0.08]], 0, 0, 14);
  q.box(m, -r * 1.4, r * 1.4, y1 - 0.08, y1, -r * 1.4, r * 1.4, true);
  q.detail(0.05, () => { for (const a of [-0.9, 0, 0.9]) { const o = new Part(); leaf(o, m, [0, y0 + 0.3], [0, y0 + h * 0.29], 0.34, 0, 0.035, 0, true); leaf(o, m, [0, y1 - 0.27], [0, y1 - 0.1], 0.5, 0.01, 0.05, 0, true); q.add(o, Math.sin(a) * r * 1.0, 0, Math.cos(a) * r * 1.0, a); } for (const s of [-1, 1]) scroll(q, m, s * r * 1.05, y1 - 0.2, y1 - 0.07, r * 0.7, 0.12, 0.09); });
});

/** first floor: frame with a woman's head, between diamonds */
export function first(p: Part, x: number): void {
  stamp(p, 's35first', x, 0, 0, (q) => {
    const w = win(0, FIRST);
    frame(q, PALE, w, 0.2, 0.1, 0.02);
    for (const s of [-1, 1]) { q.box(PALE, s * 0.86 - 0.11, s * 0.86 + 0.11, 10.4, 12.62, 0, 0.14); q.run([[s * 0.86 - 0.11, 0], [s * 0.86 + 0.11, 0]], [[0.14, 12.6], [0.19, 12.66], [0.19, 12.74], [0.14, 12.78], [0.14, 12.94], [0, BELT]], PALE); q.run([[s * 0.86 - 0.11, 0], [s * 0.86 + 0.11, 0]], [[0.2, 10.38], [0.2, 10.52], [0.14, 10.6]], PALE); }
    bevel(q, PALE, [[-0.17, 12.86], [0.17, 12.86], [0.25, 13.3], [-0.25, 13.3]], 0.02, 0.2, 0.03);
    mask(q, PALE, 0, 13.1, 0.2, 0.42);
    for (const s of [-1, 1]) scroll(q, PALE, s * 0.27, 13.02, 13.28, 0.1, 0.16, 0.14);
    // short balustrade below the sill
    q.box(PALE, -0.75, 0.75, LEDGE - 0.02, LEDGE + 0.1, 0, 0.16); q.box(PALE, -0.75, 0.75, 10.38, 10.5, 0, 0.18); q.flat('#8d877b', -0.75, 0.75, LEDGE + 0.1, 10.38, -0.02);
    for (let i = 0; i < 6; i++) q.lathe(PALE, [[0.045, LEDGE + 0.1], [0.085, LEDGE + 0.26], [0.04, 10.18], [0.07, 10.38]], -0.62 + i * 0.25, 0.08, 8);
  });
}
/** dado under the first floor between two windows */
export const dado = (p: Part, a: number, b: number): void => { if (b - a < 0.3) return; const n = Math.max(1, Math.round((b - a) / 1.1)); for (let i = 0; i < n; i++) { const [x0, x1] = [a + ((b - a) * i) / n + 0.05, a + ((b - a) * (i + 1)) / n - 0.05]; p.box(PALE, x0, x1, LEDGE + 0.08, 10.36, 0, 0.05); gem(p, PALE, x0 + 0.07, x1 - 0.07, LEDGE + 0.15, 10.29, 0.05, 0.1); } p.run([[a, 0], [b, 0]], [[0, 10.36], [0.12, 10.38], [0.12, 10.46], [0, 10.5]], PALE); };

/** second floor: window between two columns under a round gable; its parapet stands on the cornice */
export function second(p: Part, x: number, gable = true): void {
  for (const s of [-1, 1]) {
    shaft(p, x + s * 0.94, 15.32, 18.1, 0.12);
    stamp(p, 's35ped', x + s * 0.94, 0, 0, (q) => { q.box(PALE, -0.24, 0.24, FLOOR - 0.05, 15.3, 0, 0.36); q.run([[-0.24, 0], [-0.24, 0.36], [0.24, 0.36], [0.24, 0]], [[0, 15.14], [0.05, 15.18], [0.05, 15.28], [0, 15.32]], PALE); palmette(q, PALE, 0, FLOOR + 0.2, 0.36, 0.34, 0.5, 0.05, 7); });
  }
  stamp(p, `s35second${gable}`, x, 0, 0, (q) => {
    frame(q, PALE, win(0, SECOND), 0.17, 0.09);
    q.box(PALE, -0.7, 0.7, FLOOR, FLOOR + 0.12, 0.02, 0.3); q.box(PALE, -0.7, 0.7, 15.14, 15.3, 0.0, 0.32);
    q.flat('#96907f', -0.7, 0.7, FLOOR + 0.1, 15.14, 0.02);
    for (let i = 0; i < 6; i++) q.lathe(PALE, [[0.05, FLOOR + 0.12], [0.09, FLOOR + 0.3], [0.045, 14.95], [0.08, 15.14]], -0.58 + i * 0.232, 0.17, 8);
    q.run([[-1.24, 0], [1.24, 0]], [[0, 18.1], [0.3, 18.1], [0.3, 18.24], [0.33, 18.26], [0.33, 18.46]], PALE);
    stamp(q, 's35vine', 0, 18.0, 0.01, (o) => { swag(o, PALE, -0.5, 0.5, 0.0, 0.03, 0.12, 0.05, 6); });
    if (gable) segment(q, PALE, 0, 18.46, 1.36, 0.74, 0.44);
  });
}
/** third floor: gable on scrolled brackets */
export function third(p: Part, x: number, low = false): void {
  stamp(p, `s35third${low}`, x, 0, 0, (q) => {
    const w = win(0, THIRD);
    frame(q, PALE, w, 0.24, 0.11, 0, !low);
    hooded(q, PALE, 0, 22.62, 1.32, 0.62, { frieze: 0.4, drop: 0.94, gable: 0.62, out: 0.46 });
    arabesque(q, PALE, 0, 23.42, 0.08, 0.9, 0.2, 0.03);
    if (!low) for (const s of [-1, 1]) { bracket(q, PALE, s * 0.72, 19.62, 20.02, 0, 0.2, 0.2); leaf(q, PALE, [s * 0.72, 19.72], [s * 0.72, 19.5], 0.5, 0.02, 0.06, 0, true); }
  });
}
/** top floor: frame with ears, a head on its keystone, a garland below the sill */
export const fourth = (p: Part, x: number): void => stamp(p, 's35fourth', x, 0, 0, (q) => {
  const w = win(0, FOURTH);
  eared(q, PALE, w, 0, 0.94, 26.62, 0.1, 0.1);
  // the head of the window is a flat arch
  const [r, a] = [1.25, 0.456];
  q.arc(PALE, 0, 26.25 - r, r - 0.03, r + 0.3, -0.24, 0.07, Math.PI / 2 - a, Math.PI / 2 + a, 8);
  for (const s of [-1, 1]) q.tri(PALE, [s * 0.55, 26.27, -0.02], [s * (s > 0 ? 0.55 : 0.2), 26.27 - (s > 0 ? 0.16 : 0.0), -0.02], [s * (s > 0 ? 0.2 : 0.55), 26.27 - (s > 0 ? 0 : 0.16), -0.02]);
  bevel(q, PALE, [[-0.13, 26.2], [0.13, 26.2], [0.2, 26.7], [-0.2, 26.7]], 0, 0.2, 0.03); mask(q, PALE, 0, 26.5, 0.18, 0.4);
  for (const s of [-1, 1]) { scroll(q, PALE, s * 0.3, 26.5, 26.76, 0.05, 0.14, 0.16); rosette(q, PALE, s * 0.8, 26.36, 0.12, 0.07); }
  q.run([[-0.98, 0], [0.98, 0]], [[0, 24.3], [0.1, 24.32], [0.2, 24.4], [0.2, 24.47], [0, 24.52]], PALE);
  swag(q, PALE, -0.62, 0, 24.24, 0.06, 0.14, 0.055, 6); swag(q, PALE, 0, 0.62, 24.24, 0.06, 0.14, 0.055, 6); palmette(q, PALE, 0, 24.02, 0.04, 0.3, 0.26, 0.06, 5);
  for (const s of [-1, 1]) q.box(PALE, s * 0.8 - 0.1, s * 0.8 + 0.1, 24.02, 24.32, 0, 0.09);
});
/** carved band between the windows of the top floor */
export function band(p: Part, a: number, b: number): void {
  if (b - a < 0.25) return;
  p.box(GREY, a, b, 24.1, 24.42, 0, 0.03); p.box(PALE, a, b, 24.08, 24.12, 0, 0.055); p.box(PALE, a, b, 24.4, 24.44, 0, 0.055);
  const n = Math.max(1, Math.round((b - a) / 0.3));
  for (let i = 0; i < n; i++) stamp(p, 's35band', a + ((i + 0.5) * (b - a)) / n, 24.26, 0.03, (q) => { rosette(q, PALE, 0, 0, 0, 0.075); for (const s of [-1, 1]) leaf(q, PALE, [s * 0.05, 0], [s * 0.15, 0.05 * s], 0.6, 0, 0.025, 0, true); });
}
/** pink wall of the three upper floors with its brown joints */
export function rose(p: Part, x0: number, x1: number, wins: Win[]): void {
  joints(p, SEAM, x0, x1, FLOOR + 0.92, 24.0, 0.375, wins, 1.0);
  joints(p, SEAM, x0, x1, 24.5, TOOTH - 0.22, 0.375, wins, 1.0);
}

/** pier of the shop floors: rough pedestal, smooth shaft, plain capital */
export function pier(p: Part, a: number, b: number): void {
  p.box(FOOT, a - 0.06, b + 0.06, 0, 0.62, 0, 0.36); p.run([[a - 0.06, 0], [a - 0.06, 0.36], [b + 0.06, 0.36], [b + 0.06, 0]], [[0, 0.6], [0, 0.64], [-0.06, 0.74]], FOOT);
  p.box(FOOT, a, b, 0.62, 1.92, 0, 0.3); bevel(p, FOOT, [[a + 0.12, 0.86], [b - 0.12, 0.86], [b - 0.12, 1.8], [a + 0.12, 1.8]], 0.3, 0.05, 0.05);
  p.run([[a, 0], [a, 0.3], [b, 0.3], [b, 0]], [[0, 1.9], [0.06, 1.94], [0.08, 2.04], [0, 2.08], [0, 2.1], [0.03, 2.12], [0.03, 2.2], [-0.05, 2.3]], FOOT);
  p.box(PALE, a + 0.06, b - 0.06, 2.2, 7.6, 0, 0.24);
  p.run([[a + 0.06, 0], [a + 0.06, 0.24], [b - 0.06, 0.24], [b - 0.06, 0]], [[0, 7.36], [0.04, 7.39], [0.04, 7.45], [0, 7.48], [0, 7.66], [0.09, 7.78], [0.11, 7.8], [0.11, 7.96], [0, BEAM]], PALE);
}
/** shop below, window of the mezzanine above, plain panel between */
export function bays(p: Part, x: number, half: number, jamb: number, awning: boolean, door: boolean): void {
  const mez: Win = { x, w: half * 2, lo: MEZZ[0], hi: MEZZ[1] };
  p.pane(mez, -0.38, SHOP, 2, 1, 0.06, GLASS); p.box(SHOP, x - half, x + half, 6.62, 6.67, -0.36, -0.28);
  // panel, sill, lintel
  p.box(PALE, x - half - jamb, x + half + jamb, STORE[1], MEZZ[0], -0.36, 0.06); bevel(p, PALE, [[x - half + 0.1, 5.16], [x + half - 0.1, 5.16], [x + half - 0.1, 5.66], [x - half + 0.1, 5.66]], 0.06, 0.04, 0.04);
  p.run([[x - half - jamb, 0], [x + half + jamb, 0]], [[0.06, 5.78], [0.12, 5.82], [0.18, 5.92], [0.18, 5.99], [-0.3, 6.03]], PALE); p.run([[x - half - jamb, 0], [x + half + jamb, 0]], [[0.06, 4.9], [0.1, 4.92], [0.1, 5.02], [0.06, 5.06]], PALE);
  for (const s of [-1, 1]) { const c = x + s * (half + jamb / 2); p.box(PALE, c - jamb / 2, c + jamb / 2, 2.2, BEAM, 0, 0.12); p.box(FOOT, c - jamb / 2, c + jamb / 2, 0, 2.2, 0, 0.16); p.run([[c - jamb / 2, 0], [c + jamb / 2, 0]], [[0.12, 7.7], [0.18, 7.78], [0.18, 7.96], [0, BEAM]], PALE); }
  // shop front in dark bronze: transom, stall board, door leaf
  p.pane({ x, w: half * 2, lo: 3.72, hi: STORE[1] }, -0.44, SHOP, 1, 1, 0.07, '#20272a'); p.box(SHOP, x - half, x + half, 3.62, 3.74, -0.46, -0.36);
  const cut = door ? x - half * 0.32 : x;
  for (const [a, b] of [[x - half, cut], [cut, x + half]]) p.pane({ x: (a + b) / 2, w: b - a, lo: 0.12, hi: 3.64 }, -0.44, SHOP, 1, 1, 0.075, '#4d4a42');
  p.box(SHOP, x - half, x + half, 0, 0.3, -0.46, -0.36); p.limb('metal#b59a62', [cut + 0.1, 1.0, -0.36], [cut + 0.1, 1.65, -0.36], 0.016, 0.016, 6);
  if (awning) {
    const [y0, y1, d]: V3 = [3.28, 4.5, 0.86];
    const c: Mat = '#262c34';
    for (const k of [0, 0.012]) { const q: [V3, V3, V3, V3] = [[x - half + 0.04, y0 + k, d], [x + half - 0.04, y0 + k, d], [x + half - 0.04, y1 + k, -0.2], [x - half + 0.04, y1 + k, -0.2]]; if (k) p.quad(p.canvas(c), ...q); else p.quad(p.canvas(c), q[1], q[0], q[3], q[2], 0.7); }
    p.box(p.canvas(c), x - half + 0.04, x + half - 0.04, y0 - 0.14, y0 + 0.01, d - 0.01, d, true);
    for (const s of [-1, 1]) p.limb('metal#5b5f60', [x + s * (half - 0.08), y0, d - 0.02], [x + s * (half - 0.08), 3.3, -0.3], 0.014, 0.014, 5);
    // W on the cloth
    const at = (u: number, t: number): V3 => [x + u, y0 + (y1 - y0) * t + 0.02, d - (d + 0.2) * t + 0.012];
    p.detail(0.03, () => { for (const [u, v] of [[-0.22, -0.11], [0, -0.11], [0, 0.11], [0.22, 0.11]]) p.quad('cloth#c9cbc8', at(v - 0.012, 0.42), at(v + 0.012, 0.42), at(u + 0.012, 0.74), at(u - 0.012, 0.74)); p.quad('cloth#a9aca9', at(-0.26, 0.28), at(0.26, 0.28), at(0.26, 0.31), at(-0.26, 0.31)); });
  }
}

/** window of an attic in a stone frame: arched light between two half columns, round gable, scrolls at its feet */
export const aedicule = (p: Part, x: number, y: number, z: number): void => stamp(p, `s35aed${y}`, x, y, z, (q) => {
  const w: Win = { x: 0, w: 0.96, lo: 0.75, hi: 3.0, arch: true };
  q.wall(PALE, -1.0, 1.0, 0, 3.2, [w], 0, 0.25);
  q.pane(w, -0.22, WOOD, 2, 0, 0.06, GLASS); archivolt(q, PALE, 0, 2.52, [[0.48, 0.56, 0.05], [0.56, 0.64, 0.09]]);
  bevel(q, PALE, [[-0.08, 2.98], [0.08, 2.98], [0.12, 3.24], [-0.12, 3.24]], 0, 0.15, 0.02);
  q.box(PALE, -0.52, 0.52, 0, 0.72, -0.05, 0.05); q.run([[-0.6, 0], [0.6, 0]], [[0, 0.66], [0.12, 0.7], [0.12, 0.77], [-0.1, 0.8]], PALE);
  for (const s of [-1, 1]) {
    q.box(PALE, s * 0.82 - 0.2, s * 0.82 + 0.2, 0, 0.78, 0, 0.26); shaft(q, s * 0.82, 0.78, 3.0, 0.08, 0.13, PALE);
    // big scroll that leans against the side
    q.box(PALE, s * 1.0 - 0.001, s * 1.62, 0, 0.55, -0.24, 0.02); scroll(q, PALE, s * 1.42, 0.45, 1.05, 0.02, 0.2, 0.5); scroll(q, PALE, s * 1.12, 1.35, 1.75, 0.02, 0.16, 0.26); leaf(q, PALE, [s * 1.34, 0.95], [s * 1.08, 1.75], 0.5, -0.06, 0.12, s * 0.12, true);
    q.quad(ZINC, [s * 1.0, 0, s > 0 ? 0 : -2.2], [s * 1.0, 0, s > 0 ? -2.2 : 0], [s * 1.0, 3.3, s > 0 ? -2.2 : 0], [s * 1.0, 3.3, s > 0 ? 0 : -2.2]);
  }
  q.run([[-1.06, -0.1], [-1.06, 0.24], [1.06, 0.24], [1.06, -0.1]], [[0, 3.0], [0.04, 3.02], [0.04, 3.22], [0.16, 3.28], [0.24, 3.4], [0.24, 3.46], [0, 3.5]], PALE); q.box(PALE, -1.06, 1.06, 3.0, 3.48, -0.2, 0.24);
  const [h, rise] = [1.28, 0.62];
  const r = (h * h + rise * rise) / (2 * rise);
  const a = Math.asin(h / r);
  q.arc(PALE, 0, 3.44 + rise - r, r - 0.12, r - 0.02, -0.2, 0.4, Math.PI / 2 - a, Math.PI / 2 + a, 16); q.arc(ZINC, 0, 3.44 + rise - r, r - 0.02, r + 0.06, -0.2, 0.48, Math.PI / 2 - a, Math.PI / 2 + a, 16); q.arc(PALE, 0, 3.44 + rise - r, r - rise + 0.02, r - 0.1, -0.2, 0.12, Math.PI / 2 - a * 0.92, Math.PI / 2 + a * 0.92, 16);
  palmette(q, PALE, 0, 3.5, 0.12, 1.1, 0.42, 0.08, 9);
  // zinc vault back into the roof
  q.curve(() => { const n = 12; for (let i = 0; i < n; i++) { const [b, c] = [i, i + 1].map((k): Pt2 => { const t = Math.PI / 2 - a + (2 * a * k) / n; return [Math.cos(t) * (r + 0.02), 3.44 + rise - r + Math.sin(t) * (r + 0.02)]; }); q.quad(ZINC, [b[0], b[1], -0.1], [b[0], b[1], -2.4], [c[0], c[1], -2.4], [c[0], c[1], -0.1]); } });
});

/** dormer of the slate roof: brown window in a zinc frame under a flat round gable */
export function dormer(p: Part, x: number, y: number, z: number): void {
  p.pane({ x, w: 1.0, lo: y + 0.3, hi: y + 1.75 }, z - 0.06, WOOD, 2, 0, 0.06, GLASS);
  if (hash(x * 1.9, z + p.pos.length % 7) < 0.4) p.box('#77654a', x - 0.46, x + 0.46, y + 1.15, y + 1.74, z - 0.05, z - 0.02);
  stamp(p, 's35dormer', x, y, z, (q) => {
    const m: Mat = '#a7aba6';
    for (const s of [-1, 1]) { q.box(m, s * 0.62 - 0.13, s * 0.62 + 0.13, 0, 1.84, -0.1, 0.06); q.box(m, s * 0.64 - 0.08, s * 0.64 + 0.08, 0.3, 1.7, 0.06, 0.09); q.quad(ZINC, [s * 0.74, 0, s > 0 ? 0 : -2.2], [s * 0.74, 0, s > 0 ? -2.2 : 0], [s * 0.74, 1.9, s > 0 ? -2.2 : 0], [s * 0.74, 1.9, s > 0 ? 0 : -2.2]); }
    q.box(m, -0.75, 0.75, 0.12, 0.3, -0.1, 0.1); q.box(m, -0.75, 0.75, 1.74, 1.9, -0.1, 0.09);
    const [h, rise] = [0.9, 0.4];
    const r = (h * h + rise * rise) / (2 * rise);
    const a = Math.asin(h / r);
    const c = 1.9 + rise - r;
    q.run([[-0.88, 0], [0.88, 0]], [[0, 1.86], [0.12, 1.88], [0.2, 1.94], [0, 1.97]], m);
    q.arc(m, 0, c, r - 0.1, r, -0.1, 0.2, Math.PI / 2 - a, Math.PI / 2 + a, 12); q.arc(m, 0, c, r - rise, r - 0.08, -0.1, 0.04, Math.PI / 2 - a * 0.95, Math.PI / 2 + a * 0.95, 12);
    q.curve(() => { const n = 10; for (let i = 0; i < n; i++) { const [b, d] = [i, i + 1].map((k): Pt2 => { const t = Math.PI / 2 - a + (2 * a * k) / n; return [Math.cos(t) * (r + 0.02), c + Math.sin(t) * (r + 0.02)]; }); q.quad(ZINC, [b[0], b[1], 0.24], [b[0], b[1], -2.4], [d[0], d[1], -2.4], [d[0], d[1], 0.24]); } });
  });
}

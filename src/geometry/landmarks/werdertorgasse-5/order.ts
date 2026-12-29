import type { Pt2 } from '../../../types';
import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { husks, scroll, smooth, spiral, strip, swag } from '../../heroes/palaceKit';
import { leaf, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { archivolt, frame, joints, keystone } from '../arkaden/kit';
import { segment } from '../arkaden/house';
import { arabesque } from '../einzelhaus/kit';
import { bevel, blocks, bracket, capital, hash, headKey, stamp, teeth } from '../palais-ephrussi/kit';

/** Members of the fronts of Werdertorgasse 5 and 7, floor by floor. Heights over the street were read in two photographs of the corner with cameras fitted to the plan. */

export const [STONE, WALL, TRIM, CREAM]: Mat[] = ['#cfc9bc', '#dcd7cd', '#e2ded5', '#e0cfae'];
export const [SASH, BRONZE, OAK, RED, IRON, SHEET]: Mat[] = ['#eeebe3', '#3b3027', '#5e3a26', '#5c2a1b', 'metal#2a2b2d', 'metal#7e888b'];
export const GLASS = '#47545b';
export const Y = { plinth: 1.0, spring: 3.3, ledge: 4.95, mezz: 5.8, belt: 9.3, floor: 10.2, rail: 11.05, beam: 13.66, gable: 14.3, sill2: 15.72, key: 20.05, attic: 20.44, spring4: 22.2, cap: 23.83, frieze: 24.3, soffit: 25.46, eave: 26.47, top: 28.1, low: 24.75 };
/** sills and heads: mezzanine, first and second floor */
export const [MEZ, ONE, TWO]: Pt2[] = [[6.6, 8.55], [11.12, 13.45], [15.75, 17.95]];
export const win = (x: number, w: number, r: Pt2): Win => ({ x, w, lo: r[0], hi: r[1] });

/** white casements with a cross bar; curtains, blinds or nothing behind them */
export function glazed(p: Part, w: Win, z = -0.27, m: Mat = SASH): void {
  p.pane(w, z, m, 2, 0, 0.07, GLASS);
  const [l, r] = [w.x - w.w / 2, w.x + w.w / 2];
  const bar = w.arch ? w.hi - w.w / 2 : w.lo + (w.hi - w.lo) * 0.72;
  p.box(m, l, r, bar - 0.05, bar + 0.05, z, z + 0.09); p.box(m, l, r, bar - 0.075, bar - 0.045, z + 0.09, z + 0.12);
  p.detail(0.035, () => p.flat(m, l, r, w.lo + (bar - w.lo) * 0.5 - 0.02, w.lo + (bar - w.lo) * 0.5 + 0.02, z + 0.05));
  const h = hash(w.x * 2.3, w.lo + 1.7);
  if (h < 0.22) p.flat('#c9c4b6', l + 0.07, r - 0.07, bar - (bar - w.lo) * h * 2, bar - 0.06, z + 0.012, 0.85);
  else if (h < 0.7) for (const s of [-1, 1]) { const [a, b] = [w.x + s * w.w * 0.43, w.x + s * w.w * (0.08 + (h - 0.2) * 0.5)]; p.flat('#e6e2d6', Math.min(a, b), Math.max(a, b), w.lo + 0.07, bar - 0.06, z + 0.012, 0.85); }
}

/** half a fluted column with a leafy capital, r thick at its foot */
export const column = (p: Part, x: number, y0: number, y1: number, z: number, r: number, m: Mat = TRIM): void => stamp(p, `w5col${m}${(y1 - y0).toFixed(2)}${r}`, x, y0, z, (q) => {
  const h = y1 - y0;
  const c = h - r * 2.5;
  q.box(m, -r * 1.35, r * 1.35, 0, r * 0.5, -r, r * 1.35);
  q.lathe(m, [[r * 1.3, r * 0.5], [r * 1.36, r * 0.72], [r * 1.16, r * 0.98], [r * 1.08, r * 1.1], [r * 1.22, r * 1.3], [r * 1.04, r * 1.55], [r, r * 1.7]], 0, 0, 18);
  const n = 11;
  const at = (i: number, y: number): V3 => { const [a, k] = [-1.75 + (3.5 * i) / (2 * n), (i % 2 ? 0.9 : 1.02) * r * (1 - (0.14 * y) / h)]; return [Math.sin(a) * k, y, Math.cos(a) * k]; };
  const [a, b] = [r * 1.7, c - r * 0.25];
  q.curve(() => { for (let i = 0; i < 2 * n; i++) q.quad(m, at(i, a), at(i + 1, a), at(i + 1, b), at(i, b)); });
  q.lathe(m, [[r * 0.86, c - r * 0.3], [r * 1.02, c - r * 0.2], [r * 1.02, c - r * 0.06], [r * 0.86, c], [r * 0.88, c + r * 1.2], [r * 1.25, h - r * 0.42]], 0, 0, 14);
  for (const [k, lo, hi, w, t] of [[5, 0, 1.1, 0.62, 0], [4, 0.55, 1.75, 0.6, 0.5]] as Array<[number, number, number, number, number]>) for (let i = 0; i < k; i++) {
    const o = new Part();
    leaf(o, m, [0, c + lo * r], [0, c + hi * r], w, 0, r * 0.42, 0, true);
    const u = ((i - (k - 1) / 2) / k) * 3.9 + t * 0;
    q.add(o, Math.sin(u) * r * 0.9, 0, Math.cos(u) * r * 0.9, u);
  }
  for (const s of [-1, 1]) { q.arc(m, s * r * 1.1, h - r * 0.72, 0, r * 0.38, r * 0.5, r * 1.12, 0, Math.PI * 2, 12); q.arc(m, s * r * 1.1, h - r * 0.72, r * 0.2, r * 0.4, r * 1.12, r * 1.24, 0, Math.PI * 2, 12); }
  rosette(q, m, 0, h - r * 0.42, r * 1.15, r * 0.32);
  q.box(m, -r * 1.42, r * 1.42, h - r * 0.36, h, -r, r * 1.36);
});

const BAL: Pt2[] = [[0.07, 0], [0.07, 0.07], [0.04, 0.11], [0.1, 0.3], [0.085, 0.42], [0.042, 0.66], [0.062, 0.72], [0.042, 0.78], [0.075, 0.9], [0.075, 1]];
/** balusters between two rails; `dark` closes the space behind them */
export function rail(p: Part, x0: number, x1: number, y: number, h: number, z: number, step = 0.235): void {
  if (x1 - x0 < 0.15) return;
  p.box(TRIM, x0, x1, y, y + 0.11, z - 0.11, z + 0.11, true); p.box(TRIM, x0, x1, y + h - 0.14, y + h, z - 0.12, z + 0.12, true);
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 0; i < n; i++) stamp(p, `w5bal${h.toFixed(2)}`, x0 + ((i + 0.5) * (x1 - x0)) / n, y + 0.11, z, (q) => q.lathe(TRIM, BAL.map(([r, v]): Pt2 => [r, v * (h - 0.25)]), 0, 0, 10));
}
/** panelled post with a moulded head */
export function post(p: Part, x: number, w: number, y: number, h: number, z0: number, z1: number): void {
  p.box(TRIM, x - w / 2, x + w / 2, y, y + h, z0, z1, true);
  const ring: Pt2[] = [[x - w / 2, z0], [x - w / 2, z1], [x + w / 2, z1], [x + w / 2, z0]];
  p.run(ring, [[0.03, y], [0.03, y + 0.08], [0, y + 0.12]], TRIM);
  p.run(ring, [[0, y + h - 0.2], [0.03, y + h - 0.17], [0.05, y + h - 0.1], [0.09, y + h - 0.07], [0.09, y + h], [-0.05, y + h + 0.02]], TRIM);
  const [a, b, c, d] = [x - w / 2 + 0.07, x + w / 2 - 0.07, y + 0.19, y + h - 0.27];
  if (b - a > 0.08) for (const [e, f, g, k] of [[a, b, c, c + 0.03], [a, b, d - 0.03, d], [a, a + 0.03, c, d], [b - 0.03, b, c, d]]) p.box(TRIM, e, f, g, k, z1, z1 + 0.025);
}

// ---------------------------------------------------------------- shop floor

/** round opening of the shop floor: long and short blocks round it, woman's head on the keystone */
export function arch(p: Part, x: number, r: number, spring: number, foot: number): void {
  const R = r + 0.42;
  archivolt(p, STONE, x, spring, [[r, r + 0.1, 0.05], [r + 0.1, r + 0.17, 0.09]], 0, 0, Math.PI, 26);
  for (const s of [-1, 1]) {
    for (const [a, b, d] of [[0, 0.1, 0.05], [0.1, 0.17, 0.09]]) p.box(STONE, Math.min(x + s * (r + a), x + s * (r + b)), Math.max(x + s * (r + a), x + s * (r + b)), foot, spring, 0, d);
    const n = 6;
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((k) => ((Math.PI / 2 - 0.17) * k) / n + (k === i ? 0.012 : -0.012));
      const q = (t: number, e: number): Pt2 => [x + s * Math.cos(t) * e, spring + Math.sin(t) * e];
      const [e, d] = i % 2 ? [r + 0.19, 0.07] : [r + 0.04, 0.15];
      const o: Pt2[] = [q(a, e), q(a, R), q((a + b) / 2, R), q(b, R), q(b, e), q((a + b) / 2, e)];
      bevel(p, STONE, s > 0 ? o : o.reverse(), 0, d, 0.025, 0.96 + 0.08 * hash(i + x, s));
    }
    const rows = Math.max(2, Math.round((spring - foot) / 0.42 / 2) * 2);
    const h = (spring - foot) / rows;
    for (let i = 0; i < rows; i++) { const wide = (rows - i) % 2 === 0; const [a, b] = [wide ? r + 0.04 : r + 0.19, R]; const [u, v] = [Math.min(x + s * a, x + s * b), Math.max(x + s * a, x + s * b)]; bevel(p, STONE, [[u, foot + i * h + 0.012], [v, foot + i * h + 0.012], [v, foot + (i + 1) * h - 0.012], [u, foot + (i + 1) * h - 0.012]], 0, wide ? 0.15 : 0.07, 0.025, 0.96 + 0.08 * hash(i, x)); }
  }
  stamp(p, `w5head${r}`, x, spring + r, 0, (q) => headKey(q, STONE, 0, -0.04, 0.7, 0.3, 0.44, 0.03, 0.3));
}
/** strip on a pier in long and short blocks under a small capital with three flowers */
export const lesene = (p: Part, x: number, w: number): void => stamp(p, `w5les${w}`, x, 0, 0, (q) => {
  const [y0, y1] = [Y.plinth, 4.5];
  const n = 7;
  const h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const [e, d] = i % 2 ? [w / 2 - 0.05, 0.13] : [w / 2, 0.2]; bevel(q, STONE, [[-e, y0 + i * h + 0.012], [e, y0 + i * h + 0.012], [e, y0 + (i + 1) * h - 0.012], [-e, y0 + (i + 1) * h - 0.012]], 0, d, 0.025); }
  q.box(STONE, -w / 2, w / 2, y1, 4.86, 0, 0.16);
  const ring: Pt2[] = [[-w / 2, 0], [-w / 2, 0.16], [w / 2, 0.16], [w / 2, 0]];
  q.run(ring, [[0, y1], [0.04, y1 + 0.03], [0.04, y1 + 0.07], [0, y1 + 0.1], [0, 4.74], [0.05, 4.78], [0.08, 4.87], [0.08, Y.ledge], [0, Y.ledge]], STONE);
  for (const u of [-1, 0, 1]) rosette(q, STONE, u * w * 0.29, 4.68, 0.16, 0.062);
});
/** smooth blocks round the arches, plinth with cellar windows, great ledge over them */
export function shops(p: Part, l: number, list: Array<{ x: number; r: number; door?: boolean }>, strips: number[], ends: [number, number] = [0, 0]): void {
  const spring = Y.spring;
  p.wall(STONE, 0, l, 0, Y.ledge + 0.05, list.map((o): Win => ({ x: o.x, w: o.r * 2, lo: o.door ? 0 : Y.plinth + 0.02, hi: spring + o.r, arch: true })), 0, 0.42);
  blocks(p, STONE, 0.01, l - 0.01, Y.plinth, Y.ledge - 0.06, 0.55, 0, 0.09, { arches: list.map((o) => ({ x: o.x, y: spring, r: o.r + 0.42 })), len: 1.5 });
  // plinth
  let a = -ends[0];
  for (const o of [...list.filter((o) => o.door), null]) {
    const b = o ? o.x - o.r - 0.17 : l + ends[1];
    p.box(STONE, a, b, 0, 0.84, 0, 0.17); p.box(STONE, a, b, 0, 0.26, 0, 0.23);
    p.run([[a, 0], [b, 0]], [[0.17, 0.82], [0.26, 0.87], [0.26, 0.95], [0.18, 0.99], [0, Y.plinth + 0.04]], STONE);
    a = o ? o.x + o.r + 0.17 : a;
  }
  for (const o of list) {
    arch(p, o.x, o.r, spring, o.door ? 0.02 : Y.plinth + 0.02);
    if (!o.door) { p.flat('#1f2123', o.x - 0.42, o.x + 0.42, 0.34, 0.72, 0.175); p.detail(0.03, () => { for (let i = 0; i < 7; i++) p.box(IRON, o.x - 0.4 + i * 0.133 - 0.01, o.x - 0.4 + i * 0.133 + 0.01, 0.34, 0.72, 0.176, 0.19); }); }
  }
  for (const x of strips) lesene(p, x, 0.52);
}
export function ledge(p: Part, path: Pt2[]): void {
  const y = Y.ledge;
  p.run(path, [[0, y - 0.02], [0.05, y], [0.05, y + 0.12], [0.1, y + 0.15], [0.1, y + 0.24], [0.03, y + 0.29], [0.03, y + 0.5], [0.1, y + 0.55], [0.22, y + 0.6], [0.3, y + 0.62], [0.3, y + 0.72], [0.36, y + 0.77], [0.36, y + 0.8], [0, Y.mezz + 0.02]], STONE);
}
/** bronze window with curling ironwork in its head */
export function shopWindow(p: Part, x: number, r: number, m: Mat = BRONZE, wood = false): void {
  const z = -0.34;
  const [y, s] = [Y.plinth + 0.02, Y.spring];
  p.pane({ x, w: r * 2, lo: y, hi: s + r, arch: true }, z, m, 3, 0, 0.09, '#3a4342');
  p.box(m, x - r, x + r, s - 0.16, s + 0.03, z, z + 0.12); p.box(m, x - r, x + r, y, y + (wood ? 0.6 : 0.14), z, z + 0.09); p.box(m, x - r, x + r, 2.24, 2.32, z, z + 0.08);
  if (!wood) p.flat('#8f988c', x - r + 0.1, x + r - 0.1, y + 0.16, 2.2, z + 0.013, 0.6);
  else return;
  stamp(p, `w5iron${r}`, x, s, z + 0.09, (q) => q.detail(0.03, () => { for (const e of [-1, 1]) for (const [u, v, k, a, t] of [[0.24, 0.24, 0.17, 0.1, 1.4], [0.6, 0.2, 0.15, 0.6, -1.3], [0.36, 0.62, 0.15, 0.2, 1.3], [0.12, 0.5, 0.09, 0, -1.2]]) strip(q, IRON, spiral(e * u * r, v * r, k * r, e > 0 ? a : 0.5 - a, e * t, 18), Array(19).fill(0.03), 0, 0.025); }));
}
/** panelled double door with a glazed head */
export function door(p: Part, x: number, r: number, m: Mat): void {
  const [z, s] = [-0.36, Y.spring];
  p.pane({ x, w: r * 2, lo: s - 0.08, hi: s + r, arch: true }, z, m, 3, 0, 0.1, '#3a4342');
  p.box(m, x - r, x + r, s - 0.2, s, z, z + 0.14); p.box('#b4ad9f', x - r, x + r, 0, 0.13, z - 0.2, 0.16);
  for (const e of [-1, 1]) {
    const [c, h] = [x + (e * r) / 2, r / 2 - 0.015];
    p.box(m, c - h, c + h, 0.13, s - 0.2, z - 0.05, z);
    p.flat('glass#2f3a3e', c - h + 0.12, c + h - 0.12, 1.32, s - 0.4, z + 0.006);
    for (const [a, b, d, f] of [[c - h, c - h + 0.12, 0.13, s - 0.2], [c + h - 0.12, c + h, 0.13, s - 0.2], [c - h, c + h, 1.14, 1.32], [c - h, c + h, s - 0.4, s - 0.2], [c - h, c + h, 0.13, 0.3]]) p.box(m, a, b, d, f, z, z + 0.05);
    bevel(p, m, [[c - h + 0.17, 0.38], [c + h - 0.17, 0.38], [c + h - 0.17, 1.06], [c - h + 0.17, 1.06]], z, 0.05, 0.04, 1.2);
    p.box('metal#b8995a', x + e * 0.1 - 0.014, x + e * 0.1 + 0.014, 1.12, 1.5, z + 0.05, z + 0.12);
  }
  p.box(m, x - 0.045, x + 0.045, 0.13, s - 0.2, z, z + 0.09);
}

// ---------------------------------------------------------------- mezzanine and the cornice under the first floor

/** wall in long bands with deep grooves, cut out round the windows */
export const bandsOf = (p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, h: number, wins: Win[], len = 99, d = 0.065): void => blocks(p, m, x0, x1, y0, y1, h, 0, d, { wins, len });
/** window between long and short blocks: straight hood over a frieze with a head, sill with an apron */
export const low = (p: Part, x: number): void => stamp(p, 'w5low', x, 0, 0, (q) => {
  const h = 0.5;
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const wide = i % 2 === 0; const [a, b] = [h, wide ? 0.86 : 0.74]; const y = 6.6 + i * 0.33; const [u, v] = s > 0 ? [a, b] : [-b, -a]; bevel(q, TRIM, [[u, y + 0.01], [v, y + 0.01], [v, y + 0.32], [u, y + 0.32]], 0, wide ? 0.13 : 0.09, 0.02); }
  q.box(TRIM, -0.74, 0.74, 8.55, 8.68, 0, 0.09); q.box(TRIM, -0.74, 0.74, 8.68, 8.94, 0, 0.06);
  q.run([[-0.8, 0], [0.8, 0]], [[0.06, 8.92], [0.12, 8.95], [0.2, 9.0], [0.28, 9.02], [0.28, 9.1], [0.33, 9.16], [0.33, 9.19], [0, 9.22]], TRIM);
  q.box(TRIM, -0.15, 0.15, 8.5, 8.94, 0, 0.12); mask(q, TRIM, 0, 8.74, 0.1, 0.42);
  q.run([[-0.92, 0], [0.92, 0]], [[0, 6.4], [0.06, 6.42], [0.16, 6.5], [0.16, 6.57], [0, 6.6]], TRIM); q.box(TRIM, -0.84, 0.84, 6.12, 6.42, 0, 0.05);
});
/** cornice on small blocks that carries the balconies */
export function belt(p: Part, path: Pt2[], l: number, skip: Array<Pt2> = []): void {
  const y = Y.belt;
  if (path.length) {
  p.run(path, [[0, y - 0.04], [0.04, y], [0.04, y + 0.12], [0.1, y + 0.16], [0.1, y + 0.24]], TRIM);
  teeth(p, TRIM, path, y + 0.24, y + 0.34, 0.04, 0.13, 0.13);
  p.run(path, [[0.06, y + 0.24], [0.06, y + 0.62], [0.42, y + 0.62], [0.42, y + 0.74], [0.46, y + 0.77], [0.52, y + 0.86], [0.52, y + 0.89], [0, Y.floor + 0.01]], TRIM);
  }
  const n = Math.round(l / 0.45);
  for (let i = 0; i < n; i++) { const x = ((i + 0.5) * l) / n; if (!skip.some(([a, b]) => x > a && x < b)) stamp(p, 'w5mod', x, y + 0.38, 0.05, (q) => { bracket(q, TRIM, 0, 0, 0.24, 0, 0.32, 0.17); q.box(TRIM, -0.11, 0.11, 0.19, 0.24, 0, 0.35); }); }
}
/** balcony before x with two great scrolls; the men below them are sculptures, their pedestals and caps stand here */
export function balcony(p: Part, x: number, half: number, d: number, at: number, men: boolean): void {
  const y = Y.floor;
  p.box(TRIM, x - half, x + half, y - 0.26, y, 0, d, true);
  p.run([[x - half, 0], [x - half, d], [x + half, d], [x + half, 0]], [[0, y - 0.28], [0.03, y - 0.25], [0.03, y - 0.14], [0.1, y - 0.09], [0.13, y - 0.02], [0.13, y], [0, y + 0.02]], TRIM);
  // sunk fields in its underside
  p.detail(0.06, () => { const n = Math.round((half * 2 - 0.4) / 0.62); for (let i = 0; i < n; i++) { const c = x - half + 0.2 + ((i + 0.5) * (half * 2 - 0.4)) / n; for (const [a, b, e, f] of [[c - 0.24, c + 0.24, 0.62, 0.66], [c - 0.24, c + 0.24, d - 0.16, d - 0.12], [c - 0.24, c - 0.2, 0.62, d - 0.12], [c + 0.2, c + 0.24, 0.62, d - 0.12]]) p.box(TRIM, a, b, y - 0.31, y - 0.26, e, f, true); } });
  for (const s of [-1, 1]) {
    stamp(p, `w5great${d}`, x + s * at, 0, 0, (q) => {
      bracket(q, TRIM, 0, 9.12, y - 0.24, 0, d * 0.94, 0.42);
      for (const e of [-1, 1]) { strip(q, TRIM, smooth([[e * 0.17, 9.2], [e * 0.17, 9.4], [e * 0.17, 9.8]], 2), Array(5).fill(0.05), d * 0.9, 0.03); q.on(e > 0 ? [0.21, d] : [-0.21, 0], e > 0 ? [0.21, 0] : [-0.21, d], (o, l) => { const u = (v: number): number => (e > 0 ? l - v : v); strip(o, TRIM, spiral(u(d * 0.68), 9.62, 0.2, 0.25, e > 0 ? 1.6 : -1.6, 20), Array(21).fill(0.045), 0, 0.03); strip(o, TRIM, spiral(u(d * 0.26), 9.42, 0.12, 0.7, e > 0 ? -1.4 : 1.4, 16), Array(17).fill(0.04), 0, 0.03); }); }
      leaf(q, TRIM, [0, 9.7], [0, 9.2], 0.5, d * 0.62, 0.12, 0, true);
    });
    if (men) stamp(p, 'w5man', x + s * at, 0, 0, (q) => {
      // cap over the head, tapering pedestal under the drapery
      q.box(TRIM, -0.21, 0.21, 8.72, 9.12, 0, 0.3); q.run([[-0.21, 0], [-0.21, 0.3], [0.21, 0.3], [0.21, 0]], [[0, 8.72], [0.04, 8.76], [0, 8.84], [0, 8.96], [0.07, 9.03], [0.09, 9.12], [0, 9.12]], TRIM);
      for (let i = -2; i <= 2; i++) q.box(TRIM, i * 0.08 - 0.025, i * 0.08 + 0.025, 8.85, 8.96, 0.3, 0.315);
      q.box(TRIM, -0.17, 0.17, 6.9, 8.72, 0, 0.08);
      const at2 = (u: number, v: number): V3 => { const t = (v - 6.0) / 1.0; return [u * (0.12 + 0.05 * t), v, 0.2 + 0.08 * t]; };
      const [a, b] = [6.0, 7.0];
      q.quad(TRIM, at2(-1, a), at2(1, a), at2(1, b), at2(-1, b)); for (const e of [-1, 1]) { const [c, f] = [at2(e, a), at2(e, b)]; const [g, h]: V3[] = [[c[0], a, 0], [f[0], b, 0]]; q.quad(TRIM, ...((e > 0 ? [c, g, h, f] : [g, c, f, h]) as [V3, V3, V3, V3]), 0.92); }
      q.box(TRIM, -0.2, 0.2, Y.mezz, 6.0, 0, 0.28); q.box(TRIM, -0.19, 0.19, 7.0, 7.05, 0, 0.3);
    });
    post(p, x + s * (half - 0.22), 0.4, y, 0.92, d - 0.42, d - 0.02);
    p.on(s > 0 ? [x + half - 0.22, d - 0.42] : [x - half + 0.22, 0.3], s > 0 ? [x + half - 0.22, 0.3] : [x - half + 0.22, d - 0.42], (q, l) => rail(q, 0, l, y, 0.86, 0));
  }
  rail(p, x - half + 0.42, x + half - 0.42, y, 0.86, d - 0.22);
}

// ---------------------------------------------------------------- first floor

/** fluted frieze with a leaf in its middle, teeth and slab; the body of a small entablature, d deep */
export function entablature(p: Part, x: number, half: number, y: number, top: number, d: number, flutes = true): void {
  p.box(TRIM, x - half, x + half, y, top, 0, d);
  const ring: Pt2[] = [[x - half, 0], [x - half, d], [x + half, d], [x + half, 0]];
  const s = top - y;
  p.run(ring, [[0, y], [0.02, y], [0.02, y + s * 0.13], [0.04, y + s * 0.14], [0.04, y + s * 0.25], [0.07, y + s * 0.3], [0, y + s * 0.32]], TRIM);
  if (flutes) p.detail(0.045, () => { const n = Math.round((half * 2 - 0.1) / 0.075); for (let i = 0; i < n; i++) { const u = x - half + 0.05 + ((i + 0.5) * (half * 2 - 0.1)) / n; if (Math.abs(u - x) > 0.13) p.box(TRIM, u - 0.022, u + 0.022, y + s * 0.34, y + s * 0.58, d, d + 0.022); } });
  if (flutes) palmette(p, TRIM, x, y + s * 0.34, d, 0.26, s * 0.27, 0.05, 5);
  p.run(ring, [[0, y + s * 0.6], [0.04, y + s * 0.63], [0.04, y + s * 0.66]], TRIM); teeth(p, TRIM, ring, y + s * 0.66, y + s * 0.77, 0.02, 0.09, 0.105);
  p.run(ring, [[0.03, y + s * 0.66], [0.03, y + s * 0.77], [0.12, y + s * 0.79], [0.22, y + s * 0.81], [0.22, y + s * 0.9], [0.28, y + s], [0, top + 0.015]], TRIM);
}
/** window between two fluted half columns under a gable, balustrade and lion brackets below */
export function noble(p: Part, x: number, o: { flat?: boolean; rail?: boolean }): void {
  const w = win(0, 1.12, ONE);
  for (const s of [-1, 1]) {
    if (o.flat) stamp(p, 'w5pil', x + s * 0.88, 0, 0, (q) => { q.box(TRIM, -0.16, 0.16, Y.rail, 13.28, 0, 0.17); q.run([[-0.16, 0], [-0.16, 0.17], [0.16, 0.17], [0.16, 0]], [[0.06, Y.rail], [0.06, Y.rail + 0.1], [0.03, Y.rail + 0.15], [0.04, Y.rail + 0.2], [0, Y.rail + 0.26]], TRIM); capital(q, TRIM, 0, 13.28, Y.beam, 0.33, 0.17); });
    else column(p, x + s * 0.88, Y.rail, Y.beam, 0.16, 0.15);
    if (o.rail) stamp(p, 'w5lion', x + s * 0.88, 0, 0, (q) => { q.box(TRIM, -0.22, 0.22, Y.floor, Y.rail, 0, 0.24); q.run([[-0.22, 0], [-0.22, 0.24], [0.22, 0.24], [0.22, 0]], [[0.12, 10.86], [0.16, 10.9], [0.18, 11.0], [0.18, Y.rail], [0, Y.rail + 0.01]], TRIM); bracket(q, TRIM, 0, 10.24, 10.88, 0.2, 0.2, 0.34); mask(q, TRIM, 0, 10.56, 0.34, 0.4, true); for (const e of [-1, 1]) leaf(q, TRIM, [e * 0.06, 10.4], [e * 0.13, 10.24], 0.5, 0.28, 0.08, 0, true); });
  }
  if (o.rail) { rail(p, x - 0.66, x + 0.66, Y.floor + 0.02, Y.rail - Y.floor - 0.02, 0.2, 0.22); p.flat(STONE, x - 0.66, x + 0.66, Y.floor, Y.rail, 0.06, 0.75); }
  stamp(p, `w5noble`, x, 0, 0, (q) => {
    frame(q, TRIM, w, 0.15, 0.09, 0, false);
    entablature(q, 0, 1.08, Y.beam, Y.gable, 0.3);
    // gable: cream field between mouldings
    const [y, half, rise, d] = [Y.gable, 1.36, 0.6, 0.3];
    q.prism(CREAM, [[-half + 0.3, y], [half - 0.3, y], [0, y + rise - 0.16]], 0, d - 0.04);
    for (const s of [-1, 1]) for (const [lift, t, out] of [[0, 0.09, d + 0.08], [0.08, 0.07, d + 0.2], [0.14, 0.06, d + 0.28]]) { const g: Pt2[] = [[s * half, y + lift - 0.02], [s * half, y + lift + t], [0, y + rise + lift + t - 0.12], [0, y + rise + lift - 0.14]]; q.prism(TRIM, s > 0 ? g : g.reverse(), 0, out); }
  });
}
/** vine with vessels and children between two windows: sunk panel in a row of pearls */
export function vine(p: Part, x: number, y0: number, y1: number, w: number): void {
  stamp(p, `w5vine${y0}${w}`, x, 0, 0, (q) => {
    for (const s of [-1, 1]) q.box(TRIM, s * (w / 2 + 0.04) - 0.025, s * (w / 2 + 0.04) + 0.025, y0, y1, 0, 0.05);
    q.box(TRIM, -w / 2 - 0.065, w / 2 + 0.065, y0, y0 + 0.05, 0, 0.05); q.box(TRIM, -w / 2 - 0.065, w / 2 + 0.065, y1 - 0.05, y1, 0, 0.05);
    const h = y1 - y0;
    // vessel at the foot, basin in the middle, vine out of both
    q.lathe(TRIM, [[0.13, y0 + 0.06], [0.05, y0 + 0.12], [0.05, y0 + 0.2], [0.15, y0 + 0.32], [0.17, y0 + 0.42], [0.1, y0 + 0.5], [0.14, y0 + 0.55]], 0, 0.02, 12);
    q.lathe(TRIM, [[0.04, y0 + h * 0.5], [0.07, y0 + h * 0.53], [w * 0.42, y0 + h * 0.6], [w * 0.44, y0 + h * 0.62]], 0, 0.02, 12);
    arabesque(q, TRIM, 0, y0 + 0.5 + (h * 0.5 - 0.5) / 2, 0.015, w * 0.96, h * 0.5 - 0.46, 0.09); arabesque(q, TRIM, 0, y0 + h * 0.8, 0.015, w * 0.96, h * 0.36, 0.09);
    for (const s of [-1, 1]) { swag(q, TRIM, s * w * 0.42, 0, y0 + h * 0.6, 0.06, 0.12, 0.05, 6); q.ball(TRIM, [s * w * 0.2, y0 + 0.72, 0.06], [0.06, 0.07, 0.06], 7); }
  });
}

// ---------------------------------------------------------------- second floor

/** window under a round gable on two scrolls, head between garlands in the frieze */
export const upper = (p: Part, x: number): void => stamp(p, 'w5upper', x, 0, 0, (q) => {
  const w = win(0, 1.06, TWO);
  frame(q, TRIM, w, 0.24, 0.12, 0, false);
  const [y0, y1] = [18.18, 18.68];
  q.box(TRIM, -0.98, 0.98, y0, y1, 0, 0.1);
  mask(q, TRIM, 0, 18.4, 0.1, 0.46); palmette(q, TRIM, 0, 18.56, 0.12, 0.34, 0.14, 0.05, 5);
  for (const s of [-1, 1]) {
    swag(q, TRIM, s * 0.68, s * 0.16, 18.52, 0.13, 0.12, 0.085, 6);
    scroll(q, TRIM, s * 0.9, 17.86, y1, 0, 0.34, 0.24); husks(q, TRIM, s * 0.9, 17.9, 0.05, 0.42, 0.15);
    // brackets with leaves under the sill
    bracket(q, TRIM, s * 0.66, 15.18, 15.5, 0, 0.22, 0.22); leaf(q, TRIM, [s * 0.66, 15.36], [s * 0.66, 15.1], 0.55, 0.1, 0.1, 0, true);
  }
  segment(q, TRIM, 0, y1, 1.2, 0.62, 0.46);
  q.prism(CREAM, Array.from({ length: 11 }, (_, i): Pt2 => { const u = -1 + i / 5; return [u * 0.86, y1 + 0.2 + 0.28 * (1 - u * u)]; }), 0.1, 0.12);
  q.run([[-1.0, 0], [1.0, 0]], [[0, 15.46], [0.08, 15.48], [0.12, 15.56], [0.26, 15.6], [0.26, 15.68], [0.3, 15.72], [0, 15.76]], TRIM);
  q.detail(0.03, () => { q.box(IRON, -0.53, 0.53, 15.98, 16.0, -0.06, -0.04, true); });
});
/** corner stones as narrow bosses, ragged on their inner side */
export function quoins(p: Part, a: number, b: number, y0: number, y1: number, right = false): void {
  const n = Math.round((y1 - y0) / 0.4);
  const h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const c = i % 2 ? 0 : 0.14; const [l, r, u, v] = [a + 0.01 + (right ? c : 0), b - 0.01 - (right ? 0 : c), y0 + i * h + 0.03, y0 + (i + 1) * h - 0.03]; bevel(p, TRIM, [[l, u], [r, u], [r, v], [l, v]], 0, 0.08, 0.035, 0.97 + 0.06 * hash(i, a)); }
}
export const ashlar = (p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[]): void => joints(p, '#b7b1a4', x0, x1, y0, y1, 0.4, wins, 1.3);

/** band with a Greek key under the top floor */
export function meander(p: Part, path: Pt2[], l: number): void {
  const y = Y.key;
  if (path.length) p.run(path, [[0, y - 0.1], [0.05, y - 0.06], [0.05, y], [0.03, y + 0.01], [0.03, y + 0.27], [0.06, y + 0.28], [0.12, y + 0.34], [0.12, y + 0.38], [0, Y.attic + 0.01]], TRIM);
  const u = 0.042;
  const n = Math.floor(l / (u * 8));
  const s = l / n;
  p.detail(0.04, () => { for (let i = 0; i < n; i++) stamp(p, 'w5key', (i + 0.5) * s, y + 0.035, 0.03, (q) => { for (const [a, b, c, d] of [[-4, 4, 0, 1], [-4, -3, 1, 5], [-3, 3, 4, 5], [2, 3, 2, 4], [-1, 2, 2, 3]]) q.box(TRIM, a * u, b * u, c * u, d * u, 0, 0.022); }); });
}

// ---------------------------------------------------------------- top floor

/** round window with imposts, moulded arch and scrolled keystone; the children beside it are sculptures */
export function round(p: Part, x: number, r: number, crown: number): void {
  const y = crown - r;
  for (const s of [-1, 1]) { const c = x + s * (r + 0.19); p.box(TRIM, c - 0.17, c + 0.17, Y.attic, y - 0.2, 0, 0.09); p.run([[c - 0.17, 0], [c - 0.17, 0.09], [c + 0.17, 0.09], [c + 0.17, 0]], [[0, y - 0.28], [0.03, y - 0.25], [0.03, y - 0.16], [0.1, y - 0.06], [0.1, y], [0, y + 0.01]], TRIM); }
  archivolt(p, TRIM, x, y, [[r, r + 0.06, 0.03], [r + 0.06, r + 0.16, 0.07], [r + 0.16, r + 0.27, 0.1], [r + 0.27, r + 0.37, 0.14]], 0, 0, Math.PI, 22);
  stamp(p, 'w5scrollkey', x, crown, 0, (q) => { scroll(q, TRIM, 0, 0.0, 0.62, 0.05, 0.3, 0.26); q.box(TRIM, -0.17, 0.17, 0.56, 0.63, 0, 0.36); });
}
/** flat pilaster with a leafy capital up to the frieze */
export const pilaster = (p: Part, x: number, w = 0.38): void => stamp(p, `w5att${w}`, x, 0, 0, (q) => { q.box(TRIM, -w / 2, w / 2, Y.attic, 23.36, 0, 0.13); q.run([[-w / 2, 0], [-w / 2, 0.13], [w / 2, 0.13], [w / 2, 0]], [[0.05, Y.attic], [0.05, Y.attic + 0.16], [0.02, Y.attic + 0.2], [0.03, Y.attic + 0.25], [0, Y.attic + 0.29]], TRIM); capital(q, TRIM, 0, 23.36, Y.cap, w, 0.13); });
/** great cornice of the towers: egg band, frieze with heads between double consoles, teeth, deep slab */
export function crown(p: Part, path: Pt2[], at: number[], heads: number[], panels: number[] = []): void {
  const y = Y.cap;
  if (path.length) {
  p.run(path, [[0, y - 0.02], [0.06, y], [0.06, y + 0.11], [0.09, y + 0.12], [0.09, y + 0.24], [0.16, y + 0.3], [0.2, y + 0.4], [0.2, Y.frieze], [0, Y.frieze + 0.03]], TRIM);
  p.run(path, [[0, 25.0], [0.05, 25.02], [0.1, 25.1], [0.1, 25.13]], TRIM); teeth(p, TRIM, path, 25.13, 25.3, 0.04, 0.2, 0.17);
  p.run(path, [[0.06, 25.13], [0.06, 25.3], [0.22, 25.32], [0.22, 25.4], [0.06, Y.soffit], [1.0, Y.soffit], [1.0, 25.72], [1.05, 25.74], [1.05, 25.8], [1.12, 25.86], [1.22, 26.12], [1.25, 26.14], [1.25, 26.24]], TRIM);
  p.run(path, [[1.25, 26.24], [1.28, 26.26], [1.28, 26.32], [0.4, Y.eave], [-0.5, Y.eave + 0.03]], SHEET);
  }
  for (const x of at) stamp(p, 'w5console', x, 0, 0, (q) => {
    // hanging scroll below, bracket above
    scroll(q, TRIM, 0, 24.44, 25.04, 0.02, 0.27, 0.25); husks(q, TRIM, 0, 24.96, 0.25, 0.42, 0.13); q.box(TRIM, -0.19, 0.19, 25.02, 25.1, 0, 0.36);
    bracket(q, TRIM, 0, 25.08, 25.42, 0.05, 0.8, 0.3); q.box(TRIM, -0.2, 0.2, 25.4, 25.47, 0, 0.94); leaf(q, TRIM, [0, 25.32], [0, 25.1], 0.6, 0.5, 0.14, 0, true); for (const s of [-1, 1]) q.arc(TRIM, s * 0.15, 25.3, 0, 0.09, 0.62, 0.86, 0, Math.PI * 2, 10);
  });
  const field = (x: number, w: number, h: number): void => { for (const [a, b, c, d] of [[-w, w, -h, -h + 0.04], [-w, w, h - 0.04, h], [-w, -w + 0.04, -h, h], [w - 0.04, w, -h, h]]) p.box(TRIM, x + a, x + b, 24.68 + c, 24.68 + d, 0, 0.05); };
  for (const x of heads) { field(x, 0.27, 0.29); stamp(p, 'w5face', x, 24.68, 0.01, (q) => { mask(q, TRIM, 0, 0.04, 0, 0.42); for (const s of [-1, 1]) { rosette(q, TRIM, s * 0.17, 0.16, 0, 0.05); leaf(q, TRIM, [s * 0.05, -0.2], [s * 0.19, -0.08], 0.5, 0, 0.05, 0, true); } }); }
  for (const x of panels) field(x, 0.1, 0.29);
}
/** window of the plain stretches: round head in a string of pearls under a small straight hood */
export const plainRound = (p: Part, x: number): void => stamp(p, 'w5plain', x, 0, 0, (q) => {
  const [r, y] = [0.5, 22.2];
  for (const s of [-1, 1]) for (const [a, b, d] of [[0, 0.1, 0.04], [0.1, 0.2, 0.08], [0.26, 0.31, 0.05]]) q.box(TRIM, Math.min(s * (r + a), s * (r + b)), Math.max(s * (r + a), s * (r + b)), Y.attic, y, 0, d);
  archivolt(q, TRIM, 0, y, [[r, r + 0.1, 0.04], [r + 0.1, r + 0.2, 0.08], [r + 0.26, r + 0.31, 0.05]], 0, 0, Math.PI, 20);
  q.detail(0.05, () => { for (let i = 0; i < 15; i++) for (const s of [-1, 1]) q.ball(TRIM, [s * (r + 0.23), Y.attic + 0.1 + i * 0.115, 0.02], 0.028, 5); for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI; q.ball(TRIM, [Math.cos(a) * (r + 0.23), y + Math.sin(a) * (r + 0.23), 0.02], 0.028, 5); } });
  keystone(q, TRIM, 0, y + r - 0.02, y + r + 0.42, 0.18, 0.28, 0, 0.14);
  for (const s of [-1, 1]) { bracket(q, TRIM, s * 0.7, 22.72, 23.12, 0, 0.2, 0.16); leaf(q, TRIM, [s * 0.44, 22.88], [s * 0.6, 22.68], 0.5, 0.01, 0.05, 0, true); }
  q.run([[-0.86, 0], [0.86, 0]], [[0, 23.1], [0.06, 23.12], [0.18, 23.17], [0.24, 23.18], [0.24, 23.25], [0.29, 23.32], [0, 23.35]], TRIM);
});
/** cornice of the plain stretches */
export function lowCrown(p: Part, path: Pt2[], l: number): void {
  p.run(path, [[0, 23.62], [0.05, 23.64], [0.05, 23.74], [0.1, 23.78], [0.03, 23.82]], TRIM); teeth(p, TRIM, path, 23.84, 23.95, 0.03, 0.12, 0.13);
  p.run(path, [[0.03, 23.84], [0.03, 24.32], [0.48, 24.32], [0.48, 24.44], [0.53, 24.47], [0.6, 24.62], [0.6, 24.65]], TRIM); p.run(path, [[0.6, 24.65], [0.64, 24.66], [0.64, 24.71], [0.2, Y.low], [-0.3, Y.low + 0.02]], SHEET);
  const n = Math.round(l / 0.42);
  for (let i = 0; i < n; i++) stamp(p, 'w5small', ((i + 0.5) * l) / n, 24.02, 0.03, (q) => { bracket(q, TRIM, 0, 0, 0.3, 0, 0.38, 0.18); q.box(TRIM, -0.12, 0.12, 0.25, 0.3, 0, 0.41); });
}

/** herm between two arched windows of the corner: tapering shaft, scroll behind the bust, capital; the bust is a sculpture */
export const herm = (p: Part, x: number, y0: number, y1: number, z: number): void => stamp(p, `w5herm${(y1 - y0).toFixed(2)}`, x, y0, z, (q) => {
  const h = y1 - y0;
  const b = h * 0.48;
  q.box(TRIM, -0.17, 0.17, 0, h, -0.1, 0.06); q.box(TRIM, -0.2, 0.2, 0, 0.12, 0, 0.32); q.box(TRIM, -0.16, 0.16, 0.12, 0.36, 0, 0.27); palmette(q, TRIM, 0, 0.13, 0.27, 0.26, 0.22, 0.05, 5);
  const at = (u: number, v: number): V3 => { const t = (v - 0.36) / (b - 0.36); return [u * (0.085 + 0.075 * t), v, 0.18 + 0.12 * t]; };
  q.quad(TRIM, at(-1, 0.36), at(1, 0.36), at(1, b), at(-1, b));
  for (const e of [-1, 1]) { const [c, f] = [at(e, 0.36), at(e, b)]; const [g, k]: V3[] = [[c[0], 0.36, 0], [f[0], b, 0]]; q.quad(TRIM, ...((e > 0 ? [c, g, k, f] : [g, c, f, k]) as [V3, V3, V3, V3]), 0.92); }
  q.box(TRIM, -0.18, 0.18, b, b + 0.05, 0, 0.33);
  q.box(TRIM, -0.13, 0.13, h - 0.62, h - 0.42, 0, 0.26); q.on([-0.5, 0.06], [0.5, 0.06], (o) => capital(o, TRIM, 0.5, h - 0.44, h, 0.32, 0.2));
});

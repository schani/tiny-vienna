import type { Pt2 } from '../../../types';
import type { Part, Win } from '../../heroes/iconicKit';
import { blocks, bracket, stamp, teeth } from '../palais-ephrussi/kit';
import { festoon, leaf } from '../../heroes/ringOrnament';
import { archivolt } from '../arkaden/kit';

export const WALL = '#e9e6dd';
export const TRIM = '#eeebe3';
export const SHADE = '#c9c5ba';
export const SASH = '#5d3b33';
export const SHOP = '#666c70';
export const PLINTH = '#74787b';
export const IRON = 'metal#2c2e2f';
export const ZINC = 'metal#93a89c';

/** strong ledge over the first floor: hollow, small dentils, slab, green sheet on top; `d` how far it stands out */
export function ledge(q: Part, x0: number, x1: number, d: number): void {
  const path: Pt2[] = [[x0, 0], [x1, 0]];
  q.run(path, [[0, 9.24], [0.05, 9.27], [0.1, 9.36], [0.1, 9.42], [0.03, 9.5]], TRIM);
  q.run(path, [[0, 9.96], [d * 0.24, 9.99], [d * 0.27, 10.02], [d * 0.27, 10.17], [d * 0.5, 10.19], [d * 0.84, 10.23], [d * 0.88, 10.33], [d, 10.4], [d, 10.47]], TRIM);
  q.run(path, [[d + 0.02, 10.46], [d + 0.02, 10.49], [0, 10.6]], ZINC);
  q.detail(0.06, () => teeth(q, TRIM, path, 10.04, 10.15, d * 0.27, d * 0.44, 0.19));
}

/** main cornice: moulding, egg row, square brackets, slab, copper gutter gone green */
export function cornice(q: Part, x0: number, x1: number): void {
  const path: Pt2[] = [[x0, 0], [x1, 0]];
  q.run(path, [[0, 24.02], [0.05, 24.05], [0.08, 24.13], [0.08, 24.2], [0.12, 24.22], [0.14, 24.4], [0.2, 24.44], [0.2, 24.72], [0.62, 24.74], [0.64, 24.86], [0.7, 24.9], [0.78, 25.02], [0.8, 25.08]], TRIM);
  q.run(path, [[0.8, 25.06], [0.86, 25.08], [0.87, 25.14], [0.5, 25.2], [0, 25.24]], ZINC);
  q.detail(0.05, () => { for (let x = x0 + 0.09, n = Math.floor((x1 - x0) / 0.17), i = 0; i < n; i++) q.ball(TRIM, [x + i * ((x1 - x0) / n), 24.31, 0.15], [0.055, 0.085, 0.05], 6); });
  const n = Math.round((x1 - x0) / 0.62);
  for (let i = 0; i < n; i++) stamp(q, 'modillion', x0 + ((i + 0.5) * (x1 - x0)) / n, 0, 0, (c) => { c.box(TRIM, -0.15, 0.15, 24.5, 24.7, 0.18, 0.56); c.box(TRIM, -0.18, 0.18, 24.68, 24.74, 0.18, 0.6); c.detail(0.05, () => c.box(SHADE, -0.09, 0.09, 24.55, 24.65, 0.56, 0.564)); });
}

/** flat arch of wedges with a taller key over a straight opening */
export function wedges(q: Part, x: number, y0: number, y1: number, w: number, n: number): void {
  stamp(q, `wedges${y0}${y1}${w}${n}`, x, 0, 0, (c) => {
    const gap = 0.022;
    for (let i = 0; i < n; i++) {
      const u = (k: number, y: number): number => (-0.5 + k / n) * (w + (y ? 0.34 * w : 0));
      const top = i === (n - 1) / 2 ? y1 + 0.08 : y1;
      c.prism(TRIM, [[u(i, 0) + gap, y0], [u(i + 1, 0) - gap, y0], [u(i + 1, 1) - gap, top], [u(i, 1) + gap, top]], 0, i === (n - 1) / 2 ? 0.12 : 0.07);
    }
  });
}

/** swung hood with a cartouche of leaves over the windows of the third floor */
export function hood(q: Part, x: number, y: number): void {
  stamp(q, 'hood', x, y, BACK, (c) => {
    c.arc(TRIM, 0, 0.42, 0.5, 0.6, 0, 0.16, 0, Math.PI, 14); c.arc(TRIM, 0, 0.42, 0.6, 0.67, 0, 0.23, 0, Math.PI, 14);
    for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-0.86, -0.5] : [0.5, 0.86]; c.box(TRIM, a, b, 0.3, 0.42, 0, 0.17); c.box(TRIM, a - 0.03, b + 0.03, 0.42, 0.48, 0, 0.23); bracket(c, TRIM, s * 0.69, -0.06, 0.3, 0, 0.15, 0.17); }
    c.ball(TRIM, [0, 0.44, 0.06], [0.2, 0.27, 0.11], 10);
    c.detail(0.05, () => {
      c.arc(TRIM, 0, 0.44, 0.22, 0.27, 0.02, 0.12, 0, Math.PI * 2, 14);
      for (const s of [-1, 1]) { leaf(c, TRIM, [s * 0.18, 0.6], [s * 0.45, 0.46], 0.18, 0.05, 0.1, s * 0.05); leaf(c, TRIM, [s * 0.18, 0.4], [s * 0.5, 0.18], 0.2, 0.05, 0.1, s * 0.05); leaf(c, TRIM, [s * 0.1, 0.2], [s * 0.26, -0.08], 0.14, 0.05, 0.08); }
      leaf(c, TRIM, [0, 0.72], [0, 0.94], 0.2, 0.06, 0.1); festoon(c, TRIM, -0.2, 0.2, 0.18, 0.08, 0.16, 0.045);
    });
  });
}

/** the wall of third and fourth floor lies this much behind the strips between the axes */
const BACK = -0.13;

/** four upper storeys of the straight fronts; the window over the portal, axis `over`, starts above its gable */
export function storeys(q: Part, l: number, axes: number[], over = -1): void {
  const at = (w: number, lo: number, hi: number, arch = false): Win[] => axes.map((x) => ({ x, w, lo, hi, arch }));
  // first and second floor banded
  const [w1, w2, w3, w4, w5] = [at(1.08, 6.52, 8.86), at(1.04, 10.72, 12.6), at(1.02, 14.42, 16.62), at(1.06, 18.2, 20.42, true), at(0.94, 22.16, 23.84)];
  if (over >= 0) w1[over].lo = 7.62;
  q.wall(WALL, 0, l, 5.6, 10.3, w1, 0, 0.3); q.wall(WALL, 0, l, 10.3, 13.72, w2, 0, 0.3);
  q.wall(WALL, 0, l, 13.72, 17.9, w3, BACK, 0.28); q.wall(WALL, 0, l, 17.9, 22.0, w4, BACK, 0.28); q.wall(WALL, 0, l, 22.0, 24.6, w5, -0.02, 0.28);
  blocks(q, WALL, 0, l, 5.62, 9.2, 0.4, 0, 0.055, { wins: w1.map((o) => ({ ...o, w: o.w + 0.42, lo: o.lo - 0.16, hi: o.hi + 0.2 })), len: 60 });
  blocks(q, WALL, 0, l, 10.62, 13.66, 0.42, 0, 0.055, { wins: w2.map((o) => ({ ...o, w: 1.72, lo: 10.5, hi: 13.6 })), len: 60 });
  for (const o of w1) { q.pane(o, -0.24, SASH, 2, 0, 0.085); q.box(TRIM, o.x - 0.72, o.x + 0.72, o.lo - 0.14, o.lo, -0.24, 0.1); q.surround(TRIM, o, 0, 0.16, 0.05); }
  for (const o of w2) { q.pane(o, -0.24, SASH, 2, 0, 0.085); wedges(q, o.x, 12.66, 13.5, 1.3, 5); q.box(TRIM, o.x - 0.6, o.x + 0.6, o.lo - 0.1, o.lo, -0.24, 0.06); }
  ledge(q, 0, l, 0.46);
  // third floor: fretted parapet, rounded corners of the opening, hood
  q.run([[0, 0], [l, 0]], [[0, 13.62], [0.06, 13.64], [0.1, 13.7], [0.1, 13.78], [BACK, 13.82]], TRIM);
  for (const o of w3) {
    q.pane(o, -0.33, SASH, 2, 0, 0.085); q.surround(TRIM, o, BACK, 0.12, 0.11);
    stamp(q, 'parapet', o.x, 0, 0, (c) => {
      c.box(TRIM, -0.78, 0.78, 14.28, 14.42, -0.34, 0.12); c.box(TRIM, -0.74, 0.74, 13.82, 13.9, BACK, 0.05);
      c.detail(0.04, () => { for (let i = 0; i < 5; i++) { c.arc(TRIM, (i - 2) * 0.25, 14.09, 0.11, 0.165, BACK, 0.02, 0, Math.PI * 2, 14); c.box(SHADE, (i - 2) * 0.25 - 0.04, (i - 2) * 0.25 + 0.04, 14.05, 14.13, BACK, -0.06); } });
      for (const s of [-1, 1]) { { const o: Pt2[] = [[0.515, 16.625], [0.3, 16.625], [0.43, 16.57], [0.49, 16.49], [0.515, 16.38]]; c.prism(TRIM, s > 0 ? o : o.map(([u, v]): Pt2 => [-u, v]).reverse(), -0.4, BACK + 0.02); } c.box(TRIM, s * 0.7 - 0.07, s * 0.7 + 0.07, 13.82, 14.28, BACK, 0.08); }
    });
    hood(q, o.x, 16.86);
  }
  // fourth floor: round heads in fields sunk between flat strips
  for (const o of w4) { q.pane(o, -0.34, SASH, 2, 0, 0.085); q.box(TRIM, o.x - 0.76, o.x + 0.76, 18.04, 18.2, -0.36, 0.1); q.box(TRIM, o.x - 0.7, o.x + 0.7, 17.96, 18.04, BACK, 0.03); archivolt(q, TRIM, o.x, o.hi - 0.53, [[0.53, 0.58, BACK + 0.035]]); }
  const edges = [0, ...axes.slice(1).map((x, i) => (x + axes[i]) / 2), l];
  edges.forEach((x, i) => { const [a, b] = [i ? x - 0.36 : 0, i < edges.length - 1 ? x + 0.36 : l]; const [c, d] = [i ? a : 0, i === edges.length - 1 ? l : i ? b : Math.max(0.3, axes[0] - 0.86)]; q.box(WALL, i === edges.length - 1 ? Math.min(axes[axes.length - 1] + 0.86, l - 0.3) : c, d, 13.8, 21.2, BACK, 0.05); });
  q.box(WALL, 0, l, 21.2, 21.86, BACK, 0.05); q.detail(0.04, () => q.box(TRIM, 0, l, 21.42, 21.46, 0.05, 0.075));
  q.run([[0, 0], [l, 0]], [[0, 21.82], [0.1, 21.86], [0.12, 21.94], [0.2, 21.98], [0.2, 22.05], [-0.02, 22.12]], TRIM);
  for (const o of w5) { q.pane(o, -0.24, SASH, 2, 0, 0.085); q.box(TRIM, o.x - 0.5, o.x + 0.5, 22.06, 22.16, -0.26, 0.03); }
  cornice(q, 0, l);
}

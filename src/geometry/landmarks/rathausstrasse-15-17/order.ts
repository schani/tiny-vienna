import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { crest } from '../../heroes/edgeKit';
import { smooth, spiral, strip } from '../../heroes/palaceKit';
import { festoon, leaf, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { frame } from '../arkaden/kit';
import { arabesque, coursed, escutcheon, pecked } from '../einzelhaus/kit';
import { bevel, bracket, hash, stamp } from '../palais-ephrussi/kit';

/** Colours, levels and windows of the front, all measured in the two views of 2020 on Wikimedia Commons through a fitted camera. */
export const WALL: Mat = '#ded7c6';
export const TRIM: Mat = '#d3cbb8';
export const LOW: Mat = '#cbc3b0';
export const LIGHT: Mat = '#ddd6c6';
export const SASH: Mat = '#4b443c';
export const GLASS = '#37444d';
export const RED: Mat = '#7c2430';
/** distance of the window axes */
export const P = 2.87;
/** sill and head of each storey */
export const ROWS = { shop: [1.07, 2.6], first: [4.2, 6.2], second: [8.72, 10.92], third: [13.25, 15.72], fourth: [18.15, 20.15], top: [22.75, 24.25] } as const;
/** half width of a window */
export const HW = 0.565;

export const win = (x: number, r: readonly [number, number] | readonly number[], w = HW * 2): Win => ({ x, w, lo: r[0], hi: r[1] });
export const glazing = (p: Part, w: Win, z = -0.3): void => {
  p.pane(w, z, SASH, 2, 0, 0.065, GLASS);
  if (hash(w.x, w.lo) < 0.55) for (const s of [-1, 1]) p.flat('#e2ddd0', Math.min(w.x + s * w.w * 0.47, w.x + s * w.w * 0.25), Math.max(w.x + s * w.w * 0.47, w.x + s * w.w * 0.25), w.lo + 0.07, w.hi - 0.07, z + 0.012, 0.86);
};

/** wedge over a window: long keystone between side stones that step up */
export const fan = (p: Part, x: number, y: number, h: number, n: number, d = 0.14): void => stamp(p, `fan${h}${n}${d}`, x, y, 0, (q) => {
  bevel(q, TRIM, [[-0.13, -0.04], [0.13, -0.04], [0.21, h], [-0.21, h]], 0, d + 0.06, 0.02);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [0.15 + i * 0.22, 0.15 + (i + 1) * 0.22 - 0.02, 0.23 + i * 0.31, 0.23 + (i + 1) * 0.31 - 0.03];
    const t = h * (0.82 - i * 0.2);
    const k = t / h;
    const o: Pt2[] = [[s * a, 0], [s * b, 0], [s * (b + (e - b) * k), t], [s * (a + (c - a) * k), t]];
    bevel(q, LOW, s > 0 ? o : o.reverse(), 0, d - i * 0.02, 0.02, 0.96 + 0.06 * (i % 2));
  }
});

/** pier between two windows of the first storey: pecked stretchers, light cubes and toothed jambs take turns */
export function pier(p: Part, x0: number, x1: number, y0: number, y1: number, jambs: [boolean, boolean] = [true, true]): void {
  const n = Math.round((y1 - y0) / 0.29);
  const h = (y1 - y0) / n;
  const w = x1 - x0;
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + i * h + 0.012, y0 + (i + 1) * h - 0.012];
    if (i % 2) {
      const j = 0.26;
      if (jambs[0]) pecked(p, LOW, x0 + 0.01, x0 + j, a, b, 0, 0.09, i); if (jambs[1]) pecked(p, LOW, x1 - j, x1 - 0.01, a, b, 0, 0.09, i + 3);
      if (w > 1.1) { const c = Math.min(0.32, w * 0.19); bevel(p, WALL, [[(x0 + x1) / 2 - c, a], [(x0 + x1) / 2 + c, a], [(x0 + x1) / 2 + c, b], [(x0 + x1) / 2 - c, b]], 0, 0.1, 0.03); }
    } else pecked(p, LOW, x0 + 0.13, x1 - 0.13, a, b, 0, 0.045, i);
  }
}

/** second storey: pilaster strips with studs, flat hood with a keystone, lion masks under the sill */
export const second = (p: Part, x: number): void => stamp(p, 'second', x, 0, 0, (q) => {
  for (const s of [-1, 1]) {
    const c = s * (HW + 0.17);
    q.box(TRIM, c - 0.15, c + 0.15, 8.66, 11.0, 0, 0.1);
    q.run([[c - 0.15, 0], [c + 0.15, 0]], [[0.14, 8.66], [0.14, 8.8], [0.1, 8.86]], TRIM);
    q.run([[c - 0.15, 0], [c + 0.15, 0]], [[0.1, 10.8], [0.15, 10.86], [0.15, 11.0], [0, 11.02]], TRIM);
    for (const y of [9.3, 9.85, 10.4]) stud(q, c, y, 0.1, 0.11);
    // squares with a point under the strips
    q.box(TRIM, c - 0.17, c + 0.17, 8.2, 8.56, 0, 0.05); stud(q, c, 8.38, 0.05, 0.13);
  }
  q.box(TRIM, -HW - 0.36, HW + 0.36, 11.0, 11.3, 0, 0.12);
  q.run([[-HW - 0.36, 0], [HW + 0.36, 0]], [[0.12, 11.28], [0.18, 11.32], [0.3, 11.38], [0.32, 11.5], [0, 11.56]], TRIM);
  bevel(q, TRIM, [[-0.11, 10.88], [0.11, 10.88], [0.2, 11.52], [-0.2, 11.52]], 0, 0.36, 0.02);
  q.box(TRIM, -HW - 0.02, HW + 0.02, 8.24, 8.52, 0, 0.03);
  mask(q, TRIM, 0, 8.38, 0.03, 0.24);
});
/** four-sided point */
export const stud = (p: Part, x: number, y: number, z: number, r: number): void => p.detail(0.06, () => { const o: Pt2[] = [[-r, -r], [r, -r], [r, r], [-r, r]]; o.forEach((a, i) => { const b = o[(i + 1) % 4]; p.tri(TRIM, [x + a[0], y + a[1], z], [x + b[0], y + b[1], z], [x, y, z + r * 0.75], [0.82, 0.96, 1.05, 0.96][i]); }); });

/** third storey: segment hood on hanging brackets over a shield, balusters under the sill */
export const third = (p: Part, x: number): void => stamp(p, 'third', x, 0, 0, (q) => {
  const w = win(0, ROWS.third);
  frame(q, TRIM, w, 0.2, 0.1, 0, false);
  for (const s of [-1, 1]) {
    const c = s * 0.86;
    q.box(TRIM, c - 0.1, c + 0.1, 13.2, 15.4, 0, 0.05);
    q.box(TRIM, c - 0.14, c + 0.14, 12.72, 13.24, 0, 0.12);
    q.box(TRIM, c - 0.16, c + 0.16, 13.14, 13.26, 0, 0.17);
    bracket(q, TRIM, c, 15.56, 16.3, 0.02, 0.34, 0.2);
    // drop of fruit under the bracket
    q.detail(0.07, () => { for (let i = 0; i < 5; i++) q.ball(TRIM, [c + (i % 2 ? 0.02 : -0.02), 15.48 - i * 0.12, 0.09], [0.075 - i * 0.008, 0.075, 0.06], 6); palmette(q, TRIM, c, 15.62, 0.24, 0.18, 0.22, 0.04, 5); });
    q.box(TRIM, c - 0.17, c + 0.17, 16.28, 16.4, 0, 0.42);
  }
  // entablature broken forward over the brackets, arch with dentils
  q.box(TRIM, -0.74, 0.74, 15.92, 16.32, 0, 0.05);
  for (const s of [-1, 1]) q.run([[s * 0.86 - 0.2, 0], [s * 0.86 - 0.2, 0.3], [s * 0.86 + 0.2, 0.3], [s * 0.86 + 0.2, 0]], [[0, 16.38], [0.06, 16.42], [0.12, 16.52], [0.12, 16.58], [-0.1, 16.6]], TRIM);
  const arc = (r: number, k: number): Pt2[] => Array.from({ length: 17 }, (_, i): Pt2 => { const a = Math.PI * (0.045 + (0.91 * i) / 16); return [-Math.cos(a) * r, Math.sin(a) * r * k]; });
  crest(q, TRIM, 0, 16.5, arc(0.98, 0.66), 0, 0.3, 0.09, TRIM);
  crest(q, TRIM, 0, 16.58, arc(1.04, 0.7), 0, 0.46, 0.1);
  q.detail(0.05, () => { for (let i = 1; i < 14; i++) { const a = (Math.PI * i) / 14; const [u, v] = [-Math.cos(a) * 0.94, 16.5 + Math.sin(a) * 0.6]; q.box(TRIM, u - 0.03, u + 0.03, v - 0.035, v + 0.035, 0.1, 0.28); } });
  escutcheon(q, TRIM, 0, 16.56, 0.08, 0.72, 0.92);
  for (const s of [-1, 1]) { strip(q, TRIM, [...smooth([[s * 0.2, 16.2], [s * 0.42, 16.12]], 2), ...spiral(s * 0.56, 16.28, 0.14, s > 0 ? 0.7 : 0.8, s * 1.3, 12)], Array(16).fill(0.05), 0.08, 0.1); leaf(q, TRIM, [s * 0.4, 16.5], [s * 0.7, 16.72], 0.4, 0.09, 0.07, s * 0.1, true); }
});

/** fourth storey: small gable over a shield between brackets, sill on two leafy consoles */
export const fourth = (p: Part, x: number): void => stamp(p, 'fourth', x, 0, 0, (q) => {
  const w = win(0, ROWS.fourth);
  frame(q, TRIM, w, 0.17, 0.09, 0, false);
  for (const s of [-1, 1]) {
    const c = s * 0.8;
    q.box(TRIM, c - 0.08, c + 0.08, 18.1, 20.2, 0, 0.05);
    bracket(q, TRIM, c, 20.1, 20.66, 0.02, 0.28, 0.17);
    q.detail(0.06, () => { for (let i = 0; i < 4; i++) q.ball(TRIM, [c, 20.02 - i * 0.11, 0.07], [0.06 - i * 0.007, 0.065, 0.05], 6); });
    bracket(q, TRIM, s * 0.72, 17.5, 17.88, 0, 0.26, 0.2); palmette(q, TRIM, s * 0.72, 17.44, 0.06, 0.24, 0.2, 0.05, 5);
  }
  q.run([[-1.0, 0], [-1.0, 0.18], [1.0, 0.18], [1.0, 0]], [[0, 17.86], [0.04, 17.9], [0.05, 17.98], [0.12, 18.04], [0.12, 18.12], [-0.1, 18.15]], TRIM);
  q.box(TRIM, -0.7, 0.7, 20.32, 20.62, 0, 0.05);
  // shield wedge that carries the middle
  bevel(q, TRIM, [[-0.13, 20.1], [0.13, 20.1], [0.2, 20.7], [-0.2, 20.7]], 0, 0.14, 0.02);
  escutcheon(q, TRIM, 0, 20.46, 0.13, 0.36, 0.52);
  for (const s of [-1, 1]) { strip(q, TRIM, spiral(s * 0.4, 20.46, 0.12, s > 0 ? 0.5 : 0, s * 1.4, 12), Array(13).fill(0.045), 0.05, 0.05); leaf(q, TRIM, [s * 0.5, 20.4], [s * 0.66, 20.58], 0.4, 0.05, 0.05, s * 0.08, true); }
  const g = (r: number, h: number): Pt2[] => [[-r, 0], [0, h], [r, 0]];
  q.prism(TRIM, [[-0.86, 20.78], [0.86, 20.78], [0, 21.28]], 0, 0.1);
  q.run([[-0.94, 0], [-0.94, 0.24], [0.94, 0.24], [0.94, 0]], [[0, 20.66], [0.05, 20.7], [0.1, 20.78], [0.1, 20.84], [-0.12, 20.86]], TRIM);
  crest(q, TRIM, 0, 20.84, g(1.0, 0.54), 0, 0.28, 0.08);
  crest(q, TRIM, 0, 20.92, g(1.05, 0.58), 0, 0.38, 0.08);
  rosette(q, TRIM, 0, 20.98, 0.1, 0.1);
});

/** top storey: two arches on a little column between flat strips */
export const top = (p: Part, x: number): void => stamp(p, 'top', x, 0, 0, (q) => {
  const [lo, hi] = ROWS.top;
  for (const s of [-1, 1]) {
    const w: Win = { x: s * 0.42, w: 0.54, lo, hi, arch: true };
    const y = hi - 0.27;
    q.arc(TRIM, w.x, y, 0.27, 0.34, 0, 0.05, 0, Math.PI, 12); q.arc(TRIM, w.x, y, 0.34, 0.41, 0, 0.09, 0, Math.PI, 12);
    q.box(TRIM, s * 0.72 - 0.045, s * 0.72 + 0.045, lo, y - 0.08, 0, 0.07); q.box(TRIM, s * 0.73 - 0.07, s * 0.73 + 0.07, y - 0.1, y, 0, 0.11);
    q.box(TRIM, s * 0.98 - 0.12, s * 0.98 + 0.12, 22.42, 24.5, 0, 0.07);
    q.detail(0.03, () => { q.box(LIGHT, s * 0.98 - 0.07, s * 0.98 + 0.07, 22.8, 24.2, 0.07, 0.085); });
    q.box(TRIM, s * 0.98 - 0.16, s * 0.98 + 0.16, 22.42, 22.66, 0, 0.12); q.box(TRIM, s * 0.98 - 0.15, s * 0.98 + 0.15, 24.36, 24.5, 0, 0.12);
  }
  q.limb(TRIM, [0, lo + 0.1, 0.02], [0, hi - 0.4, 0.02], 0.085, 0.07, 9);
  q.lathe(TRIM, [[0.12, lo], [0.12, lo + 0.06], [0.085, lo + 0.1]], 0, 0.02, 9); q.lathe(TRIM, [[0.07, hi - 0.42], [0.12, hi - 0.33], [0.13, hi - 0.27], [0, hi - 0.27]], 0, 0.02, 9);
  q.run([[-0.8, 0], [0.8, 0]], [[0, lo - 0.14], [0.08, lo - 0.12], [0.13, lo - 0.04], [0.13, lo], [0, lo + 0.02]], TRIM);
});
/** field between two pairs of arches */
export const field = (p: Part, x: number, w: number): void => stamp(p, `field${w.toFixed(2)}`, x, 0, 0, (q) => q.detail(0.05, () => { for (const [a, b, c, d] of [[-w / 2, w / 2, 22.62, 22.66], [-w / 2, w / 2, 24.26, 24.3], [-w / 2, -w / 2 + 0.04, 22.62, 24.3], [w / 2 - 0.04, w / 2, 22.62, 24.3]]) q.box(TRIM, a, b, c, d, 0, 0.035); }));

/** carved piece of the frieze between two brackets */
export const frieze = (p: Part, x: number, i: number): void => stamp(p, `frieze${i % 2}`, x, 24.98, 0.03, (q) => {
  if (i % 2) { festoon(q, TRIM, -0.24, 0.24, 0.16, 0.02, 0.2, 0.06); rosette(q, TRIM, 0, 0.2, 0.01, 0.08); return; }
  escutcheon(q, TRIM, 0, 0, 0, 0.44, 0.58);
  for (const s of [-1, 1]) leaf(q, TRIM, [s * 0.2, 0.1], [s * 0.32, -0.18], 0.4, 0.01, 0.06, s * 0.1, true);
});

/** pecked blocks over a whole stretch */
export const rough = (p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, h: number, len: number, holes: Win[], z = 0, d = 0.08): void => coursed(x0, x1, y0, y1, h, len, holes, (a, b, c, e, r) => pecked(p, m, a + 0.012, b - 0.012, c + 0.012, e - 0.012, z, d, r));
export { arabesque };

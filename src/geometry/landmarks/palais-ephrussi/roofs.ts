import type { Pt2 } from '../../../types';
import { Part, type V3 } from '../../heroes/iconicKit';
import { shrub } from '../../heroes/palaceKit';
import { turned } from '../universitaet/light';
import { C, hash } from './kit';

/**
 * Roofs behind the parapets, in plan metres: x along the Ring from the corner, t into the block (z = -t).
 * Outlines and heights are the faces of Vienna's roof model; what lies on them is read off the orthophoto.
 */
const at = (x: number, t: number, y: number): V3 => [x, y, -t];

/** box turned with the building; t0 is nearer the Ring */
const box = (p: Part, m: string, x0: number, x1: number, t0: number, t1: number, y0: number, y1: number): void => p.box(m, x0, x1, y0, y1, -t1, -t0, true);

/** roof plane through [x, t, y] corners, seams or paving, closed down to `base` */
const plane = (p: Part, m: string, base: number, side: string, ...f: Array<[number, number, number]>): void => p.faces([f.map(([x, t, y]): V3 => [x, -t, y])], () => m, base, side);

/** brick stack along t or x with a row of clay pots */
function stack(p: Part, x0: number, x1: number, t0: number, t1: number, y0: number, y1: number): void {
  box(p, C.clay, x0, x1, t0, t1, y0, y1 - 0.1);
  p.detail(0.012, () => { for (let y = y0 + 0.3; y < y1 - 0.12; y += 0.09) { p.flat('#8b4a35', x0, x1, y, y + 0.012, -t0 + 0.004); p.on([x0, -t1], [x0, -t0], (q, l) => q.flat('#8b4a35', 0, l, y, y + 0.012, 0.004)); } });
  box(p, '#8f4d38', x0 - 0.05, x1 + 0.05, t0 - 0.05, t1 + 0.05, y1 - 0.1, y1);
  const across = x1 - x0 > t1 - t0;
  const l = across ? x1 - x0 : t1 - t0;
  const n = Math.max(1, Math.round(l / 0.42));
  for (let i = 0; i < n; i++) {
    const s = ((i + 0.5) * l) / n;
    const [x, t] = across ? [x0 + s, (t0 + t1) / 2] : [(x0 + x1) / 2, t0 + s];
    turned(p, C.pot, [[0.14, y1], [0.16, y1 + 0.12], [0.15, y1 + 0.3], [0.1, y1 + 0.42], [0.11, y1 + 0.46], [0.05, y1 + 0.47]], x, -t, 9, Math.PI * 2);
  }
}

/** studio windows along the Schottengasse: per bay a fixed pane, an opening sash and a fixed pane under a pipe rail */
function studio(p: Part, figs: number[]): void {
  // slope from the gutter (x 0.95) to the ridge at x 2.7
  const [a, b]: Pt2[] = [[0.98, 25.62], [2.62, 27.38]];
  const f = (x: number, u: number, lift: number): V3 => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n: Pt2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    return [a[0] + (b[0] - a[0]) * u + n[0] * lift, a[1] + (b[1] - a[1]) * u + n[1] * lift, -x];
  };
  /** strip on the slope between two places t0 < t1 */
  const lay = (m: string, t0: number, t1: number, u0: number, u1: number, h: number): void => {
    p.quad(m, f(t1, u0, h), f(t0, u0, h), f(t0, u1, h), f(t1, u1, h));
    if (h < 0.03) return;
    p.quad(m, f(t1, u0, 0), f(t0, u0, 0), f(t0, u0, h), f(t1, u0, h), 0.9);
    p.quad(m, f(t0, u0, 0), f(t0, u1, 0), f(t0, u1, h), f(t0, u0, h), 0.9);
    p.quad(m, f(t1, u1, 0), f(t1, u0, 0), f(t1, u0, h), f(t1, u1, h), 0.9);
  };
  for (let i = 0; i + 1 < figs.length; i++) {
    const [s, e] = [figs[i] + 0.42, figs[i + 1] - 0.42];
    const w = e - s;
    lay('#4c5a60', s, e, 0.02, 0.9, 0.03);
    const c = [s, s + w * 0.32, s + w * 0.68, e];
    for (let k = 0; k < 3; k++) {
      const mid = k === 1;
      const g = `${hash(i * 3 + k, 5) < 0.35 ? 'warm' : 'glass'}#3d5a5c`;
      lay(g, c[k] + (mid ? 0.13 : 0.05), c[k + 1] - (mid ? 0.13 : 0.05), 0.08, 0.84, mid ? 0.1 : 0.04);
      if (mid) for (const t of [c[1] + 0.03, c[2] - 0.13]) lay('#a7b4b4', t, t + 0.1, 0.05, 0.87, 0.13);
      if (mid) { lay('#4c5a60', c[1] + 0.13, c[2] - 0.13, 0.05, 0.08, 0.12); lay('#a7b4b4', c[1] + 0.13, c[2] - 0.13, 0.84, 0.87, 0.12); }
    }
    for (const t of [s + 0.02, e - 0.02]) { const [g, h] = [f(t, 0.03, 0.1), f(t, 0.98, 0.42)]; p.limb('#aebabb', g, h, 0.035, 0.035, 6); }
  }
  for (const [u, h] of [[0.72, 0.34], [0.98, 0.42]]) p.limb('#aebabb', f(8.4, u, h), f(30, u, h), 0.025, 0.025, 5);
}

export function roofs(p: Part, figs: number[]): void {
  const sheet = 'seam#9fabad';
  // wing on the Ring: one slope up to the chimneys
  plane(p, sheet, 24, C.cream, [6.95, 0.9, 25.28], [28.98, 0.9, 25.28], [28.98, 8.3, 28.19], [6.95, 8.3, 28.19]);
  for (const x of [17.4, 19.15]) {
    const y = (t: number) => 25.28 + ((t - 0.9) / 7.4) * 2.91;
    const [t0, t1] = [2.4, 3.7];
    plane(p, 'warm#3d5a5c', y(t0), C.sheetDark, [x - 0.36, t0, y(t0) + 0.14], [x + 0.36, t0, y(t0) + 0.14], [x + 0.36, t1, y(t1) + 0.14], [x - 0.36, t1, y(t1) + 0.14]);
    for (const s of [-0.42, 0.36]) plane(p, C.sheetDark, y(t0), C.sheetDark, [x + s, t0 - 0.06, y(t0) + 0.15], [x + s + 0.06, t0 - 0.06, y(t0) + 0.15], [x + s + 0.06, t1 + 0.06, y(t1) + 0.17], [x + s, t1 + 0.06, y(t1) + 0.17]);
  }
  // little cowls on the slope
  for (const x of [10.4, 18, 25.6]) { box(p, '#c9d0cf', x - 0.35, x + 0.35, 5.85, 6.1, 27.2, 27.55); }
  // seven stacks between the slope and the terrace, their pots seen from the Ring
  for (let i = 0; i < 7; i++) { const x = 8.4 + i * 3.165; stack(p, x - 1.0, x + 1.0, 7.55, 8.15, 27.6, 28.75); }
  // wing on the Schottengasse: studio glass below, sheet above
  plane(p, sheet, 24, C.cream, [0.85, 8.2, 25.3], [0.85, 30.13, 25.3], [2.71, 30.13, 27.46], [2.71, 8.2, 27.46]);
  plane(p, sheet, 24, C.cream, [2.71, 8.2, 27.46], [2.71, 30.13, 27.46], [7.0, 30.13, 27.72], [7.0, 8.2, 27.72]);
  studio(p, figs);
  p.box('#dfe3e0', 2.6, 2.85, 27.44, 27.58, -30.13, -8.3, true);
  plane(p, sheet, 24, C.plaster, [7.62, 13.6, 28.6], [7.62, 30.1, 28.6], [10.41, 30.1, 27.2], [10.41, 13.6, 27.2]);
  for (let i = 0; i < 6; i++) { const t = 9.6 + i * 3.14; stack(p, 7.0, 7.6, t - 1.0, t + 1.0, 27.4, 28.7); }
  box(p, C.plaster, 7.0, 7.6, 8.2, 30.1, 27, 27.75);
  // paved terrace behind the Ring wing
  plane(p, 'slab#97897a', 24, C.plaster, [6.95, 8.2, 28.0], [28.98, 8.2, 28.0], [28.98, 9.0, 28.0], [33.3, 9.0, 28.0], [33.3, 15.5, 28.0], [27.3, 15.5, 28.0], [27.3, 14.0, 28.0], [7.6, 14.0, 28.0], [7.6, 13.6, 28.0], [6.95, 13.6, 28.0]);
  terrace(p);
  court(p);
  // stair block with its two slopes, and the lower roofs round it
  plane(p, 'seam#87908f', 24, C.plaster, [27.44, 16.0, 29.53], [30.7, 16.0, 32.63], [30.7, 22.55, 32.63], [27.55, 22.55, 29.53]);
  plane(p, sheet, 24, C.plaster, [30.7, 15.35, 32.63], [35.6, 15.6, 27.9], [35.75, 27.6, 27.9], [30.85, 27.6, 32.6]);
  for (let i = 1; i < 6; i++) { const t = 16 + i * 1.09; p.limb('#6f7776', [27.45, 29.58, -t], [30.68, 32.68, -t], 0.04, 0.04, 4); }
  plane(p, sheet, 24, C.plaster, [25.3, 24.2, 28.6], [28.1, 27.2, 29.6], [30.85, 24.2, 28.6]);
  plane(p, sheet, 24, C.plaster, [25.3, 24.2, 28.6], [25.3, 30.1, 28.6], [28.1, 27.2, 29.6]);
  plane(p, sheet, 24, C.plaster, [25.3, 30.1, 28.6], [30.85, 30.1, 28.6], [28.1, 27.2, 29.6]);
  plane(p, sheet, 24, C.plaster, [30.85, 24.2, 28.6], [28.1, 27.2, 29.6], [30.85, 30.1, 28.6]);
  // flat strip at the back with the cooling plant
  plane(p, '#a9a296', 24, C.plaster, [10.41, 26.1, 28.3], [25.3, 26.1, 28.3], [25.3, 30.1, 28.3], [10.41, 30.1, 28.3]);
  p.limb('#c9cecd', [9.5, 28.9, -28.2], [16.5, 28.9, -28.2], 0.22, 0.22, 10);
  p.limb('#c9cecd', [8.4, 28.9, -30.0], [9.5, 28.9, -28.2], 0.22, 0.22, 10);
  for (const [x, t, w, d, h] of [[15.2, 28.1, 1.8, 1.4, 1.5], [12, 29.3, 2.2, 0.9, 0.9], [18.2, 29.2, 1.6, 0.8, 0.8], [22, 29.3, 2.4, 0.8, 0.7]]) box(p, '#c3c6c2', x - w / 2, x + w / 2, t - d / 2, t + d / 2, 28.3, 28.3 + h);
  for (const [x, t, l] of [[17.6, 30, 1.8], [22, 30, 2], [24.4, 30, 1]]) stack(p, x - l / 2, x + l / 2, t - 0.35, t + 0.05, 28.2, 29.3);
}

/** glass roof over the inner court between solid strips: the north slope clear, the south one screened */
function court(p: Part): void {
  const [x0, x1, t0, t1, tr] = [10.41, 25.8, 15.5, 26.1, 20.8];
  const [lo, hi] = [26.2, 27.55];
  // the plaster rim the glass stands on, and the row of white lights beside it
  const rim: Pt2[] = [[x0 - 0.3, -t1 - 0.2], [x0 - 0.3, -13.95], [x1 + 1.6, -13.95], [x1 + 1.6, -t1 - 0.2]];
  p.volume(rim, 24, lo + 0.02, C.sheetDark, C.plaster, [[[x0, -t1], [x0, -t0], [x1, -t0], [x1, -t1]]]);
  const y = (t: number) => (t < tr ? lo + ((hi - lo) * (t - t0)) / (tr - t0) : hi - ((hi - lo) * (t - tr)) / (t1 - tr));
  const n = 14;
  for (let i = 0; i < n; i++) {
    const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n];
    p.quad(hash(i, 3) < 0.5 ? 'warm#35474a' : 'glass#35474a', at(a, t0, lo + 0.06), at(b, t0, lo + 0.06), at(b, tr, hi), at(a, tr, hi));
    p.quad('glass#a9c3bd', at(b, t1, lo + 0.06), at(a, t1, lo + 0.06), at(a, tr, hi), at(b, tr, hi));
  }
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; for (const [u, v] of [[t0, tr], [tr, t1]]) p.limb('#7d8b8d', at(x, u, y(u) + 0.08), at(x, v, y(v) + 0.03), 0.03, 0.03, 4); }
  for (const t of [t0 + 0.1, 17.1, 18.7, tr, 22.3, 24, t1 - 0.1]) p.box('#8b999b', x0, x1, y(t) + 0.02, y(t) + 0.12, -t - 0.06, -t + 0.06, true);
  for (const x of [x0, x1]) { p.tri(C.sheetDark, at(x, t0, lo), at(x, t1, lo), at(x, tr, hi)); p.tri(C.sheetDark, at(x, t1, lo), at(x, t0, lo), at(x, tr, hi)); }
  for (let i = 0; i < 5; i++) { const [a, b] = [10.6 + i * 2.85, 13.3 + i * 2.85]; box(p, '#e3e6e2', a, b, 14.2, 15.05, lo, lo + 0.55); p.volume([[a + 0.08, -14.28], [b - 0.08, -14.28], [b - 0.08, -14.97], [a + 0.08, -14.97]], lo + 0.5, lo + 0.58, 'warm#c9d6d2', C.pale); }
}

/** what stands on the terrace: a white awning, a long table with chairs, tubs with shrubs, planks and boxes */
function terrace(p: Part): void {
  const y = 28.0;
  // awning on four posts
  for (const x of [11.5, 14.6]) for (const t of [9.7, 13.1]) p.limb('#d8d9d5', at(x, t, y), at(x, t, y + 2.3), 0.04, 0.04, 6);
  p.volume([[11.35, -13.25], [14.75, -13.25], [14.75, -9.55], [11.35, -9.55]], y + 2.3, y + 2.42, '#eceeea', '#dfe2de');
  for (const [x, t] of [[10.65, 9], [17.1, 9]]) box(p, '#dcdeda', x - 0.55, x + 0.55, t - 0.55, t + 0.55, y, y + 0.75);
  box(p, '#5d5148', 20.1, 23.9, 10.75, 11.75, y + 0.68, y + 0.74);
  for (const x of [20.4, 23.6]) box(p, '#4a4038', x - 0.05, x + 0.05, 10.9, 11.6, y, y + 0.68);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    const [x, t] = [20.4 + i * 0.64, 11.25 + s * 0.78];
    box(p, '#6d6a66', x - 0.22, x + 0.22, t - 0.22, t + 0.22, y + 0.42, y + 0.47);
    box(p, '#6d6a66', x - 0.22, x + 0.22, t + s * 0.2 - 0.02, t + s * 0.2 + 0.02, y + 0.45, y + 0.9);
    for (const u of [-0.19, 0.19]) for (const v of [-0.19, 0.19]) p.limb('#55524e', at(x + u, t + v, y), at(x + u, t + v, y + 0.43), 0.015, 0.015, 4);
  }
  // hedge in boxes by the west tower and in the corner beyond it
  for (const [x, t, w, d] of [[24, 8.95, 3.4, 0.6], [30.6, 9.5, 2.6, 0.5], [32.2, 11.5, 0.5, 3]]) {
    box(p, '#7d6654', x - w / 2, x + w / 2, t - d / 2, t + d / 2, y, y + 0.5);
    const n = Math.round(Math.max(w, d) / 0.42);
    for (let i = 0; i < n; i++) { const s = (i + 0.5) / n - 0.5; const k = hash(i, x); shrub(p, k < 0.4 ? '#4f6b3a' : k < 0.75 ? '#5d7a42' : '#6f8550', [x + (w > d ? s * w : 0), y + 0.8 + k * 0.2, -t - (w > d ? 0 : s * d)], 0.32 + 0.14 * k); }
  }
  for (const [x, t] of [[27.8, 10.1], [29.4, 11.5], [30.9, 11.2]]) { turned(p, C.pot, [[0.17, y], [0.24, y + 0.4], [0.26, y + 0.44], [0.2, y + 0.42]], x, -t, 10, Math.PI * 2); shrub(p, '#5f7b45', [x, y + 0.75, -t], 0.34); }
  // iron rail to the light well
  p.on([33.25, -9.1], [33.25, -15.4], (q, l) => q.railing(C.iron, 0, l, y, 1.0, 0, 0.13, 0.02));
  p.on([33.25, -15.4], [27.4, -15.4], (q, l) => q.railing(C.iron, 0, l, y, 1.0, 0, 0.13, 0.02));
}

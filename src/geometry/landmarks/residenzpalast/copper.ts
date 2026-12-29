import type { Pt2 } from '../../../types';
import { Part, type V3 } from '../../heroes/iconicKit';
import { shrub } from '../../heroes/palaceKit';
import { hash, stamp } from '../palais-ephrussi/kit';
import { extrude, faces, pyramid } from '../sonder/kit';
import { C, Y } from './fronts';

/** The set-back storeys in green copper: ribs with hanging tablets, slanting studio lights, round towers. */
export const COPPER = '#a3cfbf';
const DEEP = '#8bbba9';
const SEAM = 'seam#a9d2c3';

/** hanging tablet of three steps, its top at y */
const tablet = (p: Part, x: number, y: number, z: number, s = 1): void => stamp(p, `tablet${s}`, x, y, z, (q) => {
  q.box(COPPER, -0.27 * s, 0.27 * s, -0.95 * s, 0, 0, 0.14 * s, true);
  q.box(COPPER, -0.2 * s, 0.2 * s, -1.12 * s, 0.05 * s, 0, 0.22 * s, true);
  q.box(COPPER, -0.12 * s, 0.12 * s, -1.22 * s, 0.1 * s, 0, 0.28 * s, true);
});

/** slope over the walk behind the eaves, from x0 to x1: ribs at `ribs`, a window with a slanting light above it between them */
export function mansard(p: Part, x0: number, x1: number, ribs: number[]): void {
  const [a, b] = [Y.top - 0.1, 31.36];
  const back = -1.45;
  const at = (y: number): number => (back * (y - a)) / (b - a);
  p.quad(SEAM, [x0, a, 0], [x1, a, 0], [x1, b, back], [x0, b, back]);
  p.box(COPPER, x0, x1, b - 0.05, b + 0.14, back - 0.42, back + 0.12, true);
  p.box(DEEP, x0, x1, b - 0.5, b - 0.38, back, at(b - 0.5) + 0.07);
  for (const x of ribs) {
    stamp(p, 'rib', x, 0, 0, (q) => {
      const o: Pt2[] = [[-0.1, a], [0.36, a], [0.4, 28.4], [0.16, 30.2], [-0.2, 31.1], [-0.62, 31.62], [-1.0, 31.75], [-1.4, 31.5]];
      extrude(q, COPPER, o, -0.36, 0.36);
      q.box(DEEP, -0.44, 0.44, a, a + 0.22, 0, 0.46, true);
      for (const s of [-1, 1]) q.box(COPPER, s * 0.36 - 0.04, s * 0.36 + 0.04, a, 28.3, 0, 0.43);
      tablet(q, 0, 30.0, 0.22);
    });
  }
  ribs.slice(1).forEach((r, i) => {
    const l = ribs[i];
    const w = Math.min(1.9, r - l - 1.0);
    if (w < 0.8) return;
    stamp(p, `studio${w.toFixed(2)}`, (l + r) / 2, 0, 0, (q) => {
      // the window stands upright before the slope
      extrude(q, COPPER, [[-0.95, a], [0.06, a], [0.06, 28.55], [-0.6, 28.75]], -w / 2 - 0.12, w / 2 + 0.12);
      q.pane({ x: 0, w, lo: a + 0.25, hi: 28.42 }, 0.075, C.frame, 2, 0, 0.07, '#4a5a63');
      q.box(COPPER, -w / 2 - 0.2, w / 2 + 0.2, 28.42, 28.6, -0.4, 0.2, true);
      // slanting light, standing a little out of the copper
      const [y0, y1] = [28.75, 30.35];
      const [z0, z1] = [0.02, at(y1) + 0.05];
      q.quad('glass#7d929c', [-w / 2, y0, z0], [w / 2, y0, z0], [w / 2, y1, z1], [-w / 2, y1, z1]);
      for (const s of [-1, 1]) {
        q.limb(C.frame, [(s * w) / 2, y0, z0 + 0.02], [(s * w) / 2, y1, z1 + 0.02], 0.05, 0.05, 4);
        q.tri(COPPER, [(s * w) / 2, y0 - 0.1, -0.7], [(s * w) / 2, s > 0 ? y0 : y1, s > 0 ? z0 : z1], [(s * w) / 2, s > 0 ? y1 : y0, s > 0 ? z1 : z0]);
        q.tri(COPPER, [(s * w) / 2, y0 - 0.1, -0.7], [(s * w) / 2, s > 0 ? y1 : y0, s > 0 ? z1 : z0], [(s * w) / 2, s > 0 ? y0 : y1, s > 0 ? z0 : z1]);
      }
      for (const [y, z] of [[y0, z0], [y1, z1]]) q.limb(C.frame, [-w / 2, y, z + 0.02], [w / 2, y, z + 0.02], 0.055, 0.055, 4);
      q.limb(C.frame, [0, y0, z0 + 0.02], [0, y1, z1 + 0.02], 0.03, 0.03, 4);
    });
  });
}

/** round tower with tall windows between ribs, a band and a leaning attic of square pyramids under a flat hood */
export function tower(p: Part, c: Pt2, r: number, n: number, y: [number, number, number, number], o: { turn?: number; skip?: (a: number) => boolean; win?: number } = {}): void {
  const [foot, band, rim, top] = y;
  const { turn = 0, win = 0.86 } = o;
  p.lathe(COPPER, [[r - 0.02, foot], [r - 0.02, band]], c[0], c[1], n, turn - Math.PI / n, turn - Math.PI / n + Math.PI * 2);
  faces(p, c, r * Math.cos(Math.PI / n), n, `tower${r}${foot}`, (q, w) => {
    if (win) {
      const v = { x: 0, w: Math.min(win, w - 0.42), lo: foot + 0.35, hi: band - 0.55 };
      q.box(COPPER, -v.w / 2 - 0.09, v.w / 2 + 0.09, v.lo - 0.12, v.hi + 0.1, -0.04, 0.05);
      q.pane(v, 0.06, C.frame, 1, 0, 0.06, '#4a5a63');
    }
    for (const s of [-1, 1]) q.box(COPPER, s * (w / 2 - 0.1) - 0.1, s * (w / 2 - 0.1) + 0.1, foot, band, 0, 0.15);
    if (win) { const t = new Part(); tablet(t, 0, 0, 0, 0.92); q.add(t, w / 2, band - 0.18, 0.1); }
  }, 0, turn, o.skip);
  p.lathe(COPPER, [[r + 0.02, band - 0.06], [r + 0.2, band], [r + 0.2, band + 0.14], [r + 0.05, band + 0.2], [r - 0.02, band + 0.24]], c[0], c[1], 40);
  const tilt = 0.34;
  p.lathe(COPPER, [[r - 0.02, band + 0.2], [r - tilt, rim - 0.12], [r - tilt + 0.1, rim - 0.1], [r - tilt + 0.1, rim + 0.08], [r - tilt - 0.12, rim + 0.12]], c[0], c[1], 48);
  p.lathe(SEAM, [[r - tilt - 0.1, rim + 0.1], [0, top]], c[0], c[1], 48);
  // squares lean with the attic
  const h = rim - band - 0.35;
  const g = Math.atan2(tilt, rim - band - 0.3);
  if (h > 0.4) faces(p, c, r - tilt / 2, n, `attic${r}${foot}`, (q, w) => {
    const s = Math.min(w * 0.72, h * 0.72);
    const t = new Part();
    for (const e of [-1, 1]) { t.box(COPPER, e * s * 0.62 - 0.05, e * s * 0.62 + 0.05, -s * 0.66, s * 0.66, -0.03, 0.06); t.box(COPPER, -s * 0.66, s * 0.66, e * s * 0.62 - 0.05, e * s * 0.62 + 0.05, -0.03, 0.06); }
    pyramid(t, DEEP, 0, 0, s * 1.14, s * 1.14, 0.005, 0.13);
    // leaned back about its middle
    for (let i = 0; i < t.pos.length; i += 3) { const [v, z] = [t.pos[i + 1], t.pos[i + 2]]; t.pos[i + 1] = v * Math.cos(g) + z * Math.sin(g); t.pos[i + 2] = z * Math.cos(g) - v * Math.sin(g); }
    q.add(t, 0, (band + 0.2 + rim) / 2, 0.03);
  }, 0, turn);
  p.limb(DEEP, [c[0], top - 0.02, c[1]], [c[0], top + 0.32, c[1]], 0.1, 0.06, 8);
}

/** plain round wall in seamed copper with a band of squares under its rim; open on top when `hole` is set */
export function drum(p: Part, c: Pt2, r: number, n: number, foot: number, rim: number, hole = 0): void {
  p.lathe(SEAM, [[r, foot], [r, rim - 1.15]], c[0], c[1], 48);
  p.lathe(COPPER, [[r, rim - 1.15], [r + 0.1, rim - 1.12], [r + 0.1, rim - 1.0], [r + 0.02, rim - 0.97], [r + 0.02, rim - 0.12], [r + 0.13, rim - 0.1], [r + 0.13, rim + 0.05], [hole || 0, rim + (hole ? 0.05 : 0.3)]], c[0], c[1], 48);
  if (hole) p.lathe(DEEP, [[hole, rim + 0.05], [hole, rim - 1.6]], c[0], c[1], 40);
  faces(p, c, r + 0.02, n, `drum${r}${n}`, (q, w) => { const s = Math.min(0.62, w * 0.7); q.box(COPPER, -s * 0.66, s * 0.66, -s * 0.62, s * 0.62, -0.05, 0.05); pyramid(q, DEEP, 0, 0, s, s, 0.055, 0.1); }, rim - 0.55);
}

/** shrubs in a trough along a line in plan */
export function hedge(p: Part, a: Pt2, b: Pt2, y: number, step = 1.3, seed = 1): void {
  p.on(a, b, (q, l) => {
    for (let x = 0.5; x < l - 0.3; x += step * (0.7 + 0.7 * hash(x, seed))) {
      const k = hash(seed, x * 3.7);
      if (k < 0.24) continue;
      const h = 0.28 + k * 0.42;
      const m = ['#3f5a35', '#55703f', '#6d7a45', '#33502f'][Math.floor(k * 3.99)];
      // clipped cones between loose bushes
      if (k > 0.72) q.lathe(m, [[0.28, y], [0.34, y + 0.25], [0.2, y + h * 1.8], [0, y + h * 2.5]], x, 0, 9);
      else shrub(q, m, [x, y + h * 0.7, 0], [h * 0.95, h, h * 0.8]);
    }
  });
}
export type { V3 };

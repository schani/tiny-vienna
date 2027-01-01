import type { Win } from '../../heroes/iconicKit';
import type { Part } from '../../heroes/iconicKit';
import { reveal } from '../einzelhaus/kit';

export const PLASTER = 'plaster#dbd3d0';
export const EAVES = 25.6;
const [BLADE, PLATE, DARK, STEEL] = ['#cdd6d4', '#97a19f', '#1e2325', '#5d6466'];

/** street sign: white rim, blue enamel */
export function sign(p: Part, x: number, y: number, s: string): void {
  const w = s.length * 0.03 + 0.06;
  p.box('#e9e9e4', x - w, x + w, y - 0.13, y + 0.13, 0, 0.025); p.box('#1f2f63', x - w + 0.02, x + w - 0.02, y - 0.11, y + 0.11, 0.025, 0.035);
  p.text('#f1f0ea', s, x, y - 0.04, 0.076, 0.035, 0.005);
}

/** small square window deep in the wall, steel frame, dark sill */
export function hatch(p: Part, w: Win): void {
  const z = -0.42;
  // the niche is lined with steel
  const [l, r, d] = [w.x - w.w / 2, w.x + w.w / 2, 0.012];
  for (const [a, b, c, e] of [[l, l + d, w.lo, w.hi], [r - d, r, w.lo, w.hi], [l, r, w.hi - d, w.hi]]) p.box('#7d8182', a, b, c, e, z, 0.004);
  p.pane(w, z, STEEL, 1, 1, 0.05);
  p.box('#4c4f50', w.x - w.w / 2 - 0.05, w.x + w.w / 2 + 0.05, w.lo - 0.05, w.lo + 0.015, z, 0.05);
}

/** strip of upright metal blades from the gate to the eaves: four open louvres, closed plates between */
function louvres(p: Part, x0: number, x1: number, top: number): void {
  const z = -0.3;
  const o = { x: (x0 + x1) / 2, w: x1 - x0, lo: 0.1, hi: top };
  reveal(p, PLASTER, o, 0, 0.34);
  p.box('#a9b1af', x0, x1, top - 0.05, top, -0.34, 0.03);
  const open: Array<[number, number]> = [[6.4, 7.95], [12.17, 13.72], [17.87, 19.36], [23.32, top - 0.05]];
  let y = 5.92;
  for (const [a, b] of open) { p.flat(PLATE, x0, x1, y, a, z); p.flat(DARK, x0, x1, a, b, z - 0.04); p.quad(DARK, [x0, b, z - 0.04], [x1, b, z - 0.04], [x1, b, z], [x0, b, z], 0.5); y = b; }
  const n = 17;
  const step = (x1 - x0 - 0.16) / n;
  // blades are bent sheets: a face and one flank that stands back
  const blade = (x: number, a: number, b: number, d: number, m: string): void => { p.box(m, x, x + step * 0.56, a, b, z + d - 0.03, z + d); p.box(m, x, x + 0.025, a, b, z, z + d - 0.03); };
  const cuts = [6.36, 12.14, 17.84, 23.29, top - 0.06];
  for (let i = 0; i < n; i++) { let a = 5.95; for (const b of cuts) { blade(x0 + 0.08 + i * step, a + 0.02, b - 0.03, 0.17, BLADE); a = b; } }
  for (const c of cuts.slice(0, 4)) p.box('#4a5152', x0, x1, c - 0.025, c + 0.02, z, z + 0.2);
  // gate of two leaves with the same blades
  p.box('#8f9896', x0, x1, 5.86, 5.93, z, z + 0.2);
  p.flat('#8c9694', x0, x1, 0.12, 5.86, z);
  const m = (x0 + x1) / 2;
  for (let i = 0; i < n; i++) { const x = x0 + 0.08 + i * step; blade(x, 0.2, 2.38, 0.12, '#b7c1bf'); blade(x, 2.42, 5.82, 0.12, '#b7c1bf'); }
  p.box(DARK, m - 0.012, m + 0.012, 0.2, 5.84, z, z + 0.09);
  p.box('#7c8583', x0 + 0.02, x1 - 0.02, 2.385, 2.41, z, z + 0.135);
  for (const y0 of [2.35, 3.85, 5.25]) { p.box('#191b1c', x0 + 0.005, x0 + 0.075, y0, y0 + 0.34, z, z + 0.16); p.box('#191b1c', x1 - 0.075, x1 - 0.005, y0, y0 + 0.34, z, z + 0.16); }
  p.box('#eceae4', m + 0.4, m + 0.66, 2.44, 2.62, z + 0.12, z + 0.14); p.box('#2b2f31', m + 0.44, m + 0.62, 2.48, 2.56, z + 0.14, z + 0.145);
  p.box('#a29e98', x0 - 0.05, x1 + 0.05, -0.4, 0.2, -0.34, 0.06);
}

/** end wall to Liebenberggasse: blind plaster, ten small windows one above the other, strip of louvres over the gate */
export function gable(p: Part, l: number): void {
  const [a, b] = [8.66, 13.74];
  const top = 24.9;
  p.flat(PLASTER, 0, a, -0.4, EAVES, 0); p.flat(PLASTER, a, b, top, EAVES, 0); p.flat(PLASTER, b, 16.2, -0.4, EAVES, 0); p.flat(PLASTER, 17.6, l, -0.4, EAVES, 0);
  louvres(p, a, b, top);
  let y = -0.4;
  for (let i = 0; i < 10; i++) {
    const w: Win = { x: 16.92, w: 0.66, lo: 2.98 + 2.068 * i, hi: 3.72 + 2.068 * i };
    const up = i === 9 ? EAVES : w.hi + 0.6;
    p.wall(PLASTER, 16.2, 17.6, y, up, [w], 0, 0.42); hatch(p, w); y = up;
  }
  sign(p, 19.45, 3.68, '1. LIEBENBERGGASSE'); sign(p, 0.75, 3.95, '1. LIEBENBERGGASSE');
  // stretched wires of the old street lighting between two bars
  for (const h of [2.92, 10.4]) { p.box(STEEL, 14.66, 15.86, h - 0.02, h + 0.02, 0.05, 0.09); for (const x of [14.72, 15.8]) p.box(STEEL, x - 0.03, x + 0.03, h - 0.06, h + 0.06, 0, 0.1); }
  p.detail(0.02, () => { for (const x of [14.72, 14.82, 15.7, 15.8]) p.limb('#6f6c6a', [x, 2.92, 0.07], [x, 10.4, 0.07], 0.008, 0.008, 4); });
  p.box('#55595b', 0, l, EAVES - 0.02, EAVES + 0.08, -0.4, 0.05, true);
}

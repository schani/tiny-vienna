import type { Mat, Part } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { CARVED, flowers, glaze, head, op, outline, PALE, SHADE, SHAFT, shaft, sweep, WOOD, type Op } from './gothic';
import { plate } from './wings';

/** Coats of arms, and the wide windows with the double eagle in the Arkadenhof and on the side fronts. */

/** coat of arms with a cross under a small label */
export function shield(p: Part, x: number, y: number, z: number, r: number, m: Mat = CARVED, cross = true) {
  const o: Pt2[] = [[-0.8, 1], [-0.8, 0.05], [-0.55, -0.55], [0, -1], [0.55, -0.55], [0.8, 0.05], [0.8, 1]];
  p.prism(m, o.map(([a, b]): Pt2 => [x + a * r, y + b * r]), z, z + 0.1);
  sweep(p, PALE, o.map(([a, b]): Pt2 => [x + a * r, y + b * r]).reverse(), [[-0.08, z + 0.1], [-0.04, z + 0.15], [0.03, z + 0.12], [0.05, z]], true);
  if (!cross) return;
  p.box(PALE, x - r * 0.12, x + r * 0.12, y - r * 0.8, y + r * 0.9, z + 0.1, z + 0.14);
  p.box(PALE, x - r * 0.68, x + r * 0.68, y + r * 0.1, y + r * 0.34, z + 0.1, z + 0.14);
}

/** flat two-headed eagle on a shield */
export function doubleEagle(p: Part, x: number, y: number, z: number, r: number) {
  const o: Pt2[] = [[0, -1], [0.25, -0.75], [0.6, -0.8], [0.35, -0.45], [0.75, -0.35], [0.95, 0.2], [0.85, 0.75], [0.6, 0.45], [0.3, 0.35], [0.22, 0.6], [0.5, 0.75], [0.3, 0.98], [0.08, 0.8], [0, 0.45]];
  const all = [...o, ...o.slice(1, -1).reverse().map(([a, b]): Pt2 => [-a, b])];
  p.prism(SHADE, all.map(([a, b]): Pt2 => [x + a * r, y + b * r]), z - 0.04, z + 0.07);
}

/** three lights under a pointed arch, its field strewn with flowers behind the arms; the wall gets the opening */
export const wideOp = (x: number): Op => op(x, 4.1, 15.85, 22.1, 3.05);
export function wide(p: Part, o: Op) {
  const zp = -0.4;
  sweep(p, CARVED, head(o, 6), [[0, -0.02], [0.05, 0.1], [0.22, 0.04], [0.36, 0.18], [0.5, 0]]);
  sweep(p, CARVED, outline(o, 6), [[-0.24, zp], [-0.1, -0.2], [0.01, -0.2]]);
  const lights = [-1, 0, 1].map((s) => op(o.x + s * 1.14, 0.94, 15.85, 19.5, 0.62));
  plate(p, CARVED, o, lights, zp, 6);
  for (const q of lights) {
    sweep(p, CARVED, outline(q, 3), [[-0.07, zp - 0.18], [-0.06, zp - 0.02], [0.08, zp]]);
    glaze(p, { ...q, w: q.w - 0.1, hi: q.hi - 0.04 }, zp - 0.16, WOOD, { transom: 17.5, mull: false, box: { ...o, lo: 15.85 } });
  }
  for (const s of [-0.57, 0.57]) shaft(p, SHAFT, o.x + s, zp + 0.1, 15.85, 19, 0.09);
  for (const s of [-1, 1]) for (const [d, z] of [[0.12, -0.28], [-0.1, 0.02]]) shaft(p, SHAFT, o.x + s * (2.05 - d), z, 15.85, 19.05, 0.1);
  // field of small flowers behind the arms
  const edge = head({ ...o, w: o.w - 0.5, hi: o.hi - 0.3 }, 6);
  for (let y = 19.72; y < 21.7; y += 0.33) {
    const half = Math.max(0, ...edge.filter((e) => e[1] >= y).map((e) => Math.abs(e[0] - o.x))) - 0.1;
    const gap = y > 19.95 && y < 21.25 ? 0.5 : 0;
    if (half - gap < 0.2) continue;
    for (const s of gap ? [-1, 1] : [0]) flowers(p, SHADE, s < 0 ? o.x - half : s ? o.x + gap : o.x - half, s < 0 ? o.x - gap : o.x + half, y, zp, 0.33, 0.15);
  }
  shield(p, o.x, 20.6, zp, 0.58, CARVED, false);
  doubleEagle(p, o.x, 20.62, zp + 0.13, 0.42);
}

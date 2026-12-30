import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { high, rails } from './kaerntnerPieces';

/** Storeys that stand free over the eaves at the corners of palaces, drawn round the walls of the roof model; and pairs of lying figures on the bows over windows. */

export interface Tower {
  /** ledge round all four sides, `e` metres before the wall */
  slab: (m: Mat, y0: number, y1: number, e: number) => void;
  /** draws the same on all four sides, on a plane `out` metres before the wall; the length includes the corners */
  faces: (out: number, draw: (p: Part, l: number) => void) => void;
  /** wall with openings before the wall of the roof model */
  wall: (m: Mat, y0: number, y1: number, out: number, wins: (l: number) => Array<{ x: number; w: number; lo: number; hi: number; arch?: boolean }>, sash: Mat, rows?: number) => void;
  /** balusters between posts */
  rail: (m: Mat, y: number, h: number, e: number, posts: number) => void;
}
/** `skew`: how far the back of the tower lies to the right of its front, where the corner is not square */
export function tower(q: Part, x0: number, w: number, d: number, skew = 0): Tower {
  // corners of the plan moved outwards: front left, front right, back right, back left
  const n = Math.hypot(d, skew), side = (z: number): number => (skew * -z) / d;
  const plan = (o: number): Pt2[] => { const e = (o * n) / d, X = (x: number, z: number, s: number): Pt2 => [x + side(z) + s * e, z]; return [X(x0, o, -1), X(x0 + w, o, 1), X(x0 + w, -d - o, 1), X(x0, -d - o, -1)]; };
  const faces: Tower['faces'] = (o, draw) => { const c = plan(o); for (let k = 0; k < 4; k++) q.on(c[k], c[(k + 1) % 4], draw); };
  return {
    faces, slab: (m, y0, y1, e) => { faces(e, (p, l) => p.box(m, 0, l, y0, y1, -0.05, 0)); const c = plan(e), P = (k: number, y: number): [number, number, number] => [c[k][0], y, c[k][1]]; q.quad(m, P(0, y1), P(1, y1), P(2, y1), P(3, y1)); q.quad(m, P(3, y0), P(2, y0), P(1, y0), P(0, y0)); },
    wall: (m, y0, y1, out, wins, sash, rows = 3) => faces(out, (p, l) => { const list = wins(l); high(p, m, 0, l, y0, y1, list, 0.12); for (const o of list) p.pane(o, -0.11, sash, 2, rows, 0.05); }),
    rail: (m, y, h, e, posts) => faces(e, (p, l) => { const u = l / posts; for (let k = 0; k <= posts; k++) { const c = Math.min(l - 0.2, Math.max(0.2, k * u)); p.box(m, c - 0.2, c + 0.2, y, y + h, -0.34, 0.0, true); p.box(m, c - 0.25, c + 0.25, y + h, y + h + 0.1, -0.38, 0.04, true); } for (let k = 0; k < posts; k++) rails(p, m, k * u + 0.24, (k + 1) * u - 0.24, y, h, -0.17, 0.27, 0.22); }),
  };
}
/** two figures that lie back to back on a bow from `half` on the left to `half` on the right */
export function resting(q: Part, m: Mat, x: number, y: number, half: number, rise: number, z = 0.3, k = 1): void {
  const Y = (u: number): number => y + (1 - (u / half) ** 2) * rise;
  for (const s of [-1, 1]) {
    const P = (u: number, v: number, w = 0): [number, number, number] => [x + s * u * k, Y(u * k) + v * k, z + w];
    q.limb(m, P(0.52, 0.16), P(0.3, 0.68), 0.21 * k, 0.17 * k, 7); q.ball(m, P(0.34, 0.6), [0.24 * k, 0.17 * k, 0.17 * k], 7); q.limb(m, P(0.3, 0.72), P(0.33, 0.88), 0.07 * k, 0.07 * k, 6); q.ball(m, P(0.35, 1.0, 0.03), [0.115 * k, 0.15 * k, 0.13 * k], 7);
    q.limb(m, P(0.52, 0.17, 0.05), P(1.0, 0.36, 0.1), 0.17 * k, 0.13 * k, 7); q.limb(m, P(1.0, 0.36, 0.1), P(1.42, 0.12, 0.06), 0.12 * k, 0.07 * k, 6); q.limb(m, P(0.5, 0.12, -0.06), P(1.5, 0.08, -0.02), 0.17 * k, 0.09 * k, 6);
    q.limb(m, P(0.5, 0.74, 0.08), P(0.68, 0.42, 0.17), 0.07 * k, 0.06 * k, 5); q.limb(m, P(0.68, 0.42, 0.17), P(0.95, 0.46, 0.15), 0.055 * k, 0.045 * k, 5); q.limb(m, P(0.18, 0.74, 0.0), P(0.08, 0.3, 0.06), 0.07 * k, 0.05 * k, 5);
    q.detail(0.08, () => { for (let i = 0; i < 4; i++) q.limb(m, P(0.62 + i * 0.17, 0.3, 0.2), P(0.78 + i * 0.18, 0.02, 0.18), 0.045 * k, 0.03 * k, 4); });
  }
}
/** fluted pilaster with scrolls or leaves, drawn with few faces for the long wings */
export const slimPil = (q: Part, S: Mat, x: number, w: number, y0: number, y1: number, leafy: boolean, d = 0.13): void => stamp(q, `slim pil${S}${d}${w}${(y1 - y0).toFixed(2)}${leafy}`, x, y0, 0, (p) => {
  const h = y1 - y0, c = leafy ? 0.34 : 0.17; p.box(S, -w / 2 - 0.05, w / 2 + 0.05, 0, 0.18, 0, d + 0.05, true); p.box(S, -w / 2, w / 2, 0.18, h - c, 0, d); p.detail(0.08, () => { for (const v of [-0.3, 0, 0.3]) p.box(S, v * w - 0.022, v * w + 0.022, 0.3, h - c - 0.08, d, d + 0.02); });
  if (leafy) { p.prism(S, [[-w * 0.46, h - c], [w * 0.46, h - c], [w * 0.68, h - 0.09], [-w * 0.68, h - 0.09]], 0, d + 0.06); p.detail(0.08, () => { for (const v of [-0.34, 0, 0.34]) p.prism(S, [[(v - 0.15) * w, h - c], [(v + 0.15) * w, h - c], [v * w * 1.2 + 0.06, h - c * 0.45], [v * w * 1.2 - 0.06, h - c * 0.45]], d + 0.04, d + 0.12); }); }
  else { p.box(S, -w / 2, w / 2, h - c, h - 0.09, 0, d + 0.03); for (const s of [-1, 1]) p.prism(S, [0, 1, 2, 3, 4, 5].map((k): [number, number] => [s * w * 0.52 + 0.085 * Math.cos((k * Math.PI) / 3), h - 0.16 + 0.085 * Math.sin((k * Math.PI) / 3)]), 0, d + 0.07); }
  p.box(S, -w / 2 - 0.09, w / 2 + 0.09, h - 0.09, h, 0, d + 0.09, true);
});

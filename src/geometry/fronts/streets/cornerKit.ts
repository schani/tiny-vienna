import { type Mat, Part } from '../../heroes/iconicKit';
import { GLASS, settle } from './councilKit';
import { chance, type Pt } from './laneKit';

export const WHITE: Mat = 'sash#dcdbd5';

/** A house that stands on several streets: everything is drawn in the frame of one front, x along it and z into the street; the other sides are drawn on their own and turned into place. */
export interface Frame { long: number; at: (x: number, z: number) => Pt; put: (q: Part, g: Part, a: Pt, b: Pt, falls: number[]) => void }
/** frame of the front from (ax, az) to (bx, bz), left to right as the street sees it */
export const frame = (ax: number, az: number, bx: number, bz: number): Frame => {
  const long = Math.hypot(bx - ax, bz - az), [ux, uz] = [(bx - ax) / long, (bz - az) / long];
  return { long, at: (x, z) => [(x - ax) * ux + (z - az) * uz, -(x - ax) * uz + (z - az) * ux], put: (q, g, a, b, falls) => { settle(g, Math.hypot(b[0] - a[0], b[1] - a[1]), [falls, falls]); q.add(g, a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0])); } };
};
/** a point between a and b */
export const between = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** steep roof over the eaves between x0 and x1 in front of a wall that the map carries up to y1 */
export const steep = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d = 0.42): void => { q.quad(m, [x0, y0, d], [x1, y0, d], [x1, y1, 0.03], [x0, y1, 0.03]); q.tri(m, [x0, y0, 0], [x0, y0, d], [x0, y1, 0.03]); q.tri(m, [x1, y0, d], [x1, y0, 0], [x1, y1, 0.03]); q.quad(m, [x0, y1, 0.03], [x1, y1, 0.03], [x1, y1 + 0.02, -0.3], [x0, y1 + 0.02, -0.3]); };
/** casement: `cols` leaves with their widths, a cross light over `head` of the height */
export const sash = (q: Part, x: number, y: number, w: number, h: number, cols: number[], head: number, z: number, seed: number, m: Mat = WHITE): void => {
  q.pane({ x, w, lo: y, hi: y + h }, z, m, 0, 0, 0.07, GLASS); const all = cols.reduce((a, b) => a + b, 0), t = y + h * (1 - head); let u = x - w / 2;
  cols.forEach((c, k) => { const v = u + (w * c) / all; if (k + 1 < cols.length) q.box(m, v - 0.045, v + 0.045, y, y + h, z, z + 0.055, true); if (chance(seed, k + 3) < 0.45) q.flat('sash#bdbab0', u + 0.07, v - 0.06, y + 0.07, (head ? t : y + h) - 0.05, z + 0.012); u = v; });
  if (head) q.box(m, x - w / 2, x + w / 2, t - 0.045, t + 0.045, z, z + 0.06, true);
};

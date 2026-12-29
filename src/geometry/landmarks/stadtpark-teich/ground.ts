import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import { noise } from '../water/plan';

/** Forms of the ground at the pond, for the model and water/level.ts; nothing here draws. */

/** the shore runs from the water up to the lawn, which the app draws from here on */
export const EDGE = 1.0;
/** the island in rings from below the water up to its middle */
export function islandRows(r: Pt2[], y: number): { y: number; c: Pt2; rows: V3[][] } {
  const c: Pt2 = [r.reduce((s, q) => s + q[0] / r.length, 0), r.reduce((s, q) => s + q[1] / r.length, 0)];
  const ring = (k: number, h: number): V3[] => r.map(([x, z], i) => [c[0] + (x - c[0]) * k, h + 0.06 * noise(i, k), c[1] + (z - c[1]) * k]);
  return { y, c, rows: [ring(1.06, y - 0.4), ring(0.97, y + 0.14), ring(0.72, y + 0.42), ring(0.35, y + 0.58)] };
}

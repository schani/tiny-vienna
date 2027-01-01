import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import { moved, noise, turned } from '../water/plan';

/** Forms of the ground at the pond, for the model and water/level.ts; nothing here draws. */

/** the shore runs from the water up to the lawn, which the app draws from here on */
export const EDGE = 1.0;
/** The tight return of the brook needs a longer mitre to reach both
 * sides of the lawn cut. Keep the shorter mitres on the pond. */
export function dryBank(r: Pt2[]): Pt2[] {
  const d = (turned(r) > 0 ? -1 : 1) * (EDGE + 0.12);
  const brook = moved(r, d, 0.15);
  return moved(r, d).map((q, i) => r[i][1] < 58 ? brook[i] : q);
}

/** the island in rings from below the water up to its middle */
export function islandRows(r: Pt2[], y: number): { y: number; c: Pt2; rows: V3[][] } {
  const c: Pt2 = [r.reduce((s, q) => s + q[0] / r.length, 0), r.reduce((s, q) => s + q[1] / r.length, 0)];
  const ring = (k: number, h: number): V3[] => r.map(([x, z], i) => [c[0] + (x - c[0]) * k, h + 0.06 * noise(i, k), c[1] + (z - c[1]) * k]);
  return { y, c, rows: [ring(1.06, y - 0.4), ring(0.97, y + 0.14), ring(0.72, y + 0.42), ring(0.35, y + 0.58)] };
}

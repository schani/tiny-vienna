import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import { flat2, within, type Plan } from '../water/plan';

/** What of the survey of the Wien is drawn, and at which height: shared by the model and water/level.ts, so nothing here draws. */

/** the ring of stairs round the head of the river, where there is a vault below */
export const RING: Pt2[] = [[640, 362], [648, 366], [646, 376.4], [650, 385], [656, 388], [663, 388.5], [672, 378.5], [680, 383], [672, 392], [664, 397], [645, 395], [638, 382]];
/** what the portal draws itself: its walls, and floors the laser saw through the arch */
const HEAD: Pt2[] = [[648, 366], [644, 376.4], [641.5, 377.5], [641.5, 384.5], [648.5, 389], [653.5, 389.5], [653.5, 394.6], [666.5, 394.6], [666.5, 387.9], [672.2, 380.2], [670.5, 378.5], [651, 366.6]];
/** here the scan took creepers on the river wall for a railing */
export const HEDGE: Pt2[] = [[671, 381], [668, 376], [684, 356], [693, 358], [690, 367], [676, 383]];
/** strips of pavement a hand or two wide beside the high walls north of the park: the scan mixed the street with the river below */
const pavement = (z: number, y: number) => z < -130 && z > -592 && y > (z < -400 ? -9.4 : -8.6);
/** where the U4 comes out of its tunnels */
const MOUTHS: Pt2[][] = [[[1049, -436.4], [1058, -436.4], [1058, -460], [1049, -460]], [[1075, -380.2], [1084, -380.2], [1084, -397.8], [1075, -397.8]]];
/** pieces of the survey that something else replaces, or whose height is that of the bed below them */
export const unwanted = (x: number, z: number, kind: string, low = 0): boolean => {
  if (kind === 'face' || (kind === 'f' && low < -1)) if (MOUTHS.some((r) => within(x, z, r))) return true;
  if (kind === 'f') return within(x, z, RING) && low < (within(x, z, HEAD) ? -2.4 : -6);
  // one more lies so low over the arch that it would hang into the vault
  if (kind === 't') return within(x, z, RING) && (low < -3.5 || Math.hypot(x - 645.3, z - 383.6) < 0.5);
  return kind !== 'face' && kind !== 'l' && within(x, z, HEAD);
};
/** height of a floor's corner where the scan is wrong */
export const mend = (_: number, z: number, y: number): number => (pavement(z, y) && y < 0.2 ? 0.2 : y);

/** the stairs and landings at the point of the ring nearest to (x, z) */
export function levels(plan: Plan) {
  const all = plan.steps.map((s) => {
    const o = flat2(s.slice(1));
    return [o.reduce((a, q) => a + q[0] / o.length, 0), o.reduce((a, q) => a + q[1] / o.length, 0), s[0] / 100] as V3;
  }).filter(([x, z, y]) => x < 676 && z > 361 && y > -3.5);
  return (x: number, z: number): number => {
    let [w, y] = [0, 0];
    for (const [u, v, h] of all) {
      const k = 1 / (0.3 + (u - x) ** 2 + (v - z) ** 2) ** 3;
      w += k;
      y += k * h;
    }
    return y / w;
  };
}

/** the ring of stairs in plan, from its inner wall to a little beyond the pillars */
export const UNDER: Pt2[] = [[651, 366.8], [645.1, 376.6], [646.2, 380], [648, 382.6], [650.6, 385.2], [653.4, 387.2], [656, 388.4], [659, 389.2], [663.4, 389.1], [671.6, 379.6], [676.5, 383.5], [670, 391.5], [665.6, 395.4], [661, 398], [651.6, 398], [645.6, 391.5], [640, 386.6], [637.6, 379.4], [638.8, 372], [643.4, 366], [646.8, 363.6]];
/** the ground below them, in squares: corners counted against the clock from above */
export function ground(level: (x: number, z: number) => number, draw: (a: V3, b: V3, c: V3, d: V3) => void) {
  const W = 0.6;
  const q = (x: number, z: number): V3 => [x, Math.min(0.12, level(x, z) - 0.15), z];
  for (let x = 639; x < 677; x += W) for (let z = 363; z < 397; z += W)
    if (within(x + W / 2, z + W / 2, UNDER)) draw(q(x, z + W), q(x + W, z + W), q(x + W, z), q(x, z));
}
/** water of the fountain on the left bank: its outline and height */
export const BACK: Pt2[] = [[658.35, 353.7], [658.8, 351.8], [659.4, 350.2], [660.1, 348.7], [660.6, 347.7], [661.6, 346.4], [662.7, 345.1], [663.9, 344], [665.3, 343], [667.1, 341.9], [668.6, 341.3]];
export const SILL: [Pt2, Pt2] = [[659.2, 355.3], [669.9, 342.1]];
export const POOL = -3.72;

// The crusts of lime and the live streams take their bearings from the same wall.
export const spouts = [0.33, 0.52, 0.71];
const basinDistances = [0];
BACK.forEach((a, i) => { if (i) basinDistances.push(basinDistances[i - 1] + Math.hypot(a[0] - BACK[i - 1][0], a[1] - BACK[i - 1][1])); });
const basinLength = basinDistances[basinDistances.length - 1];
export function basinWall(fraction: number): [Pt2, Pt2] {
  const s = fraction * basinLength;
  const i = Math.max(1, basinDistances.findIndex((v) => v >= s));
  const k = (s - basinDistances[i - 1]) / (basinDistances[i] - basinDistances[i - 1]);
  const [a, b] = [BACK[i - 1], BACK[i]];
  const l = basinDistances[i] - basinDistances[i - 1];
  return [[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]];
}

/** foot of the walls, below the bed */
export const BED = -8.9;
/** inner edge of the stairs, from the right bank round the head to the left bank */
export const MOUTH: Pt2[] = [[663.2, 388.8], [661.6, 389.05], [659.9, 389.1], [658.1, 389], [655.7, 388.5], [653.6, 387.6], [651.4, 386.3], [648.9, 384.3], [647.6, 382.8], [646.6, 381.1], [645.2, 378.3], [644.7, 376.4]];

/** Invert of the vaulted reach. The mapped water polygon stops short
 * of the curved portal, leaving the channel open below the arch. */
export function vaultBed(up: (a: V3, b: V3, c: V3) => void) {
  const a = MOUTH[0], b = MOUTH[MOUTH.length - 1];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (b[1] - a[1]) / length, dz = (a[0] - b[0]) / length;
  const at = ([x, z]: Pt2, d: number): V3 => [x + d * dx, BED, z + d * dz];
  for (let i = 1; i < MOUTH.length; i++) {
    const u = MOUTH[i - 1], v = MOUTH[i];
    up(at(u, -1.6), at(v, -1.6), at(v, 16));
    up(at(u, -1.6), at(v, 16), at(u, 16));
  }
}

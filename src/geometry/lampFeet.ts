import type { StreetscapeData } from './streetscape';
import type { Pt2 } from '../types';

// Wires that meet at one mast sometimes have slightly different survey
// coordinates. Keep the same physical posts for drawing and collision.
export function spanMasts(lamps: StreetscapeData['lamps'], clear: (x: number, z: number) => boolean): Pt2[] {
  const posts: Pt2[] = [];
  for (const [kind, , , , ax, az, bx, bz] of lamps) {
    if (kind !== 'span') continue;
    for (const [x, z] of [
      [ax, az],
      [bx, bz],
    ]) {
      if (x === undefined || z === undefined || !clear(x, z)) continue;
      if (!posts.some(([u, v]) => Math.hypot(u - x, v - z) < 1.5)) posts.push([x, z]);
    }
  }
  return posts;
}

// Radii at the bases of the turned profiles in buildLamps.
export const lampFoot: Record<string, number> = {
  mast: 0.34,
  pole: 0.17,
  park: 0.21,
  ring: 0.28,
  cand: 0.62,
  candg: 0.62,
  ped: 0.27,
  ped1: 0.27,
  ped2: 0.27,
};

// Survey points in this strip belong to two levels. The Albertina model
// carries their lanterns, including those on the parapet above the stairs.
export function hanuschLamp(x: number, z: number): boolean {
  if (x < -230 || x > -156 || z < 98 || z > 182) return false;
  const dx = x + 216.07, dz = z - 98.4;
  const along = 0.62647 * dx + 0.77944 * dz, across = 0.62647 * dz - 0.77944 * dx;
  return along > 1 && along < 93 && across > 1.6 && across < 15.25;
}

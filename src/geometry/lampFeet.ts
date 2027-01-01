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

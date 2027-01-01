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
export function landmarkLamp(x: number, z: number): boolean {
  // Rathaus candelabra sit on the terrace, above the street mesh.
  if (x > -878 && x < -860 && z > -555 && z < -471) {
    const depth = 0.98136 * (x + 871) + 0.19219 * (z + 514);
    if (depth > 2.3 && depth < 2.7) return true;
  }
  // The Universität portico has stone lamp columns built into the stair.
  if (Math.hypot(x + 670.45, z + 761.55) < 0.3 || Math.hypot(x + 667.9, z + 774.27) < 0.3) return true;
  // The two Heldenplatz candelabra each have two survey points, one
  // on the landing and one by the cheek. The stair carries the fittings.
  if (x > -404 && x < -387 && z > 48 && z < 63) {
    const dx = x + 379.86, dz = z - 72.92;
    const side = Math.abs(0.7457 * dx - 0.6663 * dz), depth = 0.6663 * dx + 0.7457 * dz;
    if (side > 7 && side < 11 && depth > -24 && depth < -21) return true;
  }
  if (x < -230 || x > -156 || z < 98 || z > 182) return false;
  const dx = x + 216.07, dz = z - 98.4;
  const along = 0.62647 * dx + 0.77944 * dz, across = 0.62647 * dz - 0.77944 * dx;
  return along > 1 && along < 93 && across > 1.6 && across < 15.25;
}

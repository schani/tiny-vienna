import type { Pt2 } from '../types';
import type { Bed } from './flowerbeds';

// Stadt Wien, orthophoto and Mehrzweckkarte. Across the terrace and
// down the lawn, from the midpoint of the two freestanding bowls.
export const gardenPoint = (u: number, v: number): Pt2 => [-597.1 + Math.cos(Math.PI / 6) * u + v / 2, -355.71 - u / 2 + Math.cos(Math.PI / 6) * v];

// Survey inserts under the two bowls. Their independent kerb outlines
// belong below the surface along with the old paving.
export const bowlInsert = (x: number, z: number, radius: number) =>
  Math.hypot(x + 593.18, z + 357.87) < radius || Math.hypot(x + 600.55, z + 353.275) < radius;

// The two rows mapped as ordinary park trees are clipped columns.
export function isYew({ x, z }: { x: number; z: number }) {
  if (Math.abs(x + 583) > 24 || Math.abs(z + 331) > 20) return false;
  const u = (x + 597.1) * Math.cos(Math.PI / 6) - (z + 355.71) / 2;
  const v = (x + 597.1) / 2 + (z + 355.71) * Math.cos(Math.PI / 6);
  return v > 16 && v < 46 && Math.abs(Math.abs(u - 1.4 - 0.02 * (v - 17)) - 9) < 0.55;
}

// The lawn fans out slightly towards the south.
export const sideAt = (side: number, v: number) => side < 0 ? -4.35 - (v - 16) * 0.007 : 5.55 + (v - 16) * 0.056;

export function gardenBeds(): Bed[] {
  const bed = (...corners: Pt2[]): Bed => ({ outer: corners.map(([u, v]) => gardenPoint(u, v)), holes: [], y: 0.35, formal: true, shrubs: false });
  const beds = [bed([-3.25, 14.65], [4.67, 14.65], [4.98, 15.35], [-3.58, 15.35]),
    bed([-2, 41], [4.3, 41], [4.3, 41.64], [-2, 41.64])];
  for (const side of [-1, 1]) {
    const at = (v: number, d: number): Pt2 => [sideAt(side, v) - side * d, v];
    for (let i = 0; i < 7; i++) {
      const v = 16.6 + i * 3.5;
      beds.push(bed(at(v, 0.09), at(v, 0.64), at(v + 2.62, 0.64), at(v + 2.62, 0.09)));
    }
  }
  return beds;
}

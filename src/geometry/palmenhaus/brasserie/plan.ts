import { cafeCentre as centre, cafeFloor as floor } from '../lamps';
import type { Place } from '../types';

/** Ohmann's middle hall. Dimensions from terrace.ts and the measured envelope in
 * heroes/palmenhaus.ts. Within this file x=0 is the door, z increases gardenwards.
 * Furniture is estimated from https://www.palmenhaus.at/impressionen/ (F21 a01,
 * a02, a19, Lounge, Mezzanin and S17 Interior Abend). See also the 1998 review
 * https://www.nextroom.at/building.php?_inc=press&id=2000&sid=4905 . */
export { centre, floor };
export const loft = 2.89;
export const stair = { left: 10.54, right: 11.77, start: -4.49, end: 0.1, count: 17 };
export const level = (x: number, z: number) => (x >= stair.left && z >= stair.end ? loft : 0);
export const trees = [
  [-5.65, 3.96],
  [5.65, 3.96],
  [-9.35, -0.65],
  [9.35, -0.65],
  [-13.72, -3.6],
  [13.72, -3.6],
  [-2.7, -0.65],
  [2.7, -0.65],
];
export type Spot = Place;
export const stoolZ = -5.24,
  footrest = { height: 0.37, forward: 0.45 };
export const seats: Spot[] = [],
  posts: Spot[] = [];
export const tables: { x: number; z: number; w: number; d: number; round: boolean }[] = [];
export const benches: { x: number; z: number; w: number; side: number; lounge: boolean }[] = [];
const bounds: number[][] = [];
function block(x: number, z: number, w: number, d: number) {
  bounds.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]);
}
function seat(x: number, z: number, side: number, kind = 'chair') {
  const yaw = kind === 'chair' ? 0.119 * Math.sin(z * 7 + (x + centre) * 44) : 0;
  if (kind === 'chair') z -= side * (z < -4 || Math.abs(x) > 10 ? 0.028 : 0.042) * Math.sin(x * 25 + z * 38);
  seats.push({
    x: x + centre,
    y: floor + level(x, z) + (kind === 'stool' ? 0.76 : 0.46),
    z,
    az: (side === 1 ? 0 : Math.PI) + yaw,
    kind,
    footrest: kind === 'stool' ? footrest : undefined,
  });
  if (kind !== 'bench') block(x, z, Math.abs(x) > 10 && z > 0 ? 0.57 : 0.5, 0.56);
}
function row(x: number, z: number, w: number, side: number, count: number, lounge = false) {
  benches.push({ x, z, w, side, lounge });
  block(x, z, w, 0.62);
  for (let i = 0; i < count; i++) {
    const u = x + ((i - (count - 1) / 2) * w) / count;
    const wide = lounge ? 0.74 : i % 3 === 1 ? 0.72 : 0.67;
    tables.push({ x: u, z: z + side * 0.71, w: wide, d: 0.67, round: false });
    block(u, z + side * 0.71, wide, 0.67);
    seat(u, z + 0.04 * side, side, 'bench');
    seat(u, z + 1.36 * side, -side);
  }
}
// Terrace coordinates of the bamboo stools in plants/reeds.ts. Keep
// their narrow troughs within the clearance behind the banquettes.
export const troughs = [
  [-29.45, 4.48],
  [-26.58, 4.15],
  [-23.35, 4.69],
  [-20.41, 4.69],
  [-13.76, 4.69],
  [-9.76, 4.69],
  [-7.26, 4.15],
  [-32.24, -0.63],
  [-29, -1.46],
];
for (const [x, z] of troughs) block(x - centre, z, 0.35, 0.3);
block(-27.14 - centre, 3.4, 0.662, 0.662);
block(-30.27 - centre, -1.68, 0.625, 0.625);
for (const [x, z] of trees) block(x, z, 1.17, 1.17);
for (const s of [-1, 1]) {
  row(s * 3.35, 4.13, 3.18, -1, 4);
  row(s * 7.66, 4.13, 2.61, -1, 3);
  for (const face of [-1, 1]) row(s * 6, -0.65 + 0.37 * face, 5.25, face, 6);
  if (s < 0) {
    row(s * 12.48, 3.76, 3.91, -1, 5, true);
    row(s * 12.48, -0.99, 3.91, 1, 5, true);
  } else
    for (const z of [1.25, 3.88])
      for (const x of [12.39, 13.14, 14.94]) {
        tables.push({ x, z, w: 0.704, d: 0.67, round: false });
        block(x, z, 0.704, 0.67);
        seat(x, z - 0.65, 1);
        seat(x, z + 0.65, -1);
      }
  for (let i = 0; i < 4; i++) {
    const x = s < 0 ? -10.65 - 1.26 * i : 12.04 + 1.013 * i,
      z = s < 0 ? -5.75 : -6.36;
    tables.push({ x, z, w: 0.79, d: 0.79, round: true });
    block(x, z, 0.79, 0.79);
    seat(x, z + 0.76, -1);
    seat(x, z - 0.76, 1);
  }
}
// Smaller groups beyond the lounge, clear of the main service aisle.
for (const x of [-10.59, -11.95, -13.31, -14.67]) {
  const z = -8.07;
  tables.push({ x, z, w: 0.69, d: 0.67, round: false });
  block(x, z, 0.69, 0.67);
  seat(x, z - 0.65, 1);
  seat(x, z + 0.65, -1);
}
// Guardrails separate the elevated floor and stair from the lower route.
block(stair.left, 0.3, 0.065, 9.5);
block(stair.right, -2.19, 0.065, 4.62);
block(13.77, stair.end, 4.03, 0.065);
for (const x of [-9.4, -5.65, -1.88, 1.88, 5.65, 9.4]) block(x, 4.795, 0.84, 0.31);
export const returnBench = { x: -14.753, z: 1.385, w: 5.36, side: 1, lounge: true };
block(returnBench.x, returnBench.z, 0.62, returnBench.w);
block(-15.422, 2.018, 0.694, 3.39);
block(0, -6.22, 16.9, 0.86);
block(0, -8.93, 18.3, 1.58);
block(12.19, -8.48, 6.85, 1.87);
for (let i = 0; i < 18; i++) seat(-6.97 + i * 0.82, stoolZ, -1, 'stool');
for (const x of [-6.2, -2.6, 1.4, 5.9]) posts.push({ x: centre + x, y: floor, z: -7.36, az: 0, kind: 'bartender' });
for (const x of [-9.6, 0, 9.6]) posts.push({ x: centre + x, y: floor, z: -3.62, az: Math.PI, kind: 'waiter' });
/** The service aisle behind the bar is not a public shortcut. The shell tests
 * its own walls and the moving entrance leaves. */
export function free(x: number, z: number): number | false {
  x -= centre;
  if (Math.abs(x) > 15.55 || z < -9.05 || (z < -6.1 && Math.abs(x) < 8.75)) return false;
  for (const [a, b, c, d] of bounds) if (x > a - 0.24 && x < b + 0.24 && z > c - 0.24 && z < d + 0.24) return false;
  if (x > stair.left && x < stair.right && z > stair.start && z < stair.end)
    return floor + (loft * (z - stair.start)) / (stair.end - stair.start);
  return floor + level(x, z);
}

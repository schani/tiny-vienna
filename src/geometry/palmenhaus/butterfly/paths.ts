import * as THREE from 'three';
import layout from './layout.json';

export type Point = [number, number];
export const loop = layout.loop as Point[],
  entry = layout.entry as Point[];
// Tour 5l has two 54 cm paving courses and a narrow gravel shoulder.
// Leave a further 5 cm inside the edging where the beds are raised.
export const halfWidth = 0.75;
export const pool = layout.waterPolygon as Point[];
export const back = -8.57;
export const rise = 3,
  deck = 0.9 + rise,
  steps = 18,
  run = 5.22;
export const landings: Point[] = [
  [-55, -1],
  [-50, 1],
];
export const bridge: Point[] = [
  [-55, back],
  [-55, -3.85],
  [-50, -3.85],
  [-50, back],
];
export const centre = new THREE.CatmullRomCurve3(
  loop.slice(0, -1).map(([x, z]) => new THREE.Vector3(x, 0, z)),
  true,
);
export const way = centre.getPoints(180).map((p) => [p.x, p.z] as Point);

export function near(x: number, z: number, path: Point[], width: number) {
  for (let i = 1; i < path.length; i++) {
    const [a, b] = path[i - 1],
      dx = path[i][0] - a,
      dz = path[i][1] - b;
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
    if ((x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 < width * width) return true;
  }
  return false;
}

/** The footpath passes UNDER both ends of the raised crossing. Only
 * enter its deck from a stair or from the upper level of the tree. */
export function free(x: number, z: number, y = 0.9): number | false {
  if (x < -69.15) {
    if (x < -77.2 || z < -6 || z > 1.55) return false;
    if (z > 0.96 && Math.abs(x + 73.3) > 0.87) return false;
    if (x < -75.65 || z < -4.95 || (x < -73.16 && z < -2.96)) return false;
    if (x < -71.9) return 0.14;
    if (Math.abs(z + 2.1) > 1.14) return false;
    return 0.14 + 0.76 * THREE.MathUtils.clamp((x + 71.9) / 1.6, 0, 1);
  }
  if (z < back + 0.76 && z > back - 0.76) {
    for (const [a, s] of landings) {
      const d = (x - a) * s;
      if (d > -0.76 && d < run + 0.78) {
        const h = deck - rise * THREE.MathUtils.clamp((d - 0.76) / run, 0, 1);
        return !Number.isFinite(y) || Math.abs(h - y) < 1 ? h : false;
      }
    }
  }
  if (y > 2.9 && near(x, z, bridge, 0.725)) return deck;
  if (Number.isFinite(y) && y > 2.5) return false;
  if (x < -67 && Math.abs(z + 2.1) < 1.1) return 0.9;
  if (z > 1.2 && ((x > -53.04 && x < -48.92) || Math.abs(x + 40.8) < 1.03 || Math.abs(x + 61) < 1.03)) return false;
  if (Math.hypot(x + 47.46, z + 1.12) < 0.31) return false;
  if (near(x, z, way, halfWidth - 0.05) || near(x, z, entry, halfWidth - 0.05)) return 0.9;
  for (const [a, s] of landings) if (Math.abs(x - a - s * (run + 1)) < 0.97 && z > back - 0.76 && z < -6) return 0.9;
  return false;
}

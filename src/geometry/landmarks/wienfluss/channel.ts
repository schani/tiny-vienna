import type { Pt2 } from '../../../types';
import { noise } from '../water/plan';

/** The low-flow channel has one bank on either side of each east-west
 * section. Keep both distances through interpolation. The minimum taken
 * at the vertices alone vanishes on triangles spanning the entire bed. */
export function margins(ring: Pt2[]) {
  const edges = ring.map(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return { x, z, dx: u - x, dz: v - z, scale: Math.abs(v - z) / (Math.hypot(u - x, v - z) || 1) };
  });
  return (x: number, z: number): Pt2 => {
    let west = Infinity, east = -Infinity, a = 1, b = 1;
    for (const e of edges) {
      if (!e.dz) continue;
      const t = (z - e.z) / e.dz;
      if (t < 0 || t > 1) continue;
      const at = e.x + e.dx * t;
      if (at < west) { west = at; a = e.scale; }
      if (at > east) { east = at; b = e.scale; }
    }
    return west <= east ? [(x - west) * a, (east - x) * b] : [-12, -12];
  };
}

/** Two rock groups downstream of the Stadtparksteg. Geometry and current
 * must agree on the footprint of each boulder. */
export const boulders = [
  // Trace of the gravel islands on the Stadt Wien district orthophoto
  // at 5.03 pixels/m. The smaller rubble below follows their long axes.
  [821.9, 139.6, 0.26], [824.8, 136.5, 0.41], [825.2, 135.8, 0.29],
  [826.9, 128.1, 0.56], [827.5, 127.5, 0.31], [828.1, 125.4, 0.32],
  [832.7, 122.6, 0.42], [833.8, 121.7, 0.24], [837.5, 114.2, 0.51],
  [840.9, 108.4, 0.34], [809.9, 163.3, 0.26],
].map(([x, z, r], seed) => ({ x, z, r, seed }));

/** Loose stones collect on the downstream side of the larger ones. */
export const rubble = boulders.flatMap(({ x, z, r, seed }) =>
  Array.from({ length: 11 + seed % 7 }, (_, i) => {
    const k = 31 + seed * 17 + i, d = r + noise(k, 4) ** 2 * 2.6;
    return { x: x + d * (noise(k, 2) * 1.6 - 0.44), z: z - d, r: 0.063 + noise(k, 5) ** 2 * 0.134, seed: k };
  }));

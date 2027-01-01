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
export const boulders = Array.from({ length: 39 }, (_, i) => {
  const t = noise(i, 41), k = i - 34;
  return k < 0 ? {
    x: 825 + 15 * t + 3.4 * (noise(i, 43) - 0.5), z: 142 - 37 * t + 3.4 * (noise(i, 44) - 0.5),
    r: 0.35 + 0.55 * noise(i, 45), seed: i,
  } : { x: 807 + 2.4 * noise(k, 46), z: 162 + 2.6 * noise(k, 47), r: 0.35 + 0.4 * noise(k, 48), seed: k + 50 };
});

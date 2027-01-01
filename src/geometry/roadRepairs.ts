import type { Pt2 } from '../types';

/** Distances from a road centre or an iron cover to the actual kerbs on
 * either side. A tile edge or a change of surface is not a kerb. */
export function crossing(
  kerbs: number[][],
  at: (x: number, z: number) => { asphalt?: boolean; y: number } | null,
  x: number, z: number, dx: number, dz: number
) {
  const centre = at(x, z);
  if (!centre?.asphalt) return null;
  let left = 12, right = 12;
  for (const [ax, az, bx, bz, lo] of kerbs) {
    if (Math.abs(lo - centre.y) > 0.015) continue;
    const u = bx - ax, v = bz - az, det = dx * v - dz * u;
    if (Math.abs(det) < 1e-5) continue;
    const t = ((ax - x) * dz - (az - z) * dx) / det;
    if (t < 0 || t > 1) continue;
    const d = ((ax - x) * v - (az - z) * u) / det;
    if (d < 0) left = Math.min(left, -d);
    else right = Math.min(right, d);
  }
  if (Math.min(left, right) < 0.55 || Math.max(left, right) >= 12 || left + right < 2) return null;
  const point = (t: number): Pt2 => [x + t * dx, z + t * dz];
  // Reject crossings over an island, tram tracks, stone or a tile boundary.
  const steps = Math.ceil((left + right) / 0.4);
  for (let j = 1; j < steps; j++) {
    const p = at(...point(-left + (left + right) * j / steps));
    if (!p?.asphalt || p.y !== centre.y) return null;
  }
  return { point, left, right, y: centre.y };
}

/** Exact separating-axis test against the entire strip, including its
 * two ends. A thin track or a small cobbled island can fit between probes. */
export function stripIntersects(a: Pt2, b: Pt2, half: number, c: Pt2, d: Pt2): boolean {
  const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
  const x = dx / length, z = dz / length;
  const u = (c[0] - a[0]) * x + (c[1] - a[1]) * z;
  const v = (d[0] - a[0]) * x + (d[1] - a[1]) * z;
  if (Math.max(u, v) < 0 || Math.min(u, v) > length) return false;
  const p = (c[1] - a[1]) * x - (c[0] - a[0]) * z;
  const q = (d[1] - a[1]) * x - (d[0] - a[0]) * z;
  if (Math.max(p, q) < -half || Math.min(p, q) > half) return false;
  const normal = (u - v) * p + (q - p) * u;
  const reach = (q - p) * length, side = Math.abs(u - v) * half;
  return normal >= Math.min(0, reach) - side && normal <= Math.max(0, reach) + side;
}

export function insideRoad(a: Pt2, b: Pt2, half: number, outer: Pt2[], holes: Pt2[][], rails: [Pt2, Pt2][]): boolean {
  // The caller locates the asphalt polygon at the strip's centre.
  // Reject contact with any edge, including a hole wholly inside the strip.
  for (const ring of [outer, ...holes]) {
    for (let i = 0; i < ring.length; i++) {
      if (stripIntersects(a, b, half, ring[i], ring[(i + 1) % ring.length])) return false;
    }
  }
  // Half a rail plus the groove and a few millimetres for worn edges.
  const dx = b[0] - a[0], dz = b[1] - a[1], pad = 0.11 / Math.hypot(dx, dz);
  const start: Pt2 = [a[0] - dx * pad, a[1] - dz * pad], end: Pt2 = [b[0] + dx * pad, b[1] + dz * pad];
  return !rails.some(([c, d]) => stripIntersects(start, end, half + 0.11, c, d));
}

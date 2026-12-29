import ring from './outline.json';
import type { Pt2 } from './types';

/** Edge of the map: the border of the 1st district, a little outside it; shared with scripts/outline.py. */
export const OUTLINE = ring as Pt2[];
const xs = OUTLINE.map((p) => p[0]);
const zs = OUTLINE.map((p) => p[1]);
export const OUTLINE_BOX = { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) };

const sides = OUTLINE.map((a, i) => [a, OUTLINE[(i + 1) % OUTLINE.length]]);

/** the edge's point nearest to the last (x, z) */
const near: Pt2 = [0, 0];
/** metres from (x, z) to the map edge, negative outside */
export function edgeDepth(x: number, z: number): number {
  let d = Infinity;
  let within = false;
  for (let i = 0; i < sides.length; i++) {
    const a = sides[i][0];
    const b = sides[i][1];
    const u = b[0] - a[0], v = b[1] - a[1];
    const t = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v)));
    const px = a[0] + u * t, pz = a[1] + v * t;
    const l = (px - x) * (px - x) + (pz - z) * (pz - z);
    if (l < d) {
      d = l;
      near[0] = px;
      near[1] = pz;
    }
    if (a[1] > z !== b[1] > z && x < a[0] + (u * (z - a[1])) / v) within = !within;
  }
  return within ? Math.sqrt(d) : -Math.sqrt(d);
}

/** (x, z), or the nearest point on the map if it lies outside */
export function ontoMap(x: number, z: number): Pt2 {
  return edgeDepth(x, z) < 0 ? [near[0], near[1]] : [x, z];
}

/** the outline moved outwards by d metres */
export function outlineAt(d: number): Pt2[] {
  const area = sides.reduce((s, [a, b]) => s + a[0] * b[1] - b[0] * a[1], 0);
  const normal = ([a, b]: Pt2[]): Pt2 => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.sign(area);
    return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
  };
  return OUTLINE.map((p, i) => {
    const [m, n] = [normal(sides[(i + sides.length - 1) % sides.length]), normal(sides[i])];
    const k = d / Math.max(0.3, 1 + m[0] * n[0] + m[1] * n[1]);
    return [p[0] + (m[0] + n[0]) * k, p[1] + (m[1] + n[1]) * k];
  });
}

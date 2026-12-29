import ring from './outline.json';
import type { Pt2 } from './types';

/** Edge of the map: the border of the 1st district, a little outside it; any polygon that does not cross itself will do. Shared with scripts/outline.py. */
export const OUTLINE = ring as Pt2[];
const xs = OUTLINE.map((p) => p[0]);
const zs = OUTLINE.map((p) => p[1]);
export const OUTLINE_BOX = { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) };
/** a disc that holds the whole map */
export const MIDDLE = { x: (OUTLINE_BOX.x0 + OUTLINE_BOX.x1) / 2, z: (OUTLINE_BOX.z0 + OUTLINE_BOX.z1) / 2, r: 0 };
MIDDLE.r = Math.max(...OUTLINE.map(([x, z]) => Math.hypot(x - MIDDLE.x, z - MIDDLE.z)));
/** how much larger the map is than the one that the numbers of people and cars were made for */
export const GROWTH = Math.max(1, Math.abs(OUTLINE.reduce((s, [ax, az], i) => s + ax * OUTLINE[(i + 1) % OUTLINE.length][1] - OUTLINE[(i + 1) % OUTLINE.length][0] * az, 0)) / 2 / 1.366e6);

const sides = OUTLINE.map((a, i) => [a, OUTLINE[(i + 1) % OUTLINE.length]]);

/** the edge's point nearest to the last (x, z) that was measured exactly */
const near: Pt2 = [0, 0];
function measure(x: number, z: number): number {
  let d = Infinity;
  let within = false;
  for (const [[ax, az], [bx, bz]] of sides) {
    const dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    const px = ax + dx * t, pz = az + dz * t;
    const l = (px - x) * (px - x) + (pz - z) * (pz - z);
    if (l < d) {
      d = l;
      near[0] = px;
      near[1] = pz;
    }
    if (az > z !== bz > z && x < ax + (dx * (z - az)) / dz) within = !within;
  }
  return within ? Math.sqrt(d) : -Math.sqrt(d);
}

/** The depths on a coarse raster: the streets ask for them hundreds of thousands of times, and only near the edge does it matter to the metre. */
const CELL = 8, EXACT = 18;
const [gx, gz] = [OUTLINE_BOX.x0 - 48, OUTLINE_BOX.z0 - 48];
const [gw, gh] = [Math.ceil((OUTLINE_BOX.x1 + 48 - gx) / CELL) + 1, Math.ceil((OUTLINE_BOX.z1 + 48 - gz) / CELL) + 1];
let depths: Float32Array | null = null;

/** metres from (x, z) to the map edge, negative outside */
export function edgeDepth(x: number, z: number): number {
  const u = (x - gx) / CELL, v = (z - gz) / CELL;
  if (!(u >= 0 && v >= 0 && u < gw - 1 && v < gh - 1)) return measure(x, z);
  depths ??= Float32Array.from({ length: gw * gh }, (_, k) => measure(gx + (k % gw) * CELL, gz + Math.floor(k / gw) * CELL));
  const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * gw + i;
  const d = (depths[k] * (1 - a) + depths[k + 1] * a) * (1 - b) + (depths[k + gw] * (1 - a) + depths[k + gw + 1] * a) * b;
  return Math.abs(d) < EXACT ? measure(x, z) : d;
}

/** (x, z), or the nearest point on the map if it lies outside */
export function ontoMap(x: number, z: number): Pt2 {
  return edgeDepth(x, z) < 0 ? (measure(x, z), [near[0], near[1]]) : [x, z];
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
    // both sides keep their distance; a sharp corner is not drawn out into a needle
    const k = d / Math.max(0.35, 1 + m[0] * n[0] + m[1] * n[1]);
    return [p[0] + (m[0] + n[0]) * k, p[1] + (m[1] + n[1]) * k];
  });
}

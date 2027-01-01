import type { Pt2 } from '../types';

/** Outlines on the plan. */

export function signedAreaXZ(ring: Pt2[]): number {
  let a = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x1, z1] = ring[i];
    const [x2, z2] = ring[(i + 1) % ring.length];
    a += x1 * z2 - x2 * z1;
  }
  return a * 0.5;
}

export function ensureWinding(ring: Pt2[], clockwise: boolean): Pt2[] {
  const area = signedAreaXZ(ring);
  const isCW = area > 0;
  return isCW === clockwise ? ring : [...ring].reverse();
}

/** A ring moved outwards by `d`, except where `taken` says that something else stands there. */
export function spread(ring: Pt2[], d: number, taken: (x: number, z: number) => boolean): Pt2[] {
  const side = signedAreaXZ(ring) > 0 ? -1 : 1;
  const lines = ring.map(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    const len = Math.hypot(bx - ax, bz - az) || 1;
    const n: Pt2 = [(-side * (bz - az)) / len, (side * (bx - ax)) / len];
    return { n, d: taken((ax + bx) / 2 + n[0] * 0.5, (az + bz) / 2 + n[1] * 0.5) ? 0 : d };
  });
  return ring.map(([x, z], i): Pt2 => {
    const [e, f] = [lines[(i + ring.length - 1) % ring.length], lines[i]];
    const det = e.n[0] * f.n[1] - e.n[1] * f.n[0];
    if (Math.abs(det) < 0.25) return [x + (e.n[0] * e.d + f.n[0] * f.d) / 2, z + (e.n[1] * e.d + f.n[1] * f.d) / 2];
    const [u, v] = [(e.d * f.n[1] - f.d * e.n[1]) / det, (f.d * e.n[0] - e.d * f.n[0]) / det];
    const k = Math.min(1, (2 * d) / (Math.hypot(u, v) || 1));
    return [x + u * k, z + v * k];
  });
}

export function pointInRing(x: number, z: number, ring: Pt2[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i];
    const [xj, zj] = ring[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi || 1e-12) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

/** points moved outward by d with mitred corners; outward is to the left of the walk on the map */
export function offset(pts: Pt2[], d: number, closed: boolean, least = 0.3): Pt2[] {
  const n = pts.length;
  const normal = (i: number): Pt2 => {
    const [a, b] = [pts[(i + n) % n], pts[(i + 1 + n) % n]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  return pts.map(([x, z], i) => {
    const e = closed || i > 0 ? normal(i - 1) : normal(i);
    const f = closed || i < n - 1 ? normal(i) : normal(i - 1);
    const k = Math.max(least, (1 + e[0] * f[0] + e[1] * f[1]) / 2) * 2;
    return [x + ((e[0] + f[0]) * d) / k, z + ((e[1] + f[1]) * d) / k];
  });
}

import { sides, type Part, type Mat, type V3 } from '../heroes/iconicKit';
import type { Pt2 } from '../../types';

export interface Arch {
  x: number;
  spring: number;
  radius: number;
  /** Segments on the raised surround. Without one use the opening cut by Part.wall. */
  segments?: number;
  /** Optional non-circular intrados in local coordinates, from right to left. */
  outline?: Pt2[];
}

/** Cut each bed back to its two skew joints. Offsets are measured at the
 * bed, not along a ray. Multiple offsets on the last bed divide the crown.
 * Trace back to the actual chords: an ideal circle leaves daylight between
 * the end of a joint and a polygonal archivolt. */
export function archCourses(
  p: Part,
  m: Mat,
  left: number,
  right: number,
  z: number,
  arches: Arch[],
  beds: [number, ...number[]][],
) {
  const half = 0.009;
  const crownBed = Math.max(...beds.filter((row) => row.length > 1).map(([y]) => y));
  function score(a: number, b: number, c: number, d: number) {
    const length = Math.hypot(c - a, d - b);
    if (length < 0.001) return;
    const u = ((d - b) * half) / length,
      v = ((a - c) * half) / length;
    const at = (x: number, y: number, s: number): V3 => [x + s * u, y + s * v, z + 0.005];
    p.quad(m, at(a, b, 1), at(c, d, 1), at(c, d, -1), at(a, b, -1));
  }
  const spans = arches.map(({ x, spring, radius, segments, outline }) => {
    const n = segments ? Math.max(segments, Math.ceil(sides(radius) / 2)) : Math.max(8, sides(radius) >> 1);
    const arc =
      outline ??
      Array.from({ length: n + 1 }, (_, i): Pt2 => [
        radius * Math.cos((i * Math.PI) / n),
        radius * Math.sin((i * Math.PI) / n),
      ]);
    return { x, spring, radius, arc };
  });
  p.detail(0.025, () => {
    for (const [y, ...offsets] of beds) {
      let start = left;
      for (const { x, spring, radius, arc } of spans) {
        const dy = y - spring;
        if (dy <= 0) {
          if (x - radius > start) score(start, y, x - radius, y);
          start = x + radius;
          continue;
        }
        // A continuous bed over the crown also receives all remaining rays.
        if (y < crownBed) {
          score(start, y, x - offsets[0], y);
          start = x + offsets[0];
        }
        for (const offset of offsets)
          for (const sign of [-1, 1]) {
            const dx = sign * offset;
            const cross = ([u, v]: Pt2) => u * dy - v * dx;
            const k = arc.findIndex((pt) => cross(pt) <= 0);
            const a = arc[k - 1],
              b = arc[k],
              t = cross(a) / (cross(a) - cross(b));
            score(x + a[0] + t * (b[0] - a[0]), spring + a[1] + t * (b[1] - a[1]), x + dx, y);
          }
      }
      score(start, y, right, y);
    }
  });
}

import type { Welded } from './weld';

/**
 * A house on foot: half of its walls look away, and most of a street lies outside the picture. Its shapes are a few long rows of triangles, though, and
 * the graphics card works through all of a row before it finds out. So each short run of triangles has its measures: a box around it, and the cone of the
 * directions it faces. Before a row is drawn those runs go of which nothing can show. What is left out is never seen: the picture stays the same.
 */

/** triangles in a run */
export const RUN = 128;
/** numbers of a run: the corners of its box, the middle of its cone, and the sine of how far it opens; 2 if it faces everywhere */
export const WIDE = 10;

/** `first`: number of the first run in `all`; `many`: how many follow; `from` and `count`: their corners in the index */
export interface Runs { all: Float32Array; first: number; many: number; from: number; count: number; picked?: Picked }
/** corners and first byte of each draw; `corners` of all of them */
export interface Picked { look: number; faced: boolean; counts: Int32Array; offsets: Int32Array; n: number; corners: number }

export const runsIn = (count: number): number => Math.ceil(count / (3 * RUN));

/** measures of all runs, chunk after chunk; runs in workers */
export function runsOf({ arrays: [p], index, chunks }: Welded): Float32Array {
  const out = new Float32Array(chunks.reduce((s, c) => s + runsIn(c.count), 0) * WIDE), sides = new Float64Array(RUN * 3);
  let o = 0;
  for (const { corner, from, count } of chunks) for (let at = from; at < from + count; at += RUN * 3, o += WIDE) {
    const end = Math.min(from + count, at + RUN * 3);
    let [x0, y0, z0, x1, y1, z1] = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], sx = 0, sy = 0, sz = 0, n = 0;
    for (let i = at; i < end; i += 3) {
      const a = (corner + index[i]) * 3, b = (corner + index[i + 1]) * 3, c = (corner + index[i + 2]) * 3;
      const ax = p[a], ay = p[a + 1], az = p[a + 2], bx = p[b], by = p[b + 1], bz = p[b + 2], cx = p[c], cy = p[c + 1], cz = p[c + 2];
      x0 = Math.min(x0, ax, bx, cx); x1 = Math.max(x1, ax, bx, cx);
      y0 = Math.min(y0, ay, by, cy); y1 = Math.max(y1, ay, by, cy);
      z0 = Math.min(z0, az, bz, cz); z1 = Math.max(z1, az, bz, cz);
      const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz);
      // so thin that its direction is only noise: it shows as little
      if (l < 1e-9) continue;
      sx += sides[n++] = nx / l;
      sy += sides[n++] = ny / l;
      sz += sides[n++] = nz / l;
    }
    const l = Math.hypot(sx, sy, sz);
    let least = l > 1e-6 ? 1 : -1;
    for (let i = 0; i < n && least > 0; i += 3) least = Math.min(least, (sides[i] * sx + sides[i + 1] * sy + sides[i + 2] * sz) / l);
    out.set([x0, y0, z0, x1, y1, z1, sx / (l || 1), sy / (l || 1), sz / (l || 1), least > 0.05 ? Math.sqrt(1 - Math.min(1, least * least)) + 0.004 : 2], o);
  }
  return out;
}

import { openings } from './throughWays';
import type { Pt2 } from '../types';
import { HOFBURG_HOLES, type Hole } from './heroes/hofburgWays';

/** Walls of the ordinary houses that a way leads through: record -> holes, whose insides the landmarks build. */
const HOLES: Record<string, Hole[]> = { ...HOFBURG_HOLES };
for (const [id, ways] of openings) HOLES[id] = [...(HOLES[id] ?? []), ...ways];

/** x, y, z, u, v */
type Corner = [number, number, number, number, number];
type Tri = [Corner, Corner, Corner];

export const holesOf = (id: string): Hole[] | null => HOLES[id] ?? null;

/** Is something at this place, `r` in size, in the hole or on its edge? */
export function inHole({ a, b, hw, top }: Hole, x: number, z: number, y: number, r: number): boolean {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
  const along = (x - a[0]) * dx + (z - a[1]) * dz, across = (z - a[1]) * dx - (x - a[0]) * dz;
  return y < top + r && along > 0 && along < l && Math.abs(across) < hw + r;
}

/** Stretches of the front from p to q that ways go through, in metres from p. */
export function stretches(p: Pt2, q: Pt2, holes: Hole[]): Array<[number, number]> {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(L / 0.1);
  return holes.flatMap((h) => {
    const at = Array.from({ length: n + 1 }, (_, i) => (i * L) / n).filter((s) => inHole(h, p[0] + ((q[0] - p[0]) * s) / L, p[1] + ((q[1] - p[1]) * s) / L, 0, 0.5));
    return at.length ? [[at[0], at[at.length - 1]] as [number, number]] : [];
  });
}

/** The triangle without what lies in a hole, or null if none reaches into it. */
export function pierce(tri: Tri, holes: Hole[]): Tri[] | null {
  let list = [tri], cut = false;
  for (const { a, b, hw, top, arch } of holes) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
    const along = (p: Corner) => (p[0] - a[0]) * dx + (p[2] - a[1]) * dz, across = (p: Corner) => (p[2] - a[1]) * dx - (p[0] - a[0]) * dz;
    /** how far out of the hole on each side */
    const sides: Array<(p: Corner) => number> = [(p) => p[1] - top, (p) => -along(p), (p) => along(p) - l, (p) => -hw - across(p), (p) => across(p) - hw];
    // An arch is convex. Clip to the half-plane below each chord,
    // preserving the original wall material and UVs above the vault.
    if (arch) for (let i = 1; i < arch.length; i++) {
      const [u, y] = arch[i - 1], [v, h] = arch[i];
      const slope = (h - y) / (v - u);
      if (slope) sides.push((p) => p[1] - y - slope * (across(p) - u));
    }
    list = list.flatMap((t) => {
      if (sides.some((f) => t.every((p) => f(p) > -1e-4))) return [t];
      let rest: Corner[] = t;
      const kept: Tri[] = [];
      for (const f of sides) {
        const out: Corner[] = [], inside: Corner[] = [];
        rest.forEach((p, i) => {
          const q = rest[(i + 1) % rest.length], [fp, fq] = [f(p), f(q)];
          (fp > 0 ? out : inside).push(p);
          if (fp > 0 === fq > 0) return;
          const m = p.map((v, k) => v + ((q[k] - v) * fp) / (fp - fq)) as Corner;
          out.push(m);
          inside.push(m);
        });
        for (let i = 1; i + 1 < out.length; i++) kept.push([out[0], out[i], out[i + 1]]);
        rest = inside;
        if (rest.length < 3) return [t];
      }
      cut = true;
      return kept;
    });
  }
  return cut ? list : null;
}

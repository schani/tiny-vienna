import earcut from 'earcut';
import type { V3 } from '../../heroes/iconicKit';

/**
 * Surveyed ground, a ring and its holes with a height at every corner, cut into compact triangles (three corners each). Earcut alone
 * makes slivers from one end of a quay to the other: a low corner beside a stair then draws a furrow through the paving far away.
 * So the edge between two triangles is turned wherever that makes them rounder (Delaunay, with the rings kept).
 */
export function triangles(rings: V3[][]): V3[] {
  const all = rings.flat();
  const starts: number[] = [];
  let n = rings[0].length;
  for (const h of rings.slice(1)) {
    starts.push(n);
    n += h.length;
  }
  const t = earcut(all.flatMap(([x, , z]) => [x, z]), starts);
  if (t.length < 6) return t.map((i) => all[i]);
  const area = (a: number, b: number, c: number) => (all[b][0] - all[a][0]) * (all[c][2] - all[a][2]) - (all[c][0] - all[a][0]) * (all[b][2] - all[a][2]);
  // all the same way round; for each directed edge the place in `t` where it starts
  const edges = new Map<number, number>();
  const key = (a: number, b: number) => a * n + b;
  const next = (i: number) => (i % 3 === 2 ? i - 2 : i + 1);
  for (let i = 0; i < t.length; i += 3) {
    if (area(t[i], t[i + 1], t[i + 2]) < 0) [t[i + 1], t[i + 2]] = [t[i + 2], t[i + 1]];
    for (let k = i; k < i + 3; k++) edges.set(key(t[k], t[next(k)]), k);
  }
  /** whether d lies in the circle through a, b, c */
  const inside = (a: number, b: number, c: number, d: number): boolean => {
    const [ax, az, bx, bz, cx, cz] = [a, b, c].flatMap((q) => [all[q][0] - all[d][0], all[q][2] - all[d][2]]);
    const [A, B, C] = [ax * ax + az * az, bx * bx + bz * bz, cx * cx + cz * cz];
    return ax * (bz * C - B * cz) - az * (bx * C - B * cx) + A * (bx * cz - bz * cx) > 1e-6;
  };
  const todo = Array.from(t.keys());
  // each turn makes the whole rounder, so it ends; the limit is for rings that cross themselves
  for (let left = 40 * t.length; todo.length && left > 0; left--) {
    const i = todo.pop()!;
    const [a, b, c] = [t[i], t[next(i)], t[next(next(i))]];
    const j = edges.get(key(b, a));
    if (j === undefined || t[j] !== b || t[next(j)] !== a) continue;
    const d = t[next(next(j))];
    if (!inside(a, b, c, d) || area(a, d, c) < 1e-6 || area(d, b, c) < 1e-6) continue;
    const [p, q] = [i - (i % 3), j - (j % 3)];
    edges.delete(key(a, b));
    edges.delete(key(b, a));
    [t[p], t[p + 1], t[p + 2], t[q], t[q + 1], t[q + 2]] = [a, d, c, d, b, c];
    for (const s of [p, q]) for (let k = s; k < s + 3; k++) {
      edges.set(key(t[k], t[next(k)]), k);
      todo.push(k);
    }
  }
  return t.map((i) => all[i]);
}

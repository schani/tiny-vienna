import { ShapeUtils, Vector2 } from 'three';

type P2 = [number, number];
type P3 = [number, number, number];
/** tone, layer, corners or curve points, outlined, straight-edged */
export type Patch = [string, number, P2[], boolean?, boolean?];
/** tone, width, points, straight */
export type Stroke = [string, number, P2[], boolean?];
interface Kit {
  tri(tone: string, a: P3, b: P3, c: P3): void;
}

const smooth = (p: P2[], closed: boolean): P2[] => p.flatMap((b, i): P2[] => {
  const at = (j: number) => p[closed ? (j + p.length) % p.length : Math.min(Math.max(j, 0), p.length - 1)];
  if (!closed && i === p.length - 1) return [b];
  const [a, c, d] = [at(i - 1), at(i + 1), at(i + 2)];
  return [0, 1 / 3, 2 / 3].map((t): P2 => [0, 1].map((n) => b[n] + 0.5 * t * (c[n] - a[n] + t * (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n] + t * (3 * (b[n] - c[n]) + d[n] - a[n])))) as P2);
});

/** wall painting: flat patches and tapering strokes in layers in front of z, `at` moves its points into place */
export function paint(k: Kit, tones: Record<string, string>, patches: Patch[], strokes: Stroke[], z: number, edge: number, at: (p: P2) => P2 = (p) => p) {
  const stroke = (tone: string, width: number, p: P2[], z1: number, closed: boolean, taper: boolean) => {
    const n = p.length;
    const side = p.map((_, i): P2 => {
      const [a, b] = closed ? [p[(i + n - 1) % n], p[(i + 1) % n]] : [p[Math.max(i - 1, 0)], p[Math.min(i + 1, n - 1)]];
      const w = (width * (taper ? Math.sqrt(Math.sin((Math.PI * (i + 0.15)) / (n - 0.7))) : 1)) / 2 / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);
      return [(a[1] - b[1]) * w, (b[0] - a[0]) * w];
    });
    const v = (i: number, s: number): P3 => [p[i][0] + s * side[i][0], p[i][1] + s * side[i][1], z1];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const j = (i + 1) % n;
      k.tri(tones[tone], v(i, -1), v(j, -1), v(j, 1));
      k.tri(tones[tone], v(i, -1), v(j, 1), v(i, 1));
    }
  };
  for (const [tone, layer, pts, outlined, straight] of patches) {
    const p = (straight ? pts : smooth(pts, true)).map(at);
    const z1 = z + layer * 0.008;
    const v = p.map(([x, y]) => new Vector2(x, y));
    if (ShapeUtils.isClockWise(v)) { v.reverse(); p.reverse(); }
    for (const [a, b, c] of ShapeUtils.triangulateShape(v, [])) k.tri(tones[tone], [...p[a], z1], [...p[b], z1], [...p[c], z1]);
    if (outlined) stroke('edge', edge, p, z1 + 0.004, true, false);
  }
  const top = z + (Math.max(...patches.map((p) => p[1])) + 1) * 0.008;
  for (const [tone, w, pts, straight] of strokes) stroke(tone, w, (straight ? pts : smooth(pts, false)).map(at), top, false, !straight);
}

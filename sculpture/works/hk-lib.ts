import { add, crisp, lerp, norm, plate, spline, sub, type Sculpt, type V3 } from './alt-lib.ts';

/** Shared by the hk-*.ts works (Chamber of Commerce on the Stubenring, Griechengasse). The bake key covers only a work's own file: after a change here delete its cached works. */
export type P2 = [number, number];
export const rand = (seed: number) => { let z = seed * 7919 + 13; return () => { z = (z * 16807 + 11) % 2147483647; return z / 2147483647; }; };

/** cloth laid as single folds between the guide lines a and b: irregular ridges that die out, over broad soft ones set back.
 * r = radius of a ridge; `out` = direction away from the body; `on` = surface the cloth must stay above: height along `out` at a point */
export function lay(s: Sculpt, C: number, a: V3[], b: V3[], n: number, r: number, seed: number, o: { ends?: P2; back?: number; out?: V3; m?: string; thin?: number } = {}) {
  const rnd = rand(seed), d = norm(o.out ?? [0, 0, 1]), sa = spline(a, 6), sb = spline(b, 6), Q = sa.length - 1, [e0, e1] = o.ends ?? [0.6, 0.5];
  const mid = (u: number, z: number) => sa.map((v, i) => { const e = lerp(v, sb[i], u); return [e[0] - d[0] * z, e[1] - d[1] * z, e[2] - d[2] * z] as V3; });
  const gap = Math.max(...sa.map((v, i) => Math.hypot(...sub(v, sb[i])))) / n;
  s.detail(() => {
    const M = n * 2, g = Math.max(gap * 0.42, r * 0.8) * (o.thin ?? 1);
    for (let i = 0; i <= M; i++) s.tube(mid(i / M, g + r * 0.55 + (o.back ?? 0)), sa.map((_, j) => g * Math.min(1, 0.45 + (j / Q) * 4, 0.45 + (1 - j / Q) * 4)), { k: 0.022, m: o.m });
    for (let i = 0; i < n; i++) {
      const u = (i + 0.15 + rnd() * 0.7) / n, k = 0.55 + rnd() * 0.75, sh = ((rnd() - 0.5) * 0.5) / n, p0 = mid(u, -r * 0.45), p1 = mid(Math.min(1, Math.max(0, u + sh)), -r * 0.45);
      s.tube(p0.map((v, j) => lerp(v, p1[j], j / Q)), sa.map((_, j) => { const t = j / Q; return r * k * Math.min(1, e0 + t * 2.4) * Math.min(1, e1 + (1 - t) * 2.4); }), { k: 0.006, m: o.m });
    }
  }, C * 0.4, 0.9);
}

/** strokes of capital letters carved with a broad tool, in units of the cap height; second number = breadth of the letter */
const GLYPH: Record<string, [P2[][], number]> = {
  A: [[[[0.02, 0], [0.12, 0.98]], [[0.12, 0.98], [0.5, 0.98]], [[0.5, 0.98], [0.56, 0]], [[0.1, 0.45], [0.52, 0.45]]], 0.6], D: [[[[0.12, 0], [0.12, 1]], [[0, 1], [0.35, 0.96]], [[0.35, 0.96], [0.58, 0.55]], [[0.58, 0.55], [0.44, 0.06]], [[0.44, 0.06], [0.06, 0.02]]], 0.62],
  E: [[[[0.46, 0.96], [0.12, 0.78]], [[0.12, 0.78], [0.06, 0.28]], [[0.06, 0.28], [0.46, 0.03]], [[0.1, 0.52], [0.42, 0.52]]], 0.5], G: [[[[0.52, 0.94], [0.16, 0.86]], [[0.16, 0.86], [0.05, 0.4]], [[0.05, 0.4], [0.26, 0.04]], [[0.26, 0.04], [0.54, 0.1]], [[0.54, 0.1], [0.54, 0.46]], [[0.34, 0.46], [0.56, 0.46]]], 0.62],
  H: [[[[0.08, 0], [0.08, 1]], [[0.5, 0], [0.5, 1]], [[0.08, 0.52], [0.5, 0.52]]], 0.6], I: [[[[0.08, 0], [0.08, 1]]], 0.18], L: [[[[0.08, 1], [0.08, 0.02]], [[0.08, 0.02], [0.46, 0.05]]], 0.48], M: [[[[0.04, 0], [0.1, 1]], [[0.1, 1], [0.38, 0.35]], [[0.38, 0.35], [0.64, 1]], [[0.64, 1], [0.72, 0]]], 0.78],
  N: [[[[0.08, 0], [0.08, 1]], [[0.08, 1], [0.5, 0.02]], [[0.5, 0.02], [0.5, 1]]], 0.6], R: [[[[0.08, 0], [0.08, 1]], [[0, 0.98], [0.4, 0.9]], [[0.4, 0.9], [0.4, 0.6]], [[0.4, 0.6], [0.12, 0.48]], [[0.16, 0.48], [0.52, 0]]], 0.54], S: [[[[0.48, 0.92], [0.18, 0.94]], [[0.18, 0.94], [0.08, 0.7]], [[0.08, 0.7], [0.46, 0.36]], [[0.46, 0.36], [0.34, 0.05]], [[0.34, 0.05], [0.03, 0.08]]], 0.54],
  T: [[[[0.02, 0.96], [0.54, 0.96]], [[0.28, 0.98], [0.28, 0]]], 0.56], U: [[[[0.08, 1], [0.08, 0.2]], [[0.08, 0.2], [0.24, 0.03]], [[0.24, 0.03], [0.52, 0.16]], [[0.52, 0], [0.52, 1]]], 0.62], Z: [[[[0.02, 0.96], [0.5, 0.96]], [[0.5, 0.96], [0.04, 0.03]], [[0.04, 0.03], [0.54, 0.03]]], 0.58], '1': [[[[0, 0.8], [0.2, 1]], [[0.2, 1], [0.2, 0]]], 0.3], '.': [[[[0.02, 0.0], [0.14, 0.12]]], 0.2], ' ': [[], 0.32],
};
/** such letters raised along a curve: `at(u)` gives the place and slope (degrees) at u metres along it */
export function carved(s: Sculpt, str: string, h: number, at: (u: number) => { p: V3; rz: number }, t: number, m: string, w = 0.19) {
  let u = 0;
  for (const ch of str) {
    const [lines, wide] = GLYPH[ch], f = at(u + (wide * h) / 2);
    s.at({ pos: f.p, rz: f.rz }, () => { for (const [a, b] of lines) { const d = norm([b[0] - a[0], b[1] - a[1], 0]), n: P2 = [-d[1], d[0]], q = (v: P2, k: number, e: number): P2 => [(v[0] - wide / 2 + n[0] * k + d[0] * e) * h, (v[1] + n[1] * k + d[1] * e) * h]; plate(s, [q(a, -w * 0.5, -w * 0.35), q(b, -w * 0.62, w * 0.35), q(b, w * 0.62, w * 0.35), q(a, w * 0.5, -w * 0.35)], 0, t, m); } });
    u += (wide + 0.13) * h;
  }
  return u;
}
void add; void crisp;
export default [];

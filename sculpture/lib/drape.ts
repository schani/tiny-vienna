import { add, cross, len, lerp, mul, norm, sub, type V3 } from './math.ts';
import type { Sculpt } from './sculpt.ts';

export interface DrapeOpt {
  m?: string;
  thick?: number;
  k?: number;
  /** number of main folds across the cloth and their depth (half height) at the lower edge */
  folds?: number;
  amp?: number;
  /** fold depth at the upper edge as a fraction of amp */
  top?: number;
  /** the folds slide sideways by this many folds from top to hem */
  drift?: number;
  /** unevenness of the hem in metres */
  hem?: number;
  /** rails are closed loops (skirts) */
  closed?: boolean;
  seed?: number;
  /** extra gap between the cloth and the body it lies on; false lets it pass through */
  clear?: number | false;
  /** how far cloth pushed out by the body keeps hanging from there: 0 clings back at once .. 1 falls straight */
  fall?: number;
  rows?: number;
  cols?: number;
}

const rand = (i: number, k: number) => {
  const v = Math.sin(i * 91.7 + k * 47.3 + 3.1) * 24634.6345;
  return v - Math.floor(v);
};
const catmull = (a: V3, b: V3, c: V3, d: V3, t: number): V3 =>
  [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)) as V3;

/** n points evenly spaced along the curve through pts */
function resample(pts: V3[], n: number, closed: boolean): V3[] {
  const N = pts.length;
  const P = (i: number) => (closed ? pts[((i % N) + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
  const fine: V3[] = [];
  const spans = closed ? N : N - 1;
  for (let i = 0; i < spans; i++) for (let j = 0; j < 12; j++) fine.push(catmull(P(i - 1), P(i), P(i + 1), P(i + 2), j / 12));
  fine.push(P(spans));
  const at = [0];
  for (let i = 1; i < fine.length; i++) at.push(at[i - 1] + len(sub(fine[i], fine[i - 1])));
  const out: V3[] = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const s = (at[at.length - 1] * i) / (n - 1);
    while (j + 2 < fine.length && at[j + 1] < s) j++;
    out.push(lerp(fine[j], fine[j + 1], Math.min(1, (s - at[j]) / (at[j + 1] - at[j] || 1))));
  }
  return out;
}

/**
 * Cloth hung over `rails`: curves across it from the upper edge to the hem, all running the same way.
 * Folds of uneven depth swell toward the hem, and the cloth is pushed off the body sculpted so far. Returns its grid.
 */
export function drape(s: Sculpt, rails: V3[][], o: DrapeOpt = {}): V3[][] {
  const n = o.folds ?? 7;
  const amp = o.amp ?? 0.03;
  const seed = o.seed ?? 1;
  const closed = !!o.closed;
  const cols = o.cols ?? Math.max(16, Math.round(n * 8)) + 1;
  const curves = rails.map((c) => resample(c, cols, closed));
  let L = 0;
  for (let i = 0; i + 1 < curves.length; i++) L += len(sub(curves[i + 1][cols >> 1], curves[i][cols >> 1]));
  const rows = o.rows ?? Math.max(6, Math.min(40, Math.round(L / 0.042)));
  const G: V3[][] = [];
  for (let r = 0; r < rows; r++) {
    const f = (r / (rows - 1)) * (curves.length - 1);
    const i = Math.min(curves.length - 2, Math.floor(f));
    const C = (k: number) => curves[Math.max(0, Math.min(curves.length - 1, k))];
    G.push(curves[0].map((_, j) => catmull(C(i - 1)[j], C(i)[j], C(i + 1)[j], C(i + 2)[j], f - i)));
  }
  const wrap = (i: number) => (closed ? ((i % n) + n) % n : i);
  /** fold profile: round ridges of uneven height, tight valleys */
  const fold = (u: number, t: number) => {
    const x = u * n + (o.drift ?? 0) * t + 0.28 * Math.sin(u * 6.2832 * 2 + seed) + 0.12 * Math.sin(t * 5 + seed * 2 + u * 6.2832);
    const i = Math.floor(x);
    const f = x - i;
    const h = 0.45 + 0.55 * rand(wrap(i), seed);
    const start = 0.55 * rand(wrap(i), seed + 9) ** 1.5;
    const grow = (o.top ?? 0.15) + (1 - (o.top ?? 0.15)) * Math.max(0, Math.min(1, (t - start) / (1 - start) * 1.4)) ** 0.8;
    return h * grow * (1.9 * Math.sqrt(Math.sin(Math.PI * f) ** 2 + 0.012) - 0.95);
  };
  const T = (o.thick ?? 0.034) / 2;
  const gap = o.clear === false ? null : T * 0.55 + (o.clear ?? 0);
  const out: V3[][] = G.map((row, r) => row.map((p, j) => {
    const L_ = closed ? row[(j - 1 + cols - 1) % (cols - 1)] : row[Math.max(0, j - 1)];
    const R_ = closed ? row[(j + 1) % (cols - 1)] : row[Math.min(cols - 1, j + 1)];
    const U = G[Math.max(0, r - 1)][j];
    const D = G[Math.min(rows - 1, r + 1)][j];
    const nn = norm(cross(sub(D, U), sub(R_, L_)));
    const u = j / (cols - 1);
    const t = r / (rows - 1);
    const h = fold(u, t);
    let q = add(p, mul(nn, h * amp));
    if (o.hem) q = add(q, mul(norm(sub(D, U)), o.hem * t ** 3 * (Math.sin(u * 6.2832 * (closed ? 2 : 1.3) + seed) * 0.6 + h * 0.6)));
    return q;
  }));
  if (gap !== null) {
    const pushed = (p: V3): V3 => {
      for (let it = 0; it < 4; it++) {
        const d = s.probe(p);
        if (d >= gap) break;
        const e = 0.012;
        const g = norm([
          s.probe([p[0] + e, p[1], p[2]]) - s.probe([p[0] - e, p[1], p[2]]),
          s.probe([p[0], p[1] + e, p[2]]) - s.probe([p[0], p[1] - e, p[2]]),
          s.probe([p[0], p[1], p[2] + e]) - s.probe([p[0], p[1], p[2] - e]),
        ]);
        p = add(p, mul(g, Math.min(0.08, gap - d)));
      }
      return p;
    };
    const fall = o.fall ?? 0.9;
    for (let j = 0; j < cols; j++) {
      // pushed off the body, the cloth below hangs on from there
      let hung: V3 = [0, 0, 0];
      for (let r = 0; r < rows; r++) {
        const p = add(out[r][j], hung);
        const q = pushed(p);
        hung = mul(sub(q, out[r][j]), fall);
        out[r][j] = q;
      }
    }
    // ease the cloth over what it lies on
    for (let pass = 0; pass < 2; pass++) {
      const was = out.map((row) => [...row]);
      for (let r = 1; r + 1 < rows; r++) for (let j = 0; j < cols; j++) out[r][j] = add(mul(was[r][j], 0.6), mul(add(was[r - 1][j], was[r + 1][j]), 0.2));
    }
  }
  if (closed) for (const row of out) row[cols - 1] = row[0];
  s.sheet(out, o.thick ?? 0.034, { m: o.m, k: o.k ?? 0.018 });
  return out;
}

/** ellipse of rail points round c, counter-clockwise from the front; closed when a0..a1 spans the full turn. Angles in degrees, 0 = front, 90 = own left. */
export const hoop = (c: V3, rx: number, rz: number, a0 = 0, a1 = 360, n = 12): V3[] =>
  Array.from({ length: a1 - a0 >= 360 ? n : n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return [c[0] + Math.sin(a) * rx, c[1], c[2] + Math.cos(a) * rz];
  });

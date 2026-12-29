import { add, crisp, headOf, lerp, norm, plate, spline, sub, strand, type Fig, type Sculpt, type V3 } from './alt-lib.ts';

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

/** thick wavy locks over the skull, falling from the crown and turning up at their ends; `low` = how far down at the back */
export function mop(c: Fig, seed = 1, o: { n?: number; r?: number; low?: number; brow?: number; big?: number } = {}) {
  const { s } = c, H0 = headOf(c), g = o.big ?? 1, H = (x: number, y: number, z: number) => H0(x * g, y * g, z * g), rnd = rand(seed), n = o.n ?? 46, R = o.r ?? 0.02;
  const on = (a: number, e: number, q: number): V3 => H(Math.sin(a) * Math.cos(e) * 0.103 * q, 0.052 + Math.sin(e) * 0.108 * q, Math.cos(a) * Math.cos(e) * 0.119 * q - 0.012);
  crisp(s, 0.0085, () => {
    for (let i = 0; i < n; i++) {
      const v = (i + 0.5) / n, a = i * 2.39996 + rnd() * 0.4, front = Math.max(0, Math.cos(a)) ** 1.5, end = (o.brow ?? 0.42) * front - (o.low ?? 0.5) * (1 - front), e0 = Math.min(1.45, end + 0.25 + (1.4 - end) * (1 - v) ** 0.8), w = (rnd() - 0.5) * 1.1, L = 0.42 + rnd() * 0.25;
      const e = (k: number) => Math.max(end, e0 - L * k); strand(s, spline([on(a, e(0), 1.0), on(a + w * 0.35, e(0.35), 1.09), on(a + w * 0.2, e(0.7), 1.08), on(a + w * 0.75, e(0.95), 1.13), on(a + w * 1.15, e(0.85) + 0.06, 1.15)], 3), Array.from({ length: 13 }, (_, k) => R * (0.55 + 0.5 * Math.sin((k / 12) * Math.PI * 0.85)) * (k > 10 ? 0.7 : 1)), { k: 0.005 });
    }
  });
}

/** folds of thin cloth drawn as lines over whatever has been sculpted so far, seen from the front (+Z): a relief of ridges laid on that surface. To be called inside an s.piece.
 * line = points [x, y]; r = half breadth of the ridge; high = its height to its breadth; hollows narrower than the cloth can follow are bridged */
export function cling(s: Sculpt, C: number, lines: Array<{ p: P2[]; r: number; ends?: P2; high?: number }>, o: { from?: number; to?: number; k?: number; m?: string; cell?: number; step?: number; span?: number; floor?: number } = {}) {
  const z0 = o.from ?? 0.6, z1 = o.to ?? 0, q = o.step ?? 0.0082, pts = lines.map((l) => spline(l.p.map(([x, y]): V3 => [x, y, 0]), 5));
  let [ax, ay, bx, by] = [1e9, 1e9, -1e9, -1e9]; pts.forEach((v, i) => v.forEach(([x, y]) => { const r = lines[i].r * 1.6 + 2 * q; ax = Math.min(ax, x - r); bx = Math.max(bx, x + r); ay = Math.min(ay, y - r); by = Math.max(by, y + r); }));
  if (o.floor !== undefined) ay = Math.max(ay, o.floor);
  const W = Math.ceil((bx - ax) / q) + 1, H = Math.ceil((by - ay) / q) + 1, rise = new Float32Array(W * H), near = new Uint8Array(W * H), body = new Float32Array(W * H).fill(z1);
  pts.forEach((v, i) => { const l = lines[i], [e0, e1] = l.ends ?? [0.2, 0.5], n = v.length - 1, hi = l.high ?? 0.85, skew = i % 2 ? 0.3 : -0.3;
    const best = new Map<number, [number, number, number]>();
    for (let k = 0; k < n; k++) { const [x0, y0] = v[k], ex = v[k + 1][0] - x0, ey = v[k + 1][1] - y0, L = ex * ex + ey * ey || 1e-9, R = l.r * 1.6 + q * 2;
      for (let gy = Math.max(0, Math.floor((Math.min(y0, y0 + ey) - R - ay) / q)); gy <= Math.min(H - 1, Math.ceil((Math.max(y0, y0 + ey) + R - ay) / q)); gy++) for (let gx = Math.max(0, Math.floor((Math.min(x0, x0 + ex) - R - ax) / q)); gx <= Math.min(W - 1, Math.ceil((Math.max(x0, x0 + ex) + R - ax) / q)); gx++) {
        const px = ax + gx * q - x0, py = ay + gy * q - y0, u = Math.max(0, Math.min(1, (px * ex + py * ey) / L)), dx = px - u * ex, dy = py - u * ey, d = Math.hypot(dx, dy), id = gy * W + gx, was = best.get(id);
        if (d < R) { near[id] = 1; if (!was || d < was[0]) best.set(id, [d, (k + u) / n, Math.sign(px * ey - py * ex)]); } } }
    for (const [id, [d, u, side]] of best) { const g = Math.min(1, e0 + u * 2.6) * Math.min(1, e1 + (1 - u) * 2.6), w = l.r * (0.45 + 0.55 * g) * (1 + skew * side) * 1.25, c = Math.max(0, 1 - (d / w) ** 2) ** 1.4 * l.r * hi * g; if (c > rise[id]) rise[id] = c; } });
  for (let i = 0; i < W * H; i++) if (near[i]) { const x = ax + (i % W) * q, y = ay + Math.floor(i / W) * q; let z = z0; for (let k = 0; k < 60 && z > z1; k++) { const d = s.probe([x, y, z]); if (d < 0.002) break; z -= Math.max(0.003, d * 0.85); } body[i] = Math.max(z1, z); }
  // cloth spans what is hollow and never sinks into the body
  let base = body.slice(); const span = o.span ?? 4;
  for (let n = 0; n < span; n++) { const next = base.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!near[i]) continue; let a = 0, w = 0; for (const d of [-1, 1, -W, W]) if (near[i + d]) { a += base[i + d]; w++; } if (w > 2) next[i] = Math.max(body[i], a / w); } base = next; }
  // over an edge of the body the cloth ends inside it
  const edge = base.slice(); for (let n = 0; n < 2; n++) { const next = edge.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, m = Math.min(edge[i - 1], edge[i + 1], edge[i - W], edge[i + W]); if (edge[i] - m > 0.035) { next[i] = m; near[i] = 2; } } edge.set(next); }
  const look = (A: Float32Array, x: number, y: number) => { const u = Math.max(0, Math.min(W - 1.001, (x - ax) / q)), v = Math.max(0, Math.min(H - 1.001, (y - ay) / q)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, n = j * W + i; return (A[n] * (1 - f) + A[n + 1] * f) * (1 - g) + (A[n + W] * (1 - f) + A[n + W + 1] * f) * g; };
  const top = base.map((v, i) => near[i] === 1 ? v - 0.007 + rise[i] + (rise[i] > 0 ? 0.004 : 0) : near[i] ? edge[i] - 0.03 : z1 - 0.3), S = new Float32Array(W * H).fill(1);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, a = (top[i + 1] - top[i - 1]) / (2 * q), b = (top[i + W] - top[i - W]) / (2 * q); S[i] = Math.max(0.3, 1 / Math.sqrt(1 + a * a + b * b)); }
  s.detail(() => s.shape((x, y, z) => { if (x < ax || x > bx || y < ay || y > by) return 0.02 + Math.max(ax - x, x - bx, ay - y, y - by, 0); const t = look(top, x, y), g = look(S, x, y); return Math.max((z - t) * g, (t - 0.05 - z) * g, z1 - 0.012 - z); }, [(ax + bx) / 2, (ay + by) / 2, (z0 + z1) / 2], Math.hypot(bx - ax, by - ay, z0 - z1) / 2, { k: o.k ?? 0.006, m: o.m }), C * (o.cell ?? 0.36), 0.8);
}
/** hair gathered in a net: a thick roll round the head, crossed by the cords of the net */
export function snood(c: Fig, o: { fat?: number; net?: number; tip?: number } = {}) {
  const { s } = c, H = headOf(c), h = c.j.head, fat = o.fat ?? 0.04, d = o.net ?? 0.005, tip = ((o.tip ?? 24) * Math.PI) / 180, co = Math.cos(tip), si = Math.sin(tip);
  crisp(s, 0.0075, () => s.shape((x, y, z) => {
    const v: V3 = [x - h[0], y - h[1], z - h[2]], X = v[0] * H.x[0] + v[1] * H.x[1] + v[2] * H.x[2], Y0 = v[0] * H.u[0] + v[1] * H.u[1] + v[2] * H.u[2] - 0.062, Z0 = v[0] * H.f[0] + v[1] * H.f[1] + v[2] * H.f[2] + 0.022, Y = Y0 * co - Z0 * si, Z = Y0 * si + Z0 * co;
    const a = Math.atan2(X, Z), q = Math.hypot(X, Z * 0.88), back = 0.5 - 0.5 * Math.cos(a), r = fat * (0.72 + 0.75 * back), R = 0.078 + 0.012 * back, b = Math.atan2(Y, q - R), roll = Math.hypot(q - R, Y * 0.92) - r, cap = (Math.hypot(X / 0.1, (Y + 0.0) / 0.085, Z / 0.114) - 1) * 0.08;
    const cord = Math.max(Math.cos(a * 22 + b * 1.5) , Math.cos(b * 8)), wave = Math.min(roll, cap) - d * (Math.max(0, cord - 0.55) / 0.45) + 0.0015 * Math.sin(a * 5);
    return wave * 0.75;
  }, H(0, 0.06, -0.02), 0.21, { k: 0.004 }));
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

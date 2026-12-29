import { add, cross, crisp, headOf, lerp, mul, norm, spline, sub, SIDES, TAU, type Fig, type Pose, type Sculpt, type Side, type V3 } from './jus-lib.ts';

/** Shared by the alt-*.ts works (old town: Maria am Gestade, Bohemian Chancellery, Old Town Hall, arcaded blocks). The bake key covers only a work's own file: after a change here delete its cached works. */
export * from './jus-lib.ts';
export { diadem, headFrame, sword, shield, harness, spun, feather } from './ringhaus-tracht.ts';
export { drape, hoop } from '../lib/drape.ts';
export { overfold, loop } from './ringhaus-lib.ts';

export const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** points spaced evenly, `step` apart, along the smooth curve through pts */
export function even(pts: V3[], step: number): V3[] {
  const f = spline(pts, 14), at = [0];
  for (let i = 1; i < f.length; i++) at.push(at[i - 1] + dist(f[i], f[i - 1]));
  const L = at[at.length - 1], n = Math.max(2, Math.round(L / step));
  let j = 0;
  return Array.from({ length: n + 1 }, (_, i) => { const d = (L * i) / n; while (j + 2 < f.length && at[j + 1] < d) j++; return lerp(f[j], f[j + 1], Math.min(1, (d - at[j]) / (at[j + 1] - at[j] || 1))); });
}
/** value at t (0..1) of a curve through the numbers a */
export const curve = (a: number[], t: number) => { const u = Math.max(0, Math.min(1, t)) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(u)), f = u - k; return a[k] + (a[k + 1] - a[k]) * (f * f * (3 - 2 * f)); };
/** scaly body along pts: r = radii spread over its length, size = one scale */
export function scaled(s: Sculpt, pts: V3[], r: number[], size: number, o: { amp?: number; k?: number; m?: string } = {}) {
  const p = even(pts, size * 1.6);
  s.tube(p, p.map((_, i) => curve(r, i / (p.length - 1))), { k: o.k ?? 0.01, m: o.m, bump: { size, amp: o.amp ?? size * 0.16, long: 0.8 } });
}
/** flat plate with the outline pts (x, y), from z0 to z1 */
export const plate = (s: Sculpt, pts: Array<[number, number]>, z0: number, z1: number, m?: string) => s.at({ rx: 90 }, () => { const o = pts.map(([x, y]): [number, number] => [x, -y]); s.frustum(o, o, z0, z1, m); });

/** toes and ankle bones of bare feet; toe and level as given to figure() */
export function toes(c: Fig, o: { toe?: number; level?: number; g?: number; sides?: Side[]; sandal?: boolean } = {}) {
  const { s, j } = c, g = o.g ?? 1;
  crisp(s, 0.008, () => { for (const sg of o.sides ?? SIDES) {
    const [K, F] = sg > 0 ? [j.kneeL, j.footL] : [j.kneeR, j.footR], shin = norm(sub(K, F)), ya = (sg * (o.toe ?? 14) * Math.PI) / 180, d0: V3 = [Math.sin(ya), 0, Math.cos(ya)];
    const fd = norm(sub(d0, mul(shin, (d0[0] * shin[0] + d0[1] * shin[1] + d0[2] * shin[2]) * 0.85 * (1 - (o.level ?? 0))))), fs = norm(cross(shin, fd)), fu = norm(cross(fd, fs));
    const at = (x: number, y: number, z: number) => add(F, add(add(mul(fs, x * sg * g), mul(fu, y)), mul(fd, z)));
    for (let i = 0; i < 5; i++) { const x = i * 0.0175 - 0.034, z = -i * i * 0.0024; s.tube([at(x * 0.9, -0.036, 0.1 + z), at(x, -0.046, 0.145 + z), at(x * 1.02, -0.054, 0.176 + z - (i ? 0.006 : 0)), at(x * 1.02, -0.062, 0.19 + z - (i ? 0.008 : 0))], (i ? [0.012, 0.0112, 0.0118, 0.0085] : [0.016, 0.015, 0.0165, 0.012]).map((r) => r * g), { k: 0.004 }); }
    for (const e of [-1, 1]) s.ball(at(e * 0.032, 0.0, -0.006), 0.014 * g, { k: 0.012 });
    if (o.sandal) for (const [z, y] of [[0.09, 0.0], [0.045, 0.022], [-0.005, 0.045]]) s.tube([-1, -0.6, 0, 0.6, 1].map((q) => at(q * 0.05, y - 0.034 - 0.045 * q * q * (1 + z * 4), z)), 0.009, { k: 0.004 });
  } });
}
/** block of stone: ellipsoid of half-axes r with flat faces struck off, broad unevenness on them */
export function stone(s: Sculpt, p: V3, r: V3, seed = 1, o: { k?: number; rough?: number; n?: number; ry?: number; rz?: number; rx?: number } = {}) {
  const N = o.n ?? 11, P = Array.from({ length: N }, (_, i): [V3, number] => { const y = 1 - (2 * (i + 0.5)) / N, a = i * 2.4 + seed * 1.7, h = Math.sqrt(1 - y * y); return [[Math.cos(a) * h, y, Math.sin(a) * h], 0.66 + 0.24 * (Math.sin(i * 5.3 + seed * 2.1) * 0.5 + 0.5)]; });
  const m = Math.min(...r), q = o.rough ?? 0.006;
  s.at({ pos: p, rx: o.rx, ry: o.ry, rz: o.rz }, () => s.shape((x, y, z) => {
    const u: V3 = [x / r[0], y / r[1], z / r[2]];
    let d = (Math.hypot(...u) - 1) * m;
    for (const [n, e] of P) d = Math.max(d, (u[0] * n[0] + u[1] * n[1] + u[2] * n[2] - e) * m);
    return d + q * (Math.sin(x * 23 + seed + 1.6 * Math.sin(y * 17)) * Math.sin(y * 19 + 1.3 * Math.sin(z * 21)) + 0.6 * Math.sin(z * 31 + x * 14 + seed) * Math.sin(y * 37 + x * 9));
  }, [0, 0, 0], Math.max(...r) * 1.05 + q * 2, { k: o.k ?? 0.02 }));
}

/** thick waved hair combed back from a parting over the ears to a knot, as on figures in the antique taste; over hair: 'bun' */
export function coif(c: Fig, o: { vol?: number; rows?: number; band?: boolean; curl?: Side } = {}) {
  const { s } = c, H = headOf(c), v = o.vol ?? 1;
  crisp(s, 0.0085, () => {
    // one mass of hair with a rolled edge, waves carved into it that run from the parting to the knot
    const o0 = c.j.head, line = (a: number) => a < 0.95 ? 0.108 - 0.062 * (a / 0.95) ** 1.15 : a < 1.75 ? 0.046 - 0.044 * ((a - 0.95) / 0.8) : 0.002 - 0.05 * Math.min(1, (a - 1.75) / 1.2);
    s.shape((x, y, z) => {
      const d: V3 = [x - o0[0], y - o0[1], z - o0[2]], X = d[0] * H.x[0] + d[1] * H.x[1] + d[2] * H.x[2], Y = d[0] * H.u[0] + d[1] * H.u[1] + d[2] * H.u[2], Z = d[0] * H.f[0] + d[1] * H.f[1] + d[2] * H.f[2] + 0.014;
      const a = Math.abs(Math.atan2(X, Z)), e = Y - line(a), top = Math.max(0, Y - 0.06), n = Math.hypot(X / 0.093, (Y - 0.052) / 0.104, Z / 0.113), body = (n - 1) * 0.096;
      const u = e - 0.0045 * Math.sin(a * 11), roll = 0.013 * v * Math.exp(-(((e - 0.02) / 0.022) ** 2)) * Math.min(1, 0.45 + a), ph = (u / (0.0165 + 0.02 * Math.min(1, top * 9))) * Math.PI * 2, wave = 0.0036 * Math.cos(ph) + 0.0024 * Math.sin(a * 11 + u * 30), part = 0.012 * Math.exp(-((X / 0.006) ** 2)) * (Z > -0.02 ? 1 : 0);
      return Math.max(body - 0.004 * v - roll - wave + part, (-e + 0.002 * Math.cos(a * 11)) * 0.8, 0.86 - n) * 0.7;
    }, H(0, 0.05, -0.01), 0.17, { k: 0.003 });
    for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; s.tube([H(0.012 * Math.cos(a), 0.035 + 0.02 * Math.sin(a), -0.115), H(0.04 * Math.cos(a), 0.035 + 0.04 * Math.sin(a), -0.15), H(0.02 * Math.cos(a + 1), 0.035 + 0.02 * Math.sin(a + 1), -0.175)], [0.018, 0.021, 0.012], { k: 0.004 }); }
    if (o.band) for (let i = 0; i < 14; i++) { const a = -1.6 + (i / 13) * 3.2; s.ball(H(Math.sin(a) * 0.092, 0.133 - 0.028 * a * a * 0.4, Math.cos(a) * 0.092), 0.0085, { k: 0.004 }); }
    if (o.curl) { const e = o.curl; s.tube([H(e * 0.06, -0.03, -0.09), H(e * 0.085, -0.1, -0.06), H(e * 0.07, -0.16, -0.035), H(e * 0.095, -0.23, 0.0), H(e * 0.08, -0.28, 0.03)], [0.016, 0.02, 0.018, 0.015, 0.005], { k: 0.005, folds: { n: 3, amp: 0.003, twist: 12 } }); }
  });
}

/** chubby child in its own units (crown at 1.6 m) */
export const cherub = (o: Pose): Pose => ({ child: true, dress: 'nude', hair: 'curly', girth: 1.26, muscle: 0, headScale: 1.36, neck: -0.08, toes: 16, footL: [0.12, 0.07, 0.02], footR: [-0.12, 0.07, 0.02], pelvis: [0, 0.68, 0], ...o, locks: { vol: 1.2, ...o.locks }, traits: { hollow: -1, jaw: 0.9, nose: 0.72, long: 0.76, chin: 0.8, eyes: 1.2, lips: 1.1, brow: 0.2, ...o.traits } });
/** folds of fat, navel, sex and buttocks of a child */
export function flesh(c: Fig, sex = true) {
  const { s, j, T } = c;
  s.ell(T(0, 0.12, 0.07), [0.135, 0.135, 0.115], { k: 0.04 });
  for (const e of SIDES) { s.ell(add(j.pelvis, [e * 0.055, -0.05, -0.07]), [0.075, 0.08, 0.075], { k: 0.02 }); s.ell(T(e * 0.062, 0.36, 0.085), [0.06, 0.05, 0.04], { k: 0.025 }); }
  for (const [K, F] of [[j.kneeL, j.footL], [j.kneeR, j.footR]] as Array<[V3, V3]>) { s.ell(lerp(K, F, 0.38), [0.066, 0.1, 0.07], { k: 0.04 }); s.ell(add(F, [0, -0.03, 0.045]), [0.042, 0.034, 0.08], { k: 0.025 }); }
  for (const [E, A] of [[j.elbowL, j.handL], [j.elbowR, j.handR]] as Array<[V3, V3]>) s.ball(lerp(E, A, 0.35), 0.052, { k: 0.04 });
  if (sex) s.ell(add(j.pelvis, [0, -0.09, 0.105]), [0.02, 0.026, 0.022], { k: 0.01 });
  crisp(s, 0.009, () => { s.ball(T(0, 0.1, 0.183), 0.013, { k: 0.006, cut: true }); s.tube([T(-0.13, 0.0, 0.05), T(-0.06, -0.035, 0.135), T(0.06, -0.035, 0.135), T(0.13, 0.0, 0.05)], 0.008, { k: 0.012, cut: true }); s.tube([T(-0.12, 0.225, 0.06), T(0, 0.235, 0.135), T(0.12, 0.225, 0.06)], 0.007, { k: 0.014, cut: true }); });
}
void cross; void mul; void norm; void sub; void TAU;
export type { Side };
export default [];

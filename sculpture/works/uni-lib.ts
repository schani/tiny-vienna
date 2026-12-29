import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import type { DrapeOpt } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { bare, bearing, bodice, cloth, crisp, figure, folds, hipCloth, lap, roll, skirt, SIDES, TAU, val, type Fig, type Side } from './museum-lib.ts';

/** Shared by the uni-*.ts works (University, Palais Ephrussi, Postsparkasse, Georg Coch). The bake key covers only a work's own file: after a change here delete its cached works. */
export * from './museum-lib.ts';

/** puts a 1.8 m figure at x, z of a group, turned by ry degrees (positive: to the viewer's right) */
export const place = (s: Sculpt, x: number, y: number, z: number, ry: number, scale: number, fn: () => void) => s.at({ pos: [x, y, z], ry, scale }, fn);

const O = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
/** the joints as seen from side sg, so that one set of numbers serves both hands */
export function sided(c: Fig, sg: Side) {
  const m = (p: V3): V3 => [p[0] * sg, p[1], p[2]], { j } = c;
  const [S, E, H, K, A] = sg > 0 ? [j.shoulderL, j.elbowL, j.handL, j.kneeL, j.footL] : [j.shoulderR, j.elbowR, j.handR, j.kneeR, j.footR];
  const [S2, E2, H2, K2, A2] = sg > 0 ? [j.shoulderR, j.elbowR, j.handR, j.kneeR, j.footR] : [j.shoulderL, j.elbowL, j.handL, j.kneeL, j.footL];
  return { S: m(S), E: m(E), H: m(H), K: m(K), A: m(A), S2: m(S2), E2: m(E2), H2: m(H2), K2: m(K2), A2: m(A2), P: m(j.pelvis), N: m(j.neck), T: (x: number, y: number, z: number) => m(c.T(sg * x, y, z)), F: (x: number, y: number, d: number) => m(c.F(sg * x, y, d)) };
}

/** mantle from the shoulder of side sg over the arm and down the back; over = how far it covers the forearm, low = length below the elbow */
export function shawl(c: Fig, cell: number, sg: Side, o: { seed?: number; over?: number; low?: number; back?: boolean } = {}) {
  const { S, E, H, T: t, F } = sided(c, sg), f = (x: number, y: number) => F(x, y, 0.01);
  const sd = o.seed ?? 3, w = lerp(E, H, o.over ?? 0.3), low = o.low ?? 0.45;
  cloth(c.s, cell, sg, [
    [t(-0.04, 0.53, -0.1), t(0.02, 0.56, -0.05), add(S, [-0.09, 0.075, 0.03]), f(0.07, 0.43), f(0.1, 0.3), f(0.12, 0.14)],
    [t(-0.02, 0.4, -0.15), add(S, [0.0, 0.055, -0.06]), add(S, [0.02, 0.07, 0.02]), add(S, [0.02, -0.02, 0.08]), f(0.15, 0.24), f(0.16, 0.08)],
    [t(0.08, 0.3, -0.17), add(S, [0.05, -0.08, -0.08]), add(S, [0.075, 0.0, 0.0]), add(lerp(S, E, 0.5), [0.03, 0.03, 0.065]), add(E, [0, 0.05, 0.06]), add(w, [-0.02, 0.06, 0.02])],
    [t(0.14, 0.12, -0.16), add(lerp(S, E, 0.6), [0.02, -0.05, -0.1]), add(lerp(S, E, 0.6), [0.07, 0, -0.02]), add(E, [0.06, 0, 0.0]), add(lerp(E, w, 0.5), [0.05, 0.02, 0]), add(w, [0.05, 0.03, 0])],
    [t(0.17, -0.04, -0.14), add(E, [0.0, -0.18, -0.12]), add(E, [0.09, -0.16, -0.06]), add(E, [0.1, -0.16, 0.02]), add(lerp(E, w, 0.5), [0.09, -0.16, 0.02]), add(w, [0.08, -0.14, 0.02])],
    [t(0.2, -0.12, -0.16), add(E, [0.02, -low * 0.8, -0.14]), add(E, [0.12, -low * 0.85, -0.08]), add(E, [0.14, -low, 0.02]), add(lerp(E, w, 0.5), [0.12, -low * 1.05, 0.04]), add(w, [0.1, -low * 0.9, 0.04])],
  ], { folds: 10, amp: 0.04, top: 0.7, seed: sd, hem: 0.04, fall: 0.5 });
  if (o.back !== false) cloth(c.s, cell, sg, [
    [add(S, [0.02, 0.06, -0.04]), t(0.05, 0.54, -0.1), t(-0.06, 0.5, -0.11), t(-0.13, 0.4, -0.11)],
    [t(0.2, 0.28, -0.14), t(0.07, 0.3, -0.18), t(-0.08, 0.26, -0.18), t(-0.17, 0.2, -0.12)],
    [t(0.25, -0.15, -0.2), t(0.08, -0.18, -0.24), t(-0.1, -0.18, -0.24), t(-0.24, -0.13, -0.18)],
  ], { folds: 9, amp: 0.045, top: 0.6, seed: sd + 5, drift: 1.4 });
}
/** narrow gathered band of cloth over the breast from the shoulder of side sg to the other flank */
export function sash(c: Fig, cell: number, sg: Side, o: { seed?: number; w?: number; end?: number } = {}) {
  const { S, F } = sided(c, sg), w = o.w ?? 0.1, e = o.end ?? 0.1;
  cloth(c.s, cell, sg, [
    [add(S, [-0.02, 0.05, -0.08]), add(S, [-0.05, 0.075, 0.02]), F(0.07, 0.43, 0.014), F(-0.03, 0.3 + e, 0.016), F(-0.13, 0.16 + e, 0.012)],
    [add(S, [0.03, 0.03, -0.08]), add(S, [0.0, 0.065, 0.03]), F(0.09, 0.43 - w * 0.6, 0.028), F(0.0, 0.3 + e - w * 0.6, 0.03), F(-0.13, 0.16 + e - w * 0.5, 0.02)],
    [add(S, [0.06, 0.0, -0.07]), add(S, [0.05, 0.03, 0.045]), F(0.13, 0.42 - w * 1.2, 0.02), F(0.03, 0.29 + e - w * 1.2, 0.022), F(-0.12, 0.15 + e - w, 0.016)],
  ], { folds: 5, amp: 0.03, top: 0.9, seed: o.seed ?? 3, cols: 40, fall: 0.3 });
}
/** straight round staff from a to b */
export const staff = (s: Sculpt, a: V3, b: V3, r: number) => s.tube([a, lerp(a, b, 0.5), b], r, { k: 0.003 });
/** leaf-shaped spearhead with its tip at p, pointing along d */
export function spearhead(s: Sculpt, p: V3, d: V3, h: number, face: V3 = [0, 0, 1]) {
  const n = norm(d), q = (t: number) => add(p, mul(n, -t * h));
  s.tube([q(1), q(0.72), q(0.6), q(0.3), q(0)], [0.09, 0.1, 0.2, 0.13, 0.02].map((r) => r * h), { k: 0.004, squash: [face, 0.4] });
  s.ring(q(0.98), h * 0.12, h * 0.045, n, { k: 0.003 });
}
/** boulders of natural stone filling the box w × h × d on the ground at p */
export function boulders(s: Sculpt, p: V3, w: number, h: number, d: number, seed = 1, n = 9) {
  for (let i = 0; i < n; i++) {
    const a = Math.sin(seed * 12.9 + i * 78.2) * 0.5, b = Math.sin(seed * 4.1 + i * 37.7) * 0.5, u = (i + 0.5) / n - 0.5;
    s.slab(add(p, [u * w * 0.86, h * (0.3 + 0.18 * a), b * d * 0.4]), [w * (0.3 + 0.1 * b), h * (0.62 + 0.3 * a), d * (0.62 + 0.2 * a)], 0.03, { k: 0.05, ry: a * 50, rz: b * 26, rx: a * 14, bump: { size: 0.16, amp: 0.018 } });
  }
}
/** frame of a picture plane at p */
export const frame = (f: V3, u: V3 = [0, 1, 0]): [V3, V3, V3] => { const z = norm(f), x = norm(cross(u, z)); return [x, cross(z, x), z]; };
export { add, cross, lerp, mul, norm, sub, spline, type V3, type DrapeOpt, type Sculpt };

/** crested Attic helmet worn on the head, k = size, m = material */
export function helm(c: Fig, o: { k?: number; m?: string; tail?: boolean } = {}) {
  const { s, j } = c, u = j.headUp, f = j.look, x = norm(cross(u, f)), k = o.k ?? 1.1, m = o.m;
  const H = (a: number, b: number, d: number) => add(j.head, add(add(mul(x, a * k), mul(u, b * k)), mul(f, d * k)));
  const B: [V3, V3, V3] = [x, u, f];
  s.detail(() => {
    const g = { m, k: 0.004 };
    s.ell(H(0, 0.055, -0.02), [0.098 * k, 0.1 * k, 0.116 * k], { ...g, basis: B });
    s.ell(H(0, -0.03, -0.085), [0.08 * k, 0.07 * k, 0.05 * k], { ...g, k: 0.02, basis: B });
    s.tube(spline([H(-0.1, 0.02, 0.03), H(-0.074, 0.06, 0.075), H(0, 0.095, 0.1), H(0.074, 0.06, 0.075), H(0.1, 0.02, 0.03)], 5), 0.013, { ...g, k: 0.012 });
    const ridge = spline([H(0, 0.15, 0.1), H(0, 0.19, 0.03), H(0, 0.185, -0.06), H(0, 0.12, -0.135), H(0, 0.03, -0.165), H(0, -0.07, -0.17)], 5), n = ridge.length - 1;
    s.tube(ridge, 0.016, g);
    const comb = [0, 0.33, 0.66, 1].map((t) => ridge.map((p, i): V3 => add(p, mul(norm(sub(p, H(0, 0.03, -0.03))), t * (0.045 + 0.035 * Math.sin(0.4 + (i / n) * 2.4)) * k))));
    s.sheet(comb, 0.038, { ...g, k: 0.003 });
    for (let i = 0; i <= n; i++) for (const e of SIDES) s.tube([add(comb[0][i], mul(x, e * 0.019)), add(comb[3][i], mul(x, e * 0.015))], [0.007, 0.009], { m, k: 0.003, cut: i % 2 === 1 });
  }, 0.017, 0.8);
}
/** long wavy tresses falling from behind the ears on both shoulders */
export function tresses(c: Fig, o: { n?: number; len?: number; r?: number; m?: string; front?: boolean } = {}) {
  const { s, j } = c, u = j.headUp, f = j.look, x = norm(cross(u, f)), L = o.len ?? 0.3, r = o.r ?? 0.016;
  s.detail(() => {
    for (const e of SIDES) for (let i = 0; i < (o.n ?? 3); i++) {
      const p = add(j.head, add(add(mul(x, e * (0.082 - i * 0.012)), mul(u, -0.04)), mul(f, -0.02 - i * 0.03)));
      const q: V3[] = [0, 0.25, 0.5, 0.75, 1].map((t, h) => add(p, [e * (0.02 + 0.035 * t) + 0.012 * Math.sin(h * 2 + i), -L * t, (o.front === false ? -0.03 : 0.05) * t + 0.012 * Math.cos(h * 2.3 + i)]));
      const sp = spline(q, 4);
      s.tube(sp, sp.map((_, k) => r * (1 - 0.6 * (k / sp.length)) * (1 + 0.2 * Math.sin(k * 1.4))), { m: o.m, k: 0.005 });
    }
  }, 0.016, 0.8);
}
/**
 * cloth lying close on both thighs of a seated figure, sagging between them and falling down the shins.
 * hem = heights at the outside of the right leg, right shin, middle, left shin, outside of the left leg; from = where on the thighs it begins (0 = lap)
 */
export function thighs(c: Fig, cell: number, o: { hem?: [number, number, number, number, number]; sag?: number; from?: number; seed?: number; folds?: number; amp?: number; lines?: number; lean?: number } = {}) {
  const { s, j } = c, P = j.pelvis, A = j.kneeR, B = j.kneeL, a = j.footR, b = j.footL, h = o.hem ?? [0.1, 0.12, 0.1, 0.12, 0.1], sag = o.sag ?? 0.1, sd = o.seed ?? 3, f0 = o.from ?? 0;
  const at = (p: V3, x: number, y: number, z: number) => O(p, x, y, z);
  const hipR = at(P, -0.1, 0, 0.02), hipL = at(P, 0.1, 0, 0.02);
  const across = (t: number, lift: number): V3[] => {
    const r = lerp(hipR, A, t), l = lerp(hipL, B, t), q = 0.115 - 0.03 * t, m = lerp(r, l, 0.5);
    return [at(r, -q - 0.03, -0.1, -0.03), at(r, -q * 0.8, 0.05, 0), at(r, 0, q + lift, 0.02), at(m, 0, 0.05 - sag * (0.4 + t * 0.8), 0.03), at(l, 0, q + lift, 0.02), at(l, q * 0.8, 0.05, 0), at(l, q + 0.03, -0.1, -0.03)];
  };
  const on = (k: V3, f: V3, y: number): V3 => lerp(k, f, Math.max(0, Math.min(1, (k[1] - y) / Math.max(0.08, Math.abs(k[1] - f[1])))));
  const down = (t: number): V3[] => {
    const y = (i: number, y0: number) => y0 + (Math.min(h[i], y0) - y0) * t;
    const r = on(A, a, y(1, A[1])), l = on(B, b, y(3, B[1])), m = lerp(r, l, 0.5);
    return [[r[0] - 0.14, y(0, A[1] - 0.1), r[2] - 0.1], [r[0] - 0.1, y(0, A[1] - 0.02), r[2] + 0.0], [r[0], y(1, A[1]), r[2] + 0.1], [m[0], y(2, Math.min(A[1], B[1]) - sag * 1.2), m[2] - 0.02], [l[0], y(3, B[1]), l[2] + 0.1], [l[0] + 0.1, y(4, B[1] - 0.02), l[2] + 0.0], [l[0] + 0.14, y(4, B[1] - 0.1), l[2] - 0.1]];
  };
  const waist: V3[] = [at(P, -0.2, 0.0, -0.09), at(P, -0.17, 0.08, 0.02), at(P, -0.08, 0.09, 0.13), at(P, 0, 0.07, 0.16), at(P, 0.08, 0.09, 0.13), at(P, 0.17, 0.08, 0.02), at(P, 0.2, 0.0, -0.09)];
  s.ell(lerp(lerp(A, B, 0.5), P, 0.45), [Math.abs(A[0] - B[0]) * 0.36 + 0.02, 0.06, 0.18], { k: 0.04 });
  cloth(s, cell, 1, [...(f0 ? [] : [waist]), across(Math.max(0.3, f0), 0.01), across(0.68, 0.01), across(1, 0), down(0.4), down(0.75), down(1)],
    { folds: o.folds ?? 11, amp: o.amp ?? 0.034, top: 0.35, seed: sd, hem: 0.035, fall: 0.25, drift: 0.8, cols: 75 });
  // sharp folds: slung from hip and thigh to the other knee, and hanging from the knees
  const L: V3[][] = [], n = o.lines ?? 5, up = (o.lean ?? 1) > 0;
  const [U, V, Vf] = up ? [hipR, B, b] : [hipL, A, a], W = up ? A : B, sg = up ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.6) / n, p = lerp(U, W, f0 + (1 - f0) * t * 0.95), q = i < n - 2 ? lerp(U === hipR ? hipL : hipR, V, 0.45 + 0.55 * t) : on(V, Vf, V[1] - 0.09 * (i - n + 3));
    L.push([at(p, -sg * 0.09, 0.05, 0), at(p, 0, 0.11, 0.02), at(lerp(p, q, 0.45), 0, -sag * 0.75, 0.05), at(lerp(p, q, 0.75), 0, -0.01, 0.07), at(q, 0, 0.09, 0.06)]);
  }
  for (const [K, f, i, e] of [[A, a, 1, -1], [B, b, 3, 1]] as Array<[V3, V3, number, number]>) if (K[1] - h[i] > 0.15) for (const u of [-0.06, 0.02, 0.09]) {
    const m = on(K, f, (K[1] + h[i]) / 2), q = on(K, f, h[i] + 0.04);
    L.push([at(K, u * 0.5, 0.0, 0.1), at(m, u + e * 0.01, 0, 0.12), at(q, u * 1.4 + e * 0.02, 0, 0.12)]);
  }
  folds(s, L, 0.0165);
}
/** thin dress on a woman's breast: bosom, folds running down from the shoulders and slung between the breasts, girdle; bare = side left nude */
export function chiton(c: Fig, cell: number, o: { waist?: number; sleeves?: boolean; seed?: number; r?: number; neck?: number; soft?: boolean } = {}) {
  const { s, F, T } = c, w = o.waist ?? 0.17, r = o.r ?? 0.0125, n = o.neck ?? 0;
  for (const e of SIDES) s.ell(F(e * 0.078, 0.315, -0.032), [0.064, 0.062, 0.062], { k: 0.03 });
  bodice(c, cell, { waist: w, sleeves: o.sleeves, seed: o.seed });
  const L: V3[][] = [];
  if (!o.soft) for (const e of SIDES) for (let i = 0; i < 4; i++) L.push([F(e * (0.125 - i * 0.02), 0.49 - 0.01 * i, 0.012), F(e * (0.128 - i * 0.03), 0.39, 0.016), F(e * (0.12 - i * 0.03), 0.29, 0.014), F(e * (0.085 - i * 0.02), w + 0.02, 0.008)]);
  if (!o.soft) for (let i = 0; i < 3; i++) L.push([F(-0.085, 0.44 - n - i * 0.045, 0.012), F(-0.03, 0.4 - n - i * 0.05, 0.014), F(0.03, 0.398 - n - i * 0.05, 0.014), F(0.085, 0.44 - n - i * 0.045, 0.012)]);
  if (o.soft) { // folds slung from shoulder to shoulder over both breasts
    const u = [0, 0.33, 0.67, 1];
    cloth(s, cell * 0.8, 1, [
      u.map((q) => F(-0.13 - 0.02 * q, 0.5 - 0.09 * q, 0.004)), u.map((q) => F(-0.085, 0.455 - n - 0.17 * q, 0.01)), u.map((q) => F(-0.035, 0.405 - n - 0.2 * q, 0.012)),
      u.map((q) => F(0.035, 0.405 - n - 0.2 * q, 0.012)), u.map((q) => F(0.085, 0.455 - n - 0.17 * q, 0.01)), u.map((q) => F(0.13 + 0.02 * q, 0.5 - 0.09 * q, 0.004)),
    ], { folds: 5, amp: 0.03, top: 0.95, seed: o.seed ?? 3, fall: 0, hem: 0, clear: 0.003 });
  } else folds(s, L, r);
  // cloth bagging over the girdle
  s.tube(Array.from({ length: 29 }, (_, i) => { const a = (i / 28) * TAU; return T(Math.sin(a) * 0.152, w - 0.014 + 0.008 * Math.sin(a * 7 + (o.seed ?? 1)), Math.cos(a) * 0.13 + 0.006); }), 0.018, { k: 0.008, folds: { n: 5, amp: 0.006, twist: 14 } });
}
/** nude bosom */
export const bosom = ({ s, F }: Fig) => { for (const e of SIDES) { s.ell(F(e * 0.078, 0.312, -0.03), [0.064, 0.063, 0.062], { k: 0.028 }); s.ball(F(e * 0.084, 0.31, 0.012), 0.008, { k: 0.006 }); } };
/** cloth laid over the head and falling behind the shoulders */
export function veil(c: Fig, o: { len?: number; seed?: number; wide?: number; cell?: number } = {}) {
  const C = o.cell ?? 0.029;
  const { s, j } = c, u = j.headUp, f = j.look, x = norm([u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]), L = o.len ?? 0.5, w = o.wide ?? 1;
  const H = (a: number, b: number, d: number) => add(j.head, add(add(mul(x, a), mul(u, b)), mul(f, d)));
  s.detail(() => {
    cloth(s, C, 1, [
      [H(-0.088, 0.02, 0.055), H(-0.075, 0.115, 0.055), H(0, 0.155, 0.055), H(0.075, 0.115, 0.055), H(0.088, 0.02, 0.055)],
      [H(-0.112, 0.0, -0.01), H(-0.085, 0.13, -0.03), H(0, 0.165, -0.04), H(0.085, 0.13, -0.03), H(0.112, 0.0, -0.01)],
      [H(-0.115, -0.09, -0.04), H(-0.09, 0.0, -0.13), H(0, 0.04, -0.15), H(0.09, 0.0, -0.13), H(0.115, -0.09, -0.04)],
      [add(j.shoulderR, [-0.03 * w, 0.03, -0.02]), add(j.neck, [-0.09, -0.12, -0.15]), add(j.neck, [0, -0.12, -0.18]), add(j.neck, [0.09, -0.12, -0.15]), add(j.shoulderL, [0.03 * w, 0.03, -0.02])],
      [add(j.shoulderR, [-0.09 * w, -L, -0.06]), add(j.neck, [-0.1, -L - 0.06, -0.2]), add(j.neck, [0, -L - 0.08, -0.24]), add(j.neck, [0.1, -L - 0.06, -0.2]), add(j.shoulderL, [0.09 * w, -L, -0.06])],
    ], { folds: 9, amp: 0.028, top: 0.25, seed: o.seed ?? 3, hem: 0.03, clear: 0.004 });
  }, C, 0.8);
}
/** mantle front bunched at the hip of side sg and fanning out round the body to the other shin, its folds running with it; y0 = hip, y1 = lowest point of the edge */
export function sweep(c: Fig, sg: Side, y0 = 0.95, y1 = 0.3, n = 6, cell = 0.027, amp = 0.05) {
  const J = c.j, K: V3 = sg > 0 ? J.kneeR : J.kneeL, kx = K[0] * sg, kz = K[2], L = y0 - y1, row = (x: number[], y: number[], z: number[]): V3[] => x.map((v, i) => [v, y[i], z[i]]);
  const t = [0, 0.25, 0.5, 0.75, 1];
  cloth(c.s, cell, sg, [
    row([0.17, 0.19, 0.2, 0.21, 0.21], t.map((u) => y0 + 0.09 - 0.17 * u), [0.09, 0.095, 0.1, 0.1, 0.09]),
    row([0.08, 0.09, 0.1, 0.11, 0.12], t.map((u) => y0 + 0.055 - (0.12 + L * 0.3) * u), [0.17, 0.19, 0.2, 0.2, 0.2]),
    row([-0.05, -0.04, -0.03, -0.02, 0.0], t.map((u) => y0 + 0.02 - (0.06 + L * 0.62) * u), [0.18, 0.2, 0.21, 0.21, 0.21]),
    row([-0.16, -0.17, kx - 0.05, kx - 0.04, kx - 0.02], t.map((u) => y0 - 0.01 - L * 0.9 * u), [0.09, 0.12, 0.15, kz + 0.1, kz + 0.1]),
    row([-0.2, -0.23, -0.24, -0.24, -0.22], t.map((u) => y0 - 0.02 - (L - 0.02) * u), [-0.03, -0.02, -0.01, 0, 0]),
  ], { folds: n, amp, top: 0.8, seed: n + 3, hem: 0.03, fall: 0.2, clear: 0.006 });
}

/** loose sleeve of side sg from the shoulder to t of the way to the hand (1 = elbow, 2 = hand) */
export function sleeve(c: Fig, sg: Side, t = 1, r = 0.075, seed = 3) {
  const { j, s } = c, [S, E, H] = sg > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR], o = { k: 0.02, folds: { n: 6, amp: 0.013, twist: 1.5 + (seed % 3) } };
  s.limb(add(S, [0, 0.01, 0]), lerp(S, E, Math.min(1, t)), r * 0.95, r * 1.08, o);
  if (t > 1) s.limb(E, lerp(E, H, t - 1), r * 1.08, r * 1.02, o);
}

/** broad gathered cloth drawn over the breast from the hip opposite side sg to the shoulder of side sg, its folds running with it */
export function across(c: Fig, cell: number, sg: Side, o: { folds?: number; amp?: number; seed?: number; w?: number; low?: number } = {}) {
  const { S, F } = sided(c, sg), k = o.w ?? 1, d = o.low ?? 0, u = [0, 0.33, 0.67, 1];
  cloth(c.s, cell, sg, [u.map((q) => F(-0.15, 0.24 - d - 0.17 * q * k, 0.012)), u.map((q) => F(-0.08, 0.3 - d - 0.2 * q * k, 0.028)), u.map((q) => F(0.0, 0.37 - d * 0.6 - 0.17 * q * k, 0.034)), u.map((q) => F(0.07, 0.44 - d * 0.2 - 0.12 * q * k, 0.03)), u.map((q) => add(S, [-0.05 + 0.05 * q, 0.075 - 0.02 * q, 0.02 + 0.03 * q])), u.map((q) => add(S, [-0.05 + 0.06 * q, 0.05 - 0.02 * q, -0.07]))],
    { folds: o.folds ?? 6, amp: o.amp ?? 0.045, top: 0.95, seed: o.seed ?? 4, fall: 0, hem: 0 });
}
/** thin cloth wound about hips and legs and narrowing to the ankles, for figures that lean, float or lie */
export function wound(c: Fig, cell: number, sg: Side, o: { top?: number; hem?: number; folds?: number; seed?: number; amp?: number } = {}) {
  const { A, K, A2, K2, P } = sided(c, sg), y = o.top ?? 0.03, h = o.hem ?? 0.12;
  const row = (a: V3, b: V3, r: number, dy: number, f: number): V3[] => { const m = lerp(a, b, 0.5); return [O(a, -r * 0.4, dy, -r), O(a, r, dy, -r * 0.5), O(a, r * 0.9, dy, r * 0.6), O(a, 0, dy, r * f), O(m, 0, dy - 0.02, r * 0.75 * f), O(b, 0, dy, r * f), O(b, -r * 0.9, dy, r * 0.6), O(b, -r, dy, -r * 0.5), O(b, r * 0.4, dy, -r)]; };
  const ha = O(P, 0.09, y, 0.02), hb = O(P, -0.09, y - 0.05, 0.02), q = (k: V3, f: V3): V3 => lerp(f, k, h / Math.max(0.1, k[1] - f[1]));
  cloth(c.s, cell, sg, [row(ha, hb, 0.076, 0, 1.35), row(lerp(ha, K, 0.45), lerp(hb, K2, 0.45), 0.105, 0, 1), row(K, K2, 0.085, 0, 1.05), row(lerp(K, A, 0.5), lerp(K2, A2, 0.5), 0.085, 0, 1), row(q(K, A), q(K2, A2), 0.095, 0, 1)], { folds: o.folds ?? 12, amp: o.amp ?? 0.04, top: 0.35, seed: o.seed ?? 3, hem: 0.04, drift: 1.6, fall: 0.5 });
  roll(c.s, sg, [O(ha, 0.02, 0.02, -0.12), O(ha, 0.078, 0.02, -0.02), O(ha, 0.04, 0.0, 0.1), O(P, 0, y - 0.05, 0.145), O(hb, -0.04, -0.0, 0.1), O(hb, -0.078, 0.0, -0.02), O(hb, -0.02, 0.02, -0.12)], 0.03, o.seed ?? 3);
}

export default [];

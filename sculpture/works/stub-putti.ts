import { works, type Work } from '../lib/work.ts';
import { add, cherub, cross, figure, headOf, lerp, mul, norm, spline, spun, strand, sub, TAU, type Fig, type Pose, type Sculpt, type V3 } from './alt-lib.ts';
import { onto } from './museum-lib.ts';
import { throwOver } from './rest-lib.ts';

/** Former War Ministry, attic: four groups of children in burgonets among captured arms, green bronze (1909-13), after photographs of 2006, 2018 and the full-size crops in reference/photos/stubenring-putti. Metres; origin on top of the ledge in the middle of its 3.95 m, whose front edge lies at z 0.55. +X is right as seen from the Ring. */
const BR = '#547666', C = 0.019;
type Hat = (c: Fig) => void;
const K = 1.36;
/** frame of the head, enlarged for what is worn over the hair */
const big = (c: Fig) => { const h = headOf(c); return Object.assign((x: number, y: number, z: number) => h(x * K, 0.05 + (y - 0.05) * K, z * K), { x: h.x, u: h.u, f: h.f }); }, k3 = (a: number, b: number, d: number): V3 => [a * K, b * K, d * K];
/** plump child, crown at 1.6 in its own units: the folds lie where one bulge of fat meets the next */
const plump = (c: Fig) => {
  const { s, j, T } = c, E = [-1, 1] as const;
  s.ell(T(0, 0.115, 0.098), [0.178, 0.14, 0.146], { k: 0.018 }); s.ell(T(0, -0.035, 0.075), [0.15, 0.075, 0.13], { k: 0.012 });
  for (const e of E) { s.ell(T(e * 0.078, 0.315, 0.09), [0.098, 0.08, 0.088], { k: 0.014 }); s.ell(T(e * 0.12, 0.17, 0.0), [0.1, 0.16, 0.12], { k: 0.03 }); s.ell(add(j.pelvis, [e * 0.06, -0.04, -0.075]), [0.085, 0.09, 0.085], { k: 0.012 }); }
  for (const [Q, F, e] of [[j.kneeL, j.footL, 1], [j.kneeR, j.footR, -1]] as Array<[V3, V3, number]>) {
    const P = add(j.pelvis, [e * 0.085, -0.03, 0.01]);
    s.tube([lerp(P, Q, 0.05), lerp(P, Q, 0.2), lerp(P, Q, 0.44)], [0.1, 0.113, 0.106], { k: 0.014 }); s.tube([lerp(P, Q, 0.6), lerp(P, Q, 0.74), lerp(P, Q, 0.88)], [0.106, 0.104, 0.084], { k: 0.01 }); s.ball(add(Q, [0, 0.0, 0.018]), 0.076, { k: 0.014 });
    s.tube([lerp(Q, F, 0.22), lerp(Q, F, 0.42), lerp(Q, F, 0.66)], [0.07, 0.086, 0.066], { k: 0.012 }); s.ball(lerp(Q, F, 0.84), 0.058, { k: 0.01 }); s.ell(add(F, [e * 0.006, -0.028, 0.05]), [0.048, 0.037, 0.09], { k: 0.012 });
  }
  for (const [S, L, A] of [[j.shoulderL, j.elbowL, j.handL], [j.shoulderR, j.elbowR, j.handR]] as Array<[V3, V3, V3]>) {
    s.ball(lerp(S, L, 0.1), 0.078, { k: 0.02 }); s.tube([lerp(S, L, 0.4), lerp(S, L, 0.72)], [0.068, 0.062], { k: 0.012 }); s.tube([lerp(L, A, 0.12), lerp(L, A, 0.36), lerp(L, A, 0.6)], [0.057, 0.064, 0.05], { k: 0.012 }); s.tube([lerp(L, A, 0.74), lerp(L, A, 0.9)], [0.045, 0.036], { k: 0.008 });
  }
  const g = add(j.pelvis, [0, -0.09, 0.13]); s.tube([add(g, [0, 0.03, -0.02]), add(g, [0, -0.005, 0.025]), add(g, [0, -0.04, 0.03])], [0.024, 0.023, 0.014], { k: 0.008 }); for (const e of E) s.ell(add(g, [e * 0.021, -0.045, 0.0]), [0.028, 0.034, 0.028], { k: 0.006 });
  s.ball(onto(s, T(0, 0.12, 0.27)), 0.018, { k: 0.014, cut: true });
};
const boy = (s: Sculpt, q: { p: V3; ry?: number; h: number }, o: Pose, hat: Hat) => { const k = q.h / 1.6; s.at({ pos: q.p, ry: q.ry, scale: k }, () => figure(s, C * k ** 0.7, cherub({ girth: 1.24, headScale: 1.36, ...o, hair: 'bald' }), (c) => { plump(c); hat(c); })); };

// ---------------------------------------------------------------- on the heads
/** ostrich feather along pts (in head coordinates): a shaft with barbs that curl over on both sides */
const ostrich = (s: Sculpt, H: (x: number, y: number, z: number) => V3, pts: V3[], w: number, seed = 0) => {
  const p = spline(pts.map((q) => H(...q)), 5), n = p.length - 1;
  strand(s, p.filter((_, i) => i % 3 === 0 || i === n), [w * 0.5, w * 0.8, w * 0.85, w * 0.6], { k: 0.02 });
  for (let i = 1; i <= n; i++) for (const e of [-1, 1]) {
    const d = norm(sub(p[i], p[i - 1])), f = 0.7 + 0.3 * Math.sin((i / n) * Math.PI), q = w * f * (1 + 0.2 * Math.sin(i * 2.7 + seed + e)), o = norm([e * d[1] + 0.25 * Math.sin(i + seed), -e * d[0], 0.55 * Math.cos(i * 1.9 + e + seed)]);
    s.tube([p[i], add(p[i], add(mul(o, q * 0.75), mul(d, q * 0.35))), add(p[i], add(mul(o, q * 1.15), mul(d, -q * 0.1))), add(p[i], add(mul(o, q * 0.95), mul(d, -q * 0.5)))], [q * 0.32, q * 0.36, q * 0.3, q * 0.2], { k: 0.014 });
  }
};
/** burgonet: skull with a low comb, broad peak (up = lift of its edge), flared neck guard, cheek guards of curled scales */
const burgonet = (o: { up?: number; peak?: number; cheeks?: 'scales' | 'strap' | 'none'; bell?: number; plumes?: Array<{ p: V3[]; w: number }> } = {}): Hat => (c) => {
  const { s } = c, H = big(c), B: [V3, V3, V3] = [H.x, H.u, H.f], up = o.up ?? 0.02, L = o.peak ?? 0.12, b = o.bell ?? 0;
  s.detail(() => {
    s.ell(H(0, 0.066, -0.014), k3(0.115, 0.108, 0.132), { k: 0.004, basis: B }); s.ell(H(0, -0.025, -0.075), k3(0.106, 0.095, 0.07), { k: 0.03, basis: B }); s.ell(H(0, -0.052, 0.12), k3(0.082, 0.112, 0.105), { k: 0.006, basis: B, cut: true });
    // peak from temple to temple, then the guard round the nape
    s.sheet([0, 0.35, 0.7, 1].map((u) => Array.from({ length: 11 }, (_, i): V3 => { const a = (i / 5 - 1) * 1.45, r = 0.112 + L * u * Math.cos(a * 0.92) ** 0.8; return H(Math.sin(a) * (0.112 + (0.02 + b * 0.05) * u), 0.05 + 0.022 * Math.cos(a) + (up * Math.cos(a) - b * 0.05) * u ** 1.15, Math.cos(a) * r + 0.004); })), 0.02, { k: 0.006 });
    s.tube(Array.from({ length: 11 }, (_, i): V3 => { const a = (i / 5 - 1) * 1.45, r = 0.112 + L * Math.cos(a * 0.92) ** 0.8; return H(Math.sin(a) * (0.132 + b * 0.05), 0.05 + 0.022 * Math.cos(a) + up * Math.cos(a) - b * 0.05, Math.cos(a) * r + 0.004); }), 0.013, { k: 0.006 });
    s.sheet([0, 0.5, 1].map((u) => Array.from({ length: 11 }, (_, i): V3 => { const a = Math.PI + (i / 5 - 1) * 1.5, r = 0.108 + (0.045 + b * 0.04) * u; return H(Math.sin(a) * r, 0.02 - 0.075 * (1 - b * 0.7) * u + 0.045 * Math.abs(i / 5 - 1), Math.cos(a) * r * 1.05 - 0.02); })), 0.018, { k: 0.008 });
    s.tube([H(0, 0.09, 0.112), H(0, 0.168, 0.06), H(0, 0.183, -0.02), H(0, 0.14, -0.11), H(0, 0.05, -0.15)], [0.01, 0.02, 0.026, 0.022, 0.012], { k: 0.012 });
    for (const e of [-1, 1]) {
      s.ball(H(e * 0.116, 0.045, 0.0), 0.028, { k: 0.004 });
      if ((o.cheeks ?? 'scales') === 'scales') for (let i = 0; i < 5; i++) { const y = 0.02 - i * 0.027, z = 0.028 - i * 0.004; s.tube([H(e * 0.108, y + 0.012, z - 0.045), H(e * (0.118 - i * 0.004), y, z - 0.005), H(e * (0.108 - i * 0.006), y - 0.012, z + 0.032)], [0.015, 0.025, 0.014], { k: 0.006 }); }
      if (o.cheeks === 'strap') s.tube([H(e * 0.112, 0.03, 0), H(e * 0.1, -0.06, 0.02), H(e * 0.05, -0.115, 0.07)], [0.016, 0.014, 0.012], { k: 0.006 });
    }
    (o.plumes ?? []).forEach((f, i) => ostrich(s, H, f.p, f.w, i * 1.7));
  }, 0.011 * s.scale, 0.8);
};

// ---------------------------------------------------------------- arms and colours
/** cannon barrel from the knob at a to the muzzle at b */
const barrel = (s: Sculpt, a: V3, b: V3, r: number) => { const d = norm(sub(b, a)), L = Math.hypot(...sub(b, a)), p = (t: number) => add(a, mul(d, t * L)); s.piece(() => {
  spun(s, a, d, [[0, 0.02], [0.03, 0.45], [0.06, 0.45], [0.09, 0.2], [0.11, 0.9], [0.14, 1.12], [0.19, 1.12], [0.2, 1], [0.45, 0.94], [0.46, 1.06], [0.5, 1.06], [0.51, 0.88], [0.84, 0.76], [0.85, 0.9], [0.88, 0.9], [0.9, 0.82], [0.96, 1.12], [1, 1.12]].map(([t, q]): [number, number] => [t * L, q * r])); s.tube([p(0.86), p(1.05)], r * 0.62, { k: 0.004, cut: true }); }, r * 0.17); };
/** oval shield: half axes a, b in its own plane, domed, with a broad riveted rim and a Medusa whose snakes fill the field; turn = way up of the mask */
const shield = (s: Sculpt, q: Parameters<Sculpt['at']>[0], a: number, b: number, o: { dome?: number; plain?: boolean; turn?: number; frame?: boolean } = {}) => s.at(q, () => s.piece(() => {
  const D = o.dome ?? 0.22, m = Math.min(a, b), at = (u: number, w: number, d = 0): V3 => [Math.sin(w) * a * u, Math.cos(w) * b * u, D * m * (1 - u * u) + d], n = 28, up = o.turn ?? 0;
  s.sheet([0.02, 0.3, 0.6, 0.8, 1].map((u) => Array.from({ length: n + 1 }, (_, i) => at(u, (i / n) * TAU))), m * 0.08, { k: 0.01 });
  for (const [u, r] of [[0.985, 0.06], [0.78, 0.035]]) s.tube(Array.from({ length: n + 1 }, (_, i) => at(u, (i / n) * TAU, m * 0.03)), m * r, { k: 0.008 });
  if (o.plain) return;
  for (let i = 0; i < 14; i++) s.ball(at(0.88, (i / 14) * TAU, m * 0.045), m * 0.04, { k: 0.006 });
  const P = (x: number, y: number, d: number): V3 => { const X = (x * Math.cos(up) - y * Math.sin(up)) * m, Y = (x * Math.sin(up) + y * Math.cos(up)) * m, g = (X / a) ** 2 + (Y / b) ** 2; return [X, Y, D * m * (1 - g) + d * m]; }, sx = Math.abs(Math.sin(up)) * b / m + Math.abs(Math.cos(up)) * a / m, sy = Math.abs(Math.cos(up)) * b / m + Math.abs(Math.sin(up)) * a / m;
  { const F = (x: number, y: number, d: number) => P(x * 1.5, y * 1.5, d), f = m * 1.5;
  s.tube([F(0, 0.16, 0.05), F(0, 0, 0.08), F(0, -0.14, 0.05)], [f * 0.155, f * 0.17, f * 0.105], { k: 0.02 });
  s.tube([F(-0.14, 0.11, 0.24), F(-0.05, 0.075, 0.31), F(0.05, 0.075, 0.31), F(0.14, 0.11, 0.24)], f * 0.033, { k: 0.018 }); s.tube([F(0, 0.08, 0.32), F(0, -0.045, 0.38)], [f * 0.022, f * 0.042], { k: 0.012 });
  for (const e of [-1, 1]) { s.ball(F(e * 0.078, 0.032, 0.32), f * 0.034, { k: 0.008, cut: true }); s.ball(F(e * 0.085, -0.055, 0.24), f * 0.055, { k: 0.025 }); }
  s.ell(F(0, -0.125, 0.29), [f * 0.055, f * 0.026, f * 0.04], { k: 0.01, cut: true }); }
  for (let i = 0; i < 15; i++) { // snakes: out from the head in a wave, the end curled up
    const w = -2.7 + (i / 14) * 5.4, g = i % 2 ? 1 : -1, l = i % 2 ? 0.6 : 0.5, c = Math.sin(w), v = Math.cos(w), Q = (r: number, z: number, d: number) => P((c * r + v * z) * (1 + (sx - 1) * 0.8), (v * r - c * z) * (1 + (sy - 1) * 0.8), d);
    strand(s, [Q(0.22, 0, 0.16), Q(0.33, 0.035 * g, 0.12), Q(l - 0.04, -0.03 * g, 0.08), ...Array.from({ length: 6 }, (_, k) => { const a = -1.2 + k * 0.85, q = 0.085 * (1 - k / 9); return Q(l + 0.03 + Math.sin(a) * q, g * (0.05 - Math.cos(a) * q), 0.07); })], [m * 0.055, m * 0.06, m * 0.05, m * 0.03], { k: 0.01 });
  }
  if (o.frame) for (let i = 0; i < 18; i++) { const w = (i / 18) * TAU; s.ell(at(1.1, w, -m * 0.02), [m * 0.13, m * 0.13, m * 0.08], { k: 0.03 }); s.ball(at(1.1, w + 0.17, m * 0.05), m * 0.045, { k: 0.02, cut: true }); }
}, Math.min(a, b) * 0.036));
/** ancient cuirass modelled on the body, half a unit from the middle to each side, neck at y 0.6 and belt at -0.6; straps hang from the shoulders and below the belt (skirt: how far, forward) */
const cuirass = (s: Sculpt, q: Parameters<Sculpt['at']>[0], o: { skirt?: number; out?: number; arms?: number[] } = {}) => s.at(q, () => s.piece(() => {
  s.ell([0, 0.17, -0.02], [0.53, 0.42, 0.33], { k: 0.03 }); s.ell([0, -0.28, 0], [0.4, 0.42, 0.29], { k: 0.09 }); s.tube([[-0.44, 0.38, -0.02], [0, 0.46, -0.05], [0.44, 0.38, -0.02]], [0.17, 0.2, 0.17], { k: 0.05 });
  for (const e of [-1, 1]) {
    s.ell([e * 0.215, 0.19, 0.245], [0.235, 0.18, 0.105], { k: 0.025 }); s.ball([e * 0.25, 0.15, 0.338], 0.02, { k: 0.02 });
    for (let i = 0; i < 3; i++) { s.ell([e * 0.095, -0.09 - i * 0.135, 0.254 - i * 0.004], [0.095, 0.07, 0.058], { k: 0.022 }); s.ell([e * (0.33 + 0.02 * i), -0.02 - i * 0.1, 0.15 - i * 0.015], [0.08, 0.044, 0.08], { k: 0.04 }); }
    s.ell([e * 0.29, -0.44, 0.13], [0.13, 0.1, 0.13], { k: 0.03 }); s.tube([[0, 0.0, 0.34], [e * 0.13, -0.045, 0.345], [e * 0.3, -0.15, 0.27], [e * 0.36, -0.32, 0.2]], [0.012, 0.02, 0.022, 0.012], { k: 0.022, cut: true });
    s.tube([[e * 0.53, 0.3, 0], [e * 0.72, 0.31, 0]], [0.15, 0.17], { k: 0.012, cut: true }); s.ring([e * 0.565, 0.31, 0], 0.175, 0.035, [1, 0, 0], { k: 0.012 });
    if ((o.arms ?? [-1, 1]).includes(e)) for (let i = 0; i < 7; i++) { const a = -1.5 + i * 0.5, S = Math.sin(a), C2 = Math.cos(a); s.tube([[e * 0.54, 0.33 + C2 * 0.17, S * 0.18], [e * 0.68, 0.3 + C2 * 0.19, S * 0.23], [e * 0.76, 0.14 + C2 * 0.17, S * 0.26]], [0.05, 0.062, 0.058], { k: 0.007, squash: [[e * 0.4, C2, S], 0.45] }); }
  }
  s.tube([[0, 0.34, 0.33], [0, 0.1, 0.35], [0, -0.45, 0.315]], [0.016, 0.02, 0.014], { k: 0.022, cut: true }); s.ball([0, -0.43, 0.32], 0.028, { k: 0.012, cut: true });
  s.tube([[0, 0.5, 0.02], [0, 0.72, 0.02]], [0.17, 0.19], { k: 0.012, cut: true }); s.ring([0, 0.6, 0.0], 0.2, 0.034, [0, 1, 0.25], { k: 0.012 });
  const E = (a: number, r: number, y: number): V3 => [Math.sin(a) * 0.4 * r, y + 0.07 * Math.cos(a) * -1, Math.cos(a) * 0.32 * r];
  s.tube(Array.from({ length: 25 }, (_, i) => E((i / 24) * TAU, 1, -0.55)), 0.06, { k: 0.01 });
  const S = o.skirt ?? 0.45, F = o.out ?? 0.2;
  for (let i = -5; i <= 5; i++) { const a = i * 0.3; s.ell(E(a, 1.1, -0.6), [0.055, 0.055, 0.045], { k: 0.01 }); s.ball(E(a, 1.24, -0.6), 0.024, { k: 0.004 }); for (const [w, l, g] of o.skirt === 0 ? [] : [[0, 1, 0], [0.15, 0.72, -0.13]]) { const b = a + w, v = 1 + 0.12 * Math.sin(i * 2.3), n: V3 = [Math.sin(b) * 0.8, 0.1, Math.cos(b)]; const hw = w ? 0.048 : 0.056, X: V3 = norm([n[2], 0, -n[0]]); s.sheet([E(b, 1.03, -0.58), add(E(b, 1.12 + g, -0.6 - S * 0.5 * l), mul(n, F * 0.6)), add(E(b, 1.14 + g, -0.6 - S * l * v), mul(n, F * 0.75))].map((q) => [-1, 0, 1].map((h) => add(q, mul(X, h * hw)))), 0.034, { k: 0.004}); } }
}, 0.024));
/** paw of a lion's skin hanging from a to its claws at b */
const paw = (s: Sculpt, a: V3, b: V3, r: number) => { const d = norm(sub(b, a)); s.tube([a, lerp(a, b, 0.55), b], [r * 0.95, r * 0.8, r], { k: 0.03, squash: [[0, 0, 1], 0.75] }); for (let i = -1.5; i < 2; i++) { const o: V3 = [i * r * 0.52, 0, 0.02], p = add(b, add(o, mul(d, r * 0.35))), e = add(p, add(mul(d, r * 0.75), [i * r * 0.08, 0, 0.03])); s.tube([p, e], [r * 0.34, r * 0.3], { k: 0.008 }); s.ball(lerp(p, e, 0.55), r * 0.33, { k: 0.01 }); s.tube([e, add(e, add(mul(d, r * 0.5), [0, 0, -0.02]))], [r * 0.15, 0.006], { k: 0.004 }); } };
/** rolled end of a cartouche: spiral with its middle at p, standing out towards the front */
const volute = (s: Sculpt, p: V3, r: number, dir: 1 | -1, from: number, deep = 2.2) => void (strand(s, Array.from({ length: 16 }, (_, i): V3 => { const w = from + dir * i * 0.55, q = r * (1 - i / 18); return add(p, [Math.cos(w) * q, Math.sin(w) * q, 0]); }), [r * 0.2, r * 0.19, r * 0.16, r * 0.14], { k: 0.012, squash: [[0, 0, 1], deep] }), s.ell(add(p, [0, 0, -r * 0.12]), [r * 0.86, r * 0.86, r * 0.16], { k: 0.012 }));
/** colours sunk over the edge of the ledge between x0 and x1, lowest at xm: folds that hang in bows from end to end. top = height at which the cloth starts behind */
const swag = (s: Sculpt, x0: number, x1: number, xm: number, low: number, seed: number, o: { back?: number; ends?: number; z?: number; top?: number } = {}) => s.detail(() => {
  const n = 26, m = 30, e = o.ends ?? 0.06, z = o.z ?? 0.62, T = o.top ?? 0.16, B = o.back ?? 0.1;
  s.sheet(Array.from({ length: m + 1 }, (_, k) => Array.from({ length: n + 1 }, (_, i): V3 => {
    const v = k / m, u = i / n, x = x0 + (x1 - x0) * u, t = x < xm ? (x - x0) / (xm - x0) : (x1 - x) / (x1 - xm), d = Math.sin((Math.max(0, t) * Math.PI) / 2) ** 0.9;
    const w = Math.max(0, (v - 0.4) / 0.6), y = v < 0.4 ? T + (0.1 - T) * (v / 0.4) + 0.05 * d : 0.1 + 0.05 * d - w * (0.1 + e + (low + 0.05) * d), q = v < 0.4 ? B + (z - 0.06 - B) * Math.sin((v / 0.4) * Math.PI / 2) : z + 0.05 * Math.sin(w * 3) + 0.07 * d * w;
    const a = (v * 4.6 + 0.42 * Math.sin(u * 5.1 + seed) + 0.2 * Math.sin(u * 11 + seed * 2.3)) * TAU, f = (0.052 + 0.02 * Math.sin(u * 7 + seed)) * (0.35 + 0.65 * d) * Math.min(1, v * 4), r = Math.sin(a) + 0.35 * Math.sin(2 * a + 0.6);
    return [x + 0.03 * Math.sin(k * 0.9 + seed) * (1 - d), y + (v < 0.4 ? f * r : f * r * 0.3) - 0.03 * w * Math.sin(u * 17 + seed), q + (v < 0.4 ? f * r * 0.3 : f * r)];
  })), 0.055, { k: 0.012 });
}, 0.036, 0.8);
/** laurel leaves along a bough */
const bough = (s: Sculpt, pts: V3[], l: number, n: number, seed = 1) => s.piece(() => { const p = spline(pts, 8), at = (t: number) => p[Math.round(t * (p.length - 1))]; s.tube(p, l * 0.09, { k: 0.01 }); for (let i = 0; i < n; i++) { const t = i / n, a = at(t), d = norm(sub(at(Math.min(1, t + 0.12)), at(Math.max(0, t - 0.05)))), e = i % 2 ? 1 : -1, o: V3 = norm([e * -d[1] + 0.3 * Math.sin(i * 2.1 + seed), e * d[0], 0.45 + 0.35 * Math.sin(i * 1.3)]); s.tube([a, add(a, add(mul(o, l * 0.35), mul(d, l * 0.35))), add(a, add(mul(o, l * 0.5), mul(d, l * 0.95)))], [l * 0.09, l * 0.2, l * 0.05], { k: 0.01, squash: [norm(cross(o, d)), 0.5] }); } }, l * 0.1);

const begin = (s: Sculpt, near: number) => { s.tone = BR; s.nearTris = near; s.farTris = 1200; };

// ---------------------------------------------------------------- the four groups, from north to south
/** stooping astride, the right hand on the hilt of a sword, the left on the neck of a standing cuirass whose straps hang over the edge */
const hut = (s: Sculpt) => {
  begin(s, 48000); swag(s, -2.1, -0.62, -1.7, 0.42, 3, { ends: 0.14, top: 0.24 });
  s.piece(() => { s.ell([-0.3, 0.3, -0.2], [0.95, 0.36, 0.36], { k: 0.05 }); s.ell([0.9, 0.04, -0.1], [0.8, 0.12, 0.34], { k: 0.05 }); }, 0.06);
  boy(s, { p: [-0.98, 0.12, 0.0], h: 3.2, ry: -10 }, { pelvis: [0, 0.53, 0.0], side: 5, lean: 9, twist: -4, head: { yaw: -42, pitch: 13, tilt: 3 }, footR: [-0.31, 0.05, 0.16], kneeR: [-0.5, 0.35, 1], footL: [0.22, 0.12, -0.02], kneeL: [0.7, 0.4, 1], handR: [-0.6, 0.72, 0.2], elbowR: [-0.5, -0.5, -0.8], holdR: [-0.2, 1, 0], gripRadius: 0.024, handL: [0.55, 0.86, 0.1], elbowL: [0.8, 0.9, -0.4], palmL: { palm: [0, -1, 0], dir: [0.7, -0.5, 0.5], curl: 0.45 } } as Pose,
    burgonet({ up: 0.035, peak: 0.115, cheeks: 'strap', plumes: [{ p: [[0, 0.17, -0.05], [0, 0.25, 0.02], [0.01, 0.285, 0.09], [0.01, 0.245, 0.13]], w: 0.055 }, { p: [[0.02, 0.17, -0.05], [0.02, 0.27, -0.07], [0.02, 0.21, -0.17], [0.01, 0.07, -0.21], [0, -0.03, -0.2]], w: 0.062 }, { p: [[-0.03, 0.17, -0.05], [-0.04, 0.24, -0.1], [-0.05, 0.14, -0.18], [-0.04, 0.03, -0.2]], w: 0.05 }] }));
  // sword with an eagle's head for a pommel
  s.piece(() => { const g: V3 = [-2.24, 1.6, 0.46], d = norm([0.24, -1, 0.02]), P = (t: number) => add(g, mul(d, t)), x: V3 = [d[1] * -1, d[0], 0]; s.tube([P(-0.2), P(0.2)], 0.05, { k: 0.01 }); s.tube([P(-0.2), P(-0.31), add(P(-0.38), mul(x, -0.07)), add(P(-0.35), mul(x, -0.19)), add(P(-0.27), mul(x, -0.23))], [0.055, 0.075, 0.08, 0.05, 0.015], { k: 0.015 }); s.tube([add(P(0.22), mul(x, -0.2)), P(0.22), add(P(0.2), mul(x, 0.2))], [0.065, 0.045, 0.065], { k: 0.01 }); s.tube([P(0.22), P(1.2), P(1.44)], [0.115, 0.09, 0.02], { k: 0.01, squash: [[0, 0, 1], 0.42] }); s.tube([add(P(0.3), [0, 0, 0.06]), add(P(1.15), [0, 0, 0.05])], 0.012, { k: 0.01, cut: true }); }, 0.028);
  barrel(s, [-0.72, 0.72, -0.1], [-1.28, 0.2, 0.36], 0.21); barrel(s, [-0.5, 0.34, 0.0], [-1.02, 0.12, 0.44], 0.15);
  cuirass(s, { pos: [0.2, 1.1, 0.16], ry: -6, rz: -13, rx: -4, scale: 1.36 }, { skirt: 0.52, out: 0.24 });
  shield(s, { pos: [1.42, 0.86, 0.0], ry: -46, rz: -6, rx: -8 }, 0.6, 0.78, { dome: 0.3 });
  s.piece(() => { for (const [a, b, d] of [[0.85, 0.1, 0.5], [1.05, 0.12, 0.4]]) strand(s, [[a - 0.35, b + 0.1, d - 0.3], [a, b + 0.06, d], [a + 0.45, b, d - 0.2]], [0.1, 0.12, 0.05], { k: 0.05, folds: { n: 4, amp: 0.02, twist: 1 } }); }, 0.04);
};
/** one foot on a fallen shield, the right hand on an oval one, a staff at the left shoulder; behind him a second child blows a long trumpet */
const helm = (s: Sculpt) => {
  begin(s, 64000); swag(s, -0.45, 1.3, 0.42, 0.42, 8, { top: 0.2 });
  s.piece(() => { s.ell([0.1, 0.03, -0.2], [1.2, 0.16, 0.32], { k: 0.05 }); s.ell([1.75, 0.16, -0.15], [0.42, 0.24, 0.36], { k: 0.05 }); }, 0.06);
  boy(s, { p: [1.02, 0.12, 0.22], h: 3.2, ry: -14 }, { pelvis: [0, 0.68, 0], side: 4, lean: 5, twist: 2, head: { yaw: -20, pitch: 15, tilt: 4 }, footL: [0.09, 0.05, -0.02], kneeL: [0.3, 0, 1], footR: [-0.44, 0.47, 0.06], kneeR: [-0.5, 0.7, 1], handR: [-0.66, 1.03, 0.0], elbowR: [-0.5, 0.2, -0.8], palmR: { palm: [0, -1, 0.1], dir: [-0.9, -0.3, 0.3], curl: 0.5, spread: 0.3 }, handL: [0.2, 1.16, 0.13], elbowL: [1, 0.15, -0.3], holdL: [0.05, 1, -0.1], gripRadius: 0.026 } as Pose,
    burgonet({ up: 0.0, peak: 0.105, cheeks: 'strap', plumes: [{ p: [[0, 0.17, 0], [0.0, 0.24, 0.0], [0, 0.31, 0.02], [0, 0.35, 0.06]], w: 0.048 }, { p: [[0, 0.17, 0], [-0.05, 0.225, 0.02], [-0.11, 0.25, 0.04], [-0.14, 0.215, 0.06]], w: 0.042 }, { p: [[0, 0.17, -0.02], [0.06, 0.23, -0.04], [0.115, 0.265, -0.04], [0.14, 0.22, -0.03]], w: 0.045 }] }));
  s.piece(() => s.tube([[1.5, 2.95, 0.2], [1.49, 2.5, 0.42], [1.46, 2.1, 0.52]], [0.075, 0.065, 0.08], { k: 0.01 }), 0.03);
  // the trumpeter, seated behind
  boy(s, { p: [1.86, 0.12, -0.1], h: 2.75, ry: 8 }, { pelvis: [0, 0.17, 0], side: 2, lean: 12, twist: 0, head: { yaw: 2, pitch: 16, tilt: -3 }, footR: [-0.12, 0.05, 0.32], kneeR: [-0.5, 1, 0.5], footL: [0.22, 0.02, 0.3], kneeL: [0.5, 1, 0.5], handR: [0.1, 0.62, 0.3], elbowR: [-1, -0.5, 0], holdR: [-0.5, 0.8, -0.2], handL: [0.22, 0.44, 0.36], elbowL: [1, -0.3, -0.2], holdL: [-0.5, 0.8, -0.2], gripRadius: 0.024 } as Pose,
    burgonet({ up: -0.012, peak: 0.1, cheeks: 'none', bell: 0.7 }));
  s.piece(() => { const a: V3 = [1.94, 1.36, 0.36], b: V3 = [2.72, 0.12, 0.62], d = norm(sub(b, a)), L = Math.hypot(...sub(b, a)); spun(s, a, d, [[0, 0.03], [0.04, 0.055], [0.06, 0.03], [0.4 * L, 0.045], [0.42 * L, 0.06], [0.44 * L, 0.045], [0.78 * L, 0.075], [0.92 * L, 0.12], [L, 0.2]]); s.tube([add(a, mul(d, L * 0.9)), add(a, mul(d, L * 1.06))], [0.05, 0.19], { k: 0.004, cut: true }); }, 0.028);
  s.piece(() => strand(s, [[2.06, 1.72, 0.12], [2.18, 1.5, 0.16], [2.18, 1.3, 0.12], [2.27, 1.16, 0.12]], [0.05, 0.07, 0.05, 0.015], { k: 0.01, squash: [[0, 0, 1], 0.5] }), 0.03);
  // oval shield in a frame, a fallen one under his foot, a cartouche with a rolled head
  shield(s, { pos: [-0.34, 1.36, 0.02], ry: -10, rz: 10, rx: -8 }, 0.47, 0.68, { dome: 0.28, frame: true });
  s.at({ pos: [-0.36, 0.55, 0.24], rz: 27 }, () => shield(s, { pos: [0, 0, 0], rx: -98 }, 1.08, 0.42, { dome: 0.3, plain: true }));
  s.piece(() => s.tube([[0.4, 0.4, 0.2], [0.5, 0.95, 0.24]], [0.26, 0.2], { k: 0.05 }), 0.05);
  s.at({ pos: [-1.52, 0.86, -0.02], ry: 24, rz: 6, rx: -6 }, () => s.piece(() => {
    // hollow side forward: its left edge stands up and rolls over, the right one ends in a point beside the oval shield
    const e0: V3[] = [[-0.05, -0.8, 0.0], [-0.42, -0.55, 0.16], [-0.6, -0.1, 0.24], [-0.58, 0.38, 0.22], [-0.36, 0.72, 0.18]], e1: V3[] = [[0.1, -0.8, 0.0], [0.34, -0.55, 0.06], [0.56, -0.12, 0.1], [0.66, 0.26, 0.12], [0.44, 0.52, 0.08]], mid: V3[] = [[0.02, -0.8, -0.06], [-0.05, -0.55, -0.12], [-0.02, -0.1, -0.14], [0.04, 0.2, -0.12], [0.06, 0.32, -0.04]];
    s.sheet(e0.map((_, i) => [e0[i], lerp(lerp(e0[i], e1[i], 0.25), mid[i], 0.7), mid[i], lerp(lerp(e0[i], e1[i], 0.75), mid[i], 0.7), e1[i]]), 0.075, { k: 0.02 }); for (const e of [e0, e1]) s.tube(spline(e, 5), 0.055, { k: 0.02 }); s.tube(spline([e0[4], mid[4], [0.24, 0.42, 0.02], e1[4]], 5), 0.05, { k: 0.02 });
    volute(s, [-0.3, 0.66, 0.2], 0.22, -1, 3.0, 2.4); s.tube([[0.0, 0.18, -0.02], [0.02, -0.6, -0.03]], 0.02, { k: 0.02 });
  }, 0.036));
  bough(s, [[-0.62, 0.62, 0.5], [-0.95, 0.72, 0.5], [-1.4, 0.55, 0.52], [-1.66, 0.3, 0.6], [-1.62, -0.05, 0.68]], 0.36, 24, 2);
  bough(s, [[-0.6, 0.42, 0.55], [-1.05, 0.38, 0.6], [-1.45, 0.16, 0.66], [-1.4, -0.14, 0.72], [-0.92, -0.24, 0.72]], 0.36, 26, 5);
  s.piece(() => strand(s, [[1.15, 0.24, 0.5], [1.36, 0.14, 0.62], [1.52, -0.1, 0.7], [1.72, -0.26, 0.68], [1.96, -0.14, 0.62]], [0.08, 0.15, 0.17, 0.15, 0.08], { k: 0.03, folds: { n: 6, amp: 0.03, twist: 1.4 } }), 0.034);
};
/** legs apart, the right arm stretched out, a pike across the shoulders in the left hand; at his side a second child with a wreath, on the other two shields */
const pike = (s: Sculpt) => {
  begin(s, 64000); swag(s, -2.0, 0.95, -0.55, 0.5, 13, { top: 0.12 });
  s.piece(() => s.ell([0.1, 0.03, -0.2], [1.7, 0.14, 0.34], { k: 0.05 }), 0.06);
  boy(s, { p: [-1.2, 0.14, 0.3], h: 3.2, ry: -5 }, { pelvis: [0, 0.68, 0], side: 3, lean: -3, twist: -3, head: { yaw: -26, pitch: -7, tilt: 3 }, footR: [-0.26, 0.05, 0.04], kneeR: [-0.3, 0, 1], footL: [0.31, 0.05, 0.02], kneeL: [0.5, 0, 1], handR: [-0.72, 1.0, 0.16], elbowR: [-0.2, -0.8, -0.5], palmR: { palm: [0, -1, 0.1], dir: [-0.95, -0.35, 0.1], curl: 0.4, spread: 0.2 }, handL: [0.5, 1.2, 0.0], elbowL: [0.5, -1, 0], fistL: true } as Pose,
    burgonet({ up: 0.1, peak: 0.1, plumes: [{ p: [[0, 0.17, -0.03], [0, 0.23, 0.0], [-0.01, 0.245, 0.07], [-0.02, 0.27, 0.13]], w: 0.042 }, { p: [[0.01, 0.17, -0.04], [0.02, 0.25, -0.05], [0.02, 0.23, -0.12], [0.01, 0.14, -0.17]], w: 0.055 }] }));
  s.piece(() => { const a: V3 = [-2.55, 2.4, 0.06], b: V3 = [0.72, 2.6, 0.26]; s.tube([a, b], 0.042, { k: 0.01 }); }, 0.03);
  s.piece(() => strand(s, [[-1.62, 2.2, 0.26], [-1.84, 2.1, 0.36], [-2.04, 2.08, 0.4], [-2.2, 2.16, 0.4]], [0.05, 0.1, 0.1, 0.03], { k: 0.02, folds: { n: 4, amp: 0.02, twist: 1 } }), 0.03);
  // the wreath bearer sits on the corner
  boy(s, { p: [-2.0, -0.32, -0.02], h: 2.75, ry: -22 }, { pelvis: [0, 0.3, 0], side: 2, lean: 7, twist: 0, head: { yaw: -18, pitch: 12, tilt: 4 }, footR: [-0.14, -0.14, 0.28], kneeR: [-0.5, 0.6, 1], footL: [0.18, 0.0, 0.24], kneeL: [0.6, 0.6, 1], handR: [-0.52, 0.72, 0.12], elbowR: [-0.5, 0.2, -0.8], palmR: { palm: [0, -1, 0], dir: [-0.8, -0.3, 0.4], curl: 0.6 }, handL: [0.24, 0.5, 0.18], elbowL: [1, 0, -0.5] } as Pose,
    burgonet({ up: -0.02, peak: 0.095, cheeks: 'none', bell: 1 }));
  for (const g of [0, 1]) bough(s, Array.from({ length: 12 }, (_, i): V3 => { const w = -1.2 + g * Math.PI + (i / 11) * 3.3; return [-2.98 + 0.58 * Math.cos(w), 0.24 + 0.58 * Math.sin(w), 0.18 + 0.05 * Math.sin(i * 2)]; }), 0.4, 26, g);
  s.piece(() => s.ring([-2.98, 0.24, 0.18], 0.58, 0.06, [0, 0, 1]), 0.034);
  s.piece(() => strand(s, [[-1.9, 0.12, 0.5], [-2.02, -0.15, 0.62], [-2.06, -0.5, 0.62], [-2.0, -0.78, 0.58]], [0.08, 0.14, 0.17, 0.07], { k: 0.03, folds: { n: 6, amp: 0.03, twist: 1.2 } }), 0.034);
  // cartouche behind the oval shield, its fellow's scroll at the end of the ledge
  s.at({ pos: [0.38, 1.36, -0.22], rx: -6 }, () => s.piece(() => {
    s.sheet([[[-0.9, -0.6, 0], [-0.1, -0.7, 0.04], [0.72, -0.6, 0]], [[-0.62, -0.18, 0.02], [0.05, -0.2, 0.08], [0.74, -0.15, 0.02]], [[-0.36, 0.22, 0.03], [0.1, 0.2, 0.1], [0.72, 0.28, 0.03]], [[-0.18, 0.42, 0.03], [0.18, 0.48, 0.08], [0.66, 0.6, 0.02]]] as V3[][], 0.09, { k: 0.02 });
    s.tube([[-0.92, -0.6, 0.06], [-0.6, -0.14, 0.07], [-0.44, 0.14, 0.08]], 0.05, { k: 0.02 }); s.tube([[-0.12, 0.44, 0.07], [0.2, 0.46, 0.1], [0.46, 0.6, 0.08]], 0.05, { k: 0.02 }); s.tube([[0.74, -0.5, 0.05], [0.78, 0.0, 0.05], [0.7, 0.5, 0.05]], 0.05, { k: 0.02 }); volute(s, [-0.26, 0.3, 0.08], 0.2, -1, 3.8);
    for (let i = 0; i < 6; i++) { const w = 2.5 - i * 0.42; strand(s, [[0.52, 0.42, 0.08], [0.52 + Math.cos(w) * 0.17, 0.44 + Math.sin(w) * 0.17, 0.14], [0.52 + Math.cos(w) * 0.29, 0.42 + Math.sin(w) * 0.28, 0.1]], [0.04, 0.075, 0.02], { k: 0.014 }); }
  }, 0.034));
  shield(s, { pos: [0.5, 0.8, 0.26], ry: 5, rz: 25, rx: -6 }, 1.04, 0.62, { dome: 0.24 });
  s.piece(() => { volute(s, [1.68, 0.8, 0.12], 0.27, 1, -1.9, 2.4); s.tube([[1.0, 0.24, 0.0], [1.4, 0.36, 0.05], [1.72, 0.44, 0.08]], [0.16, 0.18, 0.12], { k: 0.04 }); s.ell([1.74, 0.3, 0.05], [0.2, 0.3, 0.24], { k: 0.05 }); }, 0.034);
};
/** turned away towards the south, the left foot raised, the right hand on a gun's wheel; a cuirass lies on a lion's skin beside him */
const rad = (s: Sculpt) => {
  begin(s, 52000); swag(s, -0.3, 2.0, 0.95, 0.42, 21, { ends: 0.06, top: 0.3 });
  s.piece(() => { s.ell([0.3, 0.03, -0.2], [1.5, 0.14, 0.34], { k: 0.05 }); s.ell([1.45, 0.22, 0.05], [0.42, 0.34, 0.4], { k: 0.06 }); }, 0.06);
  boy(s, { p: [0.66, 0.16, 0.08], h: 3.15, ry: 34 }, { pelvis: [0, 0.68, 0], side: 6, lean: 7, twist: -8, head: { yaw: 34, pitch: -3, tilt: 2 }, footR: [-0.05, 0.05, 0.06], kneeR: [-0.1, 0, 1], footL: [0.36, 0.24, 0.24], kneeL: [0.6, 1, 0.6], handR: [-0.54, 0.76, -0.16], elbowR: [-0.7, -0.1, -0.7], palmR: { palm: [0, -1, 0.1], dir: [-0.8, -0.5, 0.4], curl: 0.55, spread: 0.2 }, handL: [0.36, 0.76, -0.2], elbowL: [1, 0, -0.8] } as Pose,
    burgonet({ up: 0.085, peak: 0.105, plumes: [{ p: [[0, 0.17, -0.04], [0, 0.26, -0.06], [0, 0.34, -0.03], [0, 0.37, 0.03]], w: 0.055 }, { p: [[0.02, 0.16, -0.07], [0.02, 0.24, -0.12], [0.02, 0.27, -0.1], [0.02, 0.3, -0.07]], w: 0.055 }, { p: [[0, 0.17, -0.06], [0, 0.18, -0.15], [0, 0.1, -0.195], [0, 0.0, -0.2]], w: 0.055 }] }));
  // wheel with eight spokes, its hub standing out
  s.at({ pos: [0.02, 0.92, 0.3], ry: 32, rx: -10 }, () => s.piece(() => {
    s.tube(Array.from({ length: 33 }, (_, i): V3 => [Math.cos((i / 32) * TAU) * 0.68, Math.sin((i / 32) * TAU) * 0.68, 0]), 0.1, { k: 0.01, squash: [[0, 0, 1], 0.75] }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.25, P = (r: number, z = 0): V3 => [Math.cos(a) * r, Math.sin(a) * r, z]; s.tube([P(0.12, 0.03), P(0.38), P(0.64)], [0.075, 0.05, 0.07], { k: 0.012 }); s.tube([[Math.cos(a + 0.39) * 0.55, Math.sin(a + 0.39) * 0.55, 0.08], [Math.cos(a + 0.39) * 0.82, Math.sin(a + 0.39) * 0.82, 0.08]], 0.009, { k: 0.008, cut: true }); }
    spun(s, [0, 0, -0.16], [0, 0, 1], [[0, 0.16], [0.12, 0.2], [0.28, 0.18], [0.31, 0.13], [0.46, 0.125], [0.48, 0.15], [0.54, 0.15]]); s.tube([[0, 0, 0.3], [0, 0, 0.45]], 0.075, { k: 0.004, cut: true });
  }, 0.028));
  s.piece(() => strand(s, [[-0.42, 1.68, 0.44], [-0.54, 1.45, 0.47], [-0.6, 1.15, 0.42], [-0.56, 0.86, 0.42]], [0.08, 0.1, 0.09, 0.04], { k: 0.02, folds: { n: 4, amp: 0.02, twist: 1 } }), 0.03);
  // empty helmet behind his knee
  s.at({ pos: [1.36, 1.5, -0.3], ry: 34, rx: -16 }, () => s.piece(() => {
    s.ell([0, 0, 0], [0.27, 0.27, 0.31], { k: 0.01 }); s.ell([0, -0.16, 0.2], [0.2, 0.2, 0.26], { k: 0.01, cut: true }); s.sheet([0, 1].map((u) => [-1, -0.5, 0, 0.5, 1].map((v): V3 => [v * (0.27 - 0.05 * u), 0.04 + 0.12 * u, 0.1 + (0.2 + 0.22 * u) * Math.sqrt(1.05 - v * v)])), 0.045, { k: 0.012 }); s.tube([[0, 0.12, 0.27], [0, 0.29, 0.05], [0, 0.2, -0.24]], [0.03, 0.05, 0.03], { k: 0.012 }); s.tube([[0, -0.2, 0], [0, -1.0, 0.1]], [0.2, 0.3], { k: 0.04 });
  }, 0.032));
  // cuirass on its back upon the lion's skin
  s.piece(() => { s.ell([-1.2, 0.14, -0.06], [0.72, 0.26, 0.4], { k: 0.05 }); }, 0.06);
  cuirass(s, { pos: [-1.2, 0.82, 0.14], ry: -14, rz: 30, rx: -26, scale: 1.14 }, { skirt: 0, arms: [-1] });
  throwOver(s, [[[-1.5, 0.5, 0.34], [-1.12, 0.66, 0.5], [-0.72, 0.52, 0.56], [-0.34, 0.24, 0.5]], [[-1.66, 0.22, 0.52], [-1.2, 0.34, 0.66], [-0.76, 0.26, 0.68], [-0.28, 0.12, 0.6]], [[-1.92, 0.04, 0.6], [-1.3, 0.02, 0.7], [-0.8, 0.0, 0.7], [-0.2, 0.06, 0.62]]], { folds: 6, amp: 0.07, thick: 0.06, seed: 31, clear: false, hem: 0.09 }, 0.036);
  s.piece(() => { paw(s, [-1.18, 0.24, 0.66], [-1.42, -0.1, 0.72], 0.1); paw(s, [-1.08, 0.2, 0.68], [-1.14, -0.3, 0.72], 0.115); paw(s, [-0.74, 0.2, 0.68], [-0.62, -0.22, 0.72], 0.1); }, 0.026);
};

const Z = { place: 'Stubenring 1', artist: 'unknown', year: '1913', y: 35.15, fixed: true, photo: 'stubenring-putti' };
const about = 'One of the four groups of bronze children who play soldier with captured arms on the roof edge of the former War Ministry.';
const W = (id: string, name: string, x: number, z: number, facing: number, build: Work['build']): Work => ({ ...Z, id: `stubenring-putto-${id}`, name, about, x, z, facing, build } as Work);
export default works(
  W('hut', 'Child with a sword and a cuirass', 961.01, -458.22, 280.2, hut),
  W('helm', 'Child on a shield and little trumpeter', 958.78, -445.82, 280.2, helm),
  W('pike', 'Child with a pike and little wreath bearer', 951.46, -404.56, 279.8, pike),
  W('rad', 'Child at a cannon’s wheel', 949.32, -392.14, 279.8, rad),
);

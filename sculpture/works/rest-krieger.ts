import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { D2R, SIDES, TAU, turnTo } from './park-lib.ts';
import { crisp, figure, headOf, sandals, strand, type Fig } from './museum-lib.ts';
import { throwOver as over } from './rest-lib.ts';

/** Four Roman warriors sitting on the halves of the broken gables over the two portals of the former War Ministry (1909-13), larger than life; limestone. Origin on the crown of the half gable; the outer leg hangs down over its curve. */
const K = 1.45;
const throwOver = (s: Sculpt, cols: V3[][], o: Parameters<typeof over>[2], cell = 0.014) => over(s, cols[0].map((_, i) => cols.map((c) => c[i])), o, cell);
type Opt = Parameters<typeof figure>[2];
interface Pose { ry: number; p: V3; kneeR: V3; footR: V3; kneeL: V3; footL: V3; handR: V3; elbowR: V3; handL: V3; elbowL: V3; more: Opt; dress: (c: Fig, P: (v: V3) => V3) => void }

/** tunic over the thighs: from the waist to its hem above the knees, sagging between them */
function lapCloth(c: Fig, q: { to?: number; seed?: number } = {}) {
  const { s, j, T } = c, to = q.to ?? 0.74, hipL = T(0.09, -0.03, 0.02), hipR = T(-0.09, -0.03, 0.02), row = (t: number): V3[] => {
    const l = lerp(hipL, j.kneeL, t), r = lerp(hipR, j.kneeR, t), g = 0.108 - 0.01 * t, nl = norm([1, -0.15, 0.1]), nr = norm([-1, -0.15, 0.1]), low = 0.055 + 0.07 * t, m = lerp(l, r, 0.5);
    return [add(add(r, mul(nr, g * 0.95)), [0, -low, 0]), add(add(r, mul(nr, g * 0.75)), [0, g * 0.62, 0.02]), add(r, [0.015, g, 0.03]), add(m, [0, 0.055 - 0.1 * t, 0.04]), add(l, [-0.015, g, 0.03]), add(add(l, mul(nl, g * 0.75)), [0, g * 0.62, 0.02]), add(add(l, mul(nl, g * 0.95)), [0, -low, 0])];
  };
  over(s, [[T(-0.165, 0.03, 0.02), T(-0.13, 0.03, 0.1), T(-0.07, 0.02, 0.145), T(0, 0.02, 0.15), T(0.07, 0.02, 0.145), T(0.13, 0.03, 0.1), T(0.165, 0.03, 0.02)], row(0.2), row(0.42), row(to)], { folds: 9, amp: 0.02, thick: 0.028, top: 0.35, hem: 0.02, clear: 0.006, seed: q.seed ?? 3 }, 0.0125);
}
/** beaten cuirass: broad trunk, breast and belly drawn by grooves, rims, tongues on the shoulders and below the belt */
function armour(c: Fig) {
  const { s, j, T, F } = c;
  s.ell(T(0, 0.15, 0.012), [0.162, 0.19, 0.126], { k: 0.05 }); s.ell(T(0, 0.36, 0.0), [0.182, 0.14, 0.132], { k: 0.05 }); s.ell(T(0, 0.0, 0.01), [0.166, 0.1, 0.135], { k: 0.03 });
  for (const e of SIDES) s.ell(F(e * 0.08, 0.375, -0.042), [0.098, 0.072, 0.056], { k: 0.03 });
  const line = (p: V3[], w = 0.0095, k = 0.018) => { const l = spline(p, 3); s.tube(l, l.map((_, i) => w * (0.4 + 0.6 * Math.sin((i / (l.length - 1)) * Math.PI))), { cut: true, k }); };
  line([F(0, 0.44, 0.003), F(0, 0.36, 0.003), F(0, 0.2, 0.003), F(0, 0.06, 0.003)], 0.011);
  for (const e of SIDES) {
    line([F(e * 0.004, 0.325, 0.002), F(e * 0.045, 0.298, 0.002), F(e * 0.1, 0.3, 0.002), F(e * 0.145, 0.34, 0.002)], 0.012);
    line([F(e * 0.082, 0.29, 0.002), F(e * 0.088, 0.2, 0.002), F(e * 0.076, 0.1, 0.002), F(e * 0.04, 0.035, 0.002)], 0.0095);
    for (const y of [0.24, 0.18]) line([F(e * 0.004, y - 0.006, 0.002), F(e * 0.045, y - 0.002, 0.002), F(e * 0.08, y + 0.01, 0.002)], 0.008);
  }
  crisp(s, 0.011, () => {
    strand(s, [T(-0.1, 0.55, -0.01), F(-0.075, 0.485, 0.008), F(0, 0.45, 0.01), F(0.075, 0.485, 0.008), T(0.1, 0.55, -0.01)], 0.011, { k: 0.006 });
    s.tube(Array.from({ length: 33 }, (_, i): V3 => { const a = (i / 32) * TAU; return T(Math.sin(a) * 0.172, 0.05 - 0.05 * Math.max(0, Math.cos(a)) ** 2, Math.cos(a) * 0.142 + 0.01); }), 0.014, { k: 0.008 });
  });
  s.detail(() => {
    for (const [S, E] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]] as [V3, V3][]) {
      const n = norm(sub(E, S)), u = norm([n[1] * 0 - n[2] * 1, 0, n[0]].every((v) => Math.abs(v) < 1e-3) ? [1, 0, 0] : [-n[2], 0, n[0]]), v: V3 = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
      for (const [t, m, l, g] of [[0.085, 10, 0.085, 0.083], [0.03, 9, 0.085, 0.087]]) for (let i = 0; i < m; i++) { const a = ((i + (m % 2) * 0.5) / m) * TAU, d = add(mul(u, Math.cos(a)), mul(v, Math.sin(a))), P = (q: number, r: number) => add(add(S, mul(n, q)), mul(d, r)); s.tube([P(t, g - 0.006), P(t + l * 0.6, g + 0.006), P(t + l, g + 0.008)], [0.02, 0.024, 0.023], { k: 0.0035, squash: [d, 0.5] }); }
    }
  }, 0.0095 * s.scale, 0.8);
}
/** close helmet: brow rim, cheek pieces, neck guard, and a comb of horsehair on its bar; pushed back it shows its eye slits above the brow */
function helm(c: Fig, o: { h?: number; from?: number; to?: number; stalk?: number; pushed?: boolean } = {}) {
  const { s } = c, H = headOf(c), B: [V3, V3, V3] = [H.x, H.u, H.f], { h: q = 0.1, from = -0.62, to = 1.7, stalk = 0.03 } = o;
  s.detail(() => {
    s.ell(H(0, 0.055, -0.022), [0.099, 0.1, 0.119], { k: 0.004, basis: B }); s.ell(H(0, -0.045, -0.075), [0.086, 0.09, 0.06], { k: 0.03, basis: B });
    s.ell(H(0, -0.05, 0.105), [0.066, 0.1, 0.09], { k: 0.006, basis: B, cut: true });
    if (!o.pushed) strand(s, [H(-0.098, 0.03, 0.035), H(-0.066, 0.064, 0.085), H(0, 0.076, 0.112), H(0.066, 0.064, 0.085), H(0.098, 0.03, 0.035)], [0.009, 0.012, 0.013, 0.012, 0.009], { k: 0.005 });
    else s.sheet([-1, -0.55, 0, 0.55, 1].map((u) => [H(u * 0.1, 0.12, 0.03 + 0.045 * (1 - u * u)), H(u * 0.102, 0.085 + 0.02 * (1 - u * u), 0.07 + 0.07 * (1 - u * u)), H(u * 0.07, 0.05 + 0.02 * (1 - u * u), 0.115 + 0.075 * (1 - u * u))]), 0.016, { k: 0.008 });
    for (const e of SIDES) { s.sheet([[0.045, 0.02, 0.066], [-0.01, 0.022, 0.071], [-0.06, 0.03, 0.082], [-0.105, 0.045, 0.082]].map(([y, a, b], i) => [0, 0.5, 1].map((t) => H(e * (0.097 - 0.007 * i - 0.018 * t * (0.6 + 0.4 * i)), y, a - 0.02 + (b - a + 0.02) * t))), 0.012, { k: 0.005 }); }
    strand(s, [H(-0.08, -0.1, -0.09), H(0, -0.115, -0.13), H(0.08, -0.1, -0.09)], [0.014, 0.018, 0.014], { k: 0.008, squash: [H.u, 0.6] });
    const arc = (a: number, r: number, x = 0) => H(x, 0.055 + Math.cos(a) * r, -0.022 - Math.sin(a) * r * 1.08), n = 26;
    const R0 = 0.1 + stalk; s.tube(Array.from({ length: 13 }, (_, i) => arc(from + 0.1 + (i / 12) * (to - from - 0.2), 0.1 + stalk * 0.5)), stalk * 0.55 + 0.006, { k: 0.004 });
    s.sheet([0, 0.5, 1].map((t) => Array.from({ length: n + 1 }, (_, i) => arc(from + (i / n) * (to - from), R0 + q * t))), 0.034, { k: 0.003 });
    for (const e of SIDES) { for (let i = 0; i <= n; i++) { const a = from + ((i + 0.5) / (n + 1)) * (to - from); s.tube([arc(a, R0 + 0.008, e * 0.018), arc(a + 0.02, R0 + q * 0.6, e * 0.021), arc(a + 0.03, R0 + q + 0.006, e * 0.02)], [0.006, 0.0085, 0.007], { k: 0.003 }); } s.tube(Array.from({ length: 13 }, (_, i) => arc(from + (i / 12) * (to - from), R0 + 0.004, e * 0.017)), 0.008, { k: 0.003 }); }
  }, 0.0082 * s.scale, 0.8);
}
function warrior(s: Sculpt, o: Pose) {
  s.tone = '#d6cbb4'; s.nearTris = 34000; s.farTris = 1300;
  // the stone he sits on
  s.piece(() => { s.ell([0, -0.1, 0.0], [0.5, 0.13, 0.4], { k: 0.03 }); }, 0.045);
  const c0 = Math.cos(o.ry * D2R), e0 = Math.sin(o.ry * D2R), D = (v: V3): V3 => [v[0] * c0 - v[2] * e0, v[1], v[0] * e0 + v[2] * c0], P = (v: V3) => D(sub(v, [o.p[0], 0, o.p[2]]));
  s.at({ pos: [o.p[0] * K, 0, o.p[2] * K], ry: o.ry, scale: K }, () => figure(s, 0.022, {
    dress: 'nude', muscle: 1.1, girth: 1.08, hair: 'short', headScale: 1.08, level: 0, toes: 0, pelvis: [0, o.p[1], 0],
    kneeR: D(o.kneeR), footR: P(o.footR), kneeL: D(o.kneeL), footL: P(o.footL), handR: P(o.handR), elbowR: D(o.elbowR), handL: P(o.handL), elbowL: D(o.elbowL), ...o.more,
  }, (c) => {
    armour(c); lapCloth(c); sandals(c, 5);
    // soles
    for (const [F, Q] of [[c.j.footL, c.j.kneeL], [c.j.footR, c.j.kneeR]]) { const n = norm(sub(Q, F)); s.tube([add(F, [0, -0.045, -0.04]), add(F, [0, -0.052, 0.06])], 0.034, { k: 0.02, squash: [[0, 1, 0], 0.3] }); void n; }
    o.dress(c, P);
  }));
}
/** baldric from a shoulder to the hip on the other side */
const baldric = (c: Fig, e: number) => crisp(c.s, 0.01, () => { c.s.sheet([-1, 0, 1].map((q) => Array.from({ length: 13 }, (_, i): V3 => { const t = i / 12; return c.F(e * (-0.11 + 0.25 * t) + q * 0.013, 0.48 - 0.4 * t + q * e * 0.011, 0.012); })), 0.016, { k: 0.003 }); });
/** short sword along d with the hilt at the hand g */
function sword(s: Sculpt, g: V3, d0: V3, l: number, sheath = false) {
  const d = norm(d0), P = (t: number): V3 => add(g, mul(d, t)), x = norm([d[1], -d[0], 0.01]);
  s.detail(() => { s.tube([P(-0.055), P(0.05)], 0.016, { k: 0.003 }); s.ball(P(-0.075), 0.027, { k: 0.004 }); s.tube([add(P(0.06), mul(x, -0.06)), add(P(0.06), mul(x, 0.06))], 0.015, { k: 0.004 }); s.tube([P(0.06), P(l * 0.8), P(l)], [0.034, 0.03, 0.008], { k: 0.003, squash: [[0, 0, 1], sheath ? 0.6 : 0.35] }); }, 0.009 * s.scale, 0.8);
}
/** round or oval shield with raised rim and boss: centre, the way it faces, half axes */
function shield(s: Sculpt, c: V3, face: V3, a: number, b: number, up: V3 = [0, 1, 0]) {
  const t = turnTo(up, face); s.at({ pos: c, rx: t.rx, ry: t.ry, rz: t.rz }, () => s.detail(() => {
    const at = (u: number, w: number, d = 0): V3 => [Math.sin(w) * a * u, Math.cos(w) * b * u, 0.07 * (1 - u * u) + d], n = 24;
    for (const [u0, u1] of [[0, 0.35], [0.35, 0.7], [0.7, 1]]) void u0, u1;
    s.sheet([0, 0.25, 0.5, 0.75, 1].map((u) => Array.from({ length: n + 1 }, (_, i) => at(Math.max(u, 0.02), (i / n) * TAU))), 0.026, { k: 0.004 });
    s.tube(Array.from({ length: n + 1 }, (_, i) => at(0.97, (i / n) * TAU, 0.008)), 0.017, { k: 0.004 }); s.tube(Array.from({ length: n + 1 }, (_, i) => at(0.8, (i / n) * TAU, 0.006)), 0.009, { k: 0.004 });
    s.ell([0, 0, 0.075], [a * 0.22, a * 0.22, 0.03], { k: 0.008 });
    for (let i = 0; i < 12; i++) { const w = (i / 12) * TAU; s.tube(spline([at(0.3, w, 0.01), at(0.52, w + 0.18, 0.012), at(0.72, w - 0.05, 0.008)], 2), [0.007, 0.011, 0.012, 0.01, 0.006], { k: 0.005 }); }
  }, 0.0125 * s.scale, 0.8));
}
/** seen left of the portal: both legs over the outer side, fist with the hilt on the thigh, the shield standing at his left */
const young = (s: Sculpt, bearded: boolean) => warrior(s, {
  ry: -32, p: [-0.02, 0.13, -0.02], kneeR: [-0.9, 0.3, 0.3], footR: [-0.5, -0.26, 0.06], kneeL: [-0.7, 0.25, 0.8], footL: [-0.66, -0.36, 0.38],
  handR: [-0.34, 0.27, 0.3], elbowR: [-1, 0.1, -0.3], handL: bearded ? [0.27, 0.05, 0.16] : [0.2, 0.12, 0.27], elbowL: [1, 0.2, -0.4],
  more: { twist: 30, side: bearded ? -3 : 2, lean: bearded ? 6 : 1, head: bearded ? { yaw: 16, pitch: 12, tilt: 2 } : { yaw: 10, pitch: 5, tilt: 0 }, fistR: true, fistL: !bearded, beard: bearded ? 'short' : undefined, age: bearded ? 0.55 : 0.25, traits: { nose: 1.08, jaw: 1.06, brow: 1.05 }, ...(bearded ? { palmL: { palm: [0, -1, 0] as V3, dir: [0.2, -0.3, 1] as V3, curl: 0.35, spread: 0.3 } } : {}) },
  dress: (c, P) => {
    baldric(c, 1); helm(c, { h: 0.105 }); sword(s, add(c.j.gripR, [0, 0, 0]), P([-0.02, -1, 0.02]).map((v, i) => v - P([0, 0, 0])[i]) as V3, 0.32);
    if (!bearded) shield(s, P([0.4, 0.33, 0.16]), sub(P([1, 0.12, 0.5]), P([0, 0, 0])), 0.24, 0.37, [0.1, 1, 0]);
    // cloak off the left shoulder, down behind him to the gable
    throwOver(s, [[P([-0.12, 0.62, -0.12]), P([-0.16, 0.4, -0.2]), P([-0.18, 0.15, -0.22]), P([-0.2, -0.05, -0.2])], [P([0.1, 0.65, -0.13]), P([0.1, 0.4, -0.22]), P([0.1, 0.15, -0.24]), P([0.1, -0.05, -0.2])], [P([0.26, 0.63, -0.08]), P([0.34, 0.4, -0.12]), P([0.38, 0.12, -0.12]), P([0.42, -0.14, -0.1])], [P([0.3, 0.58, 0.02]), P([0.42, 0.42, -0.02]), P([0.5, 0.15, 0.0]), P([0.52, -0.1, 0.02])]], { folds: 8, amp: 0.032, thick: 0.034, seed: 7, top: 0.5 });
    strand(s, [c.T(0.05, 0.54, -0.06), add(c.j.shoulderL, [-0.02, 0.085, 0.03]), add(c.j.shoulderL, [0.07, 0.03, 0.07]), add(c.j.shoulderL, [0.1, -0.06, 0.0])], [0.02, 0.034, 0.034, 0.022], { k: 0.012, folds: { n: 4, amp: 0.006, twist: 3 } });
  },
});
/** older man under a lion's skin, the sword upright on his knee, the other leg drawn in */
const veteran = (s: Sculpt) => warrior(s, {
  ry: -6, p: [0, 0.13, -0.02], kneeR: [-1, 0.15, 0.45], footR: [-0.56, -0.42, 0.24], kneeL: [1, 0.12, 0.35], footL: [-0.02, 0.05, 0.36],
  handR: [-0.38, 0.4, 0.28], elbowR: [-1, -0.3, -0.2], holdR: [0, 1, -0.05], handL: [0.4, 0.07, 0.22], elbowL: [1, 0.1, -0.5], palmL: { palm: [0, -1, 0], dir: [0.4, -0.2, 0.9], curl: 0.4, spread: 0.25 },
  more: { twist: 4, side: 2, lean: 9, head: { yaw: -14, pitch: 10, tilt: -5 }, holdR: [0, 1, -0.05], gripRadius: 0.016, palmL: { palm: [0, -1, 0], dir: [0.4, -0.2, 0.9], curl: 0.4, spread: 0.25 }, age: 0.7, traits: { nose: 1.12, hook: 0.4, jaw: 1.1, brow: 1.2, frown: 0.4, hollow: 0.3 } },
  dress: (c, P) => {
    helm(c, { h: 0.075 }); sword(s, c.j.gripR, [0.02, -1, 0.02], 0.4);
    // skin of a lion about the shoulders, its paws crossed on the breast
    s.piece(() => { for (const e of SIDES) { strand(s, [c.T(0, 0.55, -0.09), add(e > 0 ? c.j.shoulderL : c.j.shoulderR, [0, 0.07, -0.02]), c.F(e * 0.13, 0.42, 0.02), c.F(e * 0.045, 0.37, 0.022)], [0.05, 0.06, 0.045, 0.03], { k: 0.02 }); for (let i = 0; i < 9; i++) { const a = add(e > 0 ? c.j.shoulderL : c.j.shoulderR, [e * (0.03 - 0.022 * i), 0.055 - 0.004 * i * i * 0.4, 0.03 + 0.012 * i]); s.tube([a, add(a, [e * 0.02, -0.05, 0.03]), add(a, [e * 0.015, -0.095, 0.02])], [0.014, 0.018, 0.005], { k: 0.006 }); } } s.ball(c.F(0, 0.36, 0.03), 0.034, { k: 0.012 }); }, 0.017);
    throwOver(s, [[P([-0.24, 0.6, -0.06]), P([-0.33, 0.4, -0.06]), P([-0.36, 0.15, -0.04]), P([-0.36, -0.06, 0.0])], [P([-0.08, 0.62, -0.13]), P([-0.12, 0.4, -0.2]), P([-0.12, 0.15, -0.22]), P([-0.12, -0.05, -0.2])], [P([0.12, 0.62, -0.13]), P([0.16, 0.4, -0.2]), P([0.18, 0.15, -0.22]), P([0.2, -0.05, -0.2])], [P([0.26, 0.6, -0.05]), P([0.4, 0.38, -0.05]), P([0.48, 0.14, 0.0]), P([0.52, -0.06, 0.04])]], { folds: 9, amp: 0.032, thick: 0.034, seed: 13, top: 0.5 });
  },
} as Pose);
/** right of the portal: helmet pushed up, arm along the round shield, the outer leg hanging */
const guard = (s: Sculpt) => warrior(s, {
  ry: 14, p: [0, 0.13, -0.02], kneeL: [0.9, 0.35, 0.5], footL: [0.68, -0.34, 0.34], kneeR: [-0.6, 0.15, 1], footR: [-0.16, -0.28, 0.26],
  handL: [0.6, 0.33, 0.24], elbowL: [0.5, -0.4, -0.6], handR: [-0.3, 0.12, 0.26], elbowR: [-1, 0.2, -0.4],
  more: { twist: -12, side: -3, lean: 3, head: { yaw: -46, pitch: 7, tilt: -3 }, fistR: true, fistL: true, age: 0.35, traits: { nose: 1.1, jaw: 1.05 } },
  dress: (c, P) => {
    // Corinthian helmet on the back of the head, tall crest over the brow
    helm(c, { h: 0.12, from: -1.05, to: 1.95, stalk: 0.03, pushed: true });
    sword(s, c.j.gripR, norm(sub(P([0.25, -0.42, 0.1]), P([0, 0, 0]))), 0.36, true);
    shield(s, P([0.52, 0.31, 0.12]), sub(P([-0.3, 0.0, -1]), P([0, 0, 0])), 0.275, 0.275);
    crisp(s, 0.01, () => { strand(s, [c.F(-0.1, 0.36, 0.01), c.F(0, 0.345, 0.014), c.F(0.1, 0.36, 0.01)], 0.011, { k: 0.004 }); });
    throwOver(s, [[P([-0.24, 0.62, -0.05]), P([-0.34, 0.42, -0.06]), P([-0.36, 0.16, -0.02]), P([-0.34, -0.06, 0.04])], [P([-0.08, 0.64, -0.13]), P([-0.12, 0.4, -0.2]), P([-0.14, 0.15, -0.22]), P([-0.14, -0.05, -0.2])], [P([0.12, 0.62, -0.13]), P([0.12, 0.4, -0.2]), P([0.12, 0.15, -0.2]), P([0.14, -0.05, -0.18])]], { folds: 7, amp: 0.032, thick: 0.034, seed: 21, top: 0.5 });
    strand(s, [c.T(-0.05, 0.55, -0.07), add(c.j.shoulderR, [0.02, 0.085, 0.02]), c.F(-0.11, 0.46, 0.014), c.F(0, 0.42, 0.018), c.F(0.1, 0.46, 0.014), add(c.j.shoulderL, [-0.02, 0.085, 0.02]), c.T(0.05, 0.55, -0.07)], [0.02, 0.032, 0.03, 0.026, 0.03, 0.032, 0.02], { k: 0.014, folds: { n: 4, amp: 0.006, twist: 4 } });
  },
});

const Z = { place: 'Stubenring 1', year: '1913', facing: 279.9, y: 10.27, fixed: true, photo: 'stubenring-krieger', about: 'One of the warriors on the broken gables over the portals of the former War Ministry.' };
export default works(
  { ...Z, id: 'stubenring-krieger-veteran', name: 'Seated warrior with a lion’s skin', x: 956.14, z: -438.39, build: veteran },
  { ...Z, id: 'stubenring-krieger-schild', name: 'Seated warrior with a round shield', x: 955.25, z: -433.27, build: guard },
  { ...Z, id: 'stubenring-krieger-bart', name: 'Seated warrior', x: 952.49, z: -417.51, build: (s) => young(s, true) },
  { ...Z, id: 'stubenring-krieger-jung', name: 'Seated warrior with an oval shield', x: 951.59, z: -412.39, build: (s) => young(s, false) },
);

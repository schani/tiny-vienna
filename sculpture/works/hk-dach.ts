import { works, type Work } from '../lib/work.ts';
import { add, bearing, coif, crisp, figure, hipCloth, lerp, mul, norm, spline, strand, sub, toes, headOf, stone, SIDES, type Fig, type Pose, type Sculpt, type V3 } from './alt-lib.ts';
import { bows, drops, fan, fold, gownL, hang, robe, swath, tubeCloth } from './alt-robe.ts';
import { cable, festoon, net } from '../ornament.ts';
import { lay } from './hk-lib.ts';

/** The two groups over the bays of the Chamber of Commerce, each at a golden globe. After "Wirtschaftskammer Wien Detail 2" (north) and "Detail 3" (south).
 * Local metres: x from the middle of the bay, y over the step, z from the front of the bay. */
const WHITE = '#dcd8cf', GOLD = 'gold', G = 1.6, C = 0.0225 * G ** 0.7;
type At = (px: number, py: number, z: number) => V3;
const NORTH: At = (px, py, z) => [(px - 802) * 0.0063, (703 - py) * 0.00695 - (z - 0.3) * 0.466, z], SOUTH: At = (px, py, z) => [(px - 920) * 0.00434, (598 - py) * 0.0053 - (z - 0.3) * 0.7, z];
const put = (s: Sculpt, at: At, o: V3, ry: number, pose: (U: At) => Pose, f: (c: Fig, U: At) => void) => {
  const a = (ry * Math.PI) / 180, U: At = (px, py, z) => { const [x, y, w] = sub(at(px, py, z), o); return [(x * Math.cos(a) - w * Math.sin(a)) / G, y / G, (x * Math.sin(a) + w * Math.cos(a)) / G]; };
  s.at({ pos: o, ry, scale: G }, () => figure(s, C, { dress: 'nude', ...pose(U) } as Pose, (c) => f(c, U)));
};
/** golden globe, raised meridians and circles, the axis leaning */
function globe(s: Sculpt, up = 0) {
  const r = 0.52; s.at({ pos: [0, 0.535 + up, 0.02], rz: 20, rx: 14 }, () => {
    const on = (la: number, lo: number, q: number): V3 => [Math.cos(la) * Math.sin(lo) * q, Math.sin(la) * q, Math.cos(la) * Math.cos(lo) * q], P = Math.PI;
    net(s, Array.from({ length: 25 }, (_, i) => Array.from({ length: 41 }, (_, j) => on((i / 24 - 0.5) * P, (j / 40) * 2 * P, r + 0.0025 * Math.sin(j * 1.9 + i) * Math.cos((i / 24 - 0.5) * P)))), { m: GOLD, front: null, far: true, ao: 1 });
    const line = (p: V3[]) => cable(s, p, 0.0075, { m: GOLD, n: 5, front: null, ao: 0.8 });
    for (let k = 0; k < 9; k++) line(Array.from({ length: 41 }, (_, j) => on((j / 40) * 2 * P, (k / 9) * P, r + 0.001))); for (let k = -3; k <= 3; k++) line(Array.from({ length: 41 }, (_, j) => on((k * P) / 8, (j / 40) * 2 * P, r + 0.001)));
  });
}
/** what the globe rests on: a fat laurel roll bound with ribbons */
function bundle(s: Sculpt) {
  festoon(s, spline([[-0.62, 0.09, 0.2], [-0.3, 0.12, 0.34], [0, 0.11, 0.37], [0.3, 0.12, 0.34], [0.62, 0.09, 0.2]], 8), 0.115, { leaf: 0.17, wide: 0.3, fruit: 0.16, m: WHITE, front: null });
  s.detail(() => { s.slab([0, 0.05, -0.05], [1.2, 0.12, 0.6], 0.03, { k: 0.02 }); for (const x of [-0.36, 0.34]) for (const e of [-0.035, 0.035]) s.tube([-0.3, 0.3, 0.9, 1.5, 2.1].map((a): V3 => [x + e, 0.115 - Math.cos(a) * 0.128, 0.33 + Math.sin(a) * 0.13]), 0.024, { k: 0.008 }); }, 0.016, 0.8);
}
/** garland from under the group over the edge of the wall, tied with a broad ribbon, its last bunch hanging: sg = side */
function garland(s: Sculpt, sg: number, y0: number) {
  const X = (x: number, y: number, z: number): V3 => [sg * x, y + y0, z];
  festoon(s, spline([X(1.3, 0.12, 0.38), X(1.5, 0.1, 0.5), X(1.72, -0.12, 0.54), X(1.98, -0.36, 0.54), X(2.3, -0.48, 0.52), X(2.6, -0.42, 0.46), X(2.82, -0.2, 0.36), X(3.0, 0.02, 0.27), X(3.15, 0.04, 0.2)], 6), (t) => 0.115 + 0.05 * Math.sin(Math.PI * t) - 0.02 * Math.max(0, t - 0.8) * 5, { leaf: 0.2, wide: 0.3, fruit: 0.2, m: WHITE, front: null });
  festoon(s, spline([X(3.6, 0.02, 0.16), X(3.72, 0.08, 0.22), X(3.77, -0.04, 0.29), X(3.77, -0.3, 0.3), X(3.76, -0.6, 0.3), X(3.75, -0.92, 0.28), X(3.75, -1.2, 0.24)], 6), (t) => 0.095 + 0.07 * Math.sin(Math.PI * Math.max(0, t - 0.25) / 0.75) - 0.045 * Math.max(0, t - 0.88) * 8, { leaf: 0.2, wide: 0.3, fruit: 0.16, m: WHITE, front: null });
  const w = (p: V3[], a: V3, b: V3, width: number[], seed: number) => swath(s, 0.026, p, a, b, width, { n: 1.6, amp: 0.014, seed, t: 0.014 });
  // knot round the garland, its ends, the band in two folds to the hanging bunch
  s.detail(() => { for (const e of [-0.06, 0.02]) s.tube([-0.6, 0.2, 1.0, 1.8, 2.6, 3.3].map((a): V3 => X(2.56 + e, -0.4 - Math.cos(a) * 0.175, 0.45 + Math.sin(a) * 0.17)), 0.036, { k: 0.012 }); s.ell(X(2.66, -0.22, 0.6), [0.08, 0.06, 0.05], { k: 0.02 }); s.ell(X(3.62, -0.42, 0.36), [0.06, 0.05, 0.045], { k: 0.02 }); }, 0.018, 0.8);
  w([X(2.54, -0.36, 0.62), X(2.52, -0.6, 0.63), X(2.55, -0.84, 0.56)], [1, 0, 0], [1, 0, 0.2], [0.09, 0.12, 0.15], 3); w([X(2.68, -0.36, 0.6), X(2.7, -0.55, 0.6), X(2.67, -0.74, 0.54)], [1, 0, 0], [1, 0, -0.3], [0.08, 0.1, 0.13], 5);
  w([X(2.64, -0.24, 0.6), X(2.8, -0.5, 0.52), X(3.08, -0.62, 0.42), X(3.4, -0.55, 0.36), X(3.62, -0.42, 0.37)], [0, 1, 0.3], [0, 1, 0.3], [0.08, 0.14, 0.15, 0.13, 0.07], 4); w([X(2.7, -0.22, 0.56), X(2.92, -0.36, 0.44), X(3.2, -0.44, 0.36), X(3.6, -0.4, 0.37)], [0, 1, 0.3], [0, 1, 0.3], [0.07, 0.1, 0.1, 0.06], 8);
  w([X(3.62, -0.4, 0.38), X(3.74, -0.33, 0.45), X(3.88, -0.24, 0.4)], [0, 1, 0], [0, 1, 0], [0.07, 0.12, 0.12], 6); w([X(3.6, -0.44, 0.36), X(3.57, -0.62, 0.32), X(3.6, -0.86, 0.26)], [1, 0, 0], [1, 0, 0.3], [0.07, 0.11, 0.14], 7);
}

export function north(s: Sculpt) {
  s.tone = WHITE; s.nearTris = 100000; s.farTris = 2600; globe(s); bundle(s); garland(s, -1, -0.06); garland(s, 1, -0.06);
  // Commerce at rest: spindle in the right hand, the left on the globe
  put(s, NORTH, [-0.98, 0, 0.0], -8, (U) => ({ female: true, hair: 'bun', headScale: 1.06, lean: -1, side: 3, twist: 6, neck: 0.04, head: { yaw: 6, pitch: 2, tilt: -3 }, traits: { nose: 1.0, hollow: -0.3, lips: 1.05 }, pelvis: [0.05, 0.46, -0.08], footR: [-0.62, 0.05, 0.3], kneeR: [0.15, 0.9, 0.8], footL: [-0.2, 0.06, 0.4], kneeL: [0.3, 1, 0.7], toes: 10, muscle: 0.2,
    handL: U(772, 538, 0.18), elbowL: [0.7, -0.6, -0.2], palmL: { palm: [0.1, -0.95, 0.1], dir: [0.75, -0.55, 0.45], curl: 0.45 }, handR: U(556, 546, 0.32), elbowR: [-0.4, -1, -0.4], holdR: [-0.42, 0.9, 0.05], gripRadius: 0.018 }), (c) => {
    const { j, T } = c, P = j.pelvis; coif(c, { vol: 1 }); toes(c, { toe: 10 });
    // spindle with its yarn
    crisp(s, 0.008, () => { const g = j.gripR, u = norm([-0.42, 0.9, 0.05] as V3); s.tube([add(g, mul(u, -0.2)), add(g, mul(u, 0.34))], 0.013, { k: 0.002 }); for (let i = 0; i < 9; i++) { const t = 0.07 + i * 0.026, r = 0.046 * Math.sin((Math.PI * (i + 1.3)) / 11); s.tube(Array.from({ length: 9 }, (_, k): V3 => { const a = (k / 8) * Math.PI * 2, x = norm(sub([1, 0, 0], mul(u, u[0]))), z: V3 = [u[1] * x[2] - u[2] * x[1], u[2] * x[0] - u[0] * x[2], u[0] * x[1] - u[1] * x[0]]; return add(add(g, mul(u, t + 0.02 * (k / 8))), add(mul(x, Math.cos(a) * r), mul(z, Math.sin(a) * r))); }), 0.014, { k: 0.006 }); } s.ball(add(g, mul(u, 0.35)), 0.02, { k: 0.004 }); });
    // gown: girded crosswise under the breast, broad folds over the legs, train to her right
    robe(s, C, { cell: 0.55, prof: [[P[1] + 0.46, 0.13, 0.085, 0, -0.01], [P[1] + 0.42, 0.172, 0.115, 0, 0.0], [P[1] + 0.35, 0.166, 0.13, 0, 0.012], [P[1] + 0.2, 0.135, 0.118, 0, 0.0], [P[1] + 0.08, 0.17, 0.145], [P[1] - 0.06, 0.2, 0.18]], bumps: [[-25, P[1] + 0.33, 0.055, 0.055, 0.024], [25, P[1] + 0.33, 0.055, 0.055, 0.024]],
      layers: [{ folds: [...bows([-50, P[1] + 0.44], [50, P[1] + 0.44], 2, { sag: 0.05, gap: 0.03, w: 0.014, h: 0.01, seed: 3 }), fold([[-52, P[1] + 0.42], [-10, P[1] + 0.27], [10, P[1] + 0.22]], 0.02, 0.022, [1, 1]), fold([[52, P[1] + 0.42], [10, P[1] + 0.27], [-10, P[1] + 0.22]], 0.02, 0.022, [1, 1]), ...drops(-170, 170, 22, P[1] + 0.26, P[1] - 0.05, { w: 0.018, h: 0.016, seed: 5 }), ...drops(-170, 170, 15, P[1] + 0.44, P[1] + 0.26, { w: 0.018, h: 0.013, seed: 8 })] }] } as Parameters<typeof robe>[2]);
    for (const e of SIDES) tubeCloth(s, C, e > 0 ? j.shoulderL : j.shoulderR, e > 0 ? j.elbowL : j.elbowR, e > 0 ? j.handL : j.handR, { r: [0.066, 0.078, 0.08], amp: 0.012, seed: 4 + e, to: e > 0 ? 0.03 : 0.02 });
    for (const e of SIDES) { const S = e > 0 ? j.shoulderL : j.shoulderR; swath(s, C, [add(P, [e * 0.075, 0.37, 0.13]), add(S, [-e * 0.05, 0.0, 0.085]), add(S, [-e * 0.045, 0.062, 0.0]), add(S, [-e * 0.06, -0.02, -0.09])], [1, 0, 0], [1, 0, 0], [0.1, 0.09, 0.075, 0.09], { n: 2.2, amp: 0.009, seed: 6 + e, t: 0.01 }); }
    tubeCloth(s, C, add(P, [0.09, 0.0, 0.02]), j.kneeL, j.footL, { r: [0.13, 0.108, 0.115], amp: 0.017, long: 11, twist: 1.2, seed: 6, to: 0.9 }); tubeCloth(s, C, add(P, [-0.08, 0.0, 0.02]), j.kneeR, j.footR, { r: [0.135, 0.11, 0.11], amp: 0.017, long: 11, twist: 0.9, seed: 9, to: 0.88 });
    lay(s, C, [add(P, [0.13, 0.08, 0.14]), add(j.kneeL, [-0.03, 0.09, -0.06]), add(j.kneeL, [0.02, -0.04, 0.12]), add(lerp(j.kneeL, j.footL, 0.55), [0.03, 0, 0.12]), add(j.footL, [0.09, 0.02, 0.05])], [add(P, [-0.13, 0.08, 0.13]), add(j.kneeR, [0.06, 0.1, -0.05]), add(j.kneeR, [0.07, -0.02, 0.09]), add(lerp(j.kneeR, j.footR, 0.6), [0.09, 0.0, 0.1]), add(j.footR, [0.12, 0.0, 0.1])], 7, 0.031, 4, { ends: [0.4, 0.8], out: [0, 0.6, 1] });
    lay(s, C, [add(P, [0.2, 0.05, 0.02]), add(j.kneeL, [0.11, 0.02, -0.12]), add(j.kneeL, [0.11, -0.16, 0.0]), add(j.footL, [0.16, 0.02, -0.04])], [add(P, [0.24, -0.02, -0.08]), add(P, [0.26, -0.12, 0.12]), add(P, [0.27, -0.3, 0.2]), add(P, [0.3, -0.44, 0.25])], 4, 0.022, 8, { ends: [0.3, 0.8], out: [0.9, 0.1, 0.45] });
    lay(s, C, [add(P, [-0.18, 0.02, 0.0]), add(j.kneeR, [-0.12, 0.04, -0.04]), add(lerp(j.kneeR, j.footR, 0.5), [-0.12, 0.03, 0.0]), add(j.footR, [-0.02, 0.03, -0.04])], [add(P, [-0.22, -0.12, -0.05]), add(P, [-0.36, -0.2, 0.06]), add(P, [-0.5, -0.34, 0.1]), add(P, [-0.66, -0.42, 0.1])], 4, 0.03, 12, { ends: [0.5, 0.9], out: [-0.55, 0.45, 0.7] });
    stone(s, add(P, [0.02, -0.24, -0.08]), [0.32, 0.2, 0.24], 5); void T;
  });
  // Mercury
  put(s, NORTH, [0.93, 0, -0.02], 6, (U) => ({ hair: 'short', headScale: 0.98, side: 5, twist: 8, lean: 2, muscle: 1, girth: 0.94, head: { yaw: 48, pitch: 2, tilt: 3 }, traits: { nose: 1.1, chin: 1.05, hollow: 0.1 }, pelvis: [0.01, 1.03, 0], footR: [-0.05, 0.16, 0.12], footL: [0.27, 0.2, -0.1], kneeR: [-0.15, 0, 1], kneeL: [0.35, 0, 1], toes: 24,
    handL: [0.03, 1.36, 0.22], elbowL: [1, -0.05, 0.1], palmL: { palm: [-0.2, -0.2, -0.95], dir: [-0.95, 0.1, 0.1], curl: 0.6 }, handR: [-0.3, 0.93, 0.1], elbowR: [-1, -0.2, -0.5], holdR: [-0.3, 0.93, 0.12], gripRadius: 0.018 }), (c) => {
    const { j } = c, H = headOf(c), P = j.pelvis; toes(c, { toe: 24 });
    // petasos: shallow crown, brim turned down over the brow, wings
    crisp(s, 0.009, () => { s.shape((x, y, z) => { const o = j.head, d: V3 = [x - o[0], y - o[1], z - o[2]], X = d[0] * H.x[0] + d[1] * H.x[1] + d[2] * H.x[2], Y = d[0] * H.u[0] + d[1] * H.u[1] + d[2] * H.u[2] - 0.072 - 0.12 * (d[0] * H.f[0] + d[1] * H.f[1] + d[2] * H.f[2]), Z = d[0] * H.f[0] + d[1] * H.f[1] + d[2] * H.f[2] + 0.02, r = Math.hypot(X, Z * 0.92); const cap = Math.max(Math.hypot(X / 0.098, Y / 0.082, Z / 0.112) - 1, -(Y + 0.01) * 10) * 0.08, brim = Math.max(Math.abs(Y - 0.012 + r * r * 0.9 - 0.02) - 0.006, r - 0.128); return Math.min(cap, brim) * 0.75; }, H(0, 0.1, -0.02), 0.21, { k: 0.004 });
      for (const e of SIDES) for (let i = 0; i < 6; i++) { const a = 0.35 + i * 0.2; s.tube([H(e * 0.1, 0.085, 0.03 - i * 0.014), H(e * (0.135 - 0.002 * i), 0.09 + 0.006 * i, -0.01 - 0.02 * i), H(e * (0.148 - 0.004 * i), 0.093 + 0.009 * i, -0.03 - 0.022 * i)], [0.013, 0.018, 0.013], { k: 0.005 }); } });
    // caduceus along the arm
    crisp(s, 0.008, () => { const g = j.gripR, u = norm([-0.3, 0.93, 0.12] as V3), x = norm(sub([1, 0, 0], mul(u, u[0]))), q = (t: number, a: number, z = 0): V3 => add(add(g, mul(u, t)), add(mul(x, a), [0, 0, z])); s.tube([q(-0.1, 0), q(0.57, 0)], 0.012, { k: 0.002 }); for (const e of [-1, 1]) s.tube(Array.from({ length: 19 }, (_, i) => { const t = i / 18; return q(0.14 + t * 0.4, e * (0.02 + 0.045 * t) * Math.sin(t * Math.PI * 3.1 + 0.2) + 0, 0.022 * Math.cos(t * Math.PI * 3.1) * e); }), Array.from({ length: 19 }, (_, i) => 0.009 + 0.006 * Math.sin((i / 18) * Math.PI)), { k: 0.002 });
      for (const e of [-1, 1]) for (let i = 0; i < 5; i++) s.tube([q(0.545, e * 0.012), q(0.575 + 0.012 * i, e * (0.05 + 0.006 * i)), q(0.55 + 0.032 * i, e * (0.1 + 0.02 * i))], [0.01, 0.015, 0.005], { k: 0.004 }); s.ball(q(0.59, 0), 0.02, { k: 0.004 }); });
    // cloth: band across the breast, rolled round the hips, end blown out behind the arm
    const V = (x: number, y: number, z: number): V3 => add(P, [x, y, z]);
    swath(s, C, [V(0.1, 0.52, -0.04), V(0.08, 0.49, 0.07), V(0.0, 0.38, 0.16), V(-0.09, 0.27, 0.17), V(-0.17, 0.14, 0.13), V(-0.17, 0.04, 0.12)], [0.8, 0.5, 0], [1, 0.3, 0.2], [0.05, 0.06, 0.075, 0.13, 0.17, 0.15], { n: 2.2, amp: 0.013, seed: 4, t: 0.012 });
    swath(s, C, [V(-0.19, 0.08, 0.02), V(-0.17, 0.05, 0.12), V(-0.07, -0.02, 0.18), V(0.05, -0.08, 0.185), V(0.13, -0.11, 0.13)], [0.3, 1, 0], [0.5, 1, 0], [0.16, 0.2, 0.2, 0.17, 0.1], { n: 2.8, amp: 0.018, seed: 2, t: 0.014 });
    lay(s, C, [V(-0.2, 0.05, 0.05), V(-0.19, -0.12, 0.1), V(-0.17, -0.3, 0.1)], [V(0.08, -0.08, 0.17), V(0.0, -0.17, 0.18), V(-0.08, -0.27, 0.16)], 5, 0.02, 3, { ends: [0.5, 0.8], out: [-0.3, 0, 1] });
    hipCloth; swath(s, C, [V(-0.2, 0.2, -0.08), V(-0.33, 0.1, -0.12), V(-0.5, -0.02, -0.14), V(-0.6, -0.12, -0.12)], [0.4, 1, 0], [0.45, 1, 0.3], [0.22, 0.32, 0.32, 0.22], { n: 2.2, amp: 0.03, seed: 7, t: 0.014 });
    hang(s, C, V(-0.2, 0.02, 0.06), { len: 0.4, w: 0.12, w1: 0.2, n: 2.6, amp: 0.03, seed: 5, slant: -0.3, ry: -20 }); c.s.ell(add(P, [0.0, -0.1, 0.11]), [0.05, 0.06, 0.035], { k: 0.03 });
    swath(s, C, [V(-0.12, 0.06, -0.14), V(-0.14, -0.3, -0.18), V(-0.14, -0.62, -0.18), V(-0.14, -0.94, -0.16)], [1, 0, 0], [1, 0, 0], [0.18, 0.2, 0.2, 0.24], { n: 3, amp: 0.028, seed: 9, t: 0.014 });
  });
  // goods at his feet: tied sack, pineapple, grapes, apples and leaves
  const M = NORTH; s.detail(() => {
    s.ell(M(985, 640, -0.1), [0.3, 0.23, 0.2], { k: 0.04 }); s.tube([M(1000, 600, -0.1), M(1010, 583, -0.08), M(1018, 572, -0.06)], [0.12, 0.06, 0.09], { k: 0.02 }); for (let i = 0; i < 9; i++) { const a = i * 0.7; s.tube([add(M(1010, 583, -0.08), [Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05]), add(M(990, 625, -0.1), [Math.cos(a) * 0.27, 0.02, Math.sin(a) * 0.19]), add(M(985, 660, -0.1), [Math.cos(a) * 0.3, -0.06, Math.sin(a) * 0.21])], [0.014, 0.02, 0.012], { k: 0.012 }); }
    s.ell(M(950, 602, 0.02), [0.09, 0.13, 0.09], { k: 0.012 }); for (let i = 0; i < 46; i++) { const y = 1 - (2 * (i + 0.5)) / 46, a = i * 2.4, h = Math.sqrt(1 - y * y); s.ball(add(M(950, 602, 0.02), [Math.cos(a) * h * 0.092, y * 0.132, Math.sin(a) * h * 0.092]), 0.02, { k: 0.005 }); } for (let i = 0; i < 9; i++) { const a = i * 0.7; s.tube([M(950, 588, 0.02), add(M(951, 572, 0.02), [Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05]), add(M(951, 560, 0.02), [Math.cos(a) * 0.12, 0, Math.sin(a) * 0.1])], [0.015, 0.02, 0.006], { k: 0.006 }); }
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.13 * Math.sqrt(i / 26); s.ball(add(M(962, 650, 0.12), [Math.cos(a) * r, Math.sin(a) * r * 1.2, 0.04 * Math.cos(r * 9)]), 0.034, { k: 0.006 }); } s.ball(M(990, 668, 0.14), 0.085, { k: 0.008 }); s.ball(M(1012, 676, 0.06), 0.08, { k: 0.008 }); s.ball(M(972, 682, 0.2), 0.07, { k: 0.008 });
    s.slab(M(965, 698, 0.05), [0.95, 0.14, 0.46], 0.03, { k: 0.03 });
  }, 0.018, 0.75);
}

export function south(s: Sculpt) {
  s.tone = WHITE; s.nearTris = 100000; s.farTris = 2600; globe(s, 0.06); bundle(s); garland(s, -1, -0.06); garland(s, 1, -0.06);
  // tall woman, hand on the hip, the mantle over the left shoulder; she lays the left hand on the globe
  put(s, SOUTH, [-0.82, 0, 0.0], 0, () => ({ female: true, hair: 'bun', headScale: 1.02, side: 13, twist: -6, head: { yaw: -34, pitch: 4, tilt: 3 }, traits: { nose: 1.1, hollow: -0.2, chin: 1.05 }, pelvis: [0.02, 0.96, 0], footR: [-0.13, 0.07, 0.0], footL: [0.12, 0.07, 0.14], kneeL: [0.25, 0, 1], toes: 16, muscle: 0.2,
    handR: [-0.27, 1.0, 0.1], elbowR: [-1, 0.2, -0.7], palmR: { palm: [0.8, 0, 0.3], dir: [-0.1, -0.9, 0.5], curl: 0.6 }, handL: [0.45, 0.77, 0.1], elbowL: [0.7, -0.2, -0.5], palmL: { palm: [0.1, -0.95, 0], dir: [0.6, -0.5, 0.6], curl: 0.4 } }), (c) => {
    const { j } = c, H = headOf(c), P = j.pelvis; coif(c, { vol: 1.15, band: true }); toes(c, { toe: 16 });
    // locks down the neck
    crisp(s, 0.009, () => { for (let i = 0; i < 8; i++) { const a = 1.6 + i * 0.36, e = (r: number, y: number, q: number): V3 => H(Math.sin(a + q) * 0.1 * r, y, Math.cos(a + q) * 0.115 * r - 0.012); strand(s, [e(1.0, 0.03, 0), e(1.12, -0.05, 0.1), e(1.02, -0.13, -0.1), e(1.12, -0.22, 0.08), e(1.05, -0.3, 0)], [0.018, 0.026, 0.024, 0.02, 0.006], { k: 0.006 }); } });
    robe(s, C, { cell: 0.55, prof: [[1.46, 0.12, 0.085, 0.105, -0.01], [1.42, 0.172, 0.112, 0.1], [1.34, 0.17, 0.132, 0.085, 0.012], [1.2, 0.142, 0.12, 0.055], [1.1, 0.165, 0.135, 0.035], [0.96, 0.208, 0.168], [0.6, 0.215, 0.185, 0, 0.03], [0.3, 0.225, 0.2, 0, 0.045], [0.03, 0.255, 0.225, 0.0, 0.05]], hem: 0.03, bumps: [[-25, 1.325, 0.055, 0.055, 0.026], [25, 1.325, 0.055, 0.055, 0.026], [28, 0.56, 0.1, 0.22, 0.05]],
      layers: [{ folds: [...drops(-175, -20, 7, 1.1, 0.03, { w: 0.045, h: 0.05, seed: 7, out: 0.1, lean: -4 }), ...drops(45, 180, 6, 1.1, 0.03, { w: 0.045, h: 0.05, seed: 9 }), ...drops(-175, 175, 15, 1.1, 0.75, { w: 0.02, h: 0.018, seed: 2, ends: [1, 0.1] }), fold([[-6, 1.08], [-10, 0.7], [-4, 0.35], [6, 0.03]], 0.05, 0.06, [0.2, 1]), fold([[30, 0.95], [6, 0.75], [2, 0.4], [16, 0.03]], 0.03, 0.035, [0.1, 1]), fold([[52, 0.8], [44, 0.45], [40, 0.03]], 0.03, 0.03, [0.1, 1])] }, { folds: [...bows([-55, 1.41], [55, 1.41], 2, { sag: 0.04, gap: 0.03, w: 0.014, h: 0.01, seed: 3 }), ...drops(-160, 160, 15, 1.31, 1.14, { w: 0.016, h: 0.013, seed: 4 })] }] } as Parameters<typeof robe>[2]);
    crisp(s, 0.01, () => s.tube(Array.from({ length: 25 }, (_, i): V3 => { const a = (i / 24) * Math.PI * 2; return add(P, [0.03 + Math.sin(a) * 0.162, 0.165 - 0.012 * Math.cos(a) - 0.03 * Math.sin(a), Math.cos(a) * 0.137]); }), 0.017, { k: 0.004 }));
    tubeCloth(s, C, j.shoulderR, j.elbowR, j.handR, { r: [0.078, 0.08, 0.075], amp: 0.012, seed: 4, to: 0.03 });
    // mantle: gathered in the right hand, down her right side; over the left shoulder and arm to the ground
    hang(s, C, add(j.handR, [-0.01, 0.0, 0.05]), { len: 0.66, w: 0.13, w1: 0.3, n: 3, amp: 0.034, seed: 5, slant: 0.35, ry: -25 }); lay(s, C, [add(j.handR, [0.0, 0.02, 0.0]), add(P, [-0.3, -0.3, 0]), add(P, [-0.29, -0.62, 0]), add(P, [-0.29, -0.93, 0.02])], [add(P, [-0.16, 0.05, 0.05]), add(P, [-0.13, -0.32, 0.19]), add(P, [-0.13, -0.62, 0.22]), add(P, [-0.14, -0.93, 0.25])], 5, 0.028, 3, { ends: [0.5, 1], out: [-0.7, 0, 0.7] });
    const S = j.shoulderL, E = j.elbowL; swath(s, C, [add(S, [-0.08, 0.05, -0.12]), add(S, [-0.02, 0.075, -0.0]), add(S, [0.02, -0.02, 0.1]), add(lerp(S, E, 0.6), [0.0, 0, 0.1]), add(E, [-0.02, -0.12, 0.12])], [1, 0.1, 0], [1, 0, 0.1], [0.14, 0.17, 0.19, 0.18, 0.17], { n: 2.6, amp: 0.013, seed: 6, t: 0.014 });
    lay(s, C, [add(S, [-0.12, 0.0, 0.08]), add(P, [0.16, 0.28, 0.14]), add(P, [0.19, 0.06, 0.12]), add(P, [0.2, -0.25, 0.06])], [add(S, [0.09, -0.02, 0.02]), add(E, [0.07, 0.03, 0.02]), add(E, [0.07, -0.16, 0.0]), add(P, [0.36, -0.3, -0.12])], 5, 0.022, 9, { ends: [0.6, 0.6], out: [0.4, 0, 0.9] });
    swath(s, C, [add(S, [-0.02, 0.03, -0.12]), add(P, [0.18, 0.1, -0.18]), add(P, [0.2, -0.4, -0.2]), add(P, [0.2, -0.95, -0.2])], [1, 0, 0], [1, 0, 0], [0.24, 0.34, 0.36, 0.4], { n: 4, amp: 0.03, seed: 11, t: 0.014 });
  });
  // youth of the trades, leaning back beside the globe: hammer in the right hand, a wheel in the left
  put(s, SOUTH, [0.92, 0, -0.04], 14, () => ({ hair: 'curly', headScale: 1.02, muscle: 0.85, girth: 0.92, side: 5, twist: -6, lean: -5, head: { yaw: -10, pitch: 4, tilt: 14 }, traits: { nose: 1.0, hollow: -0.3 }, pelvis: [-0.02, 0.3, -0.06], footL: [0.76, 0.11, 0.26], kneeL: [0.1, 1, 0.5], footR: [0.04, 0.07, 0.36], kneeR: [-0.9, 0.55, 0.7], toes: 10,
    handR: [-0.38, 0.8, 0.02], elbowR: [-0.4, -1, -0.5], holdR: [0.05, 1, 0.05], gripRadius: 0.018, handL: [0.44, 0.56, 0.08], elbowL: [0.7, 0.6, -0.2], palmL: { palm: [-0.5, -0.8, 0.2], dir: [0.5, -0.8, 0.3], curl: 0.75 } }), (c) => {
    const { j } = c, P = j.pelvis; toes(c, { toe: 10 });
    crisp(s, 0.009, () => { const g = j.gripR; s.tube([add(g, [0, -0.36, -0.02]), add(g, [0.0, 0.09, 0.005])], 0.016, { k: 0.003 }); s.slab(add(g, [0.02, -0.4, -0.02]), [0.2, 0.085, 0.085], 0.01, { k: 0.004 });
      const w = add(j.gripL, [0.02, -0.075, 0.01]); s.at({ pos: w, rx: 8, ry: -10, rz: 0 }, () => { s.ring([0, 0, 0], 0.1, 0.02, [0, 0, 1], { k: 0.004 }); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; s.ball([Math.cos(a) * 0.122, Math.sin(a) * 0.122, 0], 0.013, { k: 0.004 }); } s.tube([[-0.1, 0, 0], [0.1, 0, 0]], 0.01, { k: 0.004 }); s.tube([[0, -0.1, 0], [0, 0.1, 0]], 0.01, { k: 0.004 }); s.ball([0, 0, 0], 0.028, { k: 0.006 }); }); });
    // wreath in the hair
    const H = headOf(c); crisp(s, 0.008, () => { for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, p = H(Math.sin(a) * 0.1, 0.084 - 0.018 * Math.cos(a), Math.cos(a) * 0.114 - 0.012), q = H(Math.sin(a + 0.3) * 0.118, 0.1 - 0.018 * Math.cos(a), Math.cos(a + 0.3) * 0.146 - 0.012); s.tube([p, lerp(p, q, 0.5), q], [0.009, 0.017, 0.004], { k: 0.003 }); } });
    // cloth from behind the globe over the hip, spread under him
    swath(s, C, [[-0.34, 0.72, -0.14], [-0.25, 0.54, -0.02], [-0.16, 0.41, 0.12], [-0.03, 0.37, 0.18], [0.09, 0.34, 0.17]], [0.5, 1, 0.2], [0.6, 1, 0.2], [0.22, 0.22, 0.17, 0.14, 0.1], { n: 2.6, amp: 0.018, seed: 5, t: 0.014 });
    hang(s, C, add(P, [0.06, 0.02, 0.17]), { len: 0.2, w: 0.2, w1: 0.34, n: 3, amp: 0.032, seed: 4, slant: 0.2 });
    lay(s, C, [add(P, [-0.24, 0.02, 0.02]), add(P, [-0.2, -0.05, 0.22]), add(P, [-0.1, -0.26, 0.36])], [add(P, [0.26, 0.0, 0.02]), add(P, [0.34, -0.09, 0.16]), add(P, [0.4, -0.27, 0.22])], 9, 0.022, 7, { ends: [0.5, 1], out: [0, 1, 0.5] });
    stone(s, add(P, [0.04, -0.17, -0.06]), [0.36, 0.19, 0.24], 3);
  });
}
void fan;
const work = (id: string, name: string, about: string, x: number, z: number, yaw: number, build: Work['build']): Work => ({ id, name, place: 'Stubenring 8-10', artist: 'not established', year: '1907', about, x, z, y: 28.8, facing: bearing(yaw), photo: 'handelskammer-figuren', fixed: true, build });
export default works(
  work('handelskammer-dach-nord', 'Commerce with a spindle, and Mercury', 'Group over the northern bay of the Chamber of Commerce: a seated woman with a spindle and Mercury with staff and winged hat at a golden globe, garlands to both sides.', 895.58, -404.905, 80.2, north),
  work('handelskammer-dach-sued', 'Woman with a mantle, and a youth of the trades', 'Group over the southern bay of the Chamber of Commerce: a tall woman lays her hand on the golden globe, beside it a youth with hammer and wheel leans back.', 889.635, -371.095, 79.9, south),
);

import { works } from '../lib/work.ts';
import { SIDES, TAU, add, bearing, bosom, chiton, cloth, crisp, figure, folds, helm, lerp, mul, norm, place, rock, sash, scroll, shawl, skirt, spearhead, spline, staff, thighs, tresses, val, type Fig, type Pose, type Sculpt, type V3 } from './uni-lib.ts';

/** Gable over the portico of the University: the birth of Minerva (Edmund Hellmer). x = 0 is the middle, +x the right-hand side for the viewer, y = 0 the ledge. */
const C = 0.028;

function middle(s: Sculpt) {
  s.tone = 'marble'; s.nearTris = 95000; s.farTris = 2600;
  // Minerva: helmet, peplos with overfold, spear, round shield
  place(s, -0.64, 0, 0.18, 8, 1.1, () => figure(s, C, {
    female: true, hair: 'bun', headScale: 1.14, side: 4, twist: -4, head: { yaw: 40, pitch: 2, tilt: -3 }, traits: { nose: 1.05, brow: 0.5, chin: 1.06, long: 1.05 },
    footL: [0.1, 0.07, 0.0], footR: [-0.14, 0.07, 0.15], kneeR: [-0.2, 0, 1],
    handR: [-0.56, 1.63, 0.2], elbowR: [-0.8, -1, -0.1], holdR: [-0.17, 1, 0.02], gripRadius: 0.024,
    handL: [0.4, 0.86, 0.16], elbowL: [1, 0, -0.5], palmL: { palm: [0, -1, 0], dir: [0.7, -0.35, 0.5], curl: 0.35, spread: 0.2 },
  }, (c) => {
    const { j, F, T } = c;
    skirt(c, C, { folds: 17, amp: 0.056, top: 0.6, seed: 5, hem: 0.03, wide: 0.9 });
    // column-like pleats over the standing leg, long pulls over the bent one
    folds(s, [-0.16, -0.1, -0.03, 0.03, 0.09, 0.15].map((x, i) => [[x * 0.8, 0.84, 0.15], [x * 0.95 + (x < -0.05 ? 0.02 : 0), 0.55, 0.19], [x * 1.15, 0.28, 0.2], [x * 1.4 - 0.02, 0.06, 0.22 - 0.02 * (i % 2)]] as V3[]), 0.021, { groove: true });
    chiton(c, C, { waist: 0.2, sleeves: false });
    // overfold of the peplos: from the girdle to the hips, longer at the sides, and its gathered upper edge
    const ring = (y: number, rx: number, rz: number, dip: number): V3[] => Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * TAU; return add(T(Math.sin(a) * rx, y, Math.cos(a) * rz), [0, -dip * Math.sin(a) ** 2, 0]); });
    cloth(s, C, 1, [ring(0.19, 0.15, 0.122, 0), ring(0.06, 0.2, 0.17, 0.02), ring(-0.1, 0.225, 0.19, 0.14)], { closed: true, folds: 17, amp: 0.045, top: 0.4, seed: 11, hem: 0.03, thick: 0.026 });
    cloth(s, C, 1, [[add(j.shoulderR, [-0.03, 0.05, 0.05]), F(-0.07, 0.47, 0.016), F(0, 0.43, 0.02), F(0.07, 0.47, 0.016), add(j.shoulderL, [0.03, 0.05, 0.05])], [add(j.shoulderR, [-0.05, -0.05, 0.07]), F(-0.07, 0.4, 0.03), F(0, 0.36, 0.034), F(0.07, 0.4, 0.03), add(j.shoulderL, [0.05, -0.05, 0.07])]], { folds: 11, amp: 0.03, top: 0.6, seed: 4, hem: 0.03 });
    folds(s, [0, 1, 2].map((i) => [-1, -0.5, 0, 0.5, 1].map((u): V3 => F(u * 0.12, 0.34 - i * 0.045 - (1 - Math.abs(u)) * 0.045, 0.016))), 0.013);
    // sleeve ends over both upper arms
    for (const [S, E] of [[j.shoulderR, j.elbowR], [j.shoulderL, j.elbowL]]) s.limb(lerp(S, E, 0), lerp(S, E, 0.42), 0.074, 0.088, { k: 0.02, folds: { n: 9, amp: 0.013, twist: 0.5 } });
    helm(c, { k: 1.1 }); tresses(c, { n: 4, len: 0.27, front: false });
    // spear planted beside her foot
    const g = j.gripR, d = norm([-0.17, 1, 0.02] as V3);
    crisp(s, 0.024, () => { staff(s, add(g, mul(d, -1.6)), add(g, mul(d, 0.17)), 0.021); spearhead(s, add(g, mul(d, 0.36)), d, 0.21); });
    // round shield with a Gorgon in relief, resting on its rim under her left hand
    s.at({ pos: [0.56, 0.41, 0.12], ry: 24, rx: -7 }, () => s.piece(() => {
      s.ell([0, 0, -0.01], [0.33, 0.4, 0.06], { k: 0.004 });
      s.tube(Array.from({ length: 33 }, (_, i): V3 => { const a = (i / 32) * TAU; return [Math.sin(a) * 0.33, Math.cos(a) * 0.4, 0.015]; }), 0.034, { k: 0.006 });
      s.ell([0, 0.02, 0.06], [0.075, 0.1, 0.05], { k: 0.01 });
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.2, r = 0.17 + 0.03 * (i % 2); s.tube(spline([[Math.sin(a) * 0.06, Math.cos(a) * 0.08 + 0.02, 0.06], [Math.sin(a + 0.35) * r * 0.75, Math.cos(a + 0.35) * r * 0.9, 0.065], [Math.sin(a - 0.1) * r * 1.1, Math.cos(a - 0.1) * r * 1.25, 0.05], [Math.sin(a + 0.3) * r * 1.4, Math.cos(a + 0.3) * r * 1.55, 0.045]], 3), [0.022, 0.02, 0.02, 0.018, 0.018, 0.016, 0.015, 0.013, 0.011, 0.008], { k: 0.006 }); }
    }, 0.026));
  }));

  // Jupiter enthroned on a rock
  s.piece(() => { rock(s, [0.34, 0.16, 0.16], [0.5, 0.22, 0.36], 2); rock(s, [0.78, 0.13, 0.22], [0.34, 0.17, 0.32], 5); rock(s, [0.1, 0.5, -0.2], [0.42, 0.4, 0.26], 4); rock(s, [-0.06, 0.12, 0.1], [0.3, 0.16, 0.3], 1); }, C);
  place(s, 0.18, 0.36, -0.02, 6, 1.17, () => figure(s, C, {
    dress: 'nude', muscle: 1.25, girth: 1.14, headScale: 1.13, hair: 'curly', beard: 'curly', locks: { vol: 1.6 }, age: 0.45, traits: { nose: 1.08, brow: 1.1, frown: 0.6 },
    pelvis: [0, 0.57, -0.14], lean: 3, side: -3, head: { yaw: -4, pitch: 10 },
    footR: [0.1, 0.06, 0.38], kneeR: [-0.3, 0.35, 1], footL: [0.36, 0.1, 0.22], kneeL: [0.55, 0.4, 1], toes: 14,
    handR: [-0.45, 0.93, 0.16], elbowR: [-1, 0.4, -0.5], palmR: { palm: [0, -1, 0.1], dir: [-0.5, -0.75, 0.45], curl: 0.45, spread: 0.2 },
    handL: [0.52, 1.13, 0.22], elbowL: [1, -0.8, -0.3], holdL: [-0.02, 1, 0.03], gripRadius: 0.026,
  }, (c) => {
    const { j } = c;
    thighs(c, C, { hem: [0.3, 0.3, 0.2, 0.2, 0.1], seed: 7, amp: 0.045, sag: 0.13, lines: 6 });
    // end of the mantle: behind the back, over the left upper arm and hanging down between the knees
    cloth(s, C, 1, [
      [add(j.shoulderL, [-0.05, 0.06, -0.06]), add(j.shoulderL, [0.03, 0.06, 0.0]), add(lerp(j.shoulderL, j.elbowL, 0.55), [0.02, 0.06, 0.05])],
      [add(j.shoulderL, [-0.04, -0.12, -0.14]), add(j.shoulderL, [0.09, -0.12, -0.05]), add(lerp(j.shoulderL, j.elbowL, 0.7), [0.07, -0.08, 0.05])],
      [add(j.pelvis, [0.12, 0.14, -0.16]), add(j.pelvis, [0.27, 0.1, -0.08]), add(j.elbowL, [0.03, -0.24, 0.02])],
      [add(j.pelvis, [0.14, -0.12, -0.14]), add(j.pelvis, [0.34, -0.12, -0.02]), add(j.elbowL, [0.05, -0.5, 0.04])],
    ], { folds: 7, amp: 0.05, top: 0.7, seed: 5, hem: 0.05 });
    cloth(s, C, 1, [
      [add(j.pelvis, [-0.2, 0.06, -0.1]), add(j.pelvis, [-0.24, 0.08, 0.06]), add(lerp(j.pelvis, j.kneeR, 0.5), [-0.08, 0.07, 0])],
      [add(j.pelvis, [-0.3, -0.14, -0.1]), add(j.pelvis, [-0.36, -0.16, 0.08]), add(lerp(j.pelvis, j.kneeR, 0.6), [-0.15, -0.14, 0.02])],
      [add(j.pelvis, [-0.32, -0.36, -0.08]), add(j.pelvis, [-0.4, -0.4, 0.1]), add(lerp(j.pelvis, j.kneeR, 0.7), [-0.17, -0.38, 0.02])],
    ], { folds: 6, amp: 0.05, top: 0.6, seed: 8, hem: 0.05 });
    mane(c, 1.0);
    const g = j.gripL, d: V3 = norm([-0.02, 1, 0.03]);
    crisp(s, 0.024, () => { staff(s, add(g, mul(d, -0.42)), add(g, mul(d, 0.12)), 0.023); spearhead(s, add(g, mul(d, 0.37)), d, 0.27); });
  }));

  // Vulcan, who has split the skull with his hammer, one foot on the rock
  place(s, 1.38, 0, 0.16, -14, 1.05, () => {
    s.piece(() => rock(s, [-0.2, 0.05, 0.2], [0.24, 0.12, 0.24], 3), C);
    figure(s, C, {
      dress: 'nude', muscle: 1.3, girth: 1.12, headScale: 1.1, hair: 'curly', beard: 'curly', age: 0.35, traits: { nose: 1.1, brow: 1, frown: 0.7 }, side: -4, lean: 9, twist: -4, head: { yaw: -22, pitch: 14 },
      footL: [0.17, 0.07, -0.02], footR: [-0.15, 0.24, 0.2], kneeR: [-0.35, 0.3, 1], toes: 18,
      handR: [-0.1, 1.43, 0.3], elbowR: [-1, -0.75, 0.1], palmR: { palm: [0.5, -0.8, 0.1], dir: [0.85, 0.25, 0.15], curl: 0.75 },
      handL: [0.04, 1.47, 0.31], elbowL: [1, -0.25, 0.1], palmL: { palm: [-0.2, -0.9, -0.1], dir: [-0.95, 0.1, 0.15], curl: 0.7 },
    }, (c) => {
      const { j } = c;
      // hammer standing on his thigh, its shaft up to the hands
      crisp(s, 0.024, () => { s.tube([[-0.13, 0.86, 0.32], [-0.06, 1.42, 0.35]], [0.027, 0.024], { k: 0.004 }); s.slab([-0.135, 0.82, 0.32], [0.24, 0.12, 0.13], 0.014, { k: 0.004, rz: -7 }); });
      // cloth caught between hammer and thigh, hanging between the legs
      cloth(s, C, 1, [
        [[-0.17, 0.86, 0.27], [-0.08, 0.93, 0.25], [0.03, 0.96, 0.17], [0.14, 1.0, 0.08]],
        [[-0.13, 0.66, 0.3], [-0.05, 0.66, 0.27], [0.02, 0.66, 0.2], [0.09, 0.74, 0.12]],
        [[-0.08, 0.4, 0.25], [-0.02, 0.38, 0.22], [0.03, 0.36, 0.16], [0.07, 0.44, 0.08]],
        [[-0.06, 0.1, 0.22], [0.0, 0.05, 0.2], [0.05, 0.06, 0.14], [0.08, 0.14, 0.06]],
      ], { folds: 5, amp: 0.06, top: 0.7, seed: 4, hem: 0.06, drift: 1.3 });
      // mantle over the left shoulder
      cloth(s, C, 1, [
        [add(j.neck, [0.02, 0.0, -0.08]), add(j.shoulderL, [-0.04, 0.07, 0.0]), add(j.shoulderL, [0.03, 0.05, 0.06])],
        [add(j.neck, [0.02, -0.25, -0.16]), add(j.shoulderL, [0.08, -0.16, -0.06]), add(j.shoulderL, [0.06, -0.14, 0.1])],
        [[0.04, 0.95, -0.17], [0.25, 0.92, -0.08], [0.28, 0.96, 0.06]],
        [[0.08, 0.72, -0.16], [0.28, 0.66, -0.06], [0.3, 0.76, 0.06]],
      ], { folds: 6, amp: 0.05, top: 0.7, seed: 6, hem: 0.05 });
      sash(c, C, 1, { seed: 9, w: 0.05, end: 0.06 });
    });
  });
}
/** seated or lying figure with bare or clothed breast and cloth over the legs */
type Lay = Parameters<typeof thighs>[2];
const seat = (s: Sculpt, o: Pose, l: Lay | null, more: (c: Fig) => void = () => {}, box = true) => figure(s, C, { headScale: 1.12, toes: 10, ...o }, (c) => {
  const P = c.j.pelvis;
  if (box) s.slab([P[0], (P[1] - 0.1) / 2, P[2] - 0.1], [0.5, P[1] - 0.1, 0.42], 0.05, { k: 0.03 });
  more(c);
  if (l) thighs(c, C, l);
});
/** nothing of the figure below the ledge */
const sink = (s: Sculpt, y: number) => s.slab([0, y - 0.6, 0], [2.4, 1.2, 2.0], 0.004, { k: 0.004, cut: true });

function left(s: Sculpt) {
  s.tone = 'marble'; s.nearTris = 110000; s.farTris = 3000;
  // Diana behind her brother: crescent, quiver, one knee drawn up
  place(s, -1.72, 0, -0.06, 22, 1.04, () => seat(s, {
    female: true, hair: 'bun', head: { yaw: 22, pitch: -6 }, traits: { nose: 1.05 }, pelvis: [0, 0.56, -0.12], side: 2, twist: 6,
    footR: [-0.02, 0.07, 0.36], kneeR: [-0.15, 0.5, 1], footL: [0.32, 0.07, 0.12], kneeL: [0.4, 0.7, 1],
    handR: [-0.12, 0.74, 0.32], elbowR: [-1, 0, 0], palmR: { palm: [0, -1, 0], dir: [0.3, -0.2, 1], curl: 0.4 }, handL: [0.62, 1.0, 0.24], elbowL: [0.4, -1, -0.2], palmL: { palm: [0.3, 0.1, 1], dir: [0.35, 1, 0.1], curl: 0.3, spread: 0.3 },
  }, { hem: [0.42, 0.42, 0.2, 0.12, 0.05], seed: 9, amp: 0.04, sag: 0.12, lean: -1 }, (c) => {
    const { j, F, T } = c;
    chiton(c, C, { sleeves: true, seed: 6 }); sash(c, C, -1, { w: 0.045, end: 0.05, seed: 2 });
    const u = j.headUp, f = j.look;
    crisp(s, 0.014, () => { const x = norm([u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]), H = (a: number, b: number, d: number) => add(j.head, add(add(mul(x, a), mul(u, b)), mul(f, d)));
      s.tube(spline([H(-0.045, 0.235, 0.05), H(-0.036, 0.185, 0.066), H(0, 0.155, 0.076), H(0.036, 0.185, 0.066), H(0.045, 0.235, 0.05)], 4), val([0.006, 0.014, 0.022, 0.014, 0.006], 4), { k: 0.004 });
      s.tube(spline([H(-0.088, 0.06, 0.03), H(-0.05, 0.11, 0.07), H(0, 0.133, 0.082), H(0.05, 0.11, 0.07), H(0.088, 0.06, 0.03)], 4), 0.014, { k: 0.006 }); });
    // quiver with the feathers of the arrows over her left shoulder
    const a = T(0.02, 0.3, -0.2), b = T(0.2, 0.66, -0.16); s.drum(a, b, 0.055, { k: 0.006 }); s.ring(b, 0.055, 0.013, norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), { k: 0.004 });
    for (let i = 0; i < 5; i++) { const q = add(b, [Math.sin(i * 2.4) * 0.028, 0, Math.cos(i * 2.4) * 0.028]); s.tube([q, add(q, [0.03, 0.06, 0.01]), add(q, [0.045, 0.1, 0.015])], [0.008, 0.02, 0.01], { k: 0.004 }); }
    s.tube([F(-0.12, 0.16, 0.012), F(0, 0.3, 0.016), F(0.11, 0.47, 0.012)], 0.013, { k: 0.006 });
  }));
  // Apollo, nude, his cloak over the shoulder and under the thigh, the kithara at his side
  place(s, -2.3, 0, 0.16, 48, 1.08, () => seat(s, {
    dress: 'nude', muscle: 0.95, hair: 'curly', locks: { vol: 1.3 }, headScale: 1.12, head: { yaw: 16, pitch: -8 }, traits: { nose: 1.05, brow: 0.4 }, pelvis: [0, 0.57, -0.14], lean: -4, side: -5, twist: -14,
    footR: [-0.02, 0.1, 0.64], kneeR: [-0.1, 0.6, 1], footL: [0.12, 0.07, 0.3], kneeL: [0.35, 0.3, 1],
    handR: [-0.36, 0.66, -0.06], elbowR: [-0.8, 0, -0.8], palmR: { palm: [0.6, 0, 0.8], dir: [-0.1, -1, 0.25], curl: 0.6 }, handL: [0.08, 0.74, 0.36], elbowL: [1, -0.3, 0], palmL: { palm: [-0.2, -1, 0], dir: [-0.5, -0.1, 1], curl: 0.4 },
  }, null, (c) => {
    const { j } = c, P = j.pelvis;
    // cloak: collar over the breast, over the left shoulder, under the thigh and down over the seat
    cloth(s, C, 1, [
      [add(j.shoulderR, [0.0, 0.07, -0.04]), add(j.neck, [-0.05, -0.02, 0.07]), c.F(0.03, 0.36, 0.02), c.F(0.13, 0.22, 0.02)],
      [add(j.shoulderR, [-0.02, 0.04, -0.09]), add(j.neck, [0.03, 0.02, 0.05]), c.F(0.1, 0.4, 0.03), c.F(0.17, 0.26, 0.02)],
      [add(j.neck, [-0.05, -0.05, -0.12]), add(j.shoulderL, [-0.05, 0.07, 0.0]), add(j.shoulderL, [0.02, 0.0, 0.08]), add(j.shoulderL, [0.05, -0.22, 0.07])],
      [add(j.neck, [-0.05, -0.25, -0.16]), add(j.shoulderL, [0.05, -0.05, -0.12]), add(j.shoulderL, [0.08, -0.08, 0.0]), add(j.shoulderL, [0.09, -0.3, 0.02])],
    ], { folds: 4, amp: 0.035, top: 0.9, seed: 4, cols: 40, fall: 0.3 });
    cloth(s, C, 1, [
      [add(P, [-0.24, 0.0, -0.18]), add(P, [-0.22, 0.02, 0.0]), add(P, [-0.12, -0.02, 0.2]), add(lerp(P, j.kneeR, 0.6), [-0.02, -0.08, 0.02]), add(lerp(P, j.kneeL, 0.75), [0.06, -0.06, 0.04])],
      [add(P, [-0.32, -0.2, -0.16]), add(P, [-0.32, -0.18, 0.06]), add(P, [-0.18, -0.2, 0.28]), add(lerp(P, j.kneeR, 0.6), [0.0, -0.24, 0.02]), add(lerp(P, j.kneeL, 0.75), [0.1, -0.22, 0.04])],
      [add(P, [-0.36, -0.52, -0.14]), add(P, [-0.38, -0.53, 0.08]), add(P, [-0.24, -0.53, 0.33]), add(P, [-0.02, -0.5, 0.34]), add(P, [0.18, -0.52, 0.24])],
    ], { folds: 10, amp: 0.05, top: 0.6, seed: 6, hem: 0.03 });
    folds(s, [0, 1, 2, 3].map((i) => [add(P, [-0.24 + i * 0.05, -0.04 - i * 0.02, 0.12 + i * 0.03]), add(P, [-0.32 + i * 0.07, -0.25, 0.22 + i * 0.03]), add(P, [-0.36 + i * 0.09, -0.48, 0.24 + i * 0.04])] as V3[]), 0.018);
    kithara(s, [-0.42, 0.04, 0.05], 0.8, -30);
    // laurel
    crown(c, 0.016);
  }));
  // Muse of fame with the trumpet, leaning on Apollo's side
  place(s, -3.12, 0, 0.1, -12, 1.0, () => seat(s, {
    female: true, hair: 'bun', head: { yaw: -22, pitch: 6 }, traits: { long: 1.05 }, pelvis: [0.02, 0.4, -0.1], side: 4, twist: 4,
    footR: [-0.52, 0.06, 0.34], kneeR: [-0.55, 0.65, 1], footL: [-0.12, 0.06, 0.4], kneeL: [-0.02, 0.65, 1],
    handR: [-0.24, 0.95, 0.24], elbowR: [-1, -0.2, 0], holdR: [0.95, -0.12, 0.1], gripRadius: 0.024, handL: [0.42, 0.98, 0.1], elbowL: [0.7, -1, 0.1], palmL: { palm: [-0.4, 0, 1], dir: [0.1, 1, 0.1], curl: 0.35, spread: 0.2 },
  }, { hem: [0.02, 0.05, 0.03, 0.08, 0.02], seed: 12, amp: 0.045, sag: 0.07, lines: 6 }, (c) => {
    const { j } = c, g = j.gripR;
    chiton(c, C, { sleeves: true, seed: 8 }); tresses(c, { n: 2, len: 0.2 });
    // trumpet: long straight tube with its bell towards the viewer's left
    crisp(s, 0.018, () => { const q = (t: number, r: number): [V3, number] => [add(g, [-0.95 * t, 0.12 * t, -0.1 * t]), r]; const a = [q(-0.42, 0.017), q(0, 0.019), q(0.12, 0.024), q(0.2, 0.042), q(0.25, 0.078)]; s.tube(a.map((v) => v[0]), a.map((v) => v[1]), { k: 0.004 }); s.ring(a[4][0], 0.078, 0.013, norm([-0.95, 0.12, -0.1]), { k: 0.004 }); });
    shawl(c, C, 1, { seed: 4, over: 0.05, low: 0.35 });
  }));
  // reclining Muse with the diadem, her knees drawn up, looking to the middle
  place(s, -4.12, 0, 0.18, -4, 1.0, () => figure(s, C, {
    female: true, hair: 'bun', headScale: 1.12, head: { yaw: 52, pitch: -4 }, traits: { nose: 1.05 }, pelvis: [0, 0.2, -0.04], side: 10, lean: -4, twist: -12,
    footL: [-0.48, 0.06, 0.26], footR: [-0.72, 0.06, 0.08], kneeL: [-0.3, 1, 0.4], kneeR: [-0.35, 1, 0.2],
    handR: [-0.34, 0.5, 0.16], elbowR: [-1, 0.2, -0.3], palmR: { palm: [0, -1, 0], dir: [-0.9, -0.2, 0.4], curl: 0.3 }, handL: [0.36, 0.34, 0.12], elbowL: [1, 0.3, -0.4],
  }, (c) => {
    const { j } = c;
    rock(s, [0.28, 0.08, 0.02], [0.3, 0.14, 0.24], 2);
    chiton(c, C, { sleeves: false, seed: 4 }); reclined(c, -1, 4);
    crown(c, 0.02, true);
  }));
  // Mercury rising over the ledge, hailing the new goddess
  place(s, -5.72, -1.12, 0.22, 24, 1.02, () => figure(s, C, {
    dress: 'nude', muscle: 0.8, hair: 'curly', headScale: 1.12, head: { yaw: 22, pitch: -10 }, traits: { nose: 1.06 }, handL: [0.6, 1.62, 0.14], elbowL: [0.6, -1, 0.1], palmL: { palm: [0.2, 0, 1], dir: [0.25, 1, 0.1], curl: 0.15, spread: 0.55 }, handR: [-0.3, 0.9, 0.1],
  }, (c) => { sash(c, C, 1, { w: 0.07, seed: 3 }); petasus(c); sink(s, 1.1); }));
  // caduceus lying in the corner
  s.at({ pos: [-6.0, 0.075, 0.42], ry: 8, rz: 4 }, () => s.piece(() => {
    s.tube([[-0.86, 0, 0], [0.1, 0, 0]], 0.026, { k: 0.004 }); s.ball([-0.88, 0, 0], 0.045, { k: 0.004 });
    for (const e of SIDES) { s.tube(spline(Array.from({ length: 9 }, (_, i): V3 => [-0.8 + i * 0.07, e * 0.05 * Math.sin(i * 1.05 + 0.4) + 0.01, e * 0.055 * Math.cos(i * 1.05 + 0.4)]), 3), 0.018, { k: 0.004 }); for (let i = 0; i < 4; i++) s.tube([[-0.78, 0.02, e * 0.03], [-0.7 + i * 0.05, 0.05, e * (0.14 + 0.012 * i)], [-0.58 + i * 0.07, 0.04, e * (0.2 - i * 0.02)]], [0.02, 0.024, 0.01], { k: 0.004 }); }
  }, 0.024));
}

function right(s: Sculpt) {
  s.tone = 'marble'; s.nearTris = 110000; s.farTris = 3000;
  // Ganymede crouching, a flat bowl held up behind his head
  place(s, 2.1, 0, 0.24, 22, 0.98, () => figure(s, C, {
    dress: 'nude', girth: 0.88, muscle: 0.7, headScale: 1.14, hair: 'curly', head: { yaw: 30, pitch: -20 }, pelvis: [0, 0.4, -0.1], lean: 2, side: -4,
    footR: [-0.12, 0.07, 0.2], kneeR: [-0.4, 0.7, 1], footL: [0.2, 0.07, 0.24], kneeL: [0.5, 0.5, 1], toes: 12,
    handR: [-0.3, 1.12, 0.1], elbowR: [-1, -0.6, 0.2], palmR: { palm: [0.1, 1, 0], dir: [0.3, 0.3, -0.6], curl: 0.4 }, handL: [0.34, 0.72, 0.24], elbowL: [1, 0, -0.4],
  }, (c) => {
    const { j } = c, p = add(j.gripR, [0.0, 0.05, -0.02]);
    rock(s, [0.02, 0.12, -0.14], [0.24, 0.2, 0.2], 4);
    crisp(s, 0.018, () => { s.ell(add(p, [0, 0.03, 0]), [0.165, 0.045, 0.165], { k: 0.004 }); s.ball(p, 0.05, { k: 0.02 }); s.ring(add(p, [0, 0.055, 0]), 0.165, 0.014, [0, 1, 0], { k: 0.004 }); });
    cloth(s, C, 1, [
      [add(j.pelvis, [-0.19, 0.06, 0.02]), add(j.pelvis, [-0.06, 0.02, 0.16]), add(lerp(j.pelvis, j.kneeL, 0.6), [0, 0.09, 0])],
      [add(j.pelvis, [-0.22, -0.12, 0.05]), add(j.pelvis, [-0.04, -0.12, 0.2]), add(lerp(j.pelvis, j.kneeL, 0.6), [0.05, -0.12, 0.06])],
      [add(j.pelvis, [-0.22, -0.32, 0.05]), add(j.pelvis, [-0.02, -0.34, 0.2]), add(lerp(j.pelvis, j.kneeL, 0.6), [0.05, -0.36, 0.08])],
    ], { folds: 6, amp: 0.045, top: 0.6, seed: 3, hem: 0.05 });
  }));
  // Juno enthroned with the scroll
  place(s, 2.86, 0, 0.0, -26, 1.1, () => seat(s, {
    female: true, hair: 'bun', head: { yaw: -26, pitch: 0 }, traits: { nose: 1.06, chin: 1.05, long: 1.05 }, pelvis: [0, 0.6, -0.14], side: 1,
    footR: [-0.14, 0.09, 0.34], kneeR: [-0.2, 0.4, 1], footL: [0.18, 0.07, 0.26], kneeL: [0.25, 0.4, 1],
    handR: [-0.22, 0.96, 0.36], elbowR: [-1, -0.4, 0], palmR: { palm: [0.1, 0.9, 0.4], dir: [0.2, 0, 1], curl: 0.6 }, handL: [0.4, 0.84, 0.16], elbowL: [1, 0, -0.5], palmL: { palm: [0, -1, 0], dir: [0.4, -0.6, 0.7], curl: 0.5 },
  }, { hem: [0.03, 0.08, 0.04, 0.05, 0.03], seed: 5, amp: 0.045, sag: 0.12, lines: 6, folds: 13 }, (c) => {
    const { j } = c, g = j.gripR;
    chiton(c, C, { sleeves: true, seed: 5 }); tresses(c, { n: 4, len: 0.3, r: 0.019 });
    shawl(c, C, 1, { over: 0.4, low: 0.42, seed: 7 });
    crisp(s, 0.022, () => scroll(s, add(g, [-0.2, 0.09, 0.12]), add(g, [0.16, -0.02, -0.04]), 0.036));
    // border of the throne behind her
    s.slab([0.0, 0.52, -0.3], [0.62, 1.0, 0.1], 0.02, { k: 0.006 });
  }));
  // Venus, half nude, chin on her hand
  place(s, 3.76, 0, 0.06, -20, 1.0, () => seat(s, {
    female: true, hair: 'wavy', dress: 'nude', head: { yaw: -20, pitch: 2, tilt: -10 }, traits: { lips: 1.1 }, pelvis: [0.04, 0.4, -0.1], lean: 6, side: -5, twist: 4,
    footR: [-0.34, 0.06, 0.26], kneeR: [-0.55, 0.9, 0.9], footL: [0.02, 0.06, 0.42], kneeL: [0.35, 0.6, 1],
    handR: [-0.1, 0.9, 0.22], elbowR: [-0.5, -1, 0.3], palmR: { palm: [0.3, 0.8, -0.5], dir: [0.5, 0.75, -0.1], curl: 0.8 }, handL: [0.42, 0.42, 0.02], elbowL: [1, 0, -0.5], palmL: { palm: [0, -1, 0], dir: [0.6, 0, 0.6], curl: 0.2 },
  }, { hem: [0.02, 0.04, 0.03, 0.05, 0.02], seed: 8, amp: 0.045, sag: 0.09, lines: 6 }, (c) => { bosom(c); tresses(c, { n: 2, len: 0.12, front: false }); }));
  // Neptune stretched out with his trident
  place(s, 4.36, 0, 0.16, 8, 1.06, () => figure(s, C, {
    dress: 'nude', muscle: 1.3, girth: 1.14, headScale: 1.14, hair: 'long', locks: { vol: 1.4 }, beard: 'curly', age: 0.5, traits: { nose: 1.1, brow: 1.1, frown: 0.7 }, head: { yaw: -14, pitch: 4 },
    pelvis: [0.12, 0.17, 0], side: -26, lean: -8, twist: 4, footL: [0.78, 0.06, -0.06], kneeL: [0.3, 1, 0.2], footR: [0.94, 0.06, 0.22], kneeR: [0.2, 1, 0.5], toes: 0,
    handR: [-0.42, 0.24, 0.16], elbowR: [-1, 0.3, -0.4], handL: [0.52, 0.62, -0.08], elbowL: [0.3, -0.6, -1], palmL: { palm: [0, -1, 0], dir: [1, -0.1, 0.1], curl: 0.4 },
  }, (c) => {
    const { j } = c;
    mane(c, 1); flame(c);
    rock(s, [-0.3, 0.02, -0.02], [0.24, 0.16, 0.22], 3);
    s.ell(add(j.pelvis, [0.05, 0.02, 0.12]), [0.04, 0.045, 0.045], { k: 0.02 });
  }));
  // trident on the wall behind him, its shaft slanting down to the left
  s.piece(() => {
    const a: V3 = [5.0, 0.56, -0.2], d = norm([-0.12, 1, 0.0] as V3), n: V3 = [d[1], -d[0], 0], p = (u: number, v: number): V3 => add(a, add(mul(n, u), mul(d, v)));
    s.tube([p(0, -0.6), p(0, 0.12)], 0.026, { k: 0.004 }); s.tube([p(-0.17, 0.12), p(0, 0.07), p(0.17, 0.12)], 0.028, { k: 0.006 });
    for (const [u, h] of [[-0.17, 0.36], [0, 0.46], [0.17, 0.36]]) { s.tube([p(u, 0.1), p(u * 1.1, h * 0.55), p(u * 1.16, h)], [0.036, 0.032, 0.007], { k: 0.004 }); for (const e of SIDES) s.tube([p(u * 1.12, h * 0.72), p(u * 1.1 + e * 0.05, h * 0.55)], [0.016, 0.009], { k: 0.004 }); }
  }, 0.026);
  // Nereid emerging in the corner, one hand on the ledge
  place(s, 6.0, -1.18, 0.16, -26, 0.98, () => figure(s, C, {
    dress: 'nude', female: true, hair: 'wavy', headScale: 1.14, head: { yaw: -16, pitch: -4 }, side: -4, handL: [0.82, 1.22, 0.2], elbowL: [0.4, 0.2, -1], palmL: { palm: [0, -1, 0], dir: [1, -0.1, 0.1], curl: 0.4 }, handR: [-0.46, 1.42, 0.14], elbowR: [-1, -0.6, -0.4], palmR: { palm: [0, -1, 0.2], dir: [-0.8, 0.5, 0.2], curl: 0.4 },
  }, (c) => {
    const { j } = c;
    tresses(c, { n: 3, len: 0.2 });
    cloth(s, C, 1, [[add(j.shoulderR, [-0.05, 0.05, 0.0]), add(j.neck, [0, -0.08, 0.08]), add(j.shoulderL, [0.05, 0.05, 0])], [add(j.shoulderR, [-0.08, -0.12, 0.06]), add(j.neck, [0, -0.2, 0.13]), add(j.shoulderL, [0.08, -0.12, 0.06])]], { folds: 7, amp: 0.03, top: 0.8, seed: 5 });
    sink(s, 1.16);
  }));
}

/** cloth over the drawn-up legs of a figure lying toward side sg */
function reclined(c: Fig, sg: -1 | 1, seed = 4, hem = 0.02) {
  const { s, j } = c, P = j.pelvis, [A, a, B, b] = [j.kneeL, j.footL, j.kneeR, j.footR];
  // near leg = the one more to the front
  const [N, n, F, f] = A[2] > B[2] ? [A, a, B, b] : [B, b, A, a], o = (p: V3, x: number, y: number, z: number): V3 => [p[0] + sg * x, p[1] + y, p[2] + z];
  cloth(s, C, 1, [
    [o(P, -0.16, 0.14, 0.02), o(P, -0.12, 0.08, 0.17), o(P, -0.05, -0.05, 0.22), [P[0] - sg * 0.08, hem, P[2] + 0.28]],
    [o(lerp(P, F, 0.4), -0.05, 0.13, -0.06), o(lerp(P, N, 0.45), -0.04, 0.11, 0.05), o(lerp(P, N, 0.45), 0.0, -0.06, 0.13), [lerp(P, N, 0.45)[0], hem, N[2] + 0.12]],
    [o(F, -0.02, 0.09, -0.04), o(N, -0.02, 0.09, 0.0), o(N, 0.03, -0.06, 0.1), [N[0], hem + 0.02, N[2] + 0.14]],
    [o(lerp(F, f, 0.45), 0.09, 0.03, -0.02), o(lerp(N, n, 0.4), 0.09, 0.02, 0.0), o(lerp(N, n, 0.5), 0.04, -0.04, 0.1), [lerp(N, n, 0.5)[0], hem + 0.02, n[2] + 0.12]],
    [o(f, 0.02, 0.1, 0.02), o(n, 0.04, 0.1, -0.04), o(n, 0.02, 0.04, 0.07), [n[0] - sg * 0.04, hem + 0.02, n[2] + 0.1]],
  ], { folds: 8, amp: 0.045, top: 0.7, seed, hem: 0.03, fall: 0.3, drift: 0.9 });
  const L: V3[][] = [];
  for (let i = 0; i < 6; i++) { const t = 0.12 + i * 0.15, k = lerp(P, N, t); L.push([o(k, 0.0, 0.11, 0.05), o(k, 0.05, -0.02, 0.13), [k[0] + sg * 0.1, Math.max(0.05, k[1] * 0.35), N[2] + 0.12]]); }
  for (let i = 0; i < 3; i++) L.push([o(N, 0.03, 0.03 - i * 0.02, 0.08), o(lerp(N, n, 0.4 + 0.15 * i), 0.02, 0, 0.1), o(n, -0.04 + i * 0.05, 0.03, 0.08)]);
  folds(s, L, 0.018);
}
/** tufts of wet hair standing up like flames over a sea god's brow */
function flame(c: Fig) {
  const { s, j } = c, u = j.headUp, f = j.look, x = norm([u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]);
  const H = (a: number, b: number, d: number) => add(j.head, add(add(mul(x, a), mul(u, b)), mul(f, d)));
  s.detail(() => { for (const e of SIDES) for (let i = 0; i < 5; i++) { const a = 0.012 + i * 0.024; s.tube(spline([H(e * a, 0.1, 0.085 - i * 0.016), H(e * a * 1.1, 0.16, 0.1 - i * 0.018), H(e * a * 1.35, 0.205 - i * 0.012, 0.075 - i * 0.018), H(e * a * 1.3 + e * 0.012, 0.25 - i * 0.022, 0.09 - i * 0.018)], 4), val([0.02, 0.024, 0.018, 0.006], 4), { k: 0.004 }); } }, 0.0165, 0.85);
}
/** laurel, or a jagged diadem, set on the hair */
function crown(c: Fig, r: number, spikes = false) {
  const { s, j } = c, u = norm(add(j.headUp, mul(j.look, spikes ? 0 : -0.2))), f = j.look, x = norm([u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]);
  const p = (a: number, e: number, h: number) => add(j.head, add(mul(u, 0.085 + h), add(mul(x, Math.sin(a) * (0.1 + e)), mul(f, Math.cos(a) * (0.11 + e) - 0.005))));
  crisp(s, r * 0.8, () => {
    s.tube(Array.from({ length: 25 }, (_, i) => p((i / 24) * TAU, 0.002, 0)), r * 0.7, { k: 0.004 });
    for (let i = 0; i < 13; i++) { const a = -2 + (i * 4) / 12; spikes ? s.tube([p(a, 0.004, 0), p(a, 0.01, 0.03 + 0.016 * Math.cos(a * 0.7))], [r * 0.9, r * 0.75], { k: 0.005 }) : s.tube([p(a, 0.004, -0.01), p(a + 0.06, 0.018, 0.018), p(a + 0.15, 0.01, 0.034)], [r * 0.5, r, r * 0.35], { k: 0.004 }); }
  });
}
/** Mercury's round hat with its two wings */
function petasus(c: Fig) {
  const { s, j } = c, u = norm(add(j.headUp, mul(j.look, -0.12))), f = j.look, x = norm([u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]);
  const H = (a: number, b: number, d: number) => add(j.head, add(add(mul(x, a), mul(u, b)), mul(f, d)));
  crisp(s, 0.018, () => {
    s.ell(H(0, 0.095, -0.012), [0.105, 0.085, 0.118], { k: 0.006 });
    s.tube(Array.from({ length: 29 }, (_, i) => { const a = (i / 28) * TAU; return H(Math.sin(a) * 0.128, 0.078 - 0.012 * Math.cos(a), Math.cos(a) * 0.145 - 0.012); }), 0.021, { k: 0.01, squash: [u, 0.55] });
    for (const e of SIDES) for (let i = 0; i < 4; i++) s.tube([H(e * 0.1, 0.12, 0.03 - i * 0.018), H(e * (0.125 + i * 0.006), 0.17 + 0.008 * i, -0.01 - i * 0.028), H(e * (0.125 + i * 0.008), 0.225 - i * 0.028, -0.05 - i * 0.035)], [0.016, 0.02, 0.008], { k: 0.004, squash: [x, 0.6] });
  });
}
/** concert lyre with a box at its foot and two curved arms, standing on p */
function kithara(s: Sculpt, p: V3, h: number, ry: number) {
  s.at({ pos: p, ry }, () => crisp(s, 0.022, () => {
    s.slab([0, h * 0.16, 0], [h * 0.4, h * 0.3, h * 0.17], 0.03, { k: 0.01 });
    s.slab([0, h * 0.32, 0], [h * 0.44, h * 0.05, h * 0.2], 0.012, { k: 0.006 });
    for (const e of SIDES) { s.tube(spline([[e * h * 0.17, h * 0.32, 0], [e * h * 0.21, h * 0.5, 0.01], [e * h * 0.15, h * 0.68, 0], [e * h * 0.17, h * 0.86, 0], [e * h * 0.22, h * 0.97, 0]], 4), val([0.05, 0.046, 0.04, 0.036, 0.045], 4), { k: 0.006 }); s.ring([e * h * 0.23, h * 0.95, 0.0], 0.034, 0.018, [0, 0, 1], { k: 0.004 }); }
    s.tube([[-h * 0.24, h * 0.8, 0], [h * 0.24, h * 0.8, 0]], 0.027, { k: 0.005 });
    for (let i = -2; i < 3; i++) s.tube([[i * 0.036, h * 0.3, h * 0.07], [i * 0.036, h * 0.8, 0.02]], 0.0095, { k: 0.002 });
  }));
}

/** big wavy locks springing from the parting and rolling down to the neck, and the long curls of a god's beard, laid over the kit's own hair */
export function mane(c: Fig, k = 1) {
  const { s, j } = c, u = j.headUp, f = j.look, x = norm([u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]);
  const H = (a: number, b: number, d: number) => add(j.head, add(add(mul(x, a * k), mul(u, b * k)), mul(f, d * k)));
  s.detail(() => {
    const lock = (p: V3[], r: number) => { const q = spline(p, 4), n = q.length - 1; s.tube(q, q.map((_, i) => r * (0.5 + 0.7 * Math.sin(0.4 + (i / n) * 2.3)) * (i === n ? 0.5 : 1)), { k: 0.003 }); };
    for (const e of SIDES) for (let i = 0; i < 3; i++) { const q = 0.012 + i * 0.024; lock([H(e * q * 0.7, 0.125, 0.06), H(e * q, 0.165 - i * 0.004, 0.092), H(e * (q + 0.016), 0.14 - i * 0.004, 0.124 - i * 0.004), H(e * (q + 0.024), 0.105, 0.116 - i * 0.006), H(e * (q + 0.008), 0.092, 0.122 - i * 0.006)], 0.014); }
    for (const e of SIDES) for (let i = 0; i < 7; i++) {
      const a = 0.68 + i * 0.33, w = 0.01 * Math.sin(i * 2.7), X = (r: number) => Math.sin(a) * r, Z = (r: number) => Math.cos(a) * r - 0.02;
      lock([H(e * 0.008 * i, 0.135, 0.06 - i * 0.022), H(e * (X(0.09) + 0.01), 0.155 + w, Z(0.105)), H(e * (X(0.122) + 0.01), 0.105, Z(0.122)), H(e * (X(0.112) + w), 0.06, Z(0.115))], 0.0185);
      if (i > 1) { lock([H(e * X(0.105), 0.085, Z(0.105)), H(e * X(0.135), 0.045 + w, Z(0.125)), H(e * X(0.118), 0.0, Z(0.115)), H(e * (X(0.132) + w), -0.035, Z(0.122))], 0.018); lock([H(e * X(0.112), 0.0, Z(0.105)), H(e * X(0.135), -0.04, Z(0.12)), H(e * (X(0.112) + w), -0.085, Z(0.105)), H(e * X(0.125), -0.12, Z(0.11))], 0.016); }
    }
    for (const e of SIDES) for (let i = 0; i < 5; i++) { const a = 0.01 + i * 0.016, z = 0.088 - i * 0.01; lock([H(e * a, -0.095 + i * 0.014, z), H(e * (a + 0.016), -0.135 + i * 0.012, z + 0.022), H(e * (a - 0.003), -0.175 + i * 0.015, z + 0.012), H(e * (a + 0.012), -0.215 + i * 0.02, z + 0.02)], 0.018); if (i < 3) lock([H(e * (a + 0.006), -0.175 + i * 0.012, z), H(e * (a - 0.004), -0.215 + i * 0.012, z + 0.012), H(e * (a + 0.012), -0.255 + i * 0.022, z + 0.006)], 0.016); }
  }, 0.0165, 0.85);
}

const g = { place: 'University, gable over the portico', year: '1884', artist: 'Edmund Hellmer', x: -669.62, z: -768.03, y: 23.02, facing: bearing(79), fixed: true };
export default works(
  { ...g, id: 'uni-giebel-mitte', photo: 'uni-giebel-mitte', name: 'Birth of Minerva', about: 'Minerva has sprung fully armed from the head of Jupiter; Vulcan, who split the skull, leans on his hammer.', build: middle },
  { ...g, id: 'uni-giebel-links', photo: 'uni-giebel-links', name: 'Birth of Minerva, left side', about: 'Diana and Apollo with the kithara, two Muses and Mercury, who hails the new goddess.', build: left },
  { ...g, id: 'uni-giebel-rechts', photo: 'uni-giebel-rechts', name: 'Birth of Minerva, right side', about: 'Ganymede with the bowl, Juno, Venus, Neptune with his trident and a Nereid look on.', build: right },
);

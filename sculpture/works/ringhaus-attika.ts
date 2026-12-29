import { add, lerp, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { SIDES, bodice, capsa, chlamys, cloth, figure, hipCloth, mantle, overfold, post, scroll, share, skirt, standing, toga, trunk, type Fig, type Pose, type Side } from './ringhaus-lib.ts';
import { headFrame, spun, sword } from './ringhaus-tracht.ts';

/** Marble men and women of antiquity on the attic of the Parliament: philosophers, poets, sciences and arts, after photographs of the roof. */
const C = 0.036;
const palm = (p: V3, dir: V3, curl = 0.5, spread = 0.2) => ({ palm: p, dir, curl, spread });
const statue = (s: Sculpt, h: number, o: Pose, extra: (c: Fig) => void, w = 0.62) => {
  s.tone = 'marble'; s.nearTris = 13500; s.farTris = 900;
  const k = h / 1.88;
  s.stack([{ w: w * k, d: 0.54 * k, h: 0.09 }], 0);
  s.at({ pos: [0, 0.085, -0.02], scale: k }, () => figure(s, C, { headScale: 1.1, ...o, traits: { nose: 1.1, ...o.traits, smile: 0 } }, extra));
};
/** contrapposto: weight on side sg, the other foot back or forward */
const pose = (sg: Side, f = 0.12, w = 0.15): Pose => (sg > 0
  ? { footL: [0.09, 0.07, -0.01], footR: [-w, 0.07, f], kneeR: [-0.35, 0, 1], side: 6, twist: -4, toes: 18 }
  : { footR: [-0.09, 0.07, -0.01], footL: [w, 0.07, f], kneeL: [0.35, 0, 1], side: -6, twist: 4, toes: 18 });
const W: Pose['traits'] = { lips: 0.95, nose: 1.12, brow: 0.4, hollow: -0.4 };
const nude: Pose = { dress: 'nude', muscle: 1.35 };
const fine = (c: Fig, fn: () => void) => c.s.detail(fn, C * 0.72, 0.8);
const book = (c: Fig, p: V3, tilt = 0.3) => fine(c, () => { for (const e of SIDES) c.s.sheet([[add(p, [0, -0.13, 0.02]), add(p, [0, 0.13, -tilt * 0.26])], [add(p, [e * 0.1, -0.12, 0.05]), add(p, [e * 0.1, 0.14, 0.05 - tilt * 0.26])], [add(p, [e * 0.19, -0.13, 0.03]), add(p, [e * 0.19, 0.13, 0.03 - tilt * 0.26])]], 0.03, { k: 0.004 }); });
const roundShield = (c: Fig, p: V3, ax: V3, r: number) => fine(c, () => { spun(c.s, p, ax, [[-0.03, r], [0.0, r * 0.99], [0.03, r * 0.8], [0.06, r * 0.45], [0.075, 0.05]]); c.s.ring(p, r * 0.96, 0.02, ax, { k: 0.004 }); c.s.ball(add(p, [ax[0] * 0.07, ax[1] * 0.07, ax[2] * 0.07]), 0.045, { k: 0.01 }); });
const crested = (c: Fig, pushed = false) => {
  const H = headFrame(c, 1.1), { s } = c;
  s.detail(() => {
    s.ell(H(0, 0.06, -0.02), [0.1, 0.112, 0.12], { k: 0.01, basis: H.B });
    s.tube([H(0, 0.0, -0.1), H(0, -0.07, -0.13)], [0.075, 0.06], { k: 0.02 });
    if (pushed) s.tube([H(-0.1, 0.05, 0.03), H(-0.05, 0.075, 0.12), H(0, 0.08, 0.16), H(0.05, 0.075, 0.12), H(0.1, 0.05, 0.03)], [0.02, 0.026, 0.02, 0.026, 0.02], { k: 0.01 });
    else for (const e of SIDES) s.tube([H(e * 0.1, 0.03, 0.02), H(e * 0.09, -0.04, 0.05), H(e * 0.065, -0.1, 0.065)], [0.028, 0.03, 0.014], { k: 0.01 });
    s.tube(spline([H(0, 0.14, 0.12), H(0, 0.23, 0.07), H(0, 0.24, -0.04), H(0, 0.16, -0.15), H(0, 0.02, -0.2), H(0, -0.1, -0.2)], 3), 0.03, { k: 0.008, squash: [H.B[0], 0.75], bump: { size: 0.035, amp: 0.006, long: 1.6 } });
  }, 0.02 * s.scale, 0.8);
};
/** upper and lower dress of a woman */
const dressed = (c: Fig, seed: number, sleeves = true) => { skirt(c, C, { folds: 17, wide: 0.92, hem: 0.03, seed }); bodice(c, C, { sleeves, seed }); };
type Build = (s: Sculpt, h: number) => void;

// ------------------------------------------------------------------ women
const geography: Build = (s, h) => statue(s, h, { ...standing(1), hair: 'wavy', hat: 'laurel', traits: W, head: { yaw: -10, pitch: 10 }, handR: [-0.23, 1.12, 0.22], elbowR: [-1, -0.5, -0.1], palmR: palm([0, 1, 0.1], [0.1, 0.1, 1], 0.5), handL: [0.43, 0.98, 0.2], elbowL: [1, 0, -0.6], palmL: palm([-0.2, 0.7, 0.6], [0.6, -0.1, 0.8], 0.35) }, (c) => {
  dressed(c, 5); mantle(c, C, -1, { y0: 1.08, y1: 1.14, h0: 0.62, h1: 0.3, seed: 4, tail: 0.6, drift: 3 });
  fine(c, () => { const p = add(c.j.gripR, [0, 0.09, 0.0]); s.ball(p, 0.105, { k: 0.004 }); s.ring(p, 0.105, 0.007, [0.3, 1, 0], { k: 0.003 }); });
});
const bowl: Build = (s, h) => statue(s, h, { ...standing(-1), hair: 'bun', traits: W, dress: 'nude', head: { yaw: -22, pitch: 12 }, handR: [-0.02, 1.13, 0.25], elbowR: [-1, -0.4, 0], palmR: palm([0, 0.8, -0.5], [1, 0, 0.3], 0.5), handL: [0.08, 1.17, 0.24], elbowL: [1, -0.4, 0], palmL: palm([0, 0.8, -0.5], [-1, 0, 0.3], 0.5) }, (c) => {
  skirt(c, C, { folds: 13, wide: 0.84, hem: 0.04, seed: 3 }); mantle(c, C, 1, { y0: 0.88, y1: 1.05, h0: 0.12, h1: 0.4, seed: 7, tail: 0.75, drift: 3 });
  const e = lerp(c.j.elbowL, c.j.handL, 0.3);
  cloth(s, C, 1, [[add(e, [-0.05, 0.05, 0.05]), add(e, [0.02, 0.06, 0]), add(e, [0.06, 0.04, -0.07])], [add(e, [-0.03, -0.3, 0.08]), add(e, [0.04, -0.3, 0.03]), add(e, [0.07, -0.3, -0.08])], [[0.18, 0.32, 0.15], [0.25, 0.26, 0.07], [0.25, 0.34, -0.06]]], { folds: 5, amp: 0.045, top: 0.6, seed: 5, hem: 0.05 });
  fine(c, () => s.ell(add(c.j.gripR, [0.05, 0.04, 0.03]), [0.11, 0.045, 0.08], { k: 0.008 }));
});
const basket: Build = (s, h) => statue(s, h, { ...standing(1), hair: 'bun', traits: W, head: { yaw: -30, pitch: 6 }, handR: [-0.24, 1.1, 0.34], elbowR: [-1, -0.8, -0.2], palmR: palm([0, 1, 0], [-0.1, 0.2, 1], 0.6), handL: [0.12, 1.2, 0.22], elbowL: [1, -0.6, 0], palmL: palm([0, 0, -1], [-0.8, 0.5, 0], 0.6) }, (c) => {
  dressed(c, 9); toga(c, C, 1, { hem: 0.26, seed: 5, sinus: 0.26 });
  const H = headFrame(c, 1.1);
  s.detail(() => { s.ring(H(0, 0.115, -0.012), 0.07, 0.02, [0, 1, 0], { k: 0.006 }); spun(s, H(0, 0.13, -0.012), [0, 1, 0], [[0, 0.09], [0.035, 0.16], [0.07, 0.165]]); }, 0.02 * s.scale, 0.8);
});
const torch: Build = (s, h) => statue(s, h * 0.96, { ...standing(-1), hair: 'bun', traits: W, head: { yaw: 16, pitch: -4 }, handL: [0.36, 1.66, 0.14], elbowL: [1, -0.5, 0], fistL: true, handR: [-0.32, 1.42, 0.2], elbowR: [-1, -0.8, 0], palmR: palm([0.3, 0.3, 1], [0, 1, 0.1], 0.7) }, (c) => {
  dressed(c, 6); overfold(c, C, { y: 0.82, slant: 0.05, top: 1.32 });
  cloth(s, C, 1, [[[-0.2, 1.42, -0.09], [0, 1.44, -0.13], [0.2, 1.42, -0.09]], [[-0.26, 0.9, -0.13], [0, 0.9, -0.21], [0.24, 0.9, -0.15]], [[-0.29, 0.5, -0.1], [0, 0.44, -0.23], [0.27, 0.5, -0.12]]], { folds: 8, amp: 0.035, top: 0.4, seed: 4 });
  const g = c.j.gripL; fine(c, () => { s.tube([add(g, [0, -0.13, 0]), add(g, [0, 0.12, 0])], [0.018, 0.034], { k: 0.004 }); s.tube([add(g, [0, 0.13, 0]), add(g, [0.02, 0.21, -0.01]), add(g, [0.0, 0.29, -0.02])], [0.042, 0.036, 0.008], { k: 0.008 }); });
  const H = headFrame(c, 1.1); s.detail(() => { s.ring(H(0, 0.075, -0.012), 0.094, 0.013, H.B[1], { k: 0.005 }); }, 0.02 * s.scale, 0.8);
});
const veiled: Build = (s, h) => statue(s, h, { ...standing(1), hair: 'bun', traits: W, head: { yaw: -14, pitch: 10 }, handR: [-0.26, 1.3, 0.18], elbowR: [-1, -0.7, 0], fistR: true, holdR: [0.2, 1, 0], handL: [0.26, 1.02, 0.12], elbowL: [1, -0.1, -0.6], palmL: palm([-1, 0, 0.2], [0, -0.4, 1], 0.6) }, (c) => {
  dressed(c, 8); mantle(c, C, 1, { y0: 0.98, y1: 1.1, h0: 0.2, h1: 0.5, seed: 9, up: true, tail: 0 });
  const { j } = c, H = headFrame(c, 1.12);
  cloth(s, C * 0.9, 1, [
    [H(-0.1, 0.03, 0.04), H(-0.075, 0.115, 0.05), H(0, 0.142, 0.055), H(0.075, 0.115, 0.05), H(0.1, 0.03, 0.04)],
    [H(-0.115, -0.04, -0.02), H(-0.1, 0.07, -0.08), H(0, 0.11, -0.1), H(0.1, 0.07, -0.08), H(0.115, -0.04, -0.02)],
    [add(j.shoulderR, [0, 0.07, 0.03]), add(j.shoulderR, [0.07, 0.08, -0.1]), add(j.neck, [0, -0.02, -0.14]), add(j.shoulderL, [-0.07, 0.08, -0.1]), add(j.shoulderL, [0, 0.07, 0.03])],
    [[-0.27, 0.7, -0.02], [-0.16, 0.64, -0.19], [0, 0.62, -0.22], [0.16, 0.64, -0.19], [0.27, 0.7, -0.02]],
  ], { folds: 9, amp: 0.026, top: 0.15, seed: 4 });
  fine(c, () => { s.slab(add(j.gripL, [0.05, -0.02, 0.0]), [0.06, 0.32, 0.22], 0.008, { k: 0.004 }); const g = j.gripR; s.tube([add(g, [-0.03, -0.1, 0]), add(g, [0.05, 0.17, 0])], 0.014, { k: 0.003 }); });
});
const spinner: Build = (s, h) => statue(s, h, { ...standing(1), hair: 'bun', traits: W, head: { yaw: 14, pitch: 4 }, handL: [0.15, 1.4, 0.15], elbowL: [1, -0.5, 0.1], fistL: true, holdL: [0, 1, 0], handR: [-0.38, 0.98, 0.08], elbowR: [-1, 0.2, -0.6], palmR: palm([0.5, 0, 0.8], [-0.4, -0.9, 0.2], 0.4) }, (c) => {
  dressed(c, 4, false); overfold(c, C, { y: 0.86, slant: -0.05, top: 1.3 });
  const { T, j } = c; fine(c, () => { s.tube(spline([T(-0.12, 0.5, 0.09), T(-0.02, 0.36, 0.165), T(0.09, 0.22, 0.15), T(0.15, 0.13, 0.05)], 4), 0.018, { k: 0.006 }); s.tube([add(j.gripL, [-0.01, -0.12, 0.01]), add(j.gripL, [0.02, 0.2, 0])], 0.014, { k: 0.003 }); });
  cloth(s, C, 1, [[[-0.18, 1.42, -0.1], [0, 1.44, -0.13], [0.18, 1.42, -0.1]], [[-0.24, 0.9, -0.14], [0, 0.9, -0.21], [0.24, 0.9, -0.15]], [[-0.27, 0.3, -0.12], [0, 0.26, -0.24], [0.27, 0.3, -0.13]]], { folds: 8, amp: 0.035, top: 0.4, seed: 8 });
});

// ------------------------------------------------------------------ men
const vase: Build = (s, h) => statue(s, h, { ...pose(-1, 0.16), ...nude, hair: 'curly', head: { yaw: -26, pitch: 16 }, handR: [-0.08, 1.17, 0.27], elbowR: [-1, -0.4, 0], palmR: palm([0.4, 0, -1], [0.6, 0.7, 0], 0.7), handL: [0.0, 1.05, 0.27], elbowL: [1, -0.4, 0], palmL: palm([-0.4, 0.4, -1], [-1, 0.1, 0.1], 0.6) }, (c) => {
  hipCloth(c, C, 1, { y: 1.06, hem: 0.6, low: 0.62, seed: 5, tail: 0 }); bodice(c, C, { sleeves: false, waist: 0.12 }); chlamys(c, C, 1, { broad: true, hem: 0.62, wide: 0.26 });
  const g = add(c.j.gripR, [0.02, -0.02, 0.0]); fine(c, () => spun(s, g, [-0.12, 1, 0.05], [[-0.15, 0.03], [-0.13, 0.04], [-0.05, 0.068], [0.03, 0.05], [0.09, 0.021], [0.16, 0.02], [0.19, 0.036]]));
  post(s, 0.2, -0.14, 0.62, 0.2, 0.14);
});
const thinker: Build = (s, h) => statue(s, h, { ...pose(1, 0.15), ...nude, hair: 'cropped', head: { yaw: -30, pitch: 30 }, side: 10, handL: [0.03, 1.4, 0.23], elbowL: [1, -0.15, 0.45], palmL: palm([0.1, 0.3, -1], [-0.5, 0.85, -0.1], 0.95), handR: [-0.4, 0.92, 0.14], elbowR: [-1, 0, -0.5], palmR: palm([0.4, 0.2, 1], [-0.6, -0.4, 0.6], 0.8) }, (c) => {
  hipCloth(c, C, -1, { y: 1.04, hem: 0.56, low: 0.6, seed: 9, tail: 0.5 }); s.slab([0.22, 0.4, -0.13], [0.24, 0.8, 0.18], 0.01, { k: 0.006 });
});
const wreath: Build = (s, h) => statue(s, h, { ...pose(-1, 0.13, 0.03), ...nude, muscle: 1.1, hair: 'curly', hat: 'laurel', locks: { vol: 1.3 }, head: { yaw: -16, pitch: 14, tilt: -5 }, handL: [0.06, 1.03, 0.26], elbowL: [1, 0, 0], palmL: palm([0, -1, 0], [-0.6, -0.2, 0.7], 0.4), handR: [-0.32, 1.1, 0.18], elbowR: [-1, -0.2, -0.4], fistR: true }, (c) => {
  fine(c, () => { s.sheet([[[-0.18, 0.97, 0.3], [0.02, 0.95, 0.33], [0.2, 0.98, 0.26]], [[-0.15, 0.98, 0.16], [0.02, 0.97, 0.17], [0.2, 0.99, 0.12]]], 0.035, { k: 0.006 }); });
  cloth(s, C, 1, [[[-0.36, 1.06, 0.12], [-0.22, 1.05, -0.02], [0, 1.02, -0.16], [0.17, 1.04, -0.1], [0.24, 0.98, 0.1]], [[-0.34, 0.7, 0.12], [-0.25, 0.68, -0.08], [0, 0.6, -0.2], [0.19, 0.6, -0.13], [0.24, 0.66, 0.06]], [[-0.33, 0.44, 0.1], [-0.24, 0.36, -0.1], [0, 0.14, -0.21], [0.2, 0.1, -0.13], [0.23, 0.14, 0.02]]], { folds: 9, amp: 0.045, top: 0.6, seed: 5 });
  trunk(s, 0.16, -0.13, 0.7, 0.09, 4);
});
const reader: Build = (s, h) => statue(s, h, { ...pose(1, 0.13), ...nude, hair: 'short', beard: 'full', age: 0.5, head: { yaw: 18, pitch: 16 }, handL: [0.2, 1.16, 0.3], elbowL: [1, -0.6, 0], palmL: palm([0, 1, -0.3], [-0.2, 0.3, 1], 0.45), handR: [-0.27, 1.06, 0.08], elbowR: [-1, 0, -0.5], palmR: palm([1, 0, 0], [0.2, -0.8, 0.5], 0.5) }, (c) => {
  mantle(c, C, 1, { y0: 1.02, y1: 1.12, h0: 0.22, h1: 0.34, seed: 6, up: true, tail: 0 }); const e = lerp(c.j.elbowL, c.j.handL, 0.2);
  cloth(s, C, 1, [[add(e, [-0.05, 0.05, 0.05]), add(e, [0.02, 0.06, 0]), add(e, [0.06, 0.04, -0.07])], [add(e, [-0.04, -0.3, 0.07]), add(e, [0.04, -0.3, 0.02]), add(e, [0.07, -0.3, -0.08])], [add(e, [-0.03, -0.66, 0.05]), add(e, [0.04, -0.72, 0.02]), add(e, [0.07, -0.62, -0.08])]], { folds: 5, amp: 0.045, top: 0.6, seed: 5, hem: 0.05 });
  book(c, add(c.j.gripL, [-0.01, 0.1, 0.02]), 0.75); capsa(s, [-0.24, 0, -0.08], 0.09, 0.26);
});
const philosopher: Build = (s, h) => statue(s, h, { ...pose(-1, 0.14), ...nude, hair: 'balding', beard: 'long', age: 0.8, head: { yaw: -12, pitch: 10 }, traits: { nose: 1.2, brow: 1.3, hollow: 0.3 }, handR: [-0.05, 1.1, 0.27], elbowR: [-1, -0.3, 0], fistR: true, holdR: [1, 0.2, 0], handL: [0.24, 1.0, 0.18], elbowL: [1, 0, -0.4], palmL: palm([-1, 0, 0], [-0.1, -0.3, 1], 0.6) }, (c) => {
  toga(c, C, 1, { hem: 0.2, seed: 7, sinus: 0.22, arm: [0.24, 1.0, 0.1] }); scroll(s, add(c.j.gripR, [-0.13, -0.02, 0]), add(c.j.gripR, [0.14, 0.04, 0]), 0.032); capsa(s, [0.25, 0, 0.02], 0.1, 0.3);
});
const hercules: Build = (s, h) => statue(s, h, { ...pose(1, 0.18, 0.19), ...nude, muscle: 1.75, girth: 1.14, hair: 'curly', beard: 'curly', locks: { vol: 1.1 }, head: { yaw: 30, pitch: 8 }, traits: { nose: 1.15, brow: 1.4 }, handL: [0.2, 1.04, -0.02], elbowL: [1, 0, -0.3], fistL: true, handR: [-0.32, 1.0, 0.13], elbowR: [-1, 0, -0.5], fistR: true, holdR: [0, 1, 0] }, (c) => {
  const g = c.j.gripR; fine(c, () => { s.tube([[g[0] + 0.03, 0.08, g[2] + 0.06], [g[0] + 0.015, 0.45, g[2] + 0.04], g, add(g, [0.01, 0.12, -0.01])], [0.085, 0.066, 0.032, 0.036], { k: 0.01, bump: { size: 0.1, amp: 0.016, long: 1.6 } }); });
  // lion skin over the arm down to a stump
  const e = lerp(c.j.shoulderL, c.j.elbowL, 0.75);
  cloth(s, C, 1, [[add(e, [-0.07, 0.06, 0.05]), add(e, [0, 0.08, 0]), add(e, [0.06, 0.03, -0.09])], [add(e, [-0.02, -0.35, 0.05]), add(e, [0.05, -0.36, 0]), add(e, [0.05, -0.36, -0.12])], [[0.16, 0.42, 0.06], [0.3, 0.34, -0.02], [0.26, 0.44, -0.17]]], { folds: 5, amp: 0.035, top: 0.7, seed: 5, hem: 0.06 }); trunk(s, 0.2, -0.1, 0.62, 0.1, 2);
}, 0.76);
const warrior: Build = (s, h) => statue(s, h, { ...pose(-1, 0.17), ...nude, muscle: 1.5, hair: 'curly', head: { yaw: -20, pitch: 4 }, handR: [-0.15, 1.33, 0.2], elbowR: [-1, -0.7, 0], fistR: true, holdR: [0.2, 1, 0], handL: [0.31, 0.94, 0.02], elbowL: [1, 0, -0.7], fistL: true }, (c) => {
  chlamys(c, C, -1, { broad: true, hem: 0.3, wide: 0.25 }); roundShield(c, [0.36, 0.72, -0.02], [0.75, 0.1, 0.65], 0.29); crested(c); trunk(s, 0.19, -0.13, 0.46, 0.09, 6);
  fine(c, () => { s.tube([add(c.j.gripR, [-0.02, -0.12, 0]), add(c.j.gripR, [0.05, 0.19, 0])], 0.018, { k: 0.003 }); });
});
const general: Build = (s, h) => statue(s, h, { ...pose(1, 0.18, 0.18), ...nude, hair: 'short', beard: 'full', head: { yaw: -26, pitch: 8 }, traits: { nose: 1.15, brow: 1.2 }, handR: [0.0, 1.08, 0.26], elbowR: [-1, -0.3, 0], palmR: palm([0, 0, -1], [1, 0, 0], 0.6), handL: [0.33, 0.9, 0.08], elbowL: [1, 0, -0.6], fistL: true, holdL: [0.1, 1, 0.3] }, (c) => {
  mantle(c, C, 1, { y0: 0.98, y1: 1.1, h0: 0.24, h1: 0.4, seed: 12, up: true, tail: 0 }); crested(c, true); sword(s, add(c.j.gripL, [-0.03, 0.12, 0.05]), [0.1, -1, -0.25], 0.66, [1, 0, 0], { sheath: true }); trunk(s, -0.24, -0.06, 0.38, 0.1, 3);
});
const sage: Build = (s, h) => statue(s, h, { ...pose(1, 0.12), ...nude, hair: 'curly', beard: 'short', head: { yaw: -36, pitch: 6 }, handL: [0.24, 1.13, 0.16], elbowL: [1, 0.2, -0.3], palmL: palm([0, -1, 0], [-0.8, -0.2, 0.5], 0.5), handR: [-0.3, 0.88, 0.1], elbowR: [-1, 0, -0.6], fistR: true, holdR: [0.2, 0.3, 1] }, (c) => {
  hipCloth(c, C, 1, { y: 1.08, hem: 0.5, low: 0.62, seed: 12, tail: 0.6 }); chlamys(c, C, 1, { broad: true, hem: 0.5, wide: 0.24 }); scroll(s, add(c.j.gripR, [-0.02, -0.03, -0.14]), add(c.j.gripR, [0.02, 0.03, 0.14]), 0.03);
  // lyre on a post under his arm
  post(s, 0.27, 0.02, 0.62, 0.17, 0.17); fine(c, () => { s.ell([0.27, 0.72, 0.03], [0.1, 0.09, 0.05], { k: 0.008 }); for (const e of SIDES) s.tube(spline([[0.27 + e * 0.05, 0.76, 0.03], [0.27 + e * 0.12, 0.9, 0.03], [0.27 + e * 0.08, 1.04, 0.03]], 4), 0.02, { k: 0.005 }); s.tube([[0.16, 1.03, 0.03], [0.38, 1.03, 0.03]], 0.016, { k: 0.004 }); });
});

// ------------------------------------------------------------------ at the corners
const spear: Build = (s, h) => statue(s, h, { ...pose(1, 0.18, 0.18), ...nude, muscle: 1.6, girth: 1.06, hair: 'curly', beard: 'full', head: { yaw: 24, pitch: 4 }, handR: [-0.35, 1.12, 0.16], elbowR: [-1, -0.2, -0.4], fistR: true, holdR: [0, 1, 0.1], handL: [0.31, 0.98, 0.1], elbowL: [1, 0, -0.6], palmL: palm([0, -1, 0], [0.2, -0.4, 1], 0.6) }, (c) => {
  chlamys(c, C, 1, { broad: true, hem: 0.26, wide: 0.27, seed: 6 }); crested(c, true); roundShield(c, [0.3, 0.37, 0.12], [0.55, 0.15, 0.8], 0.33); const g = c.j.gripR; fine(c, () => { s.tube([[g[0], 0.02, g[2] + 0.05], add(g, [0, 0.45, -0.03])], 0.021, { k: 0.003 }); });
}, 0.86);
const orator: Build = (s, h) => statue(s, h, { ...pose(1, 0.14), hair: 'cropped', dress: 'robe', hem: 0.05, beard: 'short', head: { yaw: 28, pitch: 2 }, handR: [-0.1, 1.05, 0.26], elbowR: [-1, -0.2, 0], fistR: true, holdR: [1, 0.3, 0], handL: [0.42, 1.34, 0.3], elbowL: [1, -0.6, 0], palmL: palm([0, -0.4, 1], [0.6, 0.1, 0.8], 0.3) }, (c) => {
  toga(c, C, -1, { hem: 0.18, seed: 4, sinus: 0.26 }); scroll(s, add(c.j.gripR, [-0.13, -0.03, 0]), add(c.j.gripR, [0.13, 0.05, 0]), 0.032); capsa(s, [0.26, 0, -0.03], 0.1, 0.3);
});
const laureate: Build = (s, h) => statue(s, h, { ...pose(-1, 0.18, 0.18), ...nude, muscle: 1.45, hair: 'short', hat: 'laurel', head: { yaw: -26, pitch: 4 }, handL: [0.3, 0.96, 0.1], elbowL: [1, 0, -0.5], palmL: palm([0, -1, 0], [0, -0.3, 1], 0.6), handR: [-0.24, 1.2, 0.24], elbowR: [-1, -0.6, 0], fistR: true, holdR: [0, 1, 0.2] }, (c) => {
  chlamys(c, C, 1, { broad: true, hem: 0.34, wide: 0.26, seed: 9 }); hipCloth(c, C, 1, { y: 1.0, hem: 0.66, low: 0.72, seed: 3, tail: 0.3 }); roundShield(c, [0.32, 0.38, 0.09], [0.7, 0.1, 0.7], 0.34); const g = c.j.gripR; fine(c, () => { s.tube([add(g, [0, -0.1, -0.02]), add(g, [0, 0.24, 0.04])], [0.02, 0.026], { k: 0.003 }); s.ball(add(g, [0, 0.27, 0.05]), 0.04, { k: 0.004 }); });
}, 0.84);
const athlete: Build = (s, h) => statue(s, h, { ...pose(1, 0.16, 0.17), ...nude, muscle: 1.35, hair: 'curly', head: { yaw: -28, pitch: 12 }, handL: [0.19, 1.03, 0.04], elbowL: [1, 0, -0.4], palmL: palm([-1, 0, 0], [-0.4, -0.7, 0.4], 0.5), handR: [-0.32, 0.92, 0.12], elbowR: [-1, 0, -0.6], palmR: palm([0, -1, 0], [0, -0.3, 1], 0.5) }, (c) => {
  post(s, -0.31, 0.05, 0.5, 0.2, 0.2); fine(c, () => { spun(s, [-0.31, 0.5, 0.05], [0, 1, 0], [[0, 0.06], [0.03, 0.045], [0.1, 0.095], [0.22, 0.12], [0.3, 0.075], [0.35, 0.06], [0.38, 0.09]]); for (const e of SIDES) s.tube([[-0.31 + e * 0.07, 0.82, 0.05], [-0.31 + e * 0.15, 0.78, 0.05], [-0.31 + e * 0.11, 0.7, 0.05]], 0.014, { k: 0.004 }); });
  cloth(s, C, 1, [[[-0.38, 0.8, 0.0], [-0.3, 0.86, -0.04], [-0.22, 0.8, -0.08]], [[-0.38, 0.45, -0.07], [-0.3, 0.45, -0.1], [-0.2, 0.45, -0.12]], [[-0.38, 0.1, -0.08], [-0.28, 0.06, -0.12], [-0.17, 0.1, -0.13]]], { folds: 5, amp: 0.04, top: 0.6, seed: 5 }); trunk(s, 0.12, -0.13, 0.5, 0.08, 5);
}, 0.84);
const scholar: Build = (s, h) => statue(s, h, { ...pose(-1, 0.13), hair: 'wavy', dress: 'robe', hem: 0.05, beard: 'full', age: 0.6, head: { yaw: -12, pitch: 14 }, handL: [0.12, 1.14, 0.26], elbowL: [1, -0.5, 0], palmL: palm([0, 1, 0], [-0.6, 0, 0.8], 0.4), handR: [-0.08, 1.24, 0.27], elbowR: [-1, -0.5, 0], palmR: palm([0, -1, -0.2], [0.8, -0.2, 0.3], 0.5) }, (c) => { toga(c, C, 1, { hem: 0.18, seed: 9, sinus: 0.2, arm: [0.24, 1.08, 0.12] }); fine(c, () => { s.slab(add(c.j.gripL, [-0.05, 0.055, 0.03]), [0.24, 0.05, 0.19], 0.008, { k: 0.004 }); }); trunk(s, -0.25, -0.06, 0.4, 0.1, 7); });
const bareman: Build = (s, h) => statue(s, h, { ...pose(1, 0.16, 0.17), ...nude, muscle: 1.55, girth: 1.06, hair: 'short', beard: 'curly', head: { yaw: 34, pitch: 2 }, handR: [-0.33, 1.0, 0.06], elbowR: [-1, 0, -0.6], palmR: palm([0.6, 0, 0.6], [-0.1, -0.9, 0.4], 0.4), handL: [0.1, 1.2, 0.26], elbowL: [1, -0.6, 0], palmL: palm([0, 0, -1], [-1, 0.3, 0], 0.5) }, (c) => { hipCloth(c, C, 1, { y: 0.98, hem: 0.3, low: 0.46, seed: 7, tail: 0.6 }); const S = c.j.shoulderL; cloth(s, C, 1, [[add(S, [-0.05, 0.02, 0.1]), add(S, [-0.02, 0.08, 0.02]), add(S, [0, 0.03, -0.1])], [[0.2, 1.05, 0.16], [0.27, 1.1, 0.04], [0.2, 1.05, -0.16]], [[0.2, 0.7, 0.19], [0.31, 0.66, 0.06], [0.24, 0.6, -0.18]]], { folds: 5, amp: 0.04, top: 0.5, seed: 8 }); });
const priest: Build = (s, h) => statue(s, h, { ...pose(-1, 0.1), hair: 'long', dress: 'robe', hem: 0.04, beard: 'long', age: 0.7, head: { yaw: 6, pitch: 4 }, handR: [-0.36, 1.12, 0.3], elbowR: [-1, -0.5, -0.1], palmR: palm([0.2, 0.9, 0.4], [-0.3, 0.1, 1], 0.3), handL: [0.36, 1.1, 0.3], elbowL: [1, -0.5, -0.1], palmL: palm([-0.2, 0.9, 0.4], [0.3, 0.1, 1], 0.3) }, (c) => {
  crested(c, true); chlamys(c, C, 1, { broad: true, hem: 0.1, wide: 0.3, seed: 4 }); for (const e of SIDES) { const p = lerp(e > 0 ? c.j.elbowL : c.j.elbowR, e > 0 ? c.j.handL : c.j.handR, 0.45); cloth(s, C, 1, [[add(p, [-0.05, 0.05, 0.05]), add(p, [0, 0.06, 0]), add(p, [0.05, 0.05, -0.06])], [add(p, [-0.05, -0.2, 0.06]), add(p, [e * 0.03, -0.22, 0]), add(p, [0.05, -0.2, -0.1])], [add(p, [-0.05, -0.36, 0.03]), add(p, [e * 0.03, -0.44, -0.03]), add(p, [0.04, -0.36, -0.12])]], { folds: 4, amp: 0.035, top: 0.6, seed: 4 + e }); }
});

// ------------------------------------------------------------------ places
const rows: number[][] = [[-827.13, -258.01, 78.8], [-829.12, -293.39, 168.8], [-864.27, -291.04, 258.8], [-843.28, -176.39, 78.8], [-858.59, -144.44, 348.8], [-890.19, -159.98, 258.8]]
  .flatMap(([x, z, yaw], r) => { const [dx, dz] = [[0.6986, -3.5314], [-3.5314, -0.6986], [-0.6986, 3.5314], [-0.6986, 3.5314], [-3.5314, -0.6986], [0.6986, -3.5314]][r]; return Array.from({ length: 8 }, (_, i) => [+(x + dx * i).toFixed(2), +(z + dz * i).toFixed(2), 24.7, yaw]); });
const corners: number[][] = [
  [-820.7, -285.21, 78.8], [-819.55, -291.0, 78.8], [-820.75, -292.78, 168.8], [-824.87, -293.6, 168.8], [-827.8, -249.34, 78.8], [-826.65, -255.13, 78.8], [-829.58, -248.15, 348.8],
  [-864.75, -293.92, 258.8], [-863.6, -299.71, 258.8], [-857.69, -300.09, 168.8], [-861.81, -300.91, 168.8], [-871.84, -258.06, 258.8], [-870.7, -263.84, 258.8], [-870.65, -256.27, 348.8],
  [-847.69, -148.79, 78.8], [-848.83, -143.0, 78.8], [-850.62, -141.81, 348.8], [-854.74, -142.62, 348.8], [-840.59, -184.66, 78.8], [-841.74, -178.87, 78.8], [-841.79, -186.44, 168.8],
  [-891.73, -157.51, 258.8], [-892.88, -151.72, 258.8], [-887.56, -149.12, 348.8], [-891.68, -149.93, 348.8], [-884.64, -193.37, 258.8], [-885.78, -187.58, 258.8], [-882.85, -194.57, 168.8],
].map(([x, z, yaw]) => [x, z, 22.8, yaw]);
const ROW: Array<[string, string, Build]> = [
  ['geographie', 'Geography', geography], ['philosoph', 'Philosopher with a scroll', philosopher], ['fackel', 'Woman with a torch', torch], ['leser', 'Philosopher with an open book', reader], ['verschleierte', 'Veiled woman with a tablet', veiled],
  ['herkules', 'Hercules', hercules], ['spinnerin', 'Woman with a distaff', spinner], ['krieger', 'Warrior with a round shield', warrior], ['schale', 'Woman with a bowl', bowl], ['juengling-vase', 'Youth with a vase', vase],
  ['korbtraegerin', 'Basket-bearer', basket], ['feldherr', 'General with a helmet', general], ['denker', 'Youth lost in thought', thinker], ['dichter', 'Poet with a lyre', sage], ['bekraenzter', 'Wreathed youth', wreath],
];
const EDGE: Array<[string, string, Build]> = [['lanzentraeger', 'Warrior with lance and shield', spear], ['redner', 'Orator', orator], ['sieger', 'Laurelled warrior', laureate], ['athlet', 'Athlete beside a vase', athlete], ['gelehrter', 'Scholar with a book', scholar], ['mantelmann', 'Man in a cloak', bareman], ['priester', 'Priest with open arms', priest]];
const about = 'One of the 76 marble figures from Greek and Roman antiquity on the attic of the Parliament.';
const base = { about, place: 'Parlament, attic', artist: 'not established', year: 'about 1880', wall: 'context-1131', fixed: true, photo: 'parlament-attika' };
const A = share(rows, ROW.length, (i) => (i + Math.floor(i / 8) * 4) % ROW.length), B = share(corners, EDGE.length, (i) => (i * 3 + Math.floor(i / 7)) % EDGE.length);
export default works(
  ...ROW.map(([id, name, build], i) => ({ ...base, id: `parlament-attika-${id}`, name, ...A[i], build: (s: Sculpt) => build(s, 2.6) })),
  ...EDGE.map(([id, name, build], i) => ({ ...base, id: `parlament-ecke-${id}`, name, ...B[i], build: (s: Sculpt) => build(s, 2.8) })),
);

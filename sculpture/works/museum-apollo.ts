import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import type { HumanOpt } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { SIDES, TAU, bare, bodice, cloth, crisp, figure, fixed, folds, hipCloth, lap, laurel, kithara, mask, plinth, roll, ruff, sandals, skirt, strand, turnTo, val, type Fig } from './museum-lib.ts';

/** Kundmann's Apollo between two Muses on the attic of the Burgtheater, and Tilgner's nine poets below them. */
const BURG = 'Burgtheater', STONE = '#dcd5c8';
const open = (palm: V3, dir: V3, curl = 0.4, spread = 0.3) => ({ palm, dir, curl, spread });

/** loose curls falling on the neck and shoulders */
const curls = (c: Fig, list: V3[][], r = 0.017) => c.s.detail(() => { for (const l of list) { const p = spline(l, 5); c.s.tube(p, p.map((_, i) => r * (0.75 + 0.3 * Math.sin(i * 1.5)) * (1 - 0.5 * (i / p.length) ** 3)), { k: 0.004, folds: { n: 3, amp: r * 0.18, twist: 14 } }); } }, 0.014 * c.s.scale, 0.8);

/** arm post of the throne: base, winged sphinx bust, block, volute */
function armPost(s: Sculpt, x: number, z: number, e: number) {
  s.slab([x, 0.05, z], [0.24, 0.1, 0.24], 0.01, { k: 0.006 });
  s.slab([x, 0.13, z], [0.2, 0.06, 0.2], 0.02, { k: 0.006 });
  s.tube([[x, 0.15, z], [x, 0.24, z + 0.02], [x, 0.36, z], [x, 0.44, z]], [0.07, 0.085, 0.07, 0.062], { k: 0.01, folds: { n: 10, amp: 0.008, twist: 0 } });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; s.tube([[x + Math.sin(a) * 0.06, 0.3, z + Math.cos(a) * 0.06], [x + Math.sin(a) * 0.1, 0.4, z + Math.cos(a) * 0.1], [x + Math.sin(a) * 0.125, 0.43, z + Math.cos(a) * 0.125]], [0.02, 0.024, 0.01], { k: 0.005 }); }
  s.slab([x, 0.475, z], [0.24, 0.05, 0.24], 0.008, { k: 0.005 });
  // bust with Egyptian headcloth
  const H: V3 = [x, 0.655, z + 0.02];
  s.ell([x, 0.54, z], [0.085, 0.07, 0.075], { k: 0.02 });
  s.ell(H, [0.047, 0.06, 0.055], { k: 0.012 });
  s.tube([add(H, [0, 0.015, 0.052]), add(H, [0, -0.008, 0.062])], [0.007, 0.01], { k: 0.008 });
  for (const q of SIDES) { strand(s, [add(H, [0, 0.062, -0.01]), add(H, [q * 0.055, 0.03, 0]), add(H, [q * 0.066, -0.05, 0.01]), add(H, [q * 0.05, -0.12, 0.045])], [0.028, 0.03, 0.03, 0.026, 0.022], { k: 0.008, wrinkle: { n: 12, amp: 0.004 } }); s.ball(add(H, [q * 0.019, 0.012, 0.05]), 0.009, { k: 0.003, cut: true }); }
  void e;
}

function apollo(s: Sculpt) {
  s.tone = STONE; s.nearTris = 60000; s.farTris = 4200;
  s.stack([{ w: 2.3, d: 1.75, h: 0.18 }], 0);
  s.at({ pos: [-0.05, 0.16, -0.2], scale: 1.85 }, () => {
    const cell = 0.025;
    figure(s, cell, {
      dress: 'nude', muscle: 0.95, girth: 1.08, hair: 'curly', headScale: 1.08, traits: { nose: 1.1, brow: 0.7, lips: 1.1 }, toes: 14,
      pelvis: [0, 0.62, -0.1], lean: -3, side: 5, head: { yaw: 12, pitch: -2, tilt: -4 },
      footR: [-0.17, 0.07, 0.44], kneeR: [-0.25, 0.4, 1], footL: [0.27, 0.13, 0.3], kneeL: [0.35, 0.4, 1],
      handR: [-0.52, 1.86, 0.24], elbowR: [-1, -0.25, 0], palmR: open([0.3, 0.1, 1], [0.1, 1, 0.1], 0.35, 0.5),
      handL: [0.52, 1.1, 0.24], elbowL: [1, -0.6, -0.4], holdL: [0.35, 1, 0.05], gripRadius: 0.026,
    }, (c) => {
      const { j, F } = c, S = j.shoulderL, P = j.pelvis;
      // throne
      s.slab([0, 0.26, -0.22], [0.72, 0.52, 0.5], 0.02, { k: 0.01 });
      for (const e of SIDES) {
        armPost(s, e * 0.45, 0.2, e);
        s.slab([e * 0.45, 0.3, -0.16], [0.11, 0.42, 0.56], 0.01, { k: 0.008 });
        s.slab([e * 0.45, 0.53, -0.14], [0.17, 0.06, 0.62], 0.015, { k: 0.008 });
        // griffin's wing and scroll on the arm
        for (let i = 0; i < 6; i++) s.tube(spline([[e * 0.45, 0.58, -0.02 - i * 0.03], [e * 0.45, 0.68 + i * 0.012, -0.1 - i * 0.045], [e * 0.45, 0.7 + i * 0.022, -0.22 - i * 0.045]], 4), val([0.03, 0.034, 0.012], 4), { k: 0.006 });
        s.tube(Array.from({ length: 22 }, (_, i): V3 => { const a = i * 0.45, r = 0.085 * (1 - i / 26); return [e * 0.45, 0.65 + Math.sin(a) * r, 0.02 + Math.cos(a) * r]; }), 0.021, { k: 0.005 });
        // back posts: quiver-like drums with pine cones
        s.drum([e * 0.4, 0, -0.44], [e * 0.4, 0.98, -0.44], 0.075, { k: 0.006 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; s.limb([e * 0.4 + Math.sin(a) * 0.076, 0.08, -0.44 + Math.cos(a) * 0.076], [e * 0.4 + Math.sin(a) * 0.076, 0.92, -0.44 + Math.cos(a) * 0.076], 0.012, 0.012, { k: 0.004 }); }
        for (const y of [0.06, 0.55, 0.94]) s.ring([e * 0.4, y, -0.44], 0.086, 0.018, [0, 1, 0], { k: 0.004 });
        s.ell([e * 0.4, 1.07, -0.44], [0.066, 0.1, 0.066], { k: 0.006 }); for (let y = 0; y < 5; y++) for (let i = 0; i < 9; i++) { const a = ((i + (y % 2) / 2) / 9) * TAU, q = 0.066 * Math.sqrt(1 - ((y - 2) / 3) ** 2); s.ball([e * 0.4 + Math.sin(a) * q, 1.07 + (y - 2) * 0.033, -0.44 + Math.cos(a) * q], 0.017, { k: 0.004 }); };
      }
      s.slab([0, 0.62, -0.46], [0.75, 0.5, 0.08], 0.01, { k: 0.008 });
      // left foot on a step
      s.slab([0.24, 0.03, 0.33], [0.42, 0.11, 0.36], 0.008, { k: 0.004 });
      lap(c, cell, { hem: 0.1, seed: 7, folds: 11, amp: 0.018, lines: 6 });
      // the end sweeping between the feet to the ground
      cloth(s, cell, 1, [[[-0.06, 0.52, 0.3], [0.05, 0.5, 0.29], [0.17, 0.52, 0.26]], [[-0.1, 0.25, 0.37], [0.04, 0.25, 0.32], [0.16, 0.27, 0.28]], [[-0.16, 0.02, 0.36], [0.02, 0.02, 0.38], [0.17, 0.02, 0.28]]], { folds: 7, amp: 0.045, top: 0.5, seed: 3 });
      // mantle from the left shoulder across the body to the right hip
      cloth(s, cell, 1, [
        [add(S, [-0.05, 0.06, 0.03]), F(0.07, 0.36, 0.012), F(-0.03, 0.19, 0.012), [P[0] - 0.19, P[1] + 0.13, P[2] + 0.02]],
        [add(S, [0.03, 0.055, 0.03]), F(0.13, 0.28, 0.02), F(0.03, 0.1, 0.03), [P[0] - 0.2, P[1] + 0.05, P[2] + 0.1]],
        [add(S, [0.09, -0.02, 0.02]), F(0.16, 0.16, 0.03), F(0.08, 0.03, 0.05), [P[0] - 0.14, P[1] + 0.03, P[2] + 0.19]],
      ], { folds: 6, amp: 0.026, top: 0.9, seed: 6, fall: 0.3, cols: 56 });
      roll(s, 1, [[P[0] - 0.21, P[1] + 0.1, P[2] - 0.05], [P[0] - 0.17, P[1] + 0.07, P[2] + 0.13], F(0.0, 0.08, 0.03), [P[0] + 0.17, P[1] + 0.12, P[2] + 0.1]], 0.036, 4);
      folds(s, [[F(-0.13, 0.12, 0.02), F(0.0, 0.17, 0.03), F(0.11, 0.33, 0.02), add(S, [0.0, 0.07, 0.03])], [F(-0.1, 0.07, 0.03), F(0.05, 0.12, 0.03), F(0.14, 0.27, 0.03), add(S, [0.05, 0.05, 0.03])]], 0.014);
      // over the left shoulder down the back and round the arm
      cloth(s, cell, 1, [
        [add(S, [-0.08, 0.06, -0.03]), add(S, [0.02, 0.07, -0.02]), add(S, [0.07, 0.03, 0.03])],
        [add(S, [-0.1, -0.2, -0.15]), add(S, [0.1, -0.18, -0.12]), add(j.elbowL, [0.04, 0.02, 0.05])],
        [add(S, [-0.1, -0.55, -0.2]), add(S, [0.12, -0.6, -0.14]), add(j.elbowL, [0.05, -0.3, 0.02])],
      ], { folds: 7, amp: 0.045, top: 0.5, seed: 9, hem: 0.05 });
      // blown out behind the right arm
      const B = j.shoulderR;
      cloth(s, cell, 1, [
        [add(j.neck, [0.02, 0.0, -0.11]), add(B, [0.0, 0.02, -0.12]), add(B, [-0.12, 0.0, -0.15]), add(B, [-0.27, -0.03, -0.12])],
        [add(j.neck, [0.0, -0.22, -0.19]), add(B, [-0.04, -0.16, -0.18]), add(B, [-0.23, -0.12, -0.16]), add(B, [-0.43, -0.15, -0.08])],
        [add(j.neck, [-0.04, -0.45, -0.2]), add(B, [-0.08, -0.34, -0.16]), add(B, [-0.27, -0.3, -0.08]), add(B, [-0.47, -0.37, 0.0])],
        [add(j.neck, [-0.08, -0.65, -0.15]), add(B, [-0.1, -0.52, -0.1]), add(B, [-0.24, -0.48, 0.0]), add(B, [-0.42, -0.5, 0.06])],
      ], { folds: 8, amp: 0.055, top: 0.55, seed: 5, hem: 0.06, drift: 1.4, clear: 0.005 });
      sandals(c, 3);
      s.detail(() => laurel(c, undefined, 0.104), 0.022, 0.8);
      const H = j.head;
      curls(c, SIDES.flatMap((e) => [0, 1, 2].map((i): V3[] => [add(H, [e * 0.085, -0.02, -0.02 - i * 0.03]), add(H, [e * (0.112 - i * 0.02), -0.09, -0.02 - i * 0.03]), add(H, [e * (0.095 - i * 0.02), -0.16, 0.0 - i * 0.035]), add(H, [e * (0.125 - i * 0.02), -0.225, 0.03 - i * 0.04])])));
      crisp(s, 0.014, () => kithara(s, [0.42, 0.68, 0.22], 0.6, [norm([1, -0.32, 0.25]), norm([0.32, 1, 0.02]), [0, 0, 1]]));
    });
  });
}

/** Muse with bowed head, the comic mask before her left hip */
function museNorth(s: Sculpt) {
  s.tone = STONE; s.nearTris = 56000; s.farTris = 3000;
  s.stack([{ w: 1.45, d: 1.15, h: 0.16 }], 0);
  s.at({ pos: [0, 0.14, 0], scale: 1.84 }, () => {
    const cell = 0.025;
    figure(s, cell, {
      female: true, hair: 'curly', girth: 1.1, headScale: 1.08, traits: { nose: 1.0, lips: 1.1, brow: 0.2 }, side: -5, head: { yaw: -26, pitch: 24, tilt: 5 }, toes: 10,
      footL: [0.13, 0.07, 0.14], footR: [-0.12, 0.07, 0.0], kneeL: [0.2, 0, 1],
      handR: [0.12, 1.02, 0.29], elbowR: [-1, -0.4, 0.2], palmR: open([0, -1, -0.2], [0.8, -0.4, 0.3], 0.4, 0.3),
      handL: [0.35, 0.9, 0.2], elbowL: [1, 0, -0.3], palmL: open([-0.8, 0.2, 0.5], [-0.1, -0.7, 0.6], 0.6, 0.3),
    }, (c) => {
      const { j, F } = c, S = j.shoulderL;
      skirt(c, cell, { folds: 23, amp: 0.045, seed: 6, hem: 0.02, wide: 0.84 });
      bare(c, [-1], () => bodice(c, cell, { waist: 0.2, seed: 4 }));
      bare(c, [-1], () => {
      hipCloth(c, cell, 1, { y: 1.1, hem: 0.16, low: 0.62, seed: 7, tail: 0, folds: 9, slim: true, amp: 0.016 });
      folds(s, [
        [[-0.2, 1.05, 0.05], [-0.08, 0.98, 0.18], [0.07, 1.0, 0.2], [0.19, 1.06, 0.1]], [[-0.21, 1.0, 0.06], [-0.07, 0.88, 0.2], [0.09, 0.87, 0.2], [0.2, 0.96, 0.08]],
        [[-0.21, 0.93, 0.06], [-0.08, 0.77, 0.2], [0.07, 0.72, 0.21], [0.19, 0.82, 0.1]], [[-0.21, 0.86, 0.06], [-0.11, 0.66, 0.18], [0.02, 0.56, 0.21], [0.16, 0.66, 0.14]],
        [[-0.21, 0.78, 0.05], [-0.14, 0.55, 0.16], [-0.04, 0.4, 0.2], [0.1, 0.46, 0.18]], [[-0.21, 0.68, 0.03], [-0.17, 0.44, 0.12], [-0.09, 0.25, 0.18], [0.02, 0.27, 0.2]],
        [[-0.21, 0.55, -0.02], [-0.19, 0.33, 0.06], [-0.13, 0.16, 0.14]], [[-0.2, 0.9, -0.08], [-0.21, 0.55, -0.09], [-0.18, 0.2, -0.04]],
      ], 0.0185);
      // heavy roll on the right hip
      roll(s, 1, [[-0.1, 1.09, -0.17], [-0.23, 1.08, -0.04], [-0.24, 1.08, 0.09], [-0.12, 1.1, 0.18], [0.02, 1.13, 0.2]], 0.058, 2);
      // band from the hip over the left shoulder, crossing below the breast
      cloth(s, cell, 1, [
        [add(S, [-0.06, 0.07, 0.02]), F(0.06, 0.36, 0.012), F(-0.01, 0.23, 0.012), F(-0.11, 0.2, 0.02)],
        [add(S, [0.02, 0.06, 0.03]), F(0.12, 0.33, 0.02), F(0.06, 0.18, 0.02), F(-0.06, 0.12, 0.03)],
        [add(S, [0.08, 0.0, 0.03]), F(0.16, 0.24, 0.02), F(0.12, 0.1, 0.03), F(0.0, 0.04, 0.05)],
      ], { folds: 5, amp: 0.024, top: 0.9, seed: 3, fall: 0.3, cols: 56 });
      });
      cloth(s, cell, 1, [
        [add(S, [-0.07, 0.06, -0.05]), add(S, [0.02, 0.07, -0.03]), add(S, [0.07, 0.03, 0.03])],
        [add(S, [-0.12, -0.3, -0.17]), add(j.elbowL, [0.07, 0.06, -0.06]), add(j.elbowL, [0.05, 0.06, 0.05])],
        [add(S, [-0.12, -0.8, -0.19]), add(j.elbowL, [0.09, -0.42, -0.09]), add(j.elbowL, [0.06, -0.3, 0.06])],
        [add(S, [-0.12, -1.15, -0.2]), add(j.elbowL, [0.08, -0.66, -0.1]), add(j.elbowL, [0.04, -0.5, 0.06])],
      ], { folds: 8, amp: 0.05, top: 0.5, seed: 8, hem: 0.05 });
      sandals(c, 2);
      s.detail(() => { const m: V3 = [0.23, 0.83, 0.3], b = turnTo([0.05, -0.12, 1]);
        mask(s, m, 0.15, b);
        for (let i = 0; i < 13; i++) { const a = -2.5 + (i * 5) / 12; s.tube(spline([add(m, [Math.sin(a) * 0.09, Math.cos(a) * 0.13, 0.03]), add(m, [Math.sin(a) * 0.14, Math.cos(a) * 0.16 - 0.03, 0.03]), add(m, [Math.sin(a) * 0.12, Math.cos(a) * 0.14 - 0.1, 0.05]), add(m, [Math.sin(a) * 0.14, Math.cos(a) * 0.14 - 0.17, 0.02])], 4), val([0.018, 0.022, 0.018, 0.006], 4), { k: 0.004 }); } }, 0.018, 0.8);
    });
  });
}
/** short leaves or a band in the hair */
function crown(c: Fig, leaves: boolean) {
  const { s, j } = c, u = norm(add(j.headUp, [j.look[0] * -0.25, j.look[1] * -0.25, j.look[2] * -0.25])), x = norm(cross(u, j.look)), f = cross(x, u);
  if (leaves) return laurel(c, undefined, 0.1);
  s.detail(() => s.tube(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * TAU, y = 0.06 + 0.004 * Math.sin(a * 9); return add(j.head, [0, 1, 2].map((k) => u[k] * y + x[k] * Math.sin(a) * 0.1 + f[k] * Math.cos(a) * 0.112) as V3); }), 0.014, { k: 0.004, folds: { n: 3, amp: 0.004, twist: 30 } }), 0.02, 0.8);
}
/** Muse with a wreath, a dagger in the lowered right hand */
function museSouth(s: Sculpt) {
  s.tone = STONE; s.nearTris = 56000; s.farTris = 3000;
  s.stack([{ w: 1.45, d: 1.15, h: 0.16 }], 0);
  s.at({ pos: [0.02, 0.14, 0], scale: 1.82 }, () => {
    const cell = 0.025;
    figure(s, cell, {
      female: true, hair: 'bun', girth: 1.08, headScale: 1.08, traits: { nose: 1.1, chin: 1.05, brow: 0.6, frown: 0.4 }, side: 6, head: { yaw: 30, pitch: 10, tilt: -3 }, toes: 10,
      footR: [-0.2, 0.07, 0.12], footL: [0.1, 0.07, 0.0], kneeR: [-0.2, 0, 1],
      handR: [-0.45, 0.96, 0.2], elbowR: [-1, 0, -0.4], holdR: [0.12, 1, 0.25], gripRadius: 0.018,
      handL: [0.21, 1.35, 0.19], elbowL: [1, -0.7, 0], fistL: true,
    }, (c) => {
      const { j, F } = c, S = j.shoulderL;
      skirt(c, cell, { folds: 23, amp: 0.045, seed: 9, hem: 0.02, wide: 0.84 });
      bare(c, [1], () => bodice(c, cell, { waist: 0.2, seed: 7 }));
      bare(c, [1], () => folds(s, [0, 1, 2, 3].map((i) => [-1, -0.5, 0.15, 0.6, 1].map((u): V3 => F(u * 0.13, 0.5 - i * 0.045 - (1 - Math.abs(u)) * (0.06 + 0.02 * i), 0.02))), 0.012));
      bare(c, [-1], () => hipCloth(c, cell, -1, { y: 1.1, hem: 0.12, low: 0.5, seed: 4, tail: 0, folds: 9, slim: true, amp: 0.016 }));
      folds(s, [
        [[-0.16, 1.1, 0.12], [-0.02, 0.98, 0.19], [0.12, 0.92, 0.17], [0.21, 0.94, 0.03]], [[-0.18, 1.06, 0.1], [-0.05, 0.88, 0.2], [0.1, 0.78, 0.19], [0.21, 0.78, 0.04]],
        [[-0.19, 1.0, 0.09], [-0.09, 0.77, 0.2], [0.05, 0.62, 0.2], [0.19, 0.6, 0.06]], [[-0.2, 0.92, 0.08], [-0.13, 0.66, 0.19], [0.0, 0.46, 0.2], [0.16, 0.4, 0.1]],
        [[-0.2, 0.82, 0.08], [-0.16, 0.56, 0.18], [-0.05, 0.36, 0.2], [0.11, 0.24, 0.15]], [[0.21, 0.98, -0.04], [0.21, 0.6, -0.05], [0.19, 0.2, -0.03]], [[0.13, 0.98, -0.14], [0.12, 0.6, -0.17], [0.1, 0.2, -0.17]],
      ], 0.0185);
      // knot under the right breast, roll across to the left side
      roll(s, 1, [F(-0.13, 0.27, 0.02), F(-0.03, 0.22, 0.03), F(0.09, 0.2, 0.03), [0.2, 1.12, 0.02]], 0.036, 2);
      s.ell(F(-0.13, 0.26, 0.0), [0.045, 0.04, 0.03], { k: 0.03 });
      for (const q of [0, 1, 2]) s.tube(spline([F(-0.13, 0.25, 0.01), F(-0.12 + q * 0.03, 0.17, 0.01), F(-0.13 + q * 0.04, 0.09, 0.02)], 5), 0.013, { k: 0.014 });
      // the mantle drawn over the left shoulder, held by the hand, long down the side
      cloth(s, cell, 1, [
        [add(S, [-0.06, 0.07, 0.05]), add(S, [0.02, 0.075, 0.0]), add(S, [0.02, 0.05, -0.07]), add(S, [-0.1, 0.03, -0.13])],
        [add(j.elbowL, [-0.05, 0.08, -0.03]), add(j.elbowL, [0.02, 0.06, -0.07]), add(j.elbowL, [-0.02, 0.06, -0.14]), add(S, [-0.1, -0.3, -0.19])],
        [[0.2, 1.0, 0.05], [0.27, 0.95, 0.0], [0.24, 0.9, -0.12], [0.08, 0.8, -0.22]],
        [[0.22, 0.6, 0.05], [0.29, 0.5, 0.0], [0.25, 0.45, -0.13], [0.08, 0.35, -0.24]],
      ], { folds: 9, amp: 0.05, top: 0.5, seed: 5, hem: 0.05 });
      sandals(c, 2);
      crisp(s, 0.016, () => { const g = j.gripR, d = norm([0.12, 1, 0.25] as V3), at = (t: number): V3 => add(g, [d[0] * t, d[1] * t, d[2] * t]); s.tube([at(-0.13), at(0.13)], [0.021, 0.021], { k: 0.003 }); s.ball(at(0.15), 0.028, { k: 0.004 }); s.slab(at(-0.1), [0.1, 0.03, 0.04], 0.006, { k: 0.004 }); s.tube([at(-0.1), at(-0.2)], [0.02, 0.02], { k: 0.003, squash: [[1, 0, 0], 0.6] }); });
      crown(c, true);
    });
  });
}

/** bald dome over hair kept only at the sides */
function dome(c: Fig) {
  const { s, j } = c;
  s.detail(() => s.ell(add(j.head, add(mul(j.headUp, 0.053), mul(j.look, -0.017))), [0.0785, 0.082, 0.0945], { k: 0.012, basis: [norm(cross(j.headUp, j.look)), j.headUp, j.look] }), 0.02, 0.8);
}

/** colossal bust on a round foot, cut below the collar bones; `dress` in the figure's own metres */
function bust(o: HumanOpt, dress: (c: Fig) => void = () => {}) {
  return (s: Sculpt) => {
    s.tone = '#d8d2c6'; s.nearTris = 24000; s.farTris = 900;
    // 0.92 m high: the space between the foot and the architrave above
    const q = 0.63;
    s.at({ pos: [0, 0, 0], scale: q }, () => {
    s.lathe([[0, 0], [0.235, 0], [0.235, 0.05], [0.2, 0.075], [0.15, 0.1], [0.13, 0.14], [0.16, 0.17], [0.16, 0.2], [0, 0.2]], '#d8d2c6', 28);
    const k = 3.0, y0 = 0.18 - 1.405 * k;
    s.at({ pos: [0, y0, 0.02], scale: k }, () => figure(s, 0.016, { dress: 'nude', muscle: 0.5, handL: [0.45, 0.9, 0], handR: [-0.45, 0.9, 0], ...o }, (c) => {
      dress(c);
      // trimmed: straight below, the arms cut off in a curve
      const b = (0.18 - y0) / k;
      s.slab([0, b - 0.8, 0], [2, 1.6, 2], 0, { k: 0.002, cut: true });
      for (const e of SIDES) { s.slab([e * 0.545, 1.35, 0], [0.76, 2, 1], 0.02, { k: 0.01, rz: e * -13, cut: true }); s.ell([e * 0.24, b - 0.02, 0.04], [0.14, 0.085, 0.4], { k: 0.012, cut: true }); }
    }));
    });
  };
}
/** the bare body's distance from the middle of the chest every 5 degrees, measured once on a figure without hair, so that no cloth comes to lie on locks or beard */
let skin: Map<string, number> | undefined;
const measure = () => {
  const m = new Map<string, number>(), t = new Sculpt();
  figure(t, 0.03, { dress: 'nude', muscle: 0.5, handL: [0.45, 0.9, 0], handR: [-0.45, 0.9, 0], hair: 'bald' }, (c) => {
    for (let el = -40; el <= 65; el += 5) for (let az = 0; az < 360; az += 5) {
      const A = (az * Math.PI) / 180, E = (el * Math.PI) / 180;
      let r = el > 0 ? Math.min(0.5, 0.15 / Math.sin(E)) : 0.5;
      for (let i = 0; i < 80; i++) { const v = c.s.probe(c.T(Math.sin(A) * Math.cos(E) * r, 0.4 + Math.sin(E) * r, Math.cos(A) * Math.cos(E) * r - 0.01)); if (v < 0.001) break; r = Math.max(0.05, r - v * 0.6); }
      m.set(el + ',' + az, r);
    }
  });
  return m;
};
/** point over the skin seen from the middle of the chest: az from the front to the own left, el upwards, lifted by d */
const cast = (c: Fig, az: number, el: number, d = 0): V3 => {
  const m = (skin ??= measure()), A = (az * Math.PI) / 180, E = (el * Math.PI) / 180;
  const u = (((az % 360) + 360) % 360) / 5, v = Math.max(-40, Math.min(64.99, el)) / 5, i = Math.floor(u), j = Math.floor(v), at = (x: number, y: number) => m.get(y * 5 + ',' + ((x * 5) % 360))!;
  const r = d + (at(i, j) * (1 - u + i) + at(i + 1, j) * (u - i)) * (1 - v + j) + (at(i, j + 1) * (1 - u + i) + at(i + 1, j + 1) * (u - i)) * (v - j);
  return c.T(Math.sin(A) * Math.cos(E) * r, 0.4 + Math.sin(E) * r, Math.cos(A) * Math.cos(E) * r - 0.01);
};
const steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** cloth lying on the body: rows of elevation, each from azimuth a to b, given by functions of 0 (above) .. 1 (below) */
const lay = (c: Fig, top: number, low: number, a: (t: number) => number, b: (t: number) => number, d: number, thick: number, n = 24, m = 12) =>
  c.s.sheet(steps(0, 1, m).map((t) => steps(a(t), b(t), n).map((az) => cast(c, az, top + (low - top) * t, d))), thick, { k: 0.003 });
/** coat round the shoulders; `open` is half the opening in front in degrees above and below */
const jacket = (c: Fig, open: [number, number], top = 60) => lay(c, top, -34, (t) => open[0] + (open[1] - open[0]) * t, (t) => 360 - open[0] - (open[1] - open[0]) * t, 0.008, 0.024, 44, 12);
/** shirt or waistcoat in the opening */
const breast = (c: Fig, w: number, d = 0.003) => lay(c, 58, -34, () => -w, () => w, d, 0.014, 14, 12);
/** lapels turned back along the opening, with the notch under the collar */
const lapels = (c: Fig, open: [number, number], wide = 26, top = 46) => {
  const at = (t: number) => open[0] + (open[1] - open[0]) * t, w = (t: number) => (t < 0.2 ? 0.62 + t * 0.4 : 1.05 - (t - 0.2) * 0.75) * wide;
  for (const e of SIDES) c.s.sheet(steps(0, 1, 10).map((t) => steps(0, 1, 5).map((u) => cast(c, e * (at(t * 0.9) - 1 + w(t) * u), top - (top + 30) * t, 0.026 + 0.006 * Math.sin(u * Math.PI)))), 0.014, { k: 0.002 });
};
/** collar standing at the nape and falling on the coat; `h` its height, `fall` how far down it lies in degrees, `gap` its half opening in front */
const collar = (c: Fig, h: number, fall: number, gap: number, point = 0, thick = 0.022) => {
  const N = c.j.neck, az = steps(gap, 360 - gap, 34);
  const ring = (a: number, r: number, y: number): V3 => { const A = (a * Math.PI) / 180, f = Math.cos(A); return add(N, [Math.sin(A) * r, y - 0.02 * f, f * r * 1.02 - 0.006]); };
  const front = (a: number) => Math.max(0, Math.cos((a * Math.PI) / 180)) ** 3;
  const rows: V3[][] = [az.map((a) => ring(a, 0.074, h * 0.35)), az.map((a) => ring(a, 0.08, h)), az.map((a) => ring(a, 0.094, h * 0.7))];
  for (const u of [0.35, 0.7, 1]) rows.push(az.map((a) => cast(c, a, 60 - (fall + point * front(a)) * u, 0.03)));
  c.s.sheet(rows, thick, { k: 0.002 });
};
/** neckcloth wound round the neck */
const stock = (c: Fig, n = 3, h = 0.022) => { for (let i = 0; i < n; i++) c.s.tube(steps(0, 360, 28).map((a): V3 => { const A = (a * Math.PI) / 180, f = Math.cos(A); return add(c.j.neck, [Math.sin(A) * 0.07, 0.004 + i * h - 0.02 * f + 0.004 * Math.sin(A * 2 + i * 2), f * 0.074 - 0.004]); }), 0.0145, { k: 0.004 }); };
/** knot with two loops and short ends */
const bow = (c: Fig, w = 0.06) => {
  const K = add(cast(c, 0, 56, 0), [0, 0.004, 0.03]);
  for (const e of SIDES) {
    c.s.tube(spline([K, add(K, [e * w * 0.5, 0.012, 0.006]), add(K, [e * w, 0.004, -0.008])], 4), val([0.008, 0.015, 0.013], 4), { k: 0.004 });
    c.s.tube(spline([K, cast(c, e * 5, 46, 0.026), cast(c, e * 8, 34, 0.02)], 4), val([0.008, 0.011, 0.014], 4), { k: 0.003 });
  }
  c.s.ell(add(K, [0, 0, 0.006]), [0.013, 0.015, 0.012], { k: 0.003 });
};
const knobs = (c: Fig, els: number[], az = 0, r = 0.0085, d = 0.012) => { for (const p of els.map((el) => cast(c, az, el, d))) c.s.ball(p, r, { k: 0.002 }); };
/** gathered frill down the breast from the knot, with scalloped ends */
const jabot = (c: Fig, w: number, low: number, d = 0.02) => {
  const falls = steps(-1, 1, 6).map((u, i) => spline([58, 44, 28, low + 3 * (i % 2)].map((el, r) => cast(c, u * w * [0.3, 0.6, 0.85, 1][r], el, d)), 4));
  falls.forEach((p, i) => c.s.tube(p, val(i % 2 ? [0.007, 0.01, 0.012, 0.012] : [0.008, 0.013, 0.016, 0.015], 4), { k: 0.003 }));
};

const poets: Array<[string, string, string, HumanOpt, ((c: Fig) => void)?]> = [
  ['calderon', 'Pedro Calderón de la Barca', 'The Spanish dramatist Calderón with the pointed beard and stiff collar of his time.', { hair: 'long', beard: 'vandyke', age: 0.5, head: { yaw: 10, pitch: 2 }, traits: { nose: 1.15, hook: 0.5, long: 1.12, hollow: -0.25, jaw: 0.98, brow: 0.8 }, locks: { recede: 0.5, twirl: 0.7, ends: -0.115 } }, (c) => {
    // closed doublet with buttons, the golilla standing stiff like a dish under the beard
    lay(c, 60, -34, () => 0, () => 360, 0.006, 0.022, 48, 12); knobs(c, [30, 17, 4, -9, -22], 0, 0.0095, 0.021);
    const N = c.j.neck, dish = (r: number, y: number, z = 0) => steps(0, 360, 36).map((a): V3 => { const A = (a * Math.PI) / 180, f = Math.cos(A); return add(N, [Math.sin(A) * r * 1.12, y - 0.03 * f * (r / 0.12), f * r + z]); });
    c.s.sheet([dish(0.068, 0.022), dish(0.095, 0.02, 0.003), dish(0.122, 0.024, 0.006)], 0.012, { k: 0.003 });
  }],
  ['shakespeare', 'William Shakespeare', 'William Shakespeare, high forehead and hair falling over the ears.', { hair: 'bob', beard: 'goatee', age: 0.4, head: { yaw: -8, pitch: 2 }, traits: { nose: 1.05, long: 1.1, brow: 0.6, hollow: -0.45, jaw: 1.0, lips: 1.1 }, locks: { recede: 1, ends: -0.1, span: 0.7 } }, (c) => {
    // buttoned doublet, the plain linen collar falling broad over it, its strings untied
    lay(c, 60, -34, () => 0, () => 360, 0.005, 0.022, 48, 12); knobs(c, [16, 4, -8, -20], 0, 0.0095, 0.02);
    collar(c, 0.03, 24, 7, 12); for (const e of SIDES) c.s.tube(spline([cast(c, e * 3, 52, 0.034), cast(c, e * 4, 36, 0.03), cast(c, e * 7, 20, 0.024)], 4), 0.005, { k: 0.002 });
    dome(c);
  }],
  ['moliere', 'Molière', 'Molière in the great wig of the age of Louis XIV with a lace cravat.', { hair: 'allonge', beard: 'moustache', age: 0.3, head: { yaw: 12, pitch: 0 }, traits: { nose: 1.2, lips: 1.35, brow: 0.9, hollow: -0.7, jaw: 1.1, smile: 0.4 }, locks: { span: 0.75, vol: 1.1 } }, (c) => {
    // collarless coat, a knot under the chin and the lace cravat in gathered falls
    breast(c, 32); jacket(c, [16, 26]); stock(c, 2); jabot(c, 13, 2); jabot(c, 10, 22, 0.034); c.s.ell(cast(c, 0, 56, 0.03), [0.03, 0.02, 0.02], { k: 0.005 });
    for (const e of SIDES) knobs(c, [34, 22, 10, -2], e * 34, 0.009, 0.022);
  }],
  ['lessing', 'Gotthold Ephraim Lessing', 'Gotthold Ephraim Lessing with bag wig and neckcloth.', { hair: 'queue', age: 0.25, head: { yaw: -14, pitch: -2 }, traits: { nose: 1.02, jaw: 1.14, hollow: -0.9, lips: 1.15, brow: 0.6, smile: 0.5, long: 0.96 } }, (c) => { breast(c, 34); knobs(c, [6, -6, -18]); jacket(c, [14, 27]); stock(c, 3); jabot(c, 9, 20); collar(c, 0.03, 8, 26); for (const e of SIDES) knobs(c, [30, 17, 4, -9], e * 36, 0.01, 0.022); }],
  ['goethe', 'Johann Wolfgang von Goethe', 'Johann Wolfgang von Goethe in old age, the neck bare, after the photograph.', { hair: 'wavy', age: 0.75, head: { yaw: -16, pitch: -2 }, traits: { nose: 1.2, hook: 0.5, brow: 0.9, chin: 1.1, long: 1.04, lips: 0.9, hollow: -0.85, jaw: 1.12 }, locks: { recede: 0.6, wave: 0.012, ends: -0.04 } }],
  ['schiller', 'Friedrich Schiller', 'Friedrich Schiller with long hair and open shirt collar.', { hair: 'long', age: 0.2, head: { yaw: 14, pitch: -4 }, traits: { nose: 1.22, hook: 0.75, long: 1.1, hollow: -0.12, chin: 1.12, jaw: 0.97, brow: 0.7 }, locks: { recede: 0.35, part: 0.4, wave: 0.014, ends: -0.13, flip: 0.012, vol: 1.15 } }, (c) => { lay(c, 40, -34, (t) => -14 - 20 * t, (t) => 14 + 20 * t, 0.002, 0.012, 14, 10); jacket(c, [24, 24], 52); lapels(c, [24, 24], 24, 40); collar(c, 0.03, 20, 17, 22); }],
  ['hebbel', 'Friedrich Hebbel', 'Friedrich Hebbel with high forehead and full beard under the chin.', { hair: 'short', beard: 'mutton', age: 0.5, head: { yaw: 10, pitch: 0 }, traits: { nose: 1.05, brow: 0.9, long: 1.02, hollow: -0.6, jaw: 1.12, frown: 0.4 }, locks: { recede: 0.9, part: -0.5 } }, (c) => { breast(c, 36); knobs(c, [16, 2, -12]); jacket(c, [20, 16]); lapels(c, [20, 16]); stock(c, 3); bow(c, 0.05); collar(c, 0.032, 12, 30); }],
  ['grillparzer', 'Franz Grillparzer', 'Franz Grillparzer in his later years, hair brushed forward at the sides, high collar.', { hair: 'wavy', beard: 'mutton', age: 0.9, head: { yaw: -8, pitch: 4 }, traits: { nose: 1.15, long: 1.08, lips: 0.85, smile: -0.4, hollow: -0.45, jaw: 1.0 }, locks: { recede: 0.5, part: 0.6, ends: -0.03 } }, (c) => { breast(c, 36); knobs(c, [12, -4]); jacket(c, [22, 14]); lapels(c, [22, 14], 28); stock(c, 4, 0.021); bow(c, 0.042); collar(c, 0.05, 14, 32); }],
  ['halm', 'Friedrich Halm', 'Friedrich Halm (Eligius von Münch-Bellinghausen), once director of this theatre, with moustache and side whiskers.', { hair: 'short', beard: 'sideburns', age: 0.5, head: { yaw: 12, pitch: 0 }, traits: { nose: 1.1, jaw: 1.12, hollow: -0.7, brow: 0.8 }, locks: { recede: 0.5, part: 0.7, span: 0.8 } }, (c) => { breast(c, 36); knobs(c, [16, 2, -12]); jacket(c, [20, 18]); lapels(c, [20, 18], 24); stock(c, 3); bow(c, 0.06); collar(c, 0.034, 12, 30); c.s.detail(() => { const { head: H, look: f } = c.j, x = norm(cross([0, 1, 0], f)); for (const e of SIDES) c.s.tube([0, 1, 2].map((i): V3 => add(H, [f[0] * (0.112 - i * 0.012) + x[0] * e * (0.004 + i * 0.022), -0.052 - i * 0.008, f[2] * (0.112 - i * 0.012) + x[2] * e * (0.004 + i * 0.022)])), [0.012, 0.013, 0.004], { k: 0.004 }); }, 0.02, 0.8); }],
];
void sub; void lerp; void plinth; void ruff;

const w = (key: string, id: string, name: string, about: string, artist: string, year: string, photo: string, build: (s: Sculpt) => void) => fixed([key], { id, name, about, artist, year, photo, series: BURG }, build);
export default works(
  w('burg-apollo', 'burg-apollo', 'Apollo', 'Apollo enthroned as leader of the Muses on the attic towards the Ring, right arm raised, the lyre at his side.', 'Carl Kundmann', '1888', 'burg-apollo', apollo),
  w('burg-muse-north', 'burg-muse-thalia', 'Thalia', 'Muse of comedy beside Apollo, a bearded mask before her hip. Which of the two Muses is which is not recorded.', 'Carl Kundmann', '1888', 'burg-musen', museNorth),
  w('burg-muse-south', 'burg-muse-melpomene', 'Melpomene', 'Muse of tragedy beside Apollo, wreathed, a dagger in her lowered hand.', 'Carl Kundmann', '1888', 'burg-musen', museSouth),
  ...poets.map(([key, name, about, o, dress]) => w('burg-bust-' + key, 'burg-dichter-' + key, name, about + ' Colossal bust above a window of the loggia.', 'Viktor Tilgner', 'um 1886', 'burg-dichter', bust(o, dress))),
);

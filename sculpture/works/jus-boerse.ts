import type { Work } from '../lib/work.ts';
import { add, chiton, cloth, crested, hipCloth, lad, lerp, nude, roll, skirt, spots, stand, stump, sweep, tail, val, woman, spline, type Fig, type Pose, type Sculpt, type V3 } from './jus-lib.ts';

/** Six figures before the attic of the stock exchange on the Schottenring, after "Börse Wien 02" and "Börse Wien 03"; names are not established, they go by what is seen. */
const T = '#ecd09a';
const on = (s: Sculpt, o: Pose, f: (c: Fig, C: number) => void) => stand(s, { tone: T, h: 2.06, slab: [0.86, 0.72, 0.09] }, o, f);

/** helmeted woman, right hand raised beside the head, left arm wrapped in the long mantle whose end falls in zigzags */
const athena = (s: Sculpt) => on(s, woman({
  hair: 'wavy', head: { yaw: -8, pitch: 6 }, side: 2, handR: [-0.36, 1.48, 0.2], elbowR: [-0.8, -1, 0.1], palmR: { palm: [0.5, 0.1, 0.8], dir: [0.1, 1, 0.05], curl: 0.7 }, handL: [0.07, 1.2, 0.23], elbowL: [1, -0.5, -0.1], palmL: { palm: [0, -0.2, -1], dir: [-1, 0.05, 0.1], curl: 0.5 },
}), (c, C) => {
  const { j } = c, E = j.elbowL, H = j.handL, S = j.shoulderL;
  skirt(c, C, { hem: 0.03, folds: 19, amp: 0.05, seed: 6, top: 0.4, wide: 0.86 }); chiton(c, C, { sleeves: true, seed: 5, soft: true });
  hipCloth(c, C, 1, { y: 1.12, hem: 0.16, low: 0.2, seed: 8, tail: 0, folds: 13, amp: 0.045, slim: true });
  // upper edge drawn across the breast to the wrapped arm, and the arm in its cloth
  cloth(c.s, C, 1, [
    [c.F(-0.15, 0.2, 0.02), c.F(-0.06, 0.24, 0.04), c.F(0.04, 0.3, 0.04), add(H, [0.05, 0.06, 0.03]), add(lerp(E, H, 0.4), [0.02, 0.07, 0.03]), add(E, [0.05, 0.04, 0])],
    [c.F(-0.15, 0.13, 0.03), c.F(-0.05, 0.15, 0.05), c.F(0.05, 0.18, 0.06), add(H, [0.06, -0.03, 0.05]), add(lerp(E, H, 0.4), [0.03, -0.03, 0.06]), add(E, [0.07, -0.05, 0])],
    [c.F(-0.15, 0.05, 0.03), c.F(-0.04, 0.05, 0.06), c.F(0.06, 0.04, 0.08), add(H, [0.09, -0.2, 0.03]), add(lerp(E, H, 0.4), [0.04, -0.24, 0.06]), add(E, [0.08, -0.26, 0])],
  ], { folds: 7, amp: 0.035, top: 0.8, seed: 3, hem: 0.03, fall: 0.3 });
  cloth(c.s, C, 1, [[add(S, [-0.09, 0.07, 0.04]), add(S, [-0.02, 0.085, 0]), add(S, [-0.05, 0.05, -0.08])], [add(lerp(S, E, 0.5), [-0.03, 0.02, 0.08]), add(lerp(S, E, 0.5), [0.08, 0.03, 0.0]), add(lerp(S, E, 0.5), [0.0, 0, -0.1])], [add(E, [-0.02, 0.03, 0.08]), add(E, [0.09, 0, 0]), add(E, [0.02, -0.02, -0.1])]], { folds: 5, amp: 0.035, top: 0.8, seed: 4, hem: 0 });
  tail(c, C, add(E, [0.02, 0, 0.03]), 0.98, 1, 7); tail(c, C, add(E, [0.0, 0, -0.07]), 0.8, 1, 3); crested(c, { crest: 0.7, visor: true });
});
/** nude youth, hand on the hip, a chlamys rolled over the left shoulder and arm */
const hermes = (s: Sculpt) => on(s, lad({
  head: { yaw: -34, pitch: 10, tilt: -4 }, side: 8, twist: 6, pelvis: [-0.05, 0.945, 0], footR: [-0.07, 0.07, -0.04], footL: [0.2, 0.09, 0.13], kneeL: [0.1, 0, 1],
  handR: [-0.24, 1.0, -0.07], elbowR: [-1, 0.1, -0.15], palmR: { palm: [1, 0, 0], dir: [0.35, -0.7, -0.5], curl: 0.55 }, handL: [0.3, 1.08, 0.24], elbowL: [0.5, -0.6, -1], palmL: { palm: [-0.6, -0.4, 0.4], dir: [-0.2, -0.3, 1], curl: 0.6 },
}), (c, C) => {
  const { j } = c, S = j.shoulderL, E = j.elbowL, H = j.handL; nude(c);
  // roll on the shoulder, the bunched cloth over upper arm and forearm, two ends below
  cloth(c.s, C, 1, [
    [add(S, [-0.1, -0.02, 0.1]), add(S, [-0.07, 0.07, 0.06]), add(S, [-0.06, 0.09, -0.02]), add(S, [-0.09, 0.03, -0.1])],
    [add(S, [-0.02, -0.12, 0.11]), add(S, [0.06, 0.0, 0.07]), add(S, [0.07, 0.01, -0.04]), add(S, [0.0, -0.1, -0.12])],
    [add(E, [-0.05, 0.08, 0.1]), add(E, [0.08, 0.08, 0.05]), add(E, [0.09, 0.04, -0.05]), add(E, [0.0, 0.02, -0.12])],
    [add(lerp(E, H, 0.5), [-0.05, -0.02, 0.05]), add(lerp(E, H, 0.4), [0.07, 0.03, 0.04]), add(E, [0.1, -0.08, -0.04]), add(E, [0.02, -0.12, -0.12])],
    [add(lerp(E, H, 0.5), [-0.03, -0.24, 0.05]), add(lerp(E, H, 0.4), [0.09, -0.26, 0.04]), add(E, [0.12, -0.3, -0.04]), add(E, [0.04, -0.32, -0.12])],
    [add(lerp(E, H, 0.5), [-0.02, -0.46, 0.05]), add(lerp(E, H, 0.4), [0.07, -0.54, 0.03]), add(E, [0.09, -0.48, -0.05]), add(E, [0.03, -0.42, -0.12])],
  ], { folds: 7, amp: 0.05, top: 0.8, seed: 6, hem: 0.06, clear: 0.004 });
  roll(c.s, 1, [add(S, [-0.13, -0.16, 0.13]), add(S, [-0.09, 0.03, 0.09]), add(S, [-0.05, 0.1, 0.0]), add(S, [-0.06, 0.02, -0.11])], 0.036, 4);
  stump(c.s, 0.1, -0.17, 0.74, 0.085, 2);
});
/** woman with her hand on the hip, a gathered mantle slung from the left shoulder */
const matron = (s: Sculpt) => on(s, woman({
  hair: 'bun', head: { yaw: -10, pitch: 8 }, side: -3, girth: 1.04, handR: [-0.235, 1.03, 0.0], elbowR: [-1, 0.1, -0.1], palmR: { palm: [0.6, -0.3, 0.6], dir: [0.6, -0.8, 0.1], curl: 0.5 }, handL: [0.27, 0.84, 0.14], elbowL: [0.8, 0, -0.6], palmL: { palm: [-0.8, 0, 0.3], dir: [0, -1, 0.1], curl: 0.6 },
}), (c, C) => {
  const { j } = c, S = j.shoulderL, E = j.elbowL, H = j.handL;
  skirt(c, C, { hem: 0.03, folds: 23, amp: 0.045, seed: 3, top: 0.4, wide: 0.92 }); chiton(c, C, { sleeves: true, seed: 6, soft: true });
  // overdress to the shins, slung folds between hip and knee
  hipCloth(c, C, 1, { y: 1.1, hem: 0.24, low: 0.3, seed: 8, tail: 0, slim: true, folds: 9 }); sweep(c, 1, 1.0, 0.5, 6, C, 0.045);
  // the rolled mantle runs from the left shoulder to the girdle and down over the arm
  roll(c.s, 1, [add(S, [-0.1, 0.05, -0.07]), add(S, [-0.09, 0.08, 0.03]), c.F(0.08, 0.36, 0.03), c.F(0.12, 0.2, 0.05), c.F(0.15, 0.06, 0.06), add(H, [-0.03, 0.03, 0.02])], 0.045, 5);
  cloth(c.s, C, 1, [
    [add(S, [-0.06, 0.08, 0.05]), add(S, [0.02, 0.075, 0.02]), add(S, [0.02, 0.03, -0.09])], [add(lerp(S, E, 0.6), [-0.04, 0.02, 0.1]), add(lerp(S, E, 0.6), [0.08, 0.02, 0.02]), add(lerp(S, E, 0.6), [0.03, 0, -0.12])],
    [add(lerp(E, H, 0.5), [-0.05, 0.02, 0.09]), add(lerp(E, H, 0.4), [0.08, 0.0, 0.02]), add(lerp(E, H, 0.3), [0.05, -0.02, -0.12])], [add(H, [-0.05, -0.2, 0.05]), add(H, [0.07, -0.24, 0.0]), add(H, [0.06, -0.2, -0.16])], [add(H, [-0.04, -0.56, 0.05]), add(H, [0.08, -0.68, 0.0]), add(H, [0.07, -0.52, -0.17])],
  ], { folds: 7, amp: 0.045, top: 0.7, seed: 7, hem: 0.06, clear: 0.005 });
});
/** girl fastening her cloak on the right shoulder, after the Diana of Gabii */
const gabii = (s: Sculpt) => on(s, woman({
  hair: 'bun', girth: 0.95, head: { yaw: -34, pitch: 8, tilt: -4 }, side: 6, footR: [-0.07, 0.07, -0.01], footL: [0.13, 0.09, 0.12], kneeL: [0.15, 0, 1], kneeR: [-0.05, 0, 1], handR: [-0.17, 1.6, 0.13], elbowR: [-1, 0.55, 0.15], palmR: { palm: [0.2, -0.8, -0.4], dir: [0.8, -0.4, -0.2], curl: 0.55 }, handL: [-0.06, 1.5, 0.19], elbowL: [0.9, -0.7, 0.25], palmL: { palm: [-0.2, 0.2, -1], dir: [-0.8, 0.5, -0.1], curl: 0.55 },
}), (c, C) => {
  const { j } = c, R = j.shoulderR, L = j.elbowL;
  skirt(c, C, { hem: 0.12, folds: 17, amp: 0.05, seed: 7, top: 0.45, wide: 0.78 }); chiton(c, C, { sleeves: true, seed: 5, soft: true });
  // girt tunic: overfold over the hips, folds running obliquely down to the left foot
  hipCloth(c, C, -1, { y: 1.07, hem: 0.62, low: 0.55, seed: 5, tail: 0, slim: true, folds: 10 }); sweep(c, -1, 1.0, 0.3, 7, C, 0.05);
  // the cloak: up from the back over the right shoulder, one end falling from the left forearm
  cloth(c.s, C, 1, [[add(R, [0.06, 0.07, 0.06]), add(R, [0.02, 0.08, -0.02]), add(R, [0.03, 0.02, -0.1])], [add(R, [0.06, -0.12, 0.12]), add(R, [-0.05, -0.1, 0.05]), add(R, [0.0, -0.14, -0.12])], [add(R, [0.09, -0.42, 0.15]), add(R, [-0.06, -0.46, 0.06]), add(R, [-0.02, -0.5, -0.15])], [add(R, [0.13, -0.66, 0.17]), add(R, [-0.04, -0.88, 0.08]), add(R, [-0.01, -0.95, -0.16])]], { folds: 6, amp: 0.05, top: 0.7, seed: 9, hem: 0.06, drift: 1, clear: 0.004 });
  tail(c, C, add(L, [-0.02, -0.0, 0.01]), 0.5, 1, 3);
});
/** nude youth, left hand laid on the breast, right arm hanging */
const youth = (s: Sculpt) => on(s, lad({
  hair: 'cropped', head: { yaw: -8, pitch: 7 }, side: -5, pelvis: [0.02, 0.95, 0], footL: [0.1, 0.07, -0.02], footR: [-0.13, 0.07, 0.1], kneeR: [-0.15, 0, 1],
  handL: [-0.03, 1.3, 0.21], elbowL: [1, -0.9, 0], palmL: { palm: [0, 0, -1], dir: [-1, 0.2, 0], curl: 0.35 }, handR: [-0.27, 0.86, 0.06], elbowR: [-1, 0, -0.6], palmR: { palm: [0.9, 0, 0.1], dir: [0.05, -1, 0.15], curl: 0.5 },
}), (c, C) => {
  nude(c); stump(c.s, 0.21, -0.1, 0.7, 0.105, 5);
  cloth(c.s, C, 1, [[[0.12, 0.74, 0.0], [0.21, 0.77, 0.04], [0.32, 0.72, -0.05]], [[0.12, 0.45, 0.02], [0.23, 0.42, 0.06], [0.35, 0.45, -0.05]], [[0.13, 0.12, 0.04], [0.24, 0.05, 0.08], [0.37, 0.14, -0.05]]], { folds: 5, amp: 0.045, top: 0.5, seed: 6, hem: 0.05 });
});
/** woman swaying to the right, one arm thrown up, the mantle wound round her legs */
const dancer = (s: Sculpt) => on(s, woman({
  hair: 'long', head: { yaw: -6, pitch: -4, tilt: -6 }, side: 10, twist: -8, pelvis: [0.05, 0.94, 0], footR: [-0.18, 0.09, 0.08], footL: [0.02, 0.07, -0.03], kneeR: [-0.1, 0, 1], handR: [-0.38, 1.86, 0.1], elbowR: [-1, 0.0, 0], palmR: { palm: [0.6, 0.3, 0.7], dir: [0.15, 1, 0.1], curl: 0.35, spread: 0.3 }, handL: [0.42, 0.88, 0.12], elbowL: [1, 0, -0.4], palmL: { palm: [-0.2, -1, 0.2], dir: [0.6, -0.6, 0.4], curl: 0.4 },
}), (c, C) => { skirt(c, C, { hem: 0.05, folds: 18, amp: 0.05, seed: 9, top: 0.4, wide: 0.86 }); chiton(c, C, { sleeves: true, seed: 5, soft: true }); hipCloth(c, C, -1, { y: 1.03, hem: 0.14, low: 0.12, seed: 6, tail: 0, slim: true }); sweep(c, -1, 0.95, 0.2, 8, C, 0.055); });
void lerp; void spline; void val; type _ = V3;

const row: Array<[string, string, string, number, number, (s: Sculpt) => void]> = [
  ['athene', 'Woman with helmet', 'Helmeted woman of the Athena type.', -261.53, -1043.71, athena], ['hermes', 'Youth with a cloak', 'Nude youth, a cloak over his shoulder.', -265.94, -1040.68, hermes],
  ['matrone', 'Woman in a mantle', 'Woman in chiton and mantle, a hand on her hip.', -270.34, -1037.65, matron], ['gabii', 'Woman fastening her cloak', 'After the antique Diana of Gabii.', -274.75, -1034.61, gabii],
  ['juengling', 'Youth', 'Nude youth, a hand on his breast.', -279.16, -1031.58, youth], ['taenzerin', 'Woman with raised arm', 'Woman in a wind-blown dress, one arm raised.', -283.57, -1028.55, dancer],
];
export default row.map(([k, name, about, x, z, build]): Work => ({
  id: `jus-boerse-${k}`, name, about: `${about} One of six figures before the attic on the Schottenring.`, place: 'Alte Börse, attic', artist: '', year: 'about 1877', photo: `jus-boerse-${k}`, series: 'Stock exchange, attic', wall: 'context-1925', fixed: true, ...spots([[x, z, 22.9, 214.5]]), build,
}));

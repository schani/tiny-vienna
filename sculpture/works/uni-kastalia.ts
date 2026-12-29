import { works } from '../lib/work.ts';
import { PLACES } from './uni-places.ts';
import { SIDES, add, bare, bearing, cloth, crisp, figure, folds, lerp, mul, norm, place, spline, thighs, val, type Sculpt, type V3 } from './uni-lib.ts';

/** Kastalia by Edmund Hellmer (1910) in the great court. The base with basin and mask belongs to the house; here: throne block, bronze serpent, figure. +z = the side of the basin. */
const C = 0.022, K = 1.4, STEP = 0.56, SEAT = 1.32;

function kastalia(s: Sculpt) {
  s.tone = 'marble'; s.nearTris = 58000; s.farTris = 3200;
  // block of the seat, step for the feet, low slab before it
  s.piece(() => {
    s.slab([0, SEAT / 2, -0.21], [1.0, SEAT, 0.64], 0.012, { k: 0.004 });
    s.slab([0, STEP / 2, 0.26], [1.0, STEP, 0.48], 0.012, { k: 0.004 });
    s.slab([0, 0.09, 0.52], [1.0, 0.18, 0.42], 0.012, { k: 0.004 });
  }, 0.026);
  place(s, 0, STEP, -0.18, 0, K, () => figure(s, C, {
    female: true, hair: 'bun', locks: { wave: 1.3, vol: 1.15 }, dress: 'nude', muscle: 0.1, headScale: 1.0, neck: 0.03, girth: 0.98, traits: { nose: 1.05, lips: 0.95, chin: 1.0, long: 1.06, brow: 0.2 }, head: { yaw: 4, pitch: -7 },
    pelvis: [0, 0.645, -0.08], lean: -1, footL: [0.085, 0.07, 0.36], footR: [-0.085, 0.07, 0.34], kneeL: [0.12, 0.3, 1], kneeR: [-0.12, 0.3, 1], toes: 6,
    handR: [0.05, 0.75, 0.29], elbowR: [-1, -0.2, -0.5], palmR: { palm: [0, -1, 0], dir: [0.45, -0.12, 0.85], curl: 0.22 }, handL: [0.13, 0.765, 0.28], elbowL: [1, -0.2, -0.5], palmL: { palm: [0, -1, 0], dir: [-0.55, -0.15, 0.8], curl: 0.25 },
  }, (c) => {
    const { j, F, T } = c;
    // robe like a wet veil: breasts under it, long fine folds running together over the lap
    for (const e of SIDES) s.ell(F(e * 0.076, 0.31, -0.034), [0.064, 0.064, 0.062], { k: 0.04 });
    s.limb(T(0, 0.2, 0), T(0, -0.05, -0.01), 0.122, 0.16, { k: 0.06, squash: [[0, 0, 1], 0.84] });
    thighs(c, C, { hem: [0.02, 0.03, 0.02, 0.03, 0.02], seed: 5, folds: 15, amp: 0.026, sag: 0.045, lines: 4 });
    // from the arms the stuff hangs in one sheet: over the upper arm, open below the elbow, down to the seat
    for (const e of SIDES) {
      const [S, E, H] = e > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR];
      s.limb(lerp(S, E, 0.02), lerp(S, E, 0.98), 0.058, 0.05, { k: 0.03, folds: { n: 5, amp: 0.003, twist: 0.5 } }); s.limb(E, lerp(E, H, 0.8), 0.047, 0.038, { k: 0.03, folds: { n: 5, amp: 0.003, twist: 0.6 } });
      cloth(s, C, 1, [
        [add(j.neck, [e * 0.03, -0.02, -0.07]), add(S, [-e * 0.05, 0.045, -0.055]), add(S, [e * 0.0, 0.0, -0.06]), add(lerp(S, E, 0.5), [e * 0.02, 0, -0.045])],
        [T(e * 0.05, 0.25, -0.12), T(e * 0.11, 0.24, -0.115), T(e * 0.165, 0.22, -0.09), add(E, [e * 0.01, -0.03, -0.045])],
        [T(e * 0.05, -0.0, -0.13), T(e * 0.13, -0.0, -0.13), T(e * 0.19, 0.0, -0.09), add(E, [e * 0.0, -0.14, 0.0])],
        [T(e * 0.05, -0.12, -0.15), T(e * 0.14, -0.12, -0.15), [e * 0.24, 0.56, -0.17], [e * 0.26, 0.565, -0.02]],
      ], { folds: 7, amp: 0.02, top: 0.35, seed: 4 + e, hem: 0.012, clear: 0.002, fall: 0.4 });
      // the web of cloth under the forearm
      cloth(s, C, 1, [[add(E, [0, -0.03, 0.0]), add(lerp(E, H, 0.4), [0, -0.03, 0]), add(lerp(E, H, 0.8), [0, -0.025, 0])], [add(E, [e * 0.01, -0.13, 0.03]), add(lerp(E, H, 0.4), [e * 0.03, -0.1, 0]), add(lerp(E, H, 0.8), [e * 0.03, -0.06, 0])], [[e * 0.23, 0.66, 0.02], [e * 0.2, 0.72, 0.12], [e * 0.15, 0.76, 0.2]]], { folds: 4, amp: 0.016, top: 0.4, seed: 7 + e, clear: false });
    }
    bare(c, [-1, 1], () => {
    cloth(s, C, 1, [
      [add(j.shoulderR, [0.02, 0.055, 0.02]), F(-0.07, 0.49, 0.004), F(0, 0.45, 0.004), F(0.07, 0.49, 0.004), add(j.shoulderL, [-0.02, 0.055, 0.02])],
      [F(-0.16, 0.3, 0.004), F(-0.078, 0.3, 0.004), F(0, 0.3, 0.006), F(0.078, 0.3, 0.004), F(0.16, 0.3, 0.004)],
      [F(-0.16, 0.12, 0.012), F(-0.07, 0.12, 0.012), F(0, 0.12, 0.012), F(0.07, 0.12, 0.012), F(0.16, 0.12, 0.012)],
      [add(j.pelvis, [-0.18, 0.06, 0.06]), add(j.pelvis, [-0.08, 0.07, 0.15]), add(j.pelvis, [0, 0.05, 0.17]), add(j.pelvis, [0.08, 0.07, 0.15]), add(j.pelvis, [0.18, 0.06, 0.06])],
    ], { folds: 15, amp: 0.0075, top: 0.3, seed: 6, thick: 0.02, fall: 0.2 });
    const L: V3[][] = [];
    for (const e of SIDES) for (let i = 0; i < 5; i++) L.push([F(e * (0.12 - i * 0.016), 0.45, 0.006), F(e * (0.12 - i * 0.022), 0.3, 0.008), F(e * (0.1 - i * 0.02), 0.16, 0.01), add(j.pelvis, [e * (0.08 - i * 0.016), 0.08, 0.17])]);
    folds(s, L, 0.0062, { k: 0.012 });
    });
    // the train: over the edge of the step and down to the slab, spreading to the left
    cloth(s, C, 1, [
      [add(j.kneeR, [-0.09, -0.12, 0.05]), add(j.kneeR, [0, -0.1, 0.1]), add(lerp(j.kneeL, j.kneeR, 0.5), [0, -0.16, 0.07]), add(j.kneeL, [0, -0.1, 0.1]), add(j.kneeL, [0.09, -0.12, 0.05])],
      [[-0.21, 0.14, 0.33], [-0.1, 0.15, 0.42], [0, 0.13, 0.42], [0.1, 0.15, 0.43], [0.22, 0.14, 0.34]],
      [[-0.25, 0.02, 0.42], [-0.11, 0.045, 0.5], [0, 0.03, 0.52], [0.12, 0.045, 0.52], [0.27, 0.02, 0.42]],
      [[-0.27, -0.12, 0.49], [-0.12, -0.11, 0.53], [0, -0.12, 0.54], [0.13, -0.11, 0.53], [0.3, -0.12, 0.49]],
      [[-0.29, -0.25, 0.53], [-0.13, -0.255, 0.58], [0, -0.258, 0.6], [0.14, -0.255, 0.58], [0.33, -0.255, 0.53]],
    ], { folds: 13, amp: 0.036, top: 0.35, seed: 8, hem: 0.02, clear: 0.002, fall: 0.3, drift: 0.6 });
    // hanging over the front edge of the seat beside the legs
    for (const e of SIDES) cloth(s, C, e, [
      [[0.16, 0.6, 0.12], [0.24, 0.57, 0.06], [0.3, 0.55, -0.02]], [[0.17, 0.5, 0.25], [0.25, 0.5, 0.19], [0.31, 0.49, 0.13]], [[0.18, 0.25, 0.27], [0.25, 0.24, 0.23], [0.3, 0.26, 0.18]], [[0.19, 0.03, 0.31], [0.26, 0.02, 0.27], [0.31, 0.03, 0.21]],
    ], { folds: 5, amp: 0.03, top: 0.5, seed: 3 + e, hem: 0.02, clear: 0.002 });
  }));
  // bronze serpent lying round the block, the head raised beside the step
  s.piece(() => {
    const p = spline([[0.72, 0.17, 0.74], [0.7, 0.1, 0.62], [0.62, 0.06, 0.46], [0.6, 0.06, 0.1], [0.64, 0.07, -0.25], [0.55, 0.07, -0.58], [0.2, 0.07, -0.64], [-0.3, 0.07, -0.63], [-0.6, 0.075, -0.52], [-0.64, 0.08, -0.2], [-0.58, 0.07, 0.1], [-0.6, 0.06, 0.36], [-0.57, 0.05, 0.56], [-0.6, 0.04, 0.7], [-0.68, 0.03, 0.76]], 6), n = p.length - 1;
    s.tube(p, p.map((_, i) => { const t = i / n; return t < 0.05 ? 0.045 : 0.045 + 0.045 * Math.sin(Math.min(1, t * 1.15) * Math.PI) * (t > 0.87 ? (1 - t) / 0.13 + 0.2 : 1) - 0.03 * Math.max(0, t - 0.7) * 3.3; }), { m: 'bronzeGreen', k: 0.004, bump: { size: 0.03, amp: 0.003 } });
    s.ell([0.71, 0.195, 0.8], [0.058, 0.04, 0.085], { m: 'bronzeGreen', k: 0.02 }); for (const e of SIDES) s.ball([0.71 + e * 0.036, 0.22, 0.83], 0.013, { m: 'bronzeGreen', k: 0.004 });
  }, 0.02);
}
void crisp; void mul; void norm;

const [x, z, y, yaw] = PLACES.kastalia;
export default works({ id: 'uni-kastalia', name: 'Kastalia', place: 'University, arcaded court', artist: 'Edmund Hellmer', year: '1910', about: 'The guardian of the spring of wisdom sits above her fountain in a robe like wet cloth; a bronze serpent lies round her block.', x, z, y, facing: bearing(yaw), fixed: true, photo: 'uni-kastalia', close: [1.6, 2.4], build: kastalia });

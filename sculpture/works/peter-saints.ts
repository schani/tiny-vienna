import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { human, putto, type HumanOpt, type Joints } from '../lib/figure.ts';
import { drape, type DrapeOpt } from '../lib/drape.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { plumes } from './saints.ts';
import { onPeter } from './peter.ts';

const STONE = '#dcd9d2';
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** gilt ring behind the head, upright */
export function halo(s: Sculpt, j: Joints, r0: number, r1: number, dx = 0) {
  s.at({ pos: add(j.head, [dx, 0.05, -0.13]), rx: 90 }, () => s.lathe([[r0, -0.008], [r1, -0.008], [r1, 0.008], [r0, 0.008], [r0, -0.008]], 'gold', 40));
}
/** barefoot apostle in a girded robe */
export function apostle(s: Sculpt, o: HumanOpt) {
  s.tone = STONE;
  s.nearTris = 24000;
  s.farTris = 1000;
  const j = human(s, { dress: 'robe', headScale: 1.04, ...o });
  s.focus(j.head, 0.2);
  return j;
}
/** cloth wound from the hip over the body to the far shoulder and falling behind it */
export const mantle = (s: Sculpt, rails: V3[][], o: DrapeOpt = {}) => drape(s, rails, { folds: 6, amp: 0.04, top: 0.5, thick: 0.035, ...o });
/** flat blade from a to b */
export const plank = (s: Sculpt, a: V3, b: V3, w0: number, w1: number, d: number, m: string) => {
  s.piece(() => s.tube([a, lerp(a, b, 0.5), b], [w0 / 2, (w0 + w1) / 4, w1 / 2], { m, k: 0, squash: [[0, 0, 1], (d * 2) / (w0 + w1)] }), 0.019);
};

function simon(s: Sculpt) {
  s.at({ scale: 1.19 }, () => s.piece(() => {
    const j = apostle(s, {
      hair: 'curly', beard: 'short', age: 0.6, twist: 10, side: -3, head: { yaw: 52, pitch: 10, tilt: 4 }, footL: [0.16, 0.07, 0.1], footR: [-0.16, 0.07, 0.14], kneeR: [-0.2, 0, 1], toes: 18,
      handR: [-0.36, 1.32, 0.2], elbowR: [-1, 0.1, -0.2], palmR: { palm: [0, -1, 0.1], dir: [-0.6, -0.4, 0.6], curl: 0.7, spread: 0.4 },
      handL: [0.2, 1.17, 0.26], elbowL: [1, -0.5, -0.1], palmL: { palm: [0, -0.4, -1], dir: [-0.8, -0.2, 0.3], curl: 0.35, spread: 0.4 },
    });
    mantle(s, [[[-0.2, 1.5, 0.05], [-0.04, 1.42, 0.15], [0.12, 1.47, 0.12], [0.22, 1.5, 0]], [[-0.2, 1.34, 0.12], [0, 1.3, 0.18], [0.16, 1.32, 0.16], [0.27, 1.34, 0.02]], [[-0.1, 1.2, 0.17], [0.06, 1.17, 0.2], [0.2, 1.17, 0.18], [0.3, 1.18, 0.04]]], { folds: 5, amp: 0.02 });
    mantle(s, [[[-0.18, 1.14, 0.06], [0, 1.12, 0.16], [0.17, 1.14, 0.14], [0.26, 1.16, 0.02]], [[-0.24, 0.84, 0.1], [0, 0.82, 0.22], [0.2, 0.84, 0.2], [0.32, 0.86, 0.02]], [[-0.27, 0.42, 0.14], [-0.02, 0.5, 0.28], [0.18, 0.56, 0.24], [0.34, 0.5, 0.02]], [[-0.3, 0.1, 0.2], [-0.06, 0.24, 0.32], [0.18, 0.36, 0.27], [0.36, 0.3, 0.02]]], { folds: 8, amp: 0.045, drift: 0.8 });
    mantle(s, [[[0.2, 1.2, 0.16], [0.29, 1.2, 0.06], [0.3, 1.18, -0.06]], [[0.26, 0.85, 0.18], [0.38, 0.82, 0.05], [0.38, 0.8, -0.1]], [[0.28, 0.5, 0.18], [0.44, 0.44, 0.05], [0.42, 0.42, -0.12]]], { folds: 4, amp: 0.05 });
    halo(s, j, 0.185, 0.25);
    plank(s, [-0.4, 1.3, 0.22], [-0.38, 0.02, 0.26], 0.11, 0.09, 0.014, 'gold');
    s.detail(() => { for (const i of range(30)) s.ball([-0.338 + i * 0.0004, 1.2 - i * 0.039, 0.222 + i * 0.0012], 0.013, { m: 'gold', k: 0 }); s.limb([-0.54, 1.335, 0.21], [-0.22, 1.335, 0.23], 0.013, 0.013, { m: '#7d5c22', k: 0 }); }, 0.012);
  }, 0.047));
}
function thaddaeus(s: Sculpt) {
  s.at({ scale: 1.19 }, () => s.piece(() => {
    const j = apostle(s, {
      hair: 'long', beard: 'short', age: 0.2, twist: 6, side: 4, head: { yaw: 14, pitch: 12, tilt: -6 }, footL: [0.13, 0.07, 0.16], footR: [-0.14, 0.07, 0.06], kneeL: [0.1, 0, 1],
      handR: [-0.2, 1.12, 0.3], elbowR: [-1, -0.3, -0.1], palmR: { palm: [0, -1, 0], dir: [0.4, -0.5, 0.7], curl: 0.4, spread: 0.3 },
      handL: [0.52, 1.24, 0.3], elbowL: [0.6, -1, -0.2], palmL: { palm: [-0.3, 0.6, 0.6], dir: [0.8, 0.1, 0.5], curl: 0.35, spread: 0.6 },
    });
    mantle(s, [[[-0.22, 1.49, 0], [-0.1, 1.45, 0.13], [0.06, 1.44, 0.14], [0.21, 1.49, 0.02]], [[-0.29, 1.3, 0.06], [-0.1, 1.3, 0.19], [0.08, 1.3, 0.19], [0.26, 1.34, 0.08]], [[-0.36, 1.16, 0.1], [-0.12, 1.18, 0.22], [0.08, 1.2, 0.2], [0.26, 1.22, 0.1]]], { folds: 6, amp: 0.022 });
    mantle(s, [[[-0.22, 1.1, 0.1], [0, 1.08, 0.18], [0.16, 1.1, 0.14]], [[-0.18, 0.8, 0.18], [0.04, 0.78, 0.24], [0.24, 0.8, 0.14]], [[-0.1, 0.46, 0.24], [0.1, 0.42, 0.3], [0.32, 0.5, 0.16]], [[0.02, 0.12, 0.28], [0.2, 0.1, 0.32], [0.38, 0.2, 0.16]]], { folds: 6, amp: 0.05, drift: 0.6 });
    mantle(s, [[[-0.24, 1.44, -0.02], [-0.3, 1.36, 0.06], [-0.34, 1.24, 0.14]], [[-0.36, 1.05, -0.05], [-0.44, 1.0, 0.04], [-0.42, 0.98, 0.14]], [[-0.38, 0.6, -0.08], [-0.48, 0.55, 0.03], [-0.42, 0.56, 0.14]]], { folds: 4, amp: 0.05 });
    mantle(s, [[lerp(j.shoulderL, j.elbowL, 0.6), j.elbowL, lerp(j.elbowL, j.handL, 0.7)], [add(j.elbowL, [-0.1, -0.2, 0]), add(j.elbowL, [0.02, -0.24, 0]), add(j.handL, [-0.06, -0.24, -0.02])], [add(j.elbowL, [-0.1, -0.42, 0]), add(j.elbowL, [0.02, -0.5, 0]), add(j.handL, [-0.12, -0.42, -0.04])]], { folds: 4, amp: 0.045 });
    halo(s, j, 0.18, 0.245, -0.03);
    s.detail(() => s.tube([[-0.2, 1.1, 0.33], [-0.27, 0.78, 0.33], [-0.35, 0.42, 0.34], [-0.42, 0.0, 0.34]], [0.03, 0.036, 0.044, 0.056], { m: '#2e2422', k: 0.01 }), 0.024);
  }, 0.047));
}
function paul(s: Sculpt) {
  s.at({ scale: 1.19 }, () => s.piece(() => {
    const j = apostle(s, {
      hair: 'balding', beard: 'long', age: 0.8, twist: 12, side: -2, head: { yaw: 30, pitch: 4, tilt: 0 }, footL: [0.24, 0.07, 0.16], footR: [-0.12, 0.07, 0.04], kneeL: [0.3, 0, 1], hem: 0.1,
      handR: [-0.36, 0.86, 0.18], elbowR: [-0.8, -0.2, -0.6], fistR: true,
      handL: [0.6, 1.5, 0.16], elbowL: [0.5, -1, 0], palmL: { palm: [-0.6, 0.2, 0.7], dir: [0.4, 1, 0.1], curl: 0.35, spread: 0.5 },
    });
    mantle(s, [[[-0.22, 1.47, 0.02], [-0.06, 1.42, 0.14], [0.1, 1.45, 0.13], [0.24, 1.48, 0.02]], [[-0.28, 1.24, 0.1], [-0.08, 1.22, 0.2], [0.12, 1.28, 0.18], [0.3, 1.36, 0.06]], [[-0.32, 0.95, 0.12], [-0.1, 0.98, 0.22], [0.12, 1.1, 0.2], [0.34, 1.26, 0.04]]], { folds: 6, amp: 0.03 });
    mantle(s, [[[-0.2, 1.06, 0.1], [-0.02, 1.04, 0.19], [0.17, 1.08, 0.12]], [[-0.27, 0.74, 0.16], [-0.02, 0.72, 0.25], [0.2, 0.8, 0.18]], [[-0.3, 0.4, 0.18], [-0.06, 0.38, 0.26], [0.16, 0.6, 0.24]], [[-0.3, 0.08, 0.18], [-0.12, 0.06, 0.24], [0.06, 0.36, 0.26]]], { folds: 7, amp: 0.05, drift: 0.7 });
    mantle(s, [[lerp(j.shoulderL, j.elbowL, 0.2), lerp(j.shoulderL, j.elbowL, 0.9), lerp(j.elbowL, j.handL, 0.35)], [[0.28, 1.0, -0.08], [0.4, 0.98, -0.02], [0.5, 1.02, 0.04]], [[0.3, 0.6, -0.12], [0.44, 0.52, -0.04], [0.54, 0.6, 0.02]], [[0.3, 0.14, -0.12], [0.44, 0.1, -0.04], [0.5, 0.2, 0.02]]], { folds: 5, amp: 0.06 });
    halo(s, j, 0.2, 0.27, -0.02);
    plank(s, [-0.36, 0.98, 0.2], [-0.24, 0.04, 0.2], 0.05, 0.04, 0.016, 'gold');
    s.detail(() => { s.tube([[-0.38, 1.02, 0.2], [-0.395, 1.12, 0.2], [-0.41, 1.24, 0.2]], [0.018, 0.024, 0.018], { k: 0.004 }); s.ball([-0.415, 1.27, 0.2], 0.03, { k: 0.004 }); s.limb([-0.47, 1.02, 0.2], [-0.29, 1.045, 0.2], 0.016, 0.016, { k: 0.004 }); }, 0.017);
  }, 0.047));
}
/** right arm flung up, left hand holding the end of the mantle; tree stump at his side */
function preacher(s: Sculpt) {
  s.at({ scale: 1.19 }, () => s.piece(() => {
    const j = apostle(s, {
      hair: 'curly', beard: 'full', age: 0.6, twist: -8, side: 5, lean: -2, head: { yaw: -22, pitch: -26, tilt: 6 }, footL: [0.22, 0.07, 0.18], footR: [-0.1, 0.07, 0.02], kneeL: [0.25, 0, 1], hem: 0.08,
      handR: [-0.52, 1.72, 0.1], elbowR: [-0.6, -0.8, 0], palmR: { palm: [0.4, 0.3, 0.9], dir: [-0.5, 0.9, 0.1], curl: 0.3, spread: 0.7 },
      handL: [0.42, 0.98, 0.2], elbowL: [0.9, 0, -0.5], fistL: true,
    });
    mantle(s, [[lerp(j.shoulderR, j.elbowR, 0.5), [-0.12, 1.48, 0.12], [0.04, 1.42, 0.13], [0.16, 1.36, 0.1]], [[-0.24, 1.36, 0.08], [-0.1, 1.32, 0.17], [0.06, 1.26, 0.17], [0.2, 1.2, 0.1]], [[-0.2, 1.18, 0.12], [-0.04, 1.14, 0.19], [0.1, 1.1, 0.18], [0.22, 1.06, 0.1]]], { folds: 6, amp: 0.024 });
    mantle(s, [[[-0.18, 1.12, 0.1], [0, 1.08, 0.17], [0.17, 1.08, 0.12]], [[-0.24, 0.8, 0.12], [0, 0.76, 0.23], [0.22, 0.84, 0.18]], [[-0.24, 0.42, 0.14], [0.0, 0.4, 0.25], [0.22, 0.6, 0.24]], [[-0.22, 0.08, 0.14], [0.0, 0.1, 0.24], [0.2, 0.34, 0.26]]], { folds: 7, amp: 0.04, drift: 0.7 });
    mantle(s, [[lerp(j.shoulderR, j.elbowR, 0.4), lerp(j.shoulderR, j.elbowR, 0.95), lerp(j.elbowR, j.handR, 0.25)], [[-0.26, 1.1, -0.08], [-0.36, 1.12, -0.02], [-0.44, 1.2, 0.02]], [[-0.26, 0.66, -0.1], [-0.4, 0.64, -0.02], [-0.44, 0.74, 0.02]], [[-0.22, 0.2, -0.1], [-0.34, 0.2, -0.02], [-0.36, 0.3, 0.02]]], { folds: 5, amp: 0.055 });
    mantle(s, [[[0.26, 1.16, -0.02], [0.38, 1.02, 0.1], [0.4, 0.98, 0.2]], [[0.28, 0.7, -0.06], [0.38, 0.66, 0.06], [0.36, 0.7, 0.18]], [[0.26, 0.16, -0.08], [0.36, 0.14, 0.04], [0.34, 0.24, 0.16]]], { folds: 4, amp: 0.05 });
    s.limb([-0.42, 0.0, 0.0], [-0.46, 0.42, 0.0], 0.09, 0.07, { k: 0.02, folds: { n: 6, amp: 0.012 } });
    halo(s, j, 0.19, 0.255, 0.02);
  }, 0.047));
}
function peter(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 32000;
  s.farTris = 1400;
  s.at({ scale: 1.24 }, () => s.piece(() => {
    const j = human(s, {
      dress: 'robe', headScale: 1.04, hair: 'curly', beard: 'full', age: 0.6, twist: -10, side: 3, head: { yaw: -34, pitch: 2 }, footR: [-0.2, 0.07, 0.24], footL: [0.12, 0.07, 0.04], kneeR: [-0.2, 0, 1], hem: 0.3,
      handR: [-0.44, 0.98, 0.26], elbowR: [-0.7, -0.4, -0.6], fistR: true, handL: [0.42, 1.44, 0.14], elbowL: [0.9, -0.5, -0.2], palmL: { palm: [1, 0, 0.1], dir: [0.1, 1, 0.1], curl: 0.4, spread: 0.3 },
    });
    s.focus(j.head, 0.2);
    mantle(s, [[[-0.24, 1.48, 0], [-0.08, 1.42, 0.14], [0.1, 1.42, 0.14], [0.24, 1.48, 0.02]], [[-0.36, 1.26, 0.08], [-0.12, 1.2, 0.2], [0.1, 1.22, 0.2], [0.26, 1.3, 0.08]], [[-0.42, 1.1, 0.12], [-0.12, 1.06, 0.22], [0.12, 1.06, 0.2], [0.26, 1.14, 0.08]]], { folds: 7, amp: 0.028 });
    mantle(s, [[[-0.34, 1.16, -0.04], [-0.42, 1.1, 0.06], [-0.42, 1.04, 0.16]], [[-0.36, 0.7, -0.08], [-0.46, 0.66, 0.03], [-0.42, 0.7, 0.14]], [[-0.32, 0.3, -0.1], [-0.42, 0.3, 0.02], [-0.36, 0.38, 0.12]]], { folds: 4, amp: 0.05 });
    mantle(s, [[[-0.18, 0.72, 0.16], [0.02, 0.7, 0.22], [0.2, 0.74, 0.12]], [[-0.24, 0.5, 0.26], [0, 0.48, 0.28], [0.26, 0.48, 0.12]], [[-0.26, 0.32, 0.3], [0.02, 0.26, 0.3], [0.3, 0.24, 0.12]]], { folds: 7, amp: 0.04 });
    mantle(s, [[[0.22, 1.2, -0.06], [0.3, 1.18, 0.02], [0.32, 1.12, 0.1]], [[0.24, 0.6, -0.1], [0.36, 0.56, 0.02], [0.36, 0.6, 0.12]], [[0.2, 0.06, -0.1], [0.36, 0.05, 0.02], [0.38, 0.08, 0.12]]], { folds: 4, amp: 0.05 });
    halo(s, j, 0.18, 0.25, 0);
    // key
    s.detail(() => {
      const g = { m: 'gold', k: 0.004 };
      s.limb([-0.36, 0.99, 0.3], [-0.66, 0.97, 0.32], 0.014, 0.014, g);
      for (const f of [-1, 1]) s.ring([-0.7, 0.97 + f * 0.034, 0.32], 0.032, 0.012, [0, 0, 1], g);
      s.ring([-0.75, 0.97, 0.32], 0.03, 0.012, [0, 0, 1], g);
    }, 0.017);
    // trunk of the cross beside him, the other beam behind his feet
    s.tube([[0.36, 0.05, 0.02], [0.4, 0.6, 0.03], [0.47, 1.2, 0.06], [0.52, 1.92, 0.04]], [0.1, 0.095, 0.092, 0.095], { k: 0.015, folds: { n: 9, amp: 0.008 } });
    s.limb([0.2, 0.1, -0.05], [0.76, 0.13, 0.14], 0.11, 0.12, { k: 0.02, folds: { n: 9, amp: 0.008 } });
    s.drum([0.77, 0.131, 0.143], [0.79, 0.132, 0.15], 0.1, { k: 0 });
  }, 0.049));
  // child with the tiara
  s.at({ pos: [-0.62, -0.12, 0.34], ry: 14, scale: 0.62 }, () => {
    const j = putto(s, { wings: false, girth: 1.15, pelvis: [0.08, 0.42, -0.06], lean: 6, side: 8, head: { yaw: 30, pitch: -18 }, footR: [-0.24, 0.07, 0.18], footL: [0.22, 0.18, 0.34], kneeR: [-0.4, 0.4, 1], kneeL: [0.3, 0.8, 1], handR: [-0.22, 0.62, 0.3], handL: [0.1, 0.94, 0.26] });
    drape(s, [[add(j.pelvis, [-0.16, 0.1, 0.02]), add(j.pelvis, [0, 0.06, 0.14]), add(j.pelvis, [0.18, 0.08, 0.04])], [add(j.pelvis, [-0.24, -0.06, 0.1]), add(j.pelvis, [0, -0.02, 0.24]), add(j.pelvis, [0.26, -0.04, 0.12])]], { folds: 5, amp: 0.025, thick: 0.03 });
    s.at({ pos: [-0.24, 0.5, 0.3], rz: 6, scale: 1.15 }, () => {
      s.lathe([[0.17, 0], [0.18, 0.03], [0.17, 0.05], [0.19, 0.07], [0.205, 0.15], [0.215, 0.16], [0.21, 0.2], [0.2, 0.28], [0.21, 0.29], [0.2, 0.33], [0.17, 0.43], [0.1, 0.52], [0, 0.55]], 'gold', 28);
      s.piece(() => { for (const [y, r] of [[0.09, 0.2], [0.22, 0.212], [0.35, 0.194]]) for (const i of range(10)) { const a = (i / 10) * 6.2832; s.ell([Math.sin(a) * r, y + 0.02, Math.cos(a) * r], [0.016, 0.026, 0.016], { m: 'gold', k: 0.002 }); } }, 0.017);
    });
  });
}
function michael(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 32000;
  s.farTris = 1400;
  s.at({ scale: 1.22 }, () => {
    s.piece(() => {
      const j = human(s, {
        dress: 'cuirass', headScale: 1.05, hair: 'long', age: 0, twist: 4, lean: -3, head: { yaw: -8, pitch: 2 }, footR: [-0.16, 0.07, 0.2], footL: [0.16, 0.07, 0.04], kneeR: [-0.2, 0, 1],
        handR: [-0.32, 0.96, 0.24], elbowR: [-0.8, -0.2, -0.6], fistR: true, handL: [0.52, 1.6, 0.12], elbowL: [0.7, -0.8, 0], fistL: true,
      });
      s.focus(j.head, 0.22);
      const H = (x: number, y: number, z: number) => add(j.head, [x, y, z]);
      // plumed helmet
      s.detail(() => {
        s.ell(H(0, 0.09, -0.01), [0.105, 0.085, 0.12], { k: 0.008 });
        s.ring(H(0, 0.06, 0.0), 0.105, 0.016, [0, 1, 0.12], { k: 0.006 });
        for (const [x, z] of [[-0.05, 0.02], [0.04, 0.03], [0, -0.05], [0.0, 0.05]]) s.tube([H(0, 0.15, -0.02), H(x, 0.24, z), H(x * 2, 0.28, z * 1.6 + 0.03), H(x * 2.6, 0.24, z * 2 + 0.05)], [0.026, 0.036, 0.036, 0.02], { k: 0.008 });
        for (const f of [-1, 1]) for (const i of range(3)) s.tube([H(f * 0.09, 0.02 - i * 0.03, -0.04), H(f * 0.17, 0.0 - i * 0.05, -0.05), H(f * (0.2 - i * 0.02), -0.09 - i * 0.04, -0.04)], [0.03, 0.036, 0.018], { k: 0.01 });
      }, 0.017);
      // flying skirt and mantle
      drape(s, [[[-0.17, 1.02, 0.06], [0, 0.98, 0.16], [0.17, 1.02, 0.06]], [[-0.26, 0.76, 0.12], [0, 0.72, 0.26], [0.26, 0.76, 0.1]], [[-0.32, 0.54, 0.14], [-0.02, 0.56, 0.32], [0.34, 0.5, 0.1]]], { folds: 7, amp: 0.045, thick: 0.03 });
      drape(s, [[[0.16, 1.44, -0.1], [0, 1.42, -0.14], [-0.16, 1.44, -0.1]], [[0.4, 0.8, -0.14], [0, 0.8, -0.22], [-0.38, 0.8, -0.14]], [[0.46, 0.14, -0.12], [0, 0.1, -0.24], [-0.4, 0.12, -0.12]]], { folds: 7, amp: 0.05, thick: 0.035 });
      s.tube([add(j.shoulderR, [0.02, 0.05, 0.05]), add(j.chest, [0, 0.0, 0.14]), add(j.pelvis, [0.15, 0.12, 0.08])], [0.03, 0.036, 0.03], { k: 0.012, squash: [[0, 0, 1], 0.5] });
      for (const [k, f] of [[j.kneeL, j.footL], [j.kneeR, j.footR]] as V3[][]) s.ring(lerp(k, f, 0.18), 0.066, 0.014, norm(sub(f, k)), { k: 0.008 });
      for (const f of [-1, 1]) plumes(s, [add(j.chest, [f * 0.08, 0.06, -0.12]), [f * 0.36, 1.56, -0.22], [f * 0.52, 1.36, -0.2]], [f * 0.1, -1, 0], [f * 0.12, -1, 0.05], 0.92, { n: 7, r: 0.055 });
      // palm branch
      s.detail(() => {
        const a: V3 = [-0.24, 0.88, 0.28], b: V3 = [-0.82, 1.46, 0.3];
        s.tube([a, lerp(a, b, 0.5), b], [0.018, 0.016, 0.01], { m: 'gold', k: 0.004 });
        for (const i of range(16)) for (const f of [-1, 1]) {
          const u = 0.16 + (i / 15) * 0.82, p = lerp(a, b, u), d = norm(sub(b, a)), n: V3 = [-d[1] * f, d[0] * f, 0], l = 0.13 * (1 - 0.45 * u);
          s.tube([p, add(p, add(mul(d, l * 0.7), mul(n, l * 0.45))), add(p, add(mul(d, l * 1.3), mul(n, l * 0.6)))], [0.01, 0.017, 0.006], { m: 'gold', k: 0.003, squash: [[0, 0, 1], 0.5] });
        }
      }, 0.017);
    }, 0.049);
    // round shield on the raised arm, seen from within
    s.at({ pos: [0.5, 1.46, -0.02], rx: 82, rz: -14, ry: 0 }, () => s.lathe([[0, -0.06], [0.2, -0.045], [0.34, 0], [0.36, 0.012], [0.345, 0.022], [0.2, -0.022], [0, -0.036]], 'gold', 40));
  });
}

const base = { place: 'Peterskirche', series: 'Peterskirche', photo: 'peterskirche', fixed: true, artist: '', year: '' };
const LEAN = 14.5;
const saint = (id: string, name: string, about: string, build: Work['build'], f: number, y: number): Work => ({ id, name, about, ...base, ...onPeter(f * 8.84, y, 19.42, f * LEAN), build });
const rear = (id: string, name: string, about: string, build: Work['build'], y: number): Work => ({ id, name, about, ...base, ...onPeter(0, y, -28.78, 180), build });

export default works(
  saint('peter-simon', 'Heiliger Simon', 'The apostle Simon with the saw of his martyrdom.', simon, -1, 5.9),
  saint('peter-thaddaeus', 'Heiliger Judas Thaddäus', 'The apostle Judas Thaddaeus leaning on a club.', thaddaeus, 1, 5.9),
  saint('peter-paulus', 'Heiliger Paulus', 'The apostle Paul with his sword.', paul, -1, 17.3),
  saint('peter-prediger', 'Heiligenfigur', 'Saint with raised arm beside a tree stump.', preacher, 1, 17.3),
  rear('peter-petrus', 'Heiliger Petrus', 'Saint Peter with key and cross; a child holds the papal tiara.', peter, 4.82),
  rear('peter-engel', 'Engel mit Schild und Palme', 'Armoured angel with gilt shield and palm branch.', michael, 17.02),
);

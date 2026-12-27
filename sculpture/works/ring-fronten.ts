import { add, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { human, putto, type HumanOpt, type Joints } from '../lib/figure.ts';
import { horse } from '../lib/animals.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { SIDES, TAU, acanthus, adler, bowCrown, curl, figure, flip, lady, many, oval, pinion, sitting, turned, type Side, type V2 } from './ring-lib.ts';

/** Sculpture on the fronts round the Opera, the Ring and the Seilerstätte. */

const set = (s: Sculpt, tone: string, near: number, far: number) => { s.tone = tone; s.nearTris = near; s.farTris = far; };
const arms = (sg: Side, outer: { hand: V3; elbow: V3 }, inner: { hand: V3; elbow: V3 }): HumanOpt => {
  const m = ([x, y, z]: V3): V3 => [sg * x, y, z];
  const [l, r] = sg > 0 ? [outer, inner] : [inner, outer];
  return { handL: m(l.hand), elbowL: m(l.elbow), handR: m(r.hand), elbowR: m(r.elbow) };
};

/** basket capital on a lady's head: its outline and the size of the slab at height y */
const basket = (s: Sculpt, j: Joints, line: V2[], y: number, w: number, d: number) => {
  turned(s, line, {}, j.head[0], j.head[2]);
  s.slab([j.head[0], y, j.head[2]], [w, 0.07, d], 0.01, { k: 0.004 });
};

// ---- Palais Todesco
const HANSEN = '#e4e1d8';
/** robed maiden under the cornice; sg = side of the free leg's mantle */
const maid = (sg: Side) => (s: Sculpt) => {
  set(s, HANSEN, 12000, 420);
  s.slab([0, 0.03, 0], [0.6, 0.06, 0.5], 0.01);
  const j = lady(s, 0.05, sg, { head: { yaw: sg * 8 }, ...arms(sg, { hand: [0.12, 1.2, 0.22], elbow: [1, -0.4, 0] }, { hand: [-0.27, 0.9, 0.14], elbow: [-1, 0, -0.4] }) }, { seed: sg > 0 ? 3 : 8 });
  s.piece(() => basket(s, j, [[0.11, 1.8], [0.125, 1.81], [0.13, 1.83], [0.17, 1.87]], 1.9, 0.44, 0.4), 0.034);
};
/** half-draped figure carrying the bay on one raised arm */
const traeger = (sg: Side) => (s: Sculpt) => {
  set(s, HANSEN, 16000, 800);
  s.at({ scale: 1.42 }, () => {
    lady(s, 0.045, sg, { head: { yaw: -sg * 14, tilt: -sg * 8, pitch: 8 }, ...arms(sg, { hand: [0.2, 1.84, 0.12], elbow: [0.9, 0.3, 0.2] }, { hand: [-0.24, 0.96, 0.16], elbow: [-1, 0, -0.4] }) }, { bare: true, seed: sg > 0 ? 2 : 6 });
    s.piece(() => { s.slab([0, 1.92, 0.04], [0.52, 0.1, 0.44], 0.02, { k: 0.01 }); s.slab([0, 0.03, 0], [0.6, 0.06, 0.5], 0.01); }, 0.045);
  });
};

// ---- Hotel Sacher, under the first-floor balcony
const sacher = (sg: Side) => (s: Sculpt) => {
  set(s, '#efece4', 20000, 900);
  s.at({ scale: 1.7 }, () => {
    const j = lady(s, 0.042, sg, { head: { yaw: -sg * 12 }, ...arms(sg, { hand: [0.28, 1.0, 0.14], elbow: [1, 0, -0.4] }, { hand: [-0.06, 1.16, 0.24], elbow: [-1, -0.3, 0] }) }, { seed: sg > 0 ? 4 : 7 });
    s.piece(() => {
      basket(s, j, [[0.12, 1.8], [0.14, 1.81], [0.135, 1.83], [0.15, 1.86], [0.2, 1.91]], 1.945, 0.5, 0.46);
      s.slab([0, 0.03, 0], [0.62, 0.06, 0.5], 0.01);
    }, 0.032);
  });
};

// ---- Hotel Bristol: nudes in framed panels
const bristol = (sg: Side) => (s: Sculpt) => {
  set(s, '#d2c8ba', 9000, 500);
  s.at({ pos: [0, 0, -0.04] }, () => {
    s.block([0, 1.05, -0.04], [0.98, 2.1, 0.12]);
    for (const e of SIDES) s.block([e * 0.47, 1.05, 0.04], [0.05, 2.1, 0.07]);
    for (const y of [0.025, 2.075]) s.block([0, y, 0.04], [0.98, 0.05, 0.07]);
  });
  s.at({ pos: [0, 0.07, 0.05], scale: 1.05 }, () => human(s, {
    female: true, dress: 'nude', hair: 'bun', headScale: 1.05, side: sg * 9, head: { yaw: -sg * 24, tilt: -sg * 10 }, twist: sg * 8, toes: 24,
    footL: sg > 0 ? [0.06, 0.07, 0.02] : [0.18, 0.07, 0.08], footR: sg > 0 ? [-0.18, 0.07, 0.08] : [-0.06, 0.07, 0.02],
    ...arms(sg, { hand: [0.14, 1.72, 0.02], elbow: [1, 0.3, 0] }, { hand: [-0.32, 0.98, 0.06], elbow: [-1, 0, -0.3] }),
  }));
};

// ---- Palais Lobkowitz
const LOB = '#eceae2';
const attikaLob = (k: number) => (s: Sculpt) => {
  set(s, LOB, 20000, 480);
  s.slab([0, 0.04, 0], [0.62, 0.08, 0.5], 0.015);
  if (k === 0) lady(s, 0.036, 1, { head: { yaw: 26 }, handL: [0.36, 1.34, 0.18], elbowL: [0.7, -0.8, 0], handR: [-0.28, 0.92, 0.16], elbowR: [-1, 0, -0.4] }, { fly: 0.5, seed: 3 });
  else if (k === 1) figure(s, 0.036, { dress: 'cuirass', hat: 'helmet', headScale: 1.1, side: -5, head: { yaw: -22 }, footR: [-0.1, 0.07, 0], footL: [0.18, 0.07, 0.14], handR: [-0.38, 1.24, 0.14], elbowR: [-0.9, -0.6, 0], holdR: [0, 1, 0], handL: [0.27, 0.96, 0.1], elbowL: [1, 0, -0.4], cloak: { hem: 0.3, wide: 0.32, sway: [0.1, 0] } }, ({ j }) => s.tube([add(j.gripR, [0, -1.12, 0]), add(j.gripR, [0, 0.55, 0])], 0.02, { k: 0.004 }));
  else lady(s, 0.036, -1, { head: { yaw: -18, pitch: -4 }, handR: [-0.3, 1.5, 0.14], elbowR: [-0.8, -0.6, 0], handL: [0.14, 1.06, 0.24], elbowL: [1, -0.2, -0.1] }, { bare: true, fly: 0.4, seed: 7 });
};
/** two figures at a cartouche under a princely hat, over the great window */
function kartusche(s: Sculpt) {
  set(s, LOB, 42000, 2600);
  s.piece(() => {
    s.ell([0, 0.98, 0.1], [0.62, 0.8, 0.2], { k: 0.04 });
    // mantle behind and below
    for (const e of SIDES) {
      s.tube([[e * 0.3, 1.86, 0.12], [e * 0.62, 1.6, 0.2], [e * 0.7, 1.1, 0.16], [e * 0.6, 0.6, 0.22], [e * 0.3, 0.3, 0.3]], [0.14, 0.17, 0.13, 0.17, 0.14], { k: 0.04, folds: { n: 6, amp: 0.03, twist: 2 } });
      s.tube(curl([e * 0.36, 0.34, 0.34], 0.16, e > 0 ? 0.4 : 0.1, e * 1.1), 0.055, { k: 0.01 });
      acanthus(s, [[e * 0.1, 0.12, 0.34], [e * 0.32, 0.02, 0.36], [e * 0.6, 0.1, 0.3]], 0.26);
    }
    s.tube(oval([0, 1.0, 0.26], 0.46, 0.62, 0, 1, 36), 0.06, { k: 0.008 });
    s.ell([0, 1.0, 0.24], [0.42, 0.58, 0.13], { m: 'gold', k: 0.004 });
    s.at({ pos: [0, 0.58, 0.36], scale: 0.82 }, () => adler(s, 'gold', 1));
    // ermine cap with its cross
    s.ell([0, 2.02, 0.16], [0.36, 0.26, 0.26], { k: 0.02 });
    for (let i = -3; i <= 3; i++) s.ell([i * 0.12, 1.86 + Math.abs(i) * 0.015, 0.3 - i * i * 0.012], [0.085, 0.1, 0.09], { k: 0.01 });
    s.ball([0, 2.34, 0.16], 0.07, { k: 0.01 });
    s.tube([[0, 2.36, 0.16], [0, 2.56, 0.16]], 0.022, { k: 0.004 });
    s.tube([[-0.07, 2.49, 0.16], [0.07, 2.49, 0.16]], 0.022, { k: 0.004 });
  }, 0.036);
  // Mercury with his staff, Apollo with the shield of rays
  s.at({ pos: [-1.05, -0.32, 0.36], ry: -22, scale: 1.04 }, () => figure(s, 0.042, {
    dress: 'nude', muscle: 0.9, hat: 'helmet', headScale: 1.08, pelvis: [0, 0.6, -0.1], lean: -6, side: -10, twist: 14, head: { yaw: 34, pitch: -4 },
    footR: [-0.5, 0.0, 0.34], footL: [-0.06, -0.1, 0.5], kneeR: [-0.4, 0.5, 1], kneeL: [0.2, 0.5, 1], handL: [0.34, 1.24, 0.24], elbowL: [0.8, -0.7, 0], holdL: [0, 1, 0], handR: [-0.46, 0.7, 0.0], elbowR: [-1, 0, -0.5],
  }, ({ j }) => {
    const g = j.gripL;
    s.tube([add(g, [0, -0.34, 0]), add(g, [0, 0.4, 0])], 0.018, { m: 'gold', k: 0.003 });
    for (const e of SIDES) { s.tube([0, 1, 2, 3, 4, 5].map((i) => add(g, [e * Math.cos(i * 1.4) * 0.05, -0.08 + i * 0.07, Math.sin(i * 1.4) * 0.03])), 0.016, { m: 'gold', k: 0.003 }); s.tube([add(g, [0, 0.38, 0]), add(g, [e * 0.12, 0.44, 0])], [0.03, 0.01], { m: 'gold', k: 0.003 }); }
    s.detail(() => drape(s, [[[-0.24, 0.66, 0.02], [0, 0.74, 0.1], [0.2, 0.68, 0.04]], [[-0.34, 0.5, 0.2], [-0.05, 0.58, 0.3], [0.2, 0.5, 0.22]], [[-0.4, 0.2, 0.26], [-0.1, 0.16, 0.36], [0.16, 0.14, 0.28]]], { folds: 7, amp: 0.04, seed: 3, hem: 0.03 }), 0.034, 0.8);
  }));
  s.at({ pos: [1.05, -0.32, 0.36], ry: 22, scale: 1.04 }, () => figure(s, 0.042, {
    female: true, dress: 'nude', hair: 'bun', headScale: 1.1, pelvis: [0, 0.6, -0.1], lean: -4, side: 8, twist: -12, head: { yaw: -30 },
    footL: [0.5, 0.0, 0.34], footR: [0.08, -0.1, 0.5], kneeL: [0.4, 0.5, 1], kneeR: [-0.2, 0.5, 1], handR: [-0.3, 1.02, 0.2], elbowR: [-0.8, -0.7, 0], handL: [0.5, 1.2, 0.12], elbowL: [1, -0.5, 0], holdL: [0.2, 1, 0],
  }, ({ j }) => {
    s.drum(add(j.gripL, [0.04, 0.1, -0.08]), add(j.gripL, [0.07, 0.1, 0]), 0.24, { k: 0.01 });
    s.tube([add(j.gripL, [-0.06, -0.3, 0.02]), add(j.gripL, [0.06, 0.42, 0])], 0.018, { m: 'gold', k: 0.003 });
    s.detail(() => drape(s, [[[-0.2, 0.68, 0.04], [0, 0.74, 0.1], [0.24, 0.66, 0.02]], [[-0.2, 0.5, 0.22], [0.05, 0.58, 0.3], [0.34, 0.5, 0.2]], [[-0.16, 0.14, 0.28], [0.1, 0.1, 0.36], [0.42, 0.1, 0.26]]], { folds: 7, amp: 0.04, seed: 6, hem: 0.03 }), 0.034, 0.8);
  }));
}
function vase(s: Sculpt) {
  set(s, LOB, 7000, 420);
  s.piece(() => {
    turned(s, [[0.24, 0], [0.24, 0.05], [0.12, 0.12], [0.1, 0.2], [0.2, 0.28], [0.31, 0.42], [0.35, 0.6], [0.3, 0.78], [0.19, 0.9], [0.18, 0.98], [0.27, 1.06], [0.29, 1.12], [0.12, 1.14]]);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; s.tube([[Math.sin(a) * 0.17, 0.26, Math.cos(a) * 0.17], [Math.sin(a) * 0.32, 0.42, Math.cos(a) * 0.32], [Math.sin(a) * 0.35, 0.54, Math.cos(a) * 0.35]], [0.03, 0.05, 0.02], { k: 0.01 }); }
    for (const e of SIDES) s.tube([[e * 0.2, 0.94, 0], [e * 0.4, 1.02, 0], [e * 0.48, 0.86, 0], [e * 0.38, 0.66, 0], [e * 0.3, 0.72, 0]], [0.035, 0.042, 0.045, 0.04, 0.03], { k: 0.01 });
    for (const z of SIDES) s.tube([[-0.3, 0.72, z * 0.14], [0, 0.6, z * 0.38], [0.3, 0.72, z * 0.14]], [0.03, 0.055, 0.03], { k: 0.01, bump: { size: 0.05, amp: 0.012 } });
  }, 0.034);
}

// ---- Palais Ludwig Viktor
const VIK = '#ebe6da';
const vikMaid = (sg: Side) => (s: Sculpt) => {
  set(s, VIK, 18000, 800);
  s.at({ scale: 1.2 }, () => {
    s.slab([0, 0.03, 0], [0.64, 0.06, 0.54], 0.01);
    const j = lady(s, 0.042, sg, {
      hair: 'long', locks: { fullness: 1.2 }, head: { yaw: sg * 6 }, ...arms(sg, { hand: [0.3, 0.9, 0.12], elbow: [1, 0, -0.4] }, { hand: [-0.17, 1.34, 0.17], elbow: [-0.9, -0.8, 0] }),
    }, { seed: sg > 0 ? 5 : 9 }, ({ F }) => {
      // knotted girdle, its ends falling between the knees
      s.tube([[-0.17, 1.02, 0.1], F(0, 0.02, 0.02), [0.17, 1.04, 0.1]], [0.03, 0.05, 0.03], { k: 0.01, folds: { n: 4, amp: 0.008, twist: 4 } });
      const k = F(0, 0.02, 0.03);
      s.ball(k, 0.055, { k: 0.01 });
      for (const e of SIDES) s.tube([k, add(k, [e * 0.05, -0.2, 0.03]), add(k, [e * 0.03, -0.42, 0.06])], [0.03, 0.045, 0.02], { k: 0.01, squash: [[0, 0, 1], 0.6] });
      // sheaf or wreath in the lowered hand
      s.tube([[sg * 0.34, 0.86, 0.14], [sg * 0.36, 1.1, 0.14], [sg * 0.33, 1.3, 0.12]], [0.05, 0.075, 0.02], { k: 0.01, bump: { size: 0.05, amp: 0.014, long: 2 } });
    });
    s.piece(() => {
      basket(s, j, [[0.13, 1.79], [0.155, 1.8], [0.155, 1.82], [0.145, 1.83], [0.17, 1.88], [0.215, 1.93], [0.235, 1.94], [0.235, 1.96]], 1.99, 0.54, 0.5);
      for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; s.ell([j.head[0] + Math.sin(a) * 0.195, 1.885, j.head[2] + Math.cos(a) * 0.195], [0.026, 0.04, 0.026], { k: 0.004 }); }
    }, 0.032);
  });
};
/** gilded double eagle on a mantle hung from a crown, in its frame 2.6 m wide */
function vikWappen(s: Sculpt) {
  set(s, VIK, 60000, 3600);
  s.piece(() => {
    s.slab([0, 1.12, 0], [1.7, 1.9, 0.05], 0.02, { k: 0.02 });
    for (const e of SIDES) {
      // curtain gathered at the corner: a swag from the crown, the end falling beside the shield
      s.detail(() => {
        drape(s, flip(e, [
          [[0.04, 2.3, 0.08], [0.3, 2.3, 0.1], [0.62, 2.26, 0.12], [1.02, 2.24, 0.1]],
          [[0.06, 2.16, 0.14], [0.32, 2.0, 0.24], [0.64, 1.94, 0.26], [1.0, 2.1, 0.18]],
          [[0.1, 2.06, 0.1], [0.34, 1.82, 0.2], [0.66, 1.78, 0.22], [0.98, 2.0, 0.14]],
        ]), { folds: 5, amp: 0.05, top: 0.8, seed: 3, hem: 0.03, clear: false, thick: 0.05 });
        drape(s, flip(e, [
          [[0.86, 2.12, 0.1], [0.98, 2.14, 0.18], [1.1, 2.1, 0.1]],
          [[0.8, 1.6, 0.08], [0.96, 1.58, 0.2], [1.12, 1.6, 0.08]],
          [[0.78, 0.86, 0.08], [0.94, 0.72, 0.2], [1.14, 0.8, 0.08]],
        ]), { folds: 5, amp: 0.05, top: 0.6, seed: 5, hem: 0.05, clear: false, thick: 0.05 });
      }, 0.034, 0.8);
      s.ell([e * 1.0, 2.16, 0.18], [0.13, 0.12, 0.1], { k: 0.03, bump: { size: 0.07, amp: 0.02, long: 1.6 } });
      // palm branches crossing at the foot
      const rib = (a: number): V3 => [e * Math.sin(a) * 0.84, 1.08 - Math.cos(a) * 0.86, 0.13];
      s.tube(Array.from({ length: 10 }, (_, i) => rib(-0.25 + i * 0.21)), 0.035, { k: 0.01 });
      for (let i = 0; i < 17; i++) {
        const a = -0.2 + (i / 16) * 1.85;
        const p = rib(a);
        s.tube([p, add(p, [e * 0.2 * Math.cos(a - 0.6), 0.2 * Math.sin(a - 0.6), 0.04]), add(p, [e * 0.3 * Math.cos(a - 0.4), 0.3 * Math.sin(a - 0.4), 0])], [0.035, 0.05, 0.012], { k: 0.008, squash: [[0, 0, 1], 0.6] });
        s.tube([p, add(p, [e * 0.13 * Math.cos(a + 0.9), 0.13 * Math.sin(a + 0.9), 0.05]), add(p, [e * 0.22 * Math.cos(a + 0.8), 0.22 * Math.sin(a + 0.8), 0.04])], [0.035, 0.04, 0.01], { k: 0.008, squash: [[0, 0, 1], 0.6] });
      }
    }
  }, 0.04);
  for (const e of SIDES) s.at({ pos: [e * 0.84, 0.72, 0.16], ry: -e * 30, scale: 0.72 }, () => putto(s, { wings: false, hair: 'curly', side: -e * 12, head: { yaw: -e * 20 }, footL: [0.12, 0.05, 0], footR: [-0.1, 0.05, 0.05], handL: [e > 0 ? 0.1 : 0.4, 0.86, 0.1], handR: [e > 0 ? -0.4 : -0.1, 0.86, 0.1] }));
  s.piece(() => s.at({ pos: [0, 0.32, 0.18], scale: 1.42 }, () => {
    adler(s, 'gold', 2);
    s.ell([0, 0.56, 0.12], [0.13, 0.17, 0.05], { m: 'gold', k: 0.006 });
    s.tube(oval([0, 0.56, 0.15], 0.13, 0.17, 0, 1, 24), 0.016, { m: 'gold', k: 0.003 });
  }), 0.026);
  s.at({ pos: [0, 2.32, 0.16] }, () => s.piece(() => bowCrown(s, 0.3, undefined), 0.02));
}
/** boys holding a round shield in the gable, 3.4 m wide */
function vikGiebel(s: Sculpt) {
  set(s, VIK, 26000, 1400);
  s.piece(() => {
    s.ell([0, 0.5, 0.04], [0.36, 0.4, 0.12], { k: 0.01 });
    s.tube(oval([0, 0.5, 0.12], 0.35, 0.39, 0, 1, 32), 0.05, { k: 0.008 });
    acanthus(s, [[0, 0.84, 0.1], [0, 1.0, 0.16], [0, 1.16, 0.12]], 0.3);
    for (const e of SIDES) {
      s.tube([[e * 0.4, 0.1, 0.08], [e * 0.9, 0.16, 0.12], [e * 1.35, 0.1, 0.1], [e * 1.7, 0.06, 0.06]], [0.08, 0.1, 0.08, 0.03], { k: 0.02, bump: { size: 0.09, amp: 0.02 } });
      s.tube(curl([e * 1.3, 0.2, 0.1], 0.14, e > 0 ? 0.6 : 0.9, e * 1.2), 0.035, { k: 0.01 });
    }
  }, 0.04);
  for (const e of SIDES) s.at({ pos: [e * 0.72, -0.12, 0.12], ry: -e * 34, scale: 0.86 }, () => putto(s, { hair: 'curly', wings: true, pelvis: [0, 0.4, 0], footL: [0.22, 0.12, 0.26], footR: [-0.2, 0.12, 0.26], handL: [e > 0 ? 0.0 : 0.42, 0.8, 0.2], handR: [e > 0 ? -0.42 : 0.0, 0.8, 0.2], head: { yaw: e * 24 } }));
}

// ---- Hotel Imperial
const IMP = '#eae7e0';
const imperial: Array<(s: Sculpt) => void> = [
  // bearded sages at the outer sides, women at the inner ones
  (s) => figure(s, 0.042, { dress: 'robe', beard: 'long', hair: 'wavy', age: 0.8, headScale: 1.12, head: { yaw: 14, pitch: 10 }, side: -4, footR: [-0.1, 0.07, 0], footL: [0.16, 0.07, 0.14], handR: [0.06, 1.42, 0.24], elbowR: [-0.9, -0.7, 0.2], handL: [-0.08, 1.14, 0.24], elbowL: [1, -0.4, 0], sash: true }, () => mantle(s, 1, 4)),
  (s) => lady(s, 0.042, 1, { head: { yaw: 22 }, hair: 'bun', handL: [0.3, 1.36, 0.2], elbowL: [0.8, -0.7, 0], handR: [-0.1, 1.06, 0.24], elbowR: [-1, -0.2, 0] }, { seed: 6 }),
  (s) => lady(s, 0.042, -1, { head: { yaw: -20, pitch: 10 }, handR: [-0.04, 1.34, 0.22], elbowR: [-0.8, -0.8, 0.1], handL: [0.14, 1.02, 0.24], elbowL: [1, -0.2, 0] }, { seed: 3 }),
  (s) => figure(s, 0.042, { dress: 'robe', beard: 'full', hair: 'curly', headScale: 1.12, head: { yaw: -18, pitch: 6 }, side: 4, footL: [0.1, 0.07, 0], footR: [-0.16, 0.07, 0.14], handL: [0.3, 1.0, 0.2], elbowL: [1, 0, -0.3], handR: [-0.14, 1.16, 0.26], elbowR: [-1, -0.3, 0], sash: true }, () => { mantle(s, -1, 7); s.slab([-0.1, 1.2, 0.3], [0.24, 0.3, 0.06], 0.01, { k: 0.006, rx: -20 }); }),
];
function mantle(s: Sculpt, sg: Side, seed: number) {
  s.detail(() => drape(s, flip(sg, [
    [[-0.2, 1.02, 0.1], [0, 1.06, 0.18], [0.2, 1.24, 0.12], [0.24, 1.4, -0.04]],
    [[-0.26, 0.7, 0.14], [0, 0.66, 0.24], [0.24, 0.8, 0.16], [0.32, 0.9, -0.04]],
    [[-0.26, 0.42, 0.16], [0.02, 0.3, 0.26], [0.28, 0.22, 0.17], [0.38, 0.2, -0.04]],
  ]), { folds: 8, amp: 0.05, top: 0.5, seed, hem: 0.03 }), 0.034, 0.8);
}
/** gable group: a standing figure between horses and riders, 15 m wide, 3.6 m high */
function impGiebel(s: Sculpt) {
  set(s, IMP, 90000, 5500);
  s.at({ pos: [0, 0.1, 0.1], scale: 1.8 }, () => lady(s, 0.05, 1, { head: { yaw: -10 }, handR: [-0.42, 1.56, 0.16], elbowR: [-0.8, -0.6, 0], handL: [0.42, 1.14, 0.16], elbowL: [0.9, -0.5, 0] }, { fly: 0.8, seed: 4 }));
  for (const e of SIDES) {
    for (const [x, sc, z] of [[1.5, 0.98, 0.0], [2.3, 0.9, 0.22]] as V3[]) s.at({ pos: [e * x, 0.05, z], ry: e * 74, scale: sc }, () => horse(s, { pose: 'levade', pitch: 26, turn: -e * 14, neck: 0.85 }));
    s.at({ pos: [e * 1.45, 0.62, 0.3], ry: e * 30, scale: 1.2 }, () => figure(s, 0.055, { dress: 'nude', muscle: 1.1, hair: 'curly', headScale: 1.1, side: e * 10, head: { yaw: -e * 30 }, footL: [0.16, 0.07, 0.1], footR: [-0.14, 0.07, 0], handL: [0.42, 1.42, 0.2], elbowL: [0.8, -0.6, 0], handR: [-0.42, 1.2, 0.2], elbowR: [-0.8, -0.6, 0] }, () => {}));
    s.at({ pos: [e * 3.9, 0.02, 0.15], ry: e * 40, scale: 1.22 }, () => sitting(s, 0.055, e, { head: { yaw: -e * 50 }, handL: [0.36, 0.96, 0.24], elbowL: [1, -0.4, 0], handR: [-0.32, 0.8, 0.3], elbowR: [-1, -0.2, 0] }));
    s.at({ pos: [e * 5.1, 0.02, 0.15], ry: e * 66, scale: 0.98 }, () => figure(s, 0.055, { dress: 'nude', muscle: 1, hair: 'curly', headScale: 1.1, pelvis: [0, 0.26, -0.1], lean: -16, head: { yaw: -e * 40 }, footL: [0.14, 0.07, 0.86], footR: [-0.12, 0.07, 0.74], kneeL: [0.2, 1, 0.3], kneeR: [-0.2, 1, 0.3], handL: [0.4, 0.2, -0.24], elbowL: [1, 0, -0.5], handR: [-0.24, 0.66, 0.4], elbowR: [-1, -0.3, 0] }, () => {}));
    s.piece(() => s.tube([[e * 6.0, 0.14, 0.1], [e * 6.6, 0.2, 0.14], [e * 7.2, 0.08, 0.08]], [0.16, 0.2, 0.05], { k: 0.04, bump: { size: 0.16, amp: 0.05 } }), 0.055);
  }
}

// ---- Etablissement Ronacher
const RON = '#b98a72';
/** seated winged lion-griffin on a slab */
function greif(s: Sculpt) {
  set(s, RON, 15000, 850);
  s.at({ scale: 1.22 }, () => s.piece(() => {
    s.slab([0, 0.06, 0], [0.56, 0.12, 1.1], 0.02, { k: 0.01 });
    s.tube([[0, 0.42, -0.3], [0, 0.56, -0.02], [0, 0.8, 0.22]], [0.24, 0.2, 0.21], { k: 0.07 });
    for (const e of SIDES) {
      s.ell([e * 0.16, 0.36, -0.28], [0.13, 0.25, 0.25], { k: 0.05 });
      s.tube([[e * 0.18, 0.2, -0.2], [e * 0.2, 0.17, 0.02], [e * 0.2, 0.17, 0.12]], [0.09, 0.07, 0.075], { k: 0.02 });
      s.tube([[e * 0.13, 0.76, 0.28], [e * 0.15, 0.44, 0.34], [e * 0.15, 0.2, 0.36], [e * 0.15, 0.17, 0.46]], [0.11, 0.075, 0.062, 0.075], { k: 0.03 });
      // wing arched up and back
      pinion(s, [e * 0.15, 0.82, 0.14], [e * 0.16, 1, -0.28], [e * 0.1, -0.2, -1], 0.82, 0.034);
      s.tube([[e * 0.07, 1.36, 0.28], [e * 0.1, 1.46, 0.26]], [0.045, 0.015], { k: 0.01 });
      s.ball([e * 0.07, 1.26, 0.45], 0.022, { k: 0.003 });
    }
    // maned neck, lion's head with open jaws
    s.tube([[0, 0.84, 0.24], [0, 1.06, 0.26], [0, 1.24, 0.32]], [0.22, 0.19, 0.16], { k: 0.04, bump: { size: 0.09, amp: 0.022, long: 1.8 } });
    s.ell([0, 1.26, 0.36], [0.13, 0.13, 0.15], { k: 0.03 });
    s.tube([[0, 1.25, 0.44], [0, 1.22, 0.56]], [0.09, 0.07], { k: 0.02 });
    s.tube([[0, 1.14, 0.42], [0, 1.1, 0.52]], [0.06, 0.045], { k: 0.01 });
    s.tube([[0, 0.3, -0.5], [0.12, 0.34, -0.66], [0.08, 0.62, -0.62], [0.02, 0.76, -0.52]], [0.05, 0.04, 0.035, 0.06], { k: 0.02 });
  }, 0.036));
}
const DRUM = 4.62;
/** on the drum: angle a along the wall, radius r */
const bogen = (x: number, r = 0): { pos: V3; ry: number } => { const a = x / DRUM; return { pos: [Math.sin(a) * (DRUM + r), 0, Math.cos(a) * (DRUM + r) - DRUM], ry: (a * 180) / Math.PI }; };
/** genii with lyre and tablet leaning on the arch, scrolls and griffins above; origin on the wall at the foot of the arch */
function genien(s: Sculpt) {
  set(s, RON, 60000, 4200);
  const P = (x: number, y: number, z: number): V3 => { const a = x / DRUM; return [Math.sin(a) * (DRUM + z), y, Math.cos(a) * (DRUM + z) - DRUM]; };
  for (const e of SIDES) s.at({ ...bogen(e * 1.66, 0.06) }, () => s.at({ scale: 1.06 }, () => figure(s, 0.042, {
    female: e > 0, dress: 'nude', muscle: 0.7, hair: 'long', headScale: 1.1, pelvis: [e * 0.06, 0.8, 0.1], lean: -2, side: -e * 8, twist: e * 24, head: { yaw: e * (e > 0 ? -16 : -30) },
    footL: e > 0 ? [0.16, 0.1, 0.18] : [-0.02, 0.1, 0.2], footR: e > 0 ? [0.02, 0.1, 0.2] : [-0.2, 0.1, 0.2], kneeL: [e * 0.7, 0.3, 1], kneeR: [e * 0.7, 0.3, 1],
    handL: e > 0 ? [0.4, 1.12, 0.2] : [-0.16, 1.18, 0.32], elbowL: [1, -0.6, 0], handR: e > 0 ? [0.14, 1.1, 0.34] : [-0.4, 1.18, 0.22], elbowR: [-1, -0.6, 0],
  }, ({ j }) => {
    s.detail(() => drape(s, flip(e, [
      [[-0.2, 0.86, 0.1], [0, 0.86, 0.24], [0.2, 0.84, 0.18]],
      [[-0.2, 0.66, 0.12], [0.06, 0.68, 0.36], [0.32, 0.7, 0.28]],
      [[-0.18, 0.34, 0.12], [0.02, 0.42, 0.34], [0.3, 0.6, 0.3]],
      [[-0.18, 0.1, 0.12], [-0.02, 0.2, 0.3], [0.2, 0.5, 0.3]],
    ]), { folds: 9, amp: 0.045, top: 0.4, seed: 4 + e, hem: 0.03, clear: false }), 0.034, 0.8);
    if (e < 0) {
      s.tube([[-0.36, 0.86, 0.22], [-0.46, 1.36, 0.2]], 0.03, { k: 0.006 });
      s.tube([[-0.36, 0.86, 0.22], [-0.24, 0.94, 0.26], [-0.2, 1.22, 0.3], [-0.46, 1.36, 0.2]], [0.045, 0.04, 0.024, 0.03], { k: 0.006 });
      for (let i = 1; i < 4; i++) s.tube([[-0.36 - i * 0.022, 0.9 + i * 0.1, 0.23], [-0.27 + i * 0.012, 0.95 + i * 0.075, 0.27]], 0.012, { k: 0.002 });
    } else s.slab([0.34, 1.02, 0.26], [0.36, 0.3, 0.05], 0.01, { k: 0.005, ry: 24, rx: -16 });
    // wings spread over the arch and behind the outer shoulder
    pinion(s, add(j.chest, [-e * 0.1, 0.1, -0.08]), [-e, 0.18, -0.06], [-e * 0.2, -1, 0], 1.02, 0.034);
    pinion(s, add(j.chest, [e * 0.08, 0.1, -0.1]), [e * 0.7, 0.55, -0.1], [e * 0.5, -1, 0], 0.62, 0.034);
  })));
  // frieze
  s.piece(() => {
    for (const e of SIDES) {
      // griffin with raised paw toward the vase in the middle
      s.tube([P(e * 0.95, 2.36, 0.06), P(e * 0.62, 2.4, 0.08), P(e * 0.42, 2.52, 0.08), P(e * 0.36, 2.66, 0.08)], [0.1, 0.11, 0.09, 0.07], { k: 0.03 });
      s.tube([P(e * 0.36, 2.68, 0.1), P(e * 0.24, 2.66, 0.1)], [0.06, 0.03], { k: 0.01 });
      s.tube([P(e * 0.46, 2.36, 0.1), P(e * 0.36, 2.24, 0.1), P(e * 0.28, 2.3, 0.1)], [0.05, 0.036, 0.036], { k: 0.012 });
      s.tube([P(e * 0.5, 2.34, 0.08), P(e * 0.5, 2.14, 0.08)], [0.05, 0.035], { k: 0.012 });
      s.tube([P(e * 0.96, 2.34, 0.08), P(e * 0.84, 2.22, 0.08), P(e * 0.94, 2.12, 0.08)], [0.075, 0.045, 0.036], { k: 0.012 });
      for (let i = 0; i < 6; i++) s.tube([P(e * (0.6 + i * 0.03), 2.46, 0.08), P(e * (0.72 + i * 0.05), 2.62 - i * 0.02, 0.1), P(e * (0.8 + i * 0.075), 2.74 - i * 0.05, 0.06)], [0.026, 0.032, 0.012], { k: 0.006 });
      s.tube([P(e * 1.02, 2.38, 0.06), P(e * 1.18, 2.5, 0.06), P(e * 1.1, 2.62, 0.06)], [0.04, 0.03, 0.03], { k: 0.01 });
      // two scrolls with rosettes
      for (const [cx, dir, r] of [[1.42, 1, 0.26], [2.02, -1, 0.24]] as V3[]) {
        const sp = Array.from({ length: 22 }, (_, i): V3 => { const a = dir * (i / 21) * 8.4 + (dir > 0 ? 3.4 : 2.6), q = r * (1 - 0.72 * (i / 21)); return P(e * (cx + Math.cos(a) * q), 2.43 + Math.sin(a) * q, 0.06); });
        s.tube(sp, 0.032, { k: 0.008 });
        for (let i = 2; i < 16; i += 3) { const p = sp[i], c = P(e * cx, 2.43, 0.06); const o: V3 = [(p[0] - c[0]) * 0.42, (p[1] - c[1]) * 0.42, 0.02]; s.tube([p, add(p, o)], [0.034, 0.012], { k: 0.008 }); }
        for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; s.ell(P(e * (cx + Math.cos(a) * 0.055), 2.43 + Math.sin(a) * 0.055, 0.1), [0.035, 0.035, 0.026], { k: 0.004 }); }
      }
    }
    s.tube([P(0, 2.12, 0.08), P(0, 2.24, 0.08), P(0, 2.42, 0.08), P(0, 2.56, 0.08)], [0.07, 0.035, 0.1, 0.07], { k: 0.012 });
    for (const x of [-0.09, 0, 0.09]) s.tube([P(x * 0.4, 2.56, 0.08), P(x * 1.3, 2.74 - Math.abs(x), 0.1)], [0.034, 0.018], { k: 0.008 });
  }, 0.032);
}
/** pediment: a standing goddess between seated and lying figures, 11 m wide, 1.8 m high */
function ronGiebel(s: Sculpt) {
  set(s, RON, 100000, 3800);
  s.at({ pos: [0, 0, 0], scale: 0.84 }, () => lady(s, 0.032, 1, { head: { yaw: -10 }, handR: [-0.4, 1.4, 0.14], elbowR: [-0.8, -0.6, 0], handL: [0.4, 1.2, 0.14], elbowL: [0.9, -0.6, 0] }, { fly: 0.7, seed: 4 }));
  for (const e of SIDES) {
    s.at({ pos: [e * 0.95, 0, 0], ry: e * 16, scale: 0.7 }, () => lady(s, 0.03, e, { head: { yaw: -e * 30 }, ...arms(e, { hand: [0.3, 1.3, 0.2], elbow: [0.8, -0.7, 0] }, { hand: [-0.3, 1.1, 0.2], elbow: [-0.9, -0.5, 0] }) }, { seed: 5 + e }));
    s.at({ pos: [e * 1.9, -0.02, 0.02], ry: e * 34, scale: 0.72 }, () => sitting(s, 0.03, e, { head: { yaw: -e * 40 }, handL: [0.34, 0.9, 0.24], elbowL: [1, -0.4, 0], handR: [-0.32, 0.84, 0.28], elbowR: [-1, -0.3, 0] }));
    for (const [x, sc] of [[2.95, 0.62], [4.2, 0.42]]) s.at({ pos: [e * x, 0, 0.02], ry: e * 62, scale: sc }, () => figure(s, sc * 0.045, { dress: 'nude', hair: 'curly', headScale: 1.15, pelvis: [0, 0.3, -0.1], lean: -14, head: { yaw: -e * 36 }, footL: [0.14, 0.07, 0.86], footR: [-0.12, 0.07, 0.72], kneeL: [0.2, 1, 0.3], kneeR: [-0.2, 1, 0.3], handL: [0.4, 0.24, -0.24], elbowL: [1, 0, -0.5], handR: [-0.24, 0.68, 0.4], elbowR: [-1, -0.3, 0] }, () => drape(s, [[[-0.24, 0.36, 0.02], [0, 0.46, 0.04], [0.24, 0.36, 0.02]], [[-0.28, 0.16, 0.34], [0, 0.4, 0.4], [0.28, 0.16, 0.34]]], { folds: 6, amp: 0.05, seed: 3 })));
  }
}

// ---- places
type At = { x: number; z: number; y: number; facing: number; scale?: number };
const at = (y: number, facing: number, list: Array<[number, number]>, scale?: number): At[] => list.map(([x, z]) => ({ x, z, y, facing, ...(scale ? { scale } : {}) }));
const attic = [
  ...at(21.3, 288.9, [[16.54, 335.07], [18.08, 330.58], [18.34, 329.82], [19.51, 326.39], [20.81, 322.58], [22.11, 318.77], [23.42, 314.97], [25.23, 309.67], [26.53, 305.86], [27.84, 302.05], [29.14, 298.24], [30.31, 294.81], [30.57, 294.06], [32.11, 289.56]]),
  ...at(21.3, 198.6, [[16.98, 335.97], [20.73, 337.23], [24.6, 338.53], [28.47, 339.83], [32.34, 341.14], [36.21, 342.44], [40.08, 343.74], [43.95, 345.04], [47.82, 346.34], [51.26, 347.5]]),
  ...at(21.3, 18, [[33.01, 289.11], [36.76, 290.34], [40.52, 291.56], [44.28, 292.78], [48.04, 294.01], [51.79, 295.23], [55.55, 296.45], [59.31, 297.68], [63.06, 298.9], [66.39, 299.98]]),
];
const bay = [...at(6.3, 288.9, [[16.39, 335.02], [17.91, 330.57], [30.44, 293.96], [31.96, 289.51]]), ...at(6.2, 288.9, [[23.33, 314.72], [25.01, 309.8]])];
const brist = [...at(16.6, 288.4, [[1.92, 380.06], [3.55, 375.16], [5.19, 370.23], [6.81, 365.34]]), ...at(16.6, 19, [[21.81, 352.3], [41.93, 359.21]]), ...at(16.6, 198.5, [[26.17, 406.31], [6.07, 399.59]])];
const lob = [...at(19.55, 127.6, [[-98.44, 43.8], [-100.99, 47.11], [-103.69, 50.61], [-106.39, 54.12], [-109.09, 57.62], [-111.79, 61.13], [-114.49, 64.63], [-117.04, 67.94]]), ...at(19.55, 219.5, [[-124.72, 61.66]])];
const nth = <T,>(list: T[], n: number, k: number) => many(list.filter((_, i) => i % n === k));
const shift = (p: { x: number; z: number; facing: number }, out: number) => { const a = (p.facing * Math.PI) / 180; return { ...p, x: +(p.x + Math.sin(a) * out).toFixed(2), z: +(p.z - Math.cos(a) * out).toFixed(2) }; };
const ronBay = [-66, 0, 66].map((d) => { const f = 270 - d; return shift({ x: 359.9, z: 108.8, facing: f }, 4.6); }).map((p) => ({ ...p, y: 11.42 }));

const base = { artist: 'unknown', year: '19th c.', fixed: true } as const;
const w = (id: string, name: string, place: string, photo: string, about: string, where: At & { also?: At[] }, build: Work['build']): Work => ({ ...base, id, name, place, photo, about, ...where, build });
export default works(
  ...SIDES.map((e, i) => w(`todesco-maid-${i + 1}`, 'Caryatid', 'Palais Todesco', 'todesco', 'Robed maidens between the attic windows of the Palais Todesco.', nth(attic, 2, i), maid(e))),
  ...SIDES.map((e, i) => w(`todesco-traeger-${i + 1}`, 'Bearer', 'Palais Todesco', 'todesco', 'Bearer under the bays of the Palais Todesco.', nth(bay, 2, i), traeger(e))),
  ...SIDES.map((e, i) => w(`sacher-maid-${i + 1}`, 'Caryatid', 'Hotel Sacher', 'sacher', 'Maiden under the first-floor balcony of the Hotel Sacher.', { x: [-14.12, -16.78][i], z: [248.83, 247.84][i], y: 6.4, facing: 200.4 }, sacher(e))),
  ...SIDES.map((e, i) => w(`bristol-relief-${i + 1}`, 'Relief of a nude', 'Hotel Bristol', 'bristol', 'Relief on the piers of the Hotel Bristol.', nth(brist.map((p) => shift(p, -0.16)), 2, i), bristol(e))),
  ...[0, 1, 2].map((k) => w(`lobkowitz-attika-${k + 1}`, 'Attic figure', 'Palais Lobkowitz', 'lobkowitz', 'Baroque god on the attic of the Palais Lobkowitz.', nth(lob, 3, k), attikaLob(k))),
  w('lobkowitz-kartusche', 'Arms with Mercury and Apollo', 'Palais Lobkowitz', 'lobkowitz', 'Stucco over the great window above the portal.', { x: -107.19, z: 56.3, y: 10.55, facing: 127.6 }, kartusche),
  w('lobkowitz-vase', 'Vase', 'Palais Lobkowitz', 'lobkowitz', 'Vases on the pillars of the portal.', many(at(7.05, 127.6, [[-105.1, 55.14], [-107.78, 58.62], [-105.73, 54.65], [-108.41, 58.13]])), vase),
  ...SIDES.map((e, i) => w(`viktor-maid-${i + 1}`, 'Caryatid', 'Palais Erzherzog Ludwig Viktor', 'viktor', 'Caryatid of the top storey at the Schwarzenbergplatz.', nth(at(18.45, 249.2, [[354.34, 525.64], [355.72, 529.27], [357.11, 532.91], [358.49, 536.55], [359.88, 540.19], [361.26, 543.83], [354.9, 524.65], [362.34, 544.18]]).concat([{ x: [366.86, 370.13][i], z: [512.32, 511.08][i], y: 5.55, facing: 339.2, scale: 1.1 }]), 2, i), vikMaid(e))),
  w('viktor-wappen', 'Gilded double eagle', 'Palais Erzherzog Ludwig Viktor', 'viktor', 'Mantled arms on the front at the Schwarzenbergplatz.', { x: 358.2, z: 534.58, y: 18.2, facing: 249.2 }, vikWappen),
  w('viktor-giebel', 'Boys with a shield', 'Palais Erzherzog Ludwig Viktor', 'viktor', 'Gable over the arms at the Schwarzenbergplatz.', { x: 357.47, z: 534.86, y: 22.98, facing: 249.2 }, vikGiebel),
  ...imperial.map((build, i) => w(`imperial-portal-${i + 1}`, 'Portal figure', 'Hotel Imperial', 'imperial', 'One of the four figures beside the portal of the Hotel Imperial.', { x: [227.65, 231.2, 237.35, 240.9][3 - i], z: [532.43, 533.64, 535.73, 536.94][3 - i], y: 5.2, facing: 18.8 }, (s) => { set(s, IMP, 22000, 1000); s.at({ scale: 1.44 }, () => { s.slab([0, 0.03, 0], [0.66, 0.06, 0.56], 0.01); build(s); }); })),
  w('imperial-giebel', 'Gable group', 'Hotel Imperial', 'imperial', 'Relief in the gable at the Kärntner Ring.', { x: 233.9, z: 535.79, y: 34.72, facing: 18.8 }, impGiebel),
  w('ronacher-greif', 'Griffin', 'Ronacher', 'ronacher', 'Griffins on the towers of the theatre.', many([{ x: 359.93, z: 102.12, facing: 289.4 }, { x: 359.94, z: 115.6, facing: 254.1 }, { x: 363.31, z: 99.49, facing: 355.2 }, { x: 363.47, z: 118.38, facing: 182.7 }, { x: 374.58, z: 90.78, facing: 297.4 }, { x: 377.88, z: 88.15, facing: 2.5 }, { x: 403.71, z: 150.02, facing: 249.6 }, { x: 407.42, z: 152.95, facing: 183.8 }, { x: 411.72, z: 147.04, facing: 69.6 }].map((p) => ({ ...p, y: 22.65 }))), greif),
  w('ronacher-genien', 'Genii with lyre and tablet', 'Ronacher', 'ronacher', 'Reliefs over the arches of the rotunda, scrolls and griffins above them.', many(ronBay), genien),
  w('ronacher-giebel', 'Pediment', 'Ronacher', 'ronacher', 'Relief of the porch at the Seilerstätte.', { x: 368.02, z: 93.91, y: 16.42, facing: 322.2 }, ronGiebel),
);

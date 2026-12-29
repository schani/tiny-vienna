import { add, lerp, norm, type V3 } from '../lib/math.ts';
import { human } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { reclining, sitting } from './palace-lib.ts';
import { SIDES, bearing, bodice, chlamys, cloth, figure, hipCloth, mantle, overfold, skirt, standing, toga, type Fig, type Pose, type Side } from './ringhaus-lib.ts';

/** Gable over the portico of the Parliament: the emperor grants the constitution to the seventeen crown lands (Edmund Hellmer). x = 0 is the middle, +x the right-hand side for the viewer. */
const C = 0.042;
/** woman in gown and mantle */
const lady = (s: Sculpt, cell: number, sg: Side, o: Pose, w: { seed: number }, extra: (c: Fig) => void = () => {}) => figure(s, cell, { ...standing(sg), ...o }, (c) => {
  skirt(c, cell, { seed: w.seed, folds: 19, wide: 0.95 }); bodice(c, cell, { seed: w.seed }); overfold(c, cell, { seed: w.seed + 1, y: 0.84 });
  mantle(c, cell, sg, { seed: w.seed + 2, tail: 0.55 }); extra(c);
});
const at = (s: Sculpt, x: number, z: number, ry: number, scale: number, fn: (cell: number) => void, y = 0) => s.at({ pos: [x, y, z], ry, scale }, () => fn(C));
/** oval or round shield leaning on something */
const shield = (s: Sculpt, p: V3, r: number, tilt: number, ry: number) => s.at({ pos: p, ry, rx: -tilt }, () => s.piece(() => {
  s.ell([0, r, 0], [r * 0.82, r, 0.05], { k: 0.004 });
  s.tube(Array.from({ length: 25 }, (_, i): V3 => { const a = (i / 24) * 6.2832; return [Math.sin(a) * r * 0.8, r + Math.cos(a) * r * 0.97, 0.02]; }), 0.028, { k: 0.006 });
  s.ball([0, r, 0.045], 0.07, { k: 0.02 });
}, 0.036));
const jar = (s: Sculpt, p: V3, h: number, rz = 0) => s.at({ pos: p, rz }, () => s.piece(() => {
  s.tube([0, 0.12, 0.35, 0.62, 0.8, 0.9, 1].map((t): V3 => [0, t * h, 0]), [0.2, 0.2, 0.34, 0.36, 0.17, 0.15, 0.24].map((r) => r * h), { k: 0.01 });
  for (const e of SIDES) s.tube([[e * 0.14 * h, 0.9 * h, 0], [e * 0.4 * h, 0.86 * h, 0], [e * 0.34 * h, 0.6 * h, 0]], 0.045 * h, { k: 0.01 });
}, 0.034));

function middle(s: Sculpt) {
  s.tone = 'marble'; s.nearTris = 50000; s.farTris = 2400;
  // throne on its step: tall back seen behind his right shoulder, arm posts with knobs
  s.stack([{ w: 1.75, d: 1.1, h: 0.17 }], 0);
  s.piece(() => {
    s.slab([-0.42, 1.2, -0.42], [0.62, 1.95, 0.13], 0.015, { k: 0.005 });
    s.slab([-0.42, 2.2, -0.42], [0.72, 0.1, 0.17], 0.02, { k: 0.005 });
    s.slab([0.0, 0.62, -0.3], [1.2, 0.1, 0.5], 0.015, { k: 0.005 });
    for (const e of SIDES) {
      s.slab([e * 0.68, 0.55, 0.12], [0.2, 0.8, 0.22], 0.01, { k: 0.005 });
      s.slab([e * 0.68, 0.94, 0.12], [0.26, 0.07, 0.28], 0.012, { k: 0.005 });
      s.ball([e * 0.68, 1.03, 0.12], 0.095, { k: 0.012 });
      s.slab([e * 0.68, 0.78, -0.2], [0.13, 0.1, 0.5], 0.015, { k: 0.005 });
    }
  }, 0.045);
  // the emperor in the toga
  at(s, 0, 0.12, 4, 1.4, (cell) => figure(s, cell, {
    dress: 'nude', muscle: 0.5, headScale: 1.1, hair: 'balding', beard: 'sideburns', age: 0.55, traits: { nose: 1.1, chin: 1.05 }, side: 3, head: { yaw: 10, pitch: 4 },
    footR: [-0.12, 0.07, 0.14], footL: [0.1, 0.07, -0.02], handR: [-0.44, 1.32, 0.22], elbowR: [-0.8, -1, -0.3], palmR: { palm: [0, -1, 0.3], dir: [-0.9, 0.1, 0.5], curl: 0.4 },
    handL: [0.44, 0.98, 0.26], elbowL: [0.8, -0.5, -0.6], palmL: { palm: [0.1, 1, 0.5], dir: [0.8, -0.1, 0.6], curl: 0.25 },
  }, (c) => {
    s.detail(() => { for (let i = 0; i < 6; i++) { const y = 0.47 - i * 0.055; s.tube([c.F(-0.15 + i * 0.004, y + 0.05, 0.002), c.F(-0.07, y - 0.01, 0.006), c.F(0.0, y - 0.03, 0.008), c.F(0.07, y - 0.005, 0.006), c.F(0.14, y + 0.05, 0.002)], [0.012, 0.018, 0.02, 0.018, 0.012], { k: 0.022 }); } }, cell * 0.7, 0.8);
    for (const [a, b] of [[c.j.shoulderR, c.j.elbowR], [c.j.shoulderL, c.j.elbowL]]) s.limb(a, lerp(a, b, 0.9), 0.072, 0.085, { k: 0.02, folds: { n: 6, amp: 0.012, twist: 1 } });
    toga(c, cell, 1, { hem: 0.12, sinus: 0.26, seed: 4 });
    // cloth falling from the outstretched right arm
    const [E, H] = [c.j.elbowR, c.j.handR];
    cloth(s, cell, 1, [
      [add(H, [0.06, 0.03, 0]), add(lerp(H, E, 0.5), [0, 0.05, 0]), add(E, [0, 0.05, 0]), add(lerp(E, c.j.shoulderR, 0.5), [0, 0.02, -0.05])],
      [add(H, [0.05, -0.16, 0.04]), add(lerp(H, E, 0.5), [0, -0.24, 0.04]), add(E, [0, -0.28, 0]), add(lerp(E, c.j.shoulderR, 0.5), [0, -0.3, -0.05])],
      [add(H, [0.1, -0.34, 0.04]), add(lerp(H, E, 0.5), [0.02, -0.5, 0.03]), add(E, [0.02, -0.62, 0]), add(lerp(E, c.j.shoulderR, 0.5), [0, -0.66, -0.05])],
    ], { folds: 6, amp: 0.045, top: 0.4, seed: 5, hem: 0.05 });
  }), 0.17);
  // two men crouching beside the step
  for (const [x, ry, k] of [[-1.38, 38, 0], [1.24, -30, 1]]) at(s, x, 0.12, ry, 1.18, (cell) => figure(s, cell, {
    dress: 'nude', muscle: 1.1, headScale: 1.1, hair: k ? 'curly' : 'short', beard: k ? 'full' : undefined, pelvis: [0, 0.34, -0.12], lean: k ? 24 : 12, twist: k ? -8 : 10, head: { yaw: k ? -18 : 14, pitch: k ? -6 : -14 }, toes: 10,
    footR: [-0.16, 0.07, 0.3], footL: [0.16, 0.07, 0.24], kneeR: [-0.25, 1, 0.7], kneeL: k ? [0.3, 0.5, 1] : [0.35, 1, 0.5],
    ...(k ? { handR: [-0.06, 0.94, 0.42], elbowR: [-0.5, -1, 0], palmR: { palm: [0.3, 0, -1], dir: [0.2, 1, 0], curl: 0.8 }, handL: [0.02, 0.62, 0.42], elbowL: [1, -0.3, 0] }
      : { handR: [-0.14, 0.62, 0.52], elbowR: [-1, 0, 0], handL: [0.24, 0.66, 0.5], elbowL: [1, -0.4, 0], palmL: { palm: [0, 1, 0.2], dir: [0.2, 0.2, 1], curl: 0.35 } }),
  }, (c) => {
    s.slab([0, 0.12, -0.2], [0.44, 0.24, 0.36], 0.05, { k: 0.03 });
    const [A, B] = [c.j.kneeR, c.j.kneeL], P = c.j.pelvis;
    cloth(s, cell, 1, [
      [add(P, [-0.17, 0.05, -0.12]), add(P, [-0.14, 0.1, 0.04]), add(P, [0, 0.08, 0.12]), add(P, [0.14, 0.1, 0.04]), add(P, [0.17, 0.05, -0.12])],
      [add(lerp(P, A, 0.55), [-0.13, 0.02, -0.06]), add(lerp(P, A, 0.6), [0, 0.12, 0.02]), [0, 0.32, 0.12], add(lerp(P, B, 0.6), [0, 0.12, 0.02]), add(lerp(P, B, 0.55), [0.13, 0.02, -0.06])],
      [add(lerp(P, A, 0.8), [-0.16, -0.22, -0.08]), add(A, [-0.02, 0.05, 0.05]), [0, 0.14, 0.26], add(B, [0.02, 0.05, 0.05]), add(lerp(P, B, 0.8), [0.16, -0.22, -0.08])],
      [[-0.3, 0.04, 0.02], add(A, [-0.02, -0.24, 0.1]), [0, 0.03, 0.34], add(B, [0.02, -0.24, 0.1]), [0.3, 0.04, 0.02]],
    ], { folds: 11, amp: 0.045, top: 0.5, seed: 7 + k, hem: 0.03 });
    if (!k) cloth(s, cell, 1, [[c.T(-0.1, 0.52, -0.08), c.T(0.06, 0.54, -0.06), c.T(0.15, 0.5, 0.05)], [c.T(-0.14, 0.2, -0.16), c.T(0.04, 0.2, -0.17), c.T(0.19, 0.2, -0.06)], [c.T(-0.16, -0.1, -0.14), c.T(0.04, -0.16, -0.18), c.T(0.21, -0.1, -0.06)]], { folds: 6, amp: 0.04, seed: 3 });
  }));
}

function left(s: Sculpt) {
  s.tone = 'marble'; s.nearTris = 56000; s.farTris = 2800;
  // woman with the staff, giving her right hand to her neighbour
  at(s, -2.12, 0.05, 12, 1.27, (cell) => {
    const j = lady(s, cell, 1, { hat: 'laurel', side: 3, head: { yaw: 42, pitch: -4 }, handR: [-0.3, 0.96, 0.22], elbowR: [-0.8, -0.3, -0.6], palmR: { palm: [0, 1, 0.2], dir: [-0.9, 0, 0.3], curl: 0.5 }, handL: [0.42, 1.3, 0.2], elbowL: [1, -0.8, -0.2], holdL: [0.22, 1, 0.06] }, { seed: 2 }, (c) => chlamys(c, cell, 1, { hem: 0.5, wide: 0.24 }));
    const g = j.gripL, d = norm([0.22, 1, 0.06] as V3);
    s.piece(() => { s.limb(add(g, [d[0] * -1.25, d[1] * -1.25, d[2] * -1.25]), add(g, [d[0] * 0.5, d[1] * 0.5, d[2] * 0.5]), 0.022, 0.022, { k: 0.003 }); s.ball(add(g, [d[0] * 0.5, d[1] * 0.5, d[2] * 0.5]), 0.034, { k: 0.004 }); }, 0.036);
  });
  // woman coming up with a veil blown back
  at(s, -3.12, 0.0, 48, 1.24, (cell) => {
    const j = lady(s, cell, -1, { hair: 'long', lean: 4, head: { yaw: 14, pitch: -6 }, handL: [0.24, 1.0, 0.3], elbowL: [1, -0.4, -0.4], palmL: { palm: [0, -1, 0.1], dir: [0.4, 0, 1], curl: 0.5 }, handR: [-0.02, 1.02, 0.28], elbowR: [-1, -0.3, 0] }, { seed: 6 });
    cloth(s, cell, 1, [
      [add(j.head, [-0.08, 0.08, 0.0]), add(j.head, [0, 0.13, -0.02]), add(j.head, [0.08, 0.08, 0.0])],
      [add(j.head, [-0.12, 0.06, -0.14]), add(j.head, [0, 0.09, -0.18]), add(j.head, [0.12, 0.02, -0.14])],
      [add(j.head, [-0.16, -0.12, -0.36]), add(j.head, [0, -0.1, -0.42]), add(j.head, [0.14, -0.18, -0.34])],
      [add(j.head, [-0.2, -0.42, -0.56]), add(j.head, [-0.02, -0.42, -0.64]), add(j.head, [0.12, -0.5, -0.52])],
      [add(j.head, [-0.2, -0.66, -0.72]), add(j.head, [-0.04, -0.7, -0.76]), add(j.head, [0.08, -0.74, -0.66])],
    ], { folds: 5, amp: 0.045, top: 0.3, seed: 3, hem: 0.05, clear: 0.01 });
  });
  // seated figure pointing to the middle, a nude boy leaning on its seat
  at(s, -4.2, 0.02, 40, 1.22, (cell) => sitting(s, cell, 1, { hair: 'curly', head: { yaw: 18, pitch: -14 }, twist: -8, handR: [-0.14, 1.04, 0.56], elbowR: [-1, -0.5, 0], palmR: { palm: [0.6, 0.6, 0], dir: [0.2, 0.05, 1], curl: 0.25 }, handL: [0.2, 0.78, 0.4], elbowL: [1, -0.3, 0] }));
  at(s, -5.05, -0.02, 38, 0.93, (cell) => figure(s, cell, {
    dress: 'nude', girth: 0.9, muscle: 0.8, headScale: 1.16, hair: 'curly', hat: 'laurel', lean: 12, side: -4, head: { yaw: 20, pitch: 2 }, footR: [-0.12, 0.07, -0.22], footL: [0.12, 0.2, 0.24], kneeL: [0.2, 0.4, 1], handR: [-0.16, 0.94, -0.26], elbowR: [-0.8, 0, -1], handL: [0.3, 0.98, 0.34], elbowL: [1, 0.2, -0.3],
  }, (c) => {
    const { j } = c;
    cloth(s, cell, 1, [
      [add(j.shoulderR, [-0.03, 0.05, 0.04]), add(j.neck, [0, 0.02, -0.08]), add(j.shoulderL, [0.02, 0.05, 0.0])],
      [add(j.shoulderR, [-0.1, 0.02, -0.24]), add(j.neck, [0, -0.06, -0.3]), add(j.shoulderL, [-0.02, -0.12, -0.2])],
      [add(j.shoulderR, [-0.14, -0.08, -0.52]), add(j.neck, [-0.04, -0.2, -0.56]), add(j.shoulderL, [-0.06, -0.34, -0.38])],
    ], { folds: 5, amp: 0.05, top: 0.4, seed: 4, hem: 0.05, clear: false });
    s.slab([0.16, 0.08, 0.3], [0.32, 0.16, 0.3], 0.02, { k: 0.01 });
  }));
  // reclining with a large tablet on the knee
  at(s, -5.98, 0.06, 6, 1.06, (cell) => reclining(s, cell, -1, {
    hair: 'curly', pelvis: [0, 0.3, 0], side: 8, lean: -4, head: { yaw: -38, pitch: 14 }, footL: [-0.66, 0.0, 0.2], footR: [-0.74, 0.04, 0.02], handR: [-0.4, 0.84, 0.14], elbowR: [-0.5, -0.8, -0.4], handL: [0.26, 0.4, 0.14], elbowL: [1, 0.4, -0.4],
  }, ({ j }) => {
    s.slab(add(j.kneeR, [0.02, 0.3, 0.02]), [0.32, 0.52, 0.06], 0.012, { k: 0.004, rz: 22, ry: -30 });
    s.slab([0.18, 0.12, -0.05], [0.5, 0.24, 0.4], 0.03, { k: 0.01 });
  }, true));
  // seen from behind, the left arm stretched along the slope
  at(s, -7.45, 0.12, 172, 0.98, (cell) => reclining(s, cell, 1, {
    pelvis: [0, 0.16, 0], side: -8, lean: 4, head: { yaw: -66, pitch: 6 }, footL: [0.84, 0.02, 0.0], footR: [0.8, 0.04, 0.16], handL: [0.62, 0.5, 0.14], elbowL: [0.4, 0.6, -0.4], palmL: { palm: [0, -1, 0], dir: [1, -0.1, 0.1], curl: 0.4 }, handR: [-0.24, 0.1, 0.12], elbowR: [-1, 0, -0.4],
  }, () => {}, true));
  // child on its belly, things thrown into the corner
  at(s, -8.95, 0.1, -62, 0.74, (cell) => s.piece(() => { human(s, { child: true, dress: 'nude', hair: 'curly', wings: false, pelvis: [0, 0.2, -0.2], lean: 58, head: { pitch: -48, yaw: 24 }, footL: [0.12, 0.1, -0.62], footR: [-0.1, 0.12, -0.66], kneeL: [0.1, -1, 0], kneeR: [-0.1, -1, 0], handL: [0.24, 0.08, 0.42], handR: [-0.2, 0.06, 0.42] } as Parameters<typeof human>[1]); }, cell * 0.8));
  jar(s, [-9.75, 0.13, 0.1], 0.42, 78);
}

function right(s: Sculpt) {
  s.tone = 'marble'; s.nearTris = 56000; s.farTris = 2800;
  // woman in a wide mantle lifting her right hand to the emperor
  at(s, 2.08, 0.05, -14, 1.3, (cell) => {
    lady(s, cell, 1, { hair: 'bun', side: 4, lean: -3, head: { yaw: -34, pitch: -10 }, handR: [-0.52, 1.44, 0.18], elbowR: [-0.6, -1, -0.2], palmR: { palm: [0.1, 0.8, 0.6], dir: [-1, 0.45, 0.1], curl: 0.3 }, handL: [0.34, 0.92, 0.14], elbowL: [1, -0.2, -0.5], palmL: { palm: [-1, 0, 0], dir: [0.3, -1, 0.2], curl: 0.5 } }, { seed: 9 }, (c) => {
      const { j } = c;
      chlamys(c, cell, 1, { hem: 0.3, wide: 0.27, seed: 8 });
      const [E, S] = [j.elbowR, j.shoulderR];
      cloth(s, cell, 1, [
        [add(lerp(E, j.handR, 0.35), [0, 0.05, 0]), add(E, [0, 0.055, 0]), add(lerp(E, S, 0.6), [0, 0.06, 0])],
        [add(lerp(E, j.handR, 0.3), [0, -0.26, 0]), add(E, [0, -0.3, 0]), add(lerp(E, S, 0.6), [0, -0.3, 0.02])],
        [add(lerp(E, j.handR, 0.2), [0, -0.52, 0]), add(E, [0.02, -0.72, 0]), add(lerp(E, S, 0.6), [0, -0.8, 0.02])],
      ], { folds: 5, amp: 0.045, top: 0.3, seed: 12, hem: 0.05 });
    });
  });
  // tablet standing between the two, held by both
  s.piece(() => { s.slab([2.56, 0.46, 0.3], [0.4, 0.92, 0.08], 0.012, { k: 0.004, ry: 26, rz: 7 }); }, 0.045);
  // youth with bare breast, one hand on the hip
  at(s, 2.96, 0.05, 6, 1.24, (cell) => figure(s, cell, {
    dress: 'nude', muscle: 0.9, girth: 0.95, headScale: 1.12, hair: 'curly', side: 5, head: { yaw: -34, pitch: -6 }, footL: [0.09, 0.07, -0.02], footR: [-0.15, 0.07, 0.14], handR: [-0.04, 1.26, 0.2], elbowR: [-1, 0.1, 0], palmR: { palm: [0, 0, -1], dir: [1, 0.2, 0], curl: 0.5 }, handL: [0.25, 1.02, -0.04], elbowL: [1, 0, -0.6], palmL: { palm: [-1, 0, 0.2], dir: [-0.2, -0.8, 0.5], curl: 0.4 },
  }, (c) => { hipCloth(c, cell, 1, { y: 0.98, hem: 0.12, low: 0.2, seed: 6 }); chlamys(c, cell, 1, { hem: 0.35, wide: 0.24, seed: 5 }); }));
  // boy at the knee of a seated woman who points outward
  at(s, 3.72, 0.1, 30, 1.0, (cell) => s.piece(() => { human(s, { child: true, dress: 'nude', hair: 'curly', side: 8, head: { yaw: 14, pitch: -10 }, footL: [0.08, 0.07, 0.0], footR: [-0.12, 0.07, 0.1], handL: [0.3, 0.86, 0.16], elbowL: [1, 0, 0], handR: [0.04, 0.78, 0.22], elbowR: [-1, -0.2, 0] }); }, cell * 0.8));
  at(s, 4.42, 0.02, 12, 1.2, (cell) => sitting(s, cell, -1, { head: { yaw: 40, pitch: -6 }, twist: 8, handL: [0.46, 1.08, 0.28], elbowL: [1, -1, 0], palmL: { palm: [0, 0.4, 1], dir: [0.7, 0.7, 0.1], curl: 0.3 }, handR: [-0.22, 0.74, 0.22], elbowR: [-1, 0, -0.3] }));
  shield(s, [5.02, 0.0, 0.36], 0.33, 24, 24);
  // seated low on a block, legs stretched to the corner, looking up
  at(s, 5.72, 0.02, 14, 1.1, (cell) => reclining(s, cell, 1, {
    hair: 'curly', pelvis: [0, 0.42, 0], side: 2, lean: -2, head: { yaw: -40, pitch: -18 }, footL: [0.76, 0.02, 0.06], footR: [0.6, 0.04, 0.26], handR: [-0.28, 0.46, 0.06], elbowR: [-1, 0, -0.6], handL: [0.42, 0.62, 0.2], elbowL: [0.7, 0.4, -0.6],
  }, () => { s.slab([0.0, 0.15, -0.06], [0.62, 0.3, 0.46], 0.02, { k: 0.008 }); }));
  // seen half from behind, one arm lifted
  at(s, 7.25, 0.12, 158, 0.98, (cell) => reclining(s, cell, -1, {
    pelvis: [0, 0.16, 0], side: 5, lean: 4, twist: 20, head: { yaw: -30, pitch: 16 }, footL: [-0.7, 0.03, 0.14], footR: [-0.78, 0.02, 0.0], handL: [0.36, 0.82, 0.1], elbowL: [1, -0.6, 0], palmL: { palm: [-1, 0, 0], dir: [-0.2, 1, 0], curl: 0.5 }, handR: [-0.1, 0.38, 0.3], elbowR: [-1, 0, 0],
  }, () => {}, true));
  // child reaching up to her, jars in the corner
  at(s, 8.68, 0.12, -58, 0.76, (cell) => s.piece(() => { human(s, { child: true, dress: 'nude', hair: 'curly', pelvis: [0, 0.24, -0.1], lean: 26, head: { pitch: -24, yaw: 10 }, footL: [0.14, 0.08, -0.56], footR: [-0.12, 0.08, -0.5], kneeL: [0.4, -0.3, 1], kneeR: [-0.4, -0.3, 1], handL: [0.22, 0.62, 0.44], palmL: { palm: [0, 0, 1], dir: [0.1, 1, 0.5], curl: 0.3 }, handR: [-0.2, 0.44, 0.4] }); }, cell * 0.8));
  jar(s, [9.55, 0.14, 0.12], 0.4, -74);
  jar(s, [9.9, 0.0, -0.08], 0.36, 12);
}

const B = 'context-1131';
const g = { place: 'Parlament, gable over the portico', year: '1888', artist: 'Edmund Hellmer', photo: 'parlament-giebel', wall: B, x: -801.23, z: -210.48, y: 21.61, facing: bearing(78.8), fixed: true };
export default works(
  { ...g, id: 'parlament-giebel', name: 'The emperor grants the constitution', about: 'Francis Joseph I rises from his throne in a toga; around him sit and stand the seventeen crown lands of his half of the empire.', build: middle },
  { ...g, id: 'parlament-giebel-links', name: 'Crown lands, left side', about: 'Allegories of the crown lands in the gable of the Parliament.', build: left },
  { ...g, id: 'parlament-giebel-rechts', name: 'Crown lands, right side', about: 'Allegories of the crown lands in the gable of the Parliament.', build: right },
);

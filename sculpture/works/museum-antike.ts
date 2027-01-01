import { add, lerp, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import type { HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { SIDES, TAU, attic, capsa, chlamys, cloth, crisp, fixed, folds, globe, hipCloth, mantle, openBook, post, roll, sandals, scroll, statuette, swag, sweep, toga, trunk, tunic, turnTo } from './museum-lib.ts';

/** Masters and scholars of antiquity on the attics behind the two museums, each after his photograph. */
const KHM = 'Kunsthistorisches Museum', NHM = 'Naturhistorisches Museum';
const open = (palm: V3, dir: V3, curl = 0.4, spread = 0.3) => ({ palm, dir, curl, spread });

const greek = (o: HumanOpt): HumanOpt => ({ hair: 'curly', beard: 'curly', age: 0.5, traits: { nose: 1.1, brow: 1.1 }, ...o });

const figures: Record<string, (s: Sculpt) => void> = {
  dioskurides: (s) => attic(s, { hair: 'cropped', age: 0.3, traits: { nose: 1.1, hook: 0.4 }, head: { yaw: -8, pitch: 8 }, handL: [0.36, 1.38, 0.24], elbowL: [1, -1, -0.3], palmL: open([-0.4, 0.2, 1], [0.1, 1, 0.1], 0.5), handR: [-0.33, 0.9, 0.12], elbowR: [-1, 0, -0.5], palmR: open([1, 0, 0.3], [-0.2, -0.8, 0.5]) }, (c, q) => {
    tunic(c, q, { hem: 0.16, seed: 4 }); toga(c, q, 1, { hem: 0.12, seed: 3, arm: lerp(c.j.elbowL, c.j.handL, 0.2) }); sandals(c);
    crisp(c.s, 0.02, () => { const g = add(c.j.gripL, [0.0, 0.05, 0.04]); c.s.ell(g, [0.07, 0.07, 0.03], { k: 0.004 }); c.s.ell(add(g, [0, 0, 0.03]), [0.052, 0.052, 0.028], { k: 0.003, cut: true }); });
  }),
  athenodoros: (s) => attic(s, greek({ muscle: 1.15, girth: 1.08, head: { yaw: 28, pitch: -6 }, side: 6, footL: [0.13, 0.07, -0.02], footR: [-0.16, 0.26, 0.2], kneeR: [-0.5, 0, 1], handR: [-0.3, 0.94, 0.2], elbowR: [-1, 0, -0.6], palmR: open([0, -1, 0], [-0.1, -0.1, 1], 0.4), handL: [0.38, 1.12, 0.26], elbowL: [1, -0.2, -0.6], holdL: [0.6, 0.3, 0.6] }), (c, q) => {
    hipCloth(c, q, -1, { y: 0.98, hem: 0.62, low: 0.5, seed: 5, tail: 0.45, folds: 9 });
    c.s.tube([[0.1, 0.9, -0.16], [0.13, 0.5, -0.2], [0.12, 0.05, -0.18]], [0.09, 0.11, 0.12], { k: 0.03, folds: { n: 7, amp: 0.02, twist: 0.8 } });
    // block with the head of the snake-bitten Laocoön group in the making
    post(s, -0.27, 0.06, 0.2, 0.3, 0.34);
    post(s, -0.32, 0.04, 0.72, 0.17, 0.2);
    s.detail(() => { const H: V3 = [-0.32, 0.8, 0.09]; s.ell(H, [0.075, 0.09, 0.085], { k: 0.02 }); s.tube([add(H, [0, 0.03, 0.08]), add(H, [0, -0.01, 0.1])], [0.012, 0.017], { k: 0.01 }); for (const e of SIDES) s.ball(add(H, [e * 0.028, 0.02, 0.078]), 0.013, { k: 0.006, cut: true }); s.ell(add(H, [0, -0.045, 0.085]), [0.022, 0.012, 0.02], { k: 0.004, cut: true }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.04 + (i % 4) * 0.013; s.tube([add(H, [Math.sin(a) * r, 0.06 - (i % 5) * 0.03, 0.02 - (i % 3) * 0.03]), add(H, [Math.sin(a) * r * 2.1, 0.03 - (i % 5) * 0.035, 0.03 - (i % 3) * 0.03])], [0.022, 0.014], { k: 0.008 }); } }, 0.02, 0.8);
    crisp(s, 0.012, () => { s.limb(add(c.j.gripL, [-0.06, -0.03, -0.06]), add(c.j.gripL, [0.09, 0.05, 0.09]), 0.014, 0.012, { k: 0.003 }); });
  }, { shift: 0.13 }),
  apelles: (s) => attic(s, greek({ hat: 'laurel', head: { yaw: -6, pitch: 4 }, handL: [0.33, 1.2, 0.26], elbowL: [1, -0.7, -0.4], palmL: open([0, 1, 0.1], [0.2, 0, 1], 0.7), handR: [-0.36, 0.96, 0.22], elbowR: [-1, 0, -0.4], holdR: [0.2, 0.2, 1], gripRadius: 0.01, side: 4 }), (c, q) => {
    tunic(c, q, { hem: 0.12, seed: 7 }); hipCloth(c, q, 1, { y: 1.02, hem: 0.16, low: 0.3, seed: 6, tail: 0.65, slim: true, amp: 0.016 }); sweep(c, 1); sandals(c);
    // mantle over the left shoulder and arm
    toga(c, q, 1, { hem: 0.2, seed: 8, tail: 0.95, arm: lerp(c.j.elbowL, c.j.handL, 0.3) });
    const g = c.j.gripL;
    crisp(s, 0.016, () => { s.drum(add(g, [0.03, 0.035, 0.05]), add(g, [0.03, 0.058, 0.055]), 0.135, { k: 0.004 }); for (let i = 0; i < 6; i++) s.ball(add(g, [0.03 + Math.sin(i) * 0.09, 0.062, 0.05 + Math.cos(i) * 0.09]), 0.02, { k: 0.004 }); s.limb(add(g, [-0.02, 0.05, 0]), add(g, [0.3, 0.08, 0.12]), 0.011, 0.008, { k: 0.002 }); s.limb(add(c.j.gripR, [-0.02, -0.02, -0.1]), add(c.j.gripR, [0.03, 0.03, 0.15]), 0.011, 0.012, { k: 0.002 }); });
  }),
  lysippos: (s) => attic(s, greek({ hair: 'short', head: { yaw: 14, pitch: 6 }, side: -5, footL: [0.1, 0.07, -0.02], footR: [-0.17, 0.07, 0.15], handL: [0.44, 0.98, 0.24], elbowL: [1, 0, -0.5], holdL: [0.4, 0.5, 1], gripRadius: 0.012, handR: [-0.26, 1.02, 0.2], elbowR: [-1, 0, -0.3] }), (c, q) => {
    tunic(c, q, { hem: 0.2, seed: 2 }); hipCloth(c, q, -1, { y: 1.04, hem: 0.18, low: 0.32, seed: 9, tail: 0.6, slim: true, amp: 0.016 }); sweep(c, -1); swag(c, q, -1, 0.6, 5, 0.1); sandals(c);
    crisp(s, 0.012, () => { s.limb(add(c.j.gripL, [-0.05, -0.06, -0.1]), add(c.j.gripL, [0.08, 0.1, 0.16]), 0.013, 0.012, { k: 0.002 }); });
    post(s, 0.36, 0.02, 0.18, 0.2, 0.2); statuette(s, [0.36, 0.18, 0.02], 0.78, 0.02, 'victor', 10);
  }, { shift: -0.13 }),
  praxiteles: (s) => attic(s, greek({ muscle: 1.1, hair: 'curly', beard: 'short', age: 0.4, head: { yaw: 8, pitch: 10 }, side: 5, footL: [0.2, 0.07, 0.16], footR: [-0.09, 0.07, -0.02], handL: [0.22, 1.42, 0.17], elbowL: [1, -0.6, 0.2], fistL: true, handR: [-0.36, 0.93, 0.1], elbowR: [-1, 0, -0.5], holdR: [0, 0.1, 1] }), (c, q) => {
    hipCloth(c, q, 1, { y: 1.08, hem: 0.6, low: 0.56, seed: 4, tail: 0 });
    roll(s, 1, [[0.15, 1.12, -0.12], [-0.05, 1.1, -0.16], [-0.18, 1.07, -0.03], [-0.13, 1.06, 0.14], [0.03, 1.07, 0.18], [0.16, 1.13, 0.1]], 0.04, 3);
    folds(s, [[[-0.15, 1.02, 0.12], [-0.1, 0.84, 0.18], [-0.1, 0.66, 0.2]], [[-0.03, 1.02, 0.17], [-0.03, 0.84, 0.2], [-0.02, 0.64, 0.22]], [[0.05, 1.03, 0.17], [0.05, 0.86, 0.21], [0.06, 0.66, 0.23]], [[0.13, 1.05, 0.13], [0.14, 0.86, 0.17], [0.15, 0.62, 0.18]]], 0.018);
    // the cloth thrown over the shoulder
    const S = c.j.shoulderL; cloth(s, q, 1, [[add(S, [-0.09, 0.04, 0.07]), add(S, [-0.03, 0.08, 0]), add(S, [0.02, 0.06, -0.06])], [[0.1, 1.3, 0.19], [0.18, 1.28, 0.15], [0.26, 1.2, -0.02]], [[0.1, 0.8, 0.2], [0.2, 0.75, 0.18], [0.28, 0.7, 0.0]], [[0.15, 0.3, 0.16], [0.24, 0.22, 0.14], [0.32, 0.3, -0.02]]], { folds: 5, amp: 0.045, top: 0.6, seed: 8, hem: 0.04 });
    crisp(s, 0.015, () => { s.limb(add(c.j.gripR, [0, 0, -0.1]), add(c.j.gripR, [0, 0.0, 0.1]), 0.015, 0.015, { k: 0.002 }); s.drum(add(c.j.gripR, [0, -0.07, 0.13]), add(c.j.gripR, [0, 0.07, 0.13]), 0.045, { k: 0.004 }); });
    post(s, 0.34, -0.06, 0.12, 0.3, 0.26); statuette(s, [0.35, 0.12, -0.04], 1.02, 0.022, 'venus', -8);
  }, { shift: -0.13 }),
  skopas: (s) => attic(s, greek({ hair: 'balding', beard: 'full', age: 0.8, head: { yaw: 6, pitch: -4 }, side: 4, handR: [0.03, 1.4, 0.2], elbowR: [-1, -0.2, 0.3], palmR: open([0.2, 0, -1], [1, 0.1, 0.1], 0.5), handL: [0.26, 1.0, 0.22], elbowL: [1, 0, -0.3], fistL: true }), (c, q) => {
    tunic(c, q, { hem: 0.5, seed: 5 }); sandals(c, 5);
    chlamys(c, q, 1, { hem: 0.25, seed: 4, wide: 0.27 });
    cloth(s, q, 1, [[add(c.j.shoulderR, [-0.02, 0.07, 0.02]), c.F(-0.05, 0.47, 0.02), c.F(0.06, 0.46, 0.02), add(c.j.shoulderL, [0.02, 0.07, 0.02])], [add(lerp(c.j.shoulderR, c.j.elbowR, 0.5), [-0.03, 0.03, 0.06]), c.F(-0.06, 0.32, 0.03), c.F(0.1, 0.28, 0.03), add(c.j.shoulderL, [0.07, -0.12, 0.06])], [add(lerp(c.j.shoulderR, c.j.elbowR, 0.45), [0.02, -0.12, 0.07]), c.F(-0.06, 0.2, 0.05), c.F(0.13, 0.1, 0.05), add(c.j.elbowL, [0.05, 0.02, 0.06])]], { folds: 6, amp: 0.03, top: 0.7, seed: 6 });
    swag(c, q, 1, 0.5, 4, 0.5);
    post(s, 0.35, -0.02, 0.12, 0.24, 0.24); statuette(s, [0.36, 0.12, 0.0], 0.72, 0.02, 'boy', 25);
  }, { shift: -0.12 }),
  aristoteles: (s) => attic(s, greek({ hair: 'short', beard: 'full', age: 0.6, muscle: 0.9, head: { yaw: 4, pitch: -2 }, side: 4, handR: [-0.36, 1.35, 0.24], elbowR: [-1, -1, -0.2], palmR: open([0.3, 0.1, 1], [0.05, 1, 0.1], 0.5, 0.4), handL: [0.36, 0.95, 0.14], elbowL: [1, 0.2, -0.3], palmL: open([0, -1, 0.1], [0.1, -0.3, 1], 0.5) }), (c, q) => {
    toga(c, q, -1, { hem: 0.27, high: 1, seed: 5, tail: 0.8, arm: lerp(c.j.elbowR, c.j.handR, 0.12) }); sandals(c);
    post(s, 0.38, 0.02, 0.8, 0.18, 0.2);
    cloth(s, q, 1, [[[0.28, 0.86, 0.12], [0.36, 0.88, 0.05], [0.47, 0.86, -0.02]], [[0.3, 0.72, 0.15], [0.4, 0.7, 0.14], [0.5, 0.72, 0.02]], [[0.33, 0.52, 0.14], [0.43, 0.42, 0.13], [0.51, 0.5, 0.02]]], { folds: 5, amp: 0.05, top: 0.8, seed: 7 });
  }, { shift: -0.14 }),
  pythagoras: (s) => attic(s, { muscle: 1, hair: 'cropped', age: 0.4, traits: { nose: 1.15, hook: 0.5 }, head: { yaw: -16, pitch: 14 }, side: -4, handR: [-0.42, 0.99, 0.18], elbowR: [-1, 0, -0.4], holdR: [0.3, 1, 0.2], handL: [0.13, 1.27, 0.24], elbowL: [1, -0.4, 0], palmL: open([-0.3, 0, -1], [-1, 0.1, 0.2], 0.6) }, (c, q) => {
    hipCloth(c, q, 1, { y: 1.13, hem: 0.2, low: 0.35, seed: 3, tail: 0, slim: true, amp: 0.016 }); sweep(c, 1, 1.05, 0.35, 6); sandals(c);
    cloth(s, q, 1, [[add(c.j.shoulderL, [-0.07, 0.07, 0.04]), add(c.j.shoulderL, [0.02, 0.08, -0.02]), add(c.j.shoulderL, [0.04, 0.03, -0.08])], [add(c.j.elbowL, [-0.06, 0.05, 0.08]), add(c.j.elbowL, [0.05, 0.03, 0.03]), add(c.j.elbowL, [0.03, 0.02, -0.09])], [[0.2, 0.75, 0.13], [0.34, 0.75, 0.08], [0.3, 0.75, -0.12]], [[0.22, 0.2, 0.12], [0.36, 0.1, 0.05], [0.32, 0.12, -0.14]]], { folds: 7, amp: 0.05, top: 0.6, seed: 9, hem: 0.04 });
    // set square on a small block
    post(s, -0.34, 0.06, 0.66, 0.17, 0.2);
    crisp(s, 0.016, () => { const p: V3[] = [[-0.52, 0.72, 0.18], [-0.42, 1.12, 0.17], [-0.25, 0.8, 0.19]]; for (let i = 0; i < 3; i++) s.limb(p[i], p[(i + 1) % 3], 0.021, 0.021, { k: 0.002, squash: [[0, 0, 1], 0.6] }); });
  }, { shift: 0.13 }),
  polyklet: (s) => attic(s, greek({ muscle: 1.15, beard: 'short', head: { yaw: -38, pitch: 22 }, side: -5, lean: 6, twist: -12, footL: [0.16, 0.07, -0.04], footR: [-0.16, 0.07, 0.17], handR: [-0.48, 1.16, 0.3], elbowR: [-1, 0, -0.3], fineHands: true, holdR: [-0.42, 1, -0.14], gripRadius: 0.013, handL: [-0.1, 1.15, 0.36], elbowL: [1, -0.4, 0.4], palmL: open([-1, 0, 0], [-0.8, 0, 0.6], 0.6) }), (c, q) => {
    const { j } = c;
    s.tube(Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * TAU, x = norm(sub(j.shoulderL, j.shoulderR)); return add(j.head, [x[0] * Math.sin(a) * 0.09 - x[2] * Math.cos(a) * 0.1, 0.07, x[2] * Math.sin(a) * 0.09 + x[0] * Math.cos(a) * 0.1]); }), 0.012, { k: 0.003 });
    cloth(s, q, 1, [[add(j.shoulderL, [-0.05, 0.05, 0.05]), add(j.shoulderL, [0.02, 0.05, -0.05]), add(j.neck, [0.03, -0.08, -0.13])], [add(j.elbowL, [0.03, 0.05, 0.03]), add(j.elbowL, [0.1, -0.05, -0.05]), [0.1, 1.2, -0.2]], [[0.26, 0.98, 0.1], [0.34, 0.92, -0.02], [0.16, 0.95, -0.2]], [[0.2, 0.92, 0.04], [0.26, 0.8, -0.06], [0.14, 0.8, -0.18]]], { folds: 6, amp: 0.05, top: 0.6, seed: 6, hem: 0.04 });
    cloth(s, q, 1, [[[-0.19, 0.97, 0.05], [-0.06, 0.95, 0.16], [0.08, 0.93, 0.14]], [[-0.24, 0.82, 0.12], [-0.1, 0.8, 0.22], [0.07, 0.78, 0.16]], [[-0.26, 0.68, 0.12], [-0.12, 0.64, 0.23], [0.05, 0.7, 0.14]]], { folds: 6, amp: 0.04, top: 0.7, seed: 4, hem: 0.03 });
    post(s, 0.02, -0.12, 0.62, 0.2, 0.16);
    post(s, -0.36, 0.16, 0.14, 0.24, 0.24); s.castHeads = true;
    statuette(s, [-0.36, 0.14, 0.18], 0.98, 0.02, 'venus', 20);
    s.castHeads = false;
    crisp(s, 0.006, () => {
      const g = j.gripR, hinge = add(g, [-0.026, 0.062, -0.009]);
      s.drum(add(hinge, [0, 0, -0.02]), add(hinge, [0, 0, 0.02]), 0.02, { k: 0.003 });
      s.limb(hinge, add(g, [0.024, -0.057, 0.008]), 0.014, 0.012, { k: 0.003 });
      for (const tip of [[0.16, -0.21, 0.02], [0.036, -0.24, 0.05]] as V3[])
        s.limb(add(g, [0.024, -0.057, 0.008]), add(g, tip), 0.012, 0.005, { k: 0.002 });
    });
  }, { shift: 0.13 }),
  phidias: (s) => attic(s, greek({ muscle: 1.2, girth: 1.06, beard: 'full', age: 0.6, head: { yaw: 6, pitch: 12, tilt: 6 }, side: 7, footR: [-0.12, 0.07, -0.04], footL: [0.18, 0.07, 0.2], handL: [0.235, 1.69, 0.15], elbowL: [1, -1, 0.1], fistL: true, handR: [0.17, 1.24, 0.27], elbowR: [-1, -0.3, 0.3], holdR: [0, 1, 0.1] }), (c, q) => {
    const { j } = c, H = j.head, u = j.headUp;
    s.detail(() => { s.ell(add(H, [u[0] * 0.09, u[1] * 0.09, u[2] * 0.09 - 0.02]), [0.098, 0.075, 0.105], { k: 0.006 }); s.ell(add(H, [u[0] * 0.17, u[1] * 0.17, -0.03]), [0.05, 0.035, 0.055], { k: 0.012 }); }, 0.015, 0.8);
    hipCloth(c, q, 1, { y: 0.92, hem: 0.55, low: 0.42, seed: 7, tail: 0.5, folds: 9 });
    cloth(s, q, 1, [[add(j.shoulderR, [0.03, 0.05, 0.05]), add(j.shoulderR, [-0.03, 0.05, -0.04]), add(j.neck, [-0.05, -0.08, -0.13])], [add(j.elbowR, [0.02, 0.05, -0.02]), add(j.elbowR, [-0.08, 0, -0.06]), [-0.1, 1.15, -0.2]], [[-0.3, 0.98, 0.05], [-0.36, 0.9, -0.08], [-0.15, 0.85, -0.2]]], { folds: 5, amp: 0.05, top: 0.6, seed: 9, hem: 0.05 });
    // the colossal head of his Zeus on a post
    post(s, 0.36, 0.0, 0.62, 0.3, 0.26);
    s.detail(() => { const P: V3 = [0.37, 0.82, 0.05], p = (x: number, y: number, z: number): V3 => add(P, [x, y, z]);
      s.ell(P, [0.12, 0.17, 0.13], { k: 0.02 }); s.tube([p(0, 0.06, 0.12), p(0, 0, 0.15), p(0, -0.02, 0.155)], [0.018, 0.02, 0.026], { k: 0.014 });
      for (const e of SIDES) { s.ball(p(e * 0.045, 0.04, 0.125), 0.022, { k: 0.01, cut: true }); s.ball(p(e * 0.045, 0.038, 0.112), 0.016, { k: 0.004 }); s.tube([p(e * 0.015, 0.07, 0.128), p(e * 0.05, 0.078, 0.122), p(e * 0.085, 0.06, 0.1)], 0.011, { k: 0.008 }); }
      s.ell(p(0, -0.055, 0.145), [0.03, 0.007, 0.02], { k: 0.003, cut: true });
      for (let i = 0; i < 26; i++) { const a = -2.6 + (5.2 * i) / 25, r = 0.115; s.tube([p(Math.sin(a) * r * 0.7, Math.cos(a) * 0.15 + 0.02, 0.07), p(Math.sin(a) * r * 1.35, Math.cos(a) * 0.19, 0.075), p(Math.sin(a + 0.12) * r * 1.5, Math.cos(a) * 0.19 - 0.06, 0.05), p(Math.sin(a) * r * 1.3, Math.cos(a) * 0.19 - 0.09, 0.08)], [0.026, 0.028, 0.022, 0.012], { k: 0.006 }); }
      for (let i = 0; i < 18; i++) { const x = ((i % 6) - 2.5) * 0.034, y = -0.09 - Math.floor(i / 6) * 0.045; s.tube([p(x, y, 0.12 - Math.abs(x) * 0.5), p(x * 1.1 + 0.012, y - 0.03, 0.135 - Math.abs(x) * 0.5), p(x * 1.1 - 0.008, y - 0.05, 0.12 - Math.abs(x) * 0.5)], [0.02, 0.02, 0.01], { k: 0.005 }); }
      s.slab(p(0, 0.2, -0.02), [0.18, 0.07, 0.16], 0.01, { k: 0.01 });
    }, 0.02, 0.8);
    crisp(s, 0.014, () => s.limb(add(j.gripR, [0, -0.2, -0.01]), add(j.gripR, [0, 0.07, 0.01]), 0.014, 0.014, { k: 0.002 }));
  }, { shift: -0.14 }),
  // ---- Naturhistorisches Museum
  anaxagoras: (s) => attic(s, greek({ beard: 'long', hair: 'curly', age: 0.8, head: { yaw: -10, pitch: 14 }, handL: [0.06, 1.44, 0.22], elbowL: [1, -1, 0.3], palmL: open([-0.4, 0, -1], [-0.6, 0.8, 0], 0.7), handR: [-0.32, 1.0, 0.24], elbowR: [-1, 0, -0.4], palmR: open([0, 1, 0.2], [-0.4, 0.05, 1], 0.6) }), (c, q) => {
    tunic(c, q, { hem: 0.1, seed: 3 }); hipCloth(c, q, -1, { y: 1.1, hem: 0.2, low: 0.35, seed: 4, tail: 0.5, slim: true, amp: 0.016 }); toga(c, q, 1, { hem: 0.15, seed: 7 });
    s.detail(() => scroll(s, add(c.j.gripR, [-0.14, 0.02, 0.04]), add(c.j.gripR, [0.13, 0.03, -0.02])), 0.018, 0.8);
  }),
  empedokles: (s) => attic(s, greek({ beard: 'full', hair: 'curly', age: 0.6, head: { yaw: -6, pitch: 4 }, handR: [-0.03, 1.3, 0.24], elbowR: [-1, -0.4, 0.1], palmR: open([0.3, 0, -1], [0.9, 0.3, 0], 0.6), handL: [0.16, 1.14, 0.28], elbowL: [1, -0.4, 0], fistL: true }), (c, q) => {
    toga(c, q, 1, { hem: 0.08, seed: 4, sinus: 0.32, tail: 1.1 }); hipCloth(c, q, 1, { y: 1.16, hem: 0.1, low: 0.2, seed: 8, tail: 0, slim: true, amp: 0.016 }); sweep(c, 1, 1.1, 0.2, 7);
    swag(c, q, 1, 0.85, 5, 0.3);
  }),
  'aristoteles-nhm': (s) => attic(s, greek({ hair: 'short', beard: 'short', hat: 'laurel', head: { yaw: -14, pitch: 6 }, side: 5, handR: [-0.04, 1.33, 0.22], elbowR: [-1, -0.6, 0], palmR: open([0.2, 0, -1], [0.8, 0.5, 0], 0.5), handL: [0.44, 1.06, 0.3], elbowL: [1, -0.4, -0.5], palmL: open([0, 1, 0.2], [0.8, 0.1, 0.6], 0.3) }), (c, q) => {
    tunic(c, q, { hem: 0.14, seed: 6 }); hipCloth(c, q, 1, { y: 1.06, hem: 0.12, low: 0.3, seed: 5, tail: 0.8, slim: true, amp: 0.016 }); sweep(c, 1); sandals(c); swag(c, q, 1, 0.6, 6, 0.05);
    post(s, -0.34, -0.02, 0.4, 0.2, 0.2); s.detail(() => { s.ell([-0.34, 0.52, 0.0], [0.075, 0.1, 0.09], { k: 0.02 }); s.ell([-0.34, 0.41, -0.01], [0.11, 0.05, 0.08], { k: 0.03 }); for (let i = 0; i < 14; i++) { const a = i * 2.4; s.ball([-0.34 + Math.sin(a) * 0.07, 0.56 + (i % 3) * 0.02, Math.cos(a) * 0.07], 0.024, { k: 0.006 }); } }, 0.02, 0.8);
  }, { shift: 0.13 }),
  herodot: (s) => attic(s, greek({ muscle: 1, hair: 'cropped', beard: 'short', head: { yaw: -8, pitch: -2 }, side: -5, handL: [0.24, 1.0, 0.0], elbowL: [1, 0, -0.1], palmL: open([-1, 0, 0.2], [-0.5, -0.6, 0.5], 0.5), handR: [-0.36, 1.0, 0.26], elbowR: [-1, -0.2, -0.5], palmR: open([0.3, 0.8, 0.4], [-0.3, 0.2, 1], 0.5) }), (c, q) => {
    hipCloth(c, q, -1, { y: 1.06, hem: 0.08, low: 0.12, seed: 7, tail: 0, slim: true, amp: 0.016 }); sweep(c, -1, 1.0, 0.15, 7); chlamys(c, q, -1, { hem: 0.2, seed: 5, wide: 0.2 }); sandals(c);
    roll(s, 1, [[0.12, 1.12, -0.13], [-0.06, 1.1, -0.17], [-0.19, 1.08, -0.02], [-0.12, 1.05, 0.15], [0.04, 1.03, 0.19], [0.17, 1.06, 0.1], [0.19, 1.1, -0.03]], 0.045, 5);
    s.detail(() => scroll(s, add(c.j.gripR, [-0.05, -0.02, -0.1]), add(c.j.gripR, [0.03, 0.03, 0.13]), 0.024), 0.018, 0.8);
  }),
  theophrast: (s) => attic(s, greek({ beard: 'full', hair: 'short', head: { yaw: -16, pitch: 10 }, handR: [0.02, 1.36, 0.22], elbowR: [-1, -0.7, 0.1], palmR: open([0.2, 0, -1], [0.7, 0.5, 0], 0.6), handL: [0.31, 0.92, 0.12], elbowL: [1, 0, -0.4], fistL: true }), (c, q) => {
    tunic(c, q, { hem: 0.06, seed: 9 }); mantle(c, q, { hem: 0.35, wide: 0.25, seed: 4, open: 0.13 }); hipCloth(c, q, -1, { y: 1.08, hem: 0.3, low: 0.15, seed: 6, tail: 0, slim: true, amp: 0.016 }); sweep(c, -1);
  }),
  strabon: (s) => attic(s, greek({ beard: 'full', hat: 'hood', head: { yaw: 12, pitch: 6 }, side: 4, handR: [-0.13, 1.33, 0.27], elbowR: [-1, -1, 0], palmR: open([0.3, 0.3, 1], [0, 1, 0.2], 0.6), handL: [0.28, 1.18, 0.22], elbowL: [1, -0.3, -0.2], fistL: true }), (c, q) => {
    tunic(c, q, { hem: 0.18, seed: 4 }); toga(c, q, 1, { hem: 0.2, seed: 9, sinus: 0.28, tail: 1 }); sandals(c);
    post(s, -0.32, -0.04, 0.42, 0.2, 0.2); s.detail(() => globe(s, [-0.32, 0.56, -0.02], 0.13), 0.02, 0.8);
  }, { shift: 0.12 }),
  'dioskurides-nhm': (s) => attic(s, greek({ beard: 'curly', hair: 'balding', age: 0.7, head: { yaw: 10, pitch: 14 }, handL: [0.12, 1.24, 0.28], elbowL: [1, -0.5, 0], holdL: [0.1, 1, 0.2], gripRadius: 0.012, handR: [-0.28, 0.98, 0.2], elbowR: [-1, 0, -0.3] }), (c, q) => {
    toga(c, q, -1, { hem: 0.14, seed: 6, tail: 0.9 }); hipCloth(c, q, -1, { y: 1.05, hem: 0.12, low: 0.3, seed: 3, tail: 0.6, slim: true, amp: 0.016 }); sweep(c, -1); sandals(c);
    // medicinal plant
    crisp(s, 0.014, () => { const g = c.j.gripL; s.tube([add(g, [0, -0.1, 0]), g, add(g, [0.02, 0.2, 0.03])], 0.012, { k: 0.002 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 0.06 + i * 0.02; s.tube([add(g, [0.01, y, 0.01]), add(g, [Math.sin(a) * 0.06, y + 0.03, Math.cos(a) * 0.06]), add(g, [Math.sin(a) * 0.1, y + 0.02, Math.cos(a) * 0.1])], [0.01, 0.024, 0.008], { k: 0.003 }); } });
  }),
  plinius: (s) => attic(s, { dress: 'nude', hair: 'cropped', hat: 'hood', age: 0.6, traits: { nose: 1.2, hook: 0.6, jaw: 1.1 }, head: { yaw: -6, pitch: 10 }, handR: [-0.05, 1.18, 0.26], elbowR: [-1, -0.4, 0], holdR: [0.7, 0.6, 0.1], handL: [0.2, 1.05, 0.26], elbowL: [1, -0.3, -0.1], fistL: true }, (c, q) => {
    tunic(c, q, { hem: 0.07, seed: 8 }); toga(c, q, 1, { hem: 0.1, seed: 5, sinus: 0.36, tail: 1.15, arm: lerp(c.j.elbowL, c.j.handL, 0.5) });
    capsa(s, [0.36, 0, -0.06], 0.11, 0.3); s.detail(() => scroll(s, add(c.j.gripR, [-0.09, -0.08, -0.01]), add(c.j.gripR, [0.1, 0.09, 0.02]), 0.022), 0.018, 0.8);
  }, { shift: -0.1 }),
  galen: (s) => attic(s, greek({ beard: 'full', hair: 'curly', head: { yaw: 0, pitch: 4 }, side: -4, handR: [-0.1, 1.28, 0.25], elbowR: [-1, -0.8, 0], fistR: true, handL: [0.35, 0.96, 0.18], elbowL: [1, 0, -0.4], palmL: open([-0.4, 0, 1], [0.2, -0.8, 0.5]) }), (c, q) => {
    tunic(c, q, { hem: 0.1, seed: 7 }); mantle(c, q, { hem: 0.12, wide: 0.27, seed: 9, open: 0.11 }); swag(c, q, -1, 0.7, 3, 0.4); sweep(c, 1, 0.9, 0.3, 4);
    // the snake of Aesculapius on a staff
    const x = 0.4; crisp(s, 0.0155, () => { s.tube([[x, 0.02, 0.1], [x - 0.02, 0.92, 0.16]], 0.02, { k: 0.004 }); s.tube(Array.from({ length: 30 }, (_, i): V3 => [x - 0.01 + Math.sin(i * 0.65) * 0.038, 0.08 + i * 0.026, 0.13 + Math.cos(i * 0.65) * 0.038]), 0.0155, { k: 0.004 }); });
  }),
  ptolemaios: (s) => attic(s, greek({ beard: 'curly', hair: 'curly', head: { yaw: 22, pitch: 12 }, side: 4, handL: [0.26, 1.24, 0.28], elbowL: [1, -1, -0.1], palmL: open([-0.2, 1, 0], [0.1, 0, 1], 0.4), handR: [-0.02, 1.28, 0.3], elbowR: [-1, -0.7, 0], palmR: open([0.3, -0.6, 0.2], [0.8, 0.1, 0.5], 0.5) }), (c, q) => {
    tunic(c, q, { hem: 0.12, seed: 5 }); hipCloth(c, q, 1, { y: 1.08, hem: 0.15, low: 0.4, seed: 8, tail: 0.6, slim: true, amp: 0.016 }); toga(c, q, 1, { hem: 0.3, seed: 2, tail: 0.9 });
    s.detail(() => openBook(s, add(c.j.gripL, [-0.02, 0.05, 0.05]), 0.32, 0.24, turnTo([-0.15, 1, -0.45], [0, 0.4, 1])), 0.018, 0.8);
    post(s, 0.36, -0.06, 0.36, 0.2, 0.2); s.detail(() => { for (const u of [[1, 0, 0], [0, 1, 0], [0.6, 0.6, 0.5]] as V3[]) s.ring([0.36, 0.52, -0.04], 0.14, 0.016, norm(u), { k: 0.002 }); s.ball([0.36, 0.52, -0.04], 0.045, { k: 0.002 }); s.limb([0.36, 0.34, -0.04], [0.36, 0.4, -0.04], 0.03, 0.02, { k: 0.004 }); }, 0.018, 0.8);
  }, { shift: -0.13 }),
  oreibasios: (s) => attic(s, { hair: 'curly', age: 0.3, traits: { nose: 1.1 }, head: { yaw: -4, pitch: 3 }, side: 3, handL: [0.36, 1.32, 0.26], elbowL: [1, -1, -0.3], holdL: [-1, 0.2, 0.2], gripRadius: 0.012, handR: [-0.36, 0.94, 0.12], elbowR: [-1, 0, -0.5], fistR: true }, (c, q) => {
    tunic(c, q, { hem: 0.08, seed: 6, sleeve: 0.9 }); toga(c, q, -1, { hem: 0.14, seed: 8, sinus: 0.3, tail: 1 });
    crisp(s, 0.012, () => { const g = c.j.gripL; s.limb(add(g, [-0.06, 0, 0]), add(g, [0.1, 0.03, 0]), 0.012, 0.012, { k: 0.002 }); s.ell(add(g, [0.17, 0.03, 0.0]), [0.085, 0.018, 0.032], { k: 0.004 }); }); s.tube(Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * TAU; return add(c.j.head, [Math.sin(a) * 0.1, 0.075, Math.cos(a) * 0.115 - 0.01]); }), 0.02, { k: 0.006, folds: { n: 4, amp: 0.004, twist: 20 } });
  }),
  kosmas: (s) => attic(s, { hair: 'long', beard: 'full', age: 0.5, head: { yaw: 0, pitch: 2 }, handL: [0.42, 1.2, 0.3], elbowL: [1, -1, -0.3], palmL: open([-0.1, 1, 0.3], [0.7, 0.3, 0.6], 0.2, 0.6), handR: [-0.42, 1.34, 0.28], elbowR: [-1, -1, -0.3], palmR: open([0.3, 0.5, 1], [-0.3, 1, 0.2], 0.3, 0.6) }, (c, q) => {
    tunic(c, q, { hem: 0.05, seed: 5, wide: 1.05, sleeve: 1, folds: 15 });
    const { j } = c, N = j.neck; // short cape and hood, broad sash
    cloth(s, q, 1, [[add(N, [-0.06, 0, 0.08]), add(N, [-0.09, 0.02, -0.02]), add(N, [0, 0.02, -0.1]), add(N, [0.09, 0.02, -0.02]), add(N, [0.06, 0, 0.08])], [c.F(-0.1, 0.42, 0.02), add(j.shoulderR, [-0.05, 0.04, 0]), add(N, [0, -0.15, -0.17]), add(j.shoulderL, [0.05, 0.04, 0]), c.F(0.1, 0.42, 0.02)], [c.F(-0.11, 0.3, 0.04), add(j.elbowR, [0, 0.14, 0.02]), add(N, [0, -0.36, -0.2]), add(j.elbowL, [0, 0.14, 0.02]), c.F(0.11, 0.3, 0.04)]], { folds: 9, amp: 0.026, top: 0.3, seed: 4 });
    s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return c.T(Math.sin(a) * 0.185, 0.1, Math.cos(a) * 0.16); }), 0.038, { k: 0.01, folds: { n: 5, amp: 0.01, twist: 8 } });
    for (const e of SIDES) swag(c, q, e, 0.42, 3 + e, 0.0);
  }),
  paulos: (s) => attic(s, greek({ hair: 'curly', beard: 'full', dress: 'nude', head: { yaw: 18, pitch: 22 }, side: 4, handL: [0.24, 1.32, 0.28], elbowL: [1, -1, -0.1], palmL: open([-0.2, 1, 0.1], [0.1, 0.1, 1], 0.4), handR: [-0.35, 0.95, 0.1], elbowR: [-1, 0, -0.5], fistR: true }), (c, q) => {
    tunic(c, q, { hem: 0.56, seed: 8, wide: 0.95 }); chlamys(c, q, 1, { hem: 0.12, seed: 7, wide: 0.27, arm: true }); sandals(c, 5);
    c.s.tube([c.F(-0.13, 0.42, 0.01), c.F(-0.02, 0.3, 0.015), c.F(0.1, 0.17, 0.02)], 0.018, { k: 0.006 });
    s.detail(() => openBook(s, add(c.j.gripL, [0, 0.04, 0.05]), 0.28, 0.2, turnTo([-0.25, 1, -0.35], [0.2, 0.3, 1])), 0.018, 0.8); trunk(s, -0.16, -0.17, 0.62, 0.075, 2);
  }),
  masudi: (s) => attic(s, { hair: 'short', beard: 'full', age: 0.5, traits: { nose: 1.2, hook: 0.7 }, head: { yaw: 8, pitch: 2 }, side: -4, handR: [-0.24, 1.02, 0.12], elbowR: [-1, 0.1, 0], palmR: open([1, 0, 0], [0.4, -0.7, 0.5], 0.6), handL: [0.32, 0.94, 0.2], elbowL: [1, 0, -0.4], holdL: [0.2, 0.3, 1] }, (c, q) => {
    tunic(c, q, { hem: 0.06, seed: 4, wide: 1.02, sleeve: 1 }); mantle(c, q, { hem: 0.14, wide: 0.33, seed: 5, open: 0.17 });
    const { j } = c, H = j.head, x = norm(sub(j.shoulderL, j.shoulderR));
    s.detail(() => { // turban wound over a cloth that falls on the shoulders
      s.ell(add(H, [0, 0.085, -0.015]), [0.105, 0.08, 0.115], { k: 0.01 });
      for (let i = 0; i < 6; i++) { const t = (i - 2.5) * 0.22; s.tube(Array.from({ length: 21 }, (_, k) => { const a = (k / 20) * TAU; return add(H, [Math.sin(a) * 0.112, 0.075 + 0.028 * (i % 3) + Math.sin(a + i) * t * 0.09, Math.cos(a) * 0.122 - 0.015]); }), 0.021, { k: 0.005 }); }
      for (const e of SIDES) drape(s, [[add(H, [e * 0.075, 0.07, 0.03]), add(H, [e * 0.105, 0.07, -0.03]), add(H, [e * 0.06, 0.07, -0.11])], [add(H, [e * 0.09, -0.08, 0.035]), add(H, [e * 0.125, -0.08, -0.04]), add(H, [e * 0.07, -0.08, -0.12])], [add(H, [e * 0.1, -0.24, 0.08]), add(H, [e * 0.16, -0.22, -0.02]), add(H, [e * 0.08, -0.25, -0.15])]], { folds: 4, amp: 0.018, top: 0.4, seed: 3, thick: 0.022 });
    }, 0.018, 0.8); void x;
    s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return c.T(Math.sin(a) * 0.185, 0.12, Math.cos(a) * 0.155); }), 0.034, { k: 0.01, folds: { n: 5, amp: 0.009, twist: 9 } });
    s.detail(() => scroll(s, add(j.gripL, [-0.03, -0.03, -0.1]), add(j.gripL, [0.03, 0.03, 0.13]), 0.022), 0.018, 0.8);
  }),
};

const k = (key: string, n: string, name: string, about: string, artist: string, photo: string) => fixed([`khm-attic-back-${n}`], { id: 'khm-' + key, name, about: about + ' Attic towards the Babenbergerstraße.', artist, year: 'um 1880', photo, series: KHM }, figures[key]);
const n = (key: string, no: string, name: string, about: string, artist: string, photo: string) => fixed([`nhm-attic-back-${no}`], { id: 'nhm-' + key.replace('-nhm', ''), name, about: about + ' Attic towards the Bellariastraße.', artist, year: 'um 1880', photo, series: NHM }, figures[key]);
export default works(
  k('dioskurides', '01', 'Dioskurides', 'Dioscorides, engraver of gems at the court of Augustus, holding up a bowl.', 'Julius Donáth', 'khm-attika-links'),
  k('athenodoros', '02', 'Athenodoros', 'Athenodorus of Rhodes, one of the sculptors of the Laocoön, beside a carved head.', 'Julius Donáth', 'khm-attika-links'),
  k('apelles', '03', 'Apelles', 'Apelles, painter of Alexander the Great, with palette and brush.', 'Alois Düll', 'khm-attika-links'),
  k('lysippos', '04', 'Lysippos', 'The sculptor Lysippus with his chisel and a small figure of an athlete.', 'Alois Düll', 'khm-attika-links'),
  k('praxiteles', '05', 'Praxiteles', 'The sculptor Praxiteles with mallet, a figure of Venus beside him.', 'Franz Koch', 'khm-praxiteles'),
  k('skopas', '06', 'Skopas', 'The sculptor Scopas wrapped in his cloak, a small figure beside him.', 'Franz Koch', 'khm-praxiteles'),
  k('aristoteles', '07', 'Aristoteles', 'Aristotle teaching, one hand raised.', 'Vincenz Pilz', 'khm-aristoteles'),
  k('pythagoras', '08', 'Pythagoras', 'Pythagoras with a set square.', 'Vincenz Pilz', 'khm-aristoteles'),
  { ...k('polyklet', '09', 'Polyklet', 'Polyclitus measures a small statue with the dividers.', 'Vincenz Pilz', 'khm-polyklet'), preserveFar: true },
  k('phidias', '10', 'Phidias', 'Phidias in thought, his arm on the colossal head of Zeus.', 'Vincenz Pilz', 'khm-polyklet'),
  n('anaxagoras', '01', 'Anaxagoras', 'Anaxagoras of Clazomenae, his hand at his beard.', 'Friedrich Beer', 'nhm-attika-links'),
  n('empedokles', '02', 'Empedokles', 'Empedocles, wrapped in his cloak.', '', 'nhm-attika-links'),
  n('aristoteles-nhm', '03', 'Aristoteles', 'Aristotle, founder of zoology.', 'Rössner', 'nhm-attika-links'),
  n('herodot', '04', 'Herodot', 'Herodotus of Halicarnassus with a scroll.', 'Rössner', 'nhm-attika-links'),
  n('theophrast', '05', 'Theophrast', 'Theophrastus, father of botany.', '', 'nhm-attika-mitte'),
  n('strabon', '06', 'Strabon', 'The geographer Strabo with a globe.', '', 'nhm-attika-mitte'),
  n('dioskurides-nhm', '07', 'Dioskurides', 'The physician Pedanius Dioscorides with a medicinal plant.', '', 'nhm-attika-mitte'),
  n('plinius', '08', 'Plinius der Ältere', 'Pliny the Elder in a toga, author of the Natural History.', '', 'nhm-attika-mitte'),
  n('galen', '09', 'Galen', 'The physician Galen of Pergamon.', '', 'nhm-attika-mitte'),
  n('ptolemaios', '10', 'Claudius Ptolemäus', 'The astronomer Ptolemy with an open book.', '', 'nhm-attika-mitte'),
  n('oreibasios', '11', 'Oreibasios', 'Oribasius of Pergamon, physician of the emperor Julian.', 'Karl Lahner', 'nhm-attika-rechts'),
  n('kosmas', '12', 'Kosmas Indikopleustes', 'Cosmas Indicopleustes, merchant and traveller of the 6th century.', 'Robert Weigl', 'nhm-attika-rechts'),
  n('paulos', '13', 'Paulos von Ägina', 'The physician Paul of Aegina reading.', 'Josef Anton Probst', 'nhm-attika-rechts'),
  n('masudi', '14', 'Al-Masudi', 'Al-Masudi, historian and geographer of the 10th century, in a turban.', 'Emmerich Alexius Swoboda', 'nhm-attika-rechts'),
);

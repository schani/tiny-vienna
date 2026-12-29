import { add, lerp, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { human } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { SIDES, arc, breeches, crease, legOf, man, mass, say, shoe, sleeve, tress, veil } from './park-lib.ts';

/** Georg Raphael Donner in his working smock beside the modelling stand, Schwarzenbergplatz. */
const RED = '#a8695a', GREY = '#7d7c7a', B = 'bronze', K = 1.19;

/** the little Providentia on the stand: a seated woman on a round foot, shield with two heads at her right */
function providentia(s: Sculpt) {
  s.piece(() => {
    s.lathe([[0.1, 0], [0.105, 0.02], [0.085, 0.04]], B, 16);
    s.tube([[0, 0.03, 0], [0.005, 0.08, 0], [0, 0.13, -0.01]], [0.078, 0.06, 0.055], { k: 0.02, folds: { n: 7, amp: 0.01 } });
    s.at({ pos: [0, 0.075, 0], scale: 0.24 }, () => {
      const j = human(s, { female: true, dress: 'gown', girth: 0.78, pelvis: [0, 0.62, -0.05], footL: [0.12, 0.1, 0.24], footR: [-0.08, 0.0, 0.2], kneeL: [0.25, 0.4, 1], kneeR: [-0.2, 0.2, 1], lean: 8, twist: -24, head: { yaw: 55, pitch: -4 }, handL: [0.1, 0.86, 0.3], elbowL: [1, -0.3, 0], handR: [-0.24, 0.74, 0.16], elbowR: [-1, 0, -0.5], hair: 'bun', face: false });
      for (let i = 0; i < 6; i++) { const u = i / 5 - 0.5; s.tube([[u * 0.3, 0.72, 0.22], [u * 0.44, 0.5, 0.36], [u * 0.4, 0.2, 0.34], [u * 0.5, -0.1, 0.32]], [0.014, 0.026, 0.024, 0.03], { k: 0.02 }); }
      s.ell(add(j.handR, [-0.04, -0.12, 0.02]), [0.05, 0.2, 0.17], { k: 0.01, rz: 14 });
    });
  }, 0.0105);
}

function donner(s: Sculpt) {
  s.nearTris = 60000; s.farTris = 5000;
  s.stack([{ w: 2.75, d: 2.8, h: 0.14, m: GREY }, { w: 1.4, d: 1.4, h: 0.42, m: RED }, { w: 1.4, d: 1.4, w2: 1.2, d2: 1.2, h: 0.07, m: RED }, { w: 1.2, d: 1.2, w2: 1.15, d2: 1.15, h: 0.1, m: RED }, { w: 1.15, d: 1.15, h: 1.16, m: RED }, { w: 1.15, d: 1.15, w2: 1.06, d2: 1.06, h: 0.1, m: RED }, { w: 1.02, d: 1.02, h: 0.04, m: RED }, { w: 0.96, d: 0.96, h: 0.11, m: B }], 0);
  // tablet
  s.block([0, 1.55, 0.576], [0.68, 0.41, 0.02], '#5d6b62');
  for (const [w, h, x, y] of [[0.7, 0.018, 0, 0.205], [0.7, 0.018, 0, -0.205], [0.018, 0.42, 0.345, 0], [0.018, 0.42, -0.345, 0]]) s.block([x, 1.55 + y, 0.585], [w, h, 0.022], B);
  for (const [t, y, h, w] of [['G. RAPHAEL', 1.655, 0.062, 0.44], ['DONNER', 1.52, 0.11, 0.56], ['MDCXCII - MDCCXLI', 1.42, 0.034, 0.44]] as const) say(s, t, [0, y, 0.586], h, -w, '#39423b', { depth: 0.009 });
  s.tone = B;
  s.at({ pos: [0, 2.14, 0], scale: K }, () => {
    // three splayed legs, crossbars, screw and drum of the stand
    const legs: V3[][] = [[[-0.23, 0.92, 0.16], [-0.335, 0.0, 0.27]], [[-0.05, 0.92, -0.06], [0.08, 0.0, -0.18]], [[-0.3, 0.92, -0.06], [-0.37, 0.0, -0.2]]];
    for (const [a, b] of legs) s.at({ pos: b }, () => { const d = sub(a, b); s.frustum([[-0.034, -0.03], [0.034, -0.03], [0.034, 0.03], [-0.034, 0.03]], [[d[0] - 0.03, d[2] - 0.028], [d[0] + 0.03, d[2] - 0.028], [d[0] + 0.03, d[2] + 0.028], [d[0] - 0.03, d[2] + 0.028]], 0, d[1]); });
    const at = (i: number, y: number) => lerp(legs[i][1], legs[i][0], y / 0.92);
    s.piece(() => { for (const [i, k, y] of [[0, 1, 0.55], [1, 2, 0.52], [0, 2, 0.58]]) s.limb(at(i, y), at(k, y), 0.024, 0.024, { k: 0.002 }); }, 0.014);
    s.lathe([[0.034, 0.39], [0.034, 0.93]], B, 12, -0.19, 0.02);
    s.lathe([[0.17, 0.89], [0.178, 0.9], [0.178, 1.0], [0.17, 1.02], [0.17, 1.07]], B, 32, -0.18, 0.04);
    s.at({ pos: [-0.21, 1.075, 0.06], ry: -6 }, () => { s.block([0, 0.034, 0], [0.42, 0.068, 0.44], B); s.block([0.02, 0.078, -0.01], [0.33, 0.02, 0.33], B); });
    s.at({ pos: [-0.19, 1.16, 0.06], ry: 8 }, () => providentia(s));
    // damp cloth thrown over the corner of the board
    veil(s, [
      [[-0.17, 1.165, 0.0], [-0.17, 1.165, 0.1], [-0.17, 1.17, 0.2], [-0.16, 1.165, 0.29]],
      [[-0.32, 1.17, -0.06], [-0.31, 1.18, 0.09], [-0.29, 1.18, 0.2], [-0.25, 1.165, 0.3]],
      [[-0.44, 1.14, -0.06], [-0.45, 1.13, 0.09], [-0.41, 1.12, 0.26], [-0.25, 1.09, 0.33]],
      [[-0.46, 1.0, -0.05], [-0.47, 0.98, 0.09], [-0.43, 0.98, 0.29], [-0.27, 1.0, 0.33]],
      [[-0.48, 0.88, -0.03], [-0.5, 0.84, 0.1], [-0.42, 0.79, 0.31], [-0.31, 0.88, 0.33]],
    ], { folds: 6, amp: 0.026, top: 0.5, thick: 0.02, seed: 9, clear: false }, 0.012);
    // cloths heaped on the ground under his foot
    veil(s, [
      [[-0.33, 0.15, 0.02], [-0.2, 0.135, 0.03], [-0.04, 0.12, 0.02], [0.08, 0.06, 0.02]],
      [[-0.31, 0.14, 0.14], [-0.17, 0.13, 0.16], [0.02, 0.1, 0.14], [0.17, 0.03, 0.1]],
      [[-0.27, 0.1, 0.24], [-0.12, 0.115, 0.28], [0.06, 0.07, 0.26], [0.2, 0.02, 0.18]],
      [[-0.2, 0.02, 0.33], [-0.07, 0.03, 0.385], [0.09, 0.02, 0.36], [0.22, 0.012, 0.28]],
    ], { folds: 6, amp: 0.036, top: 0.8, drift: 1.4, thick: 0.03, seed: 3, clear: false }, 0.012);
    s.piece(() => s.ell([-0.1, 0.03, 0.2], [0.17, 0.075, 0.14], { k: 0.03 }), 0.02);
    man(s, 1, {
      muscle: 0, hair: 'none', headScale: 1.05, pelvis: [0.19, 0.93, -0.02], side: -10, lean: 4, twist: 6, age: 0.3,
      head: { yaw: 4, pitch: -3, tilt: 2 }, traits: { nose: 1.12, hook: 0.15, long: 1.0, jaw: 0.94, chin: 1.0, brow: 1.02, frown: 0.2, hollow: 0.1, smile: -0.2 },
      footL: [0.235, 0.075, -0.02], kneeL: [0.3, 0, 1], footR: [-0.1, 0.19, 0.27], kneeR: [-0.05, 0.25, 1], toes: 13, level: 0.75,
      handL: [0.05, 1.16, 0.3], elbowL: [0.85, -0.45, -0.1], palmL: { palm: [-0.1, -1, 0.1], dir: [-0.94, -0.05, 0.12], curl: 0.35, spread: 0.3 },
      handR: [-0.36, 1.2, -0.13], elbowR: [-0.7, -0.4, -0.7], holdR: [0.12, 1, 0.1], gripRadius: 0.012,
    }, (c) => {
      const { j, T } = c;
      breeches(c, 0.086);
      for (const sg of SIDES) shoe(c, sg, { toe: 13, buckle: true });
      for (const sg of SIDES) sleeve(c, sg, 0.08, { amp: 0.03, folds: 8, end: sg > 0 ? 1.72 : 1.85 });
      // chest and shirt under the smock
      const G = drape(s, [
        arc(c, 0.575, 0.075, 0.066, 34, -0.012), arc(c, 0.51, 0.18, 0.11, 24), arc(c, 0.4, 0.215, 0.165, 13, 0.01), arc(c, 0.24, 0.215, 0.18, 3, 0.012), arc(c, 0.08, 0.205, 0.185, 0, 0.012),
        [[0.13, 0.8, 0.27], [0.36, 0.78, 0.17], [0.425, 0.76, -0.04], [0.33, 0.76, -0.2], [0.16, 0.77, -0.23], [0.0, 0.8, -0.14], [-0.055, 0.83, 0.05], [0.0, 0.83, 0.25], [0.13, 0.8, 0.27]],
        [[0.13, 0.585, 0.33], [0.37, 0.58, 0.21], [0.485, 0.585, -0.04], [0.37, 0.6, -0.25], [0.17, 0.62, -0.27], [0.0, 0.65, -0.15], [-0.09, 0.68, 0.07], [-0.055, 0.67, 0.37], [0.13, 0.585, 0.33]],
      ], { folds: 15, amp: 0.036, top: 0.7, thick: 0.028, seed: 6, drift: 0.5, hem: 0.014, fall: 0.6 });
      void G;
      c.p(() => {
        // open collar turned over, slit of the smock below it
        for (const q of SIDES) s.sheet([
          [T(q * 0.004, 0.62, -0.07), T(q * 0.055, 0.615, -0.045), T(q * 0.07, 0.59, 0.02), T(q * 0.05, 0.53, 0.095), T(q * 0.02, 0.44, 0.17)],
          [T(q * 0.004, 0.605, -0.1), T(q * 0.085, 0.6, -0.06), T(q * 0.11, 0.57, 0.03), T(q * 0.115, 0.52, 0.12), T(q * 0.075, 0.46, 0.18)],
          [T(q * 0.004, 0.55, -0.115), T(q * 0.11, 0.555, -0.07), T(q * 0.15, 0.545, 0.03), T(q * 0.16, 0.5, 0.115), T(q * 0.11, 0.465, 0.17)],
        ], 0.023, { k: 0.004 });
        // knee band
        for (const sg of SIDES) { const [Kn, F] = legOf(j, sg); s.tube([add(lerp(Kn, F, 0.2), [sg * -0.05, 0, 0.04]), add(lerp(Kn, F, 0.26), [sg * -0.06, -0.01, 0.045])], 0.012, { k: 0.004 }); }
      });
      // modelling tool in the right hand
      const g = j.gripR; s.tube([add(g, [-0.02, -0.07, -0.01]), add(g, [0.0, 0.06, 0.005]), add(g, [0.02, 0.15, 0.015])], [0.011, 0.013, 0.02], { k: 0.003, squash: [[0, 0, 1], 0.5] });
      // thin hair brushed back from a high brow, fuller over the ears
      c.f(() => {
        mass(c, { brow: 0.72, temple: 0.78, thick: (t, u) => 0.004 + 0.016 * Math.abs(u) ** 1.5 + 0.008 * Math.max(0, (t - 110) / 90), strands: 12, fine: 0.0022, locks: 5, deep: 0.005, sweep: 0.3, wave: 0.8, nape: -0.95, burns: -0.35 });
        for (let i = 0; i < 4; i++) tress(c, [[0.066, 0.075 - i * 0.02, 0.03 - i * 0.022], [0.086, 0.055 - i * 0.02, 0.012 - i * 0.024], [0.088, 0.02 - i * 0.018, -0.012 - i * 0.022], [0.074, -0.005 - i * 0.012, -0.03 - i * 0.02]], 0.014, 4, true, 0.55);
      });
    });
  });
}

export default works({
  id: 'donner-denkmal', name: 'Georg-Raphael-Donner-Denkmal', place: 'Schwarzenbergplatz', artist: 'Richard Kauffungen', year: '1904',
  about: 'The sculptor Georg Raphael Donner in his smock beside the modelling stand. On it is the model of the Providentia of his fountain on Neuer Markt.',
  x: 346.1, z: 676.3, facing: 158, photo: 'donner', clear: 4, build: donner,
});

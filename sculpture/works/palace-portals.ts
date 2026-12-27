import { add, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { crag } from '../lib/animals.ts';
import { drape } from '../lib/drape.ts';
import { human, putto, type HumanOpt } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { blossoms, bowCrown, cartouche, drop, figure, flip, loincloth, many, mascaron, pinion, place, roll, SIDES, TAU, turned, type Side, type V2 } from './palace-lib.ts';

/** Portal sculpture of Singerstraße 16 and Grünangergasse 4, after "Singerstraße 16 Portal", "Palais Neupauer-Breuner (2)", "Neupauerbreunerbalkon" and "Palais Fürstenberg 1" on Commons. */
const N = place([303.69, -110.91], [289.89, -122.29]);
const NM = 8.944;
const P = place([406.48, -168.6], [417.01, -183.66]);
const PM = 9;
const TONE = '#ece5d8';

/** the four half figures on the pillars, from the left */
const BEARERS: Array<{ o: HumanOpt; cloth: Side; veil: Side }> = [
  { cloth: -1, veil: 1, o: { age: 0.1, side: 5, head: { yaw: -34, pitch: 14, tilt: -8 }, handL: [-0.06, 1.88, 0.06], elbowL: [0.9, 0.7, 0.2], handR: [-0.3, 0.9, 0.06], elbowR: [-1, 0, -0.3] } },
  { cloth: -1, veil: 1, o: { beard: 'curly', age: 0.6, lean: 14, side: -3, head: { yaw: -14, pitch: 30 }, handR: [0.02, 1.0, 0.3], elbowR: [-1, -0.2, 0.2], handL: [0.36, 0.92, 0.02], elbowL: [1, 0, -0.4] } },
  { cloth: -1, veil: 1, o: { beard: 'short', age: 0.4, lean: 8, side: -6, head: { yaw: 14, pitch: 26, tilt: 8 }, handR: [-0.04, 1.86, 0.08], elbowR: [-1, 0.6, 0.1], handL: [0.24, 0.98, 0.16], elbowL: [1, 0, -0.3] } },
  { cloth: 1, veil: 1, o: { beard: 'curly', age: 0.7, lean: 2, side: -6, head: { yaw: -40, pitch: -4 }, handL: [0.22, 1.82, 0.16], elbowL: [1, -0.5, 0.3], handR: [0.2, 1.4, 0.24], elbowR: [-0.5, -0.8, 0.6] } },
];
function bearer(s: Sculpt, k: number) {
  const { o, cloth, veil } = BEARERS[k];
  s.tone = TONE;
  s.nearTris = 45000;
  s.farTris = 2200;
  s.at({ pos: [0, -1.13, 0], scale: 1.46 }, () => figure(s, 0.038, { dress: 'nude', muscle: 1.6, girth: 1.14, headScale: 1.1, hair: 'curly', traits: { brow: 0.7 }, ...o }, (c) => {
    s.slab([0, 0.36, 0], [1.4, 0.8, 1.2], 0, { cut: true });
    loincloth(c, cloth, 0.038, 4 + k);
    // cloth swung round the hips and a mantle behind the shoulder
    s.detail(() => {
      drape(s, flip(cloth, [
        [[-0.26, 0.98, 0.08], [-0.08, 0.92, 0.22], [0.12, 0.96, 0.21], [0.27, 1.04, 0.04]],
        [[-0.28, 0.82, 0.1], [-0.08, 0.72, 0.27], [0.13, 0.78, 0.25], [0.29, 0.92, 0.04]],
        [[-0.24, 0.64, 0.08], [-0.06, 0.5, 0.24], [0.14, 0.6, 0.22], [0.27, 0.78, 0.02]],
      ]), { folds: 6, amp: 0.055, top: 0.7, seed: 6 + k, hem: 0.05, thick: 0.03 });
      drape(s, flip(veil, [
        [[0.02, 1.78, -0.16], [0.18, 1.72, -0.14], [0.3, 1.6, -0.12]],
        [[0.12, 1.4, -0.18], [0.32, 1.36, -0.12], [0.42, 1.3, -0.1]],
        [[0.16, 1.05, -0.18], [0.34, 1.0, -0.1], [0.4, 0.98, -0.12]],
      ]), { folds: 5, amp: 0.05, top: 0.7, seed: 2 + k, thick: 0.03 });
    }, 0.03, 0.8);
  }));
}

const rock = (s: Sculpt) => s.piece(() => { crag(s, [0, 0.05, 0], [0.42, 0.13, 0.32], { seed: 2 }); crag(s, [-0.16, 0.1, 0.1], [0.2, 0.11, 0.18], { seed: 5 }); crag(s, [0.22, 0.09, -0.02], [0.2, 0.11, 0.2], { seed: 7 }); }, 0.045);

/** Hercules lifts Antaeus off the ground */
function hercules(s: Sculpt) {
  s.tone = TONE;
  s.nearTris = 65000;
  s.farTris = 3200;
  s.at({ scale: 1.24 }, () => {
    rock(s);
    figure(s, 0.036, {
      dress: 'nude', muscle: 1.7, girth: 1.16, hair: 'curly', beard: 'curly', age: 0.4, pelvis: [-0.1, 0.94, -0.06], lean: -8, side: -12, head: { yaw: 24, pitch: 12, tilt: -14 },
      footR: [-0.3, 0.2, -0.06], footL: [0.12, 0.18, 0.12], kneeR: [-0.4, 0, 1], kneeL: [0.3, 0, 1], handL: [-0.02, 1.2, 0.42], elbowL: [1, -0.3, 0.3], handR: [0.06, 1.24, 0.44], elbowR: [-1, -0.3, 0.4],
    }, () => {});
    figure(s, 0.036, {
      dress: 'nude', muscle: 1.5, girth: 1.05, hair: 'curly', pelvis: [0.12, 1.2, 0.2], lean: -10, side: 6, twist: 14, head: { yaw: 46, pitch: -8 },
      footL: [0.4, 0.5, 0.26], footR: [0.24, 0.42, 0.4], kneeL: [0.6, 0.6, 1], kneeR: [0.4, 0.5, 1], handR: [-0.34, 1.72, 0.12], elbowR: [-1, 0.2, 0.3], handL: [0.34, 1.32, 0.36], elbowL: [1, -0.3, -0.2],
    }, (c) => {
      s.detail(() => drape(s, [[[-0.08, 1.3, 0.3], [0.1, 1.24, 0.38], [0.3, 1.2, 0.3]], [[-0.06, 1.1, 0.34], [0.12, 1.04, 0.44], [0.32, 1.02, 0.36]], [[-0.02, 0.92, 0.32], [0.1, 0.84, 0.42], [0.24, 0.88, 0.36]]], { folds: 5, amp: 0.04, top: 0.6, seed: 4, thick: 0.03 }), 0.03, 0.8);
    });
  });
}

/** Aeneas carries his father out of Troy, the boy beside him */
function aeneas(s: Sculpt) {
  s.tone = TONE;
  s.nearTris = 75000;
  s.farTris = 3600;
  s.at({ scale: 1.2 }, () => {
    rock(s);
    figure(s, 0.036, {
      dress: 'cuirass', hat: 'helmet', beard: 'short', girth: 1.1, pelvis: [0.06, 0.95, 0], lean: 20, side: 5, head: { yaw: -20, pitch: 10 },
      footR: [-0.26, 0.17, 0.16], footL: [0.26, 0.18, -0.12], kneeR: [-0.3, 0, 1], kneeL: [0.3, 0, 1], handR: [-0.2, 1.24, 0.36], elbowR: [-1, -0.6, 0], handL: [0.12, 1.26, 0.42], elbowL: [1, -0.6, 0.2],
    }, () => {});
    figure(s, 0.036, {
      dress: 'nude', muscle: 0.9, girth: 0.92, age: 1, hair: 'balding', beard: 'long', pelvis: [-0.12, 1.62, 0.0], lean: 16, side: 6, head: { yaw: -12, pitch: 8 },
      footL: [0.14, 1.1, 0.42], footR: [-0.32, 1.02, 0.28], kneeL: [0.2, 0.7, 1], kneeR: [-0.5, 0.6, 1], handR: [-0.46, 1.44, 0.18], elbowR: [-1, 0.2, 0], handL: [0.24, 1.74, 0.26], elbowL: [1, 0, 0.2],
    }, (c) => loincloth(c, -1, 0.036, 5));
    s.at({ pos: [0.3, 0.12, 0.12], ry: -20, scale: 0.55 }, () => human(s, { child: true, dress: 'tunic', hair: 'curly', footL: [0.1, 0.07, 0.05], footR: [-0.1, 0.07, -0.05], handR: [-0.3, 1.0, 0.12], head: { yaw: -30, pitch: -20 } }));
  });
}

/** great vase on the shoulders of three boys, one more on its lid */
function vase(s: Sculpt) {
  s.tone = TONE;
  s.nearTris = 70000;
  s.farTris = 3600;
  s.piece(() => {
    turned(s, [[0.36, 0], [0.36, 0.06], [0.16, 0.1], [0.12, 0.3], ...spline([[0.2, 0.44, 0], [0.42, 0.52, 0], [0.57, 0.7, 0], [0.62, 0.86, 0], [0.58, 1.04, 0], [0.42, 1.22, 0], [0.2, 1.32, 0]], 4).map(([r, y]): V2 => [r, y]), [0.14, 1.36]]);
    s.ring([0, 0.76, 0], 0.61, 0.028, [0, 1, 0], { k: 0.006 });
    for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; s.tube([[Math.sin(a) * 0.32, 0.48, Math.cos(a) * 0.32], [Math.sin(a) * 0.5, 0.58, Math.cos(a) * 0.5], [Math.sin(a) * 0.59, 0.72, Math.cos(a) * 0.59]], [0.035, 0.05, 0.03], { k: 0.006 }); }
  }, 0.026);
  // children in relief round the belly, too weathered in the photos to name
  for (let i = 0; i < 8; i++) s.at({ ry: i * 45 + 20 }, () => s.at({ pos: [0, 0.79, 0.625], rx: -16, ry: i % 2 ? 24 : -24, scale: 0.32 }, () => s.piece(() => human(s, {
    child: true, dress: 'nude', hair: 'curly', face: false, side: i % 2 ? 6 : -6, head: { yaw: i % 2 ? 30 : -30, pitch: i % 3 ? 8 : -10 }, footL: [0.12, 0.05, i % 2 ? 0.1 : -0.04], footR: [-0.14, 0.05, i % 2 ? -0.04 : 0.1],
    handL: [0.44, 0.62 + (i % 3) * 0.14, 0.08], handR: [-0.42, 0.9 - (i % 3) * 0.16, 0.08], elbowL: [0.4, -1, 0], elbowR: [-0.4, -1, 0],
  }), 0.013)));
  for (let i = 0; i < 3; i++) s.at({ ry: i * 120 + 12 }, () => s.at({ pos: [0, 0.04, 0.26], scale: 0.42 }, () => putto(s, { wings: false, pelvis: [0, 0.34, 0], lean: 10, head: { pitch: 14, yaw: i * 16 - 16 }, footL: [0.26, 0.06, 0.3], footR: [-0.2, 0.06, 0.34], kneeL: [0.6, 0.8, 1], kneeR: [-0.6, 0.8, 1], handL: [0.24, 0.96, 0.02], handR: [-0.24, 0.96, 0.02], elbowL: [1, 0, 0.2], elbowR: [-1, 0, 0.2] })));
  s.at({ pos: [0, 1.32, 0.02], ry: -20, scale: 0.6 }, () => {
    putto(s, { wings: false, pelvis: [0, 0.24, 0], lean: 26, side: 6, head: { yaw: -30, pitch: 6 }, footL: [0.42, 0.02, 0.16], footR: [-0.1, 0, 0.34], kneeL: [0.6, 0.8, 0.8], kneeR: [-0.3, 0.9, 1], handR: [-0.38, 0.34, 0.36], elbowR: [-1, 0.2, 0], handL: [0.3, 0.42, 0.36], elbowL: [1, 0.2, 0] });
    s.piece(() => s.ell([0, 0.04, 0], [0.4, 0.13, 0.32], { k: 0.03 }), 0.045);
  });
}

/** arms of the Neupauer: chequered pale of black and gold, two boys leaning on the scrolls */
function neupauerArms(s: Sculpt) {
  s.tone = TONE;
  s.nearTris = 70000;
  s.farTris = 4200;
  s.at({ pos: [0, 0.22, 0], scale: 1.62 }, () => {
    cartouche(s, 0.034);
    s.piece(() => { for (let i = 0; i < 7; i++) for (const k of [0, 1]) { const y = 0.24 + i * 0.09, x = k * 0.1 - 0.05; s.slab([x, y, 0.135 - (y - 0.5) ** 2 * 0.28], [0.098, 0.088, 0.06], 0.004, { m: (i + k) % 2 ? '#262320' : 'gold', k: 0 }); } }, 0.012);
    s.piece(() => {
      for (let i = -2; i <= 2; i++) s.tube([[i * 0.03, 0.92, 0.08], [i * 0.09, 1.04 - Math.abs(i) * 0.02, 0.11], [i * 0.12, 1.15 - i * i * 0.022, 0.05]], [0.03, 0.05, 0.018], { k: 0.008 });
      for (const e of SIDES) roll(s, [e * 0.62, 0.72, 0.1], 0.17, e > 0 ? 0.6 : 0.9, -e * 1.3, 0.05);
      mascaron(s, [0, -0.04, 0.1], 0.1);
    }, 0.03);
  });
  for (const e of SIDES) s.at({ pos: [e * 1.38, 0.52, 0.2], ry: -e * 22, scale: 0.78 }, () => {
    const inn: V3 = [-e * 0.46, 0.66, 0.2], back: V3 = [e * 0.34, 0.34, -0.05];
    putto(s, { wings: false, pelvis: [0, 0.26, 0], lean: 6, side: -e * 8, head: { yaw: e * 10, pitch: 6 }, footL: e > 0 ? [0.46, -0.04, 0.24] : [0.1, 0, 0.4], footR: e > 0 ? [-0.1, 0, 0.4] : [-0.46, -0.04, 0.24], kneeL: [0.5, 0.8, 1], kneeR: [-0.5, 0.8, 1],
      handL: e > 0 ? back : inn, handR: e > 0 ? inn : back, elbowL: [1, 0, -0.2], elbowR: [-1, 0, -0.2] });
    s.piece(() => drape(s, flip(e, [[[-0.22, 0.3, 0.12], [0.02, 0.34, 0.2], [0.24, 0.3, 0.1]], [[-0.24, 0.16, 0.2], [0.04, 0.14, 0.3], [0.34, 0.14, 0.18]], [[-0.18, 0, 0.14], [0.08, -0.06, 0.26], [0.44, -0.06, 0.16]]]), { folds: 6, amp: 0.05, top: 0.5, seed: 3 + e, clear: false, thick: 0.035 }), 0.03);
  });
}

/** barred helmet in a torn mantle under an eagle with spread wings, on the crown of the gate's arch */
function helm(s: Sculpt) {
  s.tone = TONE;
  s.nearTris = 26000;
  s.farTris = 700;
  s.piece(() => {
    s.ell([0, 0.02, 0.02], [0.145, 0.185, 0.17], { k: 0.01 });
    s.ell([0, -0.17, 0.01], [0.12, 0.1, 0.13], { k: 0.03 });
    s.slab([0, -0.035, 0.2], [0.19, 0.15, 0.2], 0.03, { cut: true, k: 0.006 });
    s.ell([0, -0.03, 0.05], [0.1, 0.1, 0.09], { m: '#5a544b', k: 0 });
    for (let i = -2; i <= 2; i++) s.tube([[i * 0.043, 0.05, 0.178 - i * i * 0.007], [i * 0.044, -0.03, 0.192 - i * i * 0.008], [i * 0.04, -0.115, 0.165 - i * i * 0.007]], 0.0125, { k: 0.002 });
    for (const e of SIDES) {
      s.tube([[0, 0.115, 0.185], [e * 0.07, 0.072, 0.165], [e * 0.14, 0.03, 0.085]], [0.03, 0.028, 0.022], { k: 0.008 });
      s.tube([[0, -0.13, 0.17], [e * 0.07, -0.12, 0.15], [e * 0.135, -0.07, 0.08]], 0.022, { k: 0.008 });
      s.tube([[0, 0.21, 0.02], [0, 0.17, 0.12], [0, 0.11, 0.19]], 0.014, { k: 0.008 });
    }
  }, 0.0115);
  s.piece(() => {
    drape(s, [[[-0.17, 0.12, 0.02], [-0.19, 0, 0.05], [-0.13, -0.13, 0.1]], [[-0.24, 0.08, 0.02], [-0.25, -0.08, 0.06], [-0.13, -0.24, 0.11]], [[-0.3, 0, 0], [-0.26, -0.2, 0.05], [-0.06, -0.38, 0.09]]], { folds: 4, amp: 0.03, top: 0.6, seed: 4, hem: 0.03, clear: false, thick: 0.022 });
    drape(s, [[[0.13, -0.13, 0.1], [0.19, 0, 0.05], [0.17, 0.12, 0.02]], [[0.12, -0.24, 0.11], [0.24, -0.08, 0.06], [0.24, 0.08, 0.02]], [[0.1, -0.36, 0.09], [0.24, -0.18, 0.05], [0.3, 0.02, 0]]], { folds: 4, amp: 0.03, top: 0.6, seed: 7, hem: 0.03, clear: false, thick: 0.022 });
    drape(s, [[[-0.11, -0.2, 0.12], [0, -0.22, 0.15], [0.11, -0.2, 0.12]], [[-0.1, -0.29, 0.13], [0.02, -0.3, 0.16], [0.12, -0.28, 0.12]], [[-0.03, -0.39, 0.09], [0.04, -0.4, 0.11], [0.1, -0.37, 0.09]]], { folds: 5, amp: 0.018, top: 0.6, seed: 2, clear: false, thick: 0.02 });
    // eagle looking down over the helmet
    s.ell([0, 0.33, 0.06], [0.13, 0.13, 0.1], { k: 0.03, bump: { size: 0.04, amp: 0.008, long: 1.6 } });
    s.ell([0.01, 0.31, 0.16], [0.065, 0.065, 0.065], { k: 0.03 });
    s.tube([[0.01, 0.29, 0.21], [0.015, 0.25, 0.235], [0.015, 0.21, 0.22]], [0.035, 0.024, 0.006], { k: 0.008 });
    for (const e of SIDES) s.ball([0.01 + e * 0.04, 0.325, 0.205], 0.012, { k: 0.002 });
    for (const e of SIDES) pinion(s, [e * 0.08, 0.38, 0.05], [e, 0.12, 0], [e * 0.12, -1, 0.05], 0.68, 0.011);
  }, 0.016);
}

/** greyhound on the gable at side sg, forepaws on the arch, head raised toward the middle; the origin is the ledge under its hind paws */
function greyhound(s: Sculpt, sg: Side) {
  s.tone = '#918a7b';
  s.nearTris = 36000;
  s.farTris = 1900;
  // drawn for the right-hand side: the head at -x
  s.at({ scale: 1 }, () => s.piece(() => {
    const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
    const m = '#7d7667';
    const T = (pts: V3[], r: number[], k = 0.03, o = {}) => s.tube(spline(pts, 3), r.flatMap((v, i) => (i + 1 < r.length ? [0, 1, 2].map((j) => v + ((r[i + 1] - v) * j) / 3) : [v])), { k, ...o });
    // back, deep chest, tucked belly
    T([O(-0.1, 0.4, 0), O(-0.42, 0.55, 0), O(-0.7, 0.6, 0), O(-0.92, 0.66, 0)], [0.115, 0.105, 0.135, 0.13]);
    s.ell(O(-0.84, 0.56, 0), [0.15, 0.19, 0.125], { k: 0.05 });
    s.detail(() => { for (let i = 0; i < 7; i++) s.tube([O(-0.56 - i * 0.045, 0.66, 0.09), O(-0.55 - i * 0.045, 0.55, 0.125), O(-0.58 - i * 0.045, 0.46, 0.1)], 0.011, { k: 0.016 }); }, 0.02);
    // neck, collar, long head turned a little outward
    T([O(-0.92, 0.68, 0), O(-0.98, 0.84, 0.01), O(-0.99, 0.98, 0.03)], [0.11, 0.075, 0.062]);
    s.ring(O(-0.975, 0.84, 0.01), 0.078, 0.02, [0, 1, 0], { m, k: 0.005 });
    const head = O(-1.0, 1.02, 0.05), muzzle = O(-1.17, 0.98, 0.14);
    s.ell(head, [0.075, 0.07, 0.07], { k: 0.02 });
    s.tube([head, lerp(head, muzzle, 0.5), muzzle], [0.062, 0.046, 0.032], { k: 0.012 });
    s.ball(muzzle, 0.028, { m, k: 0.006 });
    const d = norm(sub(muzzle, head)), x: V3 = [-d[2], 0, d[0]];
    for (const e of SIDES) {
      s.ball(add(lerp(head, muzzle, 0.22), add(mul(x, e * 0.05), [0, 0.026, 0])), 0.013, { m, k: 0.002 });
      s.tube([add(head, add(mul(x, e * 0.045), [0, 0.055, 0])), add(head, add(mul(x, e * 0.075), add(mul(d, -0.06), [0, 0.085, 0]))), add(head, add(mul(x, e * 0.1), add(mul(d, -0.11), [0, 0.045, 0])))], [0.03, 0.026, 0.008], { k: 0.006 });
    }
    // forelegs up on the arch, hind legs stretched back
    for (const z of [-0.09, 0.09]) {
      T([O(-0.88, 0.56, z), O(-0.92 - z, 0.42, z * 1.15), O(-1.0 - z * 0.8, 0.36, z * 1.3), O(-1.1 - z * 0.8, 0.34, z * 1.4)], [0.075, 0.05, 0.034, 0.034], 0.02);
      T([O(-0.12, 0.42, z), O(-0.24 + z, 0.27, z * 1.35), O(-0.06 + z, 0.13, z * 1.4), O(-0.13 + z, 0.03, z * 1.45), O(-0.24 + z, 0.02, z * 1.45)], [0.125, 0.09, 0.045, 0.034, 0.034], 0.02);
    }
    T([O(-0.03, 0.42, 0), O(0.08, 0.3, 0.02), O(0.1, 0.14, 0.05), O(0.2, 0.06, 0.08)], [0.035, 0.026, 0.02, 0.012], 0.01);
  }, 0.026));
}

/** arms on the keystone: crowned shield in scrolls */
function fuerstenbergArms(s: Sculpt) {
  s.tone = '#8f897a';
  s.nearTris = 26000;
  s.farTris = 1400;
  s.at({ scale: 0.82 }, () => cartouche(s, 0.024, () => {
    // displayed eagle, worn
    s.tube([[0, 0.34, 0.15], [0, 0.52, 0.17], [0, 0.68, 0.15]], [0.05, 0.07, 0.035], { k: 0.01 });
    for (const e of SIDES) for (let i = 0; i < 4; i++) s.tube([[e * 0.04, 0.6, 0.15], [e * (0.14 + i * 0.015), 0.66 - i * 0.07, 0.155], [e * 0.19, 0.6 - i * 0.09, 0.135]], [0.02, 0.022, 0.008], { k: 0.005 });
  }));
  s.at({ pos: [0, 0.83, 0.06] }, () => s.piece(() => bowCrown(s, 0.14, undefined, '#8f897a'), 0.018));
}

/** roses over the arch, from the paws of the dogs to a heap in the middle; origin at the centre of the arch */
function roses(s: Sculpt) {
  s.tone = '#a19a89';
  s.nearTris = 45000;
  s.farTris = 2600;
  s.piece(() => {
    for (const e of SIDES) for (let i = 0; i < 15; i++) {
      const a = 0.78 + i * 0.052, r = 2.26 + 0.05 * Math.sin(i * 2.3);
      blossoms(s, [e * Math.cos(a) * r, Math.sin(a) * r, 0.04 * Math.sin(i * 1.7)], 0.105, 5, 0.05, i % 3 ? undefined : '#8a8373');
      s.ell([e * Math.cos(a) * (r + 0.09), Math.sin(a) * (r + 0.09), 0.03], [0.1, 0.03, 0.06], { k: 0.004, rz: e * (40 + i * 9) });
    }
    for (let i = -2; i <= 2; i++) blossoms(s, [i * 0.17, 2.46 - i * i * 0.025, 0.04], 0.15, 9, 0.06);
  }, 0.026);
}
/** bunch of fruit and leaves beside a capital */
function fruit(s: Sculpt) {
  s.tone = '#8f897a';
  s.nearTris = 14000;
  s.farTris = 700;
  s.piece(() => {
    drop(s, [0, 0, 0], 0.72, 0.17);
    for (let i = 0; i < 12; i++) { const a = i * 2.4, y = -i * 0.055; s.ell([Math.sin(a) * 0.15, y, Math.cos(a) * 0.15], [0.075, 0.025, 0.055], { k: 0.004, rz: a * 40, ry: a * 57 }); }
  }, 0.026);
}

const neu = (w: Omit<Work, 'place' | 'artist' | 'year' | 'photo' | 'fixed' | 'about'>): Work => ({ place: 'Singerstraße 16', artist: 'Unknown', year: '1715–1716', photo: 'neupauer', fixed: true, about: 'Part of the portal of the palace built for Johann Christian Neupauer.', ...w });
const fue = (w: Omit<Work, 'place' | 'artist' | 'year' | 'photo' | 'fixed' | 'about'>): Work => ({ place: 'Grünangergasse 4', artist: 'Unknown', year: 'about 1720', photo: 'palais-fuerstenberg', fixed: true, about: 'Part of the portal of the Palais Fürstenberg.', ...w });
export default works(
  ...[-4.7, -2.02, 2.02, 4.7].map((x, k) => neu({ id: `neupauer-bearer-${k + 1}`, name: `Bearer at the gate ${k + 1}`, ...N(NM + x, 3.32, 0.86), build: (s: Sculpt) => bearer(s, k) })),
  neu({ id: 'neupauer-hercules', name: 'Hercules and Antaeus', ...N(NM - 2.2, 7.12, 0.9), build: hercules }),
  neu({ id: 'neupauer-aeneas', name: 'Aeneas and Anchises', ...N(NM + 2.2, 7.12, 0.9), build: aeneas }),
  neu({ id: 'neupauer-vase', name: 'Vase with boys', ...many([-4.7, 4.7].map((x) => N(NM + x, 7.12, 0.82))), build: vase }),
  neu({ id: 'neupauer-arms', name: 'Arms of the Neupauer', ...N(NM, 9.9, 0.32), build: neupauerArms }),
  neu({ id: 'neupauer-helmet', name: 'Winged helmet', ...N(NM, 5.42, 0.86), build: helm }),
  neu({ id: 'neupauer-mask', name: 'Mask over an oval window', ...many([-3.3, 3.3].map((x) => N(NM + x, 5.5, 0.72))), build: (s: Sculpt) => { s.tone = TONE; s.nearTris = 8000; s.farTris = 300; s.piece(() => mascaron(s, [0, 0, 0], 0.17), 0.016); } }),
  fue({ id: 'fuerstenberg-dog-left', name: 'Greyhound, left', ...P(PM - 2.12, 5.2, 0.62), build: (s: Sculpt) => greyhound(s, -1) }),
  fue({ id: 'fuerstenberg-dog-right', name: 'Greyhound, right', ...P(PM + 2.12, 5.2, 0.62), build: (s: Sculpt) => greyhound(s, 1) }),
  fue({ id: 'fuerstenberg-arms', name: 'Arms on the keystone', ...P(PM, 4.42, 0.54), build: fuerstenbergArms }),
  fue({ id: 'fuerstenberg-roses', name: 'Garland of roses', ...P(PM, 3.25, 0.66), build: roses }),
  fue({ id: 'fuerstenberg-fruit', name: 'Hanging fruit', ...many([-2.62, 2.62].map((x) => P(PM + x, 5.0, 0.76))), build: fruit }),
);

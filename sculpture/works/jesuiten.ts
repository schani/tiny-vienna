import { add, type V3 } from '../lib/math.ts';
import { human, putto } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { onWall } from '../churchPlaces.ts';
import { letter } from '../letters.ts';
import { apostle, mantle, plank } from './peter-saints.ts';
import { angel } from './peter.ts';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const STONE = '#c9c4b9';
const GOLD = { m: 'gold', k: 0.004 };
const base = (s: Sculpt, k: number, fn: () => void) => s.at({ scale: k }, () => { s.tone = STONE; s.nearTris = 17000; s.farTris = 600; s.stack([{ w: 0.68, d: 0.42, h: 0.08, m: STONE }], 0); s.at({ pos: [0, 0.08, 0] }, () => s.piece(fn, 0.044)); });
const sides = (s: Sculpt, w = 0.4, hem = 0.1) => { for (const f of [-1, 1]) mantle(s, [[[f * 0.22, 1.46, -0.08], [f * 0.3, 1.38, 0], [f * 0.33, 1.26, 0.06]], [[f * 0.27, 0.8, -0.13], [f * w, 0.76, -0.02], [f * (w - 0.02), 0.8, 0.09]], [[f * 0.25, hem, -0.13], [f * w, hem - 0.02, -0.02], [f * (w - 0.04), hem + 0.04, 0.09]]], { folds: 5, amp: 0.05 }); };

/** gilt sword at the side, broken wheel at the foot */
const wheel = (s: Sculpt) => base(s, 1.2, () => {
  const j = human(s, { dress: 'robe', female: true, hair: 'wavy', tone: STONE, headScale: 1.06, side: 6, twist: 10, head: { yaw: 34, pitch: -2, tilt: 4 }, footL: [0.13, 0.07, 0.12], footR: [-0.13, 0.07, 0], kneeL: [0.1, 0, 1], handR: [-0.2, 1.32, 0.22], elbowR: [-1, -0.7, 0], palmR: { palm: [0.4, 0.2, -0.8], dir: [0.3, 1, 0], curl: 0.4 }, handL: [-0.02, 1.2, 0.27], elbowL: [1, -0.4, 0], palmL: { palm: [0, 0, -1], dir: [-0.9, 0.3, 0], curl: 0.3 } });
  s.focus(j.head, 0.18);
  s.tone = STONE;
  mantle(s, [[[-0.24, 1.1, 0.1], [0, 1.04, 0.2], [0.24, 1.14, 0.08]], [[-0.32, 0.82, 0.14], [0, 0.7, 0.28], [0.3, 0.92, 0.12]], [[-0.34, 0.52, 0.12], [0, 0.42, 0.28], [0.32, 0.66, 0.12]]], { folds: 8, amp: 0.055, drift: 0.4 });
  sides(s, 0.38);
  plank(s, [-0.33, 1.0, 0.24], [-0.4, 0.02, 0.28], 0.05, 0.035, 0.014, 'gold');
  s.piece(() => {
    s.limb([-0.43, 0.99, 0.24], [-0.23, 1.01, 0.23], 0.013, 0.013, GOLD); s.limb([-0.33, 1.0, 0.24], [-0.32, 1.14, 0.23], 0.013, 0.015, GOLD);
    s.at({ pos: [0.33, 0.14, 0.2], ry: 30, rz: 14 }, () => { s.tube(range(15).map((i): V3 => { const a = 0.4 + i * 0.31; return [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0]; }), 0.022, { m: '#8d6f3a', k: 0.004 }); for (const i of range(5)) { const a = 0.6 + i * 0.95; s.limb([0, 0, 0], [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0], 0.015, 0.013, { m: '#8d6f3a', k: 0.004 }); s.limb([Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0], [Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0], 0.014, 0.003, { m: '#8d6f3a', k: 0.004 }); } });
  }, 0.017);
});
/** bearded saint, the child on the left arm */
const father = (s: Sculpt) => base(s, 1.2, () => {
  const j = apostle(s, { tone: STONE, hair: 'short', beard: 'full', headScale: 1.06, side: -5, twist: 6, head: { yaw: 14, pitch: 12, tilt: 8 }, footR: [-0.13, 0.07, 0.14], handL: [0.2, 1.14, 0.26], elbowL: [1, -0.5, 0], palmL: { palm: [-0.3, 0.9, 0.2], dir: [-0.6, 0.1, 0.8], curl: 0.4 }, handR: [0.0, 1.08, 0.3], elbowR: [-1, -0.4, 0], palmR: { palm: [0.3, 0.6, -0.6], dir: [0.9, 0.2, 0.2], curl: 0.4 } });
  s.focus(j.head, 0.18);
  s.tone = STONE;
  mantle(s, [[[-0.24, 1.4, 0.06], [0, 1.32, 0.17], [0.2, 1.4, 0.08]], [[-0.34, 1.12, 0.1], [-0.04, 1.02, 0.22], [0.22, 1.08, 0.14]], [[-0.36, 0.94, 0.12], [-0.04, 0.84, 0.25], [0.26, 0.96, 0.14]]], { folds: 7, amp: 0.045 });
  mantle(s, [[[-0.26, 0.94, 0.12], [0, 0.86, 0.22], [0.26, 0.94, 0.12]], [[-0.3, 0.64, 0.14], [-0.06, 0.54, 0.28], [0.28, 0.7, 0.14]], [[-0.3, 0.36, 0.12], [-0.08, 0.28, 0.27], [0.3, 0.5, 0.12]]], { folds: 6, amp: 0.055, drift: 0.5 });
  sides(s, 0.42);
  s.at({ pos: [0.2, 1.06, 0.24], ry: 10, scale: 0.5 }, () => putto(s, { wings: false, tone: STONE, hair: 'curly', pelvis: [0, 0.36, 0], head: { yaw: -16, pitch: 4 }, footL: [0.12, 0.02, 0.26], footR: [-0.14, 0.0, 0.24], kneeL: [0.3, 0.6, 1], kneeR: [-0.3, 0.6, 1], handR: [-0.3, 0.74, 0.12], handL: [0.36, 0.78, 0.14] }));
});
/** crowned youth in Roman armour, gilt book in the right hand, the left raised */
const armoured = (s: Sculpt) => base(s, 1.17, () => {
  const j = human(s, { dress: 'cuirass', tone: STONE, hair: 'curly', headScale: 1.06, side: 5, twist: -8, head: { yaw: -16, pitch: 0, tilt: -8 }, footL: [0.14, 0.07, 0], footR: [-0.13, 0.07, 0.12], kneeR: [-0.2, 0, 1], handR: [-0.3, 1.2, 0.26], elbowR: [-1, -0.6, 0], palmR: { palm: [0.6, 0, 0.6], dir: [0, 1, 0.2], curl: 0.5 }, handL: [0.34, 1.74, 0.12], elbowL: [1, 0, 0.1], palmL: { palm: [-0.3, 0, 1], dir: [0, 1, 0], curl: 0.4 } });
  s.focus(j.head, 0.18);
  s.tone = STONE;
  s.piece(() => { const c = add(j.head, [0, 0.12, -0.01]); s.tube(range(25).map((i): V3 => [c[0] + Math.sin(i * 0.262) * 0.105, c[1], c[2] + Math.cos(i * 0.262) * 0.112]), 0.018, GOLD); for (const i of range(8)) { const a = i * 0.785; s.ell([c[0] + Math.sin(a) * 0.11, c[1] + 0.045, c[2] + Math.cos(a) * 0.117], [0.024, 0.045, 0.014], GOLD); } }, 0.012);
  s.slab([-0.33, 1.32, 0.31], [0.2, 0.23, 0.055], 0.008, { m: 'gold', rz: 8, ry: -10 });
  mantle(s, [[[-0.24, 1.42, 0.02], [0, 1.34, 0.17], [0.25, 1.46, 0.02]], [[-0.28, 1.28, 0.08], [0, 1.2, 0.2], [0.29, 1.34, 0.06]]], { folds: 5, amp: 0.03 });
  mantle(s, [[[-0.22, 0.98, 0.1], [0, 0.94, 0.19], [0.22, 1.02, 0.1]], [[-0.3, 0.8, 0.14], [0, 0.72, 0.26], [0.29, 0.86, 0.12]], [[-0.3, 0.64, 0.12], [0, 0.56, 0.23], [0.32, 0.68, 0.1]]], { folds: 9, amp: 0.05 });
  sides(s, 0.4, 0.16);
  s.limb([0.36, 1.78, 0.14], [0.36, 1.96, 0.13], 0.012, 0.008, { k: 0.004 });
});
/** saint leaning to an angel who holds a gilt vessel */
const comforted = (s: Sculpt) => base(s, 1.17, () => {
  const j = human(s, { dress: 'robe', female: true, hair: 'long', tone: STONE, headScale: 1.06, lean: 4, side: -14, twist: 16, head: { yaw: 20, pitch: 14, tilt: -10 }, pelvis: [-0.06, 0.92, 0], footL: [0.12, 0.07, 0.16], footR: [-0.14, 0.07, 0], kneeL: [0.2, 0.1, 1], handR: [-0.02, 1.14, 0.28], elbowR: [-1, -0.6, 0], palmR: { palm: [0.2, 0, -1], dir: [0.8, 0.5, 0], curl: 0.3 }, handL: [0.24, 0.96, 0.24], elbowL: [1, -0.4, 0], palmL: { palm: [0, 0.6, 0.4], dir: [0.6, -0.2, 0.7], curl: 0.3 } });
  s.focus(j.head, 0.18);
  s.tone = STONE;
  s.piece(() => { const c = add(j.head, [0, 0.12, -0.01]); s.tube(range(25).map((i): V3 => [c[0] + Math.sin(i * 0.262) * 0.105, c[1], c[2] + Math.cos(i * 0.262) * 0.112]), 0.014, GOLD); }, 0.012);
  mantle(s, [[[-0.32, 1.36, 0.08], [-0.1, 1.26, 0.2], [0.12, 1.36, 0.12]], [[-0.4, 1.04, 0.12], [-0.08, 0.94, 0.27], [0.18, 1.06, 0.14]], [[-0.38, 0.82, 0.12], [-0.06, 0.7, 0.28], [0.22, 0.88, 0.14]]], { folds: 7, amp: 0.055 });
  mantle(s, [[[-0.26, 0.8, 0.12], [0, 0.7, 0.24], [0.2, 0.8, 0.14]], [[-0.3, 0.44, 0.14], [0, 0.36, 0.3], [0.26, 0.5, 0.16]], [[-0.3, 0.14, 0.12], [-0.02, 0.1, 0.27], [0.26, 0.2, 0.16]]], { folds: 7, amp: 0.055, drift: 0.5 });
  s.at({ pos: [0.36, 0.42, 0.1], ry: -20, scale: 0.72 }, () => { angel(s, { tone: STONE, hair: 'curly', dress: 'robe', pelvis: [0, 0.6, 0], head: { yaw: -24, pitch: -10 }, footL: [0.1, 0.02, 0], footR: [-0.1, 0.0, 0.1], handR: [-0.16, 0.92, 0.24], handL: [0.1, 1.26, 0.2] }, [[[-0.3, 0.2, -0.12], [-0.42, 0.5, -0.12], [-0.3, -0.2, -0.1]], [[0.3, 0.2, -0.12], [0.42, 0.5, -0.12], [0.3, -0.2, -0.1]]]); });
  s.lathe([[0, 1.46], [0.04, 1.47], [0.02, 1.5], [0.05, 1.54], [0.075, 1.6], [0.07, 1.65], [0, 1.65]], 'gold', 20, 0.4, 0.27);
});
/** Jesuit with both arms spread, open book in the left hand */
const preacher = (s: Sculpt) => base(s, 1.17, () => {
  const j = apostle(s, { tone: STONE, hair: 'balding', beard: 'short', headScale: 1.06, side: 4, head: { yaw: -8, pitch: -8 }, footR: [-0.13, 0.07, 0.14], footL: [0.13, 0.07, 0], kneeR: [-0.1, 0.1, 1], handR: [-0.52, 1.52, 0.16], elbowR: [-0.8, -0.8, 0], palmR: { palm: [0.3, 0.4, 0.8], dir: [-0.4, 0.9, 0.1], curl: 0.2, spread: 0.4 }, handL: [0.42, 1.24, 0.26], elbowL: [0.8, -0.8, 0], palmL: { palm: [-0.2, 0.7, 0.5], dir: [0.3, 0.6, 0.5], curl: 0.4 } });
  s.focus(j.head, 0.18);
  s.tone = STONE;
  mantle(s, [[[-0.22, 1.16, 0.12], [0, 1.1, 0.19], [0.22, 1.16, 0.12]], [[-0.28, 0.98, 0.13], [0, 0.88, 0.24], [0.3, 1.02, 0.12]], [[-0.3, 0.7, 0.14], [0.02, 0.76, 0.27], [0.32, 0.9, 0.12]]], { folds: 5, amp: 0.045, drift: -0.5 });
  for (const f of [-1, 1]) { const h = f > 0 ? j.handL : j.handR; mantle(s, [[add(h, [-f * 0.08, -0.04, -0.03]), add(h, [-f * 0.05, -0.05, 0.04])], [add(h, [-f * 0.06, -0.3, -0.05]), add(h, [-f * 0.02, -0.32, 0.03])], [add(h, [-f * 0.1, -0.56, -0.07]), add(h, [-f * 0.05, -0.6, 0.0])]], { folds: 3, amp: 0.04 }); }
  sides(s, 0.38);
  for (const f of [-1, 1]) s.slab(add(j.handL, [f * 0.085 - 0.06, 0.08, 0.05]), [0.17, 0.25, 0.035], 0.006, { ry: 6 - f * 14, rx: -12, rz: -18 });
});
/** missionary in a cope with gilt lining, right arm over the head; a kneeling man before them */
const baptiser = (s: Sculpt) => base(s, 1.17, () => {
  const j = apostle(s, { tone: STONE, hair: 'short', beard: 'short', headScale: 1.06, side: 4, head: { yaw: -20, pitch: 14 }, footL: [0.14, 0.07, 0.1], handR: [-0.24, 1.84, 0.2], elbowR: [-1, 0.2, 0], palmR: { palm: [0.6, -0.6, 0.4], dir: [0.7, 0.4, 0.3], curl: 0.4 }, handL: [0.26, 1.12, 0.26], elbowL: [1, -0.4, 0], palmL: { palm: [-0.4, 0.4, -0.6], dir: [-0.5, 0.3, 0.7], curl: 0.4 } });
  s.focus(j.head, 0.18);
  s.tone = STONE;
  mantle(s, [[[-0.3, 1.74, 0.1], [-0.38, 1.62, 0.1]], [[-0.32, 1.48, 0.14], [-0.44, 1.42, 0.08]], [[-0.2, 1.24, 0.2], [-0.35, 1.1, 0.1]], [[0.08, 1.1, 0.27], [-0.06, 0.96, 0.22]]], { folds: 3, amp: 0.03 });
  mantle(s, [[[-0.38, 1.63, 0.12], [-0.43, 1.56, 0.08]], [[-0.44, 1.42, 0.1], [-0.49, 1.36, 0.05]], [[-0.34, 1.1, 0.13], [-0.4, 1.0, 0.06]], [[-0.04, 0.97, 0.24], [-0.12, 0.84, 0.18]]], { folds: 2, amp: 0.02, m: 'gold' });
  mantle(s, [[[-0.24, 1.42, 0.06], [0, 1.36, 0.17], [0.24, 1.42, 0.06]], [[-0.28, 1.14, 0.1], [0, 1.1, 0.2], [0.28, 1.14, 0.1]], [[-0.27, 0.8, 0.12], [0, 0.76, 0.22], [0.28, 0.8, 0.12]]], { folds: 9, amp: 0.03 });
  mantle(s, [[[0.24, 1.3, 0.08], [0.36, 1.24, 0]], [[0.26, 1.0, 0.18], [0.42, 0.9, 0.02]], [[0.16, 0.72, 0.24], [0.38, 0.56, 0.08]]], { folds: 4, amp: 0.045 });
  mantle(s, [[[0.2, 1.08, 0.26], [0.27, 1.06, 0.24]], [[0.04, 0.9, 0.27], [0.18, 0.88, 0.27]], [[-0.1, 0.74, 0.25], [0.12, 0.7, 0.28]]], { folds: 3, amp: 0.03, m: 'gold' });
  sides(s, 0.42);
  s.at({ pos: [-0.2, 0.02, 0.3], ry: 50, scale: 0.72 }, () => { human(s, { dress: 'nude', tone: STONE, hair: 'short', muscle: 1.2, pelvis: [0, 0.5, 0], lean: 14, head: { yaw: 0, pitch: 10 }, footL: [0.12, 0.08, -0.36], footR: [-0.12, 0.08, 0.26], kneeL: [0.2, -0.2, 1], kneeR: [-0.2, 0.4, 1], handL: [0.06, 1.0, 0.28], handR: [-0.06, 1.0, 0.28], elbowL: [1, -0.4, 0], elbowR: [-1, -0.4, 0] }); mantle(s, [[[-0.2, 0.62, 0.02], [0, 0.6, 0.18], [0.2, 0.62, 0.02]], [[-0.24, 0.44, 0.06], [0, 0.4, 0.3], [0.24, 0.44, 0.04]], [[-0.22, 0.24, 0.04], [0, 0.2, 0.26], [0.22, 0.24, 0]]], { folds: 5, amp: 0.04 }); });
});

/** gilt double eagle with crown and breast shield over the door; origin in the middle of its panel */
function eagle(s: Sculpt) {
  s.tone = 'gold';
  s.nearTris = 14000;
  s.farTris = 500;
  s.piece(() => {
    s.ell([0, 0, 0.1], [0.2, 0.36, 0.12], { k: 0.03 });
    for (const f of [-1, 1]) {
      s.tube([[f * 0.07, 0.24, 0.12], [f * 0.13, 0.42, 0.15], [f * 0.17, 0.55, 0.15], [f * 0.25, 0.6, 0.14]], [0.085, 0.065, 0.06, 0.055], { k: 0.02 });
      s.tube([[f * 0.27, 0.6, 0.14], [f * 0.35, 0.59, 0.14], [f * 0.37, 0.53, 0.13]], [0.04, 0.026, 0.01], { k: 0.012 });
      // wing arm and flight feathers
      s.tube([[f * 0.12, 0.2, 0.08], [f * 0.32, 0.36, 0.1], [f * 0.48, 0.5, 0.09]], [0.09, 0.08, 0.05], { k: 0.02 });
      for (let i = 0; i < 8; i++) {
        const u = i / 7, a = ((62 - 118 * u) * Math.PI) / 180, l = 0.42 - 0.1 * Math.abs(u - 0.35);
        const o: V3 = [f * (0.42 - 0.26 * u), 0.42 - 0.38 * u, 0.09];
        s.tube([o, [o[0] + f * Math.cos(a) * l * 0.6, o[1] + Math.sin(a) * l * 0.6, 0.11], [o[0] + f * Math.cos(a) * l, o[1] + Math.sin(a) * l, 0.07]], [0.05, 0.046, 0.014], { k: 0.008 });
      }
      s.tube([[f * 0.1, -0.24, 0.1], [f * 0.24, -0.42, 0.13], [f * 0.3, -0.5, 0.12]], [0.07, 0.04, 0.03], { k: 0.015 });
      for (const d of [-0.07, 0, 0.07]) s.tube([[f * 0.3, -0.5, 0.12], [f * 0.32 + d, -0.6, 0.12]], [0.022, 0.008], { k: 0.006 });
    }
    for (const i of [-2, -1, 0, 1, 2]) s.tube([[i * 0.03, -0.28, 0.08], [i * 0.08, -0.6, 0.1], [i * 0.11, -0.82 + Math.abs(i) * 0.05, 0.06]], [0.05, 0.05, 0.016], { k: 0.008 });
    // shield with a bar, chain round it
    s.ell([0, 0.02, 0.2], [0.17, 0.22, 0.06], { k: 0.005 });
    s.tube([[-0.13, 0.03, 0.26], [0, 0.03, 0.275], [0.13, 0.03, 0.26]], 0.022, { k: 0.005 });
    s.tube(Array.from({ length: 13 }, (_, i): V3 => { const a = Math.PI + (i / 12) * Math.PI; return [Math.cos(a) * 0.2, 0.02 + Math.sin(a) * 0.27, 0.2]; }), 0.022, { k: 0.005 });
    // crown
    s.tube([[-0.14, 0.72, 0.14], [0, 0.7, 0.2], [0.14, 0.72, 0.14]], 0.032, { k: 0.008 });
    for (const x of [-0.13, 0, 0.13]) s.tube([[x, 0.73, 0.17], [x * 1.35, 0.85, 0.17], [x * 0.7, 0.95, 0.15], [0, 0.97, 0.14]], 0.026, { k: 0.012 });
    s.ball([0, 1.0, 0.14], 0.03, { k: 0.006 });
  }, 0.022);
}

/** frieze lettering, broken where the entablature steps forward over the pilasters */
const frieze = (words: string[]) => (s: Sculpt) => {
  s.farTris = 0;
  const x = [-12.6, -10.1, -7.6, -5.32, -3.05, 0, 3.05, 5.32, 7.6, 10.1, 12.6];
  const w = [1.35, 3.1, 1.35, 2.7, 1.35, 4.2, 1.35, 2.7, 1.35, 3.1, 1.35];
  words.forEach((t, i) => letter(s, t, [x[i], 0.2, i % 2 ? 0.002 : 0.302], 0.4, -w[i], '#4f463c'));
};

const [A, B]: Array<[number, number]> = [[545.69, -322.27], [569.25, -308.76]];
const front = onWall(A, B);
const M = Math.hypot(B[0] - A[0], B[1] - A[1]) / 2;
const place = 'Jesuitenkirche';
const part = (id: string, name: string, about: string, x: number, y: number, build: Work['build'], z = -0.02): Work => ({ id: `jesuiten-${id}`, name, about, place, series: place, photo: 'jesuitenkirche', artist: '', year: '', fixed: true, ...front(M + x, y, z), build });

export default works(
  part('rad', 'Heilige mit Schwert und Rad', 'Saint with a gilt sword, a broken wheel at the foot; upper row, far left.', -10.1, 17.66, wheel),
  part('kind', 'Heiliger mit Kind', 'Bearded saint carrying a child; upper row.', -5.35, 17.66, father),
  part('ruestung', 'Heiliger in Rüstung', 'Crowned figure in Roman armour with a gilt book; upper row.', 5.35, 17.66, armoured),
  part('engel', 'Heilige mit Engel', 'Saint leaning towards an angel; upper row, far right.', 10.1, 17.66, comforted),
  part('prediger', 'Jesuit mit Buch', 'Preaching Jesuit with spread arms; lower row, left.', -10.1, 13.72, preacher),
  part('taufe', 'Missionar', 'Missionary with a kneeling man; lower row, right.', 10.1, 13.72, baptiser),
  part('adler', 'Doppeladler', 'Gilt imperial eagle over the door.', 0, 7.92, eagle, 0.13),
  part('fries-unten', 'Stifterinschrift', 'Dedication to Saints Ignatius and Francis Xavier by Ferdinand II, 1627.', 0, 11.8, frieze(['SSQ✦', 'IGNATII✦ET FRAN', 'CISCI', 'XAVE', 'RII✦', 'FERDINANDVS✦II✦', 'IMPE', 'RATOR✦STA', 'TVIT', '✦M✦DC✦XX', 'VII✦']), 0.058),
  part('fries-oben', 'Weiheinschrift', 'Dedication of the upper frieze.', 0, 21.53, frieze(['DEO', 'VICTORI·TRI', 'VM', 'PHATORI✦', 'OPT:', 'MAX:TROPHÆVM', 'HOC', 'IN MEMORIAM', '✦B✦', 'VIRGINIS·MA', 'RIÆ']), 0.058),
);

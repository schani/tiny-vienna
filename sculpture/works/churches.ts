import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { human, type Joints } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { plumes, rosette } from './saints.ts';
import { inChurch } from '../churchPlaces.ts';
import { angel, cloth } from './peter.ts';
import { apostle, mantle, plank } from './peter-saints.ts';
import { letter } from '../letters.ts';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const GOLD = { m: 'gold', k: 0.004 };

/** rod with one or two crossbars */
function crossStaff(s: Sculpt, a: V3, b: V3, r: number, bars: number[], m = 'gold') {
  const u = norm(sub(b, a)), x = norm([u[1], -u[0], 0] as V3), L = Math.hypot(...sub(b, a));
  s.piece(() => {
    s.limb(a, b, r, r, { m, k: 0 });
    bars.forEach((w, i) => { const p = add(b, mul(u, -0.05 * L - i * 0.07 * L)); s.limb(add(p, mul(x, -w)), add(p, mul(x, w)), r, r, { m, k: 0 }); for (const f of [-1, 1]) s.ball(add(p, mul(x, f * w)), r * 1.6, { m, k: 0 }); });
    s.ball(b, r * 1.6, { m, k: 0 });
  }, 0.014);
}
/** gilt letters centred at p on a face turned by rz, at most w wide */
const sign = (s: Sculpt, t: string, p: V3, h: number, rz: number, w: number, m = 'gold') => s.at({ pos: p, rz }, () => letter(s, t, [0, 0, 0], h, -w, m, { fat: 0.016 }));
/** friar's habit: hood on the shoulders, cord with its knots */
function habit(s: Sculpt, j: Joints) {
  s.tube(range(9).map((i): V3 => { const a = ((i / 8) * 2 - 1) * 2.5; return add(j.neck, [-Math.sin(a) * 0.12, 0.02 + 0.05 * Math.cos(a), -Math.cos(a) * 0.1]); }), 0.04, { k: 0.02 });
  s.ell(add(j.neck, [0, -0.07, -0.13]), [0.1, 0.13, 0.05], { k: 0.03 });
  s.ring(add(j.pelvis, [0, 0.14, 0]), 0.15, 0.014, [0, 1, 0], { k: 0.006 });
  s.tube([add(j.pelvis, [0.08, 0.13, 0.15]), add(j.pelvis, [0.09, -0.2, 0.19]), add(j.pelvis, [0.08, -0.55, 0.21])], 0.013, { k: 0.004 });
  for (const y of [-0.15, -0.3, -0.45]) s.ball(add(j.pelvis, [0.088, y, 0.2]), 0.022, { k: 0.004 });
}
/** lying lion's forepart beside a saint's feet */
function lion(s: Sculpt, p: V3, ry: number, k: number) {
  s.at({ pos: p, ry, scale: k }, () => s.piece(() => {
    s.ell([0, 0.3, -0.25], [0.2, 0.26, 0.4], { k: 0.05 });
    for (const f of [-1, 1]) { s.tube([[f * 0.13, 0.4, 0], [f * 0.15, 0.2, 0.12], [f * 0.15, 0.05, 0.2]], [0.09, 0.07, 0.06], { k: 0.03 }); s.ell([f * 0.15, 0.04, 0.27], [0.065, 0.045, 0.09], { k: 0.02 }); }
    s.ell([0, 0.6, 0.02], [0.25, 0.28, 0.2], { k: 0.04 });
    for (const i of range(34)) { const a = i * 2.4, y = 1 - ((i + 0.5) / 34) * 1.9, w = Math.sqrt(Math.max(0, 1 - y * y)); const d: V3 = [Math.cos(a) * w, y, Math.sin(a) * w]; if (d[2] > 0.5) continue; const q: V3 = [d[0] * 0.25, 0.6 + d[1] * 0.27, 0.02 + d[2] * 0.2]; s.tube([q, add(q, [d[0] * 0.05, -0.05, d[2] * 0.04]), add(q, [d[0] * 0.03 + 0.02, -0.13, d[2] * 0.03])], [0.045, 0.05, 0.015], { k: 0.012 }); }
    s.detail(() => {
      s.ell([0, 0.64, 0.17], [0.13, 0.14, 0.12], { k: 0.03 });
      s.ell([0, 0.57, 0.28], [0.075, 0.06, 0.07], { k: 0.025 });
      s.ell([0, 0.6, 0.34], [0.034, 0.02, 0.016], { k: 0.006 });
      s.tube([[-0.05, 0.545, 0.32], [0, 0.56, 0.35], [0.05, 0.545, 0.32]], 0.007, { cut: true, k: 0.008 });
      for (const f of [-1, 1]) { s.ell([f * 0.055, 0.66, 0.275], [0.022, 0.012, 0.012], { cut: true, k: 0.006 }); s.tube([[f * 0.02, 0.7, 0.28], [f * 0.09, 0.7, 0.25]], 0.017, { k: 0.01 }); s.ball([f * 0.15, 0.78, 0.08], 0.045, { k: 0.015 }); }
    }, 0.018);
  }, 0.032));
}

// ------------------------------------------------------------------ Franziskanerkirche
const SAND = '#d5cab4';
function trinity(s: Sculpt) {
  s.at({ scale: 1.18 }, () => s.piece(() => {
    const j = apostle(s, {
      hair: 'long', beard: 'long', age: 0.8, head: { pitch: 6 }, headScale: 1.1, tone: SAND, handR: [-0.3, 1.32, 0.24], handL: [0.3, 1.32, 0.24], elbowR: [-1, -0.7, 0], elbowL: [1, -0.7, 0],
      palmR: { palm: [0.4, 0, -1], dir: [0.3, 0.9, 0.1], curl: 0.6 }, palmL: { palm: [-0.4, 0, -1], dir: [-0.3, 0.9, 0.1], curl: 0.6 },
    });
    s.tone = SAND;
    mantle(s, [[[-0.2, 1.5, -0.02], [-0.1, 1.46, 0.12], [0.1, 1.46, 0.12], [0.2, 1.5, -0.02]], [[-0.36, 1.34, 0.02], [-0.14, 1.36, 0.18], [0.14, 1.36, 0.18], [0.36, 1.34, 0.02]], [[-0.42, 1.18, 0.04], [-0.16, 1.24, 0.2], [0.16, 1.24, 0.2], [0.42, 1.18, 0.04]]], { m: SAND, folds: 7, amp: 0.022 });
    for (const f of [-1, 1]) mantle(s, [[[f * 0.24, 1.44, -0.08], [f * 0.32, 1.38, 0], [f * 0.36, 1.26, 0.06]], [[f * 0.28, 0.8, -0.12], [f * 0.4, 0.76, 0], [f * 0.38, 0.8, 0.1]], [[f * 0.24, 0.1, -0.12], [f * 0.36, 0.08, 0], [f * 0.32, 0.12, 0.12]]], { m: SAND, folds: 4, amp: 0.045 });
    // shield of the Trinity: three discs, one in the middle, joined by bands
    const c: V3[] = [[-0.4, 1.28, 0.3], [0.4, 1.28, 0.3], [0, 0.36, 0.34], [0, 0.98, 0.34]];
    for (const [a, b] of [[0, 1], [0, 2], [1, 2], [0, 3], [1, 3], [2, 3]]) s.limb(c[a], c[b], 0.055, 0.055, { m: SAND, k: 0.004, squash: [[0, 0, 1], 0.35] });
    for (const p of c) s.drum(add(p, [0, 0, -0.02]), add(p, [0, 0, 0.026]), 0.125, { m: SAND, k: 0.004 });
    for (const i of range(13)) { const a = (-20 + i * (220 / 12)) * Math.PI / 180; const l = i % 2 ? 0.2 : 0.27; s.tube([add(j.head, [Math.cos(a) * 0.12, 0.04 + Math.sin(a) * 0.14, -0.06]), add(j.head, [Math.cos(a) * l, 0.04 + Math.sin(a) * l, -0.06])], [0.013, 0.004], GOLD); }
    for (const [i, t] of ['P', 'F', 'SS', 'D'].entries()) sign(s, t, add(c[i], [0, 0, 0.03]), 0.13, 0, 0.14);
    for (const [t, a, b] of [['NON EST', 0, 1], ['NON EST', 0, 2], ['NON EST', 2, 1], ['EST', 0, 3], ['EST', 3, 1], ['EST', 3, 2]] as Array<[string, number, number]>) {
      const d = sub(c[b], c[a]);
      sign(s, t, add(lerp(c[a], c[b], 0.5), [0, 0, 0.026]), 0.062, (Math.atan2(d[1], d[0]) * 180) / Math.PI, t === 'EST' ? 0.17 : 0.36);
    }
  }, 0.036));
  for (const [t, y, w] of [['POTUIT', -3.24, 0.44], ['DECUIT', -3.4, 0.44], ['ERGO FECIT', -3.56, 0.66], ['A.D. 2002', -3.72, 0.3]] as Array<[string, number, number]>) sign(s, t, [0, y, 0.285], w < 0.4 ? 0.06 : 0.1, 0, w);
}
/** gilt lily, its stalk from a to b */
function lily(s: Sculpt, a: V3, b: V3, k = 1, open = false) {
  s.piece(() => {
    const u = norm(sub(b, a)), x = norm([u[1], -u[0], 0] as V3), z: V3 = [0, 0, 1];
    s.tube([a, lerp(a, b, 0.5), b], 0.011 * k, GOLD);
    for (const [t, w] of [[1, 0], [0.8, 1], [0.66, -1]]) {
      const q = lerp(a, b, t), c = add(q, add(mul(x, w * 0.09 * k), mul(u, 0.05 * k)));
      s.tube([q, c], (w ? 0.008 : 0.011) * k, GOLD);
      const d = norm(add(u, mul(x, w * 0.8)));
      if (open) {
        const across = norm(cross(d, z)), back = cross(across, d);
        // Two staggered whorls, each petal cupped across the blade and recurved at its tip.
        for (const i of range(6)) {
          const angle = i * Math.PI / 3;
          const radial = add(mul(across, Math.cos(angle)), mul(back, Math.sin(angle)));
          const tangent = cross(d, radial);
          const blade = [-1, 0, 1].map(side => [
            [0, 0, 0.005], [0.028, 0.013, 0.011], [0.061, 0.024, 0.018],
            [0.086, 0.046, 0.021], [0.094, 0.066, 0.013], [0.087, 0.083, 0.003],
          ].map(([h, r, w]) => add(c, mul(add(mul(d, h * (i % 2 ? 1 : 0.86)), add(mul(radial, r - side * side * w * 0.32), mul(tangent, side * w))), k))));
          s.sheet(blade, 0.0045 * k, GOLD);
          const anther = add(c, mul(add(mul(d, 0.084 + (i % 2) * 0.012), mul(radial, 0.015)), k));
          s.limb(c, anther, 0.003, 0.0024, GOLD);
          s.ell(anther, [0.004, 0.007, 0.004], GOLD);
        }
        continue;
      }
      for (const i of range(6)) { const e = add(mul(x, Math.cos(i * 1.047)), mul(z, Math.sin(i * 1.047))); s.tube([c, add(c, add(mul(d, 0.07 * k), mul(e, 0.025 * k))), add(c, add(mul(d, 0.1 * k), mul(e, 0.085 * k)))], [0.008 * k, 0.02 * k, 0.004 * k], GOLD); }
    }
  }, 0.014);
}
/** Mary of the Annunciation on the left shoulder, turned to the angel */
function gableMary(s: Sculpt) {
  s.at({ scale: 1.2 }, () => s.piece(() => {
    const j = human(s, { sex: 'f', dress: 'gown', tone: SAND, hair: 'bun', girth: 1.02, side: -4, twist: 8, head: { yaw: 34, pitch: 4 }, footR: [-0.12, 0.07, 0.02], footL: [0.12, 0.07, 0.12], handR: [0.06, 1.32, 0.22], elbowR: [-1, -0.7, 0], palmR: { palm: [0, 0, -1], dir: [0.8, 0.5, 0.1], curl: 0.2 }, handL: [0.24, 1.18, 0.34], elbowL: [1, -0.6, 0], palmL: { palm: [-0.6, 0.6, 0.2], dir: [0.3, 0.3, 0.9], curl: 0.3 } });
    s.focus(j.head, 0.17);
    s.tone = SAND;
    mantle(s, [[[-0.2, 1.5, -0.02], [-0.08, 1.44, 0.12], [0.08, 1.44, 0.12], [0.2, 1.5, -0.02]], [[-0.3, 1.32, 0.04], [-0.1, 1.3, 0.17], [0.1, 1.3, 0.17], [0.3, 1.32, 0.04]]], { folds: 5, amp: 0.018 });
    for (const f of [-1, 1]) mantle(s, [[[f * 0.23, 1.46, -0.08], [f * 0.31, 1.36, 0], [f * 0.33, 1.22, 0.08]], [[f * 0.29, 0.82, -0.12], [f * 0.41, 0.78, 0], [f * 0.38, 0.84, 0.12]], [[f * 0.27, 0.12, -0.14], [f * 0.4, 0.1, 0], [f * 0.33, 0.14, 0.13]]], { folds: 5, amp: 0.05 });
    mantle(s, [[[-0.22, 1.04, 0.1], [0, 0.98, 0.19], [0.26, 1.08, 0.1]], [[-0.3, 0.7, 0.14], [0, 0.6, 0.27], [0.32, 0.8, 0.14]]], { folds: 6, amp: 0.035 });
  }, 0.036));
}
/** Gabriel on the right shoulder: blessing hand, gilt lily and wings, one foot on a rock */
function gableAngel(s: Sculpt) {
  s.at({ scale: 1.2 }, () => s.piece(() => {
    const j = apostle(s, { tone: SAND, beard: undefined, hair: 'curly', girth: 0.92, side: 4, twist: 8, head: { yaw: -24, pitch: -4 }, hem: 0.2, handR: [-0.42, 1.6, 0.18], elbowR: [-0.7, -0.8, 0.2], palmR: { palm: [0.5, 0, 0.8], dir: [0, 1, 0], curl: 0.35, spread: 0.2 }, handL: [0.26, 1.06, 0.18], elbowL: [1, 0, -0.3], fistL: true, footR: [-0.2, 0.28, 0.2], kneeR: [-0.3, 0.4, 1], footL: [0.12, 0.07, 0.02] });
    s.tone = SAND;
    s.ell([-0.2, 0.08, 0.2], [0.16, 0.14, 0.16], { k: 0.03 });
    mantle(s, [[[-0.17, 1.06, 0.08], [0, 1.02, 0.17], [0.18, 1.06, 0.08]], [[-0.28, 0.88, 0.14], [0, 0.82, 0.24], [0.26, 0.86, 0.12]]], { folds: 9, amp: 0.03 });
    mantle(s, [[[0.2, 1.2, 0.0], [0.28, 1.12, 0.1], [0.26, 1.06, 0.2]], [[0.26, 0.7, -0.06], [0.38, 0.64, 0.05], [0.34, 0.66, 0.18]], [[0.22, 0.12, -0.1], [0.36, 0.1, 0.02], [0.3, 0.14, 0.16]]], { folds: 4, amp: 0.05 });
    const root = add(j.chest, [0, 0.06, -0.12]);
    for (const [x, up, z] of [[0.62, 0.3, -0.1], [0.36, 0.12, -0.42]]) plumes(s, [add(root, [0.05, 0, 0]), add(root, [x * 0.55, up, z * 0.6]), add(root, [x, up * 0.8, z])], [0.15, -1, 0], [0.5, -0.85, z * 0.6], 0.62, { n: 8, r: 0.05, m: 'gold' });
    lily(s, [0.25, 0.92, 0.24], [0.14, 1.62, 0.26]);
  }, 0.036));
}
/** cardinal's hat, open book, papal cross; the lion sits at his right foot */
function jerome(s: Sculpt) {
  s.farTris = 1400;
  s.nearTris = 32000;
  s.at({ scale: 1.24 }, () => s.piece(() => {
    s.tone = SAND;
    const j = human(s, { dress: 'robe', tone: SAND, hair: 'balding', beard: 'long', age: 0.9, headScale: 1.04, twist: -10, side: 4, head: { yaw: -22, pitch: 10 }, footL: [0.12, 0.07, 0.0], footR: [-0.14, 0.07, 0.18], handR: [-0.42, 0.98, 0.18], elbowR: [-1, 0, -0.5], palmR: { palm: [0.8, 0.4, 0], dir: [0, -0.2, 1], curl: 0.5 }, handL: [0.44, 1.34, 0.2], elbowL: [0.9, -0.7, -0.2], holdL: [0.32, 1, -0.02], gripRadius: 0.02 });
    s.focus(j.head, 0.2);
    for (const f of [-1, 1]) mantle(s, [[[f * 0.23, 1.47, -0.06], [f * 0.31, 1.36, 0.02], [f * 0.33, 1.24, 0.1]], [[f * 0.3, 0.86, -0.14], [f * 0.42, 0.8, -0.02], [f * 0.4, 0.84, 0.08]], [[f * 0.26, 0.2, -0.14], [f * 0.4, 0.16, -0.04], [f * 0.34, 0.22, 0.06]]], { folds: 5, amp: 0.05 });
    mantle(s, [[[-0.2, 1.5, 0.02], [0, 1.44, 0.13], [0.2, 1.5, 0.02]], [[-0.27, 1.34, 0.06], [0, 1.28, 0.18], [0.27, 1.34, 0.06]], [[-0.3, 1.18, 0.08], [0, 1.1, 0.19], [0.3, 1.18, 0.08]]], { folds: 7, amp: 0.02 });
    mantle(s, [[[-0.16, 1.02, 0.12], [0, 1, 0.16], [0.18, 1.04, 0.1]], [[-0.2, 0.6, 0.18], [0, 0.56, 0.23], [0.24, 0.6, 0.14]], [[-0.2, 0.2, 0.22], [0.02, 0.16, 0.24], [0.26, 0.2, 0.14]]], { folds: 7, amp: 0.035 });
    for (const f of [0, 1]) s.slab([-0.3 - f * 0.06, 0.98, 0.25 + f * 0.03], [0.24, 0.3, 0.035], 0.008, { ry: -34 + f * 22, rz: 16, rx: -8 });
    s.at({ pos: add(j.head, [0, 0.1, 0]), rz: 5, rx: -6 }, () => {
      s.lathe([[0, 0.0], [0.24, -0.012], [0.255, 0], [0.24, 0.012], [0.14, 0.02], [0.12, 0.05], [0.09, 0.075], [0, 0.085]], '#8c4636', 40);
      s.lathe([[0.246, -0.018], [0.264, 0], [0.246, 0.018]], 'gold', 40);
    });
    for (const [x, y] of [[0.17, 1.62], [0.0, 1.32]]) s.piece(() => { s.ball([x, y, 0.19], 0.018, GOLD); s.limb([x, y, 0.19], [x, y - 0.06, 0.19], 0.012, 0.024, GOLD); }, 0.012);
    crossStaff(s, [0.17, 0.05, 0.3], [0.68, 2.12, 0.14], 0.018, [0.09, 0.13]);
    lion(s, [-0.4, 0, 0.0], -18, 0.82);
  }, 0.036));
}
/** Francis presses the crucifix to his breast */
function francis(s: Sculpt) {
  s.at({ scale: 1.1 }, () => s.piece(() => {
    const j = apostle(s, { tone: SAND, hair: 'tonsure', beard: 'short', side: -3, head: { yaw: 26, pitch: -10, tilt: 8 }, footR: [-0.14, 0.07, 0.16], handR: [0.04, 1.26, 0.23], handL: [0.02, 1.12, 0.24], elbowR: [-1, -0.7, 0.1], elbowL: [1, -0.7, 0.1], palmR: { palm: [0, 0, -1], dir: [0.8, 0.4, 0.1], curl: 0.3 }, palmL: { palm: [0, 0, -1], dir: [-0.9, 0.2, 0.1], curl: 0.3 } });
    s.tone = SAND;
    habit(s, j);
    for (const f of [-1, 1]) mantle(s, [[lerp(j.elbowR, j.handR, 0.1), lerp(j.elbowR, j.handR, 0.45), lerp(j.elbowR, j.handR, 0.8)].map((p, i) => (f < 0 ? p : lerp(j.elbowL, j.handL, 0.1 + i * 0.35))), [0, 1, 2].map((i): V3 => [f * (0.36 - i * 0.07), 0.86 + i * 0.05, 0.1 + i * 0.07])], { folds: 3, amp: 0.03 });
    crossStaff(s, [0.06, 1.05, 0.28], [0.26, 1.68, 0.24], 0.018, [0.11]);
  }, 0.036));
}
/** Anthony with the child on his arm and a lily */
function anthony(s: Sculpt) {
  s.at({ scale: 1.1 }, () => {
    s.piece(() => {
      const j = apostle(s, { tone: SAND, hair: 'tonsure', beard: undefined, age: 0.1, side: 3, head: { yaw: -24, pitch: 10, tilt: -6 }, footL: [0.14, 0.07, 0.16], handR: [-0.13, 1.19, 0.25], elbowR: [-1, -0.6, 0], palmR: { palm: [0, 1, 0], dir: [0.95, 0.12, 0.34], curl: 0.4 }, handL: [0.205, 1.04, 0.235], elbowL: [1, -0.5, -0.1], fineHands: true, holdL: [0.065, 0.6, -0.065], gripRadius: 0.01 });
      s.tone = SAND;
      habit(s, j);
      // Keep the thin stem and its flowers in one piece even at the scale of the façade.
      const stem = norm([0.065, 0.6, -0.065]);
      s.detail(() => lily(s, sub(j.gripL, mul(stem, 0.18)), add(j.gripL, mul(stem, 0.5)), 0.9, true), 0.003);
    }, 0.036);
    // The child reaches up to the saint’s face (Commons, Wien kosciol franciszkanow 1.jpg).
    s.at({ pos: [-0.185, 1.067, 0.264], ry: 54, scale: 0.42 }, () => angel(s, { tone: SAND, pelvis: [0, 0.46, 0], lean: -4, head: { yaw: 20, pitch: -20 }, footL: [0.14, 0.14, 0.3], footR: [-0.12, 0.1, 0.24], kneeL: [0.2, 0.6, 1], kneeR: [-0.2, 0.6, 1], fineHands: true, handL: [0.38, 1.11, 0.16], palmL: { dir: [0.45, 0.9, 0.12], palm: [0.15, 0, 1], curl: 0.22 }, handR: [-0.16, 0.65, 0.31] }));
  });
}
/** child on the corner of the gable; the left one shows a gilt cross */
const cornerChild = (side: number) => (s: Sculpt) => {
  s.nearTris = 14000;
  s.farTris = 700;
  s.tone = SAND;
  s.at({ scale: 0.8 }, () => {
    const j = angel(s, side < 0
      ? { tone: SAND, pelvis: [0, 0.7, 0], side: -6, head: { yaw: 24, pitch: -8 }, footL: [0.12, 0.07, 0.1], footR: [-0.1, 0.07, -0.04], handL: [0.26, 1.12, 0.28], elbowL: [1, -0.6, 0], fistL: true, handR: [-0.46, 1.06, 0.12], elbowR: [-0.4, -1, 0] }
      : { tone: SAND, pelvis: [0, 0.7, 0], side: 6, head: { yaw: -20, pitch: 6 }, footR: [-0.14, 0.07, 0.12], footL: [0.1, 0.07, -0.04], handR: [-0.36, 0.86, 0.26], handL: [0.36, 1.0, 0.24], elbowR: [-0.8, -0.4, 0] });
    cloth(s, j, [[[-0.18, 0.08, -0.04], [-0.05, 0.02, 0.13], [0.08, 0.02, 0.13], [0.18, 0.08, -0.04]], [[-0.24, -0.1, 0], [-0.08, -0.12, 0.18], [0.1, -0.1, 0.18], [0.24, -0.1, 0]], [[-0.26, -0.3, 0.02], [-0.1, -0.26, 0.2], [0.1, -0.2, 0.2], [0.26, -0.26, 0.02]]]);
    if (side < 0) crossStaff(s, [0.2, 0.86, 0.34], [0.36, 1.62, 0.26], 0.024, [0.15]);
  });
};

// ------------------------------------------------------------------ Kirche am Hof
const CHALK = '#e8e5dc';
/** feathered wings from the shoulder blades; each side gives its bend, tip and the hang of the feathers */
const pinions = (s: Sculpt, j: Joints, w: Array<[V3, V3, V3]>, L = 0.62, m?: string) => { for (const [bend, tip, hang] of w) plumes(s, [add(j.chest, [Math.sign(bend[0]) * 0.07, 0.05, -0.12]), add(j.chest, bend), add(j.chest, tip)], hang, norm(add(hang, [Math.sign(bend[0]) * 0.5, 0.1, 0])), L, { n: 7, r: 0.05, m }); };
/** bundle of fruit along a line */
function fruit(s: Sculpt, pts: V3[], n: number, w: number, r: number) {
  for (const i of range(n)) {
    const u = (i + 0.5) / n, q = u * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(q)), a = i * 2.4, f = Math.sin(Math.PI * (0.12 + 0.76 * u));
    s.ball(add(lerp(pts[k], pts[k + 1], q - k), [Math.cos(a) * w * f, Math.sin(a * 1.7) * r * 0.4, 0.04 + 0.05 * f * Math.abs(Math.sin(a))]), r * (0.75 + 0.45 * Math.abs(Math.sin(i * 3.7))), { k: 0.008 });
  }
}
/** arms of Empress Eleonora over the great window; origin on the wall at the foot of the cartouche */
function arms(s: Sculpt) {
  s.tone = CHALK;
  s.nearTris = 60000;
  s.farTris = 2000;
  s.piece(() => {
    // cartouche
    s.sheet([0.0, 0.1, 0.24, 0.42, 0.6, 0.8, 1].map((t) => range(21).map((i): V3 => {
      const x = (i / 10 - 1), half = 0.9 * (1 - 0.55 * Math.max(0, 1 - t * 2.4) ** 1.6) * (1 + 0.1 * Math.sin(t * 9));
      return [x * half, 0.16 + t * 0.86 - (t > 0.9 ? 0.1 * (1 - x * x) : 0), 0.13 + 0.03 * (1 - x * x) + 0.03 * x ** 6];
    })), 0.06, { k: 0.02 });
    for (const f of [-1, 1]) {
      s.tube([[f * 0.1, 1.0, 0.24], [f * 0.4, 1.12, 0.22], [f * 0.85, 1.06, 0.2], [f * 1.02, 1.12, 0.22], [f * 0.98, 1.22, 0.24], [f * 0.86, 1.18, 0.24]], [0.03, 0.05, 0.06, 0.055, 0.045, 0.03], { k: 0.02 });
      s.tube([[f * 0.92, 1.02, 0.2], [f * 1.04, 0.86, 0.2], [f * 0.98, 0.66, 0.2], [f * 0.84, 0.5, 0.2], [f * 0.66, 0.34, 0.2], [f * 0.4, 0.2, 0.22]], [0.035, 0.05, 0.05, 0.045, 0.05, 0.03], { k: 0.02 });
      s.tube([[0, 0.02, 0.22], [f * 0.24, 0.06, 0.22], [f * 0.46, 0.14, 0.22], [f * 0.44, 0.24, 0.23], [f * 0.33, 0.2, 0.24]], [0.04, 0.055, 0.05, 0.035, 0.025], { k: 0.02 });
    }
    // eagle
    const E: V3 = [0.02, 2.05, 0.18];
    s.ell(E, [0.24, 0.42, 0.12], { k: 0.04 });
    s.sheet([[[-0.27, 2.36, 0.34], [0, 2.38, 0.36], [0.3, 2.36, 0.34]], [[-0.28, 2.05, 0.35], [0.02, 2.06, 0.39], [0.31, 2.05, 0.35]], [[-0.25, 1.75, 0.33], [0.02, 1.68, 0.36], [0.28, 1.75, 0.33]]], 0.05, { k: 0.01 });
    s.piece(() => {
      for (const y of [2.16, 1.94]) s.block([0.02, y, 0.395], [0.5, 0.012, 0.012], CHALK);
      for (const x of [-0.12, 0.02, 0.16]) s.block([x, 2.03, 0.395], [0.012, 0.6, 0.012], CHALK);
      for (const i of range(9)) for (const h of [2.26, 2.05, 1.84]) if ((i + Math.round(h * 100)) % 2) s.ell([-0.2 + i * 0.055, h, 0.395], [0.02, 0.05, 0.014], { k: 0.004 });
    }, 0.014);
    for (const f of [-1, 1]) {
      s.tube([[0.02 + f * 0.06, 2.42, 0.22], [0.02 + f * 0.11, 2.62, 0.25], [0.02 + f * 0.14, 2.76, 0.26], [0.02 + f * 0.24, 2.77, 0.27]], [0.09, 0.066, 0.062, 0.05], { k: 0.03 });
      s.tube([[0.02 + f * 0.26, 2.78, 0.27], [0.02 + f * 0.34, 2.75, 0.28], [0.02 + f * 0.35, 2.69, 0.28]], [0.032, 0.022, 0.008], { k: 0.01 });
      s.ball([0.02 + f * 0.18, 2.79, 0.32], 0.014, { k: 0.004 });
      const root = (u: number): V3 => [0.02 + f * (0.2 + 0.3 * Math.sin(u * 1.5)), 2.2 + 0.5 * Math.sin(u * 2.2), 0.2];
      s.tube([0, 0.25, 0.5, 0.75, 1].map(root), [0.08, 0.09, 0.08, 0.06, 0.04], { k: 0.03 });
      for (const i of range(9)) { const u = i / 8, p = root(0.2 + u * 0.8), a = (-96 + u * 66) * Math.PI / 180, L = 0.66 - 0.2 * Math.abs(u - 0.3); s.tube([p, add(p, [f * Math.cos(a) * L * 0.55, Math.sin(a) * L * 0.55, 0.05]), add(p, [f * Math.cos(a) * L * 0.95, Math.sin(a) * L, 0.02])], [0.035, 0.05, 0.03], { k: 0.01 }); }
      s.tube([[0.02 + f * 0.14, 1.7, 0.24], [0.02 + f * 0.3, 1.58, 0.28], [0.02 + f * 0.42, 1.62, 0.28]], [0.07, 0.04, 0.03], { k: 0.02 });
      for (const i of [-1, 0, 1]) s.tube([[0.02 + f * 0.42, 1.62, 0.28], [0.02 + f * 0.5, 1.62 + i * 0.06, 0.3], [0.02 + f * 0.53, 1.58 + i * 0.07, 0.27]], [0.022, 0.016, 0.006], { k: 0.006 });
      for (const i of [0, 1, 2, 3]) { const a = i * 0.24 + 0.06; s.tube([[0.02, 1.68, 0.2], [0.02 + f * Math.sin(a) * 0.34, 1.68 - Math.cos(a) * 0.34, 0.25], [0.02 + f * Math.sin(a) * 0.5, 1.68 - Math.cos(a) * 0.52, 0.2]], [0.05, 0.05, 0.02], { k: 0.012 }); }
      // garlands: hanging bundle, swag above, swag below with its rosette and tassel
      for (const c of [[-0.62, 3.0], [-2.2, 2.7], [-2.2, 1.24]] as Array<[number, number]>) rosette(s, [f * c[0], c[1], 0.12], c[0] < -1 ? 0.18 : 0.2);
      fruit(s, [[f * 0.78, 2.6, 0.1], [f * 0.94, 2.2, 0.12], [f * 0.92, 1.7, 0.1]], 34, 0.16, 0.085);
      fruit(s, [[f * 1.05, 2.4, 0.08], [f * 1.36, 2.36, 0.1], [f * 1.72, 2.48, 0.08]], 22, 0.06, 0.075);
      fruit(s, [[f * 1.12, 1.36, 0.08], [f * 1.4, 1.14, 0.1], [f * 1.74, 1.08, 0.08]], 20, 0.06, 0.07);
      fruit(s, [[f * 0.52, 1.5, 0.1], [f * 0.56, 1.34, 0.1]], 9, 0.1, 0.06);
      for (const d of [-0.05, 0, 0.05]) {
        s.tube([[f * (0.62 + d), 2.9, 0.08], [f * (0.72 + d), 2.66, 0.1], [f * (0.8 + d), 2.52, 0.1]], 0.024, { k: 0.01 });
        s.tube([[f * 0.66, 2.92 + d, 0.08], [f * 0.86, 2.6 + d, 0.09], [f * 1.08, 2.44 + d, 0.1]], 0.024, { k: 0.01 });
        s.tube([[f * 1.7, 2.48 + d, 0.08], [f * 1.95, 2.54 + d, 0.08], [f * 2.16, 2.68 + d * 0.4, 0.08]], 0.024, { k: 0.01 });
        s.tube([[f * 0.92, 1.66, 0.1], [f * (1.0 + d), 1.5, 0.12], [f * 1.14, 1.34 + d, 0.1]], 0.026, { k: 0.01 });
        s.tube([[f * 0.92, 1.68, 0.1], [f * 0.76, 1.44 + d, 0.12], [f * 0.5, 1.6 + d, 0.12]], 0.026, { k: 0.01 });
        s.tube([[f * 1.72, 1.06 + d, 0.08], [f * 1.95, 1.0 + d, 0.08], [f * 2.18, 1.2 + d * 0.4, 0.08]], 0.024, { k: 0.01 });
      }
      s.tube([[f * 2.22, 1.1, 0.08], [f * 2.24, 0.9, 0.09], [f * 2.24, 0.74, 0.1]], [0.03, 0.035, 0.07], { k: 0.01 });
    }
    // imperial crown
    s.at({ pos: [0.02, 2.86, 0.24] }, () => {
      s.lathe([[0.26, 0], [0.3, 0.03], [0.29, 0.1], [0.31, 0.14], [0.28, 0.16], [0, 0.16]], CHALK, 30);
      for (const i of range(10)) { const a = i * 0.628; s.ell([Math.sin(a) * 0.3, 0.22, Math.cos(a) * 0.3], [0.05, 0.09, 0.03], { k: 0.012 }); s.ball([Math.sin(a + 0.314) * 0.31, 0.18, Math.cos(a + 0.314) * 0.31], 0.026, { k: 0.006 }); }
      for (const f of [-1, 1]) s.ell([f * 0.13, 0.3, 0], [0.13, 0.2, 0.16], { k: 0.01 });
      s.tube([[0, 0.16, 0.2], [0, 0.44, 0.14], [0, 0.52, 0], [0, 0.44, -0.12]], 0.03, { k: 0.008 });
      s.ball([0, 0.58, 0], 0.05, { k: 0.006 });
      s.block([0, 0.7, 0], [0.02, 0.16, 0.02], CHALK);
      s.block([0, 0.72, 0], [0.1, 0.02, 0.02], CHALK);
    });
  }, 0.022);
  for (const [t, y, h, w] of [['ANNA ELEONORA AVGVSTA', 0.9, 0.105, 1.5], ['DEO REGINÆQVE ANGELORVM', 0.72, 0.105, 1.62], ['POSVIT AM·DC·LXII·', 0.53, 0.105, 1.3], ['L·F·II·', 0.34, 0.1, 0.42]] as Array<[string, number, number, number]>) sign(s, t, [0, y - 0.05, 0.198], h, 0, w);
  for (const f of [-1, 1]) s.at({ pos: [f * 1.62, -0.62, 0.34], ry: -f * 20, scale: 0.98 }, () => {
    const j = angel(s, { tone: CHALK, pelvis: [0, 0.42, -0.02], lean: 4, side: f * 6, head: { yaw: -f * 34, pitch: -6 }, footL: [0.13, 0.02, f < 0 ? 0.34 : 0.2], footR: [-0.13, 0.02, f < 0 ? 0.2 : 0.34], kneeL: [0.2, 0.6, 1], kneeR: [-0.2, 0.6, 1], ...(f < 0
      ? { handL: [0.56, 1.02, 0.12], elbowL: [0.3, -1, 0.2], handR: [0.2, 0.82, 0.24], elbowR: [-0.8, -0.6, 0.3] }
      : { handR: [-0.56, 1.02, 0.12], elbowR: [-0.3, -1, 0.2], handL: [-0.1, 0.86, 0.26], elbowL: [0.8, -0.6, 0.3] }) } as Parameters<typeof angel>[1],
    [-1, 1].map((g): [V3, V3, V3] => [[g * 0.24, 0.98, -0.18], [g * 0.44, 0.9, -0.2], [g * 0.2, -1, -0.05]]));
    cloth(s, j, [[[-0.17, 0.08, -0.04], [-0.05, 0.05, 0.13], [0.08, 0.05, 0.13], [0.18, 0.08, -0.04]], [[-0.24, -0.06, 0.04], [-0.08, -0.03, 0.24], [0.1, -0.03, 0.24], [0.24, -0.06, 0.04]], [[-0.26, -0.24, 0.1], [-0.12, -0.14, 0.3], [0.14, -0.14, 0.3], [0.26, -0.24, 0.1]]]);
  });
}
/** youth with a gilt sword in the upper niche */
function swordbearer(s: Sculpt) {
  s.at({ scale: 1.36 }, () => {
    s.stack([{ w: 0.7, d: 0.5, h: 0.1, m: CHALK }], 0);
    s.at({ pos: [0, 0.1, 0] }, () => s.piece(() => {
      const j = human(s, { dress: 'cuirass', tone: CHALK, hair: 'curly', headScale: 1.08, side: -6, twist: -6, head: { yaw: 22, pitch: -4 }, footR: [-0.16, 0.07, 0.12], footL: [0.13, 0.07, -0.02], kneeR: [-0.2, 0, 1], handR: [-0.32, 0.98, 0.24], elbowR: [-1, 0, -0.4], fistR: true, handL: [0.42, 1.0, 0.26], elbowL: [0.9, -0.3, -0.4], palmL: { palm: [0, 0.8, 0.5], dir: [0.7, 0, 0.7], curl: 0.3, spread: 0.4 } });
      s.focus(j.head, 0.2);
      s.tone = CHALK;
      mantle(s, [[[-0.24, 1.4, -0.02], [-0.06, 1.32, 0.17], [0.12, 1.4, 0.15], [0.26, 1.5, 0.02]], [[-0.26, 1.24, 0.08], [-0.04, 1.18, 0.2], [0.14, 1.26, 0.18], [0.3, 1.36, 0.02]]], { folds: 5, amp: 0.03 });
      mantle(s, [[[-0.2, 1.06, 0.1], [0, 1.0, 0.2], [0.2, 1.08, 0.1]], [[-0.26, 0.86, 0.14], [0, 0.76, 0.26], [0.28, 0.9, 0.12]], [[-0.24, 0.72, 0.12], [0.02, 0.6, 0.24], [0.3, 0.74, 0.12]]], { folds: 7, amp: 0.04 });
      mantle(s, [[[0.2, 1.44, -0.08], [0.3, 1.38, 0], [0.33, 1.28, 0.06]], [[0.24, 0.8, -0.14], [0.38, 0.76, -0.04], [0.36, 0.8, 0.06]], [[0.2, 0.1, -0.16], [0.36, 0.08, -0.06], [0.3, 0.14, 0.04]]], { folds: 4, amp: 0.05 });
      plank(s, [-0.35, 0.96, 0.29], [-0.5, 0.04, 0.34], 0.075, 0.05, 0.016, 'gold');
      s.piece(() => { s.limb([-0.34, 1.0, 0.28], [-0.31, 1.13, 0.26], 0.016, 0.016, GOLD); s.ball([-0.306, 1.15, 0.26], 0.026, GOLD); s.tube([[-0.47, 1.0, 0.3], [-0.4, 0.96, 0.29], [-0.3, 1.0, 0.27], [-0.22, 0.98, 0.26]], 0.014, GOLD); }, 0.012);
    }, 0.034));
  });
}
/** Jesuit saint in a chasuble with crucifix and open book */
function ignatius(s: Sculpt) {
  s.at({ scale: 1.17 }, () => {
    s.stack([{ w: 0.72, d: 0.44, h: 0.08, m: CHALK }], 0);
    s.at({ pos: [0, 0.08, 0] }, () => s.piece(() => {
      const j = apostle(s, { tone: CHALK, hair: 'balding', beard: 'goatee', age: 0.5, head: { yaw: 6, pitch: 0 }, footL: [0.12, 0.07, 0.1], handR: [-0.38, 1.1, 0.2], elbowR: [-1, -0.4, -0.1], fistR: true, handL: [0.28, 1.0, 0.28], elbowL: [1, -0.5, -0.1], palmL: { palm: [0, 1, 0], dir: [-0.6, 0, 0.8], curl: 0.3 } });
      s.tone = CHALK;
      // chasuble: rounded front panel with its embroidery
      const chas = (t: number): V3[] => range(9).map((i) => { const x = i / 4 - 1, w = 0.2 + 0.1 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62), y = 1.5 - t * 0.98; return [x * w * (t > 0.85 ? 1 - (t - 0.85) * 2.4 : 1), y + (t > 0.7 ? 0.12 * x * x * (t - 0.7) * 5 : 0), 0.13 + 0.09 * Math.sin(Math.min(1, t * 1.6) * 1.57) - 0.1 * x * x]; });
      s.sheet([0, 0.15, 0.3, 0.5, 0.7, 0.85, 1].map(chas), 0.035, { k: 0.012 });
      s.detail(() => {
        for (const x of [-0.055, 0.055]) s.tube([0.12, 0.3, 0.5, 0.7, 0.92].map((t): V3 => [x, 1.5 - t * 0.98, 0.16 + 0.09 * Math.sin(Math.min(1, t * 1.6) * 1.57)]), 0.007, { k: 0.004 });
        for (const f of [-1, 1]) for (const i of range(5)) { const y = 1.16 - i * 0.13; s.tube([[f * 0.09, y - 0.05, 0.245], [f * 0.13, y, 0.24], [f * 0.17, y - 0.02, 0.225], [f * 0.14, y - 0.05, 0.236]], 0.008, { k: 0.004 }); rosette(s, [0, y - 0.03, 0.25], 0.03); }
        s.tube(range(17).map((i): V3 => { const c = chas(1)[Math.min(8, i >> 1)], d = chas(1)[Math.min(8, (i + 1) >> 1)]; return add(lerp(c, d, 0.5), [0, 0.02, 0.02]); }), 0.009, { k: 0.004 });
      }, 0.014);
      s.ring(add(j.neck, [0, 0.0, 0.01]), 0.085, 0.022, [0, 1, 0.15], { k: 0.01 });
      s.piece(() => { for (const f of [-1, 1]) s.slab([0.17 + f * 0.085, 1.17, 0.3 - Math.abs(f) * 0.0], [0.17, 0.24, 0.03], 0.006, { ry: 14 - f * 14, rx: -14 }); }, 0.018);
      s.piece(() => { s.limb([-0.39, 0.98, 0.23], [-0.41, 1.5, 0.2], 0.012, 0.012, { m: '#3a2c22', k: 0 }); s.limb([-0.5, 1.38, 0.21], [-0.31, 1.385, 0.21], 0.012, 0.012, { m: '#3a2c22', k: 0 }); s.tube([[-0.405, 1.4, 0.225], [-0.4, 1.3, 0.235], [-0.4, 1.18, 0.23]], [0.014, 0.018, 0.01], GOLD); s.limb([-0.47, 1.39, 0.225], [-0.34, 1.39, 0.225], 0.008, 0.008, GOLD); }, 0.01);
    }, 0.034));
  });
}
/** saint in cassock and surplice, hands at the breast */
function jesuit(s: Sculpt) {
  s.at({ scale: 1.17 }, () => {
    s.stack([{ w: 0.72, d: 0.44, h: 0.08, m: CHALK }], 0);
    s.at({ pos: [0, 0.08, 0] }, () => s.piece(() => {
      const j = apostle(s, { tone: CHALK, hair: 'short', beard: 'short', side: 3, head: { yaw: -14, pitch: -4 }, footR: [-0.12, 0.07, 0.12], handR: [-0.02, 1.26, 0.23], elbowR: [-1, -0.6, 0], palmR: { palm: [0, 0, -1], dir: [0.8, 0.5, 0.1], curl: 0.3 }, handL: [0.24, 1.02, 0.26], elbowL: [1, -0.5, 0], fistL: true });
      s.tone = CHALK;
      mantle(s, [[[-0.2, 1.48, 0.04], [0, 1.42, 0.14], [0.2, 1.48, 0.04]], [[-0.28, 1.1, 0.1], [0, 1.06, 0.2], [0.28, 1.1, 0.1]], [[-0.3, 0.62, 0.12], [0, 0.58, 0.24], [0.3, 0.62, 0.12]]], { folds: 11, amp: 0.022 });
      s.ring(add(j.neck, [0, 0, 0.01]), 0.085, 0.022, [0, 1, 0.15], { k: 0.01 });
      for (const f of [-1, 1]) s.tube([add(j.neck, [f * 0.09, -0.02, 0.06]), [f * 0.1, 1.2, 0.2], [f * 0.1, 0.8, 0.25]], 0.028, { k: 0.01, squash: [[0, 0, 1], 0.5] });
    }, 0.034));
  });
}
/** Queen of the angels on the apex: crowned, the child on her arm */
function queen(s: Sculpt) {
  s.at({ scale: 1.5 }, () => {
    s.piece(() => {
      const j = human(s, { sex: 'f', dress: 'gown', tone: CHALK, hair: 'long', hat: 'crown', headScale: 1.06, side: -6, twist: 6, head: { yaw: -10, pitch: 6 }, footR: [-0.13, 0.07, 0.14], kneeR: [-0.1, 0, 1], handL: [0.2, 1.08, 0.24], elbowL: [1, -0.5, 0], palmL: { palm: [-0.2, 1, 0], dir: [-0.5, 0, 0.9], curl: 0.4 }, handR: [-0.34, 1.02, 0.24], elbowR: [-1, -0.4, 0] });
      s.focus(j.head, 0.18);
      s.tone = CHALK;
      mantle(s, [[[-0.2, 1.1, 0.08], [0, 1.02, 0.18], [0.22, 1.1, 0.08]], [[-0.28, 0.76, 0.14], [0, 0.66, 0.27], [0.3, 0.8, 0.14]], [[-0.3, 0.4, 0.14], [0, 0.3, 0.28], [0.32, 0.5, 0.14]]], { folds: 7, amp: 0.05 });
      for (const f of [-1, 1]) mantle(s, [[[f * 0.22, 1.46, -0.08], [f * 0.3, 1.38, 0], [f * 0.33, 1.26, 0.07]], [[f * 0.28, 0.8, -0.14], [f * 0.42, 0.76, -0.02], [f * 0.4, 0.8, 0.1]], [[f * 0.26, 0.1, -0.14], [f * 0.42, 0.08, -0.02], [f * 0.36, 0.12, 0.1]]], { folds: 5, amp: 0.05 });
    }, 0.036);
    s.at({ pos: [0.22, 0.94, 0.2], ry: -20, scale: 0.46 }, () => angel(s, { tone: CHALK, pelvis: [0, 0.46, 0], head: { yaw: -10, pitch: -4 }, footL: [0.14, 0.14, 0.3], footR: [-0.12, 0.1, 0.24], kneeL: [0.2, 0.6, 1], kneeR: [-0.2, 0.6, 1], handR: [-0.3, 1.0, 0.24], handL: [0.24, 0.84, 0.28] }));
  });
}
/** robed angel looking down from the roof, own right arm raised */
function choirAngelA(s: Sculpt) {
  s.at({ scale: 1.3 }, () => s.piece(() => {
    const j = apostle(s, { tone: CHALK, beard: undefined, hair: 'curly', girth: 0.94, side: 6, twist: 10, head: { yaw: -18, pitch: 8 }, hem: 0.2, handR: [-0.3, 1.74, 0.2], elbowR: [-0.9, -0.4, 0.2], palmR: { palm: [0.3, 0, 0.9], dir: [0.2, 1, 0], curl: 0.3 }, handL: [0.28, 1.0, 0.24], elbowL: [1, -0.2, -0.2], footL: [0.12, 0.07, -0.04], footR: [-0.14, 0.09, 0.2], kneeR: [-0.2, 0.1, 1] });
    s.tone = CHALK;
    mantle(s, [[[-0.18, 1.1, 0.08], [0, 1.04, 0.17], [0.2, 1.14, 0.08]], [[-0.27, 0.8, 0.16], [0, 0.72, 0.26], [0.28, 0.9, 0.12]], [[-0.3, 0.5, 0.18], [0, 0.44, 0.28], [0.3, 0.7, 0.12]]], { folds: 7, amp: 0.05 });
    mantle(s, [[[0.2, 1.3, 0.0], [0.28, 1.2, 0.08], [0.28, 1.06, 0.2]], [[0.28, 0.76, -0.08], [0.42, 0.72, 0.04], [0.36, 0.72, 0.18]], [[0.3, 0.3, -0.1], [0.48, 0.26, 0.02], [0.4, 0.3, 0.16]]], { folds: 4, amp: 0.05 });
    pinions(s, j, [[[-0.3, 0.3, -0.2], [-0.46, 0.1, -0.24], [-0.15, -1, -0.05]], [[0.3, 0.3, -0.2], [0.5, 0.12, -0.24], [0.2, -1, -0.05]]]);
  }, 0.036));
}
/** robed angel, hands before the breast */
function choirAngelB(s: Sculpt) {
  s.at({ scale: 1.3 }, () => s.piece(() => {
    const j = apostle(s, { tone: CHALK, beard: undefined, hair: 'long', girth: 0.94, side: -5, twist: -8, head: { yaw: 20, pitch: 10, tilt: 6 }, handR: [0.04, 1.24, 0.24], elbowR: [-1, -0.5, 0], palmR: { palm: [0, 0, -1], dir: [0.8, 0.5, 0.1], curl: 0.2 }, handL: [-0.02, 1.14, 0.26], elbowL: [1, -0.5, 0], palmL: { palm: [0, 0, -1], dir: [-0.8, 0.5, 0.1], curl: 0.2 }, footL: [0.14, 0.07, 0.16], kneeL: [0.2, 0, 1] });
    s.tone = CHALK;
    mantle(s, [[[-0.22, 1.06, 0.06], [0, 1.0, 0.17], [0.2, 1.06, 0.08]], [[-0.3, 0.78, 0.12], [0, 0.66, 0.27], [0.26, 0.74, 0.15]], [[-0.32, 0.56, 0.1], [0.02, 0.34, 0.28], [0.28, 0.34, 0.16]]], { folds: 7, amp: 0.05 });
    mantle(s, [[[-0.22, 1.42, -0.04], [-0.3, 1.32, 0.04], [-0.32, 1.18, 0.12]], [[-0.3, 0.8, -0.1], [-0.44, 0.76, 0.02], [-0.38, 0.78, 0.14]], [[-0.3, 0.24, -0.1], [-0.46, 0.2, 0.02], [-0.4, 0.26, 0.14]]], { folds: 4, amp: 0.05 });
    pinions(s, j, [[[-0.3, 0.34, -0.2], [-0.5, 0.2, -0.26], [-0.2, -1, -0.05]], [[0.28, 0.34, -0.22], [0.44, 0.18, -0.3], [0.15, -1, -0.1]]]);
  }, 0.036));
}
/** angel in armour with a gilt baton over the shoulder */
function choirAngelC(s: Sculpt) {
  s.at({ scale: 1.42 }, () => s.piece(() => {
    const j = human(s, { dress: 'cuirass', tone: CHALK, hair: 'curly', headScale: 1.06, side: 5, twist: 8, head: { yaw: 10, pitch: 8 }, footL: [0.16, 0.07, 0.14], kneeL: [0.2, 0, 1], footR: [-0.13, 0.07, -0.04], handR: [-0.24, 1.0, 0.26], elbowR: [-1, 0, -0.3], handL: [0.36, 1.34, 0.24], elbowL: [0.9, -0.6, 0], fistL: true });
    s.focus(j.head, 0.18);
    s.tone = CHALK;
    mantle(s, [[[-0.24, 1.46, 0.0], [-0.04, 1.36, 0.17], [0.14, 1.28, 0.18], [0.27, 1.14, 0.06]], [[-0.29, 1.3, 0.04], [-0.06, 1.2, 0.2], [0.12, 1.1, 0.22], [0.3, 0.96, 0.08]]], { folds: 5, amp: 0.03 });
    mantle(s, [[[-0.22, 1.46, -0.1], [0, 1.46, -0.16], [0.22, 1.46, -0.1]], [[-0.32, 0.9, -0.16], [0, 0.9, -0.24], [0.34, 0.9, -0.16]], [[-0.34, 0.26, -0.12], [0, 0.2, -0.24], [0.36, 0.26, -0.12]]], { folds: 7, amp: 0.05 });
    pinions(s, j, [[[-0.32, 0.26, -0.2], [-0.56, 0.02, -0.26], [-0.15, -1, -0.05]], [[0.3, 0.3, -0.24], [0.44, 0.1, -0.34], [0.15, -1, -0.1]]], 0.7);
    s.piece(() => { s.limb([0.3, 1.1, 0.27], [0.46, 1.78, 0.2], 0.018, 0.018, GOLD); s.ball([0.465, 1.8, 0.2], 0.034, GOLD); }, 0.014);
  }, 0.036));
}

type Place = ReturnType<typeof inChurch>;
const work = (church: string, id: string, name: string, about: string, at: Place, build: Work['build'], more: Partial<Work> = {}): Work => ({ id, name, about, place: church, series: church, photo: '', fixed: true, artist: '', year: '', ...at, build, ...more });
const franz = (id: string, name: string, about: string, x: number, y: number, z: number, ry: number, build: Work['build']) => work('Franziskanerkirche', `franz-${id}`, name, about, inChurch('franz', x, y, z, ry), build);

const hof = (id: string, name: string, about: string, at: Array<[number, number, number, number?]>, build: Work['build']) => work('Kirche am Hof', `hof-${id}`, name, about, inChurch('hof', ...at[0]), build, at.length > 1 ? { also: at.slice(1).map((p) => inChurch('hof', ...p)) } : {});

export default works(
  franz('dreifaltigkeit', 'Gottvater mit dem Dreifaltigkeitsschild', 'God the Father holds the shield of the Trinity on the gable.', 0, 30.95, -0.25, 0, trinity),
  franz('maria', 'Maria der Verkündigung', 'Mary on the left shoulder of the gable, facing Gabriel.', -3.55, 26.96, -0.35, 8, gableMary),
  franz('engel', 'Erzengel Gabriel', 'Gabriel with gilt lily and wings on the right shoulder of the gable.', 3.55, 26.96, -0.35, 10, gableAngel),
  franz('hieronymus', 'Heiliger Hieronymus', 'Saint Jerome with red hat, cross staff and lion over the portal.', 0.05, 8.25, 1.8, 0, jerome),
  franz('franziskus', 'Heiliger Franziskus', 'Saint Francis with the crucifix.', -3.75, 7.16, -0.12, 0, francis),
  franz('antonius', 'Heiliger Antonius', 'Saint Anthony with the Christ Child and a lily.', 3.75, 7.16, -0.12, 0, anthony),
  franz('kind-links', 'Kind mit Kreuz', 'Child with a gilt cross on the corner of the portal.', -2.75, 6.95, 1.85, -10, cornerChild(-1)),
  franz('kind-rechts', 'Kind', 'Child on the corner of the portal.', 2.75, 6.95, 1.85, 10, cornerChild(1)),
  hof('wappen', 'Wappen der Kaiserin Eleonora', 'Double eagle, garlands and cartouche of 1662 over the great window.', [[0, 18.2, 0]], arms),
  hof('schwert', 'Jüngling mit Schwert', 'Youth with a gilt sword in the upper niche.', [[0, 27.62, -0.42]], swordbearer),
  hof('ignatius', 'Heiliger Ignatius', 'Bald saint in a chasuble with crucifix and book, left niche.', [[-6.75, 11.2, -0.16]], ignatius),
  hof('jesuit', 'Heiliger in Chorrock', 'Saint in a niche of the terrace.', [[6.75, 11.2, -0.16], [9.16, 11.2, 3.9, -90], [-9.16, 11.2, 3.9, 90]], jesuit),
  hof('maria', 'Maria, Königin der Engel', 'Mary with the child on the apex of the gable.', [[0, 37.4, -0.3]], queen),
  hof('engel-a', 'Engel', 'Angel of the nine choirs with raised arm.', [[-3.5, 35, -0.5, 10], [7, 27.9, -0.7, -10], [9.5, 24.6, 4.6, -80]], choirAngelA),
  hof('engel-b', 'Engel', 'Angel of the nine choirs, hands at the breast.', [[3.5, 35, -0.5, -10], [-7, 27.9, -0.7, 10], [13, 23.4, 7.4, -6]], choirAngelB),
  hof('engel-c', 'Engel in Rüstung', 'Angel in armour on the left wing.', [[-13, 23.4, 7.4, 6], [-9.5, 24.6, 4.6, 80]], choirAngelC),
);

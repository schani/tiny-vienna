import { add, cross, len, lerp, mid, mul, norm, sub, type V3 } from '../lib/math.ts';
import { human, putto, type HumanOpt, type Joints } from '../lib/figure.ts';
import { drape, type DrapeOpt } from '../lib/drape.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { inChurch } from '../churchPlaces.ts';
import { plumes } from './saints.ts';
import { letter } from '../letters.ts';

const LEAD = '#3b3c41';

export const onPeter = (x: number, y: number, z: number, ry = 0) => inChurch('peter', x, y, z, ry);
const base = { place: 'Peterskirche', series: 'Peterskirche', photo: 'peterskirche', fixed: true, artist: 'Franz Kohl', year: '1751–1753' };
/** figures of the portal share one origin: middle of the porch, top of its cornice */
export const PORCH = onPeter(0, 8.2, 23);

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const head = (j: Joints, k = 1) => {
  const x = norm(cross(j.headUp, j.look));
  return (a: number, b: number, c: number): V3 => add(j.head, add(add(mul(x, a * k), mul(j.headUp, b * k)), mul(j.look, c * k)));
};

/** Robe over the lap and shins of a seated figure, hem at `hem`; `out` = how far it falls outside each leg (own right, own left). */
export function lap(s: Sculpt, j: Joints, o: DrapeOpt & { hem?: number; out?: [number, number]; sag?: number; w?: number } = {}) {
  const hem = o.hem ?? 0.05;
  const [oR, oL] = o.out ?? [0.1, 0.1];
  const w = o.w ?? 0.1;
  const leg = (k: V3, f: V3, sx: number, t: number): [V3, V3] => {
    const h = add(j.pelvis, [sx * 0.1, 0.02, 0.03]);
    const foot: V3 = [f[0], hem, f[2] + 0.05];
    if (t <= 1) return [lerp(h, k, t), norm(lerp([0, 1, 0.1], [0, 0.75, 0.7], t))];
    return [lerp(k, foot, t - 1), norm(lerp([0, 0.75, 0.7], [0, 0, 1], Math.min(1, (t - 1) * 2.5)))];
  };
  const rail = (t: number): V3[] => {
    const [r, nr] = leg(j.kneeR, j.footR, -1, t);
    const [l, nl] = leg(j.kneeL, j.footL, 1, t);
    const q = w * (t < 1 ? 1 : 1 + (t - 1) * 0.25);
    const down = Math.min(1, t);
    const m = add(mid(add(r, mul(nr, q)), add(l, mul(nl, q))), [0, -(o.sag ?? 0.05) * down * (t < 1.5 ? 1 : 0), -0.09 * down]);
    const side = (p: V3, sx: number, out: number): V3 => [p[0] + sx * (0.09 + out * down * 0.6), Math.max(hem, p[1] - 0.05 - out * down), p[2] - 0.03 - 0.05 * down];
    return [side(r, -1, oR * 1.4), add(r, add(mul(nr, q * 0.5), [-0.1, 0, 0])), add(r, mul(nr, q)), m, add(l, mul(nl, q)), add(l, add(mul(nl, q * 0.5), [0.1, 0, 0])), side(l, 1, oL * 1.4)];
  };
  // cloth over thighs and shins, folds running from each knee to the hem
  for (const [k, f, sx] of [[j.kneeR, j.footR, -1], [j.kneeL, j.footL, 1]] as Array<[V3, V3, number]>) {
    const h = add(j.pelvis, [sx * 0.09, 0.01, 0.02]), e: V3 = [f[0], hem + 0.06, f[2]];
    s.limb(h, k, 0.125, 0.092, { k: 0.05 });
    s.limb(k, e, 0.085, 0.1, { k: 0.05 });
    for (const u of [-1, -0.35, 0.4, 1]) {
      const q = add(e, [u * 0.13 - sx * 0.03, -0.05, 0.07 - Math.abs(u) * 0.05]);
      s.tube([add(k, [u * 0.03, 0.05, 0.05]), add(lerp(k, q, 0.5), [u * 0.02, -0.02, 0.05]), q], [0.012, 0.028, 0.036], { k: 0.03 });
    }
  }
  const [mk, mf] = [mid(j.kneeR, j.kneeL), mid(j.footR, j.footL)];
  s.limb(add(j.pelvis, [0, 0, 0.06]), add(mk, [0, -0.08, -0.08]), 0.12, 0.09, { k: 0.06 });
  s.limb(add(mk, [0, -0.1, -0.08]), [mf[0], hem + 0.08, mf[2] - 0.04], 0.09, 0.11, { k: 0.06 });
  return drape(s, [0.12, 0.5, 0.95, 1.2, 1.6, 2].map(rail), { folds: 9, amp: 0.035, top: 0.35, thick: 0.035, hem: 0.03, ...o });
}
/** gathers of a bodice from the shoulders and sides to the belt */
function gathers(s: Sculpt, j: Joints, waist: V3) {
  const side = norm(sub(j.shoulderL, j.shoulderR)), front = norm(cross(side, sub(j.chest, j.pelvis)));
  for (const [x0, y0, x1] of [[-0.13, 0.02, -0.05], [-0.09, -0.06, -0.02], [0.13, 0.02, 0.05], [0.09, -0.06, 0.02], [-0.14, -0.08, -0.09], [0.14, -0.08, 0.09]]) {
    const a = add(j.chest, add(mul(side, x0), add([0, y0, 0], mul(front, 0.1 - Math.abs(x0) * 0.25))));
    const b = add(waist, add(mul(side, x1), mul(front, 0.125 - Math.abs(x1) * 0.3)));
    s.tube([a, add(lerp(a, b, 0.5), mul(front, 0.012)), b], [0.008, 0.015, 0.01], { k: 0.02 });
  }
}
/** short sleeve ending in a turned cuff */
function cuff(s: Sculpt, a: V3, b: V3, t: number, r = 0.084) {
  s.limb(lerp(a, b, t * 0.45), lerp(a, b, t), r * 0.92, r * 1.12, { k: 0.02, wrinkle: { n: 3, amp: 0.008 } });
  s.ring(lerp(a, b, t), r * 1.0, 0.018, norm(sub(b, a)), { k: 0.008 });
}
/** knotted scarf at the breast */
function knot(s: Sculpt, p: V3, r = 0.03) {
  s.ball(p, r, { k: 0.01 });
  for (const [x, y, l] of [[-0.6, -1, 0.13], [0.35, -1, 0.17], [1, 0.25, 0.07], [-1, 0.3, 0.07]]) {
    const d = norm([x, y, 0.15]);
    s.tube([p, add(p, mul(d, l * 0.6)), add(p, add(mul(d, l), [0, 0, 0.01]))], [r * 0.4, r * 0.75, r * 0.5], { k: 0.008, squash: [[0, 0, 1], 0.55] });
  }
}
/** naked child with feathered wings; spread = angle of the wings from the back in degrees */
export function angel(s: Sculpt, o: HumanOpt, wings: Array<[V3, V3, V3]> = []) {
  const j = putto(s, { wings: false, girth: 1.2, headScale: 1.04, locks: { vol: 1.2 }, ...o });
  for (const [a, b, d] of wings) s.piece(() => plumes(s, [add(j.chest, mul(norm(sub(a, j.chest)), 0.07)), a, b], d, norm(add(sub(b, a), mul(d, 0.6))), 0.3, { n: 6, r: 0.04 }), 0.02);
  return j;
}
/** cloth round the hips of a child */
export const cloth = (s: Sculpt, j: Joints, rails: V3[][], o: DrapeOpt = {}) => drape(s, rails.map((r) => r.map((p) => add(j.pelvis, p))), { folds: 6, amp: 0.025, thick: 0.03, top: 0.5, ...o });

function chalice(s: Sculpt, foot: V3, axis: V3, h: number, ry = 0) {
  const u = norm(axis);
  s.at({ pos: foot, rz: (-Math.asin(u[0]) * 180) / Math.PI, rx: (Math.asin(u[2]) * 180) / Math.PI, ry, scale: h }, () => {
    s.lathe([[0.2, 0], [0.21, 0.02], [0.2, 0.05], [0.15, 0.08], [0.07, 0.13], [0.045, 0.2], [0.045, 0.3], [0.05, 0.36], [0.075, 0.4], [0.08, 0.43], [0.05, 0.47], [0.05, 0.5], [0.1, 0.54], [0.125, 0.62], [0.12, 0.64], [0.13, 0.66], [0.14, 0.8], [0.15, 0.83], [0.24, 0.85], [0.24, 0.875], [0, 0.875]], 'gold', 28);
    for (const i of range(8)) { const a = (i / 8) * 6.2832; s.ball([Math.sin(a) * 0.125, 0.72, Math.cos(a) * 0.125], 0.028, { m: 'gold', k: 0 }); }
    s.drum([0, 0.96, -0.02], [0, 0.96, 0.02], 0.135, { m: 'gold' });
    letter(s, 'IHS', [0, 0.95, 0.021], 0.085, undefined, 'gold', { depth: 0.012, fat: 0.02 });
    s.block([0, 1.02, 0.026], [0.014, 0.05, 0.012], 'gold');
  });
}

function faith(s: Sculpt) {
  s.tone = LEAD;
  s.nearTris = 26000;
  s.farTris = 1300;
  s.at({ pos: [0.02, 4.42, -1.62], scale: 1.42 }, () => {
    s.stack([{ w: 0.84, d: 0.62, h: 0.09, m: '#d6d2ca' }], -0.01, 0.02, 0.06);
    s.at({ pos: [0, 0.08, 0] }, () => s.piece(() => {
      s.ell([0.02, 0.26, -0.14], [0.3, 0.26, 0.24]);
      const j = human(s, {
        female: true, hair: 'none', headScale: 1.06, pelvis: [0.03, 0.6, -0.1], lean: -5, side: 6, twist: -6, head: { yaw: -68, pitch: -3, tilt: 2 }, level: 0.7,
        kneeR: [-0.55, 0.5, 1], footR: [0.02, 0.1, 0.4], kneeL: [0.35, 0.4, 1], footL: [0.32, 0.1, 0.2],
        handR: [-0.45, 1.24, 0.14], elbowR: [-0.7, -0.75, -0.1], holdR: [0.1, 1, 0.04], gripRadius: 0.026,
        handL: [0.46, 0.5, 0.02], elbowL: [0.4, 0, -1], palmL: { palm: [0.1, -1, 0.1], dir: [0.7, -0.3, 0.5], curl: 0.5, spread: 0.3 },
      });
      cuff(s, j.shoulderL, j.elbowL, 0.95);
      s.limb(lerp(j.shoulderR, j.elbowR, 0.4), lerp(j.elbowR, j.handR, 0.25), 0.07, 0.085, { k: 0.02, wrinkle: { n: 5, amp: 0.01 } });
      // sleeve hanging from the raised arm
      drape(s, [[lerp(j.shoulderR, j.elbowR, 0.5), j.elbowR, lerp(j.elbowR, j.handR, 0.4)], [0, 0.5, 1].map((t): V3 => add(lerp(lerp(j.shoulderR, j.elbowR, 0.6), lerp(j.elbowR, j.handR, 0.25), t), [0.04, -0.14, 0])), [0, 0.5, 1].map((t): V3 => add(lerp(lerp(j.shoulderR, j.elbowR, 0.8), j.elbowR, t), [0.08, -0.34 + t * 0.06, 0.02]))], { folds: 3, amp: 0.02, thick: 0.028 });
      lap(s, j, { hem: 0.03, out: [0.12, 0.03], folds: 9, amp: 0.04, drift: 1.2, sag: 0.08 });
      // mantle gathered over the hips, its end falling at her right
      drape(s, [[[-0.2, 0.74, 0.0], [-0.08, 0.72, 0.09], [0.08, 0.7, 0.1], [0.24, 0.66, 0.02]], [[-0.34, 0.66, 0.1], [-0.12, 0.7, 0.24], [0.1, 0.66, 0.24], [0.33, 0.56, 0.08]], [[-0.46, 0.5, 0.16], [-0.26, 0.64, 0.36], [0.02, 0.56, 0.36], [0.3, 0.52, 0.24]]], { folds: 6, amp: 0.028, thick: 0.03, top: 0.8 });
      drape(s, [[[-0.2, 0.72, -0.08], [-0.34, 0.64, 0.06], [-0.4, 0.58, 0.2]], [[-0.36, 0.44, -0.12], [-0.5, 0.42, 0.04], [-0.5, 0.42, 0.2]], [[-0.42, 0.16, -0.12], [-0.56, 0.12, 0.04], [-0.5, 0.14, 0.22]]], { folds: 4, amp: 0.045, thick: 0.03 });
      // veil: over the crown, framing the face, down to the shoulders
      const H = head(j, 1.06);
      const arc = (y: number, rx: number, rz: number, open: number, dz = 0, dx = 0): V3[] => range(9).map((i) => { const a = ((i / 8) * 2 - 1) * (180 - open) * (Math.PI / 180); return H(dx - Math.sin(a) * rx, y, dz - Math.cos(a) * rz); });
      s.detail(() => drape(s, [arc(0.165, 0.03, 0.05, 20, -0.01), arc(0.13, 0.085, 0.1, 45, -0.012), arc(0.05, 0.112, 0.125, 72, -0.012), arc(-0.06, 0.11, 0.13, 82, -0.02), arc(-0.16, 0.13, 0.13, 75, -0.03)], { folds: 7, amp: 0.012, top: 0.1, thick: 0.02 }), 0.022);
      const sh = (y: number, w: number, z: number): V3[] => range(9).map((i) => { const a = ((i / 8) * 2 - 1) * 2.35; return add(j.neck, [-Math.sin(a) * w, y - 0.03 * (1 - Math.cos(a)) * 0, -Math.cos(a) * z]); });
      drape(s, [arc(-0.12, 0.115, 0.13, 78, -0.03), sh(-0.02, 0.17, 0.13), sh(-0.12, 0.22, 0.16), sh(-0.3, 0.2, 0.2)], { folds: 7, amp: 0.02, top: 0.4, thick: 0.026 });
      for (const f of [-1, 1]) s.tube([add(j.neck, [f * 0.13, 0.02, 0.04]), add(j.neck, [f * 0.09, -0.06, 0.12]), add(j.chest, [0, 0.06, 0.135])], [0.03, 0.034, 0.024], { k: 0.02 });
      knot(s, add(j.chest, [0, 0.05, 0.15]), 0.03);
      gathers(s, j, add(j.pelvis, [0.02, 0.17, 0]));
      s.ring(add(j.pelvis, [0.02, 0.17, 0.0]), 0.128, 0.018, [0.05, 1, 0], { k: 0.012 });
      s.focus(j.head, 0.2);
      s.detail(() => chalice(s, add(j.gripR, [-0.02, -0.2, -0.01]), [0.12, 1, 0.05], 0.54), 0.01);
      s.at({ pos: add(j.gripL, [0.0, -0.44, 0.02]), ry: 8, rz: -4, rx: -8 }, () => s.detail(() => {
        for (const [x, z, t] of [[-0.05, -0.05, []], [0.1, 0.02, ['IV', 'V', 'VI']]] as Array<[number, number, string[]]>) {
          s.slab([x, 0.13, z], [0.2, 0.44, 0.045], 0.01, { m: 'gold' });
          s.drum([x, 0.35, z - 0.0225], [x, 0.35, z + 0.0225], 0.1, { m: 'gold', k: 0 });
          t.forEach((q, i) => letter(s, q, [x, 0.36 - i * 0.12, z + 0.024], 0.085, undefined, '#8f6216', { fat: 0.02 }));
        }
      }, 0.012));
    }, 0.036));
  });
}

/** children round Faith's block */
function faithPutti(s: Sculpt) {
  s.tone = LEAD;
  s.nearTris = 30000;
  s.farTris = 1400;
  // book and holy-water bucket, own left hand on the block
  s.at({ pos: [-1.33, 3.3, -1.15], ry: 12, scale: 0.86 }, () => {
    const j = angel(s, {
      pelvis: [0, 0.72, 0], lean: 4, side: 3, head: { yaw: 38, pitch: -14 }, footR: [-0.16, 0.07, -0.05], footL: [0.06, 0.2, 0.18], kneeL: [0.1, 0.4, 1], level: 0.5,
      handL: [0.52, 1.13, 0.14], elbowL: [0.4, -1, 0.2], palmL: { palm: [0, -1, 0.2], dir: [1, -0.1, 0.1], curl: 0.4 }, handR: [0.06, 1.05, 0.26], elbowR: [-1, -0.4, 0.3], palmR: { palm: [0, 0.4, -1], dir: [1, 0.1, 0.2], curl: 0.4 },
    }, [[[-0.22, 1.32, -0.2], [-0.48, 1.22, -0.26], [-0.25, -1, -0.1]], [[0.16, 1.32, -0.26], [0.3, 1.2, -0.42], [0.1, -1, -0.2]]]);
    cloth(s, j, [[[-0.16, 0.06, -0.02], [-0.06, 0.02, 0.14], [0.08, 0.02, 0.14], [0.17, 0.06, -0.02]], [[-0.22, -0.08, 0], [-0.08, -0.1, 0.17], [0.1, -0.06, 0.18], [0.22, -0.06, 0]], [[-0.26, -0.24, -0.04], [-0.12, -0.24, 0.16], [0.08, -0.16, 0.22], [0.26, -0.22, -0.02]]]);
    drape(s, [[[0.14, 0.8, -0.1], [0.2, 0.82, 0], [0.24, 0.82, 0.08]], [[0.2, 0.55, -0.14], [0.28, 0.55, -0.02], [0.32, 0.56, 0.06]], [[0.22, 0.28, -0.16], [0.34, 0.24, -0.04], [0.36, 0.3, 0.06]]], { folds: 3, amp: 0.035, thick: 0.028 });
    s.at({ pos: add(j.chest, [0.02, 0.0, 0.2]), rz: -22, rx: -30, ry: -8 }, () => {
      s.slab([0, 0, 0], [0.34, 0.24, 0.07], 0.012, { m: 'gold' });
      s.block([0, 0, 0.036], [0.31, 0.21, 0.008], '#f0c65a');
      s.block([0, 0, 0.044], [0.02, 0.13, 0.012], '#a87d1a');
      s.block([0, 0.025, 0.044], [0.09, 0.02, 0.012], '#a87d1a');
    });
  });
  s.at({ pos: [-0.66, 3.98, -1.0], scale: 1.05 }, () => {
    s.lathe([[0.07, 0], [0.075, 0.015], [0.045, 0.045], [0.05, 0.06], [0.12, 0.12], [0.15, 0.18], [0.14, 0.23], [0.1, 0.27], [0.11, 0.3], [0.13, 0.31], [0.13, 0.325], [0, 0.31]], 'gold', 24);
    s.piece(() => {
      s.limb([0, 0.28, 0], [0.19, 0.47, 0.06], 0.013, 0.02, { m: 'gold', k: 0 });
      s.ring([0, 0.31, 0], 0.13, 0.009, [0, 1, 0], { m: 'gold', k: 0 });
      s.tube(range(9).map((i): V3 => [Math.cos((i / 8) * Math.PI) * 0.13, 0.31 + Math.sin((i / 8) * Math.PI) * 0.1, -0.02]), 0.008, { m: 'gold', k: 0 });
    }, 0.02);
  });
  // child looking up behind, with the oil lamp
  s.at({ pos: [-0.98, 3.78, -1.95], ry: 28, scale: 0.86 }, () => {
    const j = angel(s, { pelvis: [0, 0.66, 0], lean: 6, head: { yaw: 14, pitch: -22 }, handL: [0.32, 1.12, 0.3], elbowL: [0.4, -1, 0.1], handR: [0.02, 1.0, 0.3], elbowR: [-1, -0.5, 0.2] });
    s.at({ pos: add(j.gripL, [0.02, -0.02, 0.1]) }, () => s.lathe([[0.07, -0.13], [0.075, -0.11], [0.03, -0.08], [0.025, -0.03], [0.05, 0], [0.11, 0.04], [0.15, 0.09], [0.16, 0.12], [0.13, 0.13], [0, 0.1]], 'gold', 22));
  });
  // censer
  s.at({ pos: [1.33, 3.3, -1.15], ry: -14, scale: 0.86 }, () => {
    const j = angel(s, {
      pelvis: [0, 0.74, 0], lean: 8, side: 2, head: { yaw: 14, pitch: 32, tilt: 6 }, footR: [-0.1, 0.09, 0.1], footL: [0.16, 0.07, -0.08], kneeR: [-0.1, 0.3, 1], level: 0.5,
      handR: [-0.54, 1.08, 0.18], elbowR: [-0.4, -1, 0.1], palmR: { palm: [0, -1, 0.2], dir: [-1, -0.1, 0.1], curl: 0.5 }, handL: [0.02, 1.12, 0.3], elbowL: [1, -0.6, 0.1], fistL: true,
    }, [[[0.24, 1.3, -0.2], [0.42, 1.12, -0.26], [0.25, -1, -0.1]], [[-0.18, 1.3, -0.26], [-0.32, 1.16, -0.4], [-0.1, -1, -0.2]]]);
    cloth(s, j, [[[-0.17, 0.06, -0.04], [-0.06, 0.0, 0.13], [0.08, 0.02, 0.13], [0.17, 0.06, -0.02]], [[-0.24, -0.1, -0.02], [-0.08, -0.12, 0.17], [0.1, -0.08, 0.16], [0.2, -0.08, 0]]]);
    drape(s, [[[-0.24, 0.98, -0.12], [-0.28, 0.98, 0], [-0.3, 0.98, 0.1]], [[-0.26, 0.6, -0.16], [-0.34, 0.6, -0.02], [-0.36, 0.62, 0.08]], [[-0.24, 0.24, -0.16], [-0.36, 0.2, -0.02], [-0.36, 0.26, 0.1]]], { folds: 3, amp: 0.035, thick: 0.028 });
  });
  s.at({ pos: [0.62, 3.8, -0.95] }, () => {
    s.lathe([[0.06, 0], [0.07, 0.015], [0.04, 0.05], [0.05, 0.07], [0.12, 0.12], [0.145, 0.18], [0.13, 0.22], [0.15, 0.24], [0.15, 0.26], [0.13, 0.28], [0.125, 0.33], [0.13, 0.35], [0.1, 0.42], [0.05, 0.47], [0.03, 0.49], [0.035, 0.52], [0, 0.55]], 'gold', 26);
    for (const k of [0, 1]) for (const i of range(9)) { const a = ((i + k / 2) / 9) * 6.2832; s.ball([Math.sin(a) * (0.128 - k * 0.018), 0.31 + k * 0.08, Math.cos(a) * (0.128 - k * 0.018)], 0.013, { m: '#4a3208', k: 0 }); }
    s.piece(() => {
      for (const [x, z] of [[-0.14, 0.04], [0.13, 0.08], [0.1, -0.1]]) for (const i of range(16)) { const u = i / 15; s.ball([x + (0.32 - x) * u, 0.25 + 0.42 * u, z * (1 - u) + 0.02], 0.012, { k: 0 }); }
      for (const i of range(26)) { const u = i / 25; s.ball([0.32 - 0.1 * Math.sin(u * Math.PI) - 0.06 * u, 0.67 - Math.sin(u * Math.PI) * 0.62, 0.12], 0.012, { k: 0 }); }
    }, 0.014);
  });
}

function hope(s: Sculpt) {
  s.tone = LEAD;
  s.nearTris = 30000;
  s.farTris = 1400;
  s.at({ pos: [-2.62, 0.03, 0.62], ry: -10, scale: 1.34 }, () => s.piece(() => {
    s.ell([0, 0.22, -0.16], [0.34, 0.3, 0.26]);
    const j = human(s, {
      female: true, hair: 'bun', headScale: 1.05, pelvis: [0, 0.6, -0.12], lean: 5, side: -7, twist: 14, head: { yaw: 46, pitch: -24, tilt: 4 }, level: 0.7,
      kneeR: [-0.8, 0.3, 0.8], footR: [-0.26, 0.09, 0.14], kneeL: [0.12, 0.6, 1], footL: [0.12, 0.09, 0.4],
      handR: [0.35, 0.665, 0.47], elbowR: [-0.6, -0.8, 0.1], palmR: { palm: [0.1, -1, 0.2], dir: [1, 0.1, 0.35], curl: 0.45, spread: 0.6 },
      handL: [0.12, 1.06, 0.24], elbowL: [1, 0.3, 0.3], palmL: { palm: [-0.3, 0, -1], dir: [-0.8, -0.55, 0.25], curl: 0.25, spread: 0.7 },
    });
    cuff(s, j.shoulderR, j.elbowR, 0.82);
    cuff(s, j.shoulderL, j.elbowL, 0.8);
    lap(s, j, { hem: 0.02, out: [0.0, 0.1], folds: 9, amp: 0.04, drift: -1.2, sag: 0.08 });
    drape(s, [[[-0.22, 0.72, 0.02], [-0.06, 0.7, 0.1], [0.1, 0.7, 0.1], [0.26, 0.7, 0]], [[-0.34, 0.62, 0.08], [-0.16, 0.64, 0.22], [0.06, 0.72, 0.24], [0.28, 0.62, 0.08]], [[-0.44, 0.5, 0.18], [-0.16, 0.5, 0.33], [0.12, 0.66, 0.38], [0.3, 0.46, 0.2]]], { folds: 6, amp: 0.03, thick: 0.03, top: 0.8 });
    drape(s, [[[0.16, 0.7, -0.04], [0.23, 0.66, 0.08], [0.24, 0.62, 0.22]], [[0.22, 0.4, -0.06], [0.32, 0.38, 0.08], [0.3, 0.36, 0.26]], [[0.32, 0.05, -0.04], [0.46, 0.04, 0.1], [0.4, 0.04, 0.32]]], { folds: 4, amp: 0.045, thick: 0.03 });
    gathers(s, j, add(j.pelvis, [-0.01, 0.17, 0.02]));
    s.ring(add(j.pelvis, [-0.01, 0.17, 0.01]), 0.128, 0.016, [-0.05, 1, 0.1], { k: 0.012 });
    // wide neckline with its bow
    s.tube([add(j.shoulderR, [0.03, 0.05, 0.04]), add(j.chest, [-0.09, 0.09, 0.135]), add(j.chest, [0.03, 0.03, 0.175]), add(j.chest, [0.12, 0.1, 0.125]), add(j.shoulderL, [-0.03, 0.06, 0.03])], 0.018, { k: 0.01 });
    knot(s, add(j.chest, [0.03, 0.02, 0.185]), 0.028);
    const H = head(j, 1.05);
    s.detail(() => {
      for (const [x, y, q] of [[0, 0.135, 0.032], [0.026, 0.142, 0.024], [-0.024, 0.14, 0.022]]) s.ball(H(x, y, 0.0), q, { k: 0.008 });
      for (const i of range(3)) s.ball(H((i - 1) * 0.04, -0.03 - Math.abs(i - 1) * 0.03, -0.15), 0.036, { k: 0.01 });
      for (const f of [-1, 1]) s.tube([H(f * 0.075, -0.05, -0.06), H(f * 0.08, -0.12, -0.03), H(f * 0.07, -0.17, 0.0)], [0.02, 0.018, 0.01], { k: 0.006 });
    }, 0.012);
    s.focus(j.head, 0.2);
    // sandals' straps
    s.tube([[0.07, 0.1, 0.5], [0.12, 0.115, 0.52], [0.17, 0.1, 0.5]], 0.008, { k: 0.004 });
    // anchor: the stock's ring in her hand, the flukes on the cornice
    s.piece(() => {
      const g = { m: 'gold', k: 0.006 };
      const top: V3 = [0.37, 0.6, 0.5];
      const foot: V3 = [0.2, -0.0, 0.62];
      const dir = norm(sub(top, foot));
      s.limb(foot, lerp(foot, top, 0.93), 0.036, 0.022, { ...g, squash: [[0, 0, 1], 0.6] });
      s.ring(top, 0.036, 0.018, [0, 0.2, 1], g);
      s.ring(add(top, [0, 0.05, 0]), 0.034, 0.011, [1, 0.3, 0.2], g);
      const a = range(13).map((i): V3 => { const u = i / 12 - 0.5; return add(foot, [u * 0.98 * dir[1], 0.42 * u * u + u * 0.17, -0.03 * Math.abs(u)]); });
      s.tube(a, a.map((_, i) => 0.04 - 0.02 * Math.abs(i / 6 - 1)), { ...g, squash: [[0, 0, 1], 0.6] });
      s.ell(add(foot, [0, 0, 0]), [0.07, 0.055, 0.03], g);
      for (const f of [0, 12]) {
        const e = a[f], sg = f ? 1 : -1;
        s.tube([add(e, [sg * 0.02, 0.09, 0]), add(e, [-sg * 0.01, 0.02, 0]), add(e, [sg * 0.02, -0.075, 0])], [0.006, 0.034, 0.006], { ...g, squash: [[0, 0, 1], 0.6] });
        s.tube([add(e, [-sg * 0.1, 0.07, 0]), e, add(e, [sg * 0.03, 0.02, 0])], [0.008, 0.03, 0.02], { ...g, squash: [[0, 0, 1], 0.6] });
      }
    }, 0.018);
  }, 0.036));
  // child on the flank with a gilt shell of feathers
  s.at({ pos: [-3.98, -0.62, -0.75], ry: -62, scale: 0.86 }, () => {
    const j = angel(s, { pelvis: [0, 0.7, 0], lean: 10, head: { yaw: -8, pitch: 14 }, footL: [0.14, 0.25, 0.2], footR: [-0.12, 0.12, 0.24], kneeL: [0.2, 0.6, 1], kneeR: [-0.2, 0.6, 1], handL: [0.34, 1.32, 0.12], elbowL: [0.8, -0.6, -0.1], fistL: true, handR: [-0.3, 0.86, 0.3] });
    cloth(s, j, [[[-0.17, 0.1, -0.06], [-0.05, 0.08, 0.12], [0.08, 0.08, 0.12], [0.18, 0.1, -0.06]], [[-0.24, -0.04, 0.04], [-0.08, 0, 0.26], [0.1, 0.02, 0.26], [0.24, -0.04, 0.04]]]);
    s.at({ pos: j.gripL, rz: -8 }, () => {
      for (const i of range(7)) { const a = ((i - 3) / 3) * 0.75; s.tube([[0, -0.12, 0], [Math.sin(a) * 0.12, 0.1, 0.01], [Math.sin(a) * 0.24, 0.27 - Math.abs(a) * 0.06, 0.02], [Math.sin(a) * 0.31, 0.27 - Math.abs(a) * 0.12, 0.06]], [0.012, 0.022, 0.028, 0.016], { m: 'gold', k: 0.004 }); }
      s.ball([0, -0.13, 0], 0.03, { m: 'gold', k: 0.01 });
    });
  });
}

function charity(s: Sculpt) {
  s.tone = LEAD;
  s.nearTris = 34000;
  s.farTris = 1600;
  s.at({ pos: [2.2, 0.03, 0.62], ry: 8, scale: 1.3 }, () => s.piece(() => {
    s.ell([0, 0.2, -0.14], [0.3, 0.34, 0.24]);
    const j = human(s, {
      female: true, hair: 'curly', headScale: 1.05, pelvis: [0, 0.57, -0.1], lean: 10, side: -3, twist: -8, head: { yaw: -6, pitch: 22, tilt: -14 }, level: 0.5,
      kneeR: [0.15, 0.75, 1], footR: [0.42, 0.14, 0.16], kneeL: [0.75, 0.55, 0.75], footL: [0.5, 0.05, 0.38],
      handR: [-0.2, 0.74, 0.5], elbowR: [-1, -0.45, 0.1], palmR: { palm: [0.4, 0.2, -0.9], dir: [0.85, 0.45, 0.2], curl: 0.35, spread: 0.4 },
      handL: [-0.12, 0.86, 0.5], elbowL: [0.9, -0.5, 0.1], palmL: { palm: [0, 0.6, -0.8], dir: [-0.9, -0.1, 0.3], curl: 0.3, spread: 0.4 },
    });
    cuff(s, j.shoulderR, j.elbowR, 0.8);
    cuff(s, j.shoulderL, j.elbowL, 0.75);
    lap(s, j, { hem: 0.16, out: [0.04, 0.04], folds: 9, amp: 0.045, drift: 1.6, sag: 0.08 });
    gathers(s, j, add(j.pelvis, [0, 0.17, 0.03]));
    // long end of the mantle falling between the torus and her feet
    drape(s, [[[-0.3, 0.58, 0.2], [-0.16, 0.6, 0.34], [0.02, 0.6, 0.42]], [[-0.18, 0.36, 0.3], [-0.02, 0.36, 0.42], [0.16, 0.36, 0.46]], [[0.0, 0.18, 0.36], [0.12, 0.16, 0.46], [0.28, 0.18, 0.48]], [[0.16, 0.02, 0.42], [0.24, 0.0, 0.5], [0.36, 0.02, 0.5]]], { folds: 4, amp: 0.045, thick: 0.03, top: 0.6 });
    s.tube([add(j.shoulderR, [0.03, 0.05, 0.04]), add(j.chest, [-0.08, 0.1, 0.135]), add(j.chest, [0.04, 0.05, 0.165]), add(j.shoulderL, [-0.03, 0.06, 0.03])], 0.018, { k: 0.01 });
    for (const [y, dz] of [[0.075, 0.42], [0.1, 0.36]]) s.tube([[0.45, y, dz], [0.51, y + 0.03, dz + 0.02], [0.57, y, dz]], 0.008, { k: 0.004 });
    s.focus(j.head, 0.2);
    s.at({ pos: [-0.2, 0.38, 0.32], ry: 6, scale: 0.6 }, () => {
      const c = putto(s, { wings: false, girth: 1.16, headScale: 1, hair: 'curly', pelvis: [-0.04, 0.52, 0], lean: -2, side: -5, head: { yaw: 34, pitch: -26, tilt: -8 }, footL: [-0.04, 0.12, 0.26], footR: [-0.26, 0.06, 0.16], kneeL: [0.2, 0.3, 1], kneeR: [-0.3, 0.3, 1], handL: [-0.02, 0.9, 0.28], handR: [0.1, 0.8, 0.28], elbowL: [1, -0.4, 0.2], elbowR: [-1, -0.4, 0.2] });
      s.focus(c.head, 0.3);
    });
  }, 0.036));
  // two boys on the flank
  s.at({ pos: [3.12, -0.02, -0.2], ry: 36, scale: 0.86 }, () => {
    const j = angel(s, { pelvis: [0, 0.36, -0.06], lean: 12, head: { yaw: 40, pitch: -4 }, footL: [0.16, 0.08, 0.2], footR: [-0.14, 0.08, 0.22], kneeL: [0.3, 0.6, 1], kneeR: [-0.2, 0.6, 1], handR: [-0.3, 0.76, 0.24], elbowR: [-0.8, -0.6, 0], handL: [0.42, 0.68, 0.24], elbowL: [0.6, -0.8, 0], palmL: { palm: [0, 0.3, 1], dir: [0.6, 0.8, 0], curl: 0.2 } });
    cloth(s, j, [[[-0.17, 0.08, -0.04], [-0.05, 0.04, 0.13], [0.08, 0.04, 0.13], [0.18, 0.08, -0.04]], [[-0.24, -0.08, 0], [-0.08, -0.08, 0.2], [0.1, -0.08, 0.2], [0.24, -0.08, 0]], [[-0.26, -0.3, 0], [-0.1, -0.3, 0.2], [0.12, -0.3, 0.2], [0.26, -0.3, 0]]]);
  });
  s.at({ pos: [4.05, -0.58, -1.05], ry: 74, scale: 0.92 }, () => {
    const j = angel(s, { pelvis: [0, 0.68, 0], lean: -4, side: 6, head: { yaw: -20, pitch: 8 }, footL: [0.14, 0.12, 0.26], footR: [-0.16, 0.3, 0.2], kneeL: [0.2, 0.7, 1], kneeR: [-0.2, 0.7, 1], handL: [0.36, 0.86, 0.06], elbowL: [1, 0, -0.5], handR: [-0.12, 0.98, 0.3], fistR: true });
    cloth(s, j, [[[-0.17, 0.1, -0.06], [-0.05, 0.08, 0.12], [0.08, 0.08, 0.12], [0.18, 0.1, -0.06]], [[-0.24, -0.04, 0.04], [-0.08, 0, 0.26], [0.1, 0.02, 0.26], [0.24, -0.04, 0.04]]]);
  });
}

function key(s: Sculpt, bow: V3, bit: V3, side: V3, seed = 1) {
  const d = norm(sub(bit, bow));
  const x = norm(sub(side, mul(d, side[0] * d[0] + side[1] * d[1] + side[2] * d[2])));
  const L = len(sub(bit, bow));
  const at = (u: number, v: number, w = 0): V3 => add(add(bow, add(mul(d, u), mul(x, v))), mul(cross(x, d), w));
  const g = { m: 'gold', k: 0.004 };
  s.limb(at(0.08, 0), at(L, 0), 0.017, 0.015, g);
  for (const [u, r] of [[0.09, 0.03], [0.13, 0.024], [0.17, 0.034], [L - 0.17, 0.024], [L - 0.02, 0.024], [L + 0.02, 0.016]]) s.ball(at(u, 0), r, g);
  // scrolled bow
  for (const f of [-1, 1]) s.tube([at(0.07, 0), at(0.05, f * 0.06), at(-0.01, f * 0.085), at(-0.07, f * 0.06), at(-0.08, f * 0.02), at(-0.045, f * 0.018)], [0.018, 0.019, 0.019, 0.017, 0.014, 0.01], g);
  s.ball(at(-0.085, 0), 0.024, g);
  // bit with its pierced cross
  s.slab(at(L - 0.09, seed * 0.075), [0.12, 0.14, 0.03], 0.006, { ...g, basis: [x, d, cross(x, d)] });
  s.slab(at(L - 0.09, seed * 0.085), [0.022, 0.09, 0.06], 0.002, { basis: [x, d, cross(x, d)], cut: true, k: 0 });
  s.slab(at(L - 0.09, seed * 0.085), [0.07, 0.022, 0.06], 0.002, { basis: [x, d, cross(x, d)], cut: true, k: 0 });
}

function tiara(s: Sculpt) {
  s.tone = LEAD;
  s.nearTris = 34000;
  s.farTris = 1600;
  const Y = 1.1; // top of the gable
  const Z = 1.2;
  s.at({ pos: [-0.04, Y + 0.6, Z - 0.02], ry: 4, rz: 2 }, () => {
    const body: Array<[number, number]> = [[0.13, 0], [0.165, 0.005], [0.172, 0.03], [0.165, 0.05], [0.18, 0.06], [0.2, 0.14], [0.21, 0.15], [0.21, 0.18], [0.202, 0.19], [0.21, 0.27], [0.215, 0.285], [0.213, 0.315], [0.203, 0.325], [0.19, 0.39], [0.155, 0.45], [0.105, 0.49], [0.05, 0.508], [0, 0.512]];
    s.lathe(body, 'gold', 36);
    s.lathe([[0.03, 0.505], [0.045, 0.53], [0.045, 0.55], [0.03, 0.575], [0, 0.585]], 'gold', 14);
    s.block([0, 0.67, 0], [0.026, 0.2, 0.022], 'gold');
    s.block([0, 0.69, 0], [0.13, 0.026, 0.022], 'gold');
    for (const [x, y] of [[0, 0.775], [-0.07, 0.69], [0.07, 0.69]]) s.ball([x, y, 0], 0.02, { m: 'gold', k: 0 });
    // leaves and jewels of the three crowns
    s.piece(() => {
      for (const [y, r, n] of [[0.075, 0.187, 12], [0.205, 0.207, 12], [0.345, 0.2, 12]] as Array<[number, number, number]>) for (const i of range(n)) {
        const a = (i / n) * 6.2832, c = [Math.sin(a), 0, Math.cos(a)] as V3, t: V3 = [Math.cos(a), 0, -Math.sin(a)], big = i % 2 === 0;
        const p = (u: number, v: number, w = 0): V3 => add(add([c[0] * (r + w), y + v, c[2] * (r + w)], mul(t, u)), [0, 0, 0]);
        if (big) { s.ell(p(0, 0.03), [0.012, 0.03, 0.012], { m: 'gold', k: 0.003 }); for (const f of [-1, 1]) s.tube([p(0, 0.006), p(f * 0.03, 0.02), p(f * 0.034, 0.042), p(f * 0.02, 0.044)], [0.008, 0.01, 0.009, 0.006], { m: 'gold', k: 0.003 }); }
        else s.ball(p(0, 0.016), 0.014, { m: 'gold', k: 0.003 });
      }
    }, 0.012);
  });
  s.piece(() => {
    // lappets
    for (const f of [-1, 1]) s.tube([[f * 0.05 - 0.03, Y + 0.62, Z - 0.05], [f * 0.1 - 0.02, Y + 0.4, Z - 0.03], [f * 0.15, Y + 0.2, Z - 0.02], [f * 0.17, Y + 0.06, Z]], 0.03, { m: 'gold', k: 0.004, squash: [[0, 0, 1], 0.3] });
    key(s, [0.15, Y + 0.12, Z + 0.1], [-0.38, Y + 0.56, Z + 0.02], [1, 1, 0], -1);
    key(s, [-0.17, Y + 0.2, Z + 0.15], [0.29, Y + 0.6, Z + 0.08], [-1, 1, 0], -1);
  }, 0.014);
  const seat = (x: number) => Y - 0.42 * Math.abs(x);
  s.at({ pos: [-0.55, seat(-0.55) - 0.36, Z - 0.02], ry: 14, scale: 0.86 }, () => {
    const j = angel(s, {
      pelvis: [0, 0.62, 0], lean: 5, side: 4, twist: 8, head: { yaw: 18, pitch: 24, tilt: -6 }, kneeR: [-0.35, 0.35, 1], footR: [-0.4, 0.3, 0.2], kneeL: [0.8, 0.3, 0.8], footL: [0.12, 0.44, 0.12], level: 0.2,
      handL: [0.44, 1.24, 0.16], elbowL: [0.6, -0.8, -0.3], palmL: { palm: [0.2, 1, 0], dir: [0.7, 0.7, 0.1], curl: 0.3 }, handR: [0.3, 0.9, 0.34], elbowR: [-0.6, -0.8, 0.5], fistR: true,
    }, [[[-0.2, 1.22, -0.18], [-0.42, 1.1, -0.2], [-0.2, -1, -0.05]], [[0.14, 1.24, -0.24], [0.24, 1.1, -0.4], [0.1, -1, -0.2]]]);
    drape(s, [[[-0.2, 0.64, -0.12], [-0.08, 0.62, 0.12], [0.1, 0.62, 0.14], [0.28, 0.6, 0.1]], [[-0.3, 0.52, -0.06], [-0.16, 0.5, 0.2], [0.08, 0.5, 0.26], [0.36, 0.52, 0.2]], [[-0.46, 0.36, 0], [-0.26, 0.34, 0.26], [0.04, 0.38, 0.32], [0.38, 0.46, 0.26]]], { folds: 6, amp: 0.025, thick: 0.028 });
  });
  s.at({ pos: [0.36, seat(0.36) - 0.4, Z - 0.02], ry: -22, scale: 0.86 }, () => {
    const j = angel(s, {
      pelvis: [0, 0.64, 0], lean: -2, side: 5, twist: -14, head: { yaw: -58, pitch: -20, tilt: 4 }, kneeR: [-0.1, 0.6, 1], footR: [0.16, 0.5, 0.42], kneeL: [0.8, 0.4, 0.8], footL: [0.68, 0.14, 0.3], level: 0.1,
      handR: [-0.32, 1.3, 0.12], elbowR: [-0.6, -0.8, -0.2], palmR: { palm: [0, 1, 0], dir: [-0.6, 0.7, 0], curl: 0.3 }, handL: [-0.24, 0.92, 0.3], elbowL: [0.5, -0.8, 0.6], fistL: true,
    }, [[[0.2, 1.2, -0.18], [0.44, 1.06, -0.16], [0.2, -1, -0.05]], [[-0.12, 1.24, -0.24], [-0.2, 1.1, -0.4], [-0.1, -1, -0.2]]]);
    drape(s, [[[-0.26, 0.62, 0.0], [-0.08, 0.6, 0.16], [0.1, 0.6, 0.14], [0.2, 0.62, -0.1]], [[-0.28, 0.52, 0.1], [-0.04, 0.48, 0.26], [0.2, 0.44, 0.24], [0.34, 0.46, -0.02]], [[-0.24, 0.42, 0.18], [0.04, 0.38, 0.32], [0.3, 0.3, 0.3], [0.46, 0.28, 0.06]]], { folds: 6, amp: 0.025, thick: 0.028 });
  });
}

const portal = (id: string, name: string, about: string, build: Work['build']): Work => ({ id, name, about, ...base, ...PORCH, build });

export default works(
  portal('peter-glaube', 'Der Glaube', 'Faith raises chalice and host and rests her hand on the tablets of the law.', faith),
  portal('peter-glaube-engel', 'Engel des Glaubens', 'Children with prayer book, holy-water bucket, lamp and censer.', faithPutti),
  portal('peter-hoffnung', 'Die Hoffnung', 'Hope looks up to Faith, her hand on the gilded anchor.', hope),
  portal('peter-liebe', 'Die Liebe', 'Charity kisses the child on her lap; two boys sit behind her.', charity),
  portal('peter-tiara', 'Tiara und Schlüssel', 'Two angels hold the papal tiara over the crossed keys of Saint Peter.', tiara),
);

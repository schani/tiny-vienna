import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { D2R, SIDES, ctxOf, pose, veil, type V2 } from './park-lib.ts';
import { throwOver } from './rest-lib.ts';

/** Two Hannaks carry a third one home from the wine; a dog and the empty jug below (Rudolf Schmidt, cast stone, rough and blocky) */
const ST = 'conglomerate';
function fountain(s: Sculpt) {
  s.nearTris = 74000; s.farTris = 5200; s.tone = ST;
  // oblong basin with cut corners on a set-back foot, two steps to drink from
  const oct = (w: number, d: number, c: number): V2[] => [[w / 2 - c, d / 2], [w / 2, d / 2 - c], [w / 2, -d / 2 + c], [w / 2 - c, -d / 2], [-w / 2 + c, -d / 2], [-w / 2, -d / 2 + c], [-w / 2, d / 2 - c], [-w / 2 + c, d / 2]];
  const W = 3.4, D = 2.9, C = 0.92;
  s.frustum(oct(W - 0.24, D - 0.24, C - 0.06), oct(W - 0.24, D - 0.24, C - 0.06), 0, 0.22, ST);
  s.frustum(oct(W, D, C), oct(W, D, C), 0.22, 0.62, ST);
  { const a = oct(W, D, C), b = oct(W - 0.4, D - 0.4, C - 0.08); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, q: V2[] = [a[i], a[j], b[j], b[i]]; s.frustum(q, q, 0.62, 1.08, ST); } }
  s.water(oct(W - 0.38, D - 0.38, C - 0.08), 0.93);
  for (const x of [-1, 1]) s.block([x * 1.72, 0.09, 0.0], [0.42, 0.18, 1.1], ST);
  s.block([0.1, 0.09, 1.52], [1.2, 0.18, 0.42], ST);
  s.block([0, 1.18, 0], [1.42, 1.16, 1.0], ST); s.block([0, 1.8, 0], [1.38, 0.1, 0.96], ST);
  // fish heads spouting on every face
  for (const [x, z, ry] of [[0.4, 0.5, 0], [-0.4, 0.5, 0], [0.4, -0.5, 180], [-0.4, -0.5, 180], [0.71, 0, 90], [-0.71, 0, -90]]) s.at({ pos: [x, 1.38, z], ry }, () => s.piece(() => {
    s.tube([[0, 0.03, -0.05], [0, 0.03, 0.08], [0, 0.0, 0.17]], [0.095, 0.085, 0.055], { k: 0.02, m: 'marbleGrey' });
    s.tube([[0, -0.02, 0.12], [0, -0.05, 0.24]], 0.034, { cut: true, k: 0.01 }); s.tube([[-0.05, -0.035, 0.13], [0, 0.005, 0.21], [0.05, -0.035, 0.13]], 0.02, { k: 0.01, m: 'marbleGrey' });
    for (const q of SIDES) { s.ball([q * 0.066, 0.055, 0.09], 0.024, { k: 0.006, m: 'marbleGrey' }); s.ball([q * 0.084, 0.058, 0.1], 0.011, { cut: true, k: 0.004 }); s.tube([[q * 0.085, 0.1, 0.02], [q * 0.105, 0.03, 0.0], [q * 0.08, -0.05, 0.02]], 0.012, { cut: true, k: 0.01 }); }
  }, 0.0145));
  s.at({ pos: [0, 1.85, 0] }, () => group(s));
}
/** rough locks scratched into cap or hair: short strokes pressed in along dir */
const strokes = (s: Sculpt, ps: V3[][], r = 0.008) => ps.forEach((p) => s.tube(p, [r * 0.5, r, r * 0.5], { cut: true, k: 0.012 }));

/** slanted creases pressed into the front of a sleeve or stocking of radius r between a and b, at the shares ts */
function wrinkles(s: Sculpt, a: V3, b: V3, r: number, ts: number[], view: V3 = [0, 0, 1], w = 0.0115) {
  const d = norm(sub(b, a)), x = norm(cross(d, view)), z = cross(x, d);
  ts.forEach((t, i) => { const c = lerp(a, b, t), q = i % 2 ? 1 : -1; s.tube([-75, -40, 0, 40, 75].map((g): V3 => add(add(c, mul(d, q * r * 0.007 * g)), add(mul(x, Math.sin(g * D2R) * r * 1.02), mul(z, Math.cos(g * D2R) * r * 1.02)))), [w * 0.3, w, w * 1.3, w, w * 0.3], { cut: true, k: 0.022 }); });
}
function group(s: Sculpt) {
  const rough = { muscle: 0, girth: 1.16, headScale: 1.12, hair: 'none' } as const;
  s.piece(() => {
    s.slab([0, 0.0, 0], [1.4, 0.1, 0.96], 0.03, { k: 0.02 });
    // A, the lad on the left in round cap and belted jerkin, striding to the right
    pose(s, {
      ...rough, p: [-0.36, 0.89, 0.02], up: [-0.16, 1, 0.02], front: [0.42, 0, 1], k: 0.93, cell: 0.02, look: [0.55, -0.6, 0.6], age: 0.15,
      handL: [-0.02, 1.03, 0.34], elbowL: [-0.7, -0.9, 0.8], palmL: { palm: [0.1, 0.4, -1], dir: [1, -0.1, 0.1], curl: 0.35 }, handR: [-0.52, 1.42, 0.17], elbowR: [-0.5, 1, 0.1], palmR: { palm: [0.2, 0, -1], dir: [0.15, -1, 0.1], curl: 0.25, spread: 0.3 },
      footR: [-0.68, 0.12, 0.22], footL: [-0.12, 0.12, 0.08], kneeR: [-0.1, 0.1, 1], kneeL: [0.8, 0, 0.6], toes: 8, traits: { nose: 1.05, jaw: 0.95 },
    }, (q) => {
      const c = ctxOf(s, q), { H } = c, j = q.j;
      // jerkin: sleeves to the elbow, girdle, skirt
      for (const [a, b, r] of [[j.shoulderL, j.elbowL, 0.095], [j.shoulderR, j.elbowR, 0.092]] as const) { s.tube([a, lerp(a, b, 0.55), lerp(a, b, 1.05)], [r, r, r * 0.92], { k: 0.03 }); s.ring(lerp(a, b, 1.08), r * 0.88, 0.014, norm(sub(b, a)), { k: 0.012 }); }
      s.tube([lerp(j.shoulderL, j.elbowL, 0.6), j.elbowL, lerp(j.elbowL, j.handL, 0.82)], [0.09, 0.082, 0.054], { k: 0.03 }); wrinkles(s, j.elbowL, j.handL, 0.07, [0.15, 0.4, 0.62]);
      s.ell(c.T(0, 0.03, 0), [0.215, 0.07, 0.17], { k: 0.04 });
      veil(s, [0.06, -0.14, -0.33].map((y, i) => Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * 360 * D2R, r = 0.2 + i * 0.026; return c.T(Math.sin(a) * r, y, Math.cos(a) * r * 0.85); })), { closed: true, folds: 8, amp: 0.016, thick: 0.05, hem: 0.03 }, 0.022);
      for (const [a, b] of [[j.kneeL, j.footL], [j.kneeR, j.footR]] as const) { s.tube([lerp(a, b, -0.45), a, lerp(a, b, 0.2)], [0.11, 0.1, 0.088], { k: 0.03 }); s.ring(lerp(a, b, 0.24), 0.092, 0.022, norm(sub(b, a)), { k: 0.012 }); s.limb(a, b, 0.078, 0.052, { k: 0.02 }); }
      c.p(() => {
        s.ring(c.T(0, 0.53, 0.0), 0.088, 0.022, [0, 1, 0.25], { k: 0.012 }); s.tube([c.T(0.01, 0.5, 0.1), c.T(0.015, 0.36, 0.16), c.T(0.01, 0.12, 0.17)], 0.008, { cut: true, k: 0.012 });
        s.ring(c.T(0, 0.045, 0), 0.222, 0.018, [0, 1, 0], { k: 0.01, sz: 0.8 } as never);
      });
      for (let i = 0; i < 4; i++) s.tube([c.T(-0.16 + i * 0.03, 0.4 - i * 0.05, 0.12), c.T(0.0, 0.3 - i * 0.07, 0.185), c.T(0.15, 0.32 - i * 0.06, 0.13)], [0.003, 0.011, 0.003], { cut: true, k: 0.02 });
      wrinkles(s, j.shoulderL, j.elbowL, 0.094, [0.35, 0.55, 0.78, 0.95]); wrinkles(s, j.shoulderR, j.elbowR, 0.092, [0.3, 0.5, 0.75]); wrinkles(s, j.kneeR, j.footR, 0.082, [0.5, 0.65, 0.8]); wrinkles(s, lerp(j.pelvis, j.kneeR, 0.4), j.kneeR, 0.1, [0.6, 0.85]);
      c.f(() => { s.ell(H(0, 0.085, -0.01), [0.108, 0.06, 0.118], { k: 0.02 }); s.tube(Array.from({ length: 13 }, (_, i): V3 => { const a = (-105 + i * 17.5) * D2R; return H(Math.sin(a) * 0.106, 0.044 + 0.018 * Math.cos(a), Math.cos(a) * 0.122); }), 0.017, { k: 0.012 }); for (const e of SIDES) s.tube([H(e * 0.082, 0.03, 0.02), H(e * 0.09, -0.03, -0.005), H(e * 0.08, -0.07, -0.02)], [0.02, 0.024, 0.012], { k: 0.012 }); });
    });
    // B, the bearded one on the right in the long open coat, hand at the back of his head
    pose(s, {
      ...rough, p: [0.4, 0.79, -0.14], up: [-0.1, 1, 0.02], front: [-0.18, 0, 1], k: 0.92, cell: 0.02, look: [-0.72, -0.35, 0.62], age: 0.5, traits: { nose: 1.2, brow: 1.2, jaw: 1.05 },
      handR: [0.18, 0.93, 0.36], elbowR: [-0.7, -0.6, 0.5], palmR: { palm: [0.1, -0.6, -0.7], dir: [0.55, -0.75, 0.1], curl: 0.4, spread: 0.25 }, handL: [0.5, 1.43, -0.17], elbowL: [1, 0.4, 0.1], palmL: { palm: [-1, 0, 0.2], dir: [-0.6, 0.6, -0.2], curl: 0.4 },
      footL: [0.52, 0.12, 0.2], footR: [0.24, 0.12, -0.12], kneeL: [0, 0, 1], kneeR: [0, 0, 1], toes: 12,
    }, (q) => {
      const c = ctxOf(s, q), { H } = c, j = q.j;
      for (const [a, b, r] of [[j.shoulderL, j.elbowL, 0.105], [j.shoulderR, j.elbowR, 0.09]] as const) s.tube([a, lerp(a, b, 0.55), lerp(a, b, 1.03)], [r * 0.95, r, r * 0.95], { k: 0.03 });
      s.tube([j.elbowL, lerp(j.elbowL, j.handL, 0.75)], [0.085, 0.06], { k: 0.02 }); s.tube([j.elbowR, lerp(j.elbowR, j.handR, 0.8)], [0.072, 0.052], { k: 0.02 });
      c.p(() => {
        s.ring(c.T(0, 0.52, 0.0), 0.09, 0.02, [0, 1, 0.25], { k: 0.012 });
        // open coat: turned-back edges beside the shirt
        for (const e of SIDES) { s.tube([c.T(e * 0.085, 0.54, 0.05), c.T(e * 0.13, 0.42, 0.125), c.T(e * 0.13, 0.22, 0.155), c.T(e * 0.15, 0.0, 0.16)], [0.016, 0.03, 0.03, 0.02], { k: 0.016, squash: [[0, 0, 1], 0.35] }); s.tube([c.T(e * 0.045, 0.5, 0.11), c.T(e * 0.06, 0.32, 0.165), c.T(e * 0.05, 0.1, 0.17)], [0.004, 0.01, 0.004], { cut: true, k: 0.018 }); }
        s.ring(lerp(j.elbowR, j.handR, 0.78), 0.056, 0.014, norm(sub(j.handR, j.elbowR)), { k: 0.008 });
      });
      wrinkles(s, j.shoulderL, j.elbowL, 0.105, [0.3, 0.5, 0.7, 0.9], [0, -0.4, 1], 0.012); wrinkles(s, j.shoulderR, j.elbowR, 0.09, [0.4, 0.65, 0.9]); wrinkles(s, j.elbowR, j.handR, 0.066, [0.2, 0.45]); 
      wrinkles(s, j.kneeL, j.footL, 0.088, [0.15, 0.35, 0.8, 0.92]);
      const a = j.kneeL, b = j.footL; s.tube([lerp(j.pelvis, a, 0.4), a, lerp(a, b, 0.2)], [0.13, 0.1, 0.09], { k: 0.03 }); s.limb(a, b, 0.092, 0.062, { k: 0.02 }); s.ring(lerp(a, b, 0.72), 0.08, 0.018, norm(sub(b, a)), { k: 0.012 }); s.limb(lerp(a, b, 0.72), b, 0.074, 0.07, { k: 0.02 });
      c.f(() => {
        s.ell(H(0, 0.06, -0.022), [0.1, 0.085, 0.108], { k: 0.012 });
        for (let i = 0; i < 9; i++) { const a = (-100 + i * 25) * D2R, x = Math.sin(a), z = Math.cos(a); s.tube([H(x * 0.03, 0.145, z * 0.03 - 0.02), H(x * 0.08, 0.125, z * 0.085 - 0.012), H(x * 0.1, 0.075, z * 0.108 - 0.012), H(x * 0.103, 0.058 - 0.05 * Math.abs(x), z * 0.112 - 0.008)], [0.014, 0.022, 0.021, 0.01], { k: 0.008 }); }
        for (const e of SIDES) { s.tube([H(e * 0.085, 0.03, 0.01), H(e * 0.095, -0.03, 0.0), H(e * 0.088, -0.08, -0.02)], [0.024, 0.03, 0.014], { k: 0.012 }); s.tube([H(0, -0.045, 0.114), H(e * 0.032, -0.052, 0.112), H(e * 0.062, -0.068, 0.09), H(e * 0.076, -0.07, 0.07)], [0.014, 0.019, 0.015, 0.006], { k: 0.006 }); }
      });
    });
    // his coat: a sheet from the raised arm down the back to the ground, flaring to the right
    veil(s, [
      [[0.12, 1.2, -0.3], [0.38, 1.3, -0.34], [0.62, 1.38, -0.26], [0.76, 1.36, -0.12], [0.7, 1.26, 0.02]],
      [[0.08, 0.95, -0.36], [0.36, 0.98, -0.42], [0.62, 1.02, -0.32], [0.72, 1.05, -0.14], [0.64, 1.02, 0.02]],
      [[0.06, 0.62, -0.4], [0.36, 0.62, -0.46], [0.64, 0.66, -0.36], [0.76, 0.68, -0.14], [0.66, 0.7, 0.04]],
      [[0.08, 0.12, -0.42], [0.34, 0.14, -0.46], [0.56, 0.2, -0.38], [0.66, 0.34, -0.2], [0.6, 0.42, -0.02]],
    ], { folds: 7, amp: 0.035, thick: 0.06, top: 0.4, hem: 0.04 }, 0.024);
    // C, the drunken one, carried sitting on their arms, crossed legs sticking out to the right
    pose(s, {
      ...rough, girth: 1.05, p: [0.08, 0.8, 0.1], up: [-0.4, 1, -0.05], front: [0.62, 0.2, 0.8], k: 0.98, cell: 0.02, look: [0.85, -0.4, 0.45], age: 0.85, traits: { nose: 1.3, hook: 0.5, chin: 1.2, hollow: 0.6, smile: 0.5 },
      handL: [0.36, 1.2, -0.12], elbowL: [0.2, -0.5, 0.3], handR: [-0.42, 1.34, -0.14], elbowR: [-0.6, 0, -1], fistL: true,
      footL: [0.74, 0.62, 0.16], footR: [0.68, 0.6, 0.32], kneeL: [0.3, 1, 0.2], kneeR: [0.1, 1, 0.5], toes: 0,
    }, (q) => {
      const c = ctxOf(s, q), { H } = c, j = q.j;
      for (const [hip, a, b, r] of [[add(j.pelvis, [0.09, 0, 0]), j.kneeL, j.footL, 1], [add(j.pelvis, [-0.09, 0, 0]), j.kneeR, j.footR, 1]] as const) { s.tube([hip, lerp(hip, a, 0.6), a, lerp(a, b, 0.4), b], [0.125, 0.112, 0.092, 0.082, 0.052].map((v) => v * r), { k: 0.025 }); for (const t of [0.3, 0.6, 0.85]) s.tube([add(lerp(hip, a, t), [0.06, 0.05, 0.06]), add(lerp(hip, a, t + 0.08), [0, -0.09, 0.08])], [0.006, 0.012], { cut: true, k: 0.02 }); }
      s.tube([j.shoulderL, j.elbowL, j.handL], [0.074, 0.074, 0.055], { k: 0.03 }); s.tube([j.shoulderR, j.elbowR], [0.066, 0.07], { k: 0.03 });
      for (let i = 0; i < 3; i++) s.tube([c.T(-0.13, 0.4 - i * 0.09, 0.13), c.T(0, 0.31 - i * 0.1, 0.17), c.T(0.12, 0.34 - i * 0.1, 0.13)], [0.004, 0.012, 0.004], { cut: true, k: 0.02 });
      c.p(() => {
        s.ring(c.T(0, 0.525, 0.0), 0.088, 0.024, [0, 1, 0.25], { k: 0.012 }); s.tube([c.T(0.0, 0.5, 0.11), c.T(0.01, 0.34, 0.17), c.T(0.0, 0.1, 0.17)], 0.009, { cut: true, k: 0.012 });
        // short jacket ending over the hips
        s.tube([c.T(-0.2, 0.05, 0.05), c.T(-0.12, 0.03, 0.15), c.T(0.0, 0.02, 0.185), c.T(0.12, 0.03, 0.15), c.T(0.2, 0.06, 0.04)], 0.018, { k: 0.012 });
        for (const [a, b, e] of [[j.kneeL, j.footL, 1], [j.kneeR, j.footR, -1]] as const) { wrinkles(s, lerp(j.pelvis, a, 0.2), a, 0.11, [0.35, 0.55, 0.75, 0.93], [0, 0.6 * e, 1], 0.012); wrinkles(s, a, b, 0.078, [0.2, 0.45, 0.68, 0.85], [0, 0.5, 1]); s.ring(lerp(a, b, 0.9), 0.052, 0.013, norm(sub(b, a)), { k: 0.008 }); }
      });
      wrinkles(s, j.shoulderL, j.elbowL, 0.082, [0.4, 0.65, 0.9]); wrinkles(s, j.elbowL, j.handL, 0.066, [0.25, 0.5, 0.75]);
      // shirt sagging below the seat
      s.tube([c.T(-0.14, 0.05, -0.06), c.T(-0.05, -0.12, -0.02), c.T(0.08, -0.12, 0.05)], [0.13, 0.13, 0.1], { k: 0.05 });
      c.f(() => { s.ell(H(0, 0.078, -0.012), [0.1, 0.066, 0.108], { k: 0.02 }); s.tube(Array.from({ length: 21 }, (_, i): V3 => { const a = (i / 20) * 2 * Math.PI; return H(Math.sin(a) * 0.098, 0.04 + 0.012 * Math.cos(a), Math.cos(a) * 0.108 - 0.004); }), 0.024, { k: 0.01 }); strokes(s, Array.from({ length: 16 }, (_, i): V3[] => { const a = (i / 16) * 2 * Math.PI, u = (r: number, y: number): V3 => H(Math.sin(a) * r, y + 0.012 * Math.cos(a), Math.cos(a) * r * 1.09); return [u(0.12, 0.062), u(0.126, 0.042), u(0.12, 0.02)]; }), 0.0045); for (const e of SIDES) s.tube([H(e * 0.082, 0.02, 0.0), H(e * 0.088, -0.03, -0.02), H(e * 0.075, -0.065, -0.03)], [0.018, 0.022, 0.01], { k: 0.01 }); });
    });
    // cloth hanging between the bearers and the rock that fills the group
    throwOver(s, [[[-0.18, 0.78, 0.2], [0.02, 0.72, 0.26], [0.22, 0.74, 0.24]], [[-0.18, 0.5, 0.14], [0.04, 0.46, 0.16], [0.28, 0.52, 0.18]], [[-0.16, 0.2, 0.08], [0.06, 0.2, 0.1], [0.32, 0.24, 0.12]]], { folds: 7, amp: 0.03, thick: 0.05, clear: false }, 0.022);
    s.tube([[-0.3, 0.1, -0.12], [0.0, 0.35, -0.12], [0.34, 0.3, -0.14]], [0.18, 0.24, 0.2], { k: 0.06 });
    for (const [p, r, rz] of [[[-0.35, 0.05, 0.04], [0.3, 0.09, 0.2], 6], [[0.02, 0.06, 0.1], [0.3, 0.07, 0.22], -5], [[0.45, 0.05, -0.12], [0.22, 0.09, 0.24], 4], [[-0.1, 0.22, -0.2], [0.3, 0.2, 0.16], 12]] as [V3, V3, number][]) s.ell(p, r, { k: 0.05, rz });
    dog(s); jug(s);
  }, 0.021);
}
/** the dog jumping up between the legs, muzzle raised to its master */
function dog(s: Sculpt) {
  s.piece(() => {
    s.tube(spline([[-0.34, 0.33, 0.24], [-0.2, 0.36, 0.27], [-0.06, 0.4, 0.29], [0.03, 0.47, 0.3]], 4), [0.09, 0.105, 0.11, 0.112, 0.11, 0.11, 0.108, 0.105, 0.1, 0.098, 0.094, 0.09, 0.085], { k: 0.03 });
    s.tube([[0.0, 0.42, 0.3], [0.05, 0.5, 0.31], [0.08, 0.55, 0.32]], [0.085, 0.07, 0.062], { k: 0.03 });
    // long head
    s.ell([0.085, 0.565, 0.325], [0.066, 0.06, 0.058], { k: 0.02, rz: 30 }); s.tube([[0.1, 0.57, 0.33], [0.155, 0.615, 0.34], [0.2, 0.645, 0.345]], [0.048, 0.034, 0.027], { k: 0.012 }); s.ball([0.21, 0.658, 0.347], 0.015, { k: 0.005 });
    s.tube([[0.13, 0.565, 0.378], [0.17, 0.6, 0.374], [0.2, 0.628, 0.37]], [0.004, 0.006, 0.005], { cut: true, k: 0.005 }); s.ell([0.115, 0.6, 0.376], [0.012, 0.009, 0.008], { k: 0.003 }); s.tube([[0.09, 0.607, 0.37], [0.115, 0.617, 0.378], [0.14, 0.61, 0.366]], 0.007, { k: 0.006 });
    s.tube([[0.06, 0.605, 0.365], [0.03, 0.55, 0.39], [0.04, 0.49, 0.395]], [0.018, 0.03, 0.011], { k: 0.008, squash: [[0, 0, 1], 0.45] });
    // forelegs resting on the jug, hind legs braced
    s.tube([[0.03, 0.44, 0.35], [0.05, 0.32, 0.4], [0.12, 0.29, 0.42]], [0.055, 0.035, 0.03], { k: 0.02 }); s.tube([[0.04, 0.4, 0.33], [-0.04, 0.26, 0.4], [0.0, 0.21, 0.43]], [0.05, 0.034, 0.032], { k: 0.02 });
    s.ell([-0.3, 0.27, 0.28], [0.1, 0.12, 0.08], { k: 0.03, rz: -20 }); s.tube([[-0.28, 0.2, 0.31], [-0.22, 0.12, 0.34], [-0.33, 0.07, 0.35]], [0.06, 0.04, 0.032], { k: 0.02 }); s.tube([[-0.38, 0.32, 0.22], [-0.47, 0.24, 0.22], [-0.5, 0.14, 0.24]], [0.03, 0.026, 0.014], { k: 0.015 });
    // shoe of the lad's trailing foot lying flat beside it
    s.tube([[-0.38, 0.1, 0.3], [-0.2, 0.09, 0.34], [-0.02, 0.075, 0.36]], [0.05, 0.06, 0.038], { k: 0.02 });
  }, 0.0155);
}
function jug(s: Sculpt) {
  s.piece(() => {
    s.ell([0.27, 0.2, 0.33], [0.155, 0.155, 0.14], { k: 0.03 }); s.at({ pos: [0.255, 0.22, 0.475], rx: 83, rz: 6 }, () => { s.drum([0, -0.05, 0], [0, 0.035, 0], 0.075, { k: 0.012 }); s.drum([0, 0.0, 0], [0, 0.1, 0], 0.047, { cut: true, k: 0.008 }); }); s.tube([[0.24, 0.13, 0.5], [0.235, 0.07, 0.49]], [0.022, 0.026], { k: 0.012 });
    for (const a of [-50, -10, 30]) s.tube([-60, 0, 60].map((b): V3 => { const u = a * D2R, v = b * D2R; return add([0.27, 0.2, 0.33], mul([Math.sin(u) * Math.cos(v), Math.sin(v), Math.cos(u) * Math.cos(v)], 0.158)); }), 0.005, { cut: true, k: 0.01 });
  }, 0.0145);
}
export default works({
  id: 'hannakenbrunnen', name: 'Hannakenbrunnen', place: 'Am Gestade', artist: 'Rudolf Schmidt', year: '1937',
  about: 'Revellers in Hannak dress carry a tipsy friend home. The fountain recalls the farmhands from Moravia who once lodged in this quarter; a barber is said to have grown rich on them.',
  x: -34.66, z: -800.07, facing: 0, photo: 'hannakenbrunnen', clear: 2, build: fountain,
});

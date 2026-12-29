import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import type { HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { SIDES, STONE, TAU, bare, bodice, book, cloth, crisp, curlLock, figure, fixed, flames, folds, headOf, kithara, lap, laurel, mask, pelt, rock, roll, sandals, scroll, statuette, strand, swag, torch, turnTo, veil, type Fig } from './museum-lib.ts';

/** The seated groups between the columns of the ground floor on both museums, 3.1 m with their plate. */
const open = (palm: V3, dir: V3, curl = 0.4, spread = 0.3) => ({ palm, dir, curl, spread });
const C = 0.024, K = 1.86;
const base = (s: Sculpt, near: number, w = 1.72, d = 1.2) => { s.tone = STONE; s.nearTris = near; s.farTris = 3400; s.stack([{ w, d, h: 0.18 }], 0); };
/** main figure sitting in the middle of the plate */
const sit = (s: Sculpt, o: HumanOpt, dress: (c: Fig) => void, x = 0) => s.at({ pos: [x, 0.17, -0.12], scale: K }, () => figure(s, C, { female: true, headScale: 1.08, pelvis: [0, 0.6, -0.04], toes: 10, traits: { lips: 1.1, brow: 0.12, jaw: 0.88, nose: 0.92, hollow: -0.45, long: 0.95, eyes: 1.08 }, ...o }, dress));
const youth: HumanOpt = { dress: 'nude', hair: 'curly', muscle: 0.6, girth: 0.98, headScale: 1.12, locks: { vol: 1.4 }, traits: { lips: 1.2, brow: 0.1, nose: 0.88, hollow: -0.6, long: 0.9, jaw: 0.9 } };
const kid: HumanOpt = { child: true, dress: 'nude', hair: 'curly', girth: 1.18, muscle: 0, headScale: 1.36, neck: -0.075, locks: { vol: 1.15 }, traits: { hollow: -1, jaw: 0.9, nose: 0.74, long: 0.76, chin: 0.85, eyes: 1.15, lips: 1.1, brow: 0.15 } };
const small = ({ s, j }: Fig, k = 0.8) => s.ell(add(j.pelvis, [0, -0.095, 0.1]), [0.022 * k, 0.032 * k, 0.024 * k], { k: 0.01 });
/** round belly and creases of a small child */
const plump = (c: Fig) => { const { s, j, T } = c; s.ell(T(0, 0.1, 0.05), [0.12, 0.13, 0.1], { k: 0.05 }); s.ball(T(0, 0.08, 0.155), 0.008, { k: 0.006, cut: true }); for (const e of SIDES) { s.ell(T(e * 0.06, 0.36, 0.075), [0.056, 0.046, 0.036], { k: 0.025 }); s.ell(add(j.pelvis, [e * 0.052, -0.05, -0.065]), [0.07, 0.075, 0.07], { k: 0.02 }); } s.tube([T(-0.125, 0.0, 0.05), T(-0.06, -0.035, 0.13), T(0.06, -0.035, 0.13), T(0.125, 0.0, 0.05)], 0.007, { k: 0.012, cut: true }); small(c); };
const block = (s: Sculpt, w = 0.9, h = 1.12, d = 0.62) => s.piece(() => { s.slab([0, h / 2 + 0.1, -0.24], [w, h, d], 0.02, { k: 0.01 }); }, 0.03);
/** gown under the bare neck: heavy folds below the breast, drawn from shoulder to shoulder */
const decollete = (c: Fig, seed = 3) => { const { F } = c; folds(c.s, [0, 1, 2, 3].map((i): V3[] => [-1, -0.5, 0.05 * (i % 2 ? 1 : -1), 0.5, 1].map((u): V3 => F(u * (0.135 + 0.006 * i), 0.47 - i * 0.042 - (1 - Math.abs(u)) * (0.045 + 0.028 * i) + (0.006 + 0.01 * u * (i % 2 ? 1 : -1)) * Math.sin(seed + i * 2), 0.02)).slice(i === 1 ? 1 : 0, i === 2 ? 4 : 5)), 0.0115); };

function europa(s: Sculpt) {
  base(s, 82000); block(s);
  sit(s, { hair: 'wavy', head: { pitch: 5, yaw: 2 }, footR: [0.02, 0.07, 0.38], kneeR: [-0.45, 0.4, 1], footL: [0.2, 0.09, 0.3], kneeL: [0.45, 0.4, 1], handL: [0.5, 1.1, 0.24], elbowL: [1, -0.5, -0.1], holdL: [0.38, 0.92, 0.05], handR: [-0.6, 0.98, 0.1], elbowR: [-0.6, -0.8, -0.3], palmR: open([0.2, -1, 0.2], [-1, 0.1, 0.25], 0.25, 0.3) }, (c) => {
    const { j } = c, H = headOf(c);
    bodice(c, C, { waist: 0.21, seed: 4 }); decollete(c);
    lap(c, C, { hem: 0.02, seed: 4, lines: -1, wide: 1.15 });
    // mantle drawn from the left knee to the right hip, its edge falling over the seat on her left
    [0.022, 0.014, 0.024, 0.014, 0.023, 0.015, 0.02, 0.016].forEach((r, i) => { const w = 0.012 * Math.sin(i * 2.3), u = i / 7, P = [add(j.kneeL, [0.06 - 0.03 * u, 0.06 - u * 0.2, 0.06 + 0.06 * u]), add(lerp(j.kneeL, j.kneeR, 0.38), [0, 0.02 - u * 0.36 + w, 0.13]), add(lerp(j.kneeL, j.kneeR, 0.75), [0.02 * u, -0.02 - u * 0.47 + w, 0.13]), add(j.kneeR, [-0.09 + 0.07 * u, -0.03 - u * 0.5, 0.09])]; folds(s, [i % 3 === 1 ? P.slice(0, 3) : P], r); });
    for (const [x, r] of [[0.03, 0.02], [0.075, 0.014], [0.11, 0.02]]) folds(s, [[add(j.kneeL, [x, 0.0, 0.07 - x * 0.4]), add(lerp(j.kneeL, j.footL, 0.5), [x + 0.02, 0, 0.12 - x * 0.5]), [j.footL[0] + x * 1.3, 0.05, j.footL[2] + 0.12 - x * 0.6]]], r);
    cloth(s, C, 1, [[add(j.pelvis, [0.17, 0.08, 0.05]), add(j.kneeL, [0.05, 0.08, 0.0])], [add(j.pelvis, [0.22, -0.2, 0]), add(j.kneeL, [0.13, -0.16, 0])], [[0.24, 0.06, -0.08], [0.32, 0.0, 0.3]]], { folds: 6, amp: 0.05, top: 0.5, seed: 6, hem: 0.05 });
    cloth(s, C, 1, [[add(j.shoulderL, [0.02, 0.05, -0.02]), add(j.shoulderL, [0.05, 0.02, -0.08])], [add(j.shoulderL, [0.09, -0.3, 0.02]), add(j.shoulderL, [0.12, -0.3, -0.1])], [[0.24, 0.66, 0.02], [0.28, 0.64, -0.12]]], { folds: 5, amp: 0.045, top: 0.6, seed: 7 });
    s.detail(() => { for (const e of SIDES) for (let i = 0; i < 2; i++) curlLock(s, [H(e * 0.085, -0.02, -0.02 - i * 0.03), H(e * 0.1, -0.1, 0.0 - i * 0.03), add(j.neck, [e * (0.1 + i * 0.03), 0.0, 0.03]), add(j.neck, [e * (0.12 + i * 0.03), -0.08, 0.06])], 0.021); }, 0.016, 0.8);
    // radiate crown
    s.detail(() => { const n = norm(add(H.u, mul(H.f, -0.12))), p = H(0, 0.085, 0.0); s.drum(add(p, mul(n, -0.01)), add(p, mul(n, 0.022)), 0.108, { k: 0.004 }); s.ell(H(0, 0.1, -0.01), [0.1, 0.055, 0.104], { k: 0.01 }); for (let i = 0; i < 9; i++) { const a = -1.9 + (i * 3.8) / 8, q = add(mul(H.x, Math.sin(a)), mul(H.f, Math.cos(a))); s.tube([add(add(p, mul(n, 0.012)), mul(q, 0.1)), add(add(p, mul(n, 0.05)), mul(q, 0.155)), add(add(p, mul(n, 0.09)), mul(q, 0.21))], [0.017, 0.012, 0.004], { k: 0.003 }); } }, 0.013, 0.8);
    torch(s, add(j.gripL, [-0.14, -0.34, -0.02]), add(j.gripL, [0.055, 0.13, 0.01]), 0.022, { h: 0.13 });
    sandals(c, 2);
  }, 0.06);
  // the boy leans against her knees and looks up, a lyre in his right hand
  s.at({ pos: [-0.6, 0.17, 0.12], scale: 1.42, ry: 14 }, () => figure(s, 0.022, { ...youth, pelvis: [0, 0.62, 0], side: 4, twist: 10, lean: 3, head: { yaw: 62, pitch: -14 }, footR: [-0.22, 0.07, 0.3], kneeR: [-0.1, 0.5, 1], footL: [-0.1, 0.1, 0.42], kneeL: [0.8, 0.4, 1], handL: [0.2, 1.2, 0.24], elbowL: [1, -0.7, 0.5], holdL: [0.7, 0.6, 0.2], handR: [-0.4, 0.62, 0.14], elbowR: [-1, 0, -0.5], holdR: [0, 0.3, 1] }, (c) => {
    const { j } = c; small(c);
    cloth(s, C, 1, [[add(j.pelvis, [-0.02, 0.03, 0.13]), add(j.pelvis, [0.12, 0.06, 0.12]), add(j.pelvis, [0.18, 0.05, 0])], [add(j.kneeL, [-0.18, 0.02, -0.02]), add(j.kneeL, [-0.06, 0.09, -0.05]), add(j.kneeL, [0.06, 0.03, -0.12])], [[0.0, 0.36, 0.26], [0.12, 0.32, 0.22], [0.26, 0.4, 0.05]], [[-0.04, 0.1, 0.2], [0.12, 0.08, 0.2], [0.26, 0.1, 0.0]]], { folds: 7, amp: 0.045, top: 0.6, seed: 5, hem: 0.05 });
    folds(s, [[add(j.pelvis, [-0.02, 0.0, 0.14]), add(j.kneeL, [-0.14, 0.02, 0]), [0.02, 0.4, 0.27]], [add(j.pelvis, [0.08, 0.05, 0.14]), add(j.kneeL, [-0.04, 0.1, -0.04]), add(j.kneeL, [0.02, 0.0, 0.07])]], 0.017);
    s.detail(() => scroll(s, add(j.gripL, [-0.1, -0.08, 0]), add(j.gripL, [0.1, 0.09, 0.02]), 0.03), 0.014, 0.8);
    // square lyre with a round back
    s.detail(() => { const p = add(j.gripR, [-0.05, -0.2, 0.04]), b = turnTo([-0.5, 0.05, 1]); s.ell(p, [0.14, 0.17, 0.06], { k: 0.01, basis: b }); s.drum(add(p, mul(b[2], 0.04)), add(p, mul(b[2], 0.075)), 0.12, { k: 0.006 }); for (const e of SIDES) s.slab(add(p, add(mul(b[0], e * 0.085), mul(b[1], 0.27))), [0.04, 0.4, 0.045], 0.006, { k: 0.004, basis: b }); s.slab(add(p, mul(b[1], 0.42)), [0.26, 0.035, 0.05], 0.005, { k: 0.004, basis: b }); for (const x of [-0.045, -0.015, 0.015, 0.045]) s.tube([add(p, add(mul(b[0], x), add(mul(b[1], -0.03), mul(b[2], 0.085)))), add(p, add(mul(b[0], x), add(mul(b[1], 0.42), mul(b[2], 0.02))))], 0.007, { k: 0.002 }); }, 0.014, 0.8);
  }));
  // palette, brushes and hem of the mantle on the plate
  s.piece(() => { const p: V3 = [-0.28, 0.27, 0.5]; s.ell(p, [0.2, 0.03, 0.13], { k: 0.004, rx: 38 }); s.ball(add(p, [-0.08, 0.05, 0.04]), 0.03, { k: 0.004, cut: true }); s.ell([0, 0.24, 0.42], [0.6, 0.08, 0.1], { k: 0.03 }); s.slab([-0.5, 0.24, 0.48], [0.14, 0.12, 0.1], 0.01, { k: 0.005, ry: 20 }); }, 0.018);
}

function america(s: Sculpt) {
  base(s, 100000, 1.76, 1.2);
  s.piece(() => { s.slab([0.0, 0.62, -0.26], [0.9, 0.96, 0.6], 0.04, { k: 0.03 }); rock(s, [-0.1, 0.5, -0.1], [0.4, 0.4, 0.3], 4); }, 0.03);
  // stone block with scratched figures under his right foot
  s.piece(() => { s.slab([-0.75, 0.36, 0.3], [0.62, 0.4, 0.5], 0.03, { k: 0.02, ry: -6, rz: -3 }); }, 0.026);
  s.detail(() => { const m = (x: number, y: number): V3 => [-0.75 + x, 0.36 + y, 0.555 + x * 0.1], L = (a: V3, b: V3) => s.tube([a, b], 0.007, { k: 0.002 }); for (const [x, y] of [[-0.15, 0], [0.02, 0.01], [0.17, -0.02]]) { s.ring(m(x, y + 0.085), 0.026, 0.007, [0, 0, 1], { k: 0.002 }); L(m(x, y + 0.055), m(x, y - 0.04)); L(m(x - 0.055, y + 0.06), m(x, y + 0.03)); L(m(x, y + 0.03), m(x + 0.055, y + 0.05)); L(m(x, y - 0.04), m(x - 0.04, y - 0.12)); L(m(x, y - 0.04), m(x + 0.045, y - 0.12)); } }, 0.012, 0.9);
  s.at({ pos: [-0.14, 0.17, -0.12], scale: 1.88 }, () => figure(s, C, {
    dress: 'nude', muscle: 1.2, girth: 1.06, hair: 'long', headScale: 1.06, age: 0.35, traits: { nose: 1.15, hook: 0.45, brow: 1.1, frown: 0.45, lips: 1.1, jaw: 1.1, hollow: 0.35, long: 1.04 }, pelvis: [0, 0.6, -0.04], lean: -1, twist: 4, head: { yaw: 14, pitch: 0 }, toes: 14,
    footR: [-0.36, 0.28, 0.26], kneeR: [-0.55, 0.5, 1], footL: [-0.14, 0.07, 0.46], kneeL: [0.2, 0.3, 1], handR: [-0.46, 1.06, 0.26], elbowR: [-1, -0.7, 0], holdR: [0.05, 1, 0.02], handL: [0.3, 0.72, 0.1], elbowL: [1, 0, -0.4],
  }, (c) => {
    const { j, F, T } = c, H = headOf(c);
    s.detail(() => {
      // fringe and long strands before the shoulders, wound with cord
      for (let i = 0; i < 13; i++) { const u = (i - 6) / 6; strand(s, [H(u * 0.04, 0.122, 0.03), H(u * 0.075, 0.095, 0.092 - u * u * 0.03), H(u * 0.082, 0.05 - 0.018 * Math.sin(i * 2.1), 0.108 - u * u * 0.035)], [0.012, 0.013, 0.003], { k: 0.005 }); }
      for (const e of SIDES) for (let i = 0; i < 3; i++) strand(s, [H(e * 0.09, 0.05, 0.03 - i * 0.03), H(e * 0.105, -0.07, 0.03 - i * 0.03), add(j.neck, [e * (0.12 + i * 0.015), 0.02, 0.06 - i * 0.03]), add(j.neck, [e * (0.12 + i * 0.02), -0.12, 0.1 - i * 0.03])], [0.024, 0.026, 0.023, 0.01], { k: 0.007, folds: { n: 3, amp: 0.004, twist: 2 } });
      // claws on a cord
      for (let i = 0; i < 13; i++) { const u = (i - 6) / 6, p = F(u * 0.085, 0.5 - 0.055 * (1 - u * u), 0.012); s.tube([p, add(p, [u * 0.02, -0.028, 0.012]), add(p, [u * 0.035, -0.06, 0.006])], [0.012, 0.011, 0.003], { k: 0.003 }); if (i) s.tube([F((u - 1 / 6) * 0.085, 0.5 - 0.055 * (1 - (u - 1 / 6) ** 2), 0.012), p], 0.009, { k: 0.003 }); }
      for (const [E, A] of [[lerp(j.shoulderR, j.elbowR, 0.68), j.elbowR]] as Array<[V3, V3]>) for (const q of [0, 0.022, 0.044]) s.ring(add(E, mul(norm(sub(A, E)), q)), 0.058, 0.011, norm(sub(A, E)), { k: 0.003 });
    }, 0.014, 0.8);
    // eagle feathers behind the right temple
    s.detail(() => { for (const [x, y, l] of [[-0.6, 0.55, 0.2], [-0.35, 1, 0.24], [0.05, 1, 0.25], [0.35, 0.9, 0.18], [-0.75, 0.05, 0.17]]) { const o = H(-0.05, 0.1, -0.04), d = norm(add(add(mul(H.x, x), mul(H.u, y)), mul(H.f, 0.12))), f: V3 = H.f, side = norm(cross(d, f)); s.tube([o, add(o, mul(d, l * 0.4)), add(o, mul(d, l * 0.72)), add(o, add(mul(d, l), mul(side, 0.012)))], [0.012, 0.036, 0.036, 0.006], { k: 0.003, squash: [f, 0.3] }); s.tube([o, add(add(o, mul(d, l * 0.95)), mul(f, 0.008))], [0.009, 0.005], { k: 0.002 }); for (let i = 0; i < 4; i++) for (const e of SIDES) s.tube([add(o, mul(d, l * (0.3 + i * 0.14))), add(add(o, mul(d, l * (0.44 + i * 0.14))), mul(side, e * 0.034)), add(add(o, mul(d, l * (0.53 + i * 0.14))), mul(side, e * 0.05))], [0.012, 0.014, 0.004], { k: 0.003, squash: [f, 0.5] }); } }, 0.013, 0.8);
    // loincloth with a broad belt
    s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return T(Math.sin(a) * 0.155, 0.02, Math.cos(a) * 0.13 + 0.01); }), 0.032, { k: 0.008 });
    cloth(s, C, 1, [[T(-0.12, 0.02, 0.13), T(0, 0.0, 0.16), T(0.12, 0.02, 0.13)], [add(lerp(j.pelvis, j.kneeR, 0.45), [0.1, 0.09, 0]), add(j.pelvis, [0, 0.02, 0.25]), add(lerp(j.pelvis, j.kneeL, 0.4), [-0.02, 0.1, 0])], [add(j.pelvis, [-0.07, -0.12, 0.32]), add(j.pelvis, [0, -0.14, 0.32]), add(j.pelvis, [0.07, -0.12, 0.3])]], { folds: 6, amp: 0.025, top: 0.7, seed: 4 });
    // pelt cloak: down the back, over the left shoulder and arm, and from under the right arm over the thigh to the ground
    const A = j.shoulderR, B = j.shoulderL;
    cloth(s, C, 1, [[add(A, [-0.04, 0.05, -0.03]), add(j.neck, [0, 0.02, -0.1]), add(B, [0, 0.08, -0.02]), add(B, [-0.05, 0.06, 0.07])], [add(A, [-0.1, -0.25, -0.13]), add(j.neck, [0, -0.3, -0.2]), add(B, [0.14, -0.22, -0.02]), add(B, [-0.02, -0.2, 0.15])], [[-0.3, 0.7, -0.15], [0, 0.6, -0.24], [0.36, 0.7, 0.02], [0.17, 0.72, 0.18]], [[-0.3, 0.3, -0.12], [0, 0.2, -0.24], [0.36, 0.15, 0], [0.24, 0.15, 0.14]]], { folds: 9, amp: 0.045, top: 0.3, seed: 6 });
    pelt(s, [add(j.neck, [-0.11, 0.02, 0.04]), add(A, [0.0, 0.07, 0.0]), add(A, [-0.08, 0.0, -0.07]), add(j.elbowR, [0.05, 0.02, -0.09])], 0.028, [0, -1, 0], 1);
    pelt(s, [add(j.neck, [0.1, 0.02, 0.04]), add(B, [-0.05, 0.05, 0.08]), add(B, [-0.02, -0.14, 0.15]), [0.17, 0.78, 0.19]], 0.034, [-0.4, -1, 0.2], 2);
    cloth(s, C, 1, [[[-0.27, 0.86, 0.02], [-0.16, 0.8, 0.12], [-0.05, 0.72, 0.17]], [add(j.kneeR, [-0.06, 0.09, -0.06]), add(j.kneeR, [0.08, 0.06, -0.02]), [-0.12, 0.62, 0.32]], [add(j.kneeR, [0.02, -0.12, 0.08]), [-0.24, 0.4, 0.34], [-0.13, 0.4, 0.3]], [[-0.27, 0.14, 0.2], [-0.19, 0.08, 0.3], [-0.1, 0.1, 0.24]]], { folds: 7, amp: 0.045, top: 0.5, seed: 8, hem: 0.05 });
    pelt(s, [[-0.28, 0.84, 0.05], add(j.kneeR, [-0.08, 0.08, -0.03]), add(j.kneeR, [0.05, 0.02, 0.09]), add(j.kneeR, [0.09, -0.15, 0.09]), [-0.26, 0.2, 0.28]], 0.026, [0.2, -1, 0.3], 3);
    pelt(s, [[-0.16, 0.82, 0.13], [-0.05, 0.72, 0.2], [-0.1, 0.56, 0.31], [-0.13, 0.3, 0.3], [-0.12, 0.12, 0.26]], 0.024, [0.3, -1, 0.3], 4);
    for (const [F0, N] of [[j.footR, j.kneeR], [j.footL, j.kneeL]] as Array<[V3, V3]>) { const n = norm(sub(N, F0)), p = add(F0, mul(n, 0.05)), u = norm(cross(n, [0, 0, 1])), v = cross(n, u); pelt(s, Array.from({ length: 9 }, (_, i): V3 => add(p, add(mul(u, Math.cos((i / 8) * TAU) * 0.05), mul(v, Math.sin((i / 8) * TAU) * 0.055)))), 0.016, [0, -1, 0], 5); }
    // peace pipe hung with feathers and fur
    crisp(s, 0.013, () => { const g = j.gripR, d = norm([0.05, 1, 0.02] as V3), at = (t: number, x = 0): V3 => add(add(g, mul(d, t)), [x, 0, 0]); s.tube([at(-0.3), at(0.14)], 0.014, { k: 0.003 }); s.tube([at(0.12), at(0.18), at(0.27), at(0.33)], [0.016, 0.036, 0.034, 0.004], { k: 0.003, squash: [[0, 0, 1], 0.35] }); s.tube([at(0.1), at(0.13)], [0.026, 0.024], { k: 0.004 }); s.ball(at(-0.3), 0.034, { k: 0.006 }); for (let i = 0; i < 5; i++) strand(s, [at(0.1 - i * 0.02), at(0.03 - i * 0.05, (i % 2 ? 1 : -1) * 0.045), at(-0.06 - i * 0.055, (i % 2 ? 1 : -1) * 0.03)], [0.012, 0.02, 0.006], { k: 0.004 }); for (let i = 0; i < 4; i++) s.ring(at(-0.12 - i * 0.05), 0.019, 0.007, d, { k: 0.003 }); });
  }));
  // Australia: woman on the ground with a child on her back, her shield of wickerwork
  s.at({ pos: [0.5, 0.17, 0.2], scale: 1.62, ry: 6 }, () => figure(s, C, {
    female: true, dress: 'nude', hair: 'curly', headScale: 1.08, girth: 1.02, age: 0.35, traits: { nose: 1.35, lips: 1.35, brow: 1, frown: 0.6, jaw: 1.05, long: 0.92 }, pelvis: [0, 0.17, -0.1], lean: 6, side: -3, head: { pitch: 8, yaw: -6 }, toes: 8,
    footR: [0.02, 0.06, 0.4], kneeR: [-1, 0.75, 0.6], footL: [-0.22, 0.05, 0.42], kneeL: [1, 0.35, 0.6], handR: [-0.02, 0.36, 0.36], elbowR: [-1, 0, 0.1], palmR: open([0, -1, 0.1], [0.8, -0.3, 0.4], 0.6), handL: [0.36, 0.08, 0.1], elbowL: [1, 0.2, -0.3], palmL: open([0, -1, 0], [0.2, -0.3, 1], 0.2),
  }, (c) => {
    const { j, F } = c, H = headOf(c);
    // the wrap lies round both crossed legs, stretched between them and in a heap on the ground
    s.ell(add(j.pelvis, [0, 0.0, 0.06]), [0.21, 0.13, 0.2], { k: 0.05 });
    for (const [K, F0, e] of [[j.kneeR, j.footR, -1], [j.kneeL, j.footL, 1]] as Array<[V3, V3, number]>) { strand(s, [add(j.pelvis, [e * 0.1, 0, 0.03]), lerp(j.pelvis, K, 0.55), K, lerp(K, F0, 0.4), lerp(K, F0, 0.8)], [0.12, 0.112, 0.095, 0.092, 0.082], { k: 0.04, folds: { n: 6, amp: 0.012, twist: 1.5 } }); }
    s.ell(add(lerp(j.kneeR, j.kneeL, 0.5), [0, -0.13, 0.02]), [0.2, 0.1, 0.16], { k: 0.06 });
    s.ell([0.02, 0.035, 0.32], [0.36, 0.045, 0.16], { k: 0.04 });
    folds(s, [0, 1, 2, 3, 4, 5].map((i): V3[] => { const w = 0.015 * Math.sin(i * 2.1); return [add(j.kneeR, [0.04, 0.07 - i * 0.045, 0.06]), add(lerp(j.kneeR, j.kneeL, 0.35), [0, -0.03 - i * 0.03 + w, 0.09]), add(lerp(j.kneeR, j.kneeL, 0.7), [0, -0.02 - i * 0.02 - w, 0.1]), add(j.kneeL, [-0.02, 0.05 - i * 0.03, 0.07])].slice(i % 2 ? 0 : 0, i % 3 === 1 ? 3 : 4); }), 0.016);
    folds(s, [0, 1, 2, 3].map((i): V3[] => [add(j.kneeR, [0.05, -0.04 - i * 0.02, 0.08]), add(lerp(j.kneeR, j.footR, 0.45), [0.04 - i * 0.04, 0.02, 0.09]), add(j.footR, [0.06 - i * 0.05, 0.03, -0.02])]), 0.015);
    // wrap knotted over the left shoulder
    const S = j.shoulderL;
    for (const [d, r] of [[0, 0.03], [0.045, 0.026], [0.09, 0.024]]) roll(s, 1, [add(S, [-0.02 - d * 0.6, 0.06 - d * 0.2, 0.0]), F(0.1 - d * 0.6, 0.4 - d, 0.02), F(0.0 - d, 0.26 - d * 0.8, 0.025), F(-0.13, 0.1 - d * 0.6, 0.01)], r, 2 + d * 30);
    cloth(s, C, 1, [[F(-0.14, 0.12, 0.01), F(0, 0.26, 0.012), add(S, [0, 0.03, 0.05])], [F(-0.15, 0.03, 0.02), F(0.02, 0.1, 0.03), F(0.15, 0.25, 0.02)], [F(-0.14, -0.04, 0.03), F(0.02, 0.0, 0.05), F(0.16, 0.05, 0.02)]], { folds: 7, amp: 0.02, top: 0.8, seed: 7 });
    s.detail(() => {
      // cap of shells and feathers over a beaded band
      s.ell(H(0, 0.1, -0.01), [0.105, 0.07, 0.112], { k: 0.006 });
      for (let r = 0; r < 3; r++) for (let i = 0; i < 17 - r * 3; i++) { const a = ((i + 0.5 * (r % 2)) / (17 - r * 3)) * TAU, q = 0.115 - r * 0.024; const p = H(Math.sin(a) * q, 0.095 + r * 0.045, Math.cos(a) * q * 1.05 - 0.01); s.tube([p, add(p, add(mul(H.u, 0.035), add(mul(H.x, Math.sin(a) * 0.022), mul(H.f, Math.cos(a) * 0.022)))), add(p, add(mul(H.u, 0.055), add(mul(H.x, Math.sin(a + 0.4) * 0.03), mul(H.f, Math.cos(a + 0.4) * 0.03))))], [0.017, 0.021, 0.008], { k: 0.004 }); }
      for (let r = 0; r < 2; r++) for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; s.ball(H(Math.sin(a) * 0.106, 0.058 + r * 0.022, Math.cos(a) * 0.115 - 0.005), 0.0105, { k: 0.002 }); }
      const n = norm(sub(j.elbowR, j.shoulderR)); for (const q of [0.5, 0.56]) s.ring(lerp(j.shoulderR, j.elbowR, q), 0.045, 0.01, n, { k: 0.003 });
    }, 0.014, 0.8);
  }));
  // the child clings to her neck from behind
  s.at({ pos: [0.72, 0.42, 0.02], scale: 1.05, ry: -8 }, () => figure(s, 0.02, { ...kid, headScale: 1.3, pelvis: [0, 0.45, 0], lean: 14, side: 10, head: { yaw: -22, pitch: 16, tilt: 18 }, footR: [-0.12, 0.0, 0.05], footL: [0.12, 0.02, 0], handR: [-0.3, 0.86, 0.36], elbowR: [-1, 0, 0], handL: [0.06, 0.78, 0.4], elbowL: [1, 0, 0.2] }, plump));
  s.piece(() => { const p: V3 = [0.8, 1.4, -0.22], b = turnTo([0.25, 0.12, 1]), at = (a: number, r: number, z: number): V3 => add(p, add(add(mul(b[0], Math.cos(a) * r), mul(b[1], Math.sin(a) * r)), mul(b[2], z))); s.drum(add(p, mul(b[2], -0.03)), add(p, mul(b[2], 0.02)), 0.56, { k: 0.01 }); s.tube(Array.from({ length: 200 }, (_, i): V3 => at(i * 0.2, 0.55 - (0.5 * i) / 200, 0.025 + 0.05 * (i / 200))), 0.022, { k: 0.006 }); pelt(s, [at(0.75, 0.52, 0.06), at(0.2, 0.55, 0.1), at(-0.25, 0.58, 0.11), add(at(-0.25, 0.58, 0.11), [0, -0.28, 0.02]), add(at(-0.25, 0.58, 0.11), [-0.02, -0.5, 0.02])], 0.05, [0, -1, 0], 7); }, 0.022);
}

function asia(s: Sculpt) {
  base(s, 100000, 1.72, 1.2); block(s, 0.95, 1.1);
  sit(s, { hair: 'long', headScale: 1.1, traits: { nose: 0.95, lips: 1.2, brow: 0.8, frown: 0.25, jaw: 1.02 }, head: { pitch: 7 }, footR: [-0.28, 0.16, 0.36], kneeR: [-0.6, 0.6, 1], footL: [0.4, 0.07, 0.34], kneeL: [0.35, 0.4, 1], handR: [-0.45, 0.96, 0.26], elbowR: [-1, -0.4, -0.2], holdR: [-0.03, 1, 0], gripRadius: 0.03, handL: [0.33, 0.68, 0.33], elbowL: [1, 0, -0.4], palmL: open([-0.3, 0.6, 0.6], [-0.2, -0.7, 0.6], 0.4) }, (c) => {
    const { j, F, T } = c, H = headOf(c), S = j.shoulderL;
    lap(c, C, { hem: 0.04, seed: 6, lines: 2, wide: 1.05, gap: 0.2 });
    // gown fallen from the right breast, mantle over the left shoulder and arm
    bare(c, [1, -1], () => {
      cloth(s, C, 1, [[F(-0.16, 0.24, 0.01), F(-0.03, 0.24, 0.012), F(0.08, 0.42, 0.012), add(S, [-0.02, 0.06, 0.03])], [F(-0.16, 0.14, 0.02), F(0.0, 0.13, 0.02), F(0.1, 0.26, 0.02), F(0.17, 0.36, 0.02)], [F(-0.15, 0.03, 0.02), F(0.0, 0.0, 0.04), F(0.1, 0.06, 0.03), F(0.18, 0.12, 0.02)]], { folds: 9, amp: 0.018, top: 0.8, seed: 4 });
      folds(s, [[F(-0.16, 0.2, 0.02), F(-0.04, 0.2, 0.02), F(0.06, 0.34, 0.02), add(S, [-0.05, 0.06, 0.04])], [F(-0.16, 0.13, 0.02), F(0.0, 0.14, 0.02), F(0.1, 0.32, 0.02), add(S, [-0.01, 0.05, 0.05])], [F(-0.15, 0.06, 0.02), F(0.02, 0.07, 0.02), F(0.13, 0.26, 0.02)]], 0.016);
      s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return T(Math.sin(a) * 0.15, 0.2, Math.cos(a) * 0.128 + 0.005); }), 0.02, { k: 0.006 });
    });
    cloth(s, C, 1, [[add(S, [-0.08, 0.08, 0.0]), add(S, [0.0, 0.07, 0.03]), add(S, [0.03, 0.05, -0.06])], [add(S, [-0.02, -0.12, 0.1]), add(S, [0.1, -0.12, 0.05]), add(S, [0.08, -0.14, -0.1])], [add(j.elbowL, [-0.08, 0.02, 0.08]), add(j.elbowL, [0.07, 0.03, 0.02]), add(j.elbowL, [0.02, -0.02, -0.12])]], { folds: 5, amp: 0.028, top: 0.7, seed: 7, hem: 0.03 });
    folds(s, [0, 1, 2, 3].map((i): V3[] => [add(S, [-0.06, 0.02 - i * 0.055, 0.08]), add(S, [0.05, -0.02 - i * 0.065, 0.09]), add(S, [0.11, -0.03 - i * 0.05, -0.02])]), 0.017);
    folds(s, [0, 1, 2, 3].map((i): V3[] => [add(j.kneeL, [0.06, 0.0 - i * 0.07, 0.07]), add(lerp(j.kneeL, j.footL, 0.4), [-0.08, 0.03 - i * 0.06, 0.12]), add(j.kneeL, [-0.17, -0.12 - i * 0.08, 0.02])]), 0.022);
    s.detail(() => {
      // tall cap wound with a scarf
      s.tube([H(0, 0.07, -0.005), H(0, 0.12, -0.01), H(0.004, 0.175, -0.012), H(0.008, 0.22, 0.0), H(0.01, 0.235, 0.025)], [0.11, 0.104, 0.082, 0.056, 0.038], { k: 0.01 });
      for (let i = 0; i < 4; i++) { const n = norm(add(H.u, add(mul(H.x, 0.16 * (i % 2 ? 1 : -1)), mul(H.f, 0.12)))); s.ring(H(0, 0.065 + i * 0.026, -0.004), 0.112 - i * 0.007, 0.017, n, { k: 0.006 }); }
      for (let i = 0; i < 6; i++) s.ball(H(-0.075 + i * 0.006, 0.13 + i * 0.022, 0.05 - i * 0.004), 0.011, { k: 0.003 });
      // long locks
      for (const e of SIDES) for (let i = 0; i < 3; i++) curlLock(s, [H(e * 0.09, 0.02, 0.05 - i * 0.035), H(e * 0.112, -0.08, 0.05 - i * 0.035), add(j.neck, [e * (0.11 + 0.015 * i), 0.0, 0.07 - i * 0.03]), add(j.neck, [e * (0.12 + i * 0.03), -0.12, 0.09 - i * 0.04])], 0.024);
      curlLock(s, [add(j.neck, [-0.15, 0.0, -0.04]), add(j.shoulderR, [-0.05, -0.02, 0.02]), add(j.shoulderR, [-0.06, -0.16, 0.07]), add(j.shoulderR, [-0.0, -0.32, 0.1])], 0.036);
      for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; strand(s, [H(u * 0.05, 0.075, 0.1), H(u * 0.07, 0.05, 0.112 - Math.abs(u) * 0.02), H(u * 0.075, 0.03, 0.113 - Math.abs(u) * 0.025)], [0.014, 0.013, 0.005], { k: 0.004 }); }
      // lamp on its stem
      const g = j.gripR, p = (y: number): V3 => add(g, [0, y, 0]); s.tube([p(-0.12), p(0), p(0.08), p(0.11)], [0.02, 0.032, 0.036, 0.028], { k: 0.004 }); s.ring(p(0.09), 0.036, 0.01, [0, 1, 0], { k: 0.003 }); s.tube([p(0.11), p(0.14), p(0.155)], [0.03, 0.07, 0.092], { k: 0.004 }); s.drum(p(0.158), p(0.3), 0.12, { k: 0.002, cut: true }); s.ring(p(0.155), 0.09, 0.012, [0, 1, 0], { k: 0.003 }); flames(s, p(0.15), 0.12);
      // tablet with signs
      const b = turnTo([0.2, 0.18, 1]), q: V3 = add(g, [0.1, -0.13, -0.03]); s.slab(q, [0.24, 0.34, 0.05], 0.005, { k: 0.003, basis: b });
      for (const [x, y, w, h] of [[0.03, 0.06, 0.06, 0.012], [0.03, 0.03, 0.012, 0.06], [-0.03, 0.05, 0.05, 0.012], [-0.05, 0.01, 0.012, 0.07], [0.01, -0.03, 0.05, 0.012]]) s.slab(add(q, add(add(mul(b[0], x), mul(b[1], y)), mul(b[2], 0.027))), [w, h, 0.012], 0.002, { k: 0.002, basis: b });
      const n = norm(sub(j.kneeR, j.footR)); for (const t of [0.05, 0.08]) s.ring(add(j.footR, mul(n, t)), 0.046, 0.009, n, { k: 0.003 }); s.ball(add(j.footR, [0.01, 0.08, 0.05]), 0.016, { k: 0.004 });
    }, 0.015, 0.8);
  }, -0.02);
  // naked child before her points to the writing, a cross in the left hand
  s.at({ pos: [0.1, 0.17, 0.46], scale: 1.1, ry: -4 }, () => figure(s, 0.02, { ...kid, side: -5, head: { yaw: -62, pitch: 2 }, footR: [-0.14, 0.12, -0.02], kneeR: [-0.2, 0, 1], footL: [0.03, 0.07, 0.12], handR: [-0.44, 1.26, 0.1], elbowR: [-0.5, -1, 0], palmR: open([0, -1, 0], [-1, 0.1, 0.1], 0.5), handL: [0.44, 1.22, 0.2], elbowL: [0.6, -1, 0], holdL: [0.08, 1, 0.1] }, (c) => { plump(c); s.detail(() => { const g = c.j.gripL, d = norm([0.08, 1, 0.1] as V3); s.slab(add(g, mul(d, 0.05)), [0.05, 0.36, 0.045], 0.004, { k: 0.003, rz: -5 }); s.slab(add(g, mul(d, 0.13)), [0.2, 0.05, 0.045], 0.004, { k: 0.003, rz: -5 }); }, 0.015, 0.8); }));
  // elephant at her left, a monkey under her knee, the bearded mask at the seat
  s.at({ pos: [0.02, 0.1, 0.12] }, () => s.piece(() => {
    s.ell([0.78, 1.02, -0.1], [0.21, 0.36, 0.3], { k: 0.05 }); s.ell([0.86, 1.22, -0.04], [0.16, 0.2, 0.22], { k: 0.05 });
    s.sheet([[[0.8, 1.42, 0.0], [0.78, 1.1, 0.12], [0.78, 0.86, 0.12]], [[0.66, 1.42, 0.12], [0.6, 1.1, 0.26], [0.67, 0.84, 0.22]]], 0.045, { k: 0.02 });
    strand(s, [[0.93, 1.08, 0.1], [0.98, 0.84, 0.22], [0.97, 0.58, 0.26], [0.93, 0.34, 0.28], [1.0, 0.22, 0.34]], [0.15, 0.115, 0.085, 0.06, 0.045], { k: 0.04, wrinkle: { n: 22, amp: 0.012 } });
    strand(s, [[0.88, 0.98, 0.24], [0.95, 0.8, 0.38], [1.06, 0.66, 0.44]], [0.05, 0.042, 0.012], { k: 0.008 });
    s.ball([0.98, 1.2, 0.1], 0.026, { k: 0.004 }); s.ring([0.98, 1.2, 0.095], 0.04, 0.012, [0.5, 0, 1], { k: 0.01 });
    rock(s, [0.78, 0.36, -0.12], [0.24, 0.3, 0.24], 3);
  }, 0.022));
  s.piece(() => {
    s.ell([-0.42, 0.52, 0.1], [0.15, 0.26, 0.18], { k: 0.03 }); s.ell([-0.36, 0.86, 0.2], [0.095, 0.1, 0.1], { k: 0.03 }); s.ell([-0.35, 0.83, 0.285], [0.05, 0.045, 0.045], { k: 0.015 }); s.tube([[-0.39, 0.815, 0.325], [-0.31, 0.815, 0.325]], 0.006, { k: 0.004, cut: true });
    for (const e of SIDES) { s.ell([-0.355 + e * 0.03, 0.88, 0.285], [0.016, 0.013, 0.014], { k: 0.006, cut: true }); s.ell([-0.36 + e * 0.1, 0.87, 0.2], [0.02, 0.036, 0.03], { k: 0.008 }); }
    strand(s, [[-0.26, 0.64, 0.2], [-0.2, 0.44, 0.34], [-0.21, 0.24, 0.42]], [0.055, 0.045, 0.034], { k: 0.02 }); for (let i = 0; i < 4; i++) s.tube([[-0.235 + i * 0.018, 0.23, 0.43], [-0.24 + i * 0.025, 0.2, 0.5]], 0.012, { k: 0.004 });
    strand(s, [[-0.56, 0.62, 0.1], [-0.7, 0.42, 0.16], [-0.74, 0.22, 0.1], [-0.62, 0.21, 0.26], [-0.44, 0.24, 0.32]], [0.05, 0.05, 0.042, 0.036, 0.024], { k: 0.02, bump: { size: 0.05, amp: 0.01 } });
  }, 0.02);
  s.piece(() => { const p: V3 = [-0.66, 1.18, 0.0], b = turnTo([-1, 0, 0.45]); mask(s, p, 0.25, b, { sad: true }); for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5, o = (x: number, y: number, z: number) => add(p, add(add(mul(b[0], x), mul(b[1], y)), mul(b[2], z))); strand(s, [o(u * 0.13, -0.14, 0.1), o(u * 0.13, -0.28, 0.1), o(u * 0.08, -0.4, 0.06)], [0.035, 0.034, 0.012], { k: 0.01 }); } }, 0.022);
  // buds and leaves on the plate
  s.piece(() => { for (const [x, z, r] of [[-0.3, 0.5, 20], [0.4, 0.52, -40], [-0.18, 0.54, 60]]) { s.ell([x, 0.215, z], [0.07, 0.035, 0.045], { k: 0.004, ry: r }); s.ell([x + 0.08, 0.205, z + 0.02], [0.09, 0.016, 0.035], { k: 0.006, ry: r + 25 }); } }, 0.016);
}

function africa(s: Sculpt) {
  base(s, 96000, 1.72, 1.2); s.piece(() => { s.slab([0.05, 0.64, -0.24], [0.95, 1.06, 0.62], 0.02, { k: 0.01 }); s.slab([0.08, 0.42, 0.2], [0.72, 0.52, 0.42], 0.02, { k: 0.01, rx: -14 }); }, 0.03);
  sit(s, { hair: 'none', headScale: 1.06, girth: 0.98, traits: { nose: 1.05, lips: 1.5, brow: 0.5, jaw: 1.05, hollow: 0.2 }, side: 2, lean: 4, head: { yaw: -26, pitch: 14 }, footL: [0.0, 0.07, 0.5], kneeL: [0.1, 0.5, 1], footR: [-0.5, 0.14, 0.1], kneeR: [-1.5, 0.4, 1], handR: [-0.36, 0.58, 0.3], elbowR: [-1, 0.1, -0.5], palmR: open([0.6, 0, 0.6], [0.1, -1, 0.3], 0.5), handL: [0.33, 0.86, 0.16], elbowL: [1, 0.4, -0.2], fistL: true }, (c) => {
    const { j, F, T } = c, H = headOf(c);
    // wrap from the hips over the right thigh to the ground
    s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return T(Math.sin(a) * 0.165, 0.02, Math.cos(a) * 0.135 + 0.01); }), 0.03, { k: 0.01, folds: { n: 4, amp: 0.006, twist: 4 } });
    cloth(s, C, 1, [[T(-0.17, 0.02, 0.03), T(-0.05, -0.01, 0.15), T(0.1, 0.01, 0.13), T(0.17, 0.02, 0.02)], [add(lerp(j.pelvis, j.kneeR, 0.6), [-0.06, 0.09, 0]), add(lerp(j.kneeR, j.kneeL, 0.45), [0, 0.04, -0.1]), add(lerp(j.pelvis, j.kneeL, 0.55), [-0.02, 0.11, 0]), add(lerp(j.pelvis, j.kneeL, 0.5), [0.12, 0.02, 0])], [add(j.kneeR, [-0.02, 0.02, 0.09]), [-0.13, 0.42, 0.3], [-0.04, 0.4, 0.3], add(lerp(j.pelvis, j.kneeL, 0.6), [0.13, -0.12, 0])], [[-0.3, 0.16, 0.24], [-0.16, 0.06, 0.32], [-0.06, 0.08, 0.33], [0.05, 0.3, 0.3]]], { folds: 9, amp: 0.042, top: 0.5, seed: 5, hem: 0.06 });
    folds(s, [0, 1, 2, 3, 4].map((i): V3[] => [T(0.13 - i * 0.05, 0.0, 0.14), add(lerp(j.kneeR, j.kneeL, 0.6 - i * 0.12), [0, 0.03 - i * 0.02, -0.05]), [-0.06 - i * 0.05, 0.35 - i * 0.04, 0.32]]), 0.02);
    cloth(s, C, 1, [[[0.09, 0.62, 0.2], [0.17, 0.6, 0.12]], [[0.1, 0.4, 0.26], [0.2, 0.38, 0.16]], [[0.12, 0.12, 0.3], [0.25, 0.1, 0.2]]], { folds: 4, amp: 0.045, top: 0.6, seed: 8, hem: 0.05 });
    // strap across the breast and a cord round the neck
    strand(s, [F(-0.075, 0.5, 0.008), F(-0.01, 0.4, 0.012), F(0.07, 0.24, 0.01), F(0.14, 0.12, 0.01)], 0.012, { k: 0.004 });
    strand(s, [F(0.075, 0.5, 0.008), F(0.035, 0.42, 0.01), F(-0.01, 0.4, 0.014)], 0.01, { k: 0.004 });
    s.detail(() => {
      // striped headcloth with lappets, vulture cap with the feathers standing up
      s.ell(H(0, 0.06, -0.02), [0.108, 0.1, 0.12], { k: 0.006 }); s.ell(H(0, -0.035, 0.1), [0.072, 0.095, 0.075], { k: 0.01, cut: true });
      for (const e of SIDES) { strand(s, [H(e * 0.1, 0.06, 0.0), H(e * 0.125, -0.04, 0.0), H(e * 0.12, -0.14, 0.03), add(H(e * 0.115, -0.23, 0.06), [0, 0, 0])], [0.035, 0.05, 0.05, 0.05], { k: 0.01, squash: [norm(add(mul(H.f, 1), mul(H.x, e * 0.7))), 0.5] }); for (let i = 0; i < 6; i++) s.tube([H(e * 0.085, -0.05 - i * 0.032, 0.045 + i * 0.003), H(e * 0.125, -0.05 - i * 0.032, 0.03 + i * 0.003), H(e * 0.16, -0.05 - i * 0.032, 0.0)], 0.005, { k: 0.004, cut: true }); s.ell(H(e * 0.1, -0.015, 0.035), [0.014, 0.03, 0.02], { k: 0.006 }); }
      s.ring(H(0, 0.055, 0.0), 0.108, 0.013, norm(add(H.u, mul(H.f, -0.18))), { k: 0.004 });
      for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; strand(s, [H(u * 0.02, 0.085, 0.115), H(u * 0.045, 0.145, 0.085), H(u * 0.075, 0.195, 0.02), H(u * 0.1, 0.225 - Math.abs(u) * 0.02, -0.06)], [0.012, 0.016, 0.02, 0.013], { k: 0.004, squash: [norm(add(H.f, mul(H.u, 0.4))), 0.6] }); }
      strand(s, [H(0, 0.07, 0.125), H(0, 0.1, 0.145), H(0, 0.12, 0.13)], [0.016, 0.02, 0.012], { k: 0.004 });
    }, 0.014, 0.8);
  }, 0.02);
  s.at({ pos: [-0.56, 0.17, 0.44] }, () => {
    // column of Hathor: cow's head with horns and disc on a tapering shaft
    s.piece(() => { s.tube([[0, 0.05, 0], [0, 0.72, 0], [0, 1.2, 0]], [0.06, 0.085, 0.13], { k: 0.01, squash: [[0, 0, 1], 0.7] }); s.slab([0, 1.21, 0], [0.32, 0.06, 0.22], 0.01, { k: 0.006 }); s.ell([0, 1.36, 0.02], [0.1, 0.13, 0.12], { k: 0.02 }); s.ell([0, 1.27, 0.11], [0.065, 0.075, 0.08], { k: 0.03 }); for (const e of SIDES) { s.ball([e * 0.028, 1.27, 0.185], 0.012, { k: 0.004, cut: true }); s.ell([e * 0.065, 1.39, 0.1], [0.024, 0.018, 0.02], { k: 0.006 }); s.tube([[e * 0.09, 1.38, 0.0], [e * 0.2, 1.39, 0.02], [e * 0.29, 1.34, 0.04]], [0.03, 0.05, 0.015], { k: 0.01, squash: [[0, 0.5, 1], 0.4] }); strand(s, [[e * 0.05, 1.47, 0.0], [e * 0.13, 1.54, 0.0], [e * 0.12, 1.65, 0.02], [e * 0.07, 1.71, 0.03]], [0.035, 0.032, 0.025, 0.01], { k: 0.01 }); } s.drum([0, 1.6, -0.01], [0, 1.6, 0.05], 0.095, { k: 0.004 }); }, 0.018);
  });
  // colossal head of a pharaoh at her left, looking away
  s.at({ pos: [0.66, 0.2, 0.0], ry: 78, scale: 1 }, () => {
    s.piece(() => {
      s.ell([0, 1.16, 0.06], [0.19, 0.31, 0.24], { k: 0.04 }); s.ell([0, 0.98, 0.14], [0.145, 0.18, 0.15], { k: 0.04 });
      s.ell([0, 1.29, -0.02], [0.25, 0.17, 0.26], { k: 0.03 });
      for (const e of SIDES) { s.sheet([[[e * 0.17, 1.35, 0.12], [e * 0.27, 1.3, -0.08]], [[e * 0.23, 1.0, 0.12], [e * 0.38, 0.95, -0.08]], [[e * 0.16, 0.42, 0.18], [e * 0.36, 0.42, -0.05]]], 0.08, { k: 0.015 }); for (let i = 0; i < 9; i++) s.tube([[e * (0.17 + 0.02 * Math.min(3, i)), 1.24 - i * 0.092, 0.18], [e * (0.33 + 0.014 * Math.min(3, i)), 1.22 - i * 0.092, 0.02]], 0.011, { k: 0.008, cut: true }); s.ell([e * 0.185, 1.14, 0.06], [0.025, 0.065, 0.04], { k: 0.01 }); s.ell([e * 0.08, 1.19, 0.275], [0.046, 0.02, 0.022], { k: 0.008 }); s.tube([[e * 0.03, 1.245, 0.295], [e * 0.085, 1.262, 0.28], [e * 0.15, 1.235, 0.215]], [0.011, 0.014, 0.008], { k: 0.01 }); }
      s.tube([[0, 1.24, 0.29], [0, 1.09, 0.35]], [0.03, 0.045], { k: 0.02 }); for (const y of [1.018, 0.985]) s.tube([[-0.068, y, 0.265], [0, y + (y > 1 ? 0.004 : -0.004), 0.305], [0.068, y, 0.265]], [0.01, 0.024, 0.01], { k: 0.008 });
      s.slab([0, 1.36, 0.17], [0.4, 0.05, 0.2], 0.015, { k: 0.01 }); s.tube([[0, 0.86, 0.24], [0, 0.58, 0.27]], [0.04, 0.062], { k: 0.008 });
      s.slab([0, 0.3, 0], [0.5, 0.5, 0.36], 0.03, { k: 0.03 });
    }, 0.02);
  });
  // paw of the sphinx at her right
  s.piece(() => { s.ell([-0.66, 0.36, 0.05], [0.2, 0.18, 0.34], { k: 0.04 }); for (let i = 0; i < 4; i++) { const x = -0.81 + i * 0.1; s.ell([x, 0.27, 0.42], [0.056, 0.085, 0.13], { k: 0.012 }); s.tube([[x, 0.25, 0.52], [x, 0.2, 0.56]], [0.022, 0.008], { k: 0.006 }); } }, 0.022);
}

// ---- Kunsthistorisches Museum: seen only from afar on the free photographs, the figures after the usual type of these allegories
const matron: HumanOpt = { footR: [-0.12, 0.07, 0.34], kneeR: [-0.3, 0.4, 1], footL: [0.2, 0.1, 0.4], kneeL: [0.35, 0.4, 1] };
function painting(s: Sculpt) {
  base(s, 84000); block(s);
  sit(s, { ...matron, hair: 'bun', head: { yaw: 16, pitch: 4 }, side: -3, handL: [0.36, 0.86, 0.32], elbowL: [1, -0.2, -0.2], palmL: open([0, 1, 0.2], [0.2, 0.1, 1], 0.5), handR: [-0.3, 1.2, 0.34], elbowR: [-1, -0.4, 0], holdR: [-0.5, 0.75, 0.4], gripRadius: 0.01 }, (c) => {
    const { j } = c; bodice(c, C, { waist: 0.2, seed: 5 }); decollete(c, 5); lap(c, C, { hem: 0.02, seed: 7, lines: 7, wide: 1.12}); laurel(c, undefined, 0.1); swag(c, C, -1, 0.42, 4, 0.05);
    s.detail(() => { const p = add(j.gripL, [0.02, 0.06, 0.04]), b = turnTo([0.1, 1, 0.55], [0, 0, -1]); s.slab(p, [0.34, 0.24, 0.022], 0.01, { k: 0.004, basis: b }); s.ell(add(p, mul(b[0], 0.16)), [0.1, 0.12, 0.012], { k: 0.01, basis: b }); for (let i = 0; i < 6; i++) s.ball(add(p, add(add(mul(b[0], -0.13 + i * 0.045), mul(b[1], 0.07 - 0.02 * (i % 2))), mul(b[2], 0.014))), 0.02, { k: 0.004 }); const g = j.gripR, d = norm([-0.5, 0.75, 0.4] as V3); s.tube([add(g, mul(d, -0.12)), add(g, mul(d, 0.13))], [0.007, 0.009], { k: 0.002 }); s.tube([add(g, mul(d, 0.12)), add(g, mul(d, 0.16)), add(g, mul(d, 0.2))], [0.012, 0.016, 0.004], { k: 0.002 }); }, 0.013, 0.8);
  });
  // youth holding the picture she works on
  s.at({ pos: [0.62, 0.17, 0.12], scale: 1.36, ry: -26 }, () => figure(s, 0.022, { ...youth, side: 4, head: { yaw: -38, pitch: -10 }, footL: [0.14, 0.07, 0.02], footR: [-0.08, 0.1, 0.18], handL: [0.24, 1.06, 0.26], elbowL: [1, 0, 0], handR: [-0.2, 0.72, 0.28], elbowR: [-1, 0, 0] }, (c) => { small(c); s.detail(() => { const p = add(lerp(c.j.gripL, c.j.gripR, 0.5), [0, 0.04, 0.05]), b = turnTo([-0.35, 0.15, 1]); s.slab(p, [0.5, 0.62, 0.04], 0.004, { k: 0.003, basis: b }); for (const e of SIDES) { s.slab(add(p, add(mul(b[0], e * 0.25), mul(b[2], 0.02))), [0.05, 0.66, 0.05], 0.008, { k: 0.004, basis: b }); s.slab(add(p, add(mul(b[1], e * 0.31), mul(b[2], 0.02))), [0.54, 0.05, 0.05], 0.008, { k: 0.004, basis: b }); } s.ell(add(p, add(mul(b[2], 0.02), mul(b[1], 0.08))), [0.07, 0.09, 0.025], { k: 0.01, basis: b }); s.ell(add(p, add(mul(b[2], 0.02), mul(b[1], -0.12))), [0.14, 0.13, 0.025], { k: 0.02, basis: b }); }, 0.015, 0.8); cloth(s, C, 1, [[[-0.2, 1.0, 0.02], [0, 0.94, 0.16], [0.18, 1.0, 0.04]], [[-0.2, 0.78, 0.06], [0, 0.7, 0.2], [0.19, 0.8, 0.06]]], { folds: 6, amp: 0.03, top: 0.7, seed: 4, hem: 0.04 }); }));
  s.at({ pos: [-0.62, 0.17, 0.26], scale: 0.98, ry: 24 }, () => figure(s, 0.02, { ...kid, hair: 'wavy', pelvis: [0, 0.5, -0.02], head: { yaw: 18, pitch: 20 }, footL: [0.2, 0.06, 0.3], kneeL: [0.4, 0.5, 1], footR: [-0.16, 0.06, 0.34], kneeR: [-0.4, 0.5, 1], handL: [0.12, 0.72, 0.38], elbowL: [1, 0, 0], handR: [-0.1, 0.78, 0.38], elbowR: [-1, 0, 0] }, (c) => { plump(c); rock(s, [0, 0.2, -0.05], [0.26, 0.2, 0.22], 4); s.detail(() => { const p = add(lerp(c.j.gripL, c.j.gripR, 0.5), [0, -0.1, 0.03]); s.tube([add(p, [0, -0.06, 0]), add(p, [0, 0, 0]), add(p, [0, 0.07, 0])], [0.09, 0.12, 0.13], { k: 0.005 }); s.ell(add(p, [0, 0.13, 0]), [0.1, 0.06, 0.1], { k: 0.004, cut: true }); s.tube([add(p, [0.02, 0.05, 0]), add(p, [0.05, 0.24, 0.02])], [0.03, 0.016], { k: 0.004 }); }, 0.016, 0.8); }));
}
function sculpture(s: Sculpt) {
  base(s, 84000); block(s);
  sit(s, { ...matron, hair: 'wavy', head: { yaw: -30, pitch: 10 }, side: 4, twist: -8, handL: [0.16, 1.02, 0.36], elbowL: [1, -0.3, 0], holdL: [0.5, 0.7, -0.5], gripRadius: 0.018, handR: [-0.3, 0.92, 0.42], elbowR: [-1, -0.2, 0], holdR: [-0.6, 0.2, 0.7] }, (c) => {
    const { j } = c, H = headOf(c); bodice(c, C, { waist: 0.2, seed: 8 }); decollete(c, 7); lap(c, C, { hem: 0.02, seed: 9, lines: 7, wide: 1.12});
    cloth(s, C, 1, [[add(j.shoulderL, [-0.04, 0.07, 0.03]), add(j.shoulderL, [0.02, 0.06, -0.08])], [add(j.shoulderL, [0.05, -0.3, -0.1]), add(j.shoulderL, [0.0, -0.3, -0.2])], [[0.28, 0.6, 0.0], [0.2, 0.55, -0.2]]], { folds: 5, amp: 0.045, top: 0.5, seed: 6 });
    s.detail(() => { for (const y of [0.07, 0.1]) s.ring(H(0, y, -0.008), 0.099 - (y - 0.07) * 0.2, 0.008, norm(add(H.u, mul(H.f, -0.42))), { k: 0.004 }); const g = j.gripL, d = norm([0.5, 0.7, -0.5] as V3); s.tube([add(g, mul(d, -0.12)), add(g, mul(d, 0.12))], [0.02, 0.018], { k: 0.003 }); s.drum(add(g, mul(d, 0.1)), add(g, mul(d, 0.24)), 0.052, { k: 0.005 }); const r = j.gripR, e = norm([-0.6, -0.25, 0.7] as V3); s.tube([add(r, mul(e, -0.08)), add(r, mul(e, 0.12))], [0.014, 0.01], { k: 0.002 }); }, 0.014, 0.8);
  }, 0.12);
  // bust on a block at her right on which she works
  s.piece(() => { s.slab([-0.62, 0.6, 0.18], [0.44, 0.86, 0.42], 0.015, { k: 0.008 }); s.slab([-0.62, 1.03, 0.18], [0.52, 0.06, 0.48], 0.01, { k: 0.006 }); }, 0.026);
  s.at({ pos: [-0.62, -0.3, 0.18], scale: 1.08, ry: 24 }, () => figure(s, 0.018, { dress: 'nude', muscle: 0.8, hair: 'curly', beard: 'curly', headScale: 1.1, handL: [0.3, 0.7, 0], handR: [-0.3, 0.7, 0] }, () => { s.slab([0, 0.465, 0], [1.4, 1.6, 1.2], 0, { k: 0.01, cut: true }); for (const e of SIDES) s.slab([e * 0.36, 1.35, 0], [0.32, 0.6, 0.6], 0.02, { k: 0.02, cut: true }); s.tube([[0, 1.24, 0], [0, 1.34, 0]], [0.09, 0.12], { k: 0.02 }); }));
  s.at({ pos: [0.68, 0.17, 0.16], scale: 1.06, ry: -22 }, () => figure(s, 0.02, { ...kid, footL: [0.12, 0.07, 0], footR: [-0.1, 0.07, 0.12], head: { yaw: -14, pitch: 4 }, handL: [0.2, 1.02, 0.26], elbowL: [1, 0, 0], handR: [-0.12, 0.84, 0.3], elbowR: [-1, 0, 0] }, (c) => { plump(c); s.detail(() => statuette(s, add(lerp(c.j.gripL, c.j.gripR, 0.5), [0.0, -0.18, 0.05]), 0.6, 0.014, 'venus', 0), 0.014, 0.8); }));
}
function architecture(s: Sculpt) {
  base(s, 84000); block(s);
  sit(s, { ...matron, hair: 'bun', head: { yaw: -12, pitch: 6 }, side: -3, handR: [-0.36, 0.86, 0.34], elbowR: [-1, 0, -0.1], palmR: open([0, -1, 0.1], [0.1, -0.2, 1], 0.4), handL: [0.38, 1.12, 0.3], elbowL: [1, -0.5, 0], holdL: [0.1, 1, 0.1] }, (c) => {
    const { j } = c, H = headOf(c); bodice(c, C, { waist: 0.2, seed: 11 }); lap(c, C, { hem: 0.02, seed: 12, lines: 7, wide: 1.12}); swag(c, C, 1, 0.45, 6, 0.0); veil(c, C, { low: 0.16, back: 0.02 });
    s.detail(() => {
      // mural crown
      const p = H(0, 0.125, 0.0); s.drum(p, add(p, mul(H.u, 0.07)), 0.1, { k: 0.004 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = add(p, add(mul(H.x, Math.sin(a) * 0.092), mul(H.f, Math.cos(a) * 0.092))); s.drum(q, add(q, mul(H.u, 0.105)), 0.028, { k: 0.003 }); }
      const g = j.gripL; for (const e of SIDES) s.tube([add(g, [0, 0.16, 0]), add(g, [e * 0.045, -0.06, 0.02]), add(g, [e * 0.09, -0.24, 0.04])], [0.014, 0.012, 0.004], { k: 0.003 }); s.ball(add(g, [0, 0.17, 0]), 0.024, { k: 0.004 });
      // plan unrolled over the knee
      const q = add(j.kneeR, [0.0, 0.0, 0.0]); s.sheet([[-0.12, -0.02], [0, 0.0], [0.12, 0.0]].map(([x]) => [[0.1, -0.05], [0.09, 0.09], [-0.08, 0.13], [-0.32, 0.1]].slice().reverse().map(([y, z]): V3 => add(q, [x, 0.09 - (y > 0 ? 0 : 0) - Math.max(0, z > 0 ? (0.1 - y) * 0.0 : 0), 0.0 + y]))), 0.018, { k: 0.003 }); s.drum(add(q, [-0.15, 0.1, 0.12]), add(q, [0.15, 0.1, 0.12]), 0.026, { k: 0.003 });
    }, 0.014, 0.8);
  });
  // youth with the model of a domed building, a capital beside the seat
  s.at({ pos: [-0.64, 0.17, 0.14], scale: 1.34, ry: 24 }, () => figure(s, 0.022, { ...youth, hair: 'curly', head: { yaw: 34, pitch: -12 }, footR: [-0.14, 0.07, 0.02], footL: [0.08, 0.1, 0.2], handR: [-0.2, 0.86, 0.3], elbowR: [-1, 0, 0], palmR: open([0, 1, 0], [0.4, 0, 1], 0.3), handL: [0.18, 0.9, 0.3], elbowL: [1, 0, 0], palmL: open([0, 1, 0], [-0.4, 0, 1], 0.3) }, (c) => { small(c); cloth(s, C, 1, [[[-0.18, 0.99, 0.02], [0, 0.93, 0.16], [0.18, 1.0, 0.04]], [[-0.19, 0.75, 0.05], [0, 0.66, 0.2], [0.19, 0.78, 0.06]]], { folds: 6, amp: 0.03, top: 0.7, seed: 9, hem: 0.04 }); s.detail(() => { const p = add(lerp(c.j.gripL, c.j.gripR, 0.5), [0, 0.03, 0.05]); s.slab(add(p, [0, 0.02, 0]), [0.4, 0.04, 0.3], 0.004, { k: 0.003 }); s.slab(add(p, [0, 0.1, 0]), [0.32, 0.14, 0.22], 0.004, { k: 0.003 }); for (let i = 0; i < 5; i++) s.tube([add(p, [-0.14 + i * 0.07, 0.04, 0.125]), add(p, [-0.14 + i * 0.07, 0.16, 0.125])], 0.013, { k: 0.002 }); s.slab(add(p, [0, 0.175, 0.01]), [0.36, 0.025, 0.28], 0.003, { k: 0.003 }); s.drum(add(p, [0, 0.18, 0]), add(p, [0, 0.25, 0]), 0.085, { k: 0.003 }); s.ell(add(p, [0, 0.26, 0]), [0.088, 0.1, 0.088], { k: 0.004 }); s.tube([add(p, [0, 0.35, 0]), add(p, [0, 0.41, 0])], [0.02, 0.012], { k: 0.003 }); }, 0.014, 0.8); }));
  s.piece(() => { const x = 0.66, z = 0.18; s.drum([x, 0.17, z], [x, 0.55, z], 0.2, { k: 0.006 }); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; s.tube([[x + Math.cos(a) * 0.205, 0.17, z + Math.sin(a) * 0.205], [x + Math.cos(a) * 0.205, 0.52, z + Math.sin(a) * 0.205]], 0.024, { k: 0.006, cut: true }); } s.ring([x, 0.56, z], 0.2, 0.024, [0, 1, 0], { k: 0.004 }); s.slab([x, 0.74, z], [0.5, 0.07, 0.42], 0.01, { k: 0.005 }); s.ell([x, 0.64, z], [0.21, 0.09, 0.2], { k: 0.01 }); for (const e of SIDES) for (const f of SIDES) s.tube(Array.from({ length: 16 }, (_, i): V3 => { const t = i / 15, a = t * 9, r = 0.085 * (1 - 0.8 * t); return [x + e * (0.21 + Math.cos(a) * r), 0.64 + Math.sin(a) * r, z + f * 0.17]; }), 0.022, { k: 0.006 }); }, 0.022);
}
function crafts(s: Sculpt) {
  base(s, 84000); block(s);
  sit(s, { ...matron, hair: 'bob', head: { yaw: 22, pitch: 12 }, side: 3, handL: [0.42, 0.9, 0.3], elbowL: [1, -0.3, 0], palmL: open([-1, 0, 0.2], [0, 0.2, 1], 0.5), handR: [-0.32, 0.86, 0.3], elbowR: [-1, 0, -0.1], holdR: [-0.3, 0.6, 0.7] }, (c) => {
    const { j } = c; bodice(c, C, { waist: 0.19, seed: 15 }); decollete(c, 9); lap(c, C, { hem: 0.02, seed: 16, lines: 7, wide: 1.12}); laurel(c, undefined, 0.102);
    cloth(s, C, 1, [[add(j.shoulderR, [-0.04, 0.06, -0.04]), add(j.shoulderR, [0.06, 0.07, -0.06])], [add(j.shoulderR, [-0.1, -0.3, -0.12]), add(j.shoulderR, [0.05, -0.3, -0.2])], [[-0.3, 0.55, -0.05], [-0.16, 0.5, -0.2]]], { folds: 5, amp: 0.045, top: 0.5, seed: 6 });
    s.detail(() => { const g = j.gripR, d = norm([-0.3, 0.6, 0.7] as V3), h = norm(cross(d, [0, 1, 0])); s.tube([add(g, mul(d, -0.14)), add(g, mul(d, 0.16))], 0.014, { k: 0.003 }); s.drum(add(add(g, mul(d, 0.16)), mul(h, -0.06)), add(add(g, mul(d, 0.16)), mul(h, 0.05)), 0.03, { k: 0.004 }); s.tube([add(add(g, mul(d, 0.16)), mul(h, 0.05)), add(add(g, mul(d, 0.16)), mul(h, 0.11))], [0.026, 0.008], { k: 0.004 }); }, 0.014, 0.8);
  }, -0.08);
  // two-handled vase at her left, a child garlanding it
  s.piece(() => { const p = (y: number): V3 => [0.52, y, 0.16]; s.slab([0.52, 0.42, 0.14], [0.44, 0.5, 0.42], 0.012, { k: 0.006 }); s.tube([p(0.67), p(0.72), p(0.76), p(0.9), p(1.1), p(1.3), p(1.4), p(1.52), p(1.58)], [0.13, 0.12, 0.06, 0.15, 0.23, 0.21, 0.12, 0.11, 0.16], { k: 0.006 }); s.ring(p(1.59), 0.15, 0.02, [0, 1, 0], { k: 0.004 }); for (const y of [1.02, 1.27]) s.ring(p(y), y > 1.1 ? 0.225 : 0.205, 0.015, [0, 1, 0], { k: 0.004 }); for (const e of SIDES) strand(s, [[0.52 + e * 0.11, 1.5, 0.16], [0.52 + e * 0.27, 1.52, 0.16], [0.52 + e * 0.3, 1.36, 0.16], [0.52 + e * 0.2, 1.24, 0.16]], [0.024, 0.026, 0.026, 0.024], { k: 0.008 }); for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; s.ell([0.52 + Math.sin(a) * 0.225, 1.15, 0.16 + Math.cos(a) * 0.225], [0.03, 0.055, 0.03], { k: 0.012 }); } }, 0.02);
  s.at({ pos: [0.8, 0.17, 0.36], scale: 0.98, ry: -40 }, () => figure(s, 0.02, { ...kid, footL: [0.12, 0.07, 0], footR: [-0.1, 0.07, 0.1], head: { yaw: -30, pitch: -14 }, handR: [-0.24, 1.36, 0.2], elbowR: [-1, 0, 0], handL: [0.2, 0.9, 0.3], elbowL: [1, 0, 0] }, plump));
  s.at({ pos: [-0.66, 0.17, 0.2], scale: 1.3, ry: 20 }, () => figure(s, 0.022, { ...youth, hair: 'short', pelvis: [0, 0.52, -0.08], lean: 10, head: { yaw: 12, pitch: 18 }, footL: [0.16, 0.07, 0.3], kneeL: [0.3, 0.6, 1], footR: [-0.16, 0.07, 0.24], kneeR: [-0.4, 0.5, 1], handL: [0.14, 0.8, 0.4], elbowL: [1, 0, 0], handR: [-0.12, 0.92, 0.38], elbowR: [-1, 0, 0], holdR: [0.6, -0.4, 0.4], gripRadius: 0.01 }, (c) => { s.slab([0, 0.22, -0.1], [0.36, 0.42, 0.34], 0.02, { k: 0.02 }); cloth(s, C, 1, [[[-0.17, 0.58, 0.0], [0, 0.56, 0.12], [0.17, 0.58, 0.0]], [add(lerp(c.j.pelvis, c.j.kneeR, 0.7), [-0.06, 0.06, 0]), add(lerp(c.j.kneeL, c.j.kneeR, 0.5), [0, 0, -0.04]), add(lerp(c.j.pelvis, c.j.kneeL, 0.7), [0.06, 0.06, 0])], [[-0.2, 0.3, 0.22], [0, 0.26, 0.24], [0.2, 0.3, 0.24]]], { folds: 7, amp: 0.03, top: 0.6, seed: 4, hem: 0.05 }); s.detail(() => { const p = add(c.j.gripL, [-0.04, 0.03, 0.05]), n = norm([-0.25, 0.5, 1] as V3); s.drum(add(p, mul(n, -0.015)), add(p, mul(n, 0.015)), 0.16, { k: 0.004 }); s.ring(p, 0.155, 0.02, n, { k: 0.004 }); s.ring(p, 0.09, 0.012, n, { k: 0.004 }); s.ell(add(p, mul(n, 0.02)), [0.045, 0.045, 0.03], { k: 0.01 }); s.tube([add(c.j.gripR, [0.07, -0.05, 0.05]), add(c.j.gripR, [-0.08, 0.06, -0.05])], [0.005, 0.01], { k: 0.002 }); }, 0.014, 0.8); }));
}
void crisp; void kithara; void book; void cross;

const N = 'Naturhistorisches Museum', H = 'Kunsthistorisches Museum';
export default works(
  fixed(['nhm-europa'], { id: 'nhm-europa', name: 'Europa', about: 'Europe with crown and torch, at her knee a boy with lyre, scroll and palette for the arts.', artist: 'Carl Kundmann', year: 'um 1880', photo: 'nhm-europa', series: N }, europa),
  fixed(['nhm-america-australia'], { id: 'nhm-amerika', name: 'Amerika und Australien', about: 'America as a chief with feathers and peace pipe, at his feet Australia with her child and a wicker shield.', artist: 'Carl Kundmann', year: 'um 1880', photo: 'nhm-amerika', series: N }, america),
  fixed(['nhm-asia'], { id: 'nhm-asien', name: 'Asien', about: 'Asia with a lamp and a tablet of old writing, before her a child with a cross; elephant and monkey beside her.', artist: 'Anton Paul Wagner', year: 'um 1880', photo: 'nhm-asien', series: N }, asia),
  fixed(['nhm-africa'], { id: 'nhm-afrika', name: 'Afrika', about: 'Africa in the headdress of an Egyptian queen, leaning on a column of Hathor and the head of a pharaoh.', artist: 'Anton Paul Wagner', year: 'um 1880', photo: 'nhm-afrika', series: N }, africa),
  fixed(['khm-painting'], { id: 'khm-malerei', name: 'Malerei', about: 'Painting with palette and brush, a youth holds the picture. The free photographs show only the outline of the group.', artist: 'Edmund Hellmer', year: 'um 1880', photo: 'khm-attika-links', series: H }, painting),
  fixed(['khm-sculpture'], { id: 'khm-bildhauerei', name: 'Bildhauerei', about: 'Sculpture with mallet and chisel at work on a bust. The free photographs show only the outline of the group.', artist: 'Johannes Benk', year: 'um 1880', photo: 'khm-attika-links', series: H }, sculpture),
  fixed(['khm-back-group-left'], { id: 'khm-baukunst', name: 'Baukunst', about: 'Architecture with mural crown and compasses. Subject guessed, no free photograph shows the group clearly.', year: 'um 1880', photo: 'khm-attika-links', series: H }, architecture),
  fixed(['khm-back-group-right'], { id: 'khm-kunstgewerbe', name: 'Kunstgewerbe', about: 'Applied arts with hammer, vase and chased dish. Subject guessed, no free photograph shows the group clearly.', year: 'um 1880', photo: 'khm-attika-links', series: H }, crafts),
);

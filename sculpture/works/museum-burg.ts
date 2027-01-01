import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import type { HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { acanthus, cartouche, festoon, reclining } from './palace-lib.ts';
import { SIDES, TAU, bare, bodice, book, cloth, core, crisp, figure, fixed, folds, hipCloth, kithara, lap, laurel, mask, pinions, plumes, rock, roll, sandals, scroll, skirt, strand, sweep, toga, torch, swag, trunk, turnTo, veil, wreath, type Fig, type Side } from './museum-lib.ts';

/** Figures of the Burgtheater besides Apollo and the poets: niches, attics, gables, fountains, the groups on the stage house. */
const STONE = '#dcd5c8', SAND = '#d8c6b0', BRONZE = 'museumVerdigrisDark';
const open = (palm: V3, dir: V3, curl = 0.4, spread = 0.3) => ({ palm, dir, curl, spread });
const start = (s: Sculpt, tone: string, near: number, far: number) => { s.tone = tone; s.nearTris = near; s.farTris = far; };

/** cloth wound round the hips, short, with its end on side sg */
const loin = (c: Fig, cell: number, sg: Side, o: { low?: number; seed?: number; tail?: number } = {}) => {
  const [x, y, z] = c.j.pelvis, q = (a: number, b: number, d: number): V3 => [x + sg * a, y + b, z + d], l = o.low ?? 0.24;
  const R = [[q(-0.19, 0.04, -0.08), q(-0.17, 0.02, 0.09), q(0, -0.02, 0.16), q(0.15, 0.05, 0.12), q(0.2, 0.09, -0.02)], [q(-0.21, -0.06, -0.08), q(-0.19, -0.1, 0.12), q(0, -0.16, 0.19), q(0.17, -0.06, 0.15), q(0.21, -0.01, -0.02)], [q(-0.2, -l * 0.55, -0.08), q(-0.18, -l * 0.8, 0.13), q(-0.02, -l, 0.19), q(0.17, -l * 0.6, 0.16), q(0.21, -0.1, -0.02)]];
  const g = sg > 0 ? R : R.map((r) => [...r].reverse());
  cloth(c.s, cell, 1, g, { folds: 6, amp: 0.022, top: 0.6, seed: o.seed ?? 3, fall: 0.2, drift: 1.5 });
  const back = [[q(-0.19, 0.04, -0.06), q(-0.1, 0.03, -0.15), q(0.08, 0.05, -0.15), q(0.2, 0.08, -0.03)], [q(-0.2, -l * 0.6, -0.07), q(-0.1, -l, -0.17), q(0.08, -l, -0.17), q(0.21, -l * 0.6, -0.03)]];
  cloth(c.s, cell, 1, sg > 0 ? back.map((r) => [...r].reverse()) : back, { folds: 6, amp: 0.025, top: 0.4, seed: 5, fall: 0.2 });
  roll(c.s, sg, ([[-0.2, 0.05, -0.05], [-0.16, 0.02, 0.1], [0, -0.01, 0.17], [0.15, 0.07, 0.13], [0.21, 0.1, 0]] as V3[]).map((p) => add([sg * x, y, z], p)), 0.032, 2);
  folds(c.s, [0, 1, 2, 3, 4].map((i): V3[] => { const u = i / 4, e = 0.02 * Math.sin(i * 2.3 + (o.seed ?? 3)); return [q(0.19, 0.06 - u * 0.06, 0.06), q(0.06, 0.0 - u * l * 0.62 + e, 0.18), q(-0.09, -0.05 - u * l * 0.8 - e, 0.18), q(-0.19, -0.01 - u * l * 0.62, 0.05)].slice(i % 2 ? 0 : 0, i % 3 === 2 ? 3 : 4); }), 0.0165);
  const t = o.tail ?? 0.35;
  if (t) cloth(c.s, cell, 1, [[q(0.15, 0.08, 0.13), q(0.22, 0.08, 0.05)], [q(0.18, -t * 0.5, 0.17), q(0.27, -t * 0.5, 0.05)], [q(0.17, -t, 0.18), q(0.29, -t * 0.85, 0.05)]].map((r) => (sg > 0 ? r : [...r].reverse())), { folds: 3, amp: 0.035, top: 0.6, seed: 4, hem: 0.04 });
};
/** small sleeping sex of a nude man, as the academies made it */
const nude = ({ s, j }: Fig, k = 1) => s.ell(add(j.pelvis, [0, -0.095 * k, 0.115 * k]), [0.025 * k, 0.036 * k, 0.026 * k], { k: 0.012 });
/** child of three or four, chubby; 1 = 1.8 m */
const putto = (s: Sculpt, cell: number, o: HumanOpt, extra: (c: Fig) => void = () => {}) => figure(s, cell, { child: true, dress: 'nude', hair: 'wavy', girth: 1.28, muscle: 0, headScale: 1.42, locks: { vol: 1.15 }, ...o, neck: -0.085, traits: { hollow: -1, jaw: 0.9, nose: 0.72, long: 0.74, chin: 0.8, eyes: 1.2, lips: 1.1, brow: 0.15, ...o.traits } }, (c) => {
  const { j, T } = c;
  s.ell(T(0, 0.1, 0.055), [0.125, 0.135, 0.105], { k: 0.05 }); s.ball(T(0, 0.08, 0.165), 0.008, { k: 0.006, cut: true });
  for (const e of SIDES) { s.ell(add(j.pelvis, [e * 0.055, -0.05, -0.07]), [0.075, 0.08, 0.075], { k: 0.02 }); s.ell(T(e * 0.062, 0.36, 0.085), [0.06, 0.05, 0.04], { k: 0.025 }); s.ball(T(e * 0.068, 0.35, 0.13), 0.008, { k: 0.004 }); }
  s.tube([T(-0.13, 0.0, 0.05), T(-0.06, -0.035, 0.135), T(0.06, -0.035, 0.135), T(0.13, 0.0, 0.05)], 0.008, { k: 0.012, cut: true }); s.tube([T(-0.12, 0.225, 0.06), T(0, 0.235, 0.135), T(0.12, 0.225, 0.06)], 0.007, { k: 0.014, cut: true });
  for (const [K, F] of [[j.kneeL, j.footL], [j.kneeR, j.footR]]) s.ell(lerp(K, F, 0.38), [0.066, 0.1, 0.07], { k: 0.04 });
  for (const [E, A] of [[j.elbowL, j.handL], [j.elbowR, j.handR]]) { s.ball(lerp(E, A, 0.35), 0.052, { k: 0.04 }); }
  s.ell(add(j.pelvis, [0, -0.09, 0.105]), [0.02, 0.026, 0.022], { k: 0.01 });
  extra(c);
});
/** sheet of music, letter */

// ---- niches under the side pavilions: 2.35 m
function egoism(s: Sculpt) {
  start(s, SAND, 44000, 2400);
  s.stack([{ w: 1.2, d: 0.62, h: 0.2 }], 0);
  s.at({ pos: [-0.08, 0.19, -0.02], scale: 1.17 }, () => figure(s, 0.02, {
    dress: 'nude', muscle: 1.25, girth: 1.06, hair: 'curly', beard: 'curly', age: 0.6, traits: { nose: 1.1, brow: 1.2, frown: 0.5 }, side: 7, head: { yaw: -8, pitch: -3 }, toes: 14,
    footR: [-0.15, 0.07, 0.06], footL: [0.12, 0.07, 0.12], handR: [0.0, 1.36, 0.23], elbowR: [-1, -0.1, 0.1], palmR: open([0.3, 0, -1], [1, 0.15, -0.1], 0.6, 0.25), handL: [0.33, 0.92, 0.2], elbowL: [1, 0, -0.4], palmL: open([-0.1, -1, 0.1], [0.4, -0.5, 0.8], 0.4),
  }, (c) => {
    const { j } = c, cell = 0.02; nude(c);
    // cloth from the crook of the right arm across the hips
    bare(c, [-1, 1], () => {
      cloth(s, cell, 1, [[[-0.2, 1.04, 0.02], [-0.08, 0.98, 0.16], [0.08, 1.03, 0.16], [0.19, 1.08, 0.03]], [[-0.22, 0.94, 0.04], [-0.08, 0.86, 0.19], [0.09, 0.93, 0.18], [0.21, 1.02, 0.03]], [[-0.23, 0.82, 0.05], [-0.09, 0.72, 0.2], [0.08, 0.85, 0.19], [0.21, 0.95, 0.04]]], { folds: 5, amp: 0.022, top: 0.7, seed: 4, fall: 0.2 });
      folds(s, [[[-0.2, 1.0, 0.06], [-0.04, 0.9, 0.18], [0.1, 0.97, 0.17], [0.2, 1.06, 0.03]], [[-0.21, 0.9, 0.06], [-0.05, 0.8, 0.2], [0.1, 0.9, 0.18], [0.2, 1.0, 0.04]], [[-0.19, 1.05, 0.04], [-0.02, 0.98, 0.17], [0.12, 1.03, 0.15], [0.19, 1.08, 0]]], 0.018);
    });
    const E = j.elbowR; // goatskin hanging behind the arm to the ground
    cloth(s, cell, 1, [[add(E, [0.02, 0.05, 0.05]), add(E, [-0.05, 0.05, 0]), add(E, [0.02, 0.04, -0.08])], [[-0.3, 1.0, 0.12], [-0.4, 0.95, 0.02], [-0.25, 0.95, -0.14]], [[-0.26, 0.62, 0.12], [-0.4, 0.55, 0.0], [-0.22, 0.55, -0.16]], [[-0.28, 0.1, 0.05], [-0.38, 0.02, -0.04], [-0.12, 0.02, -0.18]]], { folds: 6, amp: 0.05, top: 0.6, seed: 6, hem: 0.06 });
    for (let i = 0; i < 14; i++) { const y = 0.95 - i * 0.055, x = -0.36 + 0.03 * Math.sin(i * 2); s.tube([[x, y, 0.06], [x - 0.02, y - 0.05, 0.11], [x + 0.02 * Math.sin(i), y - 0.1, 0.1]], [0.02, 0.022, 0.007], { k: 0.01 }); }
    sandals(c, 1);
  }));
  // the starving one crouching at his feet reaches for the grapes
  s.at({ pos: [0.36, 0.19, 0.05], scale: 1.0, ry: -28 }, () => figure(s, 0.02, { dress: 'nude', muscle: 1.1, girth: 0.85, hair: 'curly', age: 0.3, traits: { hollow: 0.8 }, pelvis: [0, 0.24, -0.02], lean: 14, head: { yaw: -30, pitch: -14 }, footL: [0.18, 0.07, 0.2], kneeL: [0.6, 0.6, 1], footR: [-0.12, 0.05, 0.02], kneeR: [-0.2, -0.2, 1], handL: [0.02, 0.1, 0.38], elbowL: [1, 0, 0], handR: [0.02, 0.62, 0.24], elbowR: [-1, 0, 0] }, () => {
    s.ell([0, 0.1, 0], [0.2, 0.12, 0.16], { k: 0.03 });
    s.detail(() => { for (let i = 0; i < 20; i++) { const a = i * 2.4, y = i * 0.012; s.ball([0.05 + Math.sin(a) * (0.07 - y * 0.25), 0.1 - y, 0.42 + Math.cos(a) * (0.05 - y * 0.18)], 0.022, { k: 0.004 }); } }, 0.014, 0.8);
  }));
}
function heroism(s: Sculpt) {
  start(s, SAND, 46000, 2400);
  s.stack([{ w: 1.18, d: 0.62, h: 0.2 }], 0);
  s.piece(() => { rock(s, [0.26, 0.42, 0.0], [0.3, 0.26, 0.22], 3); rock(s, [0.36, 0.62, -0.1], [0.18, 0.18, 0.14], 5); }, 0.022);
  s.at({ pos: [-0.14, 0.19, 0], scale: 1.18 }, () => figure(s, 0.02, {
    dress: 'nude', muscle: 1.2, hair: 'curly', traits: { nose: 1.05, brow: 0.9, frown: 0.3 }, side: 8, head: { yaw: 18, pitch: -4 }, toes: 12,
    footR: [-0.16, 0.07, 0.0], footL: [0.27, 0.27, 0.26], kneeL: [0.55, 0.3, 1], handR: [-0.33, 0.95, 0.14], elbowR: [-1, 0, -0.5], holdR: [-0.55, -0.55, 0.6], gripRadius: 0.014, handL: [0.29, 1.12, 0.2], elbowL: [1, -0.4, -0.3], palmL: open([-1, 0.1, 0.2], [-0.4, 0.3, 0.8], 0.5),
  }, (c) => {
    const { j } = c, cell = 0.02; nude(c);
    cloth(s, cell, 1, [[[-0.05, 0.97, 0.15], [0.07, 0.98, 0.17], [0.2, 0.98, 0.1]], [add(lerp(j.pelvis, j.kneeL, 0.5), [-0.1, 0.06, 0.06]), add(lerp(j.pelvis, j.kneeL, 0.6), [0, 0.1, 0]), add(lerp(j.pelvis, j.kneeL, 0.5), [0.12, 0.02, -0.04])], [[0.0, 0.5, 0.2], [0.09, 0.48, 0.18], [0.16, 0.5, 0.08]], [[-0.02, 0.18, 0.12], [0.06, 0.15, 0.12], [0.15, 0.2, 0.02]]], { folds: 7, amp: 0.045, top: 0.6, seed: 5, hem: 0.05 });
    cloth(s, cell, 1, [[[-0.19, 1.0, -0.06], [-0.1, 1.0, -0.13], [0.1, 1.0, -0.14]], [[-0.3, 0.62, -0.08], [-0.12, 0.6, -0.18], [0.1, 0.6, -0.17]], [[-0.36, 0.42, 0.02], [-0.2, 0.1, -0.12], [0.1, 0.05, -0.18]]], { folds: 7, amp: 0.05, top: 0.5, seed: 8, hem: 0.05 });
    // broken sword
    crisp(s, 0.014, () => { const g = j.gripR, d = norm([-0.55, -0.55, 0.6] as V3), at = (t: number) => add(g, mul(d, t)); s.tube([at(-0.08), at(0.06)], 0.014, { k: 0.002 }); s.ball(at(-0.1), 0.022, { k: 0.003 }); s.slab(at(0.07), [0.12, 0.02, 0.026], 0.004, { k: 0.003, rz: 45 }); s.tube([at(0.07), at(0.27)], [0.021, 0.006], { k: 0.002, squash: [[0.7, -0.7, 0], 0.5] }); });
  }));
  // the child climbs his raised thigh and reaches for the neck
  s.at({ pos: [0.27, 1.02, 0.16], scale: 0.62, ry: -52 }, () => putto(s, 0.016, { pelvis: [0, 0.42, 0], footL: [0.12, 0.02, 0.26], footR: [-0.1, 0.0, 0.22], handR: [-0.2, 1.28, 0.42], elbowR: [-1, 0, 0], handL: [0.24, 0.8, 0.3], head: { yaw: -30, pitch: -14 }, side: -6 }));
}
function love(s: Sculpt) {
  start(s, SAND, 44000, 2400);
  s.stack([{ w: 1.16, d: 0.62, h: 0.2 }], 0);
  s.at({ pos: [-0.08, 0.19, 0], scale: 1.18 }, () => figure(s, 0.02, {
    female: true, dress: 'nude', hair: 'wavy', headScale: 1.04, traits: { lips: 1.15, smile: 0.3, brow: 0.3 }, side: -8, head: { yaw: 20, pitch: 14, tilt: -5 }, toes: 10,
    footL: [0.1, 0.07, 0.02], footR: [-0.13, 0.08, 0.14], kneeR: [0.1, 0, 1], handR: [0.02, 1.36, 0.2], elbowR: [-1, -0.4, 0], palmR: open([0.2, 0, -1], [0.8, 0.5, 0], 0.5), handL: [0.32, 1.0, 0.16], elbowL: [1, 0, -0.4], palmL: open([0, -1, 0.1], [0.2, -0.4, 0.8], 0.4),
  }, (c) => {
    hipCloth(c, 0.02, 1, { y: 0.98, hem: 0.06, low: 0.3, seed: 6, tail: 0.6, slim: true, amp: 0.02 }); sweep(c, 1, 0.94, 0.15, 8, 0.0175); laurel(c, undefined, 0.094);
    c.s.detail(() => { for (const e of SIDES) for (let i = 0; i < 3; i++) strand(s, [add(c.j.head, [e * 0.08, -0.02, -0.03 - i * 0.02]), add(c.j.neck, [e * (0.08 + i * 0.012), 0.02, -0.02]), add(c.j.chest, [e * (0.1 - i * 0.015), 0.08, 0.11]), add(c.j.chest, [e * (0.085 + i * 0.015), -0.02, 0.15])], [0.016, 0.02, 0.018, 0.007], { k: 0.005, folds: { n: 3, amp: 0.003, twist: 14 } }); }, 0.014, 0.8);
  }));
  // Amor with his bow looks up to her
  s.at({ pos: [0.34, 0.19, 0.08], scale: 0.62, ry: -38 }, () => putto(s, 0.016, { footL: [0.12, 0.06, 0], footR: [-0.12, 0.06, 0.1], handR: [-0.24, 1.3, 0.24], elbowR: [-1, 0, 0], handL: [0.34, 0.9, 0.24], holdL: [0.1, 1, 0.2], gripRadius: 0.03, head: { yaw: -20, pitch: -24 } }, (c) => {
    const g = c.j.gripL; for (const e of SIDES) { strand(s, [g, add(g, [0.03, e * 0.26, 0.1]), add(g, [0.03, e * 0.5, 0.0]), add(g, [0.03, e * 0.58, 0.08])], [0.034, 0.032, 0.024, 0.02], { k: 0.004 }); plumes(s, add(c.j.chest, [e * 0.06, 0.06, -0.12]), [e * 0.8, 0.4, -0.5], [e * 0.3, -1, -0.2], 0.55, 0.016, { n: 6 }); }
  }));
  s.at({ pos: [-0.08, 0.19, 0], scale: 1.18 }, () => s.piece(() => trunk(s, 0.02, -0.16, 0.6, 0.09, 2), 0.022));
}
function hate(s: Sculpt) {
  start(s, SAND, 44000, 2400);
  s.stack([{ w: 1.18, d: 0.62, h: 0.2 }], 0);
  s.piece(() => rock(s, [0.3, 0.32, 0.02], [0.24, 0.2, 0.2], 7), 0.022);
  s.at({ pos: [-0.06, 0.19, 0], scale: 1.17 }, () => figure(s, 0.02, {
    dress: 'nude', muscle: 1.45, girth: 1.02, hair: 'none', beard: 'drooping', age: 0.7, shout: true, traits: { nose: 1.15, hook: 0.6, brow: 1.5, frown: 1, hollow: 0.8 }, lean: 6, twist: 14, side: -6, head: { yaw: -30, pitch: 8 }, toes: 14,
    footL: [0.24, 0.2, 0.18], kneeL: [0.4, 0.1, 1], footR: [-0.17, 0.07, -0.04], handR: [-0.36, 0.98, 0.06], elbowR: [-1, 0.1, -0.7], holdR: [0.1, -0.7, 0.7], gripRadius: 0.014, handL: [0.12, 1.3, 0.3], elbowL: [1, 0, 0.1], fistL: true,
  }, (c) => {
    const { j } = c, H = j.head; loin(c, 0.02, 1, { low: 0.36, seed: 5, tail: 0.6 });
    // snakes for hair
    s.detail(() => { s.ell(add(H, [0, 0.05, -0.02]), [0.09, 0.085, 0.1], { k: 0.01 }); for (let i = 0; i < 17; i++) { const a = i * 2.4, q = 0.35 + 0.65 * ((i % 6) / 5), d = norm([Math.sin(a) * q, 1.15 - q, Math.cos(a) * q * 0.9 - 0.25] as V3), x = norm(cross(d, [0.2, 0.3, 1])), o = add(H, mul(d, 0.085)); if (d[2] > 0.75) continue; strand(s, [o, add(add(o, mul(d, 0.05)), mul(x, 0.03)), add(add(o, mul(d, 0.09)), mul(x, -0.02)), add(add(o, mul(d, 0.13)), mul(x, 0.025)), add(o, mul(d, 0.17))], [0.018, 0.019, 0.016, 0.014, 0.016, 0.006], { k: 0.004 }); } }, 0.013, 0.8);
    const S = j.shoulderL; // cloak flying from the left shoulder
    cloth(s, 0.02, 1, [[add(S, [-0.05, 0.06, 0.04]), add(S, [0.03, 0.06, 0]), add(S, [-0.02, 0.04, -0.09])], [add(S, [0.02, -0.2, -0.05]), add(S, [0.15, -0.18, -0.1]), add(S, [-0.02, -0.25, -0.19])], [add(S, [0.06, -0.6, -0.08]), add(S, [0.2, -0.62, -0.1]), add(S, [0.0, -0.65, -0.2])], [add(S, [-0.05, -1.2, -0.05]), add(S, [0.12, -1.15, -0.12]), add(S, [-0.1, -1.25, -0.2])]], { folds: 7, amp: 0.05, top: 0.5, seed: 9, hem: 0.06 });
    crisp(s, 0.013, () => { const g = j.gripR, d = norm([0.1, -0.7, 0.7] as V3), at = (t: number) => add(g, mul(d, t)); s.tube([at(-0.08), at(0.07)], 0.014, { k: 0.002 }); s.ball(at(-0.1), 0.021, { k: 0.003 }); s.limb(add(at(0.07), [-0.055, 0, 0]), add(at(0.07), [0.055, 0, 0]), 0.012, 0.012, { k: 0.003 }); s.tube([at(0.07), at(0.34)], [0.019, 0.005], { k: 0.002 }); });
  }));
}
// ---- rear niches: 2.3 m
function rearPoet(s: Sculpt) {
  start(s, SAND, 30000, 1600); s.stack([{ w: 0.95, d: 0.6, h: 0.16 }], 0);
  s.at({ pos: [0, 0.15, 0], scale: 1.18 }, () => figure(s, 0.022, { dress: 'nude', muscle: 0.9, hair: 'curly', beard: 'full', age: 0.6, head: { yaw: -14, pitch: 8 }, side: 5, footL: [0.16, 0.07, 0.13], footR: [-0.1, 0.07, 0], handR: [-0.03, 1.3, 0.24], elbowR: [-1, -0.6, 0], palmR: open([0.3, 0, -1], [0.8, 0.5, 0], 0.6), handL: [0.3, 0.98, 0.2], elbowL: [1, 0, -0.3], holdL: [0.2, 0.5, 1] }, (c) => {
    bare(c, [-1], () => { toga(c, 0.022, 1, { hem: 0.1, seed: 5, sinus: 0.24, tail: 0.9 }); }); sandals(c); s.detail(() => scroll(s, add(c.j.gripL, [-0.02, -0.05, -0.1]), add(c.j.gripL, [0.03, 0.06, 0.13])), 0.014, 0.8);
  }));
}
function rearMuse(s: Sculpt) {
  start(s, SAND, 30000, 1600); s.stack([{ w: 0.95, d: 0.6, h: 0.16 }], 0);
  s.at({ pos: [0, 0.15, 0], scale: 1.18 }, () => figure(s, 0.022, { female: true, hair: 'bun', headScale: 1.06, head: { yaw: 16, pitch: 6 }, side: -5, footR: [-0.16, 0.07, 0.13], footL: [0.1, 0.07, 0], handL: [0.3, 1.16, 0.28], elbowL: [1, -0.5, -0.2], palmL: open([0, 1, 0.2], [0.1, 0, 1], 0.5), handR: [-0.3, 0.92, 0.18], elbowR: [-1, 0, -0.3], palmR: open([0.7, 0, 0.4], [0, -0.8, 0.5], 0.5) }, (c) => {
    skirt(c, 0.022, { folds: 21, amp: 0.045, seed: 4, hem: 0.02, wide: 0.86 }); bodice(c, 0.022, { waist: 0.2, seed: 5 }); hipCloth(c, 0.022, -1, { y: 1.08, hem: 0.2, low: 0.45, seed: 5, tail: 0.5, slim: true, amp: 0.018 }); sweep(c, -1, 1.04, 0.3, 7, 0.0175); laurel(c, undefined, 0.098);
    s.detail(() => mask(s, add(c.j.gripL, [0.02, 0.09, 0.03]), 0.12, turnTo([0.2, 0, 1]), { sad: true }), 0.014, 0.8);
  }));
}
// ---- fountains in the side aedicules: 2.5 m, 1.3 m wide, relief
function fountain(s: Sculpt) {
  start(s, '#ddd8cc', 46000, 2600);
  s.stack([{ w: 1.42, d: 0.6, h: 0.14 }], 0);
  s.piece(() => {
    // block with a small relief, dolphin above it
    s.slab([-0.33, 0.33, 0.02], [0.72, 0.42, 0.5], 0.012, { k: 0.006 });
    for (let i = 0; i < 5; i++) { const a = -0.56 + i * 0.115; s.ell([a, 0.34 + 0.03 * Math.sin(i * 2), 0.27], [0.045, 0.085, 0.02], { k: 0.01 }); s.ball([a, 0.45 + 0.03 * Math.sin(i * 2), 0.28], 0.026, { k: 0.006 }); }
    strand(s, [[-0.62, 0.66, 0.05], [-0.5, 0.64, 0.14], [-0.4, 0.75, 0.08], [-0.5, 0.92, 0.0], [-0.42, 1.06, 0.05]], [0.05, 0.1, 0.095, 0.06, 0.03], { k: 0.02 });
    s.ell([-0.62, 0.63, 0.08], [0.07, 0.03, 0.045], { k: 0.02 }); for (const e of SIDES) s.tube([[-0.42, 1.05, 0.05], [-0.42 + e * 0.07, 1.12, 0.06], [-0.42 + e * 0.13, 1.1, 0.05]], [0.03, 0.035, 0.01], { k: 0.012 });
    s.ball([-0.56, 0.71, 0.18], 0.017, { k: 0.004 });
    // tripod with a brazier
    for (const [x, z] of [[-0.5, 0.0], [-0.22, 0.0], [-0.36, 0.17]]) { s.tube([[x, 0.54, z], [x, 1.0, z], [x * 0.96, 1.3, z]], [0.024, 0.02, 0.026], { k: 0.006 }); s.ell([x, 1.25, z + 0.02], [0.034, 0.045, 0.034], { k: 0.01 }); }
    s.ring([-0.36, 0.98, 0.05], 0.14, 0.015, [0, 1, 0], { k: 0.004 });
    s.ell([-0.36, 1.36, 0.05], [0.2, 0.12, 0.17], { k: 0.01 }); s.ring([-0.36, 1.42, 0.05], 0.185, 0.02, [0, 1, 0], { k: 0.004 });
  }, 0.02);
  s.at({ pos: [0.18, 0.14, -0.04], scale: 1.27 }, () => figure(s, 0.02, {
    female: true, dress: 'nude', hair: 'long', headScale: 1.04, traits: { nose: 1.05, brow: 0.5, frown: 0.3 }, side: -19, lean: 4, pelvis: [0.1, 0.95, 0], head: { yaw: -34, pitch: -8, tilt: 8 }, toes: 8,
    footL: [0.08, 0.07, 0.06], footR: [-0.14, 0.2, 0.14], kneeR: [-0.4, 0.1, 1], handR: [-0.52, 1.1, 0.26], elbowR: [-1, 0, 0.1], holdR: [0.86, 0.42, 0.12], gripRadius: 0.03, handL: [0.12, 1.31, 0.19], elbowL: [1, -0.5, -0.1], fistL: true,
  }, (c) => {
    const { j, F } = c, cell = 0.02;
    skirt(c, cell, { folds: 17, amp: 0.045, seed: 4, hem: 0.02, wide: 0.85, top: 0.5 });
    bare(c, [1, -1], () => {
      // shift slipped from the shoulders, gathered under the breast
      cloth(s, cell, 1, [[F(-0.17, 0.4, 0.01), F(-0.08, 0.36, 0.012), F(0, 0.33, 0.012), F(0.08, 0.36, 0.012), F(0.17, 0.42, 0.01)], [F(-0.16, 0.28, 0.02), F(-0.07, 0.24, 0.02), F(0, 0.23, 0.02), F(0.07, 0.24, 0.02), F(0.16, 0.3, 0.02)], [F(-0.15, 0.12, 0.02), F(-0.07, 0.1, 0.02), F(0, 0.09, 0.02), F(0.07, 0.1, 0.02), F(0.15, 0.12, 0.02)]], { folds: 9, amp: 0.02, top: 0.8, seed: 5 });
      // drawn to the left hand at the breast
      folds(s, [[F(-0.17, 0.44, 0.02), F(-0.06, 0.36, 0.02), F(0.06, 0.34, 0.02), F(0.13, 0.36, 0.02)], [F(-0.16, 0.34, 0.02), F(-0.04, 0.27, 0.02), F(0.08, 0.3, 0.02), F(0.13, 0.35, 0.02)], [F(-0.14, 0.22, 0.02), F(0.0, 0.2, 0.02), F(0.1, 0.27, 0.02), F(0.14, 0.34, 0.02)], [F(0.15, 0.3, 0.02), F(0.1, 0.18, 0.02), F(0.04, 0.08, 0.02)], [F(-0.1, 0.18, 0.02), F(-0.06, 0.1, 0.02), F(-0.05, 0.02, 0.02)], [F(0.06, 0.24, 0.02), F(0.02, 0.14, 0.02), F(0.0, 0.04, 0.02)]], 0.014);
      hipCloth(c, cell, -1, { y: 1.0, hem: 0.2, low: 0.4, seed: 6, tail: 0, slim: true, amp: 0.012 });
      // thick roll of the mantle, low on her right hip and high on her left
      for (const [d, r] of [[0, 0.05], [0.055, 0.04], [-0.05, 0.036]]) roll(s, 1, [[-0.2, 0.9 + d, 0.05], [-0.1, 0.92 + d, 0.17], [0.05, 0.98 + d * 0.8, 0.2], [0.19, 1.07 + d * 0.5, 0.12], [0.25, 1.1 + d * 0.3, -0.02]], r, 3 + d * 40);
    });
    // the end that falls before the thighs in a zigzag
    cloth(s, cell, 1, [[[-0.06, 0.97, 0.21], [0.02, 0.98, 0.22], [0.09, 1.01, 0.21]], [[-0.03, 0.75, 0.25], [0.05, 0.74, 0.26], [0.12, 0.8, 0.22]], [[0.0, 0.6, 0.25], [0.07, 0.52, 0.25], [0.13, 0.62, 0.21]]], { folds: 3, amp: 0.05, top: 0.7, seed: 4, hem: 0.06, clear: 0.01 });
    // folds from the hip to the advanced right knee and from the knee down to the other foot
    const K = j.kneeR, L = j.footL, k = (x: number, y: number, z: number) => add(K, [x, y, z]);
    folds(s, [[[0.2, 0.98, 0.1], [0.08, 0.8, 0.2], k(0.05, 0.1, 0.1)], [[0.22, 0.88, 0.09], [0.12, 0.66, 0.2], k(0.08, 0.0, 0.1)], [[-0.17, 0.86, 0.1], [-0.19, 0.7, 0.16], k(-0.07, 0.04, 0.05)], [k(0.02, -0.02, 0.1), add(lerp(K, L, 0.4), [0, 0, 0.12]), add(L, [-0.03, 0.02, 0.13])], [k(-0.03, -0.05, 0.1), add(lerp(K, L, 0.45), [-0.05, 0, 0.12]), add(L, [-0.1, 0.0, 0.12])], [k(-0.07, -0.06, 0.06), add(lerp(K, j.footR, 0.5), [-0.05, 0, 0.09]), add(j.footR, [-0.07, 0.02, 0.09])], [k(0.07, 0, 0.09), add(lerp(K, L, 0.4), [0.07, 0.05, 0.1]), add(L, [0.05, 0.03, 0.12])], [[0.23, 0.76, 0.06], [0.2, 0.45, 0.13], add(L, [0.11, 0.02, 0.08])], [[0.25, 0.9, 0.0], [0.25, 0.5, 0.03], add(L, [0.16, 0.02, 0.0])]], 0.02);
    veil(c, cell, { low: 0.17, seed: 3 });
    const H = j.head;
    cloth(s, cell, 1, [[add(H, [-0.08, -0.12, -0.06]), add(H, [0.09, -0.13, -0.06]), add(j.shoulderL, [0.03, 0.05, -0.05])], [[-0.2, 1.22, -0.12], [0.08, 1.2, -0.18], add(j.elbowL, [0.05, 0.05, -0.05])], [[-0.22, 0.7, -0.16], [0.1, 0.7, -0.2], [0.34, 0.75, -0.08]], [[-0.12, 0.05, -0.16], [0.14, 0.02, -0.2], [0.36, 0.05, -0.08]]], { folds: 9, amp: 0.05, top: 0.4, seed: 7, hem: 0.04 });
    swag(c, cell, 1, 0.5, 5, 0.1);
    // full sleeve of the outstretched arm, pushed up to the elbow
    const A = j.shoulderR, E = j.elbowR;
    strand(s, [add(A, [0.02, 0.02, 0]), lerp(A, E, 0.5), add(E, [0.02, -0.01, 0]), lerp(E, j.handR, 0.3)], [0.07, 0.078, 0.08, 0.06], { k: 0.02, folds: { n: 9, amp: 0.016, twist: 1.4 } });
    cloth(s, cell, 1, [[add(A, [0.0, 0.0, 0.07]), add(E, [0, -0.02, 0.06])], [add(A, [0.0, -0.16, 0.07]), add(E, [0.02, -0.16, 0.05])], [add(A, [0.02, -0.28, 0.05]), add(E, [0.05, -0.3, 0.02])]], { folds: 4, amp: 0.035, top: 0.7, seed: 4 });
    // short sword held by the sheath, the hilt outwards
    s.detail(() => { const g = j.gripR, d = norm([0.86, 0.42, 0.12] as V3), at = (t: number) => add(g, mul(d, t)), b = turnTo([0, 0.1, 1], cross([0, 0.1, 1], d)); s.tube([at(-0.12), at(0.1), at(0.26), at(0.33)], [0.036, 0.04, 0.034, 0.008], { k: 0.003, squash: [b[2], 0.4] }); s.slab(at(-0.13), [0.03, 0.15, 0.035], 0.006, { k: 0.003, basis: [d, norm(cross(b[2], d)), b[2]] }); s.tube([at(-0.13), at(-0.25)], [0.017, 0.02], { k: 0.003 }); s.ball(at(-0.27), 0.028, { k: 0.004 }); }, 0.013, 0.8);
    sandals(c, 1);
  }));
}
// ---- corner figures over the carriage entrance: 2.7 m
function maenad(s: Sculpt) {
  start(s, STONE, 26000, 1400); s.stack([{ w: 0.95, d: 0.8, h: 0.16 }], 0);
  s.piece(() => rock(s, [0, 0.28, -0.08], [0.32, 0.18, 0.22], 4), 0.026);
  s.at({ pos: [0, 0.24, 0.02], scale: 1.36 }, () => figure(s, 0.026, { female: true, dress: 'nude', hair: 'wavy', headScale: 1.06, side: 10, twist: 8, head: { yaw: 14, pitch: -10, tilt: -10 }, traits: { smile: 0.5 }, footL: [0.12, 0.1, 0.12], footR: [-0.1, 0.07, 0], kneeL: [0.3, 0, 1], handL: [0.4, 1.46, 0.2], elbowL: [1, -0.6, 0], holdL: [0.1, 1, 0.1], handR: [-0.46, 1.42, 0.2], elbowR: [-1, -1, 0], palmR: open([0.4, 0.4, 1], [-0.2, 1, 0], 0.4, 0.5) }, (c) => {
    loin(c, 0.026, -1, { low: 0.38, seed: 4, tail: 0.6 }); laurel(c, undefined, 0.098);
    const g = c.j.gripL; crisp(s, 0.02, () => { const n = norm([1, 0.1, 0.5] as V3), p = add(g, [0.03, 0.2, 0.02]); s.drum(add(p, mul(n, -0.03)), add(p, mul(n, 0.03)), 0.2, { k: 0.004 }); s.ring(p, 0.2, 0.035, n, { k: 0.004 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, u = norm(cross(n, [0, 1, 0])), v = cross(u, n); s.ball(add(p, add(mul(u, Math.cos(a) * 0.235), mul(v, Math.sin(a) * 0.235))), 0.026, { k: 0.004 }); } });
    cloth(s, 0.026, 1, [[add(c.j.elbowL, [-0.04, 0.05, -0.02]), add(c.j.elbowL, [0.05, 0.02, -0.04])], [[0.3, 0.95, -0.06], [0.42, 0.92, -0.1]], [[0.22, 0.6, -0.1], [0.4, 0.55, -0.12]], [[0.12, 0.05, -0.12], [0.3, 0.02, -0.14]]], { folds: 4, amp: 0.05, top: 0.6, seed: 5, hem: 0.05 });
    trunk(s, -0.06, -0.15, 0.7, 0.1, 3);
  }));
}
function piper(s: Sculpt) {
  start(s, STONE, 26000, 1400); s.stack([{ w: 0.95, d: 0.8, h: 0.16 }], 0);
  s.piece(() => rock(s, [0.02, 0.27, -0.06], [0.32, 0.17, 0.22], 9), 0.026);
  s.at({ pos: [0.02, 0.24, 0.02], scale: 1.36 }, () => figure(s, 0.026, { dress: 'nude', muscle: 1, hair: 'curly', headScale: 1.06, side: -10, twist: -10, head: { yaw: -48, pitch: -14 }, traits: { lips: 1.3 }, footR: [-0.13, 0.12, 0.14], kneeR: [-0.3, 0, 1], footL: [0.1, 0.07, 0], handR: [-0.27, 1.675, 0.24], elbowR: [-1, -0.5, 0], fineHands: true, holdR: [-0.46117, 0.09598, 0.8821], gripRadius: 0.016, handL: [0.34, 0.92, 0.12], elbowL: [1, 0, -0.4], fistL: true }, (c) => {
    nude(c);
    const { j } = c;
    // Use the mouth and the actual grip to set one continuous axis. Return
    // the rim into the throat of the horn, so the opening survives at a distance.
    const mouth = add(j.head, [-0.083, -0.033, 0.092]);
    const d = norm(sub(j.gripR, mouth)), toGrip = Math.hypot(...sub(j.gripR, mouth));
    s.at({ pos: mouth, rx: Math.acos(d[1]) * 180 / Math.PI, ry: Math.atan2(d[0], d[2]) * 180 / Math.PI }, () => {
      const t = toGrip + 0.055;
      s.lathe([
        [0, -0.018], [0.018, -0.018], [0.019, 0.004], [0.012, 0.011], [0.015, toGrip - 0.055],
        [0.016, t], [0.019, t + 0.05], [0.025, t + 0.09], [0.036, t + 0.12], [0.055, t + 0.145],
        [0.079, t + 0.164], [0.082, t + 0.17], [0.08, t + 0.175], [0.073, t + 0.174],
        [0.048, t + 0.154], [0.027, t + 0.129], [0.016, t + 0.102], [0, t + 0.067],
      ], STONE, 32);
    });
    const A = j.shoulderR, B = j.shoulderL;
    cloth(s, 0.026, 1, [[add(B, [-0.02, 0.07, 0.04]), add(j.neck, [0.03, 0.02, -0.09]), add(A, [0.03, 0.07, -0.02]), add(A, [-0.05, 0.06, 0.02])], [add(B, [-0.02, -0.1, -0.13]), [0.0, 1.2, -0.18], add(A, [-0.08, -0.15, -0.12]), add(j.elbowR, [-0.04, -0.03, -0.05])], [[0.1, 0.8, -0.18], [-0.06, 0.8, -0.22], [-0.3, 0.8, -0.18], [-0.44, 0.9, -0.05]], [[0.1, 0.1, -0.16], [-0.06, 0.05, -0.22], [-0.24, 0.1, -0.2], [-0.36, 0.45, -0.08]]], { folds: 8, amp: 0.05, top: 0.4, seed: 6, hem: 0.05 });
    strand(s, [add(A, [0.02, 0.06, 0.04]), c.F(-0.02, 0.44, 0.02), add(B, [-0.02, 0.06, 0.04])], [0.03, 0.035, 0.03], { k: 0.012 });
    s.tube([[0.12, 0.05, -0.12], [0.14, 0.7, -0.14]], [0.1, 0.07], { k: 0.03 });
  }));
}
// ---- winged genii with the wreath over the lyre on the stage house: 3.6 m
function genii(s: Sculpt) {
  start(s, '#e2dac8', 95000, 4600);
  s.stack([{ w: 2.6, d: 1.3, h: 0.12 }], 0);
  const spiral = (c: V3, r: number, e: number, w: number, a0 = 0) => s.tube(Array.from({ length: 21 }, (_, i): V3 => { const t = i / 20, a = a0 + e * t * 9.5, q = r * (1 - t * 0.85); return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q, c[2]]; }), w, { k: 0.008 });
  // wing hanging folded from the shoulder blade: h long, spread by q
  const wingOf = (c: Fig, e: Side, h: number, q: number) => {
    const C = add(c.j.chest, [e * 0.07, 0.05, -0.12]), p = (x: number, y: number, z: number): V3 => add(C, [e * x * h, y * h, z * h]);
    pinions(s, [p(0, 0, 0), p(0.14 + q * 0.1, 0.17, -0.12), p(0.2 + q * 0.32, 0.33, -0.16 + q * 0.06), p(0.24 + q * 0.5, 0.24, -0.18 + q * 0.12), p(0.26 + q * 0.62, 0.08, -0.18 + q * 0.14)], [p(0.05, -0.38, -0.1), p(0.12 + q * 0.12, -0.4, -0.16), p(0.18 + q * 0.3, -0.5, -0.18 + q * 0.04), p(0.22 + q * 0.5, -0.66, -0.2 + q * 0.08), p(0.25 + q * 0.62, -0.64, -0.2 + q * 0.12)], 0.024, { n: 10, w: 0.046 * h, face: norm([-e * (1 - q) * 0.8, 0, 1]) });
  };
  s.at({ pos: [0.0, 0.1, 0.12] }, () => {
    s.piece(() => {
      s.slab([0.42, 0.13, 0], [1.5, 0.28, 0.9], 0.02, { k: 0.008 });
      // broad flat frame of the lyre with its volutes
      s.ell([-0.02, 0.5, 0.18], [0.42, 0.3, 0.12], { k: 0.03 }); s.slab([-0.02, 0.32, 0.18], [0.8, 0.22, 0.24], 0.02, { k: 0.03 });
      for (const e of SIDES) {
        strand(s, [[-0.02 + e * 0.3, 0.55, 0.18], [-0.02 + e * 0.38, 0.85, 0.18], [-0.02 + e * 0.3, 1.15, 0.18], [-0.02 + e * 0.31, 1.42, 0.18], [-0.02 + e * 0.4, 1.6, 0.18]], [0.17, 0.12, 0.09, 0.085, 0.07], { k: 0.02, squash: [[0, 0, 1], 0.75] });
        spiral([-0.02 + e * 0.38, 1.62, 0.2], 0.11, -e, 0.036, e > 0 ? Math.PI * 0.2 : Math.PI * 0.8); spiral([-0.02 + e * 0.4, 0.78, 0.26], 0.12, e, 0.03); spiral([-0.02 + e * 0.42, 0.36, 0.28], 0.1, -e, 0.028);
        acanthus(s, [[e * 0.36, 0.42, 0.27], [e * 0.44, 0.6, 0.31], [e * 0.4, 0.86, 0.27]], 0.2);
        s.ball([-0.02 + e * 0.5, 1.3, 0.2], 0.06, { k: 0.01 });
      }
      s.slab([-0.02, 1.3, 0.2], [0.94, 0.07, 0.08], 0.008, { k: 0.006 });
      for (const x of [-0.12, 0, 0.12]) { s.tube([[x - 0.02, 0.7, 0.24], [x - 0.02, 1.62, 0.24]], 0.033, { k: 0.004 }); s.ball([x - 0.02, 1.65, 0.24], 0.048, { k: 0.006 }); }
    }, 0.026);
    s.piece(() => { const m: V3 = [0.0, 0.55, 0.36], b = turnTo([0, 0.1, 1]); mask(s, m, 0.21, b, { sad: true }); s.ring(add(m, [0, 0.13, 0.04]), 0.15, 0.026, [0, 0.35, 1], { k: 0.01 }); for (const e of SIDES) for (let i = 0; i < 4; i++) strand(s, [add(m, [e * 0.07, 0.19 - i * 0.03, 0.04]), add(m, [e * (0.2 + 0.01 * i), 0.13 - i * 0.07, 0.03]), add(m, [e * 0.19, -0.02 - i * 0.07, 0.02]), add(m, [e * (0.26 - i * 0.02), -0.09 - i * 0.06, 0.0])], [0.034, 0.04, 0.034, 0.012], { k: 0.008, folds: { n: 3, amp: 0.005, twist: 8 } }); }, 0.019);
    s.at({ pos: [-0.62, 0.0, 0.14], scale: 1.46 }, () => figure(s, 0.026, {
      dress: 'nude', muscle: 0.8, girth: 0.96, hair: 'curly', headScale: 1.1, locks: { vol: 1.5 }, traits: { lips: 1.2, brow: 0.2, nose: 0.9, hollow: -0.6, long: 0.92, jaw: 0.9 }, side: 8, head: { yaw: -42, pitch: 10, tilt: 5 }, toes: 14,
      footR: [-0.06, 0.07, 0.14], footL: [0.1, 0.14, -0.04], handL: [0.4, 1.86, 0.06], elbowL: [1, 0, 0.2], holdL: [-0.2, 0.3, 1], gripRadius: 0.03, handR: [0.12, 1.08, 0.24], elbowR: [-1, -0.5, 0.1], palmR: open([0, -0.3, -1], [1, -0.1, 0.1], 0.6),
    }, (c) => {
      loin(c, 0.026, -1, { low: 0.36, seed: 4, tail: 0.5 }); nude(c, 0.6);
      wingOf(c, -1, 0.92, 0.3);
      wingOf(c, 1, 0.92, 0.2);
    }));
    s.at({ pos: [0.62, 0.26, 0.0], scale: 1.55, ry: -10 }, () => figure(s, 0.026, {
      dress: 'nude', muscle: 0.85, girth: 0.97, hair: 'curly', headScale: 1.09, locks: { vol: 1.55 }, traits: { lips: 1.2, brow: 0.2, nose: 0.9, hollow: -0.6, long: 0.92, jaw: 0.9 }, side: 5, lean: 2, twist: -14, head: { yaw: 4, pitch: 6, tilt: 9 }, toes: 14,
      footL: [0.36, 0.07, -0.04], kneeL: [0.4, 0, 1], footR: [-0.18, 0.07, 0.2], handR: [-0.34, 1.76, 0.14], elbowR: [-1, -0.1, 0.2], holdR: [0.2, 0.3, 1], gripRadius: 0.03, handL: [-0.17, 1.12, 0.3], elbowL: [1, -0.4, 0.3], palmL: open([0, -0.7, -0.7], [-1, 0, 0.1], 0.6),
    }, (c) => {
      nude(c, 0.6);
      // cloth from the right hip over the thigh, falling between the legs and sweeping back to the ground
      bare(c, [1, -1], () => {
        cloth(s, 0.026, 1, [[[-0.21, 0.98, 0.0], [-0.13, 1.0, 0.15], [0.0, 0.95, 0.18], [0.1, 0.9, 0.17]], [[-0.25, 0.78, 0.02], [-0.17, 0.78, 0.2], [-0.02, 0.76, 0.21], [0.08, 0.8, 0.17]], [[-0.27, 0.62, 0.02], [-0.17, 0.55, 0.22], [-0.02, 0.6, 0.18], [0.05, 0.7, 0.14]]], { folds: 4, amp: 0.01, top: 0.6, seed: 5, hem: 0.04 });
        roll(s, 1, [[-0.21, 1.0, -0.02], [-0.13, 1.03, 0.14], [0.0, 0.98, 0.19], [0.11, 0.91, 0.17]], 0.036, 3);
        folds(s, [[[-0.2, 0.96, 0.08], [-0.08, 0.86, 0.2], [0.08, 0.87, 0.18]], [[-0.23, 0.88, 0.08], [-0.1, 0.75, 0.21], [0.06, 0.8, 0.18]], [[-0.25, 0.79, 0.08], [-0.12, 0.65, 0.22], [0.03, 0.74, 0.17]], [[-0.26, 0.7, 0.06], [-0.16, 0.58, 0.21], [-0.02, 0.64, 0.17]]], 0.02);
      });
      cloth(s, 0.026, 1, [[[0.0, 0.92, 0.18], [0.06, 0.9, 0.16], [0.1, 0.9, 0.1]], [[0.0, 0.6, 0.14], [0.07, 0.6, 0.1], [0.1, 0.66, 0.02]], [[-0.04, 0.32, 0.04], [0.06, 0.3, 0.0], [0.1, 0.34, -0.08]], [[-0.02, 0.05, 0.06], [0.14, 0.03, 0.02], [0.24, 0.02, -0.06]]], { folds: 5, amp: 0.05, top: 0.6, seed: 8, hem: 0.04 });
      wingOf(c, 1, 1.0, 0.62);
      wingOf(c, -1, 0.95, 0.12);
    }));
    // thick laurel held up between them, its ribbons
    { const C: V3 = [0.0, 3.12, 0.22], R = 0.25, at = (a: number, q = R): V3 => [C[0] + Math.cos(a) * q, C[1] + Math.sin(a) * q * 1.12, C[2] + Math.sin(a) * 0.02];
      s.piece(() => { s.tube(Array.from({ length: 31 }, (_, i) => at((i / 30) * TAU)), 0.036, { k: 0.01 }); for (let i = 0; i < 23; i++) for (let q = 0; q < 4; q++) { const e = i % 2 ? 1 : -1, a = -1.4 + (i / 23) * TAU + q * 0.05, w = q * 1.571 + (i % 2) * 0.7, o = Math.cos(w) * 0.05, z = Math.sin(w) * 0.05; const up = a > 1.6 && a < 4.6 ? -1 : 1; void e; s.tube([at(a), add(at(a + up * 0.17, R + o * 1.2), [0, 0, z * 1.2]), add(at(a + up * 0.33, R + o * 1.9), [0, 0, z * 1.9])], [0.024, 0.034, 0.01], { k: 0.005 }); } }, 0.018);
      s.piece(() => { for (const e of SIDES) { strand(s, [[0, 2.84, 0.24], [e * 0.1, 2.76, 0.27], [e * 0.2, 2.8, 0.26], [e * 0.3, 2.72, 0.24]], [0.05, 0.05, 0.045, 0.02], { k: 0.006, squash: [[0, 0, 1], 0.45] }); strand(s, [[0, 2.84, 0.24], [e * 0.04, 2.68, 0.27], [e * 0.1, 2.55, 0.25], [e * 0.06, 2.42, 0.26]], [0.045, 0.05, 0.04, 0.02], { k: 0.006, squash: [[0, 0, 1], 0.45] }); } }, 0.022); }
  });
}
/** Tritons blowing shell horns before griffin wings on the ring over the auditorium: green bronze, 2 m */
function tritons(s: Sculpt) {
  start(s, BRONZE, 70000, 3200);
  s.piece(() => {
    s.slab([0, 0.07, 0], [2.9, 0.14, 0.8], 0.02, { k: 0.01 });
    for (const e of SIDES) {
      // scaly tail coiled under the triton
      strand(s, [[e * 1.02, 0.62, 0.0], [e * 1.0, 0.36, 0.06], [e * 0.78, 0.25, 0.2], [e * 0.5, 0.27, 0.22], [e * 0.36, 0.42, 0.12], [e * 0.5, 0.56, 0.05], [e * 0.62, 0.48, 0.0]], [0.23, 0.24, 0.2, 0.15, 0.11, 0.07, 0.04], { k: 0.03, bump: { size: 0.06, amp: 0.014 } });
      acanthus(s, [[e * 1.1, 0.16, 0.25], [e * 1.22, 0.4, 0.3], [e * 1.36, 0.46, 0.24]], 0.26); acanthus(s, [[e * 0.92, 0.42, 0.24], [e * 0.88, 0.62, 0.27], [e * 0.76, 0.72, 0.28]], 0.24);
    }
    // scaled curl of foliage in the middle
    for (const e of SIDES) strand(s, [[0, 0.2, 0.1], [e * 0.12, 0.45, 0.12], [e * 0.06, 0.75, 0.1], [e * 0.2, 0.92, 0.1], [e * 0.28, 0.8, 0.12]], [0.16, 0.13, 0.09, 0.06, 0.035], { k: 0.02, bump: { size: 0.05, amp: 0.01 } });
  }, 0.026);
  for (const e of SIDES) s.at({ pos: [e * 0.98, -0.5, 0.02], scale: 1.22, ry: e * 68 }, () => figure(s, 0.024, {
    dress: 'nude', muscle: 1.6, girth: 1.1, hair: 'curly', headScale: 1.06, locks: { vol: 1.2 }, head: { pitch: -16 }, lean: -4, footL: [0.1, 0.4, 0], footR: [-0.1, 0.4, 0], traits: { brow: 1.1, nose: 1.1, lips: 1.3, hollow: -0.6 },
    handR: [-0.08, 1.66, 0.32], elbowR: [-1, -0.7, 0.4], holdR: [0, 0.35, 1], handL: [0.06, 1.74, 0.52], elbowL: [1, -0.9, 0.3], holdL: [0, 0.35, 1], gripRadius: 0.04,
  }, (c) => {
    s.slab([0, 0.32, 0], [1.4, 1.0, 1.4], 0, { k: 0.01, cut: true });
    const m = add(c.j.head, [0, -0.02, 0.12]);
    strand(s, [m, add(m, [0, 0.03, 0.12]), add(m, [0, 0.08, 0.27]), add(m, [0, 0.16, 0.42]), add(m, [0, 0.22, 0.56])], [0.018, 0.034, 0.05, 0.075, 0.1], { k: 0.005 });
    // warts and the pointed lips of the shell
    for (let i = 0; i < 26; i++) { const t = 0.35 + 0.6 * (i / 26), a = i * 2.4, r = 0.03 + t * 0.075; s.ball(add(m, [Math.cos(a) * r, 0.24 * t * t + 0.01 + Math.sin(a) * r, 0.56 * t]), 0.014 + 0.008 * t, { k: 0.006 }); }
    s.tube([add(m, [0, 0.26, 0.5]), add(m, [0, 0.38, 0.55]), add(m, [0, 0.43, 0.55])], [0.07, 0.03, 0.008], { k: 0.02 }); s.tube([add(m, [0, 0.2, 0.54]), add(m, [0, 0.21, 0.68]), add(m, [0, 0.13, 0.76])], [0.08, 0.045, 0.01], { k: 0.02 });
    s.ell(add(m, [0, 0.25, 0.63]), [0.055, 0.075, 0.09], { k: 0.01, cut: true });
    laurel(c, undefined, 0.106);
  }));
  for (const e of SIDES) {
    // the wing rises from behind the triton towards the middle, its long quills beyond
    { const z = -0.1 - (e > 0 ? 0.1 : 0), p = (x: number, y: number): V3 => [e * x, y, z]; s.piece(() => pinions(s, [p(0.95, 0.5), p(0.86, 0.95), p(0.74, 1.35), p(0.56, 1.62), p(0.34, 1.76)], [p(0.42, 0.42), p(0.26, 0.72), p(0.1, 1.1), p(-0.06, 1.62), p(-0.12, 2.12)], 0.024, { n: 10, w: 0.098 }), 0.024); }
    s.at({ pos: [e * 0.5, 0.36, 0.22], scale: 0.55, ry: e * -14 }, () => putto(s, 0.02, { pelvis: [0, 0.36, 0], footL: [0.12, 0.1, 0.1], footR: [-0.12, 0.1, 0.1], hair: 'wavy', handL: [0.24, 0.72, 0.28], elbowL: [1, 0, 0], handR: [-0.2, 0.7, 0.28], elbowR: [-1, 0, 0], head: { yaw: e * 10, pitch: 8 } }));
  }
}
// ---- children on the balustrade: 1.7 m
const seat = (s: Sculpt, r = 5) => s.piece(() => { s.slab([0, 0.05, 0], [0.86, 0.1, 0.72], 0.01, { k: 0.004 }); rock(s, [0, 0.28, -0.05], [0.33, 0.24, 0.27], r); }, 0.024);
const sitChild: HumanOpt = { pelvis: [0, 0.5, -0.05], footL: [0.2, 0.12, 0.3], kneeL: [0.4, 0.5, 1], footR: [-0.16, 0.3, 0.3], kneeR: [-0.4, 0.8, 1] };
type Kid = [string, string, string, HumanOpt, (c: Fig) => void, number];
const kids: Kid[] = [
  ['leier', 'Putto mit Leier', 'Child with a small lyre, laurel in the hair.', { ...sitChild, head: { yaw: -10, pitch: 4 }, handL: [0.42, 1.0, 0.22], elbowL: [1, -0.2, 0], handR: [-0.18, 0.72, 0.3] }, (c) => { c.s.detail(() => kithara(c.s, add(c.j.gripL, [0, -0.42, 0.0]), 0.55, [[1, 0, 0], norm([0.12, 1, 0]), [0, 0, 1]]), 0.018, 0.8); for (const [x, y, z, l] of [[-0.03, 0.12, 0.09, 0.13], [0.02, 0.14, 0.07, 0.17], [0.07, 0.12, 0.05, 0.12]]) { const p = add(c.j.head, [x, y + 0.02, z]); crisp(c.s, 0.02, () => strand(c.s, [p, add(p, [x * 0.6 + 0.02, l * 0.55, 0.03]), add(p, [x * 1.6 + 0.02, l, -0.01])], [0.012, 0.034, 0.006], { k: 0.003, squash: [[0, 0, 1], 0.45] })); } }, 5],
  ['maske', 'Putto mit Maske', 'Child looking out from behind a comic mask.', { ...sitChild, head: { yaw: 16, pitch: 2 }, handR: [-0.32, 1.02, 0.3], elbowR: [-1, 0, 0], handL: [0.12, 0.72, 0.36] }, (c) => c.s.detail(() => mask(c.s, add(c.j.gripR, [0, 0.12, 0.04]), 0.2, turnTo([-0.2, 0, 1])), 0.018, 0.8), 6],
  ['trompete', 'Putto mit Trompete', 'Child blowing a trumpet.', { ...sitChild, head: { yaw: -26, pitch: -12 }, handR: [-0.24, 1.22, 0.36], elbowR: [-1, 0, 0], handL: [0.24, 0.72, 0.28] }, (c) => { const m = add(c.j.head, [-0.075, -0.05, 0.13]), d = norm([-0.45, 0.24, 0.85] as V3); crisp(c.s, 0.02, () => { c.s.tube([m, add(m, mul(d, 0.34)), add(m, mul(d, 0.42)), add(m, mul(d, 0.48))], [0.018, 0.024, 0.045, 0.08], { k: 0.004 }); }), crisp(c.s, 0.02, () => { const m = add(c.j.head, [-0.075, -0.05, 0.13]), d = norm([-0.45, 0.24, 0.85] as V3); c.s.drum(add(m, mul(d, 0.5)), add(m, mul(d, 0.62)), 0.075, { k: 0.004, cut: true }); }); }, 7],
  ['rolle', 'Putto mit Schriftrolle', 'Child reading a part from a scroll.', { ...sitChild, head: { yaw: 4, pitch: 26 }, handR: [-0.2, 0.86, 0.36], elbowR: [-1, 0, 0], handL: [0.22, 0.9, 0.36], elbowL: [1, 0, 0] }, (c) => c.s.detail(() => { const a = add(c.j.gripR, [0, -0.02, 0.02]), b = add(c.j.gripL, [0, -0.02, 0.02]); c.s.sheet([0.14, 0, -0.16, -0.32].map((y, r) => [0, 0.5, 1].map((t): V3 => add(lerp(a, b, t), [0, y, r === 0 ? -0.05 : 0.03 * r]))), 0.022, { k: 0.004 }); c.s.drum(add(a, [-0.04, -0.33, 0.09]), add(b, [0.04, -0.33, 0.09]), 0.036, { k: 0.004 }); }, 0.018, 0.8), 8],
  ['tamburin', 'Putto mit Tamburin', 'Dancing child with a tambourine.', { footL: [0.12, 0.2, 0.02], footR: [-0.2, 0.34, 0.16], kneeR: [-0.4, 0.3, 1], pelvis: [0, 0.78, 0], handR: [-0.3, 1.5, 0.2], elbowR: [-1, 0, 0], handL: [0.4, 1.3, 0.2], elbowL: [1, 0, 0], head: { yaw: 20, pitch: -12, tilt: 8 } }, (c) => { crisp(c.s, 0.026, () => { const p = add(c.j.gripL, [0.03, 0.15, 0.02]), n = norm([0.7, 0, 0.7] as V3); c.s.drum(add(p, mul(n, -0.025)), add(p, mul(n, 0.025)), 0.17, { k: 0.004 }); c.s.ring(p, 0.17, 0.03, n, { k: 0.004 }); }); trunk(c.s, 0.02, -0.16, 0.6, 0.12, 2); cloth(c.s, 0.024, 1, [[[-0.17, 0.82, 0.05], [0, 0.78, 0.17], [0.17, 0.82, 0.05]], [[-0.18, 0.68, 0.07], [0, 0.6, 0.2], [0.18, 0.7, 0.07]]], { folds: 5, amp: 0.025, top: 0.7, seed: 2 }); }, 9],
];
const kid = ([, , , o, dress, r]: Kid) => (s: Sculpt) => { start(s, STONE, 17000, 700); seat(s, r); s.at({ pos: [0, 0.08, 0], scale: r === 9 ? 0.98 : 1.17 }, () => putto(s, 0.024, o, dress)); };
function pair(s: Sculpt) {
  start(s, STONE, 26000, 1100);
  s.piece(() => { s.slab([0, 0.06, 0], [1.5, 0.12, 0.8], 0.01, { k: 0.004 }); rock(s, [0, 0.3, -0.08], [0.5, 0.24, 0.25], 3); }, 0.026);
  s.at({ pos: [-0.36, 0.1, 0.02], scale: 0.93, ry: 18 }, () => putto(s, 0.024, { footR: [-0.12, 0.06, 0.02], footL: [0.14, 0.14, 0.12], handL: [0.4, 1.12, 0.26], elbowL: [1, 0, 0], handR: [-0.24, 1.6, 0.2], elbowR: [-1, 0, 0], head: { yaw: 14, pitch: -4 } }, (c) => { crisp(s, 0.03, () => wreath(s, add(c.j.gripR, [0.05, 0.1, 0.04]), 0.15, [1, 0, 0], [0, 1, 0], { n: 11, t: 0.35 })); }));
  s.at({ pos: [0.36, 0.1, 0.0], scale: 1.0, ry: -22 }, () => putto(s, 0.024, { ...sitChild, head: { yaw: -20, pitch: -8 }, handR: [-0.22, 0.98, 0.34], elbowR: [-1, 0, 0], handL: [0.24, 0.98, 0.32], elbowL: [1, 0, 0] }, (c) => { s.detail(() => mask(s, add(lerp(c.j.gripL, c.j.gripR, 0.5), [0, 0.02, 0.07]), 0.19, turnTo([0, 0.1, 1])), 0.018, 0.8); }));
}
// ---- groups on the gables of the wings: seated woman with a child, 2.4 m
function gable(s: Sculpt, kind: 0 | 1) {
  start(s, STONE, 42000, 2000);
  const e: Side = kind ? -1 : 1;
  s.piece(() => { s.slab([0, 0.07, 0], [1.6, 0.14, 1.0], 0.012, { k: 0.005 }); rock(s, [0, 0.4, -0.14], [0.5, 0.36, 0.3], 5 + kind); rock(s, [e * 0.53, 0.36, 0.0], [0.27, 0.33, 0.28], 8); }, 0.028);
  s.at({ pos: [0, 0.12, 0], scale: 1.5 }, () => figure(s, 0.026, {
    female: true, hair: kind ? 'bun' : 'wavy', headScale: 1.08, pelvis: [0, 0.6, -0.08], head: { yaw: e * -14, pitch: 6 }, side: e * -4, toes: 10, footR: [-0.15, 0.07, kind ? 0.42 : 0.3], kneeR: [-0.2, 0.4, 1], footL: [0.17, 0.07, kind ? 0.28 : 0.42], kneeL: [0.25, 0.4, 1],
    ...(kind ? { handR: [-0.42, 1.36, 0.24] as V3, elbowR: [-1, -0.5, 0] as V3, holdR: [0, 1, 0.1] as V3, handL: [0.28, 0.82, 0.24] as V3, elbowL: [1, 0, -0.2] as V3, palmL: open([0, -1, 0], [0.2, -0.2, 1], 0.4) } : { handL: [0.4, 1.12, 0.28] as V3, elbowL: [1, -0.4, 0] as V3, holdL: [0.15, 1, 0] as V3, handR: [-0.24, 0.82, 0.26] as V3, elbowR: [-1, 0, -0.2] as V3, palmR: open([0, -1, 0], [-0.1, -0.2, 1], 0.4) }),
  }, (c) => {
    bodice(c, 0.026, { waist: 0.18, seed: 4 + kind }); lap(c, 0.026, { hem: 0.02, seed: 4 + kind, lines: 6 }); laurel(c, undefined, 0.1);
    const S = kind ? c.j.shoulderR : c.j.shoulderL, q = kind ? -1 : 1;
    cloth(s, 0.026, q as Side, [[[-0.05, 0.06, 0.04], [0.02, 0.07, -0.02], [-0.02, 0.05, -0.1]], [[-0.06, -0.25, -0.12], [0.12, -0.22, -0.1], [-0.02, -0.25, -0.2]], [[-0.02, -0.62, -0.02], [0.2, -0.6, -0.1], [0.0, -0.62, -0.22]]].map((r) => r.map((p): V3 => add([q * S[0], S[1], S[2]], p as V3))), { folds: 6, amp: 0.045, top: 0.5, seed: 7, hem: 0.04 });
    if (kind) torch(s, add(c.j.gripR, [0, -0.32, 0.01]), add(c.j.gripR, [0, 0.22, 0.02]), 0.02, { h: 0.18 });
    else crisp(s, 0.016, () => kithara(s, add(c.j.gripL, [0.0, -0.36, 0.0]), 0.55, [norm([1, -0.15, 0.3]), norm([0.15, 1, 0]), norm([-0.3, 0, 1])]));
  }));
  s.at({ pos: [e * 0.56, 0.3, 0.16], scale: 0.78, ry: e * -20 }, () => putto(s, 0.022, { ...sitChild, head: { yaw: e * -24, pitch: -14 }, handL: [0.26, 0.9, 0.34], elbowL: [1, 0, 0], handR: [-0.2, 0.86, 0.36], elbowR: [-1, 0, 0] }, (c) => { s.detail(() => { if (kind) book(s, add(lerp(c.j.gripL, c.j.gripR, 0.5), [0, 0.04, 0.03]), 0.36, 0.28, 0.06, turnTo([0, 0.7, -0.6], [0, 0.6, 0.8])); else mask(s, add(lerp(c.j.gripL, c.j.gripR, 0.5), [0, 0.03, 0.06]), 0.18, turnTo([0, 0.2, 1]), { sad: true }); }, 0.018, 0.8); }));
  s.piece(() => { const p: V3 = [e * -0.56, 0.18, 0.2]; if (kind) { mask(s, add(p, [0, 0.12, 0.05]), 0.24, turnTo([0.2, 0.5, 1])); } else { for (let i = 0; i < 3; i++) s.slab(add(p, [i * 0.03, i * 0.085, 0]), [0.36 - i * 0.04, 0.08, 0.3], 0.01, { k: 0.004, ry: i * 14 }); s.drum(add(p, [-0.2, 0.31, 0.03]), add(p, [0.17, 0.28, 0.08]), 0.045, { k: 0.004 }); } }, 0.02);
}
// ---- crowned shield between two winged women on the round gables: 6 m wide, 2.9 m
function arms(s: Sculpt) {
  start(s, '#ddd4c2', 120000, 5200);
  s.piece(() => { s.slab([0, 0.1, -0.25], [5.4, 0.2, 0.6], 0.02, { k: 0.01 }); for (const e of SIDES) { rock(s, [e * 1.25, 0.3, -0.08], [0.55, 0.26, 0.35], 4 + e); rock(s, [e * 2.0, 0.16, -0.05], [0.5, 0.16, 0.3], 6 + e); for (let i = 0; i < 4; i++) s.ell([e * (1.1 + i * 0.22), 0.14 - i * 0.02, 0.3], [0.17, 0.12, 0.14], { k: 0.03 }); } }, 0.035);
  s.at({ pos: [0, 0.42, 0.08], scale: 1.52 }, () => cartouche(s, 0.032, () => { s.tube([[0, 0.12, 0.15], [0, 0.9, 0.15]], 0.012, { k: 0.004 }); for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU; s.ball([Math.sin(a) * 0.29, 0.5 + Math.cos(a) * 0.37, 0.125], 0.017, { k: 0.003 }); }
    // left half: battlements of the theatre's city arms, right half: bends
    for (let i = 0; i < 4; i++) { s.slab([-0.13, 0.3 + i * 0.13, 0.15], [0.16 - i * 0.01, 0.03, 0.03], 0.004, { k: 0.004 }); s.tube([[0.04, 0.28 + i * 0.14, 0.15], [0.2, 0.36 + i * 0.13, 0.14]], 0.014, { k: 0.004 }); } }));
  // crown
  s.piece(() => {
    s.tube([[0, 1.98, 0.08], [0, 2.2, 0.08]], [0.2, 0.26], { k: 0.01 }); s.drum([0, 2.18, 0.08], [0, 2.32, 0.08], 0.36, { k: 0.008 }); for (const y of [2.19, 2.31]) s.ring([0, y, 0.08], 0.365, 0.024, [0, 1, 0], { k: 0.004 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, p = (r: number, y: number): V3 => [Math.sin(a) * r, y, 0.08 + Math.cos(a) * r]; s.tube([p(0.36, 2.32), p(0.41, 2.48), p(0.44, 2.58)], [0.05, 0.075, 0.03], { k: 0.01 }); s.ball(p(0.4, 2.52), 0.05, { k: 0.01 }); strand(s, [p(0.38, 2.42), p(0.36, 2.66), p(0.2, 2.76), [0, 2.72, 0.08]], [0.032, 0.034, 0.03, 0.03], { k: 0.008 }); s.ball(p(0.37, 2.25), 0.035, { k: 0.006 }); }
    s.ell([0, 2.46, 0.08], [0.3, 0.2, 0.3], { k: 0.01 }); s.ball([0, 2.79, 0.08], 0.055, { k: 0.006 }); s.slab([0, 2.88, 0.08], [0.03, 0.12, 0.03], 0.004, { k: 0.003 }); s.slab([0, 2.89, 0.08], [0.1, 0.03, 0.03], 0.004, { k: 0.003 });
  }, 0.026);
  for (const e of SIDES) s.piece(() => { festoon(s, [e * 0.42, 0.62, 0.32], [e * 1.35, 0.36, 0.42], 0.16, 0.09); }, 0.026);
  // left as one looks at it: helmet, breastplate, torch held high
  s.at({ pos: [-1.18, 0.34, 0.0], scale: 1.62 }, () => reclining(s, 0.03, -1, { hair: 'wavy', headScale: 1.1, head: { yaw: 14, pitch: 0 }, handR: [-0.36, 1.18, 0.2], elbowR: [-1, -0.6, 0], holdR: [0.02, 1, 0.04], handL: [0.34, 0.76, 0.16], elbowL: [1, 0, 0], palmL: open([0, -0.4, 1], [1, 0.1, 0.1], 0.4) }, (c) => {
    const { j } = c, H = j.head; torch(s, add(j.gripR, [0, -0.3, -0.02]), add(j.gripR, [0, 0.16, 0.02]), 0.02, { h: 0.14 });
    s.detail(() => { s.ell(add(H, [0, 0.06, -0.02]), [0.105, 0.09, 0.12], { k: 0.006 }); s.ell(add(H, [0, -0.02, 0.1]), [0.075, 0.09, 0.08], { k: 0.006, cut: true }); s.tube([add(H, [-0.1, 0.06, 0.05]), add(H, [0, 0.12, 0.13]), add(H, [0.1, 0.06, 0.05])], [0.012, 0.02, 0.012], { k: 0.006 }); s.sheet([0, 0.5, 1].map((t) => [-0.9, -0.3, 0.3, 0.9, 1.6, 2.2].map((a): V3 => add(H, [0, 0.05 + Math.cos(a - 0.3) * (0.11 + t * 0.07), -Math.sin(a - 0.3) * (0.12 + t * 0.07)]))), 0.035, { k: 0.004 }); }, 0.018, 0.8);
    for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; s.tube([c.F(u * 0.13, 0.2, 0.02), c.F(u * 0.15, 0.11, 0.03)], [0.022, 0.024], { k: 0.006 }); }
    for (const q of SIDES) plumes(s, add(j.chest, [q * 0.08, 0.06, -0.14]), q < 0 ? [-1, 0.32, -0.12] : [0.6, 0.6, -0.5], q < 0 ? [-0.35, -1, 0] : [0.4, -0.8, -0.2], q < 0 ? 0.98 : 0.55, 0.03, { n: q < 0 ? 12 : 8, long: 1 });
  }));
  // right: plumed cap, one breast bare, torch resting on the thigh
  s.at({ pos: [1.18, 0.34, 0.0], scale: 1.62 }, () => reclining(s, 0.03, 1, { hair: 'wavy', headScale: 1.1, head: { yaw: -48, pitch: 4 }, handL: [0.5, 0.72, 0.22], elbowL: [1, -0.2, 0], holdL: [0.12, 1, 0.02], handR: [-0.34, 0.66, 0.18], elbowR: [-1, 0, 0], palmR: open([0, -0.6, 0.6], [-0.8, -0.4, 0.2], 0.4) }, (c) => {
    const { j } = c, H = j.head; s.tube([add(j.gripL, [-0.03, -0.3, 0]), add(j.gripL, [0.0, 0.1, 0.0]), add(j.gripL, [0.04, 0.32, 0.0])], [0.05, 0.036, 0.03], { k: 0.006, bump: { size: 0.05, amp: 0.006 } });
    s.detail(() => { s.ell(add(H, [0, 0.085, -0.015]), [0.105, 0.07, 0.115], { k: 0.006 }); for (let i = 0; i < 5; i++) strand(s, [add(H, [0.02, 0.13, 0.02 - i * 0.02]), add(H, [0.03 + i * 0.012, 0.21 + 0.02 * Math.sin(i * 2), 0.02 - i * 0.04]), add(H, [0.05 + i * 0.02, 0.2, 0.08 - i * 0.05])], [0.02, 0.036, 0.022], { k: 0.006 }); }, 0.018, 0.8);
    for (const q of SIDES) plumes(s, add(j.chest, [q * 0.08, 0.06, -0.14]), q > 0 ? [1, 0.32, -0.12] : [-0.6, 0.6, -0.5], q > 0 ? [0.35, -1, 0] : [-0.4, -0.8, -0.2], q > 0 ? 0.98 : 0.55, 0.03, { n: q > 0 ? 12 : 8, long: 1 });
  }));
}
void core; void sub;

const w = (keys: string[], id: string, name: string, about: string, photo: string, build: (s: Sculpt) => void, artist = '') => fixed(keys.map((k) => 'burg-' + k), { id: 'burg-' + id, name, about, artist, year: 'um 1888', photo, series: 'Burgtheater' }, build);
const PN = ['north-1', 'north-2', 'north-3', 'north-4', 'north-5'], PS = ['south-1', 'south-2', 'south-3', 'south-4', 'south-5'];
export default works(
  w(['niche-south-rear'], 'egoismus', 'Egoismus', 'Egoism: a bearded man keeps the grapes from the starving one at his feet. Niche under the south pavilion.', 'burg-nischen', egoism),
  w(['niche-south-ring'], 'heroismus', 'Heroismus', 'Heroism: a youth with a broken sword saves a child. Niche under the south pavilion.', 'burg-nischen', heroism),
  w(['niche-north-rear'], 'liebe', 'Liebe', 'Love, a woman with Amor at her side. Form guessed: no free photograph shows this niche.', 'burg-nischen', love),
  w(['niche-north-ring'], 'hass', 'Hass', 'Hate with snakes in the hair and a dagger. Form guessed: no free photograph shows this niche.', 'burg-nischen', hate),
  w(['rear-niche-north'], 'nische-dichter', 'Dichter', 'Poet with a scroll in a niche of the rear front. The free photographs show only its outline.', 'burg-nischen', rearPoet),
  w(['rear-niche-south'], 'nische-muse', 'Muse mit Maske', 'Muse with a tragic mask in a niche of the rear front. The free photographs show only its outline.', 'burg-nischen', rearMuse),
  w(['fountain-north-ring', 'fountain-north-rear', 'fountain-south-ring', 'fountain-south-rear'], 'brunnenfrau', 'Brunnenfigur', 'Veiled woman with a short sword leaning on a tripod, a dolphin below it, in the framed niches of the side wings.', 'burg-brunnen', fountain),
  w(['corner-north-rear', 'corner-south-ring'], 'maenade', 'Bacchantin mit Tamburin', 'Dancing maenad with a tambourine over the carriage entrance.', 'burg-ecken', maenad),
  w(['corner-north-ring', 'corner-south-rear'], 'hornblaeser', 'Hornbläser', 'Youth blowing a horn over the carriage entrance.', 'burg-ecken', piper),
  w(['stage-front', 'stage-rear'], 'genien', 'Genien mit Lyra und Kranz', 'Two winged genii hold a wreath over a great lyre, on the stage house.', 'burg-genien', genii),
  w(['bronze-front'], 'tritonen', 'Tritonen und Greife', 'Tritons blowing shell horns before griffin wings, bronze on the ring over the auditorium. The free photograph shows one half, seen from below.', 'burg-bronze', tritons),
  ...kids.map((k, i) => w(['putto-' + PN[i], 'putto-' + PS[(i + 2) % 5]], 'putto-' + k[0], k[1], k[2] + ' One of ten children on the balustrade; the photographs show only the one with the lyre clearly.', 'burg-putten', kid(k))),
  w(['attic-children-north', 'attic-children-south'], 'kinderpaar', 'Kinderpaar', 'Two children with wreath and mask beside the attic.', 'burg-putten', pair),
  w(['gable-north-ring-1', 'gable-north-rear-2', 'gable-south-ring-2', 'gable-south-rear-1'], 'giebel-musik', 'Musik', 'Seated allegory with lyre and child on the gable of a wing. Attributes guessed.', 'burg-wappen', (s) => gable(s, 0)),
  w(['gable-north-ring-2', 'gable-north-rear-1', 'gable-south-ring-1', 'gable-south-rear-2'], 'giebel-dichtung', 'Dichtung', 'Seated allegory with torch and reading child on the gable of a wing. Attributes guessed.', 'burg-wappen', (s) => gable(s, 1)),
  w(['arms-north', 'arms-south'], 'wappen', 'Wappen mit zwei Genien', 'Crowned shield between two winged women with torches on the round gable over the carriage entrance.', 'burg-wappen', arms),
);

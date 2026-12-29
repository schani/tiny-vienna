import { add, lerp, type V3 } from '../lib/math.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { chainOf, figure, SIDES, bearing, bodice, chlamys, cloth, lay, mantle, overfold, share, skirt, standing, trunk, type Fig, type Pose, type Side } from './ringhaus-lib.ts';
import { apron, baret, colours, diadem, doublet, eagle, harness, headFrame, kettle, kilt, puffs, sallet, shield, sword, trunkHose } from './ringhaus-tracht.ts';

/** Figures of the City Hall: lansquenets, shield-bearers and Vindobona on the tower, craftsmen and burghers on the side towers, women of the loggias. */
const C = 0.036;
const palm = (p: V3, dir: V3, curl = 0.5, spread = 0.2) => ({ palm: p, dir, curl, spread });
/** stands on a low block; h = height of a man of 1.8 m */
function statue(s: Sculpt, h: number, o: Pose, extra: (c: Fig) => void, tris = 14000, tone = 'limestone') {
  s.tone = tone; s.nearTris = tris; s.farTris = Math.round(tris / 14);
  const k = h / 1.86;
  s.stack([{ w: 0.68 * k, d: 0.58 * k, h: 0.06 }], 0);
  s.at({ pos: [0, 0.058, -0.02], scale: k }, () => figure(s, C, { headScale: 1.08, ...o, traits: { ...o.traits, smile: 0, ...(o.female ? { lips: 0.95, nose: 1.12, brow: 0.4 } : {}) } }, extra));
}
/** legs: weight on side sg, the other foot set forward and out */
const stand = (sg: Side, out = 0.16, fwd = 0.16): Pose => (sg > 0
  ? { footL: [0.09, 0.07, -0.03], footR: [-out, 0.07, fwd], kneeR: [-0.4, 0, 1], side: 4, toes: 20 }
  : { footR: [-0.09, 0.07, -0.03], footL: [out, 0.07, fwd], kneeL: [0.4, 0, 1], side: -4, toes: 20 });

// ------------------------------------------------------------------ tower: arms and colours
const kettleman = (s: Sculpt, h: number) => statue(s, h, {
  ...stand(1), dress: 'trousers', hair: 'short', beard: 'moustache', head: { yaw: 16, pitch: 6 }, traits: { nose: 1.1, brow: 1.1 },
  handR: [-0.13, 0.97, 0.28], elbowR: [-1, -0.2, -0.2], palmR: palm([0, -1, 0.1], [0.3, -0.5, 1], 0.7), handL: [-0.02, 1.06, 0.27], elbowL: [1, -0.4, 0.1], palmL: palm([0, -1, -0.3], [-1, -0.4, 0.2], 0.5),
}, (c) => {
  harness(c, C, { skirt: 'mail', hem: 0.56, pauldron: 'mail', legs: 'knees' });
  chlamys(c, C, 1, { broad: true, hem: 0.36, wide: 0.27 });
  shield(s, C, [-0.17, 0.52, 0.27], [-0.25, 0.12, 1], [0.06, 1, 0], 0.46, 0.8, 'bars');
  sword(s, [0.24, 1.02, -0.02], [0.18, -1, -0.12], 0.9, [0, 0, 1], { sheath: true });
  kettle(c, headFrame(c, 1.08));
});
const plumeman = (s: Sculpt, h: number) => statue(s, h, {
  ...stand(-1), dress: 'trousers', hair: 'short', beard: 'full', head: { yaw: -66, pitch: 2 }, traits: { nose: 1.15, brow: 1.1 },
  handL: [0.17, 0.94, 0.25], elbowL: [1, -0.1, -0.1], palmL: palm([0, -1, 0], [0.1, -0.5, 1], 0.6), handR: [-0.28, 1.14, 0.12], elbowR: [-1, -0.3, -0.5], fistR: true, holdR: [0, 1, 0.1],
}, (c) => {
  harness(c, C, { skirt: 'mail', hem: 0.52, pauldron: 'mail', tassets: true, legs: 'knees' });
  shield(s, C, [0.14, 0.5, 0.29], [0.2, 0.12, 1], [-0.03, 1, 0], 0.5, 0.82, 'eagle', 'tartsche');
  sword(s, add(c.j.gripR, [0, 0.07, 0]), [-0.05, -1, -0.12], 0.94, [1, 0, 0], { sheath: true });
  kettle(c, headFrame(c, 1.08), true);
});
const lionman = (s: Sculpt, h: number) => statue(s, h, {
  ...stand(-1, 0.2, 0.2), girth: 1.14, dress: 'trousers', hair: 'curly', beard: 'curly', locks: { vol: 1.3 }, head: { yaw: 6, pitch: 4 }, traits: { nose: 1.1, brow: 1.2, frown: 0.4 },
  handR: [-0.24, 0.97, 0.2], elbowR: [-1, 0, -0.5], palmR: palm([0, -1, 0], [0.2, -0.5, 1], 0.6), handL: [0.29, 1.02, 0.14], elbowL: [1, 0, -0.6], fistL: true, holdL: [0, 1, 0],
}, (c) => {
  harness(c, C, { skirt: 'studs', hem: 0.58, breast: 'studs', pauldron: 'mail', gorget: false, legs: 'full' });
  shield(s, C, [-0.16, 0.5, 0.31], [-0.3, 0.14, 1], [-0.16, 1, 0], 0.52, 0.96, 'lion');
  sword(s, add(c.j.gripL, [0, 0.09, 0]), [0.03, -1, 0.02], 1.0, [1, 0, 0]);
  const f = (x: number, y: number) => lay(c, x, y, 0.012);
  s.detail(() => { chainOf(s, spline([f(-0.075, 0.5), f(-0.07, 0.38), f(0.0, 0.22), f(0.09, 0.14)], 8), 0.014); chainOf(s, spline([f(0.075, 0.5), f(0.07, 0.38), f(0.09, 0.14)], 8), 0.014); }, C * 0.6, 0.8);
  // cloak over the arm behind the shield
  const e = lerp(c.j.elbowR, c.j.handR, 0.3);
  cloth(s, C, 1, [[add(e, [-0.06, 0.05, 0.05]), add(e, [-0.02, 0.06, -0.02]), add(e, [0.08, 0.05, -0.08])], [add(e, [-0.09, -0.35, 0.02]), add(e, [-0.06, -0.35, -0.07]), add(e, [0.08, -0.35, -0.1])], [[-0.3, 0.12, 0.06], [-0.28, 0.08, -0.08], [-0.08, 0.1, -0.16]]], { folds: 6, amp: 0.045, top: 0.6, seed: 5 });
  // rolled cap of fur
  const H = headFrame(c, 1.08);
  s.detail(() => { for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2; s.ball(H(Math.sin(a) * 0.105, 0.075 + 0.02 * Math.cos(a) + (i % 2) * 0.008, -0.012 + Math.cos(a) * 0.108), 0.034, { k: 0.008 }); } s.ell(H(0, 0.12, -0.02), [0.1, 0.045, 0.1], { k: 0.01, basis: H.B }); }, 0.02 * s.scale, 0.8);
});
const youngman = (s: Sculpt, h: number) => statue(s, h, {
  ...stand(1, 0.2, 0.14), dress: 'trousers', hair: 'curly', locks: { vol: 1.5 }, head: { yaw: -26, pitch: 12, tilt: -6 }, traits: { nose: 1.05, brow: 0.6, hollow: -0.3 },
  handR: [-0.24, 1.13, 0.27], elbowR: [-1, 0.4, 0], palmR: palm([0, -1, 0], [0.9, -0.3, 0.4], 0.5), handL: [0.27, 1.0, 0.08], elbowL: [1, 0, -0.7], palmL: palm([-1, 0, -0.1], [-0.4, -0.7, 0.5], 0.6),
}, (c) => {
  harness(c, C, { skirt: 'ribs', hem: 0.62, pauldron: 'round', legs: 'full' });
  chlamys(c, C, 1, { broad: true, hem: 0.24, wide: 0.27, seed: 9 });
  shield(s, C, [-0.24, 0.57, 0.26], [-0.35, 0.1, 1], [0.05, 1, 0], 0.54, 1.04, 'eagle2');
});
const cloakman = (s: Sculpt, h: number) => statue(s, h, {
  ...stand(-1, 0.19, 0.2), dress: 'trousers', hair: 'short', beard: 'full', head: { yaw: 24, pitch: 8 }, traits: { nose: 1.15, brow: 1.2 },
  handR: [-0.25, 0.95, 0.2], elbowR: [-1, 0, -0.4], palmR: palm([0, -1, 0], [0.2, -0.4, 1], 0.6), handL: [0.32, 1.2, 0.2], elbowL: [1, -0.5, -0.3], fistL: true, holdL: [0.1, 1, 0.1],
}, (c) => {
  harness(c, C, { skirt: 'mail', hem: 0.6, pauldron: 'round', legs: 'full' });
  chlamys(c, C, 1, { broad: true, hem: 0.3, wide: 0.3, seed: 6 });
  shield(s, C, [-0.2, 0.48, 0.29], [-0.25, 0.12, 1], [0.05, 1, 0], 0.5, 0.86, 'cross');
  sword(s, add(c.j.gripL, [0.02, 0.09, 0.0]), [0.07, -1, 0.05], 1.18, [1, 0, 0]);
  sallet(c, headFrame(c, 1.08));
});
/** lansquenet with the colours; sg = side of the flag */
const lansquenet = (sg: Side) => (s: Sculpt, h: number) => {
  const x = (p: V3): V3 => [sg * p[0], p[1], p[2]];
  const flag = { h: x([0.27, 1.27, 0.2]), e: x([1, -0.7, -0.2]) }, free = { h: x([-0.24, 1.0, 0.08]), e: x([-1, 0.1, -0.3]) };
  statue(s, h, {
    ...stand(-sg as Side, 0.21, 0.18), girth: 1.08, dress: 'breeches', hair: 'curly', beard: sg > 0 ? 'full' : 'moustache', head: { yaw: -sg * 22, pitch: 5, tilt: -sg * 5 }, traits: { nose: 1.1, brow: 1.1 },
    ...(sg > 0 ? { handL: flag.h, elbowL: flag.e, fistL: true, holdL: [0, 1, 0], handR: free.h, elbowR: free.e, palmR: palm([1, 0, -0.2], [0.5, -0.5, 0.6], 0.7) } : { handR: flag.h, elbowR: flag.e, fistR: true, holdR: [0, 1, 0], handL: free.h, elbowL: free.e, palmL: palm([-1, 0, -0.2], [-0.5, -0.5, 0.6], 0.7) }) as Pose,
  }, (c) => {
    const { j } = c;
    trunkHose(c, C, 0.6, true);
    doublet(c, C, { slash: true, collar: false, hem: 0.03 });
    s.detail(() => {
      for (const [S, E, A] of [[j.shoulderL, j.elbowL, j.handL], [j.shoulderR, j.elbowR, j.handR]]) { puffs(s, lerp(S, E, -0.05), lerp(S, E, 0.95), 0.1, 2, { slash: 9 }); puffs(s, lerp(E, A, 0.08), lerp(E, A, 0.86), 0.076, 2, { slash: 8 }); }
      // baldric with its folds round the waist
      for (let i = 0; i < 3; i++) s.tube(Array.from({ length: 21 }, (_, k) => { const a = (k / 20) * Math.PI * 2; return c.T(Math.sin(a) * 0.158, 0.1 + i * 0.022 + 0.012 * Math.sin(a) * sg, Math.cos(a) * 0.134); }), 0.016, { k: 0.007 });
    }, C * 0.72, 0.8);
    const g = sg > 0 ? j.gripL : j.gripR;
    colours(c, C, [g[0], 0.02, g[2] - 0.02], [g[0] + sg * 0.03, 2.02, g[2] - 0.04], [sg * 0.9, 0, -0.5], 0.42, 0.72, 4 + sg);
    sword(s, c.T(-sg * 0.2, 0.12, 0.09), x([-0.35, -0.7, -0.8]), 0.8, [0, 1, 0], { sheath: true });
    baret(c, headFrame(c, 1.08), -sg as Side);
  });
};
/** Vindobona with the wall crown */
const vindobona = (s: Sculpt, h: number) => statue(s, h, {
  ...standing(1), hair: 'long', locks: { wave: 0.02 }, head: { yaw: -8, pitch: 5 }, handR: [-0.27, 1.12, 0.2], elbowR: [-1, -0.5, -0.1], fistR: true, holdR: [0, 1, 0], handL: [0.2, 0.98, 0.2], elbowL: [1, -0.1, -0.3], palmL: palm([0, -0.6, -1], [-0.7, -0.4, 0.3], 0.5),
}, (c) => {
  skirt(c, C, { folds: 17, wide: 0.95, hem: 0.03, seed: 5 });
  overfold(c, C, { y: 0.7, slant: 0.08 });
  bodice(c, C, { sleeves: true });
  s.detail(() => { for (let i = 0; i < 2; i++) s.tube(Array.from({ length: 21 }, (_, k) => { const a = (k / 20) * Math.PI * 2; return c.T(Math.sin(a) * 0.18, 0.05 - i * 0.022 - 0.03 * Math.cos(a), Math.cos(a) * 0.155); }), 0.014, { k: 0.006 }); }, C * 0.7, 0.8);
  chlamys(c, C, 1, { broad: true, hem: 0.12, wide: 0.29 });
  const g = c.j.gripR;
  s.detail(() => { s.tube([[g[0], 0.62, g[2] + 0.02], add(g, [0, 0.36, -0.02])], 0.018, { k: 0.003 }); s.ball(add(g, [0, 0.4, -0.02]), 0.035, { k: 0.004 }); }, C * 0.7, 0.8);
  shield(s, C, [0.25, 0.52, 0.22], [0.35, 0.1, 1], [0, 1, 0], 0.36, 0.52, 'cross');
  diadem(c, headFrame(c, 1.1), 0.07, true);
});

// ------------------------------------------------------------------ craftsmen and burghers
/** tanner: leaning on the long handle of his scraper, one foot on a block */
const tanner = (s: Sculpt, h: number) => statue(s, h, {
  footR: [-0.1, 0.07, -0.03], footL: [0.1, 0.07, 0.2], kneeL: [0.2, 0, 1], side: 7, toes: 14, girth: 1.08, dress: 'breeches', hair: 'curly', beard: 'curly', head: { yaw: 34, pitch: 16, tilt: 8 }, traits: { nose: 1.15, brow: 1.2 },
  handL: [0.1, 1.38, 0.3], elbowL: [1, 0.5, 0.2], palmL: palm([0, -1, 0], [-1, -0.2, 0.3], 0.6), handR: [-0.29, 0.98, -0.02], elbowR: [-1, 0, -0.8], palmR: palm([1, 0, 0], [0.3, -0.8, 0.3], 0.5),
}, (c) => {
  const { j } = c;
  kilt(c, C, { kind: 'plain', hem: 0.56, wide: 0.24 });
  doublet(c, C, { collar: true, open: true, hem: 0.02 });
  s.detail(() => { for (const [S, E] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) { s.tube([lerp(S, E, 0), lerp(S, E, 0.4), lerp(S, E, 0.9)], [0.075, 0.088, 0.08], { k: 0.02, folds: { n: 7, amp: 0.012, twist: 1.2 } }); s.ring(lerp(S, E, 0.92), 0.072, 0.022, [E[0] - S[0], E[1] - S[1], E[2] - S[2]], { k: 0.01 }); } }, C * 0.75, 0.8);
  apron(c, C, { hem: 0.26, bib: true, swing: -0.03 });
  s.detail(() => {
    const a: V3 = [0.1, 1.35, 0.32], b: V3 = [0.24, 0.42, 0.34];
    s.tube([a, b], 0.022, { k: 0.004 }); s.tube([add(a, [-0.07, 0.01, 0]), add(a, [0.07, 0.01, 0])], 0.022, { k: 0.006 });
    s.ell(add(b, [0.02, -0.06, 0.0]), [0.085, 0.14, 0.035], { k: 0.01 });
  }, C * 0.75, 0.8);
  trunk(s, 0.25, 0.12, 0.42, 0.1, 3);
  const H = headFrame(c, 1.08);
  s.detail(() => { for (let i = 0; i < 3; i++) s.tube([H(-0.1, 0.06 + i * 0.026, 0.03), H(0, 0.085 + i * 0.03, 0.1 - i * 0.02), H(0.105, 0.07 + i * 0.024, 0.02), H(0.03, 0.07 + i * 0.03, -0.11), H(-0.1, 0.06 + i * 0.026, 0.03)], 0.028, { k: 0.01 }); s.ell(H(0, 0.12, -0.01), [0.095, 0.05, 0.1], { k: 0.01, basis: H.B }); }, 0.02 * s.scale, 0.8);
});
/** smith: hand on the hip, the hammer behind his back, one foot at the anvil */
const smith = (s: Sculpt, h: number) => statue(s, h, {
  footL: [0.1, 0.07, -0.05], footR: [-0.12, 0.07, 0.17], kneeR: [-0.2, 0, 1], side: 5, toes: 16, girth: 1.12, dress: 'breeches', hair: 'short', beard: 'full', head: { yaw: 42, pitch: 2 }, traits: { nose: 1.1, brow: 1.2, frown: 0.3 },
  handR: [-0.17, 1.03, 0.15], elbowR: [-1, 0.2, -0.2], palmR: palm([0.4, 0, -1], [0.9, -0.4, 0], 0.4), handL: [0.29, 0.98, -0.1], elbowL: [1, 0.1, -0.4], fistL: true, holdL: [0.2, -1, -0.2],
}, (c) => {
  const { j } = c;
  kilt(c, C, { kind: 'plain', hem: 0.6, wide: 0.23 });
  s.detail(() => {
    s.tube([c.T(0, 0.47, 0), c.T(0, 0.3, 0.01), c.T(0, 0.12, 0.01)], [0.145, 0.175, 0.15], { k: 0.04, squash: [[0, 0, 1], 0.82], folds: { n: 15, amp: 0.009 } });
    for (const [S, E] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) { s.tube([S, lerp(S, E, 0.45), lerp(S, E, 0.92)], [0.082, 0.1, 0.09], { k: 0.02, folds: { n: 8, amp: 0.016, twist: 1 } }); s.ring(lerp(S, E, 0.96), 0.074, 0.022, [E[0] - S[0], E[1] - S[1], E[2] - S[2]], { k: 0.01 }); }
  }, C * 0.75, 0.8);
  apron(c, C, { hem: 0.36, swing: 0.03, seed: 5 });
  s.detail(() => { const g = j.gripL; s.tube([add(g, [0, 0.12, 0.02]), add(g, [0.03, -0.32, -0.05])], 0.019, { k: 0.004 }); s.slab(add(g, [0.03, -0.35, -0.05]), [0.07, 0.09, 0.2], 0.008, { k: 0.004 }); }, C * 0.75, 0.8);
  // anvil on its block
  s.detail(() => { s.limb([-0.24, 0, 0.02], [-0.24, 0.3, 0.02], 0.13, 0.11, { k: 0.01 }); s.slab([-0.24, 0.34, 0.02], [0.13, 0.07, 0.13], 0.01, { k: 0.01 }); s.slab([-0.25, 0.41, 0.02], [0.26, 0.09, 0.14], 0.012, { k: 0.008 }); s.limb([-0.36, 0.42, 0.02], [-0.49, 0.44, 0.02], 0.045, 0.01, { k: 0.01 }); }, C * 0.8, 0.8);
  const H = headFrame(c, 1.08);
  s.detail(() => { s.ell(H(0, 0.075, -0.012), [0.098, 0.075, 0.106], { k: 0.01, basis: H.B }); s.ring(H(0, 0.06, -0.012), 0.093, 0.018, H.B[1], { k: 0.008 }); }, 0.02 * s.scale, 0.8);
});
/** night-watchman or miner: brimmed hat, lantern before the breast, long cloak on one side */
const lantern = (s: Sculpt, h: number) => statue(s, h, {
  footR: [-0.09, 0.07, -0.06], footL: [0.11, 0.07, 0.2], kneeL: [0.1, 0, 1], side: 6, toes: 10, dress: 'breeches', hair: 'long', beard: 'goatee', head: { yaw: 18, pitch: 8, tilt: -4 }, traits: { nose: 1.15, hollow: 0.4 },
  handL: [0.02, 1.22, 0.29], elbowL: [1, -0.5, 0.1], fistL: true, holdL: [0, 1, 0], handR: [-0.32, 0.98, 0.04], elbowR: [-1, 0, -0.6], palmR: palm([1, 0, 0], [0.1, -0.7, 0.6], 0.6),
}, (c) => {
  doublet(c, C, { hem: -0.02 });
  kilt(c, C, { kind: 'plain', hem: 0.68, wide: 0.2 });
  const { j, T } = c, f = (x: number, y: number, d = 0.02) => lay(c, x, y, d);
  cloth(s, C, 1, [
    [add(j.shoulderL, [0.02, 0.07, -0.02]), f(0.06, 0.48), f(-0.05, 0.42), add(j.shoulderR, [0.02, 0.07, 0.05]), add(j.shoulderR, [-0.04, 0.05, -0.05]), T(-0.06, 0.52, -0.12)],
    [T(0.12, 0.42, 0.11), f(0.02, 0.36), f(-0.1, 0.28, 0.03), add(j.shoulderR, [-0.07, -0.12, 0.08]), add(j.shoulderR, [-0.11, -0.12, -0.05]), T(-0.06, 0.32, -0.17)],
    [T(0.0, 0.1, 0.18), T(-0.1, 0.02, 0.21), T(-0.2, 0.0, 0.18), T(-0.31, 0.02, 0.08), T(-0.28, 0.02, -0.09), T(-0.1, 0, -0.2)],
    [T(-0.07, -0.4, 0.22), T(-0.14, -0.5, 0.22), T(-0.24, -0.55, 0.18), T(-0.32, -0.55, 0.05), T(-0.28, -0.55, -0.1), T(-0.12, -0.55, -0.2)],
  ], { folds: 9, amp: 0.034, top: 0.4, seed: 5 });
  const g = j.gripL;
  s.detail(() => {
    s.slab(add(g, [0, -0.13, 0.02]), [0.1, 0.17, 0.1], 0.008, { k: 0.003 }); for (const y of [-0.215, -0.045]) s.slab(add(g, [0, y, 0.02]), [0.125, 0.022, 0.125], 0.004, { k: 0.002 });
    s.limb(add(g, [0, -0.04, 0.02]), add(g, [0, 0.06, 0.02]), 0.05, 0.015, { k: 0.004 }); s.ring(add(g, [0, 0.1, 0.02]), 0.035, 0.01, [0, 0, 1], { k: 0.003 });
    s.ell(T(0.17, 0.02, 0.09), [0.06, 0.075, 0.05], { k: 0.01 }); s.ring(T(0.17, 0.08, 0.09), 0.036, 0.013, [0, 1, 0], { k: 0.006 });
    for (const [K, F] of [[j.kneeL, j.footL], [j.kneeR, j.footR]]) s.ring(lerp(K, F, 0.55), 0.056, 0.016, [0, 1, 0], { k: 0.008 });
  }, C * 0.72, 0.8);
  sword(s, T(0.2, 0.12, 0.02), [0.15, -1, -0.45], 0.85, [0, 0, 1], { sheath: true });
  const H = headFrame(c, 1.08);
  s.detail(() => { s.ell(H(0, 0.085, 0), [0.175, 0.024, 0.17], { k: 0.01, basis: H.B }); s.limb(H(0, 0.085, -0.012), H(0, 0.15, -0.02), 0.1, 0.088, { k: 0.02 }); s.tube([H(0.15, 0.09, 0.05), H(0.175, 0.135, 0), H(0.15, 0.09, -0.08)], 0.02, { k: 0.014 }); }, 0.02 * s.scale, 0.8);
});
/** minstrel with a lute, one foot on his books */
const minstrel = (s: Sculpt, h: number) => statue(s, h, {
  footR: [-0.11, 0.07, -0.04], footL: [0.17, 0.07, 0.18], kneeL: [0.4, 0, 1], side: 5, toes: 22, dress: 'breeches', hair: 'long', locks: { wave: 0.03, part: 0.3 }, head: { yaw: 30, pitch: 14, tilt: 6 }, traits: { nose: 1.05, brow: 0.6, hollow: -0.2, lips: 1.1 },
  handR: [-0.03, 1.12, 0.29], elbowR: [-1, -0.5, 0], palmR: palm([0, 0, -1], [1, 0.1, 0.1], 0.45), handL: [0.37, 1.4, 0.26], elbowL: [1, -0.8, 0], palmL: palm([-0.6, 0, -0.8], [-0.5, 0.8, 0.2], 0.8),
}, (c) => {
  const { j } = c;
  trunkHose(c, C, 0.42); doublet(c, C, { hem: -0.04, open: true });
  s.detail(() => { for (const [S, E, A] of [[j.shoulderL, j.elbowL, j.handL], [j.shoulderR, j.elbowR, j.handR]]) { puffs(s, lerp(S, E, -0.1), lerp(S, E, 0.42), 0.095, 1, { slash: 9 }); s.tube([lerp(S, E, 0.4), E, lerp(E, A, 0.85)], [0.062, 0.058, 0.044], { k: 0.012 }); s.ring(lerp(E, A, 0.88), 0.042, 0.014, [A[0] - E[0], A[1] - E[1], A[2] - E[2]], { k: 0.006 }); } }, C * 0.72, 0.8);
  // lute: pear-shaped shell, neck and pegbox bent back
  const a: V3 = [-0.03, 1.06, 0.24], b = add(j.gripL, [0.02, 0.02, 0.02]);
  s.detail(() => {
    s.tube([lerp(a, b, -0.26), lerp(a, b, -0.08), lerp(a, b, 0.18), lerp(a, b, 0.46)], [0.06, 0.135, 0.118, 0.03], { k: 0.01, squash: [[0, 0.2, 1], 0.42] });
    s.tube([lerp(a, b, 0.4), lerp(a, b, 1.1)], [0.026, 0.021], { k: 0.005 });
    s.tube([lerp(a, b, 1.1), add(lerp(a, b, 1.18), [0, 0, -0.05]), add(lerp(a, b, 1.2), [0.0, 0.0, -0.12])], [0.024, 0.024, 0.014], { k: 0.004 });
    s.ring(add(lerp(a, b, 0.12), [0, 0.01, 0.055]), 0.034, 0.008, [0, 0.2, 1], { k: 0.003 });
  }, C * 0.72, 0.8);
  s.detail(() => { s.slab([-0.27, 0.13, -0.04], [0.2, 0.26, 0.22], 0.01, { k: 0.004 }); s.slab([-0.25, 0.3, 0.0], [0.26, 0.07, 0.2], 0.01, { k: 0.004 }); s.slab([-0.27, 0.365, -0.02], [0.22, 0.055, 0.2], 0.01, { k: 0.004 }); }, C * 0.8, 0.8);
});
/** merchant in a long furred gown with purse and ledger */
const merchant = (s: Sculpt, h: number) => statue(s, h, {
  ...stand(1, 0.14, 0.14), girth: 1.12, dress: 'robe', hem: 0.05, hair: 'bob', beard: 'full', head: { yaw: -20, pitch: 6 }, traits: { nose: 1.15, hollow: 0.2 }, age: 0.6,
  handL: [0.13, 1.16, 0.24], elbowL: [1, -0.6, 0], palmL: palm([-0.3, 0.9, 0], [-0.8, 0.2, 0.5], 0.5), handR: [-0.12, 1.02, 0.24], elbowR: [-1, -0.2, -0.1], fistR: true,
}, (c) => {
  const { j, T } = c, f = (x: number, y: number, d = 0.02) => lay(c, x, y, d);
  // open gown with a broad fur collar
  for (const e of SIDES) cloth(s, C, 1, (e > 0 ? (g: V3[][]) => g : (g: V3[][]) => g.map((r) => [...r].reverse()))([
    [T(e * 0.05, 0.53, 0.07), add(e > 0 ? j.shoulderL : j.shoulderR, [0, 0.07, 0.01]), T(e * 0.1, 0.54, -0.1), T(0, 0.52, -0.12)],
    [T(e * 0.09, 0.1, 0.16), T(e * 0.24, 0.05, 0.05), T(e * 0.18, 0.05, -0.15), T(0, 0.05, -0.2)],
    [T(e * 0.13, -0.88, 0.22), T(e * 0.31, -0.88, 0.05), T(e * 0.2, -0.88, -0.2), T(0, -0.88, -0.24)],
  ]), { folds: 6, amp: 0.034, top: 0.2, seed: 3 + e });
  s.detail(() => {
    for (const e of SIDES) { s.tube(spline([T(0, 0.55, -0.13), T(e * 0.1, 0.57, -0.06), T(e * 0.1, 0.5, 0.1), f(e * 0.085, 0.36, 0.03), T(e * 0.1, 0.05, 0.2), T(e * 0.13, -0.5, 0.22), T(e * 0.14, -0.86, 0.24)], 4), 0.04, { k: 0.008, bump: { size: 0.05, amp: 0.01, long: 1.5 } }); }
    s.slab(add(j.gripL, [-0.06, 0.05, 0.03]), [0.17, 0.05, 0.23], 0.008, { k: 0.004 });
    s.tube([add(j.gripR, [0, 0, 0]), add(j.gripR, [0, -0.12, 0.01])], [0.018, 0.03], { k: 0.006 }); s.ell(add(j.gripR, [0, -0.19, 0.01]), [0.06, 0.075, 0.05], { k: 0.014 });
  }, C * 0.75, 0.8);
  const H = headFrame(c, 1.08);
  s.detail(() => { s.limb(H(0, 0.07, -0.01), H(0, 0.16, -0.02), 0.1, 0.11, { k: 0.015, folds: { n: 8, amp: 0.006 } }); s.ring(H(0, 0.075, -0.01), 0.1, 0.032, H.B[1], { k: 0.008, bump: { size: 0.04, amp: 0.008 } } as never); }, 0.02 * s.scale, 0.8);
});
/** mason with mallet, square and a gothic capital at his feet */
const mason = (s: Sculpt, h: number) => statue(s, h, {
  ...stand(-1, 0.18, 0.17), girth: 1.06, dress: 'breeches', hair: 'wavy', beard: 'short', head: { yaw: 24, pitch: 12 }, traits: { nose: 1.1, brow: 1 },
  handR: [-0.3, 0.9, 0.12], elbowR: [-1, 0, -0.7], fistR: true, holdR: [0.1, -1, 0.3], handL: [0.14, 1.18, 0.26], elbowL: [1, -0.6, 0], palmL: palm([-0.5, 0, -1], [-0.7, 0.5, 0], 0.7),
}, (c) => {
  const { j } = c;
  kilt(c, C, { kind: 'plain', hem: 0.52, wide: 0.23 }); doublet(c, C, { hem: 0, collar: true });
  s.detail(() => { for (const [S, E] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) s.tube([S, lerp(S, E, 0.5), lerp(S, E, 1.0)], [0.076, 0.082, 0.066], { k: 0.02, folds: { n: 6, amp: 0.011, twist: 1 } }); }, C * 0.75, 0.8);
  apron(c, C, { hem: 0.44, seed: 7 });
  s.detail(() => {
    const g = j.gripR; s.tube([add(g, [-0.02, 0.1, -0.04]), add(g, [0.02, -0.16, 0.05])], 0.02, { k: 0.004 }); s.drum(add(g, [0.02, -0.12, 0.04]), add(g, [0.05, -0.28, 0.1]), 0.07, { k: 0.004 });
    const q = j.gripL; s.tube([add(q, [-0.02, 0.24, 0.0]), add(q, [0.02, -0.17, 0.03])], 0.017, { k: 0.002, squash: [[0, 0, 1], 0.6] }); s.tube([add(q, [0.02, -0.17, 0.03]), add(q, [-0.24, -0.2, 0.05])], 0.017, { k: 0.002, squash: [[0, 0, 1], 0.6] });
    s.drum([0.26, 0, 0.1], [0.26, 0.08, 0.1], 0.12, { k: 0.004 }); s.limb([0.26, 0.08, 0.1], [0.26, 0.24, 0.1], 0.085, 0.13, { k: 0.006, folds: { n: 8, amp: 0.016 } }); s.slab([0.26, 0.27, 0.1], [0.28, 0.06, 0.28], 0.008, { k: 0.004 });
  }, C * 0.75, 0.8);
  const H = headFrame(c, 1.08);
  s.detail(() => { s.ell(H(-0.02, 0.105, -0.02), [0.125, 0.04, 0.125], { k: 0.012, basis: H.B }); s.ring(H(0, 0.075, -0.012), 0.092, 0.015, H.B[1], { k: 0.008 }); }, 0.02 * s.scale, 0.8);
});
/** vintner with a tall basket on his back and a bunch of grapes */
const vintner = (s: Sculpt, h: number) => statue(s, h, {
  ...stand(1, 0.17, 0.2), dress: 'breeches', hair: 'curly', beard: 'moustache', head: { yaw: 20, pitch: 4 }, traits: { nose: 1.1, smile: 0.4 },
  handR: [-0.2, 1.3, 0.2], elbowR: [-1, -0.7, -0.1], fistR: true, handL: [0.2, 1.24, 0.28], elbowL: [1, -0.8, 0], fistL: true,
}, (c) => {
  const { j, T } = c;
  doublet(c, C, { hem: 0.0, open: true }); kilt(c, C, { kind: 'plain', hem: 0.6, wide: 0.22 });
  s.detail(() => {
    for (const [S, E] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) s.tube([S, lerp(S, E, 0.5), lerp(S, E, 1.0)], [0.076, 0.086, 0.072], { k: 0.02, folds: { n: 6, amp: 0.012, twist: 1 } });
    s.limb(T(0, 0.0, -0.22), T(0, 0.58, -0.27), 0.11, 0.17, { k: 0.01, bump: { size: 0.055, amp: 0.011, wave: true } }); s.ring(T(0, 0.58, -0.27), 0.165, 0.02, [0, 1, -0.08], { k: 0.006 });
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.14 * Math.sqrt(i / 16); s.ball(T(Math.sin(a) * r, 0.61 + 0.03 * (1 - i / 16), -0.27 + Math.cos(a) * r), 0.042, { k: 0.006 }); }
    for (const e of SIDES) s.tube(spline([T(e * 0.09, 0.5, -0.13), add(e > 0 ? j.shoulderL : j.shoulderR, [-e * 0.05, 0.07, 0.01]), lay(c, e * 0.1, 0.36, 0.012), T(e * 0.16, 0.18, 0.02)], 4), 0.018, { k: 0.006 });
    const g = j.gripL; for (let i = 0; i < 17; i++) { const v = i / 17, a = i * 2.4, r = 0.055 * Math.sqrt(1 - v); s.ball(add(g, [Math.sin(a) * r, -0.05 - v * 0.17, 0.02 + Math.cos(a) * r]), 0.026, { k: 0.004 }); }
  }, C * 0.75, 0.8);
  apron(c, C, { hem: 0.5, seed: 4 });
  const H = headFrame(c, 1.08);
  s.detail(() => { s.ell(H(0, 0.085, 0), [0.165, 0.022, 0.165], { k: 0.01, basis: H.B }); s.ell(H(0, 0.12, -0.012), [0.095, 0.06, 0.1], { k: 0.012, basis: H.B }); }, 0.02 * s.scale, 0.8);
});

// ------------------------------------------------------------------ women
type Lady = { sg: Side; pose: Pose; dress: (c: Fig) => void };
const lady = ({ sg, pose, dress }: Lady) => (s: Sculpt, h: number) => statue(s, h, { ...standing(sg), ...pose }, (c) => {
  skirt(c, C, { folds: 17, wide: 0.95, hem: 0.03, seed: 5 + sg });
  bodice(c, C, { sleeves: true, seed: 4 });
  dress(c);
});
/** veil from the crown of the head down the shoulders */
const veil = (c: Fig, hem = 0.95) => {
  const { s, j } = c, H = headFrame(c, 1.1);
  cloth(s, C * 0.9, 1, [
    [H(-0.1, 0.03, 0.05), H(-0.07, 0.115, 0.05), H(0, 0.14, 0.05), H(0.07, 0.115, 0.05), H(0.1, 0.03, 0.05)],
    [H(-0.115, -0.03, -0.01), H(-0.1, 0.07, -0.08), H(0, 0.11, -0.1), H(0.1, 0.07, -0.08), H(0.115, -0.03, -0.01)],
    [add(j.shoulderR, [0.0, 0.07, 0.03]), add(j.shoulderR, [0.07, 0.08, -0.1]), add(j.neck, [0, -0.02, -0.14]), add(j.shoulderL, [-0.07, 0.08, -0.1]), add(j.shoulderL, [0, 0.07, 0.03])],
    [add(j.shoulderR, [-0.07, -0.2, -0.02]), [-0.15, 1.2, -0.17], [0, 1.2, -0.2], [0.15, 1.2, -0.17], add(j.shoulderL, [0.07, -0.2, -0.02])],
    [[-0.27, hem, -0.04], [-0.16, hem - 0.08, -0.19], [0, hem - 0.1, -0.22], [0.16, hem - 0.08, -0.19], [0.27, hem, -0.04]],
  ], { folds: 9, amp: 0.026, top: 0.15, seed: 4 });
};
const F1 = lady({ sg: 1, pose: { head: { yaw: 8, pitch: 6 }, handR: [-0.3, 1.2, 0.16], elbowR: [-1, -0.7, 0], fistR: true, holdR: [0, 1, 0], handL: [0.12, 1.05, 0.22], elbowL: [1, -0.2, 0], palmL: palm([0, 0, -1], [-1, -0.2, 0], 0.4) }, dress: (c) => {
  veil(c, 0.5); mantle(c, C, 1, { y0: 0.96, y1: 1.12, h0: 0.24, h1: 0.6, seed: 4 });
  const g = c.j.gripR; c.s.detail(() => { c.s.tube([[g[0], 0.03, g[2]], [g[0], 1.86, g[2] - 0.02]], 0.02, { k: 0.003 }); c.s.ball([g[0], 1.88, g[2] - 0.02], 0.04, { k: 0.006 }); }, C * 0.75, 0.8);
  diadem(c, headFrame(c, 1.1), 0.075);
} });
const F2 = lady({ sg: -1, pose: { head: { yaw: -18, pitch: 10 }, handL: [-0.02, 1.2, 0.25], elbowL: [1, -0.6, 0.1], palmL: palm([0, 0, -1], [-1, 0.4, 0], 0.4), handR: [-0.2, 1.1, 0.2], elbowR: [-1, -0.4, 0], palmR: palm([0.6, 0.5, 0], [0.4, 0.2, 0.8], 0.6) }, dress: (c) => {
  mantle(c, C, 1, { y0: 0.94, y1: 1.14, h0: 0.2, h1: 0.5, up: true, seed: 7 });
  const g = c.j.gripR; c.s.detail(() => c.s.slab(add(g, [0.03, 0.06, 0.04]), [0.05, 0.27, 0.2], 0.008, { k: 0.004 }), C * 0.8, 0.8);
} });
const F3 = lady({ sg: 1, pose: { hair: 'long', head: { yaw: 0, pitch: 4 }, handR: [-0.28, 1.05, 0.16], elbowR: [-1, 0, -0.5], fistR: true, holdR: [0, 1, 0.1], handL: [0.28, 0.93, 0.14], elbowL: [1, 0, -0.5], palmL: palm([0, -1, 0], [0, -0.4, 1], 0.6) }, dress: (c) => {
  overfold(c, C, { y: 0.72, slant: 0.05 }); chlamys(c, C, 1, { broad: true, hem: 0.08, wide: 0.33, seed: 8 });
  shield(c.s, C, [0.25, 0.5, 0.2], [0.3, 0.1, 1], [0, 1, 0], 0.4, 0.74, 'bindenschild');
  const g = c.j.gripR; c.s.detail(() => { c.s.tube([add(g, [0, -0.35, 0.03]), add(g, [0, 0.42, -0.02])], 0.018, { k: 0.003 }); c.s.ball(add(g, [0, 0.45, -0.02]), 0.036, { k: 0.004 }); }, C * 0.75, 0.8);
  diadem(c, headFrame(c, 1.1), 0.08);
} });
const F4 = lady({ sg: -1, pose: { head: { yaw: 26, pitch: -4 }, handR: [-0.33, 1.62, 0.16], elbowR: [-1, -0.4, 0], palmR: palm([0.4, 0.2, 1], [0, 1, 0.1], 0.4), handL: [0.2, 0.96, 0.2], elbowL: [1, 0, -0.3], palmL: palm([-0.6, 0, -0.6], [-0.4, -0.6, 0.5], 0.6) }, dress: (c) => { mantle(c, C, -1, { y0: 0.98, y1: 1.1, h0: 0.2, h1: 0.55, seed: 11, tail: 0.6 }); } });
const F5 = lady({ sg: 1, pose: { head: { yaw: -26, pitch: 12 }, handL: [-0.06, 1.24, 0.25], elbowL: [0.9, -0.6, 0.3], palmL: palm([0, 0, -1], [-1, 0.2, 0], 0.4), handR: [0.08, 1.17, 0.27], elbowR: [-0.9, -0.6, 0.3], palmR: palm([0, 0, -1], [1, 0.2, 0], 0.4) }, dress: (c) => { mantle(c, C, -1, { y0: 0.92, y1: 1.1, h0: 0.22, h1: 0.62, seed: 14, up: true, tail: 0 }); } });
const F6 = lady({ sg: -1, pose: { head: { yaw: 24, pitch: 10, tilt: 5 }, handR: [-0.02, 1.14, 0.29], elbowR: [-1, -0.4, 0.1], palmR: palm([0, 0, -1], [1, 0.1, 0.1], 0.45), handL: [0.36, 1.36, 0.22], elbowL: [1, -0.8, 0], palmL: palm([-0.6, 0, -0.8], [-0.5, 0.8, 0.2], 0.8) }, dress: (c) => {
  overfold(c, C, { y: 0.74, slant: -0.06 }); const { s, j } = c, a: V3 = [-0.02, 1.08, 0.24], b = add(j.gripL, [0.02, 0.02, 0.02]);
  s.detail(() => { s.tube([lerp(a, b, -0.22), lerp(a, b, -0.05), lerp(a, b, 0.18), lerp(a, b, 0.46)], [0.05, 0.12, 0.105, 0.03], { k: 0.01, squash: [[0, 0.2, 1], 0.42] }); s.tube([lerp(a, b, 0.4), lerp(a, b, 1.15)], [0.025, 0.02], { k: 0.005 }); s.tube([lerp(a, b, 1.15), add(lerp(a, b, 1.2), [0, 0, -0.1])], [0.024, 0.015], { k: 0.004 }); }, C * 0.72, 0.8);
} });
/** mother with her child clinging to her side */
const F7 = lady({ sg: 1, pose: { head: { yaw: -22, pitch: 16 }, handR: [-0.27, 0.92, 0.18], elbowR: [-1, 0, -0.3], palmR: palm([0, -1, 0.1], [-0.2, -0.3, 1], 0.4), handL: [0.1, 1.2, 0.24], elbowL: [1, -0.6, 0], palmL: palm([0, 0, -1], [-1, 0.3, 0], 0.4) }, dress: (c) => {
  mantle(c, C, 1, { y0: 0.96, y1: 1.12, h0: 0.25, h1: 0.55, seed: 9, up: true }); veil(c, 1.05);
  const { s } = c;
  s.at({ pos: [-0.26, 0, 0.12], ry: 24, scale: 0.82 }, () => { s.detail(() => figure(s, C * 0.7, { child: true, dress: 'nude', hair: 'curly', head: { yaw: 20, pitch: -26 }, handL: [0.16, 0.98, 0.06], handR: [-0.12, 0.66, 0.16] }, () => {}), C * 0.62, 0.8); });
} });

// ------------------------------------------------------------------ beside the main portal
/** Strength leans on a club; Justice, laurelled, holds up sword and code of law. After photographs of both. */
/** the sculpted surface seen from the front at (x, y), moved out by d */
const front = (s: Sculpt, x: number, y: number, d = 0, z0 = 0.55): V3 => { let z = z0; for (let i = 0; i < 30; i++) { const v = s.probe([x, y, z]); if (v < 0.002 || z < 0) break; z -= v * 0.8; } return [x, y, z + d]; };
/** depth of the front measured once over a field, so that reliefs laid on it do not climb on themselves */
const field = (s: Sculpt, x0: number, x1: number, y0: number, y1: number, n = 18) => {
  const g = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, k) => front(s, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * k) / n)[2]));
  return (x: number, y: number, d = 0): V3 => {
    const u = Math.min(n - 0.001, Math.max(0, ((x - x0) / (x1 - x0)) * n)), v = Math.min(n - 0.001, Math.max(0, ((y - y0) / (y1 - y0)) * n)), i = Math.floor(u), k = Math.floor(v), a = u - i, b = v - k;
    return [x, y, (g[i][k] * (1 - a) + g[i + 1][k] * a) * (1 - b) + (g[i][k + 1] * (1 - a) + g[i + 1][k + 1] * a) * b + d];
  };
};
const strength = (s: Sculpt, h: number) => statue(s, h, {
  ...standing(-1), hair: 'bun', headScale: 1.04, head: { yaw: 6, pitch: 8 }, traits: { brow: 0.5, nose: 1.08, lips: 1.1, hollow: -0.3 }, girth: 1.14,
  handR: [-0.21, 1.15, 0.24], elbowR: [-1, -0.1, -0.5], palmR: palm([0, -1, 0.1], [0.25, -0.35, 1], 0.7), handL: [0.32, 0.98, 0.08], elbowL: [1, 0, -0.6], palmL: palm([-1, 0, 0], [-0.3, -0.8, 0.4], 0.5),
}, (c) => {
  const { j, T } = c, H = headFrame(c, 1.04), q = 0.028;
  skirt(c, q, { folds: 21, wide: 0.98, hem: 0.03, seed: 5 }); bodice(c, q, { sleeves: true, waist: 0.2 });
  mantle(c, q, 1, { y0: 0.98, y1: 1.1, h0: 0.24, h1: 0.62, seed: 6, tail: 0.55, folds: 13 });
  // the mantle slung round the hips in thick rolls and hanging behind the right arm
  s.detail(() => {
    for (let i = 0; i < 3; i++) s.tube(spline([[-0.25, 1.03 - i * 0.05, -0.12], [-0.23, 0.99 - i * 0.05, 0.06], [-0.08, 0.96 - i * 0.03, 0.19], [0.1, 1.02 - i * 0.012, 0.18], [0.2, 1.08 - i * 0.01, 0.06], [0.16, 1.08, -0.12]] as V3[], 5), 0.026 - i * 0.002, { k: 0.012 });
    s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return T(Math.sin(a) * 0.15, 0.265, Math.cos(a) * 0.132 + 0.004); }), 0.013, { k: 0.005 });
    // turned-up edges of the sleeves
    for (const [a, b] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) for (const t of [0.52, 0.62]) s.ring(lerp(a, b, t), 0.078, 0.016, [b[0] - a[0], b[1] - a[1], b[2] - a[2]], { k: 0.008 });
    // the long tress from the knot down to the shoulder
    for (let i = 0; i < 4; i++) s.tube(spline([H(-0.01 - i * 0.016, 0.07, -0.112), H(-0.02 - i * 0.017, -0.02, -0.104), H(-0.025 - i * 0.017, -0.09, -0.085), T(-0.045 - i * 0.02, 0.53, -0.085), T(-0.07 - i * 0.02, 0.51, -0.02 + i * 0.006), T(-0.075 - i * 0.02, 0.45, 0.095)], 4), 0.02, { k: 0.007 });
  }, q * 0.6, 0.8);
  cloth(s, q, 1, [[[-0.17, 1.2, -0.12], [-0.27, 1.16, -0.13], [-0.33, 1.1, -0.06]], [[-0.13, 0.85, -0.2], [-0.27, 0.8, -0.22], [-0.35, 0.82, -0.12]], [[-0.13, 0.4, -0.2], [-0.24, 0.32, -0.23], [-0.33, 0.42, -0.14]]], { folds: 6, amp: 0.045, top: 0.5, seed: 5, hem: 0.05 });
  // knotty club, standing on its thick end
  const g = add(j.gripR, [0.0, -0.035, 0]), b: V3 = [-0.31, 0.0, 0.08];
  s.detail(() => {
    s.tube([b, lerp(b, g, 0.12), lerp(b, g, 0.45), lerp(b, g, 0.8), g], [0.092, 0.1, 0.074, 0.05, 0.043], { k: 0.01, bump: { size: 0.032, amp: 0.005 } });
    for (const [t, a] of [[0.1, 0.2], [0.22, -0.9], [0.36, 0.7], [0.52, -0.2], [0.66, 1.2]]) { const p = lerp(b, g, t), r = 0.098 - t * 0.05; s.ring(add(p, [Math.sin(a - 0.5) * r, 0, Math.cos(a - 0.5) * r]), 0.02, 0.009, [Math.sin(a - 0.5), 0.1, Math.cos(a - 0.5)], { k: 0.005 }); }
  }, q * 0.55, 0.8);
}, 50000);
const justice = (s: Sculpt, h: number) => statue(s, h, {
  ...standing(1), hair: 'curly', hat: 'laurel', headScale: 1.05, head: { yaw: 16, pitch: 0, tilt: 4 }, traits: { brow: 0.7, nose: 1.1, lips: 1.1, hollow: -0.1 }, girth: 1.12, locks: { vol: 1.15 },
  handR: [-0.4, 1.23, 0.26], elbowR: [-1, -0.7, -0.2], fistR: true, holdR: [0.2, -1, 0.03], handL: [0.35, 1.02, 0.2], elbowL: [1, -0.2, -0.4], palmL: palm([0, 1, 0.15], [-0.1, 0.05, 1], 0.45),
}, (c) => {
  const { j, T } = c, q = 0.028, fr = (x: number, y: number, d = 0) => front(s, x, y, d);
  skirt(c, q, { folds: 15, wide: 0.98, hem: 0.03, seed: 8 }); bodice(c, q, { sleeves: true, waist: 0.24, seed: 9 });
  // upper skirt to the knee with an embroidered border
  skirt(c, q, { folds: 7, wide: 1.34, hem: 0.56, amp: 0.034, top: 0.7, seed: 12 });
  s.detail(() => {
    for (const x of [-0.016, 0.022]) s.tube(spline([fr(x, 1.13, 0.004), fr(x * 1.3, 0.95, 0.008), fr(x * 1.8, 0.75, 0.014), fr(x * 2.4, 0.575, 0.016)], 4), 0.021, { k: 0.012 });
    // belt with a round buckle, its end hanging down
    const w = (y: number, r: number, n = 29) => Array.from({ length: n }, (_, i) => { const a = (i / (n - 1)) * Math.PI * 2; return T(Math.sin(a) * (0.158 + r), y - 0.014 * Math.cos(a), Math.cos(a) * (0.137 + r) + 0.004); });
    s.tube(w(0.2, 0), 0.036, { k: 0.004 }); for (const e of SIDES) s.tube(w(0.2 + e * 0.03, 0.022), 0.01, { k: 0.003 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.26; s.ball(T(Math.sin(a) * 0.194, 0.2 - 0.014 * Math.cos(a), Math.cos(a) * 0.173 + 0.004), 0.011, { k: 0.003 }); }
    const b = T(0.0, 0.186, 0.176); s.drum(add(b, [0, 0, -0.03]), add(b, [0, 0, 0.006]), 0.05, { k: 0.004 }); s.ring(add(b, [0, 0, 0.006]), 0.045, 0.01, [0, 0, 1], { k: 0.003 }); s.ball(add(b, [0, 0, 0.004]), 0.019, { k: 0.004 });
    s.tube(spline([T(-0.12, 0.17, 0.12), T(-0.15, 0.11, 0.125), T(-0.165, 0.05, 0.115)], 4), 0.02, { k: 0.005 });
  }, q * 0.55, 0.8);
  // short cape, closed on the breast, and the mantle behind it down to the ground
  cloth(s, q, 1, [
    [T(-0.012, 0.515, 0.085), T(-0.07, 0.56, 0.06), T(-0.085, 0.585, -0.03), T(0, 0.6, -0.085), T(0.085, 0.585, -0.03), T(0.07, 0.56, 0.06), T(0.012, 0.515, 0.085)],
    [T(-0.09, 0.42, 0.15), add(j.shoulderR, [-0.03, 0.05, 0.09]), add(j.shoulderR, [-0.05, 0.05, -0.08]), T(0, 0.46, -0.15), add(j.shoulderL, [0.05, 0.05, -0.08]), add(j.shoulderL, [0.03, 0.05, 0.09]), T(0.09, 0.42, 0.15)],
    [T(-0.17, 0.33, 0.15), add(lerp(j.shoulderR, j.elbowR, 0.6), [-0.05, 0.03, 0.09]), add(lerp(j.shoulderR, j.elbowR, 0.7), [-0.06, 0.02, -0.08]), T(0, 0.2, -0.18), add(lerp(j.shoulderL, j.elbowL, 0.7), [0.06, 0.02, -0.08]), add(lerp(j.shoulderL, j.elbowL, 0.6), [0.05, 0.03, 0.09]), T(0.17, 0.33, 0.15)],
  ], { folds: 11, amp: 0.024, top: 0.25, seed: 6, hem: 0.03 });
  cloth(s, q, 1, [[[-0.24, 1.42, -0.07], [0, 1.4, -0.16], [0.24, 1.42, -0.07]], [[-0.38, 0.95, -0.02], [-0.18, 0.95, -0.19], [0, 0.95, -0.21], [0.18, 0.95, -0.19], [0.38, 0.95, -0.02]], [[-0.36, 0.5, 0.02], [-0.18, 0.5, -0.21], [0, 0.5, -0.24], [0.18, 0.5, -0.21], [0.37, 0.5, 0.02]], [[-0.33, 0.06, 0.0], [-0.18, 0.04, -0.21], [0, 0.04, -0.25], [0.18, 0.04, -0.21], [0.34, 0.06, 0.0]]], { folds: 11, amp: 0.05, top: 0.3, seed: 7, hem: 0.04 });
  const F = field(s, -0.25, 0.25, 0.58, 0.88);
  s.detail(() => {
    s.ring(T(0, 0.565, -0.012), 0.078, 0.016, [0, 1, 0.35], { k: 0.006 }); s.ball(T(0, 0.52, 0.09), 0.02, { k: 0.005 });
    // double lines and two imperial eagles along the border
    for (const e of SIDES) {
      for (const [y, r] of [[0.61, 0.0085], [0.63, 0.0065], [0.835, 0.0065], [0.85, 0.0085]]) s.tube(Array.from({ length: 12 }, (_, i) => F(e * (0.05 + i * 0.0155), y - 0.018 * Math.sin((i / 11) * Math.PI), 0.001)), r * 0.85, { k: 0.002 });
      const x0 = e * 0.135, k = 0.19; s.tone = 'limestone';
      eagle(s, (x, y, d) => F(x0 + x * k, 0.718 + y * k, 0.001 + d * 0.2), true, 0.8, 0.36);
    }
  }, q * 0.36, 0.7);
  // sword on its point, broad blade with a ridge
  const g = j.gripR, d: V3 = [0.2, -1, 0.055];
  sword(s, add(g, [-0.028, 0.14, -0.006]), d, 1.27, [1, 0.2, 0], { w: 0.05 });
  // thick book with clasps on her left hand
  s.at({ pos: add(j.gripL, [0.0, 0.2, -0.02]), ry: -38, rz: -10, rx: -4 }, () => s.detail(() => {
    s.slab([0, 0, 0], [0.085, 0.31, 0.23], 0.01, { k: 0.004 }); for (const e of SIDES) { s.slab([e * 0.047, 0, 0.005], [0.018, 0.34, 0.26], 0.006, { k: 0.002 }); s.slab([0, e * 0.095, 0.127], [0.115, 0.036, 0.022], 0.005, { k: 0.002 }); for (const v of SIDES) s.slab([v * 0.054, e * 0.142, 0.098], [0.016, 0.055, 0.07], 0.005, { k: 0.002 }); }
    s.tube([[0, 0.17, -0.12], [0, 0, -0.128], [0, -0.17, -0.12]], 0.05, { k: 0.01, squash: [[0, 0, 1], 0.5] });
    for (const e of SIDES) s.ball([e * 0.056, 0, 0], 0.024, { k: 0.004 });
  }, q * 0.55, 0.8));
}, 56000);

// ------------------------------------------------------------------ the Rathausmann
/** Iron man on the spire in the harness of Emperor Maximilian I: mail coif under the raised visor, fluted plates, beaked shoes, lance with pennon. Franz Gastell, wrought by Ludwig Wilhelm */
function rathausmann(s: Sculpt) {
  const c0 = 0.034, k = 3.4 / 1.93;
  s.tone = 'bronzeGreen'; s.nearTris = 46000; s.farTris = 2600;
  // bell-shaped foot with a rim of beads
  s.piece(() => {
    s.tube([[0, -0.35, 0], [0, -0.1, 0], [0, 0.12, 0], [0, 0.3, 0]], [0.46, 0.4, 0.3, 0.36], { k: 0.02 });
    s.ring([0, 0.3, 0], 0.4, 0.075, [0, 1, 0], { k: 0.02 });
    for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; s.ball([Math.sin(a) * 0.42, 0.37, Math.cos(a) * 0.42], 0.028, { k: 0.006 }); }
    s.ell([0, 0.33, 0], [0.42, 0.07, 0.42], { k: 0.02 });
  }, 0.04);
  s.at({ pos: [0, 0.385, 0], scale: k }, () => figure(s, c0, {
    footL: [0.11, 0.07, 0.03], footR: [-0.12, 0.07, -0.02], kneeL: [0.25, 0, 1], kneeR: [-0.25, 0, 1], toes: 14, dress: 'trousers', headScale: 1.02, girth: 0.98, hair: 'none', head: { yaw: 14, pitch: 4 }, side: 3,
    traits: { nose: 1.1, hook: 0.3, brow: 1.1, hollow: 0.4, frown: 0.3, lips: 0.95 },
    handR: [0.13, 1.16, 0.27], elbowR: [-1, -0.8, 0.1], fistR: true, holdR: [0, 1, 0], handL: [0.27, 1.0, 0.02], elbowL: [1, 0.15, -0.5], fistL: true, holdL: [0.3, 0.5, 0.8],
  }, (c) => {
    const { j, T } = c, f = (x: number, y: number, d: number) => lay(c, x, y, d);
    harness(c, c0, { skirt: 'mail', hem: 0.72, pauldron: 'round', legs: 'full' });
    s.detail(() => {
      // fluted breast: ridges fanning from the waist
      for (const e of SIDES) for (let i = 1; i <= 4; i++) s.tube(spline([f(e * i * 0.02, 0.17, 0.004), f(e * i * 0.03, 0.3, 0.006), f(e * (0.01 + i * 0.034), 0.42, 0.003)], 4), 0.0085, { k: 0.006 });
      // plates round the waist, riveted
      for (let i = 0; i < 3; i++) { const y = 0.14 - i * 0.045, r = 0.142 + i * 0.014; s.tube(Array.from({ length: 25 }, (_, q) => { const a = (q / 24) * Math.PI * 2; return T(Math.sin(a) * r, y - 0.02 * Math.cos(a), Math.cos(a) * r * 0.87); }), 0.02, { k: 0.004, squash: [[0, 0, 1], 0.8] }); }
      for (let i = -3; i <= 3; i++) s.ball(T(Math.sin(i * 0.34) * 0.168, 0.085 - 0.02 * Math.cos(i * 0.34), Math.cos(i * 0.34) * 0.15), 0.009, { k: 0.002 });
      // shell of fluted plates before the mail
      for (let i = -4; i <= 4; i++) s.tube(spline([T(i * 0.006, 0.03, 0.16), T(i * 0.02, -0.07, 0.185), T(i * 0.026, -0.17 + Math.abs(i) * 0.016, 0.185)], 3), [0.012, 0.014, 0.017, 0.019, 0.02, 0.021, 0.016], { k: 0.005 });
      // great shoulder of the lance arm, swept back in ribs like a wing
      for (const [S, E, q] of [[j.shoulderR, j.elbowR, 1], [j.shoulderL, j.elbowL, 0.72]] as Array<[V3, V3, number]>) {
        const e = Math.sign(S[0]);
        for (let i = 0; i < 7; i++) {
          const v = i / 6, r = (0.105 - v * 0.03) * (0.9 + 0.1 * q), y = 0.075 - v * 0.17 * q;
          s.tube(spline([add(S, [-e * 0.03, y * 0.9 + 0.012, 0.1 - v * 0.02]), add(S, [e * r * 0.75, y + 0.01, 0.075]), add(S, [e * (r + 0.012), y - 0.02, -0.02]), add(S, [e * (r * 0.8 + v * 0.03 * q), y - 0.055 - v * 0.07 * q, -0.11 - v * 0.035 * q])], 4), 0.02 - v * 0.003, { k: 0.006 });
        }
        void E;
      }
      // round plate with its three-lobed swirl at the armpit
      const p = add(f(-0.105, 0.37, 0.03), [0, 0, 0.012]), n: V3 = [-0.25, 0.05, 1];
      s.drum(add(p, [0.004, 0, -0.018]), add(p, [-0.004, 0, 0.012]), 0.058, { k: 0.004 }); s.ring(add(p, [-0.004, 0, 0.012]), 0.055, 0.009, n, { k: 0.003 });
      for (let i = 0; i < 3; i++) { const a = i * 2.09, at = (r: number, b: number): V3 => add(p, [Math.cos(a + b) * r, Math.sin(a + b) * r, 0.02]); s.tube([at(0.006, 0), at(0.026, 0.3), at(0.04, 1.0), at(0.03, 1.7)], [0.008, 0.013, 0.012, 0.005], { k: 0.003 }); }
      // ribs across the forearms
      for (const [E, A] of [[j.elbowL, j.handL], [j.elbowR, j.handR]]) for (let i = 0; i < 6; i++) s.ring(lerp(E, A, 0.24 + i * 0.09), 0.051 - i * 0.0015, 0.008, [A[0] - E[0], A[1] - E[1], A[2] - E[2]], { k: 0.005 });
      // beaked shoes
      for (const F of [j.footL, j.footR]) { const e = Math.sign(F[0]), a = e * 0.24, d = (t: number, y: number): V3 => add(F, [Math.sin(a) * t, y, Math.cos(a) * t]); s.tube(spline([d(0.06, -0.02), d(0.16, -0.035), d(0.27, -0.045), d(0.4, -0.075)], 3), [0.05, 0.048, 0.044, 0.04, 0.034, 0.028, 0.022, 0.016, 0.012, 0.009], { k: 0.012 }); }
    }, c0 * 0.62, 0.8);
    // head: mail over chin and neck, riveted brow, long tail, visor thrown up like a hoop
    const H = headFrame(c, 1.02);
    s.detail(() => {
      s.tube([H(0, -0.09, 0.012), H(0, -0.16, 0.0), T(0, 0.55, 0.0)], [0.07, 0.074, 0.088], { k: 0.012, bump: { size: 0.02, amp: 0.004 } });
      for (const e of SIDES) s.tube(spline([H(e * 0.074, 0.05, 0.045), H(e * 0.078, -0.03, 0.05), H(e * 0.05, -0.1, 0.075), H(0, -0.118, 0.088)], 4), 0.024, { k: 0.012, bump: { size: 0.02, amp: 0.004 } });
      s.ell(H(0, 0.055, -0.018), [0.108, 0.118, 0.126], { k: 0.008, basis: H.B });
      s.ell(H(0, -0.03, 0.085), [0.068, 0.092, 0.07], { k: 0.01, cut: true, basis: H.B });
    }, c0 * 0.5, 0.8);
    s.detail(() => {
      s.tube(spline([H(-0.112, 0.03, 0.0), H(-0.088, 0.052, 0.075), H(0, 0.06, 0.118), H(0.088, 0.052, 0.075), H(0.112, 0.03, 0.0)], 5), 0.021, { k: 0.005 });
      for (let i = -3; i <= 3; i++) s.ball(H(Math.sin(i * 0.38) * 0.112, 0.064, Math.cos(i * 0.38) * 0.128 - 0.004), 0.0085, { k: 0.002 });
      s.tube([H(0, 0.09, 0.105), H(0, 0.168, 0.03), H(0, 0.165, -0.06), H(0, 0.08, -0.14)], [0.006, 0.011, 0.011, 0.006], { k: 0.012 });
      // tail over nape and shoulders
      const row = (t: number, r: number, y: number, z: number) => Array.from({ length: 9 }, (_, i): V3 => { const a = Math.PI * (0.62 + (0.76 * i) / 8); return H(Math.sin(a * 1 - 0) * 0 + Math.cos(a - Math.PI / 2 + Math.PI) * -1 * 0 + Math.sin((i / 8 - 0.5) * 2.5) * (r + t * 0.0), y + 0.012 * Math.abs(i - 4) * t, z - Math.cos((i / 8 - 0.5) * 2.5) * r * 0.9); });
      s.sheet([row(0, 0.112, 0.03, -0.02), row(0.3, 0.114, -0.05, -0.03), row(0.7, 0.13, -0.11, -0.06), row(1, 0.15, -0.155, -0.1)], 0.02, { k: 0.005 });
      s.tube(row(1, 0.15, -0.155, -0.1), 0.012, { k: 0.004 });
      // visor
      s.sheet([-0.026, 0.026].map((d) => Array.from({ length: 15 }, (_, i): V3 => { const a = (i / 14) * Math.PI; return H(Math.cos(a) * 0.122, 0.055 + Math.sin(a) * 0.2, 0.012 + Math.sin(a) * 0.05 + d); })), 0.02, { k: 0.003 });
      for (const e of SIDES) s.drum(H(e * 0.1, 0.05, 0.01), H(e * 0.135, 0.05, 0.01), 0.026, { k: 0.004 });
    }, c0 * 0.55, 0.8);
    // sword at the left hip running down behind the legs, its strap, dagger at the right
    const g = j.gripL;
    sword(s, add(g, [0.05, 0.12, 0.09]), [-0.42, -0.72, -0.62], 1.12, [0.2, 0.4, -1], { sheath: true });
    sword(s, T(-0.05, 0.02, 0.21), [-0.92, 0.2, 0.02], 0.42, [0, 1, 0], { sheath: true, w: 0.02 });
    s.detail(() => s.tube(spline([T(0.17, 0.05, -0.02), T(0.1, -0.1, -0.24), T(-0.02, -0.34, -0.36), T(-0.1, -0.55, -0.4)], 4), 0.011, { k: 0.004 }), c0 * 0.62, 0.8);
    // lance with collars, star and pennon
    const q = j.gripR, L = (y: number): V3 => [q[0] + 0.01, y, q[2] + 0.005];
    s.detail(() => {
      s.tube([L(-0.02), L(2.62)], 0.0165, { k: 0.003 });
      for (const y of [2.1, 2.5]) { s.ball(L(y), 0.032, { k: 0.004 }); for (let i = 0; i < 4; i++) { const a = i * 1.571; s.tube([L(y), add(L(y + 0.035), [Math.sin(a) * 0.05, 0, Math.cos(a) * 0.05]), add(L(y + 0.075), [Math.sin(a) * 0.055, 0, Math.cos(a) * 0.055])], [0.014, 0.012, 0.005], { k: 0.004 }); } }
      s.tube([L(2.62), L(2.76)], 0.014, { k: 0.003 });
      for (let i = 0; i < 8; i++) { const a = i * 0.785; s.tube([L(2.78), add(L(2.78), [Math.sin(a) * 0.075, Math.cos(a) * 0.075, 0])], [0.018, 0.005], { k: 0.003 }); }
    }, c0 * 0.6, 0.8);
    s.detail(() => {
      const o = (u: number, y: number): V3 => add(L(y), [u, 0, 0.012 * Math.sin(u * 14)]);
      s.sheet([0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => [0, 0.1, 0.2, 0.3, 0.4, 0.46].map((u) => o(u, 2.42 + u * 0.12 - v * (0.27 - u * 0.52)))), 0.016, { k: 0.003 });
      s.tube(spline([o(0.02, 2.17), o(0.12, 2.24), o(0.2, 2.2), o(0.2, 2.13), o(0.15, 2.15)], 4), 0.013, { k: 0.004 });
      s.tube(spline([o(0.2, 2.27), o(0.3, 2.32), o(0.36, 2.28), o(0.33, 2.24)], 4), 0.012, { k: 0.004 });
      s.tube([o(0.44, 2.46), o(0.55, 2.48)], [0.015, 0.01], { k: 0.004 }); for (const [u, y] of [[0.57, 2.52], [0.6, 2.485], [0.57, 2.45]]) s.tube([o(0.54, 2.48), o(u, y)], [0.012, 0.006], { k: 0.004 });
    }, c0 * 0.6, 0.8);
  }));
}

// ------------------------------------------------------------------ places
const W = 'context-1190';
const base = { place: 'Rathaus', artist: 'unknown', year: 'about 1880', wall: W, fixed: true, photo: 'rathaus-figuren' };
type Build = (s: Sculpt, h: number) => void;
/** [id, name, about, height, build, places[x, z, y, yaw]] */
const set = (id: string, name: string, about: string, h: number, b: Build, at: number[][]) => ({ ...base, id, name, about, ...share(at, 1, () => 0)[0], build: (s: Sculpt) => b(s, h) });
const Y = 30.85, B = 31.2;
/** corners of the four side towers: tower t, corner k (front left, front right, north left, north right, south left, south right) */
const T4 = [[0, 0], [3.51, -17.95], [11.35, -57.99], [15.69, -75.95]];
const K6: number[][] = [[-882.12, -474.22, 78.9], [-881.3, -478.4, 78.9], [-882.09, -479.57, 168.9], [-886.27, -480.39, 168.9], [-887.48, -474.25, 348.9], [-883.3, -473.43, 348.9]];
void T4;
const small: number[][] = [0, 1, 2, 3].flatMap((t) => K6.map(([x, z, yaw]) => [x + [0, 3.51, 11.35, 14.87][t], z + [0, -17.95, -57.99, -75.95][t], Y, yaw]));
const FRONT: number[][] = [
  [-1002.61, -558.37, 33.45, 258.9], [-1003.05, -550.91, 33.45, 348.9], [-1001.43, -559.16, 33.45, 168.9], [-1008.53, -528.14, 33.45, 258.9], [-1008.97, -520.69, 33.45, 348.9], [-1007.35, -528.93, 33.45, 168.9],
  [-910.25, -601.3, 33.45, 168.9], [-917.71, -601.74, 33.45, 258.9], [-909.47, -600.13, 33.45, 78.9], [-932.73, -605.7, 33.45, 168.9], [-940.18, -606.14, 33.45, 258.9], [-931.94, -604.53, 33.45, 78.9],
  [-946.7, -448.5, 33.45, 348.9], [-939.25, -448.06, 33.45, 78.9], [-947.49, -449.67, 33.45, 258.9], [-969.17, -452.9, 33.45, 348.9], [-961.72, -452.46, 33.45, 78.9], [-969.96, -454.07, 33.45, 258.9],
];
const LADIES: number[][] = [[-1003.84, -552.09, 33.45, 258.9], [-1009.76, -521.86, 33.45, 258.9], [-916.53, -602.53, 33.45, 168.9], [-939.01, -606.93, 33.45, 168.9], [-940.42, -447.27, 33.45, 348.9], [-962.89, -451.67, 33.45, 348.9]];
const LOGGIA: number[][] = [[-880.93, -483.45], [-880.16, -487.35], [-877.47, -501.12], [-876.76, -504.72], [-872.97, -524.08], [-872.26, -527.68], [-869.57, -541.45], [-868.81, -545.35]].map(([x, z]) => [x, z, 30.55, 78.9]);
const WEST: number[][] = [[-1003.01, -547.34], [-1003.75, -543.56], [-1004.49, -539.79], [-1005.23, -536.01], [-1005.97, -532.23]].map(([x, z]) => [x, z, 31.5, 258.9]);
const MID: number[][] = [[-922.45, -602.75, 30.35, 168.9], [-927.16, -603.67, 30.35, 168.9], [-956.97, -451.45, 30.35, 348.9], [-952.26, -450.52, 30.35, 348.9]];
const pick = (list: number[][], ...i: number[]) => i.map((k) => list[k]);
const CITY = 'Craftsmen and burghers of old Vienna under gabled canopies on the towers of the City Hall.';
const ARMS = 'Shield-bearers and lansquenets guard the main tower of the City Hall below its gallery.';

export default works(
  { ...base, id: 'rathausmann', name: 'Rathausmann', artist: 'Franz Gastell', year: '1882', photo: 'rathausmann', about: 'The iron standard-bearer on top of the City Hall wears a harness modelled on that of Emperor Maximilian I. Figure 3.4 m, with his standard 5.4 m; set up on 21 October 1882.', x: -871.07, z: -513.66, y: 92.9, facing: bearing(78.9), build: rathausmann },
  { ...set('rathaus-landsknecht-1', 'Lansquenet with flag', ARMS, 2.5, lansquenet(-1), [[-866.2, -511.04, Y, 78.9], ...pick(FRONT, 0, 15)]) },
  { ...set('rathaus-vindobona', 'Vindobona', 'The city of Vienna with the mural crown, in the middle of the tower between two lansquenets.', 2.5, vindobona, [[-865.89, -512.64, Y, 78.9]]) },
  { ...set('rathaus-landsknecht-2', 'Lansquenet with flag', ARMS, 2.5, lansquenet(1), [[-865.57, -514.24, Y, 78.9], ...pick(FRONT, 9)]) },
  { ...set('rathaus-schildtraeger-1', 'Shield-bearer', ARMS, 2.5, kettleman, [[-865.3, -508.86, B, 78.9], [-868.45, -518.52, Y, 168.9], [-873.68, -508.79, Y, 348.9], ...pick(MID, 2)]) },
  { ...set('rathaus-schildtraeger-2', 'Shield-bearer', ARMS, 2.5, plumeman, [[-870.05, -518.84, Y, 168.9], [-872.08, -508.47, Y, 348.9], ...pick(FRONT, 3, 6)]) },
  { ...set('rathaus-schildtraeger-3', 'Shield-bearer', ARMS, 2.5, lionman, [[-873.34, -520.81, B, 168.9], [-868.8, -506.51, B, 348.9], ...pick(MID, 1)]) },
  { ...set('rathaus-schildtraeger-4', 'Shield-bearer', ARMS, 2.5, youngman, [[-866.27, -519.42, B, 168.9], [-870.48, -508.16, Y, 348.9], ...pick(MID, 0)]) },
  { ...set('rathaus-schildtraeger-5', 'Shield-bearer', ARMS, 2.5, cloakman, [[-863.92, -515.92, B, 78.9], [-871.65, -519.15, Y, 168.9], [-875.86, -507.89, B, 348.9], ...pick(MID, 3), ...pick(FRONT, 12)]) },
  { ...set('rathaus-gerber', 'Tanner', CITY, 2.4, tanner, [...pick(small, 0, 8, 16, 23), ...pick(FRONT, 1, 14)]) },
  { ...set('rathaus-schmied', 'Smith', CITY, 2.4, smith, [...pick(small, 5, 9, 13, 20), ...pick(FRONT, 7)]) },
  { ...set('rathaus-laternentraeger', 'Man with a lantern', CITY, 2.4, lantern, [...pick(small, 1, 10, 18), ...pick(FRONT, 5, 13)]) },
  { ...set('rathaus-lautenspieler', 'Minstrel with a lute', CITY, 2.4, minstrel, [...pick(small, 2, 11, 12), ...pick(FRONT, 10, 16)]) },
  { ...set('rathaus-kaufmann', 'Merchant', CITY, 2.4, merchant, [...pick(small, 3, 6, 17, 19), ...pick(FRONT, 8)]) },
  { ...set('rathaus-steinmetz', 'Mason', CITY, 2.4, mason, [...pick(small, 4, 7, 14, 21), ...pick(FRONT, 2, 17)]) },
  { ...set('rathaus-winzer', 'Vintner', CITY, 2.4, vintner, [...pick(small, 15, 22), ...pick(FRONT, 4, 11)]) },
  { ...set('rathaus-frau-1', 'Crowned woman with a staff', 'One of the women on the towers of the City Hall.', 2.5, F1, pick(LADIES, 0, 3, 5)) },
  { ...set('rathaus-frau-2', 'Woman with a book', 'One of the women on the towers and balustrades of the City Hall.', 2.4, F2, [...pick(LOGGIA, 0, 6), ...pick(WEST, 1), ...pick(LADIES, 1, 4)]) },
  { ...set('rathaus-frau-3', 'Crowned woman with sceptre and shield', 'One of the women on the balustrade of the City Hall.', 2.35, F3, [...pick(WEST, 2), ...pick(LOGGIA, 3)]) },
  { ...set('rathaus-frau-4', 'Woman with a raised arm', 'One of the women on the balustrades of the City Hall.', 2.35, F4, [...pick(WEST, 4), ...pick(LOGGIA, 2, 5)]) },
  { ...set('rathaus-frau-5', 'Woman with folded arms', 'One of the women on the balustrades of the City Hall.', 2.35, F5, [...pick(WEST, 0), ...pick(LOGGIA, 1, 7)]) },
  { ...set('rathaus-frau-6', 'Woman with a lute', 'One of the women on the balustrades of the City Hall.', 2.35, F6, [...pick(WEST, 3), ...pick(LOGGIA, 4)]) },
  { ...set('rathaus-mutter', 'Mother and child', 'One of the women on the towers of the City Hall.', 2.5, F7, pick(LADIES, 2)) },
  { ...set('rathaus-staerke', 'Strength', 'Allegory beside the main portal of the City Hall: a woman leaning on a knotty club.', 3.1, strength, [[-868.21, -505.35, 5.36, 78.9]]), artist: 'Franz Gastell', photo: 'rathaus-portal' },
  { ...set('rathaus-gerechtigkeit', 'Justice', 'Allegory beside the main portal of the City Hall, with laurel wreath, sword and book of law; imperial eagles on the border of her dress.', 3.1, justice, [[-865.29, -520.27, 5.36, 78.9]]), artist: 'Franz Gastell', photo: 'rathaus-portal' },
);

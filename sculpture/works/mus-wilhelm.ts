import type { Work } from '../lib/work.ts';
import { add, bare, drape, fine, baret, beret, boots, capelet, chlamys, crisp, flip, folds, gown, harness, headFrame, headOf, himation, lerp, mantle, mul, norm, over, RING, roll, shawl, shield, sleeve, spots, stand, strand, sub, sweep, sword, tail, tunic, SIDES, TAU, type Fig, type Pose, type Sculpt, type Side, type V3 } from './mus-lib.ts';

/** Grand figures of the Teutonic Order on the upper floor of the palace of Archduke Wilhelm (Deutschmeister palace): six on the parapets beside the middle block, six carrying round capitals under its cornice. Photographs in reference/landmarks/parkring. */
const SLAB = 0.12, FREE = 2.36, BEAR = 2.26, UNDER = 22.62 - 19.95;
const man: Pose = { hair: 'long', beard: 'full', age: 0.45, muscle: 0.5, headScale: 1.1, girth: 1.06, traits: { nose: 1.1, brow: 1.1 }, footL: [0.13, 0.07, 0.1], footR: [-0.12, 0.07, -0.02], pelvis: [-0.02, 0.95, 0], kneeL: [0.2, 0, 1] };
const free = (s: Sculpt, o: Pose, f: (c: Fig, C: number) => void) => stand(s, { tone: RING, h: FREE, slab: [0.8, 0.7, SLAB], cell: 0.0255, tris: 14000, far: 440 }, { ...man, ...o }, f);
/** figure with the round capital on its head: necking, rolled band, bowl with eggs, plate */
const bearer = (s: Sculpt, o: Pose, f: (c: Fig, C: number) => void) => stand(s, { tone: RING, h: BEAR, slab: [0.8, 0.7, SLAB], cell: 0.0255, tris: 16500, far: 500 }, { ...man, ...o }, (c, C) => {
  f(c, C);
  const k = BEAR / 1.8, top = (UNDER - SLAB + 0.015) / k, h = c.j.head, y0 = h[1] + 0.085, x = h[0], z = h[2] - 0.01, H = top - y0;
  s.lathe([[0, y0 - 0.03], [0.098, y0 - 0.03], [0.1, y0 + H * 0.12], [0.116, y0 + H * 0.16], [0.118, y0 + H * 0.24], [0.104, y0 + H * 0.28], [0.112, y0 + H * 0.34], [0.15, y0 + H * 0.58], [0.19, y0 + H * 0.78], [0.202, y0 + H * 0.84], [0.222, y0 + H * 0.86], [0.226, top], [0, top]], s.tone, 28, x, z);
  s.detail(() => { const n = 14; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, p = (r: number, t: number): V3 => [x + Math.sin(a) * r, y0 + H * t, z + Math.cos(a) * r], b = ((i + 0.5) / n) * TAU, q = (r: number, t: number): V3 => [x + Math.sin(b) * r, y0 + H * t, z + Math.cos(b) * r]; s.tube([p(0.192, 0.79), p(0.176, 0.6), p(0.146, 0.4)], [0.03, 0.032, 0.013], { k: 0.004 }); s.tube([q(0.198, 0.8), q(0.17, 0.52), q(0.142, 0.38)], [0.01, 0.009, 0.006], { k: 0.003 }); } }, 0.019, 0.8);
});
/** belted coat to `hem` with long sleeves */
const coat = (c: Fig, C: number, o: { hem: number; seed: number; wide?: number; belt?: boolean; sleeves?: boolean; puff?: boolean }) => { tunic(c, C, { hem: o.hem, seed: o.seed, wide: o.wide ?? 1.02, sleeve: 0, folds: 17, belt: o.belt }); if (o.sleeves !== false) for (const e of SIDES) { sleeve(c, e, 1.8, 0.06, o.seed); if (o.puff) { const [S, E] = e > 0 ? [c.j.shoulderL, c.j.elbowL] : [c.j.shoulderR, c.j.elbowR]; c.s.limb(lerp(S, E, 0.05), lerp(S, E, 0.6), 0.078, 0.076, { k: 0.02, folds: { n: 9, amp: 0.012, twist: 0.3 } }); } } };
/** broad collar or short cape lying on the shoulders, `low` = depth on the breast */
const cape = (c: Fig, C: number, low = 0.2, seed = 3) => { const { s, j } = c, N = j.neck, A = j.shoulderR, B = j.shoulderL, e = (p: V3, g: number, x: number, y: number, z: number): V3 => add(p, [g * x, y, z]); bare(c, [1, -1], () => fine(s, C * 0.75, () => drape(s, [
  [e(N, -1, 0.006, -0.04, 0.085), e(N, -1, 0.085, 0.03, 0.0), add(N, [0, 0.045, -0.085]), e(N, 1, 0.085, 0.03, 0.0), e(N, 1, 0.006, -0.04, 0.085)],
  [e(N, -1, 0.012, -0.08 - low * 0.35, 0.14), e(A, -1, 0.03, 0.055, 0.03), add(N, [0, -0.08, -0.17]), e(B, 1, 0.03, 0.055, 0.03), e(N, 1, 0.012, -0.08 - low * 0.35, 0.14)],
  [e(N, -1, 0.02, -0.1 - low, 0.165), e(A, -1, 0.085, -low * 0.75, 0.06), add(N, [0, -0.1 - low * 0.8, -0.2]), e(B, 1, 0.085, -low * 0.75, 0.06), e(N, 1, 0.02, -0.1 - low, 0.165)],
], { folds: 7, amp: 0.02, top: 0.3, thick: 0.034, seed, clear: 0.012 }))); };
const cross = (c: Fig, y = 0.32, r = 0.055, x = 0) => crisp(c.s, 0.013, () => { const a = c.F(x, y + r, 0.008), b = c.F(x, y - r * 1.2, 0.008), l = c.F(x - r * 0.9, y + r * 0.1, 0.008), q = c.F(x + r * 0.9, y + r * 0.1, 0.008); c.s.tube([a, b], [0.017, 0.017], { k: 0.003 }); c.s.tube([l, q], [0.017, 0.017], { k: 0.003 }); });
/** flat cap with an upright band */
const cap = (c: Fig) => { const H = headOf(c); c.s.detail(() => { c.s.drum(H(0, 0.07, -0.012), H(0, 0.165, -0.024), 0.113, { k: 0.008 }); c.s.ring(H(0, 0.16, -0.023), 0.105, 0.012, H.u, { k: 0.006 }); c.s.ring(H(0, 0.085, -0.014), 0.106, 0.013, H.u, { k: 0.005 }); }, 0.018, 0.8); };
const flowing = (c: Fig, len = 0.2) => { const H = headOf(c); crisp(c.s, 0.017, () => { for (const e of SIDES) for (let i = 0; i < 4; i++) strand(c.s, [H(e * (0.088 - i * 0.012), 0.02, -0.01 - i * 0.028), H(e * (0.108 - i * 0.012), -0.07, -0.01 - i * 0.034), H(e * (0.1 - i * 0.01), -0.07 - len * 0.5, 0.0 - i * 0.04), H(e * (0.118 - i * 0.015), -0.07 - len, 0.005 - i * 0.035)], [0.02, 0.022, 0.019, 0.008], { k: 0.007 }); }); };
const longBeard = (c: Fig, len = 0.2) => { const H = headOf(c); crisp(c.s, 0.015, () => { for (let i = -3; i <= 3; i++) strand(c.s, [H(i * 0.018, -0.095 + Math.abs(i) * 0.008, 0.075 - Math.abs(i) * 0.008), H(i * 0.02, -0.1 - len * 0.45, 0.085 - Math.abs(i) * 0.006), H(i * 0.013 + 0.01 * Math.sin(i * 2), -0.1 - len * (1 - 0.08 * Math.abs(i)), 0.075)], [0.02, 0.022, 0.007], { k: 0.007, bump: { size: 0.03, amp: 0.003, long: 2 } }); }); };
const rest = (c: Fig, p: V3, l: number, d: V3 = [0, -1, 0.02], side: V3 = [1, 0, 0], sheath = false) => c.s.detail(() => sword(c.s, p, d, l, side, { sheath, w: 0.034 }), 0.018, 0.8);

/** long robe, the mantle gathered in the hanging right hand, the left on a great sword */
const l1 = (s: Sculpt) => free(s, { head: { yaw: 16, pitch: 2 }, side: 4, handR: [-0.25, 0.98, 0.15], elbowR: [-1, 0, -0.5], palmR: { palm: [0.7, 0, -0.5], dir: [0.2, -0.9, 0.3], curl: 0.8 }, handL: [0.24, 1.14, 0.29], elbowL: [1, -0.4, 0], holdL: [0, 1, 0] }, (c, C) => {
  gown(c, C, { hem: 0.03, folds: 15, seed: 5, wide: 0.86 }); himation(c, C, -1, { hem: 0.12, y0: 1.0, y1: 0.12, seed: 4, low: -0.08, w: 1.4, back: 0.15, n: 10 }); shawl(c, C, -1, { over: 0.4, low: 0.35, seed: 6, back: false }); flowing(c, 0.14); cap(c); const g = c.j.gripL; rest(c, add(g, [0, 0.13, 0]), g[1] + 0.1, [0.02, -1, 0]); tail(c, C, add(c.j.handR, [0.03, -0.02, 0.03]), 0.6, -1, 3);
});
/** cloak round both shoulders over a coat, both hands at the pommel of the sword */
const l2 = (s: Sculpt) => free(s, { head: { yaw: 20, pitch: 3 }, side: -3, pelvis: [0.02, 0.95, 0], footR: [-0.13, 0.07, 0.12], footL: [0.12, 0.07, -0.01], kneeR: [-0.2, 0, 1], handL: [0.12, 1.08, 0.31], elbowL: [1, -0.5, 0], palmL: { palm: [0, -1, 0.1], dir: [-0.5, -0.1, 0.8], curl: 0.7 }, handR: [-0.13, 1.05, 0.25], elbowR: [-1, -0.3, 0], palmR: { palm: [0.2, 0, -1], dir: [0.8, -0.3, 0.2], curl: 0.7 } }, (c, C) => {
  coat(c, C, { hem: 0.5, seed: 3 }); boots(c, { plain: true, h: 0.3 }); mantle(c, C, { hem: 0.12, wide: 0.3, seed: 4, open: 0.19 }); flowing(c, 0.12); const g = c.j.gripL; rest(c, add(g, [0, -0.02, 0.0]), g[1] - 0.04, [0.02, -1, 0.02]);
});
/** knight in plate with a feathered hat, hand on the thigh, the cloak over his right arm, the shield behind his leg */
const l3 = (s: Sculpt) => free(s, { hair: 'bob', beard: 'full', head: { yaw: 24, pitch: 0 }, side: 5, footL: [0.17, 0.1, 0.16], kneeL: [0.3, 0, 1], handL: [0.24, 0.86, 0.2], elbowL: [1, 0.2, -0.3], palmL: { palm: [-0.6, -0.6, -0.2], dir: [-0.1, -0.7, 0.7], curl: 0.4 }, handR: [-0.1, 1.22, 0.25], elbowR: [-1, -0.8, 0], palmR: { palm: [0.1, 0, -1], dir: [0.7, 0.4, 0.2], curl: 0.8 } }, (c, C) => {
  harness(c, C, { skirt: 'plain', hem: 0.66, legs: 'full' }); chlamys(c, C, -1, { hem: 0.12, seed: 5, wide: 0.28 }); shawl(c, C, -1, { over: 0.5, low: 0.5, seed: 4, back: false }); baret(c, headFrame(c), -1, 2); shield(s, C, [-0.27, 0.36, 0.05], [-0.7, 0.1, 0.7], [0.1, 1, 0], 0.34, 0.68, 'cross');
});
/** pleated coat to the calf, both hands on the girdle */
const r1 = (s: Sculpt) => free(s, { hair: 'bob', beard: 'short', age: 0.2, head: { yaw: 14, pitch: 4 }, side: 3, handR: [-0.08, 1.1, 0.2], elbowR: [-1, -0.2, 0], palmR: { palm: [0.1, 0, -1], dir: [0.9, -0.1, 0], curl: 0.6 }, handL: [0.14, 1.04, 0.22], elbowL: [1, 0, 0], palmL: { palm: [-0.1, 0, -1], dir: [-0.8, -0.3, 0.1], curl: 0.6 } }, (c, C) => {
  coat(c, C, { hem: 0.36, seed: 7, wide: 1.1, puff: true }); boots(c, { plain: true, h: 0.26 }); mantle(c, C, { hem: 0.42, wide: 0.27, seed: 3, open: 0.22, collar: true }); beret(c, { r: 0.14, ears: true });
  bare(c, [1, -1], () => { const q = [c.F(-0.09, 0.46, 0.016), c.F(-0.055, 0.34, 0.016), c.F(0, 0.27, 0.016), c.F(0.055, 0.34, 0.016), c.F(0.09, 0.46, 0.016)], z = add(q[2], [0, -0.03, 0.004]); crisp(s, 0.013, () => { strand(s, q, 0.014, { k: 0.004, bump: { size: 0.03, amp: 0.004 } }); s.ell(z, [0.026, 0.032, 0.012], { k: 0.004 }); }); });
});
/** cloak over the left shoulder, hand on the hilt at his side */
const r2 = (s: Sculpt) => free(s, { hair: 'wavy', beard: 'curly', head: { yaw: 12, pitch: 5 }, side: -4, pelvis: [0.02, 0.95, 0], footR: [-0.14, 0.07, 0.13], footL: [0.11, 0.07, -0.02], kneeR: [-0.2, 0, 1], handL: [0.22, 1.06, 0.2], elbowL: [1, 0, -0.4], holdL: [-0.25, 0.7, 0.6], handR: [-0.26, 0.97, 0.12], elbowR: [-1, 0, -0.5], palmR: { palm: [0.8, 0, -0.2], dir: [0.1, -1, 0.2], curl: 0.7 } }, (c, C) => {
  coat(c, C, { hem: 0.56, seed: 5 }); boots(c, { h: 0.27 }); chlamys(c, C, 1, { hem: 0.1, seed: 6, wide: 0.29 }); capelet(c, C, -1, { hem: 0.12, seed: 4, out: 0.0 }); const g = c.j.gripL; rest(c, add(g, [-0.03, 0.09, 0.07]), 1.02, [0.22, -0.8, -0.45], [0.9, 0.3, 0.2], true); cross(c, 0.36);
});
/** the arms folded at the waist under a long cloak */
const r3 = (s: Sculpt) => free(s, { hair: 'bob', beard: 'goatee', age: 0.25, head: { yaw: 20, pitch: 3 }, side: 6, pelvis: [-0.04, 0.95, 0], footL: [0.18, 0.07, 0.12], handR: [0.06, 1.14, 0.22], elbowR: [-1, -0.2, 0], palmR: { palm: [0, 0, -1], dir: [1, 0.05, 0], curl: 0.5 }, handL: [-0.06, 1.07, 0.25], elbowL: [1, -0.2, 0], palmL: { palm: [0, 0, -1], dir: [-1, 0.05, 0], curl: 0.5 } }, (c, C) => {
  coat(c, C, { hem: 0.55, seed: 9 }); boots(c, { plain: true, h: 0.3 }); mantle(c, C, { hem: 0.08, wide: 0.31, seed: 7, open: 0.2 }); cap(c);
});

/** 1: girt coat with a broad collar, glove in the hanging right hand, high boots, long cloak behind */
const m1 = (s: Sculpt) => bearer(s, { hair: 'bob', beard: 'full', head: { yaw: 14, pitch: 6 }, side: 3, footL: [0.16, 0.07, 0.13], handR: [-0.29, 0.93, 0.1], elbowR: [-1, 0, -0.6], palmR: { palm: [0.9, 0, 0], dir: [0, -1, 0.1], curl: 0.8 }, handL: [0.28, 0.95, 0.06], elbowL: [1, 0, -0.5], palmL: { palm: [-0.9, 0, 0], dir: [0, -1, 0.15], curl: 0.5 } }, (c, C) => {
  coat(c, C, { hem: 0.5, seed: 4, wide: 1.14 }); boots(c, { plain: true, h: 0.33 }); chlamys(c, C, 1, { hem: 0.06, seed: 3, wide: 0.27 }); cape(c, C, 0.15); crisp(s, 0.02, () => { const g = c.j.gripR; for (const x of [-0.015, 0.02]) strand(s, [add(g, [x, 0.02, 0.03]), add(g, [x * 1.5, -0.08, 0.04]), add(g, [x * 2, -0.17, 0.03])], [0.025, 0.03, 0.02], { k: 0.006 }); });
});
/** 2: long robe under a shoulder cape, long beard, the right arm on a tall shield */
const m2 = (s: Sculpt) => bearer(s, { age: 0.7, beard: 'long', head: { yaw: 14, pitch: 8 }, handR: [-0.14, 1.2, 0.27], elbowR: [-1, -0.5, 0], palmR: { palm: [0, -1, 0], dir: [0.5, -0.2, 0.8], curl: 0.7 }, handL: [0.27, 1.02, 0.14], elbowL: [1, 0, -0.4], holdL: [-0.1, 0.85, 0.5] }, (c, C) => {
  gown(c, C, { hem: 0.03, folds: 15, seed: 6, wide: 0.92, belt: 1 }); sleeve(c, -1, 1.8, 0.066, 3); sleeve(c, 1, 1.8, 0.066, 4); capelet(c, C, 1, { hem: 0.2, seed: 4, out: 0.0 }); chlamys(c, C, 1, { hem: 0.06, seed: 5, wide: 0.27 }); cape(c, C, 0.2); longBeard(c, 0.2); flowing(c, 0.14);
  shield(s, C, [-0.16, 0.6, 0.31], [-0.12, 0.14, 1], [0.02, 1, -0.1], 0.44, 1.06, 'cross'); const g = c.j.gripL; rest(c, add(g, [-0.02, 0.12, 0.06]), 1.12, [0.12, -0.9, -0.3], [1, 0.1, 0.1]);
});
/** 3: short tunic, legs in hose, the right hand on the breast, the sword slanting behind the left leg */
const m3 = (s: Sculpt) => bearer(s, { hair: 'wavy', beard: 'curly', age: 0.3, head: { yaw: 22, pitch: 4 }, side: 5, pelvis: [-0.03, 0.95, 0], footL: [0.17, 0.08, 0.14], kneeL: [0.3, 0, 1], handR: [0.02, 1.36, 0.2], elbowR: [-1, -0.8, 0], palmR: { palm: [0.1, 0, -1], dir: [0.8, 0.5, 0], curl: 0.6 }, handL: [0.27, 1.0, 0.09], elbowL: [1, 0, -0.5], holdL: [-0.15, 0.95, 0.2] }, (c, C) => {
  coat(c, C, { hem: 0.6, seed: 8, wide: 1.0 }); boots(c, { h: 0.22 }); chlamys(c, C, 1, { hem: 0.06, seed: 7, wide: 0.29 }); sweep(c, 1, 1.0, 0.64, 5, C, 0.04); const g = c.j.gripL; rest(c, add(g, [-0.02, 0.12, 0.03]), 1.06, [0.14, -0.95, -0.16], [0.2, 0.1, 1]);
});
/** 4: armour under a long surcoat, the arm on a shield with the eagle */
const m4 = (s: Sculpt) => bearer(s, { hair: 'bob', beard: 'drooping', age: 0.5, head: { yaw: 14, pitch: 6 }, side: 3, handR: [-0.16, 1.18, 0.27], elbowR: [-1, -0.4, 0], palmR: { palm: [0, -1, 0], dir: [0.4, -0.2, 0.9], curl: 0.7 }, handL: [0.27, 0.98, 0.12], elbowL: [1, 0, -0.5], palmL: { palm: [-0.8, 0, 0], dir: [-0.1, -0.9, 0.4], curl: 0.7 } }, (c, C) => {
  gown(c, C, { hem: 0.08, folds: 14, seed: 3, wide: 0.9, belt: 1 }); harness(c, C, { skirt: 'none', legs: 'none', gorget: true }); chlamys(c, C, 1, { hem: 0.06, seed: 4, wide: 0.29 }); shawl(c, C, 1, { over: 0.6, low: 0.65, seed: 5, back: false }); shield(s, C, [-0.16, 0.6, 0.31], [-0.12, 0.14, 1], [0.02, 1, -0.1], 0.44, 1.04, 'eagle');
});
/** 5: bearded man in a short tunic, the cloak drawn across, the hand on the breast */
const m5 = (s: Sculpt) => bearer(s, { hair: 'curly', beard: 'full', age: 0.6, head: { yaw: 10, pitch: 7 }, side: -4, pelvis: [0.03, 0.95, 0], footR: [-0.16, 0.07, 0.13], footL: [0.1, 0.07, -0.01], kneeR: [-0.2, 0, 1], handR: [0.03, 1.2, 0.21], elbowR: [-1, -0.4, 0], palmR: { palm: [0, 0, -1], dir: [1, 0.2, 0], curl: 0.5 }, handL: [0.26, 1.0, 0.16], elbowL: [1, 0, -0.4], palmL: { palm: [-0.7, 0, -0.3], dir: [-0.2, -0.8, 0.4], curl: 0.6 } }, (c, C) => {
  coat(c, C, { hem: 0.58, seed: 2 }); boots(c, { plain: true, h: 0.28 }); mantle(c, C, { hem: 0.06, wide: 0.29, seed: 8, open: 0.21 }); cross(c, 0.44, 0.04, 0.06); longBeard(c, 0.13);
});
/** 6: beardless man in a girt coat, the cloak wound over the right arm */
const m6 = (s: Sculpt) => bearer(s, { hair: 'long', beard: 'moustache', age: 0.15, head: { yaw: 18, pitch: 5 }, side: 4, footL: [0.17, 0.07, 0.12], handR: [-0.06, 1.16, 0.26], elbowR: [-1, -0.4, 0], palmR: { palm: [0.1, 0.6, -0.8], dir: [0.8, 0, 0.4], curl: 0.8 }, handL: [0.29, 0.96, 0.1], elbowL: [1, 0, -0.5], holdL: [-0.2, 0.9, 0.35] }, (c, C) => {
  coat(c, C, { hem: 0.54, seed: 11, wide: 1.1 }); boots(c, { h: 0.25 }); chlamys(c, C, -1, { hem: 0.08, seed: 9, wide: 0.28 }); shawl(c, C, -1, { over: 0.75, low: 0.6, seed: 7, back: false }); const g = c.j.gripL; rest(c, add(g, [-0.02, 0.1, 0.05]), 1.0, [0.18, -0.9, -0.35], [1, 0.2, 0.2], true);
});
void flip; void mul; void norm; void over; void roll; void sub;

const y = 19.95, W = 55.7, side = 'Figure on the parapet beside the middle block.', mid = 'One of six figures that carry the cornice of the middle block on round capitals.';
type Row = [id: string, name: string, about: string, x: number, z: number, build: (s: Sculpt) => void];
const rows: Row[] = [
  ['links-1', 'Man in a long mantle', side, 651.87, 13.66, l1], ['links-2', 'Man with cloak and sword', side, 654.01, 10.52, l2], ['links-3', 'Knight in armour', side, 656.21, 7.3, l3],
  ['mitte-1', 'Bearer in a girt coat', mid, 659.6, 3.81, m1], ['mitte-2', 'Bearer with the shield of the order', mid, 661.91, 0.43, m2], ['mitte-3', 'Bearer in a short tunic', mid, 664.22, -2.96, m3],
  ['mitte-4', 'Bearer in armour with a shield', mid, 666.53, -6.35, m4], ['mitte-5', 'Bearer wrapped in his cloak', mid, 668.84, -9.73, m5], ['mitte-6', 'Bearer with the cloak over his arm', mid, 671.15, -13.12, m6],
  ['rechts-1', 'Man in a pleated coat', side, 673.21, -17.6, r1], ['rechts-2', 'Man with the hand on his sword', side, 675.4, -20.82, r2], ['rechts-3', 'Man with folded arms', side, 677.55, -23.96, r3],
];
export default rows.map(([id, name, about, x, z, build]): Work => ({ id: `mus-wilhelm-${id}`, name, about, place: 'Palais Erzherzog Wilhelm (Deutschmeister palace), Parkring 8', artist: 'not established', year: 'about 1867', photo: 'palais-wilhelm', wall: 'context-2524', fixed: true, ...spots([[x, z, y, W]]), build }));
type _S = Side; export type { _S };

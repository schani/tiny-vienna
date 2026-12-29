import type { Work } from '../lib/work.ts';
import { add, blossoms, chiton, bosom, boulders, cloth, crisp, cross, figure, garland, headOf, mul, norm, pinions, shawl, spots, strand, thighs, TAU, SIDES, X, woman, type Fig, type Pose, type Sculpt, type Side, type V3 } from './mus-lib.ts';

/** Arms of the Wertheim family over the cornice of their palace, between two seated women; after 07d9b0ce and 8921b1f7 in reference/landmarks/palais-schwarzenbergplatz. Widths follow the pedestal already standing on the roof (3.7 m). */
const TONE = '#ddd7cb', GOLD = 'gold', PEARL = '#c9cbcc';
const curl = (s: Sculpt, c: V3, r: number, e: Side, t: number, turns = 1.35, a0 = 0, wide = 1.6) => strand(s, Array.from({ length: 18 }, (_, i): V3 => { const u = i / 17, a = a0 + u * turns * TAU, q = r * (1 - 0.8 * u); return [c[0] + e * Math.cos(a) * q, c[1] + Math.sin(a) * q, c[2]]; }), [t, t, t * 0.8, t * 0.55], { k: 0.008, squash: [[0, 0, 1], wide] }, 2);

function cartouche(s: Sculpt) {
  // body: a bellied plate with ears, resting on a scroll foot
  s.piece(() => {
    s.slab([0, 0.62, -0.1], [0.62, 1.1, 0.2], 0.07, { k: 0.03 }); s.ell([0, 0.84, -0.02], [0.4, 0.46, 0.16], { k: 0.05 }); s.slab([0, 1.32, -0.09], [0.42, 0.5, 0.24], 0.07, { k: 0.05 }); s.slab([0, 0.16, -0.06], [0.5, 0.34, 0.26], 0.06, { k: 0.04 });
    for (const e of SIDES) {
      strand(s, [[e * 0.16, 0.36, 0.06], [e * 0.33, 0.42, 0.06], [e * 0.43, 0.6, 0.04], [e * 0.38, 0.82, 0.05], [e * 0.44, 1.02, 0.05], [e * 0.36, 1.14, 0.05]], [0.05, 0.065, 0.06, 0.05, 0.06, 0.05], { k: 0.015, squash: [[0, 0, 1], 1.5] });
      curl(s, [e * 0.36, 1.05, 0.04], 0.12, e, 0.045, 1.4, 1.2); curl(s, [e * 0.3, 0.44, 0.07], 0.11, e, 0.042, 1.3, -1.6); curl(s, [e * 0.24, 1.42, 0.05], 0.12, e, 0.05, 1.4, 1.8, 2.2);
      strand(s, [[e * 0.12, 1.24, 0.1], [e * 0.26, 1.2, 0.08], [e * 0.31, 1.32, 0.05]], [0.04, 0.05, 0.03], { k: 0.012 });
      // small leaves on the ears
      for (let i = 0; i < 3; i++) strand(s, [[e * 0.4, 0.86 - i * 0.12, 0.06], [e * (0.5 - i * 0.01), 0.84 - i * 0.12, 0.06], [e * (0.55 - i * 0.02), 0.77 - i * 0.12, 0.03]], [0.03, 0.036, 0.01], { k: 0.01 });
    }
    // the great roll under the coronet and the shell beneath it
    strand(s, [[-0.24, 1.53, 0.06], [-0.12, 1.6, 0.12], [0, 1.62, 0.14], [0.12, 1.6, 0.12], [0.24, 1.53, 0.06]], [0.05, 0.075, 0.085, 0.075, 0.05], { k: 0.015 });
    s.ell([0, 1.36, 0.06], [0.17, 0.11, 0.09], { k: 0.02, cut: true });
    s.slab([0, 1.63, -0.02], [0.4, 0.1, 0.34], 0.04, { k: 0.02 });
  }, 0.024);
  s.piece(() => { for (let i = 0; i < 7; i++) { const a = -1.05 + i * 0.35; strand(s, [[Math.sin(a) * 0.05, 1.24, 0.12], [Math.sin(a) * 0.13, 1.24 + Math.cos(a) * 0.1, 0.15], [Math.sin(a) * 0.19, 1.24 + Math.cos(a) * 0.17, 0.12]], [0.016, 0.032, 0.034], { k: 0.004 }); } s.ball([0, 1.24, 0.13], 0.04, { k: 0.008 }); }, 0.016);
  // oval field: a cross of narrow bands with leaves in the quarters, a rolled rim
  const y = 0.85, z = 0.17, on = (x: number, v: number, d = 0): V3 => [x * 0.24, y + v * 0.3, z + 0.045 * (1 - x * x - v * v) + d];
  s.piece(() => {
    s.ell([0, y, z - 0.03], [0.255, 0.315, 0.075], { k: 0.01 });
    s.tube(Array.from({ length: 49 }, (_, i): V3 => { const a = (i / 48) * TAU; return [Math.sin(a) * 0.27, y + Math.cos(a) * 0.33, z - 0.005]; }), 0.034, { k: 0.008 });
    s.tube(Array.from({ length: 49 }, (_, i): V3 => { const a = (i / 48) * TAU; return [Math.sin(a) * 0.236, y + Math.cos(a) * 0.294, z + 0.008]; }), 0.01, { k: 0.004 });
    for (const d of [-0.05, 0.05]) { strand(s, [on(d, 0.93), on(d, 0), on(d, -0.93)], 0.0125, { k: 0.004 }); strand(s, [on(-0.93, d), on(0, d), on(0.93, d)], 0.0125, { k: 0.004 }); }
    for (const e of SIDES) for (const g of SIDES) { strand(s, [on(e * 0.18, g * 0.62, 0.006), on(e * 0.34, g * 0.4, 0.012), on(e * 0.5, g * 0.16, 0.006)], [0.012, 0.022, 0.01], { k: 0.005 }); for (let i = 0; i < 5; i++) { const t = 0.16 + i * 0.1; for (const b of SIDES) strand(s, [on(e * (0.18 + t * 0.55), g * (0.62 - t * 0.8), 0.01), on(e * (0.2 + t * 0.55 + b * 0.1), g * (0.64 - t * 0.8 + b * 0.09), 0.012), on(e * (0.24 + t * 0.55 + b * 0.16), g * (0.68 - t * 0.8 + b * 0.12), 0.004)], [0.01, 0.014, 0.005], { k: 0.004 }); } }
  }, 0.0115);
  // wings behind the shoulders of the shield
  for (const e of SIDES) s.piece(() => pinions(s, [X(e, [0.34, 0.98, -0.06]), X(e, [0.42, 1.18, -0.07]), X(e, [0.56, 1.26, -0.08]), X(e, [0.68, 1.18, -0.1])], [X(e, [0.4, 0.72, -0.08]), X(e, [0.52, 0.74, -0.09]), X(e, [0.64, 0.82, -0.1]), X(e, [0.76, 0.96, -0.11])], 0.02, { n: 7, w: 0.036, r: 0.04 }), 0.02);
  // child's head over a broad shell at the foot
  s.piece(() => {
    for (let i = 0; i < 11; i++) { const a = -1.6 + i * 0.32, p = (r: number, z: number): V3 => [Math.sin(a) * r * 1.5, 0.21 - Math.cos(a) * r * 0.72, z]; strand(s, [p(0.03, 0.26), p(0.12, 0.33), p(0.2, 0.36 + 0.03 * Math.cos(a)), p(0.24, 0.35 + 0.04 * Math.cos(a))], [0.02, 0.036, 0.048, 0.034], { k: 0.005 }); }
  }, 0.016);
  s.at({ pos: [0, -1.17, 0.15], scale: 1.0 }, () => figure(s, 0.02, { child: true, dress: 'nude', hair: 'curly', headScale: 1.2, girth: 1.1, muscle: 0, handL: [0.1, 1.2, -0.1], handR: [-0.1, 1.2, -0.1], locks: { vol: 1.3 }, traits: { hollow: -1, nose: 0.75, long: 0.8, chin: 0.85, eyes: 1.2 } }, () => { s.slab([0, 0.36, 0], [2, 1.6, 2], 0.01, { k: 0.01, cut: true }); for (const e of SIDES) s.slab([e * 0.58, 0.62, 0], [1.0, 1.24, 2], 0.01, { k: 0.01, cut: true }); }));
  for (const e of SIDES) {
    s.piece(() => garland(s, [[e * 0.26, 0.5, 0.16], [e * 0.36, 0.26, 0.24], [e * 0.56, 0.12, 0.27], [e * 0.76, 0.16, 0.24], [e * 0.88, 0.36, 0.14]], 0.085, e + 3), 0.0165);
    s.piece(() => strand(s, [[e * 0.24, 0.56, 0.16], [e * 0.3, 0.46, 0.2], [e * 0.22, 0.36, 0.2], [e * 0.28, 0.25, 0.22]], [0.03, 0.035, 0.03, 0.012], { k: 0.01, squash: [[0, 0, 1], 0.5] }), 0.02);
  }
}
/** gilded coronet: a band with stones and nine flaring points with pearls */
function coronet(s: Sculpt) {
  const n = 9, y = 1.67, z = -0.02, p = (a: number, r: number, h: number): V3 => [Math.sin(a) * r, y + h, z + Math.cos(a) * r];
  s.piece(() => {
    for (const [h, r, t] of [[0.02, 0.2, 0.024], [0.11, 0.212, 0.017]]) s.ring([0, y + h, z], r, t, [0, 1, 0], { m: GOLD, k: 0.004 });
    s.sheet([0.0, 0.06, 0.13].map((h) => Array.from({ length: 37 }, (_, i) => p((i / 36) * TAU, 0.2 + h * 0.1, h))), 0.024, { m: GOLD, k: 0.004 });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, b = ((i + 0.5) / n) * TAU;
      strand(s, [p(a, 0.212, 0.1), p(a, 0.235, 0.24), p(a, 0.285, 0.38)], [0.05, 0.03, 0.017], { m: GOLD, k: 0.012, squash: [[Math.sin(a), 0, Math.cos(a)], 0.45] });
      strand(s, [p(b, 0.212, 0.1), p(b, 0.226, 0.17), p(b, 0.236, 0.2)], [0.036, 0.024, 0.012], { m: GOLD, k: 0.012, squash: [[Math.sin(b), 0, Math.cos(b)], 0.45] });
      s.ball(p(a, 0.293, 0.405), 0.04, { m: PEARL, k: 0.003 }); s.ball(p(b, 0.236, 0.21), 0.018, { m: GOLD, k: 0.003 }); s.ell(p(a, 0.226, 0.065), [0.024, 0.02, 0.022], { m: GOLD, k: 0.004 });
    }
  }, 0.0165);
}
const seated = (s: Sculpt, pos: V3, ry: number, o: Pose, f: (c: Fig, C: number) => void) => s.at({ pos, ry, scale: 1.1 }, () => figure(s, 0.0215, { dress: 'nude', muscle: 0.4, headScale: 1.06, toes: 10, ...woman(o) }, (c) => f(c, 0.0215)));
const arms = (s: Sculpt) => {
  s.tone = TONE; s.nearTris = 96000; s.farTris = 2200;
  s.stack([{ w: 3.42, d: 0.86, h: 0.06 }], 0);
  cartouche(s); coronet(s);
  s.piece(() => { boulders(s, [-0.86, 0.02, -0.12], 0.66, 0.46, 0.5, 3, 8); boulders(s, [0.86, 0.02, -0.12], 0.66, 0.46, 0.5, 6, 8); s.slab([-0.62, 0.22, 0.17], [0.22, 0.36, 0.22], 0.02, { k: 0.01, ry: 12 }); s.slab([-0.62, 0.41, 0.17], [0.26, 0.05, 0.26], 0.012, { k: 0.006, ry: 12 }); }, 0.028);
  // industry: nude above, loose hair, the left arm propped on the anvil block, in the right a small wheel upon her knee
  seated(s, [-0.8, 0.04, -0.08], -60, { hair: 'long', pelvis: [0, 0.56, -0.02], lean: -4, side: 4, twist: 18, head: { yaw: 38, pitch: -8 }, footL: [0.12, 0.05, 0.52], footR: [-0.1, 0.05, 0.62], kneeL: [0.1, 1, 0.5], kneeR: [-0.1, 1, 0.4], handL: [0.36, 0.52, 0.1], elbowL: [1, 0.2, -0.6], palmL: { palm: [0, -1, 0], dir: [0.3, -0.2, 0.9], curl: 0.4 }, handR: [-0.2, 0.68, 0.46], elbowR: [-1, 0.2, -0.3], holdR: [0.1, 1, 0.1], gripRadius: 0.016 }, (c, C) => {
    bosom(c); thighs(c, C, { hem: [0.02, 0.04, 0.02, 0.04, 0.02], seed: 4, folds: 14, amp: 0.045, lines: 7, sag: 0.13 }); shawl(c, C, 1, { over: -0.2, low: 0.35, seed: 6 }); const g = c.j.gripR, u = add(g, [0, 0.13, 0]);
    crisp(s, 0.014, () => { s.tube([add(g, [0, -0.06, 0]), add(g, [0, 0.07, 0])], 0.016, { k: 0.003 }); s.ring(u, 0.07, 0.014, [0.2, 0, 1], { k: 0.003 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.ball(add(u, [Math.sin(a) * 0.084, Math.cos(a) * 0.084, 0]), 0.0135, { k: 0.003 }); if (i % 3 === 0) s.limb(u, add(u, [Math.sin(a) * 0.066, Math.cos(a) * 0.066, 0]), 0.009, 0.009, { k: 0.003 }); } });
    const H = headOf(c); for (const e of SIDES) strand(s, [H(e * 0.085, 0.0, -0.03), H(e * 0.11, -0.1, -0.02), H(e * 0.1, -0.2, 0.02)], [0.026, 0.028, 0.01], { k: 0.01 });
  });
  // plenty: wreathed, one breast bare, reclining on her left arm by a horn whose mouth stands up behind the cloth
  seated(s, [0.78, 0.04, -0.08], 58, { hair: 'bun', pelvis: [0, 0.54, -0.02], lean: -6, side: -4, twist: -18, head: { yaw: -38, pitch: -6 }, footL: [0.12, 0.05, 0.62], footR: [-0.12, 0.05, 0.46], kneeL: [0.1, 1, 0.4], kneeR: [-0.1, 1, 0.5], handL: [0.3, 0.86, 0.34], elbowL: [1, 0, -0.4], palmL: { palm: [0, -0.8, 0.2], dir: [0.1, 0, 1], curl: 0.6 }, handR: [-0.04, 0.98, 0.3], elbowR: [-1, -0.2, 0], palmR: { palm: [0, 0, -1], dir: [0.9, 0, 0.3], curl: 0.4 } }, (c, C) => {
    chiton(c, C, { sleeves: true, seed: 6, soft: true }); thighs(c, C, { hem: [0.02, 0.04, 0.02, 0.04, 0.02], seed: 7, folds: 14, amp: 0.05, lines: 7, lean: -1, sag: 0.12 }); shawl(c, C, 1, { over: 0.2, low: 0.4, seed: 5 }); blossoms(c, 13);
    // horn of plenty under the arm, its lip turned up
    const p: V3[] = [[0.2, 0.52, 0.3], [0.32, 0.58, 0.42], [0.4, 0.74, 0.5], [0.42, 0.95, 0.52]]; strand(s, p, [0.03, 0.055, 0.08, 0.115], { k: 0.01, folds: { n: 9, amp: 0.005, twist: 6 } }); s.ring(p[3], 0.115, 0.018, norm([0.1, 1, 0.05]), { k: 0.004 });
    crisp(s, 0.026, () => { for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 0.075 * Math.sqrt(i / 8); s.ball(add(p[3], [Math.sin(a) * r, 0.05 + 0.03 * Math.cos(i), Math.cos(a) * r]), 0.036, { k: 0.005 }); } });
    cloth(s, C, 1, [[[0.28, 0.98, 0.36], [0.4, 1.0, 0.42], [0.52, 0.96, 0.44]], [[0.28, 0.7, 0.42], [0.42, 0.66, 0.54], [0.54, 0.66, 0.5]], [[0.26, 0.3, 0.46], [0.42, 0.22, 0.6], [0.56, 0.26, 0.54]]], { folds: 5, amp: 0.05, top: 0.6, seed: 9, hem: 0.05, clear: 0.006 });
  });
};
void cross; void mul;
export default [{
  id: 'mus-wertheim-wappen', name: 'Arms of the Wertheim family', place: 'Palais Wertheim, Schwarzenbergplatz 17', artist: 'not established', year: 'about 1868', about: 'Coat of arms under a gilded coronet, leaned on by two seated women, with garlands of fruit and a child\'s head at the foot.',
  photo: 'palais-wertheim', wall: 'context-396', fixed: true, ...spots([[309.09, 553.08, 23.68, 110.7]]), build: arms,
}] as Work[];

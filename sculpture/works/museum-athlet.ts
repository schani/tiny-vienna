import { add, lerp, type V3 } from '../lib/math.ts';
import { TONES } from '../lib/materials.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { SIDES, TAU, figure, fixed, headOf, onto, strand } from './museum-lib.ts';

/** Josef Müllner's bronze youth before the Theseus temple. */
// dark brown bronze, green wherever the rain falls on it
TONES.museumBronze ??= { base: '#3b352b', cav: '#15120d', top: '#6c8379' };
const GREEN = '#466b5f', OLIVE = '#3f4a3e';

function athlete(s: Sculpt) {
  s.tone = 'museumBronze'; s.nearTris = 46000; s.farTris = 1500;
  // cast ground under the feet, its edge roughly modelled
  s.piece(() => {
    s.slab([-0.13, 0.1, 0.03], [0.9, 0.2, 0.68], 0.03, { k: 0.02 });
    // lumps and folds of the clay, none like its neighbour
    for (let i = 0; i < 34; i++) { const a = i * 2.4, u = Math.sin(i * 5.1), side = i % 4, x = side < 2 ? -0.13 + Math.sin(a) * 0.4 : -0.13 + (side - 2.5) * 0.9, z = side < 2 ? 0.03 + (side - 0.5) * 0.68 : 0.03 + Math.sin(a) * 0.3, y = 0.05 + 0.11 * Math.abs(Math.sin(i * 1.7)); s.tube([[x - 0.06, y, z], [x, y + 0.025 * u, z], [x + 0.07, y - 0.02 * u, z]], [0.012, 0.026 + 0.012 * u, 0.01], { k: 0.03 }); }
    for (let i = 0; i < 9; i++) { const a = i * 2.4; s.ell([-0.13 + Math.cos(a) * 0.33, 0.185, 0.03 + Math.sin(a) * 0.24], [0.11, 0.022, 0.08], { k: 0.03, ry: i * 47 }); }
  }, 0.026);
  s.at({ pos: [0, 0.187, 0], scale: 1.35 }, () => figure(s, 0.0165, {
    dress: 'nude', muscle: 1.05, girth: 0.99, headScale: 1.0, hair: 'short', age: 0.12, neck: 0.012, locks: { vol: 0.7 },
    traits: { nose: 1.08, long: 1.03, jaw: 1.04, chin: 1.08, lips: 1.05, brow: 0.9, hollow: 0.25 },
    pelvis: [0.025, 0.955, 0], side: 4, twist: -3, lean: -1, head: { yaw: -68, pitch: 3 }, toes: 14,
    footL: [0.09, 0.07, -0.04], kneeL: [0.1, 0, 1], footR: [-0.31, 0.07, 0.09], kneeR: [-0.3, 0, 1],
    handR: [-0.29, 0.87, 0.07], elbowR: [-0.8, 0, -1], palmR: { palm: [0.75, 0, 0.5], dir: [0.05, -1, 0.12], curl: 0.45, spread: 0.25 },
    handL: [0.285, 0.865, 0.02], elbowL: [0.8, 0, -1], palmL: { palm: [-0.8, -0.1, -0.45], dir: [-0.22, -0.85, 0.42], curl: 0.4, spread: 0.3 },
  }, (c) => {
    const { j, F } = c, P = j.pelvis;
    // full flanks between ribs and hips, broad shoulders
    for (const e of SIDES) { s.ell(c.T(e * 0.098, 0.13, -0.005), [0.052, 0.1, 0.075], { k: 0.05 }); s.ell(c.T(e * 0.135, 0.36, -0.03), [0.05, 0.11, 0.07], { k: 0.05 }); }
    s.detail(() => { s.ell(add(P, [0, -0.085, 0.118]), [0.022, 0.034, 0.024], { k: 0.012 }); for (const e of SIDES) s.ell(add(P, [e * 0.014, -0.098, 0.1]), [0.021, 0.026, 0.022], { k: 0.012 }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.034 * Math.sqrt(i / 16); s.ball(add(P, [Math.cos(a) * r * 1.2, -0.045 + Math.sin(a) * r * 0.6, 0.122 - r * 0.3]), 0.009, { k: 0.006 }); } }, 0.0125, 0.8);
    // hair combed back from the brow in ridges
    s.detail(() => { const H = headOf(c); for (let i = 0; i < 13; i++) { const u = (i - 6) / 6, w = 0.004 * Math.sin(i * 2.3), q = 1 - 0.25 * u * u; strand(s, [H(u * 0.056, 0.074 + 0.012 * q + w, 0.071 - 0.022 * u * u), H(u * 0.068 + w, 0.1 * q + 0.008, 0.036), H(u * 0.073 - w, 0.106 * q + 0.004, -0.018), H(u * 0.068, 0.08 * q, -0.073), H(u * 0.055, 0.035, -0.104)], [0.008, 0.0125, 0.0115, 0.0105, 0.004], { k: 0.007 }); } }, 0.0115, 0.8);
    // verdigris run down from the shoulders over breast and arms, and on the thigh set forward
    const streak = (a: V3, d: V3, n: number, w: number, l: number, m: string) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, L = l * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.7 + a[0] * 20))), r = 0.0075 + 0.004 * Math.abs(Math.sin(i * 1.7)); strand(s, [0, 0.35, 0.7, 1].map((t) => onto(s, add(a, add([u * w, 0, 0.12], [d[0] * t * L, d[1] * t * L, d[2] * t * L])), -r + 0.0012)), [r, r, r * 0.8, r * 0.4], { m, k: 0.004 }); } };
    for (const e of SIDES) { const S = e > 0 ? j.shoulderL : j.shoulderR, E = e > 0 ? j.elbowL : j.elbowR; streak(add(lerp(j.neck, S, 0.55), [0, 0.0, 0]), [0, -1, 0.05], 11, 0.15, 0.16, GREEN); streak(add(S, [e * 0.02, 0.0, -0.05]), [(E[0] - S[0]) * 2.6, -1, 0], 6, 0.07, 0.2, GREEN); }
    streak(F(0, 0.24, -0.1), [0, -1, 0], 9, 0.2, 0.2, OLIVE);
    streak(add(lerp(P, j.kneeR, 0.3), [0, 0, -0.03]), [(j.kneeR[0] - P[0]) * 1.4, -1, 0.05], 8, 0.1, 0.24, GREEN);
    streak(add(lerp(P, j.kneeL, 0.3), [0.02, 0, -0.03]), [0, -1, 0], 6, 0.09, 0.16, OLIVE);
  }));
}
export default works(
  { ...fixed(['thes-athlete'], { id: 'thes-athlet', name: 'Jugendlicher Athlet', about: 'Bronze youth before the Theseus temple, his head turned sharply to the side.', artist: 'Josef Müllner', year: '1921', photo: 'volksgarten-athlet', series: 'Volksgarten' }, athlete), fixed: false, series: undefined },
);

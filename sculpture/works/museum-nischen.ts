import { add, cross, len, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import type { HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { letter } from '../letters.ts';
import { works } from '../lib/work.ts';
import { NICHE, SIDES, STONE, TAU, bare, beret, bodice, book, boots, chlamys, cloth, crested, crisp, curlLock, figure, fixed, folds, globe, gown, headOf, hipCloth, kilt, lap, laurel, lorica, openBook, palm, pelt, pinions, rock, sandals, scroll, skirt, statuette, strand, swag, sweep, toga, trunk, turnTo, veil, wreath, type Fig, type Side } from './museum-lib.ts';
import { raptor, schaube } from './museum-rock.ts';

/** Figures in the niches of the main floor and under the small domes of the two museums. */
const open = (palm: V3, dir: V3, curl = 0.4, spread = 0.3) => ({ palm, dir, curl, spread });
const nude = ({ s, j }: Fig, k = 1) => s.ell(add(j.pelvis, [0, -0.095 * k, 0.115 * k]), [0.025 * k, 0.036 * k, 0.026 * k], { k: 0.012 });
const youth: HumanOpt = { dress: 'nude', hair: 'curly', muscle: 0.7, girth: 0.95, headScale: 1.1, locks: { vol: 1.4 }, traits: { lips: 1.2, brow: 0.1, nose: 0.9, hollow: -0.6, long: 0.92, jaw: 0.9 } };
const lady: HumanOpt = { female: true, headScale: 1.08, traits: { lips: 1.1, brow: 0.12, jaw: 0.88, nose: 0.92, hollow: -0.45, long: 0.95, eyes: 1.08 } };
/** single figure of the corner niches, 2.7 m with its plate */
const niche = (s: Sculpt, o: HumanOpt, dress: (c: Fig, cell: number) => void, q: { tris?: number; scale?: number; w?: number; name?: string } = {}) => {
  s.tone = NICHE; s.nearTris = q.tris ?? 24000; s.farTris = 900; s.stack([{ w: q.w ?? 0.96, d: 0.62, h: 0.17 }], 0);
  if (q.name) letter(s, q.name, [0, 0.085, 0.311], 0.075, -0.84, '#a99c86', { depth: 0.006 });
  s.at({ pos: [0, 0.16, 0], scale: q.scale ?? 1.36 }, () => figure(s, 0.024, { dress: 'nude', muscle: 0.8, headScale: 1.08, toes: 14, footL: [0.16, 0.07, 0.12], footR: [-0.1, 0.07, 0], side: -4, ...o }, (c) => dress(c, 0.024)));
};
/** two figures on the round bracket of the middle niches */
const pairOn = (s: Sculpt, tris: number) => { s.tone = NICHE; s.nearTris = tris; s.farTris = 2000; s.piece(() => { s.drum([0, 0, 0.05], [0, 0.12, 0.05], 0.72, { k: 0.01 }); s.ell([0, 0.12, 0.05], [0.68, 0.05, 0.66], { k: 0.03 }); }, 0.03); };
const C = 0.022;

function inspiration(s: Sculpt) {
  pairOn(s, 72000);
  s.at({ pos: [-0.28, 0.13, -0.08], scale: 1.42 }, () => figure(s, C, { ...lady, hair: 'long', side: 7, lean: -1, head: { yaw: -34, pitch: -8, tilt: -4 }, footR: [-0.14, 0.07, 0.05], footL: [0.08, 0.07, 0.0], handR: [-0.32, 0.92, 0.2], elbowR: [-1, 0, -0.3], holdR: [-0.35, 0.9, 0.35], gripRadius: 0.03, handL: [0.26, 1.12, 0.22], elbowL: [1, 0, -0.2] }, (c) => {
    const { j } = c, H = headOf(c);
    skirt(c, C, { folds: 15, amp: 0.03, seed: 4, hem: 0.01, wide: 0.9, top: 0.15 }); bodice(c, C, { waist: 0.2, seed: 6 });
    // long gown wound by the wind from the right hip to the left foot
    [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => { const u = i / 7, w = 0.02 * Math.sin(i * 2.7), P: V3[] = [[0.17 - 0.03 * u, 1.04 - u * 0.62, 0.08], [0.06, 0.95 - u * 0.6 + w, 0.18], [-0.08, 0.84 - u * 0.62 - w, 0.18], [-0.2, 0.68 - u * 0.62, 0.08]]; folds(s, [i % 3 === 1 ? P.slice(1) : i % 3 === 2 ? P.slice(0, 3) : P], i % 2 ? 0.014 : 0.021); });
    strand(s, [add(j.shoulderR, [0.02, 0.01, 0]), lerp(j.shoulderR, j.elbowR, 0.6), j.elbowR, lerp(j.elbowR, j.handR, 0.7)], [0.074, 0.078, 0.07, 0.052], { k: 0.02, folds: { n: 7, amp: 0.012, twist: 1.6 } });
    // veil blown back from the head, flame over the brow
    veil(c, C, { low: 0.05, back: 0.045, seed: 5 });
    cloth(s, C, 1, [[H(-0.03, 0.12, -0.08), H(0.07, 0.1, -0.07), H(0.11, 0.0, -0.06)], [H(0.04, 0.02, -0.17), H(0.15, 0.01, -0.14), H(0.18, -0.08, -0.06)], [H(0.1, -0.2, -0.2), H(0.24, -0.18, -0.14), H(0.27, -0.26, -0.04)], [H(0.12, -0.42, -0.2), H(0.28, -0.4, -0.13), H(0.32, -0.46, -0.02)]], { folds: 5, amp: 0.04, top: 0.5, seed: 4, hem: 0.03 });
    cloth(s, C, 1, [[[-0.14, 1.36, -0.1], [0.1, 1.38, -0.12]], [[-0.24, 0.8, -0.16], [0.12, 0.8, -0.2]], [[-0.34, 0.05, -0.1], [0.05, 0.05, -0.2]]], { folds: 8, amp: 0.045, top: 0.3, seed: 8, hem: 0.03 });
    s.detail(() => { s.tube([H(0, 0.09, 0.1), H(0.01, 0.14, 0.11), H(-0.012, 0.19, 0.1), H(0.0, 0.225, 0.085)], [0.022, 0.026, 0.016, 0.004], { k: 0.005 }); for (const e of SIDES) curlLock(s, [H(e * 0.09, 0.02, 0.03), H(e * 0.1, -0.07, 0.03), H(e * 0.085, -0.15, 0.05), H(e * 0.1, -0.22, 0.08)], 0.02); scroll(s, add(j.gripR, [0.05, -0.13, -0.05]), add(j.gripR, [-0.07, 0.18, 0.07]), 0.033); }, 0.015, 0.8);
  }));
  // the brooding philosopher
  s.at({ pos: [0.2, 0.13, 0.14], scale: 1.42 }, () => {
    s.piece(() => { rock(s, [0.08, 0.3, 0.0], [0.22, 0.3, 0.22], 4); rock(s, [0.29, 0.18, 0.14], [0.14, 0.2, 0.15], 7); }, 0.026);
    figure(s, C, { dress: 'nude', muscle: 1.15, girth: 1.03, hair: 'balding', beard: 'full', age: 0.8, headScale: 1.06, traits: { brow: 1.3, frown: 0.7, nose: 1.1 }, pelvis: [0, 0.6, -0.02], lean: 22, side: 3, head: { yaw: -12, pitch: 16, tilt: 4 }, toes: 14, footR: [0.02, 0.08, 0.36], kneeR: [-0.2, 0.4, 1], footL: [0.32, 0.38, 0.2], kneeL: [0.6, 1.0, 0.8], handL: [0.12, 1.2, 0.34], elbowL: [1, -1.2, 0.2], palmL: open([-1, 0.1, 0], [-0.1, 0.9, 0.2], 0.9, 0.15), handR: [-0.13, 0.86, 0.42], elbowR: [-1, 0, 0], palmR: open([0, -1, 0.1], [0.5, 0, 0.9], 0.3) }, (c) => {
      const { j } = c;
      s.detail(() => s.slab(add(j.gripR, [0.09, -0.05, 0.03]), [0.44, 0.045, 0.27], 0.005, { k: 0.003, rx: 16, ry: -6 }), 0.014, 0.8);
      cloth(s, C, 1, [[add(j.pelvis, [-0.18, 0.06, 0.02]), add(j.pelvis, [0, 0.05, 0.16]), add(j.pelvis, [0.12, 0.08, 0.12])], [add(j.kneeR, [-0.1, 0.02, -0.04]), add(j.kneeR, [0.02, 0.09, 0.0]), add(lerp(j.pelvis, j.kneeL, 0.45), [0.0, 0.1, 0.03])], [add(lerp(j.kneeR, j.footR, 0.5), [-0.12, 0, 0.02]), add(lerp(j.kneeR, j.footR, 0.45), [0.0, 0, 0.12]), [0.17, 0.4, 0.3]], [add(j.footR, [-0.16, 0.0, 0.02]), add(j.footR, [0.02, 0.05, 0.13]), [0.2, 0.12, 0.32]]], { folds: 7, amp: 0.008, top: 0.4, seed: 5, hem: 0.03 });
      folds(s, [0, 1, 2, 3, 4].map((i): V3[] => [add(j.kneeR, [-0.05 + i * 0.03, 0.03, 0.08]), add(lerp(j.kneeR, j.footR, 0.45), [-0.08 + i * 0.05, 0, 0.12]), add(j.footR, [-0.12 + i * 0.08, 0.02, 0.12 - Math.abs(i - 2) * 0.02])]), 0.018);
      folds(s, [0, 1, 2].map((i): V3[] => [add(lerp(j.pelvis, j.kneeL, 0.5), [0.02, 0.09 - i * 0.05, 0.05]), [0.12, 0.5 - i * 0.1, 0.33], add(j.kneeR, [0.05, -0.06 - i * 0.12, 0.08])]), 0.018);
    });
  });
  s.piece(() => { const p: V3 = [-0.12, 0.3, 0.52]; s.ball(p, 0.13, { k: 0.004 }); s.ring(p, 0.145, 0.018, norm([0.5, 0.6, 0.4]), { k: 0.003 }); s.ell([0.1, 0.17, 0.55], [0.3, 0.05, 0.12], { k: 0.03 }); }, 0.018);
}
function research(s: Sculpt) {
  pairOn(s, 74000);
  s.at({ pos: [0.26, 0.13, -0.05], scale: 1.42 }, () => figure(s, C, { ...lady, hair: 'bun', side: 3, twist: -10, head: { yaw: -48, pitch: 14 }, footL: [0.12, 0.07, 0.1], footR: [-0.1, 0.07, 0.03], handR: [-0.32, 1.88, 0.18], elbowR: [-1, 0.2, 0.2], holdR: [-0.3, 0.8, 0.3], gripRadius: 0.024, handL: [0.24, 1.08, 0.26], elbowL: [1, -0.2, -0.3], palmL: open([0, -1, 0.1], [-0.2, 0, 1], 0.4) }, (c) => {
    const { j } = c, H = headOf(c);
    skirt(c, C, { folds: 17, amp: 0.045, seed: 5, hem: 0.01, wide: 0.88 }); bodice(c, C, { waist: 0.21, seed: 3 });
    hipCloth(c, C, 1, { y: 1.04, hem: 0.24, low: 0.42, seed: 6, tail: 0.65, slim: true, amp: 0.016 }); sweep(c, 1, 1.02, 0.32, 7, 0.019);
    // mantle over the left shoulder and arm
    const S = j.shoulderL; cloth(s, C, 1, [[add(S, [-0.08, 0.08, 0.02]), add(S, [0.0, 0.08, 0.0]), add(S, [0.0, 0.05, -0.08])], [add(S, [-0.04, -0.1, 0.12]), add(S, [0.12, -0.1, 0.05]), add(S, [0.07, -0.12, -0.12])], [add(S, [0.0, -0.22, 0.14]), add(S, [0.16, -0.25, 0.05]), add(S, [0.08, -0.32, -0.16])]], { folds: 5, amp: 0.028, top: 0.6, seed: 5, hem: 0.03 });
    swag(c, C, 1, 0.55, 7, 0.3); sandals(c, 1);
    s.detail(() => { openBook(s, add(j.gripL, [0.02, -0.05, 0.05]), 0.42, 0.26, turnTo([0.1, 1, 0.35], [-0.1, 0, -1])); for (const y of [0.075, 0.1]) s.ring(H(0, y, 0), 0.107, 0.008, norm(add(H.u, mul(H.f, -0.3))), { k: 0.003 }); s.tube([H(0, 0.1, 0.1), H(0, 0.15, 0.1)], [0.016, 0.006], { k: 0.004 }); }, 0.015, 0.8);
    // the veil: bunched in the raised hand, streaming down behind and beside Nature
    const g = j.gripR; s.detail(() => { for (let i = 0; i < 5; i++) { const a = i * 1.26; strand(s, [add(g, [0, -0.02, 0]), add(g, [Math.sin(a) * 0.05, 0.05, Math.cos(a) * 0.05]), add(g, [Math.sin(a) * 0.035, 0.11, Math.cos(a) * 0.035])], [0.025, 0.036, 0.012], { k: 0.01 }); } }, 0.016, 0.8);
    s.piece(() => {
      cloth(s, C, 1, [[add(g, [0.05, -0.03, 0.02]), add(g, [0.0, -0.05, 0.05]), add(g, [-0.04, -0.03, 0.0]), add(g, [0.0, -0.03, -0.05])], [[-0.12, 1.55, -0.1], [-0.2, 1.52, -0.02], [-0.42, 1.55, 0.1], [-0.36, 1.58, -0.1]], [[-0.1, 1.2, -0.12], [-0.3, 1.2, -0.12], [-0.58, 1.15, 0.12], [-0.58, 1.15, -0.06]], [[-0.18, 0.7, -0.14], [-0.4, 0.75, -0.12], [-0.68, 0.72, 0.16], [-0.62, 0.7, -0.05]], [[-0.2, 0.05, -0.14], [-0.4, 0.08, -0.12], [-0.66, 0.12, 0.2], [-0.6, 0.05, -0.02]]], { folds: 7, amp: 0.05, top: 0.6, seed: 9, hem: 0.03, thick: 0.034, clear: false });
      cloth(s, C, 1, [[add(g, [0.02, -0.04, 0.02]), add(g, [0.06, -0.03, -0.03])], [[-0.2, 1.68, 0.05], [-0.12, 1.72, -0.05]], [[-0.17, 1.46, -0.02], [-0.06, 1.52, -0.14]]], { folds: 4, amp: 0.04, top: 0.6, seed: 4, hem: 0.03, clear: false });
    }, C);
  }));
  s.at({ pos: [-0.27, 0.13, 0.14], scale: 1.38, ry: 14 }, () => {
    s.piece(() => rock(s, [0.02, 0.28, -0.06], [0.24, 0.3, 0.22], 3), 0.026);
    figure(s, C, { ...lady, dress: 'nude', hair: 'long', pelvis: [0.02, 0.6, -0.04], side: -6, lean: 2, twist: 24, head: { yaw: 26, pitch: -26, tilt: -6 }, toes: 10, footR: [-0.08, 0.06, 0.24], kneeR: [-0.1, 0.4, 1], footL: [-0.05, 0.1, 0.4], kneeL: [0.3, 0.6, 1], handR: [-0.3, 0.74, 0.2], elbowR: [-1, -0.2, 0], handL: [-0.22, 0.72, 0.3], elbowL: [1, -0.4, 0.2], palmL: open([-0.4, -0.9, 0], [-0.8, 0, 0.6], 0.6) }, (c) => {
      const { j } = c, H = headOf(c);
      s.detail(() => { for (const e of SIDES) for (let i = 0; i < 4; i++) curlLock(s, [H(e * 0.085, 0.03 - i * 0.01, -0.01 - i * 0.03), H(e * 0.115, -0.08, -0.02 - i * 0.03), add(j.neck, [e * (0.12 + i * 0.025), -0.02, 0.02 - i * 0.035]), add(j.neck, [e * (0.13 + i * 0.03), -0.2 - 0.03 * i, 0.04 - i * 0.04])], 0.023); }, 0.015, 0.8);
      cloth(s, C, 1, [[add(j.pelvis, [-0.18, 0.05, 0.02]), add(j.pelvis, [-0.02, 0.03, 0.15]), add(j.pelvis, [0.15, 0.05, 0.08])], [add(lerp(j.pelvis, j.kneeR, 0.55), [-0.08, 0.05, 0]), add(lerp(j.pelvis, j.kneeR, 0.5), [0.06, 0.08, 0.02]), add(lerp(j.pelvis, j.kneeL, 0.4), [0.06, 0.09, 0])], [add(j.kneeR, [-0.1, -0.1, -0.02]), add(lerp(j.pelvis, j.kneeR, 0.7), [0.07, 0.03, 0.02]), add(lerp(j.pelvis, j.kneeL, 0.5), [0.1, 0.0, -0.02])], [[-0.22, 0.1, 0.1], [-0.16, 0.12, 0.14], [0.14, 0.3, 0.05]]], { folds: 7, amp: 0.03, top: 0.6, seed: 6, hem: 0.04 });
      folds(s, [0, 1, 2].map((i): V3[] => [add(j.pelvis, [-0.16, 0.03 - i * 0.03, 0.06]), add(lerp(j.pelvis, lerp(j.kneeL, j.kneeR, 0.5), 0.45 + i * 0.12), [0, 0.08, 0.03]), add(lerp(j.pelvis, j.kneeL, 0.4 + i * 0.1), [0.08, 0.05, 0])]), 0.015);
      s.detail(() => { for (let i = 0; i < 7; i++) { const a = i * 0.9; s.tube([add(j.handR, [Math.sin(a) * 0.036, 0.03 + i * 0.008, Math.cos(a) * 0.036]), add(j.handR, [Math.sin(a + 0.9) * 0.04, 0.036 + i * 0.008, Math.cos(a + 0.9) * 0.04])], 0.012, { k: 0.005 }); } }, 0.014, 0.8);
    });
  });
  // horn of plenty with fruit
  s.piece(() => { strand(s, [[-0.66, 0.42, 0.12], [-0.64, 0.26, 0.2], [-0.54, 0.2, 0.36], [-0.42, 0.24, 0.46]], [0.025, 0.055, 0.085, 0.11], { k: 0.01 }); for (let i = 0; i < 23; i++) { const a = i * 2.4, r = 0.17 * Math.sqrt((i + 0.5) / 23); s.ball([-0.3 + Math.cos(a) * r * 1.1, 0.2 + 0.1 * (1 - i / 23), 0.52 + Math.sin(a) * r * 0.7], 0.042 + 0.014 * (i % 3), { k: 0.005 }); } for (let i = 0; i < 5; i++) s.ell([-0.42 + i * 0.07, 0.2, 0.62 - Math.abs(i - 2) * 0.03], [0.05, 0.02, 0.05], { k: 0.006, ry: i * 40 }); }, 0.018);
}
// ---- corner niches
const helmsman = (id: 0 | 1) => (s: Sculpt) => niche(s, id === 0
  ? { hair: 'bob', girth: 1.06, traits: { nose: 1.12, brow: 0.9, frown: 0.35, jaw: 1.1, chin: 1.1 }, age: 0.35, head: { yaw: 4, pitch: 3 }, footR: [-0.17, 0.07, 0.03], footL: [0.12, 0.07, 0.1], handR: [-0.38, 0.86, 0.12], elbowR: [-1, 0, -0.4], palmR: open([0, -1, 0], [0, -0.3, 1], 0.5), handL: [0.2, 1.04, 0.2], elbowL: [1, 0, 0], fistL: true, side: 3 }
  : { hair: 'short', beard: 'long', girth: 1.08, age: 0.75, traits: { nose: 1.12, brow: 1.1 }, head: { yaw: -34, pitch: 8 }, footL: [0.2, 0.07, 0.14], footR: [-0.1, 0.07, 0.0], handR: [-0.06, 1.06, 0.24], elbowR: [-1, 0, 0], fistR: true, handL: [0.36, 0.84, 0.1], elbowL: [1, 0, -0.3], holdL: [0.05, 1, 0.1], gripRadius: 0.024, side: -4 }, (c, cell) => {
  const { s, j, F } = c, q: Side = id ? -1 : 1, H = headOf(c);
  const g = q > 0 ? j.handL : j.handR;
  gown(c, cell, { hem: id ? 0.24 : 0.32, wide: 1.0, folds: 13, amp: 0.022, seed: 4 + id, belt: 0 });
  for (const [a, b, h] of [[j.shoulderL, j.elbowL, j.handL], [j.shoulderR, j.elbowR, j.handR]] as V3[][]) { strand(s, [add(a, [0, 0.01, 0]), lerp(a, b, 0.5), b, lerp(b, h, 0.45), lerp(b, h, 0.92)], [0.078, 0.076, 0.068, 0.062, 0.05], { k: 0.02, folds: { n: 7, amp: 0.01, twist: 1.2 } }); const n = norm(sub(h, b)); for (const t of [0.55, 0.68, 0.8]) s.ring(lerp(b, h, t), 0.052, 0.009, n, { k: 0.008 }); }
  bare(c, [q], () => {
    // pleated shirt with a cord, on Vasco a doublet with chain and cross
    folds(s, [0, 1, 2, 3, 4].map((r): V3[] => [-1, -0.5, 0, 0.5, 1].map((u): V3 => F(u * (0.115 - r * 0.012), 0.485 - r * 0.045 - 0.012 * (1 - u * u), 0.02))), 0.0075, { k: 0.008 });
    s.detail(() => { if (id) { strand(s, [F(-0.075, 0.5, 0.03), F(0, 0.36, 0.034), F(0.075, 0.5, 0.03)], 0.009, { k: 0.004 }); s.slab(F(0, 0.32, 0.042), [0.018, 0.08, 0.014], 0.003, { k: 0.003 }); s.slab(F(0, 0.33, 0.042), [0.056, 0.018, 0.014], 0.003, { k: 0.003 }); } else for (let i = 0; i < 11; i++) { const u = (i - 5) / 5; s.ell(F(u * 0.1, 0.47 - 0.01 * (1 - u * u), 0.026), [0.009, 0.02, 0.01], { k: 0.004 }); } }, 0.013, 0.8);
    // broad collar of the open cloak, falling to the waist where the hand gathers it
    const tie = add(g, [q * -0.05, 0.02, -0.02]);
    for (const e of SIDES) {
      const S = e > 0 ? j.shoulderL : j.shoulderR, m = e === q ? 0.5 : 1;
      const inner: V3[] = [add(j.neck, [e * 0.07, 0.03, -0.06]), add(j.neck, [e * 0.105, 0.0, 0.03]), F(e * 0.13, 0.4, 0.03), F(e * (0.13 - 0.03 * m), 0.26, 0.035), tie];
      const outer: V3[] = [add(S, [e * 0.02, 0.06, -0.08]), add(S, [e * 0.045, 0.05, 0.02]), add(S, [e * 0.03, -0.1, 0.1]), F(e * 0.175, 0.2, 0.04), add(tie, [e * 0.03, -0.05, 0.0])];
      cloth(s, cell, 1, [inner, inner.map((p, i) => add(lerp(p, outer[i], 0.5), [0, 0.01, 0.012])), outer], { folds: 3, amp: 0.006, thick: 0.04, seed: 3 + e, clear: 0.02 });
      strand(s, inner.slice(0, 4), [0.018, 0.021, 0.02, 0.016], { k: 0.008 }); strand(s, outer.slice(0, 4), [0.014, 0.017, 0.018, 0.013], { k: 0.01 });
      // wide half-sleeve of the cloak
      const [E] = e > 0 ? [j.elbowL] : [j.elbowR], n = norm(sub(E, S)); strand(s, [add(S, [0, 0.0, 0]), lerp(S, E, 0.45), lerp(S, E, 0.8)], [0.085, 0.1, 0.112], { k: 0.02, folds: { n: 7, amp: 0.012, twist: 0.4 } }); void n;
    }
    // folds radiating from the hand
    const t = add(g, [q * -0.02, -0.02, -0.01]);
    for (let i = 0; i < 10; i++) { const u = i / 9, x = -q * (0.24 - u * 0.36), y = 1.12 - Math.sin(u * 1.55) * 0.66; const len = 0.72 + 0.28 * Math.abs(Math.sin(i * 1.9)); const e: V3 = [x, y, 0.13 + 0.06 * Math.sin(u * 3)]; folds(s, [[t, add(lerp(t, e, 0.4 * len), [0, -0.035 * (1 - u), 0.03]), add(lerp(t, e, 0.72 * len), [0, -0.03 * (1 - u), 0.03]), lerp(t, e, len)]], i % 2 ? 0.014 : 0.021); }
  });
  // slung end below the hand, the back of the cloak
  cloth(s, cell, 1, [[add(g, [-0.05, -0.02, 0.03]), add(g, [0.05, -0.02, 0.02])], [add(g, [-0.07, -0.3, 0.03]), add(g, [q * 0.12, -0.28, 0.0])], [add(g, [-0.05, -0.62, 0.02]), add(g, [q * 0.12, -0.7, -0.02])]], { folds: 4, amp: 0.045, top: 0.6, seed: 5, hem: 0.05 });
  cloth(s, cell, 1, [[[-0.18, 1.46, -0.08], [0, 1.48, -0.12], [0.18, 1.46, -0.08]], [[-0.28, 0.9, -0.12], [0, 0.9, -0.21], [0.28, 0.9, -0.12]], [[-0.3, 0.2, -0.1], [0, 0.16, -0.22], [0.3, 0.2, -0.1]]], { folds: 9, amp: 0.045, top: 0.25, seed: 7 });
  boots(c, { h: 0.33, plain: true });
  if (!id) {
    s.detail(() => { s.ell(H(0, 0.09, -0.015), [0.105, 0.08, 0.112], { k: 0.006 }); strand(s, [H(-0.075, 0.06, 0.085), H(0, 0.066, 0.118), H(0.075, 0.06, 0.085), H(0.115, 0.065, 0.0), H(0.08, 0.055, -0.09), H(0, 0.05, -0.12), H(-0.08, 0.055, -0.09), H(-0.115, 0.065, 0.0), H(-0.075, 0.06, 0.085)], 0.022, { k: 0.006 }); for (const e of SIDES) strand(s, [H(e * 0.105, 0.06, 0.03), H(e * 0.14, 0.075, 0.02), H(e * 0.145, 0.105, 0.0)], [0.022, 0.026, 0.012], { k: 0.008 }); for (let i = 0; i < 6; i++) { const a = i * 1.05; s.tube([H(0, 0.172, -0.015), H(Math.sin(a) * 0.09, 0.115, Math.cos(a) * 0.095 - 0.01)], 0.006, { k: 0.006 }); } }, 0.014, 0.8);
    s.piece(() => { const p = add(j.handR, [-0.02, -0.21, 0.02]); s.ball(p, 0.145, { k: 0.004 }); s.ring(p, 0.16, 0.02, [0, 1, 0.1], { k: 0.003 }); s.ring(p, 0.152, 0.009, norm([1, 0.2, 0.5]), { k: 0.003 }); s.slab([p[0] + 0.03, 0.25, p[2] - 0.08], [0.24, 0.46, 0.24], 0.01, { k: 0.006 }); s.slab([p[0] + 0.03, 0.48, p[2] - 0.08], [0.29, 0.045, 0.29], 0.01, { k: 0.006 }); s.slab([p[0] + 0.03, 0.05, p[2] - 0.08], [0.29, 0.08, 0.29], 0.01, { k: 0.006 }); strand(s, [[0.24, 0.02, 0.1], [0.2, 0.05, 0.16], [0.28, 0.05, 0.2], [0.33, 0.05, 0.08]], 0.02, { k: 0.004, folds: { n: 3, amp: 0.004, twist: 16 } }); }, 0.02);
  } else {
    s.detail(() => { s.ell(H(0, 0.1, -0.01), [0.128, 0.05, 0.13], { k: 0.01 }); for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU, p = (t: number, r: number, y: number) => H(Math.sin(a + t) * r, y, Math.cos(a + t) * r - 0.01); s.tube([p(0, 0.108, 0.06), p(0.25, 0.136, 0.085), p(0.5, 0.12, 0.12)], [0.02, 0.026, 0.014], { k: 0.007 }); } s.ell(H(0, 0.14, -0.01), [0.085, 0.03, 0.09], { k: 0.012 }); scroll(s, add(j.gripL, [0, -0.11, -0.02]), add(j.gripL, [0.01, 0.1, 0.02]), 0.027); }, 0.014, 0.8);
    // anchor
    s.piece(() => { const x = 0.36, z = -0.02; s.tube([[x, 0.12, z], [x + 0.02, 0.72, z - 0.05]], [0.03, 0.022], { k: 0.006 }); s.ring([x + 0.02, 0.77, z - 0.05], 0.045, 0.013, [0, 0, 1], { k: 0.003 }); s.tube([[x - 0.02, 0.62, z - 0.18], [x + 0.03, 0.62, z + 0.1]], 0.024, { k: 0.006 }); for (const e of SIDES) { strand(s, [[x, 0.1, z], [x + e * 0.05, 0.12, z + e * 0.12], [x + e * 0.06, 0.24, z + e * 0.2]], [0.034, 0.03, 0.018], { k: 0.008 }); s.ell([x + e * 0.05, 0.22, z + e * 0.185], [0.05, 0.06, 0.02], { k: 0.008, ry: 20 }); } }, 0.018);
  }
}, { name: id ? 'VASCO DE GAMA' : 'COLUMBUS', tris: 27000 });

function alexander(s: Sculpt) {
  niche(s, { muscle: 1.3, hair: 'curly', headScale: 1.06, traits: { brow: 0.6, nose: 1.0, lips: 1.15, hollow: -0.2 }, head: { yaw: 6, pitch: -2 }, side: 5, footR: [-0.2, 0.07, 0.1], footL: [0.12, 0.07, 0.0], handR: [-0.42, 1.62, 0.12], elbowR: [-1, 0, 0], holdR: [0.06, 1, 0.0], gripRadius: 0.018, handL: [0.3, 1.14, 0.28], elbowL: [1, -0.6, -0.1], palmL: open([0, 1, 0.1], [0.1, 0, 1], 0.4) }, (c, cell) => {
    const { j } = c; chlamys(c, cell, 1, { hem: 0.08, seed: 6, wide: 0.27 }); lorica(c, cell, { sash: false, hem: 0.66 }); boots(c); crested(c, { crest: 1.25 });
    strand(s, [add(j.shoulderR, [0.03, 0.05, 0.05]), c.F(-0.04, 0.36, 0.03), c.F(0.08, 0.2, 0.03), c.T(0.15, 0.1, 0.05)], [0.022, 0.024, 0.024, 0.022], { k: 0.006, folds: { n: 4, amp: 0.004, twist: 5 } });
    crisp(s, 0.018, () => { const g = j.gripR; s.tube([[g[0] - 0.06, 0.02, g[2]], g, [g[0] + 0.025, 2.0, g[2]]], 0.0155, { k: 0.003 }); s.tube([[g[0] + 0.024, 1.98, g[2]], [g[0] + 0.03, 2.06, g[2]], [g[0] + 0.036, 2.2, g[2]]], [0.016, 0.034, 0.004], { k: 0.003, squash: [[0, 0, 1], 0.5] }); });
    // small Victory on the hand
    s.at({ pos: add(j.gripL, [0, 0.02, 0.01]), scale: 0.2, ry: -30 }, () => s.detail(() => figure(s, 0.013, { female: true, face: false, handR: [-0.25, 1.75, 0.2], handL: [0.3, 1.0, 0.2] }, (v) => { skirt(v, 0.013, { folds: 9, amp: 0.05, hem: 0.0, wide: 0.9 }); for (const e of SIDES) s.tube([add(v.j.chest, [e * 0.06, 0.08, -0.12]), add(v.j.chest, [e * 0.35, 0.45, -0.25]), add(v.j.chest, [e * 0.5, -0.1, -0.3])], [0.08, 0.14, 0.05], { k: 0.02, squash: [[0, 0, 1], 0.4] }); }), 0.013, 0.8));
    // captured arms: helmeted bust beside the left leg
    s.at({ pos: [0.32, -0.34, -0.02], scale: 0.62, ry: 34 }, () => figure(s, 0.02, { dress: 'nude', muscle: 1, hair: 'short', handL: [0.3, 0.8, 0.05], handR: [-0.28, 0.8, 0.05] }, (v) => { s.slab([0, 0.27, 0], [1, 0.58, 1], 0, { k: 0.01, cut: true }); crested(v, { crest: 0.6 }); lorica(v, 0.02, { hem: 0.7 }); }));
  }, { tris: 30000, scale: 1.34 });
}
function caesar(s: Sculpt) {
  niche(s, { muscle: 1.15, hair: 'short', age: 0.55, traits: { nose: 1.15, hook: 0.6, hollow: 0.6, brow: 0.9, frown: 0.3, lips: 0.85 }, head: { yaw: -16, pitch: -2 }, side: -4, footR: [-0.1, 0.07, 0.12], footL: [0.18, 0.07, 0.02], handL: [0.42, 1.6, 0.34], elbowL: [1, -0.1, 0], holdL: [0.14, 1, 0.28], fineHands: true, gripRadius: 0.021, handR: [-0.34, 0.94, 0.26], elbowR: [-1, 0, -0.2], holdR: [1, 0.24, 0.12] }, (c, cell) => {
    const { j } = c; chlamys(c, cell, 1, { hem: 0.06, seed: 9, wide: 0.3 }); lorica(c, cell, { hem: 0.6, medusa: true }); boots(c); laurel(c, undefined, 0.095);
    cloth(s, cell, 1, [[add(j.shoulderL, [-0.1, 0.07, 0.05]), add(j.shoulderL, [0.0, 0.08, 0.02])], [c.F(0.06, 0.4, 0.03), add(j.shoulderL, [0.04, -0.12, 0.09])], [c.F(0.12, 0.25, 0.03), add(j.shoulderL, [0.07, -0.3, 0.06])]], { folds: 4, amp: 0.03, top: 0.7, seed: 4 });
    crisp(s, 0.018, () => { const g = j.gripL; s.tube([[g[0] - 0.2, 0.02, g[2] - 0.2], g, add(g, [0.055, 0.42, 0.14])], 0.0155, { k: 0.003 }); s.ball(add(g, [0.058, 0.44, 0.147]), 0.028, { k: 0.004 }); s.tube([add(g, [0.058, 0.44, 0.147]), add(g, [0.068, 0.52, 0.174])], [0.018, 0.004], { k: 0.004 }); });
    // The commentaries unroll below the right hand. Both rolled edges are visible.
    const d = norm([1, 0.24, 0.12]), down = norm([0.24, -1, 0]);
    const paper = (u: number, v: number) => add(add(j.gripR, mul(d, u)), mul(down, v));
    s.detail(() => {
      const row = (v: number, z: number) => [-0.17, -0.09, 0, 0.08, 0.14].map(u => add(paper(u, v), [0, 0, z]));
      s.sheet([row(0, -0.01), row(0.046, -0.022), row(0.088, -0.018)], 0.009, { k: 0.001 });
      for (const v of [0, 0.088]) scroll(s, paper(-0.174, v), paper(0.144, v), 0.021);
    }, 0.005, 0.8);
    // eagle on a shield, short sword behind
    raptor(s, [-0.31, 0.03, 0.05], 0.5, 0.017, { look: -30, turn: -12 }); s.piece(() => s.tube([[-0.27, 0.05, -0.14], [-0.25, 0.85, -0.14]], [0.04, 0.05], { k: 0.01, squash: [[0, 0, 1], 0.4] }), 0.02);
  }, { tris: 30000, scale: 1.34 });
}
function jason(s: Sculpt) {
  niche(s, { muscle: 1.15, hair: 'curly', traits: { brow: 0.4, lips: 1.15, nose: 0.95, hollow: -0.3 }, head: { yaw: 28, pitch: 2 }, side: -7, footL: [0.17, 0.07, 0.14], footR: [-0.09, 0.07, 0], handR: [-0.32, 0.84, 0.08], elbowR: [-1, 0, -0.4], handL: [0.3, 1.1, 0.3], elbowL: [1, -0.2, -0.3], holdL: [0.7, 0.7, 0.1], gripRadius: 0.016 }, (c, cell) => {
    const { j } = c; nude(c); crested(c, { crest: 1.2 }); chlamys(c, cell, 1, { hem: 0.25, seed: 5, arm: true, wide: 0.24 }); sandals(c);
    // the golden fleece over the stump
    s.piece(() => { trunk(s, 0.26, -0.1, 0.72, 0.09, 2); }, 0.024);
    pelt(s, [add(j.elbowL, [0.03, -0.02, 0.06]), [0.33, 0.8, 0.08], [0.3, 0.5, 0.06], [0.34, 0.2, 0.05]], 0.05, [0, -1, 0.1], 3); pelt(s, [[0.24, 0.85, 0.02], [0.24, 0.6, 0.04], [0.25, 0.32, 0.08]], 0.045, [0, -1, 0.1], 6);
    s.detail(() => { const g = j.gripL, d = norm([0.7, 0.7, 0.1] as V3); s.tube([add(g, mul(d, -0.1)), add(g, mul(d, 0.08))], 0.016, { k: 0.003 }); s.slab(add(g, mul(d, -0.1)), [0.03, 0.09, 0.03], 0.004, { k: 0.003, rz: 45 }); s.ball(add(g, mul(d, 0.1)), 0.025, { k: 0.004 }); }, 0.014, 0.8);
  });
}
function kolaios(s: Sculpt) {
  niche(s, { muscle: 1, hair: 'curly', beard: 'curly', age: 0.3, head: { yaw: -26, pitch: -4 }, side: 6, footR: [-0.16, 0.07, 0.12], footL: [0.12, 0.07, 0], handL: [0.09, 1.72, 0.24], elbowL: [1, 0.3, 0], palmL: open([0, -1, -0.1], [-1, 0, 0.1], 0.2, 0.12), handR: [-0.34, 1.0, 0.12], elbowR: [-1, 0, -0.3], holdR: [0, 1, 0] , gripRadius: 0.022 }, (c, cell) => {
    const { j, F, T } = c; bare(c, [1], () => { gown(c, cell, { hem: 0.62, wide: 0.95, folds: 17, amp: 0.034, seed: 6, belt: 1, top: 0.2 }); });
    // garment pinned on the left shoulder, the right breast free
    folds(s, [0, 1, 2].map((i): V3[] => [add(j.shoulderL, [-0.05 - i * 0.008, 0.055 - i * 0.025, 0.05]), F(0.05 - i * 0.012, 0.36 - i * 0.045, 0.02), F(-0.05 - i * 0.012, 0.27 - i * 0.06, 0.02)]), 0.017); void T;
    boots(c); cloth(s, cell, 1, [[[-0.15, 1.42, -0.1], [0.16, 1.44, -0.1]], [[-0.2, 0.9, -0.16], [0.22, 0.9, -0.16]], [[-0.18, 0.42, -0.14], [0.24, 0.45, -0.14]]], { folds: 7, amp: 0.045, top: 0.3, seed: 6 });
    // steering oar
    s.piece(() => { const x = j.gripR[0], z = j.gripR[2]; s.tube([[x - 0.02, 0.55, z], [x, 1.0, z], [x + 0.01, 1.62, z]], 0.021, { k: 0.004 }); s.ball([x + 0.01, 1.64, z], 0.03, { k: 0.004 }); s.slab([x - 0.03, 0.32, z], [0.17, 0.56, 0.04], 0.018, { k: 0.01 }); s.tube([[x - 0.03, 0.05, z + 0.022], [x - 0.02, 0.6, z + 0.022]], 0.012, { k: 0.006 }); strand(s, [[0.22, 0.03, 0.05], [0.28, 0.06, 0.1], [0.24, 0.09, 0.15], [0.18, 0.06, 0.1], [0.25, 0.1, 0.06]], 0.018, { k: 0.004, folds: { n: 3, amp: 0.004, twist: 14 } }); }, 0.018);
  });
}
function noah(s: Sculpt) {
  niche(s, { muscle: 0.6, girth: 1.05, hair: 'long', beard: 'long', age: 0.95, headScale: 1.08, traits: { brow: 1.1, nose: 1.08 }, head: { yaw: -16, pitch: -4 }, side: 4, footL: [0.12, 0.07, 0.1], footR: [-0.13, 0.07, 0.02], handR: [-0.3, 1.36, 0.22], elbowR: [-0.7, -1, -0.1], palmR: open([0, 1, 0.1], [-0.2, 0.2, 1], 0.4), handL: [0.12, 1.02, 0.24], elbowL: [1, 0, 0] }, (c, cell) => {
    const { j } = c; gown(c, cell, { hem: 0.03, folds: 15, amp: 0.036, seed: 7, belt: 0 }); bare(c, [1, -1], () => { hipCloth(c, cell, 1, { y: 1.06, hem: 0.22, low: 0.45, seed: 8, tail: 0.5, slim: true, amp: 0.02 }); sweep(c, 1, 1.04, 0.35, 7, 0.02); }); veil(c, cell, { low: 0.17, seed: 5 });
    for (const [a, b, h] of [[j.shoulderL, j.elbowL, j.handL], [j.shoulderR, j.elbowR, j.handR]] as V3[][]) strand(s, [a, lerp(a, b, 0.5), b, lerp(b, h, 0.7)], [0.08, 0.085, 0.08, 0.06], { k: 0.02, folds: { n: 7, amp: 0.013, twist: 1.3 } });
    cloth(s, cell, 1, [[[-0.19, 1.47, -0.03], [0, 1.52, -0.1], [0.19, 1.47, -0.03]], [[-0.3, 1.1, -0.08], [0, 1.0, -0.2], [0.32, 1.05, 0.0]], [[-0.28, 0.5, -0.1], [0, 0.4, -0.22], [0.3, 0.45, -0.02]]], { folds: 8, amp: 0.045, top: 0.3, seed: 8 });
    folds(s, [0, 1, 2, 3, 4].map((i): V3[] => { const F = c.F, w = 0.01 * Math.sin(i * 2.7); return [add(j.shoulderL, [-0.03 - i * 0.012, 0.05 - i * 0.012, 0.06]), F(0.06 - i * 0.008, 0.33 - i * 0.045 + w, 0.03), F(-0.05 - i * 0.006, 0.22 - i * 0.045 - w, 0.03), F(-0.15, 0.17 - i * 0.03, 0.02)].slice(0, i % 2 ? 3 : 4); }), 0.0165);
    s.detail(() => { const p = add(j.gripR, [0, 0.07, 0.01]); s.ell(p, [0.036, 0.04, 0.075], { k: 0.01, rx: -18 }); s.ball(add(p, [0, 0.045, 0.065]), 0.026, { k: 0.014 }); s.tube([add(p, [0, 0.045, 0.085]), add(p, [0, 0.038, 0.108])], [0.008, 0.003], { k: 0.004 }); s.sheet([[add(p, [-0.012, 0.0, -0.06]), add(p, [0.012, 0.0, -0.06])], [add(p, [-0.03, -0.02, -0.15]), add(p, [0.03, -0.02, -0.15])]], 0.012, { k: 0.006 }); for (const e of SIDES) pinions(s, [add(p, [e * 0.03, 0.03, 0.03]), add(p, [e * 0.075, 0.09, 0.0]), add(p, [e * 0.085, 0.13, -0.06])], [add(p, [e * 0.035, 0.0, -0.07]), add(p, [e * 0.07, 0.04, -0.12]), add(p, [e * 0.08, 0.13, -0.15])], 0.012, { n: 5, w: 0.014 }); }, 0.012, 0.8);
  }, { scale: 1.46 });
}
function moses(s: Sculpt) {
  niche(s, { muscle: 1, girth: 1.08, hair: 'wavy', beard: 'long', age: 0.9, headScale: 1.1, traits: { brow: 1.4, frown: 0.7, nose: 1.15 }, head: { yaw: 22, pitch: 4 }, side: 4, footR: [-0.16, 0.07, 0.14], footL: [0.1, 0.07, 0], handL: [-0.02, 1.2, 0.26], elbowL: [1, -0.3, 0], palmL: open([-0.2, 0, -1], [-1, 0.1, 0], 0.5), handR: [-0.36, 0.86, 0.18], elbowR: [-1, 0, -0.3], palmR: open([0.5, 0.7, 0.2], [0.3, 0, 1], 0.5) }, (c, cell) => {
    const H = headOf(c); bare(c, [1], () => { toga(c, cell, 1, { hem: 0.12, seed: 6, sinus: 0.2, tail: 0.85 }); }); sandals(c);
    s.detail(() => { for (const e of SIDES) strand(s, [H(e * 0.035, 0.1, 0.07), H(e * 0.05, 0.17, 0.09), H(e * 0.045, 0.23, 0.12)], [0.024, 0.017, 0.004], { k: 0.006 }); for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; curlLock(s, [H(u * 0.05, -0.09, 0.08), H(u * 0.075, -0.17, 0.09), H(u * 0.07 + 0.01, -0.26, 0.085), H(u * 0.035 + 0.02, -0.35 + 0.04 * Math.abs(u), 0.08)], 0.021); } }, 0.014, 0.8);
    s.piece(() => { for (const [q, z] of [[0, 0], [1, -0.05]]) { const p: V3 = [-0.36 - q * 0.02, 1.08 + q * 0.03, 0.17 + z]; s.slab(p, [0.24, 0.5, 0.035], 0.006, { k: 0.003, ry: 14, rz: -3 }); s.drum(add(p, [0.01, 0.24, -0.018]), add(p, [0.01, 0.24, 0.018]), 0.118, { k: 0.004 }); } }, 0.018);
    s.detail(() => { const p: V3 = [-0.36, 1.08, 0.17], a = (14 * Math.PI) / 180, on = (x: number, y: number): V3 => [p[0] + x * Math.cos(a) + 0.02 * Math.sin(a), p[1] + y, p[2] - x * Math.sin(a) + 0.02 * Math.cos(a)]; for (let r = 0; r < 6; r++) for (let i = 0; i < 6; i++) { const x = -0.08 + i * 0.032, y = 0.2 - r * 0.075; s.tube([on(x, y), on(x + 0.018 * ((i * 7 + r) % 2), y - 0.03)], 0.0055, { k: 0.002 }); if ((i + r) % 2) s.tube([on(x - 0.008, y), on(x + 0.016, y)], 0.005, { k: 0.002 }); } }, 0.012, 0.8);
  }, { scale: 1.46 });
}
function magellan(s: Sculpt) {
  niche(s, { hair: 'short', beard: 'full', age: 0.5, girth: 1.04, traits: { nose: 1.1, brow: 1, frown: 0.4 }, head: { yaw: 24, pitch: 2 }, side: 5, footR: [-0.18, 0.07, 0.12], footL: [0.12, 0.07, 0.0], handL: [0.26, 1.1, 0.26], elbowL: [1, 0, -0.1], palmL: open([0, 1, 0], [-0.2, 0, 1], 0.4), handR: [-0.14, 1.2, 0.3], elbowR: [-1, 0, 0], holdR: [0.5, -0.8, 0.2], gripRadius: 0.01 }, (c, cell) => {
    const { j, F } = c; kilt(c, cell, 1.0, 0.6, 0.23, { folds: 17 }); s.limb(c.T(0, 0.33, 0), c.T(0, 0.02, 0), 0.155, 0.15, { k: 0.03, squash: [[0, 0, 1], 0.86] });
    s.detail(() => { for (let i = 0; i < 11; i++) { const u = (i - 5) / 5; strand(s, [F(u * 0.09, 0.46, 0.012), F(u * 0.11, 0.3, 0.014), F(u * 0.07, 0.08, 0.02)], 0.009, { k: 0.006 }); } s.ring(c.T(0, 0.04, 0.01), 0.152, 0.018, [0, 1, 0.05], { k: 0.004 }); }, 0.015, 0.8);
    for (const [a, b, h] of [[j.shoulderL, j.elbowL, j.handL], [j.shoulderR, j.elbowR, j.handR]] as V3[][]) { strand(s, [a, lerp(a, b, 0.4), lerp(a, b, 0.95)], [0.09, 0.105, 0.07], { k: 0.02, folds: { n: 9, amp: 0.014 } }); strand(s, [b, lerp(b, h, 0.9)], [0.058, 0.045], { k: 0.015, folds: { n: 5, amp: 0.006, twist: 2 } }); }
    cloth(s, cell, 1, [[[-0.2, 1.46, 0.02], [0, 1.5, -0.12], [0.2, 1.46, 0.02]], [[-0.32, 1.1, -0.06], [0, 1.0, -0.22], [0.32, 1.1, -0.06]], [[-0.34, 0.22, -0.06], [0, 0.18, -0.24], [0.34, 0.22, -0.06]]], { folds: 10, amp: 0.05, top: 0.25, seed: 5 });
    pelt(s, [F(-0.1, 0.2, 0.03), F(-0.12, 0.4, 0.03), add(j.neck, [-0.09, 0.0, -0.02]), add(j.neck, [0, 0.01, -0.09]), add(j.neck, [0.09, 0.0, -0.02]), F(0.12, 0.4, 0.03), F(0.1, 0.2, 0.03)], 0.03, [0, -1, 0], 4);
    beret(c, { tilt: -0.3 }); boots(c, { h: 0.36, plain: true });
    s.detail(() => { const p = add(j.gripL, [0.0, 0.13, 0.03]); globe(s, p, 0.115); const g = j.gripR; for (const e of SIDES) s.tube([add(g, [-0.05, 0.09, 0]), add(g, [0.02 + e * 0.035, -0.04, 0.02]), add(g, [0.1 + e * 0.05, -0.16, 0.04])], [0.011, 0.01, 0.003], { k: 0.003 }); }, 0.014, 0.8);
    s.piece(() => { s.slab([0.3, 0.3, -0.06], [0.24, 0.56, 0.26], 0.01, { k: 0.006 }); s.slab([0.3, 0.59, -0.05], [0.3, 0.05, 0.32], 0.01, { k: 0.006 }); s.drum([0.2, 0.64, 0.04], [0.42, 0.65, -0.02], 0.032, { k: 0.004 }); }, 0.024);
  });
}
// ---- Kunsthistorisches Museum, niches
function erosPsyche(s: Sculpt) {
  pairOn(s, 66000);
  s.at({ pos: [0.2, 0.13, -0.12], scale: 1.42 }, () => figure(s, C, { ...youth, side: -7, twist: -18, head: { yaw: -34, pitch: 20, tilt: 6 }, footL: [0.14, 0.07, 0], footR: [-0.08, 0.07, 0.12], handR: [-0.36, 1.32, 0.24], elbowR: [-1, 0, 0], palmR: open([0.5, 0, -0.8], [-0.6, -0.2, 0.4], 0.5), handL: [-0.06, 1.3, 0.34], elbowL: [1, -0.2, 0.2], palmL: open([-0.6, 0, -0.6], [-0.6, 0.6, 0], 0.5) }, (c) => {
    nude(c, 0.7); for (const e of SIDES) { const p = (x: number, y: number, z: number): V3 => add(c.j.chest, [e * (0.07 + x), 0.05 + y, -0.12 + z]); pinions(s, [p(0, 0, 0), p(0.12, 0.22, -0.08), p(0.2, 0.42, -0.1), p(0.27, 0.36, -0.08), p(0.3, 0.2, -0.06)], [p(0.03, -0.42, -0.06), p(0.1, -0.5, -0.08), p(0.2, -0.62, -0.08), p(0.28, -0.72, -0.06), p(0.32, -0.62, -0.02)], C, { n: 9, w: 0.04 }); }
    cloth(s, C, 1, [[[-0.16, 0.98, 0.1], [0, 0.94, 0.16], [0.17, 1.02, 0.06]], [[-0.18, 0.76, 0.12], [0, 0.72, 0.2], [0.2, 0.86, 0.06]], [[-0.14, 0.6, 0.12], [0.06, 0.52, 0.19], [0.22, 0.5, 0.05]]], { folds: 6, amp: 0.025, top: 0.7, seed: 5, hem: 0.04 }); trunk(s, 0.16, -0.12, 0.6, 0.1, 3);
  }));
  s.at({ pos: [-0.24, 0.13, 0.1], scale: 1.34, ry: 40 }, () => figure(s, C, { ...lady, dress: 'nude', hair: 'bun', side: 9, head: { yaw: 22, pitch: -22 }, footL: [0.1, 0.07, 0.0], footR: [-0.08, 0.09, -0.1], handL: [0.26, 1.54, 0.2], elbowL: [1, 0, 0], palmL: open([0, 0, -1], [0.3, 0.9, 0], 0.4), handR: [-0.1, 1.24, 0.22], elbowR: [-1, 0, 0], palmR: open([0.2, 0, -1], [0.8, 0.4, 0], 0.5) }, (c) => {
    hipCloth(c, C, -1, { y: 1.0, hem: 0.05, low: 0.3, seed: 7, tail: 0.6, slim: true, amp: 0.02 }); sweep(c, -1, 0.98, 0.16, 8, 0.019);
    // butterfly wings of Psyche
    for (const e of SIDES) {
      const B = add(c.j.chest, [e * 0.035, 0.02, -0.12]), out = Array.from({ length: 15 }, (_, i) => { const u = i / 14, a = -0.05 + u * 2.55, r = u < 0.62 ? 0.17 + 0.25 * Math.sin((u / 0.62) * 2.5 + 0.35) ** 0.8 : 0.17 + 0.13 * Math.sin(((u - 0.62) / 0.38) * 2.9 + 0.12); return [a, r]; });
      const pt = (i: number, q: number): V3 => { const [a, r] = out[i]; return add(B, [e * Math.sin(a) * r * q, Math.cos(a) * r * q, -0.02 - 0.1 * q]); };
      s.sheet([0.08, 0.4, 0.72, 1].map((q) => out.map((_, i) => pt(i, q))), 0.02, { k: 0.01 }); for (let i = 1; i < 14; i += 2) s.tube([pt(i, 0.1), pt(i, 0.55), pt(i, 0.97)], [0.015, 0.012, 0.008], { k: 0.008 });
    }
  }));
  s.piece(() => { strand(s, [[-0.45, 0.17, 0.45], [-0.2, 0.2, 0.55], [0.1, 0.18, 0.52]], [0.05, 0.07, 0.04], { k: 0.02, bump: { size: 0.07, amp: 0.012 } }); }, 0.022);
}
function geniusPair(s: Sculpt) {
  pairOn(s, 66000);
  s.at({ pos: [-0.22, 0.13, -0.1], scale: 1.42 }, () => figure(s, C, { ...lady, hair: 'wavy', side: 5, head: { yaw: 26, pitch: 14 }, footR: [-0.14, 0.07, 0.08], footL: [0.1, 0.07, 0], handL: [0.27, 1.6, 0.24], elbowL: [1, -0.4, 0], holdL: [0.2, 0.5, 1], gripRadius: 0.03, handR: [-0.24, 0.98, 0.24], elbowR: [-1, 0, -0.2], holdR: [0.5, 0.6, 0.5] }, (c) => { skirt(c, C, { folds: 19, amp: 0.045, seed: 9, hem: 0.01, wide: 0.88 }); bodice(c, C, { waist: 0.2, seed: 12 }); hipCloth(c, C, -1, { y: 1.04, hem: 0.28, low: 0.5, seed: 9, tail: 0.6, slim: true, amp: 0.016 }); sweep(c, -1, 1.02, 0.36, 6, 0.019); laurel(c, undefined, 0.1); wreath(s, add(c.j.gripL, [0.12, 0.03, -0.02]), 0.115, [1, 0, 0], [0, 0.45, -0.9], { n: 15, t: 0.3 }); s.detail(() => palm(s, [add(c.j.gripR, [0.05, -0.12, -0.06]), c.j.gripR, add(c.j.gripR, [-0.12, 0.25, 0.06]), add(c.j.gripR, [-0.18, 0.5, 0.02])], 0.07, [0.8, 0.4, 0.2]), 0.016, 0.8); }));
  s.at({ pos: [0.3, 0.13, 0.12], scale: 1.24, ry: -26 }, () => figure(s, C, { ...youth, side: -6, head: { yaw: -30, pitch: -18 }, footL: [0.14, 0.07, 0.04], footR: [-0.08, 0.07, 0], handR: [-0.22, 1.1, 0.28], elbowR: [-1, 0, 0], palmR: open([0, 1, 0], [0.3, 0, 1], 0.4), handL: [0.34, 0.92, 0.12], elbowL: [1, 0, -0.4], holdL: [0, 0.3, 1] }, (c) => { cloth(s, C, 1, [[[-0.18, 0.98, 0.04], [0, 0.92, 0.17], [0.19, 1.02, 0.04]], [[-0.2, 0.72, 0.06], [0, 0.62, 0.21], [0.21, 0.76, 0.05]], [[-0.18, 0.5, 0.08], [0.04, 0.42, 0.2], [0.22, 0.4, 0.05]]], { folds: 6, amp: 0.03, top: 0.7, seed: 6, hem: 0.05 }); trunk(s, 0.14, -0.14, 0.62, 0.1, 5); s.detail(() => statuette(s, add(c.j.gripR, [0.0, 0.02, 0.01]), 0.42, 0.013, 'athena'), 0.013, 0.8); s.detail(() => { const g = c.j.gripL; s.tube([add(g, [0, -0.03, -0.1]), add(g, [0, 0.03, 0.12])], 0.015, { k: 0.003 }); s.drum(add(g, [0, 0.02, 0.1]), add(g, [0, 0.06, 0.22]), 0.045, { k: 0.004 }); }, 0.014, 0.8); }));
}
const backLady = (k: 0 | 1) => (s: Sculpt) => {
  s.tone = NICHE; s.nearTris = 34000; s.farTris = 1200; s.stack([{ w: 1.0, d: 0.64, h: 0.16 }], 0);
  s.at({ pos: [0, 0.15, 0], scale: 1.46 }, () => figure(s, 0.024, { ...lady, hair: k ? 'wavy' : 'bun', side: k ? 5 : -5, head: { yaw: k ? -20 : 18, pitch: 8 }, footL: [k ? 0.1 : 0.16, 0.07, k ? 0 : 0.12], footR: [k ? -0.16 : -0.1, 0.07, k ? 0.12 : 0], handL: [0.26, 1.06, 0.26], elbowL: [1, 0, -0.1], palmL: open([0, 1, 0], [0, 0, 1], 0.4), handR: k ? [-0.36, 0.9, 0.16] : [-0.06, 1.12, 0.32], elbowR: [-1, 0, -0.1], holdR: k ? [0, 0.2, 1] : [0.2, 0.9, 0.3], gripRadius: k ? 0.03 : 0.008 }, (c) => {
    skirt(c, 0.024, { folds: 19, amp: 0.045, seed: 14 + k, hem: 0.01, wide: 0.88 }); bodice(c, 0.024, { waist: 0.2, seed: 15 + k }); hipCloth(c, 0.024, k ? -1 : 1, { y: 1.05, hem: 0.24, low: 0.45, seed: 10 + k, tail: 0.55, slim: true, amp: 0.016 }); sweep(c, k ? -1 : 1, 1.03, 0.32, 7, 0.02); swag(c, 0.024, 1, 0.5, 5, 0.2); sandals(c, 1);
    s.detail(() => { if (k) { statuette(s, add(c.j.gripL, [0.01, 0.0, 0.02]), 0.5, 0.013, 'athena'); wreath(s, add(c.j.gripR, [0, -0.1, 0.05]), 0.12, [0.3, 0, 1], [0, 1, 0], { n: 13, t: 0.3 }); } else { openBook(s, add(c.j.gripL, [-0.05, 0.02, 0.06]), 0.36, 0.24, turnTo([0, 1, 0.5], [0, 0, -1])); s.tube([add(c.j.gripR, [-0.02, -0.08, -0.03]), add(c.j.gripR, [0.04, 0.18, 0.06])], [0.004, 0.012], { k: 0.003 }); } }, 0.013, 0.8);
    if (k) laurel(c, undefined, 0.1); else veil(c, 0.024, { low: 0.16, back: 0.02, seed: 4 });
    s.piece(() => { const x = k ? -0.3 : 0.32; if (k) { s.drum([x, 0.0, -0.05], [x, 0.4, -0.05], 0.1, { k: 0.005 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; s.tube([[x + Math.cos(a) * 0.103, 0.02, -0.05 + Math.sin(a) * 0.103], [x + Math.cos(a) * 0.103, 0.38, -0.05 + Math.sin(a) * 0.103]], 0.014, { k: 0.004, cut: true }); } } else for (let i = 0; i < 4; i++) s.slab([x - 0.02 * (i % 2), 0.05 + i * 0.075, -0.02], [0.24 - i * 0.02, 0.066, 0.28 - i * 0.02], 0.008, { k: 0.004, ry: i * 9 }); }, 0.02);
  }));
};
const patrons: Array<(s: Sculpt) => void> = [
  // helmeted statesman in the mantle
  (s) => niche(s, { muscle: 0.8, hair: 'short', beard: 'full', age: 0.5, head: { yaw: 20, pitch: 2 }, side: -5, handR: [-0.38, 1.44, 0.14], elbowR: [-1, 0, 0], holdR: [0.05, 1, 0], gripRadius: 0.016, handL: [0.24, 1.08, 0.26], elbowL: [1, 0, -0.2] }, (c, cell) => { toga(c, cell, 1, { hem: 0.12, seed: 9, sinus: 0.22, tail: 0.8, arm: lerp(c.j.elbowL, c.j.handL, 0.3) }); crested(c, { crest: 0.7, visor: true }); sandals(c); const g = c.j.gripR; crisp(s, 0.018, () => { s.tube([[g[0] - 0.05, 0.02, g[2]], g, [g[0] + 0.02, 1.92, g[2]]], 0.0155, { k: 0.003 }); s.ball([g[0] + 0.02, 1.94, g[2]], 0.026, { k: 0.004 }); }); s.detail(() => scroll(s, add(c.j.gripL, [-0.06, -0.03, -0.06]), add(c.j.gripL, [0.06, 0.03, 0.08]), 0.026), 0.014, 0.8); }),
  // woman with palm and wreath
  (s) => niche(s, { ...lady, side: 5, head: { yaw: -22, pitch: 4 }, hair: 'bun', footR: [-0.16, 0.07, 0.12], footL: [0.1, 0.07, 0], handR: [-0.36, 1.3, 0.24], elbowR: [-1, -0.6, 0], holdR: [0, 0.2, 1], gripRadius: 0.028, handL: [0.2, 1.0, 0.24], elbowL: [1, 0, -0.2], holdL: [0.35, 0.9, 0.1] }, (c, cell) => { skirt(c, cell, { folds: 21, amp: 0.045, seed: 20, hem: 0.01, wide: 0.9 }); bodice(c, cell, { waist: 0.2, seed: 21 }); hipCloth(c, cell, 1, { y: 1.05, hem: 0.3, low: 0.5, seed: 20, tail: 0.5, slim: true, amp: 0.016 }); sweep(c, 1, 1.03, 0.38, 6, 0.018); wreath(s, add(c.j.gripR, [-0.02, 0.08, 0.05]), 0.125, [1, 0, 0.2], [0, 1, 0], { n: 15, t: 0.3 }); s.detail(() => palm(s, [add(c.j.gripL, [-0.05, -0.14, 0]), c.j.gripL, add(c.j.gripL, [0.1, 0.28, 0]), add(c.j.gripL, [0.12, 0.58, -0.02])], 0.075, [0.9, -0.3, 0.3]), 0.016, 0.8); laurel(c, undefined, 0.098); }),
  // patron of the Renaissance in his long gown with a statuette
  (s) => niche(s, { hair: 'bob', age: 0.5, girth: 1.05, traits: { nose: 1.15, hook: 0.3, jaw: 1.1 }, head: { yaw: 14, pitch: 10 }, side: 4, footR: [-0.15, 0.07, 0.11], footL: [0.1, 0.07, 0], handR: [-0.2, 1.12, 0.3], elbowR: [-1, 0, -0.1], palmR: open([0, 1, 0], [0.2, 0, 1], 0.4), handL: [0.16, 0.98, 0.24], elbowL: [1, 0, 0], fistL: true }, (c, cell) => { bare(c, SIDES, () => gown(c, cell, { hem: 0.03, folds: 17, amp: 0.036, seed: 11, belt: 1, wide: 0.86 })); schaube(c, cell, { hem: 0.1, seed: 11, fur: true }); beret(c, { ears: true }); s.detail(() => statuette(s, add(c.j.gripR, [0, 0.01, 0.02]), 0.44, 0.013, 'victor'), 0.013, 0.8); }),
  // veiled woman writing on a tablet
  (s) => niche(s, { ...lady, hair: 'wavy', side: -5, head: { yaw: 16, pitch: 16 }, footL: [0.16, 0.07, 0.12], footR: [-0.1, 0.07, 0], handL: [0.22, 1.06, 0.28], elbowL: [1, 0, -0.1], palmL: open([-0.3, 0.6, -0.5], [0, 0.5, 1], 0.4), handR: [-0.02, 1.16, 0.34], elbowR: [-1, 0, 0], holdR: [0.1, 0.8, -0.5], gripRadius: 0.008 }, (c, cell) => { skirt(c, cell, { folds: 19, amp: 0.045, seed: 25, hem: 0.01, wide: 0.9 }); bodice(c, cell, { waist: 0.2, seed: 26 }); toga(c, cell, 1, { hem: 0.24, seed: 22, sinus: 0.16, tail: 0.7 }); veil(c, cell, { low: 0.17, seed: 7 }); s.detail(() => { const b = turnTo([-0.15, 0.7, -0.6], [0, 0.7, 0.7]); s.slab(add(c.j.gripL, [-0.04, 0.12, 0.05]), [0.26, 0.36, 0.03], 0.005, { k: 0.003, basis: b }); s.tube([add(c.j.gripR, [-0.01, 0.1, -0.06]), add(c.j.gripR, [0.02, -0.06, 0.05])], [0.009, 0.004], { k: 0.003 }); }, 0.013, 0.8); }),
];
// ---- small domes: seated figures, 3 m
const dome = (s: Sculpt, o: HumanOpt, dress: (c: Fig, cell: number) => void, q: { scale?: number; tris?: number; seat?: number } = {}) => {
  s.tone = STONE; s.nearTris = q.tris ?? 34000; s.farTris = 1500; s.stack([{ w: 1.66, d: 1.24, h: 0.2 }, { w: 1.52, d: 1.12, h: 0.14 }], 0);
  s.at({ pos: [0, 0.32, 0], scale: q.scale ?? 1.62 }, () => { if (q.seat !== 0) s.piece(() => { rock(s, [0, 0.28, -0.1], [0.34, 0.3, 0.26], 4); rock(s, [-0.08, 0.12, 0.05], [0.3, 0.14, 0.2], 6); }, 0.034); figure(s, 0.026, { dress: 'nude', muscle: 1.1, headScale: 1.08, toes: 14, pelvis: [0, 0.6, -0.06], ...o }, (c) => dress(c, 0.026)); });
};
function poseidon(s: Sculpt) {
  dome(s, { hair: 'wavy', beard: 'curly', muscle: 1.5, girth: 1.1, age: 0.6, locks: { vol: 1.4 }, traits: { brow: 1.2, nose: 1.1 }, head: { yaw: 22, pitch: 4 }, side: 3, handR: [-0.42, 1.5, 0.14], elbowR: [-1, 0, 0], holdR: [0.02, 1, 0.02], gripRadius: 0.018, handL: [0.42, 1.0, 0.06], elbowL: [1, 0, -0.3], palmL: open([0, -1, 0], [0.5, -0.2, 0.8], 0.5), footR: [-0.3, 0.14, 0.16], kneeR: [-0.6, 0.5, 1], footL: [0.12, 0.06, 0.4], kneeL: [0.3, 0.6, 1] }, (c, cell) => {
    const { j } = c;
    crisp(s, 0.018, () => { const g = j.gripR, at = (y: number, x = 0): V3 => [g[0] + x + (y - g[1]) * 0.02, y, g[2]]; s.tube([at(0.04), at(1.74)], 0.0165, { k: 0.003 }); s.tube([at(1.74, -0.08), at(1.72), at(1.74, 0.08)], 0.015, { k: 0.004 }); for (const x of [-0.08, 0, 0.08]) { s.tube([at(1.73, x), at(1.92, x * 1.1)], [0.013, 0.011], { k: 0.003 }); s.tube([at(1.9, x * 1.1 - 0.024), at(1.98, x * 1.1), at(1.9, x * 1.1 + 0.024)], [0.006, 0.013, 0.006], { k: 0.003 }); } });
    // cloak blown to an arch behind the left shoulder
    cloth(s, cell, 1, [[add(j.shoulderR, [0.02, 0.05, -0.08]), add(j.neck, [0, 0.0, -0.12]), add(j.shoulderL, [0, 0.05, -0.08])], [[-0.1, 1.42, -0.2], [0.14, 1.62, -0.22], [0.3, 1.5, -0.14]], [[0.02, 1.3, -0.26], [0.3, 1.62, -0.24], [0.42, 1.36, -0.14]], [[0.04, 0.9, -0.24], [0.36, 1.1, -0.24], [0.46, 1.05, -0.1]], [[0.0, 0.5, -0.22], [0.3, 0.55, -0.24], [0.4, 0.6, -0.1]]], { folds: 6, amp: 0.05, top: 0.5, seed: 6, hem: 0.03, clear: 0.01 });
    cloth(s, cell, 1, [[add(j.pelvis, [-0.18, 0.05, 0.02]), add(j.pelvis, [0, 0.04, 0.16]), add(j.pelvis, [0.18, 0.06, 0.02])], [add(lerp(j.pelvis, j.kneeR, 0.6), [-0.07, 0.08, 0]), add(lerp(j.kneeR, j.kneeL, 0.5), [0, 0.0, -0.14]), add(lerp(j.pelvis, j.kneeL, 0.5), [0.07, 0.09, 0])], [[-0.24, 0.38, 0.2], [-0.05, 0.3, 0.24], [0.2, 0.48, 0.16]]], { folds: 8, amp: 0.03, top: 0.6, seed: 5, hem: 0.05 });
    folds(s, [0, 1, 2, 3].map((i): V3[] => [add(lerp(j.pelvis, j.kneeR, 0.3 + i * 0.1), [-0.08, 0.08, 0]), add(lerp(j.pelvis, lerp(j.kneeL, j.kneeR, 0.5), 0.55), [0, 0.06 - i * 0.06, 0.08]), add(lerp(j.pelvis, j.kneeL, 0.3 + i * 0.08), [0.07, 0.08, 0])]), 0.018);
    // sea horse rising at his left: arched neck, jaw, nostrils, a mane of fins, forelegs with webbed hooves
    s.piece(() => {
      strand(s, [[0.3, 0.12, -0.12], [0.44, 0.3, -0.14], [0.46, 0.58, -0.12], [0.45, 0.8, -0.05], [0.47, 0.93, 0.05]], [0.17, 0.155, 0.125, 0.1, 0.082], { k: 0.03 });
      strand(s, [[0.47, 0.92, 0.04], [0.49, 0.89, 0.15], [0.515, 0.8, 0.26], [0.53, 0.73, 0.33]], [0.085, 0.082, 0.055, 0.05], { k: 0.025 }); s.ell([0.5, 0.82, 0.14], [0.055, 0.07, 0.075], { k: 0.03 });
      for (const e of SIDES) { s.tube([[0.47 + e * 0.045, 0.98, 0.02], [0.475 + e * 0.065, 1.05, 0.03], [0.475 + e * 0.06, 1.1, 0.045]], [0.02, 0.028, 0.006], { k: 0.01 }); }
      strand(s, [[0.4, 0.42, 0.0], [0.46, 0.48, 0.2], [0.5, 0.36, 0.3], [0.48, 0.24, 0.26]], [0.07, 0.055, 0.04, 0.034], { k: 0.03 }); s.slab([0.48, 0.2, 0.28], [0.08, 0.06, 0.1], 0.02, { k: 0.015 });
      for (let i = 0; i < 9; i++) { const u = i / 8, y = 0.98 - u * 0.6, z = -0.02 - 0.16 * Math.sin(u * 1.9); strand(s, [[0.455, y, z], [0.44, y + 0.03, z - 0.09], [0.43, y - 0.03, z - 0.15]], [0.034, 0.03, 0.008], { k: 0.01 }); }
    }, 0.022);
    s.detail(() => { for (const e of SIDES) { s.ball([0.49 + e * 0.068, 0.885, 0.15], 0.017, { k: 0.004 }); strand(s, [[0.49 + e * 0.066, 0.905, 0.12], [0.492 + e * 0.074, 0.913, 0.15], [0.5 + e * 0.064, 0.898, 0.18]], 0.009, { k: 0.004 }); s.ball([0.53 + e * 0.032, 0.75, 0.37], 0.012, { k: 0.004, cut: true }); } s.tube([[0.49, 0.715, 0.36], [0.53, 0.7, 0.375], [0.57, 0.715, 0.35]], 0.007, { k: 0.004, cut: true }); }, 0.013, 0.8);
  });
}
function urania(s: Sculpt) {
  dome(s, { ...lady, dress: 'nude', hair: 'bun', muscle: 0.3, pelvis: [0, 0.72, -0.08], side: 6, twist: -8, lean: -2, head: { yaw: -24, pitch: 6, tilt: -6 }, handL: [0.26, 1.98, 0.08], elbowL: [1, 0, 0], palmL: open([-0.4, 0.2, 0.8], [-0.2, 1, 0], 0.4), handR: [-0.52, 1.0, 0.18], elbowR: [-1, -0.4, 0], palmR: open([0, -1, 0.2], [-1, 0, 0.3], 0.3), footL: [0.02, 0.02, 0.32], kneeL: [0.2, 0.3, 1], footR: [0.16, 0.42, 0.26], kneeR: [-0.35, 1, 0.8] }, (c, cell) => {
    const { j } = c, G: V3 = [0.02, 0.34, -0.1];
    s.piece(() => { s.ball(G, 0.34, { k: 0.004 }); s.ring(G, 0.345, 0.02, norm([0.4, 1, 0.3]), { k: 0.004 }); s.ring(G, 0.343, 0.012, norm([1, -0.3, 0.3]), { k: 0.004 }); }, 0.026);
    s.detail(() => { for (let i = 0; i < 16; i++) { const y = -0.7 + (i % 8) * 0.19, a = -1.4 + (i * 1.9) % 2.8, r = Math.sqrt(1 - y * y), d: V3 = [Math.sin(a) * r, y, Math.cos(a) * r], p = add(G, mul(d, 0.342)), x = norm(cross([0, 1, 0], d)), u = cross(d, x); for (let q = 0; q < 5; q++) { const t = (q / 5) * TAU; s.tube([p, add(p, add(mul(x, Math.sin(t) * 0.03), mul(u, Math.cos(t) * 0.03)))], [0.011, 0.003], { k: 0.003 }); } } }, 0.014, 0.8);
    // cloak billowing from the raised hand behind the back
    cloth(s, cell, 1, [[add(j.gripL, [0.0, 0.05, 0]), add(j.gripL, [0.03, -0.02, -0.03]), add(j.gripL, [0.0, -0.05, 0])], [[0.12, 1.86, -0.12], [0.36, 1.7, -0.08], [0.3, 1.5, 0.0]], [[0.0, 1.5, -0.26], [0.34, 1.3, -0.24], [0.42, 1.14, -0.02]], [[-0.05, 1.1, -0.28], [0.26, 0.95, -0.26], [0.42, 0.85, -0.06]], [[-0.06, 0.7, -0.26], [0.14, 0.68, -0.26], [0.26, 0.7, -0.14]]], { folds: 7, amp: 0.05, top: 0.6, seed: 5, hem: 0.03, clear: 0.01 });
    cloth(s, cell, 1, [[add(j.shoulderR, [0.0, 0.05, -0.06]), add(j.shoulderR, [-0.05, 0.03, 0])], [[-0.12, 1.25, -0.22], [-0.3, 1.2, -0.12]], [[-0.1, 0.8, -0.25], [-0.24, 0.8, -0.18]]], { folds: 4, amp: 0.045, top: 0.5, seed: 8, hem: 0.03 });
    cloth(s, cell, 1, [[add(j.pelvis, [-0.17, 0.02, 0.04]), add(j.pelvis, [0.02, 0.0, 0.15]), add(j.pelvis, [0.17, 0.04, 0.03])], [add(j.pelvis, [-0.18, -0.1, 0.1]), add(j.pelvis, [0.02, -0.06, 0.24]), add(j.pelvis, [0.2, -0.08, 0.06])]], { folds: 6, amp: 0.025, top: 0.7, seed: 7, hem: 0.03 });
    s.detail(() => { const H = headOf(c); for (let i = 0; i < 5; i++) { const t = (i / 5) * TAU, p = H(0, 0.13, 0.095); s.tube([p, add(p, add(mul(H.x, Math.sin(t) * 0.045), mul(H.u, Math.cos(t) * 0.045)))], [0.016, 0.004], { k: 0.003 }); } s.ring(H(0, 0.075, 0), 0.107, 0.009, norm(add(H.u, mul(H.f, -0.3))), { k: 0.004 }); }, 0.014, 0.8);
  }, { seat: 0 });
}
function hephaistos(s: Sculpt) {
  dome(s, { hair: 'curly', beard: 'curly', muscle: 1.6, girth: 1.14, age: 0.55, traits: { brow: 1.3, frown: 0.4, nose: 1.15 }, head: { yaw: -20, pitch: 10 }, lean: 8, side: -4, handR: [-0.3, 0.98, 0.34], elbowR: [-1, 0, -0.1], holdR: [-0.3, 1, 0.3], handL: [0.4, 0.86, 0.12], elbowL: [1, 0, -0.3], holdL: [0.25, -0.7, 0.4], footL: [0.26, 0.08, 0.3], kneeL: [0.5, 0.5, 1], footR: [-0.14, 0.06, 0.4], kneeR: [-0.3, 0.6, 1] }, (c, cell) => {
    const { j } = c, H = headOf(c), P = j.pelvis;
    cloth(s, cell, 1, [[add(P, [-0.18, 0.12, 0.02]), add(P, [0, 0.13, 0.15]), add(P, [0.18, 0.12, 0.02])], [add(lerp(P, j.kneeR, 0.6), [-0.08, 0.09, 0]), add(lerp(j.kneeR, j.kneeL, 0.5), [0, 0.02, -0.1]), add(lerp(P, j.kneeL, 0.6), [0.08, 0.09, 0])], [add(j.kneeR, [-0.08, -0.1, 0.08]), add(lerp(j.kneeR, j.kneeL, 0.5), [0, -0.22, 0.03]), add(j.kneeL, [0.1, -0.1, 0.04])]], { folds: 6, amp: 0.014, top: 0.6, seed: 5, hem: 0.05 });
    folds(s, [0, 1, 2, 3].map((i): V3[] => [add(j.kneeR, [-0.02, 0.06 - i * 0.05, 0.05]), add(lerp(j.kneeR, j.kneeL, 0.5), [0, 0.0 - i * 0.055, -0.03]), add(j.kneeL, [0.02, 0.06 - i * 0.05, 0.03])]), 0.017);
    s.detail(() => { s.tube([H(0, 0.06, -0.01), H(0, 0.13, -0.01), H(0, 0.2, -0.02), H(0, 0.225, 0.0)], [0.112, 0.1, 0.06, 0.03], { k: 0.01 }); s.ring(H(0, 0.06, -0.005), 0.115, 0.014, H.u, { k: 0.005 }); const g = j.gripR, d = norm([-0.3, 1, 0.3] as V3), h = norm(cross(d, [0, 0, 1])); s.tube([add(g, mul(d, -0.34)), add(g, mul(d, 0.12))], 0.02, { k: 0.003 }); s.slab(add(g, mul(d, 0.16)), [0.26, 0.11, 0.1], 0.012, { k: 0.004, basis: [h, d, cross(h, d)] }); }, 0.015, 0.8);
    s.piece(() => { const x = 0.5, z = 0.16; s.slab([x, 0.12, z], [0.26, 0.24, 0.26], 0.02, { k: 0.02 }); s.tube([[x, 0.22, z], [x, 0.44, z]], [0.12, 0.08], { k: 0.02 }); s.slab([x, 0.5, z], [0.24, 0.13, 0.3], 0.012, { k: 0.008 }); s.tube([[x, 0.51, z + 0.14], [x, 0.53, z + 0.32]], [0.065, 0.015], { k: 0.01 }); }, 0.022);
    // tongs with the glowing iron on the anvil
    s.detail(() => { const g = j.gripL, I: V3 = [0.5, 0.6, 0.22], d = norm(sub(I, g)), x = norm(cross(d, [0, 0, 1])), L = len(sub(I, g)), q = (u: number, e: number): V3 => add(add(g, mul(d, u)), mul(x, e)); for (const e of SIDES) strand(s, [q(-0.1, e * 0.03), q(0.02, e * 0.012), q(L * 0.55, 0), q(L * 0.75, -e * 0.03), q(L, -e * 0.012)], 0.012, { k: 0.003 }); s.slab([0.5, 0.585, 0.24], [0.07, 0.035, 0.24], 0.008, { k: 0.004, ry: 12 }); }, 0.014, 0.8);
  });
}
function gaia(s: Sculpt) {
  dome(s, { ...lady, hair: 'long', girth: 1.06, head: { yaw: 16, pitch: 10 }, side: -3, handL: [0.4, 0.98, 0.24], elbowL: [1, -0.2, 0], handR: [-0.38, 0.86, 0.2], elbowR: [-1, 0, -0.2], palmR: open([0, -1, 0], [-0.1, -0.2, 1], 0.4), footR: [-0.16, 0.07, 0.36], kneeR: [-0.4, 0.5, 1], footL: [0.18, 0.07, 0.3], kneeL: [0.5, 0.5, 1] }, (c, cell) => {
    const { j } = c, H = headOf(c); bodice(c, cell, { waist: 0.19, seed: 7 }); lap(c, cell, { hem: 0.02, seed: 8, lines: 6, wide: 1.1 });
    cloth(s, cell, 1, [[add(j.shoulderL, [-0.05, 0.07, 0.03]), add(j.shoulderL, [0.02, 0.07, -0.07])], [add(j.shoulderL, [0.08, -0.25, 0.02]), add(j.shoulderL, [0.03, -0.3, -0.17])], [[0.3, 0.62, 0.0], [0.2, 0.5, -0.2]]], { folds: 5, amp: 0.045, top: 0.5, seed: 6 });
    s.detail(() => { for (let i = 0; i < 17; i++) { const a = (i / 17) * TAU, p = H(Math.sin(a) * 0.104, 0.08 + 0.015 * (i % 2), Math.cos(a) * 0.112); if (i % 2) s.ball(p, 0.022, { k: 0.004 }); else s.tube([p, add(p, add(mul(H.u, 0.05), mul(H.x, 0.02 * Math.sin(a)))), add(p, mul(H.u, 0.08))], [0.012, 0.02, 0.005], { k: 0.004 }); } }, 0.015, 0.8);
    // horn of plenty on her arm
    s.piece(() => { strand(s, [[0.3, 0.68, 0.24], [0.38, 0.78, 0.3], [0.46, 0.95, 0.24], [0.5, 1.16, 0.16], [0.52, 1.3, 0.12]], [0.03, 0.055, 0.08, 0.105, 0.13], { k: 0.01, folds: { n: 5, amp: 0.008, twist: 4 } }); s.ring([0.525, 1.31, 0.115], 0.135, 0.02, [0.15, 1, -0.2], { k: 0.006 }); }, 0.02);
    s.detail(() => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.135 * Math.sqrt((i + 0.4) / 26); s.ball([0.53 + Math.cos(a) * r, 1.36 + 0.1 * (1 - i / 26), 0.11 + Math.sin(a) * r], 0.026 + 0.009 * (i % 3), { k: 0.003 }); } for (let i = 0; i < 7; i++) { const a = i * 0.9, o: V3 = [0.53 + Math.cos(a) * 0.13, 1.35, 0.11 + Math.sin(a) * 0.13]; s.tube([o, add(o, [Math.cos(a) * 0.05, 0.02, Math.sin(a) * 0.05]), add(o, [Math.cos(a) * 0.08, -0.05, Math.sin(a) * 0.08])], [0.016, 0.028, 0.006], { k: 0.004 }); } for (const x of [-0.05, 0.03]) for (let i = 0; i < 9; i++) s.ell([0.53 + x, 1.45 + i * 0.016, 0.1 + 0.018 * (i % 2 ? 1 : -1)], [0.018, 0.02, 0.016], { k: 0.004 }); }, 0.015, 0.8);
    // lion lying at her right
    s.piece(() => {
      const x = -0.36; s.ell([x, 0.19, -0.04], [0.135, 0.17, 0.3], { k: 0.03 }); s.ell([x - 0.03, 0.15, -0.24], [0.14, 0.16, 0.15], { k: 0.03 }); s.ell([x, 0.27, 0.14], [0.13, 0.19, 0.15], { k: 0.04 });
      for (const e of SIDES) { strand(s, [[x + e * 0.085, 0.2, 0.14], [x + e * 0.09, 0.07, 0.2], [x + e * 0.085, 0.045, 0.4]], [0.075, 0.05, 0.042], { k: 0.02 }); s.ell([x + e * 0.085, 0.045, 0.43], [0.055, 0.042, 0.065], { k: 0.015 }); for (const q of [-1, 0, 1]) s.ball([x + e * 0.085 + q * 0.03, 0.035, 0.485], 0.02, { k: 0.008 }); }
      s.ell([x, 0.45, 0.24], [0.1, 0.105, 0.11], { k: 0.03 }); s.ell([x, 0.415, 0.34], [0.058, 0.05, 0.075], { k: 0.02 }); s.ell([x, 0.375, 0.34], [0.045, 0.026, 0.055], { k: 0.012 }); s.ell([x, 0.45, 0.4], [0.024, 0.016, 0.02], { k: 0.008 });
      for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) { const a = ((i + r * 0.5) / 13) * TAU, q = 0.1 + r * 0.03, d: V3 = [Math.sin(a), Math.cos(a), 0], o = add([x, 0.45 - r * 0.04, 0.25 - r * 0.07], mul(d, q)); strand(s, [o, add(add(o, mul(d, 0.06)), [0.012, 0, -0.03]), add(add(o, mul(d, 0.07)), [-0.012, -0.05, -0.07])], [0.03, 0.03, 0.007], { k: 0.007 }); }
      for (const e of SIDES) s.ell([x + e * 0.085, 0.545, 0.22], [0.03, 0.034, 0.018], { k: 0.01 });
    }, 0.02);
    s.detail(() => { const x = -0.36; for (const e of SIDES) { s.ell([x + e * 0.042, 0.475, 0.325], [0.016, 0.011, 0.016], { k: 0.003 }); strand(s, [[x + e * 0.02, 0.49, 0.345], [x + e * 0.045, 0.5, 0.335], [x + e * 0.068, 0.485, 0.31]], 0.011, { k: 0.005 }); } s.tube([[x - 0.045, 0.385, 0.36], [x, 0.4, 0.405], [x + 0.045, 0.385, 0.36]], 0.007, { k: 0.004, cut: true }); }, 0.012, 0.8);
  });
}
function thinker(s: Sculpt) {
  dome(s, { hair: 'curly', beard: 'full', age: 0.5, muscle: 1.35, girth: 1.05, lean: 26, side: -3, head: { yaw: 10, pitch: 14 }, handR: [-0.17, 1.12, 0.36], elbowR: [-1, -1, 0.3], palmR: open([0.9, 0.3, -0.2], [0.1, 0.9, 0.1], 0.8, 0.1), handL: [0.18, 0.76, 0.44], elbowL: [1, 0, -0.2], palmL: open([0, -1, 0], [-0.6, -0.3, 0.7], 0.5), footR: [-0.14, 0.14, 0.28], kneeR: [-0.2, 0.9, 1], footL: [0.2, 0.06, 0.38], kneeL: [0.3, 0.6, 1] }, (c, cell) => {
    const { j } = c; cloth(s, cell, 1, [[add(j.pelvis, [-0.2, 0.03, -0.06]), add(j.pelvis, [0, 0.03, 0.12]), add(j.pelvis, [0.2, 0.05, -0.04])], [add(lerp(j.pelvis, j.kneeR, 0.5), [-0.1, 0.03, 0]), add(lerp(j.kneeR, j.kneeL, 0.5), [0, -0.02, -0.2]), add(lerp(j.pelvis, j.kneeL, 0.55), [0.04, 0.1, 0])], [[-0.32, 0.3, 0.1], [0.02, 0.24, 0.2], [0.26, 0.4, 0.14]], [[-0.34, 0.05, 0.12], [0.02, 0.05, 0.24], [0.32, 0.08, 0.12]]], { folds: 9, amp: 0.042, top: 0.5, seed: 7, hem: 0.04 });
    folds(s, [0, 1, 2].map((i): V3[] => [add(lerp(j.pelvis, j.kneeL, 0.3 + i * 0.13), [0.08, 0.06, 0]), add(lerp(j.pelvis, lerp(j.kneeL, j.kneeR, 0.5), 0.5), [0, 0.02 - i * 0.05, 0.05]), add(lerp(j.pelvis, j.kneeR, 0.3 + i * 0.1), [-0.08, 0.05, 0])]), 0.017);
    cloth(s, cell, 1, [[add(j.shoulderL, [-0.08, 0.05, -0.05]), add(j.shoulderL, [0.02, 0.06, -0.03])], [add(j.shoulderL, [-0.1, -0.2, -0.2]), add(j.shoulderL, [0.08, -0.2, -0.14])], [[0.1, 0.6, -0.26], [0.28, 0.6, -0.16]]], { folds: 5, amp: 0.045, top: 0.5, seed: 9 });
    s.piece(() => { s.slab([0.46, 0.2, 0.14], [0.24, 0.36, 0.26], 0.012, { k: 0.006, ry: 14 }); s.drum([0.36, 0.42, 0.18], [0.56, 0.42, 0.1], 0.04, { k: 0.004 }); }, 0.022);
  });
}
function leaner(s: Sculpt) {
  dome(s, { ...lady, hair: 'bun', side: 10, head: { yaw: -26, pitch: -4 }, handR: [-0.34, 1.52, 0.2], elbowR: [-1, 0, 0], holdR: [0.1, 1, 0.1], gripRadius: 0.018, handL: [0.42, 0.88, 0.14], elbowL: [1, 0, -0.3], palmL: open([0, -1, 0], [0.4, -0.2, 0.9], 0.3), footR: [-0.2, 0.07, 0.34], kneeR: [-0.4, 0.5, 1], footL: [0.1, 0.07, 0.4], kneeL: [0.2, 0.6, 1] }, (c, cell) => {
    const { j } = c; bodice(c, cell, { waist: 0.19, seed: 10, sleeves: false }); lap(c, cell, { hem: 0.02, seed: 11, lines: 6, wide: 1.12 }); laurel(c, undefined, 0.1);
    cloth(s, cell, 1, [[add(j.shoulderL, [-0.05, 0.07, 0.03]), add(j.shoulderL, [0.02, 0.07, -0.07])], [add(j.shoulderL, [0.1, -0.25, 0.02]), add(j.shoulderL, [0.04, -0.3, -0.17])], [[0.34, 0.6, 0.0], [0.22, 0.45, -0.2]]], { folds: 5, amp: 0.045, top: 0.5, seed: 6 });
    s.piece(() => { s.slab([0.44, 0.42, 0.0], [0.24, 0.84, 0.28], 0.012, { k: 0.006 }); s.slab([0.44, 0.85, 0.0], [0.3, 0.05, 0.34], 0.012, { k: 0.006 }); }, 0.026);
    crisp(s, 0.018, () => { const g = j.gripR; s.tube([[g[0] - 0.12, 0.04, g[2] + 0.02], g, [g[0] + 0.05, 1.86, g[2]]], 0.016, { k: 0.003 }); s.ell([g[0] + 0.055, 1.92, g[2]], [0.034, 0.055, 0.034], { k: 0.006 }); for (let i = 0; i < 5; i++) s.ring([g[0] + 0.055, 1.89 + i * 0.016, g[2]], 0.032 - Math.abs(i - 1.5) * 0.004, 0.006, [0, 1, 0], { k: 0.003 }); });
  });
}
void book; void globe;

const N = 'Naturhistorisches Museum', H = 'Kunsthistorisches Museum', unknown = ' No free photograph shows it clearly, the form is guessed.';
const K = (a: number, b: number) => [`khm-front-corner-niche-${a}`, `khm-back-corner-niche-${b}`];
export default works(
  fixed(['nhm-niche-inspiration'], { id: 'nhm-inspiration', name: 'Inspiration', about: 'Inspiration behind a brooding scholar: she rests on mathematics.', artist: 'Carl Kundmann', year: 'um 1880', photo: 'nhm-inspiration', series: N }, inspiration),
  fixed(['nhm-niche-research'], { id: 'nhm-forschung', name: 'Forschung', about: 'Research lifts the veil from Nature.', artist: 'Carl Kundmann', year: 'um 1880', photo: 'nhm-forschung', series: N }, research),
  fixed(['nhm-front-corner-niche-1'], { id: 'nhm-kolumbus', name: 'Christoph Kolumbus', about: 'Columbus in cap and cloak, the hand on a globe.', artist: 'Anton Schmidgruber', year: 'um 1880', photo: 'nhm-kolumbus', series: N }, helmsman(0)),
  fixed(['nhm-front-corner-niche-2'], { id: 'nhm-vasco', name: 'Vasco da Gama', about: 'Vasco da Gama with long beard, cap and an anchor at his foot.', artist: 'Anton Schmidgruber', year: 'um 1880', photo: 'nhm-vasco', series: N }, helmsman(1)),
  fixed(['nhm-front-corner-niche-3'], { id: 'nhm-magellan', name: 'Magellan', about: 'Seafarer of the 16th century with globe and compasses.' + unknown, year: 'um 1880', photo: 'nhm-kolumbus', series: N }, magellan),
  fixed(['nhm-noah'], { id: 'nhm-noah', name: 'Noah', about: 'Noah with the dove on his hand.', year: 'um 1880', photo: 'nhm-noah', series: N }, noah),
  fixed(['nhm-moses'], { id: 'nhm-moses', name: 'Moses', about: 'Moses with the tablets of the law.', year: 'um 1880', photo: 'nhm-moses', series: N }, moses),
  fixed(['nhm-back-corner-niche-1'], { id: 'nhm-jason', name: 'Jason', about: 'Jason with crested helmet and the fleece over his arm.', year: 'um 1880', photo: 'nhm-jason', series: N }, jason),
  fixed(['nhm-back-corner-niche-2'], { id: 'nhm-kolaios', name: 'Kolaios', about: 'Kolaios of Samos, first Greek beyond the Pillars of Hercules, looks out to sea.', year: 'um 1880', photo: 'nhm-kolaios', series: N }, kolaios),
  fixed(['nhm-back-corner-niche-3'], { id: 'nhm-alexander', name: 'Alexander der Große', about: 'Alexander in cuirass and crested helmet, a small Victory on his hand.', year: 'um 1880', photo: 'nhm-alexander', series: N }, alexander),
  fixed(['nhm-back-corner-niche-4'], { id: 'nhm-caesar', name: 'Julius Caesar', about: 'Caesar in cuirass with a lance and his commentaries.', year: 'um 1880', photo: 'nhm-caesar', series: N }, caesar),
  fixed(['nhm-tabernacle-1'], { id: 'nhm-poseidon', name: 'Poseidon', about: 'Poseidon with trident and sea horse under a small dome.', artist: 'Johann Silbernagl', year: 'um 1880', photo: 'nhm-tabernakel', series: N }, poseidon),
  fixed(['nhm-tabernacle-3'], { id: 'nhm-urania', name: 'Urania', about: 'Urania on a globe of stars under a small dome.', artist: 'Johann Silbernagl', year: 'um 1880', photo: 'nhm-tabernakel', series: N }, urania),
  fixed(['nhm-tabernacle-2'], { id: 'nhm-hephaistos', name: 'Hephaistos', about: 'Hephaestus at the anvil under a small dome.' + unknown, artist: 'Johann Silbernagl', year: 'um 1880', photo: 'nhm-tabernakel', series: N }, hephaistos),
  fixed(['nhm-tabernacle-4'], { id: 'nhm-gaia', name: 'Gaia', about: 'Gaia with horn of plenty and lion under a small dome.' + unknown, artist: 'Johann Silbernagl', year: 'um 1880', photo: 'nhm-tabernakel', series: N }, gaia),
  fixed(['khm-tabernacle-1', 'khm-tabernacle-4'], { id: 'khm-tabernakel-denker', name: 'Sinnender', about: 'Man bent forward in thought under a small dome. The free photographs show only the outline.', year: 'um 1880', photo: 'khm-attika-links', series: H }, thinker),
  fixed(['khm-tabernacle-2', 'khm-tabernacle-3'], { id: 'khm-tabernakel-muse', name: 'Sitzende mit Stab', about: 'Seated woman leaning on a block under a small dome. The free photographs show only the outline.', year: 'um 1880', photo: 'khm-attika-links', series: H }, leaner),
  fixed(['khm-eros-psyche'], { id: 'khm-eros-psyche', name: 'Eros und Psyche', about: 'Eros and Psyche in the niche over the entrance.' + unknown, artist: 'Johannes Benk', year: 'um 1880', photo: 'khm-attika-links', series: H }, erosPsyche),
  fixed(['khm-niche-left'], { id: 'khm-nische-genius', name: 'Muse und junger Künstler', about: 'Muse crowning a young artist, in the niche over the entrance.' + unknown, year: 'um 1880', photo: 'khm-attika-links', series: H }, geniusPair),
  fixed(['khm-back-niche-left'], { id: 'khm-nische-geschichte', name: 'Kunstgeschichte', about: 'Woman writing in a book, niche on the Babenbergerstraße side.' + unknown, year: 'um 1880', photo: 'khm-attika-links', series: H }, backLady(0)),
  fixed(['khm-back-niche-right'], { id: 'khm-nische-altertum', name: 'Altertumskunde', about: 'Woman with an antique statuette and a wreath, niche on the Babenbergerstraße side.' + unknown, year: 'um 1880', photo: 'khm-attika-links', series: H }, backLady(1)),
  fixed(K(1, 3), { id: 'khm-nische-staatsmann', name: 'Antiker Staatsmann', about: 'Helmeted statesman of antiquity in a corner niche.' + unknown, year: 'um 1880', photo: 'khm-attika-links', series: H }, patrons[0]),
  fixed(K(2, 4), { id: 'khm-nische-ruhm', name: 'Ruhm', about: 'Woman with palm and wreath in a corner niche.' + unknown, year: 'um 1880', photo: 'khm-attika-links', series: H }, patrons[1]),
  fixed(K(3, 1), { id: 'khm-nische-maezen', name: 'Mäzen der Renaissance', about: 'Patron of the Renaissance with a statuette in a corner niche.' + unknown, year: 'um 1880', photo: 'khm-attika-links', series: H }, patrons[2]),
  fixed(K(4, 2), { id: 'khm-nische-schreibende', name: 'Schreibende', about: 'Veiled woman writing on a tablet in a corner niche.' + unknown, year: 'um 1880', photo: 'khm-attika-links', series: H }, patrons[3]),
);

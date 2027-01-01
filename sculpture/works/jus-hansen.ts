import type { Work } from '../lib/work.ts';
import { across, add, bodice, chiton, chlamys, cloth, crested, crisp, gown, hipCloth, kilt, lad, lerp, mul, norm, nude, roll, scroll, shawl, skirt, spline, spots, staff, stand, strand, stump, sub, sweep, tail, toga, veil, woman, wreath, headOf, TAU, type Fig, type Pose, type Sculpt, type Spot, type V3 } from './jus-lib.ts';

/**
 * Palais Hansen: pairs of figures on the ends of the portico balustrades and one figure on each corner of the four tower attics.
 * The pair and three of the tower figures can be told on photographs, the others follow their manner.
 */
const WHITE = '#e8dfc8', CLAY = '#e2bd8c';
const small = (s: Sculpt, o: Pose, f: (c: Fig, C: number) => void) => stand(s, { tone: WHITE, h: 1.68, slab: [0.52, 0.48, 0.05], cell: 0.0215, tris: 12000 }, o, f);
const tower = (s: Sculpt, o: Pose, f: (c: Fig, C: number) => void) => stand(s, { tone: CLAY, h: 1.88, slab: [0.6, 0.56, 0.08], tris: 12000 }, o, f);

/** youth in a short girt tunic, a cloth gathered over the bent left arm, the right hanging */
const lad1 = (s: Sculpt) => small(s, lad({
  hair: 'short', girth: 1.0, muscle: 0.9, head: { yaw: 10, pitch: 6 }, side: 4, pelvis: [0.03, 0.95, 0], footL: [0.09, 0.07, -0.01], footR: [-0.17, 0.08, 0.1], kneeR: [-0.2, 0, 1],
  handR: [-0.35, 0.88, 0.05], elbowR: [-1, 0, -0.6], palmR: { palm: [0.9, 0, 0.1], dir: [-0.1, -1, 0.15], curl: 0.6 }, handL: [0.16, 1.1, 0.26], elbowL: [1, -0.6, -0.1], palmL: { palm: [-0.4, 0.6, -0.5], dir: [-0.8, 0.1, 0.3], curl: 0.6 },
}), (c, C) => {
  bodice(c, C, { waist: 0.1, sleeves: true, seed: 3 }); kilt(c, C, 1.06, 0.55, 0.235, { folds: 15, amp: 0.04, seed: 4 });
  for (let i = 0; i < 5; i++) s.tube(spline([c.F(0.12 - i * 0.012, 0.48 - i * 0.012, 0.012), c.F(0.04 - i * 0.012, 0.38 - i * 0.05, 0.016), c.F(-0.05, 0.3 - i * 0.045, 0.016), c.F(-0.13, 0.27 - i * 0.04, 0.008)], 4), 0.0115, { k: 0.008 });
  // cloth gathered in the bend of the arm
  const H = c.j.handL, E = c.j.elbowL, m = lerp(E, H, 0.5);
  roll(s, 1, [add(E, [0.02, 0.05, -0.02]), add(m, [0, 0.06, 0.02]), add(H, [-0.02, 0.05, 0.02])], 0.04, 3);
  tail(c, C, add(E, [0.02, 0.0, 0.0]), 0.56, 1, 3); stump(s, 0.08, -0.15, 0.5, 0.08, 4);
});
/** woman in chiton and slung mantle, the right hand raised toward her companion */
const lass1 = (s: Sculpt) => small(s, woman({
  hair: 'bun', head: { yaw: -14, pitch: 4 }, side: -3, pelvis: [-0.02, 0.95, 0], footR: [-0.1, 0.09, 0.12], footL: [0.09, 0.07, -0.01],
  handR: [-0.32, 1.42, 0.2], elbowR: [-0.7, -1, 0], palmR: { palm: [-0.3, -0.2, 0.9], dir: [-0.5, 0.8, 0.1], curl: 0.5 }, handL: [0.3, 0.9, 0.06], elbowL: [1, 0, -0.5], palmL: { palm: [-0.9, 0, 0.1], dir: [0, -1, 0.1], curl: 0.6 },
}), (c, C) => {
  skirt(c, C, { hem: 0.03, folds: 18, amp: 0.05, seed: 5, top: 0.4, wide: 0.86 }); chiton(c, C, { sleeves: true, seed: 3, soft: true });
  toga(c, C, 1, { hem: 0.42, seed: 4, sinus: 0.18, tail: 0.6 }); sweep(c, 1, 1.0, 0.4, 7, C, 0.05); tail(c, C, add(c.j.handL, [-0.02, 0.03, 0.02]), 0.62, 1, 5);
});

/** nude warrior with a broad helmet, his cloak hanging behind */
const warrior = (s: Sculpt) => tower(s, lad({
  hair: 'short', head: { yaw: 8, pitch: 6 }, side: 5, pelvis: [-0.03, 0.95, 0], footL: [0.19, 0.08, 0.13], footR: [-0.08, 0.07, -0.02], handL: [0.31, 0.9, 0.05], elbowL: [1, 0, -0.5], palmL: { palm: [-0.8, 0, 0.2], dir: [0, -1, 0.15], curl: 0.6 }, handR: [-0.27, 1.02, 0.14], elbowR: [-1, 0, -0.5], palmR: { palm: [0.6, 0, 0.3], dir: [0.2, -0.8, 0.4], curl: 0.6 },
}), (c, C) => {
  nude(c); crested(c, { crest: 0.5, visor: true }); chlamys(c, C, 1, { hem: 0.3, seed: 5, wide: 0.28 }); hipCloth(c, C, 1, { y: 1.0, hem: 0.72, low: 0.62, seed: 4, tail: 0.35, slim: true, folds: 9 }); stump(s, 0.1, -0.17, 0.6, 0.09, 3);
});
/** woman with the arm bent before the breast, a cloak falling behind the long dress */
const veiled = (s: Sculpt) => tower(s, woman({
  hair: 'bun', head: { yaw: 14, pitch: 5 }, side: -4, footR: [-0.12, 0.09, 0.13], handL: [0.05, 1.39, 0.28], elbowL: [1, -0.7, 0.25], palmL: { palm: [-0.2, 0.2, -1], dir: [-0.7, 0.7, 0], curl: 0.35 }, handR: [-0.28, 0.98, 0.12], elbowR: [-1, -0.1, -0.4], palmR: { palm: [0.8, 0, 0], dir: [0, -1, 0.3], curl: 0.6 },
}), (c, C) => { skirt(c, C, { hem: 0.03, folds: 17, amp: 0.05, seed: 4, top: 0.4, wide: 0.82 }); chiton(c, C, { sleeves: true, seed: 7, soft: true }); chlamys(c, C, -1, { hem: 0.12, seed: 3, wide: 0.27 }); sweep(c, 1, 1.0, 0.35, 6, C, 0.045); });
/** man wrapped to the chin in his mantle */
const wrapped = (s: Sculpt) => tower(s, {
  hair: 'curly', beard: 'full', age: 0.4, head: { yaw: -12, pitch: 6 }, handR: [-0.02, 1.36, 0.2], elbowR: [-1, -1, 0.1], palmR: { palm: [0.1, 0, -1], dir: [0.7, 0.6, 0], curl: 0.6 }, handL: [0.28, 0.96, 0.14], elbowL: [1, -0.1, -0.4], holdL: [0.1, 0.3, 1], gripRadius: 0.028,
}, (c, C) => { gown(c, C, { hem: 0.05, folds: 13, seed: 4, wide: 0.84 }); toga(c, C, 1, { hem: 0.16, seed: 6, sinus: 0.32, tail: 0.8 }); shawl(c, C, 1, { over: 0.35, low: 0.55, seed: 3 }); sweep(c, 1, 1.0, 0.25, 7, C, 0.05); const g = c.j.gripL; crisp(s, 0.028, () => scroll(s, add(g, [-0.02, -0.03, -0.1]), add(g, [0.02, 0.04, 0.15]), 0.028)); });
/** woman holding out a wreath */
const wreathed = (s: Sculpt) => tower(s, woman({
  hair: 'wavy', head: { yaw: -18, pitch: 3 }, side: 4, pelvis: [0.02, 0.95, 0], footR: [-0.15, 0.09, 0.12], handR: [-0.33, 1.2, 0.27], elbowR: [-1, -0.8, 0], fineHands: true, holdR: [0.95, 0, 0.3], gripRadius: 0.014, handL: [0.26, 1.02, 0.12], elbowL: [1, 0, -0.4], palmL: { palm: [-0.9, 0, 0], dir: [-0.2, -0.9, 0.3], curl: 0.6 },
}), (c, C) => { skirt(c, C, { hem: 0.03, folds: 19, amp: 0.05, seed: 8, top: 0.4, wide: 0.86 }); chiton(c, C, { sleeves: true, seed: 5, soft: true }); hipCloth(c, C, 1, { y: 1.06, hem: 0.5, low: 0.42, seed: 7, tail: 0, slim: true, folds: 12 }); tail(c, C, add(c.j.handL, [0, 0, 0.02]), 0.55, 1, 3); crisp(s, 0.014, () => wreath(s, add(c.j.gripR, [0, -0.115, 0]), 0.115, [0.95, 0, 0.3], [0, 1, 0], { n: 15 })); });
/** bearded smith, a hammer lowered in the right hand, cloth round the hips */
const smith = (s: Sculpt) => tower(s, {
  hair: 'curly', beard: 'short', muscle: 1.45, girth: 1.12, headScale: 1.06, age: 0.25, head: { yaw: 16, pitch: 5 }, side: -4, footR: [-0.16, 0.08, 0.12], handR: [-0.3, 0.92, 0.12], elbowR: [-1, 0, -0.5], holdR: [0.05, 1, 0.1], gripRadius: 0.022, handL: [0.24, 1.02, 0.02], elbowL: [1, 0.1, -0.1], palmL: { palm: [-0.7, -0.2, 0.5], dir: [-0.6, -0.8, 0.1], curl: 0.5 },
}, (c, C) => {
  nude(c, { sex: false }); hipCloth(c, C, 1, { y: 1.02, hem: 0.5, low: 0.42, seed: 4, tail: 0.4, slim: true, folds: 11 }); const g = c.j.gripR, d = norm([0.05, 1, 0.1] as V3), e = add(g, mul(d, -0.52));
  crisp(s, 0.02, () => staff(s, add(g, mul(d, 0.12)), e, 0.02)); s.slab(add(e, [0, -0.0, 0]), [0.1, 0.1, 0.22], 0.012, { k: 0.004 }); s.slab([-0.3, 0.185, 0.06], [0.16, 0.37, 0.22], 0.02, { k: 0.01 });
});
/** veiled woman with a jar on her hip */
const carrier = (s: Sculpt) => tower(s, woman({
  hair: 'bun', head: { yaw: 10, pitch: 8 }, side: 6, pelvis: [-0.03, 0.95, 0], footL: [0.16, 0.09, 0.12], footR: [-0.08, 0.07, -0.01], kneeL: [0.2, 0, 1], handL: [0.31, 1.05, 0.33], elbowL: [0.7, -0.3, -1], palmL: { palm: [0.1, 0.1, -1], dir: [-0.5, -0.7, 0.2], curl: 0.5 }, handR: [-0.28, 0.95, 0.12], elbowR: [-1, 0, -0.5], palmR: { palm: [0.8, 0, 0.2], dir: [0, -1, 0.2], curl: 0.6 },
}), (c, C) => {
  skirt(c, C, { hem: 0.03, folds: 16, amp: 0.052, seed: 6, top: 0.4, wide: 0.84 }); chiton(c, C, { sleeves: true, seed: 4, soft: true }); sweep(c, 1, 0.96, 0.3, 7, C, 0.05); veil(c, { len: 0.55, seed: 5 }); tail(c, C, add(c.j.handR, [0, 0, 0.02]), 0.6, -1, 4);
  const p: V3 = [0.33, 0.9, 0.19], y = (h: number): V3 => add(p, [0.0, h, 0]); s.piece(() => { s.tube([y(0), y(0.03), y(0.09), y(0.18), y(0.26), y(0.31), y(0.37)], [0.05, 0.045, 0.092, 0.118, 0.09, 0.05, 0.062], { k: 0.004 }); s.ring(y(0.375), 0.064, 0.014, [0, 1, 0], { k: 0.003 }); s.ring(y(0.235), 0.106, 0.009, [0, 1, 0], { k: 0.003 }); s.tube(spline([y(0.36), add(y(0.36), [0.1, 0.01, 0.03]), add(y(0.28), [0.14, 0, 0.04]), add(y(0.2), [0.11, 0, 0.03])], 4), 0.016, { k: 0.004 }); }, 0.021);
});
/** old man with a long staff */
const elder = (s: Sculpt) => tower(s, {
  hair: 'long', beard: 'long', age: 0.7, head: { yaw: 8, pitch: 8 }, handL: [0.33, 1.2, 0.2], elbowL: [1, -0.8, 0], holdL: [0.03, 1, 0], gripRadius: 0.018, handR: [-0.05, 1.08, 0.24], elbowR: [-1, -0.4, 0], palmR: { palm: [0, 0, -1], dir: [0.9, 0, 0.2], curl: 0.6 },
}, (c, C) => { gown(c, C, { hem: 0.04, folds: 14, seed: 6, wide: 0.86, belt: 0.02 }); toga(c, C, -1, { hem: 0.24, seed: 8, sinus: 0.2, tail: 0.7 }); sweep(c, -1, 1.0, 0.34, 7, C, 0.05); const g = c.j.gripL; crisp(s, 0.017, () => staff(s, [g[0] - 0.035, 0.03, g[2]], [g[0] + 0.02, 1.86, g[2]], 0.017)); });
/** youth with a winged cap, purse in the hand */
const trader = (s: Sculpt) => tower(s, lad({
  head: { yaw: -20, pitch: 5 }, side: -5, pelvis: [0.03, 0.95, 0], footL: [0.09, 0.07, -0.02], footR: [-0.18, 0.08, 0.12], handR: [-0.29, 1.08, 0.26], elbowR: [-1, -0.4, -0.2], palmR: { palm: [0.2, 0.9, 0], dir: [0, 0, 1], curl: 0.7 }, handL: [0.24, 1.02, -0.04], elbowL: [1, 0.1, -0.2], palmL: { palm: [-0.9, 0, 0.1], dir: [-0.4, -0.8, -0.2], curl: 0.5 },
}), (c, C) => {
  nude(c); const H = headOf(c); chlamys(c, C, -1, { hem: 0.45, seed: 7, wide: 0.27 }); stump(s, 0.12, -0.16, 0.62, 0.09, 5);
  hipCloth(c, C, -1, { y: 0.98, hem: 0.74, low: 0.66, seed: 5, tail: 0.3, slim: true, folds: 8 });
  crisp(s, 0.014, () => { s.ell(H(0, 0.095, -0.012), [0.102, 0.062, 0.112], { k: 0.01 }); s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return H(Math.sin(a) * 0.125, 0.075, Math.cos(a) * 0.138 - 0.01); }), 0.016, { k: 0.012 }); for (const e of [-1, 1]) for (let i = 0; i < 4; i++) strand(s, [H(e * 0.1, 0.1, 0.0), H(e * (0.13 + 0.01 * i), 0.13 - i * 0.012, -0.04), H(e * (0.15 + 0.01 * i), 0.17 - i * 0.025, -0.1 - 0.01 * i)], [0.012, 0.015, 0.006], { k: 0.004 }); });
  const g = add(c.j.handR, [0, -0.04, 0.05]); s.ell(g, [0.045, 0.06, 0.045], { k: 0.008 }); s.limb(add(g, [0, 0.05, 0]), add(g, [0, 0.085, 0]), 0.018, 0.03, { k: 0.006 });
});
void across; void cloth; void lerp; void sub;

const f = 214.6, r = 34.6, T = 30.2, P = 19.1;
const seen = 'Figure on the corner of a tower attic.', free = 'Figure on the corner of a tower attic; made after the manner of the others.';
type Row = [id: string, name: string, about: string, place: string, at: Spot[], build: (s: Sculpt) => void];
const rows: Row[] = [
  ['juengling', 'Youth in a short tunic', 'Youth with a cloth over his arm, one of the pairs on the ends of the balustrade.', 'portico', [[-112.35, -1146.34, P, f], [-127.79, -1135.69, P, f], [-85.23, -1105.89, P, r], [-100.66, -1095.24, P, r]], lad1],
  ['gefaehrtin', 'Woman in a slung mantle', 'Woman turning to her companion, one of the pairs on the ends of the balustrade.', 'portico', [[-112.89, -1145.97, P, f], [-128.32, -1135.32, P, f], [-84.69, -1106.26, P, r], [-100.13, -1095.61, P, r]], lass1],
  ['krieger', 'Warrior', seen, 'tower attic', [[-100.02, -1154.12, T, f], [-106.98, -1091.61, T, r]], warrior],
  ['frau', 'Woman with a cloak', seen, 'tower attic', [[-106.03, -1149.98, T, f], [-112.99, -1087.46, T, r]], veiled],
  ['mantel', 'Man wrapped in his mantle', seen, 'tower attic', [[-95.99, -1148.28, T, f], [-111.02, -1097.45, T, r]], wrapped],
  ['kranz', 'Woman with a wreath', free, 'tower attic', [[-102.0, -1144.13, T, f], [-117.03, -1093.3, T, r]], wreathed],
  ['schmied', 'Smith', free, 'tower attic', [[-133.96, -1130.7, T, f], [-73.04, -1115.03, T, r]], smith],
  ['krug', 'Woman with a jar', free, 'tower attic', [[-139.97, -1126.55, T, f], [-79.05, -1110.88, T, r]], carrier],
  ['greis', 'Old man with a staff', free, 'tower attic', [[-129.93, -1124.86, T, f], [-77.08, -1120.87, T, r]], elder],
  ['haendler', 'Youth with a winged hat', free, 'tower attic', [[-135.94, -1120.71, T, f], [-83.08, -1116.73, T, r]], trader],
];
export default rows.map(([id, name, about, place, at, build]): Work => ({ id: `jus-hansen-${id}`, name, about, place: `Palais Hansen, ${place}`, artist: '', year: 'about 1873', photo: `jus-hansen-${['krieger', 'frau', 'mantel', 'juengling', 'gefaehrtin'].includes(id) ? id : 'krieger'}`, wall: 'context-2231', fixed: true, ...spots(at), build }));

import { works, type Work } from '../lib/work.ts';
import { eagle } from '../lib/animals.ts';
import { add, bearing, coif, crisp, figure, hipCloth, lerp, mul, norm, spline, strand, sub, toes, headOf, SIDES, type Fig, type Pose, type Sculpt, type V3 } from './alt-lib.ts';
import { hang, swath, tubeCloth } from './alt-robe.ts';
import { boss, festoon } from '../ornament.ts';
import { lay } from './hk-lib.ts';

/** Bronzes on the balcony over the door of the Chamber of Commerce: two on either side of the inscribed stone, joined by a garland of laurel and flowers. After "Stubenring 8 Eingang" (2016 or so), 4.3 mm to a pixel.
 * Local metres: x from the middle of the porch, y over the top of the slab, z from the front of the porch. */
const PX = 0.0043, G = 0.68, BRONZE = 'bronze';
const at = (px: number, py: number, z: number): V3 => [(px - 623) * PX, (377 - py) * PX, z];
/** a figure standing at `o`, turned by ry; U = a place in the picture in the figure's own units */
const put = (s: Sculpt, o: V3, ry: number, pose: (U: (px: number, py: number, z: number) => V3) => Pose, f: (c: Fig, C: number, U: (px: number, py: number, z: number) => V3) => void) => {
  const a = (ry * Math.PI) / 180, U = (px: number, py: number, z: number): V3 => { const [x, y, w] = sub(at(px, py, z), o); return [(x * Math.cos(a) - w * Math.sin(a)) / G, y / G, (x * Math.sin(a) + w * Math.cos(a)) / G]; }, C = 0.0128;
  s.at({ pos: o, ry, scale: G }, () => figure(s, C, { dress: 'nude', ...pose(U) } as Pose, (c) => f(c, C, U)));
};
/** laurel garland with small flowers, through places in the picture */
function garland(s: Sculpt, p: Array<[number, number, number]>, r = 0.043) {
  const f = spline(p.map((v) => at(...v)), 10);
  festoon(s, f, r, { leaf: 0.095, wide: 0.29, fruit: 0.05, m: BRONZE, front: null, fine: true });
  // flowers: five petals round an eye
  { const o = { m: BRONZE, n: 8, front: null }; for (let i = 6; i < f.length - 4; i += 8) { const t = norm(sub(f[i + 1], f[i - 1])), z: V3 = norm([0.25 * Math.sin(i), 0.35, 1]), x = norm([t[0] - z[0] * (t[0] * z[0] + t[1] * z[1] + t[2] * z[2]), t[1] - z[1] * (t[0] * z[0] + t[1] * z[1] + t[2] * z[2]), t[2] - z[2] * (t[0] * z[0] + t[1] * z[1] + t[2] * z[2])]), y: V3 = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], c = add(f[i], add(mul(z, r * 1.08), mul(y, r * 0.35 * Math.sin(i * 1.7)))); for (let k = 0; k < 5; k++) { const a = k * 1.2566 + i; const e = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))); boss(s, add(c, mul(e, 0.0145)), e, add(mul(x, -Math.sin(a)), mul(y, Math.cos(a))), z, [0.0135, 0.0115, 0.0055], o); } boss(s, add(c, mul(z, 0.004)), x, y, z, [0.0065, 0.0065, 0.009], o); } }
}
const YOUNG: Pose = { muscle: 0.35, girth: 0.86, headScale: 1.05, neck: 0.03 };

export function links(s: Sculpt) {
  s.tone = BRONZE; s.nearTris = 72000; s.farTris = 2600;
  // standing girl: a flower at her breast, a sprig held out, her cloak slipping from the arm
  put(s, at(238, 377, 0.02), 4, (U) => ({ ...YOUNG, female: true, hair: 'bun', side: -2, twist: 4, head: { yaw: 20, pitch: 12, tilt: 6 }, traits: { nose: 0.95, smile: 0.1, lips: 1.1, hollow: -0.6, brow: -0.2 }, pelvis: U(231, 236, 0.0), footR: U(218, 367, -0.04), footL: U(264, 364, 0.1), kneeL: [0.35, 0, 1], kneeR: [-0.1, 0, 1], toes: 24,
    handR: U(217, 184, 0.15), elbowR: [-1, -0.6, -0.1], palmR: { palm: [0.6, 0, -0.7], dir: [0.55, 0.8, 0.1], curl: 0.75 }, handL: U(322, 192, 0.12), elbowL: [0.3, -1, 0.1], palmL: { palm: [0, -1, 0], dir: [0.95, -0.15, 0.3], curl: 0.6 } }), (c, C, U) => {
    const { j, T } = c, H = headOf(c); toes(c, { toe: 24 }); 
    for (const e of SIDES) s.ell(T(e * 0.072, 0.355, 0.085), [0.05, 0.05, 0.042], { k: 0.03 });
    s.ell(T(0, 0.02, 0.06), [0.1, 0.11, 0.06], { k: 0.05 }); void H;
    crisp(s, 0.008, () => { const g = j.gripR; s.tube([add(g, [0, -0.05, 0.02]), g, add(g, [-0.01, 0.09, 0.03]), add(g, [-0.02, 0.16, 0.02])], 0.0065, { k: 0.002 }); for (let i = 0; i < 6; i++) { const a = i * 1.05; s.ell(add(g, [-0.02 + Math.cos(a) * 0.014, 0.17, 0.02 + Math.sin(a) * 0.014]), [0.012, 0.014, 0.012], { k: 0.003 }); }
      const q = lerp(j.handL, j.gripL, 1.35); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.02 + 0.045 * (i / 9); s.tube([q, add(q, [Math.cos(a) * r, -0.05 - 0.01 * i, Math.sin(a) * r]), add(q, [Math.cos(a) * r * 1.5, -0.1 - 0.012 * i, Math.sin(a) * r * 1.3])], [0.005, 0.017, 0.004], { k: 0.002, squash: [norm([Math.cos(a + 1.57), 0.2, Math.sin(a + 1.57)]), 0.5] }); } });
    // cloak over the bend of the left arm, falling behind her to the ground
    const E = j.elbowL; swath(s, C, [add(E, [-0.13, 0.13, -0.09]), add(E, [-0.05, 0.075, 0.0]), add(E, [0.0, 0.03, 0.055]), add(E, [0.02, -0.05, 0.05])], [0.9, 0.3, 0.2], [0.9, 0.2, 0], [0.12, 0.17, 0.16, 0.12], { n: 3, amp: 0.012, seed: 3, t: 0.01 });
    swath(s, C, [add(E, [0.0, 0.05, -0.05]), add(E, [-0.05, -0.22, -0.07]), add(E, [-0.1, -0.5, -0.1]), U(262, 330, -0.1), U(258, 376, -0.09)], [1, 0, 0.3], [1, 0, 0], [0.14, 0.13, 0.13, 0.22, 0.32], { n: 4, amp: 0.024, seed: 7, t: 0.012 });
    swath(s, C, [add(E, [-0.12, 0.13, -0.1]), U(243, 240, -0.13), U(236, 300, -0.12), U(238, 376, -0.1)], [1, 0, 0], [1, 0, 0], [0.1, 0.2, 0.26, 0.3], { n: 4, amp: 0.026, seed: 5, t: 0.012 });
  });
  // kneeling woman who bears the garland on her shoulder; long hair under a fillet, cloth over the legs
  put(s, at(172, 377, 0.13), 46, (U) => ({ ...YOUNG, female: true, hair: 'bob', side: -3, twist: -6, lean: 4, head: { yaw: -46, pitch: 2, tilt: -2 }, traits: { nose: 1.0, chin: 1.0, hollow: -0.5, brow: -0.1 }, pelvis: [0, 0.4, -0.14], footR: [-0.1, 0.1, -0.26], kneeR: [-0.1, -1, 0.8], footL: [0.1, 0.07, 0.28], kneeL: [0.15, 1, 0.9], toes: 6,
    handR: U(198, 238, 0.405), elbowR: [-0.5, -1, 0.2], palmR: { palm: [0.2, -0.45, -0.85], dir: [0.55, 0.65, -0.4], curl: 0.55 }, handL: U(214, 262, 0.17), elbowL: [0.6, -1, 0] }), (c, C) => {
    const { j, T } = c, H = headOf(c), P = j.pelvis; for (const e of SIDES) s.ell(T(e * 0.074, 0.345, 0.085), [0.056, 0.055, 0.048], { k: 0.03 });
    crisp(s, 0.008, () => { const n = 16; s.tube(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return H(Math.sin(a) * 0.09, 0.09 - 0.016 * Math.cos(a), Math.cos(a) * 0.102 - 0.012); }), 0.011, { k: 0.002 }); });
    tubeCloth(s, C, add(P, [0.08, 0.02, 0.0]), j.kneeL, lerp(j.kneeL, j.footL, 0.95), { r: [0.115, 0.09, 0.085], amp: 0.014, long: 8, twist: 1.1, seed: 3, to: 0.72, cuff: false }); tubeCloth(s, C, add(P, [-0.08, 0.0, 0.0]), j.kneeR, j.footR, { r: [0.118, 0.1, 0.075], amp: 0.007, long: 8, twist: -1, seed: 5, to: 0.8, cuff: false });
    lay(s, C, [add(P, [-0.13, 0.06, -0.1]), add(P, [-0.19, -0.1, -0.04]), add(j.kneeR, [-0.1, 0.02, -0.12]), add(j.kneeR, [-0.09, -0.03, 0.0])], [add(P, [0.0, 0.1, 0.13]), add(lerp(P, j.kneeL, 0.5), [-0.1, 0.0, 0.05]), add(lerp(P, j.kneeL, 0.8), [-0.11, -0.14, 0.02]), add(j.kneeL, [-0.13, -0.3, -0.02])], 9, 0.0135, 14, { ends: [0.4, 0.7], out: [-0.75, 0.15, 0.6] });
    // folds from hip to hip and between the knees
    swath(s, C, [add(P, [0.17, 0.05, -0.1]), add(P, [0.17, 0.075, 0.05]), add(P, [0.04, 0.07, 0.15]), add(P, [-0.1, 0.05, 0.12]), add(P, [-0.18, 0.04, -0.02])], [0, 1, 0.2], [0, 1, 0.2], [0.08, 0.09, 0.09, 0.09, 0.08], { n: 2.6, amp: 0.014, seed: 2, t: 0.012 });
    lay(s, C, [add(P, [0.1, 0.09, 0.12]), add(lerp(P, j.kneeL, 0.6), [-0.05, 0.02, 0.02]), add(j.kneeL, [-0.06, -0.08, 0.02]), add(j.kneeL, [-0.07, -0.26, 0.0])], [add(P, [-0.12, 0.06, 0.12]), add(lerp(P, j.kneeR, 0.5), [0.0, 0.1, 0.03]), add(j.kneeR, [0.04, 0.1, 0.03]), add(j.kneeR, [0.07, -0.02, 0.09])], 7, 0.017, 4, { ends: [0.5, 0.8], out: [0, 0.6, 1] });
    hang(s, C, add(j.kneeL, [-0.02, -0.02, 0.05]), { len: 0.34, w: 0.16, w1: 0.26, n: 3, amp: 0.028, seed: 6, slant: -0.3 });
    s.detail(() => { for (let i = 0; i < 9; i++) { const t = i / 8, p = lerp(add(j.footR, [-0.05, -0.03, -0.05]), add(j.kneeR, [0.14, -0.05, 0.12]), t); s.tube([add(p, [-0.03, 0.05, -0.04]), add(p, [0, 0.0, 0.03 * Math.sin(i * 2.1)]), add(p, [0.06, -0.012, 0.03 + 0.02 * Math.sin(i * 3)])], [0.03, 0.026, 0.012], { k: 0.012 }); } }, C * 0.6);
  });
  garland(s, [[417, 163, 0.33], [405, 176, 0.35], [388, 205, 0.355], [362, 240, 0.355], [325, 266, 0.355], [288, 276, 0.34], [256, 264, 0.3], [228, 244, 0.28], [203, 234, 0.29], [186, 232, 0.24], [172, 233, 0.14], [160, 231, 0.05], [143, 236, 0.0], [120, 243, 0.06], [102, 233, 0.12], [91, 225, 0.14], [82, 234, 0.15], [82, 262, 0.16], [84, 300, 0.16]]);
}
export function rechts(s: Sculpt) {
  s.tone = BRONZE; s.nearTris = 72000; s.farTris = 2600;
  // standing youth with a hammer, a cloak over the right shoulder
  put(s, at(1010, 377, 0.02), -6, (U) => ({ ...YOUNG, muscle: 0.7, hair: 'short', side: 2, twist: -4, head: { yaw: -28, pitch: 8, tilt: -3 }, traits: { nose: 1.0, chin: 0.95, hollow: -0.6, brow: -0.1 }, pelvis: U(1022, 234, 0.0), footR: U(985, 366, 0.07), footL: U(1028, 366, -0.05), kneeR: [-0.35, 0, 1], kneeL: [0.1, 0, 1], toes: 24,
    handR: U(981, 212, 0.16), elbowR: [-0.6, -1, -0.5], holdR: [0.55, 0.45, -0.7], gripRadius: 0.017, handL: U(1050, 231, 0.2), elbowL: [1, -0.5, -0.4], palmL: { palm: [-0.2, -0.8, -0.3], dir: [-0.35, -0.7, 0.6], curl: 0.6 } }), (c, C, U) => {
    const { j } = c; toes(c, { toe: 24 }); c.s.ell(add(j.pelvis, [0, -0.09, 0.1]), [0.022, 0.034, 0.024], { k: 0.012 });
    crisp(s, 0.01, () => { const g = j.gripR, u = norm([0.55, 0.45, -0.7] as V3), h = add(g, mul(u, 0.085)); s.tube([add(g, mul(u, -0.16)), h], 0.014, { k: 0.003 }); s.slab(h, [0.065, 0.06, 0.13], 0.008, { k: 0.003, basis: [norm([0.63, -0.78, 0] as V3), u, norm([-0.5, -0.4, -0.75] as V3)] }); });
    const S = j.shoulderR, E = j.elbowR; tubeCloth(s, C, add(S, [0.02, 0.02, 0]), E, lerp(E, j.handR, 0.5), { r: [0.075, 0.066, 0.062], amp: 0.011, seed: 5, to: 0.5, cuff: false });
    swath(s, C, [add(S, [0.11, 0.06, -0.08]), add(S, [0.03, 0.07, 0.0]), add(S, [-0.05, 0.01, 0.05]), add(S, [-0.065, -0.14, 0.04])], [0.6, -0.2, 0.6], [1, 0, 0.3], [0.1, 0.15, 0.17, 0.16], { n: 3.4, amp: 0.012, seed: 3, t: 0.01 });
    swath(s, C, [add(S, [-0.02, 0.03, -0.08]), U(990, 210, -0.05), U(986, 270, -0.06), U(988, 330, -0.08), U(988, 376, -0.07)], [1, 0, 0.3], [1, 0, 0], [0.16, 0.2, 0.22, 0.27, 0.32], { n: 4.4, amp: 0.026, seed: 7, t: 0.012 });
    swath(s, C, [U(1012, 175, -0.1), U(1012, 250, -0.13), U(1010, 320, -0.12), U(1010, 376, -0.1)], [1, 0, 0], [1, 0, 0], [0.2, 0.26, 0.26, 0.3], { n: 4, amp: 0.024, seed: 11, t: 0.012 });
  });
  // kneeling man under the garland, the arm hanging, a cloth round the hips
  put(s, at(1083, 377, 0.13), -26, (U) => ({ ...YOUNG, girth: 0.92, muscle: 0.75, hair: 'cropped', side: 2, lean: 2, twist: 4, head: { yaw: -34, pitch: 4 }, traits: { nose: 1.05, chin: 1.05, hollow: -0.2, brow: 0.2 }, pelvis: [0.02, 0.42, -0.12], footR: [-0.13, 0.07, 0.3], kneeR: [-0.3, 1, 0.9], footL: [0.12, 0.1, -0.24], kneeL: [0.05, -1, 0.8], toes: 6,
    handL: U(1115, 330, 0.12), elbowL: [1, 0, -0.5], fistL: true, handR: U(1062, 240, 0.24), elbowR: [-0.7, -1, -0.5], palmR: { palm: [0, 0.9, 0.3], dir: [0.6, 0.3, 0.5], curl: 0.8 } }), (c, C) => {
    const { j } = c, P = j.pelvis; 
    tubeCloth(s, C, add(P, [-0.08, 0.02, 0.0]), lerp(P, j.kneeR, 0.55), lerp(P, j.kneeR, 0.86), { r: [0.118, 0.1, 0.09], amp: 0.014, long: 8, twist: 1.1, seed: 3, cuff: false }); tubeCloth(s, C, add(P, [0.08, 0.0, 0.0]), lerp(P, j.kneeL, 0.55), lerp(P, j.kneeL, 0.85), { r: [0.12, 0.105, 0.095], amp: 0.014, long: 8, twist: -1, seed: 5, cuff: false });
    swath(s, C, [add(P, [0.18, 0.05, -0.08]), add(P, [0.17, 0.07, 0.06]), add(P, [0.04, 0.065, 0.15]), add(P, [-0.1, 0.06, 0.13]), add(P, [-0.18, 0.05, -0.02])], [0, 1, 0.2], [0, 1, 0.2], [0.08, 0.09, 0.09, 0.09, 0.08], { n: 2.6, amp: 0.014, seed: 2, t: 0.012 });
    lay(s, C, [add(P, [0.13, 0.07, 0.1]), add(lerp(P, j.kneeL, 0.5), [0.04, 0.08, 0.05]), add(lerp(P, j.kneeL, 0.8), [0.03, 0.06, 0.06])], [add(P, [-0.12, 0.09, 0.12]), add(lerp(P, j.kneeR, 0.5), [0.05, 0.03, 0.04]), add(lerp(P, j.kneeR, 0.85), [0.06, -0.12, 0.0])], 6, 0.017, 9, { ends: [0.6, 0.9], out: [0, 0.6, 1] });
    hang(s, C, add(lerp(P, j.kneeR, 0.55), [0.05, 0.0, 0.04]), { len: 0.3, w: 0.14, w1: 0.2, n: 2.6, amp: 0.03, seed: 8, slant: 0.3 });
  });
  garland(s, [[830, 163, 0.33], [842, 176, 0.35], [860, 207, 0.355], [888, 242, 0.355], [922, 265, 0.355], [958, 274, 0.34], [995, 263, 0.31], [1030, 249, 0.29], [1052, 240, 0.28], [1070, 238, 0.24], [1082, 233, 0.13], [1094, 230, 0.04], [1110, 235, 0.0], [1130, 238, 0.06], [1146, 232, 0.12], [1155, 226, 0.14], [1163, 236, 0.15], [1163, 264, 0.16], [1161, 300, 0.16]]);
}
export function adler(s: Sculpt) { s.tone = 'bronzeDark'; s.nearTris = 7000; s.farTris = 260; s.at({ pos: [0, 0.03, 0.0], scale: 0.115 }, () => eagle(s, { spread: 1 })); }
void hipCloth;
const n: V3 = [0.98414, 0, 0.17738], u: V3 = [0.17738, 0, -0.98414], M: V3 = add([892.37, 0, -384.16], mul(u, 3.805));
const work = (id: string, name: string, about: string, build: Work['build'], x = 0, y = 7.62, z = 0): Work => { const p = add(M, add(mul(u, x), mul(n, z))); return { id, name, place: 'Stubenring 8-10', artist: 'not established', year: '1907', about, x: +p[0].toFixed(3), z: +p[2].toFixed(3), y, facing: bearing(79.78), photo: 'handelskammer-figuren', fixed: true, build }; };
export default works(
  work('handelskammer-balkon-links', 'Girl with flowers and kneeling woman', 'Bronzes beside the name of the Chamber of Commerce. A garland of laurel leads from the stone over the shoulder of the kneeling woman.', links),
  work('handelskammer-balkon-rechts', 'Youth with a hammer and kneeling man', 'Bronzes beside the name of the Chamber of Commerce. Trade and craft bear the garland together.', rechts),
);

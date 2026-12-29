import { works, type Work } from '../lib/work.ts';
import { add, bearing, crisp, figure, headOf, lerp, mul, norm, spline, sub, toes, SIDES, type Pose, type Sculpt, type V3 } from './alt-lib.ts';
import { kid } from './alt-rathaus.ts';
import { boss, cable, festoon, net, plate, scroll, type P2 } from '../ornament.ts';
import { mop, rand } from './hk-lib.ts';

/** The ship of commerce over the middle of the Ring front, two children with garlands on either side. After "Wirtschaftskammer Wien Detail 1".
 * Local metres: x from the middle, y over the ledges of the children, z from the front of the attic. */
const WHITE = '#d9d5cc', GOLD = 'gold', K = 2.3 / 1.6, PC = 0.02;
const at = (px: number, py: number, z: number): V3 => [(px - 802) * 0.00857, (587 - py) * 0.0088 - (z - 0.3) * 0.3, z];
/** thick garland of fruit and leaves: big leaves, apples, grapes */
function fruits(s: Sculpt, p: Array<[number, number, number]>, r: number | ((t: number) => number), seed: number) {
  const f = spline(p.map((v) => at(...v)), 7), R = typeof r === 'number' ? () => r : r, rnd = rand(seed), o = { m: WHITE, front: null };
  festoon(s, f, (t) => R(t) * 0.86, { leaf: 0.2, wide: 0.27, fruit: 0.12, ...o });
  let u = 0; for (let i = 1; i < f.length - 1; i++) { u += Math.hypot(...sub(f[i], f[i - 1])); if (u < 0.06) continue; u = 0;
    const t = norm(sub(f[i + 1], f[i - 1])), q = R(i / f.length), a = (rnd() - 0.5) * 2.6, side = norm([t[1], -t[0], 0.001]), out = norm(add(mul(side, Math.sin(a)), [0, 0, Math.cos(a)])), c = add(f[i], mul(out, q * 0.86)), up: V3 = norm([out[1] * t[2] - out[2] * t[1], out[2] * t[0] - out[0] * t[2], out[0] * t[1] - out[1] * t[0]]);
    if (rnd() < 0.42) for (let k = 0; k < 9; k++) { const b = k * 2.4, e = 0.026 * Math.sqrt(k); boss(s, add(c, add(mul(t, Math.cos(b) * e * 1.3), mul(up, Math.sin(b) * e))), t, up, out, [0.026, 0.026, 0.05 - e * 0.2], { ...o, n: 7 }); }
    else if (rnd() < 0.7) boss(s, c, t, up, out, [0.052, 0.052, 0.07], { ...o, n: 10 });
    else for (let k = 0; k < 4; k++) { const d = norm(add(mul(t, k % 2 ? -1 : 1), add(mul(up, (rnd() - 0.5) * 1.6), mul(out, 0.25)))); cable(s, [c, add(c, add(mul(d, 0.07), mul(out, 0.035))), add(c, add(mul(d, 0.15), mul(out, 0.03)))], (v) => 0.03 * Math.sin(Math.PI * (0.12 + 0.86 * v)), { ...o, n: 5, up: out, flat: 0.4 }); }
  }
}
const child = (s: Sculpt, p: V3, pose: (U: (px: number, py: number, z: number) => V3) => Pose) => kid(s, PC, { p, h: 2.3 }, { hair: 'cropped', ...pose((px, py, z) => mul(sub(at(px, py, z), p), 1 / K)) }, (c) => { toes(c, { toe: 16 }); mop(c, Math.round(p[0] * 7 + 50), { n: 50, r: 0.031, big: 1.6 }); });

export function links(s: Sculpt) {
  s.tone = WHITE; s.nearTris = 62000; s.farTris = 1800;
  child(s, [-4.62, 0, 0.3], (U) => ({ pelvis: U(265, 468, 0.26), side: -5, lean: 4, head: { yaw: -24, pitch: 24, tilt: -6 }, footL: U(258, 573, 0.28), footR: U(188, 545, 0.56), kneeR: [-0.35, 0.2, 1], handR: U(176, 430, 0.26), elbowR: [-1, 0.1, -0.2], palmR: { palm: [0, -0.9, 0.3], dir: [-0.9, -0.3, 0.2], curl: 0.4 }, handL: U(322, 446, 0.05), elbowL: [1, 0.2, -0.3], palmL: { palm: [0, -1, 0], dir: [0.7, -0.6, -0.2], curl: 0.2 } }));
  child(s, [-3.42, 0, 0.3], (U) => ({ pelvis: U(408, 465, 0.3), side: 3, lean: 6, twist: -10, head: { yaw: -22, pitch: 30, tilt: -14 }, footR: U(322, 575, 0.36), footL: U(394, 575, 0.36), kneeR: [-0.3, 0, 1], kneeL: [0.35, 0, 1], handL: U(440, 432, 0.56), elbowL: [1, -0.4, 0.1], palmL: { palm: [0.3, 0.3, -0.9], dir: [-0.5, -0.8, 0.1], curl: 0.6 }, handR: U(366, 428, 0.4), elbowR: [-0.8, -0.6, -0.3] }));
  fruits(s, [[704, 292, 0.32], [676, 304, 0.4], [656, 332, 0.42], [645, 380, 0.4], [622, 424, 0.36], [585, 454, 0.32], [540, 466, 0.3], [500, 450, 0.34], [472, 430, 0.42], [452, 416, 0.42]], (t) => 0.135 + 0.03 * Math.sin(Math.PI * t), 3);
  fruits(s, [[388, 362, 0.42], [380, 384, 0.6], [370, 420, 0.62], [356, 454, 0.62], [332, 486, 0.6], [300, 508, 0.56], [268, 508, 0.46], [236, 488, 0.3], [212, 462, 0.2], [196, 438, 0.16]], (t) => 0.145 + 0.03 * Math.sin(Math.PI * t), 5);
  fruits(s, [[176, 440, 0.22], [154, 430, 0.28], [130, 436, 0.32], [118, 462, 0.34], [118, 500, 0.33], [122, 535, 0.32], [124, 566, 0.3]], (t) => 0.13 + 0.05 * Math.sin(Math.PI * t * 0.9) - 0.09 * Math.max(0, t - 0.88) * 8, 8);
}
export function rechts(s: Sculpt) {
  s.tone = WHITE; s.nearTris = 62000; s.farTris = 1800;
  child(s, [3.6, 0, 0.3], (U) => ({ pelvis: U(1220, 466, 0.32), side: -3, twist: 6, head: { yaw: 26, pitch: 12, tilt: 12 }, footR: U(1192, 574, 0.3), footL: U(1268, 574, 0.2), kneeR: [0.7, 0, 1], kneeL: [0.2, 0, 1], handR: U(1168, 414, 0.56), elbowR: [-1, -0.2, 0.1], palmR: { palm: [0.2, -0.5, -0.8], dir: [0.5, -0.8, 0.2], curl: 0.5 }, handL: U(1274, 414, 0.5), elbowL: [1, -0.5, -0.1], palmL: { palm: [-0.3, -0.7, -0.5], dir: [-0.5, -0.7, 0.4], curl: 0.6 } }));
  child(s, [4.86, 0, 0.3], (U) => ({ pelvis: U(1366, 460, 0.3), side: 6, lean: 4, twist: 4, head: { yaw: -14, pitch: 20, tilt: 8 }, footR: U(1352, 574, 0.18), footL: U(1418, 572, 0.44), kneeL: [0.1, 0, 1], kneeR: [-0.1, 0, 1], handR: U(1325, 424, 0.4), elbowR: [-1, 0.1, -0.2], fistR: true, handL: U(1470, 424, 0.34), elbowL: [0.7, 0.1, 0.2], palmL: { palm: [0.1, -0.9, 0.2], dir: [0.85, -0.5, 0.2], curl: 0.5 } }));
  fruits(s, [[938, 290, 0.32], [954, 304, 0.42], [962, 344, 0.42], [970, 392, 0.4], [990, 432, 0.36], [1028, 464, 0.32], [1072, 466, 0.3], [1118, 454, 0.34], [1150, 438, 0.42], [1172, 424, 0.42]], (t) => 0.135 + 0.03 * Math.sin(Math.PI * t), 13);
  fruits(s, [[1234, 366, 0.42], [1246, 380, 0.58], [1256, 416, 0.62], [1266, 456, 0.62], [1290, 498, 0.6], [1326, 518, 0.55], [1366, 512, 0.42], [1394, 484, 0.26], [1410, 456, 0.18], [1420, 438, 0.14]], (t) => 0.145 + 0.03 * Math.sin(Math.PI * t), 15);
  fruits(s, [[1470, 432, 0.24], [1484, 422, 0.3], [1492, 440, 0.34], [1490, 470, 0.34], [1488, 505, 0.33], [1486, 532, 0.32], [1484, 556, 0.3]], (t) => 0.12 + 0.05 * Math.sin(Math.PI * t * 0.9) - 0.09 * Math.max(0, t - 0.88) * 8, 18);
}

const wide = (t: number) => 0.3 + 0.86 * Math.min(1, t / 0.36) ** 0.62 - 0.05 * Math.max(0, t - 0.7), deep = (t: number) => 0.5 + 0.42 * t;
/** place on the hull: t = height 0..1, x across, q = out of its surface */
const hull = (t: number, x: number, q = 0): V3 => { const a = Math.min(1, Math.abs(x) / wide(t)); return [x, 0.22 + (1.95 + 0.33 * (1 - a) ** 1.4) * t, 0.04 + deep(t) * (1 - a ** 1.9) + q]; };
export function ship(s: Sculpt) {
  s.tone = WHITE; s.nearTris = 52000; s.farTris = 2200;
  const W = { m: WHITE, front: null, far: true }, G = { m: GOLD, front: null, far: true }, fine = { m: WHITE, front: null, ao: 0.62 }, gold = { m: GOLD, front: null };
  net(s, Array.from({ length: 19 }, (_, i) => Array.from({ length: 33 }, (_, j) => hull(i / 18, (j / 16 - 1) * wide(i / 18)))), W);
  // seams of the planks in lozenges
  for (const e of SIDES) for (let i = -2; i < 5; i++) for (const d of [-1, 1]) { const p: V3[] = []; for (let k = 0; k <= 24; k++) { const t = 0.02 + (k / 24) * 0.86, x = 0.2 + (d > 0 ? i * 0.3 + t * 1.15 : (i + 2) * 0.3 + 0.1 - t * 1.15 + 0.4); if (x > 0.24 && x < wide(t) * 0.97) p.push(hull(t, e * x, 0.001)); } if (p.length > 2) cable(s, p, 0.0085, { ...fine, n: 4 }); }
  // gilded rail and the flanges of the stem
  const flange = (t: number) => 0.27 + 0.05 * t + 0.62 * Math.max(0, (t - 0.55) / 0.45) ** 3.2;
  net(s, Array.from({ length: 21 }, (_, i) => { const t = -0.02 + (i / 20) * 0.96; return Array.from({ length: 13 }, (_, j) => hull(Math.max(0, t), (j / 6 - 1) * Math.min(flange(t), wide(Math.max(0, t))), 0.03 + (j === 0 || j === 12 ? -0.045 : 0))); }), G);
  for (const e of SIDES) net(s, [[0.84, -0.03], [0.845, 0.045], [0.9, 0.065], [0.97, 0.065], [1.03, 0.05], [1.035, -0.15]].map(([t, q]) => Array.from({ length: 15 }, (_, j) => { const v = hull(t, e * (0.24 + (j / 14) * (wide(1) - 0.24 + 0.03)), q); return v; })), G);
  // stem: canted post with a keel shoe
  const post = (t: number): V3 => { const v = hull(t, 0, 0.02); return v; };
  net(s, Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * 0.93, c = post(t), w = 0.13 + 0.05 * Math.max(0, t - 0.75) * 4; return ([[-1.35, 0], [-1.3, 0.06], [-0.95, 0.075], [-0.8, 0.17], [0.8, 0.17], [0.95, 0.075], [1.3, 0.06], [1.35, 0]] as P2[]).map(([a, q]): V3 => [a * w, c[1], c[2] + q]); }), { ...G, crease: 20 });
  s.piece(() => { s.slab([0, 0.2, 0.72], [0.34, 0.42, 0.3], 0.02, { m: GOLD, k: 0.01 }); s.slab([0, 0.17, 0.86], [0.24, 0.34, 0.2], 0.025, { m: GOLD, k: 0.01 }); s.slab([0, 2.32, 0.98], [0.62, 0.1, 0.5], 0.012, { m: GOLD, k: 0.004 }); s.slab([0, 2.2, 0.98], [0.44, 0.16, 0.42], 0.012, { m: GOLD, k: 0.004 }); }, 0.022);
  // figurehead: bust of a woman in heavy plaits and a high crown
  const k = 2.1; s.at({ pos: [0, -0.24, 0.86], scale: k }, () => { const c = 0.0225 * k ** 0.7;
    s.piece(() => { figure(s, c, { female: true, dress: 'nude', hair: 'bun', skin: GOLD, hairTone: GOLD, tone: GOLD, headScale: 1.12, neck: 0.03, muscle: 0.2, traits: { nose: 1.1, long: 1.05, hollow: 0.1, chin: 1.1, jaw: 1.05, lips: 1.1, brow: 0.2 }, head: { pitch: 3 }, handL: [0.2, 0.9, -0.2], handR: [-0.2, 0.9, -0.2] } as Pose, (f) => { const H = headOf(f), O = { m: GOLD, k: 0.003 };
      for (const e of SIDES) s.ell(f.T(e * 0.077, 0.335, 0.085), [0.062, 0.06, 0.055], { k: 0.028, m: GOLD });
      crisp(s, 0.007, () => {
        // two arches of small blocks round the brow
        for (const [n, r, y, z, b] of [[17, 0.118, 0.052, 0.062, 0.017], [19, 0.143, 0.055, 0.03, 0.021]] as const) for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * 3.7, x = Math.sin(a), v = Math.cos(a); s.at({ pos: H(x * r, y + v * r * 0.92, z - 0.03 * Math.abs(x)), rz: (-a * 180) / Math.PI }, () => s.slab([0, 0, 0], [b * 1.15, b * 2, b * 1.7], 0.004, O)); }
        // plaits: strings of beads
        for (const e of SIDES) for (let q = 0; q < 5; q++) { const p = spline([H(e * (0.108 + q * 0.004), 0.03, 0.055 - q * 0.036), H(e * (0.118 + q * 0.008), -0.08, 0.05 - q * 0.034), H(e * (0.148 + q * 0.014), -0.19, 0.06 - q * 0.034), H(e * (0.2 + q * 0.02), -0.27, 0.075 - q * 0.036)], 6); s.tube(p, 0.014, O); p.forEach((v, i) => s.ell(add(v, [0, 0, 0.004]), [0.0205, 0.0135, 0.0205], { ...O, k: 0.002 + 0 * i })); }
        s.ball(H(0, 0.185, 0.045), 0.026, O); s.tube([H(0, 0.19, 0.03), H(0, 0.25, 0.02)], [0.03, 0.045], O); s.slab(H(0, 0.27, 0.01), [0.11, 0.028, 0.07], 0.004, O); for (const e of [-1, 0, 1]) s.ell(H(e * 0.035, 0.225, 0.05), [0.014, 0.024, 0.014], O);
      }); });
      // sawn off under the breast and through the shoulders
      s.slab([0, 0.6, 0], [2, 1.24, 2], 0.004, { m: GOLD, cut: true }); for (const e of SIDES) s.slab([e * 0.685, 1.1, 0], [1, 1.3, 2], 0.004, { m: GOLD, cut: true }); s.slab([0, 1.1, -0.6], [2, 3, 1], 0.004, { m: GOLD, cut: true });
    }, c); });
  // post behind the head, cheeks with great volutes
  s.piece(() => { s.slab([0, 3.35, 0.45], [0.36, 1.1, 0.5], 0.01, { m: WHITE, k: 0.005 }); s.slab([0, 3.86, 0.48], [0.42, 0.14, 0.62], 0.01, { m: WHITE, k: 0.005 }); }, 0.03);
  for (const e of SIDES) { const p: P2[] = spline([[0.2, 3.5, 0], [0.42, 3.52, 0], [0.62, 3.2, 0], [0.82, 2.75, 0], [1.14, 2.42, 0]], 5).map(([x, y]): P2 => [e * x, y]);
    plate(s, [...p, [e * 1.14, 2.15], [e * 0.2, 2.15]], 0.12, 0.34, { ...W });
    scroll(s, [e * 0.42, 3.38, 0.38], [e, 0, 0], [0, 1, 0], 0.27, -1, { m: WHITE, w: 0.115, turns: 1.4, a0: 1.3, deep: 1.6, front: null, far: true, lead: spline([[1.14, 2.42, 0], [0.86, 2.72, 0], [0.68, 3.12, 0], [0.52, 3.48, 0]], 5).map(([x, y]): V3 => [e * x, y, 0.37]) });
    cable(s, spline([[1.02, 2.4, 0], [0.76, 2.7, 0], [0.58, 3.06, 0], [0.47, 3.26, 0]], 5).map(([x, y]): V3 => [e * x, y, 0.35]), 0.03, fine); }
  // oars: three a side
  for (const e of SIDES) for (let i = 0; i < 3; i++) { const a: V3 = [e * (1.04 - i * 0.07), 1.5 - i * 0.1, 0.3 + i * 0.1], b: V3 = [e * (2.38 - i * 0.29), 0.05, 0.42 + i * 0.03], d = norm(sub(b, a)), L = Math.hypot(...sub(b, a)), up: V3 = [0, 0, 1];
    cable(s, Array.from({ length: 21 }, (_, q) => add(a, mul(d, (L * q) / 20))), (t) => t < 0.42 ? 0.05 : 0.05 + 0.15 * Math.min(1, (t - 0.42) / 0.5) ** 0.8, { ...W, n: 8, up, flat: 0.42 });
    const x = norm([-d[1], d[0], 0]), M = lerp(a, b, 0.5); for (const h of [-1, 1]) scroll(s, add(add(M, mul(x, h * 0.05)), [0, 0, 0.045]), x, d, 0.045, h, { ...fine, w: 0.022, turns: 1.1, a0: h > 0 ? 0 : Math.PI });
    for (const h of [-0.5, 0.5]) cable(s, [0.56, 0.7, 0.84, 0.97].map((t) => add(add(a, mul(d, L * t)), add(mul(x, h * 0.2 * (t - 0.4)), [0, 0, 0.022 + 0.055 * (t - 0.42)]))), 0.012, fine);
    s.piece(() => s.ball(a, 0.075, { m: WHITE }), 0.03); }
  // running waves, gilded
  s.piece(() => s.slab([0, -0.195, 0.3], [4.96, 0.22, 0.62], 0.012, { m: GOLD, k: 0.004 }), 0.04);
  for (let i = 0; i < 17; i++) { const x = -2.32 + i * 0.29; scroll(s, [x, -0.005, 0.6], [1, 0, 0], [0, 1, 0], 0.085, -1, { ...gold, w: 0.045, turns: 1.2, a0: 2.4, lead: [[x - 0.2, -0.085, 0.6], [x - 0.13, -0.05, 0.6], [x - 0.09, 0.0, 0.6]] }); }
}
const X = 892.015, Z = -388.12, work = (id: string, name: string, about: string, build: Work['build']): Work => ({ id, name, place: 'Stubenring 8-10', artist: 'not established', year: '1907', about, x: X, z: Z, y: 26.58, facing: bearing(80), photo: 'handelskammer-figuren', fixed: true, build });
export default works(
  work('handelskammer-schiff', 'Ship of commerce', 'White hull with gilded stem and rail over the Ring front of the Chamber of Commerce, a gilded woman as its figurehead.', ship),
  work('handelskammer-kinder-links', 'Two children with a garland, left of the ship', 'Children on the attic of the Chamber of Commerce draw a garland of fruit away from the ship.', links),
  work('handelskammer-kinder-rechts', 'Two children with a garland, right of the ship', 'Children on the attic of the Chamber of Commerce draw a garland of fruit away from the ship.', rechts),
);

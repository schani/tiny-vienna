import { works, type Work } from '../lib/work.ts';
import { add, crisp, figure, headOf, lerp, mul, norm, strand, sub, toes, type Fig, type Pose, type Sculpt, type V3 } from './alt-lib.ts';
import { throwOver } from './rest-lib.ts';

/** Former War Ministry, the two gables: high reliefs in the triangle over the side blocks (1909-13), after photographs of 2006 and 2018 in reference/photos/stubenring-giebel. Metres; origin on the wall in the middle of the gable at y 31.35, on the moulding; +X is right as seen from the Ring. */
const ST = '#d9d2c3', C = 0.019;
type Q = { p: V3; ry?: number; rz?: number; rx?: number; h: number };
/** a figure h metres tall when it stands; `prone` lays it down */
const man = (s: Sculpt, q: Q, o: Pose, f?: (c: Fig) => void) => { const k = q.h / 1.8; s.at({ pos: q.p, ry: q.ry, rz: q.rz, rx: q.rx, scale: k }, () => figure(s, C * k ** 0.75, { dress: 'nude', muscle: 1.5, girth: 1.3, headScale: 1.3, hair: 'curly', toes: 8, ...o } as Pose, (c) => { if (!(o as { bare?: boolean }).bare) toes(c); f?.(c); })); };
/** cloth over rows of points, folds running from the first row to the last */
const cloth = (s: Sculpt, rows: V3[][], folds: number, amp: number, seed: number) => throwOver(s, rows, { folds, amp, thick: 0.05, top: 0.55, seed, clear: 0.01, hem: 0.03 }, 0.034);
/** cloth about the hips and over the thighs of a figure, in its own frame */
const hips = (c: Fig, to: number, seed: number) => {
  const { s, j, T } = c, L = T(0.09, -0.03, 0), R = T(-0.09, -0.03, 0), row = (t: number): V3[] => { const l = lerp(L, j.kneeL, t), r = lerp(R, j.kneeR, t), g = 0.115 - 0.02 * t; return [add(r, [-g, -0.02, -0.03]), add(r, [-g * 0.6, 0.02, g * 0.9]), add(r, [0.02, 0.02, g * 1.05]), add(lerp(l, r, 0.5), [0, -0.05 * t, 0.07]), add(l, [-0.02, 0.02, g * 1.05]), add(l, [g * 0.6, 0.02, g * 0.9]), add(l, [g, -0.02, -0.03])]; };
  throwOver(s, [[T(-0.18, 0.02, -0.03), T(-0.14, 0.03, 0.1), T(-0.06, 0.02, 0.15), T(0, 0.01, 0.155), T(0.06, 0.02, 0.15), T(0.14, 0.03, 0.1), T(0.18, 0.02, -0.03)], row(0.3), row(0.65), row(to)], { folds: 8, amp: 0.028, thick: 0.03, top: 0.5, seed, clear: 0.006, hem: 0.03 }, 0.019);
  strand(s, [T(-0.17, 0.02, 0.05), T(-0.08, -0.01, 0.15), T(0.03, 0.0, 0.16), T(0.14, 0.04, 0.11), T(0.18, 0.06, 0.02)], [0.03, 0.036, 0.04, 0.036, 0.03], { k: 0.015, folds: { n: 4, amp: 0.008, twist: 3 } });
};
/** low mounds of earth, arms and smoke that tie the figures to the ground of the relief */
const ground = (s: Sculpt, w: number) => s.piece(() => {
  for (let i = 0; i < 17; i++) { const x = -w + (i / 16) * 2 * w; s.ell([x, 0.03, 0.24], [0.5, 0.1 + 0.04 * Math.sin(i * 2.7), 0.24], { k: 0.08 }); }
}, 0.055);
const begin = (s: Sculpt) => { s.tone = ST; s.nearTris = 110000; s.farTris = 2600; };

/** north: a crowned warrior stands over broken arms; at his right captives, one of them pleading, at his left an old man with a bowl and a mourner with the dead */
const nord = (s: Sculpt) => {
  begin(s); ground(s, 5.7);
  // warrior
  man(s, { p: [0.05, 0.22, 0.26], h: 2.98 }, { girth: 1.22, headScale: 1.2, hair: 'curly', beard: 'short', age: 0.3, side: -3, twist: -8, lean: -2, head: { yaw: -6, pitch: 8, tilt: -3 }, footR: [-0.26, 0.08, 0.06], kneeR: [-0.5, 0, 1], footL: [0.17, 0.08, 0.02], kneeL: [0.3, 0, 1], handR: [-0.34, 1.0, 0.16], elbowR: [-1, 0, -0.5], fistR: true, handL: [0.24, 1.06, 0.12], elbowL: [1, 0.15, -0.3], fistL: true } as Pose, (c) => {
    hips(c, 0.5, 4); const { j, T } = c;
    strand(s, [T(-0.17, 0.42, 0.06), T(-0.05, 0.4, 0.13), T(0.08, 0.33, 0.13), T(0.17, 0.22, 0.09)], 0.024, { k: 0.01, folds: { n: 3, amp: 0.005 } });
    crisp(s, 0.013, () => { const h = j.head; s.ring(add(h, [0, 0.105, -0.005]), 0.112, 0.02, j.headUp, { k: 0.004 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; s.tube([add(h, [Math.sin(a) * 0.112, 0.105, Math.cos(a) * 0.112]), add(h, [Math.sin(a) * 0.12, 0.145, Math.cos(a) * 0.12])], [0.03, 0.018], { k: 0.004 }); } });
  });
  // mantle: from both shoulders down behind him, thrown over the right forearm
  cloth(s, [[[-0.6, 2.5, 0.12], [-0.42, 2.52, 0.3], [-0.3, 2.46, 0.36]], [[-0.98, 2.05, 0.16], [-0.72, 2.1, 0.46], [-0.5, 2.0, 0.42]], [[-1.02, 1.6, 0.2], [-0.76, 1.6, 0.5], [-0.5, 1.55, 0.4]], [[-0.98, 1.0, 0.18], [-0.72, 0.95, 0.46], [-0.5, 1.0, 0.34]], [[-0.8, 0.35, 0.18], [-0.62, 0.38, 0.4], [-0.44, 0.45, 0.28]]], 4, 0.09, 3);
  cloth(s, [[[0.32, 2.5, 0.12], [0.5, 2.42, 0.14], [0.7, 2.25, 0.08]], [[0.45, 1.6, 0.14], [0.72, 1.6, 0.26], [0.98, 1.4, 0.1]], [[0.5, 0.9, 0.14], [0.86, 0.85, 0.28], [1.2, 0.75, 0.1]], [[0.45, 0.2, 0.2], [0.95, 0.15, 0.34], [1.45, 0.12, 0.14]]], 6, 0.09, 9);
  // arms he stands on
  for (const [x, y, z, r, rz, ry] of [[-0.62, 0.26, 0.5, 0.34, 20, -14], [0.72, 0.28, 0.5, 0.36, -24, 16]]) s.at({ pos: [x, y, z], ry, rz, rx: -28 }, () => s.piece(() => { s.ell([0, 0, 0], [r, r * 0.8, 0.09], { k: 0.01 }); s.ring([0, 0, 0.01], r * 0.93, 0.035, [0, 0, 1], { k: 0.012 }); s.ell([0, 0, 0.08], [r * 0.36, r * 0.32, 0.07], { k: 0.02 }); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; s.ball([Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.55, 0.07], 0.035, { k: 0.015 }); } }, 0.03));
  s.piece(() => { s.ell([0.05, 0.2, 0.46], [0.19, 0.18, 0.2], { k: 0.01 }); s.ell([0.05, 0.1, 0.62], [0.13, 0.13, 0.12], { k: 0.01, cut: true }); s.ring([0.05, 0.12, 0.48], 0.2, 0.03, [0, 1, 0.3], { k: 0.01 }); strand(s, [[0.05, 0.26, 0.64], [0.05, 0.42, 0.5], [0.05, 0.4, 0.3]], [0.03, 0.06, 0.05], { k: 0.01 }); s.tube([[-1.15, 0.1, 0.42], [-0.35, 0.42, 0.46]], 0.035, { k: 0.01 }); s.tube([[0.35, 0.44, 0.46], [1.25, 0.08, 0.42]], 0.04, { k: 0.01 }); }, 0.032);
  // pleading man in low relief, both arms toward the victor
  man(s, { p: [-1.86, 0.0, -0.02], h: 2.5, ry: 58 }, { bare: true, lean: 26, head: { yaw: -26, pitch: -6 }, pelvis: [0, 0.76, 0], footR: [-0.12, 0.08, -0.3], footL: [0.12, 0.08, 0.24], handL: [0.2, 1.42, 0.62], elbowL: [0.5, -1, 0], palmL: { palm: [-0.4, 0.8, 0], dir: [0, 0.3, 1], curl: 0.3, spread: 0.3 }, handR: [-0.26, 1.22, 0.56], elbowR: [-0.5, -1, 0], palmR: { palm: [0.4, 0.8, 0], dir: [0, 0.1, 1], curl: 0.3, spread: 0.3 } } as unknown as Pose, (c) => hips(c, 0.9, 12));
  cloth(s, [[[-2.05, 1.2, 0.05], [-1.75, 1.22, 0.24], [-1.5, 1.12, 0.05]], [[-2.05, 0.6, 0.14], [-1.65, 0.6, 0.26], [-1.25, 0.6, 0.1]], [[-1.95, 0.1, 0.2], [-1.5, 0.08, 0.28], [-1.0, 0.1, 0.12]]], 5, 0.07, 17);
  // bearded captive sitting with crossed legs, arms folded, a head behind his shoulder
  man(s, { p: [-3.0, 0.02, 0.26], h: 3.05, ry: 16 }, { pelvis: [0, 0.18, -0.02], beard: 'full', age: 0.6, lean: 26, side: 5, twist: -6, head: { yaw: -26, pitch: 14, tilt: 8 }, footL: [-0.16, 0.08, 0.36], kneeL: [1, 0.35, 0.5], footR: [0.2, 0.09, 0.3], kneeR: [-1, 0.5, 0.5], handR: [0.1, 0.52, 0.3], elbowR: [-1, -0.2, 0.2], handL: [-0.12, 0.46, 0.33], elbowL: [1, -0.3, 0.2] } as Pose, (c) => hips(c, 0.7, 6));
  man(s, { p: [-2.5, 0.2, -0.05], h: 2.5, ry: 20 }, { bare: true, pelvis: [0, 0.55, 0], lean: 8, hair: 'long', head: { yaw: 20, pitch: 10 }, footL: [0.12, 0.08, 0.1], footR: [-0.12, 0.08, 0.1], handR: [-0.2, 0.7, 0.2], handL: [0.2, 0.7, 0.2] } as unknown as Pose);
  cloth(s, [[[-3.42, 1.5, -0.02], [-3.32, 1.56, 0.08], [-3.2, 1.5, 0.12]], [[-3.66, 0.9, 0.04], [-3.5, 0.95, 0.24], [-3.32, 0.92, 0.24]], [[-3.72, 0.1, 0.16], [-3.52, 0.08, 0.34], [-3.3, 0.1, 0.3]]], 3, 0.07, 21);
  // youth lying on his elbow in the corner
  man(s, { p: [-4.05, 0.12, 0.3], h: 2.3, ry: -62 }, { pelvis: [0, 0.14, 0.1], lean: -28, side: 6, twist: 30, head: { yaw: 46, pitch: 14, tilt: 6 }, footR: [-0.12, 0.1, 0.92], kneeR: [-0.3, 1, 0.2], footL: [0.1, 0.1, 0.96], kneeL: [0.3, 1, 0], handR: [-0.1, 0.32, 0.36], elbowR: [-1, 0, 0], handL: [0.34, 0.08, -0.12], elbowL: [0.5, 0.2, -1] } as Pose, (c) => hips(c, 1, 14));
  cloth(s, [[[-4.42, 0.56, 0.2], [-4.42, 0.46, 0.5], [-4.4, 0.1, 0.56]], [[-4.95, 0.42, 0.18], [-4.95, 0.3, 0.4], [-4.9, 0.08, 0.46]], [[-5.6, 0.16, 0.14], [-5.6, 0.12, 0.28], [-5.6, 0.04, 0.32]]], 4, 0.05, 25);
  // old man in a mantle, bent, a bowl in his hands
  man(s, { p: [1.72, 0.0, 0.2], h: 2.65, ry: -44 }, { pelvis: [0, 0.74, -0.08], hair: 'bald', beard: 'long', age: 0.95, lean: 34, head: { yaw: 8, pitch: 12 }, footL: [0.12, 0.08, 0.02], footR: [-0.12, 0.08, 0.14], handR: [-0.1, 0.86, 0.5], elbowR: [-0.6, -1, 0], palmR: { palm: [0, 1, 0], dir: [0.2, 0, 1], curl: 0.4 }, handL: [0.12, 0.86, 0.48], elbowL: [0.6, -1, 0], palmL: { palm: [0, 1, 0], dir: [-0.2, 0, 1], curl: 0.4 } } as Pose, (c) => { s.detail(() => { s.ell([0.0, 0.93, 0.62], [0.13, 0.075, 0.13], { k: 0.01 }); s.ell([0, 1.0, 0.62], [0.1, 0.07, 0.1], { k: 0.004, cut: true }); }, 0.02); void c; });
  cloth(s, [[[1.42, 2.0, 0.24], [1.66, 2.08, 0.2], [1.92, 1.9, 0.0]], [[1.42, 1.55, 0.6], [1.84, 1.6, 0.54], [2.16, 1.45, 0.1]], [[1.36, 0.8, 0.5], [1.76, 0.8, 0.54], [2.14, 0.8, 0.2]], [[1.34, 0.08, 0.42], [1.74, 0.06, 0.52], [2.14, 0.08, 0.26]]], 6, 0.085, 29);
  // mourner holding the fallen man under the shoulders
  man(s, { p: [2.52, 0.02, 0.1], h: 2.7, ry: 40 }, { pelvis: [0, 0.48, -0.02], lean: 34, side: 4, head: { yaw: 6, pitch: 20, tilt: 4 }, hair: 'short', footL: [0.14, 0.08, 0.3], kneeL: [0.4, 0.6, 1], footR: [-0.14, 0.08, -0.3], kneeR: [-0.3, 0, 1], handL: [0.3, 0.72, 0.66], elbowL: [0.7, 0.2, 0.2], handR: [-0.02, 0.5, 0.5], elbowR: [-1, -0.2, 0.3] } as Pose, (c) => hips(c, 0.9, 8));
  cloth(s, [[[2.28, 1.56, 0.0], [2.42, 1.62, 0.12], [2.56, 1.5, 0.24]], [[2.12, 0.75, 0.2], [2.34, 0.75, 0.44], [2.56, 0.7, 0.44]], [[2.08, 0.06, 0.24], [2.36, 0.05, 0.48], [2.66, 0.08, 0.5]]], 4, 0.075, 33);
  fallen(s, [2.82, 0.42, 0.42], 1, 37);
};
/** dead man lying on the ground, his head at p, the legs pointing to side e under a cloth */
function fallen(s: Sculpt, p: V3, e: 1 | -1, seed: number) {
  const X = (x: number, y: number, z: number): V3 => [p[0] + e * x, p[1] + y, p[2] + z];
  // his own up points along +-X, raised at the chest
  s.at({ pos: X(2.3, -0.34, 0.0), rz: e * 72, scale: 1.42 }, () => figure(s, C * 1.2, { dress: 'nude', muscle: 1.5, girth: 1.22, headScale: 1.2, hair: 'curly', lean: -4, side: e * -10, twist: e * 26, head: { yaw: e * 34, pitch: -24, tilt: e * -8 }, footL: [0.1, 0.1, 0.0], footR: [-0.1, 0.12, 0.06], kneeL: [e > 0 ? 0.2 : 0.6, 0, 1], kneeR: [e > 0 ? -0.6 : -0.2, 0, 1], handL: [0.3, 0.86, 0.2], handR: [-0.3, 0.86, 0.2] } as Pose, () => {}));
  cloth(s, [[X(0.98, 0.36, -0.3), X(1.0, 0.34, 0.06), X(1.0, 0.06, 0.26), X(1.02, -0.36, 0.26)], [X(1.4, 0.48, -0.3), X(1.4, 0.44, 0.04), X(1.42, 0.06, 0.26), X(1.42, -0.38, 0.26)], [X(1.95, 0.2, -0.3), X(1.95, 0.16, 0.04), X(1.92, -0.12, 0.2), X(1.9, -0.38, 0.2)], [X(2.7, -0.2, -0.3), X(2.7, -0.22, 0.0), X(2.66, -0.3, 0.12), X(2.64, -0.42, 0.12)]], 5, 0.06, seed);
}
/** south: despair rises over the battle with both arms about the head; fighters at the left, men carrying and mourning at the right, the dead in the corners */
const sued = (s: Sculpt) => {
  begin(s); ground(s, 5.7);
  // the tall man: naked, slanting from the head at the left to the feet at the right, both arms thrown round his head
  man(s, { p: [0.92, 0.06, 0.26], h: 2.9, rz: 17 }, { muscle: 1.7, girth: 1.22, headScale: 1.18, lean: -3, side: -5, twist: 6, head: { yaw: -16, pitch: 10, tilt: -2 }, footR: [-0.12, 0.08, 0.14], footL: [0.1, 0.08, -0.1], kneeR: [-0.3, 0, 1], kneeL: [0.2, 0, 1], handR: [-0.05, 1.89, 0.03], elbowR: [-1, 0.3, 0.05], palmR: { palm: [0, -1, 0], dir: [1, 0.15, 0], curl: 0.4 }, handL: [0.13, 1.72, 0.04], elbowL: [1, 0.1, 0.1], palmL: { palm: [-1, 0, 0], dir: [-0.5, 0.85, 0], curl: 0.5 } } as Pose);
  cloth(s, [[[0.4, 2.1, 0.0], [0.62, 2.16, 0.12], [0.86, 2.1, 0.04]], [[0.5, 1.6, 0.04], [0.82, 1.62, 0.16], [1.2, 1.56, 0.04]], [[0.72, 1.0, 0.04], [1.0, 0.95, 0.2], [1.3, 1.02, 0.04]], [[0.86, 0.45, 0.06], [1.1, 0.36, 0.2], [1.36, 0.42, 0.06]]], 5, 0.09, 7);
  // torn mantle blown to the left like a flame
  s.piece(() => { for (const p of [[[-0.05, 1.75, 0.08], [-0.45, 1.75, 0.14], [-0.75, 2.05, 0.1], [-0.8, 2.4, 0.06]], [[-0.05, 1.6, 0.1], [-0.55, 1.5, 0.16], [-0.95, 1.7, 0.1], [-1.05, 2.0, 0.05]], [[0.05, 1.4, 0.12], [-0.4, 1.3, 0.18], [-0.85, 1.35, 0.12], [-1.15, 1.6, 0.05]]] as V3[][]) strand(s, p, [0.12, 0.13, 0.09, 0.02], { k: 0.04, squash: [[0, 0, 1], 0.6], folds: { n: 4, amp: 0.02, twist: 2 } }); }, 0.036);
  // crouching man in a crested helmet, a club in front of him, his bent back to the street
  man(s, { p: [0.0, 0.05, 0.3], h: 2.75, ry: -112 }, { pelvis: [0, 0.56, -0.12], lean: 62, side: -4, twist: 10, hair: 'bald', head: { yaw: 14, pitch: 14 }, footL: [0.14, 0.08, 0.3], kneeL: [0.4, 0.5, 1], footR: [-0.14, 0.08, -0.34], kneeR: [-0.4, 0, 1], handL: [0.2, 0.5, 0.72], elbowL: [1, -0.4, 0], fistL: true, handR: [-0.24, 0.62, 0.8], elbowR: [-1, 0.4, 0], fistR: true } as Pose, (c) => {
    const H = headOf(c), q = 1.18, h = (x: number, y: number, z: number) => H(x * q, y * q, z * q); hips(c, 0.35, 11);
    s.detail(() => { s.ell(h(0, 0.07, -0.02), [0.14, 0.13, 0.155], { k: 0.006, basis: [H.x, H.u, H.f] }); s.sheet([0, 1].map((u) => [-1, -0.5, 0, 0.5, 1].map((v) => h(v * (0.11 - 0.03 * u), 0.055 + 0.03 * u, 0.06 + (0.05 + 0.09 * u) * Math.sqrt(1.05 - v * v)))), 0.02, { k: 0.006 }); s.sheet([0, 1].map((u) => [-1, 0, 1].map((v) => h(v * 0.1, -0.02 - 0.07 * u, -0.09 - 0.07 * u + 0.05 * v * v))), 0.02, { k: 0.01 }); strand(s, [h(0, 0.17, 0.09), h(0, 0.215, 0.0), h(0, 0.17, -0.12), h(0, 0.06, -0.19)], [0.015, 0.032, 0.035, 0.015], { k: 0.01, folds: { n: 5, amp: 0.008, twist: 0 } }); }, 0.012 * s.scale, 0.8);
  });
  s.piece(() => s.tube([[-0.72, 0.98, 0.46], [-1.0, 1.06, 0.42], [-1.28, 1.14, 0.36]], [0.05, 0.075, 0.09], { k: 0.012 }), 0.032);
  // wrestler thrown back on his hip, the right arm stretched out over the dead man, the face turned up to those behind him
  man(s, { p: [-2.2, 0.0, 0.3], h: 2.7, ry: -8 }, { bare: true, pelvis: [0, 0.3, 0], side: -36, lean: -4, twist: 8, head: { yaw: 44, pitch: -14, tilt: -4 }, footL: [-0.26, 0.07, 0.2], kneeL: [1, -0.2, 0.7], footR: [0.3, 0.1, -0.1], kneeR: [0.4, 1, 0.4], handR: [-1.04, 0.5, 0.1], elbowR: [-0.2, 1, 0.2], palmR: { palm: [0, -1, 0.2], dir: [-1, 0.1, 0.1], curl: 0.35 }, handL: [0.12, 0.72, 0.02], elbowL: [1, 0, -0.4] } as unknown as Pose);
  // behind him a man with a round shield, leaning the same way, and the head of a third
  man(s, { p: [-1.48, 0.0, 0.04], h: 2.75, ry: -6 }, { bare: true, beard: 'short', pelvis: [0, 0.52, 0], side: -26, lean: 4, twist: -8, head: { yaw: -20, pitch: 6, tilt: -8 }, footL: [0.32, 0.08, 0.16], kneeL: [0.4, 0.6, 1], footR: [-0.05, 0.08, 0.1], kneeR: [-0.4, 0.4, 1], handR: [-0.12, 0.56, 0.36], elbowR: [-1, 0.1, 0.2], fistR: true, handL: [0.06, 0.62, 0.34], elbowL: [1, 0.7, 0.2], fistL: true } as unknown as Pose);
  s.piece(() => { s.at({ pos: [-1.44, 1.22, -0.06], ry: 14 }, () => { s.ell([0, 0, 0], [0.55, 0.55, 0.08], { k: 0.01 }); s.ring([0, 0, 0.03], 0.52, 0.035, [0, 0, 1], { k: 0.01 }); s.ell([0, 0, 0.1], [0.46, 0.46, 0.05], { k: 0.01, cut: true }); }); s.tube([[-1.2, 1.32, 0.0], [-0.74, 1.7, -0.04]], 0.024, { k: 0.01 }); }, 0.032);
  man(s, { p: [-1.95, -0.08, -0.16], h: 2.7, ry: -4 }, { bare: true, pelvis: [0, 0.6, 0], side: -12, lean: 6, head: { yaw: 18, pitch: 2, tilt: 6 }, footL: [0.12, 0.24, 0.1], footR: [-0.12, 0.24, 0.1], handL: [0.2, 0.7, 0.05], elbowL: [1, 0, -0.5], handR: [-0.24, 0.7, 0.05], elbowR: [-1, 0, -0.5] } as unknown as Pose);
  cloth(s, [[[-1.92, 0.86, 0.34], [-1.6, 0.96, 0.44], [-1.3, 0.92, 0.2]], [[-1.7, 0.5, 0.42], [-1.4, 0.58, 0.52], [-1.08, 0.56, 0.3]], [[-1.62, 0.08, 0.42], [-1.24, 0.08, 0.5], [-0.86, 0.1, 0.34]]], 5, 0.085, 23);
  // dead man in the left corner, one knee drawn up, the head hanging toward the fighters
  man(s, { p: [-5.62, 0.2, 0.28], h: 2.6, rz: -84 }, { lean: -6, twist: 24, side: 8, head: { yaw: 30, pitch: -24, tilt: -6 }, footL: [0.04, 0.1, 0.04], kneeL: [-0.3, 0, 1], footR: [-0.03, 0.22, 0.06], kneeR: [-1, 0.2, 0.35], handR: [-0.2, 0.98, 0.26], elbowR: [-1, 0, 0.3], handL: [0.1, 0.72, 0.36], elbowL: [0.4, 0, 1] } as Pose, (c) => { hips(c, 0.9, 27); });
  // a naked man on one knee, seen from behind, swings an axe over his shoulder
  man(s, { p: [1.96, 0.02, 0.3], h: 2.65, ry: 172 }, { muscle: 1.8, pelvis: [0, 0.42, 0], lean: 12, side: -12, twist: -6, head: { yaw: 14, pitch: 26, tilt: -8 }, footL: [0.36, 0.08, 0.02], kneeL: [0.7, 0.5, 1], footR: [-0.44, 0.07, -0.06], kneeR: [0.3, -0.4, 1], handL: [0.42, 1.04, 0.04], elbowL: [0.5, -1, -0.2], fistL: true, handR: [0.2, 1.17, 0.06], elbowR: [-0.4, 1, -0.2], fistR: true } as Pose);
  s.piece(() => { s.tube([[1.92, 1.74, 0.26], [1.12, 1.5, 0.28]], 0.035, { k: 0.01 }); s.sheet([[[1.24, 1.58, 0.28], [1.2, 1.74, 0.28], [1.24, 1.9, 0.28]], [[1.1, 1.54, 0.28], [1.04, 1.7, 0.28], [1.02, 1.88, 0.28]]] as V3[][], 0.05, { k: 0.01 }); }, 0.03);
  // his opponent, half behind him, holds him round the waist and shields the head with the other arm
  man(s, { p: [2.84, 0.04, 0.0], h: 2.65, ry: -28 }, { bare: true, beard: 'short', pelvis: [0, 0.62, 0], lean: 26, side: -8, head: { yaw: -10, pitch: 22, tilt: -10 }, footL: [0.14, 0.08, 0.12], kneeL: [0.4, 0.5, 1], footR: [-0.12, 0.08, -0.06], kneeR: [-0.2, 0.2, 1], handR: [-0.22, 0.72, 0.62], elbowR: [-1, 0, 0.5], palmR: { palm: [0.2, 0, -1], dir: [-1, 0.1, 0.3], curl: 0.4 }, handL: [0.12, 1.3, 0.42], elbowL: [1, 0.1, 0.1], palmL: { palm: [-0.6, -0.8, 0], dir: [-0.5, 0.8, 0], curl: 0.4 } } as unknown as Pose);
  cloth(s, [[[2.36, 0.98, 0.2], [2.68, 1.06, 0.36], [3.0, 0.98, 0.1]], [[2.36, 0.5, 0.34], [2.72, 0.55, 0.5], [3.04, 0.5, 0.24]], [[2.34, 0.08, 0.3], [2.74, 0.05, 0.46], [3.1, 0.08, 0.26]]], 5, 0.085, 35);
  s.piece(() => strand(s, [[2.0, 0.78, 0.5], [1.62, 0.86, 0.4], [1.36, 0.78, 0.3], [1.24, 0.88, 0.24]], [0.05, 0.07, 0.06, 0.015], { k: 0.02, folds: { n: 4, amp: 0.012, twist: 1 } }), 0.032);
  // mourner thrown over the dead at the right, long hair falling forward
  man(s, { p: [3.72, 0.02, 0.24], h: 2.7, ry: 52 }, { female: true, muscle: 0, hair: 'long', pelvis: [0, 0.42, -0.24], lean: 78, head: { yaw: 8, pitch: 34 }, footL: [0.1, 0.08, -0.46], kneeL: [0.2, 0, 1], footR: [-0.1, 0.08, -0.46], kneeR: [-0.2, 0, 1], handL: [0.16, 0.2, 0.66], elbowL: [1, 0.3, 0.2], handR: [-0.2, 0.22, 0.6], elbowR: [-1, 0.3, 0.2] } as Pose);
  cloth(s, [[[3.3, 1.15, -0.1], [3.62, 1.34, 0.02], [3.98, 1.28, 0.08], [4.28, 1.0, 0.16]], [[3.16, 0.75, 0.2], [3.56, 0.86, 0.48], [3.96, 0.84, 0.52], [4.3, 0.68, 0.46]], [[3.15, 0.08, 0.3], [3.55, 0.06, 0.5], [3.95, 0.06, 0.5], [4.2, 0.1, 0.46]]], 6, 0.08, 39);
  fallen(s, [3.4, 0.36, 0.44], 1, 41);
};

const Z = { place: 'Stubenring 1', artist: 'unknown', year: '1913', y: 31.35, fixed: true, photo: 'stubenring-giebel' };
export default works(
  { ...Z, id: 'stubenring-giebel-nord', name: 'Victor and vanquished', about: 'Relief in the northern gable of the former War Ministry: a crowned warrior among captives, mourners and the dead.', x: 958.86, z: -452.2, facing: 280.2, build: (s: Sculpt) => s.at({ pos: [0, 0, -0.14] }, () => nord(s)) } as Work,
  { ...Z, id: 'stubenring-giebel-sued', name: 'Horrors of battle', about: 'Relief in the southern gable of the former War Ministry: fighters, a mourner and the dead round a naked man who throws both arms about his head.', x: 949.36, z: -398.53, facing: 279.8, build: (s: Sculpt) => s.at({ pos: [0, 0, -0.14] }, () => sued(s)) } as Work,
);

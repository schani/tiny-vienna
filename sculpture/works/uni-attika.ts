import type { Work } from '../lib/work.ts';
import { PLACES } from './uni-places.ts';
import { SIDES, TAU, across, add, beret, bearing, book, chiton, chlamys, cloth, crisp, figure, folds, gown, hipCloth, lerp, mul, norm, openBook, rock, scroll, shawl, sided, skirt, sleeve, spline, staff, swag, sweep, toga, tresses, trunk, tunic, val, veil, wreath, type Fig, type Pose, type Sculpt, type V3 } from './uni-lib.ts';

/** Figures on the balustrades of the University: southern half of the Ring front after photographs, the other places repeat them. */
const C = 0.029;
const stand = (s: Sculpt, o: Pose, dress: (c: Fig) => void, tris = 14000) => {
  s.tone = '#ded6c6'; s.nearTris = tris; s.farTris = 420;
  s.stack([{ w: 0.78, d: 0.66, h: 0.1 }], 0);
  s.at({ pos: [0, 0.08, 0], scale: 1.27 }, () => { figure(s, C, { dress: 'nude', muscle: 0.7, headScale: 1.12, toes: 14, footL: [0.12, 0.07, -0.02], footR: [-0.13, 0.07, 0.14], ...o }, dress); });
};
const woman = (o: Pose): Pose => ({ female: true, hair: 'bun', kneeR: [-0.2, 0, 1], ...o });
/** wide soft hat with a curling brim */
function hat(c: Fig, r = 0.17) {
  const { s, j } = c, u = norm(add(j.headUp, mul(j.look, -0.15))), f = j.look, x = norm([u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]);
  const H = (a: number, b: number, d: number) => add(j.head, add(add(mul(x, a), mul(u, b)), mul(f, d)));
  crisp(s, 0.02, () => { s.ell(H(0, 0.105, -0.01), [0.1, 0.085, 0.112], { k: 0.01 }); s.tube(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * TAU; return H(Math.sin(a) * r * 0.86, 0.085 + 0.018 * Math.sin(a * 3 + 1), Math.cos(a) * r - 0.01); }), 0.03, { k: 0.02, squash: [u, 0.55] }); s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return H(Math.sin(a) * 0.104, 0.1, Math.cos(a) * 0.116 - 0.01); }), 0.011, { k: 0.005 }); });
}
/** bishop's mitre with its two lappets */
function mitre(c: Fig) {
  const { s, j } = c, u = norm(add(j.headUp, mul(j.look, -0.12))), f = j.look, x = norm([u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]);
  const H = (a: number, b: number, d: number) => add(j.head, add(add(mul(x, a), mul(u, b)), mul(f, d)));
  crisp(s, 0.02, () => {
    for (const q of [1, -1]) s.sheet([[H(-0.098, 0.06, q * 0.03), H(-0.05, 0.065, q * 0.095), H(0, 0.07, q * 0.108), H(0.05, 0.065, q * 0.095), H(0.098, 0.06, q * 0.03)], [H(-0.108, 0.17, q * 0.025), H(-0.056, 0.18, q * 0.085), H(0, 0.185, q * 0.095), H(0.056, 0.18, q * 0.085), H(0.108, 0.17, q * 0.025)], [H(-0.05, 0.25, q * 0.03), H(-0.03, 0.29, q * 0.05), H(0, 0.34, q * 0.055), H(0.03, 0.29, q * 0.05), H(0.05, 0.25, q * 0.03)]], 0.026, { k: 0.005 });
    s.ell(H(0, 0.11, 0), [0.092, 0.08, 0.09], { k: 0.01 });
    s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return H(Math.sin(a) * 0.1, 0.066, Math.cos(a) * 0.112); }), 0.014, { k: 0.005 });
    s.tube([H(0, 0.075, 0.118), H(0, 0.19, 0.106), H(0, 0.32, 0.066)], 0.012, { k: 0.004 });
    for (const e of SIDES) s.slab(H(e * 0.045, -0.05, -0.13), [0.045, 0.28, 0.02], 0.004, { k: 0.004 });
  });
}

/** youth thinking, hand at the chin, mantle round the hips */
const youth = (s: Sculpt) => stand(s, {
  hair: 'curly', head: { yaw: -12, pitch: 10, tilt: 4 }, side: 4, handR: [-0.05, 1.42, 0.22], elbowR: [-0.8, -1, 0.3], palmR: { palm: [0.3, 0.6, -0.6], dir: [0.5, 0.7, 0], curl: 0.75 }, handL: [0.22, 0.98, 0.16], elbowL: [1, 0, -0.5], holdL: [0.1, -1, 0.15], gripRadius: 0.028,
}, (c) => {
  hipCloth(c, C, 1, { y: 1.03, hem: 0.1, low: 0.12, seed: 4, folds: 12 }); shawl(c, C, 1, { over: 0.25, low: 0.6, seed: 5 }); sweep(c, 1, 0.92, 0.22, 8, C, 0.055);
  const g = c.j.gripL; crisp(c.s, 0.026, () => scroll(c.s, add(g, [-0.02, 0.17, -0.03]), add(g, [0.02, -0.16, 0.03]), 0.03));
});
/** bishop in chasuble and cope, one hand raised, the crozier's place at his side */
const bishop = (s: Sculpt) => stand(s, {
  hair: 'short', beard: 'full', age: 0.5, head: { yaw: -16, pitch: 4 }, handR: [-0.24, 1.3, 0.3], elbowR: [-1, -1, 0], palmR: { palm: [0.6, 0, 0.8], dir: [0, 1, 0.15], curl: 0.35 }, handL: [0.24, 1.0, 0.24], elbowL: [1, -0.2, -0.4], palmL: { palm: [-0.8, 0.4, 0.2], dir: [-0.2, 0, 1], curl: 0.5 },
}, (c) => {
  const { j, F } = c;
  gown(c, C, { hem: 0.03, folds: 19, amp: 0.034, seed: 4, wide: 0.92 });
  // cope: from the shoulders to the ground, both edges bordered
  cloth(s, C, 1, [
    [F(-0.07, 0.46, 0.02), add(j.shoulderR, [-0.02, 0.07, 0.03]), add(j.shoulderR, [0.0, 0.05, -0.09]), add(j.neck, [0, 0.0, -0.11]), add(j.shoulderL, [0.0, 0.05, -0.09]), add(j.shoulderL, [0.02, 0.07, 0.03]), F(0.07, 0.46, 0.02)],
    [[-0.12, 1.12, 0.21], [-0.33, 1.08, 0.12], [-0.25, 1.1, -0.15], [0, 1.1, -0.21], [0.25, 1.1, -0.15], [0.34, 1.08, 0.1], [0.12, 1.12, 0.21]],
    [[-0.19, 0.6, 0.23], [-0.36, 0.58, 0.08], [-0.26, 0.58, -0.19], [0, 0.58, -0.25], [0.26, 0.58, -0.19], [0.37, 0.58, 0.08], [0.18, 0.6, 0.23]],
    [[-0.22, 0.06, 0.22], [-0.37, 0.06, 0.06], [-0.27, 0.06, -0.21], [0, 0.06, -0.27], [0.27, 0.06, -0.21], [0.38, 0.06, 0.06], [0.21, 0.06, 0.22]],
  ], { folds: 13, amp: 0.045, top: 0.2, seed: 6 });
  for (const e of SIDES) s.tube(spline([F(e * 0.07, 0.47, 0.035), [e * 0.115, 1.14, 0.235], [e * 0.175, 0.62, 0.255], [e * 0.205, 0.08, 0.245]], 5), 0.021, { k: 0.008, bump: { size: 0.05, amp: 0.006 } });
  // front of the chasuble, slung in round folds between the edges of the cope
  cloth(s, C, 1, [
    [F(-0.08, 0.44, 0.02), F(-0.03, 0.42, 0.03), F(0.03, 0.42, 0.03), F(0.08, 0.44, 0.02)], [[-0.12, 1.08, 0.2], [-0.045, 1.02, 0.24], [0.045, 1.02, 0.24], [0.12, 1.08, 0.2]],
    [[-0.16, 0.8, 0.21], [-0.055, 0.7, 0.26], [0.055, 0.7, 0.26], [0.16, 0.8, 0.21]], [[-0.17, 0.58, 0.21], [-0.06, 0.44, 0.255], [0.06, 0.44, 0.255], [0.17, 0.58, 0.21]],
  ], { folds: 5, amp: 0.03, top: 0.4, seed: 8, hem: 0.01, fall: 0.2 });
  s.ell(F(0, 0.4, 0.05), [0.06, 0.05, 0.02], { k: 0.006 });
  mitre(c);
});
/** woman in a broad hat, a small bird or fruit on her hand, the mantle gathered over the other arm */
const herbal = (s: Sculpt) => stand(s, woman({
  hair: 'wavy', head: { yaw: -22, pitch: 2 }, side: -4, handR: [-0.2, 1.16, 0.34], elbowR: [-1, -0.4, 0], palmR: { palm: [0.1, 1, 0.1], dir: [0.1, 0.1, 1], curl: 0.5 }, handL: [0.3, 1.02, 0.12], elbowL: [1, -0.2, -0.6],
}), (c) => {
  const { j } = c;
  skirt(c, C, { folds: 17, amp: 0.05, seed: 7, top: 0.4 }); chiton(c, C, { sleeves: true, seed: 5, soft: true }); hipCloth(c, C, 1, { y: 1.02, hem: 0.42, low: 0.3, seed: 6, tail: 0.6 }); shawl(c, C, 1, { over: 0.45, low: 0.62, seed: 7 });
  sweep(c, 1, 0.94, 0.45, 8, C, 0.055); veil(c, { len: 0.42, seed: 4 }); hat(c, 0.15); s.ball(add(j.gripR, [0, 0.04, 0]), 0.042, { k: 0.004 });
});
/** bearded orator, right arm stretched out, himation over the left shoulder */
const orator = (s: Sculpt) => stand(s, {
  hair: 'bald', beard: 'long', age: 0.7, head: { yaw: -26, pitch: 0 }, handR: [-0.55, 1.16, 0.3], elbowR: [-0.6, -1, 0], palmR: { palm: [0.1, 1, 0.2], dir: [-0.9, 0.12, 0.4], curl: 0.2, spread: 0.3 }, handL: [0.3, 1.06, 0.18], elbowL: [1, -0.4, -0.4], fistL: true,
}, (c) => { tunic(c, C, { hem: 0.12, seed: 3 }); toga(c, C, 1, { hem: 0.14, seed: 6, sinus: 0.22, tail: 0.7, arm: c.j.elbowL }); sweep(c, 1, 0.92, 0.25, 8, C, 0.055); });
/** wanderer with hat and staff, showing the way */
const wanderer = (s: Sculpt) => stand(s, {
  hair: 'curly', beard: 'curly', age: 0.5, head: { yaw: -20, pitch: 2 }, side: 3, footL: [0.16, 0.07, 0.1], footR: [-0.12, 0.07, 0.0], kneeL: [0.3, 0, 1], handR: [-0.58, 1.1, 0.26], elbowR: [-0.5, -1, 0], palmR: { palm: [0, 0.6, 0.8], dir: [-0.95, 0.15, 0.2], curl: 0.15, spread: 0.4 }, handL: [0.3, 1.2, 0.26], elbowL: [1, -0.7, -0.2], holdL: [0.02, 1, -0.02], gripRadius: 0.022,
}, (c) => {
  const g = c.j.gripL; tunic(c, C, { hem: 0.1, seed: 8, folds: 15 }); chlamys(c, C, -1, { hem: 0.3, seed: 4, wide: 0.32 }); shawl(c, C, -1, { over: 0.15, low: 0.5, seed: 9 }); hat(c, 0.175); sweep(c, -1, 0.9, 0.2, 8, C, 0.055);
  crisp(s, 0.024, () => { staff(s, [g[0] - 0.02, 0.0, g[2] + 0.03], add(g, [0.005, 0.24, -0.01]), 0.021); s.ball(add(g, [0.005, 0.25, -0.01]), 0.032, { k: 0.004 }); });
}, 15000);
/** woman with a bundle of rods at her shoulder, the right hand held out over the crowd */
const lawgiver = (s: Sculpt) => stand(s, woman({
  hair: 'bun', head: { yaw: -30, pitch: 12 }, handR: [-0.56, 1.14, 0.24], elbowR: [-0.6, 0.6, 0], palmR: { palm: [0, -1, 0.1], dir: [-0.8, -0.5, 0.3], curl: 0.4 }, handL: [0.24, 1.12, 0.2], elbowL: [1, -0.5, -0.4], holdL: [0.05, 1, -0.06], gripRadius: 0.045,
}), (c) => {
  const { j } = c, g = j.gripL, p = (t: number): V3 => add(g, [0.05 * t, t, -0.06 * t]);
  skirt(c, C, { folds: 17, amp: 0.052, seed: 3, top: 0.4 }); chiton(c, C, { sleeves: true, seed: 8, soft: true }); toga(c, C, 1, { hem: 0.24, seed: 8, sinus: 0.14, tail: 0.6 }); sweep(c, 1, 0.94, 0.3, 8, C, 0.055);
  crisp(s, 0.022, () => { for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 0.032 : 0, o: V3 = [Math.sin(a) * r, 0, Math.cos(a) * r]; s.tube([add(p(-0.75), o), add(p(0.42 - 0.01 * (i % 3)), o)], 0.017, { k: 0.003 }); } for (const t of [-0.5, -0.15, 0.2, 0.36]) s.ring(p(t), 0.05, 0.011, [0.05, 1, -0.06], { k: 0.003 }); });
});
/** veiled woman reading from an open book held before her */
const reader = (s: Sculpt) => stand(s, woman({
  head: { yaw: -4, pitch: 18 }, handR: [-0.17, 1.1, 0.34], elbowR: [-1, -0.2, 0], palmR: { palm: [0.4, 0.2, 0.9], dir: [0.5, 0.85, 0], curl: 0.25 }, handL: [0.17, 1.1, 0.34], elbowL: [1, -0.2, 0], palmL: { palm: [-0.4, 0.2, 0.9], dir: [-0.5, 0.85, 0], curl: 0.25 },
}), (c) => {
  skirt(c, C, { folds: 17, amp: 0.05, seed: 4, top: 0.4 }); chiton(c, C, { sleeves: true, seed: 3, soft: true }); hipCloth(c, C, -1, { y: 1.0, hem: 0.3, low: 0.4, seed: 5, tail: 0.5, folds: 13 });
  shawl(c, C, 1, { over: 0.4, low: 0.55, seed: 3, back: false }); shawl(c, C, -1, { over: 0.4, low: 0.55, seed: 6, back: false }); veil(c, { len: 0.55, seed: 6, wide: 1.6 });
  // open book, its two covers towards the street
  const at = (x: number, z: number): V3 => [x, 1.19, z];
  crisp(s, 0.02, () => { for (const e of SIDES) { s.slab(at(e * 0.112, 0.42), [0.225, 0.3, 0.03], 0.005, { k: 0.003, ry: e * 13, rx: -20 }); s.slab(at(e * 0.105, 0.395), [0.205, 0.28, 0.034], 0.003, { k: 0.002, ry: e * 13, rx: -20 }); } s.slab(at(0, 0.445), [0.035, 0.3, 0.03], 0.008, { k: 0.004, rx: -20 }); });
}, 15000);
/** woman lifting her left hand to heaven, mantle drawn round the body */
const inspired = (s: Sculpt) => stand(s, woman({
  hair: 'long', head: { yaw: 16, pitch: -12 }, side: -4, footL: [0.14, 0.07, 0.12], footR: [-0.11, 0.07, -0.02], kneeL: [0.25, 0, 1], handL: [0.42, 1.52, 0.18], elbowL: [0.8, -1, 0], palmL: { palm: [-0.3, 0.2, 1], dir: [0.35, 1, 0.1], curl: 0.25, spread: 0.3 }, handR: [-0.03, 1.2, 0.27], elbowR: [-1, -0.5, 0], palmR: { palm: [0.1, 0, -1], dir: [1, 0.35, 0.05], curl: 0.3 },
}), (c) => {
  skirt(c, C, { folds: 18, amp: 0.052, seed: 9, top: 0.4 }); chiton(c, C, { sleeves: true, seed: 4, soft: true }); hipCloth(c, C, -1, { y: 1.02, hem: 0.3, low: 0.25, seed: 5, tail: 0.6, folds: 13 }); sweep(c, -1, 0.94, 0.32, 8, C, 0.055); across(c, C, -1, { seed: 5, low: 0.04 }); shawl(c, C, -1, { over: 0.15, low: 0.5, seed: 6 });
});
/** Neptune: nude with a cloth, trident, dolphin at his foot */
const neptune = (s: Sculpt) => stand(s, {
  muscle: 1.3, girth: 1.1, hair: 'long', beard: 'long', age: 0.5, head: { yaw: -14, pitch: 0 }, side: 5, handR: [-0.42, 1.24, 0.26], elbowR: [-1, -0.5, -0.2], holdR: [-0.3, 1, 0.05], gripRadius: 0.024, handL: [0.24, 1.0, 0.0], elbowL: [1, 0, -0.6], palmL: { palm: [-1, 0, 0], dir: [-0.3, -0.7, 0.4], curl: 0.4 },
}, (c) => {
  const g = c.j.gripR, d = norm([-0.3, 1, 0.05] as V3), n: V3 = norm([1, 0.3, 0]), p = (u: number, v: number): V3 => add(g, add(mul(n, u), mul(d, v)));
  cloth(s, C, 1, [
    [[-0.17, 0.93, 0.1], [0.0, 0.98, 0.17], [0.16, 1.05, 0.08], [0.17, 1.08, -0.08]], [[-0.13, 0.84, 0.16], [0.02, 0.83, 0.2], [0.2, 0.88, 0.1], [0.2, 0.9, -0.1]],
    [[0.02, 0.6, 0.16], [0.1, 0.56, 0.16], [0.23, 0.55, 0.08], [0.21, 0.6, -0.12]], [[0.1, 0.2, 0.12], [0.16, 0.13, 0.12], [0.26, 0.14, 0.06], [0.22, 0.2, -0.13]],
  ], { folds: 7, amp: 0.05, top: 0.6, seed: 5, hem: 0.05, drift: 1.4 });
  crisp(s, 0.024, () => { staff(s, p(0, -0.62), p(0, 0.34), 0.025); s.tube([p(-0.085, 0.42), p(-0.075, 0.35), p(0, 0.32), p(0.075, 0.35), p(0.085, 0.42)], 0.018, { k: 0.006 }); for (const u of [-0.087, 0, 0.087]) { s.tube([p(u, u ? 0.4 : 0.32), p(u, 0.6)], 0.016, { k: 0.004 }); s.tube([p(u, 0.55), p(u, 0.58), p(u, 0.66)], [0.016, 0.028, 0.006], { k: 0.003 }); } });
  // dolphin head down, tail up behind the standing leg
  s.tube(spline([[0.3, 0.1, 0.16], [0.26, 0.12, 0.04], [0.28, 0.25, -0.1], [0.24, 0.46, -0.12], [0.3, 0.58, -0.08]], 4), val([0.05, 0.1, 0.09, 0.05, 0.025], 4), { k: 0.02 });
  for (const e of SIDES) s.tube([[0.3, 0.57, -0.08], [0.3 + e * 0.08, 0.64, -0.08 + e * 0.03], [0.3 + e * 0.11, 0.62, -0.08]], [0.022, 0.03, 0.01], { k: 0.01 });
});
/** man in tunic and cloak, looking down to the street, one hand gathering the cloak on his breast */
const cloaked = (s: Sculpt) => stand(s, {
  hair: 'short', beard: 'short', age: 0.35, head: { yaw: 12, pitch: 14 }, side: -4, footL: [0.14, 0.07, 0.14], footR: [-0.11, 0.07, -0.02], kneeL: [0.25, 0, 1], handR: [-0.01, 1.24, 0.27], elbowR: [-1, -0.6, 0], palmR: { palm: [0, 0, -1], dir: [1, 0.25, 0.1], curl: 0.6 }, handL: [0.27, 0.92, 0.2], elbowL: [1, 0, -0.5], holdL: [0.1, -0.2, 1],
}, (c) => {
  const g = c.j.gripL; tunic(c, C, { hem: 0.42, seed: 6, folds: 15 }); chlamys(c, C, 1, { hem: 0.14, seed: 7, wide: 0.3 }); across(c, C, 1, { seed: 6, low: 0.02 }); sleeve(c, -1, 1.5, 0.07, 4);
  crisp(s, 0.02, () => book(s, add(g, [0.03, -0.04, 0.02]), 0.2, 0.28, 0.06, [[0.1, 0.1, 1], [0, 1, -0.1], [1, 0, -0.1]] as [V3, V3, V3]));
});
void beret; void lerp; void rock; void sided; void trunk; void swag; void folds; void wreath;

const at = (id: string) => { const [x, z, y, yaw] = PLACES['attic-' + id]; return { x, z, y, facing: bearing(yaw) }; };
/** who stands where: the row south of the portico as photographed, the rest arranged so that neighbours differ */
const ROWS: Record<string, string[]> = {
  'front-south': ['bischof', 'hut', 'redner', 'wanderer', 'gesetz', 'leserin', 'eingebung'], 'wing-south': ['leserin', 'mantel', 'gesetz', 'denker'],
  'front-north': ['denker', 'wanderer', 'bischof', 'eingebung', 'mantel', 'hut', 'redner'], 'wing-north': ['gesetz', 'denker', 'leserin', 'bischof'],
  'risalit-south-10': ['neptun', 'mantel'], 'risalit-south-14': ['hut', 'neptun'], 'risalit-north-14': ['neptun', 'eingebung'], 'risalit-north-10': ['redner', 'neptun'],
};
const W: Array<[string, string, string, (s: Sculpt) => void]> = [
  ['bischof', 'Bishop', 'Bishop in cope and mitre on the balustrade over the Ring.', bishop], ['hut', 'Woman with a broad hat', 'Woman in chiton and mantle, a fruit on her hand.', herbal],
  ['redner', 'Orator', 'Bearded man in a himation, his right arm stretched out.', orator], ['wanderer', 'Wanderer', 'Bearded man with hat and staff, showing the way.', wanderer],
  ['gesetz', 'Woman with a bundle of rods', 'Laurelled woman with the fasces, her hand held out over the street.', lawgiver], ['leserin', 'Reader', 'Veiled woman with an open book.', reader],
  ['eingebung', 'Inspiration', 'Woman who lifts her hand to heaven.', inspired], ['denker', 'Young thinker', 'Youth in a mantle, his hand at the chin.', youth],
  ['neptun', 'Neptune', 'Neptune with the trident between the obelisks of the side wing.', neptune], ['mantel', 'Man in a cloak', 'Man in tunic and cloak with a book.', cloaked],
];
export default W.map(([key, name, about, build]): Work => {
  const spots = Object.entries(ROWS).flatMap(([r, w]) => w.flatMap((k, i) => (k === key ? [at(`${r}-${i + 1}`)] : [])));
  return { id: `uni-attika-${key}`, name, place: 'University, balustrade', artist: '', year: '1884', about, photo: `uni-attika-${key}`, series: 'University balustrade', fixed: true, ...spots[0], also: spots.slice(1), build };
});

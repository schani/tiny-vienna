import type { Work } from '../lib/work.ts';
import { PLACES } from './uni-places.ts';
import { SIDES, TAU, add, bare, bearing, book, bosom, chiton, cloth, crisp, figure, folds, globe, hipCloth, lerp, mul, norm, openBook, place, shawl, skirt, spline, sweep, toga, tresses, val, veil, wreath, type Fig, type Pose, type Sculpt, type V3 } from './uni-lib.ts';

/** High reliefs beside the arches of the loggia: figures standing on the imposts and leaning on the archivolt. Arch centre at x = ±1.278 on the ground line of the impost, outer radius 1.44. */
const C = 0.027, K = 1.16, IMPOST = 18.35;
const start = (s: Sculpt) => { s.tone = 'marble'; s.nearTris = 34000; s.farTris = 900; };
/** point on the archivolt at height y, on the left (sg = -1) or right side */
const arch = (y: number, sg: number, off = 0): number => -sg * (1.278 - Math.sqrt(Math.max(0, (1.44 + off) ** 2 - y * y)));
const stand = (s: Sculpt, sg: 1 | -1, o: Pose, more: (c: Fig) => void, x = 0.36, ry = 0) => place(s, sg * x, 0, 0.12, ry, K, () => figure(s, C, { headScale: 1.1, toes: 12, ...o }, more));
const small = (s: Sculpt, fn: () => void, cell = 0.02) => s.piece(fn, cell);

/** Theology: veiled, one hand on her breast, the other held out over book, tiara and crozier */
function theology(s: Sculpt) {
  start(s);
  stand(s, -1, {
    female: true, hair: 'bun', head: { yaw: 44, pitch: -4 }, traits: { nose: 1.05 }, side: 9, twist: 14, pelvis: [-0.06, 0.95, 0], footL: [0.03, 0.07, -0.02], footR: [-0.2, 0.09, 0.2], kneeR: [-0.35, 0, 1],
    handR: [-0.03, 1.3, 0.265], elbowR: [-1, -0.7, 0.1], palmR: { palm: [0.1, 0, -1], dir: [1, 0.25, 0], curl: 0.2, spread: 0.3 }, handL: [0.68, 1.58, 0.14], elbowL: [0.4, -1, 0], palmL: { palm: [0.1, 1, 0.4], dir: [0.8, 0.6, 0.1], curl: 0.15, spread: 0.3 },
  }, (c) => {
    skirt(c, C, { folds: 17, amp: 0.05, seed: 3, top: 0.4 }); chiton(c, C, { sleeves: true, seed: 5, soft: true }); hipCloth(c, C, 1, { y: 1.06, hem: 0.28, low: 0.5, seed: 4, tail: 0.4, folds: 9, slim: true }); sweep(c, 1, 0.98, 0.42, 6);
    const { j } = c, [E, S] = [j.elbowL, j.shoulderL];
    // wide sleeve of the mantle falling from the outstretched arm
    cloth(s, C, 1, [
      [add(lerp(E, j.handL, 0.4), [0, 0.05, 0.02]), add(E, [0, 0.06, 0.02]), add(S, [0, 0.07, 0.03]), add(j.neck, [0.02, -0.03, 0.08])],
      [add(lerp(E, j.handL, 0.3), [0.02, -0.2, 0.04]), add(E, [0, -0.24, 0.05]), add(S, [0.03, -0.24, 0.1]), add(j.neck, [0.06, -0.2, 0.13])],
      [add(lerp(E, j.handL, 0.1), [0.02, -0.44, 0.03]), add(E, [-0.02, -0.5, 0.04]), add(S, [0.02, -0.5, 0.1]), add(j.neck, [0.08, -0.38, 0.14])],
    ], { folds: 6, amp: 0.045, top: 0.4, seed: 7, hem: 0.05, clear: 0.006 });
    bare(c, [-1], () => shawl(c, C, -1, { over: 0.1, low: 0.25, seed: 6 })); veil(c, { len: 0.4, seed: 5, cell: C });
  });
  small(s, () => {
    s.slab([0.62, 1.52, 0.1], [0.56, 0.13, 0.32], 0.012, { k: 0.004, rz: 21 }); s.slab([0.65, 1.52, 0.12], [0.55, 0.09, 0.32], 0.004, { k: 0.002, rz: 21 }); s.slab([0.56, 1.425, 0.1], [0.55, 0.08, 0.34], 0.012, { k: 0.004, rz: 21 });
    // tiara with its three crowns
    s.tube([[0.28, 1.72, 0.03], [0.285, 1.82, 0.03], [0.29, 1.93, 0.03], [0.295, 2.03, 0.03]], [0.13, 0.145, 0.125, 0.04], { k: 0.004 });
    for (const [y, r] of [[1.73, 0.135], [1.83, 0.148], [1.93, 0.127]]) { s.ring([0.285, y, 0.03], r, 0.016, [0.05, 1, 0], { k: 0.003 }); for (let i = 0; i < 9; i++) { const a = -1.6 + (i * 3.2) / 8; s.ball([0.285 + Math.sin(a) * r, y + 0.03, 0.03 + Math.cos(a) * r], 0.02, { k: 0.004 }); } }
    s.ball([0.297, 2.07, 0.03], 0.028, { k: 0.004 });
    // crozier
    const c: V3 = [1.05, 1.74, 0.06]; const p: V3[] = Array.from({ length: 27 }, (_, i) => { const t = i / 26, a = -0.8 - t * 8.2, r = 0.15 * (1 - t * 0.82); return add(c, [Math.cos(a) * r * -1, Math.sin(a) * -r, 0]); });
    s.tube(p, p.map((_, i) => 0.03 - 0.0006 * i), { k: 0.003 }); s.tube([[0.72, 1.62, 0.08], [0.86, 1.66, 0.07], p[0]], 0.024, { k: 0.004 }); s.ball([0.85, 1.66, 0.07], 0.045, { k: 0.006 });
  });
}
/** Law of nature: half nude, the open tables in her right hand, eagle behind, serpent at her feet */
function tablets(s: Sculpt) {
  start(s);
  stand(s, 1, {
    female: true, dress: 'nude', hair: 'long', head: { yaw: 20, pitch: 14, tilt: -4 }, side: -10, twist: -4, pelvis: [0.07, 0.95, 0], footL: [0.14, 0.07, 0.0], footR: [-0.02, 0.09, 0.22], kneeR: [-0.4, 0, 1],
    handR: [-0.47, 1.62, 0.2], elbowR: [-0.7, -1, 0], palmR: { palm: [0.9, 0, 0.3], dir: [0.1, 1, 0], curl: 0.6 }, handL: [0.33, 0.96, 0.18], elbowL: [1, 0.1, -0.3], holdL: [-0.3, 1, 0.1], gripRadius: 0.02,
  }, (c) => {
    const { j } = c; bosom(c);
    hipCloth(c, C, -1, { y: 1.0, hem: 0.12, low: 0.42, seed: 5, tail: 0.65, folds: 9, slim: true }); sweep(c, -1, 0.92, 0.34, 6); shawl(c, C, -1, { over: 0.05, low: 0.55, seed: 8 });
    const g = j.gripL; crisp(s, 0.012, () => { s.tube(spline([add(g, [0.04, -0.12, 0]), g, add(g, [-0.05, 0.14, 0.01]), add(g, [-0.02, 0.26, 0.02])], 3), 0.012, { k: 0.004 }); for (let i = 0; i < 9; i++) { const e = i % 2 ? 1 : -1, q = lerp(g, add(g, [-0.03, 0.27, 0.02]), i / 8); s.tube([q, add(q, [e * 0.04, 0.03, 0.02]), add(q, [e * 0.075, 0.035, 0])], [0.01, 0.022, 0.006], { k: 0.004 }); } });
  });
  small(s, () => {
    for (const [x, ry] of [[-0.02, 24], [-0.24, -16]]) s.slab([x - 0.12, 1.72, 0.34], [0.25, 0.56, 0.055], 0.008, { k: 0.004, ry, rz: 9 });
  });
  s.at({ pos: [-0.88, 1.52, 0.1], ry: -30, scale: 0.42 }, () => bird(s));
  small(s, () => { const p = spline([[0.62, 0.42, 0.06], [0.52, 0.36, 0.14], [0.62, 0.24, 0.18], [0.5, 0.14, 0.18], [0.62, 0.05, 0.2], [0.4, 0.04, 0.26], [0.2, 0.06, 0.3]], 5); s.tube(p, p.map((_, i) => 0.024 + 0.012 * Math.sin((i / p.length) * 3)), { k: 0.004 }); s.ell([0.62, 0.44, 0.08], [0.045, 0.028, 0.055], { k: 0.01 }); });
}
/** eagle with half-opened wings, 1 m long, looking to the viewer's left */
function bird(s: Sculpt) {
  s.piece(() => {
    s.tube(spline([[0.42, 0.28, 0], [0.1, 0.4, 0], [-0.18, 0.6, 0.02], [-0.32, 0.84, 0.05]], 4), val([0.12, 0.21, 0.19, 0.1], 4), { k: 0.03, bump: { size: 0.1, amp: 0.014, long: 1.8 } });
    s.ell([-0.38, 0.92, 0.06], [0.13, 0.105, 0.1], { k: 0.03 }); s.tube([[-0.47, 0.93, 0.07], [-0.56, 0.9, 0.08], [-0.575, 0.83, 0.08]], [0.055, 0.04, 0.012], { k: 0.01 });
    for (const [z, up] of [[0.14, 0], [-0.14, 0.25]]) for (let i = 0; i < 9; i++) { const t = i / 8, a: V3 = [-0.12 + t * 0.2, 0.62 + 0.34 * Math.sin(t * 2) + up, z * 1.3]; s.tube([a, add(a, [0.24, -0.1 + 0.12 * t, z * 0.3]), add(a, [0.55 + 0.1 * t, -0.3 + 0.36 * t, z * 0.2])], [0.07, 0.085, 0.03], { k: 0.012 }); }
    for (let i = -2; i < 3; i++) s.tube([[0.42, 0.28, i * 0.03], [0.78, 0.14, i * 0.08]], [0.06, 0.035], { k: 0.01 });
    for (const z of [-0.1, 0.12]) { s.tube([[0.0, 0.32, z], [-0.05, 0.06, z]], [0.09, 0.04], { k: 0.02 }); for (let i = -1; i < 2; i++) s.tube([[-0.05, 0.07, z], [-0.17, 0.04, z + i * 0.06], [-0.21, -0.02, z + i * 0.07]], [0.035, 0.03, 0.01], { k: 0.01 }); }
  }, 0.018);
}
/** Justice: scales in the raised hand, the other pointing to the book, mantle blown up behind her */
function justice(s: Sculpt) {
  start(s);
  stand(s, -1, {
    female: true, hair: 'bun', head: { yaw: 8, pitch: 2, tilt: 3 }, traits: { long: 1.05 }, side: 11, twist: 14, pelvis: [-0.08, 0.95, 0], footR: [-0.12, 0.07, 0.0], footL: [0.09, 0.1, 0.2], kneeR: [-0.1, 0, 1], kneeL: [0.4, 0, 1],
    handR: [0.42, 1.08, 0.26], elbowR: [-0.4, -1, 0.2], palmR: { palm: [0, -1, 0], dir: [1, -0.1, 0.1], curl: 0.25 }, handL: [0.6, 1.56, 0.16], elbowL: [0.6, -1, 0], palmL: { palm: [-0.4, 0, 1], dir: [-0.1, 1, 0.1], curl: 0.7 },
  }, (c) => {
    const { j } = c; crownlet(c);
    skirt(c, C, { folds: 17, amp: 0.054, seed: 6, top: 0.45 }); chiton(c, C, { sleeves: true, seed: 7, soft: true }); hipCloth(c, C, 1, { y: 1.05, hem: 0.5, low: 0.62, seed: 7, tail: 0.55, folds: 8, slim: true }); sweep(c, 1, 0.98, 0.56, 5);
    // flying mantle to the viewer's left
    cloth(s, C, 1, [
      [add(j.shoulderR, [0.02, 0.03, -0.08]), add(j.shoulderR, [-0.06, -0.1, -0.08]), add(j.elbowR, [-0.1, 0, -0.06]), [-0.2, 0.98, -0.06]],
      [add(j.shoulderR, [-0.2, 0.04, -0.1]), add(j.shoulderR, [-0.24, -0.08, -0.04]), [-0.38, 1.16, -0.04], [-0.36, 1.0, -0.02]],
      [add(j.shoulderR, [-0.34, -0.06, -0.1]), add(j.shoulderR, [-0.4, -0.18, -0.04]), [-0.54, 1.12, -0.03], [-0.46, 0.94, 0.0]],
      [add(j.shoulderR, [-0.38, -0.24, -0.1]), add(j.shoulderR, [-0.46, -0.32, -0.04]), [-0.56, 0.96, -0.02], [-0.5, 0.82, 0.0]],
    ], { folds: 6, amp: 0.05, top: 0.6, seed: 4, hem: 0.05, clear: false });
    // balance hanging from the hand
    const g = add(j.handL, [0.0, 0.05, 0.05]); crisp(s, 0.013, () => {
      s.tube([add(g, [-0.19, -0.12, 0.0]), add(g, [0, -0.1, 0.02]), add(g, [0.19, -0.12, 0.0])], 0.013, { k: 0.004 }); s.tube([g, add(g, [0, -0.1, 0.02])], 0.012, { k: 0.004 });
      for (const e of SIDES) { const q = add(g, [e * 0.19, -0.12, 0]); for (const u of SIDES) s.tube([q, add(q, [u * 0.065, -0.17, 0])], 0.008, { k: 0.002 }); s.ell(add(q, [0, -0.18, 0]), [0.078, 0.026, 0.06], { k: 0.004 }); }
    });
  });
  small(s, () => { s.slab([0.36, 1.32, 0.16], [0.5, 0.07, 0.3], 0.008, { k: 0.003, rz: 37 }); s.slab([0.39, 1.36, 0.16], [0.47, 0.03, 0.28], 0.003, { k: 0.002, rz: 37 }); wreath(s, [0.98, 1.64, 0.08], 0.13, [1, 0.2, 0], [-0.2, 0.9, 0.3], { n: 13, t: 0.4 }); for (let i = 0; i < 7; i++) s.tube([[1.0, 1.52, 0.06], [1.16, 1.56 + i * 0.022, 0.06 + 0.012 * (i % 3)], [1.3, 1.55 + i * 0.03, 0.05]], [0.014, 0.024, 0.006], { k: 0.004 }); });
}
/** narrow diadem over the parting */
function crownlet({ s, j }: Fig) { const u = j.headUp, f = j.look, x = norm([u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]), H = (a: number, b: number, d: number) => add(j.head, add(add(mul(x, a), mul(u, b)), mul(f, d))); crisp(s, 0.013, () => s.tube(spline([H(-0.1, 0.06, 0.0), H(-0.066, 0.115, 0.066), H(0, 0.15, 0.09), H(0.066, 0.115, 0.066), H(0.1, 0.06, 0.0)], 5), 0.013, { k: 0.005 })); }

/** the State: veiled, bare breast, the fasces upright in both hands */
function fasces(s: Sculpt) {
  start(s);
  stand(s, 1, {
    female: true, dress: 'nude', hair: 'wavy', head: { yaw: 10, pitch: 6 }, traits: { chin: 1.05 }, side: -10, twist: -6, footL: [0.16, 0.07, 0.0], footR: [-0.06, 0.07, 0.14], kneeR: [-0.3, 0, 1],
    handR: [-0.44, 1.6, 0.18], elbowR: [-0.8, -1, 0], palmR: { palm: [0.9, 0, 0.3], dir: [0, 1, 0], curl: 0.7 }, handL: [-0.18, 1.12, 0.28], elbowL: [1, -0.4, 0.2], palmL: { palm: [0, 0.4, -0.8], dir: [-1, 0, 0], curl: 0.7 },
  }, (c) => {
    bosom(c); hipCloth(c, C, 1, { y: 1.0, hem: 0.1, low: 0.3, seed: 8, tail: 0.6, folds: 9, slim: true }); sweep(c, 1, 0.92, 0.26, 7); veil(c, { len: 0.3, seed: 8, cell: C });
    const { j } = c;
    cloth(s, C, 1, [[add(j.shoulderL, [-0.02, 0.05, -0.07]), add(j.shoulderL, [0.04, 0.0, -0.08]), add(j.elbowL, [0.02, 0.04, -0.08])], [add(j.shoulderL, [0.12, 0.02, -0.08]), add(j.shoulderL, [0.16, -0.08, -0.05]), add(j.elbowL, [0.12, 0.0, -0.05])], [add(j.shoulderL, [0.22, -0.1, -0.06]), add(j.shoulderL, [0.23, -0.2, -0.03]), add(j.elbowL, [0.18, -0.14, -0.04])], [add(j.shoulderL, [0.2, -0.3, -0.06]), add(j.shoulderL, [0.18, -0.38, -0.02]), [0.2, 1.0, -0.04]]], { folds: 6, amp: 0.045, top: 0.6, seed: 5, clear: false });
  });
  small(s, () => {
    const a: V3 = [0.17, 1.24, 0.33], b: V3 = [-0.17, 2.02, 0.22], d = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), x = norm([d[1], -d[0], 0] as V3), z: V3 = [0, 0, 1];
    for (let i = 0; i < 10; i++) { const t = (i / 10) * TAU, o = add(mul(x, Math.cos(t) * 0.066), mul(z, Math.sin(t) * 0.066)); s.tube([add(a, o), add(b, o)], 0.025, { k: 0.003 }); }
    s.tube([a, b], 0.06, { k: 0.004 }); for (const t of [0.06, 0.5, 0.94]) s.ring(lerp(a, b, t), 0.088, 0.014, d, { k: 0.003 });
    for (const [t, e] of [[0.12, 1], [0.32, -1], [0.56, 1], [0.76, -1]]) s.tube(spline([add(add(lerp(a, b, t), mul(x, -0.088 * e)), [0, 0, 0.02]), add(lerp(a, b, t + 0.09), [0, 0, 0.096]), add(add(lerp(a, b, t + 0.18), mul(x, 0.088 * e)), [0, 0, 0.02])], 4), 0.012, { k: 0.003 });
    // axe blade
    s.slab(add(b, [0.09, 0.0, 0.03]), [0.14, 0.13, 0.03], 0.01, { k: 0.006, rz: 20 }); s.tube([add(b, [0.13, 0.1, 0.03]), add(b, [0.18, 0.0, 0.03]), add(b, [0.13, -0.09, 0.03])], 0.018, { k: 0.01 });
    // book and mace on the arch
    s.slab([-0.7, 1.5, 0.1], [0.44, 0.1, 0.28], 0.01, { k: 0.004, rz: -24 }); s.slab([-0.72, 1.5, 0.12], [0.43, 0.065, 0.28], 0.003, { k: 0.002, rz: -24 }); s.tube([[-0.56, 1.62, 0.08], [-0.8, 1.68, 0.08], [-0.96, 1.72, 0.08], [-1.08, 1.74, 0.08], [-1.16, 1.76, 0.08]], [0.022, 0.026, 0.05, 0.06, 0.02], { k: 0.006 });
  });
}
/** Medicine: seen from behind, writing on a tablet; an antique bust, owl, skull and book */
function anatomy(s: Sculpt) {
  start(s);
  stand(s, -1, {
    female: true, dress: 'nude', muscle: 0.5, hair: 'bun', head: { yaw: 58, pitch: 16 }, side: 6, lean: 8, twist: 16, pelvis: [-0.05, 0.95, 0], footL: [0.12, 0.07, -0.1], footR: [-0.1, 0.09, 0.12], kneeL: [0.8, 0, 0.6], kneeR: [0.2, 0, 1],
    handL: [0.34, 1.25, 0.24], elbowL: [0.6, -0.4, -0.8], palmL: { palm: [0, 0.2, -1], dir: [0.8, -0.1, -0.5], curl: 0.5 }, handR: [-0.46, 1.22, 0.02], elbowR: [-0.8, 0.2, -0.6], palmR: { palm: [0, -1, 0], dir: [-1, -0.1, 0.1], curl: 0.35 },
  }, (c) => {
    hipCloth(c, C, -1, { y: 0.98, hem: 0.08, low: 0.12, seed: 6, tail: 0.3, folds: 9, slim: true });
    const { j } = c; cloth(s, C, 1, [[add(j.elbowR, [0.05, -0.06, -0.04]), add(j.handR, [0.08, -0.03, -0.05]), add(j.handR, [-0.02, -0.03, -0.04])], [add(j.elbowR, [0.05, -0.2, -0.06]), add(j.handR, [0.1, -0.16, -0.07]), add(j.handR, [0.0, -0.13, -0.05])], [[-0.16, 0.98, -0.12], [-0.22, 0.94, -0.12], [-0.28, 0.98, -0.08]]], { folds: 5, amp: 0.045, top: 0.6, seed: 3, clear: false });
  }, 0.24, 168);
  small(s, () => {
    s.slab([-0.62, 1.42, 0.1], [0.42, 0.045, 0.3], 0.006, { k: 0.003, rz: -26, rx: 24 }); s.slab([-0.6, 1.36, 0.1], [0.44, 0.05, 0.3], 0.006, { k: 0.003, rz: -26, rx: 24 });
    // book, skull, leaves
    s.slab([0.62, 1.5, 0.12], [0.5, 0.045, 0.28], 0.006, { k: 0.003, rz: 14 }); s.slab([0.62, 1.55, 0.12], [0.46, 0.04, 0.26], 0.004, { k: 0.002, rz: 14 });
    const q: V3 = [0.72, 1.72, 0.13]; s.ell(q, [0.115, 0.1, 0.1], { k: 0.01 }); s.ell(add(q, [-0.045, -0.075, 0.03]), [0.07, 0.055, 0.065], { k: 0.02 });
    for (const x of [-0.085, 0.0]) s.ball(add(q, [x, -0.02, 0.09]), 0.032, { k: 0.008, cut: true }); s.tube([add(q, [-0.05, -0.05, 0.11]), add(q, [-0.055, -0.08, 0.11])], 0.012, { k: 0.004, cut: true }); for (let i = 0; i < 5; i++) s.ball(add(q, [-0.09 + i * 0.02, -0.115, 0.085]), 0.011, { k: 0.002 });
    for (let i = 0; i < 8; i++) s.tube([[0.88, 1.6, 0.08], [0.98 + i * 0.012, 1.58 + i * 0.022, 0.1], [1.12 + 0.014 * (i % 3), 1.55 + i * 0.03, 0.06]], [0.014, 0.034, 0.008], { k: 0.005 });
    // owl
    const o: V3 = [0.42, 1.66, 0.1]; s.ell(o, [0.075, 0.13, 0.075], { k: 0.01, bump: { size: 0.035, amp: 0.006 } }); s.ell(add(o, [0, 0.15, 0.015]), [0.075, 0.066, 0.065], { k: 0.015 });
    for (const e of SIDES) { s.ring(add(o, [e * 0.031, 0.155, 0.07]), 0.024, 0.009, [e * 0.2, 0, 1], { k: 0.003 }); s.ball(add(o, [e * 0.031, 0.155, 0.068]), 0.011, { k: 0.002 }); s.tube([add(o, [e * 0.05, 0.2, 0.02]), add(o, [e * 0.062, 0.24, 0.02])], [0.018, 0.006], { k: 0.006 }); s.tube([add(o, [e * 0.07, 0.07, 0.01]), add(o, [e * 0.08, -0.06, 0.01]), add(o, [e * 0.04, -0.16, 0])], [0.03, 0.036, 0.012], { k: 0.01 }); }
    s.tube([add(o, [0, 0.145, 0.078]), add(o, [0, 0.12, 0.088])], [0.012, 0.004], { k: 0.003 });
  });
  // herm-like antique bust on a post at her knee
  place(s, -0.62, 0.17, 0.1, 6, 0.62, () => figure(s, 0.02, { female: true, dress: 'nude', hair: 'long', headScale: 1.3, handL: [0.24, 0.9, -0.1], handR: [-0.24, 0.9, -0.1] }, (c) => { bosom(c); s.slab([0, 0.45, 0], [1.4, 1.2, 1.2], 0.004, { cut: true, k: 0.004 }); s.slab([0, 1.02, -0.02], [0.24, 0.1, 0.2], 0.01, { k: 0.01 }); for (const e of SIDES) s.slab([e * 0.34, 1.1, 0], [0.2, 1.0, 0.8], 0.01, { cut: true, k: 0.01 }); }));
  small(s, () => { s.slab([-0.6, 0.4, 0.08], [0.17, 0.8, 0.15], 0.008, { k: 0.004 }); s.slab([-0.6, 0.79, 0.08], [0.22, 0.05, 0.19], 0.008, { k: 0.004 }); s.slab([-0.6, 0.05, 0.08], [0.24, 0.1, 0.2], 0.008, { k: 0.004 }); });
}
/** Philosophy as an old astronomer, seen from behind, stretched along the arch with the telescope */
function astronomer(s: Sculpt) {
  start(s);
  stand(s, 1, {
    dress: 'nude', muscle: 1.2, hair: 'balding', beard: 'long', age: 0.9, head: { yaw: -58, pitch: 0, tilt: -18 }, side: 28, lean: 6, twist: -8, pelvis: [0.2, 0.93, 0.02], footL: [0.06, 0.07, 0.1], footR: [-0.14, 0.07, -0.05], kneeL: [0.4, 0, 1], kneeR: [0.1, 0, 1],
    handL: [0.92, 1.3, 0.02], elbowL: [0.2, -1, -0.4], holdL: [1, 0.38, 0.04], gripRadius: 0.032, handR: [-0.24, 1.02, -0.06], elbowR: [-1, 0, -0.5], palmR: { palm: [0.8, 0, 0.5], dir: [0.3, -0.8, 0.2], curl: 0.4 },
  }, (c) => {
    const { j } = c;
    // cloth from under the arm along the arch to the knee
    cloth(s, C, 1, [[[0.74, 1.13, -0.03], [0.64, 1.13, -0.1], [0.5, 1.07, -0.13]], [[0.66, 0.92, -0.03], [0.56, 0.88, -0.13], [0.4, 0.88, -0.14]], [[0.5, 0.66, -0.02], [0.41, 0.6, -0.12], [0.26, 0.64, -0.14]], [[0.36, 0.38, 0.0], [0.28, 0.33, -0.1], [0.17, 0.4, -0.12]]], { folds: 6, amp: 0.055, top: 0.8, seed: 4, hem: 0.05, drift: 1.6 });
    cloth(s, C, 1, [[[1.0, 1.24, 0.02], [0.96, 1.2, -0.06], [0.82, 1.1, -0.06], [0.7, 1.1, -0.06]], [[1.02, 1.1, 0.03], [0.94, 1.04, -0.05], [0.8, 0.96, -0.06], [0.66, 0.98, -0.06]]], { folds: 5, amp: 0.04, top: 0.8, seed: 7, hem: 0.03 });
    // telescope in his hand
    const g = j.gripL, d = norm([1, 0.38, 0.04] as V3), p = (t: number): V3 => add(g, mul(d, t));
    s.detail(() => { s.tube([p(-0.16), p(0.2), p(0.21), p(0.52), p(0.53), p(0.72)], [0.028, 0.031, 0.04, 0.04, 0.05, 0.053], { k: 0.003 }); s.ring(p(0.72), 0.05, 0.012, d, { k: 0.003 }); s.ring(p(0.2), 0.04, 0.011, d, { k: 0.003 }); s.ring(p(-0.16), 0.027, 0.01, d, { k: 0.003 }); }, 0.017, 0.8);
    void j;
  }, 0.56, 176);
  small(s, () => {
    globe(s, [-0.5, 1.8, 0.02], 0.2); s.ring([-0.5, 1.8, 0.02], 0.205, 0.012, [0, 1, 0], { k: 0.003 });
    // three-legged stool behind him
    s.drum([0.62, 1.1, 0.0], [0.62, 1.16, 0.0], 0.15, { k: 0.006 }); s.ring([0.62, 1.16, 0], 0.15, 0.018, [0, 1, 0], { k: 0.004 }); for (const a of [0.4, 2.5, 4.6]) s.tube(spline([[0.62 + Math.sin(a) * 0.08, 1.1, Math.cos(a) * 0.08], [0.62 + Math.sin(a) * 0.15, 0.8, Math.cos(a) * 0.12], [0.62 + Math.sin(a) * 0.09, 0.45, Math.cos(a) * 0.09], [0.62 + Math.sin(a) * 0.17, 0.02, Math.cos(a) * 0.13]], 4), 0.026, { k: 0.006 });
  });
}
void arch; void book; void openBook; void toga; void tresses;

const spot = (id: string) => { const [x, z, , yaw] = PLACES[id]; return { x, z, y: IMPOST, facing: bearing(yaw) }; };
const W: Array<[string, string, string, (s: Sculpt) => void, string, string[]]> = [
  ['theologie', 'Theology', 'Veiled woman with book, papal tiara and crozier.', theology, 'loggia-1-l', ['loggia-north-front']],
  ['gesetzestafeln', 'Woman with the tables', 'She holds the open tables; an eagle and a serpent accompany her.', tablets, 'loggia-1-r', ['loggia-south-front']],
  ['justitia', 'Justice', 'Justice with scales, law book and wreath.', justice, 'loggia-2-l', ['loggia-south-back']],
  ['staat', 'The State', 'Veiled woman with the lictors’ bundle of rods.', fasces, 'loggia-2-r', ['loggia-north-back']],
  ['anatomie', 'Medicine', 'Seen from behind, she studies a tablet beside an antique bust; owl and skull lie on the arch.', anatomy, 'loggia-3-l', []],
  ['astronom', 'Philosophy', 'Old astronomer with telescope and globe, stretched along the arch.', astronomer, 'loggia-3-r', []],
];
export default W.map(([key, name, about, build, first, also]): Work => ({ id: `uni-loggia-${key}`, name, place: 'University, loggia', artist: '', year: '1884', about, photo: `uni-loggia-${key}`, series: 'University loggia', fixed: true, ...spot(first), ...(also.length ? { also: also.map(spot) } : {}), build }));

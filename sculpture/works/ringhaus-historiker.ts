import { add, lerp, norm, type V3 } from '../lib/math.ts';
import { inscribe } from '../letters.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { bearing, capsa, cloth, figure, flip, lay, openScroll, scroll, type Fig, type Pose, type Side, val } from './ringhaus-lib.ts';
import { headFrame } from './ringhaus-tracht.ts';

/** The eight historians on the ramps of the Parliament: four Greeks on the southern ramp, four Romans on the northern one. Each looks down the ramp; +z is where he looks. */
const C = 0.028, K = 1.32;

/** mantle over the lap of a seated man, falling over both shins to the ground; h = hem at [right side, right shin, middle, left shin, left side] */
function lap(c: Fig, sg: Side, o: { hem?: number[]; seed?: number; folds?: number; amp?: number; top?: number } = {}) {
  const { s, j } = c, P = j.pelvis;
  const [A, a, B, b] = sg > 0 ? [j.kneeR, j.footR, j.kneeL, j.footL] : [j.kneeL, j.footL, j.kneeR, j.footR];
  const m = (p: V3): V3 => [p[0] * sg, p[1], p[2]];
  const [Ak, Af, Bk, Bf, Q] = [A, a, B, b, P].map(m);
  const h = o.hem ?? [0.06, 0.12, 0.05, 0.3, 0.1], t = o.top ?? 0.1;
  const O = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
  const shin = (k: V3, f: V3, y: number): V3 => lerp(k, f, Math.max(0, Math.min(1, (k[1] - y) / Math.max(0.05, k[1] - f[1]))));
  const row = (q: number): V3[] => {
    // q 0 at the knees .. 1 at the hems
    const y = (i: number, y0: number) => y0 + (h[i] - y0) * q;
    const ra = shin(Ak, Af, y(1, Ak[1])), rb = shin(Bk, Bf, y(3, Bk[1]));
    return [
      [Ak[0] - 0.15, y(0, Ak[1] - 0.1), Ak[2] - 0.28], [ra[0] - 0.12, y(0, Ak[1] - 0.02), ra[2] - 0.06], [ra[0], y(1, Ak[1] + 0.05 * (1 - q)), ra[2] + 0.1],
      [(ra[0] + rb[0]) / 2, y(2, (Ak[1] + Bk[1]) / 2 - 0.12), (ra[2] + rb[2]) / 2 + 0.02],
      [rb[0], y(3, Bk[1] + 0.05 * (1 - q)), rb[2] + 0.1], [rb[0] + 0.12, y(4, Bk[1] - 0.02), rb[2] - 0.06], [Bk[0] + 0.15, y(4, Bk[1] - 0.1), Bk[2] - 0.28],
    ];
  };
  cloth(s, C, sg, [
    [O(Q, -0.2, t - 0.08, -0.12), O(Q, -0.18, t, 0.02), O(Q, -0.09, t + 0.02, 0.13), O(Q, 0, t, 0.16), O(Q, 0.09, t + 0.03, 0.13), O(Q, 0.18, t + 0.02, 0.02), O(Q, 0.2, t - 0.06, -0.12)],
    [O(lerp(Q, Ak, 0.5), -0.16, -0.08, -0.05), O(lerp(Q, Ak, 0.55), -0.1, 0.07, 0), O(lerp(Q, Ak, 0.6), 0, 0.1, 0), O(lerp(Ak, Bk, 0.5), 0, -0.04, -0.2), O(lerp(Q, Bk, 0.6), 0, 0.1, 0), O(lerp(Q, Bk, 0.55), 0.1, 0.07, 0), O(lerp(Q, Bk, 0.5), 0.16, -0.08, -0.05)],
    row(0), row(0.35), row(0.7), row(1),
  ], { folds: o.folds ?? 17, amp: o.amp ?? 0.05, top: 0.55, seed: o.seed ?? 5, hem: 0.03, drift: 1.4 });
}
/** himation from the shoulder of side sg: over the arm, down the side to the seat and behind the back */
function shawl(c: Fig, sg: Side, o: { seed?: number; over?: number; low?: number } = {}) {
  const { s, j, T } = c, m = (p: V3): V3 => [p[0] * sg, p[1], p[2]];
  const [S, E, H] = (sg > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR]).map(m);
  const t = (x: number, y: number, z: number) => m(T(sg * x, y, z)), f = (x: number, y: number) => m(c.F(sg * x, y, 0.01));
  const sd = o.seed ?? 3, w = lerp(E, H, o.over ?? 0.3), low = o.low ?? 0.5;
  // front edge over the breast, round the arm, across the back
  cloth(s, C, sg, [
    [t(-0.04, 0.53, -0.1), t(0.02, 0.56, -0.05), add(S, [-0.09, 0.075, 0.03]), f(0.07, 0.43), f(0.1, 0.3), f(0.12, 0.14)],
    [t(-0.02, 0.4, -0.15), add(S, [0.0, 0.055, -0.06]), add(S, [0.02, 0.07, 0.02]), add(S, [0.02, -0.02, 0.08]), f(0.15, 0.24), f(0.16, 0.08)],
    [t(0.08, 0.3, -0.17), add(S, [0.05, -0.08, -0.08]), add(S, [0.075, 0.0, 0.0]), add(lerp(S, E, 0.5), [0.03, 0.03, 0.065]), add(E, [0, 0.05, 0.06]), add(w, [-0.02, 0.06, 0.02])],
    [t(0.14, 0.12, -0.16), add(lerp(S, E, 0.6), [0.02, -0.05, -0.1]), add(lerp(S, E, 0.6), [0.07, 0, -0.02]), add(E, [0.06, 0, 0.0]), add(lerp(E, w, 0.5), [0.05, 0.02, 0]), add(w, [0.05, 0.03, 0])],
    [t(0.17, -0.04, -0.14), add(E, [0.0, -0.18, -0.12]), add(E, [0.09, -0.16, -0.06]), add(E, [0.1, -0.16, 0.02]), add(lerp(E, w, 0.5), [0.09, -0.16, 0.02]), add(w, [0.08, -0.14, 0.02])],
    [t(0.2, -0.12, -0.16), add(E, [0.02, -low * 0.8, -0.14]), add(E, [0.12, -low * 0.85, -0.08]), add(E, [0.14, -low, 0.02]), add(lerp(E, w, 0.5), [0.12, -low * 1.05, 0.04]), add(w, [0.1, -low * 0.9, 0.04])],
  ], { folds: 10, amp: 0.04, top: 0.7, seed: sd, hem: 0.04, fall: 0.5 });
  // down the back to the seat
  cloth(s, C, sg, [
    [add(S, [0.02, 0.06, -0.04]), t(0.05, 0.54, -0.1), t(-0.06, 0.5, -0.11), t(-0.13, 0.4, -0.11)],
    [t(0.2, 0.28, -0.14), t(0.07, 0.3, -0.18), t(-0.08, 0.26, -0.18), t(-0.17, 0.2, -0.12)],
    [t(0.22, 0.0, -0.18), t(0.07, 0.0, -0.21), t(-0.08, 0.0, -0.21), t(-0.2, 0.0, -0.15)],
    [t(0.25, -0.2, -0.2), t(0.08, -0.24, -0.26), t(-0.1, -0.24, -0.26), t(-0.24, -0.18, -0.18)],
  ], { folds: 9, amp: 0.045, top: 0.6, seed: sd + 5, drift: 1.4 });
}
/** tunic: a sheet with fine folds hanging from the shoulders, round neck, loose sleeves to the elbow */
function tunic(c: Fig, seed = 2) {
  const { s, j, T } = c, f = (x: number, y: number, d: number) => lay(c, x, y, d);
  s.limb(T(0, 0.24, 0), T(0, -0.02, 0), 0.14, 0.17, { k: 0.05, squash: [[0, 0, 1], 0.85], folds: { n: 13, amp: 0.008 } });
  s.detail(() => {
    const q = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];
    drape(s, [
      [add(j.shoulderR, [0.01, 0.07, 0.01]), f(-0.095, 0.53, 0.01), f(-0.055, 0.495, 0.01), f(0, 0.478, 0.012), f(0.055, 0.495, 0.01), f(0.095, 0.53, 0.01), add(j.shoulderL, [-0.01, 0.07, 0.01])],
      ...([[0.17, 0.42, 0.014], [0.175, 0.33, 0.018], [0.17, 0.22, 0.026], [0.17, 0.1, 0.034], [0.17, 0.02, 0.03]] as const).map(([w, y, d]) => q.map((v) => f(v * w, y - 0.02 * (1 - v * v), d))),
    ], { folds: 11, amp: 0.017, top: 0.6, seed, thick: 0.022, clear: false, drift: 0.8 });
  }, C * 0.72, 0.8);
  s.detail(() => { for (const [a, b, w] of [[j.shoulderL, j.elbowL, 1], [j.shoulderR, j.elbowR, -1]] as Array<[V3, V3, number]>) {
    s.limb(lerp(a, b, -0.02), lerp(a, b, 0.8), 0.074, 0.088, { k: 0.02, folds: { n: 8, amp: 0.011, twist: 0.7 } });
    for (let i = 0; i < 3; i++) { const p = lerp(a, b, 0.15 + i * 0.22); s.tube(spline([add(p, [w * -0.03, 0.06, 0.05]), add(p, [w * 0.02, -0.01 - i * 0.01, 0.088]), add(p, [w * 0.05, -0.075, 0.04]), add(p, [w * 0.03, -0.095, -0.03])], 4), val([0.008, 0.016, 0.015, 0.006], 4), { k: 0.016 }); }
  } }, C * 0.72, 0.8);
}
/** wreath of pointed leaves in pairs, open over the brow, tied at the nape */
function laurel(c: Fig, k = 1.08) {
  const { s } = c, H = headFrame(c, k), sit = (a: number, y: number, d: number): V3 => {
    let r = 0.17; for (let i = 0; i < 16; i++) { const v = s.probe(H(Math.sin(a) * r, y, Math.cos(a) * r - 0.012)); if (v < 0.001 || r < 0.05) break; r -= v * 0.8; }
    return H(Math.sin(a) * (r + d), y, Math.cos(a) * (r + d) - 0.012);
  };
  const leaves: V3[][] = [], stems: V3[][] = [];
  for (const e of [-1, 1]) {
    const y = (a: number) => 0.058 + 0.026 * Math.cos(a);
    stems.push(Array.from({ length: 12 }, (_, i) => { const a = 3.0 - (i / 11) * 2.75; return sit(e * a, y(a), 0.004); }));
    for (let i = 0; i < 9; i++) for (const u of [-1, 1]) { const a = 2.85 - i * 0.3; leaves.push([sit(e * a, y(a) + u * 0.004, 0.006), sit(e * (a - 0.16), y(a - 0.16) + u * 0.02, 0.016), sit(e * (a - 0.34), y(a - 0.34) + u * 0.024, 0.02)]); }
  }
  s.detail(() => { for (const l of stems) s.tube(l, 0.008, { k: 0.003 }); for (const l of leaves) s.tube(l, [0.008, 0.017, 0.006], { k: 0.0015 }); for (const e of [-1, 1]) s.tube([H(0, 0.034, -0.125), H(e * 0.022, 0.0, -0.135), H(e * 0.028, -0.06, -0.12)], [0.012, 0.012, 0.006], { k: 0.004 }); }, 0.012, 0.8);
}

interface Spec { name?: string; shift?: number; /** seat lower than usual by this much */ low?: number; pose: Pose; dress: (c: Fig) => void; props?: (c: Fig) => void; seat?: 'block' | 'chair' }
function historian(s: Sculpt, { name, shift = 0, low = 0, pose, dress, props, seat }: Spec) {
  s.tone = 'marble'; s.nearTris = 46000; s.farTris = 2600;
  s.stack([{ w: 1.04, d: 1.46, h: 0.2 }], 0);
  if (name) inscribe(s, [[name, 0.115, 0.1]], 0.731, '#5d574c', { depth: 0.006 });
  s.at({ pos: [0, 0.17, -0.12 + shift], scale: K }, () => {
    s.piece(() => {
      // cubic seat with a moulded edge, or a curule chair with turned legs
      if (seat === 'chair') {
        s.slab([0, 0.44, -0.2], [0.6, 0.07, 0.46], 0.012, { k: 0.004 });
        for (const e of [-1, 1]) for (const z of [-0.4, 0.0]) { s.tube([[e * 0.25, 0, z], [e * 0.25, 0.12, z], [e * 0.25, 0.26, z], [e * 0.25, 0.42, z]], [0.045, 0.03, 0.05, 0.036], { k: 0.006 }); s.ball([e * 0.25, 0.18, z], 0.044, { k: 0.01 }); }
        s.slab([0, 0.2, -0.2], [0.42, 0.4, 0.34], 0.02, { k: 0.01 });
      } else {
        s.slab([0, 0.22 - low / 2, -0.2], [0.58, 0.44 - low, 0.46], 0.01, { k: 0.004 });
        s.slab([0, 0.44 - low, -0.2], [0.64, 0.05, 0.52], 0.012, { k: 0.004 });
        s.slab([0, 0.04, -0.2], [0.64, 0.08, 0.52], 0.012, { k: 0.004 });
      }
    }, 0.04);
    figure(s, C, {
      dress: 'nude', muscle: 1.15, girth: 1.06, headScale: 1.08, pelvis: [0, 0.58, -0.16], age: 0.6, beard: 'curly', hair: 'cropped', toes: 9,
      footR: [-0.13, 0.07, 0.42], footL: [0.15, 0.07, 0.16], kneeR: [-0.2, 0.6, 1], kneeL: [0.24, 0.5, 1], ...pose,
    }, (c) => { dress(c); props?.(c); });
  });
}
/** fillet round the hair, tied at the nape */
const fillet = ({ s, j }: Fig, k = 1.08) => s.detail(() => {
  const X = norm([j.look[2], 0, -j.look[0]] as V3), Z = j.look, Y = j.headUp;
  const H = (x: number, y: number, z: number): V3 => add(j.head, [0, 1, 2].map((i) => (X[i] * x + Y[i] * y + Z[i] * z) * k) as V3);
  s.tube(Array.from({ length: 33 }, (_, i) => {
    const a = (i / 32) * 6.2832, y = 0.066 + 0.014 * Math.cos(a);
    let r = 0.16;
    for (let k = 0; k < 16; k++) { const v = s.probe(H(Math.sin(a) * r, y, Math.cos(a) * r - 0.012)); if (v < 0.001 || r < 0.05) break; r -= v * 0.8; }
    return H(Math.sin(a) * r, y, Math.cos(a) * r - 0.012);
  }), 0.0105, { k: 0.003 });
  for (const e of [-1, 1]) s.tube([H(0, 0.044, -0.125), H(e * 0.022, 0.03, -0.14), H(e * 0.018, -0.03, -0.13)], [0.012, 0.012, 0.006], { k: 0.004 });
}, 0.013, 0.8);

// ------------------------------------------------------------------ the Greeks, bare-breasted in the himation
/** head bent over the boards on his right knee, the left hand on the thigh */
const xenophon: Spec = {
  pose: { lean: 12, twist: 6, head: { yaw: -20, pitch: 16 }, traits: { brow: 1.1, nose: 1.1 }, footR: [-0.14, 0.07, 0.42], footL: [0.16, 0.07, 0.1], handR: [-0.16, 0.755, 0.5], elbowR: [-1, 0.1, -0.2], palmR: { palm: [0, -1, 0], dir: [0.1, -0.1, 1], curl: 0.35 }, handL: [0.0, 0.74, 0.3], elbowL: [1, -0.1, 0], palmL: { palm: [0, -1, 0], dir: [-1, -0.1, 0.3], curl: 0.45 } },
  dress: (c) => { lap(c, 1, { hem: [0.05, 0.1, 0.04, 0.24, 0.08], seed: 5, folds: 19 }); shawl(c, -1, { seed: 3, over: 0.75, low: 0.55 }); fillet(c); },
  props: ({ s, j }) => s.detail(() => { for (const y of [0, 0.048]) s.slab(add(j.gripR, [0.0, -0.03 - y, 0.06]), [0.26, 0.04, 0.34], 0.006, { k: 0.002, rx: 5 }); }, 0.02, 0.8),
};
/** chin on the right hand, the left forearm along a scroll in the lap */
const thucydides: Spec = {
  pose: { lean: 22, twist: 10, side: -5, head: { yaw: 14, pitch: 0, tilt: -6 }, beard: 'full', hair: 'balding', age: 0.85, traits: { brow: 1.3, hollow: 0.5, nose: 1.1 }, footR: [-0.15, 0.1, 0.34], footL: [0.16, 0.07, 0.44], handR: [-0.03, 1.0, 0.36], elbowR: [-0.6, -1, 0.2], palmR: { palm: [0.2, 0.3, -1], dir: [0.4, 0.8, -0.1], curl: 0.9 }, handL: [-0.02, 0.72, 0.42], elbowL: [1, 0, 0.1], palmL: { palm: [0, -1, 0], dir: [-1, 0, 0.3], curl: 0.6 } },
  dress: (c) => { lap(c, -1, { hem: [0.06, 0.1, 0.05, 0.28, 0.1], seed: 8, folds: 18 }); shawl(c, 1, { seed: 6, over: 0.5, low: 0.5 }); },
  props: ({ s, j }) => s.detail(() => scroll(s, add(j.gripL, [-0.13, -0.03, 0.0]), add(j.gripL, [0.15, -0.03, 0.02]), 0.032), 0.026, 0.8),
};
/** reading from an open scroll held in both hands */
const herodot: Spec = {
  pose: { lean: 4, head: { yaw: 6, pitch: 20 }, beard: 'long', hair: 'curly', age: 0.7, footR: [-0.14, 0.07, 0.2], footL: [0.15, 0.07, 0.42], handR: [-0.17, 0.92, 0.42], elbowR: [-1, -0.6, 0], holdR: [0, 1, 0.3], handL: [0.2, 0.92, 0.42], elbowL: [1, -0.6, 0], holdL: [0, 1, 0.3], gripRadius: 0.024 },
  dress: (c) => { lap(c, -1, { hem: [0.05, 0.22, 0.05, 0.1, 0.06], seed: 11, folds: 18 }); shawl(c, 1, { seed: 9, over: 0.35 }); fillet(c); },
  props: ({ s, j }) => s.detail(() => openScroll(s, j.gripR, j.gripL, 0.24, 0.06), 0.024, 0.8),
};
/** upright, stylus lifted, looking up from the tablet on his thigh */
const polybios: Spec = {
  pose: { lean: -2, twist: -8, head: { yaw: 26, pitch: -4 }, beard: 'short', hair: 'curly', age: 0.4, footR: [-0.14, 0.07, 0.44], footL: [0.16, 0.12, 0.24], handR: [-0.24, 0.98, 0.34], elbowR: [-1, -0.5, -0.2], holdR: [0.3, 0.8, -0.3], gripRadius: 0.011, handL: [0.2, 0.8, 0.34], elbowL: [1, -0.2, 0], palmL: { palm: [-0.2, -1, 0], dir: [-0.3, 0, 1], curl: 0.35 } },
  dress: (c) => { lap(c, 1, { hem: [0.08, 0.14, 0.05, 0.2, 0.07], seed: 14, folds: 17 }); shawl(c, 1, { seed: 12, over: 0.4 }); },
  props: ({ s, j }) => s.detail(() => { s.slab(add(j.gripL, [-0.05, -0.05, 0.03]), [0.24, 0.045, 0.32], 0.01, { k: 0.003 }); s.limb(add(j.gripR, [-0.035, -0.095, 0.035]), add(j.gripR, [0.03, 0.08, -0.03]), 0.012, 0.014, { k: 0.002 }); }, 0.024, 0.8),
};

// ------------------------------------------------------------------ the Romans in tunic and toga
const roman: Pose = { muscle: 0.4, girth: 1.06, beard: undefined, hair: 'cropped', age: 0.5 };
const romanDress = (sg: Side, seed: number, over = 0.45, hem = [0.05, 0.09, 0.04, 0.09, 0.06]) => (c: Fig) => { tunic(c, seed); lap(c, sg, { hem, seed, folds: 19 }); shawl(c, 1, { seed: seed + 3, over, low: 0.5 });
  // sinus: the fold that swings from the right hip across the lap up to the left shoulder
  const { T, j } = c;
  cloth(c.s, C, 1, flip(1, [
    [T(-0.17, 0.12, 0.02), T(-0.09, 0.14, 0.14), T(0.02, 0.2, 0.16), T(0.1, 0.33, 0.14), add(j.shoulderL, [-0.05, 0.07, 0.05])],
    [T(-0.19, 0.06, 0.03), T(-0.09, 0.06, 0.19), T(0.05, 0.1, 0.21), T(0.14, 0.24, 0.17), add(j.shoulderL, [0.0, 0.06, 0.06])],
    [T(-0.2, 0.0, 0.05), T(-0.08, -0.02, 0.24), T(0.08, 0.02, 0.25), T(0.17, 0.15, 0.19), add(j.shoulderL, [0.04, 0.02, 0.07])],
  ]), { folds: 5, amp: 0.034, top: 0.9, seed: seed + 7, fall: 0.3, cols: 45 });
};
const caesar: Spec = {
  name: 'CAESAR',
  pose: { ...roman, lean: 0, head: { yaw: -16, pitch: 0 }, traits: { nose: 1.1, hook: 0.5, hollow: 0.6, chin: 1.1, brow: 1 }, footR: [-0.14, 0.07, 0.42], footL: [0.15, 0.07, 0.2], handR: [-0.2, 0.86, 0.46], elbowR: [-1, -0.4, 0], holdR: [0.2, 0.3, 1], gripRadius: 0.028, handL: [0.2, 0.78, 0.36], elbowL: [1, -0.2, 0] },
  dress: (c) => { romanDress(1, 5)(c); laurel(c); }, seat: 'chair',
  props: ({ s, j }) => s.detail(() => scroll(s, add(j.gripR, [-0.03, -0.045, -0.15]), add(j.gripR, [0.03, 0.045, 0.16]), 0.028), 0.024, 0.8),
};
const tacitus: Spec = {
  name: 'TACITVS',
  pose: { ...roman, age: 0.75, hair: 'balding', lean: 14, twist: -4, head: { yaw: 12, pitch: 14 }, traits: { brow: 1.2, frown: 0.6, hollow: 0.6 }, footR: [-0.13, 0.07, 0.22], footL: [0.15, 0.07, 0.44], handR: [-0.02, 0.93, 0.42], elbowR: [-1, -0.7, 0], holdR: [0.4, 0.8, -0.2], gripRadius: 0.011, handL: [0.16, 0.76, 0.44], elbowL: [1, 0, 0], palmL: { palm: [0, 1, 0], dir: [-0.5, 0, 1], curl: 0.3 } },
  dress: romanDress(-1, 9),
  props: ({ s, j }) => s.detail(() => { s.slab(add(j.gripL, [-0.07, 0.0, 0.04]), [0.26, 0.045, 0.34], 0.01, { k: 0.003, rx: -14 }); s.limb(add(j.gripR, [-0.05, -0.1, 0.025]), add(j.gripR, [0.035, 0.07, -0.018]), 0.012, 0.014, { k: 0.002 }); }, 0.024, 0.8),
};
const livius: Spec = {
  name: 'LIVIVS',
  pose: { ...roman, hair: 'curly', age: 0.35, lean: 2, twist: 10, head: { yaw: 22, pitch: -6 }, footR: [-0.14, 0.12, 0.36], footL: [0.15, 0.07, 0.24], handR: [-0.3, 0.82, 0.24], elbowR: [-1, 0, -0.4], palmR: { palm: [0.2, -1, 0], dir: [0.2, -0.1, 1], curl: 0.4 }, handL: [0.24, 0.9, 0.36], elbowL: [1, -0.5, 0], holdL: [0.1, 1, 0.25], gripRadius: 0.03 },
  dress: romanDress(1, 13, 0.3),
  props: ({ s, j }) => { s.detail(() => scroll(s, add(j.gripL, [-0.02, -0.17, -0.04]), add(j.gripL, [0.025, 0.2, 0.055]), 0.03), 0.024, 0.8); capsa(s, [-0.33, 0.0, 0.16], 0.11, 0.3); },
};
/** after a photograph: right leg stretched out, the sole over the edge of the plinth, the hand hanging over the raised knee, the left fist with a book on the breast */
const sallust: Spec = {
  name: 'SALLVSTIVS', shift: 0.1, low: 0.1,
  pose: { ...roman, age: 0.4, hair: 'short', pelvis: [0, 0.48, -0.16], lean: 5, twist: 6, head: { yaw: 14, pitch: 2, tilt: 5 }, traits: { nose: 1.1, chin: 1.05, brow: 0.7, hollow: 0.25, smile: 0.1 }, toes: 16, footR: [-0.24, 0.09, 0.42], footL: [0.17, 0.07, 0.18], kneeR: [-0.3, 1, 0.6], kneeL: [0.35, 0.6, 1], handR: [-0.2, 0.655, 0.33], elbowR: [-1, 0.1, -0.4], palmR: { palm: [0.05, -1, -0.1], dir: [0.35, -0.5, 0.8], curl: 0.4 }, handL: [0.0, 0.86, 0.26], elbowL: [0.9, -0.7, 0.2], fistL: true, holdL: [0.8, 0.35, -0.2], gripRadius: 0.02 },
  dress: (c) => {
    const { s, j, T } = c; tunic(c, 3); lap(c, 1, { hem: [0.13, 0.2, 0.1, 0.2, 0.14], seed: 17, folds: 6, amp: 0.02 }); shawl(c, 1, { seed: 20, over: 0.35, low: 0.6 });
    // the toga drawn over both shins: long smooth folds from the right knee down to the left ankle
    const A = (q: number, o: V3): V3 => add(lerp(j.kneeR, j.footR, q), o), B = (q: number, o: V3): V3 => add(lerp(j.kneeL, j.footL, q), o), mid = (q: number, u: number, z: number): V3 => { const p = lerp(A(q * 0.8, [0, 0, 0.08]), B(0.12 + q * 0.7, [0, 0, 0.1]), u); return [p[0], p[1] - 0.03 - 0.05 * Math.sin(Math.PI * u), p[2] + z]; };
    const Q = [0, 0.33, 0.66, 1];
    cloth(s, C, 1, [Q.map((q) => A(q * 0.72 - 0.02, [-0.1, 0.02, -0.05])), Q.map((q) => A(q * 0.76 - 0.02, [-0.02, 0.06, 0.085])), Q.map((q) => mid(q, 0.3, 0)), Q.map((q) => mid(q, 0.68, 0)), Q.map((q) => B(0.12 + q * 0.72, [0.0, 0, 0.115])), Q.map((q) => B(0.08 + q * 0.7, [0.11, 0, 0.0])), Q.map((q) => B(0.04 + q * 0.66, [0.12, 0.02, -0.12]))], { folds: 5, amp: 0.036, top: 0.7, seed: 23, hem: 0.01 });
    // and gathered across the lap
    cloth(s, C, 1, [[T(-0.2, 0.05, 0.02), T(-0.21, -0.02, 0.05), T(-0.22, -0.08, 0.1)], [T(-0.09, 0.09, 0.13), T(-0.09, 0.03, 0.19), T(-0.09, -0.02, 0.24)], [T(0.05, 0.1, 0.14), T(0.05, 0.03, 0.2), T(0.05, -0.02, 0.25)], [T(0.16, 0.14, 0.1), T(0.18, 0.06, 0.14), T(0.19, 0.0, 0.18)], [T(0.2, 0.22, 0.02), T(0.24, 0.12, 0.04), T(0.25, 0.04, 0.06)]], { folds: 4, amp: 0.03, top: 0.8, seed: 9, hem: 0.01 });
  },
  props: ({ s, j }) => s.detail(() => { s.slab(add(j.gripL, [0.08, 0.02, 0.01]), [0.2, 0.045, 0.15], 0.008, { k: 0.003, rz: 22 }); }, 0.022, 0.8),
};

const w = { artist: 'unknown', place: 'Parlament, ramp', year: '1900', wall: 'context-1131', fixed: true, photo: 'parlament-historiker' };
const S = bearing(-11.2), N = bearing(168.8);
const greek = (name: string, t: string) => `${name}, ${t}. The four Greek historians sit on the southern ramp of the Parliament, the four Romans on the northern one.`;
export default works(
  { ...w, id: 'parlament-xenophon', name: 'Xenophon', about: greek('Xenophon', 'who led the retreat of the Ten Thousand and wrote it down'), x: -794.14, z: -193.02, y: 6.05, facing: S, build: (s: Sculpt) => historian(s, xenophon) },
  { ...w, id: 'parlament-thukydides', name: 'Thucydides', about: greek('Thucydides', 'chronicler of the Peloponnesian War'), x: -796.26, z: -182.28, y: 4.65, facing: S, build: (s: Sculpt) => historian(s, thucydides) },
  { ...w, id: 'parlament-herodot', name: 'Herodotus', about: greek('Herodotus', 'the father of history'), x: -802.41, z: -195.42, y: 6.05, facing: S, build: (s: Sculpt) => historian(s, herodot) },
  { ...w, id: 'parlament-polybios', name: 'Polybius', about: greek('Polybius', 'the Greek who explained the rise of Rome'), x: -804.72, z: -184.05, y: 4.65, facing: S, build: (s: Sculpt) => historian(s, polybios) },
  { ...w, id: 'parlament-sallust', name: 'Sallust', about: greek('Sallust', 'historian of the conspiracy of Catiline'), x: -788.02, z: -223.92, y: 6.05, facing: N, build: (s: Sculpt) => historian(s, sallust) },
  { ...w, id: 'parlament-caesar', name: 'Julius Caesar', about: greek('Caesar', 'who wrote the history of his own wars'), x: -785.9, z: -234.67, y: 4.65, facing: N, build: (s: Sculpt) => historian(s, caesar) },
  { ...w, id: 'parlament-livius', name: 'Livy', about: greek('Livy', 'who told the story of Rome from its foundation'), x: -796.59, z: -224.85, y: 6.05, facing: N, build: (s: Sculpt) => historian(s, livius) },
  { ...w, id: 'parlament-tacitus', name: 'Tacitus', about: greek('Tacitus', 'the sharpest judge of the emperors'), x: -794.39, z: -236.24, y: 4.65, facing: N, build: (s: Sculpt) => historian(s, tacitus) },
);

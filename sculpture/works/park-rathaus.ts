import { add, lerp, mul, norm, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { D2R, SIDES, TAU, arc, ctxOf, buttons, crease, coat, man, mass, necktie, pose, pulls, say, shawl, shoe, sleeve, trousers, veil, vest, type Ctx, type V2 } from './park-lib.ts';

/** Monuments of the Rathauspark. */
const STAND: HumanOpt = { muscle: 0, hair: 'none', handL: [0.34, 0.92, 0], handR: [-0.34, 0.92, 0] };
/** whiskers in front of the ears down to head height y; run inside c.f */
const whiskers = (c: Ctx, y = -0.06, w = 0.012, fwd = 0.02) => { for (const q of SIDES) for (let i = 0; i < 5; i++) c.s.tube([c.H(q * 0.071, 0.02 - i * 0.004, 0.0 + i * 0.006), c.H(q * 0.0725, (0.02 + y) / 2, 0.006 + i * 0.007), c.H(q * (0.066 - i * 0.002), y + 0.004 * i, 0.014 + fwd * (i / 4) + i * 0.006)], [w * 0.6, w * 0.75, w * 0.4], { k: 0.004 }); };

// ------------------------------------------------------------------ Waldmüller
function waldmueller(s: Sculpt) {
  const M = '#f3f1ec', g = '#b9b6ae';
  s.nearTris = 85000; s.farTris = 6000;
  s.lathe([[1.3, -0.1], [1.3, 0.38], [1.27, 0.41], [0, 0.41]], g, 64);
  s.lathe([[1.1, 0.41], [1.1, 0.49], [1.08, 0.52], [1.04, 0.56], [1.01, 0.62], [0.995, 0.72], [0.99, 0.85], [0.99, 1.26], [0.97, 1.28], [0, 1.28]], '#e6e5e3', 72);
  s.lathe([[0.935, 1.28], [0.935, 1.42], [0, 1.42]], M, 72);
  for (const [t, y, h, w] of [['FERDINAND GEORG WALDMÜLLER', 1.08, 0.085, 1.42], ['1793-1865', 0.93, 0.085, 0.72]] as const) s.at({ pos: [0, 0, 0.992] }, () => say(s, t, [0, y, 0], h, w, '#4d4a45', { face: 'humanist', bend: 0.99 }));
  s.at({ pos: [0, 0, 0.937] }, () => say(s, 'JOS ENGELHART PICTOR', [0, 1.335, 0], 0.055, 1.35, '#8f8b84', { face: 'roman', bend: 0.935, track: 0.1 }));
  s.tone = M;
  s.at({ pos: [-0.29, 1.42, 0], scale: 1 }, () => {
    const K = 1.42;
    // the boulder they sit on
    s.at({ scale: K }, () => s.piece(() => {
      s.shape((x, y, z) => { const a = Math.atan2(z + 0.12, x - 0.08), r = Math.hypot(x - 0.08, z + 0.12), R = 0.3 + 0.03 * Math.sin(a * 3 + y * 4) + 0.02 * Math.sin(a * 7 + 1) - 0.05 * y; return Math.max(r - R, y - 0.45 - 0.02 * Math.sin(x * 14 + z * 9), -y - 0.02) * 0.75 + 0.006 * Math.sin(x * 37 + y * 21) * Math.sin(z * 33 - y * 17); }, [0.08, 0.2, -0.12], 0.55, { k: 0.03 });
      s.drum([0.17, -0.02, 0], [0.17, 0.025, 0], 0.56, { k: 0.03 });
    }, 0.034));
    man(s, K, {
      ...STAND, pelvis: [0, 0.56, -0.1], lean: 2, twist: -4, side: 0, girth: 1.06, headScale: 1.06, head: { yaw: 4, pitch: 3, tilt: 1 }, age: 0.42,
      traits: { nose: 1.08, hook: 0.12, long: 1.08, jaw: 1.02, chin: 1.08, lips: 0.95, eyes: 0.98, brow: 0.9, hollow: -0.1 } as never,
      footL: [0.35, 0.075, 0.5], kneeL: [0.35, 0.8, 1], footR: [-0.19, 0.1, 0.1], kneeR: [-0.3, 0.3, 1], toes: 8,
      handR: [-0.17, 0.98, 0.2], elbowR: [-1, -0.75, -0.1], holdR: [0.55, 0.65, 0.5], gripRadius: 0.007, handL: [0.35, 0.755, 0.27], elbowL: [1, -0.55, -0.2], holdL: [-0.2, 0.9, 0.35],
    }, (c) => {
      const { T, j } = c;
      vest(c, { w: 0.186, low: 0.0 });
      trousers(c, { r: 0.08, amp: 0.018 });
      for (const q of SIDES) shoe(c, q, { toe: 8 });
      for (const q of SIDES) sleeve(c, q, 0.064, { amp: 0.017, folds: 5, end: 1.86 });
      const G = coat(c, { w: 0.202, waist: 0.2, front: [30, 30, 48, 62], hem: 0.5, at: [0, 0, -0.12], flare: 0.27, folds: 6, amp: 0.02 });
      s.limb(add(j.gripR, [-0.05, -0.05, -0.05]), add(j.gripR, [0.06, 0.07, 0.05]), 0.011, 0.006, { k: 0.002 });
      // skirts of the coat spreading to the ground at either side
      const cl = (rows: V3[][], o: object) => s.detail(() => drape(s, rows, { thick: 0.045, clear: 0.006, ...o }), 0.0185 * K, 0.8);
      cl([[T(-0.17, 0.12, 0.09), T(-0.21, 0.12, -0.03), T(-0.15, 0.12, -0.14)], [[-0.27, 0.5, 0.12], [-0.31, 0.5, -0.08], [-0.2, 0.5, -0.26]], [[-0.31, 0.24, 0.17], [-0.37, 0.24, -0.06], [-0.24, 0.24, -0.32]], [[-0.33, 0.01, 0.26], [-0.46, 0.01, -0.02], [-0.28, 0.01, -0.36]]], { folds: 5, amp: 0.05, top: 0.3, seed: 3, hem: 0.01 });
      cl([[T(-0.1, 0.1, -0.15), T(0.05, 0.1, -0.17), T(0.17, 0.1, -0.1)], [[-0.18, 0.45, -0.32], [0.05, 0.45, -0.37], [0.25, 0.45, -0.3]], [[-0.24, 0.02, -0.38], [0.05, 0.02, -0.45], [0.33, 0.02, -0.38]]], { folds: 6, amp: 0.045, top: 0.4, seed: 6, hem: 0.01 });
      // tail of the coat slipping over the front of the boulder
      cl([[[0.05, 0.5, 0.12], [0.2, 0.49, 0.1]], [[0.08, 0.45, 0.25], [0.24, 0.44, 0.24]], [[0.13, 0.32, 0.27], [0.27, 0.29, 0.29]]], { folds: 2, amp: 0.02, top: 0.5, seed: 1, hem: 0.03, thick: 0.035 });
      c.p(() => {
        shawl(c, G, { r0: 0.7, r1: 6, w: 0.07, notch: 0.2, t: 0.022 });
        // high collar, stock and the ends of the scarf
        for (const h of [0.55, 0.585, 0.62]) s.ring(T(0, h, 0.004), 0.061, 0.018, [0, 1, 0.2], { k: 0.006 });
        for (const q of SIDES) s.sheet([[T(q * 0.02, 0.635, 0.082), T(q * 0.055, 0.655, 0.045)], [T(q * 0.04, 0.56, 0.1), T(q * 0.075, 0.58, 0.055)]], 0.011, { k: 0.004 });
        for (const q of SIDES) s.tube([T(q * 0.004, 0.555, 0.098), T(q * 0.018, 0.51, 0.125), T(q * 0.028, 0.46, 0.148)], [0.012, 0.02, 0.01], { k: 0.008, squash: [[0, 0, 1], 0.45] });
        buttons(c, 0, 0.33, 0, 0.07, 5, 0.011);
        for (const [y, r] of [[0.22, 0.01], [0.14, 0.012], [0.07, 0.012]]) crease(c, [[-0.13, y + 0.03], [-0.04, y], [0.05, y + 0.004], [0.13, y + 0.03]], r);
        // sketch book in the left hand, its sheets rolling over
        const o: V3 = [0.27, 0.64, 0.4];
        const bk = (u: number, v: number): V3 => add(o, [(u - 0.5) * 0.21, v * 0.2, -0.06 + 0.1 * u + 0.05 * v]);
        s.sheet([0, 0.25, 0.5, 0.75, 1].map((v) => [0, 0.5, 1].map((u) => add(bk(u, v), [0.012 * Math.sin(v * 3), 0, 0]))), 0.022, { k: 0.004 });
        s.sheet([[0, 0.5, 1].map((u) => bk(u, 1)), [0, 0.5, 1].map((u) => add(bk(u, 1), [0, 0.025, 0.035])), [0, 0.5, 1].map((u) => add(bk(u, 1), [0, 0.0, 0.07]))], 0.014, { k: 0.004 });
      });
      c.f(() => { mass(c, { brow: 0.58, temple: 0.66, thick: (t, u) => 0.01 + 0.012 * Math.abs(u) ** 2 + 0.006 * Math.max(0, Math.cos((t - 60) * D2R)), curl: [0.03, 0.012, 0.0034], nape: -0.9, burns: -0.6, edge: 0.16 }); });
    }, 0.0175);
    // the young woman leaning over his shoulder, and the child in her arms
    s.at({ scale: K }, () => {
      pose(s, { female: true, hair: 'none', p: [0.47, 0.58, -0.18], up: [-0.34, 0.9, 0.2], front: [-0.1, -0.15, 1], look: [-0.42, -0.68, 0.6], k: 0.9, cell: 0.0175, muscle: 0,
        handL: [0.4, 0.665, 0.27], elbowL: [1, -0.5, 0.1], palmL: { palm: [0.1, -0.2, -0.95], dir: [-0.95, 0.1, 0.1], curl: 0.35 }, handR: [0.36, 0.78, 0.05], elbowR: [-0.5, -1, 0], footL: [0.72, 0.07, 0.1], footR: [0.55, 0.07, 0.0], kneeL: [0.5, 0.3, 1], kneeR: [0.2, 0.3, 1] }, (q) => {
        const c = ctxOf(s, q), { T, H } = c;
        s.detail(() => drape(s, [arc(c, 0.54, 0.1, 0.075, 12), arc(c, 0.42, 0.185, 0.135, 8), arc(c, 0.28, 0.17, 0.14, 6, 0.012), arc(c, 0.1, 0.15, 0.13, 6), arc(c, -0.02, 0.2, 0.17, 6)], { folds: 6, amp: 0.018, thick: 0.03, seed: 3 }), 0.0175 * 1.3, 0.8);
        sleeve(c, 1, 0.058, { amp: 0.017, folds: 5, end: 1.8 });
        c.f(() => {
          // scarf bound tightly over the hair and knotted at the nape
          s.ell(H(0, 0.064, -0.032), [0.083, 0.074, 0.096], { k: 0.01 });
          s.tube([H(-0.076, 0.05, 0.02), H(-0.05, 0.088, 0.058), H(0, 0.1, 0.07), H(0.05, 0.088, 0.058), H(0.076, 0.05, 0.02)], [0.009, 0.01, 0.01, 0.01, 0.009], { k: 0.008 });
          s.tube([H(-0.078, 0.048, 0.02), H(-0.08, -0.0, -0.04), H(-0.04, -0.03, -0.1), H(0, -0.03, -0.11), H(0.04, -0.03, -0.1), H(0.08, -0.0, -0.04), H(0.078, 0.048, 0.02)], 0.011, { k: 0.008 });
          for (let i = 0; i < 5; i++) s.tube([H(-0.07 + i * 0.006, 0.06 + i * 0.012, 0.04 - i * 0.03), H(-0.02, 0.128 - i * 0.004, 0.01 - i * 0.02), H(0.07, 0.07 + i * 0.008, 0.02 - i * 0.03)], 0.005, { k: 0.006 });
          for (const e of SIDES) s.tube([H(0, -0.03, -0.11), H(e * 0.03, -0.07, -0.12), H(e * 0.045, -0.12, -0.1)], [0.012, 0.018, 0.01], { k: 0.006 });
          for (const e of SIDES) for (let i = 0; i < 4; i++) s.tube([H(e * (0.02 + i * 0.012), 0.078 - i * 0.006, 0.083 - i * 0.004), H(e * (0.056 + i * 0.005), 0.058 - i * 0.004, 0.056), H(e * 0.074, 0.02, 0.02 - i * 0.004)], 0.005, { k: 0.004 });
        });
      });
      // skirt to the ground, the bare foot out from under it
      veil(s, [
        [[0.42, 0.6, 0.02], [0.52, 0.62, 0.05], [0.66, 0.6, -0.06], [0.64, 0.6, -0.24], [0.5, 0.6, -0.33]],
        [[0.38, 0.44, 0.17], [0.54, 0.46, 0.21], [0.73, 0.43, 0.03], [0.72, 0.42, -0.26], [0.48, 0.42, -0.38]],
        [[0.4, 0.2, 0.17], [0.6, 0.2, 0.19], [0.79, 0.2, 0.03], [0.77, 0.2, -0.26], [0.48, 0.2, -0.42]],
        [[0.42, 0.01, 0.2], [0.65, 0.03, 0.16], [0.84, 0.01, -0.02], [0.8, 0.01, -0.3], [0.46, 0.01, -0.46]],
      ], { folds: 7, amp: 0.055, top: 0.45, seed: 9, hem: 0.015, thick: 0.045, drift: 0.6 }, 0.0185);
      pose(s, { child: true, hair: 'none', p: [0.57, 0.5, 0.1], up: [-0.28, 0.92, 0.15], front: [-0.75, 0, 0.3], look: [-0.9, -0.3, 0.3], k: 0.62, cell: 0.0135, handL: [0.4, 0.68, 0.1], handR: [0.42, 0.7, 0.24], elbowL: [0, -1, 0], elbowR: [0.3, -0.3, 1], footL: [0.54, 0.24, 0.1], footR: [0.57, 0.2, 0.17], kneeL: [-1, 0.2, 0.2], kneeR: [-1, 0.2, 0.4] }, (q) => {
        const c = ctxOf(s, q), { H, T } = c;
        s.detail(() => drape(s, [arc(c, 0.44, 0.075, 0.07), arc(c, 0.39, 0.125, 0.095), arc(c, 0.25, 0.155, 0.13), arc(c, 0.08, 0.155, 0.145), arc(c, -0.12, 0.2, 0.19), arc(c, -0.3, 0.22, 0.2)], { closed: true, folds: 8, amp: 0.03, thick: 0.035, seed: 5, hem: 0.02 }), 0.0135, 0.8);
        void T; for (const q of SIDES) sleeve(c, q, 0.062, { amp: 0.014, folds: 4, end: 1.75 });
        for (let i = 0; i < 44; i++) { const y = 1 - (i + 0.5) / 30, a = i * 2.39996; if (y < -0.45) continue; const h = Math.sqrt(1 - y * y), z = Math.cos(a) * h; if (z > 0.55 && y < 0.6) continue; s.ball(H(Math.sin(a) * h * 0.092, 0.045 + y * 0.098, -0.012 + z * 0.1), 0.026, { k: 0.006 }); }
      });
    });
  });
  void veil; void lerp; void norm; void spline; void TAU; void D2R; void pulls; void necktie; void whiskers;
}
type Unused = V2; void (0 as unknown as Unused);

// ------------------------------------------------------------------ Strauss (father) and Lanner
function strausslanner(s: Sculpt) {
  const m = '#a8a29a', v = '#4c6a62', d = '#3c5650';
  s.nearTris = 125000; s.farTris = 9000;
  // the curved wall with its two steps and the frieze of dancers
  const R = 6.6, C = 5.0, P = (a: number, r: number): V2 => [Math.sin(a) * r, C - Math.cos(a) * r], A = 40 * D2R, n = 24;
  const band = (r0: number, r1: number, y0: number, y1: number, t = m) => { for (let i = 0; i < n; i++) { const a = -A + (2 * A * i) / n, b = a + (2 * A) / n, q: V2[] = [P(a, r0), P(b, r0), P(b, r1), P(a, r1)]; s.frustum(q, q, y0, y1, t); } };
  band(R, R + 0.42, -0.1, 2.95); band(R - 0.05, R, 1.16, 1.24); band(R - 0.22, R, -0.1, 1.16); band(R - 0.42, R, -0.1, 1.05); band(R - 0.62, R, -0.1, 0.94);
  for (const y of [0.7, 0.62, 0.54]) band(R - 0.635, R - 0.6, y, y + 0.022);
  // pedestal with broken corners
  const poly = (k: number): V2[] => [[-1.3 * k, -1.2], [-1.3 * k, 0.15], [-0.78 * k, 0.98 * k], [0.78 * k, 0.98 * k], [1.3 * k, 0.15], [1.3 * k, -1.2]];
  s.frustum(poly(1), poly(0.985), -0.1, 0.92, m); s.frustum(poly(0.985), poly(0.96), 0.92, 0.95, m);
  s.at({ pos: [0, 0, 0.973] }, () => say(s, 'STRAVSS-LANNER', [0, 0.66, 0], 0.14, 1.3, '#7d776f', { face: 'sans', depth: 0.012 }));
  // couples turning in low relief along the wall
  s.tone = m;
  for (const q of SIDES) for (let i = 0; i < 5; i++) {
    const a = q * (9.5 + i * 6.3) * D2R, o = P(a, R + 0.03), k = 0.8, y0 = 1.27 + 0.05 * Math.sin(i * 2.1), f = (i + (q > 0 ? 1 : 0)) % 2 ? 1 : -1;
    s.at({ pos: [o[0], y0, o[1]], ry: -a / D2R, rz: f * 5, scale: k }, () => {
      s.piece(() => {
        const S = (p: V3): V3 => [p[0] * f, p[1], p[2]];
        s.ell(S([-0.1, 1.62, 0.05]), [0.085, 0.105, 0.09], { k: 0.01 }); s.ell(S([0.1, 1.74, 0.03]), [0.09, 0.11, 0.085], { k: 0.01 });
        s.ell(S([-0.135, 1.68, 0.03]), [0.09, 0.08, 0.08], { k: 0.01 }); s.ell(S([0.125, 1.8, 0.02]), [0.095, 0.07, 0.075], { k: 0.01 });
        s.tube([S([-0.1, 1.5, 0.03]), S([-0.14, 1.34, 0.02]), S([-0.13, 1.1, 0.02]), S([-0.2, 0.9, 0.0])], [0.05, 0.13, 0.095, 0.15], { k: 0.02, squash: [[0, 0, 1], 0.7] });
        s.tube([S([0.12, 1.6, 0]), S([0.15, 1.42, 0]), S([0.14, 1.1, -0.01]), S([0.16, 0.8, -0.02])], [0.055, 0.15, 0.12, 0.13], { k: 0.02, squash: [[0, 0, 1], 0.6] });
        s.tube([S([-0.2, 1.42, 0.05]), S([-0.42, 1.38, 0.05]), S([-0.62, 1.52, 0.03])], [0.045, 0.036, 0.03], { k: 0.015 });
        s.tube([S([0.0, 1.44, 0.08]), S([-0.1, 1.24, 0.12]), S([-0.22, 1.2, 0.1])], [0.045, 0.036, 0.035], { k: 0.015 });
        for (const e of [0, 0.12]) s.tube([S([0.12 + e, 0.8, -0.01]), S([0.16 + e * 1.6, 0.42, 0.0]), S([0.1 + e * 3, 0.05, 0.0]), S([0.0 + e * 3, 0.0, 0.03])], [0.08, 0.06, 0.045, 0.035], { k: 0.015 });
        for (let j = 0; j < 8; j++) { const u = j / 7; s.tube([S([-0.24 + 0.16 * u, 1.0, 0.02]), S([-0.42 + 0.36 * u, 0.55, 0.05 + 0.02 * Math.sin(j * 2)]), S([-0.72 + 0.62 * u, 0.1 + 0.08 * Math.sin(u * 5), 0.02])], [0.05, 0.075, 0.05], { k: 0.012 }); }
      }, 0.034);
    });
  }
  s.tone = v;
  const K = 1.5, y = 0.95;
  // one looks ahead with the bow hand raised; coat wide open over a buttoned waistcoat
  s.at({ pos: [-0.46, y, 0.36], ry: 8 }, () => man(s, K, {
    ...STAND, lean: 1, twist: 4, side: -1, head: { yaw: 16, pitch: 6 }, age: 0.25, girth: 0.84, headScale: 1.03,
    traits: { nose: 1.08, long: 1.08, jaw: 0.95, chin: 1.05, lips: 0.95, cheek: 1 } as never,
    footL: [0.14, 0.075, -0.06], kneeL: [0.3, 0, 1], footR: [-0.2, 0.075, 0.16], kneeR: [-0.3, 0, 1], toes: 16,
    handR: [-0.27, 1.13, 0.33], elbowR: [-1, -0.35, -0.3], fistR: true, handL: [0.27, 0.86, 0.12], elbowL: [0.8, -0.2, -0.7], palmL: { palm: [-0.8, 0, 0.3], dir: [0.1, -1, 0.15], curl: 0.55 },
  }, (c) => {
    const { T, j } = c;
    vest(c, { w: 0.15, low: -0.03 }); trousers(c, { r: 0.062, amp: 0.008, hem: 0.054 });
    for (const q of SIDES) { shoe(c, q, { toe: 16 }); sleeve(c, q, 0.052, { amp: 0.014, folds: 5, end: 1.9 }); }
    const G = coat(c, { w: 0.172, waist: 0.155, front: [34, 44, 62, 82], hem: 0.5, flare: 0.26, folds: 6, amp: 0.03, seed: 3 });
    c.p(() => {
      shawl(c, G, { r0: 0.8, r1: 5.2, w: 0.075, notch: 0.24, t: 0.02 }); necktie(c, 'bow');
      for (const q of SIDES) buttons(c, q * 0.045, 0.36, q * 0.03, 0.04, 5, 0.011);
      crease(c, [[-0.13, 0.02], [-0.04, -0.015], [0.04, -0.015], [0.13, 0.02]], 0.012);
      for (const [h, r] of [[0.2, 0.01], [0.12, 0.011]] as const) crease(c, [[-0.13, h + 0.03], [0, h], [0.13, h + 0.03]], r);
      // music in the hanging hand
      const o = j.handL, B = (u: number, w: number): V3 => add(o, [0.0 + 0.04 * w, -0.04 - 0.25 * w, -0.12 + 0.26 * u + 0.03 * w]);
      s.sheet([0, 0.5, 1].map((w) => [0, 0.5, 1].map((u) => add(B(u, w), [0.012 * Math.sin(u * 5), 0, 0]))), 0.018, { k: 0.004, m: d });
      s.sheet([0, 0.5, 1].map((w) => [0, 0.5, 1].map((u) => add(B(u, w), [0.03 + 0.02 * w, 0.01, 0]))), 0.014, { k: 0.004, m: d });
    });
    c.f(() => { mass(c, { brow: 0.56, temple: 0.6, thick: (t, u) => 0.014 + 0.03 * Math.max(0, Math.cos((t - 62) * D2R)) ** 3 + 0.012 * Math.abs(u), strands: 12, fine: 0.002, locks: 5, deep: 0.007, sweep: 0.3, wave: 0.5, nape: -0.9, burns: -0.62, edge: 0.15 }); whiskers(c, -0.07); });
  }));
  // the other listens with folded arms, chin on the chest
  s.at({ pos: [0.62, y, 0.46], ry: -62 }, () => man(s, K * 1.02, {
    ...STAND, lean: -1, twist: 0, side: 1, head: { yaw: 6, pitch: 15 }, age: 0.1, girth: 0.84, headScale: 1.03,
    traits: { nose: 1.06, long: 1.02, jaw: 0.95, chin: 1.02, lips: 1.02, cheek: 1 } as never,
    footL: [0.17, 0.075, 0.1], kneeL: [0.3, 0, 1], footR: [-0.12, 0.075, -0.05], kneeR: [-0.2, 0, 1], toes: 16,
    handR: [0.13, 1.19, 0.2], elbowR: [-1, -0.8, 0.2], palmR: { palm: [0, -0.2, -1], dir: [0.95, 0.15, -0.1], curl: 0.3 }, handL: [-0.12, 1.25, 0.225], elbowL: [1, -0.8, 0.2], palmL: { palm: [0, -0.3, -1], dir: [-0.9, 0.25, -0.25], curl: 0.35 },
  }, (c) => {
    vest(c, { w: 0.15, low: -0.04 }); trousers(c, { r: 0.062, amp: 0.008, hem: 0.054 });
    for (const q of SIDES) { shoe(c, q, { toe: 16 }); sleeve(c, q, 0.052, { amp: 0.015, folds: 5, end: 1.9 }); }
    const G = coat(c, { w: 0.172, waist: 0.15, front: [34, 34, 62, 122], hem: 0.48, flare: 0.21, folds: 5, amp: 0.02, seed: 8 });
    c.p(() => {
      shawl(c, G, { r0: 0.8, r1: 4.6, w: 0.075, notch: 0.26, t: 0.02 }); necktie(c, 'bow');
      crease(c, [[-0.13, 0.0], [-0.04, -0.035], [0.04, -0.035], [0.13, 0.0]], 0.012); buttons(c, 0, 0.18, 0, 0.02, 3, 0.011);
    });
    c.f(() => mass(c, { brow: 0.5, temple: 0.58, thick: (t, u) => 0.012 + 0.036 * Math.max(0, Math.cos((t - 66) * D2R)) ** 6 + 0.012 * Math.abs(u) ** 2, curl: [0.036, 0.014, 0.0044], nape: -0.8, burns: -0.4, edge: 0.13 }));
  }));
  // stool between them with the cloak thrown over it, trailing to the ground behind
  s.at({ pos: [0.12, y, -0.2], ry: 20, scale: 1.12 }, () => {
    for (const q of SIDES) for (const e of SIDES) s.block([q * 0.27, 0.24, e * 0.2], [0.07, 0.48, 0.07], v);
    s.block([0, 0.5, 0], [0.64, 0.09, 0.5], v);
    veil(s, [[[-0.4, 0.2, 0.22], [-0.1, 0.36, 0.3], [0.2, 0.3, 0.3], [0.38, 0.4, 0.18]], [[-0.36, 0.6, 0.16], [-0.1, 0.62, 0.2], [0.2, 0.62, 0.2], [0.36, 0.6, 0.12]], [[-0.36, 0.63, -0.12], [-0.1, 0.66, -0.1], [0.2, 0.65, -0.1], [0.38, 0.6, -0.12]], [[-0.45, 0.35, -0.34], [-0.1, 0.42, -0.38], [0.2, 0.42, -0.36], [0.44, 0.36, -0.3]], [[-0.62, 0.03, -0.5], [-0.15, 0.03, -0.62], [0.2, 0.03, -0.6], [0.5, 0.03, -0.44]]], { folds: 7, amp: 0.07, top: 0.6, seed: 4, thick: 0.05, drift: 0.8 }, 0.024);
  });
}

const w = { place: 'Rathauspark' };
export default works(

  { ...w, id: 'waldmueller', name: 'Ferdinand Georg Waldmüller', artist: 'Josef Engelhart', year: '1913', photo: 'waldmueller', x: -774.8, z: -614, facing: 205, clear: 2.2,
    about: 'The painter of Biedermeier Vienna with pencil and sketch book. A young woman and a child from his own pictures lean in to see what he is drawing.', build: waldmueller },
  { ...w, id: 'strauss-lanner', name: 'Johann Strauss (Father) and Joseph Lanner', artist: 'Franz Seifert', year: '1905', photo: 'strausslanner', x: -853.3, z: -345.2, facing: 10, clear: 4,
    about: 'The two fathers of the Viennese waltz, who first played in one band and later as rivals, stand before a curved wall on which couples whirl in low relief. The architect Robert Oerley drew the setting.', build: strausslanner },
);

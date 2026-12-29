import { add, lerp, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { SIDES, TAU, bearing, bodice, cloth, figure, lay, loop, mantle, sheer, share, skirt, type Fig, type Pose, type Side } from './ringhaus-lib.ts';

/** Caryatids: the sixteen of the Parliament's side porches after the Erechtheion, and the four different ones of the Palais Epstein (Vincenz Pilz). */
const C = 0.03;

/** round basket capital: beads, egg moulding, square slab; r = radius at the head, y from y0 to y1 in figure units */
function capital(s: Sculpt, c: V3, y1: number, r: number, wide: number) {
  const y0 = c[1], h = y1 - y0;
  s.piece(() => {
    const at = (y: number): V3 => [c[0], y0 + h * y, c[2]];
    // [height, radius] of the turned part: bead, necking, echinus
    const P: Array<[number, number]> = [[-0.12, 0.96], [0, 1.0], [0.05, 1.06], [0.12, 1.1], [0.18, 1.06], [0.22, 1.02], [0.34, 1.12], [0.5, 1.38], [0.62, 1.52], [0.72, 1.56], [0.78, 1.5]];
    s.shape((px, py, pz) => {
      const x = px - c[0], z = pz - c[2], v = (py - y0) / h;
      let k = 0;
      while (k < P.length - 2 && v > P[k + 1][0]) k++;
      const q = Math.max(0, Math.min(1, (v - P[k][0]) / (P[k + 1][0] - P[k][0])));
      return Math.max((Math.hypot(x, z) - r * (P[k][1] + (P[k + 1][1] - P[k][1]) * q)) * 0.75, (v - 0.8) * h, (-0.12 - v) * h);
    }, [c[0], y0, c[2]], r * 1.9, { k: 0.002 });
    for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; s.ball([c[0] + Math.sin(a) * r * 1.12, y0 + h * 0.12, c[2] + Math.cos(a) * r * 1.12], 0.0105, { k: 0.002 }); }
    // eggs in their shells
    const n = 16;
    for (let i = 0; i < n; i++) {
      const p = (a: number, y: number, q: number): V3 => [c[0] + Math.sin(a) * r * q, y0 + h * y, c[2] + Math.cos(a) * r * q];
      const a = (i / n) * TAU, b = ((i + 0.5) / n) * TAU;
      s.tube([p(a, 0.33, 1.12), p(a, 0.48, 1.38), p(a, 0.62, 1.55), p(a, 0.7, 1.58)], [0.007, 0.017, 0.021, 0.015], { k: 0.002 });
      s.tube([p(b, 0.28, 1.08), p(b, 0.48, 1.38), p(b, 0.72, 1.58)], [0.006, 0.0075, 0.0085], { k: 0.002 });
    }
    s.slab(at(0.9), [wide, h * 0.2, wide], 0.006, { k: 0.002 });
  }, 0.0155);
}
/** strands of hair from behind the ears over the shoulders to the breast */
function tresses(c: Fig, y = 0.32) {
  const { s, j } = c, F = (x: number, v: number, d: number) => lay(c, x, v, d);
  s.detail(() => {
    for (const e of SIDES) for (const [q, d] of [[0, 0], [1, 0.03]]) {
      const S = e > 0 ? j.shoulderL : j.shoulderR;
      const p = spline([add(j.head, [e * 0.075, 0.01, -0.045]), add(j.head, [e * (0.066 + d * 0.6), -0.115, -0.035]), add(lerp(j.neck, S, 0.45), [0, 0.07 - d * 0.3, 0.035]), F(e * (0.085 + d), 0.45, 0.012), F(e * (0.09 + d * 0.8), y + q * 0.04, 0.012)], 6);
      const N = p.length - 1;
      for (let k = 0; k < 3; k++) s.tube(p.map((v, i): V3 => { const a = (i / N) * 15 + (k / 3) * TAU + q; return [v[0] + Math.cos(a) * 0.009, v[1], v[2] + Math.sin(a) * 0.009]; }), p.map((_, i) => 0.0155 * (1 - 0.5 * (i / N) ** 2)), { k: 0.003 });
    }
    // braided knot down the nape
    s.tube(spline([add(j.head, [0, 0.0, -0.12]), add(j.head, [0, -0.12, -0.12]), add(j.neck, [0, -0.02, -0.12]), add(j.neck, [0, -0.2, -0.15])], 4), 0.045, { k: 0.02, folds: { n: 5, amp: 0.01, twist: 5 } });
  }, C * 0.55, 0.8);
}

type Arms = 'breast' | 'plain' | 'waist' | 'hips' | 'akimbo';
/** Erechtheion maiden: the leg on side sg carries the weight under upright pleats, the other presses smooth through the cloth */
function maiden(s: Sculpt, sg: Side, arms: Arms) {
  s.tone = 'limestone'; s.nearTris = 40000; s.farTris = 2200;
  const x = (p: V3): V3 => [p[0] * sg, p[1], p[2]];
  // o = arm on the outer (standing) side, i = arm towards the partner
  const hang: V3 = [0.3, 0.86, 0.06];
  const spec: Record<Arms, { o: V3; oe: V3; i: V3; ie: V3; op?: [V3, V3, number]; ip?: [V3, V3, number] }> = {
    breast: { o: hang, oe: [1, 0, -0.6], i: [0.0, 1.2, 0.2], ie: [-0.9, -0.7, 0.2], ip: [[0, -0.1, -1], [1, 0.3, 0.05], 0.12] },
    plain: { o: hang, oe: [1, 0, -0.6], i: [-0.25, 0.86, -0.04], ie: [-1, 0, -1] },
    waist: { o: [0.02, 1.16, 0.21], oe: [1, -0.4, 0.1], i: [-0.25, 0.86, -0.04], ie: [-1, 0, -1], op: [[0, -0.2, -1], [-1, 0.05, 0.05], 0.4] },
    hips: { o: [0.2, 1.0, 0.13], oe: [1, 0, -0.3], i: [0.02, 1.27, 0.2], ie: [-0.9, -0.9, 0.2], op: [[-1, 0, -0.4], [-0.4, -0.5, 0.8], 0.4], ip: [[0, -0.2, -1], [1, 0.4, 0.05], 0.5] },
    akimbo: { o: [0.2, 1.03, 0.09], oe: [1, 0.05, -0.4], i: [-0.25, 0.86, -0.04], ie: [-1, 0, -1], op: [[-1, 0, -0.2], [-0.5, -0.4, 0.8], 0.4] },
  };
  const q = spec[arms], P = (p?: [V3, V3, number]) => (p ? { palm: x(p[0]), dir: x(p[1]), curl: p[2], spread: 0.2 } : undefined);
  const pose: Pose = {
    female: true, girth: 1.12, neck: 0.012, headScale: 1.1, hair: 'wavy', locks: { vol: 1.5 }, toes: 6, side: sg * 2.5, head: { yaw: -sg * 6, pitch: 3 }, traits: { brow: 0.1, nose: 1.02, lips: 1.05, hollow: -0.6, eyes: 1.25 },
    ...(sg > 0 ? { footL: [0.1, 0.07, -0.02], footR: [-0.12, 0.07, 0.17], kneeR: [-0.1, 0, 1], handL: q.o, elbowL: q.oe, handR: q.i, elbowR: q.ie, palmL: P(q.op), palmR: P(q.ip) }
      : { footR: [-0.1, 0.07, -0.02], footL: [0.12, 0.07, 0.17], kneeL: [0.1, 0, 1], handR: x(q.o), elbowR: x(q.oe), handL: x(q.i), elbowL: x(q.ie), palmR: P(q.op), palmL: P(q.ip) }) as Pose,
  };
  let top: V3 = [0, 1.75, 0];
  s.at({ pos: [0, 0.0, -0.02], scale: 1.515 }, () => {
    figure(s, C, pose, (c) => {
      const { j, T } = c, a: V3 = [j.pelvis[0], 0, j.pelvis[2]];
      top = add(j.head, [0, 0.132, -0.02]);
      s.slab([0, 0.012, 0.03], [0.56, 0.05, 0.5], 0.006, { k: 0.003 });
      // upright pleats like the flutes of a column
      s.detail(() => drape(s, [
        loop(a, () => [1.13, 0.165, 0.135]), loop(a, () => [0.96, 0.21, 0.17]), loop([0, 0, 0.0], () => [0.5, 0.216, 0.172]), loop([0, 0, 0.0], () => [0.045, 0.23, 0.186]),
      ], { closed: true, folds: 21, cols: 127, amp: 0.04, top: 0.8, seed: 4, hem: 0.008, thick: sheer(s, C) }), C * 0.75, 0.8);
      // the free leg, smooth from hip to instep, with a few drawn folds
      const [H, K, An] = sg > 0 ? [add(j.pelvis, [-0.1, -0.06, 0.03]), j.kneeR, j.footR] : [add(j.pelvis, [0.1, -0.06, 0.03]), j.kneeL, j.footL];
      s.detail(() => {
        s.tube([add(H, [0, 0.02, 0.0]), lerp(H, K, 0.5), add(K, [0, 0, 0.012]), lerp(K, An, 0.35), add(An, [0, 0.1, 0.0])], [0.118, 0.118, 0.098, 0.094, 0.074], { k: 0.022 });
        for (const e of SIDES) s.tube(spline([add(H, [e * 0.1, 0.0, 0.05]), add(K, [e * 0.085, 0.1, 0.03]), add(K, [e * 0.08, -0.14, 0.02]), add(An, [e * 0.075, 0.05, 0.03])], 4), 0.017, { k: 0.012 });
        s.tube(spline([add(K, [-sg * 0.06, -0.02, 0.055]), add(lerp(K, An, 0.4), [0.01 * sg, 0, 0.078]), add(An, [sg * 0.05, 0.09, 0.07])], 4), 0.011, { k: 0.014 });
      }, C * 0.75, 0.8);
      bodice(c, C, { waist: 0.2, sleeves: false, seed: 5 });
      // blouse bulging over the hidden girdle, its edge an arch gathered in small waves
      const edge = (u: number) => 1.13 - 0.18 * Math.sin(u) ** 2 - 0.05 * (Math.cos(u) < 0 ? 1 : 0);
      const g = s.detail(() => drape(s, [
        loop(a, () => [1.32, 0.162, 0.15]), loop(a, (u) => [edge(u) + 0.09, 0.196, 0.17]), loop(a, (u) => [edge(u) + 0.02, 0.222, 0.186]), loop(a, (u) => [edge(u), 0.2, 0.166]),
      ], { closed: true, folds: 17, cols: 103, amp: 0.024, top: 0.4, seed: 9, thick: sheer(s, C), fall: 0.2 }), C * 0.75, 0.8);
      s.detail(() => { const e = g[g.length - 1]; s.tube(e.map((p, i) => add(p, [Math.sin((i / e.length) * TAU) * 0.012, Math.sin(i * 1.05) * 0.013, Math.cos((i / e.length) * TAU) * 0.012])), 0.017, { k: 0.008 }); }, C * 0.7, 0.8);
      const f = (x: number, y: number, d: number) => lay(c, x, y, d);
      // neck folds sagging between the breasts
      s.detail(() => { for (let i = 0; i < 4; i++) { const w = 0.12 - i * 0.012, d = 0.05 + i * 0.05; s.tube(spline([f(-w, 0.49 - i * 0.01, 0.008), f(-w * 0.55, 0.49 - d * 0.75, 0.01), f(0, 0.47 - d, 0.012), f(w * 0.55, 0.49 - d * 0.75, 0.01), f(w, 0.49 - i * 0.01, 0.008)], 4), 0.016, { k: 0.018 }); } }, C * 0.65, 0.8);
      // the cloth falls smoothly from the shoulders over the upper arms
      s.detail(() => { for (const [S, E] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) s.tube([add(S, [0, 0.03, 0]), lerp(S, E, 0.3), lerp(S, E, 0.52)], [0.048, 0.052, 0.05], { k: 0.03, folds: { n: 5, amp: 0.006, twist: 0.4 } }); }, C * 0.75, 0.8);
      // small cloak behind, its end drawn forward by the hanging hand
      cloth(s, C, 1, [
        [T(-0.13, 0.5, -0.09), T(0, 0.5, -0.115), T(0.13, 0.5, -0.09)], [[-0.2, 1.1, -0.17], [0, 1.1, -0.2], [0.2, 1.1, -0.17]], [[-0.23, 0.6, -0.17], [0, 0.6, -0.22], [0.23, 0.6, -0.17]], [[-0.23, 0.1, -0.18], [0, 0.06, -0.22], [0.23, 0.1, -0.18]],
      ], { folds: 11, amp: 0.036, top: 0.4, seed: 7 });
      const h = sg > 0 ? j.handL : j.handR;
      if (arms !== 'waist') cloth(s, C, sg, [
        [[0.2, 1.02, -0.08], [0.24, 1.0, -0.02], [0.25, 0.98, 0.05]], [[0.23, 0.82, -0.1], [Math.abs(h[0]) + 0.01, 0.8, -0.02], [Math.abs(h[0]) - 0.0, 0.79, 0.08]], [[0.24, 0.5, -0.1], [0.32, 0.46, -0.02], [0.31, 0.56, 0.08]],
      ], { folds: 4, amp: 0.034, top: 0.4, seed: 3, hem: 0.05, clear: 0.006 });
      tresses(c);
    });
    capital(s, [top[0], top[1], top[2]], 2.03, 0.098, 0.37);
  });
}

// ------------------------------------------------------------------ Palais Epstein
interface Epstein { sg: Side; pose: Pose; dress: (c: Fig) => void }
/** great mantle round shoulders and arms: loops from the neck over both forearms, body wrapped to the shins */
const wrapped = (sg: Side, o: { seed: number; tail?: number; low?: number }) => (c: Fig) => {
  const { s, j, T } = c, [A, B] = sg > 0 ? [j.shoulderR, j.shoulderL] : [j.shoulderL, j.shoulderR];
  mantle(c, C, sg, { y0: 1.0, y1: 1.16, h0: o.low ?? 0.2, h1: 0.46, seed: o.seed, tail: 0, folds: 11, drift: 3 });
  const f = (x: number, y: number, d = 0.012) => lay(c, sg * x, y, d), t = (x: number, y: number, z: number) => T(sg * x, y, z);
  // shoulder part, falling in a deep swag before the breast
  cloth(s, C, 1, (sg > 0 ? (g: V3[][]) => g : (g: V3[][]) => g.map((r) => [...r].reverse()))([
    [add(A, [sg * 0.05, 0.07, 0.0]), f(-0.06, 0.5), f(0, 0.47), f(0.06, 0.5), add(B, [-sg * 0.05, 0.07, 0.0])],
    [add(A, [0, 0.055, 0.04]), f(-0.09, 0.42), f(0, 0.38), f(0.09, 0.42), add(B, [0, 0.055, 0.04])],
    [add(A, [-sg * 0.045, -0.02, 0.05]), f(-0.12, 0.33, 0.03), f(0, 0.28, 0.04), f(0.12, 0.33, 0.03), add(B, [sg * 0.045, -0.02, 0.05])],
    [add(A, [-sg * 0.07, -0.14, 0.05]), f(-0.13, 0.24, 0.05), f(0.01, 0.19, 0.06), f(0.14, 0.22, 0.05), add(B, [sg * 0.07, -0.14, 0.05])],
  ]), { folds: 6, amp: 0.026, top: 0.6, seed: o.seed + 2, drift: 0.6 });
  // over the back
  cloth(s, C, 1, (sg > 0 ? (g: V3[][]) => g : (g: V3[][]) => g.map((r) => [...r].reverse()))([
    [add(A, [sg * 0.03, 0.07, -0.02]), t(-0.06, 0.55, -0.1), t(0.06, 0.55, -0.1), add(B, [-sg * 0.03, 0.07, -0.02])],
    [add(A, [-sg * 0.06, -0.14, -0.07]), t(-0.08, 0.3, -0.17), t(0.08, 0.3, -0.17), add(B, [sg * 0.06, -0.14, -0.07])],
    [t(-0.25, -0.05, -0.1), t(-0.09, 0, -0.2), t(0.09, 0, -0.2), t(0.25, -0.05, -0.1)],
    [t(-0.24, -0.6, -0.12), t(-0.09, -0.62, -0.22), t(0.09, -0.62, -0.22), t(0.25, -0.66, -0.12)],
  ]), { folds: 9, amp: 0.034, top: 0.4, seed: o.seed + 4 });
  // sleeve of cloth over the arm of side sg with a long zigzag end
  const [E, H] = sg > 0 ? [j.elbowL, j.handL] : [j.elbowR, j.handR], tl = o.tail ?? 0.75;
  cloth(s, C, 1, (sg > 0 ? (g: V3[][]) => g : (g: V3[][]) => g.map((r) => [...r].reverse()))([
    [add(lerp(E, H, 0.7), [0, 0.035, 0.03]), add(lerp(E, H, 0.3), [0, 0.05, 0.04]), add(E, [sg * 0.04, 0.03, 0.01]), add(E, [sg * 0.03, 0.03, -0.06])],
    [add(lerp(E, H, 0.7), [0, -0.09, 0.05]), add(lerp(E, H, 0.3), [0, -0.1, 0.065]), add(E, [sg * 0.075, -0.12, 0.02]), add(E, [sg * 0.05, -0.12, -0.1])],
    [add(lerp(E, H, 0.45), [0, -tl * 0.35, 0.05]), add(E, [sg * 0.01, -tl * 0.45, 0.08]), add(E, [sg * 0.08, -tl * 0.5, 0.02]), add(E, [sg * 0.05, -tl * 0.5, -0.1])],
    [add(E, [-sg * 0.02, -tl * 0.62, 0.08]), add(E, [sg * 0.03, -tl * 0.86, 0.09]), add(E, [sg * 0.09, -tl, 0.02]), add(E, [sg * 0.05, -tl * 0.9, -0.1])],
  ]), { folds: 6, amp: 0.036, top: 0.6, seed: o.seed + 6, hem: 0.045, clear: 0.006 });
};
function epstein(s: Sculpt, { sg, pose, dress }: Epstein) {
  s.tone = 'marble'; s.nearTris = 46000; s.farTris = 2400;
  let top: V3 = [0, 1.75, 0];
  s.stack([{ w: 0.92, d: 0.82, h: 0.07 }], 0);
  s.at({ pos: [0, 0.05, 0], scale: 1.362 }, () => {
    figure(s, C, {
      female: true, girth: 1.12, neck: 0.012, headScale: 1.12, hair: 'bun', locks: { vol: 1.5 }, toes: 8, side: sg * 4, traits: { brow: 0.3, nose: 1.08, lips: 1.15, smile: 0.1, hollow: -0.6, chin: 1.05 },
      footL: sg > 0 ? [0.1, 0.07, -0.02] : [0.13, 0.07, 0.15], footR: sg > 0 ? [-0.13, 0.07, 0.15] : [-0.1, 0.07, -0.02], ...pose,
    }, (c) => {
      const { j } = c;
      top = add(j.head, [0, 0.132, -0.02]);
      skirt(c, C, { folds: 23, amp: 0.036, top: 0.5, wide: 0.92, hem: 0.03, seed: 6 });
      bodice(c, C, { seed: 4, sleeves: true });
      dress(c);
      // wavy strands from the temples to the knot
      s.detail(() => { for (const e of SIDES) for (let i = 0; i < 4; i++) { const p = spline([add(j.head, [e * 0.02, 0.09 - i * 0.012, 0.088]), add(j.head, [e * (0.078 + i * 0.006), 0.06 - i * 0.02, 0.05]), add(j.head, [e * (0.092 + i * 0.002), 0.02 - i * 0.018, -0.03]), add(j.head, [e * 0.04, -0.01 - i * 0.01, -0.115])], 5); s.tube(p.map((v, k): V3 => [v[0] + e * Math.sin(k * 1.4 + i) * 0.004, v[1] + Math.sin(k * 1.4 + i) * 0.007, v[2]]), 0.0115, { k: 0.004 }); } }, C * 0.5, 0.8);
      tresses(c, 0.4);
    });
    capital(s, top, 2.04, 0.1, 0.36);
  });
}
const palm = (p: V3, dir: V3, curl = 0.5) => ({ palm: p, dir, curl, spread: 0.2 });
/** 1: drawn into the mantle, one hand gathering it at the waist; 2: arms folded over the breast; 3: hands laid over each other; 4: hand at the collar, the other arm across under the cloth */
const FOUR: Epstein[] = [
  { sg: -1, pose: { head: { yaw: 22, pitch: 4 }, handR: [-0.16, 1.05, 0.17], elbowR: [-1, 0, -0.3], palmR: palm([0.6, 0, -1], [0.8, -0.5, 0.2]), handL: [0.12, 1.32, 0.2], elbowL: [1, -0.6, 0], palmL: palm([0, 0, -1], [-0.6, 0.8, 0], 0.7) }, dress: wrapped(-1, { seed: 3, tail: 0.6 }) },
  { sg: 1, pose: { head: { yaw: 26, pitch: 2 }, handR: [0.08, 1.26, 0.22], elbowR: [-0.8, -0.7, 0.4], palmR: palm([0, 0, -1], [1, 0.1, 0], 0.4), handL: [-0.08, 1.3, 0.25], elbowL: [0.8, -0.7, 0.4], palmL: palm([0, 0, -1], [-1, 0.2, 0], 0.4) }, dress: (c) => { mantle(c, C, 1, { y0: 0.94, y1: 1.1, h0: 0.24, h1: 0.6, seed: 6, tail: 0.55 }); } },
  { sg: 1, pose: { head: { yaw: -20, pitch: 6 }, handR: [0.06, 1.0, 0.24], elbowR: [-1, -0.3, 0], palmR: palm([0, -1, -0.4], [1, -0.4, 0.1], 0.6), handL: [-0.02, 1.06, 0.21], elbowL: [1, -0.4, 0], palmL: palm([0, 0, -1], [-1, -0.5, 0], 0.3) }, dress: (c) => { mantle(c, C, 1, { y0: 0.98, y1: 1.12, h0: 0.18, h1: 0.4, seed: 9, tail: 0.7, up: true }); } },
  { sg: 1, pose: { head: { yaw: -26, pitch: 5 }, handR: [0.02, 1.4, 0.17], elbowR: [-0.8, -1, 0.1], palmR: palm([0, 0, -1], [0.5, 0.9, 0], 0.9), handL: [-0.1, 1.17, 0.23], elbowL: [1, -0.6, 0], palmL: palm([0, 0, -1], [-1, 0.1, 0], 0.4) }, dress: wrapped(1, { seed: 12 }) },
];
/** little boy standing before the scroll over the door, a cloth slung round him */
function keystone(s: Sculpt) {
  s.tone = '#b5714e'; s.nearTris = 9000; s.farTris = 400;
  s.at({ pos: [0, 0, 0.02], scale: 0.47 }, () => {
    s.piece(() => { s.slab([0, 0.02, 0], [0.42, 0.06, 0.34], 0.01, { k: 0.004 }); }, 0.014);
    figure(s, 0.014, { child: true, dress: 'nude', hair: 'curly', headScale: 1.05, side: 5, head: { yaw: -14, pitch: 6 }, footL: [0.08, 0.07, -0.02], footR: [-0.11, 0.07, 0.1], handL: [0.24, 1.12, 0.02], elbowL: [1, 0.2, -0.4], handR: [-0.15, 0.72, 0.16], elbowR: [-1, 0, -0.3], traits: { smile: 0.4, hollow: -0.8 } }, (c) => {
      const P = c.j.pelvis;
      cloth(s, 0.014, 1, [
        [add(P, [-0.14, 0.02, 0.02]), add(P, [0, -0.03, 0.13]), add(P, [0.14, 0.06, 0.05])],
        [add(P, [-0.16, -0.1, 0.03]), add(P, [0, -0.15, 0.15]), add(P, [0.17, -0.04, 0.06])],
        [add(P, [-0.18, -0.24, 0.02]), add(P, [-0.02, -0.24, 0.14]), add(P, [0.2, -0.16, 0.05])],
      ], { folds: 6, amp: 0.02, top: 1, seed: 3 });
      cloth(s, 0.014, 1, [[add(P, [0.13, 0.06, 0.04]), add(P, [0.15, 0.06, -0.06])], [add(P, [0.2, -0.2, 0.03]), add(P, [0.22, -0.2, -0.07])], [add(P, [0.18, -0.48, 0.04]), add(P, [0.24, -0.44, -0.08])]], { folds: 3, amp: 0.025, seed: 6 });
    });
  });
}

const N = [[-834.6, -298.53], [-835.44, -298.7], [-838.4, -299.28], [-839.24, -299.45], [-842.18, -300.03], [-843.03, -300.2], [-845.98, -300.78], [-846.82, -300.95]].map(([x, z]) => [x, z, 2.1, 168.8]);
const S = [[-877.84, -144.19], [-876.99, -144.02], [-874.04, -143.43], [-873.2, -143.27], [-870.25, -142.69], [-869.41, -142.52], [-866.46, -141.93], [-865.61, -141.77]].map(([x, z]) => [x, z, 2.1, 348.8]);
// both porches from left to right for who stands before them
const KIND: Array<[string, Side, Arms]> = [['a', -1, 'breast'], ['b', 1, 'plain'], ['c', -1, 'plain'], ['d', 1, 'breast'], ['e', -1, 'hips'], ['f', 1, 'waist'], ['g', 1, 'akimbo'], ['h', -1, 'waist']];
const ORDER = [0, 1, 7, 5, 4, 6, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3];
const at = share([...N, ...S], KIND.length, (i) => ORDER[i]);
const E = [[-762.16, -53.27], [-764.06, -55.42], [-766.94, -58.69], [-768.84, -60.84]];

export default works(
  ...KIND.map(([k, sg, arms], i) => ({ id: `parlament-karyatide-${k}`, name: 'Caryatid', place: 'Parlament, side porch', artist: 'after the Erechtheion', year: '1883', about: 'Maidens carry the balconies over the side entrances of the Parliament, like their models on the Acropolis in Athens.', photo: 'parlament-karyatide', wall: 'context-1131', fixed: true, ...at[i], build: (s: Sculpt) => maiden(s, sg, arms) })),
  ...FOUR.map((e, i) => ({ id: `epstein-karyatide-${i + 1}`, name: 'Caryatid', place: 'Palais Epstein', artist: 'Vincenz Pilz', year: '1871', about: 'One of the four women who carry the balcony over the entrance of the palace of the banker Gustav von Epstein.', photo: 'epstein-karyatide', wall: 'context-1398', fixed: true, x: E[i][0], z: E[i][1], y: 2.5, facing: bearing(131.5), build: (s: Sculpt) => epstein(s, e) })),
  { id: 'epstein-knabe', name: 'Boy on the keystone', artist: 'unknown', place: 'Palais Epstein', year: '1871', about: 'Terracotta boy over the door of the palace.', photo: 'epstein-karyatide', wall: 'context-1398', fixed: true, x: -765.96, z: -56.64, y: 4.74, facing: bearing(131.5), build: keystone },
);

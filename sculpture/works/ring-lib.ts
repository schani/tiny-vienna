import { add, cross, len, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';

/** Shapes shared by the ring-*.ts works. The bake key covers only a work's own file: after a change here delete its cached works. */
export type V2 = [number, number];
export type Side = 1 | -1;
export const SIDES: Side[] = [-1, 1];
export const TAU = Math.PI * 2;
/** first of several places, the rest under `also` */
export const many = <T,>([first, ...also]: T[]) => ({ ...first, also });

type Pt = (x: number, y: number, z: number) => V3;
/** T: torso frame (own left, up, front) from the pelvis, F: the front surface at torso (x, y), lifted by d */
export type Fig = { s: Sculpt; j: Joints; T: Pt; F: (x: number, y: number, d?: number) => V3 };

export function figure(s: Sculpt, cell: number, o: HumanOpt, extra: (c: Fig) => void) {
  return s.piece(() => {
    const j = human(s, o);
    const X = norm(sub(j.shoulderL, j.shoulderR));
    const Z = norm(cross(X, norm(sub(j.neck, j.pelvis))));
    const Y = cross(Z, X);
    const T: Pt = (x, y, z) => add(j.pelvis, add(add(mul(X, x), mul(Y, y)), mul(Z, z)));
    const F = (x: number, y: number, d = 0) => {
      let z = 0.45;
      for (let i = 0; i < 40; i++) {
        const v = s.probe(T(x, y, z));
        if (v < 0.002) break;
        z -= v * 0.8;
        if (z < 0) { z = 0; break; }
      }
      return T(x, y, z + d);
    };
    extra({ s, j, T, F });
    return j;
  }, cell);
}
export const flip = (sg: Side, g: V3[][]) => (sg > 0 ? g : g.map((r) => r.map(([a, b, c]): V3 => [-a, b, c]).reverse()));

/**
 * Standing woman in gown and mantle, 1.8 m. The weight rests on the leg of side sg, the other knee presses through the cloth;
 * `bare` leaves the upper body nude, `fly` blows the end of the mantle out to the free side.
 */
export function lady(s: Sculpt, cell: number, sg: Side, o: HumanOpt, w: { bare?: boolean; fly?: number; seed?: number }, extra: (c: Fig) => void = () => {}) {
  const seed = w.seed ?? 3;
  const fine = cell * 0.78;
  return figure(s, cell, {
    female: true, headScale: 1.12, hair: 'bun', toes: 14, side: sg * 6, traits: { brow: 0.4 },
    footL: sg > 0 ? [0.09, 0.07, -0.02] : [0.16, 0.07, 0.16], footR: sg > 0 ? [-0.16, 0.07, 0.16] : [-0.09, 0.07, -0.02],
    ...o,
  }, (c) => {
    const { j, F } = c;
    const cl = (g: V3[][], q: DrapeOpt) => s.detail(() => drape(s, flip(sg, g), { thick: 0.03, hem: 0.03, ...q }), fine, 0.8);
    const x = j.pelvis[0];
    s.detail(() => drape(s, [
      hoop([x, 1.06, 0], 0.165, 0.125, 0, 330, 12), hoop([x, 0.95, 0], 0.195, 0.155, 0, 330, 12),
      hoop([x * 0.5, 0.55, 0.02], 0.2, 0.18, 0, 330, 12), hoop([0, 0.03, 0.02], 0.26, 0.23, 0, 330, 12),
    ], { closed: true, folds: 17, amp: 0.045, top: 0.25, seed: 8 + seed, hem: 0.02, drift: 0.6, thick: 0.03 }), fine, 0.8);
    cl([
      [[-0.18, 0.98, -0.16], [-0.24, 0.93, 0], [-0.14, 0.88, 0.18], [0.05, 0.97, 0.21], [0.2, 1.08, 0.11], [0.17, 1.06, -0.16]],
      [[-0.21, 0.62, -0.2], [-0.28, 0.58, 0.03], [-0.17, 0.52, 0.29], [0.05, 0.68, 0.25], [0.25, 0.86, 0.14], [0.21, 0.72, -0.21]],
      [[-0.23, 0.1, -0.24], [-0.31, 0.1, 0.03], [-0.19, 0.14, 0.32], [0.04, 0.38, 0.27], [0.27, 0.64, 0.15], [0.24, 0.22, -0.24]],
    ], { folds: 8, amp: 0.06, top: 0.6, seed: 5 + seed, drift: 2.4 });
    const roll = spline(flip(sg, [[[-0.25, 0.95, 0], [-0.14, 0.89, 0.2], [0.05, 0.98, 0.23], [0.19, 1.08, 0.14], [0.22, 1.1, -0.04]]])[0], 5);
    s.tube(roll, roll.map((_, i) => 0.035 + 0.02 * Math.sin((i / (roll.length - 1)) * 3)), { k: 0.015, folds: { n: 5, amp: 0.011, twist: 3 } });
    if (w.fly) {
      const f = w.fly;
      cl([
        [[-0.16, 1.02, 0.1], [-0.2, 0.98, -0.02], [-0.17, 0.98, -0.12]],
        [[-0.42 * f, 0.86, 0.12], [-0.44 * f, 0.74, 0], [-0.4 * f, 0.66, -0.14]],
        [[-0.74 * f, 0.88, 0.1], [-0.76 * f, 0.68, -0.04], [-0.7 * f, 0.5, -0.14]],
      ], { folds: 5, amp: 0.05, top: 0.5, seed: 2 + seed, hem: 0.05, clear: false });
    }
    if (!w.bare) {
      cl([
        [add(sg > 0 ? j.shoulderR : [-j.shoulderL[0], j.shoulderL[1], j.shoulderL[2]], [0, 0.07, 0.02]), [0, 1.36, 0.16], add(sg > 0 ? j.shoulderL : [-j.shoulderR[0], j.shoulderR[1], j.shoulderR[2]], [0, 0.07, 0.02])],
        [[-0.17, 1.26, 0.12], [0, 1.24, 0.19], [0.17, 1.26, 0.12]],
        [[-0.15, 1.08, 0.12], [0, 1.07, 0.17], [0.15, 1.08, 0.12]],
      ], { folds: 9, amp: 0.02, top: 0.7, seed: 4 + seed });
      s.tube(Array.from({ length: 9 }, (_, i) => F(-0.13 + i * 0.0325, 0.2, 0.004)), 0.016, { k: 0.006 });
    }
    extra(c);
  });
}

/** seated woman in gown and mantle, 1.45 m to the crown, looking and leaning toward side sg */
export function sitting(s: Sculpt, cell: number, sg: Side, o: HumanOpt, extra: (c: Fig) => void = () => {}) {
  return figure(s, cell, {
    female: true, headScale: 1.12, hair: 'bun', traits: { brow: 0.4 }, pelvis: [0, 0.58, -0.12],
    footR: [-0.12, 0.07, 0.36], kneeR: [-0.2, 0.35, 1], footL: [0.15, 0.07, 0.28], kneeL: [0.22, 0.35, 1], toes: 10, ...o,
  }, (c) => {
    const { j, F } = c;
    const cl = (g: V3[][], q: DrapeOpt) => s.detail(() => drape(s, flip(sg, g), { thick: 0.03, ...q }), cell * 0.8, 0.8);
    s.slab([0, 0.235, -0.18], [0.6, 0.47, 0.44], 0.05, { k: 0.03 });
    s.detail(() => drape(s, [
      [add(j.shoulderR, [-0.02, 0.07, 0]), F(-0.07, 0.47, 0.01), F(0, 0.42, 0.012), F(0.07, 0.47, 0.01), add(j.shoulderL, [0.02, 0.07, 0])],
      [F(-0.17, 0.36, 0.008), F(-0.08, 0.34, 0.014), F(0, 0.31, 0.02), F(0.08, 0.34, 0.014), F(0.17, 0.36, 0.008)],
      [F(-0.14, 0.2, 0.01), F(-0.07, 0.19, 0.014), F(0, 0.185, 0.016), F(0.07, 0.19, 0.014), F(0.14, 0.2, 0.01)],
    ], { folds: 11, amp: 0.02, top: 0.7, seed: 3, thick: 0.03 }), cell * 0.8, 0.8);
    cl([
      [[-0.27, 0.5, 0.18], [-0.1, 0.5, 0.26], [0.08, 0.5, 0.24], [0.29, 0.5, 0.16]],
      [[-0.27, 0.28, 0.24], [-0.11, 0.28, 0.36], [0.05, 0.27, 0.24], [0.15, 0.28, 0.32], [0.3, 0.27, 0.18]],
      [[-0.29, 0.02, 0.24], [-0.12, 0.05, 0.42], [0.03, 0.02, 0.3], [0.15, 0.05, 0.36], [0.32, 0.02, 0.18]],
    ], { folds: 14, amp: 0.032, top: 0.4, seed: 6, hem: 0.015 });
    cl([
      [[-0.25, 0.68, -0.14], [-0.18, 0.72, 0.03], [0, 0.7, 0.1], [0.18, 0.73, 0.03], [0.26, 0.7, -0.12]],
      [[-0.34, 0.5, 0.02], [-0.26, 0.63, 0.24], [-0.02, 0.56, 0.22], [0.24, 0.64, 0.22], [0.35, 0.54, 0.02]],
      [[-0.37, 0.36, 0.1], [-0.27, 0.53, 0.41], [-0.02, 0.38, 0.3], [0.22, 0.54, 0.38], [0.37, 0.38, 0.12]],
      [[-0.38, 0.1, 0.12], [-0.27, 0.2, 0.44], [-0.05, 0.22, 0.36], [0.2, 0.38, 0.38], [0.38, 0.24, 0.14]],
    ], { folds: 9, amp: 0.045, top: 0.5, seed: 9, hem: 0.03, drift: 1 });
    extra(c);
  });
}

/** seated man, nude but for the cloth on his lap */
export function hero(s: Sculpt, o: HumanOpt, extra: (c: Fig) => void = () => {}) {
  figure(s, 0.05, {
    dress: 'nude', muscle: 1.4, girth: 1.12, headScale: 1.08, pelvis: [0, 0.6, -0.12], lean: 6,
    footR: [-0.2, 0.07, 0.42], kneeR: [-0.35, 0.4, 1], footL: [0.18, 0.07, 0.22], kneeL: [0.3, 0.4, 1], toes: 16, ...o,
  }, (c) => {
    s.slab([0, 0.24, -0.2], [0.64, 0.48, 0.5], 0.1, { k: 0.05 });
    s.detail(() => drape(s, [
      [[-0.26, 0.68, -0.1], [-0.1, 0.72, 0.06], [0.1, 0.72, 0.06], [0.27, 0.68, -0.1]],
      [[-0.32, 0.5, 0.05], [-0.12, 0.6, 0.26], [0.1, 0.56, 0.24], [0.33, 0.52, 0.04]],
      [[-0.36, 0.2, 0.08], [-0.14, 0.34, 0.3], [0.1, 0.16, 0.26], [0.36, 0.14, 0.08]],
    ], { folds: 9, amp: 0.05, top: 0.6, seed: 4, hem: 0.05, thick: 0.03 }), 0.038, 0.8);
    extra(c);
  });
}

/** long feathered wing: arched arm, three rows of feathers from coverts to quills; `up` is the side the coverts lie on */
export function pinion(s: Sculpt, root: V3, dir: V3, back: V3, span: number, cell: number, m?: string) {
  const d = norm(dir), b = norm(back);
  const up = norm(cross(b, d));
  const arm = (t: number) => add(add(root, mul(d, span * t)), mul(b, -span * 0.16 * Math.sin(Math.min(1, t * 1.15) * Math.PI)));
  const chord = (t: number) => span * (0.4 * Math.sqrt(Math.max(0, 1 - t ** 2.4)) + 0.06);
  const on = (t: number, u: number, lift: number) => add(add(arm(t), mul(b, chord(t) * u)), mul(up, lift * span));
  s.detail(() => {
    s.tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(arm), [0.08, 0.075, 0.065, 0.052, 0.04, 0.02].map((r) => r * span), { m, k: 0.02 * span });
    s.sheet([0, 0.4, 0.85].map((u) => [0.02, 0.25, 0.5, 0.75, 0.95].map((t) => on(t, u, 0))), 0.035 * span, { m, k: 0.01 });
    for (const [n, u0, u1, r, lift] of [[13, 0.42, 1.2, 0.05, 0.004], [11, 0.2, 0.68, 0.045, 0.024], [10, 0, 0.36, 0.038, 0.036]])
      for (let i = 0; i < n; i++) {
        const t = 0.05 + (0.93 * i) / (n - 1);
        const p = (u: number) => add(on(t, u, lift * (1 - (u - u0) / (u1 - u0))), mul(d, span * 0.24 * t * t * (u - u0)));
        s.tube([p(u0), p(u0 + (u1 - u0) * 0.45), p(u0 + (u1 - u0) * 0.85), p(u1)], [r * 0.8, r, r * 0.95, r * 0.6].map((q) => q * span), { m, k: 0.006 * span, squash: [up, 0.34] });
      }
  }, cell, 0.8);
}

/** natural eagle on the origin, about 1.1 m to the crown; wings `span` long each, `rise` lifts their tips */
export function raptor(s: Sculpt, cell: number, o: { heads?: 1 | 2; turn?: number; span?: number; rise?: number; m?: string } = {}) {
  const m = o.m ?? s.tone;
  const span = o.span ?? 1.3, rise = o.rise ?? 0.5;
  s.piece(() => {
    s.tube([[0, 0.36, -0.06], [0, 0.55, 0.03], [0, 0.74, 0.05]], [0.15, 0.2, 0.14], { m, k: 0.04, bump: { size: 0.075, amp: 0.012, long: 1.6 } });
    for (let i = -3; i <= 3; i++) s.tube([[i * 0.02, 0.36, -0.12], [i * 0.055, 0.14, -0.26], [i * 0.085, -0.08, -0.32]], [0.05, 0.055, 0.03], { m, k: 0.01, squash: [[0, 0.5, 1], 0.4] });
    for (const h of o.heads === 2 ? [-1, 1] : [0]) {
      const a = ((h ? h * 80 : o.turn ?? 60) * Math.PI) / 180;
      const f: V3 = [Math.sin(a), 0, Math.cos(a)];
      const c: V3 = [h * 0.17, h ? 1.1 : 1.08, 0.08];
      s.detail(() => {
        s.tube([[h * 0.05, 0.72, 0.05], [h * 0.13, 0.92, 0.04], c], [0.13, 0.095, 0.078], { m, k: 0.03, bump: { size: 0.05, amp: 0.009, long: 1.7 } });
        s.ell(add(c, mul(f, 0.02)), [0.072, 0.072, 0.072], { m, k: 0.02 });
        // hooked beak, brow, eye
        s.tube([add(c, mul(f, 0.06)), add(c, add(mul(f, 0.13), [0, 0.012, 0])), add(c, add(mul(f, 0.175), [0, -0.025, 0])), add(c, add(mul(f, 0.175), [0, -0.065, 0]))], [0.042, 0.034, 0.02, 0.006], { m, k: 0.008 });
        const x: V3 = [f[2], 0, -f[0]];
        for (const e of SIDES) {
          s.tube([add(c, add(mul(f, 0.085), add(mul(x, e * 0.035), [0, 0.035, 0]))), add(c, add(mul(f, 0.02), add(mul(x, e * 0.07), [0, 0.045, 0])))], [0.012, 0.014], { m, k: 0.006 });
          s.ball(add(c, add(mul(f, 0.05), add(mul(x, e * 0.054), [0, 0.014, 0]))), 0.015, { m, k: 0.002 });
        }
      }, cell * 0.6, 0.8);
    }
    for (const e of SIDES) {
      s.tube([[e * 0.1, 0.4, 0.02], [e * 0.13, 0.22, 0.09], [e * 0.13, 0.08, 0.06]], [0.1, 0.075, 0.035], { m, k: 0.03, bump: { size: 0.05, amp: 0.008, long: 1.6 } });
      for (const q of [-0.5, 0, 0.5, Math.PI]) s.tube([[e * 0.13, 0.06, 0.06], [e * 0.13 + Math.sin(q) * 0.07, 0.045, 0.06 + Math.cos(q) * 0.07], [e * 0.13 + Math.sin(q) * 0.12, 0.005, 0.06 + Math.cos(q) * 0.12]], [0.026, 0.024, 0.008], { m, k: 0.006 });
      pinion(s, [e * 0.12, 0.74, -0.04], [e, rise, -0.12], [e * 0.1, -1, -0.15], span, cell * 0.85, m);
    }
  }, cell);
}

/** heraldic eagle displayed, in relief on the xy plane: 1 m from tail to crown, about 1 m across */
export function adler(s: Sculpt, m: string, heads: 1 | 2) {
  s.tube([[0, 0.38, 0.02], [0, 0.55, 0.05], [0, 0.72, 0.04]], [0.09, 0.13, 0.09], { m, k: 0.02 });
  for (const h of heads === 2 ? SIDES : ([-1] as Side[])) {
    const x = heads === 2 ? h * 0.12 : -0.03;
    s.tube([[h * 0.03, 0.7, 0.04], [x * 0.9 - h * 0.03, 0.84, 0.05], [x, 0.93, 0.05]], [0.065, 0.045, 0.042], { m, k: 0.01 });
    s.tube([[x + h * 0.03, 0.935, 0.05], [x + h * 0.085, 0.94, 0.05], [x + h * 0.105, 0.905, 0.05]], [0.026, 0.017, 0.004], { m, k: 0.005 });
    s.ring([x, 0.95, 0.03], 0.09, 0.008, [0, 0, 1], { m, k: 0.002 });
  }
  for (const e of SIDES) {
    const bone = spline([[e * 0.09, 0.66, 0.03], [e * 0.2, 0.75, 0.04], [e * 0.31, 0.78, 0.04], [e * 0.4, 0.9, 0.03]], 5);
    s.tube(bone, bone.map((_, i) => 0.042 - (0.022 * i) / bone.length), { m, k: 0.01 });
    for (let i = 0; i < 8; i++) {
      const a = bone[Math.round(((i + 1) / 8.2) * (bone.length - 1))];
      const q = 0.12 + i * 0.27, l = 0.3 - Math.abs(i - 3) * 0.018;
      const t: V3 = [Math.sin(q) * e, -Math.cos(q), 0];
      s.tube([a, add(a, mul(t, l * 0.55)), add(a, mul(t, l))], [0.024, 0.032, 0.012], { m, k: 0.004, squash: [[0, 0, 1], 0.6] });
      s.tube([a, add(a, add(mul(t, l * 0.45), [0, 0, 0.022]))], [0.024, 0.014], { m, k: 0.004 });
    }
    s.tube([[e * 0.06, 0.4, 0.03], [e * 0.16, 0.3, 0.05], [e * 0.21, 0.2, 0.04]], [0.055, 0.045, 0.018], { m, k: 0.01 });
    for (const q of [-0.7, 0, 0.7, 2.6]) s.tube([[e * 0.21, 0.2, 0.04], [e * (0.21 + Math.sin(q) * 0.05), 0.2 - Math.cos(q) * 0.05, 0.05], [e * (0.21 + Math.sin(q) * 0.075), 0.2 - Math.cos(q) * 0.08, 0.03]], [0.014, 0.012, 0.004], { m, k: 0.003 });
  }
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.2;
    s.tube([[i * 0.012, 0.36, 0.02], [Math.sin(a) * 0.2, 0.36 - Math.cos(a) * 0.2, 0.03], [Math.sin(a) * 0.34, 0.36 - Math.cos(a) * 0.36, 0.01]], [0.03, 0.03, 0.01], { m, k: 0.004, squash: [[0, 0, 1], 0.6] });
  }
}

/** points of an ellipse arc in the xy plane, angles in turns */
export const oval = (c: V3, a: number, b: number, t0 = 0, t1 = 1, n = 40): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => { const t = (t0 + ((t1 - t0) * i) / n) * TAU; return [c[0] + Math.cos(t) * a, c[1] + Math.sin(t) * b, c[2]]; });
/** spiral ending at `c`, starting at radius r and angle a (turns), `turns` long, + is counter-clockwise */
export const curl = (c: V3, r: number, a: number, turns: number, n = 14): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => { const t = (a + (turns * i) / n) * TAU, q = r * (1 - 0.72 * (i / n)); return [c[0] + Math.cos(t) * q, c[1] + Math.sin(t) * q, c[2]]; });
/** acanthus leaf lying along pts, its lobes spread by w */
export function acanthus(s: Sculpt, pts: V3[], w: number, m?: string, out: V3 = [0, 0, 1]) {
  const p = spline(pts, 4);
  s.tube(p, p.map((_, i) => w * (0.24 - (0.14 * i) / p.length)), { m, k: 0.01 });
  for (let i = 1; i < p.length - 1; i++) {
    const d = norm(sub(p[i + 1], p[i - 1])), x = norm(cross(out, d));
    const q = w * Math.sin(((i + 1.5) / (p.length + 1)) * Math.PI);
    for (const e of SIDES) s.tube([p[i], add(p[i], add(mul(x, e * q * 0.6), mul(d, q * 0.35))), add(p[i], add(add(mul(x, e * q), mul(d, q * 0.9)), mul(out, w * 0.08)))], [w * 0.13, w * 0.17, w * 0.05], { m, k: 0.006, squash: [out, 0.55] });
  }
}

/** crown with bows meeting under an orb; r = radius, standing on the origin */
export function bowCrown(s: Sculpt, r: number, cap: string | undefined, m = 'gold') {
  if (cap) s.ell([0, r * 0.42, 0], [r * 0.93, r * 0.72, r * 0.93], { m: cap, k: 0.004 });
  s.ring([0, r * 0.08, 0], r * 0.92, r * 0.09, [0, 1, 0], { m, k: 0.004 });
  s.ring([0, r * 0.26, 0], r * 0.94, r * 0.05, [0, 1, 0], { m, k: 0.004 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.39, d: V3 = [Math.sin(a), 0, Math.cos(a)];
    const p = (q: number, y: number): V3 => [d[0] * q * r, y * r, d[2] * q * r];
    s.ball(p(1, 0.16), r * 0.075, { m, k: 0.003 });
    s.tube([p(0.94, 0.24), p(1.06, 0.55), p(0.95, 0.92), p(0.6, 1.14), p(0.08, 1.1)], [0.1, 0.085, 0.08, 0.075, 0.06].map((q) => q * r), { m, k: 0.006 });
    for (const [q, y] of [[1.12, 0.55], [1.02, 0.93], [0.64, 1.21]]) s.ball(p(q, y), r * 0.055, { m, k: 0.003 });
    for (const e of [-0.24, 0, 0.24]) s.tube([p(0.95, 0.26), [Math.sin(a + e + 0.39) * r * 1.02, r * (0.52 - Math.abs(e) * 0.4), Math.cos(a + e + 0.39) * r * 1.02]], [r * 0.05, r * 0.045], { m, k: 0.004 });
  }
  s.ball([0, r * 1.24, 0], r * 0.15, { m, k: 0.006 });
  s.slab([0, r * 1.52, 0], [r * 0.09, r * 0.38, r * 0.07], r * 0.01, { m, k: 0.004 });
  s.slab([0, r * 1.56, 0], [r * 0.28, r * 0.09, r * 0.07], r * 0.01, { m, k: 0.004 });
}

/** solid of revolution round the y axis with smooth walls: outline [radius, y] from foot to top */
export function turned(s: Sculpt, line: V2[], o: { m?: string; k?: number } = {}, x = 0, z = 0) {
  const p: V2[] = [[0, line[0][1]], ...line, [0, line[line.length - 1][1]]];
  const y0 = Math.min(...p.map((q) => q[1])), y1 = Math.max(...p.map((q) => q[1])), r = Math.max(...p.map((q) => q[0]));
  s.shape((px, y, pz) => {
    const q = Math.hypot(px - x, pz - z);
    let d = 1e9, inside = -1;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const ex = p[j][0] - p[i][0], ey = p[j][1] - p[i][1], wx = q - p[i][0], wy = y - p[i][1];
      const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1)));
      // the axis itself is no wall
      if (p[i][0] > 0 || p[j][0] > 0) d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
      const a = y >= p[i][1], b = y < p[j][1], c = ex * wy > ey * wx;
      if ((a && b && c) || (!a && !b && !c)) inside = -inside;
    }
    return -inside * Math.sqrt(d);
  }, [x, (y0 + y1) / 2, z], Math.hypot(r, (y1 - y0) / 2), { k: 0.004, ...o });
}

/** woman's or satyr's mask with leaves rolling out beside it, on a wall facing +Z; r = half the height of the face */
export function mascaron(s: Sculpt, p: V3, r: number, m?: string) {
  const P = (x: number, y: number, z: number): V3 => [p[0] + x * r, p[1] + y * r, p[2] + z * r];
  s.ell(P(0, 0, 0.1), [0.66 * r, 0.98 * r, 0.6 * r], { m, k: 0.02 * r });
  s.ell(P(0, -0.62, 0.42), [0.26 * r, 0.22 * r, 0.24 * r], { m, k: 0.12 * r });
  s.tube([P(0, 0.34, 0.62), P(0, 0, 0.8), P(0, -0.12, 0.84)], [0.07 * r, 0.09 * r, 0.12 * r], { m, k: 0.06 * r });
  for (const e of SIDES) {
    s.ell(P(e * 0.27, 0.16, 0.66), [0.17 * r, 0.09 * r, 0.12 * r], { m, k: 0.03 * r, cut: true });
    s.ell(P(e * 0.27, 0.15, 0.58), [0.12 * r, 0.075 * r, 0.08 * r], { m, k: 0.01 * r });
    s.tube([P(e * 0.08, 0.32, 0.7), P(e * 0.28, 0.4, 0.64), P(e * 0.48, 0.28, 0.48)], [0.05 * r, 0.065 * r, 0.04 * r], { m, k: 0.04 * r });
    s.ell(P(e * 0.36, -0.2, 0.45), [0.18 * r, 0.2 * r, 0.15 * r], { m, k: 0.1 * r });
    for (let i = 0; i < 6; i++) s.tube([P(e * 0.05 * i, 0.98, 0.35), P(e * (0.3 + 0.1 * i), 0.75 - i * 0.12, 0.45 - i * 0.05), P(e * (0.72 + 0.03 * i), 0.3 - i * 0.24, 0.2)], [0.1 * r, 0.12 * r, 0.07 * r], { m, k: 0.02 * r });
    s.tube([P(e * 0.6, -0.9, 0.1), P(e * 0.95, -0.4, 0.2), P(e * 0.9, 0.2, 0.2), ...curl(P(e * 1.18, 0.55, 0.2), 0.3 * r, e > 0 ? 0.5 : 0, -e * 1.05, 10)], [0.12, 0.17, 0.16, ...Array(11).fill(0.1)].map((q) => q * r), { m, k: 0.02 * r });
  }
  s.tube([P(-0.2, -0.36, 0.62), P(0, -0.33, 0.72), P(0.2, -0.36, 0.62)], [0.03 * r, 0.06 * r, 0.03 * r], { m, k: 0.03 * r });
  s.tube([P(-0.16, -0.46, 0.62), P(0, -0.48, 0.7), P(0.16, -0.46, 0.62)], [0.03 * r, 0.06 * r, 0.03 * r], { m, k: 0.03 * r });
  for (let i = -3; i <= 3; i++) s.tube([P(i * 0.06, 0.95, 0.3), P(i * 0.17, 1.4 - i * i * 0.03, 0.34), P(i * 0.24, 1.72 - i * i * 0.08, 0.22)], [0.07 * r, 0.12 * r, 0.04 * r], { m, k: 0.01 * r });
}

/** swag of leaves and fruit hanging from a to b, sagging by `sag`; r = thickness in the middle */
export function festoon(s: Sculpt, a: V3, b: V3, sag: number, r: number, m?: string) {
  const L = len(sub(b, a)), n = Math.max(6, Math.round((L + sag) / (r * 0.75)));
  const at = (t: number): V3 => add(lerp(a, b, t), [0, -sag * 4 * t * (1 - t), 0]);
  const w = (t: number) => r * (0.55 + 0.45 * Math.sin(t * Math.PI));
  s.tube(Array.from({ length: 13 }, (_, i) => at(i / 12)), Array.from({ length: 13 }, (_, i) => w(i / 12) * 0.7), { m, k: 0.01 });
  for (let i = 0; i <= n; i++) {
    const t = i / n, c = at(t), q = w(t);
    for (let k = 0; k < 4; k++) {
      const h = (k / 3 - 0.5) * 2.5 + 0.3 * Math.sin(i * 2.7);
      const p = add(c, [Math.sin(i * 1.7 + k) * q * 0.15, Math.sin(h) * q * 0.75, Math.cos(h) * q * 0.72]);
      if ((i + k) % 2) s.ball(p, q * 0.36, { m, k: 0.004 });
      else s.ell(p, [q * 0.5, q * 0.24, q * 0.22], { m, k: 0.004, rz: (i % 2 ? 35 : -35) + (t - 0.5) * 60 });
    }
  }
}

/** nude child, seen from the front, leaning toward side e; 1.05 m */
export const kind = (s: Sculpt, e: Side, o: HumanOpt = {}) => human(s, {
  child: true, dress: 'nude', hair: 'curly', side: e * 10, head: { yaw: e * 34 }, footL: [0.12, 0.05, 0.1], footR: [-0.1, 0.05, 0],
  handL: e > 0 ? [0.44, 0.92, 0.16] : [0.3, 0.5, 0.2], handR: e > 0 ? [-0.3, 0.5, 0.2] : [-0.44, 0.92, 0.16], ...o,
});

export default [];

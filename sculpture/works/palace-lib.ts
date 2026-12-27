import { add, cross, len, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';

/** Shapes shared by the palace-*.ts works. The bake key covers only a work's own file: after a change here delete its cached works. */
export type V2 = [number, number];
export type Side = 1 | -1;
export const SIDES: Side[] = [-1, 1];
export const TAU = Math.PI * 2;

const bearing = (nx: number, nz: number) => ((Math.atan2(nx, -nz) * 180) / Math.PI + 360) % 360;
/** places on the front running from a to b, left to right for who looks at it: u along, v out, turned by `turn` degrees to the right */
export const place = (a: V2, b: V2) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return (u: number, y: number, v: number, turn = 0) => ({ x: a[0] + dx * u - dz * v, z: a[1] + dz * u + dx * v, y, facing: (bearing(-dz, dx) - turn + 360) % 360 });
};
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
    if (!w.bare) bodice(c, cell);
    extra(c);
  });
}

/** long feathered wing: arched arm, three rows of feathers from coverts to quills; `up` is the side the coverts lie on */
export function pinion(s: Sculpt, root: V3, dir: V3, back: V3, span: number, cell: number, m?: string) {
  const d = norm(dir), b = norm(back);
  const q = norm(cross(b, d)), up = q[2] < 0 ? mul(q, -1) : q;
  const arm = (t: number) => add(add(root, mul(d, span * t)), mul(b, -span * 0.16 * Math.sin(Math.min(1, t * 1.15) * Math.PI)));
  const chord = (t: number) => span * (0.4 * Math.sqrt(Math.max(0, 1 - t ** 2.4)) + 0.06);
  const on = (t: number, u: number, lift: number) => add(add(arm(t), mul(b, chord(t) * u)), mul(up, lift * span));
  s.detail(() => {
    s.tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(arm), [0.08, 0.075, 0.065, 0.052, 0.04, 0.02].map((r) => r * span), { m, k: 0.02 * span });
    s.sheet([0, 0.4, 0.85].map((u) => [0.02, 0.25, 0.5, 0.75, 0.95].map((t) => on(t, u, 0))), 0.022 * span, { m, k: 0.01 });
    for (const [n, u0, u1, r, lift] of [[13, 0.42, 1.32, 0.044, 0.004], [11, 0.2, 0.68, 0.045, 0.024], [10, 0, 0.36, 0.038, 0.036]])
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
      pinion(s, [e * 0.12, 0.74, -0.04], [e, rise, -0.12], [e * 0.1, -1, -0.15], span, cell * 0.5, m);
    }
  }, cell);
}

/** crowned lion upright on its hind legs, facing left; P puts a point of the field on its curved face */
export function lionRelief(s: Sculpt, P: (x: number, y: number, d: number) => V3, m = s.tone, tongue = m) {
  const t = (p: V3[], r: number[], k = 0.008) => s.tube(spline(p, 3), spline(r.map((q): V3 => [q, 0, 0]), 3).map((q) => q[0]), { m, k });
  t([P(0.08, 0.35, 0), P(0.05, 0.45, 0.005), P(0, 0.57, 0.01), P(-0.02, 0.67, 0.012)], [0.066, 0.043, 0.066, 0.058], 0.014);
  // hind legs, the left one raised
  t([P(0.09, 0.34, 0.01), P(0.03, 0.27, 0.015), P(0.075, 0.2, 0.01), P(0.03, 0.155, 0.012), P(-0.01, 0.152, 0.014)], [0.05, 0.034, 0.02, 0.018, 0.02]);
  t([P(0.04, 0.36, 0.01), P(-0.05, 0.345, 0.02), P(-0.055, 0.265, 0.01), P(-0.1, 0.225, 0.012), P(-0.13, 0.23, 0.014)], [0.045, 0.034, 0.02, 0.018, 0.02]);
  t([P(-0.02, 0.62, 0.02), P(-0.09, 0.62, 0.02), P(-0.14, 0.68, 0.014), P(-0.18, 0.71, 0.014)], [0.042, 0.03, 0.02, 0.022]);
  t([P(-0.02, 0.56, 0.02), P(-0.09, 0.51, 0.02), P(-0.15, 0.545, 0.014), P(-0.2, 0.555, 0.014)], [0.042, 0.03, 0.02, 0.022]);
  for (const [x, y, a] of [[-0.02, 0.152, 180], [-0.135, 0.232, 165], [-0.185, 0.715, 140], [-0.205, 0.557, 170]])
    for (const e of [-32, 0, 32]) { const q = ((a + e) * Math.PI) / 180, c = Math.cos(q), n = Math.sin(q); s.tube([P(x, y, 0.014), P(x + c * 0.026, y + n * 0.026, 0.018), P(x + c * 0.05, y + n * 0.05 - 0.006, 0.006)], [0.012, 0.011, 0.003], { m, k: 0.003 }); }
  // head with open jaws, tongue, ear and mane
  s.ell(P(-0.045, 0.745, 0.02), [0.048, 0.044, 0.04], { m, k: 0.01 });
  s.tube([P(-0.07, 0.75, 0.025), P(-0.115, 0.752, 0.02), P(-0.135, 0.742, 0.015)], [0.03, 0.02, 0.014], { m, k: 0.006 });
  s.tube([P(-0.06, 0.72, 0.02), P(-0.1, 0.705, 0.018), P(-0.12, 0.712, 0.014)], [0.02, 0.012, 0.007], { m, k: 0.004 });
  s.tube([P(-0.07, 0.727, 0.022), P(-0.12, 0.727, 0.016), P(-0.145, 0.715, 0.01)], [0.008, 0.007, 0.003], { m: tongue, k: 0 });
  s.ball(P(-0.078, 0.765, 0.05), 0.008, { m, k: 0.002 });
  s.tube([P(-0.02, 0.775, 0.03), P(-0.005, 0.8, 0.03)], [0.014, 0.006], { m, k: 0.003 });
  for (let i = 0; i < 9; i++) {
    const y = 0.765 - i * 0.026, x = -0.01 + i * 0.004;
    s.tube([P(x, y, 0.035), P(x + 0.045, y - 0.008, 0.026), P(x + 0.075, y - 0.03, 0.006), P(x + 0.09, y - 0.022, 0.002)], [0.018, 0.016, 0.01, 0.003], { m, k: 0.003 });
    if (i > 2) s.tube([P(-0.05, y, 0.045), P(-0.03 - (i % 2) * 0.02, y - 0.03, 0.055), P(-0.04, y - 0.055, 0.045)], [0.013, 0.013, 0.004], { m, k: 0.003 });
  }
  s.tube([P(-0.085, 0.795, 0.02), P(-0.015, 0.8, 0.02)], 0.011, { m, k: 0.002 });
  for (let i = 0; i < 3; i++) { s.tube([P(-0.082 + i * 0.032, 0.797, 0.02), P(-0.088 + i * 0.038, 0.836, 0.016)], [0.01, 0.006], { m, k: 0.002 }); s.ball(P(-0.088 + i * 0.038, 0.842, 0.016), 0.009, { m, k: 0.002 }); }
  // tail ending in a tuft
  s.tube(spline([P(0.12, 0.33, 0), P(0.19, 0.31, 0.002), P(0.215, 0.39, 0.004), P(0.16, 0.47, 0.006), P(0.17, 0.56, 0.006), P(0.2, 0.61, 0.004)], 5), 0.011, { m, k: 0.003 });
  for (const [x, y] of [[0.15, 0.68], [0.19, 0.71], [0.235, 0.66]]) s.tube([P(0.195, 0.6, 0.004), P((x + 0.195) / 2 + 0.008, (y + 0.6) / 2, 0.01), P(x, y, 0)], [0.012, 0.017, 0.004], { m, k: 0.004 });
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

/** Golden Fleece chain along pts: pairs of fire steels and flints */
export function collar(s: Sculpt, pts: V3[], step: number, m = 'gold') {
  const p = spline(pts, 12);
  let left = 0, k = 0;
  for (let i = 1; i < p.length; i++) {
    const L = len(sub(p[i], p[i - 1]));
    const d = norm(sub(p[i], p[i - 1]));
    for (; left < L; left += step, k++) {
      const c = lerp(p[i - 1], p[i], left / L);
      const rz = (Math.atan2(d[1], d[0]) * 180) / Math.PI;
      if (k % 3 === 2) s.ell(c, [step * 0.4, step * 0.28, step * 0.26], { m, k: 0.004, rz });
      else {
        s.slab(c, [step * 0.96, step * 0.62, step * 0.2], step * 0.06, { m, k: 0.004, rz });
        s.ring(add(c, [0, 0, step * 0.1]), step * 0.2, step * 0.075, [0, 0, 1], { m, k: 0.004 });
      }
    }
    left -= L;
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

/** straight trumpet with bell and rings */
export function tuba(s: Sculpt, a: V3, b: V3, r: number, m = 'gold') {
  const d = norm(sub(b, a)), L = len(sub(b, a));
  const p = (t: number) => add(a, mul(d, t * L));
  s.tube([p(0), p(0.6), p(0.86), p(0.95), p(1)], [r * 0.55, r * 0.75, r * 1.05, r * 1.7, r * 2.7], { m, k: 0.004 });
  for (const t of [0.02, 0.32, 0.62]) s.ring(p(t), r * 0.8, r * 0.35, d, { m, k: 0.003 });
}

/** flag on a slanting staff: pole from a to b, cloth hanging from its outer half */
export function banner(s: Sculpt, a: V3, b: V3, drop: number, seed: number) {
  const p = (t: number) => lerp(a, b, t);
  s.tube([a, b], 0.05, { k: 0.006 });
  s.tube([b, add(b, mul(norm(sub(b, a)), 0.16)), add(b, mul(norm(sub(b, a)), 0.32))], [0.05, 0.085, 0.03], { m: 'gold', k: 0.004 });
  const sx = Math.sign(b[0] - a[0]) || 1;
  drape(s, [
    [p(0.96), p(0.75), p(0.5), p(0.3)],
    [add(p(0.98), [sx * 0.05, -drop * 0.5, 0.08]), add(p(0.74), [0, -drop * 0.55, 0.14]), add(p(0.5), [-sx * 0.05, -drop * 0.5, 0.1]), add(p(0.32), [-sx * 0.05, -drop * 0.35, 0.05])],
    [add(p(0.94), [sx * 0.1, -drop, 0.02]), add(p(0.7), [0, -drop * 1.02, 0.12]), add(p(0.48), [-sx * 0.05, -drop * 0.85, 0.1]), add(p(0.34), [-sx * 0.05, -drop * 0.6, 0.05])],
  ], { folds: 7, amp: 0.07, top: 0.5, seed, hem: 0.05, clear: false, thick: 0.04 });
}

/** gun barrel lying from a (breech) to b (muzzle) */
export function gun(s: Sculpt, a: V3, b: V3, r: number) {
  const d = norm(sub(b, a)), p = (t: number) => lerp(a, b, t);
  s.tube([p(0), p(0.4), p(0.92), p(1)], [r * 1.15, r, r * 0.78, r * 0.98], { k: 0.01 });
  for (const t of [0.03, 0.36, 0.64]) s.ring(p(t), r * 1.02, r * 0.16, d, { k: 0.006 });
  s.ball(add(a, mul(d, -r * 1.2)), r * 0.42, { k: 0.02 });
  s.drum(p(0.99), add(p(1), mul(d, r)), r * 0.6, { cut: true, k: 0.004 });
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

/** heap of roses and leaves about c */
export function blossoms(s: Sculpt, c: V3, r: number, n: number, bud: number, m?: string) {
  s.ball(c, r * 0.7, { m, k: 0.01 });
  for (let i = 0; i < n; i++) {
    const y = 1 - (i + 0.5) / n * 1.15, a = i * 2.4, q = Math.sqrt(Math.max(0, 1 - y * y));
    const d: V3 = [Math.cos(a) * q, y, Math.sin(a) * q];
    const p = add(c, mul(d, r * 0.92));
    s.ell(p, [bud, bud * 0.8, bud], { m, k: 0.004 });
    s.ring(add(p, mul(d, bud * 0.62)), bud * 0.5, bud * 0.22, d, { m, k: 0.003 });
    s.ball(add(p, mul(d, bud * 0.8)), bud * 0.28, { m, k: 0.002 });
  }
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

/** bunch of fruit hanging down from p */
export function drop(s: Sculpt, p: V3, h: number, r: number, m?: string) {
  const n = Math.round((7 * h) / r), wide = (t: number) => r * (0.75 + 0.5 * Math.sin(t * 2.6)) * (1 - 0.45 * t);
  s.tube(Array.from({ length: 9 }, (_, i) => add(p, [0, (-i / 8) * h, 0])), Array.from({ length: 9 }, (_, i) => wide(i / 8) * 0.62), { m, k: 0.01, squash: [[0, 0, 1], 0.7] });
  for (let i = 0; i < n; i++) {
    const t = i / n, q = wide(t), a = i * 2.4, v = (i * 0.618) % 1;
    const c = add(p, [Math.sin(a) * q * 0.75, -t * h, Math.abs(Math.cos(a)) * q * 0.45]);
    if (i % 4 === 3) s.tube([c, add(c, [Math.sin(a) * q * 0.6, -q * 0.35, 0.02]), add(c, [Math.sin(a) * q * 0.95, -q * 0.9, 0])], [q * 0.22, q * 0.28, q * 0.06], { m, k: 0.004, squash: [[0, 0, 1], 0.5] });
    else s.ball(c, q * (0.36 + 0.2 * v), { m, k: 0.004 });
  }
}

/** cuirass with lappets and plumed helmet, from 0.6 to 2.7 m */
export function kuerass(s: Sculpt) {
  s.piece(() => {
    // cuirass modelled like a chest
    s.tube([[0, 0.95, 0], [0, 1.25, 0], [0, 1.6, 0.02], [0, 1.88, 0]], [0.3, 0.31, 0.4, 0.3], { k: 0.05, squash: [[0, 0, 1], 0.74] });
    for (const e of SIDES) {
      s.ell([e * 0.16, 1.66, 0.22], [0.17, 0.13, 0.09], { k: 0.04 });
      s.ell([e * 0.4, 1.78, 0], [0.17, 0.16, 0.18], { k: 0.03 });
      for (let i = 0; i < 6; i++) {
        const a = -1.1 + i * 0.5;
        s.tube([[e * 0.46, 1.7, Math.sin(a) * 0.14 + 0.02], [e * 0.6, 1.44, Math.sin(a) * 0.2 + 0.02]], [0.05, 0.055], { k: 0.006, squash: [[1, 0.4, 0], 0.45] });
      }
      s.tube([[e * 0.2, 1.9, 0.15], [e * 0.23, 1.74, 0.29]], 0.045, { k: 0.008, squash: [[0, 0.5, 1], 0.5] });
      acanthus(s, [[0, 1.4, 0.26], [e * 0.12, 1.34, 0.26], [e * 0.22, 1.42, 0.22]], 0.1);
    }
    s.tube([[0, 1.58, 0.31], [0, 1.2, 0.26]], 0.02, { k: 0.03 });
    s.ring([0, 1.02, 0], 0.31, 0.045, [0, 1, 0], { k: 0.01 });
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * TAU;
      s.tube([[Math.sin(a) * 0.32, 0.98, Math.cos(a) * 0.25], [Math.sin(a) * 0.42, 0.62, Math.cos(a) * 0.35]], [0.06, 0.066], { k: 0.006, squash: [[Math.sin(a), 0, Math.cos(a)], 0.4] });
      s.ball([Math.sin(a) * 0.345, 0.94, Math.cos(a) * 0.275], 0.045, { k: 0.006 });
    }
    // neck of cloth, open helmet with visor, cheek pieces and plume
    s.tube([[0, 1.9, 0], [0, 2.12, 0.02]], [0.17, 0.13], { k: 0.02 });
    s.ell([0, 2.32, 0], [0.21, 0.25, 0.26], { k: 0.02 });
    s.ell([0, 2.2, 0.25], [0.12, 0.14, 0.1], { k: 0.01, cut: true });
    s.tube([[-0.2, 2.34, 0.14], [0, 2.4, 0.33], [0.2, 2.34, 0.14]], 0.045, { k: 0.01, squash: [[0, 1, 0], 0.5] });
    for (const e of SIDES) s.tube([[e * 0.19, 2.26, 0.08], [e * 0.16, 2.08, 0.17]], [0.07, 0.04], { k: 0.01, squash: [[1, 0, 0], 0.5] });
    const crest = spline([[0, 2.46, 0.27], [0, 2.66, 0.16], [0, 2.74, -0.06], [0, 2.62, -0.3], [0, 2.36, -0.42], [0, 2.08, -0.38]], 5);
    s.tube(crest, crest.map((_, i) => 0.055 + 0.05 * Math.sin((i / crest.length) * 2.8)), { k: 0.01, wrinkle: { n: 16, amp: 0.012 } });
  }, 0.032);
}

/** fine cloth on the upper body: folds sagging between the shoulders, girdle, short sleeves */
function bodice({ s, j, F, T }: Fig, cell: number) {
  s.limb(T(0, 0.2, 0), T(0, -0.03, -0.02), 0.128, 0.168, { k: 0.05, squash: [[0, 0, 1], 0.85], folds: { n: 13, amp: 0.007 } });
  s.detail(() => {
    drape(s, [
      [add(j.shoulderR, [0.01, 0.065, 0.01]), F(-0.07, 0.48, 0.004), F(0, 0.43, 0.006), F(0.07, 0.48, 0.004), add(j.shoulderL, [-0.01, 0.065, 0.01])],
      [-1, -0.6, -0.25, 0, 0.25, 0.6, 1].map((t) => F(t * 0.165, 0.35 - 0.03 * (1 - t * t), 0.004)),
      [-1, -0.6, -0.25, 0, 0.25, 0.6, 1].map((t) => F(t * 0.135, 0.175, 0.004)),
    ], { folds: 13, amp: 0.012, top: 0.8, seed: 3, thick: 0.02 });
    for (const [x, y, d] of [[0.075, 0.41, 0.06], [0.125, 0.28, 0.075]])
      s.tube(spline([-1, -0.5, 0, 0.5, 1].map((t) => F(x * t, y + d * t * t, 0.004)), 3), 0.011, { k: 0.03 });
    s.tube(Array.from({ length: 9 }, (_, i) => F(-0.14 + i * 0.035, 0.17, 0.012)), 0.019, { k: 0.006 });
  }, cell * 0.7, 0.8);
  for (const [a, b] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) s.limb(lerp(a, b, 0.05), lerp(a, b, 0.6), 0.068, 0.082, { k: 0.02, folds: { n: 7, amp: 0.012, twist: 0.5 } });
}

/** skirt over the legs of a figure lying toward side sg: from the hips over both knees to the ankles, its outer edge falling to the ground; `short` covers the thighs only */
function lapCloth({ s, j }: Fig, cell: number, sg: Side, seed: number, short = false) {
  const P = j.pelvis, [B, A] = sg > 0 ? [j.kneeL, j.kneeR] : [j.kneeR, j.kneeL], [b, a] = sg > 0 ? [j.footL, j.footR] : [j.footR, j.footL];
  const O = (p: V3, x: number, y: number, z: number): V3 => add(p, [sg * x, y, z]);
  // B, b: the far leg, A, a: the near one; each row runs from behind the figure over the legs to the ground in front
  const row = (q: V3, p: V3, r: number): V3[] => [O([q[0], 0.06, q[2]], 0, 0, -r - 0.08), O(q, 0, r * 0.75, -r * 0.7), O(q, 0, r + 0.02, 0.01), O(lerp(q, p, 0.5), 0, r * 0.55, 0.02), O(p, 0, r + 0.015, 0.03), O(p, 0.01, r * 0.1, r + 0.03), O([p[0], 0, p[2]], 0.02, 0.02, r + 0.08)];
  s.detail(() => drape(s, [
    [O(P, -0.1, -0.12, -0.17), O(P, -0.03, 0.1, -0.13), O(P, 0.02, 0.17, -0.04), O(P, 0.03, 0.16, 0.06), O(P, 0, 0.13, 0.13), O(P, -0.06, 0.04, 0.17), O(P, -0.12, -0.2, 0.2)],
    ...(short
      ? [row(lerp(P, B, 0.4), lerp(P, A, 0.35), 0.125), row(lerp(P, B, 0.85), lerp(P, A, 0.6), 0.11)]
      : [row(lerp(P, B, 0.5), lerp(P, A, 0.5), 0.12), row(B, A, 0.095), row(lerp(B, b, 0.5), lerp(A, a, 0.5), 0.09), row(lerp(B, b, 0.94), lerp(A, a, 0.92), 0.08)]),
  ], { folds: 9, amp: 0.05, top: 0.5, seed, hem: 0.05, drift: 1.6, thick: 0.028 }), cell * 0.75, 0.8);
  const roll = spline([O(P, -0.08, 0.02, -0.16), O(P, 0, 0.14, -0.08), O(P, 0.03, 0.17, 0.05), O(P, -0.02, 0.12, 0.15), O(P, -0.1, 0, 0.19)], 5);
  s.tube(roll, roll.map((_, i) => 0.032 + 0.012 * Math.sin((i / (roll.length - 1)) * 5 + seed)), { k: 0.014, folds: { n: 5, amp: 0.01, twist: 3 } });
}

/** seated woman in gown and mantle, 1.45 m to the crown, looking and leaning toward side sg */
export function sitting(s: Sculpt, cell: number, sg: Side, o: HumanOpt, extra: (c: Fig) => void = () => {}) {
  return figure(s, cell, {
    female: true, headScale: 1.12, hair: 'bun', traits: { brow: 0.4 }, pelvis: [0, 0.58, -0.12],
    footR: [-0.12, 0.07, 0.36], kneeR: [-0.2, 0.35, 1], footL: [0.15, 0.07, 0.28], kneeL: [0.22, 0.35, 1], toes: 10, ...o,
  }, (c) => {
    const { j } = c, N = j.neck;
    const cl = (g: V3[][], q: DrapeOpt) => s.detail(() => drape(s, flip(sg, g), { thick: 0.03, ...q }), cell * 0.8, 0.8);
    s.slab([0, 0.235, -0.18], [0.6, 0.47, 0.44], 0.05, { k: 0.03 });
    bodice(c, cell);
    cl([
      [[-0.27, 0.5, 0.18], [-0.1, 0.5, 0.26], [0.08, 0.5, 0.24], [0.29, 0.5, 0.16]],
      [[-0.27, 0.28, 0.24], [-0.11, 0.28, 0.36], [0.05, 0.27, 0.24], [0.15, 0.28, 0.32], [0.3, 0.27, 0.18]],
      [[-0.29, 0.02, 0.24], [-0.12, 0.05, 0.42], [0.03, 0.02, 0.3], [0.15, 0.05, 0.36], [0.32, 0.02, 0.18]],
    ], { folds: 14, amp: 0.032, top: 0.4, seed: 6, hem: 0.015 });
    // mantle across the lap, over one arm of the seat and down the back
    cl([
      [[-0.2, 0.68, -0.14], [-0.16, 0.71, 0.02], [0, 0.7, 0.09], [0.16, 0.72, 0.02], [0.2, 0.7, -0.12]],
      [[-0.32, 0.5, 0.02], [-0.26, 0.63, 0.24], [-0.02, 0.56, 0.22], [0.24, 0.64, 0.22], [0.33, 0.54, 0.02]],
      [[-0.35, 0.36, 0.1], [-0.27, 0.53, 0.41], [-0.02, 0.38, 0.3], [0.22, 0.54, 0.38], [0.35, 0.38, 0.12]],
      [[-0.37, 0.05, 0.08], [-0.27, 0.16, 0.42], [-0.05, 0.2, 0.34], [0.2, 0.38, 0.38], [0.36, 0.3, 0.12]],
    ], { folds: 11, amp: 0.045, top: 0.5, seed: 11, hem: 0.03, drift: 1.6 });
    const r = spline(flip(sg, [[[-0.21, 0.69, -0.08], [-0.15, 0.71, 0.09], [0.02, 0.69, 0.15], [0.16, 0.73, 0.08], [0.21, 0.73, -0.08]]])[0], 5);
    s.tube(r, r.map((_, i) => 0.03 + 0.016 * Math.sin((i / (r.length - 1)) * 5)), { k: 0.014, folds: { n: 5, amp: 0.01, twist: 3 } });
    s.detail(() => drape(s, [
      [add(j.shoulderR, [-0.02, 0.07, 0.01]), add(N, [-0.07, 0.03, -0.12]), add(N, [0.07, 0.03, -0.12]), add(j.shoulderL, [0.02, 0.07, 0.01])],
      [add(j.shoulderR, [-0.07, -0.18, -0.08]), [-0.12, 0.95, -0.32], [0.12, 0.95, -0.32], add(j.shoulderL, [0.07, -0.18, -0.08])],
      [[-0.35, 0.6, -0.14], [-0.14, 0.55, -0.42], [0.14, 0.55, -0.42], [0.35, 0.6, -0.14]],
      [[-0.4, 0.03, -0.04], [-0.18, 0.03, -0.44], [0.18, 0.03, -0.44], [0.4, 0.03, -0.04]],
    ], { thick: 0.03, folds: 13, amp: 0.045, top: 0.35, seed: 9, hem: 0.015 }), cell * 0.8, 0.8);
    extra(c);
  });
}

/** cloth wound closely round the hips, lower on side sg, where its knotted end hangs; `fly` lets that end flutter */
export function loincloth(c: Fig, sg: Side, cell: number, seed = 4, fly = 0) {
  const { s, j } = c;
  const [x, y, z] = j.pelvis;
  const ring = (dy: number, rx: number, rz: number, tilt: number, dz = 0) => hoop([x, y + dy, z + dz], rx, rz, 0, 360, 16).map(([a, b, d]): V3 => [a, b + ((a - x) / rx) * sg * -tilt, d]);
  s.detail(() => {
    drape(s, [ring(0.05, 0.165, 0.125, 0.03), ring(-0.05, 0.19, 0.16, 0.05), ring(-0.16, 0.195, 0.175, 0.08, 0.02), ring(-0.25, 0.2, 0.185, 0.12, 0.03)],
      { closed: true, folds: 9, amp: 0.02, top: 0.7, seed, hem: 0.03, drift: 2.6, thick: 0.026, fall: 0.15 });
    // folds pulled across the front from hip to hip
    drape(s, flip(sg, [
      [[-0.17, 0.06, 0.04], [-0.02, 0.0, 0.15], [0.12, 0.03, 0.13], [0.18, 0.05, 0]],
      [[-0.19, -0.02, 0.05], [-0.02, -0.1, 0.17], [0.13, -0.05, 0.15], [0.2, 0.0, 0]],
      [[-0.18, -0.09, 0.06], [-0.02, -0.2, 0.17], [0.14, -0.14, 0.15], [0.205, -0.04, 0]],
    ]).map((r) => r.map((q): V3 => add([x, y, z], q))), { folds: 4, amp: 0.028, top: 0.9, seed: seed + 5, thick: 0.026 });
    const roll = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * TAU; return add([x, y + 0.055, z], [Math.sin(a) * 0.178, -Math.sin(a) * sg * 0.035, Math.cos(a) * 0.14]); });
    s.tube(roll, 0.027, { k: 0.014, folds: { n: 5, amp: 0.009, twist: 5 } });
    const k = (u: number, v: number, w: number): V3 => [x + sg * u, y + v, z + w];
    s.ell(k(0.18, 0.02, 0.07), [0.045, 0.04, 0.045], { k: 0.014 });
    drape(s, [
      [k(0.14, 0.03, 0.12), k(0.2, 0.02, 0.08), k(0.21, 0.02, 0.0)],
      [k(0.17 + fly * 0.5, -0.16, 0.16), k(0.24 + fly * 0.6, -0.15 + fly * 0.2, 0.08), k(0.24 + fly * 0.5, -0.17, -0.03)],
      [k(0.18 + fly, -0.34 + fly * 0.4, 0.15), k(0.26 + fly * 1.2, -0.38 + fly * 0.6, 0.07), k(0.25 + fly, -0.32 + fly * 0.4, -0.04)],
    ], { folds: 4, amp: 0.035, top: 0.6, seed: seed + 3, hem: 0.04, clear: false, thick: 0.026 });
  }, cell * 0.78, 0.8);
}

/** woman reclining on a slope that falls toward side sg: legs that way, the chest upright and turned to who looks */
export function reclining(s: Sculpt, cell: number, sg: Side, o: HumanOpt, extra: (c: Fig) => void = () => {}, bare = false) {
  const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  const f1 = O(0.86, 0, 0.1), f2 = O(0.68, -0.04, 0.24);
  return figure(s, cell, {
    female: true, headScale: 1.1, hair: 'bun', pelvis: [0, 0.3, 0], side: -sg * 6, lean: 2, twist: -sg * 6, head: { yaw: -sg * 35 },
    footL: sg > 0 ? f1 : f2, footR: sg > 0 ? f2 : f1, kneeL: O(0.4, 1, 0.5), kneeR: O(0.4, 1, 0.5), ...o,
  }, (c) => {
    if (!bare) bodice(c, cell);
    lapCloth(c, cell, sg, 5 + sg, bare);
    extra(c);
  });
}

/** rolled-up end of a scroll with its eye on a thin back plate, so that it reads solid */
export function roll(s: Sculpt, c: V3, r: number, a: number, turns: number, t: number) {
  s.ell(add(c, [0, 0, -t * 0.7]), [r * 0.92, r * 0.92, t * 0.8], { k: 0.01 });
  s.tube(curl(c, r, a, turns), t, { k: 0.01 });
  s.ball(c, r * 0.3, { k: 0.008 });
}

/** oval shield 1 m high standing on the origin in a frame of scrolls and leaves; `field` carves its face at z = 0.17 */
export function cartouche(s: Sculpt, cell: number, field: () => void = () => {}) {
  s.piece(() => {
    s.ell([0, 0.5, 0], [0.5, 0.56, 0.08], { k: 0.01 });
    s.tube(oval([0, 0.5, 0.08], 0.36, 0.44), 0.045, { k: 0.012 });
    for (const e of SIDES) {
      roll(s, [e * 0.36, 0.93, 0.08], 0.17, e > 0 ? 0.55 : 0.95, -e * 1.3, 0.046);
      roll(s, [e * 0.27, 0.03, 0.08], 0.13, e > 0 ? 0.35 : 0.15, e * 1.2, 0.038);
      roll(s, [e * 0.5, 0.42, 0.05], 0.12, e > 0 ? 0.3 : 0.2, e * 1.15, 0.034);
      acanthus(s, [[e * 0.4, 0.66, 0.05], [e * 0.56, 0.72, 0.07], [e * 0.62, 0.94, 0.03]], 0.19);
      acanthus(s, [[e * 0.36, 0.22, 0.05], [e * 0.52, 0.18, 0.07], [e * 0.58, 0, 0.03]], 0.17);
    }
    acanthus(s, [[0, 0.06, 0.1], [0, -0.06, 0.13], [0, -0.2, 0.06]], 0.2);
    s.detail(() => { s.ell([0, 0.5, 0.05], [0.34, 0.42, 0.11], { k: 0.006 }); field(); }, cell * 0.6, 0.8);
  }, cell);
}

const axes = (o: V3, X: V3, Y: V3, Z: V3): Pt => (x, y, z) => add(o, add(add(mul(X, x), mul(Y, y)), mul(Z, z)));
const flow = (s: Sculpt, pts: V3[], radii: number[], o: Parameters<Sculpt['tube']>[2], per = 3) => {
  const p = spline(pts, per);
  s.tube(p, p.map((_, i) => { const t = (i / (p.length - 1)) * (radii.length - 1), k = Math.min(radii.length - 2, Math.floor(t)); return radii[k] + (radii[k + 1] - radii[k]) * (t - k); }), o);
};
/** frame at p looking along f with u roughly up */
const aim = (p: V3, f: V3, u: V3): [Pt, [V3, V3, V3]] => {
  const F = norm(f), X = norm(cross(u, F)), U = cross(F, X);
  return [axes(p, X, U, F), [X, U, F]];
};
/** roaring lion's head: broad muzzle, fangs, tongue, wrinkled brow, ears laid back, mane of wavy locks */
export function lionHead(s: Sculpt, p: V3, f: V3, u: V3, open: number, cell: number) {
  const [H, basis] = aim(p, f, u);
  const [X, U, F] = basis;
  s.detail(() => {
    s.ell(H(0, 0, 0), [0.125, 0.12, 0.14], { k: 0.04, basis });
    s.ell(H(0, -0.03, -0.08), [0.17, 0.17, 0.14], { k: 0.05, basis });
    s.limb(H(0, 0.005, 0.08), H(0, 0.02, 0.19), 0.084, 0.076, { k: 0.025, squash: [U, 0.85] });
    s.limb(H(0, 0.074, 0.07), H(0, 0.05, 0.21), 0.036, 0.034, { k: 0.03 });
    s.ell(H(0, 0.05, 0.245), [0.044, 0.026, 0.02], { k: 0.006, basis });
    // jaw dropped on its hinge
    s.limb(H(0, -0.08, 0.02), H(0, -0.09 - open * 0.09, 0.15), 0.078, 0.066, { k: 0.02, squash: [U, 0.7] });
    s.ell(H(0, -0.062 - open * 0.045, 0.16), [0.062, 0.014 + 0.042 * open, 0.13], { k: 0.006, cut: true, basis });
    s.limb(H(0, -0.09 - open * 0.05, 0.08), H(0, -0.075 - open * 0.075, 0.19), 0.028, 0.02, { k: 0.006, squash: [U, 0.5] });
    for (const x of [-1, 1]) {
      s.ell(H(x * 0.037, -0.005, 0.212), [0.042, 0.034, 0.04], { k: 0.008, basis });
      s.ball(H(x * 0.021, 0.042, 0.262), 0.0135, { k: 0.003, cut: true });
      s.ball(H(x * 0.08, 0.042, 0.128), 0.027, { k: 0.014, cut: true });
      s.ball(H(x * 0.07, 0.042, 0.104), 0.0195, { k: 0.003 });
      s.tube([H(x * 0.118, 0.055, 0.062), H(x * 0.086, 0.077, 0.108), H(x * 0.036, 0.072, 0.14)], [0.013, 0.02, 0.015], { k: 0.012 });
      s.limb(H(x * 0.038, -0.025, 0.215), H(x * 0.036, -0.08, 0.212), 0.015, 0.006, { k: 0.004 });
      s.limb(H(x * 0.032, -0.09 - open * 0.085, 0.18), H(x * 0.032, -0.05 - open * 0.075, 0.19), 0.014, 0.006, { k: 0.004 });
      s.ell(H(x * 0.115, 0.1, -0.04), [0.036, 0.046, 0.024], { k: 0.01, basis });
    }
    for (let L = 0; L < 3; L++) for (let i = 0; i < 15; i++) {
      const a = ((i + L * 0.5) / 15) * 6.2832, r = 0.122 + L * 0.026;
      const at = (t: number, w: number) => H(Math.cos(a) * (r + 0.05 * Math.sin(t * 2.2)) - Math.sin(a) * w, Math.sin(a) * (r + 0.05 * Math.sin(t * 2.2)) + Math.cos(a) * w - 0.01, 0.03 - L * 0.06 - t * (0.16 + L * 0.03));
      flow(s, [at(0, 0), at(0.33, 0.026), at(0.66, -0.02), at(1, 0.018)], [0.02, 0.031, 0.03, 0.009], { k: 0.006 }, 2);
    }
  }, cell, 0.7);
  return { H, X, U, F };
}
/** broad paw with four clawed toes */
export const paw = (s: Sculpt, p: V3, f: V3, u: V3, r: number, cell: number) => {
  const [H, basis] = aim(p, f, u);
  s.ell(H(0, 0, r * 0.3), [r, r * 0.68, r * 1.1], { k: r * 0.4, basis });
  s.detail(() => { for (const q of [-1.5, -0.5, 0.5, 1.5]) { s.tube([H(q * r * 0.5, r * 0.25, r * 0.5), H(q * r * 0.54, r * 0.34, r * 1.1), H(q * r * 0.55, -r * 0.1, r * 1.6)], [r * 0.28, r * 0.36, r * 0.28], { k: r * 0.07 }); s.limb(H(q * r * 0.55, -r * 0.05, r * 1.7), H(q * r * 0.55, -r * 0.5, r * 1.95), r * 0.16, r * 0.07, { k: r * 0.05 }); } }, cell);
};
/** head and neck alone, for masks on keystones; the chin is about 0.12 above the origin */
export function visage(s: Sculpt, cell: number, o: HumanOpt) {
  s.at({ pos: [0, -1.42, 0] }, () => figure(s, cell, { dress: 'nude', headScale: 1.1, traits: { brow: 0.5 }, ...o }, () => s.slab([0, 0.72, 0], [2, 1.56, 2], 0, { cut: true })));
}

/** princely hat: cap of cloth in a hoop with five leaves in sight; r = radius, standing on the origin */
export function princeHat(s: Sculpt, r: number, m?: string) {
  s.ell([0, r * 0.21, 0], [r * 0.93, r * 0.22, r * 0.93], { m, k: 0.004 });
  s.ell([0, r * 0.55, 0], [r * 0.86, r * 0.5, r * 0.8], { m, k: 0.004 });
  for (const e of SIDES) s.ell([e * r * 0.46, r * 0.86, 0], [r * 0.58, r * 0.46, r * 0.66], { m, k: r * 0.08 });
  s.ring([0, r * 0.1, 0], r * 0.9, r * 0.09, [0, 1, 0], { m, k: 0.004 });
  s.ring([0, r * 0.32, 0], r * 0.95, r * 0.055, [0, 1, 0], { m, k: 0.004 });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; s.ball([Math.sin(a) * r * 0.96, r * 0.21, Math.cos(a) * r * 0.96], r * 0.05, { m, k: 0.002 }); }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, d: V3 = [Math.sin(a), 0, Math.cos(a)], x: V3 = [d[2], 0, -d[0]];
    const q = (u: number, y: number, o: number): V3 => add(mul(x, u * r), [d[0] * o * r, y * r, d[2] * o * r]);
    s.tube([q(0, 0.34, 0.98), q(0, 0.6, 1.08), q(0, 0.86, 1.1)], [0.05, 0.06, 0.1].map((v) => v * r), { m, k: 0.004 });
    for (const e of SIDES) { s.tube([q(0, 0.52, 1.06), q(e * 0.13, 0.62, 1.1), q(e * 0.17, 0.72, 1.12)], [0.05, 0.08, 0.05].map((v) => v * r), { m, k: 0.004 }); s.ball(q(e * 0.39, 0.4, 0.98), r * 0.05, { m, k: 0.003 }); }
    s.ball(q(0, 0.93, 1.1), r * 0.06, { m, k: 0.004 });
  }
  s.ball([0, r * 1.3, 0], r * 0.13, { m, k: 0.01 });
}

export default [];

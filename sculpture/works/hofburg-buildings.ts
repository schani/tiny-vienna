import { add, cross, len, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape as hang, hoop, type DrapeOpt } from '../lib/drape.ts';
import { human, putto, type HumanOpt, type Joints } from '../lib/figure.ts';
import { horse } from '../lib/animals.ts';
import { sculptHair, sculptHead, spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';

/** Sculpture that belongs to the walls and roofs of the Hofburg and its neighbours. */
type V2 = [number, number];
type Side = 1 | -1;
const SIDES: Side[] = [-1, 1];
const TAU = Math.PI * 2;
/** cloth thick enough for the cell it is sculpted at */
const drape = (s: Sculpt, g: V3[][], o: DrapeOpt) => hang(s, g, { ...o, thick: Math.max(o.thick ?? 0.034, (1.9 * (s.cell ?? 0)) / s.scale) });

// ---- places: `u` along a front toward the right of who looks at it, `v` out of it
const front = (cx: number, cz: number, nx: number, nz: number) => (u: number, v: number) => ({ x: cx + nz * u + nx * v, z: cz - nx * u + nz * v });
const bearing = (nx: number, nz: number) => ((Math.atan2(nx, -nz) * 180) / Math.PI + 360) % 360;

// ---- figures
type Pt = (x: number, y: number, z: number) => V3;
/** T: torso frame (own left, up, front) from the pelvis, F: the front surface at torso (x, y), lifted by d */
type Fig = { s: Sculpt; j: Joints; T: Pt; F: (x: number, y: number, d?: number) => V3 };

function figure(s: Sculpt, cell0: number, o: HumanOpt, extra: (c: Fig) => void) {
  const cell = Math.min(cell0, 0.034 * s.scale);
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
const flip = (sg: Side, g: V3[][]) => (sg > 0 ? g : g.map((r) => r.map(([a, b, c]): V3 => [-a, b, c]).reverse()));

/**
 * Standing woman in gown and mantle, 1.8 m. The weight rests on the leg of side sg, the other knee presses through the cloth;
 * `bare` leaves the upper body nude, `fly` blows the end of the mantle out to the free side.
 */
function lady(s: Sculpt, cell: number, sg: Side, o: HumanOpt, w: { bare?: boolean; fly?: number; seed?: number }, extra: (c: Fig) => void = () => {}) {
  const seed = w.seed ?? 3;
  const fine = Math.min(cell * 0.78, 0.028 * s.scale);
  return figure(s, cell, {
    female: true, headScale: 1.12, hair: 'bun', toes: 14, side: sg * 6, traits: { brow: 0.4 },
    footL: sg > 0 ? [0.09, 0.07, -0.02] : [0.16, 0.07, 0.16], footR: sg > 0 ? [-0.16, 0.07, 0.16] : [-0.09, 0.07, -0.02],
    ...o,
  }, (c) => {
    const { j, F } = c;
    const cl = (g: V3[][], q: DrapeOpt) => s.detail(() => drape(s, flip(sg, g), { thick: 0.04, hem: 0.03, ...q }), fine, 0.8);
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
        [[-0.14, 1.095, 0.09], [0, 1.095, 0.13], [0.14, 1.095, 0.09]],
      ], { folds: 9, amp: 0.018, top: 0.8, seed: 4 + seed, hem: 0 });
      s.detail(() => s.tube([-90, -60, -35, -12, 12, 35, 60, 90].map((a): V3 => { const q = (a * Math.PI) / 180; return [x * 0.8 + Math.sin(q) * 0.165, 1.085, 0.01 + Math.cos(q) * 0.155]; }), 0.034, { k: 0.01, folds: { n: 3, amp: 0.006, twist: 3 } }), fine, 0.8);
    }
    extra(c);
  });
}

/** long feathered wing: arched arm, three rows of feathers from coverts to quills; `up` is the side the coverts lie on */
function pinion(s: Sculpt, root: V3, dir: V3, back: V3, span: number, cell: number, m?: string) {
  const d = norm(dir), b = norm(back);
  const side = norm(cross(b, d));
  const up = side[2] < 0 ? mul(side, -1) : side; // the coverts lie on the front
  const arm = (t: number) => add(add(root, mul(d, span * t)), mul(b, -span * 0.16 * Math.sin(Math.min(1, t * 1.15) * Math.PI)));
  const chord = (t: number) => span * (0.4 * Math.sqrt(Math.max(0, 1 - t ** 2.4)) + 0.06);
  const on = (t: number, u: number, lift: number) => add(add(arm(t), mul(b, chord(t) * u)), mul(up, lift * span));
  s.detail(() => {
    s.tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(arm), [0.08, 0.075, 0.065, 0.052, 0.04, 0.02].map((r) => r * span), { m, k: 0.02 * span });
    s.sheet([0, 0.4, 0.85].map((u) => [0.02, 0.25, 0.5, 0.75, 0.95].map((t) => on(t, u, 0))), 0.035 * span, { m, k: 0.01 });
    for (const [n, u0, u1, r, lift] of [[13, 0.42, 1.2, 0.045, 0.006], [11, 0.2, 0.68, 0.042, 0.028], [10, 0, 0.36, 0.036, 0.042]])
      for (let i = 0; i < n; i++) {
        const t = 0.05 + (0.93 * i) / (n - 1);
        const p = (u: number) => add(on(t, u, lift * (1 - (u - u0) / (u1 - u0))), mul(d, span * 0.24 * t * t * (u - u0)));
        s.tube([p(u0), p(u0 + (u1 - u0) * 0.45), p(u0 + (u1 - u0) * 0.85), p(u1)], [r * 0.8, r, r * 0.95, r * 0.6].map((q) => q * span), { m, k: 0.004 * span, squash: [up, 0.5] });
      }
  }, Math.min(cell, 0.019 * span * s.scale), 0.8);
}

/** natural eagle on the origin, about 1.1 m to the crown; wings `span` long each, `rise` lifts their tips */
function raptor(s: Sculpt, cell: number, o: { heads?: 1 | 2; turn?: number; span?: number; rise?: number; m?: string } = {}) {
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
function adler(s: Sculpt, m: string, heads: 1 | 2): void {
  const cell = 0.015 * s.scale;
  if (s.scale > 0.3 && s.cell && s.cell > cell * 1.1) return s.detail(() => adler(s, m, heads), cell, 0.8);
  s.tube([[0, 0.38, 0.02], [0, 0.55, 0.05], [0, 0.72, 0.04]], [0.09, 0.13, 0.09], { m, k: 0.02 });
  for (const h of heads === 2 ? SIDES : ([-1] as Side[])) {
    const x = heads === 2 ? h * 0.12 : -0.03;
    s.tube([[h * 0.03, 0.7, 0.04], [x * 0.9 - h * 0.03, 0.84, 0.05], [x, 0.93, 0.05]], [0.065, 0.045, 0.042], { m, k: 0.01 });
    s.tube([[x + h * 0.03, 0.935, 0.05], [x + h * 0.085, 0.94, 0.05], [x + h * 0.105, 0.905, 0.05]], [0.026, 0.017, 0.004], { m, k: 0.005 });
    s.ring([x, 0.95, 0.03], 0.09, 0.012, [0, 0, 1], { m, k: 0.002 });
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
const oval = (c: V3, a: number, b: number, t0 = 0, t1 = 1, n = 40): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => { const t = (t0 + ((t1 - t0) * i) / n) * TAU; return [c[0] + Math.cos(t) * a, c[1] + Math.sin(t) * b, c[2]]; });
/** oval shield on arm or ground, a wide and b high from the middle */
const buckler = (s: Sculpt, c: V3, a: number, b: number) => s.detail(() => {
  s.ell(c, [a, b, 0.07], { k: 0.01 });
  s.tube(oval(add(c, [0, 0, 0.02]), a, b, 0, 1, 40), 0.03, { k: 0.006 });
}, 0.018, 0.8);
/** spiral ending at `c`, starting at radius r and angle a (turns), `turns` long, + is counter-clockwise */
const curl = (c: V3, r: number, a: number, turns: number, n = 14): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => { const t = (a + (turns * i) / n) * TAU, q = r * (1 - 0.72 * (i / n)); return [c[0] + Math.cos(t) * q, c[1] + Math.sin(t) * q, c[2]]; });
/** acanthus leaf lying along pts, its lobes spread by w */
function acanthus(s: Sculpt, pts: V3[], w: number, m?: string, out: V3 = [0, 0, 1]) {
  const p = spline(pts, 4);
  s.tube(p, p.map((_, i) => w * (0.24 - (0.14 * i) / p.length)), { m, k: 0.01 });
  for (let i = 1; i < p.length - 1; i++) {
    const d = norm(sub(p[i + 1], p[i - 1])), x = norm(cross(out, d));
    const q = w * Math.sin(((i + 1.5) / (p.length + 1)) * Math.PI);
    for (const e of SIDES) s.tube([p[i], add(p[i], add(mul(x, e * q * 0.6), mul(d, q * 0.35))), add(p[i], add(add(mul(x, e * q), mul(d, q * 0.9)), mul(out, w * 0.08)))], [w * 0.13, w * 0.17, w * 0.05], { m, k: 0.006, squash: [out, 0.55] });
  }
}
/** Golden Fleece chain along pts: pairs of fire steels and flints */
function collar(s: Sculpt, pts: V3[], step: number, m = 'gold') {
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
/** the medieval imperial crown: eight round-topped plates set with stones, arch and cross; r = radius, standing on the origin */
function reichskrone(s: Sculpt, r: number, m = 'gold') {
  for (let i = 0; i < 8; i++) {
    const big = i % 2 === 0;
    const h = r * (big ? 0.86 : 0.7), w = r * 0.76;
    s.at({ ry: i * 45 }, () => {
      s.slab([0, (h - w * 0.4) / 2, r * 0.92], [w, h - w * 0.4, r * 0.1], r * 0.02, { m, k: 0.004 });
      s.drum([0, h - w * 0.45, r * 0.87], [0, h - w * 0.45, r * 0.97], w * 0.5, { m, k: 0.004 });
      if (big) {
        for (const y of [0.16, 0.42, 0.68]) for (const x of [-0.27, 0, 0.27]) if (y < 0.6 || !x) s.ell([x * w, y * h, r], [w * (x ? 0.085 : 0.12), h * 0.09, r * 0.07], { m, k: 0.003 });
      } else {
        s.ell([0, h * 0.5, r * 0.98], [w * 0.15, h * 0.26, r * 0.07], { m, k: 0.01 });
        s.ball([0, h * 0.78, r * 1.02], w * 0.09, { m, k: 0.006 });
      }
      for (let k = 0; k <= 10; k++) { const a = (k / 10) * Math.PI; s.ball([Math.cos(a) * w * 0.45, h - w * 0.45 + Math.sin(a) * w * 0.45, r * 0.98], r * 0.035, { m, k: 0.002 }); }
      for (let k = 0; k < 4; k++) for (const y of [0.05]) s.ball([((k - 1.5) / 4) * w, y * r, r * 0.98], r * 0.035, { m, k: 0.002 });
    });
  }
  const arch = Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * Math.PI; return [0, r * (0.7 + Math.sin(a) * 0.55), Math.cos(a) * r * 0.9]; });
  s.tube(arch, r * 0.13, { m, k: 0.01, squash: [[1, 0, 0], 1.1] });
  for (const q of arch.slice(2, 11)) s.ball(add(q, mul(norm(sub(q, [0, r * 0.6, 0])), r * 0.11)), r * 0.05, { m, k: 0.003 });
  s.slab([0, r * 1.22, r * 0.94], [r * 0.12, r * 0.56, r * 0.1], r * 0.015, { m, k: 0.004 });
  s.slab([0, r * 1.28, r * 0.94], [r * 0.44, r * 0.13, r * 0.1], r * 0.015, { m, k: 0.004 });
  for (const [x, y] of [[0, 1.28], [0.17, 1.28], [-0.17, 1.28], [0, 1.44]]) s.ball([x * r, y * r, r], r * 0.045, { m, k: 0.003 });
}
/** crown with bows meeting under an orb; r = radius, standing on the origin */
function bowCrown(s: Sculpt, r: number, cap: string | undefined, m = 'gold'): void {
  const cell = 0.034 * r * s.scale;
  if (s.cell && s.cell > cell * 1.1) return s.detail(() => bowCrown(s, r, cap, m), cell, 0.8);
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
function tuba(s: Sculpt, a: V3, b: V3, r: number, m = 'gold') {
  const d = norm(sub(b, a)), L = len(sub(b, a));
  const p = (t: number) => add(a, mul(d, t * L));
  s.tube([p(0), p(0.6), p(0.84), p(0.93), p(0.97)], [r * 0.55, r * 0.75, r * 1.05, r * 1.6, r * 2.1], { m, k: 0.004 });
  s.drum(p(0.985), p(1), r * 2.9, { m, k: 0.012 });
  s.ball(add(p(1), mul(d, r * 1.1)), r * 2.4, { m, k: 0.004, cut: true });
  for (const t of [0.02, 0.32, 0.62]) s.ring(p(t), r * 0.8, r * 0.35, d, { m, k: 0.003 });
}

// ---- Reichskanzleitrakt, front to the inner court
const RK = front(-340.9, -180.88, -0.7536, 0.6573);
const RK_FACING = bearing(-0.7536, 0.6573);

/** winged Fame, 1.8 m: blows the trumpet toward side sg, the other arm to the arms in the middle */
function fama(s: Sculpt, sg: Side, bare: boolean) {
  const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  const outer = { hand: O(0.72, 1.6, 0.26), elbow: O(0.3, -1, 0.1) }, inner = { hand: O(-0.72, 1.32, 0.2), elbow: O(-0.4, -1, 0) };
  const [l, r] = sg > 0 ? [outer, inner] : [inner, outer];
  lady(s, 0.042, sg, {
    head: { yaw: sg * 74, pitch: -6 }, twist: sg * 8, lean: -3, side: -sg * 4, dress: 'nude',
    handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow,
    palmL: sg > 0 ? { palm: [0, 1, 0.3], dir: O(0.4, 0.5, 0.6), curl: 0.8 } : { palm: [0, -0.4, 1], curl: 0.25 },
    palmR: sg < 0 ? { palm: [0, 1, 0.3], dir: O(0.4, 0.5, 0.6), curl: 0.8 } : { palm: [0, -0.4, 1], curl: 0.25 },
  }, { bare, fly: 1, seed: sg > 0 ? 3 : 6 }, ({ j }) => {
    const mouth = add(j.head, add(mul(j.look, 0.13), mul(j.headUp, -0.05)));
    const hold = sg > 0 ? j.gripL : j.gripR;
    s.detail(() => tuba(s, mouth, add(mouth, mul(norm(sub(add(hold, [0, 0.02, 0]), mouth)), 1.34)), 0.032), 0.02);
    for (const e of SIDES) pinion(s, add(j.chest, [e * 0.08, 0.1, -0.13]), [e, 0.42, -0.35], [e * 0.3, -1, -0.25], 0.95, 0.034);
  });
}

/** the cartouche over the middle of the front, white with gilded arms */
function wappenKarl(s: Sculpt) {
  const w = 'marble';
  s.piece(() => {
    const body = (y: number) => (y > 0 ? 1.32 - 0.1 * (y / 2) ** 2 : 1.32 + y * 0.9);
    // convex field with a lobe hanging below
    s.sheet([2.5, 2, 1.4, 0.8, 0.2, -0.35, -0.75, -0.95].map((y) => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((u): V3 => [u * Math.max(0.12, body(y)), y, 0.36 - 0.3 * u * u])), 0.16, { m: w });
    for (const e of SIDES) {
      // broad side straps rolling up at the shoulder, their lower ends rolling over the foot
      const band = [...curl([e * 1.18, 2.12, 0.42], 0.3, e > 0 ? 0.55 : -0.05, -e * 1.05).reverse(), [e * 1.2, 2.46, 0.34], [e * 1.56, 2.3, 0.24], [e * 1.74, 1.75, 0.2], [e * 1.68, 1.1, 0.22], [e * 1.46, 0.4, 0.28], [e * 1.22, -0.05, 0.34]] as V3[];
      s.tube(band, band.map((_, i) => (i < 14 ? 0.075 : 0.16)), { m: w, k: 0.02 });
      const foot = [[e * 1.36, 0.42, 0.42], [e * 1.0, 0.38, 0.5], [e * 0.72, 0.05, 0.52], [e * 0.7, -0.45, 0.5], ...curl([e * 0.86, -0.62, 0.5], 0.17, e > 0 ? 0.5 : 0, e * 0.95)] as V3[];
      s.tube(foot, foot.map((_, i) => (i < 4 ? 0.15 : 0.07)), { m: w, k: 0.015, squash: [[0, 0, 1], 0.7] });
      for (let i = 0; i < 5; i++) s.ell([e * 0.71, 0.14 - i * 0.12, 0.63], [0.075, 0.05, 0.04], { m: w, k: 0.01 });
      for (let i = 0; i < 7; i++) s.tube([[e * 1.14, 1.62 - i * 0.18, 0.4], [e * 1.36, 1.56 - i * 0.18, 0.42], [e * 1.58, 1.64 - i * 0.19, 0.34]], [0.02, 0.035, 0.02], { m: w, k: 0.012 });
      acanthus(s, [[e * 1.4, 2.2, 0.42], [e * 1.36, 1.98, 0.46], [e * 1.28, 1.78, 0.46]], 0.24, w);
      s.tube([[e * 0.95, 2.5, 0.2], [e * 1.2, 2.75, 0.15], [e * 1.05, 2.98, 0.2], [e * 0.5, 3.02, 0.35]], [0.14, 0.12, 0.12, 0.12], { m: w, k: 0.03 });
      s.tube(curl([e * 0.42, 2.96, 0.48], 0.17, 0.25, e * 1.1), 0.05, { m: w, k: 0.01 });
      // garland of flowers from the shoulder to the feet of the Fame
      const g = spline([[e * 1.86, 1.62, 0.2], [e * 2.02, 1.1, 0.24], [e * 2.24, 0.5, 0.26], [e * 2.62, 0.1, 0.24]], 8);
      s.tube(g, 0.12, { m: w, k: 0.02 });
      g.forEach((p, i) => { for (const q of [0, 1, 2]) s.ell(add(p, [Math.sin(i * 2.4 + q * 2.1) * 0.13, Math.cos(i * 2.4 + q * 2.1) * 0.1, 0.09]), [0.075, 0.06, 0.05], { m: w, k: 0.01, rz: i * 50 + q * 40 }); });
    }
    s.tube([[-0.42, 3.06, 0.42], [0, 3.02, 0.5], [0.42, 3.06, 0.42]], 0.11, { m: w, k: 0.03 });
    for (let i = -3; i <= 3; i++) s.tube([[i * 0.05, 2.5, 0.42], [i * 0.15, 2.78 - i * i * 0.012, 0.48]], [0.04, 0.075], { m: w, k: 0.008 });
  }, 0.036);
  s.piece(() => {
    s.tube(oval([0, 1.24, 0.42], 1.03, 1.2, 0, 1, 48), 0.07, { m: 'gold', k: 0.01 });
    for (const y of [2.46, 0.02]) for (const e of SIDES) s.tube(curl([e * 0.14, y, 0.46], 0.13, e > 0 ? 0.5 : 0, y > 1 ? -e * 1 : e * 1), 0.035, { m: 'gold', k: 0.006 });
    s.at({ pos: [0, 0.32, 0.42], scale: 1.74 }, () => adler(s, 'gold', 2));
    s.ell([0, 1.32, 0.52], [0.4, 0.5, 0.12], { m: 'gold', k: 0.01 });
    s.tube(oval([0, 1.32, 0.58], 0.4, 0.5, 0, 1, 32), 0.035, { m: 'gold', k: 0.004 });
    s.tube([[0, 1.75, 0.63], [0, 0.88, 0.63]], 0.014, { m: 'gold', k: 0.003 });
    s.tube([[-0.36, 1.34, 0.6], [0, 1.34, 0.65], [0.36, 1.34, 0.6]], 0.014, { m: 'gold', k: 0.003 });
    // castle of Castile
    s.slab([0.17, 1.46, 0.62], [0.2, 0.16, 0.07], 0.01, { m: 'gold', k: 0.003 });
    for (const x of [0.09, 0.17, 0.25]) s.slab([x, 1.57, 0.62], [0.05, 0.12, 0.07], 0.008, { m: 'gold', k: 0.003 });
    // sword and sceptre in the claws
    s.tube([[-0.42, 0.6, 0.5], [-0.62, 1.0, 0.5], [-0.8, 1.32, 0.46]], [0.035, 0.03, 0.012], { m: 'gold', k: 0.004 });
    s.tube([[-0.62, 0.72, 0.52], [-0.4, 0.86, 0.52]], 0.028, { m: 'gold', k: 0.004 });
    s.tube([[0.44, 0.62, 0.5], [0.66, 1.0, 0.5]], 0.028, { m: 'gold', k: 0.004 });
    s.ball([0.7, 1.08, 0.5], 0.075, { m: 'gold', k: 0.01 });
  }, 0.024);
  s.piece(() => {
    collar(s, [[-1.78, 1.0, 0.42], [-1.82, 0.4, 0.5], [-1.6, -0.35, 0.56], [-1.05, -1.0, 0.58], [0, -1.3, 0.6], [1.05, -1.0, 0.58], [1.6, -0.35, 0.56], [1.82, 0.4, 0.5], [1.78, 1.0, 0.42]], 0.19);
    for (const e of SIDES) collar(s, [[e * 0.52, 2.98, 0.52], [e * 0.66, 2.7, 0.5], [e * 0.98, 2.42, 0.48]], 0.17);
  }, 0.026);
  s.at({ pos: [0, 3.06, 0.1] }, () => s.piece(() => reichskrone(s, 0.98), 0.028));
}

/** resting warrior in antique armour leaning on side -sg, his legs stretched to side sg; 1.8 m man */
function resting(s: Sculpt, sg: Side) {
  const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  const near = { hand: O(-0.52, 0.42, 0.22), elbow: O(-1, 0, -0.4) }, far = { hand: O(0.42, 0.62, 0.32), elbow: O(0.6, -0.2, -0.8) };
  const [l, r] = sg > 0 ? [far, near] : [near, far];
  figure(s, 0.045, {
    dress: 'cuirass', hat: 'helmet', beard: 'full', headScale: 1.1, pelvis: [0, 0.22, 0], side: -sg * 26, lean: -4, twist: sg * 14, head: { yaw: sg * 24, tilt: sg * 14 },
    footL: sg > 0 ? [0.95, 0.1, 0.24] : [-0.72, 0.1, 0.4], footR: sg > 0 ? [0.72, 0.1, 0.4] : [-0.95, 0.1, 0.24],
    kneeL: [sg * 0.2, 1, 0.5], kneeR: [sg * 0.2, 1, 0.5],
    handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow, cloak: false,
  }, ({ j }) => {
    // mantle over the lap, falling to the ground
    s.detail(() => drape(s, flip(sg, [
      [[-0.2, 0.36, 0.1], [0.05, 0.4, 0.14], [0.35, 0.46, 0.12], [0.62, 0.3, 0.1]],
      [[-0.26, 0.2, 0.26], [0.05, 0.24, 0.32], [0.35, 0.3, 0.36], [0.68, 0.2, 0.3]],
      [[-0.32, 0.02, 0.36], [0.05, 0.02, 0.42], [0.35, 0.02, 0.48], [0.74, 0.03, 0.38]],
    ]), { folds: 9, amp: 0.045, top: 0.5, seed: 4, hem: 0.03, thick: 0.03 }), 0.034, 0.8);
    const h = sg > 0 ? j.gripR : j.gripL;
    // round shield he leans on
    s.drum([h[0] - sg * 0.02, 0.28, 0.12], [h[0] - sg * 0.09, 0.3, 0.2], 0.34, { k: 0.01 });
    s.ring([h[0] - sg * 0.09, 0.3, 0.2], 0.31, 0.03, [-sg * 0.7, 0.1, 0.75], { k: 0.006 });
  });
}

/** flag on a slanting staff: pole from a to b, cloth hanging from its outer half */
function banner(s: Sculpt, a: V3, b: V3, drop: number, seed: number) {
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
function gun(s: Sculpt, a: V3, b: V3, r: number) {
  const d = norm(sub(b, a)), p = (t: number) => lerp(a, b, t);
  s.tube([p(0), p(0.4), p(0.92), p(1)], [r * 1.15, r, r * 0.78, r * 0.98], { k: 0.01 });
  for (const t of [0.03, 0.36, 0.64]) s.ring(p(t), r * 1.02, r * 0.16, d, { k: 0.006 });
  s.ball(add(a, mul(d, -r * 1.2)), r * 0.42, { k: 0.02 });
  s.drum(p(0.99), add(p(1), mul(d, r)), r * 0.6, { cut: true, k: 0.004 });
}

/** eagle over flags, guns and shields between two resting warriors; base 11 m wide */
function tropaeum(s: Sculpt) {
  s.piece(() => {
    for (const e of SIDES) {
      banner(s, [e * 0.3, 0.35, -0.15], [e * 3.9, 1.75, -0.1], 1.1, 3 + e);
      banner(s, [e * 0.25, 0.5, -0.25], [e * 3.1, 2.3, -0.3], 1.15, 6 + e);
      banner(s, [e * 0.2, 0.6, -0.3], [e * 2.1, 2.55, -0.45], 0.95, 9 + e);
      // spears with gilded blades
      for (const [x, y, z] of [[3.35, 0.72, 0.3], [3.0, 1.5, 0.15], [2.5, 2.05, 0]]) {
        const from: V3 = [e * 0.4, 0.3, 0.1], to: V3 = [e * x, y, z], d = norm(sub(to, from));
        s.tube([from, to], 0.05, { k: 0.004 });
        s.tube([to, add(to, mul(d, 0.14)), add(to, mul(d, 0.36))], [0.055, 0.1, 0.025], { m: 'gold', k: 0.004 });
      }
      gun(s, [e * 0.35, 0.28, 0.35], [e * 1.75, 0.5, 0.62], 0.17);
      s.ell([e * 1.05, 0.62, 0.3], [0.4, 0.5, 0.13], { k: 0.01, rz: e * 32, ry: e * 14 });
      s.tube(oval([0, 0, 0], 0.38, 0.48, 0, 1, 24).map((p) => { const a = e * 0.56; return [e * 1.05 + p[0] * Math.cos(a) - p[1] * Math.sin(a), 0.62 + p[0] * Math.sin(a) + p[1] * Math.cos(a), 0.36] as V3; }), 0.035, { k: 0.005 });
      s.ball([e * 0.75, 0.14, 0.62], 0.13, { k: 0.004 });
      s.ball([e * 0.48, 0.14, 0.68], 0.13, { k: 0.004 });
    }
    s.ell([0, 0.42, 0], [0.85, 0.5, 0.42], { k: 0.04 });
    // cuirass under the eagle
    s.ell([0, 0.42, 0.36], [0.3, 0.36, 0.2], { k: 0.01 });
    s.tube([[0, 0.72, 0.5], [0, 0.42, 0.58], [0, 0.12, 0.5]], 0.018, { k: 0.01 });
    for (let i = -3; i <= 3; i++) s.slab([i * 0.09, 0.02, 0.44 - Math.abs(i) * 0.03], [0.075, 0.2, 0.04], 0.015, { k: 0.004 });
  }, 0.042);
  s.at({ pos: [0, 0.78, 0.05], scale: 1.75 }, () => raptor(s, 0.036, { turn: 62, span: 1.18, rise: 0.42 }));
  for (const e of SIDES) s.at({ pos: [e * 4.0, -1.4, 0.05], scale: 1.45 }, () => resting(s, e));
}

// ---- Michaelertrakt
const MT = front(-281.19, -183.54, 0.7135, -0.7007);
const MT_FACING = bearing(0.7135, -0.7007);

/** solid of revolution round the y axis with smooth walls: outline [radius, y] from foot to top */
function turned(s: Sculpt, line: V2[], o: { m?: string; k?: number } = {}, x = 0, z = 0) {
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
function blossoms(s: Sculpt, c: V3, r: number, n: number, bud: number, m?: string) {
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
function mascaron(s: Sculpt, p: V3, r: number, m?: string) {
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
function festoon(s: Sculpt, a: V3, b: V3, sag: number, r: number, m?: string) {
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
function drop(s: Sculpt, p: V3, h: number, r: number, m?: string) {
  const n = Math.round(h / (r * 0.8));
  for (let i = 0; i < n; i++) {
    const t = i / n, q = r * (0.75 + 0.5 * Math.sin(t * 2.6)) * (1 - 0.45 * t);
    for (const e of [-1, 0, 1]) s.ball(add(p, [e * q * 0.6, -t * h - Math.abs(e) * q * 0.25, 0.3 * q * (e ? 0 : 1)]), q * 0.55, { m, k: 0.004 });
  }
}

/** cuirass with lappets and plumed helmet, from 0.6 to 2.7 m */
function kuerass(s: Sculpt) {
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
  }, Math.min(0.032, 0.026 * s.scale));
}
/** suit of armour without a man on a pedestal: plumed helmet, cuirass, flags, shield and gun; 3.2 m */
function ruestung(s: Sculpt) {
  s.block([0, 0.09, 0], [1.5, 0.18, 1.2], 'marble');
  s.piece(() => {
    for (const e of SIDES) {
      banner(s, [e * 0.25, 0.35, -0.35], [e * 1.25, 2.55, -0.3], 1.35, 4 + e);
      banner(s, [e * 0.3, 0.3, -0.42], [e * 1.75, 1.85, -0.4], 1.0, 7 + e);
      s.tube([[e * 0.4, 0.3, -0.1], [e * 0.9, 2.2, -0.15]], 0.03, { k: 0.004 });
      s.tube([[e * 0.88, 2.12, -0.15], [e * 0.94, 2.34, -0.15], [e * 1.02, 2.6, -0.15]], [0.03, 0.08, 0.008], { k: 0.006, squash: [[0, 0, 1], 0.4] });
    }
    s.ell([0, 0.42, -0.05], [0.75, 0.42, 0.42], { k: 0.03 });
    // round shield with a boss, gun on its wheel
    s.drum([-0.52, 0.62, 0.42], [-0.56, 0.6, 0.52], 0.44, { k: 0.01 });
    s.ring([-0.56, 0.6, 0.53], 0.4, 0.045, [-0.35, -0.15, 0.93], { k: 0.006 });
    s.ell([-0.57, 0.6, 0.54], [0.16, 0.16, 0.12], { k: 0.01 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; s.tube([[-0.57 + Math.cos(a) * 0.15, 0.6 + Math.sin(a) * 0.15, 0.56], [-0.57 + Math.cos(a) * 0.33, 0.6 + Math.sin(a) * 0.33, 0.52]], [0.025, 0.045], { k: 0.006 }); }
    gun(s, [0.25, 0.42, -0.1], [0.62, 0.5, 0.82], 0.17);
    s.ring([0.72, 0.42, 0.3], 0.26, 0.05, [0.92, 0, -0.38], { k: 0.006 });
    s.ball([0.1, 0.3, 0.55], 0.14, { k: 0.004 });
    s.ball([-0.1, 0.28, 0.6], 0.13, { k: 0.004 });
  }, 0.04);
  kuerass(s);
}

/** seated woman in gown and mantle, 1.45 m to the crown, looking and leaning toward side sg */
function sitting(s: Sculpt, cell: number, sg: Side, o: HumanOpt, extra: (c: Fig) => void = () => {}) {
  return figure(s, cell, {
    female: true, headScale: 1.12, hair: 'bun', traits: { brow: 0.4 }, pelvis: [0, 0.58, -0.12],
    footR: [-0.12, 0.07, 0.36], kneeR: [-0.2, 0.35, 1], footL: [0.15, 0.07, 0.28], kneeL: [0.22, 0.35, 1], toes: 10, ...o,
  }, (c) => {
    const { j, F } = c;
    const cl = (g: V3[][], q: DrapeOpt) => s.detail(() => drape(s, flip(sg, g), { thick: 0.046, ...q }), cell * 0.8, 0.8);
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

/** eagle on a gilded globe between two seated Fames; the attic curves back at both sides */
function adlerweltkugel(s: Sculpt) {
  s.piece(() => s.ball([0, 1.02, 0.1], 0.74, { m: 'gold' }), 0.05);
  s.piece(() => {
    clouds(s);
    for (const e of SIDES) {
      banner(s, [e * 0.35, 0.3, -0.45], [e * 1.5, 2.5, -0.5], 1.3, 5 + e);
      gun(s, [e * 0.6, 0.2, -0.05], [e * 1.35, 0.42, 0.7], 0.15);
    }
  }, 0.045);
  s.at({ pos: [0, 1.72, 0.05], scale: 1.75 }, () => raptor(s, 0.036, { turn: -55, span: 1.05, rise: 1.15 }));
  for (const e of SIDES) s.at({ pos: [e * 2.25, 0, -0.32], ry: e * 16, scale: 1.55 }, () => {
    const O = (x: number, y: number, z: number): V3 => [e * x, y, z];
    const out = { hand: O(0.6, 1.36, 0.3), elbow: O(0.4, -1, 0.1) }, inn = { hand: O(-0.3, 0.8, 0.28), elbow: O(-1, -0.1, -0.2) };
    const [l, r] = e > 0 ? [out, inn] : [inn, out];
    sitting(s, 0.05, e, { head: { yaw: e * 62, pitch: -4 }, twist: e * 10, handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow }, ({ j }) => {
      const mouth = add(j.head, add(mul(j.look, 0.13), mul(j.headUp, -0.05)));
      const hold = e > 0 ? j.gripL : j.gripR;
      s.detail(() => tuba(s, mouth, add(mouth, mul(norm(sub(add(hold, [0, 0.02, 0]), mouth)), 1.2)), 0.03), 0.022);
      for (const q of SIDES) pinion(s, add(j.chest, [q * 0.08, 0.1, -0.13]), [q, 0.55, -0.4], [q * 0.3, -1, -0.25], 0.85, 0.04);
    });
  });
}
/** clouds and arms at the foot of the globe */
function clouds(s: Sculpt) {
  for (const [x, y, z, r] of [[-1.0, 0.25, 0, 0.42], [-0.55, 0.3, 0.35, 0.4], [0, 0.22, 0.5, 0.4], [0.55, 0.3, 0.35, 0.42], [1.0, 0.25, 0, 0.4], [0, 0.25, -0.4, 0.5]]) s.ball([x, y, z], r, { k: 0.08 });
  for (const e of SIDES) s.tube(curl([e * 0.6, 0.3, 0.72], 0.26, e > 0 ? 0.6 : 0.9, e * 1.1), 0.07, { k: 0.03 });
}

/** winged genius lying on the arch at side sg, trumpet in the outer hand, the other on the medallion */
function genius(s: Sculpt, sg: Side, bare: boolean) {
  const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  const out = { hand: O(0.66, 1.5, 0.2), elbow: O(0.6, -1, 0.1) }, inn = { hand: O(-0.66, 0.78, 0.2), elbow: O(-0.5, -1, 0) };
  const [l, r] = sg > 0 ? [out, inn] : [inn, out];
  const f1 = O(0.84, 0, 0.12), f2 = O(0.6, -0.12, 0.2), k1 = O(0.5, 0.8, 0.5);
  figure(s, 0.045, {
    female: true, headScale: 1.1, hair: 'curly', hat: 'laurel', pelvis: [0, 0.62, 0], lean: -4, side: sg * 4, twist: sg * 6, head: { yaw: sg * 72, pitch: -10 },
    footL: sg > 0 ? f1 : f2, footR: sg > 0 ? f2 : f1, kneeL: k1, kneeR: k1, handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow,
  }, ({ j, F }) => {
    const cl = (g: V3[][], q: DrapeOpt) => s.detail(() => drape(s, flip(sg, g), { thick: 0.03, ...q }), 0.035, 0.8);
    cl([
      [[-0.24, 0.72, 0.06], [0, 0.76, 0.16], [0.25, 0.78, 0.24], [0.5, 0.72, 0.24]],
      [[-0.3, 0.42, 0.14], [-0.02, 0.46, 0.28], [0.27, 0.48, 0.36], [0.56, 0.45, 0.3]],
      [[-0.36, 0.14, 0.06], [-0.04, 0.16, 0.2], [0.2, 0.3, 0.32], [0.5, 0.4, 0.3]],
    ], { folds: 9, amp: 0.06, top: 0.6, seed: 5 + sg, hem: 0.05, drift: 1.6 });
    cl([[[0.42, 0.5, 0.1], [0.5, 0.46, 0], [0.44, 0.4, -0.05]], [[0.72, 0.4, 0.12], [0.76, 0.26, 0.02], [0.7, 0.18, -0.05]], [[1.0, 0.44, 0.1], [1.02, 0.24, 0], [0.96, 0.08, -0.05]]], { folds: 5, amp: 0.05, top: 0.5, seed: 8, clear: false, hem: 0.04 });
    const waist = Array.from({ length: 9 }, (_, i) => F(-0.16 + i * 0.04, 0.12, 0.012));
    s.tube(waist, 0.035, { k: 0.012, folds: { n: 5, amp: 0.01, twist: 3 } });
    if (!bare) s.detail(() => drape(s, [
      [add(j.shoulderR, [0, 0.07, 0]), F(-0.07, 0.47, 0.01), F(0, 0.42, 0.012), F(0.07, 0.47, 0.01), add(j.shoulderL, [0, 0.07, 0])],
      [F(-0.17, 0.34, 0.01), F(0, 0.3, 0.02), F(0.17, 0.34, 0.01)],
      [F(-0.15, 0.13, 0.014), F(0, 0.12, 0.02), F(0.15, 0.13, 0.014)],
    ], { folds: 11, amp: 0.026, top: 0.7, seed: 3, thick: 0.03 }), 0.035, 0.8);
    const mouth = add(j.head, add(mul(j.look, 0.13), mul(j.headUp, -0.05)));
    const hold = sg > 0 ? j.gripL : j.gripR;
    s.detail(() => tuba(s, mouth, add(mouth, mul(norm(sub(add(hold, [0, 0.02, 0]), mouth)), 1.2)), 0.026), 0.018);
    pinion(s, add(j.chest, [sg * 0.12, 0.14, -0.1]), [sg * 0.95, -0.5, -0.04], [-sg * 0.3, -1, 0], 1.0, 0.02);
    pinion(s, add(j.chest, [-sg * 0.1, 0.0, -0.12]), [-sg * 0.45, -0.75, 0], [sg * 0.3, -1, 0], 0.55, 0.02);
  });
}

/** seated man, nude but for the cloth on his lap */
function hero(s: Sculpt, o: HumanOpt, extra: (c: Fig) => void = () => {}) {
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
/** nude man lying on the volute, his back to the middle, a gilded torch in the outer hand */
function liegender(s: Sculpt, sg: Side) {
  const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  const near = { hand: O(-0.5, 0.36, 0.1), elbow: O(-0.6, 0.2, -1) }, far = { hand: O(0.56, 0.86, 0.28), elbow: O(0.4, -1, 0.1) };
  const [l, r] = sg > 0 ? [far, near] : [near, far];
  figure(s, 0.05, {
    dress: 'nude', muscle: 1.5, girth: 1.12, headScale: 1.1, beard: sg > 0 ? 'full' : undefined, hair: 'curly', pelvis: [0, 0.24, 0], side: -sg * 16, lean: -6, twist: sg * 12, head: { yaw: sg * 30 },
    footL: sg > 0 ? [0.98, -0.22, 0.2] : [-0.72, 0.02, 0.36], footR: sg > 0 ? [0.72, 0.02, 0.36] : [-0.98, -0.22, 0.2],
    kneeL: [sg * 0.2, 1, 0.5], kneeR: [sg * 0.2, 1, 0.5], handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow,
    [sg > 0 ? 'fistL' : 'fistR']: true,
  }, ({ j }) => {
    s.detail(() => drape(s, flip(sg, [
      [[-0.22, 0.36, 0.12], [0.06, 0.4, 0.16], [0.36, 0.42, 0.14]],
      [[-0.3, 0.2, 0.26], [0.05, 0.22, 0.32], [0.4, 0.24, 0.34]],
      [[-0.36, -0.06, 0.3], [0.05, -0.04, 0.36], [0.46, 0.0, 0.38]],
    ]), { folds: 7, amp: 0.05, top: 0.5, seed: 4, hem: 0.04, thick: 0.03 }), 0.038, 0.8);
    const g = sg > 0 ? j.gripL : j.gripR;
    s.detail(() => {
      s.tube([add(g, [0, -0.26, 0]), add(g, [0, 0.16, 0]), add(g, [0, 0.24, 0])], [0.024, 0.036, 0.06], { m: 'gold', k: 0.004 });
      for (const q of [-1, 0, 1]) s.tube([add(g, [0, 0.24, 0]), add(g, [q * 0.05, 0.36, 0]), add(g, [q * 0.02, 0.5, 0])], [0.045, 0.045, 0.008], { m: 'gold', k: 0.01 });
    }, 0.024);
  });
}

/** garlanded vase full of flowers, 2.05 m */
function blumenvase(s: Sculpt) {
  s.block([0, 0.08, 0], [0.78, 0.16, 0.78], 'marble');
  s.piece(() => {
    turned(s, [[0.32, 0.15], [0.3, 0.24], [0.15, 0.36], [0.15, 0.44], [0.24, 0.5], [0.36, 0.72], [0.47, 1.0], [0.5, 1.2], [0.42, 1.34], [0.3, 1.42], [0.36, 1.5], [0.42, 1.54], [0.42, 1.6], [0.3, 1.6]]);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, d = [Math.sin(a), Math.cos(a)]; s.tube([[d[0] * 0.24, 0.52, d[1] * 0.24], [d[0] * 0.37, 0.74, d[1] * 0.37], [d[0] * 0.44, 0.92, d[1] * 0.44]], [0.03, 0.06, 0.03], { k: 0.008 }); }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.785, b = a + TAU / 4;
      const p = (t: number, y: number, r: number): V3 => [Math.sin(t) * r, y, Math.cos(t) * r];
      s.ell(p(a, 1.24, 0.5), [0.1, 0.13, 0.1], { k: 0.01 });
      for (let k = 1; k < 9; k++) { const t = k / 9, y = 1.22 - 0.24 * Math.sin(t * Math.PI); s.ell(p(a + (b - a) * t, y, 0.5), [0.07, 0.075 + 0.03 * Math.sin(t * Math.PI), 0.07], { k: 0.008 }); }
      drop(s, p(a, 1.12, 0.5), 0.26, 0.07);
    }
    blossoms(s, [0, 1.68, 0], 0.33, 17, 0.1);
  }, 0.036);
}

/** gilded vase of flowers on the crown of the great dome, held by four putti */
function kuppelvase(s: Sculpt) {
  const v = '#4f8570';
  s.piece(() => {
    turned(s, [[1.35, 0], [1.3, 0.22], [0.62, 0.42], [0.42, 0.62], [0.4, 0.95], [0.6, 1.1], [0.9, 1.35], [0.95, 1.55], [0.86, 1.62]], { m: 'gold' });
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; s.tube([[Math.sin(a) * 0.52, 1.02, Math.cos(a) * 0.52], [Math.sin(a) * 0.84, 1.24, Math.cos(a) * 0.84], [Math.sin(a) * 0.96, 1.5, Math.cos(a) * 0.96]], [0.06, 0.11, 0.06], { m: 'gold', k: 0.01 }); }
    turned(s, [[0.8, 1.58], [0.88, 1.9], [0.86, 2.4], [0.7, 2.8], [0.6, 3.0]], { m: v });
    turned(s, [[0.6, 2.95], [0.78, 3.02], [0.78, 3.14], [0.62, 3.2]], { m: 'gold' });
    for (let i = 0; i < 4; i++) s.at({ ry: i * 90 + 45 }, () => {
      const c = spline([[0, 1.7, 0.86], [0, 1.95, 1.2], [0, 2.4, 1.28], [0, 2.75, 1.02], [0, 2.92, 0.98], [0, 3.05, 1.2], [0, 2.9, 1.36], [0, 2.75, 1.26]], 5);
      s.tube(c, c.map((_, k) => 0.1 - 0.04 * (k / c.length)), { m: 'gold', k: 0.01, squash: [[1, 0, 0], 1.5] });
      s.tube([[0, 1.75, 0.94], [0, 2.2, 1.0], [0, 2.7, 0.86]], [0.09, 0.12, 0.05], { m: 'gold', k: 0.02 });
    });
    blossoms(s, [0, 3.5, 0], 0.72, 22, 0.22, 'gold');
    s.tube([[0, 4, 0], [0, 5.5, 0]], [0.03, 0.02], { m: 'iron', k: 0.01 });
  }, 0.045);
  for (let i = 0; i < 4; i++) s.at({ ry: i * 90 }, () => s.at({ pos: [0, -0.45, 1.75], ry: 180, scale: 1.15 }, () => {
    const j = putto(s, {
      wings: false, tone: v, pelvis: [0, 0.6, -0.1], lean: 16, head: { pitch: -10, yaw: 130 * (i % 2 ? 1 : -1) * 0.4 },
      footL: [0.2, 0.1, -0.3], footR: [-0.2, 0.12, 0.2], kneeL: [0.4, 0.2, 1], kneeR: [-0.4, 0.2, 1], handL: [0.3, 1.3, 0.55], handR: [-0.3, 1.3, 0.55],
    });
    for (const e of SIDES) pinion(s, add(j.chest, [e * 0.05, 0.05, -0.1]), [e * 0.75, 0.5, -0.5], [e * 0.2, -1, -0.2], 0.55, 0.03, v);
  }));
}

/** flat vase in relief with flowers, 1.5 m */
function turnedRelief(s: Sculpt, p: V3) {
  s.at({ pos: p }, () => {
    s.ell([0, 0.62, 0], [0.42, 0.34, 0.14], { k: 0.01 });
    s.ell([0, 0.1, 0], [0.26, 0.09, 0.1], { k: 0.02 });
    s.tube([[0, 0.12, 0], [0, 0.35, 0]], [0.08, 0.12], { k: 0.03 });
    s.tube([[-0.36, 0.92, 0.05], [0.36, 0.92, 0.05]], 0.06, { k: 0.01 });
    for (const e of SIDES) s.tube(curl([e * 0.5, 0.86, 0.02], 0.17, e > 0 ? 0.6 : 0.9, e * 0.9), 0.04, { k: 0.01 });
    for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; s.ell([Math.cos(a) * 0.3, 1.08 + Math.sin(a) * 0.16, 0.05], [0.11, 0.09, 0.08], { k: 0.01 }); }
  });
}

// ---- Neue Burg, in the frame of the building: x along the garden front, z toward the Burggarten, ry turns the front from +z to +x
const NB = (x: number, z: number, ry: number, y: number, scale?: number) => {
  const [c, s] = [0.74571, 0.66628];
  const [dx, dz] = [Math.sin(ry), Math.cos(ry)];
  return { x: -379.86 + x * c + z * s, z: 72.92 - x * s + z * c, facing: bearing(dx * c + dz * s, -dx * s + dz * c), y, ...(scale ? { scale } : {}) };
};
/** a place on a front standing at (x, z) and turned by ry: u to the right, v out of the wall */
const NBF = (x: number, z: number, ry: number) => (u: number, v: number, y: number, scale?: number) => NB(x + u * Math.cos(ry) + v * Math.sin(ry), z - u * Math.sin(ry) + v * Math.cos(ry), ry, y, scale);
const PAVILIONS: Array<[number, number, number, number]> = [[77.2, 38.3, 0, 6.9], [-77.6, 38.3, 0, 6.9], [130.6, -7.6, 0, 6.7], [-77.2, -45.4, Math.PI, 6.7], [-130.4, -45.4, Math.PI, 6.7], [-130.6, 23.1, 0, 6.9]];
const rest = <T,>([first, ...also]: T[]) => ({ ...first, also });

/** gilded double eagle under the crown, wings spread low, over flags and garlands of bronze */
function doppeladler(s: Sculpt) {
  const b = 'bronzeGreen';
  s.tone = b;
  s.piece(() => {
    for (const e of SIDES) {
      festoon(s, [e * 0.3, 0.75, 0.25], [e * 3.7, 0.42, 0.1], 0.2, 0.36, b);
      banner(s, [e * 0.4, 0.35, -0.25], [e * 3.9, 1.05, -0.25], 0.65, 4 + e);
      s.tube([[e * 0.4, 0.5, -0.1], [e * 3.2, 1.35, -0.2]], 0.05, { k: 0.006 });
      s.ell([e * 1.05, 0.55, 0.32], [0.42, 0.5, 0.16], { k: 0.01, rz: e * 28 });
    }
    s.ell([0, 0.45, 0.3], [0.62, 0.5, 0.4], { k: 0.02 });
    blossoms(s, [0, 0.42, 0.55], 0.36, 14, 0.13, b);
  }, 0.055);
  s.at({ pos: [0, 0.75, 0.05], scale: 2.35 }, () => raptor(s, 0.05, { heads: 2, span: 1.62, rise: 0.32, m: 'gold' }));
  s.at({ pos: [0, 3.5, 0.22] }, () => s.piece(() => bowCrown(s, 0.46, undefined), 0.032));
}

/** winged genius in bronze raising a wreath on side sg */
function genie(s: Sculpt, sg: Side, m: string) {
  const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  const up = { hand: O(0.3, 1.98, 0.16), elbow: O(0.8, -0.4, 0.2) }, down = { hand: O(-0.42, 0.98, 0.16), elbow: O(-0.9, 0, -0.3) };
  const [l, r] = sg > 0 ? [up, down] : [down, up];
  s.tone = m;
  lady(s, 0.05, sg, { head: { yaw: sg * 22, pitch: -8 }, handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow, [sg > 0 ? 'fistL' : 'fistR']: true }, { fly: 0.8, seed: 4 }, ({ j }) => {
    const g = add(sg > 0 ? j.gripL : j.gripR, [0, 0.13, 0]);
    s.detail(() => {
      s.ring(g, 0.14, 0.022, [0, 0, 1], { k: 0.006 });
      for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; s.tube([add(g, [Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0]), add(g, [Math.cos(a + 0.35) * 0.185, Math.sin(a + 0.35) * 0.185, 0.015])], [0.026, 0.008], { k: 0.004 }); }
    }, 0.026);
    for (const e of SIDES) pinion(s, add(j.chest, [e * 0.08, 0.1, -0.13]), [e * 0.7, 0.95, -0.4], [e * 0.25, -1, -0.12], 0.92, 0.042);
  });
}

/** bronze group on a corner of the garden attic: woman with sword striding outward, victor with palm, armed companion, shield between them */
function attikagruppe(s: Sculpt, sg: Side) {
  const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  s.tone = 'bronzeGreen';
  s.piece(() => {
    s.ell(O(0.1, 1.3, 0.55), [0.75, 0.95, 0.22], { k: 0.01, rz: -sg * 12 });
    s.at({ pos: O(0.1, 0.78, 0.72), scale: 1.05, rz: -sg * 12 }, () => adler(s, 'bronzeGreen', 2));
    for (const [x, y, r] of [[-0.9, 0.3, 0.5], [0.2, 0.3, 0.55], [1.1, 0.25, 0.45]]) s.ell(O(x, y, 0.2), [r, r * 0.6, r * 0.8], { k: 0.08 });
    s.at({ pos: [0, 0, 0] }, () => banner(s, O(0.3, 0.6, -0.4), O(-0.5, 4.6, -0.5), 1.5, 5));
  }, 0.055);
  const pose = (a: { hand: V3; elbow: V3 }, b: { hand: V3; elbow: V3 }): HumanOpt => (sg > 0 ? { handL: a.hand, elbowL: a.elbow, handR: b.hand, elbowR: b.elbow } : { handR: a.hand, elbowR: a.elbow, handL: b.hand, elbowL: b.elbow });
  // sword held out low toward the outside
  s.at({ pos: O(1.55, 0, 0.35), ry: sg * 26, scale: 2.05 }, () => lady(s, 0.055, sg, { head: { yaw: sg * 30 }, lean: 6, ...pose({ hand: O(0.62, 1.12, 0.2), elbow: O(0.4, -1, -0.2) }, { hand: O(-0.36, 1.12, 0.32), elbow: O(-1, -0.3, 0) }), [sg > 0 ? 'fistL' : 'fistR']: true }, { fly: 0.7, seed: 5 }, ({ j }) => {
    const g = sg > 0 ? j.gripL : j.gripR;
    s.detail(() => {
      s.tube([g, add(g, O(0.62, 0.16, 0.1))], [0.028, 0.01], { k: 0.004 });
      s.tube([add(g, O(-0.02, 0.09, 0)), add(g, O(0.05, -0.09, 0))], 0.02, { k: 0.004 });
    }, 0.026);
  }));
  // tallest figure lifts a laurel branch
  s.at({ pos: O(-0.75, 0.35, 0), ry: sg * 8, scale: 2.3 }, () => lady(s, 0.058, sg > 0 ? -1 : 1, { hat: 'laurel', head: { yaw: sg * 24, pitch: -6 }, ...pose({ hand: O(0.32, 1.08, 0.34), elbow: O(0.9, -0.2, 0) }, { hand: O(-0.4, 1.9, 0.14), elbow: O(-0.9, -0.3, 0) }), [sg > 0 ? 'fistR' : 'fistL']: true }, { fly: 0.8, seed: 7 }, ({ j }) => {
    const g = sg > 0 ? j.gripR : j.gripL;
    s.detail(() => { for (let i = 0; i < 7; i++) s.tube([add(g, [0, i * 0.045, 0]), add(g, [(i % 2 ? 1 : -1) * 0.09, i * 0.045 + 0.08, 0.01])], [0.026, 0.008], { k: 0.006 }); s.tube([add(g, [0, -0.1, 0]), add(g, [0, 0.36, 0])], 0.014, { k: 0.004 }); }, 0.028);
  }));
  s.at({ pos: O(0.55, 0.3, -0.45), scale: 2.1 }, () => figure(s, 0.058, { dress: 'cuirass', hat: 'helmet', cloak: { hem: 0.3 }, headScale: 1.1, head: { yaw: sg * 30 }, ...pose({ hand: O(0.34, 1.5, 0.24), elbow: O(1, -0.3, 0) }, { hand: O(-0.3, 1.0, 0.2), elbow: O(-1, 0, 0) }) }, () => {}));
}

/** reclining woman in half dress leaning on a crowned shield; the shield stands on side sg */
function schildwache(s: Sculpt, sg: Side) {
  const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  s.piece(() => {
    s.ell(O(0.5, 0.78, 0.05), [0.52, 0.72, 0.24], { k: 0.01 });
    s.tube(oval(O(0.5, 0.8, 0.2), 0.46, 0.64, 0, 1, 32), 0.055, { k: 0.01 });
    s.at({ pos: O(0.5, 0.38, 0.27), scale: 0.86 }, () => adler(s, s.tone, 2));
    for (const e of SIDES) for (const y of [0.2, 1.36]) s.tube(curl(O(0.5 + e * 0.42, y, 0.14), 0.16, e * sg > 0 ? 0.5 : 0, (y > 1 ? -1 : 1) * e * sg), 0.05, { k: 0.01 });
    s.at({ pos: O(0.5, 1.46, 0.05) }, () => bowCrown(s, 0.34, undefined, s.tone));
  }, 0.032);
  const near = { hand: O(0.6, 0.74, 0.32), elbow: O(0.2, -1, 0) }, far = { hand: O(-0.42, 0.42, 0.34), elbow: O(-0.7, -0.1, -0.6) };
  const [l, r] = sg > 0 ? [near, far] : [far, near];
  s.at({ pos: O(-0.62, 0, 0.1), scale: 1.25 }, () => figure(s, 0.042, {
    female: true, hair: 'bun', headScale: 1.1, pelvis: [0, 0.2, 0], side: sg * 22, twist: -sg * 12, head: { yaw: -sg * 34 },
    footL: sg > 0 ? O(-0.72, 0.08, 0.4) : O(-0.95, 0.08, 0.22), footR: sg > 0 ? O(-0.95, 0.08, 0.22) : O(-0.72, 0.08, 0.4),
    kneeL: O(-0.2, 1, 0.5), kneeR: O(-0.2, 1, 0.5), handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow,
  }, () => s.detail(() => drape(s, flip(sg, [
    [[-0.66, 0.3, 0.12], [-0.36, 0.46, 0.14], [-0.05, 0.38, 0.15], [0.22, 0.34, 0.08]],
    [[-0.74, 0.2, 0.3], [-0.36, 0.3, 0.36], [-0.05, 0.22, 0.32], [0.26, 0.2, 0.24]],
    [[-0.8, 0.03, 0.38], [-0.36, 0.02, 0.46], [-0.05, 0.02, 0.4], [0.3, 0.02, 0.32]],
  ]), { folds: 9, amp: 0.045, top: 0.5, seed: 4, hem: 0.03, thick: 0.03 }), 0.034, 0.8)));
}

/** pediment of an end pavilion, 9 m wide and 2.3 m high in the middle: seated ruler, two resting figures, arms in the corners */
function giebel(s: Sculpt) {
  s.at({ pos: [0, 0.05, 0.05], scale: 1.18 }, () => sitting(s, 0.05, 1, { hat: 'crown', handL: [0.42, 1.06, 0.3], elbowL: [0.9, -0.3, -0.1], handR: [-0.42, 0.86, 0.28], elbowR: [-0.9, -0.2, -0.1] }));
  for (const e of SIDES) {
    s.at({ pos: [e * 1.35, 0.03, 0.1], scale: 1.12 }, () => resting(s, e));
    s.piece(() => {
      s.ell([e * 0.78, 0.55, 0.05], [0.3, 0.42, 0.12], { k: 0.01, rz: -e * 24 });
      gun(s, [e * 2.75, 0.2, 0.05], [e * 3.7, 0.24, 0.2], 0.11);
      s.drum([e * 2.85, 0.42, 0.05], [e * 2.85, 0.42, 0.16], 0.3, { k: 0.01 });
      s.tube([[e * 2.4, 0.1, 0.1], [e * 4.1, 0.34, 0.05]], 0.03, { k: 0.004 });
      for (let i = 0; i < 4; i++) s.ball([e * (3.55 + (i % 3) * 0.2), i === 3 ? 0.24 : 0.1, 0.2], 0.1, { k: 0.004 });
      acanthus(s, [[e * 3.6, 0.1, 0.08], [e * 4.1, 0.12, 0.1], [e * 4.7, 0.06, 0.06]], 0.16);
    }, 0.036);
  }
}

/** arms hung on ribbons between the columns: helmet, cuirass, shield and leaves, 3.2 m high */
function waffengehaenge(s: Sculpt) {
  s.piece(() => {
    for (const e of SIDES) {
      const rb = spline([[0, 3.2, 0.05], [e * 0.32, 3.02, 0.08], [e * 0.22, 2.75, 0.06], [e * 0.42, 2.5, 0.05]], 5);
      s.tube(rb, 0.055, { k: 0.006, squash: [[0, 0, 1], 0.55] });
      s.tube([[e * 0.55, 0.45, 0.03], [-e * 0.5, 2.55, 0.05]], 0.03, { k: 0.004 });
      acanthus(s, [[e * 0.1, 1.0, 0.05], [e * 0.4, 1.25, 0.08], [e * 0.56, 1.65, 0.05]], 0.17);
      acanthus(s, [[e * 0.08, 0.95, 0.05], [e * 0.34, 0.75, 0.08], [e * 0.4, 0.35, 0.05]], 0.15);
    }
    s.drum([0, 0.72, 0.04], [0, 0.72, 0.16], 0.34, { k: 0.01 });
    s.ring([0, 0.72, 0.16], 0.3, 0.035, [0, 0, 1], { k: 0.006 });
  }, 0.018);
  s.at({ pos: [0, 0.7, 0.06], scale: 0.62 }, () => kuerass(s));
  s.at({ pos: [0, 0, 0.1] }, () => s.piece(() => mascaron(s, [0, 0.72, 0.08], 0.16), 0.02));
}

/** two children leaning on an oval shield over a window gable, 3.6 m wide */
function fensterkrone(s: Sculpt) {
  s.piece(() => {
    s.ell([0, 0.62, 0.15], [0.44, 0.62, 0.18], { k: 0.01 });
    s.tube(oval([0, 0.64, 0.27], 0.4, 0.56, 0, 1, 28), 0.045, { k: 0.008 });
    for (const e of SIDES) {
      s.tube(curl([e * 0.34, 1.16, 0.2], 0.15, e > 0 ? 0.5 : 0, -e), 0.045, { k: 0.01 });
      festoon(s, [e * 0.5, 0.3, 0.18], [e * 1.9, -0.1, 0.14], 0.22, 0.13);
    }
    s.at({ pos: [0, 1.22, 0.14] }, () => bowCrown(s, 0.24, undefined, s.tone));
  }, 0.028);
  for (const e of SIDES) s.at({ pos: [e * 1.05, 0.02, 0.18], scale: 0.72 }, () => s.piece(() => human(s, {
    child: true, dress: 'nude', hair: 'curly', pelvis: [0, 0.3, 0], side: -e * 22, head: { yaw: -e * 40 }, footL: e > 0 ? [0.62, -0.02, 0.0] : [-0.3, -0.1, 0.3], footR: e > 0 ? [0.3, -0.1, 0.3] : [-0.62, -0.02, 0.0],
    kneeL: e > 0 ? [0.5, 0.9, 0.1] : [-0.3, 0.9, 1], kneeR: e > 0 ? [0.3, 0.9, 1] : [-0.5, 0.9, 0.1], handL: e > 0 ? [0.42, 0.5, 0.3] : [0.6, 0.95, 0.15], handR: e > 0 ? [-0.6, 0.95, 0.15] : [-0.42, 0.5, 0.3],
  }), 0.026));
}

const HALL_BAYS = [-95.3, -89.75, -82.25, -74.75, -67.25, -59.75, -52.25, -45.4].flatMap((z, i, all) => (i ? [(all[i - 1] + z) / 2] : []));

/** nude child, seen from the front, leaning toward side e; 1.05 m */
const kind = (s: Sculpt, e: Side, o: HumanOpt = {}) => figure(s, 0.028 * s.scale, {
  child: true, dress: 'nude', hair: 'curly', side: e * 10, head: { yaw: e * 34 }, footL: [0.12, 0.05, 0.1], footR: [-0.1, 0.05, 0],
  handL: e > 0 ? [0.44, 0.92, 0.16] : [0.3, 0.5, 0.2], handR: e > 0 ? [-0.3, 0.5, 0.2] : [-0.44, 0.92, 0.16], ...o,
}, () => {});
/** cartouche with garlands between two children, 3.2 x 1.55 m */
function hallenrelief(s: Sculpt) {
  s.piece(() => {
    s.ell([0, 0.78, 0], [0.62, 0.52, 0.12], { k: 0.01 });
    s.tube(oval([0, 0.78, 0.08], 0.62, 0.52, 0, 1, 36), 0.06, { k: 0.01 });
    for (const e of SIDES) {
      for (const y of [0.3, 1.26]) s.tube(curl([e * 0.52, y, 0.06], 0.15, e > 0 ? 0.5 : 0, (y > 1 ? -1 : 1) * e), 0.045, { k: 0.01 });
      festoon(s, [e * 0.72, 1.18, 0.04], [e * 1.55, 1.3, 0.02], 0.24, 0.11);
    }
    mascaron(s, [0, 0.8, 0.1], 0.2);
  }, 0.024);
  for (const e of SIDES) s.at({ pos: [e * 1.18, 0.02, 0.04], scale: 1.16 }, () => kind(s, -e as Side));
}
/** five children with garlands, 2.8 x 1.6 m */
function puttenfries(s: Sculpt) {
  for (let i = -2; i <= 2; i++) s.at({ pos: [i * 0.58, i % 2 ? 0.1 : 0.02, i % 2 ? -0.02 : 0.05], scale: 1.22 }, () => {
    const e = i % 2 ? 1 : -1;
    kind(s, e, { hair: 'wavy', side: e * 6, handL: [0.21, 0.64, 0.24], handR: [-0.21, 0.64, 0.24], elbowL: [1, -0.2, -0.5], elbowR: [-1, -0.2, -0.5], footL: i % 2 ? [0.12, 0.05, 0.1] : [0.17, 0.1, 0.18], footR: [-0.09, 0.05, 0] });
    s.piece(() => festoon(s, [-0.22, 0.62, 0.27], [0.22, 0.62, 0.27], 0.17, 0.075), 0.02);
  });
}
/** woman 3.1 m tall at the corner, a griffin seated on side -sg */
function greif(s: Sculpt, sg: Side) {
  const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  const rest = { hand: O(-0.42, 1.0, 0.14), elbow: O(-0.9, 0, -0.3) }, up = { hand: O(0.4, 1.34, 0.24), elbow: O(0.9, -0.4, 0) };
  const [l, r] = sg > 0 ? [up, rest] : [rest, up];
  s.at({ scale: 1.72 }, () => lady(s, 0.045, sg, { head: { yaw: sg * 24 }, handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow }, { fly: 0.4, seed: 5 }));
  s.at({ pos: O(-1.45, 0, 0) }, () => {
    s.piece(() => {
      // lion's haunches, breast and forelegs
      s.tube([O(-0.62, 0.42, 0), O(-0.2, 0.55, 0), O(0.18, 0.95, 0)], [0.4, 0.38, 0.33], { k: 0.08 });
      for (const z of [-0.24, 0.24]) {
        s.ell(O(-0.56, 0.36, z), [0.4, 0.36, 0.2], { k: 0.06 });
        s.tube([O(-0.5, 0.12, z * 1.2), O(-0.05, 0.09, z * 1.3)], [0.12, 0.1], { k: 0.03 });
        s.tube([O(0.26, 0.9, z * 0.8), O(0.36, 0.45, z * 0.9), O(0.4, 0.1, z * 0.9), O(0.56, 0.07, z * 0.9)], [0.16, 0.11, 0.09, 0.1], { k: 0.04 });
      }
      s.tube([O(-0.95, 0.3, 0), O(-1.25, 0.5, 0.1), O(-1.1, 0.85, 0.1), O(-1.3, 1.1, 0.05)], [0.07, 0.055, 0.05, 0.1], { k: 0.02 });
      // eagle's neck and head
      s.tube([O(0.16, 1.0, 0), O(0.24, 1.35, 0), O(0.34, 1.58, 0)], [0.31, 0.21, 0.17], { k: 0.05, bump: { size: 0.09, amp: 0.016, long: 1.6 } });
      s.ell(O(0.4, 1.64, 0), [0.2, 0.16, 0.15], { k: 0.03 });
      s.tube([O(0.54, 1.66, 0), O(0.7, 1.64, 0), O(0.74, 1.5, 0)], [0.09, 0.06, 0.012], { k: 0.015 });
      for (const z of SIDES) { s.tube([O(0.3, 1.76, z * 0.1), O(0.2, 1.98, z * 0.13)], [0.06, 0.012], { k: 0.02 }); s.ball(O(0.49, 1.68, z * 0.12), 0.03, { k: 0.004 }); }
    }, 0.04);
    s.piece(() => { for (const z of SIDES) pinion(s, O(0.02, 1.05, z * 0.26), O(-0.55, 1, z * 0.3), O(-1, -0.45, 0), 1.35, 0.034); }, 0.04);
  });
}
/** crowned cartouche, children beside it, garlands falling along the attic; 9 m wide, 3.4 m high */
function hallenkrone(s: Sculpt) {
  s.piece(() => {
    s.ell([0, 1.1, 0.05], [0.86, 1.05, 0.3], { k: 0.01 });
    s.tube(oval([0, 1.12, 0.24], 0.8, 0.98, 0, 1, 40), 0.09, { k: 0.01 });
    s.at({ pos: [0, 0.45, 0.3], scale: 1.3 }, () => adler(s, s.tone, 2));
    for (const e of SIDES) {
      for (const y of [0.2, 1.98]) s.tube(curl([e * 0.78, y, 0.18], 0.27, e > 0 ? 0.5 : 0, (y > 1 ? -1 : 1) * e), 0.085, { k: 0.02 });
      festoon(s, [e * 1.9, 0.35, 0.3], [e * 4.4, -0.2, 0.3], 0.5, 0.3);
      acanthus(s, [[e * 0.8, 0.12, 0.2], [e * 1.6, 0.3, 0.12], [e * 2.4, 0.16, 0.14], [e * 3.0, -0.05, 0.16]], 0.3);
    }
  }, 0.045);
  s.at({ pos: [0, 2.12, 0.1] }, () => s.piece(() => bowCrown(s, 0.55, undefined, s.tone), 0.036));
  for (const e of SIDES) s.at({ pos: [e * 1.6, 0, 0.18], scale: 1.75 }, () => kind(s, -e as Side, {
    side: -e * 15, lean: 5, footL: e > 0 ? [0.3, 0.05, -0.04] : [0.06, 0.05, 0.1], footR: e > 0 ? [-0.06, 0.05, 0.1] : [-0.3, 0.05, -0.04],
  }));
}

// ---- Palmenhaus, x along the front, z toward the garden, heights from the foot of the house
const PH = (x: number, z: number, y: number, facing = bearing(-0.77945, 0.62648), scale?: number) => ({ x: -224.59 + x * 0.62648 - z * 0.77945, z: 127.42 + x * 0.77945 + z * 0.62648, y: y + 3.17, facing, ...(scale ? { scale } : {}) });

/** rope of leaves and fruit along a line, r thick, thinner at its ends */
function kette(s: Sculpt, line: V3[], r: number, m?: string) {
  const p = spline(line, 6);
  const w = (i: number) => r * (0.6 + 0.4 * Math.sin((i / (p.length - 1)) * Math.PI));
  s.tube(p, p.map((_, i) => w(i) * 0.7), { m, k: 0.01 });
  p.forEach((c, i) => {
    const d = norm(sub(p[Math.min(i + 1, p.length - 1)], p[Math.max(i - 1, 0)]));
    const a = norm(cross(d, Math.abs(d[2]) > 0.8 ? [1, 0, 0] : [0, 0, 1])), b = cross(d, a);
    for (let k = 0; k < 6; k++) {
      const h = (k / 6 + (i % 2) / 12) * TAU, q = add(mul(a, Math.cos(h)), mul(b, Math.sin(h)));
      if ((i + k) % 3) s.tube([add(c, mul(q, w(i) * 0.5)), add(c, add(mul(q, w(i) * 0.95), mul(d, w(i) * 0.5))), add(c, add(mul(q, w(i) * 0.9), mul(d, w(i) * 1.1)))], [w(i) * 0.2, w(i) * 0.3, w(i) * 0.08], { m, k: 0.004 });
      else s.ball(add(c, mul(q, w(i) * 0.85)), w(i) * 0.36, { m, k: 0.004 });
    }
  });
}

/** woman nude to the hips with a garland that runs over the attic block at side sg and down to her feet */
function girlandentraegerin(s: Sculpt, sg: Side) {
  const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  const out = { hand: O(0.42, 1.86, 0.02), elbow: O(1, -0.1, 0.2) }, inn = { hand: O(-0.4, 1.12, 0.2), elbow: O(-0.9, -0.3, -0.3) };
  const [l, r] = sg > 0 ? [out, inn] : [inn, out];
  lady(s, 0.042, sg, { hair: 'long', head: { yaw: -sg * 14, pitch: 12, tilt: -sg * 8 }, side: sg * 10, handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow }, { bare: true, fly: 0.45, seed: 4 });
  s.piece(() => {
    kette(s, [O(-0.34, 1.12, 0.22), O(-0.52, 0.86, 0.18), O(-0.46, 0.5, 0.22), O(-0.5, 0.24, 0.24), O(-0.4, 0.08, 0.3)], 0.15);
    kette(s, [O(0.14, 1.8, -0.12), O(0.42, 1.92, 0), O(0.72, 1.84, -0.22), O(1.05, 1.74, -0.4), O(1.35, 1.72, -0.5)], 0.14);
  }, 0.03);
}

/** robed woman on the pylon under a palm branch bent to a circle, a boy with flowers at side -sg */
function palmengruppe(s: Sculpt, sg: Side) {
  const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  const out = { hand: O(0.22, 1.5, 0.02), elbow: O(1, 0.3, 0.2) }, inn = { hand: O(-0.34, 0.86, 0.22), elbow: O(-0.8, -0.6, 0) };
  const [l, r] = sg > 0 ? [out, inn] : [inn, out];
  sitting(s, 0.045, sg, { hair: 'wavy', head: { yaw: -sg * 12, pitch: 14 }, handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow }, ({ s: k }) => {
    // the gown falls over the block
    k.detail(() => drape(k, [
      [[-0.3, 0.42, 0.2], [-0.1, 0.42, 0.32], [0.1, 0.42, 0.32], [0.3, 0.42, 0.18]],
      [[-0.33, 0.1, 0.24], [-0.1, 0.1, 0.36], [0.1, 0.1, 0.36], [0.33, 0.1, 0.22]],
      [[-0.36, -0.28, 0.2], [-0.12, -0.34, 0.3], [0.1, -0.26, 0.3], [0.34, -0.2, 0.18]],
    ], { folds: 13, amp: 0.04, top: 0.5, seed: 7, hem: 0.03, thick: 0.03 }), 0.034, 0.8);
  });
  s.piece(() => {
    const n = 30;
    const at = (i: number): V3 => { const a = (-0.14 + (0.8 * i) / n) * TAU; return O(Math.cos(a) * 0.44 + 0.02, 1.36 + Math.sin(a) * 0.46, -0.12); };
    s.tube(Array.from({ length: n + 1 }, (_, i) => at(i)), Array.from({ length: n + 1 }, (_, i) => 0.03 - (0.014 * i) / n), { k: 0.006 });
    for (let i = 0; i < n; i++) {
      const c = at(i), t = norm(sub(at(i + 1), c)), o = norm(sub(c, O(0.02, 1.36, -0.12)));
      for (const e of SIDES) {
        const d = add(mul(t, 0.8), mul(o, 0.6 * e));
        s.tube([c, add(c, add(mul(d, 0.075), [0, 0, 0.012])), add(c, mul(d, 0.15))], [0.018, 0.026, 0.006], { k: 0.003, squash: [[0, 0, 1], 0.5] });
      }
    }
    kette(s, [O(-0.42, 0.62, 0.24), O(-0.5, 0.3, 0.3), O(-0.46, -0.05, 0.3), O(-0.52, -0.4, 0.26)], 0.11);
  }, 0.026);
  s.at({ pos: O(-0.48, 0.28, 0.04), ry: sg * 34, scale: 0.72 }, () => putto(s, {
    wings: false, head: { yaw: sg * 24, pitch: 6 }, handL: [0.22, 0.8, 0.26], handR: [-0.22, 0.8, 0.26], footL: [0.12, 0.05, 0.1], footR: [-0.12, 0.05, 0],
  }));
}

/** eagle with spread wings over flags, arms and oak leaves */
function toradler(s: Sculpt) {
  s.piece(() => {
    for (const e of SIDES) {
      banner(s, [e * 0.3, 0.2, 0.1], [e * 1.65, 1.0, 0.05], 0.62, 4 + e);
      s.tube([[e * 0.2, 0.3, 0.2], [e * 1.75, 0.62, 0.22]], 0.045, { k: 0.006 });
      s.tube([[e * 0.2, 0.25, -0.2], [e * 1.6, 0.95, -0.25]], 0.045, { k: 0.006 });
      gun(s, [e * 0.3, 0.16, 0.25], [e * 1.35, 0.24, 0.42], 0.11);
      kette(s, [[e * 0.2, 0.4, 0.34], [e * 0.7, 0.2, 0.42], [e * 1.3, 0.14, 0.34], [e * 1.75, 0.12, 0.2]], 0.17);
    }
    s.ell([0, 0.3, 0.1], [0.5, 0.34, 0.36], { k: 0.03 });
    mascaron(s, [0, 0.36, 0.42], 0.2);
  }, 0.036);
  s.at({ pos: [0, 0.52, 0], scale: 1.75 }, () => raptor(s, 0.036, { turn: 50, span: 1.12, rise: 0.02 }));
}

/** colossal head before a slab, 0.95 m high */
function steinkopf(s: Sculpt, hair: string) {
  s.block([0, 0.52, -0.02], [0.72, 1.04, 0.14], 'sandstone');
  s.at({ pos: [0, 0.6, 0.36], scale: 3.7 }, () => s.piece(() => {
    s.limb([0, -0.02, -0.03], [0, -0.13, -0.06], 0.062, 0.058, { k: 0.02 });
    const H = (x: number, y: number, z: number): V3 => [x, y, z], B: [V3, V3, V3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    sculptHead(s, H, B, 1, s.tone, { fem: false, child: false, age: 0.4, shout: false, ears: true, traits: { jaw: 1.25, chin: 1.2, brow: 1.4, frown: 0.5, hollow: 0.5, hook: 0.4 } });
    sculptHair(s, H, B, 1, s.tone, hair, undefined, false, {});
  }, 0.0095));
}

/** winged genius and a woman leaning on the tablets of the archive */
function archivgenien(s: Sculpt) {
  s.piece(() => {
    for (const [x, h] of [[-0.42, 1.5], [-0.14, 1.75], [0.14, 1.7], [0.42, 1.45]]) s.slab([x, h / 2, -0.2], [0.26, h, 0.22], 0.05, { k: 0.008 });
    s.ell([0, 0.62, 0], [0.42, 0.56, 0.16], { k: 0.01 });
    s.tube(oval([0, 0.62, 0.08], 0.44, 0.58, 0, 1, 30), 0.05, { k: 0.01 });
    for (const e of SIDES) {
      s.tube(curl([e * 0.5, 1.18, 0.04], 0.18, e > 0 ? 0.6 : 0.9, e), 0.05, { k: 0.01 });
      acanthus(s, [[e * 0.4, 0.05, 0.1], [e * 0.9, -0.12, 0.2], [e * 1.5, -0.3, 0.2], [e * 1.95, -0.62, 0.16]], 0.26);
    }
    kette(s, [[-1.25, -0.12, 0.34], [-0.6, -0.18, 0.46], [0, -0.06, 0.4], [0.6, -0.18, 0.46], [1.25, -0.12, 0.34]], 0.17);
  }, 0.036);
  for (const e of SIDES) s.at({ pos: [e * 1.02, -0.42 + (e < 0 ? 0.16 : 0), -0.02], ry: -e * 14, scale: 1.42 }, () => {
    const O = (x: number, y: number, z: number): V3 => [e * x, y, z];
    const inn = { hand: O(-0.42, 1.12, 0.14), elbow: O(-0.6, -0.8, 0) }, out = { hand: O(0.26, 0.76, 0.26), elbow: O(1, -0.2, -0.2) };
    const [l, r] = e > 0 ? [out, inn] : [inn, out];
    sitting(s, 0.045, e, { hair: 'curly', head: { yaw: -e * 26, pitch: 6 }, handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow }, ({ j }) => {
      if (e < 0) for (const q of SIDES) pinion(s, add(j.chest, [q * 0.09, 0.1, -0.13]), [q * 0.75, 1, -0.3], [q * 0.8, -0.7, -0.2], 0.95, 0.034);
    });
  });
}

// ---- Winterpalais: u from the east end of the front
const WP = front(250.78, 68.11, 0.33232, -0.94317);
const WP_FACING = bearing(0.33232, -0.94317);
const WP_AXES = [12.35, 31, 50.525];
/** panel on a pier of portal i, side e */
const wpPier = (i: number, e: Side) => ({ ...WP(WP_AXES[i] + e * 2.5, 0.5), y: 1.32, facing: WP_FACING });
/** clouds above and rocks below a relief 1 m wide and 2.4 m high */
const reliefGround = (s: Sculpt) => s.piece(() => {
  for (let i = 0; i < 14; i++) {
    const [u, v] = [Math.sin(i * 12.9) * 0.5, Math.sin(i * 7.3)];
    s.slab([(i / 13 - 0.5) * 0.84, 0.0 + 0.03 * v, 0.05 + 0.04 * u], [0.13 + 0.05 * v, 0.1 + 0.05 * u, 0.12], 0.012, { k: 0.012, rz: 28 * v, rx: 20 * u, ry: 40 * u });
  }
  for (const [x, y, w] of [[-0.24, 2.1, 0.2], [-0.06, 2.17, 0.26], [0.2, 2.12, 0.2], [0.14, 2.24, 0.24], [-0.26, 2.25, 0.14]])
    s.tube([[x - w, y - 0.02, -0.01], [x - w * 0.5, y + 0.025, 0.01], [x, y, 0.02], [x + w * 0.45, y + 0.035, 0.01], [x + w, y, -0.01]], [0.008, 0.032, 0.024, 0.034, 0.008], { k: 0.02, squash: [[0, 0, 1], 0.6] });
}, 0.026);
/** Hercules lifting Antaeus off the ground */
function ringer(s: Sculpt) {
  reliefGround(s);
  s.at({ pos: [-0.06, 0.08, 0.02], ry: 38 }, () => {
    figure(s, 0.028, { dress: 'nude', muscle: 1.6, girth: 1.12, beard: 'curly', hair: 'curly', lean: -10, footL: [0.24, 0.07, 0.14], footR: [-0.2, 0.07, -0.12], handL: [0.1, 1.2, 0.42], handR: [-0.1, 1.12, 0.42], elbowL: [1, -0.2, 0], elbowR: [-1, -0.2, 0], head: { pitch: -8 } }, () => {});
    s.at({ pos: [0, 0.42, 0.34], ry: 180 }, () => figure(s, 0.028, { dress: 'nude', muscle: 1.3, lean: 22, hair: 'short', footL: [0.24, 0.24, -0.22], footR: [-0.2, 0.1, 0.02], kneeL: [0.3, 0, 1], kneeR: [-0.3, 0, 1], handL: [0.34, 1.5, 0.32], handR: [-0.5, 1.75, 0.1], head: { pitch: -24, yaw: 20 } }, () => {}));
  });
}
/** Aeneas with his father on his shoulder */
function traeger(s: Sculpt) {
  reliefGround(s);
  s.at({ pos: [0.04, 0.08, 0.02], ry: -30 }, () => {
    figure(s, 0.028, { dress: 'cuirass', hat: 'helmet', lean: 8, footL: [0.12, 0.07, 0.22], footR: [-0.14, 0.07, -0.2], handL: [0.28, 1.42, 0.24], handR: [-0.1, 1.3, 0.3], elbowL: [1, -0.4, 0], elbowR: [-1, -0.4, 0], head: { yaw: -24 } }, () => {});
    s.at({ pos: [0.14, 0.92, -0.02], ry: 30, scale: 0.88 }, () => figure(s, 0.028, { dress: 'nude', beard: 'long', hair: 'balding', pelvis: [0, 0.52, 0], lean: 20, footL: [0.14, 0.02, 0.3], footR: [-0.12, 0.05, 0.34], kneeL: [0.2, 0.6, 1], kneeR: [-0.2, 0.6, 1], handL: [0.3, 0.7, 0.3], handR: [-0.24, 0.66, 0.3], head: { pitch: 14 } }, () => s.detail(() => drape(s, [
      [[-0.22, 0.66, -0.06], [-0.1, 0.68, 0.1], [0.1, 0.68, 0.1], [0.22, 0.66, -0.06]],
      [[-0.28, 0.5, 0.1], [-0.12, 0.56, 0.32], [0.1, 0.54, 0.32], [0.28, 0.5, 0.1]],
      [[-0.3, 0.26, 0.14], [-0.14, 0.24, 0.42], [0.1, 0.2, 0.4], [0.3, 0.28, 0.12]],
    ], { folds: 9, amp: 0.035, top: 0.6, seed: 4, hem: 0.03 }), 0.022, 0.8)));
  });
}
// Hubertl, Commons 6248--2. The raised hand and the child at her skirt distinguish
// this pendant from the book-bearing figure around the corner on the garden side.
function mother(s: Sculpt) {
  lady(s, 0.03, 1, {
    head: { yaw: 21, tilt: 13, pitch: 9 }, hat: 'laurel', fineHands: true,
    handR: [0.092, 1.19, 0.296], elbowR: [-1, -0.25, 1.5],
    handL: [0.253, 1.49, 0.198], elbowL: [0.21, -1, 0.69],
    palmL: { palm: [-1, 0, 0], dir: [0, 1, 0.16], curl: 0.46 },
  }, { seed: 8 });
  s.at({ pos: [-0.31, 0.01, 0.11], ry: 65, scale: 0.57 }, () => putto(s, {
    wings: false, head: { pitch: -37, yaw: 17 }, lean: -12,
    handL: [0.11, 0.82, 0.29], handR: [-0.18, 0.65, 0.28],
    footL: [0.12, 0.05, 0.13], footR: [-0.12, 0.05, -0.04],
  }));
}

function scroll(s: Sculpt, at: V3, axis: V3, half: number) {
  const along = (a: number) => add(at, mul(axis, a));
  s.drum(along(-half), along(half), 0.026, { k: 0.002 });
  for (const e of SIDES) s.ring(along(e * half), 0.021, 0.006, axis, { k: 0.002 });
}

// Commons, Weltmuseum Wien.jpg, pavilion at the Ring end. Stretch the veil from the
// raised shoulder over the arm and let its edge fall clear of the body.
function veiled(s: Sculpt) {
  lady(s, 0.031, -1, {
    hat: 'hood', hair: 'long', head: { pitch: 15, yaw: 12 }, fineHands: true,
    handR: [-0.08, 1.27, 0.24], elbowR: [-1, -0.5, 0],
    handL: [0.54, 1.1, 0.16], elbowL: [0.7, -1, -0.3],
  }, { seed: 13 }, ({ j }) => {
    const p = j.gripL;
    s.detail(() => drape(s, [
      [[0.05, 1.55, -0.08], [0.2, 1.47, 0.05], lerp(j.shoulderL, p, 0.6), p],
      [[0, 1.19, -0.12], [0.22, 1.17, -0.07], [0.35, 1, 0], [0.41, 0.92, 0.09]],
      [[0, 0.52, -0.14], [0.22, 0.45, -0.07], [0.32, 0.63, 0], [0.37, 0.74, 0.04]],
    ], { folds: 5, amp: 0.036, seed: 10, hem: 0.018 }), 0.021);
  });
}

function openPalm(s: Sculpt) {
  lady(s, 0.032, 1, {
    hair: 'curly', head: { yaw: 24, pitch: -12 }, twist: 9, fineHands: true,
    handR: [-0.255, 1.13, 0.19], elbowR: [-1, -0.4, -0.6],
    handL: [0.385, 1.15, 0.25], elbowL: [1, -1, -0.3],
    palmL: { palm: [0, 1, 0], dir: [1, 0.27, 0.15], curl: 0.22 },
  }, { seed: 11 });
}

// Commons, Neue Burg vor Burggarten – Hofburg – Wien – 04.
// The hooded reader holds the opened volume to her left, the roll to her right.
function reader(s: Sculpt) {
  const axis = norm([-0.68, 0.48, 0.58]);
  lady(s, 0.031, 1, {
    hat: 'hood', hair: 'wavy', head: { yaw: 19, pitch: 19 }, fineHands: true,
    handR: [-0.325, 1.16, 0.185], elbowR: [-1, -1, -0.5], holdR: axis, gripRadius: 0.026,
    handL: [0.32, 1.17, 0.28], elbowL: [1, -1, -0.4],
    palmL: { palm: [0, 1, 0], dir: [0, 0, 1], curl: 0.22 },
  }, { seed: 15 }, ({ j }) => s.detail(() => {
    scroll(s, j.gripR, axis, 0.106);
    for (const e of SIDES) {
      const center = add(j.gripL, [e * 0.088, 0.041, 0]);
      s.slab(center, [0.19, 0.026, 0.252], 0.008, { rx: -17, rz: e * 13, k: 0.003 });
      s.slab(add(center, [0, 0.019, -0.005]), [0.17, 0.024, 0.238], 0.007, { rx: -17, rz: e * 13, k: 0.003 });
    }
  }, 0.009));
}

function longRoll(s: Sculpt) {
  const axis = norm([0.08, -1, 0.16]);
  lady(s, 0.032, -1, {
    hair: 'long', head: { yaw: -14, pitch: -8 }, twist: -7, fineHands: true,
    handR: [-0.28, 0.91, 0.19], holdR: axis, gripRadius: 0.026, elbowR: [-0.8, -0.1, -1],
    handL: [0.105, 1.065, 0.236], elbowL: [0.75, -1, -0.5],
  }, { seed: 16 }, ({ j }) => s.detail(() => scroll(s, add(j.gripR, mul(axis, 0.104)), axis, 0.176), 0.009));
}

// The Burghauptmannschaft's post-restoration photograph of the Burggarten
// front shows a pair of figures in narrow panels. The left one's legs cross,
// the other lifts an arm over her head. Carve the folds directly in the wall.
function gardenPanel(west: boolean, side: Side): Fixture['build'] {
  return (s) => {
    const raised = west ? side < 0 : side > 0;
    const hip = west ? 0.018 * side : raised ? -0.064 : 0.055;
    const knee = west ? 0.042 * side : raised ? 0.095 : -0.075;
    const head: V3 = [raised ? -0.055 : 0.04, 1.62, 0.016];
    const folds = { squash: [[0, 0, 1] as V3, 0.49] as [V3, number], k: 0.022 };
    s.piece(() => {
      s.limb([hip, 0.9, 0], [0, 1.36, 0], 0.159, 0.183, folds);
      s.limb([0, 1.4, 0], head, 0.084, 0.059, folds);
      s.ell([hip, 0.92, 0], [0.222, 0.25, 0.077]);
      for (const e of SIDES) {
        const shoulder: V3 = [e * 0.148, 1.396, 0.01];
        const elbow: V3 = raised ? (e < 0 ? [-0.31, 1.61, 0.02] : [0.27, 1.18, 0.02])
          : (e < 0 ? [-0.29, 1.36, 0.02] : [0.239, 1.13, 0.02]);
        const hand: V3 = raised ? (e < 0 ? [-0.04, 1.83, 0.04] : [0.344, 1.004, 0.04])
          : (e < 0 ? [-0.174, 1.555, 0.05] : [-0.044, 1.043, 0.1]);
        if (west) {
          elbow[0] *= 0.88;
          hand[0] += e * 0.068;
          hand[1] -= 0.12;
          if (raised && e < 0) { elbow[1] = 1.32; hand[0] = -0.35; hand[1] = 1.54; }
          if (!raised && e > 0) { hand[0] = 0.287; hand[1] = 0.892; }
        }
        s.limb(shoulder, elbow, 0.073, 0.046, folds);
        s.limb(elbow, hand, 0.049, 0.029, folds);
        const dir = norm(sub(hand, elbow));
        const across: V3 = [-dir[1], dir[0], 0];
        const at = (u: number, v: number) => add(hand, add(mul(dir, u), mul(across, v)));
        s.detail(() => {
          s.limb(at(-0.024, 0), at(0.058, 0), 0.027, 0.034, { squash: [[0, 0, 1], 0.65] });
          s.limb(at(0.018, e * 0.023), at(0.068, e * 0.052), 0.016, 0.011, { k: 0.007 });
          for (let f = 0; f < 4; f++) {
            const v = (f - 1.5) * 0.017;
            const tip = at(0.134 - 0.013 * Math.abs(f - 1.2), 1.25 * v);
            tip[2] -= 0.018;
            s.limb(at(0.054, v), tip, 0.011, 0.008, { k: 0.002 });
          }
        }, 0.006);
        const joint: V3 = [knee + e * 0.081, 0.513, 0.019];
        const ankle: V3 = [0.024 + e * (raised ? 0.085 : -0.058), 0.13 + (e * side > 0 ? 0.046 : 0), 0.022];
        s.limb([hip + e * 0.095, 0.905, 0], joint, 0.122, 0.075, folds);
        s.limb(joint, ankle, 0.081, 0.041, folds);
        s.limb(ankle, add(ankle, [e * 0.095, -0.073, 0]), 0.045, 0.031, folds);
      }
      const turn = west ? -side : side;
      const row = (x: number, y: number, w: number, fall: number, depth: number): V3[] =>
        Array.from({ length: 7 }, (_, i) => {
          const u = (i - 3) / 3;
          return [x + w * u, y + fall * u * turn - (1 - u * u) * 0.081, depth - u * u * 0.08];
        });
      s.detail(() => drape(s, [
        row(0, 1.44, 0.159, -0.098, 0.081), row(0, 1.23, 0.153, 0.07, 0.087),
        row(hip, 0.972, 0.225, -0.09, 0.109), row(hip, 0.805, 0.23, -0.085, 0.106),
        row(knee, 0.578, 0.217, 0.12, 0.078),
        row(-turn * 0.056, raised ? 0.216 : 0.427, 0.195, 0.124, 0.06),
      ], { folds: west ? 6 : 7, amp: 0.033, seed: (west ? 32 : 21) + side, drift: turn * 1.35, hem: 0.015, thick: 0.034, clear: false }), 0.012);
    }, 0.014);
    s.at({ pos: head, ry: side * (west ? 39 : -32), rz: raised ? 13 : -11 }, () => s.piece(() => {
      const H = (x: number, y: number, z: number): V3 => [x, y, z], B: [V3, V3, V3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      sculptHead(s, H, B, 1, s.tone, { fem: true, child: false, age: 0.2, shout: false, ears: true });
      sculptHair(s, H, B, 1, s.tone, west ? 'wavy' : raised ? 'bun' : 'curly', undefined, false, {});
    }, 0.009));
  };
}

// No clear photograph of the small court pavilion. Retain two draped studies.
function mantle(s: Sculpt) {
  lady(s, 0.032, 1, {
    hair: 'bob', head: { yaw: 28, tilt: 8 }, handL: [-0.094, 1.33, 0.293], handR: [-0.21, 1.08, 0.17],
    elbowL: [1, -1, 1.2], elbowR: [-0.9, -0.4, -0.4], twist: 6, fineHands: true,
  }, { seed: 27, fly: 0.52 });
}

function cup(s: Sculpt) {
  lady(s, 0.032, -1, {
    hair: 'bun', hat: 'laurel', head: { yaw: -14, pitch: 23 }, handR: [-0.08, 1.18, 0.32], holdR: [0, 1, 0], handL: [0.255, 1.02, 0.17],
    elbowL: [0.9, -0.4, -0.4], elbowR: [-0.9, -0.4, -0.4], twist: 10, fineHands: true, gripRadius: 0.021,
  }, { seed: 28 }, ({ j }) => s.detail(() => {
    const p = j.gripR;
    s.drum(add(p, [0, -0.082, 0]), add(p, [0, 0.078, 0]), 0.021);
    s.ell(add(p, [0, -0.084, 0]), [0.062, 0.016, 0.062]);
    s.ell(add(p, [0, 0.104, 0]), [0.092, 0.056, 0.092]);
    s.ring(add(p, [0, 0.133, 0]), 0.081, 0.012, [0, 1, 0]);
  }, 0.011));
}

function pavilionFigures(): Fixture[] {
  const pair = (i: number, side: Side, about: string, build: Fixture['build']): Fixture => {
    const [x, z, ry, h] = PAVILIONS[i];
    const id = 'neueburg-nische-' + (side < 0 ? 'l' : 'r') + (i === 3 ? '' : '-' + (i + 1));
    return {
      id, preserveFar: i < 2, name: i < 2 ? 'Garden relief' : 'Statue between the columns', about, near: 24000, far: 1500,
      at: [i < 2 ? NBF(x, z, ry)(side * (h + 2.05) / 2, 0.05 - 3.6, 20.7, 1.92)
        : NBF(x, z, ry)(side * (h + 2.05) / 2, 0.42, 19.7, 1.4)], build,
    };
  };
  return [
    pair(3, -1, 'Woman with a child, left pavilion of the Weltmuseum.', mother),
    pair(3, 1, 'Woman with a short blade and shield, left pavilion of the Weltmuseum.', bladeBearer),
    pair(4, -1, 'Veiled figure, right pavilion of the Weltmuseum.', veiled),
    pair(4, 1, 'Figure with an outstretched hand, right pavilion of the Weltmuseum.', openPalm),
    pair(5, -1, 'Hooded reader with an open book, garden corner of the Corps de Logis.', reader),
    pair(5, 1, 'Figure holding a roll, garden corner of the Corps de Logis.', longRoll),
    pair(0, -1, 'Figure with crossed legs, eastern garden loggia.', gardenPanel(false, -1)),
    pair(0, 1, 'Figure with a raised arm, eastern garden loggia.', gardenPanel(false, 1)),
    pair(1, -1, 'Study of a figure in relief, western garden loggia.', gardenPanel(true, -1)),
    pair(1, 1, 'Draped figure in relief, western garden loggia.', gardenPanel(true, 1)),
    pair(2, -1, 'Study with a gathered mantle, court pavilion.', mantle),
    pair(2, 1, 'Study with a cup, court pavilion.', cup),
  ];
}

// Right niche in the Commons photograph "2014-12-18 Facade details at Neue Burg, Vienna -hu- 6248--2".
function bladeBearer(s: Sculpt) {
  const blade = norm([1, -0.31, 0.08]);
  lady(s, 0.031, -1, {
    head: { yaw: -32, pitch: -7 }, hair: 'bun', fineHands: true,
    handR: [-0.17, 0.95, 0.285], elbowR: [-0.8, -0.5, -1], holdR: blade, gripRadius: 0.017,
    handL: [0.275, 0.87, 0.14], elbowL: [0.8, -0.2, -1], holdL: [0.46, 0, 0.89],
    kneeL: [0.25, 0, 1], footL: [0.14, 0.25, 0.175],
  }, { seed: 5 }, ({ j }) => {
    const up = norm([-blade[1], blade[0], 0]);
    const at = (t: number, y = 0) => add(j.gripR, add(mul(blade, t), mul(up, y)));
    s.detail(() => {
      s.drum(at(-0.115), at(0.073), 0.017, { k: 0.002 });
      s.drum(at(-0.12), at(-0.105), 0.022, { k: 0.002 });
      s.limb(at(0.066, -0.036), at(0.066, 0.042), 0.009, 0.01, { k: 0.002 });
      s.sheet([[at(0.07, 0.026), at(0.22, 0.03), at(0.325, 0.033), at(0.367, 0.033)],
        [at(0.07, -0.026), at(0.22, -0.025), at(0.325, -0.012), at(0.367, 0.026)]], 0.015, { k: 0.002 });
    }, 0.0065);
    // Hubertl 6250 shows the shield edge-on, with the grip on its upper rim.
    const axis = norm([-0.89, 0, 0.46]);
    const center = add(j.gripL, [0, -0.326, 0]);
    s.detail(() => {
      s.drum(add(center, mul(axis, -0.018)), add(center, mul(axis, 0.018)), 0.326, { k: 0.004 });
      s.ring(center, 0.326, 0.018, axis, { k: 0.004 });
      s.ring(add(center, mul(axis, 0.024)), 0.296, 0.009, axis, { k: 0.003 });
      s.ball(center, 0.056, { k: 0.006 });
    }, 0.009);
    s.limb([0.27, 0.79, 0.15], [0.19, 0.58, 0.1], 0.08, 0.11, { k: 0.016 });
    s.limb([0.15, 0.015, 0.17], [0.14, 0.19, 0.19], 0.105, 0.077, { k: 0.02 });
  });
}

/** Staff with a round section all the way through the hand. */
function staff(s: Sculpt, [x, , z]: V3) {
  s.detail(() => s.drum([x, 0.02, z], [x, 1.95, z], 0.022, { k: 0.002 }), 0.009);
}
/** warrior with a plumed helmet, his shield on the ground */
function krieger(s: Sculpt) {
  reliefGround(s);
  s.at({ pos: [0.04, 0.08, 0.04], ry: -20 }, () => figure(s, 0.028, { dress: 'cuirass', hat: 'helmet', cloak: { hem: 0.3 }, footL: [0.2, 0.07, 0.14], footR: [-0.1, 0.07, -0.02], handL: [0.38, 0.95, 0.18], handR: [-0.36, 0.98, 0.16], holdR: [0, 1, 0], fineHands: true, gripRadius: 0.022, head: { yaw: 24 } }, ({ j }) => {
    staff(s, j.gripR);
    buckler(s, [0.34, 0.42, 0.2], 0.24, 0.34);
  }));
}
/** woman with a raised hand, an old man on his knees before her */
function bittender(s: Sculpt) {
  reliefGround(s);
  s.at({ pos: [-0.2, 0.08, 0.02], ry: 26, scale: 0.98 }, () => lady(s, 0.028, 1, { head: { yaw: 14, pitch: 10 }, handR: [-0.26, 1.52, 0.2], elbowR: [-1, -0.2, 0], handL: [0.3, 1.06, 0.26], elbowL: [1, -0.2, 0] }, {}));
  s.at({ pos: [0.26, 0.08, 0.06], ry: -54, scale: 0.94 }, () => figure(s, 0.017, { dress: 'robe', beard: 'long', hair: 'balding', pelvis: [0, 0.52, -0.04], lean: 16, footL: [0.1, 0.07, 0.3], kneeL: [0.1, 0.4, 1], footR: [-0.12, 0.08, -0.4], kneeR: [-0.1, -0.2, 1], handL: [0.12, 1.0, 0.42], handR: [-0.1, 1.0, 0.42], head: { pitch: -16 } }, () => {}));
}
/** rider in armour leaping over the fallen */
function reiter(s: Sculpt) {
  reliefGround(s);
  s.at({ pos: [0.0, 0.16, -0.1], ry: 58, scale: 0.62 }, () => {
    const h = s.piece(() => horse(s, { pose: 'levade', neck: 0.8, nose: 45, tail: 'flow', saddle: true }), 0.02);
    s.at({ pos: add(h.seat, [0, -0.86, 0]), scale: 1 }, () => figure(s, 0.05, { dress: 'cuirass', hat: 'helmet', cloak: { hem: 0.7 }, pelvis: [0, 0.94, 0], footL: [0.36, 0.36, 0.2], footR: [-0.36, 0.36, 0.2], kneeL: [0.6, 0.2, 1], kneeR: [-0.6, 0.2, 1], handR: [-0.5, 1.6, 0.2], elbowR: [-1, 0, 0], fistR: true, handL: [0.16, 1.1, 0.42] }, () => {}));
  });
  s.at({ pos: [0.12, 0.1, 0.12], scale: 0.62 }, () => resting(s, 1));
}

/** broad basin on the corner of the balcony, held by two children, arms on the block below */
function balkonvase(s: Sculpt) {
  s.piece(() => {
    turned(s, [[0.24, 0], [0.24, 0.08], [0.12, 0.16], [0.12, 0.24], [0.26, 0.32], [0.38, 0.52], [0.42, 0.74], [0.5, 0.82], [0.5, 0.88], [0.4, 0.88], [0.34, 0.74]]);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; s.tube([[Math.sin(a) * 0.2, 0.28, Math.cos(a) * 0.2], [Math.sin(a) * 0.36, 0.46, Math.cos(a) * 0.36], [Math.sin(a) * 0.4, 0.6, Math.cos(a) * 0.4]], [0.024, 0.045, 0.014], { k: 0.006 }); }
    // shield over two flags
    buckler(s, [0, -0.42, 0.36], 0.17, 0.22);
    for (const e of SIDES) {
      s.tube([[-e * 0.12, -0.66, 0.33], [e * 0.44, -0.1, 0.33]], 0.018, { k: 0.004 });
      s.tube([[e * 0.42, -0.12, 0.33], [e * 0.47, -0.07, 0.33], [e * 0.54, 0, 0.33]], [0.016, 0.034, 0.006], { k: 0.004 });
      drape(s, [
        [[e * 0.4, -0.14, 0.33], [e * 0.28, -0.26, 0.34], [e * 0.14, -0.4, 0.33]],
        [[e * 0.5, -0.32, 0.33], [e * 0.36, -0.44, 0.36], [e * 0.2, -0.54, 0.34]],
        [[e * 0.56, -0.54, 0.31], [e * 0.4, -0.62, 0.35], [e * 0.24, -0.66, 0.33]],
      ], { folds: 4, amp: 0.028, top: 0.6, seed: 3, clear: false, hem: 0.03 });
    }
  }, 0.017);
  for (const e of SIDES) s.at({ pos: [e * 0.46, 0, 0.12], ry: -e * 50, scale: 0.76 }, () => putto(s, {
    wings: false, lean: 6, head: { yaw: e * 40, pitch: e > 0 ? -14 : 6 }, handL: e > 0 ? [0.44, 1.3, 0.1] : [0.2, 0.86, 0.34], handR: e > 0 ? [-0.2, 0.86, 0.34] : [-0.2, 0.7, 0.34], footL: [0.14, 0.05, 0.14], footR: [-0.12, 0.05, -0.04],
  }));
}

/** two women resting on the lintel beside the arms */
function wpWappen(s: Sculpt, gilt: boolean) {
  for (const e of SIDES) s.at({ pos: [e * 1.18, -0.42, -0.24], ry: -e * 12, scale: 1.12 }, () => {
    const O = (x: number, y: number, z: number): V3 => [e * x, y, z];
    const inn = { hand: O(-0.36, 1.1, 0.16), elbow: O(-0.8, -0.6, 0) }, out = { hand: O(0.34, 0.8, 0.26), elbow: O(1, -0.2, -0.2) };
    const [l, r] = e > 0 ? [out, inn] : [inn, out];
    sitting(s, 0.04, e, { head: { yaw: e * 24, pitch: 6 }, handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow });
  });
  if (gilt) {
    s.piece(() => {
      s.ell([0, 0, 0.1], [0.72, 0.92, 0.2], { k: 0.01 });
      for (const e of SIDES) {
        s.tube(curl([e * 0.58, 0.74, 0.2], 0.2, e > 0 ? 0.55 : -0.05, -e * 1.1), 0.06, { k: 0.01 });
        s.tube(curl([e * 0.56, -0.62, 0.2], 0.16, e > 0 ? 0.4 : 0.1, e), 0.05, { k: 0.01 });
        s.tube([[e * 0.72, 0.6, 0.18], [e * 0.84, 0.05, 0.16], [e * 0.66, -0.52, 0.2]], [0.06, 0.09, 0.05], { k: 0.02 });
        acanthus(s, [[e * 0.62, -0.7, 0.2], [e * 0.36, -0.98, 0.26], [0, -1.08, 0.28]], 0.18);
      }
    }, 0.026);
    s.piece(() => {
      s.ell([0, 0, 0.22], [0.5, 0.68, 0.14], { m: 'gold', k: 0.006 });
      s.tube(oval([0, 0, 0.27], 0.5, 0.68, 0, 1, 36), 0.035, { m: 'gold', k: 0.004 });
      s.tube([[0, 0.62, 0.32], [0, 0, 0.37], [0, -0.62, 0.32]], 0.016, { m: 'gold', k: 0.004 });
      s.tube([[-0.46, 0.1, 0.3], [0, 0.1, 0.38], [0.46, 0.1, 0.3]], 0.016, { m: 'gold', k: 0.004 });
      for (const [x, y] of [[-0.24, 0.32], [0.24, 0.3], [-0.22, -0.22], [0.22, -0.22]]) s.at({ pos: [x, y - 0.13, 0.32], scale: 0.27 }, () => adler(s, 'gold', 1));
    }, 0.016);
  } else s.piece(() => {
    const k = '#2a2a2c';
    s.at({ pos: [0, -1.05, 0.14], scale: 1.75 }, () => {
      adler(s, k, 2);
      s.detail(() => { for (const h of SIDES) s.ring([h * 0.12, 0.95, 0.03], 0.09, 0.012, [0, 0, 1], { m: k, k: 0.002 }); }, 0.012);
    });
    s.detail(() => {
      s.ell([0, -0.05, 0.4], [0.27, 0.37, 0.09], { m: k, k: 0.006 });
      s.tube(oval([0, -0.05, 0.42], 0.27, 0.37, 0, 1, 40), 0.034, { m: 'gold', k: 0.004 });
      s.tube([[0, 0.3, 0.44], [0, 0.1, 0.49], [0, -0.05, 0.5], [0, -0.2, 0.49], [0, -0.4, 0.44]], 0.022, { m: 'gold', k: 0.004 });
      s.tube([[-0.26, -0.03, 0.43], [-0.13, -0.03, 0.485], [0, -0.03, 0.5], [0.13, -0.03, 0.485], [0.26, -0.03, 0.43]], 0.022, { m: 'gold', k: 0.004 });
    }, 0.014);
  }, 0.02);
  s.at({ pos: [0, gilt ? 0.92 : 0.78, 0.12] }, () => s.piece(() => bowCrown(s, 0.36, undefined), 0.02));
}

type Fixture = { preserveFar?: boolean; id: string; name: string; about: string; near: number; far: number; at: Array<ReturnType<typeof NB>>; build: (s: Sculpt) => void };
const neueBurg = (list: Fixture[]) => list.map(({ id, name, about, near, far, at, build, preserveFar }) => ({
  id, name, about, preserveFar, place: 'Neue Burg', artist: 'Workshop of Emil von Förster and Friedrich Ohmann', year: '1893-1908', photo: 'neueburg', fixed: true, ...rest(at),
  build: (s: Sculpt) => {
    s.tone = 'marble';
    s.nearTris = near;
    s.farTris = far;
    build(s);
  },
}));

export default works(
  {
    id: 'schweizertor',
    name: 'Arms and reliefs of the Schweizertor',
    place: 'In der Burg',
    artist: 'Pietro Ferrabosco (attributed)',
    year: '1552',
    about: 'Arms of Ferdinand I with the collar of the Golden Fleece, and gilded reliefs between the brackets of the frieze.',
    x: -334.3, z: -105.1, y: 0, facing: bearing(-0.7, -0.714), photo: 'schweizertor', fixed: true, wall: 'w293340846',
    build: (s) => {
      s.tone = 'gold';
      s.nearTris = 42000;
      s.farTris = 5000;
      const m = 'gold';
      s.at({ pos: [0, 0, 0.02] }, () => {
        s.piece(() => {
          // arms: scrolled gold shield, black eagle with quartered breast shield
          s.ell([0, 7.72, 0.02], [0.4, 0.54, 0.14], { m, k: 0.01 });
          s.tube(oval([0, 7.72, 0.06], 0.41, 0.55, 0, 1, 36), 0.045, { m, k: 0.01 });
          for (const e of SIDES) {
            s.tube(curl([e * 0.27, 8.24, 0.08], 0.12, e > 0 ? 0.5 : 0, -e), 0.035, { m, k: 0.006 });
            s.tube(curl([e * 0.4, 7.36, 0.08], 0.1, e > 0 ? 0.3 : 0.2, e), 0.03, { m, k: 0.006 });
          }
          s.at({ pos: [0, 7.3, 0.13], scale: 0.86 }, () => adler(s, '#23211f', 1));
          s.slab([0, 7.78, 0.23], [0.2, 0.24, 0.05], 0.03, { m: '#a8302a', k: 0.004 });
          s.slab([0, 7.78, 0.255], [0.2, 0.05, 0.02], 0.005, { m: 'marble', k: 0.002 });
          s.tube([[0, 7.9, 0.262], [0, 7.67, 0.262]], 0.009, { m, k: 0.002 });
          collar(s, oval([0, 7.66, 0.08], 0.57, 0.62, 0.36, 1.14, 24), 0.115);
          // fleece
          s.ell([0, 6.93, 0.16], [0.05, 0.075, 0.04], { m, k: 0.01 });
        }, 0.017);
        s.at({ pos: [0, 8.27, 0.1] }, () => s.piece(() => bowCrown(s, 0.34, '#7a2320'), 0.018));
      });
      const metope = (x: number, kind: number) => s.at({ pos: [x, 5.72, 0.2] }, () => s.piece(() => {
        const at = (px: number, py: number, pz = 0.03): V3 => [px, py, pz];
        if (kind === 0) {
          // ox skull with cloth and drops of fruit
          s.tube([at(0, 0.12, 0.05), at(0, -0.04, 0.06), at(0, -0.17, 0.05)], [0.075, 0.05, 0.038], { m, k: 0.01 });
          for (const e of SIDES) {
            s.tube([at(e * 0.06, 0.13, 0.05), at(e * 0.13, 0.15, 0.05), at(e * 0.15, 0.22, 0.05)], [0.022, 0.018, 0.006], { m, k: 0.006 });
            s.ball(at(e * 0.042, 0.07, 0.1), 0.022, { m, cut: true, k: 0.004 });
            s.tube([at(e * 0.05, 0.18, 0.03), at(e * 0.18, 0.14, 0.04), at(e * 0.21, 0.02, 0.03)], 0.014, { m, k: 0.004 });
            for (let i = 0; i < 5; i++) for (const q of SIDES) s.ball(at(e * 0.21 + q * 0.018 * (1 - i / 6), 0 - i * 0.05, 0.045), 0.026 - i * 0.002, { m, k: 0.005 });
          }
        } else if (kind === 1) {
          // mask on a scrolled shield
          s.ell(at(0, 0, 0.02), [0.17, 0.23, 0.045], { m, k: 0.004 });
          for (const e of SIDES) for (const y of SIDES) s.tube(curl(at(e * 0.14, y * 0.15, 0.05), 0.055, e > 0 ? 0.5 : 0, -e * y * 0.9, 10), 0.014, { m, k: 0.004 });
          s.ell(at(0, 0.0, 0.07), [0.075, 0.1, 0.055], { m, k: 0.01 });
          s.tube([at(0, 0.03, 0.12), at(0, -0.02, 0.14)], [0.009, 0.015], { m, k: 0.008 });
          for (const e of SIDES) { s.ball(at(e * 0.028, 0.025, 0.125), 0.011, { m, cut: true, k: 0.004 }); s.tube([at(e * 0.05, 0.045, 0.108), at(e * 0.012, 0.043, 0.122)], 0.008, { m, k: 0.004 }); }
          s.tube([at(-0.025, -0.052, 0.118), at(0.025, -0.052, 0.118)], 0.008, { m, k: 0.003 });
          for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; s.ball(at(Math.cos(a) * 0.08, 0.04 + Math.sin(a) * 0.075, 0.07), 0.024, { m, k: 0.006 }); }
        } else if (kind === 2) {
          // crown over crossed fire steels
          s.at({ pos: at(0, 0.04, 0.03) }, () => bowCrown(s, 0.115, undefined, m));
          for (const e of SIDES) {
            s.tube([at(-e * 0.18, -0.19, 0.03), at(e * 0.18, -0.01, 0.03)], 0.02, { m, k: 0.004 });
            s.tube(curl(at(e * 0.17, -0.1, 0.03), 0.06, 0.25, -e * 0.9, 10), 0.014, { m, k: 0.004 });
          }
        } else {
          // cuirass with helmet
          s.ell(at(0, -0.02, 0.03), [0.11, 0.14, 0.07], { m, k: 0.004 });
          s.tube([at(0, 0.09, 0.09), at(0, -0.12, 0.09)], 0.008, { m, k: 0.006 });
          for (let i = -2; i <= 2; i++) s.slab(at(i * 0.045, -0.18, 0.05), [0.038, 0.1, 0.02], 0.008, { m, k: 0.003 });
          s.ell(at(0, 0.17, 0.05), [0.06, 0.065, 0.05], { m, k: 0.004 });
          for (const e of SIDES) s.tube([at(e * 0.1, 0.07, 0.04), at(e * 0.17, -0.02, 0.04), at(e * 0.15, -0.14, 0.03)], [0.04, 0.034, 0.024], { m, k: 0.008 });
        }
      }, 0.0125));
      [0, 1, 2, 1, 0].forEach((k, i) => metope((i - 2) * 0.945, k));
      for (const e of SIDES) s.at({ pos: [e * 2.6, 0, -0.22], ry: e * 90 }, () => metope(0, 3));
    },
  },
  {
    id: 'reichskanzlei-wappen',
    name: 'Arms of Charles VI between two Fames',
    place: 'Reichskanzleitrakt, In der Burg',
    artist: 'Lorenzo Mattielli',
    year: '1730',
    about: 'Gilded double eagle, imperial crown and collar of the Golden Fleece on the attic of the Imperial Chancellery.',
    ...RK(-3.2, 0.2), y: 28.85, facing: RK_FACING, photo: 'reichskanzlei', fixed: true, wall: 'w1108356919',
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 90000;
      s.farTris = 12000;
      s.at({ pos: [0, 0, 0.72] }, () => wappenKarl(s));
      for (const e of SIDES) s.at({ pos: [e * 3.3, 0, 0.2], scale: 1.6 }, () => fama(s, e, e < 0));
      // acanthus hanging beside their pedestals
      s.piece(() => { for (const e of SIDES) acanthus(s, [[e * 4.05, 0.05, 0.98], [e * 4.3, -0.25, 1.05], [e * 4.15, -0.75, 1.02], [e * 4.2, -1.3, 1]], 0.24); }, 0.034);
    },
  },
  {
    id: 'reichskanzlei-tropaeum',
    name: 'Eagle and trophies',
    place: 'Reichskanzleitrakt, In der Burg',
    artist: 'Lorenzo Mattielli',
    year: '1730',
    about: 'Eagle over captured flags and guns between two resting warriors, above each side gate.',
    ...RK(39.1, 0.05), y: 28.7, facing: RK_FACING, photo: 'reichskanzlei', fixed: true, wall: 'w1108356919',
    also: [{ ...RK(-44.6, 0.05), y: 28.7, facing: RK_FACING }],
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 80000;
      s.farTris = 10000;
      tropaeum(s);
    },
  },
  ...([['a', 'Statue on the attic', [-6.2, 9.9]], ['b', 'Statue on the attic', [-9.9, 6.2]]] as Array<[string, string, V2]>).map(([k, name, us], n) => ({
    id: `reichskanzlei-attika-${k}`,
    name,
    place: 'Reichskanzleitrakt, In der Burg',
    artist: 'Lorenzo Mattielli',
    year: '1730',
    about: 'Virtue beside the arms of Charles VI.',
    ...rest(us.map((u) => ({ ...RK(-3.2 + u, 0.2), y: 28.85, facing: RK_FACING, scale: 1.6 }))), photo: 'reichskanzlei', fixed: true, wall: 'w1108356919',
    build: (s: Sculpt) => {
      s.tone = 'marble';
      s.nearTris = 26000;
      s.farTris = 2200;
      if (n) lady(s, 0.036, -1, { hat: 'helmet', head: { yaw: 22 }, handR: [-0.44, 1.02, 0.2], elbowR: [-0.9, -0.3, 0], handL: [0.3, 1.2, 0.26], elbowL: [0.9, -0.3, 0] }, { fly: 0.4, seed: 6 }, () => {
        buckler(s, [-0.42, 0.62, 0.16], 0.2, 0.34);
      });
      else lady(s, 0.036, 1, { hat: 'laurel', head: { yaw: -20, pitch: -4 }, handR: [-0.46, 1.56, 0.16], elbowR: [-0.8, -0.8, 0], holdR: [0, 1, 0], handL: [0.24, 1.02, 0.26], elbowL: [0.9, -0.2, 0] }, { fly: 0.5 }, ({ j }) => s.tube([add(j.gripR, [0, -0.3, 0]), add(j.gripR, [0, 0.34, 0])], [0.018, 0.03], { k: 0.004 }));
    },
  })),
  ...SIDES.map((e) => ({
    id: `reichskanzlei-fenster-${e < 0 ? 'l' : 'r'}`,
    name: 'Woman beside the window',
    place: 'Reichskanzleitrakt, In der Burg',
    artist: 'Lorenzo Mattielli',
    year: '1730',
    about: 'Leans on the arched window over the side gate.',
    ...rest([39.1, -44.6].map((u) => ({ ...RK(u + e * 1.75, 0.32), y: 14, facing: RK_FACING, scale: 1.5 }))), photo: 'reichskanzlei', fixed: true, wall: 'w1108356919',
    build: (s: Sculpt) => {
      s.tone = 'marble';
      s.nearTris = 26000;
      s.farTris = 2000;
      sitting(s, 0.036, e, { head: { yaw: -e * 22, pitch: 6 }, [e > 0 ? 'handR' : 'handL']: [-e * 0.36, 1.2, 0.14], [e > 0 ? 'elbowR' : 'elbowL']: [-e * 0.6, -0.8, 0], [e > 0 ? 'handL' : 'handR']: [e * 0.26, 0.76, 0.28], [e > 0 ? 'elbowL' : 'elbowR']: [e, -0.2, -0.2] });
    },
  })),
  ...SIDES.map((e) => ({
    id: `palmenhaus-girlande-${e < 0 ? 'l' : 'r'}`,
    name: 'Woman with a garland',
    place: 'Palmenhaus, Burggarten',
    artist: '',
    year: '1901',
    about: 'Leans on the attic of a pavilion, a garland over her arm.',
    ...rest([-73.3, 39.5].map((x) => PH(x + e * 2.15, 2.65, 9.44, bearing(-0.77945, 0.62648) - e * 11, 1.5))), photo: 'palmenhaus', fixed: true, wall: 'w28798683',
    build: (s: Sculpt) => {
      s.tone = 'marble';
      s.nearTris = 45000;
      s.farTris = 3500;
      girlandentraegerin(s, e);
    },
  })),
  {
    id: 'palmenhaus-gruppe',
    name: 'Woman and boy under a palm branch',
    place: 'Palmenhaus, Burggarten',
    artist: '',
    year: '1901',
    about: 'On the pylons beside the entrance hall.',
    ...rest([-10.875, 10.875].map((u) => PH(-16.95 + u, 5.7, 11.53, undefined, 1.62))), photo: 'palmenhaus', fixed: true, wall: 'w28798683',
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 50000;
      s.farTris = 4500;
      palmengruppe(s, 1);
    },
  },
  {
    id: 'palmenhaus-adler',
    name: 'Eagle over arms',
    place: 'Gate to the Burggarten, Goethegasse',
    artist: '',
    year: '1901',
    about: 'Bronze eagle on flags, guns and oak leaves.',
    ...PH(73.087, 2.85, 9.45, bearing(0.9901, 0.1404)), photo: 'palmenhaus', fixed: true, wall: 'w28798683',
    build: (s) => {
      s.tone = 'bronzeGreen';
      s.nearTris = 45000;
      s.farTris = 4000;
      toradler(s);
    },
  },
  ...([['a', 'curly', [[-525.02, 73.23, 48.7, 5.87], [-550.43, 34.63, 227.9, 10.29], [-557.73, 26.53, 227.9, 5.87], [-532.21, 65.04, 48.7, 10.29]]], ['b', 'cropped', [[-520.04, 68.75, 228.6, 5.87], [-527.26, 60.58, 228.6, 10.29], [-562.74, 30.97, 47.8, 5.87], [-555.42, 39.04, 47.8, 10.29]]]] as Array<[string, string, number[][]]>).map(([k, hair, at]) => ({
    id: `burgtor-kopf-${k}`,
    name: 'Stone head',
    place: 'Äußeres Burgtor, Heldenplatz',
    artist: '',
    year: '1934',
    about: 'Above the doors beside the stairs to the hall of honour.',
    ...rest(at.map(([x, z, facing, y]) => ({ x, z, facing, y }))), photo: 'burgtor', fixed: true,
    build: (s: Sculpt) => {
      s.tone = 'sandstone';
      s.nearTris = 22000;
      s.farTris = 1500;
      steinkopf(s, hair);
    },
  })),
  {
    id: 'staatsarchiv-genien',
    name: 'Genii of the State Archive',
    place: 'Minoritenplatz 1',
    artist: '',
    year: '1902',
    about: 'Winged genius and a woman beside the tablets on the attic.',
    x: -452.86, z: -335.9, y: 24.84, facing: 22.5, photo: 'staatsarchiv', fixed: true,
    build: (s) => {
      s.tone = 'sandstone';
      s.nearTris = 70000;
      s.farTris = 8000;
      archivgenien(s);
    },
  },
  ...([
    ['ringer', 'Hercules and Antaeus', 'Hercules lifts the giant off the ground.', [[0, -1]], ringer],
    ['traeger', 'Aeneas and Anchises', 'Aeneas carries his father out of Troy.', [[0, 1]], traeger],
    ['bittender', 'Woman and suppliant', 'An old man kneels before a woman.', [[1, -1]], bittender],
    ['krieger', 'Warrior', 'Warrior in a plumed helmet.', [[1, 1], [2, 1]], krieger],
    ['reiter', 'Rider', 'Rider in armour leaping over a fallen man.', [[2, -1]], reiter],
  ] as Array<[string, string, string, Array<[number, Side]>, (s: Sculpt) => void]>).map(([k, name, about, at, build]) => ({
    id: `winterpalais-${k}`,
    name,
    place: 'Winterpalais, Himmelpfortgasse 8',
    artist: '',
    year: 'about 1710',
    about: `${about} Relief beside a portal.`,
    ...rest(at.map(([i, e]) => wpPier(i, e))), photo: 'winterpalais', fixed: true, wall: 'r2509778',
    build: (s: Sculpt) => {
      s.tone = 'marble';
      s.nearTris = 45000;
      s.farTris = 1500;
      build(s);
    },
  })),
  {
    id: 'winterpalais-vase',
    name: 'Children with a basin',
    place: 'Winterpalais, Himmelpfortgasse 8',
    artist: '',
    year: 'about 1710',
    about: 'On the corners of the balconies over the portals.',
    ...rest(WP_AXES.flatMap((u) => SIDES.map((e) => ({ ...WP(u + e * 2.5, 1.08), y: 7.05, facing: WP_FACING })))), photo: 'winterpalais', fixed: true, wall: 'r2509778',
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 38000;
      s.farTris = 1500;
      balkonvase(s);
    },
  },
  ...([[0, 'winterpalais-adler', 'Double eagle', 'Black eagle under a gilded crown between two women.'], [1, 'winterpalais-wappen', 'Arms of Prince Eugene', 'Gilded shield under a crown between two women.']] as Array<[number, string, string, string]>).map(([i, id, name, about]) => ({
    id, name, about,
    place: 'Winterpalais, Himmelpfortgasse 8',
    artist: '',
    year: 'about 1710',
    ...WP(WP_AXES[i], 0.72), y: 11.95, facing: WP_FACING, photo: 'winterpalais', fixed: true, wall: 'r2509778',
    build: (s: Sculpt) => {
      s.tone = 'marble';
      s.nearTris = 60000;
      s.farTris = 5000;
      wpWappen(s, i === 1);
    },
  })),
  ...([0, 1, 2]).map((n) => ({
    id: `winterpalais-attika-${n + 1}`,
    name: 'God on the attic',
    place: 'Winterpalais, Himmelpfortgasse 8',
    artist: '',
    year: 'about 1710',
    about: 'One of the statues on the balustrade.',
    ...rest([0.45, 3.4, 6.8, 10.1, 14.6, 18.1, 21.6, 25, 28.5, 33.5, 37.1, 40.7, 44.3, 47.95, 53.1, 57.5, 61.6, 65.9].filter((_, i) => i % 3 === n).map((u) => ({ ...WP(u, 0.1), y: 20.2, facing: WP_FACING, scale: 1.17 }))), photo: 'winterpalais', fixed: true, wall: 'r2509778',
    build: (s: Sculpt) => {
      s.tone = 'marble';
      s.nearTris = 22000;
      s.farTris = 1100;
      if (n === 0) lady(s, 0.036, 1, { head: { yaw: 18 }, handR: [-0.42, 1.5, 0.2], elbowR: [-0.8, -0.8, 0], handL: [0.28, 1.02, 0.26], elbowL: [0.9, -0.2, 0] }, { fly: 0.5, seed: 2 });
      else if (n === 1) lady(s, 0.036, -1, { hat: 'helmet', head: { yaw: -20 }, handL: [0.42, 1.12, 0.22], elbowL: [0.8, -0.6, 0], handR: [-0.24, 1.0, 0.26], elbowR: [-0.9, -0.2, 0] }, { fly: 0.4, seed: 7 });
      else figure(s, 0.036, { dress: 'cuirass', hat: 'helmet', beard: 'full', cloak: { hem: 0.25 }, footL: [0.16, 0.07, 0.14], footR: [-0.1, 0.07, -0.02], handL: [0.3, 1.0, 0.24], handR: [-0.42, 1.4, 0.2], elbowR: [-1, -0.4, 0], holdR: [0, 1, 0], head: { yaw: -18 } }, ({ j }) => s.tube([[j.gripR[0], 0.02, j.gripR[2]], [j.gripR[0], 2.0, j.gripR[2]]], 0.024, { k: 0.004 }));
    },
  })),
  {
    id: 'michaelertor-genien',
    name: 'Genii with the arms of Habsburg-Lorraine',
    place: 'Michaelertor, Michaelerplatz',
    artist: 'Johannes Benk',
    year: '1893',
    about: 'Two trumpeting genii beside the gilded medallion with the arms; cherubs hold the crown above.',
    ...MT(0, -0.6), y: 13, facing: MT_FACING, photo: 'michaelertor', fixed: true, wall: 'w1108356917',
    build: (s) => {
      s.tone = 'marbleWarm';
      s.nearTris = 130000;
      s.farTris = 10000;
      for (const e of SIDES) {
        s.at({ pos: [e * 1.68, 0.42, 0.28], scale: 1.95 }, () => genius(s, e, e > 0));
        // cherub in flight toward the crown
        s.at({ pos: [e * 2.05, 3.75, 0.26], rz: e * 74, ry: e * 12, scale: 0.86 }, () => {
          const j = putto(s, {
            wings: false, pelvis: [0, 0.72, 0], lean: -4, head: { yaw: -e * 20, pitch: -20 }, footL: [0.2, 0.05, -0.1], footR: [-0.16, 0.0, 0.1],
            handL: e > 0 ? [0.42, 1.5, 0.2] : [0.45, 1.0, 0.2], handR: e > 0 ? [-0.45, 1.0, 0.2] : [-0.42, 1.5, 0.2],
          });
          pinion(s, add(j.chest, [e * 0.05, 0.02, -0.04]), [e * 0.95, -0.3, 0], [0, -1, 0], 0.55, 0.026);
        });
      }
      s.piece(() => {
        for (const e of SIDES) {
          // banks of cloud along the arch
          for (const line of [[[0, 1.16, 0], [0.6, 1.12, 0], [1.2, 0.98, 0], [1.8, 0.7, 0]], [[2.6, 1.3, 0], [3.15, 1.0, 0], [3.5, 0.5, 0], [3.58, 0, 0], [3.64, -0.45, 0], [3.74, -0.78, 0]]] as V3[][]) {
            const p = spline(line.map(([x, y, z]): V3 => [e * x, y, z]), 5);
            s.tube(p, p.map((_, i) => 0.33 - (0.14 * i) / p.length), { k: 0.04, squash: [[0, 0, 1], 0.4] });
          }
          for (const [x, y, r] of [[0.16, 1.34, 0.19], [0.46, 1.4, 0.22], [0.8, 1.3, 0.25], [1.14, 1.22, 0.2], [1.42, 1.06, 0.2], [2.74, 1.5, 0.2], [3.06, 1.34, 0.26], [3.42, 1.1, 0.27], [3.66, 0.76, 0.26], [3.76, 0.4, 0.24], [3.8, 0.04, 0.24], [3.8, -0.34, 0.2], [3.3, 0.42, 0.22], [3.4, -0.1, 0.18]]) {
            s.ell([e * x, y, 0.03], [r, r * 0.84, r * 0.42], { k: 0.06 });
            s.tube(curl([e * x, y - r * 0.1, 0.03 + r * 0.38], r * 0.6, e > 0 ? 0.12 : 0.38, e * 1.15, 16), Array.from({ length: 17 }, (_, i) => r * (0.17 - 0.005 * i)), { k: 0.05 });
          }
          // ribbon of the crown
          const rb = spline([[e * 0.28, 4.45, 0.4], [e * 0.42, 4.2, 0.45], [e * 0.75, 4.05, 0.42], [e * 0.95, 4.35, 0.36], [e * 0.98, 4.7, 0.3]], 5);
          s.tube(rb, rb.map((_, i) => 0.09 + 0.02 * Math.sin(i * 1.4)), { m: 'gold', k: 0.006, squash: [[0, 0, 1], 0.35], wrinkle: { n: 14, amp: 0.012 } });
        }
        mascaron(s, [0, 0.42, 0.3], 0.36);
      }, 0.034);
      s.piece(() => {
        const g = '#3f7a58';
        s.ell([0, 2.98, 0.24], [0.66, 0.86, 0.12], { m: 'gold', k: 0.004 });
        s.tube(oval([0, 2.98, 0.32], 0.68, 0.88, 0, 1, 44), 0.05, { m: 'gold', k: 0.006 });
        // wreath of laurel, tied below
        for (let i = 0; i < 52; i++) {
          const a = -Math.PI / 2 + (i % 2 ? 1 : -1) * ((Math.floor(i / 2) + 0.5) / 26) * Math.PI;
          const t: V3 = [-Math.sin(a) * (i % 2 ? 1 : -1), Math.cos(a) * (i % 2 ? 1 : -1), 0], n: V3 = [Math.cos(a), Math.sin(a), 0];
          const p: V3 = [Math.cos(a) * 0.86, 2.98 + Math.sin(a) * 1.07, 0.26];
          for (const q of [-0.13, -0.06, 0.02, 0.1, 0.17]) s.tube([add(p, mul(n, q)), add(add(p, mul(n, q * 1.35)), add(mul(t, 0.12), [0, 0, 0.05])), add(add(p, mul(n, q * 1.6)), mul(t, 0.26))], [0.03, 0.062, 0.008], { m: g, k: 0.004, squash: [[0, 0, 1], 0.6] });
        }
        s.tube([[-0.14, 1.86, 0.36], [0, 1.72, 0.4], [0.14, 1.86, 0.36]], 0.06, { m: 'gold', k: 0.01 });
        // lion of Habsburg, bar of Austria, eagles of Lorraine
        for (const x of [-0.2, 0.2]) s.tube([[x, 3.75, 0.33], [x, 2.98, 0.37], [x, 2.22, 0.33]], 0.018, { m: 'gold', k: 0.004 });
        s.tube([[-0.42, 2.6, 0.37], [-0.4, 2.95, 0.38], [-0.46, 3.2, 0.37]], [0.05, 0.075, 0.05], { m: 'gold', k: 0.01 });
        s.ball([-0.42, 3.32, 0.37], 0.07, { m: 'gold', k: 0.01 });
        for (const [x, y] of [[-0.28, 3.12], [-0.27, 2.86], [-0.3, 2.52], [-0.5, 2.48]]) s.tube([[-0.42, y - 0.02, 0.37], [x, y, 0.37]], [0.035, 0.02], { m: 'gold', k: 0.006 });
        s.tube([[-0.46, 2.6, 0.36], [-0.58, 2.8, 0.34], [-0.54, 3.05, 0.34]], [0.025, 0.02, 0.03], { m: 'gold', k: 0.006 });
        s.tube([[0.24, 3.45, 0.35], [0.54, 2.6, 0.33]], 0.05, { m: 'gold', k: 0.004, squash: [[0, 0, 1], 0.4] });
        for (const [x, y] of [[0.3, 3.3], [0.4, 3.02], [0.5, 2.74]]) s.at({ pos: [x, y - 0.09, 0.36], scale: 0.17 }, () => adler(s, 'gold', 1));
      }, 0.02);
      s.at({ pos: [0, 4.5, 0.42] }, () => s.piece(() => bowCrown(s, 0.62, '#a3565c'), 0.026));
    },
  },
  {
    id: 'michaelertor-gruppe',
    name: 'Wisdom, Justice and Strength',
    place: 'Michaelertor, Michaelerplatz',
    artist: 'Johannes Benk',
    year: '1893',
    about: 'Crowned woman between a hero with his club and Justice with the sword, two resting men below.',
    ...MT(0, -0.05), y: 29.45, facing: MT_FACING, photo: 'michaelertor', fixed: true, wall: 'w1108356917',
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 90000;
      s.farTris = 12000;
      s.piece(() => {
        for (const e of SIDES) for (const [x, y, z, r] of [[0.5, 0.15, 0.1, 0.4], [1.1, 0.2, 0.2, 0.45], [1.8, 0.18, 0.05, 0.42], [2.25, 0.12, 0.35, 0.3]]) s.ell([e * x, y, z], [r, r * 0.6, r * 0.9], { k: 0.06 });
      }, 0.06);
      s.at({ pos: [0, 0.25, -0.15], scale: 2.12 }, () => lady(s, 0.055, 1, {
        hair: 'long', hat: 'crown', head: { yaw: 8, pitch: 8 }, handL: [0.52, 1.12, 0.22], elbowL: [0.8, -0.3, -0.5], palmL: { palm: [0, -1, 0.2], dir: [0.8, -0.2, 0.5], curl: 0.3 },
        handR: [-0.56, 1.22, 0.2], elbowR: [-0.8, -0.3, -0.5], palmR: { palm: [0, -1, 0.2], dir: [-0.8, -0.1, 0.5], curl: 0.3 },
      }, {}, ({ j }) => {
        // veil from the crown over both arms to the ground
        s.detail(() => drape(s, [
          [add(j.head, [-0.13, 0.06, -0.03]), add(j.head, [-0.09, 0.13, -0.1]), add(j.head, [0.09, 0.13, -0.1]), add(j.head, [0.13, 0.06, -0.03])],
          [[-0.32, 1.42, -0.02], [-0.16, 1.4, -0.22], [0.16, 1.4, -0.22], [0.32, 1.42, -0.02]],
          [[-0.5, 1.1, 0.04], [-0.2, 0.95, -0.3], [0.2, 0.95, -0.3], [0.48, 1.05, 0.04]],
          [[-0.52, 0.55, -0.05], [-0.22, 0.4, -0.34], [0.22, 0.4, -0.34], [0.5, 0.5, -0.05]],
          [[-0.44, 0.1, -0.1], [-0.2, 0.03, -0.36], [0.2, 0.03, -0.36], [0.44, 0.1, -0.1]],
        ], { folds: 13, amp: 0.045, top: 0.4, seed: 5, thick: 0.03 }), 0.042, 0.8);
      }));
      s.at({ pos: [-1.55, 0.22, 0.1], ry: -14, scale: 1.95 }, () => hero(s, {
        hair: 'curly', head: { yaw: -26, pitch: -4 }, handR: [-0.52, 0.98, 0.34], elbowR: [-0.8, -0.4, 0], holdR: [0, 1, 0], gripRadius: 0.035, handL: [0.28, 0.72, 0.3], elbowL: [1, 0.1, -0.3], palmL: { palm: [0, -1, 0], dir: [-0.3, -0.2, 1], curl: 0.4 },
      }, ({ j }) => {
        const p = spline([[j.gripR[0] + 0.02, 0.02, j.gripR[2] + 0.02], [j.gripR[0] + 0.03, 0.4, j.gripR[2]], add(j.gripR, [0, 0.12, 0])], 5);
        s.tube(p, p.map((_, i) => 0.1 - 0.062 * (i / (p.length - 1))), { k: 0.01 });
        p.slice(0, 7).forEach((q, i) => s.ball(add(q, [Math.cos(i * 2.1) * 0.07, 0, Math.sin(i * 2.1) * 0.07]), 0.035, { k: 0.02 }));
      }));
      s.at({ pos: [1.55, 0.22, 0.1], ry: 14, scale: 1.95 }, () => sitting(s, 0.052, 1, {
        hat: 'laurel', head: { yaw: 22, pitch: -2 }, handL: [0.52, 0.86, 0.34], elbowL: [0.9, -0.3, -0.2], holdL: [0, 1, 0], gripRadius: 0.028, handR: [-0.2, 0.74, 0.26], elbowR: [-1, 0, -0.3], palmR: { palm: [0, -1, 0], dir: [0.3, -0.2, 1], curl: 0.4 },
      }, ({ j }) => s.detail(() => {
        const g = j.gripL, up = (y: number): V3 => [g[0], g[1] + y, g[2]];
        s.tube([up(-0.72), up(0.02)], [0.02, 0.038], { m: 'gold', k: 0.004, squash: [[0, 0, 1], 0.5] });
        s.tube([up(0), up(0.24)], 0.024, { m: 'gold', k: 0.004 });
        s.tube([add(up(0.05), [-0.15, 0, 0]), add(up(0.05), [0.15, 0, 0])], 0.026, { m: 'gold', k: 0.006 });
        s.ball(up(0.27), 0.042, { m: 'gold', k: 0.006 });
      }, 0.028)));
      for (const e of SIDES) s.at({ pos: [e * 3.55, -2.35, 0.1], scale: 1.75 }, () => liegender(s, e));
      // relief on the panel, scrolls on both flanks
      s.piece(() => {
        const z = 0.8, y = -3.0;
        turnedRelief(s, [0, y, z]);
        festoon(s, [-1.6, y + 1.55, z], [1.6, y + 1.55, z], 0.38, 0.17);
        for (const e of SIDES) {
          drop(s, [e * 1.62, y + 1.6, z], 0.8, 0.14);
          acanthus(s, [[e * 0.35, y + 0.75, z], [e * 0.8, y + 0.95, z], [e * 1.25, y + 0.7, z]], 0.26);
          s.tube(curl([e * 1.25, y + 0.35, z], 0.3, e > 0 ? 0.25 : 0.25, -e * 1.2), 0.055, { k: 0.02 });
          const c = curl([e * 4.72, y - 0.15, z], 0.78, e > 0 ? 0.5 : 0, -e * 1.35, 22).map(([a, b, q]): V3 => [e * 4.72 + (a - e * 4.72) * 1.25, y - 0.15 + (b - y + 0.15) * 0.72, q]);
          s.tube(c, 0.11, { k: 0.02, squash: [[0, 0, 1], 0.8] });
          acanthus(s, [[e * 3.9, y - 0.2, z], [e * 3.3, y + 0.05, z], [e * 2.75, y + 0.65, z], [e * 2.6, y + 1.3, z]], 0.34);
        }
      }, 0.036);
    },
  },
  {
    id: 'michaelertrakt-ruestung',
    name: 'Trophies of arms',
    place: 'Michaelertrakt, Michaelerplatz',
    artist: 'Ferdinand Kirschner (architect)',
    year: '1889-1893',
    about: 'Suits of armour with flags, shield and gun on the pedestals of the attic.',
    x: -272.71, z: -175.05, y: 25.9, facing: MT_FACING, photo: 'michaelertor', fixed: true,
    also: ([[-289.53, -192.17, 45.52], [-295.78, -216.78, 95.1], [-295.34, -221.69, 95.1], [-303.24, -231.99, 12.72], [-308.19, -233.11, 12.72], [-244.13, -168.03, 357.35], [-249.01, -167.81, 357.35], [-231.23, -156.5, 67.97], [-233.09, -161.1, 67.97]] as V3[])
      .map(([x, z, facing], i) => ({ x, z, facing, y: i ? 26 : 25.9, scale: i ? 0.92 : 1 })),
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 26000;
      s.farTris = 2200;
      ruestung(s);
    },
  },
  {
    id: 'michaelertrakt-adler',
    name: 'Eagle on the globe between two Fames',
    place: 'Michaelertrakt, Michaelerplatz',
    artist: 'Ferdinand Kirschner (architect)',
    year: '1889-1893',
    about: 'Crowns the attic of both corner pavilions.',
    x: -298.39, z: -227.48, y: 26.85, facing: 51.23, photo: 'michaelertor', fixed: true,
    also: [{ x: -238.2, z: -165.22, y: 26.85, facing: 33.38 }],
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 70000;
      s.farTris = 8000;
      adlerweltkugel(s);
    },
  },
  {
    id: 'michaelertrakt-vase',
    name: 'Vases with flowers',
    place: 'Michaelertrakt, Michaelerplatz',
    artist: 'Ferdinand Kirschner (architect)',
    year: '1889-1893',
    about: 'Stand in pairs on the attic.',
    x: -294.1, z: -197.11, y: 25.9, facing: 71.26, photo: 'michaelertor', fixed: true,
    also: ([[-294.62, -198.63, 71.26], [-295.87, -202.63, 76.45], [-296.25, -204.19, 76.45], [-296.81, -208.37, 84.64], [-296.96, -209.97, 84.64], [-292.38, -193.23, 62.29], [-297.16, -215.09, 88.9], [-267.07, -169.52, 24.91], [-268.52, -170.19, 24.91], [-261.54, -167.67, 15.51], [-263.08, -168.1, 15.51], [-255.84, -166.55, 8.54], [-257.42, -166.79, 8.54], [-272.25, -172.13, 28.44], [-250.66, -166.14, 2.86], [-312.36, -232.68, 13.89], [-229.46, -148.58, 67.25], [-313.92, -233.06, 13.89], [-230.08, -150.05, 67.25], [-272.2, -173.1, 45.52], [-291.47, -192.72, 45.52]] as V3[])
      .map(([x, z, facing], i) => ({ x, z, facing, y: i > 19 ? 25.5 : 25.9 })),
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 9000;
      s.farTris = 700;
      blumenvase(s);
    },
  },
  {
    id: 'michaelertor-kuppelvase',
    name: 'Vase on the great dome',
    place: 'Michaelertor, Michaelerplatz',
    artist: 'Ferdinand Kirschner (architect)',
    year: '1893',
    about: 'Gilded vase of flowers held by four putti.',
    x: -296.05, z: -169.57, y: 49.85, facing: MT_FACING, photo: 'michaelertor', fixed: true,
    build: (s) => {
      s.tone = 'gold';
      s.nearTris = 36000;
      s.farTris = 3500;
      kuppelvase(s);
    },
  },
  ...neueBurg([
    { id: 'neueburg-adler', name: 'Double eagle', about: 'Gilded double eagle over bronze flags and garlands, on both fronts of the middle.', near: 60000, far: 7000, at: [NB(0, -0.15, Math.PI, 42.15), NB(0, 40.15, 0, 42.15)], build: doppeladler },
    { id: 'neueburg-genie-l', name: 'Victories', about: 'Winged bronze figures with wreaths before the attic and on the corners of the concave front.', near: 42000, far: 2600, at: [NB(5.6, -1.85, Math.PI, 36, 2.1), NB(8.7, -1.85, Math.PI, 36, 2.1), NB(-64.8, -40.1, Math.PI * 0.78, 31.5, 2.0)], build: (s) => genie(s, -1, 'bronzeGreen') },
    { id: 'neueburg-genie-r', name: 'Victories', about: 'Winged bronze figures with wreaths before the attic and on the corners of the concave front.', near: 42000, far: 2600, at: [NB(-5.6, -1.85, Math.PI, 36, 2.1), NB(-8.7, -1.85, Math.PI, 36, 2.1), NB(64.8, -40.1, -Math.PI * 0.78, 31.5, 2.0)], build: (s) => genie(s, 1, 'bronzeGreen') },
    { id: 'neueburg-attika-l', name: 'Bronze group on the garden front', about: 'Woman with a sword, victor with laurel and a warrior round a shield.', near: 80000, far: 9000, at: [NB(-7.2, 41.6, 0, 36)], build: (s) => attikagruppe(s, -1) },
    { id: 'neueburg-attika-r', name: 'Bronze group on the garden front', about: 'Woman with a sword, victor with laurel and a warrior round a shield.', near: 80000, far: 9000, at: [NB(7.2, 41.6, 0, 36)], build: (s) => attikagruppe(s, 1) },
    { id: 'neueburg-ruestung', name: 'Bronze armour', about: 'Trophies on the attic toward the Heldenplatz.', near: 26000, far: 1800, at: [5.6, 8.7, -5.6, -8.7].map((x) => NB(x, -0.3, Math.PI, 42.4, 0.62)), build: (s) => { s.tone = 'bronzeGreen'; ruestung(s); } },
    { id: 'neueburg-giebel-ruestung', name: 'Trophies', about: 'Armour on the corners of the gables.', near: 26000, far: 1500, at: PAVILIONS.flatMap(([x, z, ry, h]) => SIDES.map((e) => NBF(x, z, ry)(e * (h - 0.4), 0.35, 31.5, 0.64))), build: ruestung },
    { id: 'neueburg-giebel-figur', name: 'Figure with raised arm', about: 'Stands on the top of each gable.', near: 26000, far: 1800, at: PAVILIONS.map(([x, z, ry]) => NBF(x, z, ry)(0, 0.4, 33.25, 1.35)), build: (s) => lady(s, 0.036, 1, { head: { yaw: -16, pitch: -16 }, handR: [-0.24, 2.02, 0.12], elbowR: [-0.8, -0.3, 0.2], handL: [0.4, 0.96, 0.12], elbowL: [0.9, 0, -0.4] }, { fly: 0.5 }) },
    { id: 'neueburg-giebel', name: 'Gable relief', about: 'Seated ruler between resting warriors and arms.', near: 60000, far: 3500, at: PAVILIONS.map(([x, z, ry]) => NBF(x, z, ry)(0, 0.72, 29.75)), build: giebel },
    ...pavilionFigures(),
    { id: 'neueburg-gehaenge', name: 'Arms on ribbons', about: 'Relief between the columns.', near: 30000, far: 900, at: PAVILIONS.slice(2).flatMap(([x, z, ry, h]) => SIDES.map((e) => NBF(x, z, ry)((e * (h + 2.05)) / 2, 0.1, 23.05))).concat([Math.PI, 0].flatMap((ry) => SIDES.map((e) => NBF(0, ry ? 0 : 40.4, ry)(e * 7.1, 0.06, 27.4, 1.3)))), build: waffengehaenge },
    { id: 'neueburg-fensterkrone', name: 'Shield between children', about: 'Over the great windows of the pavilions.', near: 20000, far: 900, at: [
      ...PAVILIONS.map(([x, z, ry], i) => NBF(x, z, ry)(0, i < 2 ? 0.25 - 3.6 : 0.25, 22.75)),
      ...[-1, 0, 1].map((k) => NBF(-103.75 + k * 5.643, -41.6, Math.PI)(0, 0.05, 21.45, 0.85)), ...[-1, 0, 1].map((k) => NBF(-137.5, -11.15 + k * 6.222, -Math.PI / 2)(0, 0.05, 21.45, 0.85)),
      NBF(0, 2.6, Math.PI)(0, 0.12, 19.9, 1.3),
    ], build: fensterkrone },
    { id: 'neueburg-zwickel-l', name: 'Genius over the great niche', about: 'Relief beside the arch toward the Heldenplatz.', near: 38000, far: 1800, at: [NBF(0, 0, Math.PI)(-1.75, 0.1, 30.15, 1.3)], build: (s) => genius(s, -1, false) },
    { id: 'neueburg-zwickel-r', name: 'Genius over the great niche', about: 'Relief beside the arch toward the Heldenplatz.', near: 38000, far: 1800, at: [NBF(0, 0, Math.PI)(1.75, 0.1, 30.15, 1.3)], build: (s) => genius(s, 1, false) },
    { id: 'neueburg-hallenrelief', name: 'Children with a cartouche', about: 'Reliefs over the windows of the ceremonial hall.', near: 32000, far: 700, at: HALL_BAYS.map((z) => NBF(73.9, z, -Math.PI / 2)(0, 0.3, 17.4)), build: hallenrelief },
    { id: 'neueburg-puttenfries', name: 'Frieze of children', about: 'Reliefs on the corners of the ceremonial hall wing.', near: 52000, far: 800, at: [
      ...[-1, 0, 1].map((k) => NBF(72.9, -106.25, -Math.PI / 2)(k * 4.767, 0.6, 17.3)), ...[-1, 0, 1].map((k) => NBF(82.05, -117.3, Math.PI)(k * 3.367, 0.6, 17.35, 0.7)),
    ], build: puttenfries },
    { id: 'neueburg-greif-l', name: 'Woman beside a griffin', about: 'On the corners of the ceremonial hall wing.', near: 40000, far: 2600, at: [NBF(72.9, -106.25, -Math.PI / 2)(-9.95, 0.15, 21.2), NBF(82.05, -117.3, Math.PI)(-8.05, 0.15, 21.2)], build: (s) => greif(s, -1) },
    { id: 'neueburg-greif-r', name: 'Woman beside a griffin', about: 'On the corners of the ceremonial hall wing.', near: 40000, far: 2600, at: [NBF(72.9, -106.25, -Math.PI / 2)(9.95, 0.15, 21.2), NBF(82.05, -117.3, Math.PI)(8.05, 0.15, 21.2)], build: (s) => greif(s, 1) },
    { id: 'neueburg-hallenkrone', name: 'Crowned cartouche between children', about: 'On the attic of the ceremonial hall wing toward the Heldenplatz.', near: 60000, far: 5000, at: [NBF(72.9, -106.25, -Math.PI / 2)(0, 0.1, 23.7)], build: hallenkrone },
    { id: 'neueburg-loggia-l', name: 'Statue beside the balcony', about: 'Between the giant columns of the middle.', near: 28000, far: 2600, at: [NBF(0, 0, Math.PI)(-7.1, 0.9, 20.3, 1.95)], build: (s) => lady(s, 0.05, 1, { hat: 'laurel', head: { yaw: 26 }, handL: [0.34, 1.5, 0.3], elbowL: [0.9, -0.5, 0], handR: [-0.36, 1.0, 0.18], elbowR: [-0.9, 0, -0.3] }, { fly: 0.4 }) },
    { id: 'neueburg-loggia-r', name: 'Statue beside the balcony', about: 'Between the giant columns of the middle.', near: 28000, far: 2600, at: [NBF(0, 0, Math.PI)(7.1, 0.9, 20.3, 1.95)], build: (s) => lady(s, 0.05, -1, { hat: 'crown', head: { yaw: -26 }, handR: [-0.34, 1.5, 0.3], elbowR: [-0.9, -0.5, 0], handL: [0.36, 1.0, 0.18], elbowL: [0.9, 0, -0.3] }, { fly: 0.4, seed: 6 }) },
    { id: 'neueburg-garten-l', name: 'Statue on the garden front', about: 'Bronze figure between the giant columns.', near: 28000, far: 2400, at: [NBF(0, 40.4, 0)(-7.1, 1, 20.4, 1.72)], build: (s) => { s.tone = 'bronzeDark'; lady(s, 0.045, 1, { head: { yaw: 20 }, handR: [-0.52, 1.5, 0.22], elbowR: [-0.6, -0.8, 0], handL: [0.24, 1.0, 0.24], elbowL: [0.9, 0, -0.2] }, { fly: 0.4 }); } },
    { id: 'neueburg-garten-r', name: 'Statue on the garden front', about: 'Bronze figure between the giant columns.', near: 28000, far: 2400, at: [NBF(0, 40.4, 0)(7.1, 1, 20.4, 1.72)], build: (s) => { s.tone = 'bronzeDark'; lady(s, 0.045, -1, { hat: 'laurel', head: { yaw: -20 }, handL: [0.36, 1.56, 0.26], elbowL: [0.8, -0.6, 0], handR: [-0.24, 1.0, 0.24], elbowR: [-0.9, 0, -0.2] }, { fly: 0.5, seed: 6 }); } },
    { id: 'neueburg-schild-l', name: 'Woman with the crowned shield', about: 'On the balcony toward the Burggarten.', near: 40000, far: 2600, at: [NBF(0, 43.4, 0)(-5.3, 0.75, 17.4)], build: (s) => schildwache(s, -1) },
    { id: 'neueburg-schild-r', name: 'Woman with the crowned shield', about: 'On the balcony toward the Burggarten.', near: 40000, far: 2600, at: [NBF(0, 43.4, 0)(5.3, 0.75, 17.4)], build: (s) => schildwache(s, 1) },
  ]),
);

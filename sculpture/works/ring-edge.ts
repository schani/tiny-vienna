import { add, cross, dot, len, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import { Sculpt, type Place } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { inscribe, letter, measure, spaced, spread } from '../letters.ts';

// ------------------------------------------------------------------ helpers
type O2 = Array<[number, number]>;
type Pt = (x: number, y: number, z: number) => V3;
type Side = 1 | -1;
/**
 * A posed figure to dress. H: head frame at life size (own left, up, front); T: torso frame from the pelvis;
 * F: the front surface at torso (x, y), lifted by d.
 */
interface Body { s: Sculpt; j: Joints; H: Pt; T: Pt; F: (x: number, y: number, d?: number) => V3; hs: number }

function bodyOf(s: Sculpt, o: HumanOpt): Body {
  const j = human(s, o);
  const hs = (o.headScale ?? 1) * (o.child ? 1.22 : 1);
  const hX = norm(cross(j.headUp, j.look));
  const X = norm(sub(j.shoulderL, j.shoulderR));
  const Z = norm(cross(X, norm(sub(j.neck, j.pelvis))));
  const Y = cross(Z, X);
  const H: Pt = (x, y, z) => add(j.head, mul(add(add(mul(hX, x), mul(j.headUp, y)), mul(j.look, z)), hs));
  const T: Pt = (x, y, z) => add(j.pelvis, add(add(mul(X, x), mul(Y, y)), mul(Z, z)));
  return { s, j, H, T, hs, F: (x, y, d = 0) => {
    let z = 0.45;
    for (let i = 0; i < 40; i++) {
      const v = s.probe(T(x, y, z));
      if (v < 0.002) break;
      z -= v * 0.8;
    }
    return T(x, y, z + d);
  } };
}
/** work on the head / on trimmings, in pieces finer than the body's */
const onHead = (b: Body, fn: () => void, fine = 0.0054) => b.s.detail(fn, fine * b.s.scale * b.hs, 0.4);
const trim = (b: Body, fn: () => void, k = 0.5) => b.s.detail(fn, (b.s.cell ?? 0.03) * k, k);
/** lock of hair through head points, fullest in the middle */
function lock(b: Body, pts: V3[], w: number, ends = 0.35, k = 0.003) {
  const c = spline(pts, 4);
  const n = c.length - 1;
  b.s.tube(c.map((p) => b.H(...p)), c.map((_, i) => w * b.hs * Math.min(1, 0.5 + (i / n) * 2.2) * (i / n > 0.55 ? 1 - (1 - ends) * ((i / n - 0.55) / 0.45) ** 1.3 : 1)), { k: k * b.hs });
}
/** the lock and its mirror image */
const locks2 = (b: Body, pts: V3[], w: number, ends?: number) => { for (const sx of [-1, 1]) lock(b, pts.map(([x, y, z]): V3 => [x * sx, y, z]), w, ends); };
/** broad lock of n strands side by side, w = half its width, running together at the tip; `mirror` adds its image */
function tress(b: Body, pts: V3[], w: number, n = 4, mirror = false) {
  const c = spline(pts, 4);
  const N = c.length - 1;
  for (const sx of mirror ? [-1, 1] : [1])
    for (let j = 0; j < n; j++) {
      const v = (2 * j + 1) / n - 1;
      b.s.tube(c.map((p, i) => {
        const t = i / N;
        const out = norm(sub(p, [0, 0.035, -0.018]));
        const side = norm(cross(sub(c[Math.min(N, i + 1)], c[Math.max(0, i - 1)]), out));
        const q = add(add(p, mul(side, v * w * Math.min(1, 0.6 + t * 1.6) * (1 - 0.8 * t ** 3))), mul(out, w * (0.12 * Math.sin(j * 2.3 + w * 900) - 0.32 * v * v)));
        return b.H(q[0] * sx, q[1], q[2]);
      }), c.map((_, i) => ((1.3 * w) / n) * b.hs * (1 - 0.45 * (i / N) ** 3)), { k: 0.0025 * b.hs });
    }
}
interface Mane {
  /** height of the hairline over the brow and at the temples, 0 = eye level .. 1 = crown */
  brow?: number;
  temple?: number;
  /** thickness of the hair: t = degrees from the face over the crown (90) to the nape, u = -1 own right .. 1 own left */
  thick?: (t: number, u: number) => number;
  /** strands and heavier locks over half the head, with the depth of the grooves between them */
  strands?: number;
  fine?: number;
  locks?: number;
  deep?: number;
  /** strands carried toward his right (+) or left on their way back; undulation */
  sweep?: number;
  wave?: number;
  /** how steeply the hair stands up from its edge, small = steep */
  edge?: number;
}
/** a head of hair as one mass over the skull, grooved along the way it is combed: back from the brow and round the ears */
function mane(b: Body, o: Mane = {}) {
  const { brow = 0.46, temple = 0.54, strands = 13, fine = 0.0016, locks = 4.5, deep = 0.003, sweep = 0, wave = 0.12, edge = 0.16 } = o;
  const thick = o.thick ?? (() => 0.012);
  const c = b.H(0, 0, 0);
  const [X, Y, Z] = [b.H(1, 0, 0), b.H(0, 1, 0), b.H(0, 0, 1)].map((p) => mul(sub(p, c), 1 / b.hs ** 2));
  const line: Array<[number, number]> = [[0, brow], [16, brow + 0.02], [34, temple], [50, temple - 0.24], [62, -0.12], [69, -0.46], [79, -0.46], [86, -0.12], [106, -0.12], [118, -0.72], [140, -0.96], [180, -0.99]];
  const ease = (v: number) => { const q = Math.max(0, Math.min(1, v)); return q * q * (3 - 2 * q); };
  const oval = (x: number, y: number, z: number, [p, q, w]: V3) => { const k0 = Math.hypot(x / p, y / q, z / w) || 1e-6; return (k0 * (k0 - 1)) / (Math.hypot(x / (p * p), y / (q * q), z / (w * w)) || 1e-6); };
  b.s.shape((px, py, pz) => {
    const p = sub([px, py, pz], c);
    const [x, y, z] = [dot(p, X), dot(p, Y) - 0.035, dot(p, Z) + 0.018];
    const skull = Math.min(oval(x, y, z, [0.074, 0.088, 0.094]), oval(x, y - 0.009, z - 0.048, [0.061, 0.05, 0.0525])) - 0.001;
    if (skull > 0.07) return skull * b.hs - 0.05 * b.hs;
    const n = norm([x / 0.074, y / 0.088, z / 0.094]);
    const az = (Math.abs(Math.atan2(n[0], n[2])) * 180) / Math.PI;
    let i = 0;
    while (i + 2 < line.length && line[i + 1][0] < az) i++;
    const inside = n[1] - (line[i][1] + ((line[i + 1][1] - line[i][1]) * (az - line[i][0])) / (line[i + 1][0] - line[i][0]));
    const t = (((Math.atan2(n[1], n[2]) * 180) / Math.PI + 450) % 360) - 90;
    const lat = Math.asin(Math.max(-1, Math.min(1, n[0])));
    const v = lat / 1.571 + sweep * ((t - 60) / 100) * Math.cos(lat) + wave * 0.12 * Math.sin(t * 0.075 + lat * 4);
    const big = Math.cos(v * locks * Math.PI + 0.6);
    const relief = deep * (1 - 2 * (0.5 - 0.5 * big) ** 3) + fine * Math.cos(v * strands * Math.PI + 1.1 * Math.sin(v * 7 + t * 0.03));
    const e = ease(inside / edge);
    return (skull - (inside < 0 ? Math.max(-0.02, inside * 0.12) : (thick(t, n[0]) + relief) * e)) * b.hs * 0.85;
  }, b.H(0, 0.035, -0.018), 0.165 * b.hs, { k: 0.003 * b.hs });
}
/** flesh under the bridge of the nose, w = its width */
const bridge = (b: Body, w = 1) => b.s.ell(b.H(0, -0.023, 0.082), [0.0105 * w * b.hs, 0.02 * b.hs, 0.016 * b.hs], { k: 0.004 });
/** smooth hump of height 1 at c, w wide */
const hump = (v: number, c: number, w: number) => Math.exp(-(((v - c) / w) ** 2));
/** cloth lying on the front of the body: rows of torso points (x, y), d above it */
const patch = (b: Body, rows: Array<Array<[number, number]>>, t = 0.018, d = 0.004, k = 0.004) =>
  b.s.sheet(rows.map((r) => spline(r.map(([x, y]): V3 => [x, y, 0]), 3).map(([x, y]) => b.F(x, y, d))), t, { k });
/** raised fold (or cut seam) over the front through torso points (x, y) */
function crease(b: Body, pts: Array<[number, number]>, r = 0.012, o: { cut?: boolean; k?: number; d?: number } = {}) {
  const p = spline(pts.map(([x, y]): V3 => [x, y, 0]), 4).map(([x, y]) => b.F(x, y, o.d ?? -r * 0.35));
  b.s.tube(p, p.map((_, i) => r * (0.4 + 0.6 * Math.sin((0.1 + 0.8 * (i / (p.length - 1))) * Math.PI))), { k: o.k ?? 0.014, cut: o.cut });
}
/** closed cloth around a path of centres: sleeves, trouser legs */
function around(s: Sculpt, path: V3[], radii: Array<number | [number, number]>, o: DrapeOpt = {}, front: V3 = [0, 0, 1]) {
  return drape(s, path.map((p, i) => {
    const d = norm(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
    const f0 = sub(front, mul(d, dot(front, d)));
    const F = norm(len(f0) < 0.1 ? sub([1, 0, 0], mul(d, d[0])) : f0);
    const S = cross(d, F);
    const R = radii[i];
    const [rx, rz] = typeof R === 'number' ? [R, R] : R;
    return Array.from({ length: 12 }, (_, k): V3 => {
      const a = (k / 12) * Math.PI * 2;
      return add(p, add(mul(S, -Math.sin(a) * rx), mul(F, Math.cos(a) * rz)));
    });
  }), { closed: true, folds: 8, amp: 0.012, thick: 0.03, ...o });
}
/** sleeve from the shoulder to arm point t1 (1 elbow, 2 wrist) */
function sleeve(b: Body, sg: Side, t1: number, r: Array<number | [number, number]>, o: DrapeOpt = {}) {
  const [S, E, A] = sg > 0 ? [b.j.shoulderL, b.j.elbowL, b.j.handL] : [b.j.shoulderR, b.j.elbowR, b.j.handR];
  const at = (t: number) => (t < 1 ? lerp(S, E, t) : lerp(E, A, t - 1));
  return around(b.s, r.map((_, i) => at(0.03 + (t1 - 0.03) * (i / (r.length - 1)))), r, { folds: 7, amp: 0.013, top: 0.5, seed: 3 + sg, fall: 0.5, ...o });
}
/** turned-down collar round the open neck, d = how far it falls */
function collar(b: Body, d = 0.05, open = 0.03) {
  const { s, T } = b;
  for (const sx of [-1, 1]) s.sheet([
    [T(0, 0.605, -0.08), T(sx * 0.062, 0.6, -0.045), T(sx * 0.076, 0.585, 0.02), T(sx * open, 0.53, 0.105)],
    [T(0, 0.59, -0.115), T(sx * 0.088, 0.588, -0.065), T(sx * 0.108, 0.57, 0.03), T(sx * (open + 0.035), 0.505, 0.125)],
    [T(0, 0.59 - d, -0.13), T(sx * 0.105, 0.592 - d, -0.075), T(sx * 0.128, 0.575 - d, 0.045), T(sx * (open + 0.05), 0.51 - d, 0.14)],
  ], 0.018, { k: 0.005 });
}
/** plump boy: `human` child with belly, breast and rolls on the limbs */
function cherub(s: Sculpt, o: HumanOpt): Body {
  const b = bodyOf(s, { child: true, dress: 'nude', hair: 'curly', girth: 1.24, headScale: 1.2, traits: { hollow: -1.6, smile: 0.4, nose: 0.9 }, ...o });
  const { j, T } = b;
  s.ell(T(0, 0.12, 0.07), [0.125, 0.12, 0.09], { k: 0.05 });
  s.ball(T(0, 0.09, 0.166), 0.009, { cut: true, k: 0.012 });
  for (const sx of [-1, 1]) s.ell(T(sx * 0.07, 0.385, 0.095), [0.06, 0.05, 0.035], { k: 0.03 });
  for (const [K, F, E, A, P, U] of [[j.kneeL, j.footL, j.elbowL, j.handL, T(0.1, -0.03, 0), j.shoulderL], [j.kneeR, j.footR, j.elbowR, j.handR, T(-0.1, -0.03, 0), j.shoulderR]]) {
    s.limb(lerp(P, K, 0.2), lerp(P, K, 0.62), 0.108, 0.098, { k: 0.03 });
    s.limb(lerp(K, F, 0.22), lerp(K, F, 0.5), 0.07, 0.066, { k: 0.03 });
    s.limb(lerp(U, E, 0.35), lerp(U, E, 0.7), 0.062, 0.058, { k: 0.03 });
    s.limb(lerp(E, A, 0.2), lerp(E, A, 0.5), 0.058, 0.052, { k: 0.025 });
  }
  return b;
}
/** wing of three rows of feathers: root, direction of the leading edge, direction the feathers fall, span, feather length factor */
function feathers(s: Sculpt, root: V3, dir: V3, fall: V3, span: number, n = 8, long = 1) {
  const [d, f] = [norm(dir), norm(fall)];
  const out = norm(cross(d, f));
  const arch = (t: number): V3 => add(add(root, mul(d, span * t)), mul(f, -span * 0.2 * Math.sin(t * 2.6)));
  for (const [row, L, lift] of [[0, 0.62, 0], [1, 0.4, 0.012], [2, 0.22, 0.022]] as const)
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const a = add(arch(t), mul(out, lift * span * 2));
      const l = span * long * L * (0.55 + 0.75 * t);
      const e = add(a, add(mul(f, l), mul(d, (l / long ** 2) * (0.12 + 0.7 * t * t))));
      s.tube(spline([a, add(lerp(a, e, 0.5), mul(out, 0.02 * span)), e], 2), [0.062, 0.084, 0.09, 0.084, 0.05].map((v) => v * span * (row === 0 ? 1.05 : 0.95)), { k: 0.0025, squash: [out, 0.5] });
    }
  s.tube([arch(0), arch(0.3), arch(0.65), arch(1)], [0.075, 0.085, 0.07, 0.045].map((v) => v * span), { k: 0.012 });
}


const R = Math.PI / 180;
const rotY = (p: V3, deg: number): V3 => {
  const c = Math.cos(deg * R), s = Math.sin(deg * R);
  return [c * p[0] + s * p[2], p[1], -s * p[0] + c * p[2]];
};

/** human() placed at `pos` turned `ry` and enlarged by `scale`, with every target (pelvis, hands, feet, elbows, knees) given in the surrounding frame. */
function fig(s: Sculpt, pos: V3, ry: number, o: HumanOpt, scale = 1): Joints {
  const P = (p?: V3) => (p ? mul(rotY(sub(p, pos), -ry), 1 / scale) : undefined);
  const D = (d?: V3) => (d ? rotY(d, -ry) : undefined);
  const j = s.at({ pos, ry, scale }, () =>
    human(s, {
      ...o,
      pelvis: P(o.pelvis), handL: P(o.handL), handR: P(o.handR), footL: P(o.footL), footR: P(o.footR),
      elbowL: D(o.elbowL), elbowR: D(o.elbowR), kneeL: D(o.kneeL), kneeR: D(o.kneeR), holdL: D(o.holdL), holdR: D(o.holdR),
    })
  );
  const G = (p: V3) => add(mul(rotY(p, ry), scale), pos);
  const out = {} as Joints;
  for (const k of Object.keys(j) as Array<keyof Joints>) out[k] = k === 'look' || k === 'headUp' ? rotY(j[k], ry) : G(j[k]);
  return out;
}



/** points of an arc round (cx, cy), degrees counter-clockwise from the right */
const arcPts = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 10): O2 =>
  Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });


/** outline with round ends: half ellipses about (+-c, 0) */
const lobes = (c: number, rx: number, rz: number, n = 18): O2 => [...arcPts(c, 0, rx, rz, -90, 90, n), ...arcPts(-c, 0, rx, rz, 90, 270, n)];
const BEET = '#5a746b';
/** sturdy hand laid flat: wrist, way the fingers point, way the palm faces; `bend` curls the fingers toward the palm */
function paw(s: Sculpt, w: V3, dir: V3, palm: V3, sg: Side, k = 1, bend = 0.35) {
  const d = norm(dir);
  const p = norm(sub(palm, mul(d, dot(palm, d))));
  const t = mul(cross(d, p), -sg);
  const at = (l: number, x: number, h = 0): V3 => add(w, mul(add(add(mul(d, l), mul(t, x)), mul(p, h)), k));
  s.limb(at(-0.01, 0), at(0.075, 0.004), 0.027 * k, 0.026 * k, { k: 0.012 * k });
  s.limb(at(0.03, -0.018), at(0.082, -0.026), 0.018 * k, 0.017 * k, { k: 0.012 * k });
  s.limb(at(0.03, 0.02), at(0.086, 0.026), 0.018 * k, 0.017 * k, { k: 0.012 * k });
  for (const [x, l] of [[0.032, 0.076], [0.011, 0.086], [-0.011, 0.081], [-0.031, 0.064]]) {
    const q = [0, 0.45, 0.75, 1].map((u) => at(0.084 + l * u * (1 - 0.35 * bend * u), x * (1 + 0.12 * u), bend * l * (u * u * 0.9)));
    s.tube(q, [0.0125, 0.0115, 0.0105, 0.0085].map((r) => r * k), { k: 0.0025 * k });
  }
  s.tube([at(0.015, 0.024, 0.004), at(0.045, 0.05, 0.012), at(0.08, 0.057, 0.016), at(0.104, 0.052, 0.016)], [0.016, 0.0145, 0.0125, 0.009].map((r) => r * k), { k: 0.005 * k });
}
/** laurel wreath round `n` at p: pairs of leaves along a ring */
function wreath(s: Sculpt, p: V3, r: number, n: V3, l: number, m?: string) {
  const N = norm(n);
  const x = norm(cross(N, Math.abs(N[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0]));
  const y = cross(N, x);
  const at = (a: number, q: number, z = 0) => add(p, add(add(mul(x, Math.cos(a) * q), mul(y, Math.sin(a) * q)), mul(N, z)));
  s.ring(p, r, l * 0.16, N, { m, k: 0.003 });
  const c = Math.round((r * 6.283) / (l * 0.42));
  for (let i = 0; i < c; i++) {
    const a = (i / c) * 6.283;
    for (const q of [-1, 1]) s.tube([at(a, r + q * l * 0.08), at(a + (l * 0.42) / r, r + q * l * 0.34, l * 0.12 * (i % 2 ? 1 : -1)), at(a + (l * 0.8) / r, r + q * l * 0.3, 0)], [l * 0.1, l * 0.19, l * 0.05], { m, k: 0.002 });
  }
}

/** Beethoven on a rock, hands laid over each other on the left knee, coat skirts falling over the lap. 1.8 m figure units. */
function beethovenSeated(s: Sculpt) {
  s.piece(() => {
    s.slab([0.0, 0.25, -0.2], [0.56, 0.5, 0.5], 0.06, { rz: 2 });
    s.slab([0.2, 0.24, -0.1], [0.26, 0.46, 0.44], 0.05, { k: 0.04, ry: 14 });
    s.slab([-0.17, 0.2, -0.1], [0.3, 0.44, 0.4], 0.05, { k: 0.04, ry: -12, rz: 6 });
    s.slab([0.02, 0.04, -0.12], [0.66, 0.08, 0.68], 0.03, { k: 0.04 });
    for (let i = 0; i < 30; i++) {
      const a = 1.3 + (i / 30) * 3.7;
      const y = 0.06 + ((i * 0.618) % 1) * 0.36;
      s.slab([Math.sin(a) * 0.27, y, -0.2 + Math.cos(a) * 0.25], [0.19, 0.13, 0.16], 0.01, { k: 0.015, rx: i * 47, ry: i * 31, rz: i * 23 });
    }
  }, 0.03);
  s.piece(() => {
    const b = bodyOf(s, {
      dress: 'trousers', girth: 1.06, hair: 'none', headScale: 1.16, neck: -0.012, age: 0.35, lean: 14, side: 3, twist: 6, head: { yaw: -20, pitch: 15, tilt: -2 },
      traits: { nose: 0.95, brow: 1.3, frown: 0.85, smile: -0.7, lips: 0.85, jaw: 1.15, chin: 1.15, hollow: -0.3, long: 0.95 },
      pelvis: [0.01, 0.56, -0.16], footR: [-0.1, 0.072, 0.16], footL: [0.22, 0.075, 0.4], kneeR: [-0.6, 0.5, 1], kneeL: [0.2, 0.5, 1], toes: 12,
      handR: [0.06, 0.775, 0.275], elbowR: [-0.55, -0.7, -0.35], palmR: { palm: [0.1, -1, 0.1], dir: [0.95, -0.16, 0.28], curl: 0.15 },
      handL: [0.265, 0.725, 0.27], elbowL: [0.4, -0.8, -0.35], palmL: { palm: [-0.05, -1, 0.1], dir: [-0.86, -0.02, 0.5], curl: 0.15 },
    });
    const { j, T } = b;
    const [K, Q] = [j.kneeL, j.kneeR];
    for (const [k, a, sg] of [[K, j.footL, 1], [Q, j.footR, -1]] as Array<[V3, V3, Side]>) {
      s.limb(add(j.pelvis, [sg * 0.1, 0.02, 0.03]), k, 0.115, 0.088, { k: 0.02 });
      around(s, [add(k, [0, 0.004, 0.006]), lerp(k, a, 0.4), lerp(k, a, 0.82), add(a, [0, -0.01, 0.0])], [0.086, 0.08, 0.072, 0.068], { folds: 6, amp: 0.018, top: 0.5, seed: 4 + sg, drift: 0.8 }, [0, 0.5, 1]);
      s.slab(add(a, [sg * 0.008, -0.062, 0.072]), [0.1, 0.018, 0.27], 0.008, { k: 0.004, ry: sg * 10 });
      s.slab(add(a, [0, -0.05, -0.034]), [0.075, 0.04, 0.07], 0.008, { k: 0.004 });
    }
    // hands in the round over the knee
    s.detail(() => {
      paw(s, j.handL, [-0.86, -0.02, 0.5], [-0.05, -1, 0.1], 1, 1.18, 0.35);
      paw(s, add(j.handR, [0, 0.012, 0]), [0.95, -0.16, 0.28], [0.1, -1, 0.1], -1, 1.18, 0.4);
    }, 0.013, 0.6);
    const front = (x: number, y: number, o = 0): V3 => T(x, y, (0.105 + 0.04 * Math.sin(Math.min(1, (0.56 - y) / 0.3) * 1.57)) * Math.sqrt(Math.max(0.1, 1 - (x / 0.24) ** 2)) + 0.012 + o);
    s.detail(() => {
      const ring = (y: number, rx: number, rz: number, a: number, z = 0) => hoop([0, 0, 0], rx, rz, a, 360 - a, 14).map((q) => T(q[0], y, q[2] + z));
      drape(s, [ring(0.54, 0.12, 0.095, 40), ring(0.47, 0.18, 0.12, 48, 0.01), ring(0.3, 0.195, 0.145, 46), ring(0.12, 0.2, 0.155, 48), ring(-0.02, 0.22, 0.175, 60)], { folds: 9, amp: 0.012, thick: 0.034, seed: 3, fall: 0.5 });
      for (const sg of [-1, 1] as Side[]) {
        sleeve(b, sg, 1.93, [0.03, [0.066, 0.076], 0.076, 0.072, 0.066, 0.058, 0.047], { folds: 6, amp: 0.026, seed: 6 + sg, drift: 1.9, thick: 0.034, top: 0.7, clear: false });
        const [E, A] = sg > 0 ? [j.elbowL, j.handL] : [j.elbowR, j.handR];
        const S = sg > 0 ? j.shoulderL : j.shoulderR;
        s.limb(lerp(S, T(0, 0.5, -0.02), 0.45), lerp(S, E, 0.3), 0.06, 0.07, { k: 0.05 });
        s.limb(lerp(E, A, 0.72), lerp(E, A, 0.94), 0.052, 0.053, { k: 0.006 });
      }
    }, 0.028, 0.8);
    s.detail(() => {
      // waistcoat drawn into creases over the stomach
      const g = (y: number, o: number) => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((u) => front(u * 0.14, y, o));
      s.sheet([g(0.47, -0.016), g(0.36, -0.012), g(0.24, -0.008), g(0.14, -0.004), g(0.06, -0.004)], 0.03, { k: 0.006 });
      for (const [y, q] of [[0.3, 0.012], [0.265, -0.012], [0.225, 0.014], [0.19, -0.01], [0.15, 0.01]]) s.tube(spline([front(-0.11, y + q, 0.004), front(-0.03, y - 0.012, 0.01), front(0.05, y - 0.008, 0.01), front(0.11, y + 0.012, 0.004)], 4), 0.011, { k: 0.012 });
      // neckcloth, and the frilled jabot falling in folds from side to side
      for (const y of [0.55, 0.585, 0.612]) s.ring(T(0, y, 0.012), 0.062, 0.018, sub(T(0, 1, -0.2), T(0, 0, 0)), { k: 0.006 });
      for (let i = 0; i < 6; i++) {
        const y = 0.52 - i * 0.034;
        const w = 0.03 + 0.012 * Math.sin((i / 5) * 2.6);
        const q = i % 2 ? 1 : -1;
        s.tube(spline([front(q * -w, y + 0.016, 0.014), front(q * -w * 0.3, y - 0.004, 0.036), front(q * w * 0.5, y - 0.014, 0.036), front(q * w * 1.15, y - 0.002, 0.016), front(q * w * 0.75, y - 0.03, 0.026)], 4), [0.011, 0.0165, 0.0175, 0.013, 0.012].flatMap((r) => [r, r, r, r]).slice(0, 17), { k: 0.004 });
      }
      for (const sx of [-1, 1]) {
        // high collar standing off the neck, broad lapels lying on the breast
        s.sheet([
          [T(sx * 0.0, 0.625, -0.105), T(sx * 0.065, 0.655, -0.07), T(sx * 0.1, 0.67, 0.0), T(sx * 0.1, 0.635, 0.066), T(sx * 0.066, 0.54, 0.115)],
          [T(sx * 0.0, 0.59, -0.125), T(sx * 0.09, 0.6, -0.085), T(sx * 0.13, 0.605, 0.0), T(sx * 0.138, 0.575, 0.08), front(sx * 0.105, 0.5, 0.02)],
          [T(sx * 0.0, 0.535, -0.125), T(sx * 0.1, 0.545, -0.095), T(sx * 0.155, 0.55, 0.0), T(sx * 0.165, 0.525, 0.085), front(sx * 0.15, 0.455, 0.022)],
        ], 0.026, { k: 0.006 });
        s.sheet([
          [front(sx * 0.066, 0.52, 0.018), front(sx * 0.082, 0.4, 0.02), front(sx * 0.1, 0.28, 0.018), front(sx * 0.12, 0.17, 0.01)],
          [front(sx * 0.125, 0.5, 0.028), front(sx * 0.14, 0.4, 0.028), front(sx * 0.14, 0.28, 0.022), front(sx * 0.14, 0.17, 0.012)],
          [front(sx * 0.175, 0.47, 0.024), front(sx * 0.18, 0.4, 0.022), front(sx * 0.165, 0.29, 0.016), front(sx * 0.15, 0.17, 0.01)],
        ], 0.026, { k: 0.006 });
      }
    }, 0.017, 0.6);
    s.detail(() => {
      // cloak over the right thigh, hanging from the knee to the ground
      drape(s, [
        [[0.0, 0.69, 0.02], [-0.12, 0.72, -0.02], [-0.22, 0.68, -0.12], [-0.27, 0.58, -0.24]],
        [add(Q, [0.17, 0.05, -0.05]), add(Q, [0.02, 0.105, -0.05]), add(Q, [-0.09, 0.04, -0.12]), [-0.32, 0.48, -0.16]],
        [add(Q, [0.17, -0.05, 0.04]), add(Q, [0.02, 0.0, 0.1]), add(Q, [-0.09, -0.04, 0.0]), [-0.335, 0.4, -0.14]],
        [add(Q, [0.12, -0.26, 0.04]), add(Q, [-0.01, -0.24, 0.12]), add(Q, [-0.1, -0.24, 0.02]), [-0.35, 0.22, -0.14]],
        [[-0.15, 0.03, 0.28], [-0.24, 0.025, 0.31], [-0.34, 0.025, 0.2], [-0.375, 0.03, -0.12]],
      ], { folds: 9, amp: 0.036, seed: 6, thick: 0.036, hem: 0.012, drift: 0.5, top: 0.15, fall: 0.8 });
      // coat skirt over the lap and left knee, its hem lifted off the boot
      drape(s, [
        [[-0.1, 0.685, 0.06], [0.04, 0.7, 0.07], [0.17, 0.7, 0.06], [0.28, 0.66, 0.0], [0.32, 0.6, -0.12]],
        [add(K, [-0.32, 0.05, -0.08]), add(K, [-0.16, 0.085, -0.03]), add(K, [0.0, 0.115, -0.02]), add(K, [0.1, 0.06, -0.06]), add(K, [0.12, -0.05, -0.16])],
        [add(K, [-0.34, -0.1, 0.05]), add(K, [-0.17, -0.04, 0.1]), add(K, [0.0, 0.0, 0.115]), add(K, [0.1, -0.05, 0.06]), add(K, [0.125, -0.16, -0.08])],
        [add(K, [-0.32, -0.3, 0.05]), add(K, [-0.16, -0.24, 0.12]), add(K, [0.01, -0.18, 0.14]), add(K, [0.115, -0.17, 0.08]), add(K, [0.14, -0.24, -0.06])],
        [add(K, [-0.27, -0.55, 0.05]), add(K, [-0.14, -0.43, 0.13]), add(K, [0.01, -0.31, 0.16]), add(K, [0.125, -0.25, 0.09]), add(K, [0.16, -0.3, -0.06])],
      ], { folds: 7, amp: 0.045, seed: 16, thick: 0.034, hem: 0.03, drift: 0.7, top: 0.2 });
      // coat tails over the rock at the left and behind
      drape(s, [
        [[-0.27, 0.54, -0.22], [-0.2, 0.56, -0.36], [0.05, 0.56, -0.4], [0.22, 0.55, -0.34], [0.29, 0.54, -0.12]],
        [[-0.33, 0.34, -0.2], [-0.23, 0.33, -0.47], [0.05, 0.34, -0.5], [0.25, 0.33, -0.44], [0.335, 0.32, -0.12]],
        [[-0.36, 0.06, -0.18], [-0.26, 0.1, -0.5], [0.05, 0.14, -0.53], [0.27, 0.16, -0.48], [0.355, 0.17, -0.1]],
      ], { folds: 10, amp: 0.035, seed: 11, top: 0.4, thick: 0.036, clear: false, hem: 0.03 });
    }, 0.028, 0.8);
    onHead(b, () => {
      bridge(b, 1.15);
      // thick waving shock of hair standing off brow, temples and nape
      mane(b, { brow: 0.42, temple: 0.42, edge: 0.13, locks: 5, deep: 0.006, strands: 13, fine: 0.002, wave: 1.2, thick: (t) => 0.024 + 0.012 * hump(t, 70, 40) });
      for (let i = 0; i < 52; i++) {
        const v = (i + 0.5) / 52;
        const a = i * 2.39996;
        const y = 1 - 1.7 * v;
        const q = Math.sqrt(Math.max(0, 1 - y * y));
        const n: V3 = [Math.sin(a) * q, y, Math.cos(a) * q];
        if ((n[2] > 0.5 && n[1] < 0.45) || (n[2] > 0.2 && n[1] < -0.28)) continue;
        const c: V3 = [n[0] * 0.096, 0.036 + n[1] * 0.11, -0.018 + n[2] * 0.115];
        // locks combed back and down from the crown, each ending in a hook
        const d = norm(sub([n[0] * 1.3, -1, -0.5], mul(n, n[1] * -1 - 0.5 * n[2])));
        const w = norm(cross(n, d));
        const q2 = i % 2 ? 1 : -1;
        const P = (l: number, x: number, o: number): V3 => add(c, add(add(mul(d, l), mul(w, x * q2)), mul(n, o)));
        tress(b, [P(-0.036, -0.004, 0.0), P(-0.01, 0.016, 0.009), P(0.018, 0.01, 0.011), P(0.036, -0.012, 0.008), P(0.03, -0.028, 0.011)], 0.021, 3);
      }
      for (const [x, e, l] of [[0.03, 0.045, 0.05], [0.005, 0.03, 0.036], [-0.028, -0.052, 0.045], [-0.052, -0.07, 0.03]]) lock(b, [[x, 0.125, 0.045], [x + 0.004, 0.118, 0.08], [(x + e) / 2, 0.095, 0.094], [e, 0.108 - l, 0.084]], 0.0125);
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) lock(b, [[sx * 0.082, 0.05 - i * 0.03, 0.03 - i * 0.02], [sx * 0.106, 0.02 - i * 0.03, 0.04 - i * 0.02], [sx * 0.092, -0.012 - i * 0.026, 0.05 - i * 0.022]], 0.0165);
    });
  }, 0.028);
}

/** bird of prey pressed against the rock: body, hooked head bent to `look`, the near wing raised */
function vulture(s: Sculpt, p: V3, look: V3) {
  s.piece(() => {
    s.limb(add(p, [0, -0.2, -0.08]), add(p, [0, 0.1, 0.02]), 0.15, 0.13, { k: 0.05, bump: { size: 0.07, amp: 0.014, long: 1.1 } });
    const h = lerp(p, look, 0.62);
    s.tube([add(p, [0, 0.14, 0.04]), add(lerp(p, h, 0.6), [0, 0.1, 0.03]), h], [0.1, 0.075, 0.062], { k: 0.03, bump: { size: 0.045, amp: 0.008, long: 1.1 } });
    const d = norm(sub(look, h));
    s.tube([h, add(h, mul(d, 0.075)), add(h, add(mul(d, 0.12), [0, -0.012, 0])), add(h, add(mul(d, 0.125), [0, -0.05, 0]))], [0.05, 0.034, 0.024, 0.008], { k: 0.006 });
    for (const sx of [-1, 1]) s.limb(add(p, [sx * 0.07, -0.24, 0.02]), add(p, [sx * 0.08, -0.42, 0.06]), 0.06, 0.03, { k: 0.02 });
  }, 0.025);
}

/** Prometheus bound to the rock, seen from the side he faces (+Z), origin on the podium in the pedestal's middle. Metres. */
function prometheus(s: Sculpt) {
  s.tone = BEET;
  s.piece(() => {
    s.slab([0.04, 0.5, 0.98], [0.86, 0.5, 0.72], 0.1, { rz: -2 });
    s.slab([0.3, 0.72, 0.85], [0.42, 0.46, 0.46], 0.09, { k: 0.06, ry: 10 });
    s.slab([-0.26, 0.6, 1.2], [0.4, 0.46, 0.6], 0.09, { k: 0.06, ry: -8, rx: 6 });
    s.slab([-0.42, 0.78, 0.82], [0.34, 0.62, 0.42], 0.09, { k: 0.06, ry: 14 });
    for (let i = 0; i < 40; i++) {
      const a = -2.2 + (i / 40) * 4.4;
      const y = 0.32 + ((i * 0.618) % 1) * 0.42;
      s.slab([0.02 + Math.sin(a) * 0.45, y, 0.98 + Math.cos(a) * 0.4], [0.2, 0.15, 0.17], 0.014, { k: 0.025, rx: i * 47, ry: i * 31, rz: i * 23 });
    }
  }, 0.034);
  s.piece(() => {
    const j = fig(s, [0, 0, 0], 0, {
      hair: 'curly', beard: 'curly', muscle: 1.5, girth: 1.14, headScale: 1.02, age: 0.4, lean: -13, twist: 8, side: -5, head: { yaw: -46, pitch: -16, tilt: -8 }, traits: { frown: 0.8, nose: 1.1, brow: 1.2 }, shout: true,
      pelvis: [0.08, 0.93, 1.22], footL: [0.0, 0.115, 1.99], kneeL: [0.3, 0.9, 1], footR: [-0.24, 0.74, 1.6], kneeR: [-0.7, 1, 0.5], toes: 6,
      handL: [0.34, 0.92, 0.66], elbowL: [1, -0.1, -0.35], fistL: true, handR: [-0.5, 1.14, 0.72], elbowR: [-1, -0.1, -0.6], fistR: true,
    }, 1.46);
    // cloth he sits on, drawn over the right thigh and falling between the legs
    const cl = (g: V3[][], o: DrapeOpt) => s.detail(() => drape(s, g, { thick: 0.05, ...o }), 0.03, 0.8);
    cl([
      [[0.42, 0.93, 0.9], [0.4, 0.98, 1.15], [0.2, 1.0, 1.36], [-0.05, 1.03, 1.4]],
      [[0.5, 0.78, 1.12], [0.36, 0.78, 1.42], [0.12, 0.8, 1.52], [-0.12, 0.86, 1.52]],
      [[0.52, 0.48, 1.3], [0.36, 0.45, 1.56], [0.12, 0.46, 1.6], [-0.14, 0.52, 1.56]],
      [[0.55, 0.2, 1.4], [0.42, 0.14, 1.66], [0.16, 0.14, 1.66], [-0.08, 0.24, 1.56]],
      [[0.66, 0.04, 1.46], [0.55, 0.03, 1.78], [0.28, 0.03, 1.8], [0.1, 0.05, 1.68]],
    ], { folds: 7, amp: 0.05, top: 0.3, seed: 5, drift: 0.8, hem: 0.03 });
    cl([
      [[0.18, 1.1, 1.12], [0.05, 1.09, 1.28], [-0.12, 1.06, 1.3]],
      [[0.1, 1.08, 1.4], [-0.06, 1.16, 1.42], [-0.24, 1.14, 1.28]],
      [[0.08, 0.86, 1.6], [-0.1, 1.0, 1.62], [-0.3, 1.08, 1.4]],
    ], { folds: 4, amp: 0.03, top: 0.5, seed: 9 });
    // fetters
    chainLinks(s, [j.handR, [-0.42, 0.95, 0.62], [-0.1, 0.9, 0.6], [0.2, 0.86, 0.6], j.handL], 0.03);
  }, 0.036);
  vulture(s, [-0.62, 0.86, 1.12], [-0.12, 1.12, 1.36]);
  s.detail(() => {
    feathers(s, [-0.6, 0.98, 1.05], [-0.42, 0.8, 0.1], [-0.35, -1, 0.05], 0.68, 7, 1.35);
    feathers(s, [-0.52, 0.98, 0.92], [0.1, 1, -0.35], [-0.2, -1, -0.15], 0.62, 7, 1.2);
  }, 0.026, 0.7);
}
/** chain of round links hanging through pts */
function chainLinks(s: Sculpt, pts: V3[], r: number, m?: string) {
  const c = spline(pts, 12);
  s.detail(() => {
    let left = 0;
    let i = 0;
    for (let k = 1; k < c.length; k++) {
      const L = len(sub(c[k], c[k - 1]));
      const d = norm(sub(c[k], c[k - 1]));
      const x = norm(cross(d, Math.abs(d[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0]));
      for (; left < L; left += r * 1.5) s.ring(lerp(c[k - 1], c[k], left / L), r * 0.8, r * 0.34, i++ % 2 ? x : cross(d, x), { m, k: 0.002 });
      left -= L;
    }
  }, 0.02, 0.7);
}

/** Victory seated on the rock, wreath held up toward the front of the monument. Same frame as prometheus(). */
function nike(s: Sculpt) {
  s.tone = BEET;
  s.piece(() => {
    s.slab([0.02, 0.48, 0.98], [0.84, 0.5, 0.74], 0.1, { rz: 2 });
    s.slab([-0.3, 0.56, 1.12], [0.4, 0.5, 0.62], 0.09, { k: 0.06, ry: 12 });
    for (let i = 0; i < 36; i++) {
      const a = -2.2 + (i / 36) * 4.4;
      s.slab([0.02 + Math.sin(a) * 0.44, 0.3 + ((i * 0.618) % 1) * 0.4, 0.98 + Math.cos(a) * 0.38], [0.2, 0.15, 0.17], 0.014, { k: 0.025, rx: i * 47, ry: i * 31, rz: i * 23 });
    }
  }, 0.034);
  s.detail(() => {
    // wings folded behind her, their wrists standing above the shoulders
    feathers(s, [-0.08, 1.3, 0.76], [-0.85, 0.62, -0.06], [-0.1, -1, 0.02], 0.52, 7, 2.5);
    feathers(s, [0.18, 1.3, 0.76], [0.85, 0.56, -0.06], [0.1, -1, 0.02], 0.52, 7, 2.5);
  }, 0.026, 0.7);
  s.piece(() => {
    const j = fig(s, [0, 0, 0], 0, {
      female: true, dress: 'nude', muscle: 0, girth: 1.08, hair: 'none', headScale: 1.08, lean: -4, side: 3, twist: -22, head: { yaw: -34, pitch: 0, tilt: 2 }, traits: { nose: 1.05, chin: 1.05, jaw: 0.95 },
      pelvis: [0.05, 0.88, 1.02], footL: [0.17, 0.1, 1.72], kneeL: [0.35, 0.8, 1], footR: [-0.13, 0.13, 1.46], kneeR: [-0.3, 0.7, 1], toes: 6,
      handR: [-0.7, 1.86, 0.98], elbowR: [-0.5, -0.8, 0.2], palmR: { palm: [-0.5, 0.3, 0.6], dir: [-0.35, 0.9, 0.1], curl: 0.6, spread: 0.2 },
      handL: [0.21, 0.99, 1.36], elbowL: [1, -0.2, -0.5], palmL: { palm: [0, -1, 0.1], dir: [-0.45, -0.3, 0.8], curl: 0.35, spread: 0.2 },
    }, 1.38);
    const W = add(j.gripR, [-0.03, 0.19, 0.0]);
    s.detail(() => wreath(s, W, 0.155, [0.25, 0.1, 1], 0.075), 0.017, 0.6);
    const X = norm(sub(j.shoulderL, j.shoulderR));
    const Z = norm(cross(X, norm(sub(j.neck, j.pelvis))));
    const Y = cross(Z, X);
    const T = (x: number, y: number, z: number): V3 => add(j.pelvis, mul(add(add(mul(X, x), mul(Y, y)), mul(Z, z)), 1.38));
    const cl = (g: V3[][], o: DrapeOpt, c = 0.028) => s.detail(() => drape(s, g, { thick: 0.032, ...o }), c, 0.8);
    // chiton: bodice slipping into a V at the neck, overfold blousing at the girdle, sleeves pinned along the arms
    const ring = (y: number, rx: number, rz: number, z = 0) => hoop([0, 0, 0], rx, rz, 0, 360, 14).map((q) => T(q[0], y - (q[2] > 0.06 && y > 0.45 ? 0.07 : 0), q[2] + z));
    cl([ring(0.53, 0.115, 0.095, 0.01), ring(0.45, 0.165, 0.13, 0.01), ring(0.35, 0.155, 0.16, 0.015), ring(0.22, 0.14, 0.135, 0.01), ring(0.15, 0.13, 0.12, 0.01)], { closed: true, folds: 17, amp: 0.018, top: 0.6, seed: 3, fall: 0.35 });
    cl([ring(0.17, 0.135, 0.125, 0.01), ring(0.11, 0.175, 0.17, 0.01), ring(0.05, 0.185, 0.18, 0.01), ring(0.02, 0.165, 0.16, 0.01)], { closed: true, folds: 15, amp: 0.024, top: 0.4, seed: 8, fall: 0.4 });
    for (const sg of [-1, 1]) {
      const [S, E, A] = sg > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR];
      s.detail(() => around(s, sg > 0 ? [S, lerp(S, E, 0.5), lerp(E, S, 0.05), lerp(E, A, 0.45)] : [lerp(S, E, -0.05), lerp(S, E, 0.3), lerp(S, E, 0.62)], sg > 0 ? [0.115, 0.115, 0.11, 0.095] : [0.12, 0.115, 0.13], { folds: 7, amp: 0.024, top: 0.5, seed: 5 + sg, thick: 0.032, drift: 1 }), 0.028, 0.8);
    }
    const [L, R] = [j.kneeL, j.kneeR];
    // mantle round the hips and over the knees, breaking on the podium
    cl([
      [T(0.2, 0.06, -0.02), T(0.13, 0.1, 0.13), T(0.0, 0.1, 0.16), T(-0.13, 0.08, 0.13), T(-0.21, 0.04, -0.02)],
      [add(lerp(j.pelvis, L, 0.6), [0.2, 0.05, -0.04]), add(lerp(j.pelvis, L, 0.62), [0.06, 0.17, 0.0]), [0.06, 1.0, 1.36], add(lerp(j.pelvis, R, 0.62), [-0.05, 0.16, 0.0]), add(lerp(j.pelvis, R, 0.6), [-0.2, 0.0, -0.04])],
      [add(L, [0.18, -0.02, 0.0]), add(L, [0.05, 0.12, 0.05]), add(lerp(L, R, 0.5), [0, 0.0, 0.06]), add(R, [-0.03, 0.12, 0.05]), add(R, [-0.18, -0.03, 0.0])],
      [add(L, [0.2, -0.28, 0.04]), add(L, [0.07, -0.14, 0.13]), add(lerp(L, R, 0.5), [0, -0.2, 0.12]), add(R, [-0.02, -0.14, 0.13]), add(R, [-0.2, -0.26, 0.03])],
      [[0.42, 0.32, 1.6], [0.26, 0.28, 1.82], [0.05, 0.3, 1.76], [-0.16, 0.28, 1.72], [-0.36, 0.32, 1.42]],
      [[0.44, 0.04, 1.6], [0.32, 0.13, 1.83], [0.06, 0.1, 1.8], [-0.16, 0.04, 1.76], [-0.38, 0.04, 1.44]],
    ], { folds: 11, amp: 0.05, top: 0.28, seed: 7, drift: 1.2, hem: 0.02, fall: 0.75 }, 0.03);
    // heavy folds hanging over the rock at her right
    cl([[[-0.2, 0.93, 1.0], [-0.34, 0.9, 1.1], [-0.36, 0.88, 1.28]], [[-0.4, 0.7, 1.0], [-0.44, 0.7, 1.18], [-0.38, 0.68, 1.42]], [[-0.44, 0.3, 1.06], [-0.46, 0.28, 1.24], [-0.38, 0.28, 1.5]], [[-0.44, 0.04, 1.12], [-0.42, 0.04, 1.32], [-0.32, 0.04, 1.54]]], { folds: 4, amp: 0.05, top: 0.2, seed: 12, hem: 0.03 }, 0.03);
    // hair waved back from the brow into a knot high on the back of the head
    const hX = norm(cross(j.headUp, j.look));
    const k = 1.38 * 1.08;
    const H = (x: number, y: number, z: number): V3 => add(j.head, mul(add(add(mul(hX, x), mul(j.headUp, y)), mul(j.look, z)), k));
    s.detail(() => {
      s.ell(H(0, 0.042, -0.026), [0.08 * k, 0.088 * k, 0.094 * k], { k: 0.01, basis: [hX, j.headUp, j.look] });
      for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) {
        const y0 = 0.125 - i * 0.021;
        const p = spline([H(sx * (0.004 + i * 0.013), y0, 0.074 - i * 0.007), H(sx * (0.046 + i * 0.008), y0 + 0.004, 0.044 - i * 0.008), H(sx * (0.07 + i * 0.003), 0.085 - i * 0.017, -0.02), H(sx * 0.05, 0.07 - i * 0.008, -0.085)], 4);
        s.tube(p, p.map((_, q) => k * (0.0115 + 0.0025 * Math.sin(q * 1.7 + i))), { k: 0.004 });
      }
      for (let i = 0; i < 9; i++) { const a = i * 0.7; s.ell(H(Math.cos(a) * 0.024, 0.075 + Math.sin(a) * 0.026, -0.122 - 0.004 * (i % 3)), [0.021 * k, 0.018 * k, 0.026 * k], { k: 0.005, rz: i * 50 }); }
      for (const sx of [-0.4, 0.6]) lockTube(s, [H(sx * 0.03, 0.05, -0.12), H(sx * 0.05, 0.0, -0.115), H(sx * 0.04, -0.05, -0.1), H(sx * 0.07, -0.1, -0.09)], 0.015 * k);
      // curls and a diadem over the brow
      for (const x of [-0.02, 0, 0.02]) s.ring(H(x, 0.136, 0.04), 0.014 * k, 0.0065 * k, sub(H(0.2, 0, 1), H(0, 0, 0)), { k: 0.003 });
    }, 0.0125, 0.5);
  }, 0.034);
}
const lockTube = (s: Sculpt, pts: V3[], r: number) => { const p = spline(pts, 4); s.tube(p, p.map((_, i) => r * (1 - 0.7 * (i / (p.length - 1)) ** 2)), { k: 0.004 }); };

/** the putti on the podium (top at y = 0), monument frame. Height about 1 m. */
function musicPutti(s: Sculpt) {
  s.tone = BEET;
  const boy = (x: number, z: number, ry: number, fn: () => void, scale = 0.66) => s.at({ pos: [x, 0, z], ry, scale }, () => s.piece(fn, 0.026));
  const cloth = (g: V3[][], o: DrapeOpt) => s.detail(() => drape(s, g, { thick: 0.028, ...o }), 0.024, 0.8);
  // front left: boy with the long clarinet stood on the ground
  boy(-0.92, 1.0, -14, () => {
    const { T, j } = cherub(s, { hair: 'wavy', side: 5, lean: 3, head: { yaw: 24, pitch: 22, tilt: 10 }, footL: [0.1, 0.06, 0.05], footR: [-0.1, 0.06, 0.0], toes: 14, handR: [-0.33, 0.68, 0.12], holdR: [0.05, 1, -0.05], elbowR: [-1, 0, -0.5], handL: [0.3, 0.95, -0.12], elbowL: [1, -0.3, -0.4] });
    s.tube([add(j.gripR, [0, 0.08, 0]), add(j.gripR, [-0.01, -0.3, 0.01]), [-0.36, 0.07, 0.16], [-0.365, 0.0, 0.165]], [0.02, 0.024, 0.032, 0.06], { k: 0.004 });
    for (const y of [0.18, 0.36, 0.52]) s.ring(add(lerp([-0.365, 0, 0.165], j.gripR, y / 0.68), [0, 0, 0]), 0.03, 0.009, [0.05, 1, -0.05], { k: 0.003 });
    cloth([[T(-0.17, 0.13, 0.05), T(-0.08, 0.06, 0.16), T(0.06, -0.02, 0.17), T(0.16, -0.05, 0.08)], [T(-0.19, 0.02, 0.05), T(-0.08, -0.04, 0.2), T(0.07, -0.11, 0.2), T(0.18, -0.14, 0.08)], [T(-0.18, -0.1, 0.04), T(-0.08, -0.16, 0.2), T(0.09, -0.27, 0.2), T(0.2, -0.32, 0.08)]], { folds: 5, amp: 0.02, seed: 3, hem: 0.03, top: 0.6 });
    cloth([[T(-0.16, 0.13, 0.06), T(-0.2, 0.1, -0.06), T(-0.08, 0.05, -0.16), T(0.1, 0, -0.17)], [T(-0.24, -0.1, 0.0), T(-0.26, -0.1, -0.1), T(-0.1, -0.12, -0.24), T(0.12, -0.16, -0.24)], [T(-0.28, -0.36, 0.0), T(-0.28, -0.38, -0.12), T(-0.12, -0.42, -0.26), T(0.12, -0.44, -0.24)]], { folds: 6, amp: 0.03, seed: 8, hem: 0.03, top: 0.4 });
  });
  // the boy in the crested helmet, hand to the visor, cloak flying out beside him
  boy(-0.6, 1.08, -6, () => {
    const { T, j, H } = cherub(s, { side: -5, lean: -2, hair: 'wavy', head: { yaw: -10, pitch: 2, tilt: -8 }, footR: [-0.21, 0.06, 0.12], footL: [0.13, 0.06, 0.0], kneeR: [-0.4, 0.2, 1], toes: 14, handL: [0.12, 1.3, 0.18], elbowL: [1, -0.25, 0.25], fistL: true, handR: [-0.3, 1.0, 0.0], elbowR: [-1, -0.2, -0.3] });
    s.detail(() => {
      s.ell(H(0, 0.075, -0.02), [0.135, 0.12, 0.155], { k: 0.004 });
      s.sheet([[H(-0.1, 0.075, 0.06), H(-0.05, 0.085, 0.105), H(0.05, 0.085, 0.105), H(0.1, 0.075, 0.06)], [H(-0.105, 0.115, 0.08), H(-0.05, 0.135, 0.14), H(0.05, 0.135, 0.14), H(0.105, 0.115, 0.08)]], 0.018, { k: 0.004 });
      const c = [[0.145, 0.06], [0.2, 0.0], [0.19, -0.08], [0.12, -0.15], [0.03, -0.17]];
      s.tube(spline(c.map(([y, z]) => H(0, y, z)), 3), 0.022, { k: 0.004 });
      s.sheet([c.map(([y, z]) => H(0, y, z)), c.map(([y, z]) => H(0, y * 1.25 + 0.015, z * 1.3 - 0.01))], 0.026, { k: 0.004 });
    }, 0.02, 0.7);
    s.tube(spline([T(-0.13, 0.46, 0.06), T(-0.04, 0.34, 0.13), T(0.08, 0.24, 0.14), T(0.18, 0.14, 0.04)], 4), 0.013, { k: 0.004 });
    cloth([[T(0.1, 0.52, -0.06), T(0.18, 0.46, -0.05), T(0.22, 0.42, 0.0)], [T(0.12, 0.3, -0.16), T(0.26, 0.28, -0.1), T(0.34, 0.26, 0.0)], [T(0.12, 0.02, -0.18), T(0.28, 0.02, -0.12), T(0.38, 0.0, 0.02)], [T(0.16, -0.3, -0.2), T(0.36, -0.28, -0.12), T(0.54, -0.22, 0.03)]], { folds: 6, amp: 0.035, seed: 5, hem: 0.03, top: 0.3 });
    s.tube(spline([T(-0.05, 0.54, 0.06), T(0.06, 0.54, 0.08), T(0.16, 0.48, 0.0)], 4), 0.028, { k: 0.008, folds: { n: 3, amp: 0.006, twist: 1 } });
  });
  // winged boy kneeling in the middle with the lute
  boy(0.06, 1.05, -8, () => {
    const { T, j } = cherub(s, { pelvis: [0.08, 0.31, 0], lean: 4, side: -3, hair: 'wavy', head: { yaw: -12, pitch: -4, tilt: -6 }, footR: [-0.46, 0.06, 0.12], kneeR: [-0.5, 1, 0.5], footL: [0.3, 0.05, -0.12], kneeL: [0.05, -0.5, 1], toes: 6, handR: [-0.37, 0.79, 0.2], elbowR: [-0.6, -0.5, -0.3], fistR: true, handL: [-0.1, 0.44, 0.28], elbowL: [1, -0.3, 0.1], palmL: { palm: [-0.2, -0.5, -0.8], dir: [-1, 0, 0], curl: 0.6 } });
    s.ell([0.12, 0.09, 0.1], [0.11, 0.09, 0.17], { k: 0.04 });
    const [a, b] = [[-0.12, 0.14, 0.26] as V3, j.gripR];
    s.ell(a, [0.19, 0.145, 0.09], { rz: 14, k: 0.01 });
    s.tube([add(a, [-0.08, 0.1, 0.01]), lerp(a, b, 0.55), b, add(b, [-0.035, 0.12, -0.01])], [0.05, 0.026, 0.022, 0.03], { k: 0.02 });
    s.detail(() => {
      s.ring(a, 0.165, 0.012, [0.1, 0.05, 1], { k: 0.003 });
      s.slab(add(a, [-0.01, 0.055, 0.088]), [0.13, 0.03, 0.02], 0.004, { rz: 5, k: 0.002 });
      for (const x of [-0.09, -0.03, 0.03, 0.09]) s.tube([add(a, [x * 0.5, 0.03, 0.09]), add(a, [x, -0.05, 0.086]), add(a, [x * 0.9, -0.12, 0.055])], 0.007, { k: 0.006 });
      // bow lying across the neck of the lute
      s.limb(add(b, [-0.03, -0.03, 0.04]), T(-0.08, 0.4, 0.14), 0.013, 0.013, { k: 0.002 });
      for (const sx of [-1, 1]) feathers(s, T(sx * 0.05, 0.42, -0.1), sub(T(sx * 0.95, 0.34, -0.3), j.pelvis), sub(T(sx * 0.3, -0.9, -0.1), j.pelvis), 0.42, 5, 0.95);
    }, 0.016, 0.7);
    // quiver at his hip
    s.limb(T(0.17, 0.16, -0.05), T(0.36, 0.23, 0.02), 0.04, 0.055, { k: 0.006 });
    for (const [x, y] of [[0, 0], [0.03, 0.02], [-0.02, 0.03], [0.01, -0.025]]) s.limb(T(0.34, 0.22 + y, 0.02 + x), T(0.44, 0.25 + y * 1.3, 0.04 + x * 1.3), 0.014, 0.018, { k: 0.002 });
  });
  // front right: boy with the lowered torch, arm round the flute player
  boy(0.66, 1.1, 0, () => {
    const { T, j } = cherub(s, { hair: 'wavy', side: -4, lean: 2, twist: 6, head: { yaw: -16, pitch: 20, tilt: 6 }, footR: [-0.17, 0.06, 0.1], footL: [0.15, 0.06, 0.05], kneeR: [-0.3, 0, 1], toes: 16, handR: [-0.36, 0.72, 0.14], holdR: [0.55, 0.6, -0.3], elbowR: [-1, 0, -0.4], handL: [0.37, 0.78, 0.14], elbowL: [0.6, -0.5, 0.2] });
    const g = j.gripR;
    s.limb(add(g, [0.1, 0.11, -0.05]), add(g, [-0.07, -0.09, 0.04]), 0.02, 0.034, { k: 0.004 });
    for (let i = 0; i < 9; i++) s.tube(spline([add(g, [-0.06, -0.08, 0.04]), add(g, [-0.1 + 0.05 * Math.sin(i * 2.4), -0.14, 0.06 + 0.05 * Math.cos(i * 2.4)]), add(g, [-0.13 + 0.07 * Math.sin(i * 2.4 + 0.6), -0.22 - 0.02 * (i % 3), 0.06 + 0.05 * Math.cos(i * 2.4 + 0.6)])], 3), 0.02, { k: 0.006 });
    cloth([[T(0.2, 0.12, 0.02), T(0.13, 0.06, 0.15), T(0.0, 0.0, 0.19), T(-0.08, -0.03, 0.18)], [T(0.26, 0.0, 0.04), T(0.15, -0.06, 0.2), T(0.02, -0.1, 0.23), T(-0.07, -0.1, 0.2)], [T(0.24, -0.16, 0.06), T(0.1, -0.24, 0.22), T(-0.01, -0.3, 0.2), T(-0.09, -0.3, 0.16)], [[0.06, 0.18, 0.14], [0.0, 0.12, 0.17], [-0.06, 0.08, 0.16], [-0.11, 0.05, 0.12]]], { folds: 6, amp: 0.03, seed: 9, hem: 0.03, top: 0.4 });
  });
  boy(0.98, 1.0, 24, () => {
    const { T, j, H } = cherub(s, { side: -4, lean: 4, head: { yaw: -16, pitch: 14, tilt: -10 }, footL: [-0.13, 0.27, 0.24], kneeL: [0.35, 0.4, 1], footR: [-0.03, 0.06, -0.05], toes: 6, handR: [-0.05, 1.05, 0.29], fistR: true, elbowR: [-1, -0.4, 0.1], handL: [-0.02, 0.84, 0.3], elbowL: [1, -0.5, -0.1], fistL: true });
    s.detail(() => s.tube([H(0, -0.03, 0.105), lerp(H(0, -0.03, 0.105), j.gripR, 0.6), add(j.gripR, [0.01, -0.02, 0.01]), add(lerp(H(0, -0.03, 0.105), j.gripR, 1.35), [0, 0, 0.01])], [0.016, 0.02, 0.022, 0.04], { k: 0.003 }), 0.015, 0.7);
    cloth([[T(-0.1, 0.5, -0.1), T(-0.2, 0.4, -0.06), T(-0.23, 0.3, 0.04)], [T(-0.1, 0.25, -0.17), T(-0.24, 0.2, -0.08), T(-0.26, 0.14, 0.08)], [T(-0.05, -0.06, -0.18), T(-0.2, -0.04, -0.12), T(-0.24, -0.03, 0.08)], [T(0.0, -0.4, -0.2), T(-0.16, -0.36, -0.16), T(-0.22, -0.3, 0.02)]], { folds: 5, amp: 0.028, seed: 6, hem: 0.03, top: 0.4 });
    cloth([[T(-0.2, 0.06, 0.04), T(-0.05, 0.02, 0.17), T(0.14, 0.04, 0.12)], [T(-0.2, -0.05, 0.06), T(-0.03, -0.06, 0.24), T(0.17, -0.04, 0.18)], [T(-0.18, -0.2, 0.08), T(-0.04, -0.16, 0.26), T(0.12, -0.14, 0.26)]], { folds: 4, amp: 0.022, seed: 2, hem: 0.03, top: 0.6 });
  });
  // back corner by Prometheus: boy leaning his cheek on his arm, hands low before him
  boy(-1.1, -1.0, -95, () => {
    const { T, j } = cherub(s, { hair: 'wavy', side: -6, lean: 4, head: { yaw: 8, pitch: 6, tilt: -12 }, footL: [0.17, 0.06, 0.02], footR: [-0.14, 0.2, 0.18], kneeR: [-0.3, 0.6, 1], toes: 12, handR: [-0.13, 0.84, 0.3], elbowR: [-1, -0.2, -0.2], fistR: true, handL: [-0.12, 1.16, 0.22], elbowL: [1, 0.1, 0.4], fistL: true });
    s.slab([-0.18, 0.07, 0.16], [0.36, 0.14, 0.36], 0.04, { k: 0.02, ry: 12 });
    cloth([[T(-0.2, 0.04, 0.02), T(-0.08, 0.04, 0.17), T(0.05, -0.02, 0.17)], [T(-0.24, -0.04, 0.1), T(-0.1, 0.02, 0.28), T(0.03, -0.12, 0.24)], [T(-0.26, -0.26, 0.12), T(-0.12, -0.2, 0.34), T(0.03, -0.3, 0.24)]], { folds: 5, amp: 0.028, seed: 4, hem: 0.03, top: 0.4 });
  });
  // beside him, facing back: boy holding up a bearded mask over a hanging cloth
  boy(-0.8, -1.16, 184, () => {
    const { T } = cherub(s, { hair: 'wavy', side: 4, lean: 2, head: { yaw: -8, pitch: 16, tilt: -4 }, footR: [-0.3, 0.06, 0.14], kneeR: [-0.5, 0.1, 1], footL: [0.12, 0.06, 0.02], toes: 14, handR: [-0.42, 0.93, 0.14], elbowR: [-0.7, 0.3, -0.6], palmR: { palm: [0, -1, 0.2], dir: [-0.8, -0.3, 0.4], curl: 0.5 }, handL: [0.3, 0.74, 0.06], elbowL: [1, 0, -0.5] });
    cloth([[[-0.24, 0.98, 0.02], [-0.36, 0.95, 0.08], [-0.52, 0.86, 0.1]], [[-0.22, 0.66, -0.04], [-0.36, 0.62, 0.06], [-0.54, 0.6, 0.08]], [[-0.18, 0.3, -0.08], [-0.34, 0.3, 0.02], [-0.5, 0.32, 0.06]], [[-0.08, 0.02, -0.1], [-0.28, 0.02, 0.02], [-0.44, 0.03, 0.06]]], { folds: 5, amp: 0.035, seed: 4, hem: 0.03, top: 0.3 });
    s.tube(spline([T(0.12, 0.5, -0.05), T(0.1, 0.36, -0.14), T(-0.1, 0.34, -0.15), [-0.24, 0.96, 0.02]], 3), 0.035, { k: 0.01 });
    s.at({ pos: [-0.43, 0.68, 0.18], ry: -24, rx: 8 }, () => s.detail(() => {
      s.ell([0, 0, 0], [0.13, 0.18, 0.09]);
      s.ell([0, -0.055, 0.09], [0.04, 0.03, 0.04], { cut: true, k: 0.008 });
      s.tube([[0, 0.06, 0.085], [0, 0.0, 0.125]], [0.018, 0.028], { k: 0.012 });
      for (const sx of [-1, 1]) { s.ell([sx * 0.048, 0.045, 0.09], [0.024, 0.013, 0.02], { cut: true, k: 0.006 }); s.tube([[sx * 0.015, 0.075, 0.1], [sx * 0.055, 0.088, 0.09], [sx * 0.095, 0.06, 0.06]], 0.014, { k: 0.008 }); }
      for (let q = 0; q < 2; q++) for (let i = 0; i < 20; i++) { const a = (i + q / 2) * 18 * R; const w = 1 + 0.18 * q; s.ball([Math.sin(a) * 0.135 * w, Math.cos(a) * 0.19 * w - 0.01, 0.045 - q * 0.04], 0.03, { k: 0.006 }); }
    }, 0.018, 0.8));
  });
  // the swan in the middle of the back
  s.at({ pos: [0.07, 0, -1.17] }, () => s.piece(() => {
    s.ell([0.02, 0.19, 0], [0.42, 0.19, 0.19]);
    s.ell([0.3, 0.2, 0], [0.18, 0.18, 0.155], { k: 0.06 });
    for (const sz of [-1, 1]) s.ell([-0.12, 0.38, sz * 0.12], [0.3, 0.2, 0.09], { rz: -14, k: 0.03 });
    const n = spline([[0.36, 0.22, 0], [0.32, 0.4, -0.01], [0.3, 0.56, -0.02], [0.29, 0.68, -0.03], [0.2, 0.735, -0.035], [0.11, 0.69, -0.04]] as V3[], 4);
    s.tube(n, n.map((_, i) => 0.095 - 0.05 * Math.min(1, (i / (n.length - 1)) * 1.6)), { k: 0.04 });
    s.ell([0.12, 0.695, -0.04], [0.07, 0.05, 0.045], { rz: 32, k: 0.02 });
    s.detail(() => {
      s.tube([[0.08, 0.675, -0.04], [0.0, 0.625, -0.045], [-0.05, 0.6, -0.048]], [0.034, 0.024, 0.014], { k: 0.01, squash: [[0, 1, 0], 0.7] });
      s.ball([0.075, 0.71, -0.04], 0.018, { k: 0.01 });
      for (const sz of [-1, 1]) s.ball([0.1, 0.71, -0.04 + sz * 0.042], 0.01, { k: 0.003 });
    }, 0.012, 0.6);
    s.detail(() => {
      for (const sz of [-1, 1]) {
        for (let q = 0; q < 5; q++) for (let i = 0; i < 6; i++) {
          // rows of overlapping feathers over the raised wing
          const x = 0.12 - 0.085 * i - 0.03 * (q % 2), y = 0.555 - 0.085 * q + 0.008 * i, u = ((x + 0.12) / 0.32) ** 2 + ((y - 0.38 + 0.25 * (x + 0.12)) / 0.21) ** 2;
          const z = 0.12 + 0.095 * Math.sqrt(Math.max(0, 1 - u));
          s.tube([[x + 0.03, y + 0.02, sz * (z - 0.012)], [x - 0.03, y - 0.015, sz * (z + 0.006)], [x - 0.1, y - 0.05, sz * (z - 0.002)]], [0.026, 0.042, 0.016], { k: 0.003, squash: [[0, 0, 1], 0.5] });
        }
        for (let i = 0; i < 5; i++) s.tube([[-0.2, 0.42 - 0.055 * i, sz * 0.17], [-0.38, 0.38 - 0.055 * i, sz * 0.14], [-0.54 + 0.02 * i, 0.34 - 0.05 * i, sz * 0.07]], [0.03, 0.036, 0.014], { k: 0.003 });
      }
      for (let i = -2; i <= 2; i++) s.tube([[-0.32, 0.22, i * 0.03], [-0.5, 0.28, i * 0.045], [-0.62, 0.37 - 0.02 * Math.abs(i), i * 0.05]], [0.035, 0.036, 0.014], { k: 0.003 });
    }, 0.016, 0.8);
  }, 0.024));
  // back corner by Victory: the pan pipes and the boy with the garland of vine
  boy(1.1, -1.02, 150, () => {
    const { T, j, H } = cherub(s, { lean: 16, side: 6, head: { yaw: 14, pitch: 12, tilt: 8 }, footR: [-0.12, 0.06, 0.06], footL: [0.12, 0.13, 0.12], kneeL: [0.4, 0.3, 1], toes: 8, handL: [0.12, 1.12, 0.36], elbowL: [1, -0.5, 0.1], fistL: true, handR: [-0.02, 1.08, 0.36], elbowR: [-1, -0.6, 0.1], fistR: true });
    const c = add(H(0, -0.035, 0.125), [0, -0.01, 0]);
    const X = norm(cross(j.headUp, j.look));
    s.detail(() => { for (let i = 0; i < 7; i++) s.limb(add(c, mul(X, (i - 3) * 0.024)), add(add(c, mul(X, (i - 3) * 0.024)), [0, -0.17 + i * 0.014, 0.02]), 0.0155, 0.0155, { k: 0.002 }); }, 0.015, 0.7);
  });
  boy(0.74, -1.12, 138, () => {
    s.slab([0.02, 0.17, 0.0], [0.52, 0.34, 0.46], 0.07, { ry: 8 });
    for (let i = 0; i < 12; i++) s.slab([Math.sin(i * 0.8) * 0.2, 0.12 + 0.12 * ((i * 0.618) % 1), Math.cos(i * 0.8) * 0.17], [0.2, 0.16, 0.18], 0.012, { k: 0.02, rx: i * 47, ry: i * 31, rz: i * 23 });
    const { T, j } = cherub(s, { pelvis: [0, 0.44, -0.02], lean: -2, side: 4, head: { yaw: 20, pitch: -20, tilt: 10 }, footL: [0.14, 0.06, 0.36], kneeL: [0.2, 0.5, 1], footR: [-0.12, 0.14, 0.34], kneeR: [-0.3, 0.5, 1], handL: [0.2, 0.62, 0.22], elbowL: [1, 0, -0.3], handR: [-0.17, 0.66, 0.22], elbowR: [-1, 0, -0.3] });
    s.tube([[-0.3, 0.3, 0.12], [-0.36, 0.2, 0.22], [-0.38, 0.12, 0.28], [-0.39, 0.09, 0.31]], [0.09, 0.12, 0.07, 0.085], { k: 0.01 });
    s.tube([[-0.39, 0.09, 0.31], [-0.4, 0.03, 0.36], [-0.41, 0.0, 0.4]], [0.05, 0.055, 0.07], { k: 0.01 });
    s.detail(() => {
      const g = spline([j.handR, T(-0.07, 0.04, 0.2), T(0.08, 0.02, 0.21), j.handL, add(j.kneeL, [0.08, -0.02, 0.02])], 6);
      s.tube(g, 0.05, { k: 0.01 });
      g.forEach((p, i) => { for (let q = 0; q < 3; q++) { const a = i * 2.4 + q * 2.1; const e = add(p, [Math.cos(a) * 0.085, Math.sin(a) * 0.075, 0.03 + 0.03 * Math.sin(a * 1.7)]); s.tube([p, lerp(p, e, 0.7), e], [0.02, 0.032, 0.008], { k: 0.003 }); } });
    }, 0.022, 0.7);
  });
}

const MB = '#4a504d';
/** outline of a square of half width h whose sides step back by r between corner piers w wide */
function pierPlan(h: number, w: number, r: number): O2 {
  const out: O2 = [];
  for (let i = 0; i < 4; i++) for (const [x, z] of [[-h, h], [-h + w, h], [-h + w, h - r], [h - w, h - r], [h - w, h]]) {
    const p = rotY([x, 0, z], i * 90);
    out.push([p[0], p[2]]);
  }
  return out;
}
/** acanthus leaf springing from a drum of radius r at y0, h high, its tip curling out by l */
function acanthus(s: Sculpt, y0: number, r: number, h: number, l: number, w: number, m = MB) {
  const pts = spline([[0, y0, r], [0, y0 + h * 0.6, r + l * 0.12], [0, y0 + h, r + l * 0.55], [0, y0 + h * 0.97, r + l * 1.05], [0, y0 + h * 0.8, r + l]], 3);
  const n = pts.length - 1;
  s.tube(pts, pts.map((_, i) => w * (i / n < 0.7 ? 0.85 + 0.25 * Math.sin((i / n) * 4.2) : 1 - 0.75 * ((i / n - 0.7) / 0.3))), { m, k: 0.006, squash: [[0, 0.25, 1], 0.42], folds: { n: 5, amp: w * 0.16 } });
  for (const q of [-1, 1]) for (const [t, d] of [[0.4, 1.15], [0.75, 1.1]]) s.tube([[q * w * 0.5, y0 + h * (t - 0.2), r + l * 0.1], [q * w * d, y0 + h * t, r + l * 0.2], [q * w * (d + 0.15), y0 + h * (t + 0.03), r + l * 0.48]], [w * 0.4, w * 0.34, w * 0.14], { m, k: 0.006 });
}
/** winged cherub's head on a wall facing +Z */
function cherubHead(s: Sculpt, p: V3, r: number, m = MB) {
  const o = { m, k: r * 0.12 };
  s.ell(add(p, [0, 0, r * 0.55]), [r * 0.85, r, r * 0.85], o);
  for (const x of [-1, 1]) {
    s.ell(add(p, [x * r * 0.38, -r * 0.3, r * 1.2]), [r * 0.32, r * 0.3, r * 0.22], o);
    s.ball(add(p, [x * r * 0.32, r * 0.12, r * 1.36]), r * 0.14, { cut: true, k: r * 0.08 });
    for (let i = 0; i < 3; i++) s.tube([add(p, [x * r * 0.7, -r * 0.35, 0.2 * r]), add(p, [x * r * (1.7 + i * 0.1), r * (0.75 - i * 0.55), r * 0.35]), add(p, [x * r * (2.6 - i * 0.3), r * (0.5 - i * 0.65), r * 0.1])], [r * 0.34, r * 0.32, r * 0.1], { ...o, squash: [[0, 0, 1], 0.5] });
  }
  s.ell(add(p, [0, -r * 0.12, r * 1.4]), [r * 0.13, r * 0.18, r * 0.16], o);
  for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.52; s.ball(add(p, [Math.cos(a) * r * 0.82, r * 0.25 + Math.sin(a) * r * 0.75, r * 0.65]), r * 0.3, { m, k: r * 0.06 }); }
}
/** bronze cartouche with a gilt inscription on a wall at z = 0, 1.1 m wide and 1.95 m high round the origin */
function inscription(s: Sculpt, rows: Array<[string, number, number]>) {
  const plate: O2 = [];
  for (const [cx, cy, a] of [[0.24, 0.52, 0], [-0.24, 0.52, 90], [-0.24, -0.52, 180], [0.24, -0.52, 270]]) plate.push(...arcPts(cx, cy, 0.12, 0.17, a, a + 90, 5));
  s.at({ rx: 90 }, () => { const o: O2 = plate.map(([x, y]) => [x, -y]); s.frustum(o, o, 0, 0.045, '#33352f'); });
  s.piece(() => {
    const o = { k: 0.012 };
    s.slab([0, 0, 0.0], [0.94, 1.72, 0.04], 0.02);
    const rim: V3[] = plate.map(([x, y]) => [x * 1.12, y * 1.07, 0.03]);
    s.tube([...rim, rim[0]], 0.045, o);
    // scrolled strapwork outside the frame
    for (const x of [-1, 1]) {
      s.tube(spline([[x * 0.12, 0.86, 0.03], [x * 0.34, 0.9, 0.05], [x * 0.5, 0.83, 0.04], [x * 0.44, 0.6, 0.02], [x * 0.5, 0.35, 0.03], [x * 0.46, 0.0, 0.03], [x * 0.5, -0.35, 0.03], [x * 0.44, -0.62, 0.02], [x * 0.45, -0.8, 0.05], [x * 0.2, -0.9, 0.05], [0, -1.0, 0.05]], 4), 0.055, { ...o, squash: [[0, 0, 1], 0.7] });
      for (const [a, b, r] of [[0.5, 0.82, 0.055], [0.44, -0.78, 0.055]]) { s.ring([x * a, b, 0.07], r, 0.022, [0, 0, 1], { k: 0.006 }); s.ball([x * a, b, 0.08], 0.026, { k: 0.006 }); }
      // little angel herms at the sides
      s.at({ pos: [x * 0.47, 0.18, 0.04] }, () => cherubHead(s, [0, 0, 0], 0.075, s.tone));
      s.limb([x * 0.47, 0.1, 0.06], [x * 0.46, -0.22, 0.04], 0.06, 0.04, { k: 0.02, folds: { n: 6, amp: 0.008 } });
    }
    // fruit garland along the foot
    for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; s.ball([u * 0.42, -0.8 - 0.13 * (1 - u * u), 0.07 + 0.012 * Math.sin(i * 2.4)], 0.045 + 0.012 * Math.sin(i * 3.1), { k: 0.004 }); }
    cherubHead(s, [0, 0.85, 0.04], 0.1, s.tone);
    cherubHead(s, [0, -0.78, 0.05], 0.075, s.tone);
  }, 0.019);
  inscribe(s, spread(rows, 0.6, -0.62), 0.0475, 'gold', { small: 0.78, fat: 0.02 });
}
/** the tablets: front, own left, back (no photo or transcript found: opening of the plan only), own right (line ends partly hidden in the photo) */
const TABLETS: Array<Array<[string, number, number]>> = [
  [['Ferdinandi', 1.5, 0.42], ['III', 1, 0.1], ['PII.ET IVSTI.', 1.15, 0.44], ['VOTVM.', 1.05, 0.34], ['Omnipotens sempi', 1.05, 0.58], ['terne Devs.per qvem', 1, 0.58], ['reges regnant.in cvivs', 1, 0.58], ['manv svnt omnivm', 1, 0.58], ['potestates.et omnivm', 1, 0.58], ['ivra regnorvm . ego', 1, 0.56], ['Ferdinandvs', 1.05, 0.52], ['coram divina tva maiestate', 0.9, 0.57], ['hvmiliter prostrato. meo', 0.9, 0.57], ['meorvmqve svccessorvm', 0.9, 0.57], ['et inclytæ hvivs provinciæ', 0.9, 0.58], ['avstriæ nomine.', 0.9, 0.54], ['IMMACVLATAM', 0.95, 0.55], ['filii tvi matrem semper virginem', 0.95, 0.58], ['MARIAM.', 1, 0.44], ['hodie in pecvliarem dominã', 0.95, 0.57], ['et patronam hvivs archi', 0.9, 0.53], ['dvcatvs invoco', 0.8, 0.42], ['et assvmo.', 0.8, 0.29]],
  [['Leopoldvs', 1.5, 0.45], ['Rom.Imp.Semp.Avg.', 1.3, 0.54], ['Statvam hanc', 1.25, 0.5], ['Honori Virginis', 1.2, 0.55], ['Sine macvla Conceptæ', 1.05, 0.56], ['ab Avg.Patre svo erectam', 1.05, 0.56], ['et pretio avxit.', 0.95, 0.46], ['et immortalitate donavit.', 0.95, 0.56], ['nam qvam lapideam invenit', 0.95, 0.56], ['avstriaca pietate.ac voto', 0.95, 0.56], ['æream fecit.et æternam', 0.95, 0.56], ['vt cvivs beneficio', 0.95, 0.48], ['Coronas.Victorias.Pacem.', 1.05, 0.56], ['et Svccessionem accepit', 1, 0.55], ['Eidem hæc omnia.', 1, 0.5], ['ac Seipsvm debere', 1, 0.44], ['testaretvr.', 0.95, 0.35], ['Anno', 0.95, 0.17], ['M.DC.LXVII.', 1.1, 0.4], ['Die VIII.Dec.', 1, 0.37]],
  [],
  [['Deo', 1.5, 0.2], ['Optimo Maximo.', 1.2, 0.5], ['Svpremo Coeli Terræq', 1.05, 0.56], ['Imperatori.', 1.05, 0.4], ['per qvem Reges regnant', 1, 0.56], ['Virgini Deiparæ', 1.1, 0.5], ['Immacvlate Conceptæ', 1, 0.56], ['per qvam Principes imperant', 0.95, 0.56], ['in pecvliarem dominã', 0.95, 0.54], ['Avstriæ Patronam', 1, 0.5], ['singvlari pietate svsceptæ', 0.95, 0.56], ['se.liberos.popvlos', 0.95, 0.5], ['exercitvs.provincias', 0.95, 0.54], ['omnia deniq.confidit', 0.95, 0.54], ['donat.consecrat', 0.95, 0.48], ['perpetvam rei mem.', 0.95, 0.5], ['Statvam hanc', 1, 0.38], ['ex voto ponit', 0.95, 0.34], ['Fernandvs', 1.05, 0.34], ['Avgvstvs', 1, 0.28]],
];
/** pedestal, balustrade and bronze column up to the abacus. Metres, ground at y = 0. */
function marianColumn(s: Sculpt) {
  const w = '#e4ddce', w2 = '#d8d0bf', g = '#a9a396';
  // steps
  s.stack([{ w: 8.6, h: 0.152 }, { w: 8.0, h: 0.152 }, { w: 7.36, h: 0.152 }].map((c) => ({ ...c, m: g })));
  // balustrade
  const f = 0.456;
  const post = (x: number, z: number, a = 0.46) => { s.block([x, f + 0.09, z], [a, 0.18, a], w); s.block([x, f + 0.57, z], [a - 0.08, 0.78, a - 0.08], w); };
  for (let i = 0; i < 4; i++) s.at({ ry: i * 90 }, () => {
    s.block([0, f + 0.09, 3.12], [6.24, 0.18, 0.4], w);
    s.block([0, f + 1.03, 3.12], [6.24 + 0.4, 0.14, 0.44], w);
    s.block([0, f + 1.125, 3.12], [6.24 + 0.34, 0.05, 0.36], w);
    post(-3.12, 3.12); post(0, 3.12);
    for (const q of [-1, 1]) {
      for (const e of [0.27, 2.85]) s.block([q * e, f + 0.57, 3.12], [0.1, 0.78, 0.24], w);
      for (let k = 0; k < 7; k++) {
        const x = q * (0.485 + k * 0.358);
        s.block([x, f + 0.21, 3.12], [0.2, 0.06, 0.2], w);
        s.lathe([[0.06, f + 0.24], [0.115, f + 0.34], [0.118, f + 0.4], [0.055, f + 0.53], [0.075, f + 0.57], [0.055, f + 0.61], [0.1, f + 0.76], [0.105, f + 0.82], [0.06, f + 0.91]], w, 8, x, 3.12);
        s.block([x, f + 0.935, 3.12], [0.2, 0.05, 0.2], w);
      }
    }
  });
  // lower pedestal with corner piers
  const lay = (h0: number, h1: number, y0: number, y1: number, m = w) => s.frustum(pierPlan(h0, 1.18, 0.24), pierPlan(h1, 1.18, 0.24), y0, y1, m);
  lay(2.04, 2.04, f, 1.55); lay(2.04, 1.9, 1.55, 1.72); lay(1.9, 1.86, 1.72, 1.78); lay(1.86, 1.78, 1.78, 1.92);
  lay(1.76, 1.76, 1.92, 3.66); lay(1.78, 1.81, 3.66, 3.76); lay(1.81, 2.0, 3.76, 3.92); lay(2.06, 2.06, 3.92, 4.07); lay(2.06, 1.96, 4.07, 4.18, w2);
  for (let i = 0; i < 4; i++) s.at({ ry: i * 90 }, () => {
    for (const q of [-1, 1]) {
      // sunk frame with the notched cartouche on each pier
      const x = q * 1.17;
      for (const e of [-1, 1]) { s.block([x + e * 0.43, 2.79, 1.765], [0.05, 1.5, 0.03], w2); s.block([x, 2.79 + e * 0.73, 1.765], [0.9, 0.05, 0.03], w2); }
      const c: V3[] = [[0.12, 0.58], [0.12, 0.5], [0.26, 0.42], [0.26, -0.42], [0.12, -0.5], [0.12, -0.58], [-0.12, -0.58], [-0.12, -0.5], [-0.26, -0.42], [-0.26, 0.42], [-0.12, 0.5], [-0.12, 0.58], [0.12, 0.58]].map(([a, b]) => [x + a, 2.79 + b, 1.76]);
      for (let k = 1; k < c.length; k++) { const [a, b] = [c[k - 1], c[k]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); s.at({ pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1.768], rz: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI }, () => s.block([0, 0, 0], [l + 0.03, 0.04, 0.028], w2)); }
    }
  });
  // upper block
  const top = s.stack([{ w: 1.66, h: 0.3 }, { w: 1.62, h: 0.05 }, { w: 1.58, w2: 1.36, d2: 1.36, h: 0.14 }, { w: 1.3, h: 1.92 }, { w: 1.36, h: 0.05 }, { w: 1.36, w2: 1.62, d2: 1.62, h: 0.17 }, { w: 1.76, h: 0.16 }, { w: 1.8, h: 0.05 }, { w: 1.8, w2: 1.5, d2: 1.5, h: 0.08 }].map((c) => ({ ...c, m: w })), 4.18);
  s.tone = MB;
  for (let i = 0; i < 4; i++) s.at({ pos: rotY([0, 5.62, 0.65], i * 90), ry: i * 90 }, () => inscription(s, TABLETS[i]));
  // bronze socle heaped with trophies and masks
  s.stack([{ w: 1.42, w2: 1.12, d2: 1.12, h: 0.34 }, { w: 1.08, h: 0.12 }].map((c) => ({ ...c, m: MB })), top);
  s.detail(() => s.piece(() => {
    for (let i = 0; i < 4; i++) s.at({ ry: i * 90 }, () => {
      for (let k = 0; k < 26; k++) { const u = ((k * 0.618) % 1) * 1.7 - 0.85, v = (k * 0.755) % 1; const y = top + 0.04 + v * 0.3; const h = 0.71 - v * 0.15; s.ell([u * h, y, h + 0.01], [0.085, 0.055, 0.06], { k: 0.012, rz: k * 49 }); }
      s.at({ ry: 45 }, () => { cherubHead(s, [0, top + 0.2, 0.84], 0.125, s.tone); s.ball([0, top + 0.5, 0.72], 0.06); });
    });
  }, 0.034), 0.034);
  // lower drum: reeds alternating with strips of ornament
  s.lathe([[0.5, top + 0.46], [0.51, top + 0.5], [0.46, top + 0.55], [0.4, top + 0.58], [0.43, top + 0.62], [0.42, top + 0.67], [0.34, top + 0.7]], MB, 24);
  const y0 = top + 0.7, y1 = 9.42;
  s.lathe([[0.32, y0], [0.31, y1]], MB, 24);
  s.piece(() => {
    for (let i = 0; i < 8; i++) {
      s.at({ ry: i * 45 }, () => s.limb([0, y0 + 0.07, 0.305], [0, y1 - 0.07, 0.295], 0.07, 0.066));
      s.at({ ry: i * 45 + 22.5 }, () => { for (let k = 0; k < 9; k++) { const y = y0 + 0.1 + ((y1 - y0 - 0.2) * k) / 8; s.ring([0, y, 0.315], 0.045, 0.018, [0, 0, 1], { k: 0.004 }); s.ball([0, y + 0.08, 0.325], 0.026, { k: 0.004 }); } });
    }
  }, 0.028);
  s.lathe([[0.36, y1 - 0.02], [0.4, y1 + 0.03], [0.4, y1 + 0.08], [0.34, y1 + 0.13], [0.33, 9.95], [0.29, 10.2], [0.275, 10.3], [0.26, 12.6], [0.3, 12.62], [0.31, 12.68], [0.26, 12.72], [0.26, 13.02], [0.31, 13.05], [0.32, 13.1], [0.27, 13.14], [0.28, 13.5], [0.4, 13.8], [0.44, 13.9]], MB, 28);
  s.piece(() => {
    for (let i = 0; i < 8; i++) { s.at({ ry: i * 45 }, () => acanthus(s, y1 + 0.12, 0.33, 0.44, 0.17, 0.1)); s.at({ ry: i * 45 + 22.5 }, () => acanthus(s, y1 + 0.3, 0.32, 0.5, 0.15, 0.09)); }
    // ring of small shields under the capital
    for (let i = 0; i < 6; i++) s.at({ ry: i * 60 }, () => { s.ell([0, 12.86, 0.27], [0.09, 0.13, 0.05], { k: 0.01 }); s.ring([0, 12.86, 0.29], 0.085, 0.024, [0, 0, 1], { k: 0.006 }); for (const x of [-1, 1]) s.tube([[x * 0.06, 13.0, 0.28], [x * 0.14, 12.93, 0.28], [x * 0.13, 12.78, 0.28]], [0.03, 0.03, 0.018], { k: 0.006 }); });
    // Corinthian capital
    for (let i = 0; i < 8; i++) { s.at({ ry: i * 45 }, () => acanthus(s, 13.12, 0.28, 0.34, 0.15, 0.09)); s.at({ ry: i * 45 + 22.5 }, () => acanthus(s, 13.2, 0.28, 0.5, 0.18, 0.09)); }
    for (let i = 0; i < 4; i++) {
      s.at({ ry: i * 90 + 45 }, () => s.tube(spline([[0, 13.5, 0.33], [0, 13.75, 0.46], [0, 13.86, 0.62], [0, 13.78, 0.7], [0, 13.7, 0.63], [0, 13.77, 0.58]], 4), 0.05, { k: 0.008 }));
      s.at({ ry: i * 90 }, () => { cherubHead(s, [0, 13.84, 0.45], 0.075, s.tone); });
    }
  }, 0.032);
  const ab: O2 = [];
  for (let i = 0; i < 4; i++) for (const [u, z] of [[-0.6, 0.6], [-0.3, 0.52], [0, 0.49], [0.3, 0.52]]) { const p = rotY([u, 0, z], i * 90); ab.push([p[0], p[2]]); }
  s.frustum(ab, ab.map(([x, z]): [number, number] => [x * 1.05, z * 1.05]), 13.88, 13.98, MB);
}
/** Mary Immaculate standing on the dragon, facing +Z; y = 0 on the abacus. Metres. */
function maria(s: Sculpt) {
  s.tone = MB;
  // dragon turned to her left: hunched body, neck stretched forward and down, bat wings, tail curling up behind
  s.at({ ry: 46 }, () => s.piece(() => {
    const scale = { bump: { size: 0.07, amp: 0.008 } };
    s.ell([0, 0.2, -0.08], [0.3, 0.24, 0.5], { k: 0.05, ...scale });
    s.ell([0.06, 0.26, 0.22], [0.24, 0.2, 0.28], { k: 0.08, ...scale });
    const neck = spline([[0.04, 0.3, 0.3], [0.03, 0.38, 0.56], [0.0, 0.3, 0.82], [0.0, 0.12, 0.98]], 5);
    s.tube(neck, neck.map((_, i) => 0.17 - 0.07 * (i / (neck.length - 1))), { k: 0.04, ...scale });
    for (let i = 0; i < 9; i++) { const p = neck[Math.round((i / 9) * (neck.length - 1))]; s.limb(add(p, [0, 0.1, 0.03]), add(p, [0, 0.2, -0.02 + 0.1 * (i / 9)]), 0.035, 0.012, { k: 0.01 }); }
    // head with open jaws
    s.ell([0, 0.08, 1.03], [0.1, 0.1, 0.13], { k: 0.03 });
    s.limb([0, 0.07, 1.06], [0, -0.05, 1.24], 0.075, 0.045, { k: 0.02 });
    s.limb([0, 0.0, 1.0], [0, -0.14, 1.09], 0.055, 0.03, { k: 0.02 });
    for (const x of [-1, 1]) {
      s.tube([[x * 0.06, 0.14, 0.98], [x * 0.12, 0.24, 0.9], [x * 0.11, 0.3, 0.82]], [0.035, 0.028, 0.01], { k: 0.01 });
      s.ball([x * 0.06, 0.11, 1.1], 0.028, { k: 0.008 });
      s.ball([x * 0.03, -0.045, 1.25], 0.02, { k: 0.006 });
      // fore and hind legs gripping the abacus
      s.tube(spline([[x * 0.2, 0.22, 0.2], [x * 0.42, 0.24, 0.22], [x * 0.44, 0.06, 0.34], [x * 0.46, 0.03, 0.44]], 3), [0.11, 0.1, 0.09, 0.085, 0.075, 0.065, 0.06, 0.06, 0.055, 0.05], { k: 0.03, ...scale });
      s.tube(spline([[x * 0.2, 0.2, -0.3], [x * 0.46, 0.26, -0.24], [x * 0.46, 0.08, -0.4], [x * 0.48, 0.03, -0.3]], 3), [0.14, 0.13, 0.12, 0.11, 0.095, 0.08, 0.07, 0.065, 0.06, 0.05], { k: 0.03, ...scale });
      for (const z of [0.44, -0.3]) for (const q of [-1, 0, 1]) s.limb([x * 0.46 + q * 0.03, 0.03, z], [x * 0.47 + q * 0.06, 0.02, z + 0.11], 0.028, 0.012, { k: 0.006 });
    }
    const tail = spline([[0, 0.2, -0.5], [-0.12, 0.12, -0.68], [-0.3, 0.2, -0.62], [-0.38, 0.36, -0.55], [-0.3, 0.44, -0.62]], 5);
    s.tube(tail, tail.map((_, i) => 0.13 * (1 - 0.85 * (i / (tail.length - 1)))), { k: 0.02, ...scale });
    s.limb([-0.3, 0.44, -0.62], [-0.2, 0.5, -0.7], 0.05, 0.01, { k: 0.01 });
    // gilt fire from the jaws and the arrow through the neck
    const fl = { m: 'gold', k: 0.004 };
    s.tube([[0, -0.06, 1.14], [0.01, -0.16, 1.2], [-0.02, -0.26, 1.21], [0.01, -0.36, 1.26]], [0.03, 0.045, 0.035, 0.008], fl);
    s.tube([[0, -0.1, 1.17], [0.04, -0.2, 1.17], [0.03, -0.27, 1.15]], [0.025, 0.026, 0.006], fl);
    for (const x of [-1, 1]) {
      const [a, b, t1, t2, t3]: V3[] = [[x * 0.2, 0.32, 0.12], [x * 0.52, 0.72, -0.1], [x * 0.98, 0.98, -0.42], [x * 0.9, 0.5, -0.56], [x * 0.62, 0.18, -0.6]];
      s.tube([a, lerp(a, b, 0.5), b], [0.075, 0.055, 0.05], { k: 0.02 });
      s.ball(b, 0.06, { k: 0.01 });
      for (const t of [t1, t2, t3]) s.tube([b, add(lerp(b, t, 0.55), [0, 0.05, 0]), t], [0.04, 0.03, 0.012], { k: 0.01 });
      // membrane hanging in bays between the fingers
      const bay = (p: V3, q: V3) => { const m = lerp(lerp(p, q, 0.5), b, 0.3); s.sheet([[b, b, b], [lerp(b, p, 0.5), lerp(b, m, 0.55), lerp(b, q, 0.5)], [p, m, q]], 0.026, { k: 0.006 }); };
      bay(t1, t2); bay(t2, t3); bay(t3, [x * 0.24, 0.2, -0.3]);
    }
  }, 0.03));
  s.at({ ry: 46 }, () => s.piece(() => {
    s.limb([0.1, 0.96, 0.5], [-0.06, -0.24, 0.62], 0.02, 0.02, { m: 'gold', k: 0.002 });
    s.limb([-0.055, -0.2, 0.615], [-0.075, -0.33, 0.63], 0.045, 0.006, { m: 'gold', k: 0.002 });
    for (let i = 0; i < 4; i++) { const a = i * 1.57; s.sheet([[[0.1, 0.98, 0.5], [0.1 + Math.cos(a) * 0.055, 1.0, 0.5 + Math.sin(a) * 0.055]], [[0.08, 0.78, 0.52], [0.08 + Math.cos(a) * 0.055, 0.8, 0.52 + Math.sin(a) * 0.055]]], 0.018, { m: 'gold', k: 0.003 }); }
  }, 0.016));
  // cloud and mantle hem she stands on, then the figure
  s.at({ pos: [0, 0.35, 0.02], scale: 1.49 }, () => s.piece(() => {
    const b = bodyOf(s, {
      female: true, dress: 'robe', hem: 0.02, girth: 1.02, hair: 'none', headScale: 1.05, lean: -5, side: 4, twist: -6, head: { yaw: -14, pitch: -22, tilt: 7 }, traits: { nose: 1, chin: 0.95 },
      pelvis: [0.02, 0.95, 0.03], footL: [0.11, 0.07, -0.02], footR: [-0.1, 0.1, 0.16], kneeR: [-0.1, 0.2, 1], toes: 8,
      handR: [0.13, 1.33, 0.31], elbowR: [-0.8, -1, 0.3], palmR: { palm: [1, 0, 0.1], dir: [0.35, 0.8, 0.5], curl: 0.15, spread: 0.05 },
      handL: [0.215, 1.33, 0.29], elbowL: [1, -0.8, -0.2], palmL: { palm: [-1, 0, 0.1], dir: [0.25, 0.8, 0.5], curl: 0.15, spread: 0.05 },
    });
    const { j, T } = b;
    s.detail(() => {
      paw(s, j.handR, [0.35, 0.8, 0.5], [1, 0, 0.1], -1, 1.05, 0.12);
      paw(s, j.handL, [0.25, 0.8, 0.5], [-1, 0, 0.1], 1, 1.05, 0.12);
    }, 0.013, 0.6);
    // gown breaking over the feet
    s.detail(() => drape(s, [
      hoop([0.02, 1.12, 0.02], 0.15, 0.125), hoop([0.02, 0.95, 0.03], 0.2, 0.17), hoop([-0.01, 0.6, 0.07], 0.18, 0.18), hoop([-0.01, 0.25, 0.05], 0.2, 0.21), hoop([0, 0.0, 0.04], 0.27, 0.28),
    ], { closed: true, folds: 13, amp: 0.046, top: 0.3, seed: 4, thick: 0.034, hem: 0.02, drift: 0.6 }), 0.028, 0.8);
    for (const sg of [-1, 1] as Side[]) s.detail(() => sleeve(b, sg, 1.86, [0.03, [0.062, 0.07], 0.076, 0.078, 0.08, 0.078], { folds: 6, amp: 0.026, top: 0.6, seed: 4 + sg, drift: 1.5, thick: 0.032, clear: false }), 0.028, 0.8);
    s.detail(() => {
      // mantle: over the shoulders and back, gathered across the hips in a heavy roll
      drape(s, [
        [T(0.17, 0.5, 0.06), T(0.15, 0.56, -0.02), T(0.06, 0.58, -0.09), T(-0.06, 0.58, -0.09), T(-0.15, 0.56, -0.02), T(-0.17, 0.5, 0.06)],
        [T(0.25, 0.34, 0.05), T(0.24, 0.36, -0.08), T(0.09, 0.38, -0.17), T(-0.09, 0.38, -0.17), T(-0.24, 0.36, -0.08), T(-0.25, 0.34, 0.05)],
        [[0.25, 1.05, 0.12], [0.25, 1.05, -0.06], [0.1, 1.05, -0.17], [-0.1, 1.05, -0.17], [-0.25, 1.05, -0.06], [-0.26, 1.05, 0.12]],
        [[0.3, 0.9, 0.12], [0.31, 0.88, -0.06], [0.12, 0.84, -0.19], [-0.11, 0.82, -0.19], [-0.27, 0.84, -0.06], [-0.27, 0.92, 0.12]],
        [[0.33, 0.78, 0.1], [0.3, 0.72, -0.06], [0.11, 0.66, -0.2], [-0.1, 0.62, -0.21], [-0.24, 0.62, -0.07], [-0.23, 0.72, 0.12]],
      ], { folds: 9, amp: 0.045, top: 0.2, seed: 7, thick: 0.036, hem: 0.03, drift: 0.7 });
      drape(s, [
        [[0.23, 1.0, 0.0], [0.23, 0.9, -0.02], [0.22, 0.8, -0.04]],
        [[0.15, 1.05, 0.15], [0.16, 0.92, 0.18], [0.16, 0.76, 0.19]],
        [[0.0, 1.09, 0.19], [0.0, 0.93, 0.23], [0.0, 0.68, 0.25]],
        [[-0.15, 1.13, 0.16], [-0.17, 0.93, 0.2], [-0.17, 0.52, 0.24]],
        [[-0.24, 1.16, 0.0], [-0.26, 0.92, 0.0], [-0.25, 0.44, 0.04]],
      ], { folds: 3, amp: 0.05, top: 0.8, seed: 3, thick: 0.036, hem: 0.04, drift: 1.2 });
      s.tube(spline([[0.24, 0.98, -0.04], [0.18, 1.04, 0.15], [0.02, 1.09, 0.21], [-0.15, 1.14, 0.16], [-0.25, 1.18, -0.02]], 5), 0.052, { k: 0.02, folds: { n: 5, amp: 0.014, twist: 2 } });
      // rolls slung round the waist, folds dragged across the thigh, loose end puffed out at the left hip
      for (const [y, d, w] of [[1.17, 0.175, 0.03], [1.23, 0.16, 0.024], [1.02, 0.225, 0.034]]) s.tube(spline([[0.25, y - 0.02, 0.02], [0.17, y - 0.045, d * 0.85], [0.0, y - 0.03, d], [-0.16, y + 0.03, d * 0.85], [-0.25, y + 0.09, 0.02]], 4), w, { k: 0.018, folds: { n: 4, amp: 0.008, twist: 2 } });
      for (const [a, c, e] of [[[-0.23, 1.0, 0.1], [-0.12, 0.84, 0.26], [0.1, 0.86, 0.22]], [[-0.24, 0.84, 0.08], [-0.16, 0.66, 0.26], [0.06, 0.74, 0.25]], [[0.22, 0.98, 0.1], [0.06, 0.82, 0.25], [-0.1, 0.56, 0.27]], [[-0.25, 0.68, 0.06], [-0.18, 0.55, 0.23], [0.0, 0.66, 0.25]]] as V3[][]) s.tube(spline([a, c, e], 5), [0.012, 0.018, 0.024, 0.026, 0.026, 0.024, 0.02, 0.016, 0.014, 0.012, 0.01], { k: 0.02 });
      drape(s, [
        [[0.2, 1.14, 0.1], [0.25, 1.13, 0.04], [0.24, 1.12, -0.04]],
        [[0.25, 0.98, 0.15], [0.35, 0.98, 0.05], [0.29, 0.96, -0.08]],
        [[0.24, 0.8, 0.15], [0.36, 0.82, 0.06], [0.3, 0.76, -0.08]],
        [[0.21, 0.6, 0.12], [0.27, 0.62, 0.05], [0.25, 0.56, -0.06]],
      ], { folds: 5, amp: 0.045, top: 0.4, seed: 11, thick: 0.034, hem: 0.03, drift: 1.4 });
      // cloth about the neck
      s.tube(spline([T(-0.12, 0.56, 0.02), T(-0.05, 0.53, 0.085), T(0.05, 0.525, 0.09), T(0.12, 0.555, 0.03)], 4), 0.026, { k: 0.012, folds: { n: 4, amp: 0.006, twist: 1 } });
    }, 0.028, 0.8);
    onHead(b, () => {
      mane(b, { brow: 0.52, temple: 0.62, edge: 0.0, locks: 6, deep: 0.004, strands: 14, fine: 0.0022, wave: 0.9, thick: (t) => 0.012 + 0.006 * hump(t, 100, 60) });
      for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) tress(b, [[sx * (0.07 + 0.006 * i), 0.05 - i * 0.02, 0.01 - i * 0.03], [sx * 0.098, -0.03 - i * 0.02, 0.0 - i * 0.03], [sx * (0.085 + 0.01 * (i % 2)), -0.12, 0.0 - i * 0.03], [sx * (0.1 - 0.012 * i), -0.22 - 0.02 * i, 0.03 - i * 0.045]], 0.02, 3);
      const { s: q, H, hs } = b;
      // star halo behind the crown
      const ring: V3[] = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.2832; return H(Math.cos(a) * 0.2, 0.13 + Math.sin(a) * 0.2, -0.13 - 0.04 * Math.sin(a)); });
      q.tube(ring, 0.0075 * hs, { m: 'gold', k: 0.002 });
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; const c: V3 = H(Math.cos(a) * 0.2, 0.13 + Math.sin(a) * 0.2, -0.13 - 0.04 * Math.sin(a)); for (const u of [0, 1.05, 2.1]) { const d = sub(H(Math.cos(u) * 0.037, Math.sin(u) * 0.037, 0), H(0, 0, 0)); q.limb(sub(c, d), add(c, d), 0.009, 0.009, { m: 'gold', k: 0.002 }); } }
      q.limb(H(0, 0.03, -0.09), H(0, -0.05, -0.12), 0.012, 0.012, { m: 'gold' });
    });
  }, 0.028));
}

interface Fighter extends HumanOpt { plume?: number }
/** child in half armour: morion or burgonet with plume, breastplate, flying kilt, turned-down boots. 1.5 m figure units. */
function warrior(s: Sculpt, o: Fighter): Body {
  const b = bodyOf(s, { child: true, dress: 'nude', hair: 'curly', girth: 1.2, headScale: 1.12, traits: { hollow: -1.4, nose: 0.9, frown: 0.3 }, ...o });
  const { j, T, H, hs } = b;
  s.detail(() => {
    // breastplate, gorget and shoulder pieces
    s.ell(T(0, 0.36, 0.03), [0.165, 0.18, 0.145], { k: 0.03 });
    s.ell(T(0, 0.17, 0.035), [0.145, 0.13, 0.14], { k: 0.03 });
    s.ring(T(0, 0.54, 0.01), 0.085, 0.02, sub(T(0, 1, 0), T(0, 0, 0)), { k: 0.008 });
    for (const [S, E] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) {
      s.ell(lerp(S, E, 0.06), [0.085, 0.075, 0.085], { k: 0.01 });
      for (const t of [0.24, 0.4]) s.ring(lerp(S, E, t), 0.062, 0.02, sub(E, S), { k: 0.008 });
    }
    // belt and sash
    const belt = hoop([0, 0, 0], 0.155, 0.145, 0, 360, 16).map((p) => T(p[0], 0.055, p[2] + 0.015));
    s.tube([...belt, belt[0]], 0.026, { k: 0.008, folds: { n: 4, amp: 0.006, twist: 3 } });
  }, 0.022, 0.8);
  s.detail(() => {
    const P = j.pelvis;
    const at = (y: number, r: number, z = 0) => hoop([0, 0, 0], r, r * 0.95, 0, 360, 12).map((p) => add(P, [p[0], y, p[2] + z]));
    drape(s, [at(0.08, 0.15, 0.01), at(-0.05, 0.215, 0.01), at(-0.2, 0.265, 0), at(-0.34, 0.31, -0.02)], { closed: true, folds: 13, amp: 0.045, top: 0.25, seed: 4 + (o.plume ?? 0), thick: 0.042, hem: 0.04, drift: 0.8, fall: 0.5 });
  }, 0.026, 0.8);
  for (const [K, A] of [[j.kneeL, j.footL], [j.kneeR, j.footR]]) {
    // sandal straps gathered in a bunch above the ankle
    s.limb(lerp(K, A, 0.15), lerp(K, A, 0.6), 0.078, 0.066, { k: 0.02 });
    s.ring(lerp(K, A, 0.68), 0.062, 0.024, sub(A, K), { k: 0.008 });
    for (let i = 0; i < 8; i++) s.ball(add(lerp(K, A, 0.66), [Math.sin(i * 0.785) * 0.075, 0.022 * Math.cos(i * 2.3), Math.cos(i * 0.785) * 0.075]), 0.026, { k: 0.008 });
  }
  s.detail(() => {
    for (const q of [-1, 1]) feathers(s, T(q * 0.06, 0.4, -0.11), sub(T(q * 0.8, 0.86, -0.42), T(0, 0.4, 0)), sub(T(q * 0.3, -0.6, -0.15), T(0, 0.4, 0)), 0.44, 8, 1.35);
  }, 0.021, 0.7);
  s.detail(() => {
    // helmet
    s.ell(H(0, 0.075, -0.012), [0.112 * hs, 0.108 * hs, 0.125 * hs], { k: 0.004 });
    const N = sub(H(0, 1, -0.12), H(0, 0, 0));
    s.ring(H(0, 0.06, 0.0), 0.118 * hs, 0.018 * hs, N, { k: 0.004 });
    s.sheet([[H(-0.11, 0.055, 0.05), H(-0.05, 0.065, 0.11), H(0.05, 0.065, 0.11), H(0.11, 0.055, 0.05)], [H(-0.13, 0.05, 0.07), H(-0.055, 0.06, 0.155), H(0.055, 0.06, 0.155), H(0.13, 0.05, 0.07)]], 0.02 * hs, { k: 0.004 });
    s.tube(spline([H(0, 0.12, 0.1), H(0, 0.19, 0.0), H(0, 0.14, -0.13)], 4), 0.016 * hs, { k: 0.006 });
    // scrolls on the crown, plumes at the top and over both ears
    for (const q of [-1, 1]) s.ring(H(q * 0.085, 0.115, 0.035), 0.03 * hs, 0.011 * hs, sub(H(q, 0.6, 0.35), H(0, 0, 0)), { k: 0.003 });
    for (const [x0, y0, z0, sx, l] of [[0, 0.18, -0.01, 0, 1], [0.1, 0.1, -0.05, 1, 0.72], [-0.1, 0.1, -0.05, -1, 0.72]]) for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * 0.026;
      const P = (a: number, h: number, z: number) => H(x0 + sx * a * l + u * (sx ? 0.3 : 1) * (1 + h * 6), y0 + h * l, z0 + z * l + u * (sx ? 1 : 0.2));
      s.tube(spline([P(0, 0, 0), P(0.015, 0.05, 0.004), P(0.035, 0.085 - 0.012 * (i % 2), -0.02), P(0.07, 0.08 - 0.02 * (i % 2), -0.06), P(0.08, 0.045, -0.08)], 3), [0.016, 0.022, 0.027, 0.03, 0.032, 0.033, 0.033, 0.032, 0.03, 0.026, 0.022, 0.017, 0.011].map((r) => r * hs), { k: 0.005 });
    }
  }, 0.02, 0.7);
  return b;
}
/** curved sword from the fist along d */
function sabre(s: Sculpt, g: V3, d: V3, up: V3, l = 0.72) {
  const D = norm(d);
  const U = norm(sub(up, mul(D, dot(up, D))));
  s.detail(() => {
    s.limb(add(g, mul(D, -0.09)), add(g, mul(D, 0.07)), 0.02, 0.02, { k: 0.004 });
    s.ball(add(g, mul(D, -0.11)), 0.03, { k: 0.004 });
    s.limb(add(add(g, mul(D, 0.07)), mul(U, -0.09)), add(add(g, mul(D, 0.07)), mul(U, 0.09)), 0.016, 0.016, { k: 0.004 });
    const p = [0, 0.33, 0.66, 1].map((t) => add(add(g, mul(D, 0.07 + l * t)), mul(U, -0.09 * t * t)));
    s.tube(spline(p, 3), [0.032, 0.033, 0.034, 0.036, 0.038, 0.04, 0.04, 0.034, 0.024, 0.01], { k: 0.003, squash: [cross(D, U), 0.38] });
  }, 0.017, 0.8);
}
/** round convex shield, n = way it faces */
function targe(s: Sculpt, p: V3, n: V3, r = 0.27, tall = 1.25) {
  const N = norm(n);
  const X = norm(cross([0, 1, 0], N));
  const Y = cross(N, X);
  s.detail(() => {
    s.ell(p, [r, r * tall, 0.05], { k: 0.004, basis: [X, Y, N] });
    const q: V3[] = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.2832; return add(p, add(mul(X, Math.cos(a) * r), mul(Y, Math.sin(a) * r * tall))); });
    s.tube(q, 0.022, { k: 0.006 });
    s.ell(add(p, mul(N, 0.05)), [0.06, 0.07, 0.03], { k: 0.01, basis: [X, Y, N] });
  }, 0.02, 0.8);
}
/** the four fighters on the pedestal's corners, y = 0 on its top. Each stands facing out along the diagonal. */
function fighters(s: Sculpt) {
  s.tone = MB;
  const stand = (az: number, turn: number, fn: () => void) => {
    const p = rotY([0, 0, 1.98], az);
    s.block([p[0], 0.05, p[2]], [0.92, 0.1, 0.92], MB);
    s.at({ pos: [p[0], 0.1, p[2]], ry: az + turn, scale: 1.12 }, () => s.piece(fn, 0.028));
  };
  const hide = { bump: { size: 0.06, amp: 0.007 } };
  const claws = (p: V3, d: V3, r = 0.022) => { const D = norm(d); const x = norm(cross(D, [0, 1, 0])); for (const q of [-1, 0, 1]) s.limb(add(p, mul(x, q * r * 1.2)), add(add(p, mul(D, r * 3.4)), add(mul(x, q * r * 2), [0, -r * 0.5, 0])), r, r * 0.45, { k: 0.006 }); };
  // against the serpent (heresy): sword drawn back across the breast
  stand(45, 0, () => {
    const b = warrior(s, { plume: 1, lean: 4, side: 4, twist: 8, head: { yaw: -20, pitch: 12, tilt: -4 }, footL: [0.15, 0.06, -0.06], footR: [-0.13, 0.17, 0.26], kneeR: [-0.2, 0.4, 1], toes: 12, handR: [0.24, 1.06, 0.33], holdR: [-0.45, 1, 0.05], elbowR: [-0.6, -0.8, 0.4], handL: [0.44, 0.94, 0.02], elbowL: [0.8, 0.2, -0.7], fistL: true });
    sabre(s, b.j.gripR, [-0.3, 1, 0.05], [1, 0.3, 0], 0.62);
    targe(s, add(b.j.handL, [0.09, -0.02, 0.02]), [0.95, 0.1, -0.1], 0.25, 1.1);
    s.detail(() => {
      const c = spline([[0.3, 0.05, 0.2], [0.18, 0.12, 0.34], [0.02, 0.06, 0.38], [-0.02, 0.05, 0.1], [-0.3, 0.06, 0.06], [-0.36, 0.09, 0.3], [-0.2, 0.17, 0.46], [-0.32, 0.36, 0.56], [-0.46, 0.55, 0.54], [-0.45, 0.75, 0.47], [-0.36, 0.88, 0.38]], 4);
      s.tube(c, c.map((_, i) => 0.03 + 0.052 * Math.min(1, i / 16) - 0.026 * Math.max(0, (i - 28) / 12)), { k: 0.012, ...hide });
      s.ell([-0.33, 0.93, 0.34], [0.058, 0.05, 0.085], { k: 0.016, rx: -25, ry: 145 });
      s.limb([-0.31, 0.94, 0.3], [-0.25, 0.98, 0.24], 0.04, 0.026, { k: 0.012 });
      for (const q of [-1, 1]) { s.ball([-0.33 + q * 0.035, 0.97, 0.33 + q * 0.025], 0.017, { k: 0.004 }); s.tube([[-0.25, 0.98, 0.24], [-0.2, 1.03, 0.21], [-0.18 + q * 0.035, 1.08, 0.2]], [0.012, 0.01, 0.008], { k: 0.003 }); }
    }, 0.02, 0.8);
  });
  // against the dragon (hunger): waved blade raised, knee drawn up, heel on the throat
  stand(135, -28, () => {
    const b = warrior(s, { plume: 2, lean: 7, side: 5, twist: 6, head: { yaw: 26, pitch: 24, tilt: 6 }, footR: [-0.13, 0.06, -0.06], footL: [0.27, 0.42, 0.3], kneeL: [0.5, 0.7, 1], toes: 14, handR: [-0.36, 1.42, 0.08], holdR: [0.3, 1, 0.05], elbowR: [-1, -0.1, 0.1], handL: [0.42, 0.98, 0.26], elbowL: [0.8, -0.7, 0], fistL: true });
    sabre(s, b.j.gripR, [0.25, 1, 0.05], [0.3, 0, 1], 0.5);
    targe(s, add(b.j.handL, [0.06, -0.05, 0.05]), [0.35, -0.85, 0.4], 0.25, 1.05);
    s.detail(() => {
      const tail = spline([[0.3, 0.12, -0.02], [0.1, 0.08, 0.0], [0.04, 0.2, 0.06], [-0.04, 0.3, 0.12], [-0.1, 0.22, 0.14], [-0.08, 0.14, 0.13]], 4);
      s.tube(tail, tail.map((_, i) => 0.085 - 0.045 * (i / (tail.length - 1))), { k: 0.02, ...hide });
      s.limb([-0.08, 0.16, 0.13], [-0.05, 0.42, 0.13], 0.03, 0.022, { k: 0.01 });
      s.limb([-0.05, 0.42, 0.13], [-0.05, 0.52, 0.13], 0.045, 0.005, { k: 0.004 });
      s.ell([0.44, 0.19, 0.12], [0.18, 0.19, 0.19], { k: 0.03, ...{} });
      s.tube(spline([[0.42, 0.24, 0.22], [0.34, 0.36, 0.34], [0.34, 0.5, 0.36]], 4), 0.085, { k: 0.03, ...hide });
      // head thrown up, jaws wide
      s.limb([0.34, 0.54, 0.36], [0.4, 0.72, 0.36], 0.065, 0.034, { k: 0.015 });
      s.limb([0.32, 0.52, 0.4], [0.29, 0.7, 0.42], 0.045, 0.026, { k: 0.01 });
      for (let i = 0; i < 3; i++) s.ball([0.345 + i * 0.016, 0.6 + i * 0.045, 0.4 - i * 0.004], 0.014, { k: 0.004 });
      for (const q of [-1, 1]) s.tube([[0.36 + q * 0.05, 0.5, 0.3], [0.38 + q * 0.09, 0.44, 0.24], [0.4 + q * 0.09, 0.36, 0.22]], [0.03, 0.03, 0.01], { k: 0.006 });
      // legs: one braced on the plinth, one waving
      s.tube(spline([[0.34, 0.16, 0.22], [0.18, 0.14, 0.34], [0.06, 0.05, 0.4]], 3), [0.075, 0.07, 0.06, 0.055, 0.05, 0.045, 0.04], { k: 0.015 });
      claws([0.05, 0.04, 0.4], [-1, 0, 0.2]);
      s.tube([[0.52, 0.26, 0.06], [0.66, 0.36, 0.02], [0.78, 0.5, 0.0]], [0.05, 0.036, 0.026], { k: 0.012 });
      claws([0.78, 0.5, 0], [0.6, 0.8, 0], 0.014);
    }, 0.021, 0.8);
  });
  // against the lion (war): sword raised behind the head, eight-sided shield before him, foot on the beast's back
  stand(-45, -14, () => {
    const b = warrior(s, { plume: 3, lean: 5, side: -3, twist: 6, head: { yaw: -12, pitch: 20, tilt: -4 }, footL: [0.13, 0.06, -0.12], footR: [-0.16, 0.36, 0.22], kneeR: [-0.4, 0.6, 1], toes: 10, handR: [-0.3, 1.42, 0.02], holdR: [0.5, 0.25, -0.9], elbowR: [-1, 0, 0.2], handL: [0.3, 1.02, 0.28], elbowL: [1, -0.3, 0], fistL: true });
    sabre(s, b.j.gripR, [0.45, 0.25, -0.9], [0, 1, 0.3], 0.66);
    const c = add(b.j.handL, [0.05, 0.02, 0.1]);
    motto(s, c, 34, [[-0.12, 0.37], [0.12, 0.37], [0.24, 0.22], [0.22, 0], [0.24, -0.22], [0.12, -0.37], [-0.12, -0.37], [-0.24, -0.22], [-0.22, 0], [-0.24, 0.22]], [['CONCVL', 0.32, 0.07, 0.06], ['CABIS', 0.26, 0.07, -0.05]]);
    s.at({ pos: [-0.02, 0, 0.1], ry: -44 }, () => s.detail(() => {
      s.limb([0, 0.17, -0.3], [0, 0.2, 0.12], 0.13, 0.135, { k: 0.05 });
      // mane in heavy locks round the roaring head
      s.ell([0, 0.27, 0.27], [0.15, 0.17, 0.15], { k: 0.03 });
      for (let i = 0; i < 26; i++) { const a = i * 2.4, v = (i % 13) / 13; const n: V3 = [Math.sin(a), Math.cos(a), 0]; const p: V3 = [n[0] * 0.13, 0.3 + n[1] * 0.13, 0.34 - v * 0.2]; s.tube(spline([p, add(p, [n[0] * 0.05, n[1] * 0.05, -0.04]), add(p, [n[0] * 0.05 + 0.02 * Math.sin(i), n[1] * 0.03 - 0.03, -0.11])], 3), [0.03, 0.034, 0.034, 0.032, 0.028, 0.02, 0.01], { k: 0.006 }); }
      s.ell([0, 0.36, 0.37], [0.09, 0.09, 0.1], { k: 0.02 });
      s.limb([0, 0.41, 0.41], [0, 0.49, 0.48], 0.06, 0.046, { k: 0.015 });
      s.limb([0, 0.32, 0.42], [0, 0.33, 0.53], 0.046, 0.034, { k: 0.012 });
      s.ball([0, 0.52, 0.51], 0.024, { k: 0.008 });
      for (const q of [-1, 1]) {
        s.ball([q * 0.05, 0.45, 0.36], 0.022, { k: 0.008 });
        s.tube([[q * 0.12, 0.18, 0.2], [q * 0.15, 0.08, 0.34], [q * 0.13, 0.05, 0.48]], [0.075, 0.056, 0.05], { k: 0.02 });
        claws([q * 0.13, 0.04, 0.48], [0, 0, 1], 0.02);
        s.ell([q * 0.12, 0.14, -0.28], [0.08, 0.13, 0.15], { k: 0.03 });
        s.limb([q * 0.17, 0.05, -0.32], [q * 0.19, 0.04, -0.1], 0.05, 0.045, { k: 0.02 });
      }
      s.tube(spline([[0, 0.16, -0.4], [0.1, 0.06, -0.5], [0.3, 0.05, -0.4], [0.36, 0.1, -0.26]], 4), 0.024, { k: 0.01 });
      s.ell([0.37, 0.13, -0.22], [0.04, 0.045, 0.07], { k: 0.01 });
    }, 0.021, 0.8));
  });
  // against the basilisk (plague): round shield before him, sword held low with the point up behind
  stand(-135, 12, () => {
    const b = warrior(s, { plume: 4, lean: 3, side: 3, twist: -10, head: { yaw: 10, pitch: 6, tilt: 3 }, footL: [0.14, 0.06, 0.02], footR: [-0.1, 0.2, 0.22], kneeR: [-0.3, 0.4, 1], toes: 12, handR: [-0.38, 0.86, -0.06], holdR: [0.1, 1, -0.3], elbowR: [-1, 0.1, -0.4], handL: [0.24, 0.98, 0.28], elbowL: [1, -0.3, 0], fistL: true });
    sabre(s, b.j.gripR, [0.05, 1, -0.3], [0, 0, 1], 0.6);
    motto(s, add(b.j.handL, [0.03, 0, 0.1]), 14, arcPts(0, 0, 0.29, 0.31, 0, 348, 29), [['NON PROTELEX', 0.48, 0.075, 0]]);
    s.detail(() => {
      s.limb([-0.1, 0.16, -0.06], [-0.24, 0.2, 0.2], 0.12, 0.13, { k: 0.05, ...hide });
      const n = spline([[-0.24, 0.22, 0.24], [-0.3, 0.38, 0.38], [-0.3, 0.54, 0.4]], 4);
      s.tube(n, n.map((_, i) => 0.1 - 0.035 * (i / (n.length - 1))), { k: 0.02, ...hide });
      // beaked head craned up, jaws open
      s.limb([-0.3, 0.57, 0.4], [-0.31, 0.74, 0.41], 0.058, 0.02, { k: 0.012 });
      s.limb([-0.3, 0.54, 0.44], [-0.27, 0.68, 0.49], 0.042, 0.016, { k: 0.01 });
      for (const q of [-1, 1]) {
        s.ball([-0.3 + q * 0.048, 0.58, 0.41], 0.018, { k: 0.005 });
        s.limb([-0.2 + q * 0.1, 0.14, 0.1], [-0.24 + q * 0.17, 0.05, 0.3], 0.05, 0.035, { k: 0.02 });
        claws([-0.24 + q * 0.17, 0.045, 0.3], [q * 0.15, 0, 1], 0.02);
      }
      const t = spline([[-0.1, 0.12, -0.1], [-0.28, 0.07, -0.2], [-0.5, 0.07, -0.06], [-0.6, 0.12, 0.1], [-0.6, 0.3, 0.14], [-0.66, 0.42, 0.14], [-0.6, 0.5, 0.15]], 4);
      s.tube(t, t.map((_, i) => 0.085 - 0.055 * (i / (t.length - 1))), { k: 0.02, ...hide });
      for (const q of [-1, 0, 1]) s.limb([-0.6, 0.5, 0.15], [-0.6 + q * 0.05, 0.58, 0.15], 0.02, 0.008, { k: 0.006 });
    }, 0.021, 0.8);
  });
}
/** flat shield with a raised studded edge and a gilt motto; outline in its own plane, turned by ry degrees */
function motto(s: Sculpt, p: V3, ry: number, rim: O2, lines: Array<[string, number, number, number]>) {
  s.at({ pos: p, ry, rx: 6 }, () => {
    s.at({ rx: 90 }, () => { const o: O2 = rim.map(([x, y]) => [x, -y]); s.frustum(o, o, -0.012, 0.02, '#5a665f'); });
    s.detail(() => {
      const q: V3[] = rim.map(([x, y]) => [x, y, 0.006]);
      for (let i = 0; i < q.length; i++) s.limb(q[i], q[(i + 1) % q.length], 0.02, 0.02, { k: 0.004 });
    }, 0.02, 0.8);
    inscribe(s, lines.map(([t, w, h, y]) => [t, h, y, w]), 0.02, 'gold', { face: 'sans', depth: 0.008 });
  });
}

export default works(
  {
    id: 'beethoven',
    name: 'Beethoven-Denkmal',
    place: 'Beethovenplatz',
    artist: 'Caspar von Zumbusch, stonework Eduard Hauser',
    year: '1880',
    about: 'Beethoven seated above Prometheus bound, Victory with the laurel wreath and nine putti, one for each symphony. Unveiled on 1 May 1880; the bronze was cast by Carl Turbain.',
    x: 523.8,
    z: 466.5,
    facing: 120.4,
    photo: 'beethoven',
    clear: 3.5,
    build: (s) => {
      s.nearTris = 150000;
      const g = '#5d5852';
      const step = (w: number, zf: number, c: number, rx: number, rz: number, y0: number, y1: number, m = g) => {
        s.frustum(lobes(c, rx, rz), lobes(c, rx, rz), y0, y1 - (zf > 1.5 ? 0.012 : 0.02), m);
        s.block([0, (y0 + y1) / 2, 0], [w, y1 - y0, zf * 2], m);
      };
      step(4.4, 2.43, 1.0, 2.2, 2.2, 0, 0.43);
      step(3.76, 2.1, 1.0, 1.825, 1.9, 0.43, 0.71, '#635e57');
      step(3.1, 1.76, 1.0, 1.46, 1.58, 0.71, 1.0);
      step(2.45, 1.41, 1.0, 1.1, 1.28, 1.0, 1.57, '#625d56');
      for (const sx of [-1, 1]) s.block([sx * 1.02, 1.69, 0], [0.86, 0.24, 1.0], '#645f58');
      // moulded pedestal
      const top = s.stack([
        { w: 1.76, h: 0.3 }, { w: 1.7, h: 0.33 }, { w: 1.62, h: 0.05 }, { w: 1.62, w2: 1.52, d2: 1.52, h: 0.07 }, { w: 1.5, h: 0.035 }, { w: 1.46, w2: 1.36, d2: 1.36, h: 0.06 }, { w: 1.34, h: 0.03 }, { w: 1.3, w2: 1.19, d2: 1.19, h: 0.065 },
        { w: 1.17, h: 1.32 }, { w: 1.21, h: 0.04 }, { w: 1.18, h: 0.09 }, { w: 1.2, w2: 1.36, d2: 1.36, h: 0.09 }, { w: 1.42, h: 0.1 }, { w: 1.42, w2: 1.3, d2: 1.3, h: 0.035 },
      ].map((c, i) => ({ ...c, m: i % 3 === 1 ? '#645f58' : g })), 1.57);
      const L = '#8f8b80';
      inscribe(s, [['LUDWIG', 0.09, 3.52, 0.46], ['VAN', 0.055, 3.385, 0.17], ['BEETHOVEN.', 0.09, 3.25, 0.78]], 0.585, L, { depth: 0.014, fat: 0.02 });
      s.tone = BEET;
      s.stack([{ w: 1.12, d: 1.2, h: 0.09 }], top);
      s.at({ pos: [0, top + 0.09, -0.02], scale: 1.6 }, () => beethovenSeated(s));
      s.at({ pos: [0, 1.57, 0], ry: -90 }, () => prometheus(s));
      s.at({ pos: [0, 1.57, 0], ry: 82 }, () => nike(s));
      s.at({ pos: [0, 1.57, 0] }, () => musicPutti(s));
    },
  },
  {
    id: 'canon',
    name: 'Hans-Canon-Denkmal',
    place: 'Stadtpark, Johannesgasse',
    artist: 'Rudolf Weyr',
    year: '1905',
    about: 'Bronze statue of the history and portrait painter Hans Canon (1829-1885) on a battered stone pedestal, in long jacket, sash and baggy trousers tucked into his boots.',
    x: 516.8,
    z: 314.6,
    facing: 255,
    photo: 'canon',
    clear: 2.5,
    build: (s) => {
      s.nearTris = 62000;
      const st = '#c6c4b6';
      const top = s.stack([
        { w: 2.6, h: 0.7 }, { w: 1.76, h: 0.42 }, { w: 1.76, w2: 1.83, d2: 1.83, h: 0.025 }, { w: 1.83, w2: 1.86, d2: 1.86, h: 0.04 }, { w: 1.86, w2: 1.83, d2: 1.83, h: 0.045 }, { w: 1.83, w2: 1.71, d2: 1.71, h: 0.045 }, { w: 1.63, w2: 1.45, d2: 1.45, h: 0.045 }, { w: 1.45, w2: 1.36, d2: 1.36, h: 0.055 }, { w: 1.34, h: 0.06 },
        { w: 1.27, w2: 1.24, d2: 1.24, h: 0.19 }, { w: 1.21, w2: 1.04, d2: 1.04, h: 1.3 },
      ].map((c) => ({ ...c, m: st })));
      s.at({ pos: [0, top - 0.52, 0.556], rx: -3.5 }, () => {
        s.block([0, 0, 0], [0.5, 0.145, 0.02], '#6d3029');
        letter(s, 'CANON', [0, 0, 0.01], 0.108, 0.43, '#cfcbb6', { face: 'sans', depth: 0.012 });
      });
      s.tone = '#6b8d82';
      s.stack([{ w: 0.97, h: 0.12 }], top);
      s.at({ pos: [0, top + 0.12, 0], scale: 1.4 }, () => s.piece(() => {
        const b = bodyOf(s, {
          dress: 'trousers', girth: 1.1, hair: 'none', headScale: 1.1, age: 0.7, lean: -5, neck: -0.02, head: { yaw: 14, pitch: -3, tilt: -2 },
          traits: { nose: 1.2, brow: 1.2, hollow: 0.1, frown: 0.3, eyes: 0.8 },
          pelvis: [0, 0.95, -0.02], footR: [-0.125, 0.07, -0.03], footL: [0.14, 0.07, 0.12], kneeL: [0.25, 0, 1], kneeR: [-0.2, 0, 1], toes: 20,
          handR: [-0.225, 1.04, 0.19], elbowR: [-0.8, 0.0, -0.8], palmR: { palm: [0.5, 0.1, -1], dir: [0.8, -0.52, 0.22], curl: 0.15 },
          handL: [0.235, 0.99, 0.21], elbowL: [0.8, 0.0, -0.8], palmL: { palm: [-0.4, -0.1, -1], dir: [-0.8, -0.45, 0.3], curl: 0.15 },
        });
        const { T, F, H, j } = b;
        s.ell(T(0, 0.01, 0.01), [0.175, 0.13, 0.13], { k: 0.05 });
        // full trousers gathered below the knee, bagging over the bands
        for (const [K, A, sg] of [[j.kneeL, j.footL, 1], [j.kneeR, j.footR, -1]] as Array<[V3, V3, Side]>) {
          const P = add(j.pelvis, [sg * 0.088, 0.06, 0.03]);
          around(s, [P, lerp(P, K, 0.45), lerp(P, K, 0.85), add(lerp(K, A, 0.08), [sg * 0.008, 0, 0.006]), add(lerp(K, A, 0.3), [sg * 0.01, 0, 0.01]), lerp(K, A, 0.38)], [[0.12, 0.135], [0.108, 0.116], [0.096, 0.104], [0.094, 0.1], [0.1, 0.106], [0.076, 0.08]], { folds: 5, amp: 0.036, top: 0.5, thick: 0.036, seed: 5 + sg * 3, fall: 0.4, drift: 0.9 * sg }, [sg * 0.2, 0, 1]);
          s.ring(lerp(K, A, 0.425), 0.066, 0.013, sub(K, A), { k: 0.006 });
          s.limb(lerp(K, A, 0.36), lerp(K, A, 0.96), 0.066, 0.054, { k: 0.01, wrinkle: { n: 3, amp: 0.007, phase: sg } });
          const d = norm([sg * 0.34, 0, 0.94]);
          s.slab(add(A, add(mul(d, 0.06), [0, -0.061, 0])), [0.1, 0.018, 0.28], 0.007, { k: 0.004, ry: sg * 20 });
          s.slab(add(A, add(mul(d, -0.035), [0, -0.05, 0])), [0.08, 0.04, 0.075], 0.008, { k: 0.004, ry: sg * 20 });
        }
        // creases from the fork, and the slack lying in rolls over the bands
        for (const [sg, K, A] of [[1, j.kneeL, j.footL], [-1, j.kneeR, j.footR]] as Array<[Side, V3, V3]>) {
          const P = add(j.pelvis, [0, -0.02, 0.1]);
          const O = (t: number, x: number, z: number) => add(t < 1 ? lerp(add(j.pelvis, [sg * 0.088, 0.02, 0]), K, t) : lerp(K, A, t - 1), [sg * x, 0, z]);
          s.tube(spline([add(P, [sg * 0.012, 0.02, 0.03]), O(0.45, 0.01, 0.12), O(0.85, 0.06, 0.1), O(1.15, 0.09, 0.05)], 4), 0.02, { k: 0.022 });
          s.tube(spline([add(P, [sg * 0.01, -0.04, 0.02]), O(0.5, -0.04, 0.115), O(0.95, 0.0, 0.112), O(1.2, 0.05, 0.1)], 4), 0.017, { k: 0.02 });
          s.tube(spline([add(P, [sg * 0.11, 0.02, 0.03]), O(0.5, 0.065, 0.1), O(0.9, 0.09, 0.05)], 4), 0.018, { k: 0.02 });
          for (const [t, r, q] of [[0.14, 0.1, 0.3], [0.24, 0.106, -0.25], [0.33, 0.1, 0.15]]) s.ring(add(lerp(K, A, t), [sg * 0.008, 0, 0.008]), r, 0.017, [q * sg, 1, -q * 0.6], { k: 0.02 });
        }
        // broad sash with an oblong clasp
        around(s, [T(0.0, 0.125, 0.02), T(0.0, 0.03, 0.02)], [[0.176, 0.142], [0.18, 0.146]], { thick: 0.03, folds: 1, amp: 0, clear: false });
        for (const y of [0.122, 0.034]) s.tube(Array.from({ length: 13 }, (_, i) => { const a = (-90 + i * 15) * R; return T(0.184 * Math.sin(a), y, 0.02 + 0.152 * Math.cos(a)); }), 0.009, { k: 0.004 });
        s.tube([-24, -8, 8].map((a) => T(0.184 * Math.sin(a * R), 0.076, 0.022 + 0.17 * Math.cos(a * R))), 0.03, { k: 0.004 });
        // loose jacket, blousing over the sash, lower at the left hip
        const J: Array<[number, number, number, number]> = [[0.53, 0.1, 0.085, -0.02], [0.47, 0.165, 0.12, -0.005], [0.38, 0.192, 0.142, 0.01], [0.28, 0.2, 0.158, 0.02], [0.2, 0.208, 0.175, 0.025], [0.155, 0.2, 0.178, 0.025]];
        const at = (a: number, y: number, d = 0): V3 => {
          const n = J.findIndex((r) => r[0] <= y), i = n < 1 ? (n === 0 ? 1 : J.length - 1) : n;
          const t = (J[i - 1][0] - y) / (J[i - 1][0] - J[i][0]);
          const [, w, h, c] = J[i].map((v, q) => J[i - 1][q] + (v - J[i - 1][q]) * t);
          return T((w + d) * Math.sin(a * R), y, c + (h + d) * Math.cos(a * R));
        };
        for (let i = 1; i < J.length; i++) for (let q = 0; q < 2; q++) {
          const y = J[i - 1][0] + (J[i][0] - J[i - 1][0]) * (q / 2 + 0.25);
          const c = at(0, y), e = at(90, y), m = at(180, y);
          s.ell(lerp(c, m, 0.5), [len(sub(e, lerp(c, m, 0.5))), 0.075, len(sub(c, m)) / 2], { k: 0.04 });
        }
        const line = (p: Array<[number, number, number?]>, r: number, k = 0.022, cut = false) => { const q = spline(p.map(([a, y, d]) => at(a, y, d ?? (cut ? 0.007 : -0.004))), 4); s.tube(q, q.map((_, i) => r * (0.35 + 0.65 * Math.sin((0.1 + 0.8 * (i / (q.length - 1))) * Math.PI))), { k, cut }); };
        // hem, open edge, then the folds drawn towards it
        s.tube([-95, -70, -45, -20, 0, 15, 30, 45, 62, 80, 98].map((a) => at(a, a < 0 ? 0.155 + 0.02 * Math.cos((a + 20) * R) : 0.175 - 0.115 * Math.min(1, a / 62), 0.012)), 0.025, { k: 0.012 });
        for (const a of [36, 52, 68, 84]) s.limb(at(a, 0.22, -0.02), at(a, 0.1 - 0.03 * Math.sin((a - 20) * R), 0.0), 0.035, 0.026, { k: 0.02 });
        line([[4, 0.44], [9, 0.34], [14, 0.25], [26, 0.15]], 0.017, 0.01);
        line([[0, 0.42], [5, 0.33], [10, 0.24], [20, 0.165]], 0.011, 0.012, true);
        line([[-36, 0.44], [-34, 0.32], [-22, 0.19]], 0.024);
        line([[-62, 0.42], [-60, 0.3], [-48, 0.17]], 0.024);
        line([[-49, 0.43], [-47, 0.31], [-35, 0.18]], 0.011, 0.012, true);
        line([[-16, 0.36], [-16, 0.28], [-8, 0.18]], 0.018);
        line([[-25, 0.4], [-25, 0.3], [-15, 0.18]], 0.011, 0.012, true);
        line([[46, 0.45], [50, 0.3], [54, 0.12]], 0.024);
        line([[60, 0.44], [64, 0.3], [68, 0.12]], 0.011, 0.012, true);
        line([[74, 0.42], [78, 0.3], [82, 0.12]], 0.022);
        line([[20, 0.4], [32, 0.402], [42, 0.4]], 0.01, 0.004);
        // full sleeves, wrinkled at the elbow, turned back at the wrist
        for (const sg of [-1, 1] as Side[]) {
          const [E, A, S] = sg > 0 ? [j.elbowL, j.handL, j.shoulderL] : [j.elbowR, j.handR, j.shoulderR];
          s.tube([T(sg * 0.05, 0.545, -0.03), T(sg * 0.11, 0.525, -0.02), lerp(S, T(sg * 0.2, 0.46, 0), 0.3)], [0.05, 0.062, 0.07], { k: 0.05 });
          s.limb(S, lerp(S, E, 0.98), 0.072, 0.072, { k: 0.03, wrinkle: { n: 3, amp: 0.008, phase: sg } });
          s.limb(E, lerp(E, A, 0.72), 0.073, 0.062, { k: 0.02, wrinkle: { n: 4, amp: 0.012, phase: sg + 1 } });
          s.limb(lerp(E, A, 0.72), lerp(E, A, 0.8), 0.066, 0.068, { k: 0.01 });
          s.ring(lerp(E, A, 0.88), 0.062, 0.017, sub(A, E), { k: 0.008 });
          s.ring(lerp(E, A, 0.76), 0.064, 0.014, sub(A, E), { k: 0.008 });
          for (const [t, r] of [[0.8, 0.02], [0.96, 0.018]]) s.tube([add(lerp(S, E, t), [-sg * 0.05, 0.03, 0.05]), add(lerp(S, E, t), [sg * 0.03, 0.0, 0.07]), add(lerp(S, E, t), [sg * 0.075, -0.03, 0.01])], r, { k: 0.016 });
          const h = sg > 0 ? [-0.8, -0.45, 0.3] as V3 : [0.8, -0.52, 0.22] as V3;
          s.detail(() => paw(s, add(A, [0, 0, 0.004]), h, [-sg * 0.5, -0.1, -1], sg, 1.15, 0.3), 0.013, 0.6);
        }
        // its skirts pushed back by the hands
        s.detail(() => {
          for (const sg of [-1, 1]) drape(s, [
            [T(sg * 0.15, 0.44, 0.02), T(sg * 0.165, 0.45, -0.04), T(sg * 0.12, 0.46, -0.12), T(0, 0.46, -0.15)],
            [T(sg * 0.18, 0.26, 0.06), T(sg * 0.195, 0.25, 0.0), T(sg * 0.155, 0.25, -0.13), T(0, 0.25, -0.165)],
            [T(sg * 0.2, 0.09, 0.1), T(sg * 0.235, 0.06, 0.02), T(sg * 0.185, 0.04, -0.14), T(0, 0.03, -0.18)],
            [[sg * 0.235, 0.76, 0.08], [sg * 0.28, 0.74, -0.03], [sg * 0.21, 0.72, -0.2], [0, 0.72, -0.23]],
            [[sg * 0.255, 0.56, 0.07], [sg * 0.315, 0.55, -0.05], [sg * 0.235, 0.54, -0.24], [0, 0.54, -0.265]],
          ], { folds: 5, amp: 0.026, top: 0.1, thick: 0.038, hem: 0.018, fall: 0.6, seed: 7 + sg });
        }, 0.028, 0.8);
        trim(b, () => collar(b, 0.045, 0.034), 0.6);
        onHead(b, () => {
          bridge(b, 1.2);
          // bald dome, short hair round the sides, a lock left on the crown
          mane(b, { brow: 0.93, temple: 0.86, edge: 0.18, locks: 6, deep: 0.002, strands: 16, fine: 0.0018, sweep: 0.2, wave: 0.4, thick: (t) => 0.005 + 0.004 * hump(t, 150, 60) });
          for (const [x, q] of [[0.014, 0.4], [-0.004, -0.2], [-0.02, 0.5]]) lock(b, [[x, 0.122, -0.04], [x + 0.012 * q, 0.131, -0.012], [x + 0.022 * q, 0.123, 0.016]], 0.0105);
          // moustache falling into a long beard spread over the chest
          for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) {
            const u = (i + 0.35 + 0.2 * row) / 5;
            const a = u * 1.15;
            const L = 0.36 + 0.03 * Math.sin(i * 2.7 + row + sx) - 0.09 * u - row * 0.07;
            const p0: V3 = [sx * Math.sin(a) * 0.064, -0.078 + 0.055 * u ** 1.6 + row * 0.006, 0.02 + Math.cos(a) * 0.066 + row * 0.004];
            const e: V3 = [sx * (0.006 + 0.036 * u) - 0.045 * (0.5 + 0.5 * Math.cos(i * 1.9 + row)) + 0.01 * Math.sin(i * 3 + row * 2), p0[1] - L, 0.098 + 0.012 * Math.cos(i + row) - 0.02 * u];
            const m1 = add(lerp(p0, e, 0.35), [sx * 0.018, 0, 0.022]);
            const m2 = add(lerp(p0, e, 0.7), [sx * 0.01, 0, 0.018]);
            tress(b, [p0, m1, m2, e], 0.022, 3);
          }
          tress(b, [[0.003, -0.049, 0.1], [0.018, -0.055, 0.101], [0.034, -0.07, 0.092], [0.046, -0.1, 0.086], [0.05, -0.128, 0.09]], 0.011, 5, true);
        });
      }, 0.022));
    },
  },
  {
    id: 'mariensaeule',
    name: 'Mariensäule Am Hof',
    place: 'Am Hof',
    artist: 'Balthasar Herold (bronze), Carlo Martino Carlone and Carlo Canevale (stone)',
    year: '1667',
    about: 'Bronze column with Mary Immaculate on the dragon, a vow of Ferdinand III. Four armoured putti fight lion, dragon, serpent and basilisk: war, hunger, heresy and plague. Consecrated on 8 December 1667; its forerunner of 1646 now stands in Wernstein am Inn.',
    x: -158.6,
    z: -560.1,
    facing: 129.5,
    photo: 'mariensaeule',
    clear: 4.6,
    build: (s) => {
      s.nearTris = 150000;
      marianColumn(s);
      s.at({ pos: [0, 4.18, 0] }, () => fighters(s));
      s.at({ pos: [0, 13.96, 0], ry: 90 }, () => maria(s));
    },
  },
  {
    id: 'otto-wagner',
    name: 'Otto-Wagner-Denkmal',
    place: 'Makartgasse, beside the Academy of Fine Arts',
    artist: 'Josef Hoffmann; renewed by Oswald Haerdtl',
    year: '1930',
    about: 'Tall square granite pillar for the architect Otto Wagner, given by the Austrian Werkbund. The city renewed it in 1959.',
    x: -320.6,
    z: 558.8,
    facing: 111,
    photo: 'otto-wagner',
    clear: 1.6,
    build: (s) => {
      const g = '#8d8983';
      const lit = '#a5a19a';
      const [w, W, y0, y1] = [0.58, 0.68, 1.27, 1.96];
      s.stack([{ w, h: y0 }, { w: W, h: y1 - y0 }, { w, h: 9.5 - y1 }].map((c) => ({ ...c, m: g })));
      const side = (ry: number, lines: string[]) => s.at({ ry }, () => {
        const h = (y1 - y0) / lines.length;
        lines.forEach((l, i) => {
          // long lines fill the block, short ones are spaced out to half of it; dots sit inside the U and O
          const [y, H, o] = [y1 - h * (i + 0.5), h * 0.92, { face: 'sans', depth: 0.02 } as const];
          const bare = l.replace('Ü', 'U').replace('Ö', 'O'), wide = l.length > 5 ? W - 0.02 : W * (l.length > 2 ? 0.56 : 0.25);
          const hand = spaced(bare, H, wide, o);
          letter(s, bare, [0, y, W / 2], H, -wide, lit, hand);
          const k = l.search(/[ÜÖ]/);
          if (k < 0) return;
          const f = Math.min(1, wide / measure(bare, H, hand)), x = -wide / 2 + (measure(bare.slice(0, k + 1), H, hand) - measure(bare[k], H, o) / 2) * f;
          s.nearOnly(() => { for (const d of [-0.08, 0.08]) s.block([x + d * H, y + H * (l[k] === 'Ü' ? 0.36 : 0.08), W / 2 + 0.009], [0.09 * H, 0.09 * H, 0.02], lit); });
        });
      });
      side(0, ['DEM', 'GROSSEN', 'BAU', 'KÜNSTLER', 'OTTO', 'WAGNER']);
      side(90, ['GEB.', 'PENZING', '1841', 'GEST.', 'WIEN', '1918']);
      side(180, ['DER', 'ÖST.', 'WERKBUND', 'IM', 'JAHR', '1930']);
      side(-90, ['ERNEUERT', 'VON DER', 'GEMEINDE', 'WIEN', 'IM JAHR', '1959']);
      // granite bowl with heather in front
      const z = 1.95;
      s.lathe([[0.2, 0], [0.3, 0.02], [0.42, 0.1], [0.5, 0.22], [0.525, 0.33], [0.525, 0.37], [0.46, 0.37], [0.44, 0.31], [0, 0.31]], '#a8a49c', 36, 0, z);
      s.piece(() => {
        for (let i = 0; i < 46; i++) {
          const a = i * 2.39996;
          const r = 0.36 * Math.sqrt((i + 0.5) / 46);
          const p: V3 = [Math.sin(a) * r, 0.3, z + Math.cos(a) * r];
          const l = 0.14 + 0.08 * Math.abs(Math.sin(i * 3.1)) * (1 - r);
          s.limb(p, [p[0] * 1.12, 0.31 + l, z + Math.cos(a) * r * 1.12], 0.03, 0.012, { m: i % 3 ? '#8a6a5c' : '#5c6b3f', k: 0.008 });
        }
      }, 0.03);
    },
  },
);

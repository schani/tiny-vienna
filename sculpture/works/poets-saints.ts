import { add, cross, dot, len, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { drape, type DrapeOpt } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import type { Place, Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { inscribe, letter } from '../letters.ts';

// ------------------------------------------------------------------ helpers

// ---- portraits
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
/** close hair combed from the crown to the temples; sweep > 0 carries the crown over to his right */
function sleek(b: Body, front = 60, sweep = 0.06) {
  b.s.ell(b.H(0, 0.044, -0.026), [0.0775, 0.0845, 0.091], { k: 0.012 });
  for (let i = 0; i < 5; i++) { const u = -0.72 + i * 0.36; tress(b, [comb(u + sweep, 142, 0.005), comb(u + sweep / 2, 114, 0.009), comb(u - sweep / 2, 86, 0.0095), comb(u - sweep, front + 8 * Math.abs(u), 0.003)], 0.0175, 5); }
  for (let i = 0; i < 3; i++) tress(b, [comb(0.92, 140 + i * 15, 0.004), comb(0.95, 106 + i * 20, 0.008), [0.083 - i * 0.001, 0.066 - i * 0.02, 0.016 - i * 0.022], [0.0765, 0.042 - i * 0.02, 0.034 - i * 0.026]], 0.0145, 5, true);
}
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
/** saw a bust off: everything below y, and outside the oblique planes from (x, y) on either side falling inward by `deg` from the level */
function saw(s: Sculpt, y: number, side?: { x: number; y: number; deg: number }) {
  s.slab([0, y - 1, 0], [3, 2, 3], 0.004, { cut: true, k: 0.005 });
  if (side) for (const sx of [-1, 1]) {
    const a = (side.deg * Math.PI) / 180;
    const n: V3 = [sx * Math.sin(a), -Math.cos(a), 0];
    s.slab(add([sx * side.x, side.y, 0], n), [3, 2, 3], 0.004, { cut: true, k: 0.005, basis: [cross(n, [0, 0, 1]), n, [0, 0, 1]] });
  }
}
/** coat or jacket over the shoulders and chest, k = how much wider than the body */
function jacket(b: Body, g = 1) {
  const { s, T } = b;
  s.limb(T(-0.17 * g, 0.478, -0.008), T(0.17 * g, 0.478, -0.008), 0.078, 0.078, { k: 0.05 });
  s.ell(T(0, 0.34, 0.0), [0.202 * g, 0.24, 0.15 * g], { k: 0.05 });
  s.ell(T(0, 0.14, 0.0), [0.185 * g, 0.24, 0.145 * g], { k: 0.05 });
}

/** padding pared down to the slope of the shoulders under a coat; before the trimmings, which it would cut */
function slope(b: Body, x = 0.085, y = 0.575, deg = 30) {
  const a = (deg * Math.PI) / 180;
  for (const sx of [-1, 1]) {
    const n: V3 = [sx * Math.sin(a), Math.cos(a), 0];
    b.s.slab(b.T(sx * (x + 0.2 * Math.cos(a)) + n[0] * 0.1, y - 0.2 * Math.sin(a) + n[1] * 0.1, 0), [0.4, 0.2, 0.6], 0.004, { cut: true, k: 0.045, basis: [cross(n, [0, 0, 1]), n, [0, 0, 1]] });
  }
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
/** trouser legs with pulls across the cloth, from the hips to t of the way down the shins */
function breeches(b: Body, r = 0.088, t = 0) {
  const { s, j, T } = b;
  for (const [P, K, F, q] of [[T(0.09, -0.02, 0), j.kneeL, j.footL, 1], [T(-0.09, -0.02, 0), j.kneeR, j.footR, 2.3]] as Array<[V3, V3, V3, number]>) {
    s.limb(lerp(P, K, 0.1), K, r, r * 0.76, { k: 0.02, wrinkle: { n: 4, amp: 0.009, phase: q } });
    if (t) s.limb(K, lerp(K, F, t), r * 0.76, r * 0.7, { k: 0.02, wrinkle: { n: 4, amp: 0.009, phase: q + 1 } });
  }
}

/** pleats running down a skirt from the hips, fanning out */
function pleats(b: Body, n = 8, y0 = 0.02, y1 = -0.84, r = 0.021) {
  for (let i = 0; i < n; i++) { const u = -1 + (2 * (i + 0.5)) / n; crease(b, [[u * 0.12, y0 - 0.05 * (i % 3)], [u * 0.165 + 0.012 * Math.sin(i * 2), (y0 + y1) / 2], [u * 0.205, y1]], r * (0.8 + 0.3 * (i % 2)), { k: 0.014, d: 0 }); }
}

/** Rounded-rectangle outline for frustum(): w x d, corner radius r. */
function rrect(w: number, d: number, r: number, cz = 0, n = 4): Array<[number, number]> {
  const o: Array<[number, number]> = [];
  for (const [cx, cy, a0] of [[w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, 90], [-w / 2 + r, -d / 2 + r, 180], [w / 2 - r, -d / 2 + r, 270]])
    for (let i = 0; i <= n; i++) { const a = ((a0 + (90 * i) / n) * Math.PI) / 180; o.push([cx + Math.cos(a) * r, cz + cy + Math.sin(a) * r]); }
  return o;
}
/** head point over the skull in the plane at u (-1 own right .. 1 own left), t degrees from the face over the crown to the nape, lifted by off */
const comb = (u: number, t: number, off = 0.01): V3 => {
  const q = Math.sqrt(Math.max(0, 1 - u * u));
  const a = (t * Math.PI) / 180;
  return [u * (0.074 + off), 0.035 + Math.sin(a) * (0.088 + off) * q, -0.018 + Math.cos(a) * (0.094 + off) * q];
};
/** a point of the enclosing frame as seen from a figure standing at `p` */
const from = (p: Place) => ([x, y, z]: V3): V3 => {
  const [a, k, o] = [((p.ry ?? 0) * Math.PI) / 180, p.scale ?? 1, p.pos ?? [0, 0, 0]];
  const [dx, dy, dz] = [(x - o[0]) / k, (y - o[1]) / k, (z - o[2]) / k];
  return [dx * Math.cos(a) - dz * Math.sin(a), dy, dx * Math.sin(a) + dz * Math.cos(a)];
};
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
      s.tube(spline([a, add(lerp(a, e, 0.5), mul(out, 0.02 * span)), e], 2), [0.055, 0.068, 0.07, 0.062, 0.03].map((v) => v * span * (row === 0 ? 1.05 : 0.95)), { k: 0.0025, squash: [out, 0.5] });
    }
  s.tube([arch(0), arch(0.3), arch(0.65), arch(1)], [0.075, 0.085, 0.07, 0.045].map((v) => v * span), { k: 0.012 });
}

// ---- herms
const GILT = '#ab8638';
/** frame at p with its up axis along n */
const facing = (p: V3, n: V3, turn = 0): Place => ({ pos: p, ry: (Math.atan2(n[0], n[2]) * 180) / Math.PI, rx: (Math.acos(Math.max(-1, Math.min(1, n[1]))) * 180) / Math.PI, rz: turn });
/** open rose of radius r at p looking along n: tiers of petals, each turned against the one below */
function rose(s: Sculpt, p: V3, n: V3, r: number, turn = 0) {
  const star = (R: number, a0: number) => Array.from({ length: 10 }, (_, i): [number, number] => { const a = a0 + (i / 10) * Math.PI * 2; const q = R * (i % 2 ? 0.84 : 1); return [Math.cos(a) * q, Math.sin(a) * q]; });
  s.at(facing(p, norm(n)), () => {
    s.frustum(star(r * 0.5, turn), star(r, turn), -r * 0.45, r * 0.05, GILT, false);
    s.frustum(star(r, turn), star(r * 0.74, turn), r * 0.05, r * 0.22, GILT);
    s.frustum(star(r * 0.66, turn + 0.63), star(r * 0.46, turn + 0.63), r * 0.16, r * 0.42, GILT);
    s.frustum(star(r * 0.36, turn + 0.3), star(r * 0.16, turn + 0.6), r * 0.36, r * 0.6, GILT);
  });
}
/** pointed leaf from p along u, ridged over its midrib, its face to n */
function leaf(s: Sculpt, p: V3, u: V3, n: V3, l: number, w: number, m = GILT, oak = false) {
  const U = norm(u);
  const N = norm(sub(n, mul(U, dot(n, U))));
  // turn about N that carries the frame's z axis onto the leaf
  const f = facing(p, N);
  const [a, b] = [((f.ry ?? 0) * Math.PI) / 180, ((f.rx ?? 0) * Math.PI) / 180];
  const x: V3 = [Math.cos(a), 0, -Math.sin(a)];
  const z: V3 = [Math.sin(a) * Math.cos(b), -Math.sin(b), Math.cos(a) * Math.cos(b)];
  const [ux, uz] = [dot(U, x), dot(U, z)];
  const at = (t: number, v: number): [number, number] => [ux * t * l + uz * v * w, uz * t * l - ux * v * w];
  if (oak) {
    const half: Array<[number, number]> = [[0.12, 0.25], [0.24, 0.75], [0.36, 0.38], [0.5, 1], [0.63, 0.5], [0.78, 0.85], [0.9, 0.4]];
    const rim: Array<[number, number]> = [[0, 0.06], ...half, [1, 0], ...half.map(([t, v]): [number, number] => [t, -v]).reverse()];
    s.at(f, () => s.frustum(rim.map(([t, v]) => at(t, v)), rim.map(([t]) => at(Math.max(0.05, Math.min(0.95, t)), 0)), 0, w * 0.4, m, false));
    return;
  }
  s.at(f, () => s.frustum([at(0, 0), at(0.3, 1), at(0.68, 0.8), at(1, 0), at(0.68, -0.8), at(0.3, -1)], [at(0, 0), at(0.32, 0), at(0.68, 0), at(0.98, 0), at(0.68, 0), at(0.32, 0)], 0, w * 0.55, m, false));
}
/** rope of flowers, leaves and buds along pts, radius running from r0 to r1; `out` points away from the wall */
function flowers(s: Sculpt, pts: V3[], r0: number, r1: number, out: V3, seed = 0) {
  const c = spline(pts, 6);
  const at: Array<{ p: V3; d: V3; t: number }> = [];
  let total = 0;
  for (let i = 1; i < c.length; i++) total += len(sub(c[i], c[i - 1]));
  let gone = 0;
  let next = 0;
  for (let i = 1; i < c.length; i++) {
    const L = len(sub(c[i], c[i - 1]));
    while (next <= gone + L) {
      const t = next / total;
      at.push({ p: lerp(c[i - 1], c[i], (next - gone) / L), d: norm(sub(c[i], c[i - 1])), t });
      next += (r0 + (r1 - r0) * t) * 0.8;
    }
    gone += L;
  }
  s.piece(() => s.tube(c, c.map((_, i) => (r0 + ((r1 - r0) * i) / (c.length - 1)) * 0.62), { m: GILT, k: 0.004 }), 0.02);
  at.forEach(({ p, d, t }, i) => {
    const r = r0 + (r1 - r0) * t;
    const o = norm(sub(out, mul(d, dot(out, d))));
    const w = cross(d, o);
    const dirAt = (deg: number): V3 => add(mul(o, Math.cos((deg * Math.PI) / 180)), mul(w, Math.sin((deg * Math.PI) / 180)));
    const k = i + seed;
    // a rose every other step swinging from side to side, small ones between, leaves pushed out all round
    const big = k % 2 === 0;
    const a = big ? (k % 4 ? 26 : -26) : (k % 4 === 1 ? 46 : -46);
    rose(s, add(p, mul(dirAt(a), r * (big ? 0.72 : 0.7))), norm(add(dirAt(a), mul(d, 0.25 * Math.sin(k * 2.3)))), r * (big ? 0.92 + 0.12 * Math.sin(k * 1.7) : 0.55), k);
    s.nearOnly(() => {
      for (const deg of [-88, -30, 34, 92]) {
        const q = dirAt(deg + 14 * Math.sin(k * 2.1 + deg));
        const u = norm(add(mul(q, 0.75), mul(d, k % 3 ? 0.9 : -0.9)));
        leaf(s, add(p, mul(q, r * 0.5)), u, q, r * 0.95, r * 0.36);
      }
    });
  });
}

/** Schwerzek's twin herms: steps, block, plinth, tapering shaft, inscribed shield, herm bust between pegs hung with gilt garlands. */
function hermStele(s: Sculpt, name: string[], o: HumanOpt, hair: (b: Body) => void) {
  const m = s.tone;
  s.stack([{ w: 2.05, d: 1.75, h: 0.17, m: 'marbleGrey' }, { w: 1.5, d: 1.24, h: 0.25, m: 'marbleGrey' }, { w: 0.98, d: 0.82, h: 0.34 }], 0);
  s.stack([{ w: 0.62, d: 0.5, h: 0.13 }, { w: 0.58, d: 0.46, h: 0.04 }, { w: 0.6, d: 0.48, w2: 0.5, d2: 0.38, h: 0.06 }], 0.76);
  s.frustum([[-0.215, -0.165], [0.215, -0.165], [0.215, 0.165], [-0.215, 0.165]], [[-0.268, -0.205], [0.268, -0.205], [0.268, 0.205], [-0.268, 0.205]], 0.99, 2.62);
  // shield with a round lower edge
  const Z = 0.232;
  s.block([0, 2.81, 0], [0.6, 0.38, Z * 2]);
  s.at({ rx: 90 }, () => {
    const r = Array.from({ length: 13 }, (_, i): [number, number] => { const a = (i / 12) * Math.PI; return [Math.cos(a) * 0.3, -2.62 + Math.sin(a) * 0.26]; });
    s.frustum(r, r, 0.1, Z, m);
  });
  name.forEach((t, i) => letter(s, t, [0, 2.88 - (name.length < 2 ? 0.05 : 0) - i * 0.115, Z], name.length < 2 ? 0.09 : 0.068, -0.52, GILT, { depth: 0.005, fat: 0.016 }));
  for (const sx of [-1, 1]) s.block([sx * 0.35, 2.95, -0.02], [0.13, 0.11, 0.12]);
  s.piece(() => {
    for (const sx of [-1, 1]) {
      // ribboned sheath over the peg, then the rope of flowers down either way
      const g = { m: GILT, k: 0.003 };
      s.ring([sx * 0.345, 3.03, 0.03], 0.03, 0.014, [1, 0, 0.3], g);
      s.limb([sx * 0.342, 3.02, 0.08], [sx * 0.33, 2.82, 0.17], 0.022, 0.032, { ...g, folds: { n: 6, amp: 0.004 } });
      s.limb([sx * 0.37, 3.02, -0.02], [sx * 0.355, 2.78, -0.02], 0.02, 0.032, { ...g, folds: { n: 6, amp: 0.004 } });
      for (const y of [2.95, 2.88]) s.ring([sx * 0.337, y, 0.12 + (2.92 - y) * 0.4], 0.029, 0.008, [0, 1, -0.4], g);
      s.sheet([[[sx * 0.35, 2.93, 0.15], [sx * 0.33, 2.945, 0.16]], [[sx * 0.375, 2.88, 0.165], [sx * 0.345, 2.87, 0.175]], [[sx * 0.36, 2.83, 0.18], [sx * 0.34, 2.82, 0.19]]], 0.012, g);
    }
  }, 0.0125);
  for (const sx of [-1, 1]) flowers(s, [[sx * 0.355, 2.8, -0.02], [sx * 0.36, 2.4, -0.02], [sx * 0.352, 1.86, -0.02]], 0.044, 0.062, [sx, 0, 0.75], sx + 1);
  flowers(s, [[-0.33, 2.82, 0.18], [-0.31, 2.64, 0.235], [-0.235, 2.46, 0.27], [0, 2.36, 0.285], [0.235, 2.46, 0.27], [0.31, 2.64, 0.235], [0.33, 2.82, 0.18]], 0.046, 0.046, [0, 0, 1], 0);
  s.at({ pos: [0, 0.245, 0.0], scale: 1.96 }, () => s.piece(() => {
    const b = bodyOf(s, { dress: 'nude', muscle: 0.7, girth: 1.02, handL: [0.36, 0.86, 0], handR: [-0.36, 0.86, 0], neck: 0.012, headScale: 1.1, ...o });
    s.limb(b.T(-0.2, 0.5, 0), b.T(0.2, 0.5, 0), 0.062, 0.062, { k: 0.05 });
    s.slab(b.T(0, 0.435, 0.0), [0.33, 0.085, 0.237], 0.001, { k: 0.02 });
    onHead(b, () => hair(b));
    for (const sx of [-1, 1]) s.slab([sx * 1.153, 0.9, 0], [2, 2, 3], 0.004, { cut: true, k: 0.004 });
    s.slab([0, 0.7, 1.1184], [2, 1.8, 2], 0.002, { cut: true, k: 0.004 });
    s.slab([0, 0.6, -1.115], [3, 1.8, 2], 0.004, { cut: true, k: 0.01 });
    saw(s, 1.4035);
  }, 0.028));
}

// ------------------------------------------------------------------ works

export default works(
  {
    id: 'schiller',
    name: 'Schiller-Denkmal',
    place: 'Schillerplatz',
    artist: 'Johannes Schilling',
    year: '1876',
    about: 'Bronze Schiller above a red granite base, facing Goethe across the Ring. Four seated figures of the ages of man sit at the corners, with medallions below them, among them Pegasus, Athena and a pelican.',
    x: -334.3,
    z: 443.4,
    facing: 19,
    photo: 'schiller',
    clear: 6,
    build: (s) => {
      const red = '#6d4a3f';
      const dark = 'bronzeDark';
      s.tone = 'bronze';
      s.nearTris = 150000;
      // pale paving, three red granite steps and the red block
      let y = s.stack([{ w: 7.6, d: 7.6, h: 0.15, m: 'graniteLight' }, { w: 6.2, d: 6.2, h: 0.4, m: red }, { w: 5.2, d: 5.2, h: 0.43, m: red }, { w: 4.2, d: 4.2, h: 0.32, m: red }, { w: 3.25, d: 3.25, h: 0.65, m: red }], 0);
      // bronze base: four projecting corner plinths around recessed faces
      const b0 = y;
      s.stack([{ w: 3.0, d: 3.0, h: 0.1, m: dark }, { w: 2.46, d: 2.46, h: 0.72, m: dark }, { w: 2.7, d: 2.7, h: 0.07, m: dark }, { w: 2.82, d: 2.82, h: 0.09, m: dark }], b0);
      for (const x of [-1, 1]) for (const z of [-1, 1])
        s.stack([{ w: 0.98, d: 0.98, h: 0.07, m: dark }, { w: 0.94, d: 0.94, h: 0.07, w2: 0.86, d2: 0.86, m: dark }, { w: 0.84, d: 0.84, h: 0.64, m: dark }, { w: 0.86, d: 0.86, w2: 0.97, d2: 0.97, h: 0.08, m: dark }, { w: 1.0, d: 1.0, h: 0.12, m: dark }], b0, x * 1.05, z * 1.05);
      y = b0 + 0.98;
      // medallions between an oak and a laurel branch
      const c0 = b0 + 0.47;
      const reliefs: Array<() => void> = [
        () => {
          // Pegasus springing to the left
          const o = { k: 0.006 };
          s.tube(spline([[0.17, -0.03, 0.02], [0.08, -0.0, 0.03], [-0.04, 0.0, 0.03], [-0.11, 0.05, 0.03], [-0.15, 0.12, 0.028], [-0.21, 0.09, 0.024]], 4), [0.03, 0.05, 0.056, 0.058, 0.055, 0.052, 0.05, 0.05, 0.05, 0.05, 0.046, 0.04, 0.034, 0.03, 0.028, 0.028, 0.027, 0.026, 0.024, 0.02, 0.016], o);
          for (const l of [[[-0.09, -0.02], [-0.17, -0.03], [-0.16, -0.1]], [[-0.07, -0.04], [-0.12, -0.1], [-0.08, -0.15]], [[0.13, -0.05], [0.15, -0.12], [0.21, -0.14]], [[0.1, -0.06], [0.09, -0.13], [0.14, -0.18]]]) s.tube(l.map(([a, b]): V3 => [a, b, 0.025]), [0.026, 0.017, 0.011], o);
          s.tube(spline([[0.16, 0.0, 0.02], [0.22, 0.03, 0.02], [0.24, -0.04, 0.02]], 3), 0.014, o);
          for (let i = 0; i < 6; i++) s.limb([-0.02 + i * 0.012, 0.04, 0.035], [0.02 + i * 0.036, 0.2 - i * 0.024, 0.025], 0.016, 0.012, { k: 0.002 });
        },
        () => {
          // Athena in her crested helmet, a pair of owl's wings below
          s.ell([0, -0.01, 0.02], [0.066, 0.09, 0.06], { k: 0.006 });
          s.ell([0, 0.07, 0.015], [0.086, 0.09, 0.06], { k: 0.004 });
          s.tube(spline([[-0.088, 0.03, 0.03], [-0.05, 0.07, 0.066], [0, 0.1, 0.086], [0.05, 0.07, 0.066], [0.088, 0.03, 0.03]], 4), 0.011, { k: 0.003 });
          s.tube(spline([[0.0, 0.1, 0.075], [0.0, 0.17, 0.06], [0.0, 0.215, 0.02]], 4), 0.02, { k: 0.004 });
          face([0, -0.005, 0.074], 1.05);
          for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) s.tube(spline([[sx * (0.066 + i * 0.012), 0.03, 0.04], [sx * (0.082 + i * 0.012), -0.03, 0.035], [sx * (0.062 + i * 0.012), -0.08, 0.035], [sx * (0.08 + i * 0.012), -0.12, 0.025]], 3), 0.0125, { k: 0.002 });
          s.limb([0, -0.08, 0.02], [0, -0.15, 0.02], 0.045, 0.075, { k: 0.008 });
          for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) s.limb([sx * 0.045, -0.2 + i * 0.008, 0.012], [sx * (0.23 - i * 0.012), -0.03 - i * 0.028, 0.012], 0.012, 0.016, { k: 0.002 });
          s.ball([0, -0.205, 0.03], 0.034, { k: 0.004 });
          for (const sx of [-1, 1]) s.ball([sx * 0.013, -0.2, 0.06], 0.009, { cut: true, k: 0.002 });
        },
        () => {
          // the pelican feeding her young on the nest
          s.ell([0.0, -0.02, 0.03], [0.09, 0.11, 0.06], { k: 0.01 });
          s.tube(spline([[0.02, 0.05, 0.05], [0.05, 0.14, 0.05], [0.0, 0.19, 0.055], [-0.035, 0.14, 0.065], [-0.02, 0.03, 0.08]], 4), [0.04, 0.038, 0.034, 0.03, 0.028, 0.028, 0.028, 0.03, 0.03, 0.028, 0.022, 0.018, 0.016, 0.014, 0.012, 0.01, 0.008], { k: 0.005 });
          for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) s.limb([sx * 0.07, 0.03, 0.03], [sx * (0.12 + 0.1 * Math.sin(0.4 + i * 0.36)), 0.18 - i * 0.055, 0.02], 0.02, 0.015, { k: 0.002 });
          for (const x of [-0.1, -0.03, 0.06, 0.13]) { s.ell([x, -0.12, 0.045], [0.03, 0.036, 0.03], { k: 0.005 }); s.limb([x, -0.1, 0.055], [x * 0.5, -0.045, 0.07], 0.015, 0.008, { k: 0.003 }); }
          for (let i = 0; i < 9; i++) s.limb([-0.2 + (i % 3) * 0.02, -0.15 - i * 0.009, 0.03 + (i % 2) * 0.012], [0.2 - (i % 4) * 0.02, -0.16 - ((i * 5) % 9) * 0.009, 0.03 + ((i + 1) % 2) * 0.012], 0.01, 0.01, { k: 0.002 });
        },
        () => {
          // Medusa's head in tossing hair
          s.ell([0, -0.02, 0.025], [0.084, 0.115, 0.066], { k: 0.006 });
          face([0, -0.015, 0.084], 1.3);
          for (let i = 0; i < 13; i++) { const a = -0.75 + (i / 12) * (Math.PI + 1.5); const w = (q: number, d: number, z: number): V3 => [Math.cos(a + d) * q, 0.0 + Math.sin(a + d) * q * 1.05, z]; s.tube(spline([w(0.085, 0, 0.055), w(0.125, 0.2, 0.05), w(0.165, -0.06, 0.035), w(0.205, 0.14, 0.02)], 3), [0.0165, 0.018, 0.018, 0.017, 0.016, 0.015, 0.014, 0.012, 0.009, 0.006], { k: 0.002 }); }
        },
      ];
      const face = (p: V3, k: number) => {
        const F = (a: number, b: number, c: number): V3 => add(p, [a * k, b * k, c * k]);
        s.limb(F(0, 0.03, 0.004), F(0, -0.012, 0.018), 0.009 * k, 0.012 * k, { k: 0.004 });
        for (const sx of [-1, 1]) { s.ell(F(sx * 0.028, 0.018, -0.002), [0.015 * k, 0.009 * k, 0.012 * k], { cut: true, k: 0.004 }); s.tube([F(sx * 0.008, 0.034, 0.004), F(sx * 0.03, 0.038, 0), F(sx * 0.05, 0.028, -0.012)], 0.0065 * k, { k: 0.004 }); }
        s.ell(F(0, -0.04, 0.006), [0.022 * k, 0.007 * k, 0.012 * k], { k: 0.003 });
        s.ell(F(0, -0.07, 0.002), [0.016 * k, 0.012 * k, 0.014 * k], { k: 0.005 });
      };
      reliefs.forEach((relief, f) => s.at({ ry: f * 90 }, () => {
        s.piece(() => {
          s.drum([0, c0, 1.2], [0, c0, 1.31], 0.33, { m: dark, k: 0.004 });
          s.ring([0, c0, 1.31], 0.315, 0.022, [0, 0, 1], { m: dark, k: 0.004 });
          for (const sx of [-1, 1]) s.tube(spline([[sx * 0.04, c0 - 0.35, 1.3], [sx * 0.3, c0 - 0.27, 1.3], [sx * 0.42, c0 - 0.02, 1.29], [sx * 0.44, c0 + 0.2, 1.27]], 4), 0.018, { k: 0.004 });
        }, 0.0205);
        s.piece(() => s.at({ pos: [0, c0, 1.31] }, relief), 0.0135);
        s.nearOnly(() => {
          for (const sx of [-1, 1]) for (let i = 0; i < 24; i++) {
            const t = i / 23;
            const a = (-82 + 112 * t) * (Math.PI / 180);
            const p: V3 = [sx * Math.cos(a) * (0.36 + 0.07 * t), c0 + Math.sin(a) * 0.35 + 0.02, 1.29];
            const g = a + 1.57 + (i % 3 - 1) * 0.85;
            // oak on one side, laurel on the other
            const oak = sx === (f === 2 ? 1 : -1);
            if (!oak || i % 3) leaf(s, p, [sx * Math.cos(g), Math.sin(g), 0.35 + 0.25 * (i % 2)], [0, 0.2, 1], oak ? 0.2 : 0.15, oak ? 0.058 : 0.028, 'bronze', oak);
          }
        });
      }));
      // die with the inscriptions, stepped pedestals for the niche figures
      y = s.stack([{ w: 1.92, d: 1.92, h: 0.1, m: dark }, { w: 1.8, d: 1.8, h: 0.6, m: dark }, { w: 1.92, d: 1.92, h: 0.08, m: dark }, { w: 1.74, d: 1.74, h: 0.05, m: dark }, { w: 1.62, d: 1.62, h: 0.22, m: dark }], y);
      letter(s, 'SCHILLER', [0, b0 + 1.4, 0.9], 0.107, 0.56, 'bronzeGreen', { face: 'antiqua', depth: 0.02 });
      s.at({ ry: 180 }, () => inscribe(s, [['ERRICHTET', 0.08, b0 + 1.47, 0.56], ['1876', 0.088, b0 + 1.31]], 0.9, 'bronzeGreen', { face: 'antiqua', depth: 0.016 }));
      const p0 = y;
      y = s.stack([{ w: 1.2, d: 1.2, h: 2.4, m: dark }, { w: 1.62, d: 1.62, h: 0.05, m: dark }, { w: 1.56, d: 1.56, h: 0.17, m: dark }, { w: 1.62, d: 1.62, w2: 1.92, d2: 1.92, h: 0.1, m: dark }, { w: 1.98, d: 1.98, h: 0.1, m: dark }, { w: 1.86, d: 1.86, w2: 1.4, d2: 1.4, h: 0.06, m: dark }, { w: 1.36, d: 1.36, h: 0.31, m: dark }, { w: 1.25, d: 1.25, h: 0.1 }], y);
      // corner piers with foot and capital, a leaf frieze above
      for (const x of [-1, 1]) for (const z of [-1, 1]) s.stack([{ w: 0.52, d: 0.52, h: 0.1, m: dark }, { w: 0.5, d: 0.5, w2: 0.4, d2: 0.4, h: 0.1, m: dark }, { w: 0.4, d: 0.4, h: 2.02, m: dark }, { w: 0.42, d: 0.42, h: 0.03, m: dark }, { w: 0.4, d: 0.4, h: 0.07, m: dark }, { w: 0.42, d: 0.42, w2: 0.5, d2: 0.5, h: 0.08, m: dark }], p0, x * 0.58, z * 0.58);
      s.nearOnly(() => { for (let f = 0; f < 4; f++) s.at({ ry: f * 90 }, () => { for (let i = 0; i < 12; i++) { const x = -0.6 + i * 0.109; leaf(s, [x, p0 + 2.535 + 0.02 * (i % 2 ? 1 : -1), 0.782], [1, i % 2 ? 0.45 : -0.45, 0], [0, 0, 1], 0.13, 0.03, dark); } }); });

      const loose = (b: Body, side: number) => {
        // parted in the middle, waving loose down the neck and off to one side
        mane(b, { brow: 0.5, temple: 0.5, edge: 0.14, locks: 4, deep: 0.004, strands: 10, fine: 0.002, wave: 1.2, thick: (t, u) => 0.013 + 0.01 * Math.abs(u) - 0.008 * hump(u, 0, 0.12) });
        for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) {
          const w = 0.008 * Math.sin(i * 2.1 + sx);
          const z = -0.004 - i * 0.021;
          tress(b, [[sx * 0.084, 0.05 - i * 0.004, z + 0.012], [sx * (0.103 + w), 0.012, z], [sx * 0.094 + side * 0.01, -0.03, z - 0.006], [sx * (0.108 - w) + side * 0.045, -0.075, z - 0.014], [sx * 0.098 + side * 0.09, -0.12, z - 0.012], [sx * (0.112 + w) + side * 0.15, -0.165 - 0.01 * (i % 2), z - 0.02]], 0.02, 4);
        }
      };
      const girl = { nose: 0.95, lips: 1.1, eyes: 1 };
      // niche figures: the winged Genius with his torch in front, then three women
      const stand = (ry: number, fn: () => void, z = 0.78) => s.at({ ry }, () => {
        s.block([0, p0 + 0.03, z - 0.02], [0.8, 0.1, 0.46], dark);
        s.at({ pos: [0, p0 + 0.07, z], scale: 1.12 }, () => s.piece(fn, 0.033));
      });
      stand(0, () => {
        const b = bodyOf(s, {
          dress: 'nude', muscle: 0.7, girth: 0.94, hair: 'curly', side: 2, head: { pitch: 6, tilt: -3 }, traits: { ...girl, jaw: 0.95 },
          footL: [0.13, 0.07, 0.13], footR: [-0.08, 0.07, -0.01], toes: 14,
          handR: [-0.33, 1.95, 0.14], elbowR: [-1, 0.2, -0.1], handL: [0.47, 1.66, 0.14], elbowL: [0.6, -1, 0], palmL: { palm: [-0.3, 0.2, 1], dir: [0.25, 1, 0.1], curl: 0.4 },
        });
        const { j, T } = b;
        trim(b, () => {
          for (const sx of [-1, 1]) feathers(s, T(sx * 0.06, 0.47, -0.05), [sx * 0.8, 0.42, 0.06], [sx * 0.12, -1, 0.04], 0.5, 8, 1.6);
        }, 0.7);
        // cloth slung round the hips, falling behind on either side
        drape(s, [[T(-0.17, 0.02, 0.02), T(-0.09, 0.0, 0.13), T(0.05, 0.05, 0.13), T(0.17, 0.12, 0.03), T(0.1, 0.13, -0.12)], [T(-0.19, -0.06, 0.02), T(-0.1, -0.14, 0.15), T(0.05, -0.1, 0.17), T(0.2, -0.03, 0.06), T(0.12, 0.0, -0.15)], [T(-0.17, -0.12, 0.0), T(-0.06, -0.24, 0.15), T(0.08, -0.32, 0.19), T(0.22, -0.28, 0.1), T(0.13, -0.3, -0.15)]], { folds: 8, amp: 0.018, thick: 0.026, top: 0.6, hem: 0.03, drift: 0.8 });
        s.tube(spline([T(-0.18, 0.01, 0.02), T(-0.05, 0.02, 0.15), T(0.08, 0.09, 0.14), T(0.19, 0.14, 0.02)], 4), 0.026, { k: 0.012 });
        drape(s, [[T(-0.2, 0.05, -0.1), T(0.0, 0.1, -0.16), T(0.2, 0.12, -0.1)], [T(-0.25, -0.4, -0.08), T(0.0, -0.4, -0.18), T(0.25, -0.4, -0.08)], [T(-0.3, -0.9, -0.02), T(0, -0.92, -0.14), T(0.3, -0.9, -0.02)]], { folds: 9, amp: 0.026, thick: 0.03, top: 0.3 });
        trim(b, () => {
          const g = j.gripR;
          s.limb(add(g, [0.01, -0.16, 0.01]), add(g, [-0.005, 0.1, 0]), 0.013, 0.024, { k: 0.004 });
          s.ring(add(g, [-0.005, 0.11, 0]), 0.03, 0.01, [0, 1, 0], { k: 0.003 });
          for (let i = 0; i < 5; i++) { const a = i * 1.256; const w = (r: number, h: number, q: number): V3 => add(g, [Math.cos(a + q) * r, 0.11 + h, Math.sin(a + q) * r]); s.tube(spline([w(0.016, 0, 0), w(0.03, 0.05, 0.4), w(0.018, 0.1, 0.9), w(0.004, 0.16, 1.4)], 2), [0.016, 0.02, 0.02, 0.018, 0.014, 0.01, 0.005], { k: 0.003 }); }
        });
      }, 0.9);
      // a veiled woman, her hands gathering the cloth at the breast
      stand(90, () => {
        const b = bodyOf(s, { dress: 'gown', female: true, hair: 'none', side: -2, head: { yaw: 14, pitch: 14 }, traits: girl, footL: [0.12, 0.07, 0.1], footR: [-0.1, 0.07, 0.0], handR: [0.03, 1.36, 0.2], elbowR: [-1, -0.6, 0], handL: [-0.02, 1.22, 0.24], elbowL: [1, -0.7, 0], palmL: { palm: [0, 1, 0.2], dir: [-1, 0.2, 0.3], curl: 0.6 }, palmR: { palm: [0, 0, -1], dir: [1, 0.3, 0], curl: 0.4 } });
        const { H, T, j } = b;
        drape(s, [
          [H(0.03, 0.115, 0.055), H(0.085, 0.06, 0.0), H(0.0, 0.08, -0.12), H(-0.085, 0.06, 0.0), H(-0.03, 0.115, 0.055)],
          [H(0.075, 0.04, 0.05), H(0.12, -0.02, -0.03), H(0.0, 0.0, -0.145), H(-0.12, -0.02, -0.03), H(-0.075, 0.04, 0.05)],
          [T(0.1, 0.56, 0.08), T(0.2, 0.5, -0.03), T(0, 0.5, -0.17), T(-0.2, 0.5, -0.03), T(-0.1, 0.56, 0.08)],
          [T(0.17, 0.35, 0.16), T(0.3, 0.3, -0.02), T(0, 0.3, -0.2), T(-0.3, 0.3, -0.02), T(-0.17, 0.35, 0.16)],
          [T(0.24, -0.1, 0.1), T(0.3, -0.1, -0.06), T(0, -0.1, -0.2), T(-0.3, -0.1, -0.06), T(-0.24, -0.1, 0.1)],
        ], { folds: 11, amp: 0.02, top: 0.2, thick: 0.026, hem: 0.03, fall: 0.8 });
        drape(s, [[j.gripR, T(-0.1, 0.3, 0.17), T(-0.2, 0.22, 0.08)], [T(0.08, 0.16, 0.2), T(-0.08, 0.06, 0.2), T(-0.21, 0.02, 0.1)], [T(0.12, -0.14, 0.2), T(-0.05, -0.28, 0.2), T(-0.2, -0.3, 0.1)], [T(0.1, -0.42, 0.2), T(-0.04, -0.6, 0.18), T(-0.2, -0.62, 0.1)]], { folds: 7, amp: 0.022, thick: 0.026, top: 0.5, drift: 0.6, hem: 0.03 });
        pleats(b, 8, -0.1);
        for (const y of [0.12, 0.0, -0.12, -0.24]) crease(b, [[0.12, y + 0.12], [0.0, y], [-0.17, y - 0.06]], 0.018);
      });
      // a woman with streaming hair, both arms opened downward
      stand(180, () => {
        const b = bodyOf(s, { dress: 'gown', female: true, hair: 'none', side: 2, head: { yaw: 6, pitch: 4 }, traits: girl, footL: [0.1, 0.07, 0.0], footR: [-0.12, 0.07, 0.1], handR: [-0.44, 1.02, 0.2], elbowR: [-0.8, -0.3, -0.6], handL: [0.44, 0.98, 0.2], elbowL: [0.8, -0.3, -0.6], palmL: { palm: [-0.2, 0.5, 1], curl: 0.3 }, palmR: { palm: [0.2, 0.5, 1], curl: 0.3 } });
        const { T } = b;
        for (const sg of [-1, 1] as const) sleeve(b, sg, 1.45, [0.062, 0.066, 0.074, 0.088], { folds: 6, amp: 0.016, top: 0.4 });
        drape(s, [[T(0.18, 0.18, 0.06), T(0.05, 0.12, 0.15), T(-0.1, 0.1, 0.13), T(-0.18, 0.12, 0.03)], [T(0.22, -0.1, 0.08), T(0.06, -0.12, 0.17), T(-0.1, -0.16, 0.18), T(-0.21, -0.12, 0.04)], [T(0.26, -0.5, 0.06), T(0.1, -0.58, 0.18), T(-0.08, -0.62, 0.21), T(-0.25, -0.56, 0.06)]], { folds: 9, amp: 0.024, thick: 0.026, top: 0.3, hem: 0.03, drift: 0.5 });
        s.ring(T(0, 0.29, 0.0), 0.118, 0.014, [0, 1, 0.05], { k: 0.01 });
        pleats(b, 9);
        for (const x of [-0.07, -0.03, 0.02, 0.06]) crease(b, [[x, 0.27], [x * 1.3, 0.18], [x * 1.4, 0.06]], 0.014);
        onHead(b, () => loose(b, 0.9), 0.0065);
      });
      // the lyre held at her left side, hand laid on her breast, looking up
      stand(270, () => {
        const b = bodyOf(s, { dress: 'gown', female: true, hair: 'none', side: -2, head: { yaw: -12, pitch: -10 }, traits: girl, footL: [0.12, 0.07, 0.1], footR: [-0.1, 0.07, 0.0], handR: [0.0, 1.42, 0.17], elbowR: [-1, -0.5, 0], palmR: { palm: [0, 0, -1], dir: [1, 0.25, 0], curl: 0.35 }, handL: [0.3, 1.2, 0.2], elbowL: [0.8, -0.8, -0.3], palmL: { palm: [0, 0.6, 1], dir: [0.3, 0.6, 0.6], curl: 0.7 } });
        const { T } = b;
        drape(s, [[T(0.19, 0.14, 0.03), T(0.05, 0.05, 0.16), T(-0.1, 0.13, 0.14), T(-0.19, 0.2, 0.02)], [T(0.24, -0.06, 0.05), T(0.06, -0.2, 0.19), T(-0.1, -0.1, 0.18), T(-0.22, 0.0, 0.03)], [T(0.26, -0.3, 0.06), T(0.1, -0.56, 0.2), T(-0.08, -0.5, 0.18), T(-0.25, -0.34, 0.04)]], { folds: 8, amp: 0.024, thick: 0.028, top: 0.5, hem: 0.03, drift: 0.7 });
        pleats(b, 8, -0.05);
        for (const y of [0.06, -0.06, -0.18]) crease(b, [[-0.17, y + 0.1], [-0.02, y - 0.02], [0.17, y + 0.02]], 0.018);
        s.tube(spline([T(-0.19, 0.2, 0.02), T(-0.08, 0.14, 0.15), T(0.06, 0.07, 0.17), T(0.2, 0.14, 0.02)], 4), 0.032, { k: 0.012 });
        onHead(b, () => loose(b, -0.4), 0.0065);
        trim(b, () => s.at({ pos: [0.32, 1.22, 0.27], rz: -8, ry: 12 }, () => {
          s.slab([0, 0.0, 0], [0.17, 0.09, 0.06], 0.02, { k: 0.01 });
          for (const sx of [-1, 1]) s.tube(spline([[sx * 0.06, 0.02, 0], [sx * 0.125, 0.14, 0], [sx * 0.08, 0.27, 0], [sx * 0.12, 0.36, 0]], 4), [0.022, 0.022, 0.021, 0.02, 0.019, 0.018, 0.017, 0.016, 0.016, 0.015, 0.015, 0.014, 0.014], { k: 0.005 });
          s.limb([-0.12, 0.29, 0], [0.12, 0.29, 0], 0.013, 0.013, { k: 0.003 });
          for (let i = 0; i < 4; i++) s.limb([-0.045 + i * 0.03, 0.29, 0.01], [-0.033 + i * 0.022, 0.03, 0.02], 0.006, 0.006, { k: 0.002 });
        }));
      });

      // the ages of man, seated on the corner plinths
      const age = (cx: Side, cz: Side, turn: number, fn: () => void) => s.at({ pos: [cx * 0.98, b0 + 0.98, cz * 0.95], ry: (cz > 0 ? 0 : 180) + cx * cz * turn, scale: 1.36 }, () => s.piece(() => {
        s.slab([0, 0.18, -0.2], [0.56, 0.36, 0.4], 0.04, { m: dark });
        s.slab([0, 0.02, 0.06], [0.68, 0.05, 0.66], 0.015, { m: dark });
        fn();
      }, 0.037));
      const seat: V3 = [0, 0.46, -0.14];
      // youth: a curly-haired lad with a hooked staff, foot up on a stone, cloak off one shoulder
      age(-1, 1, 24, () => {
        s.slab([-0.24, 0.12, 0.26], [0.26, 0.18, 0.3], 0.05, { m: dark, rz: 6 });
        const b = bodyOf(s, { dress: 'breeches', hair: 'curly', girth: 0.98, lean: 3, pelvis: seat, footR: [-0.24, 0.28, 0.3], footL: [0.16, 0.115, 0.36], kneeR: [-0.45, 0.5, 1], kneeL: [0.1, 0.4, 1], toes: 12, head: { yaw: 38, pitch: -10 }, traits: { jaw: 0.95 }, handR: [-0.27, 0.86, 0.3], elbowR: [-0.8, -0.6, -0.4], holdR: [0.05, 1, 0.05], gripRadius: 0.016, handL: [0.3, 0.46, 0.02], elbowL: [0.8, 0.1, -0.8] });
        const { j, T } = b;
        jacket(b, 0.86);
        slope(b, 0.1, 0.58, 20);
        breeches(b, 0.09);
        for (const sg of [-1, 1] as const) sleeve(b, sg, 1.85, [0.06, 0.068, 0.062, 0.058, 0.044], { folds: 6, amp: 0.012, top: 0.6 });
        trim(b, () => {
          collar(b);
          for (const [x, y0, y1] of [[0.0, 0.42, 0.14], [-0.07, 0.36, 0.16], [0.08, 0.38, 0.16]]) crease(b, [[x, y0], [x + 0.012, (y0 + y1) / 2], [x, y1]], 0.009);
          const g = j.gripR;
          s.tube(spline([add(g, [0.01, -0.12, 0]), add(g, [0, 0.12, 0]), add(g, [0.01, 0.24, 0.01]), add(g, [0.07, 0.29, 0.02]), add(g, [0.11, 0.22, 0.02])], 4), 0.016, { k: 0.003 });
        });
        s.ring(T(0, 0.12, 0.01), 0.145, 0.024, [0, 1, 0], { k: 0.012 });
        drape(s, [[T(0.06, 0.55, 0.05), T(0.12, 0.56, -0.02), T(0.0, 0.54, -0.13)], [T(0.17, 0.42, 0.12), T(0.27, 0.42, 0.0), T(0.05, 0.4, -0.17)], [T(0.2, 0.18, 0.12), T(0.33, 0.18, 0.02), T(0.06, 0.15, -0.2)], [[0.28, 0.36, 0.14], [0.36, 0.34, 0.0], [0.1, 0.34, -0.34]], [[0.27, 0.05, 0.18], [0.37, 0.05, 0.02], [0.12, 0.05, -0.36]]], { folds: 9, amp: 0.034, top: 0.55, thick: 0.028, hem: 0.03, fall: 0.8 });
      });
      // manhood: a bearded smith in his apron, sleeves rolled, hammer in his left hand
      age(1, 1, 24, () => {
        const b = bodyOf(s, { dress: 'trousers', hair: 'curly', beard: 'curly', girth: 1.14, age: 0.5, lean: 5, pelvis: seat, footR: [-0.08, 0.115, 0.4], footL: [0.22, 0.115, 0.26], kneeR: [-0.15, 0.4, 1], kneeL: [0.4, 0.4, 1], toes: 12, head: { yaw: -36, pitch: -8 }, traits: { brow: 1.2, nose: 1.05 }, handR: [-0.27, 0.5, 0.26], elbowR: [-0.8, 0.1, -0.7], palmR: { palm: [0.5, 0.3, 1], dir: [0.4, -1, 0.5], curl: 0.6 }, handL: [0.3, 0.7, 0.28], elbowL: [0.9, -0.5, -0.5], holdL: [-0.25, 0.1, 1], gripRadius: 0.018 });
        const { j, T } = b;
        for (const sg of [-1, 1] as const) { sleeve(b, sg, 0.92, [[0.07, 0.085], 0.082, 0.08], { folds: 6, amp: 0.013, top: 0.5 }); const [U, E] = sg > 0 ? [j.shoulderL, j.elbowL] : [j.shoulderR, j.elbowR]; s.ring(lerp(U, E, 0.9), 0.068, 0.018, norm(sub(E, U)), { k: 0.008 }); }
        trim(b, () => {
          patch(b, [[[-0.1, 0.43], [0, 0.42], [0.1, 0.43]], [[-0.12, 0.3], [0, 0.29], [0.12, 0.3]], [[-0.15, 0.14], [0, 0.13], [0.15, 0.14]]], 0.02, 0.012);
          for (const sx of [-1, 1]) { patch(b, [[[sx * 0.075, 0.54], [sx * 0.1, 0.54]], [[sx * 0.08, 0.42], [sx * 0.105, 0.42]]], 0.016, 0.01); }
          collar(b, 0.045);
        });
        breeches(b, 0.096, 0.8);
        s.ring(T(0, 0.1, 0.01), 0.158, 0.018, [0, 1, 0], { k: 0.01 });
        drape(s, [[T(-0.17, 0.1, 0.06), T(0, 0.09, 0.16), T(0.17, 0.1, 0.06)], [[-0.25, 0.6, 0.1], [0.05, 0.6, 0.2], [0.32, 0.6, 0.06]], [[-0.22, 0.56, 0.3], [0.07, 0.52, 0.32], [0.36, 0.55, 0.22]], [[-0.2, 0.38, 0.36], [0.08, 0.3, 0.34], [0.4, 0.38, 0.26]]], { folds: 8, amp: 0.026, top: 0.6, thick: 0.026, hem: 0.03 });
        drape(s, [[[-0.2, 0.46, 0.0], [-0.24, 0.44, -0.3]], [[-0.36, 0.42, 0.04], [-0.38, 0.4, -0.3]], [[-0.38, 0.08, 0.16], [-0.4, 0.08, -0.3]]], { folds: 5, amp: 0.026, top: 0.4, thick: 0.028, cols: 18 });
        trim(b, () => { const g = j.gripL; const d = norm([-0.25, 0.1, 1]); s.limb(add(g, mul(d, -0.12)), add(g, mul(d, 0.2)), 0.016, 0.014, { k: 0.003 }); s.slab(add(g, mul(d, 0.2)), [0.055, 0.15, 0.055], 0.006, { k: 0.002, rz: 10 }); });
      });
      // old age: long-bearded, cape over his shoulders, looking up from the open book on his knee
      age(1, -1, 24, () => {
        const b = bodyOf(s, { dress: 'trousers', hair: 'wavy', beard: 'long', age: 1, lean: 4, pelvis: seat, footR: [-0.15, 0.115, 0.36], footL: [0.17, 0.115, 0.28], kneeR: [-0.2, 0.4, 1], kneeL: [0.25, 0.4, 1], toes: 10, head: { yaw: 16, pitch: -16 }, traits: { nose: 1.12, brow: 1.3, frown: 0.3 }, handR: [-0.17, 0.8, 0.36], elbowR: [-0.9, -0.4, -0.3], palmR: { palm: [0.1, -1, 0.3], dir: [0.4, -0.4, 1], curl: 0.6 }, handL: [0.1, 0.69, 0.36], elbowL: [0.9, -0.6, -0.2], palmL: { palm: [-0.2, 1, 0], dir: [-1, 0.1, 0.4], curl: 0.5 } });
        const { T } = b;
        jacket(b, 0.98);
        for (const sg of [-1, 1] as const) sleeve(b, sg, 1.85, [[0.07, 0.085], 0.084, 0.078, 0.07, 0.058], { folds: 7, amp: 0.015, top: 0.5 });
        drape(s, [[T(-0.17, 0.1, 0.05), T(0, 0.08, 0.16), T(0.17, 0.1, 0.05)], [[-0.27, 0.58, 0.1], [-0.12, 0.6, 0.14], [0.02, 0.52, 0.12], [0.15, 0.6, 0.12], [0.3, 0.58, 0.08]], [[-0.27, 0.54, 0.26], [-0.16, 0.57, 0.32], [0.0, 0.4, 0.24], [0.18, 0.57, 0.27], [0.3, 0.53, 0.2]], [[-0.3, 0.3, 0.26], [-0.17, 0.3, 0.37], [0.0, 0.24, 0.25], [0.19, 0.3, 0.32], [0.33, 0.3, 0.2]], [[-0.33, 0.05, 0.27], [-0.18, 0.06, 0.38], [0.0, 0.05, 0.3], [0.21, 0.06, 0.34], [0.35, 0.05, 0.22]]], { folds: 12, amp: 0.024, top: 0.5, thick: 0.028, hem: 0.03, drift: 0.4 });
        for (const sx of [-1, 1]) drape(s, [[T(sx * 0.17, 0.12, 0.02), T(sx * 0.12, 0.12, -0.14)], [[sx * 0.33, 0.52, 0.12], [sx * 0.34, 0.42, -0.34]], [[sx * 0.35, 0.3, 0.2], [sx * 0.36, 0.25, -0.35]], [[sx * 0.36, 0.05, 0.22], [sx * 0.38, 0.05, -0.36]]], { folds: 6, amp: 0.026, top: 0.4, thick: 0.028, cols: 20 });
        drape(s, [[T(-0.07, 0.56, 0.08), T(-0.1, 0.57, -0.02), T(0, 0.57, -0.11), T(0.1, 0.57, -0.02), T(0.07, 0.56, 0.08)], [T(-0.13, 0.46, 0.14), T(-0.24, 0.46, 0.0), T(0, 0.45, -0.17), T(0.24, 0.46, 0.0), T(0.13, 0.46, 0.14)], [T(-0.18, 0.31, 0.15), T(-0.32, 0.28, 0.02), T(0, 0.27, -0.2), T(0.32, 0.28, 0.02), T(0.18, 0.31, 0.15)]], { folds: 11, amp: 0.018, top: 0.2, thick: 0.028, hem: 0.02 });
        drape(s, [[T(-0.2, 0.3, -0.1), T(0, 0.3, -0.18), T(0.2, 0.3, -0.1)], [[-0.36, 0.42, -0.16], [0, 0.42, -0.42], [0.36, 0.42, -0.16]], [[-0.38, 0.08, -0.1], [0, 0.08, -0.42], [0.38, 0.08, -0.1]]], { folds: 8, amp: 0.026, top: 0.3, thick: 0.028 });
        s.at({ pos: [-0.05, 0.74, 0.37], rx: -12, ry: -8 }, () => {
          for (const sx of [-1, 1]) { s.block([sx * 0.085, 0, 0], [0.17, 0.012, 0.24], undefined, { rz: sx * 12 }); s.block([sx * 0.08, 0.022, 0], [0.155, 0.03, 0.22], undefined, { rz: sx * 9 }); }
        });
      });
      // childhood: a mother with her boy standing on her knee
      age(-1, -1, 24, () => {
        const b = bodyOf(s, { dress: 'trousers', female: true, hair: 'bun', lean: 4, side: -5, pelvis: seat, footR: [-0.12, 0.115, 0.3], footL: [0.18, 0.115, 0.38], kneeR: [-0.25, 0.4, 1], kneeL: [0.2, 0.4, 1], toes: 12, head: { yaw: 22, pitch: -12, tilt: 6 }, traits: girl, handL: [0.24, 0.76, 0.3], elbowL: [1, -0.6, -0.2], palmL: { palm: [-0.8, 0.3, -0.3], dir: [-0.3, 0.3, 1], curl: 0.5 }, handR: [0.0, 0.98, 0.34], elbowR: [-1, -0.4, 0], palmR: { palm: [1, 0, -0.4], dir: [0.6, 0.3, 0.8], curl: 0.5 } });
        const { T } = b;
        s.ell(T(0, 0.3, 0.0), [0.14, 0.24, 0.115], { k: 0.04 });
        for (const sx of [-1, 1]) s.ell(T(sx * 0.062, 0.37, 0.085), [0.056, 0.055, 0.05], { k: 0.03 });
        for (const x of [-0.08, -0.03, 0.03, 0.08]) crease(b, [[x * 0.6, 0.46], [x, 0.32], [x * 0.8, 0.16]], 0.013);
        for (const sg of [-1, 1] as const) sleeve(b, sg, 1.5, [0.062, 0.07, 0.074, 0.07], { folds: 6, amp: 0.014, top: 0.5 });
        drape(s, [[T(-0.16, 0.12, 0.05), T(0, 0.08, 0.15), T(0.16, 0.1, 0.05)], [[-0.27, 0.58, 0.1], [-0.12, 0.59, 0.14], [0.02, 0.5, 0.12], [0.16, 0.59, 0.14], [0.29, 0.58, 0.08]], [[-0.27, 0.52, 0.2], [-0.16, 0.55, 0.27], [0.02, 0.4, 0.24], [0.18, 0.57, 0.33], [0.29, 0.54, 0.26]], [[-0.31, 0.28, 0.2], [-0.17, 0.3, 0.32], [0.02, 0.22, 0.26], [0.19, 0.32, 0.38], [0.32, 0.3, 0.26]], [[-0.34, 0.05, 0.22], [-0.18, 0.05, 0.34], [0.02, 0.05, 0.32], [0.2, 0.1, 0.39], [0.34, 0.05, 0.27]]], { folds: 12, amp: 0.024, top: 0.5, thick: 0.028, hem: 0.03, drift: 0.6 });
        for (const sx of [-1, 1]) drape(s, [[T(sx * 0.17, 0.12, 0.02), T(sx * 0.12, 0.12, -0.14)], [[sx * 0.33, 0.52, 0.12], [sx * 0.34, 0.42, -0.34]], [[sx * 0.35, 0.3, 0.2], [sx * 0.36, 0.25, -0.35]], [[sx * 0.36, 0.05, 0.22], [sx * 0.38, 0.05, -0.36]]], { folds: 6, amp: 0.026, top: 0.4, thick: 0.028, cols: 20 });
        s.at({ pos: [0.13, 0.585, 0.31], ry: 200, scale: 0.6 }, () => {
          const at: Place = { pos: [0.13, 0.585, 0.31], ry: 200, scale: 0.6 };
          const q = from(at);
          cherub(s, { lean: 10, girth: 1.36, footL: [0.07, 0.05, 0.0], footR: [-0.1, 0.05, 0.05], head: { pitch: 6, yaw: -14 }, handR: q([0.21, 1.21, 0.06]), elbowR: [-1, 0, 0], handL: q([-0.08, 1.16, 0.08]), elbowL: [1, 0, 0] });
        });
      });

      // the poet in his long open coat, reading from the book in his hands
      s.at({ pos: [0, y, 0], scale: 1.8 }, () => {
        s.piece(() => {
          s.slab([0, 0.02, 0.02], [0.62, 0.05, 0.58], 0.012);
          const b = bodyOf(s, {
            dress: 'breeches', girth: 0.98, hair: 'none', headScale: 1.05, side: 2, head: { pitch: 7, yaw: -5 }, traits: { nose: 1.18, hook: 0.35, long: 1.07, hollow: -0.2, chin: 1.1, lips: 1.05 },
            footL: [0.12, 0.09, 0.13], footR: [-0.12, 0.09, -0.01], toes: 14,
            handR: [-0.1, 1.215, 0.31], elbowR: [-1, -0.55, -0.35], palmR: { palm: [0.3, 1, 0.1], dir: [0.9, 0.05, 0.6], curl: 0.45 },
            handL: [0.13, 1.25, 0.33], elbowL: [1, -0.55, -0.35], palmL: { palm: [-0.4, 0.9, -0.1], dir: [-0.7, 0.1, 0.8], curl: 0.5 },
          });
          const { j, T, H } = b;
          for (const sg of [-1, 1] as const) sleeve(b, sg, 1.86, [[0.062, 0.08], 0.072, 0.066, 0.064, 0.058], { folds: 7, amp: 0.018, top: 0.8 });
          breeches(b, 0.09);
          slope(b, 0.1, 0.585, 19);
          // coat: open in front from the breast to the calves
          for (const sx of [-1, 1]) drape(s, [
            [T(sx * 0.06, 0.54, 0.085), T(sx * 0.12, 0.555, -0.01), T(sx * 0.0, 0.55, -0.115)],
            [T(sx * 0.115, 0.36, 0.15), T(sx * 0.185, 0.34, 0.02), T(0, 0.36, -0.15)],
            [T(sx * 0.12, 0.12, 0.14), T(sx * 0.19, 0.1, 0.02), T(0, 0.12, -0.14)],
            [T(sx * 0.14, -0.2, 0.13), T(sx * 0.24, -0.2, 0.0), T(0, -0.2, -0.19)],
            [T(sx * 0.17, -0.67, 0.12), T(sx * 0.3, -0.67, -0.02), T(0, -0.68, -0.26)],
          ], { folds: 7, amp: 0.026, top: 0.08, thick: 0.026, hem: 0.02, fall: 0.9, seed: 3 + sx });
          for (const y of [0.05, -0.05]) for (const sx of [-1, 1]) crease(b, [[sx * 0.09, y + 0.03], [sx * 0.03, y]], 0.01);
          trim(b, () => {
            // falling cape collar over broad lapels
            for (const sx of [-1, 1]) {
              s.sheet([
                [T(0, 0.605, -0.085), T(sx * 0.062, 0.605, -0.05), T(sx * 0.078, 0.592, 0.02), T(sx * 0.055, 0.55, 0.09)],
                [T(0, 0.61, -0.13), T(sx * 0.1, 0.612, -0.08), T(sx * 0.135, 0.598, 0.02), T(sx * 0.1, 0.545, 0.12)],
                [T(0, 0.48, -0.165), T(sx * 0.16, 0.53, -0.1), T(sx * 0.225, 0.555, 0.02), T(sx * 0.16, 0.495, 0.14)],
              ], 0.02, { k: 0.005 });
              patch(b, [[[sx * 0.05, 0.53], [sx * 0.12, 0.49]], [[sx * 0.07, 0.42], [sx * 0.15, 0.4]], [[sx * 0.09, 0.28], [sx * 0.12, 0.27]]], 0.02, 0.012);
            }
            // open shirt with its ruffles
            for (const sx of [-1, 1]) s.sheet(Array.from({ length: 11 }, (_, i) => { const y = 0.525 - i * 0.021; return [b.F(sx * 0.006, y, 0.008), b.F(sx * 0.03, y, 0.016 + 0.006 * (i % 2)), b.F(sx * 0.058, y + 0.008, 0.012 + 0.018 * (i % 2))]; }), 0.012, { k: 0.004 });
            // waistcoat edge and buttons
            crease(b, [[-0.08, 0.08], [0, 0.055], [0.08, 0.08]], 0.012, { k: 0.004 });
            for (let i = 0; i < 4; i++) s.ball(b.F(0.012, 0.27 - i * 0.05, 0.002), 0.0085, { k: 0.002 });
            // cuffs, garters
            for (const [E, A] of [[j.elbowL, j.handL], [j.elbowR, j.handR]]) s.ring(lerp(E, A, 0.82), 0.05, 0.017, norm(sub(A, E)), { k: 0.004 });
            for (const [K, F] of [[j.kneeL, j.footL], [j.kneeR, j.footR]]) s.ring(lerp(K, F, 0.14), 0.056, 0.01, norm(sub(F, K)), { k: 0.004 });
          });
          onHead(b, () => {
            // hair waving back from the brow to the shoulders
            for (const sx of [-1, 1]) s.ell(H(sx * 0.078, -0.03, -0.034), [0.024, 0.085, 0.04], { k: 0.015 });
            s.ell(H(0, -0.05, -0.075), [0.07, 0.1, 0.036], { k: 0.015 });
            sleek(b, 58, 0);
            for (let i = 0; i < 4; i++) tress(b, [comb(0.12, 58 + i * 20, 0.004), comb(0.5, 60 + i * 20, 0.02), [0.09, 0.062 - i * 0.004, 0.022 - i * 0.024], [0.104, 0.02, 0.008 - i * 0.022], [0.093, -0.03, -0.006 - i * 0.022], [0.106, -0.07 - i * 0.006, -0.012 - i * 0.02], [0.09, -0.11 - i * 0.01, -0.024 - i * 0.018]], 0.0215, 5, true);
            tress(b, [comb(0, 90, 0.01), comb(0, 130, 0.016), [0, 0.0, -0.118], [0, -0.07, -0.108], [0.0, -0.13, -0.1]], 0.034, 6);
          });
        }, 0.03);
        s.at({ pos: [0.02, 1.31, 0.37], rx: -30, rz: 5 }, () => {
          for (const sx of [-1, 1]) { s.block([sx * 0.088, 0, 0], [0.176, 0.012, 0.25], undefined, { rz: sx * 14 }); s.block([sx * 0.082, 0.02, 0], [0.162, 0.028, 0.235], undefined, { rz: sx * 11 }); }
        });
      });
    },
  },
  {
    id: 'gruen',
    name: 'Anastasius-Grün-Denkmal',
    place: 'Schillerplatz',
    artist: 'Karl Schwerzek',
    year: '1891',
    about: 'Herm of the poet Anastasius Grün hung with a gilt rose garland, an Apollo relief on the shaft; a torch-bearing genius sits beside broken antique column pieces.',
    x: -383.0,
    z: 448.6,
    facing: 90,
    photo: 'gruen',
    clear: 3,
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 78000;
      hermStele(s, ['ANASTASIUS', 'GRÜN.'], {
        hair: 'wavy', beard: 'sideburns', locks: { recede: 0.6 }, age: 0.75, head: { pitch: 1, yaw: 3 }, traits: { nose: 1.12, hook: 0.35, long: 1.0, hollow: 0.45, brow: 1.2, frown: 0.35, smile: -0.2, jaw: 0.95 },
      }, (b) => {
        // hair parted left of the middle: a tuft thrown up over his left temple, the rest combed to the right, all ending in curls round the ears
        tress(b, [comb(0.02, 56, -0.004), comb(0.12, 64, 0.03), comb(0.42, 72, 0.042), comb(0.74, 78, 0.034), [0.1, 0.066, 0.012], [0.099, 0.044, 0.03], [0.088, 0.048, 0.04]], 0.018, 5);
        tress(b, [comb(0.05, 78, 0.012), comb(0.4, 86, 0.032), comb(0.78, 92, 0.03), [0.104, 0.04, -0.006], [0.107, 0.014, 0.01], [0.096, 0.012, 0.026]], 0.017, 5);
        tress(b, [comb(0.04, 60, -0.002), comb(-0.3, 64, 0.02), comb(-0.62, 72, 0.026), [-0.094, 0.074, 0.016], [-0.104, 0.046, 0.022], [-0.098, 0.024, 0.036], [-0.086, 0.036, 0.044]], 0.018, 5);
        tress(b, [comb(0.02, 80, 0.012), comb(-0.4, 86, 0.026), comb(-0.78, 92, 0.028), [-0.105, 0.036, -0.006], [-0.108, 0.01, 0.008], [-0.097, 0.008, 0.026]], 0.017, 5);
        tress(b, [comb(0.05, 108, 0.012), comb(0.55, 112, 0.026), [0.1, 0.04, -0.035], [0.107, 0.0, -0.036], [0.095, -0.03, -0.024], [0.1, -0.034, -0.008]], 0.016, 4, true);
        tress(b, [comb(0.1, 132, 0.012), comb(0.6, 138, 0.02), [0.088, 0.0, -0.066], [0.085, -0.045, -0.058], [0.082, -0.07, -0.036]], 0.016, 4, true);
        // whiskers curling forward from the ears into the moustache, the chin shaved
        tress(b, [[0.03, -0.062, 0.09], [0.044, -0.069, 0.08], [0.058, -0.06, 0.072], [0.069, -0.052, 0.058]], 0.0085, 3, true);
        tress(b, [[0.074, -0.004, 0.014], [0.084, -0.024, 0.026], [0.084, -0.044, 0.042], [0.073, -0.054, 0.058], [0.065, -0.046, 0.066]], 0.012, 4, true);
        tress(b, [[0.074, -0.024, 0.01], [0.086, -0.05, 0.022], [0.084, -0.074, 0.04], [0.071, -0.082, 0.056], [0.063, -0.072, 0.064]], 0.013, 4, true);
        tress(b, [[0.068, -0.052, 0.012], [0.078, -0.08, 0.024], [0.074, -0.104, 0.04], [0.059, -0.108, 0.054], [0.053, -0.097, 0.062]], 0.013, 4, true);
      });
      // Apollo with his bow, rays round the head, in low relief
      const P = (px: number, py: number, up = 0): V3 => { const y = 2.34 - (py - 725) / 320; return [(px - 457) / 320, y, 0.165 + (0.04 * (y - 0.99)) / 1.63 + up]; };
      s.piece(() => {
        const o = { k: 0.004, squash: [[0, 0, 1], 0.55] as [V3, number] };
        for (let i = 0; i < 13; i++) { const a = -0.35 + (i / 12) * (Math.PI + 0.7); s.limb(add(P(450, 805), [Math.cos(a) * 0.045, Math.sin(a) * 0.05, 0.0]), add(P(450, 805), [Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0]), 0.007, 0.004, o); }
        s.ell(P(450, 805, 0.01), [0.032, 0.041, 0.026], { k: 0.003 });
        s.tube([P(450, 822), P(449, 842), P(452, 865), P(450, 885)], [0.03, 0.055, 0.042, 0.05], o);
        s.tube([P(437, 834), P(414, 828), P(421, 806)], [0.024, 0.02, 0.014], o);
        s.tube([P(466, 834), P(488, 864), P(508, 870)], [0.024, 0.02, 0.013], o);
        s.tube([P(446, 888), P(432, 913), P(402, 946), P(396, 956)], [0.045, 0.034, 0.02, 0.012], o);
        s.tube([P(456, 888), P(458, 928), P(446, 966), P(456, 980)], [0.045, 0.033, 0.02, 0.012], o);
        s.tube(spline([P(505, 826), P(514, 848), P(508, 870), P(505, 888), P(490, 908)], 4), 0.008, { k: 0.002 });
        for (const q of [[P(424, 822), P(398, 850), P(400, 878), P(432, 888), P(470, 878)], [P(426, 836), P(406, 860), P(414, 890), P(446, 896), P(474, 888), P(488, 896)], [P(470, 842), P(484, 878), P(478, 902)], [P(440, 900), P(432, 922), P(440, 946)]]) s.tube(spline(q, 4), 0.0125, { k: 0.004 });
      }, 0.0105);
      // genius on the corner of the block, both hands round the torch, looking up at the poet
      const at: Place = { pos: [0.215, 0.79, 0.345], ry: -32, scale: 0.72 };
      const q = from(at);
      const [t0, t1]: V3[] = [[0.02, 0.8, 0.5], [-0.215, 1.6, 0.4]];
      const axis = norm(sub(q(t1), q(t0)));
      s.at(at, () => s.piece(() => {
        const b = cherub(s, {
          pelvis: [0, 0.075, 0], lean: 6, side: -6, head: { yaw: -28, pitch: -34, tilt: -6 },
          footR: q([-0.02, 0.47, 0.53]), footL: q([0.42, 0.47, 0.52]), kneeR: [-0.1, 0.5, 1], kneeL: [0.35, 0.4, 1], toes: 10,
          handR: q(lerp(t0, t1, 0.8)), handL: q(lerp(t0, t1, 0.6)), holdR: axis, holdL: axis, gripRadius: 0.036, elbowR: [-0.6, -0.2, -0.6], elbowL: [0.5, -0.8, 0.2],
        });
        const { T, j } = b;
        for (const sx of [-1, 1]) trim(b, () => feathers(s, T(sx * 0.05, 0.42, -0.1), add(T(sx * 0.85, 0.02, -0.75), mul(j.pelvis, -1)), add(T(sx * 0.25, -0.9, -0.35), mul(j.pelvis, -1)), 0.44), 0.55);
        // cloth over his shoulder, down the back and across the thigh
        s.tube(spline([T(-0.12, 0.2, 0.16), T(-0.13, 0.4, 0.13), T(-0.11, 0.56, 0.03), T(-0.05, 0.5, -0.12), T(0.06, 0.25, -0.17), T(0.2, 0.05, -0.12)], 4), [...Array(21)].map((_, i) => 0.032 + 0.012 * Math.sin(i * 0.4)), { k: 0.01, folds: { n: 5, amp: 0.008, twist: 1 } });
        drape(s, [[T(-0.2, 0.1, -0.08), T(-0.16, 0.13, 0.12), T(-0.03, 0.04, 0.2), T(0.05, -0.02, 0.2)], [T(-0.26, 0.0, 0.02), T(-0.2, 0.05, 0.24), T(-0.06, 0.02, 0.3), T(0.03, -0.05, 0.28)], [T(-0.28, -0.14, 0.1), T(-0.22, -0.04, 0.34), T(-0.06, -0.12, 0.38), T(0.02, -0.18, 0.32)]], { folds: 6, amp: 0.016, thick: 0.024, top: 0.7, hem: 0.03 });
        drape(s, [[T(0.12, 0.2, -0.16), T(0.24, 0.12, -0.1)], [T(0.2, 0.0, -0.16), T(0.33, -0.02, -0.04)], [T(0.25, -0.12, -0.12), T(0.42, -0.14, 0.02)]], { folds: 3, amp: 0.02, thick: 0.026, top: 0.6, hem: 0.03, cols: 14 });
      }, 0.021));
      s.piece(() => {
        const L = (t: number) => lerp(t0, t1, t);
        const d = norm(sub(t1, t0));
        s.limb(L(0), L(0.9), 0.022, 0.032, { k: 0.003, folds: { n: 7, amp: 0.003 } });
        for (const t of [0.5, 0.7, 0.88]) s.ring(L(t), 0.03, 0.009, d, { k: 0.003 });
        s.limb(L(0.9), L(0.99), 0.034, 0.066, { k: 0.004 });
        s.ring(L(1.0), 0.064, 0.013, d, { k: 0.003 });
        // flame of twisted tongues
        for (let i = 0; i < 6; i++) { const a = i * 1.05; const w = (r: number, t: number, b: number): V3 => add(L(t), [Math.cos(a + b) * r, 0, Math.sin(a + b) * r]); s.tube(spline([w(0.03, 1.0, 0), w(0.052, 1.06, 0.4), w(0.036, 1.13, 0.9), w(0.008, 1.2, 1.4)], 3), [0.02, 0.025, 0.028, 0.028, 0.028, 0.026, 0.022, 0.016, 0.012, 0.007], { k: 0.003 }); }
      }, 0.013);
      // broken antiques on the other corner: an Ionic capital on its side, a stump with leaves
      s.piece(() => {
        s.at({ pos: [-0.36, 0.92, 0.27], ry: 25, rz: -30, scale: 1 }, () => {
          s.slab([0, 0.1, 0], [0.34, 0.045, 0.27], 0.008);
          s.slab([0, 0.05, 0], [0.24, 0.07, 0.23], 0.01, { k: 0.005 });
          for (const sx of [-1, 1]) {
            s.drum([sx * 0.145, 0.0, -0.115], [sx * 0.145, 0.0, 0.135], 0.078, { k: 0.004 });
            const w = Array.from({ length: 22 }, (_, i): V3 => { const a = i * 0.55; const r = 0.07 * (1 - i / 24); return [sx * (0.145 + Math.cos(a) * r), Math.sin(a) * r, 0.137]; });
            s.tube(w, 0.0115, { k: 0.002 });
          }
          for (let i = 0; i < 4; i++) s.ell([-0.06 + i * 0.04, 0.03, 0.118], [0.016, 0.026, 0.02], { k: 0.002 });
          s.limb([0, 0.02, 0], [0, -0.1, 0], 0.1, 0.095, { k: 0.004, folds: { n: 12, amp: 0.006 } });
        });
        s.limb([-0.31, 0.8, 0.12], [-0.27, 1.16, 0.13], 0.095, 0.075, { k: 0.01, folds: { n: 9, amp: 0.007 } });
        for (let i = 0; i < 8; i++) { const a = i * 0.8; const c: V3 = [-0.27 + Math.cos(a) * 0.055, 1.14, 0.13 + Math.sin(a) * 0.055]; s.tube(spline([c, add(c, [Math.cos(a) * 0.03, 0.09, Math.sin(a) * 0.03]), add(c, [Math.cos(a) * 0.075, 0.13, Math.sin(a) * 0.075]), add(c, [Math.cos(a) * 0.1, 0.1, Math.sin(a) * 0.1])], 3), [0.026, 0.028, 0.03, 0.03, 0.03, 0.028, 0.026, 0.022, 0.018, 0.012], { k: 0.004, squash: [[Math.cos(a), 0, Math.sin(a)], 0.6] }); }
        s.ell([-0.25, 1.24, 0.13], [0.05, 0.07, 0.05], { k: 0.01 });
      }, 0.0145);
    },
  },
  {
    id: 'lenau',
    name: 'Nikolaus-Lenau-Denkmal',
    place: 'Schillerplatz',
    artist: 'Karl Schwerzek',
    year: '1891',
    about: 'Herm of Nikolaus Lenau with a gilt flower garland and a relief of Selene under a golden star; a putto with a harp and a sphinx flank the shaft.',
    x: -297.8,
    z: 476.2,
    facing: 295,
    photo: 'lenau',
    clear: 3,
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 78000;
      hermStele(s, ['LENAU.'], {
        hair: 'wavy', beard: 'moustache', locks: { recede: 0.1, twirl: 0.2, span: 0.9 }, age: 0.55, head: { pitch: 0, yaw: -3 },
        traits: { nose: 1.06, long: 1.04, hollow: 0.35, brow: 1.15, frown: 0.45, smile: -0.35, jaw: 1.02 },
      }, (b) => {
        // parted high on his left, combed smooth across the brow; the short side falls over the temple in heavy locks; whiskers down to the jaw
        for (let i = 0; i < 4; i++) { const t = 58 + i * 21; tress(b, [comb(0.42, t + 2, 0.002), comb(0.16, t - 2, 0.02), comb(-0.3, t - 1, 0.022), comb(-0.68, t + 5, 0.021), [-0.091 - 0.003 * i, 0.056 - i * 0.006, 0.026 - i * 0.026], [-0.091 - 0.004 * i, 0.02 - i * 0.012, 0.016 - i * 0.022], [-0.08, 0.004 - i * 0.014, 0.012 - i * 0.02]], 0.0185, 5); }
        for (let i = 0; i < 4; i++) { const t = 58 + i * 21; tress(b, [comb(0.42, t, 0.002), comb(0.62, t - 1, 0.022), [0.086, 0.078 - i * 0.004, 0.036 - i * 0.03], [0.096, 0.046 - i * 0.008, 0.026 - i * 0.026], [0.096, 0.016 - i * 0.012, 0.018 - i * 0.022], [0.083, 0.004 - i * 0.014, 0.026 - i * 0.02]], 0.0165, 4); }
        tress(b, [[0.071, 0.0, 0.012], [0.0735, -0.028, 0.02], [0.071, -0.054, 0.028], [0.062, -0.074, 0.038]], 0.0085, 3, true);
      });
      // Selene drifting down in a wind-blown robe under a gold star
      const P = (px: number, py: number, up = 0): V3 => { const y = 2.34 - (py - 445) / 247; return [(px - 476) / 247, y, 0.165 + (0.04 * (y - 0.99)) / 1.63 + up]; };
      s.piece(() => {
        const o = { k: 0.004, squash: [[0, 0, 1], 0.55] as [V3, number] };
        s.ell(P(462, 512, 0.012), [0.034, 0.044, 0.026], { k: 0.003 });
        s.tube(spline([P(450, 530), P(450, 506), P(464, 498), P(478, 508), P(484, 524)], 3), 0.014, { k: 0.004 });
        s.tube([P(464, 528), P(466, 548), P(464, 570), P(470, 595), P(486, 622), P(497, 640)], [0.034, 0.05, 0.056, 0.05, 0.034, 0.014], o);
        s.tube([P(455, 536), P(444, 556), P(428, 573)], [0.022, 0.018, 0.012], o);
        s.tube([P(476, 536), P(488, 552), P(474, 545)], [0.022, 0.018, 0.013], o);
        for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; s.ball(add(P(428, 566), [Math.cos(a) * 0.017, Math.sin(a) * 0.017, 0.006]), 0.011, { k: 0.002 }); }
        for (const q of [
          [P(480, 522), P(498, 528), P(510, 546), P(500, 562)], [P(484, 532), P(504, 548), P(502, 572), P(494, 590)],
          [P(452, 560), P(458, 590), P(476, 615), P(494, 640)], [P(464, 556), P(470, 590), P(486, 612), P(500, 634)], [P(476, 556), P(484, 585), P(498, 606), P(506, 626)], [P(446, 572), P(452, 592), P(466, 612)],
        ]) s.tube(spline(q, 4), 0.0115, { k: 0.003 });
      }, 0.0105);
      s.piece(() => { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.5; s.limb(P(488, 491, 0.006), add(P(488, 491, 0.004), [Math.cos(a) * 0.032, Math.sin(a) * 0.032, 0]), 0.0095, 0.004, { m: GILT, k: 0.002 }); } }, 0.007);
      // putto on the corner of the block, a butterfly in his lap, one arm round the harp
      const at: Place = { pos: [-0.26, 0.79, 0.34], ry: 14, scale: 0.74 };
      const q = from(at);
      s.at(at, () => s.piece(() => {
        const b = cherub(s, {
          pelvis: [0, 0.075, 0], lean: 5, side: 4, head: { yaw: -14, pitch: 24, tilt: -10 }, locks: { vol: 0.8 },
          footR: q([-0.48, 0.47, 0.54]), footL: q([-0.07, 0.47, 0.53]), kneeR: [-0.4, 0.4, 1], kneeL: [0.1, 0.5, 1], toes: 12,
          handR: q([-0.33, 1.07, 0.6]), palmR: { palm: [0.2, 1, 0.1], dir: [0.7, 0.2, 0.6], curl: 0.6 }, elbowR: [-1, -0.3, -0.1],
          handL: q([0.1, 1.2, 0.3]), elbowL: [1, -0.4, -0.5], palmL: { palm: [-0.5, 0, 1], dir: [1, 0.2, 0.2], curl: 0.7 },
        });
        const { T, j } = b;
        for (const sx of [-1, 1]) trim(b, () => feathers(s, T(sx * 0.05, 0.44, -0.1), add(T(sx * 0.62, 0.5, -0.6), mul(j.pelvis, -1)), add(T(sx * 0.35, -0.9, -0.2), mul(j.pelvis, -1)), 0.34), 0.55);
        // butterfly
        trim(b, () => {
          const c = add(j.gripR, [0, 0.03, 0]);
          s.limb(add(c, [-0.02, -0.02, 0]), add(c, [0.03, 0.05, 0.03]), 0.012, 0.012);
          for (const sg of [-1, 1]) s.sheet([[add(c, [0, 0, 0]), add(c, [0.02, 0.03, 0.02])], [add(c, [sg * 0.05, 0.07, -0.02]), add(c, [sg * 0.045 + 0.02, 0.13, 0.01])]], 0.014, { k: 0.004 });
        });
        // cloth over the lap, falling between the knees; strap of it up over the shoulder
        drape(s, [[T(-0.24, 0.12, -0.02), T(-0.18, 0.14, 0.14), T(-0.05, 0.03, 0.2), T(0.06, -0.02, 0.18)], [T(-0.27, 0.0, 0.08), T(-0.2, 0.05, 0.28), T(-0.05, -0.02, 0.32), T(0.05, -0.05, 0.28)], [T(-0.24, -0.14, 0.16), T(-0.17, -0.06, 0.38), T(-0.05, -0.16, 0.38), T(0.03, -0.2, 0.34)]], { folds: 6, amp: 0.018, thick: 0.024, top: 0.7, hem: 0.05 });
        drape(s, [[T(0.1, 0.56, -0.04), T(0.2, 0.53, -0.02)], [T(0.12, 0.42, 0.13), T(0.22, 0.42, 0.08)], [T(0.16, 0.2, 0.15), T(0.24, 0.2, 0.08)], [T(0.16, 0.0, 0.14), T(0.25, -0.02, 0.06)]], { folds: 3, amp: 0.012, thick: 0.024, top: 0.8, cols: 14 });
      }, 0.0205));
      // kithara leaning on the shaft: straight post, scalloped neck ending in a scroll, bowed back
      s.at({ pos: [0.07, 0.775, 0.37], rz: 7, ry: 2, scale: 1.1 }, () => s.piece(() => {
        const front: V3[] = [[-0.11, 0.62, 0], [-0.05, 0.5, 0], [-0.02, 0.52, 0], [0.03, 0.5, 0], [0.07, 0.56, 0], [0.12, 0.585, 0], [0.165, 0.54, 0], [0.185, 0.44, 0], [0.185, 0.32, 0], [0.155, 0.2, 0], [0.09, 0.1, 0], [0.01, 0.03, 0], [-0.03, 0.0, 0]];
        const back = spline(front, 3);
        for (let i = 0; i + 1 < back.length; i++) s.sheet([[back[i], back[i + 1]], [lerp(back[i], [-0.03, 0.2, 0], 1), lerp(back[i + 1], [-0.03, 0.2, 0], 1)]].map((row, k) => row.map((p): V3 => (k ? [-0.055, Math.min(0.55, Math.max(0.06, p[1] * 0.5 + back[i][1] * 0.5)), 0] : p))), 0.05, { k: 0.002 });
        s.tube(spline(front.slice(5), 4), 0.022, { k: 0.004, squash: [[0, 0, 1], 1.7] });
        s.tube(spline(front.slice(0, 6), 4), 0.019, { k: 0.004, squash: [[0, 0, 1], 1.7] });
        s.limb([-0.115, 0.66, 0], [-0.03, -0.02, 0], 0.026, 0.026, { k: 0.003, squash: [[0, 0, 1], 1.5] });
        const c: V3 = [0.105, 0.525, 0];
        s.tube(Array.from({ length: 16 }, (_, i): V3 => { const a = 1.2 + i * 0.52; const r = 0.06 * (1 - i / 18); return add(c, [Math.cos(a) * r, Math.sin(a) * r, 0.0]); }), 0.0165, { k: 0.003, squash: [[0, 0, 1], 2.1] });
        s.ring([0.06, 0.3, 0.032], 0.03, 0.006, [0, 0, 1], { k: 0.002 });
        for (let i = 0; i < 4; i++) s.limb([-0.055 + i * 0.03, 0.47, 0.034], [-0.03 + i * 0.03, 0.12 + i * 0.02, 0.034], 0.005, 0.005, { k: 0.002 });
      }, 0.012));
      // sphinx: head and breast of a woman in the striped nemes, cobra on the brow, looking out sideways
      s.at({ pos: [0.33, -0.2, 0.17], ry: 82, scale: 0.96 }, () => s.piece(() => {
        const b = bodyOf(s, { female: true, hair: 'none', headScale: 1.24, neck: -0.03, handL: [0.3, 0.8, 0], handR: [-0.3, 0.8, 0], traits: { nose: 1.05, lips: 1.1 } });
        const { H, T } = b;
        trim(b, () => {
          s.ell(H(0, 0.056, -0.036), [0.092, 0.09, 0.104], { k: 0.006 });
          s.tube(spline([H(-0.082, 0.012, 0.03), H(-0.062, 0.07, 0.07), H(0, 0.086, 0.09), H(0.062, 0.07, 0.07), H(0.082, 0.012, 0.03)], 4), 0.011, { k: 0.003 });
          for (const sx of [-1, 1]) {
            // cloth flaring from the temples, then the ribbed lappets on the breast
            s.sheet([[H(sx * 0.07, 0.09, -0.02), H(sx * 0.05, 0.11, -0.08)], [H(sx * 0.108, 0.02, -0.004), H(sx * 0.09, 0.02, -0.1)], [H(sx * 0.128, -0.075, -0.004), H(sx * 0.11, -0.08, -0.1)], [H(sx * 0.115, -0.13, 0.02), H(sx * 0.1, -0.14, -0.08)]], 0.03, { k: 0.01 });
            s.sheet([[H(sx * 0.066, -0.09, 0.03), H(sx * 0.12, -0.09, 0.012)], [T(sx * 0.05, 0.43, 0.135), T(sx * 0.125, 0.43, 0.11)], [T(sx * 0.05, 0.27, 0.17), T(sx * 0.12, 0.27, 0.14)]], 0.028, { k: 0.008 });
            for (let i = 0; i < 9; i++) s.limb(lerp(H(sx * 0.066, -0.095, 0.05), T(sx * 0.05, 0.29, 0.188), i / 8), lerp(H(sx * 0.12, -0.095, 0.03), T(sx * 0.12, 0.29, 0.158), i / 8), 0.006, 0.006, { k: 0.003, cut: true });
            for (let i = 0; i < 6; i++) s.tube(spline([H(sx * 0.03, 0.14 - i * 0.008, -0.06 - i * 0.012), H(sx * (0.088 + i * 0.004), 0.075 - i * 0.03, -0.05 - i * 0.004), H(sx * (0.122 - i * 0.001), -0.02 - i * 0.02, -0.05 - i * 0.004)], 3), 0.005, { k: 0.003, cut: true });
          }
          s.tube(spline([H(0, 0.09, 0.092), H(0, 0.125, 0.112), H(0, 0.155, 0.1), H(0, 0.185, 0.112), H(0, 0.18, 0.14)], 3), [0.014, 0.016, 0.018, 0.018, 0.017, 0.016, 0.018, 0.02, 0.02, 0.02, 0.017, 0.014, 0.01], { k: 0.005 });
          s.tube(spline([H(0, 0.145, 0.06), H(0, 0.165, 0.03), H(0, 0.13, 0.0)], 3), 0.014, { k: 0.005 });
        }, 0.6);
        // sloping back
        s.limb(T(0, 0.45, -0.1), T(0, 0.2, -0.24), 0.12, 0.13, { k: 0.05 });
        for (const sx of [-1, 1]) s.slab([sx * 1.17, 0.9, 0], [2, 2, 3], 0.004, { cut: true, k: 0.004 });
        s.slab([0, 0.9, -1.28], [3, 2, 2], 0.004, { cut: true, k: 0.004 });
        saw(s, 1.12);
      }, 0.019));
      s.block([0.33, 0.825, 0.17], [0.4, 0.13, 0.32]);
    },
  },
  {
    id: 'werfel',
    name: 'Franz-Werfel-Denkmal',
    place: 'Schillerplatz',
    artist: 'Roland Martirosjan, Ohan Petrosjan, Manfred Hagleitner',
    year: '1998',
    about: 'Granite pillar from the Armenian people, thanking Franz Werfel for The Forty Days of Musa Dagh; his bronze head sits in a round niche.',
    x: -370.4,
    z: 410.6,
    facing: 135,
    photo: 'werfel',
    clear: 2.5,
    build: (s) => {
      const g = '#85868a';
      s.tone = g;
      const D = 0.21;
      const half = (y: number) => 0.375 - 0.075 * ((y - 0.2) / 2.78);
      const front = (y0: number, y1: number) => s.frustum([[-half(y0), -D], [half(y0), -D], [half(y0), D], [-half(y0), D]], [[-half(y1), -D], [half(y1), -D], [half(y1), D], [-half(y1), D]], y0, y1);
      // base slab, block and crossbeam in front of the pillar's foot
      s.stack([{ w: 1.16, d: 0.86, h: 0.2 }], 0, 0, 0.08);
      s.block([0, 0.29, 0.31], [0.31, 0.18, 0.22]);
      s.block([0, 0.475, 0.32], [1.0, 0.19, 0.26]);
      front(0.2, 1.62);
      front(1.626, 1.98);
      // the round bowl of the niche: face of the pillar as a ring of masonry, dished behind it
      const [cy, R] = [2.31, 0.292];
      const [y0, y1] = [1.98, 2.7];
      s.piece(() => {
        s.shape((x, y, z) => {
          const w = half(y);
          return Math.max(Math.abs(x) - w, y0 - y, y - y1, Math.abs(z) - D);
        }, [0, 2.34, 0], 0.6, { k: 0.001 });
        const deep = 0.17;
        const B = (R * R + deep * deep) / (2 * deep);
        s.ball([0, cy, D - deep + B], B, { cut: true, k: 0.002, m: '#9a9a9b' });
      }, 0.017);
      front(2.7, 2.98);
      // crown block standing forward, with the Armenian letters
      s.block([0, 3.115, 0.03], [0.65, 0.27, 0.5]);
      s.piece(() => {
        const z = 0.283;
        const o = { m: '#a3a4a6', k: 0.002 };
        const T = (p: Array<[number, number]>) => s.tube(p.map(([x, y]): V3 => [x, y, z]), 0.0105, o);
        const arch = (x: number, w: number, up: number): Array<[number, number]> => Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI; return [x - Math.cos(a) * w, up + Math.sin(a) * w * 0.9]; });
        const pitch = 0.0735;
        for (let i = 0; i < 7; i++) {
          const x = -0.2205 + i * pitch;
          T(arch(x, pitch / 2, 3.15));
          const low = [3.04, 3.09, 3.04, 3.08, 3.04, 3.04, 3.09][i];
          T([[x - pitch / 2, 3.15], [x - pitch / 2, low]]);
          if (i % 2 === 0) T([[x - pitch / 2, 3.04], [x + pitch / 4, 3.04]]);
          if (i % 3 !== 2) T([[x, 3.13], [x, 3.06]]);
          if (i === 5) T([[x - pitch / 2, 3.1], [x + pitch / 5, 3.1]]);
        }
        T([[0.257, 3.15], [0.257, 3.04]]);
        s.ball([0.02, 3.1, z], 0.016, o);
      }, 0.011);
      // the post that carries the head
      s.block([0, 1.995, 0.2], [0.14, 0.31, 0.16]);
      const gold = '#b8954a';
      inscribe(s, [['FRANZ', 0.062, 1.715], ['WERFEL', 0.062, 1.575], ['1890–1945', 0.03, 1.505]], D, gold, { face: 'sans', depth: 0.004 });
      inscribe(s, [['IN DANKBARKEIT', 0.021, 0.98], ['UND HOCHACHTUNG', 0.021, 0.946], ['DAS ARMENISCHE VOLK', 0.021, 0.912]], D, gold, { face: 'sans', depth: 0.002 }, 0.12);
      s.tone = '#6a6051';
      s.at({ pos: [0, -0.029, 0.2], scale: 1.4 }, () => s.piece(() => {
        const b = bodyOf(s, {
          dress: 'nude', muscle: 0, girth: 1.1, hair: 'none', age: 0.9, head: { pitch: -3 },
          traits: { jaw: 1.24, long: 0.98, chin: 1.05, nose: 0.98, hollow: -1.7, brow: 1.45, frown: 1, smile: -1, lips: 1.35, eyes: 1.05 },
          handL: [0.36, 0.86, 0], handR: [-0.36, 0.86, 0],
        });
        const { H } = b;
        onHead(b, () => {
          s.ell(H(0, 0.045, -0.04), [0.084, 0.082, 0.082], { k: 0.012 });
          // the mane: thin over the crown, thick strands standing off from the temples to the jaw
          for (const sx of [-1, 1]) {
            s.ell(H(sx * 0.082, 0.012, -0.03), [0.024, 0.06, 0.042], { k: 0.015 });
            s.ell(H(sx * 0.09, -0.03, -0.034), [0.022, 0.04, 0.036], { k: 0.015 });
          }
          for (const sx of [-1, 1]) for (let i = 1; i < 6; i++) {
            const f = Math.min(1, i / 3);
            const y = 0.112 - i * 0.03;
            const q = 0.005 * Math.sin(i * 2.7 + sx);
            const x0 = 0.05 + 0.03 * f;
            tress(b, [[sx * (x0 + 0.002), y + 0.02, 0.034 - f * 0.026], [sx * (x0 + 0.014 + 0.004 * f), y + 0.012, 0.012 - f * 0.018], [sx * (x0 + 0.018 + 0.006 * f + q), y, -0.014 - f * 0.012], [sx * (x0 + 0.014 + 0.006 * f), y - 0.018, -0.036], [sx * (x0 + 0.018 + 0.006 * f - q), y - 0.026, -0.058]], 0.0165, 4);
          }
          for (const u of [-0.6, -0.36, -0.12, 0.12, 0.36, 0.6]) tress(b, [comb(u, 66, 0), comb(u * 1.05, 80, 0.006), comb(u * 1.1, 104, 0.008), comb(u, 140, 0.008)], 0.0125, 4);
          for (const y of [0.05, 0.064]) s.tube(spline([H(-0.034, y - 0.004, 0.077), H(-0.012, y, 0.0845), H(0.012, y, 0.0845), H(0.034, y - 0.004, 0.077)], 3), 0.0024, { k: 0.004, cut: true });
        });
        for (const sx of [-1, 1]) s.slab(b.T(sx * 0.3, 0.42, 0), [0.45, 0.3, 0.8], 0.004, { cut: true, k: 0.02 });
        saw(s, 1.555);
      }, 0.018));
    },
  },
  {
    id: 'weinheber',
    name: 'Josef-Weinheber-Denkmal (Weinheber ausgehoben)',
    place: 'Schillerplatz',
    artist: 'Josef Bock, Heribert Rath; 2019 Plattform Geschichtspolitik',
    year: '1975 / 2019',
    about: 'Bronze head of the Nazi poet Josef Weinheber on a granite block. In 2019 the turf around it was dug out to expose the hidden concrete foundation laid in 1991 to secure the monument against attacks.',
    x: -313.0,
    z: 425.4,
    facing: 340,
    photo: 'weinheber',
    clear: 4,
    build: (s) => {
      // turf hollow: a low grassy rim falling in to the exposed foundation
      const grass = '#4a6a30';
      const ring = (r: number) => Array.from({ length: 20 }, (_, i): [number, number] => [Math.sin((i / 20) * 6.283) * r, Math.cos((i / 20) * 6.283) * r * 0.85]);
      s.frustum(ring(3.2), ring(2.6), 0, 0.35, grass);
      s.frustum(ring(1.35), ring(2.6), 0.0, 0.35, grass, false);
      s.water(ring(1.35), 0.02, 0, 0, grass);
      // rough concrete foundation, then the granite block with its recessed top
      s.block([0, 0.3, 0], [1.05, 0.6, 1.05], '#9b9a94');
      s.block([0, 0.62, 0], [1.1, 0.05, 1.1], '#8b8a84');
      const g = 'graniteLight';
      s.stack([{ w: 0.66, d: 0.66, h: 1.06, m: g }, { w: 0.6, d: 0.6, h: 0.08, m: g }], 0.6);
      s.block([0, 1.34, 0.331], [0.65, 0.155, 0.006], '#6e3a2e');
      letter(s, 'WEINHEBER', [0, 1.34, 0.334], 0.09, 0.56, '#d6d2ca', { face: 'sans', depth: 0.006 });
      s.tone = '#3f372d';
      s.at({ pos: [0, -1.56, -0.02], scale: 2.15 }, () => s.piece(() => {
        const b = bodyOf(s, {
          dress: 'nude', muscle: 0, girth: 1.12, hair: 'none', age: 0.45, head: { pitch: 1 },
          traits: { jaw: 1.12, long: 1.03, chin: 1.12, nose: 1.08, hollow: -0.15, brow: 1.1, frown: 0.28, smile: -0.25, lips: 0.85, eyes: 1.05 },
          handL: [0.36, 0.86, 0], handR: [-0.36, 0.86, 0],
        });
        const { H } = b;
        s.limb(H(0, -0.04, -0.03), b.T(0, 0.56, 0.0), 0.058, 0.06, { k: 0.03 });
        onHead(b, () => {
          // thick hair rising from the low brow in a high wave and combed back
          bridge(b, 1.15);
          mane(b, { brow: 0.42, temple: 0.46, edge: 0.26, locks: 5.6, deep: 0.0028, strands: 17, fine: 0.0018, sweep: 0.12, wave: 0.2, thick: (t, u) => 0.0075 + 0.027 * hump(t, 72, 34) * (1 - u * u) + 0.007 * hump(t, 115, 40) * (1 - u * u) });
          // full lids over deep eyes
          for (const sx of [-1, 1]) s.tube(spline([H(sx * 0.021, -0.0125, 0.078), H(sx * 0.033, -0.0185, 0.0755), H(sx * 0.046, -0.0135, 0.067)], 3), 0.0036, { k: 0.008 });
        });
        // neck cut level, tapering to the plinth
        for (const sx of [-1, 1]) s.slab(b.T(sx * 0.289, 0.36, 0), [0.45, 0.5, 0.8], 0.004, { cut: true, k: 0.02, rz: sx * 6 });
        s.slab(b.T(0, 0.45, 0.35), [0.6, 0.27, 0.5], 0.004, { cut: true, k: 0.02, rx: 8 });
        s.slab(b.T(0, 0.45, -0.34), [0.6, 0.35, 0.5], 0.004, { cut: true, k: 0.02 });
        saw(s, 1.535);
      }, 0.03));
      // the information panel at the rim
      s.block([1.9, 0.6, 1.3], [0.06, 1.2, 0.06], 'iron');
      s.block([1.9, 1.15, 1.3], [0.7, 0.5, 0.04], 'steel', { ry: -30 });
    },
  },
  {
    id: 'hofbauer',
    name: 'Clemens-Maria-Hofbauer-Denkmal',
    place: 'Minoritenplatz, at the Minoritenkirche choir',
    artist: 'Virgil Rainer; renewed by Oskar Thiede',
    year: '1913 / 1958',
    about: 'Half-figure of St Clemens Maria Hofbauer with book and crucifix on a tall pedestal with rounded corners. Destroyed in the Second World War and recreated in 1958.',
    x: -430.2,
    z: -378.5,
    facing: 106,
    photo: 'hofbauer',
    clear: 2.5,
    build: (s) => {
      s.tone = 'marbleGrey';
      const rr = (w: number, d: number, r: number, y0: number, y1: number, w2 = w, d2 = d) => s.frustum(rrect(w, d, r), rrect(w2, d2, r), y0, y1, 'marbleGrey');
      rr(1.95, 1.2, 0.3, 0, 0.16);
      rr(1.45, 0.9, 0.22, 0.16, 0.34);
      rr(0.86, 0.58, 0.1, 0.34, 0.86, 0.84, 0.56);
      rr(0.89, 0.61, 0.1, 0.86, 0.9);
      rr(0.89, 0.61, 0.1, 0.9, 0.95, 0.78, 0.5);
      rr(0.76, 0.49, 0.04, 0.95, 2.14, 0.75, 0.48);
      rr(0.77, 0.5, 0.08, 2.14, 2.18, 0.86, 0.59);
      rr(0.86, 0.59, 0.08, 2.18, 2.33);
      s.block([0, 2.375, 0], [0.74, 0.09, 0.46]);
      inscribe(s, [['DER HEILIGE', 0.04, 1.863, 0.216], ['KLEMENS MARIA HOFBAUER', 0.063, 1.784, 0.635], ['WIRKTE AN DIESER KIRCHE', 0.038, 1.714, 0.471], ['1808 – 1813', 0.04, 1.65, 0.216]], 0.2435, 'graniteBlack', { face: 'humanist' });
      s.nearOnly(() => { for (const y of [1.863, 1.65]) for (const x of [-0.133, 0.133]) for (const d of [-1, 0, 1]) s.block([x, y + d * 0.016, 0.2415], [0.024, 0.0035, 0.004], 'graniteBlack'); });
      // the priest in cassock and open mantle, arms folded: book in his left hand, the right laid over the sleeve, crucifix between
      s.tone = 'marble';
      s.at({ pos: [0, 0.755, 0.02], scale: 1.48 }, () => s.piece(() => {
        const b = bodyOf(s, {
          dress: 'trousers', girth: 1.02, hair: 'none', headScale: 1.06, neck: 0.018, age: 0.3, head: { pitch: 4, yaw: -8 },
          traits: { nose: 1.14, hook: 0.35, long: 1.0, hollow: -0.9, brow: 1.1, smile: 0.35, jaw: 1.1, chin: 1.1, lips: 0.8, eyes: 0.8 },
          handL: [-0.06, 1.315, 0.262], elbowL: [1, -0.75, -0.1], palmL: { palm: [0, -0.4, -1], dir: [-1, 0.05, 0.12], curl: 0.55 },
          handR: [0.03, 1.222, 0.288], elbowR: [-1, -0.75, 0.05], palmR: { palm: [0.1, -0.2, -1], dir: [1, -0.12, 0.05], curl: 0.35, spread: 0.2 },
        });
        const { j, T } = b;
        jacket(b, 0.98);
        sleeve(b, 1, 1.9, [[0.062, 0.085], [0.074, 0.09], 0.08, 0.078, 0.066], { folds: 6, amp: 0.016, top: 0.3 });
        sleeve(b, -1, 1.9, [[0.062, 0.085], [0.074, 0.09], 0.08, 0.078, 0.066], { folds: 6, amp: 0.016, top: 0.3 });
        slope(b, 0.1, 0.585, 18);
        // pulls across the upper arms toward the crook
        for (const sx of [-1, 1]) for (const [a, c, d] of [[[0.2, 0.44], [0.245, 0.36], [0.225, 0.27]], [[0.17, 0.4], [0.21, 0.3], [0.185, 0.24]]] as Array<Array<[number, number]>>) crease(b, [[a[0] * sx, a[1]], [c[0] * sx, c[1]], [d[0] * sx, d[1]]], 0.012);
        trim(b, () => {
          // standing collar, open at the throat
          for (const sx of [-1, 1]) s.sheet([
            [T(0, 0.64, -0.075), T(sx * 0.055, 0.638, -0.05), T(sx * 0.074, 0.622, 0.01), T(sx * 0.055, 0.59, 0.065), T(sx * 0.014, 0.555, 0.093)],
            [T(0, 0.55, -0.1), T(sx * 0.068, 0.55, -0.065), T(sx * 0.09, 0.545, 0.006), T(sx * 0.068, 0.53, 0.08), T(sx * 0.018, 0.515, 0.112)],
          ], 0.018, { k: 0.008 });
          // edges of the mantle, a broad flat band from the nape down either side of the breast
          for (const sx of [-1, 1]) {
            s.sheet([
              [T(sx * 0.02, 0.615, -0.108), T(sx * 0.02, 0.555, -0.128)], [T(sx * 0.088, 0.605, -0.045), T(sx * 0.13, 0.56, -0.06)], [T(sx * 0.094, 0.585, 0.035), T(sx * 0.155, 0.555, 0.03)],
              [b.F(sx * 0.078, 0.51, 0.016), b.F(sx * 0.15, 0.51, 0.016)], [b.F(sx * 0.078, 0.42, 0.014), b.F(sx * 0.148, 0.42, 0.014)], [T(sx * 0.085, 0.37, 0.11), T(sx * 0.15, 0.37, 0.09)],
            ], 0.022, { k: 0.004 });
          }
          crease(b, [[-0.02, 0.48], [0.03, 0.42], [0.05, 0.34]], 0.008);
          // cuffs
          for (const [E, A] of [[j.elbowL, j.handL], [j.elbowR, j.handR]]) s.ring(lerp(E, A, 0.88), 0.052, 0.012, norm(sub(A, E)), { k: 0.006 });
          // small book held shut on a finger
          s.at({ pos: add(j.gripL, [-0.075, -0.02, 0.012]), ry: 14, rz: 10, rx: -12 }, () => {
            for (const [y, q] of [[0.013, 5], [-0.013, -5]]) { s.block([0.004, y, 0], [0.135, 0.02, 0.1], undefined, { rz: q }); s.block([0, y * 2, 0], [0.15, 0.007, 0.112], undefined, { rz: q }); }
          });
          // crucifix in the crook of the arms, leaning to his left
          s.at({ pos: [0.055, 1.405, 0.225], rz: -32, rx: 6 }, () => {
            s.block([0, -0.03, 0], [0.034, 0.2, 0.022]);
            s.block([0, 0.02, 0], [0.15, 0.032, 0.0215]);
            const c = { k: 0.003 };
            s.tube([[-0.066, 0.034, 0.018], [-0.02, 0.016, 0.022], [0.02, 0.016, 0.022], [0.066, 0.034, 0.018]], 0.008, c);
            s.tube([[0, 0.018, 0.022], [0.003, -0.02, 0.024], [0, -0.07, 0.022], [0.002, -0.11, 0.02]], [0.013, 0.012, 0.011, 0.007], c);
            s.ball([0.004, 0.036, 0.03], 0.013, c);
          });
        });
        onHead(b, () => {
          // smooth hair brushed forward over the temples, a quiff standing up off the high brow
          bridge(b);
          mane(b, { brow: 0.6, temple: 0.66, edge: 0.12, locks: 3.4, deep: 0.0022, strands: 13, fine: 0.0014, sweep: -0.25, wave: 0.3, thick: (t, u) => 0.007 + 0.011 * hump(t, 58, 18) * hump(u, -0.1, 0.5) });
        });
        saw(s, 1.125);
      }, 0.024));
    },
  },
  {
    id: 'figl',
    name: 'Leopold-Figl-Denkmal',
    place: 'Minoritenplatz',
    artist: 'Franz Anton Coufal',
    year: '1973',
    about: 'Laughing bronze bust of Leopold Figl, Austria’s first post-war chancellor, set into a tall bronze stele of interlocking blocks.',
    x: -416.1,
    z: -367.6,
    facing: 230,
    photo: 'figl',
    clear: 2,
    build: (s) => {
      s.nearTris = 60000;
      const m = '#565f59';
      s.tone = m;
      // bars and slabs laid out in pixels of the front view, 2.47 mm each: x0..x1 across, y0..y1 down, z0..z1 in metres
      const X = (px: number) => (px - 390) * 0.00247;
      const Y = (py: number) => (1805 - py) * 0.00247;
      let n = 0;
      const Q = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { r?: number; rz?: number; m?: string; cut?: boolean } = {}) => {
        n++;
        s.slab([(X(x0) + X(x1)) / 2, (Y(y0) + Y(y1)) / 2, (z0 + z1) / 2], [Math.abs(X(x1) - X(x0)), Math.abs(Y(y0) - Y(y1)), z1 - z0], o.r ?? 0.006, { k: o.cut ? 0.01 : 0.012, cut: o.cut, m: o.m, rz: (o.rz ?? 0) + Math.sin(n * 2.4) * 0.8, ry: Math.sin(n * 1.7) * 1.5 });
      };
      s.piece(() => {
        // trunk of upright bars, spreading a little at the foot
        s.tube([[X(424), 0, -0.02], [X(422), Y(1640), -0.02], [X(400), Y(1400), -0.02]], [0.21, 0.19, 0.165], { k: 0.02, squash: [[0, 0, 1], 0.95] });
        for (const [x0, x1, y0, y1, z0, z1] of [[322, 372, 1430, 1805, -0.16, 0.17], [378, 432, 1440, 1805, 0.0, 0.225], [440, 512, 1480, 1700, -0.1, 0.16], [462, 520, 1700, 1805, -0.18, 0.1], [330, 470, 1100, 1480, -0.2, 0.06]]) Q(x0, x1, y0, y1, z0, z1);
        Q(435, 505, 1665, 1815, 0.02, 0.245);
        Q(380, 458, 1130, 1465, 0.02, 0.215, { m: '#55675d' });
        Q(285, 345, 1270, 1590, -0.12, 0.09);
        Q(175, 320, 1575, 1665, -0.1, 0.11, { rz: 5 });
        Q(178, 218, 1590, 1655, -0.12, 0.14);
        Q(262, 318, 1630, 1805, -0.14, 0.1);
        Q(440, 598, 1450, 1530, -0.08, 0.13, { rz: -2 });
        Q(560, 600, 1458, 1530, -0.1, 0.15);
        Q(458, 516, 1500, 1700, -0.12, 0.12);
        Q(450, 573, 1175, 1215, -0.12, 0.1);
        Q(455, 505, 1190, 1470, -0.17, 0.04);
        // frame of the niche
        Q(272, 345, 850, 1260, -0.17, 0.12);
        Q(248, 400, 800, 866, -0.18, 0.17);
        Q(300, 490, 830, 1130, -0.22, -0.06);
        const arch: V3[] = [[302, 1010], [306, 930], [330, 862], [385, 832], [450, 838], [484, 880]].map(([x, y]): V3 => [X(x), Y(y), 0.12]);
        s.tube(spline(arch, 4), 0.052, { k: 0.012, squash: [[0, 0, 1], 1.7] });
        Q(467, 527, 668, 980, -0.14, 0.13);
        Q(472, 534, 972, 1030, -0.16, 0.16);
        Q(470, 520, 1020, 1185, -0.15, 0.05);
        // slotted upper part
        Q(370, 467, 615, 828, -0.15, 0.12);
        Q(295, 332, 600, 805, -0.1, 0.11);
        Q(262, 298, 420, 805, -0.13, 0.08);
        Q(330, 372, 690, 805, -0.16, 0.02);
        Q(292, 380, 760, 806, -0.12, 0.13);
        Q(340, 373, 380, 610, -0.06, 0.13);
        Q(343, 432, 372, 406, -0.08, 0.15);
        Q(400, 432, 380, 430, -0.05, 0.16);
        Q(372, 416, 490, 620, -0.02, 0.1, { m: '#55675d' });
        Q(412, 441, 370, 620, -0.12, 0.06);
        Q(437, 466, 155, 620, -0.14, 0.09);
        Q(440, 512, 138, 175, -0.1, 0.1);
        Q(480, 511, 140, 212, -0.12, 0.12);
        Q(460, 487, 330, 406, -0.1, 0.05);
        Q(190, 322, 300, 352, -0.14, 0.1, { rz: -2 });
        Q(188, 236, 302, 378, -0.15, 0.12);
        Q(254, 298, 340, 440, -0.12, 0.09);
        Q(290, 352, 420, 470, -0.12, 0.06);
        Q(382, 441, 52, 240, -0.1, 0.08);
        Q(350, 387, 65, 385, -0.13, 0.05);
        Q(350, 400, 262, 356, -0.1, 0.12);
        Q(385, 440, 230, 380, -0.13, 0.0);
        // hook and spur to the rear
        s.slab([X(430), 2.79, -0.32], [0.13, 0.11, 0.44], 0.016, { k: 0.012 });
        s.slab([X(430), 2.71, -0.5], [0.14, 0.2, 0.1], 0.016, { k: 0.012 });
        s.slab([X(410), 1.6, -0.26], [0.15, 0.1, 0.24], 0.016, { k: 0.012 });
        // chisel of the wax: grooves down the bars
        for (const [x, y0, y1, z] of [[375, 1470, 1800, 0.21], [436, 1480, 1660, 0.17], [348, 1440, 1790, 0.185], [404, 640, 820, 0.12], [434, 640, 820, 0.12], [496, 690, 960, 0.135], [280, 450, 790, 0.085], [318, 880, 1240, 0.125], [452, 180, 600, 0.095], [410, 70, 225, 0.085]]) s.limb([X(x), Y(y0), z], [X(x) + 0.01, Y(y1), z], 0.009, 0.013, { cut: true, k: 0.008 });
      }, 0.0225);
      const pale = '#9fb3a2';
      for (const [t, y, h, w] of [['FIGL', 1186, 0.086, 0.15], ['1902', 1228, 0.044, 0.1], ['1965', 1257, 0.044, 0.1]] as Array<[string, number, number, number]>) letter(s, t, [X(419), Y(y), 0.217], h, w, pale, { face: 'sans', depth: 0.012 });
      s.tone = '#545a50';
      s.at({ pos: [X(410), -0.7, 0.13], scale: 1.66 }, () => s.piece(() => {
        const b = bodyOf(s, {
          dress: 'trousers', girth: 1.0, hair: 'none', headScale: 1.18, neck: -0.045, age: 0.7, head: { yaw: 10, pitch: -3 },
          traits: { jaw: 1.28, long: 0.95, hollow: -2.1, nose: 1.25, brow: 1.1, smile: 1.6, lips: 0.8, eyes: 0.6, chin: 1.1 },
          handL: [0.24, 0.86, 0], handR: [-0.24, 0.86, 0],
        });
        const { T, H } = b;
        s.ell(T(0, 0.42, 0.02), [0.17, 0.13, 0.13], { k: 0.04 });
        // torn lower edge: lumps of wax round the shoulders
        for (let i = 0; i < 15; i++) { const a = (i / 14) * Math.PI; const e = 0.02 * Math.sin(i * 5.1); s.ell(T(Math.cos(a) * 0.15, 0.425 + e, 0.02 + Math.sin(a) * 0.11), [0.034 + e * 0.3, 0.036, 0.032], { k: 0.014, rz: i * 50 }); }
        for (let i = 0; i < 34; i++) { const u = Math.sin(i * 7.13); const y = 0.41 + 0.1 * Math.abs(Math.sin(i * 3.7)); s.ell(b.F(u * 0.14, y, -0.004), [0.018 + 0.01 * Math.sin(i), 0.014, 0.014], { k: 0.007, rz: i * 40, cut: i % 4 === 0 }); }
        for (const sx of [-1, 1]) s.slab(T(sx * 0.665, 0.45, 0), [1, 1, 1], 0.01, { cut: true, k: 0.03, rz: sx * 12 });
        trim(b, () => {
          for (const sx of [-1, 1]) s.sheet([[T(sx * 0.07, 0.515, -0.04), T(sx * 0.075, 0.51, 0.05), T(sx * 0.03, 0.475, 0.115)], [T(sx * 0.115, 0.485, -0.04), T(sx * 0.12, 0.47, 0.07), T(sx * 0.06, 0.43, 0.145)]], 0.026, { k: 0.01 });
          s.limb(T(0, 0.52, 0.11), T(0, 0.4, 0.15), 0.016, 0.028, { k: 0.008 });
        });
        onHead(b, () => {
          bridge(b, 1.25);
          mane(b, { brow: 0.5, temple: 0.7, edge: 0.24, locks: 5, deep: 0.0025, strands: 14, fine: 0.0018, sweep: 0.25, wave: 0.4, thick: (t, u) => 0.0055 + 0.008 * hump(t, 62, 26) * (1 - u * u) });
          for (const sx of [-1, 1]) {
            // folds that frame the laugh
            s.tube(spline([H(sx * 0.022, -0.033, 0.09), H(sx * 0.042, -0.05, 0.082), H(sx * 0.049, -0.072, 0.068)], 3), 0.0036, { cut: true, k: 0.006 });
          }
        });
        // the mouth open in a broad laugh, upper teeth showing
        s.tube(spline([H(-0.0345, -0.0575, 0.081), H(-0.018, -0.068, 0.094), H(0, -0.073, 0.098), H(0.018, -0.068, 0.094), H(0.0345, -0.0575, 0.081)], 4), [...Array(17)].map((_, i) => 0.004 + 0.0085 * Math.sin((i / 16) * Math.PI)), { cut: true, k: 0.002 });
        onHead(b, () => {
          s.tube(spline([H(-0.025, -0.0565, 0.076), H(0, -0.0625, 0.0855), H(0.025, -0.0565, 0.076)], 4), 0.0038, { k: 0.001 });
          s.tube(spline([H(-0.034, -0.0615, 0.0745), H(-0.018, -0.079, 0.086), H(0, -0.0855, 0.0895), H(0.018, -0.079, 0.086), H(0.034, -0.0615, 0.0745)], 4), [...Array(17)].map((_, i) => 0.0022 + 0.0035 * Math.sin((i / 16) * Math.PI)), { k: 0.004 });
        }, 0.0036);
        for (let i = 0; i < 9; i++) s.ball([-0.16 + i * 0.04, 1.398 + 0.018 * Math.sin(i * 2.7), 0.1], 0.028, { cut: true, k: 0.01 });
        saw(s, 1.405);
      }, 0.024));
    },
  },
  {
    id: 'alt',
    name: 'Rudolf-von-Alt-Denkmal',
    place: 'Minoritenplatz, north side of the Minoritenkirche',
    artist: 'Johann Scherpe',
    year: '1912',
    about: 'Marble statue of the watercolourist Rudolf von Alt, seated on a rock with an overcoat round his shoulders, pencil in hand and a portfolio on his knee; his paint box lies beside him.',
    x: -447.9,
    z: -404.8,
    facing: 23,
    photo: 'alt',
    clear: 2.5,
    build: (s) => {
      s.tone = 'marble';
      s.nearTris = 73000;
      s.stack([{ w: 2.15, d: 1.6, h: 0.1, m: '#7d766c' }, { w: 1.9, d: 1.35, h: 0.1, m: '#7d766c' }], 0);
      s.block([0, 0.55, 0.1], [1.62, 0.7, 0.92]);
      for (const [t, x, y, h] of [['RUDOLF', -0.22, 0.67, 0.106], ['v.', 0.105, 0.67, 0.106], ['ALT', 0.33, 0.67, 0.106], ['1812–1905.', 0, 0.5, 0.055]] as Array<[string, number, number, number]>) letter(s, t, [x, y, 0.562], h, -0.48, 'graniteBlack', { face: 'sans' });
      // the rock: uneven ground breaking over the edge of the block, a seat behind, a shoulder at his right for the paint box
      s.piece(() => {
        s.slab([0, 0.94, 0.12], [1.6, 0.2, 0.86], 0.05, { rx: 5 });
        s.slab([-0.05, 1.3, -0.24], [1.36, 0.8, 0.62], 0.1, { k: 0.1 });
        s.slab([-0.63, 1.28, -0.02], [0.5, 1.0, 0.66], 0.1, { k: 0.08, rz: 3 });
        s.slab([0.54, 1.18, -0.16], [0.42, 0.78, 0.6], 0.12, { k: 0.1, rz: 6 });
        s.ell([-0.8, 0.7, -0.1], [0.26, 0.6, 0.5], { k: 0.2 });
        s.slab([-0.82, 0.74, -0.12], [0.4, 1.04, 0.7], 0.1, { k: 0.12 });
        s.slab([0, 0.6, -0.42], [1.6, 0.85, 0.4], 0.12, { k: 0.1 });
        for (const [x, y, z, r] of [[-0.45, 1.05, 0.42, 0.12], [-0.6, 1.04, 0.28, 0.13], [0.45, 1.03, 0.36, 0.13], [0.05, 1.04, 0.3, 0.16]]) s.ell([x, y, z], [r * 1.3, r * 0.6, r], { k: 0.05, ry: x * 200 });
        // rough hewn: broken slabs of stone standing out of every face
        const rnd = (i: number, k: number) => { const v = Math.sin(i * 12.99 + k * 78.2) * 43758.5; return v - Math.floor(v); };
        const lump = (p: V3, r: number, flat: V3, i: number) => s.slab(p, [r * (1 + rnd(i, 7)) * (flat[0] || 1), r * (1 + rnd(i, 8)) * (flat[1] || 1), r * (1 + rnd(i, 9)) * (flat[2] || 1)], 0.008, { k: 0.012, rx: 50 * rnd(i, 4) - 25, ry: 50 * rnd(i, 5) - 25, rz: 70 * rnd(i, 6) - 35 });
        for (let i = 0; i < 44; i++) { const y = 0.3 + 1.36 * rnd(i, 1); lump([y > 1.15 ? -0.86 : -0.99, y, -0.42 + 0.7 * rnd(i, 2)], 0.13, [0.55, 1, 1], i); }
        for (let i = 50; i < 74; i++) lump([-0.84 + 0.4 * rnd(i, 1), 1.12 + 0.5 * rnd(i, 2), 0.29], 0.11, [1, 1, 0.55], i);
        for (let i = 80; i < 104; i++) lump([0.71, 0.98 + 0.5 * rnd(i, 1), -0.4 + 0.42 * rnd(i, 2)], 0.13, [0.55, 1, 1], i);
        for (let i = 110; i < 124; i++) lump([0.42 + 0.28 * rnd(i, 1), 1.1 + 0.4 * rnd(i, 2), 0.13], 0.12, [1, 1, 0.55], i);
        for (let i = 130; i < 168; i++) lump([-0.76 + 1.5 * rnd(i, 1), 0.3 + 1.25 * rnd(i, 2), -0.6], 0.16, [1, 1, 0.5], i);
        for (let i = 170; i < 206; i++) { const x = -0.72 + 1.44 * rnd(i, 1); const z = 0.1 + 0.4 * rnd(i, 2); if (Math.abs(x + 0.08) > 0.42 || z > 0.47) lump([x, 1.03 - 0.06 * (z > 0.4 ? 1 : 0), z], 0.1, [1, 0.6, 1], i); }
      }, 0.042);
      // paint box with its pans and a cup of water
      s.at({ pos: [-0.7, 1.79, 0.14], ry: 18, rz: -2 }, () => {
        s.block([0, 0.015, 0], [0.34, 0.035, 0.24]);
        s.nearOnly(() => { for (let i = 0; i < 6; i++) for (const z of [-0.055, 0.0, 0.055]) s.block([-0.13 + i * 0.034, 0.036, z], [0.024, 0.012, 0.042]); });
        s.lathe([[0.0, 0.03], [0.05, 0.03], [0.047, 0.13], [0.036, 0.13], [0.034, 0.1], [0, 0.1]], undefined, 14, 0.1, -0.06);
      });
      s.at({ pos: [-0.08, 1.07, -0.1], scale: 1.52 }, () => s.piece(() => {
        const b = bodyOf(s, {
          dress: 'trousers', girth: 1.04, hair: 'none', beard: 'full', headScale: 1.1, age: 0.9, lean: 12, side: -3, head: { pitch: 13, yaw: 9, tilt: 3 },
          traits: { nose: 1.1, long: 1.02, hollow: 0.35, brow: 1.2, frown: 0.35, eyes: 0.7, jaw: 1.0 },
          pelvis: [0, 0.47, -0.1], footR: [-0.17, 0.075, 0.33], footL: [0.18, 0.075, 0.36], kneeR: [-0.18, 0.3, 1], kneeL: [0.25, 0.3, 1], toes: 14,
          handR: [-0.19, 0.625, 0.27], elbowR: [-1, -0.35, -0.5], palmR: { palm: [0.1, -1, 0.1], dir: [0.55, -0.25, 0.9], curl: 0.55 },
          handL: [0.41, 0.69, 0.24], elbowL: [0.6, -0.6, -0.6], palmL: { palm: [-0.6, 0.6, 0.2], dir: [0.2, 0.1, 1], curl: 0.7 },
        });
        const { j, T } = b;
        s.ell(T(0, 0.3, 0.02), [0.185, 0.24, 0.135], { k: 0.05 });
        s.ell(T(0, 0.12, 0.05), [0.175, 0.16, 0.14], { k: 0.05 });
        // wide trousers breaking over the shoes
        for (const [K, F, P, sx] of [[j.kneeL, j.footL, T(0.09, 0, 0), 1], [j.kneeR, j.footR, T(-0.09, 0, 0), -1]] as Array<[V3, V3, V3, Side]>)
          around(s, [P, lerp(P, K, 0.55), add(K, [0, 0.0, -0.005]), lerp(K, F, 0.3), lerp(K, F, 0.65), add(F, [sx * 0.012, 0.03, -0.01])], [[0.115, 0.1], [0.11, 0.1], [0.098, 0.1], [0.092, 0.098], [0.1, 0.112], [0.12, 0.135]], { folds: 6, amp: 0.02, top: 0.35, thick: 0.03, seed: 5 + sx, fall: 0.8, hem: 0.02 });
        sleeve(b, 1, 1.93, [[0.07, 0.085], 0.078, 0.07, 0.068, 0.06], { folds: 6, amp: 0.013, top: 0.6 });
        sleeve(b, -1, 1.9, [[0.07, 0.085], 0.078, 0.07, 0.066, 0.058], { folds: 6, amp: 0.013, top: 0.6 });
        for (const y of [0.33, 0.25, 0.17]) crease(b, [[-0.14, y + 0.05], [-0.05, y], [0.03, y + 0.01]], 0.011);
        trim(b, () => {
          // coat hung round the shoulders: his right side falls past the arm to the rock
          drape(s, [
            [T(-0.05, 0.545, 0.085), T(-0.1, 0.565, 0.01), T(-0.05, 0.55, -0.1)],
            [T(-0.135, 0.45, 0.145), T(-0.245, 0.47, 0.01), T(-0.1, 0.45, -0.15)],
            [T(-0.155, 0.3, 0.2), T(-0.34, 0.3, 0.04), T(-0.13, 0.28, -0.19)],
            [[-0.275, 0.62, 0.23], [-0.435, 0.6, 0.02], [-0.2, 0.58, -0.28]],
            [[-0.36, 0.5, 0.14], [-0.5, 0.45, -0.03], [-0.25, 0.44, -0.3]],
          ], { folds: 9, amp: 0.024, top: 0.12, thick: 0.026, hem: 0.03, fall: 0.8, seed: 4 });
          // his left: over the arm, the empty sleeve and skirt hanging behind the portfolio
          drape(s, [
            [T(0.05, 0.545, 0.085), T(0.1, 0.565, 0.01), T(0.05, 0.55, -0.1)],
            [T(0.12, 0.45, 0.14), T(0.235, 0.47, 0.03), T(0.1, 0.45, -0.15)],
            [T(0.19, 0.32, 0.12), T(0.31, 0.34, 0.02), T(0.14, 0.28, -0.19)],
            [[0.3, 0.64, 0.06], [0.42, 0.6, -0.02], [0.24, 0.58, -0.28]],
            [[0.34, 0.4, 0.13], [0.45, 0.36, 0.04], [0.3, 0.38, -0.26]],
          ], { folds: 9, amp: 0.024, top: 0.12, thick: 0.026, hem: 0.03, fall: 0.8, seed: 9 });
          // broad front of the coat crossing the breast into the lap
          patch(b, [[[0.045, 0.52], [0.09, 0.5], [0.15, 0.47]], [[0.0, 0.38], [0.08, 0.38], [0.17, 0.38]], [[-0.045, 0.22], [0.06, 0.22], [0.17, 0.24]], [[-0.075, 0.08], [0.05, 0.1], [0.17, 0.14]]], 0.024, 0.016);
          crease(b, [[0.05, 0.5], [0.075, 0.38], [0.03, 0.2]], 0.01);
          crease(b, [[0.12, 0.47], [0.13, 0.34], [0.1, 0.2]], 0.012);
          patch(b, [[[-0.05, 0.53], [-0.08, 0.5], [-0.125, 0.48]], [[-0.095, 0.4], [-0.12, 0.39], [-0.15, 0.38]], [[-0.13, 0.28], [-0.145, 0.27], [-0.155, 0.27]]], 0.022, 0.014);
          // collar turned up round the neck
          s.sheet([
            [T(-0.085, 0.55, 0.115), T(-0.145, 0.59, 0.03), T(-0.1, 0.655, -0.1), T(0.0, 0.665, -0.145), T(0.1, 0.655, -0.1), T(0.155, 0.6, 0.02), T(0.11, 0.55, 0.11)],
            [T(-0.045, 0.53, 0.105), T(-0.09, 0.545, 0.03), T(-0.075, 0.56, -0.08), T(0.0, 0.565, -0.11), T(0.075, 0.56, -0.08), T(0.095, 0.545, 0.03), T(0.05, 0.53, 0.1)],
          ], 0.024, { k: 0.008 });
          // shirt collar, knotted scarf, waistcoat opening
          s.ring(T(0, 0.565, 0.01), 0.062, 0.018, T(0, 1, 0.1), { k: 0.008 });
          for (const sx of [-1, 1]) crease(b, [[sx * 0.008, 0.52], [sx * 0.03, 0.47], [sx * 0.02, 0.43]], 0.014);
          s.ball(b.F(0, 0.525, 0.004), 0.018, { k: 0.008 });
          crease(b, [[-0.07, 0.47], [-0.03, 0.41], [0.0, 0.38]], 0.006);
          // pencil
          s.limb(add(j.gripR, [-0.05, 0.06, -0.05]), add(j.gripR, [0.05, -0.05, 0.1]), 0.009, 0.007, { k: 0.002 });
        }, 0.55);
        onHead(b, () => {
          // thick tousled hair thrown back from the high forehead
          mane(b, { brow: 0.58, temple: 0.66, edge: 0.14, locks: 5, deep: 0.0045, strands: 13, fine: 0.0024, sweep: 0.3, wave: 1.1, thick: (t, u) => 0.013 + 0.012 * hump(t, 66, 28) * (1 - 0.7 * u * u) + 0.004 * Math.sin(t * 0.09 + u * 5) });
          // beard in separate curling locks, moustache over it
          for (const [i, [x0, y0, z0, x1, y1, z1]] of [[0.07, -0.022, 0.03, 0.056, -0.108, 0.05], [0.064, -0.045, 0.05, 0.047, -0.13, 0.068], [0.052, -0.06, 0.068, 0.034, -0.15, 0.08], [0.036, -0.074, 0.084, 0.02, -0.162, 0.084], [0.014, -0.084, 0.097, 0.004, -0.168, 0.086]].entries())
            for (const sx of [-1, 1]) tress(b, [[sx * x0, y0, z0], [sx * (x0 * 0.7 + x1 * 0.3 + 0.006), y0 * 0.65 + y1 * 0.35, z0 * 0.6 + z1 * 0.4 + 0.007], [sx * (x0 * 0.3 + x1 * 0.7 - 0.003), y0 * 0.3 + y1 * 0.7, z0 * 0.3 + z1 * 0.7 + 0.007], [sx * (x1 + 0.004 * Math.sin(i * 3 + sx)), y1 + 0.006 * Math.sin(i * 2 + sx), z1]], 0.0125, 4);
          tress(b, [[0.002, -0.049, 0.099], [0.016, -0.054, 0.1], [0.031, -0.066, 0.091], [0.041, -0.084, 0.08]], 0.0085, 4, true);
        });
      }, 0.027));
      // portfolio of loose sheets sloping up from his lap to the left hand
      s.at({ pos: [0.27, 2.045, 0.37], ry: -8, rz: 16, rx: 16 }, () => {
        s.block([0, 0.03, 0], [0.7, 0.016, 0.44]);
        s.block([0.01, -0.03, 0.01], [0.68, 0.016, 0.44], undefined, { rz: -2 });
        [[0.018, 1.5, 0.0], [0.008, -1, 0.012], [-0.004, 1, -0.01], [-0.016, -1.5, 0.016]].forEach(([y, q, z]) => s.block([0.012, y, z + 0.008], [0.67, 0.006, 0.43], undefined, { ry: q }));
      });
    },
  },
  {
    id: 'raiffeisen',
    name: 'Friedrich-Wilhelm-Raiffeisen-Büste',
    place: 'Palais Niederösterreich courtyard, Herrengasse 13',
    artist: 'Max Deutschmann',
    year: '',
    about: 'Bronze bust of Friedrich Wilhelm Raiffeisen (1818–1888), pioneer of the cooperative movement, on a limestone block in the courtyard of the Palais Niederösterreich.',
    x: -397.1,
    z: -430.5,
    facing: 149,
    photo: 'raiffeisen',
    clear: 1.5,
    build: (s) => {
      s.at({ pos: [0, 0, -0.55] }, () => {
        s.stack([{ w: 1.0, d: 0.62, h: 1.28, m: '#d9d5cd' }], 0);
        s.block([0, 0.85, 0.312], [0.96, 0.86, 0.016], '#cbbfba');
        inscribe(s, [['FRIEDRICH WILHELM', 0.045, 1.03], ['RAIFFEISEN', 0.045, 0.95], ['1818 – 1888', 0.027, 0.855], ['PIONIER DER GENOSSENSCHAFTSIDEE', 0.025, 0.72, -0.86], ['WIRTSCHAFTS- UND SOZIALREFORMER', 0.025, 0.668, -0.86]], 0.3235, 'graniteBlack', { face: 'sans' });
        const m = '#474d4b';
        s.tone = m;
        // plinth and waisted foot
        s.stack([{ w: 0.58, d: 0.44, h: 0.07 }], 1.28);
        [[0.54, 0.4, 0], [0.53, 0.39, 0.014], [0.47, 0.33, 0.045], [0.44, 0.3, 0.085], [0.435, 0.295, 0.1], [0.455, 0.31, 0.102], [0.455, 0.31, 0.16]].forEach(([w, d, y], i, a) => {
          if (i) s.frustum(rrect(a[i - 1][0], a[i - 1][1], 0.02), rrect(w, d, 0.02), 1.35 + a[i - 1][2], 1.35 + y);
        });
        s.at({ pos: [0, -0.485, 0], scale: 1.65 }, () => s.piece(() => {
          const b = bodyOf(s, {
            dress: 'trousers', girth: 1.08, hair: 'none', headScale: 1.12, age: 0.75, head: { pitch: 1 },
            traits: { jaw: 1.06, long: 1.02, hollow: -0.1, nose: 1.12, brow: 1.1, frown: 0.55, smile: -0.5, chin: 0.95, lips: 0.8 },
            handL: [0.24, 0.86, 0.0], handR: [-0.24, 0.86, 0.0], elbowL: [0.1, 0, -1], elbowR: [-0.1, 0, -1],
          });
          const { H, T } = b;
          jacket(b);
          for (const sg of [-1, 1] as const) sleeve(b, sg, 1.3, [[0.066, 0.098], [0.07, 0.096], 0.074, 0.073], { folds: 6, amp: 0.016, top: 0.9 });
          slope(b, 0.1, 0.585, 19);
          // the sleeves: cloth gathered at the armhole, falling in long slanting folds
          for (const [sx, S, E] of [[1, b.j.shoulderL, b.j.elbowL], [-1, b.j.shoulderR, b.j.elbowR]] as Array<[Side, V3, V3]>) {
            const on = (t: number, deg: number, up = 0): V3 => { const a = (deg * Math.PI) / 180; return add(lerp(S, E, t), [sx * Math.sin(a) * (0.072 + up), 0, Math.cos(a) * (0.094 + up)]); };
            for (const [t0, a0, t1, a1, w] of [[0.06, 20, 0.62, 62, 0.014], [0.1, 62, 0.8, 104, 0.015], [0.3, 4, 0.9, 38, 0.013], [0.08, 108, 0.75, 150, 0.014], [0.45, 70, 1.0, 84, 0.012]]) s.tube(spline([on(t0, a0, -0.004), on((t0 * 2 + t1) / 3, a0 + (a1 - a0) * 0.22, 0.004), on((t0 + t1 * 2) / 3, a0 + (a1 - a0) * 0.6, 0.004), on(t1, a1, -0.006)], 3), [0.5, 0.75, 0.95, 1, 1, 1, 0.95, 0.85, 0.7, 0.5].map((v) => v * w), { k: 0.012 });
          }
          // cloth pulled to the buttons, flap of the double-breasted front
          patch(b, [[[-0.07, 0.4], [0.02, 0.4], [0.12, 0.42]], [[-0.072, 0.32], [0.03, 0.32], [0.15, 0.33]], [[-0.058, 0.2], [0.04, 0.2], [0.15, 0.21]]], 0.016, 0.008, 0.02);
          for (const [p, r] of [[[[0.02, 0.35], [0.07, 0.395], [0.15, 0.4]], 0.014], [[[0.025, 0.335], [0.06, 0.29], [0.13, 0.25]], 0.016], [[[-0.05, 0.33], [0.0, 0.28], [0.08, 0.235]], 0.013], [[[-0.075, 0.36], [-0.12, 0.4], [-0.16, 0.44]], 0.012], [[[-0.08, 0.31], [-0.13, 0.27], [-0.17, 0.22]], 0.013]] as Array<[Array<[number, number]>, number]>) crease(b, p, r);
          trim(b, () => {
            // shirt front, stock and bow tie
            s.ring(T(0, 0.568, 0.004), 0.068, 0.026, T(0, 1, 0.12), { k: 0.01 });
            patch(b, [[[-0.045, 0.56], [0, 0.555], [0.045, 0.56]], [[-0.03, 0.44], [0, 0.43], [0.03, 0.44]]], 0.014, 0.012);
            for (const x of [-0.008, 0.008]) crease(b, [[x, 0.53], [x, 0.44]], 0.003, { cut: true, k: 0.003, d: 0 });
            const kn = T(0, 0.552, 0.092);
            for (const sx of [-1, 1]) s.sheet([[add(kn, [sx * 0.012, 0.012, 0]), add(kn, [sx * 0.03, 0.02, -0.004]), add(kn, [sx * 0.052, 0.022, -0.018])], [add(kn, [sx * 0.012, -0.012, 0]), add(kn, [sx * 0.03, -0.017, -0.004]), add(kn, [sx * 0.05, -0.018, -0.018])]], 0.02, { k: 0.006 });
            s.slab(add(kn, [0, 0, 0.004]), [0.034, 0.04, 0.026], 0.009, { k: 0.004 });
            // collar standing round the neck, falling over the shoulders to the notch
            for (const sx of [-1, 1]) {
              s.sheet([
                [T(0, 0.605, -0.088), T(sx * 0.062, 0.612, -0.055), T(sx * 0.078, 0.606, 0.008), T(sx * 0.07, 0.585, 0.055), T(sx * 0.045, 0.53, 0.1)],
                [T(0, 0.6, -0.105), T(sx * 0.082, 0.6, -0.066), T(sx * 0.102, 0.587, 0.006), T(sx * 0.1, 0.565, 0.06), T(sx * 0.085, 0.51, 0.112)],
                [T(0, 0.545, -0.125), T(sx * 0.1, 0.55, -0.078), T(sx * 0.13, 0.548, 0.004), add(b.F(sx * 0.13, 0.535, 0.012), [0, 0, 0]), b.F(sx * 0.118, 0.498, 0.012)],
              ], 0.018, { k: 0.004 });
            }
            // peaked lapels, the left one running down over the right
            patch(b, [[[0.074, 0.55], [0.1, 0.525], [0.108, 0.505]], [[0.05, 0.52], [0.1, 0.5], [0.152, 0.503]], [[0.018, 0.48], [0.075, 0.46], [0.125, 0.462]], [[-0.03, 0.42], [0.01, 0.408], [0.055, 0.422]], [[-0.07, 0.385], [-0.062, 0.383], [-0.05, 0.388]]], 0.02, 0.015);
            patch(b, [[[-0.074, 0.55], [-0.1, 0.525], [-0.108, 0.505]], [[-0.05, 0.52], [-0.1, 0.498], [-0.155, 0.496]], [[-0.03, 0.48], [-0.08, 0.455], [-0.12, 0.445]], [[-0.03, 0.43], [-0.06, 0.41], [-0.07, 0.402]]], 0.02, 0.012);
            for (const [x, y] of [[0.098, 0.488], [-0.098, 0.482]]) crease(b, [[x - 0.012, y + (x > 0 ? 0.006 : -0.006)], [x + 0.012, y - (x > 0 ? 0.006 : -0.006)]], 0.004, { cut: true, k: 0.002, d: 0 });
            // edge of the flap, buttons, breast pocket
            crease(b, [[-0.07, 0.385], [-0.075, 0.33], [-0.062, 0.24]], 0.011, { k: 0.004, d: 0 });
            for (const [x, y] of [[-0.052, 0.342], [0.02, 0.346]]) s.drum(b.F(x, y, -0.004), b.F(x, y, 0.009), 0.016, { k: 0.002 });
            patch(b, [[[0.05, 0.372], [0.11, 0.375], [0.172, 0.384]], [[0.05, 0.36], [0.11, 0.362], [0.172, 0.371]]], 0.013, 0.006);
            // armholes
            for (const sx of [-1, 1]) s.tube(spline([T(sx * 0.165, 0.545, 0.03), b.F(sx * 0.163, 0.49, 0.002), b.F(sx * 0.16, 0.42, 0.002), b.F(sx * 0.163, 0.33, 0)], 4), 0.006, { k: 0.006, cut: true });
          });
          onHead(b, () => {
            // moustache hanging over the corners of the mouth, round spectacles
            for (const sx of [-1, 1]) {
              s.ring(H(sx * 0.0325, 0.0, 0.0885), 0.0168, 0.0033, sub(H(sx * 0.1, 0, 1), H(0, 0, 0)), { k: 0.001 });
              s.tube([H(sx * 0.049, 0.002, 0.0855), H(sx * 0.0665, 0.005, 0.056), H(sx * 0.0755, 0.006, 0.0)], 0.0036, { k: 0.001 });
            }
            s.tube([H(-0.0165, 0.002, 0.091), H(0, 0.006, 0.096), H(0.0165, 0.002, 0.091)], 0.0036, { k: 0.001 });
            // hair parted on his left, combed across and back
            bridge(b, 1.1);
            mane(b, { brow: 0.48, temple: 0.6, edge: 0.26, locks: 3.6, deep: 0.0025, strands: 14, fine: 0.0016, sweep: 0.4, thick: (t, u) => 0.0085 + 0.009 * hump(t, 62, 26) * hump(u, -0.05, 0.5) });
            for (const d of [0, 1]) tress(b, [[0.003, -0.05, 0.0915], [0.016, -0.0545 - d * 0.004, 0.092], [0.03, -0.064 - d * 0.004, 0.081], [0.0385, -0.079 - d * 0.002, 0.069]], 0.0105, 4, true);
          }, 0.0046);
          saw(s, 1.196, { x: 0.262, y: 1.335, deg: 46 });
        }, 0.024));
      });
    },
  },
);

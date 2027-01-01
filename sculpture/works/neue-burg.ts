import { add, cross, dot, len, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import { spline } from '../lib/head.ts';
import { crag, rocks } from '../lib/animals.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { letter } from '../letters.ts';

// ------------------------------------------------------------------ helpers
const SERIES = 'Figures of the Neue Burg';
const PLACE = 'Neue Burg, Heldenplatz';
const YEAR = '1895-1901';
/** figure scale: the 1.8 m human becomes about 2.6 m */
const SC = 1.42;
/** height of the figure's own plinth */
const PH = 0.14;
const CELL = 0.0255;

/** compass bearing from (x, z) square off the concave front, toward the centre of its circle */
const face = (x: number, z: number) => {
  const b = (Math.atan2(-434.08 - x, -(12.24 - z)) * 180) / Math.PI;
  return Math.round(((b + 360) % 360) * 10) / 10;
};

/** cells of the finer pieces: work on the head, props */
const HC = 0.0105;
const PC = 0.014;

/**
 * H: head frame at life size; f: build on the head (finer piece, scaled with the head); T: torso frame (own left, up, front) from the pelvis;
 * p: a finer piece for props; F: the figure's front surface at torso position (x, y), lifted by d
 */
type Ctx = { F: (x: number, y: number, d?: number) => V3; s: Sculpt; j: Joints; H: Pt; T: Pt; f: (fn: () => void) => void; p: (fn: () => void) => void };
type Pt = (x: number, y: number, z: number) => V3;
type Side = 1 | -1;

/** head frame: x toward own left, y up the head, z where the face looks */
function headFrame(j: Joints): Pt {
  const X = norm(cross(j.headUp, j.look));
  return (x, y, z) => add(j.head, add(add(mul(X, x), mul(j.headUp, y)), mul(j.look, z)));
}
function torsoFrame(j: Joints): Pt {
  const X = norm(sub(j.shoulderL, j.shoulderR));
  const Y0 = norm(sub(j.neck, j.pelvis));
  const Z = norm(cross(X, Y0));
  const Y = cross(Z, X);
  return (x, y, z) => add(j.pelvis, add(add(mul(X, x), mul(Y, y)), mul(Z, z)));
}

/** wall pedestal under the niche: base on the basement ledge, side scrolls, console with acanthus, moulded top */
function pedestal(s: Sculpt) {
  const m = 'limestone';
  s.block([0, -1.78, -0.08], [2.66, 0.72, 0.92], m);
  s.block([0, -1.78, -0.04], [1.66, 0.72, 1.0], m);
  s.stack([{ w: 2.66, d: 0.92, w2: 2.54, d2: 0.8, h: 0.08, m }], -1.42, 0, -0.08);
  s.block([0, -0.76, -0.1], [1.42, 1.2, 0.84], m);
  s.block([0, -0.76, -0.08], [1.18, 0.96, 0.86], m);
  for (const [w, d, y, h] of [[1.56, 0.94, -0.27, 0.06], [1.78, 1.08, -0.17, 0.08], [1.9, 1.16, -0.09, 0.09]]) s.block([0, y + h / 2, -0.12], [w, h, d], m);
  for (const [w, d, y, h] of [[1.1, 1.18, -0.29, 0.08], [1.22, 1.28, -0.18, 0.09], [1.32, 1.36, -0.09, 0.09]]) s.block([0, y + h / 2, -0.1], [w, h, d], m);
  for (const sx of [-1, 1])
    s.at({ rx: 90 }, () => {
      const o = ([[0.68, 0.2], [0.76, 0.45], [0.98, 0.92], [1.1, 1.12], [1.02, 1.36], [0.68, 1.36]] as Array<[number, number]>).map(([x, z]): [number, number] => [sx * x, z]);
      s.frustum(o, o, -0.4, 0.1, m);
    });
  s.piece(() => {
    for (const sx of [-1, 1]) {
      const band = spline([[0.755, -0.26, 0.08], [0.77, -0.5, 0.08], [0.86, -0.76, 0.08], [1.03, -0.94, 0.08], [1.15, -1.09, 0.08], [1.16, -1.24, 0.08], [1.05, -1.33, 0.08], [0.92, -1.27, 0.08], [0.89, -1.15, 0.08], [0.97, -1.07, 0.08], [1.05, -1.13, 0.08], [1.02, -1.2, 0.08]].map(([x, y, z]): V3 => [sx * x, y, z]), 3);
      s.tube(band, 0.034, { m, k: 0.006, squash: [[0, 0, 1], 3] });
    }
    // console: roll, tongue with a rim, cones hanging from its ends
    s.drum([-0.5, -0.44, 0.4], [0.5, -0.44, 0.4], 0.13, { m, k: 0.01 });
    s.slab([0, -0.66, 0.36], [0.94, 0.44, 0.16], 0.02, { m, k: 0.01 });
    s.drum([0, -0.78, 0.28], [0, -0.78, 0.44], 0.42, { m, k: 0.01 });
    s.drum([0, -0.74, 0.4], [0, -0.74, 0.6], 0.33, { m, k: 0.01, cut: true });
    for (const sx of [-1, 1]) {
      s.slab([sx * 0.43, -0.78, 0.38], [0.13, 0.24, 0.16], 0.02, { m, k: 0.01 });
      s.ell([sx * 0.43, -0.97, 0.38], [0.055, 0.085, 0.055], { m, k: 0.01 });
      s.tube([[sx * 0.05, -0.4, 0.54], [sx * 0.07, -0.6, 0.5], [sx * 0.05, -0.8, 0.45]], 0.028, { m, k: 0.01 });
      for (const [x, y, r, rz] of [[0.2, -0.42, 0.1, 70], [0.24, -0.55, 0.1, 55], [0.22, -0.68, 0.1, 40], [0.17, -0.8, 0.095, 25], [0.09, -0.91, 0.08, 12]]) {
        s.ell([sx * x, y, 0.5 - (y + 0.42) * -0.14], [r * 0.5, r, 0.045], { m, k: 0.012, rz: sx * rz });
        s.ell([sx * (x + 0.06), y + 0.02, 0.48 - (y + 0.42) * -0.14], [r * 0.35, r * 0.7, 0.04], { m, k: 0.012, rz: sx * (rz + 25) });
      }
    }
    s.ball([0, -1, 0.42], 0.06, { m, k: 0.02 });
  }, 0.026);
}

function fig(
  n: number, name: string, x: number, z: number, artist: string, about: string,
  o: HumanOpt & { cell?: number }, extra: (c: Ctx) => void, base?: (s: Sculpt) => void,
): Work {
  const id = `neueburg-${String(n).padStart(2, '0')}`;
  return {
    id, name, place: PLACE, artist, year: YEAR, about, x, z, y: 6.3,
    facing: face(x, z), photo: id, series: SERIES, clear: 1,
    build: (s) => {
      s.tone = 'marble';
      s.farTris = 5400;
      s.nearTris = 58000;
      pedestal(s);
      s.block([0, PH / 2, 0], [0.95, PH, 0.72], 'marble');
      s.block([0, PH - 0.015, 0], [1.0, 0.03, 0.77], 'marble');
      s.at({ pos: [0, PH, 0], scale: SC }, () => {
        s.piece(() => {
          const { cell: _c, ...ho } = o;
          const hs = o.headScale ?? 1.08;
          const j = human(s, { cloth: 'marble', ...ho, headScale: hs });
          const p = (fn: () => void) => s.detail(fn, PC, 0.7);
          const T = torsoFrame(j);
          const F = (x: number, y: number, d = 0) => {
            let z = 0.4;
            for (let i = 0; i < 40; i++) {
              const v = s.probe(T(x, y, z));
              if (v < 0.002) break;
              z -= v * 0.8;
            }
            return T(x, y, z + d);
          };
          extra({ s, j, F, H: headFrame(j), T, p, f: (fn) => s.detail(() => s.at({ pos: mul(j.head, 1 - hs), scale: hs }, fn), HC, HC / CELL) });
          if (base) s.detail(() => base(s), 0.019, 0.8);
        }, o.cell ?? CELL);
      });
    },
  };
}

// ---- cloth
/** closed cloth around a path of centres: sleeves, trouser legs, tunics */
function around(s: Sculpt, path: V3[], radii: Array<number | [number, number]>, o: DrapeOpt = {}, front: V3 = [0, 0, 1]) {
  const rails = path.map((p, i) => {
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
  });
  return drape(s, rails, { closed: true, folds: 8, amp: 0.012, thick: 0.032, ...o });
}
/** skirt of a tunic: from the belt down to height y, over the thighs */
function kilt(c: Ctx, y: number, o: DrapeOpt & { flare?: number; w?: number; fwd?: number; y0?: number } = {}) {
  const { s, j, T } = c;
  const mid = lerp(j.footL, j.footR, 0.5);
  const t = (j.pelvis[1] - y) / (j.pelvis[1] - 0.05);
  const at = (f: number, yy: number): V3 => [j.pelvis[0] + (mid[0] - j.pelvis[0]) * f, yy, j.pelvis[2] + (mid[2] - j.pelvis[2]) * f + (o.fwd ?? 0.01) * f];
  const w = o.w ?? 0.142;
  const sp = Math.abs(j.footL[0] - j.footR[0]) / 2;
  const r = w + 0.05 + sp * t * 0.6 + (o.flare ?? 0.03);
  return drape(s, [
    hoop(T(0, o.y0 ?? 0.135, 0), w, w * 0.88), ...(o.y0 === undefined ? [hoop(at(t * 0.25, j.pelvis[1] + 0.02), w + 0.035, (w + 0.035) * 0.88)] : []),
    hoop(at(t * 0.6, (j.pelvis[1] + y) / 2), (w + r) / 2 + 0.018, ((w + r) / 2 + 0.018) * 0.9), hoop(at(t, y), r, r * 0.92),
  ], { closed: true, folds: 14, amp: 0.022, top: 0.35, thick: 0.034, hem: 0.012, ...o });
}
/** body of a shirt or tunic, neckline dipping to `v` (height above the pelvis) in front, gathered at the belt */
function shirt(c: Ctx, v: number, o: DrapeOpt & { w?: number; waist?: number; blouse?: number } = {}) {
  const { s, T } = c;
  const w = o.w ?? 0.185;
  const b = o.blouse ?? 0.02;
  const wa = o.waist ?? 0.14;
  const neck = Array.from({ length: 12 }, (_, k): V3 => {
    const a = (k / 12) * Math.PI * 2;
    const f = Math.max(0, Math.cos(a)) ** 2;
    return T(Math.sin(a) * 0.088, 0.565 - (0.565 - v) * f, Math.cos(a) * (0.075 + 0.05 * f) - 0.012);
  });
  const ring = (y: number, rx: number, rz: number) => hoop([0, 0, 0], rx, rz).map((q) => T(q[0], y, q[2]));
  return drape(s, [neck, ring(Math.min(0.44, v + 0.06), w, w * 0.72), ring(0.27, w, w * 0.8), ring(0.17, wa + b + 0.012, (wa + b) * 0.92), ring(0.125, wa, wa * 0.88)], { closed: true, folds: 13, amp: 0.014, top: 0.1, thick: 0.032, seed: 4, fall: 0.6, ...o });
}
const arm = (j: Joints, sg: Side): [V3, V3, V3] => (sg > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR]);
const leg = (j: Joints, sg: Side): [V3, V3] => (sg > 0 ? [j.kneeL, j.footL] : [j.kneeR, j.footR]);
/** point down the arm: 0 shoulder, 1 elbow, 2 wrist */
const onArm = (j: Joints, sg: Side, t: number): V3 => {
  const [S, E, A] = arm(j, sg);
  return t < 1 ? lerp(S, E, t) : lerp(E, A, t - 1);
};
/** straps or a cut fringe, w wide, hanging L below the lowest row of a draped skirt; `up` = how far they reach up over the cloth, `jag` = unevenness of the ends */
function strips(c: Ctx, g: V3[][], n: number, L: number, w: number, o: { up?: number; jag?: number; t?: number; out?: number } = {}) {
  const N = g[0].length - 1;
  const row = (r: number, u: number) => lerp(g[r][Math.floor(u)], g[r][Math.min(N, Math.floor(u) + 1)], u % 1);
  const C = mul(g[g.length - 1].slice(0, N).reduce(add, [0, 0, 0]), 1 / N);
  const top = Math.max(0, g.length - 1 - Math.round((o.up ?? 0.03) / Math.max(0.01, len(sub(g[g.length - 1][0], g[g.length - 2][0])))));
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n) * N;
    const [a, b] = [row(top, u), row(g.length - 1, u)];
    const q = norm([b[0] - C[0], 0, b[2] - C[2]]);
    const d = norm(add(sub(b, a), [0, -0.05, 0]));
    const e = add(b, mul(d, L * (1 - (o.jag ?? 0) * ((i * 0.618034) % 1))));
    bar(c.s, add(a, mul(q, o.out ?? 0.008)), add(e, mul(q, (o.out ?? 0.008) + 0.004)), w, o.t ?? 0.018, cross(q, d));
  }
}
/** round lobes of radius r along the border `edge` of a cloth; `inner` = points on the cloth beside it */
function lobes(s: Sculpt, edge: V3[], inner: V3[], r: number) {
  let left = r;
  for (let i = 1; i < edge.length; i++) {
    const L = len(sub(edge[i], edge[i - 1]));
    for (; left < L; left += r * 1.75) {
      const p = lerp(edge[i - 1], edge[i], left / L);
      const t = norm(sub(edge[i], edge[i - 1]));
      const q = sub(lerp(inner[i - 1], inner[i], left / L), p);
      const v = norm(sub(q, mul(t, dot(q, t))));
      s.ell(sub(p, mul(v, r * 0.1)), [r * 0.92, r, 0.0145], { k: 0.003, basis: [t, v, cross(t, v)] });
    }
    left -= L;
  }
}
/** flat band of half width w along pts, its face turned to `out` */
function ribbon(s: Sculpt, pts: V3[], w: number | number[], out: V3 | ((p: V3) => V3), t = 0.014) {
  const p = spline(pts, 4);
  const W = typeof w === 'number' ? p.map(() => w) : spline(w.map((v) => [v, 0, 0] as V3), 4).map((v) => v[0]);
  s.sheet([-1, 1].map((e) => p.map((v, i): V3 => {
    const d = norm(sub(p[Math.min(p.length - 1, i + 1)], p[Math.max(0, i - 1)]));
    return add(v, mul(norm(cross(d, typeof out === 'function' ? out(v) : out)), e * W[i]));
  })), t, { k: 0.003 });
}
/** loose sleeve from the shoulder to arm point t1 */
function sleeve(c: Ctx, sg: Side, t1: number, r0: number, r1: number, o: DrapeOpt = {}) {
  const pts = [0.02, 0.35, 0.7, 1].map((k) => onArm(c.j, sg, 0.05 + (t1 - 0.05) * k));
  return around(c.s, pts, [r0 * 0.95, r0, (r0 + r1) / 2, r1], { folds: 7, amp: 0.012, top: 0.5, seed: 3 + sg, fall: 0.5, ...o });
}
/** roll of cloth: a thick fold lying along pts */
const roll = (c: Ctx, pts: V3[], r: number | number[], n = 5) => c.s.tube(spline(pts, 4), typeof r === 'number' ? r : spline(r.map((v) => [v, 0, 0] as V3), 4).map((v) => v[0]), { k: 0.012, folds: { n, amp: (typeof r === 'number' ? r : Math.max(...r)) * 0.16, twist: 0.8 } });
/** ring of points lying on whatever has been sculpted round the body at torso height y (or height per angle), lifted by d */
function girdle(c: Ctx, y: number | ((a: number) => number), d = 0, n = 28, a0 = 0, a1 = 360): V3[] {
  const Y = (a: number) => (typeof y === 'number' ? y : y(a));
  const at = (deg: number): [number, number, number] => {
    const a = (deg * Math.PI) / 180;
    return [Math.sin(a), Y(deg), Math.cos(a)];
  };
  const full = a1 - a0 >= 360;
  const ring = (r0: number) => Array.from({ length: full ? n : n + 1 }, (_, i) => {
    const [x, yy, z] = at(a0 + ((a1 - a0) * i) / n);
    let r = r0;
    for (let k = 0; k < 40; k++) {
      const v = c.s.probe(c.T(x * r, yy, z * r));
      if (v < 0.002) break;
      r -= v * 0.8;
    }
    return Math.max(0.08, r);
  });
  // second pass starts closer in, so that arms and cloaks beside the body are not hit
  const first = ring(at(0)[1] < -0.3 ? 0.5 : 0.32);
  const R = ring(Math.min(0.5, [...first].sort((a, b) => a - b)[Math.floor(first.length * 0.4)] * 1.22));
  const N = R.length;
  const pts = R.map((_, i) => {
    // pulled taut across hollows: farthest chord between neighbours on either side
    const w = ((a1 - a0) / n / 180) * Math.PI;
    let r = R[i];
    for (let k = 1; k < 5; k++) for (let l = 1; l < 5; l++) {
      if (!full && (i - k < 0 || i + l >= N)) continue;
      const [p, q] = [R[(i - k + N) % N], R[(i + l) % N]];
      r = Math.max(r, (p * q * Math.sin((k + l) * w)) / (p * Math.sin(k * w) + q * Math.sin(l * w)));
    }
    r += d;
    const [x, yy, z] = at(a0 + ((a1 - a0) * i) / n);
    return c.T(x * r, yy, z * r);
  });
  return full ? [...pts, pts[0]] : pts;
}
/** belt round the waist, w = half height, d = how far it stands out */
const belt = (c: Ctx, w = 0.022, y: number | ((a: number) => number) = 0.13, d = 0) => c.s.joined(() => {
  const g = girdle(c, y, d);
  g.forEach((p, i) => {
    if (!i) return;
    const q = g[i - 1];
    c.s.sheet([[add(q, c.T(0, w, 0)), add(p, c.T(0, w, 0))], [add(q, c.T(0, -w, 0)), add(p, c.T(0, -w, 0))]].map((row) => row.map((v) => sub(v, c.j.pelvis))), 0.026, { k: 0.004 });
  });
});
/** raised (or cut) fold running over the front of the body through torso points (x, y) */
const crease = (c: Ctx, pts: Array<[number, number]>, r = 0.014, o: { cut?: boolean; k?: number; d?: number } = {}) => {
  const p = spline(pts.map(([x, y]) => [x, y, 0] as V3), 4).map(([x, y]) => c.F(x, y, o.d ?? -r * 0.35));
  c.s.tube(p, p.map((_, i) => r * (0.45 + 0.55 * Math.sin((0.12 + 0.8 * (i / (p.length - 1))) * Math.PI))), { k: o.k ?? 0.016, cut: o.cut });
};
// ---- arms
/** flat bar from a to b: width w across `side`, thickness t; `tip` = length of the point */
function bar(s: Sculpt, a: V3, b: V3, w: number, t: number, side: V3, tip = 0) {
  const d = norm(sub(b, a));
  const L = len(sub(b, a));
  const S = norm(sub(side, mul(d, dot(side, d))));
  const basis: [V3, V3, V3] = [S, d, cross(S, d)];
  const e = add(a, mul(d, L - tip));
  s.slab(lerp(a, e, 0.5), [w, L - tip, t], t * 0.35, { k: 0.002, basis });
  if (tip) s.sheet([[add(e, mul(S, -w / 2 + t * 0.4)), e, add(e, mul(S, w / 2 - t * 0.4))], [add(b, mul(S, -0.004)), b, add(b, mul(S, 0.004))]], t, { k: 0.002 });
}
/** straight sword: grip centre g, blade toward d, `side` = direction of the crossguard */
function sword(s: Sculpt, g: V3, d0: V3, L: number, side: V3, o: { w?: number; t?: number; guard?: number; grip?: number; pommel?: number; tip?: number } = {}) {
  const d = norm(d0);
  const h = (o.grip ?? 0.14) / 2;
  const S = norm(sub(side, mul(d, dot(side, d))));
  s.ball(add(g, mul(d, -h - 0.02)), o.pommel ?? 0.03, { k: 0.004 });
  s.limb(add(g, mul(d, -h)), add(g, mul(d, h)), 0.017, 0.019, { k: 0.004 });
  const c = add(g, mul(d, h + 0.012));
  s.tube([add(c, mul(S, -(o.guard ?? 0.1))), c, add(c, mul(S, o.guard ?? 0.1))], [0.014, 0.02, 0.014], { k: 0.004 });
  bar(s, c, add(c, mul(d, L)), o.w ?? 0.055, o.t ?? 0.02, S, o.tip ?? 0.09);
}
const pole = (s: Sculpt, a: V3, b: V3, r = 0.02, r2 = r) => s.limb(a, b, r, r2, { k: 0.004 });
/** shield plate of `rows` (left to right points), curved outward */
function plate(s: Sculpt, c: V3, up: V3, n0: V3, w: (t: number) => number, h: number, o: { bulge?: number; t?: number; rim?: number; cols?: number } = {}) {
  const U = norm(up);
  const n = norm(sub(n0, mul(U, dot(n0, U))));
  const S = cross(U, n);
  const N = 14;
  const rows: V3[][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const hw = Math.max(0.006, w(t));
    rows.push(Array.from({ length: 9 }, (_, k): V3 => {
      const u = k / 4 - 1;
      return add(c, add(add(mul(U, h * (0.5 - t)), mul(S, u * hw)), mul(n, -(o.bulge ?? 0.06) * u * u * (hw / Math.max(w(0.5), 0.01)) ** 2)));
    }));
  }
  s.sheet(rows, o.t ?? 0.028, { k: 0.004 });
  if (o.rim) s.tube([...rows.map((r) => r[0]), ...rows[N], ...rows.map((r) => r[8]).reverse(), ...[...rows[0]].reverse()], o.rim, { k: 0.004 });
  return (u: number, t: number, lift = 0): V3 => {
    const hw = Math.max(0.006, w(t));
    return add(c, add(add(mul(U, h * (0.5 - t)), mul(S, u * hw)), mul(n, lift - (o.bulge ?? 0.06) * u * u * (hw / Math.max(w(0.5), 0.01)) ** 2)));
  };
}
/** brimmed hat: brim radius, crown height and radius; brim height offset by azimuth (degrees from the face toward own left) */
function brimHat(c: Ctx, r: number, ch: number, cr: number, o: { lo?: number; bend?: (az: number) => number; r2?: (az: number) => number; dent?: number } = {}) {
  c.f(() => {
    const { s, H } = c;
    const lo = o.lo ?? 0.07;
    const N = 28;
    const rows: V3[][] = [0, 0.35, 0.7, 1].map((q) => Array.from({ length: N + 1 }, (_, i): V3 => {
      const a = (i / N) * Math.PI * 2;
      const rr = cr * 0.94 + (r * (o.r2?.((a * 180) / Math.PI) ?? 1) - cr * 0.94) * q;
      const y = lo + (o.bend?.((a * 180) / Math.PI) ?? 0) * q ** 1.6;
      return H(Math.sin(a) * rr, y, Math.cos(a) * rr * 1.06 - 0.012);
    }));
    s.sheet(rows, 0.018, { k: 0.004 });
    s.tube(rows[3], 0.0115, { k: 0.004 });
    s.limb(H(0, lo + cr * 0.3, -0.012), H(0, lo + ch - cr * 0.35, -0.012), cr, cr * 0.86, { k: 0.02 });
    if (o.dent) s.limb(H(0, lo + ch + 0.05, 0.06), H(0, lo + ch + 0.05, -0.08), o.dent, o.dent, { k: 0.03, cut: true });
    s.ring(H(0, lo + 0.018, -0.012), cr + 0.002, 0.01, sub(H(0, 1, 0), H(0, 0, 0)), { k: 0.004 });
  });
}
/** ostrich feather curling along pts */
function plume(s: Sculpt, pts: V3[], w = 0.035) {
  const c = spline(pts, 5);
  s.tube(c, c.map((_, i) => w * (0.45 + 0.6 * Math.sin(Math.min(1, (i / (c.length - 1)) * 1.15) * 2.7))), { k: 0.004, folds: { n: 3, amp: w * 0.12, twist: 1 } });
  c.forEach((p, i) => {
    if (i % 2 || i < 1) return;
    const d = norm(sub(c[Math.min(c.length - 1, i + 1)], c[i - 1]));
    const q = norm(cross(d, [0.3, 0.2, 1]));
    for (const sg of [-1, 1]) s.tube([add(p, mul(q, sg * w * 0.4)), add(p, add(mul(q, sg * w * 0.95), mul(d, w * 0.55))), add(p, add(mul(q, sg * w * 1.0), mul(d, w * 1.15)))], [w * 0.42, w * 0.36, w * 0.22], { k: 0.007 });
  });
}
/** one leg of a pair of breeches: r0 thigh, r1 fullness above the gathered end at fraction t of the shin */
function breech(c: Ctx, sg: Side, t: number, r0: number, r1: number, o: DrapeOpt & { end?: number } = {}) {
  const [K, A] = leg(c.j, sg);
  const P = add(c.j.pelvis, [sg * 0.088, 0.02, 0]);
  const E = lerp(K, A, t);
  const q = sub(K, P);
  return around(c.s, [P, add(P, mul(q, 0.35)), add(P, mul(q, 0.75)), add(lerp(K, E, 0.3), [0, 0, 0.004]), lerp(K, E, 0.8), E], [[r0 * 0.96, r0 * 1.12], r0, (r0 + r1) / 2, r1, r1 * 0.96, o.end ?? 0.062], { folds: 8, amp: 0.016, top: 0.3, seed: 3 + sg, fall: 0.4, ...o });
}
/** puff slashed into n strips over an inner sleeve, along a path of centres */
function panes(c: Ctx, path: V3[], r: number[], n = 9, w = 0.36) {
  const { s } = c;
  c.p(() => {
    path.forEach((p, i) => i && s.limb(path[i - 1], p, r[i - 1] * 0.84, r[i] * 0.84, { k: 0.008 }));
    const C = spline(path, 3);
    const R = spline(r.map((v) => [v, 0, 0] as V3), 3).map((v) => v[0]);
    const d = norm(sub(path[path.length - 1], path[0]));
    const x = norm(cross(d, Math.abs(d[2]) > 0.8 ? [0, 1, 0] : [0, 0, 1]));
    const y = cross(d, x);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      const o = add(mul(x, Math.cos(a)), mul(y, Math.sin(a)));
      s.tube(C.map((p, i) => add(p, mul(o, R[i] * 0.93))), R.map((v) => Math.max(0.012, ((v * Math.PI * 2) / n) * w)), { k: 0.003 });
    }
  });
}
/** shaggy fur: n tufts over the outside of a draped grid */
function shag(c: Ctx, g: V3[][], n: number, L = 0.06, r = 0.016) {
  for (let i = 0; i < n; i++) {
    const u = ((i * 0.618034) % 1) * (g.length - 1.001);
    const v = ((i * 0.7548777) % 1) * (g[0].length - 1.001);
    const [a, b] = [Math.floor(u), Math.floor(v)];
    const at = (k: number) => lerp(lerp(g[a][b], g[a][b + 1], v - b), lerp(g[a + 1][b], g[a + 1][b + 1], v - b), k);
    const p = at(u - a);
    const d = norm(add(norm(sub(at(1), at(0))), [0.25 * Math.sin(i * 2.3), -0.35, 0]));
    const o = norm([p[0] - c.j.chest[0], 0.15, p[2] - c.j.chest[2]]);
    const l = L * (0.75 + 0.5 * ((i * 0.37) % 1));
    c.s.tube([add(p, mul(o, 0.006)), add(p, add(mul(d, l * 0.5), mul(o, 0.02))), add(p, add(mul(d, l), mul(o, 0.012)))], [r * 0.9, r, r * 0.35], { k: 0.004 });
  }
}
/** scale armour over the front between torso heights */
function scales(c: Ctx, y0: number, y1: number, w = 0.04, span = 105) {
  const rows = Math.round((y0 - y1) / (w * 0.95));
  const n = Math.round((span * 2 * Math.PI) / 180 / (w / 0.155));
  for (let i = 0; i <= rows; i++) {
    const y = y1 + ((y0 - y1) * i) / rows;
    const o = i & 1 ? span / n : 0;
    for (const p of girdle(c, y, 0.002 + 0.0012 * i, n, -span + o, span + o)) {
      const q = norm([p[0] - c.j.pelvis[0], 0, p[2] - c.j.pelvis[2]]);
      const x = norm(cross([0, 1, 0], q));
      c.s.ell(add(p, [0, -w * 0.12, 0]), [w * 0.58, w * 0.74, 0.0115], { k: 0.0015, basis: [x, norm(add([0, 1, 0], mul(q, -0.3))), norm(add(q, [0, 0.3, 0]))] });
    }
  }
}
/** ears of wheat: stalks fanning from a to the points b */
const wheat = (s: Sculpt, a: V3, ends: V3[]) => ends.forEach((e, i) => {
  // straight up out of the sheaf, bending over to the ear
  const b = add(a, [((i % 5) - 2) * 0.014, 0, (i % 3) * 0.014]);
  const q = sub(e, b);
  const m = add(b, [q[0] * 0.3, q[1] * 0.68, q[2] * 0.5]);
  const n = add(b, [q[0] * 0.62, q[1] * 0.93, q[2] * 0.8]);
  s.tube(spline([b, m, n], 4), 0.0105, { k: 0.003 });
  s.tube(spline([n, add(lerp(n, e, 0.5), [0, 0.008, 0]), e], 3), [0.0125, 0.018, 0.021, 0.021, 0.02, 0.015, 0.006], { k: 0.003, wrinkle: { n: 2, amp: 0.004, phase: i } });
});
/** low shoe: sole, tongue and top edge */
function shoe(c: Ctx, sg: Side, o: { buckle?: boolean; laces?: boolean } = {}) {
  const [, A] = leg(c.j, sg);
  const d: V3 = [sg * 0.26, 0, 0.965];
  const S: V3 = [d[2], 0, -d[0]];
  c.s.slab(add(A, add(mul(d, 0.055), [0, -0.06, 0])), [0.094, 0.018, 0.265], 0.008, { k: 0.004, ry: sg * 15 });
  c.p(() => c.s.ring(add(A, add(mul(d, 0.012), [0, -0.006, 0])), 0.046, 0.0105, norm(add([0, 1, 0], mul(d, 0.45))), { k: 0.006 }));
  if (o.buckle) c.p(() => c.s.slab(add(A, add(mul(d, 0.085), [0, 0.004, 0])), [0.055, 0.012, 0.035], 0.004, { k: 0.002, basis: [S, norm(add([0, 1, 0], mul(d, 0.6))), norm(sub(d, [0, 0.6, 0]))] }));
  if (o.laces) c.p(() => {
    for (let i = 0; i < 3; i++) {
      const p = add(A, add(mul(d, 0.055 + i * 0.026), [0, 0.014 - i * 0.012, 0]));
      c.s.limb(add(p, mul(S, -0.024)), add(p, mul(S, 0.024)), 0.0085, 0.0085, { k: 0.003 });
    }
  });
}
/** matchlock from the butt on the ground to the muzzle; `out` = side of the lock */
function musket(s: Sculpt, a: V3, b: V3, out: V3, bell = 0.034) {
  const at = (t: number) => lerp(a, b, t);
  const d = norm(sub(b, a));
  const O = norm(sub(out, mul(d, dot(out, d))));
  s.limb(at(0), at(0.26), 0.052, 0.036, { k: 0.004, squash: [O, 0.62] });
  s.limb(at(0.24), at(0.42), 0.034, 0.03, { k: 0.006 });
  s.limb(at(0.4), at(0.98), 0.029, 0.025, { k: 0.003 });
  s.drum(at(0.97), at(1), bell, { k: 0.02 });
  s.drum(at(0.975), at(1.02), bell * 0.6, { k: 0.002, cut: true });
  for (const t of [0.42, 0.6, 0.78, 0.9]) s.ring(at(t), 0.028, 0.008, d, { k: 0.002 });
  s.slab(add(at(0.33), mul(O, 0.032)), [0.03, 0.13, 0.03], 0.006, { k: 0.003, basis: [O, d, cross(O, d)] });
  s.tube([add(at(0.36), mul(O, 0.045)), add(at(0.385), mul(O, 0.075)), add(at(0.405), mul(O, 0.05))], 0.011, { k: 0.003 });
}
/** cross-gartered or wrapped shins between heights a..b of the shin */
function wraps(c: Ctx, sg: Side, n: number, a: number, b: number, r = 0.05) {
  const [K, F] = leg(c.j, sg);
  const d = norm(sub(K, F));
  for (let i = 0; i < n; i++) c.s.ring(lerp(F, K, a + ((b - a) * i) / (n - 1 || 1)), r * (1 + 0.25 * (i / n)), 0.008, norm(add(d, [i % 2 ? 0.25 : -0.25, 0, 0.1])), { k: 0.006 });
}
/** soft boot or gaiter: shaft up to fraction t of the shin with a turned cuff */
function boot(c: Ctx, sg: Side, t: number, r0 = 0.05, r1 = 0.064, cuff = 0.012) {
  const [K, F] = leg(c.j, sg);
  c.s.limb(lerp(F, K, -0.02), lerp(F, K, t), r0, r1, { k: 0.012, wrinkle: { n: 6, amp: 0.004, phase: sg } });
  if (cuff) c.s.ring(lerp(F, K, t), r1, cuff, norm(sub(K, F)), { k: 0.008 });
}
/** coat of ring mail on a limb */
const mail = (c: Ctx, a: V3, b: V3, ra: number, rb: number) => c.s.limb(a, b, ra, rb, { k: 0.006, bump: { size: 0.032, amp: 0.0038, wave: true } });
/** long leaf from p toward d, arching over and curling (radians) away from `up` at the tip */
const leaf = (s: Sculpt, p: V3, d: V3, up: V3, L: number, w: number, curl = 1) => {
  const y = norm(d);
  const x = norm(cross(y, up));
  const z = cross(x, y);
  const N = 11;
  let c = p;
  s.sheet(Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    const a = 0.3 - (curl + 0.3) * t * t;
    const u = add(mul(y, Math.cos(a)), mul(z, Math.sin(a)));
    const n = cross(x, u);
    if (i) c = add(c, mul(u, L / N));
    const h = w * Math.max(0.06, Math.sin(Math.PI * (0.12 + 0.88 * t ** 0.85)) ** 0.8) * 0.5;
    return [-1, -0.55, 0, 0.55, 1].map((b): V3 => add(c, add(mul(x, b * h), mul(n, h * (0.45 * b * b - 0.12 * (b === 0 ? 1 : 0))))));
  }), 0.016, { k: 0.004 });
};

// ------------------------------------------------------------------ works
export default works(
  fig(1, 'Markomanne', -352.32, 10.62, 'Johann Scherpe',
    'Germanic warrior of the Marcomanni, the first of the twenty figures of Austrian history on the Neue Burg: curly-bearded, in a wrap tunic and a great cloak pinned with a disc brooch, his right fist clenched and his left hand on the pommel of a broad sword.',
    {
      dress: 'nude', girth: 1.06, muscle: 0.8, hair: 'curly', beard: 'curly', age: 0.45, head: { yaw: -34, pitch: 0 }, neck: 0.01, locks: { vol: 1.5 }, traits: { nose: 1.1, long: 0.97, brow: 1.15, frown: 0.8, smile: -0.4 },
      pelvis: [-0.03, 0.95, 0], side: -4, twist: -4,
      footR: [-0.07, 0.07, -0.02], footL: [0.19, 0.07, 0.14], kneeL: [0.3, 0, 1], toes: 18,
      handR: [-0.29, 0.87, 0.06], elbowR: [-0.5, 0, -1], fistR: true,
      handL: [0.25, 1.09, 0.17], elbowL: [1, -0.1, -0.5], palmL: { palm: [0.1, -1, 0.1], dir: [-0.55, -0.25, 0.85], curl: 0.75, spread: 0.2 },
    },
    (c) => {
      const { s, j, T, F } = c;
      // wrap tunic open on the chest, bloused over a cord belt, wide sleeves to the elbow
      shirt(c, 0.33, { blouse: 0.035, folds: 11, amp: 0.016 });
      s.tube(spline([T(-0.085, 0.53, 0.06), T(-0.02, 0.36, 0.145), T(0.05, 0.25, 0.165), T(0.11, 0.17, 0.14)]), 0.015, { k: 0.012 });
      s.tube(spline([T(0.085, 0.53, 0.06), T(0.06, 0.4, 0.125), T(-0.015, 0.335, 0.15)]), 0.013, { k: 0.012 });
      sleeve(c, 1, 0.92, 0.075, 0.1, { amp: 0.018 });
      sleeve(c, -1, 0.8, 0.075, 0.092, { amp: 0.018 });
      kilt(c, 0.52, { amp: 0.02, flare: 0.045, folds: 12, seed: 2 });
      s.tube(girdle(c, 0.13, 0.004), 0.0145, { k: 0.004 });
      s.ball(F(0.075, 0.13, 0.01), 0.026, { k: 0.006 });
      roll(c, [F(0.08, 0.12, 0.01), F(0.1, 0.06, 0.012), F(0.12, -0.04, 0.008)], [0.016, 0.018, 0.012], 3);
      roll(c, [F(0.07, 0.12, 0.01), F(0.06, 0.05, 0.014), F(0.045, 0.01, 0.01)], [0.014, 0.018, 0.014], 3);
      // cloak: over the right shoulder to the brooch at the right hip, round the back, to the ground
      drape(s, [
        [T(-0.03, 0.56, 0.085), T(-0.1, 0.56, 0.05), T(-0.13, 0.57, -0.02), T(-0.08, 0.58, -0.08)],
        [T(-0.07, 0.4, 0.15), T(-0.16, 0.45, 0.13), T(-0.25, 0.47, 0.04), T(-0.24, 0.46, -0.09)],
        [T(-0.12, 0.25, 0.165), T(-0.2, 0.28, 0.16), T(-0.3, 0.3, 0.06), T(-0.3, 0.3, -0.1)],
        [T(-0.155, 0.14, 0.16), T(-0.18, 0.13, 0.16), T(-0.21, 0.13, 0.14), T(-0.3, 0.16, -0.08)],
      ], { folds: 5, amp: 0.026, top: 0.4, seed: 6 });
      c.p(() => {
        const b = F(-0.165, 0.15);
        s.drum(add(b, [0, 0, -0.01]), add(b, [-0.006, 0, 0.022]), 0.055, { k: 0.003 });
        for (const r of [0.047, 0.031]) s.ring(add(b, [-0.006, 0, 0.022]), r, 0.006, [-0.2, 0, 1], { k: 0.002 });
        s.ball(add(b, [-0.007, 0, 0.024]), 0.012, { k: 0.002 });
      });
      drape(s, [
        [T(-0.12, 0.56, -0.04), T(-0.05, 0.57, -0.08), T(0.06, 0.57, -0.08), T(0.15, 0.54, -0.03)],
        [T(-0.31, 0.25, -0.02), T(-0.16, 0.26, -0.16), T(0.1, 0.26, -0.16), T(0.3, 0.27, -0.05)],
        [[-0.32, 0.8, 0], [-0.2, 0.8, -0.17], [0.12, 0.8, -0.17], [0.34, 0.85, 0.02]],
        [[-0.33, 0.42, -0.02], [-0.17, 0.4, -0.2], [0.12, 0.4, -0.18], [0.37, 0.42, 0.03]],
        [[-0.2, 0.02, 0.06], [-0.13, 0.02, -0.18], [0.14, 0.02, -0.16], [0.41, 0.02, 0.05]],
      ], { folds: 8, amp: 0.04, seed: 4, hem: 0.015 });
      // the end thrown over the left forearm
      drape(s, [
        [onArm(j, 1, 1.25), add(onArm(j, 1, 1.35), [0.03, 0.05, 0.02]), add(onArm(j, 1, 1.75), [0.03, 0.05, 0.02])],
        [add(onArm(j, 1, 1.2), [0.07, -0.05, -0.02]), add(onArm(j, 1, 1.4), [0.09, -0.04, 0.03]), add(onArm(j, 1, 1.8), [0.07, -0.05, 0.05])],
        [add(onArm(j, 1, 1.2), [0.05, -0.17, -0.02]), add(onArm(j, 1, 1.45), [0.08, -0.17, 0.02]), add(onArm(j, 1, 1.8), [0.03, -0.14, 0.04])],
      ], { folds: 3, amp: 0.02, top: 0.4 });
      // shaggy edge down the left side
      for (let i = 0; i < 17; i++) s.limb([0.352 + i * 0.004, 0.88 - i * 0.05, 0.02], [0.33 + i * 0.004 + (i % 3) * 0.006, 0.845 - i * 0.05, 0.045], 0.014, 0.008, { k: 0.008 });
      for (const sg of [1, -1] as const) boot(c, sg, 0.72, 0.047, 0.059, 0.012);
      // broad sword, point down beside the left leg
      c.p(() => {
        const g = add(j.gripL, [0.005, -0.05, 0]);
        s.ball(add(g, [0, 0.03, 0]), 0.028, { k: 0.004 });
        s.limb(add(g, [0, 0.02, 0]), add(g, [0.003, -0.05, 0]), 0.02, 0.022, { k: 0.004 });
        s.tube([add(g, [-0.062, -0.052, 0]), add(g, [0, -0.066, 0]), add(g, [0.068, -0.052, 0])], [0.012, 0.018, 0.012], { k: 0.004 });
        bar(s, add(g, [0.003, -0.07, 0]), [0.31, 0.02, 0.16], 0.078, 0.026, [1, 0, 0], 0.07);
        bar(s, add(g, [0.003, -0.07, 0.008]), [0.308, 0.12, 0.168], 0.022, 0.024, [1, 0, 0]);
      });
    },
    (s) => {
      // helmet under the cloak at his right, a stone at his left
      s.ell([-0.25, 0.08, 0.02], [0.11, 0.1, 0.12], { k: 0.01 });
      drape(s, [
        [[-0.36, 0.3, -0.12], [-0.25, 0.34, -0.1], [-0.1, 0.3, -0.12]],
        [[-0.38, 0.16, 0.02], [-0.25, 0.23, 0.03], [-0.13, 0.18, 0.02]],
        [[-0.36, 0.03, 0.1], [-0.2, 0.14, 0.13], [-0.12, 0.03, 0.12]],
      ], { folds: 4, amp: 0.02, top: 0.6 });
      s.ell([0.42, 0.04, 0.0], [0.13, 0.07, 0.12], { k: 0.01 });
    }),

  fig(2, 'Römischer Soldat', -352.46, 17.24, 'Wilhelm Seib',
    'Roman soldier in helmet and muscled cuirass, his cloak pinned on the right shoulder, a short sword pointing down in his right hand and a big curved shield at his left side.',
    {
      dress: 'nude', girth: 1.08, muscle: 1.05, hair: 'cropped', age: 0.4, head: { yaw: -50, pitch: -2 }, neck: 0.02, traits: { nose: 1.1, hook: 0.5, jaw: 1.1, chin: 1.15, frown: 1, smile: -0.9, lips: 0.85, brow: 1.2 },
      pelvis: [0.03, 0.95, 0], side: 4, twist: -4,
      footL: [0.13, 0.07, -0.02], footR: [-0.2, 0.07, 0.14], kneeR: [-0.4, 0, 1], toes: 22,
      handR: [-0.35, 0.78, 0.14], elbowR: [-0.7, -0.1, -1], fineHands: true, holdR: [0.13, -0.9, 0.35],
      handL: [0.36, 0.96, 0.17], elbowL: [1, -0.3, -0.5], holdL: [0.6, 0.06, 0.72],
    },
    (c) => {
      const { s, j, T, F, H } = c;
      // helmet: bowl, brow band, neck guard, cheek pieces, feather tuft
      c.f(() => {
        s.ell(H(0, 0.05, -0.016), [0.087, 0.098, 0.104], { k: 0.004 });
        s.ball(H(0, -1.46, 0.02), 1.5, { k: 0.002, cut: true });
        s.tube(spline([H(-0.088, 0.032, -0.01), H(-0.07, 0.042, 0.055), H(0, 0.05, 0.096), H(0.07, 0.042, 0.055), H(0.088, 0.032, -0.01)], 4), 0.0125, { k: 0.003 });
        // broad embossed band rising to the front
        s.sheet([[0.034, 0.09], [0.056, 0.0925], [0.077, 0.087]].map(([y, r]) => Array.from({ length: 13 }, (_, i): V3 => {
          const a = ((i - 6) / 6) * 1.75;
          const f = Math.max(0, Math.cos(a));
          return H(Math.sin(a) * r, y + 0.012 * f, Math.cos(a) * r * 1.09 - 0.012);
        })), 0.012, { k: 0.002 });
        s.sheet([[H(-0.082, 0.03, -0.03), H(-0.055, 0.02, -0.09), H(0, 0.02, -0.115), H(0.055, 0.02, -0.09), H(0.082, 0.03, -0.03)], [H(-0.084, -0.05, -0.04), H(-0.06, -0.06, -0.1), H(0, -0.06, -0.125), H(0.06, -0.06, -0.1), H(0.084, -0.05, -0.04)], [H(-0.095, -0.085, -0.06), H(-0.075, -0.1, -0.13), H(0, -0.1, -0.165), H(0.075, -0.1, -0.13), H(0.095, -0.085, -0.06)]], 0.014, { k: 0.004 });
        for (const sx of [-1, 1]) {
          s.sheet([[H(sx * 0.08, 0.035, -0.02), H(sx * 0.077, 0.035, 0.03)], [H(sx * 0.081, -0.03, -0.012), H(sx * 0.071, -0.028, 0.045)], [H(sx * 0.071, -0.085, 0.0), H(sx * 0.055, -0.085, 0.052)], [H(sx * 0.045, -0.118, 0.03), H(sx * 0.03, -0.112, 0.062)]], 0.013, { k: 0.003 });
          s.ball(H(sx * 0.088, 0.036, 0.004), 0.013, { k: 0.002 });
        }
        s.limb(H(0, 0.14, -0.016), H(0, 0.165, -0.016), 0.02, 0.013, { k: 0.004 });
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * 6.283;
          const r = i % 2 ? 0.026 : 0.045;
          s.tube(spline([H(0, 0.16, -0.016), H(Math.sin(a) * r * 0.6, 0.205, -0.016 + Math.cos(a) * r * 0.6), H(Math.sin(a) * r, 0.24 + (i % 3) * 0.012, -0.016 + Math.cos(a) * r)], 3), [0.01, 0.014, 0.017, 0.017, 0.015, 0.011, 0.007], { k: 0.003 });
        }
      });
      // cuirass: arm holes, lower edge over the belly, sash knotted under the breast
      for (const sx of [-1, 1]) s.ring(T(sx * 0.165, 0.47, 0), 0.075, 0.012, norm(sub(T(sx, 0.2, 0), T(0, 0, 0))), { k: 0.006 });
      s.ring(T(0, 0.565, -0.005), 0.072, 0.014, norm(sub(T(0, 1, 0.25), T(0, 0, 0))), { k: 0.006 });
      s.limb(T(0, 0.27, 0), T(0, 0.06, 0), 0.146, 0.158, { k: 0.05, squash: [norm(sub(T(0, 0, 1), T(0, 0, 0))), 0.87] });
      const sash = girdle(c, 0.225, 0.004).slice(1);
      s.tube([...sash, sash[0]], 0.017, { k: 0.004, folds: { n: 3, amp: 0.003 } });
      // bow: two loops laid down on either side of the knot, two short tails
      c.p(() => {
        const K = F(0.02, 0.226, 0.012);
        const n = sub(T(0, 0.1, 1), T(0, 0, 0));
        ribbon(s, [K, F(0.055, 0.232, 0.022), F(0.092, 0.2, 0.02), F(0.085, 0.165, 0.012), F(0.05, 0.19, 0.014), K], [0.007, 0.014, 0.018, 0.016, 0.012, 0.007], n);
        ribbon(s, [K, F(0.035, 0.18, 0.016), F(0.062, 0.125, 0.01)], [0.008, 0.014, 0.021], n);
        ribbon(s, [K, F(-0.03, 0.212, 0.014), F(-0.06, 0.165, 0.012), F(-0.075, 0.105, 0.008)], [0.007, 0.012, 0.016, 0.02], n);
        s.slab(K, [0.03, 0.036, 0.028], 0.01, { k: 0.003 });
      });
      // leather straps over a tunic
      kilt(c, 0.57, { w: 0.15, y0: 0.03, folds: 13, amp: 0.02, top: 0.3, flare: 0.02 });
      const under = kilt(c, 0.66, { w: 0.14, y0: 0.025, folds: 9, amp: 0.005, top: 1, flare: 0.02, hem: 0, seed: 8 });
      c.p(() => strips(c, under, 28, 0.025, 0.034, { up: 0.27, jag: 0.4, t: 0.022, out: 0.021 }));
      // lower edge of the cuirass dipping over the belly, two rows of round scales under it
      c.p(() => {
        const low = (a: number) => 0.075 - 0.075 * Math.max(0, Math.cos((a * Math.PI) / 180)) ** 1.5;
        for (const [n, dy, d] of [[19, 0.066, 0.018], [19, 0.034, 0.028]]) girdle(c, low, d, n).slice(0, n).forEach((p0, i, all) => {
          const p = dy > 0.05 ? lerp(p0, all[(i + 1) % n], 0.5) : p0;
          const o = norm([p[0] - j.pelvis[0], 0, p[2] - j.pelvis[2]]);
          const x = norm(cross([0, 1, 0], o));
          const q = add(p, add(mul(o, 0.008), [0, -dy, 0]));
          s.ell(q, [0.0325, 0.037, 0.0125], { k: 0.001, basis: [x, norm([0, 1, 0]), o] });
        });
        s.tube(girdle(c, low, 0.012, 30), 0.016, { k: 0.003 });
      });
      for (const sg of [1, -1] as const) {
        sleeve(c, sg, 0.62, 0.068, 0.076, { folds: 6, amp: 0.012 });
        const [S, E] = arm(j, sg);
        const d = norm(sub(E, S));
        for (let i = -3; i <= 3; i++) {
          const side = norm(add([sg * 0.9, 0.45, 0], [0, 0, i * 0.36]));
          const a = add(S, mul(side, 0.092));
          bar(s, a, add(add(S, mul(d, 0.13)), mul(norm(sub(side, mul(d, dot(side, d)))), 0.106)), 0.029, 0.02, cross(d, side));
        }
      }
      // cloak from the brooch on the right shoulder across the breast, over the left arm and down the back
      drape(s, [
        [T(-0.13, 0.545, 0.07), T(0.02, 0.56, 0.085), T(0.1, 0.58, 0.02), T(0.02, 0.585, -0.08), T(-0.14, 0.55, -0.05)],
        [T(-0.135, 0.52, 0.09), T(0.05, 0.47, 0.14), T(0.22, 0.52, 0.05), T(0.06, 0.52, -0.12), T(-0.2, 0.5, -0.07)],
        [T(-0.13, 0.5, 0.1), T(0.08, 0.43, 0.155), T(0.29, 0.43, 0.06), T(0.12, 0.42, -0.16), T(-0.25, 0.4, -0.1)],
        [T(-0.12, 0.485, 0.11), T(0.1, 0.395, 0.16), T(0.33, 0.32, 0.06), T(0.16, 0.3, -0.18), T(-0.28, 0.25, -0.14)],
      ], { folds: 4, amp: 0.02, top: 0.6, seed: 11, drift: 1.2 });
      for (const [y0, y1, z] of [[0.53, 0.5, 0.018], [0.52, 0.45, 0.02], [0.505, 0.4, 0.022]]) roll(c, [F(-0.12, y0, 0.008), F(0.0, (y0 + y1) / 2 - 0.01, z), F(0.11, y1, z), T(0.25, y1 + 0.02, 0.1)], [0.012, 0.02, 0.022, 0.016], 3);
      drape(s, [
        [T(-0.17, 0.52, -0.06), T(-0.05, 0.54, -0.1), T(0.1, 0.52, -0.1), T(0.24, 0.42, -0.02)],
        [[-0.34, 1.05, -0.06], [-0.15, 1.05, -0.18], [0.12, 1.05, -0.18], [0.33, 1.0, -0.06]],
        [[-0.33, 0.6, -0.04], [-0.13, 0.55, -0.2], [0.12, 0.55, -0.2], [0.33, 0.6, -0.08]],
        [[-0.22, 0.02, -0.06], [-0.06, 0.02, -0.12], [0.1, 0.02, -0.14], [0.36, 0.02, 0.02]],
      ], { folds: 7, amp: 0.038, seed: 5, top: 0.3 });
      c.p(() => {
        const b = F(-0.125, 0.52);
        s.drum(add(b, [0, 0, -0.01]), add(b, [-0.004, 0.004, 0.02]), 0.032, { k: 0.003 });
        s.ring(add(b, [-0.004, 0.004, 0.02]), 0.024, 0.006, [0, 0.2, 1], { k: 0.002 });
        // gladius
        const g = j.gripR;
        const d: V3 = [0.13, -0.9, 0.35];
        sword(s, g, d, 0.4, [1, 0.12, 0.3], { w: 0.062, t: 0.026, guard: 0.06, pommel: 0.036, tip: 0.1 });
        // scutum, its hollow side to the viewer
        const at = plate(s, add(j.gripL, [0.07, 0.06, -0.1]), [-0.1, 1, 0], [0.72, 0, -0.6], (t) => 0.215 * Math.sqrt(Math.max(0, 1 - (t * 2 - 1) ** 2 * 0.98)), 0.78, { bulge: 0.075, t: 0.03, rim: 0.017 });
        // The grip runs across the hollow of the scutum, on two short brackets.
        const bar = norm([0.6, 0.06, 0.72]);
        s.detail(() => {
          const a = sub(j.gripL, mul(bar, 0.075)), b = add(j.gripL, mul(bar, 0.075));
          s.drum(a, b, 0.02, { k: 0.003 });
          s.limb(a, at(0.35, 0.58), 0.017, 0.025, { k: 0.005 });
          s.limb(b, at(-0.35, 0.58), 0.017, 0.025, { k: 0.005 });
        }, 0.009);
      });
      // open boots with a cuff
      for (const sg of [1, -1] as const) {
        boot(c, sg, 0.38, 0.044, 0.054, 0.014);
        const [K, A] = leg(j, sg);
        s.ball(add(lerp(A, K, 0.38), [0.01 * sg, 0, 0.055]), 0.022, { k: 0.006 });
        for (let i = 0; i < 4; i++) s.limb(add(lerp(A, K, 0.06 + i * 0.075), [-0.025, 0, 0.044 - i * 0.002]), add(lerp(A, K, 0.06 + i * 0.075), [0.025, 0, 0.044 - i * 0.002]), 0.007, 0.007, { k: 0.003 });
      }
    },
    (s) => {
      // SPQR block behind the right foot
      s.block([-0.31, 0.12, -0.16], [0.22, 0.24, 0.18], 'marble');
      letter(s, 'SPQR', [-0.31, 0.13, -0.0685], 0.055, undefined, 'marbleGrey', { fat: 0.014 });
      // vine climbing beside the left leg
      s.tube(spline([[0.4, 0.0, -0.1], [0.36, 0.25, -0.12], [0.39, 0.5, -0.12], [0.36, 0.78, -0.1]]), 0.02, { k: 0.01, folds: { n: 3, amp: 0.004, twist: 3 } });
      const V: Array<[number, number, number, number]> = [[0.36, 0.74, 0, 0.14], [0.45, 0.66, 0.02, 0.15], [0.34, 0.6, 0.02, 0.13], [0.44, 0.5, 0.02, 0.14], [0.37, 0.42, 0.03, 0.12], [0.46, 0.3, 0.02, 0.14], [0.4, 0.13, 0.05, 0.13]];
      for (const [i, [x, y, z, w]] of V.entries()) for (let k = 0; k < 5; k++) {
        const a = -1.57 + (k - 2) * 1.05 + i * 0.5;
        s.ell([x + Math.cos(a) * w * 0.3, y + Math.sin(a) * w * 0.3, z + 0.012 * (k % 2)], [w * 0.31, w * 0.2, 0.016], { k: 0.004, rz: (a * 180) / Math.PI, rx: 0 });
      }
      for (const [x, y] of [[0.37, 0.33], [0.43, 0.1]]) for (let k = 0; k < 15; k++) {
        const r = Math.floor((Math.sqrt(8 * k + 1) - 1) / 2);
        s.ball([x + (k - (r * (r + 1)) / 2 - r / 2) * 0.026, y - 0.1 + r * 0.024, 0.05 + ((k * 7) % 3) * 0.008], 0.0165, { k: 0.002 });
      }
    }),

  fig(3, 'Bajuware', -353.13, 23.82, 'Anton Brenek',
    'Bavarian warrior in a winged helmet and ragged fur, bare-chested, standing astride on a rock over toppled Roman standards and fasces, his right arm flung high and his mouth open in a battle cry.',
    {
      dress: 'nude', girth: 1.06, muscle: 1.2, hair: 'long', beard: 'moustache', shout: true, age: 0.35, head: { yaw: 2, pitch: -7 }, locks: { ends: -0.2, droop: 0.4 }, traits: { nose: 1.1, hollow: 0.6, frown: 0.5, eyes: 1.25 },
      pelvis: [0, 0.94, 0], side: 5,
      footR: [-0.25, 0.1, 0.0], kneeR: [-0.45, 0.1, 1], footL: [0.25, 0.07, 0.17], kneeL: [0.4, 0, 1], toes: 24,
      handR: [-0.25, 2.02, 0.05], elbowR: [-1, 0, -0.2], palmR: { palm: [0.3, 0.1, 1], dir: [-0.1, 1, 0.1], curl: 0.3, spread: 0.9 },
      handL: [0.41, 0.93, 0.08], elbowL: [1, -0.1, -0.5], holdL: [0.5, 0.4, 0.75],
    },
    (c) => {
      const { s, j, H, T, F } = c;
      // helmet with a spike and two upswept wings
      c.f(() => {
        s.ell(H(0, 0.06, -0.016), [0.089, 0.084, 0.106], { k: 0.004 });
        s.ball(H(0, -1.445, 0.0), 1.5, { k: 0.002, cut: true });
        s.tube([...hoop([0, 0, 0], 0.088, 0.103, 0, 360, 20), [0, 0, 0.103] as V3].map((q) => H(q[0], 0.057, q[2] - 0.014)), 0.0115, { k: 0.003 });
        s.limb(H(0, 0.135, -0.016), H(0, 0.205, -0.02), 0.02, 0.006, { k: 0.006 });
        for (const sx of [-1, 1]) {
          s.ball(H(sx * 0.088, 0.075, 0.0), 0.022, { k: 0.004 });
          for (let i = 0; i < 6; i++) {
            const e = 0.31 - i * 0.034;
            s.tube(spline([H(sx * 0.088, 0.075, -i * 0.006), H(sx * (0.125 + i * 0.012), 0.16 - i * 0.008, -0.01 - i * 0.008), H(sx * (0.15 + i * 0.016), 0.24 - i * 0.022, -0.02 - i * 0.01), H(sx * (0.215 - i * 0.004), e, -0.035 - i * 0.008)], 3), [0.012, 0.015, 0.018, 0.02, 0.02, 0.02, 0.019, 0.016, 0.012, 0.007], { k: 0.003, squash: [sub(H(0.25, 0, 1), H(0, 0, 0)), 0.55] });
          }
        }
        // tuft on the chin
        for (let i = 0; i < 5; i++) s.limb(H((i - 2) * 0.009, -0.104, 0.082), H((i - 2) * 0.006, -0.142 + Math.abs(i - 2) * 0.006, 0.088), 0.0095, 0.004, { k: 0.002 });
      });
      // pelt on his back, ragged edges showing at both sides
      drape(s, [
        [T(-0.17, 0.5, -0.08), T(-0.05, 0.55, -0.09), T(0.08, 0.56, -0.08), T(0.2, 0.5, 0.03)],
        [T(-0.3, 0.32, -0.09), T(-0.12, 0.35, -0.16), T(0.12, 0.35, -0.16), T(0.23, 0.36, -0.08)],
        [[-0.42, 1.0, -0.05], [-0.18, 1.0, -0.2], [0.12, 1.0, -0.2], [0.28, 1.0, -0.12]],
        [[-0.4, 0.62, 0.0], [-0.2, 0.52, -0.18], [0.08, 0.52, -0.2], [0.28, 0.55, -0.12]],
      ], { folds: 7, amp: 0.042, top: 0.4, seed: 9, hem: 0.07 });
      for (let i = 0; i < 7; i++) {
        const p = lerp([-0.36, 1.12, -0.05], [-0.4, 0.62, 0.02], i / 6);
        s.limb(add(p, [0.03, 0.02, 0]), add(p, [-0.03 + (i % 3) * 0.012, -0.045, 0.02]), 0.03, 0.012, { k: 0.016 });
      }
      roll(c, [T(0.06, 0.56, -0.05), T(0.15, 0.53, 0.0), T(0.17, 0.49, 0.06)], [0.028, 0.032, 0.02], 4);
      // pelt apron below a wide belt
      drape(s, [
        [T(-0.17, 0.14, 0.0), T(-0.12, 0.13, 0.11), T(0, 0.13, 0.135), T(0.12, 0.13, 0.11), T(0.17, 0.14, 0.0)],
        [T(-0.23, 0.0, 0.0), T(-0.15, -0.02, 0.13), T(0, -0.02, 0.165), T(0.14, -0.02, 0.13), T(0.22, 0.0, 0.0)],
        [[-0.27, 0.72, 0.0], [-0.17, 0.62, 0.17], [-0.02, 0.6, 0.2], [0.13, 0.68, 0.2], [0.25, 0.75, 0.05]],
      ], { folds: 7, amp: 0.026, top: 0.3, seed: 3, hem: 0.05 });
      for (const [x, y] of [[-0.24, 0.7], [-0.15, 0.6], [-0.05, 0.56], [0.03, 0.6], [0.13, 0.66], [0.22, 0.74]]) s.limb([x, y + 0.04, 0.2 - x * x * 3], [x - 0.012, y - 0.05, 0.215 - x * x * 3], 0.03, 0.009, { k: 0.012, squash: [[0, 0, 1], 0.6] });
      kilt(c, 0.7, { folds: 9, amp: 0.02, flare: 0.0 });
      belt(c, 0.034, 0.14);
      // waistcloth folded over the belt
      s.limb(T(-0.02, 0.22, 0.02), T(0, 0.19, 0.02), 0.13, 0.138, { k: 0.02, folds: { n: 9, amp: 0.008 } });
      c.p(() => {
        const b = F(-0.005, 0.14);
        s.slab(add(b, [0, 0, 0.004]), [0.095, 0.085, 0.024], 0.014, { k: 0.002 });
        s.slab(add(b, [0, 0, 0.016]), [0.05, 0.042, 0.03], 0.008, { k: 0.002, cut: true });
        s.limb(add(b, [-0.02, 0, 0.012]), add(b, [0.05, 0, 0.014]), 0.008, 0.007, { k: 0.002 });
        // chain across the bare chest with a disc
        const ch = spline([F(-0.13, 0.5, 0.004), F(-0.04, 0.4, 0.008), F(0.03, 0.32, 0.008), F(-0.08, 0.27, 0.008), F(-0.14, 0.22, 0.006)], 7);
        ch.forEach((q, i) => s.ring(q, 0.011, 0.0055, i % 2 ? [0, 0.3, 1] : [0.7, 0.7, 0.2], { k: 0.001 }));
        const m = F(0.035, 0.37, 0.004);
        s.drum(m, add(m, [0, 0.004, 0.018]), 0.04, { k: 0.002 });
        s.ring(add(m, [0, 0.004, 0.018]), 0.024, 0.006, [0, 0.2, 1], { k: 0.002 });
        for (const t of [0.52, 0.6]) s.ring(lerp(j.shoulderR, j.elbowR, t), 0.054, 0.009, norm(sub(j.elbowR, j.shoulderR)), { k: 0.002 });
        // sword in its scabbard slanting before the thighs
        const a = F(0.12, 0.2, 0.035);
        const e: V3 = [0.04, 0.56, 0.3];
        sword(s, a, sub(e, a), 0.52, [1, 0.25, 0], { w: 0.052, t: 0.03, guard: 0.052, pommel: 0.026, tip: 0.07 });
        s.ring(lerp(a, e, 0.42), 0.034, 0.01, norm(sub(e, a)), { k: 0.003 });
        // long shield gripped by the left fist, its hairy hollow side to the front
        const g = add(j.gripL, [0.03, 0.08, -0.06]);
        const at = plate(s, g, [-0.17, 1, 0], [0.55, 0, -0.8], (t) => 0.19 * Math.sin(Math.PI * Math.min(0.97, 0.06 + t * 0.92)) ** 0.7, 0.88, { bulge: 0.08, t: 0.03, rim: 0.015 });
        s.limb(at(-0.4, 0.55, -0.045), at(0.5, 0.55, -0.045), 0.013, 0.013, { k: 0.004 });
        for (let i = 0; i < 22; i++) {
          const u = -0.75 + ((i * 0.618) % 1) * 1.5;
          const t = 0.14 + ((i * 0.377) % 1) * 0.72;
          s.limb(at(u, t, -0.018), at(u * 0.93, t + 0.09, -0.02), 0.009, 0.005, { k: 0.004 });
        }
      });
      // fur boots bound with thongs, turned over at the knee
      for (const sg of [1, -1] as const) {
        const [K, A] = leg(j, sg);
        s.limb(lerp(A, K, 0.0), lerp(A, K, 0.75), 0.052, 0.07, { k: 0.012, wrinkle: { n: 7, amp: 0.007, phase: sg } });
        const d = norm(sub(K, A));
        around(s, [lerp(A, K, 0.9), lerp(A, K, 0.8), lerp(A, K, 0.66)], [0.066, 0.082, 0.095], { folds: 6, amp: 0.012, top: 0.5, hem: 0.02 });
        for (let i = 0; i < 6; i++) s.ring(lerp(A, K, 0.08 + i * 0.1), 0.054 + i * 0.003, 0.0085, norm(add(d, [i % 2 ? 0.35 : -0.35, 0, 0])), { k: 0.004 });
      }
    },
    (s) => {
      rocks(s, [-0.02, 0.1, -0.12], [0.3, 0.2, 0.16], { n: 9, seed: 3, cell: 0.03 });
      // column stump behind the legs
      s.limb([0.04, 0.2, -0.16], [0.04, 0.55, -0.16], 0.075, 0.07, { k: 0.006, folds: { n: 12, amp: 0.006 } });
      s.drum([0.04, 0.24, -0.16], [0.04, 0.29, -0.16], 0.1, { k: 0.01 });
      // fasces with the axe at his right
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283;
        const o: V3 = [0, Math.sin(a) * 0.036, Math.cos(a) * 0.036];
        pole(s, add([-0.46, 0.18, -0.02], o), add([-0.2, 0.26, -0.08], o), 0.0145);
      }
      for (const t of [0.25, 0.7]) s.ring(lerp([-0.46, 0.18, -0.02], [-0.2, 0.26, -0.08], t), 0.052, 0.01, [0.95, 0.3, -0.2], { k: 0.003 });
      s.sheet([[[-0.45, 0.1, 0.06], [-0.36, 0.12, 0.06]], [[-0.47, 0.02, 0.09], [-0.3, 0.03, 0.09]]], 0.024, { k: 0.004 });
      pole(s, [-0.42, 0.16, 0.03], [-0.36, 0.03, 0.1], 0.013);
      // Roman eagle and standard at his left
      pole(s, [0.24, 0.05, -0.12], [0.52, 0.04, 0.14], 0.017);
      s.ell([0.4, 0.2, -0.02], [0.036, 0.055, 0.04], { k: 0.01, rx: 15 });
      s.ball([0.41, 0.275, 0.01], 0.022, { k: 0.008 });
      s.limb([0.41, 0.275, 0.025], [0.412, 0.262, 0.048], 0.01, 0.004, { k: 0.004 });
      for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) s.limb([0.4 + sx * 0.03, 0.225, -0.02], [0.4 + sx * (0.11 + i * 0.004), 0.31 - i * 0.045, -0.04], 0.013, 0.01, { k: 0.004 });
      s.ring([0.4, 0.11, 0.02], 0.045, 0.012, [0, 0.4, 1], { k: 0.004 });
    }),

  fig(4, 'Glaubensbote', -354.33, 30.33, 'Carl Kundmann',
    'Missionary: an old hooded monk with a long beard, his right arm raised in preaching, his left hand gripping a rough branch for a staff, a broken idol with a serpent at his feet.',
    {
      dress: 'trousers', girth: 1.0, hair: 'none', beard: 'long', hat: 'hood', locks: { roomy: 1 }, age: 0.8, head: { yaw: -10, pitch: 2, tilt: -3 }, traits: { long: 1.06, hollow: 0.9, nose: 1.15, frown: 0.8, brow: 1.2 },
      footR: [-0.14, 0.07, 0.12], footL: [0.13, 0.07, 0.06], toes: 16,
      handR: [-0.5, 1.68, 0.2], elbowR: [-0.6, -1, 0.1], palmR: { palm: [0.35, 0.75, 0.55], dir: [-0.85, 0.45, 0.25], curl: 0.3, spread: 0.7 },
      handL: [0.5, 1.25, 0.22], elbowL: [0.3, -1, -0.3], holdL: [0.1, 1, -0.05],
    },
    (c) => {
      const { s, j, T, F } = c;
      // habit: bloused over the rope girdle, falling to the ankles
      shirt(c, 0.5, { blouse: 0.03, folds: 13, amp: 0.018, w: 0.19 });
      kilt(c, 0.12, { w: 0.145, folds: 13, amp: 0.034, top: 0.4, flare: 0.09, hem: 0.02, seed: 7, fwd: 0.02 });
      // wide sleeves, the right one fallen back from the raised arm
      around(s, [onArm(j, -1, 0.0), onArm(j, -1, 0.5), add(onArm(j, -1, 1.0), [0.0, -0.045, 0]), add(onArm(j, -1, 1.5), [0.02, -0.045, 0]), onArm(j, -1, 1.84)], [0.085, 0.1, 0.112, 0.088, 0.062], { folds: 9, amp: 0.022, top: 0.5, seed: 8, clear: 0 });
      around(s, [onArm(j, 1, 0.05), onArm(j, 1, 0.5), add(onArm(j, 1, 1.0), [0.0, -0.03, 0]), add(onArm(j, 1, 1.45), [0, -0.05, 0]), add(onArm(j, 1, 1.75), [0, -0.045, 0])], [0.08, 0.09, 0.1, 0.1, 0.1], { folds: 8, amp: 0.02, top: 0.5, seed: 5 });
      // hooded cape lying in a roll round the shoulders
      const ring = (y: number, rx: number, rz: number, v: number) => hoop([0, 0, 0], rx, rz).map((q) => T(q[0], y - v * Math.max(0, q[2] / rz) ** 2, q[2] - 0.01));
      drape(s, [ring(0.575, 0.085, 0.085, 0.01), ring(0.52, 0.17, 0.125, 0.03), ring(0.44, 0.225, 0.16, 0.06)], { closed: true, folds: 7, amp: 0.018, seed: 2 });
      roll(c, [T(-0.13, 0.54, 0.02), T(-0.11, 0.48, 0.1), F(0, 0.4, 0.012), T(0.12, 0.48, 0.1), T(0.14, 0.54, 0.02)], [0.022, 0.034, 0.036, 0.034, 0.022], 4);
      for (const y of [0.125, 0.15]) s.tube(girdle(c, y, 0.003), 0.0125, { k: 0.003 });
      c.p(() => {
        const k = F(-0.1, 0.13, 0.004);
        s.ball(k, 0.024, { k: 0.004 });
        for (const [d, y] of [[0, 0.33], [0.045, 0.5]]) {
          const e: V3 = [k[0] - 0.02 - d, y, k[2] + 0.06];
          const m = spline([k, add(lerp(k, e, 0.3), [-0.02 - d * 0.4, 0, 0.03]), e], 6);
          s.tube(m, 0.0115, { k: 0.002, folds: { n: 2, amp: 0.002, twist: 14 } });
          for (const t of [4, 8, 12]) s.ball(m[t], 0.018, { k: 0.002 });
        }
        s.ring(add(k, [-0.03, -0.045, 0.006]), 0.04, 0.0105, [0.3, 0, 1], { k: 0.002 });
        // rough branch for a staff
        const g = j.gripL;
        const up: V3 = add(g, [0.02, 0.17, -0.01]);
        const pts = spline([up, g, add(g, [-0.05, -0.35, 0.03]), [0.4, 0.55, 0.22], [0.31, 0.06, 0.2]], 4);
        s.tube(pts, pts.map((_, i) => 0.0195 + (i % 3 ? 0 : 0.003)), { k: 0.004, folds: { n: 3, amp: 0.002, twist: 3 } });
        s.ball(up, 0.026, { k: 0.006 });
      });
      // sandals
      for (const sg of [1, -1] as const) {
        const [, A] = leg(j, sg);
        const d: V3 = [sg * 0.27, 0, 0.96];
        s.slab(add(A, add(mul(d, 0.06), [0, -0.062, 0])), [0.095, 0.02, 0.27], 0.008, { k: 0.003, ry: sg * 16 });
        for (const t of [0.05, 0.1]) s.ring(add(A, add(mul(d, t), [0, -0.045, 0])), 0.045, 0.009, d, { k: 0.003 });
      }
    },
    (s) => {
      // broken idol with carved feathers, a serpent winding out in front, a rock at his left
      s.slab([-0.37, 0.17, -0.06], [0.2, 0.3, 0.2], 0.05, { ry: 25, rz: 22, k: 0.01 });
      for (let i = 0; i < 14; i++) s.limb([-0.46 + (i % 5) * 0.045, 0.32 - Math.floor(i / 5) * 0.07, 0.03 + (i % 2) * 0.01], [-0.49 + (i % 5) * 0.05, 0.25 - Math.floor(i / 5) * 0.07, 0.055 + (i % 2) * 0.01], 0.022, 0.012, { k: 0.004 });
      s.ell([-0.3, 0.34, -0.05], [0.07, 0.035, 0.07], { k: 0.012, rz: -25 });
      s.tube(spline([[-0.3, 0.2, 0.08], [-0.33, 0.12, 0.14], [-0.25, 0.1, 0.17], [-0.28, 0.04, 0.2], [-0.4, 0.05, 0.17], [-0.45, 0.02, 0.22]], 5), 0.018, { k: 0.004 });
      s.ell([-0.3, 0.02, 0.24], [0.045, 0.02, 0.03], { k: 0.01 });
      rocks(s, [0.36, 0.11, -0.12], [0.15, 0.14, 0.14], { n: 6, seed: 4, cell: 0.03 });
    }),

  fig(5, 'Slawe', -356.05, 36.72, 'Johann Koloc',
    'Slav with straight centre-parted hair and a long drooping moustache, in a fringed tunic and cloak, a hammer hanging in his right hand and his left resting on the handles of a wooden plough.',
    {
      dress: 'nude', girth: 1.04, muscle: 0.8, hair: 'bob', beard: 'drooping', age: 0.35, head: { yaw: 0, pitch: -3 }, neck: 0.035, locks: { ends: -0.115, flip: 0.022, droop: 0.2, span: 0.82 }, traits: { long: 1.06, jaw: 1.1, chin: 1.1, hollow: 0.4, nose: 1.05, frown: 0.35, smile: -0.4 },
      pelvis: [-0.03, 0.95, 0], side: -3,
      footR: [-0.09, 0.07, -0.02], footL: [0.2, 0.07, 0.14], kneeL: [0.4, 0, 1], toes: 18,
      handR: [-0.27, 0.85, 0.17], elbowR: [-0.7, -0.1, -1], holdR: [-0.35, 0.3, -0.85],
      handL: [0.53, 0.99, 0.12], elbowL: [1, -0.5, -0.3], holdL: [0.3, 0.92, -0.2], gripRadius: 0.026,
    },
    (c) => {
      const { s, j, T, F } = c;
      shirt(c, 0.47, { folds: 13, amp: 0.013, blouse: 0.02 });
      sleeve(c, 1, 0.62, 0.07, 0.085, { amp: 0.014 });
      sleeve(c, -1, 0.62, 0.07, 0.085, { amp: 0.014 });
      // hem cut into a deep fringe
      strips(c, kilt(c, 0.63, { folds: 12, amp: 0.017, flare: 0.03, seed: 5 }), 25, 0.135, 0.05, { jag: 0.35, up: 0.05, t: 0.03, out: 0 });
      // embroidered border
      for (const y of [-0.17, -0.22]) for (let i = -5; i < 5; i++) s.limb(F(i * 0.036, y - (i & 1) * 0.022, 0.001), F((i + 1) * 0.036, y - (~i & 1) * 0.022, 0.001), 0.006, 0.006, { k: 0.003 });
      belt(c, 0.032, 0.14);
      c.p(() => {
        s.slab(F(0, 0.14, 0.004), [0.085, 0.05, 0.018], 0.01, { k: 0.002 });
        for (const sx of [-1, 1]) s.ball(F(sx * 0.024, 0.14, 0.014), 0.011, { k: 0.003 });
      });
      // cloak held by two brooches: over the right arm, behind him to the ground
      drape(s, [
        [T(-0.05, 0.53, 0.09), T(-0.1, 0.565, 0.04), T(-0.08, 0.58, -0.05), T(0, 0.58, -0.085), T(0.09, 0.575, -0.05), T(0.14, 0.55, 0.03), T(0.12, 0.52, 0.09)],
        [T(-0.1, 0.44, 0.135), T(-0.22, 0.49, 0.1), T(-0.25, 0.5, -0.05), T(0, 0.48, -0.14), T(0.22, 0.5, -0.05), T(0.24, 0.47, 0.06), T(0.17, 0.46, 0.115)],
        [T(-0.2, 0.36, 0.15), T(-0.32, 0.37, 0.11), T(-0.34, 0.38, -0.05), T(0, 0.35, -0.17), T(0.27, 0.36, -0.09), T(0.3, 0.38, 0.03), T(0.26, 0.4, 0.08)],
        [T(-0.29, 0.28, 0.13), T(-0.37, 0.27, 0.08), T(-0.37, 0.27, -0.06), T(0, 0.2, -0.17), T(0.25, 0.22, -0.13), T(0.3, 0.28, -0.03), T(0.3, 0.33, 0.04)],
      ], { folds: 9, amp: 0.022, top: 0.4, seed: 12 });
      drape(s, [
        [T(-0.3, 0.3, 0.0), T(-0.12, 0.35, -0.15), T(0.1, 0.35, -0.15), T(0.25, 0.32, -0.08)],
        [[-0.4, 0.85, 0.02], [-0.18, 0.85, -0.18], [0.12, 0.85, -0.18], [0.33, 0.9, -0.08]],
        [[-0.45, 0.48, 0.02], [-0.2, 0.45, -0.2], [0.12, 0.45, -0.2], [0.35, 0.5, -0.08]],
        [[-0.36, 0.17, 0.05], [-0.18, 0.12, -0.15], [0.1, 0.08, -0.18], [0.33, 0.05, -0.1]],
      ], { folds: 8, amp: 0.042, seed: 6, hem: 0.03 });
      c.p(() => {
        for (const [x, y] of [[-0.095, 0.455], [0.15, 0.455]]) {
          const b = F(x, y, 0.004);
          s.drum(b, add(b, [0, 0.003, 0.02]), 0.028, { k: 0.002 });
          s.ball(add(b, [0, 0.003, 0.02]), 0.011, { k: 0.002 });
        }
        // pendant on two cords between the brooches
        for (const y of [0.42, 0.45]) s.tube([-0.09, -0.04, 0, 0.05, 0.1, 0.14].map((x) => F(x, y - 0.012 * Math.cos(x * 12), 0.003)), 0.0065, { k: 0.002 });
        s.slab(F(0.01, 0.4, 0.006), [0.036, 0.055, 0.016], 0.006, { k: 0.002 });
        // hammer: handle through the fist, big head in front
        const d = norm([-0.35, 0.3, -0.85]);
        const a = add(j.gripR, mul(d, 0.17));
        const b = add(j.gripR, mul(d, -0.2));
        s.limb(a, b, 0.019, 0.017, { k: 0.002 });
        s.ball(a, 0.022, { k: 0.003 });
        const u = norm(cross(d, [0.8, 0.5, 0]));
        // plough handle under the left hand
        const g = j.gripL;
        const pts = spline([add(g, mul(norm([0.3, 0.92, -0.2]), 0.065)), g, add(g, [-0.05, -0.15, -0.01]), [0.42, 0.6, -0.01], [0.25, 0.16, -0.06]] as V3[], 4);
        for (let i = 0; i + 1 < pts.length; i++) s.limb(pts[i], pts[i + 1], 0.029, 0.029, { k: 0.004, squash: [[0, 0.1, 1], 0.75] });
        // head: a waisted block drawn out to an edge at both ends
        const v = cross(d, u);
        for (const e of [-1, 1]) s.sheet([[add(b, mul(v, -0.026)), add(b, mul(v, 0.026))], [add(b, add(mul(u, e * 0.05), mul(v, -0.036))), add(b, add(mul(u, e * 0.05), mul(v, 0.036)))], [add(b, add(mul(u, e * 0.105), mul(v, -0.02))), add(b, add(mul(u, e * 0.105), mul(v, 0.02)))]], 0.045, { k: 0.002 });
        s.slab(b, [0.05, 0.1, 0.066], 0.01, { k: 0.004, basis: [d, u, v] });
      });
      for (const sg of [1, -1] as const) {
        boot(c, sg, 0.42, 0.048, 0.058, 0.011);
        wraps(c, sg, 5, 0.06, 0.36, 0.05);
      }
    },
    (s) => {
      // wooden plough: the inner handle hooked at its end, rungs between the handles, post, sole beam and egg-shaped share
      const pts = spline([[0.43, 0.985, 0.045], [0.4, 0.975, 0.035], [0.375, 0.9, 0.02], [0.32, 0.6, -0.03], [0.24, 0.12, -0.07]] as V3[], 4);
      for (let i = 0; i + 1 < pts.length; i++) bar(s, pts[i], add(pts[i + 1], mul(norm(sub(pts[i + 1], pts[i])), 0.008)), 0.05, 0.036, [1, 0, 0.1]);
      for (const [y, x] of [[0.87, 0.37], [0.63, 0.33]]) bar(s, [x - 0.045, y, 0.025], [x + 0.115, y + 0.02, 0.03], 0.026, 0.05, [0, 1, 0]);
      bar(s, [0.17, -0.02, 0.0], [0.19, 0.3, -0.03], 0.13, 0.09, [1, 0, 0]);
      bar(s, [-0.08, 0.17, -0.04], [0.24, 0.29, 0.02], 0.07, 0.07, [0, 1, 0]);
      for (const [x, y] of [[0.0, 0.2], [0.17, 0.265]]) s.ball([x, y, 0.02 + x * 0.15], 0.013, { k: 0.002 });
      s.ell([0.38, 0.21, -0.03], [0.15, 0.078, 0.07], { k: 0.01, rz: -14 });
      crag(s, [-0.4, 0.1, 0.02], [0.13, 0.17, 0.12], { n: 5, seed: 6 });
    }),

  fig(6, 'Fränkischer Graf', -358.29, 42.95, 'Edmund von Hellmer',
    'Frankish count in a nasal helmet over a mail hood, short-bearded, his right hand on a long sword planted beside his foot and his left on the top of a tall kite shield.',
    {
      dress: 'nude', girth: 1.06, muscle: 0.6, hair: 'none', age: 0.5, head: { yaw: -10, pitch: 1 }, neck: 0.015, traits: { jaw: 1.08, long: 0.98, frown: 1, smile: -1, lips: 0.85, hollow: 0.1 },
      pelvis: [-0.03, 0.95, 0], side: -3,
      footR: [-0.09, 0.07, 0.0], footL: [0.18, 0.07, 0.13], kneeL: [0.35, 0, 1], toes: 20,
      handR: [-0.29, 1.08, 0.17], elbowR: [-1, -0.5, -0.5], holdR: [0.05, 1, -0.05],
      handL: [0.33, 0.97, 0.13], elbowL: [1, -0.3, -0.5], palmL: { palm: [0, -1, 0.2], dir: [0.1, -0.3, 0.9], curl: 0.9 },
    },
    (c) => {
      const { s, j, T, F, H } = c;
      // conical helmet with nose guard over the mail hood
      c.f(() => {
        s.limb(H(0, 0.04, -0.016), H(0, 0.125, -0.02), 0.091, 0.048, { k: 0.02, squash: [sub(H(0, 0, 1), H(0, 0, 0)), 1.17] });
        s.ball(H(0, -1.47, -0.01), 1.5, { k: 0.002, cut: true });
        // close beard on the chin
        for (let i = 0; i < 14; i++) s.ell(H(((i % 5) - 2) * 0.0115, -0.092 - Math.floor(i / 5) * 0.0105, 0.083 - Math.floor(i / 5) * 0.006 - Math.abs((i % 5) - 2) * 0.004), [0.0075, 0.0095, 0.004], { k: 0.005 });
        s.tube([...hoop([0, 0, 0], 0.09, 0.106, 0, 360, 22), [0, 0, 0.106] as V3].map((q) => H(q[0], 0.034, q[2] - 0.015)), 0.0115, { k: 0.003 });
        s.tube(spline([H(0, 0.145, 0.03), H(0, 0.09, 0.082), H(0, 0.036, 0.097)], 3), 0.0085, { k: 0.003 });
        for (const sx of [-1, 1]) s.tube(spline([H(sx * 0.02, 0.055, 0.093), H(sx * 0.03, 0.09, 0.076), H(sx * 0.012, 0.11, 0.07)], 3), 0.005, { k: 0.002 });
        bar(s, H(0, 0.05, 0.1), H(0, -0.03, 0.123), 0.024, 0.014, sub(H(1, 0, 0), H(0, 0, 0)));
        // mail: cheeks, throat, shoulders
        for (const sx of [-1, 1]) s.limb(H(sx * 0.07, 0.03, -0.01), H(sx * 0.05, -0.075, 0.012), 0.022, 0.028, { k: 0.012, bump: { size: 0.015, amp: 0.0022 } });
        s.limb(H(0, 0.0, -0.05), H(0, -0.09, -0.02), 0.078, 0.07, { k: 0.012, bump: { size: 0.015, amp: 0.0022 } });
        s.limb(H(0, -0.09, -0.02), add(j.neck, [0, -0.03, 0]), 0.07, 0.12, { k: 0.012, bump: { size: 0.015, amp: 0.0022 } });
      });
      shirt(c, 0.5, { folds: 13, amp: 0.013, blouse: 0.03 });
      kilt(c, 0.5, { folds: 12, amp: 0.024, flare: 0.045, top: 0.3, seed: 3 });
      belt(c, 0.02, 0.15);
      // broad sword belt slung to the left hip
      s.tube(spline([F(-0.15, 0.16, 0.004), F(-0.06, 0.12, 0.012), F(0.03, 0.06, 0.014), F(0.1, 0.05, 0.012), T(0.17, 0.07, 0.08)], 3), 0.021, { k: 0.004 });
      s.slab(F(0.05, 0.055, 0.02), [0.07, 0.05, 0.02], 0.01, { k: 0.003, rz: -15 });
      for (const sg of [1, -1] as const) {
        sleeve(c, sg, 0.72, 0.072, 0.088, { amp: 0.014 });
      }
      c.p(() => {
        for (const sg of [1, -1] as const) {
          mail(c, onArm(j, sg, 0.75), onArm(j, sg, 1), 0.053, 0.05);
          mail(c, onArm(j, sg, 1), onArm(j, sg, 1.9), 0.052, 0.038);
          const [K, A] = leg(j, sg);
          const P = lerp(j.pelvis, K, 0.35);
          mail(c, lerp(P, K, 0.3), K, 0.078, 0.062);
          mail(c, K, lerp(K, A, 0.32), 0.058, 0.062);
          mail(c, lerp(K, A, 0.32), A, 0.062, 0.043);
          s.ring(lerp(K, A, 0.1), 0.066, 0.012, norm(sub(K, A)), { k: 0.004 });
        }
      });
      // cloak pinned on the right shoulder: across the breast to the left wrist, its scalloped edge running down the front
      const g = j.gripL;
      const cape = drape(s, [
        [T(-0.13, 0.55, 0.05), T(0.0, 0.55, 0.09), T(0.1, 0.57, 0.03), T(0.02, 0.585, -0.075), T(-0.12, 0.56, -0.05)],
        [T(-0.135, 0.51, 0.1), T(0.04, 0.46, 0.14), T(0.22, 0.52, 0.06), T(0.08, 0.53, -0.12), T(-0.18, 0.51, -0.08)],
        [T(-0.115, 0.44, 0.13), T(0.06, 0.36, 0.165), T(0.29, 0.42, 0.09), T(0.18, 0.4, -0.13), T(-0.24, 0.4, -0.1)],
        [T(-0.09, 0.37, 0.15), T(0.09, 0.24, 0.175), T(0.32, 0.25, 0.12), T(0.24, 0.24, -0.1), T(-0.29, 0.25, -0.12)],
        [T(-0.07, 0.31, 0.155), T(0.13, 0.15, 0.17), add(g, [0.03, 0.05, 0.0]), T(0.3, 0.05, -0.08), T(-0.31, 0.12, -0.12)],
      ], { folds: 6, amp: 0.034, top: 0.5, seed: 14, drift: 1.2, clear: 0.01 });
      crease(c, [[-0.08, 0.5], [0.03, 0.47], [0.16, 0.45], [0.25, 0.42]], 0.021);
      crease(c, [[-0.09, 0.46], [0.02, 0.41], [0.15, 0.35], [0.26, 0.29]], 0.024);
      crease(c, [[-0.09, 0.42], [0.0, 0.35], [0.11, 0.28], [0.24, 0.18]], 0.022);
      crease(c, [[-0.08, 0.38], [0.02, 0.29], [0.13, 0.2]], 0.018);
      const last = cape.length - 1;
      const half = Math.round(cape[0].length * 0.5);
      c.p(() => lobes(s, [...cape.slice(last >> 1).map((q) => q[0]), ...cape[last].slice(1, half)], [...cape.slice(last >> 1).map((q) => q[3]), ...cape[last - 3].slice(1, half)], 0.044));
      // hanging from the left wrist beside the shield
      const tail = drape(s, [
        [add(g, [0.0, 0.03, -0.05]), add(g, [0.06, 0.05, -0.02]), add(g, [0.1, 0.02, -0.06])],
        [add(g, [0.05, -0.17, 0.02]), add(g, [0.12, -0.12, 0.04]), add(g, [0.17, -0.15, -0.04])],
        [add(g, [0.05, -0.45, 0.02]), add(g, [0.12, -0.42, 0.05]), add(g, [0.17, -0.38, -0.03])],
      ], { folds: 4, amp: 0.026, top: 0.4, seed: 3, hem: 0.04 });
      const tl = tail.length - 1;
      c.p(() => lobes(s, [...tail.slice(2).map((q) => q[0]), ...tail[tl].slice(1)], [...tail.slice(2).map((q) => q[3]), ...tail[tl - 2].slice(1)], 0.038));
      drape(s, [
        [T(-0.2, 0.52, -0.02), T(-0.08, 0.54, -0.1), T(0.1, 0.54, -0.1), T(0.24, 0.45, -0.03)],
        [[-0.42, 1.1, 0.0], [-0.16, 1.05, -0.18], [0.12, 1.05, -0.18], [0.36, 1.0, -0.06]],
        [[-0.44, 0.62, 0.02], [-0.18, 0.55, -0.2], [0.12, 0.55, -0.2], [0.4, 0.6, -0.08]],
        [[-0.38, 0.2, 0.0], [-0.16, 0.1, -0.2], [0.12, 0.06, -0.2], [0.38, 0.1, -0.1]],
      ], { folds: 8, amp: 0.04, seed: 8, hem: 0.05, top: 0.3 });
      c.p(() => {
        const b = F(-0.125, 0.52, 0.004);
        s.drum(b, add(b, [-0.004, 0.006, 0.02]), 0.032, { k: 0.002 });
        s.ring(add(b, [-0.004, 0.006, 0.02]), 0.02, 0.006, [0, 0.2, 1], { k: 0.002 });
        // long sword in its scabbard, point on the ground
        const G = j.gripR;
        const e: V3 = [-0.2, 0.01, 0.2];
        sword(s, G, sub(e, G), 0.9, [1, 0, 0.12], { w: 0.07, t: 0.03, guard: 0.13, grip: 0.24, pommel: 0.036, tip: 0.08 });
        const d = norm(sub(e, G));
        for (const [a, q] of [[0.2, 1], [0.2, -1], [0.27, 1], [0.27, -1]]) s.limb(add(add(G, mul(d, a)), [-0.036 * q, 0, 0.018]), add(add(G, mul(d, a + 0.07)), [0.036 * q, 0, 0.018]), 0.009, 0.009, { k: 0.002 });
        for (const a of [0.19, 0.35, 0.4]) s.slab(add(G, mul(d, a)), [0.08, 0.018, 0.042], 0.006, { k: 0.002 });
        // tall kite shield standing at his left, flat top under his hand
        const at = plate(s, [0.335, 0.47, 0.16], [-0.03, 1, 0], [0.12, 0, 1], (t) => 0.155 * (t < 0.35 ? 1 : Math.cos(((t - 0.35) / 0.65) * 1.5)) + 0.004, 0.93, { bulge: 0.05, t: 0.03, rim: 0.012 });
        for (const t of [0.12, 0.34, 0.56]) s.limb(at(-0.85, t + 0.13, 0.014), at(0.85, t - 0.03, 0.014), 0.007, 0.007, { k: 0.002 });
        for (const [u, t] of [[-0.6, 0.05], [0.6, 0.05], [-0.5, 0.28], [0.5, 0.42], [-0.45, 0.52], [0.3, 0.64]]) s.ball(at(u, t, 0.015), 0.014, { k: 0.002 });
      });
    },
    (s) => {
      for (let i = 0; i < 6; i++) leaf(s, [-0.3 + (i % 3) * 0.05, 0.03 + Math.floor(i / 3) * 0.09, 0.02 + (i % 2) * 0.05], [Math.sin(i * 2.4) * 0.7, 0.9, 0.35], [0, 0, 1], 0.12, 0.08);
      rocks(s, [0.4, 0.05, 0.0], [0.13, 0.09, 0.14], { n: 5, seed: 9, cell: 0.03 });
    }),

  fig(7, 'Magyare', -361.02, 48.98, 'Rudolf Weyr',
    'Magyar with long braids and a luxuriant moustache under a tall pearl-hung cap with a plume, a fur cape over his embroidered kaftan, holding a long sword across his thighs with both hands.',
    {
      dress: 'nude', girth: 1.08, muscle: 0.6, hair: 'none', beard: 'drooping', age: 0.5, head: { yaw: 36, pitch: -5 }, neck: 0.03, locks: { droop: 0.35 }, traits: { nose: 1.08, long: 1.05, hollow: 0.5, frown: 0.9, brow: 1.2 },
      footR: [-0.15, 0.07, 0.06], footL: [0.18, 0.07, 0.07], toes: 26,
      handR: [-0.27, 0.87, 0.27], elbowR: [-1, -0.4, -0.4], holdR: [1, 0.05, 0],
      handL: [0.31, 0.89, 0.27], elbowL: [1, -0.4, -0.4], holdL: [-1, -0.05, 0],
    },
    (c) => {
      const { s, j, H, T, F } = c;
      // tall felt cap, its turned-up brim hung with pearls, a jewel holding the plume
      c.f(() => {
        s.limb(H(0, 0.05, -0.016), H(-0.004, 0.205, -0.045), 0.092, 0.062, { k: 0.02 });
        s.ball(H(0, -1.45, -0.01), 1.5, { k: 0.002, cut: true });
        s.ball(H(0, 1.722, -0.35), 1.5, { k: 0.022, cut: true });
        const band = (y: number, r: number, w: number) => s.tube([...hoop([0, 0, 0], r, r * 1.14, 0, 360, 22), [0, 0, r * 1.14] as V3].map((q) => H(q[0], y, q[2] - 0.015)), w, { k: 0.003 });
        // turned-up brim, highest at the jewel
        s.sheet([[0.04, 0.0915], [0.056, 0.0945], [0.07, 0.0905]].map(([y, q]) => Array.from({ length: 25 }, (_, i): V3 => {
          const a = (i / 24) * Math.PI * 2;
          return H(Math.sin(a) * q, y + (y - 0.04) * 0.55 * Math.max(0, Math.cos(a)), Math.cos(a) * q * 1.14 - 0.015);
        })), 0.014, { k: 0.003 });
        band(0.045, 0.094, 0.011);
        for (const [y, sag] of [[0.12, 0.03], [0.1, 0.05]]) for (let i = 0; i < 17; i++) {
          const a = -2.9 + i * 0.17;
          s.ball(H(Math.sin(a) * 0.1015, y - sag * Math.sin((i / 16) * 3.14), Math.cos(a) * 0.113 - 0.016), 0.0095, { k: 0.001 });
        }
        s.ell(H(0.02, 0.13, 0.088), [0.028, 0.04, 0.014], { k: 0.003 });
        s.ball(H(0.02, 0.132, 0.1), 0.014, { k: 0.002 });
        // broad feather, its tip curling over to the front
        const X = norm(sub(H(1, 0, 0), H(0, 0, 0)));
        const q = spline([H(0.02, 0.14, 0.085), H(0.022, 0.22, 0.06), H(0.026, 0.3, 0.055), H(0.032, 0.34, 0.085), H(0.036, 0.325, 0.125)], 4);
        s.sheet([-1, -0.5, 0, 0.5, 1].map((e) => q.map((v, i) => add(v, add(mul(X, e * (0.014 + 0.026 * Math.sin((i / 16) * 2.5))), mul(sub(H(0, 0, 1), H(0, 0, 0)), Math.abs(e) * 0.012))))), 0.013, { k: 0.002 });
        s.tube(q, q.map((_, i) => 0.011 - i * 0.0003), { k: 0.002 });
        for (const e of [-1, 1]) s.tube(spline([H(0.02 + e * 0.012, 0.15, 0.08), H(0.02 + e * 0.035, 0.2, 0.06), H(0.02 + e * 0.052, 0.225, 0.075)], 3), 0.011, { k: 0.003 });
        // hair drawn into braids
        s.ell(H(0, 0.01, -0.04), [0.085, 0.085, 0.082], { k: 0.01 });
      });
      c.p(() => {
        for (const sx of [-1, 1]) {
          const b = spline([H(sx * 0.082, 0.02, 0.01), H(sx * 0.098, -0.07, 0.02), sx < 0 ? T(-0.13, 0.5, 0.12) : T(0.12, 0.5, 0.12), sx < 0 ? F(-0.13, 0.4, 0.03) : F(0.13, 0.42, 0.03)], 6);
          b.forEach((p, i) => {
            const d = norm(sub(b[Math.min(b.length - 1, i + 1)], b[Math.max(0, i - 1)]));
            const q = norm(cross(d, [0, 0, 1]));
            for (const w of [-1, 1]) s.limb(add(p, mul(q, w * 0.013)), add(add(p, mul(d, 0.026)), mul(q, w * -0.004)), 0.0155, 0.011, { k: 0.0015 });
          });
        }
      });
      // kaftan to the calves, split in front, over loose trousers and boots
      shirt(c, 0.5, { folds: 13, amp: 0.014, blouse: 0.022 });
      kilt(c, 0.16, { w: 0.15, folds: 12, amp: 0.036, top: 0.3, flare: 0.1, hem: 0.02, seed: 9, fwd: 0.02 });
      for (const y of [-0.62, -0.72]) s.tube(girdle(c, y, 0.0, 30), 0.0105, { k: 0.006 });
      for (const sx of [-1, 1]) {
        s.tube([-0.08, -0.25, -0.42, -0.6].map((y) => F(sx * 0.05 - 0.012, y, 0)), 0.0105, { k: 0.006 });
        for (const y of [-0.2, -0.33, -0.46]) {
          const p = F(sx * 0.115, y, -0.004);
          s.ell(p, [0.036, 0.042, 0.016], { k: 0.004 });
          s.ell(add(p, [0, 0, 0.014]), [0.016, 0.02, 0.012], { k: 0.002 });
        }
      }
      s.tube([-0.03, -0.2, -0.35, -0.5, -0.65, -0.78].map((y) => F(-0.012, y, 0.002)), 0.012, { k: 0.012, cut: true });
      for (const sg of [1, -1] as const) sleeve(c, sg, 1.08, 0.075, 0.118, { amp: 0.024, folds: 8 });
      // sash in soft rolls
      for (const [y, r, d] of [[0.16, 0.022, 0.004], [0.1, 0.022, 0.0], [0.13, 0.025, -0.008]]) s.tube(girdle(c, (a) => y + 0.007 * Math.sin(a * 0.12), d), r, { k: 0.006, folds: { n: 3, amp: 0.003, twist: 1 } });
      // fur cape on the shoulders with a shaggy edge
      const ring = (y: number, rx: number, rz: number, v: number) => hoop([0, 0, 0], rx, rz, 25, 335, 10).map((q) => T(q[0], y - v * Math.max(0, q[2] / rz), q[2] - 0.01));
      drape(s, [ring(0.575, 0.085, 0.085, 0.02), ring(0.52, 0.18, 0.13, 0.03), ring(0.4, 0.27, 0.19, 0.0)], { folds: 9, amp: 0.02, seed: 2, hem: 0.03 });
      const fe = ring(0.4, 0.28, 0.2, 0.0);
      for (let i = 0; i < 26; i++) {
        const p = lerp(fe[Math.floor((i / 26) * 10)], fe[Math.floor((i / 26) * 10) + 1], (i / 2.6) % 1);
        s.limb(add(p, [0, 0.03, 0]), add(p, [p[0] * 0.06, -0.045 - (i % 3) * 0.012, p[2] * 0.06]), 0.024, 0.008, { k: 0.012 });
      }
      c.p(() => {
        // spiral brooches standing out as cones
        for (const sx of [-1, 1]) {
          const b = F(sx * 0.125, sx > 0 ? 0.4 : 0.3, -0.005);
          const n = norm([sx * 0.25, 0.1, 1]);
          for (let i = 0; i < 3; i++) s.ring(add(b, mul(n, i * 0.024)), 0.05 - i * 0.016, 0.0125, n, { k: 0.002 });
          s.limb(b, add(b, mul(n, 0.075)), 0.04, 0.012, { k: 0.002 });
        }
        // baldric, dagger and powder horn at the waist
        s.tube(spline([F(-0.12, 0.42, 0.004), F(-0.02, 0.34, 0.006), F(0.08, 0.22, 0.008), F(0.14, 0.13, 0.02)], 3), 0.0115, { k: 0.002 });
        for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) s.ball(F(sx * 0.03, 0.44 - i * 0.05, 0.002), 0.01, { k: 0.002 });
        const a = F(-0.02, 0.25, 0.022);
        const e = F(0.12, 0.08, 0.05);
        s.limb(a, lerp(a, e, 0.45), 0.019, 0.016, { k: 0.002 });
        s.limb(add(lerp(a, e, 0.45), [-0.03, -0.03, 0]), add(lerp(a, e, 0.45), [0.03, 0.03, 0]), 0.012, 0.012, { k: 0.002 });
        s.tube(spline([lerp(a, e, 0.5), e, F(0.19, 0.03, 0.05)], 3), [0.024, 0.026, 0.028, 0.028, 0.026, 0.024, 0.02], { k: 0.002 });
        // long sword held level in both hands
        const [R, L] = [j.gripR, j.gripL];
        const d = norm(sub(R, L));
        s.ball(add(L, mul(d, -0.13)), 0.034, { k: 0.003 });
        s.ball(add(L, mul(d, -0.09)), 0.02, { k: 0.003 });
        s.limb(add(L, mul(d, -0.09)), add(L, mul(d, 0.09)), 0.02, 0.02, { k: 0.002 });
        bar(s, add(L, mul(d, 0.08)), add(L, mul(d, 0.2)), 0.052, 0.034, [0, 1, 0]);
        bar(s, add(L, mul(d, 0.19)), add(R, mul(d, 0.17)), 0.036, 0.024, [0, 1, 0], 0.03);
        s.tube(spline([add(L, mul(d, 0.13)), add(L, add(mul(d, 0.16), [0, -0.06, 0.02])), add(L, add(mul(d, 0.12), [0, -0.1, 0.02]))], 3), 0.012, { k: 0.002 });
        // axe behind the left hand
        s.slab(add(L, [0.05, -0.1, -0.09]), [0.13, 0.09, 0.036], 0.012, { k: 0.003, rz: 12 });
        s.slab(add(L, [0.1, -0.1, -0.09]), [0.03, 0.14, 0.036], 0.01, { k: 0.003, rz: 12 });
        // quiver end behind the right hand
        s.ell(add(R, [0.02, -0.14, -0.13]), [0.05, 0.11, 0.03], { k: 0.004, rz: 12 });
      });
      for (const sg of [1, -1] as const) boot(c, sg, 0.55, 0.052, 0.07, 0);
    }),

  fig(8, 'Kreuzfahrer', -364.23, 54.76, 'Viktor Tilgner',
    'Crusader in mail and a round helmet, his kite shield slung on his back, striding forward and looking up as he draws his sword from the scabbard at his left hip.',
    {
      dress: 'nude', girth: 1.05, muscle: 0.6, hair: 'none', age: 0.15, head: { yaw: -16, pitch: -8 }, twist: 8, neck: 0.01, traits: { jaw: 1.1, brow: 1.0, frown: 0.7, smile: -0.9, lips: 1.15, hollow: -0.2, eyes: 1.12 },
      pelvis: [0.02, 0.93, 0], side: 3,
      footR: [-0.17, 0.07, 0.26], kneeR: [-0.25, 0.15, 1], footL: [0.1, 0.07, -0.1], toes: 16,
      handR: [0.1, 1.2, 0.27], elbowR: [-1, 0.1, -0.1], holdR: [0.55, -0.78, 0.0],
      handL: [0.26, 0.93, 0.2], elbowL: [1, -0.1, -0.5], holdL: [-0.42, 0.88, 0.1],
    },
    (c) => {
      const { s, j, H, T, F } = c;
      const M = { bump: { size: 0.025, amp: 0.0032, wave: true } };
      // round studded helmet over the mail hood that covers cheeks, chin and throat
      c.f(() => {
        s.ell(H(0, 0.052, -0.016), [0.09, 0.09, 0.107], { k: 0.004 });
        s.ball(H(0, -1.45, 0.0), 1.5, { k: 0.002, cut: true });
        s.tube([...hoop([0, 0, 0], 0.089, 0.106, 0, 360, 22), [0, 0, 0.106] as V3].map((q) => H(q[0], 0.05, q[2] - 0.016)), 0.0075, { k: 0.003 });
        for (const [h, n, o] of [[0.022, 14, 0], [0.055, 11, 0.3], [0.078, 6, 0]]) for (let i = 0; i < n; i++) {
          const a = o + (i / n) * 6.2832;
          const q = Math.sqrt(1 - (h / 0.09) ** 2);
          s.ball(H(Math.sin(a) * 0.09 * q, 0.052 + h, Math.cos(a) * 0.107 * q - 0.016), 0.0085, { k: 0.002 });
        }
        s.limb(H(0, 0.135, -0.016), H(0, 0.162, -0.018), 0.021, 0.006, { k: 0.008 });
        for (const sx of [-1, 1]) s.limb(H(sx * 0.055, 0.03, -0.012), H(sx * 0.046, -0.08, 0.008), 0.039, 0.042, { k: 0.012, ...M });
        s.limb(H(-0.022, -0.118, 0.04), H(0.022, -0.118, 0.04), 0.029, 0.029, { k: 0.02 });
        for (const sx of [-1, 1]) s.tube(spline([H(sx * 0.07, 0.045, 0.045), H(sx * 0.071, -0.02, 0.045), H(sx * 0.054, -0.085, 0.058), H(sx * 0.02, -0.112, 0.073), H(0, -0.114, 0.075)], 3), 0.0085, { k: 0.003 });
        s.limb(H(0, 0.0, -0.045), H(0, -0.1, -0.015), 0.078, 0.07, { k: 0.012, ...M });
        s.limb(H(0, -0.1, -0.012), add(j.neck, [0, -0.03, 0]), 0.071, 0.12, { k: 0.012, ...M });
      });
      shirt(c, 0.5, { folds: 13, amp: 0.016, blouse: 0.028 });
      crease(c, [[-0.13, 0.47], [-0.08, 0.36], [-0.02, 0.26], [0.0, 0.18]], 0.018);
      crease(c, [[-0.05, 0.46], [-0.02, 0.36], [0.02, 0.27], [0.03, 0.17]], 0.016);
      crease(c, [[0.05, 0.48], [0.05, 0.37], [0.06, 0.26], [0.05, 0.17]], 0.018);
      crease(c, [[0.14, 0.45], [0.12, 0.34], [0.1, 0.24], [0.08, 0.17]], 0.016);
      // surcoat split over the advancing right leg
      drape(s, [
        [T(-0.12, 0.13, 0.08), T(-0.14, 0.13, -0.03), T(0, 0.13, -0.13), T(0.14, 0.13, -0.02), T(0.09, 0.13, 0.11), T(-0.05, 0.13, 0.13)],
        [T(-0.17, 0.0, 0.1), T(-0.21, 0.0, -0.05), T(0, 0.0, -0.19), T(0.2, 0.0, -0.03), T(0.14, 0.0, 0.14), T(-0.06, -0.02, 0.18)],
        [[-0.23, 0.6, 0.12], [-0.27, 0.55, -0.05], [0, 0.5, -0.27], [0.27, 0.5, -0.03], [0.19, 0.5, 0.18], [-0.02, 0.62, 0.22]],
        [[-0.3, 0.32, 0.1], [-0.3, 0.2, -0.1], [0, 0.12, -0.32], [0.33, 0.14, -0.04], [0.22, 0.14, 0.2], [0.03, 0.18, 0.18]],
      ], { folds: 11, amp: 0.036, top: 0.35, seed: 7, hem: 0.02 });
      belt(c, 0.043, 0.14);
      c.p(() => {
        for (const y of [0.176, 0.104]) s.tube(girdle(c, y, 0.003), 0.007, { k: 0.002 });
        for (const p of girdle(c, 0.14, 0.004, 9, -75, 75)) s.ball(p, 0.014, { k: 0.002 });
        // second belt hanging slack, its end turned down over the slit
        const b: V3[] = [F(-0.15, 0.09, 0.01), F(-0.1, 0.02, 0.022), F(-0.02, -0.045, 0.024), F(0.07, -0.05, 0.026), T(0.17, 0.02, 0.18)];
        ribbon(s, b, 0.022, [0, 0.25, 1], 0.018);
        ribbon(s, [F(-0.12, 0.08, 0.018), F(-0.115, -0.02, 0.03), F(-0.085, -0.11, 0.03), F(-0.1, -0.19, 0.026)], 0.02, [-0.2, 0, 1], 0.018);
        for (const sg of [1, -1] as const) {
          mail(c, onArm(j, sg, 0.12), onArm(j, sg, 1), 0.068, 0.056);
          mail(c, onArm(j, sg, 1), onArm(j, sg, 1.92), 0.056, 0.039);
          const [K, A] = leg(j, sg);
          const P = add(j.pelvis, [sg * 0.1, -0.06, 0]);
          mail(c, lerp(P, K, 0.15), K, 0.112, 0.068);
          mail(c, K, lerp(K, A, 0.3), 0.065, 0.069);
          mail(c, lerp(K, A, 0.3), A, 0.069, 0.047);
          const d: V3 = [sg * 0.27, 0, 0.96];
          mail(c, add(A, [0, -0.02, 0]), add(A, add(mul(d, 0.13), [0, -0.035, 0])), 0.045, 0.034);
        }
        // sword half drawn from the scabbard that the left hand steadies
        const e: V3 = [0.46, 0.27, 0.06];
        const m = lerp(j.gripR, j.gripL, 0.42);
        const d = norm(sub(m, j.gripR));
        s.ball(add(j.gripR, mul(d, -0.085)), 0.028, { k: 0.003 });
        s.limb(add(j.gripR, mul(d, -0.07)), add(j.gripR, mul(d, 0.06)), 0.018, 0.018, { k: 0.002 });
        const q = norm([0.75, 0.55, 0.1]);
        s.limb(add(add(j.gripR, mul(d, 0.066)), mul(q, -0.1)), add(add(j.gripR, mul(d, 0.066)), mul(q, 0.1)), 0.013, 0.013, { k: 0.003 });
        bar(s, add(j.gripR, mul(d, 0.06)), m, 0.05, 0.024, q);
        bar(s, m, j.gripL, 0.062, 0.036, q);
        bar(s, j.gripL, e, 0.058, 0.036, q, 0.04);
        for (const t of [0.02, 0.35, 0.65, 0.9]) s.slab(lerp(m, e, t), [0.072, 0.026, 0.046], 0.008, { k: 0.002, basis: [q, norm(sub(e, m)), cross(q, norm(sub(e, m)))] });
      });
      // cloak thrown back from the right shoulder, streaming to his right
      drape(s, [
        [T(-0.06, 0.55, 0.06), T(-0.12, 0.57, 0.0), T(-0.06, 0.58, -0.08), T(0.08, 0.57, -0.08)],
        [T(-0.25, 0.46, 0.07), T(-0.3, 0.47, -0.05), T(-0.15, 0.42, -0.17), T(0.12, 0.42, -0.17)],
        [[-0.45, 1.24, 0.03], [-0.44, 1.2, -0.08], [-0.2, 1.1, -0.17], [0.14, 1.1, -0.17]],
        [[-0.36, 1.0, 0.0], [-0.43, 0.97, -0.08], [-0.2, 0.88, -0.17], [0.14, 0.85, -0.17]],
      ], { folds: 7, amp: 0.046, seed: 5, top: 0.35, hem: 0.07, drift: 2.2 });
      // kite shield slung aslant across the back
      c.p(() => {
        const at = plate(s, [-0.07, 1.02, -0.19], [0.66, 0.75, 0], [0, 0, 1], (t) => (t < 0.22 ? 0.05 + 0.75 * t : t < 0.8 ? 0.215 : 0.215 - (t - 0.8) * 0.5), 1.08, { bulge: 0.05, t: 0.032, rim: 0.013 });
        for (let i = 0; i < 9; i++) for (const u of [-0.84, 0.84]) s.ball(at(u, 0.06 + i * 0.11, 0.018), 0.0135, { k: 0.002 });
        for (const u of [-0.45, 0, 0.45]) s.ball(at(u, 0.96, 0.018), 0.0135, { k: 0.002 });
      });
    },
    (s) => {
      // broad leaves arching out beside his right foot
      s.detail(() => {
        for (const [x, y, z, dx, dy, dz, L, w, q] of [[-0.3, 0.06, -0.08, -0.5, 1, 0.05, 0.42, 0.12, 1.5], [-0.27, 0.06, -0.1, -0.2, 1, 0, 0.4, 0.12, 1.3], [-0.31, 0.03, 0.0, -0.75, 0.75, 0.3, 0.34, 0.12, 1.9], [-0.29, 0.02, 0.05, -0.7, 0.6, 0.6, 0.27, 0.1, 1.9], [-0.3, 0.0, 0.08, -0.9, 0.2, 0.6, 0.22, 0.09, 1.1], [-0.22, 0.02, 0.0, 0.15, 0.9, 0.3, 0.2, 0.09, 1]])
          leaf(s, [x, y, z], [dx, dy, dz], [dx, 0.9, dz * 0.5 + 0.35], L, w, q);
      }, PC, 0.7);
      crag(s, [0.3, 0.07, -0.08], [0.19, 0.15, 0.13], { n: 5, seed: 12 });
    }),

  fig(9, 'Seefahrer', -367.9, 60.27, 'Josef Valentin Kassin',
    'Young seafarer, bareheaded with wind-blown hair, in an open shirt with full sleeves, gazing into the distance, his left foot on the crown of an anchor whose shank he grips.',
    {
      dress: 'nude', girth: 1.02, muscle: 0.6, hair: 'wavy', age: 0, head: { yaw: 24, pitch: -10, tilt: -4 }, side: -3, neck: 0.03, locks: { fringe: true }, traits: { jaw: 1.02, lips: 1.15, long: 1.04, frown: 0.25, smile: -0.2, hollow: 0.35 },
      pelvis: [-0.02, 0.95, 0],
      footR: [-0.1, 0.07, -0.02], footL: [0.23, 0.08, 0.18], kneeL: [0.35, 0.1, 1], toes: 16,
      handR: [-0.27, 0.93, 0.15], elbowR: [-1, 0.1, -0.4], palmR: { palm: [0.8, -0.2, 0.3], dir: [0.15, -1, 0.15], curl: 0.45, spread: 0.3 },
      handL: [0.32, 1.17, 0.2], elbowL: [1, -0.5, -0.4], holdL: [0.0, 1, -0.03], gripRadius: 0.03,
    },
    (c) => {
      const { s, j, H, T, F } = c;
      // wind in the hair: locks standing off at crown and temples
      c.f(() => {
        for (let i = 0; i < 46; i++) {
          const a = i * 2.4;
          const q = Math.sqrt((i + 0.5) / 46) * 0.93;
          const at = (dx: number, dz: number, l: number) => {
            const u = norm([Math.sin(a) * q + dx, Math.sqrt(1 - q * q) + 0.12, Math.cos(a) * q * 0.95 + dz]);
            return H(u[0] * (0.076 + l), 0.035 + u[1] * (0.089 + l), -0.018 + u[2] * (0.095 + l));
          };
          const t = 0.3 * Math.sin(i * 1.9);
          s.tube(spline([at(0, 0, 0.004), at(-0.15, t * 0.5, 0.017), at(-0.35, t, 0.018), at(-0.52, t * 0.4, 0.01 + 0.012 * (i % 2))], 3), [0.011, 0.0125, 0.013, 0.013, 0.0125, 0.012, 0.011, 0.009, 0.007, 0.005], { k: 0.0025 });
        }
        for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) {
          const y = 0.045 - (i % 4) * 0.03;
          const z = -0.005 - Math.floor(i / 2) * 0.026;
          s.tube(spline([H(sx * 0.076, y + 0.02, z), H(sx * 0.096, y + 0.004, z - 0.006), H(sx * 0.104, y - 0.02, z + 0.008), H(sx * 0.09, y - 0.034, z + 0.012)], 3), [0.011, 0.0125, 0.013, 0.013, 0.012, 0.012, 0.011, 0.009, 0.007, 0.005], { k: 0.003 });
        }
      });
      // open shirt, turned back at the throat, bloused over the sash
      shirt(c, 0.4, { folds: 11, amp: 0.02, blouse: 0.045, waist: 0.145, w: 0.195, fall: 0.8 });
      for (const sx of [-1, 1]) {
        s.sheet([[T(sx * 0.082, 0.57, 0.02), T(sx * 0.118, 0.555, 0.03)], [T(sx * 0.062, 0.51, 0.095), T(sx * 0.115, 0.485, 0.112)], [F(sx * 0.03, 0.44, 0.012), F(sx * 0.075, 0.435, 0.014)], [F(sx * 0.006, 0.385, 0.01), F(sx * 0.016, 0.38, 0.01)]], 0.014, { k: 0.01 });
      }
      crease(c, [[-0.15, 0.4], [-0.1, 0.3], [-0.04, 0.2]], 0.018);
      crease(c, [[-0.06, 0.38], [-0.03, 0.28], [0.0, 0.19]], 0.014);
      crease(c, [[0.14, 0.42], [0.1, 0.3], [0.04, 0.2]], 0.018);
      crease(c, [[0.17, 0.34], [0.14, 0.26], [0.1, 0.19]], 0.016);
      // very full sleeves, the right one open at the wrist, the left gathered over the raised forearm
      around(s, [onArm(j, -1, 0.02), onArm(j, -1, 0.45), add(onArm(j, -1, 0.95), [-0.02, -0.01, 0]), add(onArm(j, -1, 1.4), [-0.035, -0.02, 0]), add(onArm(j, -1, 1.75), [-0.045, -0.02, 0])], [0.078, 0.1, 0.115, 0.115, 0.095], { folds: 8, amp: 0.026, top: 0.4, seed: 5, clear: 0 });
      around(s, [onArm(j, 1, 0.02), onArm(j, 1, 0.5), add(onArm(j, 1, 1.0), [0.01, -0.02, 0]), add(onArm(j, 1, 1.35), [0.0, -0.03, 0]), onArm(j, 1, 1.8)], [0.078, 0.095, 0.1, 0.09, 0.05], { folds: 8, amp: 0.024, top: 0.4, seed: 7, clear: 0 });
      // cloth wound round the hips, blown against the legs and out to his right
      const P = (x: number, y: number, z: number): V3 => [x, y, z];
      drape(s, [
        hoop(T(0, 0.14, 0), 0.142, 0.125),
        hoop(P(-0.02, 0.92, 0.01), 0.19, 0.17),
        [P(0.06, 0.62, 0.26), P(0.2, 0.62, 0.24), P(0.27, 0.62, 0.12), P(0.27, 0.6, 0.0), P(0.18, 0.58, -0.1), P(0.06, 0.56, -0.16), P(-0.06, 0.55, -0.18), P(-0.18, 0.55, -0.15), P(-0.27, 0.56, -0.08), P(-0.29, 0.56, 0.02), P(-0.22, 0.58, 0.13), P(-0.08, 0.6, 0.2)],
        [P(0.1, 0.22, 0.27), P(0.24, 0.24, 0.27), P(0.31, 0.26, 0.17), P(0.3, 0.25, 0.02), P(0.2, 0.2, -0.12), P(0.06, 0.16, -0.18), P(-0.08, 0.15, -0.2), P(-0.2, 0.15, -0.17), P(-0.29, 0.18, -0.09), P(-0.3, 0.17, 0.02), P(-0.21, 0.19, 0.13), P(-0.05, 0.2, 0.2)],
      ], { closed: true, folds: 10, amp: 0.042, top: 0.3, thick: 0.034, hem: 0.03, seed: 17, drift: 0.8 });
      // its upper edge rolled over from the left waist down to the right hip
      roll(c, [T(0.16, 0.12, 0.03), F(0.1, 0.09, 0.012), F(-0.03, 0.02, 0.018), F(-0.13, -0.06, 0.02), T(-0.21, -0.12, 0.06), T(-0.24, -0.13, -0.02)], [0.02, 0.03, 0.034, 0.034, 0.032, 0.022], 4);
      roll(c, [T(0.17, 0.05, 0.05), F(0.12, 0.02, 0.008), F(0.03, -0.09, 0.01), F(-0.06, -0.24, 0.008), F(-0.1, -0.42, 0.004)], [0.014, 0.024, 0.026, 0.022, 0.01], 3);
      s.tube(girdle(c, 0.145, 0.004), 0.02, { k: 0.005, folds: { n: 3, amp: 0.003, twist: 1 } });
      drape(s, [
        [P(-0.2, 0.86, 0.12), P(-0.24, 0.86, 0.04), P(-0.22, 0.85, -0.06)],
        [P(-0.27, 0.68, 0.13), P(-0.31, 0.68, 0.03), P(-0.28, 0.66, -0.08)],
        [P(-0.31, 0.48, 0.16), P(-0.38, 0.47, 0.04), P(-0.34, 0.44, -0.08)],
        [P(-0.22, 0.24, 0.19), P(-0.32, 0.19, 0.08), P(-0.33, 0.16, -0.06)],
      ], { folds: 4, amp: 0.036, top: 0.4, seed: 21, hem: 0.05 });
      // cloak from the left shoulder down behind the anchor, its end curling
      drape(s, [
        [T(0.07, 0.575, 0.055), T(0.09, 0.585, -0.03), T(-0.02, 0.585, -0.08)],
        [T(0.2, 0.51, 0.06), T(0.22, 0.52, -0.05), T(0.04, 0.5, -0.14)],
        [P(0.33, 1.2, 0.02), P(0.3, 1.18, -0.12), P(0.08, 1.15, -0.18)],
        [P(0.4, 0.75, 0.02), P(0.33, 0.75, -0.13), P(0.1, 0.7, -0.2)],
        [P(0.44, 0.42, 0.04), P(0.36, 0.36, -0.12), P(0.12, 0.3, -0.21)],
      ], { folds: 6, amp: 0.04, top: 0.3, seed: 4, hem: 0.05 });
      for (const [dy, r] of [[0, 0.03], [0.06, 0.026], [-0.06, 0.028]]) roll(c, [P(0.36, 0.5 + dy, 0.09), P(0.43, 0.47 + dy, 0.12), P(0.47, 0.39 + dy, 0.09), P(0.43, 0.33 + dy, 0.05)], [0.016, r, r, 0.014], 3);
      for (const sg of [1, -1] as const) boot(c, sg, 0.3, 0.052, 0.066, 0.016);
      c.p(() => {
        // anchor: flat shank up through the left hand, rope wound round it
        const g = j.gripL;
        const a = add(g, [0, 0.13, -0.004]);
        const b: V3 = [0.35, 0.12, 0.05];
        s.limb(a, b, 0.032, 0.034, { k: 0.003, squash: [[0.3, 0, 1], 0.7] });
        s.ball(add(a, [0, 0.015, 0]), 0.034, { k: 0.006 });
        const r = Array.from({ length: 31 }, (_, i): V3 => add(lerp(add(g, [0, -0.1, 0]), b, (i / 30) * 0.92), [Math.sin(i * 0.95) * 0.04, 0, Math.cos(i * 0.95) * 0.04]));
        s.tube(r, 0.0155, { k: 0.002 });
      });
    },
    (s) => {
      // fluke rising beside the left foot, bollard wound with rope at the right
      s.tube(spline([[0.2, 0.05, 0.04], [0.35, 0.07, 0.04], [0.45, 0.12, 0.06], [0.5, 0.26, 0.08]], 3), [0.03, 0.034, 0.036, 0.036, 0.036, 0.034, 0.032, 0.028, 0.02, 0.012], { k: 0.004 });
      s.slab([0.47, 0.18, 0.07], [0.09, 0.13, 0.03], 0.01, { k: 0.004, rz: -30 });
      s.limb([-0.36, 0.0, -0.08], [-0.36, 0.6, -0.08], 0.085, 0.078, { k: 0.01 });
      s.ball([-0.36, 0.61, -0.08], 0.078, { k: 0.01 });
      for (let i = 0; i < 7; i++) s.ring([-0.35 + (i % 2) * 0.012, 0.03 + i * 0.05, -0.06], 0.125 - (i > 4 ? 0.012 : 0), 0.0265, [(i % 3 - 1) * 0.12, 1, 0.1], { k: 0.003 });
      s.tube(spline([[-0.36, 0.02, 0.08], [-0.24, 0.02, 0.14], [-0.14, 0.02, 0.18]], 3), 0.024, { k: 0.003 });
    }),

  fig(10, 'Ritter', -372.0, 65.47, 'Stefan Schwartz',
    'Late-medieval knight in fluted plate armour and a sallet with chin plate, a cloak behind him, his right hand on a long sword planted upright, his left holding a small shield with an eagle, his jousting helm at his feet.',
    {
      dress: 'nude', girth: 1.0, muscle: 0, hair: 'none', age: 0.55, head: { yaw: 16, pitch: 3, tilt: -3 }, traits: { brow: 1.2, hollow: 0.6, frown: 0.9, smile: -0.8, nose: 1.08 },
      pelvis: [0.03, 0.95, 0], side: 3,
      footL: [0.09, 0.07, -0.02], footR: [-0.21, 0.07, 0.17], kneeR: [-0.35, 0, 1], toes: 18,
      handR: [-0.43, 1.2, 0.2], elbowR: [-0.55, -0.9, -0.5], holdR: [-0.27, 0.95, -0.08],
      handL: [0.4, 0.86, 0.16], elbowL: [0.7, 0.2, -0.8], holdL: [0.85, 0.5, 0.1],
    },
    (c) => {
      const { s, j, H, T, F } = c;
      const Y = norm(sub(H(0, 1, 0), H(0, 0, 0)));
      // open sallet: a rim sweeping from over the brow down past the ears to a tail behind the neck; chin plate to the mouth
      c.f(() => {
        s.ell(H(0, 0.045, -0.018), [0.092, 0.1, 0.116], { k: 0.004 });
        s.ell(H(0, -0.02, 0.1), [0.085, 0.102, 0.1], { k: 0.003, cut: true });
        const N = 32;
        const edge = (q: number) => Array.from({ length: N + 1 }, (_, i): V3 => {
          const a = (i / N) * Math.PI * 2;
          const b = (1 - Math.cos(a)) / 2;
          const inn: V3 = [Math.sin(a) * 0.091, 0.085 - 0.12 * b ** 0.8, Math.cos(a) * 0.108 - 0.02];
          const out: V3 = [Math.sin(a) * 0.121, 0.098 - 0.25 * b ** 0.7, Math.cos(a) * 0.14 - 0.018];
          const p = lerp(inn, out, q);
          return H(p[0], p[1] + 0.012 * Math.sin(q * 3.14), p[2]);
        });
        s.sheet([edge(0), edge(0.5), edge(1)], 0.018, { k: 0.006 });
        s.tube(edge(1), 0.0125, { k: 0.003 });
        s.tube(edge(0.55), 0.007, { k: 0.003 });
        s.tube(spline([H(0, 0.09, 0.086), H(0, 0.146, 0.03), H(0, 0.145, -0.06), H(0, 0.07, -0.132)], 4), 0.012, { k: 0.005 });
        for (const sx of [-1, 1]) s.limb(H(sx * 0.07, 0.05, -0.022), H(sx * 0.056, -0.075, -0.004), 0.024, 0.03, { k: 0.006 });
        s.ell(H(0, -0.088, 0.028), [0.073, 0.047, 0.08], { k: 0.004 });
        s.tube(spline([H(-0.074, -0.03, 0.01), H(-0.05, -0.054, 0.07), H(0, -0.061, 0.099), H(0.05, -0.054, 0.07), H(0.074, -0.03, 0.01)], 4), 0.006, { k: 0.008 });
        s.limb(H(0, -0.1, 0.012), add(j.neck, [0, -0.02, 0.012]), 0.07, 0.088, { k: 0.008 });
        s.ring(add(j.neck, [0, 0.005, 0.012]), 0.09, 0.01, Y, { k: 0.004 });
      });
      const P = (a: V3, b: V3, ra: number, rb: number, k = 0.0035) => s.limb(a, b, ra, rb, { k });
      c.p(() => {
        // breastplate: deep chest over a tight waist, fluted and edged
        s.ell(T(0, 0.35, 0.02), [0.178, 0.2, 0.146], { k: 0.012 });
        s.limb(T(0, 0.27, 0.008), T(0, 0.14, 0.004), 0.142, 0.124, { k: 0.03, squash: [sub(T(0, 0, 1), T(0, 0, 0)), 0.9] });
        const lines: Array<[V3[], number]> = [];
        const fl = (pts: Array<[number, number]>, r = 0.0075) => lines.push([spline(pts.map(([x, y]) => [x, y, 0] as V3), 3).map(([x, y]) => F(x, y, 0.001)), r]);
        fl([[0, 0.5], [0, 0.38], [0, 0.26], [0, 0.16]], 0.0095);
        for (const sx of [-1, 1]) {
          // two scalloped lames running up from the ridge to the armpit, flutes fanning over them
          for (const [y, h] of [[0.33, 0.07], [0.235, 0.075]]) for (let i = 0; i < 3; i++) {
            const at = (q: number): [number, number] => [sx * (0.004 + q * 0.048), y + (h * q * q) / 9];
            fl([at(i), [at(i + 0.5)[0], at(i + 0.5)[1] - 0.014], at(i + 1)], 0.0095);
          }
          for (const [x0, y0, x1, y1] of [[0.022, 0.355, 0.036, 0.46], [0.055, 0.36, 0.085, 0.445], [0.095, 0.375, 0.13, 0.42], [0.022, 0.255, 0.03, 0.315], [0.06, 0.25, 0.085, 0.335]]) fl([[sx * x0, y0], [sx * (x0 + x1) * 0.5, (y0 + y1) / 2], [sx * x1, y1]], 0.0085);
          for (const [x0, x1] of [[0.045, 0.028], [0.09, 0.06]]) fl([[sx * x0, 0.22], [sx * (x0 + x1) * 0.5, 0.19], [sx * x1, 0.155]], 0.0085);
        }
        for (const [q, r] of lines) s.tube(q.map((p) => sub(p, T(0, 0, 0.004).map((v, i) => v - j.pelvis[i]) as V3)), r * 1.3, { k: 0.009 });
        for (const [x, y] of [[-0.07, 0.5], [-0.035, 0.475], [0, 0.462], [0.035, 0.475], [0.07, 0.5]]) s.ball(F(x, y, 0.006), 0.0125, { k: 0.002 });
        s.ball(F(0, 0.42, 0.006), 0.018, { k: 0.003 });
        // mail skirt showing below overlapping hoops and a fluted apron
        around(s, [T(0, 0.02, 0.004), T(0, -0.1, 0.006), T(0, -0.2, 0.008)], [[0.158, 0.14], [0.18, 0.165], [0.198, 0.18]], { folds: 7, amp: 0.008, seed: 4, hem: 0.012, thick: 0.026 });
        s.limb(T(0, 0.11, 0.004), T(0, -0.05, 0.004), 0.146, 0.172, { k: 0.004, squash: [[0, 0, 1], 0.87] });
        for (let i = 0; i < 5; i++) s.tube([...hoop([0, 0, 0], 0.152 + i * 0.0055, (0.152 + i * 0.0055) * 0.87, 0, 360, 24), [0, 0, (0.152 + i * 0.0055) * 0.87] as V3].map((q) => T(q[0], 0.088 - i * 0.034, q[2] + 0.004)), 0.0085, { k: 0.002 });
      });
      belt(c, 0.017, 0.128);
      c.p(() => {
        s.slab(F(0, 0.128, 0.006), [0.05, 0.045, 0.018], 0.008, { k: 0.002 });
        // apron of the fauld: arched open in front, drawn down to a point over each thigh
        const low = (a: number) => (Math.abs(a) < 25 ? -0.17 + 0.115 * Math.sqrt(1 - (a / 25) ** 2) : -0.17 - 0.022 * Math.max(0, 1 - Math.abs(Math.abs(a) - 48) / 20));
        const ap = (a: number, q: number, d = 0): V3 => {
          const r = 0.176 + 0.036 * q + d;
          return T(Math.sin((a * Math.PI) / 180) * r, 0.005 + (low(a) - 0.005) * q, Math.cos((a * Math.PI) / 180) * r * 0.9 + 0.006);
        };
        const A = Array.from({ length: 41 }, (_, i) => -120 + i * 6);
        s.sheet([0, 0.33, 0.67, 1].map((q) => A.map((a) => ap(a, q))), 0.02, { k: 0.003 });
        s.tube(A.map((a) => ap(a, 1, 0.003)), 0.0095, { k: 0.002 });
        for (let a = -99; a <= 99; a += 18) s.tube([0.05, 0.35, 0.65, 0.97].map((q) => ap(a, q, 0.009)), [0.007, 0.01, 0.0115, 0.0125], { k: 0.005 });
        for (const a of [-42, 0, 42]) {
          s.ell(ap(a, a ? 0.2 : 0.3, 0.014), [0.021, 0.024, 0.012], { k: 0.002 });
          for (const x of [-1, 0, 1]) s.ball(add(ap(a, a ? 0.2 : 0.3, 0.017), T(x * 0.013, 0.028, 0).map((v, i) => v - c.j.pelvis[i]) as V3), 0.0095, { k: 0.002 });
        }
        for (const sg of [1, -1] as const) {
          // pauldron in four lames, arm plates, elbow cop with its wing
          for (let i = 0; i < 4; i++) P(onArm(j, sg, 0.02 + i * 0.16), onArm(j, sg, 0.15 + i * 0.16), 0.082 - i * 0.008, 0.084 - i * 0.008, 0.002);
          for (let i = 0; i < 4; i++) s.ring(onArm(j, sg, 0.15 + i * 0.16), 0.082 - i * 0.008, 0.0095, norm(sub(onArm(j, sg, 1), onArm(j, sg, 0))), { k: 0.002 });
          s.ell(add(onArm(j, sg, 0.0), [-sg * 0.045, 0.028, 0.012]), [0.075, 0.045, 0.085], { k: 0.01 });
          s.tube(spline([T(sg * 0.1, 0.53, 0.075), T(sg * 0.13, 0.47, 0.1), T(sg * 0.17, 0.41, 0.09)], 3), 0.011, { k: 0.003 });
          P(onArm(j, sg, 0.6), onArm(j, sg, 0.95), 0.057, 0.053);
          s.ring(onArm(j, sg, 0.8), 0.054, 0.0085, norm(sub(onArm(j, sg, 1), onArm(j, sg, 0))), { k: 0.002 });
          const E = onArm(j, sg, 1);
          s.ball(E, 0.061, { k: 0.003 });
          s.ring(E, 0.058, 0.012, norm(sub(onArm(j, sg, 2), E)), { k: 0.003 });
          s.ell(add(E, [sg * 0.03, 0.0, 0.035]), [0.045, 0.055, 0.025], { k: 0.004 });
          P(onArm(j, sg, 1.1), onArm(j, sg, 1.62), 0.055, 0.045);
          s.ring(onArm(j, sg, 1.28), 0.053, 0.0085, norm(sub(onArm(j, sg, 2), E)), { k: 0.002 });
          P(onArm(j, sg, 1.62), onArm(j, sg, 1.95), 0.055, 0.04);
          s.ring(onArm(j, sg, 1.62), 0.053, 0.01, norm(sub(onArm(j, sg, 2), E)), { k: 0.002 });
          // legs
          const [K, A] = leg(j, sg);
          const Q = add(j.pelvis, [sg * 0.095, -0.05, 0]);
          const n = norm(sub(add(K, [0, 0, 0.3]), lerp(Q, A, 0.5)));
          const fr = (p: V3, r: number): V3 => add(p, mul(norm([n[0], 0, n[2]]), r));
          P(lerp(Q, K, 0.3), lerp(Q, K, 0.88), 0.092, 0.071);
          s.tube([lerp(Q, K, 0.4), lerp(Q, K, 0.65), lerp(Q, K, 0.86)].map((p, i) => fr(p, 0.088 - i * 0.008)), 0.0095, { k: 0.005 });
          for (const t of [0.72, 0.8]) s.ring(lerp(Q, K, t), 0.077 - (t - 0.7) * 0.05, 0.0085, norm(sub(K, Q)), { k: 0.002 });
          s.ell(fr(K, 0.012), [0.063, 0.066, 0.062], { k: 0.003 });
          s.limb(fr(add(K, [0, 0.04, 0]), 0.062), fr(add(K, [0, -0.04, 0]), 0.06), 0.013, 0.01, { k: 0.006 });
          s.ell(add(K, [sg * 0.055, 0, 0.0]), [0.018, 0.05, 0.055], { k: 0.003 });
          for (const t of [0.13, 0.2]) s.ring(lerp(K, A, t), 0.058, 0.01, norm(sub(K, A)), { k: 0.002 });
          P(lerp(K, A, 0.14), lerp(K, A, 0.4), 0.056, 0.063);
          P(lerp(K, A, 0.4), lerp(K, A, 0.97), 0.063, 0.043);
          s.tube([0.2, 0.45, 0.7, 0.95].map((t) => fr(lerp(K, A, t), 0.062 - Math.abs(t - 0.4) * 0.026)), 0.0085, { k: 0.005 });
          const d: V3 = [sg * 0.31, 0, 0.95];
          for (let i = 0; i < 5; i++) s.limb(add(A, add(mul(d, 0.02 + i * 0.034), [0, -0.012 - i * 0.008, 0])), add(A, add(mul(d, 0.05 + i * 0.034), [0, -0.022 - i * 0.008, 0])), 0.051 - i * 0.004, 0.047 - i * 0.004, { k: 0.002 });
          s.limb(add(A, add(mul(d, 0.18), [0, -0.045, 0])), add(A, add(mul(d, 0.265), [0, -0.058, 0])), 0.03, 0.01, { k: 0.008 });
        }
        // long sword aslant to the ground, disc on the guard
        const g = j.gripR;
        const e: V3 = [-0.17, 0.05, 0.36];
        const d = norm(sub(e, g));
        s.limb(add(g, mul(d, -0.19)), add(g, mul(d, -0.13)), 0.034, 0.026, { k: 0.002 });
        sword(s, g, d, len(sub(e, g)) - 0.1, [1, 0.15, 0.1], { w: 0.064, t: 0.026, guard: 0.115, grip: 0.26, pommel: 0.02, tip: 0.14 });
        const q = add(g, mul(d, 0.16));
        s.drum(q, add(q, [0, 0.01, 0.034]), 0.042, { k: 0.002 });
        for (const sx of [-1, 1]) s.ball(add(g, add(mul(d, 0.142), [sx * 0.115, 0.017 * sx, 0.01])), 0.02, { k: 0.003 });
        // hollow back of the jousting shield strapped to the left forearm, notched for the lance
        const rim = [[0.345, 1.255, 0.39, 1.25], [0.305, 1.17, 0.46, 1.17], [0.28, 1.085, 0.52, 1.09], [0.27, 1.02, 0.505, 1.03], [0.265, 0.965, 0.46, 0.985], [0.265, 0.93, 0.5, 0.955], [0.265, 0.9, 0.58, 0.955], [0.275, 0.84, 0.59, 0.89], [0.31, 0.75, 0.55, 0.785], [0.365, 0.665, 0.49, 0.685], [0.415, 0.61, 0.44, 0.612]];
        s.sheet(rim.map(([x0, y0, x1, y1]) => Array.from({ length: 9 }, (_, i): V3 => {
          const u = i / 8;
          return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 0.055 + 0.075 * (2 * u - 1) ** 2 * Math.min(1, (x1 - x0) / 0.25)];
        })), 0.042, { k: 0.004 });
        for (const t of [1.35, 1.6]) s.ring(onArm(j, 1, t), 0.062, 0.0125, norm(sub(j.handL, j.elbowL)), { k: 0.003 });
        const h = norm([0.85, 0.5, 0.1]);
        s.tube([add(j.gripL, mul(h, -0.07)), add(j.gripL, mul(h, 0.07)), [0.5, 0.93, 0.08]], 0.018, { k: 0.003 });
      });
      // cloak hanging behind from the shoulders
      drape(s, [
        [T(-0.17, 0.5, -0.05), T(-0.07, 0.52, -0.11), T(0.07, 0.52, -0.11), T(0.17, 0.5, -0.05)],
        [[-0.31, 1.15, -0.06], [-0.1, 1.1, -0.2], [0.14, 1.1, -0.2], [0.31, 1.15, -0.08]],
        [[-0.37, 0.7, -0.04], [-0.14, 0.62, -0.22], [0.16, 0.62, -0.22], [0.36, 0.65, -0.08]],
        [[-0.3, 0.34, -0.02], [-0.13, 0.2, -0.22], [0.16, 0.1, -0.22], [0.3, 0.2, -0.1]],
      ], { folds: 8, amp: 0.046, seed: 13, top: 0.3, hem: 0.05 });
    },
    (s) => {
      // closed jousting helm with breathing holes beside the left foot; mantling heaped at the right
      s.detail(() => {
        s.limb([0.3, 0.02, 0.05], [0.3, 0.14, 0.05], 0.104, 0.1, { k: 0.004 });
        s.ell([0.29, 0.17, 0.045], [0.103, 0.09, 0.103], { k: 0.01 });
        // front plate jutting to a lip below the sight, pierced with crosses, riveted down the side
        s.limb([0.32, 0.1, 0.075], [0.325, 0.17, 0.08], 0.086, 0.09, { k: 0.01 });
        s.sheet([[[0.225, 0.15, 0.135], [0.32, 0.15, 0.175], [0.4, 0.15, 0.13]], [[0.215, 0.19, 0.14], [0.33, 0.19, 0.19], [0.45, 0.2, 0.14]]].map((r) => spline(r as V3[], 4)), 0.02, { k: 0.012 });
        s.tube(spline([[0.21, 0.213, 0.14], [0.32, 0.213, 0.185], [0.44, 0.22, 0.13]], 4), 0.013, { k: 0.002, cut: true });
        for (const y of [0.0, 0.03]) s.ring([0.3, y, 0.05], 0.108, 0.0095, [0, 1, 0], { k: 0.003 });
        for (const [x, y] of [[0.345, 0.115], [0.375, 0.09], [0.345, 0.065], [0.375, 0.13]]) {
          const z = 0.163 - (x - 0.32) * 0.4;
          s.limb([x - 0.011, y, z], [x + 0.011, y, z], 0.0055, 0.0055, { k: 0.001, cut: true });
          s.limb([x, y - 0.012, z], [x, y + 0.012, z], 0.0055, 0.0055, { k: 0.001, cut: true });
        }
        for (let i = 0; i < 8; i++) s.ball([0.235 + 0.028 * (i & 1), 0.035 + Math.floor(i / 2) * 0.034, 0.133 + 0.013 * (i & 1)], 0.0095, { k: 0.002 });
        // cloth rolling over in broad fluted scrolls
        const curl = (p: V3[], r: number[], n: number) => {
          const q = spline(p, 4);
          s.tube(q, spline(r.map((v) => [v, 0, 0] as V3), 4).map((v) => v[0]), { k: 0.004, folds: { n, amp: 0.009, twist: 0.8 } });
        };
        curl([[-0.24, 0.1, 0.02], [-0.33, 0.15, 0.04], [-0.43, 0.125, 0.05], [-0.48, 0.06, 0.06], [-0.42, 0.02, 0.1], [-0.33, 0.02, 0.13]], [0.045, 0.05, 0.046, 0.042, 0.038, 0.012], 5);
        curl([[-0.4, 0.17, -0.04], [-0.33, 0.24, -0.04], [-0.24, 0.29, -0.05], [-0.2, 0.2, -0.05]], [0.02, 0.055, 0.06, 0.06], 6);
        curl([[-0.17, 0.02, 0.0], [-0.15, 0.1, 0.02], [-0.09, 0.11, 0.04], [-0.065, 0.055, 0.06], [-0.1, 0.02, 0.06]], [0.03, 0.04, 0.036, 0.03, 0.014], 5);
        curl([[-0.4, 0.05, 0.02], [-0.32, 0.06, 0.03], [-0.24, 0.05, 0.04]], [0.05, 0.055, 0.05], 5);
      }, PC, 0.7);
    }),

  fig(11, 'Magister', -388.15, 79.9, 'Edmund Hofmann von Aspernburg',
    'Medieval university master in a rolled chaperon and a wide-sleeved open gown with a hooded collar, his right hand on a great book standing on a lectern, his left hand held out as he explains, a globe on books at his feet.',
    {
      dress: 'nude', girth: 1.0, muscle: 0, hair: 'bob', age: 0.5, head: { yaw: -8, pitch: 6, tilt: -7 }, locks: { ends: -0.085 }, traits: { long: 1.05, hollow: 0.3, nose: 1.12, frown: 0.7, smile: 0.2, eyes: 0.9 },
      footR: [-0.2, 0.07, 0.17], footL: [0.09, 0.07, 0.06], toes: 16,
      handR: [-0.42, 0.93, 0.18], elbowR: [-0.8, 0.1, -0.7], palmR: { palm: [0.2, -1, 0.1], dir: [-0.5, -0.35, 0.8], curl: 0.75, spread: 0.3 },
      handL: [0.33, 1.05, 0.33], elbowL: [1, -0.5, -0.3], palmL: { palm: [0.1, -0.9, 0.4], dir: [0.25, -0.1, 1], curl: 0.3, spread: 0.6 },
    },
    (c) => {
      const { s, j, H, T, F } = c;
      // cap: a band round the brow, the crown pleated and spreading above it
      c.f(() => {
        s.limb(H(0, 0.06, -0.014), H(0, 0.125, -0.02), 0.094, 0.097, { k: 0.01 });
        s.ball(H(0, -1.44, 0.0), 1.5, { k: 0.002, cut: true });
        for (const [y, w] of [[0.066, 0.0125], [0.092, 0.0145], [0.112, 0.0115]]) s.tube([...hoop([0, 0, 0], 0.0945, 0.108, 0, 360, 24), [0, 0, 0.108] as V3].map((q) => H(q[0], y, q[2] - 0.015)), w, { k: 0.003 });
        s.ell(H(0, 0.155, -0.02), [0.095, 0.05, 0.1], { k: 0.01 });
        const N = 15;
        for (let i = 0; i < N; i++) {
          const a = (i / N) * Math.PI * 2;
          const R = (r: number, y: number) => H(Math.sin(a) * r, y, Math.cos(a) * r * 1.08 - 0.02);
          const w = i % 2 ? 0.024 : 0.021;
          s.tube(spline([R(0.09, 0.115), R(0.106, 0.15), R(0.108 + (i % 3) * 0.006, 0.186 + (i % 2) * 0.01), R(0.075, 0.212 + (i % 3) * 0.006), R(0.03, 0.198)], 3), [0.013, 0.016, 0.018, w, w, w, w, w, w, 0.02, 0.018, 0.016, 0.014], { k: 0.004 });
        }
      });
      // its long tail falling beside the right cheek on to the breast
      drape(s, [
        [H(-0.085, 0.1, 0.02), H(-0.105, 0.1, -0.02), H(-0.09, 0.1, -0.06)],
        [H(-0.105, 0.0, 0.0), H(-0.125, 0.0, -0.03), H(-0.11, 0.0, -0.075)],
        [H(-0.1, -0.13, 0.03), H(-0.13, -0.13, -0.005), H(-0.125, -0.12, -0.06)],
        [T(-0.1, 0.47, 0.14), T(-0.155, 0.48, 0.11), T(-0.18, 0.5, 0.04)],
        [T(-0.09, 0.36, 0.165), T(-0.145, 0.36, 0.145), T(-0.18, 0.38, 0.1)],
      ], { folds: 3, amp: 0.016, top: 0.6, seed: 3, thick: 0.03 });
      // long gown, bloused over the belt, in upright pleats to the ground
      shirt(c, 0.5, { folds: 12, amp: 0.018, blouse: 0.035, waist: 0.138 });
      kilt(c, 0.07, { w: 0.142, folds: 15, amp: 0.034, top: 0.6, flare: 0.075, hem: 0.012, seed: 11, fwd: 0.05 });
      for (const x of [-0.07, -0.028, 0.02, 0.066]) crease(c, [[x, 0.38], [x * 0.95, 0.28], [x * 0.85, 0.17]], 0.014);
      // very wide hanging sleeves
      const L = (t: number, dx: number, dy: number, dz = 0) => add(onArm(j, 1, t), [dx, dy, dz]);
      around(s, [L(0.05, 0, 0), L(0.6, 0.02, -0.03), L(1.0, 0.03, -0.09), L(1.35, 0.03, -0.14), L(1.72, 0.03, -0.17)], [[0.085, 0.085], [0.1, 0.11], [0.09, 0.17], [0.08, 0.215], [0.078, 0.235]], { folds: 8, amp: 0.024, top: 0.4, seed: 5, clear: 0, fall: 0.3 }, [0, 1, 0]);
      const R = (t: number, dx: number, dy: number, dz = 0) => add(onArm(j, -1, t), [dx, dy, dz]);
      around(s, [R(0.05, 0, 0), R(0.6, 0, -0.02), R(1.0, 0.0, -0.06), R(1.4, 0.02, -0.09), R(1.75, 0.03, -0.1)], [[0.085, 0.085], [0.1, 0.105], [0.09, 0.14], [0.08, 0.15], [0.07, 0.15]], { folds: 8, amp: 0.024, top: 0.4, seed: 9, clear: 0, fall: 0.3 }, [0, 1, 0]);
      // shoulder cape with a straight edge, cowl folded about the neck
      const ring = (y: number, rx: number, rz: number) => hoop([0, 0, 0], rx, rz).map((q) => T(q[0], y, q[2] - 0.005));
      drape(s, [ring(0.57, 0.09, 0.09), ring(0.52, 0.185, 0.13), ring(0.42, 0.245, 0.16), ring(0.35, 0.26, 0.18)], { closed: true, folds: 8, amp: 0.014, seed: 2, top: 0.3 });
      roll(c, [T(-0.13, 0.57, -0.03), T(-0.13, 0.52, 0.08), F(-0.03, 0.42, 0.018), T(0.1, 0.49, 0.13), T(0.15, 0.55, 0.04), T(0.1, 0.59, -0.08), T(-0.06, 0.59, -0.09)], [0.026, 0.036, 0.04, 0.04, 0.038, 0.036, 0.026], 4);
      roll(c, [T(-0.09, 0.575, 0.05), F(-0.01, 0.475, 0.016), T(0.075, 0.55, 0.1), T(0.1, 0.59, 0.02)], [0.018, 0.028, 0.03, 0.022], 3);
      belt(c, 0.017, 0.128);
      c.p(() => {
        s.ring(F(0.0, 0.128, 0.008), 0.024, 0.0095, [0, 0, 1], { k: 0.002 });
        s.tube([F(0.02, 0.125, 0.012), F(0.055, 0.09, 0.012), F(0.075, 0.05, 0.01)], 0.0125, { k: 0.003 });
        // tasselled pouch on two cords
        const b = F(0.13, -0.2, 0.03);
        for (const x of [-0.022, 0.022]) s.tube([F(0.13 + x * 1.5, 0.12, 0.01), F(0.13 + x * 0.6, -0.03, 0.014), add(b, [x * 0.5, 0.075, 0])], 0.0085, { k: 0.002 });
        s.ring(add(b, [0, 0.085, 0]), 0.02, 0.0085, [0, 0, 1], { k: 0.002 });
        s.slab(add(b, [0, -0.005, 0]), [0.12, 0.11, 0.04], 0.018, { k: 0.004 });
        s.slab(add(b, [0, 0.022, 0.014]), [0.128, 0.06, 0.035], 0.014, { k: 0.003 });
        s.limb(add(b, [0, -0.05, 0]), add(b, [0, -0.085, 0]), 0.045, 0.02, { k: 0.01, squash: [[0, 0, 1], 0.45] });
        for (const [x, y] of [[-0.06, -0.075], [0, -0.125], [0.06, -0.075]]) {
          s.ball(add(b, [x, y, 0]), 0.017, { k: 0.002 });
          s.limb(add(b, [x, y, 0]), add(b, [x, y + 0.03, 0]), 0.009, 0.009, { k: 0.002 });
        }
        // great book leaning on the lectern under the right hand
        const u = norm([-0.36, 0.93, 0]);
        const q = norm(cross(u, [0.35, 0, 1]));
        const n = cross(q, u);
        const m: V3 = add([j.gripR[0], j.gripR[1], j.gripR[2]], add(mul(u, -0.22), [0.0, -0.01, -0.03]));
        const basis: [V3, V3, V3] = [q, u, n];
        s.slab(m, [0.085, 0.4, 0.27], 0.008, { k: 0.002, basis });
        for (const sx of [-1, 1]) s.slab(add(m, mul(q, sx * 0.05)), [0.022, 0.43, 0.3], 0.008, { k: 0.002, basis });
        for (let i = 0; i < 4; i++) s.limb(add(m, add(mul(q, -0.03 + i * 0.02), add(mul(n, 0.137), mul(u, -0.19)))), add(m, add(mul(q, -0.03 + i * 0.02), add(mul(n, 0.137), mul(u, 0.19)))), 0.004, 0.004, { k: 0.001, cut: true });
        for (const y of [-0.1, 0.1]) s.slab(add(m, add(mul(n, 0.15), mul(u, y))), [0.12, 0.03, 0.014], 0.005, { k: 0.002, basis });
      });
    },
    (s) => {
      // lectern, and a globe in its stand on two books
      s.slab([-0.31, 0.24, 0.06], [0.17, 0.46, 0.22], 0.01);
      s.slab([-0.31, 0.47, 0.06], [0.22, 0.05, 0.27], 0.01);
      s.slab([-0.31, 0.41, 0.06], [0.195, 0.03, 0.245], 0.01);
      s.slab([-0.31, 0.04, 0.06], [0.21, 0.07, 0.26], 0.01);
      s.slab([-0.31, 0.24, 0.172], [0.1, 0.26, 0.02], 0.004, { cut: true, k: 0.002 });
      for (const [y, ry, w] of [[0.04, 8, 0.3], [0.115, -7, 0.27]]) {
        s.slab([0.37, y, 0.04], [w - 0.02, 0.05, 0.26], 0.004, { ry });
        for (const d of [-0.029, 0.029]) s.slab([0.37, y + d, 0.04], [w, 0.016, 0.29], 0.005, { ry });
      }
      s.lathe([[0.09, 0.15], [0.09, 0.18], [0.07, 0.2], [0.066, 0.26], [0.08, 0.28], [0.045, 0.3], [0.035, 0.34], [0, 0.35]], 'marble', 8, 0.38, 0.03);
      s.ball([0.38, 0.45, 0.03], 0.12, { k: 0.006 });
      s.ring([0.38, 0.46, 0.03], 0.128, 0.0135, [0.05, 1, 0.12], { k: 0.003 });
      s.tube(Array.from({ length: 9 }, (_, i): V3 => [0.38 + Math.cos(Math.PI + (i / 8) * Math.PI) * 0.132, 0.46 + Math.sin(Math.PI + (i / 8) * Math.PI) * 0.132, 0.05]), 0.011, { k: 0.003 });
    }),

  fig(12, 'Kaufherr', -393.77, 83.39, 'Hugo Härdtl',
    'Merchant under a broad soft hat, with long hair and a pointed beard, in a pleated tunic and an open fur-trimmed gown, a roll of cloth in his right hand and a money bag in his left, a caduceus on bales at his feet.',
    {
      dress: 'nude', girth: 1.06, muscle: 0.5, hair: 'long', beard: 'full', age: 0.6, head: { yaw: -42, pitch: -4 }, locks: { ends: -0.125, wave: 0.015, flip: 0.02 }, traits: { nose: 1.2, hook: 0.8, hollow: 0.2, brow: 1.15, frown: 0.5, smile: -0.4 },
      pelvis: [-0.02, 0.95, 0], side: -3,
      footR: [-0.05, 0.07, -0.02], footL: [0.2, 0.07, 0.13], kneeL: [0.35, 0, 1], toes: 16,
      handR: [-0.3, 1.13, 0.22], elbowR: [-0.45, -1, -0.3], holdR: [0.55, 0.75, 0.2], gripRadius: 0.034,
      handL: [0.36, 0.92, 0.12], elbowL: [1, 0, -0.5], holdL: [0.2, 0.9, 0.3],
    },
    (c) => {
      const { s, j, H, T, F } = c;
      // soft wide hat worn far back, the brim up over the brow and drooping behind
      brimHat(c, 0.215, 0.075, 0.096, { lo: 0.085, bend: (a) => 0.115 * Math.cos(((a - 42) * Math.PI) / 180) - 0.03 * Math.cos(((a - 130) * Math.PI) / 180) + 0.008 * Math.sin((a * Math.PI) / 60), r2: (a) => 1 + 0.05 * Math.sin((a * Math.PI) / 72), dent: 0.05 });
      c.f(() => {
        // beard run out to a point
        for (let i = 0; i < 11; i++) {
          const x = (i - 5) * 0.0105;
          const q = i % 2 ? 0.009 : -0.007;
          s.tube(spline([H(x, -0.095, 0.08 - x * x * 6), H(x * 1.05 + q, -0.118, 0.096 - x * x * 7), H(x * 0.85 - q, -0.14, 0.102 - x * x * 7), H(x * 0.6 + q * 0.7, -0.16 - 0.01 * (i % 2), 0.108 - x * x * 7)], 3), [0.009, 0.0105, 0.011, 0.011, 0.0105, 0.01, 0.0095, 0.008, 0.0065, 0.0045], { k: 0.002 });
        }
        // ruffled collar
        const N = 34;
        const u = norm(sub(H(0, 1, 0), H(0, 0, 0)));
        const q = add(j.neck, [0, 0.022, 0.012]);
        s.tube(Array.from({ length: N * 2 + 1 }, (_, i): V3 => {
          const a = (i / (N * 2)) * Math.PI * 2;
          const r = 0.082 + 0.0115 * (i & 1);
          return add(q, add([Math.sin(a) * r, 0, Math.cos(a) * r], mul(u, i & 1 ? 0.014 : -0.012)));
        }), 0.0095, { k: 0.002 });
        s.ring(add(q, [0, -0.02, 0]), 0.078, 0.013, u, { k: 0.004 });
      });
      // gathered shirt with a band across the breast, pleated skirt
      shirt(c, 0.52, { folds: 14, amp: 0.013, blouse: 0.034 });
      s.tube(girdle(c, 0.42, 0.0, 16, -60, 60), 0.0105, { k: 0.004 });
      for (const x of [-0.09, -0.055, -0.02, 0.018, 0.055, 0.09]) crease(c, [[x, 0.39], [x * 0.95, 0.29], [x * 0.85, 0.18]], 0.012, { k: 0.01 });
      kilt(c, 0.57, { folds: 15, amp: 0.028, top: 0.7, flare: 0.03, seed: 5, hem: 0.006 });
      s.tube(girdle(c, 0.13, 0.002), 0.012, { k: 0.003 });
      s.tube(girdle(c, 0.108, 0.002), 0.009, { k: 0.003 });
      s.tube([F(0.07, 0.12, 0.012), F(0.1, 0.02, 0.012), F(0.13, -0.08, 0.01)], 0.007, { k: 0.002 });
      // sleeves: puffed to the elbow under the gown, wrinkled to the wrist
      for (const sg of [1, -1] as const) around(s, [onArm(j, sg, 0.5), onArm(j, sg, 0.85), add(onArm(j, sg, 1.15), [0, -0.012, 0]), onArm(j, sg, 1.5), onArm(j, sg, 1.86)], [0.07, 0.09, 0.09, 0.07, 0.045], { folds: 7, amp: 0.018, top: 0.6, seed: 5 + sg });
      for (const sg of [1, -1] as const) for (const [t, r] of [[0.72, 0.088], [0.9, 0.094], [1.05, 0.094], [1.22, 0.086], [1.4, 0.074], [1.56, 0.064]]) s.ring(add(onArm(j, sg, t), [0, -0.008, 0]), r, 0.014, norm(add(norm(sub(onArm(j, sg, t + 0.1), onArm(j, sg, t))), [0.45 * Math.sin(t * 40), 0.3 * Math.cos(t * 31), 0.4 * Math.sin(t * 17)])), { k: 0.02 });
      // gown open down the front: short cape sleeves, broad fur facings
      const G = (x: number, y: number, z: number): V3 => [x, y, z];
      const rails: V3[][] = [
        [T(-0.1, 0.56, 0.06), T(-0.12, 0.575, -0.03), T(0, 0.58, -0.085), T(0.12, 0.575, -0.03), T(0.1, 0.56, 0.06)],
        [T(-0.17, 0.44, 0.13), T(-0.23, 0.46, -0.06), T(0, 0.45, -0.15), T(0.23, 0.46, -0.06), T(0.16, 0.44, 0.13)],
        [T(-0.17, 0.12, 0.15), T(-0.235, 0.15, -0.07), T(0, 0.15, -0.18), T(0.235, 0.15, -0.07), T(0.17, 0.12, 0.15)],
        [G(-0.24, 0.72, 0.15), G(-0.3, 0.72, -0.05), G(0, 0.7, -0.24), G(0.31, 0.72, -0.05), G(0.24, 0.72, 0.17)],
        [G(-0.25, 0.45, 0.14), G(-0.31, 0.45, -0.05), G(0, 0.45, -0.26), G(0.34, 0.45, -0.05), G(0.27, 0.47, 0.17)],
      ];
      drape(s, rails, { folds: 9, amp: 0.03, top: 0.5, seed: 8, hem: 0.012 });
      c.p(() => {
        for (const sx of [1, -1] as const) {
          // fur cape over the shoulder, running out to a point on the upper arm
          const S = onArm(j, sx, 0);
          const cape = drape(s, [
            [T(sx * 0.1, 0.55, 0.075), T(sx * 0.11, 0.585, 0), T(sx * 0.07, 0.59, -0.08)],
            [T(sx * 0.19, 0.47, 0.13), add(S, [sx * 0.05, 0.075, 0.01]), T(sx * 0.17, 0.47, -0.13)],
            [T(sx * 0.215, 0.36, 0.145), add(onArm(j, sx, 0.4), [sx * 0.085, 0.02, 0.06]), T(sx * 0.21, 0.36, -0.15)],
            [T(sx * 0.225, 0.27, 0.15), add(onArm(j, sx, 0.62), [sx * 0.115, 0.0, 0.05]), T(sx * 0.23, 0.28, -0.16)],
          ], { folds: 3, amp: 0.008, seed: 4, thick: 0.034, clear: 0.006 });
          shag(c, cape, 90, 0.045, 0.01);
          // broad flat facing from the collar to the hem
          const face = spline([[0.085, 0.545, 0.19, 0.5, 0.09], [0.1, 0.44, 0.235, 0.44, 0.165], [0.112, 0.28, 0.25, 0.28, 0.185], [0.13, 0.12, 0.265, 0.12, 0.185], [0.16, -0.12, 0.29, -0.12, 0.2], [0.175, -0.3, 0.3, -0.3, 0.2], [0.18, -0.49, 0.31, -0.49, 0.19]].map(([a, y]) => [a, y, 0] as V3), 4);
          const out = spline([[0.19, 0.5, 0.09], [0.235, 0.42, 0.165], [0.25, 0.28, 0.185], [0.265, 0.12, 0.185], [0.29, -0.12, 0.2], [0.3, -0.3, 0.2], [0.31, -0.49, 0.19]] as V3[], 4);
          const g = face.map((p, i) => [0, 0.25, 0.5, 0.75, 1].map((u) => T(sx * (p[0] + (out[i][0] - p[0]) * u), p[1] + (out[i][1] - p[1]) * u, out[i][2] + 0.012 - 0.07 * u * u)));
          s.sheet(g, 0.034, { k: 0.006 });
          shag(c, g, 210, 0.045, 0.01);
        }
      });
      // stockings with garters, low shoes
      for (const sg of [1, -1] as const) {
        const [K, A] = leg(j, sg);
        s.ring(lerp(K, A, 0.1), 0.058, 0.0095, norm(sub(K, A)), { k: 0.004 });
        s.ring(add(A, [sg * 0.012, -0.005, 0.02]), 0.046, 0.01, norm([sg * 0.1, 1, 0.55]), { k: 0.004 });
      }
      c.p(() => {
        // twisted roll of cloth in the right hand
        const g = j.gripR;
        const t = spline([add(g, [-0.07, -0.16, 0.0]), add(g, [-0.075, -0.05, 0.01]), add(g, [-0.03, 0.03, 0.02]), g, add(g, [0.04, -0.07, 0.03]), add(g, [0.06, -0.18, 0.03]), add(g, [0.075, -0.27, 0.03])], 4);
        s.tube(t, t.map((_, i) => 0.036 + 0.008 * Math.sin((i / (t.length - 1)) * 3.14)), { k: 0.004, folds: { n: 2, amp: 0.012, twist: 4 } });
        // purse with two weighted ends in the left
        const h = j.gripL;
        for (const [x, y, z] of [[-0.045, -0.17, 0.02], [0.05, -0.2, 0.0]]) {
          s.tube(spline([add(h, [0, -0.01, 0]), add(h, [x * 0.5, -0.06, z]), add(h, [x, y + 0.04, z])], 3), [0.02, 0.018, 0.018, 0.02, 0.024, 0.03, 0.036], { k: 0.004, folds: { n: 4, amp: 0.003 } });
          s.ell(add(h, [x, y, z]), [0.043, 0.056, 0.04], { k: 0.012 });
        }
        s.ell(add(h, [0.0, 0.045, 0]), [0.028, 0.032, 0.024], { k: 0.006 });
      });
    },
    (s) => {
      // scrolled cartouche with a lion at the right; bales and a caduceus at the left
      const volute = (x: number, y: number, z: number, r: number, a0: number, dir: number, w: number) => {
        const p = Array.from({ length: 22 }, (_, i): V3 => {
          const a = a0 + (dir * i * Math.PI) / 7;
          const q = r * (1 - i / 25);
          return [x + Math.cos(a) * q, y + Math.sin(a) * q, z + 0.012 * (i / 21)];
        });
        s.tube(p, p.map((_, i) => w * (1 - i / 34)), { k: 0.002 });
      };
      s.detail(() => {
        s.slab([-0.25, 0.17, -0.04], [0.15, 0.3, 0.05], 0.03, { rz: -8 });
        s.ell([-0.225, 0.15, 0.0], [0.066, 0.092, 0.024], { k: 0.004, rz: -14 });
        s.tube(Array.from({ length: 19 }, (_, i): V3 => [-0.225 + Math.cos(i * 0.349) * 0.066 + Math.sin(i * 0.349) * 0.02, 0.15 + Math.sin(i * 0.349) * 0.092, 0.006]), 0.011, { k: 0.002 });
        volute(-0.29, 0.325, 0, 0.062, -0.6, 1, 0.017);
        volute(-0.195, 0.27, 0, 0.036, 3.6, -1, 0.012);
        s.tube(spline([[-0.3, 0.25, -0.01], [-0.325, 0.18, 0], [-0.3, 0.1, 0.01], [-0.32, 0.04, 0.01]], 3), 0.022, { k: 0.004 });
        s.ball([-0.32, 0.225, 0.0], 0.034, { k: 0.004 });
        volute(-0.4, 0.0, 0.02, 0.06, 1.2, 1, 0.019);
        s.ell([-0.3, 0.02, 0.06], [0.05, 0.05, 0.045], { k: 0.004 });
        s.ell([-0.2, 0.012, 0.05], [0.055, 0.035, 0.05], { k: 0.004 });
        // lining of the gown fallen between the feet
        drape(s, [
          [[0.0, 0.52, -0.16], [0.12, 0.52, -0.15], [0.3, 0.55, -0.1]],
          [[-0.02, 0.27, -0.08], [0.1, 0.25, -0.1], [0.27, 0.3, -0.08]],
          [[-0.09, 0.09, 0.0], [0.06, 0.07, 0.02], [0.2, 0.08, -0.06]],
          [[-0.13, 0.02, 0.1], [0.02, 0.015, 0.14], [0.17, 0.015, 0.0]],
        ], { folds: 3, amp: 0.04, top: 0.4, seed: 3, clear: false });
      }, PC, 0.7);
      s.slab([0.32, 0.23, -0.12], [0.15, 0.2, 0.18], 0.045, { k: 0.01, ry: 12 });
      for (const [x, y, z, r] of [[0.34, 0.0, 0.0, 0.07], [0.44, -0.01, 0.02, 0.065], [0.27, -0.01, 0.05, 0.055]]) s.ell([x, y, z], [r * 1.3, r * 0.7, r], { k: 0.01 });
      const [a, b] = [[0.2, 0.0, 0.17], [0.5, 0.125, 0.1]] as V3[];
      s.limb(a, b, 0.017, 0.017, { k: 0.002 });
      s.ball(b, 0.032, { k: 0.003 });
      const d = norm(sub(b, a));
      const q = norm(cross(d, [0, 0.4, 1]));
      for (const sx of [-1, 1]) {
        s.tube(Array.from({ length: 13 }, (_, i): V3 => add(lerp(a, b, 0.15 + (i / 12) * 0.6), add(mul(q, sx * 0.05 * Math.cos((i / 12) * 7.5)), [0, 0, 0.018 * sx * Math.sin((i / 12) * 7.5)]))), 0.0145, { k: 0.002 });
        for (let i = 0; i < 4; i++) s.limb(add(lerp(a, b, 0.84), mul(q, sx * 0.03)), add(lerp(a, b, 0.72 - i * 0.1), mul(q, sx * (0.125 - i * 0.02))), 0.016, 0.013, { k: 0.003 });
      }
    }),

  fig(13, 'Bürger', -399.66, 86.41, 'Emmerich Swoboda',
    'Burgher, old and clean-shaven with a fringed page-boy cut, in a buttoned doublet with pleated skirt and puffed sleeves, a charter on top of his guild shield and his hat held at his hip.',
    {
      dress: 'nude', girth: 1.06, muscle: 0.3, hair: 'bob', age: 0.45, head: { yaw: 14, pitch: -2, tilt: -12 }, neck: 0.025, locks: { fringe: true, ends: -0.095 }, traits: { nose: 1.1, jaw: 1.12, lips: 1.1, hollow: -0.5, smile: 0.4, frown: 0.1, eyes: 0.85 },
      pelvis: [0.03, 0.95, 0], side: 3,
      footL: [0.12, 0.07, 0.0], footR: [-0.18, 0.07, 0.15], kneeR: [-0.3, 0, 1], toes: 18,
      handR: [-0.22, 1.12, 0.26], elbowR: [-1, -0.2, -0.5], palmR: { palm: [0.1, -1, 0.0], dir: [0.55, -0.35, 0.8], curl: 0.7, spread: 0.2 },
      handL: [0.24, 1.02, 0.2], elbowL: [1, -0.1, -0.5], palmL: { palm: [-0.3, -0.5, -0.8], dir: [-0.6, -0.65, 0.3], curl: 0.8, spread: 0.2 },
    },
    (c) => {
      const { s, j, H, T, F } = c;
      // doublet stretched over the paunch, high collar, a row of buttons
      s.ell(T(0, 0.17, 0.045), [0.155, 0.17, 0.135], { k: 0.06 });
      shirt(c, 0.53, { folds: 10, amp: 0.008, w: 0.19, waist: 0.158, blouse: 0.022, top: 0.5 });
      c.f(() => {
        s.limb(H(0, -0.13, 0.0), add(j.neck, [0, -0.012, 0.005]), 0.06, 0.066, { k: 0.004 });
        s.ring(H(0, -0.124, 0.002), 0.058, 0.009, sub(H(0, 1, 0.1), H(0, 0, 0)), { k: 0.003 });
      });
      crease(c, [[-0.14, 0.4], [-0.1, 0.3], [-0.1, 0.18]], 0.014);
      crease(c, [[0.15, 0.42], [0.12, 0.3], [0.12, 0.18]], 0.014);
      crease(c, [[-0.075, 0.12], [-0.05, 0.08], [-0.02, 0.065]], 0.012);
      crease(c, [[0.08, 0.12], [0.06, 0.08], [0.02, 0.065]], 0.012);
      c.p(() => {
        s.tube([0.51, 0.42, 0.33, 0.24, 0.15, 0.08].map((y) => F(0.016, y, -0.002)), 0.0095, { k: 0.004 });
        for (let i = 0; i < 12; i++) s.ball(F(-0.004, 0.505 - i * 0.037, 0.004), 0.0125, { k: 0.002 });
      });
      // smooth skirt of the doublet, box-pleated below
      kilt(c, 0.78, { y0: 0.05, w: 0.158, folds: 9, amp: 0.012, flare: 0.012, seed: 6, hem: 0.002 });
      drape(s, [hoop([0, 0.82, 0.03], 0.19, 0.17), hoop([0, 0.7, 0.03], 0.203, 0.184), hoop([0, 0.6, 0.03], 0.212, 0.193)], { closed: true, folds: 13, amp: 0.002, thick: 0.034 });
      c.p(() => hoop([0, 0.8, 0.03], 0.212, 0.192, 0, 360, 25).forEach((q) => {
        const o = norm([q[0], 0, q[2] - 0.03]);
        bar(s, add(q, mul(o, -0.006)), add(q, add(mul(o, 0.026), [0, -0.215, 0])), 0.044, 0.034, cross(o, [0, 1, 0]));
      }));
      const Y = (a: number) => 0.045 - 0.03 * Math.max(0, Math.cos((a * Math.PI) / 180));
      belt(c, 0.026, Y);
      c.p(() => {
        const g = girdle(c, Y, 0.004, 22);
        g.slice(1).forEach((p) => s.ball(p, 0.0125, { k: 0.002 }));
      });
      // full sleeves gathered into frilled wrists, short slit oversleeves
      for (const sg of [1, -1] as const) {
        around(s, [onArm(j, sg, 0.3), onArm(j, sg, 0.75), add(onArm(j, sg, 1.05), [0, -0.025, 0]), add(onArm(j, sg, 1.4), [0, -0.022, 0]), onArm(j, sg, 1.72), onArm(j, sg, 1.84), onArm(j, sg, 1.93)], [0.07, 0.092, 0.108, 0.1, 0.05, 0.045, 0.06], { folds: 9, amp: 0.027, top: 0.7, seed: 5 + sg, clear: 0, drift: 1.2 });
        // the oversleeve runs to a point outside and lies open toward the elbow
        const d = norm(sub(onArm(j, sg, 0.9), onArm(j, sg, 0)));
        const o = norm(sub([sg, 0.35, 0.25], mul(d, dot([sg, 0.35, 0.25], d))));
        const q = cross(d, o);
        const g = [0, 0.25, 0.5, 0.75, 1].map((t) => Array.from({ length: 13 }, (_, i): V3 => {
          const a = ((i - 6) / 6) * 1.95;
          const r = 0.086 + 0.05 * t + 0.01 * t * Math.cos(a * 4);
          return add(onArm(j, sg, t * (0.5 + 0.24 * Math.cos(a * 0.75) ** 3)), add(mul(o, Math.cos(a) * r), mul(q, Math.sin(a) * r)));
        }));
        s.sheet(g, 0.028, { k: 0.003 });
        s.tube(g[4], 0.0125, { k: 0.003 });
      }
      for (const sg of [1, -1] as const) shoe(c, sg, { laces: true });
      // cloak let down behind the legs
      drape(s, [
        [[-0.17, 0.75, -0.1], [0, 0.75, -0.17], [0.18, 0.75, -0.1]],
        [[-0.32, 0.55, -0.06], [-0.05, 0.5, -0.19], [0.24, 0.5, -0.12]],
        [[-0.34, 0.32, -0.02], [-0.06, 0.25, -0.2], [0.27, 0.25, -0.12]],
        [[-0.2, 0.05, -0.05], [0.0, 0.03, -0.18], [0.3, 0.03, -0.06]],
      ], { folds: 7, amp: 0.045, seed: 6, top: 0.3, hem: 0.03 });
      c.p(() => {
        // charter roll under the right hand on the rim of the shield
        const g = j.gripR;
        s.limb(add(g, [-0.05, 0.0, -0.04]), add(g, [0.06, -0.01, 0.05]), 0.02, 0.02, { k: 0.002 });
        s.ring(add(g, [0.062, -0.01, 0.052]), 0.012, 0.007, [0.75, 0, 0.65], { k: 0.001 });
        // guild shield with a beehive, turned to his right
        const at = plate(s, [-0.31, 0.79, 0.12], [0.05, 1, 0], [-0.93, 0, 0.36], (t) => (t < 0.12 ? 0.19 - t * 0.35 : t < 0.3 ? 0.148 + Math.sin(((t - 0.12) / 0.18) * 1.57) * 0.03 : 0.178 * Math.cos(((t - 0.3) / 0.7) * 1.52) ** 0.75), 0.6, { bulge: 0.05, t: 0.03, rim: 0.0135 });
        for (let i = 0; i < 6; i++) s.limb(at(-0.24 + i * 0.03, 0.48 + i * 0.055, 0.014), at(0.24 - i * 0.03, 0.48 + i * 0.055, 0.014), 0.017, 0.017, { k: 0.004 });
        s.ell(at(0, 0.44, 0.012), [0.03, 0.025, 0.03], { k: 0.004 });
        s.limb(at(-0.6, 0.4, 0.014), at(0.6, 0.52, 0.014), 0.009, 0.009, { k: 0.002 });
        for (const [u, t] of [[-0.55, 0.6], [0.55, 0.65], [0.4, 0.26], [-0.4, 0.26]]) s.ball(at(u, t, 0.014), 0.02, { k: 0.004 });
        // helm at his left foot: round skull, pointed visor pierced with sights and breaths
        const m: V3 = [0.36, 0.19, 0.06];
        const f = norm([0.35, -0.12, 1]);
        const r = norm(cross([0, 1, 0], f));
        const up = cross(f, r);
        const B: [V3, V3, V3] = [r, up, f];
        const h2 = (x: number, y: number, z: number) => add(m, add(add(mul(r, x), mul(up, y)), mul(f, z)));
        s.ell(m, [0.105, 0.13, 0.13], { k: 0.004, basis: B });
        s.tube([h2(0, 0.06, 0.13), h2(0, 0.135, 0.03), h2(0, 0.12, -0.07)], 0.012, { k: 0.004 });
        s.drum(h2(0, -0.17, -0.02), h2(0, -0.09, -0.01), 0.1, { k: 0.02 });
        s.sheet([[h2(-0.108, 0.05, 0.02), h2(-0.05, 0.055, 0.12), h2(0, 0.055, 0.155), h2(0.05, 0.055, 0.12), h2(0.108, 0.05, 0.02)], [h2(-0.112, -0.02, 0.03), h2(-0.055, -0.02, 0.14), h2(0, -0.02, 0.205), h2(0.055, -0.02, 0.14), h2(0.112, -0.02, 0.03)], [h2(-0.1, -0.1, 0.02), h2(-0.05, -0.1, 0.11), h2(0, -0.1, 0.15), h2(0.05, -0.1, 0.11), h2(0.1, -0.1, 0.02)]].map((r) => spline(r, 3)), 0.026, { k: 0.004 });
        for (const sx of [-1, 1]) {
          s.limb(h2(sx * 0.02, 0.028, 0.178), h2(sx * 0.07, 0.026, 0.108), 0.0095, 0.0095, { k: 0.001, cut: true });
          for (let i = 0; i < 6; i++) s.ball(h2(sx * (0.024 + (i % 3) * 0.02), -0.035 - Math.floor(i / 3) * 0.03, 0.188 - (i % 3) * 0.026 - Math.floor(i / 3) * 0.016), 0.0105, { k: 0.001, cut: true });
          s.ball(h2(sx * 0.112, 0.03, 0.01), 0.02, { k: 0.002 });
        }
        // broad hat held by the brim, crown outward
        const hc: V3 = [0.33, 0.85, 0.16];
        const n = norm([0.42, -0.1, 1]);
        const u = norm(cross([0, 1, 0], n));
        const v = cross(n, u);
        const br = (r: number, l: number) => Array.from({ length: 29 }, (_, i): V3 => {
          const a = (i / 28) * Math.PI * 2;
          return add(hc, add(add(mul(u, Math.cos(a) * r * 0.9), mul(v, Math.sin(a) * r * 1.05)), mul(n, l + (r > 0.12 ? 0.016 * Math.cos(a * 2) : 0))));
        });
        s.sheet([br(0.05, 0), br(0.11, 0), br(0.165, 0.012)], 0.016, { k: 0.004 });
        s.tube(br(0.165, 0.012), 0.0115, { k: 0.003 });
        s.ell(add(hc, mul(n, 0.02)), [0.09, 0.095, 0.098], { k: 0.012, basis: [u, v, n] });
        s.ring(add(hc, mul(n, 0.012)), 0.09, 0.0125, n, { k: 0.003 });
        s.limb(add(hc, add(mul(n, 0.132), mul(v, 0.05))), add(hc, add(mul(n, 0.128), mul(v, -0.05))), 0.022, 0.024, { k: 0.03, cut: true });
      });
    },
    (s) => {
      // ribbed cup at the right, visored helm at the left before a chain of office
      for (const [y0, y1, r] of [[0, 0.035, 0.075], [0.035, 0.06, 0.055], [0.06, 0.11, 0.035], [0.27, 0.3, 0.09]]) s.drum([-0.4, y0, 0.02], [-0.4, y1, 0.02], r, { k: 0.006 });
      for (let i = 0; i < 8; i++) {
        const [x, z] = [Math.sin(i * 0.785), Math.cos(i * 0.785)];
        s.tube([[-0.4 + x * 0.035, 0.12, 0.02 + z * 0.035], [-0.4 + x * 0.06, 0.17, 0.02 + z * 0.06], [-0.4 + x * 0.075, 0.23, 0.02 + z * 0.075], [-0.4 + x * 0.066, 0.28, 0.02 + z * 0.066]], [0.02, 0.028, 0.032, 0.026], { k: 0.004 });
      }
      s.tube(Array.from({ length: 13 }, (_, i): V3 => [0.2 + Math.sin((i / 12) * 1.9) * 0.24, 0.62 - (1 - Math.cos((i / 12) * 1.9)) * 0.38, -0.12]), 0.024, { k: 0.004, folds: { n: 3, amp: 0.004, twist: 6 } });
    }),

  fig(14, 'Bergmann', -405.77, 88.96, 'Werner David',
    'Miner in a hooded smock with a leather apron behind, full-bearded, a pick over his right shoulder and an open miner\'s lamp hanging from his left hand, ore crystals at his feet.',
    {
      dress: 'nude', girth: 1.06, muscle: 0.4, hair: 'curly', beard: 'full', hat: 'hood', age: 0.35, head: { yaw: -6, pitch: 0, tilt: 3 }, locks: { twirl: 0.6, span: 0.8, roomy: 0.8 }, traits: { nose: 1.12, long: 1.03, brow: 1.15, frown: 0.5 },
      pelvis: [-0.02, 0.95, 0], side: -3,
      footR: [-0.07, 0.07, -0.02], footL: [0.21, 0.07, 0.15], kneeL: [0.35, 0, 1], toes: 16,
      handR: [-0.36, 1.53, 0.19], elbowR: [-0.7, -1, 0.1], holdR: [0.66, 0.1, -0.74], gripRadius: 0.026,
      handL: [0.39, 0.89, 0.13], elbowL: [1, 0.1, -0.4], holdL: [0.1, 1, 0.05],
    },
    (c) => {
      const { s, j, H, T, F } = c;
      // curls over the brow inside the hood
      c.f(() => {
        for (let i = 0; i < 9; i++) s.ring(H((i - 4) * 0.0145, 0.066 - Math.abs(i - 4) * 0.004 + (i % 2) * 0.01, 0.078 - Math.abs(i - 4) * 0.006), 0.0105, 0.0065, [(i % 3) - 1, 0.4, 1.4], { k: 0.002 });
      });
      // jacket gathered at the belt, placket down the front; shoulder cape of the hood
      shirt(c, 0.52, { folds: 14, amp: 0.012, blouse: 0.03, w: 0.19, waist: 0.146, fall: 0.8, top: 0.4 });
      for (const x of [-0.11, -0.075, -0.045, 0.05, 0.085, 0.12]) crease(c, [[x * 1.05, 0.3], [x, 0.22], [x * 0.8, 0.16]], 0.013, { k: 0.01 });
      s.tube([0.36, 0.3, 0.24, 0.18].map((y) => F(0.012, y, -0.001)), 0.009, { k: 0.004 });
      const ring = (y: number, rx: number, rz: number, v = 0) => hoop([0, 0, 0], rx, rz).map((q) => T(q[0], y - v * Math.max(0, q[2] / rz), q[2] - 0.005));
      drape(s, [ring(0.575, 0.1, 0.1), ring(0.51, 0.2, 0.14, 0.02), ring(0.42, 0.262, 0.175, 0.045), ring(0.395, 0.268, 0.182, 0.05)], { closed: true, folds: 7, amp: 0.012, seed: 2, top: 0.4 });
      kilt(c, 0.98, { folds: 12, amp: 0.012, flare: 0.0, seed: 4, hem: 0.01 });
      belt(c, 0.017, 0.135);
      c.p(() => {
        for (const y of [-0.016, 0.016]) s.limb(F(-0.03, 0.135 + y, 0.004), F(0.03, 0.135 + y, 0.004), 0.007, 0.007, { k: 0.002 });
        for (const x of [-0.03, 0.03]) s.limb(F(x, 0.119, 0.004), F(x, 0.151, 0.004), 0.007, 0.007, { k: 0.002 });
      });
      // sleeves wrinkled to the wrist, turned back at the cuff
      for (const sg of [1, -1] as const) around(s, [onArm(j, sg, 0.1), onArm(j, sg, 0.55), add(onArm(j, sg, 1.0), [0, sg < 0 ? -0.012 : 0, 0]), onArm(j, sg, 1.35), onArm(j, sg, 1.72), onArm(j, sg, 1.9)], [0.074, 0.076, 0.074, 0.064, 0.05, 0.056], { folds: 5, amp: 0.006, top: 0.8, seed: 5 + sg });
      for (const sg of [1, -1] as const) for (let i = 0; i < 5; i++) {
        const p = onArm(j, sg, 0.75 + i * 0.13);
        s.ring(p, 0.066 - i * 0.003, 0.0105, norm(add(sub(onArm(j, sg, 1.4), onArm(j, sg, 0.6)), [0.12 * (i % 2 ? 1 : -1), 0, 0.08])), { k: 0.014 });
      }
      // leather apron behind: its edges show at both hips and fall to the knees
      drape(s, [
        [T(-0.13, 0.13, 0.07), T(-0.155, 0.13, 0.0), T(-0.09, 0.13, -0.12), T(0.09, 0.13, -0.12), T(0.155, 0.13, 0.0), T(0.13, 0.13, 0.07)],
        [T(-0.215, -0.02, 0.08), T(-0.225, -0.02, -0.01), T(-0.12, -0.02, -0.19), T(0.12, -0.02, -0.19), T(0.225, -0.02, -0.01), T(0.205, -0.02, 0.08)],
        [[-0.26, 0.7, 0.05], [-0.27, 0.7, -0.03], [-0.13, 0.65, -0.22], [0.14, 0.65, -0.22], [0.29, 0.7, -0.03], [0.28, 0.7, 0.06]],
        [[-0.23, 0.5, 0.04], [-0.26, 0.47, -0.04], [-0.13, 0.4, -0.24], [0.14, 0.4, -0.24], [0.29, 0.44, -0.04], [0.28, 0.46, 0.05]],
      ], { folds: 7, amp: 0.03, top: 0.4, seed: 10, hem: 0.03 });
      // baggy breeches gathered under the knee, stockings, shoes
      s.ell(add(j.pelvis, [0, -0.02, 0]), [0.165, 0.11, 0.13], { k: 0.03 });
      for (const sg of [1, -1] as const) {
        breech(c, sg, 0.24, 0.1, 0.092, { amp: 0.02, folds: 8 });
        const [K, A] = leg(j, sg);
        s.tube(Array.from({ length: 17 }, (_, i): V3 => add(lerp(K, A, 0.19 + 0.02 * Math.sin(i * 1.9)), [Math.sin((i / 16) * 6.283) * 0.076, 0, Math.cos((i / 16) * 6.283) * 0.076])), 0.019, { k: 0.01 });
        for (let i = 0; i < 4; i++) s.ring(lerp(K, A, 0.5 + i * 0.12), 0.048 - i * 0.003, 0.007, norm([i % 2 ? 0.2 : -0.2, 1, 0.1]), { k: 0.01 });
        shoe(c, sg, { laces: true });
      }
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) crease(c, [[sx * 0.03, -0.1 - i * 0.05], [sx * 0.09, -0.13 - i * 0.09], [sx * 0.14, -0.2 - i * 0.1]], 0.013);
      c.p(() => {
        // pick: handle level from the fist to behind the neck, iron head standing up behind the hood
        const g = j.gripR;
        const d = norm([0.66, 0.1, -0.74]);
        const e = add(g, mul(d, 0.46));
        s.limb(add(g, mul(d, -0.1)), e, 0.027, 0.023, { k: 0.002 });
        const q = add(e, mul(d, -0.02));
        s.sheet([[add(q, [-0.05, 0.19, -0.01]), add(q, [0.0, 0.2, -0.01])], [add(q, [-0.035, 0.05, 0]), add(q, [0.03, 0.05, 0])], [add(q, [-0.035, -0.06, 0]), add(q, [0.03, -0.06, 0])], [add(q, [-0.01, -0.2, -0.02]), add(q, [0.01, -0.2, -0.02])]], 0.036, { k: 0.004 });
        // twisted rod with an open lamp, its flame rising from the bowl
        const h = j.gripL;
        const a = add(h, [0, 0.055, 0]);
        const b: V3 = [h[0] - 0.025, 0.5, h[2] + 0.02];
        s.limb(a, b, 0.02, 0.018, { k: 0.002, folds: { n: 2, amp: 0.005, twist: 9 } });
        s.drum([b[0], 0.445, b[2]], [b[0], 0.495, b[2]], 0.078, { k: 0.003 });
        s.ring([b[0], 0.495, b[2]], 0.074, 0.0095, [0, 1, 0], { k: 0.002 });
        s.tube([[b[0], 0.52, b[2] + 0.0], [b[0] - 0.05, 0.52, b[2] + 0.01], [b[0] - 0.05, 0.47, b[2] + 0.01]], 0.012, { k: 0.002 });
        s.tube([[b[0] + 0.045, 0.49, b[2] + 0.03], [b[0] + 0.045, 0.53, b[2] + 0.03], [b[0] + 0.05, 0.565, b[2] + 0.03], [b[0] + 0.043, 0.61, b[2] + 0.03]], [0.014, 0.022, 0.018, 0.005], { k: 0.003 });
      });
    },
    (s) => {
      // ore crystals at the right, pick and shovel at the left
      const X = (x: number, y: number, z: number, L: number, r: number, rz: number, rx = 0) => {
        const a = (rz * Math.PI) / 180;
        const d = norm([-Math.sin(a), Math.cos(a), Math.sin((rx * Math.PI) / 180)]);
        s.limb([x, y, z], add([x, y, z], mul(d, L)), r, r * 0.92, { k: 0.002, folds: { n: 5, amp: r * 0.12 } });
        s.limb(add([x, y, z], mul(d, L)), add([x, y, z], mul(d, L + r * 1.5)), r * 0.85, 0.008, { k: 0.002, folds: { n: 5, amp: r * 0.1 } });
      };
      X(-0.27, 0.0, -0.13, 0.5, 0.055, 8);
      X(-0.33, 0.0, -0.02, 0.26, 0.05, 4);
      X(-0.24, 0.0, 0.03, 0.24, 0.045, -4);
      X(-0.4, 0.0, 0.08, 0.13, 0.055, 14, 10);
      X(-0.3, 0.0, 0.14, 0.08, 0.05, 25, 25);
      X(-0.38, 0.24, -0.02, 0.1, 0.045, 40, 10);
      X(-0.3, 0.24, 0.0, 0.17, 0.034, -48);
      X(-0.16, 0.0, -0.12, 0.34, 0.04, -14);
      s.limb([0.34, 0.0, -0.04], [0.42, 0.44, -0.12], 0.024, 0.022, { k: 0.003 });
      s.sheet([[[0.27, 0.12, 0.02], [0.32, 0.12, 0.06], [0.37, 0.12, 0.04]], [[0.24, 0.05, 0.06], [0.34, 0.05, 0.12], [0.45, 0.05, 0.08]], [[0.23, 0.01, 0.1], [0.36, 0.01, 0.17], [0.5, 0.01, 0.1]]], 0.026, { k: 0.004 });
      X(0.18, 0.0, -0.13, 0.4, 0.045, -8);
      X(0.03, 0.0, -0.16, 0.45, 0.05, 6);
    }),

  fig(15, 'Landsknecht', -412.06, 90.99, 'Anton Schmidgruber',
    'Landsknecht with an upturned moustache under a slashed beret heaped with ostrich plumes, in puffed and slashed doublet and breeches, his halberd held high at his right side and his left fist on his hip.',
    {
      dress: 'nude', girth: 1.02, muscle: 0.3, hair: 'short', beard: 'moustache', age: 0.4, head: { yaw: 4, pitch: 1 }, neck: 0.015, locks: { twirl: 1 }, traits: { nose: 1.1, hollow: 0.5, brow: 1.25, frown: 1 },
      pelvis: [0.02, 0.95, 0], side: 3,
      footL: [0.1, 0.07, -0.02], footR: [-0.29, 0.07, 0.14], kneeR: [-0.4, 0, 1], toes: 24,
      handR: [-0.5, 1.6, 0.16], elbowR: [-0.7, -1, 0.1], holdR: [-0.07, 1, 0],
      handL: [0.2, 1.07, 0.04], elbowL: [1, 0.3, -0.35], palmL: { palm: [-0.7, -0.1, -0.7], dir: [-0.6, -0.6, -0.5], curl: 0.9 },
    },
    (c) => {
      const { s, j, H, T, F } = c;
      c.f(() => {
        for (const sx of [-1, 1]) s.tube(spline([H(sx * 0.04, -0.07, 0.08), H(sx * 0.056, -0.068, 0.07), H(sx * 0.07, -0.05, 0.062), H(sx * 0.074, -0.034, 0.06)], 3), [0.009, 0.009, 0.0085, 0.008, 0.0075, 0.007, 0.006, 0.005, 0.0035, 0.002], { k: 0.003 });
        // coif with ties under a wide hat, its brim cut into flaps
        s.ell(H(0, 0.045, -0.02), [0.084, 0.09, 0.1], { k: 0.003 });
        s.ball(H(0, -0.05, 0.13), 0.098, { k: 0.002, cut: true });
        for (const sx of [-1, 1]) s.tube([H(sx * 0.078, 0.03, 0.0), H(sx * 0.082, -0.05, 0.005), H(sx * 0.07, -0.13, 0.03)], [0.02, 0.018, 0.012], { k: 0.005, squash: [sub(H(1, 0, 0), H(0, 0, 0)), 0.6] });
      });
      brimHat(c, 0.19, 0.1, 0.092, { lo: 0.085, bend: (a) => 0.06 + 0.02 * Math.cos((a * Math.PI) / 180) - 0.12 * Math.abs(Math.sin((a * Math.PI) / 180)) ** 2 + 0.008 * Math.sin((a * Math.PI) / 24), r2: (a) => 1 + 0.045 * Math.sin((a * Math.PI) / 30) });
      c.f(() => {
        // cuts in the brim
        for (const a of [-2.2, -1.75, -1.3, -0.8, 0.8, 1.25, 1.7, 2.15]) s.limb(H(Math.sin(a) * 0.15, 0.13 - 0.07 * Math.sin(a) ** 2, Math.cos(a) * 0.155 - 0.012), H(Math.sin(a) * 0.21, 0.15 - 0.13 * Math.sin(a) ** 2, Math.cos(a) * 0.22 - 0.012), 0.006, 0.0125, { k: 0.003, cut: true });
        // three ostrich plumes: over the crown, across the front, down behind the right ear
        plume(s, [H(0.08, 0.12, 0.03), H(0.07, 0.19, 0.04), H(-0.02, 0.225, 0.045), H(-0.11, 0.18, 0.04), H(-0.15, 0.12, 0.04)], 0.04);
        plume(s, [H(0.1, 0.12, -0.02), H(0.12, 0.2, -0.03), H(0.05, 0.26, -0.03), H(-0.05, 0.27, -0.03), H(-0.1, 0.22, -0.03)], 0.042);
        plume(s, [H(-0.05, 0.15, -0.03), H(-0.15, 0.17, -0.01), H(-0.215, 0.08, 0.0), H(-0.235, -0.03, 0.01), H(-0.215, -0.13, 0.03), H(-0.165, -0.15, 0.05), H(-0.15, -0.115, 0.055)], 0.036);
      });
      // slashed doublet, cord round the neck, bloused shirt above the belt
      shirt(c, 0.46, { folds: 14, amp: 0.006, blouse: 0.03, waist: 0.142 });
      c.p(() => {
        // slashes running down to his right
        for (let i = 0; i < 7; i++) for (const [q, cut] of [[0, true], [0.016, false]] as const) {
          const x = -0.1 + i * 0.038;
          const y = 0.375 + Math.min(0, 0.03 - i * 0.004);
          crease(c, [[x + 0.05 + q, y + 0.035], [x + 0.012 + q, y - 0.02], [x - 0.035 + q, y - 0.085]], cut ? 0.0125 : 0.0145, { k: 0.004, cut, d: cut ? 0.006 : -0.004 });
        }
      });
      s.tube(girdle(c, 0.44, 0.0, 14, -52, 52), 0.0115, { k: 0.004 });
      s.tube(girdle(c, 0.205, 0.0), 0.012, { k: 0.004 });
      kilt(c, 1.0, { y0: 0.2, folds: 20, amp: 0.022, flare: 0.012, seed: 4, hem: 0.004 });
      c.p(() => {
        const g = Array.from({ length: 19 }, (_, i): V3 => {
          const a = ((i / 18) * 2 - 1) * 1.7;
          return add(j.neck, [Math.sin(a) * 0.072, -0.002 - 0.03 * Math.cos(a), 0.012 + Math.cos(a) * 0.072]);
        });
        g.forEach((p) => s.ball(p, 0.0115, { k: 0.003 }));
      });
      // puffed sleeves slit into panes, in two tiers
      for (const sg of [1, -1] as const) {
        c.p(() => {
          around(s, [onArm(j, sg, 0.0), onArm(j, sg, 0.22), add(onArm(j, sg, 0.6), [0, -0.012, 0]), add(onArm(j, sg, 0.93), [0, -0.012, 0]), onArm(j, sg, 1.08)], [0.072, 0.106, 0.13, 0.11, 0.062], { folds: 9, amp: 0.024, top: 0.8, seed: 5 + sg, clear: 0, drift: 1.1 });
          // openings showing the lining
          const d = norm(sub(onArm(j, sg, 0.9), onArm(j, sg, 0.1)));
          const x = norm(cross(d, [0, 0.2, 1]));
          const y = cross(d, x);
          for (let i = 0; i < 7; i++) {
            const o = (t: number, r: number): V3 => add(onArm(j, sg, t), add(mul(x, Math.cos(i * 0.9 + t * 0.7) * r), mul(y, Math.sin(i * 0.9 + t * 0.7) * r)));
            s.tube(spline([o(0.3, 0.116), o(0.55, 0.134), o(0.8, 0.126)], 3), [0.006, 0.011, 0.015, 0.017, 0.015, 0.011, 0.006], { k: 0.005, cut: true });
          }
        });
        panes(c, [onArm(j, sg, 1.05), onArm(j, sg, 1.2), onArm(j, sg, 1.45), onArm(j, sg, 1.7), onArm(j, sg, 1.82)], [0.062, 0.092, 0.098, 0.072, 0.046], 7, 0.44);
        s.ring(onArm(j, sg, 1.07), 0.062, 0.012, norm(sub(onArm(j, sg, 1.4), onArm(j, sg, 0.6))), { k: 0.004 });
        for (let i = 0; i < 9; i++) {
          const a = i * 0.7;
          const d = norm(sub(onArm(j, sg, 2), onArm(j, sg, 1)));
          const x = norm(cross(d, [0.3, 0, 1]));
          const y = cross(d, x);
          s.ball(add(onArm(j, sg, 1.86), add(mul(x, Math.cos(a) * 0.048), mul(y, Math.sin(a) * 0.048))), 0.017, { k: 0.006 });
        }

      }
      // slashed trunk hose, scalloped edge on the left thigh; plain breech gathered at the right knee, slashed bands at the left
      s.ell(add(j.pelvis, [0, -0.02, 0]), [0.16, 0.11, 0.13], { k: 0.03 });
      for (const sg of [1, -1] as const) {
        const [K] = leg(j, sg);
        const P = add(j.pelvis, [sg * 0.08, 0.03, 0]);
        panes(c, [P, lerp(P, K, 0.15), lerp(P, K, 0.34), lerp(P, K, 0.42)], [0.09, 0.125, 0.128, 0.094], 12, 0.44);
      }
      {
        const [K, A] = leg(j, 1);
        const P = add(j.pelvis, [0.08, 0.03, 0]);
        const q = (t: number) => (t < 1 ? lerp(P, K, t) : lerp(K, A, t - 1));
        const ax = norm(sub(P, K));
        s.limb(q(0.4), q(0.95), 0.086, 0.068, { k: 0.008 });
        for (let i = 0; i < 9; i++) s.ell(add(q(0.47), [Math.sin(i * 0.7) * 0.1, -0.01, Math.cos(i * 0.7) * 0.1]), [0.032, 0.034, 0.032], { k: 0.005 });
        for (const [t, r] of [[0.72, 0.086], [0.94, 0.078], [1.18, 0.068]]) {
          panes(c, [q(t - 0.045), q(t), q(t + 0.05)], [r * 0.88, r * 1.02, r * 0.88], 12, 0.42);
          s.ring(q(t - 0.055), r * 0.92, 0.0105, ax, { k: 0.003 });
          s.ring(q(t + 0.06), r * 0.88, 0.0105, ax, { k: 0.003 });
        }
      }
      breech(c, -1, 0.14, 0.098, 0.078, { amp: 0.016, folds: 8 });
      {
        const [K, A] = leg(j, -1);
        for (const t of [0.13, 0.17]) s.ring(lerp(K, A, t), 0.066, 0.012, norm(sub(K, A)), { k: 0.004 });
      }
      for (const sg of [1, -1] as const) {
        const [K, A] = leg(j, sg);
        for (let i = 0; i < 5; i++) s.ring(lerp(K, A, 0.4 + i * 0.13), 0.052 - i * 0.003, 0.006, norm([i % 2 ? 0.16 : -0.16, 1, 0.08]), { k: 0.009 });
        s.ball(add(lerp(K, A, 0.3), [sg * 0.055, 0, 0.0]), 0.02, { k: 0.004 });
        s.tube([add(lerp(K, A, 0.3), [sg * 0.058, 0, 0.0]), add(lerp(K, A, 0.42), [sg * 0.068, 0, 0.012])], 0.012, { k: 0.004 });
      }
      // sword belts crossing the hips
      s.tube(spline([F(-0.15, 0.08, 0.004), F(-0.05, 0.05, 0.006), F(0.06, 0.0, 0.006), F(0.14, -0.05, 0.004)], 3), 0.019, { k: 0.004, squash: [[0, 0, 1], 0.6] });
      s.tube(spline([F(-0.05, 0.12, 0.004), F(0.05, 0.05, 0.008), F(0.14, -0.02, 0.004)], 3), 0.016, { k: 0.004, squash: [[0, 0, 1], 0.6] });
      c.p(() => {
        s.slab(F(0.07, 0.02, 0.02), [0.05, 0.05, 0.018], 0.006, { k: 0.002, rz: -30 });
        // katzbalger slung at the left hip, hilt forward, S-shaped guard
        const g: V3 = [0.33, 0.83, 0.13];
        const d = norm([-0.75, -0.18, -0.6]);
        s.limb(add(g, mul(d, -0.08)), add(g, mul(d, 0.06)), 0.024, 0.017, { k: 0.002 });
        s.ball(add(g, mul(d, -0.09)), 0.031, { k: 0.003 });
        const q = add(g, mul(d, 0.075));
        s.tube(spline([add(q, [0.03, 0.045, 0.045]), add(q, [-0.03, 0.055, 0.02]), q, add(q, [0.03, -0.055, -0.01]), add(q, [-0.03, -0.055, 0.045])], 3), 0.013, { k: 0.002 });
        bar(s, q, add(q, mul(d, 0.62)), 0.06, 0.03, [0, 1, 0], 0.05);
        // halberd: long flat shaft, socketed axe head with a hooked fluke and a long spike
        const h = j.gripR;
        const u = norm([-0.075, 1, 0]);
        const at = (y: number) => add(h, mul(u, y));
        const foot: V3 = [-0.36, 0.05, 0.2];
        s.limb(foot, h, 0.021, 0.022, { k: 0.002 });
        s.limb(h, at(0.5), 0.023, 0.022, { k: 0.002 });
        for (const y of [0.1, 0.2, 0.3, 0.42]) s.ring(at(y), 0.022, 0.0075, u, { k: 0.002 });
        const x = norm(cross(u, [0, 0, 1]));
        const P = (a: number, y: number): V3 => add(at(y), mul(x, a));
        s.sheet([[P(0.0, 0.72), P(-0.05, 0.74), P(-0.17, 0.83)], [P(0.0, 0.64), P(-0.06, 0.645), P(-0.135, 0.68)], [P(0.0, 0.56), P(-0.05, 0.555), P(-0.09, 0.53)], [P(0.0, 0.52), P(-0.025, 0.5), P(-0.05, 0.42)]], 0.022, { k: 0.003 });
        s.sheet([[P(0.0, 0.7), P(0.05, 0.7), P(0.1, 0.735)], [P(0.0, 0.62), P(0.055, 0.63), P(0.125, 0.6)]], 0.02, { k: 0.003 });
        s.limb(at(0.48), at(0.74), 0.024, 0.021, { k: 0.003 });
        s.limb(at(0.74), at(1.2), 0.022, 0.006, { k: 0.003 });
      });
    },
    (s) => {
      // wattle fence behind, a cloth bundle at the left
      for (let i = 0; i < 6; i++) {
        const x = -0.42 + i * 0.17;
        s.limb([x, 0.0, -0.22], [x + 0.01, 0.52 - (i % 2) * 0.05, -0.22], 0.026, 0.024, { k: 0.004 });
        for (const y of [0.18, 0.36]) s.ring([x, y, -0.22], 0.03, 0.008, [0, 1, 0.1], { k: 0.003 });
      }
      for (let r = 0; r < 9; r++) s.tube(Array.from({ length: 13 }, (_, i): V3 => [-0.46 + i * 0.077, 0.04 + r * 0.05 + 0.012 * Math.sin(i * 1.5 + r * 2), -0.22 + 0.036 * Math.sin((i * 0.077 * Math.PI) / 0.17 + r * Math.PI)]), 0.0165, { k: 0.003 });
      for (let i = 0; i < 5; i++) s.ell([0.36 + (i % 3) * 0.05 - 0.05, 0.07 + Math.floor(i / 3) * 0.08, 0.0 + (i % 2) * 0.07], [0.08, 0.05, 0.06], { k: 0.008, rz: i * 40 });
    }),

  fig(16, 'Wallensteinischer Soldat', -418.5, 92.52, 'Franz Koch',
    'Musketeer of the Thirty Years\' War with long hair, upturned moustache and goatee under a broad hat turned up on one side, in a buttoned coat and wide-topped boots, the bandolier hung with powder charges, his right hand on the muzzle of his grounded musket.',
    {
      dress: 'nude', girth: 1.08, muscle: 0.3, hair: 'long', beard: 'goatee', age: 0.5, head: { yaw: -14, pitch: -3, tilt: -6 }, neck: 0.02, locks: { ends: -0.235, wave: 0.014, twirl: 0.8, span: 0.8 }, traits: { nose: 1.18, brow: 1.25, hollow: 0.4, frown: 1, smile: 0.3 },
      footR: [-0.13, 0.07, 0.03], footL: [0.22, 0.07, 0.14], kneeL: [0.35, 0, 1], toes: 20,
      handR: [-0.42, 1.06, 0.24], elbowR: [-1, -0.3, -0.3], holdR: [-0.1, 0.98, 0.05], gripRadius: 0.032,
      handL: [0.25, 1.1, 0.24], elbowL: [1, -0.4, -0.3], palmL: { palm: [-0.35, -0.2, -0.9], dir: [-0.85, -0.4, 0.2], curl: 0.8, spread: 0.2 },
    },
    (c) => {
      const { s, j, H, T, F } = c;
      c.f(() => {
        for (const sx of [-1, 1]) s.tube(spline([H(sx * 0.038, -0.068, 0.081), H(sx * 0.054, -0.066, 0.071), H(sx * 0.064, -0.05, 0.065), H(sx * 0.062, -0.036, 0.066)], 3), [0.008, 0.008, 0.0075, 0.007, 0.0065, 0.006, 0.005, 0.004, 0.003, 0.002], { k: 0.003 });
      });
      // broad felt hat tipped back, drooping on the left where a plume wraps the brim
      brimHat(c, 0.245, 0.11, 0.094, { lo: 0.082, bend: (a) => 0.015 + 0.08 * Math.cos((a * Math.PI) / 180) - 0.085 * Math.cos(((a - 100) * Math.PI) / 180) + 0.006 * Math.sin((a * Math.PI) / 45), dent: 0.045 });
      c.f(() => plume(s, [H(0.06, 0.15, 0.06), H(0.14, 0.13, 0.02), H(0.2, 0.09, -0.03), H(0.235, 0.05, -0.09), H(0.22, 0.03, -0.15)], 0.05));
      // long buff coat, open below, standing collar and shoulder wings
      shirt(c, 0.53, { folds: 9, amp: 0.008, w: 0.198, waist: 0.17, blouse: 0.012, top: 0.6 });
      kilt(c, 0.63, { w: 0.172, folds: 7, amp: 0.013, flare: 0.05, top: 0.3, seed: 8, hem: 0.002 });
      c.f(() => {
        s.limb(H(0, -0.13, 0.0), add(j.neck, [0, -0.015, 0.005]), 0.06, 0.07, { k: 0.004 });
        s.limb(H(0, -0.1, 0.075), add(j.neck, [0, -0.02, 0.1]), 0.014, 0.02, { k: 0.004, cut: true });
      });
      for (const sg of [1, -1] as const) {
        around(s, [onArm(j, sg, -0.02), onArm(j, sg, 0.14), add(onArm(j, sg, 0.3), [sg * 0.012, 0.0, 0])], [0.08, 0.094, 0.108], { folds: 4, amp: 0.006, clear: 0.004 });
        around(s, [onArm(j, sg, 0.15), onArm(j, sg, 0.6), add(onArm(j, sg, 1.02), [0, -0.018, 0]), add(onArm(j, sg, 1.4), [0, -0.01, 0]), onArm(j, sg, 1.62)], [0.07, 0.085, 0.09, 0.075, 0.06], { folds: 7, amp: 0.018, top: 0.7, seed: 5 + sg });
        around(s, [onArm(j, sg, 1.5), onArm(j, sg, 1.72), onArm(j, sg, 1.9)], [0.072, 0.08, 0.084], { folds: 3, amp: 0.005, clear: 0.004 });
        breech(c, sg, 0.2, 0.108, 0.108, { amp: 0.024, folds: 8 });
        const [K, A] = leg(j, sg);
        s.ring(lerp(K, A, 0.2), 0.066, 0.013, norm(sub(K, A)), { k: 0.005 });
        s.limb(lerp(K, A, 0.22), A, 0.06, 0.05, { k: 0.012, wrinkle: { n: 6, amp: 0.006, phase: sg } });
        for (let i = 0; i < 5; i++) s.ring(lerp(K, A, 0.45 + i * 0.13), 0.055 - i * 0.002, 0.008, norm([i % 2 ? 0.22 : -0.22, 1, 0.12]), { k: 0.01 });
        const d: V3 = [sg * 0.3, 0, 0.95];
        s.limb(add(A, add(mul(d, 0.03), [0, -0.01, 0])), add(A, add(mul(d, 0.13), [0, -0.035, 0])), 0.05, 0.034, { k: 0.012 });
        s.slab(add(A, add(mul(d, 0.05), [0, -0.06, 0])), [0.095, 0.02, 0.27], 0.008, { k: 0.003, ry: sg * 17 });
      }
      c.p(() => {
        s.tube([0.5, 0.4, 0.3, 0.2, 0.1, 0.0, -0.1, -0.2, -0.3].map((y) => F(0.022, y, -0.003)), 0.009, { k: 0.004 });
        for (let i = 0; i < 9; i++) s.ball(F(0.0, 0.5 - i * 0.066, 0.003), 0.0125, { k: 0.002 });
      });
      // broad bandolier from the left shoulder, hung with powder charges and a bullet pouch
      const W: Array<[number, number]> = [[0.14, 0.52], [0.09, 0.44], [0.03, 0.36], [-0.04, 0.28], [-0.1, 0.21], [-0.16, 0.15]];
      const B = W.map(([x, y]) => F(x, y, 0.006));
      s.sheet([B.map((p) => add(p, [0.014, 0.03, -0.002])), B, B.map((p) => add(p, [-0.014, -0.03, -0.002]))], 0.022, { k: 0.003 });
      c.p(() => {
        for (const [i, t] of [0.18, 0.46, 0.6, 0.76].entries()) {
          const k = t * (B.length - 1);
          const p = add(lerp(B[Math.floor(k)], B[Math.min(B.length - 1, Math.floor(k) + 1)], k % 1), [0, -0.02, 0.018]);
          const e = add(p, [0.002, -0.125 - (i % 2) * 0.02, 0.012]);
          s.limb(p, lerp(p, e, 0.4), 0.006, 0.006, { k: 0.002 });
          s.limb(lerp(p, e, 0.36), lerp(p, e, 0.52), 0.013, 0.015, { k: 0.002 });
          s.limb(lerp(p, e, 0.52), e, 0.021, 0.024, { k: 0.003 });
          s.ring(lerp(p, e, 0.52), 0.019, 0.007, [0, 1, 0], { k: 0.002 });
        }
        s.ell(add(B[4], [-0.03, -0.085, 0.022]), [0.048, 0.056, 0.036], { k: 0.004 });
        s.tube([add(B[4], [-0.075, -0.06, 0.04]), add(B[4], [-0.03, -0.075, 0.062]), add(B[4], [0.012, -0.06, 0.05])], 0.008, { k: 0.003 });
        // coil of match cord under the left hand, ends hanging
        const g = j.gripL;
        for (let i = 0; i < 5; i++) s.ring(add(g, [-0.075 + i * 0.012, 0.05 - i * 0.004, 0.022 - i * 0.008]), 0.05 + (i % 2) * 0.008, 0.0115, norm([0.55, 0.12 * (i - 2), 0.8]), { k: 0.002 });
        // hanks of it hanging in loops down the hip
        for (let i = 0; i < 6; i++) {
          const x = 0.0 + (i % 3) * 0.03 + (i > 2 ? 0.05 : 0);
          const y = i > 2 ? -0.38 - (i % 2) * 0.03 : -0.2 - (i % 2) * 0.025;
          s.tube(spline([add(g, [0.02 + i * 0.008, -0.03, 0.0]), add(g, [x, -0.1, -0.005]), add(g, [x + 0.01, y + 0.03, -0.012 - (i > 2 ? 0.03 : 0)]), add(g, [x + 0.022, y, -0.012 - (i > 2 ? 0.03 : 0)]), add(g, [x + 0.024, y + 0.05, -0.034 - (i > 2 ? 0.03 : 0)])], 3), 0.0112, { k: 0.002 });
        }
        // musket: butt on the ground, flared muzzle in the right hand
        const m = j.gripR;
        const b: V3 = [-0.3, 0.03, 0.27];
        const d = norm(sub(m, b));
        musket(s, b, add(m, mul(d, 0.13)), [1, 0, 0.3], 0.052);
      });
    },
    (s) => {
      // fascines of knotty stakes behind, cartwheel at the right
      for (const [x0, n] of [[-0.3, 4], [0.02, 4], [0.27, 5]] as const) for (let i = 0; i < n; i++) {
        const x = x0 + i * 0.055;
        const y = 0.52 + ((i * 7) % 3) * 0.05;
        s.tube([[x, 0.0, -0.2], [x + 0.008, y * 0.35, -0.19 + (i % 2) * 0.03], [x - 0.006, y * 0.7, -0.2], [x + 0.004, y, -0.19]], [0.028, 0.026, 0.029, 0.025], { k: 0.004 });
        for (const t of [0.3, 0.6, 0.85]) s.ring([x, y * t, -0.195 + (i % 2) * 0.012], 0.029, 0.0075, [0.2, 1, 0], { k: 0.003 });
      }
      s.ring([-0.38, 0.2, -0.02], 0.2, 0.03, [0.55, 0, 1], { k: 0.004 });
      for (let i = 0; i < 6; i++) s.limb([-0.38, 0.2, -0.02], [-0.38 + Math.cos(i * 1.05) * 0.17, 0.2 + Math.sin(i * 1.05) * 0.2, -0.02 - Math.cos(i * 1.05) * 0.095], 0.018, 0.016, { k: 0.004 });
      s.ball([-0.38, 0.2, -0.02], 0.045, { k: 0.004 });
    }),

  fig(17, 'Pole (1683)', -425.04, 93.51, 'Anton Brenek',
    'Polish warrior of the 1683 relief of Vienna with a long drooping moustache, under a fur cap with ear flaps and a tall feather, in scale armour with an animal pelt over his shoulder, his right hand on a captured Turkish standard and his left on his sabre.',
    {
      dress: 'nude', girth: 1.06, muscle: 0.4, hair: 'none', beard: 'drooping', age: 0.5, head: { yaw: -8, pitch: -12, tilt: -4 }, neck: 0.035, locks: { droop: 0.5 }, traits: { nose: 1.12, long: 1.07, hollow: 0.8, brow: 1.2, frown: 0.7 },
      footR: [-0.07, 0.07, 0.0], footL: [0.23, 0.07, 0.16], kneeL: [0.35, 0, 1], toes: 20,
      handR: [-0.5, 0.92, 0.22], elbowR: [-0.6, -0.4, -0.8], palmR: { palm: [0.1, -1, 0.15], dir: [-0.45, -0.3, 0.85], curl: 0.95 },
      handL: [0.12, 1.09, 0.24], elbowL: [1, -0.1, -0.5], holdL: [-0.42, 0.88, 0.12],
    },
    (c) => {
      const { s, j, H, T, F } = c;
      // fur cap with long flaps, a jewel holding tall feathers
      c.f(() => {
        s.limb(H(0, 0.07, -0.015), H(0, 0.12, -0.02), 0.094, 0.08, { k: 0.01 });
        s.ball(H(0, -1.44, 0.0), 1.5, { k: 0.002, cut: true });
        s.limb(H(0, 0.12, -0.02), H(-0.02, 0.17, -0.03), 0.08, 0.05, { k: 0.01 });
        for (let i = 0; i < 90; i++) {
          const a = i * 2.4;
          const t = (i * 0.7548) % 1;
          const y = 0.045 + t * 0.12;
          const r = 0.097 - 0.03 * t ** 2;
          const P = (q: number, dy: number) => H(Math.sin(a) * (r + q), y + dy, Math.cos(a) * (r + q) * 1.1 - 0.018);
          s.tube([P(-0.008, -0.012), P(0.001, 0.012), P(-0.004, 0.042)], [0.011, 0.0125, 0.004], { k: 0.004 });
        }
        // the fur stands up in points round the crown
        for (const [a, y, l] of [[-1.3, 0.12, 0.13], [-0.75, 0.14, 0.09], [-2.2, 0.12, 0.12], [-0.15, 0.14, 0.11], [1.5, 0.12, 0.08], [2.7, 0.13, 0.1]]) {
          const P = (r: number, h: number) => H(Math.sin(a) * r, y + h, Math.cos(a) * r - 0.02);
          for (const q of [-0.018, 0, 0.018]) s.tube(spline([add(P(0.07, 0), mul(sub(H(1, 0, 0), H(0, 0, 0)), q)), add(P(0.085, l * 0.45), mul(sub(H(1, 0, 0), H(0, 0, 0)), q * 0.7)), P(0.072 + Math.abs(q) * 0.3, l * (1 - Math.abs(q) * 9))], 3), [0.022, 0.023, 0.022, 0.019, 0.015, 0.01, 0.004], { k: 0.004 });
        }
        for (const sx of [-1, 1]) {
          const u = sub(H(1, 0, 0), H(0, 0, 0));
          s.tube(spline([H(sx * 0.083, 0.06, 0.0), H(sx * 0.092, -0.03, 0.0), H(sx * 0.092, -0.12, -0.01), H(sx * 0.108, -0.215, -0.035)], 3), [0.028, 0.03, 0.032, 0.034, 0.036, 0.037, 0.036, 0.032, 0.024, 0.01], { k: 0.006, squash: [u, 0.62] });
        }
        s.drum(H(0.01, 0.105, 0.09), H(0.01, 0.107, 0.106), 0.022, { k: 0.002 });
        s.ball(H(0.01, 0.107, 0.108), 0.0125, { k: 0.002 });
        for (const [x, y, z, w] of [[0.02, 0.34, 0.03, 0.022], [0.055, 0.28, 0.06, 0.018], [-0.02, 0.27, 0.05, 0.016], [0.085, 0.22, 0.07, 0.014]]) {
          const q = spline([H(0.01, 0.12, 0.092), H(0.01 + x * 0.4, 0.12 + (y - 0.12) * 0.5, 0.085), H(x, y, z)], 4);
          s.tube(q, q.map((_, i) => 0.007 + w * Math.sin((i / (q.length - 1)) * 2.9) ** 2), { k: 0.002, squash: [sub(H(0, 0, 1), H(0, 0, 0)), 0.5] });
        }
      });
      // long moustache ends
      c.f(() => {
        for (const sx of [-1, 1]) s.tube(spline([H(sx * 0.012, -0.056, 0.098), H(sx * 0.036, -0.068, 0.092), H(sx * 0.053, -0.1, 0.084), H(sx * 0.06, -0.14, 0.08)], 3), [0.009, 0.0105, 0.0115, 0.012, 0.012, 0.0115, 0.011, 0.0095, 0.007, 0.004], { k: 0.003 });
      });
      // coat: long skirt parting over the boots, sleeves to the bracers
      kilt(c, 0.24, { w: 0.155, folds: 12, amp: 0.036, top: 0.3, flare: 0.075, seed: 19, hem: 0.03, fwd: 0.03 });
      for (const sg of [1, -1] as const) around(s, [onArm(j, sg, 0.05), onArm(j, sg, 0.5), add(onArm(j, sg, 1.02), [0, -0.01, 0]), onArm(j, sg, 1.3)], [0.07, 0.066, 0.062, 0.052], { folds: 5, amp: 0.012, top: 0.6, seed: 5 + sg });
      // scale coat, its lower edge in points
      s.limb(T(0, 0.42, 0.005), T(0, 0.2, 0.005), 0.165, 0.152, { k: 0.03, squash: [[0, 0, 1], 0.84] });
      s.limb(T(0, 0.12, 0.005), T(0, 0.0, 0.01), 0.15, 0.178, { k: 0.02, squash: [[0, 0, 1], 0.88] });
      c.p(() => {
        scales(c, 0.5, 0.17, 0.034);
        scales(c, 0.1, -0.1, 0.034);
        for (const p of girdle(c, -0.13, 0.008, 8, -100, 100)) {
          const q = norm([p[0] - j.pelvis[0], 0, p[2] - j.pelvis[2]]);
          const x = norm(cross([0, 1, 0], q));
          s.sheet([[add(p, mul(x, -0.042)), p, add(p, mul(x, 0.042))].map((v) => add(v, [0, 0.03, 0])) as V3[], [add(p, mul(x, -0.022)), p, add(p, mul(x, 0.022))].map((v) => add(v, [0, -0.02, 0])) as V3[], [add(p, [0, -0.06, 0]), add(p, [0, -0.062, 0]), add(p, [0, -0.06, 0])]], 0.02, { k: 0.003 });
        }
        for (const sg of [-1] as const) for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) {
          const a = onArm(j, sg, 0.1 + r * 0.14);
          const d = norm(sub(onArm(j, sg, 1), onArm(j, sg, 0)));
          const x = norm(cross(d, [0, 0, 1]));
          const y = cross(d, x);
          const t = (i + (r & 1) * 0.5) * 1.05;
          const o = add(mul(x, Math.cos(t)), mul(y, Math.sin(t)));
          s.ell(add(a, mul(o, 0.091)), [0.027, 0.0115, 0.03], { k: 0.002, basis: [cross(o, d), o, d] });
        }
        // bracers
        for (const sg of [1, -1] as const) {
          s.limb(onArm(j, sg, 1.2), onArm(j, sg, 1.82), 0.056, 0.044, { k: 0.003 });
          for (const t of [1.2, 1.78]) s.ring(onArm(j, sg, t), t < 1.5 ? 0.056 : 0.046, 0.01, norm(sub(onArm(j, sg, 2), onArm(j, sg, 1))), { k: 0.002 });
          s.ell(onArm(j, sg, 1.1), [0.05, 0.05, 0.05], { k: 0.01 });
        }
      });
      belt(c, 0.022, 0.135);
      c.p(() => {
        s.ring(F(-0.01, 0.135, 0.01), 0.03, 0.0095, [0, 0, 1], { k: 0.002 });
        s.ball(F(-0.01, 0.135, 0.006), 0.016, { k: 0.003 });
      });
      // pelt: over the left shoulder and arm, a strip across the breast and down the right side, long behind
      const g1 = drape(s, [
        [T(-0.13, 0.5, 0.13), T(-0.02, 0.53, 0.12), T(0.09, 0.57, 0.05), T(0.05, 0.59, -0.08)],
        [T(-0.09, 0.42, 0.16), T(0.05, 0.44, 0.16), T(0.21, 0.53, 0.05), T(0.14, 0.52, -0.13)],
        [T(0.03, 0.38, 0.165), T(0.17, 0.37, 0.15), T(0.29, 0.42, 0.04), T(0.2, 0.4, -0.15)],
      ], { folds: 4, amp: 0.02, seed: 7 });
      const g2 = drape(s, [
        [T(0.27, 0.44, 0.0), T(0.24, 0.45, -0.08), T(0.05, 0.46, -0.16)],
        [[0.42, 1.12, 0.0], [0.34, 1.1, -0.13], [0.08, 1.08, -0.21]],
        [[0.42, 0.78, 0.0], [0.34, 0.72, -0.14], [0.08, 0.7, -0.22]],
        [[0.38, 0.4, 0.02], [0.33, 0.3, -0.12], [0.1, 0.35, -0.22]],
      ], { folds: 5, amp: 0.035, top: 0.3, seed: 9, hem: 0.07 });
      const g3 = drape(s, [
        [T(-0.09, 0.5, 0.13), T(-0.14, 0.51, 0.1), T(-0.17, 0.5, 0.05)],
        [T(-0.13, 0.32, 0.16), T(-0.18, 0.32, 0.12), T(-0.2, 0.33, 0.05)],
        [T(-0.17, 0.08, 0.17), T(-0.22, 0.08, 0.12), T(-0.24, 0.1, 0.04)],
        [T(-0.21, -0.18, 0.18), T(-0.26, -0.2, 0.12), T(-0.28, -0.16, 0.03)],
        [T(-0.23, -0.38, 0.17), T(-0.26, -0.4, 0.12), T(-0.28, -0.36, 0.05)],
      ], { folds: 3, amp: 0.016, seed: 3, hem: 0.05 });
      c.p(() => {
        shag(c, g1, 110, 0.095, 0.014);
        shag(c, g2, 110, 0.12, 0.016);
        shag(c, g3, 80, 0.09, 0.0135);
        // the animal's flattened head lies on the breast, muzzle to the clasp
        const at = (x: number, y: number, z: number) => T(x, y, z);
        const top = [[0.12, 0.525, 0.1], [0.06, 0.505, 0.15], [0.0, 0.47, 0.175], [-0.05, 0.435, 0.18]].map(([x, y, z]) => at(x, y, z));
        s.tube(top, [0.062, 0.058, 0.04, 0.024], { k: 0.01 });
        s.ball(at(-0.068, 0.43, 0.19), 0.019, { k: 0.005 });
        s.tube(spline([at(-0.045, 0.415, 0.205), at(0.0, 0.43, 0.212), at(0.05, 0.45, 0.2)], 3), 0.0075, { k: 0.003, cut: true });
        for (const [x, y, z] of [[0.028, 0.51, 0.202], [0.012, 0.462, 0.215]]) {
          s.ell(at(x, y, z), [0.02, 0.0085, 0.0125], { k: 0.003, cut: true, rz: 20 });
          s.tube([at(x - 0.018, y + 0.008, z + 0.001), at(x, y + 0.016, z + 0.002), at(x + 0.022, y + 0.016, z - 0.004)], [0.007, 0.0105, 0.007], { k: 0.004 });
        }
        for (const [x, y, z] of [[0.1, 0.575, 0.12], [0.115, 0.49, 0.17]]) s.tube([at(x - 0.01, y - 0.015, z), at(x + 0.012, y + 0.012, z + 0.008), at(x + 0.05, y + 0.02, z)], [0.022, 0.021, 0.006], { k: 0.004 });
        for (let i = 0; i < 9; i++) s.tube([at(-0.035 + i * 0.022, 0.412 + i * 0.007, 0.195 - i * 0.003), at(-0.03 + i * 0.024, 0.385 + i * 0.006, 0.203 - i * 0.003), at(-0.02 + i * 0.026, 0.355 + i * 0.006 - 0.01 * (i % 2), 0.195)], [0.013, 0.0125, 0.004], { k: 0.003 });
        // paws at the lower ends
        for (const p of [at(-0.25, -0.42, 0.16), [0.4, 0.5, 0.05] as V3]) {
          s.ell(p, [0.032, 0.045, 0.03], { k: 0.008 });
          for (const x of [-0.02, 0, 0.02]) s.limb(add(p, [x, -0.03, 0.01]), add(p, [x * 1.3, -0.065, 0.016]), 0.0145, 0.007, { k: 0.003 });
        }
        for (const g of [g2, g3]) g[g.length - 1].forEach((p, i, a) => i % 2 || s.tube([add(p, [0, 0.03, 0]), add(p, [0.005, -0.03, 0.01]), add(p, [i < a.length / 2 ? -0.01 : 0.01, -0.08, 0.005])], [0.02, 0.02, 0.006], { k: 0.004 }));
        // clasp, sabre in its curved scabbard with hooked hilt
        s.ball(F(-0.09, 0.47, 0.03), 0.026, { k: 0.003 });
        const g = j.gripL;
        const d = norm([0.42, -0.88, -0.12]);
        s.limb(add(g, mul(d, -0.06)), add(g, mul(d, 0.07)), 0.02, 0.02, { k: 0.002 });
        s.tube([add(g, mul(d, -0.06)), add(g, add(mul(d, -0.09), [0.01, 0, 0.0])), add(g, add(mul(d, -0.085), [0.045, 0.0, 0.0]))], [0.021, 0.022, 0.014], { k: 0.003 });
        const q = add(g, mul(d, 0.08));
        const x = norm(cross(d, [0, 0, 1]));
        s.limb(add(q, mul(x, -0.07)), add(q, mul(x, 0.07)), 0.013, 0.013, { k: 0.003 });
        const L = spline([q, add(g, [0.1, -0.24, -0.01]), add(g, [0.2, -0.48, -0.04]), add(g, [0.34, -0.7, -0.07]), add(g, [0.42, -0.79, -0.08])], 4);
        s.tube(L, L.map((_, i) => 0.032 + 0.006 * Math.min(1, i / 12)), { k: 0.003, squash: [[0, 0, 1], 0.55] });
        for (const i of [1, 5, 9, 14]) s.ring(L[i], 0.033, 0.009, norm(sub(L[i + 1], L[i - 1])), { k: 0.002 });
        // captured standard turned upside down under the right hand: knops, cross-shaped boss and crescent near the ground
        const h = add(j.gripR, [0.0, 0.0, 0.0]);
        const e: V3 = [-0.24, 0.02, 0.3];
        const u = norm(sub(e, h));
        s.limb(h, e, 0.026, 0.028, { k: 0.002 });
        s.ball(add(h, mul(u, -0.01)), 0.034, { k: 0.003 });
        for (const t of [0.16, 0.2, 0.5, 0.72, 0.76]) s.ring(lerp(h, e, t), 0.029, 0.011, u, { k: 0.002 });
        const m = lerp(h, e, 0.84);
        const v = norm(cross(u, [0, 0, 1]));
        for (const sx of [-1, 1]) s.limb(m, add(m, mul(v, sx * 0.13)), 0.027, 0.034, { k: 0.002 });
        s.drum(m, add(m, [0, 0.01, 0.04]), 0.042, { k: 0.002 });
        s.ball(add(m, [0, 0.012, 0.045]), 0.02, { k: 0.002 });
        const cc = add(lerp(h, e, 0.66), [-0.09, 0, -0.02]);
        s.tube(Array.from({ length: 9 }, (_, i): V3 => add(cc, [0.055 * Math.cos(1.2 + i * 0.48), 0.062 * Math.sin(1.2 + i * 0.48), 0])), [0.005, 0.011, 0.015, 0.018, 0.019, 0.018, 0.015, 0.011, 0.005], { k: 0.002 });
        s.limb(cc, lerp(h, e, 0.7), 0.01, 0.01, { k: 0.002 });
      });
      // soft wrinkled boots
      for (const sg of [1, -1] as const) {
        const [K, A] = leg(j, sg);
        s.limb(lerp(K, A, 0.3), A, 0.066, 0.05, { k: 0.01 });
        for (let i = 0; i < 6; i++) s.ring(lerp(K, A, 0.42 + i * 0.1), 0.062 - i * 0.002, 0.0115, norm([i % 2 ? 0.25 : -0.25, 1, 0.12]), { k: 0.01 });
        const d: V3 = [sg * 0.3, 0, 0.95];
        s.tube([add(A, add(mul(d, 0.02), [0, -0.01, 0])), add(A, add(mul(d, 0.12), [0, -0.034, 0])), add(A, add(mul(d, 0.2), [0, -0.03, 0]))], [0.052, 0.036, 0.018], { k: 0.012 });
      }
    },
    (s) => {
      // bow case and quiver with arrows at the left, folds of the banner at the right
      s.slab([0.33, 0.1, 0.1], [0.12, 0.18, 0.07], 0.02, { rz: -28 });
      for (let i = 0; i < 5; i++) s.limb([0.36, 0.13, 0.1], [0.43 + i * 0.016, 0.0 + i * 0.035, 0.17], 0.012, 0.018, { k: 0.003 });
      s.tube(spline([[0.24, 0.26, 0.0], [0.38, 0.23, 0.05], [0.47, 0.2, 0.06], [0.45, 0.12, 0.08], [0.52, 0.09, 0.08]], 3), 0.0245, { k: 0.004 });
      drape(s, [[[-0.27, 0.42, 0.08], [-0.34, 0.42, 0.04], [-0.38, 0.4, -0.04]], [[-0.29, 0.22, 0.13], [-0.39, 0.2, 0.07], [-0.44, 0.2, -0.04]], [[-0.28, 0.03, 0.15], [-0.4, 0.03, 0.12], [-0.48, 0.03, -0.02]]], { folds: 5, amp: 0.035, seed: 4, hem: 0.03 });
    }),

  fig(18, 'Wiener Bürger (1683)', -431.64, 93.98, 'Richard Kauffungen',
    'Viennese citizen who defended the city in 1683: an older clean-shaven man with long hair under a cocked hat, striding forward and looking up, a musket in his right hand and a rosary hanging from his left.',
    {
      dress: 'nude', girth: 1.08, muscle: 0.3, hair: 'long', age: 0.55, head: { yaw: -28, pitch: -14 }, neck: 0.015, locks: { ends: -0.135 }, traits: { nose: 1.15, hook: 0.3, jaw: 1.12, hollow: -0.2, brow: 1.1, lips: 1.15, frown: 0.9, smile: -1 },
      pelvis: [-0.02, 0.94, 0.0],
      footR: [-0.32, 0.08, 0.2], kneeR: [-0.3, 0.1, 1], footL: [0.17, 0.07, -0.04], kneeL: [0.2, 0, 1], toes: 16,
      handR: [-0.5, 1.03, 0.2], elbowR: [-0.7, -0.3, -0.7], holdR: [-0.24, 0.96, -0.1], gripRadius: 0.024,
      handL: [0.2, 1.36, 0.3], elbowL: [1, -0.8, 0.1], holdL: [-0.35, 0.9, 0.2],
    },
    (c) => {
      const { s, j, H, T, F } = c;
      // broad hat, the brim cocked up in front between two points
      brimHat(c, 0.215, 0.085, 0.094, {
        lo: 0.074,
        bend: (a) => 0.12 * Math.max(0, Math.cos(((a - 28) * Math.PI) / 180)) + 0.065 * Math.cos(((a + 52) * Math.PI) / 180),
        r2: (a) => 1.12 - 0.58 * Math.max(0, Math.cos(((a - 28) * Math.PI) / 180)) ** 1.5,
      });
      c.f(() => {
        for (const sx of [-1, 1]) s.ell(H(sx * 0.081, -0.045, -0.032), [0.025, 0.096, 0.066], { k: 0.01 });
        for (const sx of [-1, 1]) for (let i = 0; i < 9; i++) {
          const z = 0.024 - i * 0.0145;
          const w = i % 2 ? 0.005 : -0.004;
          s.tube(spline([H(sx * 0.08, 0.045, z - 0.01), H(sx * (0.09 + w * 0.5), -0.005, z + w), H(sx * (0.098 - w * 0.5), -0.06, z - w), H(sx * (0.1 + w * 0.5), -0.105, z + w), H(sx * 0.09, -0.138 - w, z), H(sx * 0.074, -0.132, z - 0.004)], 3), [0.008, 0.0095, 0.0105, 0.011, 0.0115, 0.012, 0.0125, 0.013, 0.013, 0.013, 0.013, 0.0125, 0.012, 0.0105, 0.009, 0.006], { k: 0.007 });
        }
      });
      // buttoned waistcoat with pocket flaps, standing collar, neckcloth
      shirt(c, 0.52, { folds: 9, amp: 0.007, w: 0.182, waist: 0.158, blouse: 0.01, top: 0.5 });
      kilt(c, 0.82, { w: 0.162, folds: 8, amp: 0.012, flare: 0.02, seed: 6, hem: 0.004 });
      for (const y of [0.2, 0.16]) for (const sx of [-1, 1]) crease(c, [[sx * 0.03, y], [sx * 0.08, y + 0.012], [sx * 0.13, y + 0.03]], 0.011, { k: 0.012 });
      c.p(() => {
        s.tube([0.42, 0.3, 0.2, 0.1, 0.0, -0.09].map((y) => F(0.018, y, -0.002)), 0.0085, { k: 0.003 });
        for (let i = 0; i < 9; i++) s.ball(F(-0.002, 0.38 - i * 0.052, 0.004), 0.0125, { k: 0.002 });
        for (const sx of [-1, 1]) {
          s.sheet([[F(sx * 0.055, 0.02, 0.01), F(sx * 0.1, 0.022, 0.01), F(sx * 0.14, 0.02, 0.008)], [F(sx * 0.055, -0.025, 0.012), F(sx * 0.1, -0.035, 0.012), F(sx * 0.14, -0.025, 0.01)]], 0.016, { k: 0.002 });
          s.ball(F(sx * 0.1, -0.01, 0.02), 0.01, { k: 0.002 });
        }
      });
      c.f(() => {
        s.limb(H(0, -0.125, 0.0), add(j.neck, [0, -0.02, 0.005]), 0.061, 0.075, { k: 0.004 });
        s.ring(H(0, -0.12, 0.004), 0.06, 0.012, sub(H(0, 1, 0.15), H(0, 0, 0)), { k: 0.004 });
      });
      // coat thrown open, skirts swinging back and out to his left
      const G = (x: number, y: number, z: number): V3 => [x, y, z];
      drape(s, [
        [T(-0.07, 0.535, 0.09), T(-0.13, 0.565, 0.02), T(0, 0.58, -0.085), T(0.13, 0.565, 0.02), T(0.07, 0.535, 0.09)],
        [T(-0.115, 0.38, 0.15), T(-0.215, 0.42, 0.0), T(0, 0.42, -0.15), T(0.215, 0.42, 0.0), T(0.125, 0.38, 0.15)],
        [T(-0.14, 0.13, 0.14), T(-0.205, 0.14, -0.02), T(0, 0.14, -0.155), T(0.205, 0.14, -0.02), T(0.16, 0.13, 0.14)],
        [G(-0.26, 0.78, 0.16), G(-0.32, 0.77, -0.02), G(0, 0.76, -0.23), G(0.33, 0.77, -0.02), G(0.27, 0.8, 0.16)],
        [G(-0.31, 0.54, 0.12), G(-0.37, 0.5, -0.04), G(0, 0.48, -0.26), G(0.42, 0.47, -0.02), G(0.41, 0.5, 0.15)],
      ], { folds: 9, amp: 0.034, top: 0.45, seed: 15, hem: 0.02 });
      c.p(() => {
        for (const [x0, x1, y1, r] of [[-0.018, -0.05, 0.37, 0.022], [0.0, -0.012, 0.35, 0.024], [0.018, 0.028, 0.385, 0.022]]) s.tube([add(j.neck, [x0 * 0.6, 0.0, 0.085]), F(x0, 0.5, 0.014), F((x0 + x1) / 2, 0.44, 0.014), F(x1, y1, 0.01)], [0.016, r, r * 1.05, r * 0.8], { k: 0.005 });
        s.ell(add(j.neck, [0, 0.005, 0.082]), [0.036, 0.022, 0.024], { k: 0.006 });
      });
      for (const sg of [1, -1] as const) {
        around(s, [onArm(j, sg, 0.02), onArm(j, sg, 0.5), add(onArm(j, sg, 1.02), [0, -0.014, 0]), onArm(j, sg, 1.35)], [0.08, 0.082, 0.082, 0.07], { folds: 6, amp: 0.014, top: 0.6, seed: 5 + sg });
        // big turned-back cuff with buttons, frilled shirt sleeve
        around(s, [onArm(j, sg, 1.12), onArm(j, sg, 1.4), onArm(j, sg, 1.68)], [0.084, 0.092, 0.1], { folds: 3, amp: 0.005, clear: 0.004 });
        around(s, [onArm(j, sg, 1.5), onArm(j, sg, 1.72), onArm(j, sg, 1.92)], [0.05, 0.064, 0.046], { folds: 9, amp: 0.016, top: 0.8, clear: 0 });
        breech(c, sg, 0.16, 0.106, 0.094, { amp: 0.022, folds: 8 });
        const [K, A] = leg(j, sg);
        s.ring(lerp(K, A, 0.17), 0.064, 0.013, norm(sub(K, A)), { k: 0.004 });
        for (const q of [-1, 1]) s.ell(add(lerp(K, A, 0.19), [sg * 0.06, q * 0.012, q * 0.022 + 0.015]), [0.012, 0.016, 0.026], { k: 0.004 });
        shoe(c, sg, { buckle: true });
        s.sheet([[add(A, [sg * 0.0 - 0.03, 0.0, 0.07]), add(A, [0.03, 0.0, 0.07])], [add(A, [-0.034, 0.06, 0.066]), add(A, [0.034, 0.06, 0.066])]], 0.016, { k: 0.004 });
      }
      s.ell(add(j.pelvis, [0, -0.03, 0]), [0.165, 0.11, 0.13], { k: 0.03 });
      c.p(() => {
        for (const sg of [1, -1] as const) for (let i = 0; i < 3; i++) {
          const d = norm(sub(onArm(j, sg, 2), onArm(j, sg, 1)));
          const x = norm(cross(d, [0, 0, 1]));
          const y = cross(x, d);
          s.ball(add(onArm(j, sg, 1.58), add(mul(x, Math.cos(i * 1.1 + 0.6) * 0.103), mul(y, Math.abs(Math.sin(i * 1.1 + 0.6)) * 0.103))), 0.0165, { k: 0.002 });
        }
        // strap over the breast with a round flask and a pouch
        s.tube(spline([T(-0.12, 0.6, -0.04), T(-0.12, 0.565, 0.075), F(-0.04, 0.44, 0.01), F(0.05, 0.35, 0.012), F(0.13, 0.25, 0.012)], 3), 0.0165, { k: 0.003, squash: [[0, 0, 1], 0.6] });
        s.drum(F(0.12, 0.3, 0.0), F(0.12, 0.3, 0.032), 0.046, { k: 0.004 });
        s.ring(F(0.12, 0.3, 0.004), 0.04, 0.009, [0.2, 0, 1], { k: 0.002 });
        s.slab(F(0.155, 0.21, 0.014), [0.07, 0.085, 0.03], 0.012, { k: 0.003, rz: -25 });
        // rosary wound about the left hand, its loop hanging
        const g = j.gripL;
        const L = Array.from({ length: 25 }, (_, i): V3 => {
          const a = (i / 24) * Math.PI * 2;
          return add(g, [Math.sin(a) * 0.036 - 0.035, -0.09 + Math.cos(a) * 0.1, 0.04]);
        });
        L.forEach((p, i) => i % 1 === 0 && s.ball(p, 0.0115, { k: 0.0015 }));
        s.limb(add(g, [-0.035, -0.19, 0.04]), add(g, [-0.035, -0.27, 0.042]), 0.0095, 0.0095, { k: 0.002 });
        s.limb(add(g, [-0.062, -0.22, 0.042]), add(g, [-0.008, -0.22, 0.042]), 0.0095, 0.0095, { k: 0.002 });
        // basket-hilted sword at the left hip
        const h: V3 = [0.39, 1.0, 0.0];
        const d = norm([-0.3, -0.55, -0.6]);
        s.limb(h, add(h, mul(d, 0.12)), 0.022, 0.02, { k: 0.002, folds: { n: 3, amp: 0.004, twist: 10 } });
        s.ball(add(h, mul(d, -0.015)), 0.029, { k: 0.003 });
        s.ell(add(h, mul(d, 0.12)), [0.062, 0.024, 0.055], { k: 0.003, rz: 30 });
        s.tube(spline([add(h, [0, 0, 0]), add(h, [0.06, -0.03, 0.02]), add(h, [0.05, -0.09, 0.0]), add(h, mul(d, 0.12))], 3), 0.0115, { k: 0.002 });
        bar(s, add(h, mul(d, 0.12)), add(h, mul(d, 0.7)), 0.05, 0.028, [1, 0, 0], 0.05);
        // musket: butt by the right foot
        const m = j.gripR;
        const b: V3 = [-0.38, 0.05, 0.27];
        const u = norm(sub(m, b));
        musket(s, b, add(m, mul(u, 0.46)), [-0.6, 0, 0.8], 0.03);
      });
    },
    (s) => {
      // earth-filled wicker gabion between the legs, boulder at the left
      for (let r = 0; r < 9; r++) s.tube(Array.from({ length: 19 }, (_, i): V3 => {
        const a = (i / 18) * Math.PI * 2;
        return [-0.03 + Math.sin(a) * (0.17 + 0.012 * Math.sin(i * 2.1 + r * 3.1)), 0.05 + r * 0.043, -0.16 + Math.cos(a) * (0.1 + 0.012 * Math.sin(i * 2.1 + r * 3.1))];
      }), 0.021, { k: 0.003 });
      s.drum([-0.03, 0.0, -0.16], [-0.03, 0.42, -0.16], 0.11, { k: 0.02 });
      crag(s, [0.36, 0.12, -0.07], [0.17, 0.2, 0.13], { n: 6, seed: 3 });
      crag(s, [-0.04, 0.03, -0.02], [0.16, 0.08, 0.09], { n: 4, seed: 8 });
    }),

  fig(19, 'Befreiter Bauer', -438.26, 93.9, 'Anton Paul Wagner',
    'Peasant freed from serfdom, young, bareheaded and looking up, in an open shirt and knee breeches, both hands and his hat resting on the handle of a scythe, a wheat sheaf behind him and broken chains at his feet.',
    {
      dress: 'nude', girth: 1.0, muscle: 0.5, hair: 'short', age: 0.05, head: { yaw: -10, pitch: -16, tilt: -14 }, neck: 0.035, traits: { lips: 1.1, jaw: 0.98, hollow: -0.3, eyes: 1.15, smile: -0.2 },
      pelvis: [-0.01, 0.95, 0], side: -3,
      footR: [-0.05, 0.07, 0.0], footL: [0.17, 0.07, 0.15], kneeL: [0.3, 0, 1], toes: 14,
      handR: [-0.14, 1.4, 0.3], elbowR: [-1, -1, 0.0], palmR: { palm: [0.35, -0.6, -0.4], dir: [0.55, 0.65, 0.35], curl: 0.9, spread: 0.1 },
      handL: [-0.02, 1.475, 0.29], elbowL: [1, -0.25, 0.1], palmL: { palm: [0, -1, 0.05], dir: [-0.95, -0.12, 0.2], curl: 0.7, spread: 0.1 },
    },
    (c) => {
      const { s, j, T, F } = c;
      // open-necked shirt, sleeves rolled above the elbow
      shirt(c, 0.42, { folds: 11, amp: 0.016, blouse: 0.022, waist: 0.146 });
      for (const sx of [-1, 1]) s.sheet([[T(sx * 0.07, 0.585, -0.03), T(sx * 0.12, 0.555, -0.02)], [T(sx * 0.066, 0.55, 0.05), T(sx * 0.125, 0.52, 0.07)], [F(sx * 0.03, 0.46, 0.012), F(sx * 0.08, 0.45, 0.016)]], 0.016, { k: 0.006 });
      crease(c, [[-0.13, 0.42], [-0.11, 0.3], [-0.09, 0.19]], 0.015);
      crease(c, [[0.14, 0.42], [0.12, 0.3], [0.09, 0.19]], 0.015);
      for (const sg of [1, -1] as const) {
        around(s, [onArm(j, sg, 0.02), onArm(j, sg, 0.4), onArm(j, sg, 0.8), onArm(j, sg, 1.05)], [0.08, 0.094, 0.094, 0.08], { folds: 7, amp: 0.02, top: 0.6, seed: 5 + sg, clear: 0 });
        for (const [t, r] of [[1.02, 0.068], [1.1, 0.066]]) s.ring(onArm(j, sg, t), r, 0.02, norm(add(sub(onArm(j, sg, 2), onArm(j, sg, 1)), [0.02, 0.03, 0])), { k: 0.008, folds: { n: 3, amp: 0.003 } } as never);
      }
      // breeches with a flap front, rolled at the knee; braces hidden by the shirt
      s.ell(add(j.pelvis, [0, 0.04, 0]), [0.156, 0.15, 0.13], { k: 0.03 });
      for (const sg of [1, -1] as const) {
        breech(c, sg, 0.13, 0.089, 0.063, { amp: 0.009, folds: 7, clear: 0.002 });
        const [K, A] = leg(j, sg);
        s.ring(lerp(K, A, 0.13), 0.063, 0.014, norm(sub(K, A)), { k: 0.005 });
        s.ring(lerp(K, A, 0.17), 0.06, 0.01, norm(sub(K, A)), { k: 0.005 });
        for (let i = 0; i < 3; i++) s.ring(lerp(K, A, 0.6 + i * 0.12), 0.05 - i * 0.003, 0.0075, norm([i % 2 ? 0.2 : -0.2, 1, 0.12]), { k: 0.009 });
        shoe(c, sg, { laces: true });
      }
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) crease(c, [[sx * 0.025, -0.09 - i * 0.04], [sx * 0.08, -0.12 - i * 0.07], [sx * 0.13, -0.17 - i * 0.08]], 0.012);
      belt(c, 0.024, 0.12);
      c.p(() => {
        for (const sx of [-1, 1]) {
          s.tube([F(sx * 0.075, 0.1, 0.003), F(sx * 0.078, 0.02, 0.003), F(sx * 0.07, -0.06, 0.003)], 0.0085, { k: 0.003 });
          s.ball(F(sx * 0.075, 0.12, 0.004), 0.0125, { k: 0.002 });
          s.ball(F(sx * 0.03, 0.085, 0.004), 0.0125, { k: 0.002 });
          s.tube([F(sx * 0.03, 0.14, 0.002), F(sx * 0.055, 0.24, 0.0), F(sx * 0.075, 0.36, 0.0)], 0.0125, { k: 0.004, squash: [[0, 0, 1], 0.6] });
        }
        s.tube([F(-0.075, 0.06, 0.003), F(0, 0.055, 0.003), F(0.075, 0.06, 0.003)], 0.0085, { k: 0.003 });
        // sheath with the whetstone at the left hip
        const a = T(0.2, 0.12, 0.03);
        s.limb(a, add(a, [0.03, -0.24, 0.02]), 0.036, 0.02, { k: 0.004 });
        s.limb(add(a, [0, 0.02, 0]), add(a, [-0.012, 0.13, -0.01]), 0.022, 0.012, { k: 0.003 });
        s.ring(a, 0.034, 0.0095, [0.1, 1, 0], { k: 0.002 });
        // squared scythe snath from under the hands to the ground by the right foot
        const top: V3 = [-0.045, 1.4, 0.3];
        const e: V3 = [-0.34, 0.03, 0.33];
        bar(s, top, e, 0.036, 0.034, [1, 0, 0]);
        const g = lerp(top, e, 0.52);
        bar(s, add(g, [-0.02, -0.01, 0.0]), add(g, [0.16, 0.1, 0.04]), 0.034, 0.034, [0, 1, 0]);
        s.limb(add(g, [0.15, 0.09, 0.04]), add(g, [0.1, 0.165, 0.07]), 0.021, 0.021, { k: 0.004 });
        s.ring(lerp(top, e, 0.975), 0.03, 0.012, norm(sub(top, e)), { k: 0.003 });
        s.sheet([[[-0.36, 0.035, 0.31], [-0.34, 0.035, 0.36]], [[-0.44, 0.03, 0.24], [-0.43, 0.03, 0.31]], [[-0.5, 0.03, 0.12], [-0.505, 0.03, 0.18]]], 0.018, { k: 0.003 });
        s.ball(top, 0.03, { k: 0.004 });
        // felt hat hanging from the hands, crown to the front
        const hc: V3 = [-0.005, 1.275, 0.31];
        const n = norm([0.12, -0.22, 1]);
        const u = norm(cross([0, 1, 0], n));
        const v = cross(n, u);
        const br = (r: number, l: number) => Array.from({ length: 29 }, (_, i): V3 => {
          const q = (i / 28) * Math.PI * 2;
          return add(hc, add(add(mul(u, Math.cos(q) * r), mul(v, Math.sin(q) * r * 1.1)), mul(n, l + (r > 0.1 ? 0.018 * Math.cos(q * 2 + 0.6) : 0))));
        });
        s.sheet([br(0.05, 0), br(0.1, 0.004), br(0.142, 0.012)], 0.016, { k: 0.004 });
        s.tube(br(0.142, 0.012), 0.0115, { k: 0.003 });
        s.ell(add(hc, mul(n, 0.02)), [0.086, 0.092, 0.095], { k: 0.012, basis: [u, v, n] });
        s.ring(add(hc, mul(n, 0.016)), 0.086, 0.011, n, { k: 0.003 });
        s.limb(add(hc, add(mul(n, 0.128), add(mul(v, 0.04), mul(u, 0.02)))), add(hc, add(mul(n, 0.12), add(mul(v, -0.06), mul(u, -0.02)))), 0.02, 0.022, { k: 0.03, cut: true });
      });
    },
    (s) => {
      // wheat fanning out on both sides
      // [base x, ears from (x, y) to (x, y), how many]
      s.detail(() => {
        for (const [b, x0, y0, x1, y1, n] of [[-0.09, -0.24, 0.93, -0.4, 0.72, 10], [-0.1, -0.28, 0.63, -0.37, 0.5, 8], [-0.12, -0.28, 0.36, -0.29, 0.16, 7], [0.09, 0.27, 1.0, 0.42, 0.72, 12], [0.11, 0.41, 0.68, 0.38, 0.56, 8], [0.13, 0.38, 0.47, 0.34, 0.38, 6]])
          wheat(s, [b, 0.03, -0.12], Array.from({ length: n }, (_, i): V3 => {
            const t = i / (n - 1);
            return [x0 + (x1 - x0) * t + 0.022 * Math.sin(i * 2.4), y0 + (y1 - y0) * t, -0.05 - 0.035 * (i % 3)];
          }));
      }, PC, 0.7);
      s.limb([0, 0.0, -0.13], [0.02, 0.6, -0.13], 0.09, 0.07, { k: 0.02, folds: { n: 12, amp: 0.012 } });
      // boundary stone with a coat of arms, broken chain
      s.slab([0.37, 0.15, 0.02], [0.2, 0.3, 0.09], 0.02, { k: 0.02 });
      s.drum([0.37, 0.27, -0.025], [0.37, 0.27, 0.065], 0.1, { k: 0.006 });
      s.sheet([[[0.33, 0.26, 0.072], [0.37, 0.265, 0.075], [0.41, 0.26, 0.072]], [[0.33, 0.2, 0.072], [0.37, 0.2, 0.078], [0.41, 0.2, 0.072]], [[0.36, 0.15, 0.07], [0.37, 0.145, 0.072], [0.38, 0.15, 0.07]]], 0.02, { k: 0.003 });
      s.tube([[0.335, 0.29, 0.07], [0.37, 0.31, 0.072], [0.405, 0.29, 0.07]], 0.012, { k: 0.003 });
      const ch = spline([[-0.12, 0.03, 0.18], [-0.05, 0.02, 0.27], [0.04, 0.03, 0.22], [0.26, 0.03, 0.2], [0.36, 0.03, 0.18], [0.47, 0.06, 0.14], [0.49, 0.18, 0.06]], 4);
      ch.forEach((p, i) => {
        if (i > 12 && i < 14) return;
        const d = norm(sub(ch[Math.min(ch.length - 1, i + 1)], ch[Math.max(0, i - 1)]));
        const x = norm(cross(d, i % 2 ? [0, 1, 0] : [0.2, 0.3, 1]));
        s.tube(Array.from({ length: 9 }, (_, k): V3 => add(p, add(mul(d, Math.cos(k * 0.785) * 0.032), mul(x, Math.sin(k * 0.785) * 0.018)))), 0.0095, { k: 0.002 });
      });
    }),

  fig(20, 'Tiroler (1809)', -444.85, 93.3, 'Johann Silbernagl',
    'Tyrolean rifleman of the 1809 uprising with a bushy moustache under a very broad round hat, in short jacket, crossed braces, wide embroidered belt and leather knee breeches, his rifle on his right shoulder and his left thumb in his belt.',
    {
      dress: 'nude', girth: 1.04, muscle: 0.6, hair: 'curly', beard: 'moustache', age: 0.5, head: { yaw: 10, pitch: -9, tilt: 6 }, neck: 0.02, locks: { vol: 0.9, span: 0.85 }, traits: { nose: 1.05, hollow: 0.2, eyes: 0.9 },
      footR: [-0.11, 0.07, 0.02], footL: [0.11, 0.07, 0.08], toes: 20,
      handR: [-0.46, 1.62, 0.2], elbowR: [-1, -0.7, 0.0], holdR: [0.66, -0.14, -0.72], gripRadius: 0.03,
      handL: [0.18, 1.13, 0.22], elbowL: [1, -0.2, -0.4], palmL: { palm: [-0.25, -0.35, -0.9], dir: [-0.9, -0.35, 0.15], curl: 0.75, spread: 0.2 },
    },
    (c) => {
      const { s, j, H, T, F } = c;
      // very broad round hat, set far back so that the brim stands round the face
      brimHat(c, 0.23, 0.09, 0.098, { lo: 0.085, bend: (a) => 0.01 + 0.165 * Math.cos(((a - 8) * Math.PI) / 180), r2: (a) => 1 - 0.24 * Math.cos((a * Math.PI) / 180) ** 2 });
      c.f(() => {
        // bushy moustache with upturned ends
        for (const sx of [-1, 1]) for (const d of [0, 1]) s.tube(spline([H(sx * 0.003, -0.053 - d * 0.004, 0.0985), H(sx * 0.018, -0.059 - d * 0.006, 0.0975), H(sx * 0.036, -0.067 - d * 0.004, 0.088), H(sx * 0.049, -0.06, 0.078), H(sx * 0.056, -0.05, 0.073)], 3), [0.009, 0.0105, 0.0115, 0.012, 0.012, 0.0115, 0.011, 0.0095, 0.008, 0.0065, 0.005, 0.0035, 0.0025], { k: 0.003 });
        // knotted neckerchief
        s.ring(add(j.neck, [0, 0.03, 0.018]), 0.072, 0.02, [0, 1, 0.35], { k: 0.006 });
        s.ball(add(j.neck, [0.0, 0.0, 0.112]), 0.022, { k: 0.006 });
        for (const sx of [-1, 1]) s.tube([add(j.neck, [0, 0.0, 0.116]), add(j.neck, [sx * 0.04, -0.018, 0.128]), add(j.neck, [sx * 0.056, -0.055, 0.132])], [0.013, 0.022, 0.012], { k: 0.004 });
      });
      // waistcoat, short open jacket with turned edges, plain sleeves
      shirt(c, 0.51, { folds: 9, amp: 0.008, w: 0.178, waist: 0.15, blouse: 0.012, top: 0.5 });
      for (const sg of [1, -1] as const) {
        around(s, [onArm(j, sg, 0.02), onArm(j, sg, 0.5), add(onArm(j, sg, 1.02), [0, -0.012, 0]), onArm(j, sg, 1.4), onArm(j, sg, 1.84)], [0.08, 0.082, 0.08, 0.068, 0.056], { folds: 6, amp: 0.013, top: 0.7, seed: 5 + sg });
        s.ring(onArm(j, sg, 1.84), 0.05, 0.012, norm(sub(onArm(j, sg, 2), onArm(j, sg, 1))), { k: 0.004 });
      }
      // leather breeches to above the knee, bare knees, stockings with rolled tops, laced shoes
      s.ell(add(j.pelvis, [0, 0.0, 0]), [0.165, 0.14, 0.135], { k: 0.03 });
      for (const sg of [1, -1] as const) {
        const [K, A] = leg(j, sg);
        const P = add(j.pelvis, [sg * 0.088, 0.02, 0]);
        around(s, [P, lerp(P, K, 0.3), lerp(P, K, 0.62), lerp(P, K, 0.88)], [[0.084, 0.108], [0.08, 0.098], [0.073, 0.084], [0.074, 0.08]], { folds: 6, amp: 0.008, top: 0.4, seed: 6 + sg, clear: 0.002 });
        s.tube([0.25, 0.5, 0.75, 0.88].map((t) => add(lerp(P, K, t), [sg * (0.1 - t * 0.012), 0, 0.012])), 0.009, { k: 0.004 });
        s.ring(lerp(K, A, 0.2), 0.057, 0.0145, norm(sub(K, A)), { k: 0.004 });
        s.ring(lerp(K, A, 0.25), 0.058, 0.0095, norm(sub(K, A)), { k: 0.004 });
        s.limb(lerp(K, A, 0.25), lerp(K, A, 0.4), 0.052, 0.058, { k: 0.01 });
        s.limb(lerp(K, A, 0.4), A, 0.058, 0.044, { k: 0.01 });
        for (let i = 0; i < 4; i++) s.ring(lerp(K, A, 0.55 + i * 0.12), 0.053 - i * 0.003, 0.007, norm([i % 2 ? 0.15 : -0.15, 1, 0.1]), { k: 0.009 });
        shoe(c, sg, { laces: true });
      }
      s.limb(add(j.pelvis, [0, -0.09, 0.15]), add(j.pelvis, [0, -0.32, 0.13]), 0.016, 0.03, { k: 0.02, cut: true });
      for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) crease(c, [[sx * 0.03, -0.09 - i * 0.05], [sx * 0.08, -0.12 - i * 0.08], [sx * 0.13, -0.16 - i * 0.1]], 0.012);
      // wide embroidered belt between corded edges
      belt(c, 0.046, 0.115, 0.004);
      c.p(() => {
        for (const y of [0.165, 0.065]) s.tube(girdle(c, y, 0.002), 0.0105, { k: 0.003 });
        for (let i = -4; i <= 2; i++) {
          s.slab(F(i * 0.031, 0.115, 0.004), [0.022, 0.05, 0.016], 0.006, { k: 0.002, rz: i % 2 ? 18 : -18 });
        }
        s.slab(F(-0.055, 0.02, 0.006), [0.075, 0.09, 0.012], 0.03, { k: 0.004 });
        for (let i = 0; i < 6; i++) s.ball(F(0.0, 0.46 - i * 0.05, 0.003), 0.0125, { k: 0.002 });
      });
      c.p(() => {
        // straps crossing on the breast and passing under the jacket, small badges on the left one
        for (const sx of [-1, 1]) {
          const p = [T(sx * 0.12, 0.6, -0.02), T(sx * 0.115, 0.56, 0.07), F(sx * 0.09, 0.48, 0.006), F(sx * 0.045, 0.4, 0.008), F(-sx * 0.01, 0.32, 0.008), F(-sx * 0.07, 0.24, 0.008), F(-sx * 0.13, 0.15, 0.006)];
          ribbon(s, p, 0.021, sub(T(0, 0, 1), T(0, 0, 0)), 0.018);
          if (sx > 0) for (const i of [2, 3]) s.ell(add(lerp(p[i], p[i + 1], 0.4), [0, 0, 0.012]), [0.017, 0.021, 0.012], { k: 0.002 });
        }
      });
      drape(s, [
        [T(-0.095, 0.555, 0.06), T(-0.13, 0.57, 0.0), T(0, 0.58, -0.085), T(0.13, 0.57, 0.0), T(0.095, 0.555, 0.06)],
        [T(-0.135, 0.42, 0.14), T(-0.22, 0.42, 0.0), T(0, 0.42, -0.15), T(0.22, 0.42, 0.0), T(0.135, 0.42, 0.14)],
        [T(-0.155, 0.26, 0.145), T(-0.215, 0.26, 0.0), T(0, 0.27, -0.155), T(0.215, 0.26, 0.0), T(0.16, 0.26, 0.145)],
        [T(-0.19, 0.1, 0.14), T(-0.235, 0.09, 0.0), T(0, 0.12, -0.17), T(0.235, 0.09, 0.0), T(0.18, 0.1, 0.15)],
      ], { folds: 8, amp: 0.018, top: 0.4, seed: 14, hem: 0.02 });
      c.p(() => {
        // rifle over the right shoulder, octagonal barrel through the fist
        const g = j.gripR;
        const d = norm([0.66, -0.14, -0.72]);
        s.limb(add(g, mul(d, -0.17)), add(g, mul(d, 0.5)), 0.03, 0.03, { k: 0.002, folds: { n: 8, amp: 0.003 } });
        s.drum(add(g, mul(d, -0.2)), add(g, mul(d, -0.16)), 0.031, { k: 0.002 });
        s.ball(add(g, mul(d, -0.2)), 0.014, { k: 0.001, cut: true });
        s.limb(add(add(g, mul(d, -0.15)), [0, -0.034, 0]), add(add(g, mul(d, 0.4)), [0, -0.034, 0]), 0.014, 0.014, { k: 0.003 });
        s.slab(add(g, mul(d, 0.52)), [0.05, 0.05, 0.12], 0.01, { k: 0.004, ry: -42 });
        bar(s, add(g, mul(d, 0.5)), add(g, add(mul(d, 0.78), [0, -0.07, 0])), 0.085, 0.045, [0, 1, 0]);
        // sabre at the left hip with a knuckle bow
        const h: V3 = [0.265, 1.02, 0.1];
        s.limb(add(h, [0.01, 0.06, 0.02]), add(h, [0.0, -0.05, 0.0]), 0.02, 0.02, { k: 0.003 });
        s.tube(spline([add(h, [0.01, 0.07, 0.02]), add(h, [0.045, 0.04, 0.05]), add(h, [0.045, -0.03, 0.045]), add(h, [0.0, -0.06, 0.0])], 3), 0.012, { k: 0.002 });
        const L = spline([add(h, [0, -0.06, 0]), add(h, [0.01, -0.25, -0.03]), add(h, [0.0, -0.45, -0.07]), add(h, [-0.04, -0.62, -0.14])], 4);
        s.tube(L, 0.03, { k: 0.003, squash: [[1, 0, 0], 0.6] });
        // round gourds at both hips
        s.ball([-0.31, 1.08, -0.05], 0.075, { k: 0.004 });
        s.ball([-0.31, 0.99, -0.03], 0.065, { k: 0.006 });
        s.ring([-0.31, 1.035, -0.04], 0.052, 0.012, [0, 1, 0.1], { k: 0.003 });
        s.ball([0.3, 0.9, -0.03], 0.07, { k: 0.004 });
      });
    },
    (s) => {
      // riven rocks rising behind both legs
      crag(s, [-0.24, 0.3, -0.16], [0.15, 0.4, 0.11], { n: 5, seed: 1, rz: 8 });
      crag(s, [0.26, 0.28, -0.16], [0.14, 0.38, 0.11], { n: 5, seed: 3, rz: -12 });
      crag(s, [-0.33, 0.12, -0.05], [0.12, 0.24, 0.1], { n: 4, seed: 5, rz: 10 });
      crag(s, [0.36, 0.1, -0.05], [0.13, 0.2, 0.11], { n: 4, seed: 2, rz: -15 });
    }),

);

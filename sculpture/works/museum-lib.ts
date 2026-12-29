import { TONES } from '../lib/materials.ts';
import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import type { HumanOpt } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import type { Work } from '../lib/work.ts';
import { figure, flip, type Fig, type Side } from './palace-lib.ts';
import { PLACES } from './museum-places.ts';

/** Dress, gear and places shared by the museum-*.ts works (both museums, Burgtheater, Theseus temple). The bake key covers only a work's own file: after a change here delete its cached works. */
export { figure, flip, type Fig, type Side };
export const SIDES: Side[] = [-1, 1];
export const TAU = Math.PI * 2;
export const val = (a: number[], n = 4) => spline(a.map((v) => [v, 0, 0] as V3), n).map((v) => v[0]);

/** compass bearing of a figure whose list entry has this yaw */
export const bearing = (yaw: number) => +((((180 - yaw) % 360) + 360) % 360).toFixed(1);
/** fixed work standing on the listed places; `fit` = height of the sculpture as built, scaled to the height wanted there */
export function fixed(ids: string[], o: { id: string; name: string; about: string; artist?: string; year?: string; photo: string; series: string; wall?: string; turn?: number; scale?: number }, build: (s: Sculpt) => void): Work {
  const [first, ...also] = ids.map((i) => {
    const p = PLACES[i];
    if (!p) throw new Error('no place ' + i);
    return { x: p[0], z: p[1], y: p[2], facing: bearing(p[3] + (o.turn ?? 0)), ...(o.scale ? { scale: o.scale } : {}) };
  });
  const place = o.series === 'Burgtheater' ? 'Burgtheater' : o.series;
  const { turn: _t, scale: _s, ...rest } = o;
  return { place, artist: '', year: '', fixed: true, ...rest, ...first, ...(also.length ? { also } : {}), build };
}

/** cloth melted into the body when the cells of the two are alike (no hollow, no inner walls), a finer piece of its own otherwise */
export const fine = (s: Sculpt, cell: number, fn: () => void) => { if (s.cell !== undefined && cell >= s.cell * 0.68) fn(); else s.detail(fn, cell, 0.8); };
/** cloth in finer cells than the body, mirrored for sg = -1 */
export const cloth = (s: Sculpt, cell: number, sg: Side, g: V3[][], q: DrapeOpt = {}) =>
  fine(s, cell * 0.78, () => { drape(s, flip(sg, g), { thick: 0.028, hem: 0.03, cols: Math.max(17, (q.folds ?? 7) * 5 + 1), k: 0.006, ...q, amp: (q.amp ?? 0.03) * 1.3 }); });

/** solid filling under a hung cloth, so that it has no hollow inside: lenses between the rows of `rails` (rows from..), `inset` below them, ending `up` above the hem */
export function core(s: Sculpt, rails: V3[][], inset = 0.022, from = 0, up = 0.05) {
  const box = rails.slice(from).map((r) => { const lo = [0, 1, 2].map((k) => Math.min(...r.map((p) => p[k]))), hi = [0, 1, 2].map((k) => Math.max(...r.map((p) => p[k]))); return { c: [(lo[0] + hi[0]) / 2, r.reduce((a, p) => a + p[1], 0) / r.length, (lo[2] + hi[2]) / 2] as V3, x: (hi[0] - lo[0]) / 2, z: (hi[2] - lo[2]) / 2 }; });
  for (let i = 0; i + 1 < box.length; i++) {
    const a = box[i], b = box[i + 1], n = Math.max(1, Math.round((a.c[1] - b.c[1]) / 0.08));
    for (let q = i ? 1 : 0; q <= n; q++) {
      const t = q / n, y = lerp(a.c, b.c, t);
      y[1] = Math.max(y[1], box[box.length - 1].c[1] + up);
      s.ell(y, [Math.max(0.03, a.x + (b.x - a.x) * t - inset), 0.13, Math.max(0.03, a.z + (b.z - a.z) * t - inset)], { k: 0.02 });
    }
  }
}

/** rolled upper edge of a mantle along pts */
export function roll(s: Sculpt, sg: Side, pts: V3[], r = 0.034, seed = 0) {
  const p = spline(flip(sg, [pts])[0], 5);
  s.tube(p, p.map((_, i) => r * (0.75 + 0.45 * Math.sin((i / (p.length - 1)) * 3.1) + 0.12 * Math.sin(i * 1.3 + seed))), { k: 0.014, folds: { n: 5, amp: r * 0.32, twist: 3 } });
}

/** thin cloth on a woman's upper body, front and back, with girdle and short sleeves */
export function bodice({ s, j, F, T }: Fig, cell: number, o: { waist?: number; sleeves?: boolean; seed?: number } = {}) {
  const w = o.waist ?? 0.17;
  s.limb(T(0, 0.2, 0), T(0, -0.03, -0.02), 0.128, 0.165, { k: 0.05, squash: [[0, 0, 1], 0.85], folds: { n: 13, amp: 0.007 } });
  fine(s, cell * 0.7, () => {
    drape(s, [
      [add(j.shoulderR, [0.01, 0.065, 0.01]), F(-0.07, 0.48, 0.004), F(0, 0.43, 0.006), F(0.07, 0.48, 0.004), add(j.shoulderL, [-0.01, 0.065, 0.01])],
      [-1, -0.6, -0.25, 0, 0.25, 0.6, 1].map((t) => F(t * 0.165, 0.35 - 0.03 * (1 - t * t), 0.004)),
      [-1, -0.6, -0.25, 0, 0.25, 0.6, 1].map((t) => F(t * 0.135, w, 0.004)),
    ], { folds: 13, amp: 0.012, top: 0.8, seed: o.seed ?? 3, thick: 0.02 });
    // the back, wrapping round to the flanks
    drape(s, [
      [add(j.shoulderL, [-0.01, 0.065, 0]), T(0.08, 0.52, -0.09), T(0, 0.5, -0.1), T(-0.08, 0.52, -0.09), add(j.shoulderR, [0.01, 0.065, 0])],
      [T(0.17, 0.33, 0.02), T(0.11, 0.35, -0.12), T(0, 0.35, -0.13), T(-0.11, 0.35, -0.12), T(-0.17, 0.33, 0.02)],
      [T(0.142, w, 0.02), T(0.1, w, -0.09), T(0, w, -0.11), T(-0.1, w, -0.09), T(-0.142, w, 0.02)],
    ], { folds: 11, amp: 0.013, top: 0.8, seed: (o.seed ?? 3) + 2, thick: 0.02 });
    s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return T(Math.sin(a) * 0.147, w + 0.003, Math.cos(a) * 0.125 + 0.005); }), 0.016, { k: 0.006 });
  });
  // stuff drawn from the shoulders to the girdle between and beside the breasts
  const sd = o.seed ?? 3;
  fine(s, cell * 0.7, () => folds(s, ([[-0.13, 0.5, -0.03, 0.27, -0.045], [0.12, 0.5, 0.02, 0.29, 0.035], [-0.155, 0.46, -0.12, 0.27, -0.085], [0.155, 0.45, 0.125, 0.28, 0.09], [-0.08, 0.5, 0.01, 0.34, 0.0], [0.07, 0.49, 0.045, 0.33, 0.065]] as number[][]).map(([x0, y0, x1, y1, x2], i): V3[] => { const e = 0.012 * Math.sin(sd * 2 + i * 1.7); return [F(x0 + e, y0, 0.02), F((x0 + x1) / 2 + e, (y0 + y1) / 2, 0.02), F(x1, y1, 0.02), F(x2, w + 0.03, 0.02)]; }), 0.0095, { k: 0.016 }));
  if (o.sleeves !== false) for (const [a, b] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) s.limb(lerp(a, b, 0.05), lerp(a, b, 0.6), 0.068, 0.082, { k: 0.02, folds: { n: 7, amp: 0.012, twist: 0.5 } });
}

/**
 * feathered wing from `root` along `dir`, its feathers pointing to `back`: every quill a flat blade of its own, those at the
 * tip fanning out along the arm, two rows of coverts over them. `lift` arches the arm, `face` is the side the coverts lie on.
 */
export function plumes(s: Sculpt, root: V3, dir: V3, back: V3, span: number, cell: number, o: { face?: V3; lift?: number; n?: number; m?: string; long?: number; fan?: number; fat?: number } = {}) {
  const d = norm(dir), b = norm(sub(back, mul(d, back[0] * d[0] + back[1] * d[1] + back[2] * d[2])));
  const q = norm(cross(b, d)), f = o.face ?? [0, 0, 1];
  const up = q[0] * f[0] + q[1] * f[1] + q[2] * f[2] < 0 ? mul(q, -1) : q;
  const n = (o.n ?? 11) + 4, long = o.long ?? 1, th = Math.max(0.42, Math.min(1, (cell * 0.62) / s.scale / (0.042 * span)));
  // arm: shoulder, wrist, tip; the hand is the outer third
  const bone = spline([root, add(add(root, mul(d, span * 0.26)), mul(b, -span * (o.lift ?? 0.15) * 0.75)), add(add(root, mul(d, span * 0.5)), mul(b, -span * (o.lift ?? 0.15) * 1.15)), add(add(root, mul(d, span * 0.7)), mul(b, -span * (o.lift ?? 0.15) * 0.8))], 8);
  const arm = (t: number): V3 => { const i = Math.min(bone.length - 1.001, t * (bone.length - 1)), k = Math.floor(i); return lerp(bone[k], bone[k + 1], i - k); };
  const row = (N: number, L: (t: number) => number, w: number, h: number, fan: number, t0 = 0) => {
    fan *= o.fan ?? 1; w *= o.fat ?? 1;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), a = arm(t0 + (1 - t0) * Math.min(1, t * 1.12)), g = Math.max(0, (t - 0.45) / 0.55) ** 1.25 * fan + 0.12 * t;
      const e = norm(add(mul(b, Math.cos(g)), mul(d, Math.sin(g)))), l = L(t) * span * long, side = norm(cross(e, up));
      const p = (u: number, v: number) => add(add(a, add(mul(e, l * u), mul(b, l * 0.05 * Math.sin(u * 3) * fan))), mul(up, (v + (i % 2) * 0.008 + 0.012 * Math.sin(u * 3)) * span));
      const r = w * span;
      s.tube([p(0, h), p(0.35, h * 0.9), p(0.7, h * 0.6), p(0.92, h * 0.4), p(1, h * 0.3)], [r * 0.75, r, r * 1.02, r * 0.78, r * 0.35], { m: o.m, k: 0.0035 * span, squash: [up, th] });
      // shaft of the quill
      if (w > 0.03) s.tube([add(p(0.1, h), mul(up, r * th * 0.95)), add(p(0.9, h * 0.4), mul(up, r * th * 0.8))], [r * 0.16, r * 0.08], { m: o.m, k: 0.004 * span });
      void side;
    }
  };
  fine(s, cell * 0.8, () => {
    row(n, (t) => 0.36 + 0.26 * Math.sin(Math.min(1, 0.15 + t * 0.95) * 1.9) - 0.06 * t, 0.049, 0, 0.86);
    row(n - 1, (t) => 0.27 + 0.05 * Math.sin(t * 3), 0.045, 0.03, 0.8);
    row(n - 2, (t) => 0.15 + 0.03 * Math.sin(t * 3), 0.04, 0.052, 0.7);
    s.tube(bone, bone.map((_, i) => span * (0.066 - 0.034 * (i / bone.length))), { m: o.m, k: 0.012 * span, bump: { size: 0.07 * span, amp: 0.008 * span, long: 1.6 } });
  });
}

/**
 * wing given by its outline: `arm` runs from the shoulder over the wrist to the tip of the hand, `tips` are the ends of the quills met there.
 * n quills of half-width w, two rows of coverts and small scales on the side `face`
 */
export function pinions(s: Sculpt, arm: V3[], tips: V3[], cell: number, o: { n?: number; w?: number; face?: V3; m?: string; r?: number } = {}) {
  const A = spline(arm, 8), E = spline(tips, 8), n = o.n ?? 11, f = norm(o.face ?? [0, 0, 1]), at = (P: V3[], t: number): V3 => { const i = Math.max(0, Math.min(P.length - 1.001, t * (P.length - 1))), k = Math.floor(i); return lerp(P[k], P[k + 1], i - k); };
  const w = o.w ?? 0.05, r = o.r ?? w * 1.1;
  fine(s, cell * 0.8, () => {
    const blade = (a: V3, e: V3, W: number, lift: number, i: number) => {
      const d = sub(e, a), bow = mul(norm(cross(d, f)), Math.hypot(...d) * 0.045), p = (u: number, z: number) => add(add(add(a, mul(d, u)), mul(bow, Math.sin(u * 3))), mul(f, z + (i % 2) * w * 0.22));
      s.tube([p(0, lift), p(0.35, lift), p(0.7, lift * 0.75), p(0.92, lift * 0.55), p(1, lift * 0.45)], [W * 0.7, W, W, W * 0.72, W * 0.22], { m: o.m, k: w * 0.09, squash: [f, 0.42] });
      s.tube([add(p(0.05, lift), mul(f, W * 0.4)), add(p(0.93, lift * 0.55), mul(f, W * 0.34))], [W * 0.17, W * 0.09], { m: o.m, k: w * 0.08 });
    };
    for (let i = 0; i < n; i++) { const t = i / (n - 1); blade(at(A, t), at(E, t), w, 0, i); }
    for (let i = 0; i < n - 1; i++) { const t = (i + 0.5) / n, a = at(A, t); blade(a, lerp(a, at(E, t), 0.56 + 0.05 * Math.sin(i * 2)), w * 0.92, w * 0.62, i); }
    for (const [q, L] of [[0, 0.33], [1, 0.19]] as const) for (let i = 0; i < n; i++) { const t = (i + 0.3 * q) / n, a = at(A, t); blade(a, lerp(a, at(E, t), L + 0.03 * Math.sin(i * 1.7)), w * 0.8, w * (1.05 + q * 0.3), i); }
    s.tube(A, A.map((_, i) => r * (1 - 0.55 * (i / A.length))), { m: o.m, k: w * 0.3, bump: { size: w * 1.5, amp: w * 0.16 } });
  });
}

/** pleated skirt from the girdle to `hem`, clinging to the legs already there and spreading only at the ground */
export function skirt(c: Fig, cell: number, o: { hem?: number; folds?: number; amp?: number; seed?: number; wide?: number; top?: number } = {}) {
  const { s, j } = c;
  const [x, y, z] = j.pelvis;
  const hem = o.hem ?? 0.03, w = o.wide ?? 1, f = 1 - hem / 0.95;
  const fx = ((j.footL[0] + j.footR[0]) / 2) * f + x * (1 - f), fz = ((j.footL[2] + j.footR[2]) / 2) * f + z * (1 - f) + 0.02;
  const at = (t: number, rx: number, rz: number) => hoop([x + (fx - x) * t, y + (hem - y) * t, z + (fz - z) * t], rx, rz, 0, 330, 12);
  const R = [hoop([x, y + 0.13, z], 0.142, 0.112, 0, 330, 12), at(0.02, 0.168, 0.135), at(0.3, 0.172, 0.142), at(0.62, 0.178 * w, 0.152 * w), at(0.88, 0.215 * w, 0.185 * w), at(1, 0.25 * w, 0.215 * w)];
  core(s, R, 0.026);
  fine(s, cell * 0.7, () => { drape(s, R, { closed: true, folds: o.folds ?? 19, k: 0.006, amp: (o.amp ?? 0.044) * 1.2, top: o.top ?? 0.3, seed: o.seed ?? 8, hem: 0.018, drift: 0.7, thick: 0.026, fall: 0.55 }); });
}

/**
 * mantle laid round the hips, open on side sg where it is gathered: the usual dress of poets and philosophers.
 * y = height of its upper edge, hem = lower edge in front, low = lower edge on side sg
 */
export function hipCloth(c: Fig, cell: number, sg: Side, o: { y?: number; hem?: number; low?: number; seed?: number; folds?: number; tail?: number; slim?: boolean; amp?: number } = {}) {
  const { s } = c;
  const y = o.y ?? 1.0, h = o.hem ?? 0.32, l = o.low ?? h + 0.1, sd = o.seed ?? 3;
  const m = (h + y) / 2;
  const R: V3[][] = [
    [[0.13, y + 0.07, -0.13], [-0.06, y + 0.02, -0.17], [-0.2, y - 0.02, -0.06], [-0.18, y - 0.04, 0.1], [-0.03, y - 0.04, 0.18], [0.13, y + 0.03, 0.13], [0.2, y + 0.07, 0.02]],
    [[0.18, m + 0.05, -0.17], [-0.05, m, -0.22], [-0.24, m, -0.08], [-0.21, m - 0.04, 0.17], [-0.02, m, 0.25], [0.16, m + 0.1, 0.2], [0.24, m + 0.12, 0.04]],
    [[0.2, h - 0.04, -0.17], [-0.05, h - 0.06, -0.24], [-0.27, h - 0.05, -0.08], [-0.22, h - 0.03, 0.18], [-0.01, h, 0.25], [0.17, l, 0.2], [0.26, l - 0.06, 0.03]],
  ];
  if (o.slim) {
    // close to the body: over the legs as they stand, the hem drawn in
    const J = c.j, X = (J.footL[0] + J.footR[0]) / 2, Z = (J.footL[2] + J.footR[2]) / 2 + 0.03;
    R.forEach((r, i) => r.forEach((p) => { const t = Math.max(0, Math.min(1, (y - p[1]) / y)), f = [0.88, 0.85, 0.82][i]; p[0] = p[0] * f + sg * X * t; p[2] = p[2] * f + Z * t; }));
  }
  core(s, flip(sg, R), o.slim ? 0.008 : 0.02, 0, 0.12);
  cloth(s, cell, sg, R, { folds: o.folds ?? 11, amp: o.amp ?? 0.05, top: 0.3, seed: sd, drift: 1.8, hem: 0.03, fall: o.slim ? 0.35 : 0.9 });
  roll(s, sg, [[0.1, y + 0.08, -0.15], [-0.08, y + 0.02, -0.17], [-0.21, y - 0.02, -0.04], [-0.17, y - 0.04, 0.13], [0, y - 0.03, 0.19], [0.14, y + 0.04, 0.13], [0.2, y + 0.07, 0]], 0.042, sd);
  // the end that hangs from the hip in a zigzag
  const t = o.tail ?? 0.4;
  if (t) cloth(s, cell, sg, [
    [[0.14, y + 0.04, 0.15], [0.21, y + 0.05, 0.09], [0.23, y + 0.05, -0.01]],
    [[0.15, y - t * 0.5, 0.2], [0.25, y - t * 0.45, 0.13], [0.27, y - t * 0.5, -0.02]],
    [[0.13, y - t * 0.9, 0.22], [0.25, y - t * 1.1, 0.14], [0.29, y - t * 0.8, -0.03]],
  ], { folds: 4, amp: 0.042, top: 0.6, seed: sd + 4, hem: 0.05, clear: 0.01 });
}

/** mantle over the shoulder of side sg, across the breast to the other hip and down over the legs: himation and toga; `bare` leaves the free breast nude */
export function toga(c: Fig, cell: number, sg: Side, o: { hem?: number; seed?: number; sinus?: number; high?: number; tail?: number; arm?: V3 } = {}) {
  const { s, j, F } = c;
  const h = o.hem ?? 0.2, sd = o.seed ?? 2;
  const S: V3 = sg > 0 ? j.shoulderL : [-j.shoulderR[0], j.shoulderR[1], j.shoulderR[2]];
  const f = (x: number, y: number, d: number): V3 => { const p = F(sg * x, y, d); return [sg * p[0], p[1], p[2]]; };
  // lower part round the legs
  const R: V3[][] = [
    [[0.16, 1.05, -0.15], [-0.05, 0.98, -0.18], [-0.21, 0.93, -0.06], [-0.18, 0.9, 0.12], [-0.02, 0.98, 0.18], [0.14, 1.06, 0.13], [0.2, 1.1, 0]],
    [[0.2, 0.6, -0.19], [-0.06, 0.58, -0.22], [-0.25, 0.55, -0.08], [-0.21, 0.52, 0.17], [-0.01, 0.58, 0.25], [0.17, 0.68, 0.2], [0.26, 0.7, 0.02]],
    [[0.23, h, -0.2], [-0.06, h - 0.04, -0.25], [-0.28, h - 0.02, -0.08], [-0.23, h, 0.2], [0, h + 0.02, 0.27], [0.18, h + 0.12, 0.21], [0.28, h + 0.12, 0.02]],
  ];
  core(s, flip(sg, R), 0.026, 0, 0.18);
  cloth(s, cell, sg, R, { folds: 12, amp: 0.05, top: 0.5, seed: sd, drift: 1.8 });
  // broad band from the free hip up over the breast to the shoulder and down the back
  const w = o.sinus ?? 0.2;
  const hi = o.high ?? 0;
  const B: V3[][] = [
    [[-0.22, 0.98 + hi * 0.24, -0.02 - hi * 0.03], f(-0.13, 0.08 + hi * 0.2, 0.02), f(0, 0.2 + hi * 0.15, 0.012), f(0.1, 0.37 + hi * 0.06, 0.012), add(S, [-0.02, 0.07, 0.03]), add(S, [0.0, 0.045, -0.08]), add(S, [-0.03, -0.12, -0.13])],
    [[-0.235, 0.92 + hi * 0.1, -0.02], f(-0.12, hi * 0.08, 0.035), f(0.02, 0.1 + hi * 0.06, 0.035), f(0.13, 0.28, 0.025), add(S, [0.055, 0.045, 0.035]), add(S, [0.07, 0.02, -0.08]), add(S, [0.03, -0.14, -0.15])],
    [[-0.235, 0.92 - w * 0.5, 0.0], f(-0.1, -0.03 - w * 0.55, 0.06), f(0.06, 0.05 - w * 0.4, 0.06), f(0.17, 0.2 - w * 0.2, 0.04), add(S, [0.085, -0.08, 0.05]), add(S, [0.11, -0.1, -0.06]), add(S, [0.07, -0.2, -0.15])],
  ];
  // solid body of the band, so that the sheet nowhere stands free of the breast
  for (let v = 0.12; v < 1.95; v += 0.22) {
    const i = Math.min(1, Math.floor(v)), q = B[i].map((p, k) => { const y = lerp(p, B[i + 1][k], v - i), h = Math.hypot(y[0], y[2]) || 1, d = Math.min(0.032, h * 0.3); return [y[0] - (y[0] / h) * d, y[1] - (k > 3 ? 0.02 : 0), y[2] - (y[2] / h) * d] as V3; });
    s.tube(spline(flip(sg, [q.slice(0, 6)])[0], 4), 0.034, { k: 0.02 });
  }
  cloth(s, cell, 1, flip(sg, B), { folds: 5, amp: 0.01, top: 0.9, seed: sd + 3, fall: 0.3, cols: 60, hem: 0.02, thick: 0.048 });
  // folds drawn over it from the shoulder to the hip, close together above, fanning out below, long and short in turn
  const N = 7;
  for (let i = 0; i < N; i++) {
    const v = ((i + 0.45 + 0.16 * Math.sin(i * 2.3 + sd)) / N) * 1.9, a = Math.min(1, Math.floor(v));
    const Q = spline(B[a].slice(0, 5).map((p, k) => lerp(p, B[a + 1][k], v - a)), 5), n = Q.length - 1, l = i % 3 === 1 ? 0.6 : i % 3 === 2 ? 0.82 : 1;
    const c0 = i % 2 ? Q.slice(Math.round(n * (1 - l))) : Q.slice(0, Math.round(n * l) + 1);
    folds(s, [c0.filter((_, k) => k % 3 === 0)], i % 2 ? 0.02 : 0.026, { sg, k: 0.014 });
  }
  // the end thrown over the shoulder hangs down the back and before the arm
  const t = o.tail ?? 0.62;
  cloth(s, cell, sg, [
    [add(S, [-0.06, 0.055, -0.06]), add(S, [0.02, 0.05, -0.09]), add(S, [0.09, 0.01, -0.05])],
    [add(S, [-0.12, -t * 0.5, -0.17]), add(S, [0.02, -t * 0.5, -0.19]), add(S, [0.13, -t * 0.5, -0.12])],
    [add(S, [-0.12, -t, -0.18]), add(S, [0.02, -t - 0.07, -0.21]), add(S, [0.14, -t + 0.04, -0.13])],
  ], { folds: 5, amp: 0.04, top: 0.5, seed: sd + 6, clear: 0.01 });
  if (o.arm) {
    const a: V3 = [sg * o.arm[0], o.arm[1], o.arm[2]];
    cloth(s, cell, sg, [
      [add(a, [-0.07, 0.03, 0.05]), add(a, [0, 0.055, 0]), add(a, [0.07, 0.03, -0.05])],
      [add(a, [-0.07, -0.2, 0.08]), add(a, [0.03, -0.2, 0.05]), add(a, [0.09, -0.2, -0.05])],
      [add(a, [-0.06, -0.42, 0.08]), add(a, [0.03, -0.5, 0.05]), add(a, [0.1, -0.4, -0.05])],
    ], { folds: 4, amp: 0.045, top: 0.6, seed: sd + 9, hem: 0.05, clear: 0.01 });
  }
}

/** cloak from both shoulders down the back, gathered on the breast; over the forearm of side sg if `arm` */
export function chlamys(c: Fig, cell: number, sg: Side, o: { hem?: number; seed?: number; arm?: boolean; wide?: number } = {}) {
  const { s, j, F } = c;
  const h = o.hem ?? 0.35, w = o.wide ?? 0.3, sd = o.seed ?? 4;
  const [A, B] = [j.shoulderR, j.shoulderL];
  cloth(s, cell, 1, [
    [add(A, [-0.03, 0.05, 0.05]), add(A, [0.04, 0.07, -0.05]), add(j.neck, [0, 0.0, -0.09]), add(B, [-0.04, 0.07, -0.05]), add(B, [0.03, 0.05, 0.05])],
    [add(A, [-0.08, -0.15, -0.06]), add(A, [0.02, -0.16, -0.14]), add(j.neck, [0, -0.22, -0.17]), add(B, [-0.02, -0.16, -0.14]), add(B, [0.08, -0.15, -0.06])],
    [[-w, 0.8, -0.1], [-w * 0.6, 0.8, -0.19], [0, 0.8, -0.22], [w * 0.6, 0.8, -0.19], [w, 0.8, -0.1]],
    [[-w * 1.1, h, -0.08], [-w * 0.6, h, -0.2], [0, h, -0.24], [w * 0.6, h, -0.2], [w * 1.1, h, -0.08]],
  ], { folds: 9, amp: 0.045, top: 0.2, seed: sd });
  // collar folds over the breast to a brooch on the free shoulder
  for (const [k, d] of [[0, 0], [1, 0.05], [2, 0.1]]) {
    const p = spline([add(A, [0, 0.05 - k * 0.012, 0.04 + k * 0.01]), F(-0.09, 0.49 - d, 0.012), F(0.0, 0.45 - d * 1.1, 0.016), F(0.09, 0.49 - d, 0.012), add(B, [0, 0.05 - k * 0.012, 0.04 + k * 0.01])], 4);
    s.tube(p, 0.024 - k * 0.003, { k: 0.012 });
  }
  if (o.arm) {
    const e = sg > 0 ? lerp(j.elbowL, j.handL, 0.35) : lerp(j.elbowR, j.handR, 0.35);
    cloth(s, cell, 1, [
      [add(e, [-0.05, 0.05, 0.05]), add(e, [0, 0.06, 0]), add(e, [0.05, 0.05, -0.07])],
      [add(e, [-0.05, -0.22, 0.07]), add(e, [sg * 0.04, -0.22, 0.02]), add(e, [0.05, -0.22, -0.08])],
      [add(e, [-0.06, -0.5, 0.08]), add(e, [sg * 0.05, -0.58, 0.03]), add(e, [0.05, -0.46, -0.08])],
    ], { folds: 5, amp: 0.045, top: 0.5, seed: sd + 4, hem: 0.05 });
  }
}

/** rolled-up scroll from a to b with its two eyes */
export function scroll(s: Sculpt, a: V3, b: V3, r = 0.028) {
  s.drum(a, b, r, { k: 0.004 });
  const d = norm(sub(b, a));
  for (const [p, q] of [[a, -1], [b, 1]] as Array<[V3, number]>) { s.ring(add(p, mul(d, q * 0.001)), r * 0.62, r * 0.14, d, { k: 0.002 }); s.ball(p, r * 0.26, { k: 0.002 }); }
  s.ring(lerp(a, b, 0.5), r * 1.01, r * 0.14, d, { k: 0.003 });
}
/** opened scroll held between two hands */
export function openScroll(s: Sculpt, a: V3, b: V3, h: number, sag = 0.05) {
  const u: V3 = [0, 1, 0.25], n = norm(u);
  const row = (t: number) => Array.from({ length: 9 }, (_, i): V3 => { const q = i / 8; return add(add(lerp(a, b, q), mul(n, (t - 0.5) * h)), [0, 0, -sag * Math.sin(q * Math.PI)]); });
  s.sheet([0, 0.5, 1].map(row), 0.016, { k: 0.003 });
  for (const p of [a, b]) s.drum(add(p, mul(n, -h * 0.54)), add(p, mul(n, h * 0.54)), 0.024, { k: 0.004 });
}
/** box of scrolls at the feet: Roman capsa */
export function capsa(s: Sculpt, p: V3, r = 0.13, h = 0.34) {
  s.drum(p, add(p, [0, h, 0]), r, { k: 0.006 });
  for (const y of [0.02, h - 0.03]) s.ring(add(p, [0, y, 0]), r * 1.01, 0.014, [0, 1, 0], { k: 0.004 });
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * 0.78 * Math.sqrt((i + 0.4) / 9), c = add(p, [Math.cos(a) * q, h - 0.02, Math.sin(a) * q]); s.drum(c, add(c, [0, 0.07, 0]), r * 0.19, { k: 0.004 }); }
}
/** broken tree trunk that steadies a nude figure */
export function trunk(s: Sculpt, x: number, z: number, h: number, r = 0.1, seed = 1) {
  const o = (y: number, q: number): V3 => [x + Math.sin(y * 5 + seed) * 0.02 * q, y, z + Math.cos(y * 4 + seed) * 0.02 * q];
  s.tube([o(0.02, 1), o(h * 0.3, 1), o(h * 0.7, 1.4), o(h, 1)], [r * 1.35, r, r * 0.9, r * 0.95], { k: 0.02, bump: { size: 0.08, amp: 0.012, long: 2.4 } });
  const a = seed * 2.3;
  s.tube([o(h * 0.6, 1), add(o(h * 0.72, 1), [Math.cos(a) * r * 1.3, 0, Math.sin(a) * r * 1.3])], [r * 0.5, r * 0.32], { k: 0.02 });
}
/** squared post with base and cap */
export function post(s: Sculpt, x: number, z: number, h: number, w = 0.2, d = 0.2) {
  s.slab([x, h / 2, z], [w, h, d], 0.008, { k: 0.006 });
  s.slab([x, 0.05, z], [w + 0.05, 0.1, d + 0.05], 0.012, { k: 0.006 });
  s.slab([x, h - 0.03, z], [w + 0.05, 0.05, d + 0.05], 0.012, { k: 0.006 });
}
export const plinth = (s: Sculpt, w = 0.68, d = 0.6, h = 0.06) => s.slab([0, h / 2 - 0.035, 0], [w, h + 0.03, d], 0.008, { k: 0.004 });

/** orthonormal frame at p: z = `f`, y close to `u` */
export const turnTo = (f: V3, u: V3 = [0, 1, 0]): [V3, V3, V3] => { const z = norm(f), x = norm(cross(u, z)); return [x, cross(z, x), z]; };
export type Pose = HumanOpt;

// weathered copper of the museums' and the theatre's bronzes, measured on the photographs; the app deepens greens, so they are pale here
TONES.museumVerdigris ??= { base: '#84a299', cav: '#2f403c', top: '#b0c9c0' };
TONES.museumVerdigrisDark ??= { base: '#667f76', cav: '#26332f', top: '#8fab9f' };
export const STONE = '#ded6c6', NICHE = '#d0c4ae', PATINA = 'museumVerdigris', GILT = '#dba92c';
/** small parts in cells that suit their thinnest radius r (in the figure's units) */
export const crisp = (s: Sculpt, r: number, fn: () => void) => { const c = Math.max(0.009, r * s.scale * 1.05); if (s.cell !== undefined && c < s.cell) s.detail(fn, c, 0.8); else fn(); };
/** p moved onto the surface sculpted so far, lifted by d */
export function onto(s: Sculpt, p: V3, d = 0): V3 {
  for (let i = 0; i < 7; i++) {
    const v = s.probe(p) - d, e = 0.01;
    if (Math.abs(v) < 0.0015) break;
    const g = norm([s.probe([p[0] + e, p[1], p[2]]) - s.probe([p[0] - e, p[1], p[2]]), s.probe([p[0], p[1] + e, p[2]]) - s.probe([p[0], p[1] - e, p[2]]), s.probe([p[0], p[1], p[2] + e]) - s.probe([p[0], p[1], p[2] - e])]);
    p = add(p, mul(g, -Math.max(-0.1, Math.min(0.1, v)) * 0.85));
  }
  return p;
}
/** p on the outermost surface near it: coming in from outside, level or from above, whichever lands closest */
export function land(s: Sculpt, p: V3, d = 0): V3 {
  const h = Math.hypot(p[0], p[2]) || 1, q: V3 = [p[0] / h, 0, p[2] / h];
  let best: V3 | null = null, far = 0.16;
  for (const u of [q, norm([q[0], 1, q[2]]), [0, 1, 0]] as V3[]) {
    let t = -0.15;
    if (s.probe(add(p, mul(u, -t))) < 0.01) continue;
    for (let i = 0; i < 26 && t < 0.15; i++) { const v = s.probe(add(p, mul(u, -t))); if (v < 0.002) break; t += v * 0.85; }
    if (t < 0.15 && Math.abs(t) < far) { far = Math.abs(t); best = add(p, mul(u, d - t)); }
  }
  return best ?? onto(s, p, d);
}
/** crisp raised folds lying on what is there: each a line of points near the surface, thickest in its middle; a groove runs below each */
export function folds(s: Sculpt, lines: V3[][], r = 0.017, o: { k?: number; groove?: boolean; sg?: Side } = {}) {
  for (const l of lines) {
    const p = spline(o.sg === -1 ? l.map(([x, y, z]): V3 => [-x, y, z]) : l, 6).map((q) => land(s, q, r * 0.42)), n = p.length - 1;
    for (let k = 0; k < 2; k++) for (let i = 1; i < n; i++) p[i] = [0, 1, 2].map((a) => (p[i - 1][a] + 2 * p[i][a] + p[i + 1][a]) / 4) as V3;
    const w = (i: number) => r * (0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, 0.06 + (0.9 * i) / n)));
    if (o.groove) s.tube(p.map((q): V3 => add(q, [0, -r * 1.7, r * 0.3])), p.map((_, i) => w(i) * 0.62), { k: r * 0.8, cut: true });
    s.tube(p, p.map((_, i) => w(i)), { k: o.k ?? r * 1.35 });
  }
}
/** wreath of leaves round c in the plane of u, v */
export function wreath(s: Sculpt, c: V3, r: number, u: V3 = [1, 0, 0], v: V3 = [0, 1, 0], o: { n?: number; t?: number; m?: string } = {}) {
  const n = o.n ?? 22, t = o.t ?? 0.22, w = norm(cross(u, v));
  const at = (a: number, q = r): V3 => add(c, add(mul(u, Math.cos(a) * q), mul(v, Math.sin(a) * q)));
  crisp(s, r * t * 0.36, () => {
  s.tube(Array.from({ length: 25 }, (_, i) => at((i / 24) * TAU)), r * t * 0.5, { m: o.m, k: 0.004 });
  for (let i = 0; i < n; i++) for (const e of SIDES) {
    const a = (i / n) * TAU;
    s.tube([at(a), add(at(a + 0.16, r * (1 + e * t * 0.75)), mul(w, r * 0.06 * (i % 2 ? 1 : -1))), at(a + 0.34, r * (1 + e * t * 1.25))], [r * t * 0.28, r * t * 0.4, r * t * 0.14], { m: o.m, k: 0.003 });
  }
  });
}
/** palm branch along pts */
export function palm(s: Sculpt, pts: V3[], w: number, side: V3 = [1, 0, 0], m?: string) {
  const p = spline(pts, 5), n = p.length - 1;
  crisp(s, w * 0.15, () => {
  s.tube(p, p.map((_, i) => w * (0.18 - (0.08 * i) / n)), { m, k: 0.004 });
  for (let i = 2; i < n; i++) {
    const d = norm(sub(p[i + 1], p[i - 1])), L = w * Math.sin(((i + 1) / (n + 2)) * 2.7);
    for (const e of SIDES) s.tube([p[i], add(p[i], add(mul(side, e * L * 0.6), mul(d, L * 0.6))), add(p[i], add(mul(side, e * L * 0.95), mul(d, L * 1.35)))], [w * 0.13, w * 0.17, w * 0.06], { m, k: 0.004 });
  }
  });
}
/** flames licking up from p */
export function flames(s: Sculpt, p: V3, h: number, m?: string) {
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? h * 0.2 : 0, q = h * (1 - 0.05 * i); s.tube([add(p, [Math.sin(a) * r * 0.6, 0, Math.cos(a) * r * 0.6]), add(p, [Math.sin(a) * r * 1.5, q * 0.35, Math.cos(a) * r * 1.5]), add(p, [Math.sin(a + 0.8) * r * 0.9, q * 0.7, Math.cos(a + 0.8) * r * 0.9]), add(p, [Math.sin(a + 1.2) * r * 0.6, q, Math.cos(a + 1.2) * r * 0.6])], [h * 0.13, h * 0.15, h * 0.09, h * 0.02], { m, k: 0.006 }); }
}
/** torch from a (butt) to b (bowl) with its flame; r = radius of the shaft */
export function torch(s: Sculpt, a: V3, b: V3, r: number, o: { m?: string; flame?: string; h?: number } = {}) {
  const d = norm(sub(b, a)), p = (t: number) => lerp(a, b, t), m = o.m;
  crisp(s, r * 0.8, () => {
  s.tube([p(0), p(0.5), p(0.8)], [r * 0.7, r, r * 1.15], { m, k: 0.004 });
  for (const t of [0.06, 0.4, 0.72]) s.ring(p(t), r * 1.05, r * 0.4, d, { m, k: 0.003 });
  s.tube([p(0.78), p(0.9), p(1)], [r * 1.1, r * 2.1, r * 2.5], { m, k: 0.004 });
  s.ring(p(1), r * 2.4, r * 0.5, d, { m, k: 0.003 });
  flames(s, add(b, mul(d, r)), o.h ?? r * 11, o.flame ?? m);
  });
}
/** closed book with ribs, or a tablet when `plain`; basis = across, up, out of the cover */
export function book(s: Sculpt, p: V3, w: number, h: number, t: number, b: [V3, V3, V3], plain = false) {
  s.slab(p, [w, h, t], 0.006, { k: 0.003, basis: b });
  if (!plain) { s.slab(add(p, mul(b[0], w * 0.03)), [w, h * 0.92, t * 0.62], 0.002, { k: 0.002, basis: b, cut: false }); for (const q of [-0.3, 0, 0.3]) s.limb(add(p, add(mul(b[0], -w * 0.5), add(mul(b[1], q * h), mul(b[2], -t * 0.4)))), add(p, add(mul(b[0], -w * 0.5), add(mul(b[1], q * h), mul(b[2], t * 0.4)))), 0.008, 0.008, { k: 0.003 }); }
}
/** open book lying on b: across, up the page, out */
export function openBook(s: Sculpt, p: V3, w: number, h: number, b: [V3, V3, V3]) {
  const at = (x: number, y: number, z: number) => add(p, add(add(mul(b[0], x), mul(b[1], y)), mul(b[2], z)));
  const row = (y: number) => [-1, -0.75, -0.45, -0.15, 0, 0.15, 0.45, 0.75, 1].map((t) => at((t * w) / 2, y * h, 0.035 * Math.sin(Math.min(1, Math.abs(t) * 1.6) * Math.PI) + 0.012));
  s.sheet([-0.5, 0, 0.5].map(row), 0.03, { k: 0.003 });
  s.slab(at(0, 0, -0.01), [w * 1.04, h * 1.05, 0.018], 0.004, { k: 0.003, basis: b });
}
/** globe with meridian ring */
export function globe(s: Sculpt, p: V3, r: number, m?: string) {
  s.ball(p, r, { m, k: 0.004 });
  s.ring(p, r * 1.05, r * 0.07, norm([0.4, 1, 0.1]), { m, k: 0.002 });
  s.ring(p, r * 1.05, r * 0.07, norm([1, -0.35, 0.35]), { m, k: 0.002 });
}
/** ankle-long gown of a man: drape from the shoulders to `hem`, belted at `belt` (0 = loose) */
export function gown(c: Fig, cell: number, o: { hem?: number; wide?: number; folds?: number; amp?: number; seed?: number; belt?: number; top?: number } = {}) {
  const { s, j } = c, [x, , z] = j.pelvis, hem = o.hem ?? 0.05, w = o.wide ?? 1;
  const fx = (j.footL[0] + j.footR[0]) / 2, fz = (j.footL[2] + j.footR[2]) / 2 + 0.01;
  const S = (y: number, rx: number, rz: number) => hoop([0, 0, 0], rx, rz, 0, 330, 12).map((q) => c.T(q[0], y, q[2]));
  const R = [S(0.57, 0.082, 0.07), S(0.5, 0.165, 0.105), S(0.36, 0.205, 0.15), S(0.16, o.belt ? 0.165 : 0.2, o.belt ? 0.135 : 0.165), hoop([x, 0.92, z], 0.2 * w, 0.17 * w, 0, 330, 12), hoop([(x + fx) / 2, (0.92 + hem) / 2, (z + fz) / 2], 0.225 * w, 0.195 * w, 0, 330, 12), hoop([fx, hem, fz], 0.265 * w, 0.225 * w, 0, 330, 12)];
  core(s, R, 0.024, 2, hem > 0.12 ? 0.2 : 0.05);
  fine(s, cell * 0.78, () => {
    drape(s, R,
      { closed: true, folds: o.folds ?? 13, k: 0.006, amp: (o.amp ?? 0.036) * 1.35, top: o.top ?? 0.15, seed: o.seed ?? 5, hem: 0.012, thick: 0.028, drift: 0.4 });
    if (o.belt) s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return c.T(Math.sin(a) * 0.178, 0.16, Math.cos(a) * 0.15); }), 0.018, { k: 0.005 });
  });
}
/** wide sleeve hanging from the forearm of side sg; `deep` = length of the hanging end */
export function wideSleeve({ s, j }: Fig, cell: number, sg: Side, deep = 0.28, seed = 3) {
  const [S, E, A] = sg > 0 ? [j.shoulderL, j.elbowL, j.handL] : [j.shoulderR, j.elbowR, j.handR];
  s.limb(lerp(S, E, 0.1), lerp(E, A, 0.1), 0.075, 0.085, { k: 0.02, folds: { n: 6, amp: 0.012, twist: 0.6 } });
  s.limb(E, lerp(E, A, 0.75), 0.075, 0.075, { k: 0.02, folds: { n: 6, amp: 0.012, twist: 0.6 } });
  const p = [lerp(S, E, 0.8), E, lerp(E, A, 0.45), lerp(E, A, 0.82)];
  fine(s, cell * 0.78, () => { for (const q of [-1, 1]) drape(s, [p.map((v) => add(v, [q * 0.045, 0.03, 0])), p.map((v, i) => add(v, [q * 0.05, -deep * (0.45 + 0.1 * i), 0])), p.map((v, i) => add(v, [q * 0.02, -deep * (0.75 + 0.14 * i), -0.01]))], { folds: 4, amp: 0.022, top: 0.4, seed: seed + q, thick: 0.026, clear: false }); });
}
/** cape over both shoulders open in front, to `hem`; `collar` broad turned-down collar */
export function mantle(c: Fig, cell: number, o: { hem?: number; wide?: number; seed?: number; open?: number; collar?: boolean; folds?: number } = {}) {
  const { s, j } = c, N = j.neck, A = j.shoulderR, B = j.shoulderL, h = o.hem ?? 0.2, w = o.wide ?? 0.33, q = o.open ?? 0.16;
  const e = (p: V3, sg: number, x: number, y: number, z: number): V3 => add(p, [sg * x, y, z]);
  // the cloth falls from the shoulders, it does not follow elbows held far out
  const near = (E: V3, S: V3, sg: number): V3 => [sg * Math.min(Math.abs(E[0]), Math.abs(S[0]) + 0.05), S[1] - 0.27, Math.max(-0.08, Math.min(0.06, E[2]))];
  cloth(s, cell, 1, [
    [e(N, -1, 0.07, -0.02, 0.08), e(A, -1, 0.0, 0.06, 0.02), e(A, -1, -0.03, 0.05, -0.08), add(N, [0, 0.01, -0.1]), e(B, 1, -0.03, 0.05, -0.08), e(B, 1, 0, 0.06, 0.02), e(N, 1, 0.07, -0.02, 0.08)],
    [e(N, -1, q * 0.7, -0.2, 0.15), e(near(j.elbowR, A, -1), -1, 0.0, 0.1, 0.05), e(near(j.elbowR, A, -1), -1, -0.03, 0.1, -0.08), add(N, [0, -0.3, -0.2]), e(near(j.elbowL, B, 1), 1, -0.03, 0.1, -0.08), e(near(j.elbowL, B, 1), 1, 0.0, 0.1, 0.05), e(N, 1, q * 0.7, -0.2, 0.15)],
    [[-q, 0.85, 0.2], [-w * 0.95, 0.85, 0.08], [-w * 0.8, 0.85, -0.14], [0, 0.85, -0.24], [w * 0.8, 0.85, -0.14], [w * 0.95, 0.85, 0.08], [q, 0.85, 0.2]],
    [[-q * 1.15, h, 0.22], [-w * 1.05, h, 0.08], [-w * 0.85, h, -0.17], [0, h, -0.27], [w * 0.85, h, -0.17], [w * 1.05, h, 0.08], [q * 1.15, h, 0.22]],
  ], { folds: o.folds ?? 13, amp: 0.042, top: 0.2, seed: o.seed ?? 6 });
  if (o.collar) fine(s, cell * 0.7, () => { drape(s, [
    [e(N, -1, 0.05, 0.0, 0.085), e(N, -1, 0.085, 0.03, -0.01), add(N, [0, 0.045, -0.085]), e(N, 1, 0.085, 0.03, -0.01), e(N, 1, 0.05, 0.0, 0.085)],
    [e(N, -1, 0.09, -0.14, 0.15), e(A, -1, 0.02, 0.05, 0.02), add(N, [0, -0.08, -0.17]), e(B, 1, 0.02, 0.05, 0.02), e(N, 1, 0.09, -0.14, 0.15)],
    [e(N, -1, 0.1, -0.3, 0.17), e(A, -1, 0.06, -0.03, 0.05), add(N, [0, -0.17, -0.2]), e(B, 1, 0.06, -0.03, 0.05), e(N, 1, 0.1, -0.3, 0.17)],
  ], { folds: 3, amp: 0.008, thick: 0.034, seed: 2, clear: 0.012 }); });
}
/** starched ruff round the neck */
export function ruff({ s, j }: Fig, r = 0.13) {
  const p = lerp(j.neck, j.head, 0.18);
  s.tube(Array.from({ length: 73 }, (_, i): V3 => { const a = (i / 72) * TAU; return add(p, [Math.sin(a) * r, 0.02 * Math.sin(a * 18), Math.cos(a) * r + 0.012]); }), 0.02, { k: 0.004 });
  s.ell(p, [r * 0.95, 0.03, r * 0.95], { k: 0.006 });
}
/** flat cap of the 15th and 16th century */
export function beret(c: Fig, o: { r?: number; tilt?: number; ears?: boolean } = {}) {
  const { s, j } = c, u = j.headUp, f = j.look, x = norm(cross(u, f)), r = o.r ?? 0.135;
  const H = (a: number, b: number, d: number) => add(j.head, add(add(mul(x, a), mul(u, b)), mul(f, d)));
  const n = norm(add(u, mul(x, o.tilt ?? 0.18)));
  s.ell(H(0, 0.105, -0.01), [r, 0.05, r * 1.04], { k: 0.01, basis: turnTo(f, n) });
  s.ring(H(0, 0.075, -0.01), 0.1, 0.02, n, { k: 0.006 });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.tube([H(Math.sin(a) * r * 0.3, 0.158, Math.cos(a) * r * 0.3 - 0.01), H(Math.sin(a + 0.2) * r, 0.125, Math.cos(a + 0.2) * r - 0.01)], [0.006, 0.013], { k: 0.012 }); }
  if (o.ears) for (const q of SIDES) s.tube([H(q * 0.092, 0.07, 0), H(q * 0.1, 0.0, -0.015), H(q * 0.088, -0.07, -0.01)], [0.035, 0.032, 0.02], { k: 0.012, squash: [x, 0.5] });
}
/** laurel wreath on the head */
export function laurel({ s, j }: Fig, m?: string, r = 0.098) {
  const u = norm(add(j.headUp, mul(j.look, -0.25))), f = norm(cross(cross(u, j.look), u)), x = norm(cross(u, f));
  s.detail(() => {
    for (let i = 0; i < 15; i++) for (const q of SIDES) {
      const a = (q * i * TAU) / 31, p = (t: number, e: number, h: number) => add(j.head, add(mul(u, 0.075 + h), add(mul(x, Math.sin(t) * (r + e)), mul(f, Math.cos(t) * (r * 1.12 + e)))));
      s.tube([p(a + q * 0.16, 0, i % 2 ? 0.012 : -0.012), p(a, 0.014, i % 2 ? 0.024 : -0.018), p(a - q * 0.16, 0.022, i % 2 ? 0.03 : -0.02)], [0.009, 0.016, 0.005], { m, k: 0.003 });
    }
  }, 0.012, 0.8);
}
/** lyre standing on p, h high, its strings in the plane of x and y */
export function lyre(s: Sculpt, p: V3, h: number, m?: string, b: [V3, V3, V3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
  const at = (x: number, y: number, z = 0) => add(p, add(add(mul(b[0], x * h), mul(b[1], y * h)), mul(b[2], z * h)));
  for (const e of SIDES) {
    s.tube(spline([at(0, 0.05), at(e * 0.2, 0.08), at(e * 0.31, 0.28), at(e * 0.2, 0.52), at(e * 0.17, 0.74), at(e * 0.28, 0.95), at(e * 0.36, 0.93), at(e * 0.35, 0.86)], 4), val([0.07, 0.075, 0.065, 0.045, 0.04, 0.04, 0.032, 0.028], 4).map((r) => r * h), { m, k: 0.006 });
  }
  s.tube([at(-0.25, 0.77), at(0.25, 0.77)], 0.026 * h, { m, k: 0.004 });
  s.slab(at(0, 0.1), [0.36 * h, 0.16 * h, 0.12 * h], 0.03 * h, { m, k: 0.01, basis: b });
  for (const i of [-1.5, -0.5, 0.5, 1.5]) s.tube([at(i * 0.065, 0.14, 0.03), at(i * 0.065, 0.77, 0.03)], 0.0135 * h, { m, k: 0.002 });
}
/** antique theatre mask looking along f, r = half its height */
export function mask(s: Sculpt, p: V3, r: number, b: [V3, V3, V3], o: { m?: string; sad?: boolean } = {}) {
  const at = (x: number, y: number, z: number) => add(p, add(add(mul(b[0], x * r), mul(b[1], y * r)), mul(b[2], z * r))), q = { m: o.m, basis: b }, sg = o.sad ? -1 : 1;
  s.ell(p, [0.72 * r, r, 0.45 * r], { ...q, k: 0.004 });
  s.tube([at(0, 0.35, 0.36), at(0, -0.02, 0.6)], [0.1 * r, 0.16 * r], { m: o.m, k: 0.05 * r });
  for (const e of SIDES) {
    s.ell(at(e * 0.28, 0.16, 0.45), [0.17 * r, 0.1 * r, 0.25 * r], { ...q, k: 0.02 * r, cut: true });
    s.tube([at(e * 0.08, 0.36 - sg * 0.04, 0.46), at(e * 0.3, 0.42, 0.42), at(e * 0.5, 0.32 + (o.sad ? -0.08 : 0), 0.3)], [0.07 * r, 0.09 * r, 0.06 * r], { m: o.m, k: 0.03 * r });
  }
  s.tube([at(-0.32, -0.42 + sg * 0.1, 0.38), at(0, -0.46 - sg * 0.04, 0.5), at(0.32, -0.42 + sg * 0.1, 0.38)], [0.07 * r, 0.15 * r, 0.07 * r], { m: o.m, k: 0.02 * r, cut: true });
  for (let i = 0; i < 11; i++) { const a = -2 + (i * 4) / 10; s.tube([at(Math.sin(a) * 0.6, Math.cos(a) * 0.75 + 0.15, 0.25), at(Math.sin(a) * 0.78, Math.cos(a) * 0.95 + 0.12, 0.2), at(Math.sin(a) * 0.8, Math.cos(a) * 0.95 - 0.12, 0.05)], [0.13 * r, 0.16 * r, 0.09 * r], { m: o.m, k: 0.03 * r }); }
}
/** rough boulder of flat facets */
export function rock(s: Sculpt, p: V3, r: V3, seed = 1) {
  s.ell(p, r, { k: 0.03 });
  for (let i = 0; i < 12; i++) { const a = i * 2.4 + seed, y = -0.8 + (i % 6) * 0.32, q = Math.sqrt(1 - y * y * 0.8); s.slab(add(p, [Math.sin(a) * r[0] * q * 0.72, y * r[1] * 0.75, Math.cos(a) * r[2] * q * 0.72]), [r[0] * 0.75, r[1] * 0.6, r[2] * 0.75], 0.02, { k: 0.02, ry: a * 57, rx: (i * 37) % 50 - 25, rz: (i * 23) % 40 - 20 }); }
}
/** standing man of the attic rows, 2.85 m on his slab; `o` = pose, `dress` = clothes and gear on top of it */
export function attic(s: Sculpt, o: HumanOpt, dress: (c: Fig, cell: number) => void, q: { cell?: number; tris?: number; tone?: string; scale?: number; shift?: number } = {}) {
  s.tone = q.tone ?? STONE; s.nearTris = q.tris ?? 14000; s.farTris = 420;
  s.stack([{ w: 1.12, d: 0.82, h: 0.13 }], 0);
  const cell = q.cell ?? 0.028;
  s.at({ pos: [q.shift ?? 0, 0.11, 0], scale: q.scale ?? 1.5 }, () => {
    figure(s, cell, { dress: 'nude', muscle: 0.7, headScale: 1.1, toes: 15, footL: [0.17, 0.07, 0.14], footR: [-0.1, 0.07, -0.02], side: -4, ...o }, (c) => dress(c, cell));
  });
}
/** short-sleeved tunic to `hem`, the usual dress under the mantle */
export function tunic(c: Fig, cell: number, o: { hem?: number; seed?: number; wide?: number; sleeve?: number; folds?: number; belt?: boolean } = {}) {
  gown(c, cell, { hem: o.hem ?? 0.45, wide: (o.wide ?? 1) * 0.92, folds: o.folds ?? 17, amp: 0.034, seed: o.seed ?? 4, belt: o.belt === false ? 0 : 1, top: 0.3 });
  const { s, j } = c, k = o.sleeve ?? 0.62;
  // the stuff sags from shoulder to shoulder over the breast
  fine(s, cell * 0.78, () => { folds(s, [0, 1, 2, 3].map((i) => [-1, -0.62, 0.06 * (i % 2 ? 1 : -1), 0.62, 1].map((u): V3 => c.F(u * (0.13 + 0.008 * i), 0.5 - i * 0.05 - (1 - Math.abs(u)) * (0.05 + 0.022 * i), 0.02))), 0.013); });
  if (k) for (const [a, b] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) s.limb(lerp(a, b, 0), lerp(a, b, k), 0.072, 0.082, { k: 0.02, folds: { n: 8, amp: 0.013, twist: 0.5 } });
}
/** sandals: sole and straps */
export function sandals({ s, j }: Fig, straps = 3) {
  for (const [F, K] of [[j.footL, j.kneeL], [j.footR, j.kneeR]]) { const n = norm(sub(K, F)); for (let i = 0; i < straps; i++) s.ring(add(F, mul(n, 0.02 + i * 0.05)), 0.043 + i * 0.003, 0.008, n, { k: 0.004 }); }
}
/** small statue beside a sculptor, h high: a draped woman, a youth or a torso */
export function statuette(s: Sculpt, p: V3, h: number, cell: number, kind: 'venus' | 'boy' | 'athena' | 'victor', ry = 0) {
  s.at({ pos: p, scale: h / 1.8, ry }, () => {
    const o: HumanOpt = kind === 'boy' || kind === 'victor' ? { dress: 'nude', muscle: 0.6, hair: 'curly', handL: [0.2, 1.1, 0.2], handR: kind === 'victor' ? [-0.3, 1.75, 0.1] : [-0.26, 0.85, 0.05] }
      : { dress: 'nude', female: true, hair: 'bun', handL: [0.1, 0.95, 0.2], handR: [-0.05, 1.25, 0.2] };
    const run = () => figure(s, cell, { headScale: 1.15, side: 5, footL: [0.12, 0.07, 0.1], footR: [-0.08, 0.07, 0], ...o }, (c) => { if (kind !== 'boy' && kind !== 'victor') hipCloth(c, cell, 1, { y: 0.92, hem: 0.05, low: 0.08, tail: 0 }); });
    if (s.cell !== undefined) s.detail(run, cell, 0.8); else run();
  });
}
/** folds fanning out from the hip of side sg, slung over the thigh and down to the other shin, of uneven depth and length */
export const sweep = (c: Fig, sg: Side, y0 = 0.95, y1 = 0.3, n = 5, r = 0.0165) => {
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), t = u + 0.05 * Math.sin(i * 2.6 + y0 * 9), a = y0 + 0.13 - t * 0.3, b = y0 - 0.03 - t * (y0 - y1), l = 0.55 + 0.45 * Math.abs(Math.sin(i * 1.9 + 1)), sag = 0.075 * (1 - 0.6 * u);
    const at = (q: number): V3 => [0.21 - 0.41 * q, a + (b - a) * q ** 1.15 - sag * Math.sin(q * Math.PI), 0.03 + 0.18 * Math.sin(Math.PI * Math.min(1, 0.08 + q * 0.92))];
    folds(c.s, [[0.02, 0.3, 0.6, 1].map((q) => at(i % 2 ? q * l : 1 - (1 - q) * (0.7 + 0.3 * l)))], r * (i % 2 ? 0.8 : 1.12), { sg });
  }
};
/** cloth over the crook of an arm, hanging free */
export const swag = (c: Fig, cell: number, sg: Side, len: number, seed = 3, at = 0.25) => {
  const { s, j } = c, [E, A] = sg > 0 ? [j.elbowL, j.handL] : [j.elbowR, j.handR], p = lerp(E, A, at);
  cloth(s, cell, 1, [
    [add(p, [-0.06, 0.03, 0.05]), add(p, [0, 0.055, 0]), add(p, [0.06, 0.03, -0.06])],
    [add(p, [-0.06, -len * 0.4, 0.07]), add(p, [sg * 0.03, -len * 0.42, 0.02]), add(p, [0.06, -len * 0.4, -0.07])],
    [add(p, [-0.06, -len * 0.85, 0.07]), add(p, [sg * 0.04, -len, 0.02]), add(p, [0.07, -len * 0.8, -0.08])],
  ], { folds: 4, amp: 0.045, top: 0.6, seed, hem: 0.05, clear: false });
};
/** cloth over the lap of a seated figure, from the waist over both knees to `hem` above the feet, with folds slung from knee to knee and falling from them */
export function lap(c: Fig, cell: number, o: { hem?: number; seed?: number; folds?: number; amp?: number; wide?: number; from?: number; lines?: number; gap?: number } = {}) {
  const { s, j } = c, P = j.pelvis, A = j.kneeL, B = j.kneeR, a = j.footL, b = j.footR, h = o.hem ?? 0, w = o.wide ?? 1, sd = o.seed ?? 5, g = o.gap ?? 0, M = add(lerp(A, B, 0.5), [0, -g * 0.3, -g]), m = add(lerp(a, b, 0.5), [0, 0, -g]);
  const O = (p: V3, x: number, y: number, z: number) => add(p, [x, y, z]);
  const tA = lerp(P, A, 0.5), tB = lerp(P, B, 0.5), low = (f: V3, x: number, z: number): V3 => [f[0] + x, h + 0.02, f[2] + z];
  s.ell(O(lerp(P, M, 0.55), 0, -0.05, 0), [Math.abs(A[0] - B[0]) * 0.42 + 0.03, 0.09, 0.2], { k: 0.04 });
  s.ell(O(lerp(M, m, 0.4), 0, -0.04, -0.07), [Math.abs(A[0] - B[0]) * 0.45 + 0.04, 0.24, 0.1], { k: 0.04 });
  const R: V3[][] = [
    [O(P, -0.19, 0.08, -0.06), O(P, -0.15, 0.1, 0.1), O(P, 0, 0.08, 0.15), O(P, 0.15, 0.1, 0.1), O(P, 0.19, 0.08, -0.06)],
    [O(tB, -0.14 * w, -0.02, -0.02), O(tB, 0, 0.1, 0), O(lerp(P, M, 0.5), 0, 0.03, 0.02), O(tA, 0, 0.1, 0), O(tA, 0.14 * w, -0.02, -0.02)],
    [O(B, -0.11 * w, -0.04, -0.01), O(B, 0, 0.08, 0.03), O(M, 0, -0.05, 0), O(A, 0, 0.08, 0.03), O(A, 0.11 * w, -0.04, -0.01)],
    [O(B, -0.12 * w, -0.17, 0.03), O(B, 0, -0.12, 0.1), O(M, 0, -0.2, 0.03), O(A, 0, -0.12, 0.1), O(A, 0.12 * w, -0.17, 0.03)],
    [low(b, -0.15 * w, -0.02), low(b, -0.02, 0.1), low(m, 0, 0.04), low(a, 0.02, 0.1), low(a, 0.15 * w, -0.02)],
  ];
  if (h > 0) for (const q of [1, 3]) R[4][q][1] += 0.05;
  cloth(s, cell, 1, R, { folds: o.folds ?? 13, amp: o.amp ?? 0.009, top: 0.2, seed: sd, hem: 0.02, fall: 0.6 });
  const n = o.lines ?? 5, rd = (i: number) => Math.sin(sd * 3.7 + i * 2.39);
  // slung between the knees, each fold hanging from another point and dying out on its way
  for (let i = 0; i < n; i++) {
    const t = i / Math.max(1, n - 1), y0 = 0.05 - t * 0.17, y1 = 0.05 - t * 0.2, dip = 0.06 + t * 0.24 + 0.008 * rd(i + 7), x = 0.09 * rd(3) + 0.012 * rd(i + 3);
    const U = [O(B, 0.01 + 0.012 * rd(i + 1), y0, 0.09 - 0.05 * (1 - t)), add(lerp(B, M, 0.55), [x * 0.4, -dip * 0.75, 0.11]), add(M, [x, -dip * 1.05, 0.11]), add(lerp(A, M, 0.55), [x * 0.4, -dip * 0.7, 0.11]), O(A, -0.01 + 0.012 * rd(i + 2), y1, 0.09 - 0.05 * (1 - t))];
    folds(s, [i % 3 === 1 ? U.slice(0, 4) : i % 3 === 2 ? U.slice(1) : U], 0.0125 + 0.008 * Math.abs(rd(i + 5)));
  }
  // falling from the knees to the hem
  for (const [K, f, e] of [[B, b, -1], [A, a, 1]] as Array<[V3, V3, number]>) for (let i = 0; i < (n < 0 ? 0 : 5); i++) { const u = (i - 2) / 2 + 0.2 * rd(i + e * 5), q = lerp(K, f, 0.3 + 0.12 * rd(i)); folds(s, [[O(K, u * 0.05, -0.03 - 0.02 * Math.abs(u), 0.1 - 0.03 * Math.abs(u)), O(q, u * 0.075 + e * 0.02, 0, 0.12 - 0.05 * Math.abs(u)), O(lerp(K, f, 0.75), u * 0.1 + e * 0.03, 0, 0.12 - 0.05 * Math.abs(u)), [f[0] + u * 0.14 + e * 0.04, h + 0.05, f[2] + 0.12 - 0.06 * Math.abs(u)]]], 0.013 + 0.008 * Math.abs(rd(i + e))); }
  // across the thighs
  for (const [K, e] of [[B, -1], [A, 1]] as Array<[V3, number]>) for (const t of [0.2, 0.42, 0.6, 0.8]) { const q = lerp(P, K, t); folds(s, [[O(q, e * 0.13, -0.02, -0.05), O(q, e * 0.03, 0.12, 0.02 + 0.03 * rd(t * 9)), O(lerp(P, M, t), 0, 0.03, 0.06)]], 0.012 + 0.005 * rd(t * 11 + e)); }
}
/** veil over the crown and the back of the head, open round the face, down to `low` below the head's middle */
export function veil(c: Fig, cell: number, o: { low?: number; seed?: number; back?: number } = {}) {
  const { s, j } = c, u = j.headUp, f = j.look, x = norm(cross(u, f)), l = o.low ?? 0.15, b = o.back ?? 0;
  const H = (a: number, y: number, z: number) => add(j.head, add(add(mul(x, a), mul(u, y)), mul(f, z)));
  s.detail(() => {
    drape(s, [
      [H(-0.088, -l * 0.8, 0.0), H(-0.108, 0.0, 0.03 - b), H(-0.07, 0.105, 0.05 - b), H(0, 0.135, 0.06 - b), H(0.07, 0.105, 0.05 - b), H(0.108, 0.0, 0.03 - b), H(0.088, -l * 0.8, 0.0)],
      [H(-0.095, -l, -0.05), H(-0.118, 0.0, -0.05), H(-0.075, 0.11, -0.05), H(0, 0.14, -0.05), H(0.075, 0.11, -0.05), H(0.118, 0.0, -0.05), H(0.095, -l, -0.05)],
      [H(-0.06, -l * 1.1, -0.12), H(-0.085, 0.0, -0.13), H(-0.05, 0.05, -0.14), H(0, 0.07, -0.145), H(0.05, 0.05, -0.14), H(0.085, 0.0, -0.13), H(0.06, -l * 1.1, -0.12)],
      [H(-0.03, -l * 1.15, -0.13), H(-0.03, -l * 0.6, -0.145), H(-0.02, -0.03, -0.15), H(0, -0.03, -0.155), H(0.02, -0.03, -0.15), H(0.03, -l * 0.6, -0.145), H(0.03, -l * 1.15, -0.13)],
    ], { folds: 5, amp: 0.007, top: 0.7, thick: 0.02, seed: o.seed ?? 3, clear: 0.004, k: 0.005 });
  }, Math.min(0.016, cell), 0.8);
}
/** does `fn` as if the arms on the sides `sgs` were not there: cloth then lies on the body under an arm that is held before it, and F finds the breast */
export function bare(c: Fig, sgs: Side[], fn: () => void) {
  type P = { prims: Array<{ c: V3; r: number }>; kids: P[]; parent?: P };
  const s = c.s, j = c.j, piece = (s as unknown as { cur: P }).cur, X = (s as unknown as { xf: { r: number[]; t: V3; s: number } }).xf;
  const W = (p: V3): V3 => [0, 1, 2].map((k) => X.s * (X.r[k * 3] * p[0] + X.r[k * 3 + 1] * p[1] + X.r[k * 3 + 2] * p[2]) + X.t[k]) as V3;
  const L = sgs.map((g) => (g > 0 ? [lerp(j.shoulderL, j.elbowL, 0.3), j.elbowL, j.handL, j.gripL] : [lerp(j.shoulderR, j.elbowR, 0.3), j.elbowR, j.handR, j.gripR]).map(W));
  const near = (p: V3, lim: number) => L.some((l) => l.slice(1).some((b, i) => { const a = l[i], d = sub(b, a), t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))), q = sub(p, add(a, mul(d, t))); return Math.hypot(...q) < lim * X.s; }));
  const all = piece.prims, kids = piece.kids, keep = all.filter((q) => !(q.r < 0.34 * X.s && near(q.c, 0.07))), kk = kids.filter((k) => !k.prims.length || !k.prims.every((q) => near(q.c, 0.16)));
  const n = keep.length, m = kk.length;
  piece.prims = [...keep]; piece.kids = [...kk];
  fn();
  const a = piece.prims.slice(n), b = piece.kids.slice(m);
  piece.prims = [...all, ...a]; piece.kids = [...kids, ...b];
}
/** smooth tube through pts, its radii spread evenly over the length */
export function strand(s: Sculpt, pts: V3[], radii: number | number[], o: Parameters<Sculpt['tube']>[2] = {}, per = 4) {
  const p = spline(pts, per), R = typeof radii === 'number' ? [radii, radii] : radii;
  s.tube(p, p.map((_, i) => { const t = (i / (p.length - 1)) * (R.length - 1), k = Math.min(R.length - 2, Math.floor(t)); return R[k] + (R[k + 1] - R[k]) * (t - k); }), o);
}
/** kithara as on 19th-century attics: broad sound box, straight horns, crossbar with knobs above them */
export function kithara(s: Sculpt, p: V3, h: number, b: [V3, V3, V3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], m?: string) {
  const at = (x: number, y: number, z = 0) => add(p, add(add(mul(b[0], x * h), mul(b[1], y * h)), mul(b[2], z * h)));
  for (const e of SIDES) {
    strand(s, [at(e * 0.03, 0.05), at(e * 0.2, 0.08), at(e * 0.31, 0.28), at(e * 0.27, 0.52), at(e * 0.2, 0.74), at(e * 0.21, 0.93)], [0.08 * h, 0.085 * h, 0.075 * h, 0.05 * h, 0.045 * h, 0.05 * h], { m, k: 0.006, squash: [b[2], 0.8] });
    s.tube([at(e * 0.21, 0.92), at(e * 0.21, 1.0)], [0.055 * h, 0.05 * h], { m, k: 0.004 });
    s.ball(at(e * 0.34, 0.94), 0.05 * h, { m, k: 0.004 });
    // acanthus where the horn leaves the box
    for (const q of [0, 1]) strand(s, [at(e * 0.29, 0.3 + q * 0.1), at(e * (0.35 + q * 0.01), 0.42 + q * 0.08), at(e * (0.38 - q * 0.02), 0.44 + q * 0.09)], [0.03 * h, 0.035 * h, 0.012 * h], { m, k: 0.006 });
  }
  s.tube([at(-0.34, 0.94), at(0.34, 0.94)], 0.026 * h, { m, k: 0.004 });
  s.slab(at(0, 0.12), [0.4 * h, 0.2 * h, 0.13 * h], 0.03 * h, { m, k: 0.01, basis: b });
  for (const i of [-1.5, -0.5, 0.5, 1.5]) s.tube([at(i * 0.065, 0.16, 0.03), at(i * 0.065, 0.94, 0.02)], 0.019 * h, { m, k: 0.002 });
}
/** points in the frame of the head: x to its left, y up, z forward; 0 = its middle, the crown at about 0.12 */
export const headOf = (c: Fig) => { const u = c.j.headUp, f = c.j.look, x = norm(cross(u, f)), at = (a: number, b: number, d: number): V3 => add(c.j.head, add(add(mul(x, a), mul(u, b)), mul(f, d))); return Object.assign(at, { x, u, f }); };
/** shaggy edge of a pelt along pts, the hair falling along `d` */
export function pelt(s: Sculpt, pts: V3[], r: number, d: V3 = [0, -1, 0], seed = 1) {
  const p = spline(pts, 6);
  s.tube(p, p.map((_, i) => r * (0.85 + 0.2 * Math.sin(i * 1.7 + seed))), { k: r * 0.4, bump: { size: r * 1.1, amp: r * 0.2 } });
  for (let i = 0; i < p.length; i++) for (let q = 0; q < 3; q++) { const a = i * 2.1 + q * 2.1 + seed, v: V3 = [Math.sin(a), Math.sin(a * 1.3) * 0.4, Math.cos(a)]; s.tube([add(p[i], mul(v, r * 0.5)), add(p[i], add(mul(v, r * 1.1), mul(d, r * 0.9))), add(p[i], add(mul(v, r * 1.15), mul(d, r * 2)))], [r * 0.4, r * 0.38, r * 0.1], { k: r * 0.18 }); }
}
/** lock of curled hair falling along pts */
export const curlLock = (s: Sculpt, pts: V3[], r: number) => strand(s, pts, [r * 0.8, r, r * 0.95, r * 0.35], { k: r * 0.25, folds: { n: 3, amp: r * 0.2, twist: 12 }, bump: { size: r * 2.2, amp: r * 0.2 } }, 5);
/** short pleated skirt or tunic end from the waist (y0) to y1, radius r at the hem */
export function kilt(c: Fig, cell: number, y0: number, y1: number, r = 0.25, o: { folds?: number; amp?: number; seed?: number } = {}) {
  const [x, , z] = c.j.pelvis, R = [hoop([x, y0, z], 0.16, 0.13, 0, 330, 12), hoop([x, (y0 * 2 + y1) / 3, z + 0.005], 0.185, 0.16, 0, 330, 12), hoop([x, y1, z + 0.015], r, r * 0.88, 0, 330, 12)];
  fine(c.s, cell * 0.78, () => { drape(c.s, R, { closed: true, folds: o.folds ?? 15, amp: (o.amp ?? 0.03) * 1.3, top: 0.3, seed: o.seed ?? 3, hem: 0.02, thick: 0.03, k: 0.006 }); });
}
/** muscle cuirass on a nude, muscular torso: its rims, two rows of leather tongues, straps on the shoulders, knotted sash */
export function lorica(c: Fig, cell: number, o: { sash?: boolean; hem?: number; medusa?: boolean } = {}) {
  const { s, j, F, T } = c, ring = (y: number, dip: number, q: number) => Array.from({ length: 33 }, (_, i): V3 => { const a = (i / 32) * TAU; return T(Math.sin(a) * 0.158 * q, y - dip * Math.max(0, Math.cos(a)) ** 2, Math.cos(a) * 0.132 * q + 0.008); });
  kilt(c, cell, j.pelvis[1] + 0.02, o.hem ?? 0.62, 0.215, { seed: 5, folds: 13, amp: 0.02 });
  s.tube(ring(0.03, 0.055, 1.04), 0.0165, { k: 0.006 }); s.tube(ring(0.06, 0.055, 1.02), 0.008, { k: 0.005 });
  crisp(s, 0.014, () => {
    for (const [row, y, len, lift, n] of [[1, 0.0, 0.2, 0.03, 19], [0, 0.015, 0.105, 0.05, 17]] as const) for (let i = 0; i < n; i++) {
      const a = ((i + row * 0.5) / n) * TAU, dy = -0.05 * Math.max(0, Math.cos(a)) ** 2, d: V3 = [Math.sin(a), 0, Math.cos(a)], p = (t: number, w = 0): V3 => { const q = 0.172 + lift + Math.max(0, t - dy) * 0.24, v = c.T(0, y + dy - t, 0); return [v[0] + Math.sin(a) * q + Math.cos(a) * w, v[1], v[2] + Math.cos(a) * q * 0.86 - Math.sin(a) * w + 0.008]; };
      s.tube([p(0), p(len * 0.5), p(len)], [0.019, 0.0225, 0.0215], { k: 0.003, squash: [d, 0.55] });
      for (const e of [-1, 0, 1]) s.tube([p(len, e * 0.012), p(len + 0.035, e * 0.013)], [0.0065, 0.005], { k: 0.003 });
    }
    // breast muscles beaten into the metal
    for (const e of SIDES) strand(s, [F(e * 0.012, 0.42, 0.004), F(e * 0.02, 0.31, 0.006), F(e * 0.08, 0.275, 0.006), F(e * 0.135, 0.31, 0.004)], [0.006, 0.011, 0.012, 0.005], { k: 0.012 });
    for (const y of [0.22, 0.16]) for (const e of SIDES) strand(s, [F(e * 0.008, y + 0.045, 0.002), F(e * 0.05, y + 0.035, 0.004), F(e * 0.055, y - 0.005, 0.004), F(e * 0.01, y - 0.01, 0.002)], [0.005, 0.009, 0.009, 0.004], { k: 0.012 });
    // rims at the neck and the arms, straps with buckles
    strand(s, [F(-0.085, 0.53, 0.0), F(-0.05, 0.47, 0.012), F(0, 0.45, 0.012), F(0.05, 0.47, 0.012), F(0.085, 0.53, 0.0)], 0.011, { k: 0.004 });
    for (const [e, S, E] of [[1, j.shoulderL, j.elbowL], [-1, j.shoulderR, j.elbowR]] as Array<[Side, V3, V3]>) {
      strand(s, [add(S, [-e * 0.05, 0.06, -0.06]), add(S, [-e * 0.045, 0.085, 0.0]), F(e * 0.1, 0.44, 0.014), F(e * 0.095, 0.36, 0.014)], [0.026, 0.03, 0.028, 0.02], { k: 0.006, squash: [[0, 0.5, 1], 0.6] }); s.ball(F(e * 0.095, 0.36, 0.026), 0.014, { k: 0.004 });
      const n = norm(sub(E, S)), u = norm(cross(n, [0, 0, 1])), v = cross(n, u);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, d = add(mul(u, Math.cos(a)), mul(v, Math.sin(a))); s.tube([add(add(S, mul(n, 0.015)), mul(d, 0.06)), add(add(S, mul(n, 0.075)), mul(d, 0.072)), add(add(S, mul(n, 0.135)), mul(d, 0.075))], [0.018, 0.021, 0.019], { k: 0.004, squash: [d, 0.5] }); }
    }
    if (o.medusa) { const G = F(0, 0.36, 0.014); s.ell(G, [0.03, 0.036, 0.018], { k: 0.006 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.tube([add(G, [Math.sin(a) * 0.028, Math.cos(a) * 0.033, 0.004]), add(G, [Math.sin(a + 0.4) * 0.046, Math.cos(a + 0.4) * 0.05, 0.004])], [0.01, 0.005], { k: 0.004 }); } }
  });
  if (o.sash) {
    s.tube(Array.from({ length: 29 }, (_, i): V3 => { const a = (i / 28) * TAU; return T(Math.sin(a) * 0.153, 0.16 - 0.02 * Math.cos(a), Math.cos(a) * 0.132 + 0.012); }), 0.019, { k: 0.006, folds: { n: 4, amp: 0.004, twist: 2 } });
    s.ball(F(0.02, 0.15, 0.03), 0.027, { k: 0.01 }); for (const e of SIDES) strand(s, [F(0.02, 0.15, 0.03), F(0.02 + e * 0.05, 0.12, 0.035), F(0.02 + e * 0.05, 0.05, 0.03), F(0.02 + e * 0.08, -0.01, 0.04)], [0.018, 0.02, 0.022, 0.024], { k: 0.006, squash: [[0, 0, 1], 0.5] });
  }
}
/** open boots to the middle of the calf with a turned-down edge and laces */
export function boots({ s, j }: Fig, o: { h?: number; plain?: boolean } = {}) {
  for (const [A, K] of [[j.footL, j.kneeL], [j.footR, j.kneeR]] as Array<[V3, V3]>) {
    const n = norm(sub(K, A)), h = o.h ?? 0.24, at = (t: number): V3 => add(A, mul(n, t));
    s.limb(at(0.01), at(h), 0.05, 0.064, { k: 0.02 });
    if (o.plain) { s.ring(at(h), 0.066, 0.012, n, { k: 0.01 }); s.ring(at(h * 0.35), 0.053, 0.007, n, { k: 0.01 }); }
    else { s.tube([at(h - 0.045), at(h - 0.015), at(h + 0.005)], [0.071, 0.076, 0.069], { k: 0.004, folds: { n: 7, amp: 0.004 } }); for (let i = 0; i < 4; i++) s.tube([add(at(0.04 + i * 0.045), [-0.03, 0, 0.05]), add(at(0.06 + i * 0.045), [0.03, 0, 0.05])], 0.007, { k: 0.004 }); }
    s.slab(add(A, [0, -0.055, 0.05]), [0.09, 0.022, 0.25], 0.01, { k: 0.01 });
  }
}
/** helmet with raised visor and a horsehair crest */
export function crested(c: Fig, o: { crest?: number; visor?: boolean } = {}) {
  const { s } = c, H = headOf(c), q = o.crest ?? 1, B: [V3, V3, V3] = [H.x, H.u, H.f];
  s.detail(() => {
    s.ell(H(0, 0.05, -0.02), [0.106, 0.105, 0.122], { k: 0.005, basis: B }); s.ell(H(0, -0.03, -0.085), [0.085, 0.07, 0.05], { k: 0.02, basis: B }); s.ell(H(0, -0.03, 0.1), [0.07, 0.09, 0.08], { k: 0.006, basis: B, cut: true });
    if (o.visor) { strand(s, [H(-0.1, 0.075, 0.03), H(-0.06, 0.1, 0.1), H(0, 0.115, 0.135), H(0.06, 0.1, 0.1), H(0.1, 0.075, 0.03)], [0.018, 0.024, 0.026, 0.024, 0.018], { k: 0.006 }); for (const e of SIDES) s.ell(H(e * 0.036, 0.108, 0.115), [0.017, 0.01, 0.02], { k: 0.004, basis: B, cut: true }); }
    else strand(s, [H(-0.1, 0.05, 0.05), H(-0.06, 0.085, 0.1), H(0, 0.1, 0.122), H(0.06, 0.085, 0.1), H(0.1, 0.05, 0.05)], 0.013, { k: 0.005 });
    for (const e of SIDES) strand(s, [H(e * 0.1, 0.01, 0.02), H(e * 0.098, -0.05, 0.045), H(e * 0.075, -0.09, 0.07)], [0.03, 0.032, 0.012], { k: 0.008, squash: [H.x, 0.35] });
    const arc = (a: number, r: number) => H(0, 0.05 + Math.cos(a) * r, -0.02 - Math.sin(a) * r * 1.05);
    s.tube(Array.from({ length: 15 }, (_, i) => arc(-0.9 + (i / 14) * 2.9, 0.125)), 0.016, { k: 0.004 });
    for (let i = 0; i < 24; i++) { const a = -0.95 + (i / 23) * 3.3, l = q * (0.075 + 0.02 * Math.sin((i / 23) * 3)); for (const e of SIDES) s.tube([add(arc(a, 0.13), mul(H.x, e * 0.006)), add(arc(a + 0.05, 0.13 + l * 0.6), mul(H.x, e * 0.017)), add(arc(a + 0.12, 0.13 + l), mul(H.x, e * 0.012))], [0.016, 0.019, 0.007], { k: 0.003 }); }
  }, 0.014, 0.8);
}
export default [];

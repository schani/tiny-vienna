import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape, hoop, type DrapeOpt } from '../lib/drape.ts';
import type { HumanOpt } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { figure, flip, type Fig, type Side } from './palace-lib.ts';

/** Classical dress and gear shared by the ringhaus-*.ts works. The bake key covers only a work's own file: after a change here delete its cached works. */
export { figure, flip, type Fig, type Side };
export const SIDES: Side[] = [-1, 1];
export const TAU = Math.PI * 2;
export const val = (a: number[], n = 4) => spline(a.map((v) => [v, 0, 0] as V3), n).map((v) => v[0]);

export interface Spot { id: string; x: number; z: number; y: number; yaw: number }
/** compass bearing of a figure whose list entry has this yaw */
export const bearing = (yaw: number) => +((((180 - yaw) % 360) + 360) % 360).toFixed(1);
/** places [x, z, y, yaw] shared out among n sculptures: which one stands where is given by `order`, repeated along the list */
export function share(places: number[][], n: number, order: (i: number) => number, scale?: number) {
  return Array.from({ length: n }, (_, k) => {
    const [first, ...also] = places.flatMap(([x, z, y, yaw], i) => (order(i) === k ? [{ x, z, y, facing: bearing(yaw), ...(scale ? { scale } : {}) }] : []));
    return { ...first, also };
  });
}

/** cloth in finer cells than the body, mirrored for sg = -1 */
export const cloth = (s: Sculpt, cell: number, sg: Side, g: V3[][], q: DrapeOpt = {}) =>
  s.detail(() => drape(s, flip(sg, g), { hem: 0.03, cols: Math.max(17, (q.folds ?? 7) * 5 + 1), ...q, thick: sheer(s, cell, q.thick) }), cell * 0.78, 0.8);
/** cloth thick enough for cells of 0.78 * cell: thinner sheets break into holes */
export const sheer = (s: Sculpt, cell: number, thick = 0.028) => Math.max(thick, (cell * 0.78 * 1.45) / s.scale);
/** p moved along the line to the axis through c until it lies d outside of what is sculpted already */
export function hug(s: Sculpt, p: V3, c: V3, d = 0): V3 {
  const n = norm([p[0] - c[0], 0, p[2] - c[2]]);
  let r = 0.4;
  for (let i = 0; i < 30; i++) {
    const v = s.probe([c[0] + n[0] * r, p[1], c[2] + n[2] * r]) - d;
    if (v < 0.002 || r < 0.02) break;
    r -= v * 0.8;
  }
  return [c[0] + n[0] * r, p[1], c[2] + n[2] * r];
}

/** rolled upper edge of a mantle along pts */
export function roll(s: Sculpt, sg: Side, pts: V3[], r = 0.034, seed = 0, axis?: V3) {
  let p = spline(flip(sg, [pts])[0], 5);
  if (axis) p = p.map((q) => hug(s, q, axis, -r * 0.1));
  // several strands of cloth side by side, thinning out toward the ends
  const N = p.length - 1, n = 3;
  for (let q = 0; q < n; q++) s.tube(p.map((v, i): V3 => [v[0], v[1] + Math.sin((i / N) * 7 + (q / n) * TAU + seed) * r * 0.62, v[2]]), p.map((_, i) => r * (0.36 + 0.34 * Math.sin((i / N) * Math.PI))), { k: 0.01 });
}

/** the body's front surface at torso (x, y), measured from close by so that arms held before the breast do not count */
export function lay({ s, T }: Fig, x: number, y: number, d = 0, z0 = 0.19): V3 {
  let z = z0;
  for (let i = 0; i < 24; i++) { const v = s.probe(T(x, y, z)); if (v < 0.002 || z < 0.03) break; z -= v * 0.8; }
  return T(x, y, z + d);
}

/** thin cloth on a woman's upper body, front and back, with girdle and short sleeves */
export function bodice(c: Fig, cell: number, o: { waist?: number; sleeves?: boolean; seed?: number } = {}) {
  const { s, j, T } = c;
  const w = o.waist ?? 0.17, f = (x: number, y: number, d: number) => lay(c, x, y, d);
  s.limb(T(0, 0.2, 0), T(0, -0.03, -0.02), 0.128, 0.165, { k: 0.05, squash: [[0, 0, 1], 0.85], folds: { n: 13, amp: 0.007 } });
  s.detail(() => {
    const ts = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];
    drape(s, [
      [add(j.shoulderR, [0.01, 0.065, 0.01]), f(-0.09, 0.51, 0.006), f(-0.05, 0.455, 0.006), f(0, 0.43, 0.006), f(0.05, 0.455, 0.006), f(0.09, 0.51, 0.006), add(j.shoulderL, [-0.01, 0.065, 0.01])],
      ts.map((q) => f(q * 0.15, 0.415 - 0.015 * (1 - q * q), 0.007)),
      ts.map((q) => f(q * 0.155, 0.36 - 0.015 * (1 - q * q), 0.008)),
      ts.map((q) => f(q * 0.15, 0.3, 0.01)),
      ts.map((q) => f(q * 0.14, (0.3 + w) / 2, 0.012)),
      ts.map((q) => f(q * 0.135, w, 0.004)),
    ], { folds: 13, amp: 0.011, top: 0.8, seed: o.seed ?? 3, thick: sheer(s, cell * 0.8, 0.02), clear: false });
    // the back, wrapping round to the flanks
    drape(s, [
      [add(j.shoulderL, [-0.01, 0.065, 0]), T(0.08, 0.52, -0.09), T(0, 0.5, -0.1), T(-0.08, 0.52, -0.09), add(j.shoulderR, [0.01, 0.065, 0])],
      [T(0.17, 0.33, 0.02), T(0.11, 0.35, -0.12), T(0, 0.35, -0.13), T(-0.11, 0.35, -0.12), T(-0.17, 0.33, 0.02)],
      [T(0.142, w, 0.02), T(0.1, w, -0.09), T(0, w, -0.11), T(-0.1, w, -0.09), T(-0.142, w, 0.02)],
    ], { folds: 11, amp: 0.013, top: 0.8, seed: (o.seed ?? 3) + 2, thick: sheer(s, cell * 0.8, 0.02) });
    s.tube(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return T(Math.sin(a) * 0.147, w + 0.003, Math.cos(a) * 0.125 + 0.005); }), 0.016, { k: 0.006 });
  }, cell * 0.7, 0.8);
  if (o.sleeves !== false) for (const [a, b] of [[j.shoulderL, j.elbowL], [j.shoulderR, j.elbowR]]) s.limb(lerp(a, b, 0.05), lerp(a, b, 0.6), 0.068, 0.082, { k: 0.02, folds: { n: 7, amp: 0.012, twist: 0.5 } });
}

/**
 * feathered wing from `root` along `dir`, its feathers pointing to `back`: three overlapping rows, each one ridged sheet,
 * so that nothing in it is thinner than the sheet. `lift` arches the arm, `face` is the side the coverts lie on.
 */
export function plumes(s: Sculpt, root: V3, dir: V3, back: V3, span: number, cell: number, o: { face?: V3; lift?: number; n?: number; m?: string; long?: number } = {}) {
  const d = norm(dir), b = norm(sub(back, mul(d, back[0] * d[0] + back[1] * d[1] + back[2] * d[2])));
  const q = norm(cross(b, d)), f = o.face ?? [0, 0, 1];
  const up = q[0] * f[0] + q[1] * f[1] + q[2] * f[2] < 0 ? mul(q, -1) : q;
  const n = o.n ?? 11, long = o.long ?? 1;
  const arm = (t: number) => add(add(root, mul(d, span * t)), mul(b, -span * (o.lift ?? 0.15) * Math.sin(Math.min(1, t * 1.2) ** 0.8 * Math.PI)));
  s.detail(() => {
    const th = Math.max(0.02 * span, (cell * 1.25) / s.scale);
    for (const [k, u1, off, m] of [[0, 1, 0, n], [1, 0.6, 0.5, n], [2, 0.32, 0, n - 2]] as number[][]) {
      const cols = m * 4 + 1;
      const row = (u: number): V3[] => Array.from({ length: cols }, (_, i) => {
        const t = 0.02 + (0.98 * i) / (cols - 1);
        const ph = (((i / 4 + off) % 1) + 1) % 1, r = Math.sin(ph * Math.PI);
        // the outermost quills are the longest and sweep toward the tip
        const L = span * long * (0.3 + 0.24 * Math.sin(Math.min(1, t * 1.05) * 2.6)) * u1 * (t > 0.72 ? Math.sqrt(1 - ((t - 0.72) / 0.295) ** 2) : 1);
        const l = L * (u < 0.98 ? u : 0.86 + 0.16 * Math.sqrt(r));
        const sweep = span * 0.3 * t * t * (l / span);
        return add(add(arm(t), add(mul(b, l), mul(d, sweep * 1.6))), mul(up, (k * 0.028 + (1 - u) * 0.02 + (0.016 * r - 0.006) * Math.min(1, u * 3)) * span));
      });
      s.sheet([0, 0.3, 0.6, 0.85, 1].map(row), th, { m: o.m, k: 0.004 });
    }
    s.tube([0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map((t) => add(arm(t), mul(up, 0.02 * span))), [0.075, 0.072, 0.066, 0.058, 0.05, 0.042, 0.032, 0.014].map((r) => r * span), { m: o.m, k: 0.015 * span, bump: { size: 0.085 * span, amp: 0.007 * span, long: 1.6 } });
  }, cell, 0.8);
}

/** pleated skirt from the girdle to `hem`, over whatever legs are already there */
export function skirt(c: Fig, cell: number, o: { hem?: number; folds?: number; amp?: number; seed?: number; wide?: number; top?: number } = {}) {
  const { s, j } = c;
  const [x, y, z] = j.pelvis;
  const hem = o.hem ?? 0.03, w = o.wide ?? 1, f = 1 - hem / 0.95;
  const fx = ((j.footL[0] + j.footR[0]) / 2) * f + x * (1 - f), fz = ((j.footL[2] + j.footR[2]) / 2) * f + z * (1 - f) + 0.02;
  s.detail(() => drape(s, [
    hoop([x, y + 0.1, z], 0.162, 0.122, 0, 330, 12), hoop([x, y - 0.01, z], 0.192, 0.152, 0, 330, 12),
    hoop([(x + fx) / 2, (y + hem) / 2, (z + fz) / 2], 0.198 * (0.5 + w / 2), 0.176 * (0.5 + w / 2), 0, 330, 12), hoop([fx, hem, fz], 0.255 * w, 0.225 * w, 0, 330, 12),
  ], { closed: true, folds: o.folds ?? 17, amp: o.amp ?? 0.044, top: o.top ?? 0.28, seed: o.seed ?? 8, hem: 0.018, drift: 0.5, thick: sheer(s, cell) }), cell * 0.78, 0.8);
}

/**
 * mantle laid round the hips, open on side sg where it is gathered: the usual dress of poets and philosophers.
 * y = height of its upper edge, hem = lower edge in front, low = lower edge on side sg
 */
export function hipCloth(c: Fig, cell: number, sg: Side, o: { y?: number; hem?: number; low?: number; seed?: number; folds?: number; tail?: number } = {}) {
  const { s } = c;
  const y = o.y ?? 1.0, h = o.hem ?? 0.32, l = o.low ?? h + 0.1, sd = o.seed ?? 3;
  const m = (h + y) / 2;
  cloth(s, cell, sg, [
    [[0.13, y + 0.07, -0.13], [-0.06, y + 0.02, -0.17], [-0.2, y - 0.02, -0.06], [-0.18, y - 0.04, 0.1], [-0.03, y - 0.04, 0.18], [0.13, y + 0.03, 0.13], [0.2, y + 0.07, 0.02]],
    [[0.18, m + 0.05, -0.17], [-0.05, m, -0.22], [-0.24, m, -0.08], [-0.21, m - 0.04, 0.17], [-0.02, m, 0.25], [0.16, m + 0.1, 0.2], [0.24, m + 0.12, 0.04]],
    [[0.2, h - 0.04, -0.17], [-0.05, h - 0.06, -0.24], [-0.27, h - 0.05, -0.08], [-0.22, h - 0.03, 0.18], [-0.01, h, 0.25], [0.17, l, 0.2], [0.26, l - 0.06, 0.03]],
  ], { folds: o.folds ?? 11, amp: 0.05, top: 0.55, seed: sd, drift: 1.8, hem: 0.03 });
  roll(s, sg, [[0.1, y + 0.08, -0.15], [-0.08, y + 0.02, -0.17], [-0.21, y - 0.02, -0.04], [-0.17, y - 0.04, 0.13], [0, y - 0.03, 0.19], [0.14, y + 0.04, 0.13], [0.2, y + 0.07, 0]], 0.036, sd, [0, 0, 0]);
  // the end that hangs from the hip in a zigzag
  const t = o.tail ?? 0.4;
  if (t) cloth(s, cell, sg, [
    [[0.14, y + 0.04, 0.15], [0.21, y + 0.05, 0.09], [0.23, y + 0.05, -0.01]],
    [[0.15, y - t * 0.5, 0.2], [0.25, y - t * 0.45, 0.13], [0.27, y - t * 0.5, -0.02]],
    [[0.13, y - t * 0.9, 0.22], [0.25, y - t * 1.1, 0.14], [0.29, y - t * 0.8, -0.03]],
  ], { folds: 4, amp: 0.042, top: 0.6, seed: sd + 4, hem: 0.05, clear: 0.01 });
}

/** mantle over the shoulder of side sg, across the breast to the other hip and down over the legs: himation and toga; `bare` leaves the free breast nude */
export function toga(c: Fig, cell: number, sg: Side, o: { hem?: number; seed?: number; sinus?: number; tail?: number; arm?: V3 } = {}) {
  const { s, j, F } = c;
  const h = o.hem ?? 0.2, sd = o.seed ?? 2;
  const S: V3 = sg > 0 ? j.shoulderL : [-j.shoulderR[0], j.shoulderR[1], j.shoulderR[2]];
  const f = (x: number, y: number, d: number): V3 => { const p = F(sg * x, y, d); return [sg * p[0], p[1], p[2]]; };
  // lower part round the legs
  cloth(s, cell, sg, [
    [[0.16, 1.05, -0.15], [-0.05, 0.98, -0.18], [-0.21, 0.93, -0.06], [-0.18, 0.9, 0.12], [-0.02, 0.98, 0.18], [0.14, 1.06, 0.13], [0.2, 1.1, 0]],
    [[0.2, 0.6, -0.19], [-0.06, 0.58, -0.22], [-0.25, 0.55, -0.08], [-0.21, 0.52, 0.17], [-0.01, 0.58, 0.25], [0.17, 0.68, 0.2], [0.26, 0.7, 0.02]],
    [[0.23, h, -0.2], [-0.06, h - 0.04, -0.25], [-0.28, h - 0.02, -0.08], [-0.23, h, 0.2], [0, h + 0.02, 0.27], [0.18, h + 0.12, 0.21], [0.28, h + 0.12, 0.02]],
  ], { folds: 12, amp: 0.05, top: 0.5, seed: sd, drift: 1.8 });
  // broad band from the free hip up over the breast to the shoulder and down the back
  const w = o.sinus ?? 0.2;
  cloth(s, cell, 1, flip(sg, [
    [[-0.22, 0.98, -0.02], f(-0.13, 0.08, 0.02), f(0, 0.2, 0.012), f(0.1, 0.37, 0.012), add(S, [-0.02, 0.07, 0.03]), add(S, [0.0, 0.045, -0.08]), add(S, [-0.03, -0.12, -0.13])],
    [[-0.235, 0.92, -0.02], f(-0.12, -0.0, 0.035), f(0.02, 0.1, 0.035), f(0.13, 0.28, 0.025), add(S, [0.055, 0.045, 0.035]), add(S, [0.07, 0.02, -0.08]), add(S, [0.03, -0.14, -0.15])],
    [[-0.235, 0.92 - w * 0.5, 0.0], f(-0.1, -0.03 - w * 0.55, 0.06), f(0.06, 0.05 - w * 0.4, 0.06), f(0.17, 0.2 - w * 0.2, 0.04), add(S, [0.085, -0.08, 0.05]), add(S, [0.11, -0.1, -0.06]), add(S, [0.07, -0.2, -0.15])],
  ]), { folds: 6, amp: 0.032, top: 0.9, seed: sd + 3, fall: 0.3, cols: 60, hem: 0.02 });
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

/** loop round the axis through c; f gives [height, radius x, radius z] at the angle (0 = front, 90 = own left) */
export const loop = (c: V3, f: (a: number) => [number, number, number], n = 14): V3[] =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, [y, rx, rz] = f(a); return [c[0] + Math.sin(a) * rx, y, c[2] + Math.cos(a) * rz]; });
/** overfold of a peplos hanging from the girdle; hem at `y`, rising by `slant` toward the own left */
export function overfold(c: Fig, cell: number, o: { y?: number; top?: number; slant?: number; folds?: number; amp?: number; seed?: number } = {}) {
  const { s, j } = c, P = j.pelvis, y = o.y ?? 0.76, q = o.slant ?? 0, a: V3 = [P[0], 0, P[2]], top = o.top ?? P[1] + 0.19;
  s.detail(() => drape(s, [
    loop(a, () => [top, 0.15, 0.125]), loop(a, () => [top - 0.12, 0.185, 0.155]), loop(a, (u) => [y + q * Math.sin(u) + 0.035 * Math.cos(u * 2 + 1), 0.228, 0.2]),
  ], { closed: true, folds: o.folds ?? 15, amp: o.amp ?? 0.042, top: 0.35, seed: o.seed ?? 6, hem: 0.02, thick: sheer(s, cell) }), cell * 0.78, 0.8);
}
/**
 * himation wound round the body: upper edge from y0 on side -sg to y1 on side sg, lower edge from h0 to h1, so that it runs slantwise.
 * `tail` = length of the end hanging at side sg, `up` carries the end over the shoulder of side sg
 */
export function mantle(c: Fig, cell: number, sg: Side, o: { y0?: number; y1?: number; h0?: number; h1?: number; folds?: number; amp?: number; seed?: number; tail?: number; up?: boolean; drift?: number } = {}) {
  const { s, j, T } = c, P = j.pelvis, a: V3 = [P[0], 0, P[2]];
  const { y0 = 0.98, y1 = 1.12, h0 = 0.2, h1 = 0.5 } = o, sd = o.seed ?? 3;
  const mix = (p: number, q: number) => (u: number) => p + (q - p) * (0.5 + 0.5 * Math.sin(u) * sg);
  const Y = mix(y0, y1), H = mix(h0, h1);
  s.detail(() => drape(s, [
    loop(a, (u) => [Y(u), 0.17, 0.14]), loop(a, (u) => [Y(u) * 0.72 + H(u) * 0.28, 0.21, 0.18]), loop(a, (u) => [Y(u) * 0.36 + H(u) * 0.64, 0.225, 0.2]), loop([a[0], 0, a[2] + 0.01], (u) => [H(u) + 0.03 * Math.sin(u * 2 + sd), 0.24, 0.215]),
  ], { closed: true, folds: o.folds ?? 12, amp: o.amp ?? 0.044, top: 0.55, seed: sd, drift: (o.drift ?? 3) * sg, hem: 0.012, thick: sheer(s, cell) }), cell * 0.78, 0.8);
  // rolled upper edge
  roll(s, 1, [...Array(13)].map((_, i) => { const u = sg * (-2.9 + i * 0.44); return [a[0] + Math.sin(u) * 0.2, Y(u) + 0.004, a[2] + Math.cos(u) * 0.17] as V3; }), 0.034, sd, a);
  const t = o.tail ?? 0.5;
  if (t) for (const [d, l, q] of [[0, 1, 0], [0.035, 0.72, 5]]) cloth(s, cell, sg, [
    [[0.13, y1 + 0.02, 0.13 + d], [0.19 + d, y1 + 0.02, 0.06], [0.2 + d, y1 + 0.02, -0.05]],
    [[0.17, y1 - t * 0.5 * l, 0.19 + d], [0.245 + d, y1 - t * 0.5 * l, 0.08], [0.26 + d, y1 - t * 0.5 * l, -0.07]],
    [[0.17, y1 - t * l + 0.06, 0.2 + d], [0.26 + d, y1 - t * l - 0.05, 0.09], [0.28 + d, y1 - t * l + 0.05, -0.08]],
  ], { folds: 4, amp: 0.042, top: 0.5, seed: sd + 4 + q, hem: 0.05, clear: 0.008 });
  if (o.up) {
    const S = sg > 0 ? j.shoulderL : j.shoulderR;
    cloth(s, cell, 1, flip(sg, [[-0.02, 0.05], [0.05, 0.02], [0.1, -0.05]].map(([dx, dz]): V3[] => {
      const m = (p: V3): V3 => [p[0] * sg, p[1], p[2]];
      return [m(T(sg * (-0.02 + dx), 0.05, 0.17)), m(T(sg * (0.07 + dx * 0.9), 0.3, 0.17)), add(m(S), [-0.04 + dx, 0.075 - Math.abs(dz) * 0.3, 0.04]), add(m(S), [-0.04 + dx, 0.05, -0.08]), add(m(S), [-0.04 + dx, -0.35, -0.16]), add(m(S), [-0.03 + dx, -0.72, -0.18])];
    })), { folds: 3, amp: 0.024, top: 0.9, seed: sd + 8, cols: 40 });
  }
}
/** standing woman, 1.8 m: the weight on the leg of side sg, the other knee showing through the cloth */
export const standing = (sg: Side): Pose => ({
  female: true, headScale: 1.1, hair: 'bun', toes: 12, side: sg * 5, traits: { brow: 0.35, lips: 1.1, smile: 0.2, hollow: -0.5 },
  footL: sg > 0 ? [0.09, 0.07, -0.02] : [0.15, 0.07, 0.15], footR: sg > 0 ? [-0.15, 0.07, 0.15] : [-0.09, 0.07, -0.02],
});

/** cloak from both shoulders down the back, gathered on the breast; over the forearm of side sg if `arm` */
export function chlamys(c: Fig, cell: number, sg: Side, o: { hem?: number; seed?: number; arm?: boolean; wide?: number; /** two broad rolls instead of three fine ones */ broad?: boolean } = {}) {
  const { s, j } = c;
  const h = o.hem ?? 0.35, w = o.wide ?? 0.3, sd = o.seed ?? 4;
  const [A, B] = [j.shoulderR, j.shoulderL];
  cloth(s, cell, 1, [
    [add(A, [-0.03, 0.05, 0.05]), add(A, [0.04, 0.07, -0.05]), add(j.neck, [0, 0.0, -0.09]), add(B, [-0.04, 0.07, -0.05]), add(B, [0.03, 0.05, 0.05])],
    [add(A, [-0.08, -0.15, -0.06]), add(A, [0.02, -0.16, -0.14]), add(j.neck, [0, -0.22, -0.17]), add(B, [-0.02, -0.16, -0.14]), add(B, [0.08, -0.15, -0.06])],
    [[-w, 0.8, -0.1], [-w * 0.6, 0.8, -0.19], [0, 0.8, -0.22], [w * 0.6, 0.8, -0.19], [w, 0.8, -0.1]],
    [[-w * 1.1, h, -0.08], [-w * 0.6, h, -0.2], [0, h, -0.24], [w * 0.6, h, -0.2], [w * 1.1, h, -0.08]],
  ], { folds: 9, amp: 0.045, top: 0.2, seed: sd });
  // collar folds over the breast to a brooch on the free shoulder
  const on = (x: number, y: number, d: number) => lay(c, x, y, d);
  const collar = (o.broad ? [[0, 0], [0.7, 0.037], [1.5, 0.076]] : [[0, 0], [1, 0.05], [2, 0.1]]).map(([k, d]) => spline([add(A, [0, 0.05 - k * 0.012, 0.04 + k * 0.01]), on(-0.09, 0.49 - d, 0.012), on(0.0, 0.45 - d * 1.1, 0.016), on(0.09, 0.49 - d, 0.012), add(B, [0, 0.05 - k * 0.012, 0.04 + k * 0.01])], 4));
  collar.forEach((p, k) => s.tube(p, (o.broad ? 0.034 : 0.024) - k * 0.003, { k: o.broad ? 0.02 : 0.012 }));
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

/** chain of links along a line of points */
export function chainOf(s: Sculpt, p: V3[], r: number) {
  for (let i = 0; i + 1 < p.length; i++) s.tube([lerp(p[i], p[i + 1], 0.08), lerp(p[i], p[i + 1], 0.92)], [r * 0.8, r], { k: 0.002 });
}
/** orthonormal frame at p: z = `f`, y close to `u` */
export const turnTo = (f: V3, u: V3 = [0, 1, 0]): [V3, V3, V3] => { const z = norm(f), x = norm(cross(u, z)); return [x, cross(z, x), z]; };
export type Pose = HumanOpt;
export default [];

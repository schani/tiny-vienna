export type V3 = [number, number, number];

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
export const lerp = (a: V3, b: V3, t: number): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
export const mid = (a: V3, b: V3): V3 => lerp(a, b, 0.5);
const D = Math.PI / 180;

/** Rigid transform + uniform scale. `r` is a row-major 3x3 rotation. */
export interface Xf {
  r: number[];
  t: V3;
  s: number;
}
export const IDENT: Xf = { r: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0], s: 1 };

const mm = (a: number[], b: number[]) => {
  const o = new Array<number>(9);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return o;
};
export const applyR = (r: number[], p: V3): V3 => [
  r[0] * p[0] + r[1] * p[1] + r[2] * p[2],
  r[3] * p[0] + r[4] * p[1] + r[5] * p[2],
  r[6] * p[0] + r[7] * p[1] + r[8] * p[2],
];
/** Euler degrees, applied X then Z then Y (pitch, roll, yaw). */
export function euler(x = 0, y = 0, z = 0): number[] {
  const [cx, sx, cy, sy, cz, sz] = [
    Math.cos(x * D), Math.sin(x * D), Math.cos(y * D), Math.sin(y * D), Math.cos(z * D), Math.sin(z * D),
  ];
  const X = [1, 0, 0, 0, cx, -sx, 0, sx, cx];
  const Y = [cy, 0, sy, 0, 1, 0, -sy, 0, cy];
  const Z = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
  return mm(Y, mm(Z, X));
}
export const applyXf = (m: Xf, p: V3): V3 => add(mul(applyR(m.r, p), m.s), m.t);
export const compose = (a: Xf, b: Xf): Xf => ({ r: mm(a.r, b.r), t: applyXf(a, b.t), s: a.s * b.s });

/** Two-bone IK: returns the middle joint between a and b, bent toward `pole`. Clamps b into reach. */
export function bend(a: V3, b: V3, l1: number, l2: number, pole: V3): { joint: V3; end: V3 } {
  let d = sub(b, a);
  let L = len(d);
  const max = (l1 + l2) * 0.999;
  if (L > max) {
    b = add(a, mul(norm(d), max));
    d = sub(b, a);
    L = max;
  }
  const u = norm(d);
  const x = (L * L + l1 * l1 - l2 * l2) / (2 * L || 1);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  let p = sub(pole, mul(u, dot(pole, u)));
  if (len(p) < 1e-4) p = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
  return { joint: add(add(a, mul(u, x)), mul(norm(p), h)), end: b };
}

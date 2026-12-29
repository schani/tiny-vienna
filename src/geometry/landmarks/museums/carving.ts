import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { crownedShield } from '../../heroes/edgeKit';
import { curl, drape, laurel, bead } from './lean';

/**
 * Stone reliefs in the spandrels, friezes and gables: a surface laid over rounded limbs that melt into each other, its rim following
 * the outline. Poses after the photographs "NHM Mittelrisalit", "NHM Portal 2019" and "KHM exterior 9901".
 */

/** limb from a to b [x, y, height over the wall] with radii at both ends; `fold` cuts drapery along it */
interface Limb { a: V3; b: V3; r0: number; r1: number; fold?: number }
interface Wing { o: Pt2; tips: Pt2[]; r: number }
const L = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, r0: number, r1 = r0, fold = 0): Limb => ({ a: [ax, ay, az], b: [bx, by, bz], r0, r1, fold });

/** w by h box about the origin; limbs in the same units, everything enlarged by k, cells of `cell` metres */
function relief(m: Mat, w: number, h: number, k: number, cell: number, limbs: Limb[], wings: Wing[] = []): Part {
  const p = new Part();
  const [nx, ny] = [Math.ceil((w * k) / cell), Math.ceil((h * k) / cell)];
  const height = (u: number, v: number): number => {
    let top = 0;
    for (const { a, b, r0, r1, fold } of limbs) {
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const t = Math.max(0, Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      const r = r0 + (r1 - r0) * t;
      const q = r * r - (u - a[0] - dx * t) ** 2 - (v - a[1] - dy * t) ** 2;
      if (q <= 0) continue;
      const l = Math.hypot(dx, dy) || 1;
      const side = ((u - a[0]) * dy - (v - a[1]) * dx) / l;
      const e = a[2] + (b[2] - a[2]) * t + Math.sqrt(q) * 0.85 + (fold ? 0.016 * Math.sin((side / r) * fold + t * 3) : 0);
      // limbs melt into each other over a few centimetres
      const g = Math.max(0, 0.03 - Math.abs(e - top)) / 0.03;
      top = Math.max(top, e) + (top > 0 ? g * g * 0.0075 : 0);
    }
    for (const { o, tips, r } of wings) for (let i = 0; i < tips.length; i++) {
      const [dx, dy] = [tips[i][0] - o[0], tips[i][1] - o[1]];
      const t = Math.max(0, Math.min(1, ((u - o[0]) * dx + (v - o[1]) * dy) / (dx * dx + dy * dy)));
      const f = Math.hypot(u - o[0] - dx * t, v - o[1] - dy * t);
      const g = r * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 0.9)));
      // feathers lie over each other like tiles
      if (f < g) top = Math.max(top, 0.035 + 0.035 * (i / tips.length) + 0.04 * Math.sqrt(1 - (f / g) ** 2));
    }
    return top;
  };
  const grid = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i): V3 => { const [u, v] = [(i / nx - 0.5) * w, (j / ny - 0.5) * h]; return [u, v, height(u, v)]; }));
  // empty corners beside the figure are drawn in to its outline, so that the rim is no staircase
  const inside = grid.map((row) => row.map((q) => q[2] > 0));
  const rim = grid.map((row, j) => row.map((q, i): V3 | undefined => {
    if (inside[j][i]) return q;
    const near: Pt2[] = [];
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inside[j + b]?.[i + a]) near.push([grid[j + b][i + a][0], grid[j + b][i + a][1]]);
    if (!near.length) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) if (inside[j + b]?.[i + a]) near.push([grid[j + b][i + a][0], grid[j + b][i + a][1]]);
    if (!near.length) return undefined;
    let [x, y] = [0, 0];
    for (const [a, b] of near) {
      let [lo, hi] = [0, 1];
      for (let k = 0; k < 6; k++) { const t = (lo + hi) / 2; if (height(q[0] + (a - q[0]) * t, q[1] + (b - q[1]) * t) > 0) hi = t; else lo = t; }
      x += q[0] + (a - q[0]) * hi;
      y += q[1] + (b - q[1]) * hi;
    }
    return [x / near.length, y / near.length, 0];
  }));
  p.curve(() => {
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = [rim[j][i], rim[j][i + 1], rim[j + 1][i + 1], rim[j + 1][i]];
      if (!(inside[j][i] || inside[j][i + 1] || inside[j + 1][i + 1] || inside[j + 1][i])) continue;
      const v = c.filter((q): q is V3 => !!q).map((q): V3 => [q[0] * k, q[1] * k, q[2] * k]);
      if (v.length === 4) p.quad(m, v[0], v[1], v[2], v[3]);
      else if (v.length === 3) p.tri(m, v[0], v[1], v[2]);
    }
  });
  return p;
}

const mirror = (l: Limb[]): Limb[] => l.map((q) => ({ ...q, a: [-q.a[0], q.a[1], q.a[2]], b: [-q.b[0], q.b[1], q.b[2]] }));
const done = new Map<string, Part>();
/** modelled once per pose, side, size and stone */
function once(key: string, make: () => Part): Part { let q = done.get(key); if (!q) done.set(key, (q = make())); return q; }

/** head with a knot of hair looking to the right */
const face = (x: number, y: number, r: number, z = 0.06): Limb[] => [L(x, y - r * 0.35, z, x + r * 0.15, y + r * 0.35, z, r * 0.78, r * 0.85), L(x - r * 0.55, y + r * 0.35, z - 0.01, x + r * 0.35, y + r * 0.8, z, r * 0.62, r * 0.6), L(x + r * 0.72, y - r * 0.1, z + r * 0.2, x + r * 0.85, y - r * 0.18, z + r * 0.2, r * 0.2), L(x - r * 0.95, y + r * 0.2, z - 0.02, x - r * 0.9, y, z - 0.02, r * 0.42)];

const VICTORY: Limb[] = [
  ...face(0.26, 0.6, 0.085), L(0.22, 0.47, 0.04, 0.25, 0.54, 0.05, 0.05), L(0.1, 0.24, 0.05, 0.2, 0.42, 0.05, 0.12, 0.13), L(-0.04, 0.02, 0.05, 0.1, 0.24, 0.05, 0.15, 0.11, 7),
  L(-0.04, 0.02, 0.06, -0.26, -0.27, 0.07, 0.15, 0.1, 9), L(-0.26, -0.27, 0.07, -0.58, -0.55, 0.03, 0.1, 0.045, 8), L(-0.08, -0.06, 0.02, -0.32, -0.42, 0.02, 0.13, 0.09, 8), L(-0.32, -0.42, 0.02, -0.66, -0.64, 0.01, 0.08, 0.03),
  L(0.26, 0.42, 0.07, 0.55, 0.52, 0.08, 0.05, 0.042), L(0.55, 0.52, 0.08, 0.9, 0.66, 0.06, 0.042, 0.03), L(0.2, 0.4, 0.02, 0.5, 0.4, 0.03, 0.045, 0.04), L(0.5, 0.4, 0.03, 0.84, 0.58, 0.04, 0.04, 0.03),
  L(-0.1, 0.02, 0, -0.45, -0.1, 0.01, 0.07, 0.05, 5), L(-0.45, -0.1, 0.01, -0.74, 0.02, 0, 0.055, 0.035), L(-0.74, 0.02, 0, -0.86, -0.12, 0, 0.04, 0.03), L(-0.3, -0.3, 0, -0.62, -0.3, 0, 0.06, 0.045, 5), L(-0.62, -0.3, 0, -0.82, -0.42, 0, 0.05, 0.02),
];
const PINIONS: Pt2[] = [[-0.98, 0.56], [-1, 0.67], [-0.94, 0.76], [-0.8, 0.78], [-0.9, 0.46], [-0.78, 0.36], [-0.64, 0.27], [-0.5, 0.2], [-0.36, 0.16]];
/** winged woman flying to the right (s = 1), holding a wreath with both hands over the crown of the arch; about 2 k wide */
export function victory(p: Part, m: Mat, x: number, y: number, z: number, k: number, s: 1 | -1, cell = 0.07) {
  p.add(once(`victory${m}${k}${s}`, () => {
    const q = relief(m, 2.1, 1.65, k, cell, s > 0 ? VICTORY : mirror(VICTORY), [{ o: [0.1 * s, 0.42], tips: PINIONS.map(([a, b]) => [a * s, b]), r: 0.062 }]);
    laurel(q, m, s * 0.98 * k, 0.68 * k, 0.02, 0.1 * k, 0.03 * k, 12);
    return q;
  }), x, y, z);
}

/** poses of the spandrel figures, about 1 high; they turn to the right */
const POSES: Limb[][] = [
  // standing with a jar at the feet, one hand raised, a child at the hip
  [...face(0, 0.4, 0.062), L(0, 0.31, 0.03, 0.01, 0.35, 0.04, 0.035), L(-0.02, 0.12, 0.05, -0.01, 0.26, 0.05, 0.085, 0.095), L(-0.05, -0.02, 0.05, -0.02, 0.12, 0.05, 0.1, 0.08), L(-0.05, -0.04, 0.07, 0.04, -0.24, 0.07, 0.085, 0.055), L(0.04, -0.24, 0.07, 0.03, -0.46, 0.03, 0.055, 0.03), L(-0.09, -0.06, 0.03, -0.09, -0.26, 0.02, 0.085, 0.07, 7), L(-0.09, -0.26, 0.02, -0.16, -0.45, 0.01, 0.075, 0.06, 7), L(0.03, -0.46, 0.03, 0.09, -0.48, 0.02, 0.026),
    L(0.07, 0.27, 0.05, 0.16, 0.18, 0.08, 0.036, 0.03), L(0.16, 0.18, 0.08, 0.21, 0.34, 0.05, 0.03, 0.022), L(-0.1, 0.27, 0.03, -0.19, 0.12, 0.03, 0.036, 0.032), L(-0.19, 0.12, 0.03, -0.17, -0.05, 0.03, 0.032, 0.028), L(-0.2, -0.3, 0.02, -0.2, -0.4, 0.02, 0.06, 0.045), L(-0.2, -0.2, 0, -0.2, -0.27, 0.01, 0.03, 0.05), L(0.16, 0.06, 0.04, 0.17, 0.09, 0.04, 0.042), L(0.13, -0.08, 0.03, 0.16, 0.03, 0.03, 0.05, 0.05), L(0.14, -0.1, 0.03, 0.2, -0.2, 0.02, 0.036, 0.025)],
  // robed, bent over a child
  [...face(0.03, 0.38, 0.062, 0.08), L(-0.08, 0.24, 0.07, 0, 0.31, 0.08, 0.1, 0.08, 5), L(-0.11, 0.04, 0.06, -0.08, 0.24, 0.07, 0.12, 0.11, 7), L(-0.11, 0.02, 0.07, 0.09, -0.08, 0.1, 0.12, 0.09, 7), L(0.09, -0.08, 0.1, 0.06, -0.42, 0.05, 0.085, 0.06, 8), L(-0.12, -0.04, 0.03, -0.08, -0.42, 0.02, 0.12, 0.11, 10), L(-0.18, -0.44, 0.01, 0.1, -0.46, 0.02, 0.05, 0.04, 5), L(0, 0.22, 0.11, 0.12, 0.1, 0.13, 0.042, 0.034), L(0.12, 0.1, 0.13, 0.2, 0.18, 0.08, 0.032, 0.025),
    L(0.2, 0.24, 0.04, 0.2, 0.27, 0.04, 0.045), L(0.19, 0.06, 0.03, 0.2, 0.18, 0.04, 0.055, 0.05), L(0.19, 0.04, 0.03, 0.23, -0.12, 0.02, 0.05, 0.032), L(0.23, -0.12, 0.02, 0.2, -0.28, 0.01, 0.032, 0.022)],
  // seated with crossed legs, a tablet on the knee
  [...face(-0.02, 0.4, 0.062), L(-0.03, 0.31, 0.03, -0.02, 0.35, 0.04, 0.035), L(-0.06, 0.1, 0.05, -0.04, 0.26, 0.05, 0.085, 0.095), L(-0.09, -0.04, 0.05, -0.06, 0.1, 0.05, 0.11, 0.085, 6), L(-0.08, -0.06, 0.07, 0.14, -0.02, 0.1, 0.095, 0.075, 6), L(0.14, -0.02, 0.1, 0.13, -0.27, 0.07, 0.07, 0.045, 6), L(0.13, -0.27, 0.07, 0.17, -0.44, 0.03, 0.045, 0.028), L(-0.05, -0.12, 0.04, 0.04, -0.26, 0.05, 0.1, 0.075, 7), L(0.04, -0.26, 0.05, -0.05, -0.45, 0.02, 0.075, 0.05, 7), L(-0.18, -0.2, 0, -0.17, -0.44, 0, 0.09, 0.1),
    L(0.04, 0.27, 0.05, 0.13, 0.14, 0.09, 0.036, 0.03), L(0.13, 0.14, 0.09, 0.2, 0.06, 0.12, 0.028, 0.024), L(-0.12, 0.27, 0.03, -0.21, 0.13, 0.03, 0.036, 0.032), L(-0.21, 0.13, 0.03, -0.1, 0.03, 0.1, 0.03, 0.025), L(0.17, 0.05, 0.08, 0.25, 0.17, 0.06, 0.045, 0.045)],
  // half turned away, lifting a cloth over the shoulder
  [...face(0.05, 0.39, 0.062), L(0.03, 0.3, 0.03, 0.04, 0.34, 0.04, 0.035), L(0, 0.1, 0.05, 0.02, 0.25, 0.05, 0.08, 0.095), L(-0.04, -0.03, 0.06, 0, 0.1, 0.05, 0.11, 0.08, 5), L(-0.03, -0.06, 0.08, 0.09, -0.24, 0.08, 0.09, 0.062, 5), L(0.09, -0.24, 0.08, 0.02, -0.45, 0.03, 0.058, 0.032), L(-0.08, -0.06, 0.04, -0.13, -0.28, 0.03, 0.1, 0.08, 9), L(-0.13, -0.28, 0.03, -0.2, -0.45, 0.01, 0.08, 0.06, 8), L(-0.07, 0.27, 0.04, -0.18, 0.34, 0.04, 0.036, 0.03), L(-0.18, 0.34, 0.04, -0.1, 0.45, 0.03, 0.03, 0.022), L(-0.1, 0.42, 0, -0.22, 0.12, 0, 0.035, 0.06, 6), L(-0.22, 0.12, 0, -0.2, -0.15, 0, 0.06, 0.05, 6),
    L(0.1, 0.26, 0.05, 0.19, 0.12, 0.07, 0.036, 0.03), L(0.19, 0.12, 0.07, 0.16, 0, 0.08, 0.028, 0.024), L(0.19, -0.36, 0.01, 0.19, -0.42, 0.01, 0.065, 0.05)],
];
/** group in the corner beside an arch, k high */
export function group(p: Part, m: Mat, x: number, y: number, z: number, k: number, s: 1 | -1, v: number, cell = 0.07) {
  const pose = POSES[((v % 4) + 4) % 4];
  p.add(once(`group${m}${k}${s}${v % 4}`, () => relief(m, 0.62, 1.04, k, cell, s > 0 ? pose : mirror(pose))), x, y, z);
}

const CROUCH: Limb[][] = [
  [...face(0.02, 0.33, 0.09), L(-0.02, 0.18, 0.03, 0.01, 0.25, 0.04, 0.05), L(-0.1, -0.1, 0.05, -0.04, 0.12, 0.05, 0.13, 0.13), L(-0.12, -0.24, 0.05, 0.16, 0.02, 0.1, 0.13, 0.085), L(0.16, 0.02, 0.1, 0.14, -0.36, 0.05, 0.08, 0.05), L(-0.1, -0.32, 0.04, 0.26, -0.3, 0.06, 0.11, 0.07), L(0.26, -0.3, 0.06, 0.42, -0.38, 0.02, 0.055, 0.035), L(0.03, 0.13, 0.08, 0.2, -0.04, 0.14, 0.05, 0.042), L(0.2, -0.04, 0.14, 0.05, -0.1, 0.16, 0.04, 0.035), L(-0.15, 0.13, 0.03, -0.26, -0.1, 0.03, 0.05, 0.042), L(-0.26, -0.1, 0.03, -0.24, -0.34, 0.02, 0.042, 0.03)],
  [...face(0.1, 0.32, 0.09), L(0.04, 0.17, 0.03, 0.08, 0.24, 0.04, 0.05), L(-0.1, -0.12, 0.05, 0.02, 0.12, 0.05, 0.13, 0.13), L(-0.12, -0.26, 0.05, 0.12, -0.12, 0.09, 0.14, 0.1, 5), L(0.12, -0.12, 0.09, 0.32, -0.34, 0.05, 0.09, 0.05), L(-0.22, -0.34, 0.02, 0.22, -0.38, 0.03, 0.09, 0.07, 5), L(0.09, 0.13, 0.08, 0.27, 0.05, 0.12, 0.05, 0.04), L(0.27, 0.05, 0.12, 0.36, 0.24, 0.06, 0.038, 0.03), L(-0.1, 0.14, 0.03, -0.28, 0.02, 0.03, 0.05, 0.042), L(-0.28, 0.02, 0.03, -0.38, -0.2, 0.02, 0.042, 0.03)],
];
/** crouching figure in the lower frieze */
export function croucher(p: Part, m: Mat, x: number, y: number, z: number, k: number, s: 1 | -1, v: number, cell = 0.05) {
  const pose = CROUCH[v % 2];
  p.add(once(`crouch${m}${k}${s}${v % 2}`, () => relief(m, 1, 0.96, k, cell, s > 0 ? pose : mirror(pose))), x, y, z);
}

const LYING: Limb[] = [
  ...face(0.34, 0.34, 0.085, 0.08), L(0.29, 0.2, 0.05, 0.32, 0.27, 0.06, 0.05), L(0.14, -0.08, 0.06, 0.25, 0.13, 0.06, 0.115, 0.125), L(0.1, -0.14, 0.07, -0.22, 0.08, 0.12, 0.12, 0.085), L(-0.22, 0.08, 0.12, -0.38, -0.24, 0.06, 0.08, 0.045), L(0.06, -0.2, 0.05, -0.42, -0.2, 0.05, 0.11, 0.075, 5), L(-0.42, -0.2, 0.05, -0.8, -0.27, 0.02, 0.07, 0.035), L(-0.8, -0.27, 0.02, -0.9, -0.24, 0.02, 0.035, 0.025),
  L(0.35, 0.15, 0.05, 0.5, -0.06, 0.05, 0.05, 0.042), L(0.5, -0.06, 0.05, 0.4, -0.26, 0.05, 0.042, 0.035), L(0.16, 0.16, 0.09, -0.02, 0.02, 0.15, 0.048, 0.04), L(-0.02, 0.02, 0.15, -0.2, 0.14, 0.17, 0.038, 0.03), L(0.2, -0.27, 0.02, -0.3, -0.29, 0.02, 0.07, 0.05, 5), L(0.56, -0.24, 0.02, 0.92, -0.26, 0.01, 0.075, 0.025), L(0.64, -0.08, 0.02, 0.66, -0.2, 0.03, 0.08, 0.09),
];
/** figure lying on the elbow in a gable or over an arch, head at the right (s = 1); 2 k wide */
export function lying(p: Part, m: Mat, x: number, y: number, z: number, k: number, s: 1 | -1, cell = 0.07) {
  p.add(once(`lying${m}${k}${s}`, () => relief(m, 2, 0.92, k, cell, s > 0 ? LYING : mirror(LYING))), x, y, z);
}

const GRIFFIN: Limb[] = [
  L(-0.3, 0.33, 0.05, -0.24, 0.36, 0.05, 0.075, 0.08), L(-0.38, 0.3, 0.05, -0.43, 0.24, 0.05, 0.035, 0.015), L(-0.22, 0.42, 0.03, -0.19, 0.5, 0.02, 0.03, 0.01), L(-0.2, 0.3, 0.04, -0.1, 0.08, 0.05, 0.085, 0.12), L(-0.1, 0.06, 0.05, 0.12, -0.1, 0.05, 0.13, 0.1), L(0.12, -0.12, 0.05, 0.16, -0.26, 0.07, 0.13, 0.08), L(0.16, -0.28, 0.07, 0.02, -0.4, 0.05, 0.055, 0.035), L(0.02, -0.4, 0.05, -0.08, -0.42, 0.03, 0.04, 0.03),
  L(-0.16, 0.08, 0.06, -0.34, 0.04, 0.07, 0.05, 0.035), L(-0.34, 0.04, 0.07, -0.44, 0.12, 0.05, 0.035, 0.028), L(-0.1, 0, 0.05, -0.28, -0.14, 0.06, 0.045, 0.03), L(-0.28, -0.14, 0.06, -0.38, -0.1, 0.05, 0.03, 0.025), L(0.24, -0.18, 0.02, 0.4, -0.08, 0.02, 0.035, 0.03), L(0.4, -0.08, 0.02, 0.36, 0.1, 0.02, 0.03, 0.025), L(0.36, 0.1, 0.02, 0.44, 0.17, 0.02, 0.045, 0.02),
];
/** griffin rearing up to a shield on its left, 1 k high */
export function griffin(p: Part, m: Mat, x: number, y: number, z: number, k: number, cell = 0.035) {
  p.add(once(`griffin${m}${k}`, () => relief(m, 1.02, 1.04, k, cell, GRIFFIN, [{ o: [-0.06, 0.12], tips: [[0.34, 0.46], [0.24, 0.47], [0.14, 0.46], [0.42, 0.4], [0.44, 0.3], [0.38, 0.2], [0.3, 0.1]], r: 0.036 }])), x, y, z);
}

/** arms of Habsburg, Austria and Lorraine on a round field within the collar of the Golden Fleece, crown and cut scrolls round it */
export function coat(p: Part, m: Mat, ground: Mat, x: number, y: number, z: number, h: number) {
  p.add(once(`coat${m}${h}`, () => {
    const q = new Part();
    const [cx, cy, r] = [0, 0.4, 0.27];
    // strapwork behind the shield: a broad plate with rolled ends
    const plate: Pt2[] = [[-0.2, 0.02], [0.2, 0.02], [0.36, 0.1], [0.4, 0.24], [0.33, 0.4], [0.4, 0.54], [0.3, 0.68], [0.12, 0.74], [-0.12, 0.74], [-0.3, 0.68], [-0.4, 0.54], [-0.33, 0.4], [-0.4, 0.24], [-0.36, 0.1]];
    for (let i = 0; i < plate.length; i++) {
      const [a, b] = [plate[i], plate[(i + 1) % plate.length]];
      q.tri(m, [cx, cy, 0.05], [...a, 0.05], [...b, 0.05]);
      q.quad(m, [...a, 0.05], [...a, 0], [...b, 0], [...b, 0.05]);
    }
    for (const s of [-1, 1] as const) {
      curl(q, m, s * 0.37, 0.12, 0, 0.09, s, 0.1, 1.5);
      curl(q, m, s * 0.2, 0.03, 0, 0.07, s === 1 ? -1 : 1, 0.09, 1.4);
      curl(q, m, s * 0.4, 0.5, 0, 0.085, s, 0.09, 1.5);
      curl(q, m, s * 0.22, 0.76, 0, 0.075, s, 0.1, 1.5);
      // hanging bunches of fruit beside it
      drape(q, m, s * 0.42, s * 0.66, 0.66, 0.03, 0.05, 0.05, 6);
      for (let i = 0; i < 5; i++) bead(q, m, s * (0.6 + 0.02 * (i % 2)), 0.6 - i * 0.085, 0.01, 0.075 - Math.abs(i - 2) * 0.012, 0.055, 0.07);
      for (const e of [-1, 1]) bead(q, m, s * 0.6 + e * 0.06, 0.16, 0, 0.045, 0.03, 0.03);
    }
    q.arc(m, cx, cy, r * 0.95, r * 1.04, 0.04, 0.1, 0, Math.PI * 2, 24);
    q.arc(ground, cx, cy, 0, r * 0.95, 0.05, 0.075, 0, Math.PI * 2, 24);
    q.arc(m, cx, cy, r * 0.62, r * 0.68, 0.075, 0.095, 0, Math.PI * 2, 24);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * Math.PI; bead(q, m, cx + Math.cos(a) * r * 0.81, cy + Math.sin(a) * r * 0.81, 0.075, i % 2 ? 0.024 : 0.016, i % 2 ? 0.024 : 0.016, 0.022); }
    // three fields: lion, bar, band with eagles
    q.prism(m, [[-0.13, 0.5], [-0.14, 0.36], [-0.09, 0.28], [0, 0.24], [0.09, 0.28], [0.14, 0.36], [0.13, 0.5]].map(([a, b]): Pt2 => [a, b + 0.03]), 0.075, 0.1);
    q.box(ground, -0.045, 0.045, 0.28, 0.53, 0.1, 0.102);
    q.box(m, -0.045, 0.045, 0.37, 0.44, 0.1, 0.112);
    for (const s of [-1, 1]) q.box(ground, s * 0.045 - 0.003, s * 0.045 + 0.003, 0.28, 0.53, 0.1, 0.104);
    for (let i = 0; i < 3; i++) bead(q, m, 0.07 + i * 0.02, 0.47 - i * 0.055, 0.1, 0.014, 0.014, 0.014);
    for (const [a, b, c, d] of [[-0.1, 0.33, -0.08, 0.41], [-0.08, 0.41, -0.09, 0.47], [-0.08, 0.41, -0.065, 0.45], [-0.1, 0.35, -0.07, 0.31]]) q.limb(m, [a, b, 0.105], [c, d, 0.105], 0.012, 0.01, 5);
    // broken gable of two scrolls carries the crown
    for (const s of [-1, 1]) { const o: V3[] = [[0.28, 0.68, 0.06], [0.2, 0.73, 0.07], [0.1, 0.72, 0.08], [0.02, 0.79, 0.09]]; q.curve(() => { for (let i = 0; i < 3; i++) q.limb(m, [s * o[i][0], o[i][1], o[i][2]], [s * o[i + 1][0], o[i + 1][1], o[i + 1][2]], 0.03, 0.034, 6); }); }
    const c = new Part();
    crownedShield(c, m, 0, 0, 0, 1);
    const top = new Part();
    c.tint.forEach((t, i) => {
      const v = [0, 3, 6].map((k): V3 => [c.pos[i * 9 + k], c.pos[i * 9 + k + 1], c.pos[i * 9 + k + 2]]);
      if (v.every((e) => e[1] > 0.715)) { top.tri(t, v[0], v[1], v[2], c.light[i]); top.like(c, i); }
    });
    q.add(top, 0, 0.09, 0.05, 0, 0.98);
    const big = new Part();
    big.add(q, 0, 0, 0, 0, h);
    return big;
  }), x, y, z);
}

const EAGLE: Limb[] = [L(0, -0.12, 0.06, 0, 0.2, 0.06, 0.12, 0.09), L(0.02, 0.22, 0.05, 0.1, 0.36, 0.05, 0.05, 0.045), L(0.1, 0.37, 0.05, 0.2, 0.34, 0.04, 0.035, 0.012), L(-0.02, 0.22, 0.05, -0.1, 0.36, 0.05, 0.05, 0.045), L(-0.1, 0.37, 0.05, -0.2, 0.34, 0.04, 0.035, 0.012), L(0, 0.42, 0.05, 0, 0.5, 0.05, 0.075, 0.06),
  L(0, -0.14, 0.04, 0, -0.34, 0.03, 0.1, 0.05, 7),
  // flags and spears leaning outwards, oak and laurel, drapery tied below
  ...[-1, 1].flatMap((s) => [L(s * 0.1, -0.34, 0.03, s * 0.98, 0.2, 0.03, 0.018), L(s * 0.1, -0.24, 0.02, s * 0.9, 0.34, 0.02, 0.016), L(s * 0.62, 0.02, 0.03, s * 0.94, 0.08, 0.02, 0.1, 0.07, 8), L(s * 0.5, -0.12, 0.03, s * 0.86, -0.12, 0.02, 0.1, 0.08, 8), L(s * 0.12, -0.3, 0.05, s * 0.48, -0.36, 0.05, 0.05, 0.06, 6), L(s * 0.48, -0.36, 0.05, s * 0.84, -0.32, 0.04, 0.06, 0.045, 6), L(s * 0.84, -0.32, 0.04, s * 0.98, -0.4, 0.03, 0.04, 0.05), L(s * 0.24, -0.2, 0.04, s * 0.42, -0.22, 0.05, 0.05, 0.06, 9)])];
/** double eagle between flags and drapery on the sides of the Maria Theresia monument, about 2 k wide */
export function eagle(p: Part, m: Mat, x: number, y: number, z: number, k: number) {
  const tips: Pt2[] = [[0.3, 0.5], [0.44, 0.48], [0.55, 0.42], [0.62, 0.32], [0.62, 0.2], [0.56, 0.08], [0.46, -0.02], [0.34, -0.08]];
  p.add(once(`eagle${m}${k}`, () => relief(m, 2.1, 1.1, k, 0.036, EAGLE, [1, -1].map((s): Wing => ({ o: [s * 0.09, 0.12], tips: tips.map(([a, b]) => [a * s, b]), r: 0.045 })))), x, y, z);
}

import earcut from 'earcut';
import type { Pt2 } from '../../types';
import type { Mat, Part, V3 } from './iconicKit';

/** Carved and drawn ornament for the houses round the opera. All of it faces +z. */

/** modelled surface of w by h metres round (x, y); `height` gives metres over z for u, v from -1 to 1, nothing below 0 */
export function relief(p: Part, m: Mat, x: number, y: number, z: number, w: number, h: number, nx: number, ny: number, height: (u: number, v: number) => number) {
  const at = (i: number, j: number): V3 => {
    const [u, v] = [(2 * i) / nx - 1, (2 * j) / ny - 1];
    return [x + (u * w) / 2, y + (v * h) / 2, z + Math.max(0, height(u, v))];
  };
  const grid = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => at(i, j)));
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const [a, b, c, d] = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
      if (a[2] + b[2] + c[2] + d[2] > 4 * z + 1e-4) p.quad(m, a, b, c, d);
    }
}

const hill = (u: number, v: number, cu: number, cv: number, ru: number, rv: number) => Math.exp(-(((u - cu) / ru) ** 2) - ((v - cv) / rv) ** 2);

/** head with full hair, h high */
export function mask(p: Part, m: Mat, x: number, y: number, z: number, h: number, beard = false) {
  const [rings, seg] = h > 0.65 ? [10, 24] : h > 0.4 ? [8, 16] : h > 0.36 ? [6, 14] : [5, 10];
  const [cv, rv] = beard ? [0, 1] : [0.12, 0.88];
  const height = (u: number, v: number) => {
    const a = Math.abs(u);
    const face = 1 - (u / 0.6) ** 2 - ((v + 0.08) / 0.8) ** 2;
    const hair = Math.max(0, 1 - (u / 0.98) ** 2 - ((v - cv) / rv) ** 2);
    const locks = 0.2 * Math.sqrt(hair) + (hair > 0.01 ? 0.05 * Math.sin(Math.atan2(v, a) * 9 + 5 * Math.hypot(u, v)) : 0);
    if (face < 0) return h * locks;
    const skin = 0.34 * Math.sqrt(face) + 0.13 * hill(u, v, 0, -0.08, 0.11, 0.13) + 0.08 * hill(u, v, 0, 0.1, 0.08, 0.16) + 0.05 * hill(a, v, 0.22, 0.27, 0.18, 0.06)
      - 0.06 * hill(a, v, 0.24, 0.13, 0.12, 0.07) + 0.04 * hill(u, v, 0, -0.34, 0.16, 0.05) - 0.05 * hill(u, v, 0, -0.41, 0.17, 0.025) + 0.04 * hill(u, v, 0, -0.62, 0.17, 0.1);
    return h * Math.max(locks, skin + (beard && v < -0.45 ? 0.05 * Math.sin(u * 14) : 0));
  };
  const at = (i: number, j: number): V3 => {
    const [r, w] = [i / rings, (j / seg) * 2 * Math.PI];
    const [u, v] = [0.98 * r * Math.cos(w), cv + rv * r * Math.sin(w)];
    return [x + u * h * 0.43, y + v * h * 0.5, z + Math.max(0, height(u, v))];
  };
  for (let j = 0; j < seg; j++) {
    p.tri(m, at(0, 0), at(1, j), at(1, j + 1));
    for (let i = 1; i < rings; i++) p.quad(m, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
  }
}

/** ridged leaf from a to b, bent sideways by `bow` */
export function leaf(p: Part, m: Mat, a: Pt2, b: Pt2, w: number, z: number, d: number, bow = 0, small = false) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const at = (t: number, s: number): Pt2 => {
    const k = bow * 4 * t * (1 - t) + s * w;
    return [a[0] + dx * t - dy * k, a[1] + dy * t + dx * k];
  };
  const steps = small ? [[0, 0.12], [0.62, 0.5], [1, 0]] : [[0, 0.06], [0.3, 0.3], [0.62, 0.42], [0.85, 0.26], [1, 0]];
  for (let i = 0; i + 1 < steps.length; i++) {
    const [[t0, s0], [t1, s1]] = [steps[i], steps[i + 1]];
    const [h0, h1] = [t0, t1].map((t) => z + d * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.15)));
    const [r0, r1]: V3[] = [[...at(t0, 0), h0], [...at(t1, 0), h1]];
    for (const s of [-1, 1]) {
      const [e0, e1]: V3[] = [[...at(t0, s * s0), z], [...at(t1, s * s1), z]];
      if (t1 === 1) p.tri(m, ...((s > 0 ? [e0, r0, r1] : [r0, e0, r1]) as [V3, V3, V3]));
      else if (s > 0) p.quad(m, e0, r0, r1, e1);
      else p.quad(m, r0, e0, e1, r1);
    }
  }
}

/** palmette of n leaves rising from the middle of its foot */
export function palmette(p: Part, m: Mat, x: number, y: number, z: number, w: number, h: number, d = 0.08, n = 7) {
  const half = (n - 1) / 2;
  for (let i = 0; i < n; i++) {
    const k = (i - half) / half;
    const a = k * 1.35;
    leaf(p, m, [x + k * w * 0.08, y], [x + (Math.sin(a) * w) / 2, y + h * (0.12 + 0.88 * Math.cos(a) ** 0.8)], 1.5 / n, z, d, k * 0.16, h < 0.7);
  }
}

/** flower with two rings of petals */
export function rosette(p: Part, m: Mat, x: number, y: number, z: number, r: number, d = r * 0.35) {
  for (const [n, k, lift, turn] of r < 0.3 ? [[r < 0.25 ? 5 : 7, 1, 0, 0]] : [[6, 1, 0, 0], [5, 0.62, 0.45, 0.4]])
    for (let i = 0; i < n; i++) {
      const a = turn + (i / n) * 2 * Math.PI;
      leaf(p, m, [x, y], [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k], r < 0.3 ? 0.95 : 0.62, z + d * lift, d * 0.6, 0, r < 0.3);
    }
}

/** bundle of leaves and fruit along a line */
function bundle(p: Part, m: Mat, line: V3[], r: (t: number) => number, closed = false, seg = 6) {
  const n = line.length;
  const ring = line.map((c, i) => {
    const [a, b] = [line[closed ? (i + n - 1) % n : Math.max(0, i - 1)], line[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, ny] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    return Array.from({ length: seg }, (_, k): V3 => {
      const f = (k / seg) * 2 * Math.PI;
      const q = r(i / (closed ? n : n - 1)) * (1 + 0.2 * Math.sin(2 * f + i * 2.1));
      return [c[0] + nx * Math.cos(f) * q, c[1] + ny * Math.cos(f) * q, c[2] + Math.sin(f) * q];
    });
  });
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < seg; k++) p.quad(m, ring[i][k], ring[i][(k + 1) % seg], ring[(i + 1) % n][(k + 1) % seg], ring[(i + 1) % n][k]);
}

/** fruit garland hanging between two points */
export function festoon(p: Part, m: Mat, x0: number, x1: number, y: number, z: number, drop: number, r = 0.1) {
  const n = 12;
  bundle(p, m, Array.from({ length: n + 1 }, (_, i): V3 => [x0 + ((x1 - x0) * i) / n, y - drop * Math.sin((Math.PI * i) / n), z]), (t) => r * (0.4 + 0.6 * Math.sin(Math.PI * t)));
}

/** laurel ring */
export function wreath(p: Part, m: Mat, x: number, y: number, z: number, r: number, thick = r * 0.17) {
  const n = 24;
  bundle(p, m, Array.from({ length: n }, (_, i): V3 => [x + Math.cos((i / n) * 2 * Math.PI) * r, y + Math.sin((i / n) * 2 * Math.PI) * r, z]), () => thick, true);
}

/** vase with foot, belly and lid */
export function vase(p: Part, m: Mat, x: number, y: number, z: number, h: number) {
  const outline: Pt2[] = [[0.19, 0], [0.19, 0.07], [0.13, 0.1], [0.07, 0.17], [0.08, 0.22], [0.17, 0.28], [0.26, 0.39], [0.31, 0.53], [0.3, 0.62], [0.22, 0.69], [0.2, 0.73], [0.27, 0.77], [0.25, 0.8], [0.15, 0.85], [0.06, 0.89], [0.07, 0.95], [0, 1]];
  p.lathe(m, outline.map(([r, v]): Pt2 => [r * h, y + v * h]), x, z, 16);
}

/** scroll capital about 1 m wide with a garland between the volutes; y is the middle of the scrolls */
export function scrollCapital(p: Part, m: Mat, x: number, y: number, z: number) {
  p.box(m, x - 0.5, x + 0.5, y + 0.24, y + 0.36, 0, z + 0.18, true);
  for (const k of [-1, 1]) {
    const c: Pt2 = [x + k * 0.4, y];
    p.arc(m, ...c, 0.17, 0.25, 0, z + 0.16, 0, Math.PI * 2, 16);
    p.arc(m, ...c, 0.07, 0.12, 0, z + 0.14, 0, Math.PI * 2, 10);
    p.arc(m, ...c, 0, 0.17, 0, z + 0.08, 0, Math.PI * 2, 10);
  }
  p.box(m, x - 0.4, x + 0.4, y + 0.1, y + 0.24, 0, z + 0.14);
  festoon(p, m, x - 0.34, x + 0.34, y - 0.1, z + 0.06, 0.26, 0.07);
}

/** line through all points, rounded between them */
export function rounded(pts: Pt2[], closed = true, steps = 4): Pt2[] {
  const n = pts.length;
  const at = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const out: Pt2[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      out.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t)) as Pt2);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

/** flat shape of any outline */
export function shape(p: Part, m: Mat, outline: Pt2[], z: number) {
  const tri = earcut(outline.flat());
  for (let i = 0; i < tri.length; i += 3) {
    const [a, b, c] = [outline[tri[i]], outline[tri[i + 1]], outline[tri[i + 2]]];
    const s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    p.tri(m, [...a, z], ...(s > 0 ? [[...b, z], [...c, z]] : [[...c, z], [...b, z]]) as [V3, V3]);
  }
}

/** brush line, thin at both ends */
export function stroke(p: Part, m: Mat, pts: Pt2[], w: number, z: number, steps = 4) {
  const l = rounded(pts, false, steps);
  const side = l.map((q, i): [Pt2, Pt2] => {
    const [a, b] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const k = (w * (0.25 + 0.75 * Math.sin((Math.PI * i) / (l.length - 1)))) / d / 2;
    return [[q[0] - (b[1] - a[1]) * k, q[1] + (b[0] - a[0]) * k], [q[0] + (b[1] - a[1]) * k, q[1] - (b[0] - a[0]) * k]];
  });
  for (let i = 0; i + 1 < side.length; i++) p.quad(m, [...side[i][1], z], [...side[i + 1][1], z], [...side[i + 1][0], z], [...side[i][0], z]);
}

export interface Paints {
  robe: Mat;
  cloak: Mat;
  skin: Mat;
  hair: Mat;
  line: Mat;
}

/** robed standing figure drawn on a wall, h high; `s` turns it to the other side, `up` lifts the free hand */
export function drawnFigure(p: Part, c: Paints, x: number, y: number, z: number, h: number, s: 1 | -1, up: boolean) {
  const q = (pts: Pt2[]) => pts.map(([a, b]): Pt2 => [x + s * a * h, y + b * h]);
  const fill = (m: Mat, k: number, pts: Pt2[]) => shape(p, m, rounded(q(pts), true, 3), z + k * 0.004);
  const line = (k: number, w: number, pts: Pt2[], m = c.line) => stroke(p, m, q(pts), w * h, z + k * 0.004, 3);
  // free arm, robe, the cloak drawn across it
  fill(c.skin, 1, up ? [[0.08, 0.8], [0.17, 0.79], [0.25, 0.9], [0.27, 0.98], [0.23, 0.98], [0.2, 0.9], [0.13, 0.74]] : [[0.09, 0.8], [0.15, 0.72], [0.19, 0.6], [0.24, 0.52], [0.21, 0.49], [0.15, 0.56], [0.1, 0.7]]);
  fill(c.robe, 2, [[-0.02, 0.865], [-0.1, 0.84], [-0.135, 0.75], [-0.13, 0.62], [-0.115, 0.45], [-0.13, 0.22], [-0.16, 0.03], [-0.06, 0.012], [0.03, 0.02], [0.12, 0.01], [0.15, 0.05], [0.125, 0.25], [0.12, 0.45], [0.095, 0.6], [0.125, 0.74], [0.1, 0.835], [0.03, 0.865]]);
  fill(c.cloak, 3, [[-0.09, 0.845], [-0.02, 0.84], [0.02, 0.7], [0.1, 0.56], [0.14, 0.42], [0.1, 0.3], [-0.02, 0.24], [-0.13, 0.12], [-0.17, 0.2], [-0.16, 0.42], [-0.155, 0.62], [-0.15, 0.77]]);
  for (const f of [[[-0.05, 0.8], [-0.03, 0.66], [0.06, 0.5], [0.1, 0.4]], [[-0.09, 0.78], [-0.08, 0.6], [0, 0.42], [0.05, 0.31]], [[-0.13, 0.7], [-0.13, 0.5], [-0.09, 0.34], [-0.03, 0.25]], [[-0.06, 0.2], [-0.07, 0.1], [-0.08, 0.02]], [[0.01, 0.24], [0, 0.12], [0.01, 0.025]], [[0.07, 0.28], [0.07, 0.14], [0.09, 0.02]], [[0.05, 0.82], [0.05, 0.74], [0.07, 0.66]]] as Pt2[][]) line(4, 0.011, f);
  fill(c.skin, 4, [[-0.1, 0.66], [-0.02, 0.62], [0.05, 0.64], [0.06, 0.67], [-0.01, 0.655], [-0.09, 0.7]]);
  // neck, hair, face
  fill(c.skin, 4, [[-0.025, 0.9], [0.03, 0.9], [0.04, 0.85], [0, 0.83], [-0.04, 0.85]]);
  fill(c.hair, 5, [[-0.05, 0.89], [-0.062, 0.94], [-0.04, 0.985], [0.01, 1], [0.052, 0.975], [0.06, 0.93], [0.045, 0.89]]);
  fill(c.skin, 6, [[-0.03, 0.94], [-0.02, 0.965], [0.025, 0.97], [0.045, 0.945], [0.042, 0.905], [0.015, 0.876], [-0.012, 0.89]]);
  line(7, 0.005, [[-0.012, 0.935], [0.002, 0.939], [0.012, 0.935]]);
  line(7, 0.005, [[0.024, 0.935], [0.032, 0.938], [0.04, 0.934]]);
  line(7, 0.004, [[0.018, 0.934], [0.024, 0.915], [0.016, 0.912]]);
  line(7, 0.005, [[0.006, 0.9], [0.018, 0.897], [0.03, 0.9]]);
}

/** leafy branch from a to b, thick at a */
export function branch(p: Part, m: Mat, a: V3, b: V3, r: number, sag = 0) {
  const n = 7;
  bundle(p, m, Array.from({ length: n + 1 }, (_, i): V3 => {
    const t = i / n;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * Math.sin(Math.PI * t), a[2] + (b[2] - a[2]) * t];
  }), (t) => r * (1 - 0.75 * t));
}

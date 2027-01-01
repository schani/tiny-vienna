import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/palaceKit';
import { relief } from '../../heroes/ringOrnament';

/**
 * Members of Theophil Hansen's Greek order as he used it at the Parliament: fluted shafts, capitals with a collar of small leaves
 * under the acanthus, a palmette between two inner scrolls and a hollow-sided slab, friezes of griffins and tendrils.
 * Shapes and proportions from Commons "Austrian Parliament Building - colored sections 03" and "04" (Herzi Pinki, CC BY-SA 4.0).
 */

export const STONE = '#e7e1d3';
export const SMOOTH = '#e3dccc';
export const SHAFT = '#ddd8cc';
export const CARVED = '#e2d8bd';
export const GRANITE = 'granite#c0baac';
export const JOINT = '#a39d90';
export const WOOD = '#7c4a2c';
export const PANE = '#3f4d57';
export const GOLD = 'metal#d9a43a';
export const SHEET = 'seam#99a69f';
export const LEAD = 'seam#7d8883';
export const RIB = '#a4afa8';
export const IRON = '#2a2d2d';
export const BRONZE = 'metal#3d4a44';

/** the same thing seen in a mirror standing at x = 0 */
export function mirrored(p: Part): Part {
  const q = new Part();
  q.tint = p.tint.slice();
  q.light = p.light.slice();
  q.soft = p.soft.slice();
  q.slim = p.slim.slice();
  const n = p.pos.length;
  const pos: number[] = new Array(n);
  for (let i = 0; i < n; i += 9) for (const [a, b] of [[0, 0], [3, 6], [6, 3]]) {
    pos[i + a] = -p.pos[i + b];
    pos[i + a + 1] = p.pos[i + b + 1];
    pos[i + a + 2] = p.pos[i + b + 2];
  }
  q.pos = pos;
  p.rooms.forEach((r, i) => r && (q.rooms[i] = [r[0], r[1], r[4], r[5], r[2], r[3]]));
  return q;
}

/** draws on every stretch of a path that runs left to right seen from outside */
export function along(p: Part, path: Pt2[], draw: (q: Part, l: number, i: number) => void) {
  for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => draw(q, l, i));
}

/** spiral band rolled inwards round (x, y), seen from +z; s = 1 opens to the right */
export function curl(p: Part, m: Mat, x: number, y: number, z: number, r: number, s: 1 | -1, d: number, turns = 1.5, n = 10) {
  const at = (i: number, k: number): Pt2 => {
    const t = i / n;
    const a = Math.PI / 2 - s * t * turns * 2 * Math.PI;
    const q = r * (1 - t * 0.8) * k;
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  };
  p.detail(Math.min(0.16, r * 0.8), () => {
    for (let i = 0; i < n; i++) {
      const [a, b, c, e] = [at(i, 1), at(i + 1, 1), at(i + 1, 0.62), at(i, 0.62)];
      if (s > 0) {
        p.quad(m, [...a, z + d], [...e, z + d], [...c, z + d], [...b, z + d]);
        if (i < n * 0.6) p.quad(m, [...a, z], [...a, z + d], [...b, z + d], [...b, z], 0.92);
      } else {
        p.quad(m, [...a, z + d], [...b, z + d], [...c, z + d], [...e, z + d]);
        if (i < n * 0.6) p.quad(m, [...a, z + d], [...a, z], [...b, z], [...b, z + d], 0.92);
      }
    }
    // ground of the scroll and its eye
    for (let i = 0; i < 6; i++) {
      const [u, v] = [(i / 6) * 2 * Math.PI, ((i + 1) / 6) * 2 * Math.PI];
      p.tri(m, [x, y, z + d * 0.55], [x + Math.cos(u) * r * 0.86, y + Math.sin(u) * r * 0.86, z + d * 0.45], [x + Math.cos(v) * r * 0.86, y + Math.sin(v) * r * 0.86, z + d * 0.45], 0.8);
      if (i % 2) continue;
      const w = ((i + 2) / 6) * 2 * Math.PI;
      p.tri(m, [x, y, z + d * 1.25], [x + Math.cos(u) * r * 0.2, y + Math.sin(u) * r * 0.2, z + d * 0.9], [x + Math.cos(w) * r * 0.2, y + Math.sin(w) * r * 0.2, z + d * 0.9]);
    }
  });
}

/** turned body with just as many sides as asked for: the kit's own would take three times as many on a column's foot */
function spun(p: Part, m: Mat, o: Pt2[], x: number, z: number, n: number, half: boolean) {
  const [a0, a1] = half ? [-Math.PI / 2, Math.PI / 2] : [0, 2 * Math.PI];
  const at = (i: number, [r, y]: Pt2): V3 => [x + Math.sin(a0 + ((a1 - a0) * i) / n) * r, y, z + Math.cos(a0 + ((a1 - a0) * i) / n) * r];
  p.curve(() => {
    for (let j = 0; j + 1 < o.length; j++) for (let i = 0; i < n; i++) p.quad(m, at(i, o[j]), at(i + 1, o[j]), at(i + 1, o[j + 1]), at(i, o[j + 1]));
  });
}

/** small fan of leaves on a wall */
function fan(p: Part, m: Mat, x: number, y: number, z: number, w: number, h: number, n = 5) {
  p.detail(Math.min(0.12, w / n), () => {
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * 2.2;
      const [s, c] = [Math.sin(a), Math.cos(a)];
      const [l, k] = [h * (1 - Math.abs(a) * 0.22), (w / n) * 0.62];
      const at = (u: number, v: number, d: number): V3 => [x + s * v + c * u, y + c * v - s * u, z + d];
      const [f, t] = [at(0, 0, 0), at(0, l, 0.02 * h)];
      const [e, g, r] = [at(-k, l * 0.72, 0), at(k, l * 0.72, 0), at(0, l * 0.7, h * 0.12)];
      p.tri(m, f, r, e, 0.95);
      p.tri(m, f, g, r);
      p.tri(m, e, r, t, 0.95);
      p.tri(m, r, g, t);
    }
  });
}

/** collar of little upright leaves with rounded heads between two edges */
function collar(p: Part, m: Mat, at: (t: number, out: number, y: number) => V3, y0: number, y1: number, n: number, out: number, w: number) {
  p.detail(Math.min(0.1, w), () => {
    for (let i = 0; i < n; i++) {
      const [a, b, c] = [(i + 0.08) / n, (i + 0.5) / n, (i + 0.92) / n];
      const h = y1 - y0;
      p.quad(m, at(a, 0, y0), at(b, out * 0.5, y0), at(b, out, y0 + h * 0.86), at(a, out * 0.4, y0 + h * 0.8), 0.94);
      p.quad(m, at(b, out * 0.5, y0), at(c, 0, y0), at(c, out * 0.4, y0 + h * 0.8), at(b, out, y0 + h * 0.86));
      p.tri(m, at(a, out * 0.4, y0 + h * 0.8), at(b, out, y0 + h * 0.86), at(b, out * 0.6, y1), 1.04);
      p.tri(m, at(b, out, y0 + h * 0.86), at(c, out * 0.4, y0 + h * 0.8), at(b, out * 0.6, y1), 1.04);
    }
  });
}

/** stalk seen from +z only: a strip folded along its middle */
function stalk(p: Part, m: Mat, a: V3, b: V3, r0: number, r1: number) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dy) || 1;
  const at = (o: V3, r: number, s: number): V3 => [o[0] + (dy / l) * r * s, o[1] - (dx / l) * r * s, o[2] + (s ? -r * 0.3 : r)];
  p.curve(() => {
    p.quad(m, at(a, r0, 0), at(a, r0, 1), at(b, r1, 1), at(b, r1, 0), 0.95);
    p.quad(m, at(a, r0, -1), at(a, r0, 0), at(b, r1, 0), at(b, r1, -1));
  });
}

const FLAT_H = 1.1;
const flats = new Map<Mat, Part>();
/** capital of a pilaster 1 m wide, its foot at y = 0, 1.1 m high */
function flatCapital(m: Mat): Part {
  let p = flats.get(m);
  if (p) return p;
  flats.set(m, (p = new Part()));
  p.box(m, -0.5, 0.5, 0, 0.98, -0.3, 0.01);
  p.box(m, -0.54, 0.54, -0.03, 0.03, -0.3, 0.05);
  collar(p, m, (t, o, y) => [-0.5 + t, y, 0.02 + o], 0.03, 0.2, 7, 0.05, 0.13);
  for (const x of [-0.5, 0, 0.5]) leaf(p, m, x, 0.16, 0.03, x ? 0.34 : 0.4, 0.46, 0.2);
  for (const x of [-0.25, 0.25]) {
    leaf(p, m, x, 0.16, 0.01, 0.26, 0.36, 0.12);
    stalk(p, m, [x, 0.36, 0.05], [x, 0.5, 0.05], 0.05, 0.03);
  }
  // stalks that open into the corner scrolls and the two small ones in the middle
  for (const s of [-1, 1] as const) {
    p.detail(0.14, () => {
      const o: V3[] = [[s * 0.22, 0.46, 0.05], [s * 0.3, 0.7, 0.1], [s * 0.42, 0.9, 0.18]];
      for (let i = 0; i < 2; i++) stalk(p, m, o[i], o[i + 1], 0.05 + i * 0.012, 0.062 + i * 0.012);
    });
    curl(p, m, s * 0.52, 0.8, 0.1, 0.17, s === 1 ? -1 : 1, 0.12, undefined, 10);
    curl(p, m, s * 0.13, 0.68, 0.06, 0.12, s, 0.07, 1.3, 7);
    p.on([s > 0 ? 0.56 : -0.56, s > 0 ? 0.22 : -0.3], [s > 0 ? 0.56 : -0.56, s > 0 ? -0.3 : 0.22], (q) => curl(q, m, s > 0 ? 0.14 : 0.38, 0.8, 0, 0.17, s, 0.1, 1.4, 8));
  }
  fan(p, m, 0, 0.76, 0.12, 0.3, 0.3, 7);
  // slab with a hollow front, two steps
  for (const [y0, y1, k] of [[0.94, 1.02, 0.9], [1.02, FLAT_H, 1]]) {
    const o: Pt2[] = Array.from({ length: 5 }, (_, i): Pt2 => {
      const t = i / 2 - 1;
      return [t * 0.7 * k, (0.12 + 0.2 * t * t) * k + 0.02];
    });
    p.volume([[-0.68 * k, -0.3], ...o, [0.68 * k, -0.3]], y0, y1, m, null);
    for (const s of [-1, 1]) p.on(s > 0 ? [0.7 * k, 0.32 * k + 0.02] : [-0.68 * k, -0.3], s > 0 ? [0.68 * k, -0.3] : [-0.7 * k, 0.32 * k + 0.02], (q, l) => q.flat(m, 0, l, y0, y1, 0));
    for (let i = 0; i < 4; i++) p.quad(m, [o[i][0], y0, o[i][1]], [o[i + 1][0], y0, o[i + 1][1]], [o[i + 1][0], y1, o[i + 1][1]], [o[i][0], y1, o[i][1]]);
    for (let i = 0; i < 4; i++) p.quad(m, [o[i][0], y0, -0.05], [o[i + 1][0], y0, -0.05], [o[i + 1][0], y0, o[i + 1][1]], [o[i][0], y0, o[i][1]], 0.75);
  }
  return p;
}

const ROUND_H = 2.95;
const rounds = new Map<string, Part>();
/** capital on a shaft of radius 1 at its top, foot at y = 0 */
function roundCapital(m: Mat, half: boolean): Part {
  const key = `${m}${half}`;
  let p = rounds.get(key);
  if (p) return p;
  rounds.set(key, (p = new Part()));
  const [a0, a1] = half ? [-Math.PI / 2, Math.PI / 2] : [0, 2 * Math.PI];
  spun(p, m, [[1, -0.02], [1.12, 0.03], [1.12, 0.1], [0.98, 0.14], [1, 1.6], [1.3, 2.45]], 0, 0, half ? 10 : 20, half);
  const n = half ? 9 : 18;
  collar(p, m, (t, o, y) => { const a = a0 + t * (a1 - a0); return [Math.sin(a) * (1 + o), y, Math.cos(a) * (1 + o)]; }, 0.12, 0.56, n, 0.14, 0.2);
  for (const [k, h, out, w, y] of [[0, 1.28, 0.56, 0.8, 0.42], [0.5, 1.02, 0.36, 0.6, 0.42]])
    for (let i = 0; i < 8; i++) {
      const a = ((i + k) / 8) * 2 * Math.PI;
      if (half && Math.cos(a) < -0.05) continue;
      leaf(p, m, 0, y, 1, w, h, out, a, 0, 0);
    }
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    if (half && i === 2) continue;
    const f = new Part();
    for (const s of [-1, 1] as const) {
      if (!half || i === 0 || (i === 1 ? s < 0 : s > 0)) {
        curl(f, m, s * 1.13, 2.1, 1.02, 0.42, s === 1 ? -1 : 1, 0.3);
        f.detail(0.16, () => stalk(f, m, [s * 0.52, 1.3, 0.94], [s * 0.86, 2.3, 1.18], 0.13, 0.18));
        curl(f, m, s * 0.3, 1.86, 1.1, 0.28, s, 0.16, 1.3, 8);
      }
    }
    if (!half || i === 0) fan(f, m, 0, 2.0, 1.28, 0.8, 0.86, 7);
    p.add(f, 0, 0, 0, a);
  }
  for (const [y0, y1, k] of [[2.46, 2.68, 0.93], [2.68, ROUND_H, 1]]) {
    const rim: Pt2[] = [0, 1, 2, 3].flatMap((j) => {
      const a = j * (Math.PI / 2);
      return Array.from({ length: 6 }, (_, i): Pt2 => {
        const t = i / 5.5 - 5 / 11;
        const [u, v] = [t * 3.5 * k, (1.62 - 0.36 * (1 - 4 * t * t)) * k];
        return [u * Math.cos(a) + v * Math.sin(a), -u * Math.sin(a) + v * Math.cos(a)];
      });
    });
    p.volume(half ? rim.map(([u, v]): Pt2 => [u, Math.max(0, v)]) : rim, y0, y1, m, m);
    p.volume(half ? rim.map(([u, v]): Pt2 => [u, Math.max(0, v)]) : rim, y0, y0, m, null);
  }
  return p;
}

/** shaft with 20 flutes between flat edges, swelling slightly */
function shaft(p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number, half: boolean) {
  const rows = [[0, 0.985], [0.5, 0.955], [1, 0.86]];
  const n = 20;
  const ring: Pt2[] = [];
  const [from, to] = half ? [-5, 5] : [0, n];
  for (let i = from; i < to; i++) for (const [t, d] of [[0.1, 1], [0.24, 0.9], [0.76, 0.9], [0.9, 1]]) ring.push([((i + t) / n) * 2 * Math.PI, d]);
  if (!half) ring.push([ring[0][0] + 2 * Math.PI, 1]);
  const at = ([a, d]: Pt2, [t, k]: number[]): V3 => [x + Math.sin(a) * r * d * k, y0 + (y1 - y0) * t, z + Math.cos(a) * r * d * k];
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i + 1 < ring.length; i++) p.quad(m, at(ring[i], rows[j]), at(ring[i + 1], rows[j]), at(ring[i + 1], rows[j + 1]), at(ring[i], rows[j + 1]), i % 4 === 1 ? 0.8 : i % 4 === 3 ? 1.02 : 0.92);
}

export interface Column { half?: boolean; shaft?: Mat; cap?: Mat; plinth?: boolean }
/** Corinthian column; r at the foot; its capital reaches y1 */
export function column(p: Part, x: number, z: number, y0: number, y1: number, r: number, o: Column = {}) {
  const half = !!o.half;
  const [m, c] = [o.shaft ?? SHAFT, o.cap ?? CARVED];
  const top = r * 0.86;
  const cap = y1 - ROUND_H * top;
  let y = y0;
  if (o.plinth) p.box(m, x - r * 1.42, x + r * 1.42, y, (y += r * 0.3), half ? z : z - r * 1.42, z + r * 1.42, !half);
  const base = [[1.32, 0], [1.43, 0.1], [1.4, 0.3], [1.2, 0.38], [1.17, 0.54], [1.29, 0.64], [1.25, 0.8], [1.07, 0.87], [0.985, 1.12]];
  spun(p, m, base.map(([a, b]): Pt2 => [a * r, y + b * r]), x, z, half ? 11 : 22, half);
  shaft(p, m, x, z, y + r * 0.75, cap, r, half);
  spun(p, m, [[top * 0.9, cap - r * 0.12], [top, cap - r * 0.1], [top, cap]], x, z, half ? 10 : 20, half);
  p.add(roundCapital(c, half), x, cap, z, 0, top);
}

/** fluted pilaster with its capital under y1; stands out by d from z */
export function flute(p: Part, x: number, w: number, y0: number, y1: number, z: number, d: number, n = 7, cap: Mat = CARVED, m: Mat = SHAFT, base = true) {
  const [l, r, f] = [x - w / 2, x + w / 2, z + d];
  const top = y1 - w * FLAT_H;
  const b = base ? y0 + w * 0.42 : y0;
  if (base) p.run([[l, z], [l, f], [r, f], [r, z]], [[0, y0], [w * 0.14, y0], [w * 0.17, y0 + w * 0.06], [w * 0.14, y0 + w * 0.14], [w * 0.07, y0 + w * 0.17], [w * 0.07, y0 + w * 0.22], [w * 0.11, y0 + w * 0.27], [w * 0.09, y0 + w * 0.33], [w * 0.02, y0 + w * 0.36], [0, b]], m);
  const at: Pt2[] = [[l, z], [l, f]];
  const step = w / (n + 0.35);
  for (let i = 0; i < n; i++) {
    const s = l + step * (i + 0.35);
    at.push([s, f], [s + step * 0.14, f - step * 0.26], [s + step * 0.51, f - step * 0.26], [s + step * 0.65, f]);
  }
  at.push([r, f], [r, z]);
  const [y2, y3] = [b + w * 0.12, top - w * 0.1];
  for (let i = 0; i + 1 < at.length; i++) p.quad(m, [at[i][0], y2, at[i][1]], [at[i + 1][0], y2, at[i + 1][1]], [at[i + 1][0], y3, at[i + 1][1]], [at[i][0], y3, at[i][1]], at[i][1] < f && at[i + 1][1] < f ? 0.86 : 1);
  p.box(m, l, r, b, y2, z, f);
  p.box(m, l, r, y3, top, z, f);
  p.add(flatCapital(cap), x, top, f, 0, w);
}

/** architrave of three faces, plain frieze, dentils, brackets and gutter; [d, y] steps for a cornice standing out by `out` */
export interface Crown { y0: number; frieze: number; dentil: number; top: number; out: number; brackets?: number; step?: number; /** thickness behind the path where the beam lies free on columns */ deep?: number }
export function crown(p: Part, path: Pt2[], o: Crown, m: Mat = STONE, closed = false) {
  const { y0, frieze: f, dentil: t, top, out } = o;
  const a = f - y0;
  const h = top - t;
  const s = out * 0.34;
  const lip = o.brackets ? t + h * 0.46 : t + h * 0.34;
  p.run(path, [...(o.deep ? [[-o.deep, f], [-o.deep, y0]] as Pt2[] : [[-0.45, y0]] as Pt2[]), [0.04, y0], [0.04, y0 + a * 0.26], [0.08, y0 + a * 0.28], [0.08, y0 + a * 0.55], [0.12, y0 + a * 0.57], [0.12, y0 + a * 0.82], [0.2, y0 + a * 0.92], [0.2, f], [0.05, f + 0.02], [0.05, t - 0.05], [0.12, t], [0.12, t + h * 0.2], [s, t + h * 0.24], [s, lip], [out * 0.92, lip + 0.02], [out * 0.92, lip + h * 0.3], [out * 0.97, lip + h * 0.34], [out, top - 0.02], [out * 0.9, top], [out * 0.5, top - 0.06]], m, closed);
  const ring = closed ? [...path, path[0]] : path;
  along(p, ring, (q, l) => {
    if (l < 0.6) return;
    const d = o.step ?? 0.24;
    const n = Math.max(1, Math.round(l / d));
    q.detail(0.15, () => {
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * l) / n;
        const [x0, x1, b0, b1, z] = [x - d * 0.31, x + d * 0.31, t + 0.01, t + h * 0.2, 0.12 + s * 0.5];
        q.quad(m, [x0, b0, z], [x1, b0, z], [x1, b1, z], [x0, b1, z], 1.03);
        q.quad(m, [x1, b0, z], [x1, b0, 0.1], [x1, b1, 0.1], [x1, b1, z], 0.9);
        q.quad(m, [x0, b0, 0.1], [x0, b0, z], [x0, b1, z], [x0, b1, 0.1], 0.9);
        q.quad(m, [x0, b0, 0.1], [x1, b0, 0.1], [x1, b0, z], [x0, b0, z], 0.7);
      }
    });
    if (!o.brackets) return;
    const k = Math.max(1, Math.round(l / o.brackets));
    for (let i = 0; i < k; i++) {
      const x = ((i + 0.5) * l) / k;
      const [b0, b1, w] = [t + h * 0.26, lip, 0.17];
      q.box(m, x - w - 0.03, x + w + 0.03, b1 - 0.05, b1 + 0.02, s - 0.05, out * 0.86);
      // scrolled block: thick at the wall, rounded nose
      const o2: Pt2[] = [[s - 0.05, b0], [out * 0.5, b0 + 0.03], [out * 0.72, b0 + (b1 - b0) * 0.45], [out * 0.8, b1 - 0.05]];
      for (let j = 0; j < 3; j++) q.quad(m, [x - w, o2[j][1], o2[j][0]], [x + w, o2[j][1], o2[j][0]], [x + w, o2[j + 1][1], o2[j + 1][0]], [x - w, o2[j + 1][1], o2[j + 1][0]], 0.8 + j * 0.1);
      for (const e of [-1, 1]) for (let j = 0; j < 3; j++) {
        const [u, v, c]: V3[] = [[x + e * w, o2[j][1], o2[j][0]], [x + e * w, o2[j + 1][1], o2[j + 1][0]], [x + e * w, b1 - 0.05, s - 0.05]];
        if (e > 0) q.tri(m, u, c, v, 0.92);
        else q.tri(m, u, v, c, 0.92);
      }
    }
  });
}

/** lion's head that spouts from a gutter */
export function lion(p: Part, m: Mat, x: number, y: number, z: number, r: number) {
  // mane as a ring of tufts, brow, muzzle
  p.detail(0.17, () => {
    const at = (i: number, k: number, d: number): V3 => [x + Math.sin((i / 9) * 2 * Math.PI) * k * r, y + Math.cos((i / 9) * 2 * Math.PI) * k * r, z + d * r];
    for (let i = 0; i < 9; i++) {
      p.tri(m, at(i, 1, 0), at(i, 0.6, 0.6), at(i + 1, 1, 0), 0.92);
      p.tri(m, at(i, 0.6, 0.6), at(i + 1, 0.6, 0.6), at(i + 1, 1, 0));
      p.tri(m, at(i, 0.6, 0.6), [x, y - r * 0.05, z + r * 0.95], at(i + 1, 0.6, 0.6), 1.04);
    }
  });
  p.box(m, x - r * 0.3, x + r * 0.3, y - r * 0.55, y + r * 0.1, z + r * 0.6, z + r * 1.35, false);
}

// ---------------------------------------------------------------- figures in low relief

/** thick stroke from one point to another in metres, with its radii */
type Limb = [number, number, number, number, number, number];
const span = (x: number, y: number, h: number, list: number[][], s = 1): Limb[] => list.map(([a, b, c, d, r, q]) => [x + s * a * h, y + b * h, x + s * c * h, y + d * h, r * h, q * h]);
/** standing in a long robe, one arm raised by `up` */
export const robed = (x: number, y: number, h: number, s: number, up = 0.2) => span(x, y, h, [[0, 0.93, 0.01, 0.92, 0.07, 0.06], [0, 0.78, 0, 0.55, 0.11, 0.09], [0, 0.5, -0.03, 0.05, 0.1, 0.14], [0.05, 0.45, 0.09, 0.03, 0.06, 0.07], [0.1, 0.78, 0.22, 0.6 + up * 0.5, 0.045, 0.04], [0.22, 0.6 + up * 0.5, 0.3, 0.6 + up, 0.04, 0.03], [-0.1, 0.78, -0.17, 0.56, 0.045, 0.04], [-0.17, 0.56, -0.05, 0.45, 0.04, 0.03]], s);
/** seated in profile */
export const sitting = (x: number, y: number, h: number, s: number) => span(x, y, h, [[0.02, 0.92, 0.03, 0.91, 0.075, 0.065], [0, 0.76, -0.04, 0.44, 0.12, 0.12], [-0.04, 0.4, 0.26, 0.42, 0.1, 0.08], [0.26, 0.4, 0.3, 0.04, 0.075, 0.05], [0.1, 0.36, 0.2, 0.04, 0.08, 0.06], [0.06, 0.74, 0.24, 0.58, 0.045, 0.04], [0.24, 0.58, 0.36, 0.72, 0.04, 0.03], [-0.16, 0.3, -0.16, 0.02, 0.07, 0.07]], s);
/** lying on one elbow, l long */
export const lying = (x: number, y: number, l: number, s: number) => span(x, y, l, [[-0.3, 0.5, -0.29, 0.49, 0.062, 0.055], [-0.27, 0.36, -0.14, 0.14, 0.085, 0.085], [-0.12, 0.1, 0.16, 0.2, 0.08, 0.06], [0.16, 0.2, 0.32, 0.05, 0.055, 0.035], [-0.1, 0.07, 0.24, 0.07, 0.07, 0.045], [0.24, 0.07, 0.46, 0.04, 0.045, 0.028], [-0.34, 0.36, -0.42, 0.16, 0.036, 0.03], [-0.42, 0.14, -0.3, 0.05, 0.03, 0.03], [-0.2, 0.36, -0.02, 0.3, 0.036, 0.028], [-0.02, 0.3, 0.08, 0.38, 0.028, 0.024]], s);
/** child with wings */
export const putto = (x: number, y: number, h: number, s: number) => span(x, y, h, [[0, 0.88, 0, 0.87, 0.11, 0.1], [0, 0.68, 0.02, 0.42, 0.12, 0.11], [0.05, 0.36, 0.1, 0.03, 0.07, 0.05], [-0.04, 0.36, -0.1, 0.03, 0.07, 0.05], [0.1, 0.7, 0.34, 0.78, 0.05, 0.035], [-0.1, 0.7, -0.26, 0.5, 0.05, 0.035], [-0.1, 0.72, -0.34, 0.95, 0.07, 0.03]], s);
/** griffin walking to the middle, l long */
export const griffin = (x: number, y: number, l: number, s: number) => span(x, y, l, [[0.36, 0.52, 0.44, 0.5, 0.05, 0.03], [0.24, 0.3, 0.36, 0.5, 0.07, 0.045], [-0.22, 0.24, 0.22, 0.28, 0.085, 0.09], [0.22, 0.24, 0.3, 0.03, 0.045, 0.03], [0.24, 0.28, 0.44, 0.22, 0.035, 0.03], [-0.24, 0.22, -0.32, 0.03, 0.06, 0.035], [-0.16, 0.2, -0.14, 0.03, 0.05, 0.03], [-0.28, 0.26, -0.42, 0.18, 0.02, 0.018], [-0.42, 0.18, -0.46, 0.36, 0.018, 0.02], [0.16, 0.34, -0.3, 0.56, 0.05, 0.03], [0.14, 0.4, -0.24, 0.5, 0.05, 0.03], [0.1, 0.36, -0.2, 0.42, 0.045, 0.03]], s);

/** height of a relief over its ground at a point in metres */
export function mould(limbs: Limb[], deep: number, tendrils: number[][] = []) {
  return (x: number, y: number): number => {
    let h = 0;
    for (const [a, b, c, d, r, q] of limbs) {
      const [dx, dy] = [c - a, d - b];
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)));
      const k = r + (q - r) * t;
      const e = 1 - ((x - a - dx * t) ** 2 + (y - b - dy * t) ** 2) / (k * k);
      if (e > 0) h = Math.max(h, Math.sqrt(e) * Math.min(k * 0.9, deep));
    }
    for (const [a, b, r, s] of tendrils) {
      const l = Math.hypot(x - a, y - b);
      if (l > r) continue;
      const w = Math.cos(2 * Math.PI * ((l / r) * 1.6 - (s * Math.atan2(y - b, x - a)) / (2 * Math.PI)));
      if (w > 0) h = Math.max(h, w * deep * 0.5 * Math.min(1, (r - l) / (r * 0.2) + 0.3));
    }
    return h;
  };
}

const panels = new Map<string, Part>();
/** relief w by h about its middle, drawn once for each kind */
export function carving(kind: string, m: Mat, w: number, h: number, nx: number, ny: number, shape: () => (x: number, y: number) => number): Part {
  const key = `${kind}|${m}|${w.toFixed(2)}`;
  let p = panels.get(key);
  if (p) return p;
  panels.set(key, (p = new Part()));
  const f = shape();
  const q = p;
  q.curve(() => relief(q, m, 0, 0, 0, w, h, nx, ny, (u, v) => f((u * w) / 2, ((v + 1) * h) / 2)));
  return p;
}

/** frieze between two capitals: a winged genius with griffins, or a wreathed shield, among tendrils */
export function frieze(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, i: number, m: Mat = CARVED, ground: Mat = STONE) {
  const [w, h] = [x1 - x0, y1 - y0];
  p.box(m, x0, x1, y1 - 0.09, y1, z, z + 0.07);
  p.box(m, x0, x1, y0, y0 + 0.07, z, z + 0.05);
  if (ground !== STONE) p.flat(ground, x0, x1, y0 + 0.07, y1 - 0.09, z + 0.004);
  const kind = i % 2;
  const e = h - 0.16;
  p.add(carving(`frieze${kind}`, m, w, e, Math.min(40, Math.round(w * 11)), 10, () => {
    const g = Math.min(w * 0.4, e * 1.25);
    return kind
      ? mould([[0, e * 0.5, 0, e * 0.5, e * 0.34, e * 0.34], ...[-1, 1].flatMap((s) => putto(s * e * 0.62, 0.02, e * 0.85, -s))], 0.08, [-1, 1].flatMap((s) => [[s * (w * 0.32), e * 0.52, e * 0.46, s], [s * (w * 0.32 + e * 0.75), e * 0.42, e * 0.36, -s]]))
      : mould([...robed(0, 0.01, e, 1, 0.1), ...[-1, 1].flatMap((s) => [[s * 0.06, e * 0.78, s * 0.3, e * 0.92, 0.06, 0.03] as Limb, ...griffin(s * w * 0.31, 0.02, g, -s)])], 0.08, [-1, 1].map((s) => [s * e * 0.42, e * 0.42, e * 0.36, s]));
  }), (x0 + x1) / 2, (y0 + 0.07 + y1 - 0.09) / 2, z + 0.004);
}

// ---------------------------------------------------------------- openings

/** brown sashes: a fixed light over two casements, `at` the height of the bar between them as a share */
export function sash(p: Part, o: Win, z: number, at = 0.72, split = false, m: Mat = WOOD) {
  p.pane(o, z, m, 1, 1, 0.085, PANE);
  const [f, y] = [z + 0.045, o.lo + (o.hi - o.lo) * at];
  p.box(m, o.x - o.w / 2, o.x + o.w / 2, y - 0.06, y + 0.06, z, f + 0.03);
  p.box(m, o.x - 0.05, o.x + 0.05, o.lo + 0.08, y - 0.06, z, f + 0.02);
  if (split) p.box(m, o.x - 0.04, o.x + 0.04, y + 0.06, o.hi - 0.08, z, f);
  // casement frames inside the outer one
  for (const s of [-1, 1]) {
    p.box(m, o.x + s * (o.w / 2 - 0.12) - 0.03, o.x + s * (o.w / 2 - 0.12) + 0.03, o.lo + 0.08, y - 0.06, z, f - 0.01);
  }
}

/** moulded frame of two faces that rests on a sill */
export function framed(p: Part, o: Win, z: number, w = 0.36, m: Mat = STONE) {
  p.surround(m, o, z, w, 0.09, 0);
  p.box(m, o.x - o.w / 2 - w - 0.05, o.x + o.w / 2 + w + 0.05, o.lo - 0.13, o.lo, z - 0.2, z + 0.16);
}

/** low gable on a small entablature over a window, its underside at y */
export function gable(p: Part, x: number, hw: number, y: number, z: number, rise = 0.5, m: Mat = STONE) {
  p.box(m, x - hw + 0.14, x + hw - 0.14, y - 0.2, y, z, z + 0.12);
  p.box(m, x - hw + 0.06, x + hw - 0.06, y, y + 0.08, z, z + 0.24);
  p.box(m, x - hw, x + hw, y + 0.08, y + 0.17, z, z + 0.36);
  p.prism(m, [[x - hw + 0.12, y + 0.17], [x + hw - 0.12, y + 0.17], [x, y + rise + 0.1]], z, z + 0.14);
  for (const s of [-1, 1]) {
    const o: Pt2[] = [[x + s * hw, y + 0.17], [x + s * (hw + 0.04), y + 0.3], [x, y + rise + 0.32], [x, y + rise + 0.16]];
    p.prism(m, s > 0 ? o : o.reverse(), z, z + 0.4);
    const c: Pt2[] = [[x + s * (hw + 0.05), y + 0.3], [x + s * (hw + 0.05), y + 0.33], [x, y + rise + 0.355], [x, y + rise + 0.32]];
    p.prism('#8b8f8a', s > 0 ? c : c.reverse(), z - 0.02, z + 0.43);
  }
}

/** pierced stone panel with crossing curves, between two scrolled ends */
export function pierced(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, d = 0.14, m: Mat = STONE, cell = 0.3, free = true) {
  p.box(m, x0, x1, y1 - 0.13, y1, z - d / 2 - 0.05, z + d / 2 + 0.05, true);
  p.box(m, x0, x1, y0, y0 + 0.1, z - d / 2 - 0.02, z + d / 2 + 0.02, true);
  const [a, b] = [y0 + 0.1, y1 - 0.13];
  for (const x of [x0 + 0.06, x1 - 0.06]) p.box(m, x - 0.06, x + 0.06, a, b, z - d / 2, z + d / 2, true);
  const n = Math.max(1, Math.round((x1 - x0 - 0.24) / cell));
  const k = Math.max(1, Math.round((b - a) / cell));
  const [w, h] = [(x1 - x0 - 0.24) / n, (b - a) / k];
  const t = 0.022;
  const faces = free ? [1, -1] : [1];
  p.detail(0.06, () => {
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
      const [cx, cy] = [x0 + 0.12 + (i + 0.5) * w, a + (j + 0.5) * h];
      for (const s of [-1, 1]) for (const f of faces) {
        const q: V3[] = [[cx - w / 2, cy - (s * h) / 2 - t, z + f * 0.03], [cx + w / 2, cy + (s * h) / 2 - t, z + f * 0.03], [cx + w / 2, cy + (s * h) / 2 + t, z + f * 0.03], [cx - w / 2, cy - (s * h) / 2 + t, z + f * 0.03]];
        if (f > 0) p.quad(m, q[0], q[1], q[2], q[3]);
        else p.quad(m, q[1], q[0], q[3], q[2]);
      }
      for (const f of faces) for (let e = 0; e < 5; e++) {
        const [u, v] = [(e / 5) * 2 * Math.PI, ((e + 1) / 5) * 2 * Math.PI];
        const c = (g: number): V3 => [cx + Math.cos(g) * 0.055, cy + Math.sin(g) * 0.055, z + f * 0.036];
        if (f > 0) p.tri(m, [cx, cy, z + 0.036], c(u), c(v));
        else p.tri(m, [cx, cy, z - 0.036], c(v), c(u));
      }
    }
  });
}

/** two leaves of panels with studs; `glass` rows of crossed bars over glass in the upper part */
export function door(p: Part, x: number, w: number, y0: number, y1: number, z: number, o: { m?: Mat; rows?: number; glass?: number; light?: number } = {}) {
  const m = o.m ?? '#7a4128';
  const head = o.light ? y1 - o.light : y1;
  p.flat(m, x - w / 2, x + w / 2, y0, head, z);
  if (o.light) {
    p.pane({ x, w, lo: head, hi: y1 }, z - 0.02, m, 1, 1, 0.08, PANE);
    lattice(p, m, x - w / 2 + 0.06, x + w / 2 - 0.06, head + 0.06, y1 - 0.06, z + 0.02, Math.max(2, Math.round(w / 0.5)));
    p.box(m, x - w / 2, x + w / 2, head - 0.07, head + 0.07, z, z + 0.1);
  }
  const rows = o.rows ?? 4;
  const h = (head - y0 - 0.24) / rows;
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [x - w / 2 + 0.1, x - 0.09] : [x + 0.09, x + w / 2 - 0.1];
    for (let i = 0; i < rows; i++) {
      const [c, d] = [y0 + 0.2 + i * h + 0.06, y0 + 0.2 + (i + 1) * h - 0.06];
      p.box(m, a, b, c, d, z, z + 0.035);
      if (o.glass && i >= rows - o.glass) {
        p.flat('glass#2f3b42', a + 0.07, b - 0.07, c + 0.07, d - 0.07, z + 0.037);
        lattice(p, m, a + 0.07, b - 0.07, c + 0.07, d - 0.07, z + 0.045, 1);
      } else p.box(m, a + 0.09, b - 0.09, c + 0.09, d - 0.09, z + 0.035, z + 0.065, false, 1.08);
    }
    // handle and plate
    p.box(GOLD, x + s * 0.13 - 0.025, x + s * 0.13 + 0.025, y0 + 1, y0 + 1.28, z + 0.035, z + 0.05);
    p.limb(GOLD, [x + s * 0.13, y0 + 1.12, z + 0.09], [x + s * 0.26, y0 + 1.12, z + 0.09], 0.013, 0.013, 5);
  }
  p.box(m, x - 0.045, x + 0.045, y0, head, z, z + 0.07);
  p.box(m, x - w / 2, x + w / 2, y0, y0 + 0.2, z, z + 0.06);
}
/** crossed bars in n fields */
export function lattice(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, n: number, t = 0.022) {
  const w = (x1 - x0) / n;
  p.detail(0.05, () => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [x0 + i * w, x0 + (i + 1) * w];
      p.quad(m, [a, y0 - t, z], [b, y1 - t, z], [b, y1 + t, z], [a, y0 + t, z]);
      p.quad(m, [a, y1 - t, z], [b, y0 - t, z], [b, y0 + t, z], [a, y1 + t, z]);
      if (i) p.flat(m, a - t, a + t, y0, y1, z);
    }
    p.flat(m, x0, x1, (y0 + y1) / 2 - t, (y0 + y1) / 2 + t, z);
  });
}

/** granite blocks with sunk joints over a darker ground */
export function granite(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, wins: Win[], fine = true, m: Mat = GRANITE) {
  p.wall(fine ? JOINT : m, x0, x1, y0, y1, wins, z, 0.4);
  if (fine) p.courses(m, x0, x1, y0, y1, z, 0.045, 0.57, wins, 1.45, 0.035);
}
/** hair joints of smooth stone */
export function hair(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, wins: Win[] = [], h = 0.62, len = 1.4) {
  const n = Math.max(1, Math.round((y1 - y0) / h));
  const s = (y1 - y0) / n;
  p.detail(0.02, () => {
    for (let r = 0; r < n; r++) {
      let runs: Pt2[] = [[x0, x1]];
      for (const o of wins) if (o.lo - 0.2 < y0 + (r + 1) * s && o.hi + 0.4 > y0 + r * s) runs = runs.flatMap(([a, b]): Pt2[] => [[a, Math.min(b, o.x - o.w / 2 - 0.42)], [Math.max(a, o.x + o.w / 2 + 0.42), b]]).filter(([a, b]) => b - a > 0.1);
      for (const [a, b] of runs) {
        if (r) p.flat('#bdb5a4', a, b, y0 + r * s - 0.008, y0 + r * s + 0.008, z + 0.006);
        const k = Math.floor((b - a) / len);
        for (let i = 0; i < k; i++) {
          const x = a + ((i + (r % 2 ? 0.9 : 0.4)) * (b - a)) / (k + 0.3);
          p.flat('#bdb5a4', x - 0.007, x + 0.007, y0 + r * s, y0 + (r + 1) * s, z + 0.006);
        }
      }
    }
  });
}

/** slope with raised battens every metre and a palmette at the head of each: a, b along the eaves, c, d along the ridge */
export function battens(p: Part, a: V3, b: V3, c: V3, d: V3, o: { sheet?: Mat; rib?: Mat; step?: number; crest?: boolean } = {}) {
  const [m, r] = [o.sheet ?? SHEET, o.rib ?? RIB];
  p.quad(m, a, b, c, d);
  // turned-down edge at the eaves
  p.quad(r, [a[0], a[1] - 0.1, a[2]], [b[0], b[1] - 0.1, b[2]], b, a, 0.9);
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const n = Math.max(1, Math.round(l / (o.step ?? 0.98)));
  const u: V3 = [(b[0] - a[0]) / l, 0, (b[2] - a[2]) / l];
  const mix = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  const go = (v: V3, k: number, y: number): V3 => [v[0] + u[0] * k, v[1] + y, v[2] + u[2] * k];
  for (let i = 0; i <= n; i++) {
    const [f, g] = [mix(a, b, i / n), mix(d, c, i / n)];
    const w = 0.07;
    p.detail(0.16, () => {
      p.quad(r, go(f, -w, 0.12), go(f, w, 0.12), go(g, w, 0.12), go(g, -w, 0.12), 1.05);
      p.quad(r, go(f, w, 0.12), go(f, w, -0.01), go(g, w, -0.01), go(g, w, 0.12), 0.85);
      p.quad(r, go(f, -w, -0.01), go(f, -w, 0.12), go(g, -w, 0.12), go(g, -w, -0.01), 0.85);
      p.quad(r, go(f, -w, -0.01), go(f, w, -0.01), go(f, w, 0.12), go(f, -w, 0.12), 0.9);
      if (!o.crest) return;
      const s: Pt2[] = [[-0.07, 0], [0.07, 0], [0.13, 0.22], [0.1, 0.36], [0, 0.46], [-0.1, 0.36], [-0.13, 0.22]];
      for (let k = 1; k + 1 < s.length; k++) {
        const [x, y, z] = [s[0], s[k], s[k + 1]].map(([h, v]) => go(g, h, v + 0.05));
        p.tri(r, x, y, z);
        p.tri(r, x, z, y);
      }
    });
  }
}

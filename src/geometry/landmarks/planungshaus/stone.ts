import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/ringOrnament';
import { hash, stamp } from '../palais-ephrussi/kit';

/** The stonework of the Planungshaus: split blocks, steep pointed arches with rays of long stones, stout columns of conglomerate. */
export const DARK = '#5d564b';
export const SMOOTH = '#776e60';
export const PALE = '#c4bba8';
export const TRIM = '#8a8070';
const SPLIT = ['sandstone#867c6b', 'sandstone#786f60', 'sandstone#918775'];
const WORN = ['sandstone#b3a891', 'sandstone#a89d87', 'sandstone#bdb29b'];
const tone = (list: string[], a: number, b: number): Mat => list[Math.floor(hash(a * 7.3, b * 3.1) * 3)];

/** split face of a block on the corners a, b, c, d (counter-clockwise): the middle bulges unevenly, the edges are drawn in */
export function split(p: Part, m: Mat, o: readonly [Pt2, Pt2, Pt2, Pt2], z: number, d: number): void {
  const [a, b, c, e] = o;
  const len = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - e[0], c[1] - e[1]));
  const high = Math.max(Math.hypot(e[0] - a[0], e[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1]));
  const [n, k] = [Math.min(5, Math.max(2, Math.round(len / 0.27))), Math.min(6, Math.max(2, Math.round(high / 0.2)))];
  const at = (i: number, j: number): V3 => {
    const [u, v] = [i / n, j / k];
    const x = (a[0] * (1 - u) + b[0] * u) * (1 - v) + (e[0] * (1 - u) + c[0] * u) * v;
    const y = (a[1] * (1 - u) + b[1] * u) * (1 - v) + (e[1] * (1 - u) + c[1] * u) * v;
    const rim = i === 0 || j === 0 || i === n || j === k;
    return [x, y, z + (rim ? 0.02 : d * (0.5 + 0.75 * hash(x * 5.1 + 3, y * 7.7 + x)))];
  };
  p.detail(0.1, () => { for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) p.quad(m, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); });
}

/** steep pointed arch: axis, half width, springing, height over it */
export interface Ogive { x: number; r: number; s: number; h: number }
const centre = (o: Ogive): number => (o.h * o.h - o.r * o.r) / (2 * o.r);
/** half its width at height y */
export const span = (o: Ogive, y: number): number => { if (y <= o.s) return o.r; const c = centre(o); return Math.max(0, Math.sqrt(Math.max(0, (o.r + c) ** 2 - (y - o.s) ** 2)) - c); };
/** its line from the left springing over the point to the right one */
export const line = (o: Ogive, n = 9): Pt2[] => {
  const c = centre(o);
  const e = Math.acos(c / (o.r + c));
  const left = Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = Math.PI - (e * i) / n; return [o.x + c + Math.cos(a) * (o.r + c), o.s + Math.sin(a) * (o.r + c)]; });
  return [...left, ...left.slice(0, -1).reverse().map(([x, y]): Pt2 => [2 * o.x - x, y])];
};

/** wall with pointed openings that begin at y0; its thickness shows in the reveals; `back` also closes it behind */
export function pierced(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, list: Ogive[], z: number, thick: number, inner: Mat = m, back = false, n = 9): void {
  let x = x0;
  const zb = z - thick;
  for (const o of list) {
    if (o.x - o.r - x > 0.2) { p.flat(m, x, o.x - o.r, y0, y1, z); if (back) p.quad(inner, [o.x - o.r, y0, zb], [x, y0, zb], [x, y1, zb], [o.x - o.r, y1, zb], 0.9); } else if (o.x - o.r > x) p.flat(m, x, o.x - o.r, o.s, y1, z);
    const c = line(o, n);
    for (let i = 0; i + 1 < c.length; i++) {
      const [a, b] = [c[i], c[i + 1]];
      p.quad(m, [...a, z], [...b, z], [b[0], y1, z], [a[0], y1, z]);
      if (back) p.quad(inner, [...b, zb], [...a, zb], [a[0], y1, zb], [b[0], y1, zb], 0.9);
    }
    p.curve(() => { for (let i = 0; i + 1 < c.length; i++) p.quad(inner, [...c[i], zb], [...c[i + 1], zb], [...c[i + 1], z], [...c[i], z], 0.78); });
    if (o.s > y0) for (const t of [-1, 1]) { const e = o.x + t * o.r; if (t < 0) p.quad(inner, [e, y0, z], [e, y0, zb], [e, o.s, zb], [e, o.s, z], 0.82); else p.quad(inner, [e, y0, zb], [e, y0, z], [e, o.s, z], [e, o.s, zb], 0.82); }
    x = o.x + o.r;
  }
  p.flat(m, x, x1, y0, y1, z);
  if (back && x1 > x) p.quad(inner, [x1, y0, zb], [x, y0, zb], [x, y1, zb], [x1, y1, zb], 0.9);
}

/** rays of long stones round an arch, split or cut; `lim` half breadth and `top` upper edge they stay within */
export function rays(p: Part, o: Ogive, n: number, long: number, lim: number, top: number, cut: boolean, z = 0, d = cut ? 0.1 : 0.13): void {
  const c = centre(o);
  const e = Math.acos(c / (o.r + c));
  const edge = (i: number, l: number, g: number): [Pt2, Pt2] => {
    const a = Math.PI - (e * i) / n - g;
    const [u, v] = [Math.cos(a), Math.sin(a)];
    const q: Pt2 = [c + u * (o.r + c), o.s + v * (o.r + c)];
    const t = Math.max(0.2, Math.min(l, u < -0.01 ? (lim + q[0]) / -u : 99, v > 0.01 ? (top - q[1]) / v : 99));
    return [q, [q[0] + u * t, q[1] + v * t]];
  };
  const g = (cut ? 0.02 : 0.012) / (o.r + c);
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const l = long * (i % 2 ? 1 : 0.72);
    const [[a, A], [b, B]] = [edge(i, l, g), edge(i + 1, l, -g)];
    const f = ([x, y]: Pt2): Pt2 => [o.x - s * x, y];
    const q: [Pt2, Pt2, Pt2, Pt2] = s < 0 ? [f(A), f(a), f(b), f(B)] : [f(a), f(A), f(B), f(b)];
    if (cut) { p.prism(SMOOTH, q, z, z + d * (i % 2 ? 1 : 0.75)); } else split(p, tone(SPLIT, i + s, o.x), q, z, d * (1 + 0.3 * (i % 2)));
  }
  // stone over the point
  const [a, A] = edge(n, long * 0.8, 0.02);
  const w = Math.max(0.09, -A[0]);
  const q: [Pt2, Pt2, Pt2, Pt2] = [[o.x + a[0], a[1] + 0.03], [o.x - a[0], a[1] + 0.03], [o.x + w, A[1]], [o.x - w, A[1]]];
  if (cut) p.prism(SMOOTH, q, z, z + d * 1.3); else split(p, SPLIT[2], q, z, d * 1.2);
}

/** courses of split blocks round windows and arches; `worn` = edges of the building, where the stone has weathered pale */
export function courses(p: Part, x0: number, x1: number, y0: number, y1: number, o: { h?: number; d?: number; wins?: Win[]; arches?: Array<Ogive & { ring?: number }>; worn?: number[]; len?: number } = {}): void {
  const { h = 0.5, d = 0.11, wins = [], arches = [], worn = [], len = 1.0 } = o;
  const rows = Math.max(1, Math.round((y1 - y0) / h));
  const s = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    const [a, b] = [y0 + r * s + 0.014, y0 + (r + 1) * s - 0.014];
    let runs: Pt2[] = [[x0, x1]];
    const cut = (l: number, u: number) => { runs = runs.flatMap(([f, t]): Pt2[] => (u > f && l < t ? [[f, l], [u, t]] : [[f, t]])).filter(([f, t]) => t - f > 0.1); };
    for (const w of wins) if (b > w.lo + 0.05 && a < w.hi - 0.05) cut(w.x - w.w / 2, w.x + w.w / 2);
    for (const q of arches) {
      const [y, k] = [(a + b) / 2, q.ring ?? 0];
      if (y > q.s + q.h + k) continue;
      // the rays keep a ring of their own, which follows the arch
      const w = y > q.s + 0.15 ? span({ ...q, r: q.r + k * 0.8, h: q.h + k }, y) : q.r + 0.03;
      if (w > 0.05) cut(q.x - w, q.x + w);
    }
    for (const [f, t] of runs) {
      const n = Math.max(1, Math.round((t - f) / len + (r % 2) * 0.5));
      const cuts = Array.from({ length: n + 1 }, (_, i) => (i === 0 ? f : i === n ? t : f + ((t - f) * (i + (r % 2 ? -0.22 : 0.18) + 0.2 * (hash(r + y0, i + f) - 0.5))) / n));
      for (let i = 0; i < n; i++) {
        const [l, u] = [cuts[i] + 0.012, cuts[i + 1] - 0.012];
        const near = worn.some((w) => Math.abs(w - l) < 0.3 || Math.abs(w - u) < 0.3);
        split(p, tone(near ? WORN : SPLIT, i + f, r + y0), [[l, a], [u, a], [u, b], [l, b]], 0, d * (near ? 1.25 : 1));
      }
    }
  }
}

/** leaves in two rows and corner scrolls under a square slab, y0 to y1 */
export function foliage(p: Part, m: Mat, r: number, y0: number, y1: number, half: number): void {
  const h = y1 - y0;
  p.lathe(m, [[r, y0 - 0.1], [r + 0.05, y0 - 0.07], [r + 0.05, y0], [r, y0 + 0.02], [r * 1.02, y0 + h * 0.4], [half * 0.92, y0 + h * 0.8], [half * 0.92, y0 + h * 0.84]], 0, 0, 16);
  p.box(m, -half, half, y0 + h * 0.83, y0 + h * 0.9, -half, half, true); p.box(m, -half * 1.08, half * 1.08, y0 + h * 0.9, y1, -half * 1.08, half * 1.08, true);
  p.detail(0.1, () => {
    for (let k = 0; k < 8; k++) {
      const q = new Part();
      leaf(q, m, [0, y0 + 0.02], [0, y0 + h * 0.46], 0.3, r * 1.0, 0.12);
      if (k % 2) { leaf(q, m, [-0.1, y0 + h * 0.36], [0, y0 + h * 0.82], 0.3, r * 1.12, 0.17); leaf(q, m, [0.1, y0 + h * 0.36], [0, y0 + h * 0.82], 0.3, r * 1.12, 0.17); q.arc(m, -0.1, y0 + h * 0.74, 0.03, 0.12, half * 1.16, half * 1.32, 0, Math.PI * 2, 8); q.arc(m, 0.1, y0 + h * 0.74, 0.03, 0.12, half * 1.16, half * 1.32, 0, Math.PI * 2, 8); }
      else { leaf(q, m, [-0.14, y0 + h * 0.34], [-0.16, y0 + h * 0.76], 0.2, r * 1.1, 0.1); leaf(q, m, [0.14, y0 + h * 0.34], [0.16, y0 + h * 0.76], 0.2, r * 1.1, 0.1); q.ball(m, [0, y0 + h * 0.72, half * 0.92], [0.09, 0.09, 0.07], 7); }
      p.add(q, 0, 0, 0, (k * Math.PI) / 4);
    }
  });
}

/** stout column: pale block, base with leaves on its corners, shaft of pebbly conglomerate, carved capital; `bands` paints the shaft */
export function pillar(p: Part, x: number, z: number, top: number, ry = 0, bands?: Array<[number, Mat]>): void {
  stamp(p, `pillar${bands ? 'b' : ''}`, x, 0, z, (q) => {
    const [r, y0, y1] = [0.43, 1.12, top - 0.95];
    q.box(PALE, -0.55, 0.55, 0.1, 0.3, -0.55, 0.55, true); q.box(PALE, -0.52, 0.52, 0.3, 0.74, -0.52, 0.52, true);
    q.lathe('#d2cab9', [[0.52, 0.74], [0.54, 0.79], [0.53, 0.88], [0.47, 0.92], [0.45, 0.97], [0.47, 1.0], [0.49, 1.05], [0.46, 1.1], [r, y0]], 0, 0, 22);
    q.detail(0.1, () => { for (let k = 0; k < 4; k++) { const l = new Part(); l.ball('#d2cab9', [0, 0.78, 0.62], [0.09, 0.06, 0.09], 7); l.limb('#d2cab9', [0, 0.8, 0.64], [0, 0.9, 0.5], 0.06, 0.04, 6); q.add(l, 0, 0, 0, Math.PI / 4 + (k * Math.PI) / 2); } });
    const rad = (y: number) => r - (0.05 * (y - y0)) / (y1 - y0);
    if (bands) { let y = y1; const sum = bands.reduce((s, [h]) => s + h, 0); for (const [h, m] of bands) { const e = y - (h / sum) * (y1 - y0); q.lathe(m, [[rad(e), e], [rad(y), y]], 0, 0, 24); y = e; } }
    else {
      q.lathe('conglomerate#a59a87', [[r, y0], [rad(y1), y1]], 0, 0, 24);
      // pebbles and holes of the conglomerate
      q.detail(0.035, () => { for (let i = 0; i < 210; i++) { const [a, y, s] = [hash(i, 1.7) * Math.PI * 2, y0 + 0.05 + hash(i, 5.3) * (y1 - y0 - 0.1), 0.018 + 0.032 * hash(i, 9.1)]; const R = rad(y) + 0.003; const g = (u: number, v: number): V3 => [Math.sin(a + u / R) * R, y + v, Math.cos(a + u / R) * R]; q.quad(['#7d7365', '#c0b6a3', '#8f7f6a', '#5f574c'][i % 4], g(-s, -s * 0.5), g(s * 0.5, -s), g(s, s * 0.5), g(-s * 0.5, s)); } });
    }
    foliage(q, '#8d8372', 0.38, top - 0.95, top, 0.52);
  }, ry);
}

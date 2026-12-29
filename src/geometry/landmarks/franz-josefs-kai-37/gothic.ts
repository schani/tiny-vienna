import type { Pt2 } from '../../../types';
import type { Mat, Part, V3, Win } from '../../heroes/iconicKit';
import { smooth, strip } from '../../heroes/palaceKit';

/** Pointed and swung arches, tracery and brick trimmings of the Gothic house on the quay. */

/** line of an arch from its left foot to its right foot, round (0, 0) between the feet: true pointed arch, or the flat swung one of the shop fronts */
export function arch(half: number, rise: number, n = 7): Pt2[] {
  let left: Pt2[];
  if (rise >= half) {
    const r = (half * half + rise * rise) / (2 * half);
    const end = Math.asin(Math.min(1, rise / r));
    left = Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = (end * i) / n; return [-half + r - Math.cos(a) * r, Math.sin(a) * r]; });
  } else left = smooth([[-half, 0], [-half * 0.93, rise * 0.34], [-half * 0.7, rise * 0.64], [-half * 0.35, rise * 0.87], [0, rise]], 2);
  return [...left, ...left.slice(0, -1).reverse().map(([x, y]): Pt2 => [-x, y])];
}
/** flat segment over a window */
export const bow = (half: number, rise: number, n = 8): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = -1 + (2 * i) / n; return [t * half, rise * (1 - t * t)]; });

export interface Head { x: number; y: number; line: Pt2[]; top: number }
/** wall between an arch and the straight head cut into the wall over it, with the underside of the arch */
export function fill(p: Part, m: Mat, h: Head, z = 0, depth = 0.28): void {
  for (let i = 0; i + 1 < h.line.length; i++) {
    const [a, b] = [h.line[i], h.line[i + 1]];
    p.quad(m, [h.x + a[0], h.y + a[1], z], [h.x + b[0], h.y + b[1], z], [h.x + b[0], h.top, z], [h.x + a[0], h.top, z]);
  }
  p.curve(() => { for (let i = 0; i + 1 < h.line.length; i++) { const [a, b] = [h.line[i], h.line[i + 1]]; p.quad(m, [h.x + a[0], h.y + a[1], z - depth], [h.x + b[0], h.y + b[1], z - depth], [h.x + b[0], h.y + b[1], z], [h.x + a[0], h.y + a[1], z], 0.75); } });
}
/** surface under an arch, down to y */
export function under(p: Part, m: Mat, x: number, y: number, line: Pt2[], lo: number, z: number, light = 1): void {
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; p.quad(m, [x + a[0], lo, z], [x + b[0], lo, z], [x + b[0], y + b[1], z], [x + a[0], y + a[1], z], light); }
}
/** glass under an arch: the lower part is a common pane, the head a dark sheet with a bar */
export function pointed(p: Part, wood: Mat, glass: string, w: Win, line: Pt2[], z: number, cols = 2, rows = 0): void {
  p.pane({ x: w.x, w: w.w, lo: w.lo, hi: w.hi }, z, wood, cols, rows, 0.08, glass);
  under(p, `glass${glass}`, w.x, w.hi, line, w.hi, z);
  strip(p, wood, line.map(([x, y]): Pt2 => [w.x + x * 0.95, w.hi + y * 0.97]), line.map(() => 0.09), z, 0.06);
  if (cols > 1) p.box(wood, w.x - 0.035, w.x + 0.035, w.hi, w.hi + Math.max(...line.map((v) => v[1])) - 0.05, z, z + 0.06);
}
/** moulded ring along an arch line, `o` outside it */
export function ring(p: Part, m: Mat, x: number, y: number, line: Pt2[], o: number, w: number, z: number, d: number): void {
  const at = line.map((c, i): Pt2 => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x + c[0] - ((b[1] - a[1]) / l) * o, y + c[1] + ((b[0] - a[0]) / l) * o];
  });
  strip(p, m, at, at.map(() => w), z, d);
}
/** small blocks along a line, like the toothed bricks round the openings */
export function teethed(p: Part, m: Mat, line: Pt2[], step: number, s: number, z: number, d: number): void {
  let rest = step / 2;
  p.detail(0.06, () => {
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (; rest < l; rest += step) { const [x, y] = [a[0] + ((b[0] - a[0]) * rest) / l, a[1] + ((b[1] - a[1]) * rest) / l]; p.box(m, x - s / 2, x + s / 2, y - s / 2, y + s / 2, z, z + d); }
      rest -= l;
    }
  });
}
/** three or four small rings that touch, the leaf shape in tracery */
export function foil(p: Part, m: Mat, x: number, y: number, r: number, n: number, z: number, d: number, turn = Math.PI / 2, w = r * 0.22): void {
  for (let i = 0; i < n; i++) { const a = turn + (i * Math.PI * 2) / n; const gap = Math.PI * (n === 3 ? 0.32 : 0.3); p.arc(m, x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.5 - w * 0.5, r * 0.5 + w * 0.5, z, z + d, a - Math.PI + gap, a + Math.PI - gap, 9); }
}
/** row of n blind trefoil arches with posts between, x0..x1 and y0..y1 */
export function arcade(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, n: number, z: number, d = 0.07): void {
  const w = (x1 - x0) / n;
  const spring = y1 - w * 0.72;
  p.detail(0.09, () => {
    for (let i = 0; i <= n; i++) p.box(m, x0 + i * w - 0.028, x0 + i * w + 0.028, y0, spring, z, z + d);
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * w;
      strip(p, m, arch(w / 2, w * 0.6, 4).map(([u, v]): Pt2 => [c + u, spring + v]), Array(9).fill(0.05), z, d);
      for (const s of [-1, 1]) p.arc(m, c + s * w * 0.24, spring + w * 0.08, w * 0.17, w * 0.17 + 0.03, z, z + d * 0.8, s > 0 ? 0.4 : 0.2, s > 0 ? Math.PI - 0.2 : Math.PI - 0.4, 6);
      p.tri(m, [x0 + i * w, y1, z + d * 0.5], [x0 + i * w, spring, z + d * 0.5], [c - w * 0.12, y1, z + d * 0.5]);
      p.tri(m, [c + w * 0.12, y1, z + d * 0.5], [x0 + (i + 1) * w, spring, z + d * 0.5], [x0 + (i + 1) * w, y1, z + d * 0.5]);
    }
  });
}
/** solid ring between two levels of an octagon, vertices given as directions */
export function loft(p: Part, m: Mat, dirs: Pt2[], prof: Pt2[], light = 1): void {
  const at = (v: Pt2, [r, y]: Pt2): V3 => [v[0] * r, y, v[1] * r];
  for (let k = 0; k + 1 < prof.length; k++) for (let i = 0; i + 1 < dirs.length; i++) p.quad(m, at(dirs[i], prof[k]), at(dirs[i + 1], prof[k]), at(dirs[i + 1], prof[k + 1]), at(dirs[i], prof[k + 1]), light);
}

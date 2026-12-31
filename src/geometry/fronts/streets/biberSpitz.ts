import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';

/** Pointed arches: outlines round one pair of centres, so that all mouldings of an arch lie side by side. `h` half width, `c` how far the centres lie beyond the middle. */
type Quad = [number, number, number];
export const rise = (h: number, c: number): number => Math.sqrt((h + c) ** 2 - c * c);
/** from the left foot over the point to the right foot */
export function arch(x: number, h: number, c: number, lo: number, sp: number, n = 8): Pt2[] {
  const a = Math.acos(c / (h + c)), left = Array.from({ length: n + 1 }, (_, k): Pt2 => { const t = (a * k) / n; return [x + c - Math.cos(t) * (h + c), sp + Math.sin(t) * (h + c)]; });
  return [[x - h, lo], ...left, ...left.slice(0, -1).reverse().map(([u, v]): Pt2 => [2 * x - u, v]), [x + h, lo]];
}
/** moulding round the arch, [half width, z] from outside to inside */
export function moulded(q: Part, m: Mat, x: number, c: number, lo: number, sp: number, profile: Pt2[], n = 8): void {
  const rings = profile.map(([h]) => arch(x, h, c, lo, sp, n));
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i + 1 < rings[k].length; i++) { const [o, u] = [rings[k], rings[k + 1]], [zo, zu] = [profile[k][1], profile[k + 1][1]], p = (r: Pt2[], j: number, z: number): Quad => [r[j][0], r[j][1], z]; q.quad(m, p(u, i, zu), p(u, i + 1, zu), p(o, i + 1, zo), p(o, i, zo)); }
}
/** wall from x0 to x1 and y0 to y1 with a pointed opening */
export function pierced(q: Part, m: Mat, x: number, h: number, c: number, lo: number, sp: number, [x0, x1, y0, y1]: [number, number, number, number], z: number, n = 8): void {
  const o = arch(x, h, c, lo, sp, n).slice(1, -1), l = Math.max(lo, y0), top = (v: number): number => Math.max(v, y0); q.flat(m, x0, x - h, y0, y1, z); q.flat(m, x + h, x1, y0, y1, z); if (lo > y0) q.flat(m, x - h, x + h, y0, lo, z); if (l > y1) return;
  for (let i = 0; i + 1 < o.length; i++) q.quad(m, [o[i][0], top(o[i][1]), z], [o[i + 1][0], top(o[i + 1][1]), z], [o[i + 1][0], y1, z], [o[i][0], y1, z]);
}
/** filled arch */
export function field(q: Part, m: Mat, x: number, h: number, c: number, lo: number, sp: number, z: number, n = 8): void { const o = arch(x, h, c, lo, sp, n); for (let i = 0; i + 1 < o.length; i++) if (o[i][0] < o[i + 1][0] - 1e-6) q.quad(m, [o[i][0], lo, z], [o[i + 1][0], lo, z], [o[i + 1][0], o[i + 1][1], z], [o[i][0], o[i][1], z]); }
/** thin bar bent as a pointed arch, its middle at half width h */
export const bar = (q: Part, m: Mat, x: number, h: number, c: number, lo: number, sp: number, w: number, z0: number, z1: number, n = 5): void => moulded(q, m, x, c, lo, sp, [[h + w / 2, z0], [h + w / 2, z1], [h - w / 2, z1], [h - w / 2, z0]], n);
/** row of small hanging pointed arches with drops between them, under a cornice: from a to b, top at y */
export function hanging(q: Part, m: Mat, a: number, b: number, y: number, step: number, h: number, z0: number, z1: number, drop = true): void {
  const n = Math.max(1, Math.round((b - a) / step)), u = (b - a) / n, r = u * 0.36, c = r * 0.5, s = y - h * 0.25 - rise(r, c);
  for (let k = 0; k < n; k++) { const x = a + (k + 0.5) * u, o = arch(x, r, c, y - h, s, 3).slice(1, -1); for (let i = 0; i + 1 < o.length; i++) { const p = o[i], e = o[i + 1]; q.quad(m, [p[0], p[1], z1], [e[0], e[1], z1], [e[0], y, z1], [p[0], y, z1]); q.quad(m, [p[0], p[1], z0], [e[0], e[1], z0], [e[0], e[1], z1], [p[0], p[1], z1]); } }
  for (let k = 0; k <= n; k++) { const x = a + k * u, l = k ? x - (u / 2 - r) : a, e = k < n ? x + (u / 2 - r) : b; q.box(m, l, e, s, y, z0, z1); if (drop) q.box(m, x - 0.35 * (x - l) - 0.01, x + 0.35 * (e - x) + 0.01, y - h, s, z0, z1 + 0.02); }
}

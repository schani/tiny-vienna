import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { turned } from './schillerRow';

/** Walls that houses with round corners draw themselves: storeys with windows, arcs with a flat piece for the window, stone with a worm-eaten face. */

export interface Win { x: number; w: number; lo: number; hi: number; cols?: number; rows?: number; arch?: boolean }
/** wall of one storey from a to b with its windows, blinds behind some of them; `bow`: the transom goes up in a small wave */
export const storeyWall = (q: Part, m: Mat, sash: Mat, a: number, b: number, y0: number, y1: number, w: Win[], o: { seed?: number; z?: number; bow?: boolean } = {}): void => {
  const { seed = 0, z = 0, bow } = o; q.wall(m, a, b, y0, y1, w, z, 0.22);
  for (const [i, v] of w.entries()) { q.casement(v, z - 0.2, sash, v.cols ?? (v.w > 1.7 ? 3 : v.w < 0.72 ? 1 : 2), v.rows ?? 1); const k = (i * 5 + seed * 3) % 7, h = v.hi - v.lo; if (k < 4 && !v.arch) q.box('#cbc9c2', v.x - v.w / 2 + 0.05, v.x + v.w / 2 - 0.05, k === 1 ? v.lo + 0.05 : v.hi - h * (0.28 + 0.1 * k), v.hi - 0.05, z - 0.185, z - 0.17); if (!v.arch && v.rows === undefined && !(bow && v.w > 0.72)) q.box(sash, v.x - v.w / 2 + 0.03, v.x + v.w / 2 - 0.03, v.hi - h * 0.32, v.hi - h * 0.32 + 0.085, z - 0.17, z - 0.12); if (bow && v.w > 0.72) q.detail(0.05, () => { const y = v.hi - h * 0.32; for (let j = 0; j < 6; j++) { const f = (t: number): [number, number, number] => [v.x + (t - 0.5) * (v.w - 0.1), y + 0.13 * Math.sin(t * Math.PI) ** 2, z - 0.15]; q.limb(sash, f(j / 6), f((j + 1) / 6), 0.04, 0.04, 4); } }); }
};
/** quarter of a round corner: wall on an arc round (c, z) from f0 to f1, its windows in a flat piece in the middle; returns a function that draws on that piece, its middle at 1 */
export const arcWall = (q: Part, m: Mat, sash: Mat, o: { c: number; z: number; r: number; f0: number; f1: number; y0: number; y1: number; w: number; wins: Array<[number, number]> }): ((draw: (g: Part) => void) => void) => {
  const { c, z, r, f0, f1, y0, y1, w, wins } = o, fm = (f0 + f1) / 2, h = Math.asin((w / 2 + 0.06) / r), at = (f: number): Pt2 => [c + r * Math.sin(f), z + r * Math.cos(f)]; for (const [a, b] of [[f0, fm - h], [fm + h, f1]]) turned(q, m, c, z, a, b, 7, [[r, y0], [r, y1]]);
  q.on(at(fm - h), at(fm + h), (p, l) => { const W = wins.map(([lo, hi]) => ({ x: l / 2, w, lo, hi })); p.wall(m, 0, l, y0, y1, W, 0, 0.2); for (const v of W) p.casement(v, -0.2, sash, 2, 2); }); const mid = at(fm - h), end = at(fm + h), x: Pt2 = [(mid[0] + end[0]) / 2, (mid[1] + end[1]) / 2], u: Pt2 = [Math.cos(fm), -Math.sin(fm)]; return (draw) => q.on([x[0] - u[0], x[1] - u[1]], [x[0] + u[0], x[1] + u[1]], draw);
};
/** band round such a corner */
export const arcRim = (q: Part, m: Mat, c: number, z: number, r: number, f0: number, f1: number, y0: number, y1: number, e: number, back = 0.25): void => turned(q, m, c, z, f0, f1, 10, [[r - back, y0], [r + e, y0], [r + e, y1], [r - back, y1]]);
/** courses of stone with a worm-eaten face between the openings, from a to b */
export const wormy = (q: Part, m: Mat, a: number, b: number, y0: number, y1: number, wins: Win[], step = 0.44, seed = 0): void => {
  const n = Math.round((y1 - y0) / step), u = (y1 - y0) / n; for (let k = 0; k < n; k++) { const y = y0 + k * u, cut = wins.filter((w) => w.lo - 0.1 < y + u && w.hi + 0.1 > y).sort((p, r) => p.x - r.x); let x = a; for (const w of [...cut, { x: b + 5, w: 10 }]) { const e = Math.min(b, w.x - w.w / 2); if (e - x > 0.12) { q.box(m, x, e, y + 0.03, y + u - 0.03, 0, 0.06); q.detail(0.05, () => { const j = Math.max(1, Math.round((e - x - 0.08) / 0.16)), s = (e - x - 0.08) / j; for (let i = 0; i < j; i++) { const l = x + 0.04 + i * s, h = Math.sin(i * 12.99 + k * 78.23 + seed * 37.7 + a) * 437.58, d = h - Math.floor(h), g = (h * 7.3) - Math.floor(h * 7.3), c = y + 0.07 + g * (u - 0.26), t = 0.05 + d * 0.05, p: [number, number, number] = [l + s * 0.1, c, 0.061], r: [number, number, number] = [l + s * 0.95, c + (d - 0.4) * 0.08, 0.061], v: [number, number, number] = [l + s * 0.8, c + t * 1.6, 0.061], o: [number, number, number] = [l, c + t * 1.4, 0.061], z0: [number, number, number] = [l + s * 0.15, c + t * 0.75, 0.061 + t * 0.45], z1: [number, number, number] = [l + s * 0.85, c + t * 0.85, 0.061 + t * 0.45]; q.quad(m, p, r, z1, z0); q.quad(m, z0, z1, v, o); } }); } x = Math.max(x, w.x + w.w / 2); } }
};

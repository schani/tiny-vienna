import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import type { Win } from './biberWall';
import { letters } from './herrengassePieces';

/** What the old gabled houses of the Naglergasse share: casements flush with the wall, some of them open, curved gables, carved tendrils, number plates. */

/** two leaves with bars and a fanlight, almost flush with the wall, curtains behind; `n` panes one over the other in a leaf */
export const flush = (q: Part, o: Win, m: Mat, k = 0, n = 2, z = -0.1): void => {
  const { x, w, lo, hi } = o, t = hi - (hi - lo) * 0.34, h = w / 2 - 0.07; q.casement(o, z, m, w < 0.6 ? 1 : 2, 1, undefined, 0.085); q.box(m, x - w / 2 + 0.03, x + w / 2 - 0.03, t - 0.035, t + 0.045, z, z + 0.09, true);
  q.detail(0.035, () => { for (let i = 1; i < n; i++) { const y = lo + 0.05 + ((t - lo - 0.08) * i) / n; q.box(m, x - h, x + h, y - 0.013, y + 0.013, z, z + 0.05); } });
  if (k % 5 !== 4) for (const s of [-1, 1]) { const c = w * (0.14 + ((k * 3 + (s > 0 ? 2 : 0)) % 4) * 0.045), a = x + s * h, b = a - s * c; q.box('#c9c7be', Math.min(a, b), Math.max(a, b), lo + 0.07, hi - 0.07, z + 0.01, z + 0.016); } if (k % 4 === 1) q.box('#c2bfb4', x - h, x + h, t + 0.04, hi - 0.06, z + 0.018, z + 0.024);
};
/** one leaf of such a window stands open to the street: s = -1 the left one */
export const ajar = (q: Part, o: Win, m: Mat, s: number, turn = 0.5, n = 2, z = -0.1): void => {
  const t = o.hi - (o.hi - o.lo) * 0.34 - 0.04, l = o.w / 2 - 0.04, hx = o.x + (s * o.w) / 2, a = turn * Math.PI, e: Pt2 = [hx - s * Math.cos(a) * l, Math.sin(a) * l], y0 = o.lo + 0.05; q.box('#24272a', Math.min(o.x, hx - s * 0.04), Math.max(o.x, hx - s * 0.04), y0, t, z + 0.03, z + 0.088);
  for (const [u, v] of [[[hx, 0], e], [e, [hx, 0]]] as Array<[Pt2, Pt2]>) q.on(u, v, (p, w) => { for (const [b, c] of [[0, 0.05], [w - 0.05, w]]) p.box(m, b, c, y0, t, -0.02, 0.012); for (let i = 0; i <= n; i++) { const y = y0 + ((t - y0 - 0.045) * i) / n; p.box(m, 0.05, w - 0.05, y, y + (i && i < n ? 0.026 : 0.045), -0.02, 0.012, true); } });
};
/** gable with a curved outline, its points from left to right: front, back, moulding along the edge, sheet metal on top */
export const swung = (q: Part, wall: Mat, rim: Mat, lead: Mat, o: Pt2[], y0: number, holes: Win[] = [], t = 0.4, z = 0.02): void => {
  const N = o.map((p, i): Pt2 => { const a = o[Math.max(0, i - 1)], b = o[Math.min(o.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), at = (i: number, d: number, e: number): V3 => [o[i][0] + N[i][0] * d, o[i][1] + N[i][1] * d, e];
  const top = (x: number): number => { const i = Math.max(1, o.findIndex((p, k) => k > 0 && p[0] >= x)), [a, b] = [o[i - 1], o[i]]; return b[0] - a[0] < 1e-4 ? Math.max(a[1], b[1]) : a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
  const cuts = [...new Set([...o.map((p) => p[0]), ...holes.flatMap((h) => [h.x - h.w / 2, h.x + h.w / 2])])].sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) { const [a, b] = [cuts[i - 1], cuts[i]]; if (b - a < 1e-3) continue; const h = holes.find((v) => Math.abs(v.x - (a + b) / 2) < v.w / 2), A = top(a + 1e-5), B = top(b - 1e-5); if (h) { q.quad(wall, [a, y0, z], [b, y0, z], [b, h.lo, z], [a, h.lo, z]); q.quad(wall, [a, h.hi, z], [b, h.hi, z], [b, B, z], [a, A, z]); } else q.quad(wall, [a, y0, z], [b, y0, z], [b, B, z], [a, A, z]); q.quad(wall, [b, y0, z - t], [a, y0, z - t], [a, A, z - t], [b, B, z - t], 0.8); }
  for (let i = 1; i < o.length; i++) for (const [d0, d1, e] of [[-0.2, -0.09, z + 0.06], [-0.09, 0.03, z + 0.13]]) { const j = i - 1; q.quad(rim, at(j, d0, e), at(i, d0, e), at(i, d1, e), at(j, d1, e)); q.quad(rim, at(i, d0, e), at(j, d0, e), at(j, d0, z), at(i, d0, z), 0.75); }
  for (let i = 1; i < o.length; i++) { const j = i - 1; q.quad(lead, at(j, 0.03, z + 0.15), at(i, 0.03, z + 0.15), at(i, 0.05, z - t - 0.04), at(j, 0.05, z - t - 0.04)); q.quad(lead, at(j, 0, z + 0.15), at(i, 0, z + 0.15), at(i, 0.03, z + 0.15), at(j, 0.03, z + 0.15)); }
};
/** a left half of an outline and its mirror image */
export const both = (half: Pt2[], L: number): Pt2[] => [...half, ...half.map(([x, y]): Pt2 => [L - x, y]).reverse()].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-3);
/** carved tendrils to both sides of a palmette, in a field w wide and h high */
export const tendrils = (q: Part, m: Mat, x: number, y: number, w: number, h: number, z = 0.03, k = 0): void => q.detail(0.045, () => {
  const e = z + 0.035, p = (a: number, b: number): V3 => [x + a, y + b, z + 0.02]; for (let i = -1; i <= 1; i++) q.limb(m, p(0, -h * 0.35), p(i * h * 0.22, h * (0.42 - Math.abs(i) * 0.1)), h * 0.05, h * 0.075, 5); q.ball(m, p(0, -h * 0.28), [h * 0.12, h * 0.1, 0.04], 5);
  for (const s of [-1, 1]) { const f = k % 2 ? -1 : 1, r = Math.min(h * 0.3, w * 0.13), c1 = w * 0.17, c2 = w * 0.34; for (const [c, dy, R] of [[c1, 0.06 * f * h, r], [c2, -0.06 * f * h, r * 0.8]]) { q.arc(m, x + s * c, y + dy, R * 0.72, R, z, e, 0, Math.PI * 2, 9); q.ball(m, p(s * c, dy), [R * 0.34, R * 0.34, 0.035], 5); } q.limb(m, p(s * h * 0.1, -h * 0.2 * f), p(s * (c1 + r * 0.4), h * 0.38 * f), 0.018, 0.028, 4); q.limb(m, p(s * (c1 + r), 0), p(s * (c2 + r), -h * 0.36 * f), 0.02, 0.026, 4); q.limb(m, p(s * (c2 + r * 0.6), 0.02), p(s * w * 0.48, h * 0.22 * f), 0.022, 0.012, 4); }
});
/** leaf of acanthus hanging down, its tip rolled forward */
export const acanthus = (q: Part, m: Mat, x: number, y0: number, y1: number, w: number, z = 0): void => { const h = y1 - y0; q.prism(m, [[x - w * 0.3, y0], [x + w * 0.3, y0], [x + w * 0.5, y1], [x - w * 0.5, y1]], z, z + 0.05); q.detail(0.04, () => { for (let k = -2; k <= 2; k++) q.limb(m, [x + k * w * 0.1, y0 + 0.02, z + 0.04], [x + k * w * 0.2, y1 - h * 0.12 * Math.abs(k), z + 0.1 - Math.abs(k) * 0.02], 0.018, 0.034, 5); q.ball(m, [x, y1 - h * 0.08, z + 0.11], [w * 0.34, h * 0.11, 0.05], 6); }); };
/** plate with the number of the house: white in a red rim */
export const number = (q: Part, x: number, y: number, s: string, z = 0): void => { q.box('#a8372c', x - 0.19, x + 0.19, y - 0.17, y + 0.17, z, z + 0.012, true); q.box('#e4e2da', x - 0.165, x + 0.165, y - 0.145, y + 0.145, z, z + 0.016); letters(q, '#22201e', s, x, y + 0.03, 0.15, z + 0.017, 0.28, 0.003, true); q.box('#4a4743', x - 0.11, x + 0.11, y - 0.105, y - 0.085, z + 0.016, z + 0.018); };
/** thin joints of plaster cut as stone, courses h high, blocks `len` long (0: only the courses), left out over the openings */
export const joints = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, h: number, len: number, holes: Array<{ x: number; w: number; lo: number; hi: number }> = [], z = 0): void => q.detail(0.03, () => {
  const n = Math.round((y1 - y0) / h), u = (y1 - y0) / n, spans = (y: number, g: number): Pt2[] => { const out: Pt2[] = []; let x = x0; for (const o of holes.filter((v) => v.lo < y + g && v.hi > y - g).sort((a, b) => a.x - b.x)) { if (o.x - o.w / 2 > x) out.push([x, Math.min(x1, o.x - o.w / 2)]); x = Math.max(x, o.x + o.w / 2); } if (x < x1) out.push([x, x1]); return out; };
  for (let k = 0; k <= n; k++) { const y = y0 + k * u; for (const [a, b] of spans(y, 0.01)) q.box(m, a, b, y - 0.011, y + 0.011, z, z + 0.004); if (len && k < n) for (const [a, b] of spans(y + u / 2, u / 2)) for (let x = x0 + (k % 2 ? len * 0.5 : len); x < b - 0.08; x += len) if (x > a + 0.08) q.box(m, x - 0.009, x + 0.009, y, y + u, z, z + 0.004); }
});
/** sill of plaster with a drip of dark sheet metal */
export const ledge = (q: Part, m: Mat, lead: Mat, x: number, h: number, y: number, d = 0.13): void => { q.run([[x - h, 0], [x + h, 0]], [[0, y - 0.17], [d * 0.45, y - 0.14], [d * 0.8, y - 0.07], [d, y - 0.03]], m); q.box(lead, x - h - 0.02, x + h + 0.02, y - 0.03, y, -0.15, d + 0.03, true); };
/** spot on a thin arm that lights a front */
export const spot = (q: Part, x: number, y: number, out = 0.8, s = 1): void => { q.limb('metal#a5a7a8', [x, y, 0], [x + s * 0.25, y + 0.08, out], 0.018, 0.018, 5); q.box('metal#8c8f91', x + s * 0.25 - 0.13, x + s * 0.25 + 0.13, y - 0.16, y + 0.03, out - 0.08, out + 0.08, true); q.box('glow#ded8c6', x + s * 0.25 - 0.1, x + s * 0.25 + 0.1, y - 0.13, y, out - 0.085, out - 0.08); };
/** hood along a line of points: moulding in two steps with sheet metal on top */
export const crest = (q: Part, m: Mat, lead: Mat, p: Pt2[], d: number, t = 0.12): void => { const [a, b] = [p[0], p[p.length - 1]]; for (let i = 1; i < p.length; i++) { const [u, v] = [p[i - 1], p[i]], up = (o: Pt2, e: number): Pt2 => [o[0], o[1] + e]; q.prism(m, [u, v, up(v, t), up(u, t)], 0, d * 0.7); q.prism(m, [up(u, t), up(v, t), up(v, t + 0.07), up(u, t + 0.07)], 0, d); q.quad(lead, [u[0], u[1] + t + 0.075, d + 0.02], [v[0], v[1] + t + 0.075, d + 0.02], [v[0], v[1] + t + 0.1, 0], [u[0], u[1] + t + 0.1, 0]); } for (const [o, s] of [[a, -1], [b, 1]] as Array<[Pt2, number]>) { q.box(m, Math.min(o[0], o[0] + s * 0.03), Math.max(o[0], o[0] + s * 0.03), o[1], o[1] + t, 0, d * 0.7, true); q.box(m, Math.min(o[0], o[0] + s * 0.05), Math.max(o[0], o[0] + s * 0.05), o[1] + t, o[1] + t + 0.07, 0, d, true); } };
/** outlines of such hoods over a window: a wave, a flat top between two slants, a half circle on shoulders */
export const wave = (x: number, h: number, y: number, rise: number, n = 12): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const v = -1 + (2 * i) / n, a = Math.abs(v); return [x + v * h, y + (a > 0.8 ? 0 : rise * (0.5 + 0.5 * Math.cos((a / 0.8) * Math.PI)) ** 0.75)]; });
export const roofed = (x: number, h: number, y: number, rise: number): Pt2[] => [[x - h, y], [x - h * 0.72, y], [x - h * 0.5, y + rise], [x + h * 0.5, y + rise], [x + h * 0.72, y], [x + h, y]];
export const domed = (x: number, h: number, y: number, rise: number, n = 10): Pt2[] => [[x - h, y], ...Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = Math.PI - (Math.PI * i) / n; return [x + Math.cos(a) * h * 0.72, y + Math.sin(a) * rise]; }), [x + h, y]];
/** flat plaster frame round an opening */
export const frame = (q: Part, m: Mat, x: number, h: number, lo: number, hi: number, w: number, d = 0.04): void => { for (const s of [-1, 1]) q.box(m, x + s * (h + w / 2) - w / 2, x + s * (h + w / 2) + w / 2, lo, hi, 0, d); q.box(m, x - h - w, x + h + w, hi, hi + w, 0, d); };
/** sunken field: a thin rim round a field of another colour */
export const field = (q: Part, m: Mat, rim: Mat, x: number, h: number, y0: number, y1: number, z = 0): void => { q.box(m, x - h, x + h, y0, y1, z, z + 0.004); q.detail(0.03, () => { for (const [a, b, c, d] of [[x - h, x + h, y0, y0 + 0.03], [x - h, x + h, y1 - 0.03, y1], [x - h, x - h + 0.03, y0, y1], [x + h - 0.03, x + h, y0, y1]]) q.box(rim, a, b, c, d, z, z + 0.02); }); };

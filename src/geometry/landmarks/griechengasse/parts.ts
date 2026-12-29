import type { Pt2 } from '../../../types';
import type { Mat, Part, V3, Win } from '../../heroes/iconicKit';
import { spiral, strip } from '../../heroes/palaceKit';
import { hash } from '../palais-ephrussi/kit';

/** Things of the narrow lane: painted frames, kerb stones against carts, lanterns, ivy, the flying arches. */
export const PAINT = '#8d8984';
export const DUSK = '#615c5b';
export const FIR = '#24493d';
const WHITE = '#e9e6dd';

export interface Bay { x: number; w?: number; lo: number; hi: number; kind?: 'green' | 'iron' | 'white' | 'none'; m?: Mat; b?: number; sill?: boolean }
/** window in a painted frame; green: shop window of the inn in a fir-green case */
export function bay(p: Part, o: Bay): Win {
  const { x, w = 1.05, lo, hi, kind = 'white', m = PAINT, b = 0.2, sill = true } = o;
  const [l, r] = [x - w / 2, x + w / 2];
  p.box(m, l - b, l, lo - b * 0.6, hi + b, 0, 0.018); p.box(m, r, r + b, lo - b * 0.6, hi + b, 0, 0.018); p.box(m, l, r, hi, hi + b, 0, 0.018);
  if (sill) p.box(m, l - b - 0.05, r + b + 0.05, lo - 0.12, lo, 0, 0.13); else p.box(m, l, r, lo - b * 0.6, lo, 0, 0.018);
  if (kind === 'green') {
    p.pane({ x, w, lo, hi }, -0.03, FIR, 2, 3, 0.05); for (const [a, c, d, e] of [[l, l + 0.1, lo, hi], [r - 0.1, r, lo, hi], [l, r, hi - 0.12, hi], [l, r, lo, lo + 0.1]]) p.box(FIR, a, c, d, e, -0.03, 0.07);
  } else if (kind === 'iron') {
    p.pane({ x, w, lo, hi }, -0.24, '#3a3834', 2, 2, 0.05); p.detail(0.04, () => { const n = Math.round(w / 0.16); for (let i = 1; i < n; i++) p.box('#2a2825', l + (i * w) / n - 0.012, l + (i * w) / n + 0.012, lo, hi, -0.06, -0.035); for (const t of [0.25, 0.5, 0.75]) p.box('#2a2825', l, r, lo + (hi - lo) * t - 0.012, lo + (hi - lo) * t + 0.012, -0.035, -0.01); });
  } else if (kind === 'white') { p.pane({ x, w, lo, hi }, -0.12, WHITE, 2, 0, 0.07); p.box(WHITE, l, r, lo + (hi - lo) * 0.62, lo + (hi - lo) * 0.62 + 0.07, -0.12, -0.05); p.detail(0.04, () => p.box(WHITE, l, r, lo + (hi - lo) * 0.31, lo + (hi - lo) * 0.31 + 0.03, -0.12, -0.07)); }
  return { x, w, lo, hi };
}
/** painted band of dark stones with light joints */
export function band(p: Part, x0: number, x1: number, y: number, h = 0.3, m: Mat = DUSK): void {
  const n = Math.max(1, Math.round((x1 - x0) / 0.95));
  p.box('#c9b996', x0, x1, y, y + h, 0, 0.01);
  for (let i = 0; i < n; i++) p.box(m, x0 + (i * (x1 - x0)) / n + 0.012, x0 + ((i + 1) * (x1 - x0)) / n - 0.012, y + 0.01, y + h - 0.01, 0.01, 0.02);
}
/** painted corner stones */
export function corner(p: Part, x: number, s: 1 | -1, y0: number, y1: number, m: Mat = DUSK, a = 0.62, b = 0.4): void {
  for (let y = y0, i = 0; y < y1 - 0.1; y += 0.42, i++) { const w = i % 2 ? a : b; p.box(m, s > 0 ? x : x - w, s > 0 ? x + w : x, y, Math.min(y1, y + 0.4), 0, 0.02); }
}
/** kerb stone against cart wheels: worn, leaning on the wall */
export function kerb(p: Part, x: number, y: number, k: number): void {
  const h = 0.6 + 0.5 * hash(k, 1); const r = 0.13 + 0.07 * hash(k, 2); const m = ['#9c9280', '#8b8375', '#a89d89', '#7d766b'][Math.floor(hash(k, 3) * 4)];
  const n = 8;
  const row = (t: number): V3[] => { const f = t < 0.55 ? 1.35 - 0.62 * t : t < 0.66 ? 0.86 : 1.02 - 1.0 * ((t - 0.66) / 0.34) ** 3 * 0.7; return Array.from({ length: n }, (_, i): V3 => { const a = (i * Math.PI * 2) / n; const j = 1 + 0.16 * (hash(k * 9 + i, Math.round(t * 20)) - 0.5); return [x + Math.cos(a) * r * f * j, y - 0.35 + (h + 0.35) * t, 0.07 + Math.sin(a) * r * f * j * 1.05 + (1 - t) * 0.14]; }); };
  const ts = [0, 0.3, 0.55, 0.66, 0.8, 0.93, 1];
  p.curve(() => { for (let q = 0; q + 1 < ts.length; q++) { const [a, b] = [row(ts[q]), row(ts[q + 1])]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; p.quad(m, a[j], a[i], b[i], b[j], 0.95); } } });
  const top = row(1); for (let i = 1; i + 1 < n; i++) p.tri(m, top[0], top[i + 1], top[i]);
}
/** plinth of upright slabs, foot following the paving from ya to yb */
export function slabs(p: Part, x0: number, x1: number, ya: number, yb: number, h: number): void {
  const n = Math.max(1, Math.round((x1 - x0) / 0.7));
  for (let i = 0; i < n; i++) { const [a, b] = [x0 + (i * (x1 - x0)) / n, x0 + ((i + 1) * (x1 - x0)) / n]; const y = ya + ((yb - ya) * (i + 0.5)) / n; p.box(['#a59a86', '#988d7b', '#b0a48f', '#8c8373'][Math.floor(hash(i, x0) * 4)], a + 0.01, b - 0.01, y - 1.4, y + h * (0.8 + 0.35 * hash(i, 7)), 0, 0.05 + 0.05 * hash(i, 8)); }
}
/** street lantern on a curled bracket, fixed at (x, y) on the wall */
export function lantern(p: Part, x: number, y: number, out = 0.95): void {
  const I = '#1f4438';
  p.box(I, x - 0.03, x + 0.03, y - 0.42, y + 0.12, 0, 0.05); p.limb(I, [x, y, 0], [x, y, out], 0.028, 0.026, 6);
  p.on([x, 0], [x, -1], () => undefined);
  p.detail(0.05, () => { const o = spiral(0.32, -0.17, 0.15, 0.5, 1.5); for (let i = 0; i + 1 < o.length; i++) p.limb(I, [x, y + o[i][1], o[i][0]], [x, y + o[i + 1][1], o[i + 1][0]], 0.014, 0.014, 4); p.limb(I, [x, y - 0.4, 0.03], [x, y - 0.3, 0.3], 0.014, 0.014, 4); });
  p.lathe(I, [[0.03, y], [0.09, y + 0.08], [0.05, y + 0.16], [0.13, y + 0.24], [0.14, y + 0.28]], x, out, 10);
  p.lathe('lamp#ffd9a0', [[0.12, y + 0.28], [0.2, y + 0.72]], x, out, 8);
  p.lathe(I, [[0.26, y + 0.72], [0.27, y + 0.76], [0.12, y + 0.92], [0.13, y + 0.98], [0.05, y + 1.06], [0.02, y + 1.2]], x, out, 10);
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; p.limb(I, [x + Math.sin(a) * 0.13, y + 0.28, out + Math.cos(a) * 0.13], [x + Math.sin(a) * 0.21, y + 0.72, out + Math.cos(a) * 0.21], 0.012, 0.012, 4); }
}
/** ivy on a wall between two outlines */
export function ivy(p: Part, x0: number, x1: number, y0: (t: number) => number, y1: (t: number) => number, z: number, many = 60, both = false): void {
  const n = Math.round((x1 - x0) * many * 2.2);
  for (let i = 0; i < n; i++) {
    const t = hash(i, x0 + 3); const [a, b] = [y0(t), y1(t)]; if (b <= a) continue;
    const x = x0 + t * (x1 - x0); const y = a + (b - a) * hash(i, x1 + 5); const s = 0.08 + 0.07 * hash(i, 6); const g = ['#4f7a3a', '#5c8a43', '#3f6630', '#6c9a4e'][Math.floor(hash(i, 9) * 4)]; const d = z + 0.02 + 0.13 * hash(i, 4); const k = 0.07 * (hash(i, 2) - 0.5);
    p.quad(g, [x, y - s, d + 0.05], [x + s * 0.8, y, d + k], [x, y + s * 0.6, d - 0.02], [x - s * 0.8, y, d - k]); if (both) p.quad(g, [x, y - s, d - 0.05], [x - s * 0.8, y, d - k], [x, y + s * 0.6, d], [x + s * 0.8, y, d + k], 0.8);
  }
}
/** flying arch from a to b (points on the two walls), t thick, springing at y, crown `rise` higher */
export function flying(p: Part, a: Pt2, b: Pt2, t: number, y: number, rise: number, m: Mat): void {
  p.on(a, b, (q, l) => {
    const n = 14; const top = y + rise + 0.55;
    const at = (i: number): Pt2 => { const u = -1 + (2 * i) / n; return [l / 2 + (u * l) / 2, y + rise * Math.sqrt(Math.max(0, 1 - u * u))]; };
    for (let i = 0; i < n; i++) {
      const [u, v] = [at(i), at(i + 1)];
      q.quad(m, [u[0], u[1], t / 2], [v[0], v[1], t / 2], [v[0], top, t / 2], [u[0], top, t / 2]); q.quad(m, [v[0], v[1], -t / 2], [u[0], u[1], -t / 2], [u[0], top, -t / 2], [v[0], top, -t / 2]);
      q.quad(m, [u[0], u[1], -t / 2], [v[0], v[1], -t / 2], [v[0], v[1], t / 2], [u[0], u[1], t / 2], 0.75);
    }
    q.box('#77706a', -0.05, l + 0.05, top, top + 0.09, -t / 2 - 0.09, t / 2 + 0.09, true);
    q.detail(0.1, () => { for (let x = 0; x < l; x += 0.24) q.box(['#6d635a', '#7f746a', '#5f5751'][Math.round(hash(x, 3) * 2)], x, Math.min(l, x + 0.225), top + 0.09, top + 0.15, -t / 2 - 0.06, t / 2 + 0.06, true); });
  });
}
/** enamel plate with lines of writing, real words on the first lines */
export function plate(p: Part, x: number, y: number, w: number, h: number, lines: Array<[string, number]>, rows = 0): void {
  p.box('#5a6067', x - w / 2 - 0.025, x + w / 2 + 0.025, y - h / 2 - 0.025, y + h / 2 + 0.025, 0, 0.025); p.box('#e7e9e6', x - w / 2, x + w / 2, y - h / 2, y + h / 2, 0.025, 0.035);
  let at = y + h / 2 - 0.05; for (const [s, k] of lines) { at -= k; p.text('#2b2d30', s, x, at, k, 0.036, 0.003, 5.8); at -= k * 0.45; }
  p.detail(0.03, () => { for (let i = 0; i < rows; i++) { at -= 0.055; let u = x - w * (0.44 - 0.03 * hash(i, 1)); while (u < x + w * 0.4) { const c = 0.05 + 0.13 * hash(u, i); p.flat('#3b3d40', u, u + c, at, at + 0.035, 0.0365); u += c + 0.03; } at -= 0.035; } });
}
export const scrollLine = (p: Part, m: Mat, o: Pt2[], w: number, z: number): void => strip(p, m, o, o.map(() => w), z, 0.02);

import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { shrub } from '../../heroes/palaceKit';
import { rosette } from '../../heroes/ringOrnament';
import { stamp } from '../palais-ephrussi/kit';
import { badge, console_, crowned, drop, grooves, ringRail, sash, script, sillOf } from '../sonder/corner';
import { cutWall } from '../sonder/kit';

/** Fronts of Dr.-Karl-Lueger-Platz 6; heights in metres over the street. */
export const WALL = '#eae8e0';
export const STONE = '#f0eee7';
const LINE = '#b5b2a8';
export const VERDIGRIS = '#a9bfae';
export const ZINC = 'metal#b7bfbc';
const F1: Pt2 = [7.3, 9.6]; const F2: Pt2 = [12.0, 14.4]; const F3: Pt2 = [16.9, 19.05]; const F4: Pt2 = [21.4, 23.6];
export const CORNICE: Pt2[] = [[0, 25.75], [0.12, 25.8], [0.2, 26.0], [0.28, 26.05], [0.75, 26.35], [0.95, 26.42], [0.98, 26.62], [1.08, 26.72], [1.1, 26.88], [0, 27.0]];

type Spot = { x: number; w?: number };
const at = (s: Spot[], [lo, hi]: Pt2, w0: number, low?: number): Win[] => s.map(({ x, w = w0 }) => ({ x, w, lo: low ?? lo, hi }));
const f1cap = (p: Part, x: number, w: number): void => stamp(p, `f1cap${w}`, x, 9.72, 0, (q) => { q.box(STONE, -w / 2 - 0.1, w / 2 + 0.1, 0, 0.13, 0, 0.1); q.detail(0.05, () => { for (const s of [-1, 1]) { q.ball(STONE, [s * w * 0.42, 0.24, 0.05], [0.13, 0.12, 0.09], 6); q.limb(STONE, [s * w * 0.42, 0.28, 0.06], [0, 0.33, 0.06], 0.05, 0.05, 5); } q.box(STONE, -0.1, 0.1, 0.1, 0.42, 0, 0.12); }); });

/** plain axes: rusticated first floor, gabled and round hoods, garlands above */
export function axes(p: Part, x0: number, x1: number, xs: Spot[], o: { hoods?: boolean; skip?: boolean } = {}): void {
  const { hoods = true } = o;
  const [a, b, c, d] = [at(xs, F1, 1.15), at(xs, F2, 1.15), at(xs, F3, 1.15), at(xs, F4, 1.15)];
  cutWall(p, WALL, x0, x1, 5.6, 27.0, [...a, ...b, ...c, ...d], 0.24);
  grooves(p, LINE, x0, x1, 6.0, 10.4, 0.63, a);
  for (const w of [...a, ...b, ...c, ...d]) { sash(p, w); p.surround(STONE, w, 0, 0.13, 0.07, 0.02); }
  for (const w of a) { f1cap(p, w.x, w.w); sillOf(p, STONE, w.x, w.w, w.lo); }
  for (const w of b) { sillOf(p, STONE, w.x, w.w, w.lo, 0.42); if (hoods) crowned(p, STONE, w.x, w.w / 2 + 0.28, 15.15, 1); }
  for (const w of c) { sillOf(p, STONE, w.x, w.w, w.lo); if (hoods) crowned(p, STONE, w.x, w.w / 2 + 0.22, 19.5, 2); for (const s of [-1, 1]) p.box(STONE, w.x + s * (w.w / 2 + 0.42) - 0.24, w.x + s * (w.w / 2 + 0.42) + 0.24, 16.35, 17.1, 0, 0.05); }
  for (const w of d) { sillOf(p, STONE, w.x, w.w, w.lo); for (const s of [-1, 1]) drop(p, STONE, w.x + s * (w.w / 2 + 0.2), 23.95, 0.75, 0.18); p.box(STONE, w.x - w.w / 2 - 0.3, w.x + w.w / 2 + 0.3, 23.78, 23.9, 0, 0.12); p.box(STONE, w.x - w.w / 2 - 0.1, w.x + w.w / 2 + 0.1, 23.9, 24.1, 0, 0.09); }
  members(p, x0, x1);
  // piers between the pairs: badge, grooves, long drop
  for (let i = 0; i + 1 < xs.length; i++) { const m = (xs[i].x + xs[i + 1].x) / 2; if (xs[i + 1].x - xs[i].x > 2.2) pier(p, m); }
}
export function pier(p: Part, x: number): void { badge(p, STONE, x, 19.6); drop(p, STONE, x, 25.0, 1.25, 0.26); for (const s of [-1, 1]) p.box(STONE, x + s * 0.34 - 0.03, x + s * 0.34 + 0.03, 20.95, 24.6, 0, 0.03); p.box(STONE, x - 0.28, x + 0.28, 20.95, 21.1, 0, 0.07); }
/** ledges, frieze and the teeth of the cornice */
export function members(p: Part, x0: number, x1: number, top = true): void {
  p.run([[x0, 0], [x1, 0]], [[0, 10.65], [0.1, 10.7], [0.14, 10.85], [0.28, 10.95], [0.28, 11.1], [0, 11.18]], STONE);
  p.run([[x0, 0], [x1, 0]], [[0, 20.35], [0.08, 20.4], [0.12, 20.55], [0.26, 20.66], [0.26, 20.8], [0, 20.88]], STONE);
  p.run([[x0, 0], [x1, 0]], [[0, 5.55], [0.08, 5.6], [0.12, 5.75], [0, 5.8]], STONE);
  const n = Math.max(1, Math.round((x1 - x0) / 1.25));
  p.detail(0.06, () => { for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / n; p.box(STONE, x - 0.09, x + 0.09, 10.5, 10.66, 0, 0.1); if (top) stamp(p, 'frieze', x, 25.05, 0, (q) => { q.arc(LINE, 0, 0, 0.1, 0.16, 0, 0.05, 0, Math.PI * 2, 10); for (const s of [-1, 1]) { q.limb(STONE, [s * 0.18, 0.05, 0.02], [s * 0.45, -0.02, 0.02], 0.05, 0.03, 4); q.ball(STONE, [s * 0.46, 0.02, 0.02], 0.06, 5); } }); } });
  if (!top) return;
  p.box(STONE, x0, x1, 24.45, 24.55, 0, 0.06);
  const k = Math.max(1, Math.round((x1 - x0) / 0.62)); for (let i = 0; i < k; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / k; p.box(STONE, x - 0.14, x + 0.14, 26.05, 26.33, 0.15, 0.72); }
}
/** turned stone post of the balconies */
export const pillar = (p: Part, x: number, y: number, z: number, h = 1.55, r = 0.3): void => p.lathe(STONE, ([[1.1, 0], [1.1, 0.06], [0.9, 0.09], [0.95, 0.3], [0.88, 0.62], [1.12, 0.66], [1.12, 0.7], [0.9, 0.74], [0.9, 0.82], [1.1, 0.85], [0.75, 0.93], [0.4, 0.97], [0, 1]] as Pt2[]).map(([a, b]): Pt2 => [a * r, y + b * h]), x, z, 14);
const lines = (a: number, b: number, n: number): number[] => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** square's middle: bay window through three floors between loggias, terrace before the round gable */
export function middle(p: Part, c: number): void {
  const D = 0.95; const B = 2.72; const E = 5.35;
  const f1: Win[] = [-3.9, -1.45, 0, 1.45, 3.9].map((k) => ({ x: c + k, w: Math.abs(k) === 1.45 ? 0.8 : 1.15, lo: F1[0], hi: F1[1] }));
  const doors: Win[] = [-3.95, 3.95].flatMap((k) => [{ x: c + k, w: 1.15, lo: 11.2, hi: 14.3 }, { x: c + k, w: 1.15, lo: 16.35, hi: 19.0 }, { x: c + k, w: 1.05, lo: F4[0], hi: F4[1] }]);
  cutWall(p, WALL, c - E - 0.4, c + E + 0.4, 5.6, 26.4, [...f1, ...doors], 0.24);
  grooves(p, LINE, c - E - 0.4, c + E + 0.4, 6.0, 10.4, 0.63, f1);
  for (const w of [...f1, ...doors]) { sash(p, w); p.surround(STONE, w, 0, 0.12, 0.06, 0.02); }
  for (const w of f1) { f1cap(p, w.x, w.w); sillOf(p, STONE, w.x, w.w, w.lo); }
  members(p, c - E - 0.4, c + E + 0.4, false);
  for (const s of [-1, 1]) { sillOf(p, STONE, c + s * 3.95, 1.05, F4[0]); badge(p, STONE, c + s * 3.95, 19.75, 0.9, 0.5); }
  // bay
  const row = (lo: number, hi: number): Win[] => [-1.55, 0, 1.55].map((k) => ({ x: c + k, w: k ? 0.92 : 1.12, lo, hi }));
  const [b2, b3, b4] = [row(12.1, 14.4), row(17.0, 19.1), row(21.6, 23.7)];
  p.on([0, D], [1, D], (q) => {
    cutWall(q, WALL, c - B, c + B, 11.0, 25.3, [...b2, ...b3, ...b4], 0.24);
    for (const w of [...b2, ...b3, ...b4]) { sash(q, w); q.surround(STONE, w, 0, 0.12, 0.06, 0.02); }
    crowned(q, STONE, c, 0.85, 15.1, 1, { face: true }); crowned(q, STONE, c, 0.8, 19.55, 2);
    for (const [y, h] of [[12.1, 0.42], [17.0, 0], [21.6, 0]]) { q.box(STONE, c - 2.25, c + 2.25, y - 0.14, y, 0, 0.2); if (h) for (const w of b2) q.box(STONE, w.x - 0.45, w.x + 0.45, y - 0.55, y - 0.14, 0, 0.06); }
    for (const s of [-1, 1]) for (const y of [15.3, 19.6, 24.2]) drop(q, STONE, c + s * 2.42, y, 0.95, 0.2);
    for (const s of [-1, 1]) for (const y of [19.95, 24.75]) badge(q, STONE, c + s * 1.55, y, 0.8, 0.36);
    q.box(STONE, c - B, c + B, 23.85, 23.97, 0, 0.1);
  });
  const side: Pt2[] = [[c - B, 0], [c - B, D], [c + B, D], [c + B, 0]];
  for (const s of [0, 2]) p.on(side[s], side[s + 1], (q, l) => q.flat(WALL, 0, l, 11.0, 25.3, 0));
  p.run(side, [[0, 15.95], [0.1, 16.0], [0.2, 16.12], [0.2, 16.25], [0, 16.3]], STONE); p.run(side, [[0, 20.35], [0.08, 20.4], [0.12, 20.55], [0.26, 20.66], [0.26, 20.8], [0, 20.88]], STONE); p.run(side, [[0, 24.95], [0.15, 25.0], [0.35, 25.2], [0.38, 25.38], [0, 25.45]], STONE);
  p.box(STONE, c - B, c + B, 25.3, 25.45, 0, D);
  // loggia floors on scrolls, posts and pale green rails
  for (const [y, d, n] of [[11.15, 1.2, 4], [16.25, 1.15, 0]]) {
    p.run([[c - E, 0], [c - E, d - 0.1], [c + E, d - 0.1], [c + E, 0]], [[-0.1, y - 0.42], [0, y - 0.36], [0.06, y - 0.2], [0.14, y - 0.14], [0.14, y], [-0.2, y + 0.02]], STONE); p.box(STONE, c - E, c + E, y - 0.4, y - 0.02, 0, d - 0.12, true);
    if (n) for (const k of [-4.9, -2.9, 2.9, 4.9]) console_(p, STONE, c + k, y - 2.0, y - 0.4, 0.95); else for (const s of [-1, 1]) console_(p, STONE, c + s * 4.95, y - 1.35, y - 0.4, 0.95, 0.42);
    for (const s of [-1, 1]) { pillar(p, c + s * (E - 0.32), y, d - 0.36, 1.45, 0.29); ringRail(p, VERDIGRIS, s > 0 ? c + B : c - E + 0.6, s > 0 ? c + E - 0.6 : c - B, y, 0.95, d - 0.36); p.on(s > 0 ? [c + E - 0.1, d - 0.6] : [c - E + 0.1, 0], s > 0 ? [c + E - 0.1, 0] : [c - E + 0.1, d - 0.6], (q, l) => ringRail(q, VERDIGRIS, 0, l, y, 0.95, 0)); }
  }
  for (const k of [-2.4, -0.85, 0.85, 2.4]) pillar(p, c + k, 25.45, D - 0.3, Math.abs(k) > 1 ? 1.7 : 1.3, 0.3); for (const [a, b] of [[-2.1, -1.1], [-0.55, 0.55], [1.1, 2.1]]) ringRail(p, VERDIGRIS, c + a, c + b, 25.45, 0.8, D - 0.3);
}
/** round gable over the cornice: three arched lights, coffered soffit; returns nothing below y0 */
export function gable(p: Part, c: number, a: number, b: number, y0 = 26.4): void {
  const n = 30; const deep = 1.35;
  const pt = (i: number, k: number): Pt2 => { const t = Math.PI * (1 - i / n); return [c + Math.cos(t) * a * k, y0 + Math.sin(t) * (b * k)]; };
  const wins: Win[] = [-1.4, 0, 1.4].map((k) => ({ x: c + k, w: k ? 0.95 : 1.15, lo: y0 + 0.55, hi: y0 + (k ? 2.35 : 2.6) }));
  // tympanum in upright strips round the lights
  const y = (x: number): number => y0 + b * 0.98 * Math.sqrt(Math.max(0, 1 - ((x - c) / (a * 0.98)) ** 2));
  const xs = [...Array.from({ length: 33 }, (_, i) => c - a * 0.98 + (i * a * 1.96) / 32), ...wins.flatMap((w) => [w.x - w.w / 2, w.x + w.w / 2])].sort((u, v) => u - v);
  for (let i = 0; i + 1 < xs.length; i++) {
    const [u, v] = [xs[i], xs[i + 1]]; if (v - u < 1e-3) continue; const w = wins.find((k) => u >= k.x - k.w / 2 - 1e-3 && v <= k.x + k.w / 2 + 1e-3);
    const col = (p0: number, q0: number, p1: number, q1: number): void => p.quad(WALL, [u, p0, 0], [v, q0, 0], [v, q1, 0], [u, p1, 0]);
    if (w) { col(y0, y0, w.lo, w.lo); col(w.hi, w.hi, y(u), y(v)); } else col(y0, y0, y(u), y(v));
  }
  for (const w of wins) { sash(p, w, -0.2); p.surround(STONE, w, 0, 0.12, 0.08, 0.02); }
  p.box(STONE, c - 2.3, c + 2.3, y0 + 2.75, y0 + 2.9, 0, 0.16); p.detail(0.06, () => { for (const s of [-1, 1]) badge(p, STONE, c + s * 2.45, y0 + 1.6, 0.6, 1.0); });
  // arched cornice: soffit with coffers, front, zinc back
  for (let i = 0; i < n; i++) {
    const [r0, r1, r2] = [0.86, 0.95, 1.0]; const q = (k: number, z: number, j: number): V3 => [...pt(i + j, k), z] as V3;
    p.quad(STONE, q(r0, 0, 0), q(r0, 0, 1), q(r0, 0.15, 1), q(r0, 0.15, 0), 0.8); p.quad(STONE, q(r0, 0.15, 0), q(r0, 0.15, 1), q(r1, 0.75, 1), q(r1, 0.75, 0), 0.85);
    p.quad(STONE, q(r1, 0.75, 0), q(r1, 0.75, 1), q(r2, 0.8, 1), q(r2, 0.8, 0)); p.quad(STONE, q(r2, 0.8, 0), q(r2, 0.8, 1), q(1.03, 1.0, 1), q(1.03, 1.0, 0)); p.quad(ZINC, q(1.03, 1.0, 0), q(1.03, 1.0, 1), q(1.05, -deep, 1), q(1.05, -deep, 0));
    if (i % 2 && i > 1 && i < n - 2) { const t = Math.PI * (1 - (i + 0.5) / n); const [x, v] = [c + Math.cos(t) * a * 0.93, y0 + Math.sin(t) * b * 0.93]; p.box(STONE, x - 0.13, x + 0.13, v - 0.16, v + 0.1, 0.1, 0.66); }
  }
  // back of the gable against the roof
  for (let i = 0; i + 1 < 33; i++) { const [u, v] = [c - a * 0.98 + (i * a * 1.96) / 32, c - a * 0.98 + ((i + 1) * a * 1.96) / 32]; p.quad(ZINC, [v, y0, -deep], [u, y0, -deep], [u, y(u), -deep], [v, y(v), -deep]); }
}
/** parapet over the cornice with round flowers */
export function attic(p: Part, x0: number, x1: number, flowers: number[]): void {
  p.box(STONE, x0, x1, 26.95, 27.6, -0.35, 0.05, true); p.box(STONE, x0, x1, 27.6, 27.72, -0.42, 0.14, true);
  for (const x of flowers) stamp(p, 'flower', x, 27.55, 0.05, (q) => { q.arc(STONE, 0, 0, 0.005, 0.42, -0.35, 0.05, 0, Math.PI * 2, 18); q.detail(0.05, () => { rosette(q, STONE, 0, 0, 0.05, 0.36); for (const s of [-1, 1]) q.limb(STONE, [s * 0.45, -0.15, 0.02], [s * 1.1, -0.35, 0.02], 0.1, 0.03, 6); }); });
}
/** narrow tower-like bay through two floors with a balcony on top, on the Ring */
export function towerBay(p: Part, c: number): void {
  const D = 0.85; const B = 1.55;
  const [f1, f4]: Win[][] = [[{ x: c, w: 1.15, lo: F1[0], hi: F1[1] }], [{ x: c, w: 1.1, lo: 20.95, hi: F4[1] }]];
  cutWall(p, WALL, c - 2.0, c + 2.0, 5.6, 27.0, [...f1, ...f4], 0.24); grooves(p, LINE, c - 2, c + 2, 6.0, 10.4, 0.63, f1); members(p, c - 2, c + 2);
  for (const w of [...f1, ...f4]) { sash(p, w); p.surround(STONE, w, 0, 0.12, 0.06, 0.02); } f1cap(p, c, 1.15); sillOf(p, STONE, c, 1.15, F1[0]);
  for (const s of [-1, 1]) { console_(p, STONE, c + s * 1.2, 9.2, 10.75, 0.8); drop(p, STONE, c + s * 0.8, 23.95, 0.75, 0.18); }
  const side: Pt2[] = [[c - B, 0], [c - B, D], [c + B, D], [c + B, 0]];
  p.on([0, D], [1, D], (q) => {
    const w2: Win = { x: c, w: 1.35, lo: 12.0, hi: 14.4 }; const w3: Win = { x: c, w: 1.35, lo: 17.0, hi: 19.1 };
    cutWall(q, WALL, c - B, c + B, 10.9, 20.9, [w2, w3], 0.24); for (const w of [w2, w3]) { sash(q, w); q.surround(STONE, w, 0, 0.12, 0.06, 0.02); sillOf(q, STONE, c, 1.35, w.lo, w.lo < 13 ? 0.42 : 0); }
    crowned(q, STONE, c, 0.98, 15.15, 1, { face: true }); crowned(q, STONE, c, 0.9, 19.45, 2); for (const s of [-1, 1]) for (const y of [15.4, 19.9]) drop(q, STONE, c + s * 1.25, y, 1.1, 0.2);
  });
  for (const s of [0, 2]) p.on(side[s], side[s + 1], (q, l) => q.wall(WALL, 0, l, 10.9, 20.9, [], 0, 0));
  p.run(side, [[0, 10.65], [0.1, 10.7], [0.28, 10.95], [0.28, 11.1], [0, 11.18]], STONE); p.box(STONE, c - B, c + B, 10.7, 10.95, 0, D, true);
  p.run(side, [[0, 20.45], [0.1, 20.5], [0.24, 20.66], [0.24, 20.8], [0, 20.9]], STONE); p.box(STONE, c - B, c + B, 20.8, 20.92, 0, D);
  for (const s of [-1, 1]) pillar(p, c + s * (B - 0.24), 20.92, D - 0.24, 1.5, 0.28); ringRail(p, VERDIGRIS, c - B + 0.45, c + B - 0.45, 20.92, 0.95, D - 0.2);
}
/** ground floor of the café: broad windows in white frames between banded piers, wall lamps, awning */
export function shop(p: Part, x0: number, x1: number, wins: Spot[], o: { awning?: Array<[number, number]>; extra?: Win[]; frame?: Mat; hedge?: boolean } = {}): void {
  const { extra = [], frame = '#f0eee8' } = o;
  const w = wins.map(({ x, w: b = 2.4 }): Win => ({ x, w: b, lo: 0.75, hi: 5.0 }));
  cutWall(p, WALL, x0, x1, -0.4, 5.6, [...w, ...extra], 0.32); grooves(p, LINE, x0, x1, 0.75, 5.0, 0.6, [...w, ...extra], 0.02);
  for (const v of w) {
    p.pane({ ...v, lo: 3.35 }, -0.26, frame, v.w > 1.6 ? 3 : 1, 0, 0.12); p.pane({ ...v, hi: 3.2 }, -0.26, frame, v.w > 1.6 ? 2 : 1, 0, 0.1); p.box(frame, v.x - v.w / 2, v.x + v.w / 2, 3.15, 3.4, -0.26, -0.08);
    p.box('#e9e6de', v.x - v.w / 2 + 0.08, v.x + v.w / 2 - 0.08, 0.8, 1.75, -0.25, -0.235); p.box(STONE, v.x - v.w / 2 - 0.05, v.x + v.w / 2 + 0.05, 0.62, 0.75, -0.2, 0.1);
  }
  // pairs of white globes on the piers
  for (let i = 0; i + 1 < w.length; i++) { const m = (w[i].x + w[i].w / 2 + w[i + 1].x - w[i + 1].w / 2) / 2; if (w[i + 1].x - w[i + 1].w / 2 - w[i].x - w[i].w / 2 < 0.6) continue; stamp(p, 'globes', m, 2.95, 0, (q) => { q.box('#d8d5cc', -0.07, 0.07, -0.2, 0.3, 0, 0.08); for (const s of [-1, 1]) { q.limb('#e4e1d8', [0, 0.25, 0.08], [s * 0.26, 0.3, 0.22], 0.02, 0.02, 5); q.limb('#e4e1d8', [s * 0.26, 0.3, 0.22], [s * 0.28, 0.08, 0.24], 0.02, 0.02, 5); q.ball('lamp#fff3d8', [s * 0.28, -0.06, 0.24], 0.14, 10); } }); }
  for (const [a, b] of o.awning ?? []) {
    const [y0, y1, z0, z1] = [5.45, 3.35, 0.12, 2.6]; const m = '#efede6';
    p.quad(p.canvas(m), [a, y1, z1], [b, y1, z1], [b, y0, z0], [a, y0, z0]); p.quad(p.canvas(m), [b, y1, z1], [a, y1, z1], [a, y0, z0], [b, y0, z0], 0.7); p.box(p.canvas(m), a, b, y1 - 0.28, y1, z1 - 0.02, z1, true); p.box('#c9c6bd', a, b, y0, y0 + 0.14, 0, 0.22);
    for (const x of lines(a + 0.3, b - 0.3, Math.max(1, Math.round((b - a) / 3)))) p.limb('#8fa396', [x, 3.0, 0.05], [x, y1 + 0.05, z1 - 0.15], 0.025, 0.025, 5);
  }
  if (o.hedge) for (let x = x0 + 0.5; x < x1 - 0.5; x += 1.15) { p.box('#e7e4db', x, x + 1.05, 0.2, 0.5, 2.75, 3.15, true); shrub(p, '#3f5a35', [x + 0.3, 0.72, 2.95], [0.32, 0.3, 0.22]); shrub(p, '#4a6840', [x + 0.75, 0.74, 2.95], [0.32, 0.32, 0.22]); }
}
/** round corner through all floors; `door`: entrance of the café */
export function corner(p: Part, h: number, door: boolean): void {
  const side = (w: number, k: number, lo: number, hi: number): Win[] => [-1, 1].map((s) => ({ x: s * k, w, lo, hi }));
  const f0: Win[] = [{ x: 0, w: 1.35, lo: door ? 0.25 : 0.75, hi: 5.0 }, ...side(1.05, 1.62, 0.75, 5.0)];
  const f1: Win[] = [{ x: 0, w: 1.2, lo: F1[0], hi: F1[1] }, ...side(0.75, 2.05, F1[0], F1[1])];
  const f2: Win[] = [{ x: 0, w: 1.35, lo: 11.25, hi: F2[1] }, ...side(0.62, 1.38, ...F2), ...side(0.62, 2.2, ...F2)];
  const f3: Win[] = [{ x: 0, w: 1.35, lo: F3[0], hi: F3[1] }, ...side(0.62, 1.38, ...F3), ...side(0.62, 2.2, ...F3)];
  const f4: Win[] = [{ x: 0, w: 1.2, lo: 21.0, hi: F4[1] }, ...side(0.75, 2.05, ...F4)];
  cutWall(p, WALL, -h, h, -0.4, 27.0, [...f0, ...f1, ...f2, ...f3, ...f4], 0.24); grooves(p, LINE, -h, h, 6.0, 10.4, 0.63, f1);
  for (const w of [...f1, ...f2, ...f3, ...f4]) { sash(p, w); p.surround(STONE, w, 0, 0.1, 0.06, 0.02); }
  for (const w of f0) { p.pane({ ...w, lo: 3.45 }, -0.2, '#f0eee8', 1, 0, 0.12); p.pane({ ...w, hi: 3.3 }, -0.2, '#f0eee8', 1, 0, 0.14); p.box('#f0eee8', w.x - w.w / 2, w.x + w.w / 2, 3.25, 3.5, -0.2, -0.04); if (w.x || !door) p.box('#e9e6de', w.x - w.w / 2, w.x + w.w / 2, 0.75, 1.75, -0.19, -0.16); }
  for (const s of [-1, 1]) { p.box(STONE, s * 0.88 - 0.17, s * 0.88 + 0.17, 0.2, 4.6, 0, 0.12); p.box(STONE, s * 0.88 - 0.23, s * 0.88 + 0.23, 4.6, 5.15, 0, 0.2); p.box(STONE, s * 2.35 - 0.12, s * 2.35 + 0.12, 0.2, 5.0, 0, 0.06); }
  for (const w of f1) f1cap(p, w.x, w.w); members(p, -h, h);
  crowned(p, STONE, 0, 0.98, 15.15, 1, { face: true }); crowned(p, STONE, 0, 0.88, 19.45, 2); for (const w of [...f2, ...f3]) if (w.x) p.box(STONE, w.x - 0.36, w.x + 0.36, w.hi + 0.14, w.hi + 0.3, 0, 0.1);
  for (const s of [-1, 1]) { for (const x of [1.0, 1.79, 2.6]) { drop(p, STONE, s * x, 14.3, 0.9, 0.14); drop(p, STONE, s * x, 19.1, 0.8, 0.14); } drop(p, STONE, s * 1.1, 25.1, 1.7, 0.28); drop(p, STONE, s * 2.62, 25.0, 1.2, 0.2); badge(p, STONE, s * 1.8, 15.4, 0.9, 0.5); }
  for (const s of [-1, 1]) for (const k of [0.62, 1.0]) p.box(STONE, s * k - 0.07, s * k + 0.07, 14.55, 15.05, 0, 0.12);
  // round balcony of the second floor on scrolls, small one on the fourth
  p.run([[-h + 0.1, 0], [-h + 0.35, 0.9], [h - 0.35, 0.9], [h - 0.1, 0]], [[0, 10.5], [0.05, 10.62], [0.22, 10.8], [0.26, 11.0], [0.26, 11.14], [-0.4, 11.16]], STONE); p.box(STONE, -h + 0.35, h - 0.35, 10.55, 11.1, 0, 0.9, true);
  for (const x of [-2.0, -0.72, 0.72, 2.0]) console_(p, STONE, x, 9.0, 10.6, 0.82, 0.34);
  for (const x of [-2.35, -0.8, 0.8, 2.35]) p.box(STONE, x - 0.16, x + 0.16, 11.15, 12.1, 0.72, 0.98, true); for (const [a, b] of [[-2.2, -0.95], [-0.65, 0.65], [0.95, 2.2]]) ringRail(p, VERDIGRIS, a, b, 11.15, 0.85, 0.86); p.box(STONE, -2.52, 2.52, 12.0, 12.14, 0.68, 1.02, true);
  p.box(STONE, -1.0, 1.0, 20.75, 20.95, 0, 0.5); for (const x of [-0.85, 0, 0.85]) p.box(STONE, x - 0.1, x + 0.1, 20.95, 21.75, 0.32, 0.5, true); p.box(STONE, -1.0, 1.0, 21.7, 21.8, 0.28, 0.54, true); for (const s of [-1, 1]) p.box(STONE, s * 0.43 - 0.3, s * 0.43 + 0.3, 21.0, 21.65, 0.38, 0.42, true);
  p.run([[-h, 0], [h, 0]], CORNICE, STONE); attic(p, -h, h, [-1.3, 1.3]);
}
/** bell-shaped zinc dome with oval lights, a colonnade and a second small dome */
export function dome(p: Part, c: Pt2, r: number, y: number): void {
  const k = r / 3.4; const q = new Part();
  const line: Pt2[] = [[3.4, 0], [3.4, 0.35], [3.25, 0.5], [3.42, 1.0], [3.3, 1.7], [2.95, 2.4], [2.4, 3.0], [1.9, 3.45], [1.55, 3.9], [1.32, 4.4], [1.2, 4.7]];
  q.lathe('metal#8f9b9a', [[3.55, -0.1], [3.55, 0.05], [3.4, 0.1], [3.4, 0.4], [3.58, 0.45], [3.58, 0.55], [3.25, 0.6]], 0, 0, 40); q.curve(() => q.lathe(ZINC, line.slice(2), 0, 0, 40));
  q.lathe('#39464a', [[0.95, 4.7], [0.95, 5.5]], 0, 0, 16); q.lathe(ZINC, [[1.2, 4.68], [1.35, 4.72], [1.35, 4.85], [1.0, 4.9]], 0, 0, 24); q.lathe(ZINC, [[1.2, 5.4], [1.42, 5.5], [1.42, 5.65], [1.25, 5.72], [1.2, 6.05], [0.95, 6.5], [0.5, 6.85], [0.28, 7.05], [0.36, 7.2], [0.2, 7.35], [0.16, 7.75], [0.3, 7.85], [0.26, 8.1], [0.02, 8.3]], 0, 0, 24);
  for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; q.limb(ZINC, [Math.sin(a) * 1.15, 4.85, Math.cos(a) * 1.15], [Math.sin(a) * 1.15, 5.42, Math.cos(a) * 1.15], 0.075, 0.075, 6); }
  for (let i = 0; i < 28; i++) { const a = (i * Math.PI) / 14; q.detail(0.05, () => { for (let j = 3; j + 1 < line.length; j++) q.limb('metal#97a2a1', [Math.sin(a) * line[j][0], line[j][1], Math.cos(a) * line[j][0]], [Math.sin(a) * line[j + 1][0], line[j + 1][1], Math.cos(a) * line[j + 1][0]], 0.03, 0.03, 4); q.box(ZINC, -0.001, 0.001, 0, 0.001, 0, 0.001); q.ball('metal#8f9b9a', [Math.sin(a) * 3.5, 0.25, Math.cos(a) * 3.5], [0.12, 0.14, 0.12], 5); }); }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4; const f = new Part(); const e = (u: number, v: number): Pt2[] => Array.from({ length: 20 }, (_, j) => [Math.cos((j * Math.PI) / 10) * u, Math.sin((j * Math.PI) / 10) * v]);
    const ring = (o: Pt2[], w: Pt2[], z0: number, z1: number, m: Mat): void => o.forEach((g, j) => { const n = (j + 1) % 20; f.quad(m, [...o[n], z1], [...w[n], z1], [...w[j], z1], [...g, z1]); f.quad(m, [...w[j], z0], [...w[n], z0], [...w[n], z1], [...w[j], z1], 0.85); });
    ring(e(0.4, 0.56), e(0.52, 0.7), -0.4, 0.16, 'metal#8f9b9a'); const g = e(0.4, 0.56); for (let j = 1; j + 1 < 20; j++) f.tri('#2f3d4e', [...g[0], 0.05], [...g[j], 0.05], [...g[j + 1], 0.05]);
    const t = new Part(); t.add(f, 0, 0, 0); q.add(f, Math.sin(a) * 3.28, 1.5, Math.cos(a) * 3.28, a);
    const d = new Part(); d.arc('metal#8f9b9a', 0, 0, 0.3, 0.44, -0.5, 0.25, 0, Math.PI, 10); d.arc('#36444a', 0, 0, 0.005, 0.3, -0.1, 0.1, 0, Math.PI, 10); q.add(d, Math.sin(a + 0.39) * 1.95, 3.35, Math.cos(a + 0.39) * 1.95, a + 0.39);
  }
  p.add(q, c[0], y, c[1], 0.2, k);
}
/** neon handwriting: Café over Prückel */
export function neon(p: Part, z: number): void {
  const m = 'glow#f4f2ea';
  const arc = (x: number, y: number, r: number, a0: number, a1: number, k = 1): Pt2[] => Array.from({ length: 9 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 8; return [x + Math.cos(a) * r * k, y + Math.sin(a) * r]; });
  const cafe: Pt2[][] = [arc(0.4, 0.5, 0.45, 0.9, 5.5, 0.7), arc(0.95, 0.25, 0.22, 0, 6.28, 0.8), [[1.14, 0.45], [1.14, 0.1], [1.25, 0.05]], [[1.3, -0.35], [1.45, 0.5], [1.58, 0.95], [1.48, 0.8], [1.42, 0.0]], [[1.35, 0.4], [1.65, 0.45]], [[1.72, 0.22], [1.98, 0.28], ...arc(1.84, 0.25, 0.2, 0.5, 5.6, 0.75)], [[1.86, 0.6], [2.0, 0.8]]];
  const name: Pt2[][] = [[[0.15, -0.2], [0.35, 0.95]], arc(0.42, 0.72, 0.28, 2.6, -1.9, 1.2), [[0.75, 0.05], [0.8, 0.45], [0.98, 0.42]], [[1.08, 0.45], [1.08, 0.1], [1.2, 0.03], [1.32, 0.12], [1.34, 0.45], [1.36, 0.05]], [[1.12, 0.62], [1.13, 0.64]], [[1.28, 0.62], [1.29, 0.64]], arc(1.62, 0.25, 0.2, 0.9, 5.4, 0.8), [[1.85, 0.0], [1.98, 0.95]], [[1.9, 0.25], [2.15, 0.48]], [[1.98, 0.28], [2.2, 0.02]], [[2.25, 0.22], [2.5, 0.28], ...arc(2.37, 0.25, 0.2, 0.5, 5.6, 0.75)], [[2.6, 0.05], [2.72, 0.95], [2.62, 0.9], [2.62, 0.1], [2.8, 0.02]]];
  script(p, m, cafe, -0.85, 6.75, 0.85, z, 0.04); script(p, m, name, -1.75, 5.75, 1.2, z, 0.05);
  p.box('#cfcdc6', -1.7, 1.8, 6.0, 6.04, z - 0.08, z - 0.05, true); p.box('#cfcdc6', -0.8, 0.9, 6.95, 6.99, z - 0.08, z - 0.05, true); for (const x of [-1.2, 1.2]) p.box('#cfcdc6', x - 0.02, x + 0.02, 5.7, 7.0, z - 0.1, z - 0.06, true);
}

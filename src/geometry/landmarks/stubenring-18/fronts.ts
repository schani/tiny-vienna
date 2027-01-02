import type { Pt2 } from '../../../types';
import { corinthian } from '../../heroes/eastKit';
import { carve, cartouche } from '../../heroes/hofburgOrnament';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { bow, bowl, curls } from '../sonder/bow';
import { badge, console_, crowned, drop, grooves, rounded, sash, sillOf } from '../sonder/corner';
import { crownWall, curve, fatUrn, profile } from '../sonder/gable';
import { cutWall } from '../sonder/kit';
import { stamp } from '../palais-ephrussi/kit';

/** Fronts of Stubenring 18, heights in metres over the street. */
export const WALL = '#efe4c4';
export const STONE = '#f2e9cf';
const LINE = '#b8ad90';
const WOOD = '#8c5a2a';
export const ZINC = 'metal#8d979b';
const IRON = '#26282a';
export const EAVES = 27.96;
const TOP: Pt2[] = [[0, 26.45], [0.15, 26.5], [0.25, 26.7], [0.3, 26.85], [0.85, 27.2], [1.0, 27.25], [1.02, 27.5], [1.14, 27.75], [1.16, 27.92], [0, 28.0]];
/** middle of a front, its columns and pairs of windows, the narrow strips at its ends */
export interface Plan { l: number; pairs: number[]; half: number; cols: [number, number]; strips: [number, number]; doors: Array<[number, number]>; ring: boolean }

export function front(p: Part, o: Plan): void {
  const { l, pairs, half, cols, strips, ring } = o; const c = (cols[0] + cols[1]) / 2;
  const xs = pairs.flatMap((k) => [k - half, k + half]);
  const row = (list: number[], w: number, lo: number, hi: number, arch = false): Win[] => list.map((x) => ({ x, w, lo, hi, arch }));
  const g: Win[] = o.doors.map(([a, b]) => ({ x: (a + b) / 2, w: b - a, lo: 0.25, hi: 3.55 }));
  const f1 = row([...xs, ...strips], 1.1, 4.85, 6.65); const f2 = row(xs, 1.1, 8.95, 10.95); const s2 = row(strips, 1.3, 8.75, 10.95);
  const f3 = row(xs, 1.1, 12.8, 14.9); const s3 = row(strips, 1.3, 12.75, 14.9); const f4 = row(xs, 1.1, 17.0, 19.0); const s4 = row(strips, 1.3, 16.95, 18.95);
  const f5 = row(xs, 1.0, 21.9, 24.0, true); const s5 = row(strips, 1.3, 21.5, 23.3);
  cutWall(p, WALL, 0, l, -0.4, EAVES, [...g, ...f1, ...f2, ...s2, ...f3, ...s3, ...f4, ...s4, ...f5, ...s5], 0.26);
  grooves(p, LINE, 0, l, 0.95, 7.75, 0.42, [...g, ...f1], 0.02, 0.006); for (const s of strips) { const [a, b] = s < c ? [0, cols[0] - 0.7] : [cols[1] + 0.7, l]; grooves(p, LINE, a, b, 8.5, 20.4, 0.62, [...s2, ...s3, ...s4], 0.2, 0.006); }
  for (const w of [...f1, ...f2, ...s2, ...f3, ...s3, ...f4, ...s4, ...f5, ...s5]) sash(p, w);
  // ground floor: wooden doors of the restaurant between banded piers
  for (const w of g) {
    p.pane({ ...w, lo: 2.65 }, -0.3, WOOD, Math.max(1, Math.round(w.w / 1.1)), 0, 0.09); p.pane({ ...w, hi: 2.55 }, -0.3, WOOD, Math.max(2, Math.round(w.w / 0.72)), 0, 0.13); p.box(WOOD, w.x - w.w / 2, w.x + w.w / 2, 0.25, 0.75, -0.3, -0.24); p.box(WOOD, w.x - w.w / 2, w.x + w.w / 2, 2.5, 2.68, -0.3, -0.18);
  }
  const free = [0, ...g.flatMap((w) => [w.x - w.w / 2, w.x + w.w / 2]), l]; for (let i = 0; i < free.length; i += 2) if (free[i + 1] - free[i] > 0.25) { p.box(STONE, free[i] - (i ? 0.02 : 0), free[i + 1] + 0.02, -0.4, 1.05, 0, 0.1); const m = (free[i] + free[i + 1]) / 2; if (free[i + 1] - free[i] > 1.2) p.box('#6d7070', m - 0.07, m + 0.07, 2.25, 2.55, 0, 0.14); }
  p.run([[0, 0], [l, 0]], [[0, 4.3], [0.08, 4.35], [0.14, 4.5], [0.14, 4.6], [0, 4.66]], STONE);
  for (const w of f1) { p.surround(STONE, w, 0, 0.1, 0.05, 0.02); p.box('#d9dcde', w.x - w.w / 2 + 0.05, w.x + w.w / 2 - 0.05, w.hi - 0.34, w.hi - 0.04, -0.2, -0.12); }
  for (const k of pairs) p.box(STONE, k - half - 0.72, k + half + 0.72, 4.72, 4.86, 0, 0.18); for (const s of strips) sillOf(p, STONE, s, 1.1, 4.85);
  // second floor, windows under little round hoods; third under straight ones
  for (const w of [...f2, ...f3, ...f4]) p.surround(STONE, w, 0, 0.14, 0.07, 0.02);
  for (const w of f2) { crowned(p, STONE, w.x, w.w / 2 + 0.22, 11.75, 2, { rise: 0.5, d: 0.45 }); p.box(STONE, w.x - 0.62, w.x + 0.62, 11.05, 11.2, 0, 0.12); }
  for (const w of f3) { sillOf(p, STONE, w.x, w.w, w.lo); p.box(STONE, w.x - 0.6, w.x + 0.6, 15.05, 15.3, 0, 0.12); p.run([[w.x - 0.8, 0], [w.x + 0.8, 0]], [[0, 15.75], [0.1, 15.8], [0.2, 15.95], [0.4, 16.05], [0.42, 16.18], [0, 16.28]], STONE); for (const s of [-1, 1]) p.box(STONE, w.x + s * 0.62 - 0.1, w.x + s * 0.62 + 0.1, 15.35, 15.85, 0, 0.2); }
  for (const w of f4) sillOf(p, STONE, w.x, w.w, w.lo);
  for (const w of f5) { p.arc(STONE, w.x, w.hi - w.w / 2, w.w / 2 + 0.02, w.w / 2 + 0.2, 0, 0.09); for (const s of [-1, 1]) p.box(STONE, w.x + s * 0.61 - 0.09, w.x + s * 0.61 + 0.09, 21.9, w.hi - w.w / 2, 0, 0.09); p.box(STONE, w.x - 0.12, w.x + 0.12, w.hi - 0.05, w.hi + 0.5, 0, 0.2); for (const s of [-1, 1]) p.box(STONE, w.x + s * 0.95 - 0.1, w.x + s * 0.95 + 0.1, 22.0, 24.5, 0, 0.06); p.box(STONE, w.x - 0.95, w.x + 0.95, 24.5, 24.62, 0, 0.1); }
  for (const w of [...s2, ...s3, ...s4]) { p.surround(STONE, w, 0, 0.15, 0.08, 0.02); sillOf(p, STONE, w.x, w.w, w.lo); }
  for (const s of strips) { for (const [y, h] of [[11.95, 0.9], [15.95, 0.85]]) carved(p, s, y, 1.35, h); p.run([[s - 0.85, 0], [s + 0.85, 0]], [[0, 19.2], [0.12, 19.3], [0.16, 19.45], [0, 19.5]], STONE); }
  for (const w of s5) { sillOf(p, STONE, w.x, w.w, w.lo); for (const s of [-1, 1]) { p.lathe(STONE, [[0.17, 21.5], [0.17, 21.6], [0.13, 21.65], [0.12, 23.2], [0.17, 23.3], [0.17, 23.42]], w.x + s * 0.86, 0.14, 10); } p.box(STONE, w.x - 1.1, w.x + 1.1, 23.42, 23.7, 0, 0.3); }
  // ledges between the storeys
  p.run([[0, 0], [l, 0]], [[0, 7.55], [0.1, 7.6], [0.16, 7.75], [0.3, 7.88], [0.32, 8.05], [0, 8.12]], STONE);
  const wall: Pt2[] = [[0, 0], [cols[0] - 0.72, 0], [cols[0] - 0.72, 0.62], [cols[0] + 0.72, 0.62], [cols[0] + 0.72, 0], [cols[1] - 0.72, 0], [cols[1] - 0.72, 0.62], [cols[1] + 0.72, 0.62], [cols[1] + 0.72, 0], [l, 0]];
  p.run(wall, [[0, 20.1], [0.06, 20.15], [0.1, 20.5], [0.02, 20.55], [0.02, 21.1], [0.14, 21.2], [0.42, 21.45], [0.46, 21.65], [0, 21.75]], STONE);
  const mod = Math.round((cols[1] - cols[0] - 1.6) / 0.62); for (let i = 0; i < mod; i++) { const x = cols[0] + 0.8 + ((i + 0.5) * (cols[1] - cols[0] - 1.6)) / mod; p.box(STONE, x - 0.13, x + 0.13, 21.1, 21.38, 0, 0.36); }
  // engaged columns over pedestals and consoles
  for (const x of cols) {
    for (const s of [-1, 1]) console_(p, STONE, x + s * 0.42, 6.0, 7.6, 0.75, 0.34); head(p, x, 6.25, 0.8);
    p.box(STONE, x - 0.8, x + 0.8, 7.55, 8.1, 0, 0.95); p.box(WALL, x - 0.66, x + 0.66, 8.1, 9.95, 0, 0.82); p.box(STONE, x - 0.72, x + 0.72, 9.95, 10.12, 0, 0.88);
    corinthian(p, STONE, x, 0.22, 10.1, 20.12, 0.5, true, 14); p.lathe(STONE, [[0.62, 10.1], [0.62, 10.3], [0.55, 10.4], [0.51, 10.45]], x, 0.22, 16); p.detail(0.06, () => { for (let k = -4; k <= 4; k++) { const a = k * 0.32; p.limb(LINE, [x + Math.sin(a) * 0.488, 10.6, 0.22 + Math.cos(a) * 0.488], [x + Math.sin(a) * 0.478, 13.1, 0.22 + Math.cos(a) * 0.478], 0.026, 0.026, 4); } });
    p.box(STONE, x - 0.72, x + 0.72, 20.1, 21.7, 0, 0.62); p.box(WALL, x - 0.6, x + 0.6, 21.7, 25.7, 0, 0.42); head(p, x, 23.6, 1.15, 0.42); drop(p, STONE, x, 22.95, 0.7, 0.4, 0.42);
    // urn on a pedestal with side scrolls
    crownWall(p, STONE, x, 1.65, 27.95, profile([[0, 30.6], [0.52, 30.6], [0.521, 29.9], [0.9, 29.35], [1.25, 28.95], [1.65, 28.8]]), { deep: 0.75, lip: 0.12, rim: 0.12, n: 26 }); p.box(STONE, x - 0.62, x + 0.62, 30.5, 30.7, -0.8, 0.2, true); fatUrn(p, ZINC, x, 30.7, -0.3, 1.55);
  }
  for (const k of ring ? [c - 2.5, c + 2.5] : [c]) { head(p, k, 23.9, 0.95); drop(p, STONE, k, 23.2, 0.7, 0.36); carved(p, k, 18.5, 0.8, 1.1); if (ring) { console_(p, STONE, k, 6.0, 7.6, 0.75, 0.36); head(p, k, 6.1, 0.6); } }
  // frieze of upright notches, main cornice, low parapet
  p.box(STONE, 0, l, 25.35, 25.45, 0, 0.1); p.box('#cfc7b0', 0, l, 25.75, 26.25, 0, 0.03); p.detail(0.08, () => { const n = Math.round(l / 0.34); for (let i = 0; i < n; i++) p.box(STONE, ((i + 0.22) * l) / n, ((i + 0.78) * l) / n, 25.8, 26.2, 0, 0.1); }); for (const k of [...cols, ...(ring ? [c - 2.5, c + 2.5] : [c])]) p.box(STONE, k - 0.55, k + 0.55, 25.65, 26.5, 0, 0.45);
  p.run([[0, 0], [l, 0]], TOP, STONE); p.box(STONE, 0, l, 27.9, 28.7, -0.35, 0.02, true); p.box(STONE, 0, l, 28.7, 28.82, -0.4, 0.1, true);
  if (ring) { balconies(p, c, cols); gable(p, c); }
}
/** mask in a frame of scrolls */
const head = (p: Part, x: number, y: number, h: number, z = 0): void => stamp(p, `head${h}`, x, y, z, (q) => q.detail(0.1, () => { carve(q, STONE, cartouche(0, 0, 0.08, h * 0.9, h * 1.1)); q.ball(STONE, [0, 0.02 * h, 0.12], [h * 0.2, h * 0.27, 0.13], 8); }));
const carved = (p: Part, x: number, y: number, w: number, h: number): void => stamp(p, `carved${w}${h}`, x, y, 0, (q) => q.detail(0.1, () => { carve(q, STONE, cartouche(0, 0, 0.05, w, h)); badge(q, STONE, 0, 0, h * 0.9, h * 0.9); for (const s of [-1, 1]) q.limb(STONE, [s * w * 0.3, h * 0.3, 0.05], [s * w * 0.5, -h * 0.2, 0.03], 0.07, 0.03, 5); }));

/** second floor: long balcony with a rail of stone rings, bowed in the middle; third floor: a small round one with iron */
function balconies(p: Part, c: number, cols: [number, number]): void {
  const [a, b] = [cols[0] + 0.7, cols[1] - 0.7]; const D = 0.95; const M = 2.55;
  const path: Pt2[] = [[a, D], [c - M, D], ...bow(M - 0.15, 0.62, 12).slice(1, -1).map(([x, z]): Pt2 => [c + x, D + z]), [c + M, D], [b, D]];
  p.run(path, [[-0.3, 7.3], [-0.05, 7.6], [0.06, 7.75], [0.2, 7.88], [0.22, 8.06], [-0.3, 8.1]], STONE); p.box(STONE, a, b, 7.45, 8.05, 0, D - 0.05, true); bowlFill(p, c, M, D);
  for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (q, l) => {
    q.box(STONE, 0, l, 8.08, 8.2, -0.2, 0, true); q.box(STONE, 0, l, 8.78, 8.92, -0.24, 0.04, true); const n = Math.max(1, Math.round(l / 0.36)); for (let k = 0; k < n; k++) stamp(q, 'ring', ((k + 0.5) * l) / n, 8.49, -0.1, (r) => r.arc(STONE, 0, 0, 0.12, 0.2, -0.07, 0.07, 0, Math.PI * 2, 14)); for (let k = 0; k < n; k++) q.box(STONE, (k * l) / n - 0.03, (k * l) / n + 0.03, 8.2, 8.78, -0.16, -0.04, true);
  });
  for (const x of [c - M, c + M]) p.box(STONE, x - 0.26, x + 0.26, 8.08, 9.05, D - 0.36, D + 0.08, true);
  for (const s of [-1, 1]) { p.box(STONE, c + s * 1.75 - 0.11, c + s * 1.75 + 0.11, 12.5, 13.75, 0, 0.7, true); }
  p.add(((): Part => { const q = new Part(); bowl(q, STONE, [[0.5, 0.2, 11.7], [1.1, 0.7, 12.05], [1.7, 1.0, 12.35], [1.85, 1.1, 12.5], [1.85, 1.1, 12.68]]); curls(q, IRON, 1.7, 1.0, 12.68, 0.95, 9); return q; })(), c, 0, 0);
  p.detail(0.08, () => { for (let k = -4; k <= 4; k++) { const t = k * 0.24; p.limb(STONE, [c + Math.sin(t) * 0.5, 7.35, D - 0.2 + Math.cos(t) * 0.2], [c + Math.sin(t) * 2.2, 7.62, D - 0.35 + Math.cos(t) * 0.85], 0.03, 0.09, 5); } });
}
function bowlFill(p: Part, c: number, M: number, D: number): void { const q = new Part(); bowl(q, STONE, [[M * 0.35, 0.12, 7.3], [M * 0.8, 0.45, 7.55], [M - 0.15, 0.6, 7.7], [M - 0.15, 0.6, 8.05]]); p.add(q, c, 0, D - 0.02); }

/** curved gable over the middle with an arched window and a big shield on top */
function gable(p: Part, c: number): void {
  const o = profile([[0, 32.0], ...curve([0.01, 32.0], [2.35, 31.0], true, 8), [2.36, 30.75], ...curve([2.75, 30.7], [3.0, 30.0], true, 5), ...curve([3.0, 29.9], [4.4, 28.85], false, 8), [4.75, 28.8]]);
  const w: Win[] = [{ x: c, w: 1.3, lo: 28.35, hi: 30.25 }, { x: c - 1.15, w: 0.7, lo: 28.35, hi: 29.6 }, { x: c + 1.15, w: 0.7, lo: 28.35, hi: 29.6 }];
  p.on([0, 0.02], [1, 0.02], (q) => {
    crownWall(q, STONE, c, 4.7, 27.95, o, { wins: w, deep: 0.9, lip: 0.3, rim: 0.26, n: 72 }); for (const v of w) sash(q, v, -0.2);
    q.arc(STONE, c, 28.35, 1.72, 2.05, 0, 0.2, 0, Math.PI, 20); q.arc(STONE, c, 28.35, 2.05, 2.15, 0, 0.12, 0, Math.PI, 20); q.box(STONE, c - 2.1, c + 2.1, 28.2, 28.36, 0, 0.2);
    for (const s of [-1, 1]) stamp(q, `vol${s}`, c + s * 2.75, 29.95, 0, (r) => { r.arc(STONE, 0, 0, 0.005, 0.42, 0, 0.28, 0, Math.PI * 2, 16); r.arc(STONE, 0, 0, 0.26, 0.36, 0.28, 0.34, 0, Math.PI * 2, 14); r.ball(STONE, [0, 0, 0.28], [0.12, 0.12, 0.08], 6); });
    q.detail(0.1, () => { carve(q, STONE, cartouche(c, 31.9, 0.3, 1.7, 1.9)); for (const s of [-1, 1]) q.limb(STONE, [c + s * 0.7, 32.2, 0.25], [c + s * 1.7, 31.4, 0.2], 0.12, 0.04, 6); });
    q.box(STONE, c - 0.55, c + 0.55, 31.8, 32.75, -0.5, 0.18, true); q.ball(STONE, [c, 32.95, 0], [0.42, 0.4, 0.3], 8);
  });
}
/** round tower on the corner, from a big shell over the entrance to a ribbed zinc cap */
export function tower(p: Part, ends: [Pt2, Pt2], c: Pt2, r: number, a: number): void {
  // corner under it
  p.on(ends[0], ends[1], (q, l) => {
    const m = l / 2; const g: Win = { x: m, w: 1.7, lo: 0.25, hi: 3.7 }; const f: Win = { x: m, w: 1.35, lo: 4.95, hi: 6.75 };
    cutWall(q, WALL, 0, l, -0.4, EAVES, [g, f], 0.26); grooves(q, LINE, 0, l, 0.95, 7.0, 0.42, [g, f], 0.03, 0.006); sash(q, f, -0.22, '#5a4030'); q.surround(STONE, f, 0, 0.1, 0.05, 0.02); q.box('#d9dcde', m - 0.62, m + 0.62, 6.35, 6.72, -0.2, -0.12);
    q.pane({ ...g, lo: 2.65 }, -0.3, WOOD, 3, 0, 0.09); q.pane({ ...g, hi: 2.6 }, -0.3, WOOD, 2, 0, 0.2); q.box(WOOD, m - 0.85, m + 0.85, 0.25, 0.7, -0.3, -0.22); q.box('#a8a393', m - 1.0, m + 1.0, 0.05, 0.25, -0.2, 0.35); q.box(STONE, m - 0.2, m + 0.2, 3.7, 4.2, 0, 0.16);
    q.run([[0, 0], [l, 0]], [[0, 4.3], [0.08, 4.35], [0.14, 4.5], [0.14, 4.6], [0, 4.66]], STONE); for (const s of [-1, 1]) { q.box(STONE, m + s * 1.32 - 0.42, m + s * 1.32 + 0.42, -0.4, 1.05, 0, 0.1); q.box('#3a2f2a', m + s * 1.32 - 0.26, m + s * 1.32 + 0.26, 1.6, 1.85, 0, 0.05); }
    // two broad consoles that carry the tower
    for (const s of [-1, 1]) { const x = m + s * 1.45; const n = 12; const at = (i: number): Pt2 => { const t = i / n; return [0.1 + 2.1 * t ** 2.2, 4.9 + 2.75 * t]; }; for (let i = 0; i < n; i++) { const [u, v] = [at(i), at(i + 1)]; q.quad(STONE, [x - 0.36, u[1], u[0]], [x + 0.36, u[1], u[0]], [x + 0.36, v[1], v[0]], [x - 0.36, v[1], v[0]]); q.quad(STONE, [x + 0.36, u[1], u[0]], [x + 0.36, u[1], 0], [x + 0.36, v[1], 0], [x + 0.36, v[1], v[0]], 0.85); q.quad(STONE, [x - 0.36, u[1], 0], [x - 0.36, u[1], u[0]], [x - 0.36, v[1], v[0]], [x - 0.36, v[1], 0], 0.85); } }
  });
  // foot of the tower with laurel, shaft wrapped round
  p.curve(() => p.lathe(STONE, [[0.05, 7.2], [1.35, 7.25], [1.65, 7.45], [1.75, 7.8], [r - 0.02, 7.95], [r - 0.02, 8.05]], c[0], c[1], 40)); p.lathe(STONE, [[r, 7.95], [r + 0.02, 8.4], [r + 0.1, 8.45], [r + 0.28, 8.65], [r + 0.3, 8.8], [r + 0.12, 8.9], [r + 0.1, 9.05], [r, 9.1]], c[0], c[1], 48);
  const angle = 0.855; const rows: Array<[number, number]> = [[9.45, 11.85], [13.8, 16.1], [18.4, 20.5], [23.3, 25.6]];
  rounded(p, c, r, a, (q) => {
    const half = Math.PI * r; const wins = rows.flatMap(([lo, hi]) => [-1, 0, 1].map((k): Win => ({ x: k * angle * r, w: 0.92, lo, hi })));
    cutWall(q, WALL, -half, half, 8.0, 28.4, wins, 0.22); for (const w of wins) { sash(q, w, -0.2); if (w.lo < 23) q.surround(STONE, w, 0, 0.13, 0.07, 0.02); if (w.lo > 13) sillOf(q, STONE, w.x, w.w - 0.1, w.lo); }
    for (const k of [-1, 0, 1]) { const x = k * angle * r; crowned(q, STONE, x, 0.6, 12.75, 2, { rise: 0.45, d: 0.4 }); for (const s of [-1, 1]) q.box(STONE, x + s * 0.62 - 0.06, x + s * 0.62 + 0.06, 9.45, 12.4, 0, 0.07); q.box(STONE, x - 0.68, x + 0.68, 16.75, 16.9, 0, 0.3); q.box(STONE, x - 0.6, x + 0.6, 16.6, 16.75, 0, 0.16); q.box(STONE, x - 0.45, x + 0.45, 17.05, 18.1, 0, 0.05); }
    for (const k of [-1.5, -0.5, 0.5, 1.5]) for (const s of [-1, 1]) q.lathe(STONE, [[0.17, 23.3], [0.17, 23.4], [0.125, 23.5], [0.115, 25.5], [0.17, 25.62], [0.17, 25.75]], k * angle * r + s * 0.16, 0.13, 10);
    stamp(q, 'laurel', 0, 8.35, 0.05, (s) => s.detail(0.1, () => { s.ball(STONE, [0, 0, 0.05], [0.24, 0.2, 0.14], 8); for (const d of [-1, 1]) for (let i = 0; i < 5; i++) s.ball(STONE, [d * (0.35 + i * 0.17), 0.05 + (i % 2) * 0.08, 0.03], [0.14, 0.05, 0.05], 5); }));
  }, 0.4);
  const ring = (o: Pt2[]): void => p.lathe(STONE, o.map(([u, y]): Pt2 => [r + u, y]), c[0], c[1], 48);
  ring([[0, 16.95], [0.1, 17.0], [0.1, 17.1], [0, 17.14]]); ring([[0, 21.2], [0.08, 21.25], [0.1, 21.5], [0.3, 21.75], [0.34, 21.95], [0.12, 22.05], [0.12, 22.4], [0.25, 22.55], [0.25, 22.7], [0, 22.75]]);
  ring([[0, 25.75], [0.18, 25.76], [0.2, 26.0], [0.3, 26.15], [0, 26.3]]); ring([[0, 27.2], [0.06, 27.22], [0.08, 27.5], [0.14, 27.52], [0.2, 27.85], [0.4, 28.15], [0.44, 28.18], [0.44, 28.32], [0.36, 28.34], [0.36, 28.5], [0.24, 28.52], [0.2, 28.75], [0.05, 28.95], [-0.2, 28.96]]);
  const cap: Pt2[] = [[1.7, 28.9], [1.74, 29.35], [1.6, 29.5], [1.78, 29.95], [1.74, 30.45], [1.42, 31.0], [0.92, 31.3], [0.36, 31.42], [0.32, 31.7], [0.44, 31.76], [0.42, 31.9], [0.01, 32.0]];
  p.curve(() => p.lathe(ZINC, cap, c[0], c[1], 40)); p.detail(0.06, () => { for (let i = 0; i < 24; i++) { const t = (i * Math.PI) / 12; for (let k = 2; k < 7; k++) p.limb(ZINC, [c[0] + Math.sin(t) * cap[k][0], cap[k][1], c[1] + Math.cos(t) * cap[k][0]], [c[0] + Math.sin(t) * cap[k + 1][0], cap[k + 1][1], c[1] + Math.cos(t) * cap[k + 1][0]], 0.035, 0.035, 4); } });
}
/** grey sun blind over the restaurant */
export function awning(p: Part, x0: number, x1: number, m: Mat = '#7d8188'): void { p.quad(p.canvas(m), [x0, 3.45, 1.5], [x1, 3.45, 1.5], [x1, 4.15, 0.1], [x0, 4.15, 0.1]); p.quad(p.canvas(m), [x1, 3.44, 1.5], [x0, 3.44, 1.5], [x0, 4.14, 0.1], [x1, 4.14, 0.1], 0.7); p.box('cloth#d8dadb', x0, x1, 3.3, 3.48, 1.47, 1.5, true); p.box('#5f6368', x0, x1, 4.12, 4.27, 0, 0.2); for (let x = x0 + 0.4; x < x1; x += 3.2) p.limb('#6d7175', [x, 3.6, 0.05], [x, 3.5, 1.4], 0.02, 0.02, 5); }

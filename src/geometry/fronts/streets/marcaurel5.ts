import earcut from 'earcut';
import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { GLASS } from './councilKit';
import { chance, type Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { bluePlate } from './hohenstaufengassePieces';
import { side } from './seitenstettenhof';
import { sash } from './vorlaufhofParts';
import { bracket, brow, cast, corinth, fifth, first, fourth, LEAD, LOW, parapet, pier, PLINTH, plinth, S1, S2, S3, S4, S5, second, third, TRIM, type V3, vase, WALL } from './marcaurel5Parts';
import { broad, helmet, narrow, pilaster, portal } from './marcaurel5Tower';

/** Marc-Aurel-Straße 5, corner of the Vorlaufstraße: twelve and nine axes and a tower with a copper helmet over the narrow front. See marcaurel5.photos.md. */
export const pieces: Pieces = {};
const OUT = 0.15;
export const unit = (a: Pt, b: Pt): Pt => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
export const go = (p: Pt, d: Pt, t: number, o = 0): Pt => [p[0] + d[0] * t - d[1] * o, p[1] + d[1] * t + d[0] * o];
export const cross = (p: Pt, d: Pt, q: Pt, e: Pt): Pt => { const k = d[0] * e[1] - d[1] * e[0], t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / k; return go(p, d, t); };
const V0: Pt = [213.27, -710.53], VD = unit(V0, [216.18, -677.9]), FM: Pt = [219.065, -670.255], FD: Pt = [0.9276, 0.3736], M0: Pt = [225.76, -673.85], M9: Pt = [245.3, -690.47], MD = unit(M0, M9);
const FO = go(FM, FD, 0, 0.3), L = cross(go(V0, VD, 0, OUT), VD, FO, FD), R = cross(go(M0, MD, 0, OUT), MD, FO, FD), LV = (L[0] - V0[0]) * VD[0] + (L[1] - V0[1]) * VD[1], TR = (R[0] - M0[0]) * MD[0] + (R[1] - M0[1]) * MD[1], LM = Math.hypot(M9[0] - M0[0], M9[1] - M0[1]), VS = 32.85;
const VB = go(V0, VD, LV), MA = go(M0, MD, TR);
const VX = Array.from({ length: 12 }, (_, i) => 1.32 + i * 2.78), MX = Array.from({ length: 9 }, (_, i) => 0.95 + i * 2.97);

/** moulding along a line on the map, mitred at the corners and closed flat at both ends */
export const ledge = (W: Part, path: Pt[], prof: Pt[], m: Mat, caps: [boolean, boolean] = [true, true]): void => {
  const at = path.map((p, i): [Pt, Pt] => { const a = i ? unit(path[i - 1], p) : unit(p, path[1]), b = i + 1 < path.length ? unit(p, path[i + 1]) : a, n: Pt = [-a[1] - b[1], a[0] + b[0]], k = -a[1] * n[0] + a[0] * n[1]; return [p, [n[0] / k, n[1] / k]]; }), pt = ([p, n]: [Pt, Pt], [d, y]: Pt): V3 => [p[0] + n[0] * d, y, p[1] + n[1] * d];
  for (let i = 0; i + 1 < path.length; i++) for (let j = 0; j + 1 < prof.length; j++) W.quad(m, pt(at[i], prof[j]), pt(at[i + 1], prof[j]), pt(at[i + 1], prof[j + 1]), pt(at[i], prof[j + 1]));
  const t = earcut(prof.flat()); for (const [k, e] of [[0, at[0]], [1, at[at.length - 1]]] as Array<[number, [Pt, Pt]]>) if (caps[k]) for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [prof[t[i]], prof[t[i + 1]], prof[t[i + 2]]], ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0; if (ccw === (k === 0)) W.tri(m, pt(e, a), pt(e, b), pt(e, c)); else W.tri(m, pt(e, a), pt(e, c), pt(e, b)); }
};
const teeth = (W: Part, a: Pt, b: Pt, draw: (g: Part, l: number) => void): void => W.on(a, b, (g, l) => draw(g, l));

// ---------------------------------------------------------------- storeys
/** smooth blocks between the strips of the second storey */
const ashlar = (g: Part, a: number, b: number): void => { for (let k = 0; k < 4; k++) { const y = 8.5 + k * 0.62; g.box(TRIM, a + (k % 2 ? 0.02 : 0.16), b - (k % 2 ? 0.02 : 0.16), y, y + 0.44, -0.02, 0.05, true); } };
/** pilaster between the windows of the top storey */
const small = (g: Part, x: number): void => { g.box(TRIM, x - 0.3, x + 0.3, 20.98, 21.2, 0, 0.1); g.box(WALL, x - 0.24, x + 0.24, 21.2, 22.86, 0, 0.07); corinth(g, x, 22.84, 0.46, 0.46, 0.06); g.box(TRIM, x - 0.3, x + 0.3, 23.28, 23.42, 0, 0.12); };
type Hole = { x: number; w: number; lo: number; door?: boolean };
/** four storeys over the shops between x0 and x1 */
const storeys = (g: Part, xs: number[], x0: number, x1: number, step: number, seed: number, o: { arch: number[]; bare: number[] }): void => {
  g.wall(WALL, x0, x1, 7.65, 11.6, xs.map((x) => ({ x, w: S2.w, lo: S2.lo, hi: S2.hi })), 0, 0.36); g.wall(WALL, x0, x1, 11.6, 17.0, xs.map((x) => ({ x, w: S3.w, lo: S3.lo, hi: S3.hi, arch: true })), 0, 0.38); g.wall(WALL, x0, x1, 17.0, 20.5, xs.map((x) => ({ x, w: S4.w, lo: S4.lo, hi: S4.hi })), 0, 0.36); g.wall(WALL, x0, x1, 20.5, 24.3, xs.map((x) => ({ x, w: S5.w, lo: S5.lo, hi: S5.hi, arch: true })), 0, 0.33);
  xs.forEach((x, i) => { first(g, x, seed + i * 9); second(g, x, seed + i * 9 + 1); third(g, x, o.arch.includes(i) ? 'arch' : 'gable', seed + i * 9 + 2, !o.bare.includes(i)); fourth(g, x, seed + i * 9 + 3); fifth(g, x, seed + i * 9 + 4); });
  const mids = [xs[0] - step / 2, ...xs.map((x) => x + step / 2)]; for (const m of mids) { const a = Math.max(x0, m - step / 2 + 0.87), b = Math.min(x1, m + step / 2 - 0.87); if (b - a > 0.3) ashlar(g, a, b); if (m - 0.3 > x0 && m + 0.3 < x1) small(g, m); }
};
const foot = (g: Part, x0: number, x1: number, holes: Hole[], xs: number[], street: (x: number) => number, seed: number): void => {
  g.wall(LOW, x0, x1, -5, 4.6, holes.map((h): Win => ({ x: h.x, w: h.w, lo: h.door ? -5 : h.lo, hi: 3.77 })), 0, 0.42); g.wall(LOW, x0, x1, 4.6, 7.65, xs.map((x) => ({ x, w: S1.w, lo: S1.lo, hi: S1.hi, arch: true })), 0, 0.36);
  const cut = [x0, ...holes.flatMap((h) => [h.x - h.w / 2, h.x + h.w / 2]), x1], up = [x0, ...xs.flatMap((x) => [x - 0.79, x + 0.79]), x1];
  for (let i = 0; i < cut.length; i += 2) { const [a, b] = [cut[i], cut[i + 1]]; if (b - a < 0.08) continue; const y = Math.max(street(a), street(b)) + 0.62; plinth(g, a - (i ? 0.03 : 0), b + (i + 2 < cut.length ? 0.03 : 0), y); pier(g, a, b, y, 3.9, seed + i, 0, [i ? 0.05 : 0, i + 2 < cut.length ? 0.05 : 0]); pier(g, a + 0.12, b - 0.12, 4.02, 4.5, seed + i + 31, 0, [0, 0]); }
  for (let i = 0; i < up.length; i += 2) { const [a, b] = [up[i], up[i + 1]]; if (b - a > 0.08) pier(g, a, b, 4.7, 7.2, seed + i + 60, 0, [0, 0]); }
};
/** what stands in the openings to the street: pale high windows, or a dark shop */
const street = (g: Part, h: Hole, dark: boolean, seed: number, foot: number): void => {
  const e = h.w / 2, lo = h.door ? foot + 0.08 : h.lo, F: Mat = dark ? 'sash#2a2a2b' : 'sash#cfcdc5'; if (dark) { g.shop('fashion', h.x - e, h.x + e, lo + 0.06, 3.0, -0.36, { frame: F.slice(4), unit: [h.x - e, h.x + e], door: h.door, seed: chance(seed, 4) }); g.pane({ x: h.x, w: h.w, lo: 3.06, hi: 3.77 }, -0.36, F, 1, 1, 0.06, GLASS); g.box(F, h.x - e, h.x + e, 3.0, 3.08, -0.38, -0.27, true); } else { g.pane({ x: h.x, w: h.w, lo, hi: 3.77 }, -0.36, F, 1, 1, 0.08, GLASS); g.box(F, h.x - e, h.x + e, 2.72, 2.84, -0.37, -0.28, true); g.box(F, h.x - 0.05, h.x + 0.05, lo, 2.72, -0.37, -0.29, true); if (chance(seed, 9) < 0.45) g.flat('sash#bdbab0', h.x - e + 0.08, h.x + e - 0.08, 2.84, 3.68, -0.345); if (chance(seed, 2) < 0.5) g.flat('sash#c4c1b7', h.x - e + 0.08, h.x - 0.05, lo + 0.08, 2.72, -0.345); }
  if (h.door) g.box(PLINTH, h.x - e - 0.02, h.x + e + 0.02, -5, foot + 0.08, -0.5, 0.04, true); else { g.box(PLINTH, h.x - e - 0.06, h.x + e + 0.06, h.lo - 0.08, h.lo + 0.01, -0.36, 0.09, true); g.box(PLINTH, h.x - e - 0.02, h.x + e + 0.02, -5, h.lo - 0.08, -0.3, 0.05, true); } for (const y of [3.79]) g.box(TRIM, h.x - e - 0.04, h.x + e + 0.04, y, y + 0.05, 0, 0.05);
};
/** the part beside the tower with its portal, x from `a` to `b`, 0.15 m before the wall */
const beside = (W: Part, a: number, b: number, x: number, pil: [number, number], floor: number, seed: number): void => {
  const g = new Part(), w = 1.56; g.wall(LOW, a, b, -5, 5.02, [{ x, w: 1.88, lo: -5, hi: 3.95 }], 0, 0.45); g.wall(LOW, a, b, 5.02, 7.7, [{ x, w, lo: 5.08, hi: 7.2 }], 0, 0.36); g.wall(WALL, a, b, 7.7, 11.6, [{ x, w: S2.w, lo: S2.lo, hi: S2.hi }], 0, 0.36); g.wall(WALL, a, b, 11.6, 17.0, [{ x, w: S3.w, lo: S3.lo, hi: S3.hi, arch: true }], 0, 0.38); g.wall(WALL, a, b, 17.0, 20.5, [{ x, w: S4.w, lo: S4.lo, hi: S4.hi }], 0, 0.36);
  const two = [x - 0.55, x + 0.55]; g.wall(WALL, a, b, 20.5, 24.3, two.map((u) => ({ x: u, w: 0.6, lo: S5.lo, hi: S5.hi - 0.17, arch: true })), 0, 0.33); two.forEach((u, i) => fifth(g, u, seed + 20 + i, 0.6)); broad(g, x, w, 5.08, seed); second(g, x, seed + 1); third(g, x, 'swing', seed + 2, true); fourth(g, x, seed + 3); portal(g, x, floor, 0, false);
  { const F: Mat = 'sash#cfcdc5'; g.pane({ x, w: 1.88, lo: floor + 0.5, hi: 3.95 }, -0.36, F, 1, 1, 0.09, GLASS); g.box(F, x - 0.94, x + 0.94, 2.86, 2.97, -0.37, -0.27, true); for (const u of [-0.32, 0.32]) g.box(F, x + u - 0.04, x + u + 0.04, floor + 0.5, 2.86, -0.37, -0.28, true); g.box(PLINTH, x - 0.96, x + 0.96, -5, floor + 0.5, -0.42, 0.06, true); g.box(TRIM, x - 1.0, x + 1.0, floor + 0.5, floor + 0.56, -0.36, 0.12, true); }
  for (const [u, v, i] of [[a, x - 1.12, 0], [x + 1.12, b, 1]]) { plinth(g, u - (i ? 0 : 0.0), v, floor + 0.5); pier(g, u, v, floor + 0.5, 4.5, seed + i, 0, [0, 0]); pier(g, i ? x + 1.36 : u, i ? v : x - 1.36, 4.7, 7.55, seed + i + 5, 0, [0, 0]); ashlar(g, i ? x + 0.9 : u, i ? v : x - 0.9); } for (const u of pil) { pilaster(g, u, 0); small(g, u); brow(g, u, 8.36, 0, 0.72, 0.4); brow(g, u, 20.96, 0, 0.76, 0.62); vase(g, u, 21.7, 0.3, 1.0); }
  const s = Math.abs(a) < 0.01 ? b - 0.1 : a; W.box(LOW, s, s + 0.1, -5, 7.68, -0.1, OUT - 0.004, true); W.box(WALL, s, s + 0.1, 7.68, 24.3, -0.1, OUT - 0.004, true); W.box(PLINTH, s - 0.02, s + 0.12, -5, floor + 0.42, -0.1, OUT + 0.045, true); W.add(g, 0, 0, OUT);
};
const balcony = (g: Part, a: number, b: number, at: number[]): void => { const D = 1.12; g.box(TRIM, a, b, 12.0, 12.1, 0, D); g.box(TRIM, a - 0.05, b + 0.05, 12.1, 12.2, 0, D + 0.05); g.up('#a29d92', [a, 12.203, 0.02], [a, 12.203, D], [b, 12.203, D]); g.up('#a29d92', [a, 12.203, 0.02], [b, 12.203, D], [b, 12.203, 0.02]); for (const x of at) bracket(g, x, 9.95, 12.0, 1.02, 0.42); const mid = at.slice(1, -1), pts: Pt[] = [[a, 0], [a, D], ...mid.map((x): Pt => [x, D]), [b, D], [b, 0]]; parapet(g, pts, 12.2, pts.slice(1, -1).map((_, i) => i + 1), 0.86); };

// ---------------------------------------------------------------- the two streets
const vs = (u: number): number => -1.89 + u * 0.0592, ms = (t: number): number => 0.17 - t * 0.0445;
const vorlauf = (g: Part): void => {
  const holes = VX.map((x, i): Hole => ({ x, w: 1.42, lo: vs(x) + 0.55, door: i === 3 || i === 7 })); foot(g, 0, VS, holes, VX, vs, 3); holes.forEach((h, i) => street(g, h, i < 8, 40 + i, vs(h.x))); storeys(g, VX, 0, VS, 2.78, 100, { arch: [5, 6], bare: [5, 6] }); balcony(g, 14.25, 20.65, [14.7, 17.42, 20.2]); beside(g, VS, LV, 35.95, [33.25, LV - 0.72], 0.18, 300);
  // black sign and white flag of the shop
  const s = new Part(); s.box('metal#1b1c1e', 0.25, 1.55, 2.0, 2.75, -0.03, 0.03, true); for (const y of [2.68]) s.limb('metal#1b1c1e', [0, y, 0], [0.3, y, 0], 0.02, 0.02, 5); for (const k of [0, 1]) { const t = new Part(); t.box('sash#c9c8c3', -0.3, 0.3, 2.2, 2.212, 0.0, 0.004); s.add(t, 0.9, 0, k ? -0.031 : 0.031, k ? Math.PI : 0); } g.add(s, 11.05, 0, 0, -Math.PI / 2); const f = new Part(); f.box('cloth#d9d8d3', 0.2, 0.75, 1.75, 3.2, -0.012, 0.012, true); f.limb('metal#1b1c1e', [0, 3.22, 0], [0.8, 3.22, 0], 0.015, 0.015, 5); for (const k of [0, 1]) { const t = new Part(); for (let i = 0; i < 4; i++) t.box('sash#38383a', -0.15 + (i % 2) * 0.05, 0.15, 2.0 + i * 0.27, 2.06 + i * 0.27, 0, 0.003); f.add(t, 0.475, 0, k ? -0.013 : 0.013, k ? Math.PI : 0); } g.add(f, 16.6, 0, 0, -Math.PI / 2);
  bluePlate(g, LV - 0.95, 3.93, OUT + 0.01, 'Vorlaufstraße', undefined, 0.8);
};
const marcAurel = (g: Part): void => { // x runs from the corner, the axes of MX start at -TR
  const o = -TR, xs = MX.map((x) => x + o), e = LM + o, holes = xs.map((x, i): Hole => ({ x, w: i === 4 ? 1.7 : 1.42, lo: ms(x - o) + 0.55, door: i === 4 || i === 7 })); foot(g, o, e, holes, xs, (x) => ms(x - o), 7); holes.forEach((h, i) => i !== 4 && street(g, h, i > 5, 70 + i, ms(h.x - o))); storeys(g, xs, o, e, 2.97, 500, { arch: [4], bare: [4] }); balcony(g, xs[4] - 2.25, xs[4] + 2.25, [xs[4] - 1.8, xs[4] + 1.8]); beside(g, 0, o, o - 3.12, [0.72, o - 0.4], 0.28, 700);
  // door of the house under a ledge on two scrolls
  const x = xs[4], f = ms(MX[4]) + 0.1, D: Mat = 'sash#4a3a2f'; g.box(PLINTH, x - 0.9, x + 0.9, -5, f, -0.5, 0.1, true); g.box(D, x - 0.85, x + 0.85, f, 2.7, -0.42, -0.36, true); for (const s of [-1, 1]) { g.box(D, x + s * 0.42 - 0.34, x + s * 0.42 + 0.34, f + 0.15, f + 0.8, -0.36, -0.32, true); g.pane({ x: x + s * 0.42, w: 0.68, lo: f + 1.0, hi: 2.6 }, -0.35, D, 1, 1, 0.07, GLASS); } g.pane({ x, w: 1.7, lo: 2.75, hi: 3.77 }, -0.36, D, 2, 1, 0.08, GLASS); for (const s of [-1, 1]) cast(g, (c) => bracket(c, 0, 0, 1.0, 0.6, 0.32), x + s * 1.02, 3.72, 0.05, 1, 1, 1); g.box(TRIM, x - 1.4, x + 1.4, 4.7, 4.8, 0, 0.68); g.box(TRIM, x - 1.46, x + 1.46, 4.8, 4.93, 0, 0.76); g.box(LEAD, x - 1.47, x + 1.47, 4.93, 4.96, 0, 0.77);
  const s = new Part(); s.box('metal#1b1c1e', 0.22, 1.32, 2.35, 3.05, -0.04, 0.04, true); s.limb('metal#1b1c1e', [0, 2.95, 0], [0.25, 2.95, 0], 0.02, 0.02, 5); for (const k of [0, 1]) { const t = new Part(); t.text('sash#e4e3de', 'BEKI', 0, 2.62, 0.26, 0.002, 0, 7.5); t.box('sash#bdbcb7', -0.32, 0.32, 2.48, 2.5, 0, 0.003); s.add(t, 0.77, 0, k ? -0.041 : 0.041, k ? Math.PI : 0); } g.add(s, o + 18.9, 0, 0.05, -Math.PI / 2); bluePlate(g, 0.8, 3.93, OUT + 0.01, 'Marc-Aurel-Straße', undefined, 0.9);
};
// ---------------------------------------------------------------- ledges round the corner
const around = (W: Part): void => {
  const a = VS, b = 0, path: Pt[] = [V0, go(V0, VD, a), go(V0, VD, a, OUT), L, R, go(M0, MD, b, OUT), go(M0, MD, b), M9], legs: Array<[Pt, Pt]> = [[path[0], path[1]], [path[2], L], [L, R], [R, path[5]], [path[6], M9]];
  const thin = (y: number, d: number, m: Mat = TRIM): Pt[] => [[-0.2, y], [d * 0.5, y], [d * 0.6, y + 0.04], [d, y + 0.06], [d, y + 0.12], [-0.2, y + (m === TRIM ? 0.15 : 0.12)]];
  for (const [p, q] of legs) if (p !== L || q !== R) teeth(W, p, q, (g, l) => { const cuts = p === path[2] || p === R ? [] : p === path[6] ? [[0, MX[4] - 1.42], [MX[4] + 1.42, l]] : [[0, l]]; for (const [u, v] of cuts) for (const [y, d] of [[3.88, 0.12], [4.5, 0.15]]) { g.box(TRIM, u, v, y, y + 0.05, -0.2, d * 0.6, true); g.box(TRIM, u, v, y + 0.05, y + 0.12, -0.2, d, true); } });
  ledge(W, path, thin(7.3, 0.07), TRIM); ledge(W, path, [[-0.25, 7.62], [0.03, 7.64], [0.05, 7.74], [0.1, 7.78], [0.12, 7.88], [0.26, 7.93], [0.28, 8.05], [0.34, 8.1], [0.36, 8.2], [-0.25, 8.21]], TRIM); ledge(W, path, [[0.36, 8.2], [0.375, 8.205], [0.37, 8.23], [-0.05, 8.36], [-0.2, 8.36], [-0.2, 8.2]], LEAD); 
  ledge(W, path, [[-0.25, 11.24], [0.04, 11.25], [0.05, 11.34], [0.02, 11.36], [0.02, 11.55], [0.08, 11.6], [0.12, 11.68], [0.2, 11.72], [0.22, 11.8], [0.46, 11.84], [0.48, 11.98], [0.56, 12.04], [0.58, 12.12], [-0.25, 12.13]], TRIM); ledge(W, path, [[0.58, 12.12], [0.6, 12.125], [0.59, 12.15], [-0.05, 12.22], [-0.2, 12.22], [-0.2, 12.12]], LEAD);
  ledge(W, path, [[-0.25, 20.1], [0.05, 20.12], [0.06, 20.2], [0.02, 20.22], [0.02, 20.36], [0.1, 20.4], [0.12, 20.42], [0.12, 20.5], [0.2, 20.53], [0.46, 20.56], [0.48, 20.7], [0.55, 20.76], [0.58, 20.86], [-0.25, 20.87]], TRIM); ledge(W, path, [[0.58, 20.86], [0.6, 20.865], [0.59, 20.89], [-0.05, 20.98], [-0.2, 20.98], [-0.2, 20.86]], LEAD); for (const [p, q] of legs) teeth(W, p, q, (g, l) => g.detail(0.08, () => { g.dentils(TRIM, 0.05, l - 0.05, 20.41, 20.5, 0.1, 0.19, 0.24, 0.13); }));
  // main ledge, ending at the flanks of the tower
  const top: Pt[] = [[-0.3, 23.42], [0.05, 23.44], [0.07, 23.52], [0.03, 23.55], [0.03, 23.7], [0.12, 23.74], [0.14, 23.88], [0.22, 23.92], [0.24, 24.02], [0.8, 24.08], [0.82, 24.12], [0.84, 24.34], [0.92, 24.42], [0.98, 24.56], [-0.3, 24.57]], cap: Pt[] = [[0.98, 24.56], [1.0, 24.565], [0.99, 24.6], [-0.5, 24.76], [-0.6, 24.56]];
  const runs: Array<[Pt[], number]> = [[[V0, go(V0, VD, a), go(V0, VD, a, OUT), go(V0, VD, LV - 0.42, OUT)], 0.695], [[go(M0, MD, TR + 0.42, OUT), go(M0, MD, b, OUT), go(M0, MD, b), M9], 0.7425]];
  for (const [r, step] of runs) { ledge(W, r, top, TRIM); ledge(W, r, cap, LEAD); for (const [p, q] of [[r[0], r[1]], [r[2], r[3]]] as Array<[Pt, Pt]>) teeth(W, p, q, (g, l) => { g.detail(0.1, () => g.dentils(TRIM, 0.04, l - 0.04, 23.76, 23.87, 0.12, 0.21, 0.27, 0.15)); const n = Math.max(1, Math.round(l / step)); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * l) / n; g.box(TRIM, x - 0.11, x + 0.11, 23.93, 24.08, 0.2, 0.66, true); g.box(TRIM, x - 0.13, x + 0.13, 24.04, 24.09, 0.2, 0.74, true); } }); }
};
// ---------------------------------------------------------------- roof of the height data without the pyramid that stands there for the helmet
const TILE: Mat = 'tile#70605a', FIRE = '#b5ada0';
const face = (W: Part, m: Mat, r: V3[]): void => { const t = earcut(r.flatMap(([x, , z]) => [x, z])); for (let i = 0; i < t.length; i += 3) W.up(m, r[t[i]], r[t[i + 1]], r[t[i + 2]]); };
const DORMERS: Array<[number, number, number, number, number, number, number]> = [[217.66, -687.68, -1.49, 1.07, 2.24, 1.5, 25.12], [217.8, -685.04, -1.49, 1.55, 2.24, 1.5, 25.06], [218.03, -682.25, -1.49, 1.28, 2.24, 1.5, 25.06], [216.82, -701.24, -1.49, 1, 3.43, 2.3, 24.94], [216.67, -703.86, -1.49, 1.1, 1.6, 2.12, 25.08], [215.58, -708.6, -1.45, 1.04, 2.02, 1.5, 25.08], [234.01, -683.88, 0.7, 1.4, 2.6, 2.32, 24.97], [240.51, -689.38, 0.7, 1.4, 3.1, 2.31, 24.96], [227.52, -678.37, 0.7, 1.4, 2.3, 2.29, 24.98], [230.3, -680.8, 0.7, 1.3, 2.9, 2.2, 25.07], [237.2, -686.6, 0.7, 1.3, 2.9, 2.14, 25.11]];
const roof = (W: Part): void => {
  face(W, TILE, [[225.76, 24.5, -673.85], [245.3, 24.5, -690.47], [240.71, 29.49, -695.98], [224.01, 29.6, -681.8], [222.32, 28.3, -677.92]]); face(W, TILE, [[213.27, 24.5, -710.53], [216.18, 24.5, -677.9], [221.86, 28.15, -678.61], [222.32, 28.3, -677.92], [224.01, 29.6, -681.8], [223.4, 29.55, -686.36], [222.13, 28.81, -686.84], [222.03, 28.93, -690.24], [222.72, 29.46, -690.97], [220.28, 29.46, -711.22]]);
  face(W, TILE, [[220.28, 29.46, -711.22], [222.72, 29.46, -690.97], [224.22, 28.42, -692.53], [228.07, 25.67, -695.63], [229.03, 25.05, -695.68], [228.73, 24.96, -699.15]]); face(W, TILE, [[240.71, 29.48, -695.98], [237.25, 25.77, -700.13], [230.35, 25.73, -694.34], [229.43, 24.83, -695.28], [229.07, 25.14, -694.38], [231.88, 28.24, -690.86], [228.03, 28.15, -687.76], [226.96, 26.97, -689.11], [224.01, 29.48, -681.8]]); face(W, TILE, [[228.73, 24.96, -699.15], [220.28, 29.46, -711.22], [223.96, 26.74, -711.58], [227.62, 24.01, -711.94]]); face(W, TILE, [[223.4, 29.48, -686.36], [224.01, 29.48, -681.8], [226.96, 26.97, -689.11]]);
  // between the wings and the tower
  const B = 'metal#6f7472', bl = go(FO, FD, -1.7, -5.3), br = go(FO, FD, 1.7, -5.3), l = go(V0, VD, LV - 0.3), r = go(M0, MD, TR + 0.3); face(W, B, [[216.18, 24.5, -677.9], [l[0], 24.6, l[1]], [bl[0], 26.1, bl[1]], [221.86, 28.15, -678.61]]); face(W, B, [[r[0], 24.6, r[1]], [225.76, 24.5, -673.85], [222.32, 28.3, -677.92], [br[0], 26.1, br[1]]]); face(W, B, [[bl[0], 26.1, bl[1]], [br[0], 26.1, br[1]], [222.32, 28.3, -677.92], [221.86, 28.15, -678.61]]);
  for (const [x, z, ry, d, w, h, y] of DORMERS) { const q = new Part(), e = w / 2, n = Math.max(1, Math.round(w / 1.15)); q.box('metal#7b807e', -e, e, y - 0.6, y + h * 0.82, -d / 2 - 0.8, d / 2, true); q.box('metal#676c6a', -e - 0.1, e + 0.1, y + h * 0.82, y + h * 0.82 + 0.1, -d / 2 - 1.0, d / 2 + 0.12, true); for (let k = 0; k < n; k++) sash(q, -e + (w * (k + 0.5)) / n, y + 0.28, 0.78, h * 0.82 - 0.45, d / 2 + 0.01, Math.round(x + k), { cross: 0.7 }); W.add(q, x, 0, z, ry); }
  for (const [x, z, ry, l2, w, y0, y1] of [[222.29, -681.62, 1.48, 2.8, 0.55, 27.8, 30.0], [224.4, -681.6, -0.7, 2.6, 0.9, 28, 30.7], [221.73, -687.15, 1.48, 2.6, 0.8, 27.6, 30.1], [222.0, -692.74, 1.48, 3.6, 0.6, 28, 30.4], [219.8, -709.4, 1.48, 1.4, 0.8, 28, 30.4], [230.9, -687.6, -0.7, 5.2, 0.8, 27.6, 30.6], [234.4, -690.6, -0.7, 3.0, 1.0, 28, 30.7], [238.3, -693.6, -0.7, 2.8, 0.6, 28, 30.7]]) { const c = new Part(); c.box(FIRE, -l2 / 2, l2 / 2, y0, y1, -w / 2, w / 2, true); c.box('#8d867b', -l2 / 2 - 0.06, l2 / 2 + 0.06, y1 - 0.12, y1, -w / 2 - 0.06, w / 2 + 0.06, true); for (let k = 0; k < Math.floor(l2 / 0.55); k++) c.lathe('#8a5b47', [[0.11, y1], [0.1, y1 + 0.42]], -l2 / 2 + 0.3 + k * 0.55, 0, 8); W.add(c, x, 0, z, ry); }
};
/** from places on the map to the first line of the plan */
export const home = (p: Part, W: Part, [ax, az]: Pt, [bx, bz]: Pt): void => { const l = Math.hypot(bx - ax, bz - az), [ux, uz] = [(bx - ax) / l, (bz - az) / l]; p.add(W, -(ax * ux + az * uz), 0, ax * uz - az * ux, Math.atan2(uz, ux)); };
pieces.marcaurel5 = (p) => {
  const W = new Part(); side(W, V0, VB, [[-1.89, -1.48, -1.13, -0.81, -0.5, -0.2, 0.13, 0.38], [-1.81, -1.46, -1.1, -0.82, -0.52, -0.22, 0.1, 0.36]], vorlauf); side(W, MA, M9, [[0.33, 0.14, -0.04, -0.2, -0.42, -0.66, -0.82, -1.12], [0.34, 0.15, -0.04, -0.2, -0.42, -0.66, -0.82, -1.08]], marcAurel); side(W, L, R, [[0.39, 0.35], [0.44, 0.4]], (g, l) => { const q = new Part(); narrow(q, l / 2, 0.38); g.add(q, l / 2, 0, 0); }); W.on(L, R, (g, l) => { const q = new Part(); helmet(q, l / 2); g.add(q, l / 2, 0, 0); }); around(W); roof(W); home(p, W, V0, [216.18, -677.9]);
};
const E = Array.from({ length: 21 }, (_, i) => i + 1);
export const fronts: FrontPlan[] = [
  { house: 'context-2733', photos: ['commons:Marc-Aurel-Strasse 5.jpg', 'commons:Wien 01 Vorlaufstraße 02 a.jpg'], shop: -1, open: true, wall: WALL, trim: TRIM, sashes: 'sash#d3d2cb', rows: [NONE], top: 24.3, clear: 1.4, bare: E, lines: E.map((e) => ({ edges: [e], at: [0.5] })), members: [place(0, 32.76, []).put('marcaurel5')] },
];

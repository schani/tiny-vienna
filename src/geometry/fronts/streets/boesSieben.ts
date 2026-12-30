import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { ashlar, boss, line, type Ends } from './boesKit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { frieze, sprig, veil } from './opernPieces';
import { corbels, field, shell, steps } from './ringPieces';
import { grate, ringRow } from './schillerPieces';
import { house, pipe, type Side } from './viertelKit';

/** Bösendorferstraße 7 and Akademiestraße 10: light plaster with strips of rough blocks at its corner and ends, bows over the first floor, gables over the second, small heads over the third, a pyramid of glass on the corner of the roof. After street pictures of 2017, see photos.md. */

const W: Mat = '#cfcac1', S: Mat = '#d5d0c7', R: Mat = '#ccc6bb', FOOT: Mat = '#c0b5a4', LEAD: Mat = 'metal#8d959b', BROWN: Mat = 'sash#6a432f', BLUE: Mat = '#1f2340', TOP = 23.1, C = 0.382, OUT = 1.04;
const V: Pt2[] = [[7.72, 10.45], [12.72, 15.3], [17.2, 19.1]], H = [0.62, 0.58, 0.55];
/** courses of the rough strips: ground floor, below the sills, first floor, upper floors */
const COURSES = [...Array.from({ length: 10 }, (_, k) => 2.29 + k * C), 7.1, ...Array.from({ length: 12 }, (_, k) => 7.74 + k * 0.379), ...Array.from({ length: 21 }, (_, k) => 12.74 + k * 0.379)];
const strip = (q: Part, x: number, s: 1 | -1, turn: { a?: boolean; b?: boolean } = {}): void => { for (const [k, y] of COURSES.entries()) { const w = k % 2 ? OUT : OUT - 0.1; boss(q, R, s > 0 ? x : x - w, s > 0 ? x + w : x, y + 0.012, y + C - 0.012, 0.09, { ...turn, seed: k }); } };
/** scroll that hangs down the wall in small leaves */
const console = (q: Part, x: number, y0: number, y1: number, d: number): void => { bracket(q, S, x, y0, y1, 0, d, 0.2); q.detail(0.1, () => { for (let k = 0; k < 4; k++) q.ball(S, [x, y0 - 0.06 - k * 0.13, 0.06], [0.075 - k * 0.012, 0.085, 0.05 - k * 0.006], 5); }); };
const frame = (q: Part, x: number, h: number, lo: number, hi: number, w = 0.17): void => { for (const s of [-1, 1]) { const a = x + s * (h + w / 2); q.box(S, a - w / 2, a + w / 2, lo, hi + w, 0, 0.07); q.box(S, x + s * (h + w) - 0.03, x + s * (h + w) + 0.03, lo, hi + w, 0, 0.11); } q.box(S, x - h, x + h, hi, hi + w, 0, 0.07); q.box(S, x - h - w - 0.03, x + h + w + 0.03, hi + w, hi + w + 0.06, 0, 0.12); };
const axis = (q: Part, x: number): void => {
  // first floor: ring with a rose under the sill, scrolls, a bow with a shell in it
  let [lo, hi] = V[0]; q.box(S, x - 0.98, x + 0.98, 7.08, 7.5, 0, 0.09); q.box(S, x - 1.04, x + 1.04, 7.5, 7.6, 0, 0.2, true); q.box(S, x - 1.08, x + 1.08, 7.6, 7.72, 0, 0.27, true); q.arc(S, x, 7.29, 0.12, 0.165, 0.09, 0.125, 0, Math.PI * 2, 14); rosette(q, S, x, 7.29, 0.09, 0.1); for (const s of [-1, 1]) q.box(S, x + s * 0.86 - 0.1, x + s * 0.86 + 0.1, 7.1, 7.5, 0.09, 0.13);
  frame(q, x, H[0], lo, hi); for (const s of [-1, 1]) { q.box(S, x + s * 0.93 - 0.13, x + s * 0.93 + 0.13, lo, 11.3, 0, 0.05); console(q, x + s * 0.93, 10.5, 11.3, 0.36); } q.box(S, x - 0.8, x + 0.8, 10.7, 11.3, 0, 0.04); field(q, S, x - 0.79, x + 0.79, 10.86, 11.22, 0.065, 0.035); ringRow(q, S, x - 0.74, x + 0.74, 11.04, 0.24, 0.25, 0.04); q.dentils(S, x - 0.8, x + 0.8, 11.22, 11.3, 0, 0.12, 0.1);
  q.box(S, x - 1.12, x + 1.12, 11.3, 11.4, 0, 0.32, true); q.box(S, x - 1.12, x + 1.12, 11.4, 11.58, 0, 0.26); for (const s of [-1, 1]) { const e = x + s * 0.94; q.box(S, e - 0.2, e + 0.2, 11.3, 11.42, 0, 0.42, true); q.box(S, e - 0.25, e + 0.25, 11.42, 11.6, 0, 0.5, true); } shell(q, S, x, 11.58, 1.2, 0.5, 0.47, 0.17); shell(q, LEAD, x, 11.75, 1.22, 0.5, 0.5, 0.03); shell(q, S, x, 11.54, 1.02, 0.42, 0.34, 0.12);
  q.detail(0.1, () => { for (let k = 0; k < 7; k++) { const a = Math.PI * (0.12 + (0.76 * k) / 6); q.limb(S, [x, 11.6, 0.05], [x + Math.cos(a) * 0.25, 11.6 + Math.sin(a) * 0.3, 0.07], 0.02, 0.045, 4); } q.ball(S, [x, 11.62, 0.08], [0.07, 0.06, 0.05], 5); }); sprig(q, S, x, 11.66, 1.2, 0.16, 0.03);
  // second floor: gable on scrolls
  [lo, hi] = V[1]; q.box(S, x - 1.02, x + 1.02, 12.5, 12.6, 0, 0.18, true); q.box(S, x - 1.06, x + 1.06, 12.6, 12.72, 0, 0.25, true); frame(q, x, H[1], lo, hi, 0.16); for (const s of [-1, 1]) { q.box(S, x + s * 0.88 - 0.12, x + s * 0.88 + 0.12, lo, 15.98, 0, 0.05); console(q, x + s * 0.88, 15.3, 15.98, 0.34); } q.box(S, x - 0.76, x + 0.76, 15.52, 15.98, 0, 0.04);
  q.box(S, x - 1.08, x + 1.08, 15.98, 16.07, 0, 0.34, true); for (const s of [-1, 1]) { const e = x + s * 0.89; q.box(S, e - 0.19, e + 0.19, 15.98, 16.08, 0, 0.42, true); q.box(S, e - 0.24, e + 0.24, 16.08, 16.2, 0, 0.5, true); } q.box(S, x - 1.12, x + 1.12, 16.07, 16.2, 0, 0.4, true);
  { const e = 1.16, u = 0.6, t = 0.17, a = 16.2; for (const s of [-1, 1]) q.prism(S, s > 0 ? [[x, a + u - t], [x + e, a], [x + e, a + 0.06], [x, a + u + 0.04]] : [[x - e, a], [x, a + u - t], [x, a + u + 0.04], [x - e, a + 0.06]], 0, 0.46); q.prism(S, [[x - e * 0.8, a], [x + e * 0.8, a], [x, a + u - 0.1]], 0, 0.12); q.prism(R, [[x - e * 0.5, a + 0.07], [x + e * 0.5, a + 0.07], [x, a + u - 0.2]], 0.12, 0.125); for (const s of [-1, 1]) { const p: V3[] = [[x, a + u + 0.045, 0.49], [x + s * (e + 0.03), a + 0.065, 0.49], [x + s * (e + 0.03), a + 0.065, 0], [x, a + u + 0.045, 0]]; if (s > 0) q.quad(LEAD, p[0], p[1], p[2], p[3]); else q.quad(LEAD, p[1], p[0], p[3], p[2]); } }
  // third floor: feet under the sill, the lintel rises to a head
  [lo, hi] = V[2]; for (const s of [-1, 1]) { q.box(S, x + s * 0.68 - 0.1, x + s * 0.68 + 0.1, 16.82, 17.02, 0, 0.1); q.dentils(S, x + s * 0.68 - 0.1, x + s * 0.68 + 0.1, 16.76, 16.82, 0, 0.12, 0.07); } steps(q, S, x - 0.84, x + 0.84, 17.02, [[0.08, 0.14], [0.1, 0.22]]);
  for (const s of [-1, 1]) { const a = x + s * (H[2] + 0.09); q.box(S, a - 0.09, a + 0.09, lo, hi, 0, 0.07); q.box(S, x + s * (H[2] + 0.2) - 0.03, x + s * (H[2] + 0.2) + 0.03, lo, hi + 0.12, 0, 0.1); q.box(S, x + s * 0.8 - 0.05, x + s * 0.8 + 0.05, hi - 0.25, hi + 0.12, 0, 0.09); } q.prism(S, [[x - 0.85, hi], [x + 0.85, hi], [x + 0.85, hi + 0.14], [x + 0.22, hi + 0.28], [x - 0.22, hi + 0.28], [x - 0.85, hi + 0.14]], 0, 0.08); for (const s of [-1, 1]) q.prism(S, s > 0 ? [[x + 0.2, hi + 0.27], [x + 0.88, hi + 0.13], [x + 0.88, hi + 0.2], [x + 0.2, hi + 0.35]] : [[x - 0.88, hi + 0.13], [x - 0.2, hi + 0.27], [x - 0.2, hi + 0.35], [x - 0.88, hi + 0.2]], 0, 0.15);
  q.prism(S, [[x - 0.13, hi - 0.04], [x + 0.13, hi - 0.04], [x + 0.19, hi + 0.42], [x - 0.19, hi + 0.42]], 0, 0.16); mask(q, S, x, hi + 0.3, 0.16, 0.4); q.detail(0.1, () => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) q.ball(S, [x + s * (0.2 + k * 0.07), hi + 0.36 - k * 0.1, 0.13], [0.07, 0.07, 0.06], 5); });
};
/** window of the ground floor between rough blocks */
const low = (q: Part, x: number, k: number): void => {
  const h = 0.62, lo = 2.85, hi = 5.33; for (const s of [-1, 1]) { const a = x + s * (h + 0.1); q.box(S, a - 0.1, a + 0.1, lo, hi, 0, 0.05); q.box(S, x + s * (h + 0.23) - 0.03, x + s * (h + 0.23) + 0.03, lo, hi + 0.2, 0, 0.07); for (const y of [3.05, 3.815, 4.58]) { const e = x + s * (h + 0.32); boss(q, R, e - 0.19, e + 0.19, y, y + 0.375, 0.13, { seed: k + y }); } }
  q.box(S, x - h - 0.26, x + h + 0.26, hi, hi + 0.2, 0, 0.06); q.box(S, x - h - 0.26, x + h + 0.26, hi + 0.2, hi + 0.28, 0, 0.1); boss(q, R, x - h - 0.5, x - h + 0.08, hi + 0.22, hi + 0.66, 0.14, { seed: k }); boss(q, R, x + h - 0.08, x + h + 0.5, hi + 0.22, hi + 0.66, 0.14, { seed: k + 2 }); q.prism(R, [[x - 0.16, hi + 0.08], [x + 0.16, hi + 0.08], [x + 0.21, hi + 0.22], [x - 0.21, hi + 0.22]], 0, 0.13); boss(q, R, x - 0.21, x + 0.21, hi + 0.22, hi + 0.66, 0.16, { seed: k + 5 });
  steps(q, S, x - h - 0.24, x + h + 0.24, 2.7, [[0.06, 0.14], [0.09, 0.2]]); q.box(S, x - h - 0.18, x + h + 0.18, 2.44, 2.7, 0, 0.09); for (const s of [-1, 1]) boss(q, R, x + s * (h + 0.32) - 0.17, x + s * (h + 0.32) + 0.17, 2.34, 2.7, 0.12, { seed: k + s });
};
/** foot of rough upright blocks between `x0` and `x1` */
const foot = (q: Part, x0: number, x1: number, turn: { a?: boolean; b?: boolean }): void => { const n = Math.max(1, Math.round((x1 - x0) / 0.62)), u = (x1 - x0) / n; for (let k = 0; k < n; k++) boss(q, R, x0 + k * u + (k ? 0.012 : 0), x0 + (k + 1) * u - (k < n - 1 ? 0.012 : 0), 0.93, 1.6, 0.11, { a: turn.a && !k, b: turn.b && k === n - 1, seed: k + x0 }); };
const LEDGE: Pt2[] = [[0, 1.6], [0.12, 1.62], [0.12, 1.72], [0.24, 1.78], [0.24, 1.9], [0.19, 1.93], [0.12, 2.12], [0.12, 2.2], [0, 2.28]], SMOOTH: Pt2[] = [[0, 0.8], [0.09, 0.82], [0.09, 0.88], [0, 0.93]];
const body = (q: Part, L: number, X: number[], e: Ends, seed: number, P: Pt2[] = line(L, e)): void => {
  const run = (l: Pt2[], m: Mat = S): void => q.run(P, l, m);
  run([[0, 6.1], [0.05, 6.12], [0.05, 6.28], [0.12, 6.34], [0.2, 6.46], [0.2, 6.53], [0.42, 6.62], [0.42, 6.8], [0.5, 6.86], [0.53, 6.97], [0, 7.09]]); run([[0, 7.48], [0.06, 7.5], [0.14, 7.58], [0.14, 7.68], [0, 7.73]]); run([[0, 12.28], [0.05, 12.3], [0.05, 12.42], [0.1, 12.46], [0.17, 12.58], [0.17, 12.67], [0, 12.73]]);
  run([[0, 20.72], [0.05, 20.74], [0.05, 20.92], [0.13, 21.0], [0.13, 21.06], [0, 21.08]]); frieze(q, S, 0.1, L - 0.1, 21.29, 0.36, 0.01, 0.42); run([[0, 21.5], [0.1, 21.52], [0.16, 21.62], [0.16, 21.66], [0, 21.67]]); q.dentils(S, 0, L, 21.67, 21.8, 0, 0.17, 0.135); run([[0, 21.8], [0.2, 21.81], [0.2, 21.87], [0, 21.88]]); corbels(q, S, 0, L, 21.88, 22.36, 0.74, 0.87, 0.3); run([[0, 22.36], [0.8, 22.37], [0.8, 22.5], [0.86, 22.54], [0.86, 22.72], [0.95, 22.9], [0.98, 23.0], [0, TOP]]); run([[0.99, 22.98], [1.0, 23.03], [0, TOP + 0.06]], 'metal#6d747a');
  q.box('metal#77797a', 0, L, TOP - 0.1, TOP + 0.45, -0.7, 0.02); for (const x of X) axis(q, x); veil(q, X, V.map(([a, b], i): [number, number, number] => [a, b, H[i] * 1.9]), seed);
};
/** pyramid of glass with its top cut off */
const crown = (q: Part, x0: number, x1: number, z0: number, z1: number): void => {
  const a = 24.05, b = 26.4, t = 1.5; q.box('#cfccc4', x0 - 0.1, x1 + 0.1, 22.8, a, z1 - 0.1, z0 + 0.1, true); const lo: V3[] = [[x0, a, z0], [x1, a, z0], [x1, a, z1], [x0, a, z1]], hi: V3[] = [[x0 + t, b, z0 - t], [x1 - t, b, z0 - t], [x1 - t, b, z1 + t], [x0 + t, b, z1 + t]], G: Mat = 'sash#3f7c85', I: Mat = 'metal#59666a';
  for (let k = 0; k < 4; k++) { const j = (k + 1) % 4, mix = (p: V3, r: V3, f: number): V3 => [p[0] + (r[0] - p[0]) * f, p[1] + (r[1] - p[1]) * f, p[2] + (r[2] - p[2]) * f]; q.quad(G, lo[k], lo[j], hi[j], hi[k]); q.limb(I, lo[k], hi[k], 0.05, 0.05, 5); q.limb(I, hi[k], hi[j], 0.05, 0.05, 5); q.limb(I, mix(lo[k], hi[k], 0.27), mix(lo[j], hi[j], 0.27), 0.022, 0.022, 4); for (const f of [0.25, 0.5, 0.75]) q.limb(I, mix(lo[k], lo[j], f), mix(hi[k], hi[j], f), 0.022, 0.022, 4); } q.quad(I, hi[0], hi[1], hi[2], hi[3]);
};
const sign = (q: Part, x: number, y: number, l: string[]): void => { const h = l.length * 0.12 + 0.12; q.box('#d8d8d4', x - 0.5, x + 0.5, y - h / 2, y + h / 2, 0, 0.035); q.box(BLUE, x - 0.485, x + 0.485, y - h / 2 + 0.015, y + h / 2 - 0.015, 0, 0.042); for (const [k, s] of l.entries()) letters(q, '#e6e6e4', s, x, y + ((l.length - 1) / 2 - k) * 0.13, 0.1, 0.042, 0.88, 0.004, true); };
const plate = (q: Part, x: number, y: number, s: string, z = 0): void => { q.box(BLUE, x - 0.15, x + 0.15, y - 0.12, y + 0.12, 0, z + 0.03); letters(q, '#e6e6e4', s, x, y, 0.15, z + 0.03, 0.22, 0.008, true); };

/** thin joints in the smooth plaster of the ground floor */
const joints = (q: Part, L: number, holes: Hole[]): void => { const J: Mat = '#aaa59b'; ashlar(q, J, 0, L, [...holes].sort((a, b) => a.x - b.x), 2.29 + C, 6.05, C); q.detail(0.08, () => { for (let k = 0; k < 10; k++) for (let x = 0.6 + (k % 2) * 0.55; x < L; x += 1.1) if (!holes.some((h) => Math.abs(h.x - x) < h.w / 2 + 0.2)) q.box(J, x - 0.007, x + 0.007, 2.29 + k * C, 2.29 + (k + 1) * C, 0, 0.004); }); };

/** the corner part on Akademiestraße, up to the second strip of blocks, stands `D` before the wall */
const F = 9.36, D = 0.15, FORE: Pt2[] = [[0, -0.03], [0, 0], [F, 0], [F, -D]];
const LB = 30.81, XB = Array.from({ length: 9 }, (_, k) => 2.17 + k * ((LB - 4.32) / 8)), G = 3, GX = XB[G], LA = 23.76, XA = [4.35, 10.5, 13.52, 16.54, 19.56, 22.58], SASH: Partial<Hole> = { w: 1.24, lo: 2.85, hi: 5.33, as: 'sash', m: 'sash#573628', ring: 0, cols: 2, rows: 2, wedge: 0 };
const hs = (xs: number[]): Hole[] => xs.map((x) => ({ ...SASH, x } as Hole));
const south: Side = { edges: [3], L: LB, x: XB, holes: [...hs(XB.filter((_, i) => i !== G)), { x: GX, w: 1.9, lo: -1, hi: 4.75, arch: true, as: 'door', m: 'sash#4a3022', light: 'wood', ring: 0, deep: 0.6, wedge: 0 }], draw: (q) => {
  body(q, LB + D, XB, { b: 90 }, 4); joints(q, LB, south.holes!); strip(q, 0.02, 1); strip(q, LB + D, -1, { b: true }); for (const [i, x] of XB.entries()) if (i !== G) { low(q, x, i); q.box('#a59a88', x - 0.24, x + 0.24, 0.1, 0.74, 0, 0.075); q.detail(0.06, () => field(q, '#8f8576', x - 0.24, x + 0.24, 0.1, 0.74, 0.085, 0.03)); }
  const g0 = GX - 1.5, g1 = GX + 1.5; foot(q, 0, g0, {}); foot(q, g1, LB + D, { b: true }); for (const p of [[[0, 0], [g0, 0]], [[g1, 0], [LB + D, 0], [LB + D, -0.03]]] as Pt2[][]) { q.run(p, LEDGE, S); q.run(p, SMOOTH, FOOT); }
  // gate between rough blocks, like the windows beside it
  for (const s of [-1, 1]) { q.box(S, GX + s * 1.03 - 0.08, GX + s * 1.03 + 0.08, 0.5, 3.8, 0, 0.06); q.box(FOOT, GX + s * 1.23 - 0.28, GX + s * 1.23 + 0.28, -0.8, 0.9, 0, 0.16); for (let k = 0; k < 8; k++) { const w = k % 2 ? 0.2 : 0.28, e = GX + s * (1.0 + w); boss(q, R, e - w, e + w, 0.92 + k * 0.36, 0.92 + (k + 1) * 0.36 - 0.02, 0.13, { seed: k + s }); } } q.arc(S, GX, 3.8, 0.95, 1.12, 0, 0.07, 0, Math.PI, 20);
  for (let k = 0; k < 9; k++) { const a = Math.PI * (k / 9) + 0.02, b = Math.PI * ((k + 1) / 9) - 0.02; q.arc(R, GX, 3.8, 1.1, k % 2 ? 1.42 : 1.55, 0, k === 4 ? 0.2 : k % 2 ? 0.1 : 0.14, a, b, 2); } q.prism(S, [[GX - 0.16, 4.72], [GX + 0.16, 4.72], [GX + 0.26, 5.6], [GX - 0.26, 5.6]], 0, 0.24); plate(q, GX, 5.2, '7', 0.24);
  sign(q, XB[8] - 1.62, 3.0, ['1., Bösendorfer-', 'straße']); pipe(q, 0.12, 21.6, 'metal#c6c0b4');
} };
const east: Side = { edges: [4], L: LA, x: XA, fore: [[0, F, D]], holes: [...hs(XA), ...XA.slice(1).map((x): Hole => ({ x, w: 1.1, lo: 0.3, hi: 1.56, as: 'none', open: true, ring: 0 }))], draw: (q) => {
  q.on([0, D], [F, D], (g) => { body(g, F, [XA[0]], {}, 1, FORE); joints(g, F, east.holes!.slice(0, 1)); strip(g, 0, 1, { a: true }); strip(g, F, -1, { b: true }); low(g, XA[0], 3); foot(g, 0, F, { a: true, b: true }); g.run(FORE, LEDGE, S); g.run(FORE, SMOOTH, FOOT); sign(g, 1.75, 3.65, ['1., Akademiestraße']); });
  q.on([F, 0], [LA, 0], (g, l) => { body(g, l, XA.slice(1).map((x) => x - F), {}, 2); joints(g, l, east.holes!.slice(1, 6).map((h) => ({ ...h, x: h.x - F }))); g.run([[0, 0], [l, 0]], LEDGE, S); g.run([[0, 0], [XA[1] - F - 0.6, 0]], SMOOTH, FOOT); });
  for (const [i, x] of XA.entries()) if (i) low(q, x, i + 3); for (let i = 1; i < 6; i++) { const x = XA[i], e = i < 5 ? XA[i + 1] - 0.62 : LA; foot(q, x + 0.62, e, {}); q.run([[x + 0.6, 0], [e + 0.02, 0]], SMOOTH, FOOT); q.box('#2b2a28', x - 0.55, x + 0.55, 0.3, 1.56, -0.42, -0.38); q.box(FOOT, x - 0.6, x + 0.6, -1.2, 0.3, -0.4, 0.055, true); for (const y of [0.3, 0.92]) grate(q, x - 0.54, x + 0.54, y, 0.62, -0.06, 'iron#5d6163'); }
  plate(q, 15.03, 5.0, '10', 0.015); crown(q, 1.5, 7.2, -1.5, -7.2);
} };
export const Boes7 = house({ key: 'boes7', house: 'context-467', photos: ['kartaview:31131859', 'kartaview:31131860', 'kartaview:31131861', 'kartaview:31131862', 'kartaview:31131863', 'commons:Wien 01 Akademiestraße a.jpg'], top: TOP, foot: 7.1, wall: W, trim: S, base: W, rough: W, sashes: BROWN, members: [], ground: { foot: [0.8, 0.05, FOOT] }, rows: plainRow([[7.1, 12.45, ...V[0]], [12.45, 16.9, ...V[1]], [16.9, TOP, ...V[2]]] as Array<[number, number, number, number]>, { w: 1.24, frame: 0, sill: false, sash: [2, 2], face: 'joints', course: C, len: 1.15, deep: 0.02 }, [{}, { w: 1.16 }, { w: 1.1 }]), sides: [south, east] });

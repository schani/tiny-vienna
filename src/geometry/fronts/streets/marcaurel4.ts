import earcut from 'earcut';
import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { chance, type Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { go, home, ledge, unit } from './marcaurel5';
import { side } from './seitenstettenhof';
import { wide } from './wollzeileOdd';

/** Marc-Aurel-Straße 4, corner of the Sterngasse: a block clad in blue glass and, before it, a white front with green glass parapets over the drive of the garage. See marcaurel4.photos.md. */
export const pieces: Pieces = {};
const WHITE = '#c9c5bd', LEADY: Mat = 'metal#4c4d4d', SLAB = '#bdbbb5', EDGE = '#96948e', GREY = '#77736c', STONE = '#8d877c', NIGHT = '#1d1c1b', BLUE: Mat = 'glass#182d57', SEAM = '#0d1830', PALE: Mat = 'sash#c8c9c5', STEEL: Mat = 'metal#a4a9a8', DARK: Mat = 'sash#474b4d', GREEN: Mat = 'clear#3f858c', NAVY: Mat = 'sash#1d2e63', SNOW: Mat = 'sash#d9d9d5', BLACK: Mat = 'sash#1b1b1c';
const S0: Pt = [235.5, -629.52], K: Pt = [214.05, -639.56], M1: Pt = [207.16, -631.22], SD = unit(S0, K), MD = unit(K, M1), LS = 23.68, LM = 10.82;
/** storeys, foot of the blue glass, white front: its right end and how far it stands before the blue wall; left end of the blue storey over it */
const ST = 3.145, FOOT = 2.98, SOFFIT = 25.16, WX = 19.27, OUT = 0.62, ROOF = 22.6, BX = 12.05, BACK = -2.3;
const T = (k: number): number => 5.86 + ST * k, AX = Array.from({ length: 9 }, (_, i) => 1.31 + i * 2.014);
type V3 = [number, number, number];

/** the inside of a box open to the street */
const inner = (g: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, up: Mat = m, down: Mat = m): void => {
  g.flat(m, x0, x1, y0, y1, z0); g.quad(m, [x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]); g.quad(m, [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]);
  g.quad(up, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]); g.quad(down, [x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]);
};
/** sheets of blue glass on point fixings between the cuts; each hangs a hair out of true, so that the mirrored houses break at the joints */
const sheets = (g: Part, xs: number[], ys: number[], skip: (x: number, y: number) => boolean, seed: number): void => {
  const j = 0.007; for (let i = 0; i + 1 < xs.length; i++) for (let k = 0; k + 1 < ys.length; k++) {
    const [a, b, c, d] = [xs[i], xs[i + 1], ys[k], ys[k + 1]]; if (skip((a + b) / 2, (c + d) / 2)) continue; const n = seed + i * 31 + k * 7, z = (t: number): number => 0.004 + chance(n, t) * 0.007;
    g.quad(BLUE, [a + j, c + j, z(1)], [b - j, c + j, z(2)], [b - j, d - j, z(3)], [a + j, d - j, z(4)]); g.detail(0.03, () => { for (const [u, s] of [[a, 1], [b, -1]]) for (const [v, t] of [[c, 1], [d, -1]]) g.box(STEEL, u + s * 0.1 - 0.018, u + s * 0.1 + 0.018, v + t * 0.1 - 0.018, v + t * 0.1 + 0.018, 0, 0.022); });
  }
};
const cutsY = Array.from({ length: 7 }, (_, k) => [T(k) - 1.25, T(k)]).flat();
/** window of the blue wall in a pale box frame, with a rail before the glass */
const boxed = (g: Part, x: number, w: number, lo: number, hi: number, two: boolean, seed: number): void => {
  const e = w / 2, b = 0.1, z = -0.34, p = 0.05; for (const s of [-1, 1]) g.box(PALE, s < 0 ? x - e : x + e - b, s < 0 ? x - e + b : x + e, lo, hi, z, p); g.box(PALE, x - e + b, x + e - b, lo, lo + b, z, p, true); g.box(PALE, x - e + b, x + e - b, hi - b, hi, z, p, true);
  const [l, r, y0, y1] = [x - e + b, x + e - b, lo + b, hi - b], F: Mat = 'sash#b4b5b0', glass = (a: number, c: number, k: number): void => g.pane({ x: (a + c) / 2, w: c - a, lo: y0, hi: y1 }, z + 0.03, F, 1, 1, 0.06, ['#39444a', '#4a5558', '#333d43'][k % 3]);
  if (two) { glass(l, x + 0.03, seed); glass(x + 0.03, r, seed + 1); g.box(F, x - 0.03, x + 0.09, y0, y1, z + 0.03, z + 0.1); } else { glass(l, r - 0.24, seed); g.box(F, r - 0.24, r, y0, y1, z, z + 0.08); }
  const c = lo + b + (hi - lo - 2 * b) * 0.45, n = Math.round((r - l) / 0.125); g.box(PALE, l, r, c - 0.04, c, -0.1, -0.06, true); g.box(PALE, l, r, y0 + 0.07, y0 + 0.1, -0.095, -0.065, true); g.detail(0.025, () => { for (let k = 1; k < n; k++) { const u = l + ((r - l) * k) / n; g.box(PALE, u - 0.011, u + 0.011, y0 + 0.1, c - 0.04, -0.09, -0.07); } });
};
const M: Array<[number, number, boolean]> = [[2.56, 1.24, false], [5.46, 2.5, true], [8.38, 1.24, false]];

/** light box that stands out over the pavement, the same on both faces */
const lamp = (g: Part, y: number, draw: (q: Part) => void): void => {
  const s = new Part(), e = 0.5, h = 0.61; s.box('sash#cfcfca', -e, e, y - h, y + h, -0.1, 0.1, true); for (const f of [0, 1]) { const q = new Part(); for (const [a, b, c, d] of [[-e, e, h - 0.035, h], [-e, e, -h, -h + 0.035], [-e, -e + 0.035, -h, h], [e - 0.035, e, -h, h]]) q.box(STEEL, a, b, c, d, 0.09, 0.115, true); draw(q); s.add(q, 0, y, 0, f * Math.PI); }
  g.add(s, 0.95, 0, 0.66, Math.PI / 2); for (const t of [-0.34, 0.34]) g.box(STEEL, 0.92, 0.98, y + t - 0.025, y + t + 0.025, 0, 0.18, true);
};
const Z = 0.112;
const boxes = (g: Part): void => {
  lamp(g, 9.48, (q) => { q.flat(SNOW, -0.47, 0.47, -0.58, 0.58, 0.102); wide(q, NAVY, 'HAYS', 0, 0.06, 0.2, 0.66, Z, 0.003); for (const [y, w] of [[-0.06, 0.5], [-0.13, 0.36]]) q.flat('sash#7d8799', -0.33, -0.33 + w, y, y + 0.03, Z); });
  lamp(g, 8.01, (q) => { q.flat(SNOW, -0.47, 0.47, -0.58, 0.58, 0.102); wide(q, 'sash#2f6b4b', 'EVA AIR', -0.08, 0.02, 0.13, 0.56, Z, 0.003); wide(q, 'sash#2f6b4b', 'CARGO', -0.12, -0.13, 0.09, 0.4, Z, 0.003); q.arc('sash#b87a2c', 0.33, 0.06, 0.07, 0.1, 0.105, 0.115, 0.4, 5.2, 10); });
  lamp(g, 6.54, (q) => { q.flat(SNOW, -0.47, 0.47, 0.24, 0.58, 0.102); q.flat('sash#2354a6', -0.47, 0.47, -0.36, 0.24, 0.102); q.flat(BLACK, -0.47, 0.47, -0.58, -0.36, 0.102); wide(q, NAVY, 'APCOA', 0, 0.32, 0.15, 0.74, Z, 0.003); for (const u of [-0.28, 0.02]) q.prism('sash#4f9a57', [[u, -0.54], [u + 0.16, -0.47], [u, -0.4]], 0.1, Z); });
  lamp(g, 5.07, (q) => { q.flat('sash#2354a6', -0.47, 0.47, -0.4, 0.58, 0.102); q.flat(BLACK, -0.47, 0.47, -0.58, -0.4, 0.102); q.prism(SNOW, [[-0.36, 0.3], [0, 0.44], [0, 0.52], [-0.36, 0.38]], 0.1, Z); q.prism(SNOW, [[0, 0.44], [0.36, 0.3], [0.36, 0.38], [0, 0.52]], 0.1, Z); q.box(SNOW, -0.17, -0.06, -0.24, 0.3, 0.1, Z); q.arc(SNOW, -0.02, 0.13, 0.07, 0.17, 0.1, Z, -Math.PI / 2, Math.PI / 2, 10); for (const y of [0.2, -0.04]) q.box(SNOW, -0.06, 0, y, y + 0.1, 0.1, Z); wide(q, 'sash#4f9a57', 'FREI', 0, -0.54, 0.1, 0.36, Z, 0.003); });
  lamp(g, 3.62, (q) => { q.flat(SNOW, -0.47, 0.47, -0.58, 0.58, 0.102); q.arc('sash#5b5a58', 0, 0.1, 0.33, 0.345, 0.1, Z, 0.3, Math.PI * 2 + 0.1, 26); wide(q, 'sash#5b5a58', 'W', 0, -0.04, 0.3, 0.36, Z, 0.003); q.arc('sash#5b5a58', -0.1, -0.36, 0.05, 0.06, 0.1, Z, 0.4, 5.6, 10); q.flat('sash#5b5a58', -0.26, 0.28, -0.44, -0.425, Z); });
};

/** front towards the Marc-Aurel-Straße, x from the corner */
const marc = (g: Part): void => {
  const holes = M.flatMap(([x, w, two]) => Array.from({ length: 7 }, (_, k): Win => ({ x, w, lo: T(k) - (two ? 2.52 : 2.08), hi: T(k) }))); g.wall(SEAM, 0.07, LM, FOOT, SOFFIT, holes, -0.06, 0.28);
  const xs = [0, 0.88, ...M.flatMap(([x, w]) => [x - w / 2, x + w / 2]), 9.98, LM], inWin = (x: number): number => M.findIndex(([u, w]) => Math.abs(x - u) < w / 2);
  sheets(g, xs, [FOOT, ...cutsY, SOFFIT], (x) => inWin(x) >= 0, 5); for (const [i, [x, w, two]] of M.entries()) { const h = two ? 2.52 : 2.08, c = [x - w / 2, x + w / 2]; sheets(g, c, [FOOT, T(0) - h], () => false, 70 + i); for (let k = 0; k < 7; k++) { sheets(g, c, [T(k), k < 6 ? T(k + 1) - h : SOFFIT], () => false, 80 + i * 9 + k); boxed(g, x, w, T(k) - h, T(k), two, i * 5 + k * 3); } }
  boxes(g);
  // shop in glass, the door stands near the corner
  const y = 2.84, z = -0.12, F: Mat = 'metal#8f9995', e = 7.18, lo = -0.42; g.shop('home', 0.06, e, lo, y - 0.08, z, { frame: F, unit: [0.06, e], seed: 23 }); g.box(F, 0, 7.6, y - 0.1, y, z - 0.03, z + 0.06, true); for (const u of [1.16, 2.2, 4.05, 5.68]) g.box(F, u - 0.02, u + 0.02, -0.6, y - 0.1, z, z + 0.035); for (const u of [0.0, 7.12]) g.box(F, u, u + 0.1, -1.6, y - 0.1, z - 0.04, z + 0.07); g.box('sash#a9bab4', 7.22, 7.6, -1.6, y - 0.1, z - 0.03, z + 0.02);
  g.box(F, 1.16, 2.2, 1.7, 1.76, z, z + 0.05, true); for (const u of [1.2, 2.13]) g.box(STEEL, u, u + 0.045, -0.45, 1.7, z, z + 0.045); g.limb(STEEL, [2.08, 0.35, z + 0.07], [2.08, 0.95, z + 0.07], 0.012, 0.012, 5); g.box('#8c8a84', 0, 7.6, -1.6, lo, z - 0.02, z + 0.03, true); g.arc('sash#c3cac6', 6.55, 0.72, 0.7, 0.72, z, z + 0.006, 0.5, Math.PI * 2 - 0.1, 30); wide(g, 'sash#c3cac6', 'W', 6.55, 0.42, 0.62, 0.74, z + 0.004, 0.003);
  // entrance of the house in stone
  const d: Win = { x: 9.1, w: 1.5, lo: -1.6, hi: 2.16 }; g.wall(STONE, 7.6, LM, -1.6, FOOT, [d], -0.04, 0.3); inner(g, '#7b766c', 8.35, 9.85, -1.6, 2.16, -1.3, -0.3, '#6f6b63', '#5d5a55'); g.box('#6b6862', 8.35, 9.85, -1.6, -0.1, -1.3, -0.1, true); g.pane({ x: 9.4, w: 0.86, lo: -0.08, hi: 2.1 }, -1.27, 'sash#3a3835', 1, 1, 0.07, '#2c3234'); g.box(STEEL, 9.05, 9.08, 0.7, 1.1, -1.22, -1.18); g.box('metal#8b8d8b', 8.352, 8.37, 0.95, 1.35, -0.75, -0.45); g.detail(0.02, () => { for (const y0 of [0.62, 1.64, 2.18]) for (const [a, b] of [[7.6, 8.33], [9.87, LM]]) g.flat('#5f5a52', a, b, y0, y0 + 0.012, -0.037); });
  wide(g, STEEL, 'MARC-AUREL-STRASSE 4', 9.1, 2.42, 0.12, 1.66, -0.04, 0.015); for (const [a, b, c, h, m] of [[7.72, 8.2, 1.78, 0.2, NAVY], [7.72, 8.2, 1.08, 0.44, SNOW], [7.72, 8.2, 0.4, 0.5, SNOW], [9.98, 10.72, 1.72, 0.4, STEEL], [9.98, 10.72, 1.05, 0.46, STEEL], [9.98, 10.72, 0.38, 0.5, STEEL]] as Array<[number, number, number, number, Mat]>) { g.box(m, a, b, c, c + h, -0.04, -0.015, true); g.detail(0.03, () => { g.flat(m === NAVY ? SNOW : a > 9 ? 'sash#3f6a56' : NAVY, a + 0.08, b - 0.2, c + h / 2 - 0.02, c + h / 2 + 0.04, -0.013); g.flat('sash#6d6f6e', a + 0.08, b - 0.12, c + h / 2 - 0.1, c + h / 2 - 0.08, -0.013); }); }
  g.box(BLACK, 9.4, 9.52, 2.72, 2.8, -0.04, 0.05, true); g.box(SLAB, 0, LM - 0.05, 2.86, 2.98, -0.1, 0.13, true); g.box(SLAB, LM - 0.2, LM - 0.05, 2.78, 3.12, 0, 0.17, true);
};

/** glass parapets of the white front, storey by storey: first and last axis of each */
const RAILS: Array<Array<[number, number]>> = [[[0, 2], [3, 3], [4, 5], [6, 8]], [[0, 1], [2, 3], [4, 5], [6, 6], [7, 8]], [[0, 0], [1, 2], [3, 5], [6, 8]], [[0, 1], [2, 2], [3, 4], [5, 7], [8, 8]], [[0, 1], [2, 3], [4, 4], [5, 6], [7, 8]], [[0, 2], [3, 5], [6, 6], [7, 8]]];
/** windows that stand ajar in the photographs */
const AJAR = ['010', '110', '111', '120', '311', '411', '415', '416', '514'];
const TW = (k: number): number => 5.76 + 3.165 * k, W = 1.12, H = 2.34;
const leaf = (g: Part, x: number, lo: number, hi: number, open: boolean, seed: number): void => {
  const z = -0.33, e = W / 2, b = 0.05; if (!open) { g.pane({ x, w: W, lo, hi }, z, DARK, 1, 1, b, ['#3b4347', '#474e50', '#565b5a'][seed % 3]); return; }
  g.flat('#23282a', x - e, x + e, lo, hi, z - 0.01); const [y, d] = [hi - 0.05, 0.2], q = (m: Mat, a: number, c: number, s: number, t: number, o: number): void => { const p = (u: number, v: number): V3 => [u, lo + v * (y - lo), z + 0.02 + v * d + o]; g.quad(m, p(a, s), p(c, s), p(c, t), p(a, t)); }; q('glass#4a5357', x - e + b, x + e - b, 0.03, 0.97, 0); for (const [a, c, s, t] of [[x - e, x + e, 0, 0.03], [x - e, x + e, 0.97, 1], [x - e, x - e + b, 0.03, 0.97], [x + e - b, x + e, 0.03, 0.97]]) q(DARK, a, c, s, t, 0.012);
  for (const s of [-1, 1]) { const u = x + s * (e - 0.002), t: V3[] = [[u, lo, z + 0.02], [u, y, z + 0.22], [u, y, z]]; g.tri(DARK, t[0], t[1], t[2]); g.tri(DARK, t[0], t[2], t[1]); }
};
const white = (whole: Part): void => {
  const g = new Part(); g.wall(WHITE, 0, WX, FOOT, ROOF, RAILS.flatMap((_, k) => AX.map((x): Win => ({ x, w: W, lo: TW(k) - H, hi: TW(k) }))), 0, 0.36); for (const [x, s] of [[0, -1], [WX, 1]]) if (s > 0) g.quad(WHITE, [x, FOOT, 0], [x, FOOT, -OUT], [x, ROOF, -OUT], [x, ROOF, 0]); else g.quad(WHITE, [x, FOOT, -OUT], [x, FOOT, 0], [x, ROOF, 0], [x, ROOF, -OUT]);
  RAILS.forEach((row, k) => { const t = TW(k); AX.forEach((x, i) => { leaf(g, x, t - H, t, AJAR.includes(`${k}1${i}`), k * 4 + i * 5); });
    for (const [i, j] of row) { const a = AX[i] - 0.72, b = AX[j] + 0.72, y0 = t - 2.48, y1 = t - 1.4, z = 0.13, n = Math.max(1, Math.round((b - a) / 1.45)); g.box(PALE, a, b, y0, y0 + 0.07, 0, z + 0.03, true); g.box(PALE, a, b, y1 - 0.035, y1, z - 0.02, z + 0.025, true); for (const u of [a, b - 0.035]) g.box(PALE, u, u + 0.035, y0 + 0.07, y1 - 0.035, 0, z + 0.025); for (let m = 0; m < n; m++) { const l = a + 0.035 + ((b - a - 0.07) * m) / n, r = a + 0.035 + ((b - a - 0.07) * (m + 1)) / n; g.flat(GREEN, l + 0.008, r - 0.008, y0 + 0.07, y1 - 0.035, z); g.detail(0.03, () => { for (const u of [l + 0.12, r - 0.12]) for (const v of [y0 + 0.2, y1 - 0.16]) g.box(STEEL, u - 0.018, u + 0.018, v - 0.018, v + 0.018, z, z + 0.014); }); } } });
  g.box(PALE, 18.5, 18.56, 10.0, 10.06, 0, 0.05, true); whole.add(g, 0, 0, OUT);
};
const disc = (g: Part, x: number, y: number, r: number, z: number, mark: Mat, inside: Mat): void => { g.arc(mark, x, y, 0, r, z, z + 0.012, 0, Math.PI * 2, 18); g.arc(inside, x, y, 0, r * 0.76, z + 0.012, z + 0.016, 0, Math.PI * 2, 16); };
const parking = (g: Part, x: number, y0: number, y1: number, z: number): void => { g.flat(SNOW, x - 0.5, x + 0.5, y0, y1, z + 0.006); wide(g, NAVY, 'APCOA', x, y1 - 0.24, 0.15, 0.8, z + 0.008, 0.003); g.flat('sash#2354a6', x - 0.42, x + 0.42, y0 + 0.24, y1 - 0.3, z + 0.01); wide(g, SNOW, 'P', x - 0.25, y0 + 0.28, 0.32, 0.2, z + 0.012, 0.003); wide(g, SNOW, 'parking', x + 0.12, y0 + 0.38, 0.12, 0.44, z + 0.012, 0.003); };
/** drive of the garage: a dark hall with the board over it */
const bay = (g: Part, a: number, b: number, name: string, way: string, left: boolean): void => {
  inner(g, NIGHT, a, b, -1.8, 2.83, -6.5, 0, '#2b2a28', '#343331'); g.quad('#3a3937', [a, -0.55, 0], [b, -0.55, 0], [b, -1.7, -6.4], [a, -1.7, -6.4]); const z = -0.3, x = (a + b) / 2, l = a + 0.12, r = b - 0.12; g.box('sash#aaa79e', l, r, 1.42, 2.66, z - 0.12, z, true);
  parking(g, left ? l + 0.66 : r - 0.66, 1.5, 2.6, z); const c = left ? x + 0.55 : x - 0.55; wide(g, BLACK, name, c, 2.12, 0.36, 3.5, z + 0.004, 0.004); g.flat('sash#93312f', c - 1.05, c + 1.05, 1.58, 1.92, z + 0.006); g.flat(SNOW, c - 1.0, c + 1.0, 1.62, 1.88, z + 0.009); wide(g, BLACK, way, c, 1.67, 0.17, 1.3, z + 0.01, 0.004); for (const s of [-1, 1]) if (left) disc(g, c + s * 1.36, 1.75, 0.17, z, 'sash#2354a6', NAVY); else disc(g, c + s * 1.36, 1.75, 0.17, z, 'sash#a32a2a', s > 0 ? 'sash#a32a2a' : SNOW); if (!left) g.flat(SNOW, c + 1.25, c + 1.47, 1.72, 1.78, z + 0.018);
  { const n = 26, w = (r - l) / n; for (let k = 0; k < n; k++) g.box(k % 2 ? 'sash#96312e' : SNOW, l + k * w, l + (k + 1) * w, 1.32, 1.42, z - 0.08, z - 0.01); } g.box('sash#c29a2d', left ? r - 0.5 : l + 0.2, left ? r - 0.2 : l + 0.5, -1.4, 0.55, -1.7, -1.4, true); g.limb('sash#cfcfc9', [left ? r - 0.35 : l + 0.35, 0.36, -1.36], [left ? l + 1.4 : r - 1.4, 0.36, -1.36], 0.035, 0.03, 6);
};
/** front towards the Sterngasse, x towards the corner */
const stern = (g: Part): void => {
  // blue wall beside the white front and the blue storey over it
  const s = ROOF - 0.2; /* 6 cm behind the sheets: closer, the bends of the house push it through them */ g.flat(SEAM, WX, LS - 0.07, FOOT, s, -0.06); g.flat(SEAM, BX, LS - 0.07, s, SOFFIT, -0.06); sheets(g, [WX - 0.05, 20.5, 21.52, 22.54, LS], [FOOT, ...cutsY.slice(0, 13)], () => false, 200); const top = [BX, 13.05, 14.05, 15.12, 15.88, 16.66, 17.42, 18.16, 18.98, 19.55, 20.5, 21.52, 22.54, LS]; sheets(g, top, [cutsY[12], T(6)], (x) => [13.55, 15.5, 17.04, 18.57].some((u) => Math.abs(u - x) < 0.2), 300); sheets(g, top, [T(6), SOFFIT], () => false, 330);
  for (const [a, b, open] of [[13.05, 14.05, 0], [15.12, 15.88, 0], [16.66, 17.42, 0], [18.16, 18.98, 1]]) { const y0 = cutsY[12], y1 = T(6); if (!open) { g.flat('glass#4b6a86', a + 0.01, b - 0.01, y0, y1 - 0.01, 0.012); continue; } g.flat('#14171b', a, b, y0, y1, 0.004); const p: V3[] = [[a + 0.02, y0, 0.03], [b - 0.02, y0, 0.03], [b - 0.02, y1 - 0.06, 0.26], [a + 0.02, y1 - 0.06, 0.26]]; g.quad('glass#4b6a86', p[0], p[1], p[2], p[3]); g.quad(DARK, p[1], p[0], p[3], p[2]); for (const u of [a + 0.04, b - 0.04]) g.limb(DARK, [u, y0, 0.03], [u, y1 - 0.06, 0.25], 0.02, 0.02, 4); }
  white(g);
  // slab over the ground floor and what stands under it
  g.box(EDGE, 0, 20.1, 2.83, FOOT, -0.2, OUT + 0.3, true); g.quad('#8a8781', [0, 2.83, -0.2], [20.1, 2.83, -0.2], [20.1, 2.83, OUT + 0.3], [0, 2.83, OUT + 0.3]); g.box(SLAB, 20.1, LS, 2.86, 2.98, -0.1, 0.13, true);
  for (const [a, b] of [[0, 0.35], [6.15, 6.52], [12.1, 12.56], [18.6, 19.32]]) g.box(b > 19 ? '#8f8b83' : GREY, a, b, -1.8, 2.83, -1.3, a > 18 ? 0.3 : 0.05); bay(g, 0.35, 6.15, 'TIEFGARAGE', 'Einfahrt', true); bay(g, 6.52, 12.1, 'HOHER MARKT', 'Ausfahrt', false);
  { const z = -1.2, a = 12.56, b = 18.6; inner(g, '#6d6860', a, b, -1.8, 2.83, z, 0, '#7c7973', '#6f6d69'); g.box(PALE, 12.95, 14.55, -0.5, 1.62, z, z + 0.03); g.box('sash#a29f97', 13.0, 14.5, -0.5, 1.57, z, z + 0.05); g.box('sash#6d6b66', 13.74, 13.755, -0.5, 1.57, z, z + 0.053); g.box(SNOW, 14.05, 14.35, 1.05, 1.2, z, z + 0.056); g.pane({ x: 15.35, w: 0.9, lo: -0.5, hi: 2.4 }, z + 0.012, STEEL, 1, 1, 0.05, '#7c8180'); g.box(STEEL, 14.86, 14.9, -0.5, 2.44, z, z + 0.08); g.box('metal#6a6c6a', 12.9, 13.1, 2.2, 2.3, z, z + 0.22, true); g.limb(STEEL, [15.0, 0.5, z + 0.09], [15.0, 1.0, z + 0.09], 0.014, 0.014, 5); }
  const y = 2.84, z = -0.12, F: Mat = 'metal#8f9995'; g.box('#7d7971', 19.32, 20.2, -1.8, 2.86, -0.6, z, true); g.shop('home', 20.3, LS - 0.06, -0.42, y - 0.08, z, { frame: F, unit: [20.3, LS - 0.06], seed: 24 }); g.box(F, 20.2, LS, y - 0.1, y, z - 0.03, z + 0.06, true); g.box('#8c8a84', 20.2, LS, -1.8, -0.42, z - 0.02, z + 0.03, true); for (const [u, w] of [[20.2, 0.1], [20.55, 0.04], [22.35, 0.04], [LS - 0.1, 0.1]]) g.box(F, u, u + w, -1.8, y - 0.1, z - 0.03, z + 0.06);
};

const RIM: Pt[] = [M1, [216.08, -623.1], [218.11, -626.03], [219.49, -625.35], [218.89, -624.41], [228.36, -619.85], [229.07, -620.74], [233.98, -618.37], [234.71, -619.28], [235.64, -618.82], [241.83, -628.77], [236.38, -631.39], S0];
const CHIMNEYS: Array<[number, number, number, number, number, number, string]> = [[235.2, -621, 1.03, 1.8, 1.48, 27.9, '#8a6353'], [238.12, -624.59, 2.71, 1.4, 1.65, 28.4, '#8a6353'], [228.5, -629.78, -2.01, 0.83, 0.8, 26.4, '#7d4a3e'], [229.51, -623.25, -2.01, 1.25, 1.03, 26.6, '#a29d94']];
const roofs = (Q: Part): void => {
  const plan: Pt[] = [K, ...RIM, go(S0, SD, 0, BACK), go(S0, SD, BX, BACK), go(S0, SD, BX)], t = earcut(plan.flat()), y = SOFFIT + 0.2, v = (i: number): V3 => [plan[i][0], y, plan[i][1]]; for (let i = 0; i < t.length; i += 3) Q.up('#8f8c85', v(t[i]), v(t[i + 1]), v(t[i + 2]));
  for (let i = 0; i + 1 < RIM.length; i++) Q.on(RIM[i], RIM[i + 1], (g, l) => { g.box('#a9a59c', 0, l, 24.2, y + 0.06, -0.12, 0.04); g.box(LEADY, 0, l, y + 0.06, y + 0.1, -0.16, 0.08, true); });
  // terrace behind the edge of the white front, the storey behind it
  Q.on(S0, K, (g) => { g.up('#8f8c85', [0, ROOF + 0.2, OUT], [BX, ROOF + 0.2, OUT], [BX, ROOF + 0.2, BACK]); g.up('#8f8c85', [0, ROOF + 0.2, OUT], [BX, ROOF + 0.2, BACK], [0, ROOF + 0.2, BACK]); const w = AX.slice(0, 5).map((x): Win => ({ x, w: 1.4, lo: ROOF + 0.3, hi: 24.75 })); g.wall('#a9a59c', 0, BX, ROOF + 0.1, y, w, BACK, 0.2); w.forEach((h) => g.pane(h, BACK - 0.16, DARK, 2, 1, 0.06, '#3b4347')); g.quad(SEAM, [BX + 0.05, ROOF, BACK], [BX + 0.05, ROOF, -0.06], [BX + 0.05, SOFFIT, -0.06], [BX + 0.05, SOFFIT, BACK]); g.quad(BLUE, [BX - 0.01, ROOF + 0.02, BACK], [BX - 0.01, ROOF + 0.02, 0], [BX - 0.01, SOFFIT, 0], [BX - 0.01, SOFFIT, BACK]); });
  ledge(Q, [go(S0, SD, BX, BACK - 1.2), go(S0, SD, BX), K, M1], [[-0.05, SOFFIT], [0.8, SOFFIT], [0.8, SOFFIT + 0.2], [-0.9, SOFFIT + 0.2]], SLAB); ledge(Q, [go(S0, SD, BX, BACK - 1.2), go(S0, SD, BX), K, M1], [[0.7, SOFFIT + 0.19], [0.84, SOFFIT + 0.19], [0.84, SOFFIT + 0.27], [-0.9, SOFFIT + 0.3], [-0.9, SOFFIT + 0.19]], LEADY);
  const p = [go(S0, SD, 0, OUT), go(S0, SD, WX, OUT), go(S0, SD, WX)]; ledge(Q, p, [[-0.05, ROOF], [0.34, ROOF], [0.34, ROOF + 0.14], [-0.6, ROOF + 0.14]], WHITE); ledge(Q, p, [[0.26, ROOF + 0.13], [0.38, ROOF + 0.13], [0.38, ROOF + 0.21], [-0.6, ROOF + 0.24], [-0.6, ROOF + 0.13]], LEADY);
  for (const [x, z, ry, l, w, h, c] of CHIMNEYS) { const q = new Part(); q.box(c, -l / 2, l / 2, 24.8, h, -w / 2, w / 2, true); q.box('#8b8880', -l / 2 - 0.06, l / 2 + 0.06, h, h + 0.1, -w / 2 - 0.06, w / 2 + 0.06, true); Q.add(q, x, 0, z, ry); }
};
pieces.marcaurel4 = (p) => {
  const Q = new Part(); side(Q, S0, K, [[0.19, 0, -0.22, -0.39, -0.47, -0.47, -0.46, -0.45, -0.45, -0.45, -0.46, -0.47, -0.48, -0.49, -0.5, -0.5, -0.5], [-0.17, -0.36, -0.52, -0.56, -0.58, -0.57, -0.57, -0.56, -0.55, -0.55, -0.56, -0.57, -0.58, -0.59, -0.6, -0.59, -0.58]], stern);
  side(Q, K, M1, [[-0.5, -0.39, -0.28, -0.2, -0.16, -0.12, -0.07, 0.02], [-0.5, -0.41, -0.3, -0.23, -0.19, -0.14, -0.09, -0.05]], marc); roofs(Q); home(p, Q, S0, K);
};
export const fronts: FrontPlan[] = [{ house: 'context-2684', photos: ['commons:Bécs 241 (8135348206).jpg', 'commons:Wien 01 Marc-Aurel-Straße a.jpg'], shop: -1, open: true, wall: WHITE, trim: SLAB, sashes: PALE, rows: [NONE], top: 25.2, clear: 1.4, bare: [13, 0], lines: [13, 0].map((e) => ({ edges: [e], at: [0.5] })), members: [place(0, LS, []).put('marcaurel4')] }];

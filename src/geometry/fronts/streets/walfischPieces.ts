import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontRow } from '../plan';
import { balcony } from './bayKit';
import { hanging } from './franziskanerLanes';
import { letters, type Hole } from './herrengassePieces';
import { hem, rails } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { rope } from './singerPieces';
import { sitting } from './stephansplatzFigures';
import { even, house, same, shops, type Side } from './viertelKit';

/** Walfischgasse with the red pavilion at its corner, after photographs of Commons and Panoramax. */

const IRON: Mat = 'iron#26282b', DARK: Mat = 'sash#35332f', WHITE: Mat = 'sash#dddbd3';
/** half circle window between two small columns under a gable */
const aedicule = (q: Part, m: Mat, x: number, lo: number, hi: number, w: number): void => { for (const s of [-1, 1]) { q.column(m, x + s * (w / 2 + 0.24), 0.2, lo, hi + 0.15, 0.13, 8); q.box(m, x + s * (w / 2 + 0.24) - 0.17, x + s * (w / 2 + 0.24) + 0.17, lo - 0.25, lo, 0, 0.36); } q.box(m, x - w / 2 - 0.48, x + w / 2 + 0.48, hi + 0.15, hi + 0.45, 0, 0.36, true); };

// ---------------------------------------------------------------- no. 13 (Akademiestraße 1a): yellow stone colour in cushions, storeys of brick, corner bays, urns on the cornice

const STRAW: Mat = '#c3b9a2', STRAW2: Mat = '#cbc2ad', CLINKER: Mat = 'brick#a08d76', PINE: Mat = 'sash#2c4442';
const X13a = even(1.45, 12.5, 5), X13w = [2.6, 6.7, 9.75, 12.8, 15.85, 18.9, 21.95, 25.0, 27.6];
const cushions = { course: 0.46, len: 0.92, deep: 0.1, from: 0.9, to: 4.9, foot: [0.9, 0.12, '#aea48f'] as [number, number, Mat] };
const arch13 = { w: 1.9, hi: 4.1, lo: 0.55, arch: true, kind: 'art' as const, n: 1, m: PINE };
const front13 = (q: Part, L: number, xs: number[], bay: number | null): void => {
  const S = STRAW2; for (const x of xs) { hem(q, S, { x, w: 1.9, lo: 0, hi: 4.1, rise: 0.95 }, 0, 0.34, 0.12); mask(q, S, x, 4.36, 0.12, 0.42); }
  q.box(STRAW, 0, L, 4.98, 5.85, 0, 0.05); q.box(S, 0, L, 5.85, 6.0, 0, 0.14); q.box(S, 0, L, 4.9, 4.98, 0, 0.1);
  for (const x of xs) if (x !== bay) { aedicule(q, S, x, 10.95, 13.35, 1.25); q.prism(S, [[x - 1.15, 13.8], [x + 1.15, 13.8], [x, 14.45]], 0, 0.42); balcony(q, S, x - 1.05, x + 1.05, 9.95, 0.4, 'stone'); }
  q.detail(0.12, () => { for (const [i, x] of xs.entries()) { const n = xs[i + 1]; if (n) for (const y of [6.3, 19.1]) { q.box(S, (x + n) / 2 - 0.42, (x + n) / 2 - 0.1, y, y + 3.0, 0, 0.09); q.box(S, (x + n) / 2 + 0.1, (x + n) / 2 + 0.42, y, y + 3.0, 0, 0.09); } } });
  for (const x of xs) { q.lathe('#b9b3a5', [[0.16, 25.0], [0.12, 25.2], [0.3, 25.45], [0.34, 25.62], [0.26, 25.8], [0, 25.86]], x, 0.35, 9); }
};
/** the bay beside the corner: big arch below, two storeys above it, balusters on top */
const corner13 = (q: Part, c: number, w: number): void => {
  const S = STRAW2, d = 0.55, [a, b] = [c - w / 2, c + w / 2]; for (const x of [a + 0.35, b - 0.35]) { q.pilaster(S, x, 0.62, 0, 4.7, 0, 0.3); bracket(q, S, x, 4.7, 6.0, 0, d + 0.1, 0.42); } hem(q, S, { x: c, w: 2.2, lo: 0, hi: 4.3, rise: 1.1 }, 0, 0.3, 0.16); mask(q, S, c, 4.7, 0.2, 0.5);
  q.box(S, a - 0.12, b + 0.12, 5.95, 6.2, 0, d + 0.18, true);
  for (const [y0, y1, lo, hi, arch] of [[6.2, 9.9, 6.95, 9.35, false], [10.2, 14.2, 10.95, 13.5, true]] as const) { q.box(STRAW, a, b, y0, lo, 0, d, true); q.box(STRAW, a, b, hi + 0.2, y1, 0, d, true); for (const s of [-1, 1]) { const o = c + s * (w / 2 - 0.2); q.box(S, o - 0.2, o + 0.2, lo, hi + 0.2, 0, d, true); q.column(S, c + s * 0.78, d - 0.12, lo, hi + 0.2, 0.13, 8); } q.pane({ x: c, w: 1.4, lo, hi, arch }, d - 0.28, PINE, 2, 2, 0.07); for (const s of [-1, 1]) q.pane({ x: c + s * (w / 2 - 0.68), w: 0.5, lo, hi }, d - 0.28, PINE, 1, 2, 0.05); q.box(S, a, b, hi + 0.2, hi + 0.34, d, d + 0.05); q.box(S, a - 0.14, b + 0.14, y1, y1 + 0.3, 0, d + 0.22, true); }
  balcony(q, S, a + 0.05, b - 0.05, 14.55, d + 0.05, 'stone');
};
export const W13 = house({
  key: 'wf13', house: 'r2449052', photos: ['commons:Walfischgasse 13.jpg', 'pmx:d6858ca8'],
  top: 25.0, foot: 6.0, wall: CLINKER, trim: STRAW2, base: STRAW, rough: STRAW, sashes: DARK, ground: cushions,
  sides: [
    { edges: [17], L: 14.1, x: X13a, bays: shops(X13a, arch13), draw: (q, L) => { front13(q, L, X13a, null); letters(q, '#3d3a33', 'GIESE & SCHWEIGER, KUNSTHANDEL', 7.1, 5.42, 0.42, 0.06, 11.4, 0.03, false); hanging(q, 4.1, 3.5, 0.95, 0.95, '#2d3130', '#d6d1c2', ['GIESE', 'UND', 'SCHWEIGER'], false, 0.3); } },
    { edges: [16], L: 1.1, x: [] },
    { edges: [15], L: 5.6, x: [2.8], bays: shops([2.8], { ...arch13, w: 2.2, hi: 4.3 }), rows: { 1: { bays: { 0: null } }, 2: { bays: { 0: null } } }, draw: (q, L) => { front13(q, L, [2.8], 2.8); corner13(q, 2.8, 3.5); } },
    { edges: [14, 13, 12], L: 28.8, x: X13w, bays: [...shops(X13w.filter((_, i) => i && i !== 5), arch13), ...shops([2.6], { ...arch13, w: 2.2, hi: 4.3 })], holes: [{ x: X13w[5], w: 1.9, lo: -1, hi: 4.1, arch: true, as: 'door', m: 'sash#3b2f27', light: 'glass', ring: 0 }], rows: { 1: { bays: { 0: null } }, 2: { bays: { 0: null } } }, draw: (q, L) => { front13(q, L, X13w, 2.6); corner13(q, 2.6, 3.5); q.box('#b8b1a0', 7.4, 17.8, 5.05, 5.78, 0.05, 0.12); } },
  ],
  rows: plainRow([[6.0, 9.95, 6.95, 9.1], [9.95, 14.75, 10.95, 13.35], [14.75, 18.8, 15.5, 17.6], [18.8, 25.0, 19.7, 21.9]], { w: 1.2, frame: 0.14, sash: [2, 2] }, [{ wall: STRAW, face: 'joints', course: 0.42 }, { arch: true, sill: false }, { head: 'gable', frieze: 0.16, rise: 0.34, out: 0.26 }, { wall: STRAW, arch: true }]),
  members: [{ is: 'cornice', y: [9.6, 9.98], d: 0.36, under: 'teeth' }, { is: 'belt', y: [14.6, 14.85], d: 0.14 }, { is: 'belt', y: [18.6, 18.9], d: 0.18 }, { is: 'cornice', y: [23.2, 25.02], d: 0.95, under: 'corbels', step: 0.62 }],
});

// ---------------------------------------------------------------- no. 11: white with panels of yellow brick and much stucco, a high gable over the pavilion

const LIME: Mat = '#d0ccc2', LIME2: Mat = '#d6d3ca', GOLDB: Mat = 'brick#b49a68', X11w = [1.8, 4.7, 7.6, 10.5, 13.6, 16.6, 19.5], X11a = even(1.8, 19.6, 7), X11g = [2.1, 4.9, 7.7, 10.5, 13.3];
/** toothed edge of white stone round the windows of the brick storeys, a mask with sprays over each */
const toothed = (q: Part, xs: number[], w: number): void => { for (const x of xs) for (const [lo, hi] of [[11.0, 13.3], [15.3, 17.4], [18.9, 20.8]]) { for (const s of [-1, 1]) { q.box(LIME2, x + s * (w / 2 + 0.16) - 0.13, x + s * (w / 2 + 0.16) + 0.13, lo - 0.3, hi + 0.25, 0, 0.07); q.detail(0.1, () => { for (let y = lo - 0.2; y < hi; y += 0.56) q.box(LIME2, x + s * (w / 2 + 0.4) - 0.13, x + s * (w / 2 + 0.4) + 0.13, y, y + 0.28, 0, 0.06); }); } if (hi < 20) { stucco(q, LIME2, x, hi + 0.5, 0.85); mask(q, LIME2, x, hi + 0.42, 0.06, 0.42); } } };
const richBand = (q: Part, L: number, xs: number[]): void => { q.box(LIME2, 0, L, 21.35, 21.5, 0, 0.14); q.detail(0.12, () => { for (const x of xs) stucco(q, LIME2, x, 21.95, 1.5); }); for (const x of [1.6, L - 1.6]) { stucco(q, LIME2, x, 14.35, 2.1); mask(q, LIME2, x, 14.35, 0.1, 0.55); } };
/** stepped gable with scrolls, k: its scale, y: its foot */
function gable11(q: Part, c: number, y: number, k: number, statue: boolean): void {
  const S = LIME2, X = (v: number): number => c + v * k, Y = (v: number): number => y + v * k, sc = (v: number, h: number): Pt2 => [X(v), Y(h)];
  const right: Pt2[] = [[7.2, 0], [7.2, 0.7], [6.4, 0.9], [5.6, 1.5], [5.2, 2.6], [5.0, 3.3], [4.2, 3.6], [3.6, 4.4], [2.6, 4.6], [2.4, 5.3]], arc = Array.from({ length: 9 }, (_, i): Pt2 => { const a = (i * Math.PI) / 8; return [Math.cos(a) * 2.2, 5.5 + Math.sin(a) * 1.6]; }), outline = [...right, ...arc, ...right.map(([a, b]): Pt2 => [-a, b]).reverse()].map(([a, b]) => sc(a, b));
  q.prism(GOLDB, outline, -0.45, 0.04); rope(q, S, outline, 0.06, 0.2 * k); q.box(S, X(-5.1), X(5.1), Y(3.2), Y(3.5), 0, 0.3, true); q.box(S, X(-2.6), X(2.6), Y(5.2), Y(5.45), 0, 0.28, true);
  for (const v of [-4.6, -1.75, 1.75, 4.6]) q.pilaster(S, X(v), 0.5 * k, Y(0.1), Y(3.2), 0, 0.16); for (const v of [-3.1, 3.1]) { q.pane({ x: X(v), w: 0.95 * k, lo: Y(0.7), hi: Y(2.7), arch: true }, 0.08, WHITE, 2, 2, 0.06); hem(q, S, { x: X(v), w: 0.95 * k, lo: Y(0.7), hi: Y(2.7), rise: 0.47 * k }, 0.04, 0.16, 0.08); }
  for (const v of [-0.52, 0.52]) q.pane({ x: X(v), w: 0.85 * k, lo: Y(0.7), hi: Y(2.7) }, 0.08, WHITE, 2, 2, 0.06); q.pane({ x: c, w: 1.7 * k, lo: Y(3.8), hi: Y(4.65), arch: true }, 0.08, WHITE, 3, 1, 0.06); for (const v of [-5.9, 5.9]) stucco(q, S, X(v), Y(0.7), 0.6 * k); mask(q, S, c, Y(6.1), 0.12, 0.7 * k); stucco(q, S, c, Y(6.1), 1.4 * k); for (const v of [-3.5, 3.5]) stucco(q, S, X(v), Y(3.95), 0.7 * k);
  if (statue) { q.box(S, c - 0.3, c + 0.3, Y(7.0), Y(7.45), -0.45, 0.1, true); sitting(q, 'hygieia', '#cfcac0', c, Y(7.45), -0.15, 2.1, 0, false); } for (const v of [-3.9, 3.9]) { q.limb(IRON, [X(v), Y(4.1), -0.2], [X(v), Y(4.1) + 2.0, -0.2], 0.05, 0.015, 5); for (const h of [0.6, 1.0, 1.4]) for (const s of [-1, 1]) q.limb(IRON, [X(v), Y(4.1) + h, -0.2], [X(v) + s * 0.28, Y(4.1) + h + 0.18, -0.2], 0.02, 0.01, 4); }
}
const steak = { w: 1.9, hi: 3.9, lo: 0.95, arch: true, kind: 'restaurant' as const, n: 2, m: 'sash#3f2b20' as Mat };
const low11 = (q: Part, xs: number[]): void => { for (const x of xs) { hem(q, LIME2, { x, w: 1.9, lo: 0, hi: 3.9, rise: 0.95 }, 0, 0.3, 0.14); mask(q, LIME2, x, 4.2, 0.14, 0.5); bracket(q, LIME2, x, 4.3, 4.85, 0, 0.3, 0.3); } };
export const W11 = house({
  key: 'wf11', house: 'w1039515487', photos: ['commons:Moulin Rouge Wien.jpg', 'commons:Wien 01 Alte Walfischgasse a.jpg', 'pmx:2859c966', 'pmx:e81e1995'],
  top: 26.0, foot: 5.0, wall: GOLDB, trim: LIME2, base: LIME, rough: LIME, sashes: 'sash#66605a', ground: { course: 0.55, len: 60, deep: 0.05, from: 1.0, to: 4.3, foot: [1.0, 0.1, '#bfb193'] },
  sides: [
    { edges: [0], L: 15.4, x: X11g, rows: { 1: { bays: { 0: null, 1: null, 2: null, 3: null, 4: null } } }, rise: [[0.2, 25.9, 7.7, 30.7], [7.7, 30.7, 15.3, 26.5]], draw: (q, L) => { toothed(q, X11g, 1.25); richBand(q, L, X11g); gable11(q, 7.7, 25.9, 1.0, true); } },
    { edges: [10, 9], L: 21.3, x: X11w, bays: shops(X11w.filter((_, i) => i !== 3), steak), holes: [{ x: X11w[3], w: 1.9, lo: -1, hi: 3.9, arch: true, as: 'door', m: 'sash#3f2b20', light: 'glass', ring: 0 }], rise: [[6.4, 26.8, 10.65, 30.1], [10.65, 30.1, 14.6, 26.8]], draw: (q, L) => { low11(q, X11w); toothed(q, X11w, 1.25); richBand(q, L, X11w); gable11(q, 10.6, 25.9, 0.66, false); balcony(q, LIME2, 9.0, 12.1, 10.4, 0.8, 'stone'); } },
    { edges: [8], L: 21.4, x: X11a, bays: shops([4.77, 7.73, 10.7], { ...steak, w: 1.8 }), holes: [{ x: 13.67, w: 1.5, lo: -1, hi: 3.3, as: 'door', m: 'sash#3f3a35', light: 'glass', ring: 0.14 }, ...same<Hole>([1.8, 16.6, 19.6], { w: 1.4, lo: 1.1, hi: 3.5, as: 'sash', m: 'sash#66605a', ring: 0.12 })], draw: (q, L) => { q.box(LIME, 7.5, L, 25.7, 27.45, -0.1, 0.03); q.box(LIME2, 7.4, L, 27.3, 27.55, -0.3, 0.16); low11(q, [4.77, 7.73, 10.7]); toothed(q, X11a, 1.25); richBand(q, L, X11a); for (const x of [6.25, 9.2]) { q.box('#25211f', x - 0.36, x + 0.36, 1.7, 3.5, 0.02, 0.12); } q.arc('#25211f', 12.2, 2.75, 0, 0.55, 0.04, 0.16, 0, Math.PI * 2, 20); q.arc('#b5453a', 12.2, 2.75, 0.5, 0.53, 0.16, 0.175, 0, Math.PI * 2, 20); letters(q, '#c3493d', 'STEAK POINT', 12.2, 2.95, 0.15, 0.165, 0.85, 0.012, false); hanging(q, 8.3, 4.6, 1.05, 1.05, '#25211f', '#c3493d', ['', 'STEAK', 'POINT', ''], true, 0.35); } },
  ],
  rows: plainRow([[5.0, 10.4, 6.1, 8.9], [10.4, 14.75, 11.0, 13.3], [14.75, 18.1, 15.3, 17.4], [18.1, 21.4, 18.9, 20.8], [21.4, 26.0, 22.6, 22.7]], { w: 1.25, frame: 0.06, sash: [2, 2] }, [{ wall: LIME, face: 'bands', course: 0.5, deep: 0.05, head: 'slab', frieze: 0.3, out: 0.26 }, {}, {}, {}, { at: [], wall: LIME }]),
  members: [{ is: 'cornice', y: [4.85, 5.25], d: 0.4, under: 'none' }, { is: 'cornice', y: [9.95, 10.42], d: 0.42, under: 'teeth' }, { is: 'belt', y: [13.95, 14.08], d: 0.1 }, { is: 'belt', y: [14.65, 14.85], d: 0.16 }, { is: 'belt', y: [18.05, 18.25], d: 0.14 }, { is: 'cornice', y: [22.9, 26.02], d: 0.9, under: 'teeth' }],
});

// ---------------------------------------------------------------- the pavilion at the corner of Alte Walfischgasse, once a cabaret: red boards on a drum, balusters, a terrace of glass

const CHERRY: Mat = '#7d2f30', CHERRY2: Mat = '#8c3536', CREAM: Mat = '#d2cfc7', CREAM2: Mat = '#d9d6cf', SIGN: Mat = '#b3202a';
/** the outline of its walls from north to east, and of the terrace */
const DRUM: Pt2[] = [[127.3, 288.4], [127.4, 289.2], [126.1, 288.6], [124.6, 288.2], [124.0, 288.3], [123.5, 288.4], [123.0, 288.7], [122.4, 289.2]];
const WEST: Pt2[] = Array.from({ length: 9 }, (_, i): Pt2 => { const t = i / 8, b = 4 * t * (1 - t) * 0.95; return [122.3 - 3.4 * t - b * 0.95, 289.2 + 10.4 * t - b * 0.31]; });
const SOUTH: Pt2[] = [[118.8, 299.7], [120.3, 300.2], [121.1, 302.9], [125.4, 304.2]];
const EAST: Pt2[] = [[125.4, 304.2], [125.6, 303.5], [126.0, 303.4], [126.9, 304.0], [127.3, 304.4], [127.2, 304.6], [128.1, 305.1], [129.4, 305.5], [130.4, 305.6], [131.4, 305.5]];
const TERRACE: Pt2[] = [[122.4, 289.2], [121.0, 290.9], [119.9, 290.1], [119.5, 289.9], [119.1, 289.9], [118.7, 290.1], [117.5, 291.7], [117.3, 292.0], [116.3, 294.5], [116.4, 296.8], [116.4, 297.1], [116.5, 297.3], [116.8, 297.5], [117.0, 297.7], [117.4, 297.8], [117.7, 297.9], [118.6, 297.9], [118.8, 299.7]];
/** world points into metres along and out from the straight side at the street */
const A: Pt2 = SOUTH[2], B: Pt2 = SOUTH[3], lenAB = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / lenAB, uz = (B[1] - A[1]) / lenAB;
const at = ([x, z]: Pt2): Pt2 => [(x - A[0]) * ux + (z - A[1]) * uz, -(x - A[0]) * uz + (z - A[1]) * ux];
/** a stretch of wall of red boards from height y0, with the white band and the balusters */
function boards(p: Part, l: number, y0: number, wins: number[]): void {
  p.box(CHERRY, -0.03, l + 0.03, y0, 5.0, 0, 0.05); if (y0 < 1) { p.box(CREAM, -0.08, l + 0.08, -0.6, 0.95, 0, 0.12); p.box(CREAM2, -0.09, l + 0.09, 0.95, 1.03, 0, 0.14); }
  p.detail(0.06, () => { for (let y = Math.max(1.05, y0); y < 4.92; y += 0.125) p.box(CHERRY2, -0.045, l + 0.045, y, y + 0.09, 0.05, 0.085); });
  p.box(CREAM2, -0.1, l + 0.1, 4.95, 5.12, 0, 0.2, true); p.box(CREAM2, -0.16, l + 0.16, 5.12, 5.25, 0, 0.32, true); p.box(CREAM, -0.05, l + 0.05, 5.25, 5.72, 0, 0.08); p.box(CREAM2, -0.09, l + 0.09, 5.72, 5.82, 0, 0.17, true); p.box(CREAM2, -0.09, l + 0.09, 6.4, 6.56, -0.2, 0.17, true); p.box('#b5b1a8', -0.04, l + 0.04, 5.8, 6.42, 0, 0.02);
  p.detail(0.1, () => { const n = Math.floor(l / 0.24); for (let i = 0; i < n; i++) p.lathe(CREAM2, [[0.05, 5.82], [0.085, 5.98], [0.04, 6.2], [0.065, 6.4]], ((i + 0.5) * l) / n, 0.08, 6); });
  for (const x of wins) { const w = Math.min(1.5, l - 0.2); p.box(CREAM2, x - w / 2 - 0.16, x + w / 2 + 0.16, 3.4, 4.62, 0.05, 0.13); p.pane({ x, w, lo: 3.56, hi: 4.46 }, 0.15, 'sash#4a2523', w > 1 ? 4 : 2, 1, 0.07); p.box(CREAM2, x - 0.07, x + 0.07, 3.56, 4.46, 0.13, 0.19); p.prism(CREAM2, [[x - 0.1, 4.56], [x + 0.1, 4.56], [x + 0.2, 4.98], [x - 0.2, 4.98]], 0.1, 0.24); p.box(CREAM2, x - w / 2 - 0.24, x + w / 2 + 0.24, 3.28, 3.42, 0.05, 0.22, true); }
}
/** a roof over the pavement that follows the wall, with lamps under it */
function marquee(q: Part, pts: Pt2[], d: number): void {
  const out = pts.map((p, i): Pt2 => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = i === 0 || i === pts.length - 1 ? 0.7 : 1; return [p[0] - ((b[1] - a[1]) / l) * d * e, p[1] + ((b[0] - a[0]) / l) * d * e]; });
  const ring = [pts[0], ...out, pts[pts.length - 1]]; ring.slice(1).forEach((b, i) => q.on(ring[i], b, (p, l) => { p.box(CREAM2, -0.02, l + 0.02, 2.95, 3.2, -0.05, 0.03); p.box('#8f918d', -0.03, l + 0.03, 3.2, 3.24, -0.12, 0.06); }));
  for (let i = 0; i + 1 < pts.length; i++) { q.quad('#9b9c98', [pts[i][0], 3.3, pts[i][1]], [out[i][0], 3.22, out[i][1]], [out[i + 1][0], 3.22, out[i + 1][1]], [pts[i + 1][0], 3.3, pts[i + 1][1]]); q.quad(CREAM, [pts[i + 1][0], 2.96, pts[i + 1][1]], [out[i + 1][0], 2.96, out[i + 1][1]], [out[i][0], 2.96, out[i][1]], [pts[i][0], 2.96, pts[i][1]]); }
  for (let i = 1; i < pts.length - 1; i += 2) { const x = (pts[i][0] + out[i][0]) / 2, z = (pts[i][1] + out[i][1]) / 2; q.ball('#e3d6b4', [x, 2.93, z], [0.22, 0.09, 0.22], 8); }
}
const glassBox = (q: Part): void => {
  const pts = TERRACE.map(at); pts.slice(1).forEach((b, i) => q.on(pts[i], b, (p, l) => {
    const n = Math.max(1, Math.round(l / 1.15)); p.box(CREAM, -0.05, l + 0.05, -0.6, 0.32, 0, 0.12); p.box(CREAM2, -0.09, l + 0.09, 2.6, 3.08, 0, 0.2, true); p.box('#8f918d', -0.12, l + 0.12, 3.08, 3.14, -0.4, 0.27);
    for (let k = 0; k < n; k++) { const w = l / n; if (w > 0.3) p.pane({ x: (k + 0.5) * w, w: w - 0.06, lo: 0.32, hi: 2.6 }, 0.07, 'sash#cfccc4', 1, 1, 0.06); else p.box(CREAM2, k * w, (k + 1) * w, 0.3, 2.62, 0, 0.09); p.box(CREAM2, k * w - 0.06, k * w + 0.06, 0.3, 2.62, 0, 0.13); }
  }));
};
const wall488 = (edge: number, L: number): Side => ({ edges: [edge], L, x: [] });
const len = (p: Pt2, q: Pt2): number => Math.hypot(q[0] - p[0], q[1] - p[1]);
export const MR = house({
  key: 'wfmr', house: 'w1039515488', photos: ['commons:Moulin Rouge Wien.jpg', 'commons:Wien 01 Alte Walfischgasse a.jpg', 'pmx:5aaa02c3', 'pmx:0cb05b72'],
  top: 6.55, foot: 6.3, wall: CREAM, trim: CREAM2, base: CREAM, sashes: WHITE,
  sides: [
    ...DRUM.slice(1).map((_, i) => wall488(12 + i, len(DRUM[i], DRUM[i + 1]))), ...[36, 37].map((e) => wall488(e, len(SOUTH[e - 36], SOUTH[e - 35]))),
    {
      edges: [38], L: 4.5, x: [], draw: (q) => {
        const run = (list: Pt2[], y0: number, win: (i: number, l: number) => number[]): void => { const pts = list.map(at); pts.slice(1).forEach((b, i) => q.on(pts[i], b, (p, l) => boards(p, l, y0, win(i, l)))); };
        run(DRUM, 0, () => []); run(WEST, 3.0, (i, l) => (i === 1 || i === 3 || i === 6 ? [l / 2] : [])); run(SOUTH, 0, (i, l) => (i === 2 ? [1.3] : i === 1 ? [l / 2] : [])); run(EAST, 0, (i, l) => (i === 7 ? [l / 2] : [])); glassBox(q);
        // white piers at the ends of the straight sides
        for (const P of [SOUTH[1], SOUTH[2], SOUTH[3], EAST[9]]) { const [x, z] = at(P); q.box(CREAM2, x - 0.3, x + 0.3, -0.6, 5.0, z - 0.3, z + 0.24, true); q.box(CREAM2, x - 0.36, x + 0.36, 5.0, 6.62, z - 0.36, z + 0.34, true); q.box(CREAM2, x - 0.38, x + 0.38, -0.6, 0.75, z - 0.38, z + 0.32, true); }
        // straight side: white door and shop window; towards the square a wide window
        q.box(CREAM2, 2.55, 4.0, 0, 2.75, 0.05, 0.16); q.box('#c5c2ba', 2.7, 3.85, 0.05, 2.6, 0.16, 0.18); q.on(at(SOUTH[1]), at(SOUTH[2]), (p, l) => { p.box(CREAM2, l / 2 - 1.05, l / 2 + 1.05, 1.0, 2.75, 0.05, 0.14); p.pane({ x: l / 2, w: 1.8, lo: 1.12, hi: 2.62 }, 0.15, 'sash#4a2523', 2, 1, 0.07); });
        marquee(q, EAST.map(at), 1.35); marquee(q, [SOUTH[0], SOUTH[1], SOUTH[2]].map(at), 1.0); q.on(at(EAST[6]), at(EAST[8]), (p, l) => { p.box(CREAM2, 0.3, l - 0.3, 0.95, 2.6, 0.1, 0.16); p.pane({ x: l / 2, w: l - 0.8, lo: 1.1, hi: 2.45 }, 0.17, 'sash#4a2523', 2, 1, 0.07); });
        // names of light tubes: on the terrace and above the balusters
        q.on(at([117.0, 291.4]), at([116.0, 297.0]), (p, l) => { for (const y of [3.5, 3.85]) p.box('metal#8d8f8f', 0.3, l - 0.3, y - 0.02, y + 0.02, 0.02, 0.06); for (let v = 0.4; v < l; v += 1.2) p.box('metal#8d8f8f', v - 0.02, v + 0.02, 3.1, 3.85, 0.0, 0.05); letters(p, SIGN, 'VAPIANO', l / 2, 3.9, 0.98, 0.07, 5.2, 0.12, true); });
        const top: Pt2[] = Array.from({ length: 12 }, (_, i) => { const t = (i + 0.5) / 12, b = 4 * t * (1 - t) * 1.0; return [122.2 - 1.9 * t - b * 0.95, 289.9 + 10.0 * t - b * 0.2]; }); [...'MOULIN ROUGE'].forEach((c, i) => { if (c === ' ') return; const [x, z] = top[i], n = Math.min(10, i), d: Pt2 = [top[n + 1][0] - top[n][0], top[n + 1][1] - top[n][1]], l = Math.hypot(...d) || 1, e: Pt2 = [(d[0] / l) * 0.42, (d[1] / l) * 0.42]; q.on(at([x - e[0], z - e[1]]), at([x + e[0], z + e[1]]), (p) => { p.box('metal#7d7f80', 0.4, 0.44, 6.4, 8.2, -0.12, -0.08); p.limb('metal#7d7f80', [0.42, 7.9, -0.1], [0.42, 6.5, -0.9], 0.02, 0.02, 4); letters(p, SIGN, c, 0.42, 7.75, 1.02, 0, 0.9, 0.22, true); }); });
        for (let i = 0; i < 6; i++) { const [x, z] = at([123.6 - i * 0.55, 289.9 + i * 2.1]); q.limb('#d6d5d0', [x, 6.4, z - 0.4], [x, 11.6, z - 0.4], 0.05, 0.03, 6); }
      },
    },
    ...EAST.slice(1).map((_, i) => wall488(39 + i, len(EAST[i], EAST[i + 1]))),
  ],
  rows: [{ y: [6.3, 6.55], at: [] }], members: [],
});
MR.front.bare = [...(MR.front.bare ?? []), ...Array.from({ length: 17 }, (_, i) => 19 + i)];
/** the white block between the pavilion and no. 11 */
export const MR2 = house({
  key: 'wfmw', house: 'w1039515489', photos: ['commons:Moulin Rouge Wien.jpg', 'pmx:a4f658f0'],
  top: 10.7, foot: 5.9, wall: CREAM, trim: CREAM2, base: CREAM, rough: CREAM, sashes: DARK,
  sides: [{ edges: [1], L: 1.2, x: [] }, { edges: [0], L: 3.7, x: [1.85], draw: (q, L) => { for (const [a, b] of [[0.55, L - 0.55]]) { q.box(CHERRY, a, b, 0.95, 4.9, 0, 0.05); q.detail(0.06, () => { for (let y = 1.0; y < 4.85; y += 0.125) q.box(CHERRY2, a, b, y, y + 0.09, 0.05, 0.085); }); } q.box(CREAM2, 1.35, 2.35, 3.3, 4.6, 0.05, 0.13); q.pane({ x: 1.85, w: 0.7, lo: 3.45, hi: 4.45 }, 0.15, 'sash#4a2523', 2, 1, 0.07); q.box(CREAM2, 0.85, 2.85, 1.0, 2.5, 0.05, 0.13); q.pane({ x: 1.85, w: 1.7, lo: 1.12, hi: 2.38 }, 0.15, 'sash#4a2523', 2, 1, 0.07); for (const x of [0.28, L - 0.28]) q.pilaster(CREAM2, x, 0.56, 0, 5.4, 0, 0.16); marquee(q, [[0.3, 0], [L - 0.3, 0]], 0.9); hanging(q, 0.35, 5.6, 1.0, 1.0, 'sash#b3202a', '#e8e2da', ['', 'VAPIANO', ''], false, 0.3); } }],
  rows: [{ y: [5.9, 10.7], lo: 7.0, hi: 9.2, w: 1.7, frame: 0.18, sash: [2, 2], face: 'joints', course: 0.5, sill: true }], members: [{ is: 'cornice', y: [5.4, 5.95], d: 0.35, under: 'none' }, { is: 'cornice', y: [10.0, 10.72], d: 0.4, under: 'none' }],
});

// ---------------------------------------------------------------- no. 12: white, fluted columns before the glass of two storeys, two pairs of women carry a balcony

const MILK: Mat = '#cbc8be', MILK2: Mat = '#d3d0c7', X12 = even(2.0, 27.2, 9);
export const W12 = house({
  key: 'wf12', house: 'w183923604', photos: ['commons:Wien 01 Walfischgasse a.jpg'],
  top: 25.7, foot: 7.3, wall: MILK, trim: MILK2, base: MILK, sashes: 'sash#8f8b84', ground: { foot: [0.5, 0.05, '#a9a69c'] },
  sides: [{
    edges: [1, 0], L: 29.2, x: X12, bays: X12.filter((_, i) => i !== 4).flatMap((x, i) => shops([x], { w: 2.35, hi: 3.5, lo: 0.35, kind: 'gift', n: 2, doors: i % 3 === 1 ? [0] : [], m: 'metal#3b3f41' })), holes: [{ x: 14.6, w: 2.6, lo: -1, hi: 5.6, arch: true, as: 'way', deep: 2.6 }],
    draw: (q, L) => {
      const S = MILK2, c = 14.6; for (const [i, x] of X12.entries()) if (i !== 4) { q.box('#2f3335', x - 1.17, x + 1.17, 3.5, 6.0, 0.005, 0.02); q.pane({ x, w: 2.3, lo: 4.1, hi: 5.95 }, 0.06, 'metal#3b3f41', 3, 1, 0.05); q.box(['#7f8f93', '#3a4048', '#7d3b3a', '#b0813f', '#3a4048', '#7f8f93', '#3a4048', '#8a8d8a', '#3a4048'][i] as Mat, x - 1.15, x + 1.15, 3.5, 4.02, 0.02, 0.1); rails(q, IRON, x - 1.1, x + 1.1, 4.1, 0.75, 0.1, 0.12, 0.022); }
      for (const [i, x] of [0.42, ...X12.slice(0, 8).map((v, k) => (v + X12[k + 1]) / 2), L - 0.42].entries()) { if (i === 4 || i === 5) continue; q.pilaster(S, x, 0.62, 0.6, 6.1, 0, 0.26); q.box(S, x - 0.4, x + 0.4, -0.6, 0.62, 0, 0.36, true); q.detail(0.08, () => { for (let k = -2; k <= 2; k++) q.box(MILK, x + k * 0.11 - 0.025, x + k * 0.11 + 0.025, 0.9, 5.5, 0.26, 0.285); }); }
      q.box(S, 0, L, 6.1, 6.45, 0, 0.3, true); q.box(MILK, 0, L, 6.45, 6.95, 0, 0.22); q.box(S, 0, L, 6.95, 7.32, 0, 0.5, true); q.detail(0.1, () => { for (let v = 0.2; v < L; v += 0.24) q.box(S, v - 0.07, v + 0.07, 6.78, 6.95, 0.22, 0.34); });
      // portico
      for (const s of [-1, 1]) { const x = c + s * 2.0; q.box(S, x - 0.5, x + 0.5, -0.6, 0.95, 0, 1.35, true); q.column(S, x, 0.9, 0.95, 6.1, 0.31, 14); for (const u of [-1, 1]) q.arc(S, x + u * 0.33, 5.85, 0.06, 0.2, 1.05, 1.22, 0, Math.PI * 2, 10); q.pilaster(S, x, 0.66, 0.6, 6.1, 0, 0.2); } hem(q, S, { x: c, w: 2.6, lo: 0, hi: 5.6, rise: 1.3 }, 0, 0.26, 0.12);
      q.box(S, c - 2.5, c + 2.5, 6.1, 6.95, 0, 1.3, true); q.box(S, c - 2.65, c + 2.65, 6.95, 7.32, 0, 1.55, true); balcony(q, S, c - 2.45, c + 2.45, 7.35, 1.3, 'stone'); for (const s of [-1, 1]) for (const [u, name] of [[1.95, 'hygieia'], [1.25, 'madonna']] as const) { q.box(S, c + s * u - 0.3, c + s * u + 0.3, 7.3, 8.35, 0.4, 1.0, true); sitting(q, name, '#d5d2ca', c + s * u, 8.35, 0.7, 2.65, s * -0.3, s > 0); q.box(S, c + s * u - 0.24, c + s * u + 0.24, 10.95, 11.3, 0.45, 0.95, true); }
      q.box(S, c - 2.4, c + 2.4, 11.3, 11.75, 0, 1.15, true); q.detail(0.1, () => { for (let v = c - 2.3; v < c + 2.4; v += 0.26) q.box(S, v - 0.08, v + 0.08, 11.5, 11.72, 1.15, 1.27); }); balcony(q, S, c - 2.55, c + 2.55, 12.05, 1.3, 'iron');
      // strips of tendrils beside the windows of the first floor
      for (const x of X12) for (const s of [-1, 1]) if (Math.abs(x - c) > 1) stamp(q, 'wf12 strip', x + s * 1.12, 0, 0, (p) => { p.box(S, -0.23, 0.23, 7.95, 11.25, 0, 0.09); p.box(S, -0.3, 0.3, 11.25, 11.5, 0, 0.16, true); p.detail(0.08, () => { for (let y = 8.2; y < 11.1; y += 0.3) { p.ball(S, [0, y, 0.1], [0.07, 0.1, 0.05], 5); for (const u of [-1, 1]) p.ball(S, [u * 0.11, y + 0.13, 0.1], [0.07, 0.045, 0.035], 5); } }); });
      for (const x of X12) { aedicule(q, S, x, 12.75, 15.0, 1.25); q.prism(S, [[x - 1.15, 15.45], [x + 1.15, 15.45], [x, 16.05]], 0, 0.42); mask(q, S, x, 15.65, 0.42, 0.34); } hanging(q, X12[2] + 1.5, 6.0, 1.5, 1.05, '#2f3b52', '#dfe2e4', ['', 'alpenverein', 'edelweiss'], false, 0.35);
    },
  }],
  rows: plainRow([[7.3, 12.0, 8.2, 11.1], [12.0, 16.4, 12.75, 15.0], [16.4, 20.2, 17.1, 19.1], [20.2, 25.7, 21.0, 22.7]], { w: 1.25, frame: 0.12, sash: [2, 2] }, [{ sill: false }, { sill: false }, { head: 'slab', frieze: 0.2, out: 0.26 }, {}]),
  members: [{ is: 'cornice', y: [11.75, 12.1], d: 0.3, under: 'teeth' }, { is: 'belt', y: [16.25, 16.45], d: 0.12 }, { is: 'belt', y: [20.05, 20.25], d: 0.12 }, { is: 'cornice', y: [24.1, 25.72], d: 0.85, under: 'corbels', step: 0.6 }],
});

// ---------------------------------------------------------------- no. 10 (Akademiestraße 1b), Vaugoin-Hof: flats of the fifties, plain and pale yellow-green over a white ground floor

const REED: Mat = '#c0bca0', REED2: Mat = '#cdc9b4', X10 = even(1.3, 29.1, 12), X10a = even(1.5, 20.1, 7), LOWW: Mat = '#c9cac6';
const flats = plainRow([[4.4, 7.6, 5.4, 6.9], [7.6, 10.7, 8.5, 10.0], [10.7, 13.8, 11.6, 13.1], [13.8, 16.9, 14.7, 16.2], [16.9, 20.0, 17.8, 19.3], [20.0, 23.0, 20.9, 22.4], [23.0, 26.1, 23.8, 25.2]], { w: 1.35, frame: 0.05, sash: [2, 1], sill: true });
const board10 = (q: Part, x: number, w: number, m: Mat): void => { q.box(m, x - w / 2, x + w / 2, 3.35, 4.1, 0, 0.12, true); };
export const W10 = house({
  key: 'wf10', house: 'w34248671', photos: ['pmx:5aaa02c3', 'pmx:7c59aed2', 'commons:Wien 01 Walfischgasse a.jpg'],
  top: 26.1, foot: 4.4, wall: REED, trim: REED2, base: LOWW, sashes: WHITE, ground: { foot: [0.4, 0.03, '#a9aaa6'] },
  sides: [
    { edges: [13, 12], L: 30.4, x: X10, bays: [...shops([3.2, 7.8, 12.4, 22.0, 26.6], { w: 3.6, hi: 3.2, lo: 0.4, kind: 'generic', n: 3, doors: [2], m: 'metal#a7aaaa' })], holes: [{ x: 17.2, w: 1.8, lo: -1, hi: 2.8, as: 'door', m: 'sash#6b6a62', light: 'glass', ring: 0.08 }], draw: (q) => { board10(q, 3.2, 3.6, '#d2b62e'); board10(q, 7.8, 3.6, '#d2b62e'); board10(q, 12.4, 3.6, '#6f9a45'); board10(q, 22.0, 3.6, '#c7c8c4'); board10(q, 26.6, 3.6, '#c7c8c4'); q.box(REED2, 0, 30.4, 4.28, 4.42, 0, 0.12); for (const [i, x] of X10.entries()) if (i % 3 === 1) for (const y of [8.35, 11.45, 14.55, 17.65, 20.75]) rails(q, IRON, x - 0.8, x + 0.8, y, 0.75, 0.16, 0.12, 0.02); } },
    ...([[11, 1.5], [10, 1.7], [9, 1.8], [8, 1.7], [7, 1.4]] as const).map(([edge, L], i): Side => ({ edges: [edge], L, x: i % 2 ? [] : [L / 2], rows: { 1: { w: 1.05 }, 2: { w: 1.05 }, 3: { w: 1.05 }, 4: { w: 1.05 }, 5: { w: 1.05 }, 6: { w: 1.05 }, 7: { w: 1.05 } }, bays: i % 2 ? shops([L / 2], { w: 1.3, hi: 3.3, lo: 0.4, kind: 'generic', n: 1, m: 'metal#a7aaaa' }) : [] })),
    { edges: [6], L: 21.6, x: X10a, bays: shops([2.6, 7.2, 14.4, 18.8], { w: 3.2, hi: 3.2, lo: 0.6, kind: 'generic', n: 2, m: 'metal#a7aaaa' }), holes: [{ x: 10.8, w: 1.7, lo: -1, hi: 2.8, as: 'door', m: 'sash#6b6a62', light: 'glass', ring: 0.08 }], draw: (q) => q.box(REED2, 0, 21.6, 4.28, 4.42, 0, 0.12) },
  ],
  rows: flats, members: [{ is: 'cornice', y: [25.7, 26.12], d: 0.4, under: 'none' }],
});

// ---------------------------------------------------------------- Akademiestraße 2b: cream, two storeys of tall openings, plates of burnt clay under the windows, blue awnings

const ECRU: Mat = '#c8bfab', ECRU2: Mat = '#d0c8b6', CLAY: Mat = '#a98368', X2w = even(1.55, 34.1, 12), X2a = even(1.6, 22.7, 8);
const clay = (q: Part, xs: number[]): void => { for (const x of xs) for (const y of [8.62, 12.9]) stamp(q, 'wf2 clay', x, y, 0, (p) => { p.box(ECRU2, -0.95, 0.95, 0, 0.78, 0, 0.05); p.box(CLAY, -0.82, 0.82, 0.12, 0.66, 0.05, 0.07); p.detail(0.08, () => { for (let k = -3; k <= 3; k++) { p.arc(ECRU2, k * 0.23, 0.39, 0.05, 0.1, 0.07, 0.1, 0, Math.PI * 2, 8); } }); }); };
const flat2 = { w: 1.75, hi: 3.9, lo: 0.4, kind: 'restaurant' as const, n: 1, m: 'metal#33373b' as Mat };
export const W2b = house({
  key: 'wf2b', house: 'r2499210', photos: ['pmx:5aaa02c3', 'pmx:7c59aed2', 'pmx:93514dbd'],
  top: 25.8, foot: 4.7, wall: ECRU, trim: ECRU2, rough: ECRU, sashes: DARK, ground: { course: 0.55, len: 60, deep: 0.06, from: 0.7, to: 4.4, foot: [0.7, 0.08, '#a39b89'] },
  sides: [
    { edges: [2], L: 24.3, x: X2a, bays: shops(X2a.filter((_, i) => i !== 3), flat2), holes: [{ x: X2a[3], w: 1.8, lo: -1, hi: 3.9, as: 'door', m: 'sash#4a3426', light: 'glass', ring: 0.18 }], draw: (q) => { clay(q, X2a); for (const s of [-1, 1]) bracket(q, ECRU2, X2a[3] + s * 1.15, 7.2, 8.25, 0, 0.75, 0.3); balcony(q, ECRU2, X2a[3] - 1.6, X2a[3] + 1.6, 8.5, 0.9, 'stone'); hanging(q, X2a[6], 4.45, 1.2, 1.05, '#25365c', '#dfe2e6', ['LEVANTE', 'Café - Bistro'], false, 0.3); } },
    { edges: [1, 0], L: 35.7, x: X2w, bays: shops(X2w.filter((_, i) => i !== 6), flat2), holes: [{ x: X2w[6], w: 1.8, lo: -1, hi: 3.9, as: 'door', m: 'sash#4a3426', light: 'glass', ring: 0.18 }], draw: (q) => { clay(q, X2w); for (const s of [-1, 1]) bracket(q, ECRU2, X2w[6] + s * 1.15, 7.2, 8.25, 0, 0.75, 0.3); balcony(q, ECRU2, X2w[6] - 1.6, X2w[6] + 1.6, 8.5, 0.9, 'stone'); } },
  ],
  rows: plainRow([[4.7, 8.5, 5.2, 7.5], [8.5, 12.8, 9.5, 11.9], [12.8, 16.7, 13.75, 15.9], [16.7, 20.2, 17.5, 19.3], [20.2, 25.8, 21.0, 22.7]], { w: 1.25, frame: 0.16, sash: [2, 2] }, [{ face: 'bands', course: 0.5, deep: 0.05, arch: true, sill: false, frame: 0.2 }, { head: 'slab', frieze: 0.24, out: 0.3, sill: false }, { head: 'slab', frieze: 0.16, out: 0.24, sill: false }, {}, {}]),
  members: [{ is: 'belt', y: [4.5, 4.75], d: 0.14 }, { is: 'cornice', y: [8.2, 8.55], d: 0.34, under: 'teeth' }, { is: 'belt', y: [20.05, 20.25], d: 0.12 }, { is: 'cornice', y: [24.3, 25.82], d: 0.8, under: 'corbels', step: 0.6 }, { is: 'balcony', line: 0, at: [1, 2, 4, 5, 6, 7, 8], w: 1.4, y: 5.15, d: 0.2, rail: 'scroll' }, { is: 'balcony', line: 1, at: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12], w: 1.4, y: 5.15, d: 0.2, rail: 'scroll' }, { is: 'awning', line: 0, over: [4.6, 8.4], y: 4.35, awning: { m: '#33508c', d: 2.3, drop: 0.9, valance: 0.28, s: 'RESTAURANT LEVANTE', ink: '#dfe2e6' } }, { is: 'awning', line: 1, over: [0.6, 3.4], y: 4.35, awning: { m: '#33508c', d: 2.3, drop: 0.9, valance: 0.28, s: 'RESTAURANT LEVANTE', ink: '#dfe2e6' } }],
});

// ---------------------------------------------------------------- no. 4: flats of the fifties, cream, wide and narrow windows by turns; the passage to the theatre

const PALE: Mat = '#cbc7b4', PALE2: Mat = '#d2cfc0', X4w = [2.5, 6.6, 10.7, 12.9, 17.2, 22.4], W4x = { 0: { w: 2.0 }, 1: { w: 2.0 }, 2: { w: 1.05, sash: [1, 1] as [number, number] }, 3: { w: 1.05, sash: [1, 1] as [number, number] } }, WINE: Mat = '#6e2430';
export const W4 = house({
  key: 'wf04', house: 'w185905039', photos: ['commons:Pension Suzanne, Walfischgasse 4, Vienna.jpg'],
  top: 25.6, foot: 4.0, wall: PALE, trim: PALE2, base: '#bdb9ae', sashes: WHITE, ground: { foot: [0.4, 0.03, '#8f8d88'] },
  sides: [{
    edges: [0], L: 25.3, x: X4w, bays: [{ x: 2.6, w: 4.2, hi: 2.8, lo: 0.3, kind: 'restaurant', n: 3, doors: [1], m: DARK }, { x: 7.4, w: 4.4, hi: 2.8, lo: 0.3, kind: 'restaurant', n: 3, doors: [2], m: DARK }, { x: 15.8, w: 4.6, hi: 2.8, lo: 0.3, kind: 'restaurant', n: 3, doors: [0], m: 'metal#a7a49a' }], holes: [{ x: 11.6, w: 2.4, lo: -1, hi: 2.8, as: 'door', m: 'metal#77756f', light: 'glass', ring: 0.06 }, { x: 21.7, w: 5.2, lo: -1, hi: 3.0, as: 'way', deep: 3 }],
    draw: (q, L) => { q.box('#24262b', 0.4, 4.8, 2.85, 3.6, 0, 0.14, true); q.box(WINE, 5.1, 9.7, 2.85, 3.6, 0, 0.14, true); letters(q, '#e5dfd6', 'KO:ON', 7.4, 3.22, 0.5, 0.15, 3.6, 0.02, false); q.box('#c6bda6', 13.4, 18.2, 2.85, 3.6, 0, 0.12, true); letters(q, '#3f3a34', 'SHODAI', 15.8, 3.22, 0.36, 0.13, 3.2, 0.02, false); q.box(WINE, 18.9, 24.6, 3.0, 4.35, 0, 0.18, true); letters(q, '#8b8f94', 'stadt', 20.45, 3.66, 0.8, 0.19, 2.3, 0.02, false); letters(q, '#dedcd8', 'Theater', 23.0, 3.66, 0.8, 0.19, 2.9, 0.02, false); hanging(q, 10.2, 5.3, 1.35, 0.9, '#d8d5cb', '#4d5a52', ['', 'PENSION', 'SUZANNE'], true, 0.35); q.box(PALE2, 0, L, 3.9, 4.02, 0, 0.08); },
  }],
  rows: Array.from({ length: 7 }, (_, i): Partial<FrontRow> & { y: [number, number] } => ({ y: [4.0 + i * 3.06, i === 6 ? 25.6 : 7.06 + i * 3.06], lo: 5.1 + i * 3.06, hi: 6.6 + i * 3.06, w: 2.3, frame: 0.05, sill: true, sash: [3, 1], bays: W4x })) as FrontRow[],
  members: [{ is: 'awning', over: [1.65, 2.85], y: 2.85, awning: { m: '#8b2434', d: 1.5, drop: 0.5, valance: 0.18 } }, { is: 'cornice', y: [25.2, 25.62], d: 0.4, under: 'none' }],
});

// ---------------------------------------------------------------- no. 7: old white house with green windows, inn with a glazed porch under a dome of iron lace

const CALX: Mat = '#d0cec8', CALX2: Mat = '#d6d4ce', GREEN7: Mat = 'sash#2f4440';
export const W7 = house({
  key: 'wf07', house: 'r2470225', photos: ['commons:Wien 01 Walfischgasse 07 a.jpg', 'commons:Wien 01 Alte Walfischgasse a.jpg'],
  top: 23.1, foot: 4.7, wall: CALX, trim: CALX2, sashes: GREEN7, ground: { foot: [0.4, 0.03, '#b9b6ae'] },
  sides: [
    { edges: [0], L: 5.3, x: [1.4, 3.9], holes: [{ x: 2.6, w: 1.3, lo: 0.5, hi: 3.0, arch: true, as: 'sash', m: GREEN7, rows: 3, ring: 0.16 }] },
    {
      edges: [1], L: 11.1, x: [1.5, 4.2, 6.9, 9.6], holes: [{ x: 3.2, w: 1.9, lo: -1, hi: 2.8, as: 'door', m: GREEN7, light: 'glass', ring: 0 }, { x: 6.6, w: 1.4, lo: -1, hi: 3.1, arch: true, as: 'way', deep: 1.4, ring: 0.12 }, { x: 9.5, w: 1.6, lo: -1, hi: 3.3, arch: true, as: 'door', m: 'sash#a0662f', light: 'wood', ring: 0.16 }],
      draw: (q) => {
        const c = 3.2, ring: Pt2[] = [[c - 1.35, 0], [c - 1.35, 0.75], [c - 0.8, 1.25], [c + 0.8, 1.25], [c + 1.35, 0.75], [c + 1.35, 0]]; ring.slice(1).forEach((b, i) => q.on(ring[i], b, (p, l) => { const door = i === 2; p.box(GREEN7, 0, l, -0.3, door ? 0.05 : 0.75, -0.06, 0.02, true); p.pane({ x: l / 2, w: l - 0.06, lo: door ? 0.05 : 0.75, hi: 2.75 }, 0, GREEN7, door ? 4 : 2, 4, 0.06); p.box(GREEN7, -0.03, l + 0.03, 2.75, 3.05, -0.08, 0.06, true); }));
        for (let k = 0; k < 4; k++) { const f = (t: number): [number, number] => [Math.cos((t * Math.PI) / 8), Math.sin((t * Math.PI) / 8)], [r0, h0] = f(k), [r1, h1] = f(k + 1); ring.slice(1).forEach((b, i) => { const a = ring[i], P = (p: Pt2, r: number, h: number): [number, number, number] => [c + (p[0] - c) * r, 3.05 + h * 1.0, p[1] * r]; q.quad(k % 2 ? '#3b403f' : '#33383a', P(a, r0, h0), P(b, r0, h0), P(b, r1, h1), P(a, r1, h1)); }); }
        letters(q, '#3a3d3b', "Plachuttas", 6.6, 4.05, 0.24, 0.01, 1.4, 0.02, false); letters(q, '#2f3331', 'GASTHAUS zur OPER', 9.1, 4.05, 0.34, 0.01, 3.4, 0.03, false); for (const x of [5.45, 7.9]) { q.box('#34383a', x - 0.2, x + 0.2, 1.5, 3.1, 0, 0.06); q.limb(IRON, [x + 0.45, 2.6, 0], [x + 0.45, 2.75, 0.3], 0.015, 0.015, 4); q.box('#d9cfae', x + 0.36, x + 0.54, 2.35, 2.62, 0.22, 0.4, true); }
      },
    },
  ],
  rows: plainRow([[4.7, 9.0, 5.7, 7.6], [9.0, 13.4, 9.9, 12.2], [13.4, 17.9, 14.2, 16.5], [17.9, 23.1, 18.9, 20.8]], { w: 1.2, frame: 0.05, sash: [2, 3] }, [{ head: 'slab', frieze: 0.3, out: 0.16 }, { head: 'slab', frieze: 0.34, out: 0.18 }, { head: 'slab', frieze: 0.34, out: 0.18 }, {}]),
  members: [{ is: 'belt', y: [4.5, 4.72], d: 0.1 }, { is: 'cornice', y: [22.4, 23.12], d: 0.4, under: 'none' }],
});

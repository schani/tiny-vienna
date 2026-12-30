import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import type { FrontRow } from '../plan';
import { lantern, letters, type Hole } from './herrengassePieces';
import { rails } from './kaerntnerPieces';
import { veil } from './opernPieces';
import { archway, corbels, railing, steps } from './ringPieces';
import { hoodOn, jamb } from './schillerPieces';
import { slimPil } from './towerPieces';
import { eaves, even, house, type Side } from './viertelKit';

/** Gauermanngasse 2 to 4, a whole block between Getreidemarkt and Nibelungengasse, built 1871 and 1872: arches between pilasters at the corners and in the middle, plain windows with ledges and gables in the wings. After photographs of Commons, see photos.md. */

const W: Mat = '#d6d1c1', S: Mat = '#d8d3c4', R: Mat = '#d3cebe', F: Mat = 'sash#dfe1dc', BLK: Mat = 'metal#26282a', RED: Mat = '#a92a25', TOP = 25.2;
/** sill, crown of the window; foot and head of the pilasters */
const FL: Array<[number, number, number, number]> = [[7.65, 9.85, 6.9, 10.7], [12.05, 14.2, 11.5, 15.2], [16.25, 18.4, 15.75, 19.3], [20.5, 22.7, 19.9, 23.9]];
const apron = (q: Part, x: number, half: number, y: number, floor: number): void => { q.box(S, x - half - 0.12, x + half + 0.12, y - 0.16, y - 0.02, 0, 0.18, true); const h = Math.min(0.62, y - 0.2 - floor); if (h > 0.25) { rails(q, S, x - half, x + half, y - 0.18 - h, h, 0.02, 0.3, 0.14); for (const s of [-1, 1]) q.box(S, x + s * (half + 0.12) - 0.12, x + s * (half + 0.12) + 0.12, y - 0.2 - h, y - 0.16, 0, 0.1); } };
/** round arches on a ledge at the springing, a stone at the crown */
const arched = (q: Part, x: number, a: number, b: number): void => { for (const [k, [lo, hi, y0]] of FL.entries()) { archway(q, S, x, 1.16, hi, { rim: 0.17, d: 0.08 }); q.box(S, x - 0.1, x + 0.1, hi - 0.03, hi + 0.38, 0, 0.18, true); const y = hi - 0.58; for (const [u, v] of [[a, x - 0.58], [x + 0.58, b]]) if (v - u > 0.1) q.box(S, u, v, y - 0.09, y + 0.04, 0, 0.1, true); for (const s of [-1, 1]) q.box(S, x + s * 0.66 - 0.08, x + s * 0.66 + 0.08, lo, y - 0.09, 0, 0.06); if (k || y0 < 7) apron(q, x, 0.62, lo, y0); } };
const post = (q: Part, x: number, w = 0.42): void => { for (const [k, [, , y0, y1]] of FL.entries()) slimPil(q, S, x, w, y0, y1, k > 0, 0.14); };
/** windows of the wings: ledges on scrolls, gables in the second floor, plain frames over them */
const plain = (q: Part, xs: number[]): void => {
  for (const x of xs) {
    for (const [lo, hi] of FL) jamb(q, S, x, 0.62, lo, hi, 0.15, 0.08);
    for (const s of [-1, 1]) { q.box(S, x + s * 0.92 - 0.12, x + s * 0.92 + 0.12, 7.4, 9.9, 0, 0.07); bracket(q, S, x + s * 0.92, 9.9, 10.5, 0, 0.3, 0.2); } q.box(S, x - 0.8, x + 0.8, 10.1, 10.5, 0, 0.05); q.box(S, x - 1.16, x + 1.16, 10.5, 10.66, 0, 0.36, true);
    hoodOn(q, S, W, x, 14.72, 1.14, 'g', { out: 0.36, rise: 0.42, drop: 0.46, w: 0.17 }); q.box(S, x - 0.9, x + 0.9, 18.78, 18.92, 0, 0.18, true);
    for (const [k, [lo, , y0]] of FL.entries()) if (k < 3) apron(q, x, 0.62, lo, y0); else q.box(S, x - 0.84, x + 0.84, lo - 0.15, lo - 0.02, 0, 0.14, true);
    // low iron bar before the glass
    for (const [lo] of FL.slice(0, 2)) for (const v of [0.3, 0.42]) q.box('iron#2d2e30', x - 0.6, x + 0.6, lo + v - 0.012, lo + v + 0.012, -0.03, 0);
  }
};
const V = FL.map(([lo, hi]): [number, number, number] => [lo, hi, 1.2]);
const crown = (q: Part, L: number): void => { q.box(S, 0, L, 23.2, 23.32, 0, 0.08, true); corbels(q, S, 0, L, 24.0, 24.66, 0.72, 0.76, 0.3); eaves(q, L, TOP, 0.95, 0.7, -1.0, 'metal#5f676b'); };
const balcony = (q: Part, L: number, at: number[], ends: [number, number] = [0, 0]): void => { const o = 1.25; for (const x of at) bracket(q, S, x, 5.35, 6.35, 0, 1.05, 0.44); steps(q, S, -ends[0], L + ends[1], 6.33, [[0.16, o], [0.24, o + 0.16]]); };
const banded = { course: 0.5, len: 40, deep: 0.1, from: 0.55, to: 5.55, foot: [0.55, 0.14, '#b9b4a6'] as [number, number, string] };
const over = (q: Part, xs: number[], w: number, hi: number): void => { for (const x of xs) { archway(q, S, x, w, hi, { rim: 0.26, d: 0.14 }); q.prism(S, [[x - 0.14, hi - 0.04], [x + 0.14, hi - 0.04], [x + 0.24, hi + 0.58], [x - 0.24, hi + 0.58]], 0, 0.26); } };
/** a corner part: one arch between pairs of pilasters */
const corner = (edge: number, L: number, hole: Partial<Hole>, own: (q: Part, L: number) => void): Side => { const x = L / 2; return { edges: [edge], L, x: [x], rows: ROUND([0]), holes: [{ x, w: 2.3, lo: 0.35, hi: 4.75, arch: true, as: 'shop', kind: 'generic2', m: BLK, ring: 0, wedge: 0, cols: 2, ...hole }], draw: (q, l) => { arched(q, x, 1.62, l - 1.62); for (const v of [0.42, 1.18, l - 1.18, l - 0.42]) post(q, v); for (const s of [-1, 1]) for (const [lo, hi, y0] of FL) q.box(S, x + s * (x - 1.62 - 0.42) - 0.02, x + s * (x - 1.62 - 0.42) + 0.02, Math.max(lo - 0.4, y0 + 0.2), hi - 0.7, 0, 0.03); over(q, [x], 2.3, 4.75); crown(q, l); veil(q, [x], V, edge); own(q, l); } }; };
const ROUND = (l: number[]): NonNullable<Side['rows']> => Object.fromEntries([1, 2, 3, 4].map((r) => [r, { bays: Object.fromEntries(l.map((i) => [i, { arch: true, w: 1.16 }])) }]));
const step = (edge: number, L: number): Side => ({ edges: [edge], L, x: [], holes: [], draw: (q) => { q.box(S, 0, L, 23.9, 24.66, 0, 0.3); } });
const rail = (q: Part, a: number, b: number): void => { rails(q, S, a, b, 6.73, 0.86, 1.18, 0.27, 0.2); q.box(S, a, b, 7.56, 7.7, 1.02, 1.36, true); };

const X4 = even(1.95, 13.55, 4), XM = even(1.62, 21.06, 7), XG = even(2.2, 23.1, 7), XN = [2.05, 4.75, ...even(8.7, 26.8, 6)];
const glass = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 2.25, lo: 0.32, hi: 4.95, as: 'shop', kind: 'generic2', m: BLK, ring: 0, wedge: 0, cols: 1, ...o });
const wing = (q: Part, L: number, seed: number): void => { plain(q, X4); crown(q, L); veil(q, X4, V, seed); for (const x of X4) q.box(BLK, x - 1.1, x + 1.1, 3.72, 3.78, -0.19, -0.12); };
export const Gau2 = house({
  key: 'gau2', house: 'context-140', photos: ['commons:Gauermanngasse 02.jpg', 'commons:Gauermanngasse 03.jpg', 'commons:Gauermanngasse 04.jpg', 'commons:Gauermanngasse 05.jpg', 'commons:Wien 01 Gauermanngasse a.jpg', 'commons:2013 Wien 0227 (8643930060).jpg'], top: TOP, foot: 6.2, wall: W, trim: S, rough: R, base: R, sashes: F, ground: banded,
  sides: [
    corner(12, 6.17, {}, (q, L) => { balcony(q, L, [0.5, 1.2, L - 1.2, L - 0.5]); railing(q, S, 0.1, L - 0.1, 6.73, 1.3, 0.9); }), step(13, 0.28),
    { edges: [14], L: 25.33, x: XG, holes: [], bays: [{ x: 6.4, w: 11.6, hi: 5.0, lo: 0.3, kind: 'generic2' as const, m: BLK, n: 8, doors: [6] }, { x: 18.9, w: 11.6, hi: 5.0, lo: 0.3, kind: 'generic2' as const, m: BLK, n: 8, doors: [1] }], draw: (q, L) => { plain(q, XG); crown(q, L); veil(q, XG, V, 3); for (const [a, b] of [[0.6, 12.2], [13.1, 24.7]]) q.box(BLK, a, b, 3.7, 3.78, -0.2, -0.1); } },
    step(15, 0.49),
    corner(16, 6.28, {}, (q, L) => { balcony(q, L, [0.5, 1.2, L - 1.2, L - 0.5], [0, 0.55]); rail(q, 0.25, L + 0.45); q.box(S, 0, 0.34, 6.73, 7.72, 1.0, 1.38, true); q.on([0.1, 0], [0.1, 1.1], (p, l) => rails(p, S, 0, l, 6.73, 0.86, 0, 0.27, 0.2)); q.box(RED, 0.5, 1.75, 3.1, 4.3, 0.14, 0.2, true); letters(q, '#ebe6dd', 'John Harris', 1.12, 3.95, 0.2, 0.2, 1.1, 0.004, false); }),
    corner(17, 6.43, {}, (q, L) => { balcony(q, L, [0.5, 1.2, L - 1.2, L - 0.5], [0.55, 0.55]); rail(q, -0.45, L + 0.45); for (const x of [-0.5, L + 0.5]) q.box(S, x - 0.2, x + 0.2, 6.73, 7.74, 0.96, 1.4, true); q.box(RED, L / 2 - 1.12, L / 2 + 1.12, 0.36, 2.1, -0.19, -0.14); letters(q, '#f0ece4', 'John Harris', L / 2, 1.55, 0.36, -0.14, 1.9, 0.004, false); letters(q, '#f0ece4', 'Fitness', L / 2, 1.15, 0.2, -0.14, 1.2, 0.004, false); q.arc('#c9352c', L / 2, 4.05, 0.36, 0.56, -0.18, -0.14, 0.7, Math.PI * 2 - 0.9, 18); }),
    corner(18, 6.07, { as: 'glazed', lo: -1 }, (q, L) => { balcony(q, L, [0.5, 1.2, L - 1.2, L - 0.5], [0.55, 0]); rail(q, -0.45, L - 0.25); q.box(S, L - 0.34, L, 6.73, 7.72, 1.0, 1.38, true); q.on([L - 0.1, 1.1], [L - 0.1, 0], (p, l) => rails(p, S, 0, l, 6.73, 0.86, 0, 0.27, 0.2)); }),
    step(19, 0.47),
    { edges: [20], L: 15.51, x: X4, holes: X4.map((x) => glass(x)), draw: (q, L) => { wing(q, L, 5); for (const [x, y, r] of [[X4[0], 3.0, 0.75], [X4[2], 2.6, 0.24], [X4[3], 3.6, 0.6]]) q.arc('#c9352c', x + 0.3, y, r * 0.66, r, -0.18, -0.15, 0.5, Math.PI * 2 - 0.6, 18); } },
    step(21, 0.5),
    { edges: [22], L: 22.68, x: XM, rows: ROUND([0, 1, 2, 3, 4, 5, 6]), holes: XM.map((x, i): Hole => ({ x, w: 1.95, lo: i === 0 || i === 6 ? -1 : 0.3, hi: 4.7, arch: true, as: i === 0 ? 'way' : i === 6 ? 'door' : 'shop', kind: 'generic2', m: i === 6 ? 'sash#3a3029' : BLK, light: 'glass', ring: 0, wedge: 0, cols: 2 })), draw: (q, L) => {
      const mid = XM.slice(1).map((x, i) => (x + XM[i]) / 2), at = [0.45, ...mid, L - 0.45]; for (const [i, x] of XM.entries()) { arched(q, x, at[i] + 0.2, at[i + 1] - 0.2); mask(q, S, x, 4.98, 0.26, 0.4); } for (const x of at) post(q, x, x < 1 || x > L - 1 ? 0.6 : 0.4); over(q, XM, 1.95, 4.7);
      crown(q, L); veil(q, XM, V, 4); balcony(q, L, at); rail(q, 0.3, L - 0.3); for (const x of [0.2, ...mid, L - 0.2]) q.box(S, x - 0.2, x + 0.2, 6.73, 7.74, 0.98, 1.4, true); for (const x of [0.1, L - 0.1]) q.on([x, 0], [x, 1.1], (p, l) => { rails(p, S, 0, l, 6.73, 0.86, -0.05, 0.27, 0.2); }); for (const x of mid) lantern(q, x, 4.75, 0.55);
    } },
    step(23, 0.47),
    { edges: [24], L: 15.55, x: X4, holes: X4.map((x, i) => glass(x, { kind: 'cafe', ...(i === 1 ? { as: 'glazed', lo: -1 } : {}) })), draw: (q, L) => { wing(q, L, 7); awning(q, { m: RED, d: 1.5, drop: 0.55, valance: 0.24 }, 0.9, 14.6, 3.6, 0.14); } },
    step(25, 0.45),
    corner(26, 6.29, { as: 'door', lo: -1, m: 'sash#8f2a26', light: 'glass', deep: 0.4 }, (q, L) => { balcony(q, L, [0.5, 1.2, L - 1.2, L - 0.5]); railing(q, S, 0.1, L - 0.1, 6.73, 1.3, 0.9); }),
    { edges: [27], L: 28.89, x: XN, rows: ROUND([0, 1]), holes: XN.map((x, i): Hole => ({ x, w: 2.15, lo: i === 3 ? -1 : 0.35, hi: 4.7, arch: true, as: i === 3 ? 'door' : 'shop', kind: 'generic2', m: i === 3 ? 'sash#5b4636' : BLK, light: 'glass', ring: 0, wedge: 0, cols: 2 })), draw: (q, L) => {
      arched(q, XN[0], 1.0, 3.2); arched(q, XN[1], 3.6, 5.8); for (const x of [0.4, 0.98, 3.4, 5.85, 6.43]) post(q, x, 0.38); plain(q, XN.slice(2)); crown(q, L); veil(q, XN, V, 6); over(q, XN, 2.15, 4.7); for (const [i, s] of [[0, 'Fun'], [1, ''], [2, 'Style'], [4, '']] as const) { q.box(RED, XN[i] - 1.04, XN[i] + 1.04, 3.12, 3.52, -0.19, -0.14); if (s) letters(q, '#efe9e2', s, XN[i], 3.32, 0.2, -0.14, 1.2, 0.004, false); }
    } },
  ],
  rows: FL.map(([lo, hi], i): FrontRow => ({ y: [[6.2, 11.0], [11.0, 15.4], [15.4, 19.5], [19.5, TOP]][i] as [number, number], lo, hi, w: 1.24, frame: 0, sill: false, sash: [2, 2], face: 'joints', course: 0.48, len: 40, deep: 0.01 })),
  members: [{ is: 'belt', y: [5.6, 5.8], d: 0.14 }, { is: 'cornice', y: [6.2, 6.8], d: 0.3, under: 'none' }, { is: 'cornice', y: [10.7, 11.5], d: 0.4, under: 'none' }, { is: 'cornice', y: [15.2, 15.75], d: 0.36, under: 'none' }, { is: 'cornice', y: [19.3, 19.9], d: 0.36, under: 'none' }, { is: 'cornice', y: [24.6, TOP], d: 1.05, under: 'none' }],
});

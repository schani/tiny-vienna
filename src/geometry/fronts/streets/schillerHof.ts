import type { Mat, Part } from '../../heroes/iconicKit';
import type { Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { blocks, corbels, railing, steps } from './ringPieces';
import { bosses, hoodOn, jamb, sillOn } from './schillerPieces';
import { even, house, pipe } from './viertelKit';

/** Schillerhof between Schillerplatz, Elisabethstraße and Nibelungengasse: blocks up to the first floor, bows on scrolls between corner parts with gables. After photographs of Commons, see photos.md. */

const W: Mat = '#d0cbbe', S: Mat = '#d4d0c4', Q: Mat = '#c9c3b4', PLI: Mat = '#c3bfb4', FR: Mat = 'sash#cfd2d1', GRY: Mat = 'sash#a9aaa4';
type Kind = 'g' | 'b';
const dress = (q: Part, L: number, xs: number[], kinds: Kind[]): void => {
  for (const [i, x] of xs.entries()) {
    const g = kinds[i] === 'g';
    // first floor: frame with a keystone among the blocks; second: gable or bow on long scrolls, beads beside the frame; third: a shelf on scrolls; fourth: a frame with ears
    jamb(q, S, x, 0.6, 6.62, 8.85, 0.16, 0.1); q.prism(S, [[x - 0.12, 8.8], [x + 0.12, 8.8], [x + 0.18, 9.35], [x - 0.18, 9.35]], 0, 0.24);
    jamb(q, S, x, 0.6, 11.55, 14.2, 0.2, 0.1); for (const s of [-1, 1]) q.box(S, x + s * 0.98 - 0.11, x + s * 0.98 + 0.11, 11.5, 14.0, 0, 0.07); hoodOn(q, S, W, x, 15.0, g ? 1.42 : 1.3, kinds[i], { out: 0.62, rise: g ? 0.68 : 0.5, drop: 1.0, w: 0.22 }); q.box(S, x - 0.85, x + 0.85, 14.55, 14.98, 0, 0.07);
    jamb(q, S, x, 0.58, 16.8, 19.05, 0.17, 0.09); sillOn(q, S, x, 0.98, 16.76, 0.24); hoodOn(q, S, W, x, 19.5, 1.12, 's', { out: 0.48, drop: 0.85, w: 0.17 });
    jamb(q, S, x, 0.56, 21.2, 23.0, 0.16, 0.08); for (const s of [-1, 1]) q.box(S, x + s * 0.8 - 0.07, x + s * 0.8 + 0.07, 22.62, 23.2, 0, 0.09); q.prism(S, [[x - 0.09, 22.98], [x + 0.09, 22.98], [x + 0.13, 23.36], [x - 0.13, 23.36]], 0, 0.15);
  }
  blocks(q, S, 0, L, 5.92, 6.04, 0.16, 0.3); blocks(q, S, 0, L, 23.42, 23.56, 0.14, 0.3); corbels(q, S, 0, L, 23.95, 24.55, 0.92, 0.74, 0.26);
};
/** blocks at the edges of the parts: list of [place, side] */
const edges = (q: Part, list: Array<[number, 1 | -1]>): void => { for (const [x, s] of list) { bosses(q, S, x, 11.5, 20.35, s, 0.62, 0.12, 0.42); bosses(q, S, x, 20.7, 23.3, s, 0.62, 0.1, 0.42); } };
/** balcony of stone on two box corbels */
const land = (q: Part, x: number): void => { for (const s of [-1, 1]) { q.box(S, x + s * 1.05 - 0.26, x + s * 1.05 + 0.26, 10.5, 10.85, 0, 1.05, true); q.box(S, x + s * 1.05 - 0.21, x + s * 1.05 + 0.21, 10.15, 10.5, 0, 0.75, true); q.box(S, x + s * 1.05 - 0.16, x + s * 1.05 + 0.16, 9.9, 10.15, 0, 0.4, true); } steps(q, S, x - 1.85, x + 1.85, 10.85, [[0.12, 1.12], [0.16, 1.28]]); railing(q, S, x - 1.75, x + 1.75, 11.13, 1.16, 0.86); };
const V: Array<[number, number, number]> = [[6.62, 8.85, 1.2], [11.55, 14.2, 1.2], [16.8, 19.05, 1.16], [21.2, 23.0, 1.12]];
const arch = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.5, lo: 1.15, hi: 5.1, arch: true, as: 'sash', m: GRY, ring: 0, cols: 2, rows: 5, wedge: 0.72, ...o });
const cross = (q: Part, xs: number[]): void => { for (const x of xs) { q.box(S, x - 0.76, x + 0.76, 3.72, 3.96, -0.25, -0.02, true); q.box(S, x - 0.82, x + 0.82, 1.0, 1.16, 0, 0.18, true); for (const s of [-1, 1]) q.box(S, x + s * 0.68 - 0.07, x + s * 0.68 + 0.07, 1.16, 3.72, -0.25, -0.1); } };
/** ground floor towards the square: upright windows with a fan of stones over them, those at the ends under a shelf, ledge over the plinth, openings of the cellar */
const low = (q: Part, xs: number[]): void => { for (const [i, x] of xs.entries()) { const end = i === 0 || i === xs.length - 1; for (const s of [-1, 0, 1]) q.prism(S, [[x + s * 0.24 - 0.1, 4.28], [x + s * 0.24 + 0.1, 4.28], [x + s * 0.36 + 0.13, 4.8], [x + s * 0.36 - 0.13, 4.8]], 0, s ? 0.14 : 0.18); if (end) { q.box(S, x - 1.15, x + 1.15, 4.8, 4.94, 0, 0.2, true); q.box(S, x - 1.25, x + 1.25, 4.94, 5.08, 0, 0.3, true); } q.box('metal#34373a', x - 0.45, x + 0.45, 0.45, 0.95, 0, 0.175); } };
const X1 = [2.6, ...even(6.8, 41.5, 11), 45.65], X2 = [2.6, ...even(6.7, 41.3, 11), 45.4], X3 = [2.7, ...even(7.25, 17.45, 4), ...even(21.4, 42.2, 7), ...even(46.15, 56.35, 4), 60.9];
const kinds = (n: number): Kind[] => Array.from({ length: n }, (_, i) => (i === 0 || i === n - 1 ? 'g' : 'b')), gate = (x: number): Hole => arch(x, { as: 'door', w: 2.3, lo: -1, hi: 5.25, m: 'sash#5a4636', light: 'wood', deep: 0.6 });
const wing = (q: Part, L: number, xs: number[], seed: number, mid: number): void => { dress(q, L, xs, kinds(xs.length)); veil(q, xs, V, seed); edges(q, [[0, 1], [4.95, -1], [L - 4.95, 1], [L, -1]]); cross(q, xs.filter((_, i) => i !== mid)); if (mid >= 0) { q.box('#a9a59a', xs[mid] - 1.3, xs[mid] + 1.3, -0.5, 0.12, 0, 0.4, true); for (const s of [-1, 1]) q.box('#a39e92', xs[mid] + s * 1.42 - 0.17, xs[mid] + s * 1.42 + 0.17, -0.5, 0.75, 0, 0.45, true); } pipe(q, 5.06, 23.3); pipe(q, L - 5.06, 23.3); };
export const Shof = house({
  key: 'snh', house: 'r1666114', photos: ['commons:Elisabethstraße 09.JPG', 'commons:Wien 01 Nibelungengasse a.jpg', 'commons:Wien 01 Elisabethstraße a.jpg', 'commons:Wien 01 Makartgasse a.jpg', 'commons:Operngasse 16 Ansicht 2.jpg'], top: 25.45, foot: 6.3, drop: [0.85, 6.3], wall: W, trim: S, rough: Q, base: Q, sashes: FR, ground: { course: 0.5, len: 0.95, deep: 0.1, to: 5.8, foot: [1.15, 0.16, PLI] },
  sides: [
    { edges: [2], up: 0.2, L: 48.04, x: X2, holes: X2.map((x, i) => (i === 6 ? gate(x) : arch(x))), draw: (q, L) => { wing(q, L, X2, 2, 6); for (const x of [X2[0], X2[12]]) land(q, x); for (const s of [-1, 1]) q.limb('metal#b7b9b9', [X2[6] + s * 1.6, 5.2, 0.05], [X2[6] + s * 1.9, 6.4, 2.6], 0.03, 0.02, 5); } },
    { edges: [1], up: 0.1, L: 63.62, x: X3, holes: X3.map((x, i): Hole => ({ x, w: i === 0 || i === 16 ? 1.42 : 1.25, lo: 1.95, hi: 4.12, as: 'sash', m: GRY, ring: 0.17, cols: 2, rows: 4, sill: false })), draw: (q, L) => { low(q, X3); dress(q, L, X3, kinds(X3.length)); veil(q, X3, V, 6); edges(q, [[0, 1], [5.2, -1], [19.6, 1], [44.0, -1], [58.4, 1], [L, -1]]); for (const x of [X3[0], X3[16]]) land(q, x); pipe(q, 5.35, 23.3); pipe(q, 58.25, 23.3); q.box('#24467a', 1.0, 1.85, 3.6, 3.85, 0.1, 0.13, true); } },
    { edges: [0], up: -0.85, L: 48.27, x: X1, holes: X1.map((x, i) => (i === 6 ? gate(x) : arch(x))), draw: (q, L) => { wing(q, L, X1, 4, 6); land(q, X1[0]); q.box('#d9b93a', X1[6] + 1.75, X1[6] + 2.05, 1.5, 1.95, 0.1, 0.13, true); } },
  ],
  rows: plainRow([[6.3, 10.4, 6.62, 8.85], [10.4, 16.0, 11.55, 14.2], [16.0, 20.4, 16.8, 19.05], [20.4, 25.45, 21.2, 23.0]], { w: 1.2, frame: 0, sash: [2, 3], sill: false, face: 'plain' }, [{ face: 'rough', course: 0.46, len: 0.95, deep: 0.08, wall: '#cbc5b7' }, {}, { w: 1.16 }, { w: 1.12 }]),
  members: [{ is: 'cornice', y: [6.04, 6.32], d: 0.3, under: 'none' }, { is: 'belt', y: [1.55, 1.72], d: 0.16, line: 1 }, { is: 'belt', y: [10.3, 10.48], d: 0.12 }, { is: 'cornice', y: [10.7, 11.2], d: 0.5, under: 'none' }, { is: 'belt', y: [20.42, 20.68], d: 0.24 }, { is: 'belt', y: [23.6, 23.78], d: 0.14 }, { is: 'cornice', y: [24.55, 25.45], d: 1.12, under: 'none' }],
});


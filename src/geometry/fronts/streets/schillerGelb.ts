import type { Mat, Part } from '../../heroes/iconicKit';
import type { FrontRow } from '../plan';
import { opening, type Hole } from './herrengassePieces';
import { rails } from './kaerntnerPieces';
import { veil } from './opernPieces';
import { blocks, corbels, OAK, terrace } from './ringPieces';
import { hoodOn, jamb } from './schillerPieces';
import { turned } from './schillerRow';
import { slimPil } from './towerPieces';
import { even, house, pipe, type Side } from './viertelKit';

/** Nibelungengasse 8, Eschenbachgasse 7: yellow, two storeys of blocks, gables over the windows of the main floor, two round balconies one over the other on the cut corner. After a photograph of Commons, see photos.md. */

const W: Mat = '#cfb98e', S: Mat = '#d3c097', R: Mat = '#c9b286', F: Mat = 'sash#4e3029', TOP = 24.6;
const V: Array<[number, number, number]> = [[3.2, 5.1, 1.2], [7.2, 9.4, 1.2], [11.7, 13.8, 1.2], [15.95, 18.0, 1.14], [20.4, 21.95, 1.1]];
/** hanging garlands with a knot at every end */
const swags = (q: Part, L: number): void => q.detail(0.1, () => { const n = Math.max(2, Math.round(L / 1.25)), u = L / n; for (let k = 0; k < n; k++) { const c = (k + 0.5) * u, r = u * 0.42; for (let i = 0; i < 4; i++) { const a = -1 + i / 2, b = a + 0.5, y = (t: number): number => 19.32 - 0.3 * (1 - t * t); q.limb(S, [c + a * r, y(a), 0.04], [c + b * r, y(b), 0.04], 0.05 + 0.04 * (1 - Math.abs(a)), 0.05 + 0.04 * (1 - Math.abs(b)), 4); } q.ball(S, [k * u, 19.3, 0.04], [0.12, 0.13, 0.05], 5); } });
const dress = (q: Part, L: number, xs: number[], o: { seed: number; bal?: number[]; bal2?: number[]; gate?: number }): void => {
  for (const [i, x] of xs.entries()) {
    if (i !== o.gate) { q.box(S, x - 0.78, x + 0.78, 3.02, 3.17, 0, 0.14, true); q.box(S, x - 0.6, x - 0.54, 3.17, 5.1, 0, 0.03); q.box(S, x + 0.54, x + 0.6, 3.17, 5.1, 0, 0.03); }
    q.box(S, x - 1.16, x + 1.16, 7.0, 7.18, 0, 0.15, true); for (const s of [-1, 1]) slimPil(q, S, x + s * 0.86, 0.34, 7.18, 9.72, false, 0.12);
    if (!o.bal2?.includes(i)) { rails(q, S, x - 0.66, x + 0.66, 10.6, 0.8, 0.03, 0.34, 0.18); for (const s of [-1, 1]) q.box(S, x + s * 0.86 - 0.2, x + s * 0.86 + 0.2, 10.55, 11.5, 0, 0.14); } q.box(S, x - 1.12, x + 1.12, 11.48, 11.64, 0, 0.2, true);
    jamb(q, S, x, 0.6, 11.7, 13.8, 0.12, 0.06); for (const s of [-1, 1]) slimPil(q, S, x + s * 0.88, 0.24, 11.64, 14.2, false, 0.12); q.box(S, x - 1.06, x + 1.06, 14.2, 14.6, 0, 0.16, true); hoodOn(q, S, W, x, 14.6, 1.24, 'g', { out: 0.38, rise: 0.56, drop: 0 });
    jamb(q, S, x, 0.57, 15.95, 18.0, 0.2, 0.07);
    // top floor: frames with a low bow and a stone at its crown
    for (const s of [-1, 1]) { q.box(S, x + s * 0.65 - 0.1, x + s * 0.65 + 0.1, 20.3, 21.95, 0, 0.07); q.box(S, x + s * 0.72 - 0.1, x + s * 0.72 + 0.1, 21.5, 22.0, 0, 0.07); } q.prism(S, [[x - 0.82, 21.88], [x + 0.82, 21.88], [x + 0.82, 22.1], [x + 0.4, 22.26], [x, 22.31], [x - 0.4, 22.26], [x - 0.82, 22.1]], 0, 0.08); q.box(S, x - 0.13, x + 0.13, 21.85, 22.42, 0, 0.14, true);
  }
  veil(q, xs, V, o.seed); swags(q, L); q.box(S, 0, L, 18.62, 18.74, 0, 0.08, true); q.detail(0.1, () => { for (let v = 0.5; v < L; v += 1.1) q.arc(S, v, 22.62, 0.05, 0.12, 0, 0.05, 0, Math.PI * 2, 6); });
  corbels(q, S, 0, L, 5.72, 6.02, 0.24, 0.62, 0.2); blocks(q, S, 0, L, 22.85, 23.05, 0.14, 0.26); corbels(q, S, 0, L, 23.12, 23.86, 0.62, 0.74, 0.28);
  for (const i of o.bal ?? []) terrace(q, S, xs[i] - 1.62, xs[i] + 1.62, 6.5, 1.1, [xs[i] - 1.2, xs[i] + 1.2], { drop: 0.85, w: 0.42, h: 0.78 }); for (const i of o.bal2 ?? []) terrace(q, S, xs[i] - 1.4, xs[i] + 1.4, 10.6, 0.95, [xs[i] - 1.0, xs[i] + 1.0], { drop: 0.62, w: 0.36, h: 0.82 });
};
/** half round balcony on a fluted shell */
const shellBalcony = (q: Part, x: number, y: number, r: number, h: number, bowl: number): void => {
  const P = Math.PI / 2; turned(q, S, x, 0, -P, P, 16, [[0, y - 0.34 - bowl], [r * 0.32, y - 0.3 - bowl], [r * 0.72, y - 0.32 - bowl * 0.55], [r * 0.92, y - 0.34], [r * 1.02, y - 0.3], [r * 1.02, y - 0.14], [r * 1.1, y - 0.1], [r * 1.1, y], [0, y + 0.01]]);
  q.detail(0.08, () => { for (let k = 0; k <= 10; k++) { const a = -P + (Math.PI * k) / 10; q.limb(S, [x + Math.sin(a) * r * 0.4, y - 0.3 - bowl, Math.cos(a) * r * 0.4], [x + Math.sin(a) * r * 0.93, y - 0.36, Math.cos(a) * r * 0.93], 0.03, 0.075, 4); } });
  turned(q, S, x, 0, -P, P, 16, [[r - 0.2, y], [r, y], [r, y + 0.12], [r - 0.2, y + 0.12]]); turned(q, S, x, 0, -P, P, 16, [[r - 0.22, y + h - 0.12], [r + 0.03, y + h - 0.12], [r + 0.05, y + h], [r - 0.24, y + h], [r - 0.22, y + h - 0.12]]);
  for (let k = 0; k <= 12; k++) { const a = -P + 0.06 + ((Math.PI - 0.12) * k) / 12, X = x + Math.sin(a) * (r - 0.1), Z = Math.cos(a) * (r - 0.1); if (k % 6 === 0) q.box(S, X - 0.14, X + 0.14, y, y + h, Math.max(0, Z - 0.14), Z + 0.12, true); else { q.limb(S, [X, y + 0.12, Z], [X, y + h * 0.5, Z], 0.045, 0.085, 6); q.limb(S, [X, y + h * 0.5, Z], [X, y + h - 0.12, Z], 0.085, 0.045, 6); } }
};
const cellar = (x: number): Hole => ({ x, w: 1.05, lo: 0.35, hi: 1.55, as: 'sash', m: 'sash#3b3a37', ring: 0, wedge: 0, cols: 2, sill: false, bars: true });
const XE = even(1.95, 23.2, 7), XN = even(1.9, 34.25, 11);
const side = (edge: number, L: number, xs: number[], o: Parameters<typeof dress>[3], holes: Hole[], more?: (q: Part, L: number) => void): Side => ({ edges: [edge], L, x: xs, holes, ...(o.gate !== undefined ? { rows: { 1: { bays: { [o.gate]: null } } } } : {}), draw: (q, l) => { dress(q, l, xs, o); more?.(q, l); } });
export const Nib8 = house({
  key: 'nib8', house: 'context-511', photos: ['commons:Nibelungengasse8.jpg', 'commons:Elisabethstraße 12.JPG', 'commons:Wien 01 Eschenbachgasse a.jpg'], top: TOP, foot: 2.9, wall: W, trim: S, rough: R, base: W, sashes: F, ground: { course: 0.42, len: 40, deep: 0.07, from: 0.5, to: 2.6, foot: [0.5, 0.1, '#b9a67f'] },
  sides: [
    side(0, 25.17, XE, { seed: 2, bal: [0, 6], bal2: [3] }, XE.map((x, i) => (i === 3 ? { x, w: 1.5, lo: -1, hi: 2.45, as: 'door', m: OAK, ring: 0.14, wedge: 0, deep: 0.4 } : cellar(x))), (q) => pipe(q, 0.14, 22.8, 'metal#b8a47c')),
    { edges: [1], L: 3.75, x: [1.875], rise: [[0, 24.6, 1.76, 26.31, 'metal#7c8081'], [1.76, 26.31, 3.75, 24.6, 'metal#7c8081']], holes: [cellar(1.875)], draw: (q, L) => { dress(q, L, [1.875], { seed: 4, bal2: [0] }); shellBalcony(q, 1.875, 6.45, 1.45, 0.85, 0.7); shellBalcony(q, 1.875, 10.6, 1.3, 0.85, 0.62); } },
    side(2, 36.16, XN, { seed: 6, bal: [5], gate: 5 }, XN.flatMap((x, i): Hole[] => (i === 5 ? [{ x, w: 2.3, lo: -1, hi: 2.9, as: 'none', open: true, ring: 0 }] : [i === 2 ? { x, w: 1.3, lo: -1, hi: 2.4, as: 'door', m: 'sash#5a3b2c', light: 'glass', ring: 0.1, wedge: 0, deep: 0.3 } : cellar(x)])), (q, L) => {
      // the gate reaches through the ledge into the storey over it: a plate of its own before the wall
      const x = XN[5], z = 0.34; for (const s of [-1, 1]) q.box(R, Math.min(x + s * 1.02, x + s * 1.62), Math.max(x + s * 1.02, x + s * 1.62), -0.6, 4.1, 0, z, true); q.wall(R, x - 1.62, x + 1.62, 4.1, 5.75, [], z, 0.2); q.box(R, x - 1.62, x + 1.62, 5.2, 5.75, 0, z); for (const s of [-1, 1]) q.quad(R, [x + s * 1.62, 4.1, s > 0 ? z : 0], [x + s * 1.62, 4.1, s > 0 ? 0 : z], [x + s * 1.62, 5.75, s > 0 ? 0 : z], [x + s * 1.62, 5.75, s > 0 ? z : 0]);
      opening(q, { x, w: 2.04, lo: -1, hi: 5.12, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.24, deep: 0.28 }, S, z + 0.005); pipe(q, L - 0.14, 22.8, 'metal#b8a47c');
    }),
  ],
  rows: [
    { y: [2.9, 6.2], lo: 3.2, hi: 5.1, w: 1.2, frame: 0, sill: false, sash: [2, 2], face: 'rough', course: 0.41, len: 2.2, deep: 0.09 },
    { y: [6.2, 10.0], lo: 7.2, hi: 9.4, w: 1.2, frame: 0, sill: false, sash: [2, 2], face: 'bands', course: 0.43, deep: 0.05 },
    { y: [10.0, 15.7], lo: 11.7, hi: 13.8, w: 1.2, frame: 0, sill: false, sash: [2, 2], face: 'joints', course: 0.44, len: 40, deep: 0.01 },
    { y: [15.7, 20.1], lo: 15.95, hi: 18.0, w: 1.14, frame: 0, sill: false, sash: [2, 2], face: 'joints', course: 0.44, len: 40, deep: 0.01 },
    { y: [20.1, TOP], lo: 20.4, hi: 21.95, w: 1.1, frame: 0, sill: false, sash: [2, 2] },
  ] as FrontRow[],
  members: [{ is: 'belt', y: [2.72, 3.0], d: 0.14 }, { is: 'cornice', y: [6.0, 6.45], d: 0.36, under: 'none' }, { is: 'cornice', y: [9.95, 10.5], d: 0.3, under: 'teeth' }, { is: 'belt', y: [19.72, 20.25], d: 0.32 }, { is: 'cornice', y: [23.8, TOP], d: 0.95, under: 'none' }],
});

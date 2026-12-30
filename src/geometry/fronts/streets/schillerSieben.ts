import { Part, type Mat } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { stucco } from './krugerPieces';
import { letters, type Hole } from './herrengassePieces';
import { rails } from './kaerntnerPieces';
import { mask } from '../../heroes/ringOrnament';
import { veil } from './opernPieces';
import { blocks, corbels, field, OAK, steps, terrace } from './ringPieces';
import { hoodOn, jamb } from './schillerPieces';
import { turned, turret, type Turret } from './schillerRow';
import { slimPil } from './towerPieces';
import { plainRow } from './krugerPieces';
import { even, house, pipe, type Bay, type Side } from './viertelKit';

/** Nibelungengasse 7 and the corner house Nibelungengasse 11, Eschenbachgasse 10. After photographs of Commons, see photos.md. */

// ---------------------------------------------------------------- no. 7: clear yellow, seven axes, the first and the last a hand's breadth forward, gables on scrolls in the third floor

const W: Mat = '#cfc592', S: Mat = '#d3ca9c', R: Mat = '#c9bf8c', G: Mat = '#a19c90', F: Mat = 'sash#4a3f33', L7 = 24.25, TOP = 25, X7 = [2.0, 5.75, 8.95, 12.12, 15.3, 18.5, 22.25], OUT = 0.16, A = 4.0, B = L7 - 4.0;
const V7: Array<[number, number, number]> = [[5.44, 7.55, 1.14], [10.35, 12.95, 1.16], [15.3, 17.55, 1.12], [20.05, 22.1, 1.08]];
const axis7 = (q: Part, x: number, seed: number): void => {
  if (x !== X7[3]) { jamb(q, S, x, 0.57, 1.62, 3.6, 0.13, 0.07); q.box(S, x - 0.76, x + 0.76, 1.48, 1.62, 0, 0.13, true); }
  q.box(S, x - 0.78, x + 0.78, 5.28, 5.44, 0, 0.14, true); jamb(q, S, x, 0.57, 5.44, 7.55, 0.14, 0.06); q.box(S, x - 0.13, x + 0.13, 7.6, 8.0, 0, 0.12, true);
  // main floor: pilasters with leaves beside the windows, a straight hood on them, balusters under the sill
  rails(q, S, x - 0.62, x + 0.62, 9.42, 0.8, 0.02, 0.34, 0.14); for (const s of [-1, 1]) { q.box(S, x + s * 0.82 - 0.19, x + s * 0.82 + 0.19, 9.34, 10.24, 0, 0.13); slimPil(q, S, x + s * 0.82, 0.26, 10.34, 13.1, true, 0.12); } q.box(S, x - 1.08, x + 1.08, 10.22, 10.35, 0, 0.18, true); steps(q, S, x - 1.02, x + 1.02, 13.1, [[0.2, 0.13], [0.09, 0.2], [0.12, 0.3]]);
  // third floor: gables on scrolls
  jamb(q, S, x, 0.56, 15.3, 17.55, 0.15, 0.07); field(q, S, x - 0.62, x + 0.62, 14.98, 15.2, 0.05, 0.05); q.box(S, x - 0.84, x + 0.84, 15.18, 15.3, 0, 0.15, true); hoodOn(q, S, W, x, 18.2, 1.04, 'g', { out: 0.36, rise: 0.52, drop: 0.55, w: 0.16 }); stucco(q, S, x, 17.96, 0.5);
  // top floor: frame with ears, a ledge that rises over the window
  jamb(q, S, x, 0.54, 20.05, 22.1, 0.15, 0.06); q.box(S, x - 0.42, x + 0.42, 22.36, 22.62, 0, 0.06); q.box(S, x - 0.94, x - 0.54, 22.3, 22.42, 0, 0.2, true); q.box(S, x + 0.54, x + 0.94, 22.3, 22.42, 0, 0.2, true); q.box(S, x - 0.62, x + 0.62, 22.6, 22.74, 0, 0.24, true); for (const s of [-1, 1]) q.box(S, x + s * 0.58 - 0.05, x + s * 0.58 + 0.05, 22.3, 22.62, 0, 0.16);
  veil(q, [x], V7, seed);
};
const low7 = (x: number, i: number): Hole[] => (i === 3 ? [{ x, w: 1.62, lo: -1, hi: 3.62, as: 'door', m: OAK, light: 'glass', ring: 0.18, out: 0.1, deep: 0.35 }] : [{ x, w: 1.14, lo: 1.62, hi: 3.6, as: 'sash', m: F, ring: 0, cols: 2, rows: 2, sill: false }, { x, w: 1.5, lo: 0.22, hi: 1.16, as: i % 5 === 0 ? 'sash' : 'glazed', m: '#5b3431', kind: i < 3 ? 'optician' : 'gift', ring: 0.07, out: 0.05, sill: false }]);
export const Nib7 = house({
  key: 'nib7', house: 'context-724', photos: ['commons:Eschenbachgasse 05.JPG'], top: TOP, foot: 4.62, wall: W, trim: S, rough: R, base: W, sashes: F, ground: { course: 0.44, len: 40, deep: 0.08, from: 1.62, to: 4.1, foot: [1.36, 0.1, G] },
  sides: [{ edges: [3], L: L7, x: X7, out: [[-1, 0.53, OUT], [5.47, 7, OUT]], fore: [[0, A, OUT], [B, L7, OUT]], holes: X7.flatMap(low7), draw: (q, L) => {
    const a = new Part(); for (const i of [0, 6]) axis7(a, X7[i], i * 2 + 1); q.add(a, 0, 0, OUT); for (const i of [1, 2, 3, 4, 5]) axis7(q, X7[i], i * 2 + 1);
    for (const [x0, x1, z] of [[0, A, OUT], [A, B, 0], [B, L, OUT]]) { const r = new Part(); corbels(r, S, x0 + 0.05, x1 - 0.05, 23.42, 24.18, 0.62, 0.72, 0.26); blocks(r, S, x0, x1, 8.72, 8.86, 0.16, 0.22); blocks(r, S, x0, x1, 23.18, 23.34, 0.13, 0.24); r.box(S, x0, x1, 22.98, 23.1, 0, 0.08, true); q.add(r, 0, 0, z); }
    // red boards over the low windows
    for (const i of [0, 1, 4, 5]) q.box('#8f2f2a', X7[i] - 0.86, X7[i] + 0.86, 1.16, 1.42, 0, (i === 0 ? OUT : 0) + 0.17);
    // portal: smooth jambs, carved key, a ledge on two scrolls
    const x = X7[3]; for (const s of [-1, 1]) { q.box(S, x + s * 1.22 - 0.18, x + s * 1.22 + 0.18, -0.6, 3.55, 0, 0.16, true); bracket(q, S, x + s * 1.22, 3.55, 4.36, 0, 0.5, 0.32); } q.box(S, x - 1.5, x + 1.5, 4.36, 4.52, 0, 0.56, true); q.box(S, x - 1.58, x + 1.58, 4.52, 4.68, 0, 0.68, true); mask(q, S, x, 4.02, 0.12, 0.42); stucco(q, S, x, 4.0, 0.85); letters(q, '#2b3a63', '7', x + 1.75, 2.7, 0.22, 0.09, 0.2, 0.01, true); pipe(q, L - 0.14, 23.4, 'metal#a9a37f', OUT + 0.12);
  } }],
  rows: plainRow([[4.62, 9.0, 5.44, 7.55], [9.0, 14.1, 10.35, 12.95], [14.1, 19.7, 15.3, 17.55], [19.7, TOP, 20.05, 22.1]], { w: 1.14, frame: 0, sill: false, sash: [2, 2] }, [{ face: 'bands', course: 0.44, deep: 0.06 }, { w: 1.16 }, { w: 1.12 }, { w: 1.08 }]),
  members: [{ is: 'cornice', y: [4.3, 4.7], d: 0.26, under: 'none' }, { is: 'cornice', y: [8.86, 9.34], d: 0.4, under: 'none' }, { is: 'cornice', y: [14.1, 14.86], d: 0.38, under: 'teeth' }, { is: 'belt', y: [19.66, 19.94], d: 0.18 }, { is: 'cornice', y: [24.12, TOP], d: 0.95, under: 'none' }],
});

// ---------------------------------------------------------------- no. 11: grey, round corner with a round balcony, pilasters beside every window, balusters under them, arches in the top floor

const W1: Mat = '#c5baa2', S1: Mat = '#c9c1ae', B1: Mat = '#c4bba7', F1: Mat = 'sash#40332b', BLUE: Mat = 'sash#33479a', T1 = 25.8;
const V1: Array<[number, number, number]> = [[3.42, 5.6, 1.12], [7.62, 9.85, 1.14], [12.05, 14.05, 1.12], [16.4, 18.35, 1.08], [20.95, 22.4, 0.98]];
/** what stands beside and over one window through all storeys; `o`: how far forward */
const axis11 = (q: Part, x: number, o = 0, gable = true): void => {
  jamb(q, S1, x, 0.56, 3.42, 5.6, 0.16, 0.06 + o); field(q, S1, x - 0.62, x + 0.62, 3.0, 3.34, 0.05 + o, 0.05); q.detail(0.06, () => { for (let k = 0; k < 4; k++) for (const s of [-1, 1]) q.prism(S1, [[x - 0.52 + k * 0.26 + (s > 0 ? 0 : 0.26), 3.05], [x - 0.49 + k * 0.26 + (s > 0 ? 0 : 0.26), 3.05], [x - 0.49 + k * 0.26 + (s > 0 ? 0.26 : 0), 3.3], [x - 0.52 + k * 0.26 + (s > 0 ? 0.26 : 0), 3.3]], o, o + 0.035); });
  for (const s of [-1, 1]) { const c = x + s * 0.84; q.box(S1, c - 0.23, c + 0.23, 6.76, 7.5, 0, 0.13 + o); slimPil(q, S1, c, 0.32, 7.62, 10.0, false, 0.12 + o); q.box(S1, c - 0.23, c + 0.23, 11.12, 11.95, 0, 0.15 + o); slimPil(q, S1, c, 0.3, 12.05, 14.25, true, 0.12 + o); q.box(S1, c - 0.23, c + 0.23, 15.16, 16.26, 0, 0.14 + o); slimPil(q, S1, x + s * 0.8, 0.24, 16.4, 18.5, false, 0.1 + o); slimPil(q, S1, x + s * 0.78, 0.26, 20.9, 23.0, false, 0.1 + o); }
  q.box(S1, x - 1.12, x + 1.12, 7.48, 7.62, 0, 0.2 + o, true); q.box(S1, x - 0.6, x + 0.6, 9.85, 10.0, 0, 0.06 + o); q.box(S1, x - 1.08, x + 1.08, 10.0, 10.14, 0, 0.16 + o, true);
  rails(q, S1, x - 0.6, x + 0.6, 11.14, 0.82, 0.03 + o, 0.3, 0.16); q.box(S1, x - 1.12, x + 1.12, 11.93, 12.05, 0, 0.2 + o, true); q.box(S1, x - 1.08, x + 1.08, 14.2, 14.36, 0, 0.14 + o, true);
  rails(q, S1, x - 0.6, x + 0.6, 15.3, 0.92, 0.03 + o, 0.3, 0.16); q.box(S1, x - 1.12, x + 1.12, 16.24, 16.4, 0, 0.2 + o, true); if (gable) hoodOn(q, S1, W1, x, 18.72, 1.12, 'g', { out: 0.36 + o, rise: 0.5, drop: 0 }); q.box(S1, x - 1.0, x + 1.0, 18.48, 18.72, 0, 0.13 + o, true);
  q.box(S1, x - 1.0, x + 1.0, 20.8, 20.95, 0, 0.15 + o, true); q.arc(S1, x, 21.91, 0.49, 0.62, 0, 0.07 + o, 0, Math.PI, 9); q.box(S1, x - 0.09, x + 0.09, 22.36, 22.72, 0, 0.14 + o, true); q.box(S1, x - 0.98, x + 0.98, 22.96, 23.08, 0, 0.13 + o, true);
};
const eaves11 = (q: Part, L: number): void => { corbels(q, S1, 0, L, 24.15, 24.98, 0.7, 0.66, 0.26); blocks(q, S1, 0, L, 23.92, 24.08, 0.14, 0.24); corbels(q, S1, 0, L, 10.36, 10.68, 0.3, 0.5, 0.18); };
/** balcony round the corner on four scrolls, balusters between posts */
const round11 = (q: Part, L: number, T: Turret, y: number, out: number): void => {
  const t = (73 * Math.PI) / 180, r = L / 2 / Math.sin(t), c = -r * Math.cos(t), R = r + out - 0.14, at = (a: number, b = R): [number, number] => [L / 2 + b * Math.sin(a), c + b * Math.cos(a)], reach = T.reach - 0.25, k = reach / r;
  T.rim(y - 0.3, y - 0.14, out - 0.1, S1, -reach, reach); T.rim(y - 0.14, y, out + 0.06, S1, -reach - 0.08, reach + 0.08); T.corbels(y - 1.2, y - 0.3, out * 0.86, 2.42, 0.4); T.rim(y - 0.42, y - 0.3, 0.3, S1, -reach, reach);
  for (const [a, b, e] of [[y, y + 0.13, out], [y + 0.76, y + 0.9, out + 0.03]]) turned(q, S1, L / 2, c, -k, k, 24, [[r + out - 0.28, a], [r + e, a], [r + e, b], [r + out - 0.3, b], [r + out - 0.28, a]]);
  for (let i = 0; i <= 42; i++) { const a = -k + (2 * k * i) / 42, [X, Z] = at(a); if (i % 7 === 0) q.on(at(a - 0.17 / R, R + 0.15), at(a + 0.17 / R, R + 0.15), (p, l) => p.box(S1, 0, l, y, y + 0.94, -0.32, 0, true)); else { q.limb(S1, [X, y + 0.13, Z], [X, y + 0.42, Z], 0.045, 0.085, 6); q.limb(S1, [X, y + 0.42, Z], [X, y + 0.77, Z], 0.085, 0.045, 6); } }
  // the rail comes back to the wall at both ends
  for (const s of [-1, 1]) { const a = at(s * k, r - 0.05), b = at(s * k, r + out - 0.1); q.on(s < 0 ? a : b, s < 0 ? b : a, (p, l) => { p.box(S1, 0, l, y, y + 0.13, -0.16, 0, true); p.box(S1, 0, l, y + 0.76, y + 0.9, -0.16, 0, true); for (let i = 0; i < 4; i++) p.box(S1, ((i + 0.5) * l) / 4 - 0.05, ((i + 0.5) * l) / 4 + 0.05, y + 0.13, y + 0.76, -0.13, -0.03); }); }
};
const dress11 = (q: Part, L: number, xs: number[], seed: number): void => { for (const x of xs) axis11(q, x); veil(q, xs, V1, seed); eaves11(q, L); };
const face = (x: number, door = false): Bay => ({ x, w: 1.26, hi: 2.42, lo: door ? 0.03 : 0.4, kind: 'gift', m: BLUE, n: 1, doors: door ? [0] : [], z: -0.16 });
const XA = even(1.5, 18.35, 7), XB = [1.35, 3.95, 6.5], XC = [1.55, 4.2, 6.85, 9.5];
const steps11 = (e: number): Side => ({ edges: [e], L: 0.72, x: [], holes: [] });
export const Nib11 = house({
  key: 'nib11', house: 'context-444', photos: ['commons:Eschenbachgasse 03.JPG', 'commons:Eschenbachgasse 05.JPG', 'commons:Wien 01 Eschenbachgasse a.jpg'], top: T1, foot: 2.98, wall: W1, trim: S1, rough: B1, base: B1, sashes: F1, ground: { course: 0.6, len: 40, deep: 0.05, from: 0.36, to: 2.6, foot: [0.34, 0.07, '#a9a08f'] },
  sides: [
    { edges: [14], L: 20.05, x: XA, bays: XA.map((x, i) => face(x, i === 1 || i === 5)), draw: (q, L) => {
      dress11(q, L, XA, 2); pipe(q, 0.14, 24, 'metal#8d877a'); const x = 15.0, Y: Mat = '#d6b72c';
      // the yellow shield of the shop over the pavement
      q.limb('iron#26282b', [x, 3.05, 0], [x, 3.05, 0.95], 0.016, 0.016, 5); for (const s of [-1, 1]) q.on(s < 0 ? [x - 0.03, 0.14] : [x + 0.03, 0.92], s < 0 ? [x - 0.03, 0.92] : [x + 0.03, 0.14], (p, l) => { p.prism(Y, [[l / 2, 2.12], [l - 0.12, 2.5], [l, 3.0], [0, 3.0], [0.12, 2.5]], -0.03, 0); letters(p, '#26302a', 'Germans', l / 2, 2.78, 0.15, 0.004, l * 0.82, 0.003, false); });
    } },
    { edges: [15, 16, 17, 18, 19, 20], L: 7.26, x: [], holes: [], draw: (q, L) => {
      const T = turret(q, L, { turn: 146, wall: W1, trim: S1, y0: -0.6, y1: T1, w: 2.1, sash: F1, wins: [{ lo: 0.4, hi: 2.42, w: 1.24, sash: BLUE, rows: 1 }, ...V1.map(([lo, hi, w], i) => ({ lo, hi, w, rows: 2, ...(i === 4 ? { arch: true } : {}) }))] });
      T.rim(-0.6, 0.34, 0.07, '#a9a08f'); for (const [a, b] of [[0.42, 0.9], [0.98, 1.5], [1.58, 2.1], [2.18, 2.6]]) for (const s of [-1, 1]) T.rim(a, b, 0.05, B1, s < 0 ? -T.reach : 0.72, s < 0 ? -0.72 : T.reach);
      for (let k = 0; k < 7; k++) { const a = 3.06 + k * 0.42; for (const s of [-1, 1]) T.rim(a, a + 0.35, 0.05, B1, s < 0 ? -T.reach : 0.82, s < 0 ? -0.82 : T.reach); }
      for (const [a, b, e] of [[2.68, 2.98, 0.14], [6.35, 6.5, 0.2], [6.5, 6.76, 0.34], [7.48, 7.62, 0.08], [10.68, 11.14, 0.36], [11.93, 12.05, 0.08], [14.44, 14.6, 0.14], [14.6, 15.16, 0.34], [16.24, 16.4, 0.08], [19.72, 20.18, 0.24], [23.4, 23.55, 0.1], [24.95, 25.15, 0.55], [25.15, T1, 0.95]]) T.rim(a, b, e);
      T.mid((g, x) => axis11(g, x, 0.12)); T.corbels(24.15, 24.98, 0.7, 0.66, 0.26); T.corbels(10.36, 10.68, 0.3, 0.5, 0.18); round11(q, L, T, 6.8, 1.22);
      // round attic of the tower over the eaves
      T.rim(T1, T1 + 0.9, 0.02, W1); T.rim(T1 + 0.9, T1 + 1.08, 0.12);
    } },
    { edges: [21], L: 7.92, x: XB, bays: XB.map((x) => face(x)), draw: (q, L) => dress11(q, L, XB, 4) },
    steps11(22),
    { edges: [23], L: 4.15, x: [2.075], rows: { 1: { bays: { 0: null } } }, holes: [{ x: 2.075, w: 2.0, lo: -1, hi: 2.98, as: 'none', open: true, ring: 0 }], draw: (q, L) => {
      const x = 2.075, z = 0.3; axis11(q, x); veil(q, [x], V1.slice(1), 6); eaves11(q, L); for (const s of [-1, 1]) slimPil(q, S1, x + s * 1.8, 0.4, 11.12, 14.3, true, 0.12);
      // gate through the ledge: a plate before the wall, scrolls that carry the balcony
      for (const s of [-1, 1]) q.box(S1, x + s * 1.36 - 0.36, x + s * 1.36 + 0.36, -0.6, 4.6, 0, z, true); q.wall(S1, x - 1.72, x + 1.72, 4.6, 5.62, [], z, 0.2); q.box(S1, x - 1.72, x + 1.72, 4.9, 5.62, 0, z); 
      q.box(OAK, x - 1.0, x + 1.0, -0.6, 3.1, 0.02, 0.08); for (const s of [-1, 1]) for (const [a, b] of [[0.15, 1.0], [1.12, 2.9]]) { field(q, OAK, Math.min(x + s * 0.1, x + s * 0.92), Math.max(x + s * 0.1, x + s * 0.92), a, b, 0.12, 0.07); } q.box(OAK, x - 1.0, x + 1.0, 3.1, 3.26, 0.02, 0.18, true); q.box('#33424a', x - 1.0, x + 1.0, 3.26, 4.9, 0.02, 0.05); for (const v of [-0.5, 0, 0.5]) q.box(OAK, x + v - 0.035, x + v + 0.035, 3.26, 4.9, 0.05, 0.1); jamb(q, S1, x, 1.0, -0.5, 4.6, 0.2, z + 0.07); mask(q, S1, x, 5.02, z + 0.12, 0.5);
      terrace(q, S1, x - 1.7, x + 1.7, 6.76, 1.05, [x - 1.25, x + 1.25], { drop: 0.85, w: 0.4, h: 0.86 });
    } },
    steps11(24),
    { edges: [25], L: 11.0, x: XC, bays: XC.map((x, i) => face(x, i === 3)), draw: (q, L) => { dress11(q, L, XC, 7); pipe(q, L - 0.14, 24, 'metal#8d877a'); } },
  ],
  rows: plainRow([[2.98, 6.5, 3.42, 5.6], [6.5, 10.9, 7.62, 9.85], [10.9, 14.7, 12.05, 14.05], [14.7, 19.9, 16.4, 18.35], [19.9, T1, 20.95, 22.4]], { w: 1.12, frame: 0, sill: false, sash: [2, 2] }, [{ face: 'rough', course: 0.42, len: 2.1, deep: 0.05 }, { w: 1.14 }, {}, { w: 1.08 }, { w: 0.98, arch: true }]),
  members: [{ is: 'belt', y: [2.68, 2.98], d: 0.14, line: [0, 2, 3, 4, 5, 6] }, { is: 'cornice', y: [6.35, 6.76], d: 0.34, under: 'none', line: [0, 2, 3, 4, 5, 6] }, { is: 'cornice', y: [10.68, 11.14], d: 0.36, under: 'none', line: [0, 2, 3, 4, 5, 6] }, { is: 'cornice', y: [14.44, 15.16], d: 0.34, under: 'teeth', line: [0, 2, 3, 4, 5, 6] }, { is: 'cornice', y: [19.72, 20.18], d: 0.24, under: 'none', line: [0, 2, 3, 4, 5, 6] }, { is: 'belt', y: [23.4, 23.55], d: 0.1, line: [0, 2, 3, 4, 5, 6] }, { is: 'cornice', y: [24.95, T1], d: 0.95, under: 'none', line: [0, 2, 3, 4, 5, 6] }],
});

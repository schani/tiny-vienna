import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { frieze, sprig, veil } from './opernPieces';
import { blocks, corbels, railing, shell, steps, swagged } from './ringPieces';
import { hoodOn, jamb } from './schillerPieces';
import { slimPil } from './towerPieces';
import { house, pipe, type Side } from './viertelKit';

/** Getreidemarkt 14, Eschenbachgasse 12: cream over a white ground floor with arches; on the cut corner a bay over three storeys rests on two long wedges over the shop's door. After a photograph of Commons, see photos.md. */

const W: Mat = '#d0cbba', S: Mat = '#d3cebe', G: Mat = '#b8b6b0', B: Mat = '#c9c9c8', F: Mat = 'sash#e4e4e1', WOOD: Mat = 'sash#5a372b', TOP = 23.05;
const V: Array<[number, number, number]> = [[5.9, 8.25, 1.12], [10.3, 12.55, 1.12], [14.6, 16.7, 1.1], [18.25, 19.7, 1.08]];
/** crown of leaves on the head of an arched window */
const crest = (q: Part, x: number, y: number): void => { q.box(S, x - 0.17, x + 0.17, y - 0.16, y + 0.2, 0, 0.14); sprig(q, S, x, y + 0.34, 0.62, 0.34, 0.03); };
const crowned = (q: Part, x: number, hood: boolean): void => {
  const y = 20.2; for (const s of [-1, 1]) q.box(S, x + s * 0.62 - 0.07, x + s * 0.62 + 0.07, 18.25, y - 0.3, 0, 0.07); shell(q, S, x, y - 0.32, 0.69, 0.32, 0.08, 0.13); q.box(S, x - 0.84, x + 0.84, 18.1, 18.25, 0, 0.17, true);
  if (hood) { for (const s of [-1, 1]) q.box(S, x + s * 0.86 - 0.08, x + s * 0.86 + 0.08, 18.6, y + 0.4, 0, 0.05); shell(q, S, x, y + 0.42, 1.12, 0.36, 0.34, 0.16); q.box(S, x - 0.14, x + 0.14, y - 0.06, y + 0.6, 0, 0.16); q.detail(0.08, () => mask(q, S, x, y + 0.22, 0.17, 0.32)); } else crest(q, x, y + 0.02);
};
/** windows of the main floors: small ionic pilasters, straight ledge below, bows above; alone at the ends, in one row with a common ledge between */
const dress = (q: Part, L: number, xs: number[], ends: number[], seed: number): void => {
  const mid = xs.filter((_, i) => !ends.includes(i)); for (const [i, x] of xs.entries()) {
    const end = ends.includes(i); jamb(q, S, x, 0.56, 5.9, 8.25, 0.12, 0.04); q.box(S, x - 0.8, x + 0.8, 5.76, 5.9, 0, 0.16, true); for (const s of [-1, 1]) { bracket(q, S, x + s * 0.72, 5.2, 5.72, 0, 0.16, 0.24); }
    for (const s of [-1, 1]) { slimPil(q, S, x + s * 0.84, 0.28, 10.28, 12.85, false, 0.12); q.box(S, x + s * 0.63 - 0.06, x + s * 0.63 + 0.06, 10.3, 12.6, 0, 0.06); q.box(S, x + s * 0.84 - 0.2, x + s * 0.84 + 0.2, 9.75, 10.16, 0, 0.14); slimPil(q, S, x + s * 0.82, 0.26, 14.58, 16.98, true, 0.11); q.box(S, x + s * 0.61 - 0.055, x + s * 0.61 + 0.055, 14.6, 16.76, 0, 0.05); }
    q.box(S, x - 1.08, x + 1.08, 10.16, 10.3, 0, 0.2, true); q.box(S, x - 1.02, x + 1.02, 14.44, 14.58, 0, 0.18, true); q.box(S, x - 0.94, x + 0.94, 12.88, 13.12, 0, 0.12); q.detail(0.08, () => { for (let k = 0; k < 7; k++) q.box(S, x - 0.6 + k * 0.17, x - 0.5 + k * 0.17, 9.84, 10.08, 0, 0.04); });
    if (end) steps(q, S, x - 1.12, x + 1.12, 13.12, [[0.1, 0.26], [0.12, 0.38]]); hoodOn(q, S, W, x, 17.0, 1.18, 'b', { out: 0.36, rise: 0.38, drop: 0 }); crowned(q, x, end);
  }
  if (mid.length) steps(q, S, mid[0] - 1.12, mid[mid.length - 1] + 1.12, 13.12, [[0.1, 0.26], [0.12, 0.38]]); eaves14(q, L); veil(q, xs, V, seed);
};
/** frieze of leaves, teeth and scrolls under the eaves */
const eaves14 = (q: Part, L: number): void => { q.box(S, 0, L, 21.3, 21.4, 0, 0.08, true); frieze(q, S, 0.1, L - 0.1, 21.66, 0.4, 0.02, 0.62); q.box(S, 0, L, 21.92, 22.02, 0, 0.1, true); blocks(q, S, 0, L, 22.02, 22.14, 0.2, 0.3); corbels(q, S, 0.25, L - 0.25, 22.16, 22.46, 0.62, 0.92, 0.22); corbels(q, S, 0.2, L - 0.2, 9.08, 9.34, 0.3, 0.86, 0.2); };
const arch = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.5, lo: 0.42, hi: 3.62, arch: true, as: 'shop', kind: 'gift', m: WOOD, ring: 0.13, out: 0.03, cols: 2, wedge: 0, ...o });
/** bay on the cut corner */
const corner = (q: Part, L: number): void => {
  const c = L / 2, H = 1.5, D = 0.95; for (const s of [-1, 1]) { const a = c + s * 1.42, w = 0.17, y0 = 2.45, y1 = 4.86; q.quad(B, [a - w, y0, 0.02], [a + w, y0, 0.02], [a + w, y1, D], [a - w, y1, D]); q.tri(B, [a + w, y0, 0], [a + w, y1, 0], [a + w, y1, D]); q.tri(B, [a - w, y0, 0], [a - w, y1, D], [a - w, y1, 0]); }
  const ledge = (y: number, l: Array<[number, number]>): number => steps(q, G, c - H - 0.12, c + H + 0.12, y, l); ledge(4.84, [[0.12, D + 0.1], [0.16, D + 0.26]]);
  const fl = [[5.86, 8.1], [10.2, 12.45], [14.45, 16.55]] as const, y1 = 17.6; for (const s of [-1, 1]) q.on(s < 0 ? [c - H, 0] : [c + H, D], s < 0 ? [c - H, D] : [c + H, 0], (p, l) => { p.wall(W, 0, l, 5.12, y1, [], 0, 0.1); for (const [i, [lo, hi]] of fl.entries()) { slimPil(p, S, l / 2 + 0.1, 0.32, lo, hi + 0.3, i === 2, 0.08); p.box(S, 0, l, lo - 0.14, lo, 0, 0.12, true); } });
  q.on([c - H, D], [c + H, D], (p, l) => {
    const m = l / 2, at = [m - 0.7, m + 0.7], wins = fl.flatMap(([lo, hi]) => at.map((x) => ({ x, w: 0.9, lo, hi }))); p.wall(W, 0, l, 5.12, y1, wins, 0, 0.17); for (const w of wins) { p.casement(w, -0.16, F, w.lo > 9 && w.lo < 11 ? 2 : 1, 2); jamb(p, S, w.x, 0.45, w.lo, w.hi, 0.06, 0.04); }
    for (const [i, [lo, hi]] of fl.entries()) { for (const x of [0.17, m, l - 0.17]) { slimPil(p, S, x, 0.3, lo, hi + 0.3, i === 2, 0.1); q.detail(0.1, () => undefined); p.box(S, x - 0.21, x + 0.21, lo - 0.66, lo - 0.12, 0, 0.13); } p.box(S, -0.08, l + 0.08, lo - 0.14, lo, 0, 0.17, true); p.box(S, -0.02, l + 0.02, hi + 0.3, hi + 0.42, 0, 0.12, true); if (i) p.detail(0.07, () => { for (const x of at) { for (let k = 0; k < 9; k++) p.box(S, x - 0.5 + k * 0.12, x - 0.44 + k * 0.12, hi + 0.62, hi + 0.84, 0, 0.04); for (let k = 0; k < 6; k++) p.box(S, x - 0.36 + k * 0.13, x - 0.28 + k * 0.13, lo - 0.52, lo - 0.26, 0, 0.03); } }); else for (const x of at) swagged(p, S, x, 1.1, hi + 0.86, 0.22, 0.05); }
  });
  ledge(9.1, [[0.1, D + 0.12], [0.14, D + 0.24]]); ledge(13.35, [[0.1, D + 0.12], [0.14, D + 0.24]]); ledge(17.4, [[0.12, D + 0.14], [0.14, D + 0.28]]); q.box(S, c - H, c + H, 17.6, 17.72, 0, D, true); railing(q, S, c - H, c + H, 17.68, D, 0.84); crowned(q, c, true); eaves14(q, L); veil(q, [c], V, 3);
};
const LA = 10.66, LB = 16.52, LC = 21.87, XA = [1.35, 3.95, 6.55, 9.15], XB = [1.3, 3.95, 6.6, 9.25, 13.4], XC = [1.75, 4.95, 7.47, 9.99, 12.51, 15.03, 17.55, 20.07];
const side = (edge: number, L: number, xs: number[], ends: number[], holes: Hole[], seed: number, more: (q: Part) => void): Side => ({ edges: [edge], L, x: xs, holes, draw: (q) => { dress(q, L, xs, ends, seed); more(q); } });
/** glass front of the telephone shop under a white board */
const comtronic = (q: Part): void => { const M: Mat = '#e3e2dd'; q.box(M, 0.25, 4.65, 3.45, 5.0, 0, 0.05); q.box(M, 1.75, 4.6, 3.72, 4.86, 0.05, 0.16, true); letters(q, '#a5323c', 'COMTRONIC', 3.18, 4.46, 0.42, 0.16, 2.5, 0.01, true); letters(q, '#2d2d2f', 'Telecom Service', 3.18, 4.0, 0.2, 0.16, 1.7, 0.008, false); q.box('#d9d9d4', 0.45, 1.45, 3.75, 4.5, 0.05, 0.36, true); q.arc('#4b4d4f', 0.95, 4.12, 0, 0.3, 0.36, 0.37, 0, Math.PI * 2, 14); q.arc('#a9aaa8', 0.95, 4.12, 0.1, 0.14, 0.37, 0.38, 0, Math.PI * 2, 10); };
/** the hairdresser's front: painted red, a dark picture over the window, its sign standing out */
const hair = (q: Part): void => { const R: Mat = '#c22a26'; for (const x of [4.95, 8.87]) q.box(R, x - 0.22, x + 0.22, 0.75, 5.0, 0, 0.12); q.box(R, 4.73, 9.09, 4.86, 5.0, 0, 0.14); q.box(R, 4.65, 9.17, 3.0, 3.2, 0, 0.34, true); q.box('#4b4340', 5.17, 8.65, 3.2, 4.86, 0, 0.08); q.detail(0.05, () => { for (const [x, y, a, b, m] of [[7.9, 4.1, 0.26, 0.6, '#a58a72'], [7.86, 4.62, 0.16, 0.18, '#c2a78c'], [6.2, 3.6, 0.5, 0.22, '#8d7a6c'], [5.6, 4.4, 0.2, 0.3, '#6d5f58']] as Array<[number, number, number, number, Mat]>) q.ball(m, [x, y, 0.08], [a, b, 0.012], 9); }); letters(q, '#c9463d', 'Friseur', 7.2, 3.42, 0.16, 0.08, 1.3, 0.004, false); q.box(R, 4.73, 9.09, 0.75, 1.0, 0, 0.1); for (const x of [5.6, 5.64]) q.on(x > 5.62 ? [x, 1.15] : [x, 0.1], x > 5.62 ? [x, 0.1] : [x, 1.15], (p, l) => { p.box('#eceae6', 0, l, 3.95, 4.75, -0.1, 0); letters(p, '#c22a26', 'm.p.s.', l / 2, 4.53, 0.24, 0, l * 0.7, 0.006, false); letters(p, '#c22a26', 'hair', l / 2, 4.22, 0.26, 0, l * 0.5, 0.006, false); }); };
export const Getr14 = house({
  key: 'getr14', house: 'context-1347', photos: ['commons:Eschenbachgasse 03.JPG', 'kartaview:2075332361'], top: TOP, foot: 4.86, wall: W, trim: S, rough: W, base: B, sashes: F, ground: { foot: [0.42, 0.06, '#b9ae92'] },
  sides: [
    side(1, LA, XA, [], [{ x: 2.45, w: 4.1, lo: -1, hi: 3.45, as: 'shop', kind: 'gift', m: 'metal#3b3d3f', ring: 0, cols: 3, wedge: 0 }, { x: 7.0, w: 3.7, lo: 1.0, hi: 3.0, as: 'shop', kind: 'beauty', m: 'sash#c22a26', ring: 0, cols: 5, rows: 2, wedge: 0 }], 2, (q) => { comtronic(q); hair(q); pipe(q, 0.14, 22); pipe(q, LA - 0.2, 22, 'metal#cbc6b8'); }),
    { edges: [2], L: 0.34, x: [], holes: [], draw: () => undefined },
    side(3, LB, XB, [4], [{ x: 1.3, w: 1.9, lo: -1, hi: 4.05, arch: true, as: 'door', m: 'sash#d8d4c8', light: 'wood', ring: 0.2, out: 0.06, wedge: 0, deep: 0.9 }, arch(XB[1], { lo: -1 }), arch(XB[2]), arch(XB[3], { lo: -1 }), arch(XB[4])], 5, (q) => {
      // the gallery's sign: a small shield of white enamel that stands out over the street
      q.box('metal#8f8f8d', 5.33, 5.37, 4.02, 4.06, 0, 1.0); for (const x of [5.3, 5.4]) q.on(x > 5.35 ? [x, 1.0] : [x, 0.12], x > 5.35 ? [x, 0.12] : [x, 1.0], (p, l) => { p.prism('#e6e4de', [[0, 3.62], [l, 3.62], [l, 3.86], [l * 0.8, 3.98], [l * 0.2, 3.98], [0, 3.86]], -0.05, 0); letters(p, '#3a3a3a', 'Galerie Reinthaler', l / 2, 3.76, 0.1, 0, l * 0.86, 0.006, false); }); letters(q, '#33353a', '14', 2.6, 2.7, 0.22, 0.05, 0.3, 0.02, false);
    }),
    { edges: [4], L: 3.76, x: [1.88], rise: [[0, 23, 1.8, 24.33, 'metal#7c8081'], [1.8, 24.33, 3.76, 23, 'metal#7c8081']], rows: { 1: { bays: { 0: null } }, 2: { bays: { 0: null } }, 3: { bays: { 0: null } } }, holes: [{ x: 1.88, w: 1.9, lo: -1, hi: 3.62, arch: true, as: 'glazed', kind: 'art', m: WOOD, ring: 0.13, out: 0.03, cols: 2, rows: 1, wedge: 0, deep: 0.4 }], draw: corner },
    side(5, LC, XC, [0], [...XC.slice(0, 7).map((x) => arch(x)), { x: XC[7], w: 1.3, lo: -1, hi: 2.7, as: 'door', m: 'sash#4b3a31', light: 'glass', ring: 0.12 }], 1, (q) => { letters(q, '#33353a', '12', XC[7] - 1.1, 2.4, 0.22, 0.05, 0.3, 0.02, false); pipe(q, LC - 0.14, 22); }),
  ],
  rows: plainRow([[4.86, 9.35, 5.9, 8.25], [9.35, 13.7, 10.3, 12.55], [13.7, 17.55, 14.6, 16.7], [17.55, TOP, 18.25, 20.2]], { w: 1.12, frame: 0, sill: false, sash: [2, 2] }, [{ face: 'bands', course: 0.42, deep: 0.05 }, {}, {}, { arch: true, sash: [2, 3] }]),
  members: [{ is: 'belt', y: [4.42, 4.52], d: 0.06 }, { is: 'cornice', y: [4.8, 5.1], d: 0.3, under: 'none' }, { is: 'cornice', y: [9.32, 9.66], d: 0.36, under: 'none' }, { is: 'belt', y: [13.62, 13.8], d: 0.08 }, { is: 'belt', y: [17.6, 17.78], d: 0.12 }, { is: 'cornice', y: [22.44, TOP], d: 0.85, under: 'none' }],
});

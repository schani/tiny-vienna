import type { Mat, Part } from '../../heroes/iconicKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { stucco, plainRow } from './krugerPieces';
import { letters, opening, type Hole } from './herrengassePieces';
import { rails } from './kaerntnerPieces';
import { veil } from './opernPieces';
import { blocks, corbels, field, OAK, steps, terrace } from './ringPieces';
import { hoodOn, jamb, ringRow } from './schillerPieces';
import { slimPil } from './towerPieces';
import { even, house, pipe } from './viertelKit';

/** Nibelungengasse 13 with the embassy of Montenegro, and Nibelungengasse 12 over the way. After two photographs of Commons, see photos.md. */

// ---------------------------------------------------------------- no. 13: white, broad panels between the windows of the main floor, a ledge on lions' heads, a balcony on giant scrolls over the gate

const W: Mat = '#d5d0c0', S: Mat = '#dad6c8', R: Mat = '#cec8b6', G: Mat = '#aea795', F: Mat = 'sash#d3d0c4', TOP = 24.6, X3 = even(1.52, 23.2, 9), U = X3[1] - X3[0];
const V3: Array<[number, number, number]> = [[9.75, 12.1, 1.2], [14.75, 17.35, 1.16], [20.75, 22.6, 1.1]];
const axis3 = (q: Part, x: number, i: number): void => {
  // main floor: frame with beads, sill, teeth over the window
  jamb(q, S, x, 0.6, 9.75, 12.1, 0.13, 0.06); q.detail(0.07, () => { for (const s of [-1, 1]) for (let k = 0; k < 13; k++) q.box(S, x + s * 0.8 - 0.03, x + s * 0.8 + 0.03, 9.78 + k * 0.18, 9.88 + k * 0.18, 0, 0.05); for (let k = 0; k < 9; k++) q.box(S, x - 0.72 + k * 0.165, x - 0.62 + k * 0.165, 12.34, 12.46, 0, 0.09); }); q.box(S, x - 0.8, x + 0.8, 9.6, 9.75, 0, 0.12, true);
  // third floor: rings between key scrolls under the sill, strips, a flat bow with a relief
  ringRow(q, S, x - 0.62, x + 0.62, 14.2, 0.32, 0.25, 0.02); q.detail(0.08, () => { for (const s of [-1, 1]) { const c = x + s * 0.82, b = (a0: number, a1: number, y0: number, y1: number): void => q.box(S, Math.min(c + s * a0, c + s * a1), Math.max(c + s * a0, c + s * a1), y0, y1, 0, 0.09); b(-0.16, 0.2, 14.52, 14.58); b(0.14, 0.2, 14.06, 14.58); b(-0.06, 0.2, 14.06, 14.12); b(-0.06, 0, 14.06, 14.4); b(-0.06, 0.09, 14.34, 14.4); } }); q.box(S, x - 1.02, x + 1.02, 14.6, 14.74, 0, 0.18, true);
  for (const s of [-1, 1]) { slimPil(q, S, x + s * 0.8, 0.28, 14.74, 17.7, false, 0.12); rosette(q, S, x + s * 1.18, 17.2, 0.11, 0.03, 0.05); bracket(q, S, x + s * 0.8, 17.72, 18.3, 0, 0.32, 0.18); } q.box(S, x - 0.62, x + 0.62, 17.42, 17.56, 0, 0.09); hoodOn(q, S, W, x, 18.3, 1.12, 'b', { out: 0.4, rise: 0.5, drop: 0 }); stucco(q, S, x, 18.02, 0.55);
  // top floor
  jamb(q, S, x, 0.55, 20.75, 22.6, 0.14, 0.07); q.box(S, x - 0.8, x + 0.8, 20.6, 20.75, 0, 0.15, true); for (const s of [-1, 1]) bracket(q, S, x + s * 0.78, 22.3, 22.8, 0, 0.2, 0.15); q.box(S, x - 0.96, x + 0.96, 22.8, 22.98, 0, 0.26, true);
  if (i !== 4) { q.prism(S, [[x - 0.13, 5.68], [x + 0.13, 5.68], [x + 0.2, 6.35], [x - 0.2, 6.35]], 0, 0.2); mask(q, S, x, 6.05, 0.16, 0.3); q.detail(0.08, () => { for (let k = 0; k < 4; k++) q.box(S, x - 0.5 + k * 0.28, x - 0.34 + k * 0.28, 3.12, 3.32, 0, 0.07); }); }
};
const panel3 = (q: Part, x: number, w: number): void => { q.box(S, x - w / 2, x + w / 2, 9.2, 12.42, 0, 0.1); field(q, S, x - w / 2 + 0.12, x + w / 2 - 0.12, 9.72, 12.2, 0.13, 0.05); q.box(S, x - w / 2 - 0.05, x + w / 2 + 0.05, 12.42, 12.5, 0, 0.15, true); q.box(S, x - w / 2 - 0.1, x + w / 2 + 0.1, 12.62, 12.7, 0, 0.2, true); q.detail(0.07, () => { const n = Math.round(w / 0.15); for (let k = 0; k < n; k++) q.ball(S, [x - w / 2 + ((k + 0.5) * w) / n, 12.56, 0.12], [0.05, 0.065, 0.05], 4); }); };
export const Nib13 = house({
  key: 'nib13', house: 'context-1361', photos: ['commons:SLO and MNE embassy in Vienna.jpg', 'commons:Wien - Botschaft von Montenegro.jpg'], top: TOP, foot: 3.05, wall: W, trim: S, rough: R, base: W, sashes: F, ground: { course: 0, foot: [0.75, 0.12, G] },
  sides: [{ edges: [11], L: 24.71, x: X3, rows: { 1: { bays: { 4: null } } }, holes: X3.map((x, i): Hole => (i === 4 ? { x, w: 3.0, lo: -1, hi: 3.05, as: 'none', open: true, ring: 0 } : { x, w: 1.25, lo: 0.78, hi: 2.6, as: i % 3 === 0 ? 'glazed' : 'sash', kind: 'bank', m: 'sash#4d3a2c', ring: 0.13, out: 0.06, cols: 2, rows: 2 })), draw: (q, L) => {
    for (const [i, x] of X3.entries()) axis3(q, x, i); veil(q, X3, V3, 4); const w = U - 1.2 - 0.52; for (let i = 0; i < 8; i++) panel3(q, X3[i] + U / 2, w); for (const [a, b] of [[0.02, X3[0] - 0.86], [X3[8] + 0.86, L - 0.02]]) panel3(q, (a + b) / 2, b - a);
    // ledges: lions' heads and small scrolls in turn, corbels under the eaves
    const n = 38, u = L / n; for (let k = 0; k < n; k++) { const c = (k + 0.5) * u; bracket(q, S, c, k % 2 ? 13.2 : 13.12, 13.62, 0, k % 2 ? 0.26 : 0.34, 0.2); if (k % 2 === 0) mask(q, S, c, 13.12, 0.17, 0.26); } q.detail(0.08, () => { for (let v = 0.1; v < L; v += 0.2) q.box(S, v, v + 0.1, 13.3, 13.42, 0, 0.1); });
    corbels(q, S, 0, L, 23.2, 24.0, 0.66, 0.68, 0.26); blocks(q, S, 0, L, 23.0, 23.14, 0.12, 0.24); corbels(q, S, 0, L, 19.34, 19.66, 0.22, 0.56, 0.18); blocks(q, S, 0, L, 8.46, 8.6, 0.12, 0.24); q.box(S, 0, L, 7.0, 7.16, 0, 0.1, true); for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1) field(q, S, X3[i] - 0.95, X3[i] + 0.95, 7.35, 8.3, 0.05, 0.08);
    for (let i = 0; i < 8; i++) if (i !== 3 && i !== 4) slimPil(q, S, X3[i] + U / 2, 0.5, 0.75, 2.72, false, 0.1);
    // the gate reaches through two storeys, on its sides the giant scrolls of the balcony
    const x = X3[4], z = 0.32; for (const s of [-1, 1]) { const a = x + s * 1.02, b = x + s * 1.5; q.box(R, Math.min(a, b), Math.max(a, b), -0.6, 5.0, 0, z, true); q.quad(R, [x + s * 1.5, 5.0, s > 0 ? z : 0], [x + s * 1.5, 5.0, s > 0 ? 0 : z], [x + s * 1.5, 6.9, s > 0 ? 0 : z], [x + s * 1.5, 6.9, s > 0 ? z : 0]); }
    q.box(R, x - 1.5, x + 1.5, 5.75, 6.9, 0, z); q.box('#27313a', x - 1.04, x + 1.04, 2.9, 5.8, 0, 0.1); opening(q, { x, w: 2.04, lo: -1, hi: 5.7, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.26, deep: 0.19 }, S, z + 0.005); mask(q, S, x, 6.05, z + 0.12, 0.55); stucco(q, S, x, 6.6, 0.9);
    const [a, b] = [X3[3] - U / 2 - 0.05, X3[5] + U / 2 + 0.05]; for (const s of [-1, 1]) for (const d of [1.32, U * 1.32]) { bracket(q, S, x + s * d, 6.9, 8.78, 0, 1.25, 0.5); mask(q, S, x + s * d, 8.35, 1.2, 0.36); } terrace(q, S, a, b, 9.15, 1.45, [], { h: 0.98, posts: [x - U / 2, x + U / 2] });
    letters(q, '#2b3a63', '13', x + 1.26, 2.3, 0.2, 0.325, 0.3, 0.01, true); pipe(q, 0.14, 23.2, 'metal#b9b4a5');
  } }],
  rows: plainRow([[3.05, 8.7, 3.4, 5.65], [8.7, 13.6, 9.75, 12.1], [13.6, 19.7, 14.75, 17.35], [19.7, TOP, 20.75, 22.6]], { w: 1.2, frame: 0, sill: false, sash: [2, 2] }, [{ w: 1.15, arch: true, frame: 0.12, face: 'rough', course: 0.52, len: 0.8, deep: 0.08, sashes: 'sash#4d3a2c' }, {}, { w: 1.16 }, { w: 1.1 }]),
  members: [{ is: 'belt', y: [2.72, 3.05], d: 0.2 }, { is: 'cornice', y: [8.6, 9.15], d: 0.28, under: 'none' }, { is: 'belt', y: [12.74, 12.9], d: 0.08 }, { is: 'cornice', y: [13.6, 13.98], d: 0.5, under: 'none' }, { is: 'cornice', y: [19.66, 20.1], d: 0.34, under: 'none' }, { is: 'cornice', y: [23.95, TOP], d: 0.95, under: 'none' }, { is: 'flag', line: 0, at: [5.5], y: 11.2, flag: { m: ['#c9a83c', '#b3322c', '#b3322c', '#b3322c', '#b3322c', '#b3322c', '#b3322c', '#b3322c', '#c9a83c'], pole: 2.0, rise: 42, w: 1.3, h: 1.35, inner: 0.9 } }],
});

// ---------------------------------------------------------------- no. 12: warm grey, arches between blocks, hoods on carved scrolls in three storeys, two long and two short balconies over the gate

const W2: Mat = '#cdbfab', S2: Mat = '#d3c7b4', B2: Mat = '#c4b7a3', F2: Mat = 'sash#4a372b', T2 = 25.7, L2 = 37.72, X2 = even(1.8, 35.9, 12), U2 = 3.1, GATE = 6;
const V2: Array<[number, number, number]> = [[7.4, 9.5, 1.14], [12.05, 14.2, 1.16], [16.6, 18.6, 1.12], [20.85, 22.65, 1.06]];
/** straight hood on two tall scrolls with leaves, on strips beside the window */
const high2 = (q: Part, x: number, half: number, lo: number, hi: number, y: number, out: number, leafy = true): void => {
  jamb(q, S2, x, half, lo, hi, 0.14, 0.07); for (const s of [-1, 1]) { const c = x + s * (half + 0.33); q.box(S2, c - 0.14, c + 0.14, lo, y - 0.72, 0, 0.11); if (leafy) stucco(q, S2, c, y - 0.8, 0.13); bracket(q, S2, c, y - 0.72, y, 0, out * 0.85, 0.24); } q.box(S2, x - half - 0.1, x + half + 0.1, y - 0.3, y - 0.06, 0, 0.09); steps(q, S2, x - half - 0.6, x + half + 0.6, y, [[0.1, out], [0.11, out + 0.1]]);
};
const axis2 = (q: Part, x: number, i: number): void => {
  const long = Math.abs(i - GATE) < 2;
  jamb(q, S2, x, 0.57, 7.4, 9.5, 0.13, 0.06); for (const s of [-1, 1]) slimPil(q, S2, x + s * 0.9, 0.34, 7.3, 9.9, false, 0.13); if (!long) field(q, S2, x - 0.75, x + 0.75, 6.4, 7.05, 0.06, 0.07); q.box(S2, x - 1.12, x + 1.12, 7.16, 7.3, 0, 0.18, true);
  if (!long) rails(q, S2, x - 0.72, x + 0.72, 11.14, 0.76, 0.1, 0.3, 0.2); q.box(S2, x - 1.06, x + 1.06, 11.9, 12.05, 0, 0.24, true); high2(q, x, 0.58, 12.05, 14.2, 14.88, 0.4);
  if (i !== GATE - 1 && i !== GATE + 1) rails(q, S2, x - 0.62, x + 0.62, 15.64, 0.8, 0.02, 0.28, 0.14); q.box(S2, x - 1.02, x + 1.02, 16.44, 16.58, 0, 0.18, true); high2(q, x, 0.56, 16.58, 18.6, 19.24, 0.36);
  q.box(S2, x - 0.98, x + 0.98, 20.7, 20.85, 0, 0.16, true); high2(q, x, 0.53, 20.85, 22.65, 23.2, 0.3, false);
};
export const Nib12 = house({
  key: 'nib12', house: 'context-1363', photos: ['commons:SLO and MNE embassy in Vienna.jpg'], top: T2, foot: 5.75, wall: W2, trim: S2, rough: B2, base: B2, sashes: F2, ground: { course: 0.5, len: 40, deep: 0.07, from: 0.75, to: 5.3, foot: [0.75, 0.12, '#a79c8b'] },
  sides: [{ edges: [4], L: L2, x: X2, holes: X2.map((x, i): Hole => (i === GATE ? { x, w: 2.1, lo: -1, hi: 5.0, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.24, wedge: 0.3, out: 0.12, deep: 0.5 } : { x, w: 1.42, lo: 1.0, hi: 4.95, arch: true, as: 'sash', m: F2, ring: 0.16, wedge: 0.42, out: 0.09, cols: 2, rows: 3 })), draw: (q, L) => {
    for (const [i, x] of X2.entries()) axis2(q, x, i); veil(q, X2, V2, 7);
    // small blocks on the piers of the first floor
    for (let i = 0; i <= 12; i++) { const a = i ? X2[i - 1] + 1.12 : 0, b = i < 12 ? X2[i] - 1.12 : L; if (b - a > 0.3) for (let k = 0; k < 7; k++) q.box(B2, a + 0.04, b - 0.04, 7.34 + k * 0.36, 7.65 + k * 0.36, 0, 0.09); }
    blocks(q, S2, 0, L, 10.22, 10.42, 0.2, 0.3); corbels(q, S2, 0, L, 10.44, 10.66, 0.26, 0.42, 0.16); blocks(q, S2, 0, L, 5.56, 5.72, 0.16, 0.26); corbels(q, S2, 0, L, 23.98, 24.86, 0.7, 0.62, 0.26); blocks(q, S2, 0, L, 23.74, 23.9, 0.13, 0.24); blocks(q, S2, 0, L, 19.66, 19.78, 0.14, 0.24);
    const c = X2[GATE], a = c - 4.15, b = c + 4.15, at = [a + 0.35, c - U2 / 2, c + U2 / 2, b - 0.35]; terrace(q, S2, a, b, 6.3, 1.25, at, { drop: 1.05, w: 0.42, h: 0.92, posts: [c - U2 / 2, c + U2 / 2] }); terrace(q, S2, a, b, 11.12, 1.25, at, { drop: 1.0, w: 0.42, h: 0.94, posts: [c - U2 / 2, c + U2 / 2] });
    for (const s of [-1, 1]) terrace(q, S2, c + s * U2 - 1.05, c + s * U2 + 1.05, 15.66, 1.0, [c + s * U2 - 0.75, c + s * U2 + 0.75], { drop: 0.6, w: 0.3, h: 0.9 });
    letters(q, '#2b3a63', '12', c + 1.75, 2.7, 0.22, 0.09, 0.3, 0.01, true); for (const v of [0.13, L - 0.13]) pipe(q, v, 24, 'metal#978b7a');
  } }],
  rows: plainRow([[5.75, 10.6, 7.4, 9.5], [10.6, 15.3, 12.05, 14.2], [15.3, 19.8, 16.6, 18.6], [19.8, T2, 20.85, 22.65]], { w: 1.16, frame: 0, sill: false, sash: [2, 2] }, [{ w: 1.14 }, {}, { w: 1.12 }, { w: 1.06 }]),
  members: [{ is: 'cornice', y: [5.72, 6.2], d: 0.36, under: 'none' }, { is: 'cornice', y: [10.66, 11.12], d: 0.44, under: 'none' }, { is: 'cornice', y: [15.3, 15.62], d: 0.3, under: 'none' }, { is: 'cornice', y: [19.78, 20.18], d: 0.36, under: 'none' }, { is: 'cornice', y: [24.82, T2], d: 0.95, under: 'none' }],
});

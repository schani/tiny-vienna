import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { archway, blocks, steps } from './ringPieces';
import { grate, jamb } from './schillerPieces';
import { storey, turned, turret } from './schillerRow';
import { eaves, house, pipe, type Side } from './viertelKit';

/** Two houses seen only in part on photographs of Commons, see photos.md: Annagasse 9, from the side along the street, and the building in the court of Goethegasse 1, one corner of it. */

// ---------------------------------------------------------------- Annagasse 9: light grey-brown, shelves on scrolls over three floors, arched gate in the third axis

const W9: Mat = '#cbc6bb', S9: Mat = '#d0ccc2', G9: Mat = '#c3bcae', F9: Mat = 'sash#d9d7cf', D9: Mat = 'sash#4f3b2e', L9 = 18.96, X9 = [0, 1, 2, 3, 4, 5, 6].map((k) => 1.35 + k * 2.71), C9 = X9[2];
const V9: Array<[number, number, number]> = [[5.35, 7.55, 1.08], [9.25, 11.3, 1.06], [12.95, 14.5, 1.02]];
export const Anna9 = house({
  key: 'anna9', house: 'r2013462', photos: ['commons:Annagasse 09.JPG', 'commons:Annagasse - 1.jpg'], top: 16.5, foot: 4.4, wall: W9, trim: S9, rough: G9, base: G9, sashes: F9, ground: { course: 0.46, len: 60, deep: 0.03, from: 0.7, to: 4.0, foot: [0.62, 0.07, '#a7a196'] },
  sides: [{
    edges: [3], L: L9, x: X9, holes: X9.map((x, i): Hole => (i === 2 ? { x, w: 2.0, lo: -1, hi: 3.55, arch: true, as: 'door', m: D9, light: 'wood', ring: 0, deep: 0.35, wedge: 0 } : { x, w: 1.08, lo: 1.05, hi: 2.95, as: 'sash', m: F9, ring: 0, cols: 2, rows: 3, sill: false })), draw: (q) => {
      const S = S9; eaves(q, L9, 16.48, 0.55, 0.35, -0.6, 'metal#7b7f7e'); veil(q, X9, V9, 4); for (const [i, x] of X9.entries()) if (i !== 2) { jamb(q, S, x, 0.54, 1.05, 2.95, 0.14, 0.05); q.box(S, x - 0.78, x + 0.78, 0.9, 1.05, 0, 0.14, true); q.box(S, x - 0.8, x + 0.8, 3.2, 3.32, 0, 0.13, true); if (i > 2) { q.box('#1f1f1e', x - 0.29, x + 0.29, 0.18, 0.42, 0, 0.075); grate(q, x - 0.3, x + 0.3, 0.16, 0.36, 0.09, 'iron#33322f'); } }
      storey(q, S, W9, X9, { lo: 5.35, hi: 7.55, half: 0.54, frame: [0.15, 0.07], ears: 0.07, plate: 0.04, sill: [0.86, 0.2, true], hood: { y: 7.98, half: 0.98, out: 0.36, drop: 0.36, w: 0.17 } }); storey(q, S, W9, X9, { lo: 9.25, hi: 11.3, half: 0.53, frame: [0.15, 0.07], plate: 0.04, sill: [0.84, 0.18], hood: { y: 11.66, half: 0.94, out: 0.32, drop: 0.3, w: 0.16 }, apron: [8.7, 9.02, 0.66] }); storey(q, S, W9, X9, { lo: 12.95, hi: 14.5, half: 0.51, frame: [0.14, 0.06], sill: [0.8, 0.16], hood: { y: 14.76, half: 0.84, out: 0.2, drop: 0 }, apron: [12.4, 12.72, 0.62] });
      // gate: arch with a key between two flat strips, lamp, step
      q.on([C9, 0], [C9 + 1, 0], (g) => archway(g, S, 0, 2.0, 3.55, { rim: 0.2, d: 0.12, key: 0.2 })); for (const s of [-1, 1]) { q.box(S, C9 + s * 1.44 - 0.17, C9 + s * 1.44 + 0.17, -0.5, 3.86, 0, 0.12); q.box(G9, C9 + s * 1.3 - 0.24, C9 + s * 1.3 + 0.24, -0.5, 0.62, 0, 0.2, true); q.box(S, C9 + s * 1.44 - 0.2, C9 + s * 1.44 + 0.2, 3.86, 4.0, 0, 0.18); } q.box('#a29c90', C9 - 1.05, C9 + 1.05, -0.5, 0.1, -0.3, 0.22, true); q.box('#eceae4', C9 + 1.3, C9 + 1.58, 2.75, 2.97, 0.1, 0.14); letters(q, '#2d2c2b', '9', C9 + 1.44, 2.86, 0.13, 0.142, 0.2, 0.004, true); pipe(q, L9 - 0.12, 15.5, 'metal#8b8f8c'); blocks(q, S, 0, L9, 15.44, 15.58, 0.18, 0.26, 0.13);
    },
  }],
  rows: plainRow([[4.4, 8.5, 5.35, 7.55], [8.5, 12.25, 9.25, 11.3], [12.25, 16.5, 12.95, 14.5]], { w: 1.08, frame: 0, sash: [2, 3], sill: false, face: 'plain' }, [{}, { w: 1.06 }, { w: 1.02, sash: [2, 2] }]),
  members: [{ is: 'cornice', y: [4.05, 4.5], d: 0.26, under: 'none' }, { is: 'belt', y: [8.52, 8.62], d: 0.07 }, { is: 'belt', y: [12.24, 12.34], d: 0.07 }, { is: 'cornice', y: [15.6, 16.5], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- court of Goethegasse 1: ochre, joints all over, round corners between strips of blocks, curved gables with an oval window

const WS: Mat = '#cfc6af', SS: Mat = '#d4ccb7', RS: Mat = '#c4bba4', FS: Mat = 'sash#d4d2c8', LEADS: Mat = 'metal#6f7472', TOPS = 13.6;
const VS: Array<[number, number, number]> = [[6.2, 8.5, 1.35], [10.0, 11.7, 1.35]];
/** gable that swings up from two blocks to a round head, oval window in it */
const head = (q: Part, x: number, half: number): void => {
  const f = (v: number): number => { const a = Math.abs(v); return a < 0.4 ? 15.1 + Math.sqrt(Math.max(0, 1 - (a / 0.46) ** 2)) * 0.95 : 14.2 + 0.95 * Math.max(0, 1 - (a - 0.4) / 0.6) ** 1.8; }, n = 28, P = Array.from({ length: n + 1 }, (_, i): Pt2 => { const v = -1 + (2 * i) / n; return [x + v * half, f(v)]; });
  for (let i = 0; i < n; i++) { const [a, b] = [P[i], P[i + 1]]; q.prism(WS, [[a[0], 13.5], [b[0], 13.5], [b[0], b[1]], [a[0], a[1]]], -0.42, 0); const c: V3[] = [[a[0], a[1], 0.12], [b[0], b[1], 0.12], [b[0], b[1], -0.5], [a[0], a[1], -0.5]]; q.quad(LEADS, c[0], c[1], c[2], c[3]); q.prism(SS, [[a[0], a[1] - 0.16], [b[0], b[1] - 0.16], [b[0], b[1]], [a[0], a[1]]], 0, 0.11); }
  const y = 14.75, E = (r: number, s: number, k: number): Pt2 => [x + Math.cos(k) * r, y + Math.sin(k) * s]; for (let k = 0; k < 20; k++) { const a = (k * Math.PI) / 10, b = ((k + 1) * Math.PI) / 10; q.prism('#2b2f31', [[x, y], E(0.42, 0.55, a), E(0.42, 0.55, b)], 0, 0.012); q.prism(SS, [E(0.4, 0.53, a), E(0.6, 0.74, a), E(0.6, 0.74, b), E(0.4, 0.53, b)], 0, 0.1); } for (const v of [-0.15, 0.15]) q.box(FS, x + v - 0.02, x + v + 0.02, y - 0.5, y + 0.5, 0.012, 0.04); for (const v of [-0.3, 0, 0.3]) q.box(FS, x - 0.4, x + 0.4, y + v - 0.018, y + v + 0.018, 0.012, 0.035);
  for (const s of [-1, 1]) { q.box(SS, x + s * (half + 0.5) - 0.5, x + s * (half + 0.5) + 0.5, 13.5, 14.34, -0.45, 0.05, true); q.box(LEADS, x + s * (half + 0.5) - 0.56, x + s * (half + 0.5) + 0.56, 14.34, 14.42, -0.5, 0.12, true); }
};
const dressS = (q: Part, L: number, xs: number[], seed: number, a: boolean, b: boolean): void => {
  const S = SS; veil(q, xs, VS, seed); eaves(q, L, TOPS - 0.02, 0.7, 0.4, -0.6, LEADS);
  for (const x of xs) {
    for (const s of [-1, 1]) { q.box(S, x + s * 0.8 - 0.12, x + s * 0.8 + 0.12, 6.2, 8.5, 0, 0.08); q.box(S, x + s * 0.8 - 0.12, x + s * 0.8 + 0.12, 10.0, 11.55, 0, 0.08); q.box(S, x + s * 0.98 - 0.07, x + s * 0.98 + 0.07, 11.3, 11.6, 0, 0.08); } q.box(S, x - 1.0, x + 1.0, 8.5, 9.0, 0, 0.07); steps(q, S, x - 1.16, x + 1.16, 9.0, [[0.08, 0.2], [0.1, 0.34], [0.06, 0.4]]); q.box(S, x - 1.02, x + 1.02, 6.04, 6.2, 0, 0.2, true); q.box(S, x - 1.08, x + 1.08, 9.84, 10.0, 0, 0.22, true); q.box(S, x - 0.95, x + 0.95, 9.4, 9.84, 0, 0.05);
    for (let k = 0; k < 8; k++) { const f = (v: number): number => 11.42 + 0.3 * (1 - v * v), u = -1 + k / 4, v = u + 0.25; q.prism(S, [[x + u * 1.05, f(u)], [x + v * 1.05, f(v)], [x + v * 1.05, f(v) + 0.26], [x + u * 1.05, f(u) + 0.26]], 0, 0.11); } bracket(q, S, x, 11.6, 12.05, 0, 0.16, 0.2);
    // ground floor: flat arch of long blocks under a pointed key
    for (const s of [-1, 1]) q.box(RS, x + s * 1.0 - 0.18, x + s * 1.0 + 0.18, 0.6, 3.6, 0, 0.09); for (const s of [-1, 0, 1]) q.prism(RS, [[x + s * 0.55 - 0.24, 3.4], [x + s * 0.55 + 0.24, 3.4], [x + s * 0.8 + 0.34, 4.25], [x + s * 0.8 - 0.34, 4.25]], 0, s ? 0.08 : 0.14);
  }
  for (const [x, s, on] of [[0, 1, a], [L, -1, b]] as Array<[number, 1 | -1, boolean]>) if (on) { for (let k = 0; k < 17; k++) q.box(S, s > 0 ? 0 : L - 1.25, s > 0 ? 1.25 : L, 5.95 + k * 0.4, 6.28 + k * 0.4, 0, 0.08); for (let k = 0; k < 9; k++) { const w = k % 2 ? 1.6 : 2.0; q.box(RS, s > 0 ? 0 : x - w, s > 0 ? w : x, 0.62 + k * 0.42, 0.98 + k * 0.42, 0, 0.12); } }
  blocks(q, S, 0, L, 12.62, 12.76, 0.14, 0.18, 0.09); q.box(WS, 0, L, 13.5, 14.3, -0.4, 0.02, true); q.box(S, 0, L, 14.18, 14.3, -0.42, 0.04, true); q.box(LEADS, 0, L, 14.3, 14.35, -0.6, 0.08, true);
};
/** wall under the slope of the roof at the ends of the wings, sheet metal along its edge */
const end = (q: Part, p: Pt2[]): void => { q.prism(WS, [[p[0][0], 13.5], [p[p.length - 1][0], 13.5], ...[...p].reverse()], 0, 0.05); for (let i = 0; i + 1 < p.length; i++) q.limb(LEADS, [p[i][0], p[i][1], 0.04], [p[i + 1][0], p[i + 1][1], 0.04], 0.07, 0.07, 4); };
const lowS = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.4, lo: 1.1, hi: 3.4, as: 'sash', m: FS, ring: 0, cols: 2, rows: 3, sill: true, ...o });
const XF = [3.6, 6.78, 9.96, 13.14, 16.32], XL = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => 3.75 + k * 3.51), XM = [2.35, 5.7], round = (e: number[], L: number): Side => ({ edges: e, L, x: [], holes: [], draw: (q) => { const R = turret(q, L, { turn: 90, wall: WS, trim: SS, y0: -0.6, y1: TOPS, w: 0.3, wins: [], sash: FS }); for (let k = 0; k < 9; k++) R.rim(0.62 + k * 0.42, 0.98 + k * 0.42, 0.05, RS); for (let k = 0; k < 17; k++) R.rim(5.95 + k * 0.4, 6.32 + k * 0.4, 0.025, WS); for (const [a, b, d] of [[4.5, 4.7, 0.12], [4.7, 5.0, 0.24], [12.76, 12.96, 0.2], [12.96, 13.28, 0.42], [13.28, 13.6, 0.6]]) R.rim(a, b, d, SS); R.rim(-0.6, 0.55, 0.08, '#a79f8c'); turned(q, SS, L / 2, -L / 2, -Math.PI / 4, Math.PI / 4, 8, [[L * 0.707 - 0.45, 13.5], [L * 0.707 + 0.0, 13.5], [L * 0.707 + 0.0, 14.3], [L * 0.707 - 0.45, 14.3]]); turned(q, LEADS, L / 2, -L / 2, -Math.PI / 4, Math.PI / 4, 8, [[L * 0.707 - 0.5, 14.3], [L * 0.707 + 0.1, 14.3], [L * 0.707 + 0.1, 14.36], [0.02, 14.8]]); } });
export const Stoeckl = house({
  key: 'stoeckl', house: 'w326625570', photos: ['commons:Goethegasse 08.JPG'], top: TOPS, foot: 5.0, wall: WS, trim: SS, rough: WS, base: WS, sashes: FS, ground: { course: 0.42, len: 60, deep: 0.05, from: 0.6, to: 4.4, foot: [0.55, 0.08, '#a79f8c'] },
  sides: [
    { edges: [11], L: 19.92, x: XF, holes: XF.map((x, i) => lowS(x, i === 2 ? { lo: -1, hi: 3.4, as: 'door', m: 'sash#3d3a34', light: 'glass' } : {})), draw: (q, L) => { dressS(q, L, XF, 2, false, true); head(q, XF[0], 2.1); head(q, XF[4], 2.1); } },
    round([10, 9], 2.54),
    { edges: [8], L: 35.57, x: XL, holes: XL.map((x, i) => lowS(x, i === 4 ? { lo: -1, hi: 3.4, as: 'door', m: 'sash#3d3a34', light: 'glass' } : {})), draw: (q, L) => dressS(q, L, XL, 5, true, true) },
    round([7, 6], 2.6),
    { edges: [5], L: 19.88, x: XF, holes: XF.map((x) => lowS(x)), draw: (q, L) => { dressS(q, L, XF, 7, true, false); head(q, XF[0], 2.1); head(q, XF[4], 2.1); } },
    { edges: [4, 3], L: 8.5, x: XM, holes: XM.map((x) => lowS(x)), draw: (q, L) => { dressS(q, L, XM, 9, false, false); end(q, [[0, 14.35], [5.1, 16.72], [6.8, 17.52], [8.5, 16.72]]); } },
    { edges: [12], L: 9.38, x: XM.map((x) => x + 0.5), holes: XM.map((x) => lowS(x + 0.5)), draw: (q, L) => { dressS(q, L, XM.map((x) => x + 0.5), 11, false, false); end(q, [[0, 15.92], [2.8, 17.52], [9.38, 14.42]]); } },
  ],
  rows: plainRow([[5.0, 9.5, 6.2, 8.5], [9.5, TOPS, 10.0, 11.7]], { w: 1.35, frame: 0, sash: [2, 3], sill: false, face: 'rough', course: 0.4, len: 60, deep: 0.03 }, [{}, { sash: [2, 2] }]),
  members: [{ is: 'cornice', y: [4.5, 5.0], d: 0.26, under: 'none', line: [0, 2, 4, 5, 6] }, { is: 'cornice', y: [12.76, TOPS], d: 0.62, under: 'none', line: [0, 2, 4, 5, 6] }],
});

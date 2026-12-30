import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { frieze, veil } from './opernPieces';
import { blocks, field, IRON, shell, steps, swagged } from './ringPieces';
import { grate, hoodOn, jamb, relief, ringRow, sillOn } from './schillerPieces';
import { slimPil } from './towerPieces';
import { house, pipe } from './viertelKit';

/** Karlsplatz 2 and 3: a grey-white house with windows in pairs at both ends and boxes of glass on its roof, and a pale pink one with a bay over the gate. After street pictures of 2024 and a photograph of Commons, see photos.md. */

const SIGN: Mat = '#26304f', BROWN: Mat = 'sash#62382b';
const plate = (q: Part, x: number, y: number, s: string): void => { q.box(SIGN, x - 0.17, x + 0.17, y - 0.12, y + 0.12, 0, 0.03); letters(q, '#e6e6e4', s, x, y, 0.14, 0.03, 0.12, 0.008, true); };
const lift = (q: Part, z: number, draw: (p: Part) => void): void => { const p = new Part(); draw(p); q.add(p, 0, 0, z); };

// ---------------------------------------------------------------- no. 2

const W: Mat = '#cbc8bf', S: Mat = '#d3d0c7', G: Mat = '#c6c3ba', F: Mat = BROWN, GREEN: Mat = 'sash#3d5049', STEEL: Mat = 'metal#30383a', TOP = 22.7, L = 25.66, OUT = 0.16;
const V: Array<[number, number, number]> = [[5.95, 8.3, 1.12], [10.2, 12.5, 1.1], [14.35, 16.45, 1.08], [18.3, 20.2, 1.06]];
const ONE = [6.3, 8.91, 11.52, 14.13, 16.74, 19.35], TWO = [2.475, 23.185], PAIR = 0.925, X = [TWO[0] - PAIR, TWO[0] + PAIR, ...ONE, TWO[1] - PAIR, TWO[1] + PAIR];
/** cushion of leaves with a rose, under a sill */
const cushion = (q: Part, x: number, w: number, y: number, h: number): void => { field(q, S, x - w / 2, x + w / 2, y - h / 2, y + h / 2, 0.05, 0.05); frieze(q, S, x - w / 2 + 0.1, x + w / 2 - 0.1, y, h * 0.62, 0.02); };
/** dress of an axis or, with `d` half the distance of two windows, of a pair */
const dress = (q: Part, x: number, d: number): void => {
  const at = d ? [x - d, x + d] : [x], h = d + 0.56, p = h + 0.2, posts = d ? [x - p, x, x + p] : [x - p, x + p];
  for (const v of posts) { const w = d && v === x ? 0.34 : 0.26; for (const [lo, hi] of [[5.95, 8.62], [10.2, 12.82]]) { slimPil(q, S, v, w, lo, hi, true, 0.12); q.box('#c0bdb3', v - w * 0.2, v + w * 0.2, lo + 0.4, hi - 0.75, 0.12, 0.124); } q.box(S, v - w / 2 - 0.04, v + w / 2 + 0.04, 5.02, 5.8, 0, 0.13); field(q, S, v - w / 2, v + w / 2, 5.14, 5.68, 0.15, 0.04); q.box(S, v - w / 2, v + w / 2, 14.35, 16.75, 0, 0.1); q.box(S, v - w / 2 - 0.03, v + w / 2 + 0.03, 13.62, 14.16, 0, 0.12); }
  // first floor
  for (const v of at) cushion(q, v, 0.98, 5.42, 0.6); q.box(S, x - p - 0.16, x + p + 0.16, 8.62, 8.98, 0, 0.1); for (const v of at) swagged(q, S, v, 0.8, 8.86, 0.13, 0.11); q.box(S, x - p - 0.18, x + p + 0.18, 8.98, 9.06, 0, 0.2, true); q.dentils(S, x - p - 0.14, x + p + 0.14, 9.06, 9.15, 0, 0.22, 0.17); steps(q, S, x - p - 0.24, x + p + 0.24, 9.15, [[0.1, 0.32], [0.1, 0.42]]);
  // second floor: sill on two feet with ornament between them, hood with a small raised piece in its middle
  q.box(S, x - p - 0.2, x + p + 0.2, 10.04, 10.2, 0, 0.26, true); for (const s of [-1, 1]) bracket(q, S, x + s * p, 9.52, 10.04, 0, 0.2, 0.2); for (const v of at) { q.box(S, v - 0.55, v + 0.55, 9.7, 10.04, 0, 0.06); frieze(q, S, v - 0.5, v + 0.5, 9.86, 0.24, 0.06); }
  q.box(S, x - p - 0.16, x + p + 0.16, 12.82, 13.16, 0, 0.1); for (const v of at) frieze(q, S, v - 0.5, v + 0.5, 12.99, 0.22, 0.1); q.box(S, x - p - 0.18, x + p + 0.18, 13.16, 13.24, 0, 0.18, true); steps(q, S, x - p - 0.24, x + p + 0.24, 13.24, [[0.09, 0.3], [0.09, 0.4]]); for (const v of at) { q.prism(S, [[v - 0.42, 13.42], [v + 0.42, 13.42], [v + 0.24, 13.5], [v + 0.1, 13.6], [v - 0.1, 13.6], [v - 0.24, 13.5]], 0, 0.36); }
  // third floor: under it runs the band with ornament
  for (const v of at) frieze(q, S, v - 0.46, v + 0.46, 13.9, 0.26, 0.04); q.box(S, x - p - 0.13, x + p + 0.13, 16.75, 17.06, 0, 0.08); for (const v of at) frieze(q, S, v - 0.44, v + 0.44, 16.9, 0.2, 0.08); steps(q, S, x - p - 0.24, x + p + 0.24, 17.06, [[0.08, 0.22], [0.1, 0.36], [0.06, 0.4]]);
  // top floor: frames with a rounded piece on top, sills on drops
  for (const v of at) { jamb(q, S, v, 0.51, 18.3, 20.2, 0.17, 0.08); q.prism(S, [[v - 0.46, 20.44], [v + 0.46, 20.44], [v + 0.26, 20.5], [v + 0.1, 20.58], [v - 0.1, 20.58], [v - 0.26, 20.5]], 0, 0.14); } q.box(S, x - h - 0.3, x + h + 0.3, 18.14, 18.3, 0, 0.24, true); for (const v of at) for (const s of [-1, 1]) { q.box(S, v + s * 0.62 - 0.09, v + s * 0.62 + 0.09, 17.92, 18.14, 0, 0.15); q.arc(S, v + s * 0.62, 17.92, 0, 0.09, 0, 0.15, Math.PI, Math.PI * 2, 6); }
};
/** high scrolls under the eaves with roses between them */
const eaves = (q: Part, at: number[], x0: number, x1: number): void => { q.box(S, x0, x1, 20.82, 20.94, 0, 0.09, true); q.box(S, x0, x1, 20.94, 21.98, 0, 0.03); for (const x of at) { bracket(q, S, x, 20.98, 22.04, 0, 0.62, 0.24); q.box(S, x - 0.16, x + 0.16, 21.98, 22.08, 0, 0.7, true); } const e = [x0 - 0.1, ...at, x1 + 0.1]; for (let i = 1; i < e.length; i++) if (e[i] - e[i - 1] > 0.9) { frieze(q, S, e[i - 1] + 0.2, e[i] - 0.2, 21.36, 0.5, 0.03, 0.5); q.dentils(S, e[i - 1] + 0.14, e[i] - 0.14, 21.74, 21.92, 0, 0.2, 0.14); } steps(q, S, x0, x1, 22.08, [[0.16, 0.66], [0.2, 0.82], [0.1, 0.9]]); q.box('metal#565c5c', x0, x1, 22.54, TOP, 0, 0.96, true); };
/** box of glass between posts of steel that stands out of the roof, with a small balcony of glass */
const cube = (q: Part, x: number): void => lift(q, -0.1, (p) => {
  const w = 1.3, y0 = 23.0, y1 = 26.2; for (const s of [-1, 1]) { p.box(STEEL, x + s * w - 0.07, x + s * w + 0.07, y0, y1, -0.14, 0); p.on(s < 0 ? [x - w, -3.6] : [x + w, 0], s < 0 ? [x - w, 0] : [x + w, -3.6], (g, l) => { g.pane({ x: l / 2, w: l, lo: y0, hi: y1 }, 0, STEEL, 2, 1, 0.07, '#73868a'); }); }
  p.pane({ x, w: 2 * w - 0.1, lo: y0, hi: y1 - 0.1 }, -0.06, STEEL, 3, 2, 0.07, '#6d8286'); p.box(STEEL, x - w - 0.14, x + w + 0.14, y1 - 0.12, y1 + 0.08, -3.7, 0.14, true); p.box(STEEL, x - w, x + w, y0 - 0.1, y0 + 0.06, -0.2, 0.04, true);
  p.box(STEEL, x - 0.15, x + 0.85, y0 + 0.12, y0 + 0.2, 0, 0.72, true); for (const [a, b] of [[[x - 0.15, 0], [x - 0.15, 0.72]], [[x - 0.15, 0.72], [x + 0.85, 0.72]], [[x + 0.85, 0.72], [x + 0.85, 0]]] as Array<[Pt2, Pt2]>) p.on(a, b, (g, l) => { g.box(STEEL, 0, l, y0 + 1.16, y0 + 1.2, -0.02, 0.02); g.box(STEEL, -0.02, 0.02, y0 + 0.2, y0 + 1.2, -0.02, 0.02); g.box('sash#8da3a6', 0.04, l - 0.04, y0 + 0.24, y0 + 0.3, -0.01, 0.01); });
});
const learner = (q: Part, x: number, y: number, r: number, z: number): void => { const t = (k: number): Pt2[] => [[x - k, y - k * 0.62], [x + k, y - k * 0.62], [x, y + k * 1.1]]; q.prism('#e9e9e8', t(r), z, z + 0.01); q.prism('#33365f', t(r * 0.8), z, z + 0.016); letters(q, '#ececec', 'L', x, y - r * 0.1, r * 0.72, z + 0.016, 1, 0.004, false); };
/** round sign of the bar */
const disc = (q: Part, x: number, y: number, z: number): void => { q.arc('#1f2623', x, y, 0, 0.42, z, z + 0.03, 0, Math.PI * 2, 20); q.arc('#b9b468', x, y, 0.36, 0.4, z + 0.03, z + 0.04, 0, Math.PI * 2, 20); letters(q, '#c9c47e', 'Potions', x, y + 0.08, 0.16, z + 0.03, 0.6, 0.01, true); letters(q, '#c9c47e', 'Vienna', x, y - 0.12, 0.13, z + 0.03, 0.5, 0.01, true); };
const slit = (x: number, w = 1.12): Hole => ({ x, w, lo: 1.35, hi: 3.45, as: 'sash', m: 'sash#2b2b2c', ring: 0, cols: 1, wedge: 0 }), dark = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.15, hi: 3.75, as: 'shop', kind: 'restaurant', m: 'sash#1f2423', ring: 0, cols: 2, wedge: 0, ...o });
const GATE = 12.82;
export const Karl2 = house({
  key: 'karl2', house: 'context-35', photos: ['kartaview:2064662905', 'kartaview:2064662089', 'kartaview:2213372025', 'kartaview:2213372217', 'kartaview:2213372617'], top: TOP, foot: 4.78, wall: W, trim: S, rough: G, base: G, sashes: F, ground: { course: 0.42, len: 9, deep: 0.035, foot: [0.95, 0.07, '#bcb9b0'] },
  sides: [
    { edges: [1], L, x: X, fore: [[0, 4.95, OUT], [L - 4.95, L, OUT]], rows: { 2: { sashes: GREEN } }, holes: [slit(X[0]), slit(X[1]), slit(X[2]), slit(X[3]), { x: GATE, w: 1.95, lo: -1, hi: 3.7, as: 'door', m: 'sash#3b2723', light: 'wood', ring: 0, deep: 0.55, wedge: 0 }, dark(17.75, 2.5, { lo: -1, as: 'glazed' }), dark(X[8] - 0.05, 1.5), dark(X[9] + 0.05, 1.45, { lo: -1, as: 'glazed' })], draw: (q) => {
      for (const x of ONE) dress(q, x, 0); for (const x of TWO) lift(q, OUT, (p) => dress(p, x, PAIR)); veil(q, ONE, V, 2); for (const x of TWO) lift(q, OUT, (p) => veil(p, [x - PAIR, x + PAIR], V, x < 9 ? 1 : 4));
      lift(q, OUT, (p) => { eaves(p, [0.2, 0.62, 2.48, 4.33, 4.75], 0, 4.95); eaves(p, [L - 4.75, L - 4.33, L - 2.48, L - 0.62, L - 0.2], L - 4.95, L); }); eaves(q, [5.25, 7.6, 10.2, 12.82, 15.45, 18.05, L - 5.25], 4.95, L - 4.95);
      for (const [a, b] of [[0, 4.95], [L - 4.95, L]]) lift(q, OUT, (p) => { p.box(S, a, b, 4.78, 5.0, 0, 0.32, true); p.box(S, a, b, 5.82, 5.95, 0, 0.17, true); p.box(S, a, b, 13.42, 13.54, 0, 0.06); p.box(S, a, b, 14.2, 14.35, 0, 0.16, true); q.detail(0.1, () => blocks(p, S, a, b, 4.68, 4.78, 0.2, 0.3)); });
      cube(q, 6.4); cube(q, 18.9); for (let k = 0; k < 5; k++) { const x = 13.6 + k * 0.42; q.limb('metal#b9bdbe', [x, 25.4, -3.2], [x, 27.4, -3.2], 0.09, 0.09, 8); q.box('#6d5a50', x - 0.1, x + 0.1, 27.4, 27.52, -3.3, -3.1); }
      // balcony over the gate: pierced stone on heavy scrolls
      const a = ONE[2] - 1.15, b = ONE[3] + 1.15; for (const x of [GATE - 1.95, GATE - 1.35, GATE + 1.35, GATE + 1.95]) bracket(q, S, x, 3.95, 4.72, 0, 0.9, 0.34); steps(q, S, a - 0.05, b + 0.05, 4.72, [[0.12, 0.95], [0.12, 1.08], [0.1, 1.16]]); for (const x of [a + 0.16, GATE, b - 0.16]) q.box(S, x - 0.17, x + 0.17, 5.06, 5.98, 0.76, 1.08, true); q.box(S, a, b, 5.84, 6.0, 0.72, 1.12, true); for (const [u, v] of [[a + 0.33, GATE - 0.17], [GATE + 0.17, b - 0.33]]) { ringRow(q, S, u, v, 5.44, 0.72, 0.4, 0.9); q.box(S, u, v, 5.06, 5.14, 0.84, 1.0, true); for (let k = 0; k <= Math.round((v - u) / 0.2); k++) q.box(S, u + k * 0.2 - 0.035, u + k * 0.2 + 0.035, 5.1, 5.84, 0.88, 0.97); } for (const x of [a + 0.1, b - 0.1]) q.on(x < GATE ? [x, 0] : [x, 0.8], x < GATE ? [x, 0.8] : [x, 0], (p, l) => { p.box(S, 0, l, 5.84, 6.0, -0.12, 0.12); for (let k = 0; k < 4; k++) p.box(S, k * 0.2 + 0.05, k * 0.2 + 0.13, 5.06, 5.84, -0.05, 0.05); });
      for (const s of [-1, 1]) { const v = GATE + s * 1.62; q.box(S, v - 0.42, v + 0.42, -0.6, 3.95, 0, 0.3); q.box(S, v - 0.5, v + 0.5, 3.78, 3.95, 0, 0.4, true); q.box(G, v - 0.48, v + 0.48, -0.6, 0.9, 0, 0.36, true); q.box('#b99a4a', v - 0.24, v + 0.24, 2.0, 2.3, 0.3, 0.32); q.box('#dcdcda', v - 0.24, v + 0.24, 1.72, 1.94, 0.3, 0.32); } q.box('#dedbd2', GATE - 1.62, GATE - 1.5, 3.3, 3.5, 0.3, 0.42, true); plate(q, GATE + 1.62, 3.0, '2');
      // the driving school: long white board, a triangle in every window
      q.box('#dcd9d8', 0.45, 10.35, 3.52, 4.3, 0, 0.32, true); letters(q, '#7c2b49', 'FAHRSCHULE KARLSPLATZ', 5.6, 3.91, 0.5, 0.32, 7.2, 0.012, false); learner(q, 9.85, 3.86, 0.3, 0.32); learner(q, 0.95, 3.86, 0.3, 0.32); for (const [i, x] of [X[0], X[1], X[2], X[3]].entries()) lift(q, i < 2 ? OUT : 0, (p) => { p.box('#b6c1be', x - 0.5, x + 0.5, 1.4, 2.35, -0.13, -0.125); learner(p, x, 1.92, 0.34, -0.12); }); q.box('#6d3b36', X[2] - 0.4, X[2] + 0.4, 0.2, 0.72, 0, 0.09);
      // the bar: dark panes and round signs, a roof of glass
      for (const [x, w, z] of [[17.75, 2.5, 0], [X[8] - 0.05, 1.5, OUT], [X[9] + 0.05, 1.45, OUT]]) { q.box('#1d2221', x - w / 2, x + w / 2, 3.0, 3.75, z - 0.12, z + 0.03); if (x !== X[9] + 0.05) disc(q, x, 3.38, z + 0.03); } q.box('#1d2221', X[8] + 0.7, X[9] - 0.67, 3.0, 3.75, OUT, OUT + 0.03); lift(q, OUT, (p) => { for (let k = 0; k < 8; k++) { const u = (k / 8) * 1.3, v = ((k + 1) / 8) * 1.3, y = (t: number): number => 2.95 - 0.35 * (t / 1.3) ** 2; p.quad('metal#ccd3d2', [L - 4.6, y(v), v], [L - 0.5, y(v), v], [L - 0.5, y(u), u], [L - 4.6, y(u), u]); } for (const x of [L - 4.6, L - 2.55, L - 0.5]) p.limb(STEEL, [x, 2.9, 0], [x, 2.58, 1.28], 0.025, 0.025, 4); p.box(STEEL, L - 4.6, L - 0.5, 2.56, 2.62, 1.27, 1.31); });
      pipe(q, 5.02, 20.8, 'metal#b9b7ae'); pipe(q, L - 5.02, 20.8, 'metal#b9b7ae');
    } },
    { edges: [2], L: 0.38, x: [], holes: [] },
  ],
  rows: plainRow([[4.78, 9.4, 5.95, 8.3], [9.4, 13.48, 10.2, 12.5], [13.48, 17.6, 14.35, 16.45], [17.6, TOP, 18.3, 20.2]], { w: 1.08, frame: 0, sill: false, sash: [2, 2] }, [{ w: 1.12 }, { w: 1.1, sashes: GREEN }, {}, { w: 1.06 }]),
  members: [{ is: 'cornice', y: [4.7, 5.0], d: 0.3, under: 'none' }, { is: 'belt', y: [5.82, 5.95], d: 0.15 }, { is: 'belt', y: [13.42, 13.54], d: 0.05 }, { is: 'belt', y: [14.2, 14.35], d: 0.15 }],
});

// ---------------------------------------------------------------- no. 3

const P: Mat = '#d1c8c1', T: Mat = '#dbd9d4', R: Mat = '#d6d1ca', D: Mat = 'sash#5b3022', TOP3 = 23.3;
const V3s: Array<[number, number, number]> = [[6.44, 8.62, 1.24], [10.66, 12.76, 1.22], [14.62, 16.5, 1.18], [18.62, 20.32, 1.16]];
/** three windows of one side with everything round them */
const axis3 = (q: Part, x: number): void => {
  const h = 0.61;
  // first floor: pilasters with garlands, a head in the frieze, pierced panels under the sill
  for (const s of [-1, 1]) { const v = x + s * 0.92; q.box(T, v - 0.22, v + 0.22, 5.62, 6.3, 0, 0.16); field(q, T, v - 0.13, v + 0.13, 5.76, 6.16, 0.18, 0.05); slimPil(q, T, v, 0.32, 6.44, 9.02, true, 0.12); relief(q, T, v, 0.24, 6.8, 8.5, 0.12); q.box(T, x + s * (h + 0.05) - 0.05, x + s * (h + 0.05) + 0.05, 6.44, 8.72, 0, 0.06); } q.box(T, x - 0.7, x + 0.7, 5.66, 6.28, 0, 0.09); ringRow(q, P, x - 0.62, x + 0.62, 5.97, 0.4, 0.42, 0.09); q.box(T, x - 1.18, x + 1.18, 6.3, 6.44, 0, 0.24, true);
  q.box(T, x - h, x + h, 8.62, 8.74, 0, 0.06); mask(q, T, x, 8.84, 0.1, 0.36); q.box(T, x - 1.14, x + 1.14, 9.02, 9.1, 0, 0.18, true); q.box(T, x - 1.1, x + 1.1, 9.1, 9.5, 0, 0.08); frieze(q, T, x - 0.72, x + 0.72, 9.3, 0.24, 0.08); for (const s of [-1, 1]) rosette(q, T, x + s * 0.92, 9.3, 0.12, 0.13); q.dentils(T, x - 1.14, x + 1.14, 9.5, 9.6, 0, 0.18, 0.17); steps(q, T, x - 1.26, x + 1.26, 9.6, [[0.1, 0.32], [0.12, 0.44]]);
  // second floor: bow on scrolls with a head between them
  q.box(T, x - 0.98, x + 0.98, 9.9, 10.5, 0, 0.1); for (const s of [-1, 1]) { q.box(T, x + s * 0.86 - 0.12, x + s * 0.86 + 0.12, 9.9, 10.5, 0, 0.17); rosette(q, T, x + s * 0.86, 10.2, 0.18, 0.12); } q.arc(T, x, 10.2, 0.12, 0.2, 0.08, 0.15, 0, Math.PI * 2, 10); q.box(T, x - 1.06, x + 1.06, 10.5, 10.66, 0, 0.24, true);
  jamb(q, T, x, h, 10.66, 12.76, 0.2, 0.1); for (const s of [-1, 1]) { bracket(q, T, x + s * 0.92, 12.98, 13.62, 0, 0.36, 0.22); q.box(T, x + s * 0.86 - 0.05, x + s * 0.86 + 0.05, 12.5, 12.96, 0, 0.08); } q.box(T, x - 0.82, x + 0.82, 13.0, 13.62, 0, 0.07); mask(q, T, x, 13.2, 0.12, 0.44); q.detail(0.08, () => { for (const s of [-1, 1]) for (let k = 0; k < 5; k++) q.box(T, x + s * (0.24 + k * 0.1) - 0.02, x + s * (0.24 + k * 0.1) + 0.02, 13.2, 13.54, 0.07, 0.11); }); hoodOn(q, T, P, x, 13.62, 1.24, 'b', { out: 0.44, rise: 0.4, drop: 0 });
  // third floor
  sillOn(q, T, x, 1.02, 14.62, 0.27, true); jamb(q, T, x, 0.59, 14.62, 16.5, 0.19, 0.09); for (const s of [-1, 1]) q.box(T, x + s * 0.84 - 0.06, x + s * 0.84 + 0.06, 16.2, 16.7, 0, 0.08); q.box(T, x - 0.88, x + 0.88, 16.74, 17.12, 0, 0.07); for (const v of [-0.56, 0, 0.56]) field(q, T, x + v - 0.1, x + v + 0.1, 16.84, 17.04, 0.1, 0.05); q.dentils(T, x - 0.94, x + 0.94, 17.12, 17.22, 0, 0.14, 0.15); steps(q, T, x - 1.1, x + 1.1, 17.22, [[0.08, 0.26], [0.12, 0.42]]);
  // fourth floor
  sillOn(q, T, x, 0.98, 18.62, 0.26, true); jamb(q, T, x, 0.58, 18.62, 20.32, 0.18, 0.09); for (const v of [-0.4, 0, 0.4]) field(q, T, x + v - 0.09, x + v + 0.09, 20.58, 20.72, 0.08, 0.04);
};
/** panels with leaves and discs between the windows of the top floor */
const panel = (q: Part, x: number, w: number, fruit = false): void => { q.box(P, x - w / 2 - 0.1, x + w / 2 + 0.1, 18.5, 20.75, 0, 0.09); q.box(P, x - w / 2 - 0.2, x + w / 2 + 0.2, 20.55, 20.75, 0, 0.17, true); if (fruit) { field(q, P, x - w / 2, x + w / 2, 18.7, 20.45, 0.12, 0.05); q.detail(0.1, () => { for (let k = 0; k < 7; k++) q.ball(P, [x + (k % 2 ? 0.05 : -0.05), 20.1 - k * 0.17, 0.12], [0.13 - k * 0.012, 0.11, 0.07], 5); for (const s of [-1, 1]) q.arc(P, x + s * 0.16, 20.16, 0.08, 0.14, 0.09, 0.13, 0, Math.PI * 1.4, 5); }); return; } relief(q, P, x, w, 18.7, 19.42, 0.09); relief(q, P, x, w, 19.74, 20.46, 0.09); q.arc(P, x, 19.58, 0.06, 0.13, 0.09, 0.16, 0, Math.PI * 2, 10); };
const eaves3 = (q: Part, L3: number): void => { q.box(T, 0, L3, 20.78, 20.98, 0, 0.12, true); q.box(T, 0, L3, 20.98, 21.12, 0, 0.18, true); q.dentils(T, 0.05, L3 - 0.05, 21.12, 21.24, 0, 0.2, 0.17); q.box(T, 0, L3, 21.24, 22.3, 0, 0.04); const n = Math.round(L3 / 0.77), u = L3 / n; for (let k = 0; k < n; k++) { const x = (k + 0.5) * u; bracket(q, T, x, 21.42, 22.24, 0, 0.6, 0.2); if (k) q.detail(0.1, () => q.box(T, x - u + 0.2, x - 0.2, 21.55, 21.85, 0.04, 0.08)); } q.dentils(T, 0.05, L3 - 0.05, 22.24, 22.34, 0, 0.62, 0.17); steps(q, T, 0, L3, 22.34, [[0.14, 0.72], [0.26, 0.9], [0.12, 0.98], [0.1, 1.02]]); q.box('metal#54595b', 0, L3, 22.96, 23.0, 0, 1.05, true); };
/** keystone without ornament */
const stone = (q: Part, x: number, y: number, h: number, z: number): void => q.prism(R, [[x - h * 0.22, y - h * 0.45], [x + h * 0.22, y - h * 0.45], [x + h * 0.34, y + h * 0.55], [x - h * 0.34, y + h * 0.55]], 0, z + 0.06);
/** cushions of rough stone in rows between the cellar windows */
const pads = (q: Part, x0: number, x1: number): void => { const n = Math.max(1, Math.round((x1 - x0) / 0.7)), u = (x1 - x0) / n; for (let r = 0; r < 3; r++) for (let k = r % 2 ? -0.5 : 0; k < n; k++) { const a = Math.max(x0, x0 + k * u) + 0.03, b = Math.min(x1, x0 + (k + 1) * u) - 0.03, y = 0.5 + r * 0.42; if (b - a < 0.2) continue; const m = (a + b) / 2, w = (b - a) / 2, i = Math.min(0.12, w * 0.4), z = 0.17, o: V3[] = [[m - w, y, 0.03], [m + w, y, 0.03], [m + w, y + 0.37, 0.03], [m - w, y + 0.37, 0.03]], t: V3[] = [[m - w + i, y + i * 0.8, z], [m + w - i, y + i * 0.8, z], [m + w - i, y + 0.37 - i * 0.8, z], [m - w + i, y + 0.37 - i * 0.8, z]]; q.quad(R, t[0], t[1], t[2], t[3]); for (let j = 0; j < 4; j++) q.quad(R, o[j], o[(j + 1) % 4], t[(j + 1) % 4], t[j]); } };
/** the storey over the cellar: broad bands of rough stone, windows with a flat arch and a big keystone */
const raised = (q: Part, L3: number, xs: number[], doors: number[]): void => {
  const e = [0, ...xs.flatMap((x) => [x - 0.98, x + 0.98]), L3]; for (let i = 0; i < e.length; i += 2) if (e[i + 1] - e[i] > 0.15) for (let k = 0; k < 4; k++) { const y = 2.45 + k * 0.66; q.box(R, e[i], e[i + 1], y, y + 0.36, 0, 0.1); q.detail(0.08, () => { const n = Math.round((e[i + 1] - e[i]) / 0.34); for (let j = 0; j < n; j++) q.ball(R, [e[i] + ((j + 0.5) / n) * (e[i + 1] - e[i]), y + 0.18 + ((j * 7) % 3 - 1) * 0.05, 0.1], [0.13, 0.08, 0.022], 5); }); }
  for (const x of xs) { for (const s of [-1, 1]) { q.box(T, x + s * 0.7 - 0.13, x + s * 0.7 + 0.13, 2.5, 4.2, 0, 0.09); for (let k = 0; k < 3; k++) q.box(R, Math.min(x + s * 0.6, x + s * 0.96), Math.max(x + s * 0.6, x + s * 0.96), 2.5 + k * 0.66, 2.82 + k * 0.66, 0, 0.13); } const o: Pt2[] = [[x - 0.84, 4.12], [x - 0.58, 4.12], [x - 0.3, 4.32], [x + 0.3, 4.32], [x + 0.58, 4.12], [x + 0.84, 4.12], [x + 0.84, 4.66], [x - 0.84, 4.66]]; q.prism(T, [o[0], o[1], o[2], o[7]], 0, 0.1); q.prism(T, [o[2], o[3], o[6], o[7]], 0, 0.1); q.prism(T, [o[3], o[4], o[5], o[6]], 0, 0.1); stone(q, x, 4.4, 0.6, 0.14); q.box(T, x - 0.95, x + 0.95, 4.72, 4.82, 0, 0.18, true); q.box(T, x - 0.7, x + 0.7, 2.44, 2.58, 0, 0.18, true); }
  const c = [0, ...xs.flatMap((x, i) => { const w = doors.includes(i) ? 0.98 : 0.68; return [x - w, x + w]; }), L3]; for (let i = 0; i < c.length; i += 2) if (c[i + 1] - c[i] > 0.4) pads(q, c[i], c[i + 1]); for (const [i, x] of xs.entries()) { if (doors.includes(i)) continue; for (const s of [-1, 1]) q.box(T, x + s * 0.61 - 0.07, x + s * 0.61 + 0.07, 0.42, 1.62, 0, 0.12); q.box(T, x - 0.68, x + 0.68, 1.55, 1.7, 0, 0.14, true); stone(q, x, 1.7, 0.42, 0.12); }
};
const lit = (x: number): Hole => ({ x, w: 1.14, lo: 2.6, hi: 4.34, rise: 0.2, as: 'sash', m: D, ring: 0, cols: 2, rows: 2, wedge: 0 }), cellar = (x: number): Hole => ({ x, w: 1.08, lo: 0.48, hi: 1.55, as: 'slot', m: '#232526', ring: 0, bars: true, wedge: 0 }), trap = (x: number, m: Mat, o: Partial<Hole> = {}): Hole => ({ x, w: 1.6, lo: -1, hi: 1.95, as: 'glazed', kind: 'restaurant', m, ring: 0, cols: 1, wedge: 0, ...o });
const XL = [1.95, 5.05, 8.15], XR = [2.15, 5.25, 8.35], L7 = 10.27, L12 = 10.3, LG = 4.01, C = LG / 2;
/** the bay: three lights on two floors, its foot a round bracket over the gate, iron balcony on top */
const bay = (q: Part): void => {
  const plan: Pt2[] = [[C - 1.62, 0], [C - 0.94, 0.72], [C + 0.94, 0.72], [C + 1.62, 0]], fl = V3s.slice(0, 2), run = (l: Pt2[]): void => q.run(plan, l, T);
  for (let i = 0; i < 3; i++) q.on(plan[i], plan[i + 1], (p, l) => {
    const front = i === 1, w = front ? 1.16 : 0.52, wins = fl.map(([lo, hi]) => ({ x: l / 2, w, lo, hi: hi + 0.1 })); p.wall(T, 0, l, 5.4, 14.0, wins, 0, 0.14); for (const o of wins) p.pane(o, -0.1, D, 1, 1, 0.09); for (const o of wins) { p.box(D, o.x - w / 2, o.x + w / 2, o.lo + 1.42, o.lo + 1.52, -0.1, -0.03); p.box(T, 0, l, o.lo - 0.14, o.lo, 0, 0.12, true); }
    for (const [lo, hi] of fl) for (const x of front ? [0.17, l - 0.17] : [0.1, l - 0.1]) { p.box(T, x - 0.12, x + 0.12, lo, hi + 0.4, 0, 0.07); p.detail(0.08, () => { for (let k = 0; k < 9; k++) p.box(T, x - 0.06, x + 0.06, lo + 0.25 + k * 0.22, lo + 0.38 + k * 0.22, 0.07, 0.1); }); p.box(T, x - 0.16, x + 0.16, hi + 0.22, hi + 0.42, 0, 0.13, true); }
    ringRow(p, P, 0.12, l - 0.12, 5.97, 0.4, 0.42, 0.02); frieze(p, T, 0.1, l - 0.1, 9.3, 0.24, 0.02); if (front) { mask(p, T, l / 2, 8.92, 0.05, 0.36); mask(p, T, l / 2, 13.2, 0.05, 0.46); p.arc(T, l / 2, 10.22, 0.1, 0.18, 0, 0.08, 0, Math.PI * 2, 10); }
  });
  run([[0, 9.5], [0.16, 9.58], [0.2, 9.68], [0.3, 9.74], [0.3, 9.84], [0, 9.9]]); run([[0, 13.7], [0.12, 13.78], [0.18, 13.95], [0.34, 14.05], [0.36, 14.2], [-0.5, 14.24]]); run([[0, 5.2], [0.16, 5.26], [0.2, 5.36], [0.2, 5.5], [0, 5.56]]);
  // foot: rings that grow smaller down to a console with a face
  for (const [y0, y1, a, b] of [[4.95, 5.24, 1.5, 0.98], [4.72, 4.95, 1.38, 0.86], [4.42, 4.72, 0.92, 0.68], [4.16, 4.42, 0.66, 0.5], [3.94, 4.16, 0.4, 0.38]]) { const o = Array.from({ length: 9 }, (_, k): Pt2 => { const t = Math.PI - (k / 8) * Math.PI; return [C + Math.cos(t) * a, Math.sin(t) * b]; }); q.run(o, [[-0.3, y0], [0, y0], [0.03, y1 - 0.05], [0.06, y1], [-0.4, y1]], T); } q.detail(0.1, () => { for (let k = 0; k < 11; k++) { const t = Math.PI * (0.06 + (k / 10) * 0.88); q.ball(T, [C + Math.cos(t) * 1.42, 4.82, Math.sin(t) * 0.9], 0.06, 5); } }); mask(q, T, C, 3.86, 0.36, 0.42);
  // balcony on top
  const rim: Pt2[] = [[C - 1.72, 0], [C - 1.0, 0.86], [C + 1.0, 0.86], [C + 1.72, 0]]; for (let i = 0; i < 3; i++) q.on(rim[i], rim[i + 1], (p, l) => grate(p, 0, l, 14.24, 1.0, 0)); q.quad('#c9c6c0', [C - 0.94, 14.22, 0.72], [C + 0.94, 14.22, 0.72], [C + 1.62, 14.22, 0], [C - 1.62, 14.22, 0]);
};
/** three lights in one frame */
const triple = (q: Part, lo: number, hi: number, w: number, side: number): void => { for (const s of [-1, 1]) { q.box(T, C + s * (w / 2 + 0.09) - 0.1, C + s * (w / 2 + 0.09) + 0.1, lo, hi, 0, 0.05); q.limb(T, [C + s * (w / 2 + 0.09), lo, 0.1], [C + s * (w / 2 + 0.09), hi, 0.1], 0.07, 0.06, 7); } jamb(q, T, C, w / 2 + 0.18 + side, lo, hi, 0.17, 0.1); };
export const Karl3 = house({
  key: 'karl3', house: 'context-841', photos: ['commons:Karlsplatz 3.jpg', 'kartaview:2064664937', 'kartaview:2064665737', 'kartaview:2213373209'], top: TOP3, foot: 5.2, wall: P, trim: T, rough: P, base: P, sashes: D, ground: { foot: [0.42, 0.1, '#9b9490'] },
  sides: [
    { edges: [7], L: L7, x: XL, holes: [...XL.map(lit), trap(XL[0], 'sash#2a2c2e'), cellar(XL[1]), cellar(XL[2])], draw: (q) => { for (const x of XL) axis3(q, x); for (const x of [3.5, 6.6]) panel(q, x, 0.5); panel(q, 0.52, 0.56, true); panel(q, 9.75, 0.5); veil(q, XL, V3s, 3); eaves3(q, L7); raised(q, L7, XL, [0]); pipe(q, 0.1, 20.7, 'metal#cbbfb7'); q.box('#1f2526', XL[0] - 0.8, XL[0] + 0.8, 1.62, 1.95, 0, 0.1); letters(q, '#58b6b2', '24/7', XL[0], 1.79, 0.18, 0.1, 0.9, 0.01, false); } },
    { edges: [8], L: 0.45, x: [], holes: [] },
    { edges: [9, 10], L: LG, x: [C], rows: { 1: { bays: { 0: null } }, 2: { bays: { 0: null } }, 3: { bays: { 0: { w: 2.5, parts: 3, post: 0.2, lo: 14.35, sash: undefined } } }, 4: { bays: { 0: { w: 2.3, parts: 3, post: 0.2, sash: undefined } } } }, holes: [{ x: C, w: 2.45, lo: -1, hi: 3.72, rise: 0.22, as: 'door', m: 'sash#4e2a1e', light: 'glass', ring: 0, deep: 0.5, wedge: 0 }], draw: (q) => {
      bay(q); eaves3(q, LG); veil(q, [C], [[14.35, 16.5, 0.9]], 1); for (const s of [-1, 1]) { q.limb(T, [C + s * 0.45, 14.35, 0.1], [C + s * 0.45, 16.9, 0.1], 0.075, 0.06, 7); q.box(T, C + s * 0.45 - 0.1, C + s * 0.45 + 0.1, 16.62, 16.9, 0, 0.2, true); } jamb(q, T, C, 1.25, 14.35, 16.5, 0.2, 0.1); q.box(T, C - 1.5, C + 1.5, 16.76, 17.12, 0, 0.09); steps(q, T, C - 1.66, C + 1.66, 17.12, [[0.1, 0.26], [0.12, 0.42]]); hoodOn(q, T, P, C, 17.3, 0.92, 'b', { out: 0.42, rise: 0.36, drop: 0 }); shell(q, T, C, 17.72, 0.24, 0.42, 0.36, 0.1);
      jamb(q, T, C, 1.15, 18.62, 20.32, 0.18, 0.09); for (const v of [-0.8, -0.27, 0.27, 0.8]) field(q, T, C + v - 0.1, C + v + 0.1, 20.58, 20.72, 0.08, 0.04); q.box(T, C - 1.55, C + 1.55, 18.42, 18.6, 0, 0.42, true); for (const x of [-1.25, -0.45, 0.45, 1.25]) bracket(q, T, C + x, 18.02, 18.42, 0, 0.34, 0.2); grate(q, C - 1.5, C + 1.5, 18.6, 0.34, 0.38);
      // posts of rough stone beside the gate, carved panels over the arch
      for (const s of [-1, 1]) { const v = C + s * 1.66; q.box(T, v - 0.24, v + 0.24, -0.6, 4.75, 0, 0.1); q.box(R, v - 0.32, v + 0.32, -0.6, 1.62, 0, 0.16); q.box(R, v - 0.36, v + 0.36, 1.62, 1.76, 0, 0.24, true); field(q, T, v - 0.22, v + 0.22, 0.6, 1.5, 0.18, 0.05); for (let k = 0; k < 4; k++) q.box(R, v - 0.32, v + 0.32, 2.0 + k * 0.66, 2.38 + k * 0.66, 0, 0.18); q.box(T, v - 0.34, v + 0.34, 4.6, 4.76, 0, 0.24, true); q.box('#c7d0d3', v - 0.17, v + 0.17, 0.85, 1.3, 0.18, 0.2); q.prism(T, s < 0 ? [[C - 1.25, 3.62], [C - 0.75, 3.86], [C - 0.66, 4.46], [C - 1.25, 4.46]] : [[C + 0.75, 3.86], [C + 1.25, 3.62], [C + 1.25, 4.46], [C + 0.66, 4.46]], 0, 0.1); }
      q.box(SIGN, C - 0.17, C + 0.17, 3.12, 3.42, -0.3, -0.26); letters(q, '#e6e6e4', '3', C, 3.28, 0.2, -0.26, 0.2, 0.008, true);
    } },
    { edges: [11], L: 0.41, x: [], holes: [] },
    { edges: [12], L: L12, x: XR, holes: [...XR.map(lit), cellar(XR[0]), cellar(XR[1]), trap(XR[2], 'sash#33383a')], draw: (q) => { for (const x of XR) axis3(q, x); for (const x of [3.7, 6.8]) panel(q, x, 0.5); panel(q, L12 - 0.52, 0.56, true); panel(q, 0.58, 0.5); veil(q, XR, V3s, 5); eaves3(q, L12); raised(q, L12, XR, [2]); pipe(q, L12 - 0.1, 20.7, 'metal#cbbfb7'); awning(q, { m: 'cloth#d8d2c6', d: 2.2, drop: 0.5, valance: 0.24 }, 0.3, 7.0, 2.42, 0.12); for (const x of [0.5, 3.65, 6.8]) q.box('#6d4a35', x - 0.05, x + 0.05, -0.6, 1.9, 2.2, 2.3); } },
  ],
  rows: plainRow([[5.2, 9.82, 6.44, 8.62], [9.82, 14.1, 10.66, 12.76], [14.1, 18.1, 14.62, 16.5], [18.1, TOP3, 18.62, 20.32]], { w: 1.2, frame: 0, sill: false, sash: [2, 2], face: 'joints', course: 0.4, len: 9, deep: 0.03 }, [{ w: 1.24 }, { w: 1.22 }, { w: 1.18 }, { w: 1.16, face: 'plain' }]),
  members: [{ is: 'belt', y: [2.0, 2.3], d: 0.14 }, { is: 'cornice', y: [5.2, 5.6], d: 0.3, under: 'none' }, { is: 'belt', y: [6.34, 6.44], d: 0.08 }, { is: 'cornice', y: [9.62, 9.84], d: 0.2, under: 'none' }, { is: 'belt', y: [10.54, 10.66], d: 0.1 }, { is: 'cornice', y: [18.28, 18.5], d: 0.2, under: 'none' }],
});

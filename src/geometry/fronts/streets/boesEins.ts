import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { peak, veil } from './opernPieces';
import { field, IRON, railing, steps } from './ringPieces';
import { grate, hoodOn } from './schillerPieces';
import { slimPil } from './towerPieces';
import { house, pipe } from './viertelKit';

/** Kärntner Straße 59 and Bösendorferstraße 1: two houses with one front, pale plaster and darker grey trim, iron balconies between fluted pilasters at both ends, a row of small scrolls under the first floor, scrolls in threes under the eaves. After photographs of 2012 and street pictures of 2024, see photos.md. */

const W: Mat = '#cdcac5', S: Mat = '#aaa59f', C: Mat = '#c6c2bc', F: Mat = 'sash#e6e4df', D: Mat = 'sash#22262a', SLATE: Mat = '#8f969e', JOINT: Mat = '#7b828a', TOP = 24.5;
const V: Array<[number, number]> = [[6.02, 8.05], [9.35, 11.95], [13.62, 16.05], [17.52, 19.75], [21.05, 22.9]];
const L0 = 23.29, L1 = 0.85, L2 = 21.35, L3 = 16.04, X0 = [1.65, ...Array.from({ length: 7 }, (_, k) => 4.15 + k * 2.5), 21.65], X2 = [3.05, ...Array.from({ length: 6 }, (_, k) => 7.25 + k * 2.5)], X3 = Array.from({ length: 6 }, (_, k) => 1.65 + k * 2.55), RIS = 5.75, EPS = 0.03;
type Ends = { a?: number; b?: number };
/** line of a side with a short piece of its neighbours, so that every moulding closes on the corner; a and b are the turns in degrees */
const line = (L: number, { a, b }: Ends): Pt2[] => { const r = Math.PI / 180, p: Pt2[] = []; if (a) p.push([-Math.cos(a * r) * EPS, -Math.sin(a * r) * EPS]); p.push([0, 0], [L, 0]); if (b) p.push([L + Math.cos(b * r) * EPS, -Math.sin(b * r) * EPS]); return p; };
/** all ledges of a side and the eaves; `row` is the stretch with small scrolls under the first floor */
const ledges = (q: Part, L: number, e: Ends, row: Array<[number, number]>, jogs: number[] = []): void => {
  const P = line(L, e), run = (l: Pt2[], m: Mat = S): void => q.run(P, l, m);
  run([[0, 5.38], [0.06, 5.4], [0.1, 5.5], [0.24, 5.58], [0.24, 5.68], [0, 5.74]]); run([[0, 5.88], [0.09, 5.9], [0.09, 5.98], [0, 6.0]]);
  run([[0, 8.78], [0.14, 8.82], [0.3, 8.9], [0.3, 9.0], [0, 9.06]]); run([[0, 9.2], [0.06, 9.22], [0.06, 9.3], [0, 9.32]]);
  for (const y of [12.72, 16.72, 20.42]) { run([[0, y], [0.08, y + 0.02], [0.08, y + 0.08], [0.02, y + 0.1]]); run([[0, y + 0.3], [0.08, y + 0.32], [0.22, y + 0.44], [0.22, y + 0.53], [0, y + 0.58]]); }
  for (const x of jogs) for (const y of [12.72, 16.72, 20.42]) { q.box(S, x - 0.27, x + 0.27, y - 0.02, y + 0.12, 0, 0.24, true); q.box(S, x - 0.25, x + 0.25, y + 0.12, y + 0.36, 0, 0.16); q.box(S, x - 0.32, x + 0.32, y + 0.36, y + 0.56, 0, 0.38, true); }
  run([[0, 23.08], [0.07, 23.1], [0.07, 23.2], [0, 23.22]]); run([[0, 23.86], [0.52, 23.88], [0.55, 24.06], [0.66, 24.14], [0.78, 24.36], [0.78, 24.44], [0, TOP]]); run([[0.79, 24.44], [0.8, 24.47], [0, TOP + 0.05]], 'metal#7f8480');
  for (const [a, b] of row) { q.box(S, a, b, 8.3, 8.38, 0, 0.1, true); q.box(S, a, b, 8.7, 8.84, 0, 0.42, true); const n = Math.round((b - a) / 0.42), u = (b - a) / n; q.box(S, a, b, 8.84, 9.02, 0, 0.5, true); q.detail(0.1, () => { for (let k = 0; k < n; k++) { const x = a + (k + 0.5) * u; q.box(S, x - 0.08, x + 0.08, 8.52, 8.7, 0, 0.36); q.limb(S, [x - 0.085, 8.5, 0.3], [x + 0.085, 8.5, 0.3], 0.075, 0.075, 6); } }); }
};
/** scrolls in threes and teeth between them under the eaves */
const threes = (q: Part, at: number[], x0: number, x1: number): void => { for (const x of at) for (const d of [-0.36, 0, 0.36]) if (x + d > x0 + 0.1 && x + d < x1 - 0.1) bracket(q, S, x + d, 23.3, 23.86, 0, 0.52, 0.17); q.detail(0.1, () => q.dentils(S, x0 + 0.02, x1 - 0.02, 23.7, 23.84, 0, 0.12, 0.15)); };
const rim = (q: Part, x: number, h: number, lo: number, hi: number, w = 0.2): void => { for (const s of [-1, 1]) { const a = x + s * (h + w / 2); q.box(S, a - w / 2, a + w / 2, lo, hi, 0, 0.08); q.box(S, x + s * (h + w) - 0.03, x + s * (h + w) + 0.03, lo, hi + w, 0, 0.12); } q.box(S, x - h - w, x + h + w, hi, hi + w, 0, 0.08); };
const stone = (q: Part, x: number, y: number, z = 0.08): void => q.prism(S, [[x - 0.1, y], [x + 0.1, y], [x + 0.15, y + 0.34], [x - 0.15, y + 0.34]], 0, z + 0.08);
/** window of the low floor over the shops */
const low = (q: Part, x: number, bars: boolean): void => { rim(q, x, 0.5, 6.02, 8.05); q.box(S, x - 0.78, x + 0.78, 8.22, 8.31, 0, 0.17, true); if (bars) grate(q, x - 0.5, x + 0.5, 6.02, 0.5, 0.03); };
/** third floor: keystone and shelf; fourth: broad surround */
const high = (q: Part, x: number, bars: boolean): void => { rim(q, x, 0.5, 17.52, 19.75); q.box(C, x - 0.68, x + 0.68, 19.95, 20.14, 0, 0.06); stone(q, x, 19.8); q.box(S, x - 0.74, x + 0.74, 20.14, 20.22, 0, 0.18, true); q.box(S, x - 0.82, x + 0.82, 20.22, 20.33, 0, 0.3, true); rim(q, x, 0.49, 21.05, 22.9, 0.17); q.box(S, x - 0.84, x - 0.72, 21.0, 23.08, 0, 0.06); q.box(S, x + 0.72, x + 0.84, 21.0, 23.08, 0, 0.06); if (bars) { grate(q, x - 0.5, x + 0.5, 17.52, 0.72, 0.03); grate(q, x - 0.49, x + 0.49, 21.05, 0.6, 0.03); } };
/** the inner axes to the Kärntner Straße */
const axis = (q: Part, x: number, mid: boolean): void => {
  low(q, x, true); high(q, x, true);
  rim(q, x, 0.55, 9.35, 11.95); q.box(C, x - 0.75, x + 0.75, 12.15, 12.52, 0, 0.07); field(q, S, x - 0.66, x + 0.66, 12.19, 12.48, 0.09, 0.05); q.detail(0.1, () => { q.ball(S, [x, 12.34, 0.08], [0.14, 0.09, 0.05], 6); for (const s of [-1, 1]) q.ball(S, [x + s * 0.3, 12.34, 0.08], [0.14, 0.045, 0.03], 5); }); for (const s of [-1, 1]) bracket(q, S, x + s * 0.78, 12.08, 12.5, 0, 0.26, 0.13); q.box(S, x - 0.94, x + 0.94, 12.5, 12.66, 0, 0.36, true);
  if (mid) for (const s of [-1, 1]) q.box(S, x + s * 1.02 - 0.13, x + s * 1.02 + 0.13, 9.32, 12.6, 0, 0.1);
  rim(q, x, 0.53, 13.62, 16.05); grate(q, x - 0.53, x + 0.53, 13.62, 0.72, 0.03); q.box(C, x - 0.73, x + 0.73, 16.25, 16.5, 0, 0.06); for (const s of [-1, 1]) bracket(q, S, x + s * 0.84, 15.9, 16.5, 0, 0.3, 0.16); q.box(S, x - 0.98, x + 0.98, 16.5, 16.64, 0, 0.4, true); peak(q, S, x, 16.64, 0.55, 0.34); for (const s of [-1, 1]) q.detail(0.1, () => { q.limb(S, [x + s * 0.82, 16.7, 0.05], [x + s * 0.82, 16.7, 0.36], 0.07, 0.07, 6); q.limb(S, [x + s * 0.12, 16.78, 0.3], [x + s * 0.78, 16.7, 0.3], 0.035, 0.05, 5); });
};
/** end axis: three iron balconies one over the other between fluted pilasters, bow on the third floor */
const end = (q: Part, x: number): void => {
  low(q, x, true); for (const [y0, y1] of [[9.34, 12.7], [13.32, 16.7], [17.32, 19.96]] as Pt2[]) for (const s of [-1, 1]) slimPil(q, S, x + s * 1.02, 0.34, y0, y1, true, 0.12);
  for (const [lo, hi, h] of [[9.35, 11.95, 0.55], [13.62, 16.05, 0.53], [17.52, 19.5, 0.5]]) { rim(q, x, h, lo, hi, 0.13); if (lo < 17) { q.box(C, x - 0.68, x + 0.68, hi + 0.2, hi + 0.55, 0, 0.07); field(q, S, x - 0.6, x + 0.6, hi + 0.24, hi + 0.51, 0.09, 0.05); } else stone(q, x, hi + 0.02); }
  hoodOn(q, S, W, x, 19.98, 1.3, 'b', { out: 0.42, rise: 0.42, drop: 0 }); rim(q, x, 0.49, 21.05, 22.9, 0.17); grate(q, x - 0.49, x + 0.49, 21.05, 0.6, 0.03);
  for (const y of [9.22, 13.32, 17.32]) balcony(q, x - 1.12, x + 1.12, y, [x - 0.84, x + 0.84]);
};
const balcony = (q: Part, a: number, b: number, y: number, at: number[]): void => { for (const x of at) bracket(q, S, x, y - 0.95, y - 0.2, 0, 0.8, 0.24); steps(q, S, a - 0.04, b + 0.04, y - 0.2, [[0.1, 0.98], [0.12, 1.08]]); railing(q, IRON, a, b, y + 0.02, 1.08, 0.95, true); };
/** the quiet axes to the Bösendorferstraße */
const quiet = (q: Part, x: number): void => { low(q, x, false); for (const [i, h] of [[1, 0.52], [2, 0.52]]) { const [lo, hi] = V[i]; rim(q, x, h, lo, hi, 0.19); stone(q, x, hi + 0.02); q.box(S, x - h - 0.24, x + h + 0.24, lo - 0.09, lo, 0, 0.12, true); } high(q, x, false); q.box(S, x - 0.74, x + 0.74, 17.42, 17.52, 0, 0.12, true); };
const VEIL = V.map(([a, b]): [number, number, number] => [a, b, 0.98]);
/** grey ashlar of the ground floor */
const ashlar = (q: Part, a: number, b: number, holes: Hole[], y0 = 0.35, y1 = 4.35): void => q.detail(0.08, () => { for (let y = y0; y < y1 + 0.01; y += 0.5) { let x = a; for (const h of holes.filter((h) => h.x > a && h.x < b && y > h.lo - 0.1 && y < h.hi + 0.12)) { if (h.x - h.w / 2 - 0.1 > x) q.box(JOINT, x, h.x - h.w / 2 - 0.1, y - 0.014, y + 0.014, 0, 0.006); x = h.x + h.w / 2 + 0.1; } if (b > x) q.box(JOINT, x, b, y - 0.014, y + 0.014, 0, 0.006); } });
const pane = (x: number, w: number, lo: number, hi: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo, hi, as: 'shop', kind: 'art', m: D, ring: 0, cols: 2, wedge: 0, ...o });
const CREAM: Mat = '#d9d2c1', RED: Mat = '#b3282b', WINE: Mat = '#6d1f26', BRASS: Mat = 'sash#6a5532';
/** the gallery's sign: a disc and a half moon under it */
const moons = (q: Part, x: number, y: number, r: number, z: number): void => { const half: Pt2[] = [[x - r * 1.05, y], ...Array.from({ length: 13 }, (_, k): Pt2 => { const a = Math.PI * (0.5 + (k / 12) * 1.5); return [x - r * 1.05 + Math.cos(a) * r, y + Math.sin(a) * r]; })]; q.prism(RED, half, z, z + 0.02); q.prism(RED, Array.from({ length: 16 }, (_, k): Pt2 => [x + r * 1.05 + Math.cos((k / 16) * Math.PI * 2) * r, y + Math.sin((k / 16) * Math.PI * 2) * r]), z, z + 0.02); };
const H0: Hole[] = [pane(1.85, 2.7, 0.2, 3.9, { kind: 'cafe', cols: 3, rows: 2 }), pane(4.95, 3.1, -1, 3.9, { kind: 'cafe', as: 'glazed', cols: 4, rows: 2 }), pane(8.1, 2.3, -1, 3.9, { as: 'glazed', cols: 2, rows: 2 }), pane(13.55, 5.3, -1, 2.75, { kind: 'restaurant', m: 'sash#7a1f25', cols: 6 }), pane(18.75, 1.5, 0.55, 2.6, { m: BRASS, cols: 1 }), pane(21.35, 3.2, 0.55, 2.6, { m: BRASS, cols: 2 })];
const H2: Hole[] = [pane(2.4, 4.3, 0.55, 2.6, { m: BRASS, cols: 3 }), { x: 7.35, w: 0.75, lo: 0.1, hi: 2.55, as: 'door', m: '#6c6f72', ring: 0, wedge: 0, light: 'wood' }, pane(9.75, 2.5, 0.35, 2.95, { kind: 'beauty', cols: 2 }), pane(12.55, 1.55, -1, 3.3, { kind: 'hair', arch: true, cols: 1 }), pane(14.85, 1.55, 0.45, 3.3, { kind: 'hair', arch: true, cols: 1 }), pane(17.35, 1.7, 0.45, 2.95, { kind: 'cafe', cols: 2 }), pane(19.75, 1.35, -1, 2.95, { kind: 'cafe', as: 'glazed', cols: 1 })];
/** flat sign that stands out from the wall */
const wing = (q: Part, x: number, y0: number, y1: number, out: number, m: Mat, draw: (p: Part, l: number) => void): void => { q.box(m, x - 0.06, x + 0.06, y0, y1, 0.18, 0.18 + out, true); for (const y of [y0 + 0.12, y1 - 0.12]) q.limb(IRON, [x, y, 0], [x, y, 0.2], 0.02, 0.02, 5); q.on([x - 0.065, 0.18], [x - 0.065, 0.18 + out], draw); q.on([x + 0.065, 0.18 + out], [x + 0.065, 0.18], draw); };
const rows = plainRow([[5.7, 9.0, ...V[0]], [9.0, 13.2, ...V[1]], [13.2, 17.2, ...V[2]], [17.2, 20.9, ...V[3]], [20.9, TOP, ...V[4]]], { w: 1.0, frame: 0, sill: false, sash: [2, 3] }, [{}, { w: 1.1 }, { w: 1.06 }, { w: 1.0 }, { w: 0.98 }]);
const both = { top: TOP, foot: 5.7, wall: W, trim: S, rough: W, sashes: F, rows, members: [] };
export const Kaernt59 = house({
  ...both, key: 'kaernt59', house: 'context-170', photos: ['commons:Bösendorferstraße 02.JPG', 'commons:Bösendorferstraße 03.JPG', 'kartaview:2078823881', 'kartaview:2078825529'], base: C, ground: { foot: [0.35, 0.05, '#8f8b86'] },
  sides: [
    { edges: [0], L: L0, x: X0, holes: H0, draw: (q, L) => {
      ledges(q, L, { b: 45 }, [[0, L - 0.02]]); threes(q, X0.slice(1).map((x, i) => (x + X0[i]) / 2).concat([0.4, L - 0.42]), 0, L); for (const [i, x] of X0.entries()) if (i === 0 || i === 8) end(q, x); else axis(q, x, i > 2 && i < 6); veil(q, X0, VEIL, 4);
      balcony(q, X0[3] - 1.15, X0[5] + 1.15, 9.22, [X0[3] - 0.85, X0[3] + 1.25, X0[5] - 1.25, X0[5] + 0.85]);
      // rail along the edge of the roof
      for (let x = 5; x < 16.6; x += 1.9) q.limb('metal#8d9294', [x, TOP, -0.35], [x, TOP + 0.95, -0.35], 0.02, 0.02, 5); for (const y of [0.5, 0.95]) q.limb('metal#8d9294', [5, TOP + y, -0.35], [16.4, TOP + y, -0.35], 0.02, 0.02, 5);
      // front of glass with the ice cream shop and the passage
      q.box('metal#3a4143', 0.35, 9.35, 3.9, 4.05, 0, 0.1, true); for (const x of [0.42, 3.28, 6.68, 9.3]) q.box('metal#3a4143', x - 0.06, x + 0.06, -0.6, 3.9, 0, 0.08); wing(q, 6.7, 4.05, 4.95, 1.5, '#e8e7e2', (p, l) => { letters(p, '#8b8f3f', 'VANELLA', l / 2 + 0.12, 4.66, 0.27, 0, 1.0, 0.008, false); letters(p, '#8b8f3f', 'GELATO', l / 2 + 0.12, 4.28, 0.24, 0, 0.8, 0.008, false); p.box('#b9bf4a', 0.06, l - 0.06, 4.45, 4.48, 0, 0.006); p.box('#c2607a', 0.12, 0.26, 4.6, 4.78, 0, 0.008); });
      // the café: grey frame, wine-red field and the red sign with cream letters
      q.box('#a5a9ab', 9.75, 17.3, 2.85, 4.4, 0, 0.12, true); for (const x of [10.1, 16.85]) { q.box('#a5a9ab', x - 0.42, x + 0.42, -0.6, 2.85, 0, 0.12); q.box('#1d1f20', x - 0.27, x + 0.27, 0.5, 2.6, 0.12, 0.13); } q.box(WINE, 10.05, 17.0, 3.12, 4.15, 0.12, 0.14); q.box('#a5a9ab', 9.7, 17.35, 4.4, 4.52, 0, 0.24, true); q.box('#a5a9ab', 9.7, 17.35, 2.78, 2.9, 0, 0.2, true);
      q.box('#c9282c', 10.75, 13.85, 3.3, 4.15, 0.14, 0.32, true); q.arc('#c9282c', 11.75, 4.1, 0, 0.62, 0.14, 0.3, 0, Math.PI, 14); letters(q, '#ece2c4', 'BISTRO', 12.35, 3.72, 0.62, 0.32, 2.8, 0.05, true); letters(q, '#ece2c4', 'Café', 12.0, 4.36, 0.4, 0.32, 1.1, 0.04, true); q.box('#dcd3b4', 10.25, 10.72, 3.48, 3.98, 0.14, 0.3, true); letters(q, '#3a2a22', '59', 10.48, 3.73, 0.28, 0.3, 0.4, 0.01, true);
      awning(q, { m: '#d8cbb0', d: 1.5, drop: 0.45, valance: 0.18 }, 9.9, 17.1, 2.78, 0.2);
      // the gallery goes round the corner
      q.box(CREAM, 17.55, L + 0.02, 2.82, 4.2, 0, 0.2, true); moons(q, 18.9, 3.5, 0.34, 0.2); for (const [i, s] of ['Galerie bei', 'der Oper.'].entries()) letters(q, '#4a4742', s, 21.15, 3.72 - i * 0.42, 0.32, 0.2, i ? 1.5 : 1.7, 0.006, false); awning(q, { m: '#96202a', d: 1.15, drop: 0.4, valance: 0.16 }, 17.6, L - 0.1, 2.82, 0.12);
    } },
    { edges: [1], L: L1, x: [], holes: [pane(L1 / 2, 0.5, 0.75, 2.5, { m: BRASS, cols: 1 })], draw: (q, L) => { ledges(q, L, { a: 45, b: 46 }, [[0, L]]); q.dentils(S, 0.02, L - 0.02, 23.7, 23.84, 0, 0.12, 0.15); q.box(CREAM, 0, L, 2.82, 4.2, 0, 0.2, true); moons(q, L / 2, 3.5, 0.17, 0.2); } },
    { edges: [2], L: L2, x: X2, holes: H2, draw: (q, L) => {
      const pil = [0.55, RIS - 0.3]; ledges(q, L, { a: 46 }, [[0.02, RIS]], pil); threes(q, [1.0, 5.0], 0, RIS); veil(q, X2, VEIL, 7);
      // the piece on the corner: one window between tall pilasters
      const c = X2[0]; for (const [y0, y1] of [[9.34, 12.7], [13.32, 16.7], [17.32, 20.4]] as Pt2[]) for (const x of pil) slimPil(q, S, x, 0.36, y0, y1, true, 0.12); q.box(S, RIS - 0.08, RIS + 0.02, 5.74, 8.3, 0, 0.06); q.box(S, 0.3, RIS - 0.1, 7.55, 7.62, 0, 0.04); low(q, c, true); rim(q, c, 0.55, 9.35, 11.95); q.box(C, c - 0.75, c + 0.75, 12.15, 12.5, 0, 0.07); field(q, S, c - 0.66, c + 0.66, 12.19, 12.48, 0.09, 0.05); for (const s of [-1, 1]) bracket(q, S, c + s * 0.8, 12.08, 12.5, 0, 0.26, 0.13); q.box(S, c - 0.96, c + 0.96, 12.5, 12.68, 0, 0.34, true); rim(q, c, 0.53, 13.62, 16.05, 0.24); grate(q, c - 0.53, c + 0.53, 13.62, 0.72, 0.03); rim(q, c, 0.5, 17.52, 19.75, 0.22); grate(q, c - 0.5, c + 0.5, 17.52, 0.72, 0.03); rim(q, c, 0.49, 21.05, 22.9, 0.17); grate(q, c - 0.49, c + 0.49, 21.05, 0.6, 0.03);
      for (const x of X2.slice(1)) quiet(q, x);
      q.box(CREAM, -0.02, 4.75, 2.82, 4.2, 0, 0.2, true); moons(q, 1.3, 3.5, 0.34, 0.2); for (const [i, s] of ['Galerie bei', 'der Oper.'].entries()) letters(q, '#4a4742', s, 3.45, 3.72 - i * 0.42, 0.32, 0.2, i ? 1.5 : 1.7, 0.006, false); awning(q, { m: '#96202a', d: 1.15, drop: 0.4, valance: 0.16 }, 0.1, 4.65, 2.82, 0.12);
      q.box('#26304f', 5.0, 5.75, 3.9, 4.2, 0, 0.025); letters(q, '#e6e6e4', 'Bösendorferstraße', 5.375, 4.05, 0.09, 0.025, 0.68, 0.005, false); q.box('#4b4e50', 7.0, 7.7, 2.75, 4.0, 0, 0.05);
      // shops in grey: green board, two arches of the hairdresser, café
      q.box('#2f5b41', 8.4, 11.1, 3.05, 4.3, 0, 0.1, true); letters(q, '#dfe6de', 'GLAMWALK', 9.75, 3.7, 0.4, 0.1, 2.3, 0.01, false); wing(q, 8.3, 3.2, 5.1, 0.5, '#d9dadb', (p, l) => [...'GLAMWALK'].forEach((s, k) => letters(p, '#3a3c3e', s, l / 2, 4.98 - k * 0.225, 0.2, 0, 0.3, 0.006, false)));
      q.box('#c3c5c6', 11.3, 16.1, 3.42, 4.45, 0, 0.04); letters(q, '#2f3133', 'Friseur', 12.75, 4.02, 0.55, 0.04, 2.0, 0.04, true); letters(q, '#2f3133', 'DAMEN – HERREN', 14.95, 3.72, 0.19, 0.04, 2.0, 0.02, false); for (const x of [12.55, 14.85]) q.arc('#c3c5c6', x, 2.525, 0.775, 0.9, 0, 0.05, 0, Math.PI, 14);
      q.box('#ded7c6', 18.75, 20.75, 3.15, 3.75, 0, 0.08, true); letters(q, '#7a3a33', 'Cha Cha', 19.75, 3.45, 0.36, 0.08, 1.6, 0.01, true); q.box(SLATE, 16.3, L, 4.6, 4.7, 0, 0.05); pipe(q, 6.05, 23.4, 'metal#b5b1aa');
    } },
  ],
});
const H3: Hole[] = [{ x: 2.2, w: 1.75, lo: -1, hi: 3.75, arch: true, as: 'door', m: 'sash#39302a', light: 'wood', ring: 0, deep: 0.5, wedge: 0 }, ...[5.1, 7.6, 10.1, 12.4, 14.6].map((x): Hole => ({ x, w: 1.0, lo: 0.95, hi: 3.25, as: 'sash', m: 'sash#4a4d50', ring: 0, cols: 2, rows: 3, wedge: 0 }))];
export const Boes1 = house({
  ...both, key: 'boes1', house: 'context-180', photos: ['commons:Bösendorferstraße 02.JPG', 'commons:Bösendorferstraße 03.JPG', 'commons:Bösendorferstraße 05.JPG'], rough: SLATE, base: '#7f868d', ground: { foot: [0.5, 0.05, '#777d83'] },
  sides: [{ edges: [3], L: L3, x: X3, holes: H3, draw: (q, L) => {
    ledges(q, L, {}, []); q.box(S, 0, L, 24.3, 24.98, -0.7, 0.05); q.box(W, 0, L, 4.72, 5.38, 0, 0.012); q.box(SLATE, 0, L, 4.6, 4.72, 0, 0.06, true); for (const x of X3) quiet(q, x); veil(q, X3, VEIL, 3); ashlar(q, 0.02, L - 0.02, H3);
    for (const s of [-1, 1]) { q.box(SLATE, 2.2 + s * 1.1 - 0.2, 2.2 + s * 1.1 + 0.2, -0.6, 3.9, 0, 0.14, true); q.box(SLATE, 2.2 + s * 1.1 - 0.24, 2.2 + s * 1.1 + 0.24, 2.78, 2.9, 0, 0.19, true); } q.arc(SLATE, 2.2, 2.875, 0.875, 1.02, 0, 0.12, 0, Math.PI, 16); q.box(SLATE, 0.8, 3.6, 3.95, 4.1, 0, 0.18, true); q.box(SLATE, 0.72, 3.68, 4.1, 4.24, 0, 0.28, true); stone(q, 2.2, 3.72, 0.1);
    for (const h of H3.slice(1)) { for (const s of [-1, 1]) q.box(SLATE, h.x + s * 0.56 - 0.06, h.x + s * 0.56 + 0.06, 0.95, 3.37, 0, 0.05); q.box(SLATE, h.x - 0.62, h.x + 0.62, 3.25, 3.37, 0, 0.05); q.box(SLATE, h.x - 0.68, h.x + 0.68, 0.83, 0.95, 0, 0.13, true); } q.box('#26304f', 3.75, 4.1, 3.0, 3.25, 0, 0.03); letters(q, '#e6e6e4', '1', 3.925, 3.12, 0.17, 0.03, 0.2, 0.008, true); for (let k = 0; k < 3; k++) q.box(k === 1 ? '#9a8a5c' : '#c9c7c2', 3.75, 4.15, 1.5 + k * 0.36, 1.78 + k * 0.36, 0, 0.02); pipe(q, L - 0.3, 23.4, 'metal#b5b1aa');
  } }],
});

import type { Mat, Part } from '../../heroes/iconicKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import { letters, type Hole } from './herrengassePieces';
import { rails } from './kaerntnerPieces';
import { plainRow } from './krugerPieces';
import { frieze, veil } from './opernPieces';
import { blocks, corbels, field, IRON, steps } from './ringPieces';
import { grate, hoodOn, jamb, sillOn } from './schillerPieces';
import { slimPil } from './towerPieces';
import { even, house, pipe, type Side } from './viertelKit';

/** Friedrichstraße 2, Kärntner Straße 46: pale cream, two white bays on the cut corners under a stone balustrade. After photographs of Commons and, for its new paint, street pictures of 2024; see photos.md. */

const W: Mat = '#d6cfb9', S: Mat = '#d9d9d5', G: Mat = '#cfccc3', B: Mat = '#d3d1ca', F: Mat = 'sash#e6e6e3', RED: Mat = 'cloth#8a3f4c', STEEL: Mat = 'metal#9aa0a3', TOP = 22.9;
const V: Array<[number, number, number]> = [[6.18, 8.52, 1.16], [10.44, 12.74, 1.14], [14.55, 16.6, 1.12], [18.38, 20.26, 1.1]];
/** window of the four floors; `h` is half its width */
const windows = (q: Part, x: number, h: number, i: number): void => {
  const p = h + 0.2;
  // main floor: pilasters with a leaf in the middle, frieze, gable; ornament under the sill
  for (const s of [-1, 1]) { slimPil(q, S, x + s * p, 0.26, 6.18, 8.72, true, 0.1); q.box(S, x + s * (h + 0.04) - 0.05, x + s * (h + 0.04) + 0.05, 6.18, 8.58, 0, 0.05); q.box(S, x + s * p - 0.17, x + s * p + 0.17, 5.3, 6.0, 0, 0.09); rosette(q, S, x + s * p, 5.65, 0.09, 0.11); } q.box(S, x - h, x + h, 8.5, 8.66, 0, 0.06); field(q, S, x - h - 0.02, x + h + 0.02, 5.34, 5.98, 0.07, 0.05); frieze(q, S, x - h + 0.06, x + h - 0.06, 5.66, 0.4, 0.03);
  q.box(S, x - p - 0.13, x + p + 0.13, 8.72, 9.12, 0, 0.08); frieze(q, S, x - p, x + p, 8.92, 0.26, 0.09); hoodOn(q, S, W, x, 9.14, p + 0.24, 'g', { out: 0.32, rise: 0.34, drop: 0 });
  // second floor: heads on short pilasters carry the straight hood, the sill lies on blocks
  sillOn(q, S, x, p + 0.18, 10.44, 0.24, true); for (const s of [-1, 1]) { q.box(S, x + s * p - 0.12, x + s * p + 0.12, 10.44, 13.0, 0, 0.07); q.detail(0.08, () => mask(q, S, x + s * p, 12.62, 0.09, 0.32)); q.box(S, x + s * p - 0.15, x + s * p + 0.15, 12.88, 13.0, 0, 0.16, true); q.box(S, x + s * (h + 0.03) - 0.04, x + s * (h + 0.03) + 0.04, 10.44, 12.82, 0, 0.04); } q.box(S, x - h, x + h, 12.74, 12.86, 0, 0.05); q.box(S, x - p - 0.1, x + p + 0.1, 13.0, 13.26, 0, 0.09); q.detail(0.08, () => { for (let k = -2; k <= 2; k++) rosette(q, S, x + k * h * 0.44, 13.13, 0.1, 0.07); }); steps(q, S, x - p - 0.2, x + p + 0.2, 13.26, [[0.09, 0.26], [0.09, 0.36]]);
  jamb(q, S, x, h - 0.02, 14.55, 16.6, 0.17, 0.08); q.box(S, x - h - 0.1, x + h + 0.1, 16.82, 17.08, 0, 0.06); frieze(q, S, x - h, x + h, 16.95, 0.18, 0.06); steps(q, S, x - h - 0.32, x + h + 0.32, 17.1, [[0.08, 0.22], [0.09, 0.32]]);
  jamb(q, S, x, h - 0.03, 18.38, 20.26, 0.15, 0.07); q.box(S, x - h - 0.26, x + h + 0.26, 18.24, 18.38, 0, 0.18, true);
};
/** ornament with round vents, scrolls and teeth under the eaves */
const eaves2 = (q: Part, L: number, xs: number[]): void => {
  q.box(S, 0, L, 20.95, 21.07, 0, 0.09, true); q.box(S, 0, L, 21.07, 21.72, 0, 0.03); const a = [0.1, ...xs.flatMap((x) => [x - 0.32, x + 0.32]), L - 0.1]; for (let i = 0; i < a.length; i += 2) if (a[i + 1] - a[i] > 0.4) frieze(q, S, a[i], a[i + 1], 21.4, 0.44, 0.03, 0.56); for (const x of xs) { q.arc(S, x, 21.4, 0.17, 0.28, 0.03, 0.1, 0, Math.PI * 2, 12); q.arc('#3a3b3c', x, 21.4, 0, 0.17, 0.03, 0.035, 0, Math.PI * 2, 10); }
  q.box(S, 0, L, 21.72, 21.82, 0, 0.12, true); blocks(q, S, 0, L, 21.82, 21.94, 0.18, 0.25); corbels(q, S, 0.12, L - 0.12, 21.94, 22.32, 0.64, 0.47, 0.2);
};
/** balustrade on the corner of the roof */
const parapet = (q: Part, x0: number, x1: number, n: number): void => { const w = (x1 - x0) / n; for (let k = 0; k <= n; k++) { const x = x0 + k * w; q.box(S, x - 0.21, x + 0.21, TOP, TOP + 1.25, 0.02, 0.44, true); q.box(S, x - 0.27, x + 0.27, TOP + 1.25, TOP + 1.38, -0.03, 0.5, true); if (k) rails(q, S, x - w + 0.21, x - 0.21, TOP + 0.05, 1.12, 0.23, 0.42, 0.28); } };
const shade = (q: Part, x: number, w: number, y = 4.05): void => awning(q, { m: RED, d: 0.95, drop: 0.85, valance: 0.24, cheeks: true }, x - w / 2, x + w / 2, y, 0.05);
const pane = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.42, hi: 3.55, as: 'shop', kind: 'gift', m: 'sash#26282a', ring: 0, cols: 1, wedge: 0, ...o });
const BAY = 1.32, OUT = 0.8;
const bayOf = (q: Part, L: number): void => {
  const c = L / 2; for (const s of [-1, 1]) { const a = c + s * 1.05; q.quad(B, [a - 0.2, 4.0, 0.03], [a + 0.2, 4.0, 0.03], [a + 0.2, 4.55, OUT], [a - 0.2, 4.55, OUT]); q.box(B, a - 0.2, a + 0.2, 4.55, 4.98, 0, OUT, true); for (const t of [-1, 1]) t > 0 ? q.tri(B, [a + 0.2, 4.0, 0], [a + 0.2, 4.55, 0], [a + 0.2, 4.55, OUT]) : q.tri(B, [a - 0.2, 4.0, 0], [a - 0.2, 4.55, OUT], [a - 0.2, 4.55, 0]); }
  const ring = (y: number, l: Array<[number, number]>): number => steps(q, S, c - BAY - 0.1, c + BAY + 0.1, y, l), fl = V.slice(0, 3); ring(4.92, [[0.14, OUT + 0.1], [0.14, OUT + 0.2]]);
  for (const s of [-1, 1]) q.on(s < 0 ? [c - BAY, 0] : [c + BAY, OUT], s < 0 ? [c - BAY, OUT] : [c + BAY, 0], (p, l) => { const wins = fl.map(([lo, hi]) => ({ x: l / 2 + (s < 0 ? -0.06 : 0.06), w: 0.34, lo, hi })); p.wall(S, 0, l, 5.2, 17.5, wins, 0, 0.1); for (const w of wins) p.casement(w, -0.09, F, 1, 2); });
  q.on([c - BAY, OUT], [c + BAY, OUT], (p, l) => {
    const m = l / 2, wins = fl.flatMap(([lo, hi]) => [-1, 1].map((s) => ({ x: m + s * 0.51, w: 0.86, lo, hi }))); p.wall(S, 0, l, 5.2, 17.5, wins, 0, 0.15); for (const w of wins) p.casement(w, -0.14, F, 2, 2);
    for (const [i, [lo, hi]] of fl.entries()) {
      for (const s of [-1, 1]) { const x = m + s * 1.16; p.box(S, x - 0.13, x + 0.13, lo, hi + 0.16, 0, 0.07); if (i === 0) for (const y of [lo + 0.35, (lo + hi) / 2 + 0.2]) rosette(p, S, x, y, 0.11, 0.09); if (i === 1) p.detail(0.08, () => mask(p, S, x, hi - 0.05, 0.08, 0.34)); p.box(S, x - 0.16, x + 0.16, lo - 0.72, lo - 0.14, 0, 0.09); }
      // rounded upper corners of the double window, a slim post with ornament
      for (const s of [-1, 1]) p.prism(S, [[m + s * 0.94, hi], [m + s * 0.94, hi - 0.2], [m + s * 0.88, hi - 0.06], [m + s * 0.74, hi]], -0.1, 0.02); p.detail(0.08, () => p.ball(S, [m, hi - 0.1, 0.02], [0.05, 0.14, 0.04], 5));
      p.box(S, -0.05, l + 0.05, lo - 0.13, lo, 0, 0.16, true); p.box(S, m - 0.94, m + 0.94, lo - 0.7, lo - 0.16, 0, 0.03); frieze(p, S, m - 0.92, m + 0.92, lo - 0.43, 0.32, 0.03); p.box(S, -0.02, l + 0.02, hi + 0.16, hi + 0.24, 0, 0.1, true); frieze(p, S, m - 1.1, m + 1.1, hi + 0.42, 0.28, 0.02);
    }
  });
  ring(9.16, [[0.1, OUT + 0.1], [0.12, OUT + 0.22]]); ring(13.36, [[0.1, OUT + 0.1], [0.12, OUT + 0.22]]); ring(17.24, [[0.1, OUT + 0.1], [0.14, OUT + 0.24]]); q.box(S, c - BAY - 0.05, c + BAY + 0.05, 17.48, 17.62, 0, OUT + 0.12, true);
  for (const s of [-1, 1]) q.box(S, c + s * (BAY - 0.1) - 0.13, c + s * (BAY - 0.1) + 0.13, 17.62, 18.72, OUT - 0.22, OUT + 0.06, true); grate(q, c - BAY + 0.24, c + BAY - 0.24, 17.66, 0.92, OUT - 0.06, IRON); for (const s of [0, 1]) q.on(s ? [c + BAY - 0.06, OUT - 0.2] : [c - BAY + 0.06, 0], s ? [c + BAY - 0.06, 0] : [c - BAY + 0.06, OUT - 0.2], (p, l) => grate(p, 0, l, 17.66, 0.92, 0, IRON));
  jamb(q, S, c, 0.62, 17.7, 20.26, 0.16, 0.08);
};
const L7 = 30.14, L9 = 6.75, L11 = 15.2, X7 = even(1.65, 26.05, 10), X11 = even(1.95, 12.95, 5);
const chamfer = (edge: number, L: number): Side => ({ edges: [edge], L, x: [L / 2], rows: { 1: { bays: { 0: null } }, 2: { bays: { 0: null } }, 3: { bays: { 0: null } }, 4: { bays: { 0: { w: 1.24, lo: 17.7, sash: [2, 3] } } } }, holes: [pane(L / 2, 1.95)], draw: (q) => { bayOf(q, L); eaves2(q, L, [L / 2]); parapet(q, 0.1, L - 0.1, 1); shade(q, L / 2, 2.3); } });
const DBL = { w: 2.12, parts: 2, post: 0.2, sash: undefined };
const lattice = (x: number, w: number, door = false): Hole => ({ x, w, lo: door ? -1 : 0.85, hi: 3.6, as: door ? 'glazed' : 'shop', kind: 'restaurant', m: 'sash#d9d5c8', ring: 0, cols: 4, rows: 5, wedge: 0 }), viet = (x: number, w: number, door = false): Hole => ({ x, w, lo: door ? -1 : 0.3, hi: 4.0, as: door ? 'glazed' : 'shop', kind: 'restaurant', m: 'sash#a8262b', ring: 0, cols: 2, rows: 3, wedge: 0 });
export const Frie2 = house({
  key: 'frie2', house: 'context-86', photos: ['commons:Friedrichstraße 02.JPG', 'commons:Friedrichstraße 2.jpg', 'kartaview:2064654409', 'kartaview:2075306441'], top: TOP, foot: 5.16, wall: W, trim: S, rough: W, base: G, sashes: F, ground: { foot: [0.36, 0.05, '#6d6a68'] },
  sides: [
    { edges: [7], L: L7, x: X7, holes: [lattice(1.7, 1.7), lattice(4.4, 1.7), lattice(6.9, 1.4, true), lattice(9.3, 1.7), viet(12.3, 1.6), viet(14.85, 1.5, true), viet(17.6, 1.6), { x: X7[7], w: 2.5, lo: -1, hi: 4.35, rise: 0.45, as: 'door', m: 'sash#3a3532', light: 'glass', ring: 0, deep: 0.5 }, pane(X7[9], 1.65)], draw: (q, L) => {
      for (const [i, x] of X7.entries()) windows(q, x, 0.58, i); veil(q, X7, V, 3); eaves2(q, L, X7); parapet(q, L - 3.4, L - 0.1, 1); pipe(q, 28.2, 21, 'metal#d3cdb9');
      // guest-house: long beige cloth over windows with small panes
      awning(q, { m: 'cloth#c6b799', d: 2.3, drop: 1.1, valance: 0.22 }, 0.35, 10.5, 4.4, 0.05); letters(q, '#5a5046', 'KOME', 9.4, 4.74, 0.26, 0.05, 0.9, 0.03, false);
      // the red one beside it
      q.box('#b5937a', 10.95, 11.48, 0, 4.95, 0, 0.06); q.box('#b5937a', 13.12, 14.08, 0, 4.95, 0, 0.06); q.box('#b5937a', 15.62, 16.78, 0, 4.95, 0, 0.06); q.box('#b5937a', 18.42, 18.72, 0, 4.95, 0, 0.06); q.box('#d6cfbd', 10.95, 18.72, 4.32, 4.95, 0, 0.08); q.box('sash#a8262b', 10.95, 18.72, 4.02, 4.3, 0, 0.42, true); q.box('#d9d7d1', 12.9, 16.9, 4.36, 4.86, 0.08, 0.2, true); letters(q, '#8f2328', 'VIETTHAO', 14.9, 4.62, 0.28, 0.2, 2.1, 0.01, false); q.box('#a8262b', 13.05, 13.42, 4.42, 4.8, 0.2, 0.21); for (const x of [13.6, 16.2]) { q.box('#dcdad6', x - 0.33, x + 0.33, 0.6, 3.0, 0.06, 0.1); q.box('#a8262b', x - 0.17, x + 0.17, 2.4, 2.8, 0.1, 0.105); }
      // gate between pilasters with carved heads
      const c = X7[7]; for (const s of [-1, 1]) { const v = c + s * 1.56; q.box('#b7b1a2', v - 0.28, v + 0.28, -0.6, 4.95, 0, 0.18); q.box('#a49e90', v - 0.4, v + 0.4, -0.6, 0.95, 0, 0.32, true); field(q, '#b7b1a2', v - 0.2, v + 0.2, 1.1, 3.5, 0.21, 0.05); q.detail(0.1, () => mask(q, '#b7b1a2', v, 3.95, 0.24, 0.5)); q.box('#b7b1a2', v - 0.32, v + 0.32, 4.28, 4.38, 0, 0.3, true); rosette(q, '#b7b1a2', v, 4.66, 0.2, 0.2); } q.box('#c3bdae', c - 1.28, c + 1.28, 4.62, 4.95, 0, 0.12); q.box('#26282d', c + 0.9, c + 1.12, 4.7, 4.88, 0.12, 0.14); letters(q, '#e6e6e4', '2', c + 1.01, 4.79, 0.12, 0.14, 0.08, 0.008, true);
      shade(q, X7[9], 2.0); for (const v of [23.4, 28.9]) field(q, '#d9d7d0', v - 0.7, v + 0.7, 0.9, 3.9, 0.03, 0.05); q.box('#d9d7d0', 22.55, L, 4.4, 4.52, 0, 0.06, true);
    } },
    chamfer(8, 3.13),
    { edges: [9], L: L9, x: [L9 / 2], rows: { 1: { bays: { 0: DBL } }, 2: { bays: { 0: DBL } }, 3: { bays: { 0: DBL } }, 4: { bays: { 0: DBL } } }, holes: [pane(L9 / 2, 3.0)], draw: (q, L) => {
      const c = L / 2; windows(q, c, 1.06, 0); veil(q, [c - 0.53, c + 0.53], V.map(([a, b]) => [a, b, 0.9]), 2); eaves2(q, L, [c]); parapet(q, 0.1, L - 0.1, 2); shade(q, c, 3.4); for (const s of [-1, 1]) { q.box('#4a4138', c + s * 2.5 - 0.45, c + s * 2.5 + 0.45, 1.0, 2.5, 0, 0.1, true); q.box('#8e8a78', c + s * 2.5 - 0.37, c + s * 2.5 + 0.37, 1.08, 2.42, 0.1, 0.105); }
      // steel frame on the roof, its sign is gone
      for (let k = 0; k < 6; k++) { const x = 0.6 + k * 1.12; q.limb(STEEL, [x, TOP + 0.3, -0.3], [x, TOP + 2.7, -0.3], 0.035, 0.035, 4); q.limb(STEEL, [x, TOP + 2.3, -0.3], [x, TOP + 0.4, -1.5], 0.03, 0.03, 4); } for (const y of [1.5, 2.1, 2.66]) q.box(STEEL, 0.5, 6.3, TOP + y, TOP + y + 0.05, -0.33, -0.27);
    } },
    chamfer(10, 3.23),
    { edges: [11], L: L11, x: X11, holes: X11.map((x, i) => pane(x, 1.75, i === 2 ? { lo: -1 } : {})), draw: (q, L) => { for (const [i, x] of X11.entries()) { windows(q, x, 0.58, i); shade(q, x, 2.45); } veil(q, X11, V, 6); eaves2(q, L, X11); parapet(q, 0.1, 1.9, 1); pipe(q, L - 0.14, 21, 'metal#d3cdb9'); q.box('#26282d', 0.35, 0.65, 4.62, 4.82, 0, 0.03); letters(q, '#e6e6e4', '46', 0.5, 4.72, 0.13, 0.03, 0.18, 0.008, true); } },
  ],
  rows: plainRow([[5.16, 9.75, 6.18, 8.52], [9.75, 14.1, 10.44, 12.74], [14.1, 17.7, 14.55, 16.6], [17.7, TOP, 18.38, 20.26]], { w: 1.16, frame: 0, sill: false, sash: [2, 2] }, [{}, { w: 1.14 }, { w: 1.12 }, { w: 1.1 }]),
  members: [{ is: 'cornice', y: [4.93, 5.2], d: 0.2, under: 'none' }, { is: 'belt', y: [6.03, 6.18], d: 0.12 }, { is: 'belt', y: [14.1, 14.4], d: 0.07 }, { is: 'cornice', y: [22.3, TOP], d: 0.86, under: 'none' }],
});

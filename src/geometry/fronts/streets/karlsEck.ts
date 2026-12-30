import type { Mat, Part } from '../../heroes/iconicKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { post, rails } from './kaerntnerPieces';
import { plainRow } from './krugerPieces';
import { frieze, headstone, veil } from './opernPieces';
import { corbels, field, steps } from './ringPieces';
import { hoodOn, sillOn } from './schillerPieces';
import { slimPil } from './towerPieces';
import { house, pipe, type Side } from './viertelKit';

/** Karlsplatz 1: white corner house with three balconies one over the other on its cut corner, a balustrade round the roof. After street pictures of 2024, see photos.md. */

const W: Mat = '#d8d6ce', S: Mat = '#dedcd5', B: Mat = '#d3d0c6', F: Mat = 'sash#eeeeeb', TAN: Mat = '#c4b397', DARK: Mat = 'sash#24282b', TOP = 25.4;
const V: Array<[number, number, number]> = [[6.72, 9.42, 1.2], [11.8, 14.25, 1.18], [16.45, 18.7, 1.16], [20.72, 22.76, 1.14]];
type Kind = 's' | 'g';
/** the dress of one axis: arched window between fluted pilasters over blind balusters, hoods on scrolls, plain frames at the top. `kind` is the hood of the second floor */
const axis = (q: Part, x: number, kind: Kind, o: { low?: boolean; mid?: boolean; posts?: boolean } = {}): void => {
  const { low = true, mid = true, posts } = o;
  if (low) { rails(q, B, x - 0.62, x + 0.62, 5.78, 0.72, 0.1, 0.25, 0.16); q.box(S, x - 0.68, x + 0.68, 6.5, 6.64, 0, 0.2, true); }
  for (const s of [-1, 1]) { const v = x + s * 0.94; q.box(S, v - 0.2, v + 0.2, 5.72, 6.52, 0, 0.17); field(q, S, v - 0.13, v + 0.13, 5.86, 6.36, 0.19, 0.04); if (posts) post(q, S, v + s * 0.05, 0.3, 6.64, 9.86, 0.15, 10); else slimPil(q, S, v, 0.24, 6.64, 9.86, true, 0.1); }
  const r = 0.6, y = 9.42 - r; q.arc(S, x, y, r, r + 0.12, 0, 0.09, 0, Math.PI, 14); q.arc(S, x, y, r + 0.12, r + 0.17, 0, 0.13, 0, Math.PI, 14); for (const s of [-1, 1]) { q.box(S, x + s * (r + 0.07) - 0.07, x + s * (r + 0.07) + 0.07, 6.72, y, 0, 0.07); q.box(S, x + s * (r + 0.09) - 0.11, x + s * (r + 0.09) + 0.11, y - 0.1, y, 0, 0.12, true); } headstone(q, S, x, 9.52, 0.42, 0.06);
  q.box(S, x - 1.12, x + 1.12, 9.86, 10.0, 0, 0.17, true); q.detail(0.08, () => { for (const s of [-1, 1]) rosette(q, S, x + s * 0.94, 10.16, 0.11, 0.1); });
  // second floor: ledge on scrolls, a disc between flat fields under the sill
  if (mid) { field(q, S, x - 0.62, x + 0.62, 10.98, 11.56, 0.06, 0.05); q.arc(S, x, 11.27, 0.09, 0.16, 0, 0.09, 0, Math.PI * 2, 10); } for (const s of [-1, 1]) { q.box(S, x + s * 0.86 - 0.13, x + s * 0.86 + 0.13, 10.9, 11.62, 0, 0.12); q.box(S, x + s * 0.68 - 0.08, x + s * 0.68 + 0.08, 11.8, 14.38, 0, 0.09); q.box(S, x + s * 0.86 - 0.09, x + s * 0.86 + 0.09, 11.8, 14.5, 0, 0.05); bracket(q, S, x + s * 0.88, 14.02, 14.86, 0.03, 0.3, 0.17); }
  q.box(S, x - 0.76, x + 0.76, 14.25, 14.38, 0, 0.09); q.box(S, x - 0.98, x + 0.98, 14.52, 14.86, 0, 0.07); frieze(q, S, x - 0.62, x + 0.62, 14.68, 0.22, 0.07); hoodOn(q, S, W, x, 14.86, 1.14, kind, { out: 0.42, rise: 0.4, drop: 0 });
  // third floor: sill on scrolls, straight hood
  sillOn(q, S, x, 0.92, 16.45, 0.27, true); for (const s of [-1, 1]) { q.box(S, x + s * 0.66 - 0.08, x + s * 0.66 + 0.08, 16.45, 18.82, 0, 0.08); bracket(q, S, x + s * 0.86, 18.42, 19.1, 0, 0.26, 0.15); } q.box(S, x - 0.74, x + 0.74, 18.7, 18.84, 0, 0.08); q.box(S, x - 0.94, x + 0.94, 18.92, 19.1, 0, 0.06); hoodOn(q, S, W, x, 19.1, 1.05, 's', { out: 0.34, drop: 0 });
  // top floor: two flat strips beside the window
  for (const s of [-1, 1]) { q.box(S, x + s * 0.67 - 0.1, x + s * 0.67 + 0.1, 20.62, 22.94, 0, 0.05); q.box(S, x + s * 0.67 - 0.05, x + s * 0.67 + 0.05, 20.7, 22.8, 0.05, 0.075); } q.box(S, x - 0.77, x + 0.77, 22.76, 22.9, 0, 0.05);
};
/** flat fields of the top floor, ornament with roses and high scrolls in pairs under the eaves */
const head = (q: Part, L: number, xs: number[], from = 0, to = L): void => {
  const e = [from - 0.6, ...xs, to + 0.6]; q.box(S, from, to, 22.98, 23.12, 0, 0.12, true); q.dentils(S, from + 0.02, to - 0.02, 23.12, 23.22, 0, 0.13, 0.16);
  for (let i = 1; i < e.length; i++) { const a = Math.max(from + 0.1, e[i - 1] + 0.88), b = Math.min(to - 0.1, e[i] - 0.88); if (b - a > 0.45) field(q, S, a, b, 20.86, 22.7, 0.05, 0.07); }
  const p = (to - from) / Math.max(1, Math.round((to - from) / 2.68)); for (let v = from; v <= to + 0.01; v += p) for (const s of v < from + 0.1 ? [1] : v > to - 0.1 ? [-1] : [-1, 1]) { const x = v + s * 0.24; bracket(q, S, x, 23.3, 24.62, 0, 0.62, 0.2); }
  for (let v = from; v < to - 0.1; v += p) { frieze(q, S, v + 0.42, v + p - 0.42, 23.78, 0.62, 0.02, 0.6); corbels(q, S, v + 0.5, v + p - 0.5, 24.32, 24.62, 0.6, 0.55, 0.18); }
};
/** balustrade on the edge of the roof between solid posts; `solid` lists the parts without balusters */
const crown = (q: Part, x0: number, x1: number, n: number, solid: number[] = []): void => { const u = (x1 - x0) / n; q.box(S, x0, x1, TOP, TOP + 0.24, 0.05, 0.5, true); q.box(S, x0, x1, TOP + 1.22, TOP + 1.38, 0.02, 0.54, true); for (let k = 0; k <= n; k++) { const x = x0 + k * u; q.box(S, Math.max(x0, x - 0.24), Math.min(x1, x + 0.24), TOP + 0.24, TOP + 1.46, 0.04, 0.52, true); if (k === n) break; if (solid.includes(k)) { q.box(S, x + 0.24, x + u - 0.24, TOP + 0.24, TOP + 1.22, 0.1, 0.44); field(q, S, x + 0.4, x + u - 0.4, TOP + 0.34, TOP + 1.12, 0.47, 0.05); } else rails(q, B, x + 0.26, x + u - 0.26, TOP + 0.24, 0.98, 0.28, 0.32, 0.24); } };
/** balcony of stone with balusters, slab from y - 0.3 to y */
const loggia = (q: Part, x0: number, x1: number, y: number, out: number, at: number[], posts: number[], h = 1.0): void => {
  for (const x of at) bracket(q, S, x, y - 0.95, y - 0.3, 0, out * 0.85, 0.3); steps(q, S, x0 - 0.05, x1 + 0.05, y - 0.32, [[0.12, out - 0.06], [0.12, out + 0.06], [0.08, out + 0.14]]);
  const s = [x0 + 0.17, ...posts, x1 - 0.17]; for (const x of s) q.box(S, x - 0.17, x + 0.17, y, y + h - 0.12, out - 0.32, out + 0.02, true); for (let i = 1; i < s.length; i++) rails(q, B, s[i - 1] + 0.2, s[i] - 0.2, y + 0.04, h - 0.16, out - 0.15, 0.29, 0.22); q.box(S, x0 - 0.04, x1 + 0.04, y + h - 0.13, y + h, out - 0.36, out + 0.06, true);
  for (const x of [x0 + 0.15, x1 - 0.15]) q.on([x, 0], [x, out - 0.32], (p, l) => { rails(p, B, 0.02, l, y + 0.04, h - 0.16, 0, 0.29, 0.22); p.box(S, 0, l, y + h - 0.13, y + h, -0.18, 0.18, true); });
};
/** round trade sign of the brewery */
const roundel = (q: Part, x: number, y: number, r: number, z: number): void => { q.arc('#27305a', x, y, r * 0.72, r, z, z + 0.02, 0, Math.PI * 2, 22); q.arc('#e8e4d8', x, y, r * 0.68, r * 0.74, z, z + 0.024, 0, Math.PI * 2, 22); q.arc('#cf5a3a', x, y, 0, r * 0.68, z, z + 0.015, 0, Math.PI * 2, 20); q.box('#e2b25a', x - r * 0.26, x + r * 0.26, y - r * 0.4, y + r * 0.42, z + 0.015, z + 0.03); };
/** front of the restaurant on the narrow parts: white board with the round sign between posts of sandstone, a curtain behind the glass */
const wing = (q: Part, L: number): void => { for (const [a, b] of [[0.02, 0.62], [L - 0.62, L - 0.02]]) { q.box(TAN, a, b, -0.6, 4.72, 0, 0.12); q.detail(0.08, () => { for (let v = a + 0.1; v < b - 0.05; v += 0.11) q.box('#b3a287', v, v + 0.04, 0.4, 4.6, 0.12, 0.125); }); } q.box('#d9d8d4', 0.7, L - 0.7, 3.3, 4.8, 0, 0.18, true); roundel(q, L / 2, 4.06, 0.6, 0.18); for (let k = 0; k < 9; k++) { const a = 0.85 + (k * (L - 1.9)) / 8; if (k !== 4) q.box('#cfccc4', a, a + 0.16, 0.5, 3.25, -0.19, -0.15); } };
const pane = (x: number, w: number, hi: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.4, hi, as: 'shop', kind: 'restaurant', m: DARK, ring: 0, cols: 2, wedge: 0, ...o }), arch = (x: number, w: number, hi: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.4, hi, arch: true, as: 'shop', kind: 'restaurant', m: DARK, ring: 0, cols: 2, rows: 2, wedge: 0, ...o });
const L0 = 14.4, L1 = 3.6, L3 = 7.71, L5 = 4.04, L6 = 24.44, L8 = 3.96, X0 = [1.65, 4.65, 7.35, 10.05, 12.75], X3 = [1.6, 3.855, 6.11], X6 = Array.from({ length: 9 }, (_, k) => 1.6 + k * 2.655);
const single = (edge: number, L: number, x: number, board: boolean): Side => ({ edges: [edge], L, x: [x], holes: board ? [pane(L / 2, L - 1.5, 3.3, { cols: 2 })] : [arch(x, 1.9, 4.5, { cols: 3 })], draw: (q) => { axis(q, x, 'g'); veil(q, [x], V, edge); head(q, L, [x]); crown(q, 0.02, L - 0.02, 1, [0]); if (board) wing(q, L); else ring(q, x, 0.95, 4.5); } });
/** moulded band and capitals of an arch on the ground */
const ring = (q: Part, x: number, r: number, hi: number): void => { const y = hi - r; q.arc(S, x, y, r, r + 0.2, 0, 0.07, 0, Math.PI, 18); q.arc(S, x, y, r + 0.2, r + 0.28, 0, 0.12, 0, Math.PI, 18); for (const s of [-1, 1]) { const v = x + s * (r + 0.2); q.box(S, v - 0.2, v + 0.2, -0.6, y - 0.16, 0, 0.09); q.box(S, v - 0.25, v + 0.25, y - 0.16, y, 0, 0.17, true); q.box(S, v - 0.25, v + 0.25, -0.6, 0.55, 0, 0.15, true); } };
const belts = { is: 'belt' as const };
export const Karl1 = house({
  key: 'karl1', house: 'context-38', photos: ['kartaview:2064659369', 'kartaview:2064660617', 'kartaview:2075306441'], top: TOP, foot: 5.5, wall: W, trim: S, rough: W, base: '#d6d3ca', sashes: F, ground: { foot: [0.32, 0.06, '#8d8a84'] },
  sides: [
    { edges: [0], L: L0, x: X0, holes: [pane(1.35, 1.2, 3.35, { cols: 1 }), pane(4.3, 2.7, 3.35, { cols: 3 }), pane(7.35, 2.2, 3.35, { lo: -1, as: 'glazed' }), pane(10.4, 2.7, 3.35, { cols: 3 }), pane(12.95, 1.3, 3.35, { cols: 1 })], draw: (q, L) => {
      for (const [i, x] of X0.entries()) axis(q, x, i ? 's' : 'g'); veil(q, X0, V, 2); head(q, L, X0); crown(q, 0.05, L - 0.02, 4); pipe(q, 3.15, 22.9, S);
      // long dark board of the restaurant, a thin roof of glass under it
      q.box('#45413d', 0.35, 14.0, 3.55, 5.1, 0, 0.22, true); field(q, '#6a645c', 0.45, 13.9, 3.62, 5.02, 0.25, 0.04); letters(q, '#d9d7d1', 'MEI WEI', 6.6, 4.5, 0.62, 0.22, 4.6, 0.04, false); letters(q, '#cfccc4', 'Restaurant', 7.6, 3.88, 0.32, 0.22, 2.6, 0.02, true); roundel(q, 11.3, 4.32, 0.52, 0.22); for (const x of [1.25, 13.15]) { q.box('#cfccc4', x - 0.34, x + 0.34, 4.62, 4.68, 0.22, 0.235); q.box('#cfccc4', x - 0.42, x + 0.42, 4.3, 4.36, 0.22, 0.235); q.box('#cfccc4', x - 0.03, x + 0.03, 3.85, 4.85, 0.22, 0.236); for (const s of [-1, 1]) q.limb('#cfccc4', [x + s * 0.05, 4.28, 0.23], [x + s * 0.36, 3.86, 0.23], 0.025, 0.02, 4); }
      q.quad('metal#b9c4c6', [0.35, 3.42, 1.15], [14.0, 3.42, 1.15], [14.0, 3.62, 0.05], [0.35, 3.62, 0.05]); q.box('metal#c9cbca', 0.35, 14.0, 3.36, 3.46, 1.12, 1.2, true); q.box('#33302e', 14.02, 14.38, -0.6, 5.1, 0, 0.24);
      for (const a of [3.1, 3.6, 4.2, 4.8, 5.3, 9.2, 9.7, 10.4, 11.0, 11.5]) q.box('#cfc9bc', a, a + 0.18, 0.5, 3.3, -0.19, -0.15);
    } },
    single(1, L1, L1 / 2, true),
    { edges: [2], L: 0.46, x: [], holes: [] },
    { edges: [3], L: L3, x: X3, rows: { 1: { bays: { 0: { w: 1.26 }, 1: { w: 1.26 }, 2: { w: 1.26 } } }, 2: { bays: { 0: { w: 1.3 }, 1: { w: 1.3 }, 2: { w: 1.3 } } }, 3: { bays: { 0: { w: 1.3 }, 1: { w: 1.3 }, 2: { w: 1.3 } } } }, holes: [pane(1.9, 1.9, 3.35, { cols: 3 }), pane(3.855, 1.8, 3.35, { lo: -1, as: 'glazed' }), pane(5.81, 1.9, 3.35, { cols: 3 })], draw: (q, L) => {
      const c = L / 2, r = 0.63;
      for (const x of X3) { const y = 9.42 - r; q.arc(S, x, y, r, r + 0.13, 0, 0.09, 0, Math.PI, 14); q.arc(S, x, y, r + 0.13, r + 0.19, 0, 0.13, 0, Math.PI, 14); for (const s of [-1, 1]) { q.box(S, x + s * (r + 0.07) - 0.07, x + s * (r + 0.07) + 0.07, 6.72, y, 0, 0.07); q.box(S, x + s * (r + 0.09) - 0.11, x + s * (r + 0.09) + 0.11, y - 0.1, y, 0, 0.12, true); } headstone(q, S, x, 9.52, 0.42, 0.06); }
      for (const x of [0.48, 2.73, 4.98, 7.23]) { slimPil(q, S, x, 0.28, 6.64, 9.86, true, 0.12); slimPil(q, S, x, 0.26, 11.8, 14.6, true, 0.12); slimPil(q, S, x, 0.24, 16.45, 18.95, true, 0.1); q.box(S, x - 0.2, x + 0.2, 5.72, 6.6, 0, 0.17); q.box(S, x - 0.18, x + 0.18, 10.9, 11.76, 0, 0.16); }
      q.box(S, 0.2, L - 0.2, 9.86, 10.0, 0, 0.2, true); loggia(q, 0.35, L - 0.35, 5.76, 1.0, [0.9, 2.73, 4.98, 6.81], [2.73, 4.98]); loggia(q, 0.42, L - 0.42, 10.86, 0.92, [0.95, 2.73, 4.98, 6.76], [2.73, 4.98]); loggia(q, 0.6, L - 0.6, 15.68, 0.85, [], [2.73, 4.98]);
      for (const x of X3) { for (const s of [-1, 1]) { q.box(S, x + s * 0.73 - 0.08, x + s * 0.73 + 0.08, 11.8, 14.38, 0, 0.08); q.box(S, x + s * 0.72 - 0.07, x + s * 0.72 + 0.07, 16.45, 18.82, 0, 0.07); } q.box(S, x - 0.8, x + 0.8, 14.25, 14.38, 0, 0.08); q.box(S, x - 0.79, x + 0.79, 18.7, 18.83, 0, 0.07); }
      q.box(S, 0.3, L - 0.3, 14.62, 14.95, 0, 0.1); steps(q, S, 0.24, L - 0.24, 14.95, [[0.12, 0.4], [0.14, 0.6], [0.1, 0.7]]); corbels(q, S, 0.4, L - 0.4, 14.72, 14.95, 0.35, 0.44, 0.16);
      q.box(S, 0.3, L - 0.3, 18.95, 19.2, 0, 0.09); steps(q, S, 0.24, L - 0.24, 19.2, [[0.1, 0.24], [0.12, 0.36]]); hoodOn(q, S, W, c, 19.42, 1.35, 'g', { out: 0.36, rise: 0.46, drop: 0 });
      for (const x of X3) { for (const s of [-1, 1]) q.box(S, x + s * 0.67 - 0.08, x + s * 0.67 + 0.08, 20.7, 22.9, 0, 0.05); q.box(S, x - 0.75, x + 0.75, 22.76, 22.9, 0, 0.05); }
      veil(q, X3, V.map(([a, b]) => [a, b, 1.2]), 4); head(q, L, X3); crown(q, 0.02, L - 0.02, 4, [0, 3]);
      // white board of the restaurant between posts of sandstone
      for (const [a, b] of [[0.02, 0.78], [L - 0.78, L - 0.02]]) q.box(TAN, a, b, -0.6, 4.7, 0, 0.16); q.box('#dbdad6', 0.7, L - 0.7, 3.35, 4.78, 0, 0.3, true); letters(q, '#8b8a88', 'MEI WEI', c, 4.28, 0.5, 0.3, 3.6, 0.02, false); letters(q, '#8b8a88', 'Restaurant', c + 0.6, 3.72, 0.28, 0.3, 2.2, 0.015, true);
      for (const [x, m] of [[1.1, '#c9c6c0'], [1.62, '#b8514b'], [1.95, '#c98a86'], [5.5, '#c9c6c0'], [6.1, '#b8514b'], [6.45, '#c9c6c0']] as Array<[number, Mat]>) q.box(m, x, x + 0.2, 0.5, 3.3, -0.19, -0.15);
    } },
    { edges: [4], L: 0.59, x: [], holes: [] },
    single(5, L5, 2.0, true),
    { edges: [6, 7], L: L6, x: X6, holes: [arch(X6[0], 1.9, 4.45, { cols: 2 }), arch(X6[1], 1.9, 4.45, { lo: -1, as: 'glazed' }), arch(X6[2], 1.9, 4.45, { cols: 2 }), pane(X6[3], 1.45, 2.85, { lo: -1, as: 'glazed', cols: 1 }), arch(X6[4], 1.95, 4.6, { lo: -1, as: 'door', m: 'sash#8c4628', light: 'glass', deep: 0.5 }), { x: X6[5], w: 1.25, lo: 1.0, hi: 3.1, as: 'sash', m: F, ring: 0, wedge: 0 }, arch(X6[6], 1.9, 4.45), arch(X6[7], 1.9, 4.45, { lo: -1, as: 'glazed' }), arch(X6[8], 1.9, 4.45)], draw: (q, L) => {
      for (const [i, x] of X6.entries()) axis(q, x, i > 2 && i < 6 ? 'g' : 's', { low: i < 3 || i > 5, mid: i !== 3 && i !== 5, posts: i === 3 || i === 5 }); veil(q, X6, V, 5); head(q, L, X6);
      // roof: balusters, in the middle a wall that ends in a flat bow with a row of fields
      crown(q, 0.02, 8.2, 3); crown(q, 16.24, L - 0.02, 3, [2]); const c = 12.22, h = 3.9, up = 1.05, R = (h * h + up * up) / (2 * up), y0 = TOP + 1.3, a = Math.asin(h / R); q.box(S, c - h, c + h, TOP, y0, 0.1, 0.42); q.prism(S, [[c - h, y0], [c + h, y0], ...Array.from({ length: 11 }, (_, k): [number, number] => { const t = a - (k / 10) * 2 * a; return [c + Math.sin(t) * R, y0 + up - R + Math.cos(t) * R]; })], 0.1, 0.42); q.arc(S, c, y0 + up - R, R - 0.02, R + 0.12, 0.04, 0.52, Math.PI / 2 - a, Math.PI / 2 + a, 12); for (let k = 0; k < 5; k++) field(q, S, c - 2.95 + k * 1.2, c - 1.88 + k * 1.2, TOP + 0.3, TOP + 1.55, 0.45, 0.06);
      // the long balcony over the gate, small ones over its ends
      loggia(q, X6[3] - 1.3, X6[5] + 1.3, 5.76, 1.05, [X6[3] - 0.95, X6[4] - 1.55, X6[4] + 1.55, X6[5] + 0.95], [X6[3] + 1.1, X6[5] - 1.1]); mask(q, S, X6[4], 4.92, 0.1, 0.5); for (const i of [3, 5]) loggia(q, X6[i] - 1.22, X6[i] + 1.22, 10.95, 0.72, [X6[i] - 0.95, X6[i] + 0.95], []);
      for (const i of [0, 1, 2, 6, 7, 8]) ring(q, X6[i], 0.95, 4.45); q.arc(S, X6[4], 3.625, 0.975, 1.2, 0, 0.1, 0, Math.PI, 18); for (const s of [-1, 1]) { const v = X6[4] + s * 1.18; q.box(S, v - 0.2, v + 0.2, -0.6, 3.45, 0, 0.1); q.box(S, v - 0.25, v + 0.25, 3.45, 3.625, 0, 0.18, true); q.box('#8d8a84', v - 0.25, v + 0.25, -0.6, 0.6, 0, 0.17, true); }
      // small square windows over the side doors
      for (const i of [3, 5]) { const x = X6[i]; q.box('#2b2f31', x - 0.42, x + 0.42, 3.7, 4.55, 0, 0.012); q.box('#454b4e', x - 0.02, x + 0.02, 3.7, 4.55, 0.012, 0.02); field(q, S, x - 0.54, x + 0.54, 3.58, 4.67, 0.06, 0.12); q.box(S, x - 0.68, x + 0.68, 3.42, 3.56, 0, 0.16, true); }
      q.box('metal#3b393a', X6[3] - 1.0, X6[3] + 1.0, 2.92, 3.36, 0, 1.0, true); letters(q, '#d6d3cc', 'SASS', X6[3], 3.14, 0.24, 1.0, 1.2, 0.02, false);
      q.box('metal#c6c7c5', X6[6] - 1.3, L - 0.05, 3.16, 3.3, 0, 0.75, true); q.box('#2e2d2e', X6[7] - 0.2, X6[8] + 0.6, 4.72, 5.16, 0, 0.16, true); letters(q, '#dedbd4', 'HINZ & KUNZ', (X6[7] + X6[8]) / 2 + 0.2, 4.94, 0.22, 0.16, 2.6, 0.02, false);
      q.box('#26304f', 0.3, 1.13, 4.84, 5.08, 0, 0.03); q.box('#26304f', X6[4] + 1.5, X6[4] + 1.82, 4.0, 4.24, 0, 0.03); letters(q, '#e6e6e4', '1', X6[4] + 1.66, 4.12, 0.15, 0.03, 0.12, 0.008, true); pipe(q, 0.08, 22.9, S);
    } },
    single(8, L8, 1.95, false),
  ],
  rows: plainRow([[5.5, 10.8, 6.72, 9.42], [10.8, 15.5, 11.8, 14.25], [15.5, 20.5, 16.45, 18.7], [20.5, TOP, 20.72, 22.76]], { w: 1.16, frame: 0, sill: false, sash: [2, 3], face: 'joints', course: 0.42, len: 9, deep: 0.035 }, [{ w: 1.2, arch: true }, { w: 1.18 }, {}, { w: 1.14, face: 'plain' }]),
  members: [{ ...belts, y: [5.2, 5.28], d: 0.1 }, { is: 'cornice', y: [5.38, 5.72], d: 0.3, under: 'none' }, { is: 'cornice', y: [10.42, 10.86], d: 0.34, under: 'none' }, { ...belts, y: [11.64, 11.8], d: 0.16 }, { is: 'cornice', y: [20.36, 20.62], d: 0.26, under: 'none' }, { is: 'cornice', y: [24.62, TOP], d: 0.85, under: 'none' }],
});

import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf, mask, rosette, vase } from '../../heroes/ringOrnament';
import { blocks, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { none, placed, plateOf, share } from './ringKit';
import { eaves, parapet, pier, round, window, type Dress } from './textilKit';

/**
 * Salzgries 9 on Fischerstiege: rough brown stone in the first storey, bands in the second, over them a corner bay on each side with coupled pilasters and a gabled window, a frieze of leaves, urns on the roof.
 * Salzgries 5–7, the light house beside it, is drawn with its other side in vorlauf5.ts.
 */
const S = 'salzgriesD', at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };
const H = (x: number, w: number, lo: number, hi: number, arch = false): Hole => ({ x, w, lo, hi, arch, as: 'none', open: true, ring: 0 });
const span = (a: number, b: number, lo: number, hi: number): Hole => H((a + b) / 2, b - a, lo, hi);
const shut = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [String(i + 1), null]));

// ---------------------------------------------------------------- no. 9
const TOP = 27.5, M = { wall: '#a69f93', trim: '#b1aba0', rust: '#837a6e', low: '#a59d91', foot: '#8a847a', shade: '#767067', sash: 'sash#c9c7c1', dark: 'sash#33302d', glass: '#444a4b', board: '#4a3a35', metal: 'metal#5a5d5f' };
const LG = 20.07, LF = 18.02, LC = 0.77;
interface Face { L: number; X: number[]; corner: number; bay: [number, number]; pair: [number, number] }
const Fl: Face = { L: LG, X: [1.67, 4.1, 6.55, 8.97, 11.37, 13.77], corner: 17.42, bay: [14.55, LG], pair: [16.76, 18.12] }, Fr: Face = { L: LF, X: [6.2, 8.7, 11.15, 13.65, 16.1], corner: 2.68, bay: [0, 5.75], pair: [2.0, 3.36] };
const D9: Dress = { h: 0.52, lo: 13.4, hi: 15.55, f: [0.18, 0.06], con: 0.7, top: 16.55, out: 0.42, rise: 0.62 };
/** strip of leaves hanging down from a flower */
const drop = (t: Part, m: string, x: number, y: number, h: number, z: number, w = 0.4): void => stamp(t, `salzgries drop ${m}${h}${w}`, x, y, z, (c) => { rosette(c, m, 0, 0, w * 0.62, 0.05); c.detail(0.08, () => { for (const s of [-1, 1]) { leaf(c, m, [s * 0.04, -0.06], [s * w * 0.52, -h * 0.34], w * 0.42, 0.02, 0.07, s * 0.05, true); leaf(c, m, [s * 0.03, -h * 0.32], [s * w * 0.3, -h * 0.72], w * 0.34, 0.02, 0.06, s * 0.04, true); } leaf(c, m, [0, -h * 0.2], [0, -h], w * 0.42, 0.02, 0.08, 0, true); }); });
const upper9 = (f: Face) => (q: Part): void => {
  const m = M.trim, all = [...f.X, f.corner], low = [...f.X.map((x): [number, number] => [x, 1.08]), ...f.pair.map((x): [number, number] => [x, 0.72])];
  for (const [x, w] of low) {
    stamp(q, `salzgries arch ${w}`, x, 0, 0, (t) => { const r = w / 2, y = 7.72 - r; t.arc(m, 0, y, r + 0.01, r + 0.17, 0, 0.09, 0, Math.PI, 10); for (const s of [-1, 1]) t.box(m, s * (r + 0.09) - 0.08, s * (r + 0.09) + 0.08, 5.5, y, 0, 0.09); t.prism(m, [[-0.12, 7.68], [0.12, 7.68], [0.21, 8.62], [-0.21, 8.62]], 0, 0.24); t.box('iron#b9b8b2', -r, r, 6.02, 6.05, -0.06, -0.03); });
    stamp(q, `salzgries second ${w}`, x, 0, 0, (t) => { const r = (w > 1 ? 0.95 : 0.7) / 2; for (const s of [-1, 1]) t.box(m, s * (r + 0.09) - 0.08, s * (r + 0.09) + 0.08, 9.5, 11.42, 0, 0.12); t.box(m, -r - 0.17, r + 0.17, 11.35, 11.45, 0, 0.13); });
  }
  // aprons under the second storey
  q.detail(0.09, () => { const c = (f.pair[0] + f.pair[1]) / 2; mask(q, m, c, 9.24, 0.12, 0.3); });
  for (const x of f.X) {
    stamp(q, 'salzgries third', x, 0, 0, (t) => { parapet(t, m, -0.72, 0.72, 12.5, 13.22, 0.3); panel(t, m, -0.76, 0.76, 13.3, 15.85, 0, 0.24, 0.07); t.box(m, -0.82, 0.82, 13.22, 13.34, 0, 0.32); t.box(m, -0.8, 0.8, 15.85, 15.95, 0, 0.13); t.box(M.wall, -0.76, 0.76, 15.95, 17.08, 0, 0.05); panel(t, m, -0.66, 0.66, 16.1, 16.96, 0.05, 0.05, 0.03); t.run([[-0.88, 0], [-0.88, 0.02], [0.88, 0.02], [0.88, 0]], [[0, 17.06], [0.08, 17.09], [0.12, 17.2], [0.2, 17.24], [0.2, 17.33], [-0.02, 17.38]], m); });
    stamp(q, 'salzgries fourth', x, 0, 0, (t) => { panel(t, m, -0.72, 0.72, 17.38, 19.68, 0, 0.2, 0.06); for (const s of [-1, 1]) t.box(m, s * 0.76 - 0.1, s * 0.76 + 0.1, 19.2, 19.76, 0, 0.08); t.box(m, -0.8, 0.8, 19.68, 19.8, 0, 0.12); mask(t, m, 0, 20.0, 0.08, 0.36); t.detail(0.08, () => { for (const s of [-1, 1]) { leaf(t, m, [s * 0.14, 19.9], [s * 0.62, 19.92], 0.26, 0.05, 0.08, s * 0.06, true); leaf(t, m, [s * 0.1, 20.14], [s * 0.36, 20.36], 0.2, 0.05, 0.07, 0, true); } }); });
    stamp(q, 'salzgries fifth', x, 0, 0, (t) => { panel(t, m, -0.6, 0.6, 21.7, 23.36, 0, 0.1, 0.05); for (const s of [-1, 1]) { const c = s * 0.9; t.box(m, c - 0.26, c + 0.26, 21.6, 23.42, 0, 0.05); panel(t, m, c - 0.24, c + 0.24, 21.66, 23.36, 0.05, 0.04, 0.03); drop(t, m, c, 23.1, 1.25, 0.05, 0.46); } });
  }
  // wall strips between the balusters
  { const b = [...(f.corner > f.bay[0] + 3 || f.bay[0] > 1 ? [0] : [f.bay[1]]), ...f.X.flatMap((x) => [x - 0.72, x + 0.72]), ...(f.bay[0] > 1 ? [f.bay[0]] : [f.L])]; for (let i = 0; i + 1 < b.length; i += 2) { q.box(m, b[i], b[i + 1], 12.5, 13.12, 0, 0.27); q.box(m, b[i], b[i + 1], 13.12, 13.24, 0, 0.33); } }
  // corner bay
  const [b0, b1] = f.bay, c = f.corner, z = 0.12, P: number[] = [b0 + 0.42, b0 + 1.3, b1 - 1.3, b1 - 0.42];
  at(q, 0, z, (t) => {
    window(t, m, c, D9); t.detail(0.09, () => { mask(t, m, c, 15.95, 0.06, 0.34); for (const s of [-1, 1]) leaf(t, m, [c + s * 0.18, 15.9], [c + s * 0.62, 16.02], 0.28, 0.05, 0.08, s * 0.06, true); }); parapet(t, m, c - 1.0, c + 1.0, 12.5, 13.24, 0.3);
    for (const [a, e] of [[b0, c - 1.0], [c + 1.0, b1]]) { t.box(M.wall, a, e, 12.5, 13.95, -z, 0.2); t.run([[a, 0], [a, 0.2], [e, 0.2], [e, 0]], [[0, 13.86], [0.05, 13.88], [0.1, 13.98], [0.12, 14.08], [-0.2, 14.14]], m); }
    for (const x of P) { pier(t, m, x, 0.74, 14.1, 20.42, 0.14, 'leaves'); drop(t, m, x, 17.2, 1.15, 0.14, 0.5); t.box(m, x - 0.32, x + 0.32, 21.55, 23.46, 0, 0.1); panel(t, m, x - 0.27, x + 0.27, 21.7, 23.32, 0.1, 0.04, 0.04); drop(t, m, x, 23.1, 1.3, 0.1, 0.44); t.box(m, x - 0.36, x + 0.36, 23.36, 23.48, 0, 0.14); }
    at(t, c, 0, (u) => { panel(u, m, -0.72, 0.72, 17.36, 19.68, 0, 0.2, 0.06); u.box(m, -0.82, 0.82, 19.68, 19.8, 0, 0.12); mask(u, m, 0, 20.02, 0.08, 0.38); u.detail(0.08, () => { for (const s of [-1, 1]) leaf(u, m, [s * 0.14, 19.92], [s * 0.6, 19.94], 0.28, 0.05, 0.08, s * 0.06, true); }); panel(u, m, -0.6, 0.6, 21.7, 23.36, 0, 0.1, 0.05); });
  });
  // frieze of rolled leaves
  q.detail(0.09, () => { const n = Math.round(f.L / 1.05); for (let k = 0; k < n; k++) stamp(q, 'salzgries frieze', ((k + 0.5) * f.L) / n, 24.2, 0.02, (t) => { rosette(t, m, 0, 0, 0.3, 0.06); for (const s of [-1, 1]) { leaf(t, m, [s * 0.1, 0.05], [s * 0.36, 0.28], 0.18, 0.02, 0.07, s * 0.08, true); leaf(t, m, [s * 0.12, -0.04], [s * 0.46, -0.22], 0.2, 0.02, 0.07, -s * 0.08, true); } leaf(t, m, [0.3, 0.12], [0.62, -0.1], 0.14, 0.02, 0.06, 0.08, true); }); });
  // attic: blocks over the bays, urns
  for (const [a, e] of [[b0 + 0.3, b1 - 0.3]]) { q.box(m, a, e, 25.6, TOP - 0.2, -0.3, 0.16); q.box(m, a - 0.08, e + 0.08, TOP - 0.2, TOP, -0.36, 0.24); for (const x of [a + 0.3, (a + e) / 2, e - 0.3]) vase(q, m, x, TOP, -0.05, 0.95); }
  q.box(m, 0, f.L, TOP - 0.16, TOP, -0.3, 0.07); for (const x of f.X) { q.box(m, x - 0.26, x + 0.26, 26.1, TOP, -0.2, 0.1); vase(q, m, x, TOP, -0.05, 0.85); }
};
/** ledges of one wall, mitred by half the turn at a corner */
const run9 = (L: number, a: number, b: number, bay?: [number, number]) => (q: Part): void => {
  const m = M.trim, t = (d: number): number => (d * Math.PI) / 180, line: Pt2[] = [...(a ? [[-Math.cos(t(a)) * 0.02, -Math.sin(t(a)) * 0.02] as Pt2] : []), [0, 0], ...(bay && bay[0] > 1 ? [[bay[0], 0], [bay[0], 0.12]] as Pt2[] : []), ...(bay && bay[0] < 1 ? [[bay[1], 0.12], [bay[1], 0]] as Pt2[] : []), [L, 0], ...(b ? [[L + Math.cos(t(b)) * 0.02, -Math.sin(t(b)) * 0.02] as Pt2] : [])];
  if (bay && bay[0] < 1) line[a ? 1 : 0] = [0, 0.12]; if (bay && bay[0] > 1) line[line.length - (b ? 2 : 1)] = [L, 0.12];
  const flat: Pt2[] = line.map(([x, z]): Pt2 => [x, z > 0.1 ? 0 : z]).filter((p, i, l) => !i || Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) > 1e-4);
  q.run(flat, [[0, 5.12], [0.05, 5.14], [0.1, 5.24], [0.17, 5.3], [0.18, 5.46], [0, 5.54]], M.low); round(q, m, flat, 8.6, 9.05, 0.24); q.run(flat, [[0, 9.3], [0.09, 9.32], [0.12, 9.4], [0.12, 9.47], [0, 9.5]], m); q.run(flat, [[0, 11.45], [0.06, 11.47], [0.06, 11.62], [0.1, 11.64], [0.12, 11.82], [0, 11.86]], m); round(q, m, flat, 12.0, 12.5, 0.5);
  if (L > 1) q.detail(0.1, () => { const n = Math.round(L / 1.22); for (let k = 0; k < n; k++) q.box(m, ((k + 0.5) * L) / n - 0.13, ((k + 0.5) * L) / n + 0.13, 11.86, 12.14, 0, 0.3); });
  round(q, m, line, 20.5, 21.02, 0.2, true); round(q, m, line, 21.02, 21.5, 0.42); q.run(line, [[0, 23.46], [0.06, 23.48], [0.07, 23.6], [0.12, 23.62], [0.13, 23.72], [0, 23.76]], m); eaves(q, m, line, { teeth: [24.72, 24.84], con: [24.98, 25.18], top: 25.66 }, 0.98, 0.98);
};
const cheeks = (q: Part, m: string, a: number, b: number, y0: number, y1: number, z: number): void => { q.quad(m, [a, y1, z], [a, y1, 0], [a, y0, 0], [a, y0, z], 0.75); q.quad(m, [b, y1, 0], [b, y1, z], [b, y0, z], [b, y0, 0], 0.75); };
const ground9 = (q: Part): void => {
  const win = [[5.25, 6.8], [7.7, 9.4], [10.2, 11.8], [12.6, 14.2]].map(([a, b]) => span(a, b, 2.65, 4.2)), shop = span(6.6, 14.35, -0.5, 2.12), corner = span(16.15, 18.68, -0.5, 4.28), front = span(0.06, 4.78, -0.9, 5.08); q.wall(M.low, 0, LG, 2.3, 5.5, [...win, corner, front], 0, 0.34); q.wall(M.low, 0, LG, -1.6, 2.3, [shop, corner, front], 0, 0.34);
  // glass front before the first bays: two storeys of panes with a brown band
  { const z = 0.06, m = M.metal; q.box(M.board, 0.06, 4.78, 1.95, 2.72, -0.2, 0.12); for (const [a, b] of [[0.06, 1.62], [1.62, 3.2], [3.2, 4.4]]) { q.pane(span(a, b, 2.72, 5.08), z, m, 1, 1, 0.05, '#4f5a5c'); } q.box(M.board, 4.4, 4.82, -1.4, 5.12, -0.3, 0.14); q.box(m, 0.04, 4.4, 5.02, 5.12, -0.2, 0.12); q.box(M.board, 0.06, 4.4, -1.4, 0.22, -0.2, 0.1); q.shop('restaurant', 0.1, 1.9, 0.22, 1.95, 0.02, { frame: m, seed: 61 }); q.shop('restaurant', 1.9, 2.95, 0.05, 1.95, 0.0, { frame: m, seed: 62, door: true }); q.shop('restaurant', 2.95, 4.4, 0.22, 1.95, 0.02, { frame: m, seed: 63 }); q.text('#d8d5cc', 'VEGGIEZZ', 2.25, 2.2, 0.3, 0.12, 0.025, 6.6); }
  for (const h of win) { q.pane(h, -0.28, M.dark, 1, 1, 0.07, '#5a6264'); q.box(M.foot, h.x - h.w / 2 - 0.05, h.x + h.w / 2 + 0.05, 2.58, 2.65, -0.28, 0.07); }
  { const z = -0.24; q.box('#8f8a82', 6.6, 14.35, 2.0, 2.14, z, 0.06); q.box('#8f8a82', 6.6, 14.35, 1.62, 2.0, z, 0.02); for (const [a, b, d] of [[6.72, 10.1, 0], [10.2, 11.3, 1], [11.4, 14.25, 0]]) { q.shop('cafe', a, b, d ? -0.02 : 0.3, 1.62, z + 0.02, { frame: '#8f8a82', seed: 70 + a, door: !!d }); q.box(M.foot, a, b, -1.4, d ? -0.03 : 0.28, z, d ? 0.04 : 0.02); } for (const x of [6.66, 10.15, 11.35, 14.3]) q.box('#8f8a82', x - 0.06, x + 0.06, -0.6, 1.62, z, 0.02); q.text('#3a332e', 'DOLCE PENSIERO', 10.45, 1.7, 0.2, 0.02, 0.015, 7); }
  { const [a, b] = [16.15, 18.68], z = -0.34; q.box('#c0bdb4', a + 0.05, b - 0.05, 2.62, 4.24, z, z + 0.12); q.detail(0.03, () => { for (let k = 1; k < 9; k++) q.box('#a5a299', a + 0.05, b - 0.05, 2.62 + k * 0.18 - 0.012, 2.62 + k * 0.18 + 0.012, z + 0.12, z + 0.128); }); q.box(M.dark, a, b, 2.42, 2.62, z, z + 0.16); q.shop('cafe', a, a + 1.4, 0.3, 2.42, z, { frame: M.dark, seed: 81 }); q.shop('cafe', a + 1.4, b, 0.02, 2.42, z, { frame: M.dark, seed: 82, door: true }); q.box(M.foot, a, b, -1.4, 0.0, z, 0.03); q.box(M.foot, a, a + 1.4, 0, 0.28, z, 0.0); q.box(M.trim, a - 0.12, a, -0.6, 4.4, 0, 0.05); q.box(M.trim, b, b + 0.12, -0.6, 4.4, 0, 0.05); q.box(M.trim, a, b, 4.28, 4.4, 0, 0.05); }
  for (const [a, b] of [[4.82, 6.55], [14.4, 16.1], [18.8, LG]]) q.box(M.foot, a, b, -1.6, 0.3, 0, 0.05);
};
const side9 = (q: Part): void => {
  const big = span(1.75, 3.95, 0.55, 4.12), tall = [[5.8, 6.9], [8.12, 9.3], [10.5, 11.7], [12.7, 13.95]].map(([a, b]) => span(a, b, 0.75, 4.1)), door = span(15.25, 17.35, -0.6, 4.1), all = [big, ...tall, door]; q.wall(M.low, 0, LF, -1.6, 5.5, all, 0, 0.34);
  q.shop('home', 1.75, 3.95, 0.55, 4.12, -0.26, { frame: M.dark, seed: 90 }); tall.forEach((h, i) => { q.shop('home', h.x - h.w / 2, h.x + h.w / 2, 0.75, 3.1, -0.28, { frame: M.dark, seed: 91 + i }); q.box(M.dark, h.x - h.w / 2, h.x + h.w / 2, 3.1, 3.2, -0.28, -0.2); q.pane({ ...h, lo: 3.2 }, -0.28, M.dark, 1, 1, 0.07, M.glass); }); for (const h of [big, ...tall]) q.box(M.trim, h.x - h.w / 2 - 0.06, h.x + h.w / 2 + 0.06, h.lo - 0.1, h.lo, -0.28, 0.08);
  q.text('#d8d5cc', 'HOMEAGE', 2.85, 3.68, 0.2, -0.245, 0.01, 6.8); plateOf(q, 0.75, 3.35, 0.02, '1., Fischerstiege', 0.95);
  // house door under a hood on scrolls
  { const { x } = door, a = 15.25, b = 17.35, z = -0.34, m = '#4b3a2e'; cheeks(q, M.low, a, b, -0.6, 4.1, z); q.box(m, a, b, -0.5, 2.9, z - 0.06, z); q.box(m, a, b, 2.9, 3.04, z, z + 0.1); q.box(m, x - 0.05, x + 0.05, -0.4, 2.9, z, z + 0.07); for (const s of [-1, 1]) for (const [u, v] of [[0.2, 0.95], [1.1, 2.75]]) panel(q, m, x + s * 0.52 - 0.38, x + s * 0.52 + 0.38, u, v, z, 0.09, 0.05); q.pane({ x, w: b - a, lo: 3.04, hi: 4.1 }, z, m, 2, 1, 0.08, M.glass); panel(q, M.trim, a - 0.2, b + 0.2, -0.6, 4.3, 0, 0.2, 0.08); for (const s of [-1, 1]) scroll(q, M.trim, x + s * 1.3, 3.9, 4.62, 0, 0.34, 0.24); q.run([[a - 0.5, 0], [a - 0.5, 0.04], [b + 0.45, 0.04], [b + 0.45, 0]], [[0, 4.56], [0.1, 4.6], [0.16, 4.7], [0.34, 4.74], [0.36, 4.86], [-0.04, 4.98]], M.trim); q.box(M.foot, a, b, -1.6, -0.02, z, 0.06); }
  for (const [a, b] of [[0, 1.7], [4.0, 5.75], [6.95, 8.05], [9.35, 10.45], [11.75, 12.65], [14.0, 15.0], [17.6, LF]]) q.box(M.foot, a, b, -1.6, 0.35, 0, 0.05);
};
const chamfer = (q: Part): void => { q.wall(M.low, 0, LC, -1.6, 5.5, [], 0, 0.2); q.box(M.foot, 0, LC, -1.6, 0.32, 0, 0.05); };
const two: [number, number] = [2, 2], row9 = (y: [number, number], lo: number, hi: number, w: number, more: object = {}): FrontPlan['rows'][number] => ({ frame: 0, sill: false, y, lo, hi, w, sash: two, face: 'plain', course: 0, ...more });
const lineOf = (f: Face, edge: number): FrontPlan['lines'][number] => { const one = f.bay[0] > 1 ? [...f.X, f.corner] : [f.corner, ...f.X], pairs = f.bay[0] > 1 ? [...f.X, ...f.pair] : [...f.pair, ...f.X], small = f.bay[0] > 1 ? [6, 7] : [0, 1], bays = (w: number) => Object.fromEntries(small.map((i) => [String(i), { w }])); return { edges: [edge], at: share(one, f.L), rows: { 1: { at: share(pairs, f.L), bays: bays(0.72) }, 2: { at: share(pairs, f.L), bays: bays(0.7) } }, out: [f.bay[0] > 1 ? [5.5, 6.9, 0] : [-0.9, 0.5, 0]] } as FrontPlan['lines'][number]; };
const strip = (l: FrontPlan['lines'][number]): FrontPlan['lines'][number] => { const { out: _, ...rest } = l as { out?: unknown } & FrontPlan['lines'][number]; void _; return rest as FrontPlan['lines'][number]; };
const nine: FrontPlan = {
  house: 'context-1745', photos: ['commons:Fischerstiege 15.JPG'], shop: -1, open: true, top: TOP, drop: [0.16, TOP], wall: M.wall, trim: M.trim, sashes: M.sash,
  lines: [strip(lineOf(Fl, 8)), { edges: [0], at: [0.5], rows: shut(5) }, strip(lineOf(Fr, 1))],
  rows: [none, row9([5.5, 8.7], 5.64, 7.72, 1.08, { arch: true, face: 'rough', course: 0.4, len: 1.0, wall: M.rust, rough: M.rust }), row9([8.7, 12.1], 9.52, 11.36, 0.95, { face: 'bands', course: 0.36, wall: '#8d8477' }), row9([12.1, 17.2], 13.4, 15.55, 1.02), row9([17.2, 20.6], 17.42, 19.46, 1.02, { face: 'joints', course: 0.42, len: 1.2 }), row9([20.6, TOP], 21.85, 23.24, 1.0, { face: 'joints', course: 0.42, len: 1.2 })],
  members: placed(S, [['9l', 0], ['9lr', 0], ['9lg', 0], ['9c', 1], ['9cr', 1], ['9r', 2], ['9rr', 2], ['9rg', 2]]),
};

export const frontsD: FrontPlan[] = [nine];
export const salzgriesD: Pieces = { [`${S}9l`]: upper9(Fl), [`${S}9lr`]: run9(LG, 0, 53, Fl.bay), [`${S}9lg`]: ground9, [`${S}9c`]: chamfer, [`${S}9cr`]: run9(LC, 53, 50), [`${S}9r`]: upper9(Fr), [`${S}9rr`]: run9(LF, 50, 0, Fr.bay), [`${S}9rg`]: side9 };

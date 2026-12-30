import type { FrontMember, FrontPlan, FrontRow, Pieces } from '../plan';
import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { rosette, stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { swing } from './hoodKit';
import { all, curl, type Draw, ground, type Hole, type Pt, sprig } from './laneKit';
import * as east from './bauernmarktEast';
import { from, NONE, place } from './lineKit';

/** The three houses between Bauernmarkt and Kramergasse on both sides of the Ertlgasse: Bauernmarkt 14, that follows the bend of the street, 16 with its quoins and 18 at the Lichtensteg. */
export const pieces: Pieces = { ...east.pieces };
const CAP = 'metal#74797b', BLACK = 'sash#1d1e1f';

/** drawn lying, set upright: what runs to the right runs upwards from (x, y) */
const upright = (p: Part, x: number, y: number, draw: (q: Part) => void): void => { const q = new Part(); draw(q); const v = (i: number): V3 => [x - q.pos[i + 1], y + q.pos[i], q.pos[i + 2]]; p.detail(0.04, () => q.tint.forEach((m, i) => p.tri(m, v(i * 9), v(i * 9 + 3), v(i * 9 + 6), q.light[i]))); };
/** a bracket like a scroll that carries a ledge: its head at y, `d` out there */
const console = (p: Part, m: Mat, x: number, y: number, w: number, h: number, d: number): void => stamp(p, `eg console ${m}${w}${h}${d}`, x, y, 0, (q) => {
  const o: Pt[] = [[0, 0], [d, 0], [d, -h * 0.22], [d * 0.72, -h * 0.38], [d * 0.42, -h * 0.6], [d * 0.45, -h * 0.85], [d * 0.2, -h], [0, -h]];
  for (let i = 1; i + 1 < o.length; i++) { const [a, b] = [o[i], o[i + 1]]; q.quad(m, [-w / 2, b[1], b[0]], [w / 2, b[1], b[0]], [w / 2, a[1], a[0]], [-w / 2, a[1], a[0]]); for (const s of [-1, 1]) { const t: V3[] = [[s * w / 2, o[0][1], 0], [s * w / 2, a[1], a[0]], [s * w / 2, b[1], b[0]]]; if (s > 0) q.tri(m, t[0], t[2], t[1], 0.85); else q.tri(m, t[0], t[1], t[2], 0.85); } }
});

// ---------------------------------------------------------------- Bauernmarkt 16: cream plaster, quoins like teeth, every window with its own hood, sill and brackets
const W16 = '#c8c1ae', T16 = '#c2bba8', SASH16 = 'sash#53473b', GREY = '#b9b8b4', B16 = '#2b2c2f';
const K16 = place(2, 16.5, [2.4, 5.32, 8.25, 11.17, 14.1]), E16 = place(1, 24.68, from(2.35, 8, 2.855)), M16 = place(0, 10.9, [2.15, 4.35, 6.55, 8.75]);
/** what goes round a window: ledge on brackets and, but for the top one, a hood; first floor: scrolls carry it, a panel below */
const trim16 = (p: Part, x: number, k: number): void => stamp(p, `eg 16 ${k}`, x, [6.75, 11.05, 15.3, 19.35][k], 0, (q) => {
  const h = [2.35, 2.35, 2.3, 2.1][k]; q.box(T16, -0.84, 0.84, -0.17, 0, 0, 0.19, true); q.box(T16, -0.78, 0.78, -0.25, -0.17, 0, 0.12, true);
  if (k) for (const s of [-1, 1]) q.box(T16, s * 0.64 - 0.07, s * 0.64 + 0.07, -0.42, -0.25, 0, 0.1, true); else { q.box(T16, -0.74, 0.74, -0.86, -0.25, 0, 0.04); q.box(T16, -0.5, 0.5, -0.72, -0.38, 0.04, 0.07); q.flat('#aba48f', -0.43, 0.43, -0.66, -0.44, 0.072); for (const s of [-1, 1]) q.box(T16, s * 0.7 - 0.1, s * 0.7 + 0.1, -0.86, -0.25, 0.04, 0.1); }
  if (k === 3) return; q.box(T16, -0.72, 0.72, h + 0.12, h + 0.36, 0, 0.05); swing(q, T16, CAP, 0, h + 0.34, 1.86, 0, 0.3, 'flat', 0.22);
  if (!k) for (const s of [-1, 1]) console(q, T16, s * 0.76, h + 0.36, 0.13, 0.55, 0.24);
});
/** quoins: long and short ones in turn */
const teeth = (p: Part, m: Mat, x: number, s: 1 | -1, y0: number, y1: number): void => { const n = Math.round((y1 - y0) / 0.43), h = (y1 - y0) / n; for (let k = 0; k < n; k++) { const w = k % 2 ? 0.86 : 1.2, [a, b] = s > 0 ? [x, x + w] : [x - w, x]; if (k % 2) p.box(m, a, b, y0 + k * h + 0.05, y0 + (k + 1) * h - 0.05, 0, 0.08); else p.box(m, a, b, y0 + k * h + 0.05, y0 + (k + 1) * h - 0.05, 0, 0.17); } };
[M16, E16, K16].forEach((s, i) => { pieces[`eg16up${i}`] = (p) => { for (const x of s.xs) for (let k = 0; k < 4; k++) trim16(p, x, k); teeth(p, W16, 0, 1, 6.0, 22.4); teeth(p, W16, s.long, -1, 6.0, 22.4); }; });
const shop = (x: number, w: number, kind: Hole['kind'], o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.22, hi: 3.7, is: 'shop', kind, m: BLACK, deep: 0.32, ...o });
/** case of the rolled-up shutter over a shop window */
const roll = (p: Part, list: Pt[]): void => { for (const [x, w] of list) { p.box('#413d37', x - w / 2, x + w / 2, 2.95, 3.7, -0.31, -0.02); p.detail(0.03, () => { for (let k = 0; k < 7; k++) p.box('#37332e', x - w / 2, x + w / 2, 3.0 + k * 0.1, 3.03 + k * 0.1, -0.02, -0.01); }); } };
/** letters of the pen: strokes in units of a small letter, thick ones and thin ones */
const HAAS: Array<[number, Pt[]]> = [
  [1, [[1.5, 2.3], [1.3, 1.6], [1.0, 0.7], [0.55, 0.05], [0.05, 0.1], [0, 0.5], [0.4, 0.8]]], [0.7, [[1.5, 2.3], [0.9, 2.65], [0.45, 2.4], [0.5, 1.9], [0.95, 1.8]]], [1, [[2.65, 2.45], [2.3, 1.7], [2.0, 0.8], [1.85, 0.15], [2.15, 0]]], [0.7, [[2.65, 2.45], [2.95, 2.5], [2.9, 2.1], [2.0, 1.35], [1.1, 1.15], [0.7, 0.95]]],
  ...[2.65, 3.7].flatMap((x): Array<[number, Pt[]]> => [[0.8, [[x + 0.62, 0.85], [x + 0.3, 1], [x, 0.55], [x + 0.08, 0.05], [x + 0.35, 0.1], [x + 0.62, 0.7]]], [1, [[x + 0.68, 1], [x + 0.55, 0.3], [x + 0.65, 0], [x + 0.95, 0.25]]]]), [1, [[4.95, 0.95], [5.05, 0.6], [5.1, 0.15], [4.85, 0], [4.6, 0.12]]], [0.7, [[4.55, 0.2], [4.95, 0.95]]],
];
const haas = (p: Part, x: number, y: number, h: number): void => { for (const u of [0, 7.15]) for (const [w, o] of HAAS) stroke(p, 'sash#4a4a4d', o.map(([a, b]): Pt => [x + (u + a) * h, y + b * h]), 0.045 * w, 0.012, 3); stroke(p, 'sash#4a4a4d', ([[6.9, 0.1], [6.2, 1.1], [6.35, 1.55], [6.6, 1.3], [6.0, 0.6], [5.95, 0.15], [6.35, 0], [6.9, 0.7]] as Pt[]).map(([a, b]): Pt => [x + a * h, y + b * h]), 0.04, 0.012, 3); };
pieces.eg16low2 = all(ground(16.5, 5.7, [shop(3.35, 3.9, 'food', { enter: true, lo: 0.04 }), shop(9.8, 4.4, 'food'), { x: 14.35, w: 1.7, hi: 3.3, is: 'door', m: 'sash#3b3835', leaves: 2, deep: 0.35 }], { wall: GREY }), (p) => {
  roll(p, [[3.35, 3.9], [9.8, 4.4]]); p.detail(0.05, () => haas(p, 0.9, 4.05, 0.34));
  p.box('metal#9a9a97', 0.72, 1.22, 0.95, 3.1, 0.02, 0.04); upright(p, 1.05, 2.02, (q) => q.text('sash#5b5b5c', 'PORTA DEXTRA', 0, 0, 0.2, 0.042, 0.006, 6.0, true)); p.box('#a9a8a3', 6.0, 6.95, 1.0, 3.2, 0.02, 0.05); p.detail(0.02, () => { for (let k = 0; k < 24; k++) p.box('#8c8b86', 6.1, 6.85 - (k % 5 === 4 ? 0.3 : 0), 1.1 + k * 0.085, 1.125 + k * 0.085, 0.05, 0.053); });
  p.detail(0.1, () => { p.text('sash#e6e6e0', 'AB', 4.75, 2.45, 0.3, -0.27, 0.01, 6.2); p.text('sash#e6e6e0', 'HOF', 4.75, 2.08, 0.28, -0.27, 0.01, 6.0); p.text('sash#a85a3c', 'VINO', 4.75, 1.78, 0.2, -0.27, 0.01, 6.0); p.text('sash#a85a3c', 'THEK', 4.75, 1.52, 0.2, -0.27, 0.01, 6.0); });
});
// Ertlgasse: from the Bauernmarkt the black front goes on, then the grey one
const LONG16: Hole[] = [shop(2.6, 1.7, 'fashion2', { hi: 3.6, lo: 0.3 }), shop(5.7, 1.7, 'fashion2', { hi: 3.6, lo: 0.3 }), shop(8.8, 1.7, 'fashion2', { hi: 3.6, lo: 0.3 }), { x: 11.9, w: 1.25, hi: 2.6, is: 'door', m: 'sash#3b3835', leaves: 1, deep: 0.32 }, shop(14.7, 2.6, 'food'), shop(18.3, 2.6, 'food'), shop(21.9, 2.9, 'food')];
pieces.eg16low1 = all(ground(24.68, 5.7, LONG16, { wall: GREY }), (p) => {
  // black plaster as far as the third window
  const h = [[0, 1.75], [3.45, 4.85], [6.55, 7.95], [9.65, 10.7]]; for (const [a, b] of h) p.box(B16, a, b, 0, 5.62, 0, 0.03); for (const [a, b] of [[1.75, 3.45], [4.85, 6.55], [7.95, 9.65]]) { p.box(B16, a, b, 3.6, 5.62, 0, 0.03); p.box(B16, a, b, 0, 0.3, 0, 0.03); }
  roll(p, [[14.7, 2.6], [18.3, 2.6], [21.9, 2.9]]);
});
// Bauernmarkt: tall panes in black, the long white banner of the shop at the corner
pieces.eg16low0 = all(ground(10.9, 5.7, M16.xs.map((x, k) => shop(x - 0.1, 1.2, 'fashion2', { lo: k === 1 ? 0.04 : 0.3, hi: 3.55, enter: k === 1 })), { wall: B16 }), (p) => {
  p.box('sash#c9cac6', 9.85, 10.6, 0.6, 4.35, 0.1, 0.13); p.detail(0.05, () => { for (const [w, o] of [[1, [[0, 0], [0.25, 1], [0.2, 0.2], [0.45, 0]]], [1, [[0.55, 1], [0.6, 0], [0.85, 0.9], [1.05, 0.9], [1.0, 0.1], [1.2, 0]]], [1, [[1.35, 0.2], [1.8, 1.7], [1.55, 1.8], [1.5, 0]]], [1, [[1.95, 0.9], [1.6, 0.5], [2.0, 0]]], [1, [[2.1, 0.5], [2.5, 0.8], [2.3, 1], [2.1, 0.4], [2.4, 0], [2.7, 0.3]]], [1, [[3.3, 1], [2.9, 0.8], [2.85, 0.1], [3.2, 0.2], [3.6, 1.8], [3.35, 0.2], [3.6, 0]]]] as Array<[number, Pt[]]>) stroke(p, 'sash#26272a', o.map(([a, b]): Pt => [10.35 - b * 0.22, 1.0 + a * 0.62]), 0.045 * w, 0.133, 3); });
  p.box('metal#55585a', 9.8, 10.65, 4.35, 4.4, 0, 0.14); p.box('metal#55585a', 9.8, 10.65, 0.55, 0.6, 0, 0.14);
});
const ledge16: FrontMember[] = [0, 1].map((line): FrontMember => ({ is: 'belt', line, y: [5.55, 5.9], d: 0.26 }));
const N16: FrontPlan = {
  house: 'w109126979', photos: ['commons:Ertlgasse 07.JPG', 'commons:Ertlgasse 08.JPG', 'commons:Ertlgasse 02.JPG', 'commons:Ertlgasse 04.JPG', 'commons:Wien 01 Ertlgasse a.jpg'], shop: -1, open: true, bare: [12, 11, 10], top: 23.6, wall: W16, trim: T16, sashes: SASH16,
  lines: [{ edges: [12], at: M16.at }, { edges: [11], at: E16.at }, { edges: [10], at: K16.at }],
  rows: [NONE, ...([[5.7, 6.75, 9.1], [10.0, 11.05, 13.4], [14.3, 15.3, 17.6], [18.4, 19.35, 21.45]] as Array<[number, number, number]>).map(([a, lo, hi], k, o): FrontRow => ({ y: [a, o[k + 1]?.[0] ?? 23.6], w: 1.14, lo, hi, frame: 0.13, sill: false, head: 'none', sash: [2, 3] }))],
  members: [...ledge16, { is: 'belt', line: 2, y: [5.62, 5.74], d: 0.09, m: '#5d534c' }, { is: 'belt', y: [22.35, 22.5], d: 0.08 }, { is: 'cornice', y: [22.55, 23.6], d: 0.85, under: 'corbels', step: 0.82, roof: CAP }, ...[M16, E16, K16].flatMap((s, i) => [s.put(`eg16up${i}`), s.put(`eg16low${i}`)])] as FrontMember[],
};

// ---------------------------------------------------------------- Bauernmarkt 18: five windows to the Lichtensteg, six to the Bauernmarkt, arches with shop windows, a storey of small windows between the brackets under the eaves
const W18 = '#c4bba6', T18 = '#bbb29d', SASH18 = 'sash#54382c', WOOD18 = 'sash#7b4c2f';
const L18 = place(0, 14.24, [1.4, 3.95, 6.5, 9.05, 11.6]), S18 = place(1, 17.98, [2.35, 5.15, 7.95, 10.75, 13.55, 16.35]);
const LOW18 = [6.45, 10.5, 14.3, 17.85], H18 = [2.25, 2.1, 2.0, 1.9];
/** strips like slender pilasters with a leaf at the head and a drop at the foot, a hood on them, scrollwork under the sill */
const trim18 = (p: Part, x: number, k: number): void => stamp(p, `eg 18 ${k}`, x, LOW18[k], 0, (q) => {
  const h = H18[k], foot = k < 2 ? -0.62 : -0.14;
  for (const s of [-1, 1]) {
    q.box(T18, s * 0.68 - 0.07, s * 0.68 + 0.07, 0, h + 0.4, 0, 0.055); q.box(T18, s * 0.82 - 0.075, s * 0.82 + 0.075, foot, h + 0.4, 0, 0.1); q.box(T18, s * 0.82 - 0.1, s * 0.82 + 0.1, h - 0.1, h - 0.04, 0, 0.13, true);
    q.detail(0.05, () => { for (let j = 0; j < 3; j++) sprig(q, T18, s * 0.82, h + 0.02, Math.PI / 2 + (j - 1) * 0.6, 0.26, 0.09, 0.1, 0.05); }); q.prism(T18, [[s * 0.82 - 0.1, foot], [s * 0.82 - 0.06, foot - 0.16], [s * 0.82, foot - 0.24], [s * 0.82 + 0.06, foot - 0.16], [s * 0.82 + 0.1, foot]], 0, 0.11);
  }
  q.box(T18, -0.68, 0.68, h, h + 0.12, 0, 0.055); q.box(T18, -0.72, 0.72, h + 0.12, h + 0.4, 0, 0.03); swing(q, T18, CAP, 0, h + 0.38, 1.98, 0, 0.32, 'flat', 0.24); q.box(T18, -0.92, 0.92, -0.14, 0, 0, 0.16, true);
  if (k < 2) { q.flat('#8f866f', -0.68, 0.68, -0.6, -0.14, 0.012); q.box(T18, -0.72, 0.72, -0.62, -0.56, 0, 0.08); q.detail(0.05, () => { for (let j = 0; j < 4; j++) { const u = -0.51 + j * 0.34; curl(q, T18, u - 0.05, -0.35, 0.12, j % 2 ? 1 : -1, 0.012, 0.06); curl(q, T18, u + 0.1, -0.37, 0.09, j % 2 ? -1 : 1, 0.012, 0.06); rosette(q, T18, u + 0.17, -0.35, 0.012, 0.05); } }); }
});
/** the band under the eaves: brackets, between them small windows by the axes and square flowers */
const attic = (p: Part, long: number, xs: number[]): void => {
  const n = Math.round(long / 0.92), c = long / n; p.box(T18, 0, long, 21.0, 21.12, 0, 0.07);
  for (let k = 0; k <= n; k++) { const x = Math.min(long - 0.12, Math.max(0.12, k * c)); p.box(T18, x - 0.1, x + 0.1, 21.12, 22.0, 0, 0.09); console(p, T18, x, 22.62, 0.2, 0.62, 0.55); p.detail(0.05, () => p.box(T18, x - 0.14, x + 0.14, 21.75, 21.85, 0, 0.13)); }
  for (let k = 0; k < n; k++) { const x = (k + 0.5) * c; if (xs.some((u) => Math.abs(u - x) < c * 0.8)) { p.box(SASH18, x - 0.24, x + 0.24, 21.24, 22.02, 0, 0.012); p.flat('#2f3a42', x - 0.19, x + 0.19, 21.29, 21.97, 0.015); } else stamp(p, 'eg 18 flower', x, 21.62, 0, (q) => { q.box(T18, -0.27, 0.27, -0.3, 0.3, 0, 0.03); q.detail(0.07, () => { rosette(q, T18, 0, 0, 0.03, 0.2); for (const s of [-1, 1]) for (const t of [-1, 1]) sprig(q, T18, s * 0.1, t * 0.1, Math.atan2(t, s), 0.2, 0.1, 0.03, 0.04); }); }); }
};
[L18, S18].forEach((s, i) => { pieces[`eg18up${i}`] = (p) => { for (const x of s.xs) for (let k = 0; k < 4; k++) trim18(p, x, k); for (const y of [LOW18[1] - 0.18, LOW18[2] - 0.12, LOW18[3] - 0.12]) { const cuts = [0, ...s.xs.flatMap((x) => [x - 0.9, x + 0.9]), s.long]; for (let k = 0; k < cuts.length; k += 2) if (cuts[k + 1] - cuts[k] > 0.05) p.box(T18, cuts[k], cuts[k + 1], y, y + 0.17, 0, 0.09, true); } attic(p, s.long, s.xs); }; });
const arch18 = (x: number, w: number, kind: Hole['kind'], enter = false, o: Partial<Hole> = {}): Hole => ({ x, w, lo: enter ? 0.04 : 0.1, hi: 4.35, arch: true, is: 'shop', kind, m: WOOD18, enter, deep: 0.24, ...o });
/** mouldings of the arches: a ring round each and a ledge at its foot, a black head with the name, a base board of wood */
const arcade = (p: Part, long: number, x0: number, list: Hole[], name: boolean): void => {
  const s = (o: Hole): number => o.hi - o.w / 2; let u = x0; for (const o of [...list, { x: long + 1, w: 2 } as Hole]) { const v = o.x - o.w / 2; if (v - u > 0.05) p.box(T18, u, v, 3.55, 3.7, 0, 0.07, true); u = o.x + o.w / 2; }
  for (const o of list) {
    p.arc(T18, o.x, s(o), o.w / 2 + 0.22, o.w / 2 + 0.32, 0, 0.05, 0, Math.PI, 16); if (!name || o.is !== 'shop') continue;
    p.arc('sash#17181a', o.x, s(o), 0, o.w / 2 - 0.07, -0.16, -0.14, 0, Math.PI, 16); p.box(WOOD18, o.x - o.w / 2, o.x + o.w / 2, s(o) - 0.06, s(o) + 0.05, -0.24, -0.1); if (!o.enter) p.box(WOOD18, o.x - o.w / 2, o.x + o.w / 2, 0.1, 0.72, -0.24, -0.1);
    p.detail(0.05, () => { p.text('sash#e9e9e4', 'Glamour', o.x, s(o) + 0.2, 0.17, -0.138, 0.005, 5.8, true); p.text('sash#a98a4a', 'EXCLUSIV', o.x, s(o) + 0.07, 0.07, -0.138, 0.004, 6.2); });
  }
};
const A18: Hole[] = [arch18(6.65, 1.3, 'gift'), arch18(9.05, 1.36, 'gift', true), arch18(11.55, 1.42, 'gift')], C18: Hole[] = [...S18.xs.slice(0, 5).map((x): Hole => arch18(x, 1.4, x < 9 ? 'gift' : 'hair', x > 13)), { x: 16.35, w: 1.3, hi: 4.3, arch: true, is: 'gate', m: 'sash#4d4a45', leaves: 2, deep: 0.3 }];
// Lichtensteg: left of the arches the cutler's shop in grey sheet steel
pieces.eg18low0 = all(ground(14.24, 5.4, [{ x: 2.75, w: 4.7, lo: 0.3, hi: 2.45, is: 'shop', kind: 'generic2', m: 'sash#8b8c8e', enter: true, deep: 0.2 }, ...A18], { wall: W18, foot: 0.6, footM: '#a79f8f', footD: 0.03 }), (p) => {
  arcade(p, 14.24, 5.3, A18, true); p.box('#c3c3bf', 0.05, 5.25, 3.45, 5.0, 0, 0.08); p.box('#77787c', 0.05, 5.25, 2.45, 3.45, 0, 0.2); p.box('#77787c', 0.05, 0.4, 0, 2.45, 0, 0.12); p.box('#77787c', 5.1, 5.25, 0, 2.45, 0, 0.12);
  p.detail(0.05, () => { p.text('sash#46527e', 'Bestens Kniffe', 2.7, 2.8, 0.3, 0.2, 0.02, 6, true); });
  p.box('#cfcfca', 0.35, 2.1, 3.85, 4.4, 0.08, 0.9); p.on([0.35, 0.9], [2.1, 0.9], (q) => q.detail(0.05, () => { q.text('sash#2f7f80', 'ALESSI', 0.88, 3.93, 0.26, 0, 0.01, 6.2); q.text('sash#3f4a52', 'OFFICINA', 0.88, 4.24, 0.09, 0, 0.01, 7); }));
});
pieces.eg18low1 = all(ground(17.98, 5.4, C18, { wall: W18, foot: 0.6, footM: '#a79f8f', footD: 0.03 }), (p) => { arcade(p, 17.98, 0, C18, true); p.box('metal#6f6f6d', 0.35, 1.15, 0.95, 2.35, 0, 0.16); p.box('sash#8c3b2c', 0.42, 1.08, 1.02, 2.28, 0.16, 0.165); p.detail(0.05, () => { p.box('sash#cfc9be', 0.42, 1.08, 1.02, 1.5, 0.165, 0.17); p.text('sash#a23327', 'MDuF', 0.75, 1.2, 0.17, 0.17, 0.004, 6); }); });
/** red pennant that stands out from the wall */
const pennant = (p: Part): void => { for (const [a, b] of [[0.2, 1.2], [1.2, 0.2]]) p.on([a < b ? -0.02 : 0.02, a], [a < b ? -0.02 : 0.02, b], (q, w) => { q.prism('cloth#a83a2c', a < b ? [[0, 0], [w, 0], [w, 1.95], [0, 2.75]] : [[0, 0], [w, 0], [w, 2.75], [0, 1.95]], -0.01, 0); q.detail(0.06, () => upright(q, 0.72, 1.0, (r) => r.text('sash#e6ddd2', 'MDuF', 0, 0, 0.42, 0.004, 0.004, 5.8))); }); p.limb('metal#3a3b3c', [0, 2.75, 0], [0, 1.95, 1.22], 0.018, 0.018, 5); p.limb('metal#3a3b3c', [0, 0, 0], [0, 0, 1.22], 0.018, 0.018, 5); };
pieces.eg18flag = (p, at) => stamp(p, 'eg pennant', at.x0, at.y, 0, pennant);
const N18: FrontPlan = {
  house: 'context-94', photos: ['commons:Bauernmarkt 11.JPG', 'commons:Bauernmarkt 20.JPG', 'commons:Ertlgasse 08.JPG'], shop: -1, open: true, bare: [10, 0, 1], top: 23.6, wall: W18, trim: T18, sashes: SASH18,
  lines: [{ edges: [10, 0], at: L18.at }, { edges: [1], at: S18.at }],
  rows: [NONE, ...LOW18.map((lo, k): FrontRow => ({ y: [[5.4, 9.65, 13.7, 17.4][k], [9.65, 13.7, 17.4, 23.6][k]], w: 1.2, lo, hi: lo + H18[k], frame: 0, sill: false, head: 'none', sash: [1, 2] }))],
  members: [{ is: 'belt', y: [5.2, 5.6], d: 0.3 }, { is: 'cornice', y: [22.6, 23.6], d: 0.85, under: 'none', roof: '#97907f' }, ...[L18, S18].flatMap((s, i) => [s.put(`eg18up${i}`), s.put(`eg18low${i}`)]), L18.put('eg18flag', 10.35, 6.1), S18.put('eg18flag', 17.4, 6.1), { is: 'sign', line: 0, at: L18.on(12.95), y: 4.9, sign: { w: 1.5, h: 0.72, s: ['Glamour', 'EXCLUSIV'], m: '#d9dad6', ink: '#26272a' } }] as FrontMember[],
};

// ---------------------------------------------------------------- Bauernmarkt 14: nearly white, along the bend of the street with a middle part on brackets, to the Kramergasse eight plain axes
const W14 = '#d0cec7', T14 = '#cbc9c1', WHITE = 'sash#dcdbd4', INK = '#25272b';
const R14 = place(0, 6.32, [1.75, 4.55]), K14 = place(1, 23.74, from(2.25, 8, 2.75)), E14 = place(2, 24.71, from(2.3, 8, 2.875)), A14 = place(3, 7.65, [1.75, 3.95, 6.2]), M14 = place(4, 8.73, [2.0, 4.365, 6.73]), C14 = place(5, 7.75, [1.45, 3.75, 6.0]);
const LO14 = [7.15, 12.15, 16.75, 20.95], HI14 = [9.9, 14.65, 19.05, 22.95];
/** smooth blocks in courses at a corner */
const corner = (p: Part, x: number, s: 1 | -1, y0: number, y1: number, z = 0): void => { const n = Math.round((y1 - y0) / 0.47), h = (y1 - y0) / n; for (let k = 0; k < n; k++) { const w = k % 2 ? 0.78 : 1.02, [a, b] = s > 0 ? [x, x + w] : [x - w, x]; p.box(W14, a, b, y0 + k * h + 0.025, y0 + (k + 1) * h - 0.025, z, z + 0.055); } };
/** the ledges between the storeys: from, to, how far in front of the wall */
const belts14 = (p: Part, a: number, b: number, z: number, list: Array<[number, number, number]>): void => { for (const [y, h, d] of list) { p.box(T14, a, b, y - h, y - h * 0.45, z, z + d * 0.6, true); p.box(T14, a, b, y - h * 0.45, y, z, z + d, true); p.box(CAP, a, b, y, y + 0.03, z, z + d + 0.02, true); } };
const PLAIN14: Array<[number, number, number]> = [[10.55, 0.3, 0.17], [11.85, 0.22, 0.14], [15.6, 0.3, 0.2], [16.45, 0.2, 0.13], [20.5, 0.28, 0.17]];
/** flat hood over a window of the second floor; on brackets over the first and third to the Bauernmarkt */
const hood14 = (p: Part, x: number, y: number, z: number, foot: boolean): void => stamp(p, `eg 14 hood ${foot}`, x, y, z, (q) => { q.box(T14, -0.74, 0.74, 0, 0.24, 0, 0.04); swing(q, T14, CAP, 0, 0.22, 1.86, 0, 0.28, 'flat', 0.2); if (foot) for (const s of [-1, 1]) console(q, T14, s * 0.76, 0.24, 0.12, 0.42, 0.2); });
/** a head in a round frame between two small griffins */
const medal14 = (p: Part, x: number, y: number, z: number): void => stamp(p, 'eg 14 medal', x, y, z, (q) => {
  q.arc(T14, 0, 0, 0.2, 0.27, 0, 0.05, 0, Math.PI * 2, 16); q.arc('#c0beb5', 0, 0, 0, 0.2, 0, 0.012, 0, Math.PI * 2, 14); q.detail(0.07, () => { q.curve(() => { q.ball(T14, [0.0, 0.03, 0.03], [0.09, 0.11, 0.06], 8); q.ball(T14, [0, -0.13, 0.02], [0.13, 0.06, 0.05], 7); }); });
  for (const s of [-1, 1]) { q.box(T14, s * 0.62 - 0.27, s * 0.62 + 0.27, -0.25, 0.25, 0, 0.03); q.detail(0.06, () => { curl(q, T14, s * 0.5, -0.02, 0.12, s, 0.03, 0.08); sprig(q, T14, s * 0.62, -0.1, Math.PI / 2 - s * 0.35, 0.32, 0.16, 0.03, 0.06); sprig(q, T14, s * 0.55, -0.14, s > 0 ? 0 : Math.PI, 0.25, 0.1, 0.03, 0.05); rosette(q, T14, s * 0.74, 0.12, 0.03, 0.06); }); }
});
const heads = (p: Part, xs: number[], z: number, street: boolean): void => { for (const x of xs) { hood14(p, x, HI14[1] + 0.18, z, street); if (street) { hood14(p, x, HI14[0] + 0.02, z, true); hood14(p, x, HI14[2] + 0.16, z, false); } } };
pieces.eg14up0 = (p) => { belts14(p, 0, 6.32, 0, PLAIN14); heads(p, R14.xs, 0, false); };
pieces.eg14up1 = (p) => { belts14(p, 0, 23.74, 0, PLAIN14); heads(p, K14.xs, 0, false); for (const [a, b] of [[6.35, 10.2], [12.0, 15.3], [16.5, 20.2], [20.55, 23.4]]) { corner(p, 23.74, -1, a, b); corner(p, 0, 1, a, b); } };
pieces.eg14up2 = (p) => { belts14(p, 0, 24.71, 0, PLAIN14); heads(p, E14.xs, 0, false); for (const [a, b] of [[6.35, 10.2], [12.0, 15.3], [16.5, 20.2], [20.55, 23.4]]) { corner(p, 24.71, -1, a, b); corner(p, 0, 1, a, b); } };
const side14 = (s: typeof A14, left: boolean): Draw => (p) => { belts14(p, 0, s.long, 0, PLAIN14); heads(p, s.xs, 0, true); for (const x of s.xs) medal14(p, x, 11.12, 0); for (const [a, b] of [[6.35, 10.2], [12.0, 15.3], [16.5, 20.2], [20.55, 23.4]]) corner(p, left ? 0 : s.long, left ? 1 : -1, a, b); };
pieces.eg14up3 = side14(A14, true); pieces.eg14up5 = side14(C14, false);
// the middle part stands 0.35 m in front of the others, on five brackets like rolls; pilasters with leaves in the third storey
const Z14 = 0.35, F14 = 8.73;
pieces.eg14up4 = (p) => {
  belts14(p, -0.04, F14 + 0.04, Z14, [[10.75, 0.4, 0.24], [11.85, 0.22, 0.14], [15.75, 0.4, 0.24], [16.45, 0.2, 0.13], [20.55, 0.36, 0.22]]); for (const x of M14.xs) { p.box(T14, x - 0.95, x + 0.95, 10.9, 11.55, Z14, Z14 + 0.035); hood14(p, x, HI14[1] + 0.18, Z14, true); }
  for (const [a, b] of [[6.35, 10.3], [12.0, 15.3]]) { corner(p, 0, 1, a, b, Z14); corner(p, F14, -1, a, b, Z14); }
  for (const x of [0.5, 3.18, 5.55, F14 - 0.5]) stamp(p, 'eg 14 pilaster', x, 16.5, Z14, (q) => { q.box(T14, -0.3, 0.3, 0, 0.3, 0, 0.12); q.box(T14, -0.25, 0.25, 0.3, 3.1, 0, 0.08); q.box(T14, -0.34, 0.34, 3.55, 3.7, 0, 0.16, true); q.detail(0.07, () => { for (let k = 0; k < 5; k++) sprig(q, T14, 0, 3.08, Math.PI / 2 + (k - 2) * 0.42, 0.46, 0.15, 0.08, 0.07); for (const s of [-1, 1]) curl(q, T14, s * 0.22, 3.44, 0.09, s, 0.08, 0.17); }); });
  p.box(W14, 0, F14, 5.45, 6.0, 0, Z14 + 0.02, true); for (const x of [0.3, 2.3, 4.365, 6.43, F14 - 0.3]) stamp(p, 'eg 14 roll', x, 5.45, 0, (q) => { q.curve(() => { const n = 8, r = 0.24; for (let k = 0; k < n; k++) { const [a, b] = [(-k / n) * Math.PI, (-(k + 1) / n) * Math.PI].map((t): Pt => [0.24 + Math.cos(t) * r * 1.0, Math.sin(t) * r]); q.quad(T14, [-0.26, b[1], b[0]], [0.26, b[1], b[0]], [0.26, a[1], a[0]], [-0.26, a[1], a[0]]); } }); });
};
const dark14 = (x: number, w: number, kind: Hole['kind'], o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.25, hi: 4.35, is: 'shop', kind, m: 'sash#4d4f50', deep: 0.3, ...o });
/** a board of pale glass at the head of a shop window */
const glassBoard = (p: Part, x: number, w: number, s: string, t: string): void => { p.box('sash#b9cbc3', x - w / 2 + 0.06, x + w / 2 - 0.06, 3.35, 4.28, -0.2, -0.17); p.detail(0.04, () => { p.text('sash#2b2d2e', s, x, 3.75, 0.24, -0.168, 0.004, 6.1); p.text('sash#4a4d4e', t, x, 3.55, 0.1, -0.168, 0.003, 5.8); }); };
/** plaster with fine upright grooves */
const comb = (p: Part, a: number, b: number, y0: number, y1: number): void => p.detail(0.03, () => { for (let x = a + 0.06; x < b - 0.04; x += 0.12) p.flat('#aeaca5', x, x + 0.022, y0, y1, 0.004); });
pieces.eg14low0 = ground(6.32, 6.0, [{ x: 3.2, w: 2.2, hi: 3.2, is: 'gate', m: 'sash#4a443c', leaves: 2, deep: 0.35 }], { wall: W14, foot: 0.5, footM: '#8e8c86' });
pieces.eg14low1 = all(ground(23.74, 6.0, [{ x: 2.6, w: 1.7, hi: 3.0, is: 'door', m: 'sash#4a443c', leaves: 2, deep: 0.35 }, dark14(6.6, 3.6, 'art'), dark14(14.4, 3.6, 'men', { enter: true, lo: 0.04 }), dark14(19.9, 3.7, 'men')], { wall: W14, foot: 0.45, footM: '#8e8c86' }), (p) => { for (const [a, b] of [[8.6, 12.4], [16.4, 17.9], [21.9, 23.6]]) comb(p, a, b, 0.5, 5.6); glassBoard(p, 14.4, 3.6, 'DAS HEMD', 'HERRENHEMDEN NACH MASS'); });
pieces.eg14low2 = all(ground(24.71, 6.0, [dark14(3.6, 2.6, 'men'), dark14(8.2, 1.8, 'generic2'), { x: 11.6, w: 1.2, hi: 2.7, is: 'door', m: 'sash#3a3c3e', leaves: 1, deep: 0.3 }, dark14(15.2, 2.3, 'art'), dark14(18.6, 2.3, 'art'), dark14(22.0, 2.3, 'art')], { wall: W14 }), (p) => { const h = [[12.9, 14.05], [16.35, 17.45], [19.75, 20.85], [23.15, 24.71]]; for (const [a, b] of h) p.box(INK, a, b, 0, 5.72, 0, 0.03); for (const x of [15.2, 18.6, 22.0]) p.box(INK, x - 1.15, x + 1.15, 4.35, 5.72, 0, 0.03); comb(p, 0.1, 2.2, 0.1, 5.6); });
// Bauernmarkt: smooth black slabs, a gallery, the white passage with a round arch, then tall shop windows under the brackets
pieces.eg14low3 = all(ground(7.65, 6.0, [dark14(2.75, 3.0, 'art', { hi: 4.28 }), { x: 6.45, w: 1.55, hi: 4.0, arch: true, is: 'open', deep: 0.3 }], { wall: INK }), (p) => {
  glassBoard(p, 2.75, 3.0, 'PREISS FINE ARTS', 'photographers limited editions'); for (const [a, b, c, d] of [[1.15, 4.35, 4.28, 4.4], [1.15, 1.25, 0, 4.4], [4.25, 4.35, 0, 4.4]]) p.box('metal#8d8e8c', a, b, c, d, 0, 0.05);
  const w: Win = { x: 6.45, w: 1.55, lo: 0, hi: 4.0, arch: true }; p.wall('#cfcec9', 4.85, 7.6, 0, 4.4, [w], 0.03, 0.05); p.flat('#cbcac5', 5.67, 7.23, 0, 4.0, -0.29); p.box('#c4c3be', 5.67, 7.23, 0, 0.02, -0.29, 0.03); p.box('sash#232425', 5.75, 6.55, 0.95, 2.65, -0.29, -0.24); p.detail(0.05, () => { for (let k = 0; k < 6; k++) p.box('sash#8b8d8c', 5.85 + (k % 2) * 0.33, 6.1 + (k % 2) * 0.33, 1.15 + Math.floor(k / 2) * 0.46, 1.5 + Math.floor(k / 2) * 0.46, -0.24, -0.236); });
  for (const [a, b, c, d] of [[4.78, 7.65, 4.4, 4.5], [4.78, 4.86, 0, 4.5]]) p.box('metal#8d8e8c', a, b, c, d, 0, 0.07);
});
pieces.eg14low4 = ground(F14, 6.0, [dark14(1.75, 2.1, 'fashion'), dark14(4.365, 2.1, 'fashion', { enter: true, lo: 0.04 }), dark14(6.98, 2.1, 'fashion')], { wall: INK });
pieces.eg14low5 = ground(7.75, 6.0, [dark14(1.5, 1.7, 'home'), dark14(3.8, 1.7, 'home', { enter: true, lo: 0.04 }), dark14(6.1, 1.7, 'home')], { wall: INK });
const N14: FrontPlan = {
  house: 'r2473095', photos: ['commons:Ertlgasse 08.JPG', 'commons:Ertlgasse 03.JPG', 'commons:Ertlgasse 04.JPG', 'commons:Wien 01 Ertlgasse a.jpg', 'commons:Bauernmarkt 20.JPG', 'commons:Bauernmarkt 21.JPG'], shop: -1, open: true, bare: [6, 4, 3, 2, 1, 0], top: 24.6, wall: W14, trim: T14, sashes: WHITE,
  lines: [{ edges: [6], at: R14.at }, { edges: [4], at: K14.at }, { edges: [3], at: E14.at }, { edges: [2], at: A14.at }, { edges: [1], at: M14.at, out: [[M14.on(0.04), M14.on(F14 - 0.04), Z14]] }, { edges: [0], at: C14.at }],
  rows: [NONE, ...LO14.map((lo, k): FrontRow => ({ y: [[6.0, 11.4, 16.0, 20.2][k], [11.4, 16.0, 20.2, 24.6][k]], w: 1.18, lo, hi: HI14[k], frame: 0.14, sill: false, head: 'none', sash: [2, 3] }))],
  members: [{ is: 'belt', y: [5.95, 6.3], d: 0.28 }, { is: 'cornice', y: [23.5, 24.6], d: 0.72, under: 'corbels', step: 0.56, roof: CAP }, ...[R14, K14, E14, A14, M14, C14].flatMap((s, i) => [s.put(`eg14up${i}`), s.put(`eg14low${i}`)])] as FrontMember[],
};
export const fronts: FrontPlan[] = [N14, N16, N18, ...east.fronts];

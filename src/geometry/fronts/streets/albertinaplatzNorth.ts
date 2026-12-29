import type { Pt2 } from '../../../types';
import { bend } from '../../heroes/eastKit';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { basket, crown, glazed, high, key, ledge, pierced, plinth, slope, stony, throat, type Gap, type Shop } from './kaerntnerPieces';
import { garland, husks } from './neuerMarktPieces';

/** Houses north of Albertinaplatz, in Führichgasse, Tegetthoffstraße and Gluckgasse, in metres of their front: x from its left end, y above the pavement, the wall at z = 0. */

/** smooth line through points, `n` pieces between two of them */
const smooth = (o: Pt2[], n = 2): Pt2[] => o.flatMap((b, i): Pt2[] => {
  if (i + 1 === o.length) return [b]; const [a, c, d] = [o[Math.max(0, i - 1)], o[i + 1], o[Math.min(o.length - 1, i + 2)]];
  return Array.from({ length: n }, (_, k): Pt2 => { const t = k / n, f = (j: 0 | 1): number => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); return [f(0), f(1)]; });
});
/** neon writing: a tube of white glass on the edge of a dark channel; strokes in metres round (x, y) */
export function script(p: Part, strokes: Pt2[][], x: number, y: number, k: number, d = 0.13): void {
  p.detail(0.05, () => { for (const s of strokes) { const o = smooth(s).map(([u, v]): Pt2 => [x + u * k, y - v * k]), w = 0.03;
    for (let i = 0; i + 1 < o.length; i++) { const [a, b] = [o[i], o[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, [n, m] = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w], c = '#4b4540';
      p.quad(c, [a[0] + n, a[1] + m, 0.02], [b[0] + n, b[1] + m, 0.02], [b[0] + n, b[1] + m, d], [a[0] + n, a[1] + m, d]); p.quad(c, [a[0] - n, a[1] - m, d], [b[0] - n, b[1] - m, d], [b[0] - n, b[1] - m, 0.02], [a[0] - n, a[1] - m, 0.02]); p.quad('glow#f1efe8', [a[0] - n, a[1] - m, d], [b[0] - n, b[1] - m, d], [b[0] + n, b[1] + m, d], [a[0] + n, a[1] + m, d]); } } });
}

// ---------------------------------------------------------------- Führichgasse 8, Café Tirolerhof

const OCHRE: Mat = '#c5ab80', OTRIM: Mat = '#c9b088', PLAIN: Mat = '#bca377', GREY8: Mat = '#9c9c98', RED8: Mat = 'sash#5f2a24', IRON8: Mat = 'iron#23211f';
const five = (s: string, dx: number, dy: number, k: number): Pt2[] => s.split(' ').map((q): Pt2 => { const [a, b] = q.split(',').map(Number); return [dx + a / k, dy + b / k]; });
const T5 = (s: string): Pt2[] => five(s, 170 - 342, 155 - 227, 5), T4 = (s: string): Pt2[] => five(s, 200 - 342, 175 - 227, 4), TIROLERHOF: Pt2[][] = [
  T5('135,210 90,218 50,200 33,165 45,120 85,80 150,62 230,62 310,75 390,80 440,78 500,62'), T5('275,110 245,150 220,230 190,310 150,355 110,368 70,355 38,325'),
  T5('215,335 265,300 320,240 305,290 290,340 310,362 345,360 390,330 440,250 425,310 410,368 440,320 470,260 500,220 495,250 510,285 548,284'), T5('340,185 355,176 368,188 358,202 342,198 340,185'),
  T4('240,155 290,155 330,140 365,108 335,135 325,175 345,207 380,206 410,175 412,125 390,104 385,122 420,145 480,135 540,110 590,65 588,38 555,42 510,90 480,160 490,205 520,210 560,185 620,165 655,130 640,110 600,125 570,165 585,205 620,213 670,190 745,115 710,215 745,165 785,100 775,130 800,155 835,150 885,100 925,45 910,22 885,45 850,130 815,210 850,150 890,110 910,115 895,180 915,210 950,200 985,160'),
  T4('1060,100 1010,110 980,155 990,195 1025,208 1065,180 1075,130 1060,100 1050,115 1085,140 1140,125 1195,85 1240,35 1225,12 1195,35 1160,110 1135,200 1120,260 1140,282 1165,250 1170,190 1150,150 1180,160 1215,155'),
];
const C5 = (s: string): Pt2[] => five(s, 0, 0, 5).map(([a, b]): Pt2 => [a - 68, b - 62 - (a - 68) * 0.12]), CAFE: Pt2[][] = [
  C5('170,190 210,195 245,170 265,110 240,60 190,60 130,110 95,190 100,270 140,335 180,345 230,320 260,282 300,278 268,276 232,315 240,350 275,345 302,305 308,268 292,330 310,358 345,340 400,270 440,195 425,178 395,210 370,300 350,400 350,450 370,460 390,420 390,350 375,330 410,340 450,320 500,305 508,290 480,285 450,320 445,360 465,390 500,390'),
];
/** iron box with red flowers before a window */
export function flowers(p: Part, x0: number, x1: number, y: number, z = 0): void {
  p.box('iron#2b2a28', x0, x1, y, y + 0.2, z, z + 0.2); p.detail(0.09, () => { const n = Math.round((x1 - x0) / 0.13); for (let i = 0; i < n; i++) { const h = Math.abs(Math.sin(i * 12.9 + x0) * 43758.5) % 1, x = x0 + ((i + 0.5) * (x1 - x0)) / n; p.ball('#4f6a3c', [x, y + 0.24 + h * 0.05, z + 0.11], [0.09, 0.1, 0.1], 5); if (i % 3 !== 1) p.ball(h > 0.3 ? '#b23a32' : '#c9686a', [x + 0.02, y + 0.33 + h * 0.06, z + 0.13 + h * 0.05], 0.05, 5); } });
}
/** window of the café: stone below, dark frame, box of flowers */
function cafe(p: Part, o: Gap, shop: Shop): void { glazed(p, shop, o.x - o.w / 2, o.x + o.w / 2, o.lo, o.hi, -0.26, 'metal#241f1c', o.w > 2 ? 2 : 1); p.box('metal#241f1c', o.x - o.w / 2, o.x + o.w / 2, 2.0, 2.06, -0.26, -0.18); flowers(p, o.x - o.w / 2 + 0.06, o.x + o.w / 2 - 0.06, o.lo, -0.2); }
/** smooth band over the ground floor, plinth of grey stone */
function foot8(p: Part, L: number, gaps: Gap[]): void {
  pierced(p, PLAIN, 0, L, -0.5, 4.72, gaps, 0.3); for (const o of gaps) if (o.lo > 0.5) { p.box(GREY8, o.x - o.w / 2, o.x + o.w / 2, o.lo - 0.1, o.lo, -0.3, 0.1); }
  plinth(p, GREY8, 0, L, 0.86, 0.09, gaps.filter((o) => o.lo < 0.2)); ledge(p, OTRIM, 0, L, 0, [[0, 4.6], [0.06, 4.66], [0.14, 4.82], [0.18, 4.9], [0.18, 4.96], [0, 5.02]]);
}
/** flowers over the window of the piano nobile, quoins at the ends, keys and heads in the storeys below: what the plan has no words for */
function upper8(p: Part, axes: number[], ends: number[]): void {
  for (const x of axes) {
    key(p, OTRIM, x, 7.1); p.prism(OTRIM, [[x - 0.16, 9.98], [x + 0.16, 9.98], [x + 0.26, 10.72], [x - 0.26, 10.72]], 0, 0.14);
    p.detail(0.1, () => { for (const s of [-1, 1]) { const u = x + s * 0.5; p.prism(OTRIM, s > 0 ? [[u - 0.06, 9.98], [u + 0.24, 9.98], [u + 0.42, 10.6], [u + 0.02, 10.6]] : [[u - 0.24, 9.98], [u + 0.06, 9.98], [u - 0.02, 10.6], [u - 0.42, 10.6]], 0, 0.06); } });
    for (const s of [-1, 1]) husks(p, OTRIM, x + s * 0.74, 14.3, 1.5);
    for (const s of [-1, 1]) shield(p, OTRIM, x + s * 0.55, 23.1, 0.02, 0.22, 0.34);
  }
  for (const x of ends) for (const [y0, y1] of [[12.3, 15.7], [16.7, 19.8], [20.9, 23.2]]) { const n = Math.round((y1 - y0) / 0.42); for (let k = 0; k < n; k++) p.box(OTRIM, x - 0.26, x + 0.26, y0 + k * 0.42, y0 + k * 0.42 + 0.36, 0, 0.07, true); }
}
/** stone balcony of the first window beside the corner, on scrolls, its slab swinging out towards the corner */
function perch8(p: Part, x0: number, x1: number, s: 1 | -1): void {
  stony(p, OTRIM, x0, x1, 11.45, 0.75, [s > 0 ? x0 + 0.35 : x1 - 0.35], 1.7, 0.85, 2); for (let k = 0; k < 6; k++) { const x = x0 + 0.5 + (k * (x1 - x0 - 1)) / 5; p.arc(OTRIM, x, 11.86, 0.09, 0.19, 0.5, 0.62, 0, Math.PI * 2, 10); }
}
export function side8(p: Part, L: number, axes: number[]): void {
  const last = axes[axes.length - 1]; upper8(p, axes, [0.36, (axes[0] + axes[1]) / 2, (last + axes[axes.length - 2]) / 2, L - 0.36]); perch8(p, last - 1.4, L - 0.1, 1); slopes8(p, 0, L + 0.2);
  const wide = 1.75, gaps: Gap[] = axes.slice(1).map((x) => ({ x, w: wide, lo: 0.92, hi: 3.5 })), gate: Gap = { x: axes[0], w: 1.75, lo: 0, hi: 3.5 }; foot8(p, L, [gate, ...gaps]);
  gaps.forEach((o) => cafe(p, o, { kind: 'cafe', from: axes[1] - 1, width: L - axes[1], seed: 0.42 }));
  // gate between piers with scrolls, over it a window among vases under a swung hood
  const x = gate.x; throat(p, PLAIN, '#8d8b86', x - 0.87, x + 0.87, 3.5, -0.3, -1.1); glazed(p, { kind: 'hotel', from: x - 1, width: 2, seed: 0.3 }, x - 0.87, x + 0.87, 0.02, 3.5, -1.08, 'sash#4a2f22', 2, [0, 1], 0.12);
  for (const s of [-1, 1]) { const u = x + s * 1.14; p.box(OCHRE, u - 0.24, u + 0.24, -0.5, 2.9, 0, 0.3, true); p.box(GREY8, u - 0.27, u + 0.27, -0.5, 0.86, 0, 0.34, true); bracket(p, OTRIM, u, 2.9, 3.75, 0, 0.62, 0.42); p.box(OCHRE, u - 0.26, u + 0.26, 3.75, 4.6, 0, 0.4, true); p.arc(OTRIM, u, 4.18, 0, 0.17, 0.4, 0.44, 0, Math.PI * 2, 10); }
  p.box(OCHRE, x - 0.9, x + 0.9, 3.75, 4.6, 0, 0.26); p.box(OTRIM, x - 0.62, x + 0.62, 3.95, 4.4, 0.26, 0.3); ledge(p, OTRIM, x - 1.42, x + 1.42, 0.4, [[0, 4.55], [0.1, 4.65], [0.26, 4.8], [0.26, 4.92], [-0.35, 5.05]]);
  for (const s of [-1, 1]) { const u = x + s * 1.0; p.box(OTRIM, u - 0.24, u + 0.24, 5.0, 5.3, 0, 0.42, true); p.urn(OTRIM, u, 5.3, 0.22, 1.05); p.pilaster(OTRIM, u, 0.34, 5.1, 7.0, 0, 0.12); } p.hood(OTRIM, x, 1.2, 7.12, 0, 2, 0.4, 0.5); mask(p, OTRIM, x, 7.45, 0.2, 0.5, true);
  script(p, TIROLERHOF, axes[4] + 0.6, 4.12, 0.0126);
  // enamel plate with the name of the street
  p.box('#27406f', L - 1.55, L - 0.65, 4.2, 4.48, 0, 0.03); p.text('#e9e9e4', 'Führichgasse', L - 1.1, 4.29, 0.1, 0.031, 0, 6.2);
}
/** roof over the cornice: a dark gutter, the start of the slates */
function slopes8(p: Part, x0: number, x1: number): void { slope(p, x0, x1, 25.5, 0.6, 26.9, -1.4); p.box('metal#4c4a46', x0, x1, 25.46, 25.58, 0.55, 1.02); }
export function east8(p: Part, L: number, axes: number[]): void {
  upper8(p, axes, [0.36, (axes[0] + axes[1]) / 2, L - 0.36]); perch8(p, 0.1, axes[0] + 1.4, -1); slopes8(p, -0.2, L);
  const gaps: Gap[] = [{ x: 1.75, w: 1.7, lo: 0.92, hi: 3.5 }, { x: 5.3, w: 1.5, lo: 0, hi: 2.95 }, { x: 8.05, w: 1.35, lo: 0.92, hi: 3.5 }, { x: 12.0, w: 5.1, lo: 0, hi: 3.7 }]; foot8(p, L, gaps);
  const room: Shop = { kind: 'cafe', from: 0.8, width: 8, seed: 0.42 }; cafe(p, gaps[0], room); cafe(p, gaps[2], room);
  const d = gaps[1].x; for (const s of [-1, 1]) p.box(OCHRE, d + s * 1.0 - 0.25, d + s * 1.0 + 0.25, 0.8, 3.5, 0, 0.12); p.box(OCHRE, d - 1.25, d + 1.25, 2.95, 3.5, 0, 0.12); ledge(p, OTRIM, d - 1.3, d + 1.3, 0.12, [[0, 3.42], [0.12, 3.52], [0.2, 3.66], [0.2, 3.72], [0, 3.78]]); throat(p, PLAIN, '#8d8b86', d - 0.75, d + 0.75, 2.95, -0.3, -1.0); glazed(p, room, d - 0.75, d + 0.75, 0.02, 2.95, -0.98, 'metal#232120', 2, [0, 1], 0.1);
  script(p, TIROLERHOF, 5.2, 4.12, 0.0118); p.box('#27406f', 0.8, 1.7, 4.2, 4.48, 0, 0.03); p.text('#e9e9e4', 'Tegetthoffstraße', 1.25, 4.29, 0.085, 0.031, 0, 6.2);
  // dealer in coins and stamps
  const [a, b] = [9.45, 14.55], k: Mat = 'metal#26241f'; glazed(p, { kind: 'antiques', from: a, width: b - a, seed: 0.7 }, a + 0.15, b - 0.15, 0.55, 3.0, -0.22, k, 4, [], 0.07); p.box(k, a, b, -0.5, 0.55, -0.3, 0.05); p.box(k, a, b, 3.0, 3.72, -0.3, 0.14); for (const x of [a, b]) p.box(k, x - 0.02 - (x === b ? 0.15 : 0), x + 0.02 + (x === a ? 0.15 : 0), -0.5, 3.0, -0.3, 0.06); p.box('#ece9e0', a + 0.45, b - 0.2, 3.12, 3.6, 0.14, 0.2); p.text('#23211f', 'MÜNZEN BRIEFMARKEN', (a + b) / 2 + 0.12, 3.24, 0.27, 0.201, 0, 6.4, true);
}
/** the corner, cut off, a storey higher in its cornice: consoles with lions' heads carry a balcony of wrought iron, on top a cut pyramid */
export function corner8t(p: Part, L: number): void {
  const c = L / 2, o: Gap = { x: c, w: 2.15, lo: 0.92, hi: 3.5 }; foot8(p, L, [o]); cafe(p, o, { kind: 'cafe', from: c - 2, width: 4, seed: 0.42 }); script(p, CAFE, c, 4.28, 0.0135);
  key(p, OTRIM, c, 7.05, 0.05); for (const s of [-1, 1]) {
    const x = c + s * 1.42; p.box(OCHRE, x - 0.3, x + 0.3, 7.6, 8.75, 0, 0.3); bracket(p, OTRIM, x, 7.05, 7.62, 0, 0.3, 0.4); bracket(p, OTRIM, x, 8.6, 10.35, 0, 0.75, 0.52); mask(p, OTRIM, x, 10.55, 0.72, 0.72, true); p.box(OTRIM, x - 0.36, x + 0.36, 10.85, 11.05, 0, 0.95); husks(p, OTRIM, x, 9.9, 0.7);
    // panels of ornament beside the windows of the two upper storeys
    const u = c + s * 1.62; p.box(OTRIM, u - 0.24, u + 0.24, 17.0, 19.5, 0, 0.05); garland(p, OTRIM, u - 0.2, u + 0.2, 19.1, 0.08, 0.2); husks(p, OTRIM, u, 18.7, 1.4); p.pilaster(OTRIM, u, 0.46, 20.7, 23.8, 0, 0.1); husks(p, OTRIM, u, 23.0, 1.7); p.pilaster(OTRIM, c + s * 1.55, 0.5, 11.5, 15.0, 0, 0.12); bracket(p, OTRIM, c + s * 1.35, 14.5, 15.15, 0.1, 0.35, 0.3);
  }
  mask(p, OTRIM, c, 10.75, 0.4, 0.55, true); basket(p, OTRIM, c, 11.35, 4.1, 0.95, 0.01); p.box(OTRIM, -0.02, L + 0.02, 11.0, 11.35, 0, 0.18);
  p.hood(OTRIM, c, 1.75, 15.15, 0.1, 2, 0.55, 0.85); shield(p, OTRIM, c, 15.75, 0.5, 0.8, 0.95); shield(p, OTRIM, c, 23.45, 0.12, 0.42, 0.55);
  p.box('#8f9f6d', c - 1.05, c + 1.05, 14.15, 14.4, -0.05, 0.14); for (let k = 0; k < 7; k++) p.box('#e3dfd0', c - 1.05 + k * 0.3, c - 0.9 + k * 0.3, 14.15, 14.4, 0.14, 0.145);
  // block of the tower over the eaves, with its own cornice, and the roof
  p.box(OCHRE, -0.05, L + 0.05, 23.6, 26.0, -3.6, 0.02, true); for (const x of [0.3, 1.25, L - 1.25, L - 0.3]) for (const s of [-0.14, 0.14]) bracket(p, OTRIM, x + s, 24.3, 25.3, 0, 0.5, 0.17); for (const x of [0.78, c, L - 0.78]) p.arc(OTRIM, x, 24.75, 0.08, 0.2, 0, 0.08, 0, Math.PI * 2, 10); crown(p, OTRIM, -0.05, L + 0.05, 25.05, 26.1, 0.02, 0.85, 'metal#3d4143');
  const s: Mat = 'metal#3a3f3c', [x0, x1, z0, z1, y0] = [-0.55, L + 0.55, -4.2, 0.5, 26.12], [a, b, e, f, y1] = [0.75, L - 0.75, -2.9, -0.8, 29.9]; p.box('metal#4a4f50', x0, x1, y0, y0 + 0.22, z0, z1, true);
  const at = (t: number): V3[] => [[x0 + (a - x0) * t, y0 + 0.2 + (y1 - y0 - 0.2) * t, z1 + (f - z1) * t], [x1 + (b - x1) * t, y0 + 0.2 + (y1 - y0 - 0.2) * t, z1 + (f - z1) * t], [x1 + (b - x1) * t, y0 + 0.2 + (y1 - y0 - 0.2) * t, z0 + (e - z0) * t], [x0 + (a - x0) * t, y0 + 0.2 + (y1 - y0 - 0.2) * t, z0 + (e - z0) * t]], n = 22;
  for (let k = 0; k < n; k++) { const [u, v] = [at(0.04 + (0.96 * k) / n), at(0.04 + (0.96 * (k + 1)) / n)]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; p.quad(s, u[i], u[j], v[j], v[i], k % 2 ? 1 : 0.8); } }
  p.box('metal#4a4f50', a - 0.12, b + 0.12, y1 - 0.02, y1 + 0.16, e - 0.12, f + 0.12, true); void RED8; void IRON8;
}

// ---------------------------------------------------------------- Führichgasse 10, The Guest House Vienna

const CHALK: Mat = '#d9d7d0', BRONZE10: Mat = 'metal#5a5045';
/** height at which the storey k of the hotel begins, places of its glass boxes */
export const FLOOR10 = (k: number): number => 7.55 + k * 2.94, boxed = (i: number, k: number): boolean => (i + k) % 2 === 1;
/** slab in low relief round every window, by turns a small window and a box of glass that stands out; below bronze panels between white piers */
export function guest10(p: Part, L: number, axes: number[]): void {
  axes.forEach((x, i) => { for (let k = 0; k < 6; k++) {
    const y = FLOOR10(k), s = ((i * 7 + k * 3) % 5) * 0.03, [a, b, c, d] = [x - 1.08 + s, x + 1.08 + s, y + 0.28, y + 2.66], glass = boxed(i, k);
    if (glass) { p.box(CHALK, a, b, c, d, 0, 0.1);
      const [u, v, lo, hi, z0, z1] = [x - 0.96, x + 0.96, y + 0.42, y + 2.42, 0.1, 0.64]; p.box('sky#4c6076', u + 0.05, v - 0.02, lo + 0.2, hi - 0.06, z0, z1 - 0.02); p.box(BRONZE10, u, v, lo, lo + 0.2, z0, z1, true); p.box(BRONZE10, u, v, hi - 0.07, hi, z0, z1, true); p.box(BRONZE10, u, u + 0.07, lo + 0.2, hi - 0.07, z0, z1); p.box(BRONZE10, v - 0.05, v, lo + 0.2, hi - 0.07, z1 - 0.05, z1);
    } else { const o: Win = { x, w: 1.14, lo: y + 0.72, hi: y + 2.28 }; p.wall(CHALK, a, b, c, d, [o], 0.1, 0.1); for (const [e, f, g, h] of [[a, c, a, d], [b, d, b, c], [a, d, b, d], [b, c, a, c]]) p.quad(CHALK, [e, f, 0], [e, f, 0.1], [g, h, 0.1], [g, h, 0], e === g ? 0.92 : 0.8); for (const u of [-0.57, 0.57]) p.box(BRONZE10, x + u - 0.03, x + u + 0.03, o.lo, o.hi, -0.2, 0.0); }
  } });
  p.text('metal#8d7a5a', 'THE GUEST HOUSE VIENNA', (axes[2] + axes[5]) / 2 - 0.1, 6.98, 0.36, 0.1, 0.1, 7.6);
  // piers, bronze panels with windows, doors and glass on the ground
  const w = (axes[1] - axes[0]) / 2 - 0.28, shop: Shop = { kind: 'restaurant', from: 0, width: L, seed: 0.36 }; let x0 = 0;
  for (const x of [...axes, L + w]) { p.box(CHALK, x0, Math.min(L, x - w), -0.5, 6.8, -0.35, 0); x0 = x + w; } p.box(CHALK, 0, L, 6.75, 7.55, -0.3, 0);
  axes.forEach((x, i) => {
    p.box(BRONZE10, x - w, x + w, 3.42, 5.15, -0.3, 0.16, true); p.box(BRONZE10, x - w, x - w + 0.16, 5.15, 6.75, -0.3, 0.16); p.box(BRONZE10, x + w - 0.16, x + w, 5.15, 6.75, -0.3, 0.16); p.box(BRONZE10, x - w, x + w, 6.6, 6.75, -0.3, 0.16, true); p.pane({ x, w: 2 * w - 0.32, lo: 5.15, hi: 6.6 }, -0.02, 'metal#6b6052', 2, 1, 0.06, '#2e3a42');
    glazed(p, shop, x - w, x + w, 0.02, 3.42, -0.32, 'metal#2b2824', 3, i === 2 || i === 4 ? [1] : [], 0.05);
    p.box('#d9d2be', x + w + 0.2, x + w + 0.36, 1.75, 2.25, 0.0, 0.12);
  });
  const [a, b] = [axes[4] - w, axes[5] + w]; p.box(BRONZE10, a, b, 3.42, 4.9, 0.16, 0.22, true); p.text('#e8e4da', 'BRASSERIE', (a + b) / 2, 4.42, 0.24, 0.222, 0, 7); p.text('#e8e4da', 'BAKERY', (a + b) / 2, 3.68, 0.24, 0.222, 0, 7);
  // eaves, roof of sheet and the glass boxes on it
  p.box(CHALK, 0, L, 25.1, 25.34, -0.4, 0.42, true); p.box('metal#4e5355', 0, L, 25.34, 25.4, -0.4, 0.46); p.quad('metal#6d7274', [0, 25.4, 0.4], [L, 25.4, 0.4], [L, 27.3, -1.8], [0, 27.3, -1.8]);
  for (const x of [2.9, 6.4, 9.9, 13.4, 16.9]) { p.box('metal#555c5e', x - 0.95, x + 0.95, 25.7, 27.75, -2.6, -0.42, true); p.box('sky#6f8fa6', x - 0.82, x + 0.82, 25.95, 27.55, -0.42, -0.39); p.box('metal#555c5e', x - 1.02, x + 1.02, 27.7, 27.82, -2.6, -0.34, true); }
}

// ---------------------------------------------------------------- Lobkowitzplatz 1, corner of Führichgasse and Gluckgasse: Grazer Wechselseitige

const HONEY: Mat = '#ceae7c', HTRIM: Mat = '#d1b384', HDARK: Mat = '#bd9d6c', VERDE: Mat = 'metal#7f9f8c', IRONV: Mat = 'iron#5d8570', SLATE12: Mat = 'metal#4c4140', GREENW: Mat = 'sash#6f8b80';
/** stucco between the windows of the top storey: winged children with a garland, or a shield with ribbons */
function relief12(p: Part, x: number, w: number, kind: number): void {
  p.box(HTRIM, x - w / 2, x + w / 2, 20.95, 22.6, 0, 0.03);
  stamp(p, `apl12r${kind}${w.toFixed(1)}`, x, 21.75, 0.03, (q) => { q.detail(0.1, () => {
    if (kind) { shield(q, HTRIM, 0, 0.05, 0, 0.56, 0.72); for (const s of [-1, 1]) { q.limb(HTRIM, [s * 0.3, 0.42, 0.03], [s * w * 0.4, 0.5, 0.03], 0.07, 0.04, 5); q.limb(HTRIM, [s * w * 0.4, 0.5, 0.03], [s * w * 0.34, 0.05, 0.03], 0.05, 0.03, 5); q.limb(HTRIM, [s * w * 0.36, 0.1, 0.03], [s * 0.2, -0.5, 0.03], 0.06, 0.03, 5); q.arc(HTRIM, s * w * 0.33, 0.3, 0.05, 0.12, 0, 0.06, 0, Math.PI * 2, 8); } q.limb(HTRIM, [0, -0.35, 0.03], [0, -0.68, 0.03], 0.08, 0.03, 5); }
    else { garland(q, HTRIM, -w * 0.32, w * 0.32, 0.12, 0.05, 0.4, 0.09); for (const s of [-1, 1]) { const u = s * w * 0.35; q.ball(HTRIM, [u, 0.5, 0.06], 0.11, 6); q.ball(HTRIM, [u, 0.22, 0.05], [0.11, 0.18, 0.09], 6); q.limb(HTRIM, [u, 0.1, 0.05], [u - s * 0.14, -0.3, 0.04], 0.08, 0.04, 5); q.limb(HTRIM, [u, 0.1, 0.05], [u + s * 0.08, -0.36, 0.03], 0.08, 0.04, 5); q.limb(HTRIM, [u, 0.35, 0.05], [u - s * 0.24, 0.52, 0.05], 0.05, 0.03, 5); q.prism(HTRIM, s > 0 ? [[u + 0.05, 0.3], [u + 0.3, 0.6], [u + 0.26, 0.2]] : [[u - 0.05, 0.3], [u - 0.26, 0.2], [u - 0.3, 0.6]], 0, 0.05); } q.ball(HTRIM, [0, 0.12, 0.05], [0.16, 0.16, 0.08], 7); }
  }); });
}
/** ornament on top of a window of the top storey, its square ears */
const ears = (p: Part, x: number, w: number): void => { p.box(HTRIM, x - w / 2 - 0.26, x + w / 2 + 0.26, 22.72, 22.92, 0, 0.1); p.box(HTRIM, x - 0.34, x + 0.34, 22.92, 23.2, 0, 0.1); p.arc(HTRIM, x, 23.2, 0, 0.3, 0, 0.09, 0, Math.PI, 8); p.box(HTRIM, x - w / 2 - 0.3, x + w / 2 + 0.3, 20.42, 20.62, 0, 0.12); for (const s of [-1, 1]) p.box(HTRIM, x + s * (w / 2 + 0.16) - 0.07, x + s * (w / 2 + 0.16) + 0.07, 20.2, 20.42, 0, 0.09); };
/** hood of its own on teeth and small consoles; ledge on brackets under the sill */
function brow(p: Part, x: number, w: number, y: number, sill: number): void {
  const h = w / 2 + 0.55; p.dentils(HDARK, x - h + 0.08, x + h - 0.08, y + 0.02, y + 0.16, 0, 0.34, 0.26, 0.15); ledge(p, HTRIM, x - h, x + h, 0, [[0, y - 0.34], [0.16, y - 0.28], [0.16, y - 0.06], [0.3, y + 0.16], [0.52, y + 0.2], [0.58, y + 0.34], [0.58, y + 0.42], [0, y + 0.52]]); mask(p, HTRIM, x, y - 0.42, 0.1, 0.24, false);
  p.box(HTRIM, x - w / 2 - 0.35, x + w / 2 + 0.35, sill - 0.2, sill, 0, 0.22, true); p.box(HTRIM, x - w / 2 - 0.1, x + w / 2 + 0.1, sill - 0.62, sill - 0.26, 0, 0.06); for (const s of [-1, 1]) p.box(HTRIM, x + s * (w / 2 + 0.14) - 0.1, x + s * (w / 2 + 0.14) + 0.1, sill - 0.6, sill - 0.2, 0, 0.16);
}
/** plaster in broad courses at the corners */
const stack = (p: Part, x0: number, x1: number, y0: number, y1: number, h: number, d = 0.08): void => { const n = Math.round((y1 - y0) / h), s = (y1 - y0) / n; for (let k = 0; k < n; k++) p.box(HTRIM, x0, x1, y0 + k * s + 0.04, y0 + (k + 1) * s - 0.03, 0, d, true); };
/** rail of green iron, bellied, with scrolls; hung with plants here and there */
function rail12(p: Part, x0: number, x1: number, z: number, step = 0.16): void {
  p.box(IRONV, x0, x1, 11.32, 11.38, z - 0.03, z + 0.05); p.box(IRONV, x0, x1, 10.42, 10.47, z - 0.03, z + 0.03); p.box(IRONV, x0, x1, 11.0, 11.03, z - 0.01, z + 0.02);
  p.detail(0.06, () => { const n = Math.round((x1 - x0) / step); for (let i = 0; i <= n; i++) { const x = x0 + (i * (x1 - x0)) / n; p.quad(IRONV, [x - 0.018, 10.45, z], [x + 0.018, 10.45, z], [x + 0.018, 10.72, z + 0.09], [x - 0.018, 10.72, z + 0.09]); p.quad(IRONV, [x - 0.018, 10.72, z + 0.09], [x + 0.018, 10.72, z + 0.09], [x + 0.018, 11.02, z + 0.02], [x - 0.018, 11.02, z + 0.02]); if (i % 3 === 1) p.arc(IRONV, x, 11.17, 0.07, 0.12, z - 0.01, z + 0.02, 0, Math.PI * 2, 7); } });
}
/** frieze under the balcony: roundels between short upright bars */
const frieze12 = (p: Part, x0: number, x1: number, y0: number, y1: number): void => { p.box(HTRIM, x0, x1, y0, y1, 0, 0.1); const n = Math.round((x1 - x0) / 0.88), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w; p.arc(HTRIM, x, (y0 + y1) / 2, 0.17, 0.26, 0.1, 0.15, 0, Math.PI * 2, 9); p.arc(HTRIM, x, (y0 + y1) / 2, 0, 0.09, 0.1, 0.15, 0, Math.PI * 2, 6); p.detail(0.09, () => { for (const s of [-0.08, 0, 0.08]) p.box(HTRIM, x0 + i * w + s - 0.025 + (i ? 0 : 0.12), x0 + i * w + s + 0.025 + (i ? 0 : 0.12), y0 + 0.1, y1 - 0.1, 0.1, 0.14); }); } };
/** half column in drums, from the plinth to the frieze */
const drums = (p: Part, x: number, y0: number, y1: number, r: number, h: number): void => { stamp(p, `apl12c${(y1 - y0).toFixed(2)}${r}`, x, y0, 0, (q) => { const n = Math.round((y1 - y0) / h), s = (y1 - y0) / n; q.curve(() => { for (let k = 0; k < n; k++) q.lathe(HTRIM, [[r - 0.05, k * s], [r, k * s + 0.05], [r, (k + 1) * s - 0.05], [r - 0.05, (k + 1) * s]], 0, 0, 7, -Math.PI / 2, Math.PI / 2); }); }); p.box(HTRIM, x - r - 0.1, x + r + 0.1, y1, y1 + 0.22, 0, r + 0.1, true); };
/** lettering on the roof on a frame of iron, a green shield before it */
function roof12(p: Part, x0: number, x1: number): void {
  const s = 'GRAZER WECHSELSEITIGE'; p.box('iron#3f4243', x0 - 0.9, x1, 26.75, 26.81, -1.0, -0.94); p.box('iron#3f4243', x0 - 0.9, x1, 28.3, 28.36, -1.0, -0.94); for (let x = x0 - 0.9; x <= x1 + 0.01; x += (x1 - x0 + 0.9) / 7) { p.box('iron#3f4243', x - 0.03, x + 0.03, 25.3, 28.35, -1.0, -0.94); p.limb('iron#3f4243', [x, 28.25, -1.0], [x, 26.4, -2.3], 0.03, 0.03, 4); }
  const w = x1 - x0 - 0.4; p.text('glow#eceae4', s, (x0 + x1) / 2 + 0.2, 26.95, w / 17.6, -0.9, 0.14, 6.6); shield(p, 'glow#2f8b57', x0 - 0.5, 27.6, -0.9, 1.15, 1.45); shield(p, 'glow#e8ece6', x0 - 0.5, 27.6, -0.76, 0.5, 0.72);
}
/** side towards Führichgasse and Gluckgasse: smooth, hoods run together into one ledge */
export function side12(p: Part, L: number, axes: number[]): void {
  const mids = axes.slice(1).map((x, i) => (x + axes[i]) / 2), end = [[0, axes[0] - 1.02], [axes[axes.length - 1] + 1.02, L]] as Pt2[]; for (const [a, b] of end) { stack(p, a, b, 10.25, 14.55, 0.86); stack(p, a, b, 15.2, 19.3, 0.82); }
  for (const y of [14.55, 19.3]) for (const x of [axes[0] - 1.02, ...mids, axes[axes.length - 1] + 1.02]) p.prism(HTRIM, [[x - 0.16, y - 0.85], [x + 0.16, y - 0.85], [x + 0.4, y], [x - 0.4, y]], 0, 0.12);
  mids.forEach((x, i) => relief12(p, x, 1.36, i % 2)); for (const x of axes) ears(p, x, 1.0); for (const [a, b] of end) if (b - a > 0.8) relief12(p, (a + b) / 2, Math.min(1.36, b - a - 0.2), 0);
  roofEdge(p, 0, L);
}
const roofEdge = (p: Part, x0: number, x1: number): void => { p.box('metal#6f8a7c', x0, x1, 25.1, 25.2, 0.55, 1.0); slope(p, x0, x1, 25.2, 0.55, 26.7, -1.5, 'metal#77736d'); p.detail(0.08, () => { p.box('iron#54595a', x0, x1, 25.75, 25.78, 0.42, 0.45); for (let x = x0 + 0.5; x < x1; x += 1.6) p.box('iron#54595a', x - 0.015, x + 0.015, 25.2, 25.78, 0.42, 0.45); }); };
export interface Bay12 { shop: Shop['kind']; board?: string; m?: Mat; ink?: Mat; awning?: boolean }
/** ground floor in flat courses with a shop window in every axis, its blind of dark blue drawn a little out */
export function ground12f(p: Part, L: number, axes: number[], w: number, bays: Bay12[]): void {
  const gaps: Gap[] = axes.map((x, i) => ({ x, w, lo: bays[i].shop === 'hotel' ? 0 : 0.42, hi: 4.35 })); pierced(p, HONEY, 0, L, -0.5, 4.92, gaps, 0.3); plinth(p, HDARK, 0, L, 0.42, 0.1, gaps.filter((o) => o.lo < 0.4));
  let x = 0; for (const o of [...gaps, { x: L + 1, w: 2 } as Gap]) { const e = Math.min(L, o.x - o.w / 2 - 0.06); if (e - x > 0.2) stack(p, x, e, 0.5, 4.88, 0.55, 0.06); x = o.x + o.w / 2 + 0.06; }
  gaps.forEach((o, i) => fill12(p, o, bays[i], i));
}
function fill12(p: Part, o: Gap, b: Bay12, i: number): void {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2], frame: Mat = 'metal#33353a', top = b.board ? 3.75 : 4.35; glazed(p, { kind: b.shop, from: l - 0.4, width: o.w + 0.8, seed: (i * 0.37 + 0.2) % 1 }, l, r, Math.max(0.02, o.lo), top, -0.24, frame, o.w > 2 ? 2 : 1, b.shop === 'hotel' ? [0, 1] : []);
  if (b.board) { p.box(b.m ?? '#23252b', l, r, top, 4.35, -0.26, 0.03); p.text(b.ink ?? '#ebe7dc', b.board, o.x, top + 0.17, Math.min(0.3, (o.w * 1.05) / b.board.length), 0.031, 0, 6.6); }
}
/** long side on the square: half columns in drums between the shops, frieze, balcony over its whole length, a hood over every window */
export function long12(p: Part, L: number, axes: number[]): void {
  const step = axes[1] - axes[0], [a, b] = [axes[0] - step / 2, axes[axes.length - 1] + step / 2], w = 2.15, posts = [a, ...axes.map((x) => x + step / 2)];
  const gaps: Gap[] = axes.map((x, i) => ({ x, w, lo: i === 5 ? 0 : 0.35, hi: 4.5 })); pierced(p, HONEY, 0, L, -0.5, 4.92, gaps, 0.35); plinth(p, HDARK, 0, L, 0.42, 0.12, gaps.filter((o) => o.lo < 0.2));
  for (const x of posts) { p.box(HTRIM, x - 0.52, x + 0.52, -0.5, 0.9, 0, 0.5, true); drums(p, x, 0.9, 8.95, 0.42, 0.5); } for (const [u, v] of [[0, a - 0.6], [b + 0.6, L]]) { stack(p, u, v, 0.5, 9.1, 0.5, 0.06); stack(p, u, v, 10.6, 14.9, 0.86); stack(p, u, v, 15.2, 19.8, 0.92); relief12(p, (u + v) / 2, 1.5, 0); }
  const bays: Array<Bay12 | null> = [{ shop: 'art' }, { shop: 'art', board: 'Galerie Otto', m: '#d9a13a', ink: '#33261a' }, { shop: 'books', board: 'KLEINE ZEITUNG', m: '#a8342f' }, { shop: 'antiques', board: 'ANTIQUITÄTEN', m: '#2c3f70' }, { shop: 'antiques' }, null, { shop: 'jewelry', board: 'SCHMUCK', m: '#24262a' }, { shop: 'art' }, { shop: 'art', board: 'GEMÄLDE', m: '#dcdad2', ink: '#33322f' }, { shop: 'art', board: 'GALERIE GRAF' }, { shop: 'art' }];
  gaps.forEach((o, i) => { const c = bays[i]; p.detail(0.09, () => { for (let k = 0; k < 5; k++) p.arc(HTRIM, o.x - 0.9 + k * 0.45, 5.45, 0, 0.13, 0, 0.05, 0, Math.PI * 2, 7); }); ledge(p, HTRIM, o.x - 1.2, o.x + 1.2, 0, [[0, 4.66], [0.1, 4.74], [0.14, 4.94], [0, 5.02]]); if (c) return fill12(p, o, c, i);
    // the gate of the house with the plate of green iron over it
    p.box(HONEY, o.x - w / 2, o.x + w / 2, 3.1, 4.5, -0.3, -0.02); glazed(p, { kind: 'hotel', from: o.x - 1, width: 2, seed: 0.5 }, o.x - w / 2, o.x + w / 2, 0.02, 3.1, -0.3, 'sash#54292a', 2, [0, 1], 0.16); p.box(IRONV, o.x - 0.95, o.x + 0.95, 3.45, 3.98, 0.0, 0.05); p.box('#cfae7a', o.x - 0.55, o.x + 0.55, 3.52, 3.91, 0.05, 0.06); for (const s of [-1, 1]) p.box('#e6e5df', o.x + s * 0.76 - 0.15, o.x + s * 0.76 + 0.15, 3.56, 3.87, 0.05, 0.07); p.text('#2a2b2a', 'No', o.x - 0.76, 3.65, 0.14, 0.071); p.text('#2a2b2a', '1', o.x + 0.76, 3.65, 0.16, 0.071); p.text('#3f6b55', 'Lobkowitz Platz', o.x, 3.65, 0.12, 0.061); });
  frieze12(p, a - 0.55, b + 0.55, 9.17, 9.85); ledge(p, HTRIM, a - 0.6, b + 0.6, 0.1, [[0, 9.8], [0.12, 9.9], [0.14, 10.0], [0.9, 10.06], [0.98, 10.2], [0.98, 10.34], [-0.1, 10.42]]); for (let x = a - 0.4; x < b + 0.5; x += 0.72) p.box(HTRIM, x - 0.13, x + 0.13, 9.86, 10.06, 0.1, 0.85);
  rail12(p, a - 0.35, b + 0.35, 0.92); for (const u of [a - 0.35, b + 0.35]) p.box(IRONV, u - 0.02, u + 0.02, 10.42, 11.36, 0, 0.95); for (const x of [axes[1] + 1, axes[4] + 1.3, axes[8] - 0.9, axes[9] + 1.6, axes[10] + 0.4]) for (let k = 0; k < 7; k++) p.ball('#56724a', [x + (k % 4) * 0.16 - 0.24, 11.35 + (k % 3) * 0.13, 0.8 + (k % 2) * 0.12], 0.13, 5);
  for (const x of axes) { brow(p, x, 1.15, 14.55, 11.0); brow(p, x, 1.15, 19.3, 16.0); ears(p, x, 1.0); } axes.slice(1).forEach((x, i) => relief12(p, x - step / 2, 1.75, i % 2)); roofEdge(p, 0, L);
  // roof of glass on struts of steel over the way into the museum's shop
  const [u, v] = [axes[9] - 1.2, axes[10] + 1.3]; p.box('glass#a9b9bd', u, v, 4.72, 4.76, 0.5, 2.2); for (const x of [u, (u + v) / 2, v]) { p.limb('metal#2e3033', [x, 4.7, 0.45], [x, 4.7, 2.25], 0.05, 0.05, 5); p.limb('metal#2e3033', [x, 2.6, 0.5], [x, 4.65, 2.0], 0.05, 0.05, 5); }
}
// the round corner: a tower that stands free of both sides, its centre on the line between their ends
const R12 = 3.45, X12 = 5.08, Z12 = 0, E12 = 1.32;
export function tower12(p: Part): void {
  const f = new Part(), h = R12 * E12, W = [-3.55, 0, 3.55], floors: Array<[number, number, number]> = [[6.5, 8.5, 1.35], [10.75, 13.8, 1.2], [16.2, 18.4, 1.15], [20.75, 22.65, 1.0]], wins = floors.flatMap(([lo, hi, w]) => W.map((x): Win => ({ x, w, lo, hi })));
  high(f, HONEY, -h, h, 4.9, 25.0, wins, 0.3); for (const o of wins) { f.casement(o, -0.24, GREENW, 2, 1); if (o.lo > 9) f.surround(HTRIM, o, 0, 0.2, 0.07, 0); }
  for (const x of W) { brow(f, x, 1.2, 14.55, 10.7); brow(f, x, 1.15, 19.3, 16.0); ears(f, x, 1.0); } relief12(f, -1.78, 2.0, 0); relief12(f, 1.78, 2.0, 0); for (const y of [20.65, 22.68]) f.box(HTRIM, -h, h, y, y + 0.07, 0, 0.05);
  // ground floor: door of the jeweller between panes, banded piers with banners
  for (const [a, b, door] of [[-4.45, -2.35, 0], [-1.3, 1.3, 1], [2.35, 4.45, 0]]) { glazed(f, { kind: 'jewelry', from: a - 0.5, width: b - a + 1, seed: 0.4 }, a, b, door ? 0.02 : 0.42, 3.75, -0.12, 'metal#6b6d6e', door ? 2 : 1, door ? [0, 1] : [], 0.05); if (!door) { f.box(HDARK, a, b, -0.5, 0.42, -0.1, 0.05); f.box('#262b3c', a, b, 3.45, 3.75, -0.1, 0.35, true); } }
  f.box(HONEY, -h, h, 3.75, 4.95, -0.1, 0); f.text('metal#a4a5a2', 'FREYWILLE', 0, 4.12, 0.34, 0.05, 0.05, 6.8); for (const [a, b] of [[-h, -4.45], [-2.35, -1.3], [1.3, 2.35], [4.45, h]]) { f.box(HONEY, a, b, -0.5, 3.75, -0.1, 0); f.box(HDARK, a - 0.03, b + 0.03, -0.5, 0.75, 0, 0.12, true); }
  for (const s of [-1, 1]) { const x = s * 1.82; for (let k = 0; k < 16; k++) f.box(HTRIM, x - 0.5, x + 0.5, 0.8 + k * 0.51, 1.26 + k * 0.51, 0, 0.13, true); f.box(HTRIM, x - 0.58, x + 0.58, 8.95, 9.17, 0, 0.2, true); f.box('#20222a', x - 0.32, x + 0.32, 1.75, 4.9, 0.14, 0.2, true); f.box('metal#b9bab8', x - 0.1, x + 0.1, 5.0, 5.35, 0.13, 0.42); upwards(f, 'FREYWILLE', x + 0.11, 2.05, 0.27, 0.205); }
  for (const s of [-1, 1]) for (let k = 0; k < 8; k++) f.box(HTRIM, s < 0 ? -h : 4.4, s < 0 ? -4.4 : h, 5.15 + k * 0.5, 5.6 + k * 0.5, 0, 0.06, true); for (let k = 0; k < 7; k++) for (const s of [-1, 1]) f.box(HTRIM, s < 0 ? -2.8 : 0.72, s < 0 ? -0.72 : 2.8, 5.65 + k * 0.5, 6.1 + k * 0.5, 0, 0.05, true);
  frieze12(f, -h, h, 9.17, 9.85); for (let x = -h + 0.2; x < h; x += 0.7) f.box(HTRIM, x - 0.13, x + 0.13, 9.86, 10.06, 0.1, 0.85); rail12(f, -h, h, 0.92, 0.15); for (let x = -h + 0.12; x < h; x += 0.44) f.box(HTRIM, x - 0.12, x + 0.12, 23.98, 24.32, 0, 0.55);
  for (const x of [-2.2, 1.9, 4.1]) for (let k = 0; k < 6; k++) f.ball('#56724a', [x + (k % 3) * 0.16, 11.36 + (k % 3) * 0.12, 0.85], 0.13, 5);
  bend(p, f, X12, Z12, R12, 0, 0.7);
  const ring = (o: Pt2[], m: Mat = HTRIM): void => p.curve(() => p.lathe(m, o.map(([d, y]): Pt2 => [R12 + d, y]), X12, Z12, 26, -E12, E12));
  ring([[0, 4.9], [0.08, 4.96], [0.1, 5.05], [0, 5.12]]); ring([[0.1, 9.8], [0.22, 9.9], [0.24, 10.0], [0.95, 10.06], [1.03, 10.2], [1.03, 10.34], [0, 10.42]]); ring([[0, 23.7], [0.08, 23.76], [0.1, 23.98], [0.16, 24.3], [0.62, 24.36], [0.66, 24.62], [0.78, 24.72], [0.92, 24.98], [0.92, 25.1], [-0.3, 25.25]]);
  // the walls that lead back to both sides
  const e = [X12 - Math.sin(E12) * R12, Z12 + Math.cos(E12) * R12] as Pt2; for (const [a, b] of [[[-0.05, 0], e], [[X12 * 2 - e[0], e[1]], [X12 * 2 + 0.05, 0]]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => { q.box(HONEY, -0.1, l + 0.1, -0.5, 25.0, -0.3, 0, true); stack(q, 0, l, 0.5, 9.1, 0.5, 0.05); stack(q, 0, l, 10.6, 19.8, 0.9, 0.05); q.box(HTRIM, -0.2, l + 0.2, 9.85, 10.35, 0, 0.4, true); q.box(HTRIM, -0.3, l + 0.3, 24.35, 25.1, 0, 0.6, true); q.box(HTRIM, 0, l, 4.9, 5.05, 0, 0.08); });
  dome12(p);
}
const upwards = (p: Part, s: string, x: number, y: number, h: number, z: number): void => { const g = new Part(); g.text('#e9e6dd', s, 0, 0, h, 0, 0, 6.6); const n = g.pos.length / 9; for (let i = 0; i < n; i++) { const v = (k: number): V3 => [x - g.pos[i * 9 + k * 3 + 1], y + 1.35 + g.pos[i * 9 + k * 3], z]; p.tri('#e9e6dd', v(0), v(1), v(2)); } };
/** drum of copper, dome of dark slates with ribs, lantern with round openings */
function dome12(p: Part): void {
  const k = 1.1, up = (y: number): number => 25.2 + (y - 25.2) * k, turn = (m: Mat, o: Pt2[], n = 32): void => p.curve(() => p.lathe(m, o.map(([r, y]): Pt2 => [r, up(y)]), X12, Z12, n));
  turn(VERDE, [[4.1, 25.2], [3.72, 25.45], [3.62, 25.75], [3.5, 25.82], [3.46, 26.3], [3.42, 26.9]]); turn(SLATE12, [[3.5, 26.9], [3.42, 27.4], [3.38, 27.95]]); turn(VERDE, [[3.38, 27.9], [3.5, 28.0], [3.5, 28.3], [3.28, 28.45]]);
  const dome: Pt2[] = [[3.27, 28.45], [3.2, 29.0], [3.02, 29.6], [2.72, 30.2], [2.3, 30.75], [1.8, 31.2], [1.3, 31.55]]; turn(SLATE12, dome); turn(VERDE, [[1.25, 31.45], [1.55, 31.55], [1.58, 31.8], [1.28, 31.95], [1.22, 32.3], [1.36, 32.4], [1.36, 32.55], [1.0, 32.62], [1.0, 34.0], [1.12, 34.05], [1.38, 34.2], [1.4, 34.4], [1.02, 34.5], [0.98, 34.8], [0.86, 35.2], [0.6, 35.6], [0.24, 35.85], [0.14, 35.95], [0.13, 36.15], [0.3, 36.3], [0.32, 36.5], [0.12, 36.66], [0.08, 36.8], [0.15, 36.92], [0.02, 37.2]], 20);
  const spin = (n: number, off: number, draw: (g: Part) => void): void => { for (let i = 0; i < n; i++) { const g = new Part(); draw(g); p.add(g, X12, 0, Z12, off + (i * Math.PI * 2) / n); } };
  spin(8, Math.PI / 8, (g) => { for (let i = 0; i + 1 < dome.length; i++) { const [[r, y], [q, v]] = [dome[i], dome[i + 1]]; g.quad(VERDE, [-0.15, up(y), r + 0.06], [0.15, up(y), r + 0.06], [0.13, up(v), q + 0.06], [-0.13, up(v), q + 0.06]); } });
  spin(8, 0, (g) => { g.box(VERDE, -0.14, 0.14, up(32.62), up(34.05), 0.95, 1.16); g.ball(VERDE, [0, up(33.2), 1.16], [0.1, 0.3, 0.08], 6); }); spin(8, Math.PI / 8, (g) => { g.arc(VERDE, 0, up(33.4), 0.17, 0.29, 0.86, 1.0, 0, Math.PI * 2, 10); g.arc('#3b4a44', 0, up(33.4), 0, 0.17, 0.86, 0.95, 0, Math.PI * 2, 8); });
  p.detail(0.09, () => { for (let n = 1; n < 12; n++) { const t = n / 12, y = 28.45 + t * 3, i = Math.max(0, dome.findIndex((d) => d[1] > y) - 1), [[r, a], [q, b]] = [dome[i], dome[i + 1]], u = r + ((q - r) * (y - a)) / (b - a); p.lathe('metal#5d504e', [[u + 0.02, up(y)], [u + 0.045, up(y) + 0.02], [u, up(y) + 0.05]], X12, Z12, 24); } });
}
/** the roof house over the courtyard, which the city leaves out together with the old tower */
export const court12 = (p: Part): void => { const o: Pt2[] = [[12.1, -28.2], [10.0, -20.7], [20.0, -18.5], [21.5, -24.7]], c: Pt2 = [15.6, -23.6]; p.volume(o, 24.4, 28.2, 'metal#7d7f80', '#cfc8ba'); p.volume(o.map(([x, z]): Pt2 => [c[0] + (x - c[0]) * 0.45, c[1] + (z - c[1]) * 0.45]), 28.2, 29.5, 'metal#7d7f80', '#cfc8ba'); };
export { roof12 as sign12 };

import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { shrub } from '../../heroes/palaceKit';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontRow } from '../plan';
import { corner } from './franziskanerPlatz';
import { letters, type Hole } from './herrengassePieces';
import { bow, glazed, hem, high, ledge, rails } from './kaerntnerPieces';
import { bay, eaves, house, pipe, shops } from './viertelKit';

/** Weihburggasse between Kärntner Straße and Franziskanerplatz. */

const IRON: Mat = 'iron#26282b';
/** sill of a window on two small brackets */
const brackets = (q: Part, m: Mat, xs: number[], ys: number[], half: number, h = 0.34): void => { for (const y of ys) for (const x of xs) for (const s of [-1, 1]) bracket(q, m, x + s * half, y - 0.14 - h, y - 0.12, 0, 0.2, 0.17); };

// ---------------------------------------------------------------- no. 5: white plaster, five axes, papered wall over the shop

const WHITE5: Mat = '#d2d0ca', X5 = [1.7, 4.4, 7.3, 9.9, 12.45];
export const W5 = house({
  key: 'fr05', house: 'w108573902', photos: ['commons:Weihburggasse5.JPG', 'commons:Weihburggasse5renoviert.JPG'],
  top: 17.75, foot: 4.55, wall: WHITE5, trim: '#d8d6d0', sashes: 'sash#e2e1dc',
  sides: [{
    edges: [11], names: [[8.3, 'Rinderwahn', 'restaurant']], L: 14.05, x: X5, holes: [{ x: 1.75, w: 1.9, lo: -1, hi: 3.2, as: 'door', m: 'sash#4a3529', light: 'glass', ring: 0.18 }], bays: [{ x: 5.7, w: 3.6, hi: 2.95, lo: 0.6, kind: 'restaurant', n: 3, m: 'sash#5d5a50' }, { x: 10.9, w: 5.0, hi: 2.95, lo: 0.6, kind: 'restaurant', n: 4, doors: [1], m: 'sash#5d5a50' }],
    draw: (q, L) => {
      // wall paper with tendrils and roses
      const a = 3.6, b = L - 0.25; q.flat('#a7a79f', a, b, 3.05, 4.4, 0.015); q.detail(0.1, () => { const n = Math.round((b - a) / 0.62); for (let i = 0; i < n; i++) { const x = a + 0.3 + i * ((b - a - 0.3) / n), s = i % 2 ? 1 : -1; const p = Array.from({ length: 7 }, (_, k): Pt2 => { const t = (k * Math.PI) / 4; return [x + Math.cos(t) * (0.24 - k * 0.026), 4.12 + s * Math.sin(t) * (0.19 - k * 0.02)]; }); for (let k = 0; k < 6; k++) q.limb('#a48a58', [...p[k], 0.02], [...p[k + 1], 0.02], 0.022, 0.018, 3); for (let k = 0; k < 3; k++) q.ball(k ? '#6f7a62' : '#a26a62', [x + ((i * 7 + k * 5) % 9) * 0.05, 3.2 + ((i * 5 + k * 3) % 8) * 0.075, 0.02], [0.05, 0.05, 0.01], 5); } });
      corner(q, '#dad8d2', 0, 1, 4.7, 16.0, 0.8, 0.52, 0.04); corner(q, '#dad8d2', L, -1, 4.7, 16.0, 0.8, 0.52, 0.04); brackets(q, '#d8d6d0', X5, [5.35, 9.4, 13.15], 0.62);
      q.on([11.85, 0.1], [11.85, 0.95], (p, l) => { p.box('#8fc0b8', 0, l, 3.4, 4.35, -0.02, 0.02, true); letters(p, '#26383a', 'gössl', l / 2, 3.9, 0.22, 0.022, 0.6, 0.003); });
      pipe(q, L - 0.12, 17.2, 'metal#a9aaa6');
    },
  }],
  rows: [
    { y: [4.75, 8.75], w: 1.2, lo: 5.35, hi: 7.55, frame: 0.2, head: 'slab', frieze: 0.2, out: 0.3, sash: [2, 3] },
    { y: [8.75, 12.35], w: 1.15, lo: 9.4, hi: 11.2, frame: 0.18, head: 'slab', frieze: 0.18, out: 0.28, sash: [2, 3] },
    { y: [12.35, 17.75], w: 1.1, lo: 13.15, hi: 14.75, frame: 0.2, sash: [2, 3] },
  ],
  members: [{ is: 'belt', y: [4.5, 4.78], d: 0.1 }, { is: 'belt', y: [8.6, 8.76], d: 0.06 }, { is: 'belt', y: [12.2, 12.34], d: 0.06 }, { is: 'cornice', y: [16.4, 17.76], d: 0.62, under: 'none' }],
});

// ---------------------------------------------------------------- no. 8: grey green, shells in the arches over the first storey

const MOSS: Mat = '#a5a191', MOSS2: Mat = '#aba798', X8 = [1.55, 4.1, 6.6, 9.1], CREAM8: Mat = '#c9c6ba';
/** shells in the arches over the first storey */
const shells8 = (q: Part, xs: number[]): void => { for (const x of xs) stamp(q, 'fr shell', x, 8.72, 0, (p) => { const g = { x: 0, w: 1.5, lo: 0, hi: 0.75, rise: 0.75 }; p.arc(MOSS, 0, 0, 0, 0.75, -0.06, -0.05, 0, Math.PI, 14); hem(p, MOSS2, g, 0, 0.16, 0.09); hem(p, MOSS2, g, 0.16, 0.3, 0.16); p.detail(0.12, () => { for (let k = 1; k < 10; k++) { const a = (k * Math.PI) / 10; p.limb(MOSS2, [Math.cos(a) * 0.16, Math.sin(a) * 0.16, -0.03], [Math.cos(a) * 0.68, Math.sin(a) * 0.68, -0.02], 0.015, 0.045, 4); } p.ball(MOSS2, [0, 0.06, 0], [0.14, 0.12, 0.06], 7); }); p.box(MOSS2, -1.08, 1.08, -0.1, 0.02, 0, 0.12); }); };
const X8B = [1.7, 4.5, 7.4, 10.2], RED8: Mat = 'sash#94302b';
export const W8 = house({
  key: 'fr08', house: 'w170278536', photos: ['commons:Haus-Weihburggasse 8-01.jpg', 'commons:Weihburggasse 8-IMG 1876.JPG', 'commons:113L28250184 Stadt, Winter, Blumenstockgasse.jpg'],
  top: 19.85, foot: 4.65, wall: MOSS, trim: MOSS2, sashes: 'sash#dcdbd4',
  sides: [
    { edges: [6], L: 4.55, x: [2.6], ground: { wall: CREAM8, course: 0 }, bays: [{ x: 2.6, w: 1.6, hi: 3.1, kind: 'fashion2', n: 1, m: 'metal#6d675c' }], draw: (q) => { letters(q, '#2c4a38', 'Trachtenoutlet', 2.35, 4.05, 0.5, 0.05, 3.9, 0.06); for (const x of [1.1, 3.9]) { q.limb(IRON, [x, 3.55, 0], [x, 3.55, 0.45], 0.02, 0.02, 4); shrub(q, '#5b6a45', [x, 3.05, 0.45], [0.25, 0.19, 0.25]); } }, rows: { 1: { wall: CREAM8, trim: '#d2cfc4', w: 1.1, lo: 6.0, hi: 8.0, arch: false, frame: 0.12 }, 2: { wall: CREAM8, trim: '#d2cfc4', w: 1.05, lo: 10.4, hi: 12.0, head: 'none', frame: 0.12 }, 3: { wall: CREAM8, trim: '#d2cfc4', w: 1.0, frame: 0.12, lo: 13.9, hi: 15.4, head: 'none' }, 4: { wall: CREAM8, trim: '#d2cfc4', frame: 0.1 } } },
    {
      edges: [7], L: 10.5, x: X8, ground: { course: 0.44, len: 1.1, deep: 0.035, from: 0.5, to: 4.0, foot: [0.45, 0.06, '#8f8b7e'] },
      bays: [{ x: X8[0] + 0.1, w: 1.7, hi: 3.05, kind: 'fashion', n: 1, doors: [0], m: 'metal#d8d6cf' }, { x: X8[1] + 0.05, w: 1.55, hi: 3.05, lo: 0.3, kind: 'fashion', n: 1, m: 'metal#d8d6cf' }, { x: X8[3], w: 1.35, hi: 3.0, kind: 'jewelry', n: 1, doors: [0], m: 'metal#3b3d3c' }], holes: [{ x: X8[2], w: 1.5, lo: -1, hi: 3.15, as: 'door', m: 'sash#2f2a25', ring: 0.08, out: 0.04 }],
      draw: (q) => {
        letters(q, '#2c4a38', 'Trachtenoutlet', 3.3, 3.72, 0.52, 0.06, 4.7, 0.07); q.box('#5d6a68', X8[3] - 0.95, X8[3] + 0.95, 3.12, 3.5, 0, 0.09); letters(q, '#c9c6ba', 'GOLDSCHMIED', X8[3], 3.31, 0.2, 0.092, 1.7, 0.01, false); q.detail(0.1, () => { for (let k = 0; k < 6; k++) { const x = 0.8 + k * 1.05; q.limb(IRON, [x, 4.15, 0], [x, 4.3, 0.4], 0.012, 0.012, 4); q.ball(IRON, [x, 4.26, 0.44], 0.06, 5); } });
        q.on([0.42, 0.1], [0.42, 1.05], (p, l) => { const o: Pt2[] = [[0.12, 3.1], [l - 0.12, 3.1], [l, 3.25], [l, 3.85], [l - 0.12, 4.0], [0.12, 4.0], [0, 3.85], [0, 3.25]]; p.prism('#23262c', o, -0.03, 0.03); p.prism('#d9d6cc', o.map(([x, y]): Pt2 => [l / 2 + (x - l / 2) * 0.86, 3.55 + (y - 3.55) * 0.86]), 0.03, 0.035); letters(p, '#23262c', 'Orig.', l / 2, 3.72, 0.15, 0.036, 0.6, 0.002); letters(p, '#23262c', 'Salzburger', l / 2, 3.45, 0.13, 0.036, 0.62, 0.002); });
        eaves(q, 10.5, 19.86, 0.42, 2.1, -1.7); shells8(q, X8);
        for (const x of X8) for (const s of [-1, 1]) q.box(MOSS2, x + s * 0.92 - 0.14, x + s * 0.92 + 0.14, 5.35, 8.62, 0, 0.07);
        q.box('#c6c9c8', -0.02, 0.5, 6.3, 8.4, 0.05, 0.85);
      },
    },
    {
      edges: [2], L: 12.0, x: X8B, ground: { course: 0.44, len: 60, deep: 0.03, from: 0.7, to: 4.2, foot: [0.65, 0.06, '#8f8b7e'] }, bays: [{ x: X8B[2], w: 1.6, hi: 3.1, arch: true, kind: 'books', n: 2, doors: [0, 1], m: RED8 }],
      holes: [X8B[0], X8B[1], X8B[3]].map((x): Hole => ({ x, w: 1.25, lo: 0.95, hi: 3.0, arch: true, as: 'sash', m: RED8, ring: 0.16, bars: true })), draw: (q) => { eaves(q, 12, 19.86, 0.42, 2.3, -1.9); shells8(q, X8B); for (const s of [-1, 1]) q.on(s < 0 ? [X8B[2] - 1.5, 0.3] : [X8B[2] + 0.82, 0.06], s < 0 ? [X8B[2] - 0.82, 0.06] : [X8B[2] + 1.5, 0.3], (p, l) => { p.box(RED8, 0, l, 0.1, 2.7, -0.03, 0.03, true); }); },
    },
  ],
  rows: [
    { y: [5.2, 10.3], w: 1.4, lo: 5.45, hi: 8.6, frame: 0.05, sill: true, sash: [2, 4] },
    { y: [10.3, 13.7], w: 1.25, lo: 10.55, hi: 12.65, head: 'gable', frieze: 0.16, rise: 0.36, out: 0.28, frame: 0.14, sash: [2, 3] },
    { y: [13.7, 16.9], w: 1.2, lo: 14.15, hi: 15.95, head: 'slab', frieze: 0.12, out: 0.2, frame: 0.12, sash: [2, 3] },
    { y: [16.9, 19.85], w: 1.15, lo: 17.2, hi: 18.55, frame: 0.1, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', line: [1, 2], y: [4.55, 5.22], d: 0.34, under: 'none' }, { is: 'belt', line: [1, 2], y: [10.0, 10.3], d: 0.14 }, { is: 'belt', line: [1, 2], y: [16.75, 16.9], d: 0.07 }, { is: 'cornice', y: [18.95, 19.86], d: 0.5, under: 'corbels', step: 0.7 }],
});

// ---------------------------------------------------------------- no. 10-12: Ärztekammer, tall fluted piers, bows of windows between them

const PORC: Mat = '#c7c3ba', GRANITE: Mat = '#76675c', RED10: Mat = '#8d4a3e', DARK10: Mat = 'metal#2f2f30', WHITE10: Mat = 'sash#dfddd6';
/** pier from the pavement to the cornice, cut into flutes, with drops at its middle and a lamp below */
function pier10(q: Part, x: number, top: number): void {
  stamp(q, `fr pier${top}`, x, 0, 0, (p) => {
    p.box(GRANITE, -0.72, 0.72, -0.6, 4.6, 0, 0.5); p.box(PORC, -0.68, 0.68, 4.6, top, 0, 0.42);
    p.detail(0.1, () => { for (let k = 0; k < 5; k++) p.box(PORC, -0.56 + k * 0.28 - 0.08, -0.56 + k * 0.28 + 0.08, 4.8, top - 0.3, 0.42, 0.5); for (let k = 0; k < 4; k++) { const u = -0.45 + k * 0.3; p.box(PORC, u - 0.12, u + 0.12, 10.9 - (k % 2) * 0.35, 12.9, 0.5, 0.6); p.ball(PORC, [u, 10.85 - (k % 2) * 0.35, 0.55], [0.12, 0.2, 0.09], 6); } });
    p.detail(0.06, () => { for (const s of [-1, 1]) { p.limb(IRON, [s * 0.13, 4.0, 0.72], [s * 0.13, 5.7, 0.72], 0.02, 0.02, 4); p.arc(IRON, 0, 5.7, 0.11, 0.15, 0.7, 0.74, 0, Math.PI, 8); } p.limb(IRON, [0, 5.2, 0.45], [0, 5.2, 0.74], 0.03, 0.03, 5); }); p.ball('glow#ebe7da', [0, 3.8, 0.72], 0.2, 10);
  });
}
type Kind10 = 'flat' | 'bow' | 'gate';
function field10(q: Part, a: number, b: number, kind: Kind10, top: number): void {
  const c = (a + b) / 2, w = b - a, gate = kind === 'gate', u = (w - 0.3) / 3, xs = gate ? [a + 1.0, a + 3.05, a + 4.6] : [c - u, c, c + u], ww = gate ? 1.15 : Math.min(0.92, u - 0.2), sash = WHITE10;
  // lower part: shop, awning of sheet metal, band of granite, three tall windows
  if (gate) { q.box(GRANITE, a, b, 3.0, 4.6, 0, 0.12); q.box('#1f2021', a + 1.9, b - 0.4, -0.5, 3.0, -2.4, -2.3); q.box(GRANITE, a, a + 1.9, -0.6, 3.0, 0, 0.12); q.box('metal#4a4b4c', a + 1.9, b - 0.4, 2.7, 3.0, -0.3, -0.1); }
  else { bay(q, { x: c, w: w - 0.1, hi: 3.3, lo: 0.6, kind: 'bank', n: 3, m: DARK10, z: -0.25 }); q.quad('metal#3f4244', [a, 3.35, 0.75], [b, 3.35, 0.75], [b, 3.95, 0.05], [a, 3.95, 0.05]); q.quad('metal#34373a', [a, 3.1, 0.75], [b, 3.1, 0.75], [b, 3.35, 0.75], [a, 3.35, 0.75]); q.detail(0.07, () => { for (let k = 0; k <= 9; k++) { const x = a + (k * w) / 9; q.limb('metal#34373a', [x, 3.36, 0.76], [x, 3.96, 0.06], 0.02, 0.02, 4); } }); q.box(GRANITE, a, b, 3.9, 4.75, 0, 0.1); }
  for (const x of xs) { q.pane({ x, w: ww, lo: 5.0, hi: 7.7 }, -0.15, sash, 1, 2, 0.07); }
  if (!gate) for (const x of [xs[0] - u / 2, xs[0] + u / 2, xs[1] + u / 2, xs[2] + u / 2]) q.box(DARK10, x - 0.09, x + 0.09, 4.75, 7.85, -0.1, 0.09);
  const floors: Pt2[] = [[9.3, 12.0], [13.7, 15.9], [17.2, 18.9], [20.2, 21.6]];
  if (kind === 'bow') {
    // bow of three windows over two storeys with an iron balcony on it
    const r = 2.35, h = Math.min(w / 2 - 0.05, 1.8), z0 = -Math.sqrt(r * r - h * h), foot = bow(c, z0, r, 180 - (Math.acos(h / r) * 180) / Math.PI, (Math.acos(h / r) * 180) / Math.PI, 3), y0 = 8.5, y1 = 16.8;
    for (let i = 0; i < 3; i++) q.on(foot[i], foot[i + 1], (p, l) => { const wins = floors.slice(0, 2).map(([lo, hi]) => ({ x: l / 2, w: l - 0.34, lo, hi })); high(p, PORC, 0, l, y0, y1, wins, 0.16); for (const o of wins) p.pane(o, -0.14, sash, 1, 2, 0.06); p.detail(0.12, () => { for (const y of [12.45, 16.2]) for (let k = 0; k < 3; k++) p.ball(PORC, [l / 2 + (k - 1) * 0.28, y + 0.25, 0.02], [0.11, 0.2, 0.06], 6); }); });
    q.run(foot, [[-0.8, 7.95], [-0.35, 8.1], [-0.12, 8.35], [0.1, 8.5], [0.12, 8.66], [0, 8.72]], PORC); q.run(foot, [[0, 12.75], [0.1, 12.82], [0.1, 13.0], [0, 13.05]], PORC); q.run(foot, [[0, 16.55], [0.14, 16.65], [0.2, 16.85], [-1.2, 16.88]], PORC);
    for (let i = 0; i < 3; i++) q.on(foot[i], foot[i + 1], (p, l) => rails(p, IRON, 0, l, 16.88, 0.85, 0.05, 0.16, 0.04));
  } else for (const x of xs) {
    q.box(PORC, x - ww / 2, x + ww / 2, 8.75, 9.15, 0, 0.05);
    if (!gate || x) stamp(q, 'fr mask10', x, 12.85, 0, (p) => { p.box(PORC, -0.4, 0.4, -0.6, 0.55, 0, 0.04); p.ball(PORC, [0, 0.05, 0.08], [0.17, 0.22, 0.13], 8); p.detail(0.12, () => { for (const s of [-1, 1]) { p.ball(PORC, [s * 0.25, 0.1, 0.05], [0.1, 0.24, 0.07], 6); p.ball(PORC, [s * 0.16, -0.3, 0.05], [0.12, 0.12, 0.07], 6); } p.ball(PORC, [0, 0.36, 0.06], [0.24, 0.1, 0.08], 6); }); });
  }
  for (const x of xs) for (const y of kind === 'bow' ? [19.55] : [16.55, 19.55]) stamp(q, 'fr dot10', x, y, 0, (p) => p.ball(RED10, [0, 0, 0.0], [0.11, 0.18, 0.05], 8));
  q.box(PORC, a, b, 7.85, 8.55, 0, 0.08); void top;
}
const row10 = (y: Pt2, lo: number, hi: number, skip: number[]): FrontRow => ({ y, w: 0.82, lo, hi, frame: 0, sill: true, sash: [2, 2], bays: Object.fromEntries(skip.map((i) => [i, null])) });
// each half: its fields between the piers of the city's outline
const LA = 23.55, LB = 28.0, FA: Pt2[] = [[0, 3.4], [4.8, 8.42], [9.55, 13.15], [14.33, 18.2], [19.65, 23.3]], FB: Pt2[] = [[1.36, 5.34], [6.7, 10.42], [11.72, 15.45], [16.81, 20.3], [21.65, 28.0]], KA: Kind10[] = ['flat', 'bow', 'bow', 'flat', 'flat'], KB: Kind10[] = ['flat', 'flat', 'bow', 'bow', 'gate'];
const axes10 = (f: Pt2[], k: Kind10[]): number[] => f.flatMap(([a, b], i) => { const c = (a + b) / 2, u = (b - a - 0.3) / 3; return k[i] === 'gate' ? [a + 1.0, a + 3.05, a + 4.6] : [c - u, c, c + u]; });
const bows = (k: Kind10[]): number[] => k.flatMap((v, i) => (v === 'bow' ? [i * 3, i * 3 + 1, i * 3 + 2] : []));
/** round gable with two seated figures over one field */
function gable10(q: Part, a: number, b: number, y: number): void {
  const c = (a + b) / 2, w = (b - a) / 2 + 0.7, o: Pt2[] = [[c - w, y], [c + w, y], [c + w, y + 0.9], ...Array.from({ length: 11 }, (_, i): Pt2 => { const t = 1 - i / 5; return [c + t * w * 0.86, y + 0.95 + Math.cos((t * Math.PI) / 2) ** 0.7 * 1.0]; }), [c - w, y + 0.9]];
  q.prism(PORC, o, -0.35, 0.3); q.box(RED10, a + 0.1, b - 0.1, y - 0.55, y - 0.1, 0.02, 0.06); q.detail(0.12, () => { for (let k = -2; k <= 2; k++) q.ball(PORC, [c + k * 0.42, y + 1.25 - Math.abs(k) * 0.12, 0.32], [0.18, 0.2, 0.1], 7); });
  for (const s of [-1, 1]) q.figure(PORC, c + s * (w - 0.1), y + 0.9, 0.05, 1.7, { seated: true });
}
const ground10 = (f: Pt2[], k: Kind10[], L: number): Hole[] => [...f.flatMap(([a, b], i): Hole[] => (k[i] === 'gate' ? [{ x: (a + 1.9 + b - 0.4) / 2, w: b - a - 2.3, lo: -1, hi: 3.0, as: 'none', open: true, ring: 0 }] : [{ x: (a + b) / 2, w: b - a - 0.1, lo: -1, hi: 3.3, as: 'none', open: true, ring: 0 }])), ...axes10(f, k).map((x, i): Hole => ({ x, w: k[Math.floor(i / 3)] === 'gate' ? 1.15 : 0.9, lo: 5.0, hi: 7.7, as: 'none', open: true, ring: 0 }))].filter((h) => h.x > 0 && h.x < L);
const upper = (skip: number[]): Record<string, Partial<FrontRow>> => ({ 1: { bays: Object.fromEntries(skip.map((i) => [i, null])) }, 2: { bays: Object.fromEntries(skip.map((i) => [i, null])) } });
/** the ground floor and the storey over it stand in two strips, since their openings do not agree */
function lower10(q: Part, f: Pt2[], k: Kind10[], L: number): void {
  const h = ground10(f, k, L), low = h.filter((o) => o.lo < 0), up = h.filter((o) => o.lo > 0);
  q.wall(GRANITE, 0, L, -1, 4.0, low.map(({ x, w, lo, hi }) => ({ x, w, lo, hi })), 0, 0.3); q.wall(GRANITE, 0, L, 4.0, 7.9, up.map(({ x, w, lo, hi }) => ({ x, w, lo, hi })), 0, 0.25); q.wall(PORC, 0, L, 7.9, 8.6, [], 0, 0.2);
  f.forEach(([a, b], i) => field10(q, a, b, k[i], 23)); f.forEach(([, b], i) => { const n = f[i + 1]?.[0]; if (n) pier10(q, (b + n) / 2, 25.4); });
}
export const W10 = house({
  key: 'fr10', house: 'w170278533', photos: ['commons:Aerztekammer.JPG', 'commons:Haus-Weihburggasse 10-12-01.jpg', 'commons:Weihburggasse 10-12-IMG 1877.JPG'],
  top: 25.55, foot: -0.9, wall: PORC, trim: PORC, base: GRANITE, sashes: WHITE10,
  sides: [
    { edges: [61], L: 3.8, x: [1.9], draw: (q, L) => { q.wall(GRANITE, 0, L, -1, 7.9, [{ x: 1.9, w: 2.4, lo: -1, hi: 3.3 }], 0, 0.3); q.wall(PORC, 0, L, 7.9, 8.6, [], 0, 0.2); bay(q, { x: 1.9, w: 2.4, hi: 3.3, kind: 'bank', n: 2, m: DARK10 }); q.pane({ x: 1.9, w: 1.9, lo: 5.0, hi: 7.7 }, 0.02, WHITE10, 2, 2, 0.07); }, rows: { 1: { w: 1.5 }, 2: { w: 1.5 }, 3: { w: 1.5 }, 4: { w: 1.5 } } },
    { edges: Array.from({ length: 18 }, (_, i) => 60 - i), L: LA, x: axes10(FA, KA), rows: upper(bows(KA)), draw: (q, L) => { lower10(q, FA, KA, L); gable10(q, ...FA[3], 25.5); letters(q, '#8c6f4e', 'ÄRZTEKAMMER FÜR WIEN', LA + 0.72, 8.22, 0.6, 0.1, 8.0, 0.08); } },
    { edges: Array.from({ length: 19 }, (_, i) => 42 - i), L: LB, x: axes10(FB, KB), rows: upper(bows(KB)), draw: (q, L) => { lower10(q, FB, KB, L); gable10(q, ...FB[1], 25.5); } },
  ],
  rows: [row10([8.6, 13.4], 9.3, 12.0, []), row10([13.4, 16.95], 13.7, 15.9, []), row10([16.95, 19.9], 17.2, 18.9, []), row10([19.9, 25.5], 20.2, 21.6, [])],
  members: [{ is: 'belt', y: [22.1, 22.5], d: 0.03, m: RED10 }, { is: 'cornice', y: [24.3, 25.56], d: 1.0, under: 'none' }],
});

// ---------------------------------------------------------------- no. 13-15, Zum goldenen Engel: two fronts of white plaster in one

const LIME: Mat = '#cfcdc8', LIME2: Mat = '#d3d1cb', X13 = [1.6, 4.4, 7.1], X15 = [1.2, 3.75, 6.3, 8.85], black: Mat = '#26262a';
const plate = (q: Part, x: number, y: number, w = 0.95, h = 0.55): void => { q.box(black, x - w / 2, x + w / 2, y - h / 2, y + h / 2, 0, 0.05); letters(q, '#dedbd2', 'Flamant', x, y + 0.06, 0.26, 0.051, w * 0.84, 0.004); letters(q, '#dedbd2', 'HOME INTERIORS', x, y - 0.17, 0.08, 0.051, w * 0.7, 0.003, false); };
export const W13 = house({
  key: 'fr13', house: 'r2468785', photos: ['commons:Haus-Weihburggasse 13-15-01.jpg', 'commons:Weihburggasse 13-15-IMG 1883.JPG', 'commons:Weihburggasse 13-15-IMG 1885.JPG'],
  top: 20.25, foot: 4.4, wall: LIME, trim: LIME2, sashes: 'sash#dddbd4', ground: { foot: [0.6, 0.06, '#aeaca6'] },
  sides: [
    {
      edges: [0], L: 8.65, x: X13, bays: [{ x: 3.0, w: 2.9, hi: 3.75, kind: 'home', n: 2, doors: [0, 1], arch: true, m: 'metal#4b4a47', z: -0.32 }, { x: 6.75, w: 2.3, hi: 3.45, lo: 0.75, kind: 'home', n: 1, arch: true, m: 'metal#6b6a66', z: -0.3 }],
      draw: (q, L) => { plate(q, 0.75, 2.0, 1.1, 0.7); plate(q, 5.05, 2.3, 0.85, 0.6); q.box('#3c3a38', 0.12, 0.98, 2.6, 4.2, 0, 0.05); q.box('#c8bda6', 0.2, 0.9, 3.1, 4.1, 0.05, 0.055); q.on([0.1, 0.12], [0.1, 1.15], (p, l) => { p.box(black, 0, l, 5.3, 8.9, -0.03, 0.03, true); }); q.box(LIME2, 0.9, L - 0.2, 4.72, 5.35, 0, 0.04); pipe(q, 0.62, 17.8, 'metal#c4c3bf'); },
      rows: { 2: { lo: 9.3, hi: 11.1, y: [8.6, 12.4] }, 3: { y: [12.4, 16.3], lo: 13.1, hi: 14.95, frame: 0.2 }, 4: { y: [16.3, 20.2], lo: 16.9, hi: 18.3 } },
    },
    { edges: [1], L: 10.2, x: X15, bays: shops(X15, { w: 1.65, hi: 3.3, lo: 0.75, kind: 'home', n: 1, arch: true, m: 'metal#7a3a33', z: -0.3 }), draw: (q) => { plate(q, 2.5, 4.62, 1.0, 0.55); }, rows: { 1: { head: 'gable', rise: 0.36, lo: 5.35, hi: 7.55 }, 2: { y: [8.6, 11.6], lo: 8.95, hi: 10.65, head: 'none', frame: 0.16 }, 3: { y: [11.6, 15.0], lo: 12.15, hi: 13.85, head: 'slab', frame: 0.1 } } },
  ],
  rows: [
    { y: [5.15, 8.6], w: 1.2, lo: 5.4, hi: 7.55, head: 'swung', frieze: 0.18, rise: 0.36, out: 0.34, frame: 0.2, sill: false, sash: [2, 3] },
    { y: [8.6, 11.6], w: 1.15, lo: 8.85, hi: 10.55, head: 'swung', frieze: 0.14, rise: 0.26, out: 0.28, frame: 0.18, sash: [2, 3] },
    { y: [11.6, 15.0], w: 1.12, lo: 12.3, hi: 14.0, frame: 0.16, sash: [2, 3] },
    { y: [15.0, 18.45], w: 1.05, lo: 15.4, hi: 16.75, frame: 0.1, sash: [2, 2] },
  ],
  members: [
    { is: 'cornice', y: [4.35, 4.72], d: 0.22, under: 'none' }, { is: 'belt', y: [5.0, 5.18], d: 0.1 }, { is: 'belt', line: 1, y: [11.15, 11.5], d: 0.16 }, { is: 'cornice', line: 1, y: [17.55, 18.46], d: 0.5, under: 'none' }, { is: 'cornice', line: 0, y: [19.3, 20.24], d: 0.5, under: 'none' },
    { is: 'awning', line: 0, at: [0, 1, 2], w: 1.2, y: 7.5, awning: { m: '#2b2b2d', d: 0.8, drop: 0.95, valance: 0.14, s: 'Flamant', ink: '#d9d6cc' } }, { is: 'awning', line: 1, at: [0, 1, 2, 3], w: 1.15, y: 7.5, awning: { m: '#2b2b2d', d: 0.8, drop: 0.9, valance: 0.14 } },
    { is: 'banner', line: 0, at: [-0.9], y: 8.9, z: 0.15, banner: { m: '#242428', w: 1.05, h: 3.7, s: 'Flamant', ink: '#e2dfd6', held: true } },
  ],
});

// ---------------------------------------------------------------- no. 16: yellow, the bookseller's black shop front on both sides of the corner

const YELLOW: Mat = '#cdbb8c', PALE16: Mat = '#d6d0bf', INK16: Mat = 'sash#232826', X16 = [2.1, 5.3, 7.9, 10.35];
function shop16(q: Part, a: number, b: number, n: number, doors: number[], name: string): void {
  q.box(INK16, a, b, 3.05, 4.0, 0, 0.22, true); ledge(q, INK16, a, b, 0.22, [[0, 3.95], [0.1, 4.02], [0.24, 4.14], [0, 4.2]]); letters(q, '#b39a52', name, (a + b) / 2, 3.52, 0.42, 0.225, (b - a) * 0.86, 0.02);
  for (const x of [a + 0.13, b - 0.13]) { q.box(INK16, x - 0.13, x + 0.13, -0.6, 3.05, 0, 0.22); q.box(INK16, x - 0.07, x + 0.07, 0.9, 2.8, 0.22, 0.26); }
  q.box(INK16, a + 0.26, b - 0.26, -0.6, 0.7, 0, 0.16); const w = (b - a - 0.52) / n; for (let i = 0; i < n; i++) glazed(q, { kind: 'books', from: a, width: b - a, seed: 0.35 }, a + 0.26 + i * w, a + 0.26 + (i + 1) * w, doors.includes(i) ? 0.05 : 0.7, 3.05, 0.1, INK16, 1, doors.includes(i) ? [0] : [], 0.07);
}
export const W16 = house({
  key: 'fr16', house: 'w170280215', photos: ['commons:Haus-Weihburggasse 16-01.jpg'],
  top: 16.85, foot: 4.3, wall: YELLOW, trim: PALE16, sashes: 'sash#39433f',
  sides: [{
    edges: [24], L: 11.65, x: X16, ground: { course: 0.46, len: 1.0, deep: 0.035, from: 0.3, to: 4.1 }, holes: [{ x: 1.75, w: 1.7, lo: -1, hi: 3.2, arch: true, as: 'way', deep: 6, m: '#b9a87c', ring: 0.1, wedge: 0.3 }],
    draw: (q, L) => {
      shop16(q, 3.25, L - 0.15, 6, [3], 'AICHINGER, BERNHARD & COMP.');
      // the shop goes on round the corner, on the wall that stands clear of the neighbour
      q.on([-0.01, -4.9], [-0.01, 0], (p, l) => { shop16(p, 0.1, l - 0.2, 3, [], 'AICHINGER, BERNHARD & COMP.'); p.box(PALE16, 0, l, 9.15, 9.45, 0, 0.08); for (const [x, y] of [[2.9, 5.7], [2.9, 10.3]]) { p.box(PALE16, x - 0.42, x + 0.42, y - 0.5, y + 0.5, 0, 0.05); p.pane({ x, w: 0.5, lo: y - 0.32, hi: y + 0.32 }, 0.055, 'sash#39433f', 2, 0, 0.05); } });
      for (let i = 0; i < 24; i++) bracket(q, PALE16, 0.25 + i * 0.485, 4.05, 4.42, 0, 0.2, 0.17);
    },
  }],
  rows: [
    { y: [4.7, 9.3], w: 1.25, lo: 5.15, hi: 7.8, frame: 0.14, head: 'gable', frieze: 0.14, rise: 0.36, out: 0.28, sash: [2, 4], bays: { 0: { w: 2.2, sash: [3, 4], rise: 0.6 } } },
    { y: [9.3, 12.75], w: 1.25, lo: 9.75, hi: 11.85, frame: 0.14, head: 'slab', frieze: 0.12, out: 0.22, sash: [2, 3], bays: { 0: { w: 2.1, sash: [3, 3] } } },
    { y: [12.75, 16.85], w: 1.2, lo: 13.2, hi: 15.2, frame: 0.12, sash: [2, 3], bays: { 0: { w: 2.05, sash: [3, 3] } } },
  ],
  members: [{ is: 'cornice', y: [4.38, 4.72], d: 0.3, under: 'none' }, { is: 'belt', y: [9.1, 9.42], d: 0.12 }, { is: 'belt', y: [12.6, 12.82], d: 0.09 }, { is: 'cornice', y: [15.9, 16.86], d: 0.5, under: 'none' }],
});


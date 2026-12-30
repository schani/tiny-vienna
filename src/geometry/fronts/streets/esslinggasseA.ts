import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import { hang } from './boersegasseF';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { base, none, placed, roofed, share } from './ringKit';
import { ledge } from './suedwestKit';

/** Eßlinggasse 5, 7 and 9. The pieces stand on the plane z = 0 of their fronts, metres from the left end. */
export const S = 'essling';
const flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2];
/** wall below the zero on the slope */
const deep = (q: Part, m: Mat, a: number, b: number, d: number): void => { q.box(m, a, b, -1.6, -0.2, -0.3, d); };
/** arch of a window: light pane over a cross bar, two casements below */
const lunette = (q: Part, x: number, w: number, lo: number, hi: number, m: Mat, bar: number, z = -0.22): void => { q.pane({ x, w, lo, hi, arch: true }, z, m, 1, 0, 0.07, '#3d474a'); q.box(m, x - w / 2, x + w / 2, bar - 0.06, bar + 0.06, z, z + 0.09); };

// ---------------------------------------------------------------- no. 7, Hotel Bajazzo: yellow, eight axes, a portal at the left end and four glass dormers

const Y = { wall: '#d0b789', trim: '#d4bc90', dark: '#b9a276', sash: 'sash#603f3a', stone: '#a9a294' } as const, L7 = 22.6, X7 = [1.55, 4.23, 6.9, 9.55, 12.22, 14.88, 17.55, 20.2];
const axis7 = (q: Part, x: number): void => stamp(q, 'es7 axis', x, 0, 0, (t) => {
  // first storey: apron with a ring, moulded frame, straight hood on long brackets, garland
  const apron = (y: number, w: number): void => { panel(t, Y.trim, -w, w, y - 0.52, y - 0.08, 0, 0.09, 0.05); ledge(t, Y.trim, w + 0.04, y, 0.17); t.arc(Y.trim, 0, y - 0.3, 0.1, 0.15, 0, 0.06, 0, Math.PI * 2, 10); };
  apron(11.05, 0.96); panel(t, Y.trim, -0.78, 0.78, 11.05, 13.72, 0, 0.21, 0.08); for (const s of [-1, 1]) t.box(Y.trim, s * 0.93 - 0.13, s * 0.93 + 0.13, 11.05, 14.4, 0, 0.05); roofed(t, Y.trim, 0.72, 13.72, 14.78, { out: 0.42, brackets: 1.0 }); t.detail(0.1, () => { for (const s of [-1, 1]) { hang(t, s < 0 ? -0.62 : 0.06, s < 0 ? -0.06 : 0.62, 14.22, 0.06, 0.24, 0.08, Y.trim); leaf(t, Y.trim, [s * 0.96, 13.55], [s * 0.96, 13.1], 0.16, 0.05, 0.08, 0, true); } });
  // second storey: the same under a gable
  apron(15.55, 0.9); panel(t, Y.trim, -0.74, 0.74, 15.55, 18.02, 0, 0.19, 0.08); for (const s of [-1, 1]) { t.box(Y.trim, s * 0.9 - 0.13, s * 0.9 + 0.13, 15.55, 18.6, 0, 0.05); t.detail(0.1, () => leaf(t, Y.trim, [s * 0.93, 17.8], [s * 0.93, 17.4], 0.16, 0.05, 0.08, 0, true)); } roofed(t, Y.trim, 0.7, 18.02, 18.98, { out: 0.42, rise: 0.56, brackets: 0.85 }); t.prism(Y.dark, [[-0.85, 19.04], [0.85, 19.04], [0, 19.4]], 0, 0.11);
  for (const s of [-1, 1]) scroll(t, Y.trim, s * 0.62, 19.5, 19.98, 0, 0.17, 0.15);
  // top storey
  panel(t, Y.trim, -0.7, 0.7, 20.18, 22.24, 0, 0.17, 0.06); t.box(Y.trim, -0.72, 0.72, 22.24, 22.5, 0, 0.05); ledge(t, Y.trim, 0.86, 22.68, 0.2);
});
/** box of glass over the cornice */
const glassBox = (q: Part, x: number): void => stamp(q, 'es7 dormer', x, 0, 0, (t) => {
  const m = 'metal#c3c8c8', g = '#6f7f86'; t.box(m, -0.78, 0.78, 25.3, 28.08, -0.4, 0.3); for (const s of [-1, 1]) t.quad(`glass${g}`, [s * 0.785, 25.5, s > 0 ? 0.26 : -0.3], [s * 0.785, 25.5, s > 0 ? -0.3 : 0.26], [s * 0.785, 27.95, s > 0 ? -0.3 : 0.26], [s * 0.785, 27.95, s > 0 ? 0.26 : -0.3]); t.pane({ x: 0, w: 1.4, lo: 25.45, hi: 27.95 }, 0.31, m, 2, 0, 0.06, g); t.box(m, -0.86, 0.86, 28.08, 28.16, -0.4, 0.4); t.box('glass#93a3a8', -0.8, 0.8, 28.16, 28.19, 0.3, 0.95); for (const s of [-1, 1]) t.box(m, s * 0.8 - 0.03, s * 0.8 + 0.03, 28.12, 28.17, 0.3, 0.98);
});
const G7 = { top: 6.5, wall: Y.wall, trim: Y.trim, course: 0.46, len: 40, deep: 0.025, foot: [0.62, 0.04, Y.stone] as [number, number, Mat] }, round = (x: number, w: number, hi: number): Hole => ({ x, w, lo: 0.72, hi, arch: true, as: 'none', open: true, ring: 0.02 });
const no7 = base([{ ...G7, a: 0, b: L7, split: 3.1, holes: [{ x: X7[0], w: 1.42, lo: 0.1, hi: 4.75, arch: true, as: 'door', m: 'sash#2f2722', light: 'wood', ring: 0.26, out: 0.12 }, round(4.18, 1.5, 4.36), { ...round(6.86, 1.56, 4.36), lo: 0.1 }, { ...round(9.55, 1.52, 4.36), lo: 0 }, { ...round(12.24, 1.5, 4.34), lo: 3.42 }, { ...round(14.92, 1.5, 4.34), lo: 3.42 }, { x: 13.4, w: 4.3, lo: -0.2, hi: 2.78, as: 'none', open: true, ring: 0.02 }, round(17.62, 1.5, 4.34), round(20.3, 1.5, 4.34)] }], (q) => {
  deep(q, Y.stone, 0, 11.2, 0.04); deep(q, Y.stone, 15.6, L7, 0.04); q.box('#8d877c', 11.2, 15.6, -1.6, -0.18, -0.4, 0.02); q.box('#8f897e', 0.8, 2.3, -0.3, 0.1, -0.3, 0.3);
  // portal: fluted pilasters with ionic heads on tall feet, entablature with teeth, head on the keystone
  for (const x of [0.4, 2.76]) stamp(q, 'es7 pil', x, 0, 0, (t) => { t.box(Y.stone, -0.36, 0.36, -0.4, 0.5, 0, 0.32); t.box(Y.trim, -0.33, 0.33, 0.5, 1.4, 0, 0.29); t.box(Y.trim, -0.37, 0.37, 1.4, 1.54, 0, 0.33); t.box(Y.trim, -0.31, 0.31, 1.54, 1.78, 0, 0.26); t.box(Y.trim, -0.25, 0.25, 1.78, 4.72, 0, 0.2); t.detail(0.05, () => { for (let k = 0; k < 6; k++) t.flat(Y.dark, -0.215 + k * 0.08, -0.185 + k * 0.08, 1.95, 4.6, 0.204); }); t.box(Y.trim, -0.27, 0.27, 4.72, 4.96, 0, 0.24); for (const s of [-1, 1]) { t.arc(Y.trim, s * 0.26, 4.84, 0, 0.13, 0.05, 0.28, 0, Math.PI * 2, 10); t.arc(Y.dark, s * 0.26, 4.84, 0.05, 0.08, 0.28, 0.285, 0, Math.PI * 2, 8); } t.box(Y.trim, -0.34, 0.34, 4.96, 5.05, 0, 0.29); });
  q.box(Y.trim, 0.06, 3.1, 5.05, 5.3, 0, 0.26); q.box(Y.trim, 0.1, 3.06, 5.3, 5.98, 0, 0.23); q.box(Y.trim, 0.06, 3.1, 5.28, 5.36, 0, 0.29); q.detail(0.06, () => q.dentils(Y.trim, 0.1, 3.06, 5.98, 6.07, 0.23, 0.29, 0.1)); q.run([[0, 0], [0, 0.24], [3.16, 0.24], [3.16, 0]], [[0, 6.07], [0.06, 6.09], [0.1, 6.2], [0.2, 6.28], [0.24, 6.48], [0, 6.52]], Y.trim); q.prism(Y.trim, [[X7[0] - 0.13, 4.72], [X7[0] + 0.13, 4.72], [X7[0] + 0.19, 5.08], [X7[0] - 0.19, 5.08]], 0, 0.24); for (const s of [-1, 1]) q.box(Y.trim, X7[0] + s * 0.86 - 0.17, X7[0] + s * 0.86 + 0.17, 3.86, 4.04, 0, 0.18);
  for (const s of [-1, 1]) { q.arc('sash#3b322c', X7[0] + s * 0.34, 3.2, 0.17, 0.23, -0.29, -0.24, 0, Math.PI * 2, 12); }
  // window of the restaurant, its door under a purple hood, red door, garage under two half-round windows, last windows
  const red = Y.sash; lunette(q, 4.18, 1.5, 0.72, 4.36, red, 3.42); q.box(red, 4.18 - 0.75, 4.18 + 0.75, 3.2, 3.42, -0.22, -0.14); for (const y of [1.35, 1.95, 2.55]) q.box(red, 3.43, 4.93, y - 0.025, y + 0.025, -0.22, -0.16); q.box(red, 4.15, 4.21, 0.72, 4.3, -0.22, -0.15);
  { const x = 6.86, r = 0.78, s = 4.36 - r, m = '#5d2b38'; q.pane({ x, w: 1.56, lo: 0.4, hi: 4.36, arch: true }, -0.3, 'sash#35261f', 1, 0, 0.08, '#4a3c2e'); for (const u of [-0.4, 0, 0.4]) q.box('sash#35261f', x + u - 0.05, x + u + 0.05, 0.4, 3.0, -0.3, -0.22); for (const y of [1.1, 1.6, 2.1, 2.6]) q.box('sash#35261f', x - r, x + r, y - 0.02, y + 0.02, -0.3, -0.25); q.box('#5b554e', x - r, x + r, -0.4, 0.25, -0.3, 0.3); q.box('#5b554e', x - r, x + r, 0.25, 0.42, -0.34, 0.0);
    const N = 10, A = (i: number): [number, number, number] => { const a = (i / N) * Math.PI; return [x - r * Math.cos(a), s + r * Math.sin(a), 0.02]; }, B = (i: number, y: number): [number, number, number] => { const a = (i / N) * Math.PI; return [x - (r + 0.02) * Math.cos(a), y, 0.02 + 0.78 * Math.sin(a)]; }; q.curve(() => { for (let i = 0; i < N; i++) { const C = (k: number): [number, number, number] => { const a = A(k), b = B(k, 3.1); return [(a[0] + b[0]) / 2, a[1] * 0.62 + b[1] * 0.38, b[2] * 0.72]; }, w = i % 2 ? m : '#66313f'; q.quad(w, B(i, 3.1), B(i + 1, 3.1), C(i + 1), C(i)); q.quad(w, C(i), C(i + 1), A(i + 1), A(i)); q.quad('#512431', B(i, 2.92), B(i + 1, 2.92), B(i + 1, 3.1), B(i, 3.1)); } }); }
  { const x = 9.55; lunette(q, x, 1.52, 3.45, 4.36, red, 3.5); q.box('sash#7c3b30', x - 0.76, x + 0.76, -0.4, 3.45, -0.3, -0.16); q.box('sash#6b3028', x - 0.28, x + 0.62, 0.1, 2.2, -0.16, -0.14); q.box('metal#c9c7c0', x - 0.2, x - 0.05, 1.05, 1.12, -0.14, -0.08); }
  for (const x of [12.24, 14.92]) { lunette(q, x, 1.5, 3.42, 4.34, red, 3.44); for (const u of [-0.25, 0.25]) q.box(red, x + u - 0.025, x + u + 0.025, 3.42, 4.22, -0.22, -0.16); q.box(red, x - 0.7, x + 0.7, 3.8, 3.85, -0.22, -0.16); q.box(Y.trim, x - 0.8, x + 0.8, 3.36, 3.43, -0.1, 0.05); }
  q.box('#7a3b30', 11.25, 12.72, -0.5, 2.78, -0.3, -0.12); q.box('#cbb48a', 12.72, 14.02, -0.5, 2.78, -0.3, -0.13); q.box('#7a3b30', 14.02, 15.55, -0.5, 2.78, -0.3, -0.12);
  for (const x of [17.62, 20.3]) { lunette(q, x, 1.5, 0.72, 4.34, red, 3.42); q.box(red, x - 0.75, x + 0.75, 3.0, 3.42, -0.22, -0.14); for (const y of [1.6, 2.3]) q.box(red, x - 0.75, x + 0.75, y - 0.025, y + 0.025, -0.22, -0.16); q.box(red, x - 0.03, x + 0.03, 0.72, 4.3, -0.22, -0.15); }
  // oval board of the hotel, lamps, number
  const o = new Part(), oval = (a: number, b: number) => Array.from({ length: 18 }, (_, k): [number, number] => { const t = (k / 18) * Math.PI * 2; return [Math.cos(t) * a, Math.sin(t) * b]; }); o.prism('#1f1e1d', oval(0.62, 0.42), -0.07, 0.07); for (const s of [0, Math.PI]) { const f = new Part(); f.prism('#d9d6cc', oval(0.54, 0.34), 0.07, 0.08); letters(f, '#262322', 'Hotel', 0, 0.05, 0.2, 0.085, 0.6, 0.004, true); letters(f, '#262322', 'Bajazzo', 0, -0.17, 0.2, 0.085, 0.86, 0.004, true); o.add(f, 0, 0, 0, s); } q.add(o, 3.2, 3.95, 0.98, Math.PI / 2); q.box('iron#25272a', 3.18, 3.22, 4.42, 4.46, 0, 1.55); q.limb('iron#25272a', [3.2, 4.95, 0.02], [3.2, 4.44, 0.7], 0.02, 0.02, 5); for (const z of [0.6, 1.36]) q.box('iron#25272a', 3.19, 3.21, 4.3, 4.44, z - 0.01, z + 0.01);
  for (const x of [5.5, 8.3]) { q.box('#23272b', x - 0.03, x + 0.03, 2.55, 2.75, 0, 0.12); q.lathe('#23272b', [[0.05, 2.36], [0.1, 2.42], [0.12, 2.72], [0.03, 2.86]], x, 0.17, 6); q.lathe('lamp#d8c79a', [[0.085, 2.44], [0.1, 2.7]], x, 0.17, 6); }
  q.box('#e2ded4', 3.4, 3.72, 4.52, 4.78, 0.02, 0.05); q.detail(0.03, () => q.text('#333', '7', 3.56, 4.58, 0.15, 0.052, 0, 6.4, true)); for (const x of [8.4, 10.5]) q.lathe('metal#8f8a80', [[0.07, 5.6], [0.08, 5.75], [0.04, 5.8]], x, 0.12, 6);
  for (const x of X7) axis7(q, x); for (const x of [2.7, 7.2, 11.7, 16.2]) glassBox(q, x);
  // sheet metal between the dormers, up to the ridge line of the city's roof
  const dx = [0.02, 1.92, 3.48, 6.42, 7.98, 10.92, 12.48, 15.42, 16.98, L7 - 0.02]; for (let i = 0; i < dx.length; i += 2) { const [a, b] = [dx[i], dx[i + 1]]; q.quad('metal#4f5b57', [a, 25.2, 0.62], [b, 25.2, 0.62], [b, 28.1, 0.02], [a, 28.1, 0.02]); q.quad('glass#5f6d70', [a + 0.05, 25.42, 0.6], [b - 0.05, 25.42, 0.6], [b - 0.05, 26.2, 0.44], [a + 0.05, 26.2, 0.44]); } for (const [x, s] of [[0.02, -1], [L7 - 0.02, 1]] as const) { const p: Array<[number, number, number]> = [[x, 25.2, 0], [x, 25.2, 0.62], [x, 28.1, 0.02]]; if (s < 0) q.tri('metal#4f5b57', p[0], p[1], p[2]); else q.tri('metal#4f5b57', p[1], p[0], p[2]); }
});
const N7: FrontPlan = {
  house: 'context-2300', photos: ['commons:Esslinggasse 08.JPG', 'commons:Esslinggasse 09.JPG', 'commons:Esslinggasse 04.JPG'], shop: -1, open: true, top: 25.2, wall: Y.wall, trim: Y.trim, sashes: Y.sash,
  lines: [{ edges: [8, 9, 10], at: share(X7, L7) }],
  rows: [none, { ...flat, y: [6.5, 10.5], lo: 7.12, hi: 8.95, w: 1.14, sash: two, face: 'bands', course: 0.42, deep: 0.05 }, { ...flat, y: [10.5, 15.0], lo: 11.05, hi: 13.52, w: 1.14, sash: two, face: 'joints', course: 0.45, len: 40 }, { ...flat, y: [15.0, 19.85], lo: 15.55, hi: 17.84, w: 1.1, sash: two, face: 'joints', course: 0.45, len: 40 }, { ...flat, y: [19.85, 25.2], lo: 20.2, hi: 22.08, w: 1.06, sash: two, face: 'joints', course: 0.45, len: 40 }],
  members: [...placed(S, [['No7', 0]]), { is: 'cornice', y: [6.2, 6.62], d: 0.2, under: 'none' }, { is: 'belt', y: [9.35, 9.55], d: 0.08 }, { is: 'cornice', y: [9.72, 10.52], d: 0.46, under: 'teeth' }, { is: 'belt', y: [19.94, 20.1], d: 0.14 }, { is: 'belt', y: [23.2, 23.32], d: 0.07 }, { is: 'frieze', y: [23.38, 23.72], motif: 'rosettes', step: 0.36 }, { is: 'cornice', y: [23.78, 25.2], d: 0.95, under: 'corbels', step: 0.68 }],
};

// ---------------------------------------------------------------- no. 9: white storeys over a grey ground floor of three rows of windows between fluted piers

const W9 = { wall: '#dbdad6', trim: '#dfdeda', grey: '#a6a2a2', pier: '#a9a5a5', red: 'sash#573938', white: 'sash#d6d6d2' } as const, L9 = 22.6, X9 = [1.73, 4.38, 7.02, 9.67, 12.33, 15.0, 17.67, 20.33];
const axis9 = (q: Part, x: number): void => stamp(q, 'es9 axis', x, 0, 0, (t) => {
  for (const [a, b, z] of [[1.12, 1.24, 0.045], [0.99, 1.12, 0.1], [0.9, 0.99, 0.07], [0.82, 0.9, 0.035]] as const) { for (const s of [-1, 1]) t.box(W9.pier, s < 0 ? -b : a, s < 0 ? -a : b, -0.9, 8.9 + b, 0, z); t.box(W9.pier, -a, a, 8.9 + a, 8.9 + b, 0, z); }
  t.detail(0.04, () => { for (const s of [-1, 1]) for (const u of [1.02, 1.055, 1.09]) t.box('#8f8b8c', s * u - 0.007, s * u + 0.007, -0.3, 9.95, 0.1, 0.106); });
  t.box(W9.trim, -0.62, 0.62, 7.58, 7.68, 0, 0.07); t.box(W9.pier, -0.8, 0.8, 5.95, 6.06, 0, 0.05); t.box(W9.pier, -0.8, 0.8, 3.86, 3.98, 0, 0.05);
  for (const y of [4.42, 4.86]) { t.limb(W9.red, [-0.72, y, 0.06], [0.72, y, 0.06], 0.02, 0.02, 5); for (const s of [-1, 1]) t.ball(W9.red, [s * 0.72, y, 0.06], 0.045, 6); }
  panel(t, W9.trim, -0.95, 0.95, 11.2, 14.22, 0, 0.16, 0.06); panel(t, W9.trim, -0.84, 0.84, 11.31, 14.1, 0.02, 0.13, 0.055); t.box(W9.trim, -0.7, 0.7, 11.38, 11.48, 0, 0.13);
  panel(t, W9.trim, -0.95, 0.95, 15.62, 18.42, 0, 0.15, 0.06); panel(t, W9.trim, -0.84, 0.84, 15.73, 18.31, 0.02, 0.13, 0.055); t.box(W9.trim, -0.7, 0.7, 15.8, 15.9, 0, 0.13);
  for (const s of [-1, 1]) t.box(W9.trim, s * 0.8 - 0.05, s * 0.8 + 0.05, 19.75, 22.3, 0, 0.03);
});
const G9 = { top: 3.86, wall: W9.grey, trim: W9.pier, course: 0 }, cell = (x: number): Hole => ({ x, w: 1.16, lo: 0.28, hi: 0.98, as: 'sash', m: 'sash#cfcecb', ring: 0.02, cols: 2 });
const no9 = base([{ ...G9, a: 0, b: L9, split: 1.2, holes: X9.flatMap((x, i): Hole[] => (i === 0 ? [{ x, w: 1.5, lo: 0, hi: 3.26, as: 'none', open: true, ring: 0.02 }] : i === 3 ? [{ x, w: 1.42, lo: 0, hi: 3.26, as: 'none', open: true, ring: 0.02 }] : [cell(x), { x, w: 1.42, lo: 1.55, hi: 3.22, as: 'sash', m: W9.red, ring: 0.02, sill: true }])) }], (q) => {
  deep(q, W9.grey, 0, L9, 0.01); for (const x of X9) axis9(q, x);
  // door of light wood in a deep recess, glass door under a slate board
  { const x = X9[0], z = -0.62; for (const s of [-1, 1]) q.box(W9.grey, s < 0 ? x - 0.77 : x + 0.73, s < 0 ? x - 0.73 : x + 0.77, -0.2, 3.26, z, -0.3); q.box(W9.grey, x - 0.77, x + 0.77, 3.24, 3.3, z, -0.3); q.box('#8b8784', x - 0.77, x + 0.77, -0.4, 0.06, z, 0.03); q.pane({ x, w: 1.5, lo: 0.06, hi: 3.26 }, z, 'sash#8c6a45', 2, 4, 0.12, '#3e4a4c'); }
  { const x = X9[3]; q.box('#8b8784', x - 0.71, x + 0.71, -0.4, 0.04, -0.34, 0.03); q.pane({ x, w: 1.42, lo: 0.04, hi: 3.26 }, -0.3, W9.red, 1, 0, 0.08, '#2f5a47'); q.box(W9.red, x - 0.3, x - 0.24, 0.04, 3.2, -0.3, -0.24); q.box(W9.red, x + 0.24, x + 0.3, 0.04, 3.2, -0.3, -0.24); q.box('metal#c9cbca', x + 0.32, x + 0.36, 0.9, 1.6, -0.24, -0.2); }
  q.box('#3f4444', 8.35, 12.46, 3.36, 3.86, 0, 0.27); q.box('#e0ddd4', 0.12, 0.36, 2.3, 2.42, 0.01, 0.03);
  // bands under the cornice
  for (const [y, d] of [[22.95, 0.05], [23.12, 0.1], [23.29, 0.16], [23.46, 0.22]] as const) q.box(W9.trim, 0, L9, y, 23.62, 0, d);
  q.box('metal#8a8d8c', 0.02, 0.1, -0.4, 10.2, 0, 0.09);
});
const N9: FrontPlan = {
  house: 'context-2303', photos: ['commons:Esslinggasse 12.JPG', 'commons:Esslinggasse 08.JPG'], shop: -1, open: true, top: 25.25, reveal: 0.2, wall: W9.wall, trim: W9.trim, sashes: W9.white,
  lines: [{ edges: [10], at: share(X9, L9) }],
  rows: [none, { ...flat, y: [3.86, 7.0], lo: 3.98, hi: 5.92, w: 1.42, sash: [3, 3], wall: W9.grey, sashes: W9.red }, { ...flat, y: [7.0, 11.0], lo: 7.68, hi: 9.42, w: 1.12, sash: two, wall: W9.grey, sashes: W9.red }, { ...flat, y: [11.0, 15.0], lo: 11.47, hi: 13.92, w: 1.18, sash: two }, { ...flat, y: [15.0, 19.6], lo: 15.89, hi: 18.12, w: 1.18, sash: two }, { ...flat, y: [19.6, 25.25], lo: 19.87, hi: 21.84, w: 1.08, sash: two }],
  members: [...placed(S, [['No9', 0]]), { is: 'belt', y: [10.96, 11.04], d: 0.05 }, { is: 'belt', y: [19.56, 19.68], d: 0.06 }, { is: 'belt', y: [22.2, 22.25], d: 0.025 }, { is: 'cornice', y: [23.6, 25.25], d: 0.92, under: 'none' }],
};

// ---------------------------------------------------------------- no. 5, corner of Neutorgasse (14): grey-white and apricot, bay with a loggia beside the corner, round-headed windows at the top

const A = { wall: '#d2b69f', trim: '#cbc8c0', stone: '#c9c6be', rough: '#c3c0b8', field: '#d0cdc5', sash: 'sash#d2d2cc', dark: 'sash#3c3a37' } as const, L5 = 27.86, N5 = 22.85, C5 = 1.03;
const X5 = [2.9, 7.1, 9.75, 12.4, 15.05, 17.7, 20.3, 24.5], M5 = X5.map((x) => N5 - x).filter((x) => x > 7).reverse(), XN = [M5[0] - 4.2, ...M5.slice(0), N5 - 7.1, N5 - 2.9].filter((x, i, l) => x > 1 && l.indexOf(x) === i).sort((a, b) => a - b);
const hood5 = (t: Part, half: number): void => {
  // second storey between flat piers, straight hood that carries the apron of the next window
  for (const s of [-1, 1]) t.box(A.trim, s * (half + 0.14) - 0.14, s * (half + 0.14) + 0.14, 11.02, 14.1, 0, 0.08); t.box(A.trim, -half - 0.28, half + 0.28, 11.05, 11.5, 0, 0.06); ledge(t, A.trim, half + 0.2, 11.55, 0.12); t.box(A.trim, -half - 0.3, half + 0.3, 13.95, 14.55, 0, 0.12); t.run([[-half - 0.42, 0], [half + 0.42, 0]], [[0, 14.5], [0.14, 14.54], [0.18, 14.72], [0.34, 14.8], [0.36, 14.96], [0, 15.0]], A.trim);
  // third storey: apron, frame, gable on brackets
  t.box(A.trim, -half - 0.3, half + 0.3, 15.4, 16.12, 0, 0.1); ledge(t, A.trim, half + 0.36, 16.28, 0.2); panel(t, A.trim, -half - 0.24, half + 0.24, 16.28, 18.68, 0, 0.23, 0.09); roofed(t, A.trim, half + 0.06, 18.68, 19.36, { out: 0.44, rise: 0.58, brackets: 0.55 }); t.prism(A.rough, [[-half * 0.95, 19.42], [half * 0.95, 19.42], [0, 19.8]], 0, 0.12);
};
const axis5 = (q: Part, x: number, wide = false): void => stamp(q, `es5 axis ${wide}`, x, 0, 0, (t) => { const h = wide ? 0.68 : 0.55; hood5(t, h); for (const s of [-1, 1]) t.box(A.trim, s * (h + 0.14) - 0.14, s * (h + 0.14) + 0.14, 6.95, 9.45, 0, 0.1); t.box(A.trim, -h - 0.28, h + 0.28, 9.38, 9.62, 0, 0.13);
  // round window of the top storey between slim pilasters
  t.arc(A.trim, 0, 21.95, 0.5, 0.64, 0, 0.09, 0, Math.PI, 12); for (const s of [-1, 1]) { t.box(A.trim, s * 0.57 - 0.07, s * 0.57 + 0.07, 20.55, 21.95, 0, 0.09); t.box(A.trim, s * 0.62 - 0.14, s * 0.62 + 0.14, 21.85, 21.98, 0, 0.12); } });
/** quoins from 11 m up, long and short */
const quoin5 = (q: Part, x: number, dir: 1 | -1, y1 = 20.3): void => { const n = Math.round((y1 - 11.1) / 0.46), h = (y1 - 11.1) / n; for (let k = 0; k < n; k++) { const w = k % 2 ? 0.5 : 0.82; q.box(A.stone, dir > 0 ? x : x - w, dir > 0 ? x + w : x, 11.1 + k * h + 0.035, 11.1 + (k + 1) * h - 0.035, 0, 0.09); } };
/** blind fields of the top storey between the windows */
const attic5 = (q: Part, len: number, xs: readonly number[]): void => { const e = [0.05, ...xs, len - 0.05]; for (let i = 0; i + 1 < e.length; i++) { const a = i ? e[i] + 0.72 : e[i], b = i + 2 < e.length ? e[i + 1] - 0.72 : e[i + 1], w = b - a; if (w > 1.9) for (const c of [a + w / 2]) { const r = Math.min(0.55, w / 2 - 0.3); q.arc(A.trim, c, 21.9, r, r + 0.07, 0, 0.05, 0, Math.PI, 10); for (const s of [-1, 1]) q.box(A.trim, c + s * (r + 0.035) - 0.035, c + s * (r + 0.035) + 0.035, 20.6, 21.9, 0, 0.05); q.box(A.trim, c - r, c + r, 20.6, 20.67, 0, 0.05); for (const u of [a + 0.1, b - 0.1]) q.box(A.trim, u - 0.12, u + 0.12, 20.5, 23.1, 0, 0.09); } else if (w > 0.3) q.box(A.trim, a + w / 2 - 0.13, a + w / 2 + 0.13, 20.5, 23.1, 0, 0.09); } };
const lampArm = (q: Part, x: number, y: number): void => { q.box('metal#7d807e', x - 0.03, x + 0.03, y, y + 0.06, 0, 0.42); q.lathe('metal#7d807e', [[0.06, y - 0.36], [0.075, y - 0.3], [0.075, y - 0.02], [0.03, y + 0.02]], x, 0.42, 7); };
const G5 = { top: 6.95, wall: A.field, trim: A.trim, rough: A.stone, course: 0.46, len: 1.9, deep: 0.05, foot: [0.95, 0.07, A.stone] as [number, number, Mat], to: 6.1 };
const big = (x: number): Hole => ({ x, w: 1.86, lo: 0.1, hi: 5.3, arch: true, as: 'none', open: true, ring: 0.28, out: 0.1 }), small = (x: number): Hole => ({ x, w: 1.34, lo: 1.75, hi: 4.95, arch: true, as: 'sash', m: A.sash, ring: 0.22, out: 0.09, cols: 2, rows: 3 });
const show = (q: Part, x: number): void => { q.pane({ x, w: 1.86, lo: 0.25, hi: 5.3, arch: true }, -0.26, A.dark, 1, 0, 0.06, '#46514f'); q.box('#cfc7ae', x - 0.93, x + 0.93, 4.2, 4.4, -0.26, -0.12); q.box(A.stone, x - 0.93, x + 0.93, -0.5, 0.25, -0.3, -0.02); q.box(A.dark, x - 0.93, x + 0.93, 2.9, 2.95, -0.26, -0.21); };
const key = (q: Part, x: number, y: number): void => { q.prism(A.trim, [[x - 0.14, y - 0.05], [x + 0.14, y - 0.05], [x + 0.2, y + 0.42], [x - 0.2, y + 0.42]], 0, 0.24); for (const s of [-1, 1]) q.box(A.trim, x + s * 1.1 - 0.2, x + s * 1.1 + 0.2, y - 1.05, y - 0.88, 0, 0.13); };
const no5E = base([{ ...G5, a: 0, b: L5, holes: [big(X5[0]), small(X5[1]), small(X5[2]), { x: 13.72, w: 1.76, lo: -0.1, hi: 5.36, arch: true, as: 'door', m: 'sash#2b2521', light: 'glass', ring: 0.3, out: 0.13 }, small(X5[5]), small(X5[6]), { ...big(X5[7]), w: 1.7 }] }], (q) => {
  deep(q, A.stone, 0, L5, 0.07); show(q, X5[0]); key(q, X5[0], 5.3); key(q, X5[7], 5.3); { const x = X5[7]; q.pane({ x, w: 1.7, lo: 0.25, hi: 5.3, arch: true }, -0.26, 'sash#b9ae93', 2, 0, 0.09, '#46514f'); q.box('sash#b9ae93', x - 0.85, x + 0.85, 4.25, 4.45, -0.26, -0.14); for (const y of [1.2, 1.9, 2.6, 3.3]) q.box('sash#b9ae93', x - 0.85, x + 0.85, y - 0.025, y + 0.025, -0.26, -0.2); for (const u of [-0.42, 0.42]) q.box('sash#b9ae93', x + u - 0.025, x + u + 0.025, 1.2, 4.3, -0.26, -0.2); q.box(A.stone, x - 0.85, x + 0.85, -0.6, 0.25, -0.3, -0.02); }
  for (const x of [X5[1], X5[2], X5[5], X5[6]]) { q.box('#a5a39c', x - 0.62, x + 0.62, 0.5, 1.62, 0.03, 0.06); q.box(A.sash, x - 0.67, x + 0.67, 3.52, 3.66, -0.24, -0.1); for (const s of [-1, 1]) q.box(A.trim, x + s * 0.86 - 0.16, x + s * 0.86 + 0.16, 4.1, 4.24, 0, 0.12); }
  // the door between two narrow piers, bent belt over it
  { const d = 13.72; for (const s of [-1, 1]) { q.box(A.stone, d + s * 1.5 - 0.22, d + s * 1.5 + 0.22, -0.5, 6.2, 0, 0.16); q.detail(0.05, () => { for (let k = 0; k < 13; k++) q.box(A.rough, d + s * 1.5 - 0.23, d + s * 1.5 + 0.23, 0.55 + k * 0.44, 0.58 + k * 0.44, 0.1, 0.163); }); } q.box(A.trim, d - 1.8, d + 1.8, 6.16, 6.3, 0, 0.24); key(q, d, 5.36); q.box('#25211e', d - 0.94, d + 0.94, -0.6, -0.05, -0.34, 0.12); for (const [x, y, w, h, m] of [[-1.5, 1.9, 0.36, 0.42, '#b9b7b0'], [1.5, 1.7, 0.34, 0.5, '#33302c'], [1.5, 2.35, 0.36, 0.3, '#a9b9bd']] as const) q.box(m, d + x - w / 2, d + x + w / 2, y, y + h, 0.16, 0.19); }
  for (const x of [X5[0], X5[7]]) axis5(q, x, true); for (const x of X5.slice(1, 7)) axis5(q, x); quoin5(q, 0, 1); quoin5(q, 5.75, -1); quoin5(q, 21.75, 1); quoin5(q, L5, -1); attic5(q, L5, X5);
  bluePlate(q, 0.75, 4.22, 0.06, 'Eßlinggasse', undefined, 0.85); for (const x of [1.0, 5.0, 8.4, 11.6]) lampArm(q, x, 6.0); for (const x of [0.9, 4.85]) q.box(A.rough, x - 0.02, x + 0.02, 1.0, 5.9, 0.05, 0.07); { const x = 5.0, z = 0.1; q.limb('iron#25272a', [x, 3.95, z], [x, 4.4, z + 0.22], 0.02, 0.02, 5); q.limb('iron#25272a', [x, 4.12, z + 0.06], [x, 4.5, z], 0.02, 0.02, 5); }
});
/** the flat corner: a pilaster through all storeys with the name of the shop from the top down */
const no5C = base([{ ...G5, a: 0, b: C5, holes: [], course: 0 }], (q) => {
  deep(q, A.stone, -0.02, C5 + 0.02, 0.07); q.box(A.stone, 0.06, C5 - 0.06, 0.95, 23.1, 0, 0.1); q.box(A.stone, 0.0, C5, 0.3, 0.95, 0, 0.12);
  const k = '#2c2a28'; ['b', 'e', 'e', 'r', '’', 'S'].forEach((c, i) => letters(q, k, c, C5 / 2, 8.2 - [0, 0.52, 1.02, 1.5, 1.72, 2.12][i], 0.5, 0.11, 0.62, 0.03, true)); for (const s of [-1, 1]) { q.limb(k, [C5 / 2 + s * 0.02, 9.3, 0.13], [C5 / 2 + s * 0.2, 9.12, 0.13], 0.025, 0.025, 4); q.limb(k, [C5 / 2 + s * 0.2, 9.12, 0.13], [C5 / 2 + s * 0.05, 8.94, 0.13], 0.025, 0.025, 4); q.limb(k, [C5 / 2 + s * 0.05, 8.94, 0.13], [C5 / 2 + s * 0.24, 8.78, 0.13], 0.025, 0.025, 4); } q.box('metal#7d807e', C5 / 2 - 0.04, C5 / 2 + 0.04, 5.1, 5.45, 0.1, 0.2);
});
/** bay with a loggia of two columns; its roof is the balcony of the storey above, with a ball on each corner */
const loggia = (q: Part, x: number): void => stamp(q, 'es5 loggia', x, 0, 0, (t) => {
  const e = 1.42, d = 1.0; for (const s of [-1, 1]) t.prism(A.trim, s > 0 ? [[0.95, 9.75], [1.3, 9.75], [1.3, 10.95], [0.95, 10.95]] : [[-1.3, 9.75], [-0.95, 9.75], [-0.95, 10.95], [-1.3, 10.95]], 0, 0.2); for (const s of [-1, 1]) { const u = s * 1.12; t.quad(A.trim, [u - 0.17, 9.75, 0.02], [u + 0.17, 9.75, 0.02], [u + 0.17, 10.8, d - 0.12], [u - 0.17, 10.8, d - 0.12]); t.tri(A.trim, [u + 0.17, 9.75, 0], [u + 0.17, 10.8, 0], [u + 0.17, 10.8, d - 0.12]); t.tri(A.trim, [u - 0.17, 9.75, 0], [u - 0.17, 10.8, d - 0.12], [u - 0.17, 10.8, 0]); }
  const o = (m: number, z: number): Array<[number, number]> => [[-m, 0], [-m, z], [m, z], [m, 0]]; t.quad(A.rough, [-e, 10.8, 0], [e, 10.8, 0], [e, 10.8, d], [-e, 10.8, d], 0.6); t.run(o(e, d), [[0, 10.8], [0.08, 10.84], [0.12, 11.02], [0.0, 11.08], [0, 11.85], [0.07, 11.9], [0.07, 12.02], [-0.16, 12.04]], A.trim); t.quad(A.stone, [-e, 11.4, d], [e, 11.4, d], [e, 11.4, 0], [-e, 11.4, 0]);
  for (const s of [-1, 1]) { t.lathe(A.trim, [[0.17, 12.02], [0.17, 12.12], [0.125, 12.22], [0.11, 14.3], [0.14, 14.36], [0.17, 14.48], [0.17, 14.56]], s * 1.2, d - 0.22, 10); t.box(A.trim, s * 1.28 - 0.13, s * 1.28 + 0.13, 11.4, 14.56, 0, 0.12); }
  t.quad(A.rough, [-e, 14.55, 0], [e, 14.55, 0], [e, 14.55, d], [-e, 14.55, d], 0.62); t.run(o(e, d), [[0, 14.55], [0, 14.72], [0.04, 14.74], [0.04, 14.92], [0, 14.95], [0, 15.18], [0.14, 15.24], [0.22, 15.42], [0, 15.48], [0, 16.12], [0.07, 16.16], [0.07, 16.28], [-0.16, 16.3]], A.trim); t.quad(A.stone, [-e, 15.6, d], [e, 15.6, d], [e, 15.6, 0], [-e, 15.6, 0]); for (const s of [-1, 1]) t.ball('#b9b6ae', [s * 1.24, 16.56, d - 0.18], 0.27, 10);
  panel(t, A.trim, -0.92, 0.92, 16.05, 18.68, 0, 0.23, 0.09); roofed(t, A.trim, 0.74, 18.68, 19.36, { out: 0.44, rise: 0.58, brackets: 0.55 }); t.prism(A.rough, [[-0.7, 19.42], [0.7, 19.42], [0, 19.8]], 0, 0.12); for (const s of [-1, 1]) t.box(A.trim, s * 0.82 - 0.14, s * 0.82 + 0.14, 6.95, 9.45, 0, 0.1); t.box(A.trim, -0.96, 0.96, 9.38, 9.62, 0, 0.13); t.arc(A.trim, 0, 21.95, 0.5, 0.64, 0, 0.09, 0, Math.PI, 12); for (const s of [-1, 1]) t.box(A.trim, s * 0.57 - 0.07, s * 0.57 + 0.07, 20.55, 21.95, 0, 0.09);
});
const no5N = base([{ ...G5, a: 0, b: N5, holes: XN.map((x, i) => (i === XN.length - 1 ? big(x) : small(x))) }], (q) => {
  deep(q, A.stone, 0, N5, 0.07); const x = XN[XN.length - 1]; show(q, x); key(q, x, 5.3); for (const u of XN.slice(0, -1)) { q.box('#a5a39c', u - 0.62, u + 0.62, 0.5, 1.62, 0.03, 0.06); q.box(A.sash, u - 0.67, u + 0.67, 3.52, 3.66, -0.24, -0.1); axis5(q, u); } loggia(q, x); quoin5(q, N5, -1); quoin5(q, x - 2.85, 1); quoin5(q, 0, 1); attic5(q, N5, XN);
  bluePlate(q, N5 - 0.75, 4.22, 0.06, 'Neutorgasse', undefined, 0.85); for (const u of [N5 - 1.0, N5 - 5.0]) lampArm(q, u, 6.0);
});
const last = XN.length - 1;
const N5P: FrontPlan = {
  house: 'context-2163', photos: ['commons:Esslinggasse 04.JPG', 'commons:Esslinggasse 08.JPG', 'commons:Wien 01 Esslinggasse a.jpg'], shop: -1, open: true, top: 25.3, wall: A.wall, trim: A.trim, rough: A.stone, sashes: A.sash,
  lines: [{ edges: [7, 8, 9, 10, 11], at: share(XN, N5), rows: { '1': { bays: { [last]: { w: 1.36 } } }, '2': { bays: { [last]: { w: 1.5, lo: 11.4 } } }, '3': { bays: { [last]: { w: 1.36, lo: 15.62 } } } } }, { edges: [12], at: [] }, { edges: [13, 14, 15, 16, 17, 18], at: share(X5, L5), rows: { '1': { bays: { '0': { w: 1.36 }, '7': { w: 1.36 } } }, '2': { bays: { '0': { w: 1.36 }, '7': { w: 1.36 } } }, '3': { bays: { '0': { w: 1.36 }, '7': { w: 1.36 } } } } }],
  rows: [none, { ...flat, y: [6.95, 11.0], lo: 7.02, hi: 9.38, w: 1.1, sash: two, wall: A.field, face: 'bands', course: 0.46, deep: 0.06 }, { ...flat, y: [11.0, 15.35], lo: 11.55, hi: 13.95, w: 1.1, sash: two }, { ...flat, y: [15.35, 20.42], lo: 16.28, hi: 18.45, w: 1.1, sash: two }, { ...flat, y: [20.42, 25.3], lo: 20.55, hi: 22.45, w: 1.0, sash: two, arch: true, wall: A.field }],
  members: [...placed(S, [['No5N', 0], ['No5C', 1], ['No5E', 2]]), { is: 'belt', y: [6.2, 6.34], d: 0.14 }, { is: 'cornice', y: [6.62, 6.98], d: 0.24, under: 'none' }, { is: 'belt', y: [9.95, 10.15], d: 0.1 }, { is: 'cornice', y: [10.45, 11.04], d: 0.36, under: 'none' }, { is: 'cornice', y: [20.1, 20.46], d: 0.26, under: 'none' }, { is: 'belt', y: [23.08, 23.24], d: 0.1 }, { is: 'cornice', y: [23.7, 25.3], d: 1.0, under: 'corbels', step: 0.95 }],
};
export const frontsA: FrontPlan[] = [N5P, N7, N9];
export const esslingA: Pieces = { esslingNo5N: no5N, esslingNo5C: no5C, esslingNo5E: no5E, esslingNo7: no7, esslingNo9: no9 };

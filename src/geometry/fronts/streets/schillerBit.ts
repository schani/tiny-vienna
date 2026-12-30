import type { Mat, Part } from '../../heroes/iconicKit';
import { rosette } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { rails } from './kaerntnerPieces';
import { plainRow } from './krugerPieces';
import { frieze, veil } from './opernPieces';
import { blocks, corbels, field, steps } from './ringPieces';
import { hoodOn, jamb } from './schillerPieces';
import { slimPil } from './towerPieces';
import { even, house, pipe } from './viertelKit';

/** Getreidemarkt 18: ionic and leafy pilasters at every window, gables in a row, arches of cut stone below with the portal in the middle. After street pictures of KartaView, see photos.md. */

const W: Mat = '#cdc7bc', S: Mat = '#c8bfb0', G: Mat = '#d2ccba', F: Mat = 'sash#dfddd4', DARK: Mat = 'sash#35393d', TOP = 23.55, L18 = 23.33, X = even(1.6, 21.73, 9);
const V: Array<[number, number, number]> = [[5.98, 8.38, 1.22], [10.45, 12.72, 1.2], [14.9, 16.95, 1.14], [18.85, 20.75, 1.12]];
const windows = (q: Part, x: number, i: number): void => {
  // main floor: ionic pilasters on pedestals, a small balustrade between them, a frieze and teeth over it
  jamb(q, S, x, 0.61, 5.98, 8.38, 0.1, 0.05); for (const s of [-1, 1]) { slimPil(q, S, x + s * 0.94, 0.32, 5.98, 8.72, false, 0.16); q.box(S, x + s * 0.94 - 0.2, x + s * 0.94 + 0.2, 5.12, 5.84, 0, 0.2); } rails(q, S, x - 0.72, x + 0.72, 5.12, 0.74, 0.06, 0.32, 0.18); q.box(S, x - 1.18, x + 1.18, 5.84, 5.98, 0, 0.26, true);
  for (const [k, y] of [8.72, 8.84, 8.96].entries()) q.box(S, x - 1.1 - k * 0.02, x + 1.1 + k * 0.02, y, y + 0.1, 0, 0.17 + k * 0.03); frieze(q, S, x - 0.98, x + 0.98, 9.24, 0.26, 0.14); q.box(S, x - 1.08, x + 1.08, 9.08, 9.42, 0, 0.13); blocks(q, S, x - 1.08, x + 1.08, 9.42, 9.52, 0.24, 0.17); steps(q, S, x - 1.17, x + 1.17, 9.52, [[0.1, 0.3], [0.1, 0.4]]);
  // over it: leafy capitals and gables
  jamb(q, S, x, 0.6, 10.45, 12.72, 0.1, 0.05); for (const s of [-1, 1]) { slimPil(q, S, x + s * 0.92, 0.3, 10.45, 13.02, true, 0.14); q.box(S, x + s * 0.92 - 0.19, x + s * 0.92 + 0.19, 9.78, 10.31, 0, 0.17); } field(q, S, x - 0.68, x + 0.68, 9.84, 10.26, 0.06, 0.06); q.box(S, x - 1.15, x + 1.15, 10.31, 10.45, 0, 0.24, true);
  q.box(S, x - 1.06, x + 1.06, 13.02, 13.14, 0, 0.17, true); q.box(S, x - 1.02, x + 1.02, 13.14, 13.46, 0, 0.12); frieze(q, S, x - 0.94, x + 0.94, 13.3, 0.24, 0.13); hoodOn(q, S, W, x, 13.46, 1.2, 'g', { out: 0.42, rise: 0.46, drop: 0 });
  // third floor: straight hoods on long scrolls
  jamb(q, S, x, 0.57, 14.9, 16.95, 0.17, 0.08); q.box(S, x - 0.98, x + 0.98, 14.74, 14.9, 0, 0.22, true); for (const s of [-1, 1]) { bracket(q, S, x + s * 0.86, 16.55, 17.42, 0, 0.3, 0.17); q.box(S, x + s * 0.86 - 0.08, x + s * 0.86 + 0.08, 15.2, 16.55, 0, 0.05); } q.box(S, x - 0.78, x + 0.78, 17.18, 17.42, 0, 0.09); steps(q, S, x - 1.08, x + 1.08, 17.42, [[0.12, 0.34], [0.12, 0.44]]);
  // top floor between flat strips
  jamb(q, S, x, 0.56, 18.85, 20.75, 0.13, 0.06); if (i < 8) for (const s of [-1, 1]) { const c = (X[i] + X[i + 1]) / 2 + s * 0.24; q.box(S, c - 0.13, c + 0.13, 18.72, 20.95, 0, 0.09); q.box(S, c - 0.17, c + 0.17, 20.84, 20.98, 0, 0.13, true); }
};
const arch = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.62, lo: 1.15, hi: 4.12, arch: true, as: 'shop', kind: 'home', m: DARK, ring: 0.1, out: 0.02, cols: 2, wedge: 0.42, ...o });
const coin = (q: Part, x: number, y: number): void => { for (const s of [0, 1]) q.on(s ? [x + 0.09, 1.05] : [x - 0.09, 0.05], s ? [x + 0.09, 0.05] : [x - 0.09, 1.05], (p, l) => { p.arc('#d9781f', l / 2, y, 0, 0.5, -0.09, 0, 0, Math.PI * 2, 20); letters(p, '#ece8e0', 'B', l / 2, y, 0.52, 0, 0.36, 0.01, true); for (const v of [-0.05, 0.07]) { p.box('#ece8e0', l / 2 + v - 0.02, l / 2 + v + 0.02, y + 0.26, y + 0.35, 0, 0.01); p.box('#ece8e0', l / 2 + v - 0.02, l / 2 + v + 0.02, y - 0.35, y - 0.26, 0, 0.01); } }); };
export const Getr18 = house({
  key: 'getr18', house: 'context-1359', photos: ['kartaview:2078338825', 'kartaview:2078339705', 'kartaview:2078340073'], top: TOP, foot: 4.78, wall: W, trim: S, rough: G, base: G, sashes: F, ground: { course: 0.44, len: 1.3, deep: 0.05, from: 1.15, to: 4.7, foot: [1.15, 0.08, '#8b8d94'] },
  sides: [{ edges: [9, 10], L: L18, x: X, holes: X.map((x, i) => (i === 4 ? { x, w: 1.75, lo: -1, hi: 4.12, arch: true, as: 'door', m: 'sash#7a4e43', light: 'wood', ring: 0.2, out: 0.08, wedge: 0, deep: 0.45 } : arch(x, i === 1 || i === 5 || i === 8 ? { lo: -1, door: true } as Partial<Hole> : i === 6 || i === 7 ? { lo: 0.4 } : {}))), draw: (q, L) => {
    for (const [i, x] of X.entries()) windows(q, x, i); veil(q, X, V, 5);
    // eaves: leaves between two ledges, pairs of scrolls over teeth
    q.box(S, 0, L, 21.12, 21.26, 0, 0.12, true); frieze(q, S, 0.1, L - 0.1, 21.62, 0.6, 0.02, 0.8); q.box(S, 0, L, 21.98, 22.08, 0, 0.12, true); blocks(q, S, 0, L, 22.08, 22.2, 0.24, 0.26); corbels(q, S, 0.2, L - 0.2, 22.2, 22.66, 0.68, 0.74, 0.22);
    // portal
    const c = X[4]; for (const s of [-1, 1]) { const v = c + s * 1.24; q.box(S, v - 0.22, v + 0.22, -0.6, 4.0, 0, 0.14); q.box(S, v - 0.27, v + 0.27, -0.6, 0.9, 0, 0.2, true); field(q, S, v - 0.15, v + 0.15, 1.1, 3.8, 0.17, 0.05); q.detail(0.08, () => { q.ball(S, [v, 2.4, 0.15], [0.09, 0.16, 0.05], 6); q.limb(S, [v, 3.6, 0.16], [v, 2.6, 0.16], 0.025, 0.05, 5); }); rosette(q, S, v, 1.65, 0.11, 0.18); bracket(q, S, v, 4.0, 4.78, 0, 0.42, 0.38); }
    q.box('#26282d', c - 0.2, c + 0.2, 3.62, 3.8, -0.3, -0.24); letters(q, '#e5e5e2', '18', c, 3.71, 0.13, -0.24, 0.16, 0.01, true); q.box('#d9c8c2', c + 1.52, c + 2.05, 2.95, 3.35, 0.06, 0.09);
    // shops: big white letters over two arches, a coin that stands out, white cloth, two dark boards in the glass
    letters(q, '#e9e9e6', 'bitcoin', X[1] + 0.4, 3.72, 0.62, 0.34, 2.45, 0.09, true); letters(q, '#e9e9e6', '.wien', X[1] + 2.42, 3.72, 0.6, 0.34, 1.5, 0.05, false); for (const x of [X[1] - 0.6, X[1] + 1.2, X[2] + 0.4]) q.box('metal#6a6c6e', x - 0.02, x + 0.02, 3.7, 3.74, 0, 0.36); coin(q, 0.34, 3.72); q.box('metal#3a3c3e', 0.31, 0.37, 4.2, 4.26, 0, 0.6);
    const a = X[5] - 0.95, b = X[6] + 0.95; q.quad('cloth#e2e2de', [a, 2.92, 0.5], [b, 2.92, 0.5], [b, 3.7, 0.14], [a, 3.7, 0.14]); q.box('cloth#e2e2de', a, b, 2.76, 2.92, 0.47, 0.5); q.box('metal#d5d5d2', a, b, 3.66, 3.78, 0, 0.18, true);
    for (const i of [7, 8]) q.box('#3a2f44', X[i] - 0.66, X[i] + 0.66, 2.62, 3.3, -0.12, -0.06); letters(q, '#c98f4e', 'ROYAL', X[8], 3.08, 0.17, -0.06, 0.62, 0.005, true); letters(q, '#c98f4e', 'HAIR UPDATE', X[8], 2.82, 0.14, -0.06, 0.95, 0.005, false); q.detail(0.05, () => { q.ball('#b9705a', [X[7], 2.96, -0.06], [0.13, 0.2, 0.01], 8); for (const s of [-1, 1]) q.ball('#b9705a', [X[7] + s * 0.24, 2.9, -0.06], [0.1, 0.15, 0.01], 7); });
    // cooling boxes in three windows
    for (const i of [4, 5, 7]) { q.box('#b9b8b2', X[i] - 0.4, X[i] + 0.4, 7.6, 8.1, -0.1, 0.42, true); q.detail(0.05, () => { for (let k = 0; k < 6; k++) q.box('#7e7f7d', X[i] - 0.34, X[i] + 0.34, 7.66 + k * 0.07, 7.69 + k * 0.07, 0.42, 0.424); }); }
    pipe(q, L - 0.12, 21, 'metal#c9c3b5');
  } }],
  rows: plainRow([[4.78, 9.72, 5.98, 8.38], [9.72, 14.3, 10.45, 12.72], [14.3, 18.42, 14.9, 16.95], [18.42, TOP, 18.85, 20.75]], { w: 1.2, frame: 0, sill: false, sash: [2, 3] }, [{ w: 1.22 }, {}, { w: 1.14 }, { w: 1.12 }]),
  members: [{ is: 'cornice', y: [4.7, 5.12], d: 0.36, under: 'none' }, { is: 'belt', y: [9.56, 9.76], d: 0.1 }, { is: 'belt', y: [18.3, 18.66], d: 0.24 }, { is: 'cornice', y: [22.64, TOP], d: 0.95, under: 'none' }],
});

// ---------------------------------------------------------------- no. 16, a hotel: smooth cream, hoods of many steps over plain windows, five arches of cut stone and a coffee house in flat plaster beside them

const W6: Mat = '#d3ccbb', S6: Mat = '#d6d0c1', P6: Mat = '#dbd7cc', TAUPE: Mat = 'sash#877764', L16 = 23.4, X6 = even(1.5, 21.9, 9);
const V6: Array<[number, number, number]> = [[5.45, 7.85, 1.2], [9.75, 12.15, 1.16], [13.85, 16.0, 1.14], [18.1, 20.05, 1.1]];
const plain = (q: Part, x: number): void => {
  q.box(S6, x - 0.78, x + 0.78, 7.99, 8.08, 0, 0.07, true); for (const s of [-1, 1]) q.box(P6, x + s * 0.69 - 0.09, x + s * 0.69 + 0.09, 5.2, 7.99, 0, 0.03);
  jamb(q, S6, x, 0.58, 9.75, 12.15, 0.2, 0.08); for (const s of [-1, 1]) q.box(S6, x + s * 0.88 - 0.09, x + s * 0.88 + 0.09, 9.75, 12.5, 0, 0.05); steps(q, S6, x - 0.98, x + 0.98, 12.42, [[0.09, 0.1], [0.09, 0.14], [0.09, 0.18], [0.2, 0.14]]); steps(q, S6, x - 1.12, x + 1.12, 12.89, [[0.1, 0.3], [0.1, 0.4]]);
  jamb(q, S6, x, 0.57, 13.85, 16.0, 0.18, 0.08); steps(q, S6, x - 0.94, x + 0.94, 16.24, [[0.08, 0.1], [0.08, 0.14], [0.18, 0.12]]); steps(q, S6, x - 1.08, x + 1.08, 16.58, [[0.1, 0.28], [0.1, 0.38]]); q.box(S6, x - 1.02, x + 1.02, 13.7, 13.85, 0, 0.24, true); q.box(S6, x - 0.86, x + 0.86, 13.2, 13.7, 0, 0.08);
  jamb(q, S6, x, 0.55, 18.1, 20.05, 0.16, 0.07); steps(q, S6, x - 0.86, x + 0.86, 20.36, [[0.16, 0.1], [0.09, 0.24], [0.09, 0.32]]);
  // panes of glass before the feet of the windows
  for (const [lo, , w] of V6) { q.box('#b3bcb8', x - w / 2 + 0.05, x + w / 2 - 0.05, lo + 0.04, lo + 0.7, -0.04, -0.02); q.box('metal#c4ccc8', x - w / 2 + 0.05, x + w / 2 - 0.05, lo + 0.7, lo + 0.73, -0.045, -0.01); }
};
const cafe = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.1, hi: 2.75, as: 'shop', kind: 'cafe', m: TAUPE, ring: 0, cols: 3, wedge: 0, ...o });
export const Getr16 = house({
  key: 'getr16', house: 'context-1351', photos: ['kartaview:2078340393', 'kartaview:2078340745', 'kartaview:2078341065'], top: TOP, foot: 4.7, wall: W6, trim: S6, rough: P6, base: P6, sashes: 'sash#e7e6e2', ground: { course: 0.4, len: 1.2, deep: 0.05, from: 0.5, to: 4.6, foot: [0.5, 0.06, '#d2cdc0'] },
  sides: [{ edges: [23, 24], L: L16, x: X6, holes: [...X6.slice(0, 5).map((x, i): Hole => ({ x, w: 1.7, lo: i < 2 ? -1 : 0.55, hi: 3.72, arch: true, as: i < 2 ? 'glazed' : 'shop', kind: 'hotel', m: TAUPE, ring: i === 4 ? 0.2 : 0.08, out: i === 4 ? 0.08 : 0.02, cols: i < 2 ? 2 : 1, rows: 2, wedge: i === 4 ? 0 : 0.5, deep: i < 2 ? 0.85 : 0.35 })), cafe(15.4, 3.6, { lo: -1 }), cafe(20.5, 3.2)], draw: (q, L) => {
    for (const x of X6) plain(q, x); veil(q, X6, V6, 2); q.box(W6, 0, L, 17.72, 17.8, 0, 0.12, true); q.box(S6, 0, L, 17.8, 18.0, 0, 0.2, true); { const a = [0, ...X6.flatMap((x) => [x - 0.6, x + 0.6]), L]; for (let i = 0; i < a.length; i += 2) q.box(P6, a[i], a[i + 1], 5.0, 8.6, 0, 0.012); for (const x of X6) { q.box(P6, x - 0.6, x + 0.6, 7.85, 8.6, 0, 0.012); q.box(P6, x - 0.6, x + 0.6, 5.0, 5.45, 0, 0.012); } }
    // beams of the eaves, narrow and long
    q.box(S6, 0, L, 21.5, 21.62, 0, 0.1, true); q.box(S6, 0, L, 21.62, 22.0, 0, 0.05); q.box(S6, 0, L, 22.0, 22.1, 0, 0.18, true); corbels(q, S6, 0.15, L - 0.15, 22.1, 22.62, 0.74, 0.58, 0.26);
    letters(q, '#26231f', 'HOUSE OF BLE', 3.35, 8.92, 0.5, 0.06, 4.1, 0.09, true); for (let i = 0; i + 1 < X6.length; i++) { const x = (X6[i] + X6[i + 1]) / 2; q.ball('glow#efece2', [x, 7.25, 0.2], 0.15, 9); q.box('metal#b9b7b0', x - 0.05, x + 0.05, 7.2, 7.3, 0, 0.1); }
    // the last arch has a roof of its own on scrolls, beside it the smooth wall of the coffee house
    const c = X6[4]; q.box(S6, c - 0.16, c + 0.16, 3.72, 4.3, 0, 0.16); for (const s of [-1, 1]) bracket(q, S6, c + s * 1.12, 4.2, 4.72, 0, 0.42, 0.22); steps(q, S6, c - 1.3, c + 1.3, 4.7, [[0.12, 0.5], [0.14, 0.62]]); q.box('#2b3560', c + 1.04, c + 1.34, 3.0, 3.2, 0.06, 0.08); letters(q, '#e8e8e6', '16', c + 1.19, 3.1, 0.13, 0.08, 0.16, 0.008, true);
    const B: Mat = '#c9c3b2'; q.box(B, 13.05, 13.6, -0.6, 4.66, 0, 0.065); q.box(B, 17.2, 18.9, -0.6, 4.66, 0, 0.065); q.box(B, 22.1, L, -0.6, 4.66, 0, 0.065); q.box(B, 13.6, 17.2, 2.75, 4.66, 0, 0.065); q.box(B, 18.9, 22.1, 2.75, 4.66, 0, 0.065); q.box('#d3cdbd', 13.55, 17.3, 2.85, 3.75, 0.065, 0.085); letters(q, '#26231f', 'SALT', 14.45, 3.3, 0.44, 0.085, 1.0, 0.07, true); letters(q, '#26231f', '& honey', 15.95, 3.26, 0.4, 0.085, 1.7, 0.07, false);
    for (const x of [0.32, 2.72]) { q.box('#26231f', x - 0.17, x + 0.17, 1.5, 1.95, 0.05, 0.08); letters(q, '#e2dfd6', 'BLE', x, 1.72, 0.1, 0.08, 0.2, 0.004, true); } pipe(q, 13.32, 21.4, 'metal#cfc9b9');
  } }],
  rows: plainRow([[4.7, 9.4, 5.45, 7.85], [9.4, 13.3, 9.75, 12.15], [13.3, 17.7, 13.85, 16.0], [17.7, TOP, 18.1, 20.05]], { w: 1.16, frame: 0, sill: false, sash: [2, 3] }, [{ w: 1.2 }, {}, { w: 1.14 }, { w: 1.1 }]),
  members: [{ is: 'cornice', y: [4.62, 5.02], d: 0.34, under: 'none' }, { is: 'cornice', y: [9.4, 9.68], d: 0.26, under: 'none' }, { is: 'cornice', y: [22.62, TOP], d: 0.95, under: 'none' }],
});

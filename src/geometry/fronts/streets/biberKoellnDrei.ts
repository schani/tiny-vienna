import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { armLamp, downpipe, jointed, koellnRims, koellnStoreys, menu, steps, type Koelln } from './biberKoelln';
import { letters, type Hole } from './herrengassePieces';
import { plants } from './laneKit';
import { house, type Bay } from './viertelKit';

/** Köllnerhofgasse 3, the opposite house of the old Köllnerhof (about 1795): rough pale grey plaster, window frames, hoods and fields in ochre, many barred casements standing open, gate under a straight hood. After photographs. See photos.md. */

const W: Mat = '#c8cacb', T: Mat = '#c4b594', T2: Mat = '#a4957a', G: Mat = '#c5c1b7', G2: Mat = '#aaa598', LEAD: Mat = 'metal#6f6c66', PALE: Mat = 'sash#d9d7cf', DARK: Mat = 'metal#33312e', WOOD: Mat = 'sash#4a382a', SHELL: Mat = 'cloth#d3d1c9';
const L = 33.5, XS = Array.from({ length: 11 }, (_, i) => 1.72 + i * 3.0), K: Koelln = { W, T, T2, sash: PALE, lead: LEAD, bars: 3, ledge: 4.5, rows: [[5.75, 8.0], [9.82, 11.88], [13.66, 15.38], [17.14, 18.45]], belt: [12.35, 12.75], eave: [19.2, 20.2], w: 1.24 };
const BAYS: Bay[] = [
  { x: 1.9, w: 2.0, hi: 2.95, lo: 0.4, kind: 'fashion', m: 'metal#8f9091', n: 2, doors: [1] }, { x: 4.75, w: 1.5, hi: 3.05, lo: 0.6, kind: 'gift', m: DARK, n: 1 }, { x: 7.75, w: 1.9, hi: 3.05, lo: 0.5, kind: 'gift', m: DARK, n: 2, doors: [0] },
  { x: 13.0, w: 1.05, hi: 3.0, kind: 'food', m: WOOD, n: 1, doors: [0], unit: [12.2, 15.8] }, { x: 14.95, w: 1.25, hi: 2.9, lo: 1.0, kind: 'food', m: WOOD, n: 1, unit: [12.2, 15.8] },
  { x: 17.1, w: 1.1, hi: 3.0, kind: 'food', m: WOOD, n: 1, doors: [0], unit: [16.3, 19.8] }, { x: 19.0, w: 1.25, hi: 2.9, lo: 1.0, kind: 'food', m: WOOD, n: 1, unit: [16.3, 19.8] },
  { x: 21.9, w: 2.1, hi: 3.0, lo: 0.4, kind: 'florist', m: 'sash#3d5143', n: 2, doors: [1] }, { x: 25.2, w: 1.3, hi: 2.95, lo: 0.75, kind: 'gift', m: DARK, n: 1 }, { x: 28.1, w: 1.9, hi: 3.0, lo: 0.5, kind: 'fashion', m: DARK, n: 2, doors: [0] }, { x: 31.4, w: 1.3, hi: 2.95, lo: 0.75, kind: 'fashion', m: DARK, n: 1 },
];
const GATE = { x: 10.6, w: 2.3, lo: -0.6, hi: 3.35, as: 'door', m: WOOD, light: 'glass', deep: 0.6, ring: 0 } as Hole;
/** frame and hood of the gate, on two long consoles that carry the ledge forward */
const gate = (q: Part): void => {
  const { x } = GATE, h = GATE.w / 2; for (const s of [-1, 1]) { const a = x + s * h, b = a + s * 0.42; q.box(T, Math.min(a, b), Math.max(a, b), -0.9, 3.7, 0, 0.1, true); q.box(T2, Math.min(a, b) + 0.08, Math.max(a, b) - 0.08, 0.6, 3.15, 0.1, 0.112); q.box(T, Math.min(a, b) - 0.03, Math.max(a, b) + 0.03, -0.9, 0.5, 0, 0.14, true); bracket(q, T, x + s * (h + 0.21), 3.3, 4.12, 0.08, 0.42, 0.3); q.detail(0.04, () => { for (const o of [-0.08, 0, 0.08]) q.limb(T2, [x + s * (h + 0.21) + o, 3.4, 0.16], [x + s * (h + 0.21) + o, 4.0, 0.44], 0.014, 0.014, 4); }); }
  q.box(T, x - h - 0.42, x + h + 0.42, 3.35, 4.12, 0, 0.09); q.box(T2, x - h + 0.1, x + h - 0.1, 3.58, 3.92, 0.09, 0.1); q.box(T, x - h - 0.5, x + h + 0.5, 4.12, 4.28, 0, 0.52, true); q.box(T, x - h - 0.58, x + h + 0.58, 4.28, 4.44, 0, 0.62, true); q.quad(LEAD, [x - h - 0.6, 4.45, 0.64], [x + h + 0.6, 4.45, 0.64], [x + h + 0.6, 4.58, 0], [x - h - 0.6, 4.58, 0]); q.box(LEAD, x - h - 0.6, x + h + 0.6, 4.42, 4.45, 0.02, 0.64);
};
const street = (q: Part): void => {
  koellnStoreys(q, K, 0, L, XS, 4); koellnRims(q, K, [[0, 0], [L, 0]]); jointed(q, L, [...BAYS, GATE].sort((a, b) => a.x - b.x), G2, '#a19c91'); steps(q, [...BAYS, GATE]); gate(q); downpipe(q, 9.05 + 0.03, 4.75, 19.3, 'metal#8b8980'); downpipe(q, L - 0.15, 0.1, 19.3, 'metal#8b8980');
  // shop at the left: box sign, white cloth in a bow over the door
  { const c = 1.9, h = 1.15, n = 10, y = (u: number): number => 3.05 + 0.42 * (1 - (u / h) ** 2), Y = (k: number): number => -h + (2 * h * k) / n; for (let k = 0; k < n; k++) { const [a, b] = [Y(k), Y(k + 1)]; q.quad(SHELL, [c + a, y(a), 0.85], [c + b, y(b), 0.85], [c + b, y(b), 0.02], [c + a, y(a), 0.02]); q.quad('cloth#8f8d86', [c + b, y(b) - 0.02, 0.85], [c + a, y(a) - 0.02, 0.85], [c + a, y(a) - 0.02, 0.02], [c + b, y(b) - 0.02, 0.02]); q.quad(SHELL, [c + a, y(a) - 0.16, 0.852], [c + b, y(b) - 0.16, 0.852], [c + b, y(b), 0.852], [c + a, y(a), 0.852]); q.quad('cloth#8f8d86', [c + b, y(b) - 0.16, 0.846], [c + a, y(a) - 0.16, 0.846], [c + a, y(a), 0.846], [c + b, y(b), 0.846]); } }
  for (const s of [-1, 1]) q.on(s < 0 ? [3.3, 0.35] : [3.44, 1.15], s < 0 ? [3.3, 1.15] : [3.44, 0.35], (p, l) => { p.box('glow#d8d6ce', 0, l, 4.75, 5.4, -0.07, 0, true); letters(p, '#3a3937', 'GRUPPA', l / 2, 5.16, 0.13, 0.002, l * 0.8, 0.005, false); letters(p, '#3a3937', "L'ULTIMA", l / 2, 4.96, 0.13, 0.002, l * 0.8, 0.005, false); }); for (const y of [4.85, 5.3]) q.limb('iron#2a2b2c', [3.37, y, 0], [3.37, y, 0.36], 0.02, 0.02, 5);
  // shop of pale marble with its lamps, dark board
  q.box('#b9b3a6', 3.85, 8.85, 3.05, 3.3, 0, 0.05, true); for (const x of [3.92, 5.65, 6.7, 8.78]) q.box('#b9b3a6', x - 0.09, x + 0.09, 0.42, 3.05, 0, 0.045); q.box('metal#2e2d2b', 3.95, 8.75, 3.42, 3.95, 0, 0.09, true); letters(q, '#c9c3b4', 'moha', 6.35, 3.67, 0.24, 0.092, 1.4, 0.01, false); for (const x of [6.17, 8.98]) { q.limb('iron#2a2b2c', [x, 2.75, 0], [x, 2.85, 0.28], 0.016, 0.016, 5); q.lathe('glow#dcd8cc', [[0.07, 2.3], [0.13, 2.62]], x, 0.28, 6); q.lathe('iron#2a2b2c', [[0.15, 2.62], [0.1, 2.72], [0.02, 2.82]], x, 0.28, 6); }
  // the Greek restaurant: letters on the wall, blue shades over the lamps, boxes with plants
  letters(q, '#4a4a4c', 'RESTAURANT ACHILLEUS', 14.2, 3.72, 0.26, 0.004, 3.2, 0.02, false); for (const x of [12.3, 13.95, 15.85]) { armLamp(q, x, 2.75); q.lathe('metal#3c5f94', [[0.14, 2.81], [0.06, 2.92], [0.02, 2.95]], x, 0.3, 10); } menu(q, 13.95, 1.3); for (const [x, w, s] of [[14.95, 1.5, 3], [19.0, 1.5, 8]] as Array<[number, number, number]>) { q.box('#6d7074', x - w / 2, x + w / 2, 0.55, 0.85, 0.02, 0.3, true); plants(q, x - w / 2, x + w / 2, 0.84, 0.16, 0.13, 0.3, s); }
  q.box('#3a2622', 16.4, 19.7, 3.42, 3.92, 0, 0.08, true); letters(q, '#d9b25c', 'BOJITO', 18.05, 3.67, 0.28, 0.082, 2.6, 0.012, false); q.box('sash#3d5143', 20.75, 23.05, 3.35, 3.85, 0, 0.08, true); letters(q, '#dcd8c8', 'FLORA', 21.9, 3.6, 0.28, 0.082, 1.8, 0.012, true); for (const [x, s] of [[20.6, 2], [23.2, 5]] as Array<[number, number]>) { q.lathe('#8d5a42', [[0.17, 0.02], [0.23, 0.42], [0.2, 0.42]], x, 0.4, 10); plants(q, x - 0.2, x + 0.2, 0.4, 0.4, 0.2, 0.6, s, '#b4566a'); }
};
export const KoellnDrei = house({
  key: 'koelln3', house: 'r1549982', photos: ['commons:Koellnerhofgasse3.jpg', 'commons:Wien 01 Köllnerhofgasse a.jpg', 'commons:Die Köllnerhofgasse zwischen Lugeck und Fleischmarkt in der Wiener Innenstadt - panoramio.jpg'], top: 20.2, foot: 4.5, wall: W, trim: T, base: G, sashes: PALE, rows: [], members: [], ground: { foot: [0.01, 0.01, '#a19c91'] },
  sides: [
    { edges: [6], L, x: [], bays: BAYS, holes: [GATE], draw: street },
    // short return beside the neighbour that stands back
    { edges: [5], L: 2.16, x: [], draw: (q, l) => { q.wall(W, 0, l, 4.5, 20.0, [], 0, 0.1); koellnRims(q, K, [[0, 0], [l, 0]]); jointed(q, l, [], G2, '#a19c91'); } },
  ],
});

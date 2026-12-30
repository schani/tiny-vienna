import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { GLASS, IRON, settle } from './councilKit';
import type { Pt } from './laneKit';
import { NONE, place } from './lineKit';

/** The odd numbers of the Wollzeile, read off photographs straightened along their walls; see wollzeileOdd.photos.md. */
export const pieces: Pieces = {};
const WHITE: Mat = 'sash#dad8d1', SILL: Mat = 'metal#4b4740';

// ---------------------------------------------------------------- Wollzeile 27, council house: scratched brown plaster, the corner juts out over the shop, windows in white boxes run round its edges
const WALL = '#a4967c', SOFFIT = '#8b8273', SLAB = '#8d8778', EDGE: Mat = 'metal#3a3733', ROCK = '#857d6e', WOOD: Mat = 'sash#48372d', LF = 10.83, LS = 21.1, OUT = 1.1, XL = 3.55, XR = LF + OUT, SE = 7.33;
const FOOT = 3.47, SILLS = Array.from({ length: 6 }, (_, k) => 5.03 + k * 3.2), HIGH = 1.55, TOP = 23.62, LOW = 22.95;
const FALL_F = [0.01, -0.04, -0.08, -0.12, -0.17, -0.2, -0.22, -0.25], FALL_S = [-0.25, -0.23, -0.19, -0.15, -0.12, -0.08, -0.04, 0, 0.04, 0.08, 0.21, 0.41, 0.54, 0.67, 0.77];
/** strip of a window that goes on round an edge of the house: `l`, `r` whether it does so at that end */
const strip = (q: Part, a: number, b: number, n: number, l: boolean, r: boolean): void => {
  const z = -0.2, [u, v] = [l ? a - z : a + 0.09, r ? b + z : b - 0.09], h = HIGH; q.pane({ x: (u + v) / 2, w: v - u, lo: 0.08, hi: h - 0.06 }, z, WHITE, n, 1, 0.085, GLASS);
  q.quad(WHITE, [a, 0.08, 0], [b, 0.08, 0], [r ? b + z : b, 0.08, z], [l ? a - z : a, 0.08, z], 0.95); q.quad(WHITE, [l ? a - z : a, h - 0.06, z], [r ? b + z : b, h - 0.06, z], [b, h - 0.06, 0], [a, h - 0.06, 0], 0.7);
  if (!l) { q.box(WHITE, a, a + 0.09, 0, h, z, 0.035, true); } if (!r) { q.box(WHITE, b - 0.09, b, 0, h, z, 0.035, true); }
  // white band below, dark sheet under it, slab over it: mitred where they turn
  const e = (s: number, d: number, on: boolean): number => (on ? s * d : 0); for (const [m, y0, y1, d] of [[WHITE, 0, 0.08, 0.035], [SILL, -0.07, 0, 0.075], [WHITE, h - 0.06, h + 0.05, 0.09]] as const) { const [a1, b1] = [a - e(1, d, l), b + e(1, d, r)]; q.quad(m, [a1, y0, d], [b1, y0, d], [b1, y1, d], [a1, y1, d]); q.quad(m, [a, y1, 0], [a1, y1, d], [b1, y1, d], [b, y1, 0]); q.quad(m, [a1, y0, d], [a, y0, 0], [b, y0, 0], [b1, y0, d], 0.7); if (!l) q.quad(m, [a, y0, 0], [a, y0, d], [a, y1, d], [a, y1, 0]); if (!r) q.quad(m, [b, y0, d], [b, y0, 0], [b, y1, 0], [b, y1, d]); }
};
/** one face of the jutting corner: wall in bands between the rows, windows `[from, to, panes, round left, round right]` */
const face = (long: number, wins: Array<[number, number, number, boolean, boolean]>, key: string) => (q: Part): void => {
  const solid: Pt[] = []; let x = 0; for (const [a, b] of wins) { if (a - x > 0.01) solid.push([x, a]); x = b; } if (long - x > 0.01) solid.push([x, long]);
  SILLS.forEach((y, k) => { q.wall(WALL, 0, long, k ? SILLS[k - 1] + HIGH : FOOT, y, [], 0, 0.1); for (const [a, b] of solid) q.wall(WALL, a, b, y, y + HIGH, [], 0, 0.1); stamp(q, `w27 ${key}`, 0, y, 0, (g) => { for (const [a, b, n, l, r] of wins) strip(g, a, b, n, l, r); }); }); q.wall(WALL, 0, long, SILLS[5] + HIGH, TOP, [], 0, 0.1);
};
const leaves = (q: Part, w: number, h: number, z: number): void => { q.pane({ x: 0, w, lo: 0, hi: h }, z, WHITE, 2, 1, 0.075, GLASS); q.box(WHITE, -0.06, 0.06, 0, h, z, z + 0.055, true); };
/** small window of two leaves in a white box, as in the straight walls */
const small = (q: Part): void => { const w = 1.04, h = 1.42; leaves(q, w, h, -0.2); for (const s of [-1, 1]) q.box(WHITE, s < 0 ? -w / 2 - 0.09 : w / 2 - 0.01, s < 0 ? -w / 2 + 0.01 : w / 2 + 0.09, -0.09, h + 0.09, -0.2, 0.045, true); q.box(WHITE, -w / 2 - 0.09, w / 2 + 0.09, h - 0.01, h + 0.09, -0.2, 0.055, true); q.box(WHITE, -w / 2 - 0.09, w / 2 + 0.09, -0.09, 0.01, -0.2, 0.045, true); q.box(SILL, -w / 2 - 0.1, w / 2 + 0.1, -0.13, -0.085, -0.02, 0.09, true); };
const holes = (xs: number[], ys: number[]) => xs.flatMap((x) => ys.map((lo) => ({ x, w: 1.04, lo, hi: lo + 1.42 })));
const board = (q: Part, x: number, y: number, s: number): void => { q.detail(0.03, () => { q.arc('sash#2b2b2c', x, y + 0.2, 0, 0.17 * s, 0, 0.004, 0, Math.PI * 2, 18); q.box('sash#2b2b2c', x - 0.24 * s, x + 0.24 * s, y + 0.13, y + 0.27, 0.004, 0.007, true); q.text('#c9cdce', 'TASTE IT', x, y + 0.165, 0.07 * s, 0.008, 0.001, 5.9); ['TASTE IT', 'ESPRESSO', 'MASCHINEN', 'UND KAFFEE', 'KULTUR', 'AUS ITALIEN'].forEach((t, i) => q.text('sash#33363a', t, x, y - 0.12 - i * 0.13 * s, (i === 0 || i === 4 ? 0.105 : 0.078) * s, 0.004, 0.001, 5.8)); }); };
/** shop front of dark wood along one wall: posts, a beam over all, windows on a foot of rough stone, doors that go down to the ground */
const SHOPLO = 0.78, SHOPHI = 2.64;
const wood = (q: Part, a: number, b: number, bays: Array<[number, number, 'win' | 'door' | 'milk']>, z = 0.05): void => {
  q.box(WOOD, a, b, SHOPHI, 2.95, -0.1, z + 0.03, true); q.box('metal#4c4b49', a, b + 0.06, 2.95, 3.0, -0.05, z + 0.1, true); const s = [a, ...bays.flatMap(([u, v]) => [u, v]), b]; for (let i = 0; i < s.length; i += 2) if (s[i + 1] - s[i] > 0.01) q.box(WOOD, s[i], s[i + 1], 0, SHOPHI, -0.15, z, true);
  bays.forEach(([u, v, k], i) => {
    if (k === 'door') { q.shop('generic', u + 0.09, v - 0.09, 0.5, SHOPHI - 0.08, -0.12, { frame: WOOD, unit: [a, b], seed: 27, door: true }); q.box(WOOD, u, v, 0.02, 0.5, -0.16, -0.09, true); q.box('#8e8b84', u - 0.02, v + 0.02, -0.6, 0.06, -0.2, 0.1, true); q.box('metal#b9b4a6', v - 0.2, v - 0.16, 1.0, 1.45, -0.1, -0.04, true); return; }
    q.box(WOOD, u, v, SHOPLO - 0.1, SHOPLO, -0.1, z + 0.02, true); q.box(ROCK, u, v, -0.6, SHOPLO - 0.1, -0.1, 0.03, true);
    if (k === 'milk') { q.flat('sash#a9afae', u, v, SHOPLO, SHOPHI, -0.03); const [c0, c1] = [u + 0.82, u + 1.78]; q.box('sash#b9bcbb', c0, c1, SHOPLO, SHOPHI - 0.06, -0.03, 0.03, true); q.detail(0.04, () => { for (let y = SHOPLO + 0.08; y < SHOPHI - 0.1; y += 0.055) q.box('sash#5b5e60', c0 + 0.05, c1 - 0.05, y, y + 0.02, 0.03, 0.034); q.box('sash#b9bcbb', (c0 + c1) / 2 - 0.02, (c0 + c1) / 2 + 0.02, SHOPLO, SHOPHI - 0.06, 0.03, 0.04, true); }); return; }
    q.shop('books', u + 0.03, v - 0.03, SHOPLO, SHOPHI, -0.03, { frame: WOOD, unit: [a, b], seed: 27 + (i % 2) });
  });
};
/** white lists of what is sold, on the glass */
const list = (q: Part, x: number, y: number, words: string[]): void => q.detail(0.02, () => words.forEach((t, i) => q.text('#cfd2d2', t, x, y - i * 0.105, 0.062, 0.0, 0.001, 5.6)));
pieces.wo27Front = (p) => {
  const q = new Part(), xs = [1.78]; q.wall(WALL, 0, XL + 0.1, 3.45, LOW, holes(xs, SILLS), 0, 0.3); for (const y of SILLS) stamp(q, 'w27 small', xs[0], y, 0, small);
  q.on([XL, 0], [XL, OUT], face(OUT, [[0, OUT, 1, false, true]], 'left')); q.on([XL, OUT], [XR, OUT], face(XR - XL, [[0, 2.35, 3, true, false], [5.95, XR - XL, 3, false, true]], 'front')); q.on([XR, OUT], [XR, -SE], face(SE + OUT, [[0, 2.5, 3, true, false], [6.05, SE + OUT, 3, false, true]], 'side')); q.on([XR, -SE], [LF, -SE], face(OUT, [[0, OUT, 1, true, false]], 'end'));
  // underside, posts in the corners of the glass
  q.quad(SOFFIT, [XL, FOOT, -0.05], [XR, FOOT, -0.05], [XR, FOOT, OUT], [XL, FOOT, OUT], 0.75); q.quad(SOFFIT, [LF - 0.05, FOOT, -SE], [XR, FOOT, -SE], [XR, FOOT, 0], [LF - 0.05, FOOT, 0], 0.75);
  for (const y of SILLS) for (const [x, z] of [[XL + 0.2, OUT - 0.2], [XR - 0.2, OUT - 0.2], [XR - 0.2, -SE + 0.2]]) { q.box(WHITE, x - 0.07, x + 0.07, y + 0.08, y + HIGH - 0.06, z - 0.07, z + 0.07, true); }
  // flat eaves: a thin slab far out, sheet metal over it up to the roof
  const slab = (y: number, d: number, back: number, high: number): Pt[] => [[0, y], [d, y + 0.12], [d + 0.03, y + 0.12], [d + 0.03, y + 0.27], [-back, high]], paint: Mat[] = [SLAB, EDGE, EDGE, EDGE];
  q.run([[XL, -0.4], [XL, OUT], [XR, OUT], [XR, -SE], [LF - 0.6, -SE]], slab(TOP, 0.66, OUT, 25.3), paint); q.run([[0, 0], [XL + OUT, 0]], slab(LOW, 0.55, 0, 25.3), paint); q.run([[LF, -6.2], [LF, -LS], [2.24, -21.36]], slab(LOW, 0.55, 0, 25.15), paint);
  // ground floor: rough stone over dark wood, a red blind over the left half
  q.wall(ROCK, 0, LF, 2.95, 3.47, [], 0, 0.1); wood(q, 0, LF, [[0.28, 2.28, 'win'], [2.42, 3.24, 'door'], [3.36, 4.52, 'win'], [4.66, 5.5, 'door'], [5.66, 6.82, 'win'], [7.0, 10.72, 'win']]);
  q.box('#8f2a26', 0.02, 6.45, 3.02, 3.2, 0.02, 0.24, true); q.quad('#a8322c', [0.02, 2.98, 0.62], [6.45, 2.98, 0.62], [6.45, 3.16, 0.2], [0.02, 3.16, 0.2]); q.box('#a8322c', 0.02, 6.45, 2.77, 2.98, 0.6, 0.625, true); q.text('#e3ddd6', 'Taste it', 3.1, 2.81, 0.15, 0.626, 0.006, 6.0);
  q.flat('sash#a9bcc4', 3.4, 4.48, SHOPLO + 0.02, SHOPHI - 0.02, 0.0); { const g = new Part(); board(g, 3.94, 2.0, 1.25); q.add(g, 0, 0, 0.004); board(q, 10.25, 2.15, 1); } list(q, 7.55, 2.42, ['ESPRESSO MASCHINEN', 'BEZZERA', 'ECM', 'ROCKET ESPRESSO', 'SAB SV ITALIA', 'MAHLKÖNIG', 'CEADO', 'ILLY', 'MACAP', 'MYPOD', 'FAEMA', 'MAZZER', 'PROFITEC']);
  p.add(settle(q, LF, [FALL_F, FALL_F]), 0, 0, 0);
};
pieces.wo27Side = (p) => {
  const q = new Part(), xs = Array.from({ length: 7 }, (_, k) => 8.62 + 1.85 * k), low = [17.95, 19.8]; q.wall(WALL, SE - 0.1, LS, 3.45, LOW, holes(xs, SILLS), 0, 0.3); for (const x of xs) for (const y of SILLS) stamp(q, 'w27 small', x, y, 0, small);
  q.wall(ROCK, 0, 11.15, 2.95, 3.47, [], 0, 0.1); wood(q, 0, 11.12, [[0.12, 2.84, 'win'], [2.98, 3.8, 'door'], [3.94, 7.18, 'win'], [7.36, 8.24, 'door'], [8.38, 10.98, 'milk']]); board(q, 0.62, 2.15, 1); q.flat('sash#7d8486', 4.6, 6.75, SHOPLO + 0.35, SHOPHI - 0.03, -0.02);
  list(q, 5.15, 2.5, ['ESPRESSO MASCHINEN', 'BEZZERA', 'ECM', 'ROCKET ESPRESSO', 'SAB SV ITALIA', 'MAHLKÖNIG', 'CEADO', 'ILLY', 'MACAP', 'MYPOD', 'FAEMA', 'RIELLO', 'MAZZER', 'PROFITEC']); list(q, 6.25, 2.5, ['KAFFEE', 'CAFFE ARCO', 'CAFFE ROEN', 'MOKITO MILANO', 'CAFFE MOKARICO', 'RUFFINELLI', 'CAGLIARI CAFFE', 'PASSALACQUA NEAPEL', 'ILLY', 'CAMPAGNA DELL', 'ARABICA', 'CAFFE MOLINARI', 'HAUSBRANDT TRIEST', 'GORIZIANA CAFFE']);
  // the way in lies deep in the stone: door with two leaves of glass between round windows
  const [n0, n1, d] = [12.35, 16.0, 1.6], Y = 3.45; q.wall(ROCK, 11.12, LS, -0.6, Y, [{ x: (n0 + n1) / 2, w: n1 - n0, lo: -0.6, hi: Y - 0.01 }, ...low.map((x) => ({ x, w: 1.12, lo: 1.6, hi: 2.82 }))], 0, 0.25);
  q.box(ROCK, n0, n1, 0.3, Y, -d - 0.1, -d, true, 0.8); q.quad(ROCK, [n0, 0.1, 0], [n0, 0.1, -d], [n0, Y, -d], [n0, Y, 0], 0.8); q.quad(ROCK, [n1, 0.1, -d], [n1, 0.1, 0], [n1, Y, 0], [n1, Y, -d], 0.9); q.quad(SOFFIT, [n0, Y, -d], [n1, Y, -d], [n1, Y, 0], [n0, Y, 0], 0.7); q.box('#9a968d', n0, n1, -0.4, 0.33, -d, -0.05, true);
  { const g = new Part(), W: Mat = 'sash#593c2b'; g.box(W, 13.5, 14.92, 0.33, 2.68, 0, 0.05, true); for (const x of [13.86, 14.56]) { g.pane({ x, w: 0.44, lo: 0.62, hi: 2.52 }, 0.052, W, 1, 0, 0.04, '#33403f'); g.box('metal#a8864a', x - 0.22, x + 0.22, 0.38, 0.6, 0.05, 0.056, true); } g.box('metal#b3924f', 14.18, 14.24, 1.05, 1.75, 0.05, 0.1, true); for (const x of [12.93, 15.5]) { g.arc(WHITE, x, 2.2, 0.23, 0.33, 0, 0.07, 0, Math.PI * 2, 24); g.arc('sash#5d6a70', x, 2.2, 0, 0.23, 0, 0.012, 0, Math.PI * 2, 24); } g.box('#1f3f4a', 13.96, 14.3, 2.92, 3.18, 0, 0.04, true); g.text('#dfe3e3', '27', 14.13, 2.98, 0.15, 0.041, 0.003); g.box('metal#8f9294', 14.08, 14.26, 3.2, 3.32, 0, 0.22, true); g.box('metal#a7a8a4', 15.26, 15.62, 1.5, 1.86, 0, 0.03, true); q.add(g, 0, 0, -d); }
  for (const x of low) { q.add(low27(), x, 1.6, 0); } q.box('metal#c7c5bd', 11.42, 11.84, 0.95, 1.72, 0, 0.09, true); q.box('#a37b4e', 11.4, 11.86, 1.72, 1.82, 0, 0.11, true);
  p.add(settle(q, LS, [FALL_S, FALL_S]), 0, 0, 0);
};
const low27 = (): Part => { const g = new Part(), w = 1.12, h = 1.22; leaves(g, w, h, -0.16); for (const s of [-1, 1]) g.box(WHITE, s < 0 ? -w / 2 - 0.08 : w / 2, s < 0 ? -w / 2 : w / 2 + 0.08, -0.08, h + 0.08, -0.05, 0.04, true); g.box(WHITE, -w / 2, w / 2, h, h + 0.08, -0.05, 0.04, true); g.box(WHITE, -w / 2, w / 2, -0.08, 0, -0.05, 0.05, true); for (const y of [0.4, 0.8]) g.limb(IRON, [-w / 2, y, -0.02], [w / 2, y, -0.02], 0.012, 0.012, 4); return g; };

export const fronts: FrontPlan[] = [
  { house: 'context-959', photos: ['commons:2020-05-16 Gemeindebau Wollzeile27 full2.jpg', 'commons:2020-05-16 Gemeindebau Wollzeile27 front1.jpg', 'commons:2020-05-16 Gemeindebau Wollzeile27 full1.jpg', 'commons:2020-05-16 Gemeindebau Wollzeile27 front2.jpg', 'commons:Haus-Wollzeile 27-01.jpg'], shop: -1, open: true, bare: [6, 7], top: 24.3, wall: WALL, trim: WALL, sashes: WHITE, lines: [{ edges: [6], at: [0.5] }, { edges: [7], at: [0.5] }], rows: [NONE], members: [place(0, LF, []).put('wo27Front'), place(1, LS, []).put('wo27Side')] },
];

import type { FrontPlan, FrontRow, Pieces } from '../plan';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { all, ground } from './laneKit';
import { from, NONE, place } from './lineKit';

export const pieces: Pieces = {};
const WHITE = 'sash#d5d5d1';

/** dormer behind the eaves: its front at `z`, a small gable with roof `roof` */
const dormer = (p: Part, x: number, y: number, w: number, h: number, wall: Mat, roof: Mat, sash: Mat, z = -0.5, up = 0.5): void => {
  const a = w / 2, d = 2; p.wall(wall, x - a, x + a, y, y + h, [{ x, w: w - 0.36, lo: y + 0.3, hi: y + h - 0.12 }], z, 0.14); p.pane({ x, w: w - 0.36, lo: y + 0.3, hi: y + h - 0.12 }, z - 0.1, sash, 2, 2); p.prism(wall, [[x - a, y + h], [x + a, y + h], [x, y + h + up]], z - 0.1, z);
  for (const s of [-1, 1]) {
    const [n, f] = s > 0 ? [z, z - d] : [z - d, z]; p.quad(wall, [x + s * a, y - 0.3, n], [x + s * a, y - 0.3, f], [x + s * a, y + h, f], [x + s * a, y + h, n]);
    const e: [V3, V3] = s > 0 ? [[x, y + h + up + 0.07, 0], [x + a + 0.12, y + h - 0.05, 0]] : [[x - a - 0.12, y + h - 0.05, 0], [x, y + h + up + 0.07, 0]], at = (v: V3, k: number, dy = 0): V3 => [v[0], v[1] + dy, k];
    p.quad(roof, at(e[0], z + 0.12), at(e[1], z + 0.12), at(e[1], z - d), at(e[0], z - d)); p.quad(roof, at(e[0], z + 0.12, -0.08), at(e[1], z + 0.12, -0.08), at(e[1], z + 0.12), at(e[0], z + 0.12));
  }
};
/** strip of plaster at a corner, cut by joints */
const strip = (p: Part, m: Mat, a: number, b: number, y0: number, y1: number, h: number, joint: Mat): void => { const n = Math.round((y1 - y0) / h), k = (y1 - y0) / n; p.box(joint, a, b, y0, y1, 0, 0.03); for (let i = 0; i < n; i++) p.box(m, a, b, y0 + i * k + 0.012, y0 + (i + 1) * k - 0.012, 0, 0.05, true); };
/** rain pipe with its hopper under the eaves */
const pipe = (p: Part, x: number, y: number, m: Mat): void => { p.curve(() => { p.limb(m, [x, 0.1, 0.14], [x, y - 0.8, 0.14], 0.055, 0.055, 7); p.limb(m, [x, y - 0.8, 0.14], [x + 0.12, y - 0.15, 0.45], 0.055, 0.055, 7); }); p.detail(0.05, () => { for (let k = 1.6; k < y - 1; k += 2.4) p.box('#6d6a64', x - 0.08, x + 0.08, k, k + 0.05, 0, 0.22); }); };
const plain = (y0: number, y1: number, lo: number, hi: number, o: Partial<FrontRow> = {}): FrontRow => ({ y: [y0, y1], lo, hi, w: 1.05, frame: 0.16, head: 'none', sill: true, sash: [2, 2], ...o });

// ---------------------------------------------------------------- 1: on the stairs, its corner bent twice; metres above the lower end of the front, squeezed as `drop` draws them out again
const W1 = '#c4c6c4', T1 = '#a9acab', S1 = 'sash#5b5a54', U = 13.4 / 17.85, u = (h: number): number => h * U;
const A1 = place(0, 2.91, [1.45]), B1 = place(1, 7.95, [1.45, 3.98, 6.5]), C1 = place(2, 2.9, [1.45]), D1 = place(3, 11.23, from(1.4, 5, 2.1));
pieces.agOne = all(ground(11.23, u(4.0), [
  { x: 1.4, w: 1.05, lo: u(2.1), hi: u(3.2), is: 'window', m: S1, sash: [2, 1], trim: 0.16, tm: T1, td: 0.05 }, { x: 5.6, w: 1.1, lo: u(0.95), hi: u(2.75), is: 'window', m: S1, trim: 0.16, tm: T1, td: 0.05 }, { x: 7.7, w: 1.1, lo: u(0.95), hi: u(2.75), is: 'window', m: S1, trim: 0.16, tm: T1, td: 0.05 }, { x: 9.8, w: 1.1, lo: u(0.95), hi: u(2.75), is: 'window', m: S1, trim: 0.16, tm: T1, td: 0.05 },
], { wall: W1 }), (p) => { p.box('#b7b9b7', 2.95, 4.1, 0, u(2.9), 0, 0.04); p.box('#26282c', 3.4, 3.66, u(3.25), u(3.5), 0, 0.04); p.detail(0.02, () => p.text('#d8d8d4', '1', 3.53, u(3.3), 0.13, 0.04, 0.004)); });
pieces.agOneSide = ground(7.95, u(4.0), [], { wall: W1 }); pieces.agOneBend = ground(2.9, u(4.0), [], { wall: W1 });
pieces.agOneDormer = (p, { x0: x }) => dormer(p, x, 13.3, 1.15, 1.35, 'metal#4f5557', 'metal#4a5052', 'sash#4c4b46', -0.45, 0.65);
const ONE: FrontPlan = {
  house: 'context-2077', photos: ['commons:Am Gestade 04.JPG'], shop: -1, open: true, bare: [4, 5, 6, 7], top: 13.4, drop: [4.45, 13.4], base: W1, wall: W1, trim: T1, sashes: S1,
  lines: [{ edges: [4], at: A1.at }, { edges: [5], at: B1.at }, { edges: [6], at: C1.at }, { edges: [7], at: D1.at }],
  rows: [{ ...NONE, y: [0, u(4.0)] }, plain(u(4.0), u(7.8), u(5.05), u(6.95), { w: 1.15 }), plain(u(7.8), u(11.1), u(8.85), u(10.5), { w: 1.12 }), plain(u(11.1), u(14.1), u(12.0), u(13.45), { w: 1.08 }), plain(u(14.1), 13.4, u(14.9), u(16.1), { w: 1.05 })],
  members: [
    A1.put('agOneBend'), B1.put('agOneSide'), C1.put('agOneBend'), D1.put('agOne'), D1.put('agOneDormer', 3.5), D1.put('agOneDormer', 7.7), B1.put('agOneDormer', 6.4),
    { is: 'belt', y: [u(7.65), u(7.95)], d: 0.05 }, { is: 'belt', y: [u(11.0), u(11.28)], d: 0.05 }, { is: 'belt', y: [u(14.0), u(14.25)], d: 0.05 }, { is: 'cornice', y: [u(17.0), 13.4], d: 0.5, under: 'none', roof: 'metal#6d7274' },
  ],
};

// ---------------------------------------------------------------- 3: yellow, two gables over the eaves
const Y3 = '#cac1a6', G3 = '#a6a59f', J3 = '#8d8c86', A3 = place(0, 11.34, from(1.78, 5, 2.04)), WOOD = 'sash#5b3422';
pieces.agThree = all(ground(11.34, 3.45, [
  { x: 1.6, w: 1.0, lo: 0.75, hi: 2.45, is: 'shop', m: G3, kind: 'generic2', trim: 0.13, tm: G3, td: 0.04 }, { x: 3.6, w: 1.32, hi: 2.62, is: 'open', trim: 0.13, tm: G3, td: 0.04, deep: 0.3 }, { x: 5.86, w: 1.12, hi: 2.72, rise: 0.17, is: 'door', m: WOOD, fan: 2.12, trim: 0.17, tm: '#b9b8b2', td: 0.05, deep: 0.3 }, { x: 7.95, w: 1.42, lo: 0.78, hi: 2.4, is: 'shop', m: '#b9b8b2', kind: 'art', trim: 0.13, tm: G3, td: 0.04 }, { x: 10.05, w: 1.22, hi: 2.5, is: 'open', trim: 0.13, tm: G3, td: 0.04, deep: 0.3 },
], { wall: Y3, foot: 0.62, footM: '#a69a80', footD: 0.03 }), (p) => {
  // iron lattice before a dark door, wooden door deep in the last opening
  p.box('#1f2123', 2.94, 4.26, 0, 2.62, -0.36, -0.24); p.detail(0.03, () => { for (let k = 0; k < 7; k++) for (const s of [-1, 1]) p.limb('iron#35383a', [3.6 - s * 0.62, 0.1 + k * 0.35, -0.2], [3.6 + s * 0.62, 0.45 + k * 0.35, -0.2], 0.012, 0.012, 4); }); for (const e of [2.97, 3.6, 4.23]) p.box('iron#2d2f31', e - 0.03, e + 0.03, 0, 2.6, -0.24, -0.16); p.arc('iron#35383a', 3.6, 1.25, 0.07, 0.1, -0.2, -0.15, 0, Math.PI * 2, 10);
  p.box(WOOD, 9.44, 10.66, 0, 2.5, -0.62, -0.5); p.box('#2c353b', 9.6, 10.2, 0.95, 2.3, -0.5, -0.49); p.detail(0.04, () => { for (const [a, b, c, d] of [[9.55, 10.25, 0.15, 0.8], [10.32, 10.6, 0.15, 2.35]]) p.box('sash#6b402b', a, b, c, d, -0.5, -0.47); }); for (const x of [9.44, 10.66]) p.quad('#c6bb9c', [x, 0, x < 10 ? 0 : -0.5], [x, 0, x < 10 ? -0.5 : 0], [x, 2.5, x < 10 ? -0.5 : 0], [x, 2.5, x < 10 ? 0 : -0.5], 0.9);
  p.box('#26282c', 6.72, 7.02, 2.82, 3.12, 0, 0.1); p.detail(0.02, () => { p.text('#d8d8d4', '3', 6.87, 2.95, 0.12, 0.1, 0.004); p.text('#d8d8d4', 'Am Gestade', 6.87, 2.86, 0.04, 0.1, 0.004); }); p.curve(() => p.ball('lamp#d9d6cc', [6.87, 3.22, 0.09], [0.06, 0.07, 0.06], 8));
  p.box('#8b877c', 4.72, 4.95, 1.3, 1.62, 0, 0.03); p.box('metal#a8a59c', 6.7, 7.05, 1.15, 1.42, 0, 0.16, true); p.box('#2a2a2a', 7.75, 8.6, 0.18, 0.46, 0, 0.035);
  strip(p, G3, 0, 1.0, 0.62, 16.5, 0.72, J3); strip(p, G3, 10.72, 11.34, 0.62, 16.5, 0.72, J3);
  // two hipped gables of plaster on the eaves, a small window in each
  for (const c of [2.95, 8.25]) {
    const y = 16.95, o: Array<[number, number]> = [[c - 2.45, y], [c + 2.45, y], [c + 1.0, y + 1.75], [c - 0.95, y + 1.95]]; p.prism(Y3, o, -0.35, 0.02); p.box(WHITE, c - 0.36, c + 0.36, y + 0.6, y + 1.35, 0.02, 0.07); p.pane({ x: c, w: 0.62, lo: y + 0.65, hi: y + 1.3 }, 0.075, WHITE, 1, 1); p.box(G3, c - 0.42, c + 0.42, y + 0.52, y + 0.6, 0.02, 0.1, true);
    for (const [a, b] of [[o[0], o[3]], [o[3], o[2]], [o[2], o[1]]]) { p.quad('#6e5a4c', [a[0], a[1], 0.14], [b[0], b[1], 0.14], [b[0], b[1] + 0.09, 0.14], [a[0], a[1] + 0.09, 0.14]); p.quad('#6e5a4c', [a[0], a[1] + 0.09, 0.14], [b[0], b[1] + 0.09, 0.14], [b[0], b[1] + 0.09, -2.4], [a[0], a[1] + 0.09, -2.4]); p.quad('#5a4a40', [a[0], a[1], 0.02], [b[0], b[1], 0.02], [b[0], b[1], 0.14], [a[0], a[1], 0.14], 0.7); }
  }
  pipe(p, 11.26, 16.6, '#8f8d86');
});
const THREE: FrontPlan = {
  house: 'context-2078', photos: ['commons:Am Gestade 05.JPG'], shop: -1, open: true, bare: [8], top: 16.95, base: Y3, wall: Y3, trim: G3, sashes: WHITE,
  lines: [{ edges: [8], at: A3.at }],
  rows: [{ ...NONE, y: [0, 3.45] }, plain(3.45, 7.2, 4.8, 6.55, { w: 1.12 }), plain(7.2, 10.8, 8.5, 10.12), plain(10.8, 13.8, 11.85, 13.22), plain(13.8, 16.95, 14.72, 15.95, { w: 1.02 })],
  members: [A3.put('agThree'), { is: 'belt', y: [3.4, 3.7], d: 0.05 }, { is: 'belt', y: [7.12, 7.42], d: 0.05 }, { is: 'belt', y: [10.7, 10.98], d: 0.05 }, { is: 'belt', y: [13.7, 13.94], d: 0.05 }, { is: 'cornice', y: [16.4, 16.95], d: 0.42, under: 'none', roof: '#6a655c' }],
};

// ---------------------------------------------------------------- 5: small house with a bay in the middle, white and ochre
const W5 = '#cfcdc8', O5 = '#cbb690', A5 = place(0, 7.6, [1.3, 3.18, 4.2, 6.22]);
pieces.agFive = all(ground(7.6, 2.6, [
  { x: 1.45, w: 0.72, lo: 0.42, hi: 1.62, is: 'window', m: WHITE, sash: [1, 1], trim: 0.14, tm: O5, td: 0.05 }, { x: 3.1, w: 0.76, lo: 0.42, hi: 1.62, is: 'window', m: WHITE, sash: [1, 1], trim: 0.14, tm: O5, td: 0.05 }, { x: 4.55, w: 0.98, hi: 1.98, is: 'open', trim: 0.13, tm: O5, td: 0.05, deep: 0.3 },
], { wall: W5, foot: 0.3, footM: '#a9a59b', footD: 0.03 }), (p) => {
  p.box(WOOD, 4.06, 5.04, 0, 1.98, -0.34, -0.24); p.flat('glass#3a4a50', 4.24, 4.86, 0.7, 1.82, -0.235); p.box('metal#a3a09a', 4.8, 4.84, 0.85, 1.15, -0.22, -0.17);
  // blocks at the corners, long and short by turns
  for (let k = 0; k < 22; k++) { const y = 2.75 + k * 0.4, l = k % 2 ? 0.62 : 0.4; if (y > 11.2) break; p.box(O5, 0, l, y, y + 0.39, 0, 0.035); p.box(O5, 7.6 - l, 7.6, y, y + 0.39, 0, 0.035); } p.box(O5, 0, 0.42, 0.3, 2.75, 0, 0.035); p.box(O5, 7.2, 7.6, 0.3, 2.75, 0, 0.035);
  // the bay: one flat box, open below in a shallow arch on two short corbels
  const [a, b, d] = [2.42, 4.95, 0.42], win = (lo: number, hi: number) => [3.18, 4.2].map((x) => ({ x, w: 0.86, lo, hi })), all3 = [...win(3.55, 5.25), ...win(7.05, 8.65), ...win(10.2, 10.95)];
  p.wall(W5, a, b, 2.62, 11.25, all3, d, 0.16); for (const w of all3) p.casement(w, d - 0.1, WHITE, 2, w.hi - w.lo < 1 ? 1 : 2);
  p.quad(W5, [a, 2.35, 0], [a, 2.35, d], [a, 11.25, d], [a, 11.25, 0]); p.quad(W5, [b, 2.35, d], [b, 2.35, 0], [b, 11.25, 0], [b, 11.25, d]);
  const arch = (x: number): number => 2.3 + 0.34 * Math.sqrt(Math.max(0, 1 - ((x - (a + b) / 2) / ((b - a) / 2 - 0.12)) ** 2)); for (let i = 0; i < 14; i++) { const [m, n] = [a + ((b - a) * i) / 14, a + ((b - a) * (i + 1)) / 14]; p.quad(W5, [m, arch(m), d], [n, arch(n), d], [n, 2.64, d], [m, 2.64, d]); p.quad(O5, [m, arch(m) - 0.09, d + 0.02], [n, arch(n) - 0.09, d + 0.02], [n, arch(n), d + 0.02], [m, arch(m), d + 0.02]); p.quad(O5, [m, arch(m) - 0.09, 0], [n, arch(n) - 0.09, 0], [n, arch(n) - 0.09, d + 0.02], [m, arch(m) - 0.09, d + 0.02], 0.7); }
  for (const x of [a + 0.08, b - 0.08]) p.box(O5, x - 0.1, x + 0.1, 2.08, 2.32, 0, d + 0.03);
  for (const [lo, hi] of [[3.55, 5.25], [7.05, 8.65], [10.2, 10.95]]) { p.box(O5, 2.58, 4.8, hi, hi + 0.15, d, d + 0.04); p.box(O5, 2.58, 4.8, lo - 0.14, lo, d, d + 0.04); for (const [m, n] of [[2.58, 2.75], [3.61, 3.77], [4.63, 4.8]]) p.box(O5, m, n, lo, hi, d, d + 0.04); } p.box('#7d776b', 2.5, 4.9, 3.36, 3.44, d, d + 0.16, true);
  for (const [lo, hi] of [[6.02, 6.24], [9.78, 9.98]]) p.box(O5, a - 0.03, b + 0.03, lo, hi, 0, d + 0.04); p.box(O5, a - 0.05, b + 0.05, 11.25, 11.5, 0, d + 0.12); p.box(W5, a, b, 11.0, 11.28, d - 0.1, d + 0.01);
  p.prism('#54483e', [[3.0, 11.95], [4.4, 11.95], [3.7, 12.45]], -0.9, 0.3); for (const s of [-1, 1]) { const e: [V3, V3] = s > 0 ? [[3.7, 12.52, 0.38], [4.55, 11.9, 0.38]] : [[2.85, 11.9, 0.38], [3.7, 12.52, 0.38]]; p.quad('#5f5a52', e[0], e[1], [e[1][0], e[1][1], -1.6], [e[0][0], e[0][1], -1.6]); }
  // white shield under a pair of flags
  const c = 6.32; p.prism('#d9d8d3', [[c - 0.26, 1.82], [c + 0.26, 1.82], [c + 0.31, 2.36], [c - 0.31, 2.36]], 0, 0.05); p.detail(0.02, () => { p.text('#a4322f', 'W', c, 2.3, 0.12, 0.055, 0.004); p.text('#a4322f', 'FRÜHNEUZEITLICHE', c, 2.14, 0.04, 0.05, 0.003); p.text('#a4322f', 'HÄUSER', c, 2.07, 0.04, 0.05, 0.003); });
  p.limb('metal#77777a', [c - 0.75, 3.25, 0.34], [c + 0.75, 3.25, 0.34], 0.014, 0.014, 5); p.limb('metal#77777a', [c, 3.1, 0.02], [c, 3.25, 0.34], 0.018, 0.014, 5);
  for (const s of [-1, 1]) for (const [k, m] of [[0, '#a3312f'], [1, '#d8d5ce'], [2, '#a3312f']] as const) for (let j = 0; j < 6; j++) { const at = (e: number, v: number): V3 => [c + s * (0.76 - e * 0.17 - v * v * (0.42 - e * 0.1)), 3.24 - v * (0.84 - e * 0.06), 0.34 - v * 0.26 + 0.04 * Math.sin(e * 2.4 + v * 3)], [v, w] = [j / 6, (j + 1) / 6]; p.quad(m, at(k, v), at(k + 1, v), at(k + 1, w), at(k, w)); p.quad(m, at(k, w), at(k + 1, w), at(k + 1, v), at(k, v), 0.85); }
});
const small = (lo: number, hi: number): Partial<FrontRow> => ({ w: 0.98, lo, hi, bays: { 1: null, 2: null } });
const FIVE: FrontPlan = {
  house: 'context-2079', photos: ['commons:Am Gestade 06.JPG'], shop: -1, open: true, bare: [9], top: 11.9, base: W5, wall: W5, trim: O5, sashes: WHITE,
  lines: [{ edges: [9], at: A5.at }],
  rows: [{ ...NONE, y: [0, 2.6] }, plain(2.6, 6.1, 3.55, 5.25, small(3.55, 5.25)), plain(6.1, 9.8, 7.05, 8.65, small(7.05, 8.65)), plain(9.8, 11.9, 10.2, 10.95, { ...small(10.2, 10.95), sash: [2, 1], sill: false })],
  members: [A5.put('agFive'), { is: 'belt', y: [2.5, 2.74], d: 0.05 }, { is: 'belt', y: [6.02, 6.24], d: 0.05 }, { is: 'belt', y: [9.78, 9.98], d: 0.05 }, { is: 'cornice', y: [11.25, 11.9], d: 0.55, under: 'none', roof: '#5f5a52' }],
};

// ---------------------------------------------------------------- 7: Polish Institute at the corner to the Tiefer Graben
const W7 = '#cbcac5', T7 = '#aaa8a2', F7 = '#a0927c', K7 = place(0, 4.82, [2.9]), M7 = place(2, 8.34, [2.35, 5.5]), N7 = place(3, 14.38, [1.5, 4.0, 6.5, 10.1, 12.7]), GREY = 'sash#8d918f';
const LOW7 = { wall: W7, h: 0.36, len: 0.92, d: 0.02, gap: 0.02, foot: 0.72, footM: F7, footD: 0.04 };
pieces.agSevenLeft = all(ground(4.82, 4.4, [{ x: 2.6, w: 1.2, lo: 2.95, hi: 3.95, is: 'window', m: 'sash#4a4d4d', sash: [1, 1], trim: 0.1, tm: T7, td: 0.03 }, { x: 2.5, w: 1.5, hi: 2.1, is: 'gate', m: WOOD, trim: 0.16, tm: F7, td: 0.05 }], LOW7), (p) => { for (const [x, t] of [[1.25, '5'], [3.85, '7']] as const) { p.box('#26282c', x - 0.13, x + 0.13, 2.45, 2.7, 0, 0.1); p.detail(0.02, () => p.text('#d8d8d4', t, x, 2.52, 0.12, 0.1, 0.004)); p.curve(() => p.ball('lamp#d9d6cc', [x, 2.8, 0.09], [0.06, 0.07, 0.06], 8)); } });
pieces.agSevenStep = ground(1.51, 4.4, [], LOW7);
pieces.agSeven = all(ground(8.34, 4.4, [{ x: 2.35, w: 0.92, lo: 1.35, hi: 3.15, is: 'shop', m: '#c9c9c5', kind: 'art', trim: 0.22, tm: '#9ea2a2', td: 0.05 }, { x: 5.15, w: 1.12, hi: 3.0, is: 'door', m: 'sash#7a4e2c', fan: 2.3, trim: 0.18, tm: F7, td: 0.06, deep: 0.45 }], LOW7), (p) => {
  p.box('#8c8878', 4.4, 5.9, 0, 0.18, 0, 0.5, true); p.box('#2b2b2b', 2.0, 2.7, 0.14, 0.52, 0.04, 0.06); p.box('#6f706c', 6.05, 6.5, 1.75, 2.15, 0, 0.05); p.box('#27315a', 6.85, 7.75, 3.72, 3.96, 0, 0.03); p.detail(0.02, () => p.text('#dcdcd8', '1.Am Gestade', 7.3, 3.79, 0.1, 0.03, 0.003)); p.box('#c9b33a', 7.75, 7.88, 3.0, 3.18, 0, 0.03);
  p.text('metal#3d4a43', 'POLNISCHES INSTITUT', 4.05, 8.98, 0.62, 0.1, 0.07, 6.5, true); p.detail(0.03, () => { for (let k = 0; k < 6; k++) p.limb('metal#55605a', [0.9 + k * 1.25, 9.2, 0], [0.9 + k * 1.25, 9.2, 0.1], 0.015, 0.015, 4); });
});
pieces.agSevenSide = all(ground(14.38, 4.4, [
  { x: 1.4, w: 0.8, lo: 1.2, hi: 3.3, is: 'window', m: GREY, trim: 0.18, tm: '#9ea2a2', td: 0.04 }, { x: 3.7, w: 0.8, lo: 1.2, hi: 3.3, is: 'window', m: GREY, trim: 0.18, tm: '#9ea2a2', td: 0.04 }, { x: 5.95, w: 0.8, lo: 1.2, hi: 3.3, is: 'window', m: GREY, trim: 0.18, tm: '#9ea2a2', td: 0.04 }, { x: 9.3, w: 1.25, lo: 1.1, hi: 3.2, is: 'shop', m: GREY, kind: 'art', trim: 0.14, tm: '#9ea2a2', td: 0.04 }, { x: 12.6, w: 1.05, hi: 2.75, is: 'door', m: 'sash#4c4a44', trim: 0.16, tm: T7, td: 0.05 },
], LOW7), (p) => { p.box('#27315a', 0.2, 1.05, 3.72, 3.96, 0, 0.03); p.prism(T7, [[7.95, 5.6], [8.65, 5.6], [8.8, 5.95], [7.8, 5.95]], 0, 0.45); for (const s of [-1, 1]) p.limb('#6b5a45', [8.3 + s * 0.42, 5.95, 0.05], [8.3 + s * 0.42, 7.9, 0.05], 0.05, 0.04, 6); p.prism('metal#5d5648', [[7.75, 7.9], [8.85, 7.9], [8.3, 8.35]], 0, 0.42); });
const SEVEN: FrontPlan = {
  house: 'context-1800', photos: ['commons:Am Gestade 07.JPG'], shop: -1, open: true, bare: [8, 9, 10, 0], top: 19.4, base: W7, wall: W7, trim: T7, sashes: WHITE,
  lines: [{ edges: [8], at: K7.at }, { edges: [9], at: [0.5], rows: { 1: null, 2: null, 3: null, 4: null } }, { edges: [10], at: M7.at }, { edges: [0], at: N7.at }],
  rows: [{ ...NONE, y: [0, 4.4] }, plain(4.4, 8.5, 5.75, 7.75, { face: 'joints', course: 0.42, len: 0.92, deep: 0.02 }), plain(8.5, 12.7, 10.1, 12.0), plain(12.7, 16.35, 13.9, 15.55), plain(16.35, 19.4, 17.05, 18.4)],
  members: [
    K7.put('agSevenLeft'), { is: 'piece', name: 'agSevenStep', line: 1, at: -1, y: 0 }, M7.put('agSeven'), N7.put('agSevenSide'), { is: 'statue', line: 3, at: [N7.on(8.3)], y: 5.95, h: 1.75, z: 0.2, m: '#7d6a52' },
    { is: 'belt', y: [4.35, 4.62], d: 0.12 }, { is: 'belt', y: [8.4, 8.68], d: 0.14 }, { is: 'belt', y: [16.25, 16.45], d: 0.12 }, { is: 'cornice', y: [18.75, 19.4], d: 0.5, under: 'none', roof: 'metal#878b8a' },
  ],
};

export const fronts: FrontPlan[] = [ONE, THREE, FIVE, SEVEN];

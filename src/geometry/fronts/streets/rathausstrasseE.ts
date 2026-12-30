import { Part } from '../../heroes/iconicKit';
import { festoon, leaf, mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, consoles, house, run, type Band, type Side, type Storey } from './rathausKit';
import { S } from './rathausstrasseA';
import { deck, parapet, stoneBalcony, type Dress } from './textilKit';

/** Rathausstraße 8: grey rough stone below with four columns in drums and a balcony on twenty scrolls over six axes; above it light ashlar, pilasters beside every window, medallions under the eaves. */
const M = { wall: '#c4c1ba', trim: '#cbc8c1', low: '#8a8982', join: '#77766f', smooth: '#aba79e', shade: '#9d998f', foot: '#a8a59d', sash: 'sash#5f3d35', white: '#cfcecb', wood: 'sash#3b2a22' };
const L = 23.73, X = run(1.5, 22.23, 8), COLS = [6.32, 9.98, 13.66, 17.33], MID = 11.86;
const D2: Dress = { h: 0.56, lo: 8.46, hi: 10.8, f: [0.12, 0.07], pier: { w: 0.32, d: 0.14, cap: 'ionic', foot: 0.24 }, top: 11.76, out: 0.44, eave: 1.32 };
const D3: Dress = { h: 0.55, lo: 13.02, hi: 15.24, f: [0.12, 0.07], pier: { w: 0.28, d: 0.12, cap: 'leaves', foot: 0.2 }, top: 15.98, out: 0.44, rise: 0.66, eave: 1.34 };
const D4: Dress = { h: 0.52, lo: 17.58, hi: 19.52, f: [0.12, 0.06], pier: { w: 0.28, d: 0.11, cap: 'leaves', foot: 0.2 }, top: 20.52, out: 0.4, eave: 1.3 };

const front = (q: Part): void => {
  const m = M.trim; q.box(M.smooth, 0, L, 6.1, 7.22, -0.1, 0.03);
  // parapets of balusters under two rows, the sill of the third on two leaf brackets
  for (const [xs, y0, y1] of [[[X[0], X[6], X[7]], 7.68, 8.44], [X, 12.02, 12.98]] as Array<[number[], number, number]>) for (const x of xs) stamp(q, `rathaus 8 bal ${y0}`, x, 0, 0, (t) => { for (const u of [-1, 1]) { t.box(m, u * 0.86 - 0.24, u * 0.86 + 0.24, y0, y1 - 0.1, 0, 0.24); t.box(m, u * 0.86 - 0.28, u * 0.86 + 0.28, y1 - 0.12, y1, 0, 0.3); } t.box(M.shade, -0.62, 0.62, y0, y1 - 0.12, 0, 0.02); t.box(m, -1.2, 1.2, y0, y0 + 0.1, 0, 0.26); parapet(t, m, -0.62, 0.62, y0 + 0.1, y1, 0.24, 0.2); });
  for (const x of X) stamp(q, 'rathaus 8 sill', x, 0, 0, (t) => { t.run([[-1.24, 0], [1.24, 0]], [[0, 17.24], [0.2, 17.28], [0.32, 17.42], [0.32, 17.5], [0, 17.54]], m); for (const u of [-0.84, 0.84]) { consoles(t, m, [u], { y: [16.86, 17.26], d: 0.26, w: 0.3 }); } t.box(m, -0.62, 0.62, 16.96, 17.26, 0, 0.08); });
  // flat strips beside the upper windows, medallions with festoons between them
  for (const x of X) for (const u of [-0.72, 0.72]) q.box(m, x + u - 0.19, x + u + 0.19, 21.66, 23.94, 0, 0.09);
  for (const x of [X[0] - 1.24, X[7] + 1.24]) q.box(m, x - 0.14, x + 0.14, 21.66, 23.94, 0, 0.09);
  for (let i = 0; i < 7; i++) stamp(q, 'rathaus 8 medal', (X[i] + X[i + 1]) / 2, 0, 0, (t) => { t.box(M.shade, -0.44, 0.44, 21.86, 23.82, 0, 0.012); t.detail(0.06, () => { for (const [a, b, c, d] of [[-0.46, 0.46, 21.84, 21.89], [-0.46, 0.46, 23.8, 23.85], [-0.46, -0.41, 21.84, 23.85], [0.41, 0.46, 21.84, 23.85]]) t.box(m, a, b, c, d, 0, 0.05); }); t.curve(() => { t.arc(m, 0, 22.78, 0.2, 0.32, 0.01, 0.1, 0, Math.PI * 2, 16); t.ball(m, [0, 22.78, 0.02], [0.2, 0.2, 0.06], 8); }); t.detail(0.09, () => { mask(t, m, 0, 23.44, 0.02, 0.4); for (const u of [-1, 1]) { leaf(t, m, [u * 0.1, 23.2], [u * 0.36, 23.62], 0.2, 0.01, 0.08, u * 0.06, true); leaf(t, m, [u * 0.1, 22.36], [u * 0.3, 22.02], 0.18, 0.01, 0.07, 0, true); } festoon(t, m, -0.28, 0.28, 22.52, 0.04, 0.24, 0.05); }); });
  // frieze with palms between scrolls a metre apart, deep eaves
  q.box(m, 0, L, 23.94, 24.12, 0, 0.12); const n = 17, b = run(0.35, L - 0.35, n); consoles(q, m, b, { y: [24.2, 25.0], d: 0.78, w: 0.22 });
  for (let i = 0; i + 1 < n; i++) stamp(q, 'rathaus 8 palm', (b[i] + b[i + 1]) / 2, 0, 0, (t) => t.detail(0.1, () => { for (const g of [-0.8, 0, 0.8]) leaf(t, m, [0, 24.22], [Math.sin(g) * 0.36, 24.22 + Math.cos(g) * 0.5], 0.22, 0.02, 0.1, 0, true); }));
};
const porch = (q: Part): void => {
  const m = M.low, zc = 0.42;
  for (const x of COLS) stamp(q, 'rathaus 8 column', x, 0, 0, (t) => {
    t.box(M.foot, -0.6, 0.6, -1, 0.5, 0, zc + 0.6); t.lathe(M.foot, [[0.56, 0.5], [0.6, 0.56], [0.52, 0.66]], 0, zc, 16);
    for (let i = 0; i < 12; i++) { const y = 0.66 + i * 0.43, r = 0.5 - i * 0.004; t.lathe(i > 10 ? M.smooth : m, i > 10 ? [[r * 0.94, y], [r * 0.94, y + 0.43]] : [[r * 0.93, y], [r * 0.93, y + 0.03], [r, y + 0.06], [r, y + 0.4], [r * 0.93, y + 0.43]], 0, zc, 16); }
    t.lathe(M.smooth, [[0.42, 5.8], [0.48, 5.86], [0.46, 5.92], [0.58, 6.02]], 0, zc, 16); t.box(M.smooth, -0.6, 0.6, 6.02, 6.14, 0, zc + 0.6); t.box(M.smooth, -0.62, 0.62, 6.14, 7.0, 0, zc + 0.54);
  });
  const [a, b] = [COLS[0] - 0.62, COLS[3] + 0.62]; q.box(M.smooth, a, b, 6.14, 6.7, 0, zc + 0.46); q.run([[a, 0], [a, zc + 0.5], [b, zc + 0.5], [b, 0]], [[0, 6.6], [0.08, 6.66], [0.1, 6.76], [-0.3, 6.8]], M.smooth); deck(q, M.shade, [[a, 0], [a, zc + 0.46], [b, zc + 0.46], [b, 0]], 6.141, false, 0.7);
  consoles(q, M.smooth, run(a + 0.25, b - 0.25, 20), { y: [6.72, 7.36], d: 1.1, w: 0.24, z: () => 0.2, bare: true });
  stoneBalcony(q, M.trim, a - 0.3, b + 0.3, 7.68, 1.46, [], { posts: run(a + 1.9, b - 1.9, 5), h: 0.98, shade: M.shade });
  // three doors in light frames with grey hoods
  for (const [x, w, hi, wide] of [[MID, 1.4, 2.7, 0.42], [8.12, 1.5, 2.36, 0.24], [15.5, 1.5, 2.36, 0.24]]) at(q, 0, (t) => { t.box(M.white, x - w / 2 - wide, x - w / 2, -1, hi + wide, 0, 0.1); t.box(M.white, x + w / 2, x + w / 2 + wide, -1, hi + wide, 0, 0.1); t.box(M.white, x - w / 2, x + w / 2, hi, hi + wide, 0, 0.1); const y = x === MID ? 3.42 : 3.0; t.run([[x - 1.3, 0], [x + 1.3, 0]], [[0, y - 0.24], [0.2, y - 0.16], [0.34, y - 0.04], [0.36, y + 0.08], [0, y + 0.16]], m); });
  // relief between the two windows in the middle
  at(q, 0, (t) => { t.box(M.smooth, MID - 0.34, MID + 0.34, 3.92, 6.0, 0, 0.16); t.detail(0.09, () => { mask(t, M.smooth, MID, 5.6, 0.16, 0.36); for (const v of [4.1, 4.6, 5.0]) for (const u of [-1, 1]) leaf(t, M.smooth, [MID + u * 0.03, v], [MID + u * 0.24, v + 0.36], 0.2, 0.16, 0.08, 0, true); }); });
  bluePlate(q, MID, 3.12, 0.1, 'Rathausstraße', '8', 0.5);
};
const ROUGH: Band = { h: 0.42, d: 0.07, gap: 0.05, m: M.low, dark: M.join, len: 1.2, y: [0.52, 6.1] };
const side = X.filter((x) => x < 5 || x > 19), up = (x: number, w = 0.98): Hole => ({ x, w, lo: 3.94, hi: 5.98, as: 'sash', m: M.sash, ring: 0 });
const A: Side = {
  edges: Array.from({ length: 20 }, (_, i) => i), L, xs: X, band: ROUGH,
  base: [{ a: 0, b: L, top: 7.16, wall: M.low, trim: M.smooth, course: 0, foot: [0.5, 0.08, M.foot], holes: [
    ...side.flatMap((x): Hole[] => [{ x, w: 0.98, lo: 0.52, hi: 2.24, as: 'sash', m: M.sash, ring: 0 }, up(x)]), up(8.12), up(15.5), up(MID - 0.82, 0.9), up(MID + 0.82, 0.9),
    { x: MID, w: 1.4, lo: -0.1, hi: 2.7, as: 'glazed', m: M.wood, ring: 0, kind: 'generic' }, { x: 8.12, w: 1.5, lo: -0.1, hi: 2.36, as: 'glazed', m: M.sash, ring: 0, kind: 'generic2' }, { x: 15.5, w: 1.5, lo: 0.5, hi: 2.36, as: 'sash', m: M.sash, ring: 0 }] }],
  more: (q) => { front(q); porch(q); },
};
const storeys: Storey[] = [
  { y: [7.1, 11.9], w: 1.12, lo: 8.46, hi: 10.8, dress: D2, face: 'joints', course: 0.44, len: 1.2, wall: '#bdb9b1' },
  { y: [11.9, 16.7], w: 1.1, lo: 13.02, hi: 15.24, dress: D3, face: 'joints', course: 0.44, len: 1.2 },
  { y: [16.7, 21.0], w: 1.04, lo: 17.58, hi: 19.52, dress: D4, face: 'joints', course: 0.44, len: 1.2 },
  { y: [21.0, 25.45], w: 0.98, lo: 21.82, hi: 23.62 },
];
const members: FrontMember[] = [{ is: 'belt', y: [7.2, 7.68], d: 0.34, teeth: true }, { is: 'belt', y: [11.82, 12.02], d: 0.2 }, { is: 'belt', y: [21.2, 21.66], d: 0.34 }, { is: 'cornice', y: [24.96, 25.45], d: 1.02, under: 'none' }];
export const n8 = house(S, 'N8', { id: 'context-1181', photos: ['commons:Rathausstraße 06.JPG'], top: 25.45, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [A] });

import { Part, type Mat } from '../../heroes/iconicKit';
import { festoon, leaf, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, consoles, depth, field, house, mods, passageDoor, run, shelf, type Band, type House, type Side, type Storey } from './rathausKit';
import { S } from './rathausstrasseA';
import { column, deck, parapet, spandrelWoman, stoneBalcony, type Dress } from './textilKit';

/** Rathausstraße 21 with Universitätsstraße 9: arched shop windows in grey rough stone, a porch of four fluted columns under a long balcony. */
const M = { wall: '#ccc8c1', trim: '#d0cbc4', mid: '#bcb7b0', low: '#a8a39d', join: '#c2bdb6', shade: '#aaa59e', foot: '#a5a19b', sash: 'sash#4a322b', wood: 'sash#3d2a21' };
const LR = 36.05, LU = 25.18, XR = run(1.64, 33.2, 11), XU = [3.72, ...run(8.87, 23.0, 6)], DOOR = XR[5], T = 0.16;
const D2: Dress = { h: 0.58, lo: 7.02, hi: 9.5, f: [0.2, 0.07], con: 0.42, fz: 0.2, top: 10.34, out: 0.4, eave: 1.18, stand: 0.92 };
const D3: Dress = { h: 0.56, lo: 12.58, hi: 14.86, f: [0.18, 0.07], con: 0.4, fz: 0.22, top: 15.64, out: 0.46, rise: 0.46, eave: 1.38, stand: 1.02 };
const D4: Dress = { h: 0.53, lo: 17.16, hi: 19.12, f: [0.17, 0.06], top: 19.84, out: 0.34, eave: 1.14 };
const D5: Dress = { h: 0.49, lo: 21.42, hi: 23.16, f: [0.17, 0.05] };
const wide = (d: Dress, h: number, k: number): Dress => ({ ...d, h, eave: d.eave && d.eave + k, stand: d.stand && d.stand + k });
const PAIR = { w: 1.5, parts: 2, post: 0.24 }, E2 = wide(D2, 0.75, 0.2), E3 = wide(D3, 0.75, 0.2), E4 = wide(D4, 0.75, 0.2), E5 = wide(D5, 0.75, 0);

/** rough blocks with smooth joints that stand lighter between them, round arched openings */
const G = { top: 5.92, wall: M.join, trim: M.trim, rough: M.low, course: 0.42, len: 0.92, deep: 0.05, to: 5.24, foot: [0.62, 0.08, M.foot] as [number, number, Mat] };
const glass = (x: number, as: 'shop' | 'glazed' | 'sash', unit?: [number, number]): Hole => ({ x, w: 1.6, lo: as === 'glazed' ? -0.1 : as === 'shop' ? 0.34 : 0.7, hi: 4.34, arch: true, as, m: M.sash, ring: 0.17, out: 0.07, wedge: 0.56, ...(as === 'sash' ? { cols: 2, rows: 1 } : { kind: 'books', unit }) });
/** carved keystone, bar of wood across the shop window, name on the glass over it */
const arches = (q: Part, xs: number[], shops: number[]): void => {
  for (const x of xs) stamp(q, 'rathaus 21 key', x, 0, 0, (t) => { t.prism(M.trim, [[-0.15, 4.3], [0.15, 4.3], [0.22, 5.12], [-0.22, 5.12]], 0, 0.2); consoles(t, M.trim, [0], { y: [4.42, 5.14], d: 0.2, w: 0.3 }); });
  for (const x of shops) at(q, -0.2, (t) => { t.box(M.sash, x - 0.8, x + 0.8, 3.0, 3.3, 0, 0.1); t.box(M.sash, x - 0.8, x + 0.8, 0.34, 0.66, 0, 0.06); t.detail(0.05, () => { letters(t, '#a83030', 'FAKTory', x, 3.66, 0.2, 0.05, 1.1, 0.01, false); t.box(M.sash, x - 0.62, x - 0.08, 0.42, 0.6, 0.06, 0.09); t.box(M.sash, x + 0.08, x + 0.62, 0.42, 0.6, 0.06, 0.09); }); });
};
/** parapets of balusters before the windows, frames between the windows on top, frieze and attic */
const trims = (q: Part, s: Side, low: number[], high: number[]): void => {
  const m = M.trim, z = (x: number): number => depth(s, x);
  for (const [xs, y0, y1] of [[low, 6.16, 7.0], [high, 11.84, 12.56]] as Array<[number[], number, number]>) for (const x of xs) stamp(q, `rathaus 21 bal ${y0}`, x, 0, z(x), (t) => { for (const u of [-1, 1]) { t.box(m, u * 0.8 - 0.2, u * 0.8 + 0.2, y0, y1 - 0.1, 0, 0.2); t.box(m, u * 0.8 - 0.23, u * 0.8 + 0.23, y1 - 0.1, y1, 0, 0.25); } t.box(M.shade, -0.62, 0.62, y0, y1 - 0.1, 0, 0.02); parapet(t, m, -0.6, 0.6, y0, y1, 0.21, 0.2); });
  shelf(q, m, s.xs, s === U ? 1.16 : 1.1, 17.12, { z, d: 0.3, h: 0.24, con: 0.16 });
  const xs = s.xs; for (let i = 0; i <= xs.length; i++) { const a = i ? xs[i - 1] + 0.78 + (xs[i - 1] === XU[0] ? 0.3 : 0) : 0.2, b = i < xs.length ? xs[i] - 0.78 - (xs[i] === XU[0] ? 0.3 : 0) : s.L - 0.2; const cut = s.out?.[0][1] ?? 0; for (const [u, v] of a < cut && b > cut ? [[a, cut - 0.16], [cut + 0.16, b]] : [[a, b]]) if (v - u > 0.3) { field(q, m, u, v, 21.5, 23.34, z((u + v) / 2), 0.09, 0.05); } }
  // pairs of scrolls with leaf work between them, square blocks above
  const n = Math.round(s.L / 1.57), st = (s.L - 0.7) / n; const at0 = Array.from({ length: n + 1 }, (_, i) => 0.35 + i * st);
  consoles(q, m, at0.flatMap((x) => [x - 0.17, x + 0.17]), { y: [23.5, 24.2], d: 0.46, w: 0.17, z, bare: true });
  for (let i = 0; i < n; i++) { const x = at0[i] + st / 2; stamp(q, 'rathaus 21 frieze', x, 0, z(x), (t) => t.detail(0.1, () => { rosette(t, m, 0, 23.92, 0.02, 0.13); for (const u of [-1, 1]) { leaf(t, m, [u * 0.12, 23.98], [u * 0.48, 23.84], 0.24, 0.01, 0.08, u * 0.08, true); } })); }
  const k = Math.round(s.L / 0.52); mods(q, m, Array.from({ length: k }, (_, i) => ((i + 0.5) * s.L) / k), { y: [24.24, 24.44], d: 0.72, w: 0.24, z });
  // attic: low wall with posts, set back from the edge
  const [a, b] = s.turn ?? [0, 0]; q.box(M.wall, -a, s.L + b, 25.0, 26.05, -0.34, 0.06); q.run([[-a, 0.06], [s.L + b, 0.06]], [[0, 25.98], [0.08, 26.02], [0.1, 26.14], [-0.44, 26.2]], m);
  const p = Math.round(s.L / 3.2); for (let i = 0; i <= p; i++) { const x = 0.3 + (i * (s.L - 0.6)) / p; q.box(m, x - 0.32, x + 0.32, 25.0, 26.26, -0.38, 0.14); }
};
/** porch: four fluted columns on pedestals carry a slab with scrolls; behind them the door with two reclining women, a window and the plaque of the Lorenz family */
const porch = (q: Part): void => {
  const m = M.trim, x0 = DOOR, zc = 0.86, cols = [-4.47, -1.79, 1.79, 4.47], a = x0 - 4.95, b = x0 + 4.95;
  for (const c of cols) { const x = x0 + c; q.box(m, x - 0.42, x + 0.42, -1, 0.34, 0, zc + 0.42); q.box(m, x - 0.36, x + 0.36, 0.34, 1.06, zc - 0.36, zc + 0.36); q.box(m, x - 0.41, x + 0.41, 1.02, 1.16, zc - 0.41, zc + 0.41); column(q, m, M.shade, x, zc, 0.29, 1.16, 4.92); q.box(m, x - 0.24, x + 0.24, 0, 4.92, 0, 0.09); }
  // beam, frieze with scrolls, slab
  const beam: Array<[number, number]> = [[a + 0.16, 0], [a + 0.16, zc + 0.3], [b - 0.16, zc + 0.3], [b - 0.16, 0]];
  q.run(beam, [[-0.3, 4.92], [0, 4.92], [0, 5.08], [0.03, 5.1], [0.03, 5.26], [0.12, 5.32], [0.12, 5.38], [-0.2, 5.4]], m); deck(q, M.shade, beam, 4.93, false, 0.7); q.box(m, a + 0.3, b - 0.3, 5.36, 5.9, 0, zc + 0.12);
  consoles(q, m, [-4.47, -3.13, -1.79, -0.6, 0.6, 1.79, 3.13, 4.47].map((c) => x0 + c), { y: [5.42, 5.88], d: 0.36, w: 0.3, z: () => zc + 0.12 });
  stoneBalcony(q, m, a - 0.2, b + 0.2, 6.18, zc + 0.62, [], { posts: [-3.13, -1.79, 1.79, 3.13].map((c) => x0 + c), h: 0.86, shade: M.shade });
  // the second balcony
  stoneBalcony(q, m, a - 0.1, b + 0.1, 11.86, 1.06, run(a + 0.35, b - 0.35, 8), { posts: [-3.13, -1.79, 1.79, 3.13].map((c) => x0 + c), h: 0.76, con: 0.62, shade: M.shade });
  // door with its arch
  const w = 2.56, hi = 4.5, y = hi - w / 2; passageDoor(q, { x: x0, w, hi, z: 0, back: -0.5, wall: m, wood: M.wood });
  q.arc(m, x0, y, w / 2, w / 2 + 0.2, 0, 0.1, 0, Math.PI, 20); for (const s of [-1, 1]) { q.box(m, x0 + s * (w / 2 + 0.12) - 0.14, x0 + s * (w / 2 + 0.12) + 0.14, -1, y - 0.16, 0, 0.1); q.box(m, x0 + s * (w / 2 + 0.12) - 0.2, x0 + s * (w / 2 + 0.12) + 0.2, y - 0.16, y + 0.04, 0, 0.18); spandrelWoman(q, m, x0 + s * 1.05, 4.24, 0.06, s as 1 | -1); }
  q.prism(m, [[x0 - 0.2, hi - 0.04], [x0 + 0.2, hi - 0.04], [x0 + 0.26, 4.9], [x0 - 0.26, 4.9]], 0, 0.22); q.detail(0.06, () => { for (const s of [-1, 1]) festoon(q, M.wood, x0 + s * 0.3, x0 + s * 1.0, 2.8, -0.36, 0.1, 0.035); });
  bluePlate(q, x0, 3.44, -0.3, 'Rathausstraße', '21', 0.5);
  // window and plaque on the right, ledge along the wall
  const r = x0 + 3.2, l = x0 - 3.2; for (const [u, v, s, e] of [[-0.66, -0.5, 1.0, 3.3], [0.5, 0.66, 1.0, 3.3], [-0.66, 0.66, 3.14, 3.3]]) q.box(m, r + u, r + v, s, e, 0, 0.06);
  q.run([[r - 0.86, 0], [r + 0.86, 0]], [[0, 3.44], [0.16, 3.5], [0.2, 3.6], [0, 3.64]], m); for (const [u, v] of [[a + 0.3, x0 - 2.1], [x0 + 2.1, b - 0.3]]) q.run([[u, 0], [v, 0]], [[0, 0.86], [0.1, 0.9], [0.1, 0.98], [0, 1.0]], m);
  q.box('#d9d7d2', r - 0.7, r + 0.7, 3.78, 4.72, 0, 0.05); q.detail(0.04, () => { q.ball('#b9b6b0', [r - 0.38, 4.36, 0.05], [0.16, 0.22, 0.06], 7); for (const [i, t] of ['UNIV. PROF. DR.', 'ADOLF LORENZ', 'UNIV. DOZ. DR.', 'ALBERT LORENZ'].entries()) letters(q, '#55524d', t, r + 0.24, 4.6 - i * 0.12, i % 2 ? 0.1 : 0.075, 0.051, 0.8, 0.003, false); for (const [i, t] of ['IN DIESEM HAUSE WIRKTEN DER BEGRÜNDER', 'DER ORTHOPÄDIE UND SEIN SOHN'].entries()) letters(q, '#55524d', t, r, 4.02 - i * 0.11, 0.07, 0.051, 1.25, 0.003, false); });
  for (const [u, v] of [[-0.6, -0.47], [0.47, 0.6]]) q.box(m, l + u, l + v, 0.98, 3.78, 0, 0.07); q.arc(m, l, 3.78, 0.47, 0.6, 0, 0.07, 0, Math.PI, 14); q.box(m, l - 0.6, l + 0.6, 2.98, 3.2, -0.2, 0.05);
};
const SHOPS = XR.slice(7), LEFT = XR.slice(0, 3), P0 = DOOR - 4.95, P1 = DOOR + 4.95, UNIT: [number, number] = [XR[7] - 0.8, LR - 0.4];
const BAND: Band = { h: 0.42, d: 0.05, gap: 0.06, m: M.mid, dark: M.trim, len: 0.95, y: [6.2, 11.1], free: 0.22 };
const storeys: Storey[] = [
  { y: [5.86, 11.24], w: 1.16, lo: 7.02, hi: 9.5, wall: M.mid, band: BAND, dress: D2 },
  { y: [11.24, 16.7], w: 1.12, lo: 12.58, hi: 14.86, dress: D3, face: 'joints', course: 0.63, len: 1.4 },
  { y: [16.7, 21.1], w: 1.06, lo: 17.16, hi: 19.12, dress: D4, face: 'joints', course: 0.63, len: 1.4 },
  { y: [21.1, 25.02], w: 0.98, lo: 21.42, hi: 23.16, dress: D5 },
];
const R: Side = {
  edges: Array.from({ length: 18 }, (_, i) => i + 10), L: LR, xs: XR, turn: [0, T],
  base: [
    { ...G, a: 0, b: P0, holes: LEFT.map((x) => glass(x, 'sash')) },
    { ...G, a: P0, b: P1, wall: M.trim, course: 0, holes: [{ x: DOOR, w: 2.56, lo: -1, hi: 4.5, arch: true, as: 'none', open: true, ring: 0.2 }, { x: DOOR + 3.2, w: 1.0, lo: 1.0, hi: 3.14, as: 'sash', m: M.sash, ring: 0, bars: true }, { x: DOOR - 3.2, w: 0.94, lo: 1.0, hi: 4.25, arch: true, as: 'sash', m: M.sash, ring: 0, rows: 1 }] },
    { ...G, a: P1, b: LR, holes: SHOPS.map((x, i) => glass(x, i ? 'shop' : 'glazed', UNIT)) },
  ],
  more: (q) => { arches(q, [...LEFT, ...SHOPS], SHOPS.slice(1)); trims(q, R, [...LEFT, ...XR.slice(7)], [...LEFT, ...XR.slice(7)]); porch(q); bluePlate(q, LR - 0.7, 4.75, 0.1, 'Rathausstraße', '', 0.96); },
};
const U: Side = {
  edges: [28, 29, 30, 31, 32, 33], L: LU, xs: XU, out: [[0, 7.5, T]], turn: [T, 0],
  rows: { 1: { own: { 0: { win: PAIR, dress: E2 } } }, 2: { own: { 0: { win: PAIR, dress: E3 } } }, 3: { own: { 0: { win: PAIR, dress: E4 } } }, 4: { own: { 0: { win: PAIR, dress: E5 } } } },
  base: [
    { ...G, a: 0, b: 7.5, z: T, holes: [{ x: XU[0], w: 2.3, lo: 0.3, hi: 4.56, arch: true, as: 'shop', m: M.sash, ring: 0.2, out: 0.1, kind: 'books', unit: [2.4, 5.1] }] },
    { ...G, a: 7.5, b: LU, holes: XU.slice(1).map((x, i) => glass(x, i < 5 ? 'shop' : 'glazed', [8, LU - 0.4])) },
  ],
  more: (q) => {
    arches(q, XU.slice(1), XU.slice(1, 6)); trims(q, U, XU.slice(1), XU.slice(1)); const m = M.trim, x = XU[0];
    at(q, T, (t) => {
      // the wide window of the corner: smooth piers with scrolls, two women on its arch, two balconies over it
      for (const s of [-1, 1]) { t.box(m, x + s * 1.62 - 0.26, x + s * 1.62 + 0.26, -1, 4.9, 0, 0.09); spandrelWoman(t, m, x + s * 0.98, 4.36, 0.1, s as 1 | -1); }
      t.box(m, x - 1.9, x + 1.9, 4.95, 5.26, 0, 0.12); t.prism(m, [[x - 0.2, 4.5], [x + 0.2, 4.5], [x + 0.27, 5.0], [x - 0.27, 5.0]], 0, 0.26);
      t.box(M.sash, x - 1.15, x + 1.15, 3.06, 3.32, -0.2, -0.08); t.box(M.sash, x - 1.15, x + 1.15, 0.3, 0.74, -0.2, -0.12); t.detail(0.05, () => letters(t, '#a83030', 'FAKTory', x, 3.74, 0.28, -0.14, 1.6, 0.01, false));
      stoneBalcony(t, m, x - 1.95, x + 1.95, 6.18, 0.86, [x - 1.6, x, x + 1.6], { posts: [x - 1.1, x + 1.1], h: 0.8, con: 0.46, shade: M.shade }); stoneBalcony(t, m, x - 1.95, x + 1.95, 11.86, 0.86, [x - 1.6, x - 0.54, x + 0.54, x + 1.6], { posts: [x - 1.1, x + 1.1], h: 0.76, con: 0.66, shade: M.shade });
      bluePlate(t, 0.62, 4.75, 0.1, 'Universitätsstraße', '9', 0.96);
    });
  },
};
const members: FrontMember[] = [
  { is: 'belt', y: [5.24, 5.4], d: 0.1 }, { is: 'belt', y: [5.86, 6.16], d: 0.3 }, { is: 'belt', y: [11.1, 11.84], d: 0.38, teeth: true },
  { is: 'belt', y: [20.96, 21.3], d: 0.22 }, { is: 'belt', y: [23.34, 23.48], d: 0.08 }, { is: 'cornice', y: [24.42, 25.02], d: 0.92, under: 'none' },
];
export const n21 = house(S, 'N21', { id: 'context-1302', photos: ['commons:Rathausstraße 21.JPG', 'commons:Rathausstraße 13.JPG'], up: 0.06, top: 25.02, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [R, U] } satisfies House);

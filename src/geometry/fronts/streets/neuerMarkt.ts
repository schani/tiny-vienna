import { spot, type FrontPlan, type Pieces } from '../plan';
import * as own from './neuerMarktPieces';

/** The houses on Neuer Markt, read off photographs storey by storey; see ../README.md. */

const range = (n: number, from = 0): number[] => Array.from({ length: n }, (_, i) => i + from);
/** metres along a front of length `l` as places 0 to 1, and as axes */
const part = (l: number, xs: number[]): number[] => xs.map((x) => x / l);
const metres = (at: number[], l: number, xs: number[]): number[] => xs.map((x) => spot(at, x / l));

// ---------------------------------------------------------------- west side, from Plankengasse to Kupferschmiedgasse

/** number 13, Kupferschmiedhaus: plain yellowish plaster, slabs on consoles over the windows, garlands over the first storey */
const [S13, L13] = [21.8, 16.3], A13 = [2.2, 5.3, 8.25, 11.4, 14.7], B13 = range(7).map((i) => 2.17 + i * 2.88);
const N13: FrontPlan = {
  house: 'w109567395', photos: ['commons:Wien 01 Neuer Markt a.jpg', 'commons:Neuer Markt, Wien (54520578367).jpg', 'commons:Wien-NeuerMarkt 03.JPG'],
  shop: 4.15, open: true, bare: [3], top: 19.2, wall: '#d0c6ab', trim: '#d3c9ae', base: '#cdc5b0', sashes: 'sash#e6e4dd',
  lines: [{ edges: [4], at: part(S13, B13), rows: { 1: { bays: { 5: null } }, 2: { bays: { 5: null } }, 3: { bays: { 5: null } } } }, { edges: [3], at: part(L13, A13) }],
  rows: [
    { y: [4.15, 7.95], w: 1.1, lo: 4.55, hi: 7.15, frame: 0.12, sash: [2, 3], sill: false },
    { y: [7.95, 12.4], w: 1.08, lo: 9.1, hi: 11.05, frame: 0.12, head: 'slab', frieze: 0.28, out: 0.34, sash: [2, 3] },
    { y: [12.4, 16.1], w: 1.05, lo: 12.95, hi: 14.65, frame: 0.12, head: 'slab', frieze: 0.24, out: 0.32, sash: [2, 3] },
    { y: [16.1, 19.15], w: 1.02, lo: 16.38, hi: 17.7, frame: 0.05, sill: false, sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [3.9, 4.3], d: 0.2 }, { is: 'belt', y: [7.88, 8.28], d: 0.34 }, { is: 'belt', y: [15.88, 16.3], d: 0.24 },
    { is: 'piece', name: 'market13side', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'market13', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'market13ground', line: 1, at: -1, y: 0 },
  ],
};

/** number 14: white baroque front, gables, swung hoods and giant pilasters, a balcony of iron in the middle */
const L14 = 17.6, A14 = [1.5, 4.35, 7.15, 10.45, 13.25, 16.1];
const N14: FrontPlan = {
  house: 'r2266228', photos: ['commons:Wien, die Häuser Neuer Markt 14-16.jpg', 'commons:Wien 01 Neuer Markt a.jpg'],
  shop: 4.05, top: 18.4, wall: '#d8d7d2', trim: '#dcdbd6', base: '#cfcdc6', sashes: 'sash#3d3029',
  lines: [{ edges: [4, 3], at: part(L14, A14) }],
  rows: [
    { y: [4.05, 7.2], w: 1.15, lo: 4.45, hi: 6.45, frame: 0.1, head: 'gable', frieze: 0.34, rise: 0.5, out: 0.3, sill: false, face: 'joints', course: 0.42, len: 40, sash: [2, 3] },
    { y: [7.2, 11.2], w: 1.12, lo: 7.95, hi: 9.75, frame: 0.12, head: 'swung', frieze: 0.2, rise: 0.5, out: 0.32, carved: true, bays: { 2: { lo: 7.4 }, 3: { lo: 7.4 } } },
    { y: [11.2, 13.75], w: 1.1, lo: 11.5, hi: 13.2, frame: 0.1 },
    { y: [13.75, 18.35], w: 1.08, lo: 15.1, hi: 16.65, frame: 0.1 },
  ],
  members: [
    { is: 'belt', y: [3.85, 4.2], d: 0.2 }, { is: 'belt', y: [6.95, 7.2], d: 0.16 },
    { is: 'balcony', over: [1.55, 3.45], y: 7.35, d: 1.05, rail: 'scroll' },
    { is: 'pilaster', at: [...metres(part(L14, A14), L14, [0.36, 17.25]), 0.5, 1.5, 2.5, 3.5, 4.5], w: 0.52, y: [7.75, 13.55], d: 0.12, order: 'ionic' },
    { is: 'belt', y: [13.55, 13.95], d: 0.16 }, { is: 'cornice', y: [14.1, 14.72], d: 0.42, under: 'teeth' },
    { is: 'cornice', y: [17.6, 18.4], d: 0.85, under: 'none', roof: 'metal#a9aaa6' },
    { is: 'flag', at: [2.5], y: 5.1, flag: { m: ['#b8363a', '#dedbd4', '#b8363a'], across: true, pole: 2.3, rise: 35, w: 1.7, h: 1.05 } },
    { is: 'piece', name: 'market14', at: -1, y: 0 },
  ],
};

/** number 15: the jeweller Köchert; brown stone and pale plaster, carved hoods, shutters under the eaves */
const L15 = 12.6, A15 = [1.72, 4.85, 8.1, 10.88];
const N15: FrontPlan = {
  house: 'w170277877', photos: ['commons:Wien, die Häuser Neuer Markt 14-16.jpg', 'commons:Wien 01 Neuer Markt a.jpg'],
  shop: 3.95, open: true, bare: [0], top: 17.95, wall: '#d8d5ce', trim: '#8c7c6c', base: '#c9c4b9', sashes: 'sash#e4e2da',
  lines: [{ edges: [0], at: part(L15, A15) }],
  rows: [
    { y: [3.95, 7.1], w: 1.2, lo: 4.5, hi: 6.27, frame: 0.12, sash: [2, 3], sill: false },
    { y: [7.1, 10.9], w: 1.08, lo: 8.05, hi: 9.87, frame: 0.16, head: 'gable', frieze: 0.12, rise: 0.62, out: 0.3, carved: true, sash: [2, 3], sill: false },
    { y: [10.9, 14.45], w: 1.06, lo: 11.5, hi: 12.83, frame: 0.16, head: 'swung', frieze: 0.24, rise: 0.36, out: 0.34, carved: true, sash: [2, 2], sill: false },
    { y: [14.45, 17.9], w: 0.95, lo: 15.02, hi: 16.22, frame: 0.05, sill: false, sash: [2, 3], wall: '#8c7c6c' },
  ],
  members: [
    { is: 'wall', over: [-1, 4], y: [7.1, 8.0], d: 0.02, back: 0 },
    { is: 'belt', y: [6.68, 7.12], d: 0.26 }, { is: 'belt', y: [14.4, 14.95], d: 0.24 },
    { is: 'quoins', at: [-1, 4], y: [7.2, 14.4], w: 0.95, h: 0.9, d: 0.06 },
    { is: 'cornice', y: [16.75, 17.8], d: 0.8, under: 'none', roof: 'metal#2c3036' },
    { is: 'awning', at: [0, 1, 2, 3], w: 2.0, y: 3.12, z: 0.04, awning: { m: '#dcdad3', d: 0.95, drop: 0.4, valance: 0.26, s: 'A. E. KÖCHERT', ink: '#4a4a48', cheeks: true } },
    { is: 'flag', at: [1.5], y: 5.9, z: 0.1, flag: { m: ['#232c52'], pole: 2.9, rise: 38, w: 1.7, h: 2.1, inner: 0.9, s: 'A.E.KÖCHERT', ink: 'metal#c9a24a', way: 'up', size: 0.2 } },
    { is: 'piece', name: 'market15', at: -1, y: 0 }, { is: 'piece', name: 'market15ground', at: -1, y: 0 },
  ],
};

/** number 16: plain white front with dark windows, slabs over the first storey, a gable in the middle; the confectioner Oberlaa */
const L16 = 14.3, A16 = [2.0, 4.45, 7.15, 9.85, 12.3];
const N16: FrontPlan = {
  house: 'w170277878', photos: ['commons:Wien, die Häuser Neuer Markt 14-16.jpg', 'commons:Wien 01 Neuer Markt a.jpg'],
  shop: 4.0, open: true, bare: [0, 1], top: 17.6, wall: '#d9d8d3', trim: '#dddcd7', base: '#d5d4ce', sashes: 'sash#2b2d30',
  lines: [{ edges: [0, 1], at: part(L16, A16) }],
  rows: [
    { y: [4.0, 6.95], w: 1.0, lo: 4.45, hi: 6.2, frame: 0.05, sill: false, face: 'joints', course: 0.5, len: 40, sash: [2, 3] },
    { y: [6.95, 10.7], w: 0.98, lo: 8.1, hi: 9.5, frame: 0.1, head: 'slab', frieze: 0.42, out: 0.24, carved: true, sash: [2, 3], bays: { 2: { head: 'gable', rise: 0.45 } } },
    { y: [10.7, 13.8], w: 0.98, lo: 11.45, hi: 12.85, frame: 0.07, sash: [2, 3] },
    { y: [13.8, 17.5], w: 0.98, lo: 14.7, hi: 16.05, frame: 0.07, sash: [2, 3] },
  ],
  members: [
    { is: 'belt', y: [3.95, 4.2], d: 0.16 }, { is: 'belt', y: [6.8, 7.15], d: 0.2 },
    { is: 'wall', over: metres(part(L16, A16), L16, [0, 0.55]) as [number, number], y: [7.15, 16.6], d: 0.05 }, { is: 'wall', over: metres(part(L16, A16), L16, [13.75, 14.3]) as [number, number], y: [7.15, 16.6], d: 0.05 },
    { is: 'cornice', y: [16.75, 17.6], d: 0.7, under: 'blocks', step: 0.62, roof: 'metal#3a4046' },
    { is: 'piece', name: 'market16roof', at: -1, y: 0 }, { is: 'piece', name: 'market16ground', at: -1, y: 0 },
  ],
};

// ---------------------------------------------------------------- north side

/** number 17, Herrnhuterhaus: cream and white, a swung gable full of garlands, a round corner to Seilergasse, a glass hall before the lower storeys */
const L17 = 20.7, A17 = [1.7, 5.0, 8.6, 12.1, 15.65, 19.0], ROUND17 = [1.13, 1.61, 1.33, 1.3, 1.5, 1.37, 1.49, 1.06, 1.9];
const single17 = { 0: { w: 0.95, parts: 1, head: 'none' }, 5: { w: 0.95, parts: 1, head: 'none' } } as const;
const N17: FrontPlan = {
  house: 'r2480064', photos: ['commons:Pension Neuer Markt.jpg', 'commons:Neuer Markt, Wien (54520578367).jpg', 'commons:Wien 01 Neuer Markt a.jpg'],
  shop: 8.55, open: true, bare: range(16, 5), top: 26.5, wall: '#ddd3b8', trim: '#deddd8', rough: '#deddd8', sashes: 'sash#e4e2dc',
  lines: [
    ...ROUND17.map((_, i) => ({ edges: [5 + i], at: i % 2 ? [] : [0.5], rows: i === 6 ? { 0: { at: [] } } : undefined })),
    { edges: range(7, 14), at: part(L17, A17) },
  ],
  rows: [
    { y: [8.55, 12.95], w: 1.65, lo: 8.75, hi: 11.4, frame: 0.24, head: 'key', sill: false, sash: [3, 0], bays: { 0: { w: 0.95, lo: 9.43, sash: [2, 0] }, 5: { w: 0.95, lo: 9.43, sash: [2, 0] } } },
    { y: [12.95, 16.6], w: 1.65, lo: 13.3, hi: 15.15, frame: 0.2, sash: [3, 0], bays: { 0: { w: 0.95, sash: [2, 0] }, 5: { w: 0.95, sash: [2, 0] } } },
    { y: [16.6, 20.0], w: 1.65, lo: 16.85, hi: 18.6, frame: 0.22, head: 'key', sash: [3, 0], bays: { 0: { w: 0.95, sash: [2, 0] }, 5: { w: 0.95, sash: [2, 0] } } },
    { y: [20.0, 24.1], w: 2.1, parts: 2, post: 0.42, lo: 20.42, hi: 22.3, frame: 0.18, sill: false, bays: single17 },
  ],
  members: [
    { is: 'belt', y: [8.45, 8.75], d: 0.12, line: 9 },
    { is: 'belt', y: [19.95, 20.35], d: 0.26, m: 'wall' },
    { is: 'cornice', y: [23.42, 24.12], d: 0.62, under: 'teeth', roof: 'metal#8a8f90' },
    { is: 'belt', y: [12.05, 12.35], d: 0.95, line: [3, 4, 5, 6, 7], m: '#8f8c84' },
    { is: 'belt', y: [26.02, 26.22], d: 0.16, line: range(9) },
    ...ROUND17.map((_, i) => ({ is: 'piece', name: `market17r${i}`, line: i, at: -1, y: 0 }) as const),
    { is: 'piece', name: 'market17', line: 9, at: -1, y: 0 }, { is: 'piece', name: 'market17ground', line: 9, at: -1, y: 0 },
  ],
};
// the round corner has narrow windows, low ones over the eaves; behind the gable stands the foot of the roof
N17.rows = [
  ...N17.rows.map((r) => ({ ...r, lines: [9] })), { y: [24.1, 26.5], lines: [9], at: [], wall: '#6b6967' },
  ...N17.rows.map((r) => ({ ...r, bays: undefined, lines: range(9), w: 0.86, parts: 1, sash: [2, 0] as [number, number], lo: r.lo === 8.75 ? 9.43 : r.lo, frame: 0.16 })), { y: [24.1, 26.1], lines: range(9), w: 0.95, lo: 24.75, hi: 25.35, frame: 0.05, sill: false, sash: [2, 1] },
];
N17.lines[6].rows = { 5: { at: [] } };

export const fronts: FrontPlan[] = [N13, N14, N15, N16, N17];

export const pieces: Pieces = {
  market13: (p) => own.market13(p, L13, A13), market13side: (p) => own.side13(p, S13, B13), market13ground: own.ground13,
  market14: own.market14, market15: own.market15, market15ground: own.ground15,
  ...Object.fromEntries(ROUND17.map((l, i): [string, Pieces[string]] => [`market17r${i}`, (p) => own.round17(p, l, i)])), market17: own.market17, market17ground: own.ground17,
  market16roof: own.roof16, market16ground: (p) => own.ground16(p, L16, 13.8),
};

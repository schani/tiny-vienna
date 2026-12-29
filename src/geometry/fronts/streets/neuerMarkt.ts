import { spot, type FrontPlan, type Pieces } from '../plan';
import * as own from './neuerMarktPieces';

/** The houses on Neuer Markt, read off photographs storey by storey; see ../README.md. */

const range = (n: number, from = 0): number[] => Array.from({ length: n }, (_, i) => i + from);
/** metres along a front of length `l` as places 0 to 1, and as axes */
const part = (l: number, xs: number[]): number[] => xs.map((x) => x / l);
const metres = (at: number[], l: number, xs: number[]): number[] => xs.map((x) => spot(at, x / l));

// ---------------------------------------------------------------- west side, from Kapuzinerkirche to Kupferschmiedgasse

/** number 9: seven even axes, slabs over the windows, a garden with a steel pergola on the flat roof */
const L9 = 22.2, A9 = [2.34, 5.28, 8.34, 11.4, 14.3, 17.3, 20.3];
const N9: FrontPlan = {
  house: 'w170277882', photos: ['commons:Wien-NeuerMarkt 01.JPG', 'commons:Neuer Markt, Wien (54520578367).jpg'],
  shop: 4.0, top: 25.0, wall: '#d1c9b8', trim: '#d5cebf', base: '#c6beae', sashes: 'sash#e2dfd6',
  lines: [{ edges: [12], at: part(L9, A9) }],
  rows: [
    { y: [4.0, 8.35], w: 1.02, lo: 4.7, hi: 6.7, frame: 0.12, head: 'slab', frieze: 0.42, out: 0.3, sash: [2, 3] },
    { y: [8.35, 12.45], w: 1.05, lo: 9.05, hi: 11.3, frame: 0.14, apron: 'panel', sash: [2, 3] },
    { y: [12.45, 17.0], w: 1.05, lo: 13.7, hi: 15.6, frame: 0.14, head: 'slab', frieze: 0.42, out: 0.32, sash: [2, 3] },
    { y: [17.0, 21.7], w: 1.03, lo: 17.8, hi: 19.7, frame: 0.12, sash: [2, 3] },
    { y: [21.7, 25.0], w: 1.0, lo: 21.95, hi: 23.2, frame: 0.1, sill: false, sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [3.9, 4.3], d: 0.2 }, { is: 'belt', y: [8.2, 8.5], d: 0.14 }, { is: 'belt', y: [12.0, 12.45], d: 0.24 }, { is: 'belt', y: [13.3, 13.48], d: 0.1 }, { is: 'belt', y: [21.45, 21.85], d: 0.24 },
    { is: 'quoins', at: [-1, 7], y: [4.4, 23.4], w: 0.62, h: 0.46, d: 0.04 },
    { is: 'piece', name: 'market9', at: -1, y: 0 },
  ],
};

/** number 10-11: arches over the shop, oriel with loggia, copper bell and a bronze messenger, a steep gable of stucco */
const L10 = 12.42;
const N10: FrontPlan = {
  house: 'w170277880', photos: ['commons:Wien-NeuerMarkt 01.JPG', 'commons:Neuer Markt, Wien (54520578367).jpg'],
  shop: 4.7, open: true, bare: [8], top: 25.05, wall: '#d0cabf', trim: '#d6d1c7', base: '#c4bba8', sashes: 'sash#22352f',
  lines: [{ edges: [8], at: part(L10, [2.12, 10.07]) }],
  rows: [
    { y: [4.7, 8.72], at: part(L10, [1.5, 4.55, 7.5, 10.55]), w: 2.08, lo: 5.15, hi: 7.8, arch: true, frame: 0.14, sill: false, wall: '#c4bba8', trim: '#c9c1af', bays: { 0: { w: 1.2 } } },
    { y: [8.72, 12.7], w: 1.8, parts: 2, post: 0.3, lo: 9.78, hi: 11.7, arch: true, frame: 0.12, sill: false, face: 'joints', course: 0.62, len: 40, bays: { 1: { w: 2.04 } } },
    { y: [12.7, 16.2], w: 1.9, parts: 2, post: 0.26, lo: 13.62, hi: 15.7, frame: 0.12, bays: { 1: { w: 2.1 } } },
    { y: [16.2, 20.05], w: 1.9, parts: 2, post: 0.26, lo: 17.35, hi: 19.1, frame: 0.12, sill: false, bays: { 1: { w: 2.1 } } },
    { y: [20.05, 25.05], at: part(L10, [2.25, 4.7, 7.4, 10.07]), w: 1.74, parts: 2, post: 0.28, lo: 21.1, hi: 22.95, arch: true, frame: 0.13, bays: { 1: { w: 0.92, parts: 1 }, 2: { w: 0.92, parts: 1 } } },
  ],
  members: [
    { is: 'belt', y: [8.55, 8.88], d: 0.2 }, { is: 'belt', y: [12.52, 12.92], d: 0.2, teeth: true }, { is: 'belt', y: [19.92, 20.26], d: 0.24 }, { is: 'belt', y: [20.8, 20.98], d: 0.12 },
    { is: 'piece', name: 'market10', at: -1, y: 0 }, { is: 'piece', name: 'market10roof', at: -1, y: 0 }, { is: 'piece', name: 'market10ground', at: -1, y: 0 },
  ],
};

/** number 12: white with a hint of green, cut stones, masks under the hoods, a round corner with a dark dome; its long side stands on Plankengasse */
const L12 = 9.33, P12 = 20.87, A12 = [2.0, 4.4, 6.8], B12 = [4.9, 9.85, 14.8, 18.6];
const hoods12 = (long: boolean, head: 'gable' | 'swung') => Object.fromEntries((long ? B12 : A12).map((_, i) => [i, i === 3 ? { w: 1.05, parts: 1, head: 'none' as const } : head === 'swung' ? {} : { head: i === 1 ? 'segment' as const : 'gable' as const }]));
const rows12 = (line: 0 | 2): FrontPlan['rows'] => {
  const long = line === 2, o = { lines: [line], ...(long ? { w: 2.6, parts: 2, post: 0.42 } : { w: 1.08 }) }, single = long ? { 3: { w: 1.05, parts: 1 } } : undefined;
  return [
    long ? { y: [4.7, 8.25], lines: [2], at: part(P12, [2.05, ...B12]), w: 1.6, lo: 5.0, hi: 7.5, frame: 0.12, face: 'joints', course: 0.5, len: 1.4, bays: { 0: { w: 1.2 } } } : { y: [4.7, 8.25], lines: [0], w: 1.45, lo: 5.0, hi: 7.5, frame: 0.1, sash: [2, 0], bays: { 1: { w: 1.75 } } },
    { ...o, y: [8.25, 12.1], lo: 9.3, hi: 11.0, frame: 0.13, sill: false, sash: long ? undefined : [4, 6], bays: single },
    { ...o, y: [12.1, 17.1], lo: 13.3, hi: 15.45, frame: 0.15, frieze: 0.24, rise: 0.62, out: 0.36, bays: hoods12(long, 'gable') },
    { ...o, y: [17.1, 21.4], lo: 17.5, hi: 19.45, frame: 0.14, head: 'swung', frieze: 0.26, rise: 0.46, out: 0.34, bays: hoods12(long, 'swung') },
    { ...o, y: [21.4, 26.0], lo: 21.72, hi: 23.35, frame: 0.12, sill: false, bays: single },
  ];
};
const N12: FrontPlan = {
  house: 'w139378837', photos: ['commons:Wien-NeuerMarkt 03.JPG', 'commons:Wien-NeuerMarkt 01.JPG', 'commons:Neuer Markt, Wien (54520578367).jpg'],
  shop: 4.7, open: true, bare: [1, 0], top: 26.0, clear: 27.55, wall: '#cfd4cd', trim: '#d4d8d2', base: '#c6cbc4', sashes: 'sash#e4e4de',
  // behind the round corner the flat walls stand back
  lines: [
    { edges: [1], at: part(L12, A12), out: [[spot(part(L12, A12), 7.56 / L12), 3, -1.5]] },
    { edges: [0], at: [], out: [[-1, 1, -1.5]] },
    { edges: [10], at: part(P12, B12), out: [[-1, spot(part(P12, B12), 1.12 / P12), -1.5]] },
  ],
  rows: [...rows12(0), ...rows12(2), { y: [4.7, 26.0], lines: [1], at: [] }],
  members: [
    { is: 'belt', y: [8.02, 8.4], d: 0.2, line: [0, 2] }, { is: 'belt', y: [8.9, 9.06], d: 0.12, line: [0, 2] }, { is: 'belt', y: [11.9, 12.34], d: 0.26, line: [0, 2] }, { is: 'belt', y: [12.82, 12.98], d: 0.12, line: [0, 2] }, { is: 'belt', y: [21.18, 21.68], d: 0.26, line: [0, 2] },
    { is: 'piece', name: 'market12', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'market12side', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'market12tower', line: 1, at: -1, y: 0 },
    { is: 'piece', name: 'market12roof', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'market12ground', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'market12groundside', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'market12groundcorner', line: 1, at: -1, y: 0 },
  ],
};

/** number 13, Kupferschmiedhaus: plain yellowish plaster, slabs on consoles over the windows, garlands over the first storey */
const [S13, L13] = [21.8, 16.3], A13 = [2.2, 5.3, 8.25, 11.4, 14.7], B13 = range(7).map((i) => 2.17 + i * 2.88);
const N13: FrontPlan = {
  house: 'w109567395', photos: ['commons:Wien 01 Neuer Markt a.jpg', 'commons:Neuer Markt, Wien (54520578367).jpg', 'commons:Wien-NeuerMarkt 03.JPG'],
  shop: 4.15, open: true, bare: [3, 4], top: 19.2, wall: '#d0c6ab', trim: '#d3c9ae', base: '#cdc5b0', sashes: 'sash#e6e4dd',
  lines: [{ edges: [4], at: part(S13, B13), rows: { 1: { bays: { 5: null } }, 2: { bays: { 5: null } }, 3: { bays: { 5: null } } } }, { edges: [3], at: part(L13, A13) }],
  rows: [
    { y: [4.15, 7.95], w: 1.1, lo: 4.55, hi: 7.15, frame: 0.12, sash: [2, 3], sill: false },
    { y: [7.95, 12.4], w: 1.08, lo: 9.1, hi: 11.05, frame: 0.12, head: 'slab', frieze: 0.28, out: 0.34, sash: [2, 3] },
    { y: [12.4, 16.1], w: 1.05, lo: 12.95, hi: 14.65, frame: 0.12, head: 'slab', frieze: 0.24, out: 0.32, sash: [2, 3] },
    { y: [16.1, 19.15], w: 1.02, lo: 16.38, hi: 17.7, frame: 0.05, sill: false, sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [3.9, 4.3], d: 0.2 }, { is: 'belt', y: [7.88, 8.28], d: 0.34 }, { is: 'belt', y: [15.88, 16.3], d: 0.24 },
    { is: 'piece', name: 'market13side', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'market13groundside', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'market13', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'market13ground', line: 1, at: -1, y: 0 },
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

// ---------------------------------------------------------------- east side

/** number 6, Kärntner Straße 24: cream stucco, giant pilasters with heads, two balconies over each other, glass two storeys high between piers */
const L6 = 20.6, S6 = 23.36, A6 = [2.55, 5.35, 7.2, 10.1, 12.0, 14.65, 18.1], B6 = [3.1, 6.95, 8.95, 14.0, 16.0, 20.0], K6 = 21.2, C6 = [3.3, 7.35, 9.25, 11.95, 13.85, 17.9];
const N6: FrontPlan = {
  house: 'r1541549', photos: ['commons:Miethaus Neuer Markt 6, Vienna.jpg', "commons:Marco d'Aviano gasse.jpg", "commons:Wien 01 Marco-d'Aviano-Gasse a.jpg"],
  shop: 8.2, open: true, bare: [2, 1, 0], top: 25.5, wall: '#d9d4c4', trim: '#dedac9', rough: '#d6d1be', base: '#d6d1c0', sashes: 'sash#dfe0dc',
  lines: [{ edges: [2], at: part(L6, A6) }, { edges: [1], at: part(S6, B6) }, { edges: [0], at: part(K6, C6) }],
  rows: [
    { y: [8.2, 12.6], w: 1.14, lo: 8.85, hi: 11.5, frame: 0.14, sill: false, face: 'rough', course: 0.42, len: 60, deep: 0.045, sash: [2, 0] },
    { y: [12.6, 16.9], w: 1.06, lo: 13.35, hi: 15.3, frame: 0.14, sash: [2, 0] },
    { y: [16.9, 20.75], w: 1.06, lo: 17.1, hi: 18.9, frame: 0.14, sill: false, sash: [2, 0] },
    { y: [20.75, 25.5], w: 1.0, lo: 21.05, hi: 22.45, frame: 0.12, sill: false, sash: [2, 0] },
  ],
  members: [
    { is: 'belt', y: [16.62, 16.92], d: 0.12 }, { is: 'belt', y: [20.6, 21.0], d: 0.24 }, { is: 'belt', y: [23.05, 23.25], d: 0.1 },
    { is: 'quoins', line: 0, at: [7], y: [13, 20.6], w: 0.34, h: 0.42, d: 0.08 }, { is: 'quoins', line: 1, at: [-1], y: [13, 20.6], w: 0.34, h: 0.42, d: 0.08 },
    { is: 'cornice', y: [23.9, 25.5], d: 1.0, under: 'corbels', step: 0.86 },
    { is: 'piece', name: 'market6', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'market6side', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'market6ground', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'market6groundside', line: 1, at: -1, y: 0 },
    // Kärntner Straße: ground floor and balcony after a photograph, the storeys over it, which no photograph shows, in the manner of the other two sides
    { is: 'piece', name: 'market6street', line: 2, at: -1, y: 0 },
  ],
};

// ---------------------------------------------------------------- south side, from Marco-d'Aviano-Gasse to Tegetthoffstraße

/** number 8: half columns over an iron balcony, an oriel in the middle, a stepped gable; bronze shop fronts on the first floor */
const L8 = 16.5, A8 = [1.75, 4.4, 12.25, 14.8];
const N8: FrontPlan = {
  house: 'w108563154', photos: ['commons:Neuer Markt 8.jpg', 'commons:Haus-Neuer Markt 8 und 8a-01.jpg'],
  shop: 8.95, open: true, bare: [1, 0], top: 26.4, wall: '#cfcabe', trim: '#d3cfc4', base: '#c9c4b7', sashes: 'sash#33261f',
  lines: [{ edges: [1, 0], at: part(L8, A8) }],
  rows: [
    { y: [8.95, 13.1], at: part(L8, [1.75, 4.88, 6.88, 9.97, 12.05, 14.8]), w: 1.72, lo: 9.35, hi: 11.75, frame: 0, sill: false, sash: [1, 1], face: 'joints', course: 0.52, len: 1.3, bays: { 0: { w: 1.25, frame: 0.14, hi: 11.5 }, 5: { w: 1.25, frame: 0.14, hi: 11.5 } } },
    { y: [13.1, 17.75], w: 1.05, lo: 13.45, hi: 16.1, frame: 0.14, head: 'gable', frieze: 0.2, rise: 0.42, out: 0.34, sill: false },
    { y: [17.75, 21.4], w: 1.05, lo: 18.3, hi: 20.5, frame: 0.14, sill: false },
    { y: [21.4, 26.4], at: part(L8, [1.75, 4.4, 6.75, 9.95, 12.25, 14.8]), w: 1.05, lo: 22.62, hi: 24.6, arch: true, frame: 0.18, head: 'key', sill: false },
  ],
  members: [
    { is: 'belt', y: [20.98, 21.3], d: 0.12 }, { is: 'cornice', y: [21.5, 22.4], d: 0.66, under: 'none' }, { is: 'cornice', y: [25.28, 26.4], d: 0.72, under: 'teeth' },
    { is: 'piece', name: 'market8', at: -1, y: 0 }, { is: 'piece', name: 'market8gable', at: -1, y: 0 }, { is: 'piece', name: 'market8ground', at: -1, y: 0 },
  ],
};

/** number 8a: concrete grid with bronze window boxes */
const T8A = 9.9, B8A = [1.05, 3.0, 4.95, 6.9, 8.85];
const L8A = 20.7, A8A = [1.56, 3.86, 6.66, 8.86, 11.66, 13.86, 16.66, 18.9];
const N8A: FrontPlan = {
  house: 'w108563163', photos: ['commons:Neuer Markt 8.jpg', 'commons:Haus-Neuer Markt 8 und 8a-01.jpg', 'commons:Wien, Fiaker in der Tegetthoffstraße.JPG'],
  shop: 7.0, open: true, bare: [0, 7, 6, 5, 4], top: 26.4, wall: '#b9b8b3', trim: '#b9b8b3', base: '#b9b8b3', sashes: 'sash#3d2c25',
  lines: [
    { edges: [0], at: part(L8A, A8A) }, { edges: [7, 6], at: [], rows: { 0: null } }, { edges: [5], at: [0.5], rows: { 0: null, 1: { w: 0.7, sash: [1, 1] }, 2: { w: 0.7, sash: [1, 1] }, 3: { w: 0.7, sash: [1, 1] }, 4: { w: 0.7, sash: [1, 1] } } },
    { edges: [4], at: part(T8A, B8A), rows: { 0: { at: part(T8A, [1.83, 4.88, 7.93]), w: 2.2, sash: [2, 1] }, 1: { w: 1.83 }, 2: { w: 1.83 }, 3: { w: 1.83 }, 4: { w: 1.83 } } },
  ],
  rows: [
    { y: [7.0, 11.4], at: part(L8A, [2.7, 7.75, 12.75, 17.8]), w: 4.15, lo: 7.35, hi: 10.5, frame: 0, sill: false, sash: [4, 1] },
    ...([[11.4, 14.7, 11.9, 14.2], [14.7, 18.8, 15.8, 18.1], [18.8, 22.3, 19.5, 21.55], [22.3, 26.4, 23.1, 25.1]] as const).map(([a, b, lo, hi]) => ({ y: [a, b] as [number, number], w: 1.65, lo, hi, frame: 0, sill: false, sash: [3, 1] as [number, number] })),
  ],
  members: [{ is: 'piece', name: 'market8a', at: -1, y: 0 }, { is: 'piece', name: 'market8aground', at: -1, y: 0 },
    { is: 'piece', name: 'market8ablank', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'market8anarrow', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'market8abands', line: 3, at: -1, y: 0 }],
};

export const fronts: FrontPlan[] = [N6, N8, N8A, N9, N10, N12, N13, N14, N15, N16, N17];

export const pieces: Pieces = {
  market6: (p) => own.market6(p, L6, [1.2, 3.75, 8.5, 13.3, 15.95, 20.1], [18.1], [[5.35, 7.2], [10.1, 12.0]], [2.55, 14.65], [[0.1, L6 + 1.05]]),
  market6side: (p) => { own.market6(p, S6, [0.55, 5.8, 10.55, 13.0, 17.7, 22.9], [3.1, 20.0], [[6.95, 8.95], [14.0, 16.0]], [], [[-1.05, 6.3], [17.2, S6 - 0.05]]); own.niche6(p, 11.78); },
  market6ground: (p) => { own.ground6(p, L6, [{ x: 2.4, w: 1.4, lo: 0, hi: 7.7 }, { x: 6.05, w: 3.9, lo: 0, hi: 7.7 }, { x: 10.9, w: 3.8, lo: 0, hi: 7.7 }, { x: 14.6, w: 1.4, lo: 0, hi: 7.7 }, { x: 17.95, w: 3.3, lo: 0, hi: 7.7 }], ['frost', 'box', 'store', 'frost', 'store'], false); own.sign6(p, 17.95); },
  market6groundside: (p) => { own.ground6(p, S6, [{ x: 3.15, w: 3.7, lo: 0, hi: 7.7 }, { x: 8.2, w: 3.7, lo: 0, hi: 7.7 }, { x: 11.78, w: 1.3, lo: 0, hi: 7.7 }, { x: 15.35, w: 3.6, lo: 0, hi: 7.7 }, { x: 20.35, w: 3.9, lo: 0, hi: 7.7 }], ['store', 'box', 'frost', 'store', 'store'], true); own.sign6(p, 20.35); },
  market6street: (p) => {
    own.market6(p, K6, [0.55, 5.97, 10.6, 15.23, 20.65], [3.3, 17.9], [[7.35, 9.25], [11.95, 13.85]], [], [[0.75, K6 - 0.3]]);
    own.ground6(p, K6, [{ x: 3.3, w: 4.3, lo: 0, hi: 7.7 }, { x: 8.3, w: 3.6, lo: 0, hi: 7.7 }, { x: 12.9, w: 3.6, lo: 0, hi: 7.7 }, { x: 17.9, w: 4.3, lo: 0, hi: 7.7 }], ['frost', 'store', 'store', 'frost'], true); own.swan6(p, 3.3, 4.3, true); own.swan6(p, 17.9, 4.3, false);
  },
  market8: own.market8, market8gable: own.gable8, market8ground: own.ground8, market8a: own.market8a, market8aground: own.ground8a, market8ablank: (p) => own.blank8a(p, 12.1), market8anarrow: (p) => own.bands8a(p, 1.08, [0.54], true), market8abands: (p) => own.bands8a(p, T8A, B8A, false),
  market9: (p) => own.market9(p, L9, A9), market10: own.market10, market10roof: own.roof10, market10ground: own.ground10,
  market12: (p) => own.market12(p, L12, A12, 0.54, 0, 7.56, false), market12side: (p) => { own.market12(p, P12, B12, 1.3, 1.12, P12, true); own.side12n(p, B12.slice(0, 3)); }, market12tower: own.turret12,
  market12roof: own.roof12, market12ground: own.ground12, market12groundside: own.groundP12, market12groundcorner: own.groundCorner12,
  market13: (p) => own.market13(p, L13, A13), market13side: (p) => own.side13(p, S13, B13), market13ground: own.ground13, market13groundside: (p) => own.ground13side(p, S13),
  market14: own.market14, market15: own.market15, market15ground: own.ground15,
  ...Object.fromEntries(ROUND17.map((l, i): [string, Pieces[string]] => [`market17r${i}`, (p) => own.round17(p, l, i)])), market17: own.market17, market17ground: own.ground17,
  market16roof: own.roof16, market16ground: (p) => own.ground16(p, L16, 13.8),
};

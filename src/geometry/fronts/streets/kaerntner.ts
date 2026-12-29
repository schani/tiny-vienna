import { spot, type FrontPlan, type Pieces } from '../plan';
import * as own from './kaerntnerPieces';

/**
 * The houses on Kärntner Straße from Stock-im-Eisen-Platz to the opera, read off photographs storey by storey; see ../README.md.
 * Photographs are taken from the street: what stands out looks too high in them, and the heights here allow for that.
 */

/** axes at both sides of the piers, for pilasters beside windows */
const range = (n: number, from = 0): number[] => Array.from({ length: n }, (_, i) => i + from);
/** metres along a front of length `l` as axes, and as places 0 to 1 */
const metres = (at: number[], l: number, xs: number[]): number[] => xs.map((x) => spot(at, x / l));
const part = (l: number, xs: number[]): number[] => xs.map((x) => x / l);

// ---------------------------------------------------------------- east side, from Stock im Eisen down

/** number 5: women carry the bay in the middle, panels of red stucco, gilt capitals, lions and an eagle */
const AT5 = [0.133, 0.355, 0.5, 0.645, 0.867];
const ATTIC5 = range(7).map((i) => (6.45 + (i - 3) * 1.58) / 12.9);
const N5: FrontPlan = {
  house: 'w170277881', photos: ['commons:Wien, Haus Kärntner Straße 5.jpg', 'commons:Kaerntnerstrasse5-IMG 2579.JPG', 'commons:Kärntnerstraße 5-IMG 3378.JPG'],
  shop: 5.9, top: 25.1, wall: '#dedacf', trim: '#e2ded4', rough: '#b3a99d', sashes: 'sash#3c3536',
  lines: [{ edges: [4], at: AT5 }],
  rows: [
    { y: [5.9, 9.75], lo: 6.3, hi: 9.45, w: 1.42, at: [0.133, 0.5, 0.867], frame: 0.09, sill: false, face: 'joints', rough: '#9c9389', wall: '#b5aca0', course: 0.5, len: 1.1, bays: { 1: { w: 5.55, parts: 3, post: 0.14 } } },
    { y: [9.75, 15.0], lo: 11.36, hi: 13.95, w: 1.15, frame: 0.2, sill: false, bays: { 2: { lo: 10.62 } } },
    { y: [15.0, 20.0], lo: 16.05, hi: 18.35, w: 1.12, frame: 0.2, sill: false },
    { y: [20.0, 25.05], lo: 20.66, hi: 22.58, w: 0.92, at: ATTIC5, arch: true, frame: 0.17, sill: false, bays: { 1: null, 5: null } },
  ],
  members: [
    { is: 'belt', y: [5.75, 6.15], d: 0.22, m: '#cfc6b6' },
    { is: 'belt', y: [9.72, 10.05], d: 0.14 }, { is: 'belt', y: [10.05, 10.56], d: 0.36 },
    { is: 'belt', y: [14.62, 15.22], d: 0.16 }, { is: 'belt', y: [19.3, 19.8], d: 0.12 }, { is: 'belt', y: [20.12, 20.6], d: 0.3 },
    { is: 'cornice', y: [23.42, 24.1], d: 0.8, under: 'corbels', step: 0.83 },
    { is: 'piece', name: 'kaerntner5', at: -1, y: 0 },
  ],
};

/** number 7: sandstone, blocks round arches below, gables over arches above, pilasters over two storeys */
const N7: FrontPlan = {
  house: 'w185835802', photos: ['commons:Wien, Haus Kärntner Straße 7.jpg', 'commons:Wien, Haus Kärntner Straße 5.jpg'],
  shop: 6.0, top: 25.7, wall: '#b9b2a6', trim: '#c1baae', rough: '#bdb6ab', sashes: 'sash#4a4038', base: '#b8b1a6',
  lines: [{ edges: [1, 0], n: 5, pad: [1.775, 1.775] }],
  rows: [
    { y: [6.0, 10.0], w: 1.42, lo: 6.6, hi: 9.15, arch: true, frame: 0.3, head: 'key', sill: false, face: 'rough', course: 0.42, len: 0.95, deep: 0.09 },
    { y: [10.0, 16.1], w: 1.45, lo: 11.55, hi: 14.1, arch: true, frame: 0.26, head: 'gable', frieze: 0.42, rise: 0.62, out: 0.42 },
    { y: [16.1, 20.3], w: 1.35, lo: 16.55, hi: 19.1, frame: 0.24, head: 'slab', frieze: 0.18, out: 0.22 },
    { y: [20.3, 25.6], w: 1.2, lo: 21.25, hi: 23.0, frame: 0.22 },
  ],
  members: [
    { is: 'belt', y: [6.0, 6.42], d: 0.3 },
    { is: 'cornice', y: [9.95, 11.0], d: 0.62, step: 0.42 },
    { is: 'pilaster', at: [-0.76, 0.5, 1.5, 2.5, 3.5, 4.76], w: 0.78, y: [11.05, 12.75], d: 0.26, order: 'panel' },
    { is: 'pilaster', at: [-0.76, 0.5, 1.5, 2.5, 3.5, 4.76], w: 0.62, y: [12.75, 20.15], d: 0.18, order: 'corinthian' },
    { is: 'frieze', y: [16.12, 16.4], motif: 'waves' },
    { is: 'cornice', y: [20.25, 21.1], d: 0.5, under: 'teeth' },
    { is: 'wreath', at: [0, 1, 2, 3, 4].flatMap((k) => [k - 0.36, k + 0.36]), y: 24.1, w: 0.42, h: 0.42 },
    { is: 'cornice', y: [24.15, 25.7], d: 0.95, under: 'blocks', step: 0.82 },
    { is: 'piece', name: 'kaerntner7', at: -1, y: 0 },
  ],
};

/** number 3: plain yellow plaster, tall windows with green rails over the shops */
const N3: FrontPlan = {
  house: 'w108573903', photos: ['commons:Kaerntnerstrasse5-IMG 2579.JPG', 'commons:Wien, Haus Kärntner Straße 5.jpg'],
  shop: 6.8, top: 24.9, wall: '#dcd5c3', trim: '#e3decf', base: '#3a3e48', sashes: 'sash#e4e1d8',
  lines: [{ edges: [7, 8, 9], n: 11 }, { edges: [10], at: [0.5], rows: { 0: { w: 2.5, parts: 3, post: 0.1 }, 1: { w: 2.5, parts: 3, post: 0.1 }, 2: { w: 2.5, parts: 3, post: 0.1 }, 3: { w: 2.5, parts: 3, post: 0.1 }, 4: { w: 2.5, parts: 3, post: 0.1 } } }, { edges: [0], n: 8 }],
  rows: [
    { y: [6.8, 10.9], lo: 7.35, hi: 10.0, w: 1.4, frame: 0.1, sill: false },
    { y: [10.9, 14.3], lo: 11.65, hi: 13.65, w: 1.35, frame: 0.1 },
    { y: [14.3, 17.75], lo: 15.05, hi: 17.05, w: 1.35, frame: 0.1 },
    { y: [17.75, 21.2], lo: 18.5, hi: 20.5, w: 1.35, frame: 0.1 },
    { y: [21.2, 24.8], lo: 21.9, hi: 23.75, w: 1.35, frame: 0.1 },
  ],
  members: [
    { is: 'belt', y: [6.75, 7.0], d: 0.16, m: '#545863' },
    { is: 'cornice', y: [24.35, 24.9], d: 0.62, under: 'none' },
    ...[0, 1, 2].map((line) => ({ is: 'piece', name: `kaerntner3${'abc'[line]}`, line, at: -1, y: 0 }) as const),
  ],
};

/** number 9: white house on the corner of Weihburggasse, oriels in the side to Kärntner Straße, panes bent round the corner below */
const AT9 = [0.072, 0.25, 0.425, 0.5, 0.575, 0.75, 0.928];
const NARROW9 = { w: 1.15 };
const N9: FrontPlan = {
  house: 'r2498259', photos: ['commons:Kärntner Straße 9, Wien.JPG', 'commons:Kärntner Straße Wien 2022-08-08 01.jpg'],
  shop: 4.9, top: 24.6, wall: '#dcdad4', trim: '#e3e1db', base: '#26282b', sashes: 'sash#2c2e30',
  lines: [
    { edges: [16], at: AT9 },
    { edges: [15, 14], at: [0.5] },
    { edges: [13], n: 4, pad: [1.5, 1.35] },
  ],
  rows: [
    { y: [4.9, 7.95], lo: 5.1, hi: 7.7, w: 2.1, frame: 0, sill: false, sash: [2, 1], wall: '#c9c8c4', },
    { y: [7.95, 12.5], lo: 8.8, hi: 12.1, w: 1.75, frame: 0.05, sill: false, sash: [1, 1] },
    { y: [12.5, 16.6], lo: 13.2, hi: 15.75, w: 1.15, frame: 0.16, head: 'slab', frieze: 0.1, out: 0.2 },
    { y: [16.6, 21.0], lo: 17.2, hi: 19.55, w: 1.15, frame: 0.18, head: 'gable', frieze: 0.14, rise: 0.42, out: 0.26, apron: 'panel' },
    { y: [21.0, 24.4], lo: 21.45, hi: 23.05, w: 1.1, frame: 0.12, sill: false },
  ].map((r) => ({ ...r, lines: [2] })) as FrontPlan['rows'],
  members: [
    { is: 'belt', y: [7.9, 8.5], d: 0.26, line: [0, 2] },
    { is: 'belt', y: [12.4, 12.95], d: 0.3, line: [0, 2] },
    { is: 'belt', y: [16.3, 16.6], d: 0.1, line: [0, 2] },
    { is: 'belt', y: [20.85, 21.25], d: 0.22, line: [0, 2] },
    { is: 'cornice', y: [23.45, 24.6], d: 0.6, under: 'teeth', line: [0, 2] },
    { is: 'piece', name: 'kaerntner9', at: -1, y: 0 },
    { is: 'piece', name: 'kaerntner9corner', line: 1, at: -1, y: 0 },
  ],
};
// the side to Kärntner Straße has other windows in each storey; the corner is a piece, with nothing behind it
N9.rows.push(
  { y: [4.9, 24.4], lines: [1], w: 3.6, lo: 4.95, hi: 24.35, frame: 0, sill: false, sash: [1, 0] },
  { y: [4.9, 7.95], lines: [0], lo: 5.1, hi: 7.7, w: 2.6, frame: 0, sill: false, sash: [2, 1], wall: '#c9c8c4', at: part(22, [1.6, 5.2, 11, 16.8, 20.4]), bays: { 0: { w: 1.9 }, 2: { w: 5.2, sash: [3, 1] }, 4: { w: 1.9 } } },
  { y: [7.95, 12.5], lines: [0], lo: 8.8, hi: 12.1, w: 1.6, frame: 0.05, sill: false, sash: [1, 1], bays: { 1: null, 2: null, 3: { w: 4.5, sash: [3, 1] }, 4: null, 5: null } },
  { y: [12.5, 16.6], lines: [0], lo: 13.2, hi: 15.75, frame: 0.14, bays: { 0: { ...NARROW9, head: 'slab', out: 0.2 }, 1: null, 2: { w: 1.0, lo: 13.0 }, 3: { w: 1.2, lo: 13.0 }, 4: { w: 1.0, lo: 13.0 }, 5: null, 6: { ...NARROW9, head: 'slab', out: 0.2 } } },
  { y: [16.6, 21.0], lines: [0], lo: 17.2, hi: 19.55, w: 1.05, frame: 0.16, head: 'slab', frieze: 0.1, out: 0.2, bays: { 0: { ...NARROW9, head: 'gable', rise: 0.42, out: 0.26, apron: 'panel' }, 1: null, 5: null, 6: { ...NARROW9, head: 'gable', rise: 0.42, out: 0.26, apron: 'panel' } } },
  { y: [21.0, 24.4], lines: [0], lo: 21.45, hi: 23.05, w: 1.1, frame: 0.12, sill: false, bays: { 1: { w: 2.0, parts: 2, post: 0.14 }, 5: { w: 2.0, parts: 2, post: 0.14 } } },
);

/** number 11: panes over the whole width between giant pilasters, a round tower on the corner of Weihburggasse under a cone of slate */
const [L11a, L11b] = [28.4, 12.9];
const AT11a = part(L11a, [1.45, 5.7, 9.95, 14.2, 18.45, 22.7, 26.95]), AT11b = part(L11b, [1.74, 6.45, 11.16]);
const PIERS11a = metres(AT11a, L11a, [0.24, 3.02, 8.38, 11.52, 16.88, 20.02, 25.38, 27.9]), PIERS11b = metres(AT11b, L11b, [0.42, 3.54, 9.36, 12.55]);
const WIDE11 = (o: object) => ({ 1: o, 3: o, 5: o });
const N11: FrontPlan = {
  house: 'w108559406', photos: ['commons:Weihburggasse 2-IMG 1867a.jpg', 'commons:Haus-Weihburggasse 2-01.jpg', 'commons:Kärntner Straße Wien 2022-08-08 01.jpg'],
  shop: 4.2, top: 25.0, wall: '#d3cec5', trim: '#dad5cc', base: '#8f9294', sashes: 'sash#26282a',
  lines: [{ edges: [7, 6], at: AT11a }, { edges: [5, 4, 3, 2, 1, 0], at: [0.5], rows: { 1: null, 2: null, 3: null, 4: null } }, { edges: [15], at: AT11b }],
  rows: [
    { y: [4.2, 7.75], lo: 4.75, hi: 7.25, w: 2.3, frame: 0.06, sill: false, sash: [2, 1], bays: WIDE11({ w: 4.6, sash: [3, 1] }) },
    { y: [7.75, 12.7], lo: 8.6, hi: 11.65, w: 2.05, frame: 0.08, sill: false, sash: [2, 1], bays: WIDE11({ w: 4.25, sash: [3, 1] }) },
    { y: [12.7, 16.35], lo: 13.1, hi: 15.6, w: 2.0, frame: 0.08, sill: false, sash: [2, 1], bays: WIDE11({ w: 4.15, sash: [3, 1] }) },
    { y: [16.35, 20.1], lo: 16.7, hi: 19.1, w: 2.0, frame: 0.08, sill: false, sash: [2, 1], bays: WIDE11({ w: 4.15, sash: [3, 1] }) },
    { y: [20.1, 24.9], lo: 20.95, hi: 22.75, w: 2.0, parts: 2, post: 0.24, arch: true, frame: 0.12, sill: false, bays: WIDE11({ w: 3.3, parts: 3 }) },
  ],
  members: [
    { is: 'canopy', y: [3.95, 4.25], d: 1.0, m: 'metal#8f9496' },
    { is: 'belt', y: [7.4, 8.15], d: 0.34, m: '#c2beb6', line: [0, 2] },
    { is: 'pilaster', line: 0, at: PIERS11a.slice(1, 7), w: 0.6, y: [8.15, 12.25], d: 0.1, order: 'panel' },
    { is: 'pilaster', line: 2, at: PIERS11b.slice(1, 3), w: 0.6, y: [8.15, 12.25], d: 0.1, order: 'panel' },
    { is: 'belt', y: [12.3, 12.95], d: 0.3, line: [0, 2] },
    { is: 'pilaster', line: 0, at: PIERS11a, w: 0.52, y: [12.95, 19.75], d: 0.17, order: 'corinthian' },
    { is: 'pilaster', line: 2, at: PIERS11b, w: 0.52, y: [12.95, 19.75], d: 0.17, order: 'corinthian' },
    { is: 'cornice', y: [19.7, 20.65], d: 0.4, under: 'none', line: [0, 2] },
    { is: 'cornice', y: [23.65, 25.0], d: 0.78, step: 0.78, line: [0, 2] },
    { is: 'piece', name: 'kaerntner11a', at: -1, y: 0 },
    { is: 'piece', name: 'kaerntner11tower', line: 1, at: -1, y: 0 },
    { is: 'piece', name: 'kaerntner11b', line: 2, at: -1, y: 0 },
  ],
};

/** number 13-15: two houses in one, five axes each, a balcony before the third of each */
const AT13 = part(24.8, [...range(5).map((i) => 1.55 + i * 2.3), ...range(5).map((i) => 14.05 + i * 2.3)]);
const N13: FrontPlan = {
  house: 'r2468787', photos: ['commons:Weihburggasse 2-IMG 1867a.jpg', 'commons:Wien DSC 9735 (2620267395).jpg', 'commons:Kärntner Straße Wien 2022-08-08 01.jpg'],
  shop: 4.3, top: 25.6, wall: '#d5d0c5', trim: '#dbd7cd', rough: '#d7d2c8', sashes: 'sash#3a3633',
  lines: [{ edges: [29], at: AT13 }],
  rows: [
    { y: [4.3, 8.05], lo: 4.75, hi: 7.6, w: 1.95, frame: 0.05, sill: false, sash: [2, 1] },
    { y: [8.05, 12.4], lo: 9.05, hi: 11.35, w: 1.2, frame: 0.1, sill: false, face: 'bands', course: 0.36, deep: 0.05 },
    { y: [12.4, 16.4], lo: 13.25, hi: 15.3, w: 1.15, frame: 0.17, head: 'gable', frieze: 0.34, rise: 0.4, out: 0.36, carved: true, apron: 'balusters', face: 'joints', course: 0.43, len: 1.0, bays: { 2: { lo: 12.72, apron: undefined }, 7: { lo: 12.72, apron: undefined } } },
    { y: [16.4, 20.35], lo: 17.15, hi: 19.1, w: 1.12, frame: 0.17, head: 'slab', frieze: 0.24, out: 0.36, face: 'joints', course: 0.43, len: 1.0 },
    { y: [20.35, 25.5], lo: 20.95, hi: 22.75, w: 1.08, frame: 0.17, face: 'joints', course: 0.43, len: 1.0 },
  ],
  members: [
    { is: 'belt', y: [8.05, 8.75], d: 0.34 },
    { is: 'belt', y: [8.75, 8.98], d: 0.1 },
    { is: 'belt', y: [11.95, 12.45], d: 0.3 },
    { is: 'balcony', at: [2, 7], w: 2.7, y: 12.7, d: 1.1, rail: 'scroll', drop: 0.95, step: 1.8 },
    { is: 'cornice', y: [24.3, 25.6], d: 0.95, step: 0.47 },
    { is: 'frieze', y: [23.35, 24.1], motif: 'tendril' },
    { is: 'piece', name: 'kaerntner13', at: -1, y: 0 },
  ],
};

/** number 17, built for the china shop of Ernst Wahliss: fields of red between ochre, tiles in blue and white */
const N17: FrontPlan = {
  house: 'r2266227', photos: ['commons:Wien10Kärntnerstrasse32.JPG', 'commons:Kärntner Straße Wien 2022-08-08 02.jpg'],
  shop: 5.2, top: 25.9, wall: '#bda67c', trim: '#c6b086', rough: '#84504c', base: '#55524c', sashes: 'sash#8a4a34',
  lines: [{ edges: [0], n: 7, pad: [1.72, 1.72] }],
  rows: [
    { y: [5.2, 10.3], at: part(20.6, [2.9, 10.3, 17.7]), w: 4.6, lo: 5.6, hi: 9.35, frame: 0.12, sill: false, sash: [3, 1], sashes: 'sash#4d5254' },
    { y: [10.3, 16.05], lo: 11.75, hi: 14.05, w: 1.3, frame: 0, wall: '#84504c', sill: false },
    { y: [16.05, 21.2], lo: 16.7, hi: 18.97, w: 1.25, frame: 0, wall: '#84504c', sill: false },
    { y: [21.2, 25.8], lo: 21.65, hi: 23.2, w: 1.15, frame: 0.12, sill: false },
  ],
  members: [
    { is: 'belt', y: [10.2, 10.9], d: 0.3 },
    { is: 'belt', y: [16.05, 16.32], d: 0.14 },
    { is: 'belt', y: [21.02, 21.4], d: 0.26 },
    { is: 'cornice', y: [24.75, 25.9], d: 0.85, step: 0.62 },
    { is: 'piece', name: 'kaerntner17', at: -1, y: 0 },
  ],
};

export const fronts: FrontPlan[] = [N3, N5, N7, N9, N11, N13, N17];

export const pieces: Pieces = {
  kaerntner3a: (p) => own.rails3(p, 31.2, 11), kaerntner3b: (p) => own.rails3(p, 3.4, 1, 2.6), kaerntner3c: (p) => own.rails3(p, 22.9, 8),
  kaerntner5: own.house5, kaerntner7: own.house7,
  kaerntner9: own.house9, kaerntner9corner: own.corner9,
  kaerntner11a: (p, o) => own.house11(p, o, L11a, [1.45, 5.7, 9.95, 14.2, 18.45, 22.7, 26.95], [3.02, 8.38, 11.52, 16.88, 20.02, 25.38]),
  kaerntner11b: (p, o) => own.house11(p, o, L11b, [1.74, 6.45, 11.16], [3.54, 9.36]),
  kaerntner11tower: own.tower11,
  kaerntner13: own.house13, kaerntner17: own.house17,
};

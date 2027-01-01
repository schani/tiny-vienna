import { spot, type FrontMember, type FrontPlan, type Pieces } from '../plan';
import type { Sign } from '../signs';
import * as own from './kaerntnerPieces';
import * as east from './neuerMarktEast';

/**
 * The houses on Kärntner Straße from Stock-im-Eisen-Platz to the opera, read off photographs storey by storey; see ../README.md.
 * Photographs are taken from the street: what stands out looks too high in them, and the heights here allow for that.
 */

/** axes at both sides of the piers, for pilasters beside windows */
const range = (n: number, from = 0): number[] => Array.from({ length: n }, (_, i) => i + from);
/** metres along a front of length `l` as axes, and as places 0 to 1 */
const metres = (at: number[], l: number, xs: number[]): number[] => xs.map((x) => spot(at, x / l));
const part = (l: number, xs: number[]): number[] => xs.map((x) => x / l);
/** signs over the street: metres from the left end of the line whose windows stand at `xs`, middle of the board, how far the wall stands out, the board */
const signs = (xs: number[], l: number, line: number, list: Array<[number, number, number, Sign]>): FrontMember[] => list.map(([x, y, z, sign]) => ({ is: 'sign', line, at: spot(part(l, xs), x / l), y, z, sign }));

// ---------------------------------------------------------------- east side, from Stock im Eisen down

/** number 5: women carry the bay in the middle, panels of red stucco, gilt capitals, lions and an eagle */
const AT5 = [0.133, 0.355, 0.5, 0.645, 0.867];
const ATTIC5 = range(7).map((i) => (6.45 + (i - 3) * 1.58) / 12.9);
const N5: FrontPlan = {
  house: 'w170277881', photos: ['commons:Wien, Haus Kärntner Straße 5.jpg', 'commons:Kaerntnerstrasse5-IMG 2579.JPG', 'commons:Kärntnerstraße 5-IMG 3378.JPG'],
  shop: 5.9, open: true, bare: [4], top: 25.1, wall: '#dedacf', trim: '#e2ded4', rough: '#b3a99d', sashes: 'sash#3c3536',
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
    { is: 'piece', name: 'kaerntner5', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner5ground', at: -1, y: 0 },
  ],
};

/** number 7: sandstone, blocks round arches below, gables over arches above, pilasters over two storeys */
const N7: FrontPlan = {
  house: 'w185835802', photos: ['commons:Wien, Haus Kärntner Straße 7.jpg', 'commons:Wien, Haus Kärntner Straße 5.jpg'],
  shop: -1, open: true, top: 25.7, wall: '#b9b2a6', trim: '#c1baae', rough: '#bdb6ab', sashes: 'sash#4a4038', base: '#b8b1a6',
  lines: [{ edges: [1, 0], n: 5, pad: [1.775, 1.775] }],
  rows: [
    { y: [-1, -0.9], at: [] },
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
    { is: 'cornice', y: [20.25, 21.1], d: 0.5, under: 'teeth' },
    { is: 'wreath', at: [0, 1, 2, 3, 4].flatMap((k) => [k - 0.36, k + 0.36]), y: 24.1, w: 0.42, h: 0.42 },
    { is: 'cornice', y: [24.15, 25.7], d: 0.95, under: 'blocks', step: 0.82 },
    { is: 'piece', name: 'kaerntner7', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner7ground', at: -1, y: 0 },
  ],
};

/** number 3: plain yellow plaster, tall windows with green rails over the shops */
const N3: FrontPlan = {
  house: 'w108573903', photos: ['commons:Kaerntnerstrasse5-IMG 2579.JPG', 'commons:Wien, Haus Kärntner Straße 5.jpg'],
  shop: 4.2, top: 24.9, wall: '#dcd5c3', trim: '#e3decf', base: '#3a3e48', sashes: 'sash#e4e1d8',
  lines: [{ edges: [7, 8, 9], n: 11 }, { edges: [10], at: [0.5], rows: Object.fromEntries(range(6).map((i) => [i, { w: 2.5, parts: 3, post: 0.1 }])) }, { edges: [0], n: 8 }],
  rows: [
    { y: [4.2, 6.85], lo: 4.55, hi: 6.35, w: 2.2, frame: 0, sill: false, sash: [2, 0], sashes: 'sash#23262c', wall: '#454952' },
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
    { edges: [15, 14] },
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
  { y: [4.9, 4.92], lines: [1] },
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
  house: 'w108559406', atticTrim: [0, 1, 2], photos: ['commons:Weihburggasse 2-IMG 1867a.jpg', 'commons:Haus-Weihburggasse 2-01.jpg', 'commons:Kärntner Straße Wien 2022-08-08 01.jpg'],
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
  house: 'r2266227', photos: ['commons:Wien10Kärntnerstrasse32.JPG', 'commons:Wien Zentrum 2009 PD 20091006 002.JPG'],
  shop: 5.2, top: 25.9, wall: '#c2b896', trim: '#cbc2a4', rough: '#7d565a', base: '#55524c', sashes: 'sash#8a4a34',
  lines: [{ edges: [0], n: 7, pad: [1.72, 1.72] }],
  rows: [
    { y: [5.2, 10.3], at: part(20.6, [2.9, 10.3, 17.7]), w: 4.6, lo: 5.6, hi: 9.35, frame: 0.12, sill: false, sash: [3, 1], sashes: 'sash#4d5254' },
    { y: [10.3, 16.05], lo: 11.75, hi: 14.05, w: 1.3, frame: 0, wall: '#7d565a', sill: false },
    { y: [16.05, 21.2], lo: 16.7, hi: 18.97, w: 1.25, frame: 0, wall: '#7d565a', sill: false },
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

/** number 21-23: light stone of about 1960, dark slabs between the windows */
const N21: FrontPlan = {
  house: 'w108573371', photos: ['commons:Vienna Kärntner Straße (51194838970).jpg', 'commons:Kärntner Straße 2008.jpg', 'commons:Вена - panoramio (13).jpg'],
  shop: 4.3, top: 25.3, wall: '#c4c4bf', trim: '#b2b3b0', base: '#6d6f70', sashes: 'sash#8f9395',
  lines: [{ edges: [8], n: 6 }],
  rows: [
    { y: [4.3, 8.2], at: [0.5], w: 29.2, lo: 4.6, hi: 7.95, frame: 0, sill: false, sash: [18, 0], sashes: 'sash#a7a59c', wall: '#5d6062' },
    { y: [8.2, 11.6], w: 3.2, lo: 8.7, hi: 11.2, parts: 2, post: 0.2, frame: 0, sill: false, wall: '#54575b', sashes: 'sash#55595d' },
    { y: [11.6, 15.1], w: 3.2, lo: 12.45, hi: 14.6, parts: 2, post: 0.1, frame: 0 },
    { y: [15.1, 18.35], w: 3.2, lo: 15.7, hi: 17.85, parts: 2, post: 0.1, frame: 0 },
    { y: [18.35, 21.6], w: 3.2, lo: 18.95, hi: 21.1, parts: 2, post: 0.1, frame: 0 },
    { y: [21.6, 25.2], w: 3.2, lo: 22.2, hi: 24.35, parts: 2, post: 0.1, frame: 0 },
  ],
  members: [{ is: 'piece', name: 'kaerntner21', at: -1, y: 0 }],
};

/** number 25: ribbons of glass between panels, round the corner into Himmelpfortgasse */
const RIBBON = { w: 7.1, sash: [6, 0] as [number, number], frame: 0, sill: false };
const N25: FrontPlan = {
  house: 'w185127701', photos: ['commons:Vienna Kärntner Straße (51194838970).jpg', 'commons:Kärntner Straße 2008.jpg'],
  shop: 4.3, top: 24.7, wall: '#bcbbc0', trim: '#b4b3b8', base: '#74757a', sashes: 'sash#77797d',
  lines: [{ edges: [3], at: [0.53] }, { edges: [2], n: 5, pad: [2.9, 2.9], rows: Object.fromEntries(range(6).map((i) => [i, { w: 5.3, sash: [4, 0] }])) }],
  rows: [[5.4, 7.7], [8.85, 10.9], [12.1, 14.15], [15.35, 17.4], [18.6, 20.7], [21.45, 24.1]].map(([lo, hi], i, all) => ({ ...RIBBON, y: [i ? (all[i - 1][1] + lo) / 2 : 4.3, i < 5 ? (hi + all[i + 1][0]) / 2 : 24.65] as [number, number], lo, hi })),
  members: [{ is: 'piece', name: 'kaerntner25a', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner25b', line: 1, at: -1, y: 0 }],
};

/** numbers 27 to 33: an old house of offices on the corner, round it the stone front of Peek & Cloppenburg by David Chipperfield */
const N27: FrontPlan = {
  house: 'w35286118', atticTrim: [0, 1], photos: ['commons:Kärntnerstraße 27-IMG 1670a.jpg', 'commons:Weltstadthauswien1.jpg', 'commons:Kärntner Straße 29, Wien 2.JPG', 'commons:Wien, Kärntner Straße, Peek & Cloppenburg -- 2018 -- 3074.jpg'],
  shop: 4.4, top: 26.3, wall: '#d3cec4', trim: '#d5cec1', base: '#d3cec4', sashes: 'sash#3d3a36',
  lines: [{ edges: [17] }, { edges: [18] }, { edges: [19] }],
  // the walls are pieces: openings are a yard deep, and two houses share an edge
  rows: [{ y: [4.4, 4.42] }],
  members: ['side', '', 'south'].map((s, line) => ({ is: 'piece', name: `kaerntner27${s}`, line, at: -1, y: 0 }) as const),
};

/** number 35, house of the Order of Malta: joints and rough corners to Kärntner Straße, plain to Johannesgasse */
const N35: FrontPlan = {
  house: 'r2013463', photos: ['commons:Haus-Johannesgasse 2-01.jpg', 'commons:Wien Innere Stadt Johannesgasse 2 Malteser Ritterordens 876.jpg', 'commons:Kärntner Straße, Vienna.jpg', 'commons:Johannesgasse 2.jpg'],
  shop: 5.5, open: true, bare: [1, 2], top: 21.95, wall: '#d9d7d0', trim: '#dedcd6', rough: '#dcdad4', sashes: 'sash#8d918a',
  lines: [{ edges: [1], n: 16, pad: [3.2, 3.2], rows: { 0: { face: 'plain' }, 1: { face: 'plain' }, 2: { face: 'plain' }, 3: { face: 'plain' } } }, { edges: [2], n: 6, pad: [3.15, 3.15] }],
  rows: [
    { y: [5.5, 10.6], lo: 7.0, hi: 9.35, w: 1.2, frame: 0.17, head: 'gable', frieze: 0.12, rise: 0.36, out: 0.36, sash: [2, 3], face: 'joints', course: 0.4, len: 1.1 },
    { y: [10.6, 14.25], lo: 11.5, hi: 13.4, w: 1.2, frame: 0.16, head: 'slab', frieze: 0.1, out: 0.28, sash: [2, 3], face: 'joints', course: 0.4, len: 1.1 },
    { y: [14.25, 17.6], lo: 14.95, hi: 16.7, w: 1.18, frame: 0.16, head: 'slab', frieze: 0.04, out: 0.18, sash: [2, 3], face: 'joints', course: 0.4, len: 1.1 },
    { y: [17.6, 21.9], lo: 18.2, hi: 19.75, w: 1.15, frame: 0.15, sash: [2, 2], face: 'joints', course: 0.4, len: 1.1 },
  ],
  members: [
    { is: 'cornice', y: [5.3, 6.3], d: 0.5, under: 'none' },
    { is: 'quoins', at: [16], y: [6.35, 20.5], w: 1.75, h: 0.44, d: 0.09 }, { is: 'quoins', line: 1, at: [-1, 6], y: [6.35, 20.5], w: 1.7, h: 0.44, d: 0.09 },
    { is: 'cornice', y: [20.6, 21.95], d: 0.85, step: 1.0 },
    // signs over the street
    ...signs(range(6).map((i) => 3.15 + i * 3.08), 21.7, 1, [[0.85, 11.0, 0.1, { w: 2.1, h: 0.62, s: ['METRO', 'KINO KULTUR HAUS'], m: '#17181a', ink: 'glow#f1efe8', gap: 0.35 }], [7.9, 7.0, 0.1, { w: 1.05, h: 1.05, s: ['RIT', 'UAL', 'S'], m: '#4b4a49', ink: '#dfddd6', fill: 0.72, gap: 0.3 }]]),
    { is: 'piece', name: 'kaerntner35groundside', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner35ground', line: 1, at: -1, y: 0 },
  ],
};

/** number 37: baroque of about 1900 with two men under the balcony and three gables */
const AT37 = [0.125, 0.285, 0.5, 0.715, 0.875];
const N37: FrontPlan = {
  house: 'w149297018', photos: ['commons:Kärntner Str 37.jpg', 'commons:Haus-Kärntner Straße 37-01.jpg', 'commons:Kärntnerstraße 37-IMG 9375.JPG'],
  shop: 5.4, top: 27.0, wall: '#dedbd1', trim: '#e2dfd6', rough: '#dcd9cf', sashes: 'sash#6b5a4c',
  lines: [{ edges: [0], at: AT37 }],
  rows: [
    { y: [5.4, 9.75], at: [0.105, 0.29, 0.5, 0.71, 0.895], w: 2.35, lo: 5.95, hi: 8.05, frame: 0.16, sill: false, sash: [1, 0], sashes: 'sash#3a3634', bays: { 0: { w: 1.3, arch: true, sash: [2, 0] }, 4: { w: 1.3, arch: true, sash: [2, 0] } } },
    { y: [9.75, 13.3], w: 1.3, lo: 10.25, hi: 12.35, frame: 0.1, face: 'bands', course: 0.62, deep: 0.04, bays: { 2: { w: 3.0, parts: 2, post: 0.5 } } },
    { y: [13.3, 17.45], w: 1.3, lo: 14.35, hi: 16.45, frame: 0.12, face: 'bands', course: 0.62, deep: 0.04, bays: { 2: { w: 2.95, parts: 2, post: 0.45, lo: 13.45 } } },
    { y: [17.45, 21.3], w: 1.28, lo: 18.3, hi: 20.35, frame: 0.12, face: 'bands', course: 0.62, deep: 0.04, bays: { 2: { w: 2.9, parts: 2, post: 0.45 } } },
    { y: [21.3, 26.95], w: 1.22, lo: 22.1, hi: 23.85, frame: 0.12, face: 'bands', course: 0.62, deep: 0.04, bays: { 2: { w: 2.65, parts: 2, post: 0.45, arch: true, sill: false } } },
  ],
  members: [
    { is: 'belt', y: [9.55, 9.9], d: 0.24 }, { is: 'belt', y: [12.75, 13.2], d: 0.26, teeth: true }, { is: 'belt', y: [21.45, 21.75], d: 0.16 },
    { is: 'cornice', y: [25.5, 27.0], d: 0.85, step: 0.8 },
    { is: 'piece', name: 'kaerntner37', at: -1, y: 0 },
    // signs over the street
    { is: 'piece', name: 'kaerntner37sign', at: -1, y: 0 },
  ],
};

/** number 39: white, a bay in the middle under loggia and gable, heads over the first floor */
const A39 = part(21.6, [1.7, 4.4, 7.4, 10.8, 14.2, 17.2, 19.9]);
const N39: FrontPlan = {
  house: 'r2013468', atticTrim: [1], atticDepth: { 0: 0.16 }, photos: ['commons:Kaerntnerstrasse39-IMG 2617.JPG', 'commons:Kärntnerstraße 39.JPG', 'commons:Vienna 135.JPG'],
  shop: 4.6, open: true, bare: [0, 1, 2], top: 26.2, wall: '#dfdedb', trim: '#e3e2df', rough: '#e1e0dd', sashes: 'sash#dedbd2',
  lines: [{ edges: [0], at: A39 }, { edges: [1, 2], n: 7, pad: [1.6, 1.6], rows: { 2: { bays: {} } } }],
  rows: [
    { y: [4.6, 8.5], lines: [0], at: part(21.6, [19.1]), w: 2.9, lo: 4.75, hi: 7.3, frame: 0, sill: false, sash: [3, 0], sashes: 'sash#7d8284' },
    { y: [4.6, 8.5], lines: [1], w: 1.9, lo: 4.95, hi: 7.3, frame: 0.1, sill: false, sash: [2, 0], sashes: 'sash#4a4d4f', face: 'bands', course: 0.44 },
    { y: [8.5, 12.95], w: 1.3, lo: 9.7, hi: 12.0, frame: 0, sill: false, face: 'rough', course: 0.46, len: 1.2, apron: 'balusters', bays: { 3: { lo: 8.8, w: 1.5 } } },
    { y: [12.95, 17.4], w: 1.25, lo: 14.25, hi: 16.45, frame: 0.12, head: 'slab', frieze: 0.3, out: 0.36, face: 'bands', course: 0.4, deep: 0.04 },
    { y: [17.4, 21.3], w: 1.2, lo: 18.25, hi: 20.15, frame: 0.14, head: 'slab', frieze: 0.06, out: 0.24, face: 'bands', course: 0.4, deep: 0.04 },
    { y: [21.3, 26.1], w: 1.15, lo: 22.2, hi: 24.35, arch: true, frame: 0.2, head: 'key', sill: false },
  ],
  members: [
    { is: 'belt', y: [8.3, 8.75], d: 0.28 }, { is: 'belt', y: [12.75, 13.05], d: 0.22 }, { is: 'belt', y: [13.95, 14.2], d: 0.14 }, { is: 'belt', y: [17.4, 17.65], d: 0.1 },
    { is: 'cornice', y: [20.85, 21.75], d: 0.5, step: 0.62 },
    { is: 'cornice', y: [25.05, 26.2], d: 0.42, under: 'teeth' },
    { is: 'piece', name: 'kaerntner39', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner39side', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner39ground', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner39groundside', line: 1, at: -1, y: 0 },
    // signs over the street
    ...signs(A39.map((x) => x * 21.6), 21.6, 0, [
      [21.15, 11.1, 0.1, { w: 2.2, h: 2.2, s: ['BURGER', 'KING'], shape: 'oval', m: 'glow#ece9e2', ink: '#c23a2c', gap: 0.3 }],
      [21.15, 9.4, 0.1, { w: 2.2, h: 0.75, s: ['WIENERWALD', 'RESTAURANT'], m: '#e8e6df', ink: '#3c7a44', fill: 0.66, gap: 0.3 }],
    ]),
  ],
};

/** number 41, Palais Esterházy: cream plaster and pale blue windows, gables and flat arches in turn */
const A41 = part(29, [2.6, 6.55, 10.4, 14.5, 18.6, 22.45, 26.4]);
const N41: FrontPlan = {
  house: 'w177923880', atticTrim: [0], photos: ['commons:Wien Innere Stadt Kärntner Straße Palais Esterházy 871.jpg', 'commons:Wien, Haus Kärntner Straße 41.jpg', 'commons:Kärntner Straße Palais Esterhazy.JPG', 'commons:Kärntnerstraße 41-IMG 3460.JPG'],
  shop: -1, open: true, top: 12.8, wall: '#d9d6cc', trim: '#dedbd2', base: '#cfccc2', sashes: 'sash#93a7b3',
  lines: [{ edges: [1, 0], at: part(44.25, own.SIDE41), rows: { 1: { bays: Object.fromEntries(range(14).map((i) => [i, { head: i % 2 ? 'gable' : 'segment' }])) } } }, { edges: [15, 14, 13, 12, 11, 10], at: A41 }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [3.75, 8.7], w: 1.25, lo: 4.85, hi: 7.25, frame: 0.13, head: 'gable', frieze: 0.34, rise: 0.5, out: 0.3, bays: { ...Object.fromEntries([0, 1, 5, 6].map((i) => [i, { head: 'segment' as const }])), 2: { lo: 4.3 }, 3: { lo: 4.3 }, 4: { lo: 4.3 } } },
    { y: [8.7, 12.8], w: 1.25, lo: 9.45, hi: 11.2, frame: 0.14 },
  ],
  members: [
    { is: 'belt', y: [3.75, 4.22], d: 0.2 },
    { is: 'cornice', y: [12.15, 12.8], d: 0.55, under: 'blocks', step: 1.0 },
    { is: 'piece', name: 'kaerntner41', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner41side', line: 0, at: -1, y: 0 },
    { is: 'piece', name: 'kaerntner41ground', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner41groundside', line: 0, at: -1, y: 0 },
    // signs over the street
    ...signs(A41.map((x) => x * 29), 29, 1, [[0.45, 3.3, 0.1, { w: 1.0, h: 0.36, s: ['WEMPE'], m: '#8d8a80', ink: '#f4efe0', fill: 0.62, gap: 0.12 }], [28.6, 5.25, 0, { w: 1.35, h: 0.95, s: ['CASINO', 'WIEN'], m: '#17181a', ink: 'glow#f4f1ea', fill: 0.72, gap: 0.2 }]]),
  ],
};

/** number 43: greyish stone colour, five axes and a bay of two, dormers with gables; the side to Krugerstraße is on no photograph */
const X43 = [1.4, 4.0, 6.6, 9.2, 11.8];
const N43: FrontPlan = {
  house: 'w177923886', photos: ['commons:NEUER MARKET-VIENNA-Dr. Murali Mohan Gurram (4).jpg', 'commons:Wien, Haus Kärntner Straße 41.jpg'],
  shop: 4.3, open: true, bare: [0, 1], top: 26.2, wall: '#d0c8bb', trim: '#d3ccc0', rough: '#cbc3b6', base: '#bdb6aa', sashes: 'sash#d9d7cf',
  lines: [{ edges: [0, 1], at: part(18.37, [...X43, 15.1]) }],
  rows: [
    { y: [4.3, 9.0], at: part(18.37, [...X43, 14.4, 15.8]), w: 1.35, lo: 5.35, hi: 7.95, frame: 0, sill: false, sash: [1, 0], sashes: 'sash#6e6a62', bays: { 5: { w: 1.05 }, 6: { w: 1.05 } }, face: 'joints', course: 0.42, len: 1.3 },
    { y: [9.0, 15.1], w: 1.15, lo: 9.75, hi: 12.7, arch: true, frame: 0, sill: false, sash: [2, 1], bays: { 5: null } },
    { y: [15.1, 21.0], w: 1.1, lo: 15.75, hi: 18.1, frame: 0.12, head: 'gable', frieze: 0.55, rise: 0.58, out: 0.36, sash: [2, 1], bays: { 5: null } },
    { y: [21.0, 26.15], w: 1.0, lo: 21.45, hi: 23.2, arch: false, frame: 0.12, sash: [2, 1] },
  ],
  members: [
    { is: 'belt', y: [4.5, 4.78], d: 0.24 }, { is: 'belt', y: [8.2, 8.95], d: 0.16 }, { is: 'belt', y: [15.0, 15.25], d: 0.1 }, { is: 'belt', y: [20.75, 21.1], d: 0.2, teeth: true },
    { is: 'quoins', at: [-1], y: [9.4, 24.4], w: 0.5, h: 0.4, d: 0.05 }, { is: 'quoins', at: [6], y: [9.4, 24.4], w: 0.95, h: 0.4, d: 0.05 },
    { is: 'cornice', y: [24.6, 26.2], d: 0.95, under: 'corbels', step: 0.52 },
    { is: 'piece', name: 'kaerntner43', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner43ground', at: -1, y: 0 },
  ],
};

/** number 45: grey-white, two storeys of rough stripes with statues in niches, columns in pairs, mansard behind obelisks */
const GRUND45 = { face: 'stripes', course: 0.46, frame: 0, sill: false, sashes: 'sash#4d3835' } as const;
const K45 = [2.1, 4.75, 7.35, 9.8, 14.09].map((x) => x / 16.8);
const N45: FrontPlan = {
  house: 'w185316436', atticTrim: [0, 1], photos: ['commons:Kärtner Str 45.jpg', 'commons:Kärntnerstraße 45-IMG 1684a.jpg', 'commons:Haus-Kärntner Straße 45-01.jpg', 'commons:Kärntnerstraße 45-IMG 3471.JPG'],
  shop: 4.4, top: 26.1, wall: '#d9d9d7', trim: '#dedddb', rough: '#c6c5c2', base: '#c9c8c5', sashes: 'sash#4d3835',
  lines: [
    { edges: [5, 4], at: K45, rows: {
      0: { at: [2.1, 6.05, 9.65, 14.09].map((x) => x / 16.8), bays: { 0: { w: 1.3 }, 1: { w: 2.7 }, 2: { w: 1.3 } } },
      1: { bays: { 0: { w: 1.15, sash: [2, 1] }, 1: { w: 1.15, sash: [2, 1] }, 2: { w: 1.15, sash: [2, 1] }, 3: { w: 1.15, sash: [2, 1] } } },
      2: { at: K45, bays: Object.fromEntries(range(4).map((i) => [i, { arch: false, w: 1.2, lo: 14.0, hi: 16.5, frame: 0.14, sill: true, apron: undefined, head: 'segment' as const, frieze: 0.34, rise: 0.45, out: 0.32 }])) },
      3: { at: K45, bays: {} },
      4: { at: [2.1, 4.75, 7.35, 9.8, 13.58, 14.6].map((x) => x / 16.8), bays: Object.fromEntries(range(4).map((i) => [i, { w: 0.9, hi: 24.65 }])) },
    } },
    { edges: [3, 2, 1, 0], at: part(17.5, [2.71, 8.75, 14.79]) },
  ],
  rows: [
    { ...GRUND45, y: [4.4, 8.4], w: 3.2, lo: 5.15, hi: 7.5, sash: [3, 1] },
    { ...GRUND45, y: [8.4, 12.9], w: 2.3, lo: 9.0, hi: 11.72, sash: [3, 1] },
    { y: [12.9, 18.0], at: part(17.5, [2.71, 7.22, 8.75, 10.28, 14.79]), w: 1.25, lo: 13.75, hi: 16.5, arch: true, frame: 0, sill: false, apron: 'balusters', bays: { 1: { w: 0.78, hi: 16.0 }, 2: { lo: 13.2, w: 1.3 }, 3: { w: 0.78, hi: 16.0 } } },
    { y: [18.0, 21.4], at: part(17.5, [2.71, 8.18, 9.32, 14.79]), w: 1.12, lo: 18.6, hi: 20.6, frame: 0.14, sash: [2, 1], bays: { 1: { w: 0.84, lo: 18.4, hi: 20.45, frame: 0.05, sill: false }, 2: { w: 0.84, lo: 18.4, hi: 20.45, frame: 0.05, sill: false } } },
    { y: [21.4, 26.05], at: part(17.5, [2.2, 3.22, 7.3, 8.75, 10.2, 14.28, 15.3]), w: 0.78, lo: 23.05, hi: 24.6, arch: true, frame: 0.09, sill: false, bays: { 2: { w: 1.15, hi: 24.75 }, 3: { w: 1.15, hi: 24.75 }, 4: { w: 1.15, hi: 24.75 } } },
  ],
  members: [
    { is: 'belt', y: [4.4, 4.72], d: 0.12 }, { is: 'belt', y: [8.05, 8.42], d: 0.22 }, { is: 'belt', y: [12.45, 12.95], d: 0.4, teeth: true },
    { is: 'cornice', y: [25.2, 26.15], d: 0.72, under: 'corbels', step: 0.4 },
    { is: 'piece', name: 'kaerntner45', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner45side', line: 0, at: -1, y: 0 },
  ],
};

/** number 47: ochre, a rounded bay under broken gables */
const A47 = part(12.2, [1.35, 3.57, 6.1, 8.63, 10.85]);
const N47: FrontPlan = {
  house: 'w185316420', photos: ['commons:Kärntnerstraße 47-IMG 1688a.jpg', 'commons:Haus-Kärntner Straße 47-01.jpg'],
  shop: 4.75, open: true, bare: [0], top: 26.1, wall: '#d6c9a9', trim: '#d2c5a6', base: '#8d8569', sashes: 'sash#dcdcd6',
  lines: [{ edges: [0], at: A47 }],
  rows: [
    { y: [4.75, 8.4], at: part(12.2, [1.35, 3.57, 5.48, 6.72, 8.63, 10.85]), w: 1.4, lo: 5.05, hi: 7.2, frame: 0.06, sill: false, sash: [2, 1], bays: { 0: { w: 1.45, sash: [2, 1] }, 1: { w: 1.45, sash: [2, 1] }, 2: { w: 0.95 }, 3: { w: 0.95 } }, face: 'joints', course: 0.42, len: 1.2 },
    { y: [8.4, 13.45], w: 1.15, lo: 9.65, hi: 12.2, frame: 0.1, sash: [2, 1], face: 'joints', course: 0.42, len: 1.2, bays: { 2: null } },
    { y: [13.45, 18.0], w: 1.12, lo: 14.4, hi: 16.9, frame: 0.1, sash: [2, 1], apron: 'balusters', face: 'joints', course: 0.42, len: 1.2, bays: { 2: null } },
    { y: [18.0, 22.7], w: 1.02, lo: 19.0, hi: 21.05, arch: false, frame: 0.1, sash: [2, 1], sill: true },
    { y: [22.7, 26.05], w: 0.85, lo: 23.45, hi: 24.8, frame: 0.14, sash: [2, 1], sill: false, wall: '#d3c39b' },
  ],
  members: [
    { is: 'belt', y: [4.75, 5.0], d: 0.14 },
    { is: 'pilaster', at: metres(A47, 12.2, [0.32, 2.46, 4.5, 7.7, 9.74, 11.88]), w: 0.4, y: [5.0, 7.6], d: 0.08, order: 'ionic' },
    { is: 'cornice', y: [7.6, 8.42], d: 0.36, under: 'none' },
    { is: 'pilaster', at: metres(A47, 12.2, [0.32, 2.46, 9.74, 11.88]), w: 0.42, y: [9.35, 12.7], d: 0.1, order: 'ionic' },
    { is: 'cornice', y: [12.7, 13.45], d: 0.34, under: 'none' },
    { is: 'pilaster', at: metres(A47, 12.2, [0.32, 2.46, 9.74, 11.88]), w: 0.42, y: [14.25, 17.15], d: 0.1, order: 'corinthian' },
    { is: 'cornice', y: [17.15, 18.02], d: 0.4, under: 'teeth' },
    { is: 'belt', y: [18.65, 18.8], d: 0.1 }, { is: 'belt', y: [21.65, 21.85], d: 0.12 }, { is: 'belt', y: [22.6, 23.1], d: 0.24 },
    { is: 'cornice', y: [25.0, 26.1], d: 0.8, under: 'blocks', step: 0.72 },
    { is: 'piece', name: 'kaerntner47', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner47ground', at: -1, y: 0 },
  ],
};

/** number 49, on the corner of Walfischgasse: columns between arches, a round bay; axes in metres from the left */
const X49 = [2.2, 4.95, 7.7, 10.45, 14.0], W49 = [2.3, 6.15, 8.9, 11.65, 14.4, 17.15, 19.9, 22.65];
const N49: FrontPlan = {
  house: 'r1463199', photos: ['commons:Wien Zentrum 2009 PD 20091008 003.JPG', 'commons:Kärtner Str 49.jpg', 'commons:Kärntnerstraße 49-IMG 1690a.jpg', 'commons:Fenstergucker-Kärntner Straße 49, Vienna.jpg'],
  shop: -1, open: true, top: 26.2, wall: '#d2cfc6', trim: '#d6d3ca', base: '#dedcd6', sashes: 'sash#453a36',
  lines: [
    { edges: [4], at: part(16.3, X49), rows: { 3: { bays: { 1: { head: 'gable' }, 2: { head: 'gable' }, 3: { head: 'gable' } } } } },
    { edges: [3], at: [0.5], rows: Object.fromEntries(range(5).map((i) => [i, { bays: { 0: null } }])) },
    { edges: [2], at: part(24.7, W49), rows: { 3: { bays: Object.fromEntries(range(7, 1).map((i) => [i, { head: 'gable' as const }])) } } },
    { edges: [1], at: [0.24, 0.8], rows: { 3: { bays: { 0: { head: 'gable' }, 1: { head: 'gable' } } } } },
  ],
  rows: [
    { y: [-1, -0.9], at: [] }, // the wall up to the first cornice is drawn with the arcade
    { y: [6.45, 12.0], w: 1.25, lo: 7.9, hi: 10.8, arch: true, frame: 0, sill: true, sash: [2, 1], face: 'bands', course: 0.4, deep: 0.03 },
    { y: [12.0, 17.05], w: 1.25, lo: 12.95, hi: 15.8, arch: true, frame: 0, sash: [2, 1], apron: 'balusters', sill: false, face: 'bands', course: 0.4, deep: 0.03 },
    { y: [17.05, 21.8], w: 1.15, lo: 18.0, hi: 20.15, frame: 0.12, head: 'slab', frieze: 0.24, rise: 0.42, out: 0.3, sash: [2, 1], apron: 'balusters', sill: false },
    { y: [21.8, 26.15], w: 1.05, lo: 22.2, hi: 24.0, frame: 0.15, sash: [2, 1] },
  ],
  members: [
    { is: 'cornice', y: [6.1, 6.75], d: 0.34, under: 'none' },
    { is: 'belt', y: [11.1, 11.4], d: 0.1 }, { is: 'cornice', y: [11.4, 12.05], d: 0.46, under: 'none' },
    { is: 'belt', y: [16.1, 16.4], d: 0.1 }, { is: 'cornice', y: [16.4, 17.1], d: 0.48, under: 'none' },
    { is: 'belt', y: [21.75, 21.95], d: 0.12 },
    { is: 'cornice', y: [24.75, 26.2], d: 0.92, under: 'corbels', step: 0.46 },
    { is: 'piece', name: 'kaerntner49', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner49corner', line: 1, at: -1, y: 0 },
    { is: 'piece', name: 'kaerntner49side', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner49end', line: 3, at: -1, y: 0 },
    { is: 'piece', name: 'kaerntner49ground', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner49groundcorner', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner49groundside', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner49groundend', line: 3, at: -1, y: 0 },
    // signs over the street
    ...signs(X49, 16.3, 0, [
      [0.22, 19.0, 0.1, { w: 1.9, h: 0.8, s: ['KURIER'], m: '#b3262b', ink: '#f4f1ea', fill: 0.5, gap: 0.5 }],
      [0.22, 16.95, 0.5, { w: 1.7, h: 1.0, s: ['GASTHAUS', 'ZUR OPER'], m: '#24432f', ink: '#ecead9', gap: 0.1 }],
      [0.22, 14.9, 0.1, { w: 1.1, h: 0.5, s: ['TUREK'], m: '#e8e6e0', ink: '#26262a', gap: 0.5 }],
      [6.32, 4.35, 0.05, { w: 0.62, h: 0.7, s: ['ZARA', 'HOME'], m: 'metal#9a8344', ink: '#f2ede0', fill: 0.4, gap: 0.12 }],
    ]),
    ...signs(W49, 24.7, 2, [[17.45, 4.35, 0.05, { w: 0.62, h: 0.7, s: ['ZARA', 'HOME'], m: 'metal#9a8344', ink: '#f2ede0', fill: 0.4, gap: 0.12 }]]),
  ],
};

// ---------------------------------------------------------------- west side

/** number 12, built for the brothers Thonet: rough grey-rose plaster over two storeys of glass; axes in metres from the left */
const X12 = range(10).map((i) => 2.17 + i * 2.507), K12 = [2.28, 5.08, 8.58, 11.41, 14.94, 17.77, 21.27, 24.07];
const bays12 = (xs: number[]): Array<[number, number]> => range(xs.length / 2).map((i) => [xs[i * 2] - 0.95, xs[i * 2 + 1] + 0.95]);
const wide12 = (l: number, xs: number[]) => ({ at: part(l, bays12(xs).map(([a, b]) => (a + b) / 2)), bays: Object.fromEntries(bays12(xs).map(([a, b], i) => [i, { w: b - a - 0.06 }])) });
const N12: FrontPlan = {
  house: 'r2480065', photos: ['commons:Wien 1, Kärntner Str.12-Kupferschmidg.2.jpg', 'commons:Wien Zentrum ed 2009 PD a 20091007 032.JPG', 'commons:Thonet-Haus Kaerntner Strasse 3894.jpg'],
  shop: 4.4, top: 27.2, wall: '#b9aea4', trim: '#c3bcb0', base: '#55534d', sashes: 'sash#4a3a36',
  lines: [
    { edges: range(13, 14), at: part(26.35, K12), rows: { 0: wide12(26.35, K12), 1: wide12(26.35, K12) } },
    { edges: [27], at: part(26.9, X12), rows: { 0: wide12(26.9, X12), 1: wide12(26.9, X12) } },
  ],
  rows: [
    { y: [4.4, 7.55], at: [0.5], w: 3.4, lo: 4.5, hi: 7.2, frame: 0, sill: false, sash: [3, 0], sashes: 'sash#4c4f50', wall: '#55534d' },
    { y: [7.55, 12.05], at: [0.5], w: 3.4, lo: 7.95, hi: 11.1, frame: 0, sill: false, sash: [3, 1], sashes: 'sash#4c4f50', wall: '#8b867b' },
    { y: [12.05, 17.6], w: 1.12, lo: 13.35, hi: 15.75, frame: 0.05, sash: [2, 1], sill: false },
    { y: [17.6, 22.35], w: 1.1, lo: 18.35, hi: 20.5, frame: 0.15, sash: [2, 1] },
    { y: [22.35, 27.15], w: 1.0, lo: 22.95, hi: 24.75, frame: 0.14, sash: [2, 1] },
  ],
  members: [
    { is: 'cornice', y: [11.5, 12.46], d: 0.4, under: 'none' }, { is: 'belt', y: [17.45, 17.65], d: 0.08 }, { is: 'belt', y: [22.25, 22.42], d: 0.1 },
    { is: 'quoins', at: [-1], y: [12.6, 25.2], w: 0.95, h: 0.42, d: 0.09 }, { is: 'quoins', at: [8], y: [12.6, 25.2], w: 0.95, h: 0.42, d: 0.09 },
    { is: 'quoins', line: 1, at: [-1], y: [12.6, 25.2], w: 0.95, h: 0.42, d: 0.09 }, { is: 'quoins', line: 1, at: [10], y: [12.6, 25.2], w: 0.95, h: 0.42, d: 0.09 },
    { is: 'cornice', y: [25.2, 27.2], d: 1.0, under: 'corbels', step: 0.86 },
    { is: 'piece', name: 'kaerntner12side', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner12', line: 1, at: -1, y: 0 },
  ],
};

/** number 10: white, two axes and a round corner into Kärntner Durchgang; the windows along the passage are seen only at a sharp angle */
const N10: FrontPlan = {
  house: 'w109567415', photos: ['commons:Wien Zentrum ed 2009 PD a 20091007 032.JPG', 'commons:Good morning, Vienna (22165574842).jpg'],
  shop: 4.4, top: 27.4, wall: '#d6d4cd', trim: '#dad8d1', rough: '#d3d1ca', base: '#c9c6be', sashes: 'sash#d9d8d2',
  lines: [
    { edges: [16], at: part(6.8, [2.2, 5.05]) }, { edges: [17], at: [] },
    { edges: [18, 19, 20, 21], at: [0.5], rows: { 0: { y: [4.4, 4.42], bays: { 0: null } }, 1: null, 2: null, 3: null, 4: null } },
    { edges: [22], n: 13, pad: [1.6, 1.6], rows: { 0: { w: 1.3, sash: [2, 1] }, 2: { apron: 'panel', carved: false }, 3: { carved: false } } },
  ],
  rows: [
    { y: [4.4, 10.1], w: 2.0, lo: 6.15, hi: 9.2, frame: 0.12, sash: [3, 1], sashes: 'sash#b9b7ae' },
    { y: [10.1, 14.1], w: 1.55, lo: 11.05, hi: 13.3, frame: 0.05, sash: [2, 1], sill: true, face: 'bands', course: 0.55, deep: 0.035 },
    { y: [14.1, 19.35], w: 1.25, lo: 15.3, hi: 17.65, frame: 0.12, head: 'segment', frieze: 0.72, rise: 0.4, out: 0.34, carved: true, apron: 'carved', sash: [2, 1], face: 'joints', course: 0.42, len: 1.3 },
    { y: [19.35, 22.75], w: 1.22, lo: 19.5, hi: 21.4, frame: 0.14, head: 'slab', frieze: 0.42, out: 0.2, carved: true, sill: false, sash: [2, 1], face: 'joints', course: 0.42, len: 1.3 },
    { y: [22.75, 27.3], w: 1.2, lo: 23.35, hi: 25.2, frame: 0.12, sash: [2, 1] },
  ],
  members: [
    { is: 'belt', line: [0, 1, 3], y: [5.6, 5.95], d: 0.12 }, { is: 'cornice', line: [0, 1, 3], y: [9.85, 10.35], d: 0.24, under: 'none' }, { is: 'belt', line: [0, 1, 3], y: [13.95, 14.35], d: 0.16 },
    { is: 'belt', line: [0, 1, 3], y: [22.7, 23.2], d: 0.24, teeth: true }, { is: 'cornice', line: [0, 1, 3], y: [25.75, 27.4], d: 0.78, under: 'blocks', step: 0.8 },
    { is: 'piece', name: 'kaerntner10', line: 2, at: -1, y: 0 },
    // signs over the street
    ...signs([2.2, 5.05], 6.8, 0, [[0.4, 7.7, 0.1, { w: 1.4, h: 0.95, s: ['LOOS', 'AMERICAN BAR'], m: '#1b2233', ink: '#e9e4d6', arrow: -1, gap: 0.25 }]]),
  ],
};

/** number 26 with the glass shop of Lobmeyr: white, columns over two storeys, dark window fronts of iron, a tower on the corner of Marco-d'Aviano-Gasse */
const X26 = [2.95, 7.05, 11.15, 15.2], W26 = [2.6, 6.75, 10.9, 15.05, 19.2];
const N26: FrontPlan = {
  house: 'w108563180', photos: ['commons:Kärntner Straße 26, Vienna.jpg', "commons:Marco d'Aviano gasse.jpg", 'commons:Wien Innere Stadt Kärntner Straße 26 874.jpg', 'commons:J. und L. Lobmeyer Wien 2009 PD.jpg'],
  shop: 4.4, top: 24.7, wall: '#dbd9d3', trim: '#dfddd7', base: '#d6d4ce', sashes: 'sash#4b3a34',
  lines: [
    { edges: [1, 2], at: part(17.19, X26) },
    { edges: [3, 4, 5, 6, 7], at: [0.5], rows: { 0: { y: [4.4, 4.42] }, 1: null, 2: null, 3: null, 4: null, 5: null } },
    { edges: [8], at: part(22.8, W26) },
  ],
  rows: [
    { y: [4.4, 5.55], at: [] },
    { y: [5.55, 9.3], w: 3.05, lo: 5.75, hi: 8.62, frame: 0, sill: false, sash: [3, 1], face: 'joints', course: 0.45, len: 9 },
    { y: [9.3, 12.95], w: 2.95, lo: 9.55, hi: 11.95, frame: 0.08, sill: false, sash: [4, 1], sashes: 'sash#4a382c' },
    { y: [12.95, 17.95], w: 2.35, parts: 2, post: 0.3, lo: 13.75, hi: 16.1, frame: 0.12, head: 'gable', frieze: 0.24, rise: 0.55, out: 0.42, sash: [2, 1] },
    { y: [17.95, 21.6], w: 2.3, parts: 2, post: 0.3, lo: 18.25, hi: 20.2, frame: 0.1, sash: [2, 1] },
    { y: [21.6, 24.6], w: 2.15, parts: 2, post: 0.25, lo: 21.95, hi: 23.28, arch: true, frame: 0, sash: [2, 1], sill: false },
  ],
  members: [
    { is: 'cornice', line: [0, 2], y: [5.0, 5.5], d: 0.4, under: 'none' }, { is: 'cornice', line: [0, 2], y: [12.45, 12.95], d: 0.3, under: 'none' },
    { is: 'cornice', line: [0, 2], y: [23.85, 24.7], d: 0.62, under: 'teeth' },
    { is: 'piece', name: 'kaerntner26', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner26tower', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner26side', line: 2, at: -1, y: 0 },
  ],
};

/** number 20 on the corner of Donnergasse: cream, a round corner with a bay, quarter gables at both sides of it */
const W20 = [1.8, 5.4, 8.1, 10.8, 13.5, 17.1];
const N20: FrontPlan = {
  house: 'w185696192', photos: ['commons:2004 10 17 Wien 019 (51111845655).jpg', 'commons:Hotel Ambassador, Vienna.jpg', 'commons:Kärntnerstr3.JPG'],
  shop: 4.4, top: 26.4, wall: '#d3ccbf', trim: '#d6d0c4', base: '#c9c3b8', sashes: 'sash#d9d7d0',
  lines: [
    { edges: [15], at: part(6.9, [2.05, 5.5]), rows: { 0: { w: 1.25, sash: [2, 0] } } },
    { edges: [14, 13, 12], at: [0.5], rows: { 0: { y: [4.4, 4.42], bays: { 0: null } }, 1: null, 2: null, 3: null, 4: null } },
    { edges: [11], at: part(18.9, W20), rows: { 0: { at: part(18.9, [1.8, 6.75, 10.8, 13.5, 17.1]), bays: { 1: { w: 3.9, sash: [4, 0] } } }, 2: { bays: { 0: { lo: 12.5 }, 5: { lo: 12.5 } } } } },
    { edges: [10], at: part(12.2, [3.4, 8.05, 10.75]), rows: { 0: { bays: { 0: { w: 3.2, sash: [3, 0] } } }, 1: { bays: { 0: { w: 2.3, sash: [4, 2] }, 1: { w: 1.6 }, 2: { w: 1.6 } } }, 2: { bays: { 0: { lo: 12.5 } } }, 3: { bays: { 0: { w: 2.7, parts: 3, post: 0.22 } } }, 4: { bays: { 0: { w: 2.7, parts: 3, post: 0.22 } } } } },
  ],
  rows: [
    { y: [4.4, 7.95], w: 1.6, lo: 5.15, hi: 7.5, frame: 0, sill: false, sash: [2, 0], sashes: 'sash#8f8d86', face: 'joints', course: 0.55, len: 9 },
    { y: [7.95, 12.05], w: 1.35, lo: 9.5, hi: 11.7, frame: 0, sill: false, sash: [2, 2], face: 'joints', course: 0.55, len: 9 },
    { y: [12.05, 17.0], w: 1.15, lo: 13.35, hi: 16.25, arch: true, frame: 0, sash: [2, 1], sill: true },
    { y: [17.0, 21.3], w: 1.15, lo: 18.0, hi: 20.65, frame: 0.13, sash: [2, 1], sill: true },
    { y: [21.3, 26.3], w: 1.12, lo: 22.2, hi: 24.35, frame: 0.12, sash: [2, 1], sill: true },
  ],
  members: [
    { is: 'cornice', line: [0, 2, 3], y: [7.95, 8.76], d: 0.4, under: 'none' }, { is: 'belt', line: [0, 2, 3], y: [12.0, 12.45], d: 0.17 },
    { is: 'pilaster', line: 0, at: [0.63], w: 0.72, y: [12.5, 21.0], d: 0.1, order: 'corinthian' }, { is: 'pilaster', line: 2, at: [-0.72, 0.42, 4.58, 5.72], w: 0.78, y: [12.5, 21.0], d: 0.1, order: 'corinthian' },
    { is: 'pilaster', line: 3, at: [-0.66, 0.42], w: 0.85, y: [12.5, 21.0], d: 0.1, order: 'corinthian' },
    { is: 'cornice', line: [0, 2, 3], y: [20.95, 21.86], d: 0.46, under: 'none' }, { is: 'cornice', line: [0, 2, 3], y: [25.0, 26.4], d: 0.74, under: 'corbels', step: 0.78 },
    { is: 'balustrade', line: 2, over: [0.75, 6], y: 26.38, h: 1.15, z: 0 }, { is: 'balustrade', line: 3, y: 26.38, h: 1.15, z: 0 },
    { is: 'piece', name: 'kaerntner20west', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner20', line: 1, at: -1, y: 0 },
    { is: 'piece', name: 'kaerntner20side', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner20end', line: 3, at: -1, y: 0 },
  ],
};

/** number 22, Hotel Ambassador: grey-white, the five axes in the middle stand out; to Neuer Markt a storey of limestone with a terrace, the first nine metres above it stand back */
const X22 = [2.4, 5.65, 9.9, 13.35, 16.8, 20.25, 23.7, 27.35, 30.5];
const N22: FrontPlan = {
  house: 'w108559384', atticTrim: [0, 2], photos: ['commons:Kärntnerstr4.JPG', 'commons:2004 10 17 Wien 019 (51111845655).jpg', 'commons:Hotel Ambassador, Vienna.jpg'],
  bare: [8, 9], shop: 4.4, top: 26.4, wall: '#cbc6bb', trim: '#d0cbc1', rough: '#c6c1b6', base: '#beb8ab', sashes: 'sash#dcdad5',
  lines: [
    { edges: [22, 21, 20, 19, 18], at: part(32.48, X22), out: [[1.7, 6.5, 0.3]] }, { edges: [10], at: [] },
    { edges: [8], at: part(31.9, east.X22N), out: [[-1, spot(part(31.9, east.X22N), 9.42 / 31.9), -5.02]], rows: { 2: { bays: { ...Object.fromEntries([3, 4, 7, 8].map((i) => [i, { head: 'gable' as const, rise: 0.6, frieze: 0.34, out: 0.42 }])), 5: { head: 'none' }, 6: { head: 'none' } } } } },
  ],
  rows: [
    { y: [4.4, 6.75], at: [], wall: '#c4beb1' },
    { y: [6.75, 10.0], w: 1.22, lo: 7.3, hi: 9.65, frame: 0, sill: false, sash: [2, 1], face: 'bands', course: 0.6, deep: 0.05 },
    { y: [10.0, 15.8], w: 1.2, lo: 12.0, hi: 14.35, frame: 0.16, head: 'slab', frieze: 0.42, out: 0.32, apron: 'balusters', sash: [2, 1], sill: true, face: 'joints', course: 0.5, len: 1.4, bays: Object.fromEntries([2, 3, 4, 5, 6].map((i) => [i, { head: 'gable' as const, rise: 0.62, frieze: 0.32, out: 0.42, carved: true }])) },
    { y: [15.8, 19.0], w: 1.15, lo: 16.45, hi: 18.6, frame: 0.12, sash: [2, 1], sill: true, face: 'joints', course: 0.5, len: 1.4 },
    { y: [19.0, 26.3], w: 1.15, lo: 21.0, hi: 23.3, frame: 0.12, sash: [2, 1], sill: true },
  ],
  members: [
    { is: 'belt', line: 0, y: [5.05, 5.2], d: 0.07 }, { is: 'cornice', line: 0, y: [6.35, 6.78], d: 0.22, under: 'none' },
    { is: 'cornice', y: [10.0, 11.05], d: 0.42, under: 'none' }, { is: 'cornice', y: [19.0, 20.35], d: 0.55, under: 'teeth' }, { is: 'cornice', y: [24.6, 26.4], d: 0.78, under: 'corbels', step: 0.72 },
    { is: 'piece', name: 'kaerntner22', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner22market', line: 2, at: -1, y: 0 },
  ],
};

/** number 16, once the hotel Meissl & Schadn: the arcade with the mosaic of the continents, over it a plain wall of the time after the war */
const N16: FrontPlan = {
  house: 'w170277894', photos: ["commons:Wien - Kärntner Straße - View West on 'World Continents' Mosaic 1897 by Eduard Veith, Leftover of the legendary Hotel Meissl & Schadn - Secession.jpg", 'commons:Wien - Kärntnerstraße 16.jpg', 'commons:Fassadenbemalung Kärntner Straße.JPG', 'commons:Wien 01 Kärntner Straße a.jpg', 'commons:Neuer Markt 2 Sgraffito.jpg', 'commons:Neuer Markt Sgraffido.JPG'],
  bare: [0, 1, 2, 3, 4], shop: 4.2, top: 27.9, clear: 29.85, wall: '#d4cfbf', trim: '#d6d2c5', base: '#cfcdc7', sashes: 'sash#dadbd8',
  lines: [{ edges: [12], at: [0.5] }, { edges: [4, 3, 2, 1], at: [] }, { edges: [0], at: [] }],
  rows: [{ y: [4.2, 4.22], at: [] }],
  members: [
    { is: 'cornice', line: 0, y: [27.2, 27.9], d: 0.5, under: 'none' }, { is: 'piece', name: 'kaerntner16', at: -1, y: 0 },
    { is: 'piece', name: 'kaerntner16market', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner16south', line: 2, at: -1, y: 0 },
  ],
};

/** number 14: plain wall of the time after the war, five axes between flat strips, dark glass over the shops; Kupferschmiedgasse is seen only at a sharp angle */
const N14: FrontPlan = {
  house: 'w185696190', photos: ['commons:Wien 01 Kärntner Straße a.jpg', 'commons:Wien - Kärntner Straße - View West into Kupferschmiedgasse.jpg', 'commons:Wien 01 Kupferschmiedgasse a.jpg'],
  bare: range(17, 2), shop: 4.2, top: 28.3, wall: '#cdc8bd', trim: '#d1ccc1', base: '#c5c0b5', sashes: 'sash#d9d9d5',
  lines: [
    { edges: [0], at: part(21.8, [3.18, 7.75, 10.9, 14.05, 18.62]), rows: { 0: { at: part(21.8, [3.18, 10.9, 18.62]), bays: { 1: { w: 8.4, sash: [5, 0] } } } } },
    { edges: [1], at: part(26.8, [3.3, 7.5, 11.4, 15.4, 19.3, 23.5]), rows: { 0: { w: 2.5 } } },
    { edges: range(17, 2), at: part(22, [2.8, 7.5, 10.7, 13.7, 18.6]), rows: { 0: { at: part(22, [1.9, 7.5, 10.9, 14.2, 18.22]), w: 1.35, lo: 4.6, hi: 6.75, sash: [1, 0], bays: { 0: { w: 2.3, sash: [2, 0] }, 4: { w: 2.6, sash: [2, 0] } } }, 1: { w: 1.5, lo: 8.84, hi: 11.2, bays: { 0: { w: 1.75 }, 4: { w: 1.75, apron: 'balusters' } }, apron: undefined } } },
  ],
  rows: [
    { y: [4.2, 7.3], w: 2.7, lo: 4.6, hi: 6.75, frame: 0, sill: false, sash: [3, 0], sashes: 'sash#4b4a48' },
    { y: [7.3, 12.1], w: 1.4, lo: 8.35, hi: 11.0, frame: 0.17, sash: [3, 1], sill: true, apron: 'panel' },
    { y: [12.1, 16.5], w: 1.15, lo: 13.1, hi: 15.6, frame: 0, sash: [2, 1], sill: true },
    { y: [16.5, 20.6], w: 1.15, lo: 17.3, hi: 19.7, frame: 0, sash: [2, 1], sill: true },
    { y: [20.6, 24.5], w: 1.15, lo: 21.4, hi: 23.65, frame: 0, sash: [2, 1], sill: true },
    { y: [24.5, 28.2], w: 1.15, lo: 25.15, hi: 26.95, frame: 0, sash: [2, 1], sill: true },
  ],
  members: [
    { is: 'cornice', line: [0, 1], y: [6.95, 7.3], d: 0.34, under: 'none' }, { is: 'cornice', line: [0, 1], y: [27.55, 28.3], d: 0.55, under: 'none' },
    { is: 'pilaster', line: 0, at: [-0.88, 0.5, 3.5, 4.88], w: 0.55, y: [7.3, 27.6], d: 0.1, order: 'plain' }, { is: 'pilaster', line: 1, at: [-0.9, 0.5, 2.5, 4.5, 5.9], w: 0.55, y: [7.3, 27.6], d: 0.1, order: 'plain' },
    { is: 'pilaster', line: 2, at: [-0.9, 0.5, 3.5, 4.9], w: 0.55, y: [7.3, 24.1], d: 0.1, order: 'plain' }, { is: 'cornice', line: 2, y: [23.95, 24.5], d: 0.9, under: 'none' }, { is: 'cornice', line: 2, y: [27.55, 28.3], d: 0.55, under: 'none' }, { is: 'piece', name: 'kaerntner14market', line: 2, at: -1, y: 0 },
  ],
};

/** number 18, Hotel Europa: plaster over grey stone, red granite on the corner of Donnergasse; the axes towards number 16 follow those to Neuer Markt */
const N18: FrontPlan = {
  house: 'w170277887', photos: ['commons:Wien 01 Donnergasse a.jpg', 'commons:Donnergasse 02.JPG', 'commons:Wien Neuer Markt 1.jpg', 'commons:Kärntnerstr4.JPG'],
  shop: 4.2, top: 27.8, wall: '#cbc3b8', trim: '#c2bbb1', base: '#8d9190', sashes: 'sash#85898a',
  lines: [
    { edges: [10], at: [] },
    { edges: [11], at: part(20.8, [2.4, 5.8, 8.87, 11.93, 15.0, 18.4]), rows: { ...Object.fromEntries(range(6, 1).map((i) => [i, { bays: { 0: null, 5: null } }])), 7: { y: [25.0, 25.02], at: [] } } },
    { edges: [12], at: [0.5], rows: { 0: { y: [4.2, 4.22], bays: { 0: null } }, ...Object.fromEntries(range(7, 1).map((i) => [i, null])) } },
    { edges: [13], at: part(24.3, [2.9, 6.6, 9.75, 12.9, 16.05, 19.2, 22.35]), rows: Object.fromEntries(range(7, 1).map((i) => [i, { bays: { 0: null } }])) },
  ],
  rows: [
    { y: [4.2, 7.3], w: 2.5, lo: 4.4, hi: 6.5, frame: 0, sill: false, sash: [3, 0], sashes: 'sash#4a4d4e', wall: '#8d9190' },
    ...range(6).map((i) => ({ y: [7.3 + i * 2.95, 10.25 + i * 2.95] as [number, number], w: 1.02, lo: 7.72 + i * 2.95, hi: 9.78 + i * 2.95, frame: 0.05, sash: [2, 0] as [number, number], sill: false })),
    { y: [25.0, 27.7], w: 1.02, lo: 25.45, hi: 27.1, frame: 0.05, sash: [2, 0], sill: false },
  ],
  members: [
    { is: 'belt', line: [1, 3], y: [7.2, 7.36], d: 0.05 }, { is: 'belt', line: 3, y: [24.88, 25.06], d: 0.12 }, { is: 'cornice', line: 3, y: [27.4, 27.8], d: 0.4, under: 'none' },
    { is: 'piece', name: 'kaerntner18side', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner18corner', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner18', line: 3, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner18market', at: -1, y: 0 },
  ],
};

/** number 28: white like 26 and of the same kind, broad windows between consoles over grey piers */
const N28: FrontPlan = {
  house: 'r2498393', atticTrim: [0], photos: ['commons:Kärntner Straße 28 Wien, H&M.JPG', 'commons:Kärntner Straße 26, Vienna.jpg', "commons:Marco d'Aviano gasse.jpg"],
  shop: -1, open: true, top: 24.7, wall: '#d9d7d1', trim: '#dedcd6', base: '#8f8a84', sashes: 'sash#4b3a34',
  lines: [{ edges: [3], at: part(19.2, [2.1, 5.35, 9.7, 14.05, 17.3]) }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.2, 9.05], w: 3.3, lo: 4.25, hi: 8.0, frame: 0, sill: false, sash: [1, 0], sashes: 'sash#6f777b', wall: '#948f89', face: 'joints', course: 0.62, len: 9, at: part(19.2, [1.6, 5.18, 9.72, 14.3, 17.93]), bays: { 0: { w: 1.2 }, 4: { w: 1.25 } } },
    { y: [9.05, 12.95], w: 3.3, lo: 9.3, hi: 11.4, frame: 0, sill: false, sash: [3, 0], sashes: 'sash#2f2d2b', bays: { 0: { w: 1.15, sash: [1, 0] }, 4: { w: 1.15, sash: [1, 0] } } },
    { y: [12.95, 17.95], w: 2.35, parts: 2, post: 0.3, lo: 13.75, hi: 16.1, frame: 0.12, head: 'gable', frieze: 0.24, rise: 0.55, out: 0.42, sash: [2, 1], bays: { 0: { parts: 1, w: 1.1, rise: 0.42 }, 4: { parts: 1, w: 1.1, rise: 0.42 } } },
    { y: [17.95, 21.6], w: 2.3, parts: 2, post: 0.3, lo: 18.25, hi: 20.2, frame: 0.1, sash: [2, 1], bays: { 0: { parts: 1, w: 1.05 }, 4: { parts: 1, w: 1.05 } } },
    { y: [21.6, 24.6], w: 2.15, parts: 2, post: 0.25, lo: 21.95, hi: 23.28, arch: true, frame: 0, sash: [2, 1], sill: false, bays: { 0: { parts: 1, w: 0.98 }, 4: { parts: 1, w: 0.98 } } },
  ],
  members: [
    { is: 'belt', y: [8.05, 8.3], d: 0.14, m: '#948f89' }, { is: 'cornice', y: [8.8, 9.2], d: 0.24, under: 'none' }, { is: 'cornice', y: [12.45, 12.95], d: 0.3, under: 'none' }, { is: 'cornice', y: [23.85, 24.7], d: 0.62, under: 'teeth' },
    { is: 'piece', name: 'kaerntner28', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner28ground', at: -1, y: 0 },
    // signs over the street
    ...signs([2.1, 5.35, 9.7, 14.05, 17.3], 19.2, 0, [[2.87, 6.7, 0.05, { w: 0.95, h: 0.95, s: ['H&M'], m: 'glow#e9e7e2', ink: '#c5262b', fill: 0.5, gap: 0.15 }], [16.62, 6.7, 0.05, { w: 0.95, h: 0.95, s: ['H&M'], m: 'glow#e9e7e2', ink: '#c5262b', fill: 0.5, gap: 0.15 }]]),
  ],
};

/** number 30 on the corner of Führichgasse: rusticated first storey, gables over the second, round hoods in the end axes; the last axis of the front stands a little further out, with a broad pier before it */
const ROWS30 = (ends: number[]) => ({ 2: { bays: Object.fromEntries(ends.map((i) => [i, { head: 'segment' as const, rise: 0.5, out: 0.5 }])) } });
const X30 = [1.4, 4.45, 6.8, 9.0, 11.2, 14.85];
const N30: FrontPlan = {
  house: 'r2498394', photos: ['commons:Führichgasse 02.jpg', 'commons:Kärntner Straße 28 Wien, H&M.JPG', 'commons:Kärntner Straße Wien 2022-08-08 03.jpg', 'commons:Vienna Kärntner Straße (51194838970).jpg'],
  shop: -1, open: true, top: 25.9, wall: '#cfcbc1', trim: '#d5d1c8', rough: '#cac6bc', base: '#b9b4aa', sashes: 'sash#5a4a42',
  lines: [
    { edges: [4], at: part(22.5, [1.6, 4.65, 7.7, 10.75, 13.8, 16.85, 20.35]), out: [[5.32, 7, 0.12]], rows: ROWS30([6]) },
    { edges: [3], at: [] },
    { edges: [2], at: [0.5], rows: ROWS30([0]) },
    { edges: [1], at: [] },
    { edges: [0], at: part(17.2, X30), out: [[4.37, 6, 0.12]], rows: ROWS30([5]) },
  ],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [7.75, 11.45], w: 1.2, lo: 8.25, hi: 10.5, frame: 0, sill: true, sash: [2, 1], face: 'rough', course: 0.42 },
    { y: [11.45, 16.2], w: 1.2, lo: 12.2, hi: 14.5, frame: 0.15, head: 'gable', frieze: 0.36, rise: 0.55, out: 0.44, sash: [2, 1], sill: true, apron: 'panel', face: 'joints', course: 0.5, len: 1.3 },
    { y: [16.2, 20.6], w: 1.15, lo: 16.85, hi: 19.0, frame: 0.14, head: 'slab', frieze: 0.16, out: 0.24, sash: [2, 1], sill: true, face: 'joints', course: 0.5, len: 1.3 },
    { y: [20.6, 25.8], w: 1.1, lo: 21.15, hi: 22.95, frame: 0.13, sash: [2, 1] },
  ],
  members: [
    { is: 'cornice', line: [0, 1, 2, 3, 4], y: [7.05, 7.8], d: 0.42, under: 'none' }, { is: 'cornice', line: [0, 1, 2, 3, 4], y: [10.85, 11.5], d: 0.4, under: 'teeth' }, { is: 'cornice', line: [0, 1, 2, 3, 4], y: [19.85, 20.65], d: 0.46, under: 'none' },
    { is: 'cornice', line: [0, 1, 2, 3, 4], y: [24.0, 25.9], d: 0.9, under: 'corbels', step: 0.72 },
    { is: 'quoins', line: 0, at: [5.44, 6.81], y: [11.5, 19.8], w: 0.8, h: 0.5, d: 0.1 }, { is: 'quoins', line: 4, at: [4.48, 5.83], y: [11.5, 19.8], w: 0.8, h: 0.5, d: 0.1 }, { is: 'quoins', line: 2, at: [-0.84, 0.84], y: [11.5, 19.8], w: 0.8, h: 0.5, d: 0.1 },
    { is: 'piece', name: 'kaerntner30side', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner30corner', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner30', line: 4, at: -1, y: 0 },
    // signs over the street
    ...signs(X30, 17.2, 4, [
      [12.0, 6.95, 0.1, { w: 3.4, h: 0.85, s: ['GIFTS', '& SOUVENIRS'], m: '#c9472f', ink: '#f3eee2', gap: 0.15 }],
      [0.25, 5.75, 0.1, { w: 1.35, h: 0.85, s: ['M'], m: '#4b2a63', ink: '#efeaf2', fill: 0.6, gap: 0.3 }],
    ]),
    { is: 'piece', name: 'kaerntner30signs', line: 4, at: -1, y: 0 },
    ...['side', 'corner', 'bay', 'step', ''].map((s, line) => ({ is: 'piece', name: `kaerntner30ground${s}`, line, at: -1, y: 0 }) as const),
  ],
};

/** number 6: two storeys of glass between granite piers, grey stone over them with columns before the three windows in the middle, dark eaves */
const N6: FrontPlan = {
  house: 'w110548895', photos: ['commons:Filiale Österreichische Werkstätten 2009.jpg', 'commons:Good morning, Vienna (22152083356).jpg'],
  shop: -1, open: true, top: 25.2, wall: '#a8a197', trim: '#ada69c', rough: '#a39c92', base: '#9b9187', sashes: 'sash#cfccc4',
  lines: [{ edges: [9], at: part(12.6, [1.9, 5.1, 6.5, 7.9, 10.95]) }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [3.5, 8.45], w: 3.6, lo: 5.25, hi: 7.15, frame: 0, sill: false, sash: [1, 0], sashes: 'sash#6f7274', wall: '#9b9187', at: part(12.6, [3.4, 6.55, 8.65, 10.8]), bays: { 1: { w: 2.0 }, 2: { w: 1.85 }, 3: { w: 1.75 } } },
    { y: [8.45, 12.6], w: 1.12, lo: 9.2, hi: 11.4, frame: 0, sill: false, sash: [2, 1], face: 'joints', course: 0.42, len: 9, bays: { 1: { w: 0.85 }, 3: { w: 0.85 } } },
    { y: [12.6, 17.2], w: 1.12, lo: 13.65, hi: 15.9, frame: 0, sill: false, sash: [2, 1], face: 'joints', course: 0.42, len: 9, bays: { 1: { w: 0.85 }, 3: { w: 0.85 } } },
    { y: [17.2, 20.9], w: 1.1, lo: 17.75, hi: 19.75, frame: 0.12, sill: true, sash: [2, 1], bays: { 0: { head: 'slab', frieze: 0.2, out: 0.34 }, 1: { w: 0.85 }, 3: { w: 0.85 }, 4: { head: 'slab', frieze: 0.2, out: 0.34 } } },
    { y: [20.9, 25.1], w: 1.08, lo: 21.45, hi: 23.4, frame: 0.12, sill: true, sash: [2, 1], bays: { 1: { w: 0.85 }, 3: { w: 0.85 } } },
  ],
  members: [
    { is: 'cornice', y: [7.95, 8.5], d: 0.42, under: 'none' }, { is: 'belt', y: [12.4, 12.65], d: 0.12 }, { is: 'belt', y: [17.0, 17.4], d: 0.3, teeth: true }, { is: 'belt', y: [20.9, 21.1], d: 0.1 },
    { is: 'quoins', at: [-0.83, 4.81], y: [8.5, 24.1], w: 0.62, h: 0.42, d: 0.08 },
    { is: 'piece', name: 'kaerntner6', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner6ground', at: -1, y: 0 },
  ],
};

/** number 4, the house with the blue "Eternit": warm plaster; the axes towards number 2 follow the five that are seen */
const X4 = range(8).map((i) => 2.15 + i * 1.97);
const N4: FrontPlan = {
  house: 'w110548906', photos: ['commons:Good morning, Vienna (22152083356).jpg'],
  shop: 4.3, top: 26.8, wall: '#cbb9a2', trim: '#d2c5b1', base: '#45423f', sashes: 'sash#cfccc4',
  lines: [{ edges: [0], at: part(18.1, X4) }],
  rows: [
    { y: [4.3, 8.5], w: 1.2, lo: 4.85, hi: 7.1, frame: 0, sill: false, sash: [1, 0], sashes: 'sash#a9a49b' },
    { y: [8.5, 12.5], w: 1.15, lo: 8.62, hi: 10.95, frame: 0, sill: false, sash: [2, 1] },
    { y: [12.5, 16.6], w: 1.15, lo: 12.6, hi: 14.95, frame: 0, sill: false, sash: [2, 1] },
    { y: [16.6, 20.2], w: 1.15, lo: 16.78, hi: 19.05, frame: 0, sill: false, sash: [2, 1] },
    { y: [20.2, 26.7], w: 1.15, lo: 21.4, hi: 24.0, arch: true, frame: 0, sill: true, sash: [2, 1] },
  ],
  members: [
    { is: 'cornice', y: [19.7, 20.4], d: 0.34, under: 'none' }, { is: 'belt', y: [24.6, 24.8], d: 0.08 }, { is: 'cornice', y: [25.6, 26.8], d: 0.62, under: 'none' },
    { is: 'piece', name: 'kaerntner4', at: -1, y: 0 },
  ],
};

/** number 8 on the corner of Kärntner Durchgang: seen are its two axes on the street and the first on the alley; the round corner follows them */
const X8 = [2.85, 4.85], W8 = range(13).map((i) => 2.2 + i * 2.68);
const N8: FrontPlan = {
  house: 'w110548899', photos: ['commons:Good morning, Vienna (22165574842).jpg', 'commons:Good morning, Vienna (22152083356).jpg', 'commons:Wien Zentrum ed 2009 PD a 20091007 032.JPG'],
  shop: 4.2, top: 25.4, wall: '#bfbcb5', trim: '#c3c0b9', rough: '#bbb8b1', base: '#a9a69f', sashes: 'sash#d9d8d3',
  lines: [
    { edges: [4], at: part(36.6, W8) },
    { edges: [3, 2, 1], at: [0.5], rows: { 0: { y: [4.2, 4.22], bays: { 0: null } }, ...Object.fromEntries(range(5, 1).map((i) => [i, null])) } },
    { edges: [0], at: part(6.4, X8), rows: { 0: { at: [], wall: '#8c9092' } } },
  ],
  rows: [
    { y: [4.2, 5.4], at: [] },
    { y: [5.4, 9.3], w: 1.1, lo: 5.95, hi: 8.2, frame: 0.13, sash: [2, 1], face: 'joints', course: 0.46, len: 9 },
    { y: [9.3, 13.1], w: 1.1, lo: 9.95, hi: 12.1, frame: 0.13, sash: [2, 1], face: 'joints', course: 0.46, len: 9 },
    { y: [13.1, 16.8], w: 1.1, lo: 13.75, hi: 15.85, frame: 0.13, sash: [2, 1], face: 'joints', course: 0.46, len: 9 },
    { y: [16.8, 20.5], w: 1.1, lo: 17.4, hi: 19.5, frame: 0.13, sash: [2, 1] },
    { y: [20.5, 25.3], w: 1.05, lo: 21.3, hi: 23.3, frame: 0.12, sash: [2, 1] },
  ],
  members: [
    { is: 'cornice', line: [0, 2], y: [4.95, 5.55], d: 0.36, under: 'none' }, { is: 'cornice', line: [0, 2], y: [9.1, 9.5], d: 0.3, under: 'none' }, { is: 'belt', line: [0, 2], y: [12.95, 13.2], d: 0.14 },
    { is: 'cornice', line: [0, 2], y: [20.35, 20.75], d: 0.3, under: 'none' }, { is: 'cornice', line: [0, 2], y: [24.0, 25.4], d: 0.78, under: 'blocks', step: 0.75 },
    { is: 'quoins', line: 2, at: [1.86], y: [9.5, 24.0], w: 0.42, h: 0.46, d: 0.06 },
    { is: 'piece', name: 'kaerntner8alley', at: -1, y: 0 }, { is: 'piece', name: 'kaerntner8corner', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'kaerntner8', line: 2, at: -1, y: 0 },
  ],
};

export const fronts: FrontPlan[] = [N3, N5, N7, N9, N11, N13, N17, N21, N25, N27, N35, N37, N39, N41, N43, N45, N47, N49, N12, N10, N26, N20, N22, N16, N14, N18, N28, N30, N4, N6, N8];

export const pieces: Pieces = {
  kaerntner35ground: own.ground35, kaerntner35groundside: own.groundSide35, kaerntner5: (p, o) => { own.house5(p, o); own.alyssum5(p); },
  kaerntner6ground: own.ground6, kaerntner5ground: own.ground5, kaerntner43ground: own.ground43, kaerntner47ground: own.ground47, kaerntner39ground: own.ground39, kaerntner39groundside: own.groundSide39,
  kaerntner30ground: own.ground30, kaerntner30groundside: own.groundSide30, kaerntner30groundcorner: own.groundCorner30, kaerntner30groundbay: own.groundBay30, kaerntner30groundstep: own.groundStep30,
  kaerntner30signs: (p) => own.planet(p, 12.0, 4.6, 0.15, 0.68), kaerntner37sign: (p) => own.mayr(p, 0.4, 5.85, 0.2),
  kaerntner41ground: own.ground41, kaerntner41groundside: own.groundSide41, kaerntner7ground: (p) => own.ground7(p, N7.rough ?? '#bdb6ab'), kaerntner28ground: own.ground28,
  kaerntner49ground: own.ground49, kaerntner49groundcorner: own.groundCorner49, kaerntner49groundside: own.groundSide49, kaerntner49groundend: own.groundEnd49,
  kaerntner4: (p, o) => own.house4(p, o, X4), kaerntner6: own.house6, kaerntner8: (p, o) => own.house8(p, o, X8), kaerntner8alley: (p, o) => own.house8(p, o, W8, true), kaerntner8corner: own.corner8,
  kaerntner3a: (p) => own.rails3(p, 31.2, 11), kaerntner3b: (p) => own.rails3(p, 3.4, 1, 2.6), kaerntner3c: (p) => own.rails3(p, 22.9, 8),
  kaerntner7: own.house7,
  kaerntner9: own.house9, kaerntner9corner: own.corner9,
  kaerntner11a: (p, o) => own.house11(p, o, L11a, [1.45, 5.7, 9.95, 14.2, 18.45, 22.7, 26.95], [3.02, 8.38, 11.52, 16.88, 20.02, 25.38]),
  kaerntner11b: (p, o) => own.house11(p, o, L11b, [1.74, 6.45, 11.16], [3.54, 9.36]),
  kaerntner11tower: own.tower11,
  kaerntner13: own.house13, kaerntner17: own.house17,
  kaerntner21: own.house21, kaerntner25a: (p) => own.house25(p, 7.9, 0.6), kaerntner25b: (p) => own.house25(p, 28.5, 0),
  kaerntner12side: (p, o) => own.side12(p, o, 26.35, K12, bays12(K12)), kaerntner12: (p, o) => own.house12(p, o, 26.9, X12, bays12(X12), true), kaerntner10: own.corner10,
  kaerntner26: (p, o) => { own.house26(p, o, 17.19, X26, [7.05, 15.2], [0.45, 5.0, 9.1, 13.18], [15.2, 11.15, 7.05, 2.95]); own.lobmeyr(p, 7.05); }, kaerntner26tower: own.tower26,
  kaerntner26side: (p, o) => own.house26(p, o, 22.8, W26, [2.6, 10.9, 19.2], [4.68, 8.83, 12.98, 17.13, 21.3], [2.6, 6.75, 10.9, 15.05]),
  kaerntner20west: (p, o) => own.side20(p, o, 6.9, [[5.5, 1.75]], [2.05, 5.5], 1), kaerntner20: own.corner20, kaerntner20side: (p, o) => own.side20(p, o, 18.9, [[1.8, 1.75], [17.1, 1.75]], W20, -1), kaerntner20end: (p, o) => own.side20(p, o, 12.2, [[3.4, 2.7]], [3.4, 8.05, 10.75], 0),
  kaerntner14market: east.market14n, kaerntner16market: east.market16, kaerntner16south: east.side16n, kaerntner18market: east.market18, kaerntner22market: east.market22,
  kaerntner22: own.house22, kaerntner16: own.house16,
  kaerntner18side: (p, o) => own.side18(p, o, 20.8, [2.4, 18.4], [5.8, 8.87, 11.93, 15.0], true), kaerntner18corner: (p) => own.corner18(p), kaerntner18: (p, o) => own.side18(p, o, 24.3, [2.9], [6.6, 9.75, 12.9, 16.05, 19.2, 22.35], false),
  kaerntner28: own.house28, kaerntner30side: (p, o) => own.side30(p, o, 22.5, [1.6, 4.65, 7.7, 10.75, 13.8, 16.85, 20.35], [20.35]), kaerntner30corner: (p, o) => own.side30(p, o, 5.8, [2.9], [2.9]), kaerntner30: (p, o) => own.side30(p, o, 17.2, X30, [14.85]),
  kaerntner27side: own.weltstadtSide, kaerntner27: own.weltstadt, kaerntner27south: own.weltstadtSouth,
  kaerntner37: own.house37, kaerntner39: own.house39, kaerntner39side: own.side39,
  kaerntner41: own.house41, kaerntner41side: own.side41, kaerntner43: own.house43, kaerntner45: own.house45, kaerntner45side: own.side45, kaerntner47: own.house47,
  kaerntner49: (p, o) => own.side49(p, o, 16.3, X49, [0.75, 3.58, 6.33, 9.08, 11.83], [12.6, 15.35], [4.6, 8.8]), kaerntner49corner: own.corner49,
  kaerntner49side: (p, o) => { own.side49(p, o, 24.7, W49, [4.77, 7.52, 10.27, 13.02, 15.77, 18.52, 21.27, 24.0], [0.95, 3.95], [7.4, 11.6]); own.sign49(p); },
  kaerntner49end: (p, o) => own.side49(p, o, 4.7, [1.13, 3.76], [2.45], [4.45], null),
};

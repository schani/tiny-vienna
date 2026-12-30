import { type FrontPlan, type Pieces } from '../plan';
import * as east from './albertinaplatzEast';
import * as north from './albertinaplatzNorth';
import * as own from './albertinaplatzPieces';
import { house3g } from './albertinaplatzSouth';

/** The houses round Albertinaplatz, in Führichgasse, Tegetthoffstraße and Gluckgasse that have no model of their own, read off photographs; see ../README.md. */

const range = (n: number, from = 0): number[] => Array.from({ length: n }, (_, i) => i + from);
/** metres along a front of length `l` as places 0 to 1 */
const part = (l: number, xs: number[]): number[] => xs.map((x) => x / l);


/** Tegetthoffstraße 7, once the insurers Riunione Adriatica: cream stucco, dark green windows in flat strips, curved consoles under the eaves, the copper dome with the globe on the round corner */
const F7 = 29.4, C7 = 3.55, T7 = 31.85, M7 = 33.25, FX7 = range(10).map((i) => 1.45 + i * 2.94), TX7 = range(10).map((i) => 4.0 + i * 2.94), MX7 = range(11).map((i) => 1.4 + i * 3.04);
const T7N: FrontPlan = {
  house: 'r1541468', photos: ['commons:Riunione Adriatica di Sicurtá (26754) IMG 1442.jpg', 'commons:Riunione, Vienna June 2006 609.jpg', 'commons:Wien-Albertinaplatz 02.JPG', 'commons:Wien - Former office of the Riunione Adriatica di Sicurtà (43748737955).jpg', 'commons:Wien - Former office of the Riunione Adriatica di Sicurtà (44657960311).jpg', 'commons:Wien Innere Stadt Albertinaplatz 043.jpg', 'commons:Führichgasse 02.jpg'],
  shop: -1, open: true, bare: range(19, 5), top: 26.1, clear: 33, parts: ['w1039294126'], wall: '#d9d5c9', trim: '#dcd8cd', base: '#d9d5c9', sashes: 'sash#2c4842',
  lines: [
    { edges: [5], at: part(F7, FX7) }, { edges: [6, 7], at: [0.5] }, { edges: [8, 9], at: part(T7, TX7) },
    { edges: range(13, 10), at: [] }, { edges: [23], at: part(M7, MX7) },
  ],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.65, 8.2], w: 1.33, lo: 5.4, hi: 7.3, frame: 0, sill: false, sash: [1, 1], face: 'joints', course: 0.55, len: 9 },
    { y: [8.2, 12.6], w: 1.33, lo: 9.12, hi: 11.55, frame: 0, sill: false, sash: [1, 1] },
    { y: [12.6, 16.9], w: 1.33, lo: 13.4, hi: 15.8, frame: 0, sill: false, sash: [1, 1] },
    { y: [16.9, 20.6], w: 1.33, lo: 17.6, hi: 19.75, frame: 0, sill: false, sash: [1, 1] },
    { y: [20.6, 25.5], w: 1.33, lo: 21.85, hi: 23.7, frame: 0, sill: false, sash: [1, 1] },
  ],
  members: [
    { is: 'belt', line: [0, 1, 2, 4], y: [4.66, 5.32], d: 0.16 }, { is: 'cornice', line: [0, 1, 2, 4], y: [8.12, 9.06], d: 0.36, under: 'none' }, { is: 'cornice', line: [0, 1, 2, 4], y: [21.14, 21.84], d: 0.36, under: 'none' }, { is: 'cornice', line: [0, 1, 2, 4], y: [24.12, 25.6], d: 1.05, under: 'blocks', step: 0.6 },
    { is: 'piece', name: 'apl7f', at: -1, y: 0 }, { is: 'piece', name: 'apl7c', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'apl7t', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'apl7corner', line: 3, at: -1, y: 0 }, { is: 'piece', name: 'apl7m', line: 4, at: -1, y: 0 },
  ],
};

/** Führichgasse 8, corner of Tegetthoffstraße: the Café Tirolerhof, ochre, red windows, balcony and pyramid roof on the cut corner */
const F8 = 21.6, E8 = 15.0, FX8 = [1.6, 4.75, 7.75, 10.75, 13.75, 16.75, 19.8], EX8 = [1.75, 4.8, 7.7, 10.6, 13.4];
const F8N: FrontPlan = {
  house: 'r2480042', photos: ['commons:Führichgasse 10.jpg', 'commons:Wien Café Tirolerhof.jpg', 'commons:Tirolerhof Café.jpg', 'commons:Wien 01 Tegetthoffstraße a.jpg'],
  shop: -1, open: true, bare: [6, 7, 8], top: 25.5, wall: '#c3ac86', trim: '#c7b18d', rough: '#c1aa84', base: '#b9a47d', sashes: 'sash#5f2a24',
  lines: [
    { edges: [8], at: part(F8, FX8), rows: { 3: { bays: { 0: { head: 'swung' }, 6: { head: 'swung' } } } } },
    { edges: [7], at: [0.5], out: [[-1, 1, 0.22]], rows: {
      1: { w: 1.95, hi: 7.0, sash: [2, 1] }, 2: { w: 1.4, lo: 7.95, hi: 10.0 }, 3: { w: 2.1, lo: 11.45, hi: 14.4, head: 'none', posts: undefined, apron: undefined, sash: [3, 2] }, 4: { w: 1.95, lo: 16.9, hi: 19.1, head: 'none', apron: undefined, sash: [3, 1] }, 5: { w: 1.4, lo: 21.2, hi: 23.1, head: 'none', sash: [3, 1] },
    } },
    { edges: [6], at: part(E8, EX8), rows: { 3: { bays: { 0: { head: 'swung' } } } } },
  ],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.9, 7.55], w: 1.3, lo: 5.12, hi: 6.95, arch: true, frame: 0, sill: false, face: 'rough', course: 0.44, len: 1.15, deep: 0.08, sash: [2, 1] },
    { y: [7.55, 11.4], w: 1.2, lo: 8.0, hi: 9.95, frame: 0.1, sill: true, face: 'rough', course: 0.4, len: 0.8, deep: 0.06, sash: [2, 1] },
    { y: [11.4, 16.2], w: 1.25, lo: 11.95, hi: 14.35, head: 'gable', frieze: 0.42, rise: 0.55, out: 0.4, carved: true, posts: 'pilasters', apron: 'panel', sash: [2, 2] },
    { y: [16.2, 20.3], w: 1.2, lo: 16.95, hi: 19.0, head: 'slab', frieze: 0.3, out: 0.3, frame: 0.2, apron: 'panel', sash: [2, 2] },
    { y: [20.3, 25.45], w: 1.15, lo: 20.95, hi: 22.75, arch: true, head: 'key', frame: 0.2, sill: false, sash: [2, 1] },
  ],
  members: [
    { is: 'cornice', y: [7.32, 7.66], d: 0.2, under: 'none' }, { is: 'cornice', line: [0, 2], y: [10.72, 11.42], d: 0.42, under: 'corbels', step: 0.75 }, { is: 'belt', y: [16.15, 16.38], d: 0.13 }, { is: 'belt', y: [20.05, 20.2], d: 0.1 }, { is: 'cornice', y: [20.42, 20.76], d: 0.2, under: 'none' },
    { is: 'cornice', line: [0, 2], y: [23.9, 25.5], d: 0.95, under: 'corbels', step: 0.75 }, { is: 'frieze', line: 0, y: [23.45, 23.85], motif: 'tendril', step: 1.5 }, { is: 'frieze', line: 2, y: [23.45, 23.85], motif: 'tendril', step: 1.5 },
    { is: 'awning', line: 0, over: [0.72, 2.5], y: 3.74, awning: { m: '#ddd6c6', d: 1.5, drop: 0.55, valance: 0.24, cut: 'scallops', s: 'Café Tirolerhof', ink: '#3a3531' } }, { is: 'awning', line: 0, over: [2.55, 4.45], y: 3.74, awning: { m: '#ddd6c6', d: 1.5, drop: 0.55, valance: 0.24, cut: 'scallops', s: 'Café Tirolerhof', ink: '#3a3531' } }, { is: 'awning', line: 0, over: [4.5, 6.45], y: 3.74, awning: { m: '#ddd6c6', d: 1.5, drop: 0.55, valance: 0.24, cut: 'scallops', s: 'Café Tirolerhof', ink: '#3a3531' } },
    { is: 'awning', line: 1, at: [0], w: 3.4, y: 3.74, awning: { m: '#ddd6c6', d: 1.2, drop: 0.45, valance: 0.24, cut: 'scallops', s: 'Café Tirolerhof', ink: '#3a3531' } },
    { is: 'piece', name: 'apl8f', at: -1, y: 0 }, { is: 'piece', name: 'apl8c', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'apl8t', line: 2, at: -1, y: 0 },
  ],
};

/** Führichgasse 10, The Guest House Vienna: white slabs, by turns small windows and glass boxes, bronze panels below */
const F10 = 19.7, FX10 = range(7).map((i) => 1.72 + i * 2.71);
const F10N: FrontPlan = {
  house: 'w108594018', photos: ['commons:Führichgasse 11.jpg', 'commons:Führichgasse 12.jpg', 'commons:Lobkowitzplatz1.jpg'],
  shop: -1, open: true, bare: [7], top: 25.4, wall: '#d9d7d0', trim: '#d9d7d0', base: '#d9d7d0', sashes: 'metal#5a5045',
  lines: [{ edges: [7], at: part(F10, FX10) }],
  rows: [{ y: [-1, -0.9], at: [] }, ...range(6).map((k) => ({ y: [north.FLOOR10(k), k === 5 ? 25.3 : north.FLOOR10(k + 1)] as [number, number], w: 1.14, lo: north.FLOOR10(k) + 0.72, hi: north.FLOOR10(k) + 2.28, frame: 0, sill: false, sash: [1, 1] as [number, number], bays: Object.fromEntries(range(7).filter((i) => north.boxed(i, k)).map((i) => [i, null])) }))],
  members: [
    { is: 'piece', name: 'apl10', at: -1, y: 0 }, ...[0, 1, 2, 3].map((i) => ({ is: 'awning' as const, at: [i], w: 2.1, y: 3.42, z: 0.1, awning: { m: '#35513f', d: 1.0, drop: 0.55, valance: 0.18 } })),
    { is: 'banner', at: [0.5], y: 7.3, z: 0.1, banner: { m: '#7c2f2a', w: 0.85, h: 2.9, s: 'THE GH VIENNA', ink: '#e6dccb', held: true } }, { is: 'banner', at: [5.5], y: 7.3, z: 0.1, banner: { m: '#7c2f2a', w: 0.85, h: 2.9, s: 'THE GH VIENNA', ink: '#e6dccb', held: true } },
  ],
};

/** Lobkowitzplatz 1, corners of Führichgasse and Gluckgasse, house of the insurers Grazer Wechselseitige: honey yellow, a round tower with a dome, half columns and an iron balcony towards the square */
const G12 = 25.5, L12 = 43.2, F12 = 25.0, GX12 = range(8).map((i) => 2.45 + i * 2.94), LX12 = range(11).map((i) => 3.85 + i * 3.55), FX12 = range(8).map((i) => 2.3 + i * 2.92);
const L12N: FrontPlan = {
  house: 'r1541999', photos: ['commons:Lobkowitzplatz 1 - Vienna.jpg', 'commons:Lobkowitzplatz 1 in Vienna, 2022-02-20, 165028A.jpg', 'commons:Lobkowitzplatz1.jpg', 'commons:Führichgasse 12.jpg', 'commons:Wohn- und Geschäftshaus (40773) IMG 1445.jpg', 'commons:Gluckgasse 02.JPG', 'commons:Door Lobkowitzplatz 1, Vienna 01.jpg'],
  shop: -1, open: true, bare: range(15, 3), top: 25.1, clear: 27.7, wall: '#ccb088', trim: '#cfb48f', rough: '#c9ad85', base: '#ccb088', sashes: 'sash#6f8b80',
  lines: [
    { edges: [3], at: part(G12, GX12) }, { edges: [4], at: part(L12, LX12), rows: { 1: { w: 1.4 }, 2: { lo: 10.75, w: 1.15, apron: undefined }, 3: { w: 1.15, apron: undefined } } },
    { edges: range(12, 5), at: [] }, { edges: [17], at: part(F12, FX12) },
  ],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.9, 10.2], w: 1.15, lo: 6.5, hi: 8.5, frame: 0, sill: true, face: 'bands', course: 0.52, sash: [2, 1] },
    { y: [10.2, 15.1], w: 1.1, lo: 11.2, hi: 13.75, frame: 0.26, sill: true, apron: 'panel', sash: [2, 2] },
    { y: [15.1, 19.8], w: 1.1, lo: 16.2, hi: 18.4, frame: 0.26, sill: true, apron: 'panel', sash: [2, 2] },
    { y: [19.8, 25.05], w: 1.0, lo: 20.75, hi: 22.65, frame: 0.16, sill: false, sash: [2, 2] },
  ],
  members: [
    { is: 'belt', line: [0, 3], y: [4.9, 5.08], d: 0.1 }, { is: 'cornice', line: [0, 3], y: [9.75, 10.3], d: 0.28, under: 'none' }, { is: 'cornice', line: [0, 3], y: [14.5, 15.0], d: 0.34, under: 'none' }, { is: 'cornice', line: [0, 3], y: [19.25, 19.75], d: 0.34, under: 'none' },
    { is: 'belt', line: [0, 1, 3], y: [23.68, 23.86], d: 0.08 }, { is: 'cornice', line: [0, 1, 3], y: [23.95, 25.1], d: 0.92, under: 'blocks', step: 0.46 },
    { is: 'piece', name: 'apl12g', at: -1, y: 0 }, { is: 'piece', name: 'apl12l', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'apl12t', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'apl12f', line: 3, at: -1, y: 0 },
    { is: 'sign', line: 3, at: 5.5, y: 4.0, z: 0.08, sign: { w: 1.1, h: 0.6, s: ['GEMMA'], m: '#a5332e', ink: '#ece7db', rim: true } },
    ...[0, 1, 2].map((i) => ({ is: 'awning' as const, line: 3, at: [i], w: 1.7, y: 4.4, z: 0.08, awning: { m: '#2b3350', d: 0.5, drop: 0.35, valance: 0.18, s: 'FREYWILLE', ink: '#e4e2da' } })),
  ],
};

/** Tegetthoffstraße 3 and 5 with the corner of Führichgasse: white, double columns between round hoods; Führichgasse 4 next to it is by the same builder, in ochre with flat pilasters */
const rows35 = (white: boolean): FrontPlan['rows'] => [
  { y: [-1, -0.9], at: [] },
  { y: [6.4, 10.5], w: 1.1, lo: 7.2, hi: 9.3, frame: 0.08, sill: true, face: 'rough', course: 0.41, len: 0.78, deep: 0.07, sash: [2, 1] },
  { y: [10.5, 15.4], w: 1.2, lo: 11.3, hi: 13.85, head: 'segment', frieze: 0.4, rise: 0.5, out: 0.5, frame: 0.14, sill: true, sash: [2, 2] },
  { y: [15.4, 19.6], w: 1.12, lo: 15.95, hi: 18.05, head: 'slab', frieze: 0.26, out: 0.3, frame: 0.18, sill: true, face: white ? 'joints' : 'plain', course: 0.55, len: 1.4, sash: [2, 2] },
  { y: [19.6, 24.7], w: 1.05, lo: 20.3, hi: 21.95, frame: 0.17, sill: false, sash: [2, 1] },
];
const members35 = (line: number[], teeth: number): FrontPlan['members'] => [
  { is: 'cornice', line, y: [9.95, 10.75], d: 0.5, under: 'none' }, { is: 'cornice', line, y: [19.25, 19.95], d: 0.36, under: 'none' }, { is: 'cornice', line, y: [23.3, 24.7], d: 0.95, under: 'blocks', step: teeth },
];
const E5 = 28.5, S5 = 30.6, EX5 = [2.3, 5.9, 8.8, 11.7, 14.6, 17.5, 20.4, 24.2], SX5 = range(9).map((i) => 4.1 + i * 3.02);
const T5N: FrontPlan = {
  house: 'r1541577', photos: ['commons:Wien Tegetthoffstraße Baustelle November 2019-4723.jpg', 'commons:Führichgasse 09.jpg', 'commons:Wien 01 Tegetthoffstraße a.jpg', 'commons:Wien, Fiaker in der Tegetthoffstraße.JPG', 'commons:Führichgasse 02.jpg'],
  shop: -1, open: true, bare: [14, 15, 0], top: 24.7, wall: '#cfcabe', trim: '#d3cfc4', rough: '#cdc8bc', base: '#cfcabe', sashes: 'sash#4a382f',
  lines: [{ edges: [14], at: part(E5, EX5) }, { edges: [15], at: [] }, { edges: [0], at: part(S5, SX5) }], rows: rows35(true),
  members: [...members35([0, 2], 0.62), { is: 'piece', name: 'apl5e', at: -1, y: 0 }, { is: 'piece', name: 'apl5c', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'apl5s', line: 2, at: -1, y: 0 },
    { is: 'sign', line: 2, at: 0.62, y: 5.3, z: 0.1, sign: { w: 1.9, h: 0.95, s: ['FÜHRICH', 'RESTAURANT'], m: '#8c2a26', ink: '#efe9dc', rim: true } }, { is: 'sign', line: 2, at: 4.5, y: 5.0, z: 0.1, sign: { w: 1.5, h: 0.8, s: ['LUDWIG', 'REITER'], m: '#2f4035', ink: '#e8e2d0' } }, { is: 'sign', line: 0, at: 0.5, y: 4.4, z: 0.1, sign: { w: 1.3, h: 1.3, s: ['APOTHEKE'], m: 'glow#e9efe9', ink: '#2f7a4c', rim: true } },
    ...[1, 2].map((i) => ({ is: 'awning' as const, line: 2, at: [i], w: 2.3, y: 3.75, z: 0.1, awning: { m: '#7e2a26', d: 1.5, drop: 0.8, valance: 0.25, s: 'RESTAURANT FÜHRICH', ink: '#ece2cf' } })), { is: 'awning', line: 0, at: [4], w: 2.5, y: 3.3, z: 0.1, awning: { m: '#d8d2c4', d: 1.2, drop: 0.45, valance: 0.2 } },
  ],
};
const L4 = 21.9, X4 = range(7).map((i) => 1.75 + i * 3.06);
const F4N: FrontPlan = {
  house: 'r2498392', photos: ['commons:Führichgasse 08.jpg', 'commons:Führichgasse 09.jpg', 'commons:Führichgasse 02.jpg'],
  shop: -1, open: true, bare: [5], top: 24.9, wall: '#c9bb9d', trim: '#ccc0a4', rough: '#c6b899', base: '#c9bb9d', sashes: 'sash#453229',
  lines: [{ edges: [5], at: part(L4, X4) }], rows: rows35(false),
  members: [...members35([0], 0.55), { is: 'piece', name: 'apl4', at: -1, y: 0 }, { is: 'awning', at: [2], w: 2.2, y: 5.1, z: 0.1, awning: { m: '#ddd6c4', d: 1.5, drop: 2.0, valance: 0.2 } }, { is: 'sign', at: 4.95, y: 5.2, z: 0.12, sign: { w: 1.6, h: 1.0, s: ['BLING', 'MY PHONE'], m: '#26272b', ink: '#eceae4' } }, { is: 'sign', at: 0.5, y: 4.9, z: 0.12, sign: { w: 1.5, h: 0.7, s: ['MAZBANI'], m: '#4a2a22', ink: '#e4c98a' } }],
};

/** Gluckgasse 1, corner of Tegetthoffstraße 6: pale grey, giant pilasters in courses, the tailor Höllwarth on the ground floor */
const E1 = 17.5, N1 = 25.1, EX1 = [2.45, 5.6, 8.75, 11.9, 15.05], NX1 = [2.45, 6.5, 9.52, 12.55, 15.58, 18.6, 22.65];
const row1 = { frame: 0.14, sill: true } as const;
const G1N: FrontPlan = {
  house: 'r2480043', photos: ['commons:Gluckgasse 03.JPG', 'commons:Wien 01 Gluckgasse a.jpg', 'commons:Wien Tegetthoffstraße Baustelle November 2019-4723.jpg'],
  shop: -1, open: true, bare: [5, 6], top: 25.3, wall: '#cfccc3', trim: '#d3d0c8', rough: '#cbc8bf', base: '#cfccc3', sashes: 'sash#d5d3cc',
  lines: [{ edges: [6], at: part(E1, EX1), rows: { 2: { bays: { 2: { w: 1.35, hi: 11.75, head: 'none' } } } } }, { edges: [5], at: part(N1, NX1) }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.3, 8.5], w: 0.95, lo: 5.6, hi: 7.15, ...row1, face: 'bands', course: 0.47, sash: [2, 1] },
    { y: [8.5, 12.9], w: 1.15, lo: 9.3, hi: 11.55, arch: true, head: 'slab', frieze: 0.3, out: 0.36, ...row1, sash: [2, 1] },
    { y: [12.9, 17.2], w: 1.05, lo: 13.35, hi: 15.05, ...row1, sash: [2, 1] },
    { y: [17.2, 20.3], w: 0.98, lo: 17.55, hi: 19.0, arch: true, head: 'slab', frieze: 0.22, out: 0.26, ...row1, sash: [2, 1] },
    { y: [20.3, 25.25], w: 1.0, lo: 20.6, hi: 22.1, frame: 0.12, sill: false, sash: [2, 1] },
  ],
  members: [
    { is: 'cornice', y: [8.02, 8.76], d: 0.45, under: 'none' }, { is: 'cornice', y: [16.6, 17.36], d: 0.42, under: 'blocks', step: 0.48 }, { is: 'cornice', y: [23.7, 25.3], d: 0.85, under: 'blocks', step: 0.55 },
    { is: 'balcony', line: 0, at: [2], w: 4.0, y: 8.78, d: 1.1, rail: 'scroll' }, { is: 'piece', name: 'apl1e', at: -1, y: 0 }, { is: 'piece', name: 'apl1n', line: 1, at: -1, y: 0 },
    ...[0, 1, 3, 4].map((i) => ({ is: 'awning' as const, line: 0, at: [i], w: i % 4 ? 2.0 : 2.5, y: 3.95, z: 0.1, awning: { m: '#c6cace', d: 1.35, drop: 1.15, valance: 0.22, s: i === 4 ? 'HÖLLWARTH' : undefined, ink: '#2f4438' } as const })), ...[0, 1, 2, 3, 4, 5].map((i) => ({ is: 'awning' as const, line: 1, at: [i], w: i ? 1.8 : 2.6, y: 3.95, z: 0.1, awning: { m: '#c6cace', d: 1.3, drop: 1.1, valance: 0.22, s: i ? undefined : 'HÖLLWARTH', ink: '#2f4438' } as const })),
    { is: 'flag', line: 0, at: [1.55], y: 9.6, z: 0.2, flag: { m: ['#dcdad4'], pole: 2.6, rise: 40, w: 1.8, h: 1.7, inner: 1.2 } },
  ],
};

/** Gluckgasse 2, corner of Tegetthoffstraße 4: pale green with white, round corner; two storeys of black glass of a bank under it */
const N2 = 20.8, E2 = 17.7, NX2 = [2.3, 6.2, 9.0, 11.8, 14.6, 18.55], EX2 = [2.25, 5.9, 8.75, 11.6, 15.35];
const G2N: FrontPlan = {
  house: 'w108670398', photos: ['commons:Gluckgasse 04.JPG', 'commons:Gluckgasse 03.JPG', 'commons:Wien 01 Gluckgasse a.jpg', 'commons:Gluckgasse 07.JPG'],
  shop: -1, open: true, bare: range(4, 9), top: 28.1, wall: '#b7bfb0', trim: '#d2d1c8', base: '#b7bfb0', sashes: 'sash#3a322c',
  lines: [{ edges: [12], at: part(N2, NX2) }, { edges: [11, 10], at: [] }, { edges: [9], at: part(E2, EX2) }],
  rows: [
    { y: [-1, -0.9], at: [] }, { y: [8.8, 12.9], w: 1.3, lo: 9.4, hi: 11.9, arch: true, frame: 0, sill: true, face: 'bands', course: 0.52, sash: [2, 1] },
    { y: [12.9, 16.7], w: 1.2, lo: 13.55, hi: 15.75, frame: 0, sill: false, sash: [2, 1] }, { y: [16.7, 20.3], w: 1.2, lo: 17.35, hi: 19.55, frame: 0, sill: false, sash: [2, 1] }, { y: [20.3, 28.0], w: 1.2, lo: 21.15, hi: 23.45, frame: 0, sill: false, sash: [2, 1] },
  ],
  members: [{ is: 'cornice', line: [0, 2], y: [26.3, 28.1], d: 0.9, under: 'none' }, { is: 'piece', name: 'apl2n', at: -1, y: 0 }, { is: 'piece', name: 'apl2c', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'apl2e', line: 2, at: -1, y: 0 }],
};

/** Tegetthoffstraße 1: white, columns over two storeys beside the outer windows, balconies on rolled consoles, twin windows between */
const L1 = 16.1, X1E = [2.0, 14.1], X1M = [6.0, 10.1], X1 = [2.0, 6.0, 10.1, 14.1], ends1 = (o: object): Record<string, object> => ({ 0: o, 3: o });
const T1N: FrontPlan = {
  house: 'w108563178', photos: ['commons:Wien Tegetthoffstraße Baustelle November 2019-4723.jpg', 'commons:Wien, Fiaker in der Tegetthoffstraße.JPG'],
  shop: -1, open: true, bare: [2], top: 25.4, wall: '#d0cdc6', trim: '#d4d1cb', base: '#d0cdc6', sashes: 'sash#4b362c',
  lines: [{ edges: [2], at: part(L1, X1) }],
  rows: [
    { y: [-1, -0.9], at: [] }, { y: [3.9, 6.9], at: part(L1, [1.45, 2.75, 5.0, 7.0, 9.1, 11.1, 13.35, 14.65]), w: 0.95, lo: 4.4, hi: 6.35, frame: 0.1, sill: true, sash: [2, 1] },
    { y: [6.9, 10.3], w: 2.6, lo: 7.2, hi: 9.75, frame: 0.12, sill: false, sash: [4, 1], bays: ends1({ w: 0.85, lo: 7.35, hi: 9.4, sash: [2, 1] }) },
    { y: [10.3, 15.0], w: 2.4, parts: 2, post: 0.3, lo: 11.6, hi: 13.8, frame: 0.14, sill: true, sash: [2, 1], bays: ends1({ w: 0.95, parts: 1, lo: 10.6 }) }, { y: [15.0, 19.2], w: 2.4, parts: 2, post: 0.3, lo: 15.6, hi: 17.8, frame: 0.14, sill: true, sash: [2, 1], bays: ends1({ w: 0.95, parts: 1 }) },
    { y: [19.2, 25.35], w: 2.3, parts: 2, post: 0.28, lo: 20.35, hi: 22.35, arch: true, frame: 0.14, sill: true, sash: [2, 1], bays: ends1({ w: 0.95, parts: 1 }) },
  ],
  members: [{ is: 'cornice', y: [19.2, 20.0], d: 0.5, under: 'none' }, { is: 'cornice', y: [23.35, 24.2], d: 0.6, under: 'teeth' }, { is: 'belt', y: [25.1, 25.4], d: 0.16 }, { is: 'piece', name: 'apl1t', at: -1, y: 0 }],
};

/** Gluckgasse 4, back of the Capuchins' monastery: two blocks of grey plaster and between them the wall of the yard, which the city's data leave open */
const W4 = 7.4, B4 = 7.16, Y4 = 14.55;
const G4N: FrontPlan = {
  house: 'w108670402', photos: ['commons:Gluckgasse 07.JPG', 'commons:Wien 01 Gluckgasse a.jpg'], shop: -1, open: true, bare: [41, 37], top: 12.55, wall: '#aaa79f', trim: '#b3a88c', base: '#aaa79f',
  lines: [{ edges: [41], at: [] }, { edges: [37], at: [] }], rows: [{ y: [-1, -0.9], at: [] }], members: [{ is: 'piece', name: 'apl4w', at: -1, y: 0 }, { is: 'piece', name: 'apl4e', line: 1, at: -1, y: 0 }],
};

/** Gluckgasse 3, built 1884: brown brick in stone frames below, rose plaster above; in the middle a curved balcony, two giants and the year */
const L3 = 18.8, X3 = [2.1, 4.37, 6.64, 9.4, 12.16, 14.43, 16.7];
const G3N: FrontPlan = {
  house: 'w108594019', photos: ['commons:Gluckgasse 06.JPG', 'commons:Gluckgasse 05.JPG'],
  shop: -1, open: true, bare: [3], top: 27.5, wall: '#ceb6aa', trim: '#cbc4b7', base: '#b8b0a2', sashes: 'sash#3a2c2b',
  lines: [{ edges: [3], at: part(L3, X3) }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.6, 8.0], w: 1.12, lo: 4.9, hi: 7.0, frame: 0.12, sill: true, wall: '#b8b0a2', trim: '#b8b0a2', sash: [2, 2], bays: { 3: { w: 1.0, frame: 0.16 } } },
    { y: [8.0, 12.9], w: 1.02, lo: 8.84, hi: 11.35, arch: true, frame: 0, sill: true, wall: '#b8b0a2', trim: '#b8b0a2', sash: [2, 2], bays: { 3: { w: 1.26, lo: 8.3, hi: 11.5, sill: false } } },
    { y: [12.9, 17.7], w: 1.0, lo: 13.5, hi: 15.78, arch: true, head: 'segment', frieze: 0.62, rise: 0.42, out: 0.42, frame: 0.2, sill: true, sash: [2, 2], bays: { 3: { w: 1.05, lo: 13.55, hi: 15.85, head: 'none', frame: 0 } } },
    { y: [17.7, 22.0], w: 0.86, lo: 18.0, hi: 19.9, head: 'slab', frieze: 0.82, out: 0.34, frame: 0.2, sill: true, sash: [2, 2], bays: { 3: { w: 0.95, lo: 18.3, hi: 20.0, head: 'segment', frieze: 0.75, rise: 0.36 } } },
    { y: [22.0, 27.45], w: 0.92, lo: 22.42, hi: 23.95, frame: 0.12, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [7.55, 8.05], d: 0.3, under: 'none', m: '#b8b0a2' }, { is: 'cornice', y: [12.38, 12.92], d: 0.34, under: 'none', m: '#b8b0a2' }, { is: 'belt', y: [22.0, 22.32], d: 0.14 }, { is: 'cornice', y: [26.2, 27.5], d: 0.85, under: 'teeth' }, { is: 'piece', name: 'apl3g', at: -1, y: 0 },
    { is: 'sign', at: 6.75, y: 4.55, z: 0.1, sign: { w: 1.15, h: 1.15, s: ['SCHÜTZ', 'FINE ART'], m: '#1f2022', ink: '#c0573a' } }],
};

export const fronts: FrontPlan[] = [T7N, F8N, F10N, L12N, T5N, F4N, G1N, G2N, T1N, G4N, G3N];

export const pieces: Pieces = {
  apl7f: (p) => {
    own.side7(p, F7, FX7, 0.05, F7 - 0.05); own.parapet7(p, 0, F7, [0.3, 5, 9.8, 14.7, 19.6, 24.4, F7 - 0.3]); own.sheets7(p, 0, F7 + 0.4, 0, 3, [6, 13, 20]);
    own.shops7(p, F7, [{ a: 0.6, b: 9.2, shop: { kind: 'cafe', from: 0.6, width: 8.6, seed: 0.3 }, board: '#2e3331' }, { a: 9.9, b: 18.7, shop: { kind: 'fashion2', from: 9.9, width: 8.8, seed: 0.6 }, board: '#35302b' }, { a: 19.4, b: 28.6, shop: { kind: 'generic', from: 19.4, width: 9.2, seed: 0.8 }, board: '#2b2d2c' }]);
  },
  apl7c: (p) => own.chamfer7(p, C7),
  apl7t: (p) => {
    own.side7(p, T7, TX7, 2.95, T7 - 0.1); own.blind(p, 1.5, 2.6, ['INTERNATIONALE', 'UNFALL UND', 'SCHADENS', 'VERSICHERUNGS', 'GESELLSCHAFT']); own.parapet7(p, 0, T7 + 0.4, [0.3, 5.1, 10.2, 15.4, 20.6, 25.8, T7]); own.sheets7(p, -0.4, T7 + 1.6, 3, 0, [8, 14, 20, 25]);
    own.shops7(p, T7, [
      { a: 2.95, b: 5.3, shop: { kind: 'cafe', from: 2.95, width: 2.35, seed: 0.2 }, board: '#8d2a28', ink: '#e6d9bd', s: 'SCHOKOV', panes: 2 }, { a: 5.6, b: 14.0, shop: { kind: 'sweets', from: 5.6, width: 8.4, seed: 0.35 }, board: '#241f1c', ink: 'metal#c79a35', s: 'ALFRED MÜLLER', door: 3 },
      { a: 14.4, b: 22.7, shop: { kind: 'bank', from: 14.4, width: 8.3, seed: 0.5 }, board: '#27465f', ink: '#c9473f', s: 'BTV' }, { a: 23.0, b: 25.8, shop: { kind: 'sweets', from: 23.0, width: 2.8, seed: 0.7 }, board: '#3a2a1f', ink: 'metal#c79a35', s: 'BONBONS ANZINGER', panes: 2 },
      { a: 26.1, b: 31.5, shop: { kind: 'gift', from: 26.1, width: 5.4, seed: 0.15 }, board: '#8f9a92', panes: 3, door: 0 },
    ]);
  },
  apl8f: (p) => north.side8(p, F8, FX8), apl8c: (p) => north.corner8t(p, 4.3), apl8t: (p) => north.east8(p, E8, EX8),
  apl10: (p) => north.guest10(p, F10, FX10), apl12t: north.tower12, apl12l: (p) => north.long12(p, L12, LX12),
  apl12g: (p) => { north.side12(p, G12, GX12); north.ground12f(p, G12, GX12, 1.6, [{ shop: 'restaurant' }, { shop: 'restaurant' }, { shop: 'restaurant' }, { shop: 'hotel' }, { shop: 'art' }, { shop: 'art' }, { shop: 'art' }, { shop: 'art' }]); },
  apl12f: (p) => { north.side12(p, F12, FX12); north.sign12(p, 5.2, 14.6); north.court12(p); north.ground12f(p, F12, FX12, 1.62, [{ shop: 'jewelry' }, { shop: 'jewelry' }, { shop: 'jewelry' }, { shop: 'jewelry', board: 'Carat', m: '#d9d8d2', ink: '#3b3a37' }, { shop: 'jewelry', board: 'Fine jewellery', m: '#d9d8d2', ink: '#3b3a37' }, { shop: 'jewelry', board: 'GEMMA', m: '#a5332e' }, { shop: 'gift' }, { shop: 'gift' }]); },
  apl5e: (p) => {
    east.storeys35(p, E5, EX5, east.T35, 0, E5 + 0.2, [0.45, 4.1, 22.3]);
    east.ground35(p, E5, east.T35, [{ x: 2.3, w: 2.4, hi: 5.4, top: 3.0, shop: 'pharmacy', panes: 2, door: 0 }, { x: 5.9, w: 2.2, hi: 5.4, top: 3.0, shop: 'pharmacy' }, { x: 11.7, w: 2.5, hi: 5.4, top: 3.0, shop: 'fashion', panes: 2 }, { x: 14.6, w: 2.5, hi: 5.4, top: 3.0, shop: 'fashion', panes: 2, door: 1 }, { x: 17.5, w: 2.5, hi: 5.4, top: 3.0, shop: 'fashion', panes: 2 }, { x: 20.6, w: 2.7, hi: 5.4, top: 3.0, shop: 'fashion2', panes: 2 }, { x: 25.9, w: 3.2, hi: 3.0, shop: 'music', panes: 2, board: 'VIENNA WORLD', at: 3.05, m: '#1f1f21' }], [8.8], [22.6, E5]);
    p.box('#dcd9d0', 13.4, 15.9, 5.5, 6.0, 0.1, 0.2, true); p.text('#4b93b5', 'pelze', 14.65, 5.62, 0.34, 0.2, 0.03, 6.2);
  },
  apl5c: (p) => east.corner35(p, 1.43),
  apl5s: (p) => {
    east.storeys35(p, S5, SX5, east.T35, -0.2, S5, [2.3, 5.6, 29.9]);
    east.ground35(p, S5, east.T35, [{ x: 1.7, w: 2.6, hi: 3.0, shop: 'music', panes: 2, door: 0, board: 'VIENNA WORLD', at: 3.05, m: '#1f1f21' }, { x: 4.6, w: 1.8, lo: 0.5, hi: 5.5, top: 3.1, shop: 'gift', panes: 1 }, { x: 7.12, w: 2.2, hi: 5.3, top: 3.8, shop: 'restaurant', panes: 2, bar: 'sash#3a2a26' }, { x: 10.14, w: 2.2, hi: 5.3, top: 3.8, shop: 'restaurant', panes: 2, door: 0, bar: 'sash#3a2a26' }, { x: 16.18, w: 2.2, hi: 5.0, top: 3.5, shop: 'shoes', panes: 2, bar: 'sash#2f4035' }, { x: 19.2, w: 2.0, hi: 4.4, rise: 1.0, shop: 'antiques', panes: 2, top: 3.2 }, { x: 22.22, w: 2.2, hi: 4.8, top: 3.2, shop: 'art', panes: 2 }, { x: 25.24, w: 2.2, hi: 4.8, top: 3.2, shop: 'art', panes: 2, door: 1 }, { x: 28.26, w: 2.0, hi: 4.4, rise: 1.0, shop: 'antiques', panes: 2, top: 3.2 }], [13.16], [0, 5.8]);
  },
  apl4: (p) => {
    east.storeys35(p, L4, X4, east.F4C, 0, L4, []);
    east.ground35(p, L4, east.F4C, [{ x: X4[0], w: 2.3, hi: 5.2, top: 3.4, shop: 'antiques', panes: 2, door: 0 }, { x: X4[1], w: 1.5, hi: 4.6, rise: 0.75, shop: 'antiques', panes: 1, top: 3.2 }, { x: X4[2], w: 2.2, hi: 5.2, top: 3.4, shop: 'fashion', panes: 2 }, { x: (X4[4] + X4[5]) / 2, w: 4.6, hi: 5.4, top: 3.3, shop: 'tech', panes: 4, door: 1, bar: 'metal#8f9698' }, { x: X4[6], w: 2.3, hi: 5.0, rise: 1.15, shop: 'tech', panes: 2, top: 3.3, bar: 'metal#8f9698' }], [X4[3]], null);
    p.box('metal#b9bdbd', X4[6] - 1.35, X4[6] + 1.4, 3.05, 3.65, 0.12, 0.3, true); p.text('#33363a', 'Bling my Phone', X4[6], 3.2, 0.26, 0.301, 0.02, 6.2);
  },
  apl1e: (p) => {
    east.storeys1(p, E1, EX1, [0.6, 4.1, 7.0, 10.5, 13.4, 16.9]); east.middle1(p, EX1[2]); east.box1(p, 12.6); for (const x of [EX1[0], EX1[4]]) east.hood1(p, x, 2.2);
    east.ground1(p, E1, [{ x: EX1[0], w: 2.3, hi: 3.85, shop: 'men', panes: 2 }, { x: EX1[1], w: 1.8, hi: 3.85, shop: 'men', panes: 1 }, { x: EX1[2], w: 1.9, hi: 3.7, shop: 'hotel', panes: 2, door: 0, bar: 'sash#3a2c26' }, { x: EX1[3], w: 1.8, hi: 3.85, shop: 'men', panes: 1 }, { x: EX1[4], w: 2.3, hi: 3.85, shop: 'men', panes: 2, door: 0 }]);
  },
  apl1n: (p) => {
    east.storeys1(p, N1, NX1, [0.6, 4.35, 20.75, 24.5]); for (const x of [NX1[0], NX1[6]]) east.hood1(p, x, 2.3);
    east.ground1(p, N1, NX1.map((x, i) => ({ x, w: i % 6 ? 1.6 : 2.4, hi: 3.85, shop: i === 6 ? 'cafe' as const : 'men' as const, panes: i % 6 ? 1 : 2 })));
  },
  apl2n: (p) => { east.bank2(p, N2, [0.3, 4.3, 10.4, 16.5, 20.5], [1]); east.name2(p, 13.4); east.storeys2(p, N2, NX2, [[NX2[0], 3.7, 0], [NX2[5], 3.7, 0]]); },
  apl2e: (p) => { east.bank2(p, E2, [0.3, 4.1, 8.75, 13.5, 17.4], [2]); east.name2(p, 11.1); east.storeys2(p, E2, EX2, [[EX2[0], 3.6, 0], [EX2[4], 3.7, 0]]); },
  apl2c: (p) => east.corner2(p, 2.45), apl1t: (p) => east.house1t(p, L1, X1E, X1M),
  apl4w: (p) => east.block4(p, W4, [2.0, 5.4], []), apl4e: (p) => { east.block4(p, B4, [2.0, 5.2], [1]); p.on([-Y4, 0.05], [0, 0], (q) => east.yard4(q, Y4)); },
  apl3g: (p) => house3g(p, L3, X3), apl7corner: own.corner7,
  apl7m: (p) => {
    own.side7(p, M7, MX7, 0.05, M7 - 0.1); own.parapet7(p, -0.4, M7, [0, 5.4, 10.9, 16.4, 21.9, 27.4, M7 - 0.3]); own.sheets7(p, -1.6, M7, 0, 0, [7, 13, 19, 25, 30]);
    own.shops7(p, M7, [{ a: 0.4, b: 11.6, shop: { kind: 'gift', from: 0.4, width: 11.2, seed: 0.9 }, board: '#5b6660', panes: 6 }, { a: 12.3, b: 20.8, shop: { kind: 'tins', from: 12.3, width: 8.5, seed: 0.25 }, board: '#7f1f22', s: 'SOUVENIR OUTLET' }, { a: 21.5, b: 32.7, shop: { kind: 'fashion', from: 21.5, width: 11.2, seed: 0.4 }, board: '#2d2c2a', panes: 6 }]);
  },
};

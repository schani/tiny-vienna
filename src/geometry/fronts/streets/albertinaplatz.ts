import { type FrontPlan, type Pieces } from '../plan';
import * as north from './albertinaplatzNorth';
import * as own from './albertinaplatzPieces';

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
  shop: -1, open: true, bare: [6, 7, 8], top: 25.5, wall: '#c5ab80', trim: '#c9b088', rough: '#c3a97f', base: '#bca377', sashes: 'sash#5f2a24',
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
  shop: -1, open: true, bare: range(15, 3), top: 25.1, clear: 27.7, wall: '#ceae7c', trim: '#d1b384', rough: '#cbab79', base: '#ceae7c', sashes: 'sash#6f8b80',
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

export const fronts: FrontPlan[] = [T7N, F8N, F10N, L12N];

export const pieces: Pieces = {
  apl7f: (p) => {
    own.side7(p, F7, FX7, 0.05, F7 - 0.05); own.parapet7(p, 0, F7, [0.3, 5, 9.8, 14.7, 19.6, 24.4, F7 - 0.3]); own.sheets7(p, 0, F7 + 0.4, 0, 3, [6, 13, 20]);
    own.shops7(p, F7, [{ a: 0.6, b: 9.2, shop: { kind: 'cafe', from: 0.6, width: 8.6, seed: 0.3 }, board: '#2e3331' }, { a: 9.9, b: 18.7, shop: { kind: 'fashion2', from: 9.9, width: 8.8, seed: 0.6 }, board: '#35302b' }, { a: 19.4, b: 28.6, shop: { kind: 'generic', from: 19.4, width: 9.2, seed: 0.8 }, board: '#2b2d2c' }]);
  },
  apl7c: (p) => own.chamfer7(p, C7),
  apl7t: (p) => {
    own.side7(p, T7, TX7, 2.95, T7 - 0.1); own.blind(p, 1.5, 2.6, ['INTERNATIONALE', 'UNFALL UND', 'SCHADENS', 'VERSICHERUNGS', 'GESELLSCHAFT']); own.parapet7(p, 0, T7 + 0.4, [0.3, 5.1, 10.2, 15.4, 20.6, 25.8, T7]); own.sheets7(p, -0.4, T7 + 1.6, 3, 0, [8, 14, 20, 25]);
    own.shops7(p, T7, [
      { a: 2.95, b: 5.3, shop: { kind: 'cafe', from: 2.95, width: 2.35, seed: 0.2 }, board: '#8d2a28', panes: 2 }, { a: 5.6, b: 14.0, shop: { kind: 'sweets', from: 5.6, width: 8.4, seed: 0.35 }, board: '#241f1c', ink: 'metal#c79a35', s: 'ALFRED MÜLLER', door: 3 },
      { a: 14.4, b: 22.7, shop: { kind: 'bank', from: 14.4, width: 8.3, seed: 0.5 }, board: '#27465f', ink: '#c9473f', s: 'BTV' }, { a: 23.0, b: 25.8, shop: { kind: 'sweets', from: 23.0, width: 2.8, seed: 0.7 }, board: '#3a2a1f', ink: 'metal#c79a35', s: 'BONBONS ANZINGER', panes: 2 },
      { a: 26.1, b: 31.5, shop: { kind: 'gift', from: 26.1, width: 5.4, seed: 0.15 }, board: '#8f9a92', panes: 3, door: 0 },
    ]);
  },
  apl8f: (p) => north.side8(p, F8, FX8), apl8c: (p) => north.corner8t(p, 4.3), apl8t: (p) => north.east8(p, E8, EX8),
  apl10: (p) => north.guest10(p, F10, FX10), apl12t: north.tower12, apl12l: (p) => north.long12(p, L12, LX12),
  apl12g: (p) => { north.side12(p, G12, GX12); north.ground12f(p, G12, GX12, 1.6, [{ shop: 'restaurant' }, { shop: 'restaurant' }, { shop: 'restaurant' }, { shop: 'hotel' }, { shop: 'art' }, { shop: 'art' }, { shop: 'art' }, { shop: 'art' }]); },
  apl12f: (p) => { north.side12(p, F12, FX12); north.sign12(p, 5.2, 14.6); north.court12(p); north.ground12f(p, F12, FX12, 1.62, [{ shop: 'jewelry' }, { shop: 'jewelry' }, { shop: 'jewelry' }, { shop: 'jewelry', board: 'Carat', m: '#d9d8d2', ink: '#3b3a37' }, { shop: 'jewelry', board: 'Fine jewellery', m: '#d9d8d2', ink: '#3b3a37' }, { shop: 'jewelry', board: 'GEMMA', m: '#a5332e' }, { shop: 'gift' }, { shop: 'gift' }]); },
  apl7corner: own.corner7,
  apl7m: (p) => {
    own.side7(p, M7, MX7, 0.05, M7 - 0.1); own.parapet7(p, -0.4, M7, [0, 5.4, 10.9, 16.4, 21.9, 27.4, M7 - 0.3]); own.sheets7(p, -1.6, M7, 0, 0, [7, 13, 19, 25, 30]);
    own.shops7(p, M7, [{ a: 0.4, b: 11.6, shop: { kind: 'gift', from: 0.4, width: 11.2, seed: 0.9 }, board: '#5b6660', panes: 6 }, { a: 12.3, b: 20.8, shop: { kind: 'tins', from: 12.3, width: 8.5, seed: 0.25 }, board: '#7f1f22', s: 'SOUVENIR OUTLET' }, { a: 21.5, b: 32.7, shop: { kind: 'fashion', from: 21.5, width: 11.2, seed: 0.4 }, board: '#2d2c2a', panes: 6 }]);
  },
};

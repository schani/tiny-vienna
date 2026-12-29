import { type FrontPlan, type Pieces } from '../plan';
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

export const fronts: FrontPlan[] = [T7N];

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
  apl7corner: own.corner7,
  apl7m: (p) => {
    own.side7(p, M7, MX7, 0.05, M7 - 0.1); own.parapet7(p, -0.4, M7, [0, 5.4, 10.9, 16.4, 21.9, 27.4, M7 - 0.3]); own.sheets7(p, -1.6, M7, 0, 0, [7, 13, 19, 25, 30]);
    own.shops7(p, M7, [{ a: 0.4, b: 11.6, shop: { kind: 'gift', from: 0.4, width: 11.2, seed: 0.9 }, board: '#5b6660', panes: 6 }, { a: 12.3, b: 20.8, shop: { kind: 'tins', from: 12.3, width: 8.5, seed: 0.25 }, board: '#7f1f22', s: 'SOUVENIR OUTLET' }, { a: 21.5, b: 32.7, shop: { kind: 'fashion', from: 21.5, width: 11.2, seed: 0.4 }, board: '#2d2c2a', panes: 6 }]);
  },
};

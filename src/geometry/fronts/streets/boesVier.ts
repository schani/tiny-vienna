import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { line, stone } from './boesKit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { corbels, field, shell, steps, swagged } from './ringPieces';
import { flatBow } from './schillerPieces';
import { house, pipe, type Side } from './viertelKit';

/** Bösendorferstraße 4 and 6: twins under one eaves, nine axes, the middle one between strips of cut diamonds and under bows; garlands over the first floor, leaves on the keystones of the second. No. 6 kept its ground floor of cut stone, no. 4 has shops between piers. After photographs of 2012, see photos.md. */

const TOP = 23.6, L = 25.16, C = L / 2, X = [...[3, 2, 1, 0].map((k) => C - 2.95 - k * 2.6), C, ...[0, 1, 2, 3].map((k) => C + 2.95 + k * 2.6)], PIL = [0.48, C - 1.52, C + 1.52, L - 0.48];
const V: Pt2[] = [[6.7, 9.05], [10.8, 13.0], [14.52, 16.65], [18.42, 20.45]], H = [0.6, 0.59, 0.57, 0.55];
/** block with a flat pyramid on it */
const gem = (q: Part, m: Mat, x: number, y: number, w: number, h: number): void => { const a = w / 2, b = h / 2; q.box(m, x - a, x + a, y - b, y + b, 0, 0.09); q.box(m, x - a - 0.03, x + a + 0.03, y - b - 0.035, y - b, 0, 0.12, true); const p: V3[] = [[x - a * 0.8, y - b * 0.72, 0.09], [x + a * 0.8, y - b * 0.72, 0.09], [x + a * 0.8, y + b * 0.72, 0.09], [x - a * 0.8, y + b * 0.72, 0.09]], t: V3 = [x, y, 0.17]; for (let k = 0; k < 4; k++) q.tri(m, p[k], p[(k + 1) % 4], t); };
/** strip at the ends and beside the middle axis: diamonds on the first floor, flutes on the second */
const strip = (q: Part, m: Mat, x: number): void => {
  q.box(m, x - 0.33, x + 0.33, 6.62, 9.7, 0, 0.05); for (let k = 0; k < 5; k++) gem(q, m, x, 7.05 + k * 0.54, 0.54, 0.34); q.box(m, x - 0.36, x + 0.36, 10.42, 13.1, 0, 0.06); for (const [a, b] of [[10.75, 11.4], [11.62, 12.27], [12.49, 13.0]]) { q.detail(0.08, () => { for (let k = 0; k < 6; k++) q.box(m, x - 0.27 + k * 0.105, x - 0.225 + k * 0.105, a, b, 0.06, 0.095); }); gem(q, m, x, a - 0.12, 0.6, 0.15); } gem(q, m, x, 6.24, 0.5, 0.3);
};
/** leaves on both sides of a head stone, up to the teeth of the ledge */
const leafy = (q: Part, m: Mat, x: number, y: number): void => { stone(q, m, x, y, 0.16); q.detail(0.1, () => { q.ball(m, [x, y + 0.36, 0.2], [0.13, 0.1, 0.1], 6); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) q.ball(m, [x + s * (0.2 + k * 0.15), y + 0.3 - k * 0.05, 0.1], [0.11, 0.075 - k * 0.012, 0.07], 5); }); };
const garland = (q: Part, m: Mat, x: number, y: number, w: number, k = 1): void => { swagged(q, m, x, w, y, 0.3 * k, 0.07); q.detail(0.1, () => { for (const s of [-1, 1]) { q.ball(m, [x + s * w * 0.52, y + 0.05, 0.09], [0.13, 0.14, 0.1], 6); for (let j = 0; j < 2; j++) q.ball(m, [x + s * w * 0.52, y - 0.14 - j * 0.14, 0.07], [0.09 - j * 0.02, 0.09, 0.06], 5); } }); };
const jambs = (q: Part, m: Mat, x: number, h: number, lo: number, hi: number, w = 0.24): void => { for (const s of [-1, 1]) { const a = x + s * (h + w / 2); q.box(m, a - w / 2, a + w / 2, lo, hi, 0, 0.09); q.box(m, x + s * (h + w) - 0.035, x + s * (h + w) + 0.035, lo, hi, 0, 0.13); } };
const axis = (q: Part, m: Mat, wall: Mat, x: number, i: number): void => {
  const mid = i === 4;
  // first floor
  let [lo, hi] = V[0]; jambs(q, m, x, H[0], lo, hi); q.box(m, x - 0.84, x + 0.84, hi, hi + 0.16, 0, 0.1); q.box(m, x - 0.9, x + 0.9, hi + 0.16, hi + 0.24, 0, 0.17, true); for (const s of [-1, 1]) { bracket(q, m, x + s * 0.76, 9.29, 9.82, 0, 0.36, 0.26); q.box(m, x + s * 0.76 - 0.15, x + s * 0.76 + 0.15, 9.2, 9.29, 0, 0.2, true); } garland(q, m, x, 9.62, 0.72); q.box(m, x - 1.0, x + 1.0, 9.82, 9.92, 0, 0.38, true); q.box(m, x - 1.06, x + 1.06, 9.92, 10.0, 0, 0.44, true); if (mid) { shell(q, m, x, 10.0, 1.1, 0.42, 0.5, 0.15); q.box(m, x - 1.12, x + 1.12, 10.0, 10.08, 0, 0.5, true); } else steps(q, m, x - 1.12, x + 1.12, 10.0, [[0.1, 0.52]]);
  if (!mid) q.box(m, x - 0.62, x + 0.62, 6.08, 6.4, 0, 0.03); if (!mid) field(q, m, x - 0.62, x + 0.62, 6.08, 6.4, 0.055, 0.04);
  // second floor: flat arch, apron under the sill
  [lo, hi] = V[1]; jambs(q, m, x, H[1], lo, hi - 0.24); flatBow(q, m, wall, x, H[1] * 2, hi, { rise: 0.24, rim: 0.2, d: 0.1, key: 0 }); for (const s of [-1, 1]) { q.box(m, x + s * 0.88 - 0.05, x + s * 0.88 + 0.05, 12.55, 13.12, 0, 0.13); q.detail(0.1, () => q.ball(m, [x + s * 0.88, 12.5, 0.07], [0.05, 0.08, 0.05], 5)); } leafy(q, m, x, hi - 0.06); steps(q, m, x - 0.98, x + 0.98, lo - 0.2, [[0.1, 0.18], [0.1, 0.27]]); q.box(m, x - 0.8, x + 0.8, lo - 0.34, lo - 0.2, 0, 0.12, true);
  // third floor: small consoles, garlands, the shelf carries the sill of the fourth
  [lo, hi] = V[2]; jambs(q, m, x, H[2], lo, hi, 0.2); q.box(m, x - 0.77, x + 0.77, hi, hi + 0.13, 0, 0.09); q.box(m, x - 0.82, x + 0.82, hi + 0.13, hi + 0.2, 0, 0.14, true); garland(q, m, x, 17.18, 0.6, 0.7); for (const s of [-1, 1]) { bracket(q, m, x + s * 0.74, 16.9, 17.36, 0, 0.3, 0.22); q.detail(0.1, () => q.ball(m, [x + s * 0.72, 14.16, 0.08], [0.13, 0.11, 0.07], 6)); } steps(q, m, x - 0.95, x + 0.95, 17.36, [[0.12, 0.3], [0.1, 0.4]]); q.box(m, x - 0.85, x + 0.85, 17.58, 18.2, 0, 0.05); field(q, m, x - 0.62, x + 0.62, 17.74, 18.08, 0.08, 0.04); steps(q, m, x - 0.92, x + 0.92, 18.2, [[0.1, 0.2], [0.09, 0.28]]);
  // fourth floor
  [lo, hi] = V[3]; jambs(q, m, x, H[3], lo, hi - 0.16, 0.18); flatBow(q, m, wall, x, H[3] * 2, hi, { rise: 0.18, rim: 0.17, d: 0.09, key: 0 }); stone(q, m, x, hi - 0.03, 0.14);
};
/** everything above the ground floor, the same on both houses */
const upper = (q: Part, m: Mat, wall: Mat, seed: number): void => {
  const P = line(L, {}), run = (l: Pt2[], a: Mat = m): void => q.run(P, l, a), xs = [0.04, ...X.slice(1).map((x, i) => (x + X[i]) / 2), L - 0.04];
  run([[0, 5.42], [0.06, 5.46], [0.12, 5.6], [0.3, 5.74], [0.3, 5.86], [0, 5.94]]); run([[0, 6.5], [0.08, 6.52], [0.18, 6.6], [0.18, 6.66], [0, 6.7]]); q.box(m, C - 2.0, C + 2.0, 5.46, 5.9, 0, 0.42, true);
  for (const [i, x] of X.entries()) { const a = i ? X[i - 1] + 1.13 : 0, b = x - 1.13; q.box(m, a, b, 9.7, 10.06, 0, 0.09); q.detail(0.08, () => { for (let v = a + 0.05; v < b - 0.04; v += 0.11) q.box(m, v, v + 0.055, 9.76, 9.98, 0.09, 0.12); }); q.box(m, a, b, 10.06, 10.14, 0, 0.18, true); axis(q, m, wall, x, i); } q.box(m, X[8] + 1.13, L, 9.7, 10.06, 0, 0.09); q.box(m, X[8] + 1.13, L, 10.06, 10.14, 0, 0.18, true); for (const x of PIL) strip(q, m, x);
  run([[0, 13.1], [0.05, 13.12], [0.05, 13.2], [0, 13.22]]); q.dentils(m, 0.02, L - 0.02, 13.24, 13.4, 0, 0.15, 0.16, 0.085); run([[0, 13.4], [0.2, 13.42], [0.24, 13.52], [0.42, 13.6], [0.42, 13.7], [0, 13.78]]); run([[0, 14.3], [0.06, 14.32], [0.16, 14.4], [0.16, 14.48], [0, 14.52]]); q.box(m, C - 1.95, C + 1.95, 13.42, 13.72, 0, 0.5, true); shell(q, m, C, 13.72, 1.95, 0.62, 0.56, 0.17); q.prism(wall, [[C - 1.8, 13.72], [C + 1.8, 13.72], [C + 1.1, 14.12], [C, 14.3], [C - 1.1, 14.12]], 0, 0.1);
  run([[0, 21.05], [0.06, 21.07], [0.06, 21.17], [0, 21.2]]); q.dentils(m, 0.02, L - 0.02, 21.98, 22.12, 0, 0.12, 0.15, 0.08); corbels(q, m, 0, L, 22.12, 22.66, 0.6, 0.72, 0.24); for (const x of xs.slice(1, -1)) q.box(m, x - 0.42, x + 0.42, 21.3, 21.86, 0, 0.03);
  run([[0, 22.66], [0.7, 22.68], [0.74, 22.8], [0.74, 23.04], [0.84, 23.1], [0.96, 23.34], [0.96, 23.5], [0, TOP]]); run([[0.97, 23.49], [0.98, 23.53], [0, TOP + 0.05]], 'metal#858b8b'); veil(q, X, V.map(([a, b], i): [number, number, number] => [a, b - (i % 2 ? 0.26 : 0), H[i] * 1.9]), seed);
};
const rows = plainRow([[5.94, 10.1, ...V[0]], [10.1, 13.75, ...V[1]], [13.75, 17.6, ...V[2]], [17.6, TOP, ...V[3]]] as Array<[number, number, number, number]>, { w: 1.2, frame: 0, sill: false, sash: [2, 3], face: 'joints', course: 0.43, len: 40, deep: 0.03 }, [{}, { w: 1.18 }, { w: 1.14 }, { w: 1.1 }]);
const common = { top: TOP, foot: 5.94, rows, members: [] }, side = (edge: number, holes: Hole[], draw: (q: Part) => void): Side[] => [{ edges: [edge], L, x: X, holes, draw }];
const plate = (q: Part, x: number, y: number, s: string): void => { q.box('#26304f', x - 0.17, x + 0.17, y - 0.14, y + 0.14, 0, 0.03); letters(q, '#e6e6e4', s, x, y, 0.17, 0.03, 0.22, 0.008, true); };

// ---------------------------------------------------------------- no. 6
const W6: Mat = '#d1cab7', S6: Mat = '#d8d2c1', RED: Mat = 'sash#5c342b';
const H6: Hole[] = [...X.filter((_, i) => i !== 4).map((x): Hole => ({ x, w: 1.2, lo: 2.05, hi: 4.5, as: 'sash', m: RED, ring: 0, cols: 2, rows: 3, wedge: 0 })), { x: C, w: 1.95, lo: -1, hi: 4.62, arch: true, as: 'door', m: 'sash#4d3024', light: 'wood', ring: 0, deep: 0.55, wedge: 0 }];
export const Boes6 = house({
  ...common, key: 'boes6', house: 'context-465', photos: ['commons:Bösendorferstraße 07.JPG', 'commons:Bösendorferstraße 08.JPG', 'commons:Bösendorferstraße 13.JPG'], wall: W6, trim: S6, rough: W6, base: W6, sashes: RED, ground: { course: 0.47, len: 1.15, deep: 0.05, foot: [0.28, 0.06, '#c5beac'] },
  sides: side(22, H6, (q) => {
    upper(q, S6, W6, 5); q.box(S6, 0, L, TOP - 0.1, TOP + 0.5, -0.75, 0.04); for (const x of X) if (x !== C) { jambs(q, S6, x, 0.6, 2.05, 4.5, 0.17); q.box(S6, x - 0.8, x + 0.8, 4.5, 4.68, 0, 0.09); steps(q, S6, x - 0.86, x + 0.86, 1.86, [[0.1, 0.13], [0.09, 0.2]]); for (const k of [-1, 0, 1]) q.prism(S6, [[x + k * 0.3 - 0.13, 4.68], [x + k * 0.3 + 0.13, 4.68], [x + k * 0.42 + 0.17, 5.38], [x + k * 0.42 - 0.17, 5.38]], 0, k ? 0.045 : 0.09); }
    for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI + 0.03, b = ((k + 1) / 9) * Math.PI - 0.03; q.arc(S6, C, 3.645, 0.98, 1.42, 0, k === 4 ? 0.12 : 0.05, a, b, 2); } q.prism(S6, [[C - 0.17, 4.6], [C + 0.17, 4.6], [C + 0.27, 5.45], [C - 0.27, 5.45]], 0, 0.18); plate(q, C, 4.42, '6'); q.box('#3d3b38', C - 1.45, C - 1.08, 1.6, 2.05, 0, 0.1); q.box('#4b86b5', C - 1.45, C - 1.08, 1.2, 1.5, 0, 0.09); for (const y of [1.0, 1.2, 1.4]) for (const x of [1.3, 1.44]) q.box('#a88f52', C + x - 0.05, C + x + 0.05, y, y + 0.14, 0, 0.08); pipe(q, 0.08, 21.9, 'metal#c3bca9');
  }),
});

// ---------------------------------------------------------------- no. 4
const W4: Mat = '#d2d0cc', S4: Mat = '#d9d7d3', NIGHT: Mat = 'sash#1f1e1d', GOLD: Mat = '#a8914a';
const H4: Hole[] = [...[0, 1, 2].map((i): Hole => ({ x: X[i], w: 1.5, lo: 0.5, hi: 4.3, as: 'shop', kind: 'loft', m: 'sash#a9aba9', ring: 0, cols: 1, rows: 1, wedge: 0 })), { x: X[3] - 0.05, w: 1.45, lo: -1, hi: 4.3, as: 'glazed', m: 'sash#a9aba9', ring: 0, cols: 1, rows: 2, wedge: 0 }, { x: C, w: 2.1, lo: -1, hi: 4.55, arch: true, as: 'door', m: 'sash#2d2522', light: 'wood', ring: 0, deep: 0.6, wedge: 0 }, ...[5, 6, 7, 8].map((i): Hole => ({ x: X[i], w: 1.55, lo: i === 6 ? -1 : 0.45, hi: 4.3, as: 'glazed', m: NIGHT, ring: 0, cols: 1, rows: 1, wedge: 0 }))];
export const Boes4 = house({
  ...common, key: 'boes4', house: 'context-466', photos: ['commons:Bösendorferstraße 07.JPG', 'commons:Bösendorferstraße 09.JPG', 'commons:Bösendorferstraße 10.JPG'], wall: W4, trim: S4, rough: W4, base: W4, sashes: 'sash#dfe0df', ground: { foot: [0.4, 0.05, '#b3b1ad'] },
  sides: side(24, H4, (q) => {
    upper(q, S4, W4, 2);
    // capitals of the piers between the shop windows
    for (const [a, b] of [[0, X[0] - 0.75], [X[0] + 0.75, X[1] - 0.75], [X[1] + 0.75, X[2] - 0.75], [X[2] + 0.75, X[3] - 0.78], [X[4] + 1.75, X[5] - 0.78], [X[5] + 0.78, X[6] - 0.78], [X[6] + 0.78, X[7] - 0.78], [X[7] + 0.78, X[8] - 0.78], [X[8] + 0.78, L]] as Pt2[]) { q.box(S4, a, b, 3.86, 3.93, 0, 0.09, true); steps(q, S4, a - (a ? 0.05 : 0), b + (b < L ? 0.05 : 0), 4.1, [[0.08, 0.09], [0.09, 0.14], [0.07, 0.19]]); }
    for (const i of [5, 6, 7, 8]) { const x = X[i]; for (const y of [3.35, 2.75]) q.box(NIGHT, x - 0.77, x + 0.77, y - 0.05, y + 0.05, -0.28, -0.12, true); q.box('#23211f', x - 0.77, x + 0.77, 3.35, 4.3, -0.24, -0.2); q.detail(0.08, () => { for (const s of [-1, 1]) for (let k = 0; k < 5; k++) q.arc(GOLD, x + s * (0.62 - (k % 3) * 0.17), 2.58 - (k > 2 ? 0.3 + (k - 3) * 0.24 : (k % 2) * 0.06), 0.05, 0.085, -0.19, -0.185, k, k + 4.4, 7); q.box(GOLD, x - 0.7, x + 0.7, 2.66, 2.68, -0.19, -0.185); }); }
    // gate with a broad flat rim, two plates for the dead of April 1945
    q.arc(S4, C, 3.5, 1.05, 1.3, 0, 0.08, 0, Math.PI, 20); for (const s of [-1, 1]) q.box(S4, C + s * 1.175 - 0.125, C + s * 1.175 + 0.125, -0.6, 3.5, 0, 0.08); for (const k of [-1, 0, 1]) q.prism(S4, [[C + k * 0.3 - 0.13, 4.6], [C + k * 0.3 + 0.13, 4.6], [C + k * 0.48 + 0.2, 5.42], [C + k * 0.48 - 0.2, 5.42]], 0, k ? 0.1 : 0.17); plate(q, C, 4.28, '4');
    q.box('#9d8c62', C - 1.95, C - 1.1, 4.62, 5.18, 0, 0.03, true); for (const [s, y, h] of [['Am 6. April 1945 starb', 5.1, 0.05], ['Dr. WALTER BARTH', 5.03, 0.07], ['an dieser Stelle den Heldentod im Kampf für', 4.95, 0.04], ['Österreichs Freiheit und Unabhängigkeit!', 4.88, 0.045], ['Österreichische Liga', 4.77, 0.03], ['demokratischer Freiheitskämpfer', 4.72, 0.03]] as Array<[string, number, number]>) letters(q, '#4d4229', s, C - 1.525, y, h, 0.03, 0.76, 0.002, false);
    q.box('#b3a27c', C + 1.12, C + 1.8, 4.62, 5.2, 0, 0.03, true); for (const [s, y, h] of [['WALTER BARTH', 5.11, 0.07], ['FIEL AN DIESER STELLE AM', 5.01, 0.04], ['6.4.1945', 4.94, 0.045], ['FÜR ÖSTERREICH', 4.87, 0.045], ['EHEM. ÖSTERR. WIDERSTAND', 4.76, 0.035], ['CHIFFRE GRUPPE', 4.7, 0.035]] as Array<[string, number, number]>) letters(q, '#4d4229', s, C + 1.46, y, h, 0.03, 0.6, 0.002, false); q.box('#a9abac', C + 1.38, C + 1.7, 4.2, 4.46, 0, 0.03, true); letters(q, '#5f6264', '4', C + 1.54, 4.35, 0.14, 0.03, 0.2, 0.004, true);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) q.box(['#c6cbcb', '#4a9ab0', '#a9c0b8', '#d9dada'][k], C + s * 1.52 - 0.15, C + s * 1.52 + 0.15, 1.35 + k * 0.24, 1.56 + k * 0.24, 0, 0.025);
    // small canopy over the door beside it and the old cooling box
    q.box(S4, X[3] - 0.95, X[3] + 0.75, 2.62, 2.78, 0, 0.5, true); q.box(S4, X[3] - 0.88, X[3] + 0.68, 2.5, 2.62, 0, 0.36, true); q.box('#b9b6ac', X[3] - 0.45, X[3] + 0.4, 2.95, 3.5, -0.1, 0.42, true); q.box('#5e5f5d', X[3] - 0.38, X[3] + 0.33, 3.02, 3.43, 0.42, 0.425); for (const x of [(X[0] + X[1]) / 2, X[2] + 1.15]) { q.box('#b5a67a', x - 0.13, x + 0.13, 1.6, 2.3, 0, 0.1, true); q.box('#d8cc9e', x - 0.09, x + 0.09, 1.68, 2.22, 0.1, 0.12); }
  }),
});

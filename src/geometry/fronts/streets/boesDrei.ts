import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { line, rim, wing } from './boesKit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { frieze, veil } from './opernPieces';
import { field } from './ringPieces';
import { house, pipe } from './viertelKit';

/** Bösendorferstraße 3 and 5 after photographs of 2012, see photos.md */

const pane = (x: number, w: number, lo: number, hi: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo, hi, as: 'shop', kind: 'generic', m: 'sash#24282b', ring: 0, cols: 2, wedge: 0, ...o });
/** sheet of a garage door, two leaves with fields */
const garage = (q: Part, x: number, w: number, hi: number, m: Mat, line: Mat, z: number): void => { q.box(m, x - w / 2, x + w / 2, -0.6, hi, z - 0.05, z); for (let k = 0; k < 6; k++) q.box(line, x - w / 2 + ((k + 0.5) * w) / 6 - 0.012, x - w / 2 + ((k + 0.5) * w) / 6 + 0.012, 0.3, hi, z, z + 0.012); for (const y of [0.9, 1.9]) q.box(line, x - w / 2, x + w / 2, y, y + 0.025, z, z + 0.012); q.box(line, x - 0.02, x + 0.02, -0.6, hi, z, z + 0.02); };

// ---------------------------------------------------------------- no. 3: smooth brown-grey plaster without any ornament

const G: Mat = '#98928a', RIB: Mat = '#a8a198', SILL: Mat = '#8c867d', YELLOW: Mat = '#c9b983', CREAM: Mat = '#c9c4b6', SLAB: Mat = '#8a847a', WHITE: Mat = '#d5d5d2', F: Mat = 'sash#eceae5', TOP3 = 22.5, L3 = 25.76, X3 = Array.from({ length: 10 }, (_, k) => 1.65 + k * 2.5);
const V3s: Pt2[] = [[4.6, 6.6], [7.95, 9.98], [11.2, 13.22], [14.5, 16.5], [18.35, 20.25]];
const H3: Hole[] = [pane(2.95, 4.5, -1, 2.75, { as: 'glazed', cols: 3, rows: 1, m: 'sash#3a3833' }), pane(6.55, 1.5, -1, 2.75, { as: 'none', open: true }), pane(10.35, 3.7, -1, 2.0, { as: 'none', open: true }), { x: 14.15, w: 1.1, lo: -1, hi: 2.95, as: 'door', m: 'sash#2f2b28', light: 'glass', ring: 0, deep: 0.45, wedge: 0 }, pane(16.8, 1.35, 0.15, 2.75, { kind: 'restaurant', rows: 2 }), pane(19.1, 1.35, 0.15, 2.75, { kind: 'restaurant', rows: 2 }), pane(21.4, 1.35, 0.15, 2.75, { kind: 'restaurant', rows: 2 }), pane(24.05, 1.3, -1, 2.75, { kind: 'restaurant', as: 'glazed', rows: 2, deep: 0.5 })];
export const Boes3 = house({
  key: 'boes3', house: 'context-175', photos: ['commons:Bösendorferstraße 05.JPG', 'commons:Bösendorferstraße 06.JPG', 'commons:Bösendorferstraße 11.JPG'], top: TOP3, foot: 3.62, wall: G, trim: RIB, rough: CREAM, base: CREAM, sashes: F, ground: {},
  sides: [{ edges: [1], L: L3, x: X3, holes: H3, draw: (q, L) => {
    const P = line(L, {}), run = (l: Pt2[], m: Mat): void => q.run(P, l, m);
    run([[0, 3.56], [0.05, 3.6], [0.1, 3.72], [0.24, 3.8], [0.24, 3.88], [0, 3.96]], YELLOW); run([[0, 17.72], [0.05, 17.74], [0.16, 17.86], [0.16, 17.95], [0, 18.02]], RIB); run([[0, 21.2], [0.06, 21.22], [0.06, 21.34], [0, 21.36]], RIB); q.dentils(RIB, 0.02, L - 0.02, 21.62, 21.84, 0, 0.3, 0.3, 0.17); run([[0, 21.4], [0.12, 21.5], [0.12, 21.62], [0, 21.64]], RIB); run([[0, 21.84], [0.36, 21.86], [0.42, 22.02], [0.56, 22.2], [0.62, 22.36], [0.62, 22.44], [0, TOP3]], RIB); run([[0.63, 22.43], [0.64, 22.46], [0, TOP3 + 0.05]], 'metal#85898a');
    // white boxes of the windows stand in a thin rib, a stain under every sill
    for (const x of X3) for (const [lo, hi] of V3s) { for (const s of [-1, 1]) q.box(RIB, x + s * 0.66 - 0.05, x + s * 0.66 + 0.05, lo - 0.02, hi + 0.1, 0, 0.035); q.box(RIB, x - 0.71, x + 0.71, hi, hi + 0.1, 0, 0.035); q.box(SILL, x - 0.74, x + 0.74, lo - 0.1, lo, 0, 0.12, true); q.box(SILL, x - 0.7, x + 0.7, lo - 0.2, lo - 0.1, 0, 0.03); } veil(q, X3, V3s.map(([a, b]) => [a, b, 1.1]), 6);
    // old shop between slabs of grey stone
    for (const [a, b] of [[0, 0.7], [5.2, 5.62]]) q.box(SLAB, a, b, -0.6, 3.5, 0, 0.05); q.box(SLAB, 0.7, 5.2, 2.75, 3.5, 0, 0.05); for (const x of [1.85, 3.0, 4.15]) q.box('#777167', x - 0.006, x + 0.006, 2.75, 3.5, 0.05, 0.054); q.box('#5d584f', 0.7, 5.2, 2.66, 2.76, -0.1, 0.07); q.box('#34463f', 5.62, 5.8, -0.6, 2.75, 0, 0.02); q.box('#7b766c', 5.32, 5.5, 2.95, 3.45, 0.05, 0.12);
    // passage and garage behind smooth cream plaster
    q.box('#1f2221', 5.8, 7.3, -0.6, 2.75, -1.1, -1.05); for (const [x, s] of [[5.8, 1], [7.3, -1]]) q.box(CREAM, s > 0 ? x - 0.02 : x, s > 0 ? x : x + 0.02, -0.6, 2.75, -1.1, 0); q.box(CREAM, 5.8, 7.3, 2.75, 2.8, -1.1, 0); q.box('sash#303634', 6.5, 7.25, -0.6, 2.6, -1.05, -0.98); garage(q, 10.35, 3.7, 2.0, '#b9b5a8', '#8f8b80', -0.4); for (const x of [8.5, 12.2]) q.box(CREAM, x - 0.02, x + 0.02, -0.6, 2.0, -0.45, 0); q.box(CREAM, 8.5, 12.2, 2.0, 2.04, -0.45, 0); field(q, CREAM, 8.42, 12.28, 2.12, 2.66, 0.03, 0.05); q.box('#aaa595', 7.4, 13.3, 2.76, 2.79, 0, 0.012); for (const x of [9.2, 11.4]) q.box('#dcd9d0', x - 0.16, x + 0.16, 1.25, 1.62, -0.4, -0.39); letters(q, '#bdb9ae', '3', 14.15, 2.72, 0.24, -0.4, 0.3, 0.02, true); q.box('#8f959a', 13.15, 13.45, 1.2, 1.55, 0, 0.03);
    // plaque for Adolf Loos, polished black stone
    q.box('#26282a', 14.98, 15.68, 1.25, 2.2, 0, 0.03, true); for (const [s, y, h] of [['IN DIESEM HAUSE WOHNTE', 2.1, 0.04], ['VON 1903–1933', 2.03, 0.04], ['DER GROSSE HUMANIST', 1.96, 0.04], ['UND ARCHITEKT', 1.89, 0.04], ['ADOLF LOOS', 1.78, 0.085], ['1870–1933', 1.68, 0.045], ['KULTURAMT DER STADT WIEN', 1.42, 0.025], ['ÖSTERREICHISCHE GESELLSCHAFT FÜR ARCHITEKTUR', 1.38, 0.025]] as Array<[string, number, number]>) letters(q, '#b9bab6', s, 15.33, y, h, 0.03, 0.62, 0.002, false);
    // restaurant: white wall, plain board
    q.box(WHITE, 14.9, L, -0.6, 0.15, 0, 0.02); for (const [a, b] of [[14.9, 16.12], [17.48, 18.42], [19.78, 20.72], [22.08, 23.4], [24.7, L]]) q.box(WHITE, a, b, 0.15, 2.75, 0, 0.02); q.box(WHITE, 14.9, L, 2.75, 3.58, 0, 0.02); q.box('#3a2f2b', 16.0, 23.2, 2.86, 3.42, 0.02, 0.1, true); letters(q, '#dcd6c6', 'SHILLA', 19.6, 3.14, 0.36, 0.1, 3.2, 0.02, false); for (const x of [16.8, 19.1, 21.4]) q.box('#9d9a93', x - 0.74, x + 0.74, 0.05, 0.15, 0, 0.14, true); wing(q, 15.95, 2.3, 3.15, 0.95, '#3a2f2b', (p, l) => letters(p, '#dcd6c6', 'SHILLA', l / 2, 2.72, 0.2, 0, 0.8, 0.008, false)); pipe(q, L - 0.15, 21.2, 'metal#8d897f');
  } }],
  rows: plainRow([[3.62, 7.3, ...V3s[0]], [7.3, 10.6, ...V3s[1]], [10.6, 13.9, ...V3s[2]], [13.9, 17.8, ...V3s[3]], [17.8, TOP3, ...V3s[4]]] as Array<[number, number, number, number]>, { w: 1.2, frame: 0, sill: false, sash: [2, 4], deep: 0.06 }),
  members: [],
});

// ---------------------------------------------------------------- no. 5: greenish plaster with sand-coloured trim, one axis at each end stands out

const N: Mat = '#aca693', T: Mat = '#c7b9a2', E: Mat = '#d2cab7', SEAM: Mat = '#988f7d', FOOT: Mat = '#a7b0b6', PALE: Mat = 'sash#d9d3bd', TOP5 = 22.8, L5 = 25.78, X5 = Array.from({ length: 10 }, (_, k) => 1.75 + k * 2.476), OUT = 0.14;
const V5: Pt2[] = [[4.78, 6.95], [8.4, 10.5], [12.3, 14.3], [15.9, 17.8], [19.45, 21.0]], LEDGE = [8.2, 12.1, 15.7, 19.22];
/** end axis, drawn on its own plane */
const wingAxis = (q: Part, x: number, a: number, b: number): void => {
  for (const [i, [lo, hi]] of V5.entries()) {
    if (i < 4) for (const v of [a + 0.03, b - 0.03]) q.box(T, v - 0.035, v + 0.035, lo - 0.1, (LEDGE[i] ?? 22) - 0.45, 0, 0.03);
    if (i < 2) { for (const s of [-1, 1]) { const v = x + s * 0.86; field(q, T, v - 0.09, v + 0.09, lo + 0.05, hi - 0.1, 0.03, 0.02); bracket(q, T, v, hi + 0.02, hi + 0.48, 0, 0.32, 0.17); q.detail(0.1, () => q.ball(T, [v, hi - 0.02, 0.05], [0.09, 0.08, 0.06], 6)); q.box(T, x + s * 0.63 - 0.05, x + s * 0.63 + 0.05, lo, hi, 0, 0.05); } frieze(q, T, x - 0.62, x + 0.62, hi + 0.22, 0.2, 0.02); shelf(q, x, hi + 0.48, 1.12, 0.42); q.box(T, a + 0.15, b - 0.15, hi + 0.86, hi + 0.92, 0, 0.03); }
    else { rim(q, T, x, 0.58, lo, hi, 0.18); if (i < 4) shelf(q, x, hi + 0.42, 0.92, 0.28); }
  }
};
const shelf = (q: Part, x: number, y: number, half: number, out: number): void => { q.box(T, x - half + 0.1, x + half - 0.1, y, y + 0.08, 0, out - 0.12, true); q.box(T, x - half, x + half, y + 0.08, y + 0.2, 0, out, true); q.box('#8d8372', x - half, x + half, y + 0.2, y + 0.22, 0, out); };
const inner = (q: Part, x: number): void => { for (const [i, [lo, hi]] of V5.entries()) { rim(q, T, x, 0.58, lo, hi, i < 4 ? 0.2 : 0.14); if (i === 4) continue; q.box(T, x - 0.76, x + 0.76, hi + 0.2, hi + 0.42, 0, 0.05); if (i < 2) { field(q, T, x - 0.66, x + 0.66, hi + 0.06, hi + 0.36, 0.09, 0.025); q.detail(0.1, () => { q.ball(T, [x, hi + 0.21, 0.09], [0.1, 0.08, 0.04], 6); for (const s of [-1, 1]) q.ball(T, [x + s * 0.2, hi + 0.21, 0.09], [0.09, 0.03, 0.025], 5); }); } shelf(q, x, hi + 0.42, 0.95, i < 2 ? 0.34 : 0.28); } };
/** row of small arches with a cup in each, sunk into the panel under a window of the first floor */
const cups = (q: Part, x: number): void => q.detail(0.08, () => { q.box(SEAM, x - 0.62, x + 0.62, 4.2, 4.46, 0.1, 0.105); for (let k = 0; k < 8; k++) { const c = x - 0.54 + k * 0.155; q.box(E, c - 0.055, c + 0.055, 4.22, 4.38, 0.105, 0.118); q.arc(E, c, 4.38, 0, 0.055, 0.105, 0.118, 0, Math.PI, 5); q.box(SEAM, c - 0.02, c + 0.02, 4.26, 4.37, 0.118, 0.122); } });
const H5: Hole[] = [pane(1.95, 1.5, -1, 3.0, { as: 'none', open: true }), pane(4.3, 1.45, 0.45, 3.0, { as: 'glazed', m: PALE, cols: 2, rows: 2 }), pane(6.95, 1.45, 0.45, 3.0, { as: 'glazed', m: PALE, cols: 2, rows: 2 }), pane(10.75, 3.5, -1, 2.35, { as: 'none', open: true }), { x: 14.2, w: 1.45, lo: -1, hi: 3.02, as: 'door', m: 'sash#6b3f22', light: 'wood', ring: 0, deep: 0.18, wedge: 0 }, pane(16.95, 1.35, 0.1, 3.0, { kind: 'home', m: 'sash#6e5238', rows: 2 }), pane(19.3, 1.35, 0.1, 3.0, { kind: 'home', m: 'sash#6e5238', rows: 2 }), pane(21.55, 1.35, 0.1, 3.0, { kind: 'home', m: 'sash#6e5238', rows: 2 }), pane(24.1, 1.35, -1, 3.0, { kind: 'home', as: 'glazed', m: 'sash#6e5238', deep: 0.5 })];
export const Boes5 = house({
  key: 'boes5', house: 'context-28', photos: ['commons:Bösendorferstraße 05.JPG', 'commons:Bösendorferstraße 11.JPG', 'commons:Bösendorferstraße 12.JPG'], top: TOP5, foot: 3.85, wall: N, trim: T, rough: E, base: E, sashes: F, ground: {},
  sides: [{ edges: [1], L: L5, x: X5, fore: [[0, 3.0, OUT], [L5 - 3.0, L5, OUT]], holes: H5, draw: (q, L) => {
    const lifted = (d: number, draw: (p: Part) => void): void => q.on([0, d], [L, d], (p) => draw(p)), at: Array<[number, number, number]> = [[0, 3.0, OUT], [3.0, L - 3.0, 0], [L - 3.0, L, OUT]];
    for (const [a, b, d] of at) lifted(d, (q) => {
      const P: Pt2[] = [[a, 0], [b, 0]], run = (l: Pt2[], m: Mat = T): void => q.run(P, l, m);
      if (d) { const x = a ? X5[9] : X5[0]; for (const [u, v] of [[a, x - 0.58], [x + 0.58, b]]) q.box(T, u, v, 4.06, 21.5, -0.02, 0.006); for (const [k, y] of [4.06, ...V5.map((v) => v[1])].entries()) q.box(T, x - 0.58, x + 0.58, y, k < 5 ? V5[k][0] : 21.5, -0.02, 0.006); }
      run([[0, 3.62], [0.05, 3.64], [0.09, 3.78], [0.26, 3.9], [0.26, 3.98], [0, 4.06]]); run([[0, 4.55], [0.06, 4.58], [0.17, 4.66], [0.17, 4.74], [0, 4.78]]);
      for (const y of LEDGE) { run([[0, y - 0.42], [0.04, y - 0.4], [0.06, y - 0.32], [0.02, y - 0.3], [0.14, y - 0.14], [0.27, y - 0.06], [0.27, y + 0.0], [0, y + 0.05]]); run([[0, y + 0.05], [0, y + 0.09], [0.1, y + 0.11], [0.12, y + 0.18], [0, y + 0.2]]); }
      run([[0, 21.3], [0.06, 21.32], [0.06, 21.44], [0, 21.46]]); q.dentils(T, a + 0.02, b - 0.02, 21.74, 21.96, 0, 0.3, 0.27, 0.15); run([[0, 21.5], [0.12, 21.62], [0.12, 21.74], [0, 21.75]]); run([[0, 21.96], [0.36, 21.98], [0.42, 22.16], [0.62, 22.42], [0.66, 22.62], [0.66, 22.72], [0, TOP5]]); run([[0.67, 22.71], [0.68, 22.75], [0, TOP5 + 0.05]], 'metal#8a8c88');
    });
    for (const [i, x] of X5.entries()) if (i % 9) { inner(q, x); q.box(E, x - 0.95, x + 0.95, 4.06, 4.55, 0, 0.1); cups(q, x); } else lifted(OUT, (p) => { wingAxis(p, x, i ? L - 3.0 : 0, i ? L : 3.0); cups(p, x); });
    veil(q, X5.slice(1, 9), V5.map(([a, b]) => [a, b, 1.06]), 3); lifted(OUT, (p) => veil(p, [X5[0], X5[9]], V5.map(([a, b]) => [a, b, 1.06]), 8));
    // cut stone of the ground floor, smooth frames round the openings
    const frames = H5.map((h) => ({ ...h, w: h.w + 0.36, hi: h.hi + 0.22 })); let row = 0; q.detail(0.08, () => { for (let y = 0.72; y < 3.6; y += 0.36, row++) { let from = 0; const cut = frames.filter((h) => y < h.hi && y + 0.36 > h.lo - 0.1), put = (a: number, b: number): void => { if (b - a < 0.05) return; q.box(SEAM, a, b, y - 0.012, y + 0.012, 0, 0.005); const n = Math.max(1, Math.round((b - a) / 0.95)); for (let k = 0; k < n; k++) { const v = a + ((k + (row % 2 ? 0.5 : 0.98)) * (b - a)) / n; if (v < b - 0.1 && y < 3.4) q.box(SEAM, v - 0.01, v + 0.01, y, y + 0.36, 0, 0.005); } }; for (const h of cut) { put(from, h.x - h.w / 2); from = h.x + h.w / 2; } put(from, L); } });
    let a = 0; for (const h of [...H5, { x: L + 1, w: 2, hi: 0, lo: -1 } as Hole]) { if (h.lo < 0 || h.x > L) { q.box(FOOT, a, h.x - h.w / 2, -0.6, 0.62, 0, 0.03); a = h.x + h.w / 2; } }
    for (const h of H5.slice(0, 5)) { for (const s of [-1, 1]) { q.box(E, h.x + s * (h.w / 2 + 0.09) - 0.09, h.x + s * (h.w / 2 + 0.09) + 0.09, Math.max(h.lo, 0.62), h.hi + 0.18, 0, 0.035); q.box(E, h.x + s * (h.w / 2 + 0.2) - 0.02, h.x + s * (h.w / 2 + 0.2) + 0.02, Math.max(h.lo, 0.62), h.hi + 0.22, 0, 0.05); } q.box(E, h.x - h.w / 2, h.x + h.w / 2, h.hi, h.hi + 0.18, 0, 0.035); q.box(E, h.x - h.w / 2 - 0.22, h.x + h.w / 2 + 0.22, h.hi + 0.18, h.hi + 0.22, 0, 0.05); }
    // way in on the left, set back; garage; gate with the number over it
    q.box('#2b2e2d', 1.2, 2.7, -0.6, 3.0, -0.95, -0.9); for (const [x, s] of [[1.2, -1], [2.7, 1]]) q.box(E, Math.min(x, x + s * 0.02), Math.max(x, x + s * 0.02), -0.6, 3.0, -0.95, 0); q.box(E, 1.2, 2.7, 3.0, 3.04, -0.95, 0); for (const x of [1.23, 2.2, 2.67]) q.box(PALE, x - 0.03, x + 0.03, -0.6, 3.0, -0.9, -0.84); for (const y of [2.2, 2.96]) q.box(PALE, 1.2, 2.7, y, y + 0.06, -0.9, -0.84); q.limb('metal#b9bcbc', [2.12, 0.7, -0.8], [2.12, 1.9, -0.8], 0.015, 0.015, 5);
    garage(q, 10.75, 3.5, 2.35, '#d8d0b2', '#b5ad92', -0.3); for (const x of [9.0, 12.5]) q.box(E, x - 0.02, x + 0.02, -0.6, 2.35, -0.35, 0); q.box(E, 9.0, 12.5, 2.35, 2.39, -0.35, 0); for (const s of [-1, 1]) field(q, E, 10.75 + s * 0.86 - 0.72, 10.75 + s * 0.86 + 0.72, 2.66, 3.18, 0.035, 0.03);
    field(q, E, 13.42, 14.98, 3.14, 3.58, 0.05, 0.05); q.box('#8d9195', 14.08, 14.4, 3.24, 3.5, 0, 0.04, true); letters(q, '#55585a', '5', 14.24, 3.39, 0.14, 0.04, 0.2, 0.006, true); q.box('#e4e7ea', 13.05, 13.32, 1.3, 1.75, 0, 0.03); q.box('#3f9fc6', 13.05, 13.32, 1.67, 1.75, 0.03, 0.034); q.box('#2a3160', 15.22, 15.6, 1.55, 1.78, 0, 0.03); q.box('#a9bdb8', 15.22, 15.6, 1.28, 1.52, 0, 0.03); for (const x of [15.3, 15.45]) q.box('#a58b48', x - 0.05, x + 0.05, 1.05, 1.24, 0, 0.03);
    // hire of bicycles in the former restaurant
    q.box('#e3e3df', 17.3, 22.4, 3.16, 3.56, 0, 0.07, true); letters(q, '#2c4a78', 'PEDAL POWER', 19.85, 3.36, 0.28, 0.07, 3.4, 0.01, false); for (const x of [15.95, 18.12, 20.42, 22.75]) { q.limb('metal#c3c5c4', [x, 2.86, 0], [x, 2.92, 0.28], 0.012, 0.012, 5); q.ball('metal#c3c5c4', [x, 2.9, 0.32], [0.08, 0.06, 0.09], 6); } pipe(q, 3.12, 21.2, 'metal#b0a894');
  } }],
  rows: plainRow([[3.85, 8.2, ...V5[0]], [8.2, 12.1, ...V5[1]], [12.1, 15.7, ...V5[2]], [15.7, 19.2, ...V5[3]], [19.2, TOP5, ...V5[4]]] as Array<[number, number, number, number]>, { w: 1.16, frame: 0, sill: false, sash: [2, 3] }),
  members: [],
});

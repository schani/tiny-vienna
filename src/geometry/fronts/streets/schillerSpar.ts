import type { Mat, Part } from '../../heroes/iconicKit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { even, house, pipe, type Side } from './viertelKit';

/** Babenbergerstraße 9, Getreidemarkt 20: a house of the years after the war, windows in flat stone frames, fine upright joints round the corner, scroll-less beams under the eaves, a glazed strip in the roof and the board of an estate agent on it. After a photograph of Commons, see photos.md. */

const W: Mat = '#d2cfca', E: Mat = '#c2b6a5', D: Mat = '#b3afa8', G: Mat = '#d8ccb2', LEDGE: Mat = '#7d6a5b', F: Mat = 'sash#e6e6e3', SHEET: Mat = 'metal#747b7d', RED: Mat = 'sash#b3262c', GREEN: Mat = '#1f7a45', TOP = 24.4;
const V: Array<[number, number, number]> = [[6.1, 8.6, 1.15], [10.55, 13.05, 1.15], [14.9, 17.2, 1.15], [19.25, 21.35, 1.15]];
/** flat frame of stone round a window, a second thin edge outside */
const frames = (q: Part, xs: number[]): void => { for (const x of xs) for (const [lo, hi, w] of V) { const a = w / 2, b = a + 0.2; q.box(E, x - b, x - a, lo - 0.2, hi + 0.2, 0, 0.045); q.box(E, x + a, x + b, lo - 0.2, hi + 0.2, 0, 0.045); q.box(E, x - a, x + a, hi, hi + 0.2, 0, 0.045); q.box(E, x - a, x + a, lo - 0.2, lo, 0, 0.045); q.box(E, x - b - 0.05, x + b + 0.05, lo - 0.25, lo - 0.2, 0, 0.08, true); } };
/** fine upright joints, broken at the windows */
const joints = (q: Part, x0: number, x1: number, xs: number[]): void => q.detail(0.05, () => { const n = Math.round((x1 - x0) / 0.31), u = (x1 - x0) / n; for (let k = 1; k < n; k++) { const x = x0 + k * u, cut = xs.some((v) => Math.abs(v - x) < 0.84); let y = 5.62; for (const [lo, hi] of cut ? V : []) { q.box(D, x - 0.013, x + 0.013, y, lo - 0.27, 0, 0.004); y = hi + 0.22; } q.box(D, x - 0.013, x + 0.013, y, 22.6, 0, 0.004); } });
const crown = (q: Part, L: number): void => {
  q.box(D, 0, L, 22.6, 22.66, 0, 0.02); const n = Math.round(L / 0.72), u = L / n; for (let k = 0; k < n; k++) { const x = (k + 0.5) * u; q.box(W, x - 0.12, x + 0.12, 23.2, 23.62, 0, 0.62); q.quad(W, [x - 0.12, 22.78, 0.12], [x + 0.12, 22.78, 0.12], [x + 0.12, 23.2, 0.62], [x - 0.12, 23.2, 0.62]); q.box(W, x - 0.12, x + 0.12, 22.78, 23.2, 0, 0.12); }
  // strip of windows in the roof: three and three between white boards
  q.box('#2d3a46', 0, L, TOP, 25.22, 0, 0.05); const m = Math.max(1, Math.round(L / 1.75)), w = L / m; for (let k = 0; k < m; k++) { q.box('#dcdeda', k * w, k * w + 0.24, TOP, 25.22, 0.05, 0.1); q.box('#dcdeda', (k + 1) * w - 0.24, (k + 1) * w, TOP, 25.22, 0.05, 0.1); for (const v of [0.36, 0.64]) q.box('#cfd2cf', (k + v) * w - 0.03, (k + v) * w + 0.03, TOP, 25.22, 0.05, 0.09); } q.box('#dcdeda', 0, L, TOP, TOP + 0.1, 0.05, 0.12); q.box(SHEET, 0, L, 25.22, 25.36, -0.3, 0.3, true); q.quad(SHEET, [0, 25.36, 0.28], [L, 25.36, 0.28], [L, 25.75, -0.9], [0, 25.75, -0.9]);
};
/** sign of the food shop: red letters, the fir in its green ring */
const spar = (q: Part, x: number, y: number, h = 0.52): void => { letters(q, '#c3242b', 'SPAR', x - 0.4, y, h, 0.05, h * 4.1, 0.08, true); fir(q, x + h * 2.35, y + h * 0.1, h * 0.72, 0.06); };
const fir = (q: Part, x: number, y: number, r: number, z: number): void => { q.arc(GREEN, x, y, 0, r, z - 0.06, z + 0.04, 0, Math.PI * 2, 18); q.arc('#e3e7e1', x, y, r * 0.72, r * 0.84, z + 0.04, z + 0.05, 0, Math.PI * 2, 18); for (const [v, w] of [[0.3, 0.26], [0.02, 0.4], [-0.26, 0.52]]) q.prism('#e3e7e1', [[x - r * w, y + r * v - r * 0.12], [x + r * w, y + r * v - r * 0.12], [x, y + r * v + r * 0.32]], z + 0.04, z + 0.05); };
const glass = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.12, hi: 4.25, as: 'shop', kind: 'food', m: 'sash#5f6466', ring: 0, cols: 2, wedge: 0, seed: 3, ...o });
/** dark box of the blind at the head of a shop window */
const blind = (q: Part, x: number, w: number): void => { q.box('#33353f', x - w / 2, x + w / 2, 3.62, 4.25, -0.12, 0.02); };
const LA = 22.02, LB = 3.93, LC = 27.47, XA = [1.8, 4.55, 7.3, 10.05, 12.8, 15.5, 19.45], XC = even(2.35, 25.1, 9);
/** the fir on a disc that stands out over the street */
const cloth = (q: Part, x: number, y: number): void => { for (const s of [0, 1]) { const v = x + (s ? 0.06 : -0.06); q.on(s ? [v, 1.2] : [v, 0.1], s ? [v, 0.1] : [v, 1.2], (p, l) => fir(p, l / 2, y, 0.48, 0)); } q.box('metal#6a6c6e', x - 0.02, x + 0.02, y + 0.3, y + 0.34, 0, 0.3); };
const long = (edge: number, L: number, xs: number[], holes: Hole[], seed: number, more: (q: Part) => void): Side => ({ edges: [edge], L, x: xs, holes, draw: (q) => { frames(q, xs); crown(q, L); q.box(LEDGE, 0, L, 5.2, 5.5, 0, 0.16, true); q.box(LEDGE, 0, L, 5.36, 5.5, 0, 0.24, true); q.box(G, 0, L, 5.0, 5.2, 0, 0.03); veil(q, xs, V, seed); more(q); } });
export const Bab9 = house({
  key: 'bab9', house: 'context-1345', photos: ['commons:Babenbergerstraße 7,9, Vienna.jpg', 'kartaview:2078338825'], top: TOP, foot: 5.25, wall: W, trim: W, rough: G, base: G, sashes: F, ground: { course: 0.58, len: 60, deep: 0.03, from: 0.35, to: 5.0, foot: [0.35, 0.05, '#a99c86'] },
  sides: [
    long(0, LA, XA, [{ x: 1.75, w: 1.7, lo: -1, hi: 4.0, as: 'door', m: 'sash#6a3b2b', light: 'glass', ring: 0, deep: 0.4 }, glass(4.55, 1.2), glass(7.3, 1.75), glass(10.05, 1.75), glass(12.8, 1.75), glass(15.5, 1.75), glass(19.45, 1.85)], 4, (q) => {
      // portal in a plate of reddish granite
      const R: Mat = '#8f7564'; q.box(R, 0, 0.9, -0.6, 5.0, 0, 0.09); q.box(R, 2.6, 3.4, -0.6, 5.0, 0, 0.09); q.box(R, 0.9, 2.6, 4.0, 5.0, 0, 0.09); letters(q, '#d8d3c8', '9', 2.95, 2.6, 0.26, 0.1, 0.3, 0.02, false);
      for (const x of [7.3, 10.05, 12.8, 15.5]) blind(q, x, 1.75); blind(q, 19.45, 1.85); joints(q, 17.0, LA, [19.45]); pipe(q, 16.93, 22.6); spar(q, 14.4, 4.62); cloth(q, 21.4, 4.0);
      // the board on the roof, on struts
      const a = 11.2, b = 20.9, y0 = 26.75, y1 = 28.45, z = -2.6, S: Mat = 'metal#5c6266', BL: Mat = '#1d3c93'; q.box(BL, a, b, y0, y1, z - 0.14, z, true); q.box('#22318f', a, a + 2.35, y0 - 0.03, y1 + 0.03, z, z + 0.03); letters(q, '#e9ebee', 'JP', a + 1.17, 27.6, 1.15, z + 0.03, 1.95, 0.06, false); letters(q, '#e9ebee', 'JP IMMOBILIEN', a + 5.95, 27.6, 0.82, z, 6.6, 0.06, false);
      for (let k = 0; k < 6; k++) { const x = a + 0.5 + k * 1.74; q.limb(S, [x, 25.4, z - 0.2], [x, y0 + 0.1, z - 0.2], 0.05, 0.05, 4); q.limb(S, [x + 0.7, 25.2, z - 1.6], [x, y1 - 0.4, z - 0.2], 0.04, 0.04, 4); } for (const y of [y0 - 0.28, y0 + 0.02]) q.box(S, a - 0.1, b + 0.1, y, y + 0.05, z - 0.24, z - 0.16);
    }),
    long(1, LB, [LB / 2], [{ x: LB / 2, w: 2.3, lo: -1, hi: 3.85, as: 'glazed', kind: 'food', m: RED, ring: 0, cols: 2, rows: 1, deep: 0.35 }], 2, (q) => { const c = LB / 2; joints(q, 0, LB, [c]); for (const s of [-1, 1]) { const a = c + s * 1.15, b = c + s * 1.42; q.box(RED, Math.min(a, b), Math.max(a, b), -0.6, 4.1, 0, 0.1); } q.box(RED, c - 1.42, c + 1.42, 3.85, 4.1, 0, 0.1); spar(q, c - 0.05, 4.62, 0.5); }),
    // the side on the Getreidemarkt after a street picture of 2024: broad joints like slabs, tall windows over a foot of mauve stone
    long(2, LC, XC, XC.map((x, i) => (i === 7 ? { x, w: 1.7, lo: -1, hi: 4.6, as: 'glazed', kind: 'food', m: 'sash#c9c9c4', ring: 0, cols: 2, rows: 2, deep: 0.3 } : glass(x, 1.7, { lo: 1.4, hi: 4.6, m: 'sash#c9c9c4' }))), 6, (q) => {
      q.box('#8f7f7b', 0, LC, -0.6, 1.3, 0, 0.1, true); q.box(G, XC[7] - 1.12, XC[7] - 0.85, -0.6, 4.6, 0, 0.11); q.box(G, XC[7] + 0.85, XC[7] + 1.12, -0.6, 4.6, 0, 0.11); q.box('#d3cfb9', XC[7] - 0.95, XC[7] + 1.2, 2.72, 2.86, 0, 0.75, true); q.box('#8b8468', XC[7] - 0.85, XC[7] - 0.42, -0.6, 2.72, -0.2, -0.04); q.box('#d3cdb6', XC[7] + 0.42, XC[7] + 0.85, -0.6, 2.72, -0.2, -0.04);
      q.detail(0.05, () => { for (let i = 0; i + 1 < XC.length; i++) { const x = (XC[i] + XC[i + 1]) / 2; q.box(D, x - 0.015, x + 0.015, 5.5, 22.6, 0, 0.004); } for (const y of [9.6, 13.95, 18.2]) q.box(D, 0, LC, y - 0.015, y + 0.015, 0, 0.004); }); for (const x of XC) if (x !== XC[7]) blind(q, x, 1.7);
      cloth(q, XC[7] - 1.25, 4.45); for (const s of [0, 1]) { const x = XC[7] - 1.25 + (s ? 0.06 : -0.06); q.on(s ? [x, 1.15] : [x, 0.1], s ? [x, 0.1] : [x, 1.15], (p, l) => { p.box(RED, 0, l, 3.55, 3.85, -0.06, 0); letters(p, '#ece8e4', 'SPAR', l / 2, 3.7, 0.2, 0, 0.75, 0.006, true); }); } letters(q, '#4a4038', '20', XC[7] + 1.0, 3.4, 0.22, 0.11, 0.3, 0.02, false); pipe(q, LC - 0.14, 22.6, 'metal#c6c2ba');
    }),
  ],
  rows: plainRow([[5.25, 9.7, 6.1, 8.6], [9.7, 14.05, 10.55, 13.05], [14.05, 18.3, 14.9, 17.2], [18.3, TOP, 19.25, 21.35]], { w: 1.15, frame: 0, sill: false, sash: [2, 2] }, []),
  members: [{ is: 'cornice', y: [23.6, TOP], d: 0.8, under: 'none' }],
});

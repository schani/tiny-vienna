import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { sprig, veil } from './opernPieces';
import { blocks, corbels, pil } from './ringPieces';
import { flatBow, giant, hoodOn, jamb, landing, ringRow, sillOn } from './schillerPieces';
import { even, house, pipe } from './viertelKit';

/** Friedrichstraße 8 with its long side on Nibelungengasse and Makartgasse. After photographs of Commons and KartaView, see photos.md. */

const W: Mat = '#d9d4c3', S: Mat = '#dcd8ca', Q: Mat = '#d3cebc', PLI: Mat = '#c4bfae', FR: Mat = 'sash#5c3430', BLK: Mat = 'metal#2a2a2b', GRY: Mat = 'metal#a4abb0';
type Win = [number, 'g' | 'b'];
const dress = (q: Part, L: number, xs: Win[], o: { three?: boolean } = {}): void => {
  for (const [x, k] of xs) {
    // first floor: a small keystone in the blocks; second: gable or bow on scrolls; third: a shelf, a frame in the corner parts; fourth: flat bows
    q.prism(S, [[x - 0.11, 9.98], [x + 0.11, 9.98], [x + 0.17, 10.42], [x - 0.17, 10.42]], 0, 0.2); jamb(q, S, x, 0.575, 7.5, 9.95, 0.13, 0.07);
    jamb(q, S, x, 0.575, 11.75, 14.75, 0.17, 0.09); hoodOn(q, S, W, x, 15.55, k === 'g' ? 1.32 : 1.18, k, { out: 0.5, rise: k === 'g' ? 0.62 : 0.52, drop: 0.78, w: 0.2 }); q.box(S, x - 0.78, x + 0.78, 15.05, 15.5, 0, 0.05);
    jamb(q, S, x, 0.575, 17.55, 19.75, 0.15, 0.08); if (k === 'g') { q.box(S, x - 1.95, x + 1.95, 16.98, 17.2, 0, 0.12, true); blocks(q, S, x - 1.95, x + 1.95, 16.84, 16.97, 0.09, 0.2); sprig(q, S, x, 20.1, 1.0, 0.36, 0.02); } else { sillOn(q, S, x, 0.86, 17.5, 0.2, false); hoodOn(q, S, W, x, 20.1, 0.98, 's', { out: 0.4, drop: 0.48, w: 0.16 }); }
    for (const s of [-1, 1]) q.box(S, x + s * 0.62 - 0.065, x + s * 0.62 + 0.065, 22, 24.02, 0, 0.07); flatBow(q, S, W, x, 1.12, 24.2, { rise: 0.18 }); sillOn(q, S, x, 0.8, 21.98, 0.17, false); if (o.three) for (const s of [-1, 1]) { q.box(S, x + s * 0.98 - 0.36, x + s * 0.98 - 0.27, 22, 24.1, 0, 0.07); }
  }
  // rings over the arches, teeth under the main ledge, scrolls under the eaves
  ringRow(q, S, 0.05, L - 0.05, 5.92, 0.46, 0.74); blocks(q, S, 0, L, 20.78, 20.92, 0.16, 0.22); corbels(q, S, 0, L, 25.35, 26.42, 0.86, 0.82, 0.24); q.box(S, 0, L, 25.2, 25.34, 0, 0.12, true);
};
/** pilasters at both ends of a corner part and the balcony before its window */
const corner = (q: Part, a: number, b: number, c: number, o: { land?: boolean; w?: number } = {}): void => {
  const w = o.w ?? 0.72; for (const x of [a + 0.18 + w / 2, b - 0.18 - w / 2]) { giant(q, S, x, w, 11.5, 20.7, 0.14, 2.7); pil(q, S, x, w * 0.86, 21.62, 25.2, 0.1, { leafy: true }); }
  if (o.land) land(q, a + 0.35, b - 0.35, [a + 0.75, a + 1.3, c - 0.8, c + 0.8, b - 1.3, b - 0.75], [c - 1.0, c + 1.0]);
};
const land = (q: Part, a: number, b: number, at: number[], posts: number[]): void => { landing(q, S, a, b, 11.5, 1.12, at, { drop: 1.25, posts }); for (const x of at) q.detail(0.1, () => { q.arc(S, x, 10.62, 0.02, 0.24, 0.1, 0.55, 0, Math.PI * 2, 9); q.ball(S, [x, 9.86, 0.1], [0.12, 0.16, 0.08], 5); }); };
const V: Array<[number, number, number]> = [[7.5, 9.95, 1.15], [11.75, 14.75, 1.15], [17.55, 19.75, 1.15], [22, 24.2, 1.12]];
const arch = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.5, lo: 0.75, hi: 4.75, arch: true, as: 'sash', m: 'sash#4a3a35', ring: 0.1, out: 0.05, cols: 2, rows: 4, wedge: 0.52, ...o });
/** clear plinth stones between the arches */
const XF = [3.76, ...even(8.17, 25.93, 7)], XN = even(1.315, 53.925, 21), XM = even(1.6, 20.73, 7);
const one = (L: number, o: { hole?: Partial<Hole>; draw?: (q: Part, L: number) => void; land?: boolean; w?: number } = {}): { L: number; x: number[]; holes: Hole[]; draw: (q: Part, L: number) => void } => ({ L, x: [L / 2], holes: [arch(L / 2, { w: 1.9, lo: 0.5, hi: 4.9, ...o.hole })], draw: (q, l) => { dress(q, l, [[l / 2, 'g']]); corner(q, 0, l, l / 2, o); veil(q, [l / 2], V, Math.round(l * 3)); o.draw?.(q, l); } });
const GATE = XN[6];
export const Fr8 = house({
  key: 'sn8', house: 'context-359', photos: ['commons:Wien - Miethaus, Friedrichstraße 8.JPG', 'commons:Wien 01 Nibelungengasse a.jpg', 'commons:Wien 01 Makartgasse a.jpg', 'kartaview:2475665369', 'kartaview:2475665065'], top: 27.2, foot: 7.2, drop: [0.9, 7.2], wall: W, trim: S, rough: Q, base: Q, sashes: FR, ground: { course: 0.44, len: 0.98, deep: 0.07, to: 5.6, foot: [0.75, 0.12, PLI] },
  sides: [
    { edges: [32], up: -0.9, L: 27.48, x: XF, ground: { course: 0 }, rows: { 1: { bays: { 0: { parts: 1 } } } }, holes: [
      { x: 4.4, w: 1.5, lo: -1, hi: 2.35, as: 'glazed', kind: 'fashion', m: GRY, ring: 0, cols: 1, deep: 0.6 }, ...[[1.35, 1.1], [7.6, 1.6]].map(([x, w]): Hole => ({ x, w, lo: 0.55, hi: 2.2, as: 'shop', kind: 'fashion', m: GRY, ring: 0, cols: 1 })),
      { x: 10.1, w: 1.7, lo: 0.15, hi: 3.0, as: 'shop', kind: 'restaurant', m: GRY, ring: 0, cols: 1, unit: [9.2, 14.9] }, { x: 12.1, w: 2.1, lo: -1, hi: 3.0, as: 'glazed', kind: 'restaurant', m: GRY, ring: 0, cols: 2, unit: [9.2, 14.9] }, { x: 14.0, w: 1.5, lo: 0.15, hi: 3.0, as: 'shop', kind: 'restaurant', m: GRY, ring: 0, cols: 1, unit: [9.2, 14.9] },
      { x: 15.75, w: 1.1, lo: 0.85, hi: 2.7, as: 'shop', kind: 'gift', m: 'sash#5d2f22', ring: 0, cols: 1, unit: [15.2, 18.0] }, { x: 17.15, w: 1.35, lo: -1, hi: 2.7, as: 'glazed', kind: 'gift', m: 'sash#5d2f22', ring: 0, cols: 1, unit: [15.2, 18.0] },
      { x: 19.6, w: 2.3, lo: 0.25, hi: 3.15, as: 'shop', kind: 'generic', m: BLK, ring: 0, cols: 2, unit: [18.4, 27] }, { x: 22.0, w: 2.0, lo: -1, hi: 3.15, as: 'glazed', kind: 'generic', m: BLK, ring: 0, cols: 2, unit: [18.4, 27] }, { x: 25.1, w: 3.7, lo: 0.25, hi: 3.15, as: 'shop', kind: 'generic', m: BLK, ring: 0, cols: 3, unit: [18.4, 27] },
    ], draw: (q, L) => {
      dress(q, L, XF.map((x, i): Win => [x, i ? 'b' : 'g'])); corner(q, 0.4, 7.12, XF[0], { land: true }); veil(q, XF, V, 3); for (const s of [-1, 1]) { const c = XF[0] + s * 1.5; for (const [lo, hi] of [[7.5, 9.95], [22, 24.1]]) { q.pane({ x: c, w: 0.6, lo, hi }, 0.07, FR, 1, 2, 0.06); jamb(q, S, c, 0.3, lo, hi, 0.12, 0.13); } }
      // sheet metal of the first shop up to the frieze, joints and windows in it
      const cut: Array<[number, number, number, number]> = [[0.05, 9.05, 2.42, 5.5], [0.05, 0.78, -0.6, 2.42], [1.92, 3.63, -0.6, 2.42], [5.17, 6.78, -0.6, 2.42], [8.42, 9.05, -0.6, 2.42], [0.78, 1.92, -0.6, 0.5], [6.78, 8.42, -0.6, 0.5]]; for (const [a, b, u, v] of cut) q.box(GRY, a, b, u, v, 0, 0.12, true); q.detail(0.05, () => { for (let v = 1.55; v < 9; v += 1.5) q.box('#767d82', v - 0.012, v + 0.012, 2.45, 5.48, 0.12, 0.124); q.box('#767d82', 0.05, 9.05, 2.95, 2.975, 0.12, 0.124); });
      for (const [a, b] of [[1.95, 2.9], [6.4, 7.6]]) { q.box('#3b4449', a, b, 3.55, 4.85, 0.12, 0.128); q.box('#4d5b60', a + 0.05, (a + b) / 2, 3.6, 4.8, 0.128, 0.131); } letters(q, '#2f3336', 'MODART GALLERY', 4.4, 2.68, 0.2, 0.13, 2.6, 0.012, false);
      // restaurant of two storeys behind glass, a red board over it
      q.box('metal#8c9296', 9.15, 15.0, 3.0, 3.25, 0, 0.16, true); for (let k = 0; k < 4; k++) q.pane({ x: 9.88 + k * 1.44, w: 1.36, lo: 3.25, hi: 4.5 }, 0.05, GRY, 1, 0, 0.05); q.box('#d8d8d4', 9.15, 15.0, 4.55, 5.5, 0, 0.16, true); q.box('#a8332a', 10.0, 14.3, 4.62, 5.43, 0.16, 0.19, true); letters(q, '#e8e2d2', 'JULI', 12.1, 5.12, 0.42, 0.195, 2.4, 0.012, true); letters(q, '#e8e2d2', 'RESTAURANT', 12.1, 4.78, 0.2, 0.195, 2.0, 0.01, true); for (const x of [9.12, 15.02]) q.box('#5a5e62', x - 0.06, x + 0.06, 0, 5.5, 0, 0.17, true);
      // small shop in brown wood
      const B: Mat = '#6a3324'; q.box(B, 15.1, 18.05, 2.7, 3.5, 0, 0.14, true); q.box('#d9d0b8', 15.25, 17.9, 2.88, 3.36, 0.14, 0.16, true); letters(q, '#7a2a22', 'SAMBOX', 16.57, 3.12, 0.28, 0.165, 2.2, 0.01, true); for (const [a, b] of [[15.1, 15.2], [16.3, 16.48], [17.83, 18.05]]) q.box(B, a, b, 0, 2.7, 0, 0.1, true); q.box(B, 15.2, 16.3, 0, 0.85, -0.1, 0.06, true);
      // black front of the last shop, half moons of the old arches over it
      q.box(BLK, 18.2, 27.15, 3.15, 4.05, 0, 0.2, true); for (const [a, b] of [[18.2, 18.44], [20.76, 20.99], [23.01, 23.24], [26.96, 27.15]]) q.box(BLK, a, b, 0, 3.15, 0, 0.12, true); q.box(BLK, 18.2, 27.15, -0.6, 0.24, -0.15, 0.08);
      for (const x of XF.slice(3)) { if (x < 16) continue; q.pane({ x, w: 1.7, lo: 4.08, hi: 4.93, arch: true }, 0.01, 'sash#dcdad2', 4, 0, 0.05); q.arc(S, x, 4.08, 0.85, 0.99, 0, 0.12, 0, Math.PI, 14); for (let k = -3; k <= 3; k++) { const a = k * 0.42, t = (r: number, e: number): [number, number] => [x + Math.sin(a + e) * r, 4.08 + Math.cos(a + e) * r]; q.prism(Q, [t(1.0, -0.17), t(1.0, 0.17), t(1.32, 0.17), t(1.32, -0.17)].reverse(), 0, k ? 0.08 : 0.14); } }
    } },
    { edges: [33], up: -0.8, L: 0.3, x: [], holes: [] },
    { edges: [34], up: -0.75, ...one(6.72, { land: true }) },
    { edges: [35], up: -0.65, L: 3.76, x: [1.88], holes: [arch(1.88, { as: 'glazed', kind: 'generic', w: 1.9, lo: -1, hi: 4.9, m: BLK, cols: 2, wedge: 0.46 })], draw: (q, L) => { dress(q, L, [[1.88, 'g']]); veil(q, [1.88], V, 6); q.box('#a5a29a', 0.85, 2.9, -0.5, 0.16, 0, 0.5, true); q.box('#24467a', 0.25, 0.8, 5.05, 5.25, 0.08, 0.1, true); } },
    { edges: [36], up: -0.55, ...one(7.6, { land: true, hole: { lo: 0.4 } }) },
    { edges: [37], up: -0.5, L: 0.3, x: [], holes: [] },
    { edges: [38], up: -0.1, L: 55.24, x: XN, names: [[21.0, 'der Salon', 'beauty']], holes: XN.map((x, i) => (i === 6 ? arch(x, { as: 'door', w: 1.7, lo: -1, m: 'sash#4a3a35', light: 'glass', wedge: 0.4 }) : i === 7 || i === 8 ? arch(x, { as: 'shop', kind: 'beauty', lo: 0.5, unit: [XN[7] - 0.8, XN[8] + 0.8] }) : arch(x, { w: 1.4 }))), draw: (q, L) => {
      dress(q, L, XN.map((x): Win => [x, 'b'])); veil(q, XN, V, 1); for (const c of [3, 10, 17]) land(q, XN[c - 1] - 1.35, XN[c + 1] + 1.35, [XN[c] - 3.9, XN[c] - 1.31, XN[c] + 1.31, XN[c] + 3.9], [XN[c] - 1.31, XN[c] + 1.31]);
      q.detail(0.1, () => mask(q, S, GATE, 4.95, 0.12, 0.5)); q.box('#b9b2a0', GATE - 0.9, GATE + 0.9, -0.4, 0.13, 0, 0.4, true); q.box('#cdd2d2', GATE + 1.05, GATE + 1.4, 1.5, 2.0, 0.07, 0.1, true); pipe(q, 0.14, 25.2); pipe(q, L - 0.14, 25.2); q.box('#24467a', L / 2, L / 2 + 0.6, 5.05, 5.25, 0.08, 0.1, true);
    } },
    { edges: [39], up: 0.3, L: 0.33, x: [], holes: [] },
    { edges: [40], up: 0.35, ...one(7.86, { land: true, hole: { as: 'shop', kind: 'generic', m: 'sash#4a3a35', lo: 0.5 }, draw: (q) => { q.box('#a93029', 0.5, 2.3, 3.3, 3.95, 0.07, 0.2, true); letters(q, '#e8e4dc', 'Birner', 1.4, 3.62, 0.42, 0.205, 1.5, 0.012, true); } }) },
    { edges: [0], up: 0.35, ...one(6.74) },
    { edges: [1], up: 0.3, L: 0.27, x: [], holes: [] },
    { edges: [2], up: 0.2, L: 22.33, x: XM, holes: XM.map((x, i) => arch(x, i === 1 ? { as: 'door', lo: -1, m: 'sash#8a5a34', light: 'glass', w: 1.6 } : { w: 1.55, m: 'sash#cfcab8' })), draw: (q, L) => { dress(q, L, XM.map((x): Win => [x, 'b'])); veil(q, XM, V, 4); for (const x of XM.filter((_, i) => i !== 1)) q.box('#cbc8bb', x - 0.7, x + 0.7, 0.8, 3.95, -0.17, -0.15); q.box('#dedcd2', XM[5] - 0.9, XM[5] + 0.9, 4.0, 4.5, 0.4, 0.46, true); for (const s of [-1, 1]) bracket(q, S, XM[5] + s * 0.7, 4.1, 4.4, 0, 0.42, 0.06); } },
    { edges: [3], up: 0.05, L: 0.3, x: [], holes: [] },
    { edges: [4], up: 0, ...one(6.56, { hole: { w: 2.7, lo: -1, hi: 4.95, as: 'door', m: 'sash#bdb08c', light: 'wood', wedge: 0.42 } }) },
  ],
  rows: plainRow([[7.2, 10.75, 7.5, 9.95], [10.75, 16.8, 11.75, 14.75], [16.8, 20.9, 17.55, 19.75], [20.9, 27.2, 22, 24.2]], { w: 1.15, frame: 0, sash: [2, 3], sill: false, face: 'plain' }, [{ face: 'rough', course: 0.42, len: 1.05, deep: 0.05 }, {}, {}, { w: 1.12 }]),
  members: [{ is: 'belt', y: [6.2, 6.38], d: 0.2 }, { is: 'belt', y: [6.38, 6.55], d: 0.34 }, { is: 'belt', y: [7.2, 7.42], d: 0.14 }, { is: 'belt', y: [10.75, 10.98], d: 0.18 }, { is: 'belt', y: [11.35, 11.58], d: 0.22 }, { is: 'belt', y: [20.45, 20.62], d: 0.08 }, { is: 'cornice', y: [20.92, 21.5], d: 0.5, under: 'none' }, { is: 'cornice', y: [26.42, 27.2], d: 1.05, under: 'none' }],
});

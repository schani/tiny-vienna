import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { sprig, veil } from './opernPieces';
import { archway, blocks, corbels, field, terrace } from './ringPieces';
import { flatBow, hoodOn, jamb, sillOn, slim } from './schillerPieces';
import { eaves, even, house, pipe } from './viertelKit';

/** Operngasse 12 and 14 with their sides on Elisabethstraße, and Elisabethstraße 10. After photographs of Commons and KartaView, see photos.md. */

const BLK: Mat = 'metal#262627', IRO: Mat = 'iron#26282b';
/** board with a name that stands out over the pavement, to be read from both sides */
const flagged = (q: Part, x: number, y: number, w: number, h: number, m: Mat, ink: Mat, lines: Array<[string, number, number]>, serif = false): void => { q.box(m, x - 0.06, x + 0.06, y - h / 2, y + h / 2, 0.3, 0.3 + w, true); q.box(IRO, x - 0.02, x + 0.02, y + h * 0.3, y + h * 0.3 + 0.04, 0, 0.32); for (const s of [1, -1]) q.on(s > 0 ? [x - 0.065, 0.3] : [x + 0.065, 0.3 + w], s > 0 ? [x - 0.065, 0.3 + w] : [x + 0.065, 0.3], (p, l) => { for (const [t, v, k] of lines) letters(p, ink, t, l / 2, y + v * h, k, 0, l * 0.88, 0.01, serif); }); };

// ---------------------------------------------------------------- Operngasse 12 / Elisabethstraße 8: white, five storeys over smooth walls with arches; pilasters with flutes in the second floor, iron before every window

const W12: Mat = '#d2d3d2', S12: Mat = '#d6d7d6', FR12: Mat = 'sash#dfe0de';
const sides = (q: Part, x: number, half: number, lo: number, hi: number, w: number, d: number): void => { for (const s of [-1, 1]) { const a = x + s * half, b = a + s * w; q.box(S12, Math.min(a, b), Math.max(a, b), lo, hi, 0, d); } };
const dress12 = (q: Part, L: number, xs: number[]): void => {
  const S = S12, W = W12, c = xs.map((x, i) => (i ? (xs[i - 1] + x) / 2 : 0)).slice(1), u = xs[1] - xs[0], ends = [0.34, ...c, L - 0.34];
  for (const x of xs) {
    // first floor: flat bows with ears; second: the same between pilasters; third: smooth frames; fourth: shelves; fifth: flat bows
    for (const [lo, hi] of [[6.2, 8.5], [9.95, 12.3]]) { sides(q, x, 0.56, lo, hi - 0.24, 0.17, 0.1); flatBow(q, S, W, x, 1.12, hi, { rise: 0.24, rim: 0.17, d: 0.1, key: 0.22 }); q.box(S, x - 0.8, x + 0.8, lo - 0.12, lo, 0, 0.17, true); }
    jamb(q, S, x, 0.56, 13.75, 15.95, 0.14, 0.07); jamb(q, S, x, 0.55, 17.55, 19.5, 0.14, 0.08); hoodOn(q, S, W, x, 19.98, 0.98, 's', { out: 0.36, drop: 0.36, w: 0.15 }); q.box(S, x - 0.7, x + 0.7, 19.68, 19.96, 0, 0.05); sides(q, x, 0.54, 21.35, 23.1, 0.13, 0.07); flatBow(q, S, W, x, 1.08, 23.3, { rise: 0.2, key: 0 });
    for (const [lo, d] of [[9.95, 0.1], [13.75, 0.1], [17.55, 0.1], [21.35, 0.1]]) { q.box(IRO, x - 0.58, x + 0.58, lo + 0.05, lo + 0.08, d, d + 0.03); q.box(IRO, x - 0.58, x + 0.58, lo + 0.5, lo + 0.54, d, d + 0.03); q.detail(0.06, () => { for (let k = -5; k <= 5; k++) q.box(IRO, x + k * 0.112 - 0.01, x + k * 0.112 + 0.01, lo + 0.06, lo + 0.52, d, d + 0.02); for (let k = -2; k <= 2; k++) q.arc(IRO, x + k * 0.224, lo + 0.29, 0.06, 0.085, d + 0.01, d + 0.03, 0, Math.PI * 2, 6); }); }
  }
  for (const [i, x] of ends.entries()) {
    const edge = i === 0 || i === ends.length - 1, half = edge ? 0.24 : (u - 1.7) / 2; if (half < 0.15) continue;
    // sunk panels of the first floor, fluted pilasters over them, a leaf on the ledge
    q.box(S, x - half, x + half, 5.95, 8.95, 0, 0.09); q.box(S, x - half - 0.05, x + half + 0.05, 8.95, 9.1, 0, 0.15, true); field(q, S, x - half + 0.07, x + half - 0.07, 6.35, 8.75, 0.12, 0.05); q.box(S, x - half - 0.04, x + half + 0.04, 5.62, 5.95, 0, 0.14, true);
    for (const s of edge ? [0] : [-1, 1]) { const e = x + s * half * 0.55, w = edge ? 0.42 : half * 0.8; slim(q, S, e, w, 9.95, 12.75, 0.1); q.detail(0.08, () => { for (const k of [-1, 0, 1]) q.box(S, e + k * w * 0.28 - w * 0.08, e + k * w * 0.28 + w * 0.08, 10.15, 12.1, 0.1, 0.12); }); } sprig(q, S, x, 13.36, 0.8, 0.3, 0.12);
    if (!edge) { field(q, S, x - half + 0.05, x + half - 0.05, 13.8, 15.9, 0.03, 0.05); field(q, S, x - half + 0.05, x + half - 0.05, 17.6, 19.5, 0.03, 0.05); }
  }
  blocks(q, S, 0, L, 9.12, 9.24, 0.14, 0.24); corbels(q, S, 0, L, 16.42, 16.78, 0.4, 0.5, 0.17); corbels(q, S, 0, L, 23.72, 24.26, 0.7, 0.64, 0.22);
};
const V12: Array<[number, number, number]> = [[6.2, 8.5, 1.12], [9.95, 12.3, 1.1], [13.75, 15.95, 1.1], [17.55, 19.5, 1.08], [21.35, 23.3, 1.06]];
const X12a = even(1.55, 25.12, 9), X12b = even(1.35, 22.14, 9);
const arch12 = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.5, lo: 0.45, hi: 4.0, arch: true, as: 'shop', kind: 'restaurant', m: 'sash#d9dad6', ring: 0, cols: 2, unit: [X12a[3] - 1, 26.6], ...o });
/** black slate with the menu of the day */
const slate = (q: Part, x: number, w = 0.55): void => { q.box('#4d3a2c', x - w / 2, x + w / 2, 1.0, 2.5, 0.0, 0.05, true); q.box('#26282a', x - w / 2 + 0.04, x + w / 2 - 0.04, 1.04, 2.46, 0.05, 0.055); q.detail(0.04, () => { for (let k = 0; k < 9; k++) q.box('#b9bab4', x - w * 0.34, x + w * (0.1 + 0.22 * ((k * 7) % 4) / 3), 1.2 + k * 0.13, 1.225 + k * 0.13, 0.055, 0.057); }); };
const beer = (q: Part, x: number): void => { q.box('#26282a', x - 1.2, x + 1.2, 4.22, 4.82, 0.02, 0.16, true); q.box('#7f8a72', x - 1.17, x + 1.17, 4.25, 4.79, 0.16, 0.163); q.box('#1f2322', x - 1.13, x + 1.13, 4.29, 4.75, 0.163, 0.166); letters(q, '#e4e2da', 'BIER & BIERLI', x - 0.05, 4.52, 0.27, 0.168, 1.75, 0.008, false); for (const s of [-1, 1]) q.ball('#3f7a42', [x + s * 1.0, 4.52, 0.17], [0.08, 0.1, 0.006], 8); };
export const Og12 = house({
  key: 'sn12', house: 'r2994197', photos: ['commons:Wien, Operngasse 12-20160621-001.jpg', 'commons:Elisabethstraße 08.JPG', 'commons:Wien 01 Elisabethstraße a.jpg', 'kartaview:2475381673'], top: 25.0, foot: 5.6, wall: W12, trim: S12, rough: W12, base: '#cfd0ce', sashes: FR12, ground: { course: 0, foot: [0.35, 0.05, '#bfbfbb'] },
  sides: [
    { edges: [3], L: 26.67, x: X12a, holes: [{ x: 3.05, w: 3.7, lo: -1, hi: 3.0, as: 'door', m: '#5b4a42', ring: 0, deep: 0.3 }, { x: X12a[2], w: 1.6, lo: -1, hi: 3.95, arch: true, as: 'door', m: 'sash#d3d4d0', light: 'glass', ring: 0, deep: 0.55 }, ...X12a.slice(3).map((x) => arch12(x))], draw: (q, L) => {
      dress12(q, L, X12a); veil(q, X12a, V12, 2); beer(q, X12a[7]); for (const x of [X12a[6] + 1.45, X12a[7] + 1.45]) slate(q, x); q.box(S12, 1.0, 5.1, 3.9, 3.98, 0, 0.04); flatBow(q, S12, '#cfd0ce', 3.05, 3.7, 3.98, { rise: 0.3, key: 0 }); q.box('#24467a', L - 1.3, L - 0.35, 4.55, 4.78, 0.0, 0.03, true); pipe(q, 6.05, 5.4); q.box('#d6d3c8', X12a[2] + 0.95, X12a[2] + 1.2, 2.3, 2.6, 0, 0.03, true);
    } },
    { edges: [2], L: 23.49, x: X12b, holes: [arch12(X12b[0], { unit: [0.2, 7.6] }), arch12(X12b[1], { as: 'glazed', lo: -1, unit: [0.2, 7.6], deep: 0.5 }), arch12(X12b[2], { unit: [0.2, 7.6] }),
      { x: 9.25, w: 1.7, lo: 0.6, hi: 2.85, as: 'shop', kind: 'tobacco', m: BLK, ring: 0, cols: 2, unit: [8.3, 11.7] }, { x: 10.85, w: 1.2, lo: -1, hi: 2.85, as: 'glazed', kind: 'tobacco', m: BLK, ring: 0, cols: 1, unit: [8.3, 11.7] },
      { x: 13.4, w: 2.3, lo: 0.8, hi: 2.85, as: 'shop', kind: 'fastfood', m: 'metal#a3a5a6', ring: 0, cols: 2, unit: [12.1, 23] }, ...[X12b[6], X12b[7], X12b[8]].map((x, i) => arch12(x, { as: i === 0 ? 'glazed' : 'shop', lo: i === 0 ? -1 : 0.45, kind: 'fastfood', unit: [12.1, 23], m: 'sash#6a4a34' }))], draw: (q, L) => {
      dress12(q, L, X12b); veil(q, X12b, V12, 5); beer(q, X12b[0] + 0.1); slate(q, X12b[0] + 1.25, 0.4); slate(q, X12b[1] + 1.25, 0.4); q.box('#24467a', 0.4, 1.3, 4.98, 5.2, 0, 0.03, true);
      // round sign of the brewery with a board below, sign and board of the tobacconist
      const g: Mat = '#1f4a2e'; for (const s of [1, -1]) q.on(s > 0 ? [5.0, 0.35] : [5.12, 1.45], s > 0 ? [5.0, 1.45] : [5.12, 0.35], (p, l) => { p.arc(g, l / 2, 4.5, 0, 0.55, -0.06, 0.01, 0, Math.PI * 2, 18); p.arc('#c9c7bc', l / 2, 4.5, 0.49, 0.55, 0.01, 0.02, 0, Math.PI * 2, 18); letters(p, '#e8e6dd', 'Gösser', l / 2, 4.52, 0.26, 0.012, 0.85, 0.008, true); p.box('#1f2221', l / 2 - 0.5, l / 2 + 0.5, 3.42, 3.88, -0.06, 0.01); letters(p, '#e4e2da', 'BIER &', l / 2, 3.75, 0.14, 0.012, 0.7, 0.006, false); letters(p, '#e4e2da', 'BIERLI', l / 2, 3.56, 0.14, 0.012, 0.7, 0.006, false); }); q.box(IRO, 5.04, 5.08, 4.9, 4.95, 0, 0.5);
      q.box('#1d3a5c', 8.2, 11.75, 2.85, 3.75, 0, 0.16, true); letters(q, '#e6e6e2', 'TABAK', 9.97, 3.3, 0.42, 0.165, 2.2, 0.015, false); awning(q, { m: 'cloth#3a2020', d: 0.9, drop: 0.35, valance: 0.24 }, 8.3, 11.65, 2.98, 0.12); for (const s of [1, -1]) q.on(s > 0 ? [8.05, 0.3] : [8.15, 1.3], s > 0 ? [8.05, 1.3] : [8.15, 0.3], (p, l) => { p.arc('#e2e2de', l / 2, 4.6, 0, 0.42, -0.05, 0.01, 0, Math.PI * 2, 16); p.arc('#b32a2c', l / 2, 4.6, 0.3, 0.42, 0.01, 0.02, 0, Math.PI * 2, 16); letters(p, '#2a2a2a', 'TABAK', l / 2, 4.6, 0.13, 0.012, 0.5, 0.006, false); });
      q.box('#7d2520', 12.05, 23.1, 4.2, 4.85, 0, 0.14, true); letters(q, '#ece4d2', 'LEBERKAS-PEPI', 17.4, 4.52, 0.44, 0.145, 6, 0.02, false); q.box('metal#a3a5a6', 12.1, 14.7, 2.85, 3.0, 0, 0.35, true); q.box('metal#8d9091', 12.2, 14.6, 0.72, 0.8, -0.1, 0.32, true); for (const x of [12.15, 14.65]) q.box('metal#a3a5a6', x - 0.06, x + 0.06, 0, 4.2, 0, 0.1); pipe(q, 11.92, 5.4); pipe(q, L - 0.12, 23.6);
    } },
  ],
  rows: plainRow([[5.6, 9.3, 6.2, 8.5], [9.3, 13.2, 9.95, 12.3], [13.2, 16.9, 13.75, 15.95], [16.9, 20.9, 17.55, 19.5], [20.9, 25.0, 21.35, 23.3]], { w: 1.12, frame: 0, sash: [2, 3], sill: false, face: 'plain' }, [{}, { w: 1.1 }, { w: 1.1 }, { w: 1.08 }, { w: 1.06 }]),
  members: [{ is: 'cornice', y: [5.02, 5.6], d: 0.4, under: 'none' }, { is: 'cornice', y: [9.24, 9.8], d: 0.3, under: 'none' }, { is: 'cornice', y: [12.78, 13.25], d: 0.3, under: 'none' }, { is: 'belt', y: [16.2, 16.36], d: 0.1 }, { is: 'cornice', y: [16.78, 17.3], d: 0.52, under: 'none' }, { is: 'belt', y: [20.9, 21.1], d: 0.16 }, { is: 'cornice', y: [24.26, 25.0], d: 0.9, under: 'none' }],
});

// ---------------------------------------------------------------- Operngasse 14 / Elisabethstraße 7: straw yellow, blocks up to the first floor, a balcony on giant scrolls in the middle, gables over the third floor

const W14: Mat = '#d5c8a8', S14: Mat = '#d8ccb0', Q14: Mat = '#d3c5a5', FR14: Mat = 'sash#cfd2d0';
const dress14 = (q: Part, L: number, xs: number[], land: [number, number], stone: boolean): void => {
  const S = S14, W = W14; for (const [i, x] of xs.entries()) {
    const on = i >= land[0] && i <= land[1]; jamb(q, S, x, 0.6, 7.65, 9.95, 0.14, 0.09); q.box(S, x - 0.8, x + 0.8, 7.42, 7.62, 0, 0.12, true);
    if (!on) { if (stone) { q.balustrade(S, x - 0.72, x + 0.72, 11.72, 0.56, 0.1, 0.25, 0.18); for (const s of [-1, 1]) q.box(S, x + s * 0.86 - 0.13, x + s * 0.86 + 0.13, 11.6, 12.3, 0, 0.2, true); } else field(q, S, x - 0.7, x + 0.7, 11.72, 12.22, 0.05, 0.07); }
    jamb(q, S, x, 0.6, 12.45, 14.85, 0.17, 0.09); hoodOn(q, S, W, x, 15.42, 1.22, 's', { out: 0.52, drop: 0.7, w: 0.17 }); q.box(S, x - 0.8, x + 0.8, 15.05, 15.4, 0, 0.06);
    jamb(q, S, x, 0.58, 16.95, 19.0, 0.16, 0.09); sillOn(q, S, x, 0.95, 16.9, 0.24); hoodOn(q, S, W, x, 19.5, 1.15, 'g', { out: 0.5, rise: 0.52, drop: 0.66, w: 0.17 }); jamb(q, S, x, 0.56, 21.35, 23.2, 0.13, 0.07); q.box(S, x - 0.85, x + 0.85, 23.42, 23.54, 0, 0.16, true);
  }
  const [a, b] = [xs[land[0]] - 1.6, xs[land[1]] + 1.6], at = [a + 0.3, ...even(xs[land[0]] + (xs[1] - xs[0]) / 2, xs[land[1]] - (xs[1] - xs[0]) / 2, land[1] - land[0]), b - 0.3]; terrace(q, S, a, b, 11.62, 1.25, at.flatMap((x, i) => (i && i < at.length - 1 ? [x - 0.28, x + 0.28] : [x])), { drop: 1.15, w: 0.4, h: 0.84 });
  corbels(q, S, 0, L, 6.35, 6.72, 0.36, 0.52, 0.2); corbels(q, S, 0, L, 24.1, 24.62, 0.72, 0.58, 0.2); blocks(q, S, 0, L, 23.86, 23.98, 0.12, 0.26);
};
const V14: Array<[number, number, number]> = [[7.65, 9.95, 1.2], [12.45, 14.85, 1.2], [16.95, 19.0, 1.16], [21.35, 23.2, 1.12]];
const X14a = even(1.95, 30.05, 9), X14b = even(2.2, 23.2, 7), ALI: [number, number] = [18.9, 31.8], M14: Mat = 'metal#a5843c';
const arch14 = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.9, lo: 0.7, hi: 5.0, arch: true, as: 'shop', kind: 'restaurant', m: M14, ring: 0.2, out: 0.1, cols: 2, wedge: 0.5, ...o });
const moon = (q: Part, x: number): void => { q.pane({ x, w: 1.9, lo: 4.05, hi: 5.0, arch: true }, 0.01, 'sash#5a4a3a', 3, 0, 0.05); archway(q, S14, x, 1.9, 5.0, { rim: 0.24, d: 0.12, key: 0.24 }); };
const lamp14 = (q: Part, x: number): void => { q.box(IRO, x - 0.05, x + 0.05, 2.95, 3.1, 0, 0.12); q.box('glow#ffd9a0', x - 0.07, x + 0.07, 2.62, 2.94, 0.08, 0.22, true); };
export const Og14 = house({
  key: 'sn14', house: 'r2994209', photos: ['commons:Wien - Wohn- u. Geschäftshaus, Operngasse 16.JPG', 'commons:Operngasse 16 Ansicht 2.jpg', 'kartaview:2475381673', 'kartaview:2475383465', 'kartaview:2475384041', 'kartaview:2475385241', 'kartaview:2475382937'], top: 25.5, foot: 6.9, wall: W14, trim: S14, rough: Q14, base: Q14, sashes: FR14, ground: { course: 0.46, len: 1.05, deep: 0.05, to: 6.2, foot: [0.6, 0.1, '#c5b99c'] },
  sides: [
    { edges: [8, 7], L: 32.05, x: X14a, holes: [
      { x: 2.0, w: 3.1, lo: 0.3, hi: 3.2, as: 'shop', kind: 'gift', m: 'metal#2c3a55', ring: 0, cols: 2, unit: [0.3, 8] }, { x: 4.6, w: 1.4, lo: -1, hi: 3.0, as: 'glazed', kind: 'gift', m: 'metal#a3a7aa', ring: 0, cols: 1, unit: [0.3, 8] }, { x: 6.7, w: 2.2, lo: 0.3, hi: 3.0, as: 'shop', kind: 'gift', m: 'metal#a3a7aa', ring: 0, cols: 2, unit: [0.3, 8] },
      { x: 10.2, w: 3.0, lo: 0.2, hi: 3.3, as: 'shop', kind: 'home', m: 'metal#8b9296', ring: 0, cols: 2, unit: [8.6, 18.4] }, { x: 12.75, w: 1.7, lo: -1, hi: 3.3, as: 'glazed', kind: 'home', m: 'metal#8b9296', ring: 0, cols: 1, unit: [8.6, 18.4] }, { x: 16.2, w: 4.3, lo: 0.2, hi: 3.3, as: 'shop', kind: 'home', m: 'metal#8b9296', ring: 0, cols: 3, unit: [8.6, 18.4] },
      ...[X14a[5], X14a[6], X14a[7]].map((x) => arch14(x, { unit: ALI })), arch14(X14a[8], { as: 'glazed', w: 1.7, lo: -1, hi: 4.6, unit: ALI, deep: 0.6 }),
    ], draw: (q, L) => {
      dress14(q, L, X14a, [3, 5], false); veil(q, X14a, V14, 4); for (const x of X14a.slice(0, 5)) moon(q, x);
      // two shop fronts of sheet metal and glass
      q.box('#2c3a55', 0.1, 3.75, 3.2, 4.0, 0, 0.2, true); letters(q, '#c9d2dc', 'OPER & REISEN', 1.95, 3.6, 0.3, 0.205, 3.0, 0.015, false); q.box('metal#a3a7aa', 3.8, 8.3, 3.0, 4.0, 0, 0.16, true); for (const x of [3.86, 5.45, 7.95, 8.25]) q.box('metal#a3a7aa', x - 0.07, x + 0.07, 0, 3.0, 0, 0.12); for (const x of [0.25, 3.68]) q.box('#2c3a55', x - 0.1, x + 0.1, 0, 3.2, 0, 0.14);
      const T: Mat = '#2b7488'; q.box(T, 8.5, 14.6, 3.3, 4.0, 0, 0.24, true); letters(q, '#dbe5e6', 'KAUKAS', 11.5, 3.66, 0.4, 0.245, 3.2, 0.015, true); q.box('#4f6f72', 14.65, 18.55, 3.3, 4.0, 0, 0.2, true); for (const x of [8.55, 11.8, 13.72, 18.45]) q.box('metal#8b9296', x - 0.08, x + 0.08, 0, 3.3, 0, 0.14); q.box('metal#8b9296', 8.5, 18.5, -0.6, 0.2, -0.1, 0.08);
      flagged(q, 15.6, 5.35, 2.2, 1.2, '#1f5f8c', '#d8e2e8', [['KAUKAS', -0.06, 0.34], ['Contemporary', -0.32, 0.16]], true); flagged(q, X14a[7] + 1.75, 4.55, 0.95, 0.95, '#3a1f24', '#e6ddd2', [['ALI', 0.14, 0.26], ['OCAKBAŞI', -0.18, 0.17]]);
      for (const x of [X14a[5], X14a[6], X14a[7]]) q.box(M14, x - 0.95, x + 0.95, 3.6, 3.75, -0.2, -0.1); for (const x of [X14a[6] + 1.75, X14a[7] + 1.4, X14a[8] + 1.35]) lamp14(q, x); q.box('#b4ab97', X14a[8] - 1.1, X14a[8] + 1.1, -0.5, 0.15, 0, 0.6, true); q.box('#24467a', L - 1.0, L - 0.25, 5.45, 5.65, 0.05, 0.08, true); pipe(q, 0.14, 23.9);
    } },
    { edges: [6], L: 25.42, x: X14b, holes: X14b.map((x, i) => (i < 4 ? arch14(x, { unit: [0.3, 14.4] }) : i === 6 ? arch14(x, { as: 'door', lo: -1, hi: 4.7, w: 1.9, m: 'sash#54382a', light: 'glass' }) : arch14(x, { as: 'sash', m: 'sash#8d8778', w: 1.7, rows: 3 }))), draw: (q, L) => {
      dress14(q, L, X14b, [2, 4], true); veil(q, X14b, V14, 1); for (const x of [X14b[0] + 1.75, X14b[1] + 1.75, X14b[2] + 1.75]) lamp14(q, x); for (const x of X14b.slice(0, 4)) q.box(M14, x - 0.95, x + 0.95, 3.6, 3.75, -0.2, -0.1); flagged(q, X14b[1] + 1.45, 4.6, 0.95, 0.95, '#3a1f24', '#e6ddd2', [['ALI', 0.14, 0.26], ['OCAKBAŞI', -0.18, 0.17]]); q.box('#24467a', 0.25, 1.1, 5.45, 5.65, 0.05, 0.08, true); q.detail(0.1, () => mask(q, S14, X14b[6], 5.05, 0.14, 0.5)); q.box('#d9b93a', X14b[6] - 1.75, X14b[6] - 1.45, 1.4, 1.8, 0.05, 0.08, true); pipe(q, L - 0.14, 23.9);
    } },
  ],
  rows: plainRow([[6.9, 11.2, 7.65, 9.95], [11.2, 16.0, 12.45, 14.85], [16.0, 20.75, 16.95, 19.0], [20.75, 25.5, 21.35, 23.2]], { w: 1.2, frame: 0, sash: [2, 2], sill: false, face: 'plain' }, [{ face: 'rough', course: 0.46, len: 1.05, deep: 0.05 }, {}, { w: 1.16 }, { w: 1.12 }]),
  members: [{ is: 'belt', y: [6.05, 6.3], d: 0.1 }, { is: 'cornice', y: [6.72, 7.18], d: 0.5, under: 'none' }, { is: 'belt', y: [10.9, 11.15], d: 0.14 }, { is: 'cornice', y: [11.3, 11.6], d: 0.34, under: 'none' }, { is: 'belt', y: [20.85, 21.1], d: 0.2 }, { is: 'belt', y: [23.68, 23.84], d: 0.1 }, { is: 'cornice', y: [24.62, 25.5], d: 0.95, under: 'none' }],
});

// ---------------------------------------------------------------- Elisabethstraße 10: ochre with joints, gables over the second floor, shelves on scrolls over the third, blocks at both ends

const W10: Mat = '#cdba98', S10: Mat = '#d1c1a2', FR10: Mat = 'sash#d6d8d4';
const X10 = [2.35, 5.9, 9.1, 12.32, 15.54, 18.75, 22.3];
const V10: Array<[number, number, number]> = [[5.6, 7.8, 1.12], [9.45, 11.7, 1.12], [13.3, 15.5, 1.1], [17.1, 19.05, 1.08]];
export const El10 = house({
  key: 'sn10', house: 'r2994199', photos: ['commons:Wien 01 Elisabethstraße a.jpg', 'commons:Elisabethstraße 08.JPG'], top: 22.9, foot: 5.0, wall: W10, trim: S10, rough: W10, base: '#cbb996', sashes: FR10, ground: { course: 0.44, len: 1.5, deep: 0.025, foot: [0.95, 0.07, '#c0b090'] },
  sides: [{ edges: [0], L: 24.65, x: X10, holes: [
    { x: X10[0], w: 1.5, lo: -1, hi: 3.7, as: 'door', m: 'sash#6b4a34', ring: 0.12, light: 'glass' }, ...[1, 2, 4, 5].map((i): Hole => ({ x: X10[i], w: 1.2, lo: 1.35, hi: 3.7, as: 'sash', m: FR10, ring: 0.14, cols: 2, rows: 2, sill: true })), { x: X10[3], w: 1.9, lo: -1, hi: 4.15, arch: true, as: 'door', m: 'sash#4f3526', light: 'glass', ring: 0.2, out: 0.14, deep: 0.5 }, { x: X10[6], w: 1.8, lo: -1, hi: 3.75, as: 'way', deep: 5, ring: 0.1 },
  ], draw: (q, L) => {
    const S = S10, W = W10; veil(q, X10, V10, 3); for (const [i, x] of X10.entries()) {
      const end = i === 0 || i === 6; jamb(q, S, x, 0.56, 5.6, 7.8, 0.16, 0.09); q.box(S, x - 0.84, x + 0.84, 5.46, 5.6, 0, 0.17, true); hoodOn(q, S, W, x, 7.98, 0.95, 's', { out: 0.26, drop: 0.34, w: 0.13 }); sprig(q, S, x, 8.34, 0.8, 0.26, 0.02);
      jamb(q, S, x, 0.56, 9.45, 11.7, 0.17, 0.09); q.box(S, x - 0.78, x + 0.78, 11.9, 12.16, 0, 0.06); hoodOn(q, S, W, x, 12.18, 1.1, 'g', { out: 0.46, rise: 0.46, drop: 0.56, w: 0.17 }); field(q, S, x - 0.75, x + 0.75, 8.92, 9.32, 0.05, 0.06);
      jamb(q, S, x, 0.55, 13.3, 15.5, 0.16, 0.08); sillOn(q, S, x, 0.88, 13.28, 0.2); hoodOn(q, S, W, x, 15.95, 1.02, 's', { out: 0.42, drop: 0.5, w: 0.16 }); jamb(q, S, x, 0.54, 17.1, 19.05, 0.14, 0.08); q.box(S, x - 0.8, x + 0.8, 16.96, 17.1, 0, 0.16, true); q.box(S, x - 0.86, x + 0.86, 19.34, 19.46, 0, 0.18, true);
      if (end) for (const s of [-1, 1]) for (let k = 0; k < 33; k++) { const y = 5.1 + k * 0.46; if (y > 19.8 || Math.abs(y - 8.6) < 0.35) continue; const e = x + s * (s * (x < 9 ? -1 : 1) > 0 ? L - 22.3 - 0.35 : 1.62), h = k % 2 ? 0.3 : 0.22; q.box(S, e - h, e + h, y, y + 0.41, 0, 0.055, true); }
    }
    blocks(q, S, 0, L, 8.42, 8.54, 0.16, 0.24); corbels(q, S, 0, L, 21.3, 21.95, 0.72, 0.66, 0.22); q.box(S, 0, L, 20.2, 20.36, 0, 0.12, true); for (let k = 0; k < 6; k++) sprig(q, S, (X10[k] + X10[k + 1]) / 2, 20.78, 1.6, 0.42, 0.02);
    // portal: an arch between two strips with a shelf on scrolls
    archway(q, S, X10[3], 1.9, 4.15, { rim: 0.2, d: 0.16, key: 0.16 }); for (const s of [-1, 1]) { q.box(S, X10[3] + s * 1.32 - 0.16, X10[3] + s * 1.32 + 0.16, -0.5, 4.2, 0, 0.13, true); bracket(q, S, X10[3] + s * 1.32, 4.0, 4.55, 0, 0.4, 0.24); } q.box(S, X10[3] - 1.65, X10[3] + 1.65, 4.55, 4.72, 0, 0.5, true); q.box('#aaa08a', X10[3] - 1.0, X10[3] + 1.0, -0.5, 0.14, 0, 0.35, true); letters(q, '#2f3338', '10', X10[3] + 1.75, 3.0, 0.24, 0.05, 0.3, 0.01, true); pipe(q, 0.12, 20.6); pipe(q, L - 0.12, 20.6); eaves(q, L, 22.9, 0.7, 0.35, -0.3, 'metal#6f6a61');
  } }],
  rows: plainRow([[5.0, 8.9, 5.6, 7.8], [8.9, 12.95, 9.45, 11.7], [12.95, 16.7, 13.3, 15.5], [16.7, 22.9, 17.1, 19.05]], { w: 1.12, frame: 0, sash: [2, 3], sill: false, face: 'joints', course: 0.46, len: 40, deep: 0.012 }, [{}, {}, { w: 1.1 }, { w: 1.08 }]),
  members: [{ is: 'cornice', y: [4.8, 5.14], d: 0.24, under: 'none' }, { is: 'cornice', y: [8.54, 8.88], d: 0.34, under: 'none' }, { is: 'belt', y: [16.55, 16.75], d: 0.14 }, { is: 'cornice', y: [21.95, 22.9], d: 0.95, under: 'none' }],
});

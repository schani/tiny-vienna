import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import type { FrontRow } from '../plan';
import type { DisplayTile } from '../../shopRooms';
import { letters, type Hole } from './herrengassePieces';
import { glazed, ledge, rails, slope } from './kaerntnerPieces';
import { rope } from './singerPieces';
import { bowed, even, house, same, type Side } from './viertelKit';

/** Singerstraße: the business houses of 1910 to 1960 near Stock-im-Eisen-Platz and the big corner house at Riemergasse. */

const IRON: Mat = 'iron#26282b', WHITE: Mat = 'sash#dedcd5';
type Both = [number, number];
type Kind = Exclude<DisplayTile, 'vacant'>;
const wide = (L: number, n: number, edge: number): number[] => even(edge + (L - 2 * edge) / (2 * n), L - edge - (L - 2 * edge) / (2 * n), n);
/** hole in the ground floor that `glassy` fills */
const open = (x: number, w: number, hi: number, lo = -1): Hole => ({ x, w, lo, hi, as: 'none', open: true, ring: 0 });
/** big panes in a thin frame, several over the width, the foot of stone */
const big = (q: Part, x: number, w: number, lo: number, hi: number, kind: Kind, n: number, m: Mat, z = -0.18, doors: number[] = []): void => { glazed(q, { kind, from: x - w / 2, width: w, seed: (x * 0.31) % 1 }, x - w / 2, x + w / 2, lo, hi, z, m, n, doors, 0.05); if (lo > 0.1 && lo < 1) q.box(m, x - w / 2, x + w / 2, -0.6, lo, z - 0.06, z + 0.06); };

// ---------------------------------------------------------------- no. 3, Hotel Royal: pale green mosaic between white strips, Firenze below

const MOSAIC: Mat = '#aab2a4', X3 = wide(29.2, 9, 0.5);
export const S3 = house({
  key: 'sm03', house: 'w29010320', photos: ['commons:Hotel Royal, Singerstraße 3, Vienna.jpg'],
  top: 27.3, foot: 5.3, wall: MOSAIC, trim: '#cdcbc1', base: '#cdc6b2', sashes: WHITE,
  sides: [{
    edges: [2, 1, 0], L: 29.2, x: X3, holes: [open(4.6, 7.4, 3.1), open(18.6, 19.4, 3.1), ...same<Hole>(X3.slice(3), { w: 2.1, lo: 3.95, hi: 4.95, as: 'sash', m: WHITE, ring: 0.05, out: 0.03, cols: 3 })],
    draw: (q, L) => {
      big(q, 4.6, 7.4, 0.05, 3.1, 'hotel', 5, 'metal#7a5a3a', -0.35, [1, 2]); big(q, 18.6, 19.4, 0.55, 3.1, 'restaurant', 11, 'metal#6a4a34', -0.18, [4]); for (const x of [0, ...X3.slice(1).map((v, i) => (v + X3[i]) / 2), L]) q.box('#c6c8bc', Math.max(0, x - 0.2), Math.min(L, x + 0.2), 5.4, 26.4, 0, 0.09);
      q.box('metal#b7a98a', 1.0, 9.0, 3.3, 3.65, 0, 2.2, true); letters(q, '#4a3a2c', 'HOTEL ROYAL', 4.6, 3.47, 0.24, 2.205, 3.0, 0.006, false); letters(q, 'glow#d9a43c', 'FIRENZE', 6.6, 4.15, 0.6, 2.0, 3.4, 0.08, false); letters(q, 'glow#3f63a8', 'SETTIMO CIELO', 2.6, 4.05, 0.42, 2.0, 3.0, 0.06, false);
      q.on([0.9, 0.35], [0.9, 1.5], (p, l) => { [...'HOTEL'].forEach((t, i) => { p.box('#8c2f2a', l / 2 - 0.42, l / 2 + 0.42, 19.0 - i * 1.75, 20.45 - i * 1.75, -0.12, 0.12, true); letters(p, 'glow#e5dcb8', t, l / 2, 19.72 - i * 1.75, 1.15, 0.125, 0.8, 0.02, false); }); }); q.on([0.9, 0.3], [0.9, 3.6], (p, l) => letters(p, 'glow#d9a24a', 'Royal', l / 2, 10.6, 1.5, 0, 3.3, 0.12)); for (const y of [10.4, 13.6, 17.0, 20.2]) q.limb(IRON, [0.9, y, 0], [0.9, y, 1.0], 0.035, 0.035, 5);
    },
  }],
  rows: ([[5.3, 9.2], [9.2, 12.7], [12.7, 16.2], [16.2, 19.7], [19.7, 23.2], [23.2, 27.3]] as Both[]).map(([a, b]): FrontRow => ({ y: [a, b], w: 1.85, lo: a + 0.95, hi: a + 2.65, frame: 0.07, sash: [3, 1] })),
  members: [{ is: 'cornice', y: [26.7, 27.32], d: 0.55, under: 'none' }, { is: 'awning', line: 0, over: [2.65, 8.4], y: 3.75, awning: { m: '#d5c9b8', stripe: '#9c4640', d: 2.3, drop: 0.6, valance: 0.22 } }],
});

// ---------------------------------------------------------------- no. 4: grey plaster, five wide windows of four lights in each storey

const GREY4: Mat = '#8f908f', X4 = wide(21.4, 5, 0.2);
export const S4 = house({
  key: 'sm04', house: 'w170277872', photos: ['commons:Singerstr4.JPG'],
  top: 24.5, foot: 5.3, wall: GREY4, trim: '#c7c4ba', base: '#b7b0a2', sashes: 'sash#cfccc3',
  sides: [{ edges: [0], names: [[17.1, 'Akakiko', 'fastfood']], L: 21.4, x: X4, holes: X4.map((x, i) => open(x, i === 4 ? 3.3 : 3.7, 3.7)), draw: (q, L) => { X4.forEach((x, i) => big(q, x, i === 4 ? 3.3 : 3.7, i === 4 ? 0.05 : 0.45, 3.7, 'fastfood', 2, 'metal#2c2d2d', i === 4 ? -0.6 : -0.2, i === 4 ? [0, 1] : i === 1 ? [1] : [])); letters(q, 'glow#dcdcd8', "McDonald's", L * 0.45, 4.5, 0.95, 0.16, 6.4, 0.16, false); q.box('metal#8d8f8e', 0, L, 5.2, 5.32, 0, 0.12); } }],
  rows: ([[5.3, 9.7], [9.7, 13.7], [13.7, 17.4], [17.4, 21.0], [21.0, 24.5]] as Both[]).map(([a, b], i): FrontRow => ({ y: [a, b], w: 2.75, lo: a + 0.85, hi: a + (i ? 2.7 : 3.1), frame: 0.07, sash: [4, 1] })),
  members: [{ is: 'cornice', y: [24.15, 24.52], d: 0.28, under: 'none' }],
});

// ---------------------------------------------------------------- no. 6, Matschakerhof: cream, round windows under straight hoods in the first storey

const IVORY: Mat = '#cdc4aa', X6 = even(1.45, 15.05, 6);
export const S6 = house({
  key: 'sm06', house: 'w170277875', photos: ['commons:Matschakerhof, Singerstraße 6, Vienna.jpg', 'commons:Wohn- und Geschäftshaus Singerstraße 6, Vienna.jpg'],
  top: 24.75, foot: 4.8, wall: IVORY, trim: '#c1b89f', base: '#cfcfcb', sashes: WHITE,
  sides: [{
    edges: [27], L: 16.5, x: X6, holes: [open(3.1, 5.2, 3.0), open(9.3, 5.6, 3.7), { x: 14.6, w: 1.7, lo: -1, hi: 3.1, as: 'door', m: 'sash#6a4530', light: 'glass', ring: 0.12 }],
    draw: (q) => { big(q, 3.1, 5.2, 0.5, 3.0, 'jewelry', 4, 'metal#8d8a80', -0.18, [1]); const D: Mat = '#33333a'; for (const [x, w, d] of [[7.4, 1.7, false], [9.3, 1.3, true], [11.2, 1.7, false]] as Array<[number, number, boolean]>) big(q, x, w, d ? 0.05 : 0.5, 2.8, 'fashion', 1, 'metal#26262a', -0.16, d ? [0] : []); q.box(D, 6.5, 12.1, 2.8, 3.85, 0, 0.1, true); for (const x of [6.52, 8.44, 10.16, 12.08]) q.box(D, x - 0.22, x + 0.22, -0.5, 2.85, -0.25, 0.1); letters(q, '#dcdad4', 'BILLA', 9.0, 3.3, 0.5, 0.105, 2.4, 0.02, false); q.on([12.5, 0.15], [12.5, 1.25], (p, l) => { p.box(D, 0, l, 3.7, 4.5, -0.08, 0.08, true); letters(p, '#dcdad4', 'BILLA', l / 2, 4.1, 0.26, 0.082, 0.9, 0.005, false); }); },
  }],
  rows: [
    { y: [4.8, 8.7], w: 1.25, lo: 5.55, hi: 7.6, arch: true, frame: 0.18, sill: true, head: 'slab', frieze: 0.2, out: 0.3, sash: [2, 3] }, { y: [8.7, 12.8], w: 1.22, lo: 9.6, hi: 11.6, frame: 0.18, sill: true, head: 'slab', frieze: 0.18, out: 0.28, sash: [2, 3] }, { y: [12.8, 16.4], w: 1.2, lo: 13.55, hi: 15.4, frame: 0.12, sill: true, sash: [2, 3] }, { y: [16.4, 20.1], w: 1.18, lo: 17.2, hi: 19.0, frame: 0.12, sill: true, sash: [2, 3] }, { y: [20.1, 24.75], w: 1.15, lo: 20.8, hi: 22.4, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.7, 4.95], d: 0.1 }, { is: 'belt', y: [12.4, 12.8], d: 0.07 }, { is: 'belt', y: [16.1, 16.4], d: 0.07 }, { is: 'cornice', y: [23.7, 24.77], d: 0.6, under: 'none' }],
});

// ---------------------------------------------------------------- no. 8 with Liliengasse 2: three storeys of dark glass, over them cream stone with flutes between windows in threes

const STONE8: Mat = '#c9c3b7', COAL: Mat = '#45494c', PANEL8: Mat = '#c5c3bd';
const threes = (cs: number[]): number[] => cs.flatMap((c) => [c - 1.0, c, c + 1.0]);
const glass8 = (edges: number[], L: number, cs: number[], w: number): Side => ({
  edges, L, x: threes(cs), ground: { wall: PANEL8 }, holes: cs.flatMap((c) => [open(c, w, 3.6)]),
  draw: (q) => {
    cs.forEach((c, i) => { big(q, c, w, 0.4, 3.6, i % 2 ? 'fashion' : 'home', 3, 'metal#2c2f31', -0.2, i % 3 === 1 ? [1] : []); for (const [lo, hi] of [[4.55, 6.5], [7.35, 9.25]] as Both[]) { q.box(COAL, c - w / 2, c + w / 2, lo - 0.8, hi + 0.12, 0, 0.05); q.pane({ x: c, w: w - 0.3, lo, hi }, 0.06, 'metal#2c2f31', 5, 2, 0.05, '#4a565c'); } });
    ledge(q, COAL, 0, L, 0, [[0, 9.45], [0.12, 9.52], [0.3, 9.7], [0.3, 9.9], [0, 9.98]]);
    const e = [0.25, ...cs.slice(1).map((v, i) => (v + cs[i]) / 2), L - 0.25]; for (const x of e) { const h = x < 0.5 || x > L - 0.5 ? 0.25 : Math.max(0.3, (cs[1] ? cs[1] - cs[0] : 3) / 2 - 1.55); q.box(STONE8, x - h, x + h, 10.1, 22.6, 0, 0.14); q.detail(0.1, () => { const n = Math.max(1, Math.round(h / 0.17)); for (let k = -n + 1; k < n; k++) q.box(STONE8, x + k * 0.26 - 0.07, x + k * 0.26 + 0.07, 10.4, 22.2, 0.14, 0.2); }); }
    for (const c of cs) for (const y of [14.05, 18.2]) q.detail(0.1, () => { for (let k = -3; k <= 3; k++) q.ball(STONE8, [c + k * 0.4, y + (k % 2 ? 0.1 : -0.05), 0.04], [0.2, 0.22, 0.07], 6); });
  },
});
const C8 = wide(57.0, 13, 0.5);
export const S8 = house({
  key: 'sm08', shopNames: { 0: [[3, 'Kitz', 'fashion']], 2: [[25.2, 'Eden Bar', 'bar'], [33.3, 'Herrenfriseur Gihl', 'hair'], [47, 'Hartmann Wien', 'optician']], 4: [[0.6, 'Novita', 'fashion']] }, house: 'w108573905', photos: ['commons:Liliengasse 2 Gesamt.jpg', 'commons:Haus-Liliengasse 2-01.jpg'],
  top: 25.05, foot: 9.9, wall: STONE8, trim: '#cfc9be', base: PANEL8, sashes: 'sash#5a564e',
  sides: [glass8([6], 8.9, [2.4, 6.5], 3.5), { edges: [7], L: 1.0, x: [], ground: { wall: PANEL8 } }, glass8([8], 57.0, C8, 3.7), { edges: [9], L: 0.85, x: [], ground: { wall: PANEL8 } }, glass8([10], 10.3, [2.75, 7.55], 4.1)],
  rows: [
    { y: [9.9, 14.4], w: 0.78, lo: 10.9, hi: 13.4, frame: 0.04, sill: true, sash: [1, 3] }, { y: [14.4, 18.5], w: 0.78, lo: 15.0, hi: 17.4, frame: 0.04, sill: true, sash: [1, 3] }, { y: [18.5, 25.05], w: 0.78, lo: 19.3, hi: 21.4, frame: 0.04, sill: true, sash: [1, 3] },
  ],
  members: [{ is: 'cornice', y: [22.6, 25.07], d: 1.35, under: 'blocks', step: 0.6 }],
});

// ---------------------------------------------------------------- no. 10 with Liliengasse 1, bankers Winter & Co.: brown granite and glass below, grey stone above, a round corner

const GRAN: Mat = '#7a6a5e', DUST: Mat = '#b9b4a7', DUST2: Mat = '#c0bbae';
const bank10 = (edges: number[], L: number, n: number, text: string): Side => {
  const cs = wide(L, n, 0.4), w = (L - 0.8) / n - 0.75;
  return {
    edges, L, x: cs.flatMap((c) => [c - 0.72, c + 0.72]), holes: cs.map((c) => open(c, w, 3.55)),
    draw: (q) => {
      cs.forEach((c, i) => { big(q, c, w, 0.5, 3.55, 'bank', 3, 'metal#2e2b28', -0.2, i === n - 1 ? [1] : []); for (const [lo, hi] of [[5.0, 7.2], [8.25, 10.35]] as Both[]) { q.pane({ x: c, w, lo, hi }, 0.03, 'metal#2e2b28', 3, 1, 0.06, '#48535a'); q.box('#6b5c51', c - w / 2, c + w / 2, lo - 0.55, lo, 0, 0.05); } }); for (const c of [0.2, ...cs.slice(1).map((v, i) => (v + cs[i]) / 2), L - 0.2]) q.box(GRAN, c - 0.3 < 0 ? 0 : c - 0.3, Math.min(L, c + 0.3), -0.5, 10.7, 0, 0.12);
      if (text) letters(q, 'metal#d3d1ca', text, L / 2, 4.1, 0.62, 0.14, L * 0.8, 0.1, false); for (const c of cs) q.detail(0.1, () => { for (const y of [14.75, 18.35, 21.9]) for (let k = -1; k <= 1; k++) q.ball(DUST2, [c + k * 0.3, y, 0.04], [0.16, 0.2, 0.06], 6); }); slope(q, 0, L, 29.5, 0.5, 31.0, -0.6, '#4f545a');
    },
  };
};
export const S10 = house({
  key: 'sm10', house: 'w141396085', photos: ['commons:Liliengasse1.JPG'],
  top: 29.5, foot: 10.95, wall: DUST, trim: DUST2, base: GRAN, sashes: WHITE,
  sides: [
    bank10([20], 19.9, 5, 'BANK A.G. WINTER & CO.'),
    { edges: [21], L: 1.8, x: [], holes: [open(0.9, 1.5, 3.55)], draw: (q, L) => { big(q, 0.9, 1.5, 0.05, 3.55, 'bank', 1, 'metal#2e2b28', -0.7, [0]); const g = bowed(q, { c: L / 2, half: 1.35, r: 1.6, y0: 4.0, y1: 11.0, floors: [[5.0, 7.2], [8.25, 10.35]], wall: GRAN, sash: 'metal#2e2b28', pier: 0.2, rows: 1 }), f = bowed(q, { c: L / 2, half: 1.35, r: 1.6, y0: 11.2, y1: 28.0, floors: [[12.3, 14.2], [15.9, 17.8], [19.4, 21.2], [22.8, 24.5]], wall: DUST, sash: WHITE, pier: 0.4 }); q.run(g, [[0, 10.9], [0.12, 11.0], [0.2, 11.2], [-0.1, 11.3]], GRAN); q.run(f, [[0, 27.0], [0.2, 27.3], [0.9, 28.6], [1.0, 29.4], [0.5, 29.55]], DUST2); q.run(f, [[0.5, 29.5], [0.2, 30.4], [-0.5, 31.0], [-1.6, 31.15]], '#4f545a'); } },
    bank10([22], 29.3, 7, 'BANK A.G. WINTER & CO.'),
  ],
  rows: [
    { y: [10.95, 15.1], w: 1.05, lo: 12.3, hi: 14.2, frame: 0.12, sill: true, sash: [2, 2] }, { y: [15.1, 18.7], w: 1.05, lo: 15.9, hi: 17.8, frame: 0.12, sill: true, sash: [2, 2] }, { y: [18.7, 22.2], w: 1.05, lo: 19.4, hi: 21.2, frame: 0.12, sill: true, sash: [2, 2] }, { y: [22.2, 29.5], w: 1.05, lo: 22.8, hi: 24.5, frame: 0.12, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [10.7, 11.2], d: 0.22, under: 'none', m: GRAN }, { is: 'belt', y: [25.3, 25.6], d: 0.14 }, { is: 'cornice', y: [27.6, 29.52], d: 1.1, under: 'blocks', step: 0.8 }],
});

// ---------------------------------------------------------------- no. 12, Hypo Vorarlberg: cream frames, two storeys of iron barred glass, small slate eaves

const CHALK12: Mat = '#cbc7ba', X12 = wide(17.0, 5, 0.3);
export const S12 = house({
  key: 'sm12', house: 'w185195995', photos: ['commons:HypobankVorarlberg in Vienna.JPG'],
  top: 27.8, foot: 11.6, wall: CHALK12, trim: '#d0ccc0', sashes: WHITE,
  sides: [{
    edges: [17], L: 17.0, x: X12.flatMap((c) => [c - 0.7, c + 0.7]), holes: X12.map((c) => open(c, 2.8, 4.0)),
    draw: (q, L) => {
      X12.forEach((c, i) => { big(q, c, 2.8, i ? 0.6 : 0.05, 4.0, 'bank', 2, 'metal#2b2e30', -0.25, i ? [] : [0, 1]); for (const [lo, hi] of [[5.0, 7.5], [8.6, 10.9]] as Both[]) { q.box('#3f4446', c - 1.42, c + 1.42, lo - 0.08, hi + 0.08, 0, 0.02); q.pane({ x: c, w: 2.7, lo, hi }, 0.03, 'metal#3a3f40', 6, 4, 0.035, '#5a666b'); rails(q, IRON, c - 1.4, c + 1.4, lo - 0.05, 0.85, 0.22, 0.14, 0.04); } }); q.quad('metal#6b6f70', [0, 4.35, 0.55], [L, 4.35, 0.55], [L, 4.75, 0.02], [0, 4.75, 0.02]); q.box('metal#5c6061', 0, L, 4.2, 4.36, 0, 0.56); for (const c of X12) { q.quad('metal#6b6f70', [c - 1.55, 11.15, 0.42], [c + 1.55, 11.15, 0.42], [c + 1.4, 11.55, 0.02], [c - 1.4, 11.55, 0.02]); q.box('metal#5c6061', c - 1.55, c + 1.55, 11.05, 11.17, 0, 0.42); }
      q.on([4.0, 0.15], [4.0, 1.45], (p, l) => { p.box('#274f9a', 0, l, 2.8, 4.1, -0.12, 0.12, true); letters(p, '#e8eaee', 'HYPO', l / 2, 3.6, 0.36, 0.122, 1.1, 0.005, false); letters(p, '#e8eaee', 'VORARLBERG', l / 2, 3.2, 0.14, 0.122, 1.1, 0.005, false); });
    },
  }],
  rows: [
    { y: [11.6, 15.4], w: 0.95, lo: 12.4, hi: 14.3, frame: 0.12, sill: true, sash: [2, 2] }, { y: [15.4, 19.0], w: 0.95, lo: 16.1, hi: 17.9, frame: 0.12, sill: true, sash: [2, 2] }, { y: [19.0, 22.6], w: 0.95, lo: 19.7, hi: 21.5, frame: 0.12, sill: true, sash: [2, 2] }, { y: [22.6, 27.8], w: 0.95, lo: 23.3, hi: 25.0, frame: 0.12, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [26.5, 27.82], d: 0.8, under: 'none' }],
});

// ---------------------------------------------------------------- no. 13 with Nikolaigasse 2: plain white (seen from Nikolaigasse only)

const WHITE13: Mat = '#ccccc7', X13 = even(1.6, 19.6, 7);
const low13 = (xs: number[]): Hole[] => same<Hole>(xs, { w: 1.1, lo: 1.1, hi: 2.8, as: 'sash', m: WHITE, ring: 0.08, bars: true });
export const S13 = house({
  key: 'sm13', house: 'r1570350', photos: ['commons:Nikolaigasse2.jpg'],
  top: 17.55, foot: 4.4, wall: WHITE13, trim: '#d1d1cc', base: '#c3c3bd', sashes: WHITE, ground: { course: 0.55, len: 60, deep: 0.025, from: 0.5, to: 4.2 },
  sides: [
    { edges: [7], names: [[10, 'Buongustaio', 'food'], [19.8, 'Sura', 'restaurant']], L: 21.2, x: X13, rise: [[7.95, 17.65, 10.31, 21.12], [10.31, 21.12, 12.65, 17.67]], holes: [...low13(X13.filter((_, i) => i !== 3)), { x: X13[3], w: 1.7, lo: -1, hi: 3.1, arch: true, as: 'door', m: 'sash#4d4238', light: 'wood', ring: 0.18 }] },
    { edges: [5], L: 17.3, x: even(1.6, 15.7, 5), holes: [...same<Hole>([10.6, 14.6], { w: 3.0, lo: -1, hi: 2.7, as: 'door', m: 'sash#bdbdb7', ring: 0.06 }), { x: 7.4, w: 1.2, lo: -1, hi: 2.6, as: 'door', m: 'sash#3f4240', ring: 0.06 }, ...low13([1.7, 4.6])] },
  ],
  rows: [
    { y: [4.4, 8.9], w: 1.25, lo: 5.4, hi: 7.6, frame: 0.12, sill: true, sash: [2, 4] }, { y: [8.9, 12.9], w: 1.2, lo: 9.7, hi: 11.7, frame: 0.12, sill: true, sash: [2, 3] }, { y: [12.9, 17.55], w: 1.15, lo: 13.7, hi: 15.4, frame: 0.12, sill: true, sash: [2, 3] },
  ],
  members: [{ is: 'cornice', y: [4.3, 4.65], d: 0.14, under: 'none' }, { is: 'belt', y: [12.7, 12.92], d: 0.06 }, { is: 'cornice', y: [16.7, 17.57], d: 0.45, under: 'none' }],
});

// ---------------------------------------------------------------- no. 27 with Riemergasse 15: white, balconies with gilt shields, two round gables, a bay over the corner door

const FAIR: Mat = '#cbc9c1', FAIR2: Mat = '#d1cfc8', X27 = even(1.5, 43.9, 16), X27r = even(1.6, 30.8, 11), GROUPS = [3, 12], GATE = 8;
const balcony27 = (q: Part, a: number, b: number, y: number): void => { q.box(FAIR2, a, b, y - 0.25, y, 0, 0.95, true); rails(q, IRON, a + 0.04, b - 0.04, y, 0.95, 0.9, 0.17, 0.045); q.detail(0.1, () => { const n = Math.round((b - a) / 0.85); for (let k = 0; k <= n; k++) q.ball('metal#b7974a', [a + 0.1 + (k * (b - a - 0.2)) / n, y + 0.5, 0.93], [0.1, 0.17, 0.04], 7); }); const n = Math.max(2, Math.round((b - a) / 1.5)); for (let k = 0; k <= n; k++) bracket(q, FAIR2, a + 0.2 + (k * (b - a - 0.4)) / n, y - 1.05, y - 0.25, 0, 0.8, 0.28); };
const shops27 = (xs: number[]): Hole[] => xs.map((x) => open(x, 4.4, 3.5));
export const S27 = house({
  key: 'sm27', house: 'context-244', photos: ['commons:Singerstrasse 27.jpg', 'commons:Haus-Riemergasse 15-01.jpg', 'commons:20250502 Singerstraße 27 Vienna.jpg'],
  top: 26.15, foot: 4.7, wall: FAIR, trim: FAIR2, rough: FAIR, base: '#c9c7c0', sashes: WHITE, ground: { foot: [0.5, 0.05, '#a9a69e'] },
  sides: [
    { edges: [0], names: [[21.3, 'Qui Fashion', 'fashion']], L: 32.4, x: X27r, holes: shops27([4.0, 9.6, 21.4, 27.6]).concat({ x: 15.6, w: 1.9, lo: -1, hi: 3.4, arch: true, as: 'door', m: 'sash#4b3a2c', light: 'glass', ring: 0.2 }), draw: (q) => { for (const x of [4.0, 9.6, 21.4, 27.6]) big(q, x, 4.4, 0.6, 3.5, 'food', 4, 'metal#8b8e8d'); balcony27(q, X27r[7] - 1.1, X27r[9] + 1.1, 9.9); } },
    {
      edges: [1], L: 6.3, x: [], holes: [open(3.15, 3.0, 3.5)],
      draw: (q, L) => {
        big(q, 3.15, 3.0, 0.05, 3.5, 'food', 4, 'metal#8b8e8d', -0.3, [1, 2]); q.box('metal#8b8e8d', 1.2, 5.1, 3.75, 3.95, 0, 1.1, true); for (let k = 0; k < 4; k++) q.box('#b5b2aa', 1.0 - k * 0.0, 5.3, -0.4, 0.05 - k * 0.12, 0, 0.5 + k * 0.32); q.pane({ x: 3.15, w: 2.4, lo: 5.6, hi: 7.8 }, 0.03, WHITE, 4, 2, 0.06); q.box(FAIR2, 1.8, 4.5, 5.3, 5.5, 0, 0.16);
        const f = bowed(q, { c: L / 2, half: 2.3, r: 2.6, y0: 9.3, y1: 24.6, floors: [[10.1, 12.4], [14.1, 16.3], [17.6, 19.6], [21.0, 22.7]], wall: FAIR, sash: WHITE, pier: 0.7 }); q.run(f, [[-1.3, 8.3], [-0.7, 8.5], [-0.1, 9.1], [0.1, 9.3], [0.1, 9.45], [0, 9.5]], FAIR2); for (const y of [13.2, 17.0, 20.4]) q.run(f, [[0, y - 0.1], [0.2, y], [0.3, y + 0.22], [0, y + 0.3]], FAIR2); q.run(f, [[0, 24.4], [0.3, 24.7], [0.7, 25.6], [0.8, 26.1], [-1.2, 26.3]], FAIR2); for (let i = 0; i < 3; i++) q.on(f[i], f[i + 1], (p, l) => rails(p, IRON, 0, l, 13.4, 0.85, 0.24, 0.17, 0.04));
      },
    },
    {
      edges: [2], names: [[2.1, 'Emanuel Layr', 'art'], [15.6, 'Hair Loft', 'hair'], [21.4, 'Sasu', 'bags']], L: 45.4, x: X27, holes: [...shops27([4.2, 9.9, 15.9, 30.6, 36.2, 41.8]), { x: X27[GATE] - 0.2, w: 2.0, lo: -1, hi: 3.6, arch: true, as: 'door', m: 'sash#4b3a2c', light: 'glass', ring: 0 }, open(20.3, 2.2, 3.4)],
      draw: (q) => {
        for (const [i, x] of [4.2, 9.9, 15.9, 30.6, 36.2, 41.8].entries()) big(q, x, 4.4, i === 3 ? 0.4 : 0.6, 3.5, i === 4 ? 'tobacco' : i === 5 ? 'art' : i === 3 ? 'fashion' : 'food', 4, i === 3 ? 'metal#26282a' : i === 5 ? 'sash#6d2a24' : 'metal#8b8e8d', -0.2, i > 2 ? [2] : []); big(q, 20.3, 2.2, 0.6, 3.4, 'art', 2, 'metal#8b8e8d');
        q.box('#b9502c', 34.0, 38.4, 3.55, 4.3, 0, 0.12); letters(q, '#ece6da', 'TABAK TRAFIK', 36.4, 3.92, 0.44, 0.125, 3.4, 0.006, false); q.box('#6d2a24', 39.6, 44.0, 3.55, 4.2, 0, 0.12); letters(q, '#dcc48c', 'RAHMENHANDLUNG', 41.8, 3.87, 0.36, 0.125, 3.9, 0.006, false);
        const c = X27[GATE] - 0.2; for (const s of [-1, 1]) q.box(FAIR2, c + s * 1.25 - 0.25, c + s * 1.25 + 0.25, -0.5, 3.4, 0, 0.3); const o = Array.from({ length: 11 }, (_, i): Pt2 => { const t = -1 + i / 5; return [c + t * 1.75, 4.05 + (1 - t * t) * 0.7]; }); q.prism(FAIR2, [[c - 1.75, 3.7], [c + 1.75, 3.7], ...[...o].reverse()], 0, 0.22); rope(q, FAIR2, o, 0.36, 0.13); q.ball(FAIR2, [c, 4.35, 0.34], [0.34, 0.36, 0.14], 9);
        for (const [g, i] of GROUPS.entries()) {
          const [a, b, m] = [X27[i - 1], X27[i + 1], X27[i]]; balcony27(q, a - 1.1, b + 1.1, 9.9); balcony27(q, a - 1.1, b + 1.1, 21.0); for (const x of [a - 1.25, b + 1.25]) { q.box(FAIR2, x - 0.16, x + 0.16, 10.0, 24.0, 0, 0.16); q.detail(0.1, () => { for (let k = 0; k < 4; k++) q.ball(FAIR2, [x, 16.6 - k * 0.3, 0.16], [0.18, 0.15, 0.07], 6); }); }
          for (const y of [13.2, 17.1]) { const h = Array.from({ length: 9 }, (_, k): Pt2 => { const t = -1 + k / 4; return [m + t * 1.25, y + (1 - t * t) * 0.5]; }); q.prism(FAIR2, [[m - 1.25, y - 0.1], [m + 1.25, y - 0.1], ...[...h].reverse()], 0, 0.1); rope(q, FAIR2, h, 0.24, 0.09); q.ball(FAIR2, [m, y + 0.15, 0.14], [0.26, 0.22, 0.09], 8); }
          // round gable over the eaves
          const w = g ? 3.9 : 3.5, t = Array.from({ length: 13 }, (_, k): Pt2 => { const u = -1 + k / 6; return [m + u * w, 26.1 + Math.sqrt(Math.max(0, 1 - u * u)) * (g ? 2.0 : 1.7)]; }); q.prism(FAIR, [[m - w, 26.0], [m + w, 26.0], ...[...t].reverse()], -0.5, 0.12); rope(q, FAIR2, t, 0.24, 0.17); q.detail(0.12, () => { for (let k = -4; k <= 4; k++) q.ball(FAIR2, [m + k * 0.42, 26.8 - Math.abs(k) * 0.08 + (k % 2 ? 0.12 : 0), 0.14], [0.24, 0.26, 0.1], 6); });
        }
      },
    },
  ],
  rows: [
    { y: [4.7, 9.0], w: 1.15, lo: 5.6, hi: 7.8, face: 'bands', course: 0.5, deep: 0.05, frame: 0.1, sill: true, sash: [2, 2] }, { y: [9.0, 13.6], w: 1.12, lo: 10.0, hi: 12.4, frame: 0.14, sill: true, face: 'joints', course: 0.5, len: 60, sash: [2, 2] }, { y: [13.6, 17.3], w: 1.1, lo: 14.1, hi: 16.3, frame: 0.14, sill: true, face: 'joints', course: 0.5, len: 60, sash: [2, 2] }, { y: [17.3, 20.7], w: 1.08, lo: 17.7, hi: 19.7, frame: 0.12, sill: true, sash: [2, 2] }, { y: [20.7, 26.15], w: 1.05, lo: 21.1, hi: 23.0, frame: 0.12, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.6, 4.95], d: 0.2, under: 'none' }, { is: 'cornice', y: [8.6, 9.1], d: 0.28, under: 'none' }, { is: 'belt', y: [20.4, 20.7], d: 0.12 }, { is: 'cornice', y: [24.8, 26.17], d: 0.8, under: 'corbels', step: 0.9 }],
});


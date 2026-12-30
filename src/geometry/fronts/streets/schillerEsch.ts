import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import { lantern, letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { herm, sprig, veil } from './opernPieces';
import { archway, blocks, col, corbels, field, gable, pil, quoin, swagged } from './ringPieces';
import { hoodOn, jamb, ringRow, sillOn, slim, tendrils } from './schillerPieces';
import { perch, roundBay, storey, turned, turret, type Kind, type Storey } from './schillerRow';
import { eaves, even, house, pipe, type Bay } from './viertelKit';

/** Elisabethstraße 13 and 15 at the corners of Eschenbachgasse. After photographs of Commons, see photos.md. */

// ---------------------------------------------------------------- no. 13: warm white over blocks, herms between the windows of the first floor, wide axes at the ends with pilasters, garlands under the eaves

const W13: Mat = '#d0cabd', S13: Mat = '#d3cdc1', B13: Mat = '#c4bdaf', L13: Mat = '#b9b2a3', D13: Mat = 'sash#4d3a33', F13: Mat = 'sash#e0e1de', DARK: Mat = 'sash#2e2b29';
const mid13: Storey[] = [
  { lo: 6.44, hi: 8.62, half: 0.55, frame: [0.12, 0.07], hood: { y: 9.42, half: 1.12, kind: 'g', out: 0.46, rise: 0.44, drop: 0 } },
  { lo: 10.72, hi: 12.98, half: 0.55, frame: [0.17, 0.09], ears: 0.07, sill: [0.96, 0.24, true], plate: 0.05, hood: { y: 13.66, half: 1.04, out: 0.36, drop: 0 } },
  { lo: 15.24, hi: 17.3, half: 0.54, frame: [0.17, 0.09], ears: 0.07, sill: [0.94, 0.22, true], plate: 0.04, hood: { y: 17.96, half: 1.02, out: 0.34, drop: 0 } },
];
const V13: Array<[number, number, number]> = [[6.44, 8.62, 1.1], [10.72, 12.98, 1.1], [15.24, 17.3, 1.08], [20.0, 21.84, 1.0]];
const dress13 = (q: Part, L: number, xs: number[], seed: number): void => {
  const S = S13, W = W13, n = xs.length; eaves(q, L, 24.99, 0.7, 0.4, -0.8, 'metal#7d8280'); const inner = xs.slice(1, -1); for (const s of mid13) storey(q, S, W, inner, s); veil(q, xs, V13, seed);
  for (const x of inner) { for (const s of [-1, 1]) { q.box(S, x + s * 0.86 - 0.19, x + s * 0.86 + 0.19, 5.66, 6.4, 0, 0.18, true); herm(q, S, x + s * 0.86, 6.4, 0.16, 2.4, s as 1 | -1); q.box(S, x + s * 0.86 - 0.18, x + s * 0.86 + 0.18, 8.78, 9.42, 0, 0.3, true); } tendrils(q, S, x - 0.62, x + 0.62, 9.08, 0.34); q.balustrade(S, x - 0.64, x + 0.64, 5.7, 0.62, 0.02, 0.2, 0.18); tendrils(q, S, x - 0.6, x + 0.6, 13.4, 0.28); }
  for (const x of [xs[0], xs[n - 1]]) {
    // wide axis: pilasters with volutes, frieze of tendrils under a shelf with teeth; gable on leafy pilasters; shelf on long scrolls
    q.balustrade(S, x - 0.8, x + 0.8, 5.7, 0.62, 0.02, 0.2, 0.18); for (const s of [-1, 1]) { q.box(S, x + s * 1.02 - 0.22, x + s * 1.02 + 0.22, 5.66, 6.36, 0, 0.2, true); pil(q, S, x + s * 1.02, 0.34, 6.36, 9.0, 0.15, { ionic: true }); pil(q, S, x + s * 0.98, 0.28, 10.7, 13.5, 0.12, { leafy: true }); q.box(S, x + s * 0.94 - 0.13, x + s * 0.94 + 0.13, 15.2, 16.5, 0, 0.09); bracket(q, S, x + s * 0.94, 16.5, 18.0, 0, 0.36, 0.24); }
    jamb(q, S, x, 0.74, 6.44, 8.62, 0.12, 0.07); q.box(S, x - 1.26, x + 1.26, 9.0, 9.16, 0, 0.2, true); tendrils(q, S, x - 1.15, x + 1.15, 9.44, 0.4); blocks(q, S, x - 1.25, x + 1.25, 9.7, 9.86, 0.3, 0.24, 0.12); q.box(S, x - 1.42, x + 1.42, 9.86, 10.14, 0, 0.44, true);
    jamb(q, S, x, 0.72, 10.72, 12.98, 0.12, 0.07); q.box(S, x - 1.2, x + 1.2, 10.5, 10.7, 0, 0.2, true); q.box(S, x - 1.14, x + 1.14, 13.5, 13.64, 0, 0.18, true); hoodOn(q, S, W, x, 13.8, 1.38, 'g', { out: 0.5, rise: 0.62, drop: 0 }); jamb(q, S, x, 0.72, 15.24, 17.3, 0.12, 0.07); sillOn(q, S, x, 1.1, 15.22, 0.26); q.box(S, x - 1.24, x + 1.24, 18.0, 18.12, 0, 0.36, true); q.box(S, x - 1.32, x + 1.32, 18.12, 18.28, 0, 0.46, true); tendrils(q, S, x - 0.8, x + 0.8, 17.74, 0.26);
  }
  // top floor: strips in pairs between the windows, light sashes, garlands over it
  for (const [i, x] of xs.entries()) { const w = i === 0 || i === n - 1 ? 0.86 : 0.76; for (const s of [-1, 1]) slim(q, S, x + s * w, 0.26, 19.72, 22.0, 0.09); jamb(q, S, x, 0.5, 20.0, 21.84, 0.08, 0.05); } for (const x of [0.3, L - 0.3]) q.box(S, x - 0.3, x + 0.3, 19.72, 22.0, 0, 0.11);
  q.box(S, 0, L, 22.0, 22.14, 0, 0.13, true); const m = Math.round(L / 2.85), u = L / m; for (let k = 0; k < m; k++) { const c = (k + 0.5) * u; if (k % 2) { swagged(q, S, c, 1.5, 22.92, 0.28); sprig(q, S, c, 22.9, 0.6, 0.3, 0.04); } else { field(q, S, c - 0.72, c + 0.72, 22.42, 22.94, 0.05, 0.07); q.box(S, c - 0.5, c + 0.5, 22.6, 22.76, 0, 0.04); } }
  q.detail(0.08, () => { for (let k = 0; k <= m; k++) q.arc(S, Math.min(L - 0.2, Math.max(0.2, k * u)), 22.68, 0.09, 0.18, 0, 0.06, 0, Math.PI * 2, 8); }); blocks(q, S, 0, L, 23.36, 23.5, 0.16, 0.18, 0.09); corbels(q, S, 0, L, 23.78, 24.3, 0.76, 0.6, 0.24); tendrils(q, S, 0, L, 19.24, 0.24, 0.36);
  for (const s of [1, -1]) for (const [a, b] of [[6.35, 19.0]]) quoin(q, S, s > 0 ? 0 : L, a, b, s as 1 | -1, { w: 0.85, h: 0.46, d: 0.11 });
  blocks(q, S, 0, L, 5.06, 5.22, 0.3, 0.42, 0.2); for (const x of inner) mask(q, S, x, 4.36, 0.12, 0.34);
};
const X13a = [2.16, ...even(5.76, 22.6, 7), 26.4], X13b = [3.3, ...even(7.1, 20.95, 6), 25.5];
const low13 = (x: number): Hole => ({ x, w: 1.05, lo: 0.42, hi: 1.62, as: 'sash', m: DARK, ring: 0, cols: 2, rows: 1, sill: false });
const wide = (n: number) => ({ 0: { w: 1.44 }, [n - 1]: { w: 1.44 } });
export const El13 = house({
  key: 'elb13', house: 'context-508', photos: ['commons:Elisabethstraße 12.JPG', 'commons:Elisabethstraße 03.JPG'], top: 25.0, foot: 2.0, wall: W13, trim: S13, rough: B13, base: L13, sashes: D13, ground: { course: 0.46, len: 1.6, deep: 0.1, from: 0.4, to: 1.84, foot: [0.38, 0.14, '#a8a294'] },
  sides: [
    { edges: [14, 15, 16, 17, 18, 19, 20, 21], L: 28.72, x: X13a, rows: { 1: { bays: { 0: { w: 1.4 }, 3: null, 4: null, 5: null, 8: { w: 1.4 } } } }, holes: X13a.map((x, i): Hole => (i === 4 ? { x, w: 2.3, lo: -1, hi: 1.98, as: 'none', open: true, ring: 0 } : i === 3 || i === 5 ? { ...low13(x), w: 0.01, lo: 1.0, hi: 1.02, as: 'slot' } : i === 8 ? { x, w: 1.5, lo: -1, hi: 1.95, as: 'glazed', kind: 'restaurant', m: 'sash#3b2a26', ring: 0 } : low13(x))), draw: (q, L) => {
      dress13(q, L, X13a, 2); const x = X13a[4], S = S13;
      // gate: body with pairs of pilasters, round shields between them, gable with teeth
      q.wall(S, x - 3.3, x + 3.3, -0.5, 4.0, [{ x, w: 2.2, lo: -0.6, hi: 3.3, arch: true }], 0.5, 0.45); for (const s of [-1, 1]) q.box(S, x + s * 3.3 - 0.005, x + s * 3.3 + 0.005, -0.5, 4.0, 0, 0.5); q.box(S, x - 3.3, x + 3.3, 3.98, 4.0, 0, 0.5, true); q.arc('sash#43352b', x, 2.2, 0, 1.12, 0.03, 0.06, 0, Math.PI, 14); for (const s of [-1, 1]) { q.box('sash#43352b', Math.min(x, x + s * 1.1), Math.max(x, x + s * 1.1), -0.5, 2.24, 0.03, 0.09); for (const [a, b] of [[0.2, 0.9], [1.05, 1.95]]) q.box('sash#54443a', x + s * 0.55 - 0.36, x + s * 0.55 + 0.36, a, b, 0.09, 0.12); } q.box('sash#54443a', x - 1.1, x + 1.1, 2.16, 2.28, 0.05, 0.15); q.on([x, 0.5], [x + 1, 0.5], (g) => archway(g, S, 0, 2.2, 3.3, { rim: 0.2, d: 0.1, key: 0.16 }));
      for (const s of [-1, 1]) { q.on([x + s * 1.7 - 0.5, 0.5], [x + s * 1.7 + 0.5, 0.5], (g) => { pil(g, S, 0.5, 0.42, 0.5, 3.42, 0.14, { flutes: true }); g.box(S, 0.24, 0.76, -0.5, 0.5, 0, 0.2, true); }); q.on([x + s * 2.95 - 0.5, 0.5], [x + s * 2.95 + 0.5, 0.5], (g) => { pil(g, S, 0.5, 0.42, 0.5, 3.42, 0.14, { flutes: true }); g.box(S, 0.24, 0.76, -0.5, 0.5, 0, 0.2, true); }); const c = x + s * 2.32; q.arc(S, c, 2.5, 0.2, 0.3, 0.5, 0.56, 0, Math.PI * 2, 12); q.ball(S, [c, 2.5, 0.51], [0.17, 0.2, 0.09], 7); field(q, S, c - 0.33, c + 0.33, 0.6, 1.9, 0.56, 0.06); }
      q.box(S, x - 3.36, x + 3.36, 3.42, 3.6, 0, 0.7, true); tendrils(q, S, x - 3.1, x + 3.1, 3.78, 0.28, 0.36, 0.5); blocks(q, S, x - 3.4, x + 3.4, 3.92, 4.02, 0.72, 0.22, 0.11); gable(q, S, '#c7c0b2', x, 4.02, 3.62, 0.78, 0.92); q.box('#a29c8f', x - 1.25, x + 1.25, -0.5, 0.12, 0.05, 0.95, true); letters(q, '#2b3140', '13', x + 1.24, 2.62, 0.2, 0.51, 0.2, 0.01, true);
      awning(q, { m: 'cloth#c9c3ae', d: 1.5, drop: 0.5, valance: 0.2 }, X13a[8] - 1.1, X13a[8] + 1.1, 2.5, 0.12); for (const v of [X13a[6], X13a[7]]) lantern(q, v - 1.35, 1.6, 0.16); pipe(q, 0.1, 22.2, '#b9b3a6');
    } },
    { edges: [0], L: 28.35, x: X13b, rows: { 1: { bays: { 0: { w: 1.4 }, 7: { w: 1.4 } } } }, holes: X13b.map((x, i): Hole => (i === 4 ? { x, w: 1.4, lo: -1, hi: 1.95, as: 'glazed', kind: 'sweets', m: 'sash#3b2a26', ring: 0 } : i === 0 || i === 6 ? { x, w: 1.4, lo: -1, hi: 1.95, as: 'glazed', kind: 'restaurant', m: 'sash#3b2a26', ring: 0 } : { ...low13(x), ...(i > 1 && i < 6 ? { as: 'shop', kind: i < 4 ? 'restaurant' : 'sweets' } : {}) })), names: [[13.6, 'Ritonka', 'sweets']], draw: (q, L) => { dress13(q, L, X13b, 5); awning(q, { m: 'cloth#c9c3ae', d: 1.4, drop: 0.45, valance: 0.18 }, X13b[6] - 1.0, X13b[6] + 1.0, 2.45, 0.12); for (const k of [1, 2, 3]) lantern(q, X13b[k] + 1.38, 1.6, 0.16); pipe(q, L - 0.1, 22.2, '#b9b3a6'); } },
  ],
  rows: plainRow([[2.0, 5.3, 2.24, 4.2], [5.3, 10.2, 6.44, 8.62], [10.2, 15.0, 10.72, 12.98], [15.0, 19.4, 15.24, 17.3], [19.4, 25.0, 20.0, 21.84]], { w: 1.1, frame: 0, sash: [2, 2], sill: false, face: 'plain' }, [{ w: 1.06, bays: { 0: { w: 1.4 }, 8: { w: 1.4 } }, face: 'rough', course: 0.46, len: 1.6, deep: 0.1, wall: B13 }, { bays: wide(9) }, { bays: wide(9) }, { w: 1.08, bays: wide(9) }, { w: 1.0, sashes: F13 }]),
  members: [{ is: 'belt', y: [1.88, 2.08], d: 0.16 }, { is: 'cornice', y: [5.22, 5.66], d: 0.46, under: 'none' }, { is: 'belt', y: [6.3, 6.42], d: 0.14 }, { is: 'belt', y: [19.4, 19.7], d: 0.26 }, { is: 'belt', y: [23.5, 23.72], d: 0.24 }, { is: 'cornice', y: [24.3, 25.0], d: 0.96, under: 'none' }],
});

// ---------------------------------------------------------------- no. 15: cream, a round bay on a shell at the corner with columns between its windows, balconies on scrolls beside it and over the gate

const W15: Mat = '#d1c8b5', S15: Mat = '#d4ccba', B15: Mat = '#cbc1ac', L15: Mat = '#bfa786', D15: Mat = 'sash#4a3c33', GRA: Mat = '#8c8581';
const V15: Array<[number, number, number]> = [[7.72, 10.15, 1.14], [12.1, 14.55, 1.14], [17.02, 19.22, 1.12], [21.45, 23.7, 1.1]];
/** `pav`: axes with columns and gables, `rail`: storeys (1, 2, 3) with a balcony there */
const dress15 = (q: Part, L: number, xs: number[], pav: Map<number, number[]>, seed: number, bow: (i: number) => Kind): void => {
  eaves(q, L, 26.84, 0.7, 0.4, -0.8, 'metal#7d8280'); const S = S15, W = W15, inner = xs.filter((_, i) => !pav.has(i)); veil(q, xs, V15, seed);
  // first floor: pilasters beside every window under a frieze of rings; second: gables on scrolls; third: bows; fourth: strips in pairs
  for (const x of xs) { jamb(q, S, x, 0.57, 7.72, 10.15, 0.13, 0.07); q.box(S, x - 0.84, x + 0.84, 10.32, 10.5, 0, 0.12); jamb(q, S, x, 0.55, 21.45, 23.7, 0.13, 0.07); sprig(q, S, x, 24.02, 0.9, 0.3, 0.03); for (const s of [-1, 1]) { slim(q, S, x + s * 0.92, 0.27, 7.66, 10.82, 0.12); q.box(S, x + s * 0.92 - 0.18, x + s * 0.92 + 0.18, 6.9, 7.54, 0, 0.13, true); slim(q, S, x + s * 0.88, 0.24, 21.42, 24.3, 0.09); } field(q, S, x - 0.66, x + 0.66, 6.98, 7.44, 0.05, 0.07); }
  storey(q, S, W, inner, { lo: 12.1, hi: 14.55, half: 0.57, frame: [0.16, 0.09], plate: 0.05, sill: [0.94, 0.2], hood: { y: 15.3, half: 1.1, kind: 'g', out: 0.44, rise: 0.46, drop: 0.55, w: 0.18 }, apron: [11.6, 11.9, 0.8] }); for (const x of inner) tendrils(q, S, x - 0.6, x + 0.6, 15.02, 0.28);
  storey(q, S, W, inner, { lo: 17.02, hi: 19.22, half: 0.56, frame: [0.15, 0.08], sill: [0.94, 0.22, true], hood: { y: 19.92, half: 1.06, at: (i) => bow(i), out: 0.42, rise: 0.46, drop: 0.95, w: 0.17 } });
  for (const [i, storeys] of pav) { const x = xs[i];
    for (const s of [-1, 1]) { col(q, S, x + s * 0.98, 0.14, 12.1, 14.95, 0.16, { ionic: true }); col(q, S, x + s * 0.96, 0.13, 17.0, 19.85, 0.15, { leafy: true }); q.box(S, x + s * 0.98 - 0.2, x + s * 0.98 + 0.2, 14.95, 15.2, 0, 0.34, true); q.box(S, x + s * 0.96 - 0.19, x + s * 0.96 + 0.19, 19.85, 20.02, 0, 0.32, true); }
    jamb(q, S, x, 0.57, 12.1, 14.55, 0.14, 0.08); jamb(q, S, x, 0.56, 17.02, 19.22, 0.14, 0.08); q.box(S, x - 1.2, x + 1.2, 15.2, 15.36, 0, 0.36, true); hoodOn(q, S, W, x, 20.02, 1.26, 'g', { out: 0.48, rise: 0.52, drop: 0 });
    for (const k of storeys) perch(q, S, x, 1.42, [0, 6.86, 11.86, 16.7][k], k === 1 ? 1.15 : 0.95, k === 1 ? 0.95 : 0.6, k === 1 ? 0.36 : 0.3);
  }
  ringRow(q, S, 0, L, 11.1, 0.38, 0.52); blocks(q, S, 0, L, 11.4, 11.54, 0.18, 0.3, 0.15); blocks(q, S, 0, L, 6.36, 6.5, 0.24, 0.26, 0.13); blocks(q, S, 0, L, 20.98, 21.12, 0.14, 0.2, 0.1); blocks(q, S, 0, L, 24.94, 25.06, 0.14, 0.18, 0.09); tendrils(q, S, 0, L, 24.66, 0.24, 0.34); corbels(q, S, 0, L, 25.4, 25.98, 0.76, 0.72, 0.28);
};
const X15a = [...even(1.35, 16.4, 7), 20.25], X15b = [1.72, ...even(5.3, 13.7, 4), 17.6, ...even(21.2, 29.55, 4)];
const cave = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.1, lo: 0.35, hi: 2.05, as: 'sash', m: DARK, ring: 0, cols: 1, rows: 1, sill: false, ...o });
const front = (x: number, w: number, o: Partial<Bay> = {}): Bay => ({ x, w, hi: 2.35, lo: 0.6, kind: 'tobacco', m: 'metal#2c2b2b', ...o });
const stone = (q: Part, a: number, b: number, gap: Array<[number, number]>): void => { let v = a; for (const [l, r] of [...gap, [b, b]]) { if (l > v) q.box(GRA, v, l, -0.6, 2.9, 0, 0.1, true); v = r; } q.box(GRA, a, b, 2.4, 2.9, 0, 0.1, true); q.box('#77716d', a, b, 2.9, 3.0, 0, 0.16, true); };
export const El15 = house({
  key: 'elb15', house: 'context-482', photos: ['commons:Elisabethstraße 14a.JPG', 'commons:Elisabethstraße 03.JPG', 'commons:Elisabethstraße 04.JPG'], top: 26.85, foot: 2.7, wall: W15, trim: S15, rough: B15, base: L15, sashes: D15, ground: { course: 0.44, len: 1.4, deep: 0.09, from: 0.4, to: 2.5, foot: [0.38, 0.12, '#a39378'] },
  sides: [
    { edges: [18, 19, 20], L: 23.87, x: X15a, holes: X15a.slice(0, 7).map((x, i) => cave(x, i === 3 ? { lo: -1, hi: 2.2, as: 'glazed', kind: 'cafe', w: 1.3 } : i > 3 && i < 6 ? { as: 'shop', kind: 'cafe' } : {})), bays: [front(20.0, 3.4, { n: 3 })], names: [[11.2, 'café camus', 'cafe']], draw: (q, L) => {
      dress15(q, L, X15a, new Map([[3, [1, 2]], [7, [1, 2, 3]]]), 3, () => 'b'); stone(q, 17.8, L, [[18.3, 21.7]]); for (const [a, b] of [[7.6, 11.0], [12.0, 24.6]]) quoin(q, S15, 17.95, a, b, 1, { w: 0.62, h: 0.46, d: 0.09 }); pipe(q, 0.12, 24.6, '#bdb39f');
    } },
    { edges: [21, 22], L: 4.36, x: [], holes: [], draw: (q, L) => {
      const S = S15, T = turret(q, L, { turn: 84.7, wall: B15, trim: B15, y0: -0.6, y1: 6.9, w: 1.7, sash: D15, wins: [{ lo: -0.5, hi: 2.4, w: 1.4, sash: 'sash#7c2f2a', rows: 2 }, { lo: 3.15, hi: 5.3, w: 1.2, arch: true }] });
      for (const s of [-1, 1]) T.rim(-0.6, 2.4, 0.1, GRA, s < 0 ? -T.reach : 0.72, s < 0 ? -0.72 : T.reach); T.rim(2.4, 2.9, 0.1, GRA); T.rim(2.9, 3.0, 0.16, '#77716d'); for (let k = 0; k < 7; k++) { const y = 3.06 + k * 0.46; if (y < 5.3) for (const s of [-1, 1]) T.rim(y, y + 0.4, 0.09, B15, s < 0 ? -T.reach : 0.74, s < 0 ? -0.74 : T.reach); else T.rim(y, y + 0.4, 0.09, B15); } T.rim(6.5, 6.7, 0.34, S); T.rim(6.7, 6.86, 0.5, S);
      T.mid((g, x) => { for (const s of [-1, 1]) g.box(S, x + s * 0.66 - 0.07, x + s * 0.66 + 0.07, 3.1, 4.7, 0, 0.1); g.arc(S, x, 4.7, 0.6, 0.74, 0, 0.1, 0, Math.PI, 12); g.prism(S, [[x - 0.1, 5.28], [x + 0.1, 5.28], [x + 0.17, 5.75], [x - 0.17, 5.75]], 0, 0.2); });
      // the bay: five storeys of ledges, columns beside the windows, crown on corbels above the eaves
      const r = 1.84, B = roundBay(q, { c: L / 2, r, z: 0.42, open: 1.75, wall: W15, trim: S, sash: D15, y0: 6.5, y1: 26.7, floors: V15.map(([lo, hi]) => [lo, hi + 0.1]), at: [[0, 1.3], [-1.02, 0.98], [1.02, 0.98]], shell: 1.5 });
      for (const [a, b, e] of [[6.42, 6.62, 0.16], [6.62, 6.9, 0.3], [7.5, 7.66, 0.16], [10.85, 11.0, 0.1], [11.5, 11.66, 0.2], [11.66, 11.88, 0.32], [15.1, 15.25, 0.1], [15.6, 15.8, 0.16], [16.3, 16.5, 0.2], [16.5, 16.72, 0.32], [20.6, 20.8, 0.18], [21.0, 21.3, 0.28], [24.2, 24.4, 0.12], [24.9, 25.05, 0.16], [26.5, 26.75, 0.62], [26.75, 27.1, 0.78], [27.1, 27.5, 0.7]]) B.rim(a, b, e, S);
      for (const y of [6.9, 11.88, 16.72]) { B.rim(y, y + 0.12, 0.14, S); B.rim(y + 0.62, y + 0.76, 0.2, S); for (const a of [-1.52, -0.52, 0.52, 1.52]) B.face(a, (g) => g.box(S, 0.8, 1.2, y, y + 0.76, -0.1, 0.2, true)); for (const a of [-1.02, 0, 1.02]) B.face(a, (g) => { const n = a ? 3 : 4; for (let k = 0; k < n; k++) g.baluster(S, 1 + (k - (n - 1) / 2) * 0.17, 0.1, y + 0.12, y + 0.62, 0.065); }); }
      for (const [y0, y1, kind] of [[7.66, 10.85, 'ionic'], [12.64, 15.1, 'ionic'], [17.48, 20.6, 'leafy']] as const) for (const a of [-1.52, -0.52, 0.52, 1.52]) { const p = B.at(a, 0.06); col(q, S, p[0], p[1], y0, y1, 0.17, { [kind]: true }); } for (const a of [-1.52, -0.52, 0.52, 1.52]) B.face(a, (g) => slim(g, S, 1, 0.28, 21.3, 24.2, 0.1));
      B.face(0, (g) => { gable(g, S, W15, 1, 20.78, 1.0, 0.42, 0.62); g.box(S, 0.2, 1.8, 20.6, 20.8, -0.2, 0.5, true); }, 0.2); for (let k = -7; k <= 7; k++) B.face(k * 0.23, (g) => bracket(g, S, 1, 25.75, 26.5, -0.04, 0.6, 0.22)); for (let k = -8; k <= 8; k++) B.face(k * 0.2, (g) => { g.detail(0.08, () => g.arc(S, 1, 11.28, 0.08, 0.15, 0, 0.05, 0, Math.PI * 2, 7)); });
      turned(q, 'metal#7d8280', L / 2, 0.42, -Math.PI, Math.PI, 22, [[r + 0.7, 27.48], [r * 0.6, 28.0], [0.02, 28.3]]); turned(q, W15, L / 2, 0.42, 1.75, Math.PI * 2 - 1.75, 12, [[r, 25.6], [r, 27.1], [r + 0.5, 27.1], [r + 0.7, 27.5]]);
    } },
    { edges: [23, 24, 25, 26, 27, 28, 29], L: 31.02, x: X15b, rows: { 1: { bays: { 5: null } } }, holes: X15b.flatMap((x, i): Hole[] => (i === 0 ? [] : i === 5 ? [{ x, w: 2.4, lo: -1, hi: 2.69, as: 'none', open: true, ring: 0 }] : [cave(x, i === 7 ? { lo: -1, hi: 2.2, as: 'door', m: DARK } : {})])), bays: [front(1.5, 2.3, { n: 2, doors: [1] })], draw: (q, L) => {
      dress15(q, L, X15b, new Map([[0, [1, 2, 3]], [5, [2, 3]]]), 6, () => 'b'); stone(q, 0, 3.7, [[0.35, 2.65]]); for (const [a, b] of [[7.6, 11.0], [12.0, 24.6]]) quoin(q, S15, 3.62, a, b, -1, { w: 0.62, h: 0.46, d: 0.09 }); const x = X15b[5], S = S15;
      // gate: arch between free columns under a slab with a parapet
      q.wall(B15, x - 2.0, x + 2.0, -0.5, 5.76, [{ x, w: 2.0, lo: -0.6, hi: 4.9, arch: true }], 0.55, 0.5); for (const s of [-1, 1]) q.box(B15, x + s * 2.0 - 0.005, x + s * 2.0 + 0.005, -0.5, 5.76, 0, 0.55); q.on([x, 0.55], [x + 1, 0.55], (g) => archway(g, S, 0, 2.0, 4.9, { rim: 0.18, d: 0.12, key: 0.2 })); q.arc('sash#4b3528', x, 3.9, 0, 1.02, 0.05, 0.07, 0, Math.PI, 14); for (const s of [-1, 1]) { q.box('sash#4b3528', Math.min(x, x + s), Math.max(x, x + s), -0.5, 3.94, 0.05, 0.11); for (const [a, b] of [[0.2, 1.1], [1.3, 2.5], [2.65, 3.65]]) q.box('sash#5b4334', x + s * 0.5 - 0.33, x + s * 0.5 + 0.33, a, b, 0.11, 0.15); q.box(S, x + s * 1.62 - 0.34, x + s * 1.62 + 0.34, -0.6, 1.0, 0, 1.3, true); col(q, S, x + s * 1.62, 0.96, 1.0, 5.75, 0.27, { ionic: true }); q.box(S, x + s * 1.62 - 0.25, x + s * 1.62 + 0.25, 1.0, 5.75, 0.5, 0.67); }
      q.box(S, x - 2.1, x + 2.1, 5.75, 6.3, 0, 1.3, true); q.box(S, x - 2.2, x + 2.2, 6.3, 6.5, 0, 1.38, true); q.box(S, x - 2.3, x + 2.3, 6.5, 6.9, 0, 1.5, true); for (const s of [-1, 1]) q.box(S, x + s * 1.75 - 0.35, x + s * 1.75 + 0.35, 6.9, 7.66, 0.9, 1.35, true); q.balustrade(S, x - 1.4, x + 1.4, 6.9, 0.76, 1.15, 0.24, 0.2); for (const s of [-1, 1]) q.on(s < 0 ? [x - 2.0, 0] : [x + 2.0, 0.9], s < 0 ? [x - 2.0, 0.9] : [x + 2.0, 0], (g, l) => g.box(S, 0, l, 6.9, 7.6, -0.14, 0, true));
      q.box('#b0a58f', x - 1.2, x + 1.2, -0.5, 0.14, 0, 1.2, true); letters(q, '#2b3140', '15', x + 1.13, 3.0, 0.2, 0.56, 0.16, 0.01, true); pipe(q, L - 0.12, 24.6, '#bdb39f');
    } },
  ],
  rows: plainRow([[2.7, 6.7, 3.02, 5.25], [6.7, 11.86, 7.72, 10.15], [11.86, 16.6, 12.1, 14.55], [16.6, 21.2, 17.02, 19.22], [21.2, 26.85, 21.45, 23.7]], { w: 1.14, frame: 0, sash: [2, 2], sill: false, face: 'plain' }, [{ w: 1.12, face: 'rough', course: 0.46, len: 1.3, deep: 0.09, wall: B15, lines: [0, 2] }, {}, {}, { w: 1.12 }, { w: 1.1 }]),
  members: [{ is: 'belt', y: [2.62, 2.84], d: 0.18, line: [0, 2] }, { is: 'cornice', y: [6.5, 6.9], d: 0.44, under: 'none', line: [0, 2] }, { is: 'belt', y: [7.54, 7.7], d: 0.14, line: [0, 2] }, { is: 'belt', y: [10.84, 10.96], d: 0.1, line: [0, 2] }, { is: 'cornice', y: [11.54, 11.86], d: 0.36, under: 'none', line: [0, 2] }, { is: 'belt', y: [21.12, 21.42], d: 0.24, line: [0, 2] }, { is: 'belt', y: [25.06, 25.26], d: 0.2, line: [0, 2] }, { is: 'cornice', y: [25.98, 26.85], d: 0.95, under: 'none' }],
});

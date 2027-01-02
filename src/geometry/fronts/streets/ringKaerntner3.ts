import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters } from './herrengassePieces';
import { cartouche } from './kaerntnerPieces';
import { bowHood, plainRow, stucco } from './krugerPieces';
import { arches, archway, attic, blocks, corbels, DARK, field, flanked, OAK, pil, scrolls, steps, swagged, terrace, trellis, UMBRA, WHITE } from './ringPieces';
import { eaves, even, house, type Bay, type Side } from './viertelKit';

/** Kärntner Ring, the even numbers and no. 15, after photographs of Commons. */

// ---------------------------------------------------------------- no. 4, Palais Königswarter: smooth, round arches below, fields between the windows of the first floor, a gable with arms over the balcony

const MAUVE: Mat = '#cbc5bd', MAUVE2: Mat = '#d1cbc2', GREY4: Mat = '#a19c92', X4 = even(2.4, 23.4, 7);
export const K4r = house({
  key: 'rk4', house: 'context-167', photos: ['commons:Palaiskoenigswarter.jpg', 'commons:Palais Königswarter-Kärntnerring 4.JPG', 'commons:Palais Königswarter Sep 2006 004.jpg'],
  top: 21.2, foot: 5.75, wall: MAUVE, trim: MAUVE2, rough: MAUVE, base: MAUVE, sashes: WHITE, ground: { course: 0.62, len: 1.7, deep: 0.02, from: 0.8, to: 5.2, foot: [0.8, 0.07, '#b1aca2'] },
  sides: [{
    edges: [3], L: 25.78, x: X4, holes: [{ x: X4[3], w: 2.5, lo: -1, hi: 4.35, arch: true, as: 'door', m: 'sash#7a4a2c', light: 'glass', ring: 0, deep: 0.5 }, ...arches(X4.filter((_, i) => i !== 3), 2.05, 4.3, { kind: 'generic', m: 'metal#8d8a80', lo: 0.35 }).map((h, i) => ({ ...h, ...(i === 3 ? { as: 'glazed' as const, lo: -1 } : {}) }))],
    draw: (q, L) => {
      const S = MAUVE2, c = X4[3]; for (const [i, x] of X4.entries()) if (i !== 3) archway(q, '#a8a298', x, 2.05, 4.3, { rim: 0.2, d: 0.07, key: 0 }); archway(q, GREY4, c, 2.5, 4.35, { rim: 0.3, d: 0.12, key: 0 });
      for (const s of [-1, 1]) { q.box(GREY4, c + s * 1.85 - 0.3, c + s * 1.85 + 0.3, 0.9, 4.2, 0, 0.1, true); q.box('#bdb9b0', c + s * 1.85 - 0.4, c + s * 1.85 + 0.4, -0.6, 0.9, 0, 0.24, true); } q.box('#2a2a29', c - 0.16, c + 0.16, 4.28, 4.52, 0.3, 0.42, true);
      steps(q, S, 0, L, 5.3, [[0.12, 0.1], [0.14, 0.2], [0.12, 0.28]]); terrace(q, GREY4, c - 2.15, c + 2.15, 5.95, 1.15, [c - 1.85, c, c + 1.85], { drop: 1.0, w: 0.46, h: 0.86 });
      // first floor: heads between scrolls over the windows, sunk fields between them
      for (const [i, x] of X4.entries()) {
        for (const s of [-1, 1]) bracket(q, S, x + s * 0.98, 9.35, 10.02, 0, 0.26, 0.24); if (i !== 3) { mask(q, S, x, 9.7, 0.08, 0.42); q.box(S, x - 1.22, x + 1.22, 10.02, 10.3, 0, 0.4, true); } else { q.prism(S, [[x - 1.35, 10.02], [x + 1.35, 10.02], [x + 1.35, 10.2], [x, 11.0], [x - 1.35, 10.2]], 0, 0.42); q.prism(MAUVE, [[x - 1.0, 10.2], [x + 1.0, 10.2], [x, 10.8]], 0, 0.43); cartouche(q, S, x, 10.0, 0.9, 0.4); swagged(q, S, x, 1.7, 9.75, 0.3, 0.12); }
        if (i < 6) { const m = (x + X4[i + 1]) / 2; field(q, S, m - 0.52, m + 0.52, 6.2, 9.85, 0.05, 0.08); }
        q.box(S, x - 0.98, x + 0.98, 5.85, 6.35, 0, 0.12, true); q.box(S, x - 1.1, x + 1.1, 6.35, 6.5, 0, 0.24, true);
        q.box(S, x - 0.95, x + 0.95, 11.15, 11.52, 0, 0.06); for (const s of [-1, 1]) bracket(q, S, x + s * 0.92, 14.3, 14.85, 0, 0.3, 0.22); q.detail(0.1, () => { stucco(q, S, x, 14.55, 0.9); }); q.box(S, x - 1.18, x + 1.18, 14.85, 14.98, 0, 0.34, true); q.box(S, x - 1.26, x + 1.26, 14.98, 15.1, 0, 0.44, true);
        // aprons with a swag of cloth under the top windows, eared frames
        q.box(S, x - 0.95, x + 0.95, 16.05, 16.32, 0, 0.18, true); q.arc(S, x, 16.75, 0.9, 0.95, 0, 0.05, Math.PI * 1.2, Math.PI * 1.8, 8); for (const s of [-1, 1]) q.box(S, x + s * 0.8 - 0.1, x + s * 0.8 + 0.1, 17.95, 18.2, 0, 0.09); q.box(S, x - 0.5, x + 0.5, 18.35, 18.48, 0, 0.08);
      }
      steps(q, S, 0, L, 19.1, [[0.12, 0.1]]); blocks(q, S, 0, L, 19.35, 19.55, 0.2, 0.26, 0.14); corbels(q, S, 0, L, 19.75, 20.3, 0.62, 0.72, 0.26); eaves(q, L, 21.2, 0.85, 0.5, -0.5, 'metal#7b807e');
    },
  }],
  rows: plainRow([[5.75, 10.3, 6.5, 9.1], [10.3, 16.0, 11.65, 14.1], [16.0, 21.2, 16.32, 18.15]], { w: 1.4, frame: 0.16, sash: [2, 2], sill: false }, [{}, { sill: true }, { w: 1.2 }]),
  members: [{ is: 'cornice', y: [10.3, 10.62], d: 0.2, under: 'none' }, { is: 'belt', y: [15.9, 16.05], d: 0.1 }, { is: 'cornice', y: [20.25, 21.2], d: 0.95, under: 'none' }],
});

// ---------------------------------------------------------------- no. 8, hotel The Amauris: white, a storey of small windows over the ground floor, heads in the gables, a ledge on scrolls, a glass roof before the door

const MILK: Mat = '#d3cfc6', MILK2: Mat = '#d9d5cc', X8 = even(1.7, 29.2, 11), A8 = even(1.75, 21.4, 8);
const front8 = (q: Part, L: number, xs: number[]): void => {
  const S = MILK2; steps(q, S, 0, L, 5.75, [[0.08, 0.08]]); for (let i = 0; i < Math.round(L / 1.35); i++) swagged(q, S, (i + 0.5) * (L / Math.round(L / 1.35)), 1.2, 6.3, 0.22, 0.03); steps(q, S, 0, L, 6.45, [[0.1, 0.14], [0.14, 0.28]]);
  for (const x of xs) { mask(q, S, x, 11.05, 0.3, 0.4); q.box(S, x - 0.8, x + 0.8, 6.72, 7.5, 0, 0.06); for (const s of [-0.5, 0, 0.5]) q.box(S, x + s - 0.17, x + s + 0.17, 6.85, 7.38, 0.06, 0.1); trellis(q, x - 0.62, x + 0.62, 7.6, 0.4, 0.1); for (const s of [-1, 1]) { bracket(q, S, x + s * 0.7, 16.35, 16.75, 0, 0.18, 0.16); } }
  corbels(q, S, 0, L, 11.75, 12.4, 0.34, 0.62, 0.24); for (const x of xs.slice(1).map((v, i) => (v + xs[i]) / 2).concat([0.4, L - 0.4])) { pil(q, S, x, 0.62, 20.55, 23.3, 0.07, { base: false }); for (const s of [-0.18, 0.18]) bracket(q, S, x + s, 23.35, 24.55, 0, 0.62, 0.2); }
  for (const x of xs) scrolls(q, S, x - 0.75, x + 0.75, 23.9, 0.42); q.box(S, 0, L, 23.3, 23.42, 0, 0.12); eaves(q, L, 25.42, 0.7, 0.5, -0.8, 'metal#80857f');
};
export const K8r = house({
  key: 'rk8', house: 'context-18', photos: ['commons:Kaerntnerring8.jpg'],
  top: 25.4, foot: 3.95, wall: MILK, trim: MILK2, rough: MILK, base: MILK, sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.02, from: 0.6, to: 3.9, foot: [0.6, 0.07, '#a7a39a'] },
  sides: [
    { edges: [14], L: 23.17, x: A8, holes: A8.map((x, i) => (i === 3 ? { x: 10.35, w: 1.7, lo: -1, hi: 3.55, as: 'door' as const, ring: 0.18, m: OAK } : { x, w: 1.5, lo: 0.9, hi: 3.6, as: 'sash' as const, ring: 0.14, m: UMBRA, cols: 2, rows: 1 })), draw: (q, L) => front8(q, L, A8) },
    { edges: [16], L: 30.89, x: X8, names: [[8.4, 'GLASSWING', 'restaurant'], [21.1, 'DRINGS', 'bar']], bays: [{ x: 7.2, w: 3.2, hi: 3.7, lo: 0.5, kind: 'restaurant', n: 3, m: DARK }, { x: 23.7, w: 3.2, hi: 3.7, lo: 0.5, kind: 'bar', n: 3, m: DARK }],
      rows: { 1: { bays: { 5: { w: 3.0, lo: 3.97, hi: 5.45, arch: true, parts: 1, sash: [4, 1], frame: 0 } } } }, holes: [{ x: 15.45, w: 3.0, lo: -1, hi: 3.9, as: 'way', ring: 0, m: DARK, deep: 0.8 }, ...[1.7, 4.45, 26.45, 29.2].map((x) => ({ x, w: 1.5, lo: 0.6, hi: 3.6, as: 'sash' as const, ring: 0.14, m: UMBRA, cols: 2, rows: 1 })), ...[11.5, 19.4].map((x) => ({ x, w: 2.0, lo: 0.6, hi: 3.6, as: 'shop' as const, kind: 'hotel' as const, ring: 0.1, m: DARK }))],
      draw: (q, L) => {
        front8(q, L, X8); const S = MILK2; archway(q, S, 15.45, 3.0, 5.45, { rim: 0.4, d: 0.12, key: 0.3 }); terrace(q, S, 10.1, 20.8, 7.25, 1.35, [10.5, 13.7, 17.2, 20.4], { drop: 1.15, w: 0.5, rail: 'keys', h: 0.72, posts: [10.1, 12.4, 15.45, 18.5, 20.8] }); trellis(q, 10.1, 20.8, 7.97, 0.28, 1.25);
        q.detail(0.12, () => { for (let k = 0; k < 13; k++) { const x = 10.7 + k * 0.8; q.box('metal#4a4540', x - 0.3, x + 0.3, 8.0, 8.22, 1.3, 1.5, true); for (let j = 0; j < 4; j++) q.ball('leaf#46583a', [x - 0.24 + j * 0.16, 8.34 + ((j * 7 + k) % 3) * 0.05, 1.4], [0.11, 0.15, 0.11], 5); } });
        // glass roof on rods
        q.box('glass#a9bab8', 9.9, 21.0, 3.98, 4.02, 0.1, 3.1, true); q.box('metal#8e9696', 9.9, 21.0, 3.86, 3.98, 3.02, 3.1, true); for (const x of [10.6, 13.6, 17.3, 20.3]) { q.box('metal#8e9696', x - 0.04, x + 0.04, 3.82, 3.98, 0, 3.1); q.limb('metal#8e9696', [x, 5.7, 0.05], [x, 4.0, 2.5], 0.02, 0.02, 5); } letters(q, '#e8e2d2', 'THE AMAURIS', 15.45, 3.7, 0.26, 3.06, 4.5, 0.04);
        for (const x of [10.6, 20.3]) { q.limb('metal#c9c9c4', [x, 8.1, 1.3], [x, 11.4, 1.95], 0.025, 0.02, 5); q.quad('cloth#514a44', [x - 0.02, 8.7, 1.5], [x + 0.45, 8.6, 1.75], [x + 0.35, 11.0, 2.05], [x, 11.3, 1.95]); q.quad('cloth#514a44', [x, 11.3, 1.95], [x + 0.35, 11.0, 2.05], [x + 0.45, 8.6, 1.75], [x - 0.02, 8.7, 1.5]); }
      } },
  ],
  rows: plainRow([[3.95, 6.7, 4.2, 5.55], [6.7, 11.7, 7.6, 10.2], [11.7, 16.2, 12.75, 14.75], [16.2, 20.2, 16.75, 18.45], [20.2, 25.4, 20.7, 22.15]], { w: 1.2, frame: 0.17, sash: [2, 2], face: 'joints', course: 0.42, len: 1.5, deep: 0.018 }, [{ face: 'plain', w: 1.75, parts: 2, post: 0.3, sash: undefined, frame: 0.08, sill: false }, { face: 'joints', course: 0.62, len: 1.8, deep: 0.03, head: 'gable', frieze: 0.42, rise: 0.36, out: 0.34, sill: false }, { head: 'slab', frieze: 0.36, out: 0.32, sill: false }, { head: 'slab', frieze: 0.24, out: 0.28, sill: true }, { face: 'plain', sill: false }]),
  members: [{ is: 'cornice', y: [12.4, 12.7], d: 0.42, under: 'none' }, { is: 'cornice', y: [20.2, 20.5], d: 0.22, under: 'teeth' }, { is: 'cornice', y: [24.5, 25.42], d: 0.9, under: 'none' }],
});

// ---------------------------------------------------------------- no. 10 (Akademiestraße 9), two halves: gables on the second floor, fluted Corinthian pilasters on the first, a portal of four pillars under a long balcony

const BONE: Mat = '#ccc7ba', BONE2: Mat = '#d2cdc1';
const front10 = (q: Part, L: number, xs: number[], roof = -0.8): void => {
  const S = BONE2; steps(q, S, 0, L, 5.55, [[0.12, 0.1]]); steps(q, S, 0, L, 6.05, [[0.12, 0.18], [0.14, 0.3]]); corbels(q, S, 0, L, 24.05, 24.65, 0.6, 0.7, 0.24); blocks(q, S, 0, L, 23.8, 23.96, 0.14, 0.24, 0.13); eaves(q, L, 25.45, 0.75, 0.4, roof, 'metal#7b807c');
  for (const x of xs) {
    q.balustrade(S, x - 0.85, x + 0.85, 6.32, 0.72, 0.12, 0.27, 0.22); for (const s of [-1, 1]) q.box(S, x + s * 1.0 - 0.17, x + s * 1.0 + 0.17, 6.32, 7.12, 0, 0.26, true); q.box(S, x - 1.2, x + 1.2, 7.08, 7.2, 0, 0.32, true);
    flanked(q, S, x, 1.3, 7.2, 9.75, { pw: 0.32, frieze: 0.34 }); q.box(S, x - 0.98, x + 0.98, 10.56, 10.86, 0, 0.12); for (const s of [-1, 1]) q.arc(S, x + s * 0.72, 10.71, 0.02, 0.12, 0, 0.17, 0, Math.PI * 2, 10); q.box(S, x - 1.12, x + 1.12, 10.86, 11.0, 0, 0.26, true);
    q.box(S, x - 0.85, x + 0.85, 11.35, 11.9, 0, 0.06); q.box(S, x - 1.02, x + 1.02, 11.9, 12.04, 0, 0.22, true); for (const s of [-1, 1]) { bracket(q, S, x + s * 0.8, 14.75, 15.2, 0, 0.24, 0.17); q.box(S, x + s * 0.85 - 0.13, x + s * 0.85 + 0.13, 11.35, 11.9, 0, 0.13, true); } stucco(q, S, x, 14.95, 0.8); stucco(q, S, x, 19.62, 0.7);
  }
  for (const v of [0.6, L - 0.6]) q.detail(0.1, () => stucco(q, S, v, 23.3, 0.7));
};
const rows10 = plainRow([[6.35, 11.1, 7.2, 9.75], [11.1, 17.0, 12.04, 14.55], [17.0, 20.55, 17.3, 19.2], [20.55, 25.4, 21.35, 22.85]], { w: 1.2, frame: 0.17, sash: [2, 2], sill: false }, [{ w: 1.3, frame: 0.08 }, { head: 'gable', frieze: 0.5, rise: 0.4, out: 0.4 }, { head: 'slab', frieze: 0.5, out: 0.34 }, { head: 'gable', frieze: 0.14, rise: 0.3, out: 0.28, apron: 'balusters' }]);
const both10 = { photos: ['commons:Kaerntnerring10.jpg'], top: 25.4, foot: 6.35, wall: BONE, trim: BONE2, rough: BONE, base: BONE, sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.02, from: 0.7, to: 5.4, foot: [0.7, 0.07, '#aaa598'] as [number, number, Mat] }, rows: rows10, members: [{ is: 'cornice' as const, y: [16.75, 17.05] as [number, number], d: 0.26, under: 'none' as const }, { is: 'cornice' as const, y: [24.6, 25.42] as [number, number], d: 0.92, under: 'none' as const }] };
/** pillar of the portal, its scroll carries the balcony */
const pillar10 = (q: Part, x: number): void => { const S = BONE2; pil(q, S, x, 0.62, -0.6, 4.75, 0.16); field(q, S, x - 0.2, x + 0.2, 1.4, 3.9, 0.2, 0.05); bracket(q, S, x, 4.8, 6.02, 0, 1.05, 0.5); };
export const K10a = house({
  ...both10, key: 'rk10a', house: 'context-198', atticTrim: [0],
  sides: [{ edges: [9, 10, 11, 12, 13, 14, 15], L: 15.06, x: [1.65, 4.64, 7.62, 10.6, 13.4], names: [[7.1, 'KEUSCH PREMIUM', 'gift']], bays: [{ x: 2.9, w: 4.2, hi: 4.5, lo: 0.5, kind: 'gift', n: 3, m: 'sash#4a2f20' }, { x: 8.3, w: 4.6, hi: 4.5, lo: 0.4, kind: 'gift', n: 4, doors: [2], m: 'sash#4a2f20' }, { x: 13.4, w: 1.4, hi: 4.5, lo: 0.9, kind: 'gift', n: 1, m: 'sash#4a2f20' }],
    draw: (q, L) => { front10(q, L, [1.65, 4.64, 7.62, 10.6, 13.4], 0.03); attic(q, 0, L, 25.42, 28.1, { n: 5 }); const S = BONE2; for (const x of [0.4, 5.5, 11.0]) pil(q, S, x, 0.5, -0.6, 5.4, 0.12); for (const x of [12.13, 14.65]) pillar10(q, x); steps(q, S, 11.6, L, 6.02, [[0.16, 1.2], [0.17, 1.34]]); q.balustrade(S, 12.2, L, 6.35, 0.8, 1.05); q.box(S, 11.75, 12.1, 6.35, 7.2, 0.9, 1.25, true); q.box(S, 11.75, L, 7.12, 7.24, 0.9, 1.22, true); q.on([11.9, 0], [11.9, 0.95], (p, l) => p.balustrade(S, 0, l, 6.35, 0.8, 0)); } }],
});
export const K10b = house({
  ...both10, key: 'rk10b', house: 'context-183',
  sides: [
    { edges: [7, 8, 9, 10, 11, 12, 13, 14, 15], L: 19.55, x: [1.54, 4.75, 7.74, 10.72, 13.7, 16.7], bays: [{ x: 9.2, w: 4.6, hi: 4.5, lo: 0.4, kind: 'bank', n: 3, doors: [2], m: 'metal#54575a' }, { x: 15.2, w: 5.2, hi: 4.5, lo: 0.5, kind: 'home', n: 4, m: 'metal#54575a' }, { x: 4.75, w: 1.4, hi: 4.5, lo: 0.9, kind: 'bank', n: 1, m: 'metal#b5b3ac' }], holes: [{ x: 1.54, w: 2.3, lo: -1, hi: 4.55, arch: true, as: 'door', m: 'sash#2d2622', light: 'glass', ring: 0, deep: 0.45 }],
      draw: (q, L) => { front10(q, L, [1.54, 4.75, 7.74, 10.72, 13.7, 16.7]); const S = BONE2; archway(q, S, 1.54, 2.3, 4.55, { rim: 0.32, d: 0.12, head: true, impost: 0.2 }); for (const x of [6.6, 12.2, L - 0.5]) pil(q, S, x, 0.5, -0.6, 5.4, 0.12); for (const x of [3.53, 6.05]) pillar10(q, x); bracket(q, S, 1.54, 5.1, 6.02, 0, 1.0, 0.42); steps(q, S, 0, 6.6, 6.02, [[0.16, 1.2], [0.17, 1.34]]); q.balustrade(S, 0, 6.0, 6.35, 0.8, 1.05); q.box(S, 6.05, 6.4, 6.35, 7.2, 0.9, 1.25, true); q.box(S, 0, 6.4, 7.12, 7.24, 0.9, 1.22, true); q.on([6.25, 0.95], [6.25, 0], (p, l) => p.balustrade(S, 0, l, 6.35, 0.8, 0)); q.box('#2a2a29', 1.38, 1.7, 5.0, 5.24, 0.42, 0.46); } },
    { edges: [0], L: 23.67, x: even(1.9, 21.7, 8), names: [[4.0, 'SALONI', 'home']], bays: [{ x: 3.3, w: 4.4, hi: 4.5, lo: 0.4, kind: 'home', n: 3, doors: [2], m: 'metal#54575a' }, ...[7.56, 10.39 - 0.9, 16.04, 18.87, 21.7].filter((_, i) => i !== 1).map((x): Bay => ({ x, w: 1.9, hi: 4.4, lo: 0.8, kind: 'home', n: 2, m: 'metal#54575a' }))], holes: [{ x: 11.8, w: 1.9, lo: -1, hi: 4.4, arch: true, as: 'door', m: 'sash#2d2622', light: 'glass', ring: 0.24, deep: 0.4 }],
      draw: (q, L) => { front10(q, L, even(1.9, 21.7, 8)); for (const x of [0.5, 5.95, 9.0, 14.4, 17.45, 20.3, L - 0.4]) pil(q, BONE2, x, 0.46, -0.6, 5.4, 0.12); } },
  ],
});

// ---------------------------------------------------------------- no. 12: cream, a long iron balcony on scrolls, windows with round shoulders between fluted pilasters, three bow-shaped hoods in the middle

const CRM: Mat = '#d0c9b6', CRM2: Mat = '#d6cfbd', X12 = [1.5, 3.9, 6.3, 9.35, 12.75, 16.15, 19.2, 21.6, 24.0], MID = [3, 4, 5];
/** round shoulders in the upper corners of an opening */
const shoulders = (q: Part, m: Mat, x: number, w: number, hi: number): void => { for (const s of [-1, 1]) { const a = x + (s * w) / 2, o: [number, number][] = [[a, hi], [a - s * 0.24, hi], [a - s * 0.07, hi - 0.07], [a, hi - 0.24]]; q.prism(m, s > 0 ? [...o].reverse() : o, -0.14, 0.02); q.prism(m, s > 0 ? o : [...o].reverse(), -0.14, 0.02); } };
export const K12r = house({
  key: 'rk12', house: 'context-10', photos: ['commons:Kaerntnerring12.jpg'],
  top: 25.8, foot: 6.2, wall: CRM, trim: CRM2, rough: CRM, base: CRM, sashes: WHITE, ground: { course: 0.48, len: 60, deep: 0.02, from: 0.7, to: 4.9, foot: [0.7, 0.07, '#aba596'] },
  sides: [{
    edges: [3], L: 25.48, x: X12, names: [[7.6, 'PASSION PARFÜMERIE', 'beauty']], bays: [{ x: 3.2, w: 4.4, hi: 4.3, lo: 0.5, kind: 'fashion', n: 3, m: DARK }, { x: 8.4, w: 3.8, hi: 4.3, lo: 0.4, kind: 'beauty', n: 3, doors: [1], m: DARK }, { x: 17.1, w: 3.8, hi: 4.3, lo: 0.4, kind: 'art', n: 3, doors: [1], m: DARK }, { x: 22.3, w: 4.4, hi: 4.3, lo: 0.5, kind: 'art', n: 3, m: DARK }],
    holes: [{ x: 12.75, w: 2.5, lo: -1, hi: 4.7, arch: true, as: 'door', m: 'sash#3b2c22', light: 'glass', ring: 0, deep: 0.5 }],
    draw: (q, L) => {
      const S = CRM2; archway(q, S, 12.75, 2.5, 4.7, { rim: 0.34, d: 0.12, head: true, impost: 0.3 }); for (const x of [0.5, 5.9, 10.75, 14.75, 19.55, L - 0.5]) pil(q, S, x, 0.6, -0.6, 4.6, 0.14); for (let i = 0; i < 10; i++) field(q, S, 0.3 + i * 2.5, 2.4 + i * 2.5, 5.0, 5.6, 0.04, 0.07);
      terrace(q, S, 0.6, L - 0.6, 6.25, 1.2, [0.95, 5.0, 10.75, 14.75, 20.5, L - 0.95], { drop: 0.95, w: 0.5, rail: 'iron', h: 0.95, posts: [2.7, 5.0, 7.75, 10.95, 14.55, 17.75, 20.5, 22.8] });
      terrace(q, S, 7.75, 17.75, 11.75, 1.0, [8.1, 11.05, 14.45, 17.4], { drop: 0.6, w: 0.32, rail: 'iron', h: 0.8, posts: [11.05, 14.45] });
      for (const [i, x] of X12.entries()) { const mid = MID.includes(i); shoulders(q, S, x, mid ? 1.4 : 1.2, 9.75); shoulders(q, S, x, mid ? 1.3 : 1.15, 14.2); if (mid) { flanked(q, S, x, 1.4, 6.4, 10.0, { pw: 0.36, frieze: 0.26, out: 0.26 }); flanked(q, S, x, 1.3, 11.85, 14.45, { pw: 0.34, frieze: 0.24, out: 0.26 }); bowHood(q, S, x, 15.22, 1.5, 0.36); } else { for (const [lo, hi] of [[6.4, 10.0], [11.9, 14.45]]) { for (const s of [-1, 1]) pil(q, S, x + s * 0.82, 0.2, lo, hi - 0.1, 0.1, { flutes: true, ionic: true, base: false }); q.box(S, x - 1.0, x + 1.0, hi - 0.1, hi + 0.06, 0, 0.16, true); } scrolls(q, S, x - 0.9, x + 0.9, 11.35, 0.4); scrolls(q, S, x - 0.9, x + 0.9, 10.45, 0.22); scrolls(q, S, x - 0.9, x + 0.9, 14.85, 0.22); } q.box(S, x - 0.8, x + 0.8, 20.02, 20.3, 0, 0.05); }
      for (const x of [0.35, 2.7, 5.1, 7.8, 11.05, 14.45, 17.7, 20.4, 22.8, L - 0.35]) for (const [a, b] of [[15.9, 19.4], [20.25, 23.5]]) { q.box(S, x - 0.3, x + 0.3, a, b, 0, 0.07, true); q.box(S, x - 0.36, x + 0.36, b - 0.14, b, 0, 0.13, true); }
      corbels(q, S, 0, L, 24.0, 24.75, 0.72, 0.85, 0.28); steps(q, S, 0, L, 23.5, [[0.12, 0.1]]); eaves(q, L, 25.82, 0.85, 0.5, -0.9, 'metal#7b807c');
    },
  }],
  rows: plainRow([[6.2, 11.0, 6.6, 9.75], [11.0, 15.7, 11.9, 14.2], [15.7, 19.7, 16.5, 18.45], [19.7, 25.8, 20.5, 22.1]], { w: 1.2, frame: 0.1, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.42, len: 60, deep: 0.025, bays: { 3: { w: 1.4 }, 4: { w: 1.4 }, 5: { w: 1.4 } } }, { face: 'joints', course: 0.42, len: 60, deep: 0.025, bays: { 3: { w: 1.3 }, 4: { w: 1.3 }, 5: { w: 1.3 } } }, { frame: 0.24, sill: true }, { frame: 0.22, sill: true }]),
  members: [{ is: 'cornice', y: [10.7, 11.0], d: 0.24, under: 'none' }, { is: 'cornice', y: [15.35, 15.75], d: 0.3, under: 'none' }, { is: 'cornice', y: [19.6, 19.95], d: 0.26, under: 'none' }, { is: 'cornice', y: [24.75, 25.82], d: 1.0, under: 'none' }],
});

// ---------------------------------------------------------------- no. 15: white-grey blocks, balcony with cut stone in the middle, small temples with balconies over the wide windows at both ends

const CHALK: Mat = '#c9c6be', CHALK2: Mat = '#d0cdc5', X15 = [1.95, 5.35, 8.45, 11.55, 14.7, 17.8, 20.9, 24.3];
export const K15r = house({
  key: 'rk15', house: 'w180373545', photos: ['commons:Kaerntnerring15.jpg'],
  top: 26.4, foot: 5.9, wall: CHALK, trim: CHALK2, rough: CHALK, base: CHALK, sashes: WHITE, ground: { course: 0.58, len: 60, deep: 0.025, from: 0.7, to: 5.3, foot: [0.7, 0.07, '#a4a199'] },
  sides: [{
    edges: [13, 12], L: 26.26, x: X15, names: [[20.4, 'KUONI', 'gift']], bays: [{ x: 5.9, w: 7.6, hi: 4.3, lo: 0.4, kind: 'art', n: 5, doors: [2], m: 'metal#2b2a28' }, { x: 20.4, w: 7.6, hi: 4.3, lo: 0.4, kind: 'gift', n: 5, doors: [2], m: 'metal#2b2a28' }],
    holes: [{ x: 13.12, w: 2.7, lo: -1, hi: 4.65, arch: true, as: 'way', m: 'metal#3b3230', ring: 0, deep: 0.8 }],
    rows: { 1: { bays: { 0: { w: 2.5, sash: [4, 2] }, 7: { w: 2.5, sash: [4, 2] } } }, 2: { bays: { 0: { w: 2.5, sash: [4, 2], head: 'none' }, 7: { w: 2.5, sash: [4, 2], head: 'none' } } }, 3: { bays: { 0: { w: 1.0, arch: true, head: 'none', lo: 16.05 }, 7: { w: 1.0, arch: true, head: 'none', lo: 16.05 } } }, 4: { bays: { 0: { w: 2.3, parts: 2, post: 0.3, sash: undefined }, 7: { w: 2.3, parts: 2, post: 0.3, sash: undefined } } } },
    draw: (q, L) => {
      const S = CHALK2; archway(q, S, 13.12, 2.7, 4.65, { rim: 0.22, d: 0.08, key: 0 }); bracket(q, S, 13.12, 4.6, 5.5, 0, 0.42, 0.36); for (const s of [-1, 1]) for (const k of [1, 2, 3]) { const a = (k * 26 * Math.PI) / 180, c = 3.3; q.limb('#8f8c85', [13.12 + s * Math.sin(a) * 1.6, c + Math.cos(a) * 1.6, 0.012], [13.12 + s * Math.sin(a) * 2.7, c + Math.cos(a) * 2.3, 0.012], 0.02, 0.02, 4); }
      for (const [a, b] of [[2.1, 9.7], [16.6, 24.2]]) q.detail(0.08, () => { for (let k = 0; k < 15; k++) { const x = a + ((k + 0.5) * (b - a)) / 15; q.arc('metal#2b2a28', x, 4.05, 0.17, 0.2, -0.12, -0.09, 0, Math.PI, 7); } });
      steps(q, S, 0, L, 5.45, [[0.12, 0.1], [0.16, 0.24], [0.12, 0.34]]);
      for (const [i, x] of X15.entries()) { const w = i % 7 ? 0.72 : 1.35; for (let k = 0, n = i % 7 ? 6 : 10; k < n; k++) q.box(S, x - w + ((k + 0.5) * 2 * w) / n - 0.08, x - w + ((k + 0.5) * 2 * w) / n + 0.08, 6.2, 6.85, 0, 0.05); q.box(S, x - w - 0.1, x + w + 0.1, 6.9, 7.05, 0, 0.14, true); scrolls(q, S, x - w, x + w, 11.65, 0.36); if (i % 7) for (const s of [-1, 1]) bracket(q, S, x + s * 0.76, 14.2, 14.75, 0, 0.26, 0.18); trellis(q, x - w * 0.86, x + w * 0.86, 12.1, 0.45, 0.02, 'iron#c6c5bf'); }
      q.box(S, 0, L, 10.85, 11.2, 0, 0.04); scrolls(q, S, 0.1, L - 0.1, 11.02, 0.2, 0.04);
      terrace(q, S, 10.1, 16.15, 12.05, 1.1, [10.5, 13.12, 15.75], { drop: 1.0, w: 0.44, rail: 'keys', h: 0.8, posts: [10.1, 13.12, 16.15] }); for (const x of [11.6, 14.65]) cartouche(q, S, x, 12.45, 0.6, 1.1);
      for (const x of [1.95, 24.3]) {
        const a = Math.max(0.35, x - 2.2), b = Math.min(L - 0.35, x + 2.2); terrace(q, S, a, b, 16.0, 1.15, [a + 0.35, b - 0.35], { drop: 1.35, w: 0.5, h: 0.72 }); cartouche(q, S, x, 16.35, 0.6, 1.2); for (const s of [-1, 1]) { q.box(S, x + s * 1.02 - 0.24, x + s * 1.02 + 0.24, 16.0, 17.8, 0, 0.1); q.pane({ x: x + s * 1.02, w: 0.4, lo: 16.1, hi: 17.5, arch: true }, 0.11, WHITE, 1, 2, 0.05); }
        for (const u of [-1.4, -0.66, 0.66, 1.4]) { q.column(S, x + u, 0.22, 16.0, 17.95, 0.1, 10); } q.box(S, x - 1.65, x + 1.65, 17.95, 18.25, 0, 0.42, true); q.box(S, x - 1.75, x + 1.75, 18.25, 18.4, 0, 0.55, true); q.prism(S, [[x - 1.75, 18.4], [x + 1.75, 18.4], [x, 19.15]], 0, 0.52); q.prism(CHALK, [[x - 1.25, 18.47], [x + 1.25, 18.47], [x, 18.98]], 0, 0.54);
      }
      blocks(q, S, 0, L, 24.15, 24.32, 0.14, 0.26, 0.14); corbels(q, S, 0, L, 24.6, 25.2, 0.55, 0.9, 0.22); steps(q, S, 0, L, 23.75, [[0.12, 0.12]]); eaves(q, L, 26.42, 0.7, 2.15, 0.03, 'metal#777d7b');
    },
  }],
  rows: plainRow([[5.9, 10.75, 7.05, 9.85], [10.75, 15.6, 12.05, 14.05], [15.6, 19.85, 16.35, 18.2], [19.85, 26.4, 20.6, 22.15]], { w: 1.2, frame: 0.14, sash: [2, 2], sill: false }, [{ face: 'rough', course: 0.55, len: 60, deep: 0.05, frame: 0.1 }, { face: 'joints', course: 0.42, len: 1.6, deep: 0.018, head: 'gable', frieze: 0.5, rise: 0.36, out: 0.36 }, { face: 'joints', course: 0.42, len: 1.6, deep: 0.018, head: 'slab', frieze: 0.3, out: 0.3 }, { sill: true }]),
  members: [{ is: 'cornice', y: [10.55, 10.85], d: 0.3, under: 'none' }, { is: 'cornice', y: [15.25, 15.6], d: 0.24, under: 'none' }, { is: 'cornice', y: [19.55, 19.85], d: 0.22, under: 'none' }, { is: 'cornice', y: [25.2, 26.42], d: 0.92, under: 'none' }],
});

// ---------------------------------------------------------------- no. 2 (Kärntner Straße 57), 1950s: piers of pale stone, three casements side by side, a stone slab at the corner with a relief, a strip of balcony over the shops

const SLAB2: Mat = '#c5c4bd', SLAB2b: Mat = '#cecdc7', ROSE: Mat = '#b3a9a0', FR2: Mat = 'metal#b9bbb8';
const side2 = (edges: number[], L: number, xs: number[], u: number, bays: Bay[], names: Side['names'], more: (q: Part, L: number) => void): Side => ({
  edges, L, x: xs, bays, names, rows: { 1: { at: even(1.0, L - 1.0, Math.round(L / 2)).map((v) => v / L), w: 1.75, sash: [2, 1] } }, draw: (q) => {
    const a = xs[0] - u / 2, b = xs[xs.length - 1] + u / 2; for (let i = 0; i <= xs.length; i++) q.box(SLAB2b, Math.max(0, a + i * u - 0.27), Math.min(L, a + i * u + 0.27), 7.85, 23.7, 0, 0.17, true);
    for (const x of xs) for (let k = 0; k < 5; k++) { const y = 7.95 + k * 3.13; q.box(ROSE, x - u / 2 + 0.27, x + u / 2 - 0.27, y + 0.2, y + 0.82, 0, 0.05); q.box(SLAB2b, x - u / 2 + 0.27, x + u / 2 - 0.27, y + 0.82, y + 0.95, 0, 0.12, true); q.box(SLAB2b, x - u / 2 + 0.27, x + u / 2 - 0.27, y, y + 0.2, 0, 0.1, true); q.detail(0.1, () => { for (let j = 1; j < 3; j++) q.box(SLAB2b, x - u / 2 + 0.27 + (j * (u - 0.54)) / 3 - 0.05, x - u / 2 + 0.27 + (j * (u - 0.54)) / 3 + 0.05, y + 0.2, y + 0.82, 0, 0.11); }); }
    q.box(SLAB2b, 0, L, 7.75, 7.95, 0, 0.24, true); if (b < L - 1) q.detail(0.08, () => { for (let y = 8.8; y < 23.5; y += 0.85) q.box('#a9a8a1', b + 0.3, L, y, y + 0.02, 0, 0.006); });
    // strip of balcony with upright ribs, a second one before the storey in the roof
    for (const [y, d, h] of [[4.35, 1.05, 0.95], [23.65, 0.42, 0.95]]) { q.box(SLAB2b, 0, L, y - 0.22, y, 0, d + 0.06, true); q.box(SLAB2b, 0, L, y + h - 0.07, y + h, d - 0.08, d + 0.03, true); q.detail(0.1, () => { for (let v = 0.09; v < L; v += 0.18) q.box(SLAB2b, v - 0.05, v + 0.05, y, y + h - 0.07, d - 0.05, d); }); q.box(SLAB2, 0, L, y, y + h - 0.07, d - 0.09, d - 0.055); }
    more(q, L); q.box('metal#8d918e', 0, L, 26.35, 26.62, 0, 0.7, true); eaves(q, L, 26.62, 0.7, 0.75, -3.2, 'metal#8d918e');
  },
});
export const K2r = house({
  key: 'rk2', house: 'w35335956', photos: ['commons:Kärntnerstr 57.JPG'],
  top: 26.6, foot: 5.2, wall: SLAB2, trim: SLAB2b, base: '#8f8e89', rough: SLAB2, sashes: FR2, ground: {},
  sides: [
    side2([5, 6, 7], 38.03, even(2.2, 30.2, 8), 4.0, [{ x: 2.6, w: 4.6, hi: 3.9, lo: 0.3, kind: 'beauty', n: 3, m: 'metal#3a3c3e' }, { x: 7.6, w: 4.8, hi: 3.9, lo: 0.3, kind: 'beauty', n: 3, doors: [1], m: 'metal#3a3c3e', board: 'dm', bm: '#d8d6d0', ink: '#a4262b', bh: 0.8 }, { x: 14.8, w: 4.6, hi: 3.9, lo: 0.4, kind: 'fashion', n: 3, m: 'metal#3a3c3e' }, { x: 20.0, w: 4.6, hi: 3.9, lo: 0.4, kind: 'fashion', n: 3, m: 'metal#3a3c3e' }, { x: 32.6, w: 9.4, hi: 3.9, lo: 0.3, kind: 'supermarket', n: 5, doors: [1], m: 'metal#3a3c3e' }], [[6.9, 'dm', 'beauty'], [30.6, 'SPAR GOURMET', 'supermarket']], (q) => {
      // relief of figures on the slab at the corner
      const R: Mat = '#a29e94'; q.box(R, 34.0, 36.4, 13.0, 15.9, 0, 0.1, true); for (const [x, y, h] of [[34.35, 13.2, 1.5], [34.9, 13.35, 1.6], [35.4, 13.2, 1.7], [36.0, 13.5, 2.9]]) q.figure(R, x, y, 0.14, h, { reach: [0.25, 0.9, 0.1] }); q.box(R, 34.0, 36.6, 12.8, 13.0, 0, 0.3, true); q.detail(0.1, () => { for (let k = 0; k < 9; k++) q.ball(R, [34.2 + ((k * 5) % 9) * 0.25, 14.9 + (k % 3) * 0.3, 0.1], [0.14, 0.1, 0.07], 5); });
    }),
    // OSM way 411272269, the side entry into the Kärntner Ring stair hall.
    { ...side2([0, 1], 23.62, even(2.36, 21.25, 5), 4.72, [{ x: 3.76, w: 4.92, hi: 3.9, lo: 0.3, kind: 'supermarket', n: 3, m: 'metal#3a3c3e' }, { x: 11.9, w: 5.4, hi: 3.9, lo: 0.4, kind: 'cafe', n: 4, m: 'metal#3a3c3e' }, { x: 19.6, w: 6.4, hi: 3.9, lo: 0.4, kind: 'fashion', n: 4, doors: [1], m: 'metal#3a3c3e' }], [], () => {}), holes: [{ x: 7.46, w: 2.15, lo: -1, hi: 3.45, as: 'none', open: true, ring: 0 }] },
  ],
  rows: [{ y: [5.2, 7.9], lo: 5.45, hi: 7.45, w: 1.75, sash: [2, 1] }, ...[0, 1, 2, 3, 4].map((k) => ({ y: [7.9 + k * 3.13, 7.9 + (k + 1) * 3.13] as [number, number], lo: 8.92 + k * 3.13, hi: 10.8 + k * 3.13, w: 3.4, sash: [3, 1] as [number, number] })), { y: [23.55, 26.6], lo: 24.0, hi: 25.9, w: 3.2, sash: [3, 1] }].map((r) => ({ frame: 0, sill: false, ...r })) as never,
  members: [],
});

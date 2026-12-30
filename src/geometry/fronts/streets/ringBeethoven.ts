import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { cartouche } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { archway, blocks, DARK, field, gable, OAK, pil, quoin, scrolls, shell, steps, terrace } from './ringPieces';
import { eaves, even, house, type House, type Side } from './viertelKit';

/** Beethovenplatz: no. 2 and 3 (both Ritz-Carlton now), no. 4 and the Akademisches Gymnasium, after photographs of Commons. */

// ---------------------------------------------------------------- no. 2: two storeys of rustic stone, brick between half columns and pilasters above, painted panels between the top windows

const ASHLAR: Mat = '#c9c3b9', ASHLAR2: Mat = '#d2cdc4', CLINK: Mat = 'clinker#a37562', UMB: Mat = 'sash#4b3b33', B2 = even(1.45, 30.55, 11), C2 = even(1.6, 23.4, 8);
const up2 = (q: Part, L: number, xs: number[]): void => {
  const S = ASHLAR2; steps(q, S, 0, L, 9.55, [[0.16, 0.16], [0.16, 0.34], [0.12, 0.44]]); blocks(q, S, 0, L, 9.32, 9.5, 0.14, 0.24, 0.16);
  for (const [i, x] of xs.entries()) {
    q.balustrade(S, x - 0.62, x + 0.62, 10.05, 0.8, 0.14, 0.24, 0.2); for (const s of [-1, 1]) q.box(S, x + s * 0.88 - 0.2, x + s * 0.88 + 0.2, 10.0, 10.95, 0, 0.3, true); q.box(S, x - 1.12, x + 1.12, 10.85, 10.97, 0, 0.32, true); q.box(S, x - 1.12, x + 1.12, 13.75, 14.15, 0, 0.26, true); q.detail(0.1, () => stucco(q, S, x, 13.95, 0.9)); q.box(S, x - 1.22, x + 1.22, 14.15, 14.28, 0, 0.46, true); if (i % 2) shell(q, S, x, 14.28, 1.22, 0.34, 0.5, 0.13); else gable(q, S, ASHLAR, x, 14.28, 1.22, 0.34, 0.5);
    // third floor: pilasters with leaves, slab on them
    for (const s of [-1, 1]) pil(q, S, x + s * 0.86, 0.3, 15.65, 18.25, 0.13, { leafy: true }); q.box(S, x - 1.06, x + 1.06, 18.25, 18.62, 0, 0.18, true); scrolls(q, S, x - 0.9, x + 0.9, 18.44, 0.26, 0.18);
    // panels with grotesques between the top windows, eyes in the frieze
    const n = xs[i + 1]; if (n) { const m = (x + n) / 2; q.box('#ded9cf', m - 0.5, m + 0.5, 19.85, 21.95, 0, 0.03); field(q, S, m - 0.56, m + 0.56, 19.8, 22.0, 0.07, 0.08); q.detail(0.1, () => { cartouche(q, '#b79f78', m, 20.95, 0.55, 0.05); scrolls(q, '#c1ad8b', m - 0.4, m + 0.4, 21.6, 0.3, 0.03); scrolls(q, '#c1ad8b', m - 0.4, m + 0.4, 20.2, 0.3, 0.03); }); q.box('#5b544b', m - 0.32, m + 0.32, 22.82, 22.98, 0, 0.02); q.arc('#5b544b', m - 0.32, 22.9, 0, 0.08, 0, 0.02, 0, Math.PI * 2, 8); q.arc('#5b544b', m + 0.32, 22.9, 0, 0.08, 0, 0.02, 0, Math.PI * 2, 8); } q.detail(0.1, () => scrolls(q, '#b9ad97', x - 0.85, x + 0.85, 22.9, 0.42));
  }
  q.box(S, 0, L, 9.95, 10.05, 0, 0.2, true); for (const [y0, y1] of [[10.1, 14.9], [15.2, 18.7]]) for (const [x, s] of [[0, 1], [L, -1]] as const) quoin(q, S, x, y0, y1, s, { w: 0.6, h: 0.44, d: 0.09 }); eaves(q, L, 24.62, 0.8, 0.45, -0.8, 'metal#7b8082');
};
const cellar = (x: number, w = 1.15, hi = 1.55): Hole => ({ x, w, lo: 0.75, hi, as: 'slot', m: DARK, ring: 0.08 }), high2 = (x: number): Hole => ({ x, w: 1.3, lo: 2.35, hi: 4.4, as: 'sash', m: UMB, ring: 0.17 });
const pend = (q: Part, x: number): void => { for (const s of [-1, 1]) bracket(q, ASHLAR2, x + s * 0.9, 4.3, 5.0, 0, 0.3, 0.2); q.box(ASHLAR2, x - 1.1, x + 1.1, 4.98, 5.12, 0, 0.34, true); };
export const Be2 = house({
  key: 'be2', house: 'context-446', photos: ['commons:Beethovenplatz 41.JPG', 'commons:20260411 Beethovenplatz 2 Vienna.jpg', 'commons:Wien 01 Christinengasse a.jpg'],
  top: 24.6, foot: 5.3, wall: CLINK, trim: ASHLAR2, rough: ASHLAR, base: ASHLAR, sashes: UMB, ground: { course: 0.5, len: 1.5, deep: 0.1, from: 1.75, to: 4.9, foot: [1.75, 0.14, '#b9b3a9'] },
  sides: [
    { edges: [3, 4], L: 24.97, x: C2, holes: C2.flatMap((x) => [high2(x), cellar(x)]), draw: (q, L) => { up2(q, L, C2); for (const x of C2) pend(q, x); } },
    { edges: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], L: 32.0, x: B2, holes: B2.flatMap((x, i) => (i === 4 ? [{ x, w: 2.2, lo: -1, hi: 4.35, arch: true, as: 'way' as const, ring: 0, deep: 1.2, m: DARK }] : [high2(x), cellar(x)])),
      draw: (q, L) => { const S = ASHLAR2; up2(q, L, B2); for (const [i, x] of B2.entries()) if (i !== 4) pend(q, x); const c = B2[4]; archway(q, S, c, 2.2, 4.35, { rim: 0.26, d: 0.12, key: 0.3 }); for (const s of [-1, 1]) { pil(q, S, c + s * 1.95, 0.7, 0.2, 4.9, 0.3, { bands: 0.5 }); q.box(S, c + s * 1.95 - 0.45, c + s * 1.95 + 0.45, 4.9, 5.5, 0, 0.5, true); q.figure(S, c + s * 0.95, 5.95, 0.4, 1.35, { seated: true, reach: [s * -0.3, 0.8, 0.1] }); } q.box(S, c - 2.6, c + 2.6, 5.5, 5.75, 0, 0.75, true); q.box(S, c - 2.5, c + 2.5, 5.05, 5.5, 0, 0.36, true); q.detail(0.1, () => { for (let i = 0; i < 21; i++) { const x = 0.75 + (i * (L - 1.5)) / 20; if (Math.abs(x - c) > 1.8) mask(q, S, x, 1.95, 0.16, 0.42); } }); } },
  ],
  rows: plainRow([[5.3, 9.6, 6.45, 8.65], [9.6, 15.0, 10.97, 13.65], [15.0, 19.0, 15.7, 18.0], [19.0, 24.6, 19.95, 21.7]], { w: 1.28, frame: 0.1, sash: [2, 2], sill: false }, [
    { face: 'rough', course: 0.52, len: 1.3, deep: 0.1, wall: ASHLAR, frame: 0.18, sill: true }, { posts: 'columns', frame: 0 }, { frame: 0.08 }, { wall: ASHLAR2, sill: true }]),
  members: [{ is: 'cornice', y: [5.0, 5.4], d: 0.22, under: 'none' }, { is: 'cornice', y: [14.95, 15.25], d: 0.26, under: 'none' }, { is: 'cornice', y: [18.62, 19.1], d: 0.42, under: 'teeth' }, { is: 'belt', y: [22.2, 22.42], d: 0.14 }, { is: 'cornice', y: [23.4, 24.62], d: 0.9, under: 'corbels', step: 0.75 }],
});

// ---------------------------------------------------------------- no. 3, Palais Gutmann (Ritz-Carlton): warm cream, gables and bows on consoles, four giant pilasters under the balcony, top windows between the corbels

const PEACH: Mat = '#d0c3b1', PEACH2: Mat = '#d9cebf', B3 = even(2.4, 29.4, 7), F3 = even(1.9, 22.8, 7);
const up3 = (q: Part, L: number, xs: number[], mid: number[]): void => {
  const S = PEACH2; for (const [i, x] of xs.entries()) {
    if (!mid.includes(i)) { q.balustrade(S, x - 0.65, x + 0.65, 7.15, 0.62, 0.1, 0.24, 0.18); for (const s of [-1, 1]) q.box(S, x + s * 0.86 - 0.18, x + s * 0.86 + 0.18, 7.1, 7.85, 0, 0.22, true); q.box(S, x - 1.08, x + 1.08, 7.8, 7.92, 0, 0.28, true); }
    for (const s of [-1, 1]) { pil(q, S, x + s * 0.84, 0.3, 7.95, 10.75, 0.1, { flutes: true, leafy: true }); bracket(q, S, x + s * 0.8, 14.6, 15.35, 0, 0.36, 0.22); bracket(q, S, x + s * 0.76, 19.25, 19.85, 0, 0.28, 0.2); for (const y of [17.4]) bracket(q, S, x + s * 0.72, y - 0.35, y, 0, 0.18, 0.18); }
    q.box(S, x - 1.08, x + 1.08, 10.75, 11.1, 0, 0.16, true); q.box(S, x - 1.16, x + 1.16, 11.1, 11.22, 0, 0.3, true); q.balustrade(S, x - 0.6, x + 0.6, 11.95, 0.5, 0.08, 0.22, 0.16); q.box(S, x - 0.95, x + 0.95, 12.45, 12.56, 0, 0.24, true);
    q.detail(0.1, () => stucco(q, S, x, 15.05, 0.8)); gable(q, S, PEACH, x, 15.35, 1.3, 0.55, 0.5); q.detail(0.1, () => stucco(q, S, x, 19.6, 0.7)); q.box(S, x - 1.0, x + 1.0, 19.85, 19.97, 0, 0.38, true); shell(q, S, x, 19.97, 1.12, 0.36, 0.46, 0.13);
  }
  scrolls(q, S, 0.2, L - 0.2, 16.95, 0.34); q.detail(0.1, () => { for (let v = 0.6; v < L; v += 0.9) if (!xs.some((x) => Math.abs(x - v) < 0.7)) q.box(S, v - 0.1, v + 0.1, 21.7, 23.2, 0, 0.1); }); eaves(q, L, 24.62, 0.8, 0.45, -0.8, 'metal#7b8082');
};
const tall3 = (x: number): Hole => ({ x, w: 1.35, lo: 3.3, hi: 5.95, as: 'sash', m: UMB, ring: 0.12 }), low3 = (x: number): Hole => ({ x, w: 1.35, lo: 0.7, hi: 1.95, as: 'slot', m: DARK, ring: 0.08 });
export const Be3 = house({
  key: 'be3', house: 'context-457', photos: ['commons:Beethovenplatz 3.jpg', 'commons:Palais Gutmann-Beethovenpl 3.JPG', 'commons:Beethovenplatz 42.JPG', 'commons:Beethovenplatz 3 Palais Gutmann.JPG'],
  top: 24.6, foot: 6.75, wall: PEACH, trim: PEACH2, rough: PEACH, base: PEACH, sashes: UMB, ground: { course: 0.56, len: 1.9, deep: 0.03, from: 2.6, to: 6.4, foot: [2.25, 0.07, '#c3b7a7'] },
  sides: [
    { edges: [4], L: 31.85, x: B3, holes: B3.flatMap((x, i) => (i === 3 ? [{ x, w: 2.3, lo: -1, hi: 5.7, arch: true, as: 'door' as const, m: OAK, light: 'glass' as const, ring: 0, deep: 0.45 }] : [tall3(x), low3(x)])),
      draw: (q, L) => { const S = PEACH2, c = B3[3], [a, b] = [B3[2] - 1.4, B3[4] + 1.4]; up3(q, L, B3, [2, 3, 4]); archway(q, S, c, 2.3, 5.7, { rim: 0.28, d: 0.12, key: 0.34 }); for (const x of [a + 0.4, c - 1.75, c + 1.75, b - 0.4]) { pil(q, S, x, 0.62, -0.3, 5.75, 0.22, { flutes: true }); } terrace(q, S, a, b, 6.85, 1.05, [a + 0.4, c - 1.75, c + 1.75, b - 0.4], { drop: 1.0, w: 0.5, h: 0.95 }); q.box('cloth#a39a63', c - 2.6, c + 2.6, 3.3, 3.75, 0.25, 2.6, true); for (const s of [-1, 1]) q.box('metal#8e8f8a', c + s * 2.4 - 0.03, c + s * 2.4 + 0.03, -0.6, 3.3, 2.45, 2.51); } },
    { edges: [5], L: 24.7, x: F3, holes: F3.flatMap((x) => [tall3(x), low3(x)]), draw: (q, L) => up3(q, L, F3, []) },
  ],
  rows: plainRow([[6.75, 11.6, 7.95, 10.6], [11.6, 16.7, 12.6, 14.9], [16.7, 21.0, 17.45, 19.3], [21.0, 24.6, 21.85, 23.0]], { w: 1.3, frame: 0.12, sash: [2, 2], sill: false, face: 'joints', course: 0.5, len: 1.15, deep: 0.012 }, [{ frame: 0.06 }, {}, { sill: true }, { w: 1.1, face: 'plain' }]),
  members: [{ is: 'belt', y: [2.2, 2.5], d: 0.12 }, { is: 'cornice', y: [6.45, 7.05], d: 0.3, under: 'none' }, { is: 'cornice', y: [11.55, 11.9], d: 0.24, under: 'none' }, { is: 'belt', y: [16.65, 16.78], d: 0.08 }, { is: 'belt', y: [17.14, 17.28], d: 0.12 }, { is: 'cornice', y: [21.0, 21.25], d: 0.18, under: 'none' }, { is: 'cornice', y: [23.1, 24.62], d: 0.95, under: 'corbels', step: 0.62 }],
});

// ---------------------------------------------------------------- no. 4 (Lothringerstraße 11, Kantgasse): white; rustic stone below, giant fluted pilasters over two storeys, ends of blocks with balconies

const LILY: Mat = '#d5d5d2', LILY2: Mat = '#dededb', M4 = even(1.95, 29.95, 9), S4 = even(1.9, 25.6, 8), SOOT: Mat = 'sash#3c4146';
const top4 = (q: Part, L: number): void => { eaves(q, L, 25.35, 0.75, 0.4, -0.8, 'metal#7d8385'); q.detail(0.1, () => { for (let v = 0.9; v < L - 0.3; v += 1.9) mask(q, LILY2, v, 25.2, 0.98, 0.24); }); };
const end4 = (q: Part, x: number): void => { const S = LILY2; terrace(q, S, x - 1.9, x + 1.9, 6.35, 1.25, [x - 1.55, x - 0.55, x + 0.55, x + 1.55], { drop: 1.05, w: 0.42, h: 0.95 }); terrace(q, S, x - 1.25, x + 1.25, 11.0, 0.95, [x - 0.95, x + 0.95], { drop: 0.95, w: 0.36, h: 0.88 }); for (const s of [-1, 1]) bracket(q, S, x + s * 0.82, 14.1, 14.85, 0, 0.4, 0.26); q.detail(0.1, () => stucco(q, S, x, 14.5, 0.8)); q.box(S, x - 1.05, x + 1.05, 14.85, 14.98, 0, 0.42, true); shell(q, S, x, 14.98, 1.18, 0.4, 0.55, 0.15); q.box(S, x - 1.0, x + 1.0, 18.7, 18.85, 0, 0.26, true); };
const wing4 = (edges: number[], L: number, y1 = 0): Side => ({ edges, L, x: [L / 2], holes: [{ x: L / 2, w: 1.4, lo: 2.75, hi: 5.1, as: 'sash', m: SOOT, ring: 0.05 }], rows: { 1: { bays: { 0: { head: 'none' } } } }, draw: (q, l) => { top4(q, l); end4(q, l / 2); if (y1) { q.box(LILY, 0, l, 25.35, y1 - 0.3, -0.4, 0.03, true); q.box(LILY2, -0.1, l + 0.1, y1 - 0.3, y1 + 0.06, -0.4, 0.3, true); field(q, LILY2, 0.5, l - 0.5, 25.75, y1 - 0.5, 0.09); } for (const [x, s] of [[0, 1], [l, -1]] as const) for (const [y0, y1] of [[6.3, 10.6], [11.0, 19.2], [19.8, 23.2]]) quoin(q, LILY2, x, y0, y1, s, { w: 1.1, h: 0.42, d: 0.14 }); } });
const side4 = (edges: number[], L: number, xs: number[], name: string | null): Side => ({ edges, L, x: xs, holes: xs.map((x, i) => (i === 5 ? { x, w: 1.9, lo: -1, hi: 4.9, arch: true, as: 'door' as const, m: OAK, light: 'glass' as const, ring: 0.22 } : i === 3 && name ? { x, w: 1.7, lo: 0.6, hi: 4.6, as: 'shop' as const, kind: 'art' as const, m: DARK, ring: 0.1 } : { x, w: 1.35, lo: 2.4, hi: 4.9, as: 'sash' as const, m: SOOT, ring: 0.05 })), draw: (q, l) => {
  const S = LILY2; top4(q, l); for (const x of xs) { for (const s of [-1, 1]) { bracket(q, S, x + s * 0.8, 14.0, 14.7, 0, 0.3, 0.22); bracket(q, S, x + s * 0.8, 9.3, 9.85, 0, 0.26, 0.2); } q.box(S, x - 1.0, x + 1.0, 14.7, 14.92, 0, 0.36, true); q.box(S, x - 1.0, x + 1.0, 9.85, 10.0, 0, 0.32, true); q.detail(0.1, () => stucco(q, S, x, 14.4, 0.8)); q.box(S, x - 0.95, x + 0.95, 18.75, 18.88, 0, 0.26, true); }
  for (const [x, s] of [[0, 1], [l, -1]] as const) for (const [y0, y1] of [[6.3, 10.6], [11.0, 19.2], [19.8, 23.2]]) quoin(q, S, x, y0, y1, s, { w: 1.0, h: 0.42, d: 0.12 }); if (name) { q.box(DARK, xs[3] - 0.95, xs[3] + 0.95, 4.62, 5.0, 0, 0.06); letters(q, '#d8c9a0', name, xs[3], 4.81, 0.16, 0.08, 1.7, 0.02, true); } } });
export const Be4 = house({
  key: 'be4', house: 'context-2425', photos: ['commons:Wien Innere Stadt Beethovenplatz 4 921.jpg', 'commons:Wien Innere Stadt Beethovenplatz 4 922.jpg', 'commons:Beethovenplatz 43.JPG'],
  top: 25.3, foot: 5.75, wall: LILY, trim: LILY2, rough: LILY, base: LILY, sashes: SOOT, ground: { course: 0.52, len: 1.7, deep: 0.1, from: 1.75, to: 5.4, foot: [1.75, 0.16, '#c0c0bc'] },
  sides: [
    side4([0], 27.49, S4, null), wing4([1], 7.87),
    { edges: [3], L: 31.9, x: M4, holes: M4.map((x, i) => (i === 6 ? { x, w: 2.0, lo: -1, hi: 5.0, arch: true, as: 'door' as const, m: OAK, light: 'glass' as const, ring: 0.24, deep: 0.45 } : { x, w: 1.4, lo: 2.4, hi: 4.95, as: 'sash' as const, m: SOOT, ring: 0.05 })),
      rows: { 1: { face: 'rough', course: 0.5, len: 1.2, deep: 0.08 } },
      draw: (q, L) => { const S = LILY2; top4(q, L); for (const x of M4) { q.balustrade(S, x - 0.62, x + 0.62, 11.05, 0.62, 0.05, 0.24, 0.18); q.box(S, x - 1.0, x + 1.0, 11.67, 11.8, 0, 0.24, true); q.detail(0.1, () => stucco(q, S, x, 14.55, 0.9)); for (const s of [-1, 1]) bracket(q, S, x + s * 0.88, 14.35, 14.8, 0, 0.3, 0.2); q.box(S, x - 1.12, x + 1.12, 14.8, 15.0, 0, 0.42, true); cartouche(q, S, x, 18.95, 0.35, 0.03); q.box(S, x - 0.72, x + 0.72, 16.05, 16.2, 0, 0.16, true); }
        for (const v of [0.42, ...M4.slice(1).map((x, i) => (x + M4[i]) / 2), L - 0.42]) { q.box(S, v - 0.5, v + 0.5, 11.0, 11.9, 0, 0.2, true); pil(q, S, v, 0.74, 11.9, 19.1, 0.2, { flutes: true, ionic: true }); field(q, S, v - 0.42, v + 0.42, 20.3, 22.3, 0.05); q.detail(0.1, () => { for (let k = 0; k < 3; k++) for (const s of [-1, 1]) q.ball(S, [v + s * 0.14, 20.7 + k * 0.55, 0.03], [0.12, 0.18, 0.04], 5); }); } } },
    wing4([5], 7.8, 27.6), side4([6], 27.6, S4, 'GEIGENBAUER NEUBAUER'),
  ],
  rows: plainRow([[5.75, 10.7, 6.95, 9.4], [10.7, 15.4, 11.8, 14.1], [15.4, 19.5, 16.25, 18.5], [19.5, 25.3, 20.4, 22.2]], { w: 1.35, frame: 0.14, sash: [2, 3], sill: true }, [{ face: 'joints', course: 0.5, len: 60, deep: 0.04 }, {}, {}, { sash: [2, 2] }]),
  members: [{ is: 'cornice', y: [5.4, 6.0], d: 0.3, under: 'none' }, { is: 'cornice', y: [10.45, 11.0], d: 0.42, under: 'teeth' }, { is: 'cornice', y: [19.15, 19.75], d: 0.4, under: 'teeth' }, { is: 'belt', y: [22.6, 22.75], d: 0.1 }, { is: 'cornice', y: [23.6, 25.35], d: 0.95, under: 'corbels', step: 0.7 }],
});

// ---------------------------------------------------------------- Akademisches Gymnasium (1866, Gothic): brown brick, cross windows in stone, hall with pointed windows under a row of gables, buttresses with pinnacles

const BRICK: Mat = 'clinker#9b8066', SANDY: Mat = '#c9bfa6', LEAD: Mat = '#404a4d';
/** height of the city's wall at the two ends of the hall's edges */
const HT: Record<number, Pt2> = { 48: [23.31, 22.43], 49: [22.27, 22.30], 50: [22.30, 24.18], 51: [24.18, 25.24], 53: [24.81, 23.68], 54: [23.68, 21.79], 55: [21.85, 23.43], 57: [23.27, 23.33], 58: [23.33, 22.84], 59: [22.84, 22.97], 61: [22.95, 22.95], 62: [22.94, 23.03], 63: [23.03, 23.26], 65: [23.57, 23.62], 66: [23.62, 22.02], 67: [22.02, 22.69], 69: [23.57, 23.70], 70: [23.70, 22.06], 71: [22.06, 22.71], 73: [25.18, 23.79], 74: [23.79, 22.10], 75: [22.24, 23.75], 77: [25.31, 23.96], 78: [23.96, 22.16], 79: [22.16, 22.79], 80: [22.79, 23.73] };
const TOPG = 18.2, belts: Array<[number, number, number]> = [[1.45, 1.68, 0.14], [5.6, 5.78, 0.1], [11.35, 11.6, 0.14]];
/** outline of a pointed arch from its left foot to the right */
const ogive = (x: number, w: number, lo: number, hi: number, n = 7): Pt2[] => { const s = hi - w * 0.95, half = w / 2, r = (half * half + (hi - s) ** 2) / (2 * half), a1 = Math.asin((hi - s) / r), left: Pt2[] = Array.from({ length: n + 1 }, (_, k) => [x - half + r - Math.cos((a1 * k) / n) * r, s + Math.sin((a1 * k) / n) * r]); return [[x - half, lo], ...left, ...left.slice(0, -1).reverse().map(([u, v]): Pt2 => [2 * x - u, v]), [x + half, lo]]; };
/** pointed window: stone rim, leaded glass, two lights with a circle over them */
const pointed = (q: Part, x: number, w: number, lo: number, hi: number, z: number, rim = 0.22): void => {
  const inn = ogive(x, w, lo, hi), out = ogive(x, w + 2 * rim, lo, hi + rim * 1.3); q.prism(LEAD, [...inn].reverse(), z - 0.2, z + 0.02);
  for (let i = 0; i < inn.length - 1; i++) { const [a, b, c, d] = [out[i], out[i + 1], inn[i + 1], inn[i]]; q.quad(SANDY, [d[0], d[1], z + 0.2], [c[0], c[1], z + 0.2], [b[0], b[1], z + 0.2], [a[0], a[1], z + 0.2]); q.quad(SANDY, [c[0], c[1], z + 0.2], [d[0], d[1], z + 0.2], [d[0], d[1], z], [c[0], c[1], z]); q.quad(SANDY, [a[0], a[1], z + 0.2], [b[0], b[1], z + 0.2], [b[0], b[1], z - 0.05], [a[0], a[1], z - 0.05]); }
  q.box(SANDY, x - w / 2 - rim - 0.08, x + w / 2 + rim + 0.08, lo - 0.2, lo, z - 0.05, z + 0.28, true); const s = hi - w * 0.95; q.box(SANDY, x - 0.06, x + 0.06, lo, s + w * 0.12, z, z + 0.13); q.box(SANDY, x - w / 2, x + w / 2, s - w * 0.42, s - w * 0.32, z, z + 0.12); q.detail(0.08, () => { q.arc(SANDY, x, s + w * 0.42, w * 0.17, w * 0.23, z, z + 0.12, 0, Math.PI * 2, 12); for (const u of [-1, 1]) q.arc(SANDY, x + (u * w) / 4, s - w * 0.04, w * 0.17, w * 0.22, z, z + 0.12, 0, Math.PI, 9); });
};
/** stone cross in a window */
const cross = (q: Part, x: number, w: number, lo: number, hi: number): void => { const y = lo + (hi - lo) * 0.6; q.box(SANDY, x - 0.08, x + 0.08, lo, hi, -0.16, 0.03, true); q.box(SANDY, x - w / 2, x + w / 2, y - 0.08, y + 0.08, -0.16, 0.02, true); };
const belt = (q: Part, L: number, y1: number): void => { for (const [a, b, d] of belts) q.box(SANDY, -d * 0.4, L + d * 0.4, a, b, 0, d, true); void y1; };
/** cornice of stone on small arches and corbels */
const cor = (q: Part, L: number, y: number): void => { q.box(SANDY, -0.1, L + 0.1, y - 0.3, y, 0, 0.42, true); q.box(SANDY, 0, L, y - 0.42, y - 0.3, 0, 0.3, true); q.detail(0.1, () => { const n = Math.max(1, Math.round(L / 0.62)); for (let k = 0; k <= n; k++) bracket(q, SANDY, Math.min(L - 0.08, Math.max(0.08, (k * L) / n)), y - 0.95, y - 0.4, 0, 0.26, 0.16); }); };
const G0: Array<[number, number]> = [[2.05, 4.75]], G1 = [7.15, 10.0], G2 = [12.35, 15.2], CW = 1.75;
const floorsG = (xs: number[], w = CW): Hole[] => xs.flatMap((x): Hole[] => [{ x, w, lo: G0[0][0], hi: G0[0][1], as: 'sash', m: 'sash#4a4f50', ring: 0.2, cols: 2, rows: 3 }]);
const wallG = (edges: number[], L: number, xs: number[], w = CW): Side => ({ edges, L, x: xs, holes: floorsG(xs, w), rows: { 1: { w }, 2: { w } }, draw: (q, l) => { belt(q, l, TOPG); cor(q, l, TOPG); for (const x of xs) for (const [a, b] of [G0[0], G1, G2]) cross(q, x, w, a, b); } });
/** buttress at a corner and other narrow faces */
const upG = (q: Part, e: number, l: number): void => { const [a, b] = HT[e] ?? [22, 22]; q.prism(BRICK, [[0, TOPG - 0.02], [l, TOPG - 0.02], [l, b + 0.05], [0, a + 0.05]], -0.03, 0.012); };
const nib = (e: number, L: number, y1 = 16.6): Side => ({ edges: [e], L, x: [], draw: (q, l) => { belt(q, l, y1); if (y1 < 17) { q.box(SANDY, -0.04, l + 0.04, y1 - 0.4, y1, 0, 0.08, true); cor(q, l, TOPG); } else upG(q, e, l); } });
/** gable of a projecting part; tall: gate with two pointed windows over it */
const gab = (edges: number[], L: number, peak: number, tall: boolean): Side => { const xs = [L * 0.31, L * 0.69], c = L / 2; return {
  edges, L, x: tall ? [] : xs, holes: tall ? [{ x: c, w: 1.9, lo: -1, hi: 3.7, arch: true, as: 'door', m: 'sash#4f2f28', ring: 0, deep: 0.5 }] : floorsG(xs, 1.7), ...(tall ? {} : { rows: { 1: { w: 1.7 }, 2: { w: 1.7 } } }),
  draw: (q, l) => {
    if (tall) { for (const [a, b, d] of belts.slice(0, 1)) for (const [u, v] of [[0, c - 1.4], [c + 1.4, l]]) q.box(SANDY, u, v, a, b, 0, d, true); archway(q, SANDY, c, 1.9, 3.7, { rim: 0.3, d: 0.16, key: 0 }); archway(q, SANDY, c, 2.5, 4.05, { rim: 0.16, d: 0.24, key: 0 }); q.box(SANDY, c - 2.0, c + 2.0, 4.75, 4.98, 0, 0.3, true); for (const s of [-1, 1]) { pointed(q, c + s * 0.98, 1.1, 5.6, 8.4, 0.03, 0.18); pointed(q, c + s * 1.05, 1.25, 10.4, 16.6, 0.03, 0.2); } q.box(SANDY, 0, c - 2.05, 11.35, 11.6, 0, 0.12, true); q.box(SANDY, c + 2.05, l, 11.35, 11.6, 0, 0.12, true); q.box(SANDY, c - 0.2, c + 0.2, 8.9, 10.0, 0, 0.3, true); }
    else { belt(q, l, TOPG); for (const x of xs) for (const [a, b] of [G0[0], G1, G2]) cross(q, x, 1.7, a, b); }
    // the gable itself, with stepped arches of stone along the slopes, tracery and a finial
    const e = tall ? 19.7 : 20.7; q.prism(BRICK, [[0, TOPG - 0.02], [l, TOPG - 0.02], [l, e], [c, peak], [0, e]], -0.02, 0.07); for (const s of [-1, 1]) { const x0 = c + s * c, n = 11; q.box(SANDY, Math.min(x0, x0 - s * 0.5), Math.max(x0, x0 - s * 0.5), TOPG - 0.3, e, 0, 0.32, true); const slope = (peak - e) / c, k = (v: number): number => peak + 0.22 - v * slope; const pts: Pt2[] = [[c + s * (c + 0.12), k(c + 0.12) - 0.34], [c + s * (c + 0.12), k(c + 0.12)], [c, k(0)], [c, k(0) - 0.34]]; q.prism(SANDY, s > 0 ? pts : [...pts].reverse(), -0.35, 0.3); q.detail(0.1, () => { for (let i = 1; i < n; i++) { const v = (i * c) / n; q.box(SANDY, c + s * v - 0.07, c + s * v + 0.07, k(v) - 0.78, k(v) - 0.25, 0, 0.16, true); } }); }
    if (tall) { q.arc(SANDY, c, 20.2, 0.62, 0.84, 0, 0.16, 0, Math.PI * 2, 18); q.arc(LEAD, c, 20.2, 0, 0.64, 0, 0.05, 0, Math.PI * 2, 16); q.detail(0.08, () => { for (let k = 0; k < 6; k++) q.arc(SANDY, c + Math.cos((k * Math.PI) / 3) * 0.36, 20.2 + Math.sin((k * Math.PI) / 3) * 0.36, 0.15, 0.2, 0.05, 0.12, 0, Math.PI * 2, 9); }); } else { for (const s of [-1, 1]) pointed(q, c + s * 0.62, 0.9, 18.7, 21.0, 0.02, 0.14); q.arc(SANDY, c, 21.75, 0.3, 0.46, 0, 0.14, 0, Math.PI * 2, 12); q.arc(LEAD, c, 21.75, 0, 0.32, 0, 0.05, 0, Math.PI * 2, 10); }
    q.box(SANDY, c - 0.14, c + 0.14, peak, peak + 0.7, -0.14, 0.14, true); q.ball(SANDY, [c, peak + 0.85, 0], [0.3, 0.2, 0.3], 6); q.ball(SANDY, [c, peak + 1.15, 0], [0.13, 0.2, 0.13], 5);
  } }; };
/** bay of the hall: window, window or door, tall pointed window, coats of arms, pierced parapet, gable */
/** height of the city's wall at the two ends of each hall bay */
const HTOP: Pt2[] = [[25.2, 24.8], [23.4, 23.3], [23.05, 23.0], [23.35, 23.65], [22.85, 23.65], [22.85, 25.2], [23.85, 25.3]];
const hall = (e: number, L: number, k: number): Side => { const w = Math.min(1.5, L - 0.5), c = L / 2, door = k === 3; return {
  edges: [e], L, x: [c], holes: [door ? { x: c, w: 1.7, lo: -1, hi: 4.4, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.18, deep: 0.4 } : { x: c, w, lo: 2.05, hi: 4.75, as: 'sash', m: 'sash#4a4f50', ring: 0.16, cols: 2, rows: 3 }], rows: { 1: { w, frame: 0.16 }, 2: { at: [] } },
  draw: (q, l) => {
    if (!door) { belt(q, l, 22); cross(q, c, w, 2.05, 4.75); } else for (const [a, b, d] of belts.slice(1)) q.box(SANDY, 0, l, a, b, 0, d, true); cross(q, c, w, 7.15, 10.0); q.flat(BRICK, 0, l, TOPG - 0.02, 22.9, 0.012); pointed(q, c, Math.min(1.75, l - 0.55), 12.9, 17.7, 0.03, 0.2);
    const tint = ['#a43a35', '#3c5a86', '#c2a04a', '#8d2f33', '#3f6d4b', '#5f6e8f', '#b98a3a'][k]; for (const s of l > 2.2 ? [-0.62, 0, 0.62] : [0]) q.prism(s ? tint : '#d8d2c2', [[c + s - 0.22, 19.55], [c + s, 19.2], [c + s + 0.22, 19.55], [c + s + 0.22, 20.0], [c + s - 0.22, 20.0]], 0, 0.1); q.box(SANDY, 0, l, 18.65, 18.8, 0, 0.12, true);
    q.box(SANDY, 0, l, 20.4, 20.55, 0, 0.3, true); q.box(SANDY, 0, l, 21.3, 21.45, 0, 0.3, true); q.detail(0.08, () => { const n = Math.max(2, Math.round(l / 0.5)); for (let i = 0; i < n; i++) q.arc(SANDY, ((i + 0.5) * l) / n, 20.92, 0.14, 0.22, 0.05, 0.22, 0, Math.PI * 2, 9); });
    const pk = 26.6, [ta, tb] = HTOP[k]; q.prism(BRICK, [[0, 21.45], [l, 21.45], [l, tb], [c, pk], [0, ta]], -0.05, 0.06); for (const [x0, y0, x1, y1] of [[-0.05, ta, c, pk], [c, pk, l + 0.05, tb]]) q.prism(SANDY, [[x0, y0 - 0.14], [x1, y1 - 0.14], [x1, y1 + 0.2], [x0, y0 + 0.2]], -0.2, 0.2); q.arc(SANDY, c, 22.7, 0.26, 0.4, 0.05, 0.16, 0, Math.PI * 2, 12); q.box(SANDY, c - 0.1, c + 0.1, pk, pk + 0.7, -0.1, 0.1, true); q.ball(SANDY, [c, pk + 0.85, 0], [0.24, 0.18, 0.24], 6);
  } }; };
/** face of a buttress between the bays, with a pinnacle */
const pier = (e: number, L: number): Side => ({ edges: [e], L, x: [], draw: (q, l) => {
  belt(q, l, 22); upG(q, e, l); const c = l / 2; for (const [y, d] of [[12.0, 0.2], [18.6, 0.14]]) { q.box(SANDY, -0.05, l + 0.05, y - 0.2, y, 0, d, true); q.quad(SANDY, [-0.05, y, d], [l + 0.05, y, d], [l + 0.05, y + 0.5, 0], [-0.05, y + 0.5, 0]); }
  q.box(SANDY, c - 0.42, c + 0.42, 21.2, 21.45, -0.85, 0.06, true); q.box(SANDY, c - 0.3, c + 0.3, 21.45, 23.3, -0.68, -0.06, true); for (const z of [-0.06]) q.prism(SANDY, [[c - 0.36, 23.2], [c + 0.36, 23.2], [c, 23.95]], z - 0.62, z + 0.04); q.lathe(SANDY, [[0.34, 23.3], [0.22, 24.2], [0.1, 25.5], [0.05, 25.9], [0.2, 26.05], [0.2, 26.2], [0.05, 26.4], [0, 26.6]], c, -0.37, 6);
} });
const LEN: Record<number, number> = { 0: 0.9, 1: 0.94, 2: 0.77, 4: 0.84, 6: 0.83, 8: 0.66, 9: 0.92, 10: 0.63, 12: 0.62, 13: 0.93, 14: 0.89, 15: 0.95, 16: 0.56, 18: 0.59, 19: 0.95, 20: 1.08, 22: 0.89, 23: 0.39, 24: 0.97, 25: 0.74, 27: 0.79, 28: 0.92, 29: 0.9, 30: 0.89, 31: 0.78, 33: 0.75, 34: 0.92, 35: 0.74, 37: 0.82, 40: 0.81, 42: 0.77, 43: 0.89, 44: 0.92, 45: 0.91, 46: 0.79, 48: 1.11, 49: 0.56, 50: 0.93, 51: 0.76, 53: 0.77, 54: 0.93, 55: 0.82, 57: 0.54, 58: 0.91, 59: 0.58, 61: 0.55, 62: 0.94, 63: 0.59, 65: 0.55, 66: 0.93, 67: 0.59, 69: 0.53, 70: 0.93, 71: 0.57, 73: 0.76, 74: 0.94, 75: 0.78, 77: 0.78, 78: 0.94, 79: 0.55, 80: 1.16, 82: 0.79, 83: 0.9 };
const PIERS = [50, 54, 58, 62, 66, 70, 74, 78], nibs = (from: number, to: number): Side[] => Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((e) => LEN[e]).map((e) => (PIERS.includes(e) ? pier(e, LEN[e]) : nib(e, LEN[e], e >= 48 && e <= 80 ? 23.6 : 16.6)));
const HALL: Array<[number, number]> = [[52, 1.5], [56, 2.05], [60, 2.55], [64, 2.52], [68, 2.53], [72, 2.01], [76, 1.54]];
export const Gym = house({
  key: 'gym', house: 'context-414', photos: ['commons:Akademisches Gymnasium.jpg', 'commons:Wien - Akademisches Gymnasium (2).JPG', 'commons:Akademisches Gymnasium (10448) stitch IMG 6713 - IMG 6714 fused.jpg', 'commons:Beethovenplatz 1.jpg', 'commons:Beethovenplatz 14.JPG', 'commons:Wien 01 Lothringerstraße b.jpg'],
  top: TOPG, foot: 5.75, wall: BRICK, trim: SANDY, rough: BRICK, base: BRICK, sashes: 'sash#4a4f50', ground: { foot: [1.5, 0.12, '#c3baa6'] },
  sides: [
    ...nibs(0, 2), wallG([3], 5.01, [2.5]), ...nibs(4, 4), gab([5], 7.44, 25.7, true), ...nibs(6, 6), wallG([7], 17.66, even(1.8, 15.9, 5)), ...nibs(8, 10), wallG([11], 12.45, even(1.7, 10.75, 4)), ...nibs(12, 16), gab([17], 9.06, 26.8, false), ...nibs(18, 20),
    wallG([21], 23.24, even(1.75, 21.5, 7)), ...nibs(22, 25), gab([26], 8.57, 26.8, false), ...nibs(27, 31), wallG([32], 12.03, even(1.65, 10.4, 4)), ...nibs(33, 35), wallG([36], 17.27, even(1.75, 15.5, 5)), ...nibs(37, 37), gab([38, 39], 7.42, 25.1, true), ...nibs(40, 40), wallG([41], 4.98, [2.5]), ...nibs(42, 46), wallG([47], 8.62, [2.75, 5.85]),
    ...nibs(48, 51), ...HALL.flatMap(([e, L], k) => [hall(e, L, k), ...nibs(e + 1, e + 3)]), ...nibs(80, 80), wallG([81], 8.54, [2.7, 5.8]), ...nibs(82, 83),
  ],
  rows: [{ y: [5.75, 11.4], lo: G1[0], hi: G1[1], w: CW, frame: 0.2, sash: [2, 3], sill: true }, { y: [11.4, TOPG], lo: G2[0], hi: G2[1], w: CW, frame: 0.2, sash: [2, 3], sill: true }] as House['rows'],
  members: [],
});


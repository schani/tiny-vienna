import { caryatid, recliner } from '../../heroes/palaceKit';
import { mask } from '../../heroes/ringOrnament';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { oriel } from './bayKit';
import { awning } from '../cloth';
import { letters } from './herrengassePieces';
import { eye } from './kaerntnerPieces';
import { bowHood, plainRow, stucco } from './krugerPieces';
import { PartOf, arches, archway, attic, blocks, col, corbels, DARK, field, flanked, OAK, pil, portico, quoin, railing, scrolls, steps, swagged, swell, terrace, trellis, WHITE } from './ringKit';
import { eaves, even, house, type House, type Side } from './viertelKit';

/** Schubertring, odd numbers, and the Grand Ferdinand, after photographs of Commons. */

/** hood in the form of a bow as a real shell: from x - half to x + half, its springing at y */
const shell = (q: Part, m: Mat, x: number, y: number, half: number, rise: number, out: number, t = 0.16): void => { const n = 10; for (let k = 0; k < n; k++) { const a = -1 + (2 * k) / n, b = a + 2 / n, f = (v: number): number => y + (1 - v * v) * rise; q.quad(m, [x + a * half, f(a), out], [x + b * half, f(b), out], [x + b * half, f(b) + t, out], [x + a * half, f(a) + t, out]); q.quad(m, [x + a * half, f(a) + t, out], [x + b * half, f(b) + t, out], [x + b * half, f(b) + t + 0.04, 0], [x + a * half, f(a) + t + 0.04, 0]); q.quad(m, [x + b * half, f(b), out], [x + a * half, f(a), out], [x + a * half, f(a), 0], [x + b * half, f(b), 0], 0.7); } for (const s of [-1, 1]) q.box(m, x + s * half - 0.02, x + s * half + 0.02, y, y + t, 0, out); };
/** flat gable with a sunk field */
const gable = (q: Part, m: Mat, wall: Mat, x: number, y: number, half: number, rise: number, out: number): void => { q.box(m, x - half, x + half, y, y + 0.14, 0, out, true); q.prism(m, [[x - half, y + 0.14], [x + half, y + 0.14], [x, y + 0.14 + rise]], 0, out - 0.02); q.prism(wall, [[x - half * 0.76, y + 0.2], [x + half * 0.76, y + 0.2], [x, y + 0.08 + rise * 0.86]], 0, out); };

// ---------------------------------------------------------------- no. 1 to 3 (Johannesgasse 20): cream-grey, a tower at the corner with twin arches, three balconies over a porch

const FLAX: Mat = '#cfc8b8', FLAX2: Mat = '#d6cfc0', STONE1: Mat = '#c6bfb0', J1 = [1.5, 3.9, 6.35, 8.6, 10.85, 13.3, 15.7], R1 = even(1.55, 17.85, 7), IRON1: Mat = 'metal#4a4d4f';
/** what every side has: bow-shaped hoods over fluted pilasters on the first floor, balusters below, tendrils under the cornice; `mid`: axes with balconies */
const side1 = (q: Part, L: number, xs: number[], mid: number[]): void => {
  const S = FLAX2; for (const [i, x] of xs.entries()) { const m = mid.includes(i);
    if (!m) { q.balustrade(S, x - 0.62, x + 0.62, 6.12, 0.68, 0.1, 0.25, 0.2); q.box(S, x - 1.12, x + 1.12, 6.8, 6.94, 0, 0.24, true); for (const s of [-1, 1]) { q.box(S, x + s * 0.92 - 0.2, x + s * 0.92 + 0.2, 6.0, 6.8, 0, 0.2, true); pil(q, S, x + s * 0.88, 0.28, 6.94, 9.75, 0.12, { flutes: true, leafy: true }); } q.box(S, x - 1.08, x + 1.08, 9.75, 10.05, 0, 0.2, true); shell(q, S, x, 10.05, 1.2, 0.5, 0.42); q.detail(0.1, () => stucco(q, S, x, 10.25, 0.5));
      for (const s of [-1, 1]) { bracket(q, S, x + s * 0.76, 14.6, 15.15, 0, 0.26, 0.18); q.box(S, x + s * 0.8 - 0.13, x + s * 0.8 + 0.13, 11.2, 11.75, 0, 0.12); } swagged(q, S, x, 0.9, 15.05, 0.2, 0.05); }
    if (!m) { for (const s of [-1, 1]) bracket(q, S, x + s * 0.76, 18.85, 19.3, 0, 0.22, 0.17); q.arc(S, x, 19.0, 0.06, 0.16, 0, 0.08, 0, Math.PI * 2, 10); } q.box(S, x - 0.62, x + 0.62, 22.4, 22.5, 0, 0.14, true); shell(q, S, x, 22.4, 0.74, 0.16, 0.18, 0.09); }
  scrolls(q, S, 0.2, L - 0.2, 23.05, 0.34); q.box(S, 0, L, 22.78, 22.86, 0, 0.07); q.box(S, 0, L, 23.28, 23.38, 0, 0.1); eaves(q, L, 25.12, 0.7, 0.5, -0.9, 'metal#7c817d');
};
/** three arched windows with half columns between them on two floors, a stone balcony before each */
const loge1 = (q: Part, xs: number[], porch: boolean): void => {
  const S = FLAX2, [a, , b] = xs, l = a - 1.05, r = b + 1.05, c = xs[1]; for (const [lo, hi] of [[6.94, 10.0], [11.9, 14.95], ...(porch ? [[16.35, 19.0]] : [])] as Array<[number, number]>) for (const x of [l + 0.12, (a + c) / 2, (c + b) / 2, r - 0.12]) pil(q, S, x, 0.32, lo, hi, 0.14, { flutes: true, leafy: true });
  for (const [y, h] of [[10.0, 0.3], [14.95, 0.25], ...(porch ? [[19.0, 0.3]] : [])] as Array<[number, number]>) q.box(S, l - 0.1, r + 0.1, y, y + h, 0, 0.24, true);
  for (const y of [11.55, ...(porch ? [16.1] : [])]) terrace(q, S, l, r, y, 1.05, [l + 0.3, (a + c) / 2, (c + b) / 2, r - 0.3], { drop: 0.7, w: 0.34, h: 0.78 }); if (porch) gable(q, S, FLAX, c, 19.3, (r - l) / 2 + 0.25, 0.85, 0.45); else q.box(S, l - 0.1, r + 0.1, 15.2, 15.35, 0, 0.4, true);
};
const arched1 = (xs: number[]): object => ({ bays: Object.fromEntries(xs.map((i) => [i, { arch: true, head: 'none', frame: 0.08, w: 1.15 }])) });
const rows1 = plainRow([[5.75, 11.0, 6.94, 9.6], [11.0, 15.9, 11.95, 14.45], [15.9, 20.35, 16.45, 18.7], [20.35, 25.1, 20.85, 22.25]], { w: 1.2, frame: 0.12, sash: [2, 2], sill: false, face: 'joints', course: 0.46, len: 1.5, deep: 0.018 }, [{ frame: 0.06 }, { head: 'gable', frieze: 0.62, rise: 0.36, out: 0.36, sill: true }, { head: 'slab', frieze: 0.5, out: 0.32, sill: true }, { w: 1.1 }]);
const look1 = { photos: ['commons:Schubertring1.jpg'], foot: 5.75, wall: FLAX, trim: FLAX2, rough: FLAX, base: STONE1, sashes: WHITE, ground: { course: 0.62, len: 60, deep: 0.03, from: 0.7, to: 5.2, foot: [0.7, 0.07, '#a8a090'] as [number, number, Mat] } } satisfies Partial<House>;
/** arch with flat wedges over it */
const plain1 = (q: Part, x: number, w: number, hi: number): void => { archway(q, STONE1, x, w, hi, { rim: 0.16, d: 0.06, key: 0 }); for (const s of [-1, 1]) q.prism(STONE1, s < 0 ? [[x - 0.2, hi + 0.18], [x - 0.12, hi + 0.18], [x - 0.3, hi + 0.75], [x - 0.5, hi + 0.75]].reverse() as [number, number][] : [[x + 0.12, hi + 0.18], [x + 0.2, hi + 0.18], [x + 0.5, hi + 0.75], [x + 0.3, hi + 0.75]].reverse() as [number, number][], 0, 0.05); };
export const Sch1 = house({
  ...look1, key: 'rs1', house: 'context-419', top: 25.1, rows: rows1,
  sides: [
    { edges: [13, 14], L: 17.21, x: J1, rows: { 1: arched1([2, 3, 4]), 2: arched1([2, 3, 4]), 3: arched1([2, 3, 4]) }, holes: [...arches([1.6, 4.0, 13.3, 15.7], 1.65, 4.3, { kind: 'generic', m: IRON1, lo: 0.6 }), { x: 8.6, w: 2.2, lo: -1, hi: 4.4, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, deep: 0.5 }], draw: (q: Part, L: number) => { side1(q, L, J1, [2, 3, 4]); loge1(q, J1.slice(2, 5), true); const S = STONE1; for (const x of [1.6, 4.0, 13.3, 15.7]) plain1(q, x, 1.65, 4.3); archway(q, S, 8.6, 2.2, 4.4, { rim: 0.24, d: 0.1, key: 0.3 }); portico(q, S, 8.6, { at: [-2.95, -2.25, 2.25, 2.95], y1: 5.0, top: 6.05, out: 1.5, r: 0.26, half: 3.35, order: { flutes: true, block: 1.0 }, rail: 0.85 }); } },
    { edges: [2], L: 19.38, x: R1, holes: arches(R1, 1.65, 4.3, { kind: 'generic', m: IRON1, lo: 0.6 }).map((h, i) => (i === 3 ? { ...h, as: 'glazed' as const, lo: -1 } : h)), rows: { 1: { bays: { 2: { w: 1.1 }, 3: { w: 1.1 }, 4: { w: 1.1 } } } }, draw: (q: Part, L: number) => { side1(q, L, R1, []); for (const x of R1) plain1(q, x, 1.65, 4.3); const [a, b] = [R1[2] - 1.35, R1[4] + 1.35]; terrace(q, FLAX2, a, b, 6.0, 1.15, [a + 0.35, b - 0.35], { drop: 1.1, w: 0.5, h: 0.92, posts: [] }); terrace(q, FLAX2, a, b, 11.45, 0.95, [a + 0.35, R1[2] + 1.36, R1[3] + 1.36, b - 0.35], { drop: 0.6, w: 0.32, h: 0.75 }); } },
    { edges: [9], L: 10.05, x: [1.7, 4.0, 6.3, 8.5], holes: [1.7, 4.0, 6.3, 8.5].map((x) => ({ x, w: 1.2, lo: 1.3, hi: 3.8, as: 'sash' as const, m: WHITE, ring: 0.12 })), draw: () => {} },
  ].slice(0, 2) as Side[],
  members: [{ is: 'cornice', y: [5.75, 6.02], d: 0.3, under: 'none' }, { is: 'cornice', y: [20.1, 20.4], d: 0.24, under: 'none' }, { is: 'cornice', y: [23.4, 25.12], d: 0.95, under: 'corbels', step: 0.72 }],
});
const T1 = [2.72, 5.22], tower1 = (e: number, L: number): Side => ({
  edges: [e], L, x: T1, holes: arches([2.45, 5.5], 2.0, 4.45, { kind: 'generic', m: IRON1, lo: 0.6 }), rows: { 5: { at: [2.2, 3.97, 5.74].map((v) => v / L) } }, draw: (q, l) => {
    const S = FLAX2; for (const x of [2.45, 5.5]) plain1(q, x, 2.0, 4.45); for (const [k, s] of [[0, 1], [l, -1]] as const) quoin(q, S, k, 7.0, 25.0, s, { w: 0.95, h: 0.5, d: 0.08 });
    for (const [lo, y] of [[7.1, 10.35], [12.05, 15.2], [16.8, 19.45]] as Array<[number, number]>) { const at = [1.35, 3.97, 6.6]; q.box(S, 0.95, 7.0, lo - 1.12, lo - 0.98, 0, 0.42, true); for (const x of at) { q.box(S, x - 0.24, x + 0.24, lo - 0.98, lo - 0.14, 0, 0.36, true); pil(q, S, x, 0.36, lo, y, 0.2, { flutes: true, leafy: true }); } for (const x of T1) { q.balustrade(S, x - 0.95, x + 0.95, lo - 0.98, 0.8, 0.18, 0.25, 0.22); } q.box(S, 0.95, 7.0, lo - 0.16, lo, 0, 0.4, true); q.box(S, 1.05, 6.9, y, y + 0.42, 0, 0.26, true); q.box(S, 0.92, 7.03, y + 0.42, y + 0.6, 0, 0.46, true); for (const x of T1) for (const s of [-1, 1]) pil(q, S, x + s * 0.72, 0.18, lo, y - 1.05, 0.08, { base: false }); }
    gable(q, S, FLAX, 3.97, 20.0, 3.15, 0.95, 0.52); q.detail(0.1, () => stucco(q, S, 3.97, 20.45, 0.9)); for (const x of T1) { q.box(S, x - 0.75, x + 0.75, 22.95, 23.08, 0, 0.18, true); } scrolls(q, S, 1.1, l - 1.1, 23.6, 0.36);
    for (const x of [0.45, 1.35, 3.08, 4.86, 6.6, l - 0.45]) pil(q, S, x, 0.46, 26.6, 29.9, 0.1, {}); q.box(S, 0, l, 26.05, 26.6, 0, 0.12, true); eaves(q, l, 31.22, 0.6, 0.35, -0.6, 'metal#7c817d');
  } });
export const Sch1t = house({
  ...look1, key: 'rs1t', house: 'context-399', top: 31.2, sides: [tower1(3, 7.91), tower1(0, 7.97)],
  rows: plainRow([[5.75, 11.5, 7.1, 9.95], [11.5, 16.4, 12.05, 14.8], [16.4, 21.2, 16.8, 19.1], [21.2, 26.0, 21.5, 22.85], [26.0, 31.2, 26.95, 29.0]], { w: 1.2, frame: 0.08, sash: [2, 2], sill: false, face: 'joints', course: 0.5, len: 1.5, deep: 0.018, arch: true }, [{}, {}, {}, { arch: false, w: 1.05, frame: 0.14 }, { w: 1.05, frame: 0.14, face: 'plain' }]),
  members: [{ is: 'cornice', y: [5.75, 6.05], d: 0.34, under: 'none' }, { is: 'cornice', y: [23.95, 26.02], d: 1.0, under: 'corbels', step: 0.68 }, { is: 'cornice', y: [30.1, 31.22], d: 0.75, under: 'teeth' }],
});

// ---------------------------------------------------------------- no. 3 (Fichtegasse 9): light grey, a plain corner, long consoles with leaves on the first floor, gables on the second

const FROST: Mat = '#cbc8c1', FROST2: Mat = '#d2cfc8', S3 = even(2.1, 24.6, 9), F3 = even(2.1, 22.8, 8), SASH3: Mat = 'sash#4c3f3a';
const side3 = (q: Part, L: number, xs: number[], skip: number[]): void => {
  const S = FROST2; for (const [i, x] of xs.entries()) {
    if (!skip.includes(i)) { q.balustrade(S, x - 0.55, x + 0.55, 5.78, 0.62, 0.06, 0.24, 0.2); field(q, S, x - 0.72, x + 0.72, 5.66, 6.5, 0.06, 0.1); } q.box(S, x - 1.05, x + 1.05, 6.5, 6.64, 0, 0.22, true);
    for (const s of [-1, 1]) { bracket(q, S, x + s * 0.84, 9.35, 10.35, 0, 0.36, 0.22); q.detail(0.1, () => { for (let k = 0; k < 4; k++) q.ball(S, [x + s * 0.84, 9.25 - k * 0.2, 0.05], [0.09 - k * 0.015, 0.1, 0.05], 5); }); bracket(q, S, x + s * 0.78, 14.5, 15.1, 0, 0.26, 0.18); bracket(q, S, x + s * 0.76, 11.35, 11.75, 0, 0.18, 0.18); bracket(q, S, x + s * 0.7, 16.3, 16.65, 0, 0.16, 0.17); bracket(q, S, x + s * 0.72, 20.1, 20.45, 0, 0.16, 0.16); } stucco(q, S, x, 9.95, 1.0); q.box(S, x - 1.02, x + 1.02, 10.35, 10.5, 0, 0.42, true); q.box(S, x - 1.12, x + 1.12, 10.5, 10.66, 0, 0.54, true); stucco(q, S, x, 14.85, 0.8);
  }
  q.box(S, 0, L, 23.35, 23.45, 0, 0.08); blocks(q, S, 0, L, 23.6, 23.75, 0.14, 0.24, 0.13); eaves(q, L, 25.52, 0.7, 0.5, -0.9, 'metal#7b8082');
};
export const Sch3 = house({
  key: 'rs3', house: 'context-421', photos: ['commons:Schubertring3.jpg'],
  top: 25.5, foot: 5.35, wall: FROST, trim: FROST2, rough: FROST, base: FROST, sashes: SASH3, ground: { course: 0.56, len: 1.7, deep: 0.02, from: 0.6, to: 4.9, foot: [0.6, 0.06, '#a5a19a'] },
  sides: [
    { edges: [0], L: 26.72, x: S3, holes: [...arches(S3.filter((_, i) => i !== 4), 1.85, 4.0, { kind: 'generic', m: IRON1, lo: 0.6 }), { x: S3[4], w: 2.1, lo: -1, hi: 4.2, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, deep: 0.45 }], draw: (q, L) => { side3(q, L, S3, [3, 4, 5]); for (const [i, x] of S3.entries()) archway(q, FROST2, x, i === 4 ? 2.1 : 1.85, i === 4 ? 4.2 : 4.0, { rim: 0.18, d: 0.07, key: 0 }); const [a, b] = [S3[3] - 1.4, S3[5] + 1.4]; terrace(q, FROST2, a, b, 5.62, 1.15, [a + 0.35, S3[4] - 1.45, S3[4] + 1.45, b - 0.35], { drop: 1.05, w: 0.44, h: 0.92, posts: [] }); q.figure(FROST2, S3[4] - 0.45, 6.5, 1.25, 0.95, { seated: true }); q.figure(FROST2, S3[4] + 0.45, 6.5, 1.25, 0.95, { seated: true }); } },
    { edges: [1], L: 24.88, x: F3, holes: [...arches(F3.filter((_, i) => i !== 4), 1.85, 4.0, { kind: 'generic', m: IRON1, lo: 0.6 }), { x: F3[4], w: 2.0, lo: -1, hi: 4.1, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, deep: 0.45 }], draw: (q, L) => { side3(q, L, F3, []); for (const [i, x] of F3.entries()) archway(q, FROST2, x, i === 4 ? 2.0 : 1.85, i === 4 ? 4.1 : 4.0, { rim: 0.18, d: 0.07, key: 0 }); } },
  ],
  rows: plainRow([[5.35, 11.1, 6.64, 9.3], [11.1, 16.05, 11.85, 14.35], [16.05, 20.0, 16.75, 18.65], [20.0, 25.5, 20.6, 22.15]], { w: 1.2, frame: 0.16, sash: [2, 2], sill: false }, [{}, { head: 'gable', frieze: 0.62, rise: 0.4, out: 0.36, sill: true }, { head: 'slab', frieze: 0.34, out: 0.32, sill: true }, { sill: true, head: 'key', w: 1.1 }]),
  members: [{ is: 'cornice', y: [5.35, 5.62], d: 0.28, under: 'none' }, { is: 'belt', y: [11.05, 11.2], d: 0.12 }, { is: 'cornice', y: [23.8, 25.52], d: 0.9, under: 'corbels', step: 0.55 }],
});

// ---------------------------------------------------------------- no. 5 (Fichtegasse 10), Ritz-Carlton: cream, ropes round the windows, shells over them, a belt of discs, lions on the gutter

const CREAM5: Mat = '#d3ccba', CREAM5b: Mat = '#dad3c3', X5 = even(1.35, 30.65, 11), G5 = even(1.65, 23.35, 8), SASH5: Mat = 'sash#4a382f';
const rope5 = (q: Part, x: number, y0: number, y1: number): void => q.detail(0.08, () => { q.box(CREAM5b, x - 0.09, x + 0.09, y0, y1, 0, 0.05); const n = Math.round((y1 - y0) / 0.2); for (let k = 0; k < n; k++) q.ball(CREAM5b, [x, y0 + ((k + 0.5) * (y1 - y0)) / n, 0.06], [0.08, 0.07, 0.05], 5); });
const side5 = (q: Part, L: number, xs: number[]): void => {
  const S = CREAM5b; for (const x of xs) {
    for (const s of [-1, 1]) { rope5(q, x + s * 0.78, 7.2, 10.1); bracket(q, S, x + s * 0.82, 10.15, 10.95, 0, 0.32, 0.24); rope5(q, x + s * 0.74, 13.55, 15.75); bracket(q, S, x + s * 0.76, 15.8, 16.5, 0, 0.26, 0.2); } q.arc(S, x, 10.45, 0, 0.3, 0, 0.14, 0, Math.PI, 9); stucco(q, S, x, 10.5, 0.9); q.box(S, x - 0.98, x + 0.98, 10.95, 11.35, 0, 0.16); scrolls(q, S, x - 0.9, x + 0.9, 11.15, 0.26, 0.16); gable(q, S, CREAM5, x, 11.35, 1.22, 0.55, 0.48); cartoucheLike(q, x, 16.15); q.box(S, x - 0.95, x + 0.95, 16.5, 16.68, 0, 0.34, true); shell(q, S, x, 16.68, 1.06, 0.3, 0.42, 0.13); q.prism(S, [[x - 1.0, 16.7], [x + 1.0, 16.7], [x + 0.6, 16.92], [x - 0.6, 16.92]], 0, 0.2);
    mask(q, S, x, 20.35, 0.1, 0.42); q.box(S, x - 0.75, x + 0.75, 20.05, 20.2, 0, 0.16, true); q.box(S, x - 0.8, x + 0.8, 6.35, 6.95, 0, 0.05);
  }
  q.detail(0.08, () => { const n = Math.round(L / 0.42); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * L) / n; q.arc(S, x, 13.02, 0.06, 0.16, 0.02, 0.07, 0, Math.PI * 2, 9); } }); q.box(S, 0, L, 12.8, 13.24, 0, 0.025);
  scrolls(q, S, 0.2, L - 0.2, 21.55, 0.34); q.box(S, 0, L, 21.85, 21.95, 0, 0.08); blocks(q, S, 0, L, 22.02, 22.16, 0.13, 0.2, 0.11); q.detail(0.1, () => { for (let k = 0; k < Math.round(L / 1.55); k++) mask(q, S, (k + 0.5) * 1.55, 24.5, 1.02, 0.24); }); eaves(q, L, 24.62, 0.8, 0.45, -0.8, 'metal#7b8082');
};
/** oval field with leaves over a window */
function cartoucheLike(q: Part, x: number, y: number): void { q.detail(0.1, () => { q.arc(CREAM5b, x, y, 0.12, 0.22, 0, 0.1, 0, Math.PI * 2, 12); }); stucco(q, CREAM5b, x, y, 0.75); }
export const Sch5 = house({
  key: 'rs5', house: 'context-458', photos: ['commons:Schubertring5.jpg'], shopNames: { 1: [[21.9, 'MAMA UND DER BULLE', 'restaurant']] },
  top: 24.6, foot: 6.1, wall: CREAM5, trim: CREAM5b, rough: CREAM5, base: CREAM5, sashes: SASH5, ground: { course: 0.62, len: 1.8, deep: 0.02, from: 0.7, to: 5.2, foot: [0.7, 0.07, '#aaa393'] },
  sides: [
    { edges: [6, 7, 8], L: 25.0, x: G5, holes: [...G5.filter((_, i) => i !== 2).map((x) => ({ x, w: 1.25, lo: 1.2, hi: 4.6, as: 'sash' as const, m: SASH5, ring: 0.16, cols: 2, rows: 1 })), { x: 7.85, w: 2.0, lo: -1, hi: 4.6, arch: true, as: 'door' as const, m: OAK, light: 'glass' as const, ring: 0.24, deep: 0.4 }], draw: (q, L) => side5(q, L, G5) },
    { edges: [0, 1], L: 32.02, x: X5, bays: [{ x: 21.9, w: 3.6, hi: 3.6, lo: 0.4, kind: 'restaurant', n: 3, doors: [1], m: DARK }], holes: [...X5.filter((_, i) => i !== 5 && i !== 7).map((x) => ({ x, w: 1.25, lo: x > 9 && x < 19.5 ? 0.6 : 1.2, hi: 4.6, as: 'sash' as const, m: SASH5, ring: 0.16, cols: 2, rows: 1 })), { x: X5[5], w: 2.0, lo: -1, hi: 4.6, as: 'glazed' as const, kind: 'hotel' as const, m: DARK, ring: 0.2 }],
      draw: (q, L) => { side5(q, L, X5); const a = X5[3] + 1.25, b = X5[7] - 1.25; terrace(q, CREAM5b, a, b, 6.4, 1.2, [a + 0.35, a + 3.05, b - 3.05, b - 0.35], { drop: 1.15, w: 0.5, h: 0.85 }); q.quad('cloth#a39a63', [a - 0.5, 3.75, 1.9], [b - 0.7, 3.75, 1.9], [b - 0.7, 4.1, 0.15], [a - 0.5, 4.1, 0.15]); q.quad('cloth#7f784e', [b - 0.7, 3.72, 1.9], [a - 0.5, 3.72, 1.9], [a - 0.5, 4.07, 0.15], [b - 0.7, 4.07, 0.15]); q.box('cloth#a39a63', a - 0.5, b - 0.7, 3.42, 3.77, 1.88, 1.91, true); quoin(q, CREAM5b, L, 6.4, 21.2, -1, { w: 0.8, h: 0.5, d: 0.07 }); } },
  ],
  rows: plainRow([[6.1, 12.6, 7.15, 10.0], [12.6, 17.75, 13.5, 15.7], [17.75, 24.6, 18.25, 19.85]], { w: 1.12, frame: 0.1, sash: [2, 2], sill: false, face: 'joints', course: 0.5, len: 1.55, deep: 0.018 }, [{}, {}, { frame: 0.2, w: 1.05 }]),
  members: [{ is: 'cornice', y: [5.65, 6.35], d: 0.36, under: 'teeth' }, { is: 'belt', y: [12.62, 12.78], d: 0.1 }, { is: 'belt', y: [13.26, 13.42], d: 0.16 }, { is: 'cornice', y: [17.7, 18.0], d: 0.2, under: 'none' }, { is: 'cornice', y: [22.2, 24.62], d: 1.0, under: 'corbels', step: 0.66 }],
});

// ---------------------------------------------------------------- no. 7, Ritz-Carlton: apricot, bow-shaped hoods in two rows, a porch of consoles with columns over it, an oriel at the corner of Christinengasse

const APRI: Mat = '#d5c9ac', APRI2: Mat = '#dcd1b6', GREY7: Mat = '#bdb8ac', X7 = [1.5, 3.8, 6.75, 9.45, 12.15, 14.85, 17.55, 20.25, 22.95, 26.0, 28.3], C7 = even(1.6, 21.1, 8);
const side7 = (q: Part, L: number, xs: number[], at: (x: number) => number): void => {
  for (const x of xs) { const e = new PartOf(q, at(x)), p = e.q, S = APRI2; for (const s of [-1, 1]) { pil(p, S, x + s * 0.84, 0.3, 6.95, 9.75, 0.07, {}); bracket(p, S, x + s * 0.8, 13.5, 14.15, 0, 0.3, 0.2); bracket(p, S, x + s * 0.76, 17.15, 17.7, 0, 0.26, 0.18); q.detail(0.1, () => { for (let k = 0; k < 3; k++) { p.ball(S, [x + s * 0.8, 13.4 - k * 0.17, 0.05], [0.08 - k * 0.015, 0.09, 0.05], 5); p.ball(S, [x + s * 0.76, 17.05 - k * 0.15, 0.05], [0.07 - k * 0.015, 0.08, 0.05], 5); } }); }
    p.balustrade(S, x - 0.6, x + 0.6, 10.85, 0.5, 0.06, 0.24, 0.2); p.box(S, x - 0.98, x + 0.98, 14.15, 14.3, 0, 0.4, true); shell(p, S, x, 14.3, 1.15, 0.3, 0.52, 0.14); p.prism(S, [[x - 1.05, 14.3], [x + 1.05, 14.3], [x + 0.7, 14.5], [x - 0.7, 14.5]], 0, 0.3); p.box(S, x - 0.92, x + 0.92, 17.7, 17.82, 0, 0.34, true); shell(p, S, x, 17.82, 1.05, 0.26, 0.46, 0.13); scrolls(p, S, x - 0.65, x + 0.65, 13.85, 0.22); mask(p, S, x, 20.95, 0.1, 0.36); p.box(S, x - 0.78, x + 0.78, 21.15, 21.28, 0, 0.2, true); e.done(); }
  const S = APRI2; q.detail(0.1, () => { for (let k = 0; k < Math.round(L / 1.45); k++) swagged(q, S, (k + 0.5) * (L / Math.round(L / 1.45)), 0.85, 22.0, 0.18, 0.3); }); eaves(q, L, 24.62, 0.8, 0.45, -0.8, 'metal#7b8082');
};
export const Sch7 = house({
  key: 'rs7', house: 'context-452', photos: ['commons:Schubertring7.jpg', 'commons:Christinengasse 02.JPG'],
  top: 24.6, foot: 5.75, wall: APRI, trim: APRI2, rough: APRI, base: APRI, sashes: SASH5, ground: { course: 0.5, len: 60, deep: 0.03, from: 0.7, to: 4.9, foot: [0.7, 0.07, '#b1a68f'] },
  sides: [
    { edges: [0, 1, 2, 3, 4, 5, 6, 7], L: 29.66, x: X7, fore: [[0, 5.2, 0.25], [24.5, 29.66, 0.7]], names: [[10.2, 'DSTRIKT STEAKHOUSE', 'restaurant']],
      holes: [...arches([2.6], 2.4, 4.3, { kind: 'restaurant', m: DARK, lo: 0.5 }), ...arches([7.3], 2.3, 4.3, { kind: 'restaurant', m: DARK, lo: 0.4 }), { x: 14.85, w: 2.5, lo: -1, hi: 4.45, arch: true, as: 'way', m: DARK, ring: 0, deep: 1.0 }, ...[11.9, 17.8].map((x) => ({ x, w: 1.3, lo: 0.4, hi: 3.0, as: 'shop' as const, kind: 'hotel' as const, m: DARK, ring: 0.1 })), ...arches([22.4], 2.3, 4.3, { kind: 'restaurant', m: DARK, lo: 0.4 }), ...arches([27.1], 2.6, 4.3, { kind: 'restaurant', m: DARK, lo: 0.4 })],
      rows: { 1: { bays: { 4: { w: 1.25 }, 6: { w: 1.25 } } } },
      draw: (q, L) => {
        side7(q, L, X7, (x) => (x < 5.2 ? 0.25 : x > 24.5 ? 0.7 : 0)); const S = APRI2; for (const [x, w] of [[7.3, 2.3], [22.4, 2.3]]) archway(q, S, x, w, 4.3, { rim: 0.24, d: 0.09, key: 0.32 }); archway(q, S, 14.85, 2.5, 4.45, { rim: 0.28, d: 0.12, key: 0.36 });
        for (const x of [10.95, 13.05, 16.65, 18.75]) { pil(q, S, x, 0.5, -0.6, 3.2, 0.2); bracket(q, S, x, 4.35, 5.95, 0, 1.25, 0.56); q.lathe(S, [[0.02, 3.05], [0.2, 3.2], [0.28, 3.4], [0.3, 3.55], [0, 3.6]], x, 0.12, 9); }
        steps(q, S, 10.4, 19.3, 5.95, [[0.16, 1.5], [0.18, 1.66]]); railing(q, GREY7, 10.55, 19.15, 6.29, 1.6, 0.88); for (const x of [13.05, 16.65]) q.box(GREY7, x - 0.17, x + 0.17, 6.29, 7.24, 1.3, 1.64, true);
        for (const x of [10.95, 13.05, 16.65, 18.75]) { col(q, S, x, 0.62, 6.29, 10.0, 0.2, { ionic: true, flutes: true, drum: 0.9 }); bracket(q, S, x, 10.0, 10.75, 0, 1.15, 0.36); } steps(q, S, 10.5, 19.2, 10.75, [[0.14, 1.3], [0.16, 1.44]]); railing(q, GREY7, 10.65, 19.05, 11.05, 1.36, 0.78); for (const x of [13.05, 16.65]) q.box(GREY7, x - 0.16, x + 0.16, 11.05, 11.9, 1.08, 1.4, true);
        q.box('cloth#a39a63', 13.3, 16.4, 3.55, 3.9, 0.3, 2.2, true); for (const s of [-1, 1]) q.limb('metal#8e8f8a', [14.85 + s * 0.9, 5.6, 0.1], [14.85 + s * 0.9, 3.9, 2.0], 0.015, 0.015, 5);
        for (const [x0, x1, d] of [[0, 5.2, 0.25], [24.5, L, 0.7]]) { const e = new PartOf(q, d); quoin(e.q, S, x0, 6.3, 21.0, 1, { w: 0.6 }); quoin(e.q, S, x1, 6.3, 21.0, -1, { w: 0.6 }); archway(e.q, S, x0 < 1 ? 2.6 : 27.1, x0 < 1 ? 2.4 : 2.6, 4.3, { rim: 0.24, d: 0.09, key: 0.32 }); e.done(); }
      } },
    { edges: [8], L: 2.8, x: [], draw: (q, L) => { const S = APRI2; oriel(q, { c: L / 2, half: 0.72, out: 0.95, slant: 0.62, y0: 6.1, y1: 18.3, floors: [[7.0, 9.6], [11.7, 13.7], [15.4, 17.1]], wall: APRI, trim: S, sash: SASH5, w: 1.0, side: 0.44 }); bracket(q, S, L / 2, 4.2, 5.9, 0, 0.85, 0.7); q.pane({ x: L / 2, w: 1.05, lo: 19.0, hi: 20.5 }, 0.02, SASH5, 2, 2, 0.07); trellis(q, 0.45, L - 0.45, 18.6, 0.8, 0.9); quoin(q, S, 0, 0.7, 5.4, 1, { w: 0.7 }); quoin(q, S, L, 0.7, 5.4, -1, { w: 0.7 }); eaves(q, L, 24.62, 0.8, 0.45, -0.8, 'metal#7b8082'); } },
    { edges: [9, 10], L: 22.73, x: C7, holes: C7.map((x, i) => (i === 4 ? { x, w: 1.9, lo: -1, hi: 4.2, arch: true, as: 'door' as const, m: OAK, light: 'glass' as const, ring: 0.2, deep: 0.4 } : { x, w: 1.5, lo: 0.9, hi: 4.1, arch: true, as: 'sash' as const, m: SASH5, ring: 0.16 })), draw: (q, L) => side7(q, L, C7, () => 0) },
  ],
  rows: plainRow([[5.75, 10.7, 6.95, 9.55], [10.7, 14.9, 11.5, 13.4], [14.9, 18.5, 15.25, 17.0], [18.5, 24.6, 19.15, 20.55]], { w: 1.2, frame: 0.12, sash: [2, 2], sill: false }, [{ frame: 0.08 }, { sill: true }, { sill: true, w: 1.1 }, { w: 1.05, sill: true }]),
  members: [{ is: 'cornice', y: [5.45, 6.05], d: 0.34, under: 'blocks' }, { is: 'cornice', y: [10.2, 10.75], d: 0.28, under: 'teeth' }, { is: 'belt', y: [18.45, 18.62], d: 0.14 }, { is: 'cornice', y: [21.55, 24.62], d: 1.02, under: 'corbels', step: 0.72 }],
});

// ---------------------------------------------------------------- no. 9 and 11, Christinenhof: two houses with one portal; women carry its balcony, boys the pillars above; ornaments of terracotta

const MILK9: Mat = '#d2cdc1', MILK9b: Mat = '#d9d4c9', TERRA: Mat = '#b59a80', SASH9: Mat = 'sash#3c3f41', STAT: Mat = '#cdc7ba';
/** what stands before the walls of both houses; pairs: middles of twin windows between pilasters, plain: single axes */
const side9 = (q: Part, L: number, plain: number[], pairs: number[], at: (x: number) => number): void => {
  const S = MILK9b;
  for (const x of plain) { const e = new PartOf(q, at(x)), p = e.q; p.box(S, x - 1.0, x + 1.0, 6.7, 6.85, 0, 0.2, true); field(p, TERRA, x - 0.6, x + 0.6, 6.2, 6.62, 0.05, 0.05); scrolls(p, TERRA, x - 0.55, x + 0.55, 6.41, 0.28);
    for (const s of [-1, 1]) { bracket(p, TERRA, x + s * 0.82, 9.65, 10.35, 0, 0.26, 0.16); p.box(S, x + s * 0.96 - 0.34, x + s * 0.96 + 0.34, 10.35, 10.52, 0, 0.42, true); bracket(p, TERRA, x + s * 0.7, 18.2, 18.55, 0, 0.2, 0.12); } shell(p, S, x, 10.4, 0.68, 0.52, 0.42, 0.16); p.prism(TERRA, [[x - 0.62, 9.75], [x + 0.62, 9.75], [x + 0.55, 10.25], [x + 0.3, 10.62], [x - 0.3, 10.62], [x - 0.55, 10.25]], 0, 0.06); mask(p, TERRA, x, 10.2, 0.08, 0.36);
    scrolls(p, TERRA, x - 0.55, x + 0.55, 11.35, 0.28); scrolls(p, TERRA, x - 0.6, x + 0.6, 14.35, 0.24); eye(p, TERRA, x + 1.2 < L ? x + 1.2 : x - 1.2, 22.05, 0.12, 0.02); scrolls(p, TERRA, x - 0.6, x + 0.6, 22.05, 0.3); e.done(); }
  for (const c of pairs) { const e = new PartOf(q, at(c)), p = e.q;
    for (const [lo, hi, h] of [[6.95, 10.35, 0.26], [11.95, 14.75, 0.24], [16.1, 18.6, 0.2], [19.55, 21.7, 0.2]] as Array<[number, number, number]>) { for (const u of [-1.95, 1.95]) { pil(p, S, c + u, 0.5, lo, hi, 0.16, { leafy: true }); p.box(TERRA, c + u - 0.26, c + u + 0.26, hi - 0.62, hi - 0.2, 0.16, 0.2); } p.box(S, c - 2.25, c + 2.25, hi, hi + h, 0, 0.26, true); }
    for (const y of [10.85, 15.35, 19.2]) for (const u of [-1.3, -0.65, 0, 0.65, 1.3]) p.box(TERRA, c + u - 0.22, c + u + 0.22, y - 0.12, y + 0.12, 0, 0.05); for (const u of [-1.05, 0, 1.05]) scrolls(p, TERRA, c + u - 0.4, c + u + 0.4, 9.95, 0.24); e.done(); }
  eaves(q, L, 24.62, 0.7, 0.4, -0.8, 'metal#7c817d'); q.detail(0.1, () => { for (let k = 0; k < Math.round(L / 0.8); k++) q.box(TERRA, (k + 0.3) * 0.8, (k + 0.7) * 0.8, 22.9, 23.1, 0, 0.05); });
};
/** half of the portal: from its middle at `c` towards `s`; both halves meet at the border of the houses */
const portal9 = (q: Part, c: number, s: 1 | -1, d: number): void => {
  const S = MILK9b, e = new PartOf(q, d), p = e.q, X = (u: number): number => c + s * u, bx = (m: Mat, u0: number, u1: number, y0: number, y1: number, z0: number, z1: number, soft = true): void => p.box(m, Math.min(X(u0), X(u1)), Math.max(X(u0), X(u1)), y0, y1, z0, z1, soft);
  // woman on her block, the pier over her head
  bx('#bcb6aa', 1.72, 2.72, -0.6, 1.05, 0, 0.92); caryatid(p, STAT, X(2.22), 1.05, 0.5, 3.15, 0, s); bx(S, 1.82, 2.62, 4.25, 4.45, 0, 0.95); bx(S, 1.95, 2.5, 4.45, 5.75, 0, 0.78); p.box('#26282a', X(2.22) - 0.16, X(2.22) + 0.16, 4.95, 5.25, 0.78, 0.82);
  bx(S, 1.75, 2.75, 5.75, 6.05, 0, 1.0); bx(S, 1.9, 2.6, 6.05, 7.0, 0.35, 1.02); bx(S, 1.8, 2.7, 7.0, 7.14, 0.3, 1.1); bracket(p, S, X(0.0), 4.75, 5.75, 0, 0.9, 0.4);
  bx(S, 2.75, 6.0, 5.75, 6.05, 0, 0.55); p.balustrade(S, Math.min(X(2.75), X(5.4)), Math.max(X(2.75), X(5.4)), 6.05, 0.92, 0.42, 0.25, 0.22); bx(S, 5.4, 5.95, 6.05, 7.1, 0, 0.62); q.detail(0.1, () => { for (let k = 0; k < 4; k++) { bx(k % 2 ? TERRA : S, 3.0 + k * 0.7, 3.4 + k * 0.7, 5.1, 5.55, 0, 0.07); } });
  // giant pilasters with a pair of boys under the capital
  for (const u of [2.22, 5.72]) { bx(S, u - 0.32, u + 0.32, 6.1, 11.6, 0, 0.24); bx(TERRA, u - 0.4, u + 0.4, 7.15, 7.45, 0, 0.32); bx(TERRA, u - 0.34, u + 0.34, 11.6, 11.75, 0, 0.32); bx(TERRA, u - 0.44, u + 0.44, 11.75, 12.0, 0, 0.46); bx(S, u - 0.36, u + 0.36, 12.0, 12.3, 0, 0.46); for (const k of [-1, 1]) p.figure(STAT, X(u) + k * 0.17, 12.3, 0.24, 1.62, { reach: [k * 0.12, 1.05, 0.1] }); bx(S, u - 0.4, u + 0.4, 14.05, 14.2, 0, 0.56); bx(S, u - 0.48, u + 0.48, 14.2, 14.4, 0, 0.66); bx(S, u - 0.34, u + 0.34, 14.4, 15.4, 0, 0.44); bx(S, u - 0.48, u + 0.48, 15.4, 15.75, 0, 0.62); bx(S, u - 0.26, u + 0.26, 15.75, 21.1, 0, 0.18); bx(TERRA, u - 0.34, u + 0.34, 21.1, 21.45, 0, 0.26); bx(S, u - 0.28, u + 0.28, 21.45, 22.6, 0, 0.26); for (const k of [-1, 1]) p.arc(S, X(u) + k * 0.24, 22.4, 0.02, 0.16, 0, 0.34, 0, Math.PI * 2, 9); }
  // over the first floor: a ledge with two women lying on it
  bx(TERRA, 0, 1.8, 10.1, 10.3, 0, 0.08); bx(S, 0, 1.95, 10.55, 10.7, 0, 0.45); bx(S, 0, 2.05, 10.7, 10.86, 0, 0.58); recliner(p, STAT, X(0.62), 10.95, 0.36, 1.75, s);
  bx(S, 0, 5.95, 14.95, 15.15, 0, 0.3); bx(TERRA, 2.8, 5.2, 15.2, 15.5, 0, 0.06); bx(S, 0, 5.95, 15.6, 15.75, 0, 0.4);
  e.done();
};
/** bows of the two balconies in the middle: the lower on the women, the upper on a bowl over a slender pillar */
const bows9 = (q: Part, c: number, d: number): void => { const S = MILK9b, e = new PartOf(q, d), p = e.q; swell(p, S, c - 1.9, c + 1.9, 6.05, 0.78, { bulge: 0.55, h: 0.95 }); swell(p, S, c - 1.75, c + 1.75, 15.75, 0.2, { bulge: 0.95, h: 0.85, rail: 'cut' }); p.lathe(S, [[0.1, 11.4], [0.15, 11.6], [0.12, 13.6], [0.2, 13.75], [0.28, 14.0], [0.75, 14.5], [0.8, 14.75], [0, 14.8]], c, 0.08, 14); e.done(); };
const rows9 = plainRow([[5.75, 11.0, 6.95, 9.55], [11.0, 15.4, 11.95, 14.1], [15.4, 19.1, 16.15, 18.05], [19.1, 24.6, 19.75, 21.3]], { w: 1.2, frame: 0.14, sash: [2, 2], sill: false, face: 'joints', course: 0.42, len: 60, deep: 0.018 }, [{}, { head: 'gable', frieze: 0.42, rise: 0.36, out: 0.34, sill: true }, { head: 'slab', frieze: 0.42, out: 0.32, sill: true }, { sill: true, w: 1.1 }]);
/** windows of the pavilions and the portal have no hoods of their own */
const bare9 = (ks: number[]): Side['rows'] => Object.fromEntries([1, 2, 3, 4].map((r) => [r, { bays: Object.fromEntries(ks.map((k) => [k, { head: 'none' as const, w: 1.12 }])) }]));
const look9 = { photos: ['commons:Schubertring9.jpg', 'commons:Schubertring 9 gesamt.jpg', 'commons:Christinenhof (22603) IMG 6978.jpg', 'commons:Christinengasse 01.JPG', 'commons:Christinenhof, Schubertring 01.jpg'], top: 24.6, foot: 5.75, wall: MILK9, trim: MILK9b, rough: MILK9, base: MILK9, sashes: SASH9, ground: { course: 0.52, len: 60, deep: 0.03, from: 0.8, to: 5.0, foot: [0.8, 0.07, '#b2aca0'] as [number, number, Mat] }, rows: rows9, members: [{ is: 'cornice', y: [5.6, 6.0], d: 0.36, under: 'none' }, { is: 'cornice', y: [10.95, 11.15], d: 0.16, under: 'none' }, { is: 'cornice', y: [15.4, 15.65], d: 0.22, under: 'none' }, { is: 'belt', y: [22.6, 22.75], d: 0.12 }, { is: 'cornice', y: [23.15, 24.62], d: 0.92, under: 'corbels', step: 0.8 }] as House['members'] } satisfies Partial<House>;
const shop9 = (x: number, w: number, kind: 'food' | 'bank' | 'generic' | 'hotel' | 'bar' = 'generic', doors: number[] = []) => ({ x, w, hi: 4.0, lo: 0.3, kind, n: Math.max(1, Math.round(w / 1.2)), doors, m: DARK });
export const Sch9 = house({
  ...look9, key: 'rs9', house: 'context-456',
  sides: [
    { edges: [13, 14, 15, 16, 17, 18], L: 25.3, x: [2.2, 4.0, 7.9, 10.6, 13.3, 16.0, 20.5, 22.4], fore: [[6.16, 17.5, -0.42]], rows: bare9([0, 1, 6, 7]), bays: [shop9(8.4, 2.4), shop9(15.2, 2.6)], holes: [...[2.2, 4.0].map((x) => ({ x, w: 1.1, lo: 0.9, hi: 4.0, as: 'sash' as const, m: SASH9, ring: 0.12 })), { x: 11.9, w: 1.9, lo: -1, hi: 4.3, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.24, deep: 0.4 }, { x: 21.5, w: 2.6, lo: 0.4, hi: 4.1, as: 'shop', kind: 'generic', m: DARK, ring: 0.16 }],
      draw: (q, L) => { side9(q, L, [7.9, 10.6, 13.3, 16.0], [3.1, 21.45], (x) => (x > 6.16 && x < 17.5 ? -0.42 : 0)); for (const [x, s] of [[0, 1], [6.16, -1], [17.5, 1], [L, -1]] as const) quoin(q, MILK9b, x, 6.1, 22.5, s, { w: 0.5, h: 0.5, d: 0.05 }); } },
    { edges: [0, 1, 2, 3, 4, 5, 6, 7, 8], L: 24.05, x: [2.45, 4.35, 9.05, 11.65, 14.25, 16.85, 20.0, 23.2], fore: [[0, 6.82, 0.2], [18.17, 24.05, 0.6, 1.5]], rows: bare9([0, 1, 6, 7]), names: [[17.1, 'ANKER', 'food']], bays: [shop9(9.4, 2.6), shop9(12.6, 2.4), shop9(16.2, 3.0, 'food', [1])], holes: [{ x: 3.4, w: 2.8, lo: 0.4, hi: 4.1, as: 'shop', kind: 'generic', m: DARK, ring: 0.18 }, { x: 19.8, w: 1.9, lo: 0.4, hi: 3.9, as: 'shop', kind: 'generic', m: DARK, ring: 0.16 }],
      draw: (q, L) => {
        side9(q, L, [9.05, 11.65, 14.25, 16.85], [3.4], (x) => (x < 6.8 ? 0.2 : 0)); portal9(q, L, -1, 0.6); bows9(q, L, 0.6); const e = new PartOf(q, 0.6), S = MILK9b, G: Mat = 'sash#4a4f50';
        // the arched door of both houses, 3 m wide
        e.q.on([L - 1.5, 0], [L + 1.5, 0], (p) => { p.wall(MILK9, 0, 3, -1, 5.75, [{ x: 1.5, w: 2.98, lo: -1, hi: 4.55, arch: true }], 0, 0.34); p.pane({ x: 1.5, w: 3.0, lo: 3.05, hi: 4.55, arch: true }, -0.35, G, 3, 0, 0.08, '#3b4448'); for (const s of [-1, 1]) { p.box(G, 1.5 + s * 0.74 - 0.72, 1.5 + s * 0.74 + 0.72, -0.6, 3.0, -0.5, -0.36, true); field(p, G, Math.min(1.5 + s * 0.14, 1.5 + s * 1.34), Math.max(1.5 + s * 0.14, 1.5 + s * 1.34), 0.3, 1.3, -0.3); field(p, G, Math.min(1.5 + s * 0.14, 1.5 + s * 1.34), Math.max(1.5 + s * 0.14, 1.5 + s * 1.34), 1.45, 2.85, -0.3); } archway(p, S, 1.5, 3.0, 4.55, { rim: 0.3, d: 0.14, key: 0.2 }); q.detail(0.06, () => { for (let k = 0; k < 13; k++) { const a = (k / 12) * Math.PI; p.box(S, 1.5 + Math.cos(a) * 1.63 - 0.05, 1.5 + Math.cos(a) * 1.63 + 0.05, 3.05 + Math.sin(a) * 1.63 - 0.05, 3.05 + Math.sin(a) * 1.63 + 0.05, 0.1, 0.19); } }); for (const s of [-1, 1]) q.detail(0.08, () => { for (let k = 0; k < 14; k++) p.box(S, 1.5 + s * 1.63 - 0.05, 1.5 + s * 1.63 + 0.05, 0.2 + k * 0.2, 0.3 + k * 0.2, 0, 0.08); }); }); e.done();
        quoin(q, MILK9b, 6.82, 6.1, 22.5, -1, { w: 0.5, h: 0.5, d: 0.26 });
      } },
  ],
});
export const Sch11 = house({
  ...look9, key: 'rs11', house: 'context-405',
  sides: [
    { edges: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], L: 22.3, x: [0.85, 4.04, 7.2, 9.8, 12.4, 15.0, 18.45, 20.35], fore: [[0, 5.72, 0.6, -1.5], [16.33, 22.3, 0.3]], rows: bare9([0, 1, 6, 7]), bays: [shop9(7.6, 2.6, 'bank'), shop9(11.2, 2.8, 'bar'), shop9(14.6, 2.4, 'bar')], holes: [{ x: 4.3, w: 1.9, lo: 0.4, hi: 3.9, as: 'shop', kind: 'generic', m: DARK, ring: 0.16 }, { x: 19.4, w: 2.6, lo: -1, hi: 3.7, as: 'glazed', kind: 'hotel', m: DARK, ring: 0.18 }],
      draw: (q, L) => { side9(q, L, [7.2, 9.8, 12.4, 15.0], [19.4], (x) => (x > 16.3 ? 0.3 : 0)); portal9(q, 0, 1, 0.6); letters(q, '#4a4c4e', 'HOTEL AM SCHUBERTRING', 19.35, 5.2, 0.3, 0.33, 4.8, 0.05, false); letters(q, '#4a4c4e', 'Schubert Bar', 12.6, 5.2, 0.36, 0.03, 3.4, 0.05); q.box('cloth#6d6a66', 17.7, 21.1, 3.5, 4.1, 0.3, 2.0, true); quoin(q, MILK9b, 16.33, 6.1, 22.5, 1, { w: 0.5, h: 0.5, d: 0.36 }); } },
    { edges: [10, 11], L: 1.95, x: [], draw: (q, L) => { const S = MILK9b; for (let k = 0; k < 32; k++) q.box(S, 0.03, L - 0.03, 6.15 + k * 0.51, 6.15 + k * 0.51 + 0.46, 0, 0.06, true); 'HOTEL'.split('').forEach((t, i) => letters(q, '#8d9090', t, L / 2, 14.6 - i * 1.3, 0.85, 0.25, 0.9, 0.12, false)); eaves(q, L, 24.62, 0.7, 0.4, -0.8, 'metal#7c817d'); } },
    { edges: [12, 13, 14, 15], L: 24.4, x: [2.95, 4.85, ...even(8.9, 23.0, 6)], fore: [[0, 7.5, 0.0]], rows: bare9([0, 1]), names: [], bays: [shop9(3.9, 2.8, 'hotel'), shop9(9.4, 2.4, 'hotel'), shop9(12.6, 2.4, 'hotel')], holes: [{ x: 16.3, w: 1.9, lo: -1, hi: 4.3, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.24, deep: 0.4 }, ...[19.8, 22.6].map((x) => ({ x, w: 1.4, lo: 0.8, hi: 4.0, as: 'sash' as const, m: SASH9, ring: 0.14 }))], draw: (q, L) => { side9(q, L, even(8.9, 23.0, 6), [3.9], () => 0); letters(q, '#4a4c4e', 'AM SCHUBERTRING', 3.9, 5.2, 0.3, 0.03, 4.4, 0.05, false); terrace(q, MILK9b, 14.9, 17.7, 6.0, 0.95, [15.2, 17.4], { drop: 0.9, w: 0.36, h: 0.85 }); quoin(q, MILK9b, 0, 6.1, 22.5, 1, { w: 0.5, h: 0.5, d: 0.05 }); quoin(q, MILK9b, 7.5, 6.1, 22.5, -1, { w: 0.5, h: 0.5, d: 0.05 }); } },
  ],
});

// ---------------------------------------------------------------- no. 10 to 12, Grand Ferdinand: 1950s front of pale yellow stone, five rows of square windows in white frames, red awnings between black piers

const LIME: Mat = '#d3cab1', LIME2: Mat = '#ddd6c2', X10 = even(1.5, 46.76, 16), BLK: Mat = 'metal#26272a';
export const Sch10 = house({
  key: 'rs10', house: 'w186463788', photos: ['commons:Grandferdinand.jpg', 'commons:Schubertring10.jpg'],
  top: 22.4, foot: 5.35, wall: LIME, trim: '#dcdad3', rough: LIME, base: BLK, sashes: WHITE, ground: {},
  sides: [{
    edges: [1], L: 48.26, x: X10, names: [[19.6, 'MEISSL & SCHADN', 'restaurant'], [35.0, 'GALERIE REIMANN', 'art'], [40.9, 'GULASCH & SOEHNE', 'restaurant']],
    bays: [[2.6, 'restaurant'], [7.4, 'restaurant'], [12.2, 'restaurant'], [17.0, 'restaurant'], [21.0, 'restaurant'], [30.2, 'hotel'], [35.0, 'art'], [39.8, 'restaurant'], [45.0, 'restaurant']].map(([x, kind], i) => ({ x: x as number, w: i === 4 ? 2.6 : 4.0, hi: 4.3, lo: 0.15, kind: kind as 'restaurant', n: 3, doors: i % 3 === 1 ? [1] : [], m: BLK })),
    holes: [{ x: 25.6, w: 4.2, lo: -1, hi: 4.6, as: 'none', open: true, ring: 0 }],
    draw: (q, L) => {
      const gold: Mat = 'metal#b59a5a'; for (const x of [2.6, 7.4, 12.2, 17.0, 21.0, 30.2, 35.0, 39.8, 45.0]) awning(q, { m: 'cloth#a02a2c', d: 1.5, drop: 1.25, valance: 0.22, cheeks: true }, x - (x === 21.0 ? 1.4 : 2.15), x + (x === 21.0 ? 1.4 : 2.15), 4.65, 0.03);
      // the entrance: two storeys of glass in brass
      for (let k = 0; k < 4; k++) q.pane({ x: 24.03 + k * 1.05, w: 1.0, lo: 2.7, hi: 4.55 }, -0.5, gold, 1, 2, 0.05); for (const k of [0, 1, 2, 3]) q.shop('hotel', 23.55 + k * 1.05, 24.5 + k * 1.05, 0.03, 2.5, -0.5, { frame: gold, door: k === 1 || k === 2, unit: [23.5, 27.7] }); q.box(gold, 23.5, 27.7, 2.45, 2.75, -0.55, 0.25, true); for (const x of [23.5, 27.7]) q.quad(BLK, [x, -0.6, x > 25 ? 0 : -0.55], [x, -0.6, x > 25 ? -0.55 : 0], [x, 4.6, x > 25 ? -0.55 : 0], [x, 4.6, x > 25 ? 0 : -0.55]);
      letters(q, '#3a3a3a', 'GRAND', 25.6, 6.15, 0.2, 0.03, 1.4, 0.05); letters(q, '#3a3a3a', 'FERDINAND', 25.6, 5.8, 0.34, 0.03, 4, 0.05); q.box(LIME2, 0, L, 5.2, 5.42, 0, 0.12, true);
      q.detail(0.05, () => { for (let k = 1; k < 24; k++) q.box('#b8ae93', 0, L, 5.45 + k * 0.7, 5.465 + k * 0.7, 0, 0.004); });
      q.box(LIME2, 0, L, 22.0, 22.45, 0, 0.38, true); for (const [i, x] of X10.entries()) for (const [lo, hi] of [[6.35, 8.55], [10.0, 11.75], [13.2, 14.9], [16.35, 18.0], [19.45, 21.05]]) { const w = lo < 7 ? 0.95 : 0.88; for (const s of [-1, 1]) q.box('#e0ded8', x + s * w - 0.06, x + s * w + 0.06, lo - 0.1, hi + 0.1, 0, 0.06); for (const y of [lo - 0.12, hi]) q.box('#e0ded8', x - w - 0.06, x + w + 0.06, y, y + 0.12, 0, 0.09); void i; }
      // terrace on the roof: a rail of glass, white frames, the storey behind them in glass
      attic(q, 0.0, L, 22.45, 25.55, { glass: true, n: 16 }); q.box('glass#b7c4c4', 0.1, L - 0.1, 22.5, 23.4, 0.3, 0.33); for (let k = 0; k <= 8; k++) { const x = 4.0 + (k * (L - 8)) / 8; q.box('#dddbd5', x - 0.07, x + 0.07, 22.45, 24.9, 0.18, 0.32); } q.box('#dddbd5', 3.9, L - 3.9, 24.75, 24.95, 0.1, 0.36, true);
    },
  }],
  rows: [{ y: [5.35, 9.1], lo: 6.35, hi: 8.55, w: 1.85 }, { y: [9.1, 12.4], lo: 10.0, hi: 11.75 }, { y: [12.4, 15.6], lo: 13.2, hi: 14.9 }, { y: [15.6, 18.75], lo: 16.35, hi: 18.0 }, { y: [18.75, 22.4], lo: 19.45, hi: 21.05 }].map((r) => ({ w: 1.7, frame: 0, sill: false, sash: [1, 2] as [number, number], ...r })) as never,
  members: [],
});

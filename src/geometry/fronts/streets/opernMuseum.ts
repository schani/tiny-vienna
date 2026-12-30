import type { Part, Mat } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { awning } from '../cloth';
import { letters, type Hole } from './herrengassePieces';
import { bowHood, plainRow, stucco } from './krugerPieces';
import { frieze, shelf, sprig, upright, veil } from './opernPieces';
import { archway, blocks, corbels, field, gable, quoin, shell, terrace } from './ringPieces';
import { eaves, even, house, pipe } from './viertelKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';

/** Operngasse 5, a hotel now, and the Café Museum at the corner of Friedrichstraße. After photographs of KartaView and Commons, see photos.md. */

const WHT: Mat = 'sash#d5d6d3';

// ---------------------------------------------------------------- Operngasse 5 / Elisabethstraße 5: light grey, every window with a hood of its own, balconies of stone on giant scrolls at the corners

const W5: Mat = '#c6c5c2', S5: Mat = '#cbcac6', Q5: Mat = '#aeada9', B5: Mat = '#c9c8c4', BRZ: Mat = 'metal#3a3c3d';
/** hoods of one axis: gable, bow or shelf over the second floor, the same over the third */
type Hood = 'g' | 'b' | 's';
const dress5 = (q: Part, L: number, xs: number[], two: string, three: string): void => {
  const S = S5; for (const [i, x] of xs.entries()) {
    const a = two[i] as Hood, b = three[i] as Hood;
    // first floor: long scrolls with a head or a shell between them, small blocks under the sill
    for (const s of [-1, 1]) { bracket(q, S, x + s * 0.8, 9.15, 10.12, 0, 0.3, 0.2); q.box(S, x + s * 0.72 - 0.09, x + s * 0.72 + 0.09, 6.55, 9.1, 0, 0.06); bracket(q, S, x + s * 0.55, 5.98, 6.3, 0, 0.18, 0.16); }
    q.box(S, x - 0.62, x + 0.62, 9.1, 9.18, 0, 0.1); if (i % 2) q.detail(0.1, () => { mask(q, S, x, 9.62, 0.05, 0.5); sprig(q, S, x, 9.55, 1.1, 0.3, 0.02); }); else stucco(q, S, x, 9.62, 0.72); q.box(S, x - 0.85, x + 0.85, 6.3, 6.5, 0, 0.2, true);
    // second floor
    for (const s of [-1, 1]) { q.box(S, x + s * 0.76 - 0.12, x + s * 0.76 + 0.12, 11.35, 13.6, 0, 0.09); bracket(q, S, x + s * 0.78, 13.6, 14.2, 0, 0.32, 0.18); } stucco(q, S, x, 13.92, 0.6); q.box(S, x - 0.92, x + 0.92, 11.18, 11.4, 0, 0.22, true); field(q, S, x - 0.75, x + 0.75, 10.62, 11.12, 0.05, 0.07);
    if (a === 'g') { gable(q, S, W5, x, 14.2, 1.12, 0.62, 0.4); q.detail(0.1, () => q.ball(S, [x, 14.58, 0.4], [0.13, 0.13, 0.05], 6)); } else if (a === 'b') bowHood(q, S, x, 14.2, 1.1, 0.5); else shelf(q, S, x, 0.98, 14.2, 0.4);
    // third floor
    for (const s of [-1, 1]) { q.box(S, x + s * 0.73 - 0.1, x + s * 0.73 + 0.1, 16.05, 18.3, 0, 0.08); bracket(q, S, x + s * 0.76, 18.2, 18.62, 0, 0.24, 0.15); } q.box(S, x - 0.88, x + 0.88, 15.9, 16.08, 0, 0.18, true); for (const s of [-1, 1]) bracket(q, S, x + s * 0.62, 15.62, 15.9, 0, 0.14, 0.14);
    if (b === 'b') { shell(q, S, x, 18.6, 1.02, 0.34, 0.32, 0.12); q.prism(S, [[x - 0.95, 18.5], [x + 0.95, 18.5], [x + 0.9, 18.72], [x, 18.93], [x - 0.9, 18.72]], 0, 0.1); q.detail(0.08, () => mask(q, S, x, 18.68, 0.1, 0.4)); } else { q.box(S, x - 1.0, x + 1.0, 18.62, 18.8, 0, 0.34, true); q.detail(0.1, () => sprig(q, S, x, 18.45, 1.0, 0.22, 0.03)); }
    // fourth floor: flat bows with a keystone, a panel with leaves under the sill
    q.arc(S, x, 20.35, 1.42, 1.62, 0, 0.2, 1.0, Math.PI - 1.0, 8); q.arc(S, x, 20.35, 1.3, 1.42, 0, 0.1, 1.0, Math.PI - 1.0, 8); q.prism(S, [[x - 0.12, 21.62], [x + 0.12, 21.62], [x + 0.17, 22.08], [x - 0.17, 22.08]], 0, 0.27); for (const s of [-1, 1]) q.box(S, x + s * 0.7 - 0.09, x + s * 0.7 + 0.09, 19.85, 21.6, 0, 0.07); q.box(S, x - 0.84, x + 0.84, 19.7, 19.88, 0, 0.18, true); q.detail(0.1, () => sprig(q, S, x, 19.52, 1.1, 0.24, 0.02));
  }
  // head of the house
  frieze(q, S, 0.1, L - 0.1, 22.95, 0.5, 0.03, 0.8); corbels(q, S, 0, L, 23.4, 24.25, 0.8, 1.02, 0.3); q.detail(0.1, () => { const n = Math.round(L / 1.02), u = L / n; for (let k = 0; k < n; k++) field(q, S, (k + 0.18) * u + 0.14, (k + 0.82) * u + 0.14 - 0.1, 23.5, 24.1, 0.05, 0.06); }); blocks(q, S, 0, L, 24.62, 24.74, 0.9, 0.24, 0.12);
};
/** cut blocks of the piers between the openings, a plain entablature over them */
const base5 = (q: Part, L: number, holes: Hole[]): void => { const s = [0, ...[...holes].sort((a, b) => a.x - b.x).flatMap((h) => [h.x - h.w / 2, h.x + h.w / 2]), L]; for (let i = 0; i < s.length; i += 2) { const [a, b] = [s[i], s[i + 1]]; if (b - a < 0.25) continue; const e = Math.min(0.1, (b - a) / 6); q.box(Q5, a + 0.02, b - 0.02, -0.6, 0.55, 0, 0.17, true); for (let k = 0; k < 8; k++) { const y = 0.6 + k * 0.435; q.box(B5, a + (k % 2 ? e : 0.02), b - (k % 2 ? e : 0.02), y, y + 0.39, 0, k % 2 ? 0.1 : 0.15, true); } q.box(B5, a - 0.02, b + 0.02, 4.1, 4.28, 0, 0.2, true); } };
const big5 = (xs: number[], w: number, kind: Hole['kind'] = 'hotel'): Hole[] => xs.map((x) => ({ x, w, lo: 0.32, hi: 4.08, as: 'shop', kind, m: BRZ, ring: 0, cols: 1, deep: 0.45 }));
const top5 = (q: Part, L: number): void => { q.box(S5, 0, L, 4.3, 4.44, 0, 0.12, true); q.box(S5, 0, L, 5.22, 5.36, 0, 0.16, true); };
const V5: Array<[number, number, number]> = [[6.6, 9, 1.2], [11.5, 13.6, 1.2], [16.1, 18.3, 1.2], [19.9, 21.7, 1.2]];
const X5a = even(1.95, 19.95, 7), X5b = [1.6, 4.7, 7.8], X5 = even(2.15, 29.65, 10), H5a = [...big5(X5a.filter((_, i) => i !== 4), 1.95), { x: X5a[4], w: 1.9, lo: -1, hi: 4.2, arch: true, as: 'glazed', kind: 'hotel', m: BRZ, ring: 0, deep: 0.6, cols: 2 } as Hole], H5b = big5(X5b, 1.95), H5 = [...big5(X5.filter((_, i) => i !== 8), 1.95), { x: X5[8], w: 1.6, lo: -1, hi: 3.9, arch: true, as: 'door', m: 'sash#4a4540', light: 'glass', ring: 0, deep: 0.5 } as Hole];
const land5 = (q: Part, a: number, b: number, y: number, at: number[]): void => { terrace(q, S5, a, b, y, 1.15, at, { drop: 1.35, w: 0.5, h: 0.92 }); q.detail(0.1, () => { for (const x of at) sprig(q, S5, x, y - 1.85, 0.42, 0.4, 0.1); }); };
export const Og5 = house({
  key: 'og5', house: 'context-462', photos: ['kartaview:2212967465', 'kartaview:2475382809', 'kartaview:2215835225', 'kartaview:2215834313'], top: 25.5, foot: 5.6, wall: W5, trim: S5, rough: W5, base: B5, sashes: WHT, ground: { foot: [0.5, 0.1, Q5] },
  sides: [
    { edges: [11], L: 21.88, x: X5a, holes: H5a, draw: (q, L) => { dress5(q, L, X5a, 'ggggggg', 'bbbbbbb'); base5(q, L, H5a); top5(q, L); veil(q, X5a, V5, 2); land5(q, 0.75, 21.1, 6.22, even(1.05, 20.8, 8)); land5(q, X5a[1] - 1.25, X5a[5] + 1.25, 11.05, [X5a[1] - 0.95, X5a[2] - 1.0, X5a[2] + 1.0, X5a[4] - 1.0, X5a[4] + 1.0, X5a[5] + 0.95]); archway(q, S5, X5a[4], 1.9, 4.2, { rim: 0.16, d: 0.17, key: 0.1 }); quoin(q, Q5, L, 6.4, 22.6, -1, { w: 0.62, h: 0.46 }); quoin(q, Q5, 0, 6.4, 22.6, 1, { w: 0.5, h: 0.46 }); } },
    { edges: [12], L: 0.36, x: [], holes: [] },
    { edges: [13], L: 9.44, x: X5b, holes: H5b, draw: (q, L) => {
      dress5(q, L, X5b, 'bbb', 'sss'); base5(q, L, H5b); top5(q, L); veil(q, X5b, V5, 5); quoin(q, Q5, L, 6.4, 22.6, -1, { w: 0.7, h: 0.46 }); quoin(q, Q5, 0, 6.4, 22.6, 1, { w: 0.55, h: 0.46 });
      const c = L / 2, M: Mat = 'metal#a9adaf', T: Mat = '#2a8fa5'; letters(q, M, 'MOTEL', c - 1.75, 4.84, 0.5, 0.05, 2.6, 0.06, false); letters(q, M, 'ONE', c + 1.6, 4.84, 0.5, 0.05, 1.5, 0.06, false); q.arc(T, c + 0.16, 4.84, 0, 0.36, 0.05, 0.12, 0, Math.PI * 2, 20); letters(q, '#dfe3e2', '1', c + 0.16, 4.84, 0.42, 0.125, 0.4, 0.01, false);
    } },
    { edges: [0], L: 31.82, x: X5, holes: H5, draw: (q, L) => {
      dress5(q, L, X5, 'ggbbbbbbgg', 'bbssssssbb'); base5(q, L, H5); top5(q, L); veil(q, X5, V5, 0); for (const y of [6.22, 11.05]) for (const [a, b] of [[X5[0], X5[1]], [X5[8], X5[9]]]) land5(q, a - 1.15, b + 1.15, y, [a - 0.85, (a + b) / 2, b + 0.85]);
      archway(q, S5, X5[8], 1.6, 3.9, { rim: 0.16, d: 0.17, key: 0.12 }); q.box(Q5, X5[8] - 0.85, X5[8] + 0.85, -0.3, 0.16, 0, 0.55, true); quoin(q, Q5, 0, 6.4, 22.6, 1, { w: 0.62, h: 0.46 }); quoin(q, Q5, L, 6.4, 22.6, -1, { w: 0.62, h: 0.46 }); pipe(q, L - 0.12, 23.3);
      q.box('#24467a', X5[0] - 1.72, X5[0] - 1.05, 3.0, 3.22, 0.16, 0.18, true); letters(q, '#dfe3e2', '5', X5[8], 4.75, 0.3, 0.03, 0.4, 0.03, true);
    } },
  ],
  rows: plainRow([[5.6, 10.4, 6.6, 9.0], [10.4, 15.5, 11.5, 13.6], [15.5, 19.35, 16.1, 18.3], [19.35, 25.5, 19.9, 21.7]], { w: 1.2, frame: 0.1, sash: [2, 2], sill: false, face: 'joints', course: 0.46, len: 1.1, deep: 0.012 }),
  members: [{ is: 'cornice', y: [5.36, 5.66], d: 0.3, under: 'none' }, { is: 'belt', y: [10.12, 10.45], d: 0.36 }, { is: 'belt', y: [15.36, 15.6], d: 0.22 }, { is: 'belt', y: [19.22, 19.36], d: 0.14 }, { is: 'belt', y: [22.55, 22.7], d: 0.14 }, { is: 'belt', y: [23.24, 23.4], d: 0.16 }, { is: 'cornice', y: [24.25, 25.5], d: 1.0, under: 'none' }],
});

// ---------------------------------------------------------------- Operngasse 7 / Friedrichstraße 6: yellow with joints, the windows of three storeys in strips of grey stone with roses under the sills; on the ground floor the Café Museum, cream over pink granite

const W7: Mat = '#d0ab68', S7: Mat = '#cbc6ba', C7: Mat = '#ddd5bf', G7: Mat = 'stone#b59a98', F7: Mat = 'sash#3a2a24', BRS: Mat = 'metal#b8973f', RED: Mat = '#8a1f2a';
const X7a = [2.28, ...even(6.02, 23.73, 8), 27.48], X7b = [2.4, ...even(6.4, 28.08, 9)], FL7: Array<[number, number]> = [[9.3, 11.6], [13.2, 15.35], [17.05, 19.2]];
/** plate with a net of leaves round a rose */
const rose = (q: Part, x: number, y0: number, y1: number): void => { const S = S7, y = (y0 + y1) / 2, h = y1 - y0; q.box(S, x - 0.6, x + 0.6, y0, y1, 0, 0.03); q.detail(0.08, () => { q.arc(S, x, y, h * 0.2, h * 0.34, 0.03, 0.07, 0, Math.PI * 2, 10); q.ball(S, [x, y, 0.04], [h * 0.13, h * 0.13, 0.05], 6); for (const s of [-1, 1]) { q.arc(S, x + s * 0.36, y, h * 0.1, h * 0.22, 0.03, 0.065, 0, Math.PI * 2, 8); q.box(S, x + s * 0.55 - 0.03, x + s * 0.55 + 0.03, y0 + 0.04, y1 - 0.04, 0.03, 0.06); for (const t of [-1, 1]) q.ball(S, [x + s * 0.2, y + t * h * 0.34, 0.04], [0.09, 0.05, 0.03], 4); } }); };
const strip7 = (q: Part, x: number, rich: boolean): void => {
  const S = S7, w = rich ? 1.02 : 0.88; q.flat(S, x - w, x - 0.575, 8.75, 19.95, 0.035); q.flat(S, x + 0.575, x + w, 8.75, 19.95, 0.035); for (const [a, b] of [[8.75, 9.3], [11.6, 13.2], [15.35, 17.05], [19.2, 19.95]]) q.flat(S, x - 0.576, x + 0.576, a, b, 0.035);
  for (const s of [-1, 1]) { q.box(S, x + s * w - 0.04, x + s * w + 0.04, 8.75, 19.95, 0, 0.075); q.box(S, x + s * 0.62 - 0.05, x + s * 0.62 + 0.05, 9.25, 19.3, 0.03, 0.09); }
  for (const [i, [lo, hi]] of FL7.entries()) { rose(q, x, lo - 0.62, lo - 0.14); q.box(S, x - w, x + w, lo - 0.12, lo, 0, 0.2, true); if (i < 2) { q.box(S, x - w - 0.04, x + w + 0.04, hi + 0.3, hi + 0.42, 0, 0.24, true); q.box(S, x - w + 0.06, x + w - 0.06, hi + 0.22, hi + 0.3, 0, 0.13, true); q.prism(S, [[x - 0.55, hi + 0.42], [x + 0.55, hi + 0.42], [x + 0.2, hi + 0.56], [x, hi + 0.72], [x - 0.2, hi + 0.56]], 0, 0.14); } else q.box(S, x - 0.75, x + 0.75, hi + 0.12, hi + 0.2, 0, 0.12, true); }
  if (rich) { for (const s of [-1, 1]) for (const [a, b] of [[5.1, 8.55], [9.3, 11.7], [13.2, 15.45]]) { q.box(S, x + s * 0.86 - 0.12, x + s * 0.86 + 0.12, a, b, 0, 0.13); q.box(S, x + s * 0.86 - 0.16, x + s * 0.86 + 0.16, b, b + 0.12, 0, 0.19, true); } gable(q, S, S, x, 15.75, 1.22, 0.5, 0.32); for (const s of [-1, 1]) q.box(S, x + s * 0.7 - 0.13, x + s * 0.7 + 0.13, 5.0, 8.4, 0, 0.05); }
};
const top7 = (q: Part, L: number): void => { q.box(S7, 0, L, 19.95, 20.1, 0, 0.14, true); corbels(q, S7, 0, L, 20.12, 20.68, 0.5, 0.56, 0.22); eaves(q, L, 21.0, 0.72, 0.5, -0.4, 'metal#6d6a60'); };
const lamp7 = (q: Part, x: number): void => { q.box('#b9743a', x - 0.09, x + 0.09, 1.75, 2.12, -0.5, -0.32, true); q.limb('iron#2b2623', [x, 2.12, -0.41], [x, 3.0, -0.41], 0.008, 0.008, 3); };
const cafe7 = (xs: number[]): Hole[] => xs.map((x) => ({ x, w: 1.3, lo: 0.42, hi: 3.25, as: 'shop', kind: 'cafe', m: F7, ring: 0, cols: 1, deep: 0.3 }));
const inside7 = (q: Part, xs: number[], h = 3.25): void => { for (const [i, x] of xs.entries()) { lamp7(q, x + (i % 2 ? 0.16 : -0.12)); for (const s of [-1, 1]) q.prism('#c9ccba', (s < 0 ? [[x - 0.58, 1.9], [x - 0.5, 1.9], [x - 0.12, h - 0.12], [x - 0.58, h - 0.12]] : [[x + 0.5, 1.9], [x + 0.58, 1.9], [x + 0.58, h - 0.12], [x + 0.12, h - 0.12]]) as Array<[number, number]>, -0.27, -0.255); q.box(F7, x - 0.8, x + 0.8, h, h + 0.07, 0, 0.09, true); for (const s of [-1, 1]) q.box(F7, x + s * 0.71 - 0.06, x + s * 0.71 + 0.06, 0.35, h, 0, 0.05); } };
const plinth7 = (q: Part, a: number, b: number, holes: Hole[]): void => { const s = [a, ...holes.filter((h) => h.x > a && h.x < b).sort((l, r) => l.x - r.x).flatMap((h) => [h.x - h.w / 2 - 0.12, h.x + h.w / 2 + 0.12]), b]; for (let i = 0; i < s.length; i += 2) if (s[i + 1] - s[i] > 0.05) { q.box(G7, s[i], s[i + 1], -0.6, 1.02, 0, 0.05, true); q.box('#a78c8a', s[i], s[i + 1], 1.02, 1.06, 0, 0.06, true); } };
const H7a: Hole[] = cafe7(X7a), GATE = 16.0, H7b: Hole[] = [...cafe7([X7b[0], X7b[2], X7b[4]]), ...[X7b[1], X7b[3]].map((x): Hole => ({ x, w: 1.35, lo: -1, hi: 3.25, as: 'glazed', kind: 'cafe', m: F7, ring: 0, cols: 2, deep: 0.35 })), { x: GATE + 0.9, w: 1.9, lo: -1, hi: 3.3, as: 'door', m: 'sash#6b5a55', ring: 0.2, out: 0.08, deep: 0.35 }, ...[22.65, 28.0].map((x): Hole => ({ x, w: 2.0, lo: 0.5, hi: 3.1, as: 'shop', kind: 'restaurant', m: 'metal#d3d5d4', ring: 0, cols: 2, unit: [21.5, 29.1] })), { x: 25.35, w: 1.9, lo: -1, hi: 3.1, as: 'glazed', kind: 'restaurant', m: 'metal#d3d5d4', ring: 0, cols: 2, unit: [21.5, 29.1] }];
const V7: Array<[number, number, number]> = [[5.35, 7.7, 1.15], [9.3, 11.6, 1.15], [13.2, 15.35, 1.15], [17.05, 19.2, 1.15]];
export const Og7 = house({
  key: 'og7', house: 'context-83', photos: ['commons:Operngasse 7.JPG', 'commons:Cafe Museum Friedrichstrasse 2011.jpg', 'commons:Cafe Museum aussen Strasse.jpg', 'commons:Cafe Museum 1.JPG', 'kartaview:2475385241'], top: 21.0, foot: 4.85, wall: W7, trim: S7, rough: W7, base: C7, sashes: WHT, ground: { foot: [0.12, 0.02, G7] },
  sides: [
    { edges: [0], L: 29.76, x: X7a, holes: H7a, draw: (q, L) => {
      for (const [i, x] of X7a.entries()) strip7(q, x, i === 0 || i === 9); top7(q, L); inside7(q, X7a); plinth7(q, 0, L, H7a); veil(q, X7a, V7, 4);
      for (const [s, x, w] of [['CAFÉ', 7.2, 3.2], ['MUSEUM', 17.0, 6.0], ['CAFÉ', 26.6, 3.0]] as Array<[string, number, number]>) letters(q, BRS, s, x, 4.22, 0.7, 0.03, w, 0.09, true); q.box('#cfc7b2', 0, L, 4.78, 4.92, 0, 0.2, true); q.box('lamp#ffcf7a', 0.2, L - 0.2, 4.72, 4.77, 0.06, 0.12, true); for (const i of [2, 5, 7]) q.box('metal#a7a59d', X7a[i] + 0.12, X7a[i] + 0.62, 10.9, 11.3, -0.05, 0.22, true); pipe(q, 0.1, 20.2, 'metal#8a8574');
    } },
    { edges: [1], L: 2.7, x: [1.35], rise: [[0, 21, 1.22, 21.78, 'metal#7c8081'], [1.22, 21.78, 2.7, 21, 'metal#7c8081']], holes: [{ x: 1.35, w: 1.5, lo: -1, hi: 3.3, as: 'glazed', kind: 'cafe', m: F7, ring: 0, cols: 2, deep: 0.4 }], draw: (q, L) => {
      strip7(q, 1.35, false); top7(q, L); for (const s of [-1, 1]) q.box(F7, 1.35 + s * 0.82 - 0.07, 1.35 + s * 0.82 + 0.07, 0, 3.3, 0, 0.07); q.box(F7, 0.44, 2.26, 3.3, 3.42, 0, 0.12, true); q.box('stone#9c948c', 0.45, 2.25, -0.3, 0.15, 0, 0.62, true); for (const x of [0.24, 2.46]) { q.box(RED, x - 0.17, x + 0.17, 1.35, 2.75, 0, 0.05, true); upright(q, x + 0.06, 1.5, 0.052, (p) => letters(p, '#e4ddd0', 'CAFÉ', 0.55, 0, 0.16, 0, 1.1, 0.006, true)); } letters(q, BRS, 'CAFÉ', 1.35, 4.2, 0.42, 0.03, 1.9, 0.07, true); q.box('#cfc7b2', 0, L, 4.78, 4.92, 0, 0.2, true); q.box('#24467a', 0.1, 0.62, 4.98, 5.15, 0, 0.03, true);
    } },
    { edges: [2], L: 29.8, x: X7b, holes: H7b, draw: (q, L) => {
      for (const [i, x] of X7b.entries()) strip7(q, x, i === 0); top7(q, L); inside7(q, [X7b[0], X7b[2], X7b[4]]); for (const x of [X7b[1], X7b[3]]) { q.box(F7, x - 0.84, x + 0.84, 3.25, 3.34, 0, 0.1, true); for (const s of [-1, 1]) q.box(F7, x + s * 0.75 - 0.07, x + s * 0.75 + 0.07, 0, 3.25, 0, 0.05); } plinth7(q, 0, 21.3, H7b); veil(q, X7b, V7, 1);
      // board, awning and round lamps of the café
      q.box(C7, 1.2, 15.6, 3.78, 4.8, 0, 0.12, true); q.box('#cfc7b2', 1.1, 15.7, 4.8, 4.92, 0, 0.2, true); letters(q, BRS, 'CAFÉ', 4.6, 4.32, 0.68, 0.125, 3.6, 0.08, true); letters(q, BRS, 'MUSEUM', 10.8, 4.32, 0.68, 0.125, 5.6, 0.08, true); awning(q, { m: 'cloth#ddd6c4', d: 1.0, drop: 0.28, valance: 0.28 }, 1.2, 15.6, 3.8, 0.14); for (const v of [3.4, 8.4, 13.4]) letters(q, RED, 'CAFÉ MUSEUM', v, 3.4, 0.16, 1.16, 2.6, 0.006, true);
      for (const x of [4.3, 9.7, 15.1]) { q.limb('iron#2b2623', [x, 3.5, 0], [x + 0.05, 3.35, 0.35], 0.014, 0.014, 4); q.ball('#e2e0d8', [x + 0.05, 3.12, 0.36], 0.19, 10); }
      letters(q, '#5d5a54', '6', GATE + 0.9, 3.85, 0.26, 0.03, 0.3, 0.02, true); q.box('#2f6fb0', 21.4, 29.2, 3.45, 4.72, 0, 0.12, true); letters(q, '#e6e8e8', 'Kostas', 23.9, 4.12, 0.72, 0.125, 3.2, 0.02, true); letters(q, '#e6e8e8', 'Griechisches Restaurant', 27.3, 3.8, 0.24, 0.125, 3.2, 0.01, false); for (const [a, b] of [[21.4, 21.65], [23.65, 24.4], [26.3, 27.0], [29.0, 29.2]]) q.box('#d5d6d2', a, b, 0, 3.45, 0, 0.06, true);
      // letters on the roof
      const y = 23.0, z = -1.25, I: Mat = 'iron#4a4a48'; for (const x of even(8.4, 19.6, 6)) { q.limb(I, [x, 21.6, z - 0.06], [x, 24.9, z - 0.06], 0.035, 0.035, 5); q.limb(I, [x, 24.2, z - 0.06], [x, 22.6, z - 1.3], 0.025, 0.025, 4); } q.box(RED, 8.2, 19.8, y, y + 0.14, z - 0.02, z + 0.05, true); letters(q, '#e8e8e4', 'CAFÉ', 10.3, y + 0.8, 1.05, z, 4.0, 0.12, true); letters(q, '#e8e8e4', 'MUSEUM', 16.2, y + 0.8, 1.05, z, 6.6, 0.12, true); q.box(I, 8.2, 19.8, y + 0.12, y + 0.16, z - 0.08, z - 0.02); q.box(I, 8.2, 19.8, y + 1.2, y + 1.24, z - 0.08, z - 0.02);
    } },
  ],
  rows: plainRow([[4.85, 8.65, 5.35, 7.7], [8.65, 12.6, 9.3, 11.6], [12.6, 16.4, 13.2, 15.35], [16.4, 21.0, 17.05, 19.2]], { w: 1.15, frame: 0, sash: [2, 2], sill: false, face: 'joints', course: 0.42, len: 1.0, deep: 0.01 }, [{ face: 'rough', course: 0.4, len: 0.95, deep: 0.035 }]),
  members: [{ is: 'belt', y: [8.5, 8.75], d: 0.2 }, { is: 'cornice', y: [20.68, 21.0], d: 0.72, under: 'none' }],
});


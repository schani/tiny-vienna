import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontRow } from '../plan';
import { letters, type Hole } from './herrengassePieces';
import { shellHood } from './johannesAnna';
import { hem, ledge, rails, slope } from './kaerntnerPieces';
import { bowed, even, house, same, shops, type Bay, type Side } from './viertelKit';

/** Seilerstätte, Schellinggasse, Hegelgasse and the ends of the lanes that lead there: the big corner houses of the 1860s to 1910. */

const IRON: Mat = 'iron#26282b', WHITE: Mat = 'sash#dedcd5';
type Both = [number, number];
/** round shop windows in the same step as the axes above */
const arcade = (xs: number[], o: Partial<Bay> & { w: number; hi: number; kind: Bay['kind'] }): Bay[] => shops(xs, { lo: 0.6, arch: true, n: 1, m: 'metal#33373a', ...o });
const gate = (x: number, w: number, hi: number, m: Mat = 'sash#3c2b22'): Hole => ({ x, w, lo: -1, hi, arch: true, as: 'door', m, light: 'glass', ring: 0.24, out: 0.1 });
const rail = (q: Part, a: number, b: number, y: number, d: number, m: Mat): void => { q.box(m, a, b, y - 0.2, y, 0, d, true); rails(q, IRON, a + 0.05, b - 0.05, y, 0.9, d - 0.05, 0.17, 0.045); };

// ---------------------------------------------------------------- Seilerstätte 16, Residenzhof: cream, giants over the windows, bays of glass, a round corner

const CREAM16: Mat = '#cac4b5', CREAM16B: Mat = '#d0cabc';
const rows16: FrontRow[] = [
  { y: [5.3, 10.6], w: 1.4, lo: 6.2, hi: 9.2, arch: true, frame: 0.18, sill: false, face: 'joints', course: 0.55, len: 60, sash: [2, 2] }, { y: [10.6, 15.2], w: 1.3, lo: 11.3, hi: 13.7, frame: 0.16, head: 'gable', frieze: 0.22, rise: 0.36, out: 0.3, face: 'joints', course: 0.55, len: 60, sash: [2, 2] },
  { y: [15.2, 19.6], w: 1.28, lo: 15.95, hi: 18.35, arch: true, frame: 0.16, face: 'joints', course: 0.55, len: 60, sash: [2, 2] }, { y: [19.6, 28.3], w: 1.15, lo: 20.35, hi: 22.0, frame: 0.12, sash: [2, 2] },
];
/** wreath of heads and leaves over an arched window */
const heads16 = (q: Part, x: number, y: number): void => stamp(q, 'se heads16', x, y, 0, (p) => { p.ball(CREAM16B, [0, 0.55, 0.2], [0.24, 0.3, 0.16], 8); p.detail(0.12, () => { for (const s of [-1, 1]) { for (let k = 0; k < 5; k++) p.ball(CREAM16B, [s * (0.3 + k * 0.14), 0.5 - k * 0.12, 0.13], [0.15, 0.13, 0.09], 6); p.ball(CREAM16B, [s * 0.95, -0.15, 0.2], [0.15, 0.2, 0.14], 7); p.limb(CREAM16B, [s * 0.95, -0.35, 0.16], [s * 0.95, -1.0, 0.08], 0.13, 0.06, 6); } }); });
/** bay of three sides over two storeys with a glazed loggia on it */
function oriel16(q: Part, c: number): void {
  const f: Pt2[] = [[c - 1.5, 0], [c - 1.0, 0.85], [c + 1.0, 0.85], [c + 1.5, 0]]; for (let i = 0; i < 3; i++) q.on(f[i], f[i + 1], (p, l) => { p.flat(CREAM16, 0, l, 10.4, 19.2, 0); for (const [lo, hi] of [[11.3, 13.9], [15.9, 18.3]]) { const w = i === 1 ? 1.35 : 0.55; p.pane({ x: l / 2, w, lo, hi }, 0.03, WHITE, i === 1 ? 2 : 1, 2, 0.06); p.surround(CREAM16B, { x: l / 2, w, lo, hi }, 0, 0.12, 0.08, 0.12); } p.pane({ x: l / 2, w: l - 0.24, lo: 20.2, hi: 22.3 }, 0.02, 'metal#4c463c', i === 1 ? 3 : 1, 2, 0.05); });
  for (const y of [10.4, 14.9, 19.2]) q.run(f, [[0, y - 0.1], [0.14, y], [0.2, y + 0.2], [0, y + 0.28]], CREAM16B); q.run(f, [[-0.8, 9.3], [-0.4, 9.6], [-0.05, 10.1], [0, 10.4]], CREAM16B); q.run(f, [[0.02, 20.1], [0.08, 20.15], [0.08, 20.25], [0, 20.3]], CREAM16B); q.run(f, [[0.4, 22.35], [0.45, 22.45], [-0.3, 23.1], [-0.85, 23.2]], 'metal#574b40'); for (const s of [-1, 1]) { bracket(q, CREAM16B, c + s * 0.9, 9.0, 10.3, 0, 0.75, 0.42); mask(q, CREAM16B, c + s * 0.9, 9.6, 0.6, 0.3); }
}
const side16 = (edge: number, L: number, x: number[], ors: number[], kinds: Array<Bay['kind']>) => ({
  edges: [edge], L, x, bays: x.filter((_, i) => i !== 3).map((v, i): Bay => ({ x: v, w: 2.0, hi: 4.3, lo: 0.5, arch: true, kind: kinds[i % kinds.length], n: 2, doors: i % 3 === 1 ? [0] : [], m: 'metal#3a3632' })), holes: [gate(x[3], 2.0, 4.3)], rows: { 2: { bays: Object.fromEntries(ors.map((i) => [i, null])) }, 3: { bays: Object.fromEntries(ors.map((i) => [i, null])) }, 4: { bays: Object.fromEntries(ors.map((i) => [i, null])) } },
  draw: (q: Part): void => { for (const [i, v] of x.entries()) { heads16(q, v, 8.55); if (ors.includes(i)) { oriel16(q, v); rail(q, v - 1.2, v + 1.2, 5.75, 0.9, CREAM16B); } else shellHood(q, CREAM16B, v, 18.45, 0.85); } slope(q, 0, L, 24.75, 0.42, 28.45, 0.06, '#6b6058'); for (const v of x) { q.box('metal#8f8a80', v - 0.6, v + 0.6, 25.3, 27.4, -0.4, 0.5, true); q.pane({ x: v, w: 0.9, lo: 25.6, hi: 27.1 }, 0.51, WHITE, 2, 2, 0.05); } },
});
const corner16 = (edge: number, L: number, text?: string) => ({ edges: [edge], L, x: [L / 2], bays: [{ x: L / 2, w: Math.min(2.0, L - 0.5), hi: 4.3, lo: 0.5, arch: true, kind: 'art' as const, n: 1, m: 'metal#3a3632' as Mat }], draw: (q: Part): void => { heads16(q, L / 2, 8.55); rail(q, -0.1, L + 0.1, 5.75, 1.0, CREAM16B); if (text) letters(q, '#7d725e', text, L / 2, 19.35, 0.42, 0.05, L * 0.95, 0.05); slope(q, 0, L, 24.75, 0.42, 28.45, 0.06, '#6b6058'); for (const x of [0.05, L - 0.05]) q.column(CREAM16B, x, 0.2, 10.9, 19.0, 0.2, 10); } });
export const S16 = house({
  key: 'se16', shopNames: { 2: [[1.3, 'TIAN', 'restaurant']], 4: [[5.6, 'Galerie Krinzinger', 'art'], [15.7, 'Christian Seibold', 'fashion'], [25.4, 'Ronacher', 'cafe']] }, house: 'w149297033', photos: ['commons:Seilerstätte 16.jpg', 'commons:Seilerstätte 16, Vienna.jpg', 'commons:Seilerstätte 16 Residenz-Haus.jpg'],
  top: 24.8, foot: 5.3, wall: CREAM16, trim: CREAM16B, sashes: WHITE, ground: { course: 0.55, len: 60, deep: 0.05, from: 0.9, to: 5.0, foot: [0.85, 0.08, '#a8a193'] },
  sides: [side16(33, 21.6, even(1.8, 19.8, 6), [1, 4], ['art', 'art', 'cafe']), corner16(32, 3.55), corner16(31, 2.8, 'RESIDENZ-HOF'), corner16(30, 2.3), side16(29, 29.2, even(1.8, 27.4, 8), [1, 6], ['bar', 'bar', 'restaurant', 'gift'])],
  rows: rows16.map((r, i) => (i === 3 ? { ...r, y: [19.6, 24.8] as Both } : r)),
  members: [{ is: 'cornice', y: [5.0, 5.5], d: 0.28, under: 'none' }, { is: 'cornice', y: [10.2, 10.75], d: 0.26, under: 'none' }, { is: 'belt', y: [19.1, 19.3], d: 0.1 }, { is: 'cornice', y: [23.2, 24.82], d: 0.9, under: 'corbels', step: 0.7 }],
});

// ---------------------------------------------------------------- Seilerstätte 18-20: pale yellow Jugendstil, a bow with a balcony under a round attic

const PALE18: Mat = '#cdc5aa', DARK18: Mat = '#4a403d', X18 = [2.2, 5.8, 10.2, 14.6, 18.2], X18b = even(2.0, 17.2, 5);
const r18 = (y: Both, lo: number, hi: number, w = 1.75): FrontRow => ({ y, w, lo, hi, frame: 0.05, sash: [3, 2] });
export const S18 = house({
  key: 'se18', shopNames: { 1: [[1.1, 'BABOR', 'beauty']] }, house: 'w186463784', photos: ['commons:Seilerstätte 20-18.jpg'],
  top: 26.5, foot: 4.75, wall: PALE18, trim: '#d2cbb3', base: DARK18, sashes: WHITE,
  sides: [
    {
      edges: [5], names: [[2.1, 'Auf Der Seil', 'home'], [8.2, 'Harris Tweed', 'men']], L: 20.4, x: X18, holes: [{ x: X18[2], w: 1.9, lo: -1, hi: 3.0, as: 'door', m: 'sash#2f2622', light: 'glass', ring: 0.12 }], bays: [{ x: 4.0, w: 5.6, hi: 3.7, lo: 0.6, kind: 'antiques', n: 5, doors: [2], m: 'sash#2f2622' }, { x: 15.3, w: 5.0, hi: 3.7, lo: 0.6, kind: 'beauty', n: 3, doors: [2], m: 'metal#bdbab0' }], rows: { 2: { bays: { 2: null } }, 3: { bays: { 2: null } }, 4: { bays: { 2: null } }, 5: { bays: { 2: null } } },
      draw: (q, L) => {
        const c = X18[2], f: Pt2[] = [[c - 1.55, 0], [c - 0.85, 0.8], [c + 0.85, 0.8], [c + 1.55, 0]]; for (let i = 0; i < 3; i++) q.on(f[i], f[i + 1], (p, l) => { p.flat(PALE18, 0, l, 8.3, 20.9, 0); for (const lo of [9.0, 12.2, 15.4, 18.6]) { const w = i === 1 ? 1.25 : 0.5; p.pane({ x: l / 2, w, lo, hi: lo + 1.95 }, 0.02, WHITE, i === 1 ? 2 : 1, 2, 0.06); } }); q.run(f, [[-0.8, 7.3], [-0.45, 7.5], [-0.05, 8.1], [0.06, 8.3], [0, 8.4]], PALE18); q.run(f, [[0, 20.7], [0.12, 20.8], [0.12, 21.0], [-0.8, 21.05]], PALE18); rails(q, IRON, c - 0.85, c + 0.85, 21.05, 0.8, 0.75, 0.16, 0.04);
        ledge(q, PALE18, c - 1.75, c + 1.75, 0, [[0, 7.45], [0.35, 7.6], [0.45, 7.85], [0, 7.95]]); for (const s of [-1, 1]) bracket(q, PALE18, c + s * 1.35, 6.9, 7.6, 0, 0.35, 0.35); q.quad('sky#7e8c8e', [c - 1.7, 3.5, 1.5], [c + 1.7, 3.5, 1.5], [c + 1.7, 4.2, 0.05], [c - 1.7, 4.2, 0.05]); for (const s of [-1, 1]) q.limb(IRON, [c + s * 1.6, 2.7, 0.02], [c + s * 1.6, 3.5, 1.4], 0.03, 0.03, 5);
        // round attic
        const o: Pt2[] = [[c - 6.2, 26.0], [c + 6.2, 26.0], ...Array.from({ length: 15 }, (_, i): Pt2 => { const a = (i * Math.PI) / 14; return [c + Math.cos(a) * 6.2, 26.0 + Math.sin(a) * 2.6]; })]; q.prism(PALE18, o, -0.5, 0.06); for (let i = 2; i < 16; i++) q.limb('#d2cbb3', [...o[i], 0.14], [...o[i + 1], 0.14], 0.16, 0.16, 6); q.pane({ x: c, w: 1.6, lo: 26.5, hi: 27.7 }, 0.08, WHITE, 3, 2, 0.06); for (const s of [-1, 1]) q.pane({ x: c + s * 3, w: 1.0, lo: 26.4, hi: 27.2 }, 0.08, WHITE, 2, 2, 0.06); void L;
      },
    },
    ...[4, 3, 2].map((e, i) => ({ edges: [e], L: [2.0, 1.8, 2.0][i], x: [1.0], ground: { wall: DARK18 }, bays: [{ x: [1.0, 0.9, 1.0][i], w: 1.45, hi: 3.7, lo: i === 1 ? 0 : 0.6, kind: 'home' as const, n: 1, doors: i === 1 ? [0] : [], m: 'sash#2f2622' as Mat }], rows: Object.fromEntries([1, 2, 3, 4, 5, 6].map((k) => [k, { w: 1.1, sash: [2, 2] as Both }])), draw: (q: Part, L: number): void => { if (i === 1) rail(q, -0.8, L + 0.8, 8.3, 0.8, PALE18); } })),
    { edges: [1, 0], L: 19.2, x: X18b, bays: [{ x: 5.0, w: 6.0, hi: 3.7, lo: 0.6, kind: 'art', n: 4, m: 'sash#2f2622' }, { x: 14.2, w: 6.0, hi: 3.7, lo: 0.6, kind: 'home', n: 4, doors: [1], m: 'sash#2f2622' }], holes: [{ x: 9.6, w: 1.5, lo: -1, hi: 3.0, as: 'door', m: 'sash#2f2622', ring: 0.1 }] },
  ],
  rows: [r18([4.75, 8.0], 5.4, 7.35), r18([8.0, 11.4], 9.0, 10.95), r18([11.4, 14.6], 12.2, 14.15), r18([14.6, 17.8], 15.4, 17.35), r18([17.8, 21.2], 18.6, 20.5), r18([21.2, 26.5], 22.0, 23.7, 1.6)],
  members: [{ is: 'belt', y: [4.65, 4.85], d: 0.08 }, { is: 'belt', y: [7.95, 8.1], d: 0.06 }, { is: 'cornice', y: [25.3, 26.52], d: 0.65, under: 'none' }, ...([0, 4] as const).map((line) => ({ is: 'pilaster' as const, line, at: [0.5, 1.5, 2.5, 3.5], w: 0.5, y: [8.2, 24.6] as Both, d: 0.07, order: 'plain' as const }))],
});

// ---------------------------------------------------------------- Seilerstätte 15, corner of Johannesgasse 10: brown stone round pale fields, a round bay

const TAN15: Mat = '#aa9a80', PALE15: Mat = '#c7bea9', X15a = even(1.8, 21.8, 7), X15b = even(1.8, 27.4, 9);
const g15 = (xs: number[], skip: number[]): Hole[] => same<Hole>(xs.filter((_, i) => !skip.includes(i)), { w: 1.3, lo: 1.0, hi: 3.4, as: 'sash', m: WHITE, ring: 0.08, out: 0.03 });
export const S15 = house({
  key: 'se15', house: 'w33720913', photos: ['commons:Johannesgasse 19.jpeg'],
  top: 25.4, foot: 4.8, wall: PALE15, trim: TAN15, rough: TAN15, base: TAN15, sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.06, from: 0.8, to: 4.6, foot: [0.75, 0.08, '#978469'] },
  sides: [
    {
      edges: [23], L: 23.7, x: X15a, holes: [...g15(X15a, [4, 5, 6]), { x: X15a[4], w: 1.9, lo: -1, hi: 3.7, arch: true, as: 'door', m: 'sash#3a2a20', light: 'glass', ring: 0.2 }], bays: [{ x: 19.7, w: 4.8, hi: 3.3, lo: 0.6, kind: 'restaurant', n: 4, doors: [1], m: 'sash#2f3a2f' }],
      draw: (q) => {
        q.box('#26231f', 17.2, 22.2, 3.45, 4.5, 0, 0.14); letters(q, '#e3ddcc', "'s Müllerbeisl", 19.7, 3.95, 0.72, 0.145, 4.4, 0.02);
        const c = X15a[5], foot = bowed(q, { c, half: 1.55, r: 1.75, y0: 9.2, y1: 19.6, floors: [[10.5, 12.9], [15.1, 17.1]], wall: TAN15, sash: WHITE, pier: 0.42 }); q.run(foot, [[-1.0, 7.9], [-0.55, 8.15], [-0.08, 8.95], [0.12, 9.2], [0.12, 9.35], [0, 9.42]], TAN15); for (const y of [13.7, 17.9]) q.run(foot, [[0, y], [0.14, y + 0.1], [0.2, y + 0.3], [0, y + 0.36]], TAN15); q.run(foot, [[0, 19.4], [0.16, 19.5], [0.2, 19.7], [-1.0, 19.75]], TAN15); for (let i = 0; i < 3; i++) q.on(foot[i], foot[i + 1], (p, l) => { rails(p, IRON, 0, l, 19.75, 0.85, 0.05, 0.16, 0.04); p.arc(TAN15, l / 2, 18.75, 0.2, 0.32, 0, 0.08, 0, Math.PI * 2, 12); });
      }, rows: { 2: { bays: { 5: null } }, 3: { bays: { 5: null } } },
    },
    {
      edges: [0, 1], names: [[0.4, 'Goldinvest', 'jewelry'], [9, 'la bella Bianca', 'beauty'], [16.6, 's\' Müllerbeisl', 'restaurant']], L: 29.3, x: X15b, holes: g15(X15b, [0, 1, 2, 3]), bays: shops([X15b[0], X15b[1], X15b[2], X15b[3]], { w: 1.85, hi: 3.9, lo: 0.5, kind: 'fashion', n: 1, m: 'metal#d6d3c9' }),
      draw: (q) => { rail(q, X15b[3] - 1.2, X15b[5] + 1.2, 9.6, 1.0, TAN15); for (const x of [X15b[3], X15b[4], X15b[5]]) for (const s of [-1, 1]) bracket(q, TAN15, x + s * 0.9, 8.6, 9.4, 0, 0.85, 0.32); },
    },
  ],
  rows: [
    { y: [4.8, 9.0], w: 1.3, lo: 5.65, hi: 7.85, face: 'bands', course: 0.5, deep: 0.06, wall: TAN15, frame: 0.08, sill: true, sash: [2, 2] }, { y: [9.0, 14.3], w: 1.3, lo: 10.4, hi: 13.0, frame: 0.2, head: 'swung', frieze: 0.28, rise: 0.32, out: 0.34, carved: true, posts: 'pilasters', sash: [2, 2] },
    { y: [14.3, 18.6], w: 1.25, lo: 15.1, hi: 17.2, frame: 0.2, head: 'slab', frieze: 0.26, out: 0.28, carved: true, sash: [2, 2] }, { y: [18.6, 25.4], w: 1.2, lo: 19.4, hi: 21.1, frame: 0.18, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [8.4, 9.1], d: 0.34, under: 'none' }, { is: 'belt', y: [18.4, 18.62], d: 0.12 }, { is: 'cornice', y: [23.4, 25.42], d: 1.05, under: 'corbels', step: 0.75 }, { is: 'quoins', line: 0, at: [-1, 7], y: [9.2, 22.8], w: 0.9, d: 0.09, h: 0.5 }, { is: 'quoins', line: 1, at: [-1, 9], y: [9.2, 22.8], w: 0.9, d: 0.09, h: 0.5 }],
});

// ---------------------------------------------------------------- Seilerstätte 24, corner of Johannesgasse 19: white and dark grey, the corner round in five bands of windows

const SNOW24: Mat = '#d2d1cd', SLATE24: Mat = '#717375', WIN24: Mat = 'sash#d9d8d3', X24 = [2.2, 5.6, 9.5, 13.4, 16.9], F24: Both[] = [[5.7, 7.7], [10.0, 12.0], [13.5, 15.5], [17.0, 19.0], [20.5, 22.2]];
const r24 = F24.map(([lo, hi], i): FrontRow => ({ y: [i ? [8.8, 12.7, 16.2, 19.7][i - 1] : 4.6, [8.8, 12.7, 16.2, 19.7, 26.6][i]], w: 2.3, lo, hi, frame: 0.06, sill: true, wall: i ? SNOW24 : SLATE24, trim: i ? '#d7d6d2' : '#7d7f81', sash: [4, 2] }));
export const S24 = house({
  key: 'se24', house: 'w186463774', photos: ['commons:Seilerstätte 24.jpg'],
  top: 26.6, foot: 4.6, wall: SNOW24, trim: '#d7d6d2', base: SLATE24, sashes: WIN24,
  sides: [
    { edges: [17], L: 10.3, x: [2.4, 7.4], bays: [{ x: 2.6, w: 3.4, hi: 3.4, lo: 0.3, kind: 'fashion', n: 2, m: 'metal#a5854f' }, { x: 7.4, w: 3.4, hi: 3.4, lo: 0.3, kind: 'fashion', n: 2, doors: [1], m: 'metal#a5854f' }] },
    ...[16, 15, 14].map((e, i) => { const L = [2.25, 1.8, 1.8][i]; return { edges: [e], L, x: [L / 2], rows: Object.fromEntries([1, 2, 3, 4, 5].map((k) => [k, { w: L - 0.35, sash: [2, 2] as Both }])), bays: [{ x: L / 2, w: L - 0.4, hi: 3.4, lo: i === 1 ? 0 : 0.3, kind: 'fashion' as const, n: 1, doors: i === 1 ? [0] : [], m: 'metal#a5854f' as Mat }] }; }),
    {
      edges: [13], L: 19.1, x: X24, bays: [...shops([X24[0], X24[1]], { w: 2.4, hi: 3.4, lo: 0.3, kind: 'fashion', n: 2, m: 'metal#a5854f' }), ...shops([X24[3], X24[4]], { w: 2.4, hi: 3.4, lo: 0.3, kind: 'jewelry', n: 2, m: 'metal#a5854f' })], holes: [{ x: X24[2], w: 2.0, lo: -1, hi: 3.4, as: 'door', m: 'sash#33363a', light: 'glass', ring: 0.1 }],
      draw: (q) => { for (const x of [X24[0], X24[1]]) letters(q, '#26282b', 'FÜRST', x, 2.85, 0.3, -0.13, 1.6, 0.004, false); const c = X24[2], o: Pt2[] = [[c - 5.6, 25.8], [c + 5.6, 25.8], [c + 5.6, 27.2], ...Array.from({ length: 13 }, (_, i): Pt2 => { const a = (i * Math.PI) / 12; return [c + Math.cos(a) * 4.6, 27.2 + Math.sin(a) * 2.4]; }), [c - 5.6, 27.2]]; q.prism(SNOW24, o, -0.6, 0.1); q.pane({ x: c, w: 5.6, lo: 23.75, hi: 25.45 }, 0.02, WIN24, 6, 2, 0.07); q.arc('sky#6f8191', c, 26.9, 0, 2.2, 0.1, 0.13, 0, Math.PI, 16); for (let k = 1; k < 6; k++) { const a = (k * Math.PI) / 6; q.limb(WIN24, [c, 26.9, 0.15], [c + Math.cos(a) * 2.2, 26.9 + Math.sin(a) * 2.2, 0.15], 0.035, 0.035, 4); } for (const s of [-1, 1]) q.box(SNOW24, c + s * 5.2 - 0.4, c + s * 5.2 + 0.4, 25.8, 28.2, -0.6, 0.2, true); },
    },
  ],
  rows: r24,
  members: [{ is: 'belt', y: [8.7, 9.0], d: 0.14 }, { is: 'belt', y: [12.55, 12.75], d: 0.12 }, { is: 'belt', y: [16.05, 16.25], d: 0.12 }, { is: 'belt', y: [19.55, 19.75], d: 0.12 }, { is: 'cornice', y: [23.0, 23.5], d: 0.3, under: 'none' }, { is: 'cornice', y: [25.7, 26.62], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- Johannesgasse 14, between Schellinggasse and Hegelgasse: cream stone round red fields, niches with balconies at the corners

const STONE14: Mat = '#c6beae', STONE14B: Mat = '#ccc5b6', RED14: Mat = '#ad8574', BR14: Mat = 'sash#4c3a34';
/** corner strip: two arched windows one over the other in frames with columns, balconies of balusters, a statue on each side */
function niche14(q: Part, L: number, statues: boolean): void {
  const c = L / 2, w = Math.min(1.35, L * 0.34), M = STONE14B;
  for (const [y0, hi] of [[10.0, 14.2], [15.6, 19.6]] as Both[]) { q.box(M, c - w - 0.55, c + w + 0.55, y0 - 0.35, y0 - 0.05, 0, 0.75, true); q.balustrade(M, c - w - 0.45, c + w + 0.45, y0 - 0.05, 0.85, 0.62, 0.24, 0.14); for (const s of [-1, 1]) { bracket(q, M, c + s * (w + 0.1), y0 - 1.1, y0 - 0.35, 0, 0.62, 0.3); q.column(M, c + s * (w * 0.5 + 0.5), 0.14, y0, hi - 0.1, 0.13, 10); if (statues) q.figure(M, c + s * (w + 0.42), y0 + 0.9, 0.5, 1.55, {}); } q.pane({ x: c, w, lo: y0 + 0.3, hi: hi - 0.5, arch: true }, 0.03, BR14, 2, 3, 0.07); hem(q, M, { x: c, w, lo: y0, hi: hi - 0.5, rise: w / 2 }, 0, 0.16, 0.08); ledge(q, M, c - w - 0.4, c + w + 0.4, 0, [[0, hi], [0.18, hi + 0.08], [0.3, hi + 0.25], [0, hi + 0.32]]); q.prism(M, [[c - w - 0.4, hi + 0.3], [c + w + 0.4, hi + 0.3], [c, hi + 0.85]], 0, 0.24); }
}
const strip14 = (edge: number, L: number, shop: boolean): Side => ({ edges: [edge], L, x: L > 3 ? [L / 2] : [], rows: L > 3 ? { 2: { bays: { 0: null } }, 3: { bays: { 0: null } } } : {}, bays: L > 3 ? [{ x: L / 2, w: 1.9, hi: 4.1, lo: 0.4, arch: true, kind: 'fashion' as const, n: 1, m: 'metal#5a2a26' as Mat }] : [], draw: (q: Part): void => { for (let k = 0; k < 22; k++) for (const s of [0, 1]) if (L > 3) q.box(STONE14, s ? L - 0.7 : 0, s ? L : 0.7, 9.8 + k * 0.55, 10.25 + k * 0.55, 0, 0.07); if (L > 3) niche14(q, L, L > 5); if (shop) letters(q, 'metal#6b5a3c', 'WALTER', L / 2, 4.85, 0.62, 0.12, L * 0.7, 0.08, false); } });
const long14 = (edges: number[], L: number, n: number, portal: number) => {
  const x = even(1.7, L - 1.7, n);
  return {
    edges, L, x, holes: [gate(x[portal], 2.0, 4.2)], bays: arcade(x.filter((_, i) => i !== portal), { w: 1.55, hi: 3.9, kind: 'fashion2', m: 'metal#5a2a26' }),
    draw: (q: Part): void => {
      // red fields between the windows, small round posts with vases on the balustrade
      const e = [0, ...x.slice(1).map((v, i) => (v + x[i]) / 2), L]; for (const [i, v] of e.entries()) { const w = i && i < e.length - 1 ? 0.52 : 0.3, a = Math.max(0, v - w), b = Math.min(L, v + w); for (const [lo, hi] of [[10.6, 14.4], [15.0, 18.2], [18.7, 20.9]]) q.box(RED14, a, b, lo, hi, 0, 0.015); } q.detail(0.16, () => q.balustrade(STONE14B, 0, L, 24.5, 0.85, 0.1, 0.42, 0.2)); q.box(STONE14B, 0, L, 25.22, 25.36, 0.0, 0.2, true); for (const v of e) { q.box(STONE14B, v - 0.26, v + 0.26, 24.5, 25.5, -0.2, 0.32, true); q.lathe(STONE14B, [[0.12, 25.5], [0.24, 25.8], [0.2, 26.1], [0.06, 26.25], [0, 26.4]], v, 0.06, 8); }
      // porch of columns over three storeys
      const c = x[portal]; for (const s of [-1, 1]) { q.column(STONE14B, c + s * 1.55, 0.55, 0.9, 4.9, 0.26, 12); q.box(STONE14B, c + s * 1.55 - 0.36, c + s * 1.55 + 0.36, -0.5, 0.9, 0, 0.9); for (const [a, b] of [[10.9, 13.9], [15.9, 18.0]]) q.column(STONE14B, c + s * 1.1, 0.55, a, b, 0.17, 10); } for (const y of [5.0, 9.9, 14.5]) { q.box(STONE14B, c - 2.0, c + 2.0, y, y + 0.35, 0, 0.95, true); if (y > 5) q.balustrade(STONE14B, c - 1.8, c + 1.8, y + 0.35, 0.8, 0.8, 0.25, 0.14); }
    },
  };
};
export const J14 = house({
  key: 'se14', shopNames: { 4: [[24.7, 'Haarstudio-Wien', 'hair']], 9: [[2, 'Mama Leone', 'restaurant']] }, house: 'r121001', photos: ['commons:Haus-Johannesgasse 14-01.jpg', 'commons:Johannesgasse 14.jpg', 'commons:Johannesgasse 14 Ansicht 2.jpg'],
  top: 24.5, foot: 5.3, wall: STONE14, trim: STONE14B, rough: STONE14, sashes: BR14, ground: { course: 0.52, len: 60, deep: 0.05, from: 1.0, to: 5.0, foot: [0.95, 0.09, '#a69e8e'] },
  sides: [long14([11], 20.6, 7, 3), strip14(13, 6.2, false), strip14(14, 6.1, false), { edges: [15], L: 1.6, x: [] }, long14([16, 17], 35.0, 11, 5), { edges: [18], L: 2.3, x: [] }, strip14(19, 4.0, true), { edges: [0], L: 1.9, x: [] }, { edges: [1], L: 1.6, x: [] }, long14([2, 3, 4], 23.1, 8, 4)],
  rows: [
    { y: [5.3, 9.6], w: 1.2, lo: 6.2, hi: 8.3, face: 'rough', course: 0.5, len: 1.1, deep: 0.04, frame: 0.12, sash: [2, 2] }, { y: [9.6, 14.6], w: 1.25, lo: 10.8, hi: 13.2, frame: 0.18, head: 'gable', frieze: 0.24, rise: 0.4, out: 0.32, apron: 'panel', sash: [2, 2] }, { y: [14.6, 18.4], w: 1.22, lo: 15.3, hi: 17.4, frame: 0.18, head: 'slab', frieze: 0.18, out: 0.28, sash: [2, 2] }, { y: [18.4, 24.5], w: 1.18, lo: 18.95, hi: 20.65, frame: 0.18, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [5.0, 5.5], d: 0.26, under: 'none' }, { is: 'cornice', y: [8.95, 9.65], d: 0.32, under: 'none' }, { is: 'belt', y: [14.55, 14.75], d: 0.1 }, { is: 'belt', y: [21.2, 21.4], d: 0.1 }, { is: 'cornice', y: [22.4, 24.52], d: 1.0, under: 'corbels', step: 0.9 }],
});

// ---------------------------------------------------------------- Schellinggasse 5, corner of Himmelpfortgasse 24: pale yellow, segments over the best storey

const CORN: Mat = '#cbc2a4', CORN2: Mat = '#d0c8ad', BR5: Mat = 'sash#544236';
const side5 = (edge: number, L: number, n: number, shopKind: Bay['kind'], door: number) => { const x = even(Math.min(1.7, L / 2 - 0.05), Math.max(L - 1.7, L / 2 + 0.05), n).slice(0, n); return { edges: [edge], L, x: n === 1 ? [L / 2] : x, bays: arcade((n === 1 ? [L / 2] : x).filter((_, i) => i !== door), { w: 1.6, hi: 3.9, kind: shopKind }), holes: door >= 0 ? [gate(x[door], 1.9, 4.0)] : [] }; };
const awn5 = { m: '#8d8271', d: 1.7, drop: 0.55, valance: 0.24, s: 'huth', ink: '#e0d8c4' };
export const C5 = house({
  key: 'se05', shopNames: { 0: [[5, 'Mama Kraft', 'restaurant']], 2: [[2.1, 'Mama & der Bulle', 'restaurant']], 3: [[24.7, 'Huth Gastwirtschaft', 'restaurant']] }, house: 'r2509773', photos: ['commons:Haus-Schellinggasse 5-01.jpg'],
  top: 25.35, foot: 5.0, wall: CORN, trim: CORN2, rough: CORN, sashes: BR5, ground: { course: 0.5, len: 60, deep: 0.05, from: 0.9, to: 4.8, foot: [0.85, 0.08, '#aaa187'] },
  sides: [side5(6, 5.3, 1, 'gift', -1), side5(4, 11.1, 3, 'restaurant', -1), side5(2, 5.4, 1, 'restaurant', -1), side5(0, 29.1, 9, 'restaurant', 4)],
  rows: [
    { y: [5.0, 9.6], w: 1.25, lo: 6.0, hi: 8.2, face: 'bands', course: 0.5, deep: 0.05, frame: 0.1, sill: true, sash: [2, 2] }, { y: [9.6, 14.4], w: 1.28, lo: 10.55, hi: 12.95, frame: 0.18, head: 'segment', frieze: 0.22, rise: 0.36, out: 0.32, sash: [2, 2] }, { y: [14.4, 18.4], w: 1.24, lo: 15.1, hi: 17.2, frame: 0.18, head: 'slab', frieze: 0.2, out: 0.28, sash: [2, 2] }, { y: [18.4, 25.35], w: 1.15, lo: 19.1, hi: 20.8, arch: true, frame: 0.16, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.8, 5.2], d: 0.22, under: 'none' }, { is: 'cornice', y: [9.1, 9.75], d: 0.32, under: 'teeth' }, { is: 'belt', y: [18.2, 18.42], d: 0.1 }, { is: 'cornice', y: [23.0, 25.37], d: 0.95, under: 'corbels', step: 0.8 }, { is: 'awning', line: 3, over: [4.6, 6.4], y: 4.3, awning: awn5 }, { is: 'awning', line: 3, over: [6.6, 8.4], y: 4.3, awning: awn5 }],
});

// ---------------------------------------------------------------- Hegelgasse 8, corner of Johannesgasse 27: nine axes, brown windows between blocks, segments above

const OAT8: Mat = '#c9c5b9', OAT8B: Mat = '#cfcbc0', X8a = even(1.7, 28.3, 9), X8b = even(1.7, 23.1, 8);
const side8 = (edge: number, L: number, x: number[], door: number) => ({
  edges: [edge], L, x, holes: [{ x: x[door], w: 2.4, lo: -1, hi: 4.3, arch: true, as: 'door' as const, m: 'sash#4a3627' as Mat, light: 'glass' as const, ring: 0.26, out: 0.12 }], bays: arcade(x.filter((_, i) => i !== door), { w: 1.8, hi: 4.0, kind: 'bank' }),
  draw: (q: Part): void => { const c = x[door]; for (const s of [-1, 1]) { q.pilaster(OAT8B, c + s * 1.75, 0.5, 0.9, 4.9, 0, 0.26); bracket(q, OAT8B, c + s * 1.75, 4.5, 5.4, 0.1, 0.6, 0.36); } const o = Array.from({ length: 11 }, (_, i): Pt2 => { const t = -1 + i / 5; return [c + t * 2.3, 5.75 + (1 - t * t) * 0.75]; }); q.prism(OAT8, [[c - 2.3, 5.6], [c + 2.3, 5.6], ...[...o].reverse()], 0, 0.3); for (let i = 0; i < 10; i++) q.limb(OAT8B, [...o[i], 0.5], [...o[i + 1], 0.5], 0.13, 0.13, 6); ledge(q, OAT8B, c - 2.3, c + 2.3, 0.1, [[0, 5.4], [0.4, 5.52], [0.5, 5.72], [0, 5.78]]); for (const v of x) { hem(q, OAT8B, { x: v, w: v === c ? 2.4 : 1.8, lo: 0, hi: v === c ? 4.3 : 4.0, rise: v === c ? 1.2 : 0.9 }, 0.1, 0.42, 0.1); for (const s of [-1, 1]) for (const y of [7.15, 8.2, 9.25]) q.box(OAT8B, v + s * 0.86 - 0.2, v + s * 0.86 + 0.2, y, y + 0.42, 0.04, 0.12); } },
});
export const G8 = house({
  key: 'se08', shopNames: { 0: [[13.3, 'Elissar', 'restaurant']], 1: [[16.1, 'Roo Bar', 'bar']] }, house: 'r2509766', photos: ['commons:Hegelgasse8.jpg'],
  top: 25.2, foot: 6.25, wall: OAT8, trim: OAT8B, rough: OAT8, sashes: 'sash#4d3a31', ground: { course: 0.5, len: 60, deep: 0.05, from: 0.9, to: 6.0, foot: [0.85, 0.09, '#a8a497'] },
  sides: [side8(1, 24.8, X8b, 4), side8(0, 30.0, X8a, 4)],
  rows: [
    { y: [6.25, 11.3], w: 1.35, lo: 7.0, hi: 9.75, face: 'bands', course: 0.52, deep: 0.05, frame: 0.06, sill: true, sash: [2, 2] }, { y: [11.3, 16.0], w: 1.3, lo: 12.3, hi: 14.6, frame: 0.18, head: 'slab', frieze: 0.26, out: 0.32, posts: 'pilasters', apron: 'panel', face: 'joints', course: 0.4, len: 60, sash: [2, 2] }, { y: [16.0, 20.2], w: 1.25, lo: 16.65, hi: 18.55, frame: 0.18, head: 'segment', frieze: 0.2, rise: 0.3, out: 0.28, apron: 'panel', face: 'joints', course: 0.4, len: 60, sash: [2, 2] }, { y: [20.2, 25.2], w: 1.15, lo: 20.6, hi: 21.95, frame: 0.12, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [5.95, 6.4], d: 0.24, under: 'none' }, { is: 'cornice', y: [10.7, 11.45], d: 0.36, under: 'teeth' }, { is: 'belt', y: [20.0, 20.24], d: 0.12 }, { is: 'cornice', y: [23.2, 25.22], d: 0.9, under: 'none' }],
});

// ---------------------------------------------------------------- Johannesgasse 16, corner of Hegelgasse 9: rose grey, balconies in the outer axes

const PINK16: Mat = '#c8bbb4', PINK16B: Mat = '#cec2bc', X16c = even(1.5, 12.3, 5), X16d = even(1.7, 25.1, 9);
const end16 = (edge: number, L: number) => ({ edges: [edge], L, x: [L / 2], bays: arcade([L / 2], { w: 1.8, hi: 3.9, kind: 'art' }), draw: (q: Part): void => { for (const y of [10.4, 15.0]) { const c = L / 2; q.box(PINK16B, c - 1.25, c + 1.25, y - 0.25, y, 0, 0.8, true); q.balustrade(PINK16B, c - 1.15, c + 1.15, y, 0.75, 0.68, 0.24, 0.12); for (const s of [-1, 1]) { bracket(q, PINK16B, c + s * 0.95, y - 0.95, y - 0.25, 0, 0.62, 0.28); q.column(PINK16B, c + s * 0.95, 0.5, y + 0.75, y + 2.9, 0.12, 8); } } } });
export const J16 = house({
  key: 'se09', house: 'r121002', photos: ['commons:Johannesgasse16.jpg'],
  top: 25.6, foot: 5.0, wall: PINK16, trim: PINK16B, rough: PINK16, sashes: 'sash#dad8d2', ground: { course: 0.5, len: 60, deep: 0.05, from: 0.9, to: 4.8, foot: [0.85, 0.08, '#a89890'] },
  sides: [end16(15, 4.4), { edges: [13], names: [[0.4, 'das Hegel', 'cafe']], L: 13.8, x: X16c, bays: arcade(X16c.filter((_, i) => i !== 2), { w: 1.6, hi: 3.7, kind: 'cafe' }), holes: [gate(X16c[2], 1.9, 3.9)] }, end16(11, 3.9), { edges: [10], names: [[4.2, 'Hotschiwu', 'food']], L: 26.8, x: X16d, bays: arcade(X16d.filter((_, i) => i !== 4), { w: 1.6, hi: 3.7, kind: 'cafe' }), holes: [gate(X16d[4], 1.9, 3.9)] }],
  rows: [
    { y: [5.0, 9.6], w: 1.25, lo: 6.0, hi: 8.2, face: 'rough', course: 0.5, len: 1.1, deep: 0.04, frame: 0.12, sash: [2, 2] }, { y: [9.6, 14.4], w: 1.25, lo: 10.75, hi: 13.0, frame: 0.16, head: 'slab', frieze: 0.22, out: 0.3, apron: 'balusters', posts: 'pilasters', sash: [2, 2] }, { y: [14.4, 18.8], w: 1.22, lo: 15.35, hi: 17.35, frame: 0.16, head: 'gable', frieze: 0.14, rise: 0.36, out: 0.28, sash: [2, 2] }, { y: [18.8, 25.6], w: 1.15, lo: 19.5, hi: 21.3, frame: 0.16, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.8, 5.2], d: 0.24, under: 'none' }, { is: 'cornice', y: [9.0, 9.7], d: 0.34, under: 'teeth' }, { is: 'belt', y: [18.6, 18.8], d: 0.1 }, { is: 'cornice', y: [23.4, 25.62], d: 0.95, under: 'corbels', step: 0.7 }, { is: 'awning', line: 1, over: [2.6, 4.4], y: 4.3, awning: { m: '#5e2229', d: 1.9, drop: 0.6, valance: 0.26, cut: 'scallops', s: 'Café Hegelhof', ink: '#e4dcc8' } }],
});

// ---------------------------------------------------------------- Weihburggasse 26, Palais Abensperg-Traun: grey stone, a round bay at the corner with two balconies

const GREY26: Mat = '#b9b5a9', GREY26B: Mat = '#c0bcb1', X26a = even(1.7, 20.9, 7), X26b = even(1.7, 31.1, 10), BR26: Mat = 'sash#51362f';
const pane26 = (xs: number[], door: number): Bay[] => xs.filter((_, i) => i !== door).map((x) => ({ x, w: 1.9, hi: 4.6, lo: 0.4, kind: 'fashion', n: 1, m: 'metal#9db0ad' }));
const round26 = (edge: number, L: number): Side => ({ edges: [edge], L, x: L > 1.45 ? [L / 2] : [], rows: { 1: { w: 1.0 }, 2: { w: 1.05, head: 'none' as const, posts: undefined, apron: undefined, frame: 0.08 }}, bays: [{ x: L / 2, w: L - 0.4, hi: 4.6, lo: 0.4, kind: 'fashion' as const, n: 1, m: 'metal#9db0ad' as Mat }], draw: (q: Part): void => { for (const y of [10.0, 15.3]) { q.box(GREY26B, -0.12, L + 0.12, y - 0.35, y, 0, 0.5, true); q.balustrade(GREY26B, 0, L, y, 0.8, 0.4, 0.24, 0.14); } } });
export const W26 = house({
  key: 'se26', shopNames: { 7: [[4.3, 'Wiener Aktionismus Museum', 'art']] }, house: 'r2468819', photos: ['commons:Abensperg-Traun Weihburgg 26.JPG', 'commons:Abensperg-Traun Portal Weihburgg 26.JPG', 'commons:Wien 01 Weihburggasse a.jpg'],
  top: 25.05, foot: 5.5, wall: GREY26, trim: GREY26B, rough: GREY26, sashes: BR26, ground: { course: 0.55, len: 60, deep: 0.05, from: 0.9, to: 5.3, foot: [0.85, 0.09, '#9d998e'] },
  sides: [
    { edges: [8], L: 22.6, x: X26a, bays: pane26(X26a, -1) },
    ...([[7, 1.55], [6, 1.5], [5, 1.35], [4, 1.5], [3, 1.6], [2, 2.0]] as Pt2[]).map(([e, L]) => round26(e, L)),
    {
      edges: [1], L: 32.8, x: X26b, bays: pane26(X26b, 5), holes: [gate(X26b[5], 1.9, 4.5, 'sash#4a2622')],
      draw: (q) => { const c = X26b[5]; for (const s of [-1, 1]) { q.pilaster(GREY26B, c + s * 1.5, 0.5, 0.9, 6.4, 0, 0.3); bracket(q, GREY26B, c + s * 1.5, 7.3, 9.1, 0, 1.2, 0.55); bracket(q, GREY26B, c + s * 3.0, 7.9, 9.1, 0, 1.1, 0.45); } q.box(GREY26B, c - 3.6, c + 3.6, 9.1, 9.45, 0, 1.35, true); q.balustrade(GREY26B, c - 3.5, c + 3.5, 9.45, 0.9, 1.2, 0.26, 0.16); mask(q, GREY26B, c, 5.0, 0.2, 0.5); },
    },
  ],
  rows: [
    { y: [5.5, 9.4], w: 1.15, lo: 6.3, hi: 8.2, face: 'rough', course: 0.5, len: 1.2, deep: 0.03, frame: 0.12, sash: [2, 2] }, { y: [9.4, 14.7], w: 1.35, lo: 10.65, hi: 13.1, frame: 0.14, head: 'segment', frieze: 0.24, rise: 0.38, out: 0.36, posts: 'columns', apron: 'balusters', sash: [2, 2] }, { y: [14.7, 19.4], lines: [0, 7], w: 1.25, lo: 15.6, hi: 17.8, frame: 0.18, head: 'slab', frieze: 0.22, out: 0.3, sash: [2, 2] }, { y: [19.4, 25.05], lines: [0, 7], w: 1.15, lo: 20.2, hi: 21.7, frame: 0.16, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [5.2, 5.65], d: 0.24, under: 'none' }, { is: 'cornice', y: [8.8, 9.45], d: 0.34, under: 'teeth' }, { is: 'belt', line: [0, 7], y: [19.2, 19.45], d: 0.14 }, { is: 'frieze', line: 7, y: [22.0, 22.8], motif: 'rosettes', step: 1.55 }, { is: 'frieze', line: 0, y: [22.0, 22.8], motif: 'rosettes', step: 1.55 }, { is: 'cornice', line: [0, 7], y: [23.0, 25.07], d: 1.0, under: 'corbels', step: 0.7 }],
});

// ---------------------------------------------------------------- Weihburggasse 23, corner of Seilerstätte 12: plain white, Missio on the cut corner

const PLAIN: Mat = '#cbc9c3', XM1 = even(1.7, 16.8, 6), XM2 = even(1.7, 20.1, 7);
const low = (xs: number[], kind: Bay['kind']): Bay[] => shops(xs, { w: 1.9, hi: 2.9, lo: 1.0, kind, n: 1, m: 'metal#d8d6cf' });
export const W23 = house({
  key: 'se23', house: 'r2499481', photos: ['commons:Missio Seilerstätte 12 - Weihburggasse 23.jpg', 'commons:Wien 01 Weihburggasse a.jpg'],
  top: 25.6, foot: 4.0, wall: PLAIN, trim: '#c3c0b8', sashes: 'sash#dfddd6', ground: { foot: [0.7, 0.04, '#a5a29a'] },
  sides: [
    { edges: [10], L: 18.5, x: XM1, bays: low([XM1[1], XM1[2], XM1[4], XM1[5]], 'gift'), holes: [{ x: XM1[3], w: 1.6, lo: -1, hi: 2.9, as: 'door', m: 'sash#6a6c6c', light: 'glass', ring: 0.08 }] },
    {
      edges: [9], L: 5.05, x: [1.7, 3.35], bays: [{ x: 2.52, w: 2.6, hi: 3.1, kind: 'gift', n: 3, doors: [0, 1, 2], m: 'metal#d8d6cf' }], rows: { 1: { bays: { 0: null, 1: null } }, 2: { bays: { 0: null, 1: null } } },
      draw: (q) => { q.box('#dcdad3', 1.05, 4.0, 3.15, 4.4, 0, 0.12); letters(q, '#b5342d', 'missio', 2.52, 3.95, 0.72, 0.125, 2.3, 0.02, false); letters(q, '#4a4a48', 'PÄPSTLICHE MISSIONSWERKE', 2.52, 3.38, 0.17, 0.125, 2.3, 0.008, false); q.box('#c5bfb4', 0.95, 4.1, 4.75, 9.4, 0, 0.05); q.box('#a34a3f', 1.1, 3.95, 4.9, 7.6, 0.05, 0.055); letters(q, '#e4dfd3', 'missio', 2.52, 6.25, 0.6, 0.056, 2.0, 0.002, false); letters(q, '#a5362f', 'God loves', 2.2, 8.95, 0.36, 0.055, 1.6, 0.002); letters(q, '#3a3a38', 'you and me.', 3.0, 8.6, 0.22, 0.055, 1.2, 0.002); },
    },
    { edges: [8], L: 21.8, x: XM2, bays: low([XM2[0], XM2[1], XM2[3], XM2[4], XM2[6]], 'gift'), holes: [{ x: XM2[2], w: 1.6, lo: -1, hi: 2.9, as: 'door', m: 'sash#6a6c6c', light: 'glass', ring: 0.08 }] },
  ],
  rows: ([[4.0, 6.9], [6.9, 10.2], [10.2, 13.3], [13.3, 16.4], [16.4, 19.5], [19.5, 25.6]] as Pt2[]).map((y, i): FrontRow => ({ y, w: 1.45, lo: y[0] + (i === 1 ? 0.6 : 0.85), hi: y[0] + 2.5, frame: 0.09, sash: [2, 1], rail: i === 1 })),
  members: [{ is: 'belt', y: [10.0, 10.3], d: 0.16 }, { is: 'cornice', y: [24.9, 25.62], d: 0.6, under: 'none' }],
});

// ---------------------------------------------------------------- Weihburggasse 27: the low pavilion of the gunsmith Springer

const CONC: Mat = '#b7b4ae', GRIT: Mat = '#a59a8c';
export const W27 = house({
  key: 'se27', house: 'context-300', photos: ['commons:Weihburggasse 27.jpg', 'commons:Wien 01 Weihburggasse a.jpg'],
  top: 6.3, foot: 6.0, wall: '#c9c8c5', trim: CONC, base: GRIT, sashes: 'metal#5b3a30',
  sides: [{
    edges: [3], L: 22.3, x: [], holes: [{ x: 10.0, w: 19.4, lo: -1, hi: 5.6, as: 'none', open: true, ring: 0 }],
    draw: (q, L) => {
      const n = 9, a = 0.3, u = 19.4 / n, B: Mat = 'metal#4b2f27'; for (let i = 0; i < n; i++) { const [l, r] = [a + i * u + 0.17, a + (i + 1) * u - 0.17]; q.box(GRIT, l, r, 3.1, 4.15, -0.2, -0.08); q.shop(i === 3 ? 'men' : (['books', 'men', 'fashion', 'gift'] as const)[i % 4], l, r, i === 3 || i === 4 ? 0.03 : 0.35, 3.05, -0.2, { frame: B, unit: [a, a + 19.4], door: i === 3 || i === 4 }); q.box(CONC, l, r, -0.6, 0.35, -0.24, -0.1); q.pane({ x: (l + r) / 2, w: r - l, lo: 4.2, hi: 5.55 }, -0.18, B, 1, 0, 0.09); }
      for (let i = 0; i <= n; i++) q.box('#c4c3bf', a + i * u - 0.17, a + i * u + 0.17, -0.6, 5.65, -0.25, 0.1); q.box('#6f3a30', 6.6, 13.2, 3.25, 4.0, -0.05, 0.16, true); letters(q, '#c9a878', "JOH. SPRINGER'S ERBEN", 9.9, 3.63, 0.44, 0.165, 6.0, 0.02);
      q.box('metal#8b8d8b', -0.3, L + 0.3, 5.85, 6.12, -1.0, 0.55, true); q.detail(0.1, () => { for (let k = 0; k < 74; k++) q.box('#a09482', -0.1 + k * 0.3, 0.06 + k * 0.3, 6.2, 7.15, 0.05, 0.14, true); }); q.box('#a09482', -0.2, L + 0.2, 7.1, 7.22, 0.02, 0.17, true);
    },
  }],
  rows: [{ y: [6.0, 6.3], at: [] }],
  members: [],
});


// ---------------------------------------------------------------- Schellinggasse 3, corner of Himmelpfortgasse 27: cream, a round corner that goes up through all storeys

const MILK: Mat = '#cbc7ba', MILK2: Mat = '#d1cdc1', X3s = even(1.6, 24.0, 9), X3h = even(1.7, 18.3, 7);
const tight = (edge: number, L: number, window: boolean): Side => ({ edges: [edge], L, x: window ? [L / 2] : [], rows: Object.fromEntries([1, 2, 3, 4].map((k) => [k, { w: 1.0, head: 'none' as const, posts: undefined }])), bays: window ? [{ x: L / 2, w: L - 0.45, hi: 3.7, lo: 0.6, kind: 'restaurant', n: 1, m: 'metal#2f3330' }] : [], draw: (q) => { for (const y of [9.75, 14.6, 18.9]) ledge(q, MILK2, -0.05, L + 0.05, 0, [[0, y - 0.1], [0.18, y], [0.26, y + 0.2], [0, y + 0.28]]); if (window) q.balustrade(MILK2, 0.1, L - 0.1, 10.05, 0.7, 0.12, 0.22, 0.12); } });
export const C3 = house({
  key: 'se03', house: 'context-308', photos: ['commons:Haus-Schellinggasse 3-01.jpg'],
  top: 24.4, foot: 4.9, wall: MILK, trim: MILK2, rough: MILK, sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.05, from: 0.8, to: 4.7, foot: [0.75, 0.08, '#a5a195'] },
  sides: [
    { edges: [0], names: [[3.6, 'Nagano', 'restaurant']], L: 25.6, x: X3s, bays: shops(X3s.filter((_, i) => i !== 4), { w: 1.7, hi: 3.7, lo: 0.6, kind: 'bar', n: 1, m: 'metal#3b2c28' }), holes: [gate(X3s[4], 1.8, 3.9)], draw: (q) => { const c = X3s[4]; q.box(MILK2, c - 2.2, c + 2.2, 9.5, 9.8, 0, 1.05, true); q.balustrade(MILK2, c - 2.1, c + 2.1, 9.8, 0.8, 0.9, 0.26, 0.16); for (const s of [-1, 0, 1]) bracket(q, MILK2, c + s * 1.7, 8.5, 9.5, 0, 0.9, 0.34); q.on([X3s[7] + 1.3, 0.2], [X3s[7] + 1.3, 1.0], (p, l) => { p.box('#2d4a3c', 0, l, 5.2, 8.6, -0.06, 0.06, true); for (let k = 0; k < 4; k++) p.arc('#d8d2bf', l / 2, 8.05 - k * 0.8, 0.12, 0.24, 0.06, 0.075, k, k + Math.PI * 1.5, 9); }); } },
    tight(1, 1.9, true), tight(2, 1.8, true), tight(3, 1.4, false), tight(4, 1.3, false), tight(5, 1.6, true),
    { edges: [6], names: [[15, 'Chuan', 'restaurant']], L: 19.9, x: X3h, bays: shops([X3h[0], X3h[1], X3h[2], X3h[4], X3h[5], X3h[6]], { w: 1.8, hi: 3.7, lo: 0.6, kind: 'restaurant', n: 1, m: 'metal#5b2a27' }), holes: [gate(X3h[3], 1.8, 3.9)] },
  ],
  rows: [
    { y: [4.9, 9.4], w: 1.2, lo: 5.9, hi: 8.1, face: 'rough', course: 0.5, len: 1.1, deep: 0.04, frame: 0.1, sash: [2, 2] }, { y: [9.4, 14.2], w: 1.22, lo: 10.6, hi: 12.8, frame: 0.16, head: 'gable', frieze: 0.2, rise: 0.36, out: 0.3, apron: 'balusters', sash: [2, 2] },
    { y: [14.2, 18.6], w: 1.2, lo: 14.95, hi: 17.0, frame: 0.16, head: 'slab', frieze: 0.18, out: 0.26, sash: [2, 2] }, { y: [18.6, 24.4], w: 1.12, lo: 19.4, hi: 21.0, frame: 0.1, posts: 'pilasters', sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.6, 5.05], d: 0.26, under: 'none' }, { is: 'cornice', y: [8.9, 9.5], d: 0.3, under: 'none' }, { is: 'belt', y: [18.4, 18.62], d: 0.12 }, { is: 'cornice', y: [22.6, 24.42], d: 0.9, under: 'corbels', step: 0.7 }],
});

// ---------------------------------------------------------------- Hegelgasse 5, corner of Himmelpfortgasse 28: sand yellow blocks, tall lit arches, gables on scrolls

const SAND5: Mat = '#c8bea5', SAND5B: Mat = '#cec5ae', X5h = even(1.7, 21.8, 8), X5g = even(1.7, 25.8, 9);
const side5h = (edge: number, L: number, x: number[], door: number, balcony: boolean): Side => ({
  edges: [edge], L, x, bays: arcade(x.filter((_, i) => i !== door), { w: 1.75, hi: 4.35, kind: 'fashion', m: 'metal#d3cdbb' }), holes: [gate(x[door], 1.9, 4.35)],
  draw: (q) => { for (const v of x) { hem(q, SAND5B, { x: v, w: v === x[door] ? 1.9 : 1.75, lo: 0, hi: 4.35, rise: v === x[door] ? 0.95 : 0.875 }, 0.05, 0.34, 0.08); q.box(SAND5B, v - 0.16, v + 0.16, 4.35, 4.85, 0, 0.16); } if (balcony) { const [a, b] = [x[3] - 1.1, x[5] + 1.1]; q.box(SAND5B, a, b, 9.65, 9.95, 0, 1.0, true); rails(q, IRON, a + 0.05, b - 0.05, 9.95, 0.9, 0.95, 0.17, 0.045); for (const v of [x[3], x[4], x[5]]) for (const s of [-1, 1]) bracket(q, SAND5B, v + s * 0.75, 8.7, 9.65, 0, 0.85, 0.3); } },
});
export const G5 = house({
  key: 'se07', shopNames: { 1: [[7.7, 'Color House Vienna', 'hair']] }, house: 'context-342', photos: ['commons:Hegelgasse5.jpg'],
  top: 25.5, foot: 5.4, wall: SAND5, trim: SAND5B, rough: SAND5, sashes: WHITE, ground: { course: 0.52, len: 1.3, deep: 0.05, from: 0.9, to: 5.2, foot: [0.85, 0.08, '#a79d85'] },
  sides: [side5h(11, 23.5, X5h, 5, false), side5h(0, 27.5, X5g, 7, true)],
  rows: [
    { y: [5.4, 9.8], w: 1.25, lo: 6.3, hi: 8.4, face: 'rough', course: 0.5, len: 1.2, deep: 0.05, frame: 0.08, sash: [2, 2] }, { y: [9.8, 14.8], w: 1.25, lo: 10.95, hi: 13.25, frame: 0.16, head: 'gable', frieze: 0.22, rise: 0.4, out: 0.34, apron: 'balusters', sash: [2, 2] },
    { y: [14.8, 19.4], w: 1.22, lo: 15.6, hi: 17.7, frame: 0.16, head: 'slab', frieze: 0.24, out: 0.3, sash: [2, 2] }, { y: [19.4, 25.5], w: 1.12, lo: 19.95, hi: 21.6, arch: true, frame: 0.14, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [5.1, 5.55], d: 0.28, under: 'none' }, { is: 'cornice', y: [9.2, 9.95], d: 0.36, under: 'teeth' }, { is: 'belt', y: [19.1, 19.4], d: 0.14 }, { is: 'cornice', y: [23.6, 25.52], d: 0.95, under: 'corbels', step: 0.75 }, { is: 'quoins', line: 0, at: [-1, 8], y: [10.0, 23.2], w: 0.85, d: 0.09, h: 0.5 }, { is: 'quoins', line: 1, at: [-1, 9], y: [10.0, 23.2], w: 0.85, d: 0.09, h: 0.5 }],
});

// ---------------------------------------------------------------- Weihburggasse 30, corner of Hegelgasse 2: dark yellow stone, pilasters between the windows, a round turret on the corner

const UMBRA: Mat = '#b3a27f', UMBRA2: Mat = '#bbab89', X30h = even(1.7, 27.2, 9), X30w = even(3.2, 19.6, 6);
const side30 = (edges: number[], L: number, x: number[], door: number): Side => ({
  edges, L, x, holes: [gate(x[door], 1.9, 4.5), ...same<Hole>(x.filter((_, i) => i !== door), { w: 1.3, lo: 1.9, hi: 4.1, as: 'sash', m: WHITE, ring: 0.12, sill: true, wedge: 0 }), ...same<Hole>(x.filter((_, i) => i !== door), { w: 1.2, lo: 0.3, hi: 1.15, as: 'slot' })],
  draw: (q) => { const c = x[door]; for (const s of [-1, 1]) { q.box(UMBRA2, c + s * 1.5 - 0.36, c + s * 1.5 + 0.36, -0.5, 1.2, 0, 0.95); q.column(UMBRA2, c + s * 1.5, 0.56, 1.2, 5.0, 0.26, 12); } q.box(UMBRA2, c - 2.1, c + 2.1, 5.0, 5.4, 0, 1.0, true); q.balustrade(UMBRA2, c - 2.0, c + 2.0, 5.4, 0.8, 0.85, 0.26, 0.16); },
});
export const W30 = house({
  key: 'se30', house: 'context-305', photos: ['commons:Weihburggasse 30-IMG 1956a.jpg', 'commons:Haus-Weihburggasse 30-01.jpg'],
  top: 24.7, foot: 5.2, wall: UMBRA, trim: UMBRA2, rough: UMBRA, sashes: WHITE, ground: { course: 0.52, len: 1.2, deep: 0.06, from: 1.55, to: 5.0, foot: [1.5, 0.1, '#9a8b6d'] },
  sides: [
    side30([4, 5, 6], 29.1, X30h, 1),
    {
      edges: [7, 8], L: 1.4, x: [],
      draw: (q, L) => {
        // turret of three quarters of a circle on brackets, a window to each side in every storey
        const c = L / 2, r = 1.75, f = Array.from({ length: 11 }, (_, i): Pt2 => { const a = Math.PI * (1.18 - (i * 1.36) / 10); return [c + Math.cos(a) * r, 0.35 + Math.sin(a) * r]; }); for (let i = 0; i < 10; i++) q.on(f[i], f[i + 1], (p, l) => { p.flat(UMBRA, 0, l, 5.6, 25.6, 0); if (i % 3 === 1 || i === 5) for (const [lo, hi] of [[6.2, 8.3], [10.8, 13.1], [15.4, 17.4], [19.8, 21.4]]) { p.pane({ x: l / 2, w: l - 0.06, lo, hi }, 0.03, WHITE, 1, 2, 0.05); p.box(UMBRA2, 0, l, hi, hi + 0.18, 0, 0.09); p.box(UMBRA2, 0, l, lo - 0.14, lo, 0, 0.1); } });
        q.run(f, [[-1.5, 4.3], [-0.9, 4.5], [-0.35, 5.0], [0.05, 5.5], [0.12, 5.6], [0, 5.75]], UMBRA2); for (const y of [9.6, 14.5, 18.9]) q.run(f, [[0, y - 0.1], [0.2, y], [0.3, y + 0.22], [0, y + 0.3]], UMBRA2); q.run(f, [[0, 23.6], [0.2, 23.8], [0.6, 24.6], [0.7, 24.9], [0.1, 25.0], [0.1, 25.7], [0.3, 25.85], [-1.6, 25.9]], UMBRA2);
      },
    },
    side30([9, 10, 11, 12, 13, 14, 15], 21.2, X30w, 4),
  ],
  rows: [
    { y: [5.2, 9.4], w: 1.25, lo: 6.2, hi: 8.3, face: 'bands', course: 0.5, deep: 0.05, frame: 0.12, sash: [2, 2] }, { y: [9.4, 14.3], w: 1.3, lo: 10.7, hi: 13.0, frame: 0.12, posts: 'pilasters', head: 'gable', frieze: 0.24, rise: 0.38, out: 0.34, apron: 'balusters', sash: [2, 2] },
    { y: [14.3, 18.8], w: 1.25, lo: 15.3, hi: 17.4, frame: 0.12, posts: 'pilasters', head: 'slab', frieze: 0.22, out: 0.3, sash: [2, 2] }, { y: [18.8, 24.7], w: 1.15, lo: 19.7, hi: 21.3, frame: 0.14, posts: 'pilasters', sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.95, 5.4], d: 0.3, under: 'none' }, { is: 'cornice', y: [9.0, 9.7], d: 0.36, under: 'teeth' }, { is: 'belt', y: [18.6, 18.85], d: 0.16 }, { is: 'cornice', y: [22.6, 24.72], d: 1.05, under: 'corbels', step: 0.7 }],
});

import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import type { Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { sprig } from './opernPieces';
import { archway, OAK, pil, terrace } from './ringPieces';
import { grate } from './schillerPieces';
import { eaves, even, house, pipe, type Bay } from './viertelKit';
import { B5, CL3, corner5, dress3, dress5, R5, round3, rows5, S3, S5, W3, W5 } from './westPieces';

/** Elisabethstraße 17, 24 and 26 between Eschenbachgasse and Babenbergerstraße: the other halves of the green block and of the rose one. After photographs of Commons, see photos.md. */

const BLK: Mat = 'metal#2b2b2b', WHT: Mat = 'sash#d5d6d3';
const stone3 = (q: Part, x: number): void => terrace(q, S3, x - 1.9, x + 1.9, 5.15, 0.95, [x - 1.5, x + 1.5], { drop: 0.7, w: 0.32, rail: 'stone', h: 0.88 });
const rows3 = plainRow([[5.0, 9.4, 6.15, 8.45], [9.4, 13.9, 10.55, 12.75], [13.9, 17.85, 14.8, 16.8], [17.85, 25.0, 18.65, 20.45]], { w: 1.25, frame: 0.1, sash: [2, 3], sill: true }, [{ frame: 0 }, { frame: 0 }, { frame: 0.14 }, { frame: 0.14, w: 1.15 }]);
const ledges3 = [{ is: 'cornice' as const, y: [4.78, 5.18] as [number, number], d: 0.22, under: 'none' as const }, { is: 'belt' as const, y: [9.55, 9.8] as [number, number], d: 0.2 }, { is: 'belt' as const, y: [13.92, 14.08] as [number, number], d: 0.18 }, { is: 'belt' as const, y: [17.9, 18.08] as [number, number], d: 0.18 }, { is: 'belt' as const, y: [21.4, 21.54] as [number, number], d: 0.14 }, { is: 'cornice' as const, y: [22.5, 23.2] as [number, number], d: 0.95, under: 'none' as const }];
const arch3 = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.75, lo: 0.6, hi: 3.7, arch: true, as: 'shop', kind: 'restaurant', m: BLK, ring: 0, wedge: 0, cols: 2, ...o });

// ---------------------------------------------------------------- no. 24, corner of Eschenbachgasse: the green house with smooth cream walls below, balconies of iron before the cut corner

const X24a = [3.05, ...even(8.3, 18.8, 4), 23.9], X24b = [3.4, ...even(8.3, 20.9, 5)];
const seat = (q: Part, x: number, y: number, half: number): void => { for (const s of [-1, 1]) bracket(q, S3, x + s * (half - 0.25), y - 0.75, y - 0.2, 0, 0.62, 0.2); q.box(S3, x - half - 0.06, x + half + 0.06, y - 0.2, y, 0, 0.82, true); grate(q, x - half, x + half, y, 0.92, 0.72); for (const s of [-1, 1]) q.on([x + s * half, 0], [x + s * half, 0.72], (p, l) => grate(p, 0, l, y, 0.92, 0)); };
export const El24 = house({
  key: 'elb24', house: 'context-171', photos: ['commons:Elisabethstraße 03.JPG'], top: 25.0, foot: 5.0, wall: W3, trim: S3, rough: W3, base: '#cdc6b0', sashes: WHT, ground: { foot: [0.45, 0.05, '#a39b86'] },
  sides: [
    { edges: [3, 4, 5, 6], L: 27.32, x: X24a, out: [[-1, 0.5, 0.1], [4.5, 6, 0.1]], rows: round3([0, 5]), holes: X24a.map((x, i): Hole => (i === 0 ? { x, w: 2.1, lo: -1, hi: 4.1, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.16, wedge: 0, deep: 0.5 } : arch3(x, i < 4 ? { as: 'sash', m: WHT, lo: 1.1, rows: 3 } : { kind: 'art' }))), draw: (q, L) => { dress3(q, L, X24a, [[X24a[0], 0, 6.0], [X24a[5], 20.7, L]]); stone3(q, X24a[0]); stone3(q, X24a[5]); pipe(q, 0.14, 21.6); } },
    { edges: [7], L: 3.33, x: [1.66], out: [[-1, 1, 0.1]], rows: round3([0]), holes: [{ x: 1.66, w: 1.8, lo: -1, hi: 3.6, arch: true, as: 'glazed', kind: 'art', m: 'metal#d3d1ca', ring: 0, wedge: 0 }], draw: (q, L) => { dress3(q, L, [1.66], [[1.66, 0, L, true]]); for (const y of [5.35, 9.85, 14.1]) seat(q, 1.66, y, 0.85); } },
    { edges: [8, 9], L: 22.87, x: X24b, out: [[-1, 0.5, 0.1]], rows: round3([0]), names: [[3.1, 'Galerie Steinek', 'art'], [14.6, 'Ganesha', 'restaurant']], holes: X24b.map((x, i) => (i === 0 ? arch3(x, { w: 2.0, kind: 'art', lo: 0.9 }) : i === 1 ? arch3(x, { kind: 'art' }) : i === 2 ? arch3(x, { as: 'door', lo: -1, m: OAK, light: 'glass', deep: 0.45 }) : arch3(x, i === 3 ? { as: 'glazed', lo: -1 } : {}))), draw: (q, L) => { dress3(q, L, X24b, [[X24b[0], 0, 6.3]]); stone3(q, X24b[0]); for (const x of [9.9, 16.2]) { q.box('iron#26282b', x - 0.03, x + 0.03, 3.0, 3.3, 0, 0.3); q.box('#d9cfae', x - 0.13, x + 0.13, 2.72, 3.05, 0.2, 0.46, true); } pipe(q, L - 0.14, 21.6); } },
  ],
  rows: rows3, members: ledges3,
});

// ---------------------------------------------------------------- no. 26, corner of Babenbergerstraße: the same above, below it the shop with grey boards round the cut corner, brass between its panes

const X26a = [...even(1.9, 15.6, 5), 20.95], X26c = [3.4, ...even(8.6, 29.0, 7)], BRA: Mat = 'metal#8d8262';
const corner26 = (x: number, w: number, o: Partial<Bay> = {}): Bay => ({ x, w, hi: 4.15, lo: 0.45, kind: 'books', m: BRA, bm: '#5d5b58', ink: '#d9d7cf', bh: 0.95, board: ' ', ...o });
export const El26 = house({
  key: 'elb26', house: 'context-172', photos: ['commons:Babenbergerstraße 03.JPG', 'commons:Elisabethstraße 04.JPG'], top: 25.0, foot: 5.0, wall: W3, trim: S3, rough: W3, base: CL3, sashes: WHT, ground: { foot: [0.45, 0.05, '#97927f'], course: 0.5, len: 60, deep: 0.015, from: 0.45, to: 4.5 },
  sides: [
    { edges: [0], L: 24.39, x: X26a, out: [[4.5, 6, 0.1]], rows: round3([5]), names: [[2.7, 'Schimarik', 'beauty'], [12.2, 'Crepe & Waffles paradise', 'cafe']], holes: [], bays: [{ x: 2.6, w: 4.4, hi: 4.2, lo: 0.4, kind: 'beauty', m: BLK, n: 4, doors: [1] }, { x: 7.7, w: 4.4, hi: 4.2, lo: 0.4, kind: 'gift', m: 'metal#3b4a3d', n: 4, doors: [2], board: ' ', bm: '#35433a', bh: 0.8 }, { x: 13.4, w: 5.6, hi: 4.2, lo: 0.4, kind: 'cafe', m: BLK, n: 4, doors: [1] }, corner26(20.95, 5.6, { n: 4 })], draw: (q, L) => { dress3(q, L, X26a, [[X26a[5], 17.4, L]]); stone3(q, X26a[5]); for (const [k, s] of [-1.4, 0, 1.4].entries()) q.box(k === 1 ? '#7d2f2c' : '#d6d4cd', 20.95 + s - 0.5, 20.95 + s + 0.5, 3.3, 3.34, -0.14, -0.08); pipe(q, 0.14, 21.6); } },
    { edges: [1], L: 3.14, x: [1.57], out: [[-1, 1, 0.1]], rows: round3([0]), names: [[0.9, 'Vinyl', 'books']], holes: [], bays: [corner26(1.57, 2.7, { n: 2, doors: [1], board: undefined })], draw: (q, L) => dress3(q, L, [1.57], [[1.57, 0, L, true]]) },
    { edges: [2], L: 30.77, x: X26c, out: [[-1, 0.5, 0.1]], rows: round3([0]), names: [[27.9, 'Pane è Cafe', 'cafe']], bays: [corner26(1.75, 2.9, { n: 2 })], holes: [arch3(4.9, { w: 1.4, as: 'sash', m: WHT, rows: 3, lo: 1.0, hi: 3.55 }), ...X26c.slice(1).map((x, i): Hole => (i === 4 ? { x, w: 2.0, lo: -1, hi: 4.1, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.16, wedge: 0.4, deep: 0.5 } : i > 4 ? arch3(x, { kind: 'cafe', ring: 0.1, wedge: 0.4, ...(i === 6 ? {} : { as: 'glazed', lo: -1 }) }) : arch3(x, { as: 'sash', m: WHT, lo: 1.0, hi: 3.55, w: 1.5, rows: 3, ring: 0.1, wedge: 0.4 })))], draw: (q, L) => { dress3(q, L, X26c, [[X26c[0], 0, 6.2]]); stone3(q, X26c[0]); pipe(q, L - 0.14, 21.6); } },
  ],
  rows: rows3, members: ledges3,
});

// ---------------------------------------------------------------- no. 17, corner of Babenbergerstraße: rose plaster, balconies one over the other on the cut corner between broad pilasters, round arches with shells over them

const X17a = [...even(1.55, 27.55, 10)], X17b = even(2.35, 13.2, 5), ORN: Mat = S5;
const arch17 = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.95, lo: 0.75, hi: 4.0, arch: true, as: 'shop', kind: 'art', m: 'sash#3f2d29', ring: 0.13, wedge: 0, cols: 2, ...o });
const shells = (q: Part, xs: number[]): void => { for (const x of xs) { q.prism(ORN, [[x - 0.13, 3.98], [x + 0.13, 3.98], [x + 0.2, 4.66], [x - 0.2, 4.66]], 0, 0.2); sprig(q, ORN, x, 4.28, 1.3, 0.42, 0.06); } };
const pier17 = (q: Part, x: number, w: number): void => { for (const [a, b] of [[5.4, 9.1], [9.8, 13.4], [14.1, 17.5], [18.2, 21.7]]) pil(q, S5, x, w, a, b, 0.14, { flutes: false }); q.box('#d8d3c8', x - w / 2 - 0.06, x + w / 2 + 0.06, 0.5, 4.84, 0, 0.12); q.detail(0.08, () => { for (let k = 0; k < 12; k++) q.box('#d8d3c8', x - w / 2 - 0.1, x + w / 2 + 0.1, 0.52 + k * 0.36, 0.82 + k * 0.36, 0, 0.16, true); }); for (const s of [-0.5, 0.5]) bracket(q, S5, x + s * w * 0.9, 22.95, 24.4, 0, 0.72, 0.26); };
export const El17 = house({
  key: 'elb17', house: 'context-481', photos: ['commons:Elisabethstraße 04.JPG', 'commons:Babenbergerstraße 04.JPG', 'commons:Babenbergerstraße 05.JPG'], top: 25.6, foot: 5.0, wall: W5, trim: S5, rough: R5, base: '#c9bdb0', sashes: B5, ground: { foot: [0.62, 0.08, '#a79f93'] },
  sides: [
    { edges: [22], L: 28.91, x: X17a, holes: X17a.map((x, i) => arch17(x, i === 3 ? { as: 'door', lo: -1, m: OAK, light: 'glass', deep: 0.5 } : i > 6 ? { kind: 'restaurant' } : i === 5 ? { as: 'glazed', lo: -1 } : {})), draw: (q, L) => { dress5(q, L, X17a, 22.2); shells(q, X17a); eaves(q, L, 25.6, 0.9, 0.35, -0.9, 'metal#7d9088'); pipe(q, 0.12, 24.0); } },
    { edges: [0], L: 0.86, x: [], holes: [], draw: (q, L) => { corner5(q, L); pier17(q, L / 2, 0.56); } },
    { edges: [1], L: 2.78, x: [1.39], rise: [[0, 25.87, 1.31, 26.3, 'metal#7c8081'], [1.31, 26.3, 2.78, 25.76, 'metal#7c8081']], holes: [{ x: 1.39, w: 1.9, lo: -1, hi: 4.0, arch: true, as: 'glazed', kind: 'restaurant', m: 'sash#3f2d29', ring: 0.13, wedge: 0 }], draw: (q, L) => { dress5(q, L, [1.39], 22.2); archway(q, S5, 1.39, 1.9, 4.0, { rim: 0.13, d: 0.08 }); for (const y of [5.32, 9.86, 14.12]) terrace(q, S5, 0.18, L - 0.18, y, 0.85, [0.5, L - 0.5], { drop: 0.5, w: 0.26, rail: 'stone', h: 0.74 }); eaves(q, L, 25.6, 0.9, 0.35, -0.9, 'metal#7d9088'); } },
    { edges: [2, 3, 4], L: 1.36, x: [], holes: [], draw: (q, L) => { corner5(q, 0.7); pier17(q, L / 2, 0.8); eaves(q, L, 25.6, 0.9, 0.35, -0.9, 'metal#7d9088'); } },
    { edges: [5], L: 14.64, x: X17b, names: [[0.4, 'SiL', 'restaurant'], [12.7, 'MiloSun Asian Kitchen', 'restaurant']], holes: X17b.map((x, i) => arch17(x, { kind: 'restaurant', ...(i === 1 || i === 4 ? { as: 'glazed', lo: -1 } : {}) })), draw: (q, L) => { dress5(q, L, X17b, 22.2); shells(q, X17b); eaves(q, L, 25.6, 0.9, 0.35, -0.9, 'metal#7d9088'); pipe(q, L - 0.12, 24.0); } },
  ],
  rows: rows5([], 25.6),
  members: [{ is: 'cornice', y: [4.85, 5.2], d: 0.24, under: 'none' }, { is: 'belt', y: [9.3, 9.55], d: 0.2 }, { is: 'belt', y: [13.62, 13.85], d: 0.18 }, { is: 'belt', y: [17.7, 17.92], d: 0.18 }, { is: 'belt', y: [22.0, 22.25], d: 0.18 }, { is: 'cornice', y: [24.6, 25.6], d: 1.0, under: 'none' }],
});

import { Part } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { S } from './grillparzerstrasseA';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, bay, consoles, house, passageDoor, run, shelf, type Band, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { deck, parapet, type Dress } from './textilKit';

/** Grillparzerstraße 7: grey ashlar, two rows of windows below in rough blocks, porch of two worn columns, gables, then segments, then straight hoods; a bay of two storeys with small columns near the corner. The front to the Rathausstraße is drawn in the same manner, no photograph shows it. */
const M = { wall: '#b9b7b0', trim: '#bfbbb2', low: '#8e8a82', join: '#706c65', belt: '#a39c8c', foot: '#837f78', shade: '#97948d', black: '#55524d', worn: '#aaa59c', sash: 'sash#6d5748', wood: 'sash#3a2b24' };
const LN = 26.08, LW = 28.61, XN = [1.8, 4.92, 8.06, 11.2, 14.35, 17.49, 22.45], XW = run(2.4, 26.2, 8), GATE = 9.62, POSTS = [7.98, 11.25], BAY = 22.5;
const D1: Dress = { h: 0.55, lo: 8.9, hi: 11.0, f: [0.16, 0.08], con: 0.55, fz: 0.36, top: 11.75, out: 0.4, rise: 0.5, field: M.shade, eave: 1.16, stand: 0.84 };
const D2: Dress = { h: 0.55, lo: 13.1, hi: 15.2, f: [0.16, 0.08], con: 0.62, fz: 0.3, top: 16.0, out: 0.42, rise: 0.46, round: true, eave: 1.22, stand: 0.86 };
const D3: Dress = { h: 0.55, lo: 17.5, hi: 19.2, f: [0.16, 0.08], con: 0.42, top: 20.1, out: 0.36, eave: 1.06, stand: 0.84 };
const D4: Dress = { h: 0.55, lo: 21.5, hi: 23.4, f: [0.16, 0.08], top: 24.15, out: 0.34, eave: 1.1 };

const above = (q: Part, L: number, xs: number[], noble: number[]): void => {
  const m = M.trim;
  shelf(q, m, xs, 0.9, 21.44, { h: 0.18, con: 0.26, d: 0.2 }); shelf(q, m, noble, 0.88, 13.06, { h: 0.18, con: 0.24, d: 0.2 });
  // pedestals under the first row, key pattern under the third, long brackets under the eaves
  for (const x of noble) q.box(m, x - 0.92, x + 0.92, 8.04, 8.74, 0, 0.08);
  q.box(m, 0, L, 16.98, 17.06, 0, 0.09); q.run([[0, 0], [L, 0]], [[0, 17.3], [0.09, 17.33], [0.15, 17.4], [0.16, 17.48], [0, 17.52]], m);
  q.detail(0.08, () => { const n = Math.round(L / 0.62), s = L / n; for (let i = 0; i < n; i++) { const a = i * s; for (const [u, v, y0, y1] of [[0.06, 0.4, 17.24, 17.28], [0.36, 0.4, 17.1, 17.24], [0.18, 0.36, 17.1, 17.14], [0.44, 0.58, 17.1, 17.14]]) q.box(m, a + u, a + v, y0, y1, 0, 0.04); } });
  const n = Math.round(L / 0.66); consoles(q, m, Array.from({ length: n }, (_, i) => ((i + 0.5) * L) / n), { y: [25.1, 25.62], d: 0.74, w: 0.2, bare: true });
};
const corner = (q: Part): void => {
  const m = M.trim, d = 1.1, pts: Array<[number, number]> = [[BAY - 1.95, 0], [BAY - 1.95, d], [BAY + 1.95, d], [BAY + 1.95, 0]], bays = { sash: M.sash, m: M.wall, trim: m, shade: M.black };
  bay(q, { ...bays, pts, foot: 7.72, top: 16.6, floors: [{ lo: 8.85, hi: 10.95, w: [0.62, 0, 0.62] }, { lo: 13.05, hi: 15.6, w: [0.62, 0, 0.62] }], bands: [[7.72, 8.0, 0.2], [8.56, 8.8, 0.14], [11.5, 12.4, 0.36, true], [12.78, 13.0, 0.14], [16.1, 16.66, 0.42]] });
  // the front of the bay: one wide window between two narrow ones, small columns between them
  at(q, d, (t) => { for (const [lo, hi] of [[8.85, 10.95], [13.05, 15.6]]) { for (const [x, w] of [[BAY, 1.1], [BAY - 1.18, 0.52], [BAY + 1.18, 0.52]]) { t.pane({ x, w, lo, hi }, 0.02, M.sash, w > 1 ? 2 : 1, 1, 0.055); t.box(M.shade, x - w / 2 - 0.05, x + w / 2 + 0.05, hi, hi + 0.06, 0, 0.12); } for (const u of [-1.6, -0.72, 0.72, 1.6]) { t.box(m, BAY + u - 0.15, BAY + u + 0.15, lo, hi + 0.04, 0, 0.1); t.box(m, BAY + u - 0.19, BAY + u + 0.19, lo, lo + 0.2, 0, 0.15); t.box(m, BAY + u - 0.2, BAY + u + 0.2, hi - 0.12, hi + 0.06, 0, 0.17); } t.box(m, BAY - 1.9, BAY + 1.9, hi + 0.06, hi + 0.2, 0, 0.14); t.detail(0.09, () => { for (const u of [-1.18, 0, 1.18]) carve(t, m, BAY + u, hi + 0.42, 0.34, 0.26, 0.02, false); }); } });
  consoles(q, M.black, [BAY - 1.6, BAY - 0.6, BAY + 0.6, BAY + 1.6], { y: [7.24, 7.76], d: 0.95, w: 0.3 });
  const top: Array<[number, number]> = [[BAY - 2.1, 0], [BAY - 2.1, d + 0.15], [BAY + 2.1, d + 0.15], [BAY + 2.1, 0]];
  for (let i = 0; i < 3; i++) q.on(top[i], top[i + 1], (t, l) => { for (const x of i === 1 ? [0.2, l / 2, l - 0.2] : [l - 0.2]) t.box(m, x - 0.2, x + 0.2, 16.66, 17.46, -0.3, 0); parapet(t, M.black, 0.2, i === 1 ? l / 2 - 0.2 : l - 0.2, 16.66, 17.42, -0.04, 0.24); if (i === 1) parapet(t, M.black, l / 2 + 0.2, l - 0.2, 16.66, 17.42, -0.04, 0.24); });
};
const portal = (q: Part, x: number, wide: number): void => {
  const m = M.belt, w = 2.0, hi = 5.0, z = 0.5; passageDoor(q, { x, w, hi, z: 0.12, back: -0.8, wall: m, wood: M.wood });
  at(q, 0.12, (t) => { t.arc(m, x, hi - w / 2, w / 2, w / 2 + 0.26, 0, 0.12, 0, Math.PI, 18); t.arc(m, x, hi - w / 2, w / 2 + 0.17, w / 2 + 0.26, 0.12, 0.17, 0, Math.PI, 18); for (const s of [-1, 1]) { t.box(m, x + s * (w / 2 + 0.13) - 0.13, x + s * (w / 2 + 0.13) + 0.13, -1, hi - w / 2, 0, 0.12); t.box(m, x + s * (w / 2 + 0.13) - 0.18, x + s * (w / 2 + 0.13) + 0.18, hi - w / 2 - 0.16, hi - w / 2, 0, 0.18); } consoles(t, m, [x], { y: [hi - 0.04, hi + 0.62], d: 0.42, w: 0.34 }); });
  for (const s of [-1, 1]) { const c = x + s * wide; q.box(M.foot, c - 0.42, c + 0.42, -1, 0.7, 0, z + 0.42); q.curve(() => q.lathe(M.worn, [[0.42, 0.7], [0.43, 0.8], [0.34, 0.88], [0.31, 0.94], [0.31, 2.4], [0.27, 4.9], [0.3, 4.94], [0.3, 5.0], [0.27, 5.02], [0.27, 5.14], [0.38, 5.24]], c, z, 16)); q.box(m, c - 0.4, c + 0.4, 5.24, 5.38, 0, z + 0.4); q.box(m, c - 0.32, c + 0.32, 5.36, 6.36, 0, z + 0.34); stamp(q, 'grill 7 triglyph', c, 0, z + 0.34, (t) => { t.box(M.join, -0.26, 0.26, 5.62, 6.2, 0, 0.01); for (const u of [-0.18, 0, 0.18]) t.box(m, u - 0.06, u + 0.06, 5.62, 6.22, 0, 0.06); t.box(m, -0.3, 0.3, 6.2, 6.28, 0, 0.08); t.box(m, -0.26, 0.26, 5.52, 5.6, 0, 0.06); }); }
  q.box(m, x - wide, x + wide, 5.46, 6.36, 0, z + 0.2); const a = x - wide - 0.36, b = x + wide + 0.36; q.run([[a, 0], [a, z + 0.36], [b, z + 0.36], [b, 0]], [[0, 6.3], [0.08, 6.36], [0.1, 6.46], [0.34, 6.54], [0.36, 6.68], [0.44, 6.8], [-0.2, 6.92]], m); deck(q, m, [[a, 0], [a, z + 0.4], [b, z + 0.4], [b, 0]], 6.88, true); deck(q, M.shade, [[x - wide, 0], [x - wide, z + 0.2], [x + wide, z + 0.2], [x + wide, 0]], 5.47, false, 0.7);
};
const BLOCKS: Band = { h: 0.5, d: 0.06, gap: 0.045, m: M.low, dark: M.join, len: 1.3, y: [0.62, 7.16] };
const lower = (x: number, unit: [number, number] | null = null, kind: Hole['kind'] = 'generic'): Hole => (unit ? { x, w: 1.1, lo: 0.4, hi: 3.05, as: 'shop', m: M.wood, ring: 0, kind, unit } : { x, w: 1.05, lo: 1.2, hi: 3.05, as: 'sash', m: M.sash, ring: 0 });
const second = (x: number): Hole => ({ x, w: 1.02, lo: 4.65, hi: 6.7, as: 'sash', m: M.sash, ring: 0.18, out: 0.09 });
const gate = (x: number): Hole => ({ x, w: 2.0, lo: -1, hi: 5.0, arch: true, as: 'none', open: true, ring: 0 });
const G = { top: 7.3, wall: M.low, trim: M.belt, course: 0, split: 3.8, foot: [0.6, 0.1, M.foot] as [number, number, string] };
const feet = (q: Part, xs: number[]): void => shelf(q, M.belt, xs, 0.82, 4.62, { h: 0.16, con: 0.16, d: 0.2 });
const N: Side = {
  edges: [11, 12, 13, 14, 15, 16], L: LN, xs: XN, band: BLOCKS,
  rows: { 1: { own: { 6: { win: null, dress: null } } }, 2: { own: { 6: { win: null, dress: null } } } },
  base: [{ ...G, a: 0, b: LN, holes: [gate(GATE), ...[1.8, 4.92, 14.35, 17.49].map((x) => lower(x)), lower(22.45, [21, 24.2]), ...[1.8, 4.92, 14.35, 17.49, 22.45].map(second)] }],
  more: (q, L) => { above(q, L, XN, XN.slice(0, 6)); corner(q); portal(q, GATE, (POSTS[1] - POSTS[0]) / 2); feet(q, [1.8, 4.92, 14.35, 17.49, 22.45]); bluePlate(q, GATE + 1.62, 2.3, 0.98, 'Grillparzerstr.', '7', 0.42); bluePlate(q, 25.1, 3.7, 0.08, 'Grillparzerstraße', '', 0.96); },
};
const DOOR = XW[4], W: Side = {
  edges: [0], L: LW, xs: XW, band: BLOCKS,
  base: [{ ...G, a: 0, b: LW, holes: [gate(DOOR), ...XW.filter((x) => x !== DOOR).flatMap((x) => [lower(x), second(x)])] }],
  more: (q, L) => { above(q, L, XW, XW); feet(q, XW.filter((x) => x !== DOOR)); at(q, 0, (t) => { const m = M.belt; passageDoor(t, { x: DOOR, w: 2.0, hi: 5.0, z: 0, back: -0.8, wall: m, wood: M.wood }); t.arc(m, DOOR, 4, 1.0, 1.28, 0, 0.14, 0, Math.PI, 18); for (const s of [-1, 1]) t.box(m, DOOR + s * 1.14 - 0.14, DOOR + s * 1.14 + 0.14, -1, 4, 0, 0.14); consoles(t, m, [DOOR], { y: [4.96, 5.6], d: 0.4, w: 0.34 }); t.run([[DOOR - 1.7, 0], [DOOR + 1.7, 0]], [[0, 5.56], [0.2, 5.62], [0.34, 5.76], [0.36, 5.9], [0, 6.0]], m); }); bluePlate(q, 1.1, 3.7, 0.08, 'Rathausstraße', '', 0.96); },
};
const storeys: Storey[] = [
  { y: [7.3, 12.2], w: 1.1, lo: 8.9, hi: 11.0, dress: D1, face: 'joints', course: 0.62, len: 1.9 },
  { y: [12.2, 17.0], w: 1.1, lo: 13.1, hi: 15.2, dress: D2, face: 'joints', course: 0.62, len: 1.9 },
  { y: [17.0, 20.9], w: 1.1, lo: 17.5, hi: 19.2, dress: D3, face: 'joints', course: 0.62, len: 1.9 },
  { y: [20.9, 26.1], w: 1.1, lo: 21.5, hi: 23.4, dress: D4, face: 'joints', course: 0.62, len: 1.9 },
];
const members: FrontMember[] = [{ is: 'belt', y: [7.2, 8.04], d: 0.34 }, { is: 'belt', y: [8.7, 8.86], d: 0.14 }, { is: 'belt', y: [24.86, 25.1], d: 0.16, teeth: true }, { is: 'cornice', y: [25.56, 26.1], d: 1.0, under: 'none' }];
export const g7 = house(S, 'N7', { id: 'context-1340', photos: ['commons:Grillparzerstraße 08.JPG', 'commons:Grillparzerstraße 09.JPG'], top: 26.1, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [N, W] });

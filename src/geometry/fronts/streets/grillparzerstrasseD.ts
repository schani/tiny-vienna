import { Part } from '../../heroes/iconicKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { S } from './grillparzerstrasseA';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, consoles, house, passageDoor, run, shelf, type Band, type Side, type Storey } from './rathausKit';
import { leafCap, stoneBalcony, type Dress } from './textilKit';

/** Grillparzerstraße 9 with Rathausstraße 13: ochre grey rough stone with arched windows and masks below, windows between wedges and leaf brackets above it, then four plain storeys in dark grey plaster with white windows, rebuilt without ornament. Storeys and forms after the strip of the house on the photograph of no. 11; number of axes, doors and the front to the Rathausstraße are inferred. */
const M = { wall: '#77736c', trim: '#a39d8c', low: '#8f8878', join: '#6c675b', plain: '#6d6963', foot: '#857f72', shade: '#8a8474', sash: 'sash#cfcfca', wood: 'sash#3b2c22' };
const LN = 22.23, LE = 28.95, XN = run(2.1, 20.13, 7), XE = [1.75, 4.3, 6.85, 9.6, 12.25, 15.1, 17.9, 20.7, 23.5, 26.7], OUT: [number, number, number] = [8.34, 13.51, 0.5];
const plain = (lo: number, hi: number): Dress => ({ h: 0.6, lo, hi, f: [0.2, 0.05] }), D1: Dress = { h: 0.66, lo: 7.8, hi: 10.1, f: [0.14, 0.07] };
const z = (s: Side) => (x: number): number => s.out?.find(([a, b]) => x > a && x < b)?.[2] ?? 0;

const above = (q: Part, xs: number[], far: (x: number) => number): void => {
  const m = M.trim;
  for (const x of xs) stamp(q, 'grill 9 axis', x, 0, far(x), (t) => {
    // rose in the field under the sill, wedges as a lintel, leaf brackets beside the window
    t.box(m, -0.98, 0.98, 6.98, 7.66, 0, 0.08); t.detail(0.09, () => { t.arc(m, 0, 7.32, 0.2, 0.26, 0.08, 0.13, 0, Math.PI * 2, 12); rosette(t, m, 0, 7.32, 0.08, 0.18); }); t.run([[-1.04, 0], [1.04, 0]], [[0, 7.62], [0.14, 7.66], [0.2, 7.76], [0, 7.8]], m);
    t.prism(m, [[-0.2, 10.1], [0.2, 10.1], [0.3, 11.1], [-0.3, 11.1]], 0, 0.26); for (const s of [-1, 1]) { const o: Array<[number, number]> = [[s * 0.24, 10.1], [s * 0.62, 10.1], [s * 0.86, 10.84], [s * 0.34, 10.84]]; t.prism(m, s > 0 ? o : o.reverse(), 0, 0.17); leafCap(t, m, s * 1.02, 10.9, 0.32, 0.14); t.box(m, s * 1.02 - 0.14, s * 1.02 + 0.14, 7.8, 10.5, 0, 0.09); for (const y of [8.3, 9.1, 9.9]) t.box(m, s * 1.02 - 0.17, s * 1.02 + 0.17, y, y + 0.3, 0, 0.15); }
  });
  for (const y of [12.28, 15.42, 18.68, 21.86]) shelf(q, M.plain, xs, 0.98, y, { h: 0.16, con: 0.2, d: 0.26, z: far });
};
/** arched windows below: mask as a keystone, wedges in the rough courses, sill on a ledge */
const lower = (q: Part, xs: number[], far: (x: number) => number): void => { for (const x of xs) stamp(q, 'grill 9 low', x, 0, far(x), (t) => {
  const m = M.trim, r = 0.65, y = 5.2 - r; t.arc(m, 0, y, r, r + 0.12, 0, 0.1, 0, Math.PI, 14); for (const s of [-1, 1]) t.box(m, s * (r + 0.06) - 0.06, s * (r + 0.06) + 0.06, 3.14, y, 0, 0.1);
  for (let i = 0; i < 9; i++) { if (i === 4) continue; const a = (Math.PI * (i + 0.06)) / 9, b = (Math.PI * (i + 0.94)) / 9, p = (g: number, R: number): [number, number] => [Math.cos(g) * R, y + Math.sin(g) * R], l = i % 2 ? 1.34 : 1.2; t.prism(M.low, [p(a, r + 0.14), p(a, l), p(b, l), p(b, r + 0.14)], 0, 0.13); }
  t.prism(m, [[-0.15, 5.18], [0.15, 5.18], [0.24, 6.2], [-0.24, 6.2]], 0, 0.22); mask(t, m, 0, 5.72, 0.22, 0.46); t.run([[-0.92, 0], [0.92, 0]], [[0, 2.92], [0.16, 2.96], [0.22, 3.08], [0, 3.14]], m);
  t.prism(M.low, [[-0.16, 2.02], [0.16, 2.02], [0.24, 2.6], [-0.24, 2.6]], 0, 0.15);
}); };
const portal = (q: Part, x: number): void => { const m = M.trim; passageDoor(q, { x, w: 1.9, hi: 4.9, z: 0, back: -0.9, wall: M.low, wood: M.wood }); q.arc(m, x, 3.95, 0.95, 1.2, 0, 0.14, 0, Math.PI, 18); for (const s of [-1, 1]) { q.box(m, x + s * 1.08 - 0.13, x + s * 1.08 + 0.13, -1, 3.95, 0, 0.14); } q.prism(m, [[x - 0.18, 4.86], [x + 0.18, 4.86], [x + 0.3, 5.9], [x - 0.3, 5.9]], 0, 0.3); mask(q, m, x, 5.36, 0.3, 0.56); };
const ROUGH: Band = { h: 0.42, d: 0.08, gap: 0.05, m: M.low, dark: M.join, len: 1.5, y: [2.84, 6.4] }, LOW: Band = { h: 0.42, d: 0.08, gap: 0.05, m: M.low, dark: M.join, y: [0.7, 2.6] };
const win = (x: number): Hole[] => [{ x, w: 1.2, lo: 0.7, hi: 2.02, as: 'sash', m: M.wood, ring: 0, rise: 0.12 }, { x, w: 1.3, lo: 3.14, hi: 5.2, arch: true, as: 'sash', m: M.sash, ring: 0, rows: 1 }], way = (x: number): Hole => ({ x, w: 1.9, lo: -1, hi: 4.9, arch: true, as: 'none', open: true, ring: 0 });
const G = { top: 6.5, wall: M.low, trim: M.trim, course: 0, split: 2.72, foot: [0.7, 0.12, M.foot] as [number, number, string] };
const eave = (q: Part, a: number, b: number, d = 0): void => q.run([[a, d], [b, d]], [[0, 24.7], [0.1, 24.78], [0.16, 24.95], [0.4, 25.3], [0.62, 25.42], [0, 25.44]], M.plain);
const E: Side = {
  edges: [4, 5, 6, 7, 8], L: LE, xs: XE, band: [LOW, ROUGH], out: [OUT],
  base: [{ ...G, a: 0, b: OUT[0], holes: XE.slice(0, 3).flatMap(win) }, { ...G, a: OUT[0], b: OUT[1], z: OUT[2], holes: [way(10.92)] }, { ...G, a: OUT[1], b: LE, holes: XE.slice(5).flatMap(win) }],
  more: (q) => { above(q, XE, z(E)); lower(q, XE.filter((_, i) => i !== 3 && i !== 4), z(E)); at(q, OUT[2], (t) => { portal(t, 10.92); stoneBalcony(t, M.trim, 9.0, 12.85, 7.0, 0.9, [9.6, 12.25], { posts: [10.92], h: 0.84, con: 0.6, shade: M.shade }); bluePlate(t, 12.5, 2.3, 0.1, 'Rathausstraße', '13', 0.42); }); eave(q, 0, OUT[0]); eave(q, OUT[0], OUT[1], OUT[2]); eave(q, OUT[1], LE); bluePlate(q, LE - 0.85, 2.72, 0.16, 'Rathausstraße', '', 0.96); },
};
const DOOR = XN[3], N: Side = {
  edges: [9], L: LN, xs: XN, band: [LOW, ROUGH],
  base: [{ ...G, a: 0, b: LN, holes: XN.flatMap((x) => (x === DOOR ? [way(x)] : win(x))) }],
  more: (q) => { above(q, XN, () => 0); lower(q, XN.filter((x) => x !== DOOR), () => 0); portal(q, DOOR); consoles(q, M.trim, [DOOR - 1.5, DOOR + 1.5], { y: [5.5, 6.3], d: 0.4, w: 0.3 }); eave(q, 0, LN); bluePlate(q, DOOR + 1.55, 2.3, 0.1, 'Grillparzerstr.', '9', 0.42); bluePlate(q, 0.85, 2.72, 0.16, 'Grillparzerstraße', '', 0.96); },
};
const tall = (y0: number, y1: number, lo: number, hi: number): Storey => ({ y: [y0, y1], w: 1.2, lo, hi, dress: plain(lo, hi), paint: M.plain });
const storeys: Storey[] = [
  { y: [6.5, 11.3], w: 1.32, lo: 7.8, hi: 10.1, wall: M.low, dress: D1, band: { h: 0.42, d: 0.07, gap: 0.05, m: M.trim, dark: M.join, y: [7.7, 11.1], free: 0.5 } },
  tall(11.3, 14.7, 12.28, 14.05), tall(14.7, 17.9, 15.42, 17.15), tall(17.9, 21.1, 18.68, 20.35), tall(21.1, 26.4, 21.86, 23.45),
];
const members: FrontMember[] = [{ is: 'belt', y: [2.6, 2.84], d: 0.2 }, { is: 'belt', y: [6.4, 6.98], d: 0.34, teeth: true }, { is: 'belt', y: [11.1, 11.5], d: 0.3 }, { is: 'cornice', y: [25.4, 26.4], d: 0.95, under: 'none', m: M.plain }];
export const g9 = house(S, 'N9', { id: 'context-1256', photos: ['commons:Grillparzerstraße 11.JPG'], top: 26.4, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [E, N] });

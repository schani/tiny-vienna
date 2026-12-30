import { Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { S } from './grillparzerstrasseA';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, bay, consoles, cornerStones, drums, fan, house, passageDoor, run, shelf, type Band, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { parapet, stoneBalcony, type Dress } from './textilKit';

/** Grillparzerstraße 11: white plaster, dark red windows, bowed openings in a high plinth, gables with busts, shells in segments above them; at the corner a part in courses with a bay of three storeys on two big scrolls. The front to the Landesgerichtsstraße is seen only at the edge of a photograph and drawn in the same manner. */
const M = { wall: '#cfcdc8', trim: '#d3d1cc', low: '#c3c1bc', join: '#8d8b86', foot: '#b1afa9', shade: '#b3b1ab', sash: 'sash#5a2c2a', wood: 'sash#33241f' };
const LN = 24.31, LW = 28.95, GATE = 2.23, BAY = 21.3, XN = [2.1, 5.27, 8.03, 10.78, 13.54, 16.3, BAY], XW = [2.9, 7.45, 10.2, 12.95, 15.7, 18.45, 21.2, 26.0], ROW = XN.slice(0, 6), ROWW = XW.slice(1);
const D2: Dress = { h: 0.52, lo: 7.75, hi: 10.0, f: [0.14, 0.08], fz: 0, top: 10.42, out: 0.36, rise: 0.36, round: true, eave: 1.0 };
const D3: Dress = { h: 0.5, lo: 12.45, hi: 14.7, f: [0.14, 0.07], con: 0.5, fz: 0, top: 15.12, out: 0.42, rise: 0.86, eave: 1.28, stand: 0.8 };
const D4: Dress = { h: 0.5, lo: 17.15, hi: 19.2, f: [0.14, 0.07], con: 0.36, top: 19.84, out: 0.38, rise: 0.62, round: true, eave: 1.18, stand: 0.8 };
const D5: Dress = { h: 0.46, lo: 21.75, hi: 23.3, f: [0, 0] };

const above = (q: Part, xs: number[], a: number, b: number): void => {
  const m = M.trim;
  for (const x of xs) {
    stamp(q, 'grill 11 axis', x, 0, 0, (t) => {
      // field under the first row, balusters under the second, busts and shells in the hoods
      t.box(m, -0.92, 0.92, 7.0, 7.62, 0, 0.09); t.box(M.shade, -0.7, 0.7, 7.1, 7.52, 0.09, 0.095); carve(t, m, 0, 7.31, 0.6, 0.3, 0.1, false);
      for (const u of [-1, 1]) t.box(m, u * 0.84 - 0.16, u * 0.84 + 0.16, 11.66, 12.38, 0, 0.2); t.box(M.shade, -0.68, 0.68, 11.66, 12.3, 0, 0.02); parapet(t, m, -0.68, 0.68, 11.62, 12.42, 0.2, 0.23);
      t.curve(() => { t.arc(m, 0, 15.52, 0.24, 0.34, 0.1, 0.2, 0, Math.PI * 2, 12); t.ball(m, [0, 15.5, 0.14], [0.13, 0.19, 0.13], 7); }); t.detail(0.09, () => { for (const u of [-1, 1]) leaf(t, m, [u * 0.3, 15.36], [u * 0.92, 15.24], 0.24, 0.12, 0.07, 0, true); });
      t.curve(() => { const n = 7; for (let i = 0; i < n; i++) { const g = Math.PI * (0.1 + (0.8 * i) / (n - 1)); t.limb(m, [0, 19.9, 0.12], [Math.cos(g) * 0.8, 19.9 + Math.sin(g) * 0.46, 0.14], 0.03, 0.075, 5); } }); carve(t, m, 0, 19.5, 0.5, 0.3, 0.04, true);
      // flat bowed frame and hood of the top row, small consoles at its sill
      for (const u of [-1, 1]) { t.box(m, u * 0.56 - 0.09, u * 0.56 + 0.09, 21.7, 23.2, 0, 0.07); t.box(m, u * 0.66 - 0.1, u * 0.66 + 0.1, 22.9, 23.5, 0, 0.12); }
    });
    // bowed hoods over the top row
    for (const [r0, r1, d] of [[1.12, 1.26, 0.07], [1.5, 1.66, 0.3]] as Array<[number, number, number]>) q.arc(m, x, 22.18, r0, r1, 0, d, Math.PI * (r0 > 1.3 ? 0.21 : 0.32), Math.PI * (r0 > 1.3 ? 0.79 : 0.68), 9);
  }
  shelf(q, m, xs, 0.86, 17.12, { h: 0.18, con: 0.26, d: 0.22 }); shelf(q, m, xs, 0.82, 21.72, { h: 0.18, con: 0.26, d: 0.22 });
  // standing ovals between the windows of the first row
  for (let i = 0; i + 1 < xs.length; i++) { const c = (xs[i] + xs[i + 1]) / 2; if (xs[i + 1] - xs[i] > 4) continue; stamp(q, 'grill 11 oval', c, 0, 0, (t) => t.detail(0.06, () => { for (const [u, v, y0, y1] of [[-0.42, -0.37, 8.2, 9.7], [0.37, 0.42, 8.2, 9.7]]) t.box(m, u, v, y0, y1, 0, 0.035); t.arc(m, 0, 9.7, 0.37, 0.42, 0, 0.035, 0, Math.PI, 10); t.arc(m, 0, 8.2, 0.37, 0.42, 0, 0.035, Math.PI, Math.PI * 2, 10); rosette(t, m, 0, 10.42, 0.02, 0.13); })); }
  for (const x of xs) for (const s of [-1, 1]) q.detail(0.06, () => { for (const [u, v, y0, y1] of [[0.98, 1.24, 22.0, 22.04], [0.98, 1.24, 23.3, 23.34], [0.98, 1.02, 22.0, 23.34], [1.2, 1.24, 22.0, 23.34]]) q.box(m, Math.min(x + s * u, x + s * v), Math.max(x + s * u, x + s * v), y0, y1, 0, 0.03); });
  const n = Math.round((b - a) / 0.74); consoles(q, m, Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (b - a)) / n), { y: [23.86, 24.38], d: 0.7, w: 0.2, bare: true });
};
/** basement window under a bow of rough wedges, window with two scrolls above it */
const lower = (q: Part, xs: number[]): void => { for (const x of xs) { fan(q, M.low, x, 2.1, 3.0, 0.16); consoles(q, M.trim, [x - 0.72, x + 0.72], { y: [5.62, 6.24], d: 0.26, w: 0.22 }); stamp(q, 'grill 11 low', x, 0, 0, (t) => { t.box(M.trim, -0.92, 0.92, 5.56, 5.7, 0, 0.1); t.box(M.shade, -0.5, 0.5, 5.8, 6.2, 0, 0.05); carve(t, M.trim, 0, 6.0, 0.44, 0.3, 0.05, false); }); } };
const corner = (q: Part, c: number): void => {
  const m = M.trim, pts: Array<[number, number]> = [[c - 1.6, 0.1], [c - 0.95, 1.05], [c + 0.95, 1.05], [c + 1.6, 0.1]];
  bay(q, { pts, m: M.wall, trim: m, shade: M.shade, sash: M.sash, foot: 6.44, top: 20.7, piers: 0.24, floors: [{ lo: 7.6, hi: 9.9, w: [0.56, 0.66, 0.56], n: [1, 2, 1] }, { lo: 12.3, hi: 14.6, w: [0.56, 0.66, 0.56], n: [1, 2, 1] }, { lo: 16.9, hi: 18.75, w: [0.56, 0.66, 0.56], n: [1, 2, 1] }], bands: [[6.44, 6.86, 0.24], [7.3, 7.52, 0.12], [10.7, 11.4, 0.3, true], [12.0, 12.22, 0.12], [14.92, 15.24, 0.3], [16.6, 16.82, 0.12], [19.1, 19.44, 0.3], [20.5, 20.72, 0.14]] });
  // gables over the front of the bay, busts in them
  at(q, 1.05, (t) => { for (const [y, r] of [[15.24, 0.86], [19.44, 0.7]]) { for (const s of [-1, 1]) t.prism(m, s > 0 ? [[0, y + r - 0.16], [1.2, y], [1.2, y + 0.16], [0, y + r]] : [[-1.2, y], [0, y + r - 0.16], [0, y + r], [-1.2, y + 0.16]], 0, 0.3); t.prism(m, [[-1.1, y], [1.1, y], [0, y + r - 0.12]], -0.02, 0.05); t.ball(m, [0, y + 0.34, 0.1], [0.14, 0.2, 0.13], 7); t.detail(0.09, () => { for (const s of [-1, 1]) leaf(t, m, [s * 0.16, y + 0.2], [s * 0.72, y + 0.1], 0.24, 0.06, 0.07, 0, true); }); } for (const y of [7.1, 11.7, 16.24]) for (const u of [-0.48, 0.48]) carve(t, m, u, y, 0.4, 0.26, 0.02, false); }, c);
  for (const s of [-1, 1]) stamp(q, 'grill 11 bracket', c + s * 1.15, 0, 0.1, (t) => { consoles(t, m, [0], { y: [4.7, 6.46], d: 0.95, w: 0.44, foot: 0.7 }); });
};
const ROUGH: Band = { h: 0.43, d: 0.08, gap: 0.05, m: M.low, dark: M.join, y: [3.4, 6.46], free: 0 }, LOW: Band = { h: 0.44, d: 0.08, gap: 0.05, m: M.low, dark: M.join, y: [1.46, 3.2] };
const cellar = (x: number): Hole => ({ x, w: 0.9, lo: 0.2, hi: 2.1, as: 'sash', m: M.wood, ring: 0, bars: true, rise: 0.12 }), first = (x: number): Hole => ({ x, w: 1.0, lo: 3.4, hi: 5.52, as: 'sash', m: M.sash, ring: 0 }), way = (x: number): Hole => ({ x, w: 2.0, lo: -1, hi: 4.9, arch: true, as: 'none', open: true, ring: 0 });
const G = { top: 6.6, wall: M.low, trim: M.trim, course: 0, split: 3.3, foot: [1.46, 0.12, M.foot] as [number, number, string] };
const portal = (q: Part, x: number): void => {
  const m = M.trim, z = 0.42; at(q, 0.1, (t) => { passageDoor(t, { x, w: 2.0, hi: 4.9, z: 0, back: -0.9, wall: M.low, wood: M.wood }); t.arc(m, x, 3.9, 1.0, 1.24, 0, 0.12, 0, Math.PI, 18); t.box(m, x - 1.25, x + 1.25, 4.98, 5.8, 0, 0.1); mask(t, m, x, 5.2, 0.14, 0.5); t.detail(0.09, () => { for (const s of [-1, 1]) { leaf(t, m, [x + s * 0.3, 5.3], [x + s * 1.1, 5.0], 0.4, 0.1, 0.1, s * 0.12, true); rosette(t, m, x + s * 0.72, 5.5, 0.1, 0.17); } }); });
  for (const s of [-1, 1]) { const c = x + s * 1.52; q.box(M.foot, c - 0.4, c + 0.4, -1, 1.3, 0, z + 0.42); q.box(m, c - 0.45, c + 0.45, 1.3, 1.44, 0, z + 0.47); drums(q, m, c, z, 0.29, 1.44, 6.1, { course: 0.42, wide: 0.03 }); q.box(m, c - 0.36, c + 0.36, 6.1, 6.5, 0, z + 0.36); consoles(q, m, [c], { y: [6.5, 7.44], d: 0.9, w: 0.42, z: () => 0.12 }); }
  q.run([[x - 1.98, 0], [x - 1.98, z + 0.4], [x + 1.98, z + 0.4], [x + 1.98, 0]], [[0, 6.3], [0.08, 6.36], [0.12, 6.52], [-0.3, 6.56]], m);
  stoneBalcony(q, m, x - 2.1, x + 2.1, 7.78, 1.25, [], { posts: [x - 0.7, x + 0.7], h: 0.92, shade: M.shade });
};
const part = (a: number, b: number): Array<[number, number, number]> => [[a, b, 0.1]];
const courses = (q: Part, a: number, b: number): void => { for (const x of [a + 0.32, b - 0.32]) cornerStones(q, M.trim, x, 0.62, 6.9, 23.6, 0.1, 0.43, 0.06); };
const N: Side = {
  edges: [11, 12, 13, 14], L: LN, xs: XN, band: [LOW, ROUGH], out: part(17.9, LN), turn: [0, 0.1],
  rows: Object.fromEntries([1, 2, 3].map((k) => [k, { own: { 6: { win: null, dress: null } } }])),
  base: [{ ...G, a: 0, b: 17.9, holes: [way(GATE), ...XN.slice(1, 6).flatMap((x) => [cellar(x), first(x)])] }, { ...G, a: 17.9, b: LN, z: 0.1, holes: [cellar(BAY), first(BAY)] }],
  more: (q) => { above(q, ROW, 0, 17.9); at(q, 0.1, (t) => { const n = 9; consoles(t, M.trim, Array.from({ length: n }, (_, i) => 17.9 + ((i + 0.5) * (LN - 17.9)) / n), { y: [23.86, 24.38], d: 0.7, w: 0.2, bare: true }); fan(t, M.low, BAY, 2.1, 3.0, 0.16); for (const u of [-1, 1]) t.box(M.trim, BAY + u * 0.56 - 0.09, BAY + u * 0.56 + 0.09, 21.7, 23.2, 0, 0.07); t.arc(M.trim, BAY, 22.18, 1.12, 1.26, 0, 0.07, Math.PI * 0.32, Math.PI * 0.68, 9); t.arc(M.trim, BAY, 22.18, 1.5, 1.66, 0, 0.3, Math.PI * 0.21, Math.PI * 0.79, 9); }); corner(q, BAY); courses(q, 17.9, LN); lower(q, XN.slice(1, 6)); portal(q, GATE); bluePlate(q, GATE, 4.4, -0.7, 'Grillparzerstr.', '11', 0.42); bluePlate(q, 23.5, 4.4, 0.2, 'Grillparzerstraße', '', 0.96); },
};
const DOOR = XW[4], W: Side = {
  edges: [0], L: LW, xs: XW, band: [LOW, ROUGH], out: part(0, 5.8), turn: [0.1, 0],
  rows: Object.fromEntries([1, 2, 3].map((k) => [k, { own: { 0: { win: null, dress: null } } }])),
  base: [{ ...G, a: 0, b: 5.8, z: 0.1, holes: [cellar(XW[0]), first(XW[0])] }, { ...G, a: 5.8, b: LW, holes: [way(DOOR), ...ROWW.filter((x) => x !== DOOR).flatMap((x) => [cellar(x), first(x)])] }],
  more: (q) => { above(q, ROWW, 5.8, LW); at(q, 0.1, (t) => { consoles(t, M.trim, run(0.36, 5.44, 8), { y: [23.86, 24.38], d: 0.7, w: 0.2, bare: true }); fan(t, M.low, XW[0], 2.1, 3.0, 0.16); }); corner(q, XW[0]); courses(q, 0, 5.8); lower(q, ROWW.filter((x) => x !== DOOR)); portal(q, DOOR); bluePlate(q, 0.9, 4.4, 0.2, 'Landesgerichtsstraße', '', 1.1); },
};
const storeys: Storey[] = [
  { y: [6.6, 11.4], w: 1.04, lo: 7.75, hi: 10.0, dress: D2 }, { y: [11.4, 16.4], w: 1.0, lo: 12.45, hi: 14.7, dress: D3 },
  { y: [16.4, 21.0], w: 1.0, lo: 17.15, hi: 19.2, dress: D4 }, { y: [21.0, 24.8], w: 0.94, lo: 21.75, hi: 23.3, dress: D5, wall: M.wall },
];
const members: FrontMember[] = [{ is: 'belt', y: [3.2, 3.42], d: 0.2 }, { is: 'belt', y: [6.46, 6.86], d: 0.28 }, { is: 'belt', y: [11.18, 11.62], d: 0.36, teeth: true }, { is: 'belt', y: [21.2, 21.36], d: 0.1 }, { is: 'belt', y: [23.6, 23.86], d: 0.16, teeth: true }, { is: 'cornice', y: [24.32, 24.8], d: 0.96, under: 'none' }];
export const g11 = house(S, 'N11', { id: 'context-1247', photos: ['commons:Grillparzerstraße 11.JPG'], top: 24.8, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [N, W] });

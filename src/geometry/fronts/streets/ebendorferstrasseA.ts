import { Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { archFrame, at, namePlate, atlant, bay, consoles, facetRing, facets, house, passageDoor, run, shelf, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { deck, ionicCap, leafCap, parapet, spandrelWoman, stoneBalcony, type Dress } from './textilKit';

export const S = 'ebend';
/** Ebendorferstraße 8 with Grillparzerstraße 6: cream plaster, faceted stones below, porch of four columns with two balconies over it, half columns beside the first row, segments over the second, an arcade between leaf brackets under deep eaves; at the corner in the Grillparzerstraße a bay on two bearded men. */
const M = { wall: '#cfcabe', trim: '#d2cdc1', low: '#c9c3b6', foot: '#b9ae9a', shade: '#aea89b', sash: 'sash#4a352c', wood: 'sash#3f2219' };
const LW = 38.3, LG = 25.67, XW = [...run(1.67, 29.92, 10), 34.85], XG = [3.26, ...run(8.13, 24.1, 6)], MID = 15.8, BAY = 3.26, EW = 31.3, EG = 6.9, OUT = 0.12;
const D1: Dress = { h: 0.5, lo: 6.78, hi: 9.32, f: [0.1, 0.05], fz: 0.34, top: 10.5, out: 0.44, eave: 1.32 };
const D2: Dress = { h: 0.48, lo: 11.32, hi: 13.62, f: [0.12, 0.06], pier: { w: 0.24, d: 0.09, cap: 'plain', foot: 0.18 }, con: 0.4, fz: 0.26, top: 14.8, out: 0.44, rise: 0.62, round: true, eave: 1.34, stand: 0.76 };
const D3: Dress = { h: 0.48, lo: 15.75, hi: 17.85, f: [0.24, 0.07], con: 0.3, fz: 0.24, top: 18.72, out: 0.36, eave: 1.18, stand: 0.74 };

/** half column with a leaf head */
const half = (t: Part, m: string, x: number, y0: number, y1: number, r: number): void => { t.box(m, x - r * 1.35, x + r * 1.35, y0, y0 + 0.1, 0, r * 1.5); t.curve(() => t.lathe(m, [[r * 1.3, y0 + 0.1], [r * 1.3, y0 + 0.18], [r * 1.02, y0 + 0.26], [r, y0 + 0.9], [r * 0.86, y1 - 0.34]], x, 0.02, 7, -Math.PI / 2, Math.PI / 2)); leafCap(t, m, x, y1, r * 1.9, r * 1.05); };
/** what hangs under the eaves: bracket wrapped in leaves with fruit below it */
const drop = (q: Part, x: number, z: number): void => stamp(q, 'ebend drop', x, 0, z, (t) => { const m = M.trim; t.box(m, -0.2, 0.2, 21.0, 22.2, 0, 0.2); t.box(m, -0.3, 0.3, 21.94, 22.2, 0, 0.42); t.limb(m, [0, 21.95, 0.26], [0, 21.0, 0.12], 0.24, 0.07, 7); t.detail(0.1, () => { for (const s of [-1, 0, 1]) leaf(t, m, [s * 0.1, 22.0], [s * 0.34, 21.3], 0.34, 0.24, 0.16, s * 0.1, true); mask(t, m, 0, 21.72, 0.44, 0.34); }); });
const above = (q: Part, xs: number[], z: number, a: number, b: number, own: { first: (x: number) => boolean; second: (x: number) => boolean }, three: number | null): void => {
  const m = M.trim;
  for (const x of xs) {
    if (own.first(x)) stamp(q, 'ebend 8 first', x, 0, z, (t) => { for (const s of [-1, 1]) { t.box(m, s * 0.8 - 0.26, s * 0.8 + 0.26, 5.85, 6.6, 0, 0.3); half(t, m, s * 0.8, 6.68, 9.56, 0.17); } t.box(M.shade, -0.54, 0.54, 5.85, 6.56, 0, 0.02); parapet(t, m, -0.54, 0.54, 5.86, 6.62, 0.26, 0.22); t.run([[-1.06, 0], [1.06, 0]], [[0, 9.54], [0.24, 9.58], [0.26, 9.7], [0.22, 9.72], [0.22, 9.98], [0.34, 10.06], [0, 10.1]], m); });
    if (own.second(x)) { stamp(q, 'ebend 8 second', x, 0, z, (t) => { t.box(m, -0.94, 0.94, 10.56, 11.08, 0, 0.1); consoles(t, m, [-0.8, 0.8], { y: [10.62, 11.08], d: 0.26, w: 0.2, bare: true }); t.box(M.shade, -0.56, 0.56, 10.7, 11.0, 0.1, 0.105); t.run([[-1.02, 0], [1.02, 0]], [[0, 11.06], [0.24, 11.1], [0.3, 11.2], [0.3, 11.26], [0, 11.32]], m); }); }
    shelf(q, m, [x], 0.88, 15.72, { h: 0.16, con: 0.18, d: 0.24, z: () => z });
  }
  // arcade: pairs of small arches between the leaf brackets
  for (const x of xs) for (const u of x === three ? [-1, 0, 1] : [-0.5, 0.5]) { archFrame(q, m, x + u, 0.26, 20.2, 21.5, { w: 0.16, d: 0.07, z }); }
  for (const x of xs) for (const u of x === three ? [-0.5, 0.5] : [0]) stamp(q, 'ebend 8 small', x + u, 0, z, (t) => { t.curve(() => t.lathe(m, [[0.13, 20.12], [0.13, 20.22], [0.09, 20.28], [0.08, 21.0], [0.12, 21.1]], 0, 0.06, 6, -Math.PI / 2, Math.PI / 2)); t.box(m, -0.16, 0.16, 21.1, 21.2, 0, 0.2); });
  for (let i = 0; i + 1 < xs.length; i++) if (xs[i + 1] - xs[i] < 3.4 && xs[i] !== three && xs[i + 1] !== three) drop(q, (xs[i] + xs[i + 1]) / 2, z);
  if (three !== null) for (const s of [-1, 1]) for (const u of [1.72, 2.72]) if (three + s * u > a + 0.2 && three + s * u < b - 0.2) drop(q, three + s * u, z);
  const n = Math.round((b - a) / 0.66); consoles(q, m, Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (b - a)) / n), { y: [22.5, 23.2], d: 0.9, w: 0.2, bare: true, z: () => z });
};
/** strips of long and short stones at the ends of the corner part */
const strip = (q: Part, x: number, dir: 1 | -1, z: number): void => { for (let i = 0; i < 30; i++) { const y = 6.0 + i * 0.435; if (y > 18.9) break; const w = i % 2 ? 0.95 : 0.6; q.box(M.trim, dir > 0 ? x : x - w, dir > 0 ? x + w : x, y + 0.03, y + 0.405, z, z + 0.1); } };
const ground = (q: Part, a: number, b: number, z: number, xs: number[], cut: Array<[number, number]> = []): void => {
  const m = M.trim, rings = xs.map((x) => ({ x, w: 1.0, lo: 1.96, hi: 4.2, arch: true, free: 0.62 })), base = xs.map((x) => ({ x, w: 2.1, lo: 0.6, hi: 1.7 }));
  let x = a; for (const [c, d] of [...cut, [b, b]]) { if (c - x > 0.3) facets(q, M.low, x, c, 0.62, 4.84, z, { h: 0.47, len: 1.0, d: 0.1, wins: [...rings, ...base] }); x = d; }
  for (const c of xs) { facetRing(q, M.low, c, 3.7, 0.56, 1.08, 7, 0.13, z); stamp(q, 'ebend 8 low', c, 0, z, (t) => { consoles(t, m, [0], { y: [4.16, 4.84], d: 0.3, w: 0.32 }); t.run([[-1.06, 0], [1.06, 0]], [[0, 1.7], [0.16, 1.74], [0.24, 1.86], [0, 1.94]], m); t.box(m, -0.62, 0.62, 1.0, 1.7, 0, 0.06); consoles(t, m, [-0.78, 0.78], { y: [1.1, 1.72], d: 0.2, w: 0.24, bare: true }); for (const s of [-1, 1]) t.box(M.low, s * 0.53 - 0.03, s * 0.53 + 0.03, 1.94, 3.7, 0, 0.04); }); }
};
const win = (x: number): Hole[] => [{ x, w: 1.0, lo: 1.96, hi: 4.2, arch: true, as: 'sash', m: M.sash, ring: 0, rows: 1 }, { x, w: 0.9, lo: -0.7, hi: 0.3, as: 'slot' }];
const small = (xs: number[], three: number): number[] => xs.flatMap((x) => (x === three ? [x - 1, x, x + 1] : [x - 0.5, x + 0.5]));
const G = { top: 4.9, wall: M.low, trim: M.trim, course: 0, foot: [0.42, 0.08, M.foot] as [number, number, string] };

/** porch: two pairs of columns on pedestals, round reliefs and niches between them, arch with two women, balcony, and a second balcony on brackets over the first floor */
const porch = (q: Part): void => {
  const m = M.trim, z = 0.72, hi = 4.24, w = 2.5; at(q, 0.14, (t) => { t.box(m, MID - 4.0, MID - 1.7, -1, 4.9, -0.1, 0); t.box(m, MID + 1.7, MID + 4.0, -1, 4.9, -0.1, 0); t.wall(m, MID - 1.7, MID + 1.7, -1.6, 4.9, [{ x: MID, w, lo: -1.6, hi, arch: true }], 0, 0.2); passageDoor(t, { x: MID, w, hi, z: 0, back: -0.8, wall: m, wood: M.wood, lo: -0.72 }); archFrame(t, m, MID, w / 2, 1.0, hi, { w: 0.26, d: 0.12 }); consoles(t, m, [MID], { y: [hi - 0.04, 4.9], d: 0.36, w: 0.36 }); });
  for (const s of [-1, 1] as const) {
    spandrelWoman(q, m, MID + s * 1.02, 4.16, 0.26, s); const c = MID + s * 2.86; q.box(M.foot, c - 1.2, c + 1.2, -1.6, 0.0, 0, z + 0.5); q.box(m, c - 1.16, c + 1.16, 0, 0.86, 0, z + 0.44); q.run([[c - 1.16, 0], [c - 1.16, z + 0.44], [c + 1.16, z + 0.44], [c + 1.16, 0]], [[0, 0.78], [0.1, 0.84], [0.12, 0.96], [-0.5, 1.0]], m);
    for (const u of [-0.74, 0.74]) stamp(q, 'ebend 8 column', c + u, 0, z, (t) => { t.box(m, -0.4, 0.4, 1.0, 1.1, -0.4, 0.4); t.curve(() => { t.lathe(m, [[0.38, 1.1], [0.38, 1.2], [0.3, 1.28], ...[0, 1, 2].flatMap((i): Array<[number, number]> => [[0.29, 1.3 + i * 0.44], [0.35, 1.33 + i * 0.44], [0.35, 1.6 + i * 0.44], [0.29, 1.63 + i * 0.44]]), [0.29, 2.6], [0.25, 4.56]], 0, 0, 14); }); t.box(m, -0.26, 0.26, 4.5, 4.86, -0.26, 0.24); at(t, 0, (o) => ionicCap(o, m, 0, 4.9, 0.56, 0.3)); });
    at(q, 0.14, (t) => { t.curve(() => { t.arc(m, c, 3.5, 0.34, 0.44, 0, 0.07, 0, Math.PI * 2, 16); }); mask(t, m, c, 3.5, 0.02, 0.36); t.detail(0.09, () => rosette(t, m, c, 3.5, 0.0, 0.32)); t.box(m, c - 0.6, c + 0.6, 2.68, 2.8, 0, 0.07); t.arc(M.shade, c, 2.2, 0, 0.36, 0, 0.012, 0, Math.PI, 12); t.box(M.shade, c - 0.36, c + 0.36, 1.1, 2.2, 0, 0.012); archFrame(t, m, c, 0.36, 1.1, 2.56, { w: 0.07, d: 0.05 }); });
    q.box(m, c - 1.12, c + 1.12, 4.9, 5.1, 0, z + 0.36); consoles(q, m, [c - 0.92, c - 0.5, c + 0.5, c + 0.92], { y: [5.1, 5.52], d: 0.5, w: 0.24, bare: true, z: () => z + 0.1 }); q.box(m, c - 1.08, c + 1.08, 5.1, 5.54, 0, z + 0.2);
  }
  // the round shell over the arch
  q.curve(() => q.lathe(m, [[0.12, 4.9], [0.5, 5.02], [0.86, 5.26], [0.92, 5.46]], MID, 0.2, 14, -Math.PI / 2, Math.PI / 2));
  stoneBalcony(q, m, MID - 4.35, MID + 4.35, 5.86, 1.72, [], { posts: [MID - 2.3, MID + 2.3], h: 0.84, shade: M.shade });
  // between the two windows over the porch: niche with a shell, columns, brackets of the upper balcony
  for (const u of [-2.4, -0.72, 0.72, 2.4]) half(q, m, MID + u, 6.0, 9.56, 0.19);
  q.box(m, MID - 0.52, MID + 0.52, 5.86, 9.4, 0, 0.08); at(q, 0.08, (t) => { t.arc(M.shade, MID, 8.66, 0, 0.34, 0, 0.012, 0, Math.PI, 12); t.box(M.shade, MID - 0.34, MID + 0.34, 6.8, 8.66, 0, 0.012); archFrame(t, m, MID, 0.34, 6.8, 9.0, { w: 0.07, d: 0.05 }); t.detail(0.08, () => { for (let i = 0; i < 5; i++) { const g = Math.PI * (0.14 + i * 0.18); t.limb(m, [MID, 8.62, 0.02], [MID + Math.cos(g) * 0.3, 8.62 + Math.sin(g) * 0.3, 0.03], 0.02, 0.05, 4); } }); });
  q.run([[MID - 2.66, 0], [MID - 2.66, 0.24], [MID + 2.66, 0.24], [MID + 2.66, 0]], [[0, 9.54], [0.04, 9.6], [0.06, 9.72], [0, 9.76], [0, 9.94]], m); q.box(m, MID - 2.66, MID + 2.66, 9.74, 9.96, 0, 0.24);
  consoles(q, m, run(MID - 2.5, MID + 2.5, 9), { y: [9.9, 10.5], d: 0.9, w: 0.26, bare: true, z: () => 0.12 }); stoneBalcony(q, m, MID - 2.95, MID + 2.95, 10.84, 1.24, [], { posts: [MID - 1.0, MID + 1.0], h: 0.72, shade: M.shade });
  at(q, z + 0.44, (t) => { bluePlate(t, MID + 2.2, 0.42, 0.01, 'Ebendorferstr.', '8', 0.4); });
};
/** bay at the corner: two storeys, columns below, women as pillars above, broken segment and balustrade on top */
const corner = (q: Part): void => {
  const m = M.trim, d = 1.22, h = 1.5, pts: Array<[number, number]> = [[BAY - h, OUT], [BAY - h, d], [BAY + h, d], [BAY + h, OUT]];
  bay(q, { pts, m: M.wall, trim: m, shade: M.shade, sash: M.sash, foot: 5.62, top: 14.86, floors: [{ lo: 6.95, hi: 9.5, w: [0.6, 0, 0.6] }, { lo: 11.45, hi: 13.7, w: [0.6, 0, 0.6] }], bands: [[5.62, 5.98, 0.3], [6.66, 6.84, 0.12], [9.84, 10.6, 0.4], [11.14, 11.32, 0.14], [14.1, 14.9, 0.44]] });
  at(q, d, (t) => {
    for (const [lo, hi] of [[6.95, 9.5], [11.45, 13.7]]) { t.pane({ x: 0, w: 0.92, lo, hi }, 0.02, M.sash, 2, 1, 0.055); for (const s of [-1, 1]) { t.pane({ x: s * 0.86, w: 0.24, lo, hi }, 0.02, M.sash, 1, 0, 0.04); t.box(m, s * 1.24 - 0.24, s * 1.24 + 0.24, lo - 0.1, hi + 0.12, 0, 0.12); leafCap(t, m, s * 1.24, hi + 0.18, 0.42, 0.12); if (lo < 8) half(t, m, s * 0.6, lo - 0.08, hi + 0.18, 0.13); else { t.box(m, s * 0.6 - 0.13, s * 0.6 + 0.13, lo - 0.08, lo + 1.0, 0, 0.18); t.limb(m, [s * 0.6, lo + 1.0, 0.12], [s * 0.6, lo + 1.7, 0.14], 0.1, 0.15, 7); t.ball(m, [s * 0.6, lo + 1.92, 0.16], [0.09, 0.12, 0.1], 7); t.box(m, s * 0.6 - 0.16, s * 0.6 + 0.16, lo + 2.05, hi + 0.2, 0, 0.24); } } t.box(m, -1.5, 1.5, hi + 0.16, hi + 0.4, 0, 0.14); }
    for (const y of [5.98, 10.6]) { const y1 = y + 0.66; for (const x of [-1.24, -0.6, 0.6, 1.24]) t.box(m, x - 0.16, x + 0.16, y, y1, 0, 0.1); for (const [a, b] of [[-1.08, -0.76], [-0.44, 0.44], [0.76, 1.08]]) { t.box(M.shade, a, b, y, y1, 0, 0.01); parapet(t, m, a, b, y, y1, 0.09, 0.2); } }
    // broken segment
    for (const s of [-1, 1]) { t.arc(m, 0, 13.9, 1.84, 2.0, 0, 0.42, s > 0 ? 0.5 : Math.PI - 1.02, s > 0 ? 1.02 : Math.PI - 0.5, 6); t.arc(m, s * 0.86, 15.62, 0, 0.2, 0, 0.46, 0, Math.PI * 2, 10); }
  }, BAY);
  const y = 15.0; at(q, 0.4, (t) => { for (const x of [-1.0, 1.0]) { t.box(m, x - 0.2, x + 0.2, y, y + 1.0, 0, 0.5); t.ball(m, [x, y + 1.16, 0.25], [0.16, 0.17, 0.16], 8); } parapet(t, m, -0.8, 0.8, y, y + 0.94, 0.46, 0.24); }, BAY); deck(q, m, [[BAY - h, OUT], [BAY - h, d], [BAY + h, d], [BAY + h, OUT]], y, true);
  for (const s of [-1, 1] as const) { const x = BAY + s * 1.34; consoles(q, m, [x], { y: [5.02, 5.64], d: 0.94, w: 0.4, z: () => OUT }); q.box(m, x - 0.34, x + 0.34, 4.84, 5.04, OUT, OUT + 0.6); q.box(m, x - 0.26, x + 0.26, 1.9, 2.92, OUT, OUT + 0.34); q.box(m, x - 0.32, x + 0.32, 1.7, 1.94, OUT, OUT + 0.42); atlant(q, m, x, 2.66, 2.36, OUT + 0.02, s); }
  bluePlate(q, 0.9, 2.95, OUT + 0.14, 'Grillparzerstraße', '', 0.96);
};
const mid = (x: number): boolean => Math.abs(x - MID) < 2;
const W: Side = {
  edges: [0, 1, 2, 3, 4], L: LW, xs: XW, out: [[EW, LW, OUT]], turn: [0, OUT],
  rows: { 1: { own: { 4: { dress: { ...D1, top: undefined, fz: 0 } }, 5: { dress: { ...D1, top: undefined, fz: 0 } } } }, 4: { xs: small(XW, 34.85) } },
  base: [{ ...G, a: 0, b: EW, holes: [...XW.slice(0, 10).filter((x) => Math.abs(x - MID) > 4).flatMap(win), { x: MID, w: 3, lo: -1.6, hi: 4.7, as: 'none', open: true, ring: 0 }] }, { ...G, a: EW, b: LW, z: OUT, holes: win(34.85) }],
  more: (q) => { const x = XW.slice(0, 10); above(q, x, 0, 0, EW, { first: (u) => !mid(u), second: (u) => !mid(u) }, null); above(q, [34.85], OUT, EW, LW, { first: () => true, second: () => true }, 34.85); drop(q, 0.12, 0); ground(q, 0, EW, 0, x.filter((u) => Math.abs(u - MID) > 4), [[MID - 4.05, MID + 4.05]]); ground(q, EW, LW, OUT, [34.85]); strip(q, EW, 1, OUT); strip(q, LW, -1, OUT); porch(q); bluePlate(q, 36.9, 2.95, OUT + 0.14, 'Ebendorferstraße', '', 0.96); },
};
const N: Side = {
  edges: [6], L: LG, xs: XG, out: [[0, EG, OUT]], turn: [OUT, 0], rows: { 1: { own: { 0: { win: null, dress: null } } }, 2: { own: { 0: { win: null, dress: null } } }, 4: { xs: small(XG, BAY) } },
  base: [{ ...G, a: 0, b: EG, z: OUT, holes: win(BAY) }, { ...G, a: EG, b: LG, holes: XG.slice(1).flatMap(win) }],
  more: (q) => { above(q, [BAY], OUT, 0, EG, { first: () => false, second: () => false }, BAY); above(q, XG.slice(1), 0, EG, LG, { first: () => true, second: () => true }, null); ground(q, 0, EG, OUT, [BAY]); ground(q, EG, LG, 0, XG.slice(1)); strip(q, 0, 1, OUT); strip(q, EG, -1, OUT); corner(q); namePlate(q, (XG[XG.length - 2] + XG[XG.length - 1]) / 2, 2.0, 0.17, 'CASPAR', '#22282b', 0.86); },
};
/** the corner cut off, in long stones from the pavement to the arcade */
const C: Side = {
  edges: [5], L: 1.0, xs: [0.5], out: [[0, 1.0, OUT]], turn: [0.05, 0.05], rows: Object.fromEntries([1, 2, 3, 4].map((k) => [k, { own: { 0: { win: null, dress: null } } }])),
  base: [{ ...G, a: 0, b: 1.0, z: OUT, holes: [] }],
  more: (q) => { for (let i = 0; i < 30; i++) q.box(M.trim, -0.03, 1.03, 6.03 + i * 0.435, 6.405 + i * 0.435, OUT, OUT + 0.1); for (let i = 0; i < 9; i++) q.box(M.trim, -0.03, 1.03, 0.65 + i * 0.47, 1.07 + i * 0.47, OUT, OUT + 0.08); drop(q, 0.5, OUT); consoles(q, M.trim, [0.5], { y: [22.5, 23.2], d: 0.9, w: 0.2, bare: true, z: () => OUT }); },
};
const storeys: Storey[] = [
  { y: [4.9, 10.4], w: 1.0, lo: 6.78, hi: 9.32, dress: D1, face: 'joints', course: 0.56, len: 1.7 }, { y: [10.4, 15.0], w: 0.96, lo: 11.32, hi: 13.62, dress: D2, face: 'joints', course: 0.56, len: 1.7 },
  { y: [15.0, 19.1], w: 0.96, lo: 15.75, hi: 17.85, dress: D3, face: 'joints', course: 0.56, len: 1.7 }, { y: [19.1, 23.8], w: 0.52, lo: 20.2, hi: 21.5, arch: true },
];
const members: FrontMember[] = [{ is: 'belt', y: [0.4, 0.62], d: 0.14 }, { is: 'belt', y: [4.84, 5.06], d: 0.1 }, { is: 'belt', y: [5.3, 5.86], d: 0.46, teeth: true }, { is: 'belt', y: [6.6, 6.74], d: 0.16 }, { is: 'belt', y: [19.1, 19.34], d: 0.1 }, { is: 'belt', y: [19.6, 20.1], d: 0.34 }, { is: 'cornice', y: [23.16, 23.8], d: 1.12, under: 'none' }];
export const e8 = house(S, 'N8', { id: 'context-1261', photos: ['commons:Ebendorferstraße 10.JPG', 'commons:Ebendorferstraße 11.JPG', 'commons:Ebendorferstraße 12.JPG', 'commons:Ebendorferstr8.jpg'], up: 0.85, top: 23.8, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [W, C, N] });

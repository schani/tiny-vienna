import { Part } from '../../heroes/iconicKit';
import { festoon, leaf, mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { archFrame, at, consoles, fan, field, house, openGable, passageDoor, run, type Band, type Other, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { column, deck, parapet, pier, stoneBalcony, type Dress } from './textilKit';

export const S = 'grillp';
/** Grillparzerstraße 5 with Ebendorferstraße: round corner, rough courses below, fluted giant pilasters, arched windows under hoods, a loggia of columns over three windows in the Ebendorferstraße. */
const M = { wall: '#cdc8be', trim: '#d0ccc2', low: '#a9a399', mid: '#b5afa5', dark: '#6f6a62', foot: '#96928b', shade: '#aca79d', white: '#d6d4ce', sash: 'sash#5b322e', wood: 'sash#35241d' };
const LE = 27.78, LC = 2.04, LN = 24.56, XE = [3.6, 7.46, 10.23, 13.89, 17.55, 20.32, 24.18], XN = [3.55, ...run(7.27, 23.75, 7)], GATE = XN[4], MID = 13.89;
const D2: Dress = { h: 0.54, lo: 8.82, hi: 11.06, f: [0.2, 0.09], top: 11.5, out: 0.18, eave: 0.96 };
const D3: Dress = { h: 0.5, lo: 13.36, hi: 15.6, f: [0, 0], con: 0.62, fz: 0, top: 16.42, out: 0.44, rise: 0.4, round: true, eave: 1.2, stand: 0.92 };
const D4: Dress = { h: 0.5, lo: 18.06, hi: 20.12, f: [0.16, 0.07] };
const D5: Dress = { h: 0.46, lo: 22.42, hi: 24.32, f: [0, 0], con: 0.3, top: 24.94, out: 0.32, rise: 0.36, eave: 1.06, stand: 0.8 };

/** pilaster two storeys high, fluted, on a pedestal, with leaves on its head */
const giant = (q: Part, x: number, w: number, z = 0): void => stamp(q, `grill 5 giant ${w}`, x, 0, z, (t) => { const m = M.trim; t.box(m, -w / 2 - 0.1, w / 2 + 0.1, 12.6, 14.0, 0, 0.16); t.run([[-w / 2 - 0.12, 0], [-w / 2 - 0.12, 0.17], [w / 2 + 0.12, 0.17], [w / 2 + 0.12, 0]], [[0, 13.94], [0.07, 14.02], [0.08, 14.12], [-0.1, 14.18]], m); field(t, m, -w / 2 + 0.02, w / 2 - 0.02, 12.9, 13.8, 0.16, 0.05, 0.03); pier(t, m, 0, w, 14.14, 20.62, 0.13, 'leaves', { flutes: 5, foot: 0.26, dark: M.shade }); });
const frieze = (q: Part, x0: number, x1: number, xs: number[]): void => {
  const m = M.trim;
  // heads between leaves under the main ledge, brackets in pairs with roses between them under the eaves
  for (const x of xs) carve(q, m, x, 11.92, 0.7, 0.34, 0.03, true);
  const n = Math.round((x1 - x0) / 1.45), s = (x1 - x0) / n; for (let i = 0; i < n; i++) { const c = x0 + (i + 0.5) * s; consoles(q, m, [c - 0.3, c + 0.3], { y: [25.36, 25.92], d: 0.66, w: 0.22, bare: true }); q.detail(0.09, () => { rosette(q, m, c - s / 2, 25.62, 0.03, 0.15); }); }
};
const upper = (q: Part, xs: number[], pil: Array<[number, number]>, end: [number, number]): void => {
  const m = M.trim;
  for (const x of xs) {
    stamp(q, 'grill 5 axis', x, 0, 0, (t) => {
      // carved sill, arch with a head and rough wedges; three parapets of balusters; heads over the fourth row
      t.box(m, -0.94, 0.94, 3.78, 4.4, 0, 0.12); t.run([[-1.0, 0], [1.0, 0]], [[0, 4.36], [0.2, 4.4], [0.24, 4.5], [0, 4.54]], m); carve(t, m, 0, 4.08, 0.72, 0.36, 0.12, true);
      for (const [y0, y1] of [[8.02, 8.76], [12.6, 13.32], [17.2, 17.98]]) { for (const u of [-1, 1]) { t.box(m, u * 0.78 - 0.17, u * 0.78 + 0.17, y0, y1 - 0.1, 0, 0.2); t.box(m, u * 0.78 - 0.2, u * 0.78 + 0.2, y1 - 0.12, y1, 0, 0.26); } t.box(M.shade, -0.62, 0.62, y0, y1 - 0.1, 0, 0.02); parapet(t, m, -0.61, 0.61, y0, y1, 0.2, 0.32); }
      carve(t, m, 0, 20.56, 0.72, 0.42, 0.06, false); t.box(m, -0.8, 0.8, 22.1, 22.36, 0, 0.12);
      for (const u of [-1, 1]) for (const y of [23.0, 24.0]) t.box(m, u * 0.74 - 0.12, u * 0.74 + 0.12, 22.36, 24.2, 0, y > 23.5 ? 0.06 : 0.04);
    });
    archFrame(q, m, x, 0.53, 4.5, 6.94, { w: 0.2, d: 0.1, key: 'head' }); archFrame(q, m, x, 0.5, 13.36, 15.6, { w: 0.18, d: 0.09, key: 'scroll' }); archFrame(q, m, x, 0.46, 22.42, 24.32, { w: 0.16, d: 0.08, key: 'scroll' });
  }
  for (const [x, w] of pil) { giant(q, x, w); stamp(q, 'grill 5 drop', x, 0, 0, (t) => { t.box(m, -0.26, 0.26, 21.6, 24.9, 0, 0.08); t.box(m, -0.32, 0.32, 24.76, 24.96, 0, 0.14); t.detail(0.09, () => { for (const v of [22.2, 23.0, 23.8]) { for (const u of [-1, 1]) leaf(t, m, [u * 0.02, v], [u * 0.17, v + 0.46], 0.18, 0.08, 0.07, 0, true); } mask(t, m, 0, 24.52, 0.08, 0.3); }); }); }
  frieze(q, end[0], end[1], xs);
};
/** shop windows and doors at the ground: white frames, three wedges over each */
const low = (q: Part, xs: number[]): void => { for (const x of xs) { fan(q, M.trim, x, 3.08, 3.56, 0.14); for (const s of [-1, 1]) q.box(M.white, x + s * 0.63 - 0.09, x + s * 0.63 + 0.09, 0, 3.08, 0, 0.07); q.box(M.white, x - 0.54, x + 0.54, 2.96, 3.08, 0, 0.07); } };
const attic = (q: Part, a: number, b: number): void => { q.box(M.wall, a, b, 26.4, 27.0, -0.5, -0.06); q.run([[a, -0.06], [b, -0.06]], [[0, 26.94], [0.08, 26.98], [0.1, 27.1], [-0.5, 27.14]], M.trim); const n = Math.round((b - a) / 2.8); for (let i = 0; i <= n; i++) { const x = a + 0.3 + (i * (b - a - 0.6)) / n; q.box(M.trim, x - 0.3, x + 0.3, 26.4, 27.2, -0.54, 0); } };
const ROUGH: Band = { h: 0.42, d: 0.07, gap: 0.05, m: M.low, dark: M.dark, y: [0.9, 3.5] }, ONE: Band = { h: 0.37, d: 0.09, gap: 0.05, m: M.mid, dark: M.dark, y: [3.84, 7.66] };
const G = { top: 7.96, wall: M.mid, trim: M.trim, course: 0, split: 3.6, foot: [0.88, 0.06, M.foot] as [number, number, string] };
const first = (xs: number[]): Hole[] => xs.map((x): Hole => ({ x, w: 1.06, lo: 4.5, hi: 6.94, arch: true, as: 'sash', m: M.sash, ring: 0, rows: 1 }));
const shop = (x: number, kind: Hole['kind'], unit: [number, number], as: Hole['as'] = 'shop'): Hole => ({ x, w: 1.08, lo: as === 'glazed' ? -0.1 : 0.3, hi: 2.96, as, m: M.wood, ring: 0, kind, unit });
const gate = (q: Part): void => {
  const x = GATE, m = M.trim, w = 1.9, hi = 4.62, y = hi - w / 2; passageDoor(q, { x, w, hi, z: 0, back: -0.9, wall: m, wood: M.wood });
  q.arc(m, x, y, w / 2, w / 2 + 0.24, 0, 0.12, 0, Math.PI, 18); q.box(m, x - 1.72, x + 1.72, hi + 0.2, 5.2, 0, 0.12);
  for (const s of [-1, 1]) { const c = x + s * 1.4; q.box(M.foot, c - 0.34, c + 0.34, -1, 0.9, 0, 0.42); q.box(m, x + s * (w / 2 + 0.12) - 0.13, x + s * (w / 2 + 0.12) + 0.13, -1, y, 0, 0.1); stamp(q, 'grill 5 post', c, 0, 0, (t) => { t.box(m, -0.26, 0.26, 0.9, 4.5, 0, 0.3); field(t, m, -0.18, 0.18, 1.2, 4.0, 0.3, 0.05, 0.03); consoles(t, m, [0], { y: [4.4, 5.2], d: 0.5, w: 0.44 }); t.detail(0.09, () => { rosette(t, m, 0, 2.6, 0.31, 0.15); festoon(t, m, -0.16, 0.16, 3.7, 0.33, 0.3, 0.05); }); }); q.detail(0.09, () => leaf(q, m, [x + s * 0.3, hi + 0.3], [x + s * 1.0, hi - 0.1], 0.4, 0.05, 0.1, s * 0.1, true)); }
  openGable(q, m, x, 1.86, 5.6, 0.62, 0.62, 0.36);
  // woman sitting between the halves of the gable with a shield
  q.box(m, x - 0.42, x + 0.42, 5.56, 5.9, 0, 0.5); q.limb(m, [x, 5.9, 0.3], [x + 0.04, 6.7, 0.24], 0.26, 0.17, 9); q.ball(m, [x + 0.05, 7.0, 0.26], [0.13, 0.17, 0.14], 9); q.limb(m, [x - 0.1, 6.02, 0.34], [x - 0.5, 5.8, 0.44], 0.15, 0.09, 7); q.limb(m, [x + 0.16, 6.62, 0.26], [x + 0.5, 6.3, 0.34], 0.07, 0.05, 6); q.ball(m, [x + 0.52, 6.14, 0.34], [0.24, 0.32, 0.08], 9); q.detail(0.09, () => { for (const u of [-1, 1]) leaf(q, m, [x + u * 0.2, 6.0], [x + u * 0.7, 5.74], 0.4, 0.3, 0.14, u * 0.1, true); });
  bluePlate(q, x + 1.4, 2.0, 0.34, 'Grillparzerstr.', '5', 0.42);
};
/** three windows close together with columns, one group over the other: scrolls, balcony, four columns, balcony, arches */
const loggia = (q: Part): void => {
  const m = M.trim, c = [-2.24, -0.8, 0.8, 2.24], d = 1.0;
  consoles(q, m, c.map((u) => MID + u), { y: [6.9, 7.8], d: 0.86, w: 0.42, foot: 0.7 }); carve(q, m, MID, 7.36, 0.6, 0.5, 0.06, true); for (const u of [-1.5, 1.5]) carve(q, m, MID + u, 7.36, 0.5, 0.44, 0.06, false);
  for (const [y, h] of [[8.06, 0.88], [12.66, 0.8]] as Array<[number, number]>) {
    q.run([[MID - 2.62, 0], [MID - 2.62, d + 0.14], [MID + 2.62, d + 0.14], [MID + 2.62, 0]], [[-0.18, y - 0.36], [-0.06, y - 0.26], [-0.02, y - 0.16], [0.05, y - 0.05], [0.05, y], [-0.2, y]], m); deck(q, M.shade, [[MID - 2.5, 0], [MID - 2.5, d], [MID + 2.5, d], [MID + 2.5, 0]], y - 0.35, false, 0.7); deck(q, m, [[MID - 2.62, 0], [MID - 2.62, d + 0.12], [MID + 2.62, d + 0.12], [MID + 2.62, 0]], y - 0.01, true);
    for (const u of c) { q.box(m, MID + u - 0.24, MID + u + 0.24, y, y + h - 0.08, d - 0.42, d + 0.04); q.box(m, MID + u - 0.29, MID + u + 0.29, y + h - 0.08, y + h, d - 0.47, d + 0.09); }
    const iron = 'iron#2a2b2d'; for (const [a, b] of [[c[0], c[1]], [c[1], c[2]], [c[2], c[3]]]) { const [e, f] = [MID + a + 0.24, MID + b - 0.24]; q.box(iron, e, f, y + h - 0.08, y + h - 0.03, d - 0.08, d - 0.03); q.box(iron, e, f, y + 0.1, y + 0.13, d - 0.07, d - 0.04); q.detail(0.04, () => { const n = Math.round((f - e) / 0.12); for (let i = 0; i <= n; i++) { const x = e + (i * (f - e)) / n, t = i / n, bow = 0.16 * Math.sin(Math.PI * t) ** 0.5; q.limb(iron, [x, y + 0.1, d - 0.055], [x, y + h * 0.4, d + bow], 0.008, 0.008, 3); q.limb(iron, [x, y + h * 0.4, d + bow], [x, y + h - 0.05, d - 0.055], 0.008, 0.008, 3); } }); }
  }
  for (const u of c) { column(q, m, M.shade, MID + u, d - 0.2, 0.19, 8.94, 12.02); q.box(m, MID + u - 0.24, MID + u + 0.24, 12.02, 12.32, 0, d + 0.02); q.box(m, MID + u - 0.16, MID + u + 0.16, 8.2, 12.0, 0, 0.1); }
  for (const [u, h] of [[-1.45, 0.4], [0, 0.56], [1.45, 0.4]] as Array<[number, number]>) { q.prism(m, [[MID + u - 0.13, 11.06], [MID + u + 0.13, 11.06], [MID + u + 0.2, 11.5], [MID + u - 0.2, 11.5]], 0, 0.14); archFrame(q, m, MID + u, h, 13.1, 15.6, { w: 0.14, d: 0.09, key: 'head' }); archFrame(q, m, MID + u, h - 0.06, 22.42, 24.32, { w: 0.13, d: 0.08 }); archFrame(q, m, MID + u, h, 4.5, 6.9, { w: 0.14, d: 0.1 }); }
  consoles(q, m, [-2.16, -0.74, 0.74, 2.16].map((u) => MID + u), { y: [15.6, 16.2], d: 0.3, w: 0.2 }); q.run([[MID - 2.5, 0], [MID + 2.5, 0]], [[0, 16.18], [0.3, 16.22], [0.36, 16.34], [0.44, 16.42], [0, 16.46]], m);
  stoneBalcony(q, m, MID - 1.1, MID + 1.1, 17.2, 0.8, [MID - 0.8, MID + 0.8], { h: 0.76, con: 0.7, shade: M.shade }); for (const u of [-1.7, 1.7]) carve(q, m, MID + u, 16.86, 0.55, 0.4, 0.04, false);
  openGable(q, m, MID, 2.3, 24.94, 0.5, 0.34, 0.4); carve(q, m, MID, 20.6, 1.9, 0.44, 0.06, true);
};
const storeys: Storey[] = [
  { y: [7.9, 12.3], w: 1.08, lo: 8.82, hi: 11.06, wall: M.mid, dress: D2, band: { h: 0.37, d: 0.09, gap: 0.05, m: M.mid, dark: M.dark, y: [8.04, 11.36], free: 0.22 } },
  { y: [12.3, 17.0], w: 1.0, lo: 13.36, hi: 15.6, arch: true, dress: D3 },
  { y: [17.0, 21.2], w: 1.0, lo: 18.06, hi: 20.12, dress: D4 },
  { y: [21.2, 26.4], w: 0.92, lo: 22.42, hi: 24.32, arch: true, dress: D5 },
];
const E3 = [...XE.slice(0, 3), MID - 1.45, MID, MID + 1.45, ...XE.slice(4)], trio = (w: [number, number], more: object = {}): Other => ({ xs: E3, own: { 3: { win: { w: w[1], ...more }, dress: null }, 4: { win: { w: w[0], ...more }, dress: null }, 5: { win: { w: w[1], ...more }, dress: null } } });
const E: Side = {
  edges: [5], L: LE, xs: XE, band: [ROUGH, ONE], rows: { 1: trio([1.12, 0.8], { lo: 8.1 }), 2: trio([1.12, 0.8], { lo: 12.7, arch: true }), 3: trio([1.0, 0.74]), 4: trio([1.0, 0.68]) },
  base: [{ ...G, a: 0, b: LE, holes: [...first([...XE.slice(0, 3), ...XE.slice(4)]), { x: MID, w: 1.12, lo: 4.5, hi: 6.9, arch: true, as: 'sash', m: M.sash, ring: 0, rows: 1 }, ...[-1.45, 1.45].map((u): Hole => ({ x: MID + u, w: 0.8, lo: 4.5, hi: 6.9, arch: true, as: 'sash', m: M.sash, ring: 0, rows: 1 })), ...XE.map((x, i) => shop(x, i < 3 ? 'generic' : 'bank', i < 3 ? [0.4, 11.4] : [12.4, LE], 'shop'))] }],
  more: (q) => { upper(q, [...XE.slice(0, 3), ...XE.slice(4)], [[1.7, 0.6], [5.5, 0.6], [8.85, 0.46], [18.93, 0.46], [22.3, 0.6], [26.1, 0.6], [27.2, 0.5], [0.6, 0.5]], [0.3, LE]); loggia(q); low(q, XE); stoneBalcony(q, M.trim, 24.18 - 1.45, 24.18 + 1.45, 12.62, 1.0, [23.2, 25.16], { h: 0.74, con: 0.6, shade: M.shade }); attic(q, 0, LE); bluePlate(q, 26.5, 3.3, 0.08, 'Ebendorferstraße', '', 0.96); },
};
const C: Side = {
  edges: [6, 7], L: LC, xs: [1.02], band: [ROUGH, ONE], base: [{ ...G, a: 0, b: LC, holes: [...first([1.02]), shop(1.02, 'bank', [0, LC], 'glazed')] }],
  more: (q) => { upper(q, [1.02], [], [0.2, LC - 0.2]); low(q, [1.02]); attic(q, 0, LC); },
};
const N: Side = {
  edges: [8], L: LN, xs: XN, band: [ROUGH, ONE],
  base: [{ ...G, a: 0, b: LN, holes: [...first(XN.filter((x) => x !== GATE)), { x: GATE, w: 1.9, lo: -1, hi: 4.62, arch: true, as: 'none', open: true, ring: 0 }, ...XN.slice(0, 4).map((x, i) => shop(x, 'bank', [0.4, 14], i === 1 ? 'glazed' : 'shop')), ...XN.slice(5).map((x, i) => shop(x, 'food', [17, LN - 0.3], i === 1 ? 'glazed' : 'shop'))] }],
  more: (q) => { upper(q, XN, [[0.55, 0.5], [1.65, 0.6], [5.42, 0.6], ...XN.slice(1, 7).map((x, i): [number, number] => [(x + XN[i + 2]) / 2, 0.46])], [0, LN - 0.3]); low(q, XN.filter((x) => x !== GATE)); gate(q); stoneBalcony(q, M.trim, XN[2] - 1.4, XN[2] + 1.4, 8.04, 0.95, [XN[2] - 1.0, XN[2] + 1.0], { h: 0.76, con: 0.66, shade: M.shade }); stoneBalcony(q, M.trim, XN[6] - 1.4, XN[6] + 1.4, 8.04, 0.95, [XN[6] - 1.0, XN[6] + 1.0], { h: 0.76, con: 0.66, shade: M.shade }); stoneBalcony(q, M.trim, GATE - 1.55, GATE + 1.55, 12.62, 1.0, [GATE - 1.1, GATE + 1.1], { h: 0.74, con: 0.6, shade: M.shade }); attic(q, 0, LN); bluePlate(q, 1.4, 3.3, 0.08, 'Grillparzerstraße', '', 0.96); },
};
const members: FrontMember[] = [
  { is: 'belt', y: [3.52, 3.78], d: 0.14 }, { is: 'belt', y: [7.66, 7.98], d: 0.2 }, { is: 'belt', y: [12.18, 12.6], d: 0.4, teeth: true }, { is: 'belt', y: [20.86, 21.62], d: 0.5, teeth: true }, { is: 'belt', y: [22.0, 22.12], d: 0.08 }, { is: 'belt', y: [25.0, 25.22], d: 0.14 }, { is: 'cornice', y: [25.86, 26.4], d: 1.0, under: 'none' },
  { is: 'awning', line: 2, over: [4.55, 7.3], y: 3.5, z: 0.1, awning: { m: '#5f2f30', d: 1.5, drop: 0.5, valance: 0.24, s: 'Feinkost zum Rathaus', ink: '#d9c9a4' } },
];
export const g5 = house(S, 'N5', { id: 'context-1264', photos: ['commons:Grillparzerstraße 02.JPG', 'commons:Grillparzerstraße 03.JPG'], top: 26.4, wall: M.wall, trim: M.trim, rough: M.mid, sash: M.sash, foot: M.foot, members, storeys, sides: [E, C, N] });

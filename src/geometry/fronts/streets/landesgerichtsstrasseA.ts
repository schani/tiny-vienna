import { Part } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { curl } from './boersegasseF';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, bay, consoles, cornerStones, depth, fan, house, passageDoor, run, shelf, type Band, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { parapet, type Dress } from './textilKit';

/** Landesgerichtsstraße 20, Liebiggasse 8 and Rathausstraße 19: yellow house with two storeys of dark red wall between its yellow bands, corner rooms with a bay on a large scroll, arched openings in thick courses below. */
export const S = 'landesg';
const M = { wall: '#ceb27a', trim: '#d3b981', low: '#c4a66c', join: '#80683f', red: '#7f5a4d', foot: '#a89468', shade: '#a98f5c', sash: 'sash#4a3a2c', wood: 'sash#4d3b2b', gate: 'sash#8b9092' };
const LW = 35.99, LS = 51.25, LE = 36.04, P = 7.7;
const XW = [...run(1.6, 25.75, 9), 32.15], XS = [3.83, ...run(9.15, 42.1, 12), 47.4], XE = [3.86, ...run(10.3, 34.45, 9)];
const D2: Dress = { h: 0.52, lo: 7.2, hi: 9.5, f: [0.12, 0.05], top: 10.3, out: 0.3, eave: 0.98 };
const D3: Dress = { h: 0.5, lo: 12.36, hi: 14.26, f: [0.22, 0.09], top: 14.76, out: 0.3, rise: 0.4, eave: 0.9, field: M.shade };
const D4: Dress = { h: 0.5, lo: 16.7, hi: 18.85, f: [0.24, 0.09] };

const common = (q: Part, side: () => Side, L: number, bays: number[], corner: Array<[number, number]>): void => {
  const s = side(), m = M.trim, z = (x: number): number => depth(s, x), plain = s.xs.filter((x) => !bays.includes(x));
  for (const x of plain) stamp(q, 'landesg low', x, 0, z(x), (t) => { t.run([[-0.92, 0], [0.92, 0]], [[0, 9.9], [0.2, 9.94], [0.24, 10.02], [0, 10.05]], m); t.box(m, -0.7, 0.7, 6.2, 6.96, 0, 0.07); t.prism(m, [[-0.5, 6.34], [0.5, 6.34], [0.5, 6.82], [-0.5, 6.82]], 0.07, 0.12); });
  shelf(q, m, plain, 0.78, 7.18, { z, d: 0.2, h: 0.2, con: 0 }); shelf(q, m, s.xs, 0.8, 16.68, { z, d: 0.24, h: 0.24, con: 0.16 });
  // narrow piers beside the windows of the top storey, small caps on the frames below
  for (const x of s.xs) stamp(q, 'landesg top', x, 0, z(x), (t) => { for (const u of [-1, 1]) { t.box(m, u * 0.74 - 0.13, u * 0.74 + 0.13, 20.9, 23.2, 0, 0.08); t.box(m, u * 0.74 - 0.17, u * 0.74 + 0.17, 23.06, 23.24, 0, 0.12); t.box(m, u * 0.74 - 0.17, u * 0.74 + 0.17, 20.9, 21.12, 0, 0.12); t.box(m, u * 0.66 - 0.1, u * 0.66 + 0.1, 18.62, 19.16, 0, 0.12); } t.run([[-0.8, 0], [0.8, 0]], [[0, 19.06], [0.1, 19.1], [0.15, 19.18], [0, 19.22]], m); });
  for (const x of plain) stamp(q, 'landesg crest', x, 0, z(x), (t) => carve(t, m, 0, 14.92, 0.42, 0.26, 0.3, true));
  const n = Math.round(L / 0.6); consoles(q, m, Array.from({ length: n }, (_, i) => ((i + 0.5) * L) / n), { y: [23.72, 24.46], d: 0.72, w: 0.24, z, bare: true });
  for (const [a, b] of corner) for (const x of [a + 0.34, b - 0.34]) for (const [y0, y1] of [[6.2, 11.6], [12.1, 20.1], [20.9, 23.5]]) cornerStones(q, m, x, 0.68, y0, y1, z((a + b) / 2), 0.46);
};
/** bay of two storeys on one large scroll, a balcony with balusters on top of it */
const oriel = (q: Part, c: number, z: number): void => at(q, z, (t) => {
  const m = M.trim, W: Array<[number, number]> = [[c - 1.8, 0], [c - 1.08, 1.05], [c + 1.08, 1.05], [c + 1.8, 0]];
  bay(t, { pts: W, m: M.wall, trim: m, shade: M.shade, sash: M.sash, foot: 6.2, top: 15.4, floors: [{ lo: 7.2, hi: 9.6, w: [0.5, 1.04, 0.5] }, { lo: 12.36, hi: 14.3, w: [0.5, 1.04, 0.5] }], bands: [[5.92, 6.34, 0.2], [6.98, 7.18, 0.12], [10.5, 10.74, 0.14, true], [11.6, 12.06, 0.26], [14.92, 15.42, 0.3, true]], piers: 0.2 });
  W.slice(0, -1).forEach((p, i) => t.on(p, W[i + 1], (u, l) => { parapet(u, m, 0.2, l - 0.2, 15.44, 16.3, 0.02, 0.26); for (const x of [0.12, l - 0.12]) u.box(m, x - 0.16, x + 0.16, 15.44, 16.36, -0.24, 0.05); if (i === 1) carve(u, m, l / 2, 11.12, 0.8, 0.5, 0.02, true); }));
  // the scroll: shell with ribs that swells from the wall to the underside of the bay
  stamp(t, 'landesg shell', c, 0, 0, (u) => { const n = 7; for (let k = 0; k < n; k++) { const [a, b] = [-0.86 + (k * 1.72) / n, -0.86 + ((k + 1) * 1.72) / n], w = 1 - Math.abs(a + b) / 2.3; const g: Array<[number, number]> = [[3.5, 0.02], [3.9, 0.3], [4.5, 0.4], [5.1, 0.52], [5.6, 0.8], [5.94, 1.02]]; for (let i = 0; i + 1 < g.length; i++) { const f = (x: number, j: number): [number, number, number] => [x * (0.42 + 0.58 * (j / 5)), g[j][0], g[j][1] * (0.55 + 0.45 * w) + 0.03]; u.quad(k % 2 ? m : M.low, f(a, i), f(b, i), f(b, i + 1), f(a, i + 1)); } for (const [x, s] of [[a, -1], [b, 1]]) if (k === 0 && s < 0 || k === n - 1 && s > 0) { for (let i = 0; i + 1 < g.length; i++) { const e = (j: number): [number, number, number] => [x * (0.42 + 0.58 * (j / 5)), g[j][0], g[j][1] * (0.55 + 0.45 * w) + 0.03], o = (j: number): [number, number, number] => [x * (0.42 + 0.58 * (j / 5)), g[j][0], 0]; if (s > 0) u.quad(M.shade, e(i), o(i), o(i + 1), e(i + 1)); else u.quad(M.shade, o(i), e(i), e(i + 1), o(i + 1)); } } } u.box(m, -0.95, 0.95, 5.84, 6.0, 0, 1.04); for (const s of [-1, 1] as const) curl(u, s * 0.34, 3.72, 0.1, 0.3, s, 0.22, 1.6, m); leaf(u, m, [0, 3.7], [0, 3.1], 0.5, 0.06, 0.14, 0, true); });
});
const RUST: Band = { h: 0.42, d: 0.1, gap: 0.07, m: M.low, dark: M.join, y: [0.62, 5.56] }, FINE: Band = { h: 0.42, d: 0.03, gap: 0.03, m: M.wall, dark: M.shade, y: [6.2, 11.5] };
const holes = (xs: number[], gate: number, door: number): Hole[] => xs.map((x, i): Hole => (i === gate ? { x, w: 1.6, lo: -1.2, hi: 4.55, arch: true, as: 'none', open: true, ring: 0.2 } : i === door ? { x, w: 1.3, lo: -0.1, hi: 4.35, arch: true, as: 'glazed', m: M.wood, ring: 0.16, kind: 'generic', unit: [x - 3, x + 3] } : { x, w: 1.3, lo: 0.62, hi: 4.35, arch: true, as: 'sash', m: M.wood, ring: 0.16, cols: 2 }));
const gateAt = (q: Part, x: number, z: number, street: string, no: string): void => { passageDoor(q, { x, w: 1.6, hi: 4.55, z, back: -0.6, wall: M.low, wood: M.gate, lo: -0.4 }); fan(q, M.trim, x, 4.6, 5.24, 0.22, z); bluePlate(q, x + 1.24, 2.7, z + 0.12, street, no, 0.44); };
const G = { top: 6.05, wall: M.low, trim: M.trim, course: 0, foot: [0.62, 0.12, M.foot] as [number, number, string] };
const NONE = { win: null, dress: null };
const W: Side = { edges: [0, 1, 2], L: LW, xs: XW, out: [[28.31, LW, 0.16]], band: RUST, rows: { 1: { own: { 9: NONE } }, 2: { own: { 9: NONE } } }, base: [{ ...G, a: 0, b: 28.31, holes: holes(XW.slice(0, 9), 6, 2) }, { ...G, a: 28.31, b: LW, z: 0.16, holes: [] }], more: (q) => { common(q, () => W, LW, [XW[9]], [[28.31, LW]]); oriel(q, XW[9], 0.16); gateAt(q, XW[6], 0, 'Landesgerichtsstraße', '20'); } };
const B: Side = { edges: [3, 4, 5, 6, 7], L: LS, xs: XS, out: [[P, LS - P, -0.3]], turn: [0.16, 0.16], band: RUST, base: [{ ...G, a: 0, b: P, holes: holes(XS.slice(0, 1), -1, -1) }, { ...G, a: P, b: LS - P, z: -0.3, holes: holes(XS.slice(1, 13), 6, -1) }, { ...G, a: LS - P, b: LS, holes: holes(XS.slice(13), -1, -1) }], more: (q) => { common(q, () => B, LS, [], [[0, P], [LS - P, LS]]); gateAt(q, XS[7], -0.3, 'Liebiggasse', '8'); } };
const R: Side = { edges: [8, 9, 10], L: LE, xs: XE, out: [[0, 7.72, 0.16]], band: RUST, rows: { 1: { own: { 0: NONE } }, 2: { own: { 0: NONE } } }, base: [{ ...G, a: 0, b: 7.72, z: 0.16, holes: [] }, { ...G, a: 7.72, b: LE, holes: holes(XE.slice(1), 2, 5) }], more: (q) => { common(q, () => R, LE, [XE[0]], [[0, 7.72]]); oriel(q, XE[0], 0.16); gateAt(q, XE[3], 0, 'Rathausstraße', '19'); } };
const storeys: Storey[] = [
  { y: [6.05, 12.0], w: 1.04, lo: 7.2, hi: 9.5, dress: D2, wall: M.wall, band: FINE }, { y: [12.0, 16.2], w: 1.0, lo: 12.36, hi: 14.26, dress: D3, wall: M.red },
  { y: [16.2, 20.3], w: 1.0, lo: 16.7, hi: 18.85, dress: D4, wall: M.red }, { y: [20.3, 25.3], w: 0.96, lo: 21.3, hi: 22.95, dress: { h: 0.48, lo: 21.3, hi: 22.95, f: [0.1, 0.05] }, wall: M.wall },
];
const members: FrontMember[] = [{ is: 'belt', y: [5.62, 6.08], d: 0.3 }, { is: 'belt', y: [11.6, 12.06], d: 0.3 }, { is: 'belt', y: [20.1, 20.4], d: 0.18 }, { is: 'belt', y: [20.56, 20.9], d: 0.32 }, { is: 'belt', y: [23.36, 23.6], d: 0.14, teeth: true }, { is: 'cornice', y: [24.42, 25.3], d: 1.0, under: 'none' }];
export const l20 = house(S, 'L20', { id: 'context-1295', photos: ['commons:Rathausstraße 21.JPG', 'commons:Universitätsstraße 06.JPG', 'commons:Rathausstraße 11.JPG'], top: 25.3, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [W, B, R] });

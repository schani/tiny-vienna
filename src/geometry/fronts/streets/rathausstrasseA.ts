import { Part, type Mat } from '../../heroes/iconicKit';
import { leaf, mask } from '../../heroes/ringOrnament';
import type { FrontMember } from '../plan';
import { bluePlate } from './hohenstaufengassePieces';
import type { Hole } from './herrengassePieces';
import { at, cellar, consoles, depth, drums, field, house, mods, passageDoor, plinth, run, shelf, type Band, type House, type Side } from './rathausKit';
import type { Dress } from './textilKit';

/** Rathausstraße 20 with Grillparzerstraße 10: white corner house in bands of plaster below, gables on consoles above, a portal between four columns in drums. */
export const S = 'rathausstr';
const M = { wall: '#d0cec4', trim: '#d4d2c9', low: '#c5c1ba', shade: '#a9a69f', foot: '#8c8a87', boss: '#93918e', sash: 'sash#40322d', wood: 'sash#33241d' };
const LA = 38.32, LB = 26.15, XA = [2.8, 7.62, 10.4, 13.2, 16.0, 18.95, 21.85, 24.65, 27.45, 30.3], BLIND = 35.1, XB = run(2.35, 24.3, 9), MID: [number, number, number] = [6.0, 31.5, -0.14];

const D3: Dress = { h: 0.6, lo: 11.82, hi: 14.2, f: [0.13, 0.07], con: 0.62, top: 15.05, out: 0.5, rise: 0.78, eave: 1.33, stand: 0.95, field: M.shade };
const SHELL: Dress = { ...D3, top: 15.0, round: true, rise: 0.8 };
const D4: Dress = { h: 0.6, lo: 16.36, hi: 18.46, f: [0.15, 0.07], top: 18.98, out: 0.16 };
const D5: Dress = { h: 0.58, lo: 20.5, hi: 22.34, f: [0.08, 0.03] };

const zOf = (s: () => Side) => (x: number): number => depth(s(), x);
/** what runs along a front above the pavement and under the eaves */
const trims = (q: Part, side: () => Side, xs: number[], all: number[], L: number): void => {
  const z = zOf(side), m = M.trim, t = M.shade;
  shelf(q, m, xs, 0.98, 2.95, { z, d: 0.26, h: 0.26, con: 0.16 }); shelf(q, m, all, 0.98, 16.34, { z, d: 0.34, h: 0.3, con: 0 });
  // sunk fields: under the sills of the main storey, over the windows below it, between the windows under the eaves
  for (const x of all) { field(q, t, x - 0.42, x + 0.42, 11.22, 11.44, z(x), 0.03, 0.012); at(q, z(x), (p) => { p.box(m, x - 0.72, x + 0.72, 11.12, 11.8, 0, 0.09); p.run([[x - 0.78, 0], [x + 0.78, 0]], [[0, 11.62], [0.2, 11.68], [0.22, 11.8], [0, 11.83]], m); }); }
  for (const x of all) { field(q, t, x - 0.86, x + 0.86, 9.98, 10.34, z(x), 0.035, 0.015); field(q, t, x - 0.86, x + 0.86, 5.44, 5.82, z(x), 0.035, 0.015); }
  const s = [...all].sort((a, b) => a - b); for (let i = 0; i <= s.length; i++) { const a = i ? s[i - 1] + 0.86 : 0.35, b = i < s.length ? s[i] - 0.86 : L - 0.35; if (b - a > 0.5) { const x = (a + b) / 2; if (Math.abs(z(a) - z(b)) < 0.01) at(q, z(x), (p) => { p.box(m, a, b, 20.44, 22.62, 0, 0.05); }); } }
  // three blocks to an axis, the two beside the window on scrolls
  const step = 0.915, n = Math.floor((L - 0.5) / step), blocks = Array.from({ length: n + 1 }, (_, i) => (L - n * step) / 2 + i * step);
  mods(q, m, blocks, { y: [24.02, 24.3], d: 0.86, w: 0.42, z }); consoles(q, m, blocks.filter((x) => !s.some((v) => Math.abs(v - x) < 0.44)), { y: [23.18, 24.04], d: 0.56, w: 0.24, z });
};
const PORTAL = { x: 18.95, w: 2.05, hi: 5.05 };
const portal = (q: Part): void => at(q, MID[2], (t) => {
  const m = M.low, { x, w, hi } = PORTAL, r = w / 2, y = hi - r;
  passageDoor(t, { x, w, hi, z: 0, back: -1.15, wall: M.low, wood: M.wood });
  for (const [d, e, o] of [[0, 0.16, 0.04], [0.16, 0.34, 0.1]] as const) t.arc(m, x, y, r + d, r + e, 0, o, 0, Math.PI, 18);
  t.prism(m, [[x - 0.16, hi - 0.04], [x + 0.16, hi - 0.04], [x + 0.25, 5.62], [x - 0.25, 5.62]], 0, 0.42); mask(t, m, x, hi + 0.3, 0.4, 0.42);
  for (const s of [-1, 1]) t.detail(0.09, () => { leaf(t, m, [x + s * 0.4, hi + 0.2], [x + s * 0.95, 4.72], 0.34, 0.02, 0.08, s * 0.1, true); leaf(t, m, [x + s * 0.55, hi + 0.36], [x + s * 1.1, hi + 0.3], 0.26, 0.02, 0.07, 0, true); });
  const cols = [14.66, 17.1, 20.62, 23.12];
  for (const c of cols) { t.box(M.boss, c - 0.5, c + 0.5, -1, 1.72, 0, 0.74); t.run([[c - 0.5, 0], [c - 0.5, 0.74], [c + 0.5, 0.74], [c + 0.5, 0]], [[0, 1.6], [0.07, 1.66], [0.07, 1.86], [-0.1, 1.92]], M.foot); drums(t, m, c, 0.24, 0.36, 1.9, 5.7, { course: 0.47, wide: 0.05 }); }
  // entablature that breaks forward over the columns, above it scrolls that carry the slab
  t.run([[13.95, 0], [13.95, 0.62], [23.83, 0.62], [23.83, 0]], [[-0.3, 5.7], [0, 5.72], [0, 5.86], [0.03, 5.88], [0.03, 6.0], [0.12, 6.08], [0.16, 6.18], [-0.62, 6.24]], m); t.box(m, 13.95, 23.83, 5.7, 5.74, 0, 0.6); t.box(m, 14.3, 23.5, 6.2, 6.78, 0, 0.2);
  t.run([[13.7, 0], [13.7, 0.92], [16.2, 0.92], [16.2, 1.12], [21.6, 1.12], [21.6, 0.92], [24.1, 0.92], [24.1, 0]], [[-0.2, 6.74], [0, 6.76], [0.03, 6.86], [0.1, 6.92], [0.1, 7.02], [-1.0, 7.12]], m); t.quad(m, [13.7, 6.75, 0], [24.1, 6.75, 0], [24.1, 6.75, 0.9], [13.7, 6.75, 0.9], 0.7); t.quad(m, [16.2, 6.75, 0.9], [21.6, 6.75, 0.9], [21.6, 6.75, 1.1], [16.2, 6.75, 1.1], 0.7);
  consoles(t, m, run(14.66, 23.12, 10), { y: [6.2, 6.76], d: 0.74, w: 0.26 });
  // hoods on three small brackets over the windows beside the columns
  for (const u of [13.2, 24.65]) { t.run([[u - 1.0, 0], [u + 1.0, 0]], [[0, 5.98], [0.3, 6.02], [0.38, 6.16], [0, 6.26]], m); for (const k of [-0.62, -0.1, 0.42]) t.box(m, u + k, u + k + 0.2, 5.5, 6.0, 0, 0.18); }
  bluePlate(t, 17.72, 4.5, 0.06, 'Rathausstraße', '20', 0.62);
});
const G = { top: 6.0, wall: M.low, trim: M.trim, rough: M.low, course: 0, foot: [1.86, 0.06, M.foot] as [number, number, Mat] };
const BAND: Band = { h: 0.48, d: 0.08, gap: 0.08, m: M.low, dark: '#7f7a73' };
const wins = (xs: number[]): Hole[] => xs.map((x) => ({ x, w: 1.2, lo: 2.95, hi: 5.32, as: 'sash', m: M.sash, ring: 0, cols: 2 }));
const A: Side = {
  edges: Array.from({ length: 13 }, (_, i) => i), L: LA, xs: XA, out: [MID], band: BAND,
  rows: { 1: { blind: [] }, 2: { blind: [BLIND], own: { 0: { dress: SHELL } } }, 3: { blind: [BLIND] }, 4: { blind: [BLIND] } },
  base: [
    { ...G, a: 0, b: MID[0], holes: [...wins([2.8]), ...cellar([2.8], 0.98, 0.28, 1.5)] },
    { ...G, a: MID[0], b: MID[1], z: MID[2], holes: [...wins([7.62, 10.4, 13.2, 16.0, 21.85, 24.65, 27.45, 30.3]), ...cellar([7.62, 10.4, 13.2, 16.0, 21.85, 24.65, 27.45, 30.3], 0.98, 0.28, 1.5), { x: PORTAL.x, w: PORTAL.w, lo: -1, hi: PORTAL.hi, arch: true, as: 'none', open: true, ring: 0.34 }] },
    { ...G, a: MID[1], b: LA, holes: cellar([BLIND], 0.98, 0.28, 1.5) },
  ],
  more: (q) => {
    const all = [...XA, BLIND]; trims(q, () => A, [2.8, 7.62, 10.4, 27.45, 30.3, BLIND], all, LA); portal(q);
    for (const [a, b, z, xs, gaps] of [[0, MID[0], 0, [2.8], []], [MID[0], MID[1], MID[2], [7.62, 10.4, 13.2, 16.0, 21.85, 24.65, 27.45, 30.3], [[14.1, 15.2], [16.55, 21.2], [22.6, 23.65]]], [MID[1], LA, 0, [BLIND], []]] as Array<[number, number, number, number[], Array<[number, number]>]>) plinth(q, { a, b, xs, w: 1.0, y: [0.3, 1.46], ledge: [1.54, 1.88, 0.2], m: M.foot, boss: M.boss, d: 0.06, z, gaps });
    // walled-up windows of the corner room
    for (const [lo, hi] of [[2.95, 5.32], [7.26, 9.7], [11.84, 14.2], [16.36, 18.46], [20.5, 22.34]]) field(q, M.shade, BLIND - 0.6, BLIND + 0.6, lo, hi, 0, 0.045, 0.014);
  },
};
const B: Side = {
  edges: [13], L: LB, xs: XB, band: BAND, base: [{ ...G, a: 0, b: LB, holes: [...wins(XB), ...cellar(XB, 0.98, 0.28, 1.5)] }],
  more: (q) => { trims(q, () => B, XB, XB, LB); plinth(q, { a: 0, b: LB, xs: XB, w: 1.0, y: [0.3, 1.46], ledge: [1.54, 1.88, 0.2], m: M.foot, boss: M.boss, d: 0.06 }); bluePlate(q, 0.95, 3.2, 0.06, 'Grillparzerstraße', '', 1.0); },
};
const members: FrontMember[] = [
  { is: 'belt', y: [10.42, 11.08], d: 0.5, teeth: true },
  { is: 'belt', y: [19.92, 20.4], d: 0.2 },
  { is: 'cornice', y: [23.12, 24.86], d: 1.12, under: 'none' },
];
const H20: House = {
  id: 'context-1299', photos: ['commons:Rathausstraße 12.JPG'], top: 24.86, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members,
  storeys: [
    { y: [6.0, 10.5], w: 1.2, lo: 7.26, hi: 9.7, wall: M.low, band: { ...BAND, y: [6.0, 9.86] } },
    { y: [10.5, 15.6], w: 1.2, lo: 11.82, hi: 14.2, dress: D3 },
    { y: [15.6, 20.1], w: 1.2, lo: 16.36, hi: 18.46, dress: D4 },
    { y: [20.1, 24.86], w: 1.16, lo: 20.5, hi: 22.34, dress: D5 },
  ],
  sides: [A, B],
};
export const n20 = house(S, 'N20', H20);

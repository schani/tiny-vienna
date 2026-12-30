import { Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { bluePlate } from './hohenstaufengassePieces';
import type { Hole } from './herrengassePieces';
import { at, cellar, consoles, cornerStones, depth, fan, field, house, passageDoor, plinth, run, shelf, type Band, type Other, type Side, type Storey } from './rathausKit';
import { S } from './rathausstrasseA';
import { carve } from './ringKit';
import type { Dress } from './textilKit';

/** Rathausstraße 4 with Stadiongasse 9: deep courses on two storeys, gables on long brackets between two corner blocks, a portal in a frame of carved piers. The front in the Stadiongasse is on no photograph: drawn like the one in the Rathausstraße. */
const M = { wall: '#cfcecb', trim: '#d5d4d0', low: '#c6c5c1', dark: '#85847f', foot: '#aeada8', boss: '#b8b7b2', sash: 'sash#e2e2dd', wood: 'sash#4a382c' };
const LR = 33.48, LG = 26.3, T = 0.15, E0 = 5.9, XR = [3.05, ...run(7.65, 25.85, 8), 30.43], XG = [3.05, ...run(7.95, 18.35, 5), 23.25], GATE = 16.85;
const D3: Dress = { h: 0.5, lo: 12.42, hi: 14.52, f: [0.13, 0.07], con: 0.72, fz: 0.2, top: 15.2, out: 0.46, rise: 0.56, eave: 1.24, stand: 0.92, ap: { y: 11.7, as: 'carve', d: 0.14 } }, D3R: Dress = { ...D3, round: true };
const D4: Dress = { h: 0.5, lo: 16.72, hi: 18.86, f: [0.13, 0.06], top: 19.52, out: 0.4, eave: 1.2, fz: 0.2, stand: 0.9 };
const D5: Dress = { h: 0.47, lo: 20.98, hi: 22.52, f: [0.13, 0.05], top: 22.92, out: 0.1, eave: 0.9 };

const trims = (q: Part, s: Side, ground: number[]): void => {
  const m = M.trim, z = (x: number): number => depth(s, x), mid = s.xs.filter((x) => !z(x));
  for (const x of ground) { fan(q, m, x, 2.66, 3.46, 0.22, z(x)); q.run([[x - 0.86, z(x)], [x + 0.86, z(x)]], [[0, 6.02], [0.3, 6.08], [0.34, 6.2], [0, 6.26]], m); for (const u of [-0.66, 0.66]) q.box(m, x + u - 0.09, x + u + 0.09, 5.66, 6.04, z(x), z(x) + 0.2); }
  shelf(q, m, s.xs, 0.92, 8.06, { z, d: 0.24, h: 0.26, con: 0.12 }); shelf(q, m, s.xs, 1.05, 16.7, { z, d: 0.3, h: 0.2, con: 0 });
  for (const x of s.xs) { carve(q, m, x, 10.66, 0.5, 0.34, z(x) + 0.02, true); carve(q, m, x, 22.76, 0.5, 0.3, z(x) + 0.05, false); }
  // carved fields between the windows under the eaves
  const between = mid.slice(1).map((x, i) => (x + mid[i]) / 2), towers = s.xs.filter((x) => z(x)).flatMap((x) => [x - 1.62, x + 1.62]);
  for (const x of [mid[0] - 1.25, ...between, mid[mid.length - 1] + 1.25, ...towers]) stamp(q, 'rathaus 4 field', x, 0, z(x), (t) => { field(t, m, -0.42, 0.42, 21.0, 22.36, 0, 0.06, 0.04); t.detail(0.09, () => { mask(t, m, 0, 21.72, 0.02, 0.34); for (const u of [-1, 1]) { leaf(t, m, [u * 0.08, 21.94], [u * 0.3, 22.24], 0.2, 0.01, 0.08, u * 0.06, true); leaf(t, m, [u * 0.08, 21.5], [u * 0.28, 21.14], 0.2, 0.01, 0.08, u * 0.06, true); } rosette(t, m, 0, 22.2, 0.02, 0.09); }); });
  // blocks under the main ledge, small brackets close together under the eaves
  const n = Math.round(s.L / 0.66), k = Math.round(s.L / 0.7);
  for (const x of run(0.3, s.L - 0.3, n)) q.box(m, x - 0.13, x + 0.13, 10.92, 11.14, z(x), z(x) + 0.42);
  consoles(q, m, run(0.3, s.L - 0.3, k), { y: [23.14, 23.86], d: 0.58, w: 0.22, z, bare: true });
  // stones with small points along the edges of the corner blocks
  for (const [a, b] of s.out ?? []) for (const [x, w] of [[a + 0.4, 0.66], [b - 0.4, 0.66]]) cornerStones(q, m, x, w, 11.56, 20.0, z((a + b) / 2));
};
const BAND: Band = { h: 0.47, d: 0.13, gap: 0.11, m: M.low, dark: M.dark, y: [3.96, 6.3] }, BIG: Band = { h: 0.5, d: 0.13, gap: 0.09, m: M.low, dark: M.dark, len: 1.9, y: [6.34, 7.42] };
const G = { top: 7.5, wall: M.low, trim: M.trim, course: 0, split: 3.62 };
const holes = (xs: number[]): Hole[] => [...xs.map((x): Hole => ({ x, w: 1.02, lo: 0.95, hi: 2.66, as: 'sash', m: M.sash, ring: 0 })), ...xs.map((x): Hole => ({ x, w: 1.02, lo: 4.1, hi: 5.86, as: 'sash', m: M.sash, ring: 0 })), ...cellar(xs, 0.6, 0.12, 0.46)];
/** bossed plinth with its ledge, rough stones between the lowest windows */
const low = (q: Part, a: number, b: number, xs: number[], z: number, gaps: Array<[number, number]> = []): void => {
  plinth(q, { a, b, xs, w: 1.3, y: [1.02, 1.74], ledge: [0.66, 0.92, 0.2], m: M.trim, boss: M.low, d: 0.1, z, gaps }); plinth(q, { a, b, xs, w: 1.3, y: [1.86, 2.6], ledge: [3.6, 3.94, 0.2], m: M.trim, boss: M.low, d: 0.1, z, gaps });
  for (const [u, v] of [[1.02, 1.74], [1.86, 2.6], [2.72, 3.5]]) { const e = [a, ...xs.flatMap((x) => [x - 0.51, x + 0.51]), b]; q.detail(0.12, () => { for (let i = 0; i + 1 < e.length; i += 2) if (!gaps.some(([g, h]) => g < e[i + 1] && h > e[i])) q.box(M.dark, e[i], e[i + 1], u - 0.1, u, z, z + 0.012); }); void v; }
};
/** gate: carved piers that lean forward, a beam with a frieze, a balcony wall over it */
const gate = (q: Part): void => {
  const x = GATE, m = M.trim, w = 1.9, hi = 5.0, y = hi - w / 2; passageDoor(q, { x, w, hi, z: 0, back: -1.3, wall: M.low, wood: M.wood });
  q.arc(m, x, y, w / 2, w / 2 + 0.24, 0, 0.12, 0, Math.PI, 18); q.box(m, x - 1.3, x + 1.3, 5.3, 6.3, 0, 0.14);
  for (const s of [-1, 1]) {
    const c = x + s * 1.72; q.box(M.foot, c - 0.5, c + 0.5, -1, 0.94, 0, 0.72); q.box(m, c - 0.44, c + 0.44, 0.94, 1.12, 0, 0.66); q.box(m, x + s * 1.1 - 0.14, x + s * 1.1 + 0.14, -1, y, 0, 0.12);
    at(q, 0, (t) => { t.box(m, c - 0.32, c + 0.32, 1.12, 5.0, 0, 0.32); t.prism(m, [[c - 0.26, 1.2], [c + 0.26, 1.2], [c + 0.36, 5.0], [c - 0.36, 5.0]], 0.3, 0.44); consoles(t, m, [c], { y: [4.7, 5.8], d: 0.62, w: 0.56 }); t.detail(0.09, () => { for (const v of [1.5, 2.3, 3.1, 3.9]) { rosette(t, m, c, v, 0.44, 0.15); for (const u of [-1, 1]) leaf(t, m, [c + u * 0.04, v + 0.12], [c + u * 0.2, v + 0.52], 0.18, 0.44, 0.07, 0, true); } mask(t, m, c, 4.52, 0.44, 0.42); }); });
  }
  q.run([[x - 2.3, 0], [x - 2.3, 0.62], [x + 2.3, 0.62], [x + 2.3, 0]], [[0, 5.8], [0, 6.0], [0.04, 6.02], [0.04, 6.4], [0.14, 6.48], [0.36, 6.62], [0.4, 6.76], [-0.62, 6.84]], m); q.quad(M.foot, [x - 2.3, 5.8, 0], [x + 2.3, 5.8, 0], [x + 2.3, 5.8, 0.62], [x - 2.3, 5.8, 0.62], 0.6);
  for (let i = 0; i < 7; i++) q.detail(0.08, () => rosette(q, m, x - 1.8 + i * 0.6, 6.22, 0.66, 0.11));
  q.box(m, x - 2.16, x + 2.16, 6.8, 7.62, 0, 0.6); q.box(m, x - 2.22, x + 2.22, 7.62, 7.74, 0, 0.68); for (const u of [-1.0, 1.0]) field(q, m, x + u - 0.7, x + u + 0.7, 6.98, 7.5, 0.6, 0.06, 0.04);
  bluePlate(q, x + 2.7, 2.9, 0.14, 'Rathausstraße', '4', 0.62);
};
const storeys: Storey[] = [
  { y: [7.46, 11.4], w: 1.04, lo: 8.08, hi: 10.26, wall: M.low, band: { h: 0.47, d: 0.13, gap: 0.11, m: M.low, dark: M.dark, y: [7.7, 10.52], free: 0.22 }, dress: { h: 0.52, lo: 8.08, hi: 10.26, f: [0.16, 0.12] } },
  { y: [11.4, 16.1], w: 1.0, lo: 12.42, hi: 14.52, dress: D3, face: 'joints', course: 0.62, len: 1.6 },
  { y: [16.1, 20.3], w: 1.0, lo: 16.72, hi: 18.86, dress: D4 },
  { y: [20.3, 24.9], w: 0.94, lo: 20.98, hi: 22.52, dress: D5 },
];
const rounds = (n: number): Record<number, Other> => ({ 2: { own: { 0: { dress: D3R }, [n - 1]: { dress: D3R } } } });
const blocks = (L: number): Array<[number, number, number]> => [[0, E0, T], [L - E0, L, T]];
const GR = XR.filter((x) => Math.abs(x - GATE) > 2);
const R: Side = {
  edges: [0, 1, 2, 3, 4], L: LR, xs: XR, out: blocks(LR), turn: [T, 0], rows: rounds(10), band: [BAND, BIG],
  base: [{ ...G, a: 0, b: E0, z: T, holes: holes([3.05]) }, { ...G, a: E0, b: LR - E0, holes: [...holes(GR.slice(1, -1)), { x: GATE, w: 1.9, lo: -1, hi: 5.0, arch: true, as: 'none', open: true, ring: 0 }] }, { ...G, a: LR - E0, b: LR, z: T, holes: holes([30.43]) }],
  more: (q) => { trims(q, R, GR); low(q, 0, E0, [3.05], T); low(q, E0, LR - E0, GR.slice(1, -1), 0, [[14.5, 19.0]]); low(q, LR - E0, LR, [30.43], T); gate(q); bluePlate(q, 0.8, 2.92, T + 0.12, 'Rathausstraße', '', 0.96); },
};
const N: Side = {
  edges: [11], L: LG, xs: XG, out: blocks(LG), turn: [0, T], rows: rounds(7), band: [BAND, BIG],
  base: [{ ...G, a: 0, b: E0, z: T, holes: holes([3.05]) }, { ...G, a: E0, b: LG - E0, holes: holes(XG.slice(1, -1)) }, { ...G, a: LG - E0, b: LG, z: T, holes: holes([23.25]) }],
  more: (q) => { trims(q, N, XG); low(q, 0, E0, [3.05], T); low(q, E0, LG - E0, XG.slice(1, -1), 0); low(q, LG - E0, LG, [23.25], T); bluePlate(q, LG - 0.8, 2.92, T + 0.12, 'Stadiongasse', '9', 0.96); },
};
const members: FrontMember[] = [{ is: 'belt', y: [7.44, 7.7], d: 0.16 }, { is: 'belt', y: [11.1, 11.56], d: 0.66 }, { is: 'belt', y: [19.98, 20.56], d: 0.34, teeth: true }, { is: 'cornice', y: [23.86, 24.9], d: 0.95, under: 'none' }];
export const n4 = house(S, 'N4', { id: 'context-1222', photos: ['commons:Rathausstraße 04.JPG'], up: 0.2, top: 24.9, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [N, R] });

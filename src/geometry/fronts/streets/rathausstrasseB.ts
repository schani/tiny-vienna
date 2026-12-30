import { Part, type Mat } from '../../heroes/iconicKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { bluePlate } from './hohenstaufengassePieces';
import type { Hole } from './herrengassePieces';
import { at, cellar, consoles, depth, house, passageDoor, run, shelf, type Band, type House, type Side, type Storey } from './rathausKit';
import { S } from './rathausstrasseA';
import { parapet, pier, type Dress } from './textilKit';

/** Rathausstraße 2 with Doblhoffgasse: light grey corner house, rough courses below, two storeys of hoods, and at the corner a tower with giant pilasters. */
const M = { wall: '#cfd0ce', trim: '#d6d6d3', low: '#c3c4c3', dark: '#7f8083', foot: '#a2a3a3', sash: 'sash#e3e4e0', wood: 'sash#4d3a2e', shade: '#b1b2b3' };
const LR = 33.32, LD = 26.17, XR = [...run(1.5, 25.2, 10), 30.05], XD = [3.4, 7.8, ...run(10.25, 24.9, 7)], T = 0.2;
const D3: Dress = { h: 0.5, lo: 11.4, hi: 13.75, f: [0.1, 0.06], pier: { w: 0.2, d: 0.1, cap: 'ionic', foot: 0.2 }, ap: { y: 10.66, as: 'bal', d: 0.16 }, top: 14.62, out: 0.42, rise: 0.46, round: true, eave: 1.24, key: 'rose' };
const D4: Dress = { h: 0.5, lo: 15.6, hi: 17.8, f: [0.12, 0.06], top: 18.62, out: 0.42, rise: 0.56, con: 0.3, eave: 1.2, stand: 0.76, key: 'rose' };
const D5: Dress = { h: 0.48, lo: 20.02, hi: 21.72, f: [0.1, 0.05], top: 22.06, out: 0.1, eave: 0.94 };
const TOWER = { rat: [27.0, 28.72, 31.32, 32.94], dob: [0.72, 2.36, 4.72, 6.12] };

const wedge = (q: Part, x: number, y0: number, y1: number, a: number, b: number, d: number, z: number): void => { q.prism(M.trim, [[x - a / 2, y0], [x + a / 2, y0], [x + b / 2, y1], [x - b / 2, y1]], z, z + d); q.box(M.trim, x - b / 2 - 0.03, x + b / 2 + 0.03, y1 - 0.07, y1, z, z + d + 0.05); };
/** what runs along both fronts: keystones, strips beside the windows of the first floor, drops of leaves under the eaves, brackets */
const trims = (q: Part, s: Side, low: number[], mezz: number[], mains: number[], tower: number[]): void => {
  const m = M.trim, z = (x: number): number => depth(s, x);
  for (const x of low) wedge(q, x, 2.36, 2.98, 0.56, 0.84, 0.16, z(x));
  for (const x of mezz) { wedge(q, x, 5.72, 6.34, 0.42, 0.6, 0.24, z(x)); shelf(q, m, [x], 0.66, 3.86, { z, d: 0.14, h: 0.1, con: 0 }); }
  for (const x of mains) for (const u of [-1, 1]) stamp(q, 'rathaus 2 strip', x + u * 0.74, 0, z(x), (t) => pier(t, m, 0, 0.24, 7.56, 9.78, 0.12, 'plain', { foot: 0.16 }));
  for (const x of tower) stamp(q, 'rathaus 2 strip b', x, 0, z(x), (t) => { for (const u of [-0.14, 0.14]) pier(t, m, u, 0.2, 7.56, 9.78, 0.1, 'plain', { foot: 0.16 }); });
  for (const x of mains) if (!z(x)) shelf(q, m, [x], 1.14, 15.58, { d: 0.26, h: 0.18, con: 0.12 });
  const drops = [...mains.filter((x) => !z(x)).map((x) => x + 1.24).filter((x) => x < s.L - 0.3 && !z(x)), ...tower];
  for (const x of drops) stamp(q, 'rathaus 2 drop', x, 0, z(x), (t) => t.detail(0.09, () => { rosette(t, m, 0, 21.1, 0.02, 0.15); for (const [a, b, w] of [[21.22, 21.8, 0.26], [21.0, 20.5, 0.24]]) leaf(t, m, [0, a], [0, b], w, 0.01, 0.08, 0, true); for (const u of [-1, 1]) { leaf(t, m, [u * 0.06, 21.1], [u * 0.2, 21.44], 0.12, 0.01, 0.05, 0, true); leaf(t, m, [u * 0.06, 21.1], [u * 0.18, 20.76], 0.12, 0.01, 0.05, 0, true); } }));
  const n = Math.round(s.L / 1.3); consoles(q, m, run(0.55, s.L - 0.55, n), { y: [22.24, 23.0], d: 0.8, w: 0.24, z });
};
/** the corner: masks under the belt, pedestals, pilasters over two storeys, a tall window with an arch */
const tower = (q: Part, x: number, xs: number[], ends: [number, number]): void => at(q, T, (t) => {
  const m = M.trim, [a, b] = ends;
  for (const c of xs) stamp(t, 'rathaus 2 mask', c, 0, 0, (p) => { consoles(p, m, [0], { y: [5.75, 6.42], d: 0.3, w: 0.54 }); mask(p, m, 0, 6.02, 0.3, 0.5); p.detail(0.08, () => { for (const u of [-1, 1]) leaf(p, m, [u * 0.12, 6.2], [u * 0.44, 5.7], 0.22, 0.03, 0.07, u * 0.1, true); leaf(p, m, [0, 5.74], [0, 5.3], 0.26, 0.02, 0.07, 0, true); }); });
  // pedestal with a ledge that breaks forward under each pilaster
  t.box(m, a, x - 0.86, 10.6, 12.1, 0, 0.07); t.box(m, x + 0.86, b, 10.6, 12.1, 0, 0.07);
  for (const c of xs) t.box(m, c - 0.5, c + 0.5, 10.6, 12.1, 0, 0.14);
  const led = (u: number, v: number, z: number): void => t.run([[u, 0], [u, z], [v, z], [v, 0]], [[-0.02, 12.06], [0.05, 12.12], [0.09, 12.2], [0.1, 12.26], [-0.1, 12.32]], m);
  led(a, x - 0.86, 0.07); led(x + 0.86, b, 0.07); for (const c of xs) led(c - 0.5, c + 0.5, 0.14);
  for (const c of xs) stamp(t, 'rathaus 2 giant', c, 0, 0, (p) => {
    p.box(m, -0.38, 0.38, 12.3, 18.0, 0, 0.13); p.box(m, -0.46, 0.46, 12.3, 12.46, 0, 0.2);
    p.box(m, -0.44, 0.44, 14.12, 14.36, 0, 0.19); p.box(m, -0.4, 0.4, 14.04, 14.12, 0, 0.16);
    p.detail(0.06, () => { for (const [u, v, y0, y1] of [[-0.3, 0.3, 12.6, 12.65], [-0.3, 0.3, 13.86, 13.91], [-0.3, -0.25, 12.6, 13.9], [0.25, 0.3, 12.6, 13.9]]) p.box(m, u, v, y0, y1, 0.13, 0.155); p.prism(m, [[-0.22, 12.68], [0.22, 12.68], [0, 13.05]], 0.13, 0.17); });
    p.box(m, -0.42, 0.42, 17.94, 18.02, 0, 0.17); p.box(m, -0.34, 0.34, 18.02, 18.6, 0, 0.14); p.box(m, -0.5, 0.5, 18.6, 18.76, 0, 0.26);
    p.detail(0.1, () => { for (const u of [-0.26, 0, 0.26]) leaf(p, m, [u, 18.02], [u * 1.15, 18.4], 0.28, 0.13, 0.09, 0, true); for (const u of [-1, 1]) leaf(p, m, [u * 0.2, 18.2], [u * 0.52, 18.62], 0.3, 0.13, 0.14, u * 0.06, true); mask(p, m, 0, 18.5, 0.15, 0.24); });
  });
  t.box(m, a, b, 18.76, 18.96, 0, 0.1); for (const c of xs) t.box(m, c - 0.42, c + 0.42, 18.76, 19.56, 0, 0.16);
  // the tall window
  const y = 13.22; for (const [d, e, o] of [[0, 0.1, 0.05], [0.1, 0.24, 0.1]] as const) t.arc(m, x, y, 0.5 + d, 0.5 + e, 0, o, 0, Math.PI, 16);
  for (const u of [-1, 1]) { const c = x + u * 0.63; t.box(m, c - 0.13, c + 0.13, 11.4, y - 0.12, 0, 0.06); t.box(m, c - 0.2, c + 0.2, y - 0.12, y + 0.04, 0, 0.13); }
  parapet(t, m, x - 0.5, x + 0.5, 10.66, 11.36, 0.18, 0.2); t.box(m, x - 0.74, x + 0.74, 11.3, 11.42, 0, 0.24);
  // plain frame of the upper window, shells beside the one under the eaves
  for (const [u, v, s, e] of [[-0.62, -0.5, 15.6, 17.92], [0.5, 0.62, 15.6, 17.92], [-0.62, 0.62, 17.8, 17.92]]) t.box(m, x + u, x + v, s, e, 0, 0.05); t.run([[x - 0.74, 0], [x + 0.74, 0]], [[0, 15.44], [0.14, 15.48], [0.16, 15.58], [0, 15.62]], m);
  for (const u of [-1, 1]) t.detail(0.09, () => { const c = x + u * 1.16; for (const g of [-0.9, -0.45, 0, 0.45, 0.9]) leaf(t, m, [c, 20.06], [c + Math.sin(g) * 0.3, 20.06 + Math.cos(g) * 0.5], 0.17, 0.02, 0.1, 0, true); });
});
const P = { x: 16.1, w: 2.3, hi: 4.98 };
const portal = (q: Part): void => {
  const { x, w, hi } = P, r = w / 2, y = hi - r;
  passageDoor(q, { x, w, hi, z: 0, back: -0.62, wall: M.low, wood: M.wood });
  q.arc(M.trim, x, y, r, r + 0.24, 0, 0.09, 0, Math.PI, 20); const n = 11;
  for (let i = 0; i < n; i++) { const [a, b] = [(i * Math.PI) / n + 0.014, ((i + 1) * Math.PI) / n - 0.014]; q.arc(M.low, x, y, r + 0.26, r + 0.94, 0, 0.16, a, b, 3); }
  q.arc(M.dark, x, y, r + 0.2, r + 0.93, 0, 0.11, 0, Math.PI, 20);
  wedge(q, x, hi - 0.06, hi + 1.3, 0.56, 0.86, 0.34, 0);
  for (const u of [-1, 1]) { q.box(M.trim, x + u * (r + 0.12) - 0.12, x + u * (r + 0.12) + 0.12, -1, y, 0, 0.09); q.box(M.trim, x + u * (r + 0.3) - 0.42, x + u * (r + 0.3) + 0.42, y - 0.24, y, 0, 0.2); }
  bluePlate(q, x + 2.2, 3.1, 0.09, 'Rathausstraße', '2', 0.62);
};
const ROUGH: Band = { h: 0.38, d: 0.1, gap: 0.09, m: M.low, dark: M.dark, y: [0.02, 3.5] }, BAND: Band = { h: 0.48, d: 0.07, gap: 0.075, m: M.wall, dark: M.dark, y: [3.78, 6.42] };
const G = { top: 6.56, wall: M.low, trim: M.trim, course: 0, split: 3.62 };
const low = (xs: number[]): Hole[] => [...xs.map((x): Hole => ({ x, w: 1.1, lo: 0.1, hi: 2.4, as: 'sash', m: M.sash, ring: 0 })), ...cellar(xs, 0.7, -0.5, -0.12)], mezz = (xs: number[], w = 1.0): Hole[] => xs.map((x) => ({ x, w, lo: 3.86, hi: 5.76, as: 'sash', m: M.sash, ring: 0 }));
const RL = [1.5, 4.13, 6.77, 9.4, 12.03, 19.93, 22.57, 25.2];
const storeys: Storey[] = [
  { y: [6.5, 10.3], w: 1.0, lo: 7.58, hi: 9.68, wall: M.wall, band: { h: 0.4, d: 0.06, gap: 0.07, m: M.trim, dark: M.dark, y: [7.68, 9.66], free: 0.38 } },
  { y: [10.3, 15.2], w: 1.0, lo: 11.4, hi: 13.75, dress: D3 },
  { y: [15.2, 19.7], w: 1.0, lo: 15.6, hi: 17.8, dress: D4 },
  { y: [19.7, 23.72], w: 0.96, lo: 20.02, hi: 21.72, dress: D5 },
];
const rows = (i: number): Side['rows'] => ({ 2: { own: { [i]: { win: { w: 1.0, lo: 11.4, hi: 13.72, arch: true }, dress: null } } }, 3: { own: { [i]: { dress: null } } } });
/** courses of the tower under the eaves */
const topBands = (q: Part, a: number, b: number, x: number): void => { for (const [u, v] of [[a, x - 1.6], [x + 1.6, b]]) for (let k = 0; k < 6; k++) q.box(M.trim, u, v, 20.0 + k * 0.36, 20.29 + k * 0.36, T, T + 0.05); };
const R: Side = {
  edges: [0], L: LR, xs: XR, out: [[26.15, LR, T]], turn: [0, T], rows: rows(10), band: [ROUGH, BAND],
  base: [{ ...G, a: 0, b: 26.15, holes: [...low(RL), ...mezz(RL), { x: P.x, w: P.w, lo: -1, hi: P.hi, arch: true, as: 'none', open: true, ring: 0 }] }, { ...G, a: 26.15, b: LR, z: T, holes: [...low([30.05]), ...mezz([29.46, 30.64], 0.76)] }],
  more: (q) => { trims(q, R, [...RL, 30.05], RL, XR, TOWER.rat); tower(q, 30.05, TOWER.rat, [26.15, LR + 0.06]); topBands(q, 26.2, LR + T, 30.05); portal(q); bluePlate(q, 32.1, 3.05, T + 0.1, 'Rathausstraße', '', 0.96); },
};
const D: Side = {
  edges: [1], L: LD, xs: XD, out: [[0, 6.75, T]], turn: [T, 0], rows: rows(0), band: [ROUGH, BAND],
  base: [{ ...G, a: 0, b: 6.75, z: T, holes: [...low([3.4]), ...mezz([2.82, 3.98], 0.76)] }, { ...G, a: 6.75, b: LD, holes: [...low(XD.slice(1)), ...mezz(XD.slice(1))] }],
  more: (q) => { trims(q, D, XD, XD.slice(1), XD, TOWER.dob); tower(q, 3.4, TOWER.dob, [-0.06, 6.75]); topBands(q, -T, 6.7, 3.4); bluePlate(q, 0.75, 3.05, T + 0.1, 'Doblhoffgasse', '', 0.96); },
};
const members: FrontMember[] = [
  { is: 'belt', y: [3.52, 3.78], d: 0.16 }, { is: 'belt', y: [6.42, 6.78], d: 0.3 }, { is: 'belt', y: [7.4, 7.56], d: 0.12 }, { is: 'belt', y: [9.86, 10.62], d: 0.5, teeth: true },
  { is: 'belt', y: [19.54, 19.94], d: 0.26, teeth: true }, { is: 'cornice', y: [22.95, 23.72], d: 0.98, under: 'none' },
];
const H2: House = { id: 'context-1220', photos: ['commons:Rathausstraße 03.JPG'], up: 0.95, top: 23.72, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [R, D] };
export const n2 = house(S, 'N2', H2);

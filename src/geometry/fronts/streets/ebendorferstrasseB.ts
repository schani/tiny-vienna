import { Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { S } from './ebendorferstrasseA';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { archFrame, at, namePlate, consoles, facetRing, fan, house, passageDoor, run, type Band, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { deck, leafCap, parapet, round, type Dress } from './textilKit';

/** Ebendorferstraße 10 with Liebiggasse 3: white house on rough courses, half columns and gables on the second floor, bowed windows with drops of leaves at the top; portal with a bowl under a bowed balcony. */
const M = { wall: '#d8d7d3', trim: '#dbdad6', low: '#cbc9c3', join: '#908d86', foot: '#c4c0b8', shade: '#b9b7b1', sash: 'sash#dedcd6', wood: 'sash#4e2517', iron: 'iron#2a2b2d' };
const LE = 32.87, LG = 26.48, XE = [3.2, ...run(7.96, 16.34, 4), 19.5, ...run(22.78, 31.22, 4)], XL = [...run(1.48, 18.11, 7), 22.93], GATE = 19.5, OUT = 0.12, EE = 6.85, EL = 19.4;
const D1: Dress = { h: 0.5, lo: 7.72, hi: 9.95, f: [0, 0] };
const D2: Dress = { h: 0.52, lo: 12.2, hi: 14.25, f: [0.1, 0.05], fz: 0, top: 15.2, out: 0.42, rise: 0.72, field: M.shade, eave: 1.36 };
const D3: Dress = { h: 0.52, lo: 16.42, hi: 18.4, f: [0.1, 0.05], pier: { w: 0.22, d: 0.12, cap: 'plain', foot: 0.16 }, fz: 0.34, top: 19.45, out: 0.4, eave: 1.26 };
const D4: Dress = { h: 0.46, lo: 20.55, hi: 22.05, f: [0, 0] };

const above = (q: Part, xs: number[], z: number): void => {
  const m = M.trim;
  for (const x of xs) {
    stamp(q, 'ebend 10 axis', x, 0, z, (t) => {
      // first floor: smooth strips in bossed stones, head between scrolls, three brackets with roses
      for (const s of [-1, 1]) { t.box(m, s * 0.74 - 0.18, s * 0.74 + 0.18, 7.7, 10.0, 0, 0.07); for (let i = 0; i < 5; i++) t.box(m, s * 0.74 - 0.21, s * 0.74 + 0.21, 7.72 + i * 0.46, 7.96 + i * 0.46, 0, 0.13); t.box(m, s * 0.74 - 0.24, s * 0.74 + 0.24, 10.0, 10.42, 0, 0.17); }
      t.box(m, -0.52, 0.52, 9.96, 10.36, 0, 0.05); carve(t, m, 0, 10.18, 0.46, 0.3, 0.05, false); mask(t, m, 0, 10.18, 0.1, 0.46); t.run([[-1.04, 0], [1.04, 0]], [[0, 10.36], [0.18, 10.4], [0.24, 10.5], [0, 10.54]], m);
      consoles(t, m, [-0.84, -0.28, 0.28, 0.84], { y: [10.54, 11.1], d: 0.3, w: 0.18, bare: true }); t.detail(0.09, () => { for (const u of [-0.56, 0, 0.56]) rosette(t, m, u, 10.82, 0.02, 0.15); });
      // second floor: balusters, half columns
      for (const s of [-1, 1]) { t.box(m, s * 0.78 - 0.24, s * 0.78 + 0.24, 11.4, 12.02, 0, 0.28); t.box(m, s * 0.78 - 0.2, s * 0.78 + 0.2, 12.14, 12.26, 0, 0.25); t.curve(() => t.lathe(m, [[0.19, 12.26], [0.19, 12.32], [0.145, 12.4], [0.125, 14.3]], s * 0.78, 0.03, 7, -Math.PI / 2, Math.PI / 2)); leafCap(t, m, s * 0.78, 14.6, 0.28, 0.15); }
      t.box(M.shade, -0.52, 0.52, 11.4, 12.02, 0, 0.02); parapet(t, m, -0.52, 0.52, 11.42, 12.06, 0.24, 0.21); t.run([[-1.1, 0], [1.1, 0]], [[0, 12.0], [0.28, 12.04], [0.34, 12.12], [0, 12.18]], m); t.run([[-1.1, 0], [1.1, 0]], [[0, 14.58], [0.2, 14.62], [0.22, 14.72], [0.18, 14.74], [0.18, 14.94], [0, 14.98]], m); carve(t, m, 0, 15.46, 0.6, 0.34, 0.13, true);
      // third floor: sill on scrolls
      t.run([[-1.02, 0], [1.02, 0]], [[0, 16.18], [0.22, 16.24], [0.28, 16.36], [0, 16.42]], m); consoles(t, m, [-0.78, 0.78], { y: [15.92, 16.24], d: 0.22, w: 0.2 }); 
      // top row: bowed hood with a keystone, drops of leaves beside the window
      for (const s of [-1, 1]) { t.box(m, s * 0.62 - 0.15, s * 0.62 + 0.15, 20.5, 22.0, 0, 0.07); t.detail(0.09, () => { for (const y of [20.7, 21.1, 21.5]) leaf(t, m, [s * 0.66, y + 0.44], [s * 0.7, y], 0.2, 0.08, 0.08, 0, true); }); t.box(m, s * 0.86 - 0.16, s * 0.86 + 0.16, 22.04, 22.26, 0, 0.26); }
      t.arc(m, 0, 21.36, 0.66, 0.86, 0, 0.08, Math.PI * 0.26, Math.PI * 0.74, 9); t.arc(m, 0, 21.0, 1.36, 1.5, 0, 0.32, Math.PI * 0.29, Math.PI * 0.71, 10); t.arc(m, 0, 21.0, 1.26, 1.36, 0, 0.2, Math.PI * 0.29, Math.PI * 0.71, 10); t.prism(m, [[-0.12, 21.98], [0.12, 21.98], [0.2, 22.6], [-0.2, 22.6]], 0, 0.38);
    });
  }
};
/** strips of rough stones at the ends of the corner part */
const strip = (q: Part, x: number, z: number): void => { for (let i = 0; i < 38; i++) { const y = 7.7 + i * 0.405; if (y > 22.8) break; if (y > 11.0 && y < 11.5 || y > 19.8 && y < 20.4) continue; q.box(i % 2 ? M.trim : M.low, x - 0.3, x + 0.3, y + 0.03, y + 0.38, z, z + (i % 2 ? 0.05 : 0.09)); } };
/** windows below: jambs with faceted stones, brackets, flat hood on the upper row; bowed openings behind iron underneath */
const lower = (q: Part, xs: number[], z: number, skip: number[] = []): void => { const m = M.trim; for (const x of xs) {
  stamp(q, 'ebend 10 upper', x, 0, z, (t) => { t.run([[-1.0, 0], [1.0, 0]], [[0, 2.86], [0.18, 2.92], [0.26, 3.04], [0, 3.12]], m); t.box(m, -0.92, 0.92, 2.56, 2.9, 0, 0.1); for (const s of [-1, 1]) { t.box(m, s * 0.72 - 0.14, s * 0.72 + 0.14, 3.1, 5.5, 0, 0.07); for (const y of [3.14, 3.86, 4.58]) t.prism(m, [[s * 0.72 - 0.15, y], [s * 0.72 + 0.15, y], [s * 0.72 + 0.15, y + 0.32], [s * 0.72 - 0.15, y + 0.32]], 0.06, 0.17); consoles(t, m, [s * 0.72], { y: [5.36, 5.88], d: 0.26, w: 0.22 }); } fan(t, m, 0, 5.46, 5.88, 0.18); t.run([[-1.0, 0], [1.0, 0]], [[0, 5.86], [0.26, 5.9], [0.34, 6.0], [0.34, 6.06], [0, 6.12]], m); });
  if (skip.includes(x)) continue;
  stamp(q, 'ebend 10 lower', x, 0, z, (t) => { t.arc(m, 0, 1.02, 0.74, 0.94, 0, 0.09, Math.PI * 0.27, Math.PI * 0.73, 8); t.prism(m, [[-0.12, 1.76], [0.12, 1.76], [0.18, 2.12], [-0.18, 2.12]], 0, 0.17); for (const s of [-1, 1]) { t.box(m, s * 0.66 - 0.14, s * 0.66 + 0.14, 0.1, 2.0, 0, 0.06); for (const y of [0.36, 0.78, 1.2]) t.prism(m, [[s * 0.66 - 0.14, y], [s * 0.66 + 0.14, y], [s * 0.66 + 0.14, y + 0.3], [s * 0.66 - 0.14, y + 0.3]], 0.05, 0.16); t.box(m, s * 0.66 - 0.18, s * 0.66 + 0.18, 1.94, 2.06, 0, 0.18); } });
} };
/** portal: faceted stones round the arch, broken segment with two children, bowl, balcony with a bowed middle */
const portal = (q: Part): void => {
  const m = M.trim, x = GATE, w = 2.3, hi = 4.3, y = hi - w / 2; q.box(M.foot, x - 1.7, x - w / 2, -1.6, 0.1, 0, 0.3); q.box(M.foot, x + w / 2, x + 1.7, -1.6, 0.1, 0, 0.3);
  at(q, 0.16, (t) => { t.wall(m, x - 1.68, x + 1.68, -1.6, 5.0, [{ x, w, lo: -1.6, hi, arch: true }], 0, 0.2); passageDoor(t, { x, w, hi, z: 0, back: -0.7, wall: m, wood: M.wood, lo: -0.55 }); for (const s of [-1, 1]) { const c = x + s * (w / 2 + 0.24); for (let i = 0; i < 5; i++) t.prism(m, [[c - 0.2, 0.3 + i * 0.6], [c + 0.2, 0.3 + i * 0.6], [c + 0.2, 0.62 + i * 0.6], [c - 0.2, 0.62 + i * 0.6]], 0, 0.14); t.box(m, x + s * 1.68 - 0.04, x + s * 1.68 + 0.04, 0.1, 5.0, 0, 0.05); t.detail(0.09, () => rosette(t, m, x + s * 1.3, 4.5, 0.02, 0.2)); } facetRing(t, m, x, y, w / 2 + 0.06, w / 2 + 0.42, 11, 0.13); archFrame(t, m, x, w / 2, y, hi, { w: 0.1, d: 0.06 }); consoles(t, m, [x], { y: [hi - 0.06, 5.0], d: 0.4, w: 0.4 }); mask(t, m, x, hi + 0.36, 0.36, 0.4); });
  const h = 1.9; q.run([[x - h, 0], [x - h, 0.5], [x + h, 0.5], [x + h, 0]], [[0, 4.94], [0.06, 5.0], [0.08, 5.14], [0.24, 5.22], [0.28, 5.34], [-0.4, 5.38]], m);
  for (const s of [-1, 1]) { const [u, v] = [0.79, 1.4].map((g) => (s > 0 ? g : Math.PI - g)), [e, f] = [Math.min(u, v), Math.max(u, v)]; q.arc(m, x, 3.23, 2.86, 3.0, 0, 0.78, e, f, 7); q.arc(m, x, 3.23, 2.74, 2.86, 0, 0.62, e, f, 7); q.arc(M.shade, x, 3.23, 2.3, 2.76, 0, 0.12, e, f, 7); q.arc(m, x + s * 0.44, 6.0, 0, 0.2, 0, 0.74, 0, Math.PI * 2, 10); q.limb(m, [x + s * 0.7, 5.56, 0.5], [x + s * 1.24, 5.5, 0.52], 0.12, 0.08, 6); q.limb(m, [x + s * 0.7, 5.56, 0.5], [x + s * 0.64, 5.82, 0.5], 0.11, 0.09, 6); q.ball(m, [x + s * 0.62, 5.98, 0.5], [0.09, 0.1, 0.1], 7); } q.prism(m, [[x - 0.2, 5.4], [x + 0.2, 5.4], [x + 0.24, 5.9], [x, 6.04], [x - 0.24, 5.9]], 0, 0.62);
  // bowl with flutes
  q.curve(() => q.lathe(m, [[0.2, 5.9], [0.5, 6.0], [0.96, 6.26], [1.16, 6.5], [1.2, 6.62]], x, 0.24, 16, -Math.PI / 2, Math.PI / 2)); q.detail(0.08, () => { for (let i = 0; i < 11; i++) { const g = -1.3 + i * 0.26; q.limb(M.shade, [x + Math.sin(g) * 0.56, 6.02, 0.24 + Math.cos(g) * 0.56], [x + Math.sin(g) * 1.14, 6.44, 0.24 + Math.cos(g) * 1.14], 0.03, 0.05, 4); } });
  consoles(q, m, [x - 1.62, x + 1.62], { y: [5.9, 6.62], d: 0.72, w: 0.34 });
  const p: Array<[number, number]> = [[x - 2.0, 0], [x - 2.0, 0.95], [x - 1.2, 0.95], ...run(-60, 60, 7).map((a): [number, number] => [x + Math.sin((a * Math.PI) / 180) * 1.34, 0.42 + Math.cos((a * Math.PI) / 180) * 1.12]), [x + 1.2, 0.95], [x + 2.0, 0.95], [x + 2.0, 0]];
  round(q, m, p, 6.6, 6.92, 0.14); deck(q, M.shade, p, 6.62, false, 0.7); deck(q, m, p, 6.92, true);
  for (let i = 0; i + 1 < p.length; i++) q.on(p[i], p[i + 1], (t, l) => { if (l < 0.25) return; const solid = i === 1 || i === p.length - 3; if (solid) t.box(m, 0, l, 6.92, 7.86, -0.3, 0); else parapet(t, m, 0, l, 6.92, 7.8, 0, 0.24); t.box(m, 0, l, 7.78, 7.92, -0.28, 0.06); });
  at(q, 0.16, (t) => bluePlate(t, x, 3.06, -0.56, 'Ebendorferstr.', '10', 0.4));
};
const ONE: Band = { h: 0.46, d: 0.08, gap: 0.05, m: M.low, dark: M.join, y: [7.68, 10.5], free: 0.42 }, ROUGH: Band = { h: 0.36, d: 0.07, gap: 0.045, m: M.low, dark: M.join, len: 1.6, y: [2.44, 6.1] }, LOW: Band = { h: 0.42, d: 0.07, gap: 0.05, m: M.low, dark: M.join, y: [0.12, 2.1] };
const upper = (x: number): Hole => ({ x, w: 1.0, lo: 3.12, hi: 5.44, as: 'sash', m: M.sash, ring: 0.02 }), under = (x: number): Hole => ({ x, w: 0.98, lo: 0.3, hi: 1.84, as: 'sash', m: M.sash, ring: 0.02, bars: true, rise: 0.12 }), glass = (x: number, unit: [number, number]): Hole => ({ x, w: 1.3, lo: -0.7, hi: 1.9, as: 'glazed', m: 'sash#6b4a35', ring: 0.06, kind: 'generic', unit });
const G = { top: 6.2, wall: M.low, trim: M.trim, course: 0, split: 2.3, foot: [0.12, 0.08, M.foot] as [number, number, string] };
const joined = { 1: { band: ONE } };
const E: Side = {
  edges: [0], L: LE, xs: XE, band: [LOW, ROUGH], out: [[0, EE, OUT]], turn: [OUT, 0], rows: joined,
  base: [{ ...G, a: 0, b: EE, z: OUT, holes: [upper(3.2), glass(3.2, [0.6, 6])] }, { ...G, a: EE, b: LE, holes: [...XE.filter((x) => x > 5 && x !== GATE).flatMap((x) => [upper(x), under(x)]), { x: GATE, w: 3.2, lo: -1.6, hi: 4.9, as: 'none', open: true, ring: 0 }] }],
  more: (q) => { above(q, [3.2], OUT); above(q, XE.slice(1), 0); strip(q, 0.3, OUT); strip(q, EE - 0.32, OUT); lower(q, [3.2], OUT, [3.2]); lower(q, XE.filter((x) => x > 5 && x !== GATE), 0); portal(q); namePlate(q, GATE - 2.1, 1.7, 0.16, 'URBAN ROOMS', '#2b2d2f', 0.62); bluePlate(q, 0.85, 2.72, OUT + 0.12, 'Ebendorferstraße', '', 0.96); },
};
const N: Side = {
  edges: [17], L: LG, xs: XL, band: [LOW, ROUGH], out: [[EL, LG, OUT]], turn: [0, OUT], rows: joined,
  base: [{ ...G, a: 0, b: EL, holes: XL.slice(0, 7).flatMap((x, i) => [upper(x), i === 5 ? glass(x, [13.9, 16.8]) : under(x)]) }, { ...G, a: EL, b: LG, z: OUT, holes: [upper(22.93), under(22.93)] }],
  more: (q) => { above(q, XL.slice(0, 7), 0); above(q, [22.93], OUT); strip(q, EL + 0.32, OUT); strip(q, LG - 0.3, OUT); lower(q, XL.slice(0, 7), 0, [XL[5]]); lower(q, [22.93], OUT); bluePlate(q, LG - 0.85, 2.72, OUT + 0.12, 'Liebiggasse', '', 0.9); },
};
const storeys: Storey[] = [
  { y: [6.2, 11.3], w: 1.0, lo: 7.72, hi: 9.95, dress: D1, wall: M.low }, { y: [11.3, 15.6], w: 1.04, lo: 12.2, hi: 14.25, dress: D2 },
  { y: [15.6, 20.2], w: 1.04, lo: 16.42, hi: 18.4, dress: D3 }, { y: [20.2, 24.0], w: 0.94, lo: 20.55, hi: 22.05, dress: D4 },
];
const members: FrontMember[] = [{ is: 'belt', y: [2.12, 2.42], d: 0.14 }, { is: 'belt', y: [6.24, 6.84], d: 0.44, teeth: true }, { is: 'belt', y: [7.52, 7.7], d: 0.14 }, { is: 'belt', y: [11.08, 11.4], d: 0.38 }, { is: 'belt', y: [20.14, 20.44], d: 0.2 }, { is: 'belt', y: [23.0, 23.2], d: 0.16, teeth: true }, { is: 'cornice', y: [23.2, 24.0], d: 0.92, under: 'none' }];
export const e10 = house(S, 'N10', { id: 'context-1263', photos: ['commons:Ebendorferstraße 15.JPG', 'commons:Ebendorferstraße 16.JPG'], up: 0.8, top: 24.0, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [N, E] });

import { Part, type Mat } from '../../heroes/iconicKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { wedges } from './bartensteingasseA';
import { curl } from './boersegasseF';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, bay, consoles, drums, facetRing, field, house, passageDoor, run, shelf, type Band, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { swagged } from './ringPieces';
import { deck, parapet, pier, stoneBalcony, type Dress } from './textilKit';

/** Bartensteingasse 4, 13 and 14, each after a photograph laid flat against its outline on the city map; heights brought to the eaves of the survey. */
const S = 'barten';
const each = (q: Part, key: string, xs: readonly number[], draw: (t: Part) => void, z = 0): void => { for (const x of xs) stamp(q, `barten ${key}`, x, 0, z, draw); };
/** worked face of a rough stone: a net of small facets, each point at a depth of its own; `round` bends it round a column of that radius */
export const pocked = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, o: { d?: number; step?: number; round?: number } = {}): void => q.detail(0.08, () => {
  const { d = 0.045, step = 0.15, round } = o, n = Math.max(2, Math.round((x1 - x0) / step)), k = Math.max(2, Math.round((y1 - y0) / step / 0.72));
  const p = (i: number, j: number): [number, number, number] => { const e = i === 0 || i === n || j === 0 || j === k ? 0 : (((Math.sin(i * 127.1 + j * 311.7 + x0 * 13.3 + y0 * 71.9) * 43758.5453) % 1) + 1) % 1, u = x0 + ((i + (j % 2 && i > 0 && i < n ? 0.35 : 0)) * (x1 - x0)) / n, v = y0 + (j * (y1 - y0)) / k; return round ? [Math.cos(u) * (round + e * d), v, Math.sin(u) * (round + e * d)] : [u, v, z + e * d]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const [a, b, c, e] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; if (round) { q.tri(m, b, a, e); q.tri(m, b, e, c); } else { q.tri(m, a, b, c); q.tri(m, a, c, e); } }
});
/** gaps between the axes, with the two ends of the front */
const between = (xs: readonly number[]): number[] => xs.slice(1).map((x, i) => (x + xs[i]) / 2);
/** glazed door or window of wood in an arch, `iron` a fan of bars before the light over it */
const inArch = (q: Part, x: number, w: number, hi: number, unit: [number, number], o: { wood: Mat; foot: Mat; iron?: Mat; door?: boolean; lo?: number; back?: number }): void => {
  const r = w / 2, y = hi - r, b = o.back ?? -0.32, lo = o.lo ?? -0.12, m = o.wood;
  q.pane({ x, w, lo: y, hi, arch: true }, b, m, 1, 0, 0.07, '#2b3132'); q.box(m, x - r, x + r, y - 0.3, y + 0.04, b, b + 0.12); q.box(o.foot, x - r, x + r, -1.6, lo - 0.02, b, 0.02);
  q.shop('hair', x - r, x + r, lo, y - 0.3, b + 0.03, { frame: m, door: o.door ?? true, unit, floor: -0.12 });
  if (o.iron) stamp(q, `barten fan ${o.iron}${w}`, x, y, b + 0.1, (t) => { const i = o.iron!; t.arc(i, 0, 0, r * 0.32, r * 0.37, 0, 0.02, 0, Math.PI, 8); t.detail(0.04, () => { for (let k = 1; k < 12; k++) { const a = (k * Math.PI) / 12, c = Math.cos(a), s = Math.sin(a); t.quad(i, [c * r * 0.36 - s * 0.012, s * r * 0.36 + c * 0.012, 0.015], [c * r * 0.36 + s * 0.012, s * r * 0.36 - c * 0.012, 0.015], [c * r * 0.76 + s * 0.012, s * r * 0.76 - c * 0.012, 0.015], [c * r * 0.76 - s * 0.012, s * r * 0.76 + c * 0.012, 0.015]); t.arc(i, c * r * 0.84, s * r * 0.84, 0.035, 0.055, 0, 0.02, 0, Math.PI * 2, 6); } }); });
};

// ---------------------------------------------------------------- no. 4: yellow house with a glazed bay over a balcony
const Y = { wall: '#e2d3b5', trim: '#d6bc90', low: '#d3b88d', shade: '#a58a63', foot: '#c3aa82', rough: '#cbb088', sash: 'sash#2e2c28', wood: 'sash#47291d', roof: 'metal#6d716d' } as const;
const L4 = 22.67, X4 = run(1.71, 20.77, 8), C4 = (X4[3] + X4[4]) / 2, W4 = 1.5;
const y1: Dress = { h: 0.57, lo: 6.74, hi: 8.96, f: [0.22, 0.07], top: 9.42, out: 0.28, eave: 1.06 };
const y2: Dress = { h: 0.55, lo: 11.52, hi: 13.82, f: [0.27, 0.08], con: 0.5, fz: 0.3, top: 14.86, out: 0.42, rise: 0.66, round: true, eave: 1.34, stand: 0.93 };
const y3: Dress = { h: 0.52, lo: 16.38, hi: 18.46, f: [0.25, 0.07], con: 0.42, fz: 0.22, top: 19.4, out: 0.34, rise: 0.5, eave: 1.24, stand: 0.87 };
const y4: Dress = { h: 0.48, lo: 20.74, hi: 22.3, f: [0.2, 0.06], top: 22.92, out: 0.26, eave: 0.95 };
const rough4: Band = { h: 0.335, d: 0.07, gap: 0.05, m: Y.low, dark: Y.shade, len: 9, y: [6.78, 9.4], free: 0.24 };
/** tall relief between the windows under the eaves */
const trophy = (t: Part, m: Mat, x: number, y0: number, y1: number): void => { field(t, m, x - 0.33, x + 0.33, y0 - 0.1, y1 + 0.1, 0, 0.05, 0.05); t.detail(0.08, () => { const h = y1 - y0; mask(t, m, x, y1 - 0.26, 0.08, 0.36); for (const s of [-1, 1] as const) { curl(t, x + s * 0.14, y0 + h * 0.6, 0.02, 0.13, s, 0.06, 1.3, m); curl(t, x + s * 0.13, y0 + h * 0.2, 0.02, 0.12, (-s) as 1 | -1, 0.06, 1.3, m); t.limb(m, [x + s * 0.2, y0 + h * 0.72, 0.03], [x + s * 0.06, y0 + h * 0.36, 0.05], 0.05, 0.04, 5); } t.ball(m, [x, y0 + h * 0.42, 0.04], [0.09, 0.16, 0.07], 6); t.limb(m, [x, y0 + h * 0.3, 0.05], [x, y0, 0.03], 0.07, 0.02, 5); }); };
const no4: Side = {
  edges: [0], L: L4, xs: X4, rows: { 2: { own: { 3: { win: null, dress: null }, 4: { win: null, dress: null } } } },
  base: [{ a: 0, b: L4, top: 5.42, wall: Y.low, trim: Y.trim, course: 0, foot: [0.02, 0.02, Y.foot], holes: X4.map((x, i): Hole => ({ x, w: i === 7 ? 1.7 : W4, lo: -1.6, hi: i === 7 ? 3.9 : 3.76, arch: true, as: 'none', open: true, ring: 0.5 })) }],
  more: (q) => {
    X4.forEach((x, i) => {
      const r = i === 7 ? 0.85 : W4 / 2, hi = i === 7 ? 3.9 : 3.76; wedges(q, Y.low, x, r, hi - r, 0, 9);
      stamp(q, `barten y key ${i === 7}`, x, 0, 0, (t) => { t.box(Y.trim, -0.24, 0.24, 4.86, 4.98, 0, 0.34); for (let k = 0; k < 5; k++) { const u = k / 4; t.box(Y.trim, -0.2 + u * 0.05, 0.2 - u * 0.05, 4.86 - (k + 1) * 0.15, 4.86 - k * 0.15, 0, 0.3 - u * 0.12); } t.detail(0.08, () => { for (const s of [-1, 1] as const) curl(t, s * 0.2, 4.7, 0.16, 0.12, s, 0.12, 1.2, Y.trim); }); });
      if (i < 7) inArch(q, x, W4, hi, i < 3 ? [0, 8.5] : [8.5, 19.6], { wood: Y.wood, foot: Y.foot, iron: i < 3 ? 'iron#c9c5b8' : 'iron#2b2a28' });
      else { q.pane({ x, w: 1.7, lo: hi - r, hi, arch: true }, -0.4, 'sash#4a231a', 2, 0, 0.09, '#2b3132'); q.box('sash#4a231a', x - r, x + r, -1.4, hi - r, -0.46, -0.38); for (const s of [-1, 1]) for (const [u, v] of [[0.1, 0.95], [1.1, 2.05], [2.2, 2.85]]) { q.box('sash#552a1f', x + s * 0.43 - 0.32, x + s * 0.43 + 0.32, u, v, -0.38, -0.34); q.detail(0.06, () => q.box('sash#431f17', x + s * 0.43 - 0.22, x + s * 0.43 + 0.22, u + 0.1, v - 0.1, -0.34, -0.32)); } q.detail(0.04, () => q.box('metal#a88f58', x + 0.05, x + 0.09, 1.1, 1.45, -0.34, -0.28)); }
    });
    // piers: impost and blocks of rough stone with smooth ones between them
    const ends = [0, ...X4.flatMap((x, i) => [x - (i === 7 ? 0.85 : W4 / 2), x + (i === 7 ? 0.85 : W4 / 2)]), L4];
    for (let k = 0; k < ends.length; k += 2) { const [a, b] = [ends[k] + 0.02, ends[k + 1] - 0.02]; at(q, 0, (t) => { t.box(Y.foot, a - 0.02, b + 0.02, -1.6, 0.3, 0, 0.14); t.box(Y.trim, a - 0.04, b + 0.04, 2.72, 2.84, 0, 0.13); t.box(Y.trim, a - 0.08, b + 0.08, 2.84, 3.0, 0, 0.18); for (let i = 0; i < 4; i++) { const y = 0.36 + i * 0.6; t.box(Y.rough, a, b, y, y + 0.36, 0, 0.09); pocked(t, Y.rough, a, b, y, y + 0.36, 0.09); } }); }
    { const n = 27, w = L4 / n; for (let i = 0; i < n; i++) if (X4.every((x) => Math.abs(x - (i + 0.5) * w) > 0.36)) q.box(Y.rough, i * w + 0.05, (i + 1) * w - 0.05, 4.98 + (i % 2) * 0.02, 5.36, 0, i % 2 ? 0.08 : 0.05); }
    q.box(Y.trim, 0, L4, 10.7, 11.34, 0, 0.03); q.box(Y.trim, 0, L4, 23.24, 24.0, 0, 0.03);
    X4.slice(1).forEach((x, i) => { for (let k = 0; k < 8; k += 2) pocked(q, Y.low, X4[i] + 0.86, x - 0.86, 6.82 + k * 0.3275, 7.08 + k * 0.3275, 0.07, { step: 0.17, d: 0.05 }); });
    // sills with garlands under the windows, faceted stones between them
    for (const x of X4) if (Math.abs(x - C4) > 2) { swagged(q, Y.trim, x, 0.8, 6.32, 0.2, 0.05); }
    each(q, 'y boss', between(X4).filter((x) => Math.abs(x - C4) > 3), (t) => { const e = 0.48, a = 5.92, b = 6.42; for (const [p, r] of [[[-e, a], [e, a]], [[e, a], [e, b]], [[e, b], [-e, b]], [[-e, b], [-e, a]]]) t.quad(Y.low, [p[0], p[1], 0], [r[0], r[1], 0], [r[0] * 0.55, 6.17 + (r[1] - 6.17) * 0.3, 0.13], [p[0] * 0.55, 6.17 + (p[1] - 6.17) * 0.3, 0.13]); t.flat(Y.low, -e * 0.55, e * 0.55, 6.095, 6.245, 0.13); });
    for (const x of X4) if (Math.abs(x - C4) > 2) for (const s of [-1, 1]) swagged(q, Y.trim, x + s * 0.32, 0.56, 11.2, 0.17, 0.05);
    stoneBalcony(q, Y.trim, C4 - 3.0, C4 + 3.0, 5.86, 1.0, [C4 - 2.6, C4, C4 + 2.6], { posts: [C4], h: 0.86, con: 0.55, shade: Y.shade });
    const h = 2.55, d = 0.92, pts: Array<[number, number]> = [[C4 - h, 0], [C4 - h, d], [C4 + h, d], [C4 + h, 0]];
    consoles(q, Y.trim, [C4 - 2.35, C4, C4 + 2.35], { y: [10.0, 11.0], d: 0.8, w: 0.36 });
    bay(q, { pts, m: Y.trim, trim: Y.trim, shade: Y.shade, sash: Y.sash, foot: 11.0, top: 15.72, floors: [{ lo: 11.98, hi: 14.52, w: [0.46, 1.04, 0.46], n: [1, 3, 1] }], bands: [[11.0, 11.28, 0.3], [11.8, 11.96, 0.12], [15.36, 15.72, 0.34, true]], piers: 0.3 });
    at(q, d, (t) => { for (const u of [-1.55, 0, 1.55]) { swagged(t, Y.trim, C4 + u, 0.9, 11.66, 0.2, 0.04); carve(t, Y.trim, C4 + u, 15.02, 0.5, 0.26, 0.05, false); } }); deck(q, Y.roof, pts.map(([x, z]) => [x, z ? z + 0.3 : 0]), 15.74, true);
    // storey under the eaves
    for (const x of [0.36, ...between(X4), L4 - 0.42]) stamp(q, 'barten y trophy', x, 0, 0, (t) => trophy(t, Y.trim, 0, 20.98, 22.7)); shelf(q, Y.trim, X4, 1.14, 16.32, { d: 0.32, h: 0.24, con: 0.3 });
    q.detail(0.09, () => { const n = 34, w = L4 / n; for (let i = 0; i < n; i++) stamp(q, `barten y vine ${i % 2}`, (i + 0.5) * w, 23.5, 0.02, (t) => { const s = i % 2 ? 1 : -1; curl(t, 0, 0, 0, 0.17, s, 0.05, 1.4, Y.trim); t.limb(Y.trim, [-w / 2, -s * 0.12, 0.02], [w / 2, s * 0.12, 0.02], 0.03, 0.03, 4); }); });
    q.run([[0, 0], [L4, 0]], [[0.05, 23.98], [0.12, 24.02], [0.16, 24.14], [0.3, 24.2], [0.34, 24.26], [0.42, 24.32], [0.62, 24.46], [0.78, 24.62], [0.84, 24.72]], Y.trim); q.detail(0.07, () => q.dentils(Y.trim, 0, L4, 24.02, 24.16, 0.12, 0.26, 0.17));
    bluePlate(q, L4 - 0.55, 3.35, 0.05, 'Bartensteingasse', '4', 0.62);
  },
};
export const b4 = house(S, 'N4', { id: 'context-1070', up: 0.15, photos: ['commons:Bartensteingasse 07.JPG'], top: 25.15, wall: Y.wall, trim: Y.trim, rough: Y.low, sash: Y.sash, foot: Y.foot, sides: [no4], members: [
  { is: 'belt', y: [5.42, 5.78], d: 0.3 }, { is: 'belt', y: [6.54, 6.72], d: 0.16 }, { is: 'belt', y: [10.36, 10.7], d: 0.42, teeth: true }, { is: 'belt', y: [11.34, 11.5], d: 0.16 }, { is: 'belt', y: [20.12, 20.3], d: 0.08, teeth: true }, { is: 'belt', y: [20.42, 20.72], d: 0.26 }, { is: 'belt', y: [23.12, 23.24], d: 0.08 }, { is: 'cornice', y: [24.66, 25.15], d: 0.98, under: 'none' },
], storeys: [{ y: [5.42, 10.36], w: 1.14, lo: 6.74, hi: 8.96, dress: y1, wall: Y.trim, band: rough4 }, { y: [10.36, 15.9], w: 1.1, lo: 11.52, hi: 13.82, dress: y2, face: 'joints' }, { y: [15.9, 20.3], w: 1.04, lo: 16.38, hi: 18.46, dress: y3, face: 'joints' }, { y: [20.3, 25.15], w: 0.96, lo: 20.74, hi: 22.3, dress: y4 }] as Storey[] });

// ---------------------------------------------------------------- no. 13: grey house, columns of rough drums under a long balcony
const G = { wall: '#d3cfc6', trim: '#cfcac0', low: '#a29d90', shade: '#6f6b60', foot: '#8c877b', drum: '#8e8b80', sash: 'sash#5a3a2c', eave: 'sash#4e514c', white: '#dedbd3' } as const;
const L13 = 23.72, X13 = run(1.71, 22.09, 8), COL = [6.2, 9.9, 13.5, 17.25], P0 = 5.35, P1 = 18.1;
const g2: Dress = { h: 0.55, lo: 9.8, hi: 12.2, f: [0.1, 0.05], pier: { w: 0.34, d: 0.13, cap: 'ionic', foot: 0.2 }, top: 13.2, out: 0.36, eave: 1.24 };
const g3: Dress = { h: 0.55, lo: 14.48, hi: 16.86, f: [0.1, 0.05], pier: { w: 0.34, d: 0.13, cap: 'leaves', foot: 0.2 }, top: 17.76, out: 0.38, rise: 0.56, eave: 1.24, ap: { y: 13.62, as: 'bal', d: 0.2 } };
const g4: Dress = { h: 0.52, lo: 19.4, hi: 21.42, f: [0.1, 0.05], pier: { w: 0.3, d: 0.12, cap: 'leaves', foot: 0.2 }, top: 22.55, out: 0.36, eave: 1.16 };
const g5: Dress = { h: 0.51, lo: 23.92, hi: 25.72, f: [0.08, 0.05], pier: { w: 0.28, d: 0.1, cap: 'plain', foot: 0.2 } };
const stone13: Band = { h: 0.35, d: 0.085, gap: 0.05, m: G.low, dark: G.shade, len: 0.72 };
const low13 = [X13[0], X13[1], X13[6], X13[7]], sq = (x: number, w: number, lo: number, hi: number, as: Hole['as'] = 'sash'): Hole => ({ x, w, lo, hi, as, m: G.sash, cols: 2, rows: 2, ring: 0, open: as === 'none' });
const MID = (COL[1] + COL[2]) / 2, SHOPS = [(COL[0] + COL[1]) / 2, (COL[2] + COL[3]) / 2];
const no13: Side = {
  edges: Array.from({ length: 20 }, (_, i) => i + 10), L: L13, xs: X13, band: { ...stone13, y: [0.35, 7.5] },
  base: [{ a: 0, b: L13, top: 7.55, split: 4.5, wall: G.low, trim: G.trim, course: 0, foot: [0.35, 0.1, G.foot], holes: [...low13.flatMap((x) => [sq(x, 1.1, 1.45, 3.32), sq(x, 1.1, 5.2, 7.28)]), ...SHOPS.flatMap((x) => [sq(x, 1.6, -1.6, 3.4, 'none'), sq(x, 1.1, 5.2, 7.28)]), sq(MID, 1.42, -1.6, 3.75, 'none'), sq(MID - 0.83, 0.62, 5.2, 7.28), sq(MID + 0.83, 0.62, 5.2, 7.28)] }],
  more: (q) => {
    for (const x of COL) { drums(q, G.drum, x, 0.02, 0.5, 0, 7.55, { course: 0.42, wide: 0.07, cap: G.low }); for (let k = 0; k < 16; k += 2) stamp(q, `barten drum face ${k % 6}`, x, 0.42 + k * 0.41, 0.02, (t) => pocked(t, G.drum, 0.12, Math.PI - 0.12, 0, 0.3, 0, { round: 0.565, step: 0.21, d: 0.05 })); }
    // entablature of the portico, beams and slab of the balcony
    q.run([[P0, 0], [P0, 0.72], [P1, 0.72], [P1, 0]], [[0, 7.55], [0, 7.75], [0.03, 7.77], [0.03, 7.98], [0.1, 8.06], [0.02, 8.14], [0.02, 8.82]], G.trim); q.quad(G.shade, [P0, 7.55, 0], [P1, 7.55, 0], [P1, 7.55, 0.72], [P0, 7.55, 0.72], 0.7);
    for (let i = 0; i <= 14; i++) { const x = P0 + 0.16 + (i * (P1 - P0 - 0.32)) / 14; q.box(G.trim, x - 0.1, x + 0.1, 8.76, 8.98, 0.7, 1.24); } stoneBalcony(q, G.trim, P0 - 0.35, P1 + 0.35, 9.16, 1.42, [], { posts: run(P0 + 1.75, P1 - 1.75, 5), h: 0.98, shade: G.shade });
    // the walls beside it: row of blocks, balusters before the windows, posts between
    for (const [a, b] of [[0, P0 - 0.35], [P1 + 0.35, L13]] as const) { q.run([[a, 0], [a, 0.1], [b, 0.1], [b, 0]], [[0, 7.55], [0.02, 7.7], [0.08, 7.8], [0, 7.84], [0, 8.5]], G.trim); const n = Math.round((b - a) / 0.55); for (let i = 0; i < n; i++) { const x = a + ((i + 0.5) * (b - a)) / n; q.box(G.trim, x - 0.11, x + 0.11, 8.52, 8.7, 0.05, 0.42); } q.run([[a, 0], [b, 0]], [[0.1, 8.5], [0.44, 8.7], [0.5, 8.82], [0.5, 8.92], [0, 8.96]], G.trim); }
    for (const x of low13) { at(q, 0, (t) => { for (const s of [-1, 1]) { t.box(G.trim, x + s * 0.95 - 0.27, x + s * 0.95 + 0.27, 8.94, 9.64, 0, 0.3); } parapet(t, G.trim, x - 0.68, x + 0.68, 8.94, 9.64, 0.26, 0.2); t.box(G.trim, x - 1.26, x + 1.26, 9.64, 9.78, 0, 0.34); }); }
    // shop windows and door with white frames between the columns, ledge over them, relief between the two small windows
    for (const [x, w, hi] of [[SHOPS[0], 1.6, 3.4], [MID, 1.42, 3.75], [SHOPS[1], 1.6, 3.4]] as const) { at(q, 0, (t) => { for (const s of [-1, 1]) t.box(G.white, x + s * (w / 2 + 0.17) - 0.17, x + s * (w / 2 + 0.17) + 0.17, -1, hi, -0.3, 0.11); t.box(G.white, x - w / 2 - 0.4, x + w / 2 + 0.4, hi, hi + 0.3, -0.3, 0.12); t.box(G.white, x - w / 2 - 0.46, x + w / 2 + 0.46, hi + 0.3, hi + 0.38, 0, 0.17); if (x !== MID) { t.shop('art', x - w / 2, x + w / 2, 0.45, hi, -0.26, { frame: '#4a3a30', unit: [x - 1.6, x + 1.6], floor: 0.1 }); t.box(G.foot, x - w / 2, x + w / 2, -1.4, 0.45, -0.32, -0.12); } else { t.box('#2a2623', x - w / 2, x + w / 2, -1.2, hi, -0.7, -0.6); t.box('sash#4b2f22', x - w / 2, x - 0.02, -0.1, hi - 0.5, -0.5, -0.44); t.box('sash#4b2f22', x + 0.02, x + w / 2, -0.1, hi - 0.5, -0.5, -0.44); t.detail(0.06, () => { for (const s of [-1, 1]) for (const [u, v] of [[0.15, 1.0], [1.15, 2.95]]) t.box('sash#5b3a2a', x + s * 0.36 - 0.24, x + s * 0.36 + 0.24, u, v, -0.44, -0.41); }); t.pane({ x, w, lo: hi - 0.5, hi }, -0.48, 'sash#4b2f22', 2, 0, 0.06); bluePlate(t, x, hi - 0.27, -0.44, 'Bartensteing.', '13', 0.4); t.box('#77736b', x - w / 2, x + w / 2, -1.2, 0.05, -0.6, 0.1); } }); }
    for (let i = 0; i < 3; i++) { const [a, b] = [COL[i] + 0.56, COL[i + 1] - 0.56], y = i === 1 ? 4.42 : 4.05; q.run([[a, 0], [b, 0]], [[0.02, y], [0.12, y + 0.08], [0.2, y + 0.22], [0.2, y + 0.28], [0, y + 0.3]], G.trim); }
    at(q, 0.02, (t) => { field(t, G.trim, MID - 0.46, MID + 0.46, 5.25, 7.26, 0, 0.05, 0.05); t.detail(0.08, () => { mask(t, G.trim, MID, 6.92, 0.06, 0.36); for (const s of [-1, 1] as const) { curl(t, MID + s * 0.2, 6.52, 0.02, 0.16, s, 0.05, 1.4, G.trim); curl(t, MID + s * 0.16, 5.72, 0.02, 0.14, (-s) as 1 | -1, 0.05, 1.4, G.trim); t.limb(G.trim, [MID + s * 0.24, 6.4, 0.02], [MID + s * 0.08, 5.86, 0.04], 0.05, 0.05, 5); } rosette(t, G.trim, MID, 6.16, 0.02, 0.18); }); });
    shelf(q, G.trim, X13, 1.12, 19.36, { d: 0.34, h: 0.22, con: 0.44 });
    for (const x of X13) at(q, 0, (t) => { t.box(G.trim, x - 1.18, x + 1.18, 13.4, 13.62, 0, 0.3); });
    // storey under the eaves: reliefs with a round shield, shells in the frieze, eaves of dark wood
    each(q, 'g shield', between(X13), (t) => { field(t, G.trim, -0.42, 0.42, 23.98, 25.72, 0, 0.05, 0.04); t.detail(0.08, () => { mask(t, G.trim, 0, 25.46, 0.05, 0.3); rosette(t, G.trim, 0, 24.86, 0.02, 0.24); t.arc(G.trim, 0, 24.86, 0.23, 0.28, 0, 0.05, 0, Math.PI * 2, 14); for (const s of [-1, 1] as const) { curl(t, s * 0.19, 25.2, 0.02, 0.13, s, 0.05, 1.3, G.trim); t.limb(G.trim, [s * 0.28, 24.8, 0.02], [s * 0.05, 24.22, 0.03], 0.05, 0.03, 5); } t.limb(G.trim, [0, 24.55, 0.03], [0, 24.1, 0.02], 0.05, 0.02, 5); }); });
    q.detail(0.09, () => { const n = 40; for (let i = 0; i < n; i++) swagged(q, G.trim, ((i + 0.5) * L13) / n, 0.5, 26.06, 0.12, 0.04); });
    { const n = 16; for (let i = 0; i <= n; i++) { const x = 0.12 + (i * (L13 - 0.24)) / n; stamp(q, 'barten g bracket', x, 0, 0, (t) => { t.box(G.trim, -0.08, 0.08, 25.74, 26.0, 0, 0.16); t.limb(G.trim, [0, 25.86, 0.1], [0, 26.3, 0.68], 0.09, 0.09, 4); }); } const m = 48; for (let i = 0; i <= m; i++) { const x = 0.06 + (i * (L13 - 0.12)) / m; q.box(G.eave, x - 0.06, x + 0.06, 26.26, 26.4, 0, 1.14); } q.quad(G.eave, [0, 26.41, 0], [L13, 26.41, 0], [L13, 26.41, 1.2], [0, 26.41, 1.2], 0.8); q.box(G.eave, 0, L13, 26.3, 26.38, 0.56, 0.68); q.box('metal#5a625e', -0.05, L13 + 0.05, 26.4, 26.62, 1.12, 1.26, true); }
    bluePlate(q, 3.3, 4.75, 0.09, 'Bartensteingasse', '', 0.96);
  },
};
export const b13 = house(S, 'N13', { id: 'context-1161', up: 0.15, photos: ['commons:Bartensteingasse 12.JPG'], top: 26.6, wall: G.wall, trim: G.trim, rough: G.low, sash: G.sash, foot: G.foot, sides: [no13], members: [
  { is: 'belt', y: [23.14, 23.4], d: 0.1 }, { is: 'belt', y: [23.6, 23.9], d: 0.28, teeth: true }, { is: 'cornice', y: [26.42, 26.6], d: 1.2, under: 'none' },
], storeys: [{ y: [7.55, 13.4], w: 1.1, lo: 9.8, hi: 12.2, dress: g2, face: 'joints' }, { y: [13.4, 18.7], w: 1.1, lo: 14.48, hi: 16.86, dress: g3, face: 'joints' }, { y: [18.7, 23.4], w: 1.04, lo: 19.4, hi: 21.42, dress: g4, face: 'joints' }, { y: [23.4, 26.6], w: 1.02, lo: 23.92, hi: 25.72, dress: g5 }] as Storey[] });

// ---------------------------------------------------------------- no. 14: pale brown house with shells in round gables
const B = { wall: '#dccfbc', trim: '#dbcfbd', low: '#cfbfa5', shade: '#94866f', foot: '#b9aa92', sash: 'sash#4e3629', roof: 'metal#3b4240' } as const;
const L14 = 25.59, X14 = run(1.46, 23.96, 9), GATE = X14[4];
const p2: Dress = { h: 0.56, lo: 7.18, hi: 9.8, f: [0.12, 0.05] };
const p3: Dress = { h: 0.55, lo: 12.06, hi: 14.42, f: [0.24, 0.07], con: 0.56, fz: 0.34, top: 15.62, out: 0.44, rise: 0.8, round: true, eave: 1.42, stand: 0.9 };
const p4: Dress = { h: 0.53, lo: 16.92, hi: 18.96, f: [0.22, 0.06], top: 20.02, out: 0.4, eave: 1.2 };
const w14 = 1.12;
const no14: Side = {
  edges: [0], L: L14, xs: X14, rows: { 4: {} },
  base: [{ a: 0, b: L14, top: 5.62, split: 2.3, wall: B.low, trim: B.trim, course: 0, foot: [0.02, 0.02, B.foot], holes: X14.flatMap((x, i): Hole[] => (i === 4 ? [{ x, w: 1.76, lo: -1.6, hi: 4.4, arch: true, as: 'none', open: true, ring: 0.55 }] : [{ x, w: 1.05, lo: 0.15, hi: 1.42, as: 'sash', m: B.sash, cols: 2, rows: 1, bars: true, ring: 0 }, { x, w: w14, lo: 2.92, hi: 5.0, as: 'sash', m: B.sash, cols: 2, rows: 2, ring: 0 }])) }],
  more: (q) => {
    // thick rough courses with smooth stone between them, held back at the openings
    const rows: Array<[number, number, number]> = [[0.5, 0.92, 0], [1.1, 1.5, 0], [1.72, 2.1, 1], [2.32, 2.66, 1], [3.02, 3.36, 2], [3.66, 4.0, 2], [4.3, 4.66, 2]];
    const cuts = (k: number): Array<[number, number]> => { const g: Array<[number, number]> = X14.map((x, i): [number, number] => (i === 4 ? [x - 1.3, x + 1.3] : k === 1 ? [x, x] : [x - (k ? w14 / 2 : 0.53) - 0.03, x + (k ? w14 / 2 : 0.53) + 0.03])), r: Array<[number, number]> = []; let u = 0.02; for (const [a, b] of g) { r.push([u, a]); u = b; } r.push([u, L14 - 0.02]); return r; };
    for (const [y0, y1, k] of rows) for (const [a, b] of cuts(k)) { if (b - a < 0.1) continue; const e = 0.07; q.box(B.low, a, b, y0 + e, y1 - e, 0, 0.17); q.quad(B.low, [a, y0, 0], [b, y0, 0], [b, y0 + e, 0.17], [a, y0 + e, 0.17]); q.quad(B.low, [a, y1 - e, 0.17], [b, y1 - e, 0.17], [b, y1, 0], [a, y1, 0]); pocked(q, B.low, a, b, y0 + e, y1 - e, 0.17, { step: 0.17, d: 0.05 }); }
    for (const [a, b] of cuts(0)) q.box(B.foot, a, b, -1.6, 0.32, 0, 0.19);
    for (const [a, b] of cuts(0)) q.run([[a, 0], [a, 0.02], [b, 0.02], [b, 0]], [[0, 0.96], [0.08, 1.0], [0.08, 1.05], [0, 1.08]], B.trim);
    X14.forEach((x, i) => { if (i === 4) return; stamp(q, 'barten b key', x, 0, 0, (t) => { t.box(B.trim, -0.76, 0.76, 2.7, 2.84, 0, 0.26); t.prism(B.trim, [[-0.15, 1.42], [0.15, 1.42], [0.24, 2.12], [-0.24, 2.12]], 0, 0.24); for (const s of [-1, 1]) t.prism(B.low, s > 0 ? [[0.17, 1.42], [0.5, 1.42], [0.66, 1.74], [0.26, 1.74]] : [[-0.26, 1.74], [-0.66, 1.74], [-0.5, 1.42], [-0.17, 1.42]], 0, 0.17); t.prism(B.trim, [[-0.16, 4.98], [0.16, 4.98], [0.23, 5.56], [-0.23, 5.56]], 0, 0.22); for (const s of [-1, 1]) t.box(B.trim, s * 0.62 - 0.42, s * 0.62 + 0.42, 5.0, 5.2, 0, 0.12); }); });
    passageDoor(q, { x: GATE, w: 1.76, hi: 4.4, z: 0, back: -0.55, wall: B.trim, wood: 'sash#3a2419', lo: 0.02 });
    facetRing(q, B.low, GATE, 3.52, 1.08, 1.66, 9, 0.16); at(q, 0, (t) => { t.arc(B.trim, GATE, 3.52, 0.88, 1.06, 0, 0.1, 0, Math.PI, 18); for (const s of [-1, 1]) { t.box(B.trim, GATE + s * 0.97 - 0.09, GATE + s * 0.97 + 0.09, 0, 3.52, 0, 0.1); t.box(B.low, GATE + s * 1.2 - 0.12, GATE + s * 1.2 + 0.12, 0, 3.4, 0, 0.06); } t.prism(B.trim, [[GATE - 0.2, 4.4], [GATE + 0.2, 4.4], [GATE + 0.3, 5.6], [GATE - 0.3, 5.6]], 0, 0.28); mask(t, B.trim, GATE, 5.18, 0.28, 0.5, true); }); bluePlate(q, GATE, 4.66, 0.3, 'Bartensteing.', '14', 0.36);
    // main storey: pilasters with climbing ornament, ledges breaking forward over them
    each(q, 'b pair', X14, (t) => {
      for (const s of [-1, 1]) { const x = s * 0.88; t.box(B.trim, x - 0.17, x + 0.17, 7.44, 9.72, 0, 0.12); t.box(B.trim, x - 0.21, x + 0.21, 7.18, 7.44, 0, 0.16); t.box(B.trim, x - 0.2, x + 0.2, 9.72, 9.8, 0, 0.15); t.box(B.trim, x - 0.24, x + 0.24, 9.8, 10.02, 0, 0.2); t.box(B.shade, x - 0.125, x + 0.125, 7.52, 9.64, 0.12, 0.1215); t.detail(0.05, () => { for (let k = 0; k < 9; k++) { const y = 7.56 + k * 0.23; t.box(B.trim, x - 0.014, x + 0.014, y, y + 0.2, 0.12, 0.145); if (k % 3 === 2) rosette(t, B.trim, x, y + 0.1, 0.12, 0.085); else for (const e of [-1, 1]) for (const g of [0, 0.11]) { const a: [number, number, number] = [x, y + g, 0.125], b: [number, number, number] = [x + e * 0.115, y + g + 0.09, 0.13], c: [number, number, number] = [x + e * 0.075, y + g + 0.015, 0.128], d: [number, number, number] = [x + e * 0.045, y + g + 0.095, 0.128], n: [number, number, number] = [x + e * 0.06, y + g + 0.055, 0.155]; for (const [u, v] of [[a, c], [c, b], [b, d], [d, a]] as const) if (e > 0) t.tri(B.trim, u, v, n); else t.tri(B.trim, v, u, n); } } }); }
      t.run([[-1.14, 0], [-1.14, 0.16], [1.14, 0.16], [1.14, 0]], [[0, 10.02], [0, 10.14], [0.03, 10.16], [0.03, 10.3], [0.06, 10.34], [0.02, 10.38], [0.02, 10.62], [0.1, 10.7], [0.26, 10.78], [0.3, 10.9], [0.3, 10.98], [-0.1, 11.02]], B.trim); t.detail(0.07, () => { for (const s of [-1, 0, 1]) carve(t, B.trim, s * 0.72, 10.5, 0.28, 0.18, 0.18, false); });
      for (const s of [-1, 1]) field(t, B.trim, s * 0.62 - 0.36, s * 0.62 + 0.36, 6.4, 6.84, 0.04, 0.05, 0.03); t.detail(0.08, () => rosette(t, B.trim, 0, 6.62, 0.04, 0.17)); t.box(B.trim, -1.16, 1.16, 6.28, 6.95, 0, 0.05);
      // shell in the round gable of the storey above
      t.detail(0.08, () => { for (let k = 0; k < 9; k++) { const a = Math.PI * (0.08 + (0.84 * k) / 8); t.limb(B.trim, [0, 15.72, 0.14], [Math.cos(a) * 0.62, 15.72 + Math.sin(a) * 0.46, 0.2], 0.03, 0.07, 5); } mask(t, B.trim, 0, 14.96, 0.1, 0.36); });
      t.detail(0.09, () => { carve(t, B.trim, 0, 19.45, 0.62, 0.34, 0.05); }); for (const s of [-1, 1]) t.box(B.trim, s * 0.66 - 0.16, s * 0.66 + 0.16, 16.92, 17.1, 0, 0.12);
      // eyebrow over the round-headed windows under the eaves
      const c = 21.2, R = 2.02; for (const s of [-1, 1]) { t.box(B.trim, s * 0.64 - 0.13, s * 0.64 + 0.13, 21.5, 22.86, 0, 0.07); t.box(B.trim, s * 0.76 - 0.13, s * 0.76 + 0.13, 22.72, 23.02, 0, 0.12); t.detail(0.08, () => t.limb(B.trim, [s * 0.8, 22.72, 0.06], [s * 0.8, 22.44, 0.03], 0.07, 0.02, 5)); t.box(B.trim, s * 0.62 - 0.22, s * 0.62 + 0.22, 21.48, 21.6, 0, 0.1); }
      t.arc(B.trim, 0, c, R - 0.26, R - 0.06, 0, 0.09, Math.PI / 2 - 0.36, Math.PI / 2 + 0.36, 10); t.arc(B.trim, 0, c, R + 0.12, R + 0.26, 0, 0.24, Math.PI / 2 - 0.4, Math.PI / 2 + 0.4, 10); t.prism(B.trim, [[-0.1, 22.96], [0.1, 22.96], [0.15, 23.66], [-0.15, 23.66]], 0, 0.2); t.detail(0.08, () => { for (const s of [-1, 1] as const) curl(t, s * 0.13, 23.6, 0.08, 0.1, s, 0.12, 1.2, B.trim); });
    });
    shelf(q, B.trim, X14, 0.96, 16.86, { d: 0.26, h: 0.2 });
    q.detail(0.06, () => q.dentils(B.trim, 0, L14, 24.24, 24.44, 0, 0.06, 0.3)); consoles(q, B.trim, run(0.3, L14 - 0.3, 35), { y: [25.2, 25.92], d: 0.7, w: 0.24, bare: true });
    // glazed boxes of the attic, seen over the gutter
    for (const x of [5.2, 8.85, 12.5, 16.2]) stamp(q, 'barten b box', x, 0, -1.5, (t) => { t.wall('metal#8d979a', -0.75, 0.75, 26.4, 28.1, [{ x: 0, w: 1.26, lo: 26.75, hi: 27.9 }], 0, 0.2); t.pane({ x: 0, w: 1.26, lo: 26.75, hi: 27.9 }, -0.05, 'sash#c9cfd0', 2, 0, 0.05); t.box('metal#7d888b', -0.85, 0.85, 28.1, 28.18, -3, 0.2, true); for (const s of [-1, 1]) t.quad('metal#8d979a', s > 0 ? [0.75, 26.4, 0] : [-0.75, 26.4, -3], s > 0 ? [0.75, 26.4, -3] : [-0.75, 26.4, 0], s > 0 ? [0.75, 28.1, -3] : [-0.75, 28.1, 0], s > 0 ? [0.75, 28.1, 0] : [-0.75, 28.1, -3]); });
  },
};
export const b14 = house(S, 'N14', { id: 'context-1243', up: 0.2, photos: ['commons:Bartensteingasse 13.JPG'], top: 26.4, wall: B.wall, trim: B.trim, rough: B.low, sash: B.sash, foot: B.foot, sides: [no14], members: [
  { is: 'belt', y: [5.62, 5.86], d: 0.1, teeth: true }, { is: 'belt', y: [5.86, 6.24], d: 0.4 }, { is: 'belt', y: [6.96, 7.16], d: 0.16 }, { is: 'belt', y: [11.36, 11.62], d: 0.16 }, { is: 'belt', y: [11.72, 12.04], d: 0.38 }, { is: 'belt', y: [20.6, 20.86], d: 0.12, teeth: true }, { is: 'belt', y: [21.1, 21.46], d: 0.34 },
  { is: 'belt', y: [24.06, 24.18], d: 0.07 }, { is: 'belt', y: [24.56, 24.7], d: 0.1 }, { is: 'belt', y: [24.86, 25.16], d: 0.24, teeth: true }, { is: 'cornice', y: [25.94, 26.4], d: 0.96, under: 'none' },
], storeys: [{ y: [5.62, 11.36], w: 1.12, lo: 7.18, hi: 9.8, dress: p2, face: 'joints' }, { y: [11.36, 16.5], w: 1.1, lo: 12.06, hi: 14.42, dress: p3, face: 'joints', course: 0.34 }, { y: [16.5, 21.1], w: 1.06, lo: 16.92, hi: 18.96, dress: p4, face: 'joints' }, { y: [21.1, 26.4], w: 1.02, lo: 21.5, hi: 23.02, rise: 0.2 }] as Storey[] });

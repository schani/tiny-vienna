import { caryatid, recliner } from '../../heroes/palaceKit';
import { mask } from '../../heroes/ringOrnament';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { cartouche, eye } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { PartOf, archway, DARK, field, OAK, pil, quoin, scrolls, shell, swell, terrace } from './ringPieces';
import { eaves, even, house, type House, type Side } from './viertelKit';

/** The Christinenhof: one block of four houses between Schubertring, Pestalozzigasse, Kantgasse and Christinengasse, after photographs of Commons. */

// ---------------------------------------------------------------- no. 9 and 11, Christinenhof: two houses with one portal; women carry its balcony, boys the pillars above; ornaments of terracotta

const MILK9: Mat = '#d2cdc1', MILK9b: Mat = '#d9d4c9', TERRA: Mat = '#b59a80', SASH9: Mat = 'sash#3c3f41', STAT: Mat = '#cdc7ba';
/** bow of sheet metal on terracotta over a window of the first floor */
const hood9 = (p: Part, x: number): void => {
  const S = MILK9b; p.box(S, x - 1.0, x + 1.0, 6.7, 6.85, 0, 0.2, true); field(p, TERRA, x - 0.6, x + 0.6, 6.2, 6.62, 0.05, 0.05); scrolls(p, TERRA, x - 0.55, x + 0.55, 6.41, 0.28);
  for (const s of [-1, 1]) { bracket(p, TERRA, x + s * 0.82, 9.65, 10.35, 0, 0.26, 0.16); p.box(S, x + s * 0.96 - 0.34, x + s * 0.96 + 0.34, 10.35, 10.52, 0, 0.42, true); } shell(p, S, x, 10.4, 0.68, 0.52, 0.42, 0.13); shell(p, 'metal#7f8586', x, 10.53, 0.7, 0.53, 0.46, 0.03); p.box(TERRA, x - 0.66, x + 0.66, 9.72, 10.3, 0, 0.04); p.detail(0.1, () => { stucco(p, TERRA, x, 9.98, 0.6); for (const s of [-1, 1]) { p.ball(TERRA, [x + s * 0.82, 9.55, 0.12], [0.1, 0.16, 0.09], 6); p.ball(TERRA, [x + s * 0.82, 9.32, 0.08], [0.06, 0.12, 0.06], 5); } }); stucco(p, MILK9, x, 10.62, 0.34); mask(p, TERRA, x, 10.1, 0.08, 0.36);
};
/** giant pilaster with a pair of boys under its capital */
const boys9 = (p: Part, x: number): void => {
  const S = MILK9b, b = (m: Mat, h: number, y0: number, y1: number, z: number): void => p.box(m, x - h, x + h, y0, y1, 0, z, true);
  b(S, 0.32, 6.1, 11.6, 0.24); b(TERRA, 0.4, 7.15, 7.45, 0.32); b(TERRA, 0.34, 11.6, 11.75, 0.32); b(TERRA, 0.44, 11.75, 12.0, 0.46); b(S, 0.36, 12.0, 12.3, 0.46); for (const k of [-1, 1]) p.figure(STAT, x + k * 0.17, 12.3, 0.24, 1.62, { reach: [k * 0.12, 1.05, 0.1] }); b(S, 0.4, 14.05, 14.2, 0.56); b(S, 0.48, 14.2, 14.4, 0.66); b(S, 0.34, 14.4, 15.4, 0.44); b(S, 0.48, 15.4, 15.75, 0.62);
};
/** what stands before the walls of all houses; pairs: middles of twin windows between pilasters, plain: single axes */
const side9 = (q: Part, L: number, plain: number[], pairs: number[], at: (x: number) => number): void => {
  const S = MILK9b;
  for (const x of plain) { const e = new PartOf(q, at(x)), p = e.q; hood9(p, x); for (const s of [-1, 1]) bracket(p, TERRA, x + s * 0.7, 18.2, 18.55, 0, 0.2, 0.12);
    scrolls(p, TERRA, x - 0.55, x + 0.55, 11.35, 0.28); scrolls(p, TERRA, x - 0.6, x + 0.6, 14.35, 0.24); eye(p, TERRA, x + 1.2 < L ? x + 1.2 : x - 1.2, 22.05, 0.12, 0.02); scrolls(p, TERRA, x - 0.6, x + 0.6, 22.05, 0.3); e.done(); }
  for (const c of pairs) { const e = new PartOf(q, at(c)), p = e.q;
    for (const [lo, hi, h] of [[6.95, 10.35, 0.26], [11.95, 14.75, 0.24], [16.1, 18.6, 0.2], [19.55, 21.7, 0.2]] as Array<[number, number, number]>) { for (const u of [-1.95, 1.95]) { pil(p, S, c + u, 0.5, lo, hi, 0.16, { leafy: true }); p.box(TERRA, c + u - 0.26, c + u + 0.26, hi - 0.62, hi - 0.2, 0.16, 0.2); } p.box(S, c - 2.25, c + 2.25, hi, hi + h, 0, 0.26, true); }
    for (const y of [10.85, 15.35, 19.2]) for (const u of [-1.3, -0.65, 0, 0.65, 1.3]) p.box(TERRA, c + u - 0.22, c + u + 0.22, y - 0.12, y + 0.12, 0, 0.05); for (const u of [-1.05, 0, 1.05]) scrolls(p, TERRA, c + u - 0.4, c + u + 0.4, 9.95, 0.24); e.done(); }
  eaves(q, L, 24.62, 0.7, 0.66, -0.8, 'metal#7c817d'); q.detail(0.1, () => { for (let k = 0; k < Math.round(L / 0.8); k++) q.box(TERRA, (k + 0.3) * 0.8, (k + 0.7) * 0.8, 22.9, 23.1, 0, 0.05); });
};
/** half of the portal: from its middle at `c` towards `s`; both halves meet at the border of the houses */
const portal9 = (q: Part, c: number, s: 1 | -1, d: number): void => {
  const S = MILK9b, e = new PartOf(q, d), p = e.q, X = (u: number): number => c + s * u, bx = (m: Mat, u0: number, u1: number, y0: number, y1: number, z0: number, z1: number, soft = true): void => p.box(m, Math.min(X(u0), X(u1)), Math.max(X(u0), X(u1)), y0, y1, z0, z1, soft);
  // woman on her block, the pier over her head
  bx('#bcb6aa', 1.72, 2.72, -0.6, 1.05, 0, 0.92); caryatid(p, STAT, X(2.22), 1.05, 0.5, 3.15, 0, s); bx(S, 1.82, 2.62, 4.25, 4.45, 0, 0.95); bx(S, 1.95, 2.5, 4.45, 5.75, 0, 0.78); p.box('#26282a', X(2.22) - 0.16, X(2.22) + 0.16, 4.95, 5.25, 0.78, 0.82);
  bx(S, 1.75, 2.75, 5.75, 6.05, 0, 1.0); bx(S, 1.9, 2.6, 6.05, 7.0, 0.35, 1.02); bx(S, 1.8, 2.7, 7.0, 7.14, 0.3, 1.1); bracket(p, S, X(0.0), 4.75, 5.75, 0, 0.9, 0.4);
  bx(S, 2.75, 6.0, 5.75, 6.05, 0, 0.55); p.balustrade(S, Math.min(X(2.75), X(5.4)), Math.max(X(2.75), X(5.4)), 6.05, 0.92, 0.42, 0.25, 0.22); bx(S, 5.4, 5.95, 6.05, 7.1, 0, 0.62); q.detail(0.1, () => { for (let k = 0; k < 4; k++) { bx(k % 2 ? TERRA : S, 3.0 + k * 0.7, 3.4 + k * 0.7, 5.1, 5.55, 0, 0.07); } });
  // giant pilasters with a pair of boys under the capital
  for (const u of [2.22, 5.72]) { boys9(p, X(u)); bx(S, u - 0.26, u + 0.26, 15.75, 21.1, 0, 0.18); bx(TERRA, u - 0.34, u + 0.34, 21.1, 21.45, 0, 0.26); bx(S, u - 0.28, u + 0.28, 21.45, 22.6, 0, 0.26); for (const k of [-1, 1]) p.arc(S, X(u) + k * 0.24, 22.4, 0.02, 0.16, 0, 0.34, 0, Math.PI * 2, 9); }
  // over the first floor: a ledge with two women lying on it
  bx(TERRA, 0, 1.8, 10.1, 10.3, 0, 0.08); bx(S, 0, 1.95, 10.55, 10.7, 0, 0.45); bx(S, 0, 2.05, 10.7, 10.86, 0, 0.58); recliner(p, STAT, X(0.62), 10.95, 0.36, 1.75, s);
  bx(S, 0, 5.95, 14.95, 15.15, 0, 0.3); bx(TERRA, 2.8, 5.2, 15.2, 15.5, 0, 0.06); bx(S, 0, 5.95, 15.6, 15.75, 0, 0.4);
  e.done();
};
/** bows of the two balconies in the middle: the lower on the women, the upper on a bowl over a slender pillar */
const bows9 = (q: Part, c: number, d: number): void => { const S = MILK9b, e = new PartOf(q, d), p = e.q; swell(p, S, c - 1.9, c + 1.9, 6.05, 0.78, { bulge: 0.55, h: 0.95 }); swell(p, S, c - 1.75, c + 1.75, 15.75, 0.2, { bulge: 0.95, h: 0.85, rail: 'cut' }); p.lathe(S, [[0.1, 11.4], [0.15, 11.6], [0.12, 13.6], [0.2, 13.75], [0.28, 14.0], [0.75, 14.5], [0.8, 14.75], [0, 14.8]], c, 0.08, 14); e.done(); };
const rows9 = plainRow([[5.75, 11.0, 6.95, 9.55], [11.0, 15.4, 11.95, 14.1], [15.4, 19.1, 16.15, 18.05], [19.1, 24.6, 19.75, 21.3]], { w: 1.2, frame: 0.14, sash: [2, 2], sill: false, face: 'joints', course: 0.42, len: 60, deep: 0.018 }, [{}, { head: 'gable', frieze: 0.42, rise: 0.36, out: 0.34, sill: true }, { head: 'slab', frieze: 0.42, out: 0.32, sill: true }, { sill: true, w: 1.1 }]);
/** windows of the pavilions and the portal have no hoods of their own */
const bare9 = (ks: number[]): Side['rows'] => Object.fromEntries([1, 2, 3, 4].map((r) => [r, { bays: Object.fromEntries(ks.map((k) => [k, { head: 'none' as const, w: 1.12 }])) }]));
const look9 = { photos: ['commons:Schubertring9.jpg', 'commons:Schubertring 9 gesamt.jpg', 'commons:Christinenhof (22603) IMG 6978.jpg', 'commons:Christinengasse 01.JPG', 'commons:Christinenhof, Schubertring 01.jpg'], top: 24.6, foot: 5.75, wall: MILK9, trim: MILK9b, rough: MILK9, base: MILK9, sashes: SASH9, ground: { course: 0.52, len: 60, deep: 0.03, from: 0.8, to: 5.0, foot: [0.8, 0.07, '#b2aca0'] as [number, number, Mat] }, rows: rows9, members: [{ is: 'cornice', y: [5.6, 6.0], d: 0.36, under: 'none' }, { is: 'cornice', y: [10.95, 11.15], d: 0.16, under: 'none' }, { is: 'cornice', y: [15.4, 15.65], d: 0.22, under: 'none' }, { is: 'belt', y: [22.6, 22.75], d: 0.12 }, { is: 'cornice', y: [23.15, 24.62], d: 0.92, under: 'corbels', step: 0.8 }] as House['members'] } satisfies Partial<House>;
const shop9 = (x: number, w: number, kind: 'food' | 'bank' | 'generic' | 'hotel' | 'bar' = 'generic', doors: number[] = []) => ({ x, w, hi: 4.0, lo: 0.3, kind, n: Math.max(1, Math.round(w / 1.2)), doors, m: DARK });
/** big window of a pavilion: jambs with a row of teeth, round upper corners, a shell on its middle, slats of a cellar window below */
const grand9 = (q: Part, c: number, d = 0, w = 2.2, hi = 4.25): void => {
  const S = MILK9b, e = new PartOf(q, d), p = e.q, h = w / 2; for (const s of [-1, 1]) { p.box(S, c + s * (h + 0.2) - 0.2, c + s * (h + 0.2) + 0.2, 0.6, hi, 0, 0.14, true); p.box(S, c + s * (h + 0.34) - 0.07, c + s * (h + 0.34) + 0.07, 0.6, hi, 0.14, 0.2, true); p.box(S, c + s * (h + 0.22) - 0.26, c + s * (h + 0.22) + 0.26, -0.6, 0.6, 0, 0.2, true); p.prism(S, [[c + s * h, hi - 0.42], [c + s * h, hi], [c + s * (h - 0.42), hi], [c + s * (h - 0.2), hi - 0.08], [c + s * (h - 0.07), hi - 0.22]], -0.2, 0.06); p.box(TERRA, c + s * (h + 0.95) - 0.34, c + s * (h + 0.95) + 0.34, 4.42, 4.68, 0, 0.05); }
  p.box(S, c - h - 0.41, c + h + 0.41, hi, hi + 0.36, 0, 0.14, true); p.box(S, c - h - 0.41, c + h + 0.41, hi + 0.27, hi + 0.41, 0.14, 0.24, true);
  p.detail(0.08, () => { for (const s of [-1, 1]) for (let y = 0.75; y < hi - 0.1; y += 0.17) p.box(S, c + s * (h + 0.14) - 0.05, c + s * (h + 0.14) + 0.05, y, y + 0.1, 0.14, 0.2); for (let v = c - h; v < c + h; v += 0.17) p.box(S, v, v + 0.1, hi + 0.06, hi + 0.16, 0.14, 0.2); });
  cartouche(p, S, c, hi + 0.16, 1.15, 0.16); for (const s of [-1, 1]) scrolls(p, S, c + (s < 0 ? -1.0 : 0.3), c + (s < 0 ? -0.3 : 1.0), hi + 0.22, 0.26, 0.14); p.box('#4a4c4b', c - h, c + h, -0.6, 0.72, -0.2, -0.1); p.detail(0.08, () => { for (let y = 0.05; y < 0.66; y += 0.09) p.box('metal#8f918d', c - h + 0.08, c + h - 0.08, y, y + 0.045, -0.1, -0.05); }); p.box(S, c - h - 0.1, c + h + 0.1, 0.66, 0.76, -0.1, 0.16, true); e.done();
};
/** piers between the openings of a wing, on high blocks */
const piers9 = (q: Part, at: number[], d = 0, w = 0.74): void => { const e = new PartOf(q, d), p = e.q; for (const x of at) { p.box(MILK9b, x - w / 2 - 0.06, x + w / 2 + 0.06, -0.6, 1.5, 0, 0.14, true); p.box(MILK9b, x - w / 2 - 0.1, x + w / 2 + 0.1, 1.5, 1.62, 0, 0.18, true); p.box(MILK9b, x - w / 2, x + w / 2, 1.62, 4.35, 0, 0.09); p.box(MILK9b, x - w / 2 - 0.05, x + w / 2 + 0.05, 4.35, 4.55, 0, 0.14, true); p.detail(0.08, () => { for (let y = 1.95; y < 4.2; y += 0.36) p.box('#aba598', x - w / 2, x + w / 2, y, y + 0.025, 0.088, 0.094); }); } e.done(); };
/** balcony on two scrolls over a door, its parapet closed, with rosettes in the fields */
const balcony9 = (q: Part, x: number, d = 0): void => {
  const S = MILK9b, e = new PartOf(q, d), p = e.q, h = 1.5, o = 1.15; for (const s of [-1, 1]) { bracket(p, S, x + s * 1.0, 4.7, 5.75, 0, 1.0, 0.36); for (const z of [0.9]) p.ball(S, [x + s * 1.0, 5.35, z], [0.12, 0.12, 0.08], 6); }
  p.box(S, x - h, x + h, 5.75, 5.95, 0, o, true); p.box(S, x - h - 0.1, x + h + 0.1, 5.95, 6.1, 0, o + 0.1, true);
  const panel = (g: Part, l: number, n: number): void => { g.box(S, 0, l, 6.1, 6.95, -0.12, 0, true); g.box(S, -0.05, l + 0.05, 6.95, 7.08, -0.18, 0.06, true); g.detail(0.08, () => { const u = l / n; for (let k = 0; k < n; k++) { field(g, S, (k + 0.14) * u, (k + 0.86) * u, 6.22, 6.85, 0.035, 0.05); const c = (k + 0.5) * u; g.arc(S, c, 6.53, 0.05, 0.1, 0, 0.05, 0, Math.PI * 2, 8); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; g.ball(S, [c + Math.cos(a) * 0.15, 6.53 + Math.sin(a) * 0.15, 0.01], [0.07, 0.07, 0.04], 5); } } }); };
  p.on([x - h, 0], [x - h, o], (g, l) => panel(g, l, 1)); p.on([x - h, o], [x + h, o], (g, l) => panel(g, l, 3)); p.on([x + h, o], [x + h, 0], (g, l) => panel(g, l, 1)); for (const s of [-1, 1]) p.box(S, x + s * h - 0.13, x + s * h + 0.13, 6.1, 7.14, o - 0.2, o + 0.05, true); e.done();
};
/** half of a pavilion of four windows (one, two, one) at the border of two houses: from its middle c towards s */
const half9 = (q: Part, c: number, s: 1 | -1, d: number, twin: number, bow: number, at: [number, number]): void => {
  const S = MILK9b, e = new PartOf(q, d), p = e.q, X = (u: number): number => c + s * u, bx = (m: Mat, u0: number, u1: number, y0: number, y1: number, z: number, z0 = 0): void => p.box(m, Math.min(X(u0), X(u1)), Math.max(X(u0), X(u1)), y0, y1, z0, z, true), end = at[1] + 0.4;
  hood9(p, X(bow)); for (const u of at) { boys9(p, X(u)); for (const [y0, y1] of [[16.1, 18.6], [19.55, 21.7]] as const) { pil(p, S, X(u), 0.5, y0, y1, 0.18, { leafy: true, flutes: true }); p.box(TERRA, X(u) - 0.26, X(u) + 0.26, y0 - 0.02, y0 + 0.2, 0.18, 0.24); } }
  bx(S, 0, at[0] - 0.4, 6.7, 6.85, 0.2); bx(S, 0, at[0] - 0.45, 10.35, 10.52, 0.34); bx(S, 0, at[0] - 0.45, 10.52, 10.62, 0.42); for (const u of [twin - 0.55, twin + 0.4]) scrolls(p, TERRA, X(u) - 0.42, X(u) + 0.42, 9.98, 0.28); for (const u of [twin - 0.5, twin + 0.5, bow]) { field(p, TERRA, X(u) - 0.36, X(u) + 0.36, 11.15, 11.6, 0.05, 0.05); scrolls(p, TERRA, X(u) - 0.5, X(u) + 0.5, 15.3, 0.22); for (const y of [19.2]) p.box(TERRA, X(u) - 0.42, X(u) + 0.42, y - 0.12, y + 0.12, 0, 0.05); }
  bx(S, 0, end, 14.45, 14.65, 0.2); bx(S, 0, end, 15.55, 15.75, 0.4); bx(S, 0, end, 18.7, 18.85, 0.22); bx(S, 0, end, 18.85, 18.98, 0.32); scrolls(p, TERRA, Math.min(X(0.2), X(end - 0.3)), Math.max(X(0.2), X(end - 0.3)), 22.05, 0.3); e.done();
};
const tall = (x: number, w = 1.6): Hole => ({ x, w, lo: 0.62, hi: 4.35, as: 'shop', kind: 'generic', m: DARK, ring: 0 });
const DOOR9: Omit<Hole, 'x'> = { w: 1.5, lo: -1, hi: 4.3, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2, deep: 0.5 };
/** wing between two pavilions: tall openings between piers, one of them a door under a balcony */
const wing9 = (q: Part, L: number, xs: number[], o: { d?: number; door?: number; pairs?: number[]; from?: number; to?: number; at?: (x: number) => number } = {}): void => { const { d = 0, door, pairs = [], from = 0, to = L } = o, g = xs.slice(1).map((x, i) => (x + xs[i]) / 2); side9(q, L, xs, pairs, o.at ?? (() => d)); piers9(q, [Math.max(from + 0.4, xs[0] - 1.25), ...g, Math.min(to - 0.4, xs[xs.length - 1] + 1.25)], d); if (door !== undefined) balcony9(q, xs[door], d); };
/** stone at the corner that keeps the carts away */
const guard9 = (q: Part, x: number, z: number): void => q.lathe('#b7b3a9', [[0, 1.12], [0.17, 1.1], [0.2, 1.0], [0.13, 0.94], [0.16, 0.88], [0.27, 0.84], [0.3, 0.74], [0.24, 0.68], [0.34, 0.6], [0.4, 0.1], [0.42, -0.6]].reverse() as Array<[number, number]>, x, z, 18);
const CH9 = [7.9, 10.6, 13.3, 16.0];
export const Sch9 = house({
  ...look9, key: 'rs9', house: 'context-456',
  sides: [
    { edges: [13, 14, 15, 16, 17, 18], L: 25.3, x: [1.25, 4.2, ...CH9, 20.5, 22.4], fore: [[6.16, 17.5, -0.42]], rows: bare9([0, 1, 6, 7]), holes: [tall(1.2), tall(4.2), { ...DOOR9, x: CH9[0] }, ...CH9.slice(1).map((x) => tall(x)), { x: 21.45, w: 2.2, lo: 0.72, hi: 4.25, as: 'shop', kind: 'generic', m: DARK, ring: 0 }],
      draw: (q, L) => { wing9(q, L, CH9, { d: -0.42, door: 0, pairs: [21.45], from: 6.16, to: 17.5, at: (x) => (x > 6.16 && x < 17.5 ? -0.42 : 0) }); half9(q, 0, 1, 0, 1.25, 4.2, [2.72, 5.62]); piers9(q, [0.0, 2.7, 5.6], 0, 0.8); grand9(q, 21.45); for (const [x, s] of [[17.5, 1], [L, -1]] as const) quoin(q, MILK9b, x, 6.1, 22.5, s, { w: 0.5, h: 0.5, d: 0.05 }); q.box('#a8252f', 5.3, 5.8, 1.7, 4.3, 0.1, 0.2, true); [...'SINE·SINE'].forEach((t, k) => letters(q, '#e9e2da', t, 5.55, 4.12 - k * 0.27, 0.19, 0.205, 0.3, 0.01, false)); } },
    { edges: [0, 1, 2, 3, 4, 5, 6, 7, 8], L: 24.05, x: [2.45, 4.35, 9.05, 11.65, 14.25, 16.85, 20.0, 23.2], fore: [[0, 6.82, 0.2], [18.17, 24.05, 0.6, 1.5]], rows: bare9([0, 1, 6, 7]), names: [[17.1, 'ANKER', 'food']], bays: [shop9(9.4, 2.6), shop9(12.6, 2.4), shop9(16.2, 3.0, 'food', [1])], holes: [{ x: 3.4, w: 2.8, lo: 0.4, hi: 4.1, as: 'shop', kind: 'generic', m: DARK, ring: 0.18 }, { x: 19.8, w: 1.9, lo: 0.4, hi: 3.9, as: 'shop', kind: 'generic', m: DARK, ring: 0.16 }],
      draw: (q, L) => {
        side9(q, L, [9.05, 11.65, 14.25, 16.85], [3.4], (x) => (x < 6.8 ? 0.2 : 0)); portal9(q, L, -1, 0.6); bows9(q, L, 0.6); const e = new PartOf(q, 0.6), S = MILK9b, G: Mat = 'sash#4a4f50';
        // the arched door of both houses, 3 m wide
        e.q.on([L - 1.5, 0], [L + 1.5, 0], (p) => { p.wall(MILK9, 0, 3, -1, 5.75, [{ x: 1.5, w: 2.98, lo: -1, hi: 4.55, arch: true }], 0, 0.34); p.pane({ x: 1.5, w: 3.0, lo: 3.05, hi: 4.55, arch: true }, -0.35, G, 3, 0, 0.08, '#3b4448'); for (const s of [-1, 1]) { p.box(G, 1.5 + s * 0.74 - 0.72, 1.5 + s * 0.74 + 0.72, -0.6, 3.0, -0.5, -0.36, true); field(p, G, Math.min(1.5 + s * 0.14, 1.5 + s * 1.34), Math.max(1.5 + s * 0.14, 1.5 + s * 1.34), 0.3, 1.3, -0.3); field(p, G, Math.min(1.5 + s * 0.14, 1.5 + s * 1.34), Math.max(1.5 + s * 0.14, 1.5 + s * 1.34), 1.45, 2.85, -0.3); } archway(p, S, 1.5, 3.0, 4.55, { rim: 0.3, d: 0.14, key: 0.2 }); q.detail(0.06, () => { for (let k = 0; k < 13; k++) { const a = (k / 12) * Math.PI; p.box(S, 1.5 + Math.cos(a) * 1.63 - 0.05, 1.5 + Math.cos(a) * 1.63 + 0.05, 3.05 + Math.sin(a) * 1.63 - 0.05, 3.05 + Math.sin(a) * 1.63 + 0.05, 0.1, 0.19); } }); for (const s of [-1, 1]) q.detail(0.08, () => { for (let k = 0; k < 14; k++) p.box(S, 1.5 + s * 1.63 - 0.05, 1.5 + s * 1.63 + 0.05, 0.2 + k * 0.2, 0.3 + k * 0.2, 0, 0.08); }); }); e.done();
        quoin(q, MILK9b, 6.82, 6.1, 22.5, -1, { w: 0.5, h: 0.5, d: 0.26 });
      } },
  ],
});
export const Sch11 = house({
  ...look9, key: 'rs11', house: 'context-405', reveal: 0.2,
  sides: [
    { edges: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], L: 22.3, x: [0.85, 4.04, 7.2, 9.8, 12.4, 15.0, 18.45, 20.35], fore: [[0, 5.72, 0.6, -1.5], [16.33, 22.3, 0.3]], rows: bare9([0, 1, 6, 7]), bays: [shop9(7.6, 2.6, 'bank'), shop9(11.2, 2.8, 'bar'), shop9(14.6, 2.4, 'bar')], holes: [{ x: 4.3, w: 1.9, lo: 0.4, hi: 3.9, as: 'shop', kind: 'generic', m: DARK, ring: 0.16 }, { x: 19.4, w: 2.6, lo: -1, hi: 3.7, as: 'glazed', kind: 'hotel', m: DARK, ring: 0.18 }],
      draw: (q, L) => { side9(q, L, [7.2, 9.8, 12.4, 15.0], [19.4], (x) => (x > 16.3 ? 0.3 : 0)); portal9(q, 0, 1, 0.6); letters(q, '#4a4c4e', 'HOTEL AM SCHUBERTRING', 19.35, 5.2, 0.3, 0.33, 4.8, 0.05, false); letters(q, '#4a4c4e', 'Schubert Bar', 12.6, 5.2, 0.36, 0.03, 3.4, 0.05); q.box('cloth#6d6a66', 17.7, 21.1, 3.5, 4.1, 0.3, 2.0, true); quoin(q, MILK9b, 16.33, 6.1, 22.5, 1, { w: 0.5, h: 0.5, d: 0.36 }); } },
    { edges: [10, 11], L: 1.95, x: [], draw: (q, L) => { const S = MILK9b; for (let k = 0; k < 32; k++) q.box(S, 0.03, L - 0.03, 6.15 + k * 0.51, 6.15 + k * 0.51 + 0.46, 0, 0.06, true); 'HOTEL'.split('').forEach((t, i) => letters(q, '#8d9090', t, L / 2, 14.6 - i * 1.3, 0.85, 0.25, 0.9, 0.12, false)); eaves(q, L, 24.62, 0.7, 0.66, -0.8, 'metal#7c817d'); } },
    { edges: [12, 13, 14, 15], L: 24.4, x: [2.95, 4.85, ...even(8.9, 23.0, 6)], fore: [[0, 7.5, 0.0]], rows: bare9([0, 1]), names: [], bays: [shop9(3.9, 2.8, 'hotel'), shop9(9.4, 2.4, 'hotel'), shop9(12.6, 2.4, 'hotel')], holes: [{ x: 16.3, w: 1.9, lo: -1, hi: 4.3, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.24, deep: 0.4 }, ...[19.8, 22.6].map((x) => ({ x, w: 1.4, lo: 0.8, hi: 4.0, as: 'sash' as const, m: SASH9, ring: 0.14 }))], draw: (q, L) => { side9(q, L, even(8.9, 23.0, 6), [3.9], () => 0); letters(q, '#4a4c4e', 'AM SCHUBERTRING', 3.9, 5.2, 0.3, 0.03, 4.4, 0.05, false); terrace(q, MILK9b, 14.9, 17.7, 6.0, 0.95, [15.2, 17.4], { drop: 0.9, w: 0.36, h: 0.85 }); quoin(q, MILK9b, 0, 6.1, 22.5, 1, { w: 0.5, h: 0.5, d: 0.05 }); quoin(q, MILK9b, 7.5, 6.1, 22.5, -1, { w: 0.5, h: 0.5, d: 0.05 }); } },
  ],
});
/** the back half: Kantgasse 8 with Pestalozzigasse 3 and Kantgasse 6 with Christinengasse 4, one front with its door on the border */
const look6 = { ...look9, photos: ['commons:Wien 01 Kantgasse a.jpg', 'commons:Wien 01 Christinengasse a.jpg', 'commons:Christinengasse 02.JPG'] };
const pav9 = (edges: number[], L: number, c: number, o: { d?: number; ends?: [boolean, boolean]; kind?: Hole['kind']; guard?: number } = {}): Side => ({ edges, L, x: [c - 0.95, c + 0.95], rows: bare9([0, 1]), holes: [{ x: c, w: 2.2, lo: 0.72, hi: 4.25, as: 'shop', kind: o.kind ?? 'generic', m: DARK, ring: 0 }], draw: (q, l) => { side9(q, l, [], [c], () => 0); grand9(q, c); if (o.guard !== undefined) guard9(q, o.guard, 0.22); } });
const step9 = (edge: number, L: number): Side => ({ edges: [edge], L, x: [], draw: (q, l) => eaves(q, l, 24.62, 0.7, 0.66, -0.8, 'metal#7c817d') });
/** door of both houses on their border, drawn by the left one */
const gate9 = (q: Part, x: number, w: number, hi: number, d: number): void => { const S = MILK9b, G: Mat = 'sash#3f342b', e = new PartOf(q, d); e.q.on([x - w / 2, 0], [x + w / 2, 0], (p, l) => { const c = l / 2, r = 0.72; p.wall(MILK9, 0, l, -1, 5.75, [{ x: c, w: 2 * r, lo: -1, hi, arch: true }], 0, 0.13); p.pane({ x: c, w: 2 * r, lo: hi - r, hi, arch: true }, -0.115, G, 3, 0, 0.07, '#3b4448'); for (const s of [-1, 1]) { p.box(G, c + s * r * 0.5 - r * 0.49, c + s * r * 0.5 + r * 0.49, -0.6, hi - r, -0.15, -0.1, true); field(p, G, Math.min(c + s * 0.1, c + s * (r - 0.1)), Math.max(c + s * 0.1, c + s * (r - 0.1)), 0.25, 1.1, -0.07); field(p, G, Math.min(c + s * 0.1, c + s * (r - 0.1)), Math.max(c + s * 0.1, c + s * (r - 0.1)), 1.3, hi - r - 0.2, -0.07); } archway(p, S, c, 2 * r, hi, { rim: 0.2, d: 0.12, key: 0.3 }); p.box(MILK9, 0, 0.05, -1, 5.75, -0.4, 0); p.box(MILK9, l - 0.05, l, -1, 5.75, -0.4, 0); for (const s of [-1, 1]) scrolls(p, TERRA, c + (s < 0 ? -0.95 : 0.5), c + (s < 0 ? -0.5 : 0.95), 4.35, 0.3); }); e.done(); };
const mid9 = (L: number, left: boolean): Pick<Side, 'L' | 'x' | 'fore' | 'rows' | 'holes' | 'draw'> => { const c = left ? L : 0, s = left ? -1 : 1, X = (u: number): number => c + s * u; return { L, x: [X(1.25), X(4.2)].sort((a, b) => a - b), fore: [[0, L, 0.16, left ? 1.0 : -1.0]], rows: bare9([0, 1]), holes: [tall(X(4.05), 1.5)], draw: (q, l) => {
  const k = left ? l : 0; side9(q, l, [], [], () => 0.16); half9(q, k, s, 0.16, 1.25, 4.2, [2.72, 5.36]); piers9(q, [k + s * 2.55, k + s * 5.3], 0.16, 0.7); const e = new PartOf(q, 0.16), p = e.q; bracket(p, MILK9b, k + s * 1.75, 4.6, 5.7, 0, 0.7, 0.34); bracket(p, MILK9b, k + s * 5.3, 4.6, 5.6, 0, 0.34, 0.4); p.box(MILK9b, Math.min(k, k + s * 2.2), Math.max(k, k + s * 2.2), 5.7, 6.05, 0, 0.85, true); e.done();
  if (left) { gate9(q, l, 2.0, 4.1, 0.36); bows9(q, l, 0.16); } } }; };
const K6 = even(1.35, 9.8, 4), K8 = even(1.35, 9.15, 4), P3 = even(1.45, 15.2, 6), C4 = [9.1, 11.5, 13.9, 16.3];
export const Ka8 = house({
  ...look6, key: 'ka8', house: 'context-416',
  sides: [
    { edges: [3], L: 16.63, x: P3, holes: P3.map((x, i) => (i === 5 ? { ...DOOR9, x } : tall(x))), draw: (q, L) => wing9(q, L, P3, { door: 5 }) }, step9(4, 1.44), pav9([5], 6.76, 3.3, { kind: 'bank' }), pav9([6], 6.0, 3.6, { kind: 'bank', guard: -0.1 }), step9(7, 1.9), step9(8, 0.25),
    { edges: [9], L: 10.5, x: K8, holes: K8.map((x) => tall(x)), draw: (q, L) => wing9(q, L, K8) }, step9(10, 0.32), { edges: [11, 12], ...mid9(5.72, true) },
  ],
});
export const Ka6 = house({
  ...look6, key: 'ka6', house: 'context-400',
  sides: [
    { edges: [4, 5], ...mid9(5.76, false) }, step9(6, 0.28),
    { edges: [7], L: 18.31, x: [...K6, 13.85, 15.75], fore: [[11.2, 18.31, 0.2]], rows: bare9([4, 5]), holes: [...K6.map((x) => tall(x)), { x: 14.8, w: 2.2, lo: 0.72, hi: 4.25, as: 'shop', kind: 'bank', m: DARK, ring: 0 }], draw: (q, L) => { wing9(q, L, K6, { pairs: [14.8], to: 11.2, at: (x) => (x > 11.2 ? 0.2 : 0) }); grand9(q, 14.8, 0.2); guard9(q, L + 0.12, 0.35); } },
    { edges: [8, 9, 10, 11], L: 24.62, x: [2.85, 4.75, ...C4, 19.02, 22.92], fore: [[7.8, 17.5, -0.3]], rows: bare9([0, 1, 6, 7]), holes: [{ x: 3.8, w: 2.2, lo: 0.72, hi: 4.25, as: 'shop', kind: 'bank', m: DARK, ring: 0 }, ...C4.slice(0, 3).map((x) => tall(x, 1.5)), { ...DOOR9, x: C4[3] }, { ...tall(19.02), kind: 'beauty' }, { ...tall(22.92), kind: 'beauty' }], draw: (q, L) => {
      wing9(q, L, C4, { d: -0.3, door: 3, pairs: [3.8], from: 7.8, to: 17.5, at: (x) => (x > 7.8 && x < 17.5 ? -0.3 : 0) }); grand9(q, 3.8); half9(q, L, -1, 0, 1.7, 5.6, [3.55, 7.3]); piers9(q, [L - 7.3, L - 3.65, L - 0.2], 0, 0.8);
      // round red sign of the hairdresser over the pavement
      const x = L - 3.65; q.limb('iron#26282b', [x, 4.9, 0], [x, 4.9, 1.1], 0.02, 0.02, 5); for (const t of [-1, 1]) q.on(t < 0 ? [x - 0.04, 0.25] : [x + 0.04, 1.05], t < 0 ? [x - 0.04, 1.05] : [x + 0.04, 0.25], (p, l) => { p.arc('#a8252f', l / 2, 4.4, 0, 0.42, -0.04, 0, 0, Math.PI * 2, 18); letters(p, '#e9e2da', 'SINE SINE', l / 2, 4.4, 0.13, 0.004, 0.62, 0.004, false); });
    } },
  ],
});

import { statue } from '../../heroes/eastKit';
import { Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette, wreath } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { curl } from './boersegasseF';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { archFrame, at, consoles, courses, depth, field, house, passageDoor, run, type Band, type Side, type Storey } from './rathausKit';
import { pier, type Dress } from './textilKit';

/** Doblhoffgasse 6 (Bartensteingasse 7), offices of the city: giant pilasters, a porch with two statues on each street; after photographs laid flat against the outline. */
const S = 'doblhoff';
const M = { wall: '#cdcac5', trim: '#d1cec9', shade: '#96918b', foot: '#bbb7b1', sash: 'sash#cfcdc7', figure: '#d5d3ce', concrete: '#918e88', iron: 'iron#2a2b2c' } as const;
const OUT = 0.2, LS = 26.28, LE = 33.39, MS = 12.53, ME = 20.35;
const d2: Dress = { h: 0.54, lo: 6.46, hi: 8.68, f: [0.1, 0.03] }, d3: Dress = { h: 0.55, lo: 10.65, hi: 13.12, f: [0.13, 0.04] }, d4: Dress = { h: 0.53, lo: 15.04, hi: 17.36, f: [0.1, 0.04] }, d5: Dress = { h: 0.46, lo: 19.62, hi: 21.86, f: [0.15, 0.06] };
const low: Band = { h: 0.365, d: 0.05, gap: 0.045, m: M.wall, dark: M.shade, len: 1.3, y: [1.5, 5.9] }, up: Band = { h: 0.29, d: 0.045, gap: 0.04, m: M.wall, dark: M.shade, len: 1.0, y: [6.44, 9.2], free: 0.1 };
const storeys: Storey[] = [
  { y: [5.9, 9.3], w: 1.08, lo: 6.46, hi: 8.68, dress: d2, band: up }, { y: [9.3, 14.2], w: 1.1, lo: 10.65, hi: 13.12, dress: d3 }, { y: [14.2, 19.0], w: 1.06, lo: 15.04, hi: 17.36, dress: d4 }, { y: [19.0, 24.3], w: 0.92, lo: 19.62, hi: 21.86, dress: d5 },
];
const members: FrontMember[] = [
  { is: 'belt', y: [9.22, 9.42], d: 0.12, teeth: true }, { is: 'belt', y: [9.42, 9.88], d: 0.42 }, { is: 'belt', y: [17.9, 18.06], d: 0.17 }, { is: 'belt', y: [18.58, 18.82], d: 0.2, teeth: true }, { is: 'belt', y: [18.82, 19.3], d: 0.46 }, { is: 'belt', y: [22.46, 22.62], d: 0.08 }, { is: 'cornice', y: [23.74, 24.3], d: 0.98, under: 'none' },
];
/** wedges round an arch with a small figure on the keystone */
const crown = (q: Part, x: number, z: number, r: number, hi: number, stones: boolean): void => stamp(q, `dob crown ${r}${hi}${stones}`, x, 0, z, (t) => {
  const y = hi - r; t.arc(M.trim, 0, y, r, r + 0.16, 0, stones ? 0.05 : 0.09, 0, Math.PI, 18); for (const s of [-1, 1]) t.box(M.trim, s * (r + 0.08) - 0.08, s * (r + 0.08) + 0.08, 2.12, y, 0, stones ? 0.05 : 0.09);
  if (stones) for (let i = 0; i < 9; i++) { const a = (Math.PI * (i + 0.05)) / 9, b = (Math.PI * (i + 0.95)) / 9, R = r + (i % 2 ? 0.62 : 0.54), p = (g: number, k: number): [number, number] => [Math.cos(g) * k, y + Math.sin(g) * k]; t.prism(M.trim, [p(a, r + 0.17), p(a, R), p(b, R), p(b, r + 0.17)], 0, 0.08); }
  t.prism(M.trim, [[-0.11, hi - 0.02], [0.11, hi - 0.02], [0.16, hi + 0.26], [-0.16, hi + 0.26]], 0, 0.2);
  t.detail(0.06, () => { t.limb(M.figure, [0, hi + 0.2, 0.12], [0, hi + 0.5, 0.16], 0.13, 0.1, 6); t.ball(M.figure, [0, hi + 0.62, 0.17], [0.08, 0.1, 0.09], 6); for (const s of [-1, 1]) { t.limb(M.figure, [s * 0.08, hi + 0.46, 0.16], [s * 0.2, hi + 0.3, 0.18], 0.045, 0.035, 4); t.limb(M.figure, [s * 0.05, hi + 0.22, 0.16], [s * 0.16, hi + 0.06, 0.18], 0.06, 0.045, 4); } });
});
/** shield in scrollwork, as high as the windows under the eaves */
const shield = (q: Part, x: number, z: number, w: number): void => stamp(q, `dob shield ${w}`, x, 0, z, (t) => {
  const k = w / 0.86; t.box(M.trim, -0.3 * k, 0.3 * k, 20.0, 22.0, 0, 0.035); t.detail(0.09, () => {
    t.ball(M.trim, [0, 21.55, 0.02], [0.22 * k, 0.32, 0.13], 9); t.arc(M.trim, 0, 21.55, 0.24, 0.38, 0, 0.12, 0, Math.PI * 2, 14); mask(t, M.trim, 0, 22.12, 0.06, 0.3); t.limb(M.trim, [0, 21.2, 0.05], [0, 20.5, 0.06], 0.2 * k, 0.13, 7); t.ball(M.trim, [0, 20.34, 0.03], [0.24 * k, 0.17, 0.08], 8); t.box(M.trim, -0.26 * k, 0.26 * k, 19.98, 20.1, 0, 0.09); t.prism(M.trim, [[-0.2 * k, 19.98], [0, 19.72], [0.2 * k, 19.98]], 0, 0.06);
    for (const s of [-1, 1] as const) { curl(t, s * 0.3 * k, 21.98, 0.02, 0.18, s, 0.13, 1.3, M.trim); curl(t, s * 0.3 * k, 21.06, 0.02, 0.18, (-s) as 1 | -1, 0.13, 1.3, M.trim); curl(t, s * 0.27 * k, 20.32, 0.02, 0.16, s, 0.12, 1.3, M.trim); leaf(t, M.trim, [s * 0.1, 20.66], [s * 0.38 * k, 21.0], 0.28, 0.02, 0.11, s * 0.08, true); leaf(t, M.trim, [s * 0.34 * k, 21.2], [s * 0.42 * k, 21.86], 0.24, 0.02, 0.1, 0, true); leaf(t, M.trim, [s * 0.16, 20.16], [s * 0.42 * k, 20.02], 0.24, 0.02, 0.1, 0, true); }
  });
});
/** what both fronts carry over the ground floor */
const upper = (q: Part, side: Side, xs: number[], pil: Array<[number, number]>, shields: Array<[number, number]>, path: Array<[number, number]>): void => {
  const z = (x: number): number => depth(side, Math.max(0.001, Math.min(side.L - 0.001, x)));
  for (const [x, w] of pil) at(q, z(x), (t) => { t.box(M.trim, x - w / 2 - 0.1, x + w / 2 + 0.1, 9.86, 10.56, 0, 0.24); t.box(M.trim, x - w / 2 - 0.13, x + w / 2 + 0.13, 10.5, 10.6, 0, 0.27); pier(t, M.trim, x, w, 10.6, 17.88, 0.13, 'plain', { foot: 0.3 }); });
  for (const [x, w] of pil) stamp(q, `dob volute ${w}`, x, 0, z(x), (t) => { for (const s of [-1, 1] as const) { t.arc(M.trim, s * (w / 2 + 0.02), 17.56, 0.045, 0.17, 0.02, 0.24, 0, Math.PI * 2, 14); t.arc(M.shade, s * (w / 2 + 0.02), 17.56, 0.06, 0.1, 0.2, 0.225, 0, Math.PI * 2, 12); t.ball(M.trim, [s * (w / 2 + 0.02), 17.56, 0.22], [0.05, 0.05, 0.04], 6); } t.box(M.trim, -w / 2, w / 2, 17.58, 17.74, 0, 0.21); t.detail(0.06, () => { for (let k = -1; k <= 1; k++) t.ball(M.trim, [k * w * 0.2, 17.55, 0.18], [0.06, 0.09, 0.05], 6); }); });
  for (const x of xs) stamp(q, 'dob ledge', x, 0, z(x), (t) => { t.box(M.trim, -0.78, 0.78, 13.26, 13.38, 0, 0.09); t.run([[-0.94, 0], [0.94, 0]], [[0, 13.8], [0.05, 13.82], [0.08, 13.96], [0.2, 14.06], [0.22, 14.16], [0, 14.22]], M.trim); t.box(M.trim, -0.72, 0.72, 14.88, 15.0, 0, 0.13); t.box(M.trim, -0.76, 0.76, 10.5, 10.62, 0, 0.12); });
  for (const [x, w] of shields) shield(q, x, z(x), w);
  const [e0, e1] = side.turn ?? [0, 0], n = Math.round((side.L + e0 + e1) / 0.9); consoles(q, M.trim, Array.from({ length: n }, (_, i) => -e0 + ((i + 0.5) * (side.L + e0 + e1)) / n), { y: [22.96, 23.72], d: 0.82, w: 0.28, z });
  // ledge over the ground floor, which steps out over the porch
  q.run(path, [[0, 5.9], [0.05, 5.92], [0.07, 6.06], [0.2, 6.1], [0.26, 6.18], [0.38, 6.26], [0.4, 6.38], [0, 6.44]], M.trim);
  for (let i = 0; i + 1 < path.length; i++) q.on(path[i], path[i + 1], (t, l) => { if (l > 0.5) t.dentils(M.trim, 0.02, l - 0.02, 5.98, 6.1, 0.04, 0.14, 0.12); });
};
const arched = (x: number, w = 1.12): Hole => ({ x, w, lo: 2.12, hi: 4.66, arch: true, as: 'sash', m: M.sash, cols: 2, rows: 1, ring: 0 });
const G = { top: 5.9, wall: M.wall, trim: M.trim, course: 0, foot: [1.42, 0.09, M.foot] as [number, number, string] };
/** porch: two planes, four broad pilasters, garlands over the windows, a statue on each side of the middle window above */
const porch = (q: Part, c: number, half: [number, number], d: [number, number], door: boolean): void => {
  const [hi, r] = [4.98, 0.94];
  for (const s of [-1, 1]) { at(q, d[0], (t) => { pier(t, M.trim, c + s * (half[0] - 0.31), 0.58, 1.3, 5.24, 0.09); t.box(M.trim, c + s * (half[0] - 0.31) - 0.36, c + s * (half[0] - 0.31) + 0.36, -1.6, 1.3, 0, 0.16); t.box(M.trim, Math.min(c + s * half[0], c + s * half[1]), Math.max(c + s * half[0], c + s * half[1]), 5.24, 5.44, 0, 0.11); }); at(q, d[1], (t) => { pier(t, M.trim, c + s * (half[1] - 0.31), 0.58, 1.3, 5.24, 0.09); t.box(M.trim, c + s * (half[1] - 0.31) - 0.36, c + s * (half[1] - 0.31) + 0.36, -1.6, 1.3, 0, 0.16); }); crown(q, c + s * 2.77, d[0], 0.56, 4.66, false); q.detail(0.08, () => { for (const e of [-1, 1]) { wreath(q, M.trim, c + s * 2.77 + e * 0.6, 4.94, d[0] + 0.03, 0.17); leaf(q, M.trim, [c + s * 2.77 + e * 0.16, 4.98], [c + s * 2.77 + e * 0.5, 4.96], 0.14, d[0], 0.05, 0.05, true); } }); }
  at(q, d[1], (t) => {
    t.box(M.trim, c - half[1] + 0.02, c + half[1] - 0.02, 5.24, 5.44, 0, 0.11); archFrame(t, M.trim, c, r, 1.3, hi, { w: 0.28, d: 0.1 }); t.prism(M.trim, [[c - 0.12, hi - 0.02], [c + 0.12, hi - 0.02], [c + 0.18, hi + 0.3], [c - 0.18, hi + 0.3]], 0, 0.24); t.detail(0.07, () => { mask(t, M.trim, c, hi + 0.14, 0.22, 0.3); for (const s of [-1, 1]) { wreath(t, M.trim, c + s * 0.98, 4.9, 0.02, 0.19); leaf(t, M.trim, [c + s * 0.24, 5.12], [c + s * 0.8, 5.0], 0.16, 0.01, 0.05, s * 0.05, true); } });
    if (door) { passageDoor(t, { x: c, w: r * 2, hi, z: 0, back: -0.42, wall: M.trim, wood: 'sash#3a251d', lo: 0.2 }); bluePlate(t, c + 1.58, 3.66, 0.1, 'Doblhoffgasse', '6', 0.36); t.box('#26282a', c - 0.9, c - 0.06, 1.9, 2.86, -0.36, -0.34); }
  });
  for (const s of [-1, 1]) { const x = c + s * 1.4; at(q, 0, (t) => { t.box(M.trim, x - 0.27, x + 0.27, 6.4, 6.5, 0.14, 0.7, true); t.box(M.trim, x - 0.23, x + 0.23, 6.5, 7.0, 0.18, 0.66, true); }); statue(q, M.figure, x, 7.0, 0.42, 1.62, s > 0 ? 2 : 1); }
};
const XS = run(MS - 10.4, MS + 10.4, 9), XE = run(ME - 11.8, ME + 11.8, 9), PAIR = 3.55, mids = (xs: number[]): number[] => xs.slice(1).map((x, i) => (x + xs[i]) / 2);
const pathOf = (c: number, h: [number, number], d: [number, number], a: Array<[number, number]>, b: Array<[number, number]>): Array<[number, number]> => [...a, [c - h[0], 0], [c - h[0], d[0]], [c - h[1], d[0]], [c - h[1], d[1]], [c + h[1], d[1]], [c + h[1], d[0]], [c + h[0], d[0]], [c + h[0], 0], ...b];
const HS: [number, number] = [4.1, 1.8], HE: [number, number] = [4.28, 1.92], DS: [number, number] = [0.26, 0.49], DE: [number, number] = [0.19, 0.45];
const blocks = (c: number, h: [number, number], d: [number, number], door: boolean) => [
  { ...G, a: c - h[0], b: c - h[1], z: d[0], holes: [arched(c - 2.77)] }, { ...G, a: c - h[1], b: c + h[1], z: d[1], holes: [door ? { x: c, w: 1.88, lo: -1.6, hi: 4.98, arch: true, as: 'none' as const, open: true, ring: 0 } : { ...arched(c, 1.88), hi: 4.98 }] }, { ...G, a: c + h[1], b: c + h[0], z: d[0], holes: [arched(c + 2.77)] },
];
const south: Side = {
  edges: [3, 4, 5, 6, 7, 8, 9, 10, 11], L: LS, xs: XS, turn: [0, OUT],
  base: [{ ...G, a: 0, b: MS - HS[0], holes: XS.slice(0, 3).filter((x) => x < MS - HS[0] - 0.6).map((x) => arched(x)) }, ...blocks(MS, HS, DS, true), { ...G, a: MS + HS[0], b: LS, holes: XS.slice(6).map((x) => arched(x)) }],
  more: (q) => {
    porch(q, MS, HS, DS, true); const sides = XS.filter((x) => Math.abs(x - MS) > HS[0] + 0.5); for (const x of sides) crown(q, x, 0, 0.56, 4.66, true);
    for (const [a, b] of [[0, MS - HS[0]], [MS + HS[0], LS + OUT]]) courses(q, low, a, b, 1.5, 5.9, 0, sides.filter((x) => x > a && x < b).map((x) => ({ x, w: 2.2, lo: 2.1, hi: 5.2, arch: true })));
    upper(q, south, XS, [[0.75, 0.62], ...mids(XS).map((x): [number, number] => [x, 0.62]), [24.35, 0.62], [LS - 0.32, 0.86]], [[0.75, 0.86], ...mids(XS).map((x): [number, number] => [x, 0.86]), [24.35, 0.86]], pathOf(MS, HS, DS, [[0, 0]], [[LS + OUT, 0], [LS + OUT, -0.4]]));
    bluePlate(q, LS - 0.75, 3.05, 0.07, 'Doblhoffgasse', '', 0.9); for (const x of [XS[7] - 0.1, XS[8]]) q.box('#2c2d2e', x - 0.42, x + 0.42, 0.35, 0.8, 0.08, 0.1);
    // landing before the door with a ramp down to the corner, concrete parapet and rail
    const [a, b, e, f] = [3.2, MS + 1.9, MS + 6.6, 2.1], c = M.concrete; q.box(c, a, b, -1.7, 0.2, 0, f, true); q.prism(c, [[b, -1.7], [e, -1.7], [e, -0.3], [b, 0.2]], 0, f); q.box(c, a, e - 1.6, -1.7, 0.98, f - 0.16, f, true); q.box(c, a, a + 0.16, -1.7, 0.98, 0.5, f, true); for (const y of [1.18]) q.box(M.iron, a, e - 1.6, y, y + 0.045, f - 0.1, f - 0.055, true); for (let x = a + 0.1; x < e - 1.6; x += 1.9) q.box(M.iron, x, x + 0.04, 0.96, 1.2, f - 0.1, f - 0.06);
  },
};
const PV = 7.1;
const pairs = { win: { parts: 2, w: 1.62, post: 0.36 }, dress: null };
const east: Side = {
  edges: [12, 13, 14, 15, 16, 17, 18, 19, 20], L: LE, xs: [PAIR, ...XE], out: [[0, PV, OUT]],
  rows: { 1: { own: { 0: pairs } }, 2: { own: { 0: pairs } }, 3: { own: { 0: pairs } }, 4: { own: { 0: { win: { parts: 2, w: 1.46, post: 0.4 }, dress: null } } } },
  base: [{ ...G, a: 0, b: PV, z: OUT, holes: [arched(PAIR)] }, { ...G, a: PV, b: ME - HE[0], holes: XE.slice(0, 3).map((x) => arched(x)) }, ...blocks(ME, HE, DE, false), { ...G, a: ME + HE[0], b: LE, holes: XE.slice(6).map((x) => arched(x)) }],
  more: (q) => {
    porch(q, ME, HE, DE, false); const sides = [PAIR, ...XE].filter((x) => Math.abs(x - ME) > HE[0] + 0.5); for (const x of sides) crown(q, x, depth(east, x), 0.56, 4.66, true);
    for (const [a, b, z] of [[0, PV, OUT], [PV, ME - HE[0], 0], [ME + HE[0], LE, 0]]) courses(q, low, a, b, 1.5, 5.9, z, sides.filter((x) => x > a && x < b).map((x) => ({ x, w: 2.2, lo: 2.1, hi: 5.2, arch: true })));
    const m = mids(XE); upper(q, east, XE, [[0.36, 0.72], [1.95, 0.62], [5.15, 0.62], [6.72, 0.62], [PV + 0.4, 0.5], ...m.map((x): [number, number] => [x, 0.62])], [[1.5, 1.5], [5.5, 1.5], ...m.map((x): [number, number] => [x, 0.86])], [[0, OUT], [PV, OUT], ...pathOf(ME, HE, DE, [[PV, 0]], [[LE, 0]])]);
    at(q, OUT, (t) => { for (const [lo, hi, w] of [[6.46, 8.68, 0.81], [10.65, 13.12, 0.81], [15.04, 17.36, 0.81], [19.62, 21.86, 0.73]]) field(t, M.trim, PAIR - w - 0.13, PAIR + w + 0.13, lo - 0.08, hi + 0.13, 0, 0.12, 0.05); t.run([[PAIR - 1.2, 0], [PAIR + 1.2, 0]], [[0, 13.8], [0.05, 13.82], [0.08, 13.96], [0.2, 14.06], [0.22, 14.16], [0, 14.22]], M.trim); t.box(M.trim, PAIR - 1.0, PAIR + 1.0, 14.86, 15.0, 0, 0.13); t.detail(0.07, () => rosette(t, M.trim, PAIR, 13.56, 0.02, 0.11)); });
    // rough fields of the pavilion between its pilasters
    for (const [a, b] of [[0.8, 1.6], [5.5, 6.36]]) courses(q, { h: 0.3, d: 0.02, gap: 0.03, m: M.wall, dark: M.shade, len: 9 }, a, b, 10.7, 17.2, OUT, []);
    bluePlate(q, 0.95, 3.05, OUT + 0.07, 'Bartensteingasse', '', 0.9);
  },
};
export const d6 = house(S, 'N6', { id: 'context-1189', photos: ['commons:Doblhoffgasse 03.JPG', 'commons:Doblhoffgasse 04.JPG', 'commons:Doblhoffgasse 05.JPG'], top: 24.3, wall: M.wall, trim: M.trim, sash: M.sash, foot: M.foot, sides: [south, east], members, storeys });

import { Part } from '../../heroes/iconicKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { curl } from './boersegasseF';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { archFrame, at, consoles, depth, field, house, passageDoor, run, type Band, type Side, type Storey } from './rathausKit';
import { carve, pil } from './ringKit';
import { column, deck, leafCap, parapet, stoneBalcony, type Dress } from './textilKit';

/** Universitätsstraße 11, corner of Landesgerichtsstraße: rose grey house with tall fluted pilasters, a porch on columns at both ends of its front, gables, garlands under the eaves and a steep roof of slate with dormers. */
export const S = 'universit';
const M = { wall: '#cbc4bb', trim: '#d2ccc3', low: '#c6bfb5', shade: '#aca49a', foot: '#a39c92', sash: 'sash#dedcd3', wood: 'sash#2a2624', slate: 'slate#4d5156', pink: '#a33a58' };
const LU = 26.69, LR = 36.59, XU = run(2.45, 24.64, 8), XR = [1.95, 4.6, 7.25, ...run(10.5, 26.1, 6), 29.35, 32.0, 34.65], OUT = 0.22, A: [number, number] = [0, 8.9], Z: [number, number] = [LR - 8.9, LR];
const D2: Dress = { h: 0.52, lo: 6.42, hi: 8.62, f: [0.13, 0.06] };
const D3: Dress = { h: 0.53, lo: 10.92, hi: 13.2, f: [0.16, 0.08], con: 0.5, fz: 0.3, top: 14.02, out: 0.42, rise: 0.62, eave: 1.24, stand: 0.92, field: M.shade }, ROUND: Dress = { ...D3, round: true, rise: 0.7 };
const D4: Dress = { h: 0.5, lo: 15.3, hi: 17.32, f: [0.18, 0.07] };

/** hanging ornament of the top storey: basket of flowers over a shield that runs out in a point */
const hanging = (q: Part, x: number, z: number): void => stamp(q, 'universit hanging', x, 0, z, (t) => { const m = M.trim; field(t, m, -0.55, 0.55, 19.36, 21.2, 0, 0.05, 0.03); t.prism(m, [[-0.24, 20.32], [-0.2, 19.96], [0, 19.6], [0.2, 19.96], [0.24, 20.32]], 0, 0.09); t.detail(0.07, () => { for (const [u, v] of [[-0.24, 20.6], [0, 20.8], [0.24, 20.6], [-0.12, 20.46], [0.12, 20.46]]) rosette(t, m, u, v, 0.02, 0.13); for (const s of [-1, 1] as const) { curl(t, s * 0.3, 20.2, 0, 0.11, s, 0.06, 1.2, m); leaf(t, m, [s * 0.05, 20.7], [s * 0.36, 20.96], 0.16, 0, 0.07, 0, true); } }); });
const upper = (q: Part, side: () => Side, L: number, pilasters: number[], end: boolean): void => {
  const s = side(), m = M.trim, z = (x: number): number => depth(s, x), xs = s.xs, mids = xs.slice(0, -1).map((x, i) => (x + xs[i + 1]) / 2);
  for (const x of pilasters) { const w = 0.74; at(q, z(x), (t) => { t.box(m, x - w / 2 - 0.08, x + w / 2 + 0.08, 9.96, 11.42, 0, 0.2); t.box(m, x - w / 2 - 0.13, x + w / 2 + 0.13, 11.42, 11.58, 0, 0.26); }); pil(q, m, x, w, 11.58, 17.98, 0.15, z(x), { flutes: 5, cap: 0.78 }); at(q, z(x), (t) => t.box(m, x - w / 2 - 0.02, x + w / 2 + 0.02, 13.6, 13.86, 0, 0.175)); }
  for (const x of xs) stamp(q, `universit axis ${s.L > 30 ? 'r' : 'u'}`, x, 0, z(x), (t) => {
    // carving over the frames, balusters under the sills of the main storey, narrow piers beside the top windows
    t.box(m, -0.7, 0.7, 8.74, 8.96, 0, 0.1); carve(t, m, 0, 9.12, 0.46, 0.26, 0.04, true); parapet(t, m, -0.62, 0.62, 10.06, 10.78, 0.02, 0.2); t.box(M.shade, -0.62, 0.62, 10.06, 10.78, 0, -0.06 + 0.07); for (const u of [-1, 1]) t.box(m, u * 0.76 - 0.13, u * 0.76 + 0.13, 9.98, 10.86, 0, 0.1); t.run([[-0.94, 0], [0.94, 0]], [[0, 10.76], [0.14, 10.8], [0.18, 10.9], [0, 10.93]], m);
    for (const u of [-1, 1]) { t.box(m, u * 0.7 - 0.12, u * 0.7 + 0.12, 15.3, 17.42, 0, 0.05); t.box(m, u * 0.72 - 0.11, u * 0.72 + 0.11, 19.3, 21.24, 0, 0.07); t.box(m, u * 0.72 - 0.15, u * 0.72 + 0.15, 21.12, 21.3, 0, 0.1); } carve(t, m, 0, 17.68, 0.56, 0.4, 0.05, true); t.run([[-1.05, 0], [1.05, 0]], [[0, 15.02], [0.1, 15.06], [0.13, 15.18], [0, 15.22]], m); t.detail(0.06, () => { for (const u of [-0.9, 0.9]) for (const v of [-0.08, 0.08]) t.box(m, u + v - 0.04, u + v + 0.04, 14.8, 14.98, 0, 0.05); });
  });
  for (const x of mids) { const w = Math.min(1.0, (xs[1] - xs[0]) / 2 - 0.62); void w; if (Math.abs(z(x) - z(x + 0.3)) < 0.01 && Math.abs(z(x) - z(x - 0.3)) < 0.01) { const h = s.L > 30 && (x < 9 || x > 27.6) ? 0.34 : 0.52; at(q, z(x), (t) => { t.box(m, x - h, x + h, 6.42, 8.76, 0, 0.07); field(t, m, x - h + 0.1, x + h - 0.1, 6.56, 8.36, 0.07, 0.045, 0.03); t.box(m, x - h - 0.05, x + h + 0.05, 8.76, 8.92, 0, 0.12); }); if (h > 0.4) hanging(q, x, z(x)); else at(q, z(x), (t) => t.detail(0.07, () => { for (const v of [19.8, 20.5]) { rosette(t, m, x, v + 0.3, 0.02, 0.12); leaf(t, m, [x, v + 0.3], [x, v - 0.16], 0.24, 0.02, 0.06, 0, true); } })); } }
  // garlands and rosettes under the brackets of the eaves
  const n = Math.round(L / 0.84), k = Math.round(L / 0.62); for (let i = 0; i < n; i++) { const x = ((i + 0.5) * L) / n; stamp(q, 'universit garland', x, 0, z(x), (t) => t.detail(0.09, () => { t.arc(m, 0, 22.08, 0.26, 0.38, 0, 0.07, Math.PI * 1.08, Math.PI * 1.92, 6); t.ball(m, [0, 21.76, 0.04], [0.08, 0.07, 0.06], 6); rosette(t, m, 0.42, 22.0, 0.01, 0.1); })); }
  consoles(q, m, Array.from({ length: k }, (_, i) => ((i + 0.5) * L) / k), { y: [22.46, 23.08], d: 0.66, w: 0.2, z, bare: true });
  // roof: slate that leans back, mitred at the corner, a dormer to every axis
  const [e0, e1] = end ? [0, 0.5] : [-0.5, 0], y0 = 23.62, y1 = 27.9, f = (x: number, k2: number): number => x + k2; q.quad(M.slate, [f(0, e0), y0, 0.5], [f(L, e1), y0, 0.5], [f(L, e1 * 0.1), y1, 0.05], [f(0, e0 * 0.1), y1, 0.05]);
  q.detail(0.08, () => { for (let v = y0 + 0.3; v < y1; v += 0.3) { const t = (v - y0) / (y1 - y0), d = 0.5 - 0.45 * t; q.box(M.slate, e0 * (1 - t), L + e1 * (1 - t), v - 0.02, v, d - 0.02, d + 0.025); } }); q.box('metal#4a4e52', e0 * 0.2, L + e1 * 0.2, y1 - 0.08, y1 + 0.1, 0, 0.16, true);
  for (const x of s.L > 30 ? run(2.0, 34.6, 12) : xs) { q.box(M.slate, x - 0.72, x + 0.72, y0, 25.9, 0, 0.6, true); q.pane({ x, w: 1.0, lo: 24.2, hi: 25.6 }, 0.61, M.sash, 2, 2, 0.08); q.box(M.slate, x - 0.8, x + 0.8, 25.86, 26.0, 0, 0.72, true); }
};
const COL = [0.74, 4.1, 22.9, 26.3];
/** porch before the outer axes: two columns on pedestals, entablature, balcony; a second balcony on brackets above it */
const porch = (q: Part, c: number, a: number, b: number): void => {
  const m = M.trim, d = 1.06; for (const x of [a, b]) { q.box(M.low, x - 0.42, x + 0.42, -1, 0.3, 0, d); q.box(m, x - 0.36, x + 0.36, 0.3, 1.12, 0, d - 0.06); q.run([[x - 0.36, 0], [x - 0.36, d - 0.06], [x + 0.36, d - 0.06], [x + 0.36, 0]], [[0, 1.06], [0.06, 1.12], [0.07, 1.2], [-0.2, 1.22]], m); column(q, m, M.shade, x, 0.66, 0.25, 1.2, 4.42); q.box(m, x - 0.32, x + 0.32, -0.2, 4.42, 0, 0.1); leafCap(q, m, x, 4.42, 0.52, 0.12); }
  q.box(m, a - 0.34, b + 0.34, 4.42, 5.0, 0, d - 0.06); q.quad(m, [a - 0.34, 4.42, 0], [b + 0.34, 4.42, 0], [b + 0.34, 4.42, d - 0.06], [a - 0.34, 4.42, d - 0.06], 0.7); q.run([[a - 0.34, 0], [a - 0.34, d - 0.06], [b + 0.34, d - 0.06], [b + 0.34, 0]], [[0, 4.98], [0.1, 5.06], [0.14, 5.2], [0.26, 5.3], [0.3, 5.44], [-0.4, 5.5]], m); deck(q, m, [[a - 0.5, 0], [a - 0.5, d], [b + 0.5, d], [b + 0.5, 0]], 5.48, true);
  for (const [u, v] of [[a, a + 0.62], [a + 0.9, b - 0.9], [b - 0.62, b]] as const) parapet(q, m, u, v, 5.5, 6.34, d - 0.02, 0.24); for (const x of [a, a + 0.76, b - 0.76, b]) q.box(m, x - 0.17, x + 0.17, 5.48, 6.4, d - 0.3, d + 0.02); for (const x of [a - 0.12, b + 0.12]) q.box(m, x - 0.12, x + 0.12, 5.5, 6.34, 0, d - 0.2);
  stoneBalcony(q, m, c - 1.5, c + 1.5, 9.98, 0.78, [c - 1.24, c + 1.24], { posts: [c - 0.96, c + 0.96], h: 0.84, con: 0.6, shade: M.shade });
};
const boards = (q: Part, x: number, s: string, m: string, ink: string, y = 2.98): void => { q.box(m, x - 0.98, x + 0.98, y - 0.22, y + 0.22, -0.16, -0.06); letters(q, ink, s, x, y, 0.24, -0.06, 1.5, 0.02, false); };
const arcade = (q: Part, x: number, w: number, hi: number, z: number, wide: number): void => {
  const m = M.trim; at(q, z, (t) => { archFrame(t, m, x, w / 2, hi - w / 2, hi, { w: 0.24, d: 0.1 }); archFrame(t, m, x, w / 2 + 0.24, hi - w / 2, hi + 0.24, { w: 0.1, d: 0.14 }); t.prism(m, [[x - 0.15, hi - 0.02], [x + 0.15, hi - 0.02], [x + 0.22, 4.9], [x - 0.22, 4.9]], 0, 0.24);
    // piers in two parts with a band half way and a foot of stone
    for (const s of [-1, 1]) { const c = x + s * (w / 2 + wide / 2); t.box(m, c - wide / 2, c + wide / 2, 0.86, hi - w / 2 - 0.14, 0, 0.12); t.box(m, c - wide / 2 - 0.04, c + wide / 2 + 0.04, hi - w / 2 - 0.16, hi - w / 2 + 0.06, 0, 0.2); t.box(m, c - wide / 2 - 0.03, c + wide / 2 + 0.03, 1.5, 1.66, 0, 0.17); t.box(m, c - wide / 2 - 0.03, c + wide / 2 + 0.03, 0.72, 0.9, 0, 0.2); t.prism(m, [[c - wide / 2 + 0.08, 1.06], [c + wide / 2 - 0.08, 1.06], [c + wide / 2 - 0.08, 1.4], [c - wide / 2 + 0.08, 1.4]], 0.12, 0.15); } });
};
const G = { top: 5.42, wall: M.low, trim: M.trim, course: 0, foot: [0.5, 0.1, M.foot] as [number, number, string] };
const LINES: Band = { h: 0.46, d: 0.028, gap: 0.024, m: M.low, dark: M.shade, y: [0.6, 4.9] };
const shop = (x: number, w: number, hi: number, i: number, door = false): Hole => ({ x, w, lo: door ? 0 : 0.46, hi, arch: true, as: door ? 'glazed' : 'shop', m: M.wood, ring: 0, kind: 'restaurant', unit: [x - w / 2 - 0.6, x + w / 2 + 0.6] });
const U: Side = {
  edges: Array.from({ length: 15 }, (_, i) => 14 + i), L: LU, xs: XU, band: LINES,
  base: [{ ...G, a: 0, b: LU, holes: [{ x: XU[0], w: 1.9, lo: -1.2, hi: 3.95, arch: true, as: 'none', open: true, ring: 0.2 }, ...XU.slice(1, 7).map((x, i) => shop(x, 1.96, 4.0, i, i === 2 || i === 4)), { ...shop(XU[7], 1.9, 3.95, 7, true), kind: 'beauty', unit: [22.6, 26.4] } as Hole] }],
  more: (q) => {
    const m = M.trim, mids = XU.slice(0, -1).map((x, i) => (x + XU[i + 1]) / 2); upper(q, () => U, LU, [0.6, ...mids, LU - 0.6], true);
    for (const x of XU.slice(1, 7)) arcade(q, x, 1.96, 4.0, 0, 0.44); passageDoor(q, { x: XU[0], w: 1.9, hi: 3.95, z: 0, back: -0.7, wall: M.low, wood: 'sash#3a2a22', lo: -0.2 }); porch(q, XU[0], COL[0], COL[1]); porch(q, XU[7], COL[2], COL[3]);
    // round shields in leaf work between the arches
    for (const x of mids.slice(1, 6)) stamp(q, 'universit spandrel', x, 0, 0, (t) => { t.arc(m, 0, 4.3, 0.24, 0.36, 0, 0.1, 0, Math.PI * 2, 14); t.ball(m, [0, 4.3, 0.02], [0.2, 0.2, 0.08], 8); t.detail(0.09, () => { for (const s of [-1, 1] as const) { curl(t, s * 0.62, 4.56, 0.02, 0.22, s, 0.12, 1.4, m); leaf(t, m, [s * 0.34, 4.2], [s * 0.98, 4.66], 0.36, 0.02, 0.12, s * 0.12, true); leaf(t, m, [s * 0.1, 3.98], [s * 0.3, 3.5], 0.26, 0.02, 0.1, 0, true); leaf(t, m, [s * 0.3, 4.6], [s * 0.6, 4.86], 0.24, 0.02, 0.1, 0, true); } }); });
    boards(q, XU[5], 'Schatz Imhof', '#3b302a', '#d8c79c'); boards(q, XU[7], 'Beauty Lounge', M.pink, '#efe6e6', 2.86); bluePlate(q, XU[0] + 1.32, 2.5, 0.02, 'Universitätsstraße', '11', 0.44);
  },
};
const LOW = [...XR];
const R: Side = {
  edges: [0, 1, 2], L: LR, xs: XR, band: LINES, out: [[A[0], A[1], OUT], [Z[0], Z[1], OUT]], rows: { 2: { own: Object.fromEntries([0, 1, 2, 9, 10, 11].map((i) => [i, { dress: ROUND }])) } },
  base: [{ ...G, a: A[0], b: A[1], z: OUT, holes: LOW.slice(0, 3).map((x, i) => shop(x, 1.24, 4.05, i)) }, { ...G, a: A[1], b: Z[0], holes: LOW.slice(3, 9).map((x, i) => shop(x, 1.3, 4.05, i, i === 3)) }, { ...G, a: Z[0], b: Z[1], z: OUT, holes: LOW.slice(9).map((x, i) => shop(x, 1.24, 4.05, i)) }],
  more: (q) => {
    const mid = LOW.slice(3, 9); upper(q, () => R, LR, [0.55, 3.28, 5.92, 8.45, ...mid.slice(0, -1).map((x, i) => (x + mid[i + 1]) / 2), 28.14, 30.67, 33.32, LR - 0.55], false);
    LOW.forEach((x, i) => arcade(q, x, i > 2 && i < 9 ? 1.3 : 1.24, 4.05, depth(R, x), i > 2 && i < 9 ? 0.6 : 0.52)); for (const x of LOW.slice(3, 8)) field(q, M.trim, x + 0.5, x + 2.6, 4.42, 4.78, 0, 0.05, 0.03);
    bluePlate(q, 0.62, 4.3, OUT + 0.02, 'Landesgerichtsstraße', '', 1.0); bluePlate(q, mid[3] + 1.5, 3.4, 0.14, 'Landesgerichtsstr.', '22', 0.4);
  },
};
U.turn = [0, OUT];
const storeys: Storey[] = [
  { y: [5.42, 9.95], w: 1.04, lo: 6.42, hi: 8.62, dress: D2, wall: M.low }, { y: [9.95, 14.95], w: 1.06, lo: 10.92, hi: 13.2, dress: D3 }, { y: [14.95, 19.2], w: 1.0, lo: 15.3, hi: 17.32, dress: D4 },
  { y: [19.2, 23.6], w: 0.98, lo: 19.36, hi: 21.12, dress: { h: 0.49, lo: 19.36, hi: 21.12, f: [0.1, 0.05] } },
];
const members: FrontMember[] = [{ is: 'belt', y: [4.96, 5.42], d: 0.4, teeth: true }, { is: 'belt', y: [6.2, 6.4], d: 0.16 }, { is: 'belt', y: [9.44, 9.96], d: 0.4 }, { is: 'belt', y: [18.0, 18.16], d: 0.18 }, { is: 'belt', y: [18.6, 19.22], d: 0.5, teeth: true }, { is: 'belt', y: [21.32, 21.48], d: 0.12 }, { is: 'belt', y: [22.2, 22.42], d: 0.16, teeth: true }, { is: 'cornice', y: [23.02, 23.62], d: 0.96, under: 'none' }];
export const u11 = house(S, 'U11', { id: 'context-1321', photos: ['commons:Universitätsstraße 06.JPG'], top: 23.62, wall: M.wall, trim: M.trim, rough: M.low, sash: M.sash, foot: M.foot, members, storeys, sides: [U, R], plan: { top: 27.5 } });

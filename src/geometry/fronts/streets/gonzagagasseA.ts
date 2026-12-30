import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf } from '../../heroes/ringOrnament';
import type { FrontPlan, Pieces } from '../plan';
import { herm } from './esslinggasseC';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { base, carve, none, placed, roofed, share } from './ringKit';
import { archKey, bayWalls, deck, deep, parapet, pier, round, stoneBalcony, window, type Dress } from './textilKit';

/** Gonzagagasse 18 (Eßlinggasse 13): cream corner house, bay with three sides from the pavement to the third floor, four figures under its balcony. */
export const S = 'gonzaga';
const flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2];
const C = { wall: '#cbc6b9', trim: '#d4cfc3', shade: '#aea89a', sash: 'sash#353330', slate: '#8f8a80', roof: 'metal#6d726f' } as const;
const LG = 19.45, LC = 5.59, LE = 33.17, XG = [1.6, 4.8, 8.0, 11.15, 14.3, 17.55], XE = [1.55, 4.7, ...Array.from({ length: 7 }, (_, i) => 7.66 + i * 2.975), 28.47, 31.62], D = XE[5];
const w1 = (o: Partial<Dress> = {}): Dress => ({ h: 0.6, lo: 6.98, hi: 9.65, f: [0.2, 0.09], con: 0.62, fz: 0.32, top: 10.72, out: 0.3, ap: { y: 6.18, as: 'bal', d: 0.16 }, ...o }), w2 = (o: Partial<Dress> = {}): Dress => ({ h: 0.6, lo: 11.92, hi: 14.45, f: [0.18, 0.08], con: 0.6, fz: 0.3, top: 15.4, out: 0.42, rise: 0.58, field: C.shade, ap: { y: 11.22, as: 'bal', d: 0.14 }, ...o }), w3 = (o: Partial<Dress> = {}): Dress => ({ h: 0.6, lo: 16.72, hi: 18.95, f: [0.18, 0.08], con: 0.55, fz: 0.26, top: 19.86, out: 0.4, ...o });
const A1 = w1(), A2 = w2(), A3 = w3(), E1 = w1({ con: undefined, pier: { w: 0.3, d: 0.13, cap: 'ionic', flutes: 0 } }), E2 = w2({ con: undefined, pier: { w: 0.3, d: 0.13, cap: 'leaves' } }), E3 = w3({ rise: 0.46, round: true, field: C.shade }), T4: Dress = { h: 0.55, lo: 21.1, hi: 23.1, f: [0.14, 0.06] }, T4r: Dress = { ...T4, key: 'rose' };
const axisRow = (q: Part, xs: readonly number[], roses: boolean): void => xs.forEach((x, i) => { const end = i === 0 || i === xs.length - 1; window(q, C.trim, x, end ? E1 : A1); window(q, C.trim, x, end ? E2 : A2); window(q, C.trim, x, end ? E3 : A3); window(q, C.trim, x, roses ? T4r : T4); });
const G = { top: 6.12, wall: C.wall, trim: C.trim, rough: C.trim, course: 0.42, len: 40, deep: 0.075, foot: [1.18, 0.1, C.slate] as [number, number, Mat], to: 4.98 };
const arch = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.18, lo: 1.62, hi: 4.22, arch: true, as: 'sash', m: C.sash, ring: 0.08, out: 0.05, wedge: 0.58, cols: 2, rows: 2, sill: true, ...o });
const cellar = (q: Part, x: number): void => { q.box('#2a2927', x - 0.42, x + 0.42, 0.28, 0.88, 0.095, 0.105); q.detail(0.03, () => { for (let k = 0; k < 6; k++) q.box('iron#4a4946', x - 0.35 + k * 0.14 - 0.01, x - 0.35 + k * 0.14 + 0.01, 0.28, 0.88, 0.105, 0.125); }); };
const no18G = base([{ ...G, a: 0, b: LG, holes: XG.map((x, i) => (i === 0 ? { ...arch(x, { lo: 0, as: 'door', m: 'sash#2d2b29', light: 'glass', sill: false, rows: 0 }) } : arch(x))) }], (q) => {
  deep(q, C.slate, 0, LG, 0.1); axisRow(q, XG, false); for (const [i, x] of XG.entries()) { archKey(q, C.trim, x, 1.18, 4.22); if (i) cellar(q, x); } q.box('#8d877b', XG[0] - 0.7, XG[0] + 0.7, -1, 0.04, -0.3, 0.25);
  bluePlate(q, LG - 0.75, 4.02, 0.09, 'Gonzagagasse', undefined, 0.85); q.box('#e6e4dc', LG - 0.72, LG - 0.42, 4.85, 5.12, 0.02, 0.06); q.detail(0.03, () => q.text('#2c2c2a', '18', LG - 0.57, 4.91, 0.15, 0.062, 0, 6.4, true)); q.box('metal#b9b5aa', LG - 0.14, LG - 0.05, -0.4, 5.6, 0.06, 0.15);
  // dormers of sheet metal behind the cornice
  for (const x of XG) { q.box(C.roof, x - 0.62, x + 0.62, 25.4, 26.95, -2.2, -0.62); q.pane({ x, w: 0.92, lo: 25.85, hi: 26.75 }, -0.61, 'sash#a9a79f', 2, 0, 0.08, '#48525a'); q.box(C.roof, x - 0.76, x + 0.76, 26.95, 27.07, -2.3, -0.45); }
});
const no18E = base([{ ...G, a: 0, b: LE, holes: XE.map((x, i) => (i === 5 ? { x, w: 1.95, lo: -0.05, hi: 4.5, arch: true, as: 'none', open: true, ring: 0.26, out: 0.12, wedge: 0.5, half: 1.4 } : arch(x))) }], (q) => {
  deep(q, C.slate, 0, LE, 0.1); axisRow(q, XE, true); for (const [i, x] of XE.entries()) { if (i === 5) continue; archKey(q, C.trim, x, 1.18, 4.22); cellar(q, x); }
  // deep gate with a carved door, balcony over three axes on four scrolls
  { const r = 0.975, z = -0.9, y = 4.5 - r; for (const s of [-1, 1]) q.box(C.wall, s < 0 ? D - r - 0.05 : D + r, s < 0 ? D - r : D + r + 0.05, -0.4, y, z, -0.3); q.arc(C.wall, D, y, r, r + 0.05, z, -0.3, 0, Math.PI, 14); q.box('sash#3a2e27', D - r, D + r, -0.4, y - 0.1, z - 0.06, z); q.pane({ x: D, w: 2 * r, lo: y - 0.1, hi: 4.5, arch: true }, z, 'sash#3a2e27', 2, 0, 0.08, '#39403f'); q.box('sash#3a2e27', D - r, D + r, y - 0.22, y + 0.02, z, z + 0.12); for (const s of [-1, 1]) for (const [a, b] of [[0.2, 1.1], [1.25, 3.1]]) panel(q, 'sash#4b3b31', D + s * 0.48 - 0.38, D + s * 0.48 + 0.38, a, b, z, 0.09, 0.05); q.box('#8d877b', D - r, D + r, -1, 0.02, z - 0.06, 0.25); }
  stoneBalcony(q, C.trim, D - 4.45, D + 4.45, 6.14, 1.15, [D - 4.05, D - 1.75, D + 1.75, D + 4.05], { posts: [D - 1.49, D + 1.49], h: 0.9, con: 1.05, shade: C.shade });
  { const x = D + 5.6; q.box('metal#8b8d8a', x - 0.02, x + 0.02, 4.42, 4.46, 0, 1.75); q.box('metal#8b8d8a', x - 0.02, x + 0.02, 3.3, 3.34, 0, 1.75); q.box('#dedcd6', x - 0.05, x + 0.05, 3.36, 4.4, 0.3, 1.72); for (const s of [-1, 1] as const) q.on(s > 0 ? [x + 0.05, 1.72] : [x - 0.05, 0.3], s > 0 ? [x + 0.05, 0.3] : [x - 0.05, 1.72], (t) => { letters(t, '#6b6c6c', 'WIENER', 0.5, 3.88, 0.17, 0.004, 0.72, 0.004); letters(t, '#6b6c6c', 'STÄDTISCHE', 0.7, 3.62, 0.17, 0.004, 1.15, 0.004); t.box('#b5273c', 1.0, 1.26, 3.92, 4.2, 0, 0.006); }); }
  bluePlate(q, 0.47, 4.02, 0.09, 'Eßlinggasse', undefined, 0.8);
});
// the bay: corners in the frame of the flat corner, whose wall stands behind it
const P: Pt2[] = [[0.06, 0], [1.64, 1.5], [3.95, 1.5], [5.53, 0]], out = (d: number): Pt2[] => { const k = d * 0.4; return [[P[0][0] - d * 1.38, 0], [P[1][0] - k, P[1][1] + d], [P[2][0] + k, P[2][1] + d], [P[3][0] + d * 1.38, 0]]; };
const sides = (q: Part, draw: (t: Part, l: number, front: boolean) => void): void => { for (let i = 0; i < 3; i++) q.on(P[i], P[i + 1], (t, l) => draw(t, l, i === 1)); };
const no18C = base([{ a: 0, b: LC, top: 6.12, wall: C.wall, trim: C.trim, course: 0, holes: [] }], (q) => {
  const w = (l: number, lo: number, hi: number, width = 1.22): Hole => ({ x: l / 2, w: width, lo, hi, as: 'sash', m: C.sash, ring: 0.02, cols: 2, rows: 0 });
  bayWalls(q, P, { y0: -1.4, y1: 6.12, wall: C.wall, trim: C.trim, holes: (i, l) => (i === 1 ? [w(l, 1.72, 3.72, 1.36)] : []) });
  bayWalls(q, P, { y0: 6.12, y1: 11.2, wall: C.wall, trim: C.trim, holes: (_, l) => [w(l, 6.98, 9.85)] }); bayWalls(q, P, { y0: 11.2, y1: 16.0, wall: C.wall, trim: C.trim, holes: (_, l) => [w(l, 11.92, 14.7)] }); bayWalls(q, P, { y0: 16.0, y1: 20.4, wall: C.wall, trim: C.trim, holes: (_, l) => [w(l, 16.72, 19.15)] });
  sides(q, (t, l, front) => {
    const c = l / 2; t.box(C.slate, -0.02, l + 0.02, -1.6, 1.18, 0, 0.1); t.courses(C.trim, 0, l, 1.18, 4.98, 0, 0.075, 0.42, front ? [{ x: c, w: 2.2, lo: 1.3, hi: 4.9 }] : []);
    if (front) { panel(t, C.trim, c - 0.88, c + 0.88, 1.5, 3.92, 0, 0.2, 0.1); t.box(C.trim, c - 0.95, c + 0.95, 1.38, 1.6, 0, 0.18); for (const s of [-1, 1]) { scroll(t, C.trim, c + s * 1.0, 3.35, 4.02, 0, 0.26, 0.18); t.box(C.trim, c + s * 1.0 - 0.09, c + s * 1.0 + 0.09, 2.2, 3.4, 0, 0.08); } t.box(C.trim, c - 1.1, c + 1.1, 3.95, 4.06, 0, 0.14); const g = (): void => roofed(t, C.trim, 0.82, 3.9, 4.24, { out: 0.36, rise: 0.4, brackets: 0 }); const at = t.pos.length; g(); for (let k = at; k < t.pos.length; k += 3) t.pos[k] += c; }
    // festoons, inner frames, balusters
    for (const [lo, hi, y0, y1, py, d] of [[6.98, 9.85, 10.1, 10.55, 6.18, 0.12], [11.92, 14.7, 15.0, 15.4, 11.22, 0.12], [16.72, 19.15, 19.42, 19.42, 16.06, 0.12]] as const) { panel(t, C.trim, c - 0.78, c + 0.78, lo, hi + 0.15, 0, 0.17, 0.07); if (y1 > y0) carve(t, C.trim, c, (y0 + y1) / 2 + 0.1, 0.72, 0.3, 0.05, false); t.box(C.trim, 0, l, lo - 0.12, lo, 0, 0.2); parapet(t, C.trim, c - 0.72, c + 0.72, py, lo - 0.1, d + 0.02); for (const s of [-1, 1]) t.box(C.trim, s < 0 ? 0 : c + 0.74, s < 0 ? c - 0.74 : l, py, lo - 0.1, 0, d + 0.05); }
    for (const s of [-1, 1]) { const x = s < 0 ? 0.2 : l - 0.2; pier(t, C.trim, x, 0.32, 6.98, 10.1, 0.12, 'ionic'); pier(t, C.trim, x, 0.32, 11.92, 14.98, 0.12, 'leaves', { flutes: 3, dark: C.shade }); t.box(C.trim, x - 0.18, x + 0.18, 16.72, 19.4, 0, 0.06); }
    parapet(t, C.trim, 0.3, l - 0.3, 20.52, 21.35, 0.0, 0.24); for (const x of [0.12, l - 0.12]) { t.box(C.trim, x - 0.2, x + 0.2, 20.45, 21.3, -0.34, 0.06); t.box(C.trim, x - 0.25, x + 0.25, 21.3, 21.42, -0.38, 0.11); }
  });
  // ledges that run round: over the ground floor with scrolls at the corners, between the storeys, under the balcony
  round(q, C.trim, P, 5.42, 6.14, 0.42, true); for (const [x, z] of P) { q.box(C.trim, x - 0.2, x + 0.2, 5.1, 5.6, z - 0.3, z + 0.34); scroll(q, C.trim, x, 4.92, 5.62, z + 0.02, 0.42, 0.3); } for (const x of [P[0][0], P[3][0]]) q.box(C.trim, x - 0.25, x + 0.25, 5.4, 6.14, -0.1, 0.45);
  round(q, C.trim, P, 10.75, 11.2, 0.32, true); round(q, C.trim, P, 15.5, 16.02, 0.34, true); round(q, C.trim, P, 19.42, 19.62, 0.14); round(q, C.trim, P, 19.98, 20.45, 0.42, true); deck(q, C.trim, out(0.42), 20.45, true); deck(q, C.shade, out(0.05), 20.3, false, 0.7);
  for (const [i, [x, z]] of P.entries()) { const a = [-0.62, -0.38, 0.38, 0.62][i], t = q; const h = 2.62; t.on([x - Math.cos(a) * 0.3, z + Math.sin(a) * 0.3 * (a < 0 ? 1 : 1)], [x + Math.cos(a) * 0.3, z - Math.sin(a) * 0.3], (u) => { u.box(C.trim, 0.06, 0.54, 16.04, 16.78, 0, 0.3); herm(u, C.trim, 0.3, 16.78, 0.12, h); u.box(C.trim, 0.02, 0.58, 19.4, 19.98, 0, 0.38); u.box(C.trim, -0.04, 0.64, 19.98, 20.45, 0, 0.56); }); }
  // door of the balcony with a hood, box of glass on the roof
  panel(q, C.trim, LC / 2 - 0.72, LC / 2 + 0.72, 20.5, 23.2, 0, 0.16, 0.08); { const at = q.pos.length; roofed(q, C.trim, 0.62, 23.2, 23.78, { out: 0.42, rise: 0.36, round: true, brackets: 0.35 }); for (let k = at; k < q.pos.length; k += 3) q.pos[k] += LC / 2; }
  for (const [a, b] of [[P[0], P[1]], [P[1], P[2]], [P[2], P[3]]] as const) for (const y of [22.0, 22.4]) q.limb('iron#55585a', [a[0], y, a[1] - 0.12], [b[0], y, b[1] - 0.12], 0.012, 0.012, 4); for (const [x, z] of P) q.limb('iron#55585a', [x, 21.4, z - 0.12], [x, 22.45, z - 0.12], 0.014, 0.014, 4);
  q.box(C.roof, 1.0, 4.6, 25.7, 27.25, -3.4, -0.75); q.pane({ x: 2.8, w: 3.3, lo: 26.1, hi: 27.1 }, -0.74, 'metal#a9a99f', 2, 0, 0.07, '#8f948c'); q.box(C.roof, 0.85, 4.75, 27.25, 27.42, -3.5, -0.5); q.detail(0.09, () => leaf(q, C.trim, [LC / 2, 4.62], [LC / 2, 4.36], 0.2, 1.62, 0.06, 0, true));
});
const N18: FrontPlan = {
  house: 'context-2293', photos: ['commons:Esslinggasse 13.JPG'], shop: -1, open: true, top: 25.7, wall: C.wall, trim: C.trim, rough: C.trim, sashes: C.sash,
  lines: [{ edges: [11], at: share(XG, LG) }, { edges: [12, 13, 14, 15, 16, 17], at: [], rows: { '4': { at: [0.5], w: 1.1, lo: 20.62, hi: 23.02 } } }, { edges: [18], at: share(XE, LE) }],
  rows: [none, { ...flat, y: [6.12, 11.0], lo: 6.98, hi: 9.65, w: 1.2, sash: two, face: 'joints', course: 0.44, len: 40 }, { ...flat, y: [11.0, 15.95], lo: 11.92, hi: 14.45, w: 1.2, sash: two, face: 'joints', course: 0.44, len: 40 }, { ...flat, y: [15.95, 20.6], lo: 16.72, hi: 18.95, w: 1.2, sash: two, face: 'joints', course: 0.44, len: 40 }, { ...flat, y: [20.6, 25.7], lo: 21.1, hi: 23.1, w: 1.1, sash: two, face: 'joints', course: 0.44, len: 40 }],
  members: [...placed(S, [['No18G', 0], ['No18C', 1], ['No18E', 2]]), ...[0, 2].flatMap((line): FrontPlan['members'] => [{ is: 'cornice', line, y: [5.42, 6.14], d: 0.42, under: 'teeth' }, { is: 'cornice', line, y: [10.74, 11.22], d: 0.26, under: 'none' }, { is: 'belt', line, y: [15.92, 16.12], d: 0.14 }, { is: 'belt', line, y: [16.56, 16.72], d: 0.1 }]), { is: 'cornice', y: [20.3, 20.72], d: 0.26, under: 'none' }, { is: 'belt', y: [23.86, 24.04], d: 0.1, teeth: true }, { is: 'cornice', y: [24.2, 25.7], d: 1.02, under: 'corbels', step: 0.85, roof: C.roof }],
};
export const frontsA: FrontPlan[] = [N18];
export const gonzagaA: Pieces = { gonzagaNo18G: no18G, gonzagaNo18C: no18C, gonzagaNo18E: no18E };

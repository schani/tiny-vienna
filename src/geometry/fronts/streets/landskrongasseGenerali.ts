import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import type { Hole } from './laneKit';
import { from, NONE, place } from './lineKit';

/** Landskrongasse 1 and 3, the insurance house between Bauernmarkt and Wildpretmarkt: arches in groups of two narrow ones and a wide one, slabs of pale stone, a row of small piers under eaves that reach far out. */
export const pieces: Pieces = {};
const SLAB = '#c6c1b7', BASE = 'marble#b1aba1', LEDGE = '#9f998f', JOINT = '#aba69c', FRAME = 'sash#55514a', GLASS = '#343b40', IRON = 'metal#5b5a55', SOFFIT = '#c2beb5', TIN = 'metal#5d6366', EAVES = 24.7, LEDGE_Y = 7.1;
type Axis = [x: number, wide: boolean];
/** groups of two narrow axes and a wide one, `m` metres each, then `more` narrow ones */
const axes = (start: number, n: number, m = 4.88, more = 0): Axis[] => [...from(0, n, 1).flatMap((k): Axis[] => [[start + m * k + 0.75, false], [start + m * k + 2.1, false], [start + m * k + 3.8, true]]), ...from(0, more, 1).map((k): Axis => [start + m * n + 0.8 + k * 1.2, false])];
const upright = (p: Part, x: number, y: number, draw: (q: Part) => void): void => { const q = new Part(); draw(q); const v = (i: number): V3 => [x - q.pos[i + 1], y + q.pos[i], q.pos[i + 2]]; p.detail(0.08, () => q.tint.forEach((m, i) => p.tri(m, v(i * 9), v(i * 9 + 3), v(i * 9 + 6), q.light[i]))); };
const chance = (k: number): number => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

const KINDS: Hole['kind'][] = ['men', 'fashion2', 'cafe', 'jewelry', 'home', 'fashion'];
/** arches from the pavement to under the ledge: shop glass or a door below, a dark panel, glass in the arch above */
const arcade = (p: Part, long: number, xs: Axis[], seed: number): void => {
  const w = xs.map(([x, wide]): Win => ({ x, w: wide ? 2.15 : 0.86, lo: 0.32, hi: wide ? 6.7 : 6.35, arch: true })); p.wall(BASE, 0, long, 0, LEDGE_Y, w, 0, 0.42);
  w.forEach((v, k) => {
    const [l, r, z] = [v.x - v.w / 2, v.x + v.w / 2, -0.38], wide = xs[k][1]; p.flat(`glass${GLASS}`, l, r, 3.95, v.hi, z); p.box('#3d3b38', l, r, 3.4, 3.95, z - 0.05, z + 0.08, true); p.box(FRAME, l, r, 5.28, 5.36, z, z + 0.06, true);
    if (wide) { p.shop(KINDS[(k + seed) % KINDS.length]!, l, r, 0.32, 3.4, z, { frame: FRAME, seed: chance(k + seed), door: chance(k * 3 + seed) > 0.55 }); p.box(FRAME, v.x - 0.03, v.x + 0.03, 3.95, v.hi - 0.02, z, z + 0.05); } else { p.flat(`glass${GLASS}`, l, r, 0.32, 3.4, z); p.box(FRAME, l, r, 0.32, 0.55, z, z + 0.05); }
    for (const x of [l, r]) p.box(FRAME, x - 0.03, x + 0.03, 0.32, wide ? 5.6 : 5.9, z, z + 0.05);
  });
  p.detail(0.03, () => { for (const y of [0.75, 2.2, 3.65, 5.1]) for (let k = 0; k <= w.length; k++) { const [a, b] = [k ? w[k - 1].x + w[k - 1].w / 2 : 0, k < w.length ? w[k].x - w[k].w / 2 : long]; if (b > a) p.box(JOINT, a, b, y, y + 0.012, 0, 0.004); } });
  p.box(LEDGE, 0, long, LEDGE_Y - 0.12, LEDGE_Y, 0, 0.12, true); p.box(LEDGE, 0, long, LEDGE_Y, LEDGE_Y + 0.42, 0, 0.42, true); p.box(TIN, 0, long, LEDGE_Y + 0.42, LEDGE_Y + 0.45, 0, 0.45, true);
};
/** the storeys over the ledge: French windows with curved rails, two rows of plain ones, one with an arch over every wide axis, small piers before a deep shade, the eaves */
const above = (p: Part, long: number, xs: Axis[], seed: number, piers: boolean): void => {
  const y0 = LEDGE_Y + 0.42, rows: Pt2[] = [[7.7, 10.3], [11.7, 13.45], [15.0, 16.75], [18.3, 20.05]], w: Array<Win & { k: number; row: number }> = rows.flatMap(([lo, hi], row) => xs.map(([x, wide], k) => ({ x, w: wide ? (row === 3 ? 1.75 : 1.2) : 0.92, lo, hi: wide && row === 3 ? 20.75 : hi, arch: wide && row === 3, k, row })));
  p.wall(SLAB, 0, long, y0, 21.3, w, 0, 0.24);
  for (const v of w) {
    const q = chance(v.k * 7 + v.row * 31 + seed), [l, r] = [v.x - v.w / 2, v.x + v.w / 2]; p.pane(v, -0.2, FRAME, v.w > 1 ? 2 : 1, 0, 0.055, GLASS);
    // louvred blinds, some let down
    if (q > 0.45) { const foot = v.hi - (v.hi - v.lo) * (q > 0.75 ? 1 : 0.5); p.box('sash#8f8b83', l + 0.05, r - 0.05, foot, v.hi - (v.arch ? v.w / 2 : 0.03), -0.16, -0.13); p.detail(0.03, () => { for (let y = foot + 0.05; y < v.hi - (v.arch ? v.w / 2 : 0.05); y += 0.09) p.flat('sash#6d6a63', l + 0.05, r - 0.05, y, y + 0.03, -0.125); }); }
    if (v.row) { p.box(LEDGE, l - 0.05, r + 0.05, v.lo - 0.06, v.lo, 0, 0.07, true); continue; }
    p.box(IRON, l - 0.1, r + 0.1, v.lo + 0.98, v.lo + 1.03, 0.2, 0.25, true); p.box(IRON, l - 0.1, r + 0.1, v.lo + 0.06, v.lo + 0.1, 0.08, 0.12, true); for (const x of [l - 0.08, r + 0.08]) for (const h of [0.08, 1.0]) p.limb(IRON, [x, v.lo + h, 0], [x, v.lo + h, 0.22], 0.018, 0.018, 4);
    p.detail(0.03, () => { const n = Math.round((r - l) / 0.13); for (let i = 1; i < n; i++) { const x = l - 0.1 + ((r - l + 0.2) * i) / n; p.limb(IRON, [x, v.lo + 0.08, 0.1], [x, v.lo + 0.5, 0.24], 0.009, 0.009, 4); p.limb(IRON, [x, v.lo + 0.5, 0.24], [x, v.lo + 1.0, 0.22], 0.009, 0.009, 4); } });
  }
  if (piers) for (let k = 0; k + 1 < xs.length; k++) if (xs[k + 1][0] - xs[k][0] > 1.5) { const x = (xs[k][0] + xs[k + 1][0]) / 2; p.box(SLAB, x - 0.16, x + 0.16, y0, 21.3, 0, 0.09, true); }
  p.detail(0.03, () => { for (const y of [10.98, 14.25, 17.55]) p.box(JOINT, 0, long, y, y + 0.014, 0, 0.004); });
  // small piers under the eaves
  p.box(SLAB, 0, long, 21.3, 21.5, -0.6, 0.06, true); p.flat('#3a3f42', 0, long, 21.5, 23.7, -0.6); const n = Math.round(long / 0.82); for (let k = 0; k <= n; k++) { const x = Math.min(long - 0.14, Math.max(0.14, (long * k) / n)); p.box(SLAB, x - 0.13, x + 0.13, 21.5, 23.7, -0.42, 0, true); }
  p.box(SLAB, 0, long, 23.7, 24.3, -0.6, 0, true); for (const x of [0, long]) p.box(SLAB, x - 0.02, x + 0.02, 21.3, 24.3, -0.6, -0.02);
};
/** eaves of flat slabs, `a` to `b` */
const eaves = (p: Part, a: number, b: number): void => { p.box(SOFFIT, a, b, 24.3, 24.52, 0, 1.35, true); p.box(TIN, a, b, 24.52, EAVES, 0, 1.42, true); p.detail(0.04, () => { for (let x = a + 1.6; x < b; x += 1.62) p.box('#8f8b82', x, x + 0.025, 24.292, 24.3, 0.05, 1.33, true); }); };

const L0 = 25.28, L1 = 30.1, L2 = 4.2, L3 = 30.36, L8 = 24.69, L9 = 4.67, L10 = 31.32, L11 = 15.43;
const side = (name: string, long: number, xs: Axis[], seed: number, piers: boolean, a: number, b: number): void => { pieces[name] = (p) => { arcade(p, long, xs, seed); above(p, long, xs, seed, piers); eaves(p, a, b); }; };
side('lgGen0', L0, axes(0.45, 5), 1, true, 0, L0 + 0.1); side('lgGen1', L1, axes(0.45, 6), 5, true, -0.1, L1 + 0.4); side('lgGen3', L3, axes(0.55, 6), 0, true, -0.4, L3); side('lgGen8', L8, axes(0.2, 5, 4.86), 2, true, 0, L8 + 0.5); side('lgGen10', L10, axes(1.0, 6), 3, false, -0.6, L10 + 0.08); side('lgGen11', L11, axes(0.2, 2, 4.88, 4), 4, false, -0.08, L11);

/** the cut corners: a dark arch below, over it a bay that stands out under the eaves, wide windows with louvres */
const corner = (long: number, seed: number) => (p: Part): void => {
  const x = long / 2, v: Win = { x, w: 1.7, lo: 0.2, hi: 6.45, arch: true }, out = 0.45, N = 'marble#77736d'; p.wall(N, 0, long, 0, LEDGE_Y, [v], 0, 0.4);
  p.flat(`glass${GLASS}`, x - 0.85, x + 0.85, 3.6, 6.45, -0.36); p.shop('men', x - 0.85, x + 0.85, 0.2, 3.1, -0.36, { frame: 'sash#a9a7a0', seed: chance(seed), door: true }); p.box('#2f2e2d', x - 0.85, x + 0.85, 3.1, 3.6, -0.4, -0.28, true); for (const y of [3.6, 4.75]) p.box('sash#a9a7a0', x - 0.85, x + 0.85, y, y + 0.09, -0.36, -0.28, true);
  p.detail(0.03, () => { for (const y of [0.75, 2.2, 3.65, 5.1]) for (const [a, b] of [[0, x - 0.85], [x + 0.85, long]]) p.box('#66625c', a, b, y, y + 0.012, 0, 0.004); });
  const w = ([[7.75, 10.3], [11.7, 13.55], [15.0, 16.85], [18.3, 20.15], [21.5, 23.6]] as Pt2[]).map(([lo, hi]): Win => ({ x, w: 2.3, lo, hi })); p.flat(SLAB, 0, long, LEDGE_Y, 24.3, -0.32); for (const e of [0, long - 0.1]) p.flat(SLAB, e, e + 0.1, LEDGE_Y, 24.3, 0); p.wall(SLAB, 0.1, long - 0.1, LEDGE_Y, 24.3, w, out, 0.24); p.box(SLAB, 0.1, long - 0.1, LEDGE_Y - 0.02, LEDGE_Y, 0, out, true); p.box(LEDGE, 0.02, long - 0.02, LEDGE_Y, LEDGE_Y + 0.4, 0, out + 0.06, true);
  for (const [a, b] of [[[0.1, 0], [0.1, out]], [[long - 0.1, out], [long - 0.1, 0]]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => q.flat(SLAB, 0, l, LEDGE_Y, 24.3, 0));
  w.forEach((o, k) => { p.pane(o, out - 0.2, FRAME, 2, 0, 0.06, GLASS); p.box('sash#b3b0a8', x - 1.1, x + 1.1, o.lo + (k ? 0.5 : 0.05), o.hi - 0.03, out - 0.17, out - 0.14); p.detail(0.03, () => { for (let y = o.lo + (k ? 0.55 : 0.1); y < o.hi - 0.06; y += 0.1) p.flat('sash#7b7871', x - 1.1, x + 1.1, y, y + 0.035, out - 0.135); }); });
  p.box('metal#9c927c', x - 1.25, x + 1.25, 8.7, 8.76, out + 0.02, out + 0.08, true); p.detail(0.04, () => { for (let k = 0; k <= 12; k++) p.box('metal#9c927c', x - 1.24 + k * 0.205, x - 1.21 + k * 0.205, 7.6, 8.7, out + 0.03, out + 0.06); }); eaves(p, -0.5, long + 0.5);
};
pieces.lgGen2 = corner(L2, 2); pieces.lgGen9 = corner(L9, 9);

/** the hollow before the entrance: four short walls, glass below, a flat roof over the drive */
const HOLLOW = [2.09, 2.38, 2.36, 1.85];
HOLLOW.forEach((long, k) => { pieces[`lgGen${k + 4}`] = (p) => {
  const x = long / 2, w = ([[4.7, 6.5], [7.7, 10.3], [11.7, 13.45], [15.0, 16.75], [18.3, 20.05], [21.6, 23.6]] as Pt2[]).map(([lo, hi]): Win => ({ x, w: 1.25, lo, hi })); p.wall(BASE, 0, long, 0, LEDGE_Y, [{ x, w: long - 0.5, lo: 0.04, hi: 3.7 }, w[0]], 0, 0.3); p.wall(SLAB, 0, long, LEDGE_Y, 24.3, w.slice(1), 0, 0.24);
  p.shop('bank', x - long / 2 + 0.25, x + long / 2 - 0.25, 0.04, 3.7, -0.25, { frame: FRAME, seed: 0.3, door: k === 1 || k === 2 }); for (const v of w) p.pane(v, -0.2, FRAME, 2, 0, 0.055, GLASS); p.box(LEDGE, 0, long, LEDGE_Y, LEDGE_Y + 0.42, 0, 0.3, true); p.box(SOFFIT, -0.5, long + 0.5, 24.3, 24.52, 0, 1.2, true); p.box(TIN, -0.5, long + 0.5, 24.52, EAVES, 0, 1.25, true);
}; });
const RED: Mat = 'cloth#a52a28';
/** red banner that stands out from the wall, white capitals from its foot to its top, the winged lion in a frame over them */
const flag = (p: Part, x: number): void => {
  const [z0, z1, y0, y1] = [0.35, 1.55, 9.4, 21.2]; for (const e of [1, -1]) p.on(e > 0 ? [x + 0.02, z1] : [x - 0.02, z0], e > 0 ? [x + 0.02, z0] : [x - 0.02, z1], (q, l) => {
    q.flat(RED, 0, l, y0, y1, 0); upright(q, l / 2 + 0.3, y0 + 4.2, (t) => t.text('sash#e2dcd4', 'GENERALI', 0, 0, 0.62, 0.012, 0, 6.6, true));
    q.detail(0.08, () => { for (const [a, b, c, d] of [[0.15, l - 0.15, 18.9, 18.94], [0.15, l - 0.15, 20.7, 20.74], [0.15, 0.19, 18.9, 20.74], [l - 0.19, l - 0.15, 18.9, 20.74]]) q.flat('sash#e2dcd4', a, b, c, d, 0.012); q.limb('sash#e2dcd4', [0.35, 19.35, 0.01], [0.75, 19.45, 0.01], 0.13, 0.12, 6); q.ball('sash#e2dcd4', [0.82, 19.72, 0.01], [0.13, 0.14, 0.02], 7); q.limb('sash#e2dcd4', [0.55, 19.5, 0.01], [0.3, 20.3, 0.01], 0.12, 0.03, 5); q.limb('sash#e2dcd4', [0.65, 19.5, 0.01], [0.55, 20.45, 0.01], 0.1, 0.03, 5); for (const a of [0.4, 0.74]) q.limb('sash#e2dcd4', [a, 19.35, 0.01], [a + 0.05, 19.02, 0.01], 0.035, 0.03, 4); });
  });
  for (const y of [y0 - 0.02, y1 + 0.02]) p.limb('metal#a9acad', [x, y, 0], [x, y, z1 + 0.1], 0.03, 0.03, 6);
};
/** flat roof over the drive, from one end of the hollow to the other */
const gate = (p: Part): void => { p.box('metal#4a4744', -0.4, 7.05, 4.0, 4.32, -1.6, 1.3, true); p.box('metal#6a665f', -0.44, 7.09, 4.26, 4.34, -1.6, 1.34, true); };
pieces.lgGenFlag3 = (p) => {
  flag(p, L3 - 0.5); p.on([L3, 0], [L3 + 7, 0], gate);
  // blue board of the tailor under the first wide arch
  const x = 3.2; for (const e of [1, -1]) p.on(e > 0 ? [x + 0.05, 2.1] : [x - 0.05, 0.3], e > 0 ? [x + 0.05, 0.3] : [x - 0.05, 2.1], (q, l) => { q.box('sash#2d3f86', 0.02, l - 0.02, 3.98, 4.62, 0, 0.012); q.detail(0.03, () => { q.text('sash#d5d7dd', 'KUHN', l / 2, 4.28, 0.2, 0.014, 0, 7.4); q.text('sash#d5d7dd', 'Maßkonfektion', l / 2, 4.1, 0.1, 0.014, 0, 6); }); }); p.box('metal#38427a', x - 0.05, x + 0.05, 3.95, 4.65, 0.3, 2.1, true); p.box('metal#77797b', x - 0.02, x + 0.02, 4.5, 4.54, 0, 0.32, true);
};
pieces.lgGenFlag8 = (p) => flag(p, 0.5);

const HOUSE: FrontPlan = {
  house: 'r1362150', photos: ['commons:Wien 01 Landskrongasse a.jpg', 'commons:Wien 01 Wildpretmarkt a.jpg'], shop: -1, open: true, bare: from(0, 12, 1), top: EAVES, wall: SLAB, trim: LEDGE, sashes: FRAME,
  lines: from(0, 12, 1).map((e) => ({ edges: [e], at: [0.5] })), rows: [NONE],
  members: [...([[0, L0], [1, L1], [2, L2], [3, L3], [4, HOLLOW[0]], [5, HOLLOW[1]], [6, HOLLOW[2]], [7, HOLLOW[3]], [8, L8], [9, L9], [10, L10], [11, L11]] as Pt2[]).map(([e, long]) => place(e, long, []).put(`lgGen${e}`)), place(3, L3, []).put('lgGenFlag3'), place(8, L8, []).put('lgGenFlag8')],
};
export const fronts: FrontPlan[] = [HOUSE];

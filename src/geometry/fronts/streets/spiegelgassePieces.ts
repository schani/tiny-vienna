import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll, scrollwork } from '../../heroes/palaceKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { GLASS, each, from, ground, letters, type Hole } from './herrengassePieces';
import { both, evenly, guard, ledge, number, shelf } from './suedwestKit';

/** What only the houses of the upper Spiegelgasse and Lobkowitzplatz 3 have. Each stands on the plane z = 0 of its front, metres from its left end. */

const GOLD = 'metal#c79f45';
/** stripe of plaster of another colour with a moulded edge, over the whole front or a stretch that stands forward */
const strips = (q: Part, m: Mat, L: number, out: readonly [number, number, number], profile: Pt2[]): void => { const [a, b, d] = out; q.run([[0, 0], [a, 0], [a, d], [b, d], [b, 0], [L, 0]], profile, m); };

// ---------------------------------------------------------------- Lobkowitzplatz 3

export const LOB = { wall: '#cbc2b6', trim: '#dcdad5', foot: '#b5ada2', sash: 'sash#e6e4df', edge: '#a28d82', square: 29.9, side: 19.89, axes: [2.5, 5.3, 8.1, 11.1, 14.0, 16.8, 19.7, 22.4, 25.0, 27.6], axesS: evenly(19.89, 7, 1.95), out: [9.6, 21.1, 0.12], outS: [6.9, 13.0, 0.1] } as const;
/** window with a thin brown edge, white lugs and a level cap; `gable` over two of them */
const lobWindow = (gable: boolean) => (t: Part): void => {
  const m = LOB.trim, e = LOB.edge, h = 0.58;
  for (const [lo, hi] of [[4.95, 7.15], [8.98, 11.05], [12.58, 14.55], [16.05, 17.4]]) { for (const s of both) t.box(e, s * (h + 0.035) - 0.035, s * (h + 0.035) + 0.035, lo, hi, -0.05, 0.03); t.box(e, -h - 0.07, h + 0.07, hi, hi + 0.07, -0.05, 0.03); }
  t.box(m, -h - 0.28, h + 0.28, 7.28, 7.62, 0, 0.06); for (const s of both) t.box(m, s * (h + 0.16) - 0.13, s * (h + 0.16) + 0.13, 7.0, 7.74, 0, 0.09);
  for (const [lo, hi, g] of [[8.98, 11.05, gable], [12.58, 14.55, false]] as const) { t.box(m, -h - 0.1, h + 0.1, lo - 0.62, lo - 0.05, 0, 0.05); ledge(t, m, h + 0.2, lo, 0.14); t.box(m, -h - 0.22, h + 0.22, hi + 0.16, hi + 0.52, 0, 0.06); for (const s of both) { t.box(m, s * (h + 0.18) - 0.09, s * (h + 0.18) + 0.09, hi - 0.35, hi + 0.5, 0, 0.09); t.detail(0.06, () => { for (let k = 0; k < 3; k++) t.ball(m, [s * (h + 0.18) - 0.05 + k * 0.05, hi - 0.4, 0.06], [0.022, 0.05, 0.022], 5); }); }
    shelf(t, m, h + 0.36, hi + 0.74, 0.26, 0.24); if (g) { t.prism(m, [[-h - 0.2, hi + 0.74], [h + 0.2, hi + 0.74], [0, hi + 1.06]], 0, 0.1); for (const s of both) { const o: Pt2[] = [[s * (h + 0.36), hi + 0.72], [s * (h + 0.36), hi + 0.84], [0, hi + 1.24], [0, hi + 1.1]]; t.prism(m, s > 0 ? o : o.reverse(), 0, 0.26); } } }
  t.box(m, -h - 0.1, h + 0.1, 15.95, 16.03, 0, 0.08);
};
const lobUpper = (q: Part, key: string, L: number, X: readonly number[], out: readonly [number, number, number], gables: number[]): void => {
  const m = LOB.trim, [a, b, d] = out;
  strips(q, m, L, out, [[0, 4.35], [0.05, 4.37], [0.06, 4.6], [0.16, 4.7], [0.18, 4.86], [0.03, 4.92], [0.03, 4.93], [0, 4.94]]); strips(q, m, L, out, [[0, 7.74], [0.05, 7.76], [0.08, 7.92], [0.2, 8.02], [0.22, 8.14], [0.05, 8.2], [0.05, 8.34], [0, 8.36]]); strips(q, m, L, out, [[0, 15.42], [0.07, 15.45], [0.09, 15.6], [0.17, 15.7], [0.18, 15.8], [0, 15.88]]);
  const g = gables.map((i) => X[i]), on = X.filter((x) => x > a && x < b), off = X.filter((x) => !(x > a && x < b));
  each(q, `${key} plain`, off, lobWindow(false)); const t = new Part(); each(t, `${key} plain`, on.filter((x) => !g.includes(x)), lobWindow(false)); each(t, `${key} gable`, g, lobWindow(true)); q.add(t, 0, 0, d);
  const e = [0, ...X.slice(0, -1).map((x, i) => (x + X[i + 1]) / 2), L]; for (const x of e.slice(1, -1)) { const z = x > a && x < b ? d : 0; for (const s of both) q.box(m, x + s * (x > 0 ? 0.34 : 0) - 0.05, x + s * 0.34 + 0.05, 15.9, 17.62, z, z + 0.03); } q.box(m, 0, L, 17.62, 18.4, 0, 0.03); q.box(m, a, b, 17.62, 18.4, 0, d + 0.03);
};
const lobGround = (q: Part, L: number, X: readonly number[], holes: Hole[]): void => {
  const m = LOB.trim; ground(q, { length: L, top: 4.4, wall: LOB.wall, trim: m, foot: [0.5, 0.06, LOB.foot], course: 0, holes }); q.box(m, 0, L, 4.02, 4.36, 0, 0.04);
  const e = [0.3, ...X.slice(0, -1).map((x, i) => (x + X[i + 1]) / 2), L - 0.3]; for (const x of e) { if (holes.some((h) => Math.abs(h.x - x) < h.w / 2 + 0.25)) continue; q.box(m, x - 0.16, x + 0.16, 0.5, 4.05, 0, 0.05); }
};
const lobSquare = from((q) => {
  const { square: L, axes: X, out } = LOB, stone = '#a3917d', arch = (i: number, as: Hole['as'], kind: Hole['kind']): Hole => ({ x: X[i], w: i > 6 ? 1.3 : 1.6, lo: as === 'glazed' ? 0.12 : 0.55, hi: 3.4, arch: true, as, kind, m: 'sash#3a3a3b', ring: 0.2, out: 0.05, wedge: 0 });
  lobGround(q, L, X, [arch(0, 'shop', 'art'), arch(1, 'glazed', 'art'), arch(2, 'shop', 'art'), { x: X[3], w: 1.9, lo: -1, hi: 3.45, arch: true, as: 'door', m: 'sash#3a2a22', ring: 0.16, out: 0.24, light: 'wood' }, arch(4, 'shop', 'home'), arch(5, 'glazed', 'home'), arch(6, 'shop', 'fashion'), arch(7, 'shop', 'shoes'), arch(8, 'glazed', 'jewelry'), arch(9, 'shop', 'jewelry')]);
  // sandstone gate: two broad piers, plain beam, cornice
  { const x = X[3], z = 0.12; for (const s of both) { q.box(stone, x + s * 1.42 - 0.36, x + s * 1.42 + 0.36, -1, 3.75, 0, z + 0.12); q.box(stone, x + s * 1.42 - 0.42, x + s * 1.42 + 0.42, -1, 0.6, 0, z + 0.18); q.box(stone, x + s * 1.42 - 0.42, x + s * 1.42 + 0.42, 2.45, 2.6, 0, z + 0.18); guard(q, x + s * 1.35, 0.45); } q.box(stone, x - 1.8, x + 1.8, 3.62, 4.45, 0, z + 0.12); panel(q, stone, x - 1.6, x - 0.4, 3.85, 4.3, z + 0.12, 0.05, 0.03); panel(q, stone, x + 0.4, x + 1.6, 3.85, 4.3, z + 0.12, 0.05, 0.03); q.run([[x - 1.9, 0], [x - 1.9, 0.3], [x + 1.9, 0.3], [x + 1.9, 0]], [[0, 4.42], [0.08, 4.46], [0.2, 4.6], [0.22, 4.74], [-0.2, 4.8]], stone); number(q, x, 4.08, '3', '#e6e2d8', z + 0.14); }
  lobUpper(q, 'lob', L, X, out, [3, 6]);
  // black hood of canvas, red board of the jeweller, memorial tablets at the corner
  { const x = X[6], r = 1.15, n = 8, k = 6; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const at = (u: number, v: number): [number, number, number] => { const t = Math.PI * (1 - u / n), f = (v / k) * (Math.PI / 2); return [x + Math.cos(t) * r * Math.sin(f), 2.75 + 1.05 * Math.cos(f), 0.05 + Math.sin(t) * r * Math.sin(f)]; }; q.quad(i % 2 ? '#1b1b1d' : '#232326', at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)); } }
  { const a = X[8] - 1.2, b = L - 0.35; q.box('#b8202c', a, b, 3.55, 4.55, 0.05, 0.24); letters(q, '#f2e4da', 'stein design', a + 0.85, 4.05, 0.34, 0.245, 1.4, 0.015, false); letters(q, '#f2e4da', 'Kreatives Schmuckdesign', (a + b) / 2 + 0.7, 4.12, 0.2, 0.245, b - a - 1.9, 0.01, false); letters(q, '#f2e4da', 'Edelsteine - Schmuck - Perlen', (a + b) / 2 + 0.7, 3.74, 0.17, 0.245, b - a - 1.9, 0.01, false); }
  q.box('#a9a59c', 0.55, 1.55, 5.7, 6.45, 0, 0.04); q.detail(0.03, () => { for (let k = 0; k < 6; k++) q.box('#77736b', 0.65, 1.45, 5.8 + k * 0.1, 5.82 + k * 0.1, 0.04, 0.045); }); { const o: Pt2[] = Array.from({ length: 18 }, (_, i): Pt2 => [0.95 + Math.cos((i * Math.PI) / 9) * 0.27, 1.95 + Math.sin((i * Math.PI) / 9) * 0.36]); q.prism('metal#37312b', o, 0, 0.06); }
});
const lobSide = from((q) => {
  const { side: L, axesS: X, outS } = LOB, wood = 'sash#3b2418';
  lobGround(q, L, X, [0, 1, 2, 3, 4, 5, 6].map((i): Hole => (i > 1 && i < 4 ? { x: X[i], w: 1.7, lo: 0.12, hi: 3.3, as: i === 3 ? 'glazed' : 'shop', kind: 'jewelry', m: wood, ring: 0.12, out: 0.08 } : { x: X[i], w: 1.55, lo: i === 5 ? 0.12 : 0.55, hi: 3.4, arch: true, as: i === 5 ? 'glazed' : 'shop', kind: 'art', m: 'sash#3a3a3b', ring: 0.2, out: 0.05 })));
  q.box(wood, X[2] - 1.1, X[3] + 1.1, 3.42, 4.15, 0, 0.16); letters(q, GOLD, 'STUDIO ELISABETH HABIG', (X[2] + X[3]) / 2, 3.79, 0.26, 0.165, 4.2, 0.015, true); lobUpper(q, 'lob', L, X, outS, [3]);
});

// ---------------------------------------------------------------- Spiegelgasse 23

export const TWE = { wall: '#d6cab2', trim: '#d0c3aa', foot: '#c6b79c', sash: 'sash#e4e0d4', length: 22.14, axes: evenly(22.14, 7, 2.1) } as const;
const tweWindow = (t: Part): void => {
  const m = TWE.trim, h = 0.6;
  for (const [lo, hi, w] of [[5.98, 8.08, 0.2], [9.78, 11.88, 0.18], [13.08, 15.1, 0.15], [16.35, 18.15, 0.13]]) panel(t, m, -h - w, h + w, lo, hi + w, 0, w, 0.08);
  t.box(m, -h - 0.42, h + 0.42, 5.84, 5.98, 0, 0.2); for (const s of both) { t.box(m, s * (h + 0.28) - 0.07, s * (h + 0.28) + 0.07, 6.0, 8.2, 0, 0.05); scroll(t, m, s * (h + 0.3), 8.0, 8.75, 0, 0.17, 0.26); t.detail(0.08, () => leaf(t, m, [s * (h + 0.3), 8.1], [s * (h + 0.3), 7.75], 0.15, 0.03, 0.05, 0, true)); }
  // bowed hood, gable, level hood
  t.box(m, -h - 0.4, h + 0.4, 8.72, 8.86, 0, 0.36); { const n = 12, arc = Array.from({ length: n + 1 }, (_, i): Pt2 => { const u = 1 - (2 * i) / n; return [u * (h + 0.44), 8.84 + 0.4 * (1 - u * u)]; }); t.prism(m, [...arc, [-h - 0.44, 8.82], [h + 0.44, 8.82]], 0, 0.08); for (let i = 0; i < n; i++) t.prism(m, [arc[i + 1], arc[i], [arc[i][0], arc[i][1] + 0.13], [arc[i + 1][0], arc[i + 1][1] + 0.13]], 0, 0.42); }
  ledge(t, m, h + 0.34, 9.78, 0.2); for (const s of both) { scroll(t, m, s * (h + 0.24), 11.75, 12.4, 0, 0.15, 0.24); const o: Pt2[] = [[s * (h + 0.44), 12.4], [s * (h + 0.44), 12.52], [0, 13.0], [0, 12.86]]; t.prism(m, s > 0 ? o : o.reverse(), 0, 0.38); } t.box(m, -h - 0.42, h + 0.42, 12.36, 12.46, 0, 0.34); t.prism(m, [[-h - 0.3, 12.44], [h + 0.3, 12.44], [0, 12.86]], 0, 0.08);
  ledge(t, m, h + 0.3, 13.08, 0.18); for (const s of both) scroll(t, m, s * (h + 0.2), 14.98, 15.62, 0, 0.14, 0.22); t.box(m, -h - 0.1, h + 0.1, 15.25, 15.6, 0, 0.04); shelf(t, m, h + 0.4, 15.9, 0.32, 0.26); ledge(t, m, h + 0.22, 16.35, 0.14);
};
const twenty3 = from((q) => {
  const { length: L, axes: X, wall, trim: m, foot } = TWE, wood = 'sash#9a5a22', C = X[3];
  ground(q, { length: L, top: 5.45, wall, trim: m, foot: [0.8, 0.06, foot], course: 0.5, len: 99, deep: 0.035, holes: [{ x: X[0], w: 1.35, lo: 1.15, hi: 2.95, as: 'shop', kind: 'food', m: wood, ring: 0 }, { x: X[1], w: 1.3, lo: 0.12, hi: 2.95, as: 'glazed', kind: 'food', m: wood, ring: 0.1, out: 0.05 }, { x: X[2] + 0.05, w: 2.1, lo: 0.35, hi: 3.6, as: 'none' }, { x: C, w: 1.95, lo: -1, hi: 4.3, arch: true, as: 'door', m: 'sash#3a251b', ring: 0.16, out: 0.08, light: 'wood', wedge: 0.4 }, { x: (X[4] + X[6]) / 2 + 0.35, w: 7.2, lo: -1, hi: 3.35, as: 'none' }] });
  q.box(wood, X[0] - 0.68, X[0] + 0.68, 0.3, 1.15, -0.2, 0.1); q.detail(0.05, () => { for (let k = 0; k < 8; k++) q.box('sash#7f4819', X[0] - 0.62, X[0] + 0.62, 0.36 + k * 0.1, 0.39 + k * 0.1, 0.1, 0.115); }); letters(q, '#e9dcc4', 'Gragger & Cie', X[0], 1.25, 0.14, -0.12, 1.0, 0.01, true);
  q.run([[0, 0], [C - 1.35, 0]], [[0, 3.3], [0.06, 3.33], [0.08, 3.46], [0.18, 3.56], [0.18, 3.66], [0, 3.74]], m); q.run([[C + 1.35, 0], [L, 0]], [[0, 3.3], [0.06, 3.33], [0.08, 3.46], [0.18, 3.56], [0.18, 3.66], [0, 3.74]], m);
  for (const i of [0, 2, 4, 6]) { panel(q, m, X[i] - 0.62, X[i] + 0.62, 3.95, 5.1, 0, 0.06, 0.04); q.box(wall, X[i] - 0.56, X[i] + 0.56, 4.01, 5.04, 0, 0.04); }
  // lunettes with a fan of iron over the shop doors
  for (const i of [1, 5]) { const x = X[i]; q.pane({ x, w: 1.5, lo: 3.78, hi: 4.53, arch: true }, 0.05, 'sash#3a2a20', 1, 0, 0.05, GLASS); q.arc(m, x, 3.78, 0.75, 0.95, 0, 0.1, 0, Math.PI, 20); q.detail(0.05, () => { for (let k = 1; k < 10; k++) { const t = (k * Math.PI) / 10; q.limb('iron#241d18', [x + Math.cos(t) * 0.18, 3.8 + Math.sin(t) * 0.18, 0.08], [x + Math.cos(t) * 0.73, 3.8 + Math.sin(t) * 0.73, 0.08], 0.012, 0.012, 4); } q.arc('iron#241d18', x, 3.8, 0.46, 0.5, 0.06, 0.1, 0, Math.PI, 14); q.arc('iron#241d18', x, 3.8, 0.14, 0.2, 0.06, 0.1, 0, Math.PI, 10); }); for (let k = 0; k < 9; k++) { const t = ((k + 0.5) * Math.PI) / 9, c = Math.cos(t), s = Math.sin(t); q.prism(wall, [[x + c * 0.96 + s * 0.13, 3.78 + s * 0.96 - c * 0.13], [x + c * 1.36 + s * 0.17, 3.78 + s * 1.36 - c * 0.17], [x + c * 1.36 - s * 0.17, 3.78 + s * 1.36 + c * 0.17], [x + c * 0.96 - s * 0.13, 3.78 + s * 0.96 + c * 0.13]], 0, 0.07); } }
  // wreath of leaves and a leaf key over the house door
  q.detail(0.12, () => { for (const s of both) for (let k = 0; k < 6; k++) { const t = 0.35 + k * 0.2, c = Math.cos(t), n = Math.sin(t), c1 = Math.cos(t + 0.24), n1 = Math.sin(t + 0.24); leaf(q, m, [C + s * c * 1.24, 3.33 + n * 1.24], [C + s * c1 * 1.24, 3.33 + n1 * 1.24], 0.3, 0.1, 0.09, 0, true); } }); scroll(q, m, C, 4.28, 4.85, 0.06, 0.26, 0.3); number(q, C - 0.02, 3.5, '23', '#e4e0d4', -0.1);
  // show case with a gilt frame, long glass front on the right
  { const a = X[2] - 1.0, b = X[2] + 1.1; q.box('#5e2f2d', a - 0.07, b + 0.07, 0.2, 0.42, 0, 0.2); q.shop('antiques', a, b, 0.42, 3.55, 0.12, { frame: 'metal#8f7a43' }); for (const x of [a, b]) q.box('metal#8f7a43', x - 0.06, x + 0.06, 0.4, 3.62, 0, 0.18); q.box('metal#8f7a43', a, b, 2.62, 2.72, 0.1, 0.18); q.box('metal#8f7a43', a - 0.06, b + 0.06, 3.55, 3.68, 0, 0.2); }
  { const a = X[4] - 0.75, b = X[6] + 1.45, n = 5, w = (b - a) / n; q.box('#9a9488', a, b, -1, 0.35, 0, 0.12); for (let i = 0; i < n; i++) q.shop('home', a + i * w + 0.03, a + (i + 1) * w - 0.03, i === 2 ? 0.12 : 0.35, 3.3, 0.1, { frame: 'metal#8b8d8c', unit: [a, b], door: i === 2 }); q.box('metal#8b8d8c', a, b, 3.26, 3.36, 0, 0.16); q.box('#2b2724', a + 0.1, a + 1.1, 2.95, 3.22, 0.13, 0.17); letters(q, '#d9d3c4', 'KOMODER', a + 0.6, 3.085, 0.13, 0.175, 0.9, 0.005, true); }
  for (const s of both) guard(q, C + s * 1.2, 0.2);
  q.run([[0, 0], [L, 0]], [[0, 5.38], [0.06, 5.42], [0.08, 5.54], [0.2, 5.66], [0.24, 5.84], [0, 5.92]], m); q.run([[0, 0], [L, 0]], [[0, 9.4], [0.05, 9.43], [0.09, 9.55], [0, 9.6]], m); each(q, 'twenty3', [...X], tweWindow);
});

// ---------------------------------------------------------------- Spiegelgasse 21, of about 1905

export const PRA = { wall: '#dbd2b8', trim: '#d9cfb3', stone: '#9b948a', sash: 'sash#e2ded2', length: 29.84, pairs: [4.6, 6.7, 9.5, 11.6, 18.24, 20.34, 23.14, 25.24], ends: [2.05, 27.79], mid: 14.92 } as const;
/** three stems with drops at their ends, the sign of this house; hangs from y down */
const stems = (t: Part, m: Mat, x: number, y: number, h: number): void => t.detail(0.06, () => { for (const [e, l] of [[-0.1, 0.72], [0, 1], [0.1, 0.72]]) { t.limb(m, [x + e, y, 0.03], [x + e, y - h * l, 0.03], 0.022, 0.02, 5); t.ball(m, [x + e, y - h * l - 0.05, 0.04], [0.045, 0.07, 0.04], 6); } });
const praWindow = (t: Part): void => {
  const m = PRA.trim, h = 0.56;
  for (const [lo, hi] of [[8.75, 11.05], [12.6, 14.8], [16.4, 18.45]]) { panel(t, m, -h - 0.1, h + 0.1, lo, hi + 0.1, 0, 0.1, 0.05); ledge(t, m, h + 0.24, lo, 0.18); }
  t.box(m, -h - 0.2, h + 0.2, 11.18, 11.28, 0, 0.16); for (const s of both) { scroll(t, m, s * (h + 0.22), 10.95, 11.75, 0, 0.14, 0.2); stems(t, m, s * (h + 0.22), 10.95, 0.55); }
  t.box(m, -h - 0.16, h + 0.16, 14.92, 15.0, 0, 0.12); t.detail(0.1, () => { t.arc(m, 0, 14.98, 0.26, 0.36, 0, 0.07, 0, Math.PI, 12); for (const s of both) { t.arc(m, s * 0.44, 15.08, 0.08, 0.14, 0, 0.07, 0, Math.PI * 2, 10); } rosette(t, m, 0, 15.08, 0.02, 0.14); }); t.box(m, -h - 0.24, h + 0.24, 18.7, 18.84, 0, 0.18); for (const s of both) scroll(t, m, s * (h + 0.2), 18.3, 18.72, 0, 0.11, 0.14);
};
/** pier between the pairs: fluted, face with long hair at the top, stalks with tassels below */
const praPier = (t: Part): void => {
  const m = PRA.trim; t.box(PRA.wall, -0.42, 0.42, 8.4, 20.2, 0, 0.1); t.box(m, -0.5, 0.5, 11.9, 12.05, 0, 0.18); t.box(m, -0.5, 0.5, 19.0, 19.15, 0, 0.18);
  t.detail(0.1, () => { for (const s of both) { t.arc(m, s * 0.16, 11.45, 0.07, 0.15, 0.1, 0.17, 0, Math.PI * 2, 10); t.box(m, s * 0.16 - 0.02, s * 0.16 + 0.02, 10.4, 11.32, 0.1, 0.14); t.arc(m, s * 0.1, 10.35, 0.05, 0.1, 0.1, 0.15, 0, Math.PI * 2, 8); } for (const e of [-0.1, 0, 0.1]) t.box(m, e - 0.018, e + 0.018, 9.55 + Math.abs(e), 10.3, 0.1, 0.14); leaf(t, m, [-0.05, 8.65], [-0.32, 9.0], 0.2, 0.1, 0.07, 0.1, true); leaf(t, m, [0.05, 8.65], [0.32, 9.0], 0.2, 0.1, 0.07, -0.1, true); });
  t.detail(0.08, () => { for (const e of [-0.24, -0.08, 0.08, 0.24]) t.box(m, e - 0.03, e + 0.03, 13.2, 15.6, 0.1, 0.13); }); t.detail(0.1, () => { for (const s of both) for (let k = 0; k < 3; k++) leaf(t, m, [s * 0.04, 18.7 - k * 0.42], [s * 0.34, 18.45 - k * 0.42], 0.26, 0.1, 0.08, s * 0.08, true); });
  mask(t, m, 0, 21.55, 0.06, 0.72); t.detail(0.1, () => { for (const s of both) { for (let k = 0; k < 4; k++) t.limb(m, [s * (0.2 + k * 0.05), 21.85 - k * 0.05, 0.08], [s * (0.34 + k * 0.03), 20.85 - k * 0.12, 0.07], 0.05, 0.03, 5); rosette(t, m, s * 0.34, 21.95, 0.06, 0.14); } });
};
const prause = from((q) => {
  const { length: L, wall, trim: m, stone, mid: C, pairs: P, ends: E } = PRA, unit = [[0.45, 3.35], [4.0, 7.6], [8.4, 12.6], [13.6, 16.25], [17.15, 21.55], [22.45, 26.4], [26.95, 29.45]] as const;
  ground(q, { length: L, top: 4.4, wall: stone, trim: stone, foot: [0.3, 0.03, '#85807a'], course: 0, holes: unit.map(([a, b], i): Hole => ({ x: (a + b) / 2, w: b - a, open: i === 3, lo: i === 3 ? -1 : i % 2 ? 0.12 : 0.35, hi: i === 3 ? 3.9 : i === 4 ? 3.35 : 3.05, as: i === 3 ? 'none' : i % 2 ? 'glazed' : 'shop', kind: (['art', 'home', 'art', 'art', 'home', 'home', 'generic'] as const)[i], m: i === 5 ? 'sash#4a3323' : 'sash#4d4a47', ring: 0 })) });
  const board = (i: number, bg: Mat, ink: Mat, s: string, h = 0.4, y0 = 3.05, y1 = 3.75): void => { const [a, b] = unit[i]; q.box(bg, a, b, y0, y1, 0, 0.1); letters(q, ink, s, (a + b) / 2, (y0 + y1) / 2, h, 0.105, b - a - 0.4, 0.03, false); };
  board(0, '#6c2430', '#d9c9a0', 'Alte Kunst', 0.34); board(1, stone, '#c9b05e', 'LAMPEN-BOUTIQUE', 0.36); board(2, '#8d8b88', '#d8d5ce', 'GALERIE KONZETT', 0.22); board(5, 'metal#b58a2c', '#2b1d10', 'PRAUSE', 0.46, 2.78, 3.32); board(6, '#6b6863', '#ddd8cc', 'GALERIE KAIBLINGER', 0.24);
  { const [a, b] = unit[5]; for (let k = 0; k < 3; k++) q.box('#c8b84a', a + 0.05 + (k * (b - a)) / 3, a + ((k + 1) * (b - a)) / 3 - 0.05, 3.36, 4.05, 0, 0.04); }
  // white board with trees of squares over the frame maker's shop
  { const [a, b] = unit[4]; q.box('#e7e4dc', a - 0.25, b + 0.25, 3.35, 4.55, 0, 0.12); for (const x of [a - 0.12, b + 0.12]) q.box('#e7e4dc', x - 0.13, x + 0.13, 0.2, 3.4, 0, 0.12); panel(q, '#e7e4dc', a - 0.25, b + 0.25, 3.35, 4.55, 0.12, 0.1, 0.04); const blue = '#2a2f63', c = (a + b) / 2; letters(q, blue, 'DENK', c, 3.82, 0.44, 0.125, 1.5, 0.02, false); letters(q, blue, 'GLAS', a + 0.75, 4.24, 0.26, 0.125, 0.9, 0.02, false); letters(q, blue, 'RAHMEN', b - 0.85, 4.24, 0.26, 0.125, 1.4, 0.02, false);
    q.detail(0.05, () => { for (const s of both) { const x = c + s * 1.65; for (const [u, v] of [[0, 3.7], [0.26, 3.86], [-0.2, 3.92], [0.12, 3.52]]) { q.box(blue, x + s * u - 0.07, x + s * u + 0.07, v - 0.07, v + 0.07, 0.12, 0.14); q.limb('#b98f2f', [c + s * 0.95, 3.46, 0.13], [x + s * u, v - 0.06, 0.13], 0.012, 0.01, 4); } } }); }
  // house door of wrought iron
  { const [a, b] = unit[3], iron = 'iron#26262a'; q.flat('#2c2c2c', a, b, -0.5, 3.9, -0.25); for (const x of [a, C, b]) q.box(iron, x - 0.05, x + 0.05, 0, 3.9, -0.2, -0.1); q.box(iron, a, b, 2.75, 2.87, -0.2, -0.1); q.box(iron, a, b, 0, 0.35, -0.2, -0.1); q.detail(0.08, () => { for (const [u, v] of [[a, C], [C, b]]) { scrollwork(q, iron, u + 0.08, v - 0.08, 0.4, 1.5, -0.15, 0.5); scrollwork(q, iron, u + 0.08, v - 0.08, 1.55, 2.7, -0.15, 0.5); scrollwork(q, iron, u + 0.08, v - 0.08, 2.9, 3.85, -0.15, 0.45); } }); number(q, C, 2.6, '21', '#e6e3da', -0.1); }
  q.run([[0, 0], [16.85, 0]], [[0, 3.95], [0.1, 4.0], [0.14, 4.2], [0.24, 4.3], [0, 4.42]], stone); q.run([[21.85, 0], [L, 0]], [[0, 3.95], [0.1, 4.0], [0.14, 4.2], [0.24, 4.3], [0, 4.42]], stone);
  // storey over the shops: broad lights in sunk piers
  for (const x of [3.65, 8.05, 12.95, 16.9, 21.85, 26.3]) { panel(q, m, x - 0.26, x + 0.26, 4.6, 7.5, 0, 0.05, 0.03); }
  q.run([[0, 0], [L, 0]], [[0, 7.72], [0.06, 7.75], [0.08, 7.86], [0, 7.9]], m); q.run([[0, 0], [L, 0]], [[0, 8.12], [0.06, 8.15], [0.1, 8.3], [0.22, 8.4], [0, 8.52]], m); q.detail(0.08, () => { for (const x of [5.65, 10.55, C, 19.3, 24.2]) for (let k = 0; k < 4; k++) q.box(m, x - 0.6, x + 0.6, 7.93 + k * 0.05, 7.95 + k * 0.05, 0, 0.03); });
  each(q, 'prause', [...P], praWindow); each(q, 'prause mid', [C - 0.62, C + 0.62], (t) => { panel(t, m, -0.52, 0.52, 12.6, 14.9, 0, 0.08, 0.05); });
  { const t = new Part(); panel(t, m, -0.7, 0.7, 8.75, 11.15, 0, 0.1, 0.05); ledge(t, m, 0.86, 8.75, 0.18); shelf(t, m, 0.9, 11.4, 0.2, 0.2); for (const s of both) { scroll(t, m, s * 0.84, 11.1, 11.9, 0, 0.14, 0.2); stems(t, m, s * 0.84, 11.05, 0.55); } panel(t, m, -0.68, 0.68, 16.4, 18.55, 0, 0.1, 0.05); ledge(t, m, 0.85, 16.4, 0.18); shelf(t, m, 0.88, 18.86, 0.2, 0.18); ledge(t, m, 1.25, 12.6, 0.14); q.add(t, C, 0, 0); }
  each(q, 'prause pier', [8.05, 21.79], praPier);
  // roundels with hanging stems between the two windows of a pair
  each(q, 'prause mark', [5.65, 10.55, 19.29, 24.19], (t) => { t.detail(0.1, () => { t.arc(m, 0, 15.35, 0.3, 0.36, 0, 0.06, 0, Math.PI * 2, 18); stems(t, m, 0, 15.3, 1.3); for (const s of both) { t.arc(m, s * 0.3, 19.35, 0.1, 0.17, 0, 0.06, 0, Math.PI * 2, 10); leaf(t, m, [s * 0.12, 19.3], [s * 0.85, 19.45], 0.22, 0.02, 0.07, s * 0.1, true); } }); t.run([[-1.8, 0], [1.8, 0]], [[0, 15.92], [0.1, 15.96], [0.14, 16.08], [0, 16.16]], m); t.box(m, -0.78, 0.78, 20.5, 20.62, 0, 0.12); t.box(m, -1.0, 1.0, 20.5, 20.62, 0, 0.08); });
  // round-cornered bays at both ends
  for (const x of E) { const w = 1.45, r = 0.45, d = 0.5, path: Pt2[] = [[-w, 0], [-w, 0.05]]; for (let k = 0; k <= 4; k++) { const t = Math.PI - (k * Math.PI) / 8; path.push([-w + r + Math.cos(t) * r, d - r + Math.sin(t) * r]); } const full: Pt2[] = [...path, ...path.slice().reverse().map(([u, z]): Pt2 => [-u, z])], t = new Part();
    for (let i = 0; i + 1 < full.length; i++) { const [a, b] = [full[i], full[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.02) continue; t.on(a, b, (p) => { if (l > 1) { for (const [lo, hi, y0, y1] of [[8.85, 11.05, 8.5, 12.0], [12.7, 14.8, 12.0, 15.8], [16.4, 18.45, 15.8, 19.4]]) { p.wall(wall, 0, l, y0, y1, [{ x: l / 2, w: 1.15, lo, hi }], 0, 0.14); p.casement({ x: l / 2, w: 1.15, lo, hi }, -0.12, PRA.sash, 2, 2, GLASS); panel(p, m, l / 2 - 0.68, l / 2 + 0.68, lo, hi + 0.1, 0, 0.1, 0.05); } } else p.flat(wall, 0, l, 8.5, 19.4, 0); }); }
    for (const [y, h] of [[8.42, 0.22], [12.05, 0.2], [15.85, 0.2], [19.3, 0.3]]) t.run(full, [[0, y], [0.06, y + 0.03], [0.1, y + h * 0.6], [0.16, y + h], [0, y + h + 0.06]], m); t.volume(full, 8.4, 8.5, m, m); t.volume(full, 19.3, 19.42, m, m); for (const s of both) scroll(t, m, s * 1.0, 7.75, 8.45, 0, 0.3, 0.46);
    for (const s of both) stems(t, m, s * 0.95, 11.6, 0.6); q.add(t, x, 0, 0); }
  // blue and white sign of the furniture shop, grey one of the gallery
  { const x = 26.65; q.box('#2d3f93', x - 0.12, x + 0.12, 4.75, 6.85, 0.3, 1.45); for (const e of both) { const z = e * 0.125; q.on([x + z, 0.875 + e * 0.5], [x + z, 0.875 - e * 0.5], (t) => { t.box('#e2e0d8', 0.0, 1.0, 4.9, 6.7, 0, 0.012); letters(t, '#2d3f93', 'PRAUSE', 0.5, 5.95, 0.26, 0.013, 0.85, 0.01, true); letters(t, '#2d3f93', 'WOHNKLASSIK', 0.5, 5.68, 0.16, 0.013, 0.85, 0.01, true); letters(t, '#2d3f93', 'WIEN', 0.5, 5.28, 0.18, 0.013, 0.6, 0.01, true); t.arc('#2d3f93', 0.5, 5.28, 0.3, 0.33, 0.01, 0.02, 0, Math.PI * 2, 20); }); } for (const y of [5.0, 6.6]) q.box('metal#6d7072', x - 0.03, x + 0.03, y, y + 0.06, 0, 0.32); }
  { const x = 12.95; q.box('#85837f', x - 0.08, x + 0.08, 4.3, 5.5, 0.25, 1.35); for (const e of both) q.on([x + e * 0.085, 0.8 + e * 0.5], [x + e * 0.085, 0.8 - e * 0.5], (t) => letters(t, '#d9d6cf', 'KONZETT', 0.5, 5.1, 0.18, 0, 0.85, 0.01, false)); for (const y of [4.45, 5.3]) q.box('metal#6d7072', x - 0.03, x + 0.03, y, y + 0.06, 0, 0.27); }
});

export const upper = { spiegelLobSquare: lobSquare, spiegelLobSide: lobSide, spiegelTwenty3: twenty3, spiegelPrause: prause };

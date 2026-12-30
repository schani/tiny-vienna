import { Part, type V3 } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { curl } from './boersegasseF';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, cellar, consoles, depth, drums, field, house, IRON, passageDoor, planes, run, shelf, type Band, type Side, type Storey } from './rathausKit';
import { ionicCap, parapet, type Dress } from './textilKit';

/** Liebiggasse 5, once the ministry of agriculture: long, plain and white, thin grooves, a strong ledge on brackets in the middle; before the gate a slab on four columns in drums of sandstone. */
export const S = 'liebig';
const M = { wall: '#d6d6d1', trim: '#dadad5', shade: '#b4b3ad', groove: '#bdbcb6', stone: '#c9bda8', foot: '#c4c2ba', sash: 'sash#dcdcd8', wood: 'sash#5a3423', gate: 'sash#4a4d4e', roof: 'slate#60656a' };
const LN = 53.2, LW = 33.6, LE = 33.5, C = 26.38;
const XN = [3.5, ...run(8.75, 20.35, 5), 23.25, C, 29.5, ...run(32.4, 43.95, 5), 49.35], XE = [3.5, 8.2, 11.6, 15.5, 19.4, 22.7, 30.0], XW = [3.9, ...run(8.7, 31.9, 9)];
const EAR = { f: [0.2, 0.05] as [number, number] };
const D2: Dress = { h: 0.56, lo: 7.66, hi: 9.75, ...EAR }, D3: Dress = { h: 0.56, lo: 12.06, hi: 14.55, ...EAR }, D4: Dress = { h: 0.55, lo: 16.9, hi: 18.8, ...EAR };
/** one of the two gables beside the middle: long scrolls, arms on a shield */
const GABLE: Dress = { h: 0.56, lo: 12.06, hi: 14.55, f: [0.3, 0.09], con: 0.86, top: 15.42, out: 0.46, rise: 0.82, eave: 1.3, stand: 1.0, field: M.shade };

const arms = (t: Part, y: number, k: number, z: number): void => { const m = M.trim; t.ball(m, [0, y, z], [0.24 * k, 0.32 * k, 0.1], 10); t.box(m, -0.16 * k, 0.16 * k, y + 0.3 * k, y + 0.42 * k, z, z + 0.12); t.detail(0.07, () => { for (const s of [-1, 1] as const) { leaf(t, m, [s * 0.2 * k, y - 0.2 * k], [s * 0.44 * k, y + 0.26 * k], 0.24 * k, z, 0.08, s * 0.06, true); curl(t, s * 0.36 * k, y - 0.26 * k, z, 0.12 * k, s, 0.06, 1.3, m); } for (let i = -1; i < 2; i++) t.ball(m, [i * 0.12 * k, y + 0.48 * k, z + 0.06], [0.05, 0.07, 0.05], 5); }); };
const LOW: Band = { h: 0.47, d: 0.03, gap: 0.028, m: M.wall, dark: M.groove, y: [0.5, 6.2] };
/** what all three fronts have: ears of the frames, sills, brackets of the ledge, brackets under the eaves, quoins of the corner rooms */
const common = (q: Part, side: () => Side, L: number, ends: Array<[number, number]>): void => {
  const z = (x: number): number => depth(side(), x), m = M.trim, xs = side().xs;
  for (const x of xs) stamp(q, 'liebig ears', x, 0, z(x), (t) => { for (const [lo, hi] of [[3.2, 5.55], [7.66, 9.75], [12.06, 14.55], [16.9, 18.8]]) { for (const s of [-1, 1]) t.box(m, s * 0.8 - 0.07, s * 0.8 + 0.07, hi - 0.18, hi + 0.2, 0, 0.05); t.run([[-0.88, 0], [0.88, 0]], [[0, hi + 0.18], [0.06, hi + 0.2], [0.09, hi + 0.26], [0, hi + 0.28]], m); void lo; } });
  shelf(q, m, xs.filter((x) => L !== LN || x < 22 || x > 31), 0.94, 3.2, { z, d: 0.22, h: 0.18, con: 0 }); shelf(q, m, xs, 0.94, 16.88, { z, d: 0.32, h: 0.36, con: 0 });
  for (const [a, b, d] of planes(side())) for (const [u, v] of L === LN && a < 1 ? [[a, 21.0], [31.8, b]] : [[a, b]]) q.run([[u, d], [v, d]], [[0, 2.4], [0.08, 2.44], [0.13, 2.56], [0.14, 2.66], [0, 2.7]], m);
  const n = Math.round(L / 0.73), all = Array.from({ length: n }, (_, i) => ((i + 0.5) * L) / n); consoles(q, m, all, { y: [10.42, 10.96], d: 0.4, w: 0.24, z, bare: true });
  for (const [a, b] of ends) for (const u of [a, b - 0.62]) at(q, z((a + b) / 2), (t) => { for (let i = 0; i < 19; i++) { const y = 0.6 + i * 0.52; if (y < 9.6) t.box(m, u, u + 0.62, y, y + 0.44, 0, 0.055); } for (let i = 0; i < 15; i++) t.box(m, u, u + 0.62, 12.16 + i * 0.54, 12.62 + i * 0.54, 0, 0.055); });
};
const middle = (q: Part): void => {
  const m = M.trim;
  // blocks cut to points beside the three windows over the porch
  for (const x of [23.25, C, 29.5]) stamp(q, 'liebig blocks', x, 0, 0, (t) => { for (const s of [-1, 1]) { const c = s * 0.86; t.box(m, c - 0.21, c + 0.21, 7.6, 10.0, 0, 0.09); for (let i = 0; i < 4; i++) { const y = 7.82 + i * 0.62; t.box(m, c - 0.25, c + 0.25, y - 0.15, y + 0.15, 0, 0.16); t.prism(m, [[c - 0.17, y - 0.09], [c + 0.17, y - 0.09], [c, y + 0.1]], 0.16, 0.22); } } });
  for (const x of [23.25, 29.5]) stamp(q, 'liebig gable arms', x, 0, 0, (t) => arms(t, 15.5, 0.92, 0.3));
  // the middle window between two columns, gable broken open round the arms of the state, balusters below
  stamp(q, 'liebig middle', C, 0, 0, (t) => {
    parapet(t, m, -0.86, 0.86, 11.3, 12.0, 0.44, 0.26); for (const s of [-1, 1]) { t.box(m, s * 1.06 - 0.26, s * 1.06 + 0.26, 11.28, 12.0, 0, 0.5); t.box(m, s * 1.06 - 0.31, s * 1.06 + 0.31, 11.96, 12.14, 0, 0.56); t.detail(0.08, () => { t.ball(m, [s * 1.06, 11.66, 0.5], [0.13, 0.16, 0.08], 7); for (const k of [-1, 1]) leaf(t, m, [s * 1.06, 11.5], [s * 1.06 + k * 0.16, 11.84], 0.12, 0.5, 0.05, 0, true); });
      t.box(m, s * 1.06 - 0.24, s * 1.06 + 0.24, 12.14, 12.3, 0, 0.5); t.curve(() => t.lathe(m, [[0.21, 12.3], [0.21, 12.38], [0.17, 12.44], [0.165, 13.2], [0.145, 14.56]], s * 1.06, 0.27, 14)); at(t, 0.08, (u) => ionicCap(u, m, s * 1.06, 14.82, 0.34, 0.34)); }
    t.quad(m, [-0.56, 12.06, 0.02], [-0.56, 12.06, 0.021], [-0.56, 14.5, 0.021], [-0.56, 14.5, 0.02]);
    t.box(m, -1.36, 1.36, 14.82, 15.16, 0, 0.5); t.box(m, -0.3, 0.3, 14.62, 14.82, 0, 0.18); consoles(t, m, run(-1.2, 1.2, 6), { y: [15.14, 15.42], d: 0.66, w: 0.14, bare: true });
    t.run([[-1.4, 0], [-1.4, 0.56], [1.4, 0.56], [1.4, 0]], [[-0.04, 15.36], [0.12, 15.4], [0.16, 15.5], [0.2, 15.58], [-0.6, 15.62]], m); t.box(M.shade, -0.9, 0.9, 15.58, 16.3, 0, 0.12);
    for (const s of [-1, 1] as const) { const A = Array.from({ length: 9 }, (_, k): [number, number] => { const v = k / 8; return [s * (1.56 - 0.98 * v), 15.6 + 0.98 * Math.sin((v * Math.PI) / 2)]; }); for (let k = 0; k < 8; k++) { const g: Array<[number, number]> = [A[k], A[k + 1], [A[k + 1][0], A[k + 1][1] - 0.2], [A[k][0], A[k][1] - (k ? 0.2 : 0.02)]]; t.prism(m, s > 0 ? g : [...g].reverse(), 0, 0.62); } t.arc(m, s * 0.66, 16.42, 0, 0.17, 0, 0.66, 0, Math.PI * 2, 12); }
    arms(t, 16.3, 1.5, 0.42); t.lathe(m, [[0.1, 16.9], [0.16, 16.98], [0.08, 17.08], [0.0, 17.2]], 0, 0.5, 8);
  });
};
const porch = (q: Part): void => {
  const m = M.trim, st = M.stone, X = [22.0, 24.5, 28.3, 30.8], a = 20.95, b = 31.85, d = 1.62;
  for (const x of X) { q.box(st, x - 0.5, x + 0.5, -1, 0.44, 0, 1.52); q.run([[x - 0.5, 0], [x - 0.5, 1.52], [x + 0.5, 1.52], [x + 0.5, 0]], [[0, 0.44], [-0.05, 0.5], [-0.08, 0.56]], st); q.box(st, x - 0.42, x + 0.42, 0.54, 1.28, 0, 1.44); q.prism(st, [[x - 0.26, 0.72], [x + 0.26, 0.72], [x, 1.02]], 1.44, 1.54); q.run([[x - 0.42, 0], [x - 0.42, 1.44], [x + 0.42, 1.44], [x + 0.42, 0]], [[0, 1.26], [0.08, 1.32], [0.1, 1.44], [-0.2, 1.5]], st); drums(q, st, x, 1.02, 0.29, 1.5, 6.56, { course: 0.4, wide: 0.045 }); }
  // slab with a sheet roof that falls to the street
  q.box(m, a + 0.3, b - 0.3, 6.56, 7.2, 0, d - 0.2); q.quad(m, [a + 0.3, 6.56, 0], [b - 0.3, 6.56, 0], [b - 0.3, 6.56, d - 0.2], [a + 0.3, 6.56, d - 0.2], 0.72); q.run([[a + 0.3, 0], [a + 0.3, d - 0.2], [b - 0.3, d - 0.2], [b - 0.3, 0]], [[0, 7.08], [0.1, 7.14], [0.22, 7.24], [0.3, 7.32]], m);
  q.quad(M.roof, [a, 7.33, d + 0.1], [b, 7.33, d + 0.1], [b, 7.62, 0], [a, 7.62, 0]); q.box(M.roof, a - 0.04, b + 0.04, 7.27, 7.35, d + 0.06, d + 0.16); for (const x of [a - 0.02, b + 0.02]) q.tri(M.roof, [x, 7.3, 0], [x, 7.3, d + 0.1], [x, 7.62, 0]);
  for (const x of [a + 0.18, b - 0.18]) { q.limb('metal#8c9092', [x, 7.2, d - 0.2], [x, 6.7, 0.14], 0.05, 0.05, 7); q.limb('metal#8c9092', [x, 6.7, 0.14], [x, 0.1, 0.14], 0.05, 0.05, 7); }
  // gate with the eagle in the iron of its arch
  const w = 2.62, hi = 5.74, r = w / 2, y = hi - r; passageDoor(q, { x: C, w, hi, z: 0, back: -0.62, wall: m, wood: M.wood, lo: -0.3 });
  for (const [e, f, o] of [[0.02, 0.2, 0.05], [0.2, 0.4, 0.11]] as const) q.arc(m, C, y, r + e, r + f, 0, o, 0, Math.PI, 20); for (const s of [-1, 1]) { q.box(m, C + s * (r + 0.2) - 0.2, C + s * (r + 0.2) + 0.2, -0.6, y - 0.24, 0, 0.08); q.box(m, C + s * (r + 0.2) - 0.26, C + s * (r + 0.2) + 0.26, y - 0.24, y, 0, 0.16); }
  q.prism(m, [[C - 0.2, hi - 0.02], [C + 0.2, hi - 0.02], [C + 0.3, 6.5], [C - 0.3, 6.5]], 0, 0.3); q.detail(0.07, () => leaf(q, m, [C, 6.44], [C, 5.8], 0.32, 0.3, 0.07, 0, true));
  q.detail(0.03, () => { for (let k = 0; k < 7; k++) { const g = ((k + 0.5) * Math.PI) / 7; for (const [f, s] of [[0.78, 1], [0.44, -1]] as const) curl(q, C + Math.cos(g) * r * f, y + Math.sin(g) * r * f, -0.5, 0.17, s, 0.03, 1.8, IRON); } });
  // eagle with two heads: body, tail, wings as broad fans of feathers
  at(q, -0.46, (t) => { t.ball(IRON, [C, y + 0.62, 0], [0.13, 0.26, 0.04], 8); t.prism(IRON, [[C - 0.05, y + 0.42], [C - 0.16, y + 0.14], [C + 0.16, y + 0.14], [C + 0.05, y + 0.42]], 0, 0.03); for (const s of [-1, 1]) { t.prism(IRON, s > 0 ? [[C + 0.02, y + 0.8], [C + 0.12, y + 0.8], [C + 0.14, y + 1.0], [C + 0.04, y + 1.02]] : [[C - 0.04, y + 1.02], [C - 0.14, y + 1.0], [C - 0.12, y + 0.8], [C - 0.02, y + 0.8]], 0, 0.03); t.ball(IRON, [C + s * 0.13, y + 1.02, 0.01], [0.08, 0.055, 0.04], 6);
    const W0: Array<[number, number]> = [[0.08, 0.5], [0.3, 0.34], [0.36, 0.46], [0.46, 0.4], [0.5, 0.54], [0.58, 0.52], [0.58, 0.68], [0.64, 0.7], [0.56, 0.98], [0.4, 0.9], [0.24, 0.72], [0.08, 0.76]], w0 = W0.map(([u, v]): [number, number] => [C + s * u, y + v]); for (let i = 1; i + 1 < w0.length; i++) t.tri(IRON, w0[0].concat(0.02) as V3, (s > 0 ? w0[i] : w0[i + 1]).concat(0.02) as V3, (s > 0 ? w0[i + 1] : w0[i]).concat(0.02) as V3); } });
  for (const x of [23.18, 29.6]) stamp(q, 'liebig side arch', x, 0, 0, (t) => {
    for (const [e, f, o] of [[0, 0.16, 0.05], [0.16, 0.32, 0.1]] as const) t.arc(m, 0, 4.24, 0.57 + e, 0.57 + f, 0, o, 0, Math.PI, 14); for (const s of [-1, 1]) t.box(m, s * 0.74 - 0.2, s * 0.74 + 0.2, 4.0, 4.24, 0, 0.13); t.prism(m, [[-0.1, 4.78], [0.1, 4.78], [0.16, 5.24], [-0.16, 5.24]], 0, 0.2); t.box(m, -1.0, 1.0, 5.24, 5.36, 0, 0.12);
    t.box(M.shade, -0.98, 0.98, 5.38, 6.5, 0, 0.02); arms(t, 5.86, 1.15, 0.04); t.detail(0.09, () => { for (const s of [-1, 1] as const) { curl(t, s * 0.66, 5.6, 0.04, 0.18, s, 0.08, 1.4, m); leaf(t, m, [s * 0.4, 5.6], [s * 0.86, 6.14], 0.24, 0.04, 0.08, s * 0.1, true); } });
  });
  bluePlate(q, C, 4.18, 0.0, 'Liebiggasse', '5', 0.36);
};
const G = { top: 6.3, wall: M.wall, trim: M.trim, course: 0, foot: [0.42, 0.06, M.foot] as [number, number, string] };
const wins = (xs: number[]): Hole[] => [...xs.map((x): Hole => ({ x, w: 1.12, lo: 3.2, hi: 5.55, as: 'sash', m: M.sash, ring: 0.18, cols: 2 })), ...cellar(xs, 0.92, 0.34, 1.42)];
const E: Side = { edges: [12, 13, 14, 15, 16], L: LE, xs: XE, band: LOW, out: [[7.61, 25.9, -0.3]], base: [{ ...G, a: 0, b: 7.61, holes: wins([3.5]) }, { ...G, a: 7.61, b: 25.9, z: -0.3, holes: wins(XE.slice(1, 6)) }, { ...G, a: 25.9, b: LE, holes: wins([30.0]) }], more: (q) => { common(q, () => E, LE, [[0, 7.61], [25.9, LE]]); field(q, M.groove, 0.9, 6.7, 1.7, 2.7); bluePlate(q, 32.3, 3.4, 0.07, 'Ebendorferstraße', '', 1.0); } };
const N: Side = {
  edges: Array.from({ length: 19 }, (_, i) => 17 + i), L: LN, xs: XN, band: LOW, out: [[45.6, LN, 0.16]],
  rows: { 2: { own: { 6: { dress: GABLE }, 7: { dress: { h: 0.56, lo: 12.06, hi: 14.55, f: [0.2, 0.06] } }, 8: { dress: GABLE } } } },
  base: [{ ...G, a: 0, b: 45.6, holes: [...wins(XN.filter((x) => (x < 22 || x > 31) && x < 45)), { x: C, w: 2.62, lo: -1.4, hi: 5.74, arch: true, as: 'none', open: true, ring: 0 }, ...[23.18, 29.6].map((x): Hole => ({ x, w: 1.14, lo: 0.0, hi: 4.81, arch: true, as: 'glazed', m: M.gate, ring: 0, kind: 'generic', unit: [x - 1, x + 1] }))] }, { ...G, a: 45.6, b: LN, z: 0.16, holes: wins([49.35]) }],
  more: (q) => { common(q, () => N, LN, [[0, 1.3], [45.6, LN]]); middle(q); porch(q); },
};
const W: Side = { edges: [0, 1, 2], L: LW, xs: XW, band: LOW, out: [[0, 7.63, 0.16]], base: [{ ...G, a: 0, b: 7.63, z: 0.16, holes: wins([3.9]) }, { ...G, a: 7.63, b: LW, holes: wins(XW.slice(1)) }], more: (q) => common(q, () => W, LW, [[0, 7.63]]) };
N.turn = [0, 0.16]; W.turn = [0.16, 0];
const face = { face: 'joints' as const, course: 0.48, len: 0 };
const storeys: Storey[] = [
  { y: [6.3, 10.3], w: 1.12, lo: 7.66, hi: 9.75, dress: D2, ...face }, { y: [10.3, 15.9], w: 1.12, lo: 12.06, hi: 14.55, dress: D3, ...face }, { y: [15.9, 22.4], w: 1.1, lo: 16.9, hi: 18.8, dress: D4, ...face },
];
const members: FrontMember[] = [{ is: 'belt', y: [7.28, 7.66], d: 0.2 }, { is: 'belt', y: [10.02, 10.28], d: 0.14 }, { is: 'belt', y: [10.92, 11.32], d: 0.56 }, { is: 'belt', y: [11.94, 12.06], d: 0.12 }, { is: 'belt', y: [20.3, 20.46], d: 0.1 }, { is: 'cornice', y: [20.9, 22.4], d: 0.95, under: 'none' }];
export const l5 = house(S, 'L5', { id: 'context-1275', photos: ['commons:Liebiggasse 02.JPG', 'commons:Liebiggasse 03.JPG', 'commons:Ebendorferstrasse 7.jpg', 'commons:Rathausstraße 12.JPG'], up: 0, top: 22.4, wall: M.wall, trim: M.trim, sash: M.sash, foot: M.foot, members, storeys, sides: [E, N, W] });

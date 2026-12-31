import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { go, home, ledge, unit } from './marcaurel5';
import { side } from './seitenstettenhof';
import { bands, BLACK, board, type Bow, club, DARK, fifth, fourth, gap, GLASS, hole, ironBalcony, JOINT, joints, LEAD, letters, lightbox, LOW, LU, lunette, mezz, MZ, PALE, pillar3, pillar4, PLINTH, posts, S2, S3, S4, S5, SASH, second, shell, slim, stoneBalcony, street, surround, third, TRIM, WALL, win } from './vorlauf5Parts';
import { cheek, wide } from './wollzeileOdd';
import { acan, knob } from './vorlaufhofParts';

/** Vorlaufstraße 5 and Salzgries 5: one house on the corner in two entries of the city model, nine and seven axes. The last axis of each side stands back a little. See vorlauf5.photos.md. */
export const pieces: Pieces = {};
const V0: Pt = [195.71, -728.78], K: Pt = [193.44, -754.4], Z1: Pt = [174.35, -761.9], VD = unit(V0, K), ZD = unit(K, Z1), LV = 25.72, LZ = 20.51, OUT = 0.2;
const JV = 22.38, JA = 3.02, JB = 16.4, at = (x: number): number => JV - (JV - x) * 1.032;
const VX = [2.42, 4.98, 7.56, 10.17, 12.78, 15.42, 18.08, 20.76].map(at), VC = 23.62, ZX = [4.6, 7.2, 9.82, 12.5, 15.05], ZA = 1.87, ZC = 18.5;
interface Zone { a: number; b: number; xs: number[]; z: number; kinds: string[]; seed: number; quoins: [boolean, boolean]; extra?: number[] }
/** curtains and blinds, storey by storey from the second upwards; on the Vorlaufstraße as in the photograph */
const VZ: Zone = { a: 0, b: JV, xs: VX, z: OUT, kinds: ['uddddddd', 'uududuud', 'udugudcc', 'cccccccc'], seed: 10, quoins: [false, false], extra: [JV - 0.24] }, VE: Zone = { a: JV, b: LV, xs: [VC], z: 0, kinds: ['u', 'u', 'c', 'c'], seed: 40, quoins: [false, true] };
const ZS: Zone = { a: 0, b: JA, xs: [ZA], z: 0, kinds: ['u', 'c', 'u', 'c'], seed: 50, quoins: [true, true] }, ZM: Zone = { a: JA, b: JB, xs: ZX, z: OUT, kinds: ['duddu', 'uuduu', 'ududu', 'ucucu'], seed: 60, quoins: [true, true] }, ZE: Zone = { a: JB, b: LZ, xs: [ZC], z: 0, kinds: ['d', 'u', 'd', 'c'], seed: 80, quoins: [true, true] };

/** the four storeys of one stretch of wall */
const storeys = (whole: Part, o: Zone, noPosts: number[] = []): void => {
  const g = new Part(), { a, b, xs } = o, e = 0.87, S = [S2, S3, S4, S5], Y = [8.5, 12.5, 17.4, 21.5, 26.1];
  S.forEach((s, k) => { g.wall(WALL, a, b, Y[k], Y[k + 1], xs.map((x) => hole(x, s)), 0, 0.27); xs.forEach((x, i) => win(g, x, s, o.kinds[k][i], o.seed + k * 9 + i)); });
  xs.forEach((x, i) => { second(g, x); third(g, x); fourth(g, x); fifth(g, x); for (const s of [-1, 1]) { pillar3(g, x + s * e); pillar4(g, x + s * e); }
    const n = xs[i + 1]; if (n) { gap(g, x + e + 0.2, n - e - 0.2); shell(g, (x + n) / 2, (n - x) / 2 - 0.9); } });
  for (const x of o.extra ?? []) { pillar3(g, x); pillar4(g, x); slim(g, x); }
  const cut = [a, ...xs.flatMap((x) => [x - 0.69, x + 0.69]), b]; for (let i = 0; i < cut.length; i += 2) bands(g, cut[i], cut[i + 1]);
  // joints at the ends
  for (const s of [0, 1]) if (o.quoins[s]) { const x = s ? xs[xs.length - 1] + 1.12 : a, y = s ? b : xs[0] - 1.12; for (const [u, v] of [[13.7, 16.9], [17.8, 21.1], [21.9, 24.0]]) joints(g, x, y, u, v); }
  // parapet under the third storey
  { let x = a; for (const c of xs) { const q = c - 0.58; g.box(WALL, x, q, 12.75, 13.5, 0, 0.13); g.box(WALL, q, c + 0.58, 12.75, 12.98, 0, 0.13); if (!noPosts.includes(c)) posts(g, q + 0.02, c + 0.56, 12.98, 13.5, 0.07); x = c + 0.58; } g.box(WALL, x, b, 12.75, 13.5, 0, 0.13); }
  whole.add(g, 0, 0, o.z);
};
/** blocks under the cornice and the open attic over it, from a to b with an opening over every axis */
const crown = (whole: Part, { a, b, xs, z }: Zone, piers: number[], skip = 0): void => {
  const g = new Part(), n = Math.round((b - a) / 0.55); for (let k = 0; k < n; k++) stamp(g, 'v5 tooth', a + ((k + 0.5) * (b - a)) / n, 0, 0, (q) => { q.box(TRIM, -0.12, 0.12, 25.42, 25.58, 0.1, 0.62); q.box(TRIM, -0.095, 0.095, 25.24, 25.42, 0.1, 0.46, true); });
  g.dentils(TRIM, a + 0.02, b - 0.02, 21.34, 21.4, 0, 0.17, 0.09); g.dentils(TRIM, a + 0.02, b - 0.02, 17.24, 17.3, 0, 0.17, 0.09);
  g.box(TRIM, a, b, 26.0, 26.4, -0.3, 0, true); g.box(TRIM, a, b, 27.72, 28.3, -0.3, 0, true); g.box(TRIM, a, b, 28.3, 28.4, -0.36, 0.05, true); g.flat('sash#8f979c', a, b, 26.4, 27.72, -0.42); let x = a; for (const c of xs) { g.box(TRIM, x, c - 0.74, 26.4, 27.72, -0.3, 0); x = c + 0.74; for (let k = 0; k < 5; k++) club(g, c + (k - 2) * 0.29); } g.box(TRIM, x, b, 26.4, 27.72, -0.3, 0);
  for (const p of piers.slice(skip)) { g.box(TRIM, p - 0.36, p + 0.36, 26.0, 28.36, 0, 0.13); g.box(TRIM, p - 0.42, p + 0.42, 28.36, 28.5, -0.36, 0.2, true); g.box(LEAD, p - 0.43, p + 0.43, 28.5, 28.52, -0.36, 0.22, true); } g.box(LEAD, a, b, 28.4, 28.42, -0.36, 0.07, true); whole.add(g, 0, 0, z);
};
/** shoulder of wall where the middle part steps forward */
const step = (g: Part, x: number, right: boolean): void => { for (const [y0, y1, c, z] of [[8.5, 26.1, WALL, 0], [26, 28.4, TRIM, -0.02]] as Array<[number, number, Mat, number]>) if (right) g.quad(c, [x, y0, OUT], [x, y0, z], [x, y1, z], [x, y1, OUT]); else g.quad(c, [x, y0, z], [x, y0, OUT], [x, y1, OUT], [x, y1, z]); };
const big = (x: number): Bow => ({ x, w: 3.0 }), small = (x: number): Bow => ({ x, w: 1.72 });

const VB = [big(at(3.72)), small(VX[2]), big(at(11.45)), small(VX[5]), big(at(19.4)), small(VC)], ZB = [small(ZA), big(5.5), big(9.75), big(14.1), small(18.1)], gate = { x: VX[5], w: 1.76 };
const arched = (b: Bow[]): Win[] => b.map(({ x, w }) => ({ x, w, ...MZ })), low = (b: Bow[]): Win[] => b.map(({ x, w }) => ({ x, w, ...LU }));
/** strip of darker paint at the foot, left out at the doors */
const foot = (g: Part, l: number, doors: Pt[]): void => { let x = 0; for (const [a, b] of [...doors, [l, l]] as Pt[]) { g.box(PLINTH, x, a, -1.6, 0.34, 0, 0.03); x = b; } };
/** scroll under the upper balcony */
const scroll = (g: Part, x: number): void => { cheek(g, TRIM, [[0, 11.55], [0.12, 11.56], [0.2, 11.72], [0.24, 11.95], [0.42, 12.1], [0.78, 12.2], [0.82, 12.36], [0, 12.36]], x, 0.26); acan(g, TRIM, x, 11.55, 0.5, 0.26, 0.2, 0.12); };

const vorlauf = (g: Part): void => {
  storeys(g, VZ); storeys(g, VE); step(g, JV, true); const p = VX.slice(1).map((x, i) => (x + VX[i]) / 2); crown(g, VZ, [0.42, ...p, JV - 0.4]); crown(g, VE, [LV - 0.5]);
  g.wall(WALL, 0, LV, 5.1, 8.6, arched(VB), 0, 0.38); VB.forEach((b, i) => mezz(g, b, i === 5 ? 'c' : 'd'));
  // ground floor from left to right: two shops in metal frames, the restaurant, the gate, two windows of the cloth shop
  const s1 = { x: at(3.7), w: 2.6 }, s2 = { x: at(7.42), w: 1.88 }, ho = VB[2], w1 = VB[4], w2 = VB[5];
  g.wall(LOW, 0, LV, -1.8, 5.1, [{ ...s1, lo: -1.8, hi: 4.1 }, { ...s2, lo: -1.8, hi: 4.1 }, { x: ho.x, w: 2.86, lo: -1.8, hi: 2.45 }, { ...gate, lo: -1.8, hi: 3.95 }, ...low([w1, w2]), { x: w1.x, w: 3.0, lo: 0.42, hi: 2.3 }, { x: w2.x, w: 1.72, lo: 0.42, hi: 2.3 }], 0, 0.34);
  for (const [s, k, y] of [[s1, 'home', 0.3], [s2, 'fashion', 0.18]] as const) { const e = s.w / 2, F: Mat = 'metal#77787a'; g.shop(k, s.x - e, s.x + e, y, 3.72, -0.2, { frame: F, seed: 31 + Math.round(s.x), door: false }); g.box(F, s.x - e, s.x + e, 3.72, 3.8, -0.24, -0.1, true); g.flat('glass#30383a', s.x - e, s.x + e, 3.8, 4.1, -0.2); for (const t of [-1, 1]) g.box(F, s.x + t * (e - 0.04) - 0.04, s.x + t * (e - 0.04) + 0.04, y, 4.1, -0.24, -0.1); g.box(PLINTH, s.x - e, s.x + e, -1.8, y, -0.3, 0.02, true); }
  { const { x } = ho, e = 1.43; g.box(TRIM, x - e - 0.3, x + e + 0.3, 2.84, 2.93, 0, 0.1, true); surround(g, { x, w: 2.86 }, -1.5); const [T, G]: Mat[] = ['sash#1f3d3c', 'sash#3d7356']; g.shop('fashion', x - e, x - 0.12, 0.02, 2.24, -0.75, { frame: T, seed: 47, door: true }); g.shop('home', x + 0.02, x + e, 0.42, 2.24, -0.3, { frame: T, seed: 48 }); g.box(T, x - 0.12, x + 0.02, -0.5, 2.3, -0.8, -0.24, true); g.box(T, x + 0.02, x + e, -1.0, 0.42, -0.34, -0.26, true); g.box(T, x - e, x + e, 2.24, 2.3, -0.8, -0.24, true); g.box('#5a5650', x - e, x, -1.8, 0.02, -0.9, 0.0, true);
    const o: Pt[] = [[-e, 2.95], [e, 2.95], [e, 3.45], [e - 0.12, 3.75], [e - 0.4, 3.95], [-e + 0.4, 3.95], [-e + 0.12, 3.75], [-e, 3.45]]; g.prism(G, o.map(([u, v]): Pt => [x + u, v]), 0, 0.06); wide(g, PALE, 'HOYE', x + 0.35, 3.34, 0.36, 1.05, 0.064, 0.004); wide(g, PALE, 'ASIAN CUISINE', x + 0.42, 3.12, 0.1, 0.86, 0.064, 0.004); for (const [u, v, r] of [[-0.8, 3.52, 0.2], [-0.72, 3.36, 0.17], [-0.9, 3.36, 0.12]]) g.arc(PALE, x + u, v, r - 0.045, r, 0.062, 0.066, 0.4, 4.4, 9); for (const u of [-0.95, 0.15, 0.62]) { g.limb(DARK, [x + u, 4.12, 0], [x + u, 4.14, 0.34], 0.012, 0.012, 4); g.box(DARK, x + u - 0.12, x + u + 0.12, 4.08, 4.16, 0.28, 0.4, true); } }
  { const [x, y] = [at(9.22), 1.95]; g.box(DARK, x - 0.35, x + 0.35, y - 0.55, y + 0.55, 0, 0.05, true); for (let k = 0; k < 6; k++) g.flat(k % 2 ? 'sash#96682f' : 'sash#7c2f24', x - 0.3 + (k % 2) * 0.32, x - 0.02 + (k % 2) * 0.32, y - 0.5 + Math.floor(k / 2) * 0.35, y - 0.2 + Math.floor(k / 2) * 0.35, 0.053); }
  lightbox(g, at(5.28), 3.75, (q) => q.box(BLACK, -0.26, 0.26, 0.0, 0.05, 0, 0.004)); lightbox(g, at(8.85), 3.95, (q) => { q.arc('sash#7da24c', 0, 0, 0.13, 0.17, 0, 0.004, 0, Math.PI * 2, 12); q.arc('sash#7da24c', 0, 0.02, 0, 0.09, 0, 0.004, 0, Math.PI * 2, 8); });
  // gate
  { const { x, w } = gate, e = w / 2, D: Mat = 'sash#33261f', d = -0.42; stamp(g, 'v5 gate', x, 0, 0, (q) => { for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const t = (k * Math.PI) / 12, u = ((k + 1) * Math.PI) / 12, r = 0.7, c = (a: number): Pt => [s * (e - r + Math.cos(a) * r), 3.95 - r + Math.sin(a) * r]; if (k > 5) break; const [m, n] = [c(t), c(u)], o: [number, number, number][] = [[s * (e + 0.004), 3.954, 0], [m[0], m[1], 0], [n[0], n[1], 0]]; if (s > 0) q.tri(LOW, o[0], o[2], o[1]); else q.tri(LOW, o[0], o[1], o[2]); const f: [number, number, number][] = [[m[0], m[1], 0], [m[0], m[1], d], [n[0], n[1], d], [n[0], n[1], 0]]; if (s > 0) q.quad(TRIM, f[3], f[2], f[1], f[0]); else q.quad(TRIM, f[0], f[1], f[2], f[3]); for (const [r0, r1, z] of [[0, 0.2, 0.05]]) { const g0 = (a: number, h: number): [number, number, number] => [s * (e - r + Math.cos(a) * (r + h)), 3.95 - r + Math.sin(a) * (r + h), z]; const v = [g0(t, r0), g0(t, r1), g0(u, r1), g0(u, r0)]; if (s > 0) q.quad(TRIM, v[0], v[1], v[2], v[3]); else q.quad(TRIM, v[3], v[2], v[1], v[0]); const i = (p: [number, number, number]): [number, number, number] => [p[0], p[1], 0]; if (s > 0) q.quad(TRIM, v[1], i(v[1]), i(v[2]), v[2]); else q.quad(TRIM, v[2], i(v[2]), i(v[1]), v[1]); } } for (const s of [-1, 1]) q.box(TRIM, s < 0 ? -e - 0.2 : e, s < 0 ? -e : e + 0.2, -1.6, 3.25, 0, 0.05); q.box(TRIM, -e + 0.7, e - 0.7, 3.95, 4.15, 0, 0.05);
      q.flat(D, -e, e, -1.8, 3.95, d); for (const s of [-1, 1]) for (const [y0, y1] of [[0.2, 1.1], [1.25, 2.75], [2.95, 3.5]]) { const a = s < 0 ? -e + 0.12 : 0.1, b = s < 0 ? -0.1 : e - 0.12; for (const [u, v, h, t] of [[a, b, y0, y0 + 0.05], [a, b, y1 - 0.05, y1], [a, a + 0.05, y0, y1], [b - 0.05, b, y0, y1]]) q.box(D, u, v, h, t, d, d + 0.045, true); q.box(D, a + 0.14, b - 0.14, y0 + 0.14, y1 - 0.14, d, d + 0.03, true); } q.box(D, -0.05, 0.05, -1.0, 3.95, d, d + 0.07); q.box('sash#8a8a86', -0.1, 0.1, 3.62, 3.82, d, d + 0.05); q.text(BLACK, '5', 0, 3.66, 0.12, d + 0.053, 0); knob(q, 'metal#9c8a58', [0.13, 1.2, d + 0.08], [0.035, 0.035, 0.04], 6); q.box('#77736b', -e - 0.1, e + 0.1, -1.8, 0.1, d, 0.04, true); });
    g.box('metal#a3a39f', x - 1.36, x - 1.22, 1.5, 1.75, 0, 0.03, true); g.box('sash#612a2b', at(16.72), at(17.38), 1.12, 1.44, 0, 0.03, true); }
  for (const b of [w1, w2]) { lunette(g, b); surround(g, b, 0.42); } { const e = 1.5, x = w1.x; g.pane({ x, w: 3, lo: 0.42, hi: 2.3 }, -0.24, 'metal#a09d96', 1, 1, 0.06, GLASS); g.flat('sash#5f665d', x - e + 0.07, x + e - 0.07, 0.5, 2.1, -0.225); g.detail(0.03, () => { for (let k = 0; k < 9; k++) g.flat('sash#474d46', x - e + 0.07, x + e - 0.07, 0.62 + k * 0.17, 0.635 + k * 0.17, -0.222); }); }
  { const x = w2.x, z = -0.2; g.flat('sash#b9bfc3', x - 0.86, x + 0.86, 0.42, 2.3, z); g.box('metal#a09d96', x - 0.86, x + 0.86, 2.2, 2.3, z, z + 0.05); g.flat('sash#d9c6d3', x - 0.44, x + 0.5, 0.55, 2.1, z + 0.02); g.flat('sash#e0dde0', x - 0.32, x + 0.38, 1.3, 1.62, z + 0.024); for (const [y, w] of [[1.88, 0.34], [1.12, 0.4], [0.86, 0.46], [0.8, 0.3]]) g.flat('sash#b35a6d', x + 0.03 - w / 2, x + 0.03 + w / 2, y, y + 0.03, z + 0.024); }
  letters(g, 'HARITEX', at(18.45), 0.98, 4.62); street(g, '1.,VORLAUFSTRASSE', LV - 0.94, LV - 0.08, 3.6); foot(g, LV, [[s1.x - 1.3, s1.x + 1.3], [s2.x - 0.94, s2.x + 0.94], [ho.x - 1.57, ho.x + 1.57], [gate.x - 1.08, gate.x + 1.08]]);
  { const q = new Part(); ironBalcony(q, at(4.25), at(8.62)); ironBalcony(q, at(12.18), at(16.72)); g.add(q, 0, 0, 0); }
};
const salz = (g: Part): void => {
  storeys(g, ZS); storeys(g, ZM, [ZX[2]]); storeys(g, ZE); step(g, JA, false); step(g, JB, true); crown(g, ZS, [], 0); crown(g, ZM, [JA + 0.4, ...ZX.slice(1).map((x, i) => (x + ZX[i]) / 2), JB - 0.4]); crown(g, ZE, [LZ - 0.45]);
  g.wall(WALL, 0, LZ, 5.1, 8.6, arched(ZB), 0, 0.38); ZB.forEach((b, i) => mezz(g, b, i % 2 ? 'c' : 'd'));
  const door = ZB[2]; g.wall(LOW, 0, LZ, -1.8, 5.1, [...low(ZB), ...ZB.map((b, i): Win => ({ x: b.x, w: b.w, lo: i === 2 ? -1.8 : -0.02, hi: 2.3 }))], 0, 0.34); ZB.forEach((b, i) => { lunette(g, b); surround(g, b, i === 2 ? -1.5 : -0.02); if (i !== 2) g.shop(i % 2 ? 'fashion' : 'home', b.x - b.w / 2, b.x + b.w / 2, -0.02, 2.3, -0.24, { frame: 'sash#6d4d2c', seed: 60 + i }); });
  { const { x } = door, D: Mat = 'sash#3b2b21', z = -0.3; g.flat('#4b4742', x - 1.5, x + 1.5, 1.95, 2.3, z); g.box(D, x - 1.5, x + 1.5, 1.88, 1.95, z, z + 0.06, true); g.shop('home', x - 1.5, x + 1.5, -0.45, 1.88, z, { frame: D, seed: 71, door: true }); for (const u of [-1.44, -0.5, 0.5, 1.44]) g.box(D, x + u - 0.06, x + u + 0.06, -0.5, 1.95, z, z + 0.07); for (const u of [-0.97, 0.97]) g.box(D, x + u - 0.42, x + u + 0.42, -0.45, 0.3, z, z + 0.04, true); g.box('#8d8a84', x - 1.6, x + 1.6, -1.8, -0.45, -0.34, 0.12, true); }
  board(g, 'EXPORT', 3.35, 6.2, 4.52); letters(g, 'HARITEX', 7.35, 0.9, 4.52); board(g, 'IMPORT', 13.9, 16.9, 4.52); street(g, '1.,SALZGRIES', 0.12, 0.82, 3.6); foot(g, LZ, [[door.x - 1.64, door.x + 1.64]]); g.detail(0.05, () => { for (const x of [5.0, 5.35, 6.3, 6.65, 14.0, 14.35]) g.flat(JOINT, x - 0.12, x + 0.12, -0.36, -0.24, 0.034); });
  stoneBalcony(g, 3.2, 16.15, 8.66, 9.52, 1.12, [[4.35, 6.05], [8.55, 10.5], [13.0, 14.8]]); { const q = new Part(); for (const x of [3.55, 7.6, 11.9, 15.8]) { const c = new Part(); cheek(c, WALL, [[0, 7.62], [0.4, 7.62], [0.42, 8.0], [0.5, 8.12], [0.96, 8.2], [1.02, 8.37], [0, 8.37]], 0, 0.46); c.run([[-0.23, 0], [-0.23, 0.38], [0.23, 0.38], [0.23, 0]], [[0, 7.4], [0.03, 7.42], [0.05, 7.5], [0.1, 7.54], [0.1, 7.62], [-0.38, 7.62], [-0.38, 7.4]], TRIM, false, [false, false]); q.add(c, x, 0, 0); } g.add(q, 0, 0, 0); }
  { const q = new Part(); stoneBalcony(q, 8.25, 11.35, 12.66, 13.55, 1.0, [[8.85, 10.75]]); for (const x of [8.55, 11.05]) scroll(q, x); g.add(q, 0, 0, OUT); }
  // boxes of the air conditioning in three windows
  for (const x of [ZX[1], ZX[3], ZC]) { const z = x === ZC ? 0 : OUT; g.box('metal#97968f', x - 0.36, x + 0.34, 19.5, 19.98, z - 0.2, z + 0.32, true); g.flat('metal#4d4f50', x - 0.3, x + 0.28, 19.55, 19.93, z + 0.324); }
};
const step1: Pt[] = [go(V0, VD, 0, OUT), go(V0, VD, JV, OUT), go(V0, VD, JV), K, go(K, ZD, JA), go(K, ZD, JA, OUT), go(K, ZD, JB, OUT), go(K, ZD, JB), go(K, ZD, LZ)], plain: Pt[] = [V0, K, go(K, ZD, LZ)];
const belt = (y: number): Array<[Mat, Pt[]]> => [[TRIM, [[-0.05, y - 0.52], [0.05, y - 0.5], [0.05, y - 0.42], [0.09, y - 0.38], [0.11, y - 0.26], [0.18, y - 0.22], [0.31, y - 0.18], [0.33, y - 0.06], [-0.05, y - 0.05]]], [LEAD, [[-0.05, y - 0.06], [0.35, y - 0.06], [0.35, y - 0.03], [-0.05, y + 0.04]]]];
const LEDGES: Array<[Mat, Pt[]]> = [
  [TRIM, [[-0.05, 9.28], [0.07, 9.29], [0.1, 9.35], [0.1, 9.41], [-0.05, 9.44]]], ...belt(12.74), [TRIM, [[-0.05, 13.48], [0.15, 13.49], [0.18, 13.55], [0.18, 13.6], [-0.05, 13.64]]], [TRIM, [[-0.05, 16.86], [0.12, 16.87], [0.12, 16.97], [0.16, 17.02], [-0.05, 17.05]]], ...belt(17.66), [TRIM, [[-0.05, 21.06], [0.12, 21.07], [0.12, 21.15], [0.16, 21.2], [-0.05, 21.23]]], ...belt(21.76),
  [TRIM, [[-0.05, 24.0], [0.08, 24.01], [0.08, 24.12], [0.12, 24.14], [0.16, 24.24], [-0.05, 24.27]]], [TRIM, [[-0.05, 24.4], [0.04, 24.41], [0.06, 24.46], [-0.05, 24.48]]], [TRIM, [[-0.05, 24.98], [0.05, 25.0], [0.08, 25.08], [0.15, 25.12], [0.16, 25.22], [-0.05, 25.24]]],
  [TRIM, [[-0.05, 25.57], [0.72, 25.57], [0.72, 25.74], [0.76, 25.76], [0.82, 25.86], [0.92, 25.96], [0.93, 26.04], [-0.05, 26.04]]], [LEAD, [[-0.05, 26.03], [0.96, 26.03], [0.96, 26.07], [-0.05, 26.2]]],
];
const FLAT: Array<[Mat, Pt[]]> = [[TRIM, [[-0.05, 5.0], [0.05, 5.01], [0.08, 5.09], [0.08, 5.14], [-0.05, 5.18]]], [TRIM, [[-0.05, 8.3], [0.05, 8.31], [0.09, 8.4], [0.2, 8.46], [0.22, 8.58], [0.27, 8.62], [0.27, 8.67], [-0.05, 8.7]]]];
pieces.vorlauf5 = (p) => {
  const W = new Part(); side(W, V0, K, [[0.45, 0.33, 0.19, 0.07, -0.05, -0.17, -0.27, -0.36, -0.44, -0.49], [0.42, 0.29, 0.15, 0.03, -0.09, -0.22, -0.31, -0.4, -0.48, -0.53]], vorlauf); side(W, K, Z1, [[-0.49, -0.5, -0.54, -0.6, -0.66, -0.7, -0.71, -0.7], [-0.54, -0.54, -0.58, -0.63, -0.68, -0.68, -0.67, -0.67]], salz);
  for (const [m, prof] of LEDGES) ledge(W, step1, prof, m); for (const [m, prof] of FLAT) ledge(W, plain, prof, m); home(p, W, V0, K);
};
const base = { photos: ['commons:Miethaus Vorlaufstraße 5, Vienna 2.jpg', 'commons:Fischerstiege 15.JPG'], shop: -1, open: true, wall: WALL, trim: TRIM, sashes: SASH, rows: [NONE] };
/** the second entry is the right half of the Salzgries side, drawn with the first */
export const fronts: FrontPlan[] = [{ ...base, house: 'context-2744', top: 28.5, bare: [6, 7], lines: [6, 7].map((e) => ({ edges: [e], at: [0.5] })), members: [place(0, LV, []).put('vorlauf5')] }, { ...base, house: 'context-1767', top: 29.16, bare: [4], lines: [{ edges: [4], at: [0.5] }], members: [] }];

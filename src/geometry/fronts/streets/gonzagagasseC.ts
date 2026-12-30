import type { Pt2 } from '../../../types';
import { statue } from '../../heroes/eastKit';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel } from '../../heroes/palaceKit';
import { festoon, leaf, mask } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember, FrontPlan, FrontRow, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { base, none, placed, share } from './ringKit';
import { deep, eaves, lift, pier, plantField, stoneBalcony, window, type Dress } from './textilKit';

/** Gonzagagasse 9 (Rudolfsplatz 14) and 11 (Werdertorgasse 8): one building for two houses, its middle parts a storey higher, corner bays with a portal and a balcony round the corner; no. 9 cream, no. 11 yellow. */
const S = 'gonzaga', flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2];
interface Paint { wall: Mat; trim: Mat; rough: Mat; low: Mat; other: Mat; shade: Mat; foot: Mat; wood: Mat; gate: Mat; sash: Mat; no: string }
const CREAM: Paint = { wall: '#c8c0ac', trim: '#c2b9a3', rough: '#bcb49f', low: '#c6c1b2', other: '#c9c8c4', shade: '#a39b87', foot: '#8f8b82', wood: 'sash#4b2620', gate: 'sash#3d211b', sash: 'sash#3e2824', no: '9' };
const YELLOW: Paint = { wall: '#cdb68d', trim: '#cab38a', rough: '#c8b087', low: '#cab289', other: '#a7a9aa', shade: '#a8936c', foot: '#b1aa9c', wood: 'sash#3a4548', gate: 'sash#2e2a28', sash: 'sash#372b29', no: '11' };
const at = (q: Part, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, 0, 0, z); };

// ---------------------------------------------------------------- windows
const W2: Dress = { h: 0.55, lo: 11.45, hi: 13.95, f: [0.17, 0.08], con: 0.72, top: 14.78, out: 0.4, rise: 0.46, ap: { y: 10.42, as: 'bal', d: 0.2 } };
const W3: Dress = { h: 0.54, lo: 15.95, hi: 18.3, f: [0.17, 0.08], top: 19.05, out: 0.34, ap: { y: 15.48, as: 'panel', d: 0.14 } };
const W4: Dress = { h: 0.45, lo: 20.62, hi: 22.42, f: [0.12, 0.05] };
const M2: Dress = { h: 0.84, lo: 11.45, hi: 13.92, f: [0.14, 0.06], pier: { w: 0.36, d: 0.2, cap: 'ionic', flutes: 4 }, top: 15.22, out: 0.46, ap: { y: 10.42, as: 'bal', d: 0.22 } };
const M3: Dress = { h: 0.84, lo: 16.3, hi: 18.6, f: [0.12, 0.06], pier: { w: 0.28, d: 0.16, cap: 'leaves', flutes: 3 }, top: 19.36, out: 0.44, rise: 0.5, ap: { y: 15.62, as: 'carve', d: 0.18 } };
const M4: Dress = { h: 0.6, lo: 20.86, hi: 22.95, f: [0.19, 0.08], top: 23.6, out: 0.26 };
const B2: Dress = { ...M2, h: 0.76, hi: 14.1 }, B3: Dress = { ...M3, h: 0.76, lo: 16.2, hi: 18.2, top: 19.12 };
/** three lights on the top floor of the corner bay, carved fields beside them */
const triple = (q: Part, c: Paint, x: number, z: number): void => { window(q, c.trim, x, W4, z); stamp(q, `gz triple ${c.no}`, x, 0, z, (t) => { for (const s of [-1, 1]) { t.pane({ x: s * 1.13, w: 0.44, lo: 20.62, hi: 22.42 }, 0.012, c.sash, 1, 2, 0.05); panel(t, c.trim, s * 1.13 - 0.32, s * 1.13 + 0.32, 20.6, 22.54, 0, 0.1, 0.05); } }); for (const s of [-1, 1]) plantField(q, c.trim, x + s * 2.15, 0.78, 20.72, 22.6, z); };

// ---------------------------------------------------------------- ground floor
const G = (c: Paint) => ({ top: 5.9, wall: c.low, trim: c.trim, rough: c.low, course: 0.5, len: 40, deep: 0.1, foot: [0.62, 0.16, c.foot] as [number, number, Mat], to: 5.3 });
const arch = (x: number, w = 1.62, hi = 4.35, half = 1.28): Hole => ({ x, w, lo: 0.3, hi, arch: true, as: 'none', open: true, ring: 0.03, out: 0.03, wedge: 0.95, half });
/** shop window in an arch: fanlight behind iron, a beam at the spring, wood below */
const show = (q: Part, c: Paint, x: number, z = 0, o: { w?: number; hi?: number; m?: Mat; door?: boolean; fan?: boolean } = {}): void => at(q, z, (t) => {
  const { w = 1.62, hi = 4.35, m = c.wood, door = false, fan = true } = o, r = w / 2, y = hi - r; t.pane({ x, w, lo: y, hi, arch: true }, -0.28, m, 1, 0, 0.06, '#33393a'); t.box(m, x - r, x + r, y - 0.26, y + 0.02, -0.3, -0.16); t.box(m, x - r, x + r, -0.6, door ? 0.12 : 0.72, -0.3, -0.16); if (!door) panel(t, m, x - r + 0.12, x + r - 0.12, 0.2, 0.64, -0.16, 0.05, 0.03);
  t.pane({ x, w, lo: door ? 0.12 : 0.72, hi: y - 0.26 }, -0.28, m, door ? 2 : 1, 0, 0.08, '#3b4343'); if (fan) t.detail(0.04, () => { for (let k = 1; k < 7; k++) { const a = (k * Math.PI) / 7; t.limb('iron#26282a', [x, y, -0.2], [x + Math.cos(a) * r, y + Math.sin(a) * r, -0.2], 0.012, 0.012, 3); } t.arc('iron#26282a', x, y, r * 0.5, r * 0.55, -0.21, -0.19, 0, Math.PI, 8); });
});
/** ledge that caps the foot, between the openings */
const cap = (q: Part, c: Paint, a: number, b: number, z: number, xs: readonly number[], half = 0.86): void => { let x = a; for (const e of [...[...xs].sort((u, v) => u - v), b + half]) { const to = Math.min(b, e - half); if (to - x > 0.1) { q.box(c.foot, x, to, 0.62, 0.74, z, z + 0.24); q.box(c.foot, x, to, 0.74, 0.86, z, z + 0.18); } x = e + half; } };
/** column in two parts, fluted below a ring of rosettes */
const shaft = (q: Part, c: Paint, x: number, z: number): void => stamp(q, `gz shaft ${c.no}`, x, 0, z, (t) => {
  const m = c.trim; t.box(c.foot, -0.46, 0.46, -1.2, 0.62, 0, 0.92); t.lathe(c.foot, [[0.46, 0.62], [0.46, 0.74], [0.4, 0.84], [0.43, 0.94], [0.36, 1.0]], 0, 0.46, 14); t.lathe(m, [[0.35, 1.0], [0.325, 2.86], [0.36, 2.88], [0.36, 3.16], [0.32, 3.2], [0.285, 4.98], [0.33, 5.02], [0.33, 5.08], [0.29, 5.1], [0.35, 5.34]], 0, 0.46, 14);
  t.detail(0.06, () => { for (let k = 0; k < 9; k++) { const a = -1.5 + k * 0.375; t.limb(c.shade, [Math.sin(a) * 0.342, 1.14, 0.46 + Math.cos(a) * 0.342], [Math.sin(a) * 0.32, 2.76, 0.46 + Math.cos(a) * 0.32], 0.02, 0.018, 4); if (k % 2 === 0) t.ball(m, [Math.sin(a) * 0.37, 3.02, 0.46 + Math.cos(a) * 0.37], 0.06, 5); } }); t.box(m, -0.4, 0.4, 5.32, 5.42, 0, 0.86);
});
/** arch between two columns, a head on its key, a leafy ledge over it */
const portal = (q: Part, c: Paint, x: number, z: number, as: 'gate' | 'shop', w = 2.62, no = ''): void => {
  const hi = 4.92, r = w / 2, y = hi - r, m = c.trim; at(q, z, (t) => {
    for (const [d, e, o] of [[0, 0.1, 0.05], [0.1, 0.2, 0.1], [0.2, 0.3, 0.05], [0.3, 0.4, 0.13]] as const) { t.arc(m, x, y, r + d, r + e, 0, o, 0, Math.PI, 18); for (const s of [-1, 1]) t.box(m, x + s * (r + (d + e) / 2) - 0.05, x + s * (r + (d + e) / 2) + 0.05, 0.6, y, 0, o); }
    for (const s of [-1, 1]) { t.box(c.foot, x + s * (r + 0.2) - 0.22, x + s * (r + 0.2) + 0.22, -1, 0.6, 0, 0.16); shaft(t, c, x + s * 2.16, 0); t.detail(0.1, () => { const u = x + s * (r + 0.16); leaf(t, m, [u, 4.62], [x + s * (r - 0.34), 5.06], 0.28, 0.02, 0.07, 0, true); leaf(t, m, [u, 4.8], [u + s * 0.02, 4.2], 0.22, 0.02, 0.06, 0, true); }); }
    mask(t, m, x, hi + 0.2, 0.1, 0.62, true); const o: Pt2[] = [[x - 2.62, 0], [x - 2.62, 0.84], [x + 2.62, 0.84], [x + 2.62, 0]]; t.run(o, [[-0.2, 5.38], [0, 5.42], [0, 5.56], [0.03, 5.57], [0.03, 5.74], [0.1, 5.8], [0.1, 5.86], [0.04, 5.88], [0.04, 6.12], [0.16, 6.2], [0.2, 6.32], [-0.3, 6.4]], m); t.box(m, x - 2.6, x + 2.6, 5.36, 5.86, 0, 0.82);
    t.detail(0.08, () => { for (let k = 0; k < 24; k++) leaf(t, m, [x - 2.5 + k * 0.217, 5.9], [x - 2.5 + k * 0.217, 6.13], 0.17, 0.88, 0.06, 0, true); });
    if (as === 'shop') { show(t, c, x, -0.1, { w, hi, door: true, m: 'sash#2b3436' }); return; }
    const z1 = -0.4, g = c.gate; t.box(g, x - r, x + r, -1, y + 0.1, z1 - 0.05, z1); t.pane({ x, w, lo: y, hi, arch: true }, z1 - 0.02, g, 1, 0, 0.07, '#2a2d2d'); t.box(g, x - r, x + r, y - 0.42, y - 0.3, z1, z1 + 0.16); t.box(g, x - 0.07, x + 0.07, 0.05, hi - 0.1, z1, z1 + 0.12);
    for (const s of [-1, 1]) { const u = x + s * 0.68; t.arc(g, u, y - 0.12, 0.42, 0.52, z1, z1 + 0.1, 0, Math.PI, 10); for (const e of [-1, 1]) t.box(g, u + e * 0.47 - 0.05, u + e * 0.47 + 0.05, y - 0.3, y - 0.12, z1, z1 + 0.1); panel(t, g, u - 0.52, u + 0.52, 0.2, y - 0.52, z1, 0.09, 0.06); t.arc('#2c3031', u, 2.45, 0, 0.23, z1, z1 + 0.015, 0, Math.PI, 8); t.arc('#2c3031', u, 1.2, 0, 0.23, z1, z1 + 0.015, Math.PI, Math.PI * 2, 8); t.flat('#2c3031', u - 0.23, u + 0.23, 1.2, 2.45, z1 + 0.015); t.arc(g, u, 2.45, 0.23, 0.3, z1, z1 + 0.05, 0, Math.PI, 8); t.arc(g, u, 1.2, 0.23, 0.3, z1, z1 + 0.05, Math.PI, Math.PI * 2, 8); for (const e of [-1, 1]) t.box(g, u + e * 0.265 - 0.035, u + e * 0.265 + 0.035, 1.2, 2.45, z1, z1 + 0.05); t.detail(0.03, () => { for (const v of [1.35, 1.82, 2.3]) for (const e of [-1, 1]) t.arc('iron#1d1f20', u + e * 0.09, v, 0.075, 0.095, z1 + 0.02, z1 + 0.035, 0, Math.PI * 2, 8); }); }
    t.box('#8d877b', x - r, x + r, -1.2, 0.05, z1 - 0.05, 0.34); if (no) { t.box('#22262f', x - 0.17, x + 0.17, 4.5, 4.78, z1 + 0.1, z1 + 0.12); t.detail(0.03, () => t.text('#eceae4', no, x, 4.56, 0.18, z1 + 0.122, 0, 6.4, true)); }
  });
};
const balcony = (q: Part, c: Paint, x: number, z: number, half: number, con: number, women: boolean): void => {
  stoneBalcony(q, c.trim, x - half, x + half, 10.42, 1.24, [x - con, x + con], { posts: women ? [x - con - 0.04, x + con + 0.04] : [], h: 1.02, con: 1.0, shade: c.shade, z });
  for (const s of [-1, 1]) { at(q, z, (t) => { t.box(c.trim, x + s * con - 0.27, x + s * con + 0.27, 9.98, 10.12, 0, 1.12); for (const e of [-1, 1]) t.arc(c.trim, x + s * con + e * 0.17, 9.8, 0, 0.24, 0.72, 1.02, 0, Math.PI * 2, 12); }); if (women) statue(q, '#b9b09c', x + s * (con + 0.04), 11.46, z + 1.02, 2.0, s > 0 ? 3 : 6); }
  if (women) for (const u of [-con, 0, con]) mask(q, c.trim, x + u, 10.24, z + 1.2, 0.2);
};
/** fine joints of the middle part */
const joints = (q: Part, m: Mat, a: number, b: number, z: number, gaps: ReadonlyArray<readonly [number, number]>, y0: number, y1: number): void => q.detail(0.03, () => { let x = a; for (const [c, h] of [...gaps, [b + 9, 9]] as const) { const e = Math.min(b, c - h); if (e - x > 0.1) { const n = Math.round((y1 - y0) / 0.4); for (let k = 0; k <= n; k++) { const y = y0 + (k * (y1 - y0)) / n; q.flat(m, x, e, y - 0.012, y + 0.012, z + 0.004); if (k < n) q.flat(m, x + (e - x) * (k % 2 ? 0.3 : 0.7) - 0.01, x + (e - x) * (k % 2 ? 0.3 : 0.7) + 0.01, y, y + (y1 - y0) / n, z + 0.004); } } x = c + h; } });
/** heavy blocks at the ends of the middle part, alternately long */
const quoin = (q: Part, m: Mat, x: number, dir: number, z: number): void => { for (const [y0, y1] of [[0.9, 5.3], [6.3, 9.5]]) { const n = Math.round((y1 - y0) / 0.5), h = (y1 - y0) / n; for (let k = 0; k < n; k++) { const w = k % 2 ? 0.62 : 0.95; q.box(m, dir > 0 ? x : x - w, dir > 0 ? x + w : x, y0 + k * h + 0.04, y0 + (k + 1) * h - 0.04, z, z + 0.11); } } };

// ---------------------------------------------------------------- the two houses
const ZM = 0.36, ZB = 0.12, MID = 12.8, U = [2.4, 6.4, 10.4, 14.45, 17.05, 19.69, 22.31, 24.87], V = [1.66, 4.27, 6.87, 9.47, 12.07];
const Y = { teeth: [22.98, 23.42] as [number, number], con: [23.52, 24.46] as [number, number], top: 25.12 }, YM = { teeth: [26.62, 27.04] as [number, number], con: [27.12, 28.14] as [number, number], top: 28.95 };
/** part of the street front with the middle part; u: metres from the end where the middle part stands, `f` flips it */
const main = (c: Paint, L: number, f: boolean, next: Pt2[], signs?: (q: Part, X: (u: number) => number) => void) => {
  const X = (u: number): number => (f ? L - u : u), lo = (a: number, b: number): [number, number] => (f ? [L - b, L - a] : [a, b]), g = G(c), [ma, mb] = lo(0, MID), [wa, wb] = lo(MID, L);
  const mid = { ...g, a: ma, b: mb, z: ZM, holes: [arch(X(U[0]), 1.74, 4.4, 1.3), { x: X(U[1]), w: 2.62, lo: -0.4, hi: 4.92, arch: true, as: 'none', open: true, ring: 0.02 } as Hole, arch(X(U[2]), 1.74, 4.4, 1.3)] }, wing = { ...g, a: wa, b: wb, holes: U.slice(3).map((u) => arch(X(u))) };
  return base(f ? [wing, mid] : [mid, wing], (q) => {
    const xs = U.map(X), m = c.trim; deep(q, c.foot, ma, mb, ZM + 0.16); deep(q, c.foot, wa, wb, 0.16); cap(q, c, wa, wb, 0, xs.slice(3)); cap(q, c, ma, mb, ZM, [xs[0], xs[1] - 1.7, xs[1], xs[1] + 1.7, xs[2]], 0.88);
    show(q, c, xs[0], ZM, { w: 1.74, hi: 4.4 }); show(q, c, xs[2], ZM, { w: 1.74, hi: 4.4, door: true }); U.slice(3).forEach((u, i) => show(q, c, X(u), 0, { door: i === 3 })); portal(q, c, xs[1], ZM, 'gate', 2.62, c.no); balcony(q, c, xs[1], ZM, 2.72, 2.02, true); quoin(q, c.low, ma, 1, ZM); quoin(q, c.low, mb, -1, ZM);
    for (const x of xs.slice(0, 3)) { window(q, m, x, x === xs[1] ? { ...MB } : M2, ZM); window(q, m, x, M3, ZM); window(q, m, x, M4, ZM); at(q, ZM, (t) => { t.box(m, x - 0.25, x + 0.25, 6.46, 9.12, -0.3, 0.02); t.box(m, x - 0.29, x + 0.29, 8.96, 9.12, -0.3, 0.05); for (const e of [-1, 1]) t.box(c.sash, Math.min(x + e * 0.25, x + e * 0.33), Math.max(x + e * 0.25, x + e * 0.33), 6.46, 9.12, -0.3, -0.12); }); }
    for (const x of xs.slice(3)) { window(q, m, x, W2); window(q, m, x, W3); window(q, m, x, W4); } const w = xs.slice(3).sort((a, b) => a - b); for (let i = 0; i + 1 < w.length; i++) plantField(q, m, (w[i] + w[i + 1]) / 2, 0.78, 20.72, 22.6, 0); plantField(q, m, X(L - 0.62), 0.6, 20.72, 22.6, 0);
    const s = xs.slice(0, 3).sort((a, b) => a - b); joints(q, c.shade, ma + 0.02, mb - 0.02, ZM, s.map((x) => [x, 1.45] as const), 11.6, 15.3); joints(q, c.shade, ma + 0.02, mb - 0.02, ZM, s.map((x) => [x, 1.35] as const), 15.7, 19.9); joints(q, c.shade, ma + 0.02, mb - 0.02, ZM, s.map((x) => [x, 0.84] as const), 20.7, 23.7);
    q.box(c.wall, f ? L - 0.02 : 0, f ? L : 0.02, -1, 25, -0.45, ZM - 0.01, true);
    // the storey above the eaves
    q.box(c.wall, ma, mb, 24.0, 28.4, -2.2, ZM, true); const y = 23.95; q.run([[ma, -1], [ma, ZM], [mb, ZM], [mb, -1]], [[0, y - 0.12], [0.12, y - 0.04], [0.14, y + 0.1], [0, y + 0.14]], m);
    at(q, ZM, (t) => { for (const x of s) { for (const e of [-1, 1]) { t.pane({ x: x + e * 0.37, w: 0.46, lo: 24.3, hi: 26.02 }, 0.012, c.sash, 1, 2, 0.05); panel(t, m, x + e * 0.37 - 0.3, x + e * 0.37 + 0.3, 24.24, 26.1, 0, 0.07, 0.07); } for (const e of [-1, 1]) pier(t, m, x + e * 0.98, 0.36, 24.1, 26.4, 0.09, 'plain', { foot: 0 }); } for (const x of [(s[0] + s[1]) / 2, (s[1] + s[2]) / 2]) { panel(t, m, x - 0.62, x + 0.62, 24.5, 26.0, 0, 0.06, 0.04); festoon(t, m, x - 0.42, x + 0.42, 25.72, 0.04, 0.3, 0.09); for (const e of [-1, 1]) t.detail(0.1, () => leaf(t, m, [x + e * 0.42, 25.8], [x + e * 0.42, 24.75], 0.2, 0.02, 0.1, 0, true)); } });
    eaves(q, m, [[ma, -1.6], [ma, ZM], [mb, ZM], [mb, -1.6]], YM); const run: Pt2[] = f ? [...next, [ma, 0]] : [[mb, 0], ...next]; eaves(q, m, run, Y); signs?.(q, X);
  });
};
const MB: Dress = { ...M2, ap: undefined };
const wing = (c: Paint, L: number, f: boolean) => { const xs = V.map((v) => (f ? L - v : v)).sort((a, b) => a - b); return base([{ ...G(c), wall: c.other, rough: c.other, a: 0, b: L, holes: xs.map((x) => arch(x)) }], (q) => {
  deep(q, c.other, 0, L, 0.16); cap(q, { ...c, foot: c.other }, 0, L, 0, xs); xs.forEach((x, i) => show(q, c, x, 0, { m: 'sash#4c5254', door: i === 2, fan: false })); for (const x of xs) { window(q, c.trim, x, W2); window(q, c.trim, x, W3); window(q, c.trim, x, W4); } for (let i = 0; i + 1 < xs.length; i++) plantField(q, c.trim, (xs[i] + xs[i + 1]) / 2, 0.78, 20.72, 22.6, 0); eaves(q, c.trim, [[0, 0], [L, 0]], Y);
}); };
/** front on the side street: bays with a portal and a balcony at `bays`, single windows between them */
const side = (c: Paint, L: number, xs: readonly number[], bays: readonly number[], spans: ReadonlyArray<[number, number]>, more?: (q: Part) => void) => {
  const g = G(c), cut: Array<{ a: number; b: number; z: number }> = []; let x = 0; for (const [a, b] of spans) { if (a > x) cut.push({ a: x, b: a, z: 0 }); cut.push({ a, b, z: ZB }); x = b; } if (x < L) cut.push({ a: x, b: L, z: 0 });
  return base(cut.map((s) => ({ ...g, ...s, holes: xs.flatMap((x, i): Hole[] => (x < s.a || x > s.b ? [] : bays.includes(i) ? [{ x, w: 2.6, lo: -0.4, hi: 4.92, arch: true, as: 'none', open: true, ring: 0.02 }] : [arch(x, 1.55, 4.35, 1.24)])) })), (q) => {
    for (const s of cut) { deep(q, c.foot, s.a, s.b, s.z + 0.16); cap(q, c, s.a, s.b, s.z, xs.flatMap((x, i) => (x < s.a || x > s.b ? [] : bays.includes(i) ? [x - 1.7, x, x + 1.7] : [x]))); }
    xs.forEach((x, i) => { if (bays.includes(i)) { portal(q, c, x, ZB, 'shop', 2.6); balcony(q, c, x, ZB, 2.42, 1.8, false); window(q, c.trim, x, { ...BB }, ZB); window(q, c.trim, x, B3, ZB); triple(q, c, x, ZB); } else { show(q, c, x, 0, { w: 1.55, door: i % 3 === 2 }); window(q, c.trim, x, W2); window(q, c.trim, x, W3); window(q, c.trim, x, W4); if (i + 1 < xs.length && !bays.includes(i + 1)) plantField(q, c.trim, (x + xs[i + 1]) / 2, 0.78, 20.72, 22.6, 0); } }); more?.(q);
  });
};
const BB: Dress = { ...B2, ap: undefined };

const rows: FrontRow[] = [none, { ...flat, y: [5.88, 10.0], lo: 6.46, hi: 9.12, w: 1.04, sash: two, face: 'rough', course: 0.45, len: 1.35, deep: 0.075 }, { ...flat, y: [10.0, 15.1], lo: 11.45, hi: 13.95, w: 1.1, sash: two }, { ...flat, y: [15.1, 20.1], lo: 15.95, hi: 18.3, w: 1.08, sash: two }, { ...flat, y: [20.1, 25.1], lo: 20.62, hi: 22.42, w: 0.9, sash: two }];
const bay = (o: Record<string, object>, ks: readonly number[]): Record<string, object> => Object.fromEntries(Object.entries(o).map(([r, w]) => [r, { bays: Object.fromEntries(ks.map((k) => [k, w])) }]));
const midRows = (ks: number[]): FrontPlan['lines'][number]['rows'] => bay({ '1': { w: 1.9, sash: [1, 2] }, '2': { w: 1.68, hi: 13.92 }, '3': { w: 1.68, lo: 16.3, hi: 18.6 }, '4': { w: 1.2, lo: 20.86, hi: 22.95 } }, ks), bayRows = (ks: number[]): FrontPlan['lines'][number]['rows'] => bay({ '1': { w: 1.46 }, '2': { w: 1.52, hi: 14.1 }, '3': { w: 1.52, lo: 16.2, hi: 18.2 } }, ks);
const members = (c: Paint): FrontMember[] => [{ is: 'cornice', y: [5.42, 5.96], d: 0.26, under: 'none' }, { is: 'belt', y: [6.16, 6.34], d: 0.13 }, { is: 'cornice', y: [9.5, 10.36], d: 0.52, under: 'teeth', step: 0.2 }, { is: 'belt', y: [10.3, 10.44], d: 0.24 }, { is: 'belt', y: [11.28, 11.44], d: 0.14 }, { is: 'cornice', y: [20.02, 20.5], d: 0.3, under: 'teeth', step: 0.17, m: c.trim }];
const on = (xs: readonly number[], x: number, L: number): number => { if (x <= xs[0]) return -1 + x / xs[0]; for (let i = 0; i + 1 < xs.length; i++) if (x <= xs[i + 1]) return i + (x - xs[i]) / (xs[i + 1] - xs[i]); return xs.length - 1 + (x - xs[xs.length - 1]) / (L - xs[xs.length - 1]); };

// no. 11
const L11 = 26.49, LW = 28.48, XW = [3.3, 8.2, 10.8, 13.42, 15.97, 18.6, 21.2, 23.8, 26.4], L11b = 13.51, X11b = V.map((v) => L11b - v).reverse();
const N11: FrontPlan = {
  house: 'context-1970', photos: ['commons:Gonzagagasse 11 Wien.jpg', 'commons:Gonzagagasse 17.JPG'], shop: -1, open: true, top: 25.1, wall: YELLOW.wall, trim: YELLOW.trim, rough: YELLOW.rough, sashes: YELLOW.sash,
  lines: [{ edges: [21], at: share(X11b, L11b) }, { edges: [23], at: share(U, L11), rows: midRows([0, 1, 2]), out: [[-1, on(U, MID, L11), ZM]] }, { edges: [0], at: share(XW, LW), rows: bayRows([0]), out: [[-1, on(XW, 6.6, LW), ZB]] }],
  rows, members: [...placed(S, [['No11B', 0], ['No11A', 1], ['No11W', 2]]), ...members(YELLOW), { is: 'sign', line: 1, at: on(U, 21, L11), y: 5.55, z: 0.1, sign: { w: 0.95, h: 1.3, s: ['Aera'], m: '#a3262c', ink: '#efe9e2' } }, { is: 'sign', line: 2, at: on(XW, 12.1, LW), y: 5.4, z: 0.1, sign: { w: 0.95, h: 1.2, s: ['Aera'], m: '#a3262c', ink: '#efe9e2' } }, { is: 'sign', line: 0, at: on(X11b, 11.9 - 1.3, L11b), y: 5.35, z: 0.1, sign: { w: 1.15, h: 0.62, s: ['HOFLEHNER', 'interiors'], m: '#1f2123', ink: '#e6e5e1' } }],
};
// no. 9
const D = lift(0.27), L9 = 26.44, L9b = 13.43, LR = 25.06, XR = [3.35, 7.5, 10, 12.5, 15.05, 17.55, 21.7], X9 = U.map((u) => L9 - u).reverse(), RC: Pt2 = [-0.174 * LR, -0.985 * LR];
const N9: FrontPlan = {
  house: 'context-1967', photos: ['commons:Gonzagagasse 13.JPG', 'commons:Gonzagagasse 14.JPG', 'commons:Gonzagagasse 15.JPG', 'commons:Wien - Gonzagagasse 9 - 01.JPG'], shop: -1, open: true, top: 25.1 + 0.27, wall: CREAM.wall, trim: CREAM.trim, rough: CREAM.rough, sashes: CREAM.sash,
  lines: [{ edges: [5], at: share(XR, LR), rows: D.up(bayRows([0, 6])), out: [[-1, on(XR, 5.6, LR), ZB], [on(XR, 19.5, LR), 7, ZB]] }, { edges: [6, 7], at: share(X9, L9), rows: D.up(midRows([5, 6, 7])), out: [[on(X9, L9 - MID, L9), 8, ZM]] }, { edges: [9], at: share(V, L9b) }],
  rows: rows.map((r, i) => (i ? D.up(r) : r)), members: [...placed(S, [['No9R', 0], ['No9A', 1], ['No9B', 2]]), ...D.up(members(CREAM)), { is: 'sign', line: 0, at: on(XR, 6.2, LR), y: 5.4, z: 0.1, sign: { w: 1.1, h: 1.1, s: ['BILLA'], m: '#d8b51e', ink: '#a3262c' } }],
};
export const frontsC: FrontPlan[] = [N9, N11];
export const gonzagaC: Pieces = {
  gonzagaNo11A: main(YELLOW, L11, false, [[L11 + ZB, 0], [L11 + ZB, -6.6], [L11, -6.6], [L11, -LW]], (q) => { bluePlate(q, L11 - 0.62, 5.1, 0.12, 'Gonzagagasse', '', 0.95); }), gonzagaNo11B: wing(YELLOW, L11b, true),
  gonzagaNo11W: side(YELLOW, LW, XW, [0], [[0, 6.6]], (q) => bluePlate(q, 0.41, 5.1, ZB + 0.12, 'Werdertorgasse', '', 0.68)),
  gonzagaNo9A: D.raise(main(CREAM, L9, true, [RC, [0, 0]], (q) => bluePlate(q, 0.6, 3.2, 0.12, 'Gonzaga-', 'gasse', 0.8))), gonzagaNo9B: D.raise(wing(CREAM, L9b, false)), gonzagaNo9R: D.raise(side(CREAM, LR, XR, [0, 6], [[0, 5.6], [19.5, LR]])),
};

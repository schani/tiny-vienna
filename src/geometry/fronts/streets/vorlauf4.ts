import earcut from 'earcut';
import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance, type Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { cross, go, home, ledge, unit } from './marcaurel5';
import { knob } from './vorlaufhofParts';
import { salter } from './vorlauf4Relief';

/** Vorlaufstraße 4 and Salzgries 3, a house of 1953: smooth walls that step forward and back over the ground floor, two-leaved windows, flat eaves, the salt trader on the cut corner. The last axis of the Vorlaufstraße stands in the entry behind it. See vorlauf4.photos.md. */
export const pieces: Pieces = {};
const WALL = '#bdbcb8', UNDER = '#a9a8a5', PALE: Mat = 'sash#d6d6d2', SILL: Mat = 'metal#c3c4c1', LEAD: Mat = 'metal#4a4d4f', FOOT = 4.1, T = 24.75, ST = 3.1, TE = 25.0, ROOF = 25.92, H = 1.46;
const S0: Pt = [246.18, -739.44], K0: Pt = [213.87, -747.28], K1: Pt = [210.44, -744.32], V1: Pt = [212.98, -715.1], V2: Pt = [213.37, -710.57], SD = unit(S0, K0), CD = unit(K0, K1), VD = unit(K1, V1), LS = 33.25, LV = 29.33, LE = 33.86;
type V3 = [number, number, number];
/** a stretch of wall: from, to, how far it stands out, windows with their width */
interface Bay { a: number; b: number; o: number; xs: Array<[number, number]>; seed: number; up?: number }
const WIDE = 1.62, SLIM = 1.0;
const SB: Bay[] = [{ a: 0, b: 10.0, o: 0.42, xs: [[2.7, WIDE], [6.05, WIDE]], seed: 1 }, { a: 10.0, b: 19.0, o: 1.12, xs: [[13.2, WIDE], [16.25, WIDE]], seed: 20 }, { a: 19.0, b: 25.0, o: 0.6, xs: [[20.2, WIDE], [23.0, SLIM]], seed: 40 }, { a: 25.0, b: LS, o: 1.45, xs: [[27.4, WIDE], [30.5, WIDE]], seed: 60 }];
const VB: Bay[] = [{ a: 0, b: 8.1, o: 1.1, xs: [[1.95, WIDE], [4.8, WIDE]], seed: 80 }, { a: 8.1, b: 12.1, o: 0.55, xs: [[11.0, SLIM]], seed: 100 }, { a: 12.1, b: 20.7, o: 1.2, xs: [[14.85, WIDE], [17.6, WIDE]], seed: 120 }, { a: 20.7, b: LV, o: 0.6, xs: [[24.7, WIDE], [28.2, WIDE]], seed: 140 }, { a: LV, b: LE, o: 0.6, xs: [[31.75, WIDE]], seed: 160, up: 1 }];
const CO = 0.73, KA = cross(go(S0, SD, 0, SB[3].o), SD, go(K0, CD, 0, CO), CD), KB = cross(go(K0, CD, 0, CO), CD, go(K1, VD, 0, VB[0].o), VD), LC = Math.hypot(KB[0] - KA[0], KB[1] - KA[1]);
const along = (p: Pt, d: Pt, q: Pt): number => (q[0] - p[0]) * d[0] + (q[1] - p[1]) * d[1];
SB[3].b = along(S0, SD, KA); VB[0].a = along(K1, VD, KB);

/** window of two leaves (one in the slim ones) in a smooth opening; some stand ajar, some have curtains or a blind */
const LOOK = ['#4b565c', '#5c6568', '#6d7375', '#424d53', '#7b7f7e'];
const win = (g: Part, x: number, w: number, lo: number, n: number): void => {
  const kind = Math.floor(chance(n, 7) * 5), z = -0.27, e = w / 2, two = w > 1.2 || n > 900; stamp(g, `v4 win ${w} ${kind} ${two}`, x, lo, 0, (q) => {
    const c = 0.045, F = (a: number, b: number, ajar: boolean): void => { const m = (a + b) / 2, h = (b - a) / 2; q.pane({ x: m, w: b - a, lo: 0.06, hi: H }, z, PALE, 1, 1, 0.075, ajar ? '#2c3336' : LOOK[kind]); if (ajar) { const p = (u: number, v: number, o = 0): V3 => [m + u, 0.12 + v * (H - 0.2), z + 0.05 + v * 0.17 + o]; q.quad('glass#56636a', p(-h + 0.09, 0.05), p(h - 0.09, 0.05), p(h - 0.09, 0.95), p(-h + 0.09, 0.95)); for (const [u0, u1, v0, v1] of [[-h, h, 0, 0.05], [-h, h, 0.95, 1], [-h, -h + 0.09, 0.05, 0.95], [h - 0.09, h, 0.05, 0.95]]) q.quad(PALE, p(u0, v0, 0.01), p(u1, v0, 0.01), p(u1, v1, 0.01), p(u0, v1, 0.01)); } };
    if (two) { F(-e, 0, false); F(0, e, kind === 1); q.box(PALE, -c, c, 0.06, H, z, z + 0.07); } else F(-e, e, kind === 1);
    if (kind === 2) q.flat('cloth#c9c8c2', -e + 0.08, (two ? -c : e - 0.08), 0.14, H - 0.08, z + 0.012); if (kind === 4) q.flat('cloth#bdbdb8', two ? c + 0.04 : -e + 0.08, e - 0.08, H * 0.5, H - 0.08, z + 0.012);
    q.box(SILL, -e - 0.02, e + 0.02, 0.0, 0.05, z, 0.05, true); q.box(LEAD, -e - 0.02, e + 0.02, -0.018, 0.0, 0, 0.045);
  });
};
const bay = (W: Part, p: Pt, q: Pt, b: Bay, next: [number, number]): void => W.on(p, q, (h) => {
  const g = new Part(), first = b.up ? -b.up : 0, top = TE + 0.02 + (b.up ?? 0) * ST, wins = b.xs.flatMap(([x, w]) => Array.from({ length: 7 - first }, (_, k): Win => ({ x, w, lo: T - ST * (k + first) - H, hi: T - ST * (k + first) })));
  g.wall(WALL, b.a, b.b, FOOT, top, wins, 0, 0.3); wins.forEach((o, i) => win(g, o.x, o.w, o.lo, b.seed + i * 3));
  // flanks where the neighbour stands further back
  const flank = (x: number, back: number, right: boolean, y0 = FOOT): void => { const z = back - b.o; if (z >= -0.01) return; if (right) g.quad(WALL, [x, y0, 0], [x, y0, z], [x, top, z], [x, top, 0]); else g.quad(WALL, [x, y0, z], [x, y0, 0], [x, top, 0], [x, top, z]); }; flank(b.a, next[0], false); flank(b.b, next[1], true); if (b.up) flank(b.a, 0, false, TE);
  h.add(g, 0, 0, b.o);
});
/** ring between the walls above and the line of the ground floor: soffit and roof edge */
const steps = (p: Pt, d: Pt, list: Bay[]): Pt[] => list.flatMap((b) => [go(p, d, b.a, b.o), go(p, d, b.b, b.o)]);
const OUTER: Pt[] = [...steps(S0, SD, SB), ...steps(K1, VD, VB.slice(0, 4))], LINE: Pt[] = [S0, K0, K1, V1];
const ring = (W: Part, outer: Pt[], inner: Pt[], m: Mat, yo: number, yi: number, down: boolean): void => {
  const o = [...outer, ...[...inner].reverse()], t = earcut(o.flat()), v = (i: number): V3 => [o[i][0], i < outer.length ? yo : yi, o[i][1]]; for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [v(t[i]), v(t[i + 1]), v(t[i + 2])], flip = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0; if (!down) W.up(m, a, b, c); else if (flip) W.tri(m, a, c, b); else W.tri(m, a, b, c); }
};
const spread = (pts: Pt[], d: number): Pt[] => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], u = i ? unit(a, p) : unit(p, b), v = i + 1 < pts.length ? unit(p, b) : u, A = go(p, u, 0, d), B = go(p, v, 0, d); return Math.abs(u[0] * v[1] - u[1] * v[0]) < 1e-3 ? A : cross(A, u, B, v); });
const eaves = (W: Part, path: Pt[], y: number): void => { ledge(W, path, [[-0.05, y], [0.52, y], [0.52, y + 0.15], [-0.02, y + 0.15]], WALL); ledge(W, path, [[0.48, y + 0.14], [0.57, y + 0.14], [0.57, y + 0.26], [-0.02, y + 0.26], [-0.02, y + 0.14]], LEAD); };

const BRICK = '#8f5f48', CAPS = '#8b8983', GREENS = ['#4d6632', '#5e7a3b', '#6b8547', '#41592d'];
const chimney = (g: Part, x: number, w: number, z: number, d: number, top: number, pots: number): void => { g.box(BRICK, x - w / 2, x + w / 2, 25.6, top, z - d, z, true); g.box(CAPS, x - w / 2 - 0.05, x + w / 2 + 0.05, top, top + 0.09, z - d - 0.05, z + 0.05, true); for (let k = 0; k < pots; k++) g.limb('metal#a9abab', [x + (k - (pots - 1) / 2) * 0.3, top, z - d / 2], [x + (k - (pots - 1) / 2) * 0.3, top + 0.55, z - d / 2], 0.08, 0.08, 7); };
const bush = (g: Part, x: number, z: number, r: number, n: number): void => { for (let k = 0; k < 7; k++) { const t = chance(n, k) * 6.28, d = chance(n, k + 9) * r * 0.8, h = r * (0.35 + chance(n, k + 20) * 0.4); knob(g, GREENS[(n + k) % 4], [x + Math.cos(t) * d, ROOF + 0.25 + chance(n, k + 30) * r * 0.8, z + Math.sin(t) * d * 0.6], [h, h * 0.8, h], 6); } };
/** gardens on the flat roof with chimneys of bare brick */
const garden = (W: Part): void => {
  W.on(S0, K0, (g) => { chimney(g, 20.6, 1.9, -0.35, 0.62, 29.0, 0); chimney(g, 29.9, 1.1, -0.3, 0.6, 29.2, 2); for (const [x, r] of [[14.0, 0.5], [15.6, 0.6], [17.4, 0.35], [25.6, 0.5], [26.6, 0.6], [31.6, 0.6]]) bush(g, x, x > 25 ? 1.1 : x > 19 ? 0.4 : 0.8, r * 0.7, Math.round(x * 7)); g.limb('metal#8f918e', [19.2, ROOF, -0.6], [19.2, 28.6, -0.6], 0.015, 0.01, 4); });
  W.on(KA, KB, (g) => { chimney(g, LC * 0.44, 0.7, -1.6, 0.5, 30.6, 1); for (const [x, r] of [[0.5, 0.55], [1.2, 0.75], [2.0, 0.6], [2.8, 0.7]]) bush(g, x, -0.1, r * 0.7, Math.round(x * 13)); for (const y of [ROOF + 0.12, ROOF + 1.0]) g.box(PALE, LC * 0.5, LC - 0.2, y, y + 0.045, -0.35, -0.3, true); g.detail(0.03, () => { for (let k = 0; k < 28; k++) g.box(PALE, LC * 0.5 + k * 0.112, LC * 0.5 + k * 0.112 + 0.02, ROOF, ROOF + 1.0, -0.335, -0.315); }); });
  W.on(K1, V1, (g) => { g.box('glass#4d7276', 11.2, 12.9, ROOF, ROOF + 1.1, -1.3, -0.25, true); chimney(g, 27.6, 0.8, -1.3, 0.6, 28.4, 1); });
};

pieces.vorlauf4 = (p) => {
  const W = new Part(); SB.forEach((b, i) => bay(W, S0, K0, b, [i ? SB[i - 1].o : 0, i < 3 ? SB[i + 1].o : 9])); VB.forEach((b, i) => bay(W, K1, V2, b, [i ? VB[i - 1].o : 9, i < 4 ? VB[i + 1].o : 0]));
  // cut corner with the salt trader between the windows over the first floor
  W.on(KA, KB, (g) => { const m = LC / 2, xs = [m - 1.0, m + 1.0], wins = xs.flatMap((x) => Array.from({ length: 7 }, (_, k): Win => ({ x, w: SLIM, lo: T - ST * k - H, hi: T - ST * k }))); g.wall(WALL, 0, LC, FOOT, TE + 0.02, wins, 0, 0.3); wins.forEach((o, i) => win(g, o.x, o.w, o.lo, 1000 + i * 3)); const q = new Part(); salter(q); g.add(q, m, T - ST * 5 - H - 0.04, 0); });
  eaves(W, OUTER, TE); const e = VB[4], end = [go(K1, VD, LV, 0), go(K1, VD, LV, e.o), go(K1, VD, LE, e.o)]; eaves(W, end, TE + ST);
  ring(W, spread(OUTER, 0.5), LINE.map((q, i) => (i === 0 ? go(S0, SD, 0, -0.1) : i === 3 ? go(K1, VD, LV, -0.1) : q)), LEAD, TE + 0.25, ROOF + 0.02, false); ring(W, spread(end, 0.5), [go(K1, VD, LV, -0.1), go(K1, VD, LE, -0.1)], LEAD, TE + ST + 0.25, 28.3, false);
  ring(W, [...OUTER, go(K1, VD, LE, e.o)], [S0, K0, K1, V2], UNDER, FOOT, FOOT, true);
  // thin roof over the shops at the upper end, rain pipe
  W.on(K1, V2, (g) => { g.box('#b3b2ae', 21.0, LE - 0.1, FOOT - 0.02, FOOT + 0.12, 0.3, 1.15, true); g.box(LEAD, 21.0, LE - 0.1, FOOT + 0.12, FOOT + 0.14, 0.3, 1.17, true); g.limb('metal#8f918e', [LE - 0.16, FOOT + 0.1, 0.7], [LE - 0.16, TE + ST, 0.7], 0.05, 0.05, 6); });
  garden(W); home(p, W, S0, K0);
};
const base = { photos: ['commons:Wien (10544348944).jpg', 'commons:Relief Salzhandel by W. Frass.jpg'], wall: WALL, trim: WALL, sashes: PALE, rows: [NONE] };
export const fronts: FrontPlan[] = [
  { ...base, house: 'context-2738', atticDepth: { 2: 1.05 }, shop: FOOT, top: 25.6, lines: [7, 0, 1].map((e) => ({ edges: [e], at: [0.5] })), members: [place(0, LS, []).put('vorlauf4')] },
  { ...base, house: 'context-2739', shop: FOOT - 0.33, top: 27.9, lines: [{ edges: [3], at: [0.5] }], members: [] },
];

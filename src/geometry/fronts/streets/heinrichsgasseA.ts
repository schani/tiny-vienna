import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { blocks, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { carve, none, placed, plateOf } from './ringKit';
import { ionicCap, round } from './textilKit';

/**
 * Franz-Josefs-Kai 45, corner of Heinrichsgasse: cream house of six storeys over a grey ground floor, its corner cut off, with a grey-blue bay window of two storeys standing on three brackets over the shop door.
 * The left end on the quay stands behind a tree: it is drawn like the end at the corner.
 */
const S = 'kai45', M = { wall: '#c5bba3', trim: '#cbc2ac', shade: '#8f866f', low: '#8e9093', lowT: '#96989b', foot: '#85888c', bay: '#565d63', bayT: '#606870', dark: 'sash#4a332d', glass: '#4a5354', black: '#1c1c1d', iron: 'iron#2c2d2e' };
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };
const H = (x: number, w: number, lo: number, hi: number, arch = false): Hole => ({ x, w, lo, hi, arch, as: 'none', open: true, ring: 0 });
/** SLANT: the axis where the record is cut in two on a slant, so that nothing may lie deep in the wall */
const TOP = 24.76, OUT = 0.13, SLANT = 22.38;
/** storeys: wall from and to, window sill and head, width */
const W: [number, number, number, number, number][] = [[5.2, 9.3, 6.08, 8.4, 1.12], [9.3, 13.2, 10.22, 12.25, 1.1], [13.2, 17.0, 14.03, 15.82, 1.08], [17.0, 20.4, 17.48, 19.08, 1.02], [20.4, TOP, 20.6, 22.04, 0.86]];
/** z: depth of the window in the wall */
const sash = (t: Part, w: number, lo: number, hi: number, z = -0.22): void => { const bar = lo + (hi - lo) * 0.64; t.pane({ x: 0, w, lo, hi }, z, M.dark, 2, 1, 0.08, M.glass); t.box(M.dark, -w / 2, w / 2, bar - 0.045, bar + 0.045, z, z + 0.1); const v = lo + (bar - lo) * 0.5; t.box(M.dark, -w / 2 + 0.06, w / 2 - 0.06, v - 0.016, v + 0.016, z, z + 0.05); };
const hood = (t: Part, half: number, y: number, d: number): void => { t.run([[-half, 0], [-half, 0.03], [half, 0.03], [half, 0]], [[0.01, y], [0.08, y + 0.04], [d * 0.8, y + 0.08], [d, y + 0.2], [-0.02, y + 0.28]], M.trim); };
/** dress of one window; proud: it stands in the end that comes forward, where a ledge serves as its hood */
const dress = (t: Part, k: number, proud: boolean): void => {
  const m = M.trim, [, , lo, hi, w] = W[k], e = w / 2;
  if (k < 4) panel(t, m, -e - 0.2, e + 0.2, lo - 0.02, hi + 0.2, 0, 0.19, 0.06);
  if (k === 0) {
    t.box(m, -e - 0.26, e + 0.26, hi + 0.2, hi + 0.27, 0, 0.13); t.detail(0.06, () => { rosette(t, m, 0, hi + 0.42, 0.2, 0.06); for (const s of [-1, 1]) { scroll(t, m, s * 0.62, hi + 0.28, hi + 0.6, 0, 0.12, 0.16); leaf(t, m, [s * 0.18, hi + 0.44], [s * 0.56, hi + 0.34], 0.17, 0.03, 0.1, 0, true); leaf(t, m, [s * 0.2, hi + 0.32], [s * 0.42, hi + 0.24], 0.12, 0.05, 0.08, 0, true); } });
    const h = proud ? 1.0 : 0.6; panel(t, m, -h, h, 5.42, 5.88, 0, 0.05, 0.05); carve(t, m, 0, 5.65, h - 0.08, 0.34, 0.01, true);
  }
  if (k === 1 || k === 2) t.detail(0.06, () => { const y = k === 1 ? 9.86 : 13.72; for (const s of [-1, 1]) t.box(m, s * (e + 0.05) - 0.16, s * (e + 0.05) + 0.16, y - 0.18, y + (k === 1 ? 0.28 : 0.2), 0, 0.05); t.arc(m, 0, y, 0.05, 0.12, 0, 0.05, 0, Math.PI * 2, 10); });
  if (k > 0 && k < 4) scroll(t, m, 0, hi + 0.06, hi + (k === 1 ? 0.62 : 0.5), 0, 0.22, 0.2);
  if (k === 1 && !proud) { const y = 12.9, h = 1.17; t.prism(M.wall, [[-h + 0.1, y + 0.1], [h - 0.1, y + 0.1], [0, y + 0.56]], 0, 0.06); t.run([[-h, 0], [-h, 0.02], [h, 0.02], [h, 0]], [[0.01, y - 0.06], [0.2, y], [0.28, y + 0.1], [0, y + 0.13]], m); for (const s of [-1, 1]) { const o: Pt2[] = [[s * (h + 0.05), y + 0.1], [s * (h + 0.27), y + 0.16], [0, y + 0.74], [0, y + 0.56]]; t.prism(m, s > 0 ? o : [...o].reverse(), 0, 0.3); } }
  if (k === 2) { hood(t, 1.06, 16.34, 0.3); t.box(m, -e - 0.26, e + 0.26, lo - 0.1, lo, 0, 0.13); }
  if (k === 3) { hood(t, 0.94, 19.52, 0.28); for (const s of [-1, 1]) scroll(t, m, s * 0.52, 16.66, 17.0, 0, 0.3, 0.16); }
  if (k === 4) { panel(t, m, -e - 0.06, e + 0.06, lo, hi + 0.06, 0, 0.07, 0.04); t.box(m, -0.09, 0.09, 22.16, 22.62, 0, 0.17); t.box(m, -e, e, 22.42, 22.54, 0, 0.08); }
};
interface Seg { a: number; b: number; z: number }
interface Side { segs: Seg[]; axes: number[]; shop: Hole[]; gate?: number; seed: number }
/** upper storeys of one side */
const upper = (s: Side) => (q: Part): void => {
  const m = M.trim;
  // cheeks where the ends step forward
  s.segs.forEach((g, i) => { const n = s.segs[i + 1]; if (!n) return; for (const [w, y0, y1] of [[M.wall, 5.2, TOP], [M.low, -1.4, 5.2]] as const) q.quad(w, [g.b, y1, n.z], [g.b, y1, g.z], [g.b, y0, g.z], [g.b, y0, n.z], 0.88); });
  for (const g of s.segs) {
    const xs = s.axes.filter((x) => x > g.a && x < g.b), proud = g.z > 0;
    W.forEach(([y0, y1, lo, hi, w], k) => {
      q.wall(M.wall, g.a, g.b, y0, y1, xs.map((x) => H(x, w, lo, hi)), g.z, 0.26); for (const x of xs) { at(q, x, g.z, (t) => sash(t, w, lo, hi, x === SLANT ? -0.05 : -0.22)); stamp(q, `kai45 ${k} ${proud}`, x, 0, g.z, (t) => dress(t, k, proud)); }
      if (k > 3) return; const cut = [g.a + (proud ? 0 : 0.06), ...xs.flatMap((x) => [x - w / 2 - 0.3, x + w / 2 + 0.3]), g.b - (proud ? 0 : 0.06)], [u, v] = [[6.14, 8.7], [10.3, 12.72], [13.98, 16.7], [17.42, 20.1]][k];
      q.detail(0.02, () => { for (let i = 0; i < cut.length; i += 2) if (cut[i + 1] - cut[i] > 0.2) blocks(q, M.wall, cut[i], cut[i + 1], u, v, 0.43, g.z, 0.035, { len: 9 }); });
    });
    // top storey: narrow strips on brackets, over them the frieze with its sunk squares
    const up: number[] = [...xs.flatMap((x) => [x - 0.72, x + 0.72]), ...(proud ? [g.a + 0.17, g.b - 0.17] : [])], mid = [...xs, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2)];
    for (const x of up) stamp(q, 'kai45 strip', x, 0, g.z, (t) => { t.box(m, -0.13, 0.13, 20.6, 22.46, 0, 0.07); t.box(m, -0.17, 0.17, 20.6, 20.74, 0, 0.1); t.box(m, -0.17, 0.17, 22.36, 22.5, 0, 0.11); t.prism(m, [[-0.13, 20.18], [0, 19.98], [0.13, 20.18]], 0, 0.12); t.box(m, -0.15, 0.15, 20.18, 20.3, 0, 0.2); });
    for (const x of [...up, ...mid]) q.box(m, x - (up.includes(x) ? 0.13 : 0.09), x + (up.includes(x) ? 0.13 : 0.09), 22.6, 23.08, g.z, g.z + 0.09); q.box(m, g.a, g.b, 23.08, 23.3, g.z, g.z + 0.09);
  }
};
/** grey ground floor */
const ground = (s: Side) => (q: Part): void => {
  for (const g of s.segs) {
    const hs = s.shop.filter((h) => h.x > g.a && h.x < g.b), gate = s.gate !== undefined && s.gate > g.a && s.gate < g.b ? H(s.gate, 2.2, -0.6, 4.1, true) : undefined, all = [...hs, ...(gate ? [gate] : [])].sort((a, b) => a.x - b.x), cut = [g.a, ...all.flatMap((h) => { const e = h.w / 2 + (h === gate ? 0.34 : 0); return [h.x - e, h.x + e]; }), g.b];
    q.wall(M.low, g.a, g.b, -1.4, 5.2, all, g.z, 0.34);
    for (let i = 0; i < cut.length; i += 2) if (cut[i + 1] > cut[i] + 0.1) { q.box(M.foot, cut[i], cut[i + 1], -1.4, 0.95, g.z, g.z + 0.09); blocks(q, M.low, cut[i] + 0.12, cut[i + 1] - 0.12, 0.98, 4.02, 0.38, g.z, 0.045, { len: 9 }); }
    for (const h of hs) at(q, h.x, g.z, (t) => { const e = h.w / 2; for (const v of [-1, 1]) t.box(M.lowT, v * (e + 0.05) - 0.05, v * (e + 0.05) + 0.05, 0.95, h.hi, 0, 0.06); t.box(M.lowT, -e - 0.1, e + 0.1, h.hi, h.hi + 0.1, 0, 0.06); t.box(M.lowT, -e - 0.2, e + 0.2, h.hi + 0.1, h.hi + 0.22, 0, 0.14); const z = h.x === SLANT ? -0.06 : -0.24, f = h.x === SLANT ? 0.1 : 0; if (f) t.box(M.lowT, e - f, e, -0.6, h.hi, -0.08, 0.01); t.box(M.black, -e, e - f, -0.6, 0.36, -0.3, z + 0.05); t.shop('home', -e, e - f, 0.36, h.hi, z, { frame: M.black, seed: s.seed + Math.round(h.x) }); });
    if (gate) at(q, gate.x, g.z, (t) => { const y = 3.0, m = M.lowT; t.arc(m, 0, y, 1.1, 1.24, 0, 0.12, 0, Math.PI, 18); t.arc(m, 0, y, 1.24, 1.44, 0, 0.07, 0, Math.PI, 18); for (const v of [-1, 1]) { t.box(m, v * 1.27 - 0.17, v * 1.27 + 0.17, 0.95, y, 0, 0.1); t.box(m, v * 1.27 - 0.21, v * 1.27 + 0.21, y - 0.12, y, 0, 0.15); t.box(M.foot, v * 1.27 - 0.2, v * 1.27 + 0.2, -1.4, 0.95, 0, 0.14); scroll(t, m, v * 1.3, 4.05, 4.8, 0, 0.36, 0.3); } const d = '#2f2b29'; t.box(d, -1.1, 1.1, -0.6, 3.0, -0.45, -0.4); t.box(d, -0.05, 0.05, -0.2, 3.0, -0.4, -0.33); t.box(d, -1.1, 1.1, 2.94, 3.08, -0.4, -0.3); for (const v of [-1, 1]) for (const [a, b] of [[0.15, 1.0], [1.15, 2.8]]) panel(t, d, v * 0.56 - 0.42, v * 0.56 + 0.42, a, b, -0.4, 0.09, 0.05);
      t.box(M.foot, -1.1, 1.1, -0.6, 0.04, -0.42, 0.03);
      for (const side of [-1, 1]) {
        const c = side * 0.093;
        t.box('metal#735334', c - 0.029, c + 0.029, 0.95, 1.23, -0.4, -0.375);
        t.box('metal#9f7c47', c - 0.016, c + 0.016, 1.05, 1.09, -0.375, -0.290);
        t.box('metal#bd9858', c - 0.055, c + 0.055, 1.05, 1.09, -0.290, -0.265);
      }
      t.pane({ x: 0, w: 2.2, lo: 3.08, hi: 4.1, arch: true }, -0.4, d, 2, 1, 0.07, M.glass); });
  }
};
/** black box of the shop, standing out from the wall, lettered on both sides */
const blade = (q: Part, x: number, z: number, w: number, y0: number, y1: number, text: readonly string[]): void => { q.box(M.black, x - 0.07, x + 0.07, y0, y1, z + 0.16, z + 0.16 + w); for (const y of [y0 + 0.1, y1 - 0.1]) q.box(M.iron, x - 0.02, x + 0.02, y - 0.02, y + 0.02, z, z + 0.16); for (const s of [-1, 1]) q.on(s > 0 ? [x + 0.07, z + 0.16 + w] : [x - 0.07, z + 0.16], s > 0 ? [x + 0.07, z + 0.16] : [x - 0.07, z + 0.16 + w], (t, l) => text.forEach((c, i) => { const h = Math.min(0.2, (l / c.length) * 1.15); t.text('#e4e3df', c, l / 2, (y0 + y1) / 2 + ((text.length - 1) / 2 - i) * (h + 0.09) - h / 2, h, 0.001, 0.006, h * 37); })); };
const teeth = (q: Part, p: readonly Pt2[]): void => { for (let i = 0; i + 1 < p.length; i++) q.on(p[i], p[i + 1], (t, l) => { if (l > 0.4) t.detail(0.1, () => { const n = Math.round(l / 0.3); for (let k = 0; k < n; k++) t.box(M.trim, ((k + 0.22) * l) / n, ((k + 0.78) * l) / n, 23.44, 23.66, 0.08, 0.24); }); }); };
/** ledges along the whole wall; proud: the pieces that stand forward, which have two ledges more */
const ledges = (p: Pt2[], proud: Pt2[][]) => (q: Part): void => {
  const m = M.trim; round(q, M.lowT, p, 4.72, 5.24, 0.42); q.run(p, [[0, 5.92], [0.08, 5.95], [0.13, 6.02], [0.12, 6.08], [0, 6.1]], m); round(q, m, p, 9.02, 9.58, 0.4); q.run(p, [[0, 10.08], [0.08, 10.11], [0.13, 10.18], [0.12, 10.23], [0, 10.25]], m); round(q, m, p, 16.88, 17.34, 0.44); q.run(p, [[0, 20.26], [0.1, 20.3], [0.2, 20.36], [0.22, 20.52], [0, 20.6]], m); q.run(p, [[0, 22.48], [0.1, 22.5], [0.13, 22.6], [0, 22.63]], m);
  q.run(p, [[0, 23.22], [0.1, 23.26], [0.12, 23.4], [0.08, 23.42], [0.08, 23.66], [0.28, 23.7], [0.34, 23.84], [0.66, 23.94], [0.7, 24.1], [0.74, 24.12], [0.8, 24.34], [0.9, 24.62], [0.92, TOP], [-0.6, TOP + 0.12]], m); teeth(q, p); for (const g of proud) round(q, m, g, 12.98, 13.42, 0.4);
};

const TK = (56 * Math.PI) / 180, TH = (43 * Math.PI) / 180, e1 = OUT * Math.tan(TK / 2), e2 = OUT * Math.tan(TH / 2);
const LK = 30.11, CUT = 23.85, LH = 26.31, LC = 2.99, KA = [1.8, 4.74, 7.68, 10.62, 13.56, 16.5, 19.44, 22.38, 25.32, 28.26], HA = [1.7, 5.15, 7.53, 9.9, 12.3, 14.65, 17.05, 19.4, 21.8, 24.2], E1 = 3.3;
const shopAt = (x: number, w = 1.2): Hole => H(x, w, -0.5, 3.98);
const quayL: Side = { segs: [{ a: 0, b: E1, z: OUT }, { a: E1, b: CUT, z: 0 }], axes: KA, shop: [1.8, 4.55, 7.5, 16.5, 19.44, 22.38].map((x) => shopAt(x)), gate: 12.09, seed: 11 };
const quayR: Side = { segs: [{ a: CUT, b: LK - E1, z: 0 }, { a: LK - E1, b: LK + e1, z: OUT }], axes: KA, shop: [25.32, 28.26].map((x) => shopAt(x, x > 28 ? 1.32 : 1.2)), seed: 21 };
const lane: Side = { segs: [{ a: -e2, b: E1, z: OUT }, { a: E1, b: LH, z: 0 }], axes: HA, shop: HA.map((x) => shopAt(x, x > 2 ? 1.12 : 1.28)), seed: 41 };
const move = (dx: number, dy: number, f: (q: Part) => void) => (q: Part): void => { const t = new Part(); f(t); q.add(t, dx, dy, 0); };
// the ledges turn both corners: points of the two streets seen from the cut corner
const K = (d: number, z: number): Pt2 => [-Math.cos(TK) * d - Math.sin(TK) * z, -Math.sin(TK) * d + Math.cos(TK) * z], L = (d: number, z: number): Pt2 => [LC + Math.cos(TH) * d + Math.sin(TH) * z, -Math.sin(TH) * d + Math.cos(TH) * z];
const C1: Pt2 = [-e1, OUT], C2: Pt2 = [LC + e2, OUT];
const turn: Pt2[] = [K(LK - CUT + 0.02, 0), K(E1, 0), K(E1, OUT), C1, C2, L(E1, OUT), L(E1, 0), L(LH, 0)], turnP: Pt2[] = [K(E1, 0), K(E1, OUT), C1, C2, L(E1, OUT), L(E1, 0)];
const quayP: Pt2[] = [[0, -0.3], [0, OUT], [E1, OUT], [E1, 0], [CUT, 0]];

/** the cut corner with its bay window */
const corner = (q: Part): void => {
  const c = LC / 2, m = M.trim, z = OUT, a = -e1, b = LC + e2; q.wall(M.low, a, b, -1.4, 5.2, [H(c, 1.66, -0.5, 3.98)], z, 0.4); for (const s of [-1, 1]) { const p = c + s * 0.86, r = s > 0 ? b : a, [x0, x1] = [Math.min(p, r), Math.max(p, r)]; q.box(M.foot, x0, x1, -1.4, 0.95, z, z + 0.09); blocks(q, M.low, x0 + (s > 0 ? 0.13 : 0), x1 - (s > 0 ? 0 : 0.13), 0.98, 4.4, 0.38, z, 0.045, { len: 9 }); }
  at(q, c, z, (t) => { for (const v of [-1, 1]) t.box(M.lowT, v * 0.9 - 0.07, v * 0.9 + 0.07, 0.1, 3.98, 0, 0.07); t.box(M.lowT, -0.97, 0.97, 3.98, 4.12, 0, 0.07); t.box(M.foot, -0.83, 0.83, -1.4, 0.1, -0.4, 0.02); t.shop('home', -0.83, 0.83, 0.1, 3.98, -0.32, { frame: M.dark, seed: 5, door: true }); });
  const holes = W.map(([, , lo, hi, w], k) => (k < 2 ? H(c, 1.6, lo, hi + 0.3) : H(c, k === 2 ? 1.28 : w + 0.06, k === 2 ? 14.38 : lo, hi)));
  W.forEach(([y0, y1, , , ], k) => { const h = holes[k]; q.wall(M.wall, a, b, y0, y1, [h], z, 0.26); if (k > 1) at(q, c, z, (t) => sash(t, h.w, h.lo, h.hi)); if (k < 4) { const [u, v] = [[6.14, 8.7], [10.3, 12.72], [14.4, 16.7], [17.42, 20.1]][k], g = (k < 2 ? 1.1 : h.w / 2 + 0.28); for (const [x0, x1] of [[a, c - g], [c + g, b]]) if (x1 - x0 > 0.15) q.detail(0.02, () => blocks(q, M.wall, x0, x1, u, v, 0.43, z, 0.035, { len: 9 })); } if (k > 1) stamp(q, `kai45 ${k} true`, c, 0, z, (t) => dress(t, k, true)); });
  for (const x of [a + 0.2, c - 0.72, c + 0.72, b - 0.2]) { at(q, x, z, (t) => { t.box(m, -0.13, 0.13, 20.6, 22.46, 0, 0.07); t.box(m, -0.17, 0.17, 20.6, 20.74, 0, 0.1); t.box(m, -0.17, 0.17, 22.36, 22.5, 0, 0.11); t.prism(m, [[-0.13, 20.18], [0, 19.98], [0.13, 20.18]], 0, 0.12); t.box(m, -0.15, 0.15, 20.18, 20.3, 0, 0.2); t.box(m, -0.13, 0.13, 22.6, 23.08, 0, 0.09); }); } q.box(m, c - 0.09, c + 0.09, 22.6, 23.08, z, z + 0.09); q.box(m, a, b, 23.08, 23.3, z, z + 0.09); for (const s of [-1, 1]) q.detail(0.05, () => rosette(q, m, c + s * 0.34, 22.86, 0.18, z + 0.02));
  // bay window
  at(q, c, z, (t) => {
    const g = M.bay, r = M.bayT, d = 0.66, e = 1.06; t.prism(M.low, [[-1.0, 4.62], [-0.8, 4.3], [0.8, 4.3], [1.0, 4.62], [1.12, 4.96], [-1.12, 4.96]], 0, 0.12); for (const x of [-0.92, 0, 0.92]) { scroll(t, M.lowT, x, 4.5, 4.98, 0, 0.66, 0.3); t.box(M.lowT, x - 0.18, x + 0.18, 4.92, 5.0, 0, 0.72); } t.box(r, -1.3, 1.3, 5.0, 5.2, 0, 0.86); t.box(r, -1.36, 1.36, 5.2, 5.28, 0, 0.92);
    for (const [y, w0, w1, top] of [[5.28, 6.42, 8.87, 9.9], [9.9, 10.7, 13.0, 13.9]] as [number, number, number, number][]) {
      t.box(g, -e - 0.06, e + 0.06, y, w0 - 0.06, 0, d + 0.06); t.run([[-e - 0.06, 0], [-e - 0.06, d + 0.06], [e + 0.06, d + 0.06], [e + 0.06, 0]], [[0, w0 - 0.16], [0.05, w0 - 0.12], [0.05, w0 - 0.05], [-0.12, w0 - 0.02]], r); const yc = (y + w0) / 2 - 0.08; at(t, 0, d + 0.06, (u) => { for (const s of [-1, 1]) panel(u, r, s * 0.46 - 0.3, s * 0.46 + 0.3, yc - 0.19, yc + 0.19, 0, 0.05, 0.04); rosette(u, r, 0, yc, 0.15, 0.03); });
      for (const s of [-1, 1]) { t.box(g, s > 0 ? 0.86 : -e, s > 0 ? e : -0.86, w0 - 0.06, w1 + 0.1, 0, d); t.box(r, s * 0.97 - 0.07, s * 0.97 + 0.07, w0 + 0.1, w1 - 0.1, d, d + 0.03); t.on(s > 0 ? [e, d] : [-e, 0], s > 0 ? [e, 0] : [-e, d], (u, l) => panel(u, r, 0.1, l - 0.1, w0 + 0.1, w1 - 0.1, 0, 0.06, 0.03)); }
      t.box('#2b2d2e', -0.86, 0.86, w0 - 0.06, w1 + 0.1, 0.1, 0.14); at(t, 0, d, (u) => { u.pane({ x: 0, w: 1.72, lo: w0 - 0.02, hi: w1 }, -0.12, M.dark, 2, 1, 0.1, M.glass); const v = w1 - (w1 - w0) * 0.36; u.box(M.dark, -0.86, 0.86, v - 0.06, v + 0.06, -0.12, -0.02); });
      t.box(g, -e, e, w1, top - 0.02, 0, d + 0.02); at(t, 0, d + 0.02, (u) => u.dentils(r, -0.82, 0.82, w1 + 0.12, w1 + 0.42, 0, 0.04, 0.1)); for (const s of [-1, 1]) at(t, 0, d, (u) => ionicCap(u, r, s * 0.97, w1 + 0.46, 0.2, 0.04)); t.run([[-e, 0], [-e, d + 0.02], [e, d + 0.02], [e, 0]], [[0, w1 + 0.46], [0.06, w1 + 0.5], [0.1, w1 + 0.6], [0.24, w1 + 0.66], [0.28, w1 + 0.84], [-0.05, w1 + 0.9]], r);
    }
    t.box(g, -e, e, 13.9, 14.32, 0.1, d); t.box(r, -e - 0.04, e + 0.04, 14.3, 14.38, 0, d + 0.05); for (const s of [-1, 1]) { t.box(r, s * 0.96 - 0.12, s * 0.96 + 0.12, 13.88, 14.42, d - 0.18, d + 0.07); t.ball(r, [s * 0.96, 14.5, d - 0.05], [0.08, 0.09, 0.08], 8); } t.detail(0.03, () => { for (const y of [14.46, 14.68]) t.box(M.iron, -0.92, 0.92, y, y + 0.018, d - 0.06, d - 0.04); for (let k = 0; k <= 9; k++) t.box(M.iron, -0.9 + k * 0.2 - 0.008, -0.9 + k * 0.2 + 0.008, 14.38, 14.69, d - 0.06, d - 0.04); });
  });
};
const signs = (q: Part): void => {
  q.on(K(LK - CUT, 0), K(0, 0), (t) => { const o = LK - CUT; blade(t, o - 3.55, 0.05, 1.45, 3.3, 3.95, ['MODULNOVA']); blade(t, 0.6, 0.03, 0.6, 3.2, 4.0, ['MODUL', 'NOVA']); plateOf(t, o - 0.62, 3.98, OUT + 0.05, '1., Franz-Josefs-Kai', 0.8); });
  q.on(L(0, 0), L(LH, 0), (t) => { plateOf(t, 0.55, 3.98, OUT + 0.05, '1., Heinrichsgasse', 0.8); for (const x of [3.85, 11.1, 18.2]) blade(t, x, 0.03, 0.6, 3.2, 4.0, ['MODUL', 'NOVA']); });
};
const both = (s: Side) => (q: Part): void => { upper(s)(q); ground(s)(q); }, X0 = -(LK - 7.12);
export const frontsA: FrontPlan[] = [
  { house: 'context-2789', photos: ['commons:Franzjosefskai45.JPG', 'commons:2016 04 16 Wien 233 (27826570180).jpg'], shop: -1, open: true, top: TOP + 0.06, wall: M.wall, trim: M.trim, sashes: M.dark, lines: [{ edges: [5], at: [] }], rows: [none], members: placed(S, [['K', 0], ['Kl', 0]]) },
  { house: 'context-2018', photos: ['commons:Franzjosefskai45.JPG', 'commons:2016 04 16 Wien 233 (27826570180).jpg'], shop: -1, open: true, top: TOP, wall: M.wall, trim: M.trim, sashes: M.dark, lines: [0, 1, 2].map((e) => ({ edges: [e], at: [] })), rows: [none], members: placed(S, [['Q', 0], ['C', 1], ['Cl', 1], ['Z', 1], ['H', 2]]) },
];
export const heinrichsgasseA: Pieces = {
  [`${S}K`]: move(0, 0.057, both(quayL)), [`${S}Kl`]: move(0, 0.057, (q) => { ledges(quayP, [quayP.slice(0, 4)])(q); blade(q, 21.0, 0.03, 0.6, 3.2, 4.0, ['MODUL', 'NOVA']); blade(q, 18.0, 0.03, 0.6, 3.2, 4.0, ['MODUL', 'NOVA']); }),
  [`${S}Q`]: move(X0, 0, both(quayR)), [`${S}C`]: corner, [`${S}Cl`]: ledges(turn, [turnP]), [`${S}Z`]: signs, [`${S}H`]: both(lane),
};

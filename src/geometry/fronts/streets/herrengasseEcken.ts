import type { Pt2 } from '../../../types';
import { pilaster } from '../../heroes/eastKit';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import { each, from, ground, hood, lantern, leaves, letters, sill, type Hole } from './herrengassePieces';

/** The two corner houses of the 19th century: Herrengasse 17 at the Bankgasse and Landhausgasse 2 (Herrengasse 15). */
const IRON = 'iron#25272a', both = [-1, 1] as const;

// ---------------------------------------------------------------- Herrengasse 17

export const BANK = { wall: '#d9d4c9', trim: '#cfc09c', foot: '#b3aa9c', sash: 'sash#54302c', length: 33.07, axes: [2.05, 5.25, 8.35, 12.86, 16.76, 20.66, 24.75, 27.9, 31.05], side: 10.43, sideAxes: [2.05, 5.2, 8.4], out: 0.5 } as const;
const K = BANK;
const canopyRed = 'metal#4a2a2a';
/** a wing: shop under a canopy of iron and glass, over it round windows in niches with an archivolt, blind arches over the first floor */
function wing(q: Part, a: number, b: number, X: readonly number[], shop: { words: string[]; kind: 'art' | 'home' | 'books'; door: number; blade?: boolean; plain?: boolean } | null): void {
  const m = K.trim, spring = 4.56, R = 0.92, T = 2.52;
  // openings of the shop below, niches above; the wall in two heights
  const w = (k: number) => (shop && k === shop.door ? 1.3 : k === (X[0] - a < b - X[2] ? 0 : 2) ? 1.9 : 1.55);
  q.wall(K.wall, a, b, -1, 3.2, X.map((x, k) => ({ x, w: w(k), lo: shop && k === shop.door ? -1 : 0.42, hi: T })), 0, 0.3);
  q.wall(K.wall, a, b, 3.2, 6.7, X.map((x) => ({ x, w: 2 * R, lo: 3.34, hi: spring + R, arch: true })), 0, 0.16);
  // cladding of rough stone between the openings
  const edges = [a, ...X.flatMap((x, k) => [x - w(k) / 2, x + w(k) / 2]), b];
  for (let i = 0; i < edges.length; i += 2) { q.box(K.foot, edges[i], edges[i + 1], -1, 1.5, 0, 0.1); q.run([[edges[i], 0], [edges[i + 1], 0]], [[0.1, 1.44], [0.1, 1.5], [0, 1.56]], K.foot); }
  X.forEach((x, k) => {
    const h = w(k) / 2, frame = 'metal#2b2322';
    if (shop && k === shop.door) {
      q.shop(shop.kind, x - h + 0.04, x + h - 0.42, 0.02, T, -0.16, { frame, door: true, unit: [X[0] - 1, X[2] + 1] }); q.shop(shop.kind, x + h - 0.38, x + h - 0.04, 0.3, T, -0.16, { frame, unit: [X[0] - 1, X[2] + 1] });
      q.box('metal#2b2322', x - h, x + h, -1, 0.02, -0.3, 0.02); q.detail(0.04, () => { for (const y of [0.95, 1.05, 1.15]) q.limb('metal#b59a5a', [x - h + 0.14, y, -0.08], [x + h - 0.52, y - 0.05, -0.08], 0.012, 0.012, 5); });
      return;
    }
    if (!shop) { q.casement({ x, w: w(k), lo: 0.42, hi: T }, -0.2, K.sash, 2, 3, '#33424a'); return; }
    // the glass comes forward in a bow of three panes over a stone foot
    const bow: Pt2[] = [[x - h + 0.02, 0.03], [x - h + 0.3, 0.3], [x + h - 0.3, 0.3], [x + h - 0.02, 0.03]];
    for (let i = 0; i < 3; i++) q.on(bow[i], bow[i + 1], (g, l) => { g.shop(shop.kind, 0.03, l - 0.03, 0.62, T, 0, { frame, unit: i === 1 ? [X[0] - 1 - bow[i][0], X[2] + 1 - bow[i][0]] : undefined }); });
    q.run([[x - h, 0], [x - h + 0.28, 0.36], [x + h - 0.28, 0.36], [x + h, 0]], [[0, -1], [0, 0.56], [0.02, 0.58], [0.02, 0.62], [-0.3, 0.64]], K.foot);
    q.detail(0.04, () => { q.box('#2c2a28', x - 0.34, x + 0.34, 0.16, 0.42, 0.36, 0.375); });
  });
  if (shop && !shop.plain) {
    // canopy: glazed lid on a red frame, the words on its front
    const [l, r] = [X[0] - w(0) / 2 - 0.4, X[2] + w(2) / 2 + 0.4], d = 0.95, posts = [l + 0.02, ...X.flatMap((x) => [x - 1.12, x + 1.12]).filter((x) => x > l + 0.2 && x < r - 0.2), r - 0.02];
    q.box(canopyRed, l, r, T, T + 0.05, d - 0.05, d); q.box(canopyRed, l, r, T + 0.42, T + 0.47, d - 0.05, d + 0.01); q.box('#5e2730', l + 0.03, r - 0.03, T + 0.05, T + 0.42, d - 0.06, d - 0.02);
    for (const x of [l, r - 0.05]) { q.box(canopyRed, x, x + 0.05, T, T + 0.47, 0, d); }
    q.quad('metal#544645', [l, T + 0.47, d], [r, T + 0.47, d], [r, T + 0.66, 0], [l, T + 0.66, 0]); q.quad('metal#544645', [l, T + 0.02, 0], [r, T + 0.02, 0], [r, T + 0.02, d - 0.03], [l, T + 0.02, d - 0.03], 0.7);
    for (const x of posts) { q.box(canopyRed, x - 0.02, x + 0.02, T, T + 0.47, d - 0.05, d + 0.01); q.limb(canopyRed, [x, T + 0.49, d], [x, T + 0.68, 0.02], 0.02, 0.02, 4); }
    X.forEach((x, k) => shop.words[k] && letters(q, '#e8e6e0', shop.words[k], x, T + 0.235, 0.24, d - 0.018, 2.1, 0.012, false));
    if (shop.blade) { const x = a + 0.72; q.limb(IRON, [x, 3.85, 0], [x, 3.85, 1.0], 0.02, 0.02, 5); q.box('#2a2728', x - 0.1, x + 0.1, 2.95, 3.75, 0.12, 1.0); q.on([x - 0.1, 1.0], [x - 0.1, 0.12], (g, l2) => { void l2; g.flat('#8f3230', 0.05, 0.83, 3.0, 3.7, 0.004); g.text('#2a2324', 'art', 0.44, 3.36, 0.24, 0.008, 0, 6.6); g.text('#eceae6', 'galerie', 0.44, 3.17, 0.1, 0.008, 0, 6.6); g.text('#eceae6', 'artziwna', 0.44, 3.05, 0.1, 0.008, 0, 6.6); }); }
  }
  // windows in the niches, archivolts, the band they stand on
  for (const x of X) stamp(q, 'k17 niche', x, 0, 0, (p) => {
    p.wall(K.wall, -R, R, 3.3, spring + R + 0.02, [{ x: 0, w: 1.2, lo: 3.5, hi: spring + 0.62, arch: true }], -0.16, 0.2);
    p.casement({ x: 0, w: 1.2, lo: 3.5, hi: spring + 0.62, arch: true }, -0.3, K.sash, 2, 2, '#33424a'); p.box(K.sash, -0.62, 0.62, 3.44, 3.52, -0.3, -0.08);
    for (const s of both) p.box(m, Math.min(s * 0.6, s * R), Math.max(s * 0.6, s * R), spring - 0.12, spring + 0.02, -0.16, -0.08);
    p.arc(m, 0, spring, R, R + 0.24, 0, 0.1, 0, Math.PI, 20); p.arc(m, 0, spring, R + 0.17, R + 0.27, 0, 0.16, 0, Math.PI, 20);
  });
  const free = [a, ...X.flatMap((x) => [x - R, x + R]), b];
  for (let i = 0; i < free.length; i += 2) { const [u, v] = [free[i], free[i + 1]]; const o: Pt2[] = [...(i ? [[u, -0.1] as Pt2] : []), [u, 0], [v, 0], ...(i < free.length - 2 ? [[v, -0.1] as Pt2] : [])]; q.run(o, [[0, 4.16], [0.05, 4.18], [0.05, 4.26], [0.03, 4.28], [0.03, 4.36], [0.12, 4.46], [0.16, 4.5], [0.16, 4.58], [0, 4.62]], m); }
  // first floor: band at the head of the windows, blind arches over them
  const free1 = [a, ...X.flatMap((x) => [x - 0.76, x + 0.76]), b];
  for (let i = 0; i < free1.length; i += 2) q.run([[free1[i], 0], [free1[i + 1], 0]], [[0, 10.72], [0.05, 10.74], [0.05, 10.9], [0.12, 11.0], [0.16, 11.06], [0.16, 11.16], [0, 11.2]], m);
  each(q, 'k17 blind', [...X], (p) => { p.run([[-0.78, 0], [0.78, 0]], [[0, 10.82], [0.03, 10.84], [0.05, 11.04], [0.07, 11.1], [0, 11.14]], m); p.arc('#c9c3b7', 0, 11.18, 0, 0.76, 0, 0.006, 0, Math.PI, 18); p.arc(m, 0, 11.18, 0.76, 1.0, 0, 0.09, 0, Math.PI, 20); p.arc(m, 0, 11.18, 0.94, 1.04, 0, 0.14, 0, Math.PI, 20); p.arc(m, 0, 11.18, 0.5, 0.56, 0.006, 0.03, 0, Math.PI, 16); });
}
const bank = from((q) => {
  const X = [...K.axes], L = K.length, m = K.trim, D = K.out;
  wing(q, 0, 10.2, X.slice(0, 3), { words: ['gemälde', 'artziwna', 'skulpturen'], kind: 'art', door: 1, blade: true });
  wing(q, 23.33, L, X.slice(6), { words: ['flying tiger', 'copenhagen', ''], kind: 'home', door: 1 });
  // ---- middle part
  const p = new Part(), [a, b] = [10.2, 23.33], C = X[4], side = [X[3], X[5]];
  p.wall(K.wall, a, b, -1, 6.7, [...side.map((x) => ({ x, w: 1.0, lo: 1.72, hi: 3.85 })), { x: C, w: 2.1, lo: -1, hi: 4.55 }], 0, 0.34);
  for (const x of [a, b]) q.quad(K.wall, ...((x === a ? [[x, -1, 0], [x, -1, D], [x, 6.7, D], [x, 6.7, 0]] : [[x, -1, D], [x, -1, 0], [x, 6.7, 0], [x, 6.7, D]]) as [V3, V3, V3, V3]));
  for (const [u, v] of [[a, C - 1.4], [C + 1.4, b]]) { p.box(K.foot, u, v, -1, 0.72, 0, 0.1); p.run([[u, 0], [v, 0]], [[0.1, 0.68], [0.1, 0.74], [0, 0.78]], K.foot); p.run([[u + 0.5, 0], [v - 0.12, 0]], [[0, 1.52], [0.13, 1.54], [0.18, 1.62], [0.18, 1.68], [0, 1.71]], m); }
  each(p, 'k17 low', side, (g) => { g.casement({ x: 0, w: 1.0, lo: 1.72, hi: 3.85 }, -0.2, K.sash, 2, 4, '#33424a'); panel(g, m, -0.68, 0.68, 1.7, 4.03, 0, 0.18, 0.07); g.box(m, -0.62, 0.62, 4.02, 4.26, 0, 0.05); g.run([[-0.84, 0], [0.84, 0]], [[0, 4.24], [0.1, 4.26], [0.16, 4.36], [0.28, 4.42], [0.28, 4.52], [0, 4.56]], m); });
  // gate: high leaves with a panelled beam, scrolls carry the ledge
  leaves(p, 'sash#54302c', C, 2.1, 0, 3.35, -0.3); p.box('sash#4a2a26', C - 1.05, C + 1.05, 3.32, 3.5, -0.32, -0.16); p.flat('sash#54302c', C - 1.05, C + 1.05, 3.5, 4.55, -0.28); for (const s of both) { panel(p, 'sash#54302c', C + s * 0.52 - 0.42, C + s * 0.52 + 0.42, 3.62, 4.42, -0.28, 0.1, 0.05); bevel(p, 'sash#54302c', [[C + s * 0.52 - 0.24, 3.78], [C + s * 0.52 + 0.24, 3.78], [C + s * 0.52 + 0.24, 4.26], [C + s * 0.52 - 0.24, 4.26]], -0.28, 0.05, 0.08); }
  p.box(m, C - 1.05, C + 1.05, 0, 0.04, -0.4, 0.06);
  for (const s of both) { const f = (u: number, v: number): Pt2 => [Math.min(C + s * u, C + s * v), Math.max(C + s * u, C + s * v)]; p.box(m, ...f(1.05, 1.36), 0.5, 4.86, 0, 0.12); p.box(m, ...f(1.24, 1.36), 0.5, 4.86, 0.12, 0.17); p.box(K.foot, ...f(1.03, 1.42), -1, 0.5, 0, 0.22); scroll(p, m, C + s * 1.58, 4.3, 5.62, 0, 0.62, 0.34); p.box(m, ...f(1.4, 1.76), 3.9, 4.3, 0, 0.06); }
  p.box(m, C - 1.36, C + 1.36, 4.55, 4.86, 0, 0.14); p.box(m, C - 1.4, C + 1.4, 4.9, 5.55, 0, 0.08); panel(p, m, C - 1.2, C + 1.2, 5.0, 5.46, 0.08, 0.06, 0.03);
  p.run([[C - 1.86, 0], [C + 1.86, 0]], [[0, 5.58], [0.3, 5.62], [0.62, 5.64], [0.62, 5.78], [0.7, 5.86], [0.76, 5.98], [0.76, 6.06], [0, 6.2]], m);
  p.box('#26345c', C + 1.95, C + 2.25, 3.2, 3.42, 0, 0.03); p.text('#e9e8e2', '17', C + 2.1, 3.25, 0.12, 0.032, 0, 6.4, true); p.box('#c9d2cc', C + 1.95, C + 2.3, 1.95, 2.75, 0, 0.03);
  lantern(p, C - 2.35, 3.5); lantern(p, b - 0.6, 3.5);
  // giant pilasters over both floors, gabled hoods between them
  for (const x of [a + 0.62, (X[3] + C) / 2, (C + X[5]) / 2, b - 0.62]) stamp(p, 'k17 pilaster', x, 0, 0, (g) => pilaster(g, m, 0, 0.72, 7.05, 17.22, 0, 0.16, 'corinthian'));
  each(p, 'k17 hood', [X[3], C, X[5]], (g) => hood(g, m, 0.72, 10.22, 10.95, { gable: 0.42, out: 0.32, w: 0.18 }));
  each(p, 'k17 sill', [X[3], C, X[5]], (g) => sill(g, m, 0.7, 13.5, 0.01, 0.01));
  q.add(p, 0, 0, D);
  // dormers with a round window
  for (const x of [4.2, 11.6, 16.8, 22, 28.8]) stamp(q, 'k17 dormer', x, 21.9, -0.5, (g) => { g.box(K.wall, -0.6, 0.6, -0.6, 1.0, -2.6, 0); g.pane({ x: 0, w: 0.7, lo: 0.15, hi: 1.15, arch: true }, 0.015, 'sash#d9d6cc', 2, 2, 0.05, '#33424a'); g.prism(K.wall, [[-0.6, 1.0], [0.6, 1.0], [0, 1.55]], -0.3, 0); for (const s of both) { const c: V3[] = [[s * 0.76, 0.94, 0.16], [s * 0.76, 0.94, -2.6], [0, 1.66, -2.6], [0, 1.66, 0.16]]; g.quad('metal#5a605c', ...((s > 0 ? c : c.reverse()) as [V3, V3, V3, V3])); } });
});
const bankSide = from((q) => { wing(q, 0, K.side, K.sideAxes, { words: [], kind: 'home', door: 9, plain: true }); });

// ---------------------------------------------------------------- Landhausgasse 2, Herrengasse 15

export const ZIR = { wall: '#d3cfc6', trim: '#cbc6bc', rough: '#d0ccc3', foot: '#aba69c', sash: 'sash#e0ded7', length: 20.42, axes: [3.75, 8.9, 11.9, 14.92, 17.95], long: 57.36, side: Array.from({ length: 17 }, (_, i) => (i === 16 ? 53.61 : 2.6 + i * 3.054)) } as const;
const Z = ZIR, BLACK = '#22211f';
const zirkus = (street: 'long' | 'main') => from((q) => {
  const main = street === 'main', L = main ? Z.length : Z.long, X = [...(main ? Z.axes : Z.side)], n = X.length, m = Z.trim, wood = 'sash#26221f';
  // counted from the corner: the shop, windows, the gates in the 6th and 12th arch
  const k = (i: number) => (main ? i : n - 1 - i);
  const holes = X.map((x, i): Hole => {
    if (!main && k(i) === 0) return { x, w: 3.5, lo: 0.12, hi: 4.0, as: 'none', ring: 0.18, open: true };
    if (main && i === 4) return { x: x + 0.2, w: 2.7, lo: 0.3, hi: 3.9, as: 'none', ring: 0.1, open: true };
    if (!main && (k(i) === 5 || k(i) === 11)) return { x, w: 1.95, lo: -1, hi: 6.0, arch: true, as: 'door', m: 'sash#55251f', wedge: 0.52, ring: 0.1, light: 'glass', half: 1.6 };
    const shop = main ? i < 4 : k(i) < 4;
    return { x, w: 1.4, lo: main && i === 0 ? 0.02 : shop ? 0.5 : 1.5, hi: 5.8, arch: true, as: shop ? (main && i === 0 ? 'glazed' : 'shop') : 'sash', kind: main ? (i < 2 ? 'fashion' : 'men') : 'fashion', m: shop ? wood : Z.sash, wedge: 0.5, ring: 0.06, rows: 5 };
  });
  ground(q, { length: L, top: 7.4, wall: Z.wall, rough: Z.rough, trim: m, foot: [1.5, 0.1, Z.foot], course: 0.44, len: 1.15, deep: 0.05, from: 1.52, to: 7.38, holes });
  // band at the springing of the arches
  const gaps = [0, ...X.flatMap((x, i) => { const h = holes[i], w = h.arch ? h.w / 2 + 0.1 : h.w / 2 + 0.3; return [h.x - w, h.x + w]; }), L];
  for (let i = 0; i < gaps.length; i += 2) if (gaps[i + 1] - gaps[i] > 0.1) q.run([[gaps[i], 0], [gaps[i + 1], 0]], [[0.05, 4.76], [0.12, 4.78], [0.14, 4.86], [0.19, 4.9], [0.19, 4.97], [0.05, 5.0]], m);
  if (main) {
    // board of the corner shop, the later shop at the other end
    q.box(BLACK, 0, 2.95, 4.12, 4.74, 0, 0.3); q.run([[0, 0.02], [0, 0.3], [2.95, 0.3], [2.95, 0.02]], [[0, 4.72], [0.05, 4.74], [0.05, 4.8], [-0.2, 4.83]], m); letters(q, '#d9d7d0', 'ZIRKUS', 1.6, 4.42, 0.32, 0.302, 2, 0.012);
    const h = holes[4], kind = 'men' as const; q.box(BLACK, h.x - 1.45, h.x + 1.45, 3.9, 4.62, 0, 0.2); letters(q, '#d9d7d0', 'van Laack', h.x, 4.27, 0.3, 0.202, 2.2, 0.012);
    for (const [u, v, d] of [[-1.35, -0.42, false], [-0.42, 0.42, true], [0.42, 1.35, false]] as const) { q.shop(kind, h.x + u + 0.03, h.x + v - 0.03, d ? 0.03 : 0.3, 3.9, -0.12, { frame: wood, door: d, unit: [h.x - 1.35, h.x + 1.35] }); }
    q.box(Z.foot, h.x - 0.42, h.x + 0.42, -1, 0.03, -0.3, 0.02);
    q.limb(IRON, [h.x + 1.6, 4.75, 0], [h.x + 1.6, 4.75, 1.0], 0.02, 0.02, 5); q.box(BLACK, h.x + 1.56, h.x + 1.64, 4.2, 4.68, 0.15, 0.95);
  } else {
    const h = holes[n - 1]; q.box(BLACK, h.x - 1.95, L, 4.12, 4.74, 0, 0.3); q.run([[h.x - 1.95, 0.02], [h.x - 1.95, 0.3], [L, 0.3], [L, 0.02]], [[0, 4.72], [0.05, 4.74], [0.05, 4.8], [-0.2, 4.83]], m); letters(q, '#d9d7d0', 'ZIRKUS', L - 1.7, 4.42, 0.32, 0.302, 2, 0.012);
    for (const [u, v, d] of [[-1.75, 0.55, false], [0.55, 1.75, true]] as const) q.shop('fashion', h.x + u + 0.03, h.x + v - 0.03, 0.12, 4.0, -0.2, { frame: wood, door: d, unit: [h.x - 1.75, h.x + 1.75] });
    panel(q, m, h.x - 1.97, h.x + 1.97, 0.1, 4.2, 0, 0.2, 0.1);
    // cut stones on the piers beside it, two blind arches and a field over the board
    for (const s of both) for (let i = 0; i < 5; i++) { const x = h.x + s * 2.35, y = 1.7 + i * 0.44; bevel(q, Z.rough, [[x - 0.2, y], [x + 0.2, y], [x + 0.2, y + 0.4], [x - 0.2, y + 0.4]], 0.05, 0.12, 0.17); }
    q.box(Z.wall, h.x - 2.1, h.x + 2.1, 4.84, 7.38, 0, 0.06); for (const s of both) { q.arc(m, h.x + s * 1.05, 4.86, 0.72, 0.9, 0.06, 0.12, 0, Math.PI, 16); q.arc(m, h.x + s * 1.05, 4.86, 0, 0.5, 0.06, 0.1, 0, Math.PI, 14); } panel(q, m, h.x - 0.95, h.x + 0.95, 6.0, 7.1, 0.06, 0.08, 0.05);
  }
  // hoods on scrolls and balusters under the window at each end of the first floor
  const ends = main ? [X[0], X[4]] : [X[n - 1]];
  each(q, 'zir hood', ends, (p) => { hood(p, m, 0.86, 16.86, 17.5, { out: 0.42, w: 0.22 }); p.box(m, -0.9, 0.9, 13.14, 13.98, 0, 0.03); p.balustrade(m, -0.7, 0.7, 13.16, 0.86, 0.1, 0.2, 0.16); for (const s of both) p.box(m, s * 0.8 - 0.12, s * 0.8 + 0.12, 13.12, 14.0, 0, 0.2); p.box(m, -0.98, 0.98, 13.95, 14.12, 0, 0.26); });
});

export const ecken = { herrengasseBank: bank, herrengasseBankSide: bankSide, herrengasseZirkus: zirkus('main'), herrengasseZirkusLong: zirkus('long') };

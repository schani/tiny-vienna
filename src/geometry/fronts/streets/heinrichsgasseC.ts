import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { blocks, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { carve, none, placed } from './ringKit';

/**
 * Franz-Josefs-Kai 39, corner of Gölsdorfgasse: grey-brown house of six storeys with white windows, two casements side by side at the ends, piers of blocks below and sunk panels above,
 * the corner cut off with a bay window of two storeys on scrolls. The first five axes on the quay and the corner are measured in a photograph; the rest of the quay goes on in the same step,
 * and the side in Gölsdorfgasse, seen only on a slant, has the same order.
 */
const S = 'kai39', M = { wall: '#bbb4a6', trim: '#c1baac', shade: '#a59d8f', low: '#b7b1a4', foot: '#8c8983', eave: '#cdc5b0', roof: 'metal#4b4c4c', wood: 'sash#dadbd9', glass: '#454c52', dark: '#24272a', door: 'sash#7f959b' };
const TOP = 26.85, LG = 18.64, LC = 2.84, LK = 30.25, X = (n: number): number => 5.13 + n * 2.22;
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };
const H = (x: number, w: number, lo: number, hi: number, arch = false): Hole => ({ x, w, lo, hi, arch, as: 'none', open: true, ring: 0 });
/** storeys: wall from and to, sill and head of the windows */
const F: [number, number, number, number][] = [[4.4, 8.9, 5.68, 7.72], [8.9, 12.95, 9.64, 11.86], [12.95, 17.5, 13.82, 15.92], [17.5, 21.2, 17.82, 19.8], [21.2, TOP, 21.76, 23.68]];
const ONE = 1.05, TWO = 1.78;
/** two casements with a bar across the middle; the wide window has a post between its halves */
const sash = (t: Part, w: number, lo: number, hi: number, arch = false): void => { const z = -0.17, v = (lo + hi) / 2 + 0.04; t.pane({ x: 0, w, lo, hi, arch }, z, M.wood, 2, 1, w > 1.5 ? 0.09 : 0.07, M.glass); t.box(M.wood, -w / 2 + 0.03, w / 2 - 0.03, v - 0.045, v + 0.045, z, z + 0.07); t.box(M.wood, w > 1.5 ? -0.1 : -0.045, w > 1.5 ? 0.1 : 0.045, lo, arch ? hi - 0.02 : hi, z, z + (w > 1.5 ? 0.12 : 0.06)); };
const hood = (t: Part, h: number, y: number): void => t.run([[-h, 0], [-h, 0.02], [h, 0.02], [h, 0]], [[0, y - 0.02], [0.12, y + 0.02], [0.16, y + 0.1], [0.32, y + 0.14], [0.36, y + 0.25], [0, y + 0.29]], M.trim);
/** what goes round one window */
const dress = (t: Part, k: number, w: number): void => {
  const m = M.trim, [, , lo, hi] = F[k], e = w / 2, h = e + 0.42;
  panel(t, m, -e - 0.13, e + 0.13, lo - 0.02, hi + 0.13, 0, 0.13, 0.05);
  if (k === 1 || k === 2) {
    const y = k === 1 ? 12.22 : 16.5; hood(t, h, y); panel(t, m, -e - 0.05, e + 0.05, hi + 0.18, y - 0.06, 0, 0.03, 0.03);
    for (const s of [-1, 1]) scroll(t, m, s * (h - 0.1), hi - (k === 1 ? 0.02 : 0.08), y, 0, 0.26, 0.17);
    t.detail(0.06, () => { const c = (hi + y) / 2 + 0.06; rosette(t, m, 0, c, 0.1, 0.05); for (const s of [-1, 1]) { leaf(t, m, [s * 0.1, c], [s * (e - 0.06), c + 0.03], k === 1 ? 0.14 : 0.2, 0.03, 0.07, s * 0.05, true); } });
    t.box(m, -e - 0.13, e + 0.13, lo - 0.1, lo, -0.1, 0.09); if (k === 2) t.detail(0.06, () => { leaf(t, m, [-0.03, lo - 0.18], [-0.42, lo - 0.24], 0.14, 0.01, 0.06, -0.05, true); leaf(t, m, [0.03, lo - 0.18], [0.42, lo - 0.24], 0.14, 0.01, 0.06, 0.05, true); rosette(t, m, 0, lo - 0.24, 0.08, 0.04); });
  }
  if (k > 2) { panel(t, m, -e - 0.33, e + 0.33, lo - 0.02, hi + 0.44, 0, 0.05, 0.035); t.box(m, -e - 0.37, e + 0.37, hi + 0.44, hi + 0.5, 0, 0.08); }
};
/** pier between two groups of windows: blocks on the lower storeys, a sunk panel above, small squares where the ledges pass */
const pier = (t: Part): void => {
  const m = M.trim; for (const [a, b] of [[5.7, 7.98], [9.1, 12.6]]) blocks(t, M.wall, -0.32, 0.32, a, b, 0.38, 0, 0.06, { len: 9 });
  for (const [a, b] of [[13.28, 17.0], [17.78, 20.72], [21.8, 24.36]]) { t.box(M.wall, -0.27, 0.27, a, b, 0, 0.05); panel(t, m, -0.27, 0.27, a, b, 0.05, 0.07, 0.025); t.box(m, -0.31, 0.31, b - 0.06, b + 0.02, 0, 0.1); }
  for (const y of [17.18, 20.97]) { t.box(M.wall, -0.27, 0.27, y - 0.17, y + 0.2, 0, 0.05); panel(t, m, -0.2, 0.2, y - 0.14, y + 0.16, 0.05, 0.06, 0.02); t.box(M.shade, -0.13, 0.13, y - 0.07, y + 0.09, 0.05, 0.053); }
};
/** L: length; pairs, ones: axes of the wide and the narrow windows; piers */
const upper = (L: number, pairs: number[], ones: number[], piers: number[]) => (q: Part): void => {
  const xs: [number, number][] = [...pairs.map((x): [number, number] => [x, TWO]), ...ones.map((x): [number, number] => [x, ONE])];
  F.forEach(([y0, y1, lo, hi], k) => { q.wall(M.wall, 0, L, y0, y1, xs.map(([x, w]) => H(x, w, lo, hi)), 0, 0.26); for (const [x, w] of xs) stamp(q, `kai39 ${k} ${w}`, x, 0, 0, (t) => { sash(t, w, lo, hi); dress(t, k, w); }); });
  for (const x of piers) stamp(q, 'kai39 pier', x, 0, 0, pier); eaves(q, 0, L);
  // frieze over the mezzanine: long panels on small brackets
  const c = [0.1, ...piers.flatMap((x) => [x - 0.36, x + 0.36]).filter((x) => x > 0.2 && x < L - 0.2), L - 0.1]; for (let i = 0; i + 1 < c.length; i += 1) { if (c[i + 1] - c[i] < 1) continue; panel(q, M.trim, c[i] + 0.1, c[i + 1] - 0.1, 8.16, 8.56, 0, 0.05, 0.03); }
};
/** brackets under the cornice, large and small in turn */
const eaves = (q: Part, a: number, b: number): void => { const n = Math.max(3, Math.round((b - a) / 0.47)); for (let k = 0; k < n; k++) { const big = k % 2 === 0; stamp(q, `kai39 eave ${big}`, a + ((k + 0.5) * (b - a)) / n, 0, 0, (t) => { scroll(t, M.trim, 0, big ? 24.62 : 24.86, 25.26, 0, big ? 0.6 : 0.46, big ? 0.19 : 0.14); t.box(M.trim, -0.13, 0.13, 25.24, 25.32, 0, big ? 0.66 : 0.52); }); } };
interface Low { x: number; w: number; lo: number; hi: number; kind?: 'cafe' | 'generic'; door?: boolean }
/** ground floor: joints near the corner only, smooth beyond; [a, b]: the part with joints */
const lower = (L: number, os: Low[], [a, b]: Pt2, seed: number) => (q: Part): void => {
  const hs = [...os].sort((o, p) => o.x - p.x); q.wall(M.low, 0, L, -0.7, 4.4, hs.map((o) => H(o.x, o.w, o.lo, o.hi)), 0, 0.32);
  const cut = [0, ...hs.flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2]), L];
  for (let i = 0; i < cut.length; i += 2) { q.box(M.foot, cut[i], cut[i + 1], -0.7, 0.9, 0, 0.03); const u = Math.max(a, cut[i]), v = Math.min(b, cut[i + 1]); if (v - u > 0.15) blocks(q, M.low, u, v, 0.94, 4.1, 0.46, 0, 0.04, { len: 9 }); }
  for (const o of hs) if (o.lo > 0.1) q.box(M.foot, o.x - o.w / 2, o.x + o.w / 2, -0.7, Math.min(0.9, o.lo - 0.1), 0, 0.03);
  for (const o of hs) at(q, o.x, 0, (t) => {
    const e = o.w / 2, z = -0.16; if (o.kind) { t.shop(o.kind, -e, e, o.lo, o.hi, z, { frame: M.wood, seed: seed + Math.round(o.x), door: o.door }); } else { t.pane({ x: 0, w: o.w, lo: o.lo, hi: o.hi }, z, M.wood, o.w > 2 ? 3 : 1, 1, 0.07, M.dark); t.box(M.wood, -e, e, o.hi - 0.78, o.hi - 0.71, z, z + 0.05); if (o.door) { t.box(M.wood, -e + 0.07, e - 0.07, o.lo, 0.85, z, z + 0.03); t.box('metal#a9abaa', e - 0.22, e - 0.18, 1.0, 1.5, z + 0.03, z + 0.09); } }
    if (!o.door) t.run([[-e - 0.06, 0], [-e - 0.06, 0.02], [e + 0.06, 0.02], [e + 0.06, 0]], [[0, o.lo - 0.1], [0.06, o.lo - 0.08], [0.08, o.lo], [-0.14, o.lo + 0.02]], M.trim); panel(t, M.trim, -e - 0.09, e + 0.09, o.lo, o.hi + 0.09, 0, 0.09, 0.03);
  });
};
// the ledges go round the cut corner: points of the two streets seen from it
const G1 = (47 * Math.PI) / 180, G2 = (43 * Math.PI) / 180, A = (d: number): Pt2 => [-Math.cos(G1) * d, -Math.sin(G1) * d], B = (d: number): Pt2 => [LC + Math.cos(G2) * d, -Math.sin(G2) * d];
const ledges = (q: Part): void => {
  const m = M.trim, P: Pt2[] = [A(LG), A(0), B(0), B(LK)], N: Pt2[] = [A(3.6), A(0), B(0), B(4.02)], run = (o: Pt2[], c: string = m, p = P): void => q.run(p, o, c);
  run([[0, 4.24], [0.06, 4.27], [0.12, 4.4], [0.16, 4.42], [0.17, 4.5], [0, 4.54]], m, N); run([[0, 4.4], [0.03, 4.41], [0.03, 4.47], [0, 4.48]]); run([[0, 5.34], [0.06, 5.37], [0.1, 5.47], [0.18, 5.5], [0.2, 5.6], [0, 5.66]]);
  run([[0, 8.0], [0.05, 8.02], [0.05, 8.08], [0, 8.1]]); run([[0, 8.62], [0.08, 8.65], [0.14, 8.78], [0.28, 8.82], [0.32, 8.96], [0, 9.06]]); run([[0, 12.66], [0.06, 12.69], [0.08, 12.78], [0, 12.8]]); run([[0, 12.94], [0.1, 12.98], [0.18, 13.08], [0.2, 13.2], [0, 13.26]]);
  run([[0, 17.4], [0.08, 17.44], [0.12, 17.56], [0.2, 17.6], [0.22, 17.7], [0, 17.76]]); run([[0, 20.74], [0.05, 20.76], [0.06, 20.82], [0, 20.84]]); run([[0, 21.34], [0.07, 21.38], [0.11, 21.5], [0.2, 21.54], [0.22, 21.65], [0, 21.7]]); run([[0, 24.42], [0.05, 24.44], [0.07, 24.52], [0, 24.54]]);
  run([[0, 25.28], [0.74, 25.32], [0.76, 25.44], [0.82, 25.48], [0.92, 25.66], [0.94, 25.76]], M.eave); run([[0.94, 25.76], [0.98, 25.78], [0.99, 25.92], [0.9, 25.96], [0.5, 26.3], [0.46, 26.78], [0.38, TOP], [-0.5, TOP + 0.06]], M.roof);
};
/** the cut corner: shop door, bay window of two storeys with small columns, a balcony on top of it */
const corner = (q: Part): void => {
  const c = LC / 2, m = M.trim, w = 1.04; q.wall(M.low, 0, LC, -0.7, 4.4, [H(c, 1.16, -0.7, 3.32)], 0, 0.7); for (const [a, b] of [[0, c - 0.58], [c + 0.58, LC]]) { q.box(M.foot, a, b, -0.7, 0.9, 0, 0.03); blocks(q, M.low, a, b, 0.94, 4.1, 0.46, 0, 0.04, { len: 9 }); }
  at(q, c, 0, (t) => { for (const [y, z] of [[0.05, -0.05], [0.2, -0.35]]) t.box(M.foot, -0.58, 0.58, -0.7, y, -0.7, z); t.pane({ x: 0, w: 1.16, lo: 0.2, hi: 3.32 }, -0.66, M.door, 1, 1, 0.09, '#8b9da0'); t.box(M.door, -0.58, 0.58, 2.38, 2.5, -0.66, -0.58); t.box('metal#a9abaa', 0.36, 0.4, 1.1, 1.6, -0.6, -0.52); });
  F.forEach(([y0, y1, lo, hi], k) => { const bay = k === 1 || k === 2, a = k === 3 ? 17.72 : lo; q.wall(M.wall, 0, LC, y0, y1, bay ? [] : [H(c, w, a, hi)], 0, 0.26); if (!bay) at(q, c, 0, (t) => { sash(t, w, a, hi); dress(t, k, w); }); }); eaves(q, 0.1, LC - 0.1);
  at(q, c, 0, (t) => {
    const e = 0.98, d = 0.68, s0 = e - 0.2; for (const s of [-1, 1]) { scroll(t, m, s * 0.82, 7.72, 8.62, 0, 0.62, 0.26); t.box(m, s * 0.82 - 0.17, s * 0.82 + 0.17, 8.56, 8.66, 0, 0.7); } const ring: Pt2[] = [[-e, 0], [-e, d], [e, d], [e, 0]], go = (o: Pt2[], c2: string = m): void => t.run(ring, o, c2);
    t.box(M.wall, -e, e, 8.66, 9.0, 0, d); go([[0, 8.62], [0.1, 8.66], [0.16, 8.8], [0.22, 8.84], [0.24, 8.98], [0, 9.04]]);
    for (const [y, lo, hi, top, arch] of [[9.0, 9.72, 12.0, 12.62, false], [13.1, 13.86, 16.2, 17.0, true]] as [number, number, number, number, boolean][]) {
      t.box(M.wall, -e, e, y, lo - 0.08, 0, d); go([[0, lo - 0.14], [0.07, lo - 0.1], [0.08, lo - 0.02], [-0.1, lo]]); at(t, 0, d, (u) => { panel(u, m, -s0 + 0.06, s0 - 0.06, y + 0.12, lo - 0.2, 0, 0.05, 0.04); carve(u, m, 0, (y + lo) / 2 - 0.04, s0 - 0.2, 0.28, 0.01, false); });
      // piers with columns before them, panes in front and on both sides
      for (const s of [-1, 1]) { t.box(M.wall, s > 0 ? s0 : -e, s > 0 ? e : -s0, lo - 0.08, hi, d - 0.2, d); t.box(M.wall, s > 0 ? s0 : -e, s > 0 ? e : -s0, lo - 0.08, hi, 0, 0.12); at(t, s * 0.88, d, (u) => { u.lathe(m, [[0.09, lo + 0.14], [0.085, lo + 0.9], [0.07, hi - 0.24]], 0, 0.05, 10); u.box(m, -0.11, 0.11, lo - 0.02, lo + 0.14, 0, 0.17); u.box(m, -0.1, 0.1, hi - 0.24, hi - 0.18, 0, 0.16); u.detail(0.06, () => { for (const v of [-1, 1]) leaf(u, m, [v * 0.05, hi - 0.2], [v * 0.11, hi - 0.02], 0.12, 0.1, 0.07, v * 0.03, true); }); u.box(m, -0.12, 0.12, hi - 0.04, hi, 0, 0.18); }); t.on(s > 0 ? [e, d - 0.2] : [-e, 0.12], s > 0 ? [e, 0.12] : [-e, d - 0.2], (u, l) => { u.pane({ x: l / 2, w: l, lo: lo - 0.02, hi }, -0.06, M.wood, 1, 1, 0.06, M.glass); u.box(M.wood, 0, l, (lo + hi) / 2, (lo + hi) / 2 + 0.08, -0.06, 0); }); }
      at(t, 0, d, (u) => { const v = hi - 0.02; if (arch) { u.wall(M.wall, -s0, s0, hi - 0.62, hi, [{ x: 0, w: s0 * 2 - 0.02, lo: hi - 0.7, hi: hi - 0.02, arch: true, half: s0, as: 'none', open: true, ring: 0 } as Hole], -0.05, 0.1); } at(u, 0, 0, (g) => { g.pane({ x: 0, w: s0 * 2, lo: lo - 0.02, hi: v }, -0.14, M.wood, 2, 1, 0.08, M.glass); const y2 = lo + (hi - lo) * 0.56; g.box(M.wood, -s0, s0, y2 - 0.05, y2 + 0.05, -0.14, -0.06); }); });
      t.box(M.wall, -e, e, hi, top, 0, d); at(t, 0, d, (u) => { panel(u, m, -s0 + 0.04, s0 - 0.04, hi + 0.1, top - 0.16, 0, 0.05, 0.04); carve(u, m, 0, (hi + top) / 2 - 0.03, s0 - 0.2, 0.22, 0.01, false); }); go([[0, top - 0.12], [0.08, top - 0.08], [0.12, top], [0.26, top + 0.04], [0.3, top + 0.18], [-0.05, top + 0.24]]);
    }
    t.box(M.wall, -e - 0.02, e + 0.02, 12.8, 13.12, 0, d + 0.02); // parapet of the balcony, carved
    t.box(M.wall, -e, e, 17.2, 17.9, d - 0.16, d); for (const s of [-1, 1]) t.box(M.wall, s > 0 ? e - 0.16 : -e, s > 0 ? e : -e + 0.16, 17.2, 17.9, 0, d - 0.16); go([[0, 17.88], [0.06, 17.9], [0.08, 17.98], [-0.2, 18.02]]); at(t, 0, d, (u) => { panel(u, m, -0.74, 0.74, 17.34, 17.82, 0, 0.05, 0.05); carve(u, m, 0, 17.58, 0.66, 0.34, 0.01, false); for (const s of [-1, 1]) u.box(m, s * 0.88 - 0.12, s * 0.88 + 0.12, 17.24, 18.04, -0.04, 0.05); });
  });
};
const KP = [2.12, LK - 2.12], KO = Array.from({ length: 10 }, (_, i) => X(i)), KS = [0.42, 3.82, LK - 3.82, LK - 0.42], GP = [LG - 2.12], GO = Array.from({ length: 6 }, (_, i) => LG - X(i)).reverse(), GS = [0.42, LG - 3.82, LG - 0.42];
const kaiLow: Low[] = [{ x: 2.16, w: 1.5, lo: 0.42, hi: 3.5, kind: 'generic' }, ...KO.map((x, i): Low => (i === 3 ? { x, w: 1.12, lo: 0.02, hi: 3.46, door: true } : i > 6 ? { x, w: 1.06, lo: i === 8 ? 0.02 : 0.83, hi: 3.49, kind: 'cafe', door: i === 8 } : { x, w: 1.05, lo: 0.83, hi: 3.49 })), { x: LK - 2.12, w: 1.5, lo: 0.42, hi: 3.5, kind: 'generic' }];
const laneLow: Low[] = [...GO.map((x): Low => ({ x, w: 1.05, lo: 0.83, hi: 3.49 })), { x: LG - 2.12, w: 2.3, lo: 0.83, hi: 3.49 }];
const plates = (q: Part): void => { q.on(A(LG), A(0), (t, l) => bluePlate(t, l - 1.0, 4.9, 0.02, 'Gölsdorfgasse', undefined, 0.84)); q.on(B(0), B(LK), (t) => bluePlate(t, 1.55, 4.9, 0.02, 'Franz-Josefs-Kai', undefined, 0.84)); };

export const frontsC: FrontPlan[] = [
  { house: 'context-2778', photos: ['commons:Gölsdorfgasse 02.JPG', 'commons:Gölsdorfgasse 03.JPG'], shop: -1, open: true, top: TOP, wall: M.wall, trim: M.trim, sashes: M.wood, lines: [14, 15, 16].map((e) => ({ edges: [e], at: [] })), rows: [none], members: placed(S, [['G', 0], ['Gl', 0], ['C', 1], ['Run', 1], ['P', 1], ['K', 2], ['Kl', 2]]) },
];
export const heinrichsgasseC: Pieces = {
  [`${S}G`]: upper(LG, GP, GO, GS), [`${S}Gl`]: lower(LG, laneLow, [LG - 3.6, LG], 71), [`${S}C`]: corner, [`${S}Run`]: ledges, [`${S}P`]: plates, [`${S}K`]: upper(LK, KP, KO, KS), [`${S}Kl`]: lower(LK, kaiLow, [0, 4.02], 81),
};

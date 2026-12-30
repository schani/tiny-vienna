import { Part, type Win } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/ringOrnament';
import { scroll } from '../../heroes/palaceKit';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import { pocked } from './bartensteingasseB';
import { bluePlate } from './hohenstaufengassePieces';
import { archFrame, at, consoles, courses, house, passageDoor, type Band, type Side } from './rathausKit';
import { bayWalls, leafCap, parapet, window, type Dress } from './textilKit';

/**
 * Reichsratsstraße 5: pale plaster over rough blocks and round arches, gables on half columns, scrolls under the eaves, a roof of blue
 * glass; after one photograph of the corner laid flat, and the aerial photo of basemap.at for the plan. The outline in the city map is
 * only the level top of the roof: the house stands 5.3 m before it on both streets, in line with its neighbours, with a sharp corner.
 * So nothing here lies on the walls of the plan. Everything is drawn by one piece in units of 1.32 m (`K`), x along the Doblhoffgasse
 * from the corner, z before that front, and set where the house stands.
 */
const S = 'reichsrat';
type V2 = [number, number];
type V3 = [number, number, number];
const M = { wall: '#c8c6c1', trim: '#cdcbc6', shade: '#9a9893', rough: '#b1afaa', foot: '#aeaca7', sash: 'sash#dcdbd6', dark: 'sash#3a3d3e', oak: 'wood#4a3426', box: '#7f8583', slab: '#8f8d87', glass: 'metal#58808b', rib: 'metal#4a5256', zinc: 'metal#8d9698' } as const;
const K = 1.32, TOP = 18.72, LE = 22.2 / K, LN = 25.75 / K, OUT = 0.2, PV = 5.2, AP = 2.61, SP = 2.82, RB = 1.1, RS = 0.82;
const ex = [1.57, 4.19, 6.7, 9.2, 11.7, 14.43], nx = [7.3, 9.91, 12.51, 15.11, 17.71];
const d3: Dress = { h: 0.5, lo: 8.55, hi: 10.55, f: [0.22, 0.07], fz: 0.2, con: 0.3, top: 11.4, out: 0.45, rise: 0.44, eave: 1.18, stand: 0.8 }, d4: Dress = { h: 0.5, lo: 12.2, hi: 14.1, f: [0.22, 0.07], pier: { w: 0.15, d: 0.05 }, con: 0.24, top: 14.62, out: 0.46, eave: 1.08, stand: 0.7 }, d5: Dress = { h: 0.5, lo: 15.46, hi: 17.1, f: [0.2, 0.06], top: 17.52, out: 0.3, eave: 0.92, key: 'scroll' };
const joint: Band = { h: 0.3, d: 0.01, gap: 0.016, m: M.wall, dark: M.shade, free: 0.3 };
const B3: Band = { ...joint, y: [8.5, 11.92] }, B4: Band = { ...joint, y: [12.14, 15.02] }, B5: Band = { ...joint, y: [15.42, 17.72] };
/** half of what a course leaves free for an arch of radius r at height y */
const span = (r: number, y: number): number => { const R = r + 0.34; return y < SP ? r + 0.02 : y > SP + R ? 0 : Math.sqrt(Math.max(0, R * R - (y - SP) ** 2)) + 0.02; };
/** rough blocks in low courses, every other course shifted by half a block */
const bosses = (q: Part, a: number, b: number, z: number, y0: number, y1: number, high: number, free: (y: number) => V2[], fine: boolean): void => at(q, z, (t) => {
  const n = Math.round((y1 - y0) / high), h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const y = y0 + i * h, stops = free(y + h / 2).filter(([x, w]) => w > 0 && x + w > a && x - w < b).sort((u, v) => u[0] - v[0]); let x = a;
    for (const [c, w] of [...stops, [b, 0] as V2]) {
      const [u, v] = [x, c - w], l = v - u; x = Math.max(x, c + w); if (l < 0.12) continue; const k = Math.max(1, Math.round(l / 0.62)), odd = i % 2 && k > 1;
      for (let j = 0; j < k + (odd ? 1 : 0); j++) { const e = odd ? u + Math.max(0, j - 0.5) * (l / k) : u + (j * l) / k, f = odd ? Math.min(v, u + (j + 0.5) * (l / k)) : u + ((j + 1) * l) / k; bevel(t, M.rough, [[e + 0.014, y + 0.014], [f - 0.014, y + 0.014], [f - 0.014, y + h - 0.014], [e + 0.014, y + h - 0.014]], 0.08, 0.035, 0.04); if (fine && f - e > 0.4) pocked(t, M.rough, e + 0.06, f - 0.06, y + 0.055, y + h - 0.055, 0.075, { step: 0.27, d: 0.04 }); }
    }
  }
});
/** rough wedges round an arch, a carved leaf as its keystone */
const arch = (q: Part, x: number, z: number, r: number): void => stamp(q, `rr5 arch ${r}`, x, 0, z, (t) => {
  archFrame(t, M.trim, 0, r, SP, SP + r, { w: 0.07, d: 0.05 }); const n = r > 1 ? 15 : 13, R = r + 0.31, p = (g: number, k: number): V2 => [Math.cos(g) * k, SP + Math.sin(g) * k];
  for (let i = 0; i < n; i++) { if (i === (n - 1) / 2) continue; const a = (Math.PI * (i + 0.05)) / n, b = (Math.PI * (i + 0.95)) / n; bevel(t, M.rough, [p(a, r + 0.075), p(a, R), p(b, R), p(b, r + 0.075)], 0.12, 0.035, 0.04); }
  scroll(t, M.trim, 0, SP + r - 0.03, SP + r + 0.4, 0.04, 0.24, 0.24); t.detail(0.07, () => { leaf(t, M.trim, [0, SP + r + 0.28], [0, SP + r - 0.05], 0.22, 0.22, 0.05, 0, true); for (const s of [-1, 1]) leaf(t, M.trim, [s * 0.04, SP + r + 0.38], [s * 0.15, SP + r + 0.14], 0.12, 0.2, 0.05, 0, true); });
});
const smooth = (q: Part, a: number, b: number, z: number, xs: V2[]): void => { let x = a; for (const [c, r] of [...xs, [b, 0] as V2]) { if (c - r - x > 0.1) { q.box(M.foot, x, c - r, -1.3, 0.98, z, z + 0.12); q.run([[x, z], [c - r, z]], [[0.05, SP - 0.06], [0.11, SP - 0.04], [0.13, SP + 0.04], [0, SP + 0.07]], M.trim); } x = c + r; } };
/** shop in an arch: fanlight, broad beam, window over a stone sill or a door */
const shop = (q: Part, x: number, z: number, r: number, lo: number, door: boolean, glass: string): void => at(q, z - 0.42, (t) => {
  const w = 2 * r; t.pane({ x, w, lo: SP - 0.05, hi: SP + r, arch: true }, 0, M.dark, 1, 0, 0.06, glass); t.box(M.box, x - r, x + r, 2.46, SP - 0.05, 0, 0.1); t.pane({ x, w, lo: door ? lo : 0.62, hi: 2.46 }, 0, M.dark, door ? 3 : 1, 0, 0.06, glass);
  if (door) { t.box(M.slab, x - r, x + r, lo - 0.9, lo, -0.1, 0.5); t.box('metal#a7a8a6', x + 0.3, x + 0.33, lo + 0.9, lo + 1.4, 0.06, 0.11); } else { t.box(M.foot, x - r, x + r, -0.9, 0.52, -0.05, 0.42); t.box(M.slab, x - r, x + r, 0.5, 0.62, 0, 0.5); t.detail(0.04, () => t.box('#2e3031', x - r * 0.55, x + r * 0.55, 0.18, 0.42, 0.42, 0.425)); }
  for (const s of [-1, 1]) { const u = x + s * r; const P: V3[] = s < 0 ? [[u, -0.9, 0.42], [u, -0.9, 0], [u, SP, 0], [u, SP, 0.42]] : [[u, -0.9, 0], [u, -0.9, 0.42], [u, SP, 0.42], [u, SP, 0]]; t.quad(M.trim, P[0], P[1], P[2], P[3], 0.85); }
});
/** smooth half column with its foot */
const shaft = (t: Part, x: number): void => t.curve(() => t.lathe(M.trim, [[0.18, 8.5], [0.18, 8.56], [0.15, 8.6], [0.165, 8.65], [0.128, 8.7], [0.13, 9.3], [0.108, 10.56], [0.13, 10.6]], x, 0.08, 9, -Math.PI / 2 - 0.3, Math.PI / 2 + 0.3));
/** half columns, balusters and pedestals of the first main floor */
const noble = (q: Part, x: number, z: number): void => stamp(q, 'rr5 noble', x, 0, z, (t) => {
  for (const s of [-1, 1]) { shaft(t, s * 0.86); leafCap(t, M.trim, s * 0.86, 10.84, 0.25, 0.2); t.box(M.trim, s * 0.86 - 0.18, s * 0.86 + 0.18, 10.84, 10.96, 0, 0.26); t.box(M.trim, s * 0.86 - 0.24, s * 0.86 + 0.24, 7.84, 8.36, 0, 0.24); }
  t.box(M.trim, -0.72, 0.72, 10.84, 10.96, 0, 0.12); t.box(M.shade, -0.62, 0.62, 7.86, 8.36, 0, 0.015); parapet(t, M.trim, -0.62, 0.62, 7.84, 8.36, 0.2, 0.17); t.run([[-1.14, 0], [1.14, 0]], [[0.1, 8.3], [0.26, 8.33], [0.32, 8.38], [0.32, 8.46], [0, 8.5]], M.trim);
});
/** ledge over the gables that comes forward under each window, on two small scrolls */
const perch = (q: Part, x: number, z: number): void => stamp(q, 'rr5 perch', x, 0, z, (t) => { t.run([[-0.98, 0], [0.98, 0]], [[0, 11.93], [0.18, 11.96], [0.28, 12.04], [0.3, 12.14], [0, 12.18]], M.trim); consoles(t, M.trim, [-0.64, 0.64], { y: [11.66, 11.98], d: 0.2, w: 0.13, bare: true }); });
/** frame of smooth plaster in the rough storey, box of the blind in the top storey */
const plain = (q: Part, x: number, z: number): void => stamp(q, 'rr5 plain', x, 0, z, (t) => { for (const s of [-1, 1]) t.box(M.trim, s * 0.62 - 0.12, s * 0.62 + 0.12, 5.08, 6.92, 0, 0.09); t.box(M.trim, -0.74, 0.74, 6.72, 6.92, 0, 0.09); t.box(M.box, -0.5, 0.5, 16.92, 17.1, -0.17, -0.02); });
const dress = (q: Part, x: number, z: number): void => { noble(q, x, z); perch(q, x, z); plain(q, x, z); };
/** rough stones on an edge, long and short in turn, with open joints */
const chain = (q: Part, x: number, s: 1 | -1, z: number): void => { for (const [y0, y1] of [[8.5, 11.92], [12.16, 15.0], [15.44, 17.72]]) { const n = Math.round((y1 - y0) / 0.335), h = (y1 - y0) / n; at(q, z, (t) => { for (let i = 0; i < n; i++) { const w = i % 2 ? 0.76 : 0.98, [a, b] = s > 0 ? [-0.1, w] : [-w, 0.1]; bevel(t, M.rough, [[a, y0 + i * h + 0.04], [b, y0 + i * h + 0.04], [b, y0 + (i + 1) * h - 0.04], [a, y0 + (i + 1) * h - 0.04]], 0.11, 0.05, 0.05); if (i % 3 < 2) pocked(t, M.rough, a + 0.1, b - 0.1, y0 + i * h + 0.1, y0 + (i + 1) * h - 0.1, 0.105, { step: 0.3, d: 0.035 }); } }, x); } bevelled(q, x, s, z); };
/** broad block at the foot of the edge, between the pedestals */
const bevelled = (q: Part, x: number, s: 1 | -1, z: number): void => at(q, z, (t) => { const [a, b] = s > 0 ? [-0.1, 0.98] : [-0.98, 0.1]; bevel(t, M.rough, [[a, 7.9], [b, 7.9], [b, 8.3], [a, 8.3]], 0.11, 0.04, 0.05); }, x);
const low = (q: Part, a: number, b: number, z: number, xs: V2[]): void => { bosses(q, a, b, z, 0.98, SP - 0.06, 0.24, (y) => xs.map(([x, r]): V2 => [x, span(r, y)]), true); bosses(q, a, b, z, SP + 0.07, 4.74, 0.205, (y) => xs.map(([x, r]): V2 => [x, span(r, y)]), true); smooth(q, a, b, z, xs); for (const [x, r] of xs) arch(q, x, z, r); };
const mezz = (q: Part, a: number, b: number, z: number, xs: number[]): void => bosses(q, a, b, z, 5.1, 6.9, 0.225, () => xs.map((x): V2 => [x, 0.75]), false);
const P: V2[] = [[0, -LE], [0, OUT], [PV, OUT], [PV, 0], [LN, 0]];
/** what runs round the corner in one piece */
const girdle = (q: Part): void => {
  const m = M.trim;
  q.run(P, [[0, 4.74], [0.1, 4.75], [0.1, 4.98], [0.14, 5.0], [0.16, 5.06], [0, 5.12]], m); q.run(P, [[0.02, 6.9], [0.1, 6.92], [0.1, 7.02], [0.15, 7.04], [0.15, 7.09], [0.03, 7.1]], m);
  q.run(P, [[0.03, 7.46], [0.1, 7.48], [0.14, 7.54], [0.46, 7.57], [0.46, 7.68], [0.5, 7.7], [0.55, 7.8], [0, 7.86]], m); q.run(P, [[0.02, 8.3], [0.1, 8.32], [0.14, 8.4], [0.14, 8.46], [0, 8.49]], m); q.run(P, [[0, 11.76], [0.05, 11.78], [0.05, 11.92], [0.14, 11.96], [0.2, 12.04], [0.22, 12.13], [0, 12.16]], m);
  q.run(P, [[0, 14.98], [0.05, 15.0], [0.05, 15.14], [0.1, 15.16], [0.12, 15.24], [0.24, 15.28], [0.32, 15.36], [0.34, 15.42], [0, 15.46]], m); q.run(P, [[0, 17.72], [0.05, 17.74], [0.1, 17.82], [0.1, 17.87], [0.02, 17.9]], m);
  q.run(P, [[0.02, 18.24], [0.06, 18.28], [0.58, 18.31], [0.58, 18.44], [0.62, 18.46], [0.66, 18.54], [0.76, 18.62], [0.8, TOP - 0.02], [0.72, TOP + 0.03], [-0.1, TOP + 0.07]], m);
  for (const [i, n, k] of [[0, 25, 27], [1, 7, 8], [3, 21, 23]] as V3[]) q.on(P[i], P[i + 1], (t, l) => {
    const x = (j: number, c: number): number => ((j + 0.5) * l) / c; consoles(t, m, Array.from({ length: n }, (_, j) => x(j, n)), { y: [17.9, 18.3], d: 0.5, w: 0.2 });
    for (let j = 0; j + 1 < n; j++) stamp(t, 'rr5 rose', (j + 1) * (l / n), 18.08, 0.02, (p) => p.detail(0.07, () => { p.arc(m, 0, 0, 0.05, 0.11, 0, 0.04, 0, Math.PI * 2, 8); p.ball(m, [0, 0, 0.02], [0.05, 0.05, 0.04], 5); }));
    for (let j = 0; j < k; j++) stamp(t, 'rr5 triglyph', x(j, k), 0, 0, (p) => { p.box(m, -0.14, 0.14, 7.48, 7.57, 0.1, 0.42); for (const s of [-1, 0, 1]) p.box(m, s * 0.095 - 0.034, s * 0.095 + 0.034, 7.11, 7.45, 0, 0.075); p.box(m, -0.14, 0.14, 7.41, 7.47, 0, 0.09); p.detail(0.04, () => { p.box(m, -0.14, 0.14, 7.0, 7.03, 0.1, 0.13); for (let d = 0; d < 5; d++) p.box(m, -0.12 + d * 0.06 - 0.018, -0.12 + d * 0.06 + 0.018, 6.95, 7.0, 0.1, 0.13); }); });
    t.detail(0.05, () => { t.dentils(m, 0.05, l - 0.05, 15.16, 15.23, 0.05, 0.15, 0.11); for (let j = 0; j < n; j++) t.box(m, x(j, n) - 0.035, x(j, n) + 0.035, 15.04, 15.11, 0.05, 0.085); });
  });
};
/** roof on the slopes of the survey, whose eaves lie on these fronts: glass low and high along Reichsratsstraße, low along Doblhoffgasse, sheet above it */
const HIP: V3[] = [[-0.7, 0, 24.66], [0.8, 2.6, 26.95], [4.4, 4.9, 30.92]], EE = 22.2, EN = 25.75;
/** the slope over Doblhoffgasse runs a little askew to the front: this much nearer at its far end */
const SKEW = 0.3;
const roof = (q: Part): void => {
  // e: metres behind the front in Reichsratsstraße, n: behind the one in Doblhoffgasse
  const p = (e: number, n: number, y: number): V3 => [e / K, (y + 0.1) / K, -n / K], R: V2[] = [[0, -LE], [0, 0], [LN, 0]];
  q.run(R, [[0.42, TOP + 0.02], [-0.1, TOP + 0.05]], M.zinc); q.run(R, [[0.5, TOP + 0.02], [0.52, TOP + 0.09], [0.38, TOP + 0.12]], M.rib);
  for (let i = 0; i < 2; i++) {
    const [a, b] = [HIP[i], HIP[i + 1]], n = 13;
    q.quad(M.glass, p(a[0], EE, a[2]), p(...a), p(...b), p(b[0], EE, b[2])); q.quad(i ? M.zinc : M.glass, p(...a), p(EN, a[1] - (i ? SKEW : 0), a[2] + (i ? 0 : 0.2)), p(EN, b[1] - SKEW, b[2]), p(...b));
    q.detail(0.05, () => {
      q.limb(M.rib, p(b[0], EE, b[2]), p(...b), 0.04, 0.04, 4); q.limb(M.rib, p(...b), p(EN, b[1] - SKEW, b[2]), 0.04, 0.04, 4); q.limb(M.rib, p(...a), p(...b), 0.04, 0.04, 4);
      // ribs between the panes, cut off at the hip
      for (let k = 1; k < n; k++) { const N = (EE * k) / n, f = Math.min(1, Math.max(0, (N - a[1]) / (b[1] - a[1]))); if (f > 0.1) q.limb(M.rib, p(a[0], N, a[2]), p(a[0] + (b[0] - a[0]) * f, N, a[2] + (b[2] - a[2]) * f), 0.022, 0.022, 4); }
      for (let k = 1; k < 15; k++) { const E = (EN * k) / 15, f = Math.min(1, Math.max(0, (E - a[0]) / (b[0] - a[0]))); const g = (SKEW * E) / EN; if (f > 0.1) q.limb(M.rib, p(E, a[1] - (i ? g : 0), a[2] + (i ? 0 : (0.2 * E) / EN)), p(E, a[1] + (b[1] - a[1]) * f - (f < 1 ? 0 : g), a[2] + (b[2] - a[2]) * f), 0.022, 0.022, 4); }
    });
  }
  // its two ends, against the neighbours
  for (const o of [[...HIP.map(([e, , y]) => p(e, EE, y)), p(4.4, EE, 24.6)], [...HIP.map(([, n, y]) => p(EN, n, y)), p(EN, 4.9, 24.6)]]) for (let i = 1; i + 1 < o.length; i++) { q.tri(M.wall, o[0], o[i], o[i + 1], 0.8); q.tri(M.wall, o[0], o[i + 1], o[i], 0.8); }
};
const DARK = '#2f383c', PALE = '#59666a';
/** one plane of the two fronts, drawn from its left end: length, axes with the radius of their arch */
const plane = (t: Part, l: number, xs: V2[]): void => {
  const X = xs.map(([x]) => x), open = (lo: number, hi: number): Win[] => X.map((x) => ({ x, w: 1.0, lo, hi }));
  t.wall(M.shade, 0, l, -1.2, 4.75, xs.map(([x, r]) => ({ x, w: 2 * r, lo: -1.2, hi: SP + r, arch: true })), 0, 0.42); low(t, 0, l, 0, xs); mezz(t, 0, l, 0, X);
  [d3, d4, d5].forEach((d, i) => { for (const x of X) window(t, M.trim, x, d); const b = [B3, B4, B5][i], w = open(d.lo, d.hi); courses(t, b, 0, l, b.y![0], b.y![1], 0, w); }); for (const x of X) dress(t, x, 0);
};
const all = (q: Part): void => {
  const E = ex.map((x, i): V2 => [x, i === 0 || i === 5 ? RB : RS]), N = nx.map((x): V2 => [x - PV, RS]), faces: V2[][] = [E, [[AP, RB]], [], N];
  for (const [y0, y1, rows] of [[4.75, 7.8, [[5.12, 6.72]]], [7.8, TOP, [d3, d4, d5].map((d): V2 => [d.lo, d.hi])]] as Array<[number, number, V2[]]>) bayWalls(q, P, { y0, y1, wall: y0 < 7 ? M.rough : M.wall, trim: M.trim, holes: (i) => rows.flatMap(([lo, hi]) => faces[i].map(([x]) => ({ x, w: 1.0, lo, hi, as: 'sash' as const, m: M.sash, ring: 0, cols: 2, rows: 2 }))) });
  q.on(P[0], P[1], (t, l) => {
    plane(t, l, E); chain(t, l, -1, 0); passageDoor(t, { x: ex[0], w: 2 * RB, hi: SP + RB, z: 0, back: -0.7, wall: M.trim, wood: M.oak, lo: 0.1 }); [PALE, DARK, PALE, DARK].forEach((g, i) => shop(t, ex[i + 1], 0, RS, 0.05, false, g)); shop(t, ex[5], 0, RB, 0.03, true, DARK);
    bluePlate(t, 2.88, 2.3, 0.1, 'Reichsratsstraße', '5', 0.28); bluePlate(t, l - 1.0, 2.42, 0.1, 'Reichsratsstraße', '', 0.7);
  });
  q.on(P[1], P[2], (t, l) => { plane(t, l, [[AP, RB]]); chain(t, 0, 1, 0); chain(t, l, -1, 0); shop(t, AP, 0, RB, 0.05, false, PALE); bluePlate(t, 0.7, 2.42, 0.1, 'Doblhoffgasse', '', 0.66); });
  q.on(P[2], P[3], (t, l) => { t.wall(M.shade, 0, l, -1.2, 4.75); });
  q.on(P[3], P[4], (t, l) => { plane(t, l, N); [DARK, PALE, DARK, PALE, DARK].forEach((g, i) => shop(t, N[i][0], 0, RS, 0.1 + i * 0.05, i === 2, g)); });
  girdle(q); roof(q);
};
/** from the map: left end of the edge that carries the piece, and the corner where the house stands */
const EDGE: V2 = [-944.1, -224.17], UE: V2 = [-0.98376, -0.17955], CORNER: V2 = [-936.3, -228.0], TURN = Math.atan2(-4.8, -25.3) - Math.atan2(UE[1], UE[0]);
const none = { 1: null } as Side['rows'], empty = (edge: number, L: number, more?: Side['more']): Side => ({ edges: [edge], L, xs: [L / 2], rows: none, base: [], more });
const north = empty(14, 18.6, (q) => { const t = new Part(), d: V2 = [CORNER[0] - EDGE[0], CORNER[1] - EDGE[1]]; all(t); q.add(t, d[0] * UE[0] + d[1] * UE[1], 0, -d[0] * UE[1] + d[1] * UE[0], -TURN, K); });
export const r5 = house(S, 'N5', { id: 'context-1145', photos: ['commons:Reichsratsstraße 04.JPG'], top: 30.9, wall: '#8d9698', trim: M.trim, rough: M.rough, sash: M.sash, foot: M.foot, sides: [empty(12, 15.29), empty(13, 3.24), north], members: [], storeys: [{ y: [-0.9, 30.9], w: 1, lo: 5, hi: 6 }], plan: { bare: [12, 13, 14] } });

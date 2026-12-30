import { Part, type Win } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/ringOrnament';
import { scroll } from '../../heroes/palaceKit';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import { pocked } from './bartensteingasseB';
import type { Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { archFrame, at, consoles, courses, field, house, passageDoor, type Band, type Side, type Storey } from './rathausKit';
import { bayWalls, leafCap, parapet, window, type Dress } from './textilKit';

/**
 * Reichsratsstraße 5: pale plaster over rough blocks and round arches, gables on half columns, scrolls under the eaves, strip of blue glass
 * behind them; after one photograph of the corner laid flat against the outline. The map cuts the corner off; the photograph shows it sharp,
 * so the two fronts are drawn on to where they meet. The survey has the storeys built into the roof as a block up to its top: `clear` takes
 * them away, the roof here slopes back from the eaves to the same height.
 */
const S = 'reichsrat';
type V2 = [number, number];
type V3 = [number, number, number];
const M = { wall: '#c8c6c1', trim: '#cdcbc6', shade: '#9a9893', rough: '#b1afaa', foot: '#aeaca7', sash: 'sash#dcdbd6', dark: 'sash#3a3d3e', oak: 'wood#4a3426', box: '#7f8583', slab: '#8f8d87', glass: 'metal#4d8a96', rib: 'metal#4a5256', zinc: 'metal#8d9698' } as const;
const TOP = 18.72, LE = 15.29, LC = 3.24, LF = 6.73, LN = 18.6, OUT = 0.2, PV = 2.1, AP = -0.51, SP = 2.82, RB = 1.13, RS = 0.84;
// corner of the house in the plane of the front to the Doblhoffgasse: x along it, z before it
const A: V2 = [-944.1, -224.17], B: V2 = [-962.4, -227.51], U: V2 = [(B[0] - A[0]) / LN, (B[1] - A[1]) / LN], loc = (x: number, z: number): V2 => [(x - A[0]) * U[0] + (z - A[1]) * U[1], -(x - A[0]) * U[1] + (z - A[1]) * U[0]];
const E0 = loc(-945.26, -207.05), E1 = loc(-941.76, -221.93), meet = (z: number): V2 => [E0[0] + ((z - E0[1]) * (E1[0] - E0[0])) / (E1[1] - E0[1]), z];
const C = meet(OUT), C0 = meet(0), TE = Math.hypot(C[0] - E0[0], C[1] - E0[1]) - LE, TN = -C[0];
const ex = [1.36, 4.1, 6.62, 9.16, 11.7, 14.46], nx = [4.8, 7.52, 10.28, 13.04, 15.86];
const d3: Dress = { h: 0.5, lo: 8.55, hi: 10.55, f: [0.22, 0.07], fz: 0.2, con: 0.3, top: 11.4, out: 0.45, rise: 0.44, eave: 1.18, stand: 0.8 }, d4: Dress = { h: 0.5, lo: 12.2, hi: 14.1, f: [0.22, 0.07], pier: { w: 0.15, d: 0.05 }, con: 0.24, top: 14.62, out: 0.46, eave: 1.08, stand: 0.7 }, d5: Dress = { h: 0.5, lo: 15.46, hi: 17.1, f: [0.2, 0.06], top: 17.52, out: 0.3, eave: 0.92, key: 'scroll' };
const joint: Band = { h: 0.3, d: 0.01, gap: 0.016, m: M.wall, dark: M.shade, free: 0.3 };
const B3: Band = { ...joint, y: [8.5, 11.92] }, B4: Band = { ...joint, y: [12.14, 15.02] }, B5: Band = { ...joint, y: [15.42, 17.72] };
const storeys: Storey[] = [{ y: [4.75, 7.8], w: 1.0, lo: 5.12, hi: 6.72, wall: M.rough }, { y: [7.8, 12.0], w: 1.0, lo: 8.55, hi: 10.55, dress: d3, band: B3 }, { y: [12.0, 15.2], w: 1.0, lo: 12.2, hi: 14.1, dress: d4, band: B4 }, { y: [15.2, TOP], w: 1.0, lo: 15.46, hi: 17.1, dress: d5, band: B5 }];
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
const G = { top: 4.75, wall: M.shade, trim: M.trim, course: 0, foot: [0.05, 0.02, M.foot] as [number, number, string] };
const arched = (x: number, r: number): Hole => ({ x, w: 2 * r, lo: -1.4, hi: SP + r, arch: true, as: 'none', open: true, ring: 0 });
const low = (q: Part, a: number, b: number, z: number, xs: V2[]): void => { bosses(q, a, b, z, 0.98, SP - 0.06, 0.24, (y) => xs.map(([x, r]): V2 => [x, span(r, y)]), true); bosses(q, a, b, z, SP + 0.07, 4.74, 0.205, (y) => xs.map(([x, r]): V2 => [x, span(r, y)]), true); smooth(q, a, b, z, xs); for (const [x, r] of xs) arch(q, x, z, r); };
const mezz = (q: Part, a: number, b: number, z: number, xs: number[]): void => bosses(q, a, b, z, 5.1, 6.9, 0.225, () => xs.map((x): V2 => [x, 0.75]), false);
/** what runs round the corner in one piece, drawn in the plane of the front to the Doblhoffgasse */
const girdle = (q: Part): void => {
  const m = M.trim, P: V2[] = [E0, C, [PV, OUT], [PV, 0], [LN, 0]];
  q.run(P, [[0, 4.74], [0.1, 4.75], [0.1, 4.98], [0.14, 5.0], [0.16, 5.06], [0, 5.12]], m); q.run(P, [[0.02, 6.9], [0.1, 6.92], [0.1, 7.02], [0.15, 7.04], [0.15, 7.09], [0.03, 7.1]], m);
  q.run(P, [[0.03, 7.46], [0.1, 7.48], [0.14, 7.54], [0.46, 7.57], [0.46, 7.68], [0.5, 7.7], [0.55, 7.8], [0, 7.86]], m); q.run(P, [[0.02, 8.3], [0.1, 8.32], [0.14, 8.4], [0.14, 8.46], [0, 8.49]], m); q.run(P, [[0, 11.76], [0.05, 11.78], [0.05, 11.92], [0.14, 11.96], [0.2, 12.04], [0.22, 12.13], [0, 12.16]], m);
  q.run(P, [[0, 14.98], [0.05, 15.0], [0.05, 15.14], [0.1, 15.16], [0.12, 15.24], [0.24, 15.28], [0.32, 15.36], [0.34, 15.42], [0, 15.46]], m); q.run(P, [[0, 17.72], [0.05, 17.74], [0.1, 17.82], [0.1, 17.87], [0.02, 17.9]], m);
  q.run(P, [[0.02, 18.24], [0.06, 18.28], [0.58, 18.31], [0.58, 18.44], [0.62, 18.46], [0.66, 18.54], [0.76, 18.62], [0.8, TOP - 0.02], [0.72, TOP + 0.03], [-0.1, TOP + 0.07]], m);
  for (const [i, n, k] of [[0, 25, 27], [1, 7, 8], [3, 24, 26]] as V3[]) q.on(P[i], P[i + 1], (t, l) => {
    const x = (j: number, c: number): number => ((j + 0.5) * l) / c; consoles(t, m, Array.from({ length: n }, (_, j) => x(j, n)), { y: [17.9, 18.3], d: 0.5, w: 0.2 });
    for (let j = 0; j + 1 < n; j++) stamp(t, 'rr5 rose', (j + 1) * (l / n), 18.08, 0.02, (p) => p.detail(0.07, () => { p.arc(m, 0, 0, 0.05, 0.11, 0, 0.04, 0, Math.PI * 2, 8); p.ball(m, [0, 0, 0.02], [0.05, 0.05, 0.04], 5); }));
    for (let j = 0; j < k; j++) stamp(t, 'rr5 triglyph', x(j, k), 0, 0, (p) => { p.box(m, -0.14, 0.14, 7.48, 7.57, 0.1, 0.42); for (const s of [-1, 0, 1]) p.box(m, s * 0.095 - 0.034, s * 0.095 + 0.034, 7.11, 7.45, 0, 0.075); p.box(m, -0.14, 0.14, 7.41, 7.47, 0, 0.09); p.detail(0.04, () => { p.box(m, -0.14, 0.14, 7.0, 7.03, 0.1, 0.13); for (let d = 0; d < 5; d++) p.box(m, -0.12 + d * 0.06 - 0.018, -0.12 + d * 0.06 + 0.018, 6.95, 7.0, 0.1, 0.13); }); });
    t.detail(0.05, () => { t.dentils(m, 0.05, l - 0.05, 15.16, 15.23, 0.05, 0.15, 0.11); for (let j = 0; j < n; j++) t.box(m, x(j, n) - 0.035, x(j, n) + 0.035, 15.04, 15.11, 0.05, 0.085); });
  });
  // roof: strip of blue glass over the eaves, grey sheet back to the storeys of the survey, level top
  const R: V2[] = [E0, C0, [LN, 0]], UP = 13.5 + 8.71, back = 2.5; q.run(R, [[0.42, TOP + 0.02], [0.1, 19.62]], M.glass); q.run(R, [[0.14, 19.6], [0.16, 19.68], [0.06, 19.74], [-0.1, 19.74]], M.rib); q.run(R, [[-0.08, 19.7], [-back, UP]], M.zinc); q.run(R, [[0.5, TOP + 0.02], [0.52, TOP + 0.09], [0.38, TOP + 0.12]], M.rib);
  for (let i = 0; i < 2; i++) q.on(R[i], R[i + 1], (t, l) => t.detail(0.05, () => { const n = Math.round(l / 2.2); for (let k = 1; k < n; k++) { const x = (k * l) / n; t.limb(M.rib, [x, TOP + 0.04, 0.43], [x, 19.64, 0.11], 0.03, 0.03, 4); t.limb(M.zinc, [x, 19.74, -0.07], [x, UP, -back + 0.03], 0.02, 0.02, 4); } }));
  const D = ROOF.map(([x, z]) => loc(x, z)), n = (a: V2, b: V2): V2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, g = n(E0, C0);
  const inE: V2 = [E0[0] + g[0] * back, E0[1] + g[1] * back], dir: V2 = [(C0[0] - E0[0]), (C0[1] - E0[1])], s = (-back - inE[1]) / dir[1], inC: V2 = [inE[0] + dir[0] * s, -back], poly = [...D, inE, inC, [LN, -back] as V2];
  for (const [a, b, c] of clip(poly)) q.tri(M.zinc, [a[0], UP, a[1]], [b[0], UP, b[1]], [c[0], UP, c[1]]);
};
/** outline of the back of the house on the map, from the end of the Doblhoffgasse front round to the start of the other */
const ROOF: V2[] = [[-963.36, -222.64], [-957.65, -221.42], [-958.52, -217.17], [-951.51, -215.7], [-950.54, -220.09], [-948.73, -219.74], [-949.03, -218.06], [-946.36, -217.52], [-946.86, -214.66], [-950.49, -215.48], [-951.87, -208.34]];
/** cuts a simple outline into triangles that face up */
const clip = (o: V2[]): V2[][] => {
  const area = (a: V2, b: V2, c: V2): number => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), sum = o.reduce((s, p, i) => s + p[0] * o[(i + 1) % o.length][1] - o[(i + 1) % o.length][0] * p[1], 0), w = Math.sign(sum), r: V2[][] = [], P = [...o];
  while (P.length > 2) { const n = P.length, i = P.findIndex((b, k) => { const [a, c] = [P[(k + n - 1) % n], P[(k + 1) % n]]; return area(a, b, c) * w > 1e-6 && !P.some((p) => p !== a && p !== b && p !== c && area(a, b, p) * w >= 0 && area(b, c, p) * w >= 0 && area(c, a, p) * w >= 0); }); if (i < 0) break; const [a, b, c] = [P[(i + n - 1) % n], P[i], P[(i + 1) % n]]; r.push(w > 0 ? [a, c, b] : [a, b, c]); P.splice(i, 1); }
  return r;
};
const EB: V2[] = ex.map((x, i): V2 => [x, i === 0 || i === 5 ? RB : RS]), NB: V2[] = nx.map((x): V2 => [x, RS]);
const DARK = '#2f383c', PALE = '#59666a';
const east: Side = {
  edges: [12], L: LE, xs: ex, turn: [0, TE], base: [{ ...G, a: 0, b: LE, holes: EB.map(([x, r]) => arched(x, r)) }],
  more: (q) => {
    const end = LE + TE; low(q, 0, end, 0, EB); mezz(q, 0, end, 0, ex); q.wall(M.rough, LE, end, 4.75, 7.8); q.wall(M.wall, LE, end, 7.8, TOP);
    for (const x of ex) dress(q, x, 0); chain(q, end, -1, 0);
    passageDoor(q, { x: ex[0], w: 2 * RB, hi: SP + RB, z: 0, back: -0.9, wall: M.trim, wood: M.oak, lo: 0.14 }); [PALE, DARK, PALE, DARK].forEach((g, i) => shop(q, ex[i + 1], 0, RS, 0.1, false, g)); shop(q, ex[5], 0, RB, 0.06, true, DARK);
    bluePlate(q, 2.76, 2.3, 0.1, 'Reichsratsstraße', '5', 0.36); bluePlate(q, 13.0, 4.44, 0.1, 'Reichsratsstraße', '', 0.9);
  },
};
const none = { 1: null, 2: null, 3: null, 4: null } as Side['rows'];
/** the cut corner of the map, hidden behind the sharp one */
const hidden: Side = { edges: [13], L: LC, xs: [LC / 2], rows: none, base: [] };
/** fire wall over the roof of the neighbour, with the slope of this roof; it takes the place of the wall of the survey */
const fire: Side = { edges: [11], L: LF, xs: [LF / 2], rows: none, base: [], more: (q) => { q.prism(M.shade, [[0, TOP - 0.2], [LF, TOP - 0.2], [LF, TOP], [LF - 0.3, 19.66], [LF - 2.5, 22.24], [0, 22.24]], -0.3, 0); } };
const north: Side = {
  edges: [14], L: LN, xs: nx, base: [{ ...G, a: -TN, b: PV, z: OUT, holes: [arched(AP, RB)] }, { ...G, a: PV, b: LN, holes: NB.map(([x, r]) => arched(x, r)) }],
  more: (q) => {
    low(q, -TN, PV, OUT, [[AP, RB]]); low(q, PV, LN, 0, NB); mezz(q, -TN, PV, OUT, [AP]); mezz(q, PV, LN, 0, nx); for (const x of nx) dress(q, x, 0);
    const wins: Win[] = storeys.map((s) => ({ x: AP, w: 1.0, lo: s.lo!, hi: s.hi! })), pts: V2[] = [[-TN, OUT], [PV, OUT], [PV, -0.02]];
    for (const [y0, y1, w, k] of [[4.75, 7.8, 0, 1], [7.8, TOP, 1, 4]]) bayWalls(q, pts, { y0, y1, wall: w ? M.wall : M.rough, trim: M.trim, holes: (i) => (i ? [] : wins.slice(w, k).map((h) => ({ ...h, x: AP + TN, as: 'sash' as const, m: M.sash, ring: 0, cols: 2, rows: 2 }))) });
    [d3, d4, d5].forEach((d, i) => { window(q, M.trim, AP, d, OUT); const b = [B3, B4, B5][i]; courses(q, b, -TN, PV, b.y![0], b.y![1], OUT, [wins[i + 1]]); }); dress(q, AP, OUT); chain(q, -TN, 1, OUT); chain(q, PV, -1, OUT);
    shop(q, AP, OUT, RB, 0.1, false, PALE); [DARK, PALE, DARK, PALE, DARK].forEach((g, i) => shop(q, nx[i], 0, RS, 0.2 + i * 0.06, i === 2, g)); girdle(q);
    bluePlate(q, 1.35, 3.4, OUT + 0.1, 'Doblhoffgasse', '', 0.86); q.detail(0.05, () => field(q, M.shade, AP - 0.4, AP + 0.4, 0.2, 0.4, OUT + 0.02));
  },
};
export const r5 = house(S, 'N5', { id: 'context-1145', photos: ['commons:Reichsratsstraße 04.JPG'], top: TOP, wall: M.wall, trim: M.trim, rough: M.rough, sash: M.sash, foot: M.foot, sides: [fire, east, hidden, north], members: [], storeys, plan: { clear: TOP + 0.2 } });

import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import { Part } from '../../heroes/iconicKit';
import { balcony, casing, corbel, corbels, door, hood, type House, leafCap, parapet, plain, storeys } from './dress';
import { boss, bow, bracket, ledge, rinceau, rustic, stamp, teeth, trace } from '../palais-schwarzenbergplatz/parts';
import { lights } from './colloredo';
import { DUMBA } from './planes';

/** Palais Dumba, Parkring 4 / Zedlitzgasse: both fronts after Commons "Parkring 4", "Parkring 4 Palais Dumba" and "Palais Dumba Zedlitzgasse", squared up to the survey */
const K: House = { wall: '#ebe1c4', trim: '#efe7cf', line: '#c4b896', sash: '#70412f', glass: '#46545f', rough: '#ddd2b3', stone: '#d9cfb4' };
const T = K.trim;
const H = { c1: 4.92, c1t: 5.62, g: 6.26, c2: 9.66, c2t: 10.2, str: 19.95, str1: 20.3, cor: 24.36, top: 25.02 };
const R = 1.3;
const A: Pt2 = [680.06, -76.65];
const B: Pt2 = [702.55, -61.33];
const C: Pt2 = [720.0, -86.27];
const unit = (a: Pt2, b: Pt2): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const [u, v] = [unit(A, B), unit(B, C)];
const B0: Pt2 = [B[0] - u[0] * R, B[1] - u[1] * R];
const B1: Pt2 = [B[0] + v[0] * R, B[1] + v[1] * R];
/** the rounded corner */
const BEND: Pt2[] = Array.from({ length: 9 }, (_, i): Pt2 => { const t = i / 8; const k = (1 - t) ** 2; const c = 2 * t * (1 - t); const e = t * t; return [B0[0] * k + B[0] * c * 0.93 + B1[0] * e + (B0[0] + B1[0]) * 0.035 * c, B0[1] * k + B[1] * c * 0.93 + B1[1] * e + (B0[1] + B1[1]) * 0.035 * c]; });
const PATH: Pt2[] = [A, ...BEND, C];

/** pilasters with leaf capitals at either side of a window, panel of pierced ovals below */
function flank(s: Part, h: number): void {
  for (const e of [-1, 1]) {
    s.box(T, e * 0.94 - 0.14, e * 0.94 + 0.14, 0.12, h, 0, 0.09); s.box(T, e * 0.94 - 0.18, e * 0.94 + 0.18, 0, 0.14, 0, 0.13);
    const c = new Part(); leafCap(c, T, h, h + 0.34, 0.13, true); s.add(c, e * 0.94, 0, 0.02);
  }
  s.box(T, -1.12, 1.12, h + 0.34, h + 0.74, 0, 0.07); s.arc(T, 0, h + 0.54, 0.06, 0.12, 0.07, 0.1, 0, Math.PI * 2, 8);
  parapet(s, T, -1.1, 1.1, -0.82, 0, 0.09, [-0.94, 0.94], 'oval', { blind: true, pw: 0.3, step: 0.29 });
  ledge(s, T, -1.2, 1.2, 0, [[0, -0.08], [0.16, -0.05], [0.2, 0.02], [0, 0.05]]);
}
function front(q: Part, l: number, xs: number[], low: number[], zone: [number, number]): void {
  const w = zone[1] - zone[0];
  storeys(q, K, l, xs, [
    { y0: 0, y1: H.c1 + 0.2, lo: 0.95, hi: 3.72, w: 1.5, xs: low, arch: true, rows: 3, gaps: w > 0 ? [zone] : [], wall: K.stone, dress: (r, x) => stamp(r, 'darch', x, 0, 0, (s) => {
      trace(s, T, [[-0.75, 0.95], [-0.75, 2.97], ...bow(1.5, 2.97, 0.749, 12), [0.75, 2.97], [0.75, 0.95]], [[0, -0.1], [0, 0.05], [0.12, 0.05], [0.12, 0]]);
      for (let k = 0; k < 9; k++) { const [a, b] = [Math.PI * (1 - k / 9) - 0.03, Math.PI * (1 - (k + 1) / 9) + 0.03]; const o = k === 4 ? 1.44 : k % 2 ? 1.34 : 1.18; const at = (t: number, c: number): Pt2 => [Math.cos(t) * c, 2.97 + Math.sin(t) * c]; s.prism(k % 2 ? K.rough : T, [at(b, 0.88), at(b, o), at((a + b) / 2, o), at(a, o), at(a, 0.88), at((a + b) / 2, 0.88)], 0, k === 4 ? 0.24 : k % 2 ? 0.16 : 0.1); }
      for (const e of [-1, 1]) for (let k = 0; k < 4; k++) s.box(k % 2 ? K.rough : T, Math.min(e * 0.88, e * (k % 2 ? 1.3 : 1.16)), Math.max(e * 0.88, e * (k % 2 ? 1.3 : 1.16)), 0.98 + k * 0.49, 1.44 + k * 0.49, 0, k % 2 ? 0.16 : 0.1);
      ledge(s, T, -1.2, 1.2, 0, [[0, 0.78], [0.14, 0.82], [0.18, 0.92], [0, 0.96]]);
    }) },
    { y0: H.c1 + 0.2, y1: 9.9, lo: H.g, hi: 9.2, w: 1.34, dress: (r, x) => stamp(r, 'dfirst', x, H.g, 0, (s) => {
      casing(s, T, 1.34, 2.94, { b: 0.18, d: 0.1 });
      for (const e of [-1, 1]) { s.box(T, e * 1.02 - 0.15, e * 1.02 + 0.15, 0, 3.34, 0, 0.07); s.detail(0.08, () => { for (let k = 0; k < 13; k++) boss(s, T, e * 1.02, 0.2 + k * 0.24, 0.07, 0.07, 0.1, 0.04, 4); }); }
      s.box(T, -0.86, 0.86, 3.14, 3.36, 0, 0.06); s.arc(T, 0, 3.24, 0.05, 0.1, 0.06, 0.09, 0, Math.PI * 2, 8);
      parapet(s, T, -1.18, 1.18, -0.66, 0, 0.1, [-1.02, 1.02], 'bal', { blind: true, pw: 0.3, step: 0.24 });
    }) },
    { y0: 9.9, y1: 14.9, lo: 11.12, hi: 13.86, w: 1.24, dress: (r, x) => stamp(r, 'dsecond', x, 11.12, 0, (s) => { casing(s, T, 1.24, 2.74, { b: 0.14, d: 0.07 }); flank(s, 2.52); hood(s, T, 1.2, 3.26, 0, 0.42); }) },
    { y0: 14.9, y1: H.str + 0.1, lo: 15.9, hi: 18.46, w: 1.22, dress: (r, x) => stamp(r, 'dthird', x, 15.9, 0, (s) => { casing(s, T, 1.22, 2.56, { b: 0.14, d: 0.07 }); flank(s, 2.34); hood(s, T, 1.2, 3.08, 1, 0.42, 0.52); }) },
    { y0: H.str + 0.1, y1: H.cor + 0.1, lo: 20.42, hi: 22.14, w: 1.08, dress: (r, x) => stamp(r, 'dtop', x, 20.42, 0, (s) => { casing(s, T, 1.08, 1.72, { b: 0.24, d: 0.08 }); trace(s, T, [[-1.02, 0], [-1.02, 2.06], [1.02, 2.06], [1.02, 0]], [[0, 0], [0, 0.05], [0.05, 0.05], [0.05, 0]]); }) },
  ]);
  const holes = (a: number, lo: number, hi: number, f = xs) => f.map((x) => ({ x, w: a, lo, hi }));
  if (low.length) { const [a, b] = zone[0] > 5 ? [0, zone[0]] : [zone[1], l]; if (b - a > 1) { q.run([[a, 0], [b, 0]], [[0.16, 0], [0.16, 0.6], [0, 0.68]], K.stone); rustic(q, K.stone, a, b, 0.7, H.c1 - 0.06, 0, [...holes(2.66, 0.7, 3.0, low), ...holes(2.9, 2.9, 4.5, low)], { h: 0.47, len: 1.1, d: 0.06 }); } }
  rustic(q, K.wall, 0, l, H.g + 0.02, 9.6, 0, holes(2.44, 5, 9.9), { h: 0.47, whole: true, d: 0.05 });
  // sunk panels between the top windows
  for (let i = 0; i + 1 < xs.length; i++) { const [a, b] = [xs[i] + 1.24, xs[i + 1] - 1.24]; trace(q, T, [[a, 20.6], [a, 22.34], [b, 22.34], [b, 20.6]], [[0, 0], [0, 0.04], [0.06, 0.04], [0.06, 0]], 0, true); }
}
function mouldings(p: Part): void {
  p.run(PATH, [[0, H.c1], [0.07, H.c1 + 0.04], [0.07, H.c1 + 0.2], [0.2, H.c1 + 0.26], [0.38, H.c1 + 0.34], [0.4, H.c1 + 0.5], [0.48, H.c1 + 0.62], [0.48, H.c1t], [0, H.c1t + 0.05]], T);
  teeth(p, T, PATH, H.c1 + 0.06, H.c1 + 0.19, 0.07, 0.16, 0.17);
  p.run(PATH, [[0, H.g - 0.12], [0.1, H.g - 0.09], [0.12, H.g], [0, H.g + 0.03]], T);
  p.run(PATH, [[0, H.c2 - 0.12], [0.04, H.c2 - 0.1], [0.04, H.c2 + 0.14], [0.14, H.c2 + 0.2], [0.3, H.c2 + 0.28], [0.34, H.c2 + 0.46], [0, H.c2t + 0.02]], T);
  teeth(p, T, PATH, H.c2 - 0.08, H.c2 + 0.1, 0.04, 0.09, 0.13);
  p.run(PATH, [[0, H.str], [0.05, H.str + 0.03], [0.05, H.str + 0.12], [0.18, H.str + 0.18], [0.24, H.str + 0.28], [0, H.str1 + 0.02]], T);
  p.run(PATH, [[0, 22.5], [0.05, 22.54], [0.05, 22.66], [0.02, 22.68], [0.02, 23.42], [0.1, 23.46], [0.1, 23.62], [0.18, 23.68], [0.18, H.cor], [0.92, H.cor + 0.02], [0.92, H.cor + 0.26], [0.98, H.cor + 0.3], [1.08, H.top - 0.08], [1.08, H.top], [-0.4, H.top + 0.08]], T);
  teeth(p, T, PATH, 23.47, 23.6, 0.1, 0.18, 0.16);
  const long = (a: Pt2, b: Pt2): void => {
    p.on(a, b, (q, l) => rinceau(q, T, 0.1, l - 0.1, 22.72, 23.38, 0.02));
    corbels(p, T, [a, b], H.cor, 0.62, 0.18, 0.86, 0.72, 0.3);
    p.on(a, b, (q, l) => { const n = Math.max(1, Math.round(l / 3.2)); parapet(q, T, 0, l, H.top + 0.06, 26.6, 0.08, Array.from({ length: n + 1 }, (_, i) => 0.18 + (i * (l - 0.36)) / n), 'oval', { step: 0.42, pw: 0.5 }); });
  };
  long(A, B0); long(B1, C);
  p.run(BEND, [[0.22, H.top + 0.05], [0.22, 26.5], [0.27, 26.5], [0.27, 26.62], [-0.2, 26.62], [-0.2, H.top]], T);
  corbels(p, T, [BEND[1], BEND[4], BEND[7]], H.cor, 0.62, 0.18, 0.86, 0.8, 0.3);
}
/** glazed shop built round the corner on the ground floor */
function shop(p: Part, from: Pt2, to: Pt2): void {
  const M = '#dfe2e0';
  const o = (q: Pt2, n: Pt2, d: number): Pt2 => [q[0] - n[1] * d, q[1] + n[0] * d];
  const z = 0.42;
  const line: Pt2[] = [from, o(from, u, z), [o(B0, u, z)[0] + u[0] * 0.55, o(B0, u, z)[1] + u[1] * 0.55], [o(B1, v, z)[0] - v[0] * 0.55, o(B1, v, z)[1] - v[1] * 0.55], o(to, v, z), to];
  for (let i = 0; i + 1 < line.length; i++) p.on(line[i], line[i + 1], (q, l) => {
    const n = Math.max(1, Math.round(l / 1.7));
    const s = l / n;
    q.wall(M, 0, l, 0, 3.24, Array.from({ length: n }, (_, k) => ({ x: (k + 0.5) * s, w: s - 0.12, lo: 0.42, hi: 3.1 })), 0, 0.08);
    const entry = i === 3 ? 2 : -1;
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5) * s;
      if (k === entry) { q.pane({ x, w: s - 0.12, lo: 0.42, hi: 2.4 }, -0.05, M, 2, 1, 0.07, '#5d6b70'); q.pane({ x, w: s - 0.12, lo: 2.48, hi: 3.1 }, -0.055, M, 1, 1, 0.05, '#5d6b70'); q.limb('metal#b9bdbd', [x + 0.1, 1.1, 0.02], [x + 0.1, 1.7, 0.02], 0.02, 0.02, 6); }
      else q.pane({ x, w: s - 0.12, lo: 0.42, hi: 3.1 }, -0.05 - 0.002 * (k % 3), M, 1, 1, 0.05, '#5d6b70');
    }
    q.box(M, 0, l, 0, 0.14, 0, 0.05);
    q.box('#f0efea', 0, l, 3.24, 4.46, -0.1, 0.1); q.box('#c9cdcb', 0, l, 4.42, 4.5, -0.1, 0.14); q.box('#c9cdcb', 0, l, 3.22, 3.28, -0.1, 0.13);
    if (l > 3) { const m = Math.max(1, Math.floor(l / 5.6)); for (let k = 0; k < m; k++) { const x = ((k + 0.5) * l) / m; q.text('#a8253a', 'INTERIOR-OUTLET', x, 3.64, 0.42, 0.11, 0.03, 6, true); } }
  });
  p.volume(line, 4.44, 4.5, '#b9bdbb', null);
}
export function dumba(p: Part): void {
  p.on(A, B0, (q, l) => { const all = l + R; const xs = Array.from({ length: 8 }, (_, i) => all - 2.95 - (7 - i) * 3.2); front(q, l, xs, xs.slice(0, 6), [all - 6.2, l]); });
  p.on(B1, C, (q, l) => {
    const xs = Array.from({ length: 9 }, (_, i) => l / 2 + 0.6 + (i - 4) * 3.2 - R / 2);
    const m = xs[4] - 0.15;
    front(q, l, xs, [], [m - 1.6, m + 1.6]);
    // portal: arch between bossed piers under the balcony
    const g = new Part();
    g.wall(K.stone, 0, 3.2, 0, H.c1 + 0.2, [{ x: 1.6, w: 2.1, lo: 0.2, hi: 4.0, arch: true }], 0, 0.6);
    door(g, '#a5662f', 1.6, 2.1, 0.2, 4.0, -0.55, { arch: true, rows: 4 });
    g.flat(K.stone, 0.5, 2.7, 0, 0.2, 0.01);
    trace(g, T, [[0.55, 0.2], [0.55, 2.95], ...bow(2.1, 2.95, 1.049, 14).map(([x, h]): Pt2 => [x + 1.6, h]), [2.65, 2.95], [2.65, 0.2]], [[0, -0.45], [0, 0.06], [0.14, 0.1], [0.18, 0.1], [0.18, 0]]);
    for (let k = 0; k < 11; k++) { const [a, b] = [Math.PI * (1 - k / 11) - 0.02, Math.PI * (1 - (k + 1) / 11) + 0.02]; const o = k % 2 ? 1.62 : 1.44; const at = (t: number, c: number): Pt2 => [Math.max(0, Math.min(3.2, 1.6 + Math.cos(t) * c)), 2.95 + Math.sin(t) * c]; g.prism(k % 2 ? K.rough : T, [at(b, 1.24), at(b, o), at((a + b) / 2, o), at(a, o), at(a, 1.24), at((a + b) / 2, 1.24)], 0, k % 2 ? 0.24 : 0.16); }
    for (const e of [-1, 1]) for (let k = 0; k < 6; k++) g.box(k % 2 ? K.rough : T, 1.6 + e * 1.42 - 0.18, 1.6 + e * 1.42 + 0.18, 0.2 + k * 0.45, 0.62 + k * 0.45, 0, k % 2 ? 0.24 : 0.16);
    bracket(g, T, 1.6, 4.86, 0.6, 0.36, 0.4);
    q.add(g, m - 1.6, 0, 0);
    // restaurant: dark wood and glass, two blue blinds
    const [a, b] = [m + 1.75, l - 0.35];
    const W = '#4a3a30';
    q.box(W, a, b, 0, 0.55, 0, 0.16); q.box(W, a, b, 3.5, 4.5, 0, 0.18); q.box(W, a, b, 4.42, 4.52, 0, 0.26);
    const n = 7; const s = (b - a) / n;
    for (let i = 0; i <= n; i++) q.box(W, a + i * s - 0.1, a + i * s + 0.1, 0.55, 3.5, 0, 0.18);
    for (let i = 0; i < n; i++) q.pane({ x: a + (i + 0.5) * s, w: s - 0.2, lo: i % 3 === 1 ? 0.2 : 0.55, hi: 3.5 }, 0.06, W, i % 3 === 1 ? 2 : 1, 0, 0.07, '#4e5a5c');
    for (const [c, d] of [[a + 0.1, a + (b - a) / 2 - 0.15], [a + (b - a) / 2 + 0.15, b - 0.1]]) {
      const N = '#2d4f86';
      const f: V3[] = [[c, 3.3, 1.45], [d, 3.3, 1.45], [d, 4.05, 0.2], [c, 4.05, 0.2]];
      q.quad(N, f[0], f[1], f[2], f[3]); q.quad(N, f[3], f[2], f[1], f[0], 0.7);
      const k = Math.round((d - c) / 0.42);
      for (let i = 0; i < k; i++) { const [x0, x1] = [c + (i * (d - c)) / k, c + ((i + 1) * (d - c)) / k]; q.tri(N, [x0, 3.3, 1.45], [(x0 + x1) / 2, 3.0, 1.45], [x1, 3.3, 1.45]); q.tri(N, [x0, 3.3, 1.45], [x1, 3.3, 1.45], [(x0 + x1) / 2, 3.0, 1.45], 0.7); q.quad(N, [x0, 3.08, 1.45], [x1, 3.08, 1.45], [x1, 3.3, 1.45], [x0, 3.3, 1.45]); }
      for (const x of [c, d]) q.limb('#7b8080', [x, 3.6, 0.2], [x, 3.32, 1.42], 0.018, 0.018, 4);
    }
    // two balconies before the three middle windows
    balcony(q, T, xs[3] - 1.6, xs[5] + 1.6, 1.3, 5.2, 5.6, 6.5, { posts: [xs[3] - 1.42, xs[3] + 1.6, xs[5] - 1.6, xs[5] + 1.42] });
    balcony(q, T, xs[3] - 1.45, xs[5] + 1.45, 1.15, 9.86, 10.24, 11.1, { posts: [xs[3] - 1.27, xs[3] + 1.6, xs[5] - 1.6, xs[5] + 1.27], fill: 'oval' });
    for (const x of [xs[3] - 1.2, m - 1.7, m + 1.7, xs[5] + 1.2]) corbel(q, T, x, 5.2, 0.8, 0.4, 1.0, true);
    for (const x of [xs[3] - 1.15, xs[4] - 1.6, xs[4] + 1.6, xs[5] + 1.15]) corbel(q, T, x, 9.86, 0.75, 0.32, 0.9, true);
  });
  // the round corner, plain above, coursed below
  p.run(BEND, [[0, 0], [0, H.cor]], K.wall);
  for (let k = 0; k < 7; k++) p.run(BEND, [[0, H.g + 0.06 + k * 0.477], [0.05, H.g + 0.1 + k * 0.477], [0.05, H.g + 0.46 + k * 0.477], [0, H.g + 0.5 + k * 0.477]], K.wall);
  mouldings(p);
  shop(p, [B0[0] - u[0] * 4.9, B0[1] - u[1] * 4.9], [B1[0] + v[0] * 12.1, B1[1] + v[1] * 12.1]);
  // tiled roof with wide glazed strips to both streets
  p.faces(DUMBA.map((f) => f.map(([x, z, y]): V3 => [x, z, y - 0.25])), (f) => (f.length === 6 || f.length > 11 && f[0][0] > 699 && f[0][2] > 28 ? 'seam#9aa19e' : 'tile#a5664f'), 24.9, '#b9b39f');
  lights(p, A, B0, [[6, 3], [8, 3], [12.6, 3], [16.4, 3]], 25.2, 0.66, 1.7, 3.2);
  lights(p, B1, C, [[3.2, 3], [10.6, 3], [12.4, 3], [18.6, 3], [20.4, 3], [25.6, 3]], 25.2, 0.66, 1.7, 3.2);
  // walls to the yard and the neighbours
  const rows: Array<[number, number]> = [[6.3, 8.6], [11.1, 13.4], [15.9, 18.0], [20.4, 22.0]];
  const well: Pt2[] = [[703.23, -87.09], [692.2, -94.6], [688.0, -88.39], [698.5, -80.1]];
  for (let i = 0; i < 4; i++) plain(p, K, well[(i + 1) % 4], well[i], 4.5, 26.2, rows);
  // the thin wing behind the court has a blank wall to the neighbours, which stand lower
  for (const i of [0, 1]) p.on(well[i], well[i + 1], (q, l) => { q.flat('#cfc6ad', -0.4, l + 0.4, 4.5, 26.2, 0.4); q.box('#cfc6ad', -0.4, l + 0.4, 26.1, 26.21, -0.05, 0.42, true); });
  p.volume(well, 4.4, 4.6, '#9aa09c', null);
  const back: Pt2[] = [C, [713.17, -90.96], [711.73, -88.86], [709.28, -90.56], [710.71, -92.65], [704.88, -96.66], [703.53, -94.93], [701.94, -96.08], [703.09, -97.89], [697.18, -101.94], [692.2, -94.6]];
  for (let i = 0; i + 1 < back.length; i++) p.on(back[i], back[i + 1], (q, l) => q.wall('#cfc6ad', 0, l, 0, 26.2, [], 0));
  // the city's model has no roof between the front and the thin wing
  p.volume([...back, well[0], well[3], B1], 24.6, 24.85, '#9aa09c', null);
  for (const [x, z] of [[690.4, -77.8], [699.4, -84.6], [712.6, -83.6], [706.2, -91.4]]) { p.box('#c9a58c', x - 0.45, x + 0.45, 27, 31.2, z - 0.4, z + 0.4, true); p.box('#a08772', x - 0.52, x + 0.52, 31.2, 31.34, z - 0.47, z + 0.47, true); }
}

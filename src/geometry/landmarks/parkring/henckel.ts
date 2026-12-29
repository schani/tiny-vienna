import type { Pt2 } from '../../../types';
import { area, Part } from '../../heroes/iconicKit';
import { casing, corbel, corbels, door, glassRoof, hood, type House, IRON, leafCap, mansard, scrollRail, sideColumn, sill, storeys, term, yard } from './dress';
import { ashlar, boss, bow, bracket, curl, hash, ironCrest, leaf, ledge, quoins, rustic, stamp, teeth, trace, turned, wrap } from '../palais-schwarzenbergplatz/parts';

/** Palais Henckel von Donnersmarck, Parkring 14 / Weihburggasse 32: both fronts after Commons "Palais Henckel von Donnersmarck 001/002" and "…Weihburgg 32", squared up to the survey */
const K: House = { wall: '#f3e6c4', trim: '#f6ebcf', line: '#cbbd97', sash: '#4c3f3b', glass: '#46545f', rough: '#e6d8b4', stone: '#e4d8b8' };
const T = K.trim;
const SLATE = 'scale#565e62';
const LEAD = '#7f8789';
const H = { cap: 2.62, c1: 6.35, c1t: 7.12, led: 7.8, str: 19.12, str1: 19.62, cor: 22.82, top: 23.6 };
const S: Pt2 = [524.69, 200.37];
const N: Pt2 = [542.48, 174.36];
const W: Pt2 = [504.68, 148.36];
const E: Pt2 = [486.51, 174.19];

function front(q: Part, l: number, xs: number[], o: { bowed?: (i: number) => boolean; left?: boolean; right?: boolean; from?: number; gate?: [number, number]; low?: number[]; flowers?: boolean } = {}): void {
  const low = o.low ?? xs;
  const gaps = o.gate && [o.gate];
  storeys(q, K, l, xs, [
    { y0: 0, y1: H.cap, lo: 1.02, hi: 2.08, w: 1.12, xs: low, gaps, bars: true, dress: (r, x) => stamp(r, 'hfoot', x, 1.02, 0, (s) => { casing(s, T, 1.12, 1.06, { b: 0.15, d: 0.05 }); s.box('#3a4043', -0.42, 0.42, -0.72, -0.42, 0.13, 0.16); }) },
    { y0: H.cap, y1: H.c1 + 0.3, lo: 3.02, hi: 5.12, w: 1.16, xs: low, gaps, dress: (r, x, i) => {
      stamp(r, 'hground', x, 3.02, 0, (s) => {
        casing(s, T, 1.16, 2.1, { b: 0.12, d: 0.07 });
        for (const e of [-1, 1]) for (const [a, b] of [[0.1, 0.42], [0.84, 1.16], [1.6, 1.92]]) s.box(T, e * 0.78 - 0.13, e * 0.78 + 0.13, a, b, 0, 0.13);
        sill(s, T, 0.98, 0, 0.36, 0.42);
        s.box(T, -0.98, -0.3, 2.3, 2.44, 0, 0.13); s.box(T, 0.3, 0.98, 2.3, 2.44, 0, 0.13);
        s.prism(T, [[-0.16, 2.1], [0.16, 2.1], [0.21, 2.78], [-0.21, 2.78]], 0, 0.2);
      });
      if (o.flowers) box(r, x, 3.02, i);
    } },
    { y0: H.c1 + 0.3, y1: 13.2, lo: H.led, hi: 10.95, w: 1.36, dress: (r, x, i) => {
      const k = o.bowed?.(i) ? 2 : 1;
      stamp(r, `hpiano${k}`, x, H.led, 0, (s) => {
        casing(s, T, 1.36, 3.15, { b: 0.2, d: 0.1 });
        for (const e of [-1, 1]) { sideColumn(s, T, e * 1.16, 0, 3.72, 0.165, 0.86); bracket(s, T, e * 1.16, 0, 0.62, 0.34, 0.24); s.box(T, e * 1.16 - 0.24, e * 1.16 + 0.24, 3.72, 4.18, 0, 0.26); }
        s.box(T, -0.92, 0.92, 3.42, 4.14, 0, 0.05); s.box(K.wall, -0.72, 0.72, 3.62, 3.98, 0.05, 0.08);
        hood(s, T, 1.42, 4.14, k, 0.46, k === 2 ? 0.52 : 0.68);
      });
    } },
    { y0: 13.2, y1: H.str + 0.3, lo: 14.82, hi: 17.08, w: 1.22, dress: (r, x) => stamp(r, 'hsecond', x, 14.82, 0, (s) => {
      casing(s, T, 1.22, 2.26, { b: 0.17, d: 0.09 });
      for (const e of [-1, 1]) { term(s, T, e * 0.98, 0, 2.62); s.box(T, e * 0.98 - 0.19, e * 0.98 + 0.19, 2.62, 3.02, 0, 0.24); }
      sill(s, T, 1.36, 0, 0.34, 0.5);
      s.box(T, -0.78, 0.78, 2.5, 2.98, 0, 0.04); s.box(K.wall, -0.6, 0.6, 2.62, 2.86, 0.04, 0.06);
      hood(s, T, 1.24, 2.98, 2, 0.42, 0.56);
    }) },
    { y0: H.str + 0.3, y1: H.cor + 0.1, lo: 19.78, hi: 21.42, w: 1.02, arch: false, dress: (r, x) => stamp(r, 'htop', x, 19.78, 0, (s) => {
      casing(s, T, 1.02, 1.64, { b: 0.24, d: 0.1, rise: 0.16, ears: 0.1 });
      s.prism(T, [[-0.1, 1.62], [0.1, 1.62], [0.15, 2.06], [-0.15, 2.06]], 0, 0.18);
      ledge(s, T, -0.3, 0.3, 0, [[0, 2.04], [0.1, 2.08], [0.22, 2.14], [0, 2.2]]);
      s.box(T, -1.3, -0.95, 0.12, 0.2, 0, 0.05); s.box(T, 0.95, 1.3, 0.12, 0.2, 0, 0.05);
    }) },
  ]);
  const holes = (w: number, lo: number, hi: number, f = xs) => f.map((x) => ({ x, w, lo, hi }));
  const free = o.gate ? [{ x: (o.gate[0] + o.gate[1]) / 2, w: o.gate[1] - o.gate[0], lo: 0, hi: H.c1 }] : [];
  // long blocks, every other row roughened
  for (const [a, b] of o.gate ? [[0, o.gate[0]], [o.gate[1], l]] : [[0, l]]) { q.run([[a, 0], [b, 0]], [[0.16, 0], [0.16, 0.7], [0.1, 0.8], [0, 0.84]], K.stone); q.run([[a, 0], [b, 0]], [[0, H.cap - 0.16], [0.06, H.cap - 0.13], [0.1, H.cap - 0.02], [0, H.cap + 0.02]], T); }
  rustic(q, K.wall, 0, l, 0.88, H.cap - 0.16, 0, [...holes(1.5, 0.9, 2.3, low), ...free], { h: 0.5, rough: K.rough, whole: true, d: 0.08 });
  rustic(q, K.wall, 0, l, H.cap + 0.04, 6.02, 0, [...holes(1.9, 2.4, 5.8, low), ...free], { h: 0.42, rough: K.rough, whole: true, d: 0.1 });
  ashlar(q, K.line, 0, l, H.led, 13.9, 0, holes(3.0, 7, 12.9), 0.36, 40);
  ashlar(q, K.line, 0, l, 13.9, H.str - 0.1, 0, holes(2.5, 14, 18.5), 0.36, 40);
  for (const [x, s] of [[0, 1], [l, -1]] as Array<[number, 1 | -1]>) if (s > 0 ? o.left : o.right) quoins(q, K.rough, x, s, H.led + 0.04, H.str - 0.12, 0.02, 0.9, 0.62, 0.36);
}
/** box of red geraniums on a sill */
function box(p: Part, x: number, y: number, i: number): void {
  p.box('#4b4a40', x - 0.55, x + 0.55, y, y + 0.16, 0.06, 0.28, true);
  p.detail(0.12, () => { for (let k = 0; k < 6; k++) { const [a, b] = [hash(k, i + 3), hash(i, k * 7)]; const c: [number, number, number] = [x - 0.48 + k * 0.19, y + 0.2 + a * 0.1, 0.17 + b * 0.12]; p.ball('#4f6b38', c, [0.13, 0.1, 0.11], 5); if (k % 2) p.ball(k % 4 === 1 ? '#c2382f' : '#d2544a', [c[0], c[1] + 0.07, c[2] + 0.05], 0.055, 5); } });
}
function mouldings(p: Part, path: Pt2[]): void {
  p.run(path, [[0, 6.02], [0.05, 6.05], [0.05, H.c1], [0.12, H.c1 + 0.06], [0.16, H.c1 + 0.2], [0.42, H.c1 + 0.3], [0.44, H.c1 + 0.48], [0.52, H.c1 + 0.6], [0.54, H.c1t - 0.06], [0, H.c1t]], T);
  p.run(path, [[0, H.led - 0.16], [0.07, H.led - 0.12], [0.1, H.led - 0.04], [0, H.led + 0.02]], T);
  p.run(path, [[0, H.str], [0.05, H.str + 0.03], [0.05, H.str + 0.22], [0.17, H.str + 0.28], [0.22, H.str + 0.42], [0, H.str1]], T);
  teeth(p, T, path, H.str + 0.05, H.str + 0.2, 0.05, 0.1, 0.16);
  p.run(path, [[0, 21.86], [0.05, 21.9], [0.05, 22.0], [0.1, 22.02], [0.1, 22.24], [0.24, 22.28], [0.24, H.cor], [0.86, H.cor + 0.02], [0.86, H.cor + 0.3], [0.92, H.cor + 0.34], [1.04, H.top - 0.1], [1.04, H.top], [0.1, H.top + 0.05], [-0.4, H.top + 0.1]], T);
  teeth(p, T, path, 22.03, 22.2, 0.1, 0.22, 0.17);
  corbels(p, T, path, H.cor, 0.46, 0.24, 0.8, 0.62, 0.22);
}

/** porch in Weihburggasse: eight banded columns in pairs on four pedestals under a balcony that swells over the gate; m its middle */
function porch(q: Part, m: number): void {
  const peds: Array<[number, number]> = [[-6.86, -4.95], [-3.52, -1.68], [1.68, 3.52], [4.95, 6.86]].map(([a, b]): [number, number] => [m + a, m + b]);
  const z = 0.72;
  for (const [a, b] of peds) {
    const ring: Pt2[] = [[a, 0], [a, 1.22], [b, 1.22], [b, 0]];
    wrap(q, ring, [[0.12, 0], [0.12, 0.62], [0.04, 0.72], [0, 0.78], [0, 1.72], [0.06, 1.78], [0.1, 1.88], [0.1, 1.96], [-0.8, 2.0]], K.stone);
    q.box(T, a + 0.2, b - 0.2, 0.95, 1.6, 1.22, 1.25); q.box(K.stone, a + 0.3, b - 0.3, 1.05, 1.5, 1.25, 1.27);
    for (const x of [a + 0.47, b - 0.47]) banded(q, x, z);
    // pilasters of blocks on the wall behind
    for (const x of [a + 0.47, b - 0.47]) for (let i = 0; i < 8; i++) q.box(i % 2 ? K.rough : K.wall, x - 0.3 + (i % 2 ? 0 : 0.05), x + 0.3 - (i % 2 ? 0 : 0.05), 2.0 + i * 0.46, 2.0 + (i + 1) * 0.46 - 0.03, 0, i % 2 ? 0.2 : 0.14);
  }
  // beam over the columns, open over the gate where the balcony swells out
  const [a, b] = [peds[0][0] - 0.1, peds[3][1] + 0.1];
  for (const [u, v] of [[a, peds[1][1]], [peds[2][0], b]]) { q.box(T, u, v, 5.78, 6.2, 0, 1.12, true); q.run([[u, 0], [u, 1.12], [v, 1.12], [v, 0]], [[0, 5.92], [0.04, 5.94], [0.04, 6.08], [0.1, 6.16], [0.1, 6.2]], T); }
  const d = 1.32;
  const edge: Pt2[] = [[a - 0.1, 0], [a - 0.1, d]];
  for (let i = 0; i <= 14; i++) { const t = Math.PI - (i * Math.PI) / 14; edge.push([m + Math.cos(t) * 1.72, d + Math.sin(t) * 0.85]); }
  edge.push([b + 0.1, d], [b + 0.1, 0]);
  q.run(edge, [[-0.3, 6.18], [-0.05, 6.2], [-0.05, 6.34], [0.06, 6.42], [0.06, 6.56], [0.13, 6.64], [0.13, 6.74], [-0.3, 6.77]], T);
  q.volume(edge, 6.7, 6.76, '#c4bda9', null);
  for (let i = 0; i + 1 < edge.length; i++) { const [[x0, u], [x1, v]] = [edge[i], edge[i + 1]]; if (x1 - x0 > 1e-3) q.quad(T, [x0, 6.2, 0], [x1, 6.2, 0], [x1, 6.2, v], [x0, 6.2, u], 0.72); }
  // underside of the swelling: a shallow bowl with rosettes, on a great shell keystone
  const bowl = new Part();
  turned(bowl, T, [[0.25, -0.62], [0.7, -0.52], [1.2, -0.3], [1.6, 0]], 0, 0, 18, Math.PI);
  q.add(bowl, m, 6.2, d - 0.75);
  for (const [u] of peds.map((x) => [x])) for (const x of [u[0] + 0.47, u[1] - 0.47]) corbel(q, T, x, 6.2, 0.42, 0.3, 1.34 - 0.06, true);
  // iron railing between stone posts
  const y = [6.76, 7.78];
  const post = (x: number, w = 0.5): void => { q.box(T, x - w / 2, x + w / 2, y[0], y[1], d - 0.36, d + 0.02, true); q.box(T, x - w / 2 - 0.04, x + w / 2 + 0.04, y[1] - 0.1, y[1] + 0.04, d - 0.4, d + 0.06, true); };
  const posts = [a + 0.2, peds[0][1] - 0.2, peds[1][0] + 0.2, peds[1][1] - 0.1, peds[2][0] + 0.1, peds[2][1] - 0.2, peds[3][0] + 0.2, b - 0.2];
  posts.forEach((x) => post(x));
  for (let i = 0; i + 1 < posts.length; i++) if (i !== 3) scrollRail(q, posts[i] + 0.25, posts[i + 1] - 0.25, y[0], y[1] - 0.05, d - 0.16);
  for (let i = 0; i < 14; i++) { const p0 = edge[2 + i]; const p1 = edge[3 + i]; q.on([p0[0], p0[1] - 0.16], [p1[0], p1[1] - 0.16], (r, l) => scrollRail(r, 0, l, y[0], y[1] - 0.05, 0)); }
  for (const s of [0, 1]) { q.on(s ? [b - 0.08, d - 0.36] : [a + 0.08, 0], s ? [b - 0.08, 0] : [a + 0.08, d - 0.36], (r, l) => scrollRail(r, 0, l, y[0], y[1] - 0.05, 0)); }
  // coat of arms on the swelling rail
  const arms = new Part(); boss(arms, '#4b5a52', 0, 0, 0, 0.24, 0.32, 0.12, 12); for (const e of [-1, 1] as const) curl(arms, '#4b5a52', e * 0.26, 0.14, 0, 0.13, e, 0.06, 1.3, 8); arms.box('#4b5a52', -0.16, 0.16, 0.3, 0.42, 0, 0.1); q.add(arms, m, 7.2, d + 0.72);
  // gate: deep arch with stepped mouldings, scrollwork over its crown
  const g = new Part();
  g.wall(K.wall, 0, 3.36, 0, H.c1, [{ x: 1.68, w: 2.36, lo: 0.2, hi: 5.0, arch: true }], 0, 0.9);
  door(g, '#4a2f22', 1.68, 2.36, 0.2, 5.0, -0.85, { arch: true, rows: 4 });
  g.flat(K.stone, 0.4, 2.9, 0, 0.2, 0.02);
  for (const [k, e] of [[0, 0.06], [0.24, 0.14]]) trace(g, T, [[0.5 - k, 0.2], [0.5 - k, 3.82], ...bow(2.36 + 2 * k, 3.82, 1.179 + k, 14).map(([x, h]): Pt2 => [x + 1.68, h]), [2.86 + k, 3.82], [2.86 + k, 0.2]], [[0, k ? 0 : -0.7], [0, e], [0.1, e + 0.03], [0.14, e + 0.08], [0.23, e + 0.08], [0.24, 0]]);
  for (const e of [-1, 1] as const) { curl(g, T, 1.68 + e * 0.5, 5.35, 0.2, 0.36, e === 1 ? -1 : 1, 0.16, 1.5, 12); leaf(g, T, [1.68 + e * 0.7, 5.2], [1.68 + e * 1.4, 4.75], 0.42, 0.16, 0.12); leaf(g, T, [1.68 + e * 0.2, 5.5], [1.68 + e * 0.9, 5.85], 0.4, 0.16, 0.12); }
  boss(g, T, 1.68, 5.36, 0.2, 0.26, 0.34, 0.24, 12);
  q.add(g, m - 1.68, 0, 0);
}
/** column of fluted drums between round rough ones */
function banded(p: Part, x: number, z: number): void {
  stamp(p, 'hband', x, 1.98, z, (q) => {
    const r = 0.29;
    q.box(T, -r * 1.35, r * 1.35, 0, 0.12, -r * 1.35, r * 1.35, true);
    turned(q, T, [[r * 1.3, 0.12], [r * 1.34, 0.2], [r * 1.1, 0.27], [r * 1.16, 0.33], [r, 0.38]], 0, 0, 14, Math.PI * 2);
    const [a, b, n] = [0.38, 3.4, 11];
    const s = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const [u, v] = [a + i * s, a + (i + 1) * s];
      if (i % 2) turned(q, K.rough, [[r * 0.95, u], [r * 1.22, u + 0.05], [r * 1.24, v - 0.05], [r * 0.95, v]], 0, 0, 12, Math.PI * 2);
      else for (let k = 0; k < 16; k++) { const [e, f] = [(k / 16) * Math.PI * 2, ((k + 1) / 16) * Math.PI * 2]; const c = r * (k % 2 ? 0.86 : 0.97); q.quad(T, [Math.sin(e) * c, u, Math.cos(e) * c], [Math.sin(f) * c, u, Math.cos(f) * c], [Math.sin(f) * c, v, Math.cos(f) * c], [Math.sin(e) * c, v, Math.cos(e) * c], k % 2 ? 0.86 : 1); }
    }
    for (const t of [0, Math.PI]) { const c = new Part(); leafCap(c, T, b, 3.8, r * 0.98); q.add(c, 0, 0, 0, t); }
  });
}
/** low curved dormers on the steep slope */
function dormers(p: Part, a: Pt2, b: Pt2, xs: number[]): void {
  p.on(a, b, (q) => { for (const x of xs) stamp(q, 'hdormer', x, 24.75, -0.78, (r) => {
    const line = [...bow(1.7, 0.45, 0.62, 8)];
    const full: Pt2[] = [[-0.85, -0.2], ...line, [0.85, -0.2]];
    for (let i = 0; i + 1 < full.length; i++) { const [[u, v], [s, t]] = [full[i], full[i + 1]]; r.curve(() => r.quad(LEAD, [u, v, 0.16], [s, t, 0.16], [s, t, -1.7], [u, v, -1.7], 0.95)); }
    trace(r, LEAD, full, [[0, -0.1], [0, 0.1], [0.05, 0.17], [-0.12, 0.17], [-0.16, 0]].map(([d, h]): Pt2 => [-d, h]).reverse());
    r.box('#e6e3da', -0.85, 0.85, -0.2, 0.0, -0.1, 0.06);
    r.pane({ x: 0, w: 1.5, lo: 0, hi: 0.72 }, -0.02, '#e6e3da', 3, 1, 0.06, K.glass);
    r.prism('#e6e3da', [[-0.75, 0.7], [0.75, 0.7], [0.45, 0.93], [0, 1.0], [-0.45, 0.93]], -0.1, 0.02);
  }); });
}

export function henckel(p: Part): void {
  const ringXs = Array.from({ length: 8 }, (_, i) => 15.76 + (i - 3.5) * 3.72);
  p.on(S, N, (q, l) => {
    front(q, l, ringXs, { left: true, right: true, flowers: true });
    // balcony before the four middle windows, on three pairs of great scrolls
    const [a, b, d] = [8.35, 23.17, 1.5];
    const path: Pt2[] = [[a, 0], [a, d], [b, d], [b, 0]];
    q.run(path, [[-0.12, 6.2], [-0.05, 6.22], [-0.05, 6.34], [0.05, 6.42], [0.05, 6.56], [0.12, 6.64], [0.12, 6.74], [-0.3, 6.77]], T);
    q.quad('#c4bda9', [a, 6.76, d], [b, 6.76, d], [b, 6.76, 0], [a, 6.76, 0]); q.quad(T, [a, 6.21, 0], [b, 6.21, 0], [b, 6.21, d], [a, 6.21, d], 0.72);
    const at = [8.9, 13.4, 18.1, 22.6];
    for (const x of at) for (const e of [-0.27, 0.27]) corbel(q, T, x + e, 6.21, 1.35, 0.4, 1.3, true);
    for (const x of at) { q.box(T, x - 0.4, x + 0.4, 6.76, 7.78, d - 0.36, d - 0.02, true); q.box(T, x - 0.44, x + 0.44, 7.7, 7.82, d - 0.4, d + 0.02, true); }
    for (let i = 0; i < 3; i++) scrollRail(q, at[i] + 0.4, at[i + 1] - 0.4, 6.76, 7.74, d - 0.18);
    for (const s of [0, 1]) q.on(s ? [b - 0.15, d - 0.3] : [a + 0.15, 0], s ? [b - 0.15, 0] : [a + 0.15, d - 0.3], (r, w) => scrollRail(r, 0, w, 6.76, 7.74, 0));
  });
  const mid = 22.94;
  const long = [-20.05, -16.35, -12.65, -8.95, -3.95, 0, 3.95, 8.95, 12.65, 16.35, 20.05].map((x) => mid + x);
  p.on(N, W, (q, l) => {
    front(q, l, long, { left: true, right: true, flowers: true, bowed: (i) => i > 3 && i < 7, gate: [mid - 1.68, mid + 1.68], low: long.filter((_, i) => i !== 5) });
    for (const s of [-1, 1]) q.box(K.wall, mid + s * 6.7 - 0.28, mid + s * 6.7 + 0.28, H.led, 21.86, 0, 0.09);
    porch(q, mid);
  });
  const back = Array.from({ length: 8 }, (_, i) => 15.79 + (i - 3.5) * 3.72);
  p.on(W, E, (q, l) => front(q, l, back, { left: true, right: true }));
  mouldings(p, [S, N, W, E]);
  const ring: Pt2[] = [S, N, W, E];
  const last = mansard(p, ring, [[0.05, H.top + 0.07, K.stone], [0.35, 24.4, LEAD], [2.6, 29.05, SLATE], [2.8, 29.18, LEAD], [6.4, 30.35, 'seam#7d878a']], [3], '#cfc7b2', H.top - 0.4);
  const h: Pt2[] = [[508.47, 172.24], [518.57, 179.15], [513.86, 186.07], [503.76, 179.17]];
  const hole = area(h) > 0 ? h : [...h].reverse();
  p.volume(last, 30.0, 30.4, 'seam#8b9496', null, [hole]);
  yard(p, K, hole, 5.0, 30.4, [[8.0, 10.6], [14.6, 16.8], [19.6, 21.4], [24.6, 26.4]], { step: 3.2 });
  const [c0, c1] = [hole[0], hole[1]];
  const cl = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]);
  p.on(c0, c1, (q) => { const g = new Part(); glassRoof(g, [0.15, -4.18], [cl - 0.15, -4.18], 4.1, 5.0, 1.3); q.add(g, 0, 0, 0); });
  dormers(p, S, N, ringXs); dormers(p, N, W, long.filter((_, i) => i < 4 || i > 6)); dormers(p, W, E, back);
  // tower roof over the gate with an iron crest, before it the stone aedicule with the arms
  p.on(N, W, (q) => {
    const sq = (r: number, y: number): Array<[number, number, number]> => [[mid - r, y, -7 + r], [mid + r, y, -7 + r], [mid + r, y, -7 - r], [mid - r, y, -7 - r]];
    const lv = [sq(5.2, 27.2), sq(4.1, 32.2), sq(3.9, 32.35), sq(0.05, 32.95)];
    lv.slice(1).forEach((u, i) => { for (let j = 0; j < 4; j++) { const [e, f, g, k] = [lv[i][j], lv[i][(j + 1) % 4], u[(j + 1) % 4], u[j]]; const m = i === 1 ? LEAD : i ? 'seam#7d878a' : SLATE; q.up(m, e, f, g); q.up(m, e, g, k); } });
    for (let j = 0; j < 4; j++) ironCrest(q, IRON, IRON, lv[2][j], lv[2][(j + 1) % 4], 0.8);
    for (const s of [-1, 1]) { q.limb(IRON, [mid + s * 3.9, 32.3, -3.1], [mid + s * 3.9, 34.2, -3.1], 0.04, 0.015, 5); q.lathe(LEAD, [[0.1, 27.4], [0.3, 27.55], [0.38, 27.9], [0.2, 28.2], [0.28, 28.35], [0.05, 28.7], [0, 28.8]], mid + s * 3.4, -2.0, 10); }
    aedicule(q, mid);
  });
  p.plant(498.2, 168.2, 30.4, 1.6, 4.4, -0.6, 1, 3, 1.1); p.plant(524.5, 185.8, 30.4, 1.6, 6.2, -0.6, 1, 4, 1.1);
  for (const [x, z] of [[500.6, 159.6], [495.2, 171.6], [532.2, 178.4], [522.0, 192.0], [512.6, 190.4]]) { p.box('#cfc6b0', x - 0.45, x + 0.45, 30, 31.7, z - 0.4, z + 0.4, true); p.box('#aaa08b', x - 0.52, x + 0.52, 31.7, 31.84, z - 0.47, z + 0.47, true); }
}
/** stone front on the eaves: shield between two standing supporters under a bowed gable */
function aedicule(q: Part, m: number): void {
  const [y, z] = [H.top, 0.15];
  q.box(T, m - 2.45, m + 2.45, y, y + 0.75, -2.4, z + 0.35, true);
  q.box(T, m - 1.95, m + 1.95, y + 0.75, y + 4.4, -2.4, z, true);
  for (const s of [-1, 1] as const) {
    q.box(T, m + s * 1.62 - 0.32, m + s * 1.62 + 0.32, y + 0.75, y + 4.1, z, z + 0.2);
    q.box(T, m + s * 1.62 - 0.4, m + s * 1.62 + 0.4, y + 4.1, y + 4.4, z, z + 0.3);
    const v = new Part(); curl(v, T, 0, 0, 0, 0.55, s, 0.3, 1.5, 12); q.add(v, m + s * 2.35, y + 1.35, z - 0.2);
    curl(q, T, m + s * 2.12, y + 2.5, z - 0.2, 0.32, s === 1 ? -1 : 1, 0.28, 1.4, 10);
    // supporter leaning on the shield
    for (const [a, b, r0, r1] of [[[1.02, 0.8, 0.2], [0.92, 1.75, 0.24], 0.17, 0.2], [[0.92, 1.75, 0.24], [0.98, 2.45, 0.24], 0.2, 0.23], [[0.98, 2.4, 0.3], [0.5, 2.65, 0.4], 0.1, 0.07], [[1.05, 2.4, 0.2], [1.2, 1.7, 0.3], 0.1, 0.07], [[0.96, 2.6, 0.26], [0.95, 2.78, 0.3], 0.08, 0.07]] as Array<[[number, number, number], [number, number, number], number, number]>) q.limb(T, [m + s * a[0], y + a[1], z + a[2]], [m + s * b[0], y + b[1], z + b[2]], r0, r1, 8);
    q.ball(T, [m + s * 0.94, y + 2.95, z + 0.32], [0.14, 0.18, 0.15], 9);
  }
  const f = new Part();
  boss(f, T, 0, 0, 0, 0.55, 0.78, 0.28, 16);
  trace(f, T, Array.from({ length: 14 }, (_, i): Pt2 => { const a = (i / 14) * Math.PI * 2; return [Math.cos(a) * 0.6, -Math.sin(a) * 0.84]; }), [[-0.04, 0.05], [0, 0.18], [0.09, 0.08], [0.1, 0]], 0, true);
  f.box(T, -0.36, 0.36, 0.92, 1.06, 0, 0.26); for (const i of [-1, 0, 1]) f.ball(T, [i * 0.24, 1.2, 0.12], 0.12, 7);
  q.add(f, m, y + 1.95, z + 0.05);
  const c = new Part(); hood(c, T, 1.95, y + 4.4, 2, 0.55, 0.95); q.add(c, m, 0, z);
}

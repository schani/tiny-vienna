import type { Pt2 } from '../../../types';
import { area, Part, type V3 } from '../../heroes/iconicKit';
import { balcony, casing, corbel, door, glassRoof, hood, type House, mansard, parapet, ribs, sill, storeys, yard } from './dress';
import { ashlar, blocks, boss, bow, bracket, curl, leaf, ledge, quoins, rosette, rustic, stamp, teeth, trace } from '../palais-schwarzenbergplatz/parts';

/** Palais Leitenberger, Parkring 16: front to the Ring after Commons "Parkring 16" squared up to the survey; the side street's axes are counted on the same picture */
const K: House = { wall: '#eed3a8', trim: '#f1dbb6', line: '#c3a679', sash: '#6b4a39', glass: '#46545f', rough: '#e2c698', stone: '#dfcaa6' };
const DARK = 'scale#6a625c';
const HOOD = '#777a74';
const H = { cap: 2.52, c1: 6.55, c1t: 7.32, str: 18.32, str1: 18.72, fr: 22.1, fr1: 23.08, cor: 24.32, top: 25.3 };
const at = (a: Pt2, b: Pt2, s: number, z = 0): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + u[0] * s - u[1] * z, a[1] + u[1] * s + u[0] * z]; };
const A: Pt2 = [470.42, 196.75];
const B: Pt2 = [509.12, 223.4];
const C: Pt2 = [524.79, 200.44];
const D: Pt2 = [486.45, 174.15];
const SIDE: Pt2[] = [A, [475.97, 200.59], [475.73, 200.98], [485.19, 207.43], [485.55, 206.97], [494.09, 212.89], [493.71, 213.32], [503.25, 219.97], [503.59, 219.57], B];

/** a stretch of front with its axes; `free` marks bays whose lower part is drawn elsewhere */
function front(q: Part, l: number, xs: number[], o: { left?: boolean; right?: boolean; free?: [number, number]; low?: number[] } = {}): void {
  const T = K.trim;
  const low = o.low ?? xs;
  storeys(q, K, l, xs, [
    { y0: 0, y1: H.cap, lo: 0.92, hi: 2.02, w: 1.1, xs: low, gaps: o.free && [[o.free[0] + 1.2, o.free[1] - 1.2]], bars: true, wall: K.stone, dress: (r, x) => stamp(r, 'lfoot', x, 0.92, 0, (s) => { for (const e of [-1, 1]) for (const [a, w] of [[0.62, 0.3], [1.0, 0.36]]) { s.box(K.stone, e * (a + w / 2) - w / 2, e * (a + w / 2) + w / 2, -0.02, 1.12, 0, 0.08); } }) },
    { y0: H.cap, y1: H.c1 + 0.3, lo: 3.12, hi: 5.76, w: 1.42, xs: low, gaps: o.free && [[o.free[0] + 1.2, o.free[1] - 1.2]], dress: (r, x) => stamp(r, 'lground', x, 3.12, 0, (s) => {
      casing(s, T, 1.42, 2.64, { b: 0.2 });
      sill(s, T, 1.0, 0, 0.2, 0);
      ledge(s, T, -1.0, 1.0, 0, [[0, 2.86], [0.08, 2.9], [0.12, 2.98], [0.26, 3.02], [0.28, 3.12], [0, 3.18]]);
      s.prism(T, [[-0.13, 2.62], [0.13, 2.62], [0.18, 3.0], [-0.18, 3.0]], 0, 0.22);
    }) },
    { y0: H.c1 + 0.3, y1: 12.6, lo: 8.05, hi: 11.0, w: 1.5, dress: (r, x) => {
      stamp(r, 'lpiano', x, 8.05, 0, (s) => {
        casing(s, T, 1.5, 2.95, { b: 0.22, d: 0.11 });
        for (const e of [-1, 1]) { s.box(T, e * 1.12 - 0.12, e * 1.12 + 0.12, 0, 3.05, 0, 0.06); bracket(s, T, e * 1.12, 3.78, 0.78, 0.2, 0.3, 0.3); }
        s.box(T, -1.24, 1.24, 3.24, 3.78, 0, 0.04);
        leaf(s, T, [0, 3.3], [0, 3.72], 0.34, 0.04, 0.09); for (const e of [-1, 1] as const) curl(s, T, e * 0.34, 3.48, 0.04, 0.14, e, 0.06, 1.3, 8);
        hood(s, T, 1.26, 3.76, 1, 0.42, 0.62);
        parapet(s, T, -1.22, 1.22, -0.73, 0, 0.1, [-1.04, 1.04], 'bal', { blind: true });
      });
    } },
    { y0: 12.6, y1: H.str + 0.2, lo: 13.5, hi: 16.12, w: 1.36, dress: (r, x) => stamp(r, 'lsecond', x, 13.5, 0, (s) => {
      casing(s, T, 1.36, 2.62, { b: 0.22, d: 0.1, ears: 0.07 });
      sill(s, T, 1.12, 0, 0.26);
      for (const e of [-1, 1]) bracket(s, T, e * 1.03, 3.3, 0.66, 0.18, 0.28, 0.2);
      s.box(T, -1.1, 1.1, 2.86, 3.3, 0, 0.04); s.box(T, -0.6, 0.6, 2.96, 3.2, 0.04, 0.07);
      hood(s, T, 1.16, 3.28, 2, 0.4, 0.5);
    }) },
    { y0: H.str + 0.2, y1: H.cor + 0.2, lo: 18.78, hi: 20.74, w: 1.06, dress: (r, x) => stamp(r, 'ltop', x, 18.78, 0, (s) => {
      casing(s, T, 1.06, 1.96, { b: 0.24, d: 0.1, ears: 0.1 });
      for (const e of [-1, 1] as const) { trace(s, T, [[e * 0.9, 2.18], [e * 0.86, 2.4], [e * 0.34, 2.4]].map(([a, b]): Pt2 => [a, b]), e > 0 ? [[0.05, 0], [0.04, 0.13], [-0.04, 0.13], [-0.05, 0]] : [[-0.05, 0], [-0.04, 0.13], [0.04, 0.13], [0.05, 0]].reverse() as Pt2[]); curl(s, T, e * 0.24, 2.34, 0.08, 0.13, e === 1 ? -1 : 1, 0.09, 1.3, 8); s.box(T, e * 0.68 - 0.1, e * 0.68 + 0.1, -0.05, 0.06, 0, 0.14); }
      s.prism(T, [[-0.09, 1.98], [0.09, 1.98], [0.15, 2.5], [-0.15, 2.5]], 0, 0.2);
    }) },
  ]);
  const holes = (w: number, lo: number, hi: number, f = xs) => f.map((x) => ({ x, w, lo, hi }));
  const free = o.free ? [{ x: (o.free[0] + o.free[1]) / 2, w: o.free[1] - o.free[0], lo: 0, hi: H.c1 }] : [];
  // foot with its sloping cap, rusticated ground floor, dressed walls above
  const runs: Array<[number, number]> = o.free ? [[0, o.free[0]], [o.free[1], l]] : [[0, l]];
  for (const [a, b] of runs) q.run([[a, 0], [b, 0]], [[0.2, 0], [0.2, 0.62], [0.12, 0.7], [0, 0.72]], K.stone);
  for (const [a, b] of runs) q.run([[a, 0], [b, 0]], [[0, 2.1], [0.08, 2.14], [0.2, 2.24], [0.22, 2.34], [0, H.cap + 0.02]], T);
  rustic(q, K.wall, 0, l, H.cap + 0.05, 6.4, 0, [...holes(1.86, 3.0, 6.32, low), ...free], { h: 0.43, len: 1.2, d: 0.06 });
  ashlar(q, K.line, 0, l, 8.1, 13.2, 0, holes(2.8, 7.4, 12.6), 0.62, 1.5);
  ashlar(q, K.line, 0, l, 13.2, H.str, 0, holes(2.6, 13, 17.4), 0.62, 1.5);
  ashlar(q, K.line, 0, l, H.str1, 21.4, 0, holes(1.9, 18.7, 21.3), 0.62, 1.5);
  for (const [x, s] of [[0, 1], [l, -1]] as Array<[number, 1 | -1]>) if (s > 0 ? o.left : o.right) for (const [a, b] of [[7.5, H.str - 0.05], [H.str1, 21.45]]) quoins(q, K.rough, x, s, a, b, 0.02, 0.95, 0.72, 0.42);
  // fluted frieze, a rosette over every axis
  ribs(q, T, 0.05, l - 0.05, H.fr, H.fr1, 0.06, 0.22, xs);
  for (const x of xs) stamp(q, 'lros', x, (H.fr + H.fr1) / 2, 0.06, (s) => { rosette(s, T, 0, 0.1, 0.02, 0.2, 0.08); leaf(s, T, [0, -0.1], [0, -0.44], 0.26, 0, 0.06); });
}
/** mouldings along the street line, left to right */
function mouldings(p: Part, path: Pt2[]): void {
  const T = K.trim;
  p.run(path, [[0, H.c1], [0.06, H.c1 + 0.03], [0.06, H.c1 + 0.2], [0.18, H.c1 + 0.24], [0.4, H.c1 + 0.34], [0.42, H.c1 + 0.52], [0.5, H.c1 + 0.62], [0.52, H.c1t], [0, H.c1t + 0.06]], T);
  teeth(p, T, path, H.c1 + 0.05, H.c1 + 0.19, 0.06, 0.16, 0.2);
  p.run(path, [[0, H.str], [0.05, H.str + 0.03], [0.05, H.str + 0.16], [0.16, H.str + 0.2], [0.2, H.str + 0.32], [0, H.str1]], T);
  p.run(path, [[0, 21.45], [0.05, 21.48], [0.05, 21.7], [0.09, 21.72], [0.09, 21.92], [0.16, 21.97], [0.16, 22.06], [0.06, 22.1], [0.06, H.fr1], [0.14, H.fr1 + 0.04], [0.14, 23.3], [0.24, 23.34], [0.24, 23.52], [0.34, 23.6], [0.34, H.cor], [0.98, H.cor + 0.02], [0.98, H.cor + 0.34], [1.04, H.cor + 0.38], [1.16, H.top - 0.08], [1.16, H.top], [0.1, H.top + 0.06], [-0.4, H.top + 0.1]], T);
  teeth(p, T, path, 23.32, 23.5, 0.14, 0.27, 0.2);
  blocks(p, T, path, 23.86, H.cor, 0.34, 0.92, 0.8, 0.28);
}
/** portal bay: rusticated piers, arch, two great scrolls under the balcony, glass canopy */
function portal(q: Part, m: number): void {
  const T = K.trim;
  const [a, b, z] = [m - 2.55, m + 2.55, 0.5];
  const f = new Part();
  f.wall(K.wall, 0, b - a, 0, H.c1 + 0.2, [{ x: 2.55, w: 2.3, lo: 0.2, hi: 5.5, arch: true }], 0, 0.75);
  door(f, '#6a4027', 2.55, 2.3, 0.2, 5.5, -0.7, { arch: true, rows: 4 });
  f.flat(K.stone, 1.3, 3.8, 0, 0.2, 0.01);
  trace(f, T, [[1.4, 0.2], [1.4, 4.35], ...bow(2.3, 4.35, 1.149, 14).map(([x, y]): Pt2 => [x + 2.55, y]), [3.7, 4.35], [3.7, 0.2]], [[0, -0.5], [0, 0.07], [0.12, 0.09], [0.15, 0.15], [0.26, 0.15], [0.28, 0]]);
  rustic(f, K.wall, 0, b - a, 0.72, 6.4, 0, [{ x: 2.55, w: 2.86, lo: 0, hi: 4.35 }, { x: 2.55, w: 2.5, lo: 4.3, hi: 5.85 }], { h: 0.43, len: 1.2, d: 0.07 });
  bracket(f, T, 2.55, 6.5, 0.85, 0.42, 0.42); boss(f, T, 2.55, 5.95, 0.4, 0.14, 0.17, 0.12, 8);
  for (const e of [-1, 1] as const) { corbel(f, T, 2.55 + e * 1.72, 6.86, 1.75, 0.5, 0.85, true); leaf(f, T, [2.55 + e * 1.72, 5.4], [2.55 + e * 1.72, 4.9], 0.5, 0.14, 0.1); }
  q.add(f, a, 0, z);
  for (const [x, s] of [[a, -1], [b, 1]]) q.on(s < 0 ? [x, 0] : [x, z], s < 0 ? [x, z] : [x, 0], (r, l) => r.wall(K.wall, 0, l, 0, H.c1 + 0.2, [], 0));
  q.run([[a, 0], [a, z], [m - 1.45, z]], [[0.18, 0], [0.18, 0.62], [0.1, 0.7], [0, 0.72]], K.stone); q.run([[m + 1.45, z], [b, z], [b, 0]], [[0.18, 0], [0.18, 0.62], [0.1, 0.7], [0, 0.72]], K.stone);
  // canopy: steel ribs under glass, tie rods to the wall
  const S = '#6d7572';
  const [y, d] = [4.05, 3.1];
  for (const e of [-1, 1]) { q.limb(`metal${S}`, [m + e * 2.1, 0.1, d - 0.55], [m + e * 2.1, y - 0.05, d - 0.55], 0.055, 0.055, 8); q.limb(`metal${S}`, [m + e * 1.75, 0.1, d - 0.55], [m + e * 1.75, y - 0.05, d - 0.55], 0.055, 0.055, 8); }
  for (let i = 0; i <= 6; i++) {
    const x = m - 3.3 + i * 1.1;
    for (const [z0, z1, h0, h1] of [[0.55, 1.8, 0.24, 0.3], [1.8, d, 0.3, 0.05]]) { const g: V3[] = [[x, y - h0, z0], [x, y - h1, z1], [x, y, z1], [x, y, z0]]; q.quad(S, g[0], g[1], g[2], g[3]); q.quad(S, g[1], g[0], g[3], g[2]); }
    q.detail(0.06, () => q.limb(S, [x, y, d - 0.6], [x, 5.6, 0.55], 0.012, 0.012, 4));
  }
  for (const v of [0.55, 1.8, d]) q.box(S, m - 3.4, m + 3.4, y - 0.05, y + 0.05, v - 0.05, v + 0.05, true);
  const g: V3[] = [[m - 3.5, y + 0.1, d + 0.15], [m + 3.5, y + 0.1, d + 0.15], [m + 3.5, y + 0.16, 0.52], [m - 3.5, y + 0.16, 0.52]];
  q.quad('sky#93a7a8', g[0], g[1], g[2], g[3]); q.quad('sky#93a7a8', g[3], g[2], g[1], g[0], 0.7);
  q.box('#e9e6dd', m - 1.6, m + 1.6, y - 0.72, y - 0.3, d - 0.5, d - 0.42, true);
}

/** mansard with two rows of dormers over a front from a to b, xs the axes below */
function dormers(p: Part, a: Pt2, b: Pt2, xs: number[]): void {
  p.on(a, b, (q, l) => {
    for (const x of xs) stamp(q, 'ldormer', x, 25.55, -0.62, (r) => {
      r.wall('#e8e6df', -0.62, 0.62, 0, 1.2, [{ x: 0, w: 0.98, lo: 0.12, hi: 1.04 }], 0, 0.1);
      r.pane({ x: 0, w: 0.98, lo: 0.12, hi: 1.04 }, -0.08, '#eceae4', 2, 1, 0.07, K.glass);
      // cheeks and the bevelled hood of dark sheet
      const line: Pt2[] = [[-0.92, -0.05], [-0.92, 1.05], [-0.56, 1.42], [0.56, 1.42], [0.92, 1.05], [0.92, -0.05]];
      const inner: Pt2[] = [[-0.62, -0.05], [-0.62, 0.98], [-0.45, 1.16], [0.45, 1.16], [0.62, 0.98], [0.62, -0.05]];
      for (let i = 0; i + 1 < line.length; i++) {
        const [u, v, s, t] = [line[i], line[i + 1], inner[i + 1], inner[i]];
        r.quad(HOOD, [t[0], t[1], 0.2], [s[0], s[1], 0.2], [v[0], v[1], 0.24], [u[0], u[1], 0.24]);
        r.quad(HOOD, [s[0], s[1], 0.2], [t[0], t[1], 0.2], [t[0], t[1], -0.02], [s[0], s[1], -0.02], 0.7);
        r.quad(HOOD, [u[0], u[1], 0.24], [v[0], v[1], 0.24], [v[0], v[1], -1.5], [u[0], u[1], -1.5], 0.95);
      }
      r.box(HOOD, -0.95, 0.95, -0.1, 0, -0.4, 0.28);
    });
    const mids = xs.slice(1).map((x, i) => (x + xs[i]) / 2);
    for (const x of [...mids, xs[xs.length - 1] + (xs[1] - xs[0]) / 2].filter((v) => v < l - 2.9)) stamp(q, 'loculus', x, 28.75, -1.72, (r) => {
      r.arc(HOOD, 0, 0, 0.46, 0.74, -1.1, 0.12, 0, Math.PI * 2, 14);
      r.arc('#e8e6df', 0, 0, 0.36, 0.47, -0.1, 0.06, 0, Math.PI * 2, 14);
      r.pane({ x: 0, w: 0.8, lo: -0.4, hi: 0.4 }, 0, '#eceae4', 2, 2, 0.05, K.glass);
      r.box(HOOD, -0.86, 0.86, -0.72, -0.5, -0.8, 0.16, true);
    });
  });
}

export function leitenberger(p: Part): void {
  const L = Math.hypot(C[0] - B[0], C[1] - B[1]);
  const seven = Array.from({ length: 7 }, (_, i) => L / 2 + (i - 3) * 3.65);
  p.on(B, C, (q, l) => {
    const m = 14.1;
    front(q, l, seven, { left: true, right: true, free: [m - 2.55, m + 2.55], low: seven.filter((_, i) => i !== 3) });
    portal(q, m);
    balcony(q, K.trim, l / 2 - 6.0, l / 2 + 6.0, 1.45, 6.86, 7.28, 8.08, { at: [], posts: [-5.82, -3.0, -0.95, 0.95, 3.0, 5.82].map((x) => l / 2 + x), stone: K.stone });
    for (const e of [-1, 1]) corbel(q, K.trim, l / 2 + e * 5.35, 6.86, 0.95, 0.5, 1.15, true);
  });
  for (let i = 0; i + 1 < SIDE.length; i++) p.on(SIDE[i], SIDE[i + 1], (q, l) => {
    if (l < 1) { q.wall(K.wall, 0, l, 0, H.cor, [], 0); return; }
    const n = l > 8 ? 3 : 2;
    const xs = n === 3 ? [-1, 0, 1].map((k) => l / 2 + k * 3.35) : [-0.5, 0.5].map((k) => l / 2 + k * 3.1);
    front(q, l, xs, { left: i !== 4, right: i !== 4 });
  });
  p.on(D, A, (q, l) => front(q, l, seven.map((x) => (x * l) / L), { left: true, right: true }));
  mouldings(p, [D, ...SIDE, C]);
  // roof: steep slates up to the break, then sheet to the deck round the yard
  const ring: Pt2[] = [A, B, C, D];
  const party = [2];
  const last = mansard(p, ring, [[0.05, H.top + 0.08, K.stone], [2.75, 30.3, DARK], [2.95, 30.42, HOOD], [6.0, 32.0, 'seam#8f9693']], party, '#cbbfa8', H.top - 0.4);
  const hole: Pt2[] = [[496.58, 188.39], [507.87, 196.15], [502.88, 203.48], [491.57, 195.73]];
  const yardRing = area(hole) > 0 ? hole : [...hole].reverse();
  p.volume(last, 31.6, 32.0, 'seam#9aa09c', null, [yardRing]);
  yard(p, K, yardRing, 14.5, 32.0, [[16.0, 18.2], [19.6, 21.8], [23.0, 25.0], [26.2, 28.0]]);
  glassRoof(p, at(yardRing[0], yardRing[1], 0.2, -4.4), at(yardRing[0], yardRing[1], Math.hypot(yardRing[1][0] - yardRing[0][0], yardRing[1][1] - yardRing[0][1]) - 0.2, -4.4), 4.35, 14.6, 1.5);
  for (const [a, b, xs] of [[B, C, seven], [A, B, Array.from({ length: 12 }, (_, i) => 3.4 + i * 3.66)], [D, A, seven]] as Array<[Pt2, Pt2, number[]]>) dormers(p, a, b, xs);
  // lift tower, machines and stacks on the deck
  p.volume([[490.92, 195.27], [487.96, 199.61], [491.19, 201.83], [493.6, 197.2]], 31.8, 33.4, '#a7aca8', '#c9c6bc');
  p.plant(500.5, 206.2, 32.0, 6.5, 1.6, -0.6, 4, 1, 1.1); p.plant(509.6, 193.4, 32.0, 1.8, 7.5, -0.6, 1, 4, 1.2); p.plant(484.5, 192.6, 32.0, 1.8, 3.2, -0.6, 1, 2, 1.1);
  for (const [x, z] of [[492.6, 181.4], [498.6, 185.4], [513.6, 201.6], [505.8, 210.2], [480.6, 190.4]]) { p.box('#c8bda8', x - 0.4, x + 0.4, 31.6, 33.2, z - 0.4, z + 0.4, true); p.box('#a89d8a', x - 0.48, x + 0.48, 33.2, 33.34, z - 0.48, z + 0.48, true); }
}

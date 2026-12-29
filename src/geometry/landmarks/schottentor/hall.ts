import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { hash } from '../schottenstift/kit';
import { BEAM, CEILING, DECK, N, out, place, PLATFORM, sweep, TRACK } from './pit';
import { HALL } from './plan';
import { DOWN, holeOf, opening, type Stair } from './stairs';

/** The lower tram loop under the street deck: rails, platform, hung ceiling with strip lights, shops. */

/** unit vectors along the Ringstrasse and away from the pit across it */
export const U: Pt2 = [0.8262, -0.5634], V: Pt2 = [0.5634, 0.8262];
export const uv = ([x, z]: Pt2): Pt2 => [x * U[0] + z * U[1], x * V[0] + z * V[1]];
export const xz = (u: number, v: number): Pt2 => [u * U[0] + v * V[0], u * U[1] + v * V[1]];

export const inside = (r: Pt2[], x: number, z: number) => { let k = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) k = !k; return k; };
/** where a line of constant u (axis 0) or v (axis 1) runs inside the first ring and outside the others */
export function spans(rings: Pt2[][], axis: 0 | 1, c: number): Pt2[] {
  const hits = rings.map((r) => r.flatMap((a, i): number[] => { const b = r[(i + 1) % r.length]; return a[axis] > c !== b[axis] > c ? [a[1 - axis] + ((b[1 - axis] - a[1 - axis]) * (c - a[axis])) / (b[axis] - a[axis])] : []; }).sort((a, b) => a - b));
  let list: Pt2[] = [];
  for (let i = 0; i + 1 < hits[0].length; i += 2) list.push([hits[0][i], hits[0][i + 1]]);
  for (const h of hits.slice(1)) for (let i = 0; i + 1 < h.length; i += 2) list = list.flatMap(([a, b]): Pt2[] => (h[i + 1] <= a || h[i] >= b ? [[a, b]] : ([[a, h[i]], [h[i + 1], b]] as Pt2[]).filter(([c, d]) => d - c > 0.02)));
  return list;
}
/** ceiling of thin metal slats, seen from below */
export function slats(p: Part, rings: Pt2[][], axis: 0 | 1, y: number, step: number, wide: number, m: Mat[], back: Mat, light = 1) {
  const R = rings.map((r) => r.map(uv));
  const all = R[0].map((q) => q[axis]);
  const [lo, hi] = [Math.min(...all), Math.max(...all)];
  const down = (k: Mat, c0: number, c1: number, a: number, b: number, h: number) => {
    const v = (c: number, s: number): V3 => { const [x, z] = axis ? xz(s, c) : xz(c, s); return [x, h, z]; };
    const [A, B, C, D] = [v(c0, a), v(c1, a), v(c1, b), v(c0, b)];
    if (axis) p.quad(k, D, C, B, A, light); else p.quad(k, A, B, C, D, light);
  };
  p.detail(0.3, () => { let n = 0; for (let c = lo + step / 2; c < hi; c += step, n++) for (const [a, b] of spans(R, axis, c)) down(m[Math.floor(hash(n, 3) * m.length)], c - wide / 2, c + wide / 2, a, b, y); });
  for (let c = lo; c < hi; c += 0.5) for (const [a, b] of spans(R, axis, c + 0.25)) down(back, c, Math.min(hi, c + 0.5), a, b, y + 0.05);
}

const shops: Array<{ name?: string; board: Mat; ink: Mat; goods: Mat[] }> = [
  { name: 'KAFFEEKÜCHE', board: '#23211f', ink: 'glow#e8e4da', goods: ['#b98a4a', '#d8c79c', '#7a4b2c'] },
  { board: '#c8102e', ink: '', goods: [] },
  { name: 'TABAK', board: '#5a4a3a', ink: 'glow#d8e23c', goods: ['#c23b2e', '#e6d04a', '#3d6fa8', '#efece2'] },
  { name: 'BLUMEN', board: '#2f4a34', ink: 'glow#efece2', goods: ['#d65a7a', '#e8c23a', '#f0eee6', '#7c4aa0', '#4c7a3a'] },
  { board: '#e8b321', ink: '', goods: [] },
  { name: 'PRESSE', board: '#1d3f86', ink: 'glow#f2f2ee', goods: ['#d8d4c8', '#c23b2e', '#3a5c94', '#e3c84a'] },
  { name: 'BÄCKEREI', board: '#6d2b22', ink: 'glow#f3e6c0', goods: ['#c98a3e', '#d9a55a', '#a86a2c'] },
  { board: '#2a6db0', ink: '', goods: [] },
  { name: 'FRISEUR', board: '#2b2b2e', ink: 'glow#efece2', goods: ['#cfd3d2', '#e7b8c4', '#8f9a9c'] },
];
const STONE = ['#8d7c60', '#85745a', '#948366', '#7e6e55'];

/** wall of the hall: conglomerate slabs, and on the long sides shop windows and posters */
function side(p: Part, len: number, seed: number) {
  const [y0, y1] = [PLATFORM, CEILING + 0.06];
  const busy = len > 9;
  const n = busy ? Math.round(len / 5.6) : 1;
  for (let k = 0; k < n; k++) {
    const [a, b] = [(k * len) / n, ((k + 1) * len) / n];
    const s = busy ? shops[(k + seed) % shops.length] : undefined;
    const slabs = (c: number, d: number, e0: number, e1: number) => {
      const rows = Math.max(1, Math.round((e1 - e0) / 0.42));
      for (let r = 0; r < rows; r++) { const m = Math.max(1, Math.round((d - c) / 1.1)); for (let i = 0; i < m; i++) p.flat(STONE[Math.floor(hash(k * 9 + i, r + seed) * 4)], c + ((d - c) * i) / m + 0.004, c + ((d - c) * (i + 1)) / m - 0.004, e0 + ((e1 - e0) * r) / rows + 0.004, e0 + ((e1 - e0) * (r + 1)) / rows - 0.004, 0.004, 1.1); }
      p.flat('#5d5242', c, d, e0, e1, 0);
    };
    if (!s) { slabs(a, b, y0, y1); continue; }
    if (!s.name) {
      slabs(a, b, y0, y1);
      const c = (a + b) / 2;
      p.box('#4b4d4f', c - 1.75, c + 1.75, y0 + 0.62, y0 + 2.5, 0.01, 0.1);
      p.flat(s.board, c - 1.66, c + 1.66, y0 + 0.7, y0 + 2.42, 0.11, 1.25);
      p.flat('#f1eee4', c - 1.2, c + 0.2, y0 + 1.0, y0 + 1.12, 0.114, 1.2); p.arc('#f1eee4', c + 0.8, y0 + 1.65, 0, 0.5, 0.108, 0.114, 0, Math.PI * 2, 20);
      p.text('#f7f5ee', 'WIEN', c - 0.6, y0 + 1.7, 0.42, 0.113, 0);
      continue;
    }
    slabs(a, a + 0.35, y0, y1); slabs(b - 0.35, b, y0, y1);
    const [c, d, top] = [a + 0.35, b - 0.35, y0 + 2.45];
    // lit room behind the shop window with its shelves
    const z = -1.7;
    p.quad('warm#ffe2a6', [c, y0, z], [d, y0, z], [d, top, z], [c, top, z], 1.5);
    p.quad('#d8ccb2', [c, y0, z], [c, y0, 0], [d, y0, 0], [d, y0, z], 1.2);
    p.quad('lamp#fff3d8', [c, top, 0], [c, top, z], [d, top, z], [d, top, 0], 1.3);
    p.quad('#cdbf9f', [c, y0, 0], [c, y0, z], [c, top, z], [c, top, 0], 1.2); p.quad('#cdbf9f', [d, y0, z], [d, y0, 0], [d, top, 0], [d, top, z], 1.2);
    p.detail(0.2, () => { for (let r = 0; r < 4; r++) { const y = y0 + 0.5 + r * 0.45; p.box('#efe8d6', c + 0.3, d - 0.3, y, y + 0.03, z + 0.02, z + 0.36, false, 1.2); for (let x = c + 0.36; x < d - 0.4; ) { const [w, h] = [0.1 + 0.2 * hash(x, r), 0.12 + 0.24 * hash(r, x)]; p.box(s.goods[Math.floor(hash(x * 3, r) * s.goods.length)], x, x + w, y + 0.03, y + 0.03 + h, z + 0.08, z + 0.3, false, 1.25); x += w + 0.03; } } });
    p.box(s.board, c + 0.4, d - 1.7, y0, y0 + 0.98, -0.9, -0.35, true, 1.15); p.box('#d9d3c4', c + 0.36, d - 1.66, y0 + 0.98, y0 + 1.03, -0.94, -0.31, true, 1.2);
    // steel frame, door on the right
    const F = '#3b3a38';
    p.box(F, c, d, y0, y0 + 0.12, -0.05, 0.03); p.box(F, c, d, top - 0.06, top, -0.05, 0.03);
    for (const x of [c, c + (d - c) * 0.33, c + (d - c) * 0.66, d - 1.05, d - 0.06]) p.box(F, x, x + 0.06, y0 + 0.12, top - 0.06, -0.05, 0.03);
    p.box(F, d - 1.0, d - 0.06, y0 + 2.05, y0 + 2.11, -0.05, 0.03);
    // name above
    p.box(s.board, a, b, top, y1, -0.05, 0.08, false, 1.1);
    p.text(s.ink, s.name, (a + b) / 2, top + 0.2, 0.32, 0.085, 0.03);
  }
}

/** blue and white stop sign with the line's number, hung from the ceiling, and the board with the next trams */
function sign(line: string, to: string, board: boolean): Part {
  const q = new Part();
  const y = CEILING - 1.02;
  for (const x of [-0.24, 0.24]) q.limb('#3c3d3e', [x, y + 0.8, 0], [x, CEILING, 0], 0.012, 0.012, 5);
  q.box('#1c4f9c', -0.32, 0.32, y, y + 0.8, -0.04, 0.04, true, 1.2);
  for (const s of [1, -1]) {
    const f = new Part();
    f.flat('#f1f1ec', -0.29, 0.29, y + 0.62, y + 0.77, 0.043, 1.2);
    f.text('#1b1c1e', 'SCHOTTENTOR', 0, y + 0.66, 0.065, 0.045, 0, 5.6);
    f.arc('#f4f4f0', 0, y + 0.41, 0, 0.17, 0.04, 0.045, 0, Math.PI * 2, 18);
    f.arc('#1c4f9c', 0, y + 0.41, 0.11, 0.14, 0.04, 0.048, 0, Math.PI * 2, 18);
    f.text('#c8102e', 'H', 0, y + 0.35, 0.12, 0.048, 0);
    f.flat('#f1f1ec', -0.27, 0.27, y + 0.03, y + 0.19, 0.043, 1.2);
    f.text('#1b1c1e', line, 0, y + 0.06, 0.1, 0.046, 0);
    q.add(f, 0, 0, 0, s > 0 ? 0 : Math.PI);
  }
  if (!board) return q;
  for (const x of [0.75, 1.95]) q.limb('#3c3d3e', [x, y + 0.72, 0], [x, CEILING, 0], 0.012, 0.012, 5);
  q.box('#17191b', 0.6, 2.1, y + 0.3, y + 0.74, -0.08, 0.08, true);
  for (const s of [1, -1]) {
    const f = new Part();
    f.text('glow#d9e65a', `${line}  ${to}`, s * 1.35 - 0.12, y + 0.55, 0.1, 0.083, 0, 5.8); f.text('glow#d9e65a', '3', s * 1.35 + 0.66, y + 0.55, 0.1, 0.083, 0);
    f.text('glow#d9e65a', `${line}  ${to}`, s * 1.35 - 0.12, y + 0.37, 0.1, 0.083, 0, 5.8); f.text('glow#d9e65a', '9', s * 1.35 + 0.66, y + 0.37, 0.1, 0.083, 0);
    q.add(f, 0, 0, 0, s > 0 ? 0 : Math.PI);
  }
  return q;
}

/** one body of an articulated tram, x along the rails, windows to both sides */
function body(len: number, o: { nose?: boolean; tail?: boolean; doors: number[]; line: string }): Part {
  const q = new Part();
  const [w, red, cream, roof] = [1.1, '#c2181f', '#e8e3d2', '#c6c5bd'];
  const [x0, x1] = [-len / 2 + (o.tail ? 0.45 : 0.18), len / 2 - (o.nose ? 0.45 : 0.18)];
  for (const s of [1, -1]) {
    const f = new Part();
    f.flat('#26282a', -(len / 2 - 0.2), len / 2 - 0.2, 0.22, 0.5, w - 0.12);
    f.flat(red, x0, x1, 0.48, 1.42, w); f.flat(cream, x0, x1, 2.5, 2.86, w - 0.02); f.quad(cream, [x0, 1.42, w], [x1, 1.42, w], [x1, 1.5, w - 0.01], [x0, 1.5, w - 0.01]);
    f.quad('#26282a', [x0, 0.48, w - 0.14], [x1, 0.48, w - 0.14], [x1, 0.48, w], [x0, 0.48, w]);
    const doors = s > 0 ? o.doors : [];
    const n = Math.max(1, Math.round((x1 - x0) / 1.35));
    for (let i = 0; i < n; i++) {
      const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n];
      if (doors.includes(i)) {
        f.box('#b9b6aa', a + 0.04, b - 0.04, 0.5, 2.5, w - 0.02, w + 0.012);
        for (let k = 0; k < 4; k++) { const [c, d] = [a + 0.08 + ((b - a - 0.16) * k) / 4, a + 0.08 + ((b - a - 0.16) * (k + 1)) / 4]; f.flat('warm#5d6d72', c + 0.03, d - 0.03, 0.72, 2.4, w + 0.016); f.flat('#4a4a46', c - 0.008, c + 0.008, 0.52, 2.48, w + 0.017); }
      } else {
        f.flat(cream, a, b, 1.5, 2.5, w - 0.012);
        f.pane({ x: (a + b) / 2, w: b - a - 0.14, lo: 1.55, hi: 2.44 }, w - 0.008, '#55585a', 1, 0, 0.03, '#6b7b80');
        f.box('#8a8a84', a + 0.08, b - 0.08, 2.14, 2.17, w - 0.01, w + 0.005);
      }
    }
    // roof edge
    f.curve(() => { let prev: Pt2 = [w - 0.02, 2.86]; for (const t of [0.35, 0.7, 1.05, 1.4]) { const next: Pt2 = [w - 0.02 - 0.5 * (1 - Math.cos(t)) * 1.2, 2.86 + 0.3 * Math.sin(t)]; f.quad(roof, [x0, prev[1], prev[0]], [x1, prev[1], prev[0]], [x1, next[1], next[0]], [x0, next[1], next[0]]); prev = next; } f.quad(roof, [x0, prev[1], prev[0]], [x1, prev[1], prev[0]], [x1, 3.2, 0], [x0, 3.2, 0]); });
    q.add(f, 0, 0, 0, s > 0 ? 0 : Math.PI);
  }
  for (const [on, dir, x] of [[o.nose, 1, x1], [o.tail, -1, -x0]] as Array<[boolean | undefined, number, number]>) {
    const f = new Part();
    if (!on) { f.box('#2c2d2f', -w + 0.12, w - 0.12, 0.4, 3.0, x - 0.02, x + 0.2); f.box('#3a3b3d', -w + 0.07, w - 0.07, 0.45, 2.95, x + 0.04, x + 0.1); q.add(f, 0, 0, 0, (dir * Math.PI) / 2); continue; }
    // rounded front: bumper, lamps, big window, number box
    const bow = (t: number, k: number): Pt2 => [t * (w - 0.02 - 0.1 * k), x + 0.42 * (1 - Math.abs(t) ** 2.6) - 0.1 * k];
    const ring = (m: Mat, y0: number, y1: number, k0: number, k1: number, from = -1, to = 1, lift = 0) => f.curve(() => { const n = 12; for (let i = 0; i < n; i++) { const [a, b] = [from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n]; const [A, B, C, D] = [bow(a, k0), bow(b, k0), bow(b, k1), bow(a, k1)]; f.quad(m, [A[0], y0, A[1] + lift], [B[0], y0, B[1] + lift], [C[0], y1, C[1] + lift], [D[0], y1, D[1] + lift]); } });
    ring('#26282a', 0.25, 0.5, 0.6, 0); ring(red, 0.5, 1.42, 0, 0.1); ring(cream, 1.42, 2.86, 0.1, 1); ring(roof, 2.86, 3.14, 1, 5);
    ring('#2a2d2f', 0.55, 0.78, 0, 0.02, -0.9, 0.9, 0.02); ring('sky#2f3d44', 1.52, 2.44, 0.13, 0.75, -0.86, 0.86, 0.012);
    for (const s of [-1, 1]) f.ball('lamp#f7f4e4', [s * 0.62, 0.98, bow(0.6, 0.05)[1] + 0.01], [0.09, 0.09, 0.04], 10);
    f.box('#26282a', -0.62, 0.62, 2.5, 2.76, x + 0.16, x + 0.36); f.text('glow#f4efdc', o.line, 0, 2.55, 0.16, x + 0.365, 0);
    f.box('#1f2022', -0.2, 0.2, 3.1, 3.42, x - 0.1, x + 0.12, true); f.text('glow#f6f3e6', o.line, 0, 3.16, 0.2, x + 0.125, 0);
    f.arc('#e9e6da', 0, 1.02, 0.1, 0.13, x + 0.4, x + 0.43, 0, Math.PI * 2, 14);
    q.add(f, 0, 0, 0, (dir * Math.PI) / 2);
  }
  // bogies and things on the roof
  for (const c of [-len * 0.22, len * 0.22]) for (const d of [-0.8, 0.8]) { q.box('#1f2021', c + d - 0.36, c + d + 0.36, 0.06, 0.4, -0.85, 0.85, true); }
  q.box('#aeb0ac', -len * 0.25, len * 0.12, 3.16, 3.4, -0.55, 0.55, true);
  return q;
}
/** tram of several bodies standing on the curve; `i` is its head */
function tram(p: Part, i: number, line: string) {
  const set: Array<[number, Parameters<typeof body>[1], number]> = [[6.6, { nose: true, doors: [1, 3], line }, 0], [6.2, { doors: [1, 3], line }, 0], [6.6, { tail: true, doors: [1, 3], line }, 0], [6.8, { nose: true, doors: [1, 3], line }, 0.7], [6.6, { tail: true, doors: [1, 3], line }, 0]];
  const on = (s: number): Pt2 => out(s, 4.17);
  // walks back along the rails until the joint is `far` away in a straight line
  const back = (s: number, far: number) => { const a = on(s); let t = s; for (let b = a; Math.hypot(b[0] - a[0], b[1] - a[1]) < far; b = on(t)) t -= 0.02; return t; };
  let s = i;
  for (const [len, o, gap] of set) {
    s = back(s, gap);
    const e = back(s, len);
    const [a, b] = [on(e), on(s)];
    p.add(body(len, o), (a[0] + b[0]) / 2, TRACK + 0.02, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]));
    s = e;
  }
}

export function hall(p: Part, stairs: Stair[]) {
  // floor of the tram's zone, rails sunk in it, yellow line, platform
  sweep(p, [[6.0, TRACK], [0.4, TRACK]], (i) => ['#73726f', '#787773', '#6f6e6b', '#75736e'][Math.floor(hash(Math.floor(i / 4), 5) * 4)], undefined, 1.15);
  for (const d of [3.45, 4.885]) {
    sweep(p, [[d + 0.09, TRACK + 0.004], [d - 0.09, TRACK + 0.004]], '#3a3a39');
    sweep(p, [[d + 0.035, TRACK + 0.012], [d - 0.035, TRACK + 0.012]], 'metal#b9b7b2', undefined, 1.2);
  }
  for (let i = 0; i < N; i += 3) { const q = new Part(); q.quad('#4c4c4b', [-0.012, TRACK + 0.002, 5.9], [0.012, TRACK + 0.002, 5.9], [0.012, TRACK + 0.002, 0.5], [-0.012, TRACK + 0.002, 0.5]); place(p, i, 0, q); }
  sweep(p, [[6.0, PLATFORM], [6.0, TRACK]], '#7b766c');
  sweep(p, [[5.88, TRACK + 0.003], [5.74, TRACK + 0.003]], '#dcb82f', undefined, 1.2);
  const edge = Array.from({ length: N }, (_, i) => out(i, 6.0)).reverse();
  p.volume(HALL, PLATFORM - 0.1, PLATFORM, '#b5aa94', null, [edge]);
  for (let k = 0; k < 4; k++) sweep(p, [[6.95 + k * 0.1, PLATFORM + 0.006], [6.9 + k * 0.1, PLATFORM + 0.006]], '#cbb98c', undefined, 1.1);

  // hung ceiling: concrete band along its edge, slats, strip lights
  sweep(p, [[6.62, BEAM], [6.62, CEILING - 0.06], [6.95, CEILING - 0.06], [6.95, CEILING + 0.05]], (i, j) => (j ? '#7c766b' : ['#8b857a', '#918b7f'][i % 2]));
  const band = Array.from({ length: N }, (_, i) => out(i, 6.95));
  const holes = stairs.map(holeOf);
  slats(p, [HALL, band, ...holes], 0, CEILING, 0.17, 0.12, ['#a39d8f', '#9c9688', '#a9a395'], '#3d3a35', 1.15);
  const R = [HALL, band, ...holes].map((r) => r.map(uv));
  const us = R[0].map((q) => q[0]);
  for (let u = Math.min(...us) + 1.2; u < Math.max(...us); u += 2.4) for (const [a, b] of spans(R, 0, u)) {
    if (b - a < 1) continue;
    const n = Math.max(1, Math.round((b - a - 0.3) / 1.55));
    p.on(xz(u, b - 0.12), xz(u, a + 0.12), (q, len) => {
      q.box('#cfcabd', 0, len, CEILING - 0.05, CEILING + 0.03, -0.17, 0.17, true);
      for (let i = 0; i < n; i++) q.box('lamp#fffbea', (len * i) / n + 0.05, (len * (i + 1)) / n - 0.05, CEILING - 0.085, CEILING - 0.045, -0.07, 0.07, true, 1.35);
    });
  }
  // the deck itself, below the paving: keeps sun and sky out of the hall
  p.volume(HALL, DECK, -0.55, '#6f6a60', null, [Array.from({ length: N }, (_, i) => out(i, 0.1)).reverse(), ...stairs.map(opening)]);
  // walls
  HALL.forEach((a, i) => { const b = HALL[(i + 1) % HALL.length]; p.on(b, a, (q, len) => side(q, len, i)); });

  // round pillars along the platform's edge and deeper in
  const clear = (x: number, z: number, r: number) => [[r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => inside(HALL, x + a, z + b) && stairs.every((s) => !inside(DOWN(s, 0.5), x + a, z + b)));
  const pillar = (x: number, z: number) => { p.lathe('#6f685b', [[0.36, PLATFORM], [0.36, PLATFORM + 0.12], [0.33, PLATFORM + 0.13], [0.33, PLATFORM + 2.1]], x, z, 20); p.lathe('#8a8375', [[0.33, PLATFORM + 2.1], [0.33, CEILING]], x, z, 20); };
  for (const [d, step] of [[8.9, 6.2], [15.2, 6.2]]) for (let i = 0; i < N; i += step) { const [x, z] = out(i, d); if (clear(x, z, 0.8)) pillar(x, z); }
  // stops with their boards, a clock, waste bins, benches
  const lines: Array<[string, string]> = [['37', 'HOHE WARTE'], ['38', 'GRINZING'], ['40', 'GERSTHOF'], ['41', 'PÖTZLEINSDORF'], ['42', 'ANTONIGASSE']];
  for (let k = 0; k < 12; k++) {
    const i = (k + 0.4) * (N / 12);
    const [l, t] = lines[k % 5];
    place(p, i, 7.6, sign(l, t, k % 2 === 0));
    const [x, z] = out(i + 3, 8.05);
    if (!clear(x, z, 0.4)) continue;
    const q = new Part();
    if (k % 3) { q.lathe('#8d8f8e', [[0.24, 0.1], [0.24, 0.8], [0.2, 0.92], [0, 0.95]], 0, 0, 14); q.lathe('#e07a1f', [[0.245, 0.62], [0.245, 0.76]], 0, 0, 14); }
    else { for (const s of [-0.7, 0.7]) q.box('#4a4b4c', s - 0.03, s + 0.03, 0, 0.42, -0.2, 0.2, true); for (let m = 0; m < 4; m++) q.box('#9a6b3f', -0.95, 0.95, 0.42, 0.46, -0.22 + m * 0.115, -0.13 + m * 0.115, true); }
    place(p, i + 3, 8.05, q, PLATFORM);
  }
  tram(p, 118, '40');
  tram(p, 38, '42');
}

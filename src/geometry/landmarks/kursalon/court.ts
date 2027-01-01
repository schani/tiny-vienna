import type { Pt2 } from '../../../types';
import { Part, type V3 } from '../../heroes/iconicKit';
import { CREAM, DARK_TERRA, IRON, K, PALE, STONE, TERRA } from './parts';

const PAVE = '#b8b1a4';
const WALL = '#c9c1b0';
const RAIL = '#5d6468';
/** heights of the lower and the upper terrace, of the platforms at its ends */
const [LOW, UP, HIGH] = [1.34, K.floor, 2.25];
/** curved edge of the lower terrace, z over x, from the laser scan of 2015 */
const edge = (x: number): number => -25.6 - 3.2 * (x / 24.4) ** 2;

/** railing along a line of points at height y, posts every two metres */
function rail(p: Part, pts: V3[], h = 0.95): void {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const at = (t: number, y: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + y, a[2] + (b[2] - a[2]) * t];
    for (const [y, r] of [[h, 0.028], [h - 0.12, 0.014], [0.12, 0.014]]) p.limb(RAIL, at(0, y), at(1, y), r, r, 5);
    const n = Math.max(1, Math.round(l / 0.16));
    for (let k = 0; k < n; k++) p.limb(RAIL, at(k / n, 0.12), at(k / n, h - 0.12), 0.009, 0.009, 3);
    p.limb(RAIL, at(0, 0), at(0, h + 0.03), 0.03, 0.03, 6);
  }
  const e = pts[pts.length - 1];
  p.limb(RAIL, e, [e[0], e[1] + h + 0.03, e[2]], 0.03, 0.03, 6);
}

/** terraces on the garden side with their steps */
export function terrace(p: Part): void {
  const n = 24;
  const arc: Pt2[] = Array.from({ length: n + 1 }, (_, i): Pt2 => { const x = -25.5 + (51 * i) / n; return [x, edge(x)]; });
  // lower terrace: leaves out the stairs
  const w = 3.0;
  const left = [...arc.filter(([x]) => x < -w), [-w, edge(w)] as Pt2];
  const right = [[w, edge(w)] as Pt2, ...arc.filter(([x]) => x > w)];
  p.volume([[-26.6, -17.8], ...left, ...right, [26.4, -17.8]], -0.6, LOW, PAVE, WALL);
  // coping of the front wall
  for (const line of [left, right]) p.run([...line].reverse(), [[0.06, LOW - 0.2], [0.1, LOW - 0.18], [0.1, LOW + 0.05], [-0.3, LOW + 0.06]], STONE);
  // upper terrace along the whole house and round its ends
  p.volume([[-43.8, 11], [-43.8, -17.9], [41.8, -17.9], [41.8, 11], [34, 11], [34, -7], [-34, -7], [-34, 11]], -0.6, UP, PAVE, WALL);
  p.run([[26.4, -17.9], [-26.6, -17.9]], [[0.36, LOW], [0.36, LOW + 0.19], [0.0, LOW + 0.2]], STONE);
  // platforms at both ends
  for (const [a, b] of [[-40.2, -29.4], [29.4, 40.2]]) {
    p.volume([[a, -17.7], [b, -17.7], [b, -23.6], [a, -23.6]], -0.6, HIGH, PAVE, WALL);
    p.run([[b, -23.6], [a, -23.6]], [[0.06, HIGH - 0.2], [0.08, HIGH - 0.18], [0.08, HIGH + 0.02], [-0.3, HIGH + 0.03]], STONE);
    rail(p, [[a + 0.12, HIGH, -17.9], [a + 0.12, HIGH, -23.45], [(a + b) / 2, HIGH, -23.45], [b - 0.12, HIGH, -23.45], [b - 0.12, HIGH, -17.9]]);
  }
  // stairs spreading towards the garden between two cheeks
  const top = edge(w);
  for (let i = 0; i < 7; i++) {
    const [y, z0, z1] = [LOW - (i + 1) * 0.143 + 0.0, top - i * 0.34, top - (i + 1) * 0.34];
    const [a, b] = [2.75 + (i + 1) * 0.2, 2.75 + (i + 1) * 0.2];
    p.volume([[-a, z0 + 0.6], [b, z0 + 0.6], [b, z1], [-a, z1]], -0.4, y, STONE, '#aca699');
  }
  for (const s of [-1, 1]) {
    const o = (x: number, z: number): Pt2 => [s * x, z];
    const ring = [o(2.85, top + 0.3), o(3.25, top + 0.3), o(4.75, top - 2.5), o(4.35, top - 2.5)];
    // sloping cheek
    const y = (i: number): number => (i < 2 ? LOW + 0.16 : 0.5);
    const v = ring.map(([x, z], i): V3 => [x, y(i), z]);
    p.up(STONE, v[0], v[1], v[2]); p.up(STONE, v[0], v[2], v[3]);
    for (let i = 0; i < 4; i++) { const [a, b] = [i, (i + 1) % 4]; const q: V3[] = [[ring[a][0], -0.3, ring[a][1]], [ring[b][0], -0.3, ring[b][1]], v[b], v[a]]; if (s > 0) p.quad(WALL, q[1], q[0], q[3], q[2]); else p.quad(WALL, q[0], q[1], q[2], q[3]); }
    p.box(STONE, s * 4.75 - 0.42, s * 4.75 + 0.42, -0.3, 0.98, top - 3.3, top - 2.4, true);
    p.box(PALE, s * 4.75 - 0.46, s * 4.75 + 0.46, 0.98, 1.06, top - 3.34, top - 2.36, true);
    rail(p, [[s * 3.05, LOW + 0.12, top + 0.25], [s * 3.75, 1.02, top - 1.1], [s * 4.5, 0.55, top - 2.4]], 0.85);
    const line = (s < 0 ? left : right).filter(([x]) => Math.abs(x) >= w);
    rail(p, (s < 0 ? line : line).map(([x, z]): V3 => [x, LOW + 0.05, z + 0.18]));
    rail(p, [[s * 25.5, LOW, edge(25.5) + 0.2], [s * 26.3, LOW, -18.2]]);
    // outer edge of the upper terrace
    const e = s < 0 ? -43.65 : 41.65;
    rail(p, [[e, UP, 10.8], [e, UP, 1.5], [e, UP, -8], [e, UP, -17.7], [s * 40.4, UP, -17.7]]);
    rail(p, [[e, UP, 10.8], [s * 37.6, UP, 10.8]]);
  }
}

/** drive through the porch: two ramps each way between walls with pierced terracotta panels and lamps on their end piers */
export function ramps(p: Part): void {
  // In the building frame the two ends of the drive stand about
  // 1.6 m below the old flat ground. Measure the approaches on the
  // terrain, relative to context-2492, including the paving thickness.
  const f = K.floor;
  const foot = (side: number) => side < 0 ? -1.32 : -1.38;
  const side = (s: 1 | -1, z0: number, z1: number, x0: number, x1: number, bow: number): void => {
    // the wall's middle line: straight out of the porch, then bending to the street
    const len = Math.abs(x1 - x0);
    const n = 30;
    const at = (t: number): Pt2 => [x0 + (x1 - x0) * t, z0 + (z1 - z0) * (0.35 * t + 0.65 * t ** bow)];
    const y = (t: number): number => (t < 0.12 ? f : f - (f - foot(s)) * Math.min(1, ((t - 0.12) / 0.82) ** 1.15));
    const h = 0.98;
    const pt = (t: number, d: number, u: number): V3 => {
      const [p0, p1] = [at(Math.max(0, t - 0.01)), at(Math.min(1, t + 0.01))];
      const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const c = at(t);
      return [c[0] - ((p1[1] - p0[1]) / l) * d, y(t) + u, c[1] + ((p1[0] - p0[0]) / l) * d];
    };
    // bands of the wall's section, both faces: [offset, height] from the outside foot over the top to the other side
    const sect: Array<[number, number, string]> = [[0.3, -9, CREAM], [0.3, 0.12, CREAM], [0.22, 0.2, CREAM], [0.22, 0.3, CREAM], [0.14, 0.31, DARK_TERRA], [0.14, 0.72, CREAM], [0.24, 0.74, CREAM], [0.3, 0.8, PALE], [0.3, 0.9, PALE], [0.24, h, PALE]];
    const put = (m: string, q: V3[]): void => p.quad(m, q[0], q[1], q[2], q[3]);
    for (let i = 0; i < n; i++) {
      const [t, u] = [i / n, (i + 1) / n];
      const v = (k: number, d: number, e: number): V3 => { const c = pt(k, d, e); return e < -5 ? [c[0], foot(s) - 0.4, c[2]] : c; };
      for (let j = 0; j + 1 < sect.length; j++) {
        const [[d0, e0, m], [d1, e1]] = [sect[j], sect[j + 1]];
        put(m, [v(t, d0, e0), v(u, d0, e0), v(u, d1, e1), v(t, d1, e1)]);
        put(m, [v(u, -d0, e0), v(t, -d0, e0), v(t, -d1, e1), v(u, -d1, e1)]);
      }
      put(PALE, [v(t, 0.24, h), v(u, 0.24, h), v(u, -0.24, h), v(t, -0.24, h)]);
    }
    // terracotta frames with a round eye in each
    const k = Math.round(len / 0.44);
    for (let i = 0; i < k; i++) for (const e of [1, -1]) {
      const [t0, t1] = [i / k, (i + 1) / k];
      const q = (tx: number, v: number, o: number): V3 => pt(t0 + (t1 - t0) * tx, e * o, 0.31 + 0.41 * v);
      const seg = 8;
      const rim = (j: number): Pt2 => { const g = (j / seg) * Math.PI * 2 + Math.PI / 8; return [0.5 + Math.cos(g) * 0.33, 0.5 + Math.sin(g) * 0.38]; };
      const box = (j: number): Pt2 => { const g = (j / seg) * Math.PI * 2 + Math.PI / 8; const m = Math.max(Math.abs(Math.cos(g)), Math.abs(Math.sin(g))); return [0.5 + (Math.cos(g) / m) * 0.5, 0.5 + (Math.sin(g) / m) * 0.5]; };
      p.detail(0.12, () => { for (let j = 0; j < seg; j++) {
        const [c, d, g, b] = [rim(j), rim(j + 1), box(j + 1), box(j)];
        const o = [q(c[0], c[1], 0.21), q(b[0], b[1], 0.21), q(g[0], g[1], 0.21), q(d[0], d[1], 0.21)];
        const r = [q(d[0], d[1], 0.21), q(d[0], d[1], 0.145), q(c[0], c[1], 0.145), q(c[0], c[1], 0.21)];
        const flip = e < 0;
        for (const [f4, li] of [[o, 1], [r, 0.8]] as Array<[V3[], number]>) { const w4 = flip ? [...f4].reverse() : f4; p.quad(TERRA, w4[0], w4[1], w4[2], w4[3], li); }
      } });
    }
    // end pier with panels and a lamp of four lanterns
    const [X, Z] = at(1);
    const pier = new Part();
    pier.box(CREAM, X - 0.66, X + 0.66, -0.3, 0.62, Z - 0.66, Z + 0.66, true);
    pier.box(CREAM, X - 0.54, X + 0.54, 0.62, 1.62, Z - 0.54, Z + 0.54, true);
    for (const r of [0, 1, 2, 3]) { const o = new Part(); for (const [c, d, g, b] of [[-0.4, 0.4, 0.76, 0.8], [-0.4, 0.4, 1.46, 1.5], [-0.4, -0.36, 0.8, 1.46], [0.36, 0.4, 0.8, 1.46]]) o.box(PALE, c, d, g, b, 0.54, 0.56); pier.add(o, X, 0, Z, (r * Math.PI) / 2); }
    for (const [d, g, b] of [[0.58, 1.6, 1.66], [0.66, 1.66, 1.74], [0.76, 1.74, 1.84], [0.5, 1.84, 1.92]]) pier.box(PALE, X - d, X + d, g, b, Z - d, Z + d, true);
    lamp(pier, X, 1.92, Z);
    p.add(pier, 0, foot(s) - 0.2, 0);
  };
  side(-1, 24.75, 26.25, -6.25, -19.1, 2);
  side(-1, 29.5, 30.35, -6.25, -15.5, 2);
  side(1, 24.75, 26.0, 5.78, 17.9, 2);
  side(1, 29.5, 30.1, 5.78, 14.8, 2);
  // the drive between them
  for (const [x0, x1, xe] of [[-6.25, -19.4, -17.2], [5.78, 18.2, 16.2]]) {
    const n = 14;
    const y = (t: number): number => (t < 0.12 ? f : Math.max(foot(x0), f - (f - foot(x0)) * ((t - 0.12) / 0.82) ** 1.15));
    void xe;
    for (let i = 0; i < n; i++) {
      const [t, u] = [i / n, (i + 1) / n];
      const at = (k: number, near: boolean): V3 => { const w = Math.min(1, k); return [x0 + (near ? x1 - x0 : (x1 - x0) * 0.76) * w, y(k), near ? 24.8 + 1.2 * k * k : 29.5 + 0.7 * k * k]; };
      p.up('#a09b92', at(t, true), at(u, true), at(u, false));
      p.up('#a09b92', at(t, true), at(u, false), at(t, false));
    }
  }
}

/** iron post with three lanterns on scrolled arms and one in the middle */
function lamp(p: Part, x: number, y: number, z: number): void {
  const M = '#4c565c';
  p.lathe(M, [[0.24, 0], [0.24, 0.06], [0.12, 0.16], [0.1, 0.3], [0.12, 0.34], [0.075, 0.42], [0.07, 1.1], [0.095, 1.14], [0.095, 1.2], [0.055, 1.28], [0.045, 2.5], [0.075, 2.55], [0.075, 2.63], [0.04, 2.7], [0.035, 3.45]].map(([r, h]): Pt2 => [r, y + h]), x, z, 10);
  const light = (u: number, v: number, w: number): void => {
    p.lathe(M, [[0.015, v - 0.1], [0.05, v - 0.04], [0.085, v]].map(([r, h]): Pt2 => [r, h]), u, w, 6);
    p.lathe('glow#eae2c8', [[0.085, v], [0.17, v + 0.42]], u, w, 6);
    for (let i = 0; i < 6; i++) { const [c, s] = [Math.sin((i * Math.PI) / 3), Math.cos((i * Math.PI) / 3)]; p.limb(M, [u + c * 0.088, v, w + s * 0.088], [u + c * 0.175, v + 0.42, w + s * 0.175], 0.01, 0.01, 4); }
    p.lathe(M, [[0.2, v + 0.41], [0.2, v + 0.44], [0.08, v + 0.6], [0.09, v + 0.63], [0.03, v + 0.68], [0, v + 0.8]], u, w, 6);
  };
  light(x, y + 3.45, z);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.5;
    const q = new Part();
    q.limb(M, [0, 2.62, 0], [0.62, 2.72, 0], 0.02, 0.016, 5);
    q.arc(M, 0.3, 2.5, 0.12, 0.145, -0.012, 0.012, -Math.PI * 0.6, Math.PI, 10);
    q.arc(M, 0.52, 2.6, 0.07, 0.092, -0.012, 0.012, 0, Math.PI * 1.6, 8);
    p.add(q, x, y, z, a);
    light(x + Math.cos(a) * 0.62, y + 2.82, z - Math.sin(a) * 0.62);
  }
}

/** straight flight from the street up to the door in the last arch of the north-west wing */
export function flights(p: Part): void {
  for (const x of [-15.83]) {
    for (let i = 0; i < 9; i++) p.volume([[x - 1.25, 9.7], [x + 1.25, 9.7], [x + 1.25, 11.15 + i * 0.31], [x - 1.25, 11.15 + i * 0.31]], -0.3, K.floor - i * 0.172, STONE, '#aca699');
    for (const s of [-1, 1]) {
      const u = x + s * 1.32;
      p.limb(IRON, [u, K.floor + 0.95, 10.2], [u, K.floor + 0.95, 11.1], 0.025, 0.025, 6);
      p.limb(IRON, [u, K.floor + 0.95, 11.1], [u, 1.2, 13.7], 0.025, 0.025, 6);
      for (let i = 0; i <= 12; i++) { const z = 10.2 + i * 0.29; const y = z < 11.1 ? K.floor : K.floor - ((z - 11.1) / 2.6) * 1.52; p.limb(IRON, [u, Math.max(0.1, y - 0.2), z], [u, y + 0.93, z], 0.012, 0.012, 4); }
    }
  }
}

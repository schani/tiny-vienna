import { Part, type V3 } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { polar, rnd } from './plan';

/** In the curve of the colonnade: the open-air bar under its white roof, the round dance floor and the steel ring with lamps above it. */
const [WHITE, WOOD, DEEP] = ['#e6e5df', '#7a5238', -1.5];
const FLOOR = -0.45;

/** the bar: a thin white roof with a round skylight, slim posts, counters with wooden tops */
export function bar(p: Part) {
  const roof: Pt2[] = [[-2.89, 9.89], [-3.52, 13.0], [-1.7, 13.35], [0.93, 13.45], [3.3, 13.1], [5.5, 12.4], [4.4, 9.33]];
  const inset = (k: number): Pt2[] => roof.map(([x, z]) => [0.9 + (x - 0.9) * k, 11.4 + (z - 11.4) * k]);
  p.volume(roof, 2.44, 2.58, '#8e918a', WHITE);
  // white rim round the roof, seen from above as a light line
  for (let i = 0; i < roof.length; i++) {
    const [a, b, c, d] = [roof[i], roof[(i + 1) % 7], inset(0.965)[(i + 1) % 7], inset(0.965)[i]];
    p.up(WHITE, [a[0], 2.61, a[1]], [b[0], 2.61, b[1]], [c[0], 2.61, c[1]]);
    p.up(WHITE, [a[0], 2.61, a[1]], [c[0], 2.61, c[1]], [d[0], 2.61, d[1]]);
    for (const [u, v, y0] of [[a, b, 2.57], [d, c, 2.575]] as Array<[Pt2, Pt2, number]>) { const f: V3[] = [[u[0], y0, u[1]], [v[0], y0, v[1]], [v[0], 2.61, v[1]], [u[0], 2.61, u[1]]]; p.quad(WHITE, f[0], f[1], f[2], f[3]); p.quad(WHITE, f[1], f[0], f[3], f[2]); }
    // underside
    const m: V3 = [0.9, 2.44, 11.4];
    const [r, s]: V3[] = [[a[0], 2.44, a[1]], [b[0], 2.44, b[1]]];
    const up = (s[2] - r[2]) * (m[0] - r[0]) - (s[0] - r[0]) * (m[2] - r[2]) > 0;
    if (up) p.tri(WHITE, r, m, s, 0.85); else p.tri(WHITE, r, s, m, 0.85);
  }
  p.lathe(WHITE, [[1.1, 2.55], [1.1, 2.72], [1.0, 2.75]], 0.95, 11.65, 30);
  p.curve(() => p.lathe('#d3d9d6', Array.from({ length: 9 }, (_, i): Pt2 => [1.02 * Math.cos((i * Math.PI) / 16), 2.74 + 0.36 * Math.sin((i * Math.PI) / 16)]), 0.95, 11.65, 30));
  const posts: Pt2[] = [[-2.65, 10.1], [0.8, 9.85], [4.15, 9.58], [-3.2, 12.75], [5.1, 12.2]];
  for (const [x, z] of posts) p.box(WHITE, x - 0.045, x + 0.045, DEEP, 2.45, z - 0.045, z + 0.045, true);
  // counters along the front and both sides, a shelf for glasses above them
  const line: Array<[Pt2, Pt2]> = [[[4.0, 9.85], [-2.45, 10.35]], [[-2.45, 10.35], [-2.95, 12.6]], [[4.85, 12.0], [4.0, 9.85]]];
  for (const [a, b] of line) p.on(a, b, (q, l) => {
    q.box('#c3c5c2', 0, l, DEEP, 0.6, -0.55, 0, true);
    q.box(WOOD, -0.05, l + 0.05, 0.6, 0.65, -0.6, 0.14, true);
    q.box(WOOD, 0, l, 0.88, 0.91, -0.52, -0.3, true);
    q.detail(0.05, () => {
      const n = Math.round(l / 1.1);
      for (let i = 0; i <= n; i++) { const x = 0.04 + (i * (l - 0.08)) / n; q.box('metal#a9acaa', x - 0.012, x + 0.012, 0.65, 0.88, -0.43, -0.4, true); q.box('#8f9290', x - 0.006, x + 0.006, -0.4, 0.6, 0, 0.006); }
      q.limb('metal#b8bbb9', [0.05, -0.25, 0.16], [l - 0.05, -0.25, 0.16], 0.018, 0.018, 8);
      // glasses and bottles on the shelf
      for (let i = 0; i < l * 5; i++) { const r = rnd(i, l); if (r < 0.35) continue; const h = r > 0.8 ? 0.24 : 0.1; q.lathe(r > 0.8 ? ['#2f5138', '#6b4a25', '#d8d2b8'][i % 3] : '#cfdadb', [[0.028, 0.91], [0.03, 0.91 + h * 0.6], [r > 0.8 ? 0.012 : 0.034, 0.91 + h]], 0.1 + i * 0.2, -0.41 + 0.04 * rnd(i, 3), 8); }
    });
  });
  // work bench, coffee machine and coolers against the colonnade side
  p.on([-1.9, 12.3], [3.6, 12.3], (q, l) => {
    q.box('metal#b3b7b5', 0, l, DEEP, 0.45, -0.6, 0, true);
    q.box('metal#c4c8c6', -0.02, l + 0.02, 0.45, 0.49, -0.62, 0.02, true);
    q.detail(0.05, () => { for (let i = 1; i < 6; i++) q.box('#6f7472', (i * l) / 6 - 0.006, (i * l) / 6 + 0.006, -0.42, 0.42, 0, 0.004); });
    q.box('metal#8f9492', 1.2, 2.1, 0.49, 0.95, -0.52, -0.06, true);
    q.box('#22282b', 2.7, 3.3, 0.49, 1.3, -0.55, -0.05, true);
  });
}

/** the round floor laid in rings, a square of darker slabs in its middle */
export function danceFloor(p: Part) {
  const [cx, cz] = [0.1, 2.1];
  const at = (r: number, a: number, y: number): V3 => { const [x, z] = polar(r, a); return [cx + x, y, cz + z]; };
  const ring = (m: string, r0: number, r1: number, n: number, seed: number) => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i * 360) / n, ((i + 1) * 360) / n];
      const k = 0.94 + 0.1 * rnd(i, seed);
      const s = Math.max(1, Math.round((b - a) / 5));
      for (let j = 0; j < s; j++) { const [u, v] = [a + ((b - a) * j) / s, a + ((b - a) * (j + 1)) / s]; p.quad(m, at(r1, u, FLOOR), at(r1, v, FLOOR), at(r0, v, FLOOR), at(r0, u, FLOOR), k); }
    }
  };
  for (let i = 0; i < 4; i++) ring('#84857f', 3.0 + i * 0.6, 3.6 + i * 0.6, 22 + i * 4, i);
  ring('#b9b098', 0, 3.0, 26, 9);
  for (let i = 0; i < 72; i++) p.quad('#77786f', at(5.4, i * 5, DEEP), at(5.4, i * 5 + 5, DEEP), at(5.4, i * 5 + 5, FLOOR), at(5.4, i * 5, FLOOR));
  // slabs, their corners cut to fit the ring
  const w = 0.94;
  for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++) {
    const [x, z] = [(i + 0.5) * w * 0.86, (j + 0.5) * w * 0.86];
    if (Math.abs(x) + Math.abs(z) > 3.4) continue;
    p.box('#7d7e7a', cx + x - w * 0.425, cx + x + w * 0.425, FLOOR, FLOOR + 0.006, cz + z - w * 0.425, cz + z + w * 0.425, true, 0.93 + 0.12 * rnd(i, j));
  }
}

/** ring of light steel lattice, leaning inwards, on eight pairs of tubes; spotlights hang from it */
export function lightRing(p: Part) {
  const [cx, cz, r0, r1, y0, y1] = [0.1, 3.0, 5.45, 6.15, 3.55, 3.9];
  const STEEL = 'metal#9ba19f';
  const at = (r: number, a: number, y: number): V3 => { const [x, z] = polar(r, a); return [cx + x, y, cz + z]; };
  const n = 72;
  for (const [r, y, w] of [[r0, y0, 0.035], [r1, y1, 0.035], [r1, y1 + 0.16, 0.018]]) p.curve(() => { for (let i = 0; i < n; i++) p.limb(STEEL, at(r, i * 5, y), at(r, i * 5 + 5.1, y), w, w, 8); });
  for (let i = 0; i < n; i += 2) p.limb(STEEL, at(r1, i * 5, y1), at(r1, i * 5, y1 + 0.16), 0.01, 0.01, 5);
  // cross bars and a mesh of thin wires between them
  p.detail(0.05, () => {
    for (let i = 0; i < n; i++) { p.limb(STEEL, at(r0, i * 5, y0), at(r1, i * 5, y1), 0.013, 0.013, 5); p.limb(STEEL, at(r0, i * 5, y0), at(r1, i * 5 + 5, y1), 0.007, 0.007, 4); }
    for (let k = 1; k < 5; k++) for (let i = 0; i < n; i++) { const [r, y] = [r0 + ((r1 - r0) * k) / 5, y0 + ((y1 - y0) * k) / 5]; p.limb(STEEL, at(r, i * 5, y), at(r, i * 5 + 5, y), 0.007, 0.007, 4); }
  });
  for (let i = 0; i < 8; i++) {
    const a = 22.5 + i * 45;
    for (const s of [-1.6, 1.6]) {
      p.limb(STEEL, at(5.75, a + s, DEEP), at(5.75, a + s, 3.68), 0.045, 0.045, 14);
      p.lathe(STEEL, [[0.13, FLOOR - 0.14], [0.13, FLOOR - 0.02], [0.05, FLOOR]], ...((q) => [q[0], q[2]] as const)(at(5.75, a + s, 0)), 14);
    }
    p.limb(STEEL, at(5.75, a - 1.6, 3.45), at(5.75, a + 1.6, 3.45), 0.02, 0.02, 6);
    // two spotlights below the ring, turned to the floor
    for (const s of [-2.2, 2.2]) {
      const [u, v] = [at(5.62, a + s, 3.33), at(5.45, a + s, 3.2)];
      p.limb('#25282a', at(5.68, a + s, 3.45), u, 0.012, 0.012, 5);
      p.limb('#25282a', u, v, 0.055, 0.075, 12);
      const e = at(5.445, a + s, 3.196);
      p.ball('glow#ffe9c4', e, 0.05, 8);
    }
  }
}

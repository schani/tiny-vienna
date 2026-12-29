import type { Pt2 } from '../../../types';
import type { Mat, Part, V3, Win } from '../../heroes/iconicKit';
import { bevel, hash } from '../palais-ephrussi/kit';

/** Bossed stone of the palace: courses cut round arches, rings of wedges whose outer edge swings higher than the arch. */

export interface Ring { x: number; y: number; r: number }

/** rough face on a block: uneven facets over its front, `t` deep; left out from afar */
function chip(p: Part, m: Mat, a: number, b: number, c: number, e: number, z: number, t: number, cell: number): void {
  const n = Math.max(2, Math.round((b - a) / cell));
  const at = (i: number, j: number): V3 => {
    const rim = i === 0 || i === n || j === 0 || j === 2;
    const [u, v, w] = [hash(i * 3.3 + a, j + c * 2.7), hash(j * 5.1 + c, i + a * 1.9), hash(i * 7.7 + c, a * 3.1 + j)];
    return [a + ((b - a) * (i + (rim ? 0 : (u - 0.5) * 0.8))) / n, c + ((e - c) * (j + (rim ? 0 : (v - 0.5) * 0.7))) / 2, z + (rim ? 0.002 : t * (0.35 + 0.8 * w))];
  };
  p.detail(t * 1.4, () => {
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
      const l = 0.9 + 0.2 * hash(i + a * 5, j + c * 3);
      if ((i + j) % 2) { p.tri(m, at(i, j), at(i + 1, j), at(i + 1, j + 1), l); p.tri(m, at(i, j), at(i + 1, j + 1), at(i, j + 1), l); }
      else { p.tri(m, at(i, j), at(i + 1, j), at(i, j + 1), l); p.tri(m, at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), l); }
    }
  });
}

/** courses from x0 to x1; `d` how far the stones stand out, `t` depth of their rough face (0 dressed smooth) */
export function courses(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, h: number, d: number, t: number, wins: Win[], rings: Ring[] = [], len = 1.3, cell = 0.36): void {
  const rows = Math.max(1, Math.round((y1 - y0) / h));
  const step = (y1 - y0) / rows;
  const g = 0.016;
  type End = number | [Ring, 1 | -1];
  const at = (e: End, y: number): number => (typeof e === 'number' ? e : e[0].x + e[1] * Math.sqrt(Math.max(0, (e[0].r + 0.02) ** 2 - Math.max(0, y - e[0].y) ** 2)));
  for (let r = 0; r < rows; r++) {
    const [a, b] = [y0 + r * step + g, y0 + (r + 1) * step - g];
    let runs: Array<[End, End]> = [[x0, x1]];
    const cut = (l: End, u: End, y: number): void => { runs = runs.flatMap(([s, e]): Array<[End, End]> => (at(s, y) < at(u, y) && at(e, y) > at(l, y) ? [[s, l], [u, e]] : [[s, e]])); };
    for (const w of wins) if (b > w.lo + 0.03 && a < w.hi - 0.03) cut(w.x - w.w / 2, w.x + w.w / 2, (a + b) / 2);
    for (const q of rings) if (a > q.y - 0.2 && a < q.y + q.r - 0.04) cut([q, -1], [q, 1], a);
    for (const [s, e] of runs) {
      const [w0, w1] = [at(e, a) - at(s, a), at(e, b) - at(s, b)];
      if (Math.max(w0, w1) < 0.14) continue;
      const w = Math.min(w0, w1);
      const [l, u] = [Math.max(at(s, a), at(s, b)), Math.min(at(e, a), at(e, b))];
      const n = Math.max(1, Math.round(w / len)) + (r % 2 && w > len * 0.7 ? 1 : 0);
      const edge = (k: number): End => (k === 0 ? s : k === n ? e : l + ((u - l) * (r % 2 ? k - 0.5 : k)) / (r % 2 ? n - 1 : n));
      for (let k = 0; k < n; k++) {
        const [f, q] = [edge(k), edge(k + 1)];
        const pad = (v: End): number => (v === s || v === e ? 0 : g);
        const pts: Pt2[] = [];
        for (const v of typeof f === 'number' ? [1, 0] : [1, 0.5, 0]) { const y = a + (b - a) * v; pts.push([at(f, y) + pad(f), y]); }
        for (const v of typeof q === 'number' ? [0, 1] : [0, 0.5, 1]) { const y = a + (b - a) * v; pts.push([at(q, y) - pad(q), y]); }
        const lt = 0.93 + 0.14 * hash(r + y0 * 3 + k * 5, x0 + k);
        bevel(p, m, pts, 0, d, 0.035, lt);
        const [i0, i1] = [Math.max(pts[0][0], pts[typeof f === 'number' ? 1 : 2][0]) + 0.05, Math.min(pts[pts.length - 1][0], pts[pts.length - (typeof q === 'number' ? 2 : 3)][0]) - 0.05];
        if (t && i1 - i0 > 0.2) chip(p, m, i0, i1, a + 0.045, b - 0.045, d, t, cell);
      }
    }
  }
}

/** ring of wedge stones from the arch (radius r0 round y) to a wider curve (r1 round y + up), clipped at `half` where the next arch begins */
export function wedges(p: Part, m: Mat, x: number, y: number, r0: number, r1: number, up: number, n: number, d: number, t: number, half = 99): void {
  for (let i = 0; i < n; i++) {
    const [a, b] = [(Math.PI * i) / n + 0.012, (Math.PI * (i + 1)) / n - 0.012];
    const q = (k: number, r: number, u: number): Pt2 => [x + Math.max(-half + 0.015, Math.min(half - 0.015, Math.cos(k) * r)), y + u + Math.sin(k) * r];
    const mid = (a + b) / 2;
    const rise = (k: number): number => up * Math.min(1, Math.sin(k) * 2.2);
    const o: Pt2[] = [q(a, r0, 0), q(a, r1, rise(a)), q(mid, r1, rise(mid)), q(b, r1, rise(b)), q(b, r0, 0), q(mid, r0, 0)];
    bevel(p, m, o, 0, d, 0.03, 0.93 + 0.14 * hash(i * 3 + x, y));
    if (!t) continue;
    // broken face: a crooked ridge along the stone
    const f = (k: number, s: number): Pt2 => { const [u, v] = [q(k, r0, 0), q(k, r1, rise(k))]; return [u[0] + (v[0] - u[0]) * s, u[1] + (v[1] - u[1]) * s]; };
    const [e0, e1] = [a + (b - a) * 0.2, b - (b - a) * 0.2];
    p.detail(t * 1.4, () => {
      const k = 3;
      for (let j = 0; j < k; j++) {
        const [s0, s1] = [0.1 + (0.8 * j) / k, 0.1 + (0.8 * (j + 1)) / k];
        const c: V3 = [...f(mid + (hash(i, j + x) - 0.5) * (b - a) * 0.3, (s0 + s1) / 2), d + t * (0.5 + 0.7 * hash(j + y, i))];
        const ring: V3[] = [[...f(e0, s0), d + 0.002], [...f(e0, s1), d + 0.002], [...f(e1, s1), d + 0.002], [...f(e1, s0), d + 0.002]];
        ring.forEach((v, z) => p.tri(m, v, ring[(z + 1) % 4], c, 0.9 + 0.2 * hash(z + i, j)));
      }
    });
  }
}

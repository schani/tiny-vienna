import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { noise } from './plan';

/** leaves as single triangles thrown over an ellipsoid; the lower ones are darker */
export function leaves(p: Part, c: V3, r: V3, n: number, tones: Mat[], size = 0.22, seed = 0) {
  p.detail(0.16, () => {
    for (let i = 0; i < n; i++) {
      const h = (k: number) => noise(c[0] + i * 1.37 + seed, c[2] * 0.7 + k * 3.1 + i * 0.11);
      const [a, b] = [h(1) * Math.PI * 2, Math.asin(h(2) * 1.7 - 0.7)];
      const k = 0.86 + 0.22 * h(3);
      const o: V3 = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];
      const q: V3 = [c[0] + o[0] * r[0] * k, c[1] + o[1] * r[1] * k, c[2] + o[2] * r[2] * k];
      const s = size * (0.7 + 0.6 * h(4));
      // lying on the surface, tip down
      const u: V3 = [-Math.sin(a) * s, 0, Math.cos(a) * s];
      const v: V3 = [o[0] * s * 0.5 - Math.cos(a) * Math.sin(b) * s * 0.3, -s * Math.max(0.35, Math.cos(b)), o[2] * s * 0.5 - Math.sin(a) * Math.sin(b) * s * 0.3];
      p.tri(tones[Math.floor(h(5) * tones.length)], [q[0] + u[0] * 0.5, q[1], q[2] + u[2] * 0.5], [q[0] - u[0] * 0.5, q[1], q[2] - u[2] * 0.5], [q[0] + v[0], q[1] + v[1], q[2] + v[2]], 0.78 + 0.34 * (o[1] * 0.5 + 0.5));
    }
  });
}
export const LEAF: Mat[] = ['#7c8d58', '#8c9c64', '#6d7e4c', '#9ba974'];
export const CREEPER: Mat[] = ['#7f9055', '#919f5e', '#70814b', '#a2ab6c', '#a27355'];
/** lumpy body with few faces */
export function blob(p: Part, m: Mat, [x, y, z]: V3, [a, b, c]: V3) {
  const N = 7;
  const at = (i: number, j: number): V3 => {
    const [u, v] = [((i % N) * 2 * Math.PI) / N, (j / 4 - 0.5) * Math.PI];
    const k = j % 4 ? 0.84 + 0.32 * noise(x + (i % N) * 1.7, z + j * 2.3) : 0.95;
    return [x + Math.cos(u) * Math.cos(v) * a * k, y + Math.sin(v) * b * k, z - Math.sin(u) * Math.cos(v) * c * k];
  };
  p.curve(() => {
    for (let i = 0; i < N; i++) {
      p.tri(m, at(i, 0), at(i + 1, 1), at(i, 1), 0.72);
      for (const j of [1, 2]) p.quad(m, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), 0.7 + 0.14 * j);
      p.tri(m, at(i, 3), at(i + 1, 3), at(i, 4), 1.05);
    }
  });
}
/** clump with a dark body below its leaves */
export function bush(p: Part, x: number, y: number, z: number, r: number, h: number, n = 60, tones = LEAF, size = 0.2) {
  blob(p, '#66754a', [x, y + h * 0.48, z], [r * 0.8, h * 0.48, r * 0.8]);
  leaves(p, [x, y + h * 0.5, z], [r * 1.04, h * 0.58, r * 1.04], n, tones, size);
}
/** creeper that hangs over an edge from a to b, `drop` deep, on the side `out`: a ragged mat with small leaves on it */
export function creeper(p: Part, a: V3, b: V3, out: [number, number], drop: number, dense = 9, top = true) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const n = Math.max(2, Math.round(l / 0.42));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    // longest in the middle, single strands far below the rest
    const d = drop * (0.25 + 0.4 * Math.sin(Math.PI * t) + 0.45 * noise(a[0] + i, a[2]) ** 2);
    const [x, y, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    if (top) blob(p, '#687849', [x + out[0] * 0.08, y + 0.02, z + out[1] * 0.08], [0.24, 0.09, 0.24]);
    blob(p, '#687849', [x + out[0] * 0.13, y - d / 2, z + out[1] * 0.13], [0.13, d * 0.48, 0.13]);
    if (top) leaves(p, [x + out[0] * 0.08, y + 0.03, z + out[1] * 0.08], [0.42, 0.22, 0.42], dense * 3, CREEPER, 0.2, i);
    leaves(p, [x + out[0] * 0.15, y - d / 2, z + out[1] * 0.15], [0.3, d * 0.56, 0.3], Math.round(dense * (1.5 + 2.2 * d)), CREEPER, 0.2, i + 7);
  }
}

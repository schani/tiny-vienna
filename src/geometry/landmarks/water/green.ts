import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { noise } from './plan';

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

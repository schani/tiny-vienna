import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';

/** Numbers of the tram lines: the kit's letters for inscriptions have no 2, 3, 4, 7 and 8. Strokes on a field 5 wide and 7 high. */
const round = (cx: number, cy: number, rx: number, ry: number): Pt2[] => Array.from({ length: 13 }, (_, i): Pt2 => [cx + rx * Math.cos((i * Math.PI) / 6), cy + ry * Math.sin((i * Math.PI) / 6)]);
const DIGITS: Record<string, Pt2[][]> = {
  0: [round(2.5, 3.5, 1.9, 3)],
  1: [[[1.1, 5.2], [2.8, 6.4], [2.8, 0]]],
  2: [[[0.6, 5.2], [1.2, 6.2], [2.5, 6.5], [3.8, 6.1], [4.3, 5], [3.9, 3.8], [0.7, 0.5], [4.6, 0.5]]],
  3: [[[0.7, 6], [2.3, 6.5], [3.7, 6.1], [4.1, 5.1], [3.6, 4.1], [2, 3.7], [3.8, 3.3], [4.4, 2.1], [3.9, 0.9], [2.4, 0.5], [0.6, 1]]],
  4: [[[3.6, 0], [3.6, 6.4], [0.6, 1.9], [4.8, 1.9]]],
  5: [[[4.1, 6.5], [1.2, 6.5], [0.9, 3.7], [2.6, 4.1], [4.1, 3.4], [4.4, 2.2], [3.8, 0.9], [2.4, 0.5], [0.6, 1]]],
  6: [round(2.5, 2.1, 1.9, 1.6), [[0.7, 2.4], [1.4, 4.7], [3.4, 6.5]]],
  7: [[[0.5, 6.5], [4.4, 6.5], [2, 0]]],
  8: [round(2.5, 2.05, 1.9, 1.55), round(2.5, 5.05, 1.6, 1.45)],
  9: [round(2.5, 4.9, 1.9, 1.6), [[4.3, 4.6], [3.6, 2.3], [1.6, 0.5]]],
};
/** number painted at z, centred on x, y its foot, h its height; blanks may stand between several */
export function digits(p: Part, m: Mat, s: string, x: number, y: number, h: number, z: number) {
  const c = h / 7, u = c * 0.86;
  p.detail(c, () => [...s].forEach((ch, i) => {
    const x0 = x + (i - s.length / 2) * 6 * u + u / 2;
    for (const line of DIGITS[ch] ?? []) for (let k = 0; k + 1 < line.length; k++) {
      const [a, b] = [line[k], line[k + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // a little longer than the stroke, so that bends close
      const [dx, dy] = [((b[0] - a[0]) / l) * 0.5, ((b[1] - a[1]) / l) * 0.5];
      const e = k + 2 < line.length ? 0.6 : 0;
      const at = (q: Pt2, f: number, g: number): [number, number, number] => [x0 + (q[0] + dx * f - dy * g) * u, y + (q[1] + dy * f + dx * g) * c, z];
      p.quad(m, at(a, 0, -1), at(b, e, -1), at(b, e, 1), at(a, 0, 1), 1.1);
    }
  }));
}

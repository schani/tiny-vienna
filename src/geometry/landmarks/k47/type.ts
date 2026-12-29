import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';

/** Letters of the signs at k47: a plain grotesque drawn as strokes. Unit is the height of a capital; small letters are 0.72 high. */
const arc = (x: number, y: number, rx: number, ry: number, a: number, b: number): Pt2[] => { const n = Math.ceil(Math.abs(b - a) / 24); return Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry]; }); };
const X = 0.72;
const FONT: Record<string, { w: number; o: Pt2[][] }> = {
  P: { w: 0.62, o: [[[0.09, 0], [0.09, 1]], [[0.09, 0.93], ...arc(0.3, 0.69, 0.23, 0.24, 90, -90), [0.09, 0.45]]] },
  V: { w: 0.66, o: [[[0.05, 1], [0.33, 0.05], [0.61, 1]]] },
  o: { w: 0.6, o: [arc(0.3, X / 2, 0.21, X / 2 - 0.06, 0, 360)] },
  l: { w: 0.26, o: [[[0.13, 0], [0.13, 1]]] },
  i: { w: 0.26, o: [[[0.13, 0], [0.13, X]], [[0.13, 0.86], [0.13, 1]]] },
  f: { w: 0.36, o: [[[0.15, 0], [0.15, 0.8], ...arc(0.29, 0.8, 0.14, 0.14, 180, 90), [0.36, 0.94]], [[0.02, X - 0.07], [0.33, X - 0.07]]] },
  r: { w: 0.38, o: [[[0.1, 0], [0.1, X]], [[0.1, 0.4], ...arc(0.32, 0.4, 0.22, 0.25, 180, 90), [0.38, 0.65]]] },
  m: { w: 0.88, o: [[[0.1, 0], [0.1, X]], [[0.1, 0.46], ...arc(0.27, 0.46, 0.17, 0.2, 180, 0), [0.44, 0]], [[0.44, 0.46], ...arc(0.61, 0.46, 0.17, 0.2, 180, 0), [0.78, 0]]] },
  n: { w: 0.58, o: [[[0.1, 0], [0.1, X]], [[0.1, 0.44], ...arc(0.29, 0.44, 0.19, 0.22, 180, 0), [0.48, 0]]] },
  a: { w: 0.56, o: [[[0.08, 0.56], ...arc(0.26, 0.5, 0.19, 0.16, 150, 0), [0.45, 0]], [[0.45, 0.36], ...arc(0.24, 0.2, 0.17, 0.14, 80, 280), [0.45, 0.2]]] },
  e: { w: 0.58, o: [[[0.09, 0.37], [0.5, 0.37], ...arc(0.29, 0.36, 0.21, 0.3, 0, 320)]] },
};
/** strokes w wide along points; raised by d */
export function strokes(p: Part, m: Mat, lines: Pt2[][], w: number, z: number, d: number): void {
  for (const o of lines) {
    const side = (s: number): Pt2[] => o.map(([x, y], i) => {
      const e = (j: number): Pt2 => { const [a, b] = [o[Math.max(0, Math.min(o.length - 2, j))], o[Math.max(1, Math.min(o.length - 1, j + 1))]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
      const [u, v] = [e(i - 1), e(i)];
      const k = Math.max(0.35, 1 + u[0] * v[0] + u[1] * v[1]);
      return [x - (s * w * (u[1] + v[1])) / 2 / k, y + (s * w * (u[0] + v[0])) / 2 / k];
    });
    const [l, r] = [side(1), side(-1)];
    p.detail(w, () => {
      for (let i = 0; i + 1 < o.length; i++) {
        p.quad(m, [...r[i], z + d], [...r[i + 1], z + d], [...l[i + 1], z + d], [...l[i], z + d]);
        if (d < 0.01) continue;
        p.quad(m, [...r[i], z], [...r[i + 1], z], [...r[i + 1], z + d], [...r[i], z + d], 0.8);
        p.quad(m, [...l[i + 1], z], [...l[i], z], [...l[i], z + d], [...l[i + 1], z + d], 0.9);
      }
      const n = o.length - 1;
      if (d >= 0.01) for (const [a, b] of [[l[0], r[0]], [r[n], l[n]]]) p.quad(m, [...a, z], [...b, z], [...b, z + d], [...a, z + d], 0.8);
    });
  }
}
/** word of letters h high that begins at x */
export function word(p: Part, m: Mat, s: string, x: number, y: number, h: number, z: number, bold = 0.15): number {
  for (const c of s) { const g = FONT[c]; strokes(p, m, g.o.map((l) => l.map(([u, v]): Pt2 => [x + u * h, y + v * h])), bold * h, z, 0); x += (g.w + 0.05) * h; }
  return x;
}

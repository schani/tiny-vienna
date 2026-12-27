import type { Pt2 } from '../../types';
import type { Part, V3 } from './iconicKit';

const NUMERALS = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

/** round moulding; `clip` cuts it at a vertical line that far left or right of the centre, where the next arch begins */
export function hoop(p: Part, m: string, x: number, y: number, r0: number, r1: number, z0: number, z1: number, n: number, full = false, clip: Pt2 = [9, 9]) {
  const at = (r: number, i: number): Pt2 => {
    const [a0, a1] = full ? [0, Math.PI * 2] : [Math.acos(Math.min(1, clip[1] / r)), Math.PI - Math.acos(Math.min(1, clip[0] / r))];
    const a = a0 + ((a1 - a0) * i) / n;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  };
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [at(r0, i), at(r1, i), at(r1, i + 1), at(r0, i + 1)];
    p.quad(m, [...a, z1], [...b, z1], [...c, z1], [...d, z1]);
    if (z1 - z0 < 0.03) continue;
    p.quad(m, [...b, z1], [...b, z0], [...c, z0], [...c, z1]);
    if (r0 > 0.05) p.quad(m, [...d, z1], [...d, z0], [...a, z0], [...a, z1]);
  }
}

/** Roman hour ring of a dial with radius r, strokes flat at depth z */
export function romanRing(x: number, y: number, z: number, r: number, quad: (a: V3, b: V3, c: V3, d: V3) => void) {
  // strokes run from the foot, nearest the centre, to the head
  const stroke = (a: number, u: number, v: number, w: number) => {
    const p = (q: number, d: number): V3 => [x + (Math.sin(a) * d + Math.cos(a) * q) * r, y + (Math.cos(a) * d - Math.sin(a) * q) * r, z];
    quad(p(u - w, 0.6), p(u + w, 0.6), p(v + w, 0.89), p(v - w, 0.89));
  };
  const wide = { I: 0.075, V: 0.13, X: 0.13 } as Record<string, number>;
  NUMERALS.forEach((n, i) => {
    const a = (i / 12) * 2 * Math.PI;
    let u = -[...n].reduce((s, c) => s + wide[c], 0) / 2;
    for (const c of n) {
      const [m, h] = [u + wide[c] / 2, wide[c] * 0.36];
      if (c === 'I') stroke(a, m, m, 0.017);
      else if (c === 'V') stroke(a, m, m - h, 0.02), stroke(a, m, m + h, 0.011);
      else stroke(a, m + h, m - h, 0.02), stroke(a, m - h, m + h, 0.011);
      u += wide[c];
    }
  });
}

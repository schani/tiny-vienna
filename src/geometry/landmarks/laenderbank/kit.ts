import type { Pt2 } from '../../../types';
import type { Mat, Part, V3, Win } from '../../heroes/iconicKit';
import { spiral } from '../../heroes/palaceKit';
import { hash } from '../palais-ephrussi/kit';

/** Rough stone, forged scrolls and other small things shared by the houses round the Hohenstaufengasse. All on a front, +z towards the street. */

/** rock-faced block: a flat margin and a broken face standing up to `d` out of it */
export function rocky(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d = 0.13, cell = 0.1): void {
  const g = 0.012;
  const [a, b, c, e] = [x0 + g, x1 - g, y0 + g, y1 - g];
  if (b - a < 0.05) return;
  const [nx, ny] = [Math.max(2, Math.round((b - a) / cell)), Math.max(2, Math.round((e - c) / cell))];
  const at = (i: number, j: number): V3 => {
    const rim = i === 0 || j === 0 || i === nx || j === ny;
    const [u, v] = [rim ? 0 : hash(i * 1.3 + x0, j * 2.1 + y0) - 0.5, rim ? 0 : hash(j * 1.7 + y0, i + x0) - 0.5];
    return [a + ((b - a) * (i + u * 0.7)) / nx, c + ((e - c) * (j + v * 0.7)) / ny, rim ? d * 0.42 : d * (0.55 + 0.6 * hash(i * 3.1 + y1, j + x0 * 2))];
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const [q, r, s, t] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
    if ((i + j) % 2) { p.tri(m, q, r, s, 0.86 + 0.28 * hash(i, j + x0)); p.tri(m, q, s, t, 0.86 + 0.28 * hash(j, i + y0)); }
    else { p.tri(m, q, r, t, 0.86 + 0.28 * hash(i, j + y0)); p.tri(m, r, s, t, 0.86 + 0.28 * hash(j, i + x0)); }
  }
  const z = d * 0.42;
  p.quad(m, [a, c, 0], [b, c, 0], [b, c, z], [a, c, z], 0.6);
  p.quad(m, [a, e, z], [b, e, z], [b, e, 0], [a, e, 0], 1.05);
  p.quad(m, [a, c, 0], [a, c, z], [a, e, z], [a, e, 0], 0.85);
  p.quad(m, [b, c, z], [b, c, 0], [b, e, 0], [b, e, z], 0.85);
}

/** forged bar along points, drawn as detail */
export const forged = (p: Part, m: Mat, o: Pt2[], z: number, r = 0.012): void => p.detail(r * 2, () => p.curve(() => { for (let i = 0; i + 1 < o.length; i++) p.limb(m, [o[i][0], o[i][1], z], [o[i + 1][0], o[i + 1][1], z], r, r, 4); }));

/** pair of S scrolls mirrored about x, h high and w wide, standing on y */
export function lyre(p: Part, m: Mat, x: number, y: number, w: number, h: number, z: number, r = 0.012): void {
  for (const s of [-1, 1]) {
    const low = spiral(x + s * w * 0.24, y + h * 0.2, w * 0.2, s > 0 ? 0.5 : 0, s * 1.6, 16).map(([a, b]): Pt2 => [a, b]);
    const high = spiral(x + s * w * 0.26, y + h * 0.76, w * 0.22, s > 0 ? 0.5 : 0, -s * 1.7, 16).map(([a, b]): Pt2 => [a, b]);
    forged(p, m, low, z, r);
    forged(p, m, high, z, r);
    forged(p, m, [low[0], [x + s * w * 0.02, y + h * 0.42], [x + s * w * 0.1, y + h * 0.58], high[0]], z, r);
    forged(p, m, spiral(x + s * w * 0.4, y + h * 0.48, w * 0.1, s > 0 ? 0.5 : 0, s * 1.3, 10), z, r * 0.85);
    p.detail(0.03, () => { for (const [a, b] of [low[low.length - 1], high[high.length - 1]]) p.ball(m, [a, b, z], r * 1.9, 5); });
  }
}

/** wing of a forged gate: frame, fields of lyres, spears along the top */
export function ironWing(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, fields: number): void {
  const t = 0.028;
  for (const x of [x0 + t, x1 - t]) p.box(m, x - t, x + t, y0, y1, z - t, z + t, true);
  for (let i = 0; i <= fields; i++) { const y = y0 + t + ((y1 - y0 - 2 * t) * i) / fields; p.box(m, x0, x1, y - t, y + t, z - t, z + t, true); }
  const [a, b] = [x0 + 0.12, x1 - 0.12];
  for (const x of [a, b]) p.box(m, x - 0.01, x + 0.01, y0, y1, z - 0.01, z + 0.01, true);
  for (let i = 0; i < fields; i++) {
    const [c, d] = [y0 + ((y1 - y0) * i) / fields + 0.07, y0 + ((y1 - y0) * (i + 1)) / fields - 0.07];
    const n = Math.max(1, Math.round((d - c) / ((b - a) * 1.7)));
    for (let k = 0; k < n; k++) lyre(p, m, (a + b) / 2, c + ((d - c) * k) / n, b - a, (d - c) / n, z);
    // small rings in the narrow border
    p.detail(0.02, () => { const q = Math.round((d - c) / 0.13); for (let k = 0; k < q; k++) for (const x of [(x0 + 2 * t + a) / 2, (x1 - 2 * t + b) / 2]) p.arc(m, x, c + ((d - c) * (k + 0.5)) / q, 0.018, 0.032, z - 0.006, z + 0.006, 0, Math.PI * 2, 6); });
  }
}

/** cage of bars before a cellar window */
export function cage(p: Part, m: Mat, w: Win, z: number, out = 0.16): void {
  const [a, b] = [w.x - w.w / 2 + 0.03, w.x + w.w / 2 - 0.03];
  const n = Math.max(3, Math.round((b - a) / 0.17));
  const r = 0.011;
  p.detail(0.02, () => {
    for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; p.box(m, x - r, x + r, w.lo + 0.03, w.hi - 0.03, z + out - r, z + out + r, true); }
    for (let i = 0; i <= 4; i++) {
      const y = w.lo + 0.04 + ((w.hi - w.lo - 0.08) * i) / 4;
      p.box(m, a, b, y - r, y + r, z + out - r, z + out + r, true);
      if (i % 4 === 0) for (const x of [a, b]) p.box(m, x - r, x + r, y - r, y + r, z, z + out, true);
    }
    for (const x of [a + (b - a) / n / 2, b - (b - a) / n / 2]) for (let k = 0; k < 4; k++) forged(p, m, spiral(x, w.lo + 0.16 + ((w.hi - w.lo - 0.2) * k) / 4, 0.065, 0, k % 2 ? 1.4 : -1.4, 9), z + out, 0.008);
  });
}

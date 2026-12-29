import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { ENDS, high, low, NE, side, STAIR, SW } from './plan';

/** Everything the opening in the city's ground leaves out: carriageway and pavements over the bridge and on its approaches, the Tiefer Graben below. */

const ROAD: Mat = 'clean#67676a';
const PAVE: Mat = 'clean#908e88';
const KERB: Mat = 'clean#aeaba3';
const PAINT: Mat = '#e4e3dc';
const K = 0.12;

type Line = (z: number) => number;
/** strip between two lines along z, laid on `y`, about a metre to a square so that it can follow the ground */
function strip(p: Part, m: Mat, a: Line, b: Line, z0: number, z1: number, y: (x: number, z: number) => number, up = 0, n = 3) {
  const k = Math.max(1, Math.round((z1 - z0) / 1.1));
  const at = (i: number, j: number): V3 => { const z = z0 + ((z1 - z0) * j) / k; const x = a(z) + ((b(z) - a(z)) * i) / n; return [x, y(x, z) + up, z]; };
  p.curve(() => {
    for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) {
      p.up(m, at(i, j), at(i + 1, j), at(i + 1, j + 1));
      p.up(m, at(i, j), at(i + 1, j + 1), at(i, j + 1));
    }
  });
}
/** kerb stone along a line, `s` the side on which the carriageway lies */
function kerb(p: Part, a: Line, z0: number, z1: number, y: (x: number, z: number) => number, s: -1 | 1) {
  const k = Math.max(1, Math.round((z1 - z0) / 1.1));
  for (let j = 0; j < k; j++) {
    const [u, v] = [j, j + 1].map((i) => z0 + ((z1 - z0) * i) / k);
    const q = (z: number, d: number, h: number): V3 => { const x = a(z) + d; return [x, y(x, z) + h, z]; };
    const [f0, f1, t0, t1, b0, b1] = [q(u, 0, 0), q(v, 0, 0), q(u, 0, K + 0.004), q(v, 0, K + 0.004), q(u, -s * 0.16, K + 0.004), q(v, -s * 0.16, K + 0.004)];
    if (s > 0) p.quad(KERB, f1, f0, t0, t1, 0.85);
    else p.quad(KERB, f0, f1, t1, t0, 0.85);
    p.up(KERB, t0, t1, b1);
    p.up(KERB, t0, b1, b0);
  }
}
/** piecewise line through [z, x] */
const through = (pts: Pt2[]): Line => (z) => {
  let i = 0;
  while (i < pts.length - 2 && z > pts[i + 1][0]) i++;
  const [a, b] = [pts[i], pts[i + 1]];
  return a[1] + ((b[1] - a[1]) * (z - a[0])) / (b[0] - a[0]);
};
/** the same strips laid along x: the drawing is made with x and z exchanged */
const turn = (p: Part, draw: (q: Part) => void, Q: new () => Part) => {
  const q = new Q();
  draw(q);
  for (let i = 0; i < q.pos.length; i += 9) {
    const [a, b, c] = [0, 3, 6].map((k): V3 => [q.pos[i + k + 2], q.pos[i + k + 1], q.pos[i + k]]);
    p.tri(q.tint[i / 9], a, c, b, q.light[i / 9]);
    p.like(q, i / 9);
  }
};

export function ground(p: Part, Q: new () => Part) {
  // Tiefer Graben: kerbs run nearly straight below the bridge
  const [w, e] = [(z: number) => side(z, 1), (z: number) => side(z, 2)];
  const kw = through([[-24, -2.2], [-13.4, -3.1], [-8.4, -3.6], [7.9, -5.1], [10.2, -5.4], [24, -7.3]]);
  const ke = through([[-24, 7.1], [-13.8, 6.2], [-8.5, 5.8], [7.7, 4.2], [13.8, 3.5], [24, 2.15]]);
  const [z0, z1] = [ENDS.north, ENDS.south];
  strip(p, PAVE, w, kw, z0, z1, low, K);
  strip(p, ROAD, kw, ke, z0, z1, low, 0, 5);
  strip(p, PAVE, ke, e, z0, z1, low, K);
  kerb(p, kw, z0, z1, low, 1);
  kerb(p, ke, z0, z1, low, -1);
  // Wipplingerstrasse, drawn along x
  turn(p, (q) => {
    const y = (z: number, x: number) => high(x, z);
    const [x0, x1] = [ENDS.west, ENDS.east];
    const north = through([[-20, -8.35], [-6.5, -8.6], [-6.4, NE], [8.4, NE], [8.5, -8.95], [19.5, -9.05]]);
    const south = through([[-20, 8.4], [-10.7, 8.12], [-8.3, 9.4], [-8.05, SW], [6.95, SW], [7, 7.85], [19.5, 7.7]]);
    const kn = through([[-20, -5.55], [-8.75, -5.75], [-8.3, -4.35], [-7.2, -4.1], [7.6, -4.4], [8.9, -4.7], [9.3, -6.2], [19.5, -6.4]]);
    const ks = through([[-20, 4.5], [-10.4, 3.5], [-9.85, 1.5], [-8.5, 0.4], [7.6, 0.02], [9.1, 0.3], [9.5, 2.8], [19.5, 3.35]]);
    const rows = [x0, -10.7, -9.85, -8.75, -8.3, -8.05, -6.45, 7, 8.45, 9.3, STAIR.open, STAIR.head, x1];
    for (let i = 0; i + 1 < rows.length; i++) {
      const [a, b] = [rows[i], rows[i + 1]];
      strip(q, PAVE, north, kn, a, b, y, K);
      strip(q, ROAD, kn, ks, a, b, y, 0, 4);
      // the head of the stairs stays open
      if (a === STAIR.open) {
        strip(q, PAVE, ks, () => STAIR.z - STAIR.half, a, b, y, K);
        strip(q, PAVE, () => STAIR.z + STAIR.half, south, a, b, y, K, 1);
      } else strip(q, PAVE, ks, south, a, b, y, K);
      kerb(q, kn, a, b, y, 1);
      kerb(q, ks, a, b, y, -1);
    }
    strip(q, PAINT, () => -1.55, () => -1.45, 10, 13, y, 0.006, 1);
    strip(q, PAINT, () => -1.55, () => -1.45, 15, 18, y, 0.006, 1);
  }, Q);
}

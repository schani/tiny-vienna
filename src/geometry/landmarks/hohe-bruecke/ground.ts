import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { ENDS, high, KERB_N, KERB_S, type Line, low, LOW_EAST, LOW_WEST, NORTH, side, SOUTH, STAIR } from './plan';

/** Everything the opening in the city's ground leaves out: carriageway and pavements over the bridge and on its approaches, the Tiefer Graben below. */

const ROAD: Mat = 'clean#67676a';
const PAVE: Mat = 'clean#908e88';
const KERB: Mat = 'clean#aeaba3';
const PAINT: Mat = '#e4e3dc';
const K = 0.12;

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
  const [kw, ke] = [LOW_WEST, LOW_EAST];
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
    const [north, south, kn, ks] = [NORTH, SOUTH, KERB_N, KERB_S];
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

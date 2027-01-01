import type { Pt2 } from '../../../types';
import { Part, type V3 } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/palaceKit';
import { BRONZE, type Style } from './parts';

/** Steps to the doors, raised terrace, ramps falling to both sides behind curved balustrades, light wells, flagpoles and the marble lamp columns. */

const TERRACE = 1.2;
const STREET = 0.2;
const STEP = '#d9c49a';
const PAVING = '#a19c92';

/** line of the balustrade on the right: straight from the steps, then a quarter turn towards the square */
const bend = (t: number): Pt2 => { const a = (Math.PI / 2) * t; return [14 + 7.8 * Math.sin(a), 23.5 + 8 * (1 - Math.cos(a))]; };
const fall = (t: number) => TERRACE - (TERRACE - STREET - 0.05) * Math.min(1, t * 1.02);

/** flight with treads from v0 (top) to v1, ends closed */
function flight(p: Part, u: number, v0: number, v1: number, y0: number, y1: number, n: number) {
  for (let i = 0; i < n; i++) {
    const [a, y] = [v0 + ((v1 - v0) * i) / n, y1 - ((y1 - y0) * i) / n];
    const b = v0 + ((v1 - v0) * (i + 1)) / n;
    const m = ['#dcc79e', '#d5bf95', '#e0cda8'][i % 3];
    p.box(m, -u, u, y0 - 0.3, y, a - 0.3, b, true);
    // joints between the long stones
    p.detail(0.03, () => { for (let k = -4; k <= 4; k++) { const x = k * (u / 4.5) + (i % 2) * 0.8; if (Math.abs(x) < u) { p.flat('#a3916e', x - 0.008, x + 0.008, y - 0.17, y, b + 0.003); p.quad('#a3916e', [x - 0.008, y + 0.003, b], [x + 0.008, y + 0.003, b], [x + 0.008, y + 0.003, a], [x - 0.008, y + 0.003, a]); } } });
  }
}

/** marble column with four lamp arms; the bronze Victory on top is listed with the sculptures */
function lampColumn(p: Part, s: Style, x: number, z: number) {
  const q = new Part();
  const sq = (r: number): Pt2[] => [[-r, r], [r, r], [r, -r], [-r, -r]];
  q.run(sq(0.62), [[0.16, 0], [0.16, 0.5], [0.06, 0.6], [0, 0.66], [0, 1.6], [0.08, 1.68], [0.14, 1.78], [0.14, 1.88], [-0.2, 1.9]], s.stone, true);
  q.box(s.stone, -0.6, 0.6, 1.8, 1.9, -0.6, 0.6, true);
  q.lathe(s.stone, [[0.5, 1.9], [0.52, 2], [0.4, 2.12], [0.34, 2.18], [0.36, 2.9], [0.44, 3], [0.44, 3.1], [0.3, 3.2]], 0, 0, 18);
  q.lathe('marble#cfc3ae', [[0.27, 3.2], [0.28, 3.9], [0.235, 6.1]], 0, 0, 18);
  q.lathe(BRONZE, [[0.3, 4.1], [0.32, 4.16], [0.32, 4.3], [0.3, 4.36]], 0, 0, 16);
  q.lathe(s.stone, [[0.24, 6.1], [0.3, 6.15], [0.26, 6.22], [0.26, 6.5], [0.38, 6.72], [0.4, 6.8]], 0, 0, 16);
  for (let i = 0; i < 8; i++) leaf(q, s.carved, 0, 6.24, 0.24, 0.2, 0.44, 0.13, (i / 8) * 2 * Math.PI, 0, 0);
  q.box(s.stone, -0.36, 0.36, 6.8, 6.92, -0.36, 0.36, true);
  q.lathe(s.stone, [[0.3, 6.92], [0.42, 7.1], [0.42, 7.2], [0.28, 7.34], [0.3, 7.44], [0, 7.44]], 0, 0, 16);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const at = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];
    const line: Array<[number, number]> = [[0.26, 4.2], [0.5, 4.08], [0.78, 4.22], [0.9, 4.55]];
    q.curve(() => { for (let k = 0; k < 3; k++) q.limb(BRONZE, at(...line[k]), at(...line[k + 1]), 0.04, 0.035, 7); });
    q.ball(BRONZE, at(0.5, 4.08), 0.06, 7);
    const [x0, , z0] = at(0.9, 0);
    q.lathe(BRONZE, [[0.03, 4.5], [0.12, 4.58], [0.13, 4.66], [0.09, 4.68]], x0, z0, 12);
    q.ball('lamp#fff4dc', [x0, 4.87, z0], [0.2, 0.21, 0.2], 14);
    q.lathe(BRONZE, [[0.09, 5.06], [0.1, 5.1], [0.04, 5.16], [0.05, 5.22], [0, 5.3]], x0, z0, 10);
  }
  p.add(q, x, 0, z);
}

function flagpole(p: Part, x: number, z: number, y: number, field: string, mark: string) {
  p.lathe('#c8c5bd', [[0.26, y], [0.26, y + 0.12], [0.12, y + 0.16]], x, z, 14);
  p.lathe('#eceae4', [[0.085, y + 0.1], [0.08, y + 5], [0.05, y + 13.4]], x, z, 12);
  p.ball('#d8c48a', [x, y + 13.5, z], 0.1, 10);
  // cloth hanging from a short arm, in soft folds and seen from both sides
  const [w, h, n, k] = [1.5, 5.6, 10, 8];
  const at = (i: number, j: number): V3 => { const [u, v] = [i / n, j / k]; return [x + 0.12 + u * w * (1 - 0.18 * v), y + 12.9 - v * h, z + Math.sin(u * 9 + v * 2) * 0.12 * (0.25 + v) + v * 0.1]; };
  p.limb('#eceae4', [x, y + 12.95, z], [x + 1.65, y + 12.95, z], 0.025, 0.02, 6);
  for (const back of [false, true]) p.curve(() => {
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
      const [a, b, c, d] = [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)];
      const m = j === 1 || (j === 6 && i > 2 && i < 7) ? mark : field;
      if (back) p.quad(m, b, a, d, c); else p.quad(m, a, b, c, d);
    }
  });
}

export function forecourt(p: Part, s: Style) {
  flight(p, 8.72, 16.4, 18.2, TERRACE, 2.1, 5);
  // rounded ends of the lower steps at the pylons
  flight(p, 9.7, 24.1, 26.5, STREET - 0.05, TERRACE, 6);
  p.box(STEP, -8.72, 8.72, 0, 2.1, 14.2, 16.6, true);
  // terrace of large slabs
  p.volume([[-15, 13.4], [-15, 23.45], [-9.6, 23.45], [-9.6, 23.9], [9.6, 23.9], [9.6, 23.45], [15, 23.45], [15, 13.4]], 0, TERRACE, 'slab#b5ad9d', '#b0a796');
  for (const k of [-1, 1]) {
    // ramp: level lines run from the wall of the house to the balustrade
    const n = 14;
    const inner = (t: number): Pt2 => bend(t);
    const outer = (t: number): Pt2 => [14.6 + 12.6 * t, 13.4 + 4 * t * t];
    const v = (q: Pt2, y: number): V3 => [k * q[0], y, q[1]];
    for (let i = 0; i < n; i++) {
      const [t, w] = [i / n, (i + 1) / n];
      for (let j = 0; j < 4; j++) {
        const at = (a: number, f: number): V3 => { const [b, c] = [inner(a), outer(a)]; return v([b[0] + (c[0] - b[0]) * f, b[1] + (c[1] - b[1]) * f], fall(a)); };
        const [a, b, c, d] = [at(t, j / 4), at(w, j / 4), at(w, (j + 1) / 4), at(t, (j + 1) / 4)];
        p.up(PAVING, a, b, c);
        p.up(PAVING, a, c, d);
      }
    }
    // balustrade wall: straight piece, curve in short chords, posts between
    const line: Pt2[] = [[9.75, 23.5], ...Array.from({ length: 11 }, (_, i) => bend(i / 10))];
    line.slice(0, -1).forEach((a, i) => {
      const b = line[i + 1];
      const y = i ? fall((i - 1) / 10) : TERRACE;
      const y1 = i ? fall(i / 10) : TERRACE;
      const [f, g]: [Pt2, Pt2] = [[k * a[0], a[1]], [k * b[0], b[1]]];
      const [c, d, yc, yd] = k > 0 ? [f, g, y, y1] : [g, f, y1, y];
      p.on(c, d, (q, l) => {
        const m = new Part();
        m.box(s.stone, -0.02, l + 0.02, STREET - 0.4, y + 0.14, -0.24, 0.24, true);
        m.balustrade(s.stone, 0, l, y + 0.14, 0.95, 0, 0.32, 0.26);
        // slopes with the ramp
        for (let e = 0; e < m.pos.length; e += 3) if (m.pos[e + 1] > STREET) m.pos[e + 1] += yc + ((yd - yc) * m.pos[e]) / l - y;
        q.add(m, 0, 0, 0);
      });
    });
    const post = (u: number, w: number, y: number) => {
      p.box(s.stone, k * u - 0.42, k * u + 0.42, 0, y + 1.1, w - 0.4, w + 0.4, true);
      p.box(s.stone, k * u - 0.5, k * u + 0.5, y + 1.06, y + 1.22, w - 0.48, w + 0.48, true);
      p.box(s.stone, k * u - 0.5, k * u + 0.5, 0, y + 0.18, w - 0.48, w + 0.48, true);
    };
    post(9.9, 23.5, TERRACE);
    post(14, 23.5, TERRACE);
    lampColumn(p, s, k * 21.8, 31.95);
    // light well before the first two basement windows
    // The old dark inset was 1 cm below the surveyed paving. The cuts
    // in khm.json and nhm.json follow this frame through the ground.
    const wall = 13.35, floor = STREET - 0.96;
    const left = Math.min(k * 14.9, k * 21.6), right = Math.max(k * 14.9, k * 21.6);
    p.box('#6d675c', left - 0.04, right + 0.04, floor - 0.25, floor, 9.95, wall + 0.05, true);
    for (const x of [left, right]) p.box(s.rough, x - 0.1, x + 0.1, floor - 0.1, STREET + 0.17, 9.96, wall, true);
    for (const z of [10, wall]) p.box(s.rough, left, right, floor - 0.1, STREET + 0.13, z - 0.1, z + 0.1, true);
    p.on(k > 0 ? [15, wall] : [-21.4, wall], k > 0 ? [21.4, wall] : [-15, wall], (q, l) => {
      q.box(s.stone, 0, l, 0, 1.25, -0.22, 0.22, true);
      q.balustrade(s.stone, 0, l, 1.25, 0.95, 0, 0.33, 0.26);
    });
    post(21.7, wall, 1.05);
    p.box(s.stone, Math.min(k * 21.7, k * 24.4), Math.max(k * 21.7, k * 24.4), 0, 1.3, wall - 0.2, wall + 0.2, true);
    // the wall ends in a scroll lying on the ground
    p.lathe(s.stone, [[0.52, 0], [0.52, 1.2], [0.6, 1.24], [0.6, 1.36], [0, 1.4]], k * 24.6, wall - 0.3, 20);
    p.box(s.stone, k * 21.7 - 0.2, k * 21.7 + 0.2, 0, 2, 10.1, wall, true);
    flagpole(p, k * 13.6, 31.5, STREET, s.key === 'khm' ? '#b8a06a' : '#efece6', s.key === 'khm' ? '#f1ece0' : '#8f2a33');
  }
}

import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { crest } from '../../heroes/edgeKit';
import { husks, leaf } from '../../heroes/palaceKit';
import { leaf as blade, palmette, rosette } from '../../heroes/ringOrnament';
import { colonnette, ZINC, ZINC_DARK, type Style } from './parts';
import { lying, victory } from './carving';
import { light, key } from './front';
import { bow, curl, drape, head, laurel, plate, rail, spin, teeth } from './lean';

/**
 * Eight-sided drum, slate dome with doubled ribs, lantern, and the four open tabernacles at its corners.
 * After "KHM exterior 9901" and "9852", "Kuppel 2012", "NHM Mittelrisalit"; heights from the laser scan (statue top 65.3 m).
 */

const T = Math.tan(Math.PI / 8);
/** the front turned to each of n sides, z measured from the axis */
function around(p: Part, x: number, z: number, n: number, draw: (q: Part, i: number) => void, same = true) {
  let one: Part | undefined;
  for (let i = 0; i < n; i++) {
    if (!one || !same) draw((one = new Part()), i);
    p.add(one, x, 0, z, (i / n) * 2 * Math.PI);
  }
}
/** ring with n sides whose flats lie at distance r */
const poly = (r: number, n = 8): Pt2[] => Array.from({ length: n }, (_, i) => { const a = ((i - 0.5) / n) * 2 * Math.PI; return [Math.sin(a) * r / Math.cos(Math.PI / n), Math.cos(a) * r / Math.cos(Math.PI / n)]; });

function drum(p: Part, s: Style) {
  const W = 8.75;
  const half = W * T;
  p.run(poly(W), [[0.35, 32], [0.35, 32.55], [0.22, 32.7], [0.16, 32.75], [0.16, 34.75], [0.22, 34.8], [0.42, 34.95], [0.42, 35.08], [0.06, 35.16]], s.wall, true);
  around(p, 0, 0, 8, (q) => {
    const o: Win = { x: 0, w: 2.5, lo: 35.15, hi: 40.95, arch: true };
    const spring = o.hi - 1.25;
    q.wall(s.wall, -half, half, 35.1, 43.4, [o], W, 0.7);
    const g: Win = { ...o, lo: 36.1 };
    light(q, { ...s, wood: '#b9beb9' }, g, W - 0.6, 4, 0.09);
    q.box(s.stone, -1.25, 1.25, 35.15, 36.1, W - 0.6, W - 0.35);
    rail(q, s.stone, -1.24, 1.24, 35.16, 0.92, W - 0.06, 0.3, 0.22);
    for (const k of [-1, 1] as const) {
      const X = k * 1.56;
      q.box(s.stone, X - 0.28, X + 0.28, 35.15, 36.1, W, W + 0.42);
      colonnette(q, s, s.wall, X, W + 0.2, 36.1, 39.02, 0.16);
      q.run([[X - 0.25, W], [X - 0.25, W + 0.4], [X + 0.25, W + 0.4], [X + 0.25, W]], [[0, 39.02], [0, 39.2], [0.03, 39.22], [0.03, 39.42], [0.12, 39.6], [0.12, 39.68], [-0.2, 39.7]], s.stone);
      // beam carried on across the wall to the corner pilaster
      q.run(k > 0 ? [[X + 0.25, W], [half, W]] : [[-half, W], [X - 0.25, W]], [[0, 39.02], [0.05, 39.04], [0.05, 39.4], [0.14, 39.6], [0.14, 39.68], [0, 39.7]], s.stone);
      victory(q, s.carved, k * 1.98, 40.72, W, 1.3, k === 1 ? -1 : 1);
      // lion's head, monogram in a laurel ring and ribbons
      const c = k * 2.36;
      head(q, s.carved, c, 38.4, W + 0.02, 0.42, true);
      husks(q, s.carved, c, 38.18, W + 0.01, 0.42, 0.14);
      plate(q, s.ground, c, 37.35, 0.37, W + 0.03);
      laurel(q, s.carved, c, 37.35, W, 0.4, 0.075);
      q.text(s.carved, 'FJI', c, 37.2, 0.3, W + 0.03, 0.035, 5.6);
      for (const e of [-1, 1] as const) {
        curl(q, s.carved, c + e * 0.32, 38.5, W, 0.11, e, 0.05, 1.3);
        curl(q, s.carved, c + e * 0.24, 36.45, W, 0.13, e, 0.05, 1.3);
        curl(q, s.carved, c + e * 0.16, 36.72, W, 0.1, e === 1 ? -1 : 1, 0.05, 1.2);
      }
      husks(q, s.carved, c, 36.92, W + 0.01, 0.55, 0.16);
    }
    bow(q, s.stone, 0, spring, [[1.25, 0], [1.25, 0.12], [1.4, 0.12], [1.42, 0.2], [1.6, 0.2], [1.62, 0]], W, 14);
    key(q, s, 0, 40.8, 41.75, W + 0.05, 0.34, 0.4);
    // beams with a dentil row, garlands round an eagle above
    teeth(q, s.stone, -half - 0.1, half + 0.1, 43.36, 43.52, W + 0.1, W + 0.32, 0.27, 0.14);
    for (const [a, b] of [[-2.95, -1.45], [-1.45, 0], [0, 1.45], [1.45, 2.95]]) drape(q, s.carved, a + 0.12, b - 0.12, 45.72, W + 0.12, 0.44, 0.13, 10);
    for (const x of [-2.95, -1.45, 1.45, 2.95]) husks(q, s.carved, x, 45.8, W + 0.1, 0.8, 0.26);
    q.ball(s.carved, [0, 45.25, W + 0.14], [0.17, 0.3, 0.13], 8);
    q.ball(s.carved, [0.03, 45.62, W + 0.2], [0.09, 0.11, 0.11], 8);
    for (const k of [-1, 1]) for (let i = 0; i < 4; i++) blade(q, s.carved, [k * 0.12, 45.3 - i * 0.07], [k * (0.86 - i * 0.12), 45.72 - i * 0.17], 0.28, W + 0.11, 0.08, k * 0.12);
    q.box(s.stone, -3.05, 3.05, 45.86, 45.93, W, W + 0.16);
    q.box(s.stone, -3.05, 3.05, 44.52, 44.6, W, W + 0.16);
  });
  // corner pilasters bent round the eight edges
  const e = poly(W);
  e.forEach((c, i) => {
    const [a, b] = [e[(i + 7) % 8], e[(i + 1) % 8]];
    const to = (q: Pt2, d: number): Pt2 => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]); return [c[0] + ((q[0] - c[0]) * d) / l, c[1] + ((q[1] - c[1]) * d) / l]; };
    const strip: Pt2[] = [to(a, 0.52), c, to(b, 0.52)];
    p.run(strip, [[0, 32], [0.5, 32], [0.5, 32.6], [0.34, 32.75], [0.34, 34.75], [0.54, 34.95], [0.54, 35.1], [0.3, 35.2]], s.wall);
    p.run(strip, [[0.3, 35.15], [0.34, 35.3], [0.28, 35.42], [0.32, 35.52], [0.24, 35.62], [0.24, 41.2], [0.28, 41.24], [0.28, 41.32], [0.22, 41.36], [0.22, 42], [0.4, 42.12], [0.4, 42.28], [0.12, 42.28], [0.12, 42.9], [0.18, 42.95], [0.18, 43.4]], s.stone);
    const out = Math.atan2(c[0], c[1]);
    // capital of leaves and corner scrolls, laurel ring above it
    p.add((() => {
      const q = new Part();
      for (const [k, h, o] of [[-0.42, 0.42, 0.14], [0, 0.42, 0.14], [0.42, 0.42, 0.14], [-0.22, 0.66, 0.18], [0.22, 0.66, 0.18]]) leaf(q, s.carved, k, 41.38, 0.26 - Math.abs(k) * 0.42, 0.34, h, o, k * 0.8);
      for (const k of [-1, 1] as const) curl(q, s.carved, k * 0.46, 41.98, 0.08, 0.13, k, 0.1, 1.4);
      laurel(q, s.carved, 0, 42.62, 0.15, 0.21, 0.055);
      return q;
    })(), c[0], 0, c[1], out);
    p.run(strip, [[0.1, 44.3], [0.3, 44.3], [0.3, 44.6], [0.22, 44.68], [0.22, 46.02], [0.34, 46.12], [0.34, 46.26], [0, 46.3]], s.stone);
    // palmette on scrolls at the foot of every rib
    p.add((() => {
      const q = new Part();
      q.box(s.stone, -0.36, 0.36, 46.2, 46.38, -0.2, 0.2, true);
      for (const k of [-1, 1] as const) curl(q, s.carved, k * 0.17, 46.56, 0, 0.17, k, 0.16, 1.6);
      q.prism(s.carved, [[-0.3, 46.38], [0.3, 46.38], [0.1, 47], [-0.1, 47]], -0.1, 0.06);
      palmette(q, s.carved, 0, 46.86, 0.05, 0.5, 0.52, 0.09, 7);
      q.prism(s.carved, [[-0.14, 46.9], [0.14, 46.9], [0.2, 47.2], [0, 47.36], [-0.2, 47.2]], -0.06, 0.05);
      return q;
    })(), c[0] * 1.012, 0, c[1] * 1.012, out);
  });
  p.run(poly(W), [[0.12, 42.28], [0.12, 42.5], [0.16, 42.52], [0.16, 42.75], [0.22, 42.86], [0.1, 42.92], [0.1, 43.36], [0.16, 43.52], [0.62, 43.6], [0.62, 43.86], [0.74, 43.98], [0.82, 44.2]], s.stone, true);
  p.run(poly(W), [[0.84, 44.18], [0.84, 44.23], [0.1, 44.4]], ZINC_DARK, true);
  p.run(poly(W), [[0.1, 44.3], [0.1, 46.02], [0.26, 46.12], [0.26, 46.24]], s.wall, true);
}

/** half width of the flats and height up the dome: laser points and the frontal photographs */
const CURVE: Pt2[] = [[9, 46.2], [9, 46.62], [8.93, 47.4], [8.72, 48.4], [8.36, 49.45], [7.85, 50.45], [7.2, 51.4], [6.42, 52.3], [5.5, 53.15], [4.45, 53.95], [3.35, 54.65], [2.4, 55.15]];

/** ribbed dome with n sides over the curve; ribs of zinc rolled over a flat band */
function ribbed(p: Part, s: Style, x: number, z: number, n: number, curve: Pt2[], rib: number, gutter: number) {
  const t = Math.tan(Math.PI / n);
  around(p, x, z, n, (q) => {
    for (let i = 0; i + 1 < curve.length; i++) {
      const [[r0, y0], [r1, y1]] = [curve[i], curve[i + 1]];
      q.quad(i ? s.slate : ZINC, [-r0 * t, y0, r0], [r0 * t, y0, r0], [r1 * t, y1, r1], [-r1 * t, y1, r1]);
    }
    q.box(ZINC, -curve[0][0] * t, curve[0][0] * t, curve[0][1], curve[0][1] + gutter, curve[0][0] - 0.1, curve[0][0] + 0.09);
  });
  const k = 1 / Math.cos(Math.PI / n);
  const cut: Pt2[] = [[-1, 0], [-0.94, 0.16], [-0.5, 0.2], [-0.44, 0.34], [-0.3, 0.46], [0, 0.52], [0.3, 0.46], [0.44, 0.34], [0.5, 0.2], [0.94, 0.16], [1, 0]];
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * 2 * Math.PI;
    const [S, C] = [Math.sin(a), Math.cos(a)];
    const rows = curve.map(([r, y], j) => {
      const [u, v] = [curve[Math.max(0, j - 1)], curve[Math.min(curve.length - 1, j + 1)]];
      const l = Math.hypot(v[1] - u[1], (v[0] - u[0]) * k);
      const [no, ny] = [(v[1] - u[1]) / l, (-(v[0] - u[0]) * k) / l];
      const w = rib * (1 - 0.35 * (j / curve.length));
      // the flat band leans to both sides, so it starts a little under the slates
      return cut.map(([c, h]): V3 => { const d = r * k + (h * rib - Math.abs(c) * w * Math.sin(Math.PI / n) * 0.9) * no; return [x + S * d + C * c * w, y + h * rib * ny, z + C * d - S * c * w]; });
    });
    for (let j = 0; j + 1 < rows.length; j++) for (let c = 0; c + 1 < cut.length; c++) p.quad(ZINC, rows[j][c], rows[j][c + 1], rows[j + 1][c + 1], rows[j + 1][c], c === 0 || c === cut.length - 2 ? 0.92 : 1);
  }
}

/** window in the slates with side scrolls and a crest */
function lucarne(p: Part) {
  const z = 9.05;
  const o: Win = { x: 0, w: 0.86, lo: 49.75, hi: 51.1 };
  p.pane(o, z - 0.18, '#5d6a65', 1, 1, 0.07, '#26303a');
  for (const k of [-1, 1] as const) {
    p.box(ZINC, k * 0.56 - 0.13, k * 0.56 + 0.13, 49.6, 51.3, z - 2.4, z);
    const o: Pt2[] = [[0, 49.55], [0.42, 49.6], [0.46, 49.95], [0.24, 50.35], [0.16, 50.8], [0, 51.2]];
    p.prism(ZINC, (k > 0 ? o : [...o].reverse()).map(([u, v]): Pt2 => [k * (0.68 + u), v]), z - 1.6, z - 0.12);
    curl(p, ZINC, k * 0.92, 49.84, z - 0.12, 0.2, k, 0.09, 1.6);
    curl(p, ZINC, k * 0.8, 50.92, z - 0.12, 0.13, k === 1 ? -1 : 1, 0.09, 1.5);
  }
  p.box(ZINC, -0.44, 0.44, 51.1, 51.3, z - 2, z);
  p.run([[-0.95, z - 1.5], [-0.95, z], [0.95, z], [0.95, z - 1.5]], [[0, 49.3], [0.08, 49.34], [0.16, 49.48], [0.16, 49.58], [-0.2, 49.6]], ZINC);
  p.quad(ZINC, [-0.95, 49.3, z - 1.5], [0.95, 49.3, z - 1.5], [0.95, 49.3, z], [-0.95, 49.3, z]);
  p.run([[-0.78, z - 2.2], [-0.78, z], [0.78, z], [0.78, z - 2.2]], [[0, 51.3], [0.05, 51.34], [0.16, 51.42], [0.18, 51.52], [-0.5, 51.62]], ZINC);
  crest(p, ZINC, 0, 51.52, Array.from({ length: 13 }, (_, i): Pt2 => { const t = i / 6 - 1; return [t * 0.86, 0.34 * Math.cos(t * 1.35)]; }), z - 0.3, 0.42, 0.1, ZINC);
  p.box(ZINC, -0.75, 0.75, 51.5, 51.72, z - 2.6, z - 0.2);
  head(p, ZINC, 0, 51.72, z - 0.1, 0.4);
}

function lantern(p: Part, s: Style) {
  p.run(poly(1.9), [[0.62, 55], [0.66, 55.2], [0.5, 55.34], [0.44, 55.4], [0.44, 55.62], [0.32, 55.74], [0.12, 55.8], [0.12, 56.4], [0.26, 56.5], [0.26, 56.62], [0, 56.66]], ZINC, true);
  around(p, 0, 0, 8, (q) => {
    const w = 1.66;
    const h = w * T;
    q.wall(ZINC, -h, h, 56.6, 59.1, [{ x: 0, w: 0.72, lo: 56.95, hi: 58.55 }], w, 0.16);
    q.pane({ x: 0, w: 0.72, lo: 56.95, hi: 58.55 }, w - 0.12, '#5d6a65', 1, 2, 0.05, '#26303a');
    q.surround(ZINC, { x: 0, w: 0.72, lo: 56.95, hi: 58.55 }, w, 0.09, 0.06, 0.08);
    drape(q, ZINC, -0.5, 0.5, 56.36, w + 0.34, 0.28, 0.1);
    q.ball(ZINC, [0, 58.78, w + 0.05], [0.12, 0.1, 0.06], 8);
    // small segment gable against the cap
    q.hood(ZINC, 0, 0.56, 59.42, w + 0.1, 2, 0.24, 0.32);
    rosette(q, ZINC, 0, 59.8, w + 0.2, 0.13, 0.05);
  });
  const e = poly(1.66);
  e.forEach((c) => {
    const a = Math.atan2(c[0], c[1]);
    // scroll buttress with a knob on every edge, its outline drawn on both cheeks
    const o: Pt2[] = [[0.02, 56.62], [0.5, 56.62], [0.54, 56.9], [0.34, 57.2], [0.22, 57.6], [0.24, 58.1], [0.36, 58.45], [0.3, 58.72], [0.02, 58.8]];
    const [b, f] = [new Part(), new Part()];
    b.prism(ZINC, o, 0, 0.12);
    f.prism(ZINC, [...o].reverse().map(([u, v]): Pt2 => [-u, v]), 0, 0.12);
    p.add(b, c[0] * 0.97, 0, c[1] * 0.97, a - Math.PI / 2);
    p.add(f, c[0] * 0.97, 0, c[1] * 0.97, a + Math.PI / 2);
    spin(p, ZINC, [[0.16, 59.45], [0.16, 59.52], [0.07, 59.58], [0.13, 59.72], [0.12, 59.82], [0.04, 59.92], [0.05, 60], [0, 60.1]], c[0] * 1.1, c[1] * 1.1, 7);
  });
  p.run(poly(1.7), [[0.02, 58.75], [0.08, 58.78], [0.08, 58.95], [0.2, 59.05], [0.36, 59.12], [0.4, 59.3], [0.42, 59.42], [-0.3, 59.5]], ZINC, true);
  ribbed(p, { ...s, slate: s.key === 'khm' ? s.slate : ZINC }, 0, 0, 8, [[1.56, 59.45], [1.56, 59.6], [1.5, 59.85], [1.34, 60.15], [1.05, 60.42], [0.7, 60.6], [0.4, 60.68]], 0.13, 0.08);
  p.lathe(ZINC, [[0.52, 60.6], [0.5, 60.72], [0.36, 60.8], [0.34, 60.95], [0.44, 61.02], [0.44, 61.1], [0.36, 61.14], [0.36, 61.26], [0.5, 61.3], [0, 61.3]], 0, 0, 16);
}

/** open pavilion with four arches, gables and a ribbed cap */
export function tabernacle(p: Part, s: Style, x: number, z: number) {
  const q = new Part();
  const H = 2.75;
  const sq = (r: number): Pt2[] => [[-r, r], [r, r], [r, -r], [-r, -r]];
  q.run(sq(H), [[0.3, 32], [0.3, 32.5], [0.16, 32.66], [0.14, 32.7], [0.14, 33.5], [0.2, 33.52], [0.34, 33.62], [0.34, 33.74], [0, 33.8]], s.wall, true);
  q.volume(sq(H + 0.1), 33, 33.79, s.stone, null);
  around(q, 0, 0, 4, (f) => {
    const o: Win = { x: 0, w: 2.3, lo: 33.78, hi: 38.1, arch: true };
    f.wall(s.wall, -2.55, 2.55, 33.75, 39.1, [o], 2.55, 0.62);
    // inner face, plastered in ochre
    const g = new Part();
    g.wall('#b9835a', -1.93, 1.93, 33.75, 38.9, [o], 0, 0.01);
    f.add(g, 0, 0, 1.93, Math.PI);
    for (const k of [-1, 1] as const) {
      // corner pier with pedestal, base and cap; inner pier under the arch
      const lap = (a: number, b: number, d: number): Pt2[] => [[a, 2.55], [a, 2.55 + d], [b, 2.55 + d], [b, 2.55]];
      const [a, b] = k < 0 ? [-2.62, -1.82] : [1.82, 2.62];
      f.run(lap(a, b, 0.2), [[0.1, 33.78], [0.1, 34], [0, 34.08], [0, 34.75], [0.09, 34.85], [0.09, 34.98], [0, 35.02], [0.06, 35.1], [0.02, 35.2], [0.05, 35.28], [0, 35.36], [0, 38.55], [0.04, 38.58], [0.04, 38.7], [0, 38.74], [0, 38.95], [0.1, 39.1], [0.1, 39.2], [-0.1, 39.2]], s.stone);
      const [c, d] = k < 0 ? [-1.8, -1.13] : [1.13, 1.8];
      f.run(lap(c, d, 0.1), [[0.06, 33.78], [0.06, 34], [0, 34.06], [0, 36.6], [0.05, 36.62], [0.05, 36.72], [0.14, 36.9], [0.14, 37], [-0.1, 37]], s.stone);
      // garland laid over the arch, thick at the top, its ribbon flying off at the side
      f.detail(0.16, () => {
        const at = (i: number, j: number): V3 => {
          const a = Math.PI / 2 - k * (0.2 + (i / 9) * 1.2);
          const t = 0.13 * (1 - (i / 9) * 0.45) * (i % 2 ? 1.12 : 0.88);
          const c = (j / 3) * Math.PI;
          const R = 1.58 - Math.cos(c) * t;
          return [Math.cos(a) * R, 36.95 + Math.sin(a) * R, 2.58 + Math.sin(c) * t * 1.2];
        };
        for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; if (k < 0) f.quad(s.carved, a, d, c, b, 0.92 + 0.12 * ((i + j) % 2)); else f.quad(s.carved, a, b, c, d, 0.92 + 0.12 * ((i + j) % 2)); }
      });
      curl(f, s.carved, k * 1.62, 38.55, 2.55, 0.16, k, 0.07);
      husks(f, s.carved, k * 1.66, 37.5, 2.56, 0.7, 0.2);
    }
    bow(f, s.stone, 0, 36.95, [[1.15, 0], [1.15, 0.13], [1.3, 0.13], [1.32, 0.19], [1.42, 0.19], [1.42, 0]], 2.55, 14);
    key(f, s, 0, 38, 38.75, 2.6, 0.28, 0.32);
    // gable with a lying figure
    const W = 2.92;
    const [R, rise] = [(W * W + 0.98 ** 2) / (2 * 0.98), 0.98];
    const y = 39.62;
    const w = Math.asin(W / R);
    const n = 14;
    const rim = Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = Math.PI / 2 - w + (2 * w * i) / n; return [Math.cos(t) * R, y + rise - R + Math.sin(t) * R]; });
    f.prism(s.wall, rim, 2, 2.62);
    for (let i = 0; i < n; i++) {
      const [u, v] = [rim[i], rim[i + 1]];
      const up = ([a, b]: Pt2, h: number): Pt2 => [a * (1 + h * 0.03), b + h];
      f.quad(s.stone, [...u, 3.05], [...up(u, 0.12), 3.12], [...up(v, 0.12), 3.12], [...v, 3.05]);
      f.quad(s.stone, [...up(u, 0.12), 3.12], [...up(u, 0.22), 3.16], [...up(v, 0.22), 3.16], [...up(v, 0.12), 3.12]);
      f.quad(ZINC, [...up(u, 0.22), 3.16], [...up(u, 0.26), 2.2], [...up(v, 0.26), 2.2], [...up(v, 0.22), 3.16]);
      f.quad(s.stone, [...v, 2.62], [...u, 2.62], [...u, 3.05], [...v, 3.05], 0.7);
    }
    lying(f, s.carved, 0.05, 40.03, 2.62, 1.12, 1, 0.07);
  });
  q.run(sq(2.6), [[0, 39.05], [0.1, 39.1], [0.1, 39.28], [0.14, 39.3], [0.2, 39.42], [0.46, 39.5], [0.5, 39.62], [0.2, 39.64]], s.stone, true);
  q.run(sq(2.6), [[-0.1, 39.6], [-0.1, 40.72], [0.1, 40.78], [0.22, 40.92], [0.22, 41], [0, 41.04]], s.wall, true);
  // vault inside
  q.lathe('#a8693f', [[1.95, 38.85], [1.5, 38.86], [0, 38.9]].map(([r, y]): Pt2 => [r * 1.42, y]).reverse(), 0, 0, 12);
  ribbed(q, s, 0, 0, 4, [[2.62, 41], [2.62, 41.12], [2.58, 41.55], [2.42, 42.1], [2.12, 42.7], [1.68, 43.25], [1.15, 43.7], [0.65, 43.98], [0.3, 44.08]], 0.26, 0.1);
  spin(q, ZINC_DARK, [[0.42, 44.02], [0.4, 44.14], [0.24, 44.2], [0.22, 44.3], [0.32, 44.4], [0.34, 44.52], [0.24, 44.66], [0.14, 44.7], [0.13, 44.78], [0.22, 44.84], [0.22, 44.9], [0.15, 44.94], [0.2, 45.05], [0.18, 45.22], [0.09, 45.4], [0.02, 45.5], [0.012, 45.85]], 0, 0, 9);
  // block for the seated figure
  q.run(sq(0.78), [[0.1, 33.78], [0.1, 33.98], [0, 34.06], [0, 34.64], [0.08, 34.7], [0.08, 34.8], [-0.02, 34.82]], s.stone, true);
  q.volume(sq(0.78), 34.7, 34.815, s.stone, null);
  for (const [u, v] of [[-1.5, 1.5], [1.5, -1.5]]) q.box('lamp#ffd9a0', u - 0.12, u + 0.12, 33.8, 33.92, v - 0.12, v + 0.12, true);
  p.add(q, x, 0, z);
}

export const TABERNACLES: Pt2[] = [[-11.7, 11.85], [11.7, 11.85], [11.7, -11.6], [-11.7, -11.6]];

export function dome(p: Part, s: Style) {
  drum(p, s);
  ribbed(p, s, 0, 0, 8, CURVE, 0.52, 0.42);
  around(p, 0, 0, 8, (q) => {
    lucarne(q);
    // square plates with a flower where the ribs begin
    for (const k of [-1, 1]) { const x = k * 2.98; q.box(ZINC, x - 0.24, x + 0.24, 46.3, 46.95, 8.9, 9.12); rosette(q, ZINC, x, 46.72, 9.12, 0.17, 0.06); }
  });
  lantern(p, s);
  for (const [x, z] of TABERNACLES) tabernacle(p, s, x, z);
}

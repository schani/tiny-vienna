import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { TILT, TOWER } from './plan';
import { FRAME, SHEET, STONE, banded, corner, framed, rough, window } from './walls';

/** Tower of the observatory: a square rough-cast shaft with hewn corners, a twelve-sided storey on top of it and the white ribbed dome; a small second dome on the terrace. */

const DOME: Mat = '#f8f8f5';
const SEAM: Mat = '#e9e9e5';

/** ribbed sheet-metal dome on a low drum; the shutter faces `slit` (degrees from south to east) */
export function dome(p: Part, x: number, z: number, y: number, r: number, h: number, ribs: number, slit: number) {
  const n = 12;
  const at = (a: number, t: number, o = 0): V3 => [x + Math.sin(a) * Math.cos(t) * (r + o), y + Math.sin(t) * (h + o), z + Math.cos(a) * Math.cos(t) * (r + o)];
  p.curve(() => {
    for (let i = 0; i < ribs; i++) for (let j = 0; j < n; j++) {
      const [a, b] = [i, i + 1].map((k) => (k / ribs) * 2 * Math.PI);
      const [s, t] = [j, j + 1].map((k) => (k / n) * (Math.PI / 2));
      p.quad(DOME, at(a, s), at(b, s), at(b, t), at(a, t));
    }
  });
  // standing seams
  p.detail(0.1, () => {
    for (let i = 0; i < ribs; i++) for (let j = 0; j < n - 1; j++) {
      const a = (i / ribs) * 2 * Math.PI;
      const w = 0.018 / r;
      const [s, t] = [j, j + 1].map((k) => (k / n) * (Math.PI / 2));
      const [ws, wt] = [s, t].map((k) => Math.min(0.2, w / Math.max(0.12, Math.cos(k))));
      const o = 0.035;
      p.quad(SEAM, at(a - ws, s, o), at(a + ws, s, o), at(a + wt, t, o), at(a - wt, t, o));
      p.quad(SEAM, at(a + ws, s, o), at(a + ws, s), at(a + wt, t), at(a + wt, t, o), 0.9);
      p.quad(SEAM, at(a - ws, s), at(a - ws, s, o), at(a - wt, t, o), at(a - wt, t), 0.9);
    }
  });
  // shutter: a band laid over the crown between two rails
  const c = (slit * Math.PI) / 180;
  const w = r * 0.145;
  const q = (u: number, t: number, o: number): V3 => {
    const d = Math.cos(t) * (r + o);
    return [x + Math.sin(c) * d + Math.cos(c) * u, y + Math.sin(t) * (h + o), z + Math.cos(c) * d - Math.sin(c) * u];
  };
  const m = 16;
  const [t0, t1] = [0.1, Math.PI / 2 + 0.3];
  const strip = (u0: number, u1: number, o: number, mat: Mat) => {
    for (let j = 0; j < m; j++) {
      const [s, t] = [j, j + 1].map((k) => t0 + ((t1 - t0) * k) / m);
      p.quad(mat, q(u0, s, o), q(u1, s, o), q(u1, t, o), q(u0, t, o));
      p.quad(mat, q(u1, s, o), q(u1, s, -0.08), q(u1, t, -0.08), q(u1, t, o), 0.88);
      p.quad(mat, q(u0, s, -0.08), q(u0, s, o), q(u0, t, o), q(u0, t, -0.08), 0.88);
    }
    p.quad(mat, q(u0, t0, -0.08), q(u1, t0, -0.08), q(u1, t0, o), q(u0, t0, o), 0.85);
    p.quad(mat, q(u1, t1, -0.12), q(u0, t1, -0.12), q(u0, t1, o), q(u1, t1, o), 0.85);
  };
  p.curve(() => strip(-w, w, 0.07, DOME));
  for (const s of [-1, 1]) strip(s * w - 0.05, s * w + 0.05, 0.15, SEAM);
}

export function tower(p: Part) {
  const q = new Part();
  const s = 3.65;
  const top = 25.75;
  // shaft: windows in pairs up the staircase side, the others blind but for one
  const face = (k: number, low: number, pairs: number[]) => {
    const f = new Part();
    const wins = pairs.flatMap((y) => [-0.48, 0.48].map((x) => window(x, 0.6, [y, y + 1.75])));
    rough(f, -s, s, low, top, wins);
    for (const o of wins) {
      framed(f, o, { long: 0.17, short: 0.17, head: 0.24, glass: false });
      f.pane(o, -0.24, FRAME, 1, 1, 0.06, '#46545c');
      f.box(FRAME, o.x - o.w / 2, o.x + o.w / 2, o.lo + 1.2, o.lo + 1.27, -0.24, -0.17);
    }
    corner(f, -s, 1, low, top, 1.15, 0.8);
    corner(f, s, -1, low, top, 1.15, 0.8);
    const g = new Part();
    g.add(f, 0, 0, s);
    q.add(g, 0, 0, 0, (k * Math.PI) / 2);
  };
  face(0, 14, [22.3]);
  face(1, 0.2, [8.6, 13.4, 18.1, 22.6]);
  face(2, 0.2, [8.6, 13.4, 18.1, 22.6]);
  face(3, 7, []);
  // corbel from the square to the twelve sides; the corners of the shaft run into every third edge
  const n = 12;
  const R = 5.3;
  const ring = (r: number): Pt2[] => Array.from({ length: n }, (_, i): Pt2 => { const a = ((i + 1.5) / n) * 2 * Math.PI; return [Math.sin(a) * r, Math.cos(a) * r]; });
  const steps: [number, number][] = [[3.4, 24.7], [4.35, 25.05], [4.75, 25.4], [4.95, 25.75], [R, 25.95], [R, 26.1]];
  for (let j = 0; j + 1 < steps.length; j++) {
    const [a, b] = [ring(steps[j][0]), ring(steps[j + 1][0])];
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      q.quad(STONE, [a[i][0], steps[j][1], a[i][1]], [a[k][0], steps[j][1], a[k][1]], [b[k][0], steps[j + 1][1], b[k][1]], [b[i][0], steps[j + 1][1], b[i][1]]);
    }
  }
  const o = ring(R);
  for (let i = 0; i < n; i++) q.on(o[i], o[(i + 1) % n], (f, len) => {
    // banded piers at the corners, window over a rough-cast panel between them
    const w = window(len / 2, 1.1, [28.05, 29.4]);
    f.wall('#ddd7ca', 0, len, 26.1, 29.85, [w], 0, 0.22);
    for (const [a, b] of [[0, len / 2 - 0.72], [len / 2 + 0.72, len]]) banded(f, a, b, 26.5, 29.6, [], 0, 0.045);
    f.flat(STONE, 0, len, 26.1, 26.5, 0.045);
    f.quad(STONE, [0, 26.5, 0.045], [len, 26.5, 0.045], [len, 26.5, 0], [0, 26.5, 0]);
    f.pane(w, -0.2, FRAME, 1, 1, 0.07, '#46545c');
    f.surround(STONE, w, 0, 0.1, 0.04, 0);
    f.box(FRAME, w.x - 0.6, w.x + 0.6, w.lo - 0.04, w.lo, -0.18, 0.07);
    rough(f, w.x - 0.55, w.x + 0.55, 26.75, 27.95, [], 0.02);
    f.surround(STONE, { x: w.x, w: 1.1, lo: 26.75, hi: 27.95 }, 0, 0.1, 0.04, 0);
  });
  q.run(o, [[0, 29.78], [0.07, 29.82], [0.07, 29.98], [0.2, 30.12], [0.26, 30.16], [0.26, 30.3], [0, 30.38], [-1.3, 30.42]], [STONE, STONE, STONE, STONE, STONE, SHEET, SHEET], true);
  q.lathe('#d5d5cf', [[4.32, 30.38], [4.32, 30.75], [4.42, 30.8], [4.42, 30.95], [4.2, 31]], 0, 0, 48);
  dome(q, 0, 0, 30.98, 4.24, 4.85, 30, 100);
  p.add(q, TOWER[0], 0, TOWER[1], (TILT * Math.PI) / 180);
}

/** white dome on a square cabin set cornerwise, steel stairs to the roof beside it */
export function cabin(p: Part) {
  const q = new Part();
  const s = 1.95;
  for (let k = 0; k < 4; k++) {
    const f = new Part();
    const w = window(0, 0.95, [20.45, 22.35]);
    f.wall('#dedbd1', -s, s, 20.3, 22.8, k === 2 ? [w] : [], s, 0.12);
    if (k === 2) f.pane(w, s - 0.1, '#d9dad5', 1, 1, 0.08, '#59666b');
    f.box('metal#a9afad', -s - 0.08, s + 0.08, 22.8, 22.98, s - 0.3, s + 0.08, true);
    q.add(f, 0, 0, 0, (k * Math.PI) / 2);
  }
  q.box('#c9c8c0', -s, s, 22.7, 22.9, -s, s, true);
  q.lathe('#dcdcd6', [[1.72, 22.9], [1.72, 23.25], [1.8, 23.28], [1.8, 23.36], [1.66, 23.4]], 0, 0, 32);
  dome(q, 0, 0, 23.38, 1.68, 1.75, 24, 60);
  // stairs along two sides, open treads between channels
  const f = new Part();
  for (let i = 0; i < 12; i++) f.box('metal#8b918f', -2.3 + i * 0.27, -2.05 + i * 0.27, 20.5 + i * 0.19, 20.54 + i * 0.19, s + 0.15, s + 1.0, true);
  for (const z of [s + 0.12, s + 1.0]) f.prism('metal#6f7674', [[-2.35, 20.34], [-2.1, 20.34], [1.05, 22.56], [1.05, 22.8], [0.9, 22.8]], z, z + 0.04);
  for (const z of [s + 1.02]) {
    for (let i = 0; i <= 4; i++) f.limb('metal#8b918f', [-2.2 + i * 0.8, 20.45 + i * 0.56, z], [-2.2 + i * 0.8, 21.45 + i * 0.56, z], 0.02, 0.02, 6);
    f.limb('metal#8b918f', [-2.2, 21.45, z], [1, 23.69, z], 0.024, 0.024, 6);
  }
  q.add(f, 0, 0, 0, Math.PI / 2);
  p.add(q, 1054.45, 0, -600.5, (38 * Math.PI) / 180);
}

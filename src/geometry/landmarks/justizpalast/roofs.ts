import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { court, shrub } from '../../heroes/palaceKit';
import { DARK, L, level, SHEET } from './members';
import { TERRACE } from './portico';

/**
 * Roofs, courtyards and the café on top of the portico. Heights from the city's roof model, the rest from the orthophoto of 2025:
 * sheet metal round a gravelled deck with solar panels, the glass roof of the great hall, renewed on one side only, and its small neighbour.
 */
const DECK = 31.55;
const GRAVEL = '#aaa69c';
const COPPER = 'seam#6b625c';
const WHITE = '#e8eae8';

/** a flat drawing laid on a slope: o its lower left corner, u to the right, v up the slope */
function onto(p: Part, q: Part, o: V3, u: V3, v: V3) {
  const n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const at = (i: number): V3 => [0, 1, 2].map((k) => o[k] + u[k] * q.pos[i] + v[k] * q.pos[i + 1] + n[k] * q.pos[i + 2]) as V3;
  q.tint.forEach((m, i) => {
    p.tri(m, at(i * 9), at(i * 9 + 3), at(i * 9 + 6), q.light[i]);
    p.like(q, i);
  });
}

/** glass slope between two level edges, seen from outside: a to b is the eaves, left to right, c the ridge above a */
function glazing(p: Part, a: V3, b: V3, c: V3, across: number, up: number, frame: Mat, glass: string, bar: number) {
  const d = (s: V3, t: V3): V3 => [t[0] - s[0], t[1] - s[1], t[2] - s[2]];
  const len = (v: V3) => Math.hypot(...v);
  const [e, f] = [d(a, b), d(a, c)];
  const [l, h] = [len(e), len(f)];
  const q = new Part();
  for (let i = 0; i < across; i++) for (let j = 0; j < up; j++) {
    // panes differ a little, some have been changed
    const k = Math.sin(i * 7.3 + j * 3.1) * 0.5 + 0.5;
    q.flat(`sky${glass}`, (i * l) / across, ((i + 1) * l) / across, (j * h) / up, ((j + 1) * h) / up, 0, 0.88 + 0.2 * k);
  }
  for (let i = 0; i <= across; i++) q.box(frame, (i * l) / across - bar / 2, (i * l) / across + bar / 2, 0, h, 0, 0.09, true);
  for (let j = 0; j <= up; j++) q.box(frame, 0, l, (j * h) / up - bar * 0.7, (j * h) / up + bar * 0.7, 0, 0.11, true);
  onto(p, q, a, e.map((v) => v / l) as V3, f.map((v) => v / h) as V3);
}

/** ridge roof of glass: x from the axis, between z0 (back) and z1 (front) */
function glassHouse(p: Part, half: number, z0: number, z1: number, eaves: number, ridge: number, n: number, fresh: boolean) {
  const [w, o] = [WHITE, '#8fa7a3'];
  for (const s of [-1, 1]) {
    p.on(s > 0 ? [half, z1] : [-half, z0], s > 0 ? [half, z0] : [-half, z1], (q, l) => {
      q.flat('#c9c7bf', 0, l, DECK - 0.1, eaves, 0);
      q.box('#b9b8b2', 0, l, eaves - 0.12, eaves + 0.04, -0.1, 0.14, true);
    });
  }
  glazing(p, [-half, eaves, z0], [-half, eaves, z1], [0, ridge, z0], n, 3, w, '#8ba4b0', 0.1);
  if (fresh) glazing(p, [half, eaves, z1], [half, eaves, z0], [0, ridge, z1], n, 3, w, '#8ba4b0', 0.1);
  else glazing(p, [half, eaves, z1], [half, eaves, z0], [0, ridge, z1], Math.round(n * 1.6), 5, o, '#83aaa8', 0.05);
  p.box(w, -0.16, 0.16, ridge - 0.02, ridge + 0.16, z0, z1, true);
  for (const [z, f] of [[z0, -1], [z1, 1]]) {
    const g: V3[] = [[-half, eaves, z], [half, eaves, z], [0, ridge, z]];
    if (f > 0) p.tri('sky#7f99a3', g[0], g[1], g[2]);
    else p.tri('sky#7f99a3', g[1], g[0], g[2]);
    p.box('#c9c7bf', -half, half, DECK - 0.1, eaves, z - 0.05, z + 0.05, true);
    const m = Math.round(half / 1.3);
    for (let i = -m; i <= m; i++) { const x = (i * half) / (m + 0.01); p.box(w, x - 0.05, x + 0.05, eaves, eaves + (ridge - eaves) * (1 - Math.abs(x) / half), z - 0.07, z + 0.07, true); }
  }
}

/** field of solar panels lying in rows with walkways, x0..x1 by z0..z1 */
function panels(p: Part, x0: number, x1: number, z0: number, z1: number, y = DECK) {
  const [nx, nz] = [Math.max(1, Math.round((x1 - x0) / 1.05)), Math.max(1, Math.round((z1 - z0) / 1.72))];
  const [w, d] = [(x1 - x0) / nx, (z1 - z0) / nz];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const [a, b, c, e] = [x0 + i * w + 0.03, x0 + (i + 1) * w - 0.03, z0 + j * d + 0.04, z0 + (j + 1) * d - 0.04];
    const s = i % 2 ? 1 : -1;
    const [l, r] = [y + 0.22 - s * 0.08, y + 0.22 + s * 0.08];
    p.quad('metal#aeb3b5', [a, l, e], [b, r, e], [b, r, c], [a, l, c]);
    p.quad('sky#2b3644', [a + 0.04, l + 0.015, e - 0.04], [b - 0.04, r + 0.015, e - 0.04], [b - 0.04, r + 0.015, c + 0.04], [a + 0.04, l + 0.015, c + 0.04], 0.9 + 0.15 * Math.abs(Math.sin(i * 3 + j)));
  }
  p.box('#8f8d86', x0, x1, y, y + 0.12, z0 + 0.1, z1 - 0.1);
}

/** plastered wall of a courtyard with its rows of windows */
function yard(p: Part, ring: Pt2[]) {
  const m = '#d8d1c0';
  court(p, ring, (q, l) => {
    const n = Math.max(1, Math.round((l - 1) / 3.7));
    const xs = Array.from({ length: n }, (_, i) => ((i + 0.5) * l) / n);
    const rows: Pt2[] = [[0.7, 1.8], [4, 6.6], [9, 11], [13.6, 16.5], [20.5, 22.4], [25.8, 27.5]];
    const cuts = [L.foot, 2.9, 7.9, 12.3, 18.8, 24.6, DECK];
    rows.forEach(([lo, hi], j) => {
      const wins = xs.map((x): Win => ({ x, w: 1.2, lo, hi }));
      q.wall(m, 0, l, cuts[j], cuts[j + 1], wins, 0, 0.2);
      for (const w of wins) {
        q.pane(w, -0.18, '#8a4a2c', 2, 2, 0.07);
        q.box('#e4dece', w.x - 0.78, w.x + 0.78, w.lo - 0.14, w.lo, 0, 0.12);
        if (j > 2 && j < 5) q.box('#e4dece', w.x - 0.78, w.x + 0.78, w.hi + 0.16, w.hi + 0.32, 0, 0.16);
      }
      if (j) q.box('#e4dece', 0, l, cuts[j] - 0.12, cuts[j] + 0.1, 0, 0.1);
    });
    q.box(DARK, 0, l, DECK - 0.3, DECK + 0.12, -0.3, 0.2, true);
  });
}

/** low hall in the south court: glass walls under a slightly raised roof with a white, bent canopy along one side */
function canteen(p: Part) {
  const [x0, x1, z0, z1, mid] = [-38.35, -21.8, -50.3, -33.9, -42.1];
  p.faces([[[x0, z1, 7.2], [x1, z1, 7.2], [x1, mid, 8.2], [x0, mid, 8.2]], [[x0, mid, 8.2], [x1, mid, 8.2], [x1, z0, 7.2], [x0, z0, 7.2]]], () => 'seam#8d9494', 99, SHEET);
  for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => {
    const slope = Math.abs(a[0] - b[0]) < 0.01;
    if (slope) { q.tri('#9ba1a0', [0, 7.2, 0], [l, 7.2, 0], [l / 2, 8.2, 0]); }
    q.box('#9ba1a0', 0, l, 6.8, 7.25, -0.1, 0.12, true);
    const n = Math.round(l / 1.6);
    for (let i = 0; i < n; i++) q.pane({ x: ((i + 0.5) * l) / n, w: l / n - 0.05, lo: 0.2, hi: 6.8 }, 0, '#767d7e', 1, 4, 0.07);
  });
  // canopy: a shallow barrel of white panels
  const k = 12;
  const at = (i: number, j: number): V3 => { const t = i / k; const z = z0 + 0.2 + (z1 - z0 - 0.4) * t; return [j ? -21.4 : -24.6 + 1.0 * (2 * t - 1) ** 2, 8.35 + (j ? 0.35 : 0) + 0.5 * (1 - (2 * t - 1) ** 2), z]; };
  p.curve(() => { for (let i = 0; i < k; i++) { p.quad(WHITE, at(i, 0), at(i + 1, 0), at(i + 1, 1), at(i, 1)); p.quad(WHITE, at(i, 1), at(i + 1, 1), at(i + 1, 0), at(i, 0), 0.7); } });
  for (const [x, z] of [[-32.3, -43.5], [-27.3, -43.5], [-32.3, -40.3], [-27.3, -40.3]]) {
    p.lathe('metal#a7acac', [[0.85, 7.8], [0.85, 8.45], [0.75, 8.5]], x, z, 20);
    p.lathe('sky#8ea3aa', [[0.75, 8.5], [0.45, 8.72], [0, 8.8]], x, z, 20);
  }
}

/** glass front of the café under its sheet roof, and the plant rooms beside it */
function penthouse(p: Part) {
  const f: V3[][] = [
    [[-8.1, -13.85, 35.78], [-8.1, -3.1, 34.46], [-5.6, -3.1, 34.46], [-5.6, -2, 34.32], [5.9, -2, 34.32], [5.9, -3.1, 34.46], [8.1, -3.1, 34.46], [8.1, -13.85, 35.78]],
    [[8.1, -13.85, 35.6], [8.1, -8, 34.38], [12.05, -8, 34.38], [12.05, -13.85, 35.6]],
    [[-12, -13.85, 35.6], [-12, -8, 34.35], [-8.1, -8, 34.35], [-8.1, -13.85, 35.6]],
    [[-13.6, -18.6, 35.04], [-13.6, -13.85, 35.78], [13.4, -13.85, 35.78], [13.4, -18.6, 35.04]],
  ];
  p.faces(f, () => COPPER, 34.2, DARK);
  const ring: Pt2[] = [[-13.5, -18.5], [-13.5, -14.1], [-11.9, -14.1], [-11.9, -8.1], [-8, -8.1], [-8, -3.3], [-5.5, -3.3], [-5.5, -2.15], [5.8, -2.15], [5.8, -3.3], [7.95, -3.3], [7.95, -8.1], [11.95, -8.1], [11.95, -14.1], [13.35, -14.1], [13.35, -18.5]];
  for (let i = 0; i + 1 < ring.length; i++) p.on(ring[i], ring[i + 1], (q, l) => {
    const front = i >= 4 && i <= 10;
    const foot = TERRACE;
    if (!front) {
      q.flat('seam#756c66', 0, l, foot, 35, 0);
      return;
    }
    q.flat('#5a5552', 0, l, 33.6, 34.4, 0);
    const n = Math.max(1, Math.round(l / 1.45));
    for (let k = 0; k < n; k++) q.pane({ x: ((k + 0.5) * l) / n, w: l / n - 0.02, lo: foot, hi: 33.6 }, -0.04, '#4c4f4f', 1, 1, 0.06);
  });
  p.on([13.35, -18.6], [-13.5, -18.6], (q, l) => q.flat('seam#756c66', 0, l, DECK - 0.1, 35.02, 0));
  // gutter along the café
  p.box(DARK, -5.7, 6, 34.2, 34.34, -2.05, -1.88, true);
  // panels follow the roof, six domed lights behind them
  const q = new Part();
  panels(q, -7.6, 7.2, 0, 6.6, 0);
  const k = Math.hypot(13.85 - 3.1, 1.32);
  const v: V3 = [0, -1.32 / k, (13.85 - 3.1) / k];
  const n: V3 = [0, v[2], -v[1]];
  q.tint.forEach((m, i) => {
    const t = (o: number): V3 => { const [x, y, z] = [q.pos[o], q.pos[o + 1], q.pos[o + 2]]; return [x, 35.68 + v[1] * z + n[1] * y, -12.6 + v[2] * z + n[2] * y]; };
    p.tri(m, t(i * 9), t(i * 9 + 3), t(i * 9 + 6), q.light[i]);
    p.like(q, i);
  });
  for (let i = 0; i < 6; i++) dome(p, -6.2 + i * 2.6, -14.7, 35.6, 0.62);
}

/** round white dome light */
function dome(p: Part, x: number, z: number, y: number, r: number) {
  p.lathe('#c9cbc8', [[r * 1.1, y - 0.1], [r * 1.1, y + 0.18], [r, y + 0.2]], x, z, 18);
  p.lathe(WHITE, [[r, y + 0.2], [r * 0.86, y + 0.42], [r * 0.5, y + 0.58], [0, y + 0.64]], x, z, 18);
}
/** square light with a white pyramid */
function lantern(p: Part, x: number, z: number, w: number) {
  const y = DECK;
  p.box('#cfd0cb', x - w / 2, x + w / 2, y, y + 0.3, z - w / 2, z + w / 2, true);
  const c: V3[] = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [x + (a * w) / 2, y + 0.3, z + (b * w) / 2]);
  c.forEach((a, i) => p.tri('sky#dfe4e4', a, c[(i + 1) % 4], [x, y + 0.75, z]));
}

/** chairs round a table */
function table(p: Part, x: number, z: number, y: number, turn: number) {
  const q = new Part();
  q.lathe('#e4e2dc', [[0, 0.72], [0.38, 0.72], [0.38, 0.75], [0, 0.75]], 0, 0, 14);
  q.limb('#6a6c6b', [0, 0, 0], [0, 0.72, 0], 0.03, 0.03, 6);
  q.lathe('#6a6c6b', [[0.22, 0], [0.22, 0.03], [0, 0.04]], 0, 0, 10);
  for (let i = 0; i < 4; i++) {
    const c = new Part();
    c.box('#8a8378', -0.21, 0.21, 0.42, 0.46, -0.2, 0.2, true);
    c.box('#8a8378', -0.21, 0.21, 0.52, 0.86, 0.17, 0.2, true);
    for (const a of [-1, 1]) for (const b of [-1, 1]) c.box('#55524d', a * 0.19 - 0.014, a * 0.19 + 0.014, 0, b > 0 ? 0.86 : 0.42, b * 0.18 - 0.014, b * 0.18 + 0.014, true);
    q.add(c, Math.sin((i * Math.PI) / 2) * 0.66, 0, Math.cos((i * Math.PI) / 2) * 0.66, (i * Math.PI) / 2);
  }
  p.add(q, x, y, z, turn);
}

/** what stands on the terrace behind the balustrade */
function cafe(p: Part) {
  const y = TERRACE + 0.03;
  level(p, 'slab#b9b0a0', [[-12.7, -7.6], [12.7, -7.6], [12.7, 2.6], [-12.7, 2.6]], y);
  for (const x of [-2.2, 2.75]) {
    p.limb('#77787a', [x, y, 0.3], [x, y + 2.75, 0.3], 0.03, 0.03, 8);
    const n = 8;
    for (let i = 0; i < n; i++) {
      const at = (k: number, r: number, h: number): V3 => [x + Math.sin((k / n) * 2 * Math.PI) * r, y + h, 0.3 + Math.cos((k / n) * 2 * Math.PI) * r];
      p.tri('#c3c3bf', at(i, 1.3, 2.3), at(i + 1, 1.3, 2.3), [x, y + 2.75, 0.3]);
      p.tri('#c3c3bf', at(i + 1, 1.3, 2.3), at(i, 1.3, 2.3), [x, y + 2.75, 0.3], 0.75);
    }
    p.lathe('#6d6e6c', [[0.4, y], [0.4, y + 0.08], [0.05, y + 0.1]], x, 0.3, 14);
  }
  for (const [x, z, t] of [[-4.4, 0.6, 0.3], [-1.0, 1.0, 0.9], [0.7, 0.1, 0.1], [4.6, 0.9, 0.5], [-3.6, -0.9, 0.2], [1.6, -1.1, 0.7], [4.6, -1.0, 1.1], [10.4, 0.9, 0.4], [8.2, 1.0, 0]]) table(p, x, z, y, t);
  // white loungers in two rows
  for (const [x0, n, z] of [[-9, 5, -1.7], [-9.6, 3, -4.3]]) for (let i = 0; i < n; i++) {
    const x = x0 + i * 0.86;
    p.box(WHITE, x - 0.31, x + 0.31, y + 0.24, y + 0.34, z - 0.6, z + 0.85, true);
    p.quad(WHITE, [x - 0.31, y + 0.34, z - 0.55], [x + 0.31, y + 0.34, z - 0.55], [x + 0.31, y + 0.8, z - 1.05], [x - 0.31, y + 0.8, z - 1.05]);
    p.quad(WHITE, [x + 0.31, y + 0.34, z - 0.55], [x - 0.31, y + 0.34, z - 0.55], [x - 0.31, y + 0.8, z - 1.05], [x + 0.31, y + 0.8, z - 1.05], 0.8);
    for (const a of [-1, 1]) for (const b of [-0.5, 0.75]) p.box('#9a9c9a', x + a * 0.27 - 0.02, x + a * 0.27 + 0.02, y, y + 0.24, z + b - 0.02, z + b + 0.02, true);
  }
  // glass roof on posts in the northern corner
  for (const x of [6.3, 12.3]) for (const z of [-2.7, -0.4]) p.box('#6f7472', x - 0.05, x + 0.05, y, y + 2.6, z - 0.05, z + 0.05, true);
  p.box('#6f7472', 6.2, 12.4, y + 2.6, y + 2.7, -2.8, -0.3, true);
  p.box('sky#9fb0b4', 6.3, 12.3, y + 2.7, y + 2.72, -2.7, -0.4);
  // tubs with shrubs along the balustrade
  for (const [x, i] of [-11.6, -9.6, -6.2, -5.1, -2.9, 0.1, 3.2, 6.4, 7.4, 10.1, 12].map((v, k): [number, number] => [v, k])) {
    p.box('#6d6a63', x - 0.4, x + 0.4, y, y + 0.5, 1.85, 2.35, true);
    shrub(p, ['#5d7345', '#6f8251', '#51683f'][i % 3], [x, y + 0.72, 2.1], [0.38, 0.34, 0.26]);
  }
}

export function roofs(): Part {
  const p = new Part();
  const [e, r] = [28.72, 31.83];
  const [X, U] = [54.72, 47.4];
  const [F, G, B, C] = [-2.38, -7.65, -81.52, -74.72];
  const T = 13.4;
  const slopes: V3[][] = [
    [[T, F, e], [X, F, e], [U, G, r], [T, G, r]], [[-X, F, e], [-T, F, e], [-T, G, r], [-U, G, r]],
    [[X, F, e], [X, B, e], [U, C, r], [U, G, r]], [[-X, B, e], [-X, F, e], [-U, G, r], [-U, C, r]],
    [[X, B, e], [-X, B, e], [-U, C, r], [U, C, r]],
  ];
  p.faces(slopes, () => SHEET, 99, DARK);
  p.run([[-U, G], [U, G], [U, C], [-U, C]], [[0.02, r - 0.03], [0.02, r + 0.08], [-0.28, r + 0.08], [-0.28, DECK - 0.05]], DARK, true);
  const south: Pt2[] = [[-20.2, -18.12], [-39.95, -18.08], [-39.98, -65.7], [-20.23, -65.78]];
  const north: Pt2[] = [[39.25, -18.7], [20.7, -18.72], [19.65, -65.98], [39.8, -65.97]];
  const wells: Pt2[][] = [[[-11.7, -65.9], [-5.6, -65.9], [-5.6, -56.2], [-11.7, -56.2]], [[5.6, -65.9], [11.3, -65.9], [11.3, -56.2], [5.6, -56.2]]];
  p.volume([[-U, G], [U, G], [U, C], [-U, C]], DECK - 0.4, DECK, GRAVEL, null, [south, north, ...wells, [[-7.95, -50.8], [7.95, -50.8], [7.95, -18.5], [-7.95, -18.5]]]);
  yard(p, south);
  yard(p, north);
  for (const w of wells) {
    level(p, '#77796f', w, 25.9);
    court(p, w, (q, l) => {
      const n = Math.round(l / 2.8);
      const wins = Array.from({ length: n }, (_, i): Win => ({ x: ((i + 0.5) * l) / n, w: 1.3, lo: 26.6, hi: 29.4 }));
      q.wall('#d8d1c0', 0, l, 25.9, DECK, wins, 0, 0.2);
      for (const o of wins) q.pane(o, -0.18, WHITE, 2, 1, 0.07);
      q.box(DARK, 0, l, DECK - 0.1, DECK + 0.12, -0.25, 0.12, true);
    });
  }
  for (const [x, z] of [[-9.6, -63.6], [-7.6, -60.6], [-9.4, -58.2], [7.4, -58], [9.5, -61.2], [7.8, -64]]) shrub(p, '#5f7348', [x, 26.4, z], [0.9, 0.7, 0.8]);
  canteen(p);
  glassHouse(p, 7.97, -50.8, -18.6, 32.36, 35.53, 28, false);
  glassHouse(p, 5.5, -65.9, -56.2, 31.85, 35.47, 9, true);
  // hipped roof before the small glass roof and the two pyramids over the stairs
  p.faces([[[7.9, C, DECK], [-7.9, C, DECK], [0, -70.1, 33.45]], [[7.9, -66, DECK], [7.9, C, DECK], [0, -70.1, 33.45], [0, -66, 33.45]], [[-7.9, C, DECK], [-7.9, -66, DECK], [0, -66, 33.45], [0, -70.1, 33.45]]], () => SHEET, 99, DARK);
  for (const x of [-18.05, 17.95]) {
    const c: Pt2[] = [[x - 2.7, -69.3], [x + 2.7, -69.3], [x + 2.7, -74.7], [x - 2.7, -74.7]];
    p.faces(c.map(([a, b], i): V3[] => [[a, b, DECK + 0.1], [...c[(i + 1) % 4], DECK + 0.1] as V3, [x, -72, 33.45]]), () => 'sky#93a9a6', DECK, DARK);
    c.forEach(([a, b], i) => {
      p.limb('#aab4b1', [a, DECK + 0.12, b], [x, 33.47, -72], 0.05, 0.05, 6);
      const d = c[(i + 1) % 4];
      for (const t of [0.25, 0.5, 0.75]) p.limb('#aab4b1', [a + (d[0] - a) * t, DECK + 0.12, b + (d[1] - b) * t], [x + (a + (d[0] - a) * t - x) * 0.04, 33.4, -72 + (b + (d[1] - b) * t + 72) * 0.04], 0.025, 0.025, 4);
    });
  }
  penthouse(p);
  cafe(p);

  for (const x of [-46.1, 41.2]) for (const [a, b] of [[-65, -60], [-58.4, -53], [-51.4, -46], [-37.6, -32.6], [-31, -26], [-24, -19]]) panels(p, x, x + 4.9, a, b);
  for (const [a, b, c, d] of [[-18.6, -13.8, -49.2, -46], [-16, -11.2, -46, -44.4], [-18.6, -11.2, -37.8, -32.7], [-18.6, -11.2, -28.4, -25.2], [11.6, 19, -51.2, -46], [11.6, 19, -39.4, -32.6], [14, 19, -30.4, -25.4], [14, 19, -64.8, -59.6], [14, 19, -58, -53], [-39.8, -30.2, -14, -10.6], [-28.4, -23.6, -14, -10.6]]) panels(p, a, b, c, d);
  for (const [x, z] of [[-41.6, -71.8], [-37.1, -71.8], [-32.7, -71.8], [33, -71.8], [37.4, -71.8], [41.8, -71.8], [-44.6, -11], [-41.3, -11], [-38, -11], [-21.6, -12], [22, -12], [38.4, -11], [41.6, -11], [44.6, -11]]) lantern(p, x, z, 1.35);
  for (const [x, z] of [[-43.8, -67.6], [43.8, -67.6], [-43.8, -16.4], [43.8, -16.4]]) dome(p, x, z, DECK, 0.55);
  // short vent pipes along the courts
  for (const z of [-67.6, -16]) for (let i = 0; i < 10; i++) for (const s of [-1, 1]) p.lathe('metal#8a8d8a', [[0.11, DECK], [0.11, DECK + 0.45], [0.2, DECK + 0.47], [0.2, DECK + 0.55], [0, DECK + 0.62]], s * (20.8 + i * 2.05), z, 10);
  // hatches in the slope at the back and lift heads by the hall
  const lift = (z: number) => e + ((z - B) / (C - B)) * (r - e);
  for (const x of [-41.6, -35.2, -28.8, -12.4, 12.4, 28.8, 35.2, 41.6]) p.box(DARK, x - 0.4, x + 0.4, lift(-77.4) - 0.2, lift(-76.4) + 0.16, -77.4, -76.5, true);
  for (const x of [-14.85, 14.45]) {
    p.box('seam#7d7570', x - 1.05, x + 1.05, DECK, 34.2, -21.55, -18.7, true);
    p.box(DARK, x - 1.15, x + 1.15, 34.2, 34.32, -21.65, -18.6, true);
  }
  for (const [x, z, w, h] of [[17, -10.6, 1.6, 1.3], [-13.3, -64.4, 1.2, 1.1], [6.9, -54.2, 1.9, 1.4], [18.6, -66.8, 1.1, 0.9], [-14.2, -67, 0.9, 0.9], [8, -70.8, 0.5, 2.2], [10.2, -24, 1.2, 1]]) { p.box('metal#9ea3a2', x - w / 2, x + w / 2, DECK, DECK + h, z - w / 2, z + w / 2, true); p.box('#7e8382', x - w / 2 - 0.05, x + w / 2 + 0.05, DECK + h, DECK + h + 0.07, z - w / 2 - 0.05, z + w / 2 + 0.05, true); }
  p.plant(-2.5, -52.7, DECK, 10.6, 2.3, 0, 7, 2, 1.7);
  p.plant(6, -52.9, DECK, 4.8, 1.8, 0, 3, 1, 1.3);
  return p;
}

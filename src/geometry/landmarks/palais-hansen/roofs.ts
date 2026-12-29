import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { GLASS, hoop, IRON, L, LEAD, once, rnd, sash, SHEET, SLATE, STONE } from './members';
import { HALF, INNER, OUTER, REAR } from './fronts';

/**
 * Roofs, domes and courts. Shapes and heights from the city's roof model, glass strips, terraces and huts from its orthophoto of 2025.
 * No free photograph shows the walls of the courts; they are drawn plain.
 */

const DECK = 29.65;
const LOW = 26.05;
const COURT = '#e2d3b0';
const GRAVEL = '#b8ad98';
const rect = (x0: number, x1: number, z0: number, z1: number): Pt2[] => [[Math.min(x0, x1), z1], [Math.max(x0, x1), z1], [Math.max(x0, x1), z0], [Math.min(x0, x1), z0]];
const lid = (p: Part, m: Mat, ring: Pt2[], y: number, holes: Pt2[][] = []) => p.volume(ring, y, y, m, null, holes);

/** sloping side of a roof from the gutter a–b up to the edge c–d (d over a), with a strip of glass between the parts t0 and t1 of its height */
function slope(p: Part, a: V3, b: V3, c: V3, d: V3, t0: number, t1: number, open: [number, number]) {
  const at = (u: number, t: number, up = 0): V3 => { const [q, r] = [0, 1].map((k) => (k ? [d, c] : [a, b])).map(([s, e]) => s.map((v, i) => v + (e[i] - v) * u)); return [0, 1, 2].map((i) => q[i] + (r[i] - q[i]) * t + (i === 1 ? up : 0)) as V3; };
  const patch = (m: Mat, u0: number, u1: number, v0: number, v1: number, up = 0, light = 1) => p.quad(m, at(u0, v0, up), at(u1, v0, up), at(u1, v1, up), at(u0, v1, up), light);
  patch(SHEET, 0, 1, 0, t0); patch(SHEET, 0, 1, t1, 1);
  patch(SHEET, 0, open[0], t0, t1); patch(SHEET, open[1], 1, t0, t1);
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]) * (open[1] - open[0]);
  const n = Math.round(len / 1.95);
  const w = (open[1] - open[0]) / n;
  patch('#7d8785', open[0], open[1], t0, t1, -0.04);
  for (let i = 0; i < n; i++) {
    const u = open[0] + i * w;
    const m: Mat = rnd(i, len) < 0.3 ? 'sky#5d6d74' : 'sky#a5bfc0';
    patch(m, u + w * 0.05, u + w * 0.95, t0 + 0.012, t1 - 0.012, 0.05, 0.94 + 0.12 * rnd(i, 3));
    patch('#dde1df', u - w * 0.025, u + w * 0.025, t0, t1, 0.09);
  }
  patch('#dde1df', open[1] - w * 0.025, open[1] + w * 0.025, t0, t1, 0.09);
  // gutter
  p.limb(LEAD, at(0, 0, 0.05), at(1, 0, 0.05), 0.07, 0.07, 5);
}

/** eight-sided dome with ribs, round lights in its slanting faces and a spike */
function dome(): Part {
  return once('dome', (p) => {
    const rows: Pt2[] = [[1, 29.95], [1.0, 30.7], [0.985, 31.5], [0.94, 32.3], [0.86, 33.1], [0.745, 33.8], [0.59, 34.45], [0.4, 34.98], [0.2, 35.3], [0.05, 35.42]];
    const [h, k] = [3.3, 1.72];
    const plan: Pt2[] = [[-k, h], [k, h], [h, k], [h, -k], [k, -h], [-k, -h], [-h, -k], [-h, k]];
    const at = (i: number, [s, y]: Pt2, o = 0): V3 => { const [x, z] = plan[i % 8]; return [x * (s + o), y, z * (s + o)]; };
    p.curve(() => { for (let i = 0; i < 8; i++) for (let j = 0; j + 1 < rows.length; j++) p.quad(SLATE, at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j + 1]), at(i, rows[j + 1])); });
    // ribs: raised strips along the edges
    for (let i = 0; i < 8; i++) for (let j = 0; j + 2 < rows.length; j++) {
      const [a, b, o] = [at(i, rows[j]), at(i, rows[j + 1]), 0.05];
      const [x, z] = plan[i];
      const d = Math.hypot(x, z);
      const [tx, tz] = [(z / d) * 0.13, (-x / d) * 0.13];
      const out = (v: V3, k: number, e: number): V3 => [v[0] + tx * k + (x / d) * e, v[1] + e, v[2] + tz * k + (z / d) * e];
      p.quad('#8f9391', out(a, -1, -0.02), out(a, 0, o * 2), out(b, 0, o * 2), out(b, -1, -0.02));
      p.quad('#8f9391', out(a, 0, o * 2), out(a, 1, -0.02), out(b, 1, -0.02), out(b, 0, o * 2), 0.95);
    }
    p.run(plan.map(([x, z]): Pt2 => [x * 1.0, z * 1.0]).reverse().reverse(), [[0.16, 29.9], [0.16, 30.08], [0.04, 30.2]], LEAD, true);
    // bull's eyes
    for (const i of [1, 3, 5, 7]) {
      const [a, b] = [plan[i], plan[(i + 1) % 8]];
      const [mx, mz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const q = new Part();
      hoop(q, '#7e8482', 0, 0, 0.36, 0.52, -0.3, 0.24, 12);
      hoop(q, 'sky#33424a', 0, 0, 0, 0.37, 0.2, 0.21, 10);
      p.add(q, mx * 0.95, 32.2, mz * 0.95, Math.atan2(mx, mz));
    }
    p.lathe('metal#8f9694', [[0.34, 35.3], [0.36, 35.44], [0.16, 35.56], [0.12, 35.8], [0.3, 35.98], [0.32, 36.1], [0.14, 36.28], [0.05, 36.5], [0.03, 37.3], [0, 38.3]], 0, 0, 7);
  });
}

/** plain wall of a court with rows of windows */
function courtWall(q: Part, l: number, y0: number, y1: number, rows: Pt2[]) {
  const n = Math.max(1, Math.round((l - 0.6) / 3.2));
  const xs = Array.from({ length: n }, (_, i) => 0.3 + ((i + 0.5) * (l - 0.6)) / n);
  const list = rows.filter(([a, b]) => a > y0 && b < y1);
  let from = y0;
  list.forEach(([lo, hi], j) => {
    const to = j + 1 < list.length ? (hi + list[j + 1][0]) / 2 : y1;
    const wins = xs.map((x): Win => ({ x, w: 1.15, lo, hi }));
    q.wall(COURT, 0, l, from, to, wins, 0, 0.24);
    for (const o of wins) { sash(q, o, -0.2); q.box(STONE, o.x - 0.7, o.x + 0.7, lo - 0.1, lo, 0, 0.1); }
    from = to;
  });
  q.box(STONE, 0, l, y1 - 0.4, y1 + 0.18, -0.25, 0.2);
}
const ROWS: Pt2[] = [[9.25, 11.6], [14.1, 16.4], [18.7, 20.8], [23.2, 25.3], [26.9, 28.6]];
function court(p: Part, ring: Pt2[], floor: number, top: number, rows = ROWS) {
  // seen from inside, so the ring runs the other way round
  const r = [...ring].reverse();
  r.forEach((a, i) => p.on(a, r[(i + 1) % r.length], (q, l) => courtWall(q, l, floor, top, rows)));
  lid(p, 'seam#8b908e', ring, floor);
}

/** bar on the roof: glass all round under a sheet roof */
function pavilion(p: Part, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) {
  const ring = rect(x0, x1, z0, z1);
  ring.forEach((a, i) => p.on(a, ring[(i + 1) % 4], (q, l) => {
    const n = Math.max(1, Math.round(l / 2.1));
    q.flat('#8d9290', 0, l, y0, y0 + 0.12, 0);
    for (let k = 0; k < n; k++) q.pane({ x: ((k + 0.5) * l) / n, w: l / n - 0.06, lo: y0 + 0.12, hi: y1 - 0.25 }, 0, '#6d7371', 1, 1, 0.07, GLASS);
    q.flat('#8d9290', 0, l, y1 - 0.25, y1, 0.01);
  }));
  p.volume(rect(x0 - 0.35, x1 + 0.35, z0 - 0.3, z1 + 0.3), y1 - 0.12, y1, SHEET, '#a5aaa8');
}

/** long box with clipped green */
function hedge(p: Part, x: number, z: number, y: number, w: number, d: number) {
  p.box('#8a7358', x - w / 2, x + w / 2, y, y + 0.5, z - d / 2, z + d / 2, true);
  // clipped, but not evenly: the upper edge rises and falls
  const [long, half] = [Math.max(w, d), Math.min(w, d) / 2 - 0.06];
  const n = Math.max(2, Math.round(long / 0.7));
  const at = (i: number, side: number, up: number): V3 => { const t = (i / n - 0.5) * (long - 0.15); const k = half * (1 - 0.25 * up - 0.2 * rnd(i, side + z)); const h = y + 0.45 + up * (0.75 + 0.3 * rnd(i * 3, side + x)); return w > d ? [x + t, h, z + side * k] : [x + side * k, h, z - t]; };
  for (let i = 0; i < n; i++) {
    const m = i % 2 ? '#64794a' : '#728551';
    p.quad(m, at(i, 1, 0), at(i + 1, 1, 0), at(i + 1, 1, 1), at(i, 1, 1));
    p.quad(m, at(i + 1, -1, 0), at(i, -1, 0), at(i, -1, 1), at(i + 1, -1, 1), 0.9);
    p.quad(m, at(i, 1, 1), at(i + 1, 1, 1), at(i + 1, -1, 1), at(i, -1, 1), 1.08);
  }
  for (const [i, s] of [[0, -1], [n, 1]]) p.quad('#6b7f4d', at(i, -s, 0), at(i, s, 0), at(i, s, 1), at(i, -s, 1));
}

export function roofs(): Part {
  const p = new Part();
  // ---- wings
  for (const s of [1, -1]) {
    const f = (x: number, y: number, z: number): V3 => [s * x, y, z];
    const [e, o, i] = [23.34, HALF + 0.82, 45.0];
    const [zf, zr] = [0.82, REAR - 0.82];
    const sides: [V3, V3, V3, V3, [number, number]][] = [
      [f(OUTER, e, zf), f(o, e, zf), f(i, LOW + 0.05, -6.5), f(OUTER, LOW + 0.05, -6.5), [0.03, 0.9]],
      [f(o, e, zf), f(o, e, zr), f(i, LOW + 0.05, -40.2), f(i, LOW + 0.05, -6.5), [0.05, 0.95]],
      [f(o, e, zr), f(OUTER, e, zr), f(OUTER, LOW + 0.05, -40.2), f(i, LOW + 0.05, -40.2), [0.1, 0.97]],
    ];
    for (const [a, b, c, d, [u, v]] of sides) if (s > 0) slope(p, a, b, c, d, 0.16, 0.46, [u, v]); else slope(p, b, a, d, c, 0.16, 0.46, [1 - v, 1 - u]);
    // ridge
    for (const [a, b] of [[f(OUTER, LOW + 0.08, -6.5), f(i, LOW + 0.08, -6.5)], [f(i, LOW + 0.08, -6.5), f(i, LOW + 0.08, -40.2)], [f(i, LOW + 0.08, -40.2), f(OUTER, LOW + 0.08, -40.2)], [f(o, e + 0.04, zf), f(i, LOW + 0.08, -6.5)], [f(o, e + 0.04, zr), f(i, LOW + 0.08, -40.2)]]) p.limb('#c3c7c5', a, b, 0.07, 0.07, 5);
    const hole = rect(s * 28.4, s * 37.9, -32.1, -14.5);
    lid(p, GRAVEL, rect(s * OUTER, s * i, -40.2, -6.5), LOW, [hole]);
    court(p, hole, s > 0 ? 6.6 : 4.8, LOW, ROWS.slice(1));
    // glass roof in the court
    p.volume(rect(s * 31.8, s * 34.6, -29, -18), s > 0 ? 6.6 : 4.8, s > 0 ? 7.3 : 5.5, 'sky#87a0a6', '#7b8583');
    // terraces: huts, hedges, a white awning at the rear left
    for (const z of [-9.25, -37.2]) {
      p.volume(rect(s * 31.2, s * 34.2, z - 2.7, z + 2.7), LOW, 26.98, SHEET, '#c4c0b4');
      hedge(p, s * 29.9, z, LOW, 0.8, 4.2);
      hedge(p, s * 42.4, z, LOW, 0.8, 4.2);
      p.volume(rect(s * 35.2, s * 40.2, z - 2.4, z + 2.4), LOW, LOW + 0.1, '#a5835c', '#8a6c4a');
      if (z > -20) continue;
      p.box('#7b5d40', s * 37.5 - 0.8, s * 37.5 + 0.8, LOW + 0.72, LOW + 0.78, z - 0.45, z + 0.45, true);
      for (const [u, w] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) p.box('#6a5038', s * 37.5 + u - 0.03, s * 37.5 + u + 0.03, LOW + 0.1, LOW + 0.72, z + w - 0.03, z + w + 0.03, true);
      for (const w of [-0.85, 0.85]) p.box('#6a5038', s * 37.5 - 0.8, s * 37.5 + 0.8, LOW + 0.45, LOW + 0.52, z + w - 0.18, z + w + 0.18, true);
    }
    p.volume(rect(s * 38.2, s * 41.7, -32, -14), LOW, LOW + 0.45, SHEET, '#a8aca9');
    p.volume(rect(s * 42.1, s * 44.2, -27, -18.5), LOW, LOW + 0.9, SHEET, '#b0b3b0');
    // wall of the higher middle over the wing
    p.on(s > 0 ? [OUTER, -7.2] : [-OUTER, REAR + 7.2], s > 0 ? [OUTER, REAR + 7.2] : [-OUTER, -7.2], (q, l) => {
      const n = 9;
      const wins = Array.from({ length: n }, (_, k): Win => ({ x: ((k + 0.5) * l) / n, w: 1.1, lo: 26.9, hi: 28.7 }));
      q.wall(COURT, 0, l, LOW - 0.1, DECK + 0.1, wins, 0, 0.24);
      for (const w of wins) { sash(q, w, -0.2); q.box(STONE, w.x - 0.66, w.x + 0.66, 26.8, 26.9, 0, 0.09); }
      q.box(STONE, 0, l, DECK - 0.25, DECK + 0.3, -0.3, 0.22, true);
      // railing of the terrace above
      q.detail(0.05, () => { q.box(IRON, 0, l, DECK + 1.05, DECK + 1.1, -0.14, -0.09, true); for (let k = 0; k <= 20; k++) q.box(IRON, (k * l) / 20 - 0.02, (k * l) / 20 + 0.02, DECK + 0.3, DECK + 1.05, -0.13, -0.09, true); });
    });
  }
  // awning
  p.parasol(-37.3, -37.2, LOW, 5.6, 4.9, 0, '#f0efe9');
  // ---- middle
  const w = INNER + 0.45;
  slope(p, [-w, 27.88, 1.5], [w, 27.88, 1.5], [w, DECK + 0.02, -3.4], [-w, DECK + 0.02, -3.4], 0.3, 0.84, [0.05, 0.95]);
  slope(p, [w, 27.88, REAR - 1.5], [-w, 27.88, REAR - 1.5], [-w, DECK + 0.02, REAR + 3.4], [w, DECK + 0.02, REAR + 3.4], 0.3, 0.84, [0.05, 0.95]);
  // upper face of the cornice beside the towers' attics
  for (const s of [-1, 1]) for (const [a, b] of [[-7.2, 1.86], [REAR - 1.86, REAR + 7.2]]) lid(p, LEAD, rect(s * (INNER - 0.4), s * (OUTER + 1.05), a, b), L.crown + 0.015);
  const hole = rect(-8.7, 8.7, -32.1, -14.1);
  lid(p, GRAVEL, rect(-OUTER + 0.1, OUTER - 0.1, REAR + 3.4, -3.4), DECK, [hole]);
  court(p, hole, 7.1, DECK);
  p.volume(rect(-3, 3, -32, -20.2), 7.1, 7.9, 'sky#7f979d', '#7b8583');
  hedge(p, 0, -14.9, 7.1, 14, 0.9);
  for (const s of [-1, 1]) {
    pavilion(p, s * 15.1 < s * 18.8 && s > 0 ? 15.1 : -18.8, s > 0 ? 18.8 : -15.1, -31.4, -15.1, DECK, 32.07);
    pavilion(p, s > 0 ? 18.85 : -22, s > 0 ? 22 : -18.85, -27.2, -19, DECK, 31.42);
    for (const z of [-10, -36.8]) {
      p.volume(rect(s * 12, s * 14.6, z - 1.9, z + 1.9), DECK, DECK + 0.85, '#d5d7d3', '#c2c4c0');
      p.box('#8d9290', s * 13.3 - 0.75, s * 13.3 + 0.75, DECK + 0.85, DECK + 1.15, z - 1.1, z + 1.1, true);
    }
    for (const z of [-5.5, -41.2]) for (const x of [6.8, 10.6]) { p.box('#9da29f', s * x - 0.35, s * x + 0.35, DECK, DECK + 0.7, z - 0.35, z + 0.35, true); p.lathe('#7f8583', [[0.22, DECK + 0.7], [0.22, DECK + 1.0], [0.3, DECK + 1.02], [0, DECK + 1.14]], s * x, z, 8); }
    hedge(p, s * 23.6, -34.5, DECK, 0.8, 5.5);
    hedge(p, s * 23.6, -15.8, DECK, 0.8, 5.5);
    lid(p, '#7f9159', rect(s * 19.2, s * 23.1, -38.4, -28), DECK + 0.03);
    p.parasol(s * 20.8, -30.4, DECK, 3.4, 3.2, 0, '#efeee8');
  }
  // ---- domes
  for (const [x, z] of [[-20.75, -3.15], [20.6, -3.15], [20.75, REAR + 3.15], [-20.6, REAR + 3.15]]) p.add(dome(), x, 0, z);
  return p;
}

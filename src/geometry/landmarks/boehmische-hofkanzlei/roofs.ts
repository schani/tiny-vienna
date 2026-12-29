import type { Pt2 } from '../../../types';
import { Part, type V3 } from '../../heroes/iconicKit';
import { roofAt } from '../../heroes/palaceKit';
import { FOOT, LEAD, sash, SHEET, TILE, TRIM } from './parts';
import { COURTS, DECK, EASTWARD, FLATS, INNER, NORTH, OUTER, SHAFT, STANDS, VASES, WESTWARD, YARD } from './plan';

/** Roofs after the laser survey and the aerial photograph of 2024: dark tiles outside, red ones round the courts, terraces of sheet with the cooling plant between them. */
const RED = 'tile#995c45';
const COPPER = '#7fb49b';
const ALL = [...OUTER, ...INNER, ...FLATS];

export function roofs(p: Part) {
  p.faces(OUTER, () => TILE, Infinity, SHEET);
  p.faces(INNER, () => RED, Infinity, SHEET);
  p.faces(FLATS, () => SHEET, Infinity, SHEET);
  for (const [a, b, y] of STANDS) { const f: V3[] = [[a[0], y, a[1]], [b[0], y, b[1]], [b[0], b[2], b[1]], [a[0], a[2], a[1]]]; p.quad(SHEET, f[0], f[1], f[2], f[3]); p.quad(SHEET, f[1], f[0], f[3], f[2]); }
  // tiles laid over the hips, valleys of sheet
  const seam = (a: V3, b: V3, m: string, r: number) => p.limb(m, [a[0], a[2] + r * 0.35, a[1]], [b[0], b[2] + r * 0.35, b[1]], r, r, 7);
  p.curve(() => { for (const f of OUTER) if (f.length > 3) seam(f[1], f[2], '#74402f', 0.11); });
  for (const f of INNER) for (let i = 0; i < f.length; i++) { const [a, b] = [f[i], f[(i + 1) % f.length]]; if (Math.min(a[2], b[2]) < YARD + 0.1 && Math.max(a[2], b[2]) > YARD + 1) seam(a, b, LEAD, 0.07); }
  const rim = (o: V3[], m: string) => { for (let i = 0; i + 1 < o.length; i++) seam(o[i], o[i + 1], m, 0.09); };
  rim([OUTER[1][2], OUTER[4][3], OUTER[3][3], OUTER[2][3]], LEAD);
  rim([OUTER[0][3], OUTER[0][2]], LEAD);
  for (const [x, z, y] of VASES) vase(p, x, z, y);
  walk(p);
  chimneys(p);
  plant(p);
  panels(p);
  shaft(p);
}

/** copper vase with a flame on a sheet block, at the four corners of the terrace */
function vase(p: Part, x: number, z: number, y: number) {
  p.box(LEAD, x - 0.36, x + 0.36, y - 0.6, y + 0.35, z - 0.36, z + 0.36, true);
  p.lathe(COPPER, [[0.34, 0.35], [0.36, 0.42], [0.2, 0.5], [0.12, 0.62], [0.15, 0.7], [0.12, 0.76], [0.2, 0.86], [0.36, 1.05], [0.42, 1.24], [0.38, 1.38], [0.24, 1.5], [0.2, 1.56], [0.3, 1.62], [0.3, 1.68], [0.17, 1.76], [0.12, 1.86], [0.17, 1.96], [0.15, 2.08], [0.06, 2.24], [0, 2.3]].map(([r, h]): Pt2 => [r, y + h]), x, z, 16);
  p.curve(() => { for (const s of [-1, 1]) { const o: V3[] = [[0.38, 1.32, 0], [0.56, 1.3, 0], [0.6, 1.14, 0], [0.48, 1.02, 0], [0.34, 1.04, 0]].map(([u, v]): V3 => [x + s * u, y + v, z]); for (let i = 0; i < 4; i++) p.limb(COPPER, o[i], o[i + 1], 0.045, 0.045, 6); } });
}

/** railing of the maintenance way along the ridge, lightning rods */
function walk(p: Part) {
  const [w, n] = [OUTER[4][2], OUTER[4][3]];
  const steel = 'metal#a3a7a8';
  p.detail(0.04, () => {
    for (const [a, b] of [[w, n], [n, OUTER[2][2]]]) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const k = Math.round(l / 2.2);
      const at = (i: number, h: number): V3 => [a[0] + ((b[0] - a[0]) * (i + 0.5)) / (k + 1) + 0.25, DECK + h, a[1] + ((b[1] - a[1]) * (i + 0.5)) / (k + 1) + 0.25];
      for (let i = 0; i <= k; i++) { p.limb(steel, at(i, 0), at(i, 1.05), 0.02, 0.02, 5); if (i < k) for (const h of [0.55, 1.05]) p.limb(steel, at(i, h), at(i + 1, h), 0.018, 0.018, 5); }
    }
    for (const [x, z] of [[8.4, -620], [18, -613.5], [27.4, -607.4], [37, -601.3], [46.6, -595], [58.5, -596], [64, -604.6], [26, -645.4], [40, -636.8], [55, -627.5], [3.5, -637], [9, -645.6]]) { const y = roofAt(ALL, x, z); p.limb(steel, [x, y - 0.05, z], [x, y + 2.1, z], 0.012, 0.006, 5); }
  });
}

/** chimney blocks where the aerial photograph shows them */
function chimneys(p: Part) {
  const row = (x: number, z: number, w: number, pots: number) => {
    const y = roofAt(ALL, x, z);
    const [h, ry] = [Math.max(y + 1.3, 22.4), Math.atan2(-0.519, 0.855)];
    const q = new Part();
    q.box('#d8cfc0', -w / 2, w / 2, y - 0.8, h, -0.32, 0.32, true);
    q.box('#b9b4a9', -w / 2 - 0.06, w / 2 + 0.06, h, h + 0.1, -0.38, 0.38, true);
    for (let i = 0; i < pots; i++) { const u = -w / 2 + ((i + 0.5) * w) / pots; q.box('#8a4a37', u - 0.14, u + 0.14, h + 0.1, h + 0.42, -0.14, 0.14); q.box('#7a3f30', u - 0.19, u + 0.19, h + 0.42, h + 0.48, -0.2, 0.2, true); }
    p.add(q, x, 0, z, -ry);
  };
  for (const [x, z, w, n] of [[9.5, -622.2, 1.1, 2], [12.4, -620.2, 1.1, 2], [17.2, -617.2, 1.3, 2], [21, -614.8, 1.3, 2], [29.4, -607, 1.6, 3], [34, -604.2, 2, 3], [39.3, -600.4, 1.4, 2], [45.2, -596.7, 1.6, 3], [30.2, -611.5, 1, 2], [31.4, -622.3, 1.1, 2], [6, -633.5, 1.2, 2], [11, -639.2, 1.2, 2], [36.8, -633, 1.8, 3], [64.4, -606.8, 1.2, 2], [60.2, -600.2, 1.3, 2]] as const) row(x, z, w, n);
}

/** fans and boxes of the cooling plant, hatches, all on the terraces */
function plant(p: Part) {
  const ry = Math.atan2(-0.519, 0.855);
  for (const [x, z, w, d, c, r, h] of [[18.2, -646.8, 3.6, 2.6, 2, 2, 1.5], [40.6, -630.8 - 1.4, 0.01, 0.01, 1, 1, 0.3], [43.5, -629.4, 7.6, 1.7, 5, 1, 1.4], [58.3, -619.4, 1.9, 1.5, 1, 1, 1.5], [60.6, -617.9, 1.9, 1.5, 1, 1, 1.5], [62.8, -616.6, 1.9, 1.5, 1, 1, 1.5], [60.2, -621.4, 1.6, 1.2, 1, 1, 1.4], [3.4, -630.4, 2, 1.4, 1, 1, 1.3], [7, -634.8, 2.2, 1.5, 1, 1, 1.3]] as const) if (w > 0.1) p.plant(x, z, DECK - 0.02, w, d, -ry, c, r, h);
  for (const [x, z, w, d] of [[25.6, -645, 1.4, 0.9], [31, -640.8, 1.2, 1.2], [36.6, -637.6, 1.6, 1], [48.6, -629, 1.2, 0.8], [66, -616, 1.2, 0.9], [10.5, -644, 1.2, 1.6]]) { const q = new Part(); q.box(TRIM, -w / 2, w / 2, 0, 0.45, -d / 2, d / 2, true); q.box('#39444a', -w / 2 + 0.1, w / 2 - 0.1, 0.45, 0.48, -d / 2 + 0.1, d / 2 - 0.1); p.add(q, x, DECK, z, -ry); }
}

/** dark solar panels a hand's breadth over the tiles of the inner slopes */
function panels(p: Part) {
  const put = (f: V3[], s0: number, s1: number, t0: number, t1: number, cols: number, rows: number) => {
    // f runs along the eaves first, then up; s and t are shares of the slope
    const at = (s: number, t: number, h: number): V3 => { const l = [0, 1, 2].map((k) => f[0][k] + (f[1][k] - f[0][k]) * s); const u = [0, 1, 2].map((k) => f[3][k] + (f[2][k] - f[3][k]) * s); const [x, z] = [l[0] + (u[0] - l[0]) * t, l[1] + (u[1] - l[1]) * t]; return [x, roofAt(INNER, x, z) + h, z]; };
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const [a, b, c, d] = [s0 + ((s1 - s0) * (i + 0.03)) / cols, s0 + ((s1 - s0) * (i + 0.97)) / cols, t0 + ((t1 - t0) * (j + 0.03)) / rows, t0 + ((t1 - t0) * (j + 0.97)) / rows];
      const q = [at(a, c, 0.16), at(b, c, 0.16), at(b, d, 0.16), at(a, d, 0.16)];
      const nrm = (q[1][0] - q[0][0]) * (q[3][2] - q[0][2]) - (q[1][2] - q[0][2]) * (q[3][0] - q[0][0]);
      if (nrm < 0) p.quad('sky#1f2a35', q[0], q[1], q[2], q[3]); else p.quad('sky#1f2a35', q[1], q[0], q[3], q[2]);
    }
  };
  put(WESTWARD, 0.22, 0.78, 0.18, 0.82, 9, 5);
  put(EASTWARD, 0.2, 0.75, 0.25, 0.85, 8, 4);
  put(NORTH, 0.05, 0.42, 0.35, 0.85, 7, 3);
  put(NORTH, 0.55, 0.92, 0.25, 0.85, 7, 3);
}

/** light shaft between the wings, closed with a grid */
function shaft(p: Part) {
  const y = 22.6;
  p.volume(SHAFT, 17, y, '#23272a', SHEET, []);
  const n = 7;
  p.detail(0.06, () => { for (let i = 0; i <= n; i++) { const t = i / n; const f = (a: Pt2, b: Pt2): V3 => [a[0] + (b[0] - a[0]) * t, y + 0.03, a[1] + (b[1] - a[1]) * t]; p.limb('#8b9092', f(SHAFT[0], SHAFT[1]), f(SHAFT[3], SHAFT[2]), 0.03, 0.03, 4); } });
}

/** plain fronts round a court: four storeys of casements, half-round stair turret on one side */
export function yards(p: Part) {
  const WALL = '#ded8cb';
  COURTS.forEach((ring, c) => {
    const r = ring;
    r.forEach((a, i) => {
      const b = r[(i + 1) % 4];
      p.on(a, b, (q, len) => {
        const n = Math.round(len / 3);
        const xs = Array.from({ length: n }, (_, k) => ((k + 0.5) * len) / n);
        const turret = c === 0 ? i === 0 : i === 1;
        const rows = [[0.9, 2.3], [3.75, 5.6], [7.75, 10.3], [12.6, 14.2]].map(([lo, hi]) => xs.map((x) => ({ x, w: 1.2, lo, hi })));
        const gate = c === i % 2 && !turret;
        if (gate) rows[0] = rows[0].map((w, k) => (k === n >> 1 ? { x: w.x, w: 2.6, lo: FOOT, hi: 3.2 } : w));
        rows.forEach((w, k) => {
          const [y0, y1] = [[FOOT, 3.4], [3.4, 6.7], [6.7, 11.6], [11.6, YARD + 0.1]][k];
          q.wall(WALL, 0, len, y0, y1, w, 0, 0.26);
          for (const o of w) { if (o.w > 2) { q.box('#3c2a20', o.x - 1.3, o.x + 1.3, FOOT, 3.2, -0.3, -0.22); for (const s of [-1, 1]) for (const [u, v] of [[0.2, 1.3], [1.45, 3]]) q.box('#4b352a', o.x + s * 0.65 - 0.5, o.x + s * 0.65 + 0.5, u, v, -0.22, -0.17); continue; } q.surround('#e7e3d8', o, 0, 0.16, 0.05, 0.1); if (k) sash(q, o, -0.22, o.lo + (o.hi - o.lo) * 0.66); else q.pane(o, -0.22, '#e7e3d8', 2, 2, 0.07); }
        });
        q.box('#c9c3b6', 0, len, FOOT, 0.6, 0, 0.06);
        for (const y of [3.4, 6.7]) q.box('#e7e3d8', 0, len, y - 0.09, y + 0.09, 0, 0.09);
        q.run([[0, 0], [len, 0]], [[0, 15.2], [0.06, 15.25], [0.1, 15.4], [0.26, 15.46], [0.3, 15.62], [0.36, 15.66]], '#e7e3d8');
        q.run([[0, 0], [len, 0]], [[0.38, 15.6], [0.48, 15.62], [0.5, 15.74], [0.3, 15.82], [0, 15.95]], LEAD);
        if (!turret) return;
        const x = len / 2;
        q.curve(() => q.lathe(WALL, [[1.75, FOOT], [1.75, 15.3], [1.9, 15.4], [1.95, 15.6]], x, 0, 24, 0, Math.PI));
        q.lathe(SHEET, [[2.05, 15.6], [2.05, 15.68], [1, 16.5], [0, 17.1]], x, 0, 24, 0, Math.PI);
        for (const y of [2.4, 5.2, 8.6, 11.8]) for (const g of [-0.62, 0.62]) { const w = new Part(); w.box('#e7e3d8', -0.5, 0.5, y - 0.1, y + 1.7, -0.1, 0.05); w.pane({ x: 0, w: 0.8, lo: y, hi: y + 1.6 }, 0.052, '#cfcabd', 2, 2, 0.06); q.add(w, x + Math.sin(g) * 1.72, 0, Math.cos(g) * 1.72, g); }
      });
    });
  });
}

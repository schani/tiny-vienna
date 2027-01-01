import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { court, plainRows } from '../../heroes/palaceKit';
import { COURT, E, FRAME, LEAD, PALE, SASH, TILE, TRIM, W, WALL } from './plan';

/** The armoury behind its front: long plain walls to the Färbergasse, four tiled wings round the yard, a low building at the end of it. */

/** street wall; windows as on a photograph of the 1930s: tall ones below near the square, small ones farther on */
function street(p: Part, a: Pt2, b: Pt2, first: boolean) {
  p.on(a, b, (q, l) => {
    const n = Math.round(l / 3.25);
    const xs = Array.from({ length: n }, (_, i) => ((i + 0.5) * l) / n);
    const low = xs.map((x, i): Win => (first && i < 5 ? { x, w: 1.1, lo: 1.25, hi: 3.6 } : i % 5 === 3 ? { x, w: 1.2, lo: 0.2, hi: 2.7 } : { x, w: 0.95, lo: 2.35, hi: 3.55 }));
    q.wall(PALE, 0, l, 0.2, 4.97, low, 0, 0.24);
    low.forEach((w) => {
      if (w.lo < 1) { q.box('#5b4a3a', w.x - 0.6, w.x + 0.6, 0.2, 2.7, -0.24, -0.16); q.box('#4b3c2f', w.x - 0.02, w.x + 0.02, 0.2, 2.7, -0.16, -0.14); for (const s of [-1, 1]) for (const [u, v] of [[0.4, 1.3], [1.5, 2.55]]) q.box('#6b5846', w.x + s * 0.3 - 0.2, w.x + s * 0.3 + 0.2, u, v, -0.16, -0.13); } else {
        q.pane(w, -0.16, SASH, 2, w.lo < 2 ? 4 : 2, 0.07);
        if (w.lo > 2) for (let k = 0; k < 6; k++) q.limb('#4c5052', [w.x - 0.4 + k * 0.16, w.lo, -0.05], [w.x - 0.4 + k * 0.16, w.hi, -0.05], 0.012, 0.012, 4);
      }
      q.surround(FRAME, w, 0, 0.13, 0.04, w.lo < 1 ? 0 : 0.1);
    });
    let x = 0;
    for (const w of [...low.filter((o) => o.lo < 1), { x: l + 1, w: 2 }]) { q.box(TRIM, x, w.x - w.w / 2, 0.2, 0.85, 0, 0.06); x = w.x + w.w / 2; }
    for (const [lo, hi, y0, y1] of [[5.28, 7.15, 4.97, 8.5], [10.0, 11.95, 8.5, 15.3]]) {
      const wins = xs.map((x): Win => ({ x, w: 1.15, lo, hi }));
      q.wall(WALL, 0, l, y0, y1, wins, 0, 0.22);
      for (const w of wins) { q.pane(w, -0.14, SASH, 2, 3, 0.07); q.surround(FRAME, w, 0, 0.16, 0.05, 0.12); }
    }
  });
}

function roof(p: Part) {
  const O: Pt2[] = [[7.78, -1.4], [7.88, -42.2], [6.66, -68.7], [-26.7, -66.9], [-25.85, -1.4]];
  const R: Pt2[] = [[2.2, -4.8], [2.2, -42], [1.05, -62.3], [-20.45, -61.5], [-19.9, -4.8]];
  const I: Pt2[] = [[-2.62, -8.75], [-2.97, -56.1], [-15.05, -55.4], [-14.1, -8.75]];
  const [e, r, c] = [15.75, 21.3, 16.2];
  const v = (q: Pt2, y: number): V3 => [q[0], q[1], y];
  const list: V3[][] = [
    [[-22.6, -1.4, 18.3], [4.95, -1.4, 18.3], v(R[0], r), v(R[4], r)],
    [v(R[0], r), [4.95, -1.4, 18.3], v(O[0], e), v(O[1], e), v(R[1], r)],
    [v(R[1], r), v(O[1], e), v(O[2], e), v(R[2], r)],
    [v(R[2], r), v(O[2], e), v(O[3], e), v(R[3], r)],
    [v(R[3], r), v(O[3], e), v(O[4], e), [-22.6, -1.4, 18.3], v(R[4], r)],
    [v(R[4], r), v(R[0], r), v(I[0], c), v(I[3], c)],
    [v(R[0], r), v(R[1], r), v([-2.87, -42], c), v(I[0], c)],
    [v(R[1], r), v(R[2], r), v(I[1], c), v([-2.87, -42], c)],
    [v(R[2], r), v(R[3], r), v(I[2], c), v(I[1], c)],
    [v(R[3], r), v(R[4], r), v(I[3], c), v(I[2], c)],
  ];
  p.faces(list, () => TILE, Infinity, '#8a7a68');
  // underside of the eaves, gutters, ridge tiles
  for (const [ring, y] of [[O, e], [I, c]] as Array<[Pt2[], number]>) ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    if (ring === O && i === 4) return;
    p.limb(LEAD, [a[0], y - 0.03, a[1]], [b[0], y - 0.03, b[1]], 0.085, 0.085, 6);
  });
  R.forEach((a, i) => { const b = R[(i + 1) % 5]; p.limb('#a04c35', [a[0], r + 0.02, a[1]], [b[0], r + 0.02, b[1]], 0.13, 0.13, 6); });
  for (const [a, b, ya, yb] of [[R[0], I[0], r, c], [R[4], I[3], r, c], [R[2], I[1], r, c], [R[3], I[2], r, c], [R[2], O[2], r, e], [R[3], O[3], r, e]] as Array<[Pt2, Pt2, number, number]>) p.limb('#a04c35', [a[0], ya, a[1]], [b[0], yb, b[1]], 0.1, 0.1, 5);
  /** light lying in a slope: along z from z0 to z1, between two points (x, y) of its fall */
  const light = (z0: number, z1: number, a: Pt2, b: Pt2, n: number) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const up: Pt2 = [((a[1] - b[1]) / d) * 0.07 * Math.sign(b[0] - a[0]), (Math.abs(b[0] - a[0]) / d) * 0.07];
    const at = (t: number, z: number, k = 1): V3 => [a[0] + (b[0] - a[0]) * t + up[0] * k, a[1] + (b[1] - a[1]) * t + up[1] * k, z];
    p.up('glass#3f4c55', at(0, z0), at(0, z1), at(1, z1));
    p.up('glass#3f4c55', at(0, z0), at(1, z1), at(1, z0));
    for (const t of [0, 1]) p.limb('#8f9698', at(t, z0), at(t, z1), 0.05, 0.05, 5);
    for (let i = 0; i <= n; i++) p.limb('#8f9698', at(0, z0 + ((z1 - z0) * i) / n), at(1, z0 + ((z1 - z0) * i) / n), 0.045, 0.045, 5);
  };
  const east = (x: number): Pt2 => [x, r - ((x - 2.2) * (r - e)) / 5.6];
  for (const [a, b] of [[-15.5, -6.2], [-26, -17], [-37.5, -28], [-64, -45.5]]) light(b, a, east(5.7), east(7.2), Math.round((b - a) / 1.05));
  const inner = (x: number): Pt2 => [x, r - ((-19.9 - x) * (r - c)) / -5.6];
  for (let i = 0; i < 14; i++) { const z = -11.5 - i * 3.1; light(z - 0.6, z + 0.6, inner(-17.0), inner(-15.6), 1); }
  const west = (x: number): Pt2 => [x, r - ((2.2 - x) * (r - c)) / 5.0];
  for (let i = 0; i < 14; i++) if (i % 3 !== 2) { const z = -10.5 - i * 3.3; light(z - 0.45, z + 0.45, west(-1.2), west(-2.1), 1); }
  // gables of the lifts over the yard, chimneys
  for (const [x, s] of [[-14.6, 1], [-2.6, -1]]) { const q = new Part(); q.box('#d9d2c0', -1.5, 1.5, 15, 18.0, -3, 0, true); q.pane({ x: 0, w: 1.6, lo: 16.2, hi: 17.6 }, 0.02, SASH, 2, 1, 0.08); for (const e of [-1, 1]) q.up('seam#a7adab', [e * 1.8, 17.9, 0.3], [e * 1.8, 17.9, -4.4], [0, 19.2, -4.4]); for (const e of [-1, 1]) q.up('seam#a7adab', [e * 1.8, 17.9, 0.3], [0, 19.2, -4.4], [0, 19.2, 0.3]); q.tri('#d9d2c0', [-1.5, 18, 0], [1.5, 18, 0], [0, 19.1, 0]); p.add(q, x, 0, -33.6, s > 0 ? Math.PI / 2 : -Math.PI / 2); }
  for (const [x, z] of [[4.2, -10], [4.0, -21], [4.4, -39], [3.6, -57], [-21.5, -18], [-21.7, -39], [-21.9, -57], [-9, -63.6], [-10.5, -3.3]]) {
    p.box('#c9b99b', x - 0.42, x + 0.42, 17, 22.6, z - 0.7, z + 0.7, true);
    p.box('#a99a82', x - 0.52, x + 0.52, 22.6, 22.78, z - 0.8, z + 0.8, true);
    for (const k of [-0.35, 0.35]) p.lathe('#a5563f', [[0.15, 22.76], [0.12, 23.2], [0, 23.2]], x, z + k, 8);
  }
}

export function wings(p: Part) {
  roof(p);
  street(p, E[0], E[1], true);
  street(p, E[1], E[2], false);
  p.on(E[2], W[0], (q, l) => q.flat(WALL, 0, l, 0.2, 15.6, 0));
  p.on(W[0], W[1], (q, l) => plainRows(q, l, { wall: '#e6dcc4', sash: SASH, rows: [[1.6, 3.4, 1.05], [5.3, 7.1, 1.05], [10, 11.9, 1.05]], top: 15.6, bay: 3.4, trim: '#d3c8b2' }));
  // recess beside the fire station with three small windows
  p.on([-7.05, -0.8], [-6.2, -0.8], (q, l) => { for (const [lo, hi, y0, y1] of [[1.1, 2.6, 0.2, 4.6], [5.6, 6.9, 4.6, 8.5], [9.6, 10.9, 8.5, 17.6]]) { const w: Win = { x: l / 2, w: 0.56, lo, hi }; q.wall(WALL, 0, l, y0, y1, [w], 0, 0.2); q.pane(w, -0.14, '#4a4d4c', 1, 2, 0.05); q.surround(FRAME, w, 0, 0.08, 0.04, 0.08); } });
  // eaves cornice on the street
  p.run([[E[0][0], -2.4], E[0], E[1], E[2], W[0], W[1]], [[0, 14.95], [0.07, 15.0], [0.07, 15.2], [0.14, 15.26], [0.3, 15.42], [0.34, 15.55], [0.5, 15.68], [0.52, 15.74], [0, 15.76]], TRIM);
  p.run([E[0], E[1], E[2]], [[0, 4.45], [0.06, 4.5], [0.08, 4.74], [0.16, 4.8], [0.18, 4.92], [0, 4.97]], PALE);
  court(p, COURT, (q, l) => {
    plainRows(q, l, { wall: '#ece0c4', sash: SASH, rows: [[1.2, 3.3, 1.35], [5.4, 7.2, 1.15], [10, 11.9, 1.15]], top: 16.1, bay: l > 20 ? 3.4 : 3.1, trim: '#d8ccb4', gate: l < 14 ? [l / 2, 3.2, 4.3] : undefined });
    if (l < 14) {
      const x = l / 2, m = 'metal#62696b';
      q.arc('sky#475456', x, 2.7, 0, 1.6, -0.22, -0.2, 0, Math.PI, 20);
      q.box('#90897d', x-1.6, x+1.6, 0.18, 0.26, -0.2, 0.16);
      q.box(m, x-1.6, x+1.6, 2.63, 2.74, -0.2, -0.11);
      for (const s of [-1, 1]) {
        const u = x+s*0.8;
        q.box('#383e40', u-0.8, u+0.8, 0.26, 2.63, -0.25, -0.2);
        for (let j=0; j<8; j++) {
          const a = u-0.79+j*0.198;
          q.box(m, a, a+0.19, 0.28, 2.63, -0.2, -0.16, false, 0.92+0.05*Math.sin(l+j));
        }
        for (const y of [0.36,2.43]) q.box('metal#434749', u-0.79, u+0.79, y, y+0.085, -0.16, -0.13);
        q.box('metal#96978e', x+s*0.1-0.025, x+s*0.1+0.025, 1.1, 1.39, -0.16, -0.08);
      }
    }
  });
  p.volume(COURT, 0.1, 0.24, 'slab#9a968c', null);
  // canteen at the end of the yard, terrace on its roof
  const T: [Pt2, Pt2] = [[-15.2, -47.4], [-2.6, -47.4]];
  p.on(...T, (q, l) => { const wins = Array.from({ length: 5 }, (_, i): Win => ({ x: ((i + 0.5) * l) / 5, w: 2.0, lo: 0.5, hi: 3.4 })); q.wall('#e9e3d5', 0, l, 0.2, 4.9, wins, 0, 0.2); for (const w of wins) q.pane(w, -0.15, '#6c7173', 3, 1, 0.06, '#3d4a4e'); q.box(TRIM, 0, l, 4.7, 4.95, 0, 0.15, true); q.railing('#8a9092', 0, l, 4.95, 1.0, -0.05, 0.14, 0.02); });
  p.volume([T[0], T[1], [-2.6, -56.4], [-15.4, -55.8]], 4.8, 4.95, 'slab#b3aea2', null);
  for (const [x, z] of [[-12, -50], [-9, -52.5], [-5.5, -50.4], [-5, -53.6]]) { p.lathe('#c9c4b8', [[0.45, 5.66], [0.45, 5.7], [0, 5.7]], x, z, 12); p.limb('#6c7173', [x, 4.95, z], [x, 5.68, z], 0.03, 0.03, 5); }
  p.parasol(-8.2, -50.2, 4.95, 2.8, 2.8, 0.2);
}

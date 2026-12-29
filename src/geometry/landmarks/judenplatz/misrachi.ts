import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { dormer } from '../../heroes/palaceKit';
import { festoon } from '../../heroes/ringOrnament';

/**
 * Misrachi-Haus, Judenplatz 8, with the museum over the medieval synagogue. Front from Panoramax b7f78fbd (2026): four axes, plaster fields with cut-in corners,
 * garlands under the hoods, glass guards before the French windows. Eaves and ridge from the laser survey of 2015 (18.6 and 22.9 m); outline and court from the city's records.
 */
const WALL: Mat = '#ead2bf';
const FIELD: Mat = '#f0dac9';
const TRIM: Mat = '#d3bfad';
const FRAME: Mat = '#b9aa9c';
const SASH: Mat = '#e4e3de';
const SHEET: Mat = 'seam#8d989b';
const TILE: Mat = 'tile#8b4230';
const EAVES = 18.55;
const A: Pt2 = [-59.31, -639.07], B: Pt2 = [-51.17, -648.78];
const AXES = [1.12, 4.75, 8.5, 11.68];

/** raised rim round a field with quarter circles bitten out of its corners */
function field(p: Part, x0: number, x1: number, y0: number, y1: number, w = 0.2, bite = 0.2) {
  p.box(TRIM, x0, x1, y0, y1, 0, 0.03);
  const [a, b, c, d] = [x0 + w, x1 - w, y0 + w, y1 - w];
  const o: Pt2[] = [];
  const n = 5;
  for (const [cx, cy, from] of [[a, c, 90], [b, c, 180], [b, d, 270], [a, d, 0]]) for (let i = 0; i <= n; i++) { const g = ((from - (i * 90) / n) * Math.PI) / 180; o.push([cx + Math.cos(g) * bite, cy + Math.sin(g) * bite]); }
  // the field lies a little back; its rim shows as a thin shaded line
  const z = 0.034;
  const m: V3 = [(x0 + x1) / 2, (y0 + y1) / 2, z];
  o.forEach((q, i) => {
    const r = o[(i + 1) % o.length];
    p.tri(FIELD, m, [q[0], q[1], z], [r[0], r[1], z]);
    p.detail(0.03, () => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); if (l < 1e-4) return; const [u, v] = [((r[1] - q[1]) / l) * 0.022, (-(r[0] - q[0]) / l) * 0.022]; p.quad('#a8988a', [q[0], q[1], z + 0.002], [q[0] + u, q[1] + v, z + 0.002], [r[0] + u, r[1] + v, z + 0.002], [r[0], r[1], z + 0.002]); });
  });
}

/** window with a grey-beige frame round it */
function casement(p: Part, w: Win, rows: number, transom: number) {
  p.surround(FRAME, w, 0, 0.17, 0.05, 0);
  if (transom) {
    p.pane({ ...w, hi: transom - 0.05 }, -0.2, SASH, 2, 1, 0.07);
    p.pane({ ...w, lo: transom + 0.05 }, -0.2, SASH, 2, 1, 0.07);
    p.box(SASH, w.x - w.w / 2, w.x + w.w / 2, transom - 0.06, transom + 0.06, -0.2, -0.11);
  } else p.pane(w, -0.2, SASH, 2, rows, 0.07);
  p.box(TRIM, w.x - w.w / 2 - 0.24, w.x + w.w / 2 + 0.24, w.lo - 0.1, w.lo, -0.02, 0.14);
}

/** straight hood with a garland on the band below it */
function garland(p: Part, x: number, y: number, hw: number) {
  p.box(TRIM, x - hw + 0.05, x + hw - 0.05, y - 0.62, y, 0, 0.035);
  p.box(TRIM, x - hw, x + hw, y, y + 0.08, 0, 0.14);
  p.box(FRAME, x - hw - 0.06, x + hw + 0.06, y + 0.08, y + 0.17, 0, 0.24);
  const n = 3, s = (hw * 2 - 0.35) / n;
  p.detail(0.09, () => { for (let i = 0; i < n; i++) festoon(p, '#9a846c', x - hw + 0.17 + i * s, x - hw + 0.17 + (i + 1) * s, y - 0.14, 0.05, 0.2, 0.05); });
}

function front(p: Part, len: number) {
  const W = 1.32;
  const first = AXES.map((x): Win => ({ x, w: W, lo: 4.95, hi: 7.4 }));
  const second = AXES.map((x): Win => ({ x, w: W, lo: 9.75, hi: 13.2 }));
  const third = AXES.map((x): Win => ({ x, w: W, lo: 15.85, hi: 17.2 }));
  // ground floor, half hidden in all photographs: d9582bb5 shows the right end, a pillared doorway and next to it a smooth wall with a strip of lettering; the left part is assumed
  const ground: Win[] = [{ x: AXES[0], w: 1.45, lo: 0.95, hi: 3.45 }, { x: AXES[1], w: 1.45, lo: 0.95, hi: 3.45 }, { x: AXES[2] + 0.1, w: 2.1, lo: 0.2, hi: 3.2 }];
  p.wall('#dcc6b4', 0, len, -0.6, 4.05, ground, 0.06, 0.4);
  p.box('#9d958a', 0, ground[2].x - 1.05, -0.6, 0.72, 0, 0.11);
  p.box('#9d958a', ground[2].x + 1.05, len, -0.6, 0.72, 0, 0.11);
  p.wall(WALL, 0, len, 4.05, 8.35, first, 0, 0.28);
  p.wall(WALL, 0, len, 8.35, 14.7, second, 0, 0.28);
  p.wall(WALL, 0, len, 14.7, EAVES - 0.2, third, 0, 0.28);
  for (const y of [1.35, 2, 2.65, 3.3]) { let x = 0; for (const g of [...ground, { x: len, w: 0, lo: 0, hi: 9 }]) { if (y < g.hi + 0.1 || !g.w) p.box('#a89a8d', x, g.x - g.w / 2, y, y + 0.03, 0.05, 0.063); x = g.x + g.w / 2; } }
  p.run([[0, 0], [len, 0]], [[0, 3.98], [0.1, 4], [0.12, 4.08], [0.22, 4.14], [0.22, 4.22], [0, 4.3]], TRIM);
  ground.forEach((g, i) => {
    if (i < 2) { p.surround(FRAME, g, 0.06, 0.16, 0.05, 0.12); p.pane(g, -0.24, '#55585a', 2, 2, 0.07); return; }
    // pillars with capitals under a beam
    for (const s of [-1, 1]) { p.pilaster('#d9cbbd', g.x + s * 1.38, 0.42, 0.2, 3.35, 0.06, 0.16, 0.36); p.box('#d9cbbd', g.x + s * 1.12 - 0.07, g.x + s * 1.12 + 0.07, 0.2, 3.27, 0.06, 0.13); }
    p.box('#d9cbbd', g.x - 1.18, g.x + 1.18, 3.2, 3.35, 0.06, 0.13);
    p.run([[g.x - 1.62, 0.06], [g.x - 1.62, 0.24], [g.x + 1.62, 0.24], [g.x + 1.62, 0.06]], [[0, 3.33], [0.03, 3.36], [0.03, 3.58], [0.1, 3.64], [0.2, 3.72], [0.22, 3.82], [0, 3.88]], '#d9cbbd');
    // glass doors in dark steel under a fanlight, bar handles
    p.pane({ ...g, lo: 0.24, hi: 2.55 }, -0.3, '#3b3d40', 2, 0, 0.08);
    p.pane({ ...g, lo: 2.63, hi: 3.2 }, -0.3, '#3b3d40', 2, 0, 0.08);
    p.box('#3b3d40', g.x - 1.05, g.x + 1.05, 2.5, 2.68, -0.3, -0.2);
    p.box('#8f8a80', g.x - 1.05, g.x + 1.05, -0.4, 0.24, -0.35, 0.02);
    for (const s of [-1, 1]) p.limb('metal#b9bcbd', [g.x + s * 0.12, 0.95, -0.19], [g.x + s * 0.12, 1.55, -0.19], 0.016, 0.016);
  });
  p.box('#4a4c4e', AXES[3] - 0.95, AXES[3] + 0.72, 1.42, 1.62, 0.06, 0.075); p.text('#eceae4', 'MUSEUM JUDENPLATZ', AXES[3] - 0.11, 1.475, 0.09, 0.076, 0, 6.2);
  first.forEach((w) => { casement(p, w, 0, 6.6); garland(p, w.x, 8.13, 0.98); });
  second.forEach((w) => {
    casement(p, w, 0, 12.05);
    garland(p, w.x, 14, 0.98);
    // panel crossed by two mouldings under the window
    p.box(TRIM, w.x - 0.86, w.x + 0.86, 8.42, 9.55, 0, 0.03);
    p.box(FIELD, w.x - 0.74, w.x + 0.74, 8.54, 9.43, 0, 0.04);
    p.detail(0.05, () => { for (const s of [-1, 1]) { const [u, v] = [0.021, 0.034 * s]; p.quad(TRIM, [w.x - 0.74 + u, 8.985 - s * 0.445 - Math.abs(v), 0.052], [w.x + 0.74 + u, 8.985 + s * 0.445 - Math.abs(v), 0.052], [w.x + 0.74 - u, 8.985 + s * 0.445 + Math.abs(v), 0.052], [w.x - 0.74 - u, 8.985 - s * 0.445 + Math.abs(v), 0.052]); } });
    // guard of clear glass: only its polished edges and the holders show
    for (const s of [-1, 1]) p.box('#a9c2bd', w.x + s * 0.92 - 0.012, w.x + s * 0.92 + 0.012, 9.8, 10.95, 0.12, 0.145, true);
    for (const y of [9.8, 10.95]) p.box('#a9c2bd', w.x - 0.92, w.x + 0.92, y - 0.012, y + 0.012, 0.12, 0.145, true);
    for (const s of [-1, 1]) for (const y of [9.95, 10.75]) p.box('metal#8f9698', w.x + s * 0.8 - 0.03, w.x + s * 0.8 + 0.03, y, y + 0.06, 0, 0.16);
  });
  third.forEach((w) => casement(p, w, 1, 0));
  // plaster fields between the axes
  const gaps: Pt2[] = [[AXES[0] + 0.98, AXES[1] - 0.98], [AXES[1] + 0.98, AXES[2] - 0.98], [AXES[2] + 0.98, AXES[3] - 0.98]];
  for (const [a, b] of gaps) {
    field(p, a + 0.12, b - 0.12, 4.6, 7.95, 0.22, 0.2);
    field(p, a + 0.12, b - 0.12, 8.42, 9.55, 0.2, 0.0001);
    field(p, a + 0.12, b - 0.12, 9.75, 13.42, 0.22, 0.24);
    field(p, a + 0.12, b - 0.12, 13.62, 15.62, 0.2, 0.22);
    field(p, a + 0.12, b - 0.12, 15.85, 17, 0.2, 0.2);
  }
  // main cornice under a grey gutter
  p.run([[0, 0], [len, 0]], [[0, 17.45], [0.05, 17.48], [0.05, 17.72], [0.12, 17.78], [0.2, 17.95], [0.36, 18.06], [0.36, 18.2], [0.48, 18.32], [0.48, 18.38], [0, 18.42]], '#e0d2c4');
  p.run([[0, 0], [len, 0]], [[0.4, 18.36], [0.56, 18.38], [0.62, 18.46], [0.6, 18.54], [0.42, 18.52]], SHEET);
  p.limb('metal#8e9799', [len - 0.12, 17.6, 0.12], [len - 0.12, 0.4, 0.14], 0.055, 0.055, 8);
}

export function misrachi(): Part {
  const p = new Part();
  p.on(A, B, front);
  const [c, d, e]: Pt2[] = [[-43.38, -657.41], [-55.41, -668.31], [-66.62, -657.01]];
  const f: Pt2 = [-71.55, -651.17];
  const court: Pt2[] = [[-59.36, -651.34], [-52.27, -659.22], [-54.92, -661.62], [-62.01, -653.74]];
  // sides toward the neighbours: smooth plaster, windows only where a yard lies before them
  const plain = (n: number, tops: number, rows: number[]) => (q: Part, l: number) => {
    const wins = rows.flatMap((lo) => Array.from({ length: n }, (_, i): Win => ({ x: ((i + 0.5) * l) / n, w: 1.1, lo, hi: lo + 1.75 })));
    let y = -0.5;
    for (const lo of rows) { q.wall('#d3c8ba', 0, l, y, lo + 2.6, wins, 0, 0.24); y = lo + 2.6; }
    q.flat('#d3c8ba', 0, l, y, tops, 0);
    for (const w of wins) { q.pane(w, -0.2, SASH, 2, 2, 0.07); q.box(TRIM, w.x - 0.65, w.x + 0.65, w.lo - 0.08, w.lo, 0, 0.1); }
    q.box(SHEET, 0, l, tops - 0.1, tops, 0, 0.16);
  };
  p.on(B, c, plain(0, EAVES, []));
  p.on(c, d, plain(4, 21.4, [1.2, 5, 9.7, 14.6]));
  p.on(d, e, plain(0, 21.4, []));
  p.on(e, f, plain(2, EAVES, [9, 13.4]));
  p.on(f, A, plain(0, EAVES, []));
  [...court].reverse().forEach((a, i, o) => p.on(a, o[(i + 1) % 4], plain(i % 2 ? 1 : 3, 19.7, [1.2, 5, 9.7, 14.6])));
  p.volume(court, 0, 0.12, '#9a958a', null);
  // roof: steep tiles over the front and the wing on the left, low sheet over the back
  const E = EAVES - 0.05;
  const [r0, r1, r2]: V3[] = [[-59.2, -645.1, 22.9], [-47.2, -659, 22.9], [-68.3, -654.4, 22.9]];
  const out = (q: Pt2, x: number, z: number): V3 => [q[0] + x, q[1] + z, E];
  const at = (q: Pt2, y: number): V3 => [q[0], q[1], y];
  const [ca, cb, cc, cd] = court;
  p.faces([
    [out(A, 0.32, 0.27), out(B, 0.32, 0.27), at([-43.38, -657.41], E), r1, r0],
    [out(A, 0.32, 0.27), r0, r2, at(f, E)],
    [r0, r1, at(cb, 19.7), at(ca, 19.7)],
    [r0, at(ca, 19.7), at(cd, 19.7), r2],
  ], () => TILE, E, '#d3c8ba');
  p.faces([
    [r1, at(c, E), at(c, 21.4), at([-55.41, -668.31], 21.4), at(cc, 19.7), at(cb, 19.7)],
    [r2, at(cd, 19.7), at(cc, 19.7), at(d, 21.4), at(e, 21.4)],
    [r2, at(e, 21.4), at(f, E)],
  ], () => SHEET, E, '#c9beb0');
  // ridges and hips under half-round tiles
  for (const [u, v] of [[r0, r1], [r0, r2], [r0, out(A, 0.32, 0.27)]]) p.limb('#7d3a2a', [u[0], u[2] + 0.02, u[1]], [v[0], v[2] + 0.02, v[1]], 0.11, 0.11, 8);
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const [ux, uz] = [(B[0] - A[0]) / l, (B[1] - A[1]) / l];
  const ry = Math.atan2(A[1] - B[1], B[0] - A[0]);
  const spot = (t: number, back: number): Pt2 => [A[0] + ux * t + uz * back, A[1] + uz * t - ux * back];
  for (const t of [3.9, 6.75, 9.55]) { const [x, z] = spot(t, 0.75); dormer(p, x, EAVES + 0.45, z, ry, 1.25, 1.2, 1.9, '#e3dbce', SHEET, 1, SASH); }
  const [hx, hz] = spot(4.6, 4.5);
  p.chimney(hx, hz, 21.5, 24.6, 1.5, 0.75, ry, '#ddd6ca');
  return p;
}

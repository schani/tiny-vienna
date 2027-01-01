import type { Pt2 } from '../../../types';
import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { DEEP, EAVE, WHITE } from './front';

/**
 * Prayer hall with its oval roof and lantern, the low roofs round it, roof and back of the house in front. Plan from the city's records 2607 to 2610, heights from the
 * laser survey, roof coverings, ridges and chimneys from the aerial photograph of 2024. Windows of the back are guessed; no free photograph shows them.
 */
const PLASTER: Mat = 'plaster#cfcabd';
const STONE: Mat = '#b9b9b0';
const GREEN: Mat = '#65786c';
const LIGHT: Mat = '#7f9186';
const TILE: Mat = 'tile#8a5a44';
const BRICK: Mat = 'tile#a06a50';
const LEAD: Mat = '#8f9793';
const FRAME: Mat = '#d9d7ce';
/** flat roofs round the hall */
const DECK = 14.2;
const HALL: Pt2[] = [[351.47, -606.0], [349.6, -605.76], [347.82, -605.1], [346.25, -604.04], [344.97, -602.65], [344.04, -601.0], [343.51, -599.18], [343.41, -597.29], [343.74, -595.43], [344.5, -593.69], [345.63, -592.17], [347.08, -590.95], [348.77, -590.11], [350.61, -589.67], [352.5, -589.67], [354.15, -590.02], [355.68, -590.73], [357.0, -591.62], [357.92, -592.66], [358.75, -593.9], [359.33, -595.26], [359.68, -596.7], [359.73, -598.19], [359.55, -599.7], [359.06, -601.07], [358.35, -602.4], [357.42, -603.53], [356.3, -604.5], [355.01, -605.24], [353.3, -605.8]];
const LANTERN: Pt2[] = [[352.71, -601.36], [351.42, -601.19], [350.15, -600.39], [349.53, -599.44], [349.38, -598.06], [349.78, -596.86], [350.62, -595.88], [351.93, -595.18], [353.53, -594.98], [354.76, -595.35], [355.75, -596.13], [356.26, -597.11], [356.33, -598.27], [355.94, -599.47], [355.29, -600.28], [354.14, -601.01]];
const AROUND: Pt2[] = [[340.84, -606.34], [337.35, -595.41], [340.56, -593.63], [340.94, -594.32], [353.56, -587.32], [354.26, -588.59], [359.82, -589.41], [367.48, -599.19], [367.7, -605.49], [359.66, -605.74]];
const MID: Pt2 = [352.85, -598.1];

/** closed curve through the points */
function round(o: Pt2[], k: number): Pt2[] {
  const n = o.length;
  return o.flatMap((_, i) => Array.from({ length: k }, (_, j): Pt2 => { const t = j / k; const [a, b, c, d] = [-1, 0, 1, 2].map((s) => o[(i + s + n) % n]); return [0, 1].map((u) => 0.5 * (2 * b[u] + (c[u] - a[u]) * t + (2 * a[u] - 5 * b[u] + 4 * c[u] - d[u]) * t * t + (3 * b[u] - a[u] - 3 * c[u] + d[u]) * t ** 3)) as Pt2; }));
}
/** the same ring drawn towards the middle: k = 1 stays, or moved by d metres */
const shift = (o: Pt2[], d: number): Pt2[] => o.map(([x, z]) => { const l = Math.hypot(x - MID[0], z - MID[1]); return [x + ((x - MID[0]) / l) * d, z + ((z - MID[1]) / l) * d]; });

/** band between two rings of the same count, lit softly */
function band(p: Part, m: Mat, a: Pt2[], ya: number, b: Pt2[], yb: number) {
  p.curve(() => a.forEach((u, i) => { const j = (i + 1) % a.length; const [v, w, x] = [a[j], b[j], b[i]]; p.quad(m, [v[0], ya, v[1]], [u[0], ya, u[1]], [x[0], yb, x[1]], [w[0], yb, w[1]]); }));
}

export function hall(p: Part) {
  // ring runs so that its outside faces out of the oval
  const area = HALL.reduce((s, [x, z], i) => { const [u, v] = HALL[(i + 1) % HALL.length]; return s + x * v - u * z; }, 0);
  const turn = (o: Pt2[]) => (area > 0 ? [...o].reverse() : o);
  const n = 60;
  // both rings by angle, so that seams run straight from the rim to the lantern
  const cut = (o: Pt2[]): Pt2[] => { const r = round(o, 6); return Array.from({ length: n }, (_, i): Pt2 => { const a = (i / n) * Math.PI * 2; const [c, s] = [Math.cos(a), Math.sin(a)]; let best: Pt2 = r[0]; for (let k = 0; k < r.length; k++) { const [u, v] = [r[k], r[(k + 1) % r.length]]; const [d0, d1] = [u, v].map(([x, z]) => (x - MID[0]) * s - (z - MID[1]) * c); if (d0 * d1 > 0 || d0 === d1) continue; const t = d0 / (d0 - d1); const q: Pt2 = [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; if ((q[0] - MID[0]) * c + (q[1] - MID[1]) * s > 0) best = q; } return best; }); };
  const rim = turn(cut(HALL));
  const eye = turn(cut(LANTERN));
  // rim wall, stone gutter ledge, roof of sheet copper with standing seams
  band(p, STONE, shift(rim, 0.12), DECK - 0.1, shift(rim, 0.12), DECK + 0.42); band(p, '#c7c6bd', shift(rim, 0.12), DECK + 0.42, shift(rim, 0.2), DECK + 0.46); band(p, '#c7c6bd', shift(rim, 0.2), DECK + 0.46, shift(rim, 0.2), DECK + 0.54); band(p, '#aeb0a8', shift(rim, 0.2), DECK + 0.54, shift(rim, -0.28), DECK + 0.6); band(p, LEAD, shift(rim, -0.28), DECK + 0.6, shift(rim, -0.34), DECK + 0.5);
  const [y0, y1] = [DECK + 0.52, 16.95];
  const inner = shift(eye, 0.12);
  band(p, GREEN, shift(rim, -0.34), y0, inner, y1);
  const at = (a: Pt2, b: Pt2, t: number, ya: number, yb: number, lift = 0): V3 => [a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t + lift, a[1] + (b[1] - a[1]) * t];
  const outer = shift(rim, -0.34);
  for (let i = 0; i < n; i++) {
    p.limb(LIGHT, at(outer[i], inner[i], 0, y0, y1, 0.015), at(outer[i], inner[i], 1, y0, y1, 0.015), 0.022, 0.018, 4);
    if (i % 2) p.limb(LIGHT, at(outer[i], inner[i], 0.1 + (i % 4) * 0.05, y0, y1, 0.012), at(outer[(i + 1) % n], inner[(i + 1) % n], 0.1 + (i % 4) * 0.05, y0, y1, 0.012), 0.01, 0.01, 3);
  }
  // steps with a rail from the rim up to the lantern
  { const i = rim.reduce((b, [x, z], k) => (Math.hypot(x - 360.0, z + 601.9) < Math.hypot(rim[b][0] - 360.0, rim[b][1] + 601.9) ? k : b), 0); const [a, b] = [outer[i], inner[i]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const ry = Math.atan2(a[1] - b[1], b[0] - a[0]); const q = new Part(); const s = 11; for (let k = 0; k < s; k++) q.box('#c3c4bd', (k * l) / s, ((k + 0.86) * l) / s, ((y1 - y0) * (k + 0.2)) / s - 0.1, ((y1 - y0) * (k + 0.9)) / s + 0.1, -0.28, 0.28, true); for (const e of [-0.3, 0.3]) { q.limb('metal#9aa09d', [0, 1, e], [l, y1 - y0 + 1, e], 0.018, 0.018, 5); for (let k = 0; k <= 4; k++) q.limb('metal#9aa09d', [(l * k) / 4, ((y1 - y0) * k) / 4, e], [(l * k) / 4, ((y1 - y0) * k) / 4 + 1, e], 0.015, 0.015, 5); } p.add(q, a[0], y0, a[1], ry); }
  // lantern: windows all round between slender posts, low cone over it with a round vent
  const drum = turn(LANTERN);
  const [w0, w1] = [17.35, 19.35];
  drum.forEach((a, i) => {
    const b = drum[(i + 1) % drum.length];
    p.on(a, b, (q, l) => {
      const w: Win = { x: l / 2, w: l - 0.18, lo: w0, hi: w1 };
      q.wall(STONE, 0, l, 16.4, 19.6, [w], 0, 0.16); q.pane(w, -0.12, '#7d6d5a', 2, 2, 0.06, '#54616a');
      q.box(LEAD, 0, l, w0 - 0.06, w0, -0.02, 0.1); q.box(STONE, -0.05, 0.07, w0, w1, 0, 0.07, true);
    });
  });
  band(p, GREEN, inner, 16.9, shift(eye, 0.02), 17.1);
  band(p, '#c7c6bd', shift(eye, 0.05), 19.45, shift(eye, 0.3), 19.55); band(p, '#c7c6bd', shift(eye, 0.3), 19.55, shift(eye, 0.32), 19.68); band(p, LEAD, shift(eye, 0.32), 19.68, shift(eye, 0.2), 19.76);
  const tip = eye.map(([x, z]): Pt2 => [MID[0] + (x - MID[0]) * 0.17, MID[1] + (z - MID[1]) * 0.17]);
  const lid = shift(eye, 0.2);
  band(p, GREEN, lid, 19.74, tip, 21.35);
  for (let i = 0; i < n; i += 2) p.limb(LIGHT, at(lid[i], tip[i], 0, 19.75, 21.36), at(lid[i], tip[i], 1, 19.75, 21.36), 0.02, 0.015, 4);
  p.lathe(LIGHT, [[0.66, 21.2], [0.66, 21.55], [0.8, 21.6], [0.8, 21.66], [0.4, 21.86], [0.12, 21.93], [0.1, 22.05], [0, 22.1]], MID[0], MID[1], 20);
  decks(p);
}

/** low roofs round the oval, their walls to the courts */
function decks(p: Part) {
  const o = AROUND;
  const f = (pts: Pt2[], y: number): V3[] => pts.map(([x, z]) => [x, z, y]);
  p.faces([f(o, DECK)], () => 'seam#75857b', Infinity, PLASTER);
  o.forEach((a, i) => {
    const b = o[(i + 1) % o.length];
    if (i === o.length - 1) return;
    p.on(a, b, (q, l) => {
      const open = i === 0 || i >= 6;
      const xs = open && l > 3 ? Array.from({ length: Math.round(l / 3) }, (_, k) => ((k + 0.5) * l) / Math.round(l / 3)) : [];
      const rows = [[1.2, 3.4], [4.8, 7.2], [8.6, 12.2]].map(([lo, hi], k) => xs.map((x): Win => ({ x, w: 1.2, lo, hi, arch: k === 2 })));
      q.wall(PLASTER, 0, l, DEEP, 4.2, rows[0], 0, 0.24); q.wall(PLASTER, 0, l, 4.2, 8, rows[1], 0, 0.24); q.wall(PLASTER, 0, l, 8, DECK + 0.3, rows[2], 0, 0.24);
      for (const w of rows.flat()) { q.pane(w, -0.2, FRAME, 2, 3, 0.07); if (!w.arch) q.surround('#dedacd', w, 0, 0.13, 0.03, 0.07); }
      q.run([[0, 0], [l, 0]], [[0, DECK - 0.2], [0.1, DECK - 0.1], [0.16, DECK], [0.2, DECK + 0.02], [0.2, DECK + 0.12], [0.05, DECK + 0.2], [0.05, DECK + 0.32], [-0.2, DECK + 0.34], [-0.2, DECK]], LEAD);
    });
  });
  // skylights west of the oval, pent roof and hatch east of it
  const box = (x: number, z: number, w: number, d: number, h: number, ry: number, glass: boolean) => { const q = new Part(); q.box(LEAD, -w / 2, w / 2, 0, h, -d / 2, d / 2, true); if (glass) { q.box('sky#4e5f68', -w / 2 + 0.08, w / 2 - 0.08, h, h + 0.03, -d / 2 + 0.08, d / 2 - 0.08, true); for (let k = 1; k < 4; k++) q.box('#c3c8c5', -w / 2 + (k * w) / 4 - 0.02, -w / 2 + (k * w) / 4 + 0.02, h, h + 0.05, -d / 2, d / 2, true); } p.add(q, x, DECK, z, ry); };
  box(345.6, -604.6, 1.9, 1.6, 0.4, 0.03, true); box(362.0, -604.3, 0.9, 1.7, 0.45, 0, false); box(363.9, -603.4, 3.2, 3.2, 0.25, 0.04, false); box(363.9, -603.4, 1.2, 1.2, 0.5, 0.04, false);
  box(341.4, -597.8, 0.5, 5.6, 0.22, -0.3, false); for (let i = 0; i < 6; i++) box(342.35 - i * 0.17 + 0.2, -600.4 + i * 0.95, 0.35, 0.16, 0.3, -0.3, false);
  box(361.2, -594.9, 1.5, 1.2, 1.35, 0.6, false); box(361.2, -594.9, 0.7, 0.5, 1.75, 0.6, false);
}

/** tiled roof of the house with the light well cut into its back */
const pitch = (x: number, z: number): number => { const a = -618.6 - (375 - x) * 0.031; const b = -605.55 - (372 - x) * 0.031; return 21.2 + 5.85 * (1 - Math.abs((z - (a + b) / 2) / ((b - a) / 2))); };
const ridge = (x: number): number => (-618.6 - (375 - x) * 0.031 - 605.55 - (372 - x) * 0.031) / 2;
export function roof(p: Part) {
  const y = (x: number, z: number): V3 => [x, z, pitch(x, z)];
  const r = (x: number): V3 => y(x, ridge(x));
  const [f0, f1, b0, b1]: V3[] = [[375.35, -618.75, EAVE + 0.05], [336.2, -619.85, EAVE + 0.05], [331.2, -606.2, EAVE + 0.05], [372.75, -604.95, EAVE + 0.05]];
  const [re, rw] = [r(375.15), r(333.8)];
  const [p0, p1, p2, p3, p4, p5] = [r(347.5), y(348.7, -614.2), y(363.5, -613.8), r(364.8), y(360.3, -607.7), y(351.3, -607.9)];
  const [i0, i1, i2, i3]: V3[] = [[352.3, -611.9, 21.35], [359.5, -611.7, 21.35], [359.5, -609.3, 21.35], [352.3, -609.5, 21.35]];
  p.faces([[f0, f1, rw, p0, p1, p2, p3, re]], () => TILE, Infinity, PLASTER);
  p.faces([[rw, p0, p5, p4, p3, re, [375.05, -608.15, pitch(375.05, -608.15)], b1, b0]], () => BRICK, Infinity, PLASTER);
  p.faces([[p1, p2, i1, i0], [p0, p1, i0], [p2, p3, i1], [p3, p4, i2, i1], [p4, p5, i3, i2], [p5, p0, i0, i3]], () => 'tile#6a5a4e', Infinity, PLASTER);
  // floor of the well: glass over the stairs, sheet beside it
  p.faces([[i0, i1, i2, i3]], () => 'seam#99a39f', Infinity, PLASTER);
  { const [x0, x1, z0, z1] = [352.5, 355.7, -611.75, -609.6]; p.box(LEAD, x0, x1, 21.3, 21.75, z0, z1, true); p.box('sky#6f8794', x0 + 0.08, x1 - 0.08, 21.75, 21.79, z0 + 0.08, z1 - 0.08, true); for (let k = 0; k <= 7; k++) p.box('#cdd2d0', x0 + (k * (x1 - x0)) / 7 - 0.025, x0 + (k * (x1 - x0)) / 7 + 0.025, 21.75, 21.83, z0, z1, true); }
  const tiles = (a: V3, b: V3, m: Mat, t = 0.1) => p.limb(m, [a[0], a[2] + 0.03, a[1]], [b[0], b[2] + 0.03, b[1]], t, t, 7);
  for (const [a, b] of [[rw, p0], [p3, re]]) tiles(a, b, '#a8745b'); for (const [a, b] of [[p0, p1], [p1, p2], [p2, p3], [p3, p4], [p4, p5], [p5, p0]]) tiles(a, b, '#b58a72', 0.08);
  for (const [a, b] of [[p1, i0], [p2, i1], [p4, i2], [p5, i3]]) tiles(a, b, LEAD, 0.07);
  // fire walls at both ends
  for (const [g, x] of [[[f0, re, [375.05, -608.15, pitch(375.05, -608.15)] as V3, b1], 1], [[f1, rw, b0], -1]] as Array<[V3[], number]>) for (let i = 0; i + 1 < g.length; i++) { const [a, b] = [g[i], g[i + 1]]; const P = (v: V3, dx: number, h: number): V3 => [v[0] + dx * x, v[2] + h, v[1]]; const [o, q] = [0.12, -0.12]; const top: V3[] = [P(a, o, 0.22), P(b, o, 0.22), P(b, q, 0.22), P(a, q, 0.22)]; p.up(LEAD, top[0], top[1], top[2]); p.up(LEAD, top[0], top[2], top[3]); for (const d of [o, q]) { const f: V3[] = [P(a, d, 0.22), P(b, d, 0.22), P(b, d, -1.6), P(a, d, -1.6)]; p.quad(PLASTER, f[0], f[1], f[2], f[3], 0.9); p.quad(PLASTER, f[1], f[0], f[3], f[2], 0.9); } }
  // rows of flues on the ridge
  for (const [x0, x1] of [[335.3, 338.7], [340.7, 342.2], [342.6, 347.2], [354.3, 357.3], [365.2, 366.7], [367.2, 370.3], [372.5, 374.9]]) {
    const z = ridge((x0 + x1) / 2) + (x0 === 354.3 ? 0.2 : 0.3); const g = x0 === 354.3 ? 21.5 : 25.6; const top = 27.95;
    p.box('#cbc3b4', x0, x1, g, top, z - 0.35, z + 0.35, true); p.box('#e0dcd1', x0 - 0.06, x1 + 0.06, top, top + 0.1, z - 0.42, z + 0.42, true);
    const n = Math.max(2, Math.round((x1 - x0) / 0.42)); for (let k = 0; k < n; k++) { const c = x0 + ((k + 0.5) * (x1 - x0)) / n; p.box('#8b5541', c - 0.12, c + 0.12, top + 0.1, top + 0.4, z - 0.13, z + 0.13, true); p.box('#74432f', c - 0.16, c + 0.16, top + 0.4, top + 0.45, z - 0.17, z + 0.17, true); }
  }
  // hatches over the eaves, snow rails
  for (const [x, z] of [[340.3, -618.2], [346, -618.05], [351.5, -617.9], [362.7, -617.5], [370.8, -617.2], [336.4, -607.9], [344.7, -607.7], [366.8, -607.1]]) { const s = z < -612 ? -1 : 1; const h = pitch(x, z); const q = new Part(); q.box('#bfc4bd', -0.35, 0.35, -0.6, 0.42, -0.55, 0.1, true); q.box(LEAD, -0.41, 0.41, 0.42, 0.48, -0.62, 0.17, true); q.box('#2c3134', -0.26, 0.26, -0.05, 0.36, 0.1, 0.112); p.add(q, x, h, z, s < 0 ? Math.PI : 0); }
  p.detail(0.04, () => { for (const [a, b, d] of [[[375, -617.95], [336.6, -619.1], 0], [[332.0, -607.0], [372.2, -605.7], 0]] as Array<[Pt2, Pt2, number]>) for (const h of [0.12, 0.24]) { const [u, v] = [a, b].map(([x, z]): V3 => [x, pitch(x, z) + h + d, z]); p.limb('#6c6f6d', u, v, 0.014, 0.014, 4); } });
}

/** back of the house over the hall and the courts */
export function back(p: Part) {
  const row = (a: Pt2, b: Pt2, n: number) => p.on(a, b, (q, l) => {
    const xs = Array.from({ length: n }, (_, i) => ((i + 0.5) * l) / n);
    const rows = [[0.9, 3.0], [5.6, 7.7], [9.4, 11.5], [14.95, 16.7], [17.9, 19.5]].map(([lo, hi]) => xs.map((x): Win => ({ x, w: 1.1, lo, hi })));
    const lv = [DEEP, 4.4, 8.6, 13.3, 17.2, EAVE];
    rows.forEach((w, k) => { q.wall(PLASTER, 0, l, lv[k], lv[k + 1], w, 0, 0.2); for (const o of w) { q.pane(o, -0.16, FRAME, 2, 2, 0.07); q.surround('#dcd8cb', o, 0, 0.13, 0.03, 0.08); } });
    q.run([[0, 0], [l, 0]], [[0, EAVE - 0.7], [0.06, EAVE - 0.64], [0.1, EAVE - 0.45], [0.28, EAVE - 0.38], [0.32, EAVE - 0.15], [0.42, EAVE - 0.08]], WHITE); q.run([[0, 0], [l, 0]], [[0.42, EAVE - 0.1], [0.55, EAVE - 0.08], [0.58, EAVE + 0.04], [0.52, EAVE + 0.1], [0, EAVE + 0.18]], LEAD);
  });
  row([331.37, -606.64], [356.53, -605.85], 8);
  row([359.66, -605.74], [372.63, -605.33], 4);
  // stair bay with a pointed copper roof
  const bay: Pt2[] = [[356.53, -605.85], [356.51, -605.49], [358.99, -604.05], [359.6, -604.03], [359.66, -605.74]];
  for (let i = 0; i + 1 < bay.length; i++) p.on(bay[i], bay[i + 1], (q, l) => {
    const w: Win[] = l > 2 ? [2.6, 6.8, 11.0, 17.3].map((lo): Win => ({ x: l / 2, w: 0.8, lo, hi: lo + 1.5 })) : [];
    const lv = w.length ? [DEEP, 5, 9.5, 15, 21.2] : [DEEP, 21.2];
    for (let k = 0; k + 1 < lv.length; k++) q.wall(PLASTER, 0, l, lv[k], lv[k + 1], w.length ? [w[k]] : [], 0, 0.2);
    for (const o of w) { q.pane(o, -0.16, FRAME, 2, 2, 0.07); q.surround('#dcd8cb', o, 0, 0.13, 0.03, 0.08); }
  });
  // the cap: eaves over the walls all round, its back dying into the slope of the big roof
  p.run(bay, [[0, 20.95], [0.06, 21], [0.08, 21.12], [0.22, 21.2], [0.22, 21.3]], WHITE);
  const rim: Pt2[] = [[356.2, -606.3], [356.2, -605.3], [358.92, -603.76], [359.92, -603.72], [360.0, -606.3]];
  const tip: V3 = [358.4, -607.95, 23.25];
  p.faces(rim.slice(1).map((q, i): V3[] => [[...rim[i], 21.3], [...q, 21.3], tip]), () => 'seam#8a9c90', Infinity, PLASTER);
  for (let i = 1; i < rim.length; i++) { const [m, n] = [rim[i - 1], rim[i]]; p.quad(LEAD, [m[0], 21.22, m[1]], [n[0], 21.22, n[1]], [n[0], 21.31, n[1]], [m[0], 21.31, m[1]]); p.limb(LEAD, [n[0], 21.31, n[1]], [tip[0], tip[2] + 0.01, tip[1]], 0.035, 0.03, 5); }
  // sides towards the neighbours
  for (const [a, b] of [[[336.46, -619.21], [331.37, -606.64]], [[372.63, -605.33], [375.1, -608.26]], [[375.1, -608.26], [375.41, -618.05]]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => q.wall(PLASTER, 0, l, DEEP, EAVE, [], 0, 0.2));
}

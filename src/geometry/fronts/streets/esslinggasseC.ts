import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { frame as panel } from '../../heroes/palaceKit';
import { leaf, mask, palmette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import { curl, hang } from './boersegasseF';
import type { Hole } from './herrengassePieces';
import { base, none, placed, share } from './ringKit';

/** Eßlinggasse 15: two storeys of rock-faced blocks, white storeys over them, and women who carry the gables of the third floor. */
const S = 'essling', flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2];
const hash = (a: number, b: number, k: number): number => { const v = Math.sin(a * 41.3 + b * 97.1 + k * 7.7) * 43758.5; return v - Math.floor(v); };

/** a block with a bevelled edge and a broken face, `d` deep */
export const rockBlock = (q: Part, m: Mat, a: number, b: number, y0: number, y1: number, d = 0.12, e = 0.045): void => {
  const z = (k: number): number => d * (0.62 + hash(a, y0, k) * 0.42), o: Pt2[] = [[a, y0], [b, y0], [b, y1], [a, y1]], i: V3[] = [[a + e, y0 + e, z(1)], [b - e, y0 + e, z(2)], [b - e, y1 - e, z(3)], [a + e, y1 - e, z(4)]];
  // the face is broken along a slanting line, so that no two blocks have the same light
  const w = b - a, h = y1 - y0, u: V3 = [a + w * (0.25 + hash(a, y0, 5) * 0.4), y0 + e, z(6) * 1.1], v: V3 = [a + w * (0.35 + hash(a, y0, 7) * 0.4), y1 - e, z(8) * 1.1], c: V3 = [(u[0] + v[0]) / 2 + w * (hash(a, y0, 9) - 0.5) * 0.2, y0 + h * (0.35 + hash(a, y0, 10) * 0.3), z(11) * 1.15];
  for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; q.quad(m, [...o[k], 0], [...o[n], 0], i[n], i[k]); }
  for (const [p, r] of [[i[0], u], [u, i[1]], [i[1], i[2]], [i[2], v], [v, i[3]], [i[3], i[0]]]) q.tri(m, p, r, c);
};
/** courses of such blocks from a to b; `free` tells which parts of a course stay empty */
export const rockWall = (q: Part, m: Mat, a: number, b: number, y0: number, y1: number, rows: number, len: number, d: number, free: (lo: number, hi: number) => Pt2[]): void => {
  const h = (y1 - y0) / rows;
  for (let k = 0; k < rows; k++) {
    const lo = y0 + k * h; let x = a;
    for (const [u, v] of [...free(lo, lo + h).sort((s, t) => s[0] - t[0]), [b, b] as Pt2]) {
      const e = Math.min(b, u), w = e - x;
      if (w > 0.16) { const n = Math.max(1, Math.round(w / len)), odd = k % 2 === 1 && w > len * 0.7, s = w / n; let p = x; for (let i = 1; i <= n + (odd ? 1 : 0); i++) { const t = odd ? Math.min(e, x + (i - 0.5) * s) : x + i * s; if (t - p > 0.12) rockBlock(q, m, p + 0.015, t - 0.015, lo + 0.015, lo + h - 0.015, d); p = t; } }
      x = Math.max(x, v);
    }
  }
};
/** free part of a course beside an arch of half width r (with its wedges) that springs at y */
export const besideArch = (x: number, r: number, wedge: number, y: number, frame: number, lo: number, hi: number): Pt2 => { const R = r + wedge, t = Math.max(0, lo - y), w = hi <= y + 0.05 ? r + frame : t < R ? Math.sqrt(R * R - t * t) : 0; return [x - w, x + w]; };
/** wedges of the same blocks round an arch */
export const rockArch = (q: Part, m: Mat, x: number, y: number, r0: number, r1: number, n: number, d: number, skipKey = true): void => {
  for (let k = 0; k < n; k++) { if (skipKey && k === (n - 1) / 2) continue; const a = (k / n) * Math.PI + 0.012, b = ((k + 1) / n) * Math.PI - 0.012, c = (a + b) / 2, P = (r: number, t: number, z: number): V3 => [x + Math.cos(t) * r, y + Math.sin(t) * r, z], e = 0.05, o = [P(r0, a, 0), P(r1, a, 0), P(r1, b, 0), P(r0, b, 0)], s = e / ((r0 + r1) / 2), g = (j: number): number => d * (0.65 + hash(x, k, j) * 0.4), i = [P(r0 + e, a + s, g(1)), P(r1 - e, a + s, g(2)), P(r1 - e, b - s, g(3)), P(r0 + e, b - s, g(6))], top = P(r0 + (r1 - r0) * (0.3 + hash(x, k, 4) * 0.4), c, d * (0.8 + hash(x, k, 5) * 0.3)); for (let j = 0; j < 4; j++) { const l = (j + 1) % 4; q.quad(m, o[j], o[l], i[l], i[j]); q.tri(m, i[j], i[l], top); } }
};
/** woman growing out of a tapering pillar, hands folded before her, a shell on her head */
export const herm = (q: Part, m: Mat, x: number, y: number, z: number, h: number): void => stamp(q, `herm ${m}${h}`, x, y, z, (g) => {
  const t = new Part();
  t.box(m, -0.075, 0.075, 0, 0.03, -0.05, 0.075); t.box(m, -0.06, 0.06, 0.03, 0.05, -0.05, 0.06);
  { const f: V3[] = [[-0.04, 0.05, 0.04], [0.04, 0.05, 0.04], [0.07, 0.52, 0.062], [-0.07, 0.52, 0.062]], b = f.map(([u, v]): V3 => [u, v, -0.05]); t.quad(m, f[0], f[1], f[2], f[3]); t.quad(m, f[1], b[1], b[2], f[2]); t.quad(m, b[0], f[0], f[3], b[3]); }
  t.detail(0.03, () => { for (let k = 0; k < 4; k++) t.ball(m, [0, 0.46 - k * 0.07, 0.05 - k * 0.003], [0.026 - k * 0.004, 0.03, 0.02], 5); });
  t.lathe(m, [[0.07, 0.5], [0.075, 0.54], [0.066, 0.6], [0.08, 0.66], [0.078, 0.7], [0.05, 0.735], [0.026, 0.75], [0.025, 0.78]], 0, 0.005, 9);
  for (const s of [-1, 1]) { t.ball(m, [s * 0.034, 0.665, 0.066], 0.026, 6); t.ball(m, [s * 0.077, 0.7, 0.005], 0.03, 6); t.limb(m, [s * 0.082, 0.7, 0.005], [s * 0.102, 0.575, 0.04], 0.027, 0.022, 6); t.limb(m, [s * 0.102, 0.575, 0.04], [s * 0.008, 0.632, 0.115], 0.024, 0.016, 6); t.limb(m, [s * 0.106, 0.6, 0.03], [s * 0.078, 0.5, 0.05], 0.026, 0.006, 5); }
  t.ball(m, [0, 0.64, 0.118], [0.02, 0.026, 0.018], 6);
  t.ball(m, [0, 0.81, 0.022], [0.04, 0.052, 0.045], 8); t.ball(m, [0, 0.832, 0.002], [0.053, 0.045, 0.05], 7); t.box(m, -0.007, 0.007, 0.797, 0.818, 0.062, 0.074); for (const s of [-1, 1]) t.limb(m, [s * 0.046, 0.83, 0.01], [s * 0.052, 0.735, 0.02], 0.016, 0.01, 5);
  t.lathe(m, [[0.05, 0.86], [0.062, 0.885], [0.092, 0.93], [0.098, 0.955], [0.06, 0.965]], 0, 0.01, 10); for (let k = 0; k < 7; k++) { const a = -1.35 + k * 0.45; t.limb(m, [Math.sin(a) * 0.055, 0.87, 0.01 + Math.cos(a) * 0.055], [Math.sin(a) * 0.1, 0.95, 0.01 + Math.cos(a) * 0.1], 0.01, 0.02, 4); }
  t.box(m, -0.105, 0.105, 0.965, 1, -0.05, 0.115); g.add(t, 0, 0, 0, 0, h);
});

const C = { wall: '#cbc6bd', trim: '#d3cec5', shade: '#aca69b', rock: '#a08d71', smooth: '#a9977b', sash: 'sash#3a352f', gate: 'sash#373432', iron: 'iron#26282a' } as const, L = 27.16;
const X = [3.08, 6.92, 10.25, 13.58, 16.91, 20.24, 24.08], ARCH: ReadonlyArray<readonly [number, number]> = [[3.7, 2.15], [8.95, 2.2], [13.6, 2.55], [18.55, 2.6], [23.75, 2.72]], HI = 4.52;
/** heads that the two storeys share: ionic pilaster of the first floor */
const ionic = (t: Part, x: number): void => { t.box(C.trim, x - 0.23, x + 0.23, 10.06, 10.96, 0, 0.2); t.box(C.trim, x - 0.26, x + 0.26, 10.9, 11.02, 0, 0.24); t.box(C.trim, x - 0.21, x + 0.21, 11.02, 11.14, 0, 0.2); t.box(C.trim, x - 0.175, x + 0.175, 11.14, 13.78, 0, 0.15); t.box(C.trim, x - 0.2, x + 0.2, 13.66, 13.72, 0, 0.18); for (const s of [-1, 1] as const) curl(t, x + s * 0.21, 13.86, 0.1, 0.13, s, 0.1, 1.4, C.trim); t.box(C.trim, x - 0.21, x + 0.21, 13.84, 13.98, 0, 0.18); t.box(C.trim, x - 0.25, x + 0.25, 13.98, 14.04, 0, 0.22); };
const rail = (t: Part, a: number, b: number, y: number, h: number, d: number): void => { t.balustrade(C.trim, a, b, y, h, d - 0.1, 0.2, 0.17); t.quad(C.shade, [a, y + 0.02, 0.012], [b, y + 0.02, 0.012], [b, y + h, 0.012], [a, y + h, 0.012], 0.8); };
const axis = (q: Part, x: number, pair: boolean): void => stamp(q, `es15 ${pair}`, x, 0, 0, (t) => {
  const p1 = pair ? [-1.4, 0, 1.4] : [-1.07, 1.07], w1 = pair ? 1.8 : 1.47, p2 = pair ? 1.42 : 1.08, w2 = pair ? 2.04 : 1.6;
  // first floor of the white part: balusters, ionic pilasters, entablature with teeth
  for (const x1 of p1) ionic(t, x1); for (let i = 0; i + 1 < p1.length; i++) rail(t, p1[i] + 0.23, p1[i + 1] - 0.23, 10.06, 0.9, 0.18);
  t.box(C.trim, -w1 + 0.16, w1 - 0.16, 14.04, 14.2, 0, 0.17); t.box(C.trim, -w1 + 0.14, w1 - 0.14, 14.2, 14.32, 0, 0.2); t.box(C.trim, -w1 + 0.17, w1 - 0.17, 14.32, 14.84, 0, 0.16); t.detail(0.06, () => t.dentils(C.trim, -w1 + 0.1, w1 - 0.1, 14.86, 14.95, 0.16, 0.25, 0.115)); t.run([[-w1, 0], [-w1, 0.32], [w1, 0.32], [w1, 0]], [[-0.17, 14.84], [-0.06, 14.94], [-0.03, 14.96], [-0.02, 15.08], [0.06, 15.12], [0.12, 15.22], [-0.33, 15.26]], C.trim);
  // the women on their pedestals, architrave, gable
  for (const s of [-1, 1]) { t.box(C.trim, s * p2 - 0.24, s * p2 + 0.24, 15.24, 15.98, 0, 0.42); t.box(C.trim, s * p2 - 0.28, s * p2 + 0.28, 15.92, 16.04, 0, 0.46); herm(t, C.trim, s * p2, 16.04, 0.2, 2.82); t.box(C.trim, s * p2 - 0.19, s * p2 + 0.19, 16.04, 18.86, 0, 0.06); }
  if (pair) { t.box(C.trim, -0.16, 0.16, 15.24, 15.98, 0, 0.4); t.box(C.trim, -0.2, 0.2, 15.92, 16.02, 0, 0.42); t.box(C.trim, -0.15, 0.15, 16.02, 18.5, 0, 0.1); t.box(C.trim, -0.19, 0.19, 18.42, 18.54, 0, 0.13); rail(t, -p2 + 0.24, -0.16, 15.24, 0.76, 0.38); rail(t, 0.16, p2 - 0.24, 15.24, 0.76, 0.38); } else rail(t, -p2 + 0.24, p2 - 0.24, 15.24, 0.76, 0.38);
  const e = w2 - 0.3; t.box(C.trim, -e, e, 18.86, 19.0, 0, 0.42); t.box(C.trim, -e - 0.02, e + 0.02, 19.0, 19.12, 0, 0.45); t.box(C.trim, -e, e, 19.12, 19.5, 0, 0.42); t.detail(0.06, () => t.dentils(C.trim, -e, e, 19.52, 19.61, 0.42, 0.51, 0.115));
  t.run([[-w2, 0], [-w2, 0.72], [w2, 0.72], [w2, 0]], [[-0.29, 19.5], [-0.18, 19.62], [-0.04, 19.63], [-0.02, 19.76], [0, 19.8], [-0.7, 19.84]], C.trim);
  const g = pair ? 0.74 : 0.66; for (const s of [-1, 1]) { t.prism(C.trim, s < 0 ? [[-w2, 19.78], [0, 19.78 + g], [0, 19.96 + g], [-w2, 19.96]] : [[0, 19.78 + g], [w2, 19.78], [w2, 19.96], [0, 19.96 + g]], 0, 0.76); t.prism(C.trim, s < 0 ? [[-w2 + 0.1, 19.78], [0, 19.72 + g], [0, 19.79 + g], [-w2 - 0.02, 19.79]] : [[0, 19.72 + g], [w2 - 0.1, 19.78], [w2 + 0.02, 19.79], [0, 19.79 + g]], 0, 0.62); } t.prism(C.shade, [[-w2 + 0.1, 19.78], [w2 - 0.1, 19.78], [0, 19.76 + g]], 0, 0.36);
  // round-headed windows at the top
  for (const c of pair ? [-0.81, 0.81] : [0]) { const h = pair ? 0.54 : 0.6, y = 23.2 - h; t.arc(C.trim, c, y, h, h + 0.12, 0, 0.07, 0, Math.PI, 12); t.arc(C.trim, c, y, h + 0.12, h + 0.24, 0, 0.12, 0, Math.PI, 12); for (const s of [-1, 1]) { t.box(C.trim, c + s * (h + 0.12) - 0.12, c + s * (h + 0.12) + 0.12, 21.02, y - 0.1, 0, 0.08); t.box(C.trim, c + s * (h + 0.13) - 0.15, c + s * (h + 0.13) + 0.15, y - 0.1, y + 0.02, 0, 0.14); } t.prism(C.trim, [[c - 0.09, 23.16], [c + 0.09, 23.16], [c + 0.13, 23.46], [c - 0.13, 23.46]], 0, 0.18); t.box(C.trim, c - 0.17, c + 0.17, 23.46, 23.52, 0, 0.2); }
});
const lisene = (q: Part, x: number, w: number): void => stamp(q, `es15 lisene ${w}`, x, 0, 0, (t) => { t.box(C.trim, -w / 2, w / 2, 20.95, 23.4, 0, 0.09); t.box(C.trim, -w / 2 - 0.03, w / 2 + 0.03, 23.4, 23.45, 0, 0.12); t.box(C.trim, -w / 2 - 0.05, w / 2 + 0.05, 23.45, 23.56, 0, 0.15); });
/** bracket and garland of the main cornice */
const bay15 = (q: Part, x: number, half: number): void => stamp(q, 'es15 cornice', x, 0, 0, (t) => { const w = 0.115; t.box(C.trim, -half - w, -half + w, 23.95, 24.62, 0.04, 0.2); t.box(C.trim, -half - w, -half + w, 24.25, 24.62, 0.2, 0.42); t.box(C.trim, -half - w, -half + w, 24.42, 24.62, 0.42, 0.66); t.box(C.trim, -half - w - 0.03, -half + w + 0.03, 24.56, 24.63, 0.04, 0.7); t.detail(0.08, () => { leaf(t, C.trim, [-half, 24.5], [-half, 24.05], 0.16, 0.42, 0.1, 0, true); hang(t, -half + 0.16, half - 0.16, 24.36, 0.05, 0.22, 0.08, C.shade); }); t.detail(0.06, () => t.dentils(C.trim, -half + w, half - w, 24.48, 24.58, 0.04, 0.14, 0.1)); });
/** glass box on the roof */
const dormer = (q: Part, x: number): void => stamp(q, 'es15 dormer', x, 0, 0, (t) => { const m = 'metal#c9cdcd', g = '#75868d'; t.box(m, -0.8, 0.8, 25.1, 27.35, -2.6, -0.75); for (const s of [-1, 1]) t.quad(`glass${g}`, [s * 0.806, 25.75, s > 0 ? -0.82 : -1.9], [s * 0.806, 25.75, s > 0 ? -1.9 : -0.82], [s * 0.806, 27.2, s > 0 ? -1.9 : -0.82], [s * 0.806, 27.2, s > 0 ? -0.82 : -1.9]); t.pane({ x: 0, w: 1.44, lo: 25.6, hi: 27.22 }, -0.74, m, 2, 0, 0.07, g); t.box(m, -0.92, 0.92, 27.35, 27.45, -2.7, -0.58); });
const inArch = (q: Part, x: number, w: number, i: number): void => {
  const r = w / 2, y = HI - r, bar = 3.16, z = -0.33; q.pane({ x, w, lo: bar, hi: HI, arch: true }, z, C.gate, 1, 0, 0.06, '#2b2f31');
  q.detail(0.05, () => { const n = Math.round(w / 0.3); for (let k = -n; k <= n; k++) for (const s of [-1, 1]) { const at = (t: number): V3 => [x + (k * w) / n / 1 + s * t, bar + t * 1.5, z + 0.05], ins = (p: V3): boolean => Math.abs(p[0] - x) < r - 0.02 && (p[1] < y || Math.hypot(p[0] - x, p[1] - y) < r - 0.02) && p[1] >= bar; let a = -1, b = -1; for (let t = 0; t <= 1; t += 0.05) if (ins(at(t))) { if (a < 0) a = t; b = t; } if (b > a && a >= 0) q.limb(C.iron, at(a), at(b), 0.011, 0.011, 4); } });
  q.box(C.gate, x - r, x + r, bar - 0.12, bar + 0.05, z - 0.03, z + 0.12); q.box(C.gate, x - r, x + r, -0.4, bar - 0.12, z - 0.05, z); q.box('#2a2726', x - 0.015, x + 0.015, 0, bar - 0.12, z, z + 0.012); q.box('#8d877b', x - r, x + r, -1, 0.02, z - 0.05, 0.1);
  if (i === 1) for (const s of [-1, 1]) { panel(q, 'sash#433e3a', x + s * 0.53 - 0.42, x + s * 0.53 + 0.42, 0.18, 0.95, z, 0.07, 0.05); panel(q, 'sash#433e3a', x + s * 0.53 - 0.42, x + s * 0.53 + 0.42, 1.05, 2.85, z, 0.09, 0.06); q.detail(0.05, () => { palmette(q, 'sash#4a4540', x + s * 0.53, 1.35, 0.5, 0.42, z + 0.03); q.arc('sash#4a4540', x + s * 0.53, 2.2, 0.14, 0.2, z, z + 0.07, 0, Math.PI * 2, 12); }); q.ball('brass#8c7a4c', [x + s * 0.08, 1.12, z + 0.06], 0.035, 6); } else for (const s of [-1, 1]) for (const [a, b] of [[0.2, 1.4], [1.55, 2.95]]) panel(q, 'sash#3d3a37', x + s * w * 0.25 - w * 0.2, x + s * w * 0.25 + w * 0.2, a, b, z, 0.06, 0.02);
  const paper = (u: number, v: number, a: number, b: number, m: Mat): void => q.box(m, x + u, x + u + a, v, v + b, z + 0.02, z + 0.03);
  if (i === 2 || i === 3) { paper(-r + 0.35, 1.75, 0.42, 0.7, '#c6cace'); paper(-r + 0.9, 1.72, 0.92, 0.72, '#234a5c'); q.detail(0.03, () => { q.text('#cfd6d8', 'GARAGENPLÄTZE', x - r + 1.36, 2.24, 0.09, z + 0.032, 0, 6.4, true); q.text('#cfd6d8', 'ZU VERMIETEN', x - r + 1.36, 2.09, 0.09, z + 0.032, 0, 6.4, true); }); paper(-r + 0.5, 1.02, 0.34, 0.55, '#9d988a'); if (i === 3) paper(-r + 1.15, 1.05, 0.24, 0.42, '#b5a65a'); }
  if (i === 4) { paper(0.14, 1.32, 0.36, 0.36, '#d2cfcb'); paper(0.16, 0.92, 0.3, 0.34, '#c9c4be'); }
};
const holes: Hole[] = ARCH.map(([x, w]) => ({ x, w, lo: 0, hi: HI, arch: true, as: 'none', open: true, ring: 0.02 }));
const no15 = base([{ a: 0, b: L, top: 6.05, wall: C.smooth, trim: C.smooth, course: 0, foot: [0.1, 0.02, C.smooth], holes }], (q) => {
  q.box(C.smooth, 0, L, -1.6, -0.2, -0.3, 0.16);
  rockWall(q, C.rock, 0, L, 1.06, 6.02, 12, 0.92, 0.13, (lo, hi) => ARCH.map(([x, w]) => besideArch(x, w / 2, 0.84, HI - w / 2, 0.17, lo, hi)));
  let a = 0; for (const [x, w] of [...ARCH, [L + 1.36, 2.72 - 0.34] as const]) { const b = Math.min(L, x - w / 2 - 0.17); q.box(C.smooth, a, b, -0.4, 0.16, 0, 0.24); q.box(C.smooth, a, b, 0.16, 0.3, 0, 0.19); const n = Math.max(1, Math.round((b - a) / 1.5)); for (let k = 0; k < n; k++) rockBlock(q, C.rock, a + 0.03 + ((b - a - 0.06) * k) / n, a + 0.03 + ((b - a - 0.06) * (k + 1)) / n - 0.01, 0.32, 0.84, 0.16); q.run([[a, 0], [a, 0.2], [b, 0.2], [b, 0]], [[-0.02, 0.86], [0.03, 0.9], [0.05, 1.0], [-0.2, 1.05]], C.smooth); a = x + w / 2 + 0.17; }
  ARCH.forEach(([x, w], i) => { const r = w / 2, y = HI - r; for (const [d, e, z] of [[0, 0.07, 0.05], [0.07, 0.17, 0.12]]) { q.arc(C.smooth, x, y, r + d, r + e, 0, z, 0, Math.PI, 18); for (const s of [-1, 1]) q.box(C.smooth, x + s * (r + (d + e) / 2) - (e - d) / 2, x + s * (r + (d + e) / 2) + (e - d) / 2, -0.4, y, 0, z); } rockArch(q, C.rock, x, y, r + 0.18, r + 0.8, 15, 0.14); mask(q, C.smooth, x, HI + 0.55, 0.16, 0.66); q.prism(C.smooth, [[x - 0.16, HI + 0.12], [x + 0.16, HI + 0.12], [x + 0.24, HI + 0.86], [x - 0.24, HI + 0.86]], 0, 0.2); inArch(q, x, w, i); });
  for (const s of [-1, 1]) { const x = ARCH[1][0] + s * 1.5; q.box('#7d7a74', x - 0.02, x + 0.02, 3.05, 3.1, 0, 0.3); q.box('lamp#d9d3c4', x - 0.08, x + 0.08, 2.92, 3.2, 0.24, 0.4); }
  // the other storey of blocks: smooth frames round the windows
  const W1: Pt2[] = X.map((x, i) => (i % 6 ? [x - 0.8, x + 0.8] : [x - 1.38, x + 1.38])); rockWall(q, C.rock, 0, L, 6.5, 9.0, 6, 0.95, 0.13, (lo) => (lo > 8.55 ? [] : W1.map(([u, v]): Pt2 => [u, v])));
  X.forEach((x, i) => { for (const c of i % 6 ? [0] : [-0.75, 0.75]) { const h = i % 6 ? 0.625 : 0.43; panel(q, C.smooth, x + c - h - 0.17, x + c + h + 0.17, 6.5, 8.72, 0, 0.17, 0.1); panel(q, C.smooth, x + c - h - 0.08, x + c + h + 0.08, 6.5, 8.63, 0, 0.08, 0.13); } if (!(i % 6)) q.box(C.smooth, x - 0.15, x + 0.15, 6.5, 8.6, 0, 0.09); axis(q, x, !(i % 6)); });
  for (let i = 0; i < 6; i++) { const m = i === 0 ? 5.18 : i === 5 ? L - 5.18 : (X[i] + X[i + 1]) / 2; for (const s of [-1, 1]) lisene(q, m + s * 0.5, 0.42); } for (const x of [0.42, 1.2, L - 1.2, L - 0.42]) lisene(q, x, 0.42);
  for (const [x, d] of [[0, 1], [L, -1]] as const) for (let k = 0; k < 24; k++) { const w = k % 2 ? 0.5 : 0.8, y = 10.1 + k * 0.415; if (Math.abs(y - 15) > 0.01) q.box(C.trim, d > 0 ? x : x - w, d > 0 ? x + w : x, y + 0.035, y + 0.38, 0, 0.09); }
  const n = 33, s = L / n; for (let k = 0; k < n; k++) bay15(q, (k + 0.5) * s, s / 2); for (const x of [5.3, 13.0, 16.1, 18.8, 25.2]) dormer(q, x); q.box('#d5d4d0', 0.05, L - 0.05, 25.05, 25.5, -0.5, -0.36);
});
const wide = { w: 0.86 }, N15: FrontPlan = {
  house: 'context-1940', photos: ['commons:Esslinggasse 14.JPG', 'commons:Esslinggasse 15.JPG'], shop: -1, open: true, top: 25.05, wall: C.wall, trim: C.trim, rough: C.rock, sashes: C.sash,
  lines: [{ edges: [2], at: share(X, L), rows: Object.fromEntries([0.75, 0.68, 0.7, 0.81].map((d, i) => [String(i + 1), { at: share([X[0] - d, X[0] + d, ...X.slice(1, 6), X[6] - d, X[6] + d], L), bays: Object.fromEntries(['0', '1', '7', '8'].map((k) => [k, i === 3 ? { w: 1.08 } : wide])) }])) }],
  rows: [none, { ...flat, y: [6.05, 9.4], lo: 6.5, hi: 8.55, w: 1.25, sash: two, wall: C.smooth }, { ...flat, y: [9.4, 15.2], lo: 11.0, hi: 13.76, w: 1.34, sash: two }, { ...flat, y: [15.2, 20.6], lo: 16.02, hi: 18.42, w: 1.3, sash: two }, { ...flat, y: [20.6, 25.05], lo: 21.02, hi: 23.2, w: 1.2, sash: two, arch: true }],
  members: [...placed(S, [['No15', 0]]), { is: 'cornice', y: [6.0, 6.48], d: 0.3, under: 'teeth', m: C.smooth }, { is: 'cornice', y: [9.42, 10.06], d: 0.42, under: 'teeth', m: C.smooth }, { is: 'cornice', y: [20.56, 21.0], d: 0.28, under: 'none' }, { is: 'belt', y: [23.6, 23.84], d: 0.18 }, { is: 'cornice', y: [23.96, 25.05], d: 0.95, under: 'none' }],
};
export const frontsC: FrontPlan[] = [N15];
export const esslingC: Pieces = { esslingNo15: no15 };

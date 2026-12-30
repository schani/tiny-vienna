import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { GLASS } from './councilKit';
import { chance, type Pt } from './laneKit';
import { from, NONE, place } from './lineKit';

/** Judengasse 1a: plain pale post-war house, five storeys of deep windows without frames, wide thin eaves with a green gutter, a white dormer over every axis. The ground floor is left to the shops of the map. See judengasse1a.photos.md. Heights count from the foot of the house. */
export const pieces: Pieces = {};
type V3 = [number, number, number];
const WALL = '#bcb7a9', REVEAL = '#aaa598', SOFFIT = '#a29d88', GREEN: Mat = 'sash#a3ae90', SILL: Mat = 'sash#4c443a', WHITE: Mat = 'sash#d6d6d1', DORMER: Mat = 'sash#c9cac5', ROOF: Mat = 'sash#6a6965', SEAM: Mat = 'sash#5c5b58', BASE = 3.2, TOP = 17.95, L = 31.56, W = 1.12, H = W / 2, Z = -0.28;
const F: Pt[] = [[3.88, 5.78], [6.82, 8.72], [9.76, 11.66], [12.66, 14.46], [15.42, 17.1]], X = from(2.32, 12, 2.53);

const axis = (q: Part, x: number, v: number): void => stamp(q, `jg1a axis ${v}`, x, 0, 0, (g) => F.forEach(([lo, hi], i) => { const seed = v * 11 + i * 3 + 1;
  g.pane({ x: 0, w: W, lo, hi }, Z, WHITE, 1, 1, 0.065, GLASS); g.box(WHITE, -0.055, 0.055, lo, hi, Z, Z + 0.06, true);
  if (chance(seed, 2) < 0.65) { const t = chance(seed, 7) < 0.35 ? lo + (hi - lo) * 0.45 : lo + 0.07, m: Mat = chance(seed, 9) < 0.3 ? 'sash#a29c90' : 'sash#c2bfb5'; for (const s of [-1, 1]) if (chance(seed, s + 4) < 0.75) g.flat(m, s < 0 ? -H + 0.07 : 0.055, s < 0 ? -0.055 : H - 0.07, t, hi - 0.07, Z + 0.012); }
  // thin strip over the opening, dark sill, low rail with pins behind it
  g.box(REVEAL, -H - 0.05, H + 0.05, hi, hi + 0.035, 0, 0.045, true); g.box('#8d887b', -H - 0.05, H + 0.05, hi - 0.008, hi, 0, 0.045, true); g.box(SILL, -H - 0.09, H + 0.05, lo - 0.045, lo, Z, 0.075, true);
  g.detail(0.025, () => { g.box('sash#c9c7c0', -H, H, lo + 0.17, lo + 0.19, -0.1, -0.08, true); for (let k = 0; k < 13; k++) { const u = -H + 0.045 + (k * (W - 0.09)) / 12; g.box('sash#c9c7c0', u - 0.009, u + 0.009, lo, lo + 0.17, -0.096, -0.084, true); } }); }));

const dormer = (q: Part, x: number, v: number): void => stamp(q, `jg1a dormer ${v}`, x, 0, -1.25, (g) => { const y = 21.0, t = 23.16; g.box(DORMER, -0.9, 0.9, y, 21.72, -1.4, 0, true); for (const s of [-1, 1]) g.box(DORMER, s < 0 ? -0.9 : 0.6, s < 0 ? -0.6 : 0.9, 21.72, t, -1.4, 0, true); g.box(DORMER, -0.6, 0.6, 22.94, t, -1.4, 0, true); g.box(DORMER, -0.97, 0.97, t, t + 0.09, -1.5, 0.08); g.box('sash#9b9c97', -0.66, 0.66, 21.69, 21.73, -0.1, 0.05, true);
  g.pane({ x: 0, w: 1.2, lo: 21.72, hi: 22.94 }, -0.1, WHITE, 1, 1, 0.065, GLASS); g.box(WHITE, -0.05, 0.05, 21.72, 22.94, -0.1, -0.04, true); if (v % 2) g.flat('sash#b9b6ac', -0.53, -0.05, 21.79, 22.87, -0.088); });

pieces.judengasse1a = (p) => {
  p.wall(WALL, 0, L, BASE, TOP, X.flatMap((x) => F.map(([lo, hi]): Win => ({ x, w: W, lo, hi }))), 0, 0.3); X.forEach((x, k) => axis(p, x, Math.floor(chance(k, 5) * 7)));
  p.box('#8f8a7d', 0, L, BASE - 0.02, BASE + 0.015, 0, 0.05, true); p.box(WALL, 0, L, BASE + 0.015, BASE + 0.08, 0, 0.055, true);
  // cooling box in the last window of the first floor, pipe at the joint to no. 3
  p.box('sash#3a3933', X[11] + 0.06, X[11] + 0.52, 3.9, 4.32, Z, 0.03, true); p.detail(0.02, () => { for (let k = 0; k < 7; k++) p.box('sash#24231f', X[11] + 0.1, X[11] + 0.48, 3.95 + k * 0.05, 3.965 + k * 0.05, 0.03, 0.036, true); }); p.limb('sash#c3c0b6', [L - 0.09, BASE, 0.045], [L - 0.09, TOP, 0.045], 0.03, 0.03, 6); p.detail(0.03, () => { for (let y = 4.4; y < 17.5; y += 2.6) p.box('sash#8b8980', L - 0.14, L - 0.04, y, y + 0.035, 0, 0.085, true); });
  // eaves: thin slab, gutter
  const d = 0.68; p.quad(SOFFIT, [0, TOP, 0], [L, TOP, 0], [L, TOP + 0.05, d], [0, TOP + 0.05, d]); p.box(SOFFIT, 0, L, TOP + 0.05, TOP + 0.13, 0, d + 0.01); p.box('sash#4f4d46', 0, L, TOP + 0.13, TOP + 0.155, 0, d + 0.03); p.run([[0, 0], [L, 0]], [[d, TOP + 0.15], [d + 0.09, TOP + 0.155], [d + 0.13, TOP + 0.21], [d + 0.13, TOP + 0.27], [d + 0.1, TOP + 0.27], [d + 0.06, TOP + 0.2]], GREEN); for (const x of [0.01, L - 0.01]) for (const s of [-1, 1]) { const g = new Part(), o: Pt[] = [[0, TOP], [d + 0.01, TOP + 0.05], [d + 0.13, TOP + 0.21], [d + 0.13, TOP + 0.27], [0, TOP + 0.27]]; g.prism(SOFFIT, s < 0 ? o.map(([a, b]): Pt => [-a, b]).reverse() : o, -0.01, 0.01); p.add(g, x, 0, 0, (-s * Math.PI) / 2); }
  // roof: steep front with seams, a step, flat behind; its dormers and chimneys
  const y0 = TOP + 0.22, z0 = d + 0.02, a: V3 = [0, 26.27, -4.3], b: V3 = [32.09, 26.27, -4.9], up = (v: V3, h: number): V3 => [v[0], v[1] + h, v[2]], c: V3 = [0, 28.62, -5.7], e: V3 = [32.25, 28.45, -6.3];
  p.quad(ROOF, [0, y0, z0], [L, y0, z0], b, a); p.quad(ROOF, a, b, up(b, 0.53), up(a, 0.53)); p.quad(ROOF, up(a, 0.53), up(b, 0.53), e, c); p.detail(0.04, () => { for (let k = 0; k <= 48; k++) { const t = k / 48, u = (q: V3, r: V3): V3 => [q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t + 0.01, q[2] + (r[2] - q[2]) * t + 0.01]; p.limb(SEAM, u([0, y0, z0], [L, y0, z0]), u(a, b), 0.016, 0.016, 3); } });
  const DECK = '#777975', D = (x: number, z: number, y: number): V3 => [x, y, z]; for (const [q, r, s] of [[c, e, D(31.8, -14, 27.92)], [c, D(31.8, -14, 27.92), D(-0.2, -14.1, 27.87)], [e, D(32.7, -9.8, 28.3), D(31.8, -9.8, 28.3)], [D(12.4, -14.05, 27.87), D(19.3, -14.05, 27.89), D(19.3, -16.6, 27.66)], [D(12.4, -14.05, 27.87), D(19.3, -16.6, 27.66), D(12.5, -16.7, 27.65)]] as Array<[V3, V3, V3]>) p.up(DECK, q, r, s);
  X.forEach((x, k) => dormer(p, x, k % 5)); for (const [x, z, l, h] of [[21.4, -10.25, 4.7, 1.93], [28.1, -9.9, 4.4, 1.4]]) { p.box('#8f8c84', x - 0.4, x + 0.4, 27.6, 28.2 + h, z - l / 2, z + l / 2); p.box('#77756e', x - 0.46, x + 0.46, 28.2 + h, 28.27 + h, z - l / 2 - 0.06, z + l / 2 + 0.06); }
  // side of the taller corner house above this roof, and our own side above no. 3
  const side = (m: string, x: (z: number) => number, o: Pt[], s: number): void => { for (let i = 1; i + 1 < o.length; i++) { const t = [o[0], o[i], o[i + 1]].map(([z, y]): V3 => [x(z), y, z]); p.tri(m, ...((s > 0 ? t : t.reverse()) as [V3, V3, V3])); } };
  side('#b1ada1', () => 0.012, [[0, 17.9], [-5.8, 26], [-5.8, 28.8], [-4.3, 27.0], [0, 22.5]], 1); side(WALL, (z) => L - z * 0.11, [[0, 17], [-6.3, 17], [-6.3, 28.45], [-4.9, 26.8], [-4.9, 26.27], [0, 19.15]], 1);
};

export const fronts: FrontPlan[] = [
  { house: 'context-202', photos: ['commons:Judengasse 3.jpg', 'commons:Wiener Judengasse01.jpg'], shop: BASE, wall: WALL, trim: SOFFIT, sashes: WHITE, rows: [NONE], top: TOP, clear: 1.4, lines: [{ edges: [6], at: [0.5] }, { edges: [7], at: [0.5] }], members: [place(0, L, []).put('judengasse1a')] },
];

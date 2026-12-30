import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { all, bay, type Draw, ground, type Hole, type Pt } from './laneKit';

/** Brandstätte 8, Zum roten Igel: smooth grey house of 1906, bays on hollow corbels, a round tower at the corner with the hedgehog in glazed tiles. */
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, W = '#c0bcb4', T = '#c6c2ba', EDGE = '#8a857c', ROUGH = '#8f8d88', WHITE = 'sash#dedcd6', BLACK = 'sash#1d1e1f', GREEN = 'metal#7b9688', CAP = 'metal#6d716f';
const place = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long); return { at, long, xs, on, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};
const A = place(0, 13.93, [1.35, 3.35, 10.35, 12.35]), B = place(10, 18.83, [1.6, 3.7, 12.1, 14.4, 16.9]);
export const pieces: Pieces = {};

// ---------------------------------------------------------------- the two sides
/** half round fields over the ledge that joins two windows */
const lunettes = (pairs: Pt[]): Draw => (p) => { for (const [a, b] of pairs) { p.box(EDGE, a - 0.75, b + 0.75, 20.2, 20.32, 0, 0.26, true); p.box(T, a - 0.7, b + 0.7, 20.1, 20.2, 0, 0.14, true); for (const x of a === b ? [a] : [a, b]) { p.arc(T, x, 20.32, 0, 0.42, 0, 0.05, 0, Math.PI, 12); p.arc(T, x, 20.32, 0.4, 0.47, 0, 0.09, 0, Math.PI, 12); p.detail(0.05, () => { for (let k = 1; k < 6; k++) { const t = (k * Math.PI) / 6; p.limb(T, [x + Math.cos(t) * 0.1, 20.36 + Math.sin(t) * 0.08, 0.06], [x + Math.cos(t) * 0.34, 20.34 + Math.sin(t) * 0.34, 0.06], 0.03, 0.045, 4); } }); } } };
const BAY = bay({ w: 3.7, face: 2.5, d: 0.62, rows: [[8.25, 13.6], [13.6, 17.0], [17.0, 21.35], [21.35, 24.2]], wins: [[9.2, 11.8], [13.95, 16.3], [17.75, 20.05], [21.75, 23.8]], front: 1.95, side: 0, wall: W, trim: T, sash: WHITE, foot: 0.75, cap: 0.35, roof: CAP, ledge: 0.06, frame: 0.06, grid: [3, 2] });
/** small gable over the ledge of the bay's window */
const roofed: Draw = (p, { x0: x }) => { p.box(EDGE, x - 1.15, x + 1.15, 20.18, 20.3, 0.62, 0.86, true); p.prism(T, [[x - 0.42, 20.3], [x + 0.42, 20.3], [x, 20.95]], 0.62, 0.7); p.prism(EDGE, [[x - 0.28, 20.36], [x + 0.28, 20.36], [x, 20.8]], 0.7, 0.72); };
pieces.riBay = all(BAY, roofed);
const glass = (x: number, w: number, kind: Hole['kind'], enter = false, o: Partial<Hole> = {}): Hole => ({ x, w, lo: enter ? 0.04 : 0.35, hi: 3.2, is: 'shop', kind, m: BLACK, enter, deep: 0.22, ...o });
const mezz = (long: number, list: Array<[number, number]>): Draw => (p) => { const q = new Part(); ground(long, 3.95, list.map(([x, w]): Hole => ({ x, w, lo: 0.3, hi: 3.1, is: 'window', m: WHITE, sash: [w > 2 ? 4 : w > 1.4 ? 3 : 2, 2], deep: 0.3 })), { wall: W, h: 0.95, len: 2.2, d: 0.02, gap: 0.03 })(q, { x0: 0, y: 0 } as never); p.add(q, 0, 4.3, 0); };
pieces.riFootA = all(ground(13.93, 4.3, [glass(1.4, 1.9, 'home'), glass(3.9, 1.8, 'home', true), glass(7.0, 3.0, 'home', false, { lo: 0.6 }), glass(11.4, 3.9, 'food', false, { hi: 3.6 })], { wall: ROUGH, h: 0.34, len: 0.9, d: 0.04, foot: 0.4, footM: '#6c6a66' }), mezz(13.93, [[1.35, 0.95], [3.35, 0.95], [7.0, 1.95], [11.35, 2.4]]), (p) => { p.box('#1d3b2c', 0.4, 4.6, 3.3, 4.1, 0, 0.16); p.text('#c9b36a', 'Komolka', 2.5, 3.5, 0.44, 0.16, 0.02, 6.2, true); p.box('#2a2b2c', 9.4, 13.4, 3.6, 4.15, 0, 0.12); });
pieces.riFootB = all(ground(18.83, 4.3, [glass(1.8, 2.6, 'luxury'), glass(5.0, 2.6, 'luxury'), { x: 8.0, w: 1.7, hi: 3.3, is: 'gate', m: 'sash#3d322a', leaves: 2, fan: 2.6, trim: 0.14, tm: T }, glass(11.3, 2.7, 'restaurant'), glass(14.2, 1.7, 'restaurant', true), glass(16.9, 2.5, 'restaurant')], { wall: ROUGH, h: 0.34, len: 0.9, d: 0.04, foot: 0.4, footM: '#6c6a66' }), mezz(18.83, [[1.6, 1.5], [4.3, 1.5], [8.0, 1.95], [11.6, 1.5], [14.4, 0.95], [16.9, 0.95]]));
pieces.riDressA = lunettes([[1.35, 3.35], [10.35, 12.35]]); pieces.riDressB = lunettes([[1.6, 3.7], [12.1, 14.4], [16.9, 16.9]]);

// ---------------------------------------------------------------- the tower, in metres of the city's map
const O: Pt = [73.44, -445.61], U: Pt = [11.43 / 13.935, 7.97 / 13.935], own = ([x, z]: Pt): Pt => { const a = x - O[0], b = z - O[1]; return [a * U[0] + b * U[1], -a * U[1] + b * U[0]]; };
/** corners cut off again and again until they are round; the ends stay */
const soft = (pts: Pt[], n = 2): Pt[] => { let o = pts; for (let k = 0; k < n; k++) o = [o[0], ...o.slice(0, -1).flatMap((a, i): Pt[] => { const b = o[i + 1], mix = (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; return [...(i ? [mix(0.25)] : []), ...(i < o.length - 2 ? [mix(0.75)] : [])]; }), o[o.length - 1]]; return o; };
const C1 = soft([[84.87, -437.64], [84.76, -436.77], [84.95, -435.87], [85.6, -435.44]].map((q) => own(q as Pt))), C2 = soft([[89.5, -432.82], [90.33, -432.27], [90.9, -432.15], [91.68, -432.42], [92.23, -433.14], [92.68, -433.92]].map((q) => own(q as Pt))), C3 = soft([[94.75, -437.48], [95.06, -438.02], [94.7, -439.19], [93.91, -439.75]].map((q) => own(q as Pt)));
const PATH: Pt[] = [...C1, ...C2, ...C3], FRONTS: Array<[Pt, Pt]> = [[C1[C1.length - 1], C2[0]], [C2[C2.length - 1], C3[0]]], ROUND: Array<[Pt, Pt]> = [C1, C2, C3].flatMap((c) => c.slice(1).map((b, i): [Pt, Pt] => [c[i], b]));
const EAVE = 26.15, FLOORS: Array<{ y: Pt; lo: number; hi: number }> = [{ y: [8.2, 12.9], lo: 9.3, hi: 11.9 }, { y: [12.9, 17.1], lo: 13.95, hi: 16.4 }, { y: [17.1, 21.7], lo: 17.9, hi: 20.2 }, { y: [21.7, 25.1], lo: 22.15, hi: 24.35 }];
/** steady shade for the same tile at each start */
const vary = (i: number): number => { const v = Math.sin(i * 91.7) * 43758.5453; return v - Math.floor(v); };
const SKY = ['#5f86ad', '#7396b8', '#547aa2', '#86a3bd'], OCHRE = ['#b98a42', '#ad7d3a', '#c0944e'], RED = ['#4a2524', '#54292a'], NIGHT = '#1b1b20', LIME = '#cfccc2';
/** half the width of the picture, by the distance from its top */
const HALF: Pt[] = [[0, 0.02], [0.47, 0.73], [0.9, 0.8], [1.28, 1.07], [1.32, 0.98], [1.65, 0.76], [2.1, 0.8], [2.5, 0.97], [2.85, 1.2], [2.9, 1.05], [3.2, 0.6], [3.66, 0.54], [3.9, 0.02]];
const half = (v: number): number => { const i = Math.max(1, HALF.findIndex(([a]) => a >= v)), [a, b] = [HALF[i - 1], HALF[i]]; return a[1] + ((b[1] - a[1]) * (v - a[0])) / (b[0] - a[0]); };
const colour = (u: number, v: number, i: number): Mat => {
  const roof = 0.72 + 0.62 * (0.85 - u) * (0.85 - u) * 0.55, bow = v - 0.1 * u * u, pick = (l: string[]): string => l[Math.floor(vary(i) * l.length)];
  if (bow > 3.62) return NIGHT; if (bow > 3.55) return LIME; if (bow > 3.2) return NIGHT; if (bow > 3.1) return LIME;
  if (bow > 2.62) return NIGHT; if (bow > 2.45) return LIME;
  if (v > roof + 0.42) return pick(OCHRE); if (v > roof) return pick(RED);
  const m = Math.hypot(u + 0.32, v - 0.62), n = Math.hypot(u + 0.2, v - 0.55); return m < 0.4 && n > 0.36 ? LIME : pick(SKY);
};
/** the inn as it was, the red hedgehog and the year, on tiles that follow the round of the corner; top of the picture at y */
const picture = (p: Part, y: number): void => {
  const len: number[] = [0]; for (let i = 1; i < C2.length; i++) len.push(len[i - 1] + Math.hypot(C2[i][0] - C2[i - 1][0], C2[i][1] - C2[i - 1][1])); const c = (len[len.length - 1]) / 2;
  const at = (u: number, v: number, z: number): V3 => { const s = Math.max(0.001, Math.min(len[len.length - 1] - 0.001, c + u)), i = Math.max(1, len.findIndex((l) => l >= s)), [a, b] = [C2[i - 1], C2[i]], t = (s - len[i - 1]) / (len[i] - len[i - 1]), d = len[i] - len[i - 1], n: Pt = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; return [a[0] + (b[0] - a[0]) * t + n[0] * z, y - v, a[1] + (b[1] - a[1]) * t + n[1] * z]; };
  const rows = 39, cols = 12; for (let j = 0; j < rows; j++) { const [v, w] = [(j * 3.9) / rows, ((j + 1) * 3.9) / rows], [h, g] = [half(v), half(w)]; for (let k = 0; k < cols; k++) { const [a, b] = [(k / cols) * 2 - 1, ((k + 1) / cols) * 2 - 1]; p.quad(colour(((a + b) / 2) * ((h + g) / 2), (v + w) / 2, (j >> 1) * 7 + (k >> 1)), at(a * g, w, 0.07), at(b * g, w, 0.07), at(b * h, v, 0.07), at(a * h, v, 0.07)); } }
  // rim of white plaster
  for (const s of [-1, 1]) for (let i = 0; i + 1 < HALF.length; i++) { const n = Math.max(1, Math.round((HALF[i + 1][0] - HALF[i][0]) / 0.2)); for (let k = 0; k < n; k++) { const q = (t: number): V3 => { const v = HALF[i][0] + (HALF[i + 1][0] - HALF[i][0]) * t; return at(s * (half(v + (t ? 0 : 0.0001)) + 0.03), v, 0.09); }; p.limb('#d0cdc6', q(k / n), q((k + 1) / n), 0.065, 0.065, 6); } }
  const put = (m: Mat, u: number, v: number, w: number, h: number, z = 0.085): void => p.quad(m, at(u - w / 2, v + h, z), at(u + w / 2, v + h, z), at(u + w / 2, v, z), at(u - w / 2, v, z));
  p.detail(0.05, () => {
    for (const [u, v] of [[-0.3, 1.52], [-0.08, 1.4], [0.14, 1.32], [0.36, 1.28], [0.6, 1.28], [-0.42, 1.8], [-0.18, 1.72], [0.06, 1.66], [0.3, 1.62], [0.56, 1.62], [-0.5, 2.06], [0.34, 1.96], [0.58, 1.94]]) { put('#d8c792', u, v - 0.02, 0.12, 0.2, 0.08); put('#5d6b6c', u, v, 0.085, 0.16, 0.086); }
    for (const u of [-0.42, -0.2, 0.04]) put('#23493a', u, 2.12, 0.17, 0.18); put('#d9a43c', 0.52, 2.18, 0.12, 0.2); for (const [u, v] of [[0.32, 0.6], [-0.2, 0.98]]) { put('#c79a58', u, v, 0.12, 0.2); put('#4a2524', u, v - 0.05, 0.18, 0.06); }
    for (const u of [-0.1, 0.15, 0.4, 0.62]) put('#d6d2c6', u, 0.92 + (0.62 - u) * 0.18, 0.1, 0.1);
  });
  for (let k = 0; k < 9; k++) { const t = k / 8, u = -0.5 + t * 0.95, h = 0.12 + 0.24 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.9)); put(k % 2 ? '#7e1f24' : '#8b272a', u + 0.05, 3.06 - h, 0.13, h, 0.09); if (k > 1) for (const e of [-0.04, 0.03]) p.limb('#7e1f24', at(u + 0.05 + e, 3.08 - h, 0.09), at(u + 0.13 + e, 3.02 - h, 0.1), 0.018, 0.006, 4); } p.limb('#7e1f24', at(-0.46, 2.98, 0.09), at(-0.62, 3.03, 0.09), 0.05, 0.015, 5);
  const q = new Part(); q.text('#6f8f96', '1906', 0, -3.49, 0.23, 0, 0.012, 7); p.add(q, ...((): [number, number, number, number] => { const [a, b, o] = [at(-0.3, 0, 0), at(0.3, 0, 0), at(0, 0, 0.1)]; return [o[0], y, o[2], Math.atan2(a[2] - b[2], b[0] - a[0])]; })());
};
pieces.riTower = (p) => {
  const plain = (a: Pt, b: Pt): void => p.on(a, b, (s, l) => s.wall(W, 0, l, 8.2, 25.1, [], 0, 0.1)); for (const [a, b] of ROUND) plain(a, b);
  for (const [a, b] of FRONTS) p.on(a, b, (s, l) => FLOORS.forEach((f, k) => {
    const w: Win = { x: l / 2, w: 2.35, lo: f.lo, hi: f.hi }; s.wall(W, 0, l, f.y[0], f.y[1], [w], 0, 0.28); s.casement(w, -0.24, WHITE, 3, 2); s.box(EDGE, w.x - 1.24, w.x + 1.24, f.lo - 0.09, f.lo, 0, 0.12, true);
    if (k === 2) { s.box(EDGE, w.x - 1.55, w.x + 1.55, f.hi + 0.18, f.hi + 0.32, 0, 0.42, true); s.box(T, w.x - 1.45, w.x + 1.45, f.hi + 0.06, f.hi + 0.18, 0, 0.26, true); s.prism(T, [[w.x - 0.6, f.hi + 0.32], [w.x + 0.6, f.hi + 0.32], [w.x + 0.45, f.hi + 0.6], [w.x, f.hi + 0.8], [w.x - 0.45, f.hi + 0.6]], 0, 0.06); for (const e of [-1, 1]) s.box(T, w.x + e * 1.36 - 0.13, w.x + e * 1.36 + 0.13, f.lo - 0.7, f.hi + 0.06, 0, 0.1); }
    // fluted strips beside the window of the top storey
    if (k === 3) for (const e of [-1, 1]) { const c = w.x + e * 1.55; for (let i = 0; i < 4; i++) s.prism(T, [[c - 0.32 + i * 0.16, f.lo - 0.2 + i * 0.05], [c - 0.19 + i * 0.16, f.lo - 0.2 + i * 0.05], [c - 0.19 + i * 0.16, f.hi + 0.3], [c - 0.32 + i * 0.16, f.hi + 0.3]], 0, 0.05); }
    s.detail(0.03, () => { if (k < 3) for (let y = f.y[0] + 0.85; y < f.y[1] - 0.1; y += 0.85) { const cut = y > f.lo - 0.1 && y < f.hi + 0.05; for (const [u, v] of cut ? [[0.15, w.x - 1.2], [w.x + 1.2, l - 0.15]] : [[0.15, l - 0.15]]) s.flat('#98938a', u, v, y, y + 0.03, 0.006); } });
  }));
  // underside: the tower swells out over the storey above the shops
  p.curve(() => p.run(PATH, [[-0.55, 7.75], [-0.42, 7.76], [-0.2, 7.84], [-0.06, 8.0], [0, 8.22]], W)); p.run(PATH, [[0, 21.46], [0.06, 21.5], [0.18, 21.58], [0.18, 21.68], [0, 21.75]], EDGE); p.run(PATH, [[0, 24.72], [0.06, 24.75], [0.06, 24.86], [0, 24.9]], T);
  p.run(PATH, [[0, 25.05], [0.14, 25.12], [0.14, 25.25], [0.22, 25.3], [0.22, 25.62], [0.72, 25.72], [0.78, 25.84], [0.86, 25.98], [0.86, 26.08]], T); p.run(PATH, [[0.86, 26.08], [0.88, 26.15], [-0.1, 26.3]], CAP);
  let rest = 0.4; for (let i = 0; i + 1 < PATH.length; i++) p.on(PATH[i], PATH[i + 1], (s, l) => { let x = rest; for (; x < l; x += 0.95) s.box(T, x - 0.17, x + 0.17, 25.36, 25.6, 0.2, 0.6); rest = x - l; });
  picture(p, 21.05);
  // copper: a steep belt with a round dormer on each side and at the corner, tiles above
  p.run(PATH, [[-0.12, 26.25], [-0.12, 26.55], [-0.3, 26.62], [-0.42, 27.6], [-0.62, 28.5]], GREEN); p.run(PATH, [[-0.62, 28.5], [-0.44, 28.56], [-0.44, 28.74], [-0.75, 28.8]], GREEN);
  const n = PATH.length, c: Pt = [PATH.reduce((s, q) => s + q[0], 0) / n, PATH.reduce((s, q) => s + q[1], 0) / n], inn = (q: Pt): V3 => [q[0] + (c[0] - q[0]) * 0.17, 28.78, q[1] + (c[1] - q[1]) * 0.17]; for (let i = 0; i < n; i++) p.up('tile#6f4a3c', inn(PATH[i]), inn(PATH[(i + 1) % n]), [c[0], 30.9, c[1]]);
  const dormer = (s: Part, x: number): void => stamp(s, 'ri dormer', x, 26.35, 0, (q) => { const m = 11, at = (i: number, r: number): Pt => { const t = (i / m) * 2 - 1; return [t * r, 1.15 + 0.62 * Math.sqrt(Math.max(0, 1 - t * t * 0.92)) * (r / 1.15)]; }; q.flat('glass#2f3a3c', -0.8, 0.8, 0.25, 1.4, -0.12); for (const u of [-0.8, 0, 0.8]) q.box(WHITE, u - 0.05, u + 0.05, 0.25, 1.4, -0.12, -0.05); q.box(GREEN, -1.15, 1.15, 0, 0.25, -0.6, 0.05); for (const e of [-1, 1]) q.box(GREEN, e * 1.0 - 0.18, e * 1.0 + 0.18, 0.25, 1.35, -0.6, 0.0); for (let i = 0; i < m; i++) { const [a, b, f, g] = [at(i, 1.0), at(i + 1, 1.0), at(i, 1.32), at(i + 1, 1.32)]; q.quad(GREEN, [a[0], 1.3, -0.08], [b[0], 1.3, -0.08], [b[0], b[1], -0.08], [a[0], a[1], -0.08]); q.quad(GREEN, [a[0], a[1], 0.12], [b[0], b[1], 0.12], [g[0], g[1] + 0.06, 0.12], [f[0], f[1] + 0.06, 0.12]); q.quad(GREEN, [f[0], f[1] + 0.06, 0.12], [g[0], g[1] + 0.06, 0.12], [g[0], g[1], -1.4], [f[0], f[1], -1.4]); q.quad(GREEN, [a[0], a[1], -0.1], [b[0], b[1], -0.1], [b[0], b[1], 0.12], [a[0], a[1], 0.12], 0.7); } });
  for (const [a, b] of FRONTS) p.on(a, b, (s, l) => dormer(s, l / 2)); { const i = (C2.length >> 1) - 1, [a, b] = [C2[i - 1], C2[i + 2]]; p.on(a, b, (s, l) => { const q = new Part(); dormer(q, 0); s.add(q, l / 2, 0, 0.1); }); }
  // below: the same outline drawn in, square at the corner, glass before the shop
  const low: Pt[] = [[84.87, -437.64], [85.3, -436.35], [90.75, -432.75], [91.45, -432.9], [94.5, -438.1], [93.91, -439.75]].map((q) => own(q as Pt));
  for (let i = 0; i + 1 < low.length; i++) p.on(low[i], low[i + 1], (s, l) => {
    const big = l > 4; ground(l, 4.3, big ? [glass(l / 2 - 1.3, l / 2.6, 'luxury', false, { hi: 3.5 }), glass(l / 2 + 1.3, l / 2.6, 'luxury', i > 2, { hi: 3.5 })] : [], { wall: '#4b4d50' })(s, { x0: 0, y: 0 } as never); if (big) { s.box('#85878a', 0, l, 3.5, 3.62, 0, 0.1); s.box('#85878a', 0, l, 4.12, 4.36, 0, 0.16); }
    mezz(l, big ? [[l / 2 - 1.25, 1.5], [l / 2 + 1.25, 1.5]] : [])(s, { x0: 0, y: 0 } as never);
  });
};
const AWAY = Object.fromEntries([1, 2, 3, 4].map((k) => [k, { y: [-1, -0.9] as Pt, at: [] as number[] }])), EDGES = [17, 16, 15, 14, 13, 12, 11, 10];
export const fronts: FrontPlan[] = [{
  house: 'w107852454', photos: ['commons:Brandstätte 8 Roter Igel.jpg', 'commons:Restaurant ZUM ROTER IGEL Wildpretmarkt 1.jpg', 'commons:Mattonihof-Tuchlauben.jpg', 'commons:Wien 01 Wildpretmarkt a.jpg', 'commons:Wien 01 Brandstätte b.jpg'], shop: -1, open: true, bare: [18, ...EDGES, 9, 8, 7], top: 24.95, wall: W, trim: T, sashes: WHITE, rough: W,
  lines: [{ edges: [18], at: A.at }, ...EDGES.map((e) => ({ edges: [e], at: [] as number[], rows: AWAY })), { edges: [9], at: [], rows: AWAY }, { edges: [8, 7], at: B.at }],
  rows: [
    NONE,
    { y: [8.2, 13.6], w: 0.95, lo: 9.2, hi: 11.8, frame: 0, sill: true, head: 'none', sash: [2, 2], face: 'joints', course: 0.95, len: 2.4, deep: 0.02 },
    { y: [13.6, 17.0], w: 0.95, lo: 13.95, hi: 16.3, frame: 0, sill: true, head: 'none', sash: [2, 2], face: 'joints', course: 0.95, len: 2.4, deep: 0.02 },
    { y: [17.0, 21.35], w: 0.95, lo: 17.75, hi: 20.05, frame: 0, sill: true, head: 'none', sash: [2, 2] },
    { y: [21.35, 24.95], w: 0.95, lo: 21.75, hi: 23.8, frame: 0, head: 'none', sash: [2, 2] },
  ],
  members: [
    ...[0, 10].flatMap((line): FrontMember[] => [{ is: 'belt', line, y: [4.2, 4.42], d: 0.16 }, { is: 'belt', line, y: [13.5, 13.66], d: 0.14, m: EDGE }, { is: 'belt', line, y: [21.3, 21.46], d: 0.16, m: EDGE }, { is: 'cornice', line, y: [24.1, 24.95], d: 0.6, under: 'blocks', step: 0.75, roof: CAP }] as FrontMember[]),
    A.put('riFootA'), A.put('riDressA'), A.put('riBay', 7.0), A.put('riTower'), B.put('riFootB'), B.put('riDressB'), B.put('riBay', 8.0),
  ],
}];

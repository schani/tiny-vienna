import type { FrontMember, FrontPlan, FrontRow, Pieces } from '../plan';
import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { all, curl, ground, type Hole } from './laneKit';
import { from, NONE, place } from './lineKit';

/** what `draw` puts along x, turned to run up the wall from (x, y) */
const upright = (p: Part, x: number, y: number, draw: (q: Part) => void): void => { const q = new Part(); draw(q); const v = (i: number): V3 => [x - q.pos[i + 1], y + q.pos[i], q.pos[i + 2]]; p.detail(0.04, () => q.tint.forEach((m, i) => p.tri(m, v(i * 9), v(i * 9 + 3), v(i * 9 + 6), q.light[i]))); };

/** Fleischmarkt 6 between Bauernmarkt 24 and Rotgasse 11: a grey house of about 1905 with a round bay and a lantern turret at either corner, cords with beads between its windows, loops under the eaves. */
export const pieces: Pieces = {};
const W = '#bab7b0', PANEL = '#99968f', TRIM = '#a8a59d', DARK = '#6e6b66', SASH = 'sash#d9d5c8', ZINC = 'metal#8797a0', ZINC2 = 'metal#73828a', GLASS = '#3d474c', TOP = 24.7;
/** foot of the windows of the four upper storeys */
const LO = [9.15, 13.1, 17.0, 20.9], TALL = 2.2;

/** field of rough plaster under a sill: shoulders swing up to an oval shield, the lower corners are cut out */
const field = (p: Part, x: number, y: number): void => stamp(p, 'bk field', x, y, 0, (q) => {
  const o: Pt2[] = [[-0.52, 0], [0.52, 0], [0.52, 0.1], [0.6, 0.14], [0.6, 0.72], [0.52, 0.76], [0.52, 0.92], [0.3, 0.94], [0.22, 1.08], [-0.22, 1.08], [-0.3, 0.94], [-0.52, 0.92], [-0.52, 0.76], [-0.6, 0.72], [-0.6, 0.14], [-0.52, 0.1]];
  q.prism(PANEL, o, 0, 0.012); q.detail(0.05, () => { stroke(q, TRIM, [...o, o[0]], 0.035, 0.02, 1); q.arc(TRIM, 0, 1.06, 0.1, 0.17, 0, 0.06, 0, Math.PI * 2, 9); q.flat(W, -0.08, 0.08, 1.0, 1.12, 0.03); for (const s of [-1, 1]) stroke(q, TRIM, [[s * 0.17, 1.05], [s * 0.3, 1.0], [s * 0.36, 0.94]], 0.05, 0.04, 3); });
});
const sill = (p: Part, x: number, y: number, w = 1.42): void => { p.prism(DARK, [[x - w / 2, y - 0.12], [x - w / 4, y - 0.07], [x + w / 4, y - 0.07], [x + w / 2, y - 0.12], [x + w / 2, y], [x - w / 2, y]], 0, 0.16); p.box('metal#6f7577', x - w / 2 - 0.02, x + w / 2 + 0.02, y, y + 0.02, 0, 0.19); };
/** a pair of thin cords from the loops under the eaves down to a tassel of beads */
const cords = (p: Part, x: number, k: number): void => p.detail(0.04, () => { for (const [dx, y] of [[-0.13, k % 2 ? 13.2 : 16.4], [0.13, k % 2 ? 12.3 : 17.2]]) { p.box(TRIM, x + dx - 0.012, x + dx + 0.012, y, 20.0, 0, 0.025); for (let i = 0; i < 3; i++) p.limb(TRIM, [x + dx, y - 0.005 - i * 0.1, 0.03], [x + dx, y - 0.09 - i * 0.1, 0.03], 0.038 - i * 0.006, 0.026, 5); } });
/** loops of stucco between the windows of the top storey, a shell under the eaves over them, a small drop at their foot */
const loops = (p: Part, x: number, n = 3): void => stamp(p, `bk loops ${n}`, x, 23.5, 0, (q) => q.detail(0.06, () => {
  q.curve(() => { for (let k = 0; k < 5; k++) { const a = Math.PI * (1.1 + 0.2 * k); q.ball(TRIM, [Math.cos(a) * 0.26, 0.34 + Math.sin(a) * 0.2, 0.05], [0.09, 0.14, 0.08], 6); } q.ball(TRIM, [0, 0.36, 0.06], [0.13, 0.11, 0.09], 7); });
  for (const s of [-1, 1]) { curl(q, TRIM, s * 0.36, 0.42, 0.1, s, 0.02, 0.09); stroke(q, TRIM, [[s * 1.15, -0.02], [s * 0.8, -0.05], [s * 0.6, 0.12], [s * 0.42, 0.3]], 0.045, 0.045, 2); stroke(q, TRIM, [[s * 0.06, -0.12], [s * 0.3, 0], [s * 0.42, -0.24]], 0.05, 0.045, 3); curl(q, TRIM, s * 0.4, -0.34, 0.07, -s, 0.02, 0.06);
    for (let k = 0; k < n; k++) { const y = -0.4 - k * 1.05, w = 0.42 - k * 0.03; stroke(q, TRIM, [[s * w, y], [s * 0.18, y - 0.1], [s * 0.05, y - 0.38], [s * 0.3, y - 0.6], [s * w, y - 0.42], [s * 0.3, y - 0.22], [-s * 0.02, y - 0.62], [s * 0.12, y - 0.9], [s * w * 0.9, y - 1.0]], 0.045, 0.045, 2); curl(q, TRIM, s * w * 0.95, y - 0.96, 0.065, s, 0.02, 0.055); }
    stroke(q, TRIM, [[s * 0.3, -0.5 - n * 1.05], [s * 0.12, -0.6 - n * 1.05], [s * 0.05, -0.9 - n * 1.05]], 0.04, 0.04, 3); }
  for (let k = 0; k < 5; k++) q.limb(TRIM, [0, -0.8 - n * 1.05 - k * 0.12, 0.03], [0, -0.91 - n * 1.05 - k * 0.12, 0.03], k % 2 ? 0.035 : 0.06, k % 2 ? 0.05 : 0.03, 5);
}));
/** crossing arcs in a frame, `n` of them side by side */
const arcs = (p: Part, x0: number, x1: number, y0: number, y1: number, n: number): void => p.detail(0.05, () => { const w = (x1 - x0) / n, h = y1 - y0; for (const [a, b] of [[y0 - 0.05, y0], [y1, y1 + 0.05]]) p.box(TRIM, x0, x1, a, b, 0, 0.04); for (let k = 0; k < n; k++) { const x = x0 + w * k; stroke(p, TRIM, [[x, y0], [x + w * 0.3, y0 + h * 0.35], [x + w * 0.7, y0 + h * 0.35], [x + w, y0]], 0.045, 0.03, 2); stroke(p, TRIM, [[x, y1], [x + w * 0.3, y1 - h * 0.35], [x + w * 0.7, y1 - h * 0.35], [x + w, y1]], 0.045, 0.03, 2); stroke(p, TRIM, [[x, y0], [x + w * 0.22, y0 + h * 0.5], [x, y1]], 0.045, 0.03, 2); stroke(p, TRIM, [[x + w, y0], [x + w * 0.78, y0 + h * 0.5], [x + w, y1]], 0.045, 0.03, 2); } });

const LF = 24.87, LR = 21.59, LB = 16.14, CR = 2.19, CB = 1.79;
const FL = place(2, LF, from(2.85, 9, 2.4)), RO = place(0, LR, from(1.35, 8, 2.5)), BA = place(4, LB, [2.35, 4.8, 7.4, 8.7, 11.3, 13.8]), KR = place(1, CR, [CR / 2]), KB = place(3, CB, [CB / 2]);
for (const [name, s] of [['bkUpF', FL], ['bkUpR', RO], ['bkUpB', BA]] as const) pieces[name] = (p) => {
  s.xs.forEach((x, k) => { LO.forEach((y, i) => { if (i) { field(p, x, y - 1.36); sill(p, x, y); } }); if (k && x - s.xs[k - 1] > 1.6) { const m = (x + s.xs[k - 1]) / 2; cords(p, m, k); loops(p, m, k % 2 ? 3 : 2); } arcs(p, x - 0.58, x + 0.58, 8.38, 8.78, 2); });
};
/** ring of wall, `r` its radius, over an angle that ends within the walls beside it */
const REACH = 118;
const hoop = (p: Part, m: Mat, c: Pt2, r: number, y0: number, y1: number, d: number, up: Mat = m): void => {
  const n = 26, at = (k: number, e: number): Pt2 => { const a = ((-REACH + (2 * REACH * k) / n) * Math.PI) / 180; return [c[0] + Math.sin(a) * e, c[1] + Math.cos(a) * e]; };
  p.curve(() => { for (let k = 0; k < n; k++) { const [a, b] = [at(k, r + d), at(k + 1, r + d)]; p.quad(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); } });
  for (let k = 0; k < n; k++) { const [a, b, u, v] = [at(k, r + d), at(k + 1, r + d), at(k, r), at(k + 1, r)]; p.quad(up, [a[0], y1, a[1]], [b[0], y1, b[1]], [v[0], y1, v[1]], [u[0], y1, u[1]]); p.quad(m, [u[0], y0, u[1]], [v[0], y0, v[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], 0.8); }
};
/** round bay over the corner with three windows in every storey, its shell below and the lantern turret above */
const corner = (p: Part, long: number): void => {
  const r = 1.98, c: Pt2 = [long / 2, -1.02], half = 17.2, side = 33, at = (a: number, e = r): Pt2 => [c[0] + Math.sin((a * Math.PI) / 180) * e, c[1] + Math.cos((a * Math.PI) / 180) * e];
  for (const w of [-side, side]) p.on(at(w - half), at(w + half), (q, l) => {
    const wins = LO.map((lo): Win => ({ x: l / 2, w: 1.08, lo, hi: lo + TALL })); q.wall(W, 0, l, 9.0, 24.0, wins, 0, 0.2); for (const v of wins) q.casement(v, -0.17, SASH, 2, 0, GLASS);
    LO.forEach((y, i) => { if (i) { field(q, l / 2, y - 1.36); sill(q, l / 2, y, l + 0.02); } }); arcs(q, 0.06, l - 0.06, 8.4, 8.85, 2);
  });
  const gap = (a0: number, a1: number): void => { const n = Math.ceil((a1 - a0) / 7); p.curve(() => { for (let k = 0; k < n; k++) p.on(at(a0 + ((a1 - a0) * k) / n), at(a0 + ((a1 - a0) * (k + 1)) / n), (q, l) => q.flat(W, 0, l, 9.0, 24.0, 0)); }); };
  gap(-REACH, -side - half); gap(-side + half, side - half); gap(side + half, REACH);
  for (const [a, k] of [[-64, 0], [0, 1], [64, 0]]) p.on(at(a - 12), at(a + 12), (q, l) => { cords(q, l / 2, k); loops(q, l / 2); });
  p.curve(() => { const n = 26; for (let k = 0; k < n; k++) p.on(at(-REACH + (2 * REACH * k) / n), at(-REACH + (2 * REACH * (k + 1)) / n), (q, l) => q.flat(W, 0, l, 8.1, 9.05, 0)); });
  hoop(p, TRIM, c, r, 7.86, 8.1, 0.16); hoop(p, TRIM, c, r, 8.1, 8.24, 0.08); hoop(p, TRIM, c, r, 8.96, 9.12, 0.12);
  // ribbed shell under the bay
  const prof: Pt2[] = [[0.9, 6.72], [1.25, 6.86], [1.6, 7.1], [1.88, 7.45], [2.06, 7.88]];
  p.lathe(W, prof, c[0], c[1], 40); p.detail(0.07, () => { for (let k = 0; k < 13; k++) { const a = -96 + k * 16; for (let i = 0; i + 1 < prof.length; i++) { const [u, v] = [at(a, prof[i][0] + 0.02), at(a, prof[i + 1][0] + 0.02)]; p.limb(TRIM, [u[0], prof[i][1], u[1]], [v[0], prof[i + 1][1], v[1]], 0.05, 0.055, 5); } } });
  // eaves round the bay
  hoop(p, TRIM, c, r, 23.75, 23.9, 0.1); hoop(p, W, c, r, 24.0, 24.16, 0.24); hoop(p, W, c, r, 24.16, 24.4, 0.5); hoop(p, W, c, r, 24.4, TOP, 0.66, ZINC2);
  // turret: a drum, a bell with ribs, eight columns, a cap and a point
  const y = TOP, [cx, cz] = c, whole = (m: Mat, l: Pt2[], n = 28): void => p.lathe(m, l, cx, cz, n);
  whole(ZINC2, [[2.3, y], [2.3, y + 0.12], [2.12, y + 0.16]]); whole('#8b938c', [[2.12, y + 0.16], [2.08, y + 0.62]]); whole(ZINC2, [[2.2, y + 0.62], [2.2, y + 0.74], [2.04, y + 0.8]]);
  const bell: Pt2[] = [[2.04, y + 0.8], [1.98, y + 1.15], [1.82, y + 1.6], [1.55, y + 2.05], [1.28, y + 2.5], [1.12, y + 2.95]]; whole(ZINC, bell); p.detail(0.05, () => { for (let k = 0; k < 16; k++) { const a = k * 22.5; for (let i = 0; i + 1 < bell.length; i++) { const [u, v] = [at(a, bell[i][0] + 0.005), at(a, bell[i + 1][0] + 0.005)]; p.limb(ZINC2, [u[0], bell[i][1], u[1]], [v[0], bell[i + 1][1], v[1]], 0.026, 0.026, 4); } } });
  whole(ZINC2, [[1.05, y + 2.95], [1.16, y + 3.0], [1.16, y + 3.14], [1.02, y + 3.18], [1.0, y + 3.45], [1.1, y + 3.5], [1.1, y + 3.58], [0, y + 3.6]]);
  for (let k = 0; k < 8; k++) { const [x, z] = at(k * 45 + 22.5, 0.92); p.limb(ZINC, [x, y + 3.58, z], [x, y + 4.95, z], 0.085, 0.07, 8); p.limb(ZINC2, [x, y + 4.9, z], [x, y + 5.02, z], 0.12, 0.12, 8); p.limb(ZINC2, [x, y + 3.58, z], [x, y + 3.72, z], 0.12, 0.1, 8); const [x2, z2] = at(k * 45 + 67.5, 0.92); for (let i = 0; i < 6; i++) { const f = (t: number): V3 => { const s = t / 6; return [x + (x2 - x) * s, y + 4.85 + Math.sin(Math.PI * s) * 0.24, z + (z2 - z) * s]; }; p.limb(ZINC, f(i), f(i + 1), 0.05, 0.05, 5); } }
  whole(ZINC2, [[0.72, y + 5.02], [1.0, y + 5.02], [1.0, y + 5.2], [1.14, y + 5.28], [1.2, y + 5.36], [1.04, y + 5.42]]); whole(ZINC, [[1.04, y + 5.42], [1.02, y + 5.68], [0.9, y + 5.92], [0.6, y + 6.1], [0.28, y + 6.2], [0.2, y + 6.34], [0.27, y + 6.38], [0.2, y + 6.48], [0.14, y + 6.9], [0.1, y + 7.0], [0.17, y + 7.1], [0.1, y + 7.2], [0.03, y + 7.5], [0, y + 7.55]], 16);
};
pieces.bkBayR = (p) => corner(p, CR); pieces.bkBayB = (p) => corner(p, CB);

// ---------------------------------------------------------------- ground floor in white with black gratings, over it a row of wide windows with rounded shoulders in dark frames
const dark = (x: number, w: number, kind: Hole['kind'], o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.2, hi: 2.25, is: 'shop', kind, m: 'sash#3a2220', deep: 0.3, ...o });
const LOWW = '#d2d1ce', FOOT = { wall: LOWW, foot: 0.28, footM: '#6d6c69' }, FRAME = 'sash#3d4246', RED = '#7a2926';
/** white band over the shops with its lip */
const lip = (p: Part, long: number): void => { p.box(LOWW, 0, long, 3.52, 4.08, 0, 0.16, true); p.box(LOWW, 0, long, 4.08, 4.2, 0, 0.3, true); p.box('#2f3033', 0, long, 3.45, 3.52, 0, 0.14, true); };
/** windows over the shops: middle, width, lights, red panels at their foot, a word up the glass */
type Wide = [x: number, w: number, n: number, red: boolean, s?: string];
const mezz = (p: Part, long: number, list: Wide[], panels = true): void => {
  const w = list.map(([x, wide]): Win => ({ x, w: wide, lo: 4.6, hi: 7.0 })); p.wall(W, 0, long, 4.0, 7.86, w, 0, 0.24);
  list.forEach(([x, wide, n, red, s], i) => {
    const v = w[i], [l, r] = [x - wide / 2, x + wide / 2]; p.pane(v, -0.2, FRAME, n, 0, 0.07, '#2f373b'); p.box(FRAME, l, r, 5.38, 5.47, -0.2, -0.12, true); if (red) for (let k = 0; k < n; k++) p.box(RED, l + (wide * k) / n + 0.05, l + (wide * (k + 1)) / n - 0.05, 4.66, 5.38, -0.2, -0.14);
    for (const e of [-1, 1]) p.prism(W, [[x + e * wide / 2, 7.0], [x + e * (wide / 2 - 0.26), 7.0], [x + e * (wide / 2 - 0.12), 6.95], [x + e * (wide / 2 - 0.04), 6.87], [x + e * wide / 2, 6.74]] as Pt2[], -0.2, 0);
    p.box(DARK, l - 0.08, r + 0.08, 4.54, 4.6, 0, 0.09, true); if (s) p.detail(0.03, () => upright(p, l + 0.32, 5.62, (t) => t.text('sash#b9bab8', s, 0.55, 0, 0.2, -0.16, 0, 5.8)));
    const next = list[i + 1]; if (panels && next) { const [a, b] = [r + 0.08, next[0] - next[1] / 2 - 0.08]; if (b - a > 0.3) arcs(p, a, b, 6.45, 6.82, Math.max(1, Math.round((b - a) / 0.42))); }
  });
};
/** black grating with thin bars */
const grate = (p: Part, a: number, b: number, c: number, d: number): void => { p.box('metal#1b1a1b', a, b, c, d, -0.1, 0.03, true); p.detail(0.03, () => { for (let y = c + 0.08; y < d - 0.03; y += 0.1) p.flat('metal#343032', a + 0.03, b - 0.03, y, y + 0.028, 0.034); for (let x = a + 0.5; x < b - 0.2; x += 0.5) p.flat('#4d2422', x - 0.01, x + 0.01, c, d, 0.038); }); };
const cine = (p: Part, x: number, y: number, z: number, h = 0.42): void => { p.detail(0.05, () => { p.text('metal#b4b8ba', 'CINECENTER', x, y, h, z, 0.1, 5.4); p.box('metal#b4b8ba', x + h * 0.15, x + h * 2.6, y + h * 1.04, y + h * 1.16, z, z + 0.1, true); }); p.box('metal#4d5052', x - h * 3, x + h * 3, y + h * 0.42, y + h * 0.52, z - 0.05, z, true); };
const FILMS = ['JETZT NEU', 'GRIECHENLAND', 'FAMILIE GESUCHT', 'DER PFAU'];
pieces.bkLowF = all(ground(LF, 3.6, [dark(2.3, 2.6, 'bar', { hi: 3.0 }), dark(5.6, 2.6, 'bar', { enter: true, lo: 0.04, hi: 3.0 }), { x: 8.6, w: 1.5, hi: 2.8, is: 'door', m: 'sash#3b3431', leaves: 2, deep: 0.35 }, dark(11.5, 2.5, 'cinema', { hi: 3.0 }), dark(14.9, 3.0, 'cinema', { enter: true, lo: 0.04, hi: 3.0 }), dark(18.2, 2.0, 'cinema'), { x: 23.55, w: 1.75, hi: 2.3, is: 'open', deep: 0.9 }], FOOT), (p) => {
  mezz(p, LF, from(2.5, 9, 2.45).map((x, k): Wide => [x, 1.62, 2, k === 8])); lip(p, LF); p.flat('#1d1c1c', 22.6, 24.5, 0, 2.35, -0.88); grate(p, 22.65, 24.45, 2.3, 3.45); grate(p, 17.2, 19.2, 2.3, 3.45);
  // folded sheets of dark red over a closed bay
  p.box('#4a1f1e', 19.75, 22.05, 0.2, 3.45, 0, 0.03, true); p.detail(0.06, () => { for (let k = 0; k < 11; k++) p.prism('#5a2523', [[19.78 + k * 0.206, 0.2], [19.93 + k * 0.206, 0.2], [19.93 + k * 0.206, 3.45], [19.78 + k * 0.206, 3.45]], 0.03, 0.07); });
  // board with the films, lit from within, its letters towards both ends of the street
  const [a, b, d] = [13.6, 16.5, 1.65]; p.box('#232427', a, b, 2.2, 3.62, 0.12, d, true); for (const [u, v, s] of [[[b + 0.01, d - 0.05], [b + 0.01, 0.2], 1], [[a - 0.01, 0.2], [a - 0.01, d - 0.05], 0]] as Array<[Pt2, Pt2, number]>) p.on(u, v, (q, l) => { FILMS.forEach((t, k) => { const y = 3.24 - k * 0.34; q.box('glow#d9c79c', s ? 0.04 : 0.3, s ? l - 0.3 : l - 0.04, y, y + 0.28, 0, 0.012); q.box('glow#8f1d18', s ? l - 0.3 : 0.04, s ? l - 0.04 : 0.3, y, y + 0.28, 0, 0.012); q.detail(0.03, () => q.text('#3a1d16', t, l / 2 + (s ? -0.13 : 0.13), y + 0.08, 0.12, 0.014, 0, 5.8)); }); cine(q, l / 2, 3.72, 0.02, 0.3); });
  p.on([a, d + 0.01], [b, d + 0.01], (q, l) => FILMS.forEach((t, k) => { const y = 3.24 - k * 0.34; q.box('glow#d9c79c', 0.06, l - 0.06, y, y + 0.28, 0, 0.012); q.detail(0.03, () => q.text('#3a1d16', t, l / 2, y + 0.07, 0.14, 0.014, 0, 6)); }));
  // sign of the lawyers and of the wig maker, both across the pavement
  const board = (x: number, y0: number, y1: number, wide: number, draw: (q: Part, l: number) => void): void => { for (const e of [1, -1]) p.on(e > 0 ? [x + 0.07, 0.35 + wide] : [x - 0.07, 0.35], e > 0 ? [x + 0.07, 0.35] : [x - 0.07, 0.35 + wide], (q, l) => draw(q, l)); p.box('metal#7b7d7f', x - 0.07, x + 0.07, y0, y1, 0.35, 0.35 + wide, true); for (const y of [y0 + 0.2, y1 - 0.2]) p.box('metal#55585b', x - 0.02, x + 0.02, y - 0.02, y + 0.02, 0, 0.36, true); };
  board(12.6, 4.4, 5.7, 1.05, (q, l) => { q.box('sash#b9bcc0', 0.02, l - 0.02, 4.42, 5.68, 0, 0.012); q.detail(0.03, () => { q.text('sash#2c2d30', 'AZEM LAW', l / 2, 5.25, 0.15, 0.014, 0, 6); q.text('sash#2c2d30', 'TAUDES', l / 2, 4.68, 0.17, 0.014, 0, 6, true); }); q.box('sash#8c8f92', 0.02, l - 0.02, 5.03, 5.04, 0.012, 0.014); });
  wig(p, 20.6, board);
});
type Board = (x: number, y0: number, y1: number, wide: number, draw: (q: Part, l: number) => void) => void;
const wig = (p: Part, x: number, board: Board): void => { void p; board(x, 4.75, 5.75, 1.75, (q, l) => { q.box('sash#e3dccd', 0.02, l - 0.02, 4.93, 5.73, 0, 0.012); q.box('sash#a8281f', 0.02, l - 0.02, 4.77, 4.93, 0, 0.012); q.detail(0.03, () => { q.text('sash#b4281f', 'K', 0.3, 5.06, 0.6, 0.014, 0, 6, true); q.text('sash#2c2b2a', 'arglmayer', l / 2 + 0.24, 5.2, 0.26, 0.014, 0, 5.4); q.text('sash#4a4745', 'Friseur · Perücken · Toupets', l / 2 + 0.2, 5.0, 0.085, 0.014, 0, 5.2); }); }); };
pieces.bkLowB = all(ground(LB, 3.6, [{ x: 1.95, w: 1.5, hi: 2.15, is: 'door', m: 'sash#8f9296', leaves: 2, deep: 0.12 }, dark(3.5, 1.2, 'hair', { deep: 0.12 }), { x: 6.3, w: 1.15, hi: 2.6, is: 'door', m: 'sash#4e2c28', leaves: 1, deep: 0.25 }], FOOT), (p) => {
  mezz(p, LB, [[2.55, 2.45, 3, true, 'Toupets'], [5.35, 1.65, 2, true, 'Friseur'], [7.75, 1.65, 2, false], [10.05, 1.65, 2, true], [12.35, 1.65, 2, true], [14.65, 1.65, 2, false]]); lip(p, LB); grate(p, 1.12, 4.12, 2.3, 3.45); grate(p, 8.2, 10.3, 1.9, 3.45);
  p.box('sash#6d7475', 4.42, 7.72, 2.72, 3.45, 0, 0.05); p.box('sash#5b2f2b', 4.42, 7.72, 2.6, 2.72, 0, 0.07); for (const x of [5.62, 6.98]) p.box('sash#5b2f2b', x - 0.08, x + 0.08, 0, 2.62, 0, 0.06); for (const [a, b] of [[4.42, 5.54], [7.06, 7.72]]) p.box('sash#6d7475', a, b, 0.05, 2.6, 0, 0.03); p.box('sash#b9bfbd', 4.7, 5.12, 0.8, 1.9, 0.03, 0.045);
  p.detail(0.03, () => { p.text('sash#a8281f', 'K', 4.85, 2.86, 0.48, 0.05, 0, 6, true); p.text('sash#26292a', 'arglmayer', 5.68, 2.98, 0.2, 0.05, 0, 5.4); p.text('sash#26292a', 'Ihr Zweithaarspezialist', 5.75, 2.82, 0.08, 0.05, 0, 5.2); ['Friseur', 'Perücken', 'Toupets'].forEach((s, k) => p.text('sash#26292a', '· ' + s, 7.1, 3.25 - k * 0.19, 0.11, 0.05, 0, 5.4)); });
  // plate of the film studio
  p.box('#8d8f8c', 0.22, 0.92, 1.95, 2.5, 0, 0.03); p.detail(0.02, () => ['IN DIESEM HAUS WURDE 1946', 'DIE BELVEDERE FILMPRODUKTION', 'GEGRÜNDET'].forEach((s, k) => p.text('#2f302f', s, 0.57, 2.36 - k * 0.1, 0.03, 0.031, 0, 5.6)));
  const board: Board = (x, y0, y1, wide, draw) => { for (const e of [1, -1]) p.on(e > 0 ? [x + 0.07, 0.35 + wide] : [x - 0.07, 0.35], e > 0 ? [x + 0.07, 0.35] : [x - 0.07, 0.35 + wide], (q, l) => draw(q, l)); p.box('metal#7b7d7f', x - 0.07, x + 0.07, y0, y1, 0.35, 0.35 + wide, true); for (const y of [y0 + 0.2, y1 - 0.2]) p.box('metal#55585b', x - 0.02, x + 0.02, y - 0.02, y + 0.02, 0, 0.36, true); };
  wig(p, 6.55, board);
});
pieces.bkLowR = all(ground(LR, 3.6, [dark(1.9, 2.5, 'generic2'), dark(5.4, 2.5, 'generic2', { enter: true, lo: 0.04 }), { x: 8.6, w: 1.9, hi: 2.9, is: 'gate', m: 'sash#3b3431', leaves: 2, deep: 0.4 }, dark(12.0, 2.5, 'bar'), dark(15.6, 2.5, 'cinema'), dark(19.0, 2.5, 'cinema')], FOOT), (p) => { mezz(p, LR, from(1.9, 8, 2.45).map((x): Wide => [x, 1.62, 2, false])); lip(p, LR); });
const cornerLow = (long: number, kind: Hole['kind'], red: boolean) => all(ground(long, 3.6, [dark(long / 2 - 0.06, 1.35, kind, { deep: 0.12 })], FOOT), (p: Part) => { mezz(p, long, [[long / 2 - 0.05, 1.35, 2, red, red ? 'Perücken' : undefined]]); lip(p, long); grate(p, 0.14, long - 0.3, 2.3, 3.45); });
pieces.bkLowKR = cornerLow(CR, 'cinema', false);
pieces.bkLowKB = all(cornerLow(CB, 'hair', true), (p) => { cine(p, CB / 2, 3.58, 0.2, 0.36); p.on([0.35, 1.6], [0.35, 0.06], (q, l) => { q.box('sash#8c2a26', 0.45, l, 4.62, 4.92, -0.1, 0, true); q.box('sash#8c2a26', 0, 0.45, 4.55, 5.0, -0.2, 0.1, true); q.detail(0.03, () => q.text('sash#ded6cb', 'Friseur · Perücken · Toupets', l / 2 + 0.22, 4.71, 0.11, 0.005, 0, 5.2)); }); });

// ---------------------------------------------------------------- roof: a glazed storey set back behind the eaves, zinc above it
const RING: Pt2[] = [[335.79, -544.72], [350.19, -560.8], [349.82, -562.96], [328.1, -575.07], [326.33, -574.78], [315.59, -562.73], [323.9, -555.31], [329.67, -561.58], [333.07, -558.54], [327.36, -552.22]];
const A: Pt2 = RING[2], Bp: Pt2 = RING[3], U: Pt2 = [(Bp[0] - A[0]) / LF, (Bp[1] - A[1]) / LF], loc = ([x, z]: Pt2): Pt2 => { const [a, b] = [x - A[0], z - A[1]]; return [a * U[0] + b * U[1], a * -U[1] + b * U[0]]; };
/** the outline with every side moved in by its own distance */
const inset = (d: number[]): Pt2[] => { const l = RING.map(loc), n = l.length, s = Math.sign(l.reduce((t, p, i) => t + p[0] * l[(i + 1) % n][1] - l[(i + 1) % n][0] * p[1], 0)), side = l.map((p, i) => { const q = l[(i + 1) % n], h = Math.hypot(q[0] - p[0], q[1] - p[1]), v: Pt2 = [(q[0] - p[0]) / h, (q[1] - p[1]) / h]; return { p: [p[0] - v[1] * d[i] * s, p[1] + v[0] * d[i] * s] as Pt2, v }; }); return side.map((b, i) => { const a = side[(i + n - 1) % n], k = a.v[0] * b.v[1] - a.v[1] * b.v[0], t = ((b.p[0] - a.p[0]) * b.v[1] - (b.p[1] - a.p[1]) * b.v[0]) / k; return [a.p[0] + a.v[0] * t, a.p[1] + a.v[1] * t]; }); };
pieces.bkRoof = (p) => {
  const base = RING.map(loc), DEEP = 2.3, one = inset([DEEP, DEEP, DEEP, DEEP, DEEP, 0, 0, 0, 0, 0]), two = inset([4.2, 4.2, 4.2, 4.2, 4.2, 0, 1.5, 1.5, 1.5, 0]);
  p.volume(base, TOP - 0.3, TOP - 0.05, '#85888a', null); p.volume(one, 26.95, 27.1, ZINC2, ZINC2); p.volume(two, 27.1, 29.4, ZINC2, ZINC);
  // slope of zinc over the eaves with bars against the snow, in it wide dormers with green frames and cheeks
  const foot = inset([0.25, 0.25, 0.25, 0.25, 0.25, 0, 0, 0, 0, 0]), groups: Record<number, number[]> = { 0: [5.6, 12.4], 2: [4.9, 12.4, 19.9], 4: [4.9, 12.0] };
  for (let k = 0; k < 5; k++) p.on(foot[k], foot[k + 1], (q, l) => {
    const back = DEEP - 0.25, lo = TOP - 0.06, hi = 27.0, GREEN = 'metal#71804c', slope = (y: number): number => (-back * (y - lo)) / (hi - lo); q.quad(ZINC, [0, lo, 0], [l, lo, 0], [l - (l < 3 ? 0 : 0.6), hi, -back], [l < 3 ? 0 : 0.6, hi, -back]);
    if (l < 3) return; q.detail(0.05, () => { for (let x = 0.9; x < l - 0.6; x += 0.62) q.limb(ZINC2, [x, lo, 0.012], [x, hi, -back + 0.012], 0.016, 0.016, 4); for (const y of [25.3, 25.8]) q.box('metal#8b959a', 0.8, l - 0.8, y, y + 0.04, slope(y) + 0.06, slope(y) + 0.1); });
    for (const x of groups[k] ?? []) { const h = 2.1, y0 = 24.95, y1 = 26.55, z = -0.12, v: Win = { x, w: h * 2 - 0.16, lo: y0 + 0.12, hi: y1 - 0.1 };
      q.wall(GREEN, x - h, x + h, y0 - 0.25, y1, [v], z, 0.06); q.pane(v, z - 0.05, GREEN, 5, 0, 0.07, GLASS); q.box(GREEN, x + 0.35, x + 0.8, v.lo, v.hi, z - 0.05, z + 0.01); q.box(GREEN, v.x - v.w / 2, v.x + v.w / 2, y0 + 0.55, y0 + 0.6, z - 0.05, z, true); q.box('#3a3d3c', x - h - 0.14, x + h + 0.14, y1, y1 + 0.1, -back, z + 0.3, true);
      for (const e of [-1, 1]) q.on(e > 0 ? [x + h, z] : [x - h, -back], e > 0 ? [x + h, -back] : [x - h, z], (c, d) => c.flat(GREEN, 0, d, y0 - 0.3, y1, 0)); }
  });
  for (let k = 0; k < 5; k++) p.on(one[k], one[k + 1], (q, l) => { q.box(ZINC, -0.1, l + 0.1, 26.94, 27.12, -0.1, 0.1, true); q.detail(0.03, () => { for (const y of [27.6, 28.05]) q.box('metal#9aa3a6', 0, l, y, y + 0.03, -0.2, -0.17); for (let x = 0.2; x < l; x += 1.8) q.box('metal#9aa3a6', x, x + 0.03, 27.1, 28.08, -0.2, -0.17); }); });
  // sides against the neighbour and the yard
  for (const k of [5, 9]) p.on(base[k], base[(k + 1) % 10], (q, l) => q.flat('#a7a399', 0, l, 18, 27.1, 0));
  for (const k of [6, 7, 8]) p.on(base[k], base[k + 1], (q, l) => { const n = Math.max(1, Math.round(l / 2.6)), w: Win[] = [1.2, 5.1, ...LO].flatMap((lo) => Array.from({ length: n }, (_, i): Win => ({ x: (l * (i + 0.5)) / n, w: 1.05, lo, hi: lo + 1.9 }))); q.wall('#b0aca1', 0, l, 0, 27.1, w, 0, 0.2); for (const v of w) q.casement(v, -0.16, SASH, 2, 0, GLASS); });
};

const up = { w: 1.08, frame: 0, sill: false, head: 'none', sash: [2, 2] as Pt2 } as const;
const HOUSE: FrontPlan = {
  house: 'context-127', photos: ['commons:Wien kamienica Bauernmarkt 24 1.jpg', 'commons:Bauernmarkt 16.JPG', 'commons:Bauernmarkt 18.JPG', 'commons:Bauernmarkt 14.JPG', 'commons:Bauernmarkt 19.JPG', 'commons:Kornhaeuselhof from Fleischmarkt.JPG', 'commons:Wien-Innenstadt, die Rotgasse.JPG'], shop: -1, open: true, bare: from(0, 32, 1), top: TOP, wall: W, trim: TRIM, sashes: SASH, clear: 1.4,
  lines: [
    { edges: from(7, 6, 1), at: RO.at }, { edges: [13], at: KR.at, rows: { 1: { at: [] }, 2: { at: [] }, 3: { at: [] }, 4: { at: [] } } }, { edges: from(14, 18, 1), at: FL.at }, { edges: [0], at: KB.at, rows: { 1: { at: [] }, 2: { at: [] }, 3: { at: [] }, 4: { at: [] } } },
    { edges: [1], at: BA.at }, ...[2, 3, 4, 5, 6].map((e) => ({ edges: [e], at: [0.5], rows: Object.fromEntries(from(0, 5, 1).map((k) => [k, { at: [] }])) })),
  ],
  rows: [NONE, ...LO.map((lo, k): FrontRow => ({ ...up, y: [[7.86, 11.9, 15.8, 19.7][k], [11.9, 15.8, 19.7, TOP][k]], lo, hi: lo + TALL }))],
  members: [
    { is: 'belt', y: [7.86, 8.24], d: 0.2, line: [0, 2, 4] }, { is: 'belt', y: [8.96, 9.12], d: 0.13, line: [0, 2, 4] }, { is: 'cornice', y: [24.0, TOP], d: 0.7, under: 'none', roof: ZINC2, line: [0, 2, 4] },
    RO.put('bkUpR'), FL.put('bkUpF'), BA.put('bkUpB'), RO.put('bkLowR'), FL.put('bkLowF'), BA.put('bkLowB'), KR.put('bkLowKR'), KB.put('bkLowKB'), KR.put('bkBayR'), KB.put('bkBayB'), FL.put('bkRoof'),
  ] as FrontMember[],
};
export const fronts: FrontPlan[] = [HOUSE];

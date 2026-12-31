import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance, type Pt, sprig } from './laneKit';
import { NONE, place } from './lineKit';
import { home, ledge } from './marcaurel5';
import { cast } from './marcaurel5Parts';
import { side } from './seitenstettenhof';
import { mask } from './sterngasse6a';
import { knob, volute } from './vorlaufhofParts';
import { cheek, leafage, wide } from './wollzeileOdd';

/** Fleischmarkt 26: white front of seven axes between the Hotel Post and the corner house 28; heads in the frieze, hanging fruit between the windows, blocks under the eaves, a white timber shop front beside an old dark one. See fleischmarkt26.photos.md. */
export const pieces: Pieces = {};
const WALL = '#cdcfce', TRIM = '#d3d4d2', DIM = '#b4b6b6', JOINT = '#858889', COVE = '#b3b0ad', WHITE: Mat = 'sash#d6d8d8', BROWN: Mat = 'sash#3b2923', LEAD: Mat = 'metal#7f868a', WOOD: Mat = 'sash#3d2920', DARK: Mat = 'sash#2a221f', PAINT: Mat = 'sash#cfd1d2', PINK: Mat = 'sash#9a2f55';
const L = 17.64, X = [1.57, 3.98, 6.36, 8.77, 11.18, 13.58, 15.98], MID = X.slice(1).map((x, i) => (x + X[i]) / 2), W = 1.08, IN = -0.29;
/** heights read off the photographs, stretched by up to a metre so that ledges and eaves meet those of the two neighbours */
const STEPS: Pt[] = [[-3, -3], [0, 0], [4.38, 5.35], [4.95, 6.5], [6.79, 8.35], [8.14, 9.75], [8.59, 10.25], [10.58, 12.1], [14.57, 16.0], [16.27, 17.65], [18.18, 19.55], [19.75, 21.1], [21.66, 22.95], [23.46, 24.7], [25, 26.24]];
const Y = (m: number): number => { let i = 1; while (i < STEPS.length - 1 && m > STEPS[i][0]) i++; const [[a, u], [b, v]] = [STEPS[i - 1], STEPS[i]]; return u + ((m - a) * (v - u)) / (b - a); };
const ROW = [[4.95, 6.79, 0.7], [8.59, 10.58, 0.66], [12.44, 14.57, 0.62], [16.3, 18.18, 0.64], [20.05, 21.66, 0.56]].map(([a, b, k]) => ({ lo: Y(a), hi: Y(b), k })), G = Y(4.3);

// ---------------------------------------------------------------- windows
const LOOK = ['#46555e', '#566369', '#3b474e', '#7d868a', '#646f74'];
const win = (g: Part, x: number, r: number, seed: number): void => { const { lo, hi, k } = ROW[r], h = hi - lo, e = W / 2, t = lo + h * k, m = r === 3 ? BROWN : WHITE, c = Math.floor(chance(seed, 5) * 4), l = Math.floor(chance(seed, 9) * 5); stamp(g, `f26 win ${r} ${c} ${l}`, x, 0, 0, (q) => {
  q.pane({ x: 0, w: W, lo, hi }, IN, m, 1, 1, 0.065, LOOK[l]); q.box(m, -e, e, t - 0.045, t + 0.045, IN, IN + 0.08, true); q.box(m, -0.05, 0.05, lo, t, IN, IN + 0.06); if (r < 3) q.detail(0.05, () => { q.box(m, -e, e, t + 0.045, t + 0.085, IN, IN + 0.11, true); q.box(m, -0.07, 0.07, t - 0.16, t - 0.045, IN, IN + 0.085); });
  if (c) for (const s of [-1, 1]) if (c > 1 || s > 0) q.flat('sash#c2c2bd', s < 0 ? -e + 0.07 : 0.06 + c * 0.05, s < 0 ? -0.06 - c * 0.05 : e - 0.07, lo + 0.07, t - 0.05, IN + 0.012); if (c === 3) q.flat('sash#bcbbb5', -e + 0.07, e - 0.07, t + 0.09, hi - 0.07, IN + 0.012);
}); };

// ---------------------------------------------------------------- ornament
/** hood of the third storey: thin ledge, head under it, ribbons to both sides */
const crown = (g: Part, x: number): void => stamp(g, 'f26 crown', x, Y(14.57), 0, (q) => {
  q.box(TRIM, -0.72, 0.72, 0.8, 0.86, 0, 0.09, true); q.box(TRIM, -0.68, 0.68, 0.75, 0.8, 0, 0.05); q.box(TRIM, -0.13, 0.13, 0.02, 0.36, 0, 0.05); q.detail(0.03, () => { for (const u of [-0.05, 0.05]) q.box(JOINT, u - 0.008, u + 0.008, 0.04, 0.34, 0.04, 0.053); }); cast(q, (o) => mask(o, 0, 0, 0.05, 0.13), 0, 0.6, 0, 1, 1, 1, TRIM);
  for (const s of [-1, 1]) { const at: Pt[] = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [s * (0.16 + t * 0.52), 0.62 - Math.sin(t * Math.PI) * 0.1 - t * t * 0.34]; }); q.curve(() => { for (let i = 0; i < 6; i++) q.limb(TRIM, [at[i][0], at[i][1], 0.02], [at[i + 1][0], at[i + 1][1], 0.02], 0.045 - i * 0.004, 0.041 - i * 0.004, 5); }); volute(q, TRIM, s * 0.66, 0.24, 0.07, -s, 0, 0.045, 7); q.detail(0.03, () => { for (const i of [1, 3, 5]) for (const a of [-0.9, 0.5]) sprig(q, TRIM, at[i][0], at[i][1], s > 0 ? a : Math.PI - a, 0.13, 0.06, 0.02, 0.03); }); }
});
/** between the windows of the fourth storey: roll, steps, fruit hanging from a ring, shell; a flat strip with grooves goes on below it down to the ledge */
const hanging = (g: Part, x: number, w = 0.78): void => stamp(g, `f26 hang ${w}`, x, 0, 0, (q) => {
  const e = w / 2, y = (m: number): number => Y(m), foot = Y(12.42), top = y(18.06); q.box(WALL, -e, e, foot, top, 0, 0.05); q.box(TRIM, -e - 0.05, e + 0.05, y(18.28), y(18.36), 0, 0.1, true); q.box(TRIM, -e - 0.02, e + 0.02, y(18.06), y(18.28), 0, 0.075); q.curve(() => q.limb(TRIM, [-e - 0.12, y(18.5), 0.06], [e + 0.12, y(18.5), 0.06], 0.13, 0.13, 9)); for (const s of [-1, 1]) q.arc(TRIM, s * (e + 0.12), y(18.5), 0, 0.14, 0.02, 0.1, 0, Math.PI * 2, 9);
  for (const m of [17.96, 17.84, 17.72]) q.box(TRIM, -e + 0.02, e - 0.02, y(m) - 0.02, y(m) + 0.02, 0.05, 0.085, true);
  // fruit and leaves
  for (const [u, v, r] of [[0, 17.5, 0.12], [-0.16, 17.42, 0.09], [0.16, 17.42, 0.09], [-0.09, 17.24, 0.1], [0.1, 17.24, 0.1], [0, 17.08, 0.09]]) knob(q, TRIM, [u, y(v), 0.08], [r, r, 0.09], 6); q.detail(0.05, () => { for (const [v, a] of [[17.5, 0.3], [17.4, -0.2], [17.2, -0.5], [17.05, -0.9]]) for (const s of [-1, 1]) sprig(q, TRIM, s * 0.12, y(v), s > 0 ? a : Math.PI - a, 0.26, 0.11, 0.055, 0.05); });
  // shell with scrolls and tassels
  leafage(q, TRIM, 0, y(16.62), 0.3, 7, 0.08, -0.1, Math.PI + 0.1); knob(q, TRIM, [0, y(16.6), 0.08], [0.1, 0.08, 0.08], 6); for (const s of [-1, 1]) { volute(q, TRIM, s * 0.26, y(16.66), 0.12, s, 0.03, 0.11, 8); q.detail(0.04, () => { for (let k = 0; k < 3; k++) sprig(q, TRIM, s * 0.3, y(16.5) - k * 0.12, -Math.PI / 2 + s * 0.15, 0.2, 0.08, 0.05, 0.03); }); } for (const a of [-2.1, -1.57, -1.04]) sprig(q, TRIM, 0, y(16.56), a, 0.28, 0.12, 0.05, 0.05);
  q.detail(0.035, () => { for (const u of [-e + 0.09, -e + 0.2, e - 0.2, e - 0.09]) q.box(DIM, u - 0.014, u + 0.014, foot + 0.12, y(16.3), 0.04, 0.054); });
});
/** leafy badge between the windows of the top storey, in a sunk field */
const badge = (g: Part, x: number, w: number): void => stamp(g, `f26 badge ${w.toFixed(2)}`, x, 0, 0, (q) => { const e = w / 2, a = Y(20.12), b = Y(21.92); for (const s of [-1, 1]) q.box(TRIM, s < 0 ? -e : e - 0.07, s < 0 ? -e + 0.07 : e, a, b, 0, 0.035); q.box(TRIM, -e + 0.07, e - 0.07, b - 0.07, b, 0, 0.035, true); q.detail(0.03, () => q.box(DIM, -e + 0.16, e - 0.16, b - 0.2, b - 0.175, 0, 0.012, true)); if (w < 0.7) return;
  const y = Y(20.55); knob(q, TRIM, [0, y, 0.05], [0.13, 0.18, 0.09], 7); knob(q, TRIM, [0, y + 0.24, 0.03], [0.09, 0.07, 0.07], 5); for (const s of [-1, 1]) { volute(q, TRIM, s * 0.22, y + 0.1, 0.1, s, 0, 0.06, 8); volute(q, TRIM, s * 0.3, y - 0.14, 0.08, -s, 0, 0.05, 7); q.detail(0.04, () => { for (const [u, v, k] of [[0.12, 0.2, 0.9], [0.2, 0.02, 0.1], [0.16, -0.16, -0.7], [0.32, 0.12, 0.4]]) sprig(q, TRIM, s * u, y + v, s > 0 ? k : Math.PI - k, 0.22, 0.1, 0.02, 0.05); }); } sprig(q, TRIM, 0, y - 0.15, -Math.PI / 2, 0.24, 0.14, 0.03, 0.05); });
/** frieze under the second storey: heads between the axes, pendants over them */
const FR = Y(7.88), head = (g: Part, x: number): void => stamp(g, 'f26 head', x, FR, 0, (q) => { cast(q, (o) => mask(o, 0, 0, 0.09, 0.15), 0, 0.05, 0, 1, 1, 1, TRIM); q.detail(0.04, () => { for (const s of [-1, 1]) { sprig(q, TRIM, s * 0.14, 0.02, s > 0 ? -0.35 : Math.PI + 0.35, 0.3, 0.1, 0.01, 0.04); sprig(q, TRIM, s * 0.12, 0.14, s > 0 ? 0.35 : Math.PI - 0.35, 0.24, 0.08, 0.01, 0.03); } }); });
const drop = (g: Part, x: number): void => stamp(g, 'f26 drop', x, FR, 0, (q) => { knob(q, TRIM, [0, 0.14, 0.04], [0.12, 0.07, 0.08], 6); for (const a of [-2.35, -1.96, -1.57, -1.18, -0.79]) sprig(q, TRIM, 0, 0.14, a, 0.34, 0.12, 0.02, 0.06); for (const s of [-1, 1]) volute(q, TRIM, s * 0.2, 0.12, 0.07, s, 0, 0.05, 7); });
const line = (g: Part, a: number, b: number, m: number, d = 0.045): void => { if (b - a > 0.05) { g.box(JOINT, a, b, Y(m) - 0.018, Y(m) + 0.018, -0.02, 0.004); g.detail(0.05, () => g.box(TRIM, a, b, Y(m) - d, Y(m) - 0.018, 0, 0.018, true)); } };

const upper = (g: Part): void => {
  g.wall(WALL, 0, L, G, 24.6, X.flatMap((x) => ROW.map(({ lo, hi }): Win => ({ x, w: W, lo, hi }))), 0, 0.36); const cut: Pt[] = [0, ...X].map((x, i): Pt => [i ? x + W / 2 : 0, i < X.length ? X[i] - W / 2 : L]);
  X.forEach((x, i) => { for (let r = 0; r < 5; r++) win(g, x, r, i * 7 + r * 3 + 1); crown(g, x); drop(g, x); stamp(g, 'f26 sills', x, 0, 0, (q) => {
    for (const r of [0, 1]) { const y = ROW[r].lo; q.box(TRIM, -W / 2 - 0.03, W / 2 + 0.03, y - 0.07, y, IN, 0.05, true); q.box(LEAD, -W / 2 - 0.03, W / 2 + 0.03, y, y + 0.012, IN, 0.06, true); }
    const y = ROW[3].lo; q.box(TRIM, -0.82, 0.82, y - 0.15, y - 0.04, 0, 0.12, true); q.box(TRIM, -0.86, 0.86, y - 0.05, y, IN, 0.18, true); q.box(LEAD, -0.87, 0.87, y, y + 0.014, IN, 0.19, true);
    // plates under the ledges, keystone field over the first storey, architrave over the fourth
    q.box(TRIM, -0.6, 0.6, Y(11.94), Y(12.06), 0, 0.04, true); q.prism(TRIM, [[-0.3, Y(7.0)], [0.3, Y(7.0)], [0.42, Y(7.44)], [-0.42, Y(7.44)]], 0, 0.022); q.box(TRIM, -0.24, 0.24, Y(7.44), Y(7.56), 0, 0.11, true); q.box(TRIM, -0.72, 0.72, Y(18.74), Y(18.86), 0, 0.09, true); for (const s of [-1, 1]) q.box(TRIM, s < 0 ? -W / 2 - 0.09 : W / 2, s < 0 ? -W / 2 : W / 2 + 0.09, Y(20.02), ROW[4].hi + 0.09, 0, 0.03); q.box(TRIM, -W / 2, W / 2, ROW[4].hi, ROW[4].hi + 0.09, 0, 0.03, true);
  }); });
  MID.forEach((x) => { hanging(g, x); badge(g, x, 1.06); head(g, x); }); hanging(g, 0.48, 0.66); hanging(g, L - 0.55, 0.66); badge(g, 0.52, 0.66); badge(g, L - 0.6, 0.66); head(g, 0.36); head(g, L - 0.36);
  for (const [a, b] of cut) { for (const m of [5.33, 5.87, 6.4]) line(g, a, b, m); for (const m of [9.05, 9.87]) line(g, a, b, m); g.detail(0.03, () => { for (const m of [9.45, 10.25]) g.flat(DIM, a, b, Y(m) - 0.012, Y(m) + 0.012, 0.003); }); } line(g, 0, L, 6.97); line(g, 0, L, 10.76);
  // cooling boxes in the lights of two windows of the first storey
  for (const i of [2, 5]) { const y = ROW[0].hi; g.box('metal#a9adae', X[i] - 0.5, X[i] + 0.5, y - 0.56, y - 0.03, IN, 0.16, true); for (const u of [-0.24, 0.24]) { g.flat('#1f2426', X[i] + u - 0.21, X[i] + u + 0.21, y - 0.52, y - 0.08, 0.163); g.detail(0.02, () => { for (let k = 1; k < 7; k++) g.flat('#4c5355', X[i] + u - 0.21, X[i] + u + 0.21, y - 0.52 + k * 0.063, y - 0.51 + k * 0.063, 0.166); }); } }
  // blocks under the eaves
  const n = 27; for (let k = 0; k < n; k++) stamp(g, 'f26 block', ((k + 0.5) * L) / n, 0, 0, (q) => { const y = 23.97; cheek(q, TRIM, [[0.16, y], [0.24, y + 0.02], [0.3, y + 0.13], [0.52, y + 0.22], [0.58, y + 0.3], [0.58, y + 0.46], [0.16, y + 0.46]], 0, 0.27); });
  g.limb(WALL, [L - 0.09, 0.2, 0.09], [L - 0.09, Y(18.9), 0.09], 0.05, 0.05, 6); g.limb('metal#6d7274', [8.95, Y(4.72), 0], [8.95, Y(4.78), 0.5], 0.018, 0.018, 5); g.box('metal#4e5355', 8.87, 9.03, Y(4.66), Y(4.8), 0.42, 0.72, true);
};

// ---------------------------------------------------------------- shops
const B0 = 7.2, B1 = 17.32, OUT = 0.5, Z = 0.02;
/** white timber shop front: posts with brackets, small lights over tall panes, a box with a picture behind glass */
const white = (g: Part): void => {
  const t = Y(2.1), low = Y(3.22), top = G + 0.02, posts: Pt[] = [[B0, 7.6], [9.45, 10.0], [14.35, 14.9], [17.0, B1]], bays: Array<[number, number, number[]]> = [[7.6, 9.45, [8.35]], [10.0, 14.35, [10.4, 12.75, 14.0]], [14.9, 17.0, [15.35, 16.6]]];
  for (const [a, b] of posts) { g.box(PAINT, a, b, -2, low, -0.3, 0.1); g.box(PAINT, a - 0.0, b, -2, 0.5, 0.1, 0.13, true); g.detail(0.04, () => g.box(PAINT, a + 0.08, b - 0.08, 0.7, t, 0.1, 0.12, true)); const q = new Part(); cheek(q, PAINT, [[0.1, low - 0.75], [0.16, low - 0.5], [0.3, low - 0.24], [0.46, low - 0.1], [0.46, low], [0.1, low]], 0, Math.min(0.3, b - a - 0.06)); g.add(q, (a + b) / 2, 0, 0); }
  bays.forEach(([a, b, cut], i) => { const xs = [a, ...cut, b]; g.shop('supermarket', a, b, 0.45, t, Z - 0.02, { frame: PAINT, unit: [a, b], seed: 11 + i }); g.box(PAINT, a, b, -2, 0.45, -0.3, Z + 0.05, true); g.box(PAINT, a, b, t - 0.06, t + 0.08, Z - 0.05, Z + 0.09, true);
    for (const x of cut) g.box(PAINT, x - 0.06, x + 0.06, 0.45, low, Z - 0.05, Z + 0.07); const rows = [t + 0.08, Y(2.46), Y(2.82), low]; for (let k = 0; k + 1 < xs.length; k++) { for (let r = 0; r < 3; r++) g.pane({ x: (xs[k] + xs[k + 1]) / 2, w: xs[k + 1] - xs[k], lo: rows[r], hi: rows[r + 1] }, Z, PAINT, 1, 1, 0.05, (k + r + i) % 3 ? '#4a3d42' : '#5c4a50'); }
    // posters on the glass
    const f = (x0: number, x1: number, y0: number, y1: number, m: Mat): void => g.flat(m, x0, x1, y0, y1, Z + 0.02); if (i === 0) f(8.45, 9.4, 0.6, t - 0.3, 'sash#7e7a7c'); if (i === 1) { f(10.46, 12.69, 0.55, t - 0.1, 'sash#8c8286'); f(12.81, 13.94, 0.55, t - 0.75, PINK); g.arc('sash#dcdadb', 13.62, 1.45, 0, 0.27, Z + 0.02, Z + 0.028, 0, Math.PI * 2, 16); g.detail(0.03, () => { for (let k = 0; k < 4; k++) g.flat(PINK, 13.46, 13.78, 1.32 + k * 0.08, 1.34 + k * 0.08, Z + 0.03); }); g.detail(0.05, () => { for (const [u, v, w] of [[10.9, 0.9, 0.9], [11.6, 1.6, 0.8], [11.9, 0.8, 0.6]]) g.prism(PINK, [[u, v], [u + 0.09, v], [u + w * 0.6, v + w], [u + w * 0.6 - 0.09, v + w]], Z + 0.021, Z + 0.024); }); }
    if (i === 2) { f(15.42, 16.54, 0.5, t - 0.1, 'sash#6b2038'); f(15.5, 16.46, 1.0, t - 0.25, 'sash#c9c5c8'); g.flat('#26262a', 16.05, 16.35, 1.35, 2.2, Z + 0.024); wide(g, '#26262a', '2,99', 15.75, 1.2, 0.2, 0.42, Z + 0.024, 0.003); } });
  // the box
  g.box(PAINT, B0, B1, low, top - 0.12, -0.05, OUT, true); for (const [d, a, b] of [[0.06, top - 0.12, top - 0.05], [0.1, top - 0.05, top]]) g.box(PAINT, B0 - 0.0, B1 + d * 0.5, a, b, -0.05, OUT + d, true); g.box(PAINT, B0, B1 + 0.02, low - 0.05, low + 0.06, -0.05, OUT + 0.05, true); g.box(LEAD, B0, B1 + 0.05, top, top + 0.02, -0.05, OUT + 0.11, true);
  const a = B0 + 0.12, b = B1 - 0.1, u = low + 0.2, v = top - 0.24, z = OUT + 0.002; g.box(PAINT, a - 0.04, b + 0.04, u - 0.04, v + 0.04, OUT, OUT + 0.03, true); g.flat('sash#77686f', a, b, u, v, OUT + 0.032); const h = v - u, bar = (x: number, w: number, lean: number, m: Mat, k = 0.09): void => g.prism(m, [[x, u + 0.03], [x + k, u + 0.03], [x + k + lean, u + 0.03 + w * h], [x + lean, u + 0.03 + w * h]], OUT + 0.032, OUT + 0.036); void z;
  for (const [x, w, l] of [[7.6, 0.6, -0.05], [8.0, 0.75, 0.05], [8.8, 0.95, 0.35], [9.2, 0.95, -0.35], [10.2, 0.7, 0.05], [10.7, 0.8, 0.1], [14.3, 0.9, 0.4], [14.9, 0.9, -0.3], [15.6, 0.6, 0.2], [16.5, 0.95, 0.4], [16.4, 0.95, -0.35]]) bar(x, w, l, x % 1 > 0.5 ? PINK : 'sash#8d3a59'); g.detail(0.05, () => { for (const x of [11.4, 13.9, 15.2, 16.0]) g.flat('sash#5e4f56', x, x + 0.5, u + 0.1, v - 0.2, OUT + 0.034); }); wide(g, 'sash#dddbdc', 'BIPA', 12.6, u + 0.12, h - 0.25, 1.35, OUT + 0.036, 0.03);
};
/** old dark shop and the wooden doorway beside it */
const dark = (g: Part): void => {
  const a = 0.28, b = B0, low = Y(3.3), top = G + 0.02, t = Y(2.95); g.box(WALL, 0, a, -2, top, -0.3, 0); g.box('#9b968c', 0, a, -2, 0.9, 0, 0.02, true); g.box(WOOD, a, b, low, top - 0.1, -0.1, 0.16, true); g.box(WOOD, a - 0.04, b, top - 0.1, top - 0.03, -0.1, 0.26, true); g.box(LEAD, a - 0.05, b, top - 0.03, top, -0.1, 0.29, true); g.box(WOOD, a, b, low, low + 0.07, 0.16, 0.21, true);
  const field = (u: number, v: number, m: Mat): void => { g.box(DARK, u, v, low + 0.14, top - 0.2, 0.16, 0.19, true); g.flat(m, u + 0.06, v - 0.06, low + 0.2, top - 0.26, 0.192); }; field(1.25, 3.55, 'glow#4b4668'); field(3.85, 5.7, 'sash#6a4028'); g.flat('sash#5d5853', 5.85, b, low + 0.08, top - 0.12, 0.163); g.detail(0.05, () => { for (let k = 0; k < 6; k++) g.flat('glow#8a86a8', 1.75 + k * 0.22, 1.89 + k * 0.22, low + 0.42, low + 0.42 + (k % 2 ? 0.2 : 0.28), 0.194); for (let k = 0; k < 5; k++) g.flat('sash#a2805a', 4.2 + k * 0.24, 4.36 + k * 0.24, low + 0.4, low + 0.66, 0.194); });
  for (const [u, v] of [[a, 0.72], [3.1, 3.5], [6.0, 6.35], [b - 0.14, b]]) { g.box(WOOD, u, v, -2, low, -0.45, 0.08); g.detail(0.04, () => { g.box(DARK, u + 0.06, v - 0.06, 0.95, low - 0.25, 0.08, 0.09, true); }); g.box(DARK, u, v, -2, 0.7, 0.08, 0.11, true); }
  g.shop('gift', 0.72, 3.1, 0.4, low, -0.22, { frame: DARK, unit: [0.72, 3.1], seed: 3 }); g.box(DARK, 0.72, 3.1, -2, 0.4, -0.45, -0.1, true); g.box(DARK, 0.72, 3.1, t, t + 0.08, -0.24, -0.1, true); g.shop('gift', 6.35, b - 0.14, 0.4, low, -0.22, { frame: DARK, unit: [6.35, b - 0.14], seed: 4 }); g.box(DARK, 6.35, b - 0.14, -2, 0.4, -0.45, -0.1, true); g.flat('sash#c9cbcc', 6.42, b - 0.2, Y(2.6), Y(2.95), -0.16);
  // doorway: slanting boards over it, two leaves with glass
  const d = -0.75, k = Y(2.1); for (const [x, s] of [[3.5, 1], [6.0, -1]]) { if (s > 0) g.quad(WOOD, [x, -2, 0], [x, -2, d], [x, low, d], [x, low, 0]); else g.quad(WOOD, [x, -2, d], [x, -2, 0], [x, low, 0], [x, low, d]); } for (let i = 0; i < 3; i++) { const u = 3.5 + (i * 2.5) / 3, v = u + 2.5 / 3; g.quad(i % 2 ? 'sash#6d4e39' : 'sash#5f4230', [u + 0.03, k, d + 0.03], [v - 0.03, k, d + 0.03], [v - 0.03, low, -0.12], [u + 0.03, low, -0.12]); } g.box(WOOD, 3.5, 6.0, k - 0.12, k + 0.02, d - 0.1, d + 0.12, true);
  g.box('sash#4a3226', 3.5, 6.0, -2, k, d - 0.1, d); for (const s of [0, 1]) { const u = 3.62 + s * 1.16; g.pane({ x: u + 0.55, w: 1.1, lo: 0.95, hi: k - 0.14 }, d + 0.04, WOOD, 1, 2, 0.13, '#3f4548'); g.box(WOOD, u, u + 1.1, -0.1, 0.95, d, d + 0.07); g.box('sash#5a3e2e', u + 0.16, u + 0.94, 0.16, 0.78, d + 0.07, d + 0.09, true); } g.limb('metal#a08a52', [4.64, 1.0, d + 0.13], [4.64, 1.35, d + 0.13], 0.018, 0.018, 5); g.quad('#8b8780', [3.5, 0, 0.02], [6.0, 0, 0.02], [6.0, 0, d], [3.5, 0, d]);
  // oval sign across the pavement
  { const s = new Part(), y = Y(3.02) + 0.42; for (const f of [0, 1]) { const q = new Part(), o = (r0: number, r1: number, m: Mat, z: number, y0 = -1, y1 = 1): void => { const p: Pt[] = []; for (let i = 0; i <= 28; i++) { const t = (i / 28) * Math.PI * 2, v = Math.max(y0, Math.min(y1, Math.sin(t))); p.push([Math.sign(Math.cos(t)) * Math.sqrt(1 - v * v) * r0, v * r1]); } q.prism(m, p.filter((c, i) => !i || Math.hypot(c[0] - p[i - 1][0], c[1] - p[i - 1][1]) > 1e-4).slice(0, -1), 0, z); };
      o(0.62, 0.44, 'metal#9ea1a3', 0.05); o(0.585, 0.405, 'sash#c9cdd0', 0.054, 0.12, 1); o(0.585, 0.405, '#8a2347', 0.054, -0.16, 0.06); o(0.585, 0.405, '#26262c', 0.054, -1, -0.24); wide(q, '#26262c', 'SOUVENIR', 0, 0.12, 0.17, 0.78, 0.055, 0.004); wide(q, 'sash#d9dadb', 'GIFT', 0, -0.32, 0.17, 0.44, 0.055, 0.004); s.add(q, 0, 0, 0, f * Math.PI); } g.add(s, 4.48, y, 1.19, Math.PI / 2); for (const v of [y + 0.1, y - 0.1]) g.limb('metal#c1b98f', [4.48, v, 0.15], [4.48, v, 0.62], 0.02, 0.02, 5); }
};

const A: Pt = [632.59, -444.44], B: Pt = [616.31, -451.23];
const prof = (m: number, list: Pt[]): Pt[] => list.map(([d, h]): Pt => [d, Y(m) + h]);
const LEDGES: Array<[Mat, Pt[]]> = [
  [TRIM, prof(7.6, [[-0.05, -0.09], [0.05, -0.08], [0.07, 0], [0.1, 0.03], [0.1, 0.08], [-0.05, 0.1]])], [TRIM, prof(8.14, [[-0.05, -0.12], [0.05, -0.11], [0.09, -0.04], [0.2, 0], [0.22, 0.07], [-0.05, 0.09]])], [LEAD, prof(8.14, [[-0.02, 0.06], [0.24, 0.065], [0.24, 0.085], [-0.02, 0.13]])],
  [TRIM, prof(11.2, [[-0.05, -0.08], [0.05, -0.07], [0.09, 0.02], [0.11, 0.1], [0.27, 0.17], [0.29, 0.26], [0.33, 0.3], [-0.05, 0.31]])], [LEAD, prof(11.2, [[-0.02, 0.3], [0.35, 0.3], [0.35, 0.32], [-0.02, 0.38]])],
  [TRIM, prof(12.2, [[-0.05, -0.05], [0.06, -0.04], [0.09, 0.04], [0.2, 0.09], [0.22, 0.19], [-0.05, 0.2]])], [LEAD, prof(12.2, [[-0.3, 0.215], [0.24, 0.185], [0.24, 0.205], [-0.3, 0.235]])],
  [TRIM, prof(18.98, [[-0.05, -0.12], [0.04, -0.11], [0.06, 0], [0.11, 0.05], [0.11, 0.11], [-0.05, 0.12]])], [TRIM, prof(19.6, [[-0.05, -0.05], [0.06, -0.04], [0.1, 0.06], [0.25, 0.13], [0.27, 0.24], [0.33, 0.29], [0.33, 0.36], [-0.05, 0.37]])], [LEAD, prof(19.6, [[-0.3, 0.42], [0.35, 0.355], [0.35, 0.375], [-0.3, 0.44]])],
  [TRIM, prof(21.98, [[-0.05, -0.06], [0.04, -0.05], [0.06, 0.02], [-0.05, 0.03]])], [COVE, prof(22.6, [[-0.05, -0.03], [0.05, -0.02], [0.06, 0.05], [0.08, 0.2], [0.13, 0.36], [0.19, 0.45], [0.19, 0.93], [-0.05, 0.94]])], [TRIM, [[-0.05, 24.44], [0.66, 24.44], [0.66, 24.54], [0.7, 24.58], [0.74, 24.68], [-0.05, 24.7]]], [LEAD, [[-0.05, 24.68], [0.78, 24.68], [0.84, 24.74], [0.84, 24.86], [0.8, 24.88], [-0.05, 24.92]]],
];
pieces.fleischmarkt26 = (p) => {
  const w = new Part(); side(w, A, B, [[-0.05, -0.05, -0.05, -0.05, -0.04, -0.04, -0.04, -0.03, -0.01, 0.01, 0.02, 0.04, 0.06], [-0.03, -0.03, -0.03, -0.03, -0.03, -0.02, -0.01, 0, 0.01, 0.03, 0.04, 0.06, 0.08]], (g) => { dark(g); white(g); upper(g); }); for (const [m, o] of LEDGES) ledge(w, [A, B], o, m); home(p, w, A, B);
};
export const fronts: FrontPlan[] = [{ house: 'context-2554', photos: ['commons:Wien-Innenstadt, das Hotel Post.JPG', 'commons:Fleischmarkt 08.JPG'], shop: -1, open: true, bare: [8], top: 24.86, wall: WALL, trim: TRIM, sashes: WHITE, lines: [{ edges: [8], at: [0.5] }], rows: [NONE], members: [place(0, L, []).put('fleischmarkt26')] }];

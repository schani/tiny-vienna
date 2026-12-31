import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance, type Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { go, home, ledge, unit } from './marcaurel5';
import { side } from './seitenstettenhof';

/** Fleischmarkt 1A, Hotel Mercure: three houses in one, stepped by a storey each, pink plaster between grey pilasters, paired windows with many panes, coved eaves; red panels between white strips below, portal, awning, flag and the signs of the restaurant. See mercure.photos.md. */
export const pieces: Pieces = {};
const PINK = '#ad9c94', GREY = '#a5a39d', DEEP = '#8d8b86', EAVE = '#a29a89', LOW = '#bab6b1', OCHRE = '#a8a193', JOINT = '#5d574d', RED: Mat = 'sash#6e1d1f', WHITE: Mat = 'sash#d2d2ce', DARK: Mat = 'metal#33332f', STONE = '#57523f', SLATE: Mat = 'slate#41444a', PIPE: Mat = 'metal#3c3b39', MINT: Mat = 'sash#b4c6bf', INK: Mat = 'sash#26282c', WINE: Mat = 'sash#7d2024', PLINTH = '#55544f';
const S0 = 6.98, P = 2.69, WH = 1.5, W2 = 1.24, C2 = 0.74, HALF = 1.27, G = 5.72;

// ---------------------------------------------------------------- windows
const LOOK = ['#3d5063', '#46586a', '#59676f', '#39454d', '#8b908f'];
/** one half of a pair: three panes across, four up, curtains behind some */
const leaf = (g: Part, x: number, lo: number, n: number): void => { const k = Math.floor(chance(n, 7) * 5), c = Math.floor(chance(n, 13) * 4); stamp(g, `mercure leaf ${k} ${c}`, x, lo, 0, (q) => {
  const e = W2 / 2, z = -0.2; q.pane({ x: 0, w: W2, lo: 0, hi: WH }, z, WHITE, 1, 1, 0.075, LOOK[k]); if (c) for (const s of c === 3 ? [-1, 1] : [c === 1 ? -1 : 1]) q.flat('sash#c4c3bd', s < 0 ? -e + 0.07 : e - 0.07 - 0.3, s < 0 ? -e + 0.37 : e - 0.07, 0.07, WH - 0.07, z + 0.008);
  q.box(WHITE, -0.045, 0.045, 0.05, WH - 0.05, z, z + 0.06); q.detail(0.035, () => { for (const u of [-0.22, 0.22]) q.flat(WHITE, u - 0.016, u + 0.016, 0.05, WH - 0.05, z + 0.03); for (let i = 1; i < 4; i++) q.flat(WHITE, -e + 0.05, e - 0.05, (WH * i) / 4 - 0.016, (WH * i) / 4 + 0.016, z + 0.032); });
}); };
/** stone frame round a pair, a pillar in it, a sill */
const pair = (g: Part, x: number, lo: number, n: number): void => { stamp(g, 'mercure pair', x, lo, 0, (q) => { const a = 1.47, b = 0.11, z = 0.045; q.box(GREY, -a, a, WH, WH + b, 0, z, true); for (const s of [-1, 1]) q.box(GREY, s < 0 ? -a : a - b, s < 0 ? b - a : a, 0, WH, 0, z); q.box(GREY, C2 - W2 / 2 - 0.24, W2 / 2 - C2 + 0.24, 0, WH, -0.05, z - 0.01); q.box(DEEP, -a - 0.04, a + 0.04, -0.12, 0, 0, 0.1, true); q.box(DEEP, -a - 0.03, a + 0.03, WH + b, WH + b + 0.035, 0, 0.075, true); }); leaf(g, x - C2, lo, n * 2); leaf(g, x + C2, lo, n * 2 + 1); };

// ---------------------------------------------------------------- one of the three houses above the ground floor
interface House { l: number; eave: number; rows: number; at: number[]; grey: Pt[]; twin?: number; seed: number }
const upper = (g: Part, h: House): void => {
  const holes = h.at.flatMap((x) => Array.from({ length: h.rows }, (_, r) => [-1, 1].map((s): Win => ({ x: x + s * C2, w: W2, lo: S0 + r * P, hi: S0 + r * P + WH }))).flat()), top = h.eave - 0.72; g.wall(PINK, 0, h.l, 6.6, top, holes, 0, 0.24);
  h.at.forEach((x, i) => { for (let r = 0; r < h.rows; r++) pair(g, x, S0 + r * P, h.seed + i * 11 + r); });
  for (const [a, b] of h.grey) { g.box(GREY, a, b, 6.6, top, 0, 0.055); g.detail(0.03, () => { for (const x of [a + 0.015, b - 0.015]) if (x > 0.1 && x < h.l - 0.1) g.flat('#75736e', x - 0.012, x + 0.012, 6.75, top, 0.058); }); }
  if (h.twin) { const x = h.twin; for (const s of [-1, 1]) { g.flat('#6d6b66', x + s * 0.33 - 0.04, x + s * 0.33 + 0.04, 6.75, top, 0.058); } g.box(GREY, x - 0.29, x + 0.29, 6.6, top, 0.05, 0.11); }
  // line under the eaves between the pilasters
  const cut = [0, ...h.grey.flat(), h.l]; for (let i = 0; i < cut.length; i += 2) if (cut[i + 1] - cut[i] > 0.3) g.box(DEEP, cut[i], cut[i + 1], top - 0.42, top - 0.38, 0, 0.03, true);
};
/** rusticated pier of the ground floor */
const pier = (g: Part, a: number, b: number): void => { g.box(OCHRE, a, b, 0.55, 6.1, 0, 0.05, true); g.detail(0.04, () => { for (let y = 0.95; y < 6; y += 0.37) g.flat(JOINT, a, b, y - 0.018, y + 0.018, 0.053); }); g.box(PLINTH, a - 0.02, b + 0.02, -2, 0.57, 0, 0.09, true); };
/** pair of tall openings: curtain and lamp light above, red panel, shop glass below */
type Goods = 'restaurant' | 'hotel';
const tall = (g: Part, x: number, seed: number, o: { goods?: Goods; crest?: boolean; low?: number; poster?: boolean } = {}): void => { const z = -0.24, lo = o.low ?? 0.45; for (const s of [-1, 1]) { const a = s < 0 ? x - HALF : x + 0.22, b = s < 0 ? x - 0.22 : x + HALF, m = (a + b) / 2, w = b - a;
  g.pane({ x: m, w, lo: 4.38, hi: G }, z, DARK, 1, 1, 0.045, '#4f5654'); g.flat('sash#8d8c85', a + 0.05, a + 0.05 + w * (0.3 + 0.4 * chance(seed, s + 4)), 4.44, G - 0.05, z + 0.006); g.detail(0.02, () => { for (let u = a + 0.12; u < b - 0.08; u += 0.11) g.flat('#6a6c67', u, u + 0.012, 4.44, G - 0.05, z + 0.009); }); g.box(RED, a, b, 2.3, 4.38, z - 0.03, z + 0.03); g.flat('sash#4c1416', a, b, 4.3, 4.33, z + 0.033);
  if (o.crest) { g.detail(0.05, () => { for (const [u0, u1, y0, y1] of [[-0.05, 0.05, 3.5, 3.72], [-0.008, 0.008, 3.24, 3.5], [-0.05, 0.05, 3.22, 3.24]]) g.flat('sash#b98f86', m + u0, m + u1, y0, y1, z + 0.034); }); }
  if (lo < 2) { if (o.poster) { const c = ['#c9921f', '#c47a26', '#b8601f', '#cf9d2c', '#b9532a', '#c98a35']; g.flat('sash#c08a26', a, b, lo, 2.3, z); for (let i = 0; i < 2; i++) for (let k = 0; k < 4; k++) { const u = a + 0.04 + (i * (w - 0.04)) / 2, v = lo + 0.03 + (k * (2.27 - lo)) / 4; g.flat(`sash${c[(i * 3 + k * 2 + (s > 0 ? 1 : 0)) % 6]}`, u, u + (w - 0.12) / 2, v, v + (2.27 - lo) / 4 - 0.03, z + 0.004); } } else g.shop(o.goods ?? 'restaurant', a, b, lo, 2.3, z, { frame: '#3a2422', unit: [x - HALF, x + HALF], seed }); g.box(RED, a, b, -2, lo, z - 0.03, z + 0.05, true); } } };
const base = (g: Part, l: number, at: number[], white: number[]): void => {
  g.wall(LOW, 0, l, -2, 6.7, at.flatMap((x) => [-1, 1].map((s): Win => ({ x: x + s * (HALF + 0.22) / 2, w: HALF - 0.22, lo: -2, hi: G }))), 0, 0.3); g.detail(0.03, () => { for (const x of white) g.flat('#8d8984', x - 0.012, x + 0.012, 0.6, 5.95, 0.003); }); g.box(LOW, 0, l, G + 0.1, G + 0.32, 0, 0.035, true);
  const cut = [0, ...at.flatMap((x) => [x - HALF, x + HALF]), l]; for (let i = 0; i < cut.length; i += 2) g.box(PLINTH, cut[i], cut[i + 1], -2, 0.55, 0, 0.03, true);
};
/** wine glass with a fork cut out of it: the badge of the Kornhäuslturm */
const cup = (q: Part, x: number, y: number, h: number, z: number): void => { const s = h / 2.1, w = (a: Pt[]): void => q.prism(WINE, a.map(([u, v]): Pt => [x + u * s, y + v * s]), z, z + 0.006); w([[-0.05, 0.95], [0.05, 0.95], [0.42, 1.2], [-0.42, 1.2]]); w([[-0.42, 1.2], [0.42, 1.2], [0.46, 1.5], [-0.46, 1.5]]); w([[-0.46, 1.5], [-0.12, 1.5], [-0.2, 1.72], [-0.44, 1.72]]); w([[0.02, 1.5], [0.46, 1.5], [0.4, 2.1], [0.06, 2.1]]); w([[-0.44, 1.72], [-0.26, 1.72], [-0.36, 2.05]]); q.flat(INK, x - 0.03 * s, x + 0.03 * s, y + 0.02, y + 0.97 * s, z + 0.007); q.flat(INK, x - 0.42 * s, x + 0.42 * s, y, y + 0.035, z + 0.007); };
/** board standing out from the wall, both faces alike; x along the wall */
const across = (g: Part, x: number, z0: number, z1: number, draw: (q: Part, w: number) => void): void => { const w = z1 - z0; for (const f of [0, 1]) { const q = new Part(); draw(q, w); g.add(q, x, 0, (z0 + z1) / 2, f ? -Math.PI / 2 : Math.PI / 2); } };

// ---------------------------------------------------------------- pieces
const A1: Pt = [324.31, -594.12], B1: Pt = [335.17, -587.94], B2: Pt = [345.71, -582.09], B3: Pt = [358.96, -574.67], BACK = 2.6;
const COVE = (e: number): Pt[] => [[-0.05, e - 0.76], [0.06, e - 0.75], [0.12, e - 0.62], [0.24, e - 0.4], [0.38, e - 0.26], [0.42, e - 0.22], [0.42, e], [-0.05, e + 0.03]], LEDGE: Pt[] = [[-0.05, 6.05], [0.06, 6.07], [0.12, 6.2], [0.32, 6.42], [0.4, 6.5], [0.4, 6.68], [-0.05, 6.74]];
/** eaves, ledge over the ground floor and the roof behind: a steep strip of slate and the flat top of the city model; `ring`: the flat part */
const shell = (W: Part, a: Pt, b: Pt, eave: number, flat: number, ring: Pt[], free: Array<[Pt, Pt, number]>, end = 0): void => {
  const d = unit(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), path = [go(a, d, 0, -1.0), a, b]; ledge(W, path, COVE(eave), EAVE, [false, true]); ledge(W, path, [[0.36, eave - 0.02], [0.47, eave], [0.47, eave + 0.05], [0.0, eave + 0.09], [0.0, eave]], DARK, [false, true]); ledge(W, end ? path : [a, b], LEDGE, EAVE);
  W.on(a, b, (g) => { g.quad(SLATE, [-0.02, eave + 0.06, 0.2], [l + 0.02, eave + 0.06, 0.2], [l + 0.02, flat, -BACK], [-0.02, flat, -BACK]); g.box(DARK, 0, l, flat - 0.02, flat + 0.05, -BACK - 0.15, -BACK + 0.05, true); }); W.volume([go(b, d, 0, -BACK), go(a, d, 0, -BACK), ...ring], flat - 0.25, flat, '#7f7c76', GREY);
  // side walls that stand free over the lower neighbour; `s`: 1 where the front is at their right end
  for (const [p, q, s] of free) W.on(p, q, (g, w) => g.prism(GREY, s > 0 ? [[0, -3], [w, -3], [w, eave + 0.02], [w - BACK, flat], [0, flat]] : [[0, -3], [w, -3], [w, flat], [BACK, flat], [0, eave + 0.02]], -0.08, 0));
};
const pipe = (g: Part, x: number, top: number): void => { g.limb(PIPE, [x, 0.1, 0.12], [x, 6.0, 0.12], 0.055, 0.055, 6); g.limb(PIPE, [x, 6.8, 0.12], [x, top, 0.12], 0.055, 0.055, 6); g.box(PIPE, x - 0.09, x + 0.09, top - 0.05, top + 0.2, 0.03, 0.22, true); };

const WEST: House = { l: 12.5, eave: 20.05, rows: 5, at: [3.9, 10.0], grey: [[0, 2.2], [6.2, 7.75], [11.7, 12.5]], twin: 6.98, seed: 3 };
pieces.mercureWest = (p) => {
  const W = new Part(); side(W, A1, B1, [[0.66, 0.49, 0.33, 0.2, 0.16, 0.11, 0.06, 0.02, -0.03], [0.56, 0.39, 0.29, 0.2, 0.14, 0.09, 0.04, 0, -0.05]], (g, l) => { base(g, l, WEST.at, [2.1, 5.7, 6.95, 8.2]); pier(g, 0, 1.5); pier(g, 11.75, l); for (const x of WEST.at) tall(g, x, x * 3, { crest: true, low: 0.6 }); upper(g, WEST);
    across(g, 11.3, 0.3, 1.8, (q, w) => { const e = w / 2; q.box(MINT, -e, e, 3.0, 5.6, 0.01, 0.03, true); cup(q, -0.18, 3.42, 1.95, 0.03); const t = new Part(); t.text(INK, 'KORNHÄUSLTURM', 0, -0.09, 0.19, 0.032, 0.004); q.add(rot(t), e - 0.2, 4.35, 0); q.text(INK, 'restaurant', -0.2, 3.22, 0.1, 0.032, 0.003); q.text(INK, 'café · bar', -0.2, 3.07, 0.1, 0.032, 0.003); q.box(DARK, -e - 0.12, e, 5.62, 5.68, -0.03, 0.03, true); q.box(DARK, -e - 0.12, e, 2.9, 2.96, -0.03, 0.03, true); });
    g.box('metal#77797a', 11.15, 11.45, 5.6, 5.85, 0, 0.45, true); });
  shell(W, A1, B1, WEST.eave, 22.37, [[328.92, -600.56], [328.95, -600.64], [329.87, -602.9], [333.31, -600.96], [333.55, -599.88], [334.7, -599.24], [333.7, -597.43], [338.84, -594.58]], [[[328.92, -600.56], A1, 1]], 1); home(p, W, A1, B1);
};
/** the drawing turned by a quarter, to be read from above downwards; -1: the other way */
const rot = (t: Part, s = 1): Part => { const q = new Part(), { pos } = t; for (let i = 0; i < pos.length; i += 3) { const [x, y] = [pos[i], pos[i + 1]]; pos[i] = y * s; pos[i + 1] = -x * s; } q.add(t, 0, 0, 0); return q; };
const MID: House = { l: 12.05, eave: 22.9, rows: 6, at: [3.46, 9.37], grey: [[0, 1.25], [5.55, 7.25], [11.3, 12.05]], twin: 6.4, seed: 41 };
pieces.mercureMiddle = (p) => {
  const W = new Part(); side(W, B1, B2, [[-0.03, -0.07, -0.1, -0.14, -0.18, -0.21, -0.25, -0.29, -0.33], [-0.05, -0.09, -0.13, -0.17, -0.2, -0.24, -0.27, -0.3, -0.34]], (g, l) => { base(g, l, MID.at, [1.75, 5.1, 6.05, 6.9, 7.75, 11.0]); pier(g, 0, 1.1); pier(g, 11.3, l); for (const x of MID.at) tall(g, x, x * 5, { crest: true, low: 0.35 }); upper(g, MID); pipe(g, 0.06, 22.0);
    // board with the lying glass between the windows
    g.box(DARK, 4.95, 7.85, 3.5, 5.02, 0.02, 0.16, true); g.box('sash#cfccc0', 5.0, 7.8, 3.54, 4.98, 0.16, 0.18, true); g.text(WINE, 'restaurant · café · bar', 6.4, 4.7, 0.13, 0.181, 0.003); { const t = new Part(); cup(t, 0, 0, 1.45, 0); g.add(rot(t, -1), 6.72, 4.05, 0.182); const s = new Part(); for (const [k, w] of ['KORN', 'HÄUSL', 'TURM'].entries()) s.text(INK, w, 7.28, 4.36 - k * 0.27, 0.19, 0.182, 0.003); g.add(s, 0, 0, 0); }
    // round awning in four bays: brown on top, yellow in front
    const a = 2.0, b = 10.8, y = 3.35, R = 0.72, n = 6, arc = Array.from({ length: n + 1 }, (_, i): Pt => { const t = (i / n) * Math.PI / 2; return [Math.sin(t) * 0.92, y - R + Math.cos(t) * R]; }), CL = (i: number): Mat => (i < 4 ? '#75665a' : '#b39f6c'); for (let k = 0; k < 4; k++) { const x0 = a + ((b - a) * k) / 4, x1 = a + ((b - a) * (k + 1)) / 4, m = (x0 + x1) / 2; for (let i = 0; i < n; i++) { const [[z0, y0], [z1, y1]] = [arc[i], arc[i + 1]]; for (const [u, v, s, t] of [[x0, m, 0, 0.05], [m, x1, 0.05, 0]]) { g.quad(CL(i), [u, y1 + s * 0.5, z1 + s], [v, y1 + t * 0.5, z1 + t], [v, y0 + t * 0.5, z0 + t], [u, y0 + s * 0.5, z0 + s]); g.quad(CL(i), [v, y1, z1 - 0.01], [u, y1, z1 - 0.01], [u, y0, z0 - 0.01], [v, y0, z0 - 0.01], 0.7); } } g.box('#b39f6c', x0 + 0.01, x1 - 0.01, 2.34, y - R, 0.9, 0.93, true); g.text('#8f5a3c', 'KORNHÄUSL', m, 2.5, 0.16, 0.931, 0.003); g.box('#5b4c42', x0 - 0.015, x0 + 0.015, 2.34, y - R, 0.9, 0.94, true); }
    for (const [x, s] of [[a, -1], [b, 1]]) for (let i = 0; i < n; i++) { const o: Array<[number, number, number]> = [[x, y - R, 0], [x, arc[i][1], arc[i][0]], [x, arc[i + 1][1], arc[i + 1][0]]]; const m = i % 2 ? '#a8935f' : '#b8a470'; g.tri(m, o[0], o[1], o[2]); g.tri(m, o[0], o[2], o[1]); void s; } for (const x of [a, b]) { g.quad('#b39f6c', [x, 2.34, 0.93], [x, 2.34, 0.02], [x, y - R, 0.02], [x, y - R, 0.93]); g.quad('#b39f6c', [x, 2.34, 0.02], [x, 2.34, 0.93], [x, y - R, 0.93], [x, y - R, 0.02]); } });
  shell(W, B1, B2, MID.eave, 24.97, [[338.84, -594.58], [340.56, -593.63], [340.94, -594.32], [349.76, -589.43]], [[[338.84, -594.58], B1, 1]]); home(p, W, B1, B2);
};
const EAST: House = { l: 15.19, eave: 25.72, rows: 7, at: [3.33, 7.77, 12.24], grey: [[0, 1.15], [4.95, 6.0], [9.5, 10.5], [13.9, 15.19]], seed: 83 };
pieces.mercureEast = (p) => {
  const W = new Part(); side(W, B2, B3, [[-0.33, -0.37, -0.41, -0.45, -0.49, -0.53, -0.58, -0.63, -0.68, -0.73, -0.78], [-0.34, -0.39, -0.43, -0.47, -0.51, -0.55, -0.6, -0.65, -0.7, -0.75, -0.79]], (g, l) => { base(g, l, EAST.at, [1.75, 4.9, 6.25, 9.3, 10.7]); pier(g, 0, 0.8); pier(g, 14.0, l); tall(g, EAST.at[0], 5, { low: 0.3, goods: 'hotel' }); tall(g, EAST.at[1], 9, { low: 9 }); tall(g, EAST.at[2], 12, { poster: true, low: 0.1 }); upper(g, EAST); pipe(g, 0.02, 24.8);
    // portal: a frame of dark stone standing out, lamps on its pillars, the sign, glass doors
    const z = 0.52, a = 4.85, b = 10.85; g.box(STONE, a, b, 2.5, 3.28, 0, z, true); for (const [u, v] of [[a, a + 0.42], [6.1, 6.42], [9.2, 9.56], [b - 0.5, b]]) g.box(STONE, u, v, -2, 2.5, 0, z); g.box('metal#a06c22', 5.55, 9.15, 2.44, 3.08, z, z + 0.08, true); g.text('glow#e9e4d6', 'Mercure', 6.75, 2.6, 0.32, z + 0.081, 0.012); g.text('glow#d9c9a0', 'HOTEL', 8.2, 2.6, 0.24, z + 0.081, 0.012); for (const x of [a + 0.2, 6.26, 9.38, b - 0.25]) { g.box('metal#8c8e8d', x - 0.07, x + 0.07, 1.86, 2.02, z, z + 0.08, true); g.box('lamp#e6e4dc', x - 0.08, x + 0.08, 1.8, 2.08, z + 0.08, z + 0.2, true); }
    g.box('#2a2723', a, b, -2, 2.5, -0.35, -0.2); g.flat('hall#5c5140', 6.42, 9.2, -0.7, 2.5, -0.19); for (const [u, v, m] of [[a + 0.42, 6.1, 1], [6.42, 9.2, 4], [9.56, b - 0.5, 1]]) { for (let k = 0; k < m; k++) g.pane({ x: u + ((k + 0.5) * (v - u)) / m, w: (v - u) / m, lo: -0.7, hi: 2.48 }, 0.02, DARK, 1, 1, 0.05, '#3a3d3c'); g.box(RED, u, v, -2, m > 1 ? -0.62 : -0.1, 0, 0.09, true); }
    // sheet of glass on rods over the portal
    g.box('clear#8f9c94', 4.2, 10.95, 3.33, 3.36, 0.02, 1.5, true); g.box('metal#8d908e', 4.2, 10.95, 3.32, 3.37, 1.48, 1.52, true); for (const [x, u] of [[4.85, 4.75], [6.25, 6.2], [9.3, 9.35], [10.7, 10.75]]) { g.limb('metal#9b9d9b', [x, 4.42, 0.02], [u, 3.36, 1.35], 0.012, 0.012, 4); g.box(DARK, x - 0.03, x + 0.03, 4.39, 4.45, 0, 0.1, true); }
    // flag at the joint of the houses
    { const q = new Part(), m: Mat = 'cloth#44266b', n = 6, f = (t: number): number => Math.sin(t * 5.2) * 0.04; for (let i = 0; i < n; i++) { const x0 = 0.12 + (1.05 * i) / n, x1 = 0.12 + (1.05 * (i + 1)) / n; for (const [y0, y1, c] of [[10.95, 15.6, m], [10.35, 10.95, 'cloth#d5d3d2'], [10.1, 10.35, m]] as Array<[number, number, Mat]>) { q.quad(c, [x0, y0, f(x0)], [x1, y0, f(x1)], [x1, y1, f(x1)], [x0, y1, f(x0)]); q.quad(c, [x1, y0, f(x1)], [x0, y0, f(x0)], [x0, y1, f(x0)], [x1, y1, f(x1)]); } } for (const y of [10.08, 15.62]) q.limb('metal#6d6f6f', [0, y, 0], [1.22, y, 0], 0.025, 0.025, 6); g.add(q, 0.2, 0, 0.02, -Math.PI / 2); g.box(DARK, 0.08, 0.36, 10.4, 10.62, 0.55, 0.72, true); }
    // sign of the restaurant at the right end
    across(g, 14.45, 0.42, 1.32, (q, w) => { const e = w / 2; q.box(MINT, -e, e, 2.85, 5.75, 0.01, 0.07, true); q.box('#5b2a22', -e - 0.03, -e, 2.82, 5.78, -0.07, 0.075, true); q.box(INK, e, e + 0.025, 2.82, 5.78, -0.07, 0.075, true); q.text(INK, 'restaurant', 0, 5.56, 0.1, 0.071, 0.003); q.text(INK, 'café & bar', 0, 5.41, 0.1, 0.071, 0.003); cup(q, 0, 3.75, 1.6, 0.071); for (const [k, s] of ['KORN', 'HÄUSL', 'TURM'].entries()) q.text(INK, s, 0, 3.47 - k * 0.27, 0.2, 0.072, 0.003); }); for (const y of [3.5, 5.0]) g.box('metal#c4c6c4', 14.42, 14.48, y, y + 0.08, 0, 0.42, true); });
  shell(W, B2, B3, EAST.eave, 27.95, [[349.76, -589.43], [360.5, -583.45], [361.92, -586.01], [365.67, -583.93]], [[[349.76, -589.43], B2, 1], [B3, [365.67, -583.93], -1]]);
  for (const [x, z, w] of [[354.69, -583.59, 2.86], [350.2, -585.4, 1.4]]) { const q = new Part(); q.box('#a29a8c', -w / 2, w / 2, 27.9, 29.35, -0.4, 0.4, true); q.box('#86837c', -w / 2 - 0.05, w / 2 + 0.05, 29.35, 29.45, -0.45, 0.45, true); W.add(q, x, 0, z, -0.5076); } home(p, W, B2, B3);
};
const plan = (house: string, piece: string, l: number, top: number, own: number[]): FrontPlan => ({ house, photos: ['commons:Fleischmarkt 02.JPG'], shop: -1, open: true, bare: own, top, clear: 1.4, wall: PINK, trim: GREY, sashes: WHITE, lines: own.map((e) => ({ edges: [e], at: [0.5] })), rows: [NONE], members: [place(1, l, []).put(piece)] });
export const fronts: FrontPlan[] = [plan('context-2718', 'mercureWest', 12.5, 22.3, [1, 2]), plan('context-2721', 'mercureMiddle', 12.05, 24.9, [0, 1]), plan('context-2720', 'mercureEast', 15.19, 27.9, [0, 1, 2])];

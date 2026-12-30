import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part } from '../../heroes/iconicKit';
import { frame, WHITE } from './cornerKit';
import { GLASS } from './councilKit';
import { chance, type Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { plateOf } from './ringKit';
import { wide } from './wollzeileOdd';

/** Rotenturmstraße 16–18 and Fleischmarkt 10: office house of ribbed metal that swings round the corner; see rotenturmCurve.photos.md. */
export const pieces: Pieces = {};
const ALU: Mat = 'metal#a3a4a5', FIN: Mat = 'metal#8b8d90', RIBBED: Mat = 'metal#97989a', RIB: Mat = 'metal#6f7174', DARK: Mat = 'metal#3a3c3e', SLAB: Mat = 'metal#77797b', MILK: Mat = 'glass#8fa3a6', PURPLE: Mat = 'sash#3c2147', LETTER: Mat = 'metal#c4c5c6';
/** outline of the front from the Fleischmarkt round into the Rotenturmstraße */
const WAY: Pt[] = [[436.57, -514.72], [412.58, -527.03], [409.17, -528.51], [405.06, -529.3], [401.71, -528.82], [398.09, -527.54], [394.89, -525.46], [379.18, -513.83]];
const F = frame(...WAY[0], ...WAY[1]), ROWS = [8.15, 11.4, 14.65, 17.9, 21.2, 24.5], H = 1.68, TOP = 28.1, PITCH = 3.63, FIRST = 4.1;
const flat = WAY.map(([x, z]) => F.at(x, z)), sums = flat.reduce<number[]>((a, p, i) => (i ? [...a, a[i - 1] + Math.hypot(p[0] - flat[i - 1][0], p[1] - flat[i - 1][1])] : [0]), []), STRAIGHT = sums[6], END = sums[7];
/** point at the length s; round the corner the way is bent softly */
const on = (s: number): Pt => { const i = Math.min(Math.max(sums.findIndex((v) => v >= s) - 1, 0), 6), t = (s - sums[i]) / (sums[i + 1] - sums[i]), [a, b] = [flat[i], flat[i + 1]]; if (i === 0 || i === 6) return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; const [p, q] = [flat[i - 1], flat[i + 2]], c = (k: 0 | 1, u: number): number => { const m0 = ((b[k] - p[k]) / (sums[i + 1] - sums[i - 1])) * u, m1 = ((q[k] - a[k]) / (sums[i + 2] - sums[i])) * u; return (2 * t ** 3 - 3 * t * t + 1) * a[k] + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * b[k] + (t ** 3 - t * t) * m1; }, u = sums[i + 1] - sums[i]; return [c(0, u), c(1, u)]; };
const between = (a: number, b: number, step = 0.8): Pt[] => { const cuts = [a, b, ...sums.filter((s) => s > a + 0.05 && s < b - 0.05)]; for (let s = sums[1] - 1; s < STRAIGHT + 1; s += step) if (s > a + 0.1 && s < b - 0.1 && cuts.every((c) => Math.abs(c - s) > 0.15)) cuts.push(s); return cuts.sort((u, v) => u - v).map(on); };
/** posts of the grid: pairs of fins from the eaves down to the shops */
const POSTS = Array.from({ length: 14 }, (_, k) => STRAIGHT + 16.5 - PITCH * (17 - k)).filter((s) => s > 0.3), ALL = [...POSTS, ...[0, 1, 2, 3].map((k) => STRAIGHT + 16.5 - PITCH * (3 - k))].sort((a, b) => a - b).filter((s, i, l) => !i || s - l[i - 1] > 1);

/** ribbed panel under a window, `long` wide */
const ribs = (q: Part, long: number, y0: number, y1: number, fins: boolean): void => {
  q.flat(RIBBED, 0, long, y0, y1, 0); if (fins) { for (const t of [0.3, 0.52, 0.74]) q.box(ALU, 0, long, y0 + (y1 - y0) * t - 0.05, y0 + (y1 - y0) * t + 0.05, 0, 0.09, true); return; }
  q.detail(0.045, () => { const n = Math.round((y1 - y0) / 0.13); for (let k = 0; k < n; k++) { const y = y0 + ((k + 0.5) * (y1 - y0)) / n; q.flat(RIB, 0.02, long - 0.02, y - 0.022, y + 0.022, 0.004); } });
};
/** one window with its narrow leaf at the left; `low`: the higher one of the first floor with fixed panes under it and milky strips beside it */
const window = (q: Part, x0: number, x1: number, y: number, h: number, seed: number, low: boolean): void => {
  const z = -0.06, m = 0.06, cut = x0 + (x1 - x0) * 0.31, y1 = low ? y + 0.66 : y;
  for (const [a, b, k] of [[x0, cut, 0], [cut, x1, 1]]) { q.pane({ x: (a + b) / 2, w: b - a, lo: y1, hi: y + h }, z, ALU, 0, 0, m, GLASS); const c = chance(seed, 7 + k); if (c < 0.42) q.flat('sash#aeb1ac', a + m, b - m - (c < 0.2 ? (b - a) * 0.45 : 0), y1 + m, y + h - m, z + 0.01); }
  q.box(ALU, cut - 0.045, cut + 0.045, y1, y + h, z, z + 0.08, true); if (low) { q.pane({ x: (x0 + x1) / 2, w: x1 - x0, lo: y, hi: y1 }, z, ALU, 0, 0, m, GLASS); q.box(ALU, x0, x1, y1 - 0.05, y1 + 0.04, z, z + 0.08, true); } q.box(ALU, x0 - 0.02, x1 + 0.02, y - 0.05, y + 0.02, z, 0.07, true);
};
/** one bay between two posts */
const bay = (q: Part, long: number, i: number, round: boolean): void => {
  const e = 0.17; for (const [k, y] of ROWS.entries()) { window(q, e, long - e, y, H, i * 13 + k * 5, false); const under = k ? ROWS[k - 1] + H : FIRST + 2.35; ribs(q, long, under, y, round && k < 3); q.box(ALU, 0, long, y + H, y + H + 0.06, -0.06, 0.05, true); }
  q.flat(RIBBED, 0, long, ROWS[5] + H, TOP, 0); for (const s of [0, long - e]) q.box(ALU, s, s + e, ROWS[0], TOP, -0.06, 0, true);
  window(q, 0.42, long - 0.42, FIRST, 2.35, i * 7 + 3, true); for (const [a, b] of [[0.1, 0.42], [long - 0.42, long - 0.1]]) q.flat(MILK, a, b, FIRST, FIRST + 2.35, -0.02); q.box(ALU, 0, long, FIRST - 0.06, FIRST, -0.06, 0.05, true);
  // plain plates over the shops, or fins that carry the names
  q.flat(RIBBED, 0, long, 3.05, FIRST, 0); if (round) for (const y of [3.25, 3.5, 3.75]) q.box(ALU, 0, long, y - 0.045, y + 0.045, 0, 0.09, true); else q.detail(0.03, () => { for (let k = 1; k < 5; k++) q.box(RIB, (long * k) / 5 - 0.008, (long * k) / 5 + 0.008, 3.05, FIRST, 0, 0.004); });
};
const flag = (q: Part, s: Pt, how: 'ie' | 'eu'): void => { const g = new Part(); g.limb('metal#8c8e90', [0, 6.85, 0.05], [0, 9.75, 2.3], 0.03, 0.022, 6); g.box(FIN, -0.09, 0.09, 6.7, 7.3, 0, 0.1, true); const cols: Mat[] = how === 'ie' ? ['#3b7a55', '#d5d4cf', '#c77a35'] : ['#2f3f86', '#2f3f86', '#2f3f86'], n = 9, P = (u: number, v: number): [number, number, number] => { const f = Math.sin(u * 7 + v * 2) * 0.09 * u; return [f + u * 0.3, 9.65 - (1 - v) * 1.18 - u * 0.95 - v * 0.02, 2.22 - (1 - v) * 0.92 + u * 0.5 * (1 - 0.3 * v)]; };
  for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) { const m = cols[Math.floor((k / n) * 3)], [a, b, c, d] = [P(k / n, j / 3), P((k + 1) / n, j / 3), P((k + 1) / n, (j + 1) / 3), P(k / n, (j + 1) / 3)]; g.quad(m, a, b, c, d); g.quad(m, d, c, b, a); } if (how === 'eu') g.detail(0.05, () => { for (let k = 0; k < 12; k++) { const t = (k * Math.PI) / 6, p = P(0.5 + Math.cos(t) * 0.2, 0.5 + Math.sin(t) * 0.3); for (const s1 of [-1, 1]) g.box('#cfae3e', p[0] + s1 * 0.012 - 0.002, p[0] + s1 * 0.012 + 0.002, p[1] - 0.03, p[1] + 0.03, p[2] - 0.03, p[2] + 0.03, true); } }); q.add(g, s[0], 0, s[1]); };
pieces.rotenturmCurve = (p) => {
  const q = new Part(), turn = (a: Pt, b: Pt): number => Math.atan2(a[1] - b[1], b[0] - a[0]), len = (a: Pt, b: Pt): number => Math.hypot(b[0] - a[0], b[1] - a[1]), lay = (g: Part, s0: number, s1: number): void => { const [a, b] = [on(s0), on(s1)]; q.add(g, a[0], 0, a[1], turn(a, b)); };
  /** something flat hung over the front at the length s, turned as the front is there */
  const hang = (s: number, draw: (g: Part) => void): void => { const g = new Part(), [a, b] = [on(s - 0.4), on(s + 0.4)], c = on(s); draw(g); q.add(g, c[0], 0, c[1], turn(a, b)); };
  const curved = (s: number): boolean => s > sums[1] - 2.5 && s < STRAIGHT + 1.9;
  const falls = (s: number): number => { const t: Pt[] = [[0, 0.6], [6, 0.44], [12, 0.21], [18, 0.05], [27, -0.18], [35, -0.33], [46, -0.3], [55, -0.2], [END, -0.04]]; for (let i = 1; i < t.length; i++) if (s <= t[i][0]) return t[i - 1][1] + ((t[i][1] - t[i - 1][1]) * (s - t[i - 1][0])) / (t[i][0] - t[i - 1][0]); return -0.04; };
  // bays; the short rest at the left end is plain
  const cuts = [0, ...ALL]; for (let i = 0; i + 1 < cuts.length; i++) { const [s0, s1] = [cuts[i], cuts[i + 1]], g = new Part(), l = len(on(s0), on(s1)); if (s1 - s0 < 1.5) { g.flat(RIBBED, 0, l, 3.05, TOP, 0); } else bay(g, l, i, curved((s0 + s1) / 2)); lay(g, s0, s1); }
  for (const s of ALL) hang(s, (g) => { for (const x of [-0.1, 0.1]) g.box(FIN, x - 0.03, x + 0.03, 3.05, TOP, -0.08, 0.13, true); g.box(RIB, -0.07, 0.07, 3.05, TOP, -0.08, 0.02, true); });
  // glass bay at the right end, a storey and a half lower than the rest
  { const s0 = STRAIGHT + 16.5, g = new Part(), l = END - s0, d = 0.28; g.box(FIN, 0.12, l, 23.75, 23.85, -0.05, d + 0.04, true); for (let k = 0; k < 6; k++) { const y0 = [FIRST, 6.45, 9.75, 13.05, 16.35, 19.7][k], y1 = [6.45, 9.75, 13.05, 16.35, 19.7, 23.75][k], c = y0 + (y1 - y0) * (k ? 0.45 : 0.28); g.pane({ x: (0.12 + l) / 2, w: l - 0.12, lo: c, hi: y1 }, d - 0.05, ALU, 0, 0, 0.05, GLASS); g.pane({ x: (0.12 + l) / 2, w: l - 0.12, lo: y0, hi: c }, d - 0.05, ALU, 0, 0, 0.05, '#8c9b9f'); g.box(ALU, 0.9, 0.96, y0, y1, d - 0.05, d + 0.02, true); g.box(ALU, 0.12, l, y0 - 0.03, y0 + 0.03, d - 0.05, d + 0.02, true); } g.box(FIN, l - 0.05, l, 3.05, 23.8, -0.05, d, true); g.box(FIN, 0.12, 0.17, 3.05, 23.8, -0.05, d, true); g.flat(RIBBED, 0, l, 23.8, TOP, 0); g.box(RIBBED, 0.12, l, 3.05, FIRST, 0, d, true); lay(g, s0, END); }
  // eaves, second slab and the wing over the curve
  q.run(between(0, STRAIGHT + 16.4), [[0, 28.05], [0.1, 28.06], [0.62, 28.3], [0.68, 28.36], [0.68, 28.5], [0, 28.62]], [ALU, ALU, SLAB, SLAB, SLAB]); q.run(between(STRAIGHT + 16.4, END), [[0, 28.3], [0.1, 28.32], [0.1, 28.6], [0, 28.62]], SLAB); q.run(between(22, STRAIGHT + 11), [[-1.2, 28.8], [-0.1, 29.0], [0.1, 29.12], [0.1, 29.24], [-1.4, 29.3]], SLAB); q.run(between(20, STRAIGHT + 1.5), [[-1.6, 30.0], [0.25, 30.25], [0.35, 30.3], [0.35, 30.4], [-1.8, 30.62]], [ALU, SLAB, SLAB, SLAB]);
  // shops set back under the band, posts in front
  const shops: Array<[number, number, 'generic' | 'jewelry' | 'cafe' | 'way']> = [[0, 7.2, 'generic'], [7.2, 14.4, 'generic'], [14.4, 18.2, 'cafe'], [18.2, sums[1], 'generic'], [sums[1], 32.2, 'generic'], [32.2, 36.4, 'jewelry'], [36.4, 40.4, 'jewelry'], [40.4, STRAIGHT, 'jewelry'], [STRAIGHT, STRAIGHT + 5.5, 'jewelry'], [STRAIGHT + 5.5, STRAIGHT + 8.6, 'way'], [STRAIGHT + 8.6, STRAIGHT + 16.5, 'generic'], [STRAIGHT + 16.5, END, 'generic']];
  shops.forEach(([s0, s1, kind], i) => { const g = new Part(), l = len(on(s0), on(s1)); g.box(DARK, 0, l, 2.75, 3.05, -0.6, 0.05, true); g.box('#4b4b4a', 0, l, -1.0, 0.03, -0.6, 0.0, true); if (kind === 'way') { g.box('#2c2d2e', 0, l, 0, 2.75, -2.6, -2.5, true); for (const x of [0, l - 0.1]) g.box(DARK, x, x + 0.1, 0, 2.75, -2.5, 0, true); } else g.shop(kind as 'generic', 0.1, l - 0.1, 0, 2.75, -0.5, { frame: DARK, unit: [0, l], door: true, seed: chance(i, 3) }); for (const x of [0, l]) g.box(ALU, x - 0.14, x + 0.14, -1.0, 2.75, -0.55, -0.02, true); const { pos } = g; for (let k = 0; k < pos.length; k += 3) if (pos[k + 1] < 3) { const f = falls(s0 + ((s1 - s0) * Math.min(Math.max(pos[k], 0), l)) / l); pos[k + 1] = f < 0 ? pos[k + 1] : pos[k + 1] - f; } lay(g, s0, s1); });
  // names
  const word = (s: number, t: string, y: number, h: number, w: number, m: Mat, d = 0.12): void => { const n = t.length; [...t].forEach((c, i) => { if (c !== ' ') hang(s - w / 2 + ((i + 0.5) * w) / n, (g) => g.text(m, c, 0, y, h, d, 0.05)); }); };
  word(37.6, 'Deutsche Vermögensberatung', 10.05, 0.52, 8.6, LETTER); word(38.6, 'Invesco', 6.95, 0.78, 4.0, 'sash#2a3580'); hang(35.7, (g) => g.prism('sash#2a3580', [[-0.75, 6.95], [0.7, 6.95], [0.35, 7.3], [0.05, 7.95], [-0.15, 7.6], [-0.35, 7.5]], 0.1, 0.14)); hang(32.4, (g) => { g.arc('metal#b99a4e', 0, 10.25, 0.34, 0.5, 0.1, 0.16, Math.PI * 0.75, Math.PI * 2.2, 14); });
  word(39.4, 'LONGINES', 3.3, 0.42, 2.6, LETTER); word(43.2, 'FRIOR', 3.28, 0.46, 1.7, LETTER); word(STRAIGHT + 1.15, 'OMEGA', 3.25, 0.42, 1.8, 'sash#8a3a36'); hang(STRAIGHT + 1.15, (g) => { g.arc('sash#8a3a36', 0, 3.92, 0.12, 0.18, 0.1, 0.15, -0.6, Math.PI + 0.6, 10); });
  hang(STRAIGHT + 5.2, (g) => { const b = new Part(); b.box('sash#96323f', 0.15, 1.75, 3.55, 3.95, -0.1, 0.1, true); b.box('sash#d9cfb2', 0.15, 1.75, 3.05, 3.55, -0.1, 0.1, true); for (const s of [-1, 1]) { const t = new Part(); wide(t, WHITE, 'Indian Restaurant', 0, 3.66, 0.2, 1.4, 0, 0.004); wide(t, 'sash#7d3a2c', 'Nirvana', 0, 3.17, 0.28, 1.0, 0, 0.004); b.add(t, 0.95, 0, s * 0.102, s > 0 ? 0 : Math.PI); } g.add(b, 0, 0, 0, -Math.PI / 2); });
  hang(STRAIGHT + 12.7, (g) => { g.box(PURPLE, -3.7, 3.7, 3.0, 4.0, 0, 0.5, true); wide(g, WHITE, 'Marionnaud', -0.3, 3.4, 0.42, 2.7, 0.5, 0.012); wide(g, WHITE, 'PARIS', -0.3, 3.16, 0.15, 0.7, 0.5, 0.012); const t = new Part(); wide(t, WHITE, 'M', 0, 3.3, 0.5, 0.5, 0, 0.01); g.add(t, 3.71, 0, 0.25, Math.PI / 2); g.add(t, -3.71, 0, 0.25, -Math.PI / 2); });
  flag(q, on(STRAIGHT + 1.9), 'ie'); flag(q, on(STRAIGHT + 5.55), 'eu'); hang(sums[1] - 1.2, (g) => plateOf(g, 0, 2.9, 0.06, 'Fleischmarkt', 0.85)); hang(STRAIGHT + 9.0, (g) => plateOf(g, 0, 4.0, 0.14, 'Rotenturmstraße', 1.0)); p.add(q, 0, 0, 0);
};
export const fronts: FrontPlan[] = [
  { house: 'context-353', photos: ['commons:Vídeň 3820.JPG', 'commons:13-05-24-wien-50mm-61.jpg', 'commons:Wien - Orendihof (30787463348).jpg', 'commons:Wien 01 Rotenturmstraße a.jpg', 'commons:Fleischmarkt 04.JPG'], shop: -1, open: true, bare: [0, 1, 2, 3, 24, 25, 26], top: TOP, wall: '#9a9b9d', trim: '#a3a4a5', sashes: ALU, lines: [24, 25, 26, 0, 1, 2, 3].map((e) => ({ edges: [e], at: [0.5] })), rows: [NONE], members: [place(0, F.long, []).put('rotenturmCurve')] },
];

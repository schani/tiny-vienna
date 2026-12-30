import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { festoon } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance, curl, type Pt, sprig } from './laneKit';
import { NONE, place } from './lineKit';

/** Parisergasse 4: grey and white stripes below, French windows with blue railings in pairs, a bay over the portal with its broken gable. The scale is that of the photograph of 2026, straightened along the wall; the heights are tied to the cornices of Judenplatz 5. */
export const pieces: Pieces = {};
const L = 14.67, TOP = 27.3, MID = 7.3;
const LIGHT = '#cbcdcc', GREY = '#a3a7a8', WALL = '#b9bcbd', T = '#d5d6d4', FOOT = '#9b9f9f', WOOD: Mat = 'sash#d9d0b8', LEAD: Mat = 'metal#5c6269', RAIL: Mat = 'iron#2c3a50', GILT: Mat = 'metal#c9bfa4', ZINC: Mat = 'metal#7f8c99', GLASS = '#46525a', DARK: Mat = 'sash#3b3a38';
/** middle of each opening, the pairs lie mirrored about the bay */
const AX = [1.75, 3.28, 11.32, 12.85], W = 1.1, PAIRS = [2.515, 12.085];
const LOW: Pt = [1.1, 3.28], MEZ: Pt = [5.4, 7.6], ONE: Pt = [8.45, 11.5], TWO: Pt = [12.65, 15.75], THREE: Pt = [16.95, 20.4], ATTIC: Pt = [22.75, 25.45];
/** the bay: its two edges, how far it stands out */
const B0 = 5.55, B1 = 9.05, BD = 0.62, ROUND: Pt[] = [[0, 0], [B0, 0], [B0, BD], [B1, BD], [B1, 0], [L, 0]];
const ledge = (y: number, d: number, h: number): Pt[] => [[0, y], [d * 0.25, y + h * 0.05], [d * 0.3, y + h * 0.3], [d * 0.7, y + h * 0.45], [d * 0.8, y + h * 0.62], [d, y + h * 0.68], [d, y + h], [0, y + h + 0.03]];

/** casement of two leaves with a light above, in the depth of the wall */
const sash = (q: Part, w: number, lo: number, hi: number, z: number, cut = 0.72): void => {
  const h = w / 2, t = lo + (hi - lo) * cut; q.pane({ x: 0, w, lo, hi }, z, WOOD, 2, 0, 0.08, GLASS);
  q.box(WOOD, -h, h, t - 0.05, t + 0.05, z, z + 0.09, true); q.box(WOOD, -0.05, 0.05, lo, t, z, z + 0.075, true); q.box(WOOD, -h, h, lo, lo + 0.09, z, z + 0.08, true); q.detail(0.04, () => { q.box(WOOD, -h, h, t + 0.05, t + 0.085, z, z + 0.12, true); q.ball('metal#8f8b80', [0.03, lo + (t - lo) * 0.45, z + 0.1], 0.025, 5); });
};
/** moulded frame round an opening, of two steps */
const frame = (q: Part, x0: number, x1: number, y0: number, y1: number, b: number, m: Mat = T, z = 0): void => { for (const [f, d] of [[1, 0.05], [0.55, 0.085]]) { const g = b * f; for (const s of [0, 1]) q.box(m, s ? x1 : x0 - g, s ? x1 + g : x0, y0, y1, z, z + d, true); q.box(m, x0 - g, x1 + g, y1, y1 + g, z, z + d, true); } };
/** bracket: scroll above, leaf below */
const bracket = (q: Part, x: number, y0: number, y1: number, w: number, d: number): void => {
  const h = y1 - y0, side: Pt[] = [[0, y0], [d * 0.22, y0 + h * 0.06], [d * 0.34, y0 + h * 0.3], [d * 0.55, y0 + h * 0.5], [d * 0.96, y0 + h * 0.66], [d, y0 + h * 0.86], [d * 0.86, y1], [0, y1]];
  for (let i = 0; i + 1 < side.length; i++) { const [a, b] = [side[i], side[i + 1]]; q.quad(T, [x - w / 2, a[1], a[0]], [x + w / 2, a[1], a[0]], [x + w / 2, b[1], b[0]], [x - w / 2, b[1], b[0]]); }
  for (const s of [-1, 1]) for (let i = 1; i + 1 < side.length; i++) { const [a, b, c] = [side[0], side[i], side[i + 1]], u = x + (s * w) / 2; if (s > 0) q.tri(T, [u, a[1], a[0]], [u, c[1], c[0]], [u, b[1], b[0]]); else q.tri(T, [u, a[1], a[0]], [u, b[1], b[0]], [u, c[1], c[0]]); }
  q.detail(0.05, () => { q.limb(T, [x - w / 2 - 0.02, y0 + h * 0.78, d * 0.72], [x + w / 2 + 0.02, y0 + h * 0.78, d * 0.72], d * 0.24, d * 0.24, 8); for (const k of [-1, 0, 1]) sprig(q, T, x, y0 + h * 0.16, -Math.PI / 2 + k * 0.5, h * 0.3, w * 0.5, 0.02, 0.05); });
};
/** railing before a pair of French windows: rods with gilt knobs that hang like a garland */
const rail = (q: Part, x0: number, x1: number, y: number): void => {
  const z = 0.22, h = 1.02; for (const [a, r] of [[0.08, 0.014], [0.2, 0.01], [h, 0.022]]) { q.limb(RAIL, [x0, y + a, z], [x1, y + a, z], r, r, 5); for (const x of [x0, x1]) q.limb(RAIL, [x, y + a, 0], [x, y + a, z], r, r, 5); }
  const n = Math.round((x1 - x0) / 0.125); q.detail(0.03, () => { for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, u = Math.abs(((i / n) * 2) % 1 - 0.5) * 2; q.limb(RAIL, [x, y + 0.08, z], [x, y + h, z], 0.009, 0.009, 4); if (i % 2) q.ball(GILT, [x, y + 0.36 + u * 0.36, z], [0.026, 0.034, 0.026], 5); } });
  for (const x of [x0, (x0 + x1) / 2, x1]) q.limb(RAIL, [x, y + 0.02, z], [x, y + h + 0.03, z], 0.016, 0.016, 5);
};
/** shell or cartouche with leaves to both sides */
const crest = (q: Part, x: number, y: number, r: number, z: number): void => {
  q.curve(() => q.ball(T, [x, y, z], [r * 0.62, r * 0.8, r * 0.36], 9)); q.arc(T, x, y + r * 0.1, r * 0.72, r * 0.95, z - 0.02, z + 0.07, -0.3, Math.PI + 0.3, 12);
  for (const s of [-1, 1]) { curl(q, T, x + s * r * 0.95, y - r * 0.45, r * 0.32, s, z - 0.02, z + 0.08); q.detail(0.05, () => { for (const [a, l] of [[0.25, 1.0], [0.75, 0.8], [-0.35, 0.8]]) sprig(q, T, x + s * r * 0.9, y - r * 0.1, s > 0 ? a : Math.PI - a, r * l, r * 0.36, z, 0.06); }); }
};
const discs = (q: Part, xs: number[], y: number): void => { for (const x of xs) { q.arc(T, x, y, 0.17, 0.235, 0, 0.06, 0, Math.PI * 2, 18); q.curve(() => q.ball(T, [x, y, 0.0], [0.1, 0.1, 0.04], 8)); } };

/** one field with a pair of windows from the first ledge to the cornice, x = 0 between them */
const field = (q: Part): void => {
  const a = -W / 2 - 0.765, b = -a, z = -0.34; // outer edges of the pair
  for (const [[lo, hi], cut] of [[ONE, 0.74], [TWO, 0.74], [THREE, 0.7]] as Array<[Pt, number]>) { for (const x of [-0.765, 0.765]) { const s = new Part(); sash(s, W, lo, hi, z, cut); q.add(s, x, 0, 0); } frame(q, a, b, lo, hi, 0.2); q.box(T, -0.16, 0.16, lo, hi, 0, 0.045, true); }
  // first: brackets, a garland between them, discs to both sides
  q.box(T, a - 1.15, b + 1.0, 11.74, 11.84, 0, 0.09, true); q.box(T, a - 1.15, b + 1.0, 11.84, 12.42, 0, 0.03, true); for (const s of [-1, 1]) { bracket(q, s * 0.86, 11.62, 12.42, 0.3, 0.3); discs(q, [s * 1.72, s * 2.25], 12.13); } q.detail(0.06, () => festoon(q, T, -0.66, 0.66, 12.24, 0.09, 0.3, 0.07));
  // second: three shells under the balcony, the middle one hangs over the pier
  q.box(T, a - 0.2, b + 0.2, 15.96, 16.62, 0, 0.03, true); crest(q, 0, 16.3, 0.3, 0.09); for (const s of [-1, 1]) crest(q, s * 0.86, 16.22, 0.2, 0.07); q.detail(0.05, () => { for (const k of [-1, 0, 1]) sprig(q, T, k * 0.05, 15.98, -Math.PI / 2 + k * 0.3, 0.5, 0.16, 0.05, 0.06); });
  q.run([[a - 0.28, 0], [b + 0.28, 0]], ledge(16.62, 0.3, 0.33), T); q.box(LEAD, a - 0.28, b + 0.28, 16.95, 16.965, 0, 0.31, true);
  rail(q, a - 0.12, b + 0.12, ONE[0]); rail(q, a - 0.12, b + 0.12, 12.82); rail(q, a - 0.12, b + 0.12, 16.97);
  // third: the great brackets of the cornice, husks below them
  for (const s of [-1, 1]) { bracket(q, s * (b + 0.2), 19.95, 21.1, 0.34, 0.5); q.detail(0.05, () => { for (let k = 0; k < 3; k++) q.ball(T, [s * (b + 0.2), 19.84 - k * 0.13, 0.05], [0.075 - k * 0.016, 0.075, 0.05], 6); }); q.box(T, Math.min(s * (b + 0.42), s * 2.55), Math.max(s * (b + 0.42), s * 2.55), 19.55, 19.72, 0, 0.09, true); q.box(T, Math.min(s * (b + 0.42), s * 2.55), Math.max(s * (b + 0.42), s * 2.55), 19.9, 20.0, 0, 0.12, true); }
};
/** panels of smooth plaster between the fields and the edges, the wall in them is rough and a shade darker */
const strips = (p: Part): void => { for (const [a, b] of [[0.1, 0.72], [4.56, B0 - 0.1], [B1 + 0.1, 10.04], [13.88, L - 0.1]]) for (const [y0, y1] of [[8.62, 11.6], [13.0, 19.4]]) for (const [x0, x1, u, v] of [[a, a + 0.09, y0, y1], [b - 0.09, b, y0, y1], [a, b, y0 - 0.09, y0], [a, b, y1, y1 + 0.09]]) p.box(T, x0, x1, u, v, 0, 0.03, true); };

/** broad window in the face of the bay */
const broad = (q: Part, lo: number, hi: number, sill: boolean): void => {
  const w = 1.8, h = w / 2, z = -0.3; sash(q, w, lo, hi, z, 0.7); q.box(WOOD, -0.44, -0.4, lo, hi, z, z + 0.05, true); q.box(WOOD, 0.4, 0.44, lo, hi, z, z + 0.05, true); frame(q, -h, h, lo, hi, 0.17);
  if (sill) { q.box(T, -h - 0.28, h + 0.28, lo - 0.13, lo, 0, 0.2, true); q.box(LEAD, -h - 0.28, h + 0.28, lo, lo + 0.014, 0, 0.21, true); q.box(T, -h, h, lo - 0.62, lo - 0.2, 0, 0.035, true); }
};
const BAY = B1 - B0, HB = BAY / 2, BW: Pt[] = [[9.15, 11.35], [13.65, 15.7], [18.25, 20.35], [22.85, 25.35]];
const bay = (q: Part): void => {
  // x = 0 in the middle of the bay, z = 0 on its face
  q.wall(T, -HB, HB, 8.3, TOP, BW.map(([lo, hi]): Win => ({ x: 0, w: 1.8, lo, hi })), 0, 0.3);
  for (const s of [-1, 1]) { const u = s * HB; if (s > 0) q.quad(WALL, [u, 8.3, 0], [u, 8.3, -BD], [u, TOP, -BD], [u, TOP, 0], 0.96); else q.quad(WALL, [u, 8.3, -BD], [u, 8.3, 0], [u, TOP, 0], [u, TOP, -BD], 0.96); }
  BW.forEach(([lo, hi], i) => broad(q, lo, hi, i !== 0));
  q.box(T, -1.18, 1.18, 9.02, 9.15, 0, 0.18, true); q.box(LEAD, -1.18, 1.18, 9.15, 9.164, 0, 0.19, true);
  for (const s of [-1, 1]) { const x = s * (HB - 0.27); for (const [y0, y1] of [[8.7, 11.45], [12.95, 19.35], [22.2, 25.5]]) { q.box(WALL, x - 0.2, x + 0.2, y0, y1, 0, 0.012, true); for (const e of [-1, 1]) q.box(T, x + e * 0.2 - 0.03, x + e * 0.2 + 0.03, y0, y1, 0, 0.045, true); for (const y of [y0, y1]) q.box(T, x - 0.23, x + 0.23, y - 0.03, y + 0.03, 0, 0.045, true); } discs(q, [x], 12.13); bracket(q, x, 19.95, 21.1, 0.32, 0.45); bracket(q, x, 25.65, 26.6, 0.34, 0.45); }
  q.run([[-HB, -BD], [-HB, 0], [HB, 0], [HB, -BD]], [[0, 11.72], [0.07, 11.74], [0.08, 11.84], [0, 11.86]], T);
  crest(q, 0, 12.05, 0.32, 0.1); crest(q, 0, 16.28, 0.27, 0.08); q.box(T, -1.0, 1.0, 15.98, 16.62, 0, 0.03, true); q.run([[-1.2, 0], [1.2, 0]], ledge(16.72, 0.26, 0.28), T); q.box(LEAD, -1.2, 1.2, 17.0, 17.014, 0, 0.27, true);
  // a ring with a boss on each side of the bay
  for (const s of [-1, 1]) { const g = new Part(); g.arc(T, 0, 12.13, 0.17, 0.225, 0, 0.05, 0, Math.PI * 2, 18); q.add(g, s * HB, 0, -BD / 2, (s * Math.PI) / 2); }
  // the block over the cornice
  q.box(T, -HB + 0.1, HB - 0.1, TOP, TOP + 0.72, -1.4, 0, true); q.run([[-HB + 0.1, -1.4], [-HB + 0.1, 0], [HB - 0.1, 0], [HB - 0.1, -1.4]], ledge(TOP + 0.72, 0.16, 0.18), T); q.box(LEAD, -HB - 0.08, HB + 0.08, TOP + 0.91, TOP + 0.94, -1.45, 0.18, true);
};
/** hollow under the bay with a crest of leaves */
const corbel = (q: Part): void => {
  const n = 9, at = (k: number): [number, number, number] => { const a = (k / n) * (Math.PI / 2); return [HB - 0.32 * Math.cos(a), 7.18 + 0.9 * (1 - Math.cos(a)) ** 0.9, (BD + 0.02) * Math.sin(a)]; };
  for (let k = 0; k < n; k++) { const [w0, y0, z0] = at(k), [w1, y1, z1] = at(k + 1); q.quad(T, [-w0, y0, z0], [w0, y0, z0], [w1, y1, z1], [-w1, y1, z1], 0.92); q.quad(T, [w0, y0, z0], [w0, y0, 0], [w1, y1, 0], [w1, y1, z1], 0.92); q.quad(T, [-w0, y0, 0], [-w0, y0, z0], [-w1, y1, z1], [-w1, y1, 0], 0.92); }
  crest(q, 0, 7.72, 0.34, 0.6); for (const s of [-1, 1]) q.detail(0.05, () => { for (let k = 0; k < 4; k++) sprig(q, T, s * (0.55 + k * 0.22), 7.68 - k * 0.02, s > 0 ? 0.15 : Math.PI - 0.15, 0.34, 0.16, 0.6, 0.05); });
};
/** portal: three Ionic pilasters, two doors, an entablature and a gable broken for a coat of leaves */
const portal = (q: Part): void => {
  const top = 3.2, z = -0.55;
  for (const x of [-1.72, 0, 1.72]) {
    q.box(FOOT, x - 0.38, x + 0.38, -0.35, 0.95, 0, 0.15, true); q.box(T, x - 0.36, x + 0.36, 0.95, 1.12, 0, 0.13, true); q.box(T, x - 0.3, x + 0.3, 1.12, 2.86, 0, 0.09, true); q.box(T, x - 0.33, x + 0.33, 2.86, 2.93, 0, 0.12, true); q.box(T, x - 0.38, x + 0.38, 3.1, top, 0, 0.18, true); q.box(T, x - 0.27, x + 0.27, 2.93, 3.1, 0, 0.12, true);
    for (const s of [-1, 1]) curl(q, T, x + s * 0.3, 2.98, 0.13, s, 0.03, 0.18); q.detail(0.05, () => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) q.ball(T, [x + s * 0.3, 2.8 - k * 0.08, 0.12], 0.035 - k * 0.007, 5); });
  }
  for (const x of [-0.86, 0.86]) {
    const h = 0.52; q.box('#8f918f', x - h, x + h, -0.35, 0.12, z, 0.03, true); q.box(DARK, x - h, x + h, 0.12, top, z - 0.05, z, true); for (const e of [-1, 1]) q.box(DARK, x + e * (h - 0.06) - 0.06, x + e * (h - 0.06) + 0.06, 0.12, top, z, z + 0.07, true);
    q.pane({ x, w: 0.78, lo: 1.15, hi: 2.4 }, z + 0.02, DARK, 1, 0, 0.05, GLASS); q.pane({ x, w: 0.8, lo: 2.56, hi: 3.12 }, z + 0.02, DARK, 1, 0, 0.05, GLASS); q.box(DARK, x - h, x + h, 2.42, 2.54, z, z + 0.09, true); q.box(DARK, x - 0.36, x + 0.36, 0.32, 0.98, z, z + 0.05, true); q.box('metal#a9a69c', x + 0.4, x + 0.44, 1.0, 1.45, z + 0.05, z + 0.12, true);
  }
  q.box(T, -2.1, 2.1, top, 3.34, 0, 0.12, true); q.box(T, -2.12, 2.12, 3.34, 3.46, 0, 0.15, true); q.box(T, -2.08, 2.08, 3.46, 3.7, 0, 0.1, true);
  for (const x of [-1.72, 0, 1.72]) q.box(T, x - 0.34, x + 0.34, top, 3.7, 0, 0.17, true);
  for (const [w, y0, y1, d] of [[2.14, 3.7, 3.77, 0.2], [2.2, 3.77, 3.86, 0.3], [2.32, 3.86, 4.0, 0.44], [2.36, 4.0, 4.07, 0.48]]) q.box(T, -w, w, y0, y1, 0, d, true);
  // the two halves of the gable
  const g = new Part(), rake: Pt[] = [[-2.36, 4.07], [-2.05, 4.07], [-0.86, 4.98], [-0.86, 5.22]]; g.prism(T, rake, 0, 0.44); g.prism(T, [[-2.0, 4.07], [-0.98, 4.07], [-0.98, 4.86]], 0, 0.1); g.quad(ZINC, [-2.42, 4.07, 0.5], [-0.84, 5.27, 0.5], [-0.84, 5.27, 0], [-2.42, 4.07, 0]); g.quad(ZINC, [-2.42, 4.07, 0], [-0.84, 5.27, 0], [-0.84, 5.27, 0.5], [-2.42, 4.07, 0.5]); g.box(T, -0.88, -0.84, 4.96, 5.25, 0, 0.5, true); g.box(LIGHT, -1.72, -1.18, 4.16, 4.28, 0.1, 0.13, true);
  q.add(g, 0, 0, 0); const r = new Part(), m = (x: number): number => -x; r.prism(T, rake.map(([x, y]): Pt => [m(x), y]).reverse(), 0, 0.44); r.prism(T, [[0.98, 4.07], [2.0, 4.07], [0.98, 4.86]], 0, 0.1); r.quad(ZINC, [0.84, 5.27, 0.5], [2.42, 4.07, 0.5], [2.42, 4.07, 0], [0.84, 5.27, 0]); r.quad(ZINC, [0.84, 5.27, 0], [2.42, 4.07, 0], [2.42, 4.07, 0.5], [0.84, 5.27, 0.5]); r.box(T, 0.84, 0.88, 4.96, 5.25, 0, 0.5, true); q.add(r, 0, 0, 0);
  q.box(T, -0.4, 0.4, 4.07, 4.3, 0, 0.3, true); q.curve(() => { q.ball(T, [0, 4.74, 0.16], [0.36, 0.46, 0.18], 12); q.ball(LIGHT, [0, 4.72, 0.24], [0.24, 0.33, 0.14], 10); }); q.arc(T, 0, 5.08, 0.12, 0.24, 0.08, 0.3, 0, Math.PI, 9);
  for (const s of [-1, 1]) { curl(q, T, s * 0.42, 4.42, 0.15, s, 0.04, 0.26); curl(q, T, s * 0.38, 5.02, 0.12, -s, 0.04, 0.24); q.detail(0.06, () => { for (let k = 0; k < 7; k++) { const a = -0.5 + k * 0.33; sprig(q, T, s * (0.38 + 0.05 * chance(k, 3)), 4.5 + k * 0.08, s > 0 ? a : Math.PI - a, 0.34 + 0.12 * chance(k, 5), 0.17, 0.08, 0.1); } }); }
};
/** opening at the right of the portal: panes set deep, a door in them */
const entry = (q: Part): void => {
  const h = 1.15, hi = 3.12, z = -0.62; q.box('#8f918f', -h, h, -0.35, 0.1, z, 0.03, true); q.pane({ x: 0, w: h * 2, lo: 0.1, hi }, z, 'sash#8c9292', 3, 0, 0.07, GLASS); q.box('sash#8c9292', -h, h, 2.34, 2.42, z, z + 0.07, true); q.box('sash#8c9292', -h, h, 0.1, 0.24, z, z + 0.05, true); q.box('metal#b4b4ae', 0.3, 0.33, 0.85, 1.5, z + 0.05, z + 0.12, true);
};

pieces.paFront = (p) => {
  const DOOR = PAIRS[1], gate: Win[] = [{ x: MID - 0.86, w: 1.04, lo: 0, hi: 3.2 }, { x: MID + 0.86, w: 1.04, lo: 0, hi: 3.2 }], shop: Win = { x: DOOR, w: 2.3, lo: 0, hi: 3.12 }, lows = AX.slice(0, 2).map((x): Win => ({ x, w: W, lo: LOW[0], hi: LOW[1] })), mez: Win[] = [...AX.map((x): Win => ({ x, w: W, lo: MEZ[0], hi: MEZ[1] })), { x: MID, w: 1.9, lo: 5.3, hi: 7.15 }];
  // windows of the main storeys are doors down to their ledges
  const upper = [ONE, TWO, THREE, ATTIC].flatMap(([lo, hi]) => AX.map((x): Win => ({ x, w: W, lo, hi })));
  p.wall(LIGHT, 0, L, 0, 8.05, [...lows, ...gate, shop, ...mez], 0, 0.36); p.wall(WALL, 0, L, 8.05, TOP, upper, 0, 0.34);
  // grey stripes, cut by the openings
  for (const [y0, y1] of [[1.12, 1.6], [1.97, 2.48], [2.86, 3.32], [4.44, 4.92], [5.3, 5.77], [6.23, 6.7], [7.16, 7.62]]) {
    const cuts = [...lows, ...mez, shop, { x: MID, w: 4.24, lo: 0, hi: 4.05 }, { x: MID, w: 2.2, lo: 5.2, hi: 7.62 }, { x: MID, w: 4.8, lo: 4.06, hi: 5.2 }].filter((w) => w.lo < y1 - 0.02 && w.hi > y0 + 0.02).map((w): Pt => [w.x - w.w / 2, w.x + w.w / 2]).sort((a, b) => a[0] - b[0]);
    let s = 0; for (const [a, b] of [...cuts, [L, L] as Pt]) { if (a - s > 0.04) { p.box(GREY, s, a, y0, y1, 0, 0.022, true); p.box('#8d9191', s, a, y1 - 0.004, y1 + 0.016, 0, 0.012, true); p.box('#8d9191', s, a, y0 - 0.016, y0 + 0.004, 0, 0.012, true); } s = Math.max(s, b); }
  }
  for (const [a, b] of [[0, MID - 2.1], [MID + 2.1, DOOR - 1.15], [DOOR + 1.15, L]]) { p.box(FOOT, a, b, -0.35, 0.93, 0, 0.05, true); p.box(T, a, b, 0.93, 1.03, 0, 0.065, true); }
  for (const w of lows) { const s = new Part(); sash(s, W, w.lo, w.hi, -0.3, 0.74); p.add(s, w.x, 0, 0); p.box(LEAD, w.x - W / 2, w.x + W / 2, 1.07, 1.1, -0.3, 0.1, true); p.detail(0.04, () => { for (const y of [1.5, 1.95, 2.35]) p.limb(WOOD, [w.x - W / 2, y, -0.2], [w.x + W / 2, y, -0.2], 0.012, 0.012, 4); }); }
  for (const x of AX) { const s = new Part(); sash(s, W, MEZ[0], MEZ[1], -0.3, 0.7); p.add(s, x, 0, 0); }
  for (const x of PAIRS) { p.box(T, x - 1.5, x + 1.5, 5.2, 5.37, 0, 0.17, true); p.box(LEAD, x - 1.5, x + 1.5, 5.37, 5.385, 0, 0.18, true); }
  { const s = new Part(); sash(s, 1.9, 5.3, 7.15, -0.3, 0.68); frame(s, -0.95, 0.95, 5.3, 7.15, 0.13); p.add(s, MID, 0, 0); }
  for (const x of PAIRS) stamp(p, 'pa field', x, 0, 0, field); strips(p);
  for (const x of AX) { const s = new Part(); sash(s, W, ATTIC[0], ATTIC[1], -0.3, 0.7); p.add(s, x, 0, 0); } for (const x of PAIRS) { p.box(T, x - 1.45, x + 1.45, 22.6, 22.75, 0, 0.12, true); for (const u of [-1.6, 0, 1.6]) { const w = u ? 0.3 : 0.36; p.box(T, x + u - w / 2, x + u + w / 2, 22.0, 25.5, 0, 0.06, true); p.box(T, x + u - w / 2 - 0.05, x + u + w / 2 + 0.05, 25.5, 25.62, 0, 0.1, true); bracket(p, x + u, 25.62, 26.6, w - 0.04, 0.46); } }
  { const s = new Part(); bay(s); p.add(s, MID, 0, BD); const c = new Part(); corbel(c); p.add(c, MID, 0, 0); const d = new Part(); portal(d); p.add(d, MID, 0, 0); const e = new Part(); entry(e); p.add(e, DOOR, 0, 0); }
  // number, letter box and bells left of the portal
  p.box('#e4e4df', 4.78, 5.0, 2.52, 2.74, 0.02, 0.035, true); p.detail(0.02, () => p.text('#26282b', '4', 4.89, 2.57, 0.13, 0.036, 0.002)); p.box('metal#9a9a94', 4.72, 4.98, 1.25, 1.85, 0.02, 0.05, true);
};
pieces.paLedges = (p) => {
  p.run(ROUND, ledge(8.05, 0.3, 0.36), T); p.run(ROUND, [[0.29, 8.4], [0.32, 8.4], [0.31, 8.425], [0, 8.45]], LEAD);
  p.run(ROUND, ledge(12.42, 0.3, 0.36), T); p.run(ROUND, [[0.29, 12.77], [0.32, 12.77], [0.31, 12.795], [0, 12.82]], LEAD);
  const crown = (y: number, h: number, d: number): void => { p.run(ROUND, [[0, y], [0.05, y + 0.02], [0.08, y + h * 0.22], [0.14, y + h * 0.28], [0.18, y + h * 0.42], [d * 0.86, y + h * 0.5], [d * 0.88, y + h * 0.72], [d * 0.95, y + h * 0.8], [d, y + h], [0, y + h + 0.06]], T); p.run(ROUND, [[d - 0.01, y + h - 0.02], [d + 0.03, y + h - 0.02], [d + 0.02, y + h + 0.03], [0, y + h + 0.09]], LEAD); };
  crown(20.85, 0.82, 0.62); crown(26.42, 0.88, 0.75);
  // blocks under the slab of the lower cornice, small teeth behind them
  const y = 21.05, h = 0.2; const row = (a: number, b: number, z: number): void => { const n = Math.round((b - a) / 0.62); for (let i = 0; i < n; i++) { const x = a + ((i + 0.5) * (b - a)) / n; p.box(T, x - 0.11, x + 0.11, y, y + h, z, z + 0.46, true); } p.detail(0.07, () => { const k = Math.round((b - a) / 0.15); for (let i = 0; i < k; i++) { const x = a + ((i + 0.5) * (b - a)) / k; p.box(T, x - 0.045, x + 0.045, 20.88, 20.99, z, z + 0.1, true); } }); };
  row(0, B0, 0); row(B0, B1, BD); row(B1, L, 0);
};
const P = place(0, L, []);
export const fronts: FrontPlan[] = [{
  house: 'context-624', photos: ['pmx:d14e22ae-2539-4a28-813f-4fa8da60f6a1', 'commons:Wien 01 Parisergasse a.jpg'], shop: -1, open: true, bare: [0], top: TOP, wall: WALL, trim: T, sashes: WOOD,
  lines: [{ edges: [0], at: [0.5] }], rows: [NONE], members: [P.put('paFront'), P.put('paLedges')],
}];

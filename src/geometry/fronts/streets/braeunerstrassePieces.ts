import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { crownedShield } from '../../heroes/edgeKit';
import { reclining, statue } from '../../heroes/eastKit';
import { frame as panel, scroll, scrollwork, shell } from '../../heroes/palaceKit';
import { festoon, leaf, mask, rosette } from '../../heroes/ringOrnament';
import { blocks } from '../../landmarks/palais-ephrussi/kit';
import { each, from, ground, letters, type Hole } from './herrengassePieces';
import { both, bowOf, drops, evenly, gabled, giant, guard, hung, ledge, number, order, pipe, rings, rocaille, shelf, shutters, wave } from './suedwestKit';

/** What only the houses in the Bräunerstraße and the Habsburgergasse have. Each stands on the plane z = 0 of its front, metres from its left end. */

const GOLD = 'metal#c79f45';

// ---------------------------------------------------------------- Bräunerstraße 3, where Nestroy was born

export const NES = { wall: '#cfc4b1', trim: '#ccc1ae', foot: '#a89f90', sash: 'sash#dedbd2', length: 29.29, axes: evenly(29.29, 9, 1.85) } as const;
const nestroy = from((q) => {
  const { wall, trim: m, foot, axes: X } = NES, C = X[4], wood = 'sash#cbc3b1';
  const holes: Hole[] = [
    { x: X[0], w: 1.35, lo: 0.6, hi: 3.55, rise: 0.22, as: 'shop', kind: 'art' }, { x: X[1], w: 1.35, lo: 0.05, hi: 3.55, rise: 0.22, as: 'glazed', kind: 'art' }, { x: X[2], w: 1.35, lo: 0.6, hi: 3.55, rise: 0.22, as: 'shop', kind: 'art' },
    { x: X[3], w: 1.2, lo: 0.05, hi: 3.4, rise: 0.22, as: 'door', m: 'sash#4a4038' },
    { x: C, w: 3.05, lo: -1, hi: 3.95, rise: 1.0, as: 'door', m: wood, ring: 0.12 },
    { x: X[6], w: 1.35, lo: 0.6, hi: 3.55, rise: 0.25, as: 'shop', kind: 'shoes' }, { x: X[7], w: 1.7, lo: -1, hi: 3.7, rise: 0.4, as: 'way', deep: 3.5 }, { x: X[8], w: 2.3, lo: 0.4, hi: 3.85, rise: 0.45, as: 'shop', kind: 'shoes' },
  ].map((h) => ({ ring: 0.14, out: 0.05, ...h }) as Hole);
  ground(q, { length: NES.length, top: 5.5, wall, trim: m, foot: [0.95, 0.07, foot], course: 0.6, len: 99, deep: 0.035, holes });
  // sunk fields over the openings, closed below by the line of their arch
  for (const h of holes) if (h.x !== C) { q.box(m, h.x - h.w / 2 - 0.12, h.x + h.w / 2 + 0.12, h.hi + 0.2, 5.3, 0, 0.04); panel(q, m, h.x - h.w / 2, h.x + h.w / 2, h.hi + 0.42, 5.15, 0.04, 0.05, 0.03); }
  q.box(wall, X[5] - 0.62, X[5] + 0.62, 1.0, 5.3, 0, 0.045); q.box('#8d7f72', X[5] - 0.34, X[5] + 0.34, 2.7, 3.4, 0.045, 0.07);
  // gate: long wedges, three brackets, the balcony they carry is a member
  for (let i = -5; i <= 5; i++) if (Math.abs(i) > 0) { const a = i * 0.2, r = 2.25, y0 = 1.55; q.prism(m, ((o: Pt2[]) => o)([[C + Math.sin(a - 0.085) * r, y0 + Math.cos(a - 0.085) * r + 0.3], [C + Math.sin(a + 0.085) * r, y0 + Math.cos(a + 0.085) * r + 0.3], [C + Math.sin(a + 0.09) * (r + 0.95), y0 + Math.cos(a + 0.09) * (r + 0.95) + 0.3], [C + Math.sin(a - 0.09) * (r + 0.95), y0 + Math.cos(a - 0.09) * (r + 0.95) + 0.3]]), 0, 0.075); }
  for (const s of both) { hung(q, m, C + s * 2.08, 4.35, 5.5, 0.85, 0.36, 0.9); q.detail(0.1, () => shell(q, m, C + s * 2.08, 4.7, 0.7, 0.2)); guard(q, C + s * 1.72, 0.22); q.box(foot, C + s * 1.95 - 0.36, C + s * 1.95 + 0.36, -1, 1.0, 0, 0.1); }
  hung(q, m, C, 4.5, 5.5, 0.6, 0.38, 0.45);
  // carved lines on the two leaves of the gate
  q.detail(0.08, () => { for (const s of both) { leaf(q, wood, [C + s * 0.72, 3.25], [C + s * 0.72, 2.75], 0.3, -0.24, 0.06, 0, true); leaf(q, wood, [C + s * 0.4, 3.1], [C + s * 0.7, 3.3], 0.2, -0.24, 0.05, 0.1, true); leaf(q, wood, [C + s * 1.05, 3.05], [C + s * 0.75, 3.3], 0.2, -0.24, 0.05, 0.1, true); rosette(q, wood, C + s * 0.72, 1.15, -0.24, 0.13); } });
  number(q, C - 1.42, 4.55, '3', '#e6e3da', 0.05); q.detail(0.02, () => panel(q, '#a8323a', C - 1.6, C - 1.24, 4.42, 4.68, 0.08, 0.02, 0.004));
  q.box('#e9e7e1', C - 2.85, C - 2.35, 3.5, 4.2, 0.04, 0.09); q.detail(0.05, () => { for (const s of both) for (let k = 0; k < 3; k++) q.prism(k === 1 ? '#e9e6e0' : '#a8272c', ((o: Pt2[]) => (s > 0 ? o : o.reverse()))([[C - 2.6 + s * 0.04, 4.1], [C - 2.6 + s * (0.2 + (k + 1) * 0.16), 4.62 + k * 0.1], [C - 2.6 + s * (0.2 + k * 0.16), 4.55 + k * 0.1 + 0.16]]), 0.1 + k * 0.02, 0.12 + k * 0.02); });
  pipe(q, 28.9, 19);
});
/** window of the first floor: garland of leaves between two brackets, a hood that is level, pointed, or carries the arms */
const nesHead = (kind: 0 | 1 | 2) => (q: Part): void => {
  const m = NES.trim, h = 0.62; q.box(m, -h - 0.12, h + 0.12, 9.65, 10.55, 0, 0.05);
  for (const s of both) hung(q, m, s * (h + 0.2), 9.95, 10.6, 0.24, 0.24, 0.75);
  if (kind) { q.detail(0.1, () => mask(q, m, 0, 10.2, 0.08, 0.5)); q.detail(0.1, () => { for (const s of both) leaf(q, m, [s * 0.18, 10.05], [s * 0.6, 10.3], 0.22, 0.05, 0.07, s * 0.1, true); }); } else rocaille(q, m, h, 10.2, 0.62, 0.05);
  if (kind === 0) shelf(q, m, h + 0.42, 10.86, 0.36);
  if (kind === 1) gabled(q, m, h + 0.44, 10.84, 0.52, 0.36);
  if (kind === 2) { shelf(q, m, h + 0.46, 10.84, 0.4); for (const s of both) { const o: Pt2[] = [[s * (h + 0.5), 10.84], [s * (h + 0.5), 11.0], [s * 0.34, 11.28], [s * 0.34, 11.12]]; q.prism(m, s > 0 ? o : o.reverse(), 0, 0.42); } crownedShield(q, 'metal#8a6a34', 0, 10.9, 0.3, 1.25, GOLD); }
};
const nesSecond = (q: Part): void => { const m = NES.trim; q.box(m, -0.7, 0.7, 14.45, 14.95, 0, 0.04); rocaille(q, m, 0.6, 14.72, 0.42, 0.04); for (const s of both) hung(q, m, s * 0.76, 14.6, 15.0, 0.16, 0.18, 0.4); shelf(q, m, 0.98, 15.22, 0.28, 0.22); ledge(q, m, 0.92, 12.0, 0.2); drops(q, m, 0.6, 11.78); };
const nesFirst = (q: Part): void => { ledge(q, NES.trim, 0.9, 6.65, 0.2); drops(q, NES.trim, 0.6, 6.42); };
const nesThird = (q: Part): void => { ledge(q, NES.trim, 0.88, 16.75, 0.18); drops(q, NES.trim, 0.55, 16.55); rocaille(q, NES.trim, 0.55, 18.5, 0.24, 0.02, false); };
const nesUp = from((q) => {
  const X = NES.axes; each(q, 'nes a', X.filter((_, i) => ![3, 4, 5].includes(i)), nesHead(0)); each(q, 'nes b', [X[3], X[5]], nesHead(1)); each(q, 'nes c', [X[4]], nesHead(2));
  each(q, 'nes d', X, nesSecond); each(q, 'nes e', X.filter((_, i) => i !== 4), nesFirst); each(q, 'nes f', X, nesThird);
});

// ---------------------------------------------------------------- Palais Cavriani, Bräunerstraße 8

export const CAV = { wall: '#d2d1cd', trim: '#c9b78f', low: '#c6b694', foot: '#a39a8a', sash: 'sash#e6e5e1', length: 25.45, axes: [2.4, 5.95, 9.25, 12.85, 16.45, 19.7, 23.0] } as const;
/** what frames a window under a hood that swings up over a shell; lo, hi of the window, w its width */
function swungWindow(q: Part, m: Mat, w: number, lo: number, hi: number, o: { frieze: number; rise: number; box?: number; field?: number; wall?: Mat; d?: number }): void {
  const h = w / 2, { frieze, rise, d = 0.36 } = o, e = h + 0.34, y = hi + 0.16 + frieze;
  for (const s of both) { q.box(m, s * (h + 0.09) - 0.09, s * (h + 0.09) + 0.09, lo, hi + 0.12, 0, 0.09); q.box(m, s * (h + 0.21) - 0.05, s * (h + 0.21) + 0.05, lo + 0.1, hi, 0, 0.05); scroll(q, m, s * (h + 0.13), y - 0.34, y, 0, d * 0.72, 0.26); }
  q.box(m, -h - 0.1, h + 0.1, hi, y + 0.02, 0, 0.05); q.prism(m, Array.from({ length: 13 }, (_, i): Pt2 => { const t = 1 - i / 6; return [t * e * 0.62, y + bowOf(rise)(t * 0.62)]; }).concat([[-e * 0.62, y], [e * 0.62, y]]), 0, 0.05);
  rocaille(q, m, h * 1.02, y + rise * 0.05, frieze + rise * 0.7, 0.06); wave(q, m, e, y, d, bowOf(rise), 0.22);
  ledge(q, m, h + 0.34, lo, 0.2);
  if (o.box) { const a = lo - 0.2, b = lo - o.box; q.prism(m, [[-h - 0.14, b], [h + 0.14, b], [h + 0.28, a], [-h - 0.28, a]], 0, 0.1); q.detail(0.12, () => { scrollwork(q, m, -h + 0.02, h - 0.02, b + 0.08, a - 0.06, 0.1, 0.3); for (const s of both) { scroll(q, m, s * (h + 0.1), b, a, 0.02, 0.2, 0.18); leaf(q, m, [s * (h + 0.1), b + 0.1], [s * (h + 0.1), b - 0.2], 0.2, 0.08, 0.06, 0, true); } }); }
  if (o.field) { const a = lo - 0.2, b = lo - o.field; for (const s of both) { q.box(m, s * (h + 0.12) - 0.1, s * (h + 0.12) + 0.1, b, a, 0, 0.07); } q.box(o.wall ?? m, -h, h, b, a, 0, 0.02); panel(q, m, -h + 0.05, h - 0.05, b + 0.1, a - 0.06, 0.02, 0.07, 0.05); }
}
const cavWindows = (w: number, m: Mat, wall: Mat) => (q: Part): void => {
  swungWindow(q, m, w, 7.0, 9.75, { frieze: 0.5, rise: 0.48, box: 0.85 });
  swungWindow(q, m, w, 11.95, 14.15, { frieze: 0.26, rise: 0.4, field: 0.9, wall, d: 0.3 });
  swungWindow(q, m, w, 16.1, 18.0, { frieze: 0.22, rise: 0.32, field: 0.85, wall, d: 0.26 });
  // window of the attic: a plain frame
  const h = w / 2; panel(q, m, -h - 0.16, h + 0.16, 19.55, 21.35, 0, 0.16, 0.07); q.box(m, -h - 0.1, h + 0.1, 19.05, 19.5, 0, 0.03);
};
const cavriani = from((q) => {
  const { wall, trim: m, low, foot, axes: X, length: L } = CAV, C = X[3], dark = 'sash#2b2826';
  ground(q, { length: L, top: 5.6, wall: low, trim: low, foot: [0.7, 0.06, foot], course: 0.6, len: 99, deep: 0.04, holes: [
    { x: X[0], w: 1.9, lo: 0.4, hi: 3.7, as: 'shop', kind: 'restaurant', m: dark, ring: 0 }, { x: X[1], w: 1.5, lo: 0.05, hi: 3.7, as: 'glazed', kind: 'restaurant', m: dark, ring: 0 }, { x: X[2], w: 1.7, lo: 0.4, hi: 3.7, as: 'shop', kind: 'restaurant', m: dark, ring: 0 },
    { x: C, w: 1.9, lo: 0.05, hi: 4.3, arch: true, as: 'glazed', kind: 'restaurant', m: dark, ring: 0.2, out: 0.08 },
    { x: X[4], w: 1.6, lo: 0.4, hi: 3.7, as: 'shop', kind: 'restaurant', m: dark, ring: 0 }, { x: X[5], w: 1.6, lo: 0.4, hi: 3.5, as: 'shop', kind: 'watches', m: dark, ring: 0 }, { x: X[6], w: 1.3, lo: 0.05, hi: 3.5, as: 'glazed', kind: 'watches', m: dark, ring: 0 }] });
  // porch over the middle door: two piers, broken gable with two old statues, the Madonna in gold between them
  for (const s of both) { q.box(low, C + s * 1.5 - 0.26, C + s * 1.5 + 0.26, -1, 4.6, 0, 0.32); q.box(foot, C + s * 1.5 - 0.31, C + s * 1.5 + 0.31, -1, 0.75, 0, 0.38); for (const y of [1.2, 2.4, 3.6]) q.box(low, C + s * 1.5 - 0.31, C + s * 1.5 + 0.31, y, y + 0.55, 0, 0.36); }
  q.run([[C - 1.82, 0], [C - 1.82, 0.36], [C + 1.82, 0.36], [C + 1.82, 0]], [[0, 4.6], [0.05, 4.62], [0.05, 5.0], [0.12, 5.06], [0.26, 5.2], [0.3, 5.34], [-0.36, 5.4]], low);
  for (const s of both) { const g = Array.from({ length: 6 }, (_, i): Pt2 => { const a = (i / 5) * 1.0; return [C + s * (1.98 - a * 0.95), 5.34 + Math.sin(a * 1.3) * 0.42]; }); for (let i = 0; i < 5; i++) { const o: Pt2[] = [[g[i][0], g[i][1]], [g[i][0], g[i][1] + 0.16], [g[i + 1][0], g[i + 1][1] + 0.16], [g[i + 1][0], g[i + 1][1]]]; q.prism(low, s > 0 ? o : o.reverse(), 0, 0.62); } statue(q, '#8d8b86', C + s * 1.5, 5.55, 0.34, 1.75, s > 0 ? 1 : 2); }
  q.box('#8d8b86', C - 0.42, C + 0.42, 5.3, 5.62, 0, 0.5); statue(q, GOLD, C, 5.62, 0.36, 1.0, 3); q.detail(0.12, () => { for (const s of both) q.ball('#8d8b86', [C + s * 0.5, 5.75, 0.32], [0.24, 0.17, 0.18], 8); });
  const one = X.filter((_, i) => i !== 3); each(q, 'cav one', one, cavWindows(1.35, m, wall)); each(q, 'cav two', [C], cavWindows(2.3, m, wall));
  pipe(q, (X[3] + X[4]) / 2 + 0.35, 21.6);
});

// ---------------------------------------------------------------- Palais Cavriani, Habsburgergasse 5

export const CAVH = { wall: '#d8d7d3', trim: '#cfb377', stone: '#8b8a86', low: '#cdcfce', sash: 'sash#eceae4', length: 33.91, axes: [1.75, 4.65, 7.55, 10.95, 13.75, 16.95, 20.15, 22.95, 26.35, 29.25, 32.15], order: [9.25, 15.35, 18.55, 24.65] } as const;
const cavrianiHabsburg = from((q) => {
  const { wall, trim: m, stone, low, axes: X, length: L, order: P } = CAVH, C = X[5], dark = 'sash#23262a', plain = '#d4d6d5';
  const show = (x: number, w: number, lo = 0.85): Hole => ({ x, w, lo, hi: 3.95, as: 'shop', kind: 'art', m: 'sash#d9dad8', ring: 0.12, out: 0.06 });
  ground(q, { length: L, top: 5.7, wall: low, trim: plain, foot: [0.45, 0.05, '#77787a'], course: 0, holes: [show(X[0] + 0.3, 2.3), show(X[2] - 0.6, 2.3), show(X[3] + 0.1, 2.0), { ...show(X[4] - 0.3, 1.2, 0.05), as: 'glazed' }, { x: C, w: 2.6, lo: -1, hi: 4.35, arch: true, as: 'way', m: dark, ring: 0.3, out: 0.12, light: 'glass', deep: 6 },
    { x: X[6], w: 1.25, lo: 0.7, hi: 3.6, as: 'sash', m: 'sash#6b5a45', ring: 0.16, out: 0.06 }, { x: X[7], w: 1.25, lo: 0.7, hi: 3.6, as: 'sash', m: 'sash#6b5a45', ring: 0.16, out: 0.06 }, show(X[8], 1.7), show(X[9], 1.7), show(X[10] - 0.1, 1.7)] });
  // the right part of the ground floor keeps its courses
  blocks(q, '#cdb98d', P[2] + 0.4, L - 0.02, 0.6, 5.6, 0.62, 0, 0.05, { len: 1.3, wins: X.slice(6).map((x, i) => ({ x: i === 4 ? x - 0.1 : x, w: i < 2 ? 1.6 : 2.0, lo: 0.55, hi: 4.1 })) });
  // porch: two red columns, blocks of the entablature, balcony that bends forward
  const red = '#6c5350';
  for (const s of both) {
    const x = C + s * 1.95; q.box(stone, x - 0.42, x + 0.42, -1, 0.5, 0, 1.0); q.lathe('#a19c94', [[0.42, 0.5], [0.42, 0.6], [0.36, 0.68], [0.38, 0.76], [0.3, 0.86]], x, 0.52, 16); q.lathe(red, [[0.29, 0.86], [0.3, 1.8], [0.25, 4.05]], x, 0.52, 16);
    q.lathe(stone, [[0.26, 4.05], [0.3, 4.1], [0.28, 4.2], [0.36, 4.5]], x, 0.52, 14); q.detail(0.1, () => { for (let i = 0; i < 6; i++) { const t = new Part(); leaf(t, stone, [0, 4.12], [0, 4.46], 0.2, 0.28, 0.08, 0, true); const a = (i / 6) * Math.PI * 2; q.add(t, x, 0, 0.52, a); } }); q.box(stone, x - 0.4, x + 0.4, 4.5, 4.62, 0.1, 0.94);
    q.run([[x - 0.38, 0], [x - 0.38, 0.92], [x + 0.38, 0.92], [x + 0.38, 0]], [[0, 4.62], [0.03, 4.8], [0.03, 5.1], [0.1, 5.16], [0.2, 5.36], [0.24, 5.5], [-0.9, 5.56]], stone);
    q.detail(0.12, () => q.box(red, x - 0.02, x + 0.02, 0, 0, 0, 0)); for (const [i, c] of [...'HOTEL'].entries()) q.detail(0.08, () => q.text('#e8e2dc', c, x, 3.35 - i * 0.42, 0.22, 0.79 + i * 0.012, 0.01, 6.4));
    q.box(stone, x - 0.3, x + 0.3, 5.56, 6.62, 0.1, 0.8); panel(q, stone, x - 0.22, x + 0.22, 5.68, 6.5, 0.8, 0.05, 0.03); q.box(stone, x - 0.36, x + 0.36, 6.62, 6.74, 0.04, 0.86);
  }
  const N = 10, bend = (d: number): Pt2[] => Array.from({ length: N + 1 }, (_, i): Pt2 => { const t = (2 * i) / N - 1; return [C + t * 1.62, 0.55 + d + 0.42 * (1 - t * t)]; });
  q.run([[C - 1.7, 0], ...bend(0.1), [C + 1.7, 0]], [[0, 5.2], [0.06, 5.24], [0.12, 5.4], [0.16, 5.54], [-0.9, 5.58]], stone);
  { const b = bend(0); for (let i = 0; i < N; i++) q.on(b[i], b[i + 1], (h, l) => { h.box(stone, 0, l, 5.56, 5.68, -0.12, 0.12); h.box(stone, 0, l, 6.5, 6.66, -0.13, 0.13); h.baluster(stone, l / 2, 0, 5.68, 6.5, 0.09); }); }
  q.detail(0.15, () => { mask(q, '#6c665e', C, 4.5, 0.2, 0.62); for (const s of both) leaf(q, m, [C + s * 0.35, 4.6], [C + s * 1.2, 4.95], 0.5, 0.02, 0.1, s * 0.15, true); });
  // giant order in two storeys, each over two rows of windows
  for (const [i, x] of P.entries()) { const w = i === 1 || i === 2 ? 0.95 : 1.05, wide = i === 0 || i === 3; if (wide) for (const s of both) blocks(q, m, x + (s > 0 ? w / 2 : -w / 2 - 0.42), x + (s > 0 ? w / 2 + 0.42 : -w / 2), 6.3, 21.6, 0.5, 0, 0.05, { len: 9 }); q.box(m, x - w / 2 - 0.06, x + w / 2 + 0.06, 5.9, 6.8, 0, 0.24); order(q, m, x, w, 6.8, 14.25, 0.2, { capM: stone }); q.box(m, x - w / 2 - 0.08, x + w / 2 + 0.08, 14.25, 14.9, 0, 0.26); q.box(m, x - w / 2 - 0.04, x + w / 2 + 0.04, 14.9, 15.7, 0, 0.2); order(q, m, x, w * 0.92, 15.7, 21.6, 0.16, { capM: stone }); }
  each(q, 'cav three', X.filter((_, i) => i !== 5), cavWindows(1.35, m, wall));
  // window over the gate: the arms between two women
  const t = new Part(); cavWindows(1.35, m, wall)(t); const u = new Part(); const g = '#7c7a76'; for (const s of both) reclining(u, g, s * 0.72, 10.5, 0.3, 1.25, s); crownedShield(u, g, 0, 10.45, 0.36, 1.25, GOLD);
  q.add(t, C, 0, 0); q.box(g, C - 1.2, C + 1.2, 10.3, 10.52, 0, 0.5); q.add(u, C, 0, 0);
});

// ---------------------------------------------------------------- Bräunerstraße 10, Hohenfeldsches Freihaus

export const HOH = { wall: '#a09a90', trim: '#8f887d', low: '#dcdee0', foot: '#a8a297', sash: 'sash#eceae4', length: 32.79, axes: evenly(32.79, 9, 1.95) } as const;
const hohenfeld = from((q) => {
  const { low: m, foot, axes: X, length: L } = HOH, C = X[4], brown = 'sash#43281f', grey = 'sash#5d6066', pale = 'sash#cfc6c4';
  const show = (i: number, kind: Hole['kind'], c: Mat): Hole => ({ x: X[i], w: 1.55, lo: 0.95, hi: 3.25, as: 'shop', kind, m: c, ring: 0.1, out: 0.06, sill: true });
  const door = (i: number, kind: Hole['kind'], c: Mat): Hole => ({ x: X[i], w: 1.35, lo: 0.05, hi: 3.25, as: 'glazed', kind, m: c, ring: 0.1, out: 0.05 });
  ground(q, { length: L, top: 5.2, wall: m, trim: m, foot: [0.8, 0.06, foot], course: 0, holes: [show(0, 'fashion', brown), door(1, 'fashion', brown), show(2, 'antiques', grey), show(3, 'antiques', grey), { x: C, w: 2.35, lo: -1, hi: 4.35, arch: true, as: 'door', m: brown, ring: 0.3, out: 0.1, light: 'wood' }, show(5, 'antiques', brown), door(6, 'jewelry', brown), show(7, 'jewelry', pale), show(8, 'jewelry', pale)] });
  for (const [i, c] of [[2, grey], [3, grey], [5, brown], [7, pale], [8, pale]] as Array<[number, Mat]>) shutters(q, c, X[i], 0.78, 0.9, 3.3, 0.56);
  // flat piers beside the middle, fields over the windows: urns with garlands beside the gate, plates elsewhere
  for (const x of [(X[2] + X[3]) / 2, C - 1.75, C + 1.75, (X[5] + X[6]) / 2]) q.box(m, x - 0.26, x + 0.26, 0.8, 5.0, 0, 0.07);
  for (const [i, x] of X.entries()) if (i !== 4) {
    panel(q, m, x - 1.15, x + 1.15, 3.72, 4.75, 0, 0.07, 0.04);
    if (i === 3 || i === 5) { q.box(m, x - 0.16, x + 0.16, 3.78, 3.9, 0, 0.14); q.lathe(m, [[0.05, 3.9], [0.1, 4.0], [0.3, 4.2], [0.36, 4.42], [0.32, 4.46], [0.12, 4.6], [0, 4.66]], x, 0.06, 14); q.detail(0.1, () => { festoon(q, m, x - 0.32, x + 0.32, 4.4, 0.36, 0.16, 0.05); for (const s of both) { leaf(q, m, [x + s * 0.4, 4.5], [x + s * 0.95, 3.95], 0.14, 0.02, 0.06, s * 0.1, true); q.box(m, x + s * 0.42 - 0.05, x + s * 0.42 + 0.05, 4.3, 4.7, 0, 0.08); } }); }
    else q.detail(0.08, () => { for (const s of both) for (const y of [3.95, 4.52]) q.ball(m, [x + s * 0.92, y, 0.02], [0.07, 0.07, 0.04], 6); });
  }
  q.detail(0.1, () => { festoon(q, m, C - 1.2, C, 4.92, 0.05, 0.22, 0.09); festoon(q, m, C, C + 1.2, 4.92, 0.05, 0.22, 0.09); for (const s of both) { rosette(q, m, C + s * 1.22, 4.92, 0.05, 0.13); leaf(q, m, [C + s * 1.24, 4.85], [C + s * 1.24, 4.2], 0.22, 0.04, 0.08, 0, true); } }); scroll(q, m, C, 4.45, 5.1, 0.04, 0.24, 0.28);
  for (const s of both) guard(q, C + s * 1.35, 0.2, '#b0aaa0'); number(q, C + 1.9, 4.2, '10', '#2b2d30', 0.07);
});
const hohWindows = (q: Part): void => {
  const m = HOH.trim, h = 0.7;
  // first floor: tall window, rings between two fluted brackets
  for (const s of both) { q.box(m, s * (h + 0.14) - 0.14, s * (h + 0.14) + 0.14, 5.35, 8.4, 0, 0.07); scroll(q, m, s * (h + 0.16), 8.0, 8.72, 0, 0.26, 0.26); } q.box(m, -h, h, 7.92, 8.75, 0, 0.04); rings(q, m, h * 0.85, 8.35, 0.15, 0.04); shelf(q, m, h + 0.42, 9.0, 0.34, 0.26);
  // second floor: two fields of tendrils, brackets
  for (const s of both) { q.box(m, s * (h + 0.1) - 0.12, s * (h + 0.1) + 0.12, 9.85, 12.1, 0, 0.06); scroll(q, m, s * (h + 0.14), 12.05, 12.6, 0, 0.24, 0.24); } q.box(m, -h, h, 12.1, 12.65, 0, 0.04); q.box(m, -0.1, 0.1, 12.12, 12.6, 0, 0.12); q.detail(0.1, () => { for (const s of both) scrollwork(q, m, s > 0 ? 0.14 : -h + 0.04, s > 0 ? h - 0.04 : -0.14, 12.18, 12.56, 0.04, 0.36); }); shelf(q, m, h + 0.46, 12.95, 0.36, 0.3);
  ledge(q, m, h + 0.34, 9.8, 0.22); for (const s of both) q.box(m, s * (h + 0.04) - 0.13, s * (h + 0.04) + 0.13, 9.3, 9.64, 0, 0.12);
  // third floor
  for (const s of both) { q.box(m, s * (h + 0.06) - 0.1, s * (h + 0.06) + 0.1, 13.95, 15.65, 0, 0.06); scroll(q, m, s * (h + 0.1), 15.65, 16.05, 0, 0.18, 0.2); } q.box(m, -h, h, 15.6, 16.05, 0, 0.03); shelf(q, m, h + 0.36, 16.3, 0.28, 0.24); ledge(q, m, h + 0.28, 13.92, 0.2); for (const s of both) q.box(m, s * (h - 0.05) - 0.1, s * (h - 0.05) + 0.1, 13.5, 13.76, 0, 0.1);
};
const hohUp = from((q) => { const X = HOH.axes; each(q, 'hoh', X.filter((_, i) => i < 3 || i > 5), hohWindows); const t = new Part(); each(t, 'hoh', X.slice(3, 6), hohWindows); q.add(t, 0, 0, 0.14); q.detail(0.3, () => { for (let i = 0; i + 1 < X.length; i++) panel(q, HOH.trim, X[i] + 0.95, X[i + 1] - 0.95, 17.0, 18.3, 0, 0.06, 0.04); }); });

// ---------------------------------------------------------------- Habsburgergasse 4, Zum burgundischen Kreuz

export const BUR = { wall: '#cbb9aa', low: '#cdbdae', trim: '#b39d85', stone: '#a08d7c', foot: '#aaa195', sash: 'sash#86b3b0', length: 8.64, axes: [1.8, 4.5, 7.05] } as const;
const burgund = from((q) => {
  const { wall, low, trim: m, stone, foot, axes: X, length: L } = BUR, P = [0.36, 3.12, 5.85, 8.28];
  ground(q, { length: L, top: 3.5, wall: low, trim: '#a99c8b', foot: [0.6, 0.06, foot], course: 0, holes: [{ x: 1.74, w: 1.4, lo: 0.05, hi: 2.75, as: 'glazed', kind: 'restaurant', m: 'iron#1f2123', ring: 0.18, out: 0.08 }, { x: 4.57, w: 1.5, lo: 0.05, hi: 2.8, as: 'glazed', kind: 'jewelry', m: 'sash#1f2022', ring: 0.18, out: 0.08 }, { x: 7.18, w: 1.3, lo: -1, hi: 2.75, as: 'way', ring: 0.18, out: 0.08, rise: 0.05, deep: 3 }] });
  for (const x of [4.57, 7.18]) for (const s of both) q.box('#a99c8b', x + s * 0.98 - 0.12, x + s * 0.98 + 0.12, 2.62, 2.92, 0, 0.09);
  // low storey between courses, two niches with shells
  q.run([[0, 0], [L, 0]], [[0, 3.46], [0.1, 3.5], [0.14, 3.68], [0.2, 3.76], [0, 3.86]], stone);
  const N = [(X[0] + X[1]) / 2, (X[1] + X[2]) / 2 + 0.02], wins: Win[] = X.map((x) => ({ x, w: 1.22, lo: 4.8, hi: 7.3 }));
  q.wall(low, 0, L, 3.5, 8.95, wins, 0, 0.3); for (const w of wins) { q.casement(w, -0.2, BUR.sash, 2, 0); panel(q, low, w.x - 0.82, w.x + 0.82, 4.8, 7.5, 0, 0.2, 0.06); { const t = new Part(); ledge(t, m, 0.88, 4.8, 0.18); q.add(t, w.x, 0, 0); } }
  blocks(q, low, 0.01, L - 0.01, 3.9, 8.0, 0.68, 0, 0.03, { len: 99, wins: [...wins.map((w) => ({ ...w, w: 1.66, lo: 4.6, hi: 7.5 })), ...N.map((x) => ({ x, w: 0.92, lo: 4.6, hi: 7.4 }))] });
  for (const x of N) { q.box('#b8a18a', x - 0.34, x + 0.34, 4.9, 6.75, 0, 0.012); q.arc('#8f7a66', x, 6.75, 0, 0.36, 0, 0.012, 0, Math.PI, 12); q.arc(m, x, 6.75, 0.36, 0.46, 0, 0.1, 0, Math.PI, 14); for (const s of both) q.box(m, x + s * 0.44 - 0.08, x + s * 0.44 + 0.08, 6.62, 6.75, 0, 0.1); shell(q, m, x, 6.74, 0.02, 0.32); }
  // ledge in waves, over it four atlantes on pedestals
  const up = (x: number): number => { const g = (c: number, w: number, h: number) => { const u = Math.abs(x - c) / w; return u > 1 ? 0 : h * (0.5 + 0.5 * Math.cos(Math.PI * u)); }; return g(X[1], 0.95, 0.62) + g(X[0], 0.85, 0.3) + g(X[2], 0.85, 0.3); };
  { const t = new Part(); wave(t, m, L / 2, 7.95, 0.42, (u) => up(L / 2 + (u * L) / 2), 0.3, 48); q.add(t, L / 2, 0, 0); }
  for (const x of P) { scroll(q, m, x, 7.55, 7.98, 0, 0.36, 0.42); q.detail(0.1, () => leaf(q, m, [x, 7.65], [x, 7.25], 0.32, 0, 0.1, 0, true)); }
  { const t = new Part(); crownedShield(t, GOLD, 0, 0, 0, 0.75); q.detail(0.1, () => q.add(t, X[1], 7.55, 0.05)); }
  for (const [i, x] of P.entries()) { q.box(m, x - 0.34, x + 0.34, 8.2, 9.0, 0, 0.42); panel(q, m, x - 0.24, x + 0.24, 8.35, 8.9, 0.42, 0.05, 0.02); q.box(wall, x - 0.36, x + 0.36, 9.0, 11.75, 0, 0.08); giant(q, stone, x, 9.0, 0.24, 2.5, i % 2 ? 1 : -1); q.box(m, x - 0.36, x + 0.36, 11.45, 11.62, 0, 0.5); q.box(m, x - 0.42, x + 0.42, 11.62, 11.86, 0, 0.56); }
  // ledge over the first floor, bent up over each window
  const up2 = (x: number): number => X.reduce((a, c) => { const u = Math.abs(x - c) / 0.8; return a + (u > 1 ? 0 : 0.34 * (0.5 + 0.5 * Math.cos(Math.PI * u))); }, 0);
  { const t = new Part(); wave(t, m, L / 2, 11.86, 0.46, (u) => up2(L / 2 + (u * L) / 2), 0.3, 48); q.add(t, L / 2, 0, 0); }
  for (const x of X) { const t = new Part(); panel(t, m, -0.74, 0.74, 8.98, 11.6, 0, 0.13, 0.06); ledge(t, m, 0.86, 9.0, 0.2); panel(t, m, -0.7, 0.7, 12.82, 15.1, 0, 0.12, 0.05); ledge(t, m, 0.84, 12.85, 0.18); wave(t, m, 0.92, 15.45, 0.3, bowOf(0.24, 0.9, true), 0.24); panel(t, m, -0.68, 0.68, 16.6, 18.5, 0, 0.11, 0.05); ledge(t, m, 0.82, 16.62, 0.16); q.add(t, x, 0, 0); }
  for (const x of P) order(q, wall, x, 0.62, 12.35, 19.2, 0.14, { cap: 0.75, capM: '#a3978b', sunk: true });
  q.run([[0, 0], [L, 0]], [[0, 19.15], [0.16, 19.2], [0.16, 19.5], [0.24, 19.56], [0.42, 19.8], [0.46, 20.0], [0, 20.14]], '#d8cdbf');
  // house sign on an iron roof over the restaurant, lamp boxes, grille in the passage
  q.run([[0.55, 0], [0.55, 0.9], [2.95, 0.9], [2.95, 0]], [[0, 2.98], [0.12, 2.94], [0.04, 3.12], [-0.5, 3.3]], 'metal#2c2e30'); q.box('metal#26282a', 1.62, 1.86, 2.55, 3.6, 0.8, 0.95);
  q.box('metal#8c7a4a', 5.6, 6.1, 1.1, 2.3, 0, 0.16); q.box('glow#fbf0d2', 5.66, 6.04, 1.18, 2.14, 0.16, 0.17); q.box('#1d1f21', 2.62, 3.34, 0.7, 2.1, 0, 0.08); q.box('glow#e8dcc4', 2.72, 3.24, 0.84, 1.96, 0.08, 0.085);
  number(q, 7.35, 3.12, '4', '#2b2d30'); letters(q, '#e9e7e0', 'NOMINATION', 4.57, 2.2, 0.14, -0.12, 1.1, 0.01);
});

// ---------------------------------------------------------------- Habsburgergasse 3

export const BUN = { wall: '#d8d0c4', trim: '#d5cdc1', marble: '#c9c5bc', black: '#23262a', sash: 'sash#e9e8e3', length: 22.27, axes: [1.45, 3.95, 6.35, 8.9, 11.2, 13.45, 15.95, 18.4, 20.85] } as const;
const bundy = from((q) => {
  const { marble, black, length: L } = BUN, B: Pt2[] = [[0.35, 3.3], [3.85, 7.2], [8.05, 10.05], [10.65, 12.75], [13.3, 15.05], [15.95, 18.9], [19.9, 21.95]], posts = [0.12, 3.58, 7.62, 10.35, 13.02, 15.5, 19.4, 22.12];
  q.wall(marble, 0, L, 4.95, 11.05, B.map(([a, b]) => ({ x: (a + b) / 2, w: b - a, lo: 5.75, hi: 9.3 })), 0, 0.2); q.wall(black, 0, L, -1, 4.95, B.map(([a, b]) => ({ x: (a + b) / 2, w: b - a, lo: -0.9, hi: 4.25 })), 0, 0.3);
  // wide windows in iron frames
  for (const [a, b] of B) { q.pane({ x: (a + b) / 2, w: b - a, lo: 5.75, hi: 9.3 }, -0.12, 'metal#2a2d30', b - a > 2.4 ? 4 : 2, 0, 0.06, '#39464c'); for (const y of [6.5, 8.55]) q.box('metal#2a2d30', a, b, y - 0.03, y + 0.03, -0.12, -0.05); panel(q, 'metal#2a2d30', a - 0.05, b + 0.05, 5.7, 9.35, 0, 0.1, 0.05); }
  // brass plates on the piers
  for (const x of posts) { const w = 0.24; q.box(GOLD, Math.max(0, x - w), Math.min(L, x + w), 8.85, 9.75, 0, 0.06); q.box(GOLD, Math.max(0, x - w), Math.min(L, x + w), 5.0, 5.75, 0, 0.1); q.detail(0.12, () => { const c = Math.min(L - w, Math.max(w, x)); panel(q, GOLD, c - w + 0.05, c + w - 0.05, 5.08, 5.67, 0.1, 0.05, 0.05); q.ball(GOLD, [c, 5.37, 0.1], [0.12, 0.17, 0.07], 8); rosette(q, GOLD, c, 9.3, 0.06, 0.15); }); }
  letters(q, 'metal#3a3c3e', 'COIFFEUR BUNDY · BUNDY', 12.2, 10.15, 0.62, 0, 10, 0.04, false);
  // shops: PRIORITY, GIGI, way in, BUNDY, OSWALD
  const shops: Array<[number, Hole['kind'], Mat, string, Mat]> = [[0, 'fashion', 'sash#1c1d1f', 'PRIORITY CONCEPT STORE', '#e8e6e0'], [1, 'fashion', 'sash#1c1d1f', 'GIGI', GOLD], [2, 'fashion', 'sash#1c1d1f', 'GIGI', GOLD], [4, 'florist', 'sash#2b2d2e', 'COIFFEUR BUNDY BUNDY', '#c9c4b8'], [5, 'art', 'sash#6a1f22', '', '#d8b45a'], [6, 'antiques', 'sash#6a1f22', 'OSWALD', '#d8b45a']];
  for (const [i, kind, m, s, ink] of shops) {
    const [a, b] = B[i], c = (a + b) / 2, entry = i === 1 || i === 5;
    // Burgundy casing on either side of the window, open across the display.
    if (i > 4) {
      q.box(m, a - 0.3, a, -1, 4.9, 0, 0.05);
      q.box(m, b, b + 0.2, -1, 4.9, 0, 0.05);
    }
    q.shop(kind ?? 'fashion', a, entry ? b - 1.15 : b, 0.35, 3.55, -0.12, { frame: m, unit: [a, b] });
    if (entry) {
      q.box(m, b - 1.15, b - 1.1, 0.35, 3.55, -0.21, -0.07);
      q.shop(kind ?? 'fashion', b - 1.1, b, 0.05, 3.55, -0.2, { frame: m, unit: [a, b], door: true });
      q.box(marble, b - 1.1, b, -1, 0.05, -0.25, 0.04);
    }
    q.box(m, a, entry ? b - 1.1 : b, -1, 0.35, -0.3, -0.08);
    q.box(m, a - 0.2, b + 0.2, 3.55, 4.9, -0.3, 0.1);
    if (s) letters(q, ink, s, c, 4.22, i === 1 ? 0.5 : 0.34, 0.1, b - a, 0.03, i > 4);
  }
  { const [a, b] = B[3]; const t = new Part(); q.box('#1a1b1c', a, b, 3.4, 4.9, -0.3, 0.02); q.shop('hotel', a + 0.1, b - 0.1, 0.05, 3.4, -0.6, { frame: 'sash#26282a', door: true, unit: [a, b] }); q.flat('#1f2022', a, b, -1, 0.05, -0.55); q.add(t, 0, 0, 0); for (const s of both) q.box('#e4e2dc', (a + b) / 2 + s * 1.2 - 0.12, (a + b) / 2 + s * 1.2 + 0.12, 0.7, 3.9, 0, 0.14); }
  q.run([[0, 0], [L, 0]], [[0, 10.95], [0.1, 10.98], [0.12, 11.14], [0.3, 11.24], [0.32, 11.4], [0, 11.46]], BUN.trim);
});
const bunUp = from((q) => {
  const m = BUN.trim, X = BUN.axes;
  blocks(q, m, 0.02, BUN.length - 0.02, 11.5, 15.3, 0.76, 0, 0.03, { len: 99, wins: X.map((x) => ({ x, w: x < 2 ? 2.15 : 1.75, lo: 11.6, hi: 14.2 })) });
  for (const [i, x] of X.entries()) { const t = new Part(); panel(t, m, i ? -0.82 : -1.02, i ? 0.82 : 1.02, 11.55, 14.2, 0, 0.16, 0.05); if ([1, 3, 4, 5, 7].includes(i)) { gabled(t, m, 0.95, 18.55, 0.46, 0.26); rocaille(t, m, 0.5, 18.75, 0.26, 0.08); } else shelf(t, m, 0.95, 18.85, 0.26, 0.24); panel(t, m, -0.78, 0.78, 15.95, 18.1, 0, 0.14, 0.05); ledge(t, m, 0.9, 15.95, 0.18); panel(t, m, -0.74, 0.74, 19.6, 21.6, 0, 0.12, 0.05); ledge(t, m, 0.86, 19.6, 0.18); shelf(t, m, 0.86, 22.05, 0.2, 0.18); panel(t, m, -0.72, 0.72, 23.0, 24.75, 0, 0.12, 0.05); ledge(t, m, 0.84, 23.0, 0.16); q.add(t, x, 0, 0); }
  for (let i = 0; i <= X.length; i++) { const x = i === 0 ? 0.3 : i === X.length ? BUN.length - 0.3 : (X[i - 1] + X[i]) / 2; q.box(m, x - 0.24, x + 0.24, 15.9, 25.1, 0, 0.04); }
});

export const braeuner = { braeunerNestroy: nestroy, braeunerNestroyUp: nesUp, braeunerCavriani: cavriani, braeunerCavHabsburg: cavrianiHabsburg, braeunerHohenfeld: hohenfeld, braeunerHohUp: hohUp, braeunerBurgund: burgund, braeunerBundy: bundy, braeunerBundyUp: bunUp };


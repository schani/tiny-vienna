import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { jamb, sillOn } from './biberTrim';
import { storeyWall, type Win } from './biberWall';
import { letters } from './herrengassePieces';
import { house, pipe } from './viertelKit';

/** Dominikanerbastei 3 / Predigergasse 5 (about 1860): brown roughcast with broad white windows, blunt corner of three faces with two framed axes, white ground floor there, ochre one on the Bastei. Walls drawn by the piece itself. After photographs of Commons, see photos.md. */

const W: Mat = '#a2977d', T: Mat = '#8f877a', S: Mat = '#a9a294', LT: Mat = '#c4bfb2', G: Mat = '#d0cfc9', G2: Mat = '#c6c5bf', OC: Mat = '#b0a184', D: Mat = 'sash#e4e4df', LEAD: Mat = 'metal#5f6463', P: Mat = '#8d897f', DARK: Mat = 'sash#3a3835';
const F: Array<[number, number]> = [[5.09, 7.27], [9.05, 11.3], [13.25, 15.36], [17.27, 19.25], [21.2, 22.93]], Y = [4.2, 8.5, 12.7, 16.7, 20.6], HOOD = [0, 12.03, 16.07, 19.9];
interface Face { L: number; axes: number[]; up: number; e: [number, number]; frame?: boolean; plain?: boolean }
/** strip along a face; at blunt corners it is longer by its own depth */
const run = (q: Part, f: Face, r: Array<[number, number, number, Mat]>): void => { for (const [y0, y1, d, m] of r) q.box(m, -f.e[0] * d, f.L + f.e[1] * d, y0, y1, 0, d, true); };
/** walls, windows and ledges over the ground floor */
const upper = (q: Part, f: Face, seed: number): void => {
  const { L, axes, frame } = f, end = f.up, wins = (k: number): Win[] => axes.map((x) => ({ x, w: 1.24, lo: F[k][0], hi: F[k][1] }));
  for (let k = frame ? 1 : 0; k < 5; k++) { const v = wins(k); storeyWall(q, W, D, 0, L, Y[k], Y[k + 1] ?? end, v, { seed: seed + k * 2 }); q.detail(0.05, () => { for (const w of v) q.box(D, w.x - 0.56, w.x + 0.56, w.lo + 0.62, w.lo + 0.65, -0.16, -0.13); }); }
  run(q, f, [[4.2, 4.34, 0.16, f.plain ? S : G], [4.86, 4.98, 0.12, f.plain ? S : G], [8.02, 8.14, 0.14, T], [8.14, 8.26, 0.26, T], [8.26, 8.29, 0.28, LEAD], [8.8, 8.93, 0.14, T], [8.93, 8.96, 0.16, LEAD], [12.98, 13.14, 0.14, LT], [20.62, 20.78, 0.05, LT], [20.9, 21.03, 0.2, T], [21.03, 21.06, 0.22, LEAD]]);
  for (const x of axes) { for (let k = frame ? 1 : 0; k < 5; k++) { const [lo, hi] = F[k], h = 0.62; jamb(q, k ? T : S, x, h, lo, hi, 0.13, 0.07); if (k === 3 && !frame) sillOn(q, LT, x, 0.92, lo, 0.16); if (!k || k > 3) continue; const y = HOOD[k]; q.box(T, x - h - 0.1, x + h + 0.1, hi + 0.13, y - 0.2, 0, 0.06); if (frame) continue; q.box(T, x - 0.95, x + 0.95, y - 0.2, y - 0.08, 0, 0.14, true); q.box(T, x - 1.03, x + 1.03, y - 0.08, y, 0, 0.26, true); q.box(LEAD, x - 1.05, x + 1.05, y, y + 0.03, 0, 0.28); }
    if (!frame) for (const s of [-1, 1]) q.detail(0.08, () => { const v = x + s * 0.68; q.box(LT, v - 0.1, v + 0.1, 12.74, 12.98, 0, 0.1); q.quad(LT, [v - 0.1, 12.74, 0.1], [v, 12.62, 0.02], [v, 12.62, 0.02], [v + 0.1, 12.74, 0.1]); }); }
  if (frame) { const c = L / 2; for (const s of [-1, 1]) { const x = c + s * (c - 0.27); for (const [a, b] of [[8.96, 12.03], [13.14, 16.07], [17.2, 19.9]]) { q.box(W, x - 0.25, x + 0.25, a, b - 0.6, 0, 0.09); q.box(LT, x - 0.26, x + 0.26, b - 0.6, b - 0.34, 0, 0.12); q.box(LT, x - 0.29, x + 0.29, b - 0.4, b - 0.34, 0, 0.16); } q.box(W, x - 0.25, x + 0.25, 21.06, end - 1.7, 0, 0.07); } for (const y of HOOD.slice(1)) run(q, f, [[y - 0.34, y - 0.2, 0.12, T], [y - 0.2, y - 0.08, 0.22, T], [y - 0.08, y, 0.34, T], [y, y + 0.03, 0.36, LEAD]]); run(q, f, [[17.05, 17.2, 0.16, LT]]); q.detail(0.08, () => { for (const s of [-1, 1]) q.ball(LT, [c + s * (c - 0.27), 20.4, 0.16], [0.16, 0.13, 0.1], 6); }); }
};
/** eaves of the corner, a little higher than those beside it, and of the long sides */
const eaves = (q: Part, f: Face, high: boolean): void => {
  const t = f.up; if (high) { run(q, f, [[t - 1.78, t - 1.62, 0.12, LT], [t - 0.86, t - 0.72, 0.16, T], [t - 0.48, t - 0.28, 0.42, T], [t - 0.28, t - 0.06, 0.56, S], [t - 0.06, t, 0.62, LEAD]]); q.box(T, 0, f.L, t - 0.72, t - 0.48, 0, 0.2); q.detail(0.08, () => q.dentils(T, 0.05, f.L - 0.05, t - 0.72, t - 0.5, 0.2, 0.34, 0.24)); return; }
  run(q, f, [[t - 1.44, t - 1.32, 0.1, LT], [t - 0.98, t - 0.86, 0.14, T], [t - 0.34, t - 0.06, 0.6, S], [t - 0.06, t, 0.66, LEAD]]); q.box(T, 0, f.L, t - 0.86, t - 0.34, 0, 0.12); q.detail(0.1, () => { const n = Math.round(f.L / 0.42); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * f.L) / n; q.box(T, x - 0.1, x + 0.1, t - 0.76, t - 0.34, 0.12, 0.46); } });
};
/** ground floor: blocks between openings with bevelled heads */
const ground = (q: Part, m: Mat, m2: Mat, a: number, b: number, wins: Win[], base: Mat): void => {
  q.wall(m, a, b, -0.9, 4.2, wins, 0, 0.34); let x = a; for (const w of [...wins, { x: b + 5, w: 10, lo: 0, hi: 0 }]) { const e = Math.min(b, w.x - w.w / 2 - 0.02); if (e - x > 0.12) { q.box(base, x, e, -0.9, 0.5, 0, 0.1, true); for (const [y0, y1] of [[0.56, 1.22], [1.28, 1.94], [2.0, 2.66], [2.72, 3.5]]) q.box(m2, x + 0.03, e - 0.03, y0, y1, 0, 0.05); } x = w.x + w.w / 2 + 0.02; }
  for (const w of wins) { for (const s of [-1, 1]) { const v = w.x + (s * w.w) / 2, i = v - s * 0.2, o: Array<[number, number]> = [[v, w.hi - 0.26], [v, w.hi], [i, w.hi]]; q.prism(m, s < 0 ? [...o].reverse() : o, -0.34, 0.02); } q.box(m2, w.x - w.w / 2 - 0.1, w.x + w.w / 2 + 0.1, w.hi + 0.14, 4.0, 0, 0.05); }
};
const pane = (q: Part, w: Win, frame: Mat, low: Mat): void => { const a = w.x - w.w / 2, b = w.x + w.w / 2, z = -0.3; q.box('glass#434f52', a, b, w.lo, w.hi, z - 0.02, z); for (const y of [w.lo, w.hi - 0.85, w.hi - 0.08]) q.box(frame, a, b, y, y + 0.08, z, z + 0.07); for (const x of [a, b - 0.07]) q.box(frame, x, x + 0.07, w.lo, w.hi, z, z + 0.07); q.box(frame, w.x - 0.03, w.x + 0.03, w.hi - 0.85, w.hi, z, z + 0.06); if (w.lo > 0.2) q.box(low, a - 0.05, b + 0.05, w.lo - 0.1, w.lo, -0.3, 0.1); };
/** french window of the first floor in the framed axis: piers with scrolls carry a flat arch, iron rail before it */
const french = (q: Part, f: Face): void => {
  const c = f.L / 2, w: Win = { x: c, w: 1.3, lo: 4.3, hi: 7.42 }, z = 0.24, h = 0.9; storeyWall(q, W, D, 0, f.L, 4.2, 8.5, [w], { seed: 1 }); jamb(q, G, c, 0.65, 4.34, 7.42, 0.16, 0.05); for (const s of [-1, 1]) { const x = c + s * (c - 0.28); q.box(W, x - 0.27, x + 0.27, 4.98, 8.02, 0, 0.12, true); bracket(q, W, x - s * 0.02, 6.95, 7.5, 0.12, 0.28, 0.3); } const n = 10, y = (x: number): number => 7.32 + 0.34 * (1 - ((x - c) / h) ** 2); for (let k = 0; k < n; k++) { const a = c - h + (k * 2 * h) / n, b = a + (2 * h) / n; q.quad(W, [a, y(a), z], [b, y(b), z], [b, 8.02, z], [a, 8.02, z]); q.quad(T, [a, y(a), 0], [b, y(b), 0], [b, y(b), z], [a, y(a), z], 0.75); q.quad(LT, [a, y(a), z + 0.02], [b, y(b), z + 0.02], [b, y(b) + 0.09, z + 0.02], [a, y(a) + 0.09, z + 0.02]); } for (const s of [-1, 1]) q.box(W, Math.min(c + s * h, c + s * c), Math.max(c + s * h, c + s * c), 7.5, 8.02, 0, z);
  const R: Mat = 'metal#c3c3be', zr = 0.2; for (const yy of [4.42, 5.4]) q.box(R, c - 0.72, c + 0.72, yy, yy + 0.04, zr - 0.02, zr + 0.02); for (const s of [-1, 1]) q.box(R, c + s * 0.72 - 0.015, c + s * 0.72 + 0.015, 5.4, 5.44, 0, zr); q.detail(0.05, () => { for (let k = 0; k <= 10; k++) q.box(R, c - 0.7 + k * 0.14 - 0.01, c - 0.7 + k * 0.14 + 0.01, 4.46, 5.2, zr - 0.01, zr + 0.01); for (const s of [-1, 1]) for (const r of [0.14, 0.28]) q.arc(R, c + s * 0.35, 5.08, r, r + 0.025, zr - 0.01, zr + 0.01, 0, Math.PI, 7); });
};
const plate = (q: Part, x: number, s: string): void => { q.box('#22283c', x - 0.15, x + 0.15, 3.72, 3.98, 0.05, 0.09); letters(q, '#e8e8e4', s, x, 3.87, 0.13, 0.092, 0.12, 0.004, true); };

const LP = 24.63, LQ = 2.95, LF = 7.82, LR = 2.82, LD = 22.7, HI = 25.3, LO = 24.7, C = 0.3;
const PX = Array.from({ length: 9 }, (_, k) => 1.37 + 2.737 * k), DX = Array.from({ length: 7 }, (_, k) => LD - 17.22 + 2.65 * k);
export const Dom3 = house({
  key: 'domi3', house: 'context-2938', photos: ['commons:Predigergasse5.JPG', 'commons:Wien 01 Predigergasse a.jpg', 'commons:Dominikanerbastei 08.JPG', 'commons:Dominikanerbastei 02a.JPG'], top: LO, foot: -0.9, wall: W, trim: T, base: P, sashes: D,
  sides: [
    { edges: [6], L: LP, x: [], draw: (q) => {
      const f: Face = { L: LP, axes: PX, up: LO, e: [0, C], plain: true }; upper(q, f, 1); eaves(q, f, false); const low = PX.map((x, i): Win => (i === 2 ? { x, w: 1.6, lo: -0.6, hi: 3.3 } : { x, w: 1.15, lo: 1.35, hi: 3.2 })); ground(q, S, '#b0a99b', 0, LP, low, P); for (const [i, w] of low.entries()) if (i !== 2) pane(q, w, D, S); else { const c = w.x; q.box('#8f8b83', c - 0.8, c + 0.8, -0.9, 0.04, -0.34, 0.06); q.box('sash#4b3c30', c - 0.8, c + 0.8, 0.04, 2.5, -0.32, -0.28); q.box('glass#333b3e', c - 0.8, c + 0.8, 2.5, 3.3, -0.32, -0.29); q.box('sash#5a493b', c - 0.8, c + 0.8, 2.44, 2.56, -0.3, -0.18); for (const s of [-1, 1]) for (const [y0, y1] of [[0.25, 0.95], [1.1, 2.3]]) q.box('sash#5a493b', c + s * 0.4 - 0.29, c + s * 0.4 + 0.29, y0, y1, -0.28, -0.25); plate(q, c + 1.15, '5'); } pipe(q, 0.14, 23.8, '#8d887c');
    } },
    { edges: [7, 8, 9, 10, 11], L: LQ, x: [], draw: (q) => {
      const f: Face = { L: LQ, axes: [LQ / 2], up: HI, e: [C, C], frame: true }, w: Win = { x: LQ / 2, w: 1.45, lo: 0.5, hi: 3.5 }; upper(q, f, 3); french(q, f); eaves(q, f, true); ground(q, G, G2, 0, LQ, [w], P); pane(q, w, 'sash#d8d8d4', G); q.box('metal#b9bab6', w.x + 0.1, w.x + 0.6, 2.68, 3.05, -0.26, -0.1);
    } },
    { edges: [12, 13, 14, 15, 16, 17, 18], L: LF, x: [], draw: (q) => {
      const f: Face = { L: LF, axes: [2.39, 5.43], up: HI, e: [C, C] }, low = f.axes.map((x): Win => ({ x, w: 1.6, lo: 0.55, hi: 3.45 })); upper(q, f, 2); eaves(q, f, true); ground(q, G, G2, 0, LF, low, P); for (const w of low) { pane(q, w, 'sash#e2e2de', G); q.box('#7f5d4c', w.x - 0.72, w.x + 0.72, 0.65, 1.7, -0.295, -0.285); }
    } },
    { edges: [19, 20, 21, 22, 23], L: LR, x: [], draw: (q) => {
      const c = LR / 2, f: Face = { L: LR, axes: [c], up: HI, e: [C, C], frame: true }, w: Win = { x: c, w: 1.45, lo: -0.6, hi: 3.5 }; upper(q, f, 5); french(q, f); eaves(q, f, true); ground(q, G, G2, 0, LR, [w], P); q.box('#8f8b83', c - 0.72, c + 0.72, -0.9, 0.04, -0.34, 0.06); q.box('#c9c9c4', c - 0.72, c + 0.72, 2.55, 3.5, -0.32, -0.24); letters(q, '#3b4048', 'ORTHOPÄDIE-ZENTRUM', c, 3.05, 0.13, -0.236, 1.24, 0.004, false); q.box('glass#5b6667', c - 0.72, c + 0.72, 0.04, 2.55, -0.32, -0.3); for (const x of [-0.72, -0.04, 0.65]) q.box('sash#e2e2de', c + x, c + x + 0.07, 0.04, 2.55, -0.3, -0.22); for (const y of [0.04, 2.47]) q.box('sash#e2e2de', c - 0.72, c + 0.72, y, y + 0.1, -0.3, -0.22); plate(q, 0.33, '5'); plate(q, LR - 0.33, '3');
    } },
    { edges: [24, 25, 26, 27, 28], L: LD, x: [], draw: (q) => {
      const cut = 3.95, corner: Face = { L: cut, axes: [2.05], up: HI, e: [C, 0] }, main: Face = { L: LD, axes: DX, up: LO, e: [0, 0], plain: true }; upper(q, corner, 4); eaves(q, corner, true); q.on([cut, 0], [LD, 0], (p, l) => { const f: Face = { ...main, L: l, axes: DX.map((x) => x - cut) }; upper(p, f, 1); eaves(p, f, false); const low = f.axes.map((x): Win => ({ x, w: 1.55, lo: 0.75, hi: 3.45 })); ground(p, OC, '#b8a98c', 0, l, low, P); for (const w of low) pane(p, w, DARK, OC); pipe(p, l - 0.14, 23.8, '#8d887c'); });
      const w: Win = { x: 2.05, w: 1.5, lo: 0.55, hi: 3.45 }; ground(q, G, G2, 0, cut, [w], P); pane(q, w, 'sash#e2e2de', G);
      // end of the corner block: strip with a carved bracket, eaves turned round
      q.box(W, cut - 0.55, cut, 21.06, 23.55, 0, 0.09); bracket(q, LT, cut - 0.27, 22.7, 23.5, 0.05, 0.42, 0.42); q.detail(0.08, () => { q.ball(LT, [cut - 0.27, 23.3, 0.42], [0.24, 0.2, 0.14], 7); q.ball(LT, [cut - 0.27, 22.95, 0.25], [0.18, 0.18, 0.12], 6); }); q.box(LEAD, 0, cut, HI - 0.05, HI + 0.28, -0.7, 0.05); q.box(S, cut - 0.7, cut + 0.1, HI, HI + 0.32, -0.6, 0.5, true); q.box(LEAD, cut - 0.76, cut + 0.16, HI + 0.32, HI + 0.38, -0.66, 0.56);
    } },
  ],
  rows: [], members: [],
});

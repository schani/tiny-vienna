import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { Pt } from './laneKit';
import { from, NONE, place } from './lineKit';

/** Salvatorgasse 12: a plain pale front of the years after 1820, windows of dark green wood flush with the wall in thin grey frames, a portal of two pilasters under a heavy ledge opposite the lane Stoß im Himmel. */
export const pieces: Pieces = {};
const [Z, A, B]: Pt[] = [[82.96, -750.34], [56.79, -727.31], [86.2, -693.66]], L1 = Math.hypot(B[0] - A[0], B[1] - A[1]), TOP = 16.2;
/** a point of the plan as the long front sees it */
const seen = (q: Pt): Pt => { const [ux, uz] = [(B[0] - A[0]) / L1, (B[1] - A[1]) / L1], [x, z] = [q[0] - A[0], q[1] - A[1]]; return [x * ux + z * uz, -x * uz + z * ux]; };
const W = '#cbd0cf', T = '#a9a8a2', TD = '#979690', FOOT = '#8f8e89', GREEN: Mat = 'sash#23463a', DEEP: Mat = 'sash#1a372d', GLASS = '#4a555b', LEAD: Mat = 'metal#5b5750', BROWN: Mat = 'sash#6a463a', IRON: Mat = 'iron#232426';
const AX = from(2.12, 11, 4.046), MID = AX[5], DOOR = AX[6] + 0.1;
const F1: Pt = [5.64, 7.58], F2: Pt = [9.5, 11.42], F3: Pt = [13.16, 14.8];

/** outer casement flush with the wall: light above, two leaves with a bar below */
const sash = (q: Part, w: number, [lo, hi]: Pt, z = -0.035, cut = 0.6): void => {
  const h = w / 2, t = lo + (hi - lo) * cut; q.pane({ x: 0, w, lo, hi }, z - 0.05, GREEN, 2, 1, 0.075, GLASS);
  q.box(GREEN, -h, h, t - 0.05, t + 0.05, z - 0.05, z + 0.03, true); q.box(GREEN, -0.05, 0.05, lo, hi, z - 0.05, z + 0.02, true); q.box(GREEN, -h, h, lo, lo + 0.07, z - 0.05, z + 0.035, true);
  q.detail(0.03, () => { const m = lo + (t - lo) * 0.52; q.box(GREEN, -h, h, m - 0.015, m + 0.015, z - 0.05, z - 0.01, true); for (const s of [-1, 1]) q.box('metal#8f8b80', s * 0.03 - 0.008, s * 0.03 + 0.008, m - 0.12, m - 0.02, z + 0.02, z + 0.045, true); });
};
const frame = (q: Part, w: number, [lo, hi]: Pt, b: number, sill: boolean): void => {
  const h = w / 2; for (const s of [-1, 1]) q.box(T, s < 0 ? -h - b : h, s < 0 ? -h : h + b, lo, hi, 0, 0.035, true); q.box(T, -h - b, h + b, hi, hi + b, 0, 0.035, true); q.box(T, -h - b - 0.03, h + b + 0.03, hi + b, hi + b + 0.045, 0, 0.085, true); q.box(LEAD, -h - b - 0.03, h + b + 0.03, hi + b + 0.045, hi + b + 0.055, 0, 0.09, true);
  if (sill) { q.box(T, -h - b - 0.04, h + b + 0.04, lo - 0.07, lo, 0, 0.12, true); q.box(LEAD, -h - b - 0.04, h + b + 0.04, lo, lo + 0.012, 0, 0.13, true); }
};
const first = (q: Part): void => { sash(q, 1.24, F1); frame(q, 1.24, F1, 0.13, false); };
const second = (q: Part): void => { sash(q, 1.2, F2); frame(q, 1.2, F2, 0.12, true); };
const third = (q: Part): void => { sash(q, 1.16, F3, -0.035, 0.56); frame(q, 1.16, F3, 0.11, true); };
const LOW: Pt = [1.35, 3.0];
const low = (q: Part): void => { sash(q, 1.26, LOW, -0.1, 0.52); frame(q, 1.26, LOW, 0.24, true); };
/** small dormer of brown wood with a hipped lid */
const dormer = (q: Part): void => {
  const y = TOP + 0.45, z = -0.75, h = 0.58; q.box(BROWN, -h, h, y - 0.6, y + 1.0, z - 2.0, z, true); q.pane({ x: 0, w: 0.9, lo: y + 0.1, hi: y + 0.88 }, z + 0.03, 'sash#7a5444', 2, 1, 0.07, GLASS);
  const [e, u, v, t]: number[] = [0.82, y + 0.98, y + 1.42, 0.3], [f, g] = [z + 0.3, z - 2.4]; q.box(BROWN, -e, e, u - 0.05, u + 0.02, g, f, true);
  q.quad(LEAD, [-e, u + 0.02, f], [e, u + 0.02, f], [t, v, f - 0.75], [-t, v, f - 0.75]); q.quad(LEAD, [e, u + 0.02, f], [e, u + 0.02, g], [t, v, g], [t, v, f - 0.75]); q.quad(LEAD, [-e, u + 0.02, g], [-e, u + 0.02, f], [-t, v, f - 0.75], [-t, v, g]); q.quad(LEAD, [-t, v, f - 0.75], [t, v, f - 0.75], [t, v, g], [-t, v, g]);
};
/** gate of two leaves between pilasters, the entablature carries a ledge of its own */
const portal = (q: Part): void => {
  const h = 1.45, top = 3.62, z = -0.36, g = 0.12;
  for (const s of [-1, 1]) { const b = (m: Mat, a: number, c: number, y0: number, y1: number, d: number): void => q.box(m, s < 0 ? -c : a, s < 0 ? -a : c, y0, y1, 0, d, true); b(T, h, h + g, 0, top + g, 0.05); b(TD, h + g - 0.02, 2.29, 0, 0.42, 0.24); b(T, h + g, 2.24, 0.42, 3.42, 0.17); b(T, h + g - 0.02, 2.27, 3.42, 3.47, 0.2); b(T, h + g, 2.24, 3.47, 3.6, 0.18); b(T, h + g - 0.03, 2.29, 3.6, 3.66, 0.22); b(T, h + g - 0.07, 2.34, 3.66, 3.78, 0.27); q.quad(T, [s * h, 0, s < 0 ? z : 0.05], [s * h, 0, s < 0 ? 0.05 : z], [s * h, top, s < 0 ? 0.05 : z], [s * h, top, s < 0 ? z : 0.05], 0.8); }
  q.box(T, -h, h, top, top + g, z, 0.05, true); q.box(T, -h - g + 0.02, h + g - 0.02, top + g, 3.78, 0, 0.09, true);
  q.box(T, -2.24, 2.24, 3.78, 3.98, 0, 0.16, true); q.box(T, -2.26, 2.26, 3.98, 4.12, 0, 0.19, true); q.box(T, -2.3, 2.3, 4.12, 4.17, 0, 0.22, true); q.box(T, -2.22, 2.22, 4.17, 4.62, 0, 0.16, true);
  for (const [w, y0, y1, d] of [[2.3, 4.62, 4.7, 0.22], [2.38, 4.7, 4.78, 0.3], [2.52, 4.78, 4.98, 0.48], [2.58, 4.98, 5.08, 0.55]]) q.box(T, -w, w, y0, y1, 0, d, true); q.quad(LEAD, [-2.6, 5.085, 0.57], [2.6, 5.085, 0.57], [2.6, 5.2, 0], [-2.6, 5.2, 0]);
  q.flat(DEEP, -h, h, 0, top, z); for (const s of [-1, 1]) { const b = (m: Mat, a: number, c: number, y0: number, y1: number, d0: number, d1: number): void => q.box(m, s < 0 ? -c : a, s < 0 ? -a : c, y0, y1, z + d0, z + d1, true); b(GREEN, 0.02, h, 0.02, top - 0.02, 0, 0.045); b(DEEP, 0.24, 1.25, 0.3, 1.0, 0.045, 0.06); b(GREEN, 0.32, 1.17, 0.38, 0.92, 0.045, 0.085); for (const [y0, y1] of [[1.2, 1.98], [2.42, 3.36]]) { b(DEEP, 0.24, 1.25, y0, y1, 0.045, 0.06); for (const c of [0, 1]) for (const r of [0, 1]) { const w = 0.45, k = (y1 - y0 - 0.14) / 2, x = 0.27 + c * (w + 0.05), y = y0 + 0.045 + r * (k + 0.05); b('#59564d', x, x + w, y, y + k, 0.06, 0.068); q.detail(0.03, () => { b(GREEN, x - 0.02, x + w + 0.02, y - 0.02, y + 0.015, 0.06, 0.09); b(GREEN, x - 0.02, x + w + 0.02, y + k - 0.015, y + k + 0.02, 0.06, 0.09); b(GREEN, x - 0.02, x + 0.015, y, y + k, 0.06, 0.09); b(GREEN, x + w - 0.015, x + w + 0.02, y, y + k, 0.06, 0.09); }); } } }
  q.box(GREEN, -h, h, 2.1, 2.2, z, z + 0.1, true); q.box(GREEN, -h, h, 2.2, 2.27, z, z + 0.14, true); q.box(GREEN, -0.05, 0.05, 0.02, 2.1, z, z + 0.09, true); q.box(GREEN, -0.05, 0.05, 2.27, top - 0.02, z, z + 0.07, true); q.box('metal#b0914a', 0.1, 0.15, 2.29, 2.37, z + 0.045, z + 0.09, true); q.box('metal#b0914a', 0.1, 0.16, 1.02, 1.16, z + 0.045, z + 0.09, true);
};
const side = (q: Part): void => {
  const w = 1.34, h = w / 2, hi = 2.86, z = -0.32; for (const s of [-1, 1]) { q.box(T, s < 0 ? -h - 0.26 : h, s < 0 ? -h : h + 0.26, 0, hi, 0, 0.06, true); q.box(TD, s < 0 ? -h - 0.28 : h, s < 0 ? -h : h + 0.28, 0, 0.42, 0, 0.09, true); } q.box(T, -h - 0.26, h + 0.26, hi, hi + 0.24, 0, 0.06, true); q.box(T, -h - 0.31, h + 0.31, hi + 0.24, hi + 0.31, 0, 0.13, true); q.box(LEAD, -h - 0.31, h + 0.31, hi + 0.31, hi + 0.322, 0, 0.14, true);
  q.box('#8a8984', -h, h, 0, 0.14, z, 0.02, true); q.box(GREEN, -h, h, 0.14, hi, z - 0.04, z, true); q.pane({ x: 0, w: w - 0.16, lo: 2.2, hi: hi - 0.08 }, z + 0.02, GREEN, 2, 0, 0.05, GLASS); q.box(GREEN, -h, h, 2.08, 2.18, z, z + 0.07, true); for (const s of [-1, 1]) for (const [a, b] of [[0.3, 0.95], [1.1, 1.98]]) { q.box(DEEP, s * 0.32 - 0.24, s * 0.32 + 0.24, a, b, z, z + 0.012, true); q.box(GREEN, s * 0.32 - 0.18, s * 0.32 + 0.18, a + 0.06, b - 0.06, z, z + 0.035, true); } q.box(GREEN, -0.03, 0.03, 0.14, 2.08, z, z + 0.04, true); q.box('metal#8f8b80', 0.06, 0.1, 1.0, 1.12, z, z + 0.06, true);
};
pieces.saFront = (p) => {
  const lows = AX.filter((_, i) => i !== 5 && i !== 6), wins: Win[] = [...lows.map((x): Win => ({ x, w: 1.26, lo: LOW[0], hi: LOW[1] })), { x: MID, w: 2.9, lo: 0, hi: 3.62 }, { x: DOOR, w: 1.34, lo: 0, hi: 2.86 }, ...([[F1, 1.24], [F2, 1.2], [F3, 1.16]] as Array<[Pt, number]>).flatMap(([[lo, hi], w]) => AX.map((x): Win => ({ x, w, lo, hi })))];
  p.wall(W, 0, L1, 0, TOP, wins, 0, 0.36);
  for (const [a, b] of [[0, MID - 2.29], [MID + 2.29, DOOR - 0.96], [DOOR + 0.96, L1]]) { p.box(FOOT, a, b, -0.35, 0.42, 0, 0.05, true); p.box(FOOT, a, b, 0.42, 0.46, 0, 0.035, true); }
  for (const x of lows) stamp(p, 'sa low', x, 0, 0, low); for (const x of AX) { stamp(p, 'sa first', x, 0, 0, first); stamp(p, 'sa second', x, 0, 0, second); stamp(p, 'sa third', x, 0, 0, third); }
  for (let i = 0; i + 1 < AX.length; i++) if (i !== 5) stamp(p, 'sa dormer', (AX[i] + AX[i + 1]) / 2, 0, 0, dormer);
  const g = new Part(); portal(g); p.add(g, MID, 0, 0); const d = new Part(); side(d); p.add(d, DOOR, 0, 0);
  // hook and pipe of the lamp wires over the gate
  p.detail(0.03, () => { p.limb(IRON, [MID + 2.0, 6.1, 0.01], [MID + 2.0, 6.55, 0.03], 0.02, 0.02, 5); p.limb(IRON, [MID + 2.0, 6.35, 0.02], [MID + 2.0, 6.33, 0.16], 0.015, 0.015, 5); p.limb('metal#6b625a', [MID + 3.3, 6.2, 0], [MID + 3.3, 6.2, 0.09], 0.05, 0.05, 7); });
  p.box('#1f2f55', MID + 2.42, MID + 3.38, 3.2, 3.46, 0.012, 0.035, true); p.detail(0.015, () => p.text('#e8e8e4', '1., Salvatorgasse', MID + 2.9, 3.285, 0.095, 0.036, 0.002));
};
pieces.saLedges = (p) => {
  const all: Pt[] = [seen(Z), [0, 0], [L1, 0]], low: Pt[] = [[0, 4.66], [0.04, 4.67], [0.05, 4.9], [0.1, 4.94], [0.13, 5.04], [0.22, 5.09], [0.24, 5.17], [0, 5.2]], lid: Pt[] = [[0.23, 5.16], [0.26, 5.17], [0, 5.24]];
  for (const l of [[all[0], all[1], [MID - 2.4, 0] as Pt], [[MID + 2.4, 0] as Pt, all[2]]]) { p.run(l, low, T); p.run(l, lid, LEAD); } p.run(all, [[0, 5.5], [0.07, 5.51], [0.09, 5.6], [0, 5.62]], T);
  p.run(all, [[0, 15.42], [0.05, 15.44], [0.07, 15.6], [0.18, 15.68], [0.24, 15.82], [0.44, 15.9], [0.47, 16.06], [0.54, 16.14], [0, 16.22]], '#b6b8b4'); p.run(all, [[0.53, 16.12], [0.6, 16.13], [0.59, 16.22], [0, 16.4]], LEAD);
};
export const fronts: FrontPlan[] = [{
  house: 'context-2053', drop: [0.38, 5], photos: ['commons:Salvatorgasse12.jpg', 'commons:Wien 20150821 160737.jpg'], shop: -1, open: true, top: TOP, wall: W, trim: T, sashes: GREEN,
  lines: [{ edges: [1], at: [0.5] }], rows: [NONE], members: [place(0, L1, []).put('saFront'), place(0, L1, []).put('saLedges')],
}];

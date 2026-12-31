import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { bowBalcony, bowRim, cartouche, ironRail } from './biberKit';
import { jamb, sillOn, sprigs, waved } from './biberTrim';
import { arcRim, arcWall, storeyWall, type Win } from './biberWall';
import { ashlar, stone } from './boesKit';
import { letters, type Hole } from './herrengassePieces';
import { house, pipe } from './viertelKit';

/** Uraniastraße 4 / Schallautzerstraße 2 (about 1905): cream plaster, jointed below with an arched gate in the middle, arched windows over it, stone balconies and iron ones above on the axes beside the middle, round corner with a balcony at every storey, attic between two wide ledges. Uraniastraße and corner after photographs taken through the bare trees, Schallautzerstraße after one from the opposite bank of the Wien: six axes, five tall shop windows beside a gateway, one wide stone balcony, two small iron ones and a long one. See photos.md. */

const W: Mat = '#cbc6ba', B: Mat = '#c2bdb0', S: Mat = '#d1ccc1', D: Mat = 'sash#dad8d0', J: Mat = '#8f8b80', LEAD: Mat = 'metal#6b7072', FOOT: Mat = '#9c8c80', WOOD: Mat = 'sash#4a3a2e', PALE: Mat = '#c9c7c0';
const F0 = 5.15, V: Pt2[] = [[5.8, 7.95], [9.75, 11.95], [13.6, 15.75], [17.55, 19.55], [21.55, 23.45], [25.6, 26.85]], Y = [F0, 8.75, 12.9, 16.85, 20.8, 24.6, 27.3], w = 1.22;
type Row = [number, number, number, Mat?];
const LEDGES: Row[][] = [[[4.75, 4.88, 0.1], [4.88, 5.05, 0.24], [5.05, 5.15, 0.32], [5.15, 5.17, 0.34, LEAD]], [[8.6, 8.72, 0.1], [8.72, 8.88, 0.24], [8.88, 8.96, 0.3], [8.96, 8.98, 0.32, LEAD]], [[12.72, 12.84, 0.08], [12.84, 12.98, 0.18], [12.98, 13.0, 0.2, LEAD]], [[20.62, 20.74, 0.08], [20.74, 20.88, 0.2], [20.88, 20.9, 0.22, LEAD]], [[24.3, 24.44, 0.1], [24.44, 24.62, 0.3], [24.62, 24.86, 0.58], [24.86, 25.0, 0.68], [25.0, 25.03, 0.71, LEAD]], [[27.1, 27.24, 0.12], [27.24, 27.5, 0.42], [27.5, 27.78, 0.82], [27.78, 27.98, 0.96], [27.98, 28.04, 1.0, LEAD]]];
const kinds = (k: number): number => [2, 0, 1, 0, 2, 1, 0][k % 7];
interface Dress { stone: Array<[number, number, number[]]>; iron: Array<[number, number, number]>; quiet?: boolean; waves?: number[] }
/** upper storeys of a straight side: `stone` balconies on the first ledge as middle, half width and their consoles, `iron` ones as middle, floor and half width; `quiet`: plain frames, swung hoods only at `waves` */
const side = (q: Part, L: number, X: number[], seed: number, o: Dress): void => {
  for (let k = 0; k < 6; k++) storeyWall(q, k ? W : B, D, 0, L, Y[k], Y[k + 1], X.map((x): Win => ({ x, w: k === 5 ? 1.05 : w, lo: V[k][0], hi: V[k][1], arch: k === 0 })), { seed: seed + k * 2 + kinds(k) }); for (const rows of LEDGES) for (const [a, b, d, m] of rows) q.box(m ?? S, 0, L, a, b, 0, d, true); q.box(LEAD, 0, L, 28.02, 28.1, -0.5, 0.9, true);
  const hole = (v: Win): Hole => ({ x: v.x, w: v.w + 0.3, lo: v.lo, hi: v.hi, as: 'none' }); ashlar(q, J, 0, L, X.map((x) => hole({ x, w, lo: V[0][0], hi: V[0][1] })), 5.55, 8.4, 0.42); for (const x of [0.42, L - 0.42]) q.box(S, x - 0.34, x + 0.34, 9.0, 24.3, 0, 0.05); ashlar(q, J, 0.08, 0.76, [], 9.5, 24.0, 0.46); ashlar(q, J, L - 0.76, L - 0.08, [], 9.5, 24.0, 0.46);
  for (const [i, x] of X.entries()) {
    const h = w / 2, mid = !o.quiet && i > 1 && i < 5; q.arc(S, x, V[0][1] - h, h, h + 0.17, 0, 0.07, 0, Math.PI, 14); for (const s of [-1, 1]) q.box(S, x + s * (h + 0.085) - 0.085, x + s * (h + 0.085) + 0.085, V[0][0], V[0][1] - h, 0, 0.07); stone(q, S, x, V[0][1] - 0.02, 0.1); sillOn(q, S, x, h + 0.2, V[0][0], 0.14);
    for (const k of [1, 2, 3, 4]) { jamb(q, S, x, h, ...V[k], 0.17, 0.06); sillOn(q, S, x, h + 0.2, V[k][0], 0.16, k === 1); }
    // second floor: straight hood on two scrolls; third: swung hood with leaves; fourth: small ledge and spray
    if (o.quiet) { stone(q, S, x, 11.93, 0.09); if (o.waves?.includes(i)) { waved(q, S, x, h + 0.34, 16.1, 0.42, 0.26); q.ball(S, [x, 16.16, 0.08], [0.14, 0.18, 0.08], 7); } jamb(q, S, x, 0.525, ...V[5], 0.12, 0.05); q.box(S, x - h - 0.17, x + h + 0.17, V[4][0] - 0.6, V[4][0] - 0.14, 0, 0.035); continue; }
    for (const s of [-1, 1]) bracket(q, S, x + s * (h + 0.1), 12.05, 12.4, 0, 0.2, 0.14); q.box(S, x - h - 0.3, x + h + 0.3, 12.4, 12.5, 0, 0.26, true); q.box(LEAD, x - h - 0.32, x + h + 0.32, 12.5, 12.52, 0, 0.28); sprigs(q, S, x, 12.23, 0.9, 0.2, 0.06);
    waved(q, S, x, h + 0.34, 16.12, 0.36, 0.24); sprigs(q, S, x, 16.12, 0.95, 0.24, 0.05); q.ball(S, [x, 16.22, 0.09], [0.12, 0.16, 0.08], 7);
    q.box(S, x - h - 0.24, x + h + 0.24, 19.86, 19.96, 0, 0.17, true); q.box(S, x - 0.42, x + 0.42, 20.06, 20.36, 0, 0.04); q.ball(S, [x, 20.21, 0.05], [0.12, 0.12, 0.06], 5); cartouche(q, S, x, 23.95, 0.62, 0.4, 0); jamb(q, S, x, 0.525, ...V[5], 0.12, 0.05);
    if (!mid) q.box(S, x - h - 0.17, x + h + 0.17, V[4][0] - 0.6, V[4][0] - 0.14, 0, 0.035);
    // strips between the axes of the two middle storeys
    if (i) { const c = (x + X[i - 1]) / 2; q.box(S, c - 0.26, c + 0.26, 13.05, 20.6, 0, 0.045); q.detail(0.06, () => { for (const s of [-1, 1]) q.box('#aeaa9f', c + s * 0.17 - 0.012, c + s * 0.17 + 0.012, 13.4, 19.8, 0.045, 0.052); }); cartouche(q, S, c, 20.15, 0.5, 0.55, 0.045); }
  }
  // stone balconies with closed parapet, iron ones over them, one more in the middle
  for (const [x, h, feet] of o.stone) { const O = 0.95; for (const f of feet) bracket(q, S, x + f, 7.65, 8.72, 0, O - 0.14, 0.34); q.box(S, x - h, x + h, 8.72, 8.98, 0, O, true); q.box(S, x - h - 0.06, x + h + 0.06, 8.98, 9.06, 0, O + 0.06, true); q.box(S, x - h, x + h, 9.06, 9.88, O - 0.18, O, true); for (const s of [-1, 1]) q.box(S, x + s * (h - 0.09) - 0.09, x + s * (h - 0.09) + 0.09, 9.06, 9.88, 0, O, true); q.box(S, x - h - 0.05, x + h + 0.05, 9.88, 9.98, O - 0.24, O + 0.05, true); for (const s of [-1, 1]) q.box(S, x + s * (h - 0.09) - 0.14, x + s * (h - 0.09) + 0.14, 9.88, 9.98, 0, O + 0.05, true); const n = Math.max(1, Math.round((2 * h) / 2.9)), u = (2 * h) / n; for (let k = 0; k < n; k++) q.box(W, x - h + k * u + 0.45, x - h + (k + 1) * u - 0.45, 9.2, 9.74, O, O + 0.03); for (let k = 0; k <= n; k++) { const c = x - h + k * u + (k ? (k < n ? 0 : -0.18) : 0.18); q.box(S, c - 0.12, c + 0.12, 9.12, 9.82, O, O + 0.05); } }
  for (const [x, y, h] of o.iron) { const O = 0.92; for (const s of [-1, 1]) { bracket(q, S, x + s * (h - 0.34), y - 0.98, y - 0.26, 0, O - 0.16, 0.24); q.ball(S, [x + s * (h - 0.34), y - 1.0, 0.1], [0.12, 0.16, 0.1], 7); } q.box(S, x - h + 0.08, x + h - 0.08, y - 0.26, y - 0.12, 0, O - 0.08, true); q.box(S, x - h - 0.04, x + h + 0.04, y - 0.12, y, 0, O + 0.04, true); ironRail(q, x, y, h - 0.02, O); }
};
const plate = (q: Part, x: number, y: number, s: string, l = 0.32): void => { q.box('#25305c', x - l / 2, x + l / 2, y - 0.14, y + 0.14, 0, 0.035); letters(q, '#e8e8e4', s, x, y, l > 0.5 ? 0.1 : 0.17, 0.037, l * 0.86, 0.003, true); };
/** arched gate: moulded frame with keystone, leaves of wood with a fanlight */
const gate = (q: Part, x: number): void => { const h = 0.9, y = 3.3; for (const [a, b, d] of [[h, h + 0.14, 0.08], [h + 0.14, h + 0.36, 0.15]]) { q.arc(S, x, y, a, b, 0, d, 0, Math.PI, 18); for (const s of [-1, 1]) q.box(S, x + s * ((a + b) / 2) - (b - a) / 2, x + s * ((a + b) / 2) + (b - a) / 2, 0, y, 0, d); } stone(q, S, x, y + h - 0.02, 0.18); q.box('#85827c', x - h, x + h, -0.9, 0.05, -0.6, 0.12); };
const X = [1.9, 4.95, 7.95, 10.98, 14.0, 17.0, 20.1], XS = [2.4, 6.1, 9.2, 12.1, 14.8, 18.0];
const low = (x: number, kind = 'generic2'): Hole => ({ x, w: 1.4, lo: 1.02, hi: 3.7, as: 'shop', kind, m: 'metal#3f4142', cols: 2, ring: 0, deep: 0.3 }) as Hole, door = (x: number, v: number): Hole => ({ x, w: v, lo: -0.6, hi: 3.7, as: 'door', m: 'metal#3b3e40', light: 'glass', deep: 0.35, ring: 0 }) as Hole, port = (x: number): Hole => ({ x, w: 1.8, lo: -0.6, hi: 4.2, arch: true, as: 'door', m: WOOD, light: 'glass', deep: 0.45, ring: 0 }) as Hole;
const G = [low(X[0]), low(X[1]), low(X[2]), port(X[3]), door(X[4], 1.4), low(X[5]), door(X[6], 1.9)], XG = [7.0, 9.9, 12.7, 15.5, 18.4], GS: Hole[] = [{ x: 2.6, w: 2.6, lo: -0.6, hi: 3.75, as: 'door', m: 'metal#2f3336', light: 'glass', deep: 1.1, ring: 0 } as Hole, ...XG.map((x) => ({ ...low(x, 'generic'), lo: 0.35 }))];
const DU: Dress = { stone: [[X[2], 1.3, [-1.06, 1.06]], [X[4], 1.3, [-1.06, 1.06]]], iron: [[X[2], 13.02, 1.42], [X[4], 13.02, 1.42], [X[3], 17.0, 1.42]] }, DS: Dress = { stone: [[12.05, 4.3, [-3.7, 0, 3.7]]], iron: [[XS[1], 13.02, 1.5], [XS[4], 13.02, 1.5], [12.05, 17.0, 4.0]], quiet: true, waves: [0, 1, 5] };
/** ground floor: joints, panels under the windows, boards over them */
const foot = (q: Part, L: number, list: Hole[]): void => { ashlar(q, J, 0, L, list.map((o) => ({ ...o, w: o.w + (o.arch ? 0.6 : 0.1), hi: o.hi + (o.arch ? 0.2 : 0) })), 1.42, 4.6, 0.42); for (const o of list) { if (o.arch) gate(q, o.x); else { q.box(LEAD, o.x - o.w / 2 - 0.05, o.x + o.w / 2 + 0.05, 3.7, 3.76, 0, 0.05); if (o.lo > 0) { q.box(PALE, o.x - o.w / 2, o.x + o.w / 2, -0.6, 0.96, 0, 0.075, true); q.box(S, o.x - o.w / 2 - 0.05, o.x + o.w / 2 + 0.05, 0.96, 1.03, -0.05, 0.11, true); } else q.box('#85827c', o.x - o.w / 2, o.x + o.w / 2, -0.9, 0.04, -0.5, 0.05); } } };
/** swelling blocks of the mezzanine on Schallautzerstraße */
const pillows = (q: Part, L: number): void => { const cut = XS.map((x): Pt2 => [x - w / 2 - 0.2, x + w / 2 + 0.2]); for (let y = 5.5; y < 8.35; y += 0.475) { let x = 0.05; for (const [a, b] of [...cut, [L - 0.05, 0]] as Pt2[]) { if (a > x + 0.2) { q.box('#bab5a8', x, a, y, y + 0.41, 0, 0.05); q.box(B, x + 0.05, a - 0.05, y + 0.05, y + 0.36, 0.05, 0.09); } x = b; } } };
const corner = (q: Part, L: number): void => {
  const c = L / 2, out = 0.593, r = (c * c + out * out) / (2 * out), z = out - r, t = Math.asin(c / r), o = { c, z, r, f0: -t, f1: t }; const draw = arcWall(q, B, D, { ...o, y0: -0.9, y1: F0, w: 1.3, wins: [[1.02, 3.7]] }); arcRim(q, FOOT, c, z, r, -t, t, -0.9, 0.95, 0.06);
  for (let k = 0; k < 6; k++) arcWall(q, k ? W : B, D, { ...o, y0: Y[k], y1: Y[k + 1], w: k === 5 ? 1.0 : 1.2, wins: [[V[k][0], V[k][1]]] }); for (const rows of LEDGES) for (const [a, b, d, m] of rows) arcRim(q, m ?? S, c, z, r, -t, t, a, b, d);
  draw((g) => { for (const k of [1, 2, 3, 4]) { jamb(g, S, 1, 0.6, ...V[k], 0.14, 0.05); if (k > 1) sprigs(g, S, 1, V[k][1] + 0.36, 0.9, 0.24, 0.04); } sillOn(g, S, 1, 0.75, V[0][0], 0.12); jamb(g, S, 1, 0.6, ...V[0], 0.14, 0.05); g.box('metal#3f4142', 0.35, 1.65, 3.7, 3.78, 0, 0.05); });
  q.on([0, 0.3], [L, 0.3], (g) => { for (const y of [13.02, 17.0, 20.92]) { bowBalcony(g, S, c, 1.36, y, 1.2, { h: 0.98 }); bowRim(g, S, c, 1.05, 0.85, y - 0.5, y - 0.3); bowRim(g, S, c, 0.7, 0.55, y - 0.68, y - 0.5); } bowBalcony(g, S, c, 1.4, 9.04, 1.2, { rail: 'none' }); bowRim(g, S, c, 1.4, 1.2, 9.04, 9.9, -0.04, 0.2); bowRim(g, S, c, 1.4, 1.2, 9.9, 10.0, 0.03, 0.28); bowRim(g, S, c, 1.1, 0.88, 8.5, 8.74); bowRim(g, S, c, 0.75, 0.6, 8.2, 8.5); });
};
export const Urania4 = house({
  key: 'urania4', house: 'context-2978', photos: ['kartaview:30956132', 'kartaview:30956133', 'kartaview:2093573641', 'commons:Schallautzerstraße 4.jpg'], top: 28.1, foot: F0, wall: W, trim: S, base: B, sashes: D, ground: { foot: [0.95, 0.06, FOOT] },
  sides: [
    { edges: [14], L: 20.6, x: [], holes: GS, draw: (q, L) => { side(q, L, XS, 4, DS); foot(q, L, GS); pillows(q, L); plate(q, 4.6, 2.6, '2'); plate(q, L - 0.62, 3.0, '1. Schallautzerstraße', 0.85); q.box('#33479a', 0.4, L - 0.1, 4.2, 4.27, 0, 0.05); for (const s of [0, 1]) q.limb('metal#4a4d50', [4.35, 4.35 + s * 1.6, 0], [4.35, 4.35 + s * 1.6, 1.15], 0.025, 0.025, 5); q.box('#2f4595', 4.32, 4.38, 4.3, 6.05, 0.2, 1.15, true); for (const [u, v] of [[[4.318, 0.2], [4.318, 1.15]], [[4.382, 1.15], [4.382, 0.2]]] as Array<[Pt2, Pt2]>) q.on(u, v, (g) => letters(g, '#dfe2e6', 'ARS', 0.475, 4.75, 0.24, 0.002, 0.7, 0.004, true)); pipe(q, 0.14, 24.3, '#bdb9ae'); } },
    { edges: [15, 16], L: 2.87, x: [], holes: [], draw: corner },
    { edges: [17], L: 22.01, x: [], holes: G, draw: (q, L) => { side(q, L, X, 1, DU); foot(q, L, G); plate(q, X[3] + 1.55, 2.6, '4'); plate(q, 0.6, 3.0, '1. Uraniastraße', 0.8); pipe(q, L - 0.14, 24.3, '#bdb9ae'); for (const [x, m, h] of [[X[4], '#c2643a', 1.4], [X[5], '#2f5548', 1.4], [X[6], '#2f5548', 1.9]] as Array<[number, Mat, number]>) q.box(m, x - h / 2, x + h / 2, 2.72, 3.08, -0.2, -0.1); q.box('#2f5548', 18.05, 18.75, 1.6, 3.5, 0, 0.08, true); } },
  ],
  rows: [], members: [],
});

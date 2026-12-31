import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import type { Win } from './biberWall';
import { letters, type Hole } from './herrengassePieces';
import { house } from './viertelKit';

/** High-rise on Franz-Josefs-Kai 11 / Dominikanerbastei 21 / Postgasse 18 (1950s), five records of the survey: smooth white walls with thin joints, windows of three and four lights, middle part a storey higher and 80 cm before its neighbours, loggias with closed parapets in the two inner corners, flat slabs as eaves, lower wings with a terrace on both side streets, two lower storeys in brown over white piers. Quay and Postgasse after photographs, the lower storeys on Dominikanerbastei by inference, see photos.md. */

const W: Mat = '#d9d9d5', J: Mat = '#c2c2be', IN: Mat = '#cfcfca', D: Mat = 'sash#d9d9d3', LEAD: Mat = 'metal#74787a', SLAB: Mat = '#c6c6c1', B: Mat = '#554a49', BJ: Mat = '#41393a', P: Mat = '#cdcac2', SUN: Mat = '#cdba93', IRON: Mat = 'iron#8b8f90', RED: Mat = 'metal#5e2630';
const PITCH = 3.15, FIRST = 35.2, LOW = 8.0, FOOT = 3.2, TOP = 38.2, C = (k: number): number => FIRST - PITCH * k;
/** [axis, width, lights] */
type Ax = [number, number, number];
const FOUR = (x: number): Ax => [x, 2.05, 4], THREE = (x: number): Ax => [x, 1.5, 3];
/** window of upright lights in thin white frames, some with curtains; sill and head of sheet metal */
const lights = (q: Part, v: Win, n: number, pick: number): void => { const z = -0.17, a = v.x - v.w / 2, b = v.x + v.w / 2; q.casement(v, z, D, n, 1); q.box(LEAD, a - 0.04, b + 0.04, v.lo - 0.035, v.lo, -0.1, 0.07); const c = [0, 2, 0.4, 0, 1, 0, 3, 0.55, 0, 2, 0, 0.3][pick % 12], y0 = v.lo + 0.05, y1 = v.hi - 0.05; if (c === 1) q.box('#c9c7be', a + 0.05, b - 0.05, y0, y1, z + 0.012, z + 0.02); else if (c === 2) q.box('#bfbdb4', a + 0.05, a + v.w * 0.27, y0, y1, z + 0.012, z + 0.02); else if (c === 3) for (const s of [a + 0.05, b - v.w * 0.25]) q.box('#cbc9c0', s, s + v.w * 0.25 - 0.05, y0, y1, z + 0.012, z + 0.02); else if (c) q.box('#b9b8b0', a + 0.05, b - 0.05, y1 - (y1 - y0) * c, y1, z + 0.012, z + 0.02); };
/** white wall from a to b, rows k0..k1 of windows, each storey its own field between thin joints */
const white = (q: Part, a: number, b: number, z: number, axes: Ax[], k0: number, k1: number, top: number, seed: number): void => q.on([0, z], [1, z], (g) => { for (let k = k0; k <= k1; k++) { const y0 = k === k1 ? LOW : C(k) - 2.27, y1 = k === k0 ? top : C(k) + 0.88, wins = axes.map(([x, w]): Win => ({ x, w, lo: C(k) - 0.78, hi: C(k) + 0.78 })); g.wall(W, a, b, y0, y1, wins, 0, 0.2); for (const [i, v] of wins.entries()) lights(g, v, axes[i][2], i * 5 + (k + 1) * 7 + seed); if (k > k0) g.detail(0.04, () => g.box(J, a, b, y1 - 0.009, y1 + 0.009, 0, 0.004)); } });
/** projecting slab: pale below, edge of sheet metal */
const slab = (q: Part, a: number, b: number, y: number, z0: number, z1: number): void => { q.box(SLAB, a + 0.02, b - 0.02, y - 0.5, y - 0.28, z0, z1 - 0.02, true); q.box(LEAD, a, b, y - 0.28, y + 0.03, z0, z1, true); };
/** rail of a terrace: posts and two bars */
const rail = (q: Part, a: Pt2, b: Pt2, y: number): void => q.on(a, b, (g, l) => { g.box(IRON, 0, l, y + 0.98, y + 1.02, -0.02, 0.02); g.detail(0.05, () => { for (const h of [0.2, 0.45, 0.7]) g.box(IRON, 0, l, y + h, y + h + 0.018, -0.009, 0.009); const n = Math.max(1, Math.round(l / 1.3)); for (let k = 0; k <= n; k++) g.box(IRON, (k * l) / n - 0.016, (k * l) / n + 0.016, y, y + 1, -0.016, 0.016); }); });
/** loggias one over the other from a to b, open to the front and towards `s`; the front of the house lies 80 cm back on that side */
const loggias = (q: Part, a: number, b: number, s: 1 | -1): void => {
  const e = s > 0 ? b : a, back = -2.0, set = -0.8; q.wall(W, a, b, C(0) + 0.88, TOP - 0.5, [], 0, 0.1); q.on(s > 0 ? [b, 0] : [a, set], s > 0 ? [b, set] : [a, 0], (g, l) => g.wall(W, 0, l, C(0) + 0.88, TOP - 0.5, [], 0, 0.1));
  q.on([a, s > 0 ? 0 : set], [a, back], (g, l) => g.wall(IN, 0, l, LOW, TOP - 0.5, [], 0, 0.05)); q.on([b, back], [b, s > 0 ? set : 0], (g, l) => g.wall(IN, 0, l, LOW, TOP - 0.5, [], 0, 0.05));
  for (let k = 0; k <= 8; k++) {
    const lo = C(k) - 0.78, y0 = k === 8 ? LOW : C(k) - 2.27, hi = C(k) + 0.88, floor = y0 + 0.24; q.box(W, a, b, y0, lo, -0.13, 0, true); q.box(W, s > 0 ? b - 0.13 : a, s > 0 ? b : a + 0.13, y0, lo, set, -0.13, true); q.box(IN, a, b, y0, floor, back, -0.13, true); q.detail(0.04, () => q.box(J, a, b, y0 - 0.009, y0 + 0.009, 0, 0.004));
    const m = (a + b) / 2, door: Win = { x: m - 0.42, w: 0.86, lo: floor, hi: floor + 2.1 }, win: Win = { x: m + 0.42, w: 0.78, lo: floor + 0.85, hi: floor + 2.1 }; q.wall(IN, a, b, floor, hi, [door, win], back, 0.12); q.casement(door, back - 0.1, D, 1, 1); q.casement(win, back - 0.1, D, 1, 1); if (k % 3 === 1) q.box('#c3c1b8', door.x - 0.36, door.x + 0.36, floor + 0.1, floor + 2.0, back - 0.088, back - 0.08);
    const r = lo + 0.13; q.limb(IRON, [a, r, -0.06], [b, r, -0.06], 0.022, 0.022, 5); q.limb(IRON, [e - s * 0.06, r, -0.06], [e - s * 0.06, r, set], 0.022, 0.022, 5); q.detail(0.05, () => { for (let i = 0; i < 4; i++) { const x = a + 0.1 + (i * (b - a - 0.2)) / 3; q.box(IRON, x - 0.01, x + 0.01, lo, r, -0.07, -0.05); } }); if (k % 4 === 2) for (let i = 0; i < 9; i++) q.ball('#4f6238', [a + 0.3 + i * 0.18, lo + 0.1 + (i % 3) * 0.07, -0.04], [0.13, 0.12, 0.1], 5);
  }
};
/** brown storey over the shops: joints in line with the piers, windows of cross-barred lights */
const brown = (q: Part, a: number, b: number, joints: number[], wins: Array<[number, number, number]>, y0 = FOOT): void => { const v = wins.map(([x, w]): Win => ({ x, w, lo: 4.95, hi: 6.95 })); q.wall(B, a, b, y0, LOW, v, 0, 0.22); for (const [i, o] of v.entries()) { q.casement(o, -0.18, D, wins[i][2], 1); q.box(D, o.x - o.w / 2, o.x + o.w / 2, 6.28, 6.37, -0.17, -0.11); q.box('#c9c8c2', o.x - o.w / 2 - 0.05, o.x + o.w / 2 + 0.05, 4.89, 4.95, -0.1, 0.09); for (const s of [-1, 1]) q.box('#c9c8c2', o.x + s * (o.w / 2 + 0.03) - 0.03, o.x + s * (o.w / 2 + 0.03) + 0.03, 4.95, 7.0, 0, 0.025); q.box('#c9c8c2', o.x - o.w / 2, o.x + o.w / 2, 6.95, 7.0, 0, 0.025); if (i % 2) q.box('#bdbbb2', o.x - o.w / 2 + 0.05, o.x + o.w / 2 - 0.05, 6.4, 6.9, -0.165, -0.155); } for (const x of joints) q.box(BJ, x - 0.05, x + 0.05, y0, LOW - 0.06, 0, 0.03); q.box(LEAD, a, b, LOW - 0.06, LOW, -0.85, 0.05); q.box(BJ, a, b, y0 - 0.02, y0 + 0.05, 0, 0.02); };
const shop = (x: number, w: number, kind: string, more: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.12, hi: 3.0, as: 'shop', kind, m: 'metal#3b3c3d', cols: 2, ring: 0, deep: 0.35, ...more }) as Hole;
const sign = (q: Part, x: number, y: number, s: string, w: number): void => { q.box('#25305c', x - w / 2, x + w / 2, y - 0.15, y + 0.15, 0, 0.035); letters(q, '#e8e8e4', s, x, y, w > 0.5 ? 0.11 : 0.17, 0.037, w * 0.82, 0.003, true); };
/** small triangle under the white corner that hangs over the cut corner below */
const under = (q: Part, a: Pt2, c: Pt2, b: Pt2): void => { q.quad(SLAB, [a[0], LOW, a[1]], [c[0], LOW, c[1]], [b[0], LOW, b[1]], [b[0], LOW, b[1]]); q.quad(SLAB, [b[0], LOW, b[1]], [c[0], LOW, c[1]], [a[0], LOW, a[1]], [a[0], LOW, a[1]]); };
const basic = { wall: W, trim: SLAB, base: P, sashes: D, foot: FOOT, rows: [], members: [], ground: { foot: [0.3, 0.04, '#a5a19a'] as [number, number, Mat] } };
/** lower wing on a side street, from a to b with its terrace; `l`, `r`: free ends */
const wing = (q: Part, a: number, b: number, axes: Ax[], y: number, l: boolean, r: boolean, seed: number): void => { white(q, a, b, 0, axes, 3, 8, y - 0.35, seed); const s0 = l ? a - 0.35 : a, s1 = r ? b + 0.35 : b; q.box(SLAB, s0 + 0.02, s1 - 0.02, y - 0.35, y - 0.2, -0.5, 0.38, true); q.box(LEAD, s0, s1, y - 0.2, y + 0.04, -0.5, 0.42, true); rail(q, [s0 + 0.06, 0.34], [s1 - 0.06, 0.34], y); for (const [on, x, s] of [[l, a, -1], [r, b, 1]] as Array<[boolean, number, number]>) if (on) { q.on(s < 0 ? [x, -0.32] : [x, 0], s < 0 ? [x, 0] : [x, -0.32], (g, w) => g.wall(W, 0, w, LOW, y - 0.35, [], 0, 0.1)); rail(q, s < 0 ? [s0 + 0.06, -0.3] : [s1 - 0.06, 0.34], s < 0 ? [s0 + 0.06, 0.34] : [s1 - 0.06, -0.3], y); q.limb('metal#b9bab7', [x + s * 0.1, LOW, -0.18], [x + s * 0.1, y - 0.35, -0.18], 0.055, 0.055, 6); } };

const KV = ['kartaview:2096592873', 'kartaview:153853025'], COM = ['commons:Franz-Josefs-Kai 7–9, Vienna, 2018 (I).jpg', 'commons:Schwedenplatz 4.JPG'];
const jewel = [1.34, 4.02, 6.69], bay = 10.93 / 3, toga = [bay / 2, bay * 1.5, bay * 2.5];
export const TurmOst = house({
  ...basic, key: 'turmost', house: 'context-2890', photos: [...KV, ...COM], top: TOP,
  sides: [
    { edges: [4], L: 12.25, x: [], holes: [shop(2.41, 1.7, 'bank', { lo: -0.6, hi: 2.75, as: 'door', m: 'metal#4a4c4c', light: 'glass', deep: 0.5 }), shop(6.0, 2.6, 'bank', { lo: 0.6, hi: 2.75 }), shop(9.9, 2.6, 'jewelry', { lo: 0.6, hi: 2.75 })], draw: (q, L) => { q.box('#8b8781', 1.56, 3.26, -0.9, 0.04, -0.6, 0.05); brown(q, 0, L, [4.1, 7.95], [[2.41, 2.0, 2], [6.0, 2.0, 2], [9.9, 2.0, 2]]); wing(q, 0, 8.1, [FOUR(2.41), FOUR(5.81)], 27.9, false, true, 3); white(q, 0, 8.1, -0.3, [FOUR(2.41), FOUR(5.81)], 0, 2, TOP - 0.5, 1); white(q, 8.1, 12.965, -0.3, [FOUR(9.94)], 0, 8, TOP - 0.5, 4); slab(q, 0, 13.777, TOP, -1.6, 0.45); sign(q, 1.15, 2.2, '21', 0.32); sign(q, 11.7, 4.2, '1., Dominikanerbastei', 1.0); } },
    { edges: [5, 6, 7], L: 2.17, x: [], holes: [shop(1.08, 1.3, 'jewelry', { lo: 0.6, hi: 2.75, cols: 1 })], draw: (q, L) => { brown(q, 0, L, [], [[1.08, 1.1, 2]]); under(q, [0, 0], [0.746, 0.228], [L, 0]); q.box(RED, -0.1, L + 0.1, 2.78, 3.12, 0, 0.5, true); } },
    { edges: [8], L: 8.03, x: [], holes: jewel.map((x) => shop(x, 2.2, 'jewelry', { lo: 0.62, hi: 2.75, cols: 2, m: 'metal#7a4030' })), draw: (q, L) => {
      brown(q, 0, L, [2.68, 5.35], jewel.map((x): [number, number, number] => [x, 1.7, 2])); white(q, -1.203, 5.73, -0.8, [FOUR(3.1)], 0, 8, TOP - 0.5, 2); loggias(q, 5.73, L, -1); slab(q, -1.844, L, TOP, -2.2, 0.1);
      // awning of the jeweller with lit boxes, square clock, name, upright sign at the corner
      q.box(RED, -0.05, L - 0.05, 2.78, 3.12, 0, 0.5, true); q.box('metal#4a1c26', -0.05, L - 0.05, 2.72, 2.78, 0, 0.44, true); for (const [i, s] of ['JUWELEN', 'GOLD', 'UHREN'].entries()) { q.box('#dedbd2', jewel[i] - 0.72, jewel[i] + 0.72, 2.8, 3.1, 0.5, 0.53, true); letters(q, '#2d2a2c', s, jewel[i], 2.95, 0.19, 0.532, 1.2, 0.004, false); } for (const x of jewel) for (const s of [-1, 1]) q.box('metal#7a4030', x + s * 1.14 - 0.06, x + s * 1.14 + 0.06, 0.56, 2.72, 0, 0.09, true);
      const c = 2.68, y = 4.42; q.box('#45393a', c - 0.52, c + 0.52, y - 0.52, y + 0.52, 0, 0.16, true); q.box('#d8d6cf', c - 0.48, c + 0.48, y - 0.48, y + 0.48, 0.16, 0.175); q.detail(0.05, () => { for (let k = 0; k < 12; k++) { const t = (k / 12) * Math.PI * 2; q.limb('#3b3637', [c + Math.sin(t) * 0.33, y + Math.cos(t) * 0.33, 0.18], [c + Math.sin(t) * 0.44, y + Math.cos(t) * 0.44, 0.18], 0.012, 0.012, 4); } }); q.limb('#2d2a2b', [c, y, 0.19], [c - 0.2, y + 0.12, 0.19], 0.018, 0.014, 4); q.limb('#2d2a2b', [c, y, 0.19], [c + 0.14, y + 0.34, 0.19], 0.014, 0.01, 4); q.box(B, 1.75, 4.75, 3.45, 3.8, 0, 0.1, true); letters(q, '#dcdad4', 'SCHÖNMANN', 3.25, 3.625, 0.24, 0.102, 2.6, 0.02, false);
      q.box('#3d2d2f', 0.02, 0.2, 3.6, 6.9, 0.08, 0.72, true); for (const s of [-1, 1]) q.on(s < 0 ? [0.02, 0.08] : [0.2, 0.72], s < 0 ? [0.02, 0.72] : [0.2, 0.08], (g, l) => { for (const [k, ch] of [...'JUWELIER'].entries()) { g.box('#b9b4a8', l / 2 - 0.2, l / 2 + 0.2, 6.68 - k * 0.4 - 0.16, 6.68 - k * 0.4 + 0.16, 0, 0.012); letters(g, '#3d2d2f', ch, l / 2, 6.68 - k * 0.4, 0.24, 0.014, 0.3, 0.004, false); } }); sign(q, 5.35, 2.35, '11', 0.3);
    } },
  ],
});
export const TurmMitte = house({
  ...basic, key: 'turmmitte', house: 'context-2885', photos: [...KV, ...COM], top: 41.2,
  sides: [{ edges: [5], L: 10.93, x: [], holes: toga.map((x) => shop(x, 2.75, 'restaurant', { m: 'metal#2f3133', cols: x > 4 && x < 7 ? 3 : 2 })), draw: (q, L) => { brown(q, 0, L, [0, bay, 2 * bay, L], toga.map((x): [number, number, number] => [x, 2.3, 3])); white(q, 0, L, 0, [THREE(2.42), THREE(5.47), THREE(8.52)], -1, 8, 40.7, 6); slab(q, -0.4, L + 0.4, 41.2, -4.6, 0.55); for (const x of [0.0, L]) q.detail(0.04, () => q.box(J, x - 0.009, x + 0.009, LOW, TOP - 0.5, 0, 0.004)); letters(q, '#cfccc4', 'TOGA', toga[1], 3.42, 0.3, 0.03, 1.4, 0.03, true); } }],
});
export const TurmWest = house({
  ...basic, key: 'turmwest', house: 'context-2891', photos: [...KV, ...COM, 'kartaview:2077217641'], top: TOP,
  sides: [
    { edges: [6], L: 8.01, x: [], holes: [shop(1.45, 1.8, 'restaurant', { m: 'metal#2f3133' }), shop(4.95, 3.2, 'restaurant', { m: 'metal#2f3133', lo: 0.7, cols: 2 })], draw: (q, L) => { brown(q, 0, L, [2.75], [[1.4, 1.7, 2], [4.95, 3.2, 4]]); white(q, 2.3, 9.338, -0.8, [FOUR(4.8)], 0, 8, TOP - 0.5, 8); loggias(q, 0, 2.3, 1); slab(q, 0, 10.041, TOP, -2.2, 0.1); } },
    { edges: [0], L: 2.21, x: [], holes: [shop(1.0, 1.2, 'restaurant', { m: 'metal#2f3133', cols: 1 })], draw: (q, L) => { brown(q, 0, L, [], [[1.0, 0.98, 1]]); under(q, [0, 0], [1.526, 0.269], [L, 0]); letters(q, '#cfccc4', 'TOGA', 1.0, 3.42, 0.26, 0.03, 1.1, 0.03, true); } },
    { edges: [1], L: 13.4, x: [], holes: [shop(2.5, 2.3, 'restaurant', { m: 'metal#2f3133' }), shop(7.1, 2.7, 'beauty', { lo: 0.12, hi: 2.95 }), shop(10.9, 2.7, 'beauty', { lo: 0.12, hi: 2.95 })], draw: (q, L) => {
      brown(q, 0, L, [], [[2.45, 1.9, 2], [7.1, 2.7, 3], [10.8, 2.7, 3]]); wing(q, 5.2, L, [FOUR(7.1), FOUR(10.77)], 28.1, true, false, 5); white(q, 5.2, L, -0.3, [FOUR(7.1), FOUR(10.77)], 0, 2, TOP - 0.5, 9); white(q, -0.666, 5.2, -0.3, [FOUR(2.63)], 0, 8, TOP - 0.5, 7); slab(q, -1.527, L, TOP, -1.6, 0.45);
      // beige plaster and long board of the solarium, it runs on over the next record
      const v = [7.1, 10.9].map((x): Win => ({ x, w: 2.7, lo: -0.95, hi: 2.95 })); q.wall(SUN, 5.2, L, -0.9, 4.86, v, 0.05, 0.05); q.box(SUN, 5.18, 5.2, -0.9, 4.86, 0, 0.05); q.box('#2b7f86', 5.75, L + 6.6, 3.3, 4.2, 0.05, 0.17, true); q.box('#d9d2bd', 5.75, L + 6.6, 4.2, 4.24, 0.05, 0.19, true); letters(q, '#d8c878', 'SUN COMPANY', 12.4, 3.75, 0.56, 0.172, 5.4, 0.02, false); for (const x of [7.9, 17.6]) letters(q, '#b9c49a', 'Bräunungsstudio', x, 3.75, 0.3, 0.172, 2.9, 0.012, false); q.on([0, 0.05], [1, 0.05], (g) => sign(g, 9.0, 2.35, '18', 0.32)); sign(q, 4.35, 2.35, '5', 0.3); sign(q, 4.55, 4.2, '1., Postgasse', 1.0);
    } },
  ],
});
export const TurmFluegelOst = house({
  ...basic, key: 'turmfluegelost', house: 'context-2887', photos: [COM[0], 'commons:Dominikanerbastei 14.JPG'], top: 27.9,
  sides: [{ edges: [6], L: 7.77, x: [], holes: [shop(2.2, 2.6, 'bank', { lo: 0.6, hi: 2.75 }), shop(6.0, 2.4, 'bank', { lo: 0.6, hi: 2.75 })], draw: (q, L) => { brown(q, 0, L, [4.1], [[2.4, 2.0, 2], [6.0, 2.0, 2]]); wing(q, 0, L, [FOUR(2.68), FOUR(6.43)], 27.9, false, false, 0); q.limb('metal#b9bab7', [0.12, 0, 0.08], [0.12, 27.4, 0.08], 0.055, 0.055, 6); } }],
});
export const TurmFluegelWest = house({
  ...basic, key: 'turmfluegelwest', house: 'context-2888', photos: [KV[0], COM[1]], top: 28.1, base: SUN,
  sides: [{ edges: [2], L: 7.71, x: [], holes: [shop(1.55, 2.4, 'beauty', { hi: 2.95 }), shop(5.3, 2.7, 'beauty', { hi: 2.95 })], draw: (q, L) => { brown(q, 0, L, [], [[1.5, 2.4, 3], [5.15, 2.7, 3]]); wing(q, 0, L, [FOUR(1.35), FOUR(5.05)], 28.1, false, false, 2); const v = [[1.55, 2.4], [5.3, 2.7]].map(([x, w]): Win => ({ x, w, lo: -0.95, hi: 2.95 })); q.wall(SUN, 0, L, -0.9, 4.86, v, 0.05, 0.05); } }],
});

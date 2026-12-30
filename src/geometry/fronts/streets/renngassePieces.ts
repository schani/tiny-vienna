import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll, scrollwork, shrub, volute } from '../../heroes/palaceKit';
import { festoon, mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import { letters, type Hole } from './herrengassePieces';
import { dressAll, dressed, type Dress } from './houseKit';
import { orb } from './minoritenplatzPieces';
import { at, axes, base, none, pil, placed, plateOf, share } from './ringKit';
import { ledge, number } from './suedwestKit';

/** Renngasse 1, 3 and 15. Each piece stands on the plane z = 0 of its front, metres from its left end. */

const S = 'renn';
type Y = [number, number];
export const plainRows = (list: Array<[Y, number, number, number]>, more: object = {}): FrontPlan['rows'] => list.map(([y, lo, hi, w]) => ({ y, lo, hi, w, frame: 0, sill: false, ...more }));

// ---------------------------------------------------------------- no. 1: long white house that follows the bend of the street, shops of 2008 in the ground floor, a storey of glass on the eaves

const W1 = { wall: '#d6d2c6', trim: '#dad6ca', foot: '#8b867d', sash: 'sash#dcdbd5' } as const, T1 = W1.trim, L1 = [8.48, 28.91, 12.18, 6.66] as const;
const X1: number[][] = [[1.75, 4.32, 7.1], [1.35, 3.92, 6.46, 9.06, 11.45, 14.45, 17.02, 19.55, 22.0, 24.5, 27.1], axes(12.18, 5, 1.35), [1.75, 4.6]], OUT1 = 10.3;
/** the storeys of an axis; `rich`: head and festoon in the hood, small caps on the strips of the third storey; `field`: a panel under the sill */
const axis1 = (q: Part, xs: readonly number[], rich: boolean, field: boolean, z = 0): void => { for (const x of xs) stamp(q, `r1 ${rich}${field}`, x, 0, z, (t) => {
  for (const s of [-1, 1]) t.box(T1, s * 0.76 - 0.1, s * 0.76 + 0.1, 5.14, 7.86, 0, 0.06); panel(t, T1, -0.545 - 0.11, 0.545 + 0.11, 5.2, 7.08, 0, 0.11, 0.04); panel(t, T1, -0.6, 0.6, 7.2, 7.7, 0, 0.05, 0.03);
  dressed(t, T1, { half: 0.52, lo: 9.1, hi: 11.44, frame: 0.15, hood: ['level', 12.44, 0.36], bracket: 0.64, sill: 0.24, ...(field ? { below: ['panel', 8.24] as ['panel', number] } : {}) });
  if (rich) { t.detail(0.08, () => { mask(t, T1, 0, 11.98, 0.08, 0.4); festoon(t, T1, -0.55, -0.12, 11.98, 0.08, 0.16, 0.05); festoon(t, T1, 0.12, 0.55, 11.98, 0.08, 0.16, 0.05); }); } else { t.box(T1, -0.24, 0.24, 11.76, 12.12, 0, 0.1); t.box(T1, -0.33, 0.33, 11.84, 12.04, 0, 0.09); rosette(t, T1, 0, 11.94, 0.1, 0.12, 0.05); }
  if (rich) for (const s of [-1, 1]) { t.box(T1, s * 0.78 - 0.15, s * 0.78 + 0.15, 13.7, 15.98, 0, 0.07); t.box(T1, s * 0.78 - 0.18, s * 0.78 + 0.18, 15.6, 15.98, 0.07, 0.1); t.box(T1, s * 0.78 - 0.2, s * 0.78 + 0.2, 15.98, 16.08, 0, 0.14); }
}); };
/** raised fields between the windows of the third and fourth storey */
const fields1 = (q: Part, xs: readonly number[], L: number, low: boolean, z = 0): void => { const e = [-0.75, ...xs, L + 0.75]; for (let i = 0; i + 1 < e.length; i++) { const a = Math.max(0.06, e[i] + 0.72), b = Math.min(L - 0.06, e[i + 1] - 0.72); if (b - a < 0.3) continue; if (low) q.box(T1, a, b, 13.72, 16.02, z, z + 0.045); q.box(T1, a, b, 17.62, 19.66, z, z + 0.04); if (b - a > 0.6) panel(q, T1, a + 0.14, b - 0.14, 17.8, 19.5, z + 0.04, 0.05, 0.03); } };
/** the storey of glass over the cornice: panes, round white posts, a flat lid; `fins`: white blades where the front bends */
const glass1 = (q: Part, L: number, fins: number[]): void => {
  const n = Math.max(2, Math.round(L / 2.55)), v = L / n; for (let i = 0; i < n; i++) { q.pane({ x: (i + 0.5) * v, w: v - 0.06, lo: 21.36, hi: 23.25 }, 0.1, 'metal#6d7273', 3, 0, 0.06, '#4b5b63'); q.limb('#e4e4df', [i * v + v * 0.5, 21.33, 0.52], [i * v + v * 0.5, 23.3, 0.52], 0.13, 0.13, 9); }
  q.box('metal#5d6163', 0, L, 21.3, 21.42, 0.06, 0.3); q.run([[-0.15, 0], [L + 0.15, 0]], [[0, 23.22], [1.0, 23.26], [1.12, 23.36], [1.12, 23.44], [-0.4, 23.62], [-3.5, 23.75]], 'metal#666b6d'); for (const x of fins) q.prism('#e4e4df', [[x - 0.07, 20.45], [x + 0.07, 20.45], [x + 0.07, 23.3], [x - 0.07, 23.3]], 0.05, 0.9);
};
/** people cut out of black sheet, as they stand on the ledge of the frieze */
const people1 = (q: Part, x0: number, x1: number, y: number, z: number): void => { const K = '#26272a'; q.box(K, x0, x1, y - 0.05, y, z, z + 0.03); let x = x0 + 0.25, k = 0; while (x < x1 - 0.2) { const h = 0.52 + 0.13 * Math.sin(k * 2.4 + x0), w = 0.17 + 0.03 * Math.cos(k * 1.7); q.prism(K, [[x - w, y], [x + w, y], [x + w * 0.95, y + h * 0.55], [x + w * 0.4, y + h * 0.72], [x - w * 0.4, y + h * 0.72], [x - w * 0.95, y + h * 0.55]], z, z + 0.02); q.arc(K, x + 0.02, y + h * 0.84, 0, h * 0.13, z, z + 0.02, 0, Math.PI * 2, 8); k++; x += k % 5 === 4 ? 0.95 : 0.31; } };
const lamp1 = (q: Part, x: number, z = 0): void => { q.box('metal#aeb2b3', x - 0.09, x + 0.09, 2.25, 2.85, z + 0.05, z + 0.24); q.box('glow#f1e7d0', x - 0.07, x + 0.07, 2.22, 2.25, z + 0.07, z + 0.22); };
/** pane from the pavement to the frieze, set back between the piers */
const strip1 = (q: Part, x: number, w: number, z = 0): void => { q.pane({ x, w, lo: 0.06, hi: 3.3 }, z - 0.24, 'metal#5f6765', w > 1.4 ? 2 : 1, 0, 0.05, '#46564f'); q.box('metal#6f7573', x - w / 2, x + w / 2, 2.52, 2.57, z - 0.22, z - 0.19); };
/** glass entrance far back between cheeks of green glass */
const entry1 = (q: Part, x: number, w: number, z = 0, d = 1.3): void => { const a = x - w / 2, b = x + w / 2, G = 'metal#6f8680'; q.quad(G, [a, 0, z], [a, 0, z - d], [a, 3.35, z - d], [a, 3.35, z], 0.8); q.quad(G, [b, 0, z - d], [b, 0, z], [b, 3.35, z], [b, 3.35, z - d], 0.8); q.quad('#a9a69c', [a, 3.34, z - d], [b, 3.34, z - d], [b, 3.34, z], [a, 3.34, z], 0.6); q.quad('#77736b', [a, 0.03, z], [b, 0.03, z], [b, 0.03, z - d], [a, 0.03, z - d]); q.shop('bank', a, b, 0.05, 2.6, z - d, { frame: 'metal#c6c9c8', unit: [a, b], door: true }); q.pane({ x, w, lo: 2.6, hi: 3.35 }, z - d, 'metal#c6c9c8', 2, 0, 0.05, '#3b4743'); };
const wall1 = { top: 5.14, wall: W1.wall, trim: T1, course: 0, foot: [0.72, 0.05, W1.foot] as [number, number, Mat] };
/** cuts between the big blocks of the piers */
const joints1 = (q: Part, piers: Y[], z = 0): void => { for (const [a, b] of piers) for (const y of [1.5, 2.28, 3.06]) { q.box('#a5a196', a, b, y - 0.018, y + 0.018, z, z + 0.006); } };
const open1 = (l: Y[], hi = 3.3): Hole[] => l.map(([a, b]) => ({ x: (a + b) / 2, w: b - a, lo: 0, hi, as: 'none', open: true }));
const piersOf = (l: Y[], L: number): Y[] => { const out: Y[] = []; let a = 0; for (const [u, v] of l) { if (u - a > 0.1) out.push([a, u]); a = v; } if (L - a > 0.1) out.push([a, L]); return out; };
const GA1: Y[] = [[1.42, 4.85], [6.4, 7.6]], GB1: Y[] = [[0.7, 2.2], [3.5, 7.7], [9.0, 10.05], [11.4, 12.5], [14.3, 15.6], [16.95, 18.4], [19.5, 21.1], [21.9, 23.55], [24.45, 25.75], [27.0, 28.1]], GC1: Y[] = [[0.8, 1.8], [3.1, 6.9], [8.1, 9.2], [10.3, 11.4]], GD1: Y[] = [[0.9, 5.2]];
const belt1 = (q: Part, L: number, z = 0): void => q.run([[0, z], [L, z]], [[0, 4.6], [0.06, 4.64], [0.12, 4.8], [0.34, 4.96], [0.38, 5.08], [0, 5.16]], T1);
const no1A = base([{ ...wall1, a: 0, b: L1[0], holes: open1(GA1) }], (q) => {
  entry1(q, 3.135, 3.43); strip1(q, 7.0, 1.2); joints1(q, piersOf(GA1, L1[0])); belt1(q, L1[0]); axis1(q, X1[0], false, true); fields1(q, X1[0], L1[0], true); glass1(q, L1[0], [L1[0]]); for (const x of [0.75, 5.6]) lamp1(q, x); for (const x of [0.72, 5.6]) { q.box('metal#8fa59c', x - 0.42, x + 0.42, 0.75, 2.05, 0.05, 0.07); letters(q, '#2c3e7c', 'Deloitte.', x, 1.55, 0.13, 0.072, 0.7, 0.006, false); }
  plateOf(q, 0.8, 4.05, 0.01, '1., Renngasse', 1.0); letters(q, '#27348b', 'Deloitte', 3.1, 3.95, 0.62, 0.05, 2.9, 0.08, false); orb(q, '#7fb03c', [4.72, 3.72, 0.09], [0.09, 0.09, 0.06], 8, 5); people1(q, 5.6, 8.3, 3.62, 0.02);
});
const no1B = base([{ ...wall1, a: 0, b: OUT1, z: 0.12, holes: open1(GB1.slice(0, 3)) }, { ...wall1, a: OUT1, b: L1[1], holes: open1(GB1.slice(3)) }], (q) => {
  for (const [i, [a, b]] of GB1.entries()) if (i === 1) entry1(q, (a + b) / 2, b - a, 0.12, 0.9); else strip1(q, (a + b) / 2, b - a, i < 3 ? 0.12 : 0); joints1(q, piersOf(GB1.slice(0, 3), OUT1), 0.12); joints1(q, piersOf(GB1.slice(3), L1[1]).map(([a, b]) => [Math.max(a, OUT1), b] as Y)); for (const x of [0.35, 2.85, 8.35]) lamp1(q, x, 0.12); for (const x of [10.9, 13.4, 16.3, 18.95, 21.5, 24.0, 26.4]) lamp1(q, x);
  { const t = new Part(); belt1(t, OUT1); q.add(t, 0, 0, 0.12); const u = new Part(); belt1(u, L1[1] - OUT1); q.add(u, OUT1, 0, 0); } people1(q, 0.5, 10.1, 3.62, 0.14); people1(q, 11.2, 15.5, 3.62, 0.02);
  axis1(q, X1[1].slice(0, 4), true, true, 0.12); axis1(q, X1[1].slice(4), false, false); fields1(q, X1[1].slice(0, 4), OUT1, false, 0.12); { const t = new Part(); fields1(t, X1[1].slice(4).map((x) => x - OUT1), L1[1] - OUT1, true); q.add(t, OUT1, 0, 0); } glass1(q, L1[1], [OUT1, L1[1]]);
});
const no1C = base([{ ...wall1, a: 0, b: L1[2], holes: open1(GC1) }], (q) => { for (const [a, b] of GC1) strip1(q, (a + b) / 2, b - a); joints1(q, piersOf(GC1, L1[2])); for (const x of [2.45, 7.5, 9.75]) lamp1(q, x); belt1(q, L1[2]); axis1(q, X1[2], true, true); fields1(q, X1[2], L1[2], false); glass1(q, L1[2], [L1[2]]); });
const no1D = base([{ ...wall1, a: 0, b: L1[3], holes: [{ x: 3.05, w: 4.3, lo: 0, hi: 3.3, as: 'way', ring: 0, rise: 0.02, deep: 9 }] }], (q) => { joints1(q, piersOf(GD1, L1[3])); belt1(q, L1[3]); axis1(q, X1[3], false, true); fields1(q, X1[3], L1[3], true); glass1(q, L1[3], []); });
const N1: FrontPlan = {
  house: 'context-895', photos: ['commons:Renngasse1.jpg', 'commons:Renngasse 1 Vienna.JPG', 'commons:Renngasse 1 Vienna b.JPG', 'commons:Wien 01 Renngasse a.jpg'], shop: -1, open: true, top: 21.33, wall: W1.wall, trim: T1, sashes: W1.sash,
  lines: [{ edges: [1], at: share(X1[0], L1[0]) }, { edges: [2], at: share(X1[1], L1[1]), out: [[-1, 3.52, 0.12]] }, { edges: [3], at: share(X1[2], L1[2]) }, { edges: [4], at: share(X1[3], L1[3]) }, { edges: [6] }],
  rows: [none, ...plainRows([[[5.14, 8.0], 5.2, 6.97, 1.09], [[8.0, 13.4], 9.1, 11.44, 1.04], [[13.4, 17.2], 13.74, 15.73, 1.04], [[17.2, 21.33], 17.6, 19.48, 1.06]])],
  members: [...placed(S, [['No1A', 0], ['No1B', 1], ['No1C', 2], ['No1D', 3]]), { is: 'belt', y: [7.84, 8.14], d: 0.14 }, { is: 'belt', y: [13.3, 13.74], d: 0.18 }, { is: 'belt', y: [16.3, 16.5], d: 0.08 }, { is: 'belt', y: [17.0, 17.5], d: 0.2 }, { is: 'cornice', y: [20.35, 21.33], d: 0.72, under: 'none', roof: 'metal#6b6f70' }],
};

// ---------------------------------------------------------------- no. 3, Palais Rothschild: ochre house of about 1850 with pilasters beside the windows of the noble storey

const W3 = { wall: '#c3a287', trim: '#bd9a7e', foot: '#a29b8e', stone: '#9b9184', sash: 'sash#cfccc2' } as const, T3 = W3.trim, L3 = 26.84, X3 = [1.93, 5.76, 9.59, 13.42, 17.25, 21.08, 24.91], P3 = 13.42, F3 = X3.filter((x) => x !== P3);
const low3: Dress = { half: 0.58, lo: 1.32, hi: 3.75, frame: 0.3, out: 0.12, hood: ['level', 4.4, 0.52], bracket: 0.5 };
const up3: Dress[] = [{ half: 0.66, lo: 12.15, hi: 15.05, frame: 0.27, out: 0.11, hood: ['level', 15.95, 0.48], bracket: 0.62 }, { half: 0.6, lo: 17.5, hi: 19.5, frame: 0.24, out: 0.1, hood: ['level', 20.2, 0.34], bracket: 0.42 }];
const noble3 = (q: Part): void => { for (const x of X3) stamp(q, 'r3 noble', x, 0, 0, (t) => {
  panel(t, T3, -0.86, 0.86, 6.65, 9.95, 0, 0.2, 0.1); for (const s of [-1, 1]) { const c = s * 1.16; pil(t, T3, c, 0.4, 6.68, 10.36, 0.16, 0, { cap: 0.44 }); panel(t, T3, c - 0.14, c + 0.14, 7.05, 9.75, 0.16, 0.035, 0.025); t.box(T3, c - 0.27, c + 0.27, 5.78, 6.5, 0, 0.2); t.box(T3, c - 0.3, c + 0.3, 5.78, 5.92, 0, 0.24); }
  t.run([[-1.5, 0], [1.5, 0]], [[0, 6.46], [0.24, 6.5], [0.3, 6.62], [0.3, 6.68], [0, 6.7]], T3); panel(t, T3, -0.8, 0.8, 5.98, 6.38, 0, 0.06, 0.04);
  t.box(T3, -1.38, 1.38, 10.36, 10.78, 0, 0.2); t.box(T3, -1.42, 1.42, 10.52, 10.56, 0.2, 0.23); t.run([[-1.38, 0.2], [1.38, 0.2]].map(([a, z]) => [a, z - 0.2]) as Pt2[], [[0.2, 10.76], [0.26, 10.8], [0.34, 10.98], [0.6, 11.06], [0.64, 11.2], [0, 11.28]], T3);
}); };
const no3 = base([{ top: 5.72, wall: W3.wall, trim: T3, course: 0, foot: [0.66, 0.08, W3.foot], a: 0, b: L3, holes: [...at(F3, { w: 1.16, lo: 1.32, hi: 3.75, as: 'sash', m: W3.sash, rows: 1, ring: 0 }), { x: P3, w: 2.5, lo: 0, hi: 4.67, arch: true, as: 'door', m: 'sash#4f3026', light: 'wood', ring: 0 }] }], (q) => {
  dressAll(q, 'r3 low', T3, F3, [low3]); noble3(q); dressAll(q, 'r3 up', T3, X3, up3);
  for (const [a, b] of [[0, P3 - 2.0], [P3 + 2.0, L3]]) { q.box(W3.foot, a, b, 0.66, 1.16, 0, 0.05); q.run([[a, 0], [b, 0]], [[0.05, 1.12], [0.1, 1.16], [0.17, 1.24], [0.17, 1.3], [0, 1.33]], W3.stone); } for (const x of F3) { q.box('#3a3935', x - 0.4, x + 0.4, 0.06, 0.56, 0.05, 0.09); q.detail(0.05, () => { for (let k = 0; k < 7; k++) q.box('metal#54534f', x - 0.36 + k * 0.12 - 0.012, x - 0.36 + k * 0.12 + 0.012, 0.06, 0.56, 0.09, 0.1); }); }
  q.run([[0, 0], [P3 - 2.0, 0], [P3 - 2.0, 0.34], [P3 + 2.0, 0.34], [P3 + 2.0, 0], [L3, 0]], [[0, 5.28], [0.08, 5.32], [0.12, 5.46], [0.36, 5.56], [0.42, 5.7], [0, 5.8]], T3);
  // portal of grey stone: posts, arch in a square field, two brackets, small teeth
  const G = W3.stone, r = 1.25, y = 4.67 - r; for (const s of [-1, 1]) { const o: Pt2[] = [[P3 + s * r, 0], [P3 + s * 2.0, 0], [P3 + s * 2.0, 5.28], [P3 + s * r, 5.28]]; q.prism(G, (s > 0 ? o : o.reverse()).map(([a, b]) => [a, Math.min(b, y)] as Pt2), 0, 0.16); for (let k = 0; k < 7; k++) { const p = (i: number): Pt2 => { const a = (Math.PI / 2) * (i / 7); return [P3 + s * Math.cos(a) * r, y + Math.sin(a) * r]; }, [a, b] = [p(k), p(k + 1)], ex = P3 + s * 2.0, u: Pt2[] = [[a[0], a[1]], [ex, a[1]], [ex, b[1]], [b[0], b[1]]]; q.prism(G, s > 0 ? u : u.reverse(), 0, 0.16); }
    q.box(G, P3 + s * 1.76 - 0.2, P3 + s * 1.76 + 0.2, 1.15, 4.35, 0.16, 0.25); q.box(G, P3 + s * 1.76 - 0.27, P3 + s * 1.76 + 0.27, 0, 1.15, 0.1, 0.32); q.box(G, P3 + s * 1.76 - 0.3, P3 + s * 1.76 + 0.3, 1.08, 1.2, 0.1, 0.36); q.box(G, P3 + s * 1.76 - 0.27, P3 + s * 1.76 + 0.27, 0, 0.45, 0.1, 0.37); scroll(q, G, P3 + s * 1.76, 4.1, 5.0, 0.16, 0.42, 0.3); for (const e of [-1, 1] as const) q.detail(0.1, () => volute(q, G, P3 + s * 1.76, 4.8, 0.4, 0.13, e, 0.17, 1.2)); q.box(s < 0 ? '#c9b98c' : '#c9b98c', P3 + s * 1.76 - 0.14, P3 + s * 1.76 + 0.14, 5.0, 5.27, 0.3, 0.42); }
  q.box(G, P3 - 2.0, P3 + 2.0, 4.66, 5.3, 0, 0.16); q.box(G, P3 - 2.0, P3 + 2.0, 5.2, 5.3, 0.16, 0.34); q.dentils(G, P3 - 1.5, P3 + 1.5, 4.92, 5.14, 0.16, 0.24, 0.13); q.box(G, P3 - 1.52, P3 + 1.52, 5.14, 5.2, 0.16, 0.27); q.arc(G, P3, y, r, r + 0.09, 0.16, 0.21, 0, Math.PI, 16); q.arc(G, P3, y, r + 0.2, r + 0.28, 0.16, 0.2, 0, Math.PI, 16); for (const s of [-1, 1]) q.box(G, P3 + s * r - 0.05, P3 + s * r + 0.05, 1.2, y, 0.05, 0.2);
  number(q, P3 + 1.76, 5.14, '3', '#8b2f2c', 0.42); number(q, P3 - 1.76, 5.14, '3', '#8b2f2c', 0.42); for (const s of [-1, 1]) q.arc('metal#b9b6ac', P3 + s * 0.55, 1.35, 0.06, 0.1, -0.26, -0.2, 0, Math.PI * 2, 8);
  for (const s of [-1, 1]) { q.lathe('#8b877e', [[0.3, 0], [0.4, 0.95], [0.34, 0.95], [0.34, 0.86]], P3 + s * 1.05, 0.85, 4, Math.PI / 4, Math.PI * 2.25); shrub(q, 'leaf#3c4a30', [P3 + s * 1.05, 1.4, 0.85], [0.3, 0.55, 0.3]); } for (const x of [P3 - 2.42, P3 + 2.42]) letters(q, 'metal#8d8069', 'Schoellerbank', x, 1.75, 0.1, 0.01, 0.66, 0.02);
  // slots of the attic between the brackets of the eaves
  for (const x of X3) { q.box('#8c705c', x - 0.42, x + 0.42, 20.72, 20.98, 0.0, 0.015); panel(q, T3, x - 0.5, x + 0.5, 20.64, 21.06, 0, 0.08, 0.04); }
});
const N3: FrontPlan = {
  house: 'context-2119', photos: ['commons:Palais Rothschild-Renngasse 3.JPG'], shop: -1, open: true, top: 22.2, wall: W3.wall, trim: T3, sashes: W3.sash, lines: [{ edges: [3], at: share(X3, L3) }],
  rows: [none, ...plainRows([[[5.72, 11.6], 6.68, 9.77, 1.36], [[11.6, 16.6], 12.15, 15.05, 1.32], [[16.6, 22.2], 17.5, 19.5, 1.2]], { sash: [2, 2] })],
  members: [...placed(S, [['No3', 0]]), { is: 'belt', y: [11.74, 12.12], d: 0.2 }, { is: 'belt', y: [20.38, 20.52], d: 0.08 }, { is: 'cornice', y: [21.1, 22.2], d: 0.85, under: 'corbels', step: 0.52, roof: 'metal#6f7274' }],
};

// ---------------------------------------------------------------- no. 15: pink house with ochre dressings, rough piers through ground floor and mezzanine

const W15 = { wall: '#d6c3be', trim: '#a69468', rough: '#998862', light: '#b5a478', foot: '#8d7b6f', sash: 'sash#cfcdc4' } as const, T15 = W15.trim, L15 = 20.47, X15 = [2.2, 5.0, 7.75, 10.45, 13.1, 15.7, 18.2], D15 = 10.45;
const E15 = [0, ...X15.slice(1).map((x, i) => (x + X15[i]) / 2), L15], pier15 = E15.map((x, i): Y => (i === 0 ? [0.06, X15[0] - 0.95] : i === E15.length - 1 ? [X15[6] + 0.95, L15 - 0.06] : [X15[i - 1] + 0.95, X15[i] - 0.95]));
const mid15: Dress[] = [{ half: 0.57, lo: 12.95, hi: 15.4, frame: 0.24, out: 0.13, hood: ['round', 16.65, 0.5, 0.62], bracket: 0.95, below: ['balusters', 12.2] }, { half: 0.55, lo: 17.78, hi: 20.05, frame: 0.23, out: 0.12, hood: ['gable', 21.15, 0.44, 0.58], bracket: 0.62, frieze: 'carve', sill: 0.26, feet: true }, { half: 0.5, lo: 22.4, hi: 24.0, frame: 0.2, out: 0.09 }];
const no15 = base([{ top: 7.62, wall: T15, trim: T15, course: 0, foot: [0.01, 0.01, W15.foot], split: 3.86, a: 0, b: L15, holes: [...at(X15, { w: 1.9, lo: 3.9, hi: 5.92, as: 'sash', m: W15.sash, ring: 0, deep: 0.3 }), ...X15.map((x, i): Hole => ({ x, w: 1.9, lo: 0, hi: 2.95, as: x === D15 ? 'none' : i < 2 ? 'none' : 'sash', open: true, m: 'sash#a8a69c', ring: 0 }))] }], (q) => {
  // piers of blocks, every other one rough
  for (const [i, [a, b]] of pier15.entries()) { const n = 15, h = 6.12 / n; for (let k = 0; k < n; k++) { const e = i === 0 || i === pier15.length - 1 ? 0 : 0.02 * (k % 2); q.box(k < 2 && i > 4 ? W15.foot : k % 2 ? W15.rough : W15.light, a + e, b - e, k * h + 0.02, (k + 1) * h - 0.02, 0, k % 2 ? 0.14 : 0.18); if (k % 2) q.detail(0.08, () => { const w = b - a, m = Math.round(w / 0.16); for (let u = 0; u < m; u++) for (const v of [0.3, 0.7]) orb(q, W15.rough, [a + ((u + 0.3 + (v > 0.5 ? 0.4 : 0)) * w) / m, k * h + h * v, 0.14], [0.07, 0.07, 0.03], 4, 2); }); } }
  // below: shutters at the left, door in the middle, glass far back beside it
  for (const x of X15.slice(0, 2)) { q.box('metal#6d6a62', x - 0.95, x + 0.95, 0.02, 2.95, -0.5, -0.42); q.detail(0.05, () => { for (let k = 1; k < 17; k++) q.box('metal#5e5b54', x - 0.95, x + 0.95, k * 0.172, k * 0.172 + 0.03, -0.42, -0.405); }); } q.box('#2b2723', D15 - 0.95, D15 + 0.95, 0, 2.95, -0.75, -0.66); for (const s of [-1, 1]) { panel(q, '#3a332c', D15 + s * 0.47 - 0.42, D15 + s * 0.47 + 0.42, 0.1, 1.0, -0.66, 0.08, 0.05); q.pane({ x: D15 + s * 0.47, w: 0.72, lo: 1.1, hi: 2.75 }, -0.64, 'sash#3a332c', 1, 2, 0.06); } for (const x of X15.slice(4)) q.box('#7e5038', x - 0.95, x + 0.95, 0, 0.7, -0.24, -0.14);
  for (const x of X15) { q.box(T15, x - 0.95, x + 0.95, 2.95, 3.1, -0.05, 0.07); q.box(T15, x - 0.95, x + 0.95, 3.72, 3.88, -0.05, 0.1); panel(q, T15, x - 0.8, x + 0.8, 3.2, 3.62, 0, 0.05, 0.03); q.railing('iron#2c2b2a', x - 0.93, x + 0.93, 3.92, 0.72, 0.0, 0.13, 0.018); q.detail(0.06, () => scrollwork(q, 'iron#2c2b2a', x - 0.9, x + 0.9, 3.98, 4.6, 0.03, 0.42)); }
  q.arc(W15.light, D15 + 0.05, 3.42, 0.14, 0.23, 0, 0.06, 0, Math.PI * 2, 14); number(q, 11.75, 2.62, '15', '#7e7a70', 0.18);
  // writing on the fascia
  const R = '#b8261f', K = '#4b4234', logo = (x: number, k: number): void => { q.box(K, x - 1.0 * k, x + 1.0 * k, 6.28, 6.28 + 0.62 * k, 0.02, 0.07); letters(q, R, 'WGKK', x, 6.28 + 0.31 * k, 0.46 * k, 0.07, 1.8 * k, 0.05, false); q.box(R, x + 0.08 * k, x + 0.17 * k, 6.28 + 0.5 * k, 6.28 + 0.86 * k, 0.07, 0.12); }; logo(3.95, 1.0); logo(17.4, 0.9); letters(q, '#5a4c36', 'GESUNDHEITSZENTRUM', 8.2, 6.58, 0.42, 0.02, 5.0, 0.06); letters(q, '#5a4c36', 'ZAHNBEHANDLUNG', 13.9, 6.58, 0.42, 0.02, 4.4, 0.06);
  q.run([[0, 0], [L15, 0]], [[0, 6.92], [0.1, 6.95], [0.14, 7.1], [0.22, 7.14], [0.42, 7.3], [0.52, 7.5], [0.52, 7.58], [0, 7.72]], T15); q.dentils(T15, 0.1, L15 - 0.1, 7.1, 7.2, 0.1, 0.24, 0.13, 0.07);
  // first storey: fields between the windows, eared frames with a keystone
  for (const x of X15) stamp(q, 'r15 first', x, 0, 0, (t) => { panel(t, T15, -0.8, 0.8, 7.98, 10.42, 0, 0.23, 0.12); for (const s of [-1, 1]) t.box(T15, s * 0.8 - 0.07, s * 0.8 + 0.07, 8.3, 10.0, 0, 0.09); t.prism(T15, [[-0.13, 10.12], [0.13, 10.12], [0.21, 10.68], [-0.21, 10.68]], 0, 0.22); for (const s of [-1, 1]) t.box(T15, s * 0.45 - 0.2, s * 0.45 + 0.2, 10.5, 10.62, 0, 0.17); ledge(t, T15, 0.86, 7.97, 0.12); });
  for (const [i, x] of E15.entries()) { const a = i ? x - 0.42 : 0.1, b = i < E15.length - 1 ? x + 0.42 : L15 - 0.1, l = i === 0 ? 0.95 : 0, A = i === 0 ? 0.1 : i === E15.length - 1 ? L15 - 1.05 : a, B = l || (i === E15.length - 1 ? L15 - 0.1 : b); for (const [y0, y1, rough] of [[7.98, 8.5, 0], [8.54, 8.98, 1], [9.02, 9.72, 0], [9.76, 10.2, 1], [10.24, 10.72, 0]]) { q.box(rough ? W15.rough : W15.light, A, B, y0, y1, 0, rough ? 0.09 : 0.06); if (!rough) panel(q, T15, A + 0.02, B - 0.02, y0 + 0.02, y1 - 0.02, 0.06, 0.06, 0.03); else q.detail(0.08, () => { for (let u = 0; u < 5; u++) for (const v of [0.12, 0.32]) orb(q, W15.rough, [A + ((u + 0.5) * (B - A)) / 5, y0 + v, 0.09], [0.08, 0.08, 0.03], 4, 2); }); } }
  q.box(T15, 0, L15, 10.76, 11.6, 0, 0.05); q.box(T15, 0, L15, 11.0, 11.08, 0.05, 0.09); q.run([[0, 0], [L15, 0]], [[0, 11.5], [0.12, 11.54], [0.16, 11.68], [0.26, 11.72], [0.48, 11.9], [0.58, 12.1], [0.58, 12.18], [0, 12.32]], T15); q.dentils(T15, 0.1, L15 - 0.1, 11.68, 11.8, 0.1, 0.28, 0.16, 0.08);
  // above: ochre round windows in the pink wall
  dressAll(q, 'r15 up', T15, X15, mid15); for (const x of X15) for (const s of [-1, 1]) q.detail(0.1, () => { volute(q, T15, x + s * 1.0, 15.95, 0.1, 0.17, s as 1 | -1, 0.1, 1.2); orb(q, T15, [x + s * 1.0, 15.35, 0.08], [0.08, 0.2, 0.07], 6, 3); }); q.run([[0, 0], [L15, 0]], [[0, 12.78], [0.1, 12.8], [0.15, 12.88], [0.15, 12.94], [0, 12.97]], T15);
  for (const [a, b] of [[0.04, 0.92], [L15 - 0.92, L15 - 0.04]]) for (let y = 12.36, k = 0; y < 24.0; y += 0.47, k++) { const e = k % 2 ? 0.16 : 0, A = a < 1 ? a : a + e, B = a < 1 ? b - e : b; q.box(W15.rough, A, B, y + 0.02, y + 0.45, 0, 0.12); q.detail(0.09, () => { for (let u = 0; u < 4; u++) for (const v of [0.14, 0.32]) orb(q, W15.rough, [A + ((u + 0.5) * (B - A)) / 4, y + v, 0.12], [0.08, 0.08, 0.03], 4, 2); }); } for (const x of X15) for (const s of [-1, 1]) q.box(T15, x + s * 0.83 - 0.1, x + s * 0.83 + 0.1, 21.9, 24.2, 0, 0.07);
});
const N15: FrontPlan = {
  house: 'context-2170', photos: ['commons:Haus-Renngasse 15-01.jpg'], shop: -1, open: true, top: 25.7, wall: W15.wall, trim: T15, rough: W15.wall, sashes: W15.sash, lines: [{ edges: [4], at: share(X15, L15) }],
  rows: [none, { y: [7.62, 12.2], lo: 7.98, hi: 10.2, w: 1.14, frame: 0, sill: false, wall: T15 }, ...plainRows([[[12.2, 17.2], 12.95, 15.4, 1.14], [[17.2, 21.8], 17.78, 20.05, 1.1], [[21.8, 25.7], 22.4, 24.0, 1.0]], { face: 'joints', course: 0.47, len: 0.95 })],
  members: [...placed(S, [['No15', 0]]), { is: 'belt', y: [24.12, 24.3], d: 0.1 }, { is: 'cornice', y: [24.4, 25.7], d: 0.95, under: 'corbels', step: 0.62, m: T15, roof: 'metal#6d7571' }],
};

export const frontsA: FrontPlan[] = [N1, N3, N15];
export const rennA: Pieces = { rennNo1A: no1A, rennNo1B: no1B, rennNo1C: no1C, rennNo1D: no1D, rennNo3: no3, rennNo15: no15 };

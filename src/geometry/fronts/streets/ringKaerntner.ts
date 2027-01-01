import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontRow } from '../plan';
import { letters } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { arches, archway, attic, blocks, col, corbels, DARK, field, IRON, pil, portico, railing, scrolls, steps, UMBRA } from './ringPieces';
import { eaves, even, house } from './viertelKit';

/** Kärntner Ring, after photographs of Commons, Panoramax and KartaView. */

// ---------------------------------------------------------------- no. 14 (Dumbastraße 2): smooth joints, gabled windows with balusters, a bay of columns on the first floor beside the corner

const SAND: Mat = '#c9c2b0', SAND2: Mat = '#d0c9b8';
const X14 = [3.7, 8.2, 11.4, 14.65, 17.9, 21.15, 24.4, 27.55, 31.3], D14 = [1.5, 4.5, 7.6, 10.7, 13.8, 17.0, 20.8];
const twin14 = { parts: 2, post: 0.28, w: 2.3, sash: undefined };
/** what every side has above the first floor: balusters between the axes, sunk fields beside the top windows, frieze of tendrils */
const front14 = (q: Part, L: number, xs: number[], wide: number[]): void => {
  const S = SAND2, half = (i: number): number => (wide.includes(i) ? 1.35 : 0.75); q.box(SAND, 0, L, 5.72, 6.0, 0, 0.03);
  for (const [i, x] of xs.entries()) { const a = i ? xs[i - 1] + half(i - 1) + 0.3 : 0.35, b = x - half(i) - 0.3; if (b - a > 0.5) { q.balustrade(S, a, b, 19.75, 0.62, 0.1, 0.24, 0.18); field(q, S, a, b, 20.75, 22.3); } q.balustrade(S, x - half(i) + 0.1, x + half(i) - 0.1, 19.75, 0.62, 0.1, 0.24, 0.18); for (const s of [-1, 1]) q.box(S, x + s * (half(i) + 0.1) - 0.17, x + s * (half(i) + 0.1) + 0.17, 19.65, 20.4, 0, 0.22); }
  const e = xs[xs.length - 1] + half(xs.length - 1) + 0.3; if (L - e > 0.8) { q.balustrade(S, e, L - 0.35, 19.75, 0.62, 0.1, 0.24, 0.18); field(q, S, e, L - 0.35, 20.75, 22.3); }
  scrolls(q, S, 0.3, L - 0.3, 23.0, 0.52); q.box(S, 0, L, 22.5, 22.62, 0, 0.09); blocks(q, S, 0, L, 22.62, 22.7, 0.07, 0.16, 0.09); corbels(q, S, 0, L, 23.45, 24.5, 0.78, 1.0, 0.24); eaves(q, L, 25.36, 0.7, 0.75, -1.4, 'metal#8b9290');
};
/** entablature over the ground floor */
const waist14 = (q: Part, x0: number, x1: number): void => { const S = SAND2; q.box(S, x0, x1, 4.72, 4.9, 0, 0.12, true); corbels(q, S, x0, x1, 4.95, 5.4, 0.3, 0.42, 0.18); steps(q, S, x0, x1, 5.4, [[0.12, 0.36], [0.2, 0.44]]); q.quad('metal#8d9390', [x0, 5.72, 0.44], [x1, 5.72, 0.44], [x1, 5.98, 0.02], [x0, 5.98, 0.02]); };
export const K14r = house({
  key: 'rk14', house: 'context-468', photos: ['commons:Kärtner Ring 14.jpg'],
  top: 25.35, foot: 5.72, wall: SAND, trim: SAND2, rough: SAND, base: SAND, sashes: UMBRA, ground: { course: 0.42, len: 60, deep: 0.02, from: 0.7, to: 4.7, foot: [0.7, 0.07, '#a9a498'] },
  sides: [
    { edges: [13, 14, 15], L: 23.6, x: D14, names: [[12.5, 'Denizbank', 'bank']],
      bays: [...D14.slice(0, 6).map((x, i) => ({ x, w: 1.5, hi: 3.6, lo: 0.8, kind: 'bank' as const, n: 1, m: 'metal#8e9294', ...(i === 4 ? { board: 'DenizBank', bm: '#b32a2c', ink: '#e8e6e0', bh: 0.34 } : {}) })), { x: 20.4, w: 3.3, hi: 3.9, lo: 0.6, kind: 'bank', n: 3, m: 'metal#8e9294', board: 'DenizBank', bm: '#d5d3cc', ink: '#1f3f86', bh: 0.55 }],
      draw: (q, L) => { front14(q, L, D14, []); waist14(q, 0, L); for (const v of [0.35, ...D14.slice(0, 5).map((x, i) => (x + D14[i + 1]) / 2), 18.3, L - 0.45]) pil(q, SAND2, v, 0.5, -0.6, 4.72, 0.1, { ionic: true }); } },
    { edges: [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34], L: 34.56, x: X14, names: [[23.3, 'Artiste', 'beauty']],
      bays: [{ x: 3.7, w: 3.5, hi: 4.1, lo: 0.05, kind: 'bank', n: 4, doors: [2, 3], m: 'metal#9a9d9e', board: 'DenizBank', bm: '#c9c8c2', ink: '#1f3f86', bh: 0.6 }, { x: 31.3, w: 3.0, hi: 3.9, lo: 0.5, kind: 'generic', n: 3, doors: [1], m: DARK }],
      holes: [...arches([8.2, 11.4, 14.6], 2.3, 4.35, { kind: 'fashion', m: 'metal#7d8184', lo: 0.35 }), { x: 17.95, w: 2.1, lo: -1, hi: 4.3, arch: true, as: 'door', m: UMBRA, light: 'glass', ring: 0, deep: 0.9 }, ...arches([21.35, 24.4, 27.5], 2.2, 4.3, { kind: 'beauty', m: DARK, lo: 0.35 })],
      rows: { 1: { bays: { 0: null, 8: twin14 } }, 2: { bays: { 0: twin14, 8: twin14 } }, 3: { bays: { 0: twin14, 8: twin14 } }, 4: { bays: { 0: twin14, 8: twin14 } } },
      draw: (q, L) => {
        const S = SAND2; front14(q, L, X14, [0, 8]); waist14(q, 0, 1.4); waist14(q, 6.0, 15.9); waist14(q, 20.0, L);
        for (const x of [8.2, 11.4, 14.6, 21.35, 24.4, 27.5]) archway(q, S, x, x > 20 ? 2.2 : 2.3, x > 20 ? 4.3 : 4.35, { rim: 0.2, d: 0.08, key: 0.3 });
        for (const v of [0.4, 6.35, 9.8, 13.0, 22.87, 25.95, 29.2, L - 0.4]) pil(q, S, v, 0.42, -0.6, 4.72, 0.13, { ionic: true });
        portico(q, S, 17.95, { at: [-1.75, 1.75], y1: 4.72, top: 5.72, out: 0.98, r: 0.26, half: 2.1, order: { ionic: true, block: 1.0 } }); archway(q, S, 17.95, 2.1, 4.3, { rim: 0.22, d: 0.1, head: true });
        q.box('#cfcbc0', 16.3, 19.6, 5.72, 6.05, 0.15, 0.95, true);
        // bay of the first floor: slanting sides, Corinthian columns at its edges, a gable
        const c = 3.7, half = 1.25, out = 0.95, sl = 0.85, plan: Pt2[] = [[c - half - sl, 0], [c - half, out], [c + half, out], [c + half + sl, 0]], wide = (e: number): Pt2[] => [[plan[0][0] - e, 0], [plan[1][0] - e * 0.5, out + e], [plan[2][0] + e * 0.5, out + e], [plan[3][0] + e, 0]];
        const ring = (y0: number, y1: number, e: number, m: Mat = S): void => { const w = wide(e); for (let i = 0; i < 3; i++) q.on(w[i], w[i + 1], (p, l) => p.flat(m, 0, l, y0, y1, 0)); q.quad(m, [w[0][0], y1, 0], [w[1][0], y1, w[1][1]], [w[2][0], y1, w[2][1]], [w[3][0], y1, 0]); q.quad(m, [w[3][0], y0, 0], [w[2][0], y0, w[2][1]], [w[1][0], y0, w[1][1]], [w[0][0], y0, 0], 0.7); };
        ring(4.72, 4.95, 0.06); ring(4.95, 5.4, 0.0); ring(5.4, 5.55, 0.25); ring(5.55, 5.72, 0.34); ring(5.72, 6.05, 0.08); plan.slice(1).forEach((b, i) => q.on(plan[i], b, (p, l) => { const n = i === 1 ? 2 : 1, u = l / n; for (let k = 0; k < n; k++) p.pane({ x: (k + 0.5) * u, w: u - 0.1, lo: 6.05, hi: 9.35 }, -0.16, UMBRA, i === 1 ? 2 : 1, 3, 0.07); corbels(p, S, 0, l, 4.97, 5.4, 0.2, 0.36, 0.16); }));
        for (const [x, z] of [[plan[0][0] + 0.12, 0.12], plan[1], [c, out], plan[2], [plan[3][0] - 0.12, 0.12]] as Pt2[]) col(q, S, x, z - 0.08, 6.05, 9.35, 0.13, { leafy: true });
        ring(9.35, 9.6, 0.08); ring(9.6, 10.0, 0.02); ring(10.0, 10.16, 0.28); q.prism(S, [[c - half - 0.35, 10.16], [c + half + 0.35, 10.16], [c, 10.72]], 0, out + 0.2); q.prism(SAND, [[c - half * 0.7, 10.22], [c + half * 0.7, 10.22], [c, 10.56]], 0, out + 0.22);
        for (const s of [-1, 1]) bracket(q, S, c + s * 1.55, 4.0, 4.72, 0, 0.5, 0.3);
      } },
  ],
  rows: plainRow([[5.72, 10.6, 6.0, 9.0], [10.6, 15.2, 11.75, 14.3], [15.2, 19.55, 16.1, 18.35], [19.55, 25.35, 20.5, 22.35]], { w: 1.25, sash: [2, 3], posts: 'pilasters', sill: true, frame: 0.16 }, [{ face: 'joints', course: 0.42, len: 60, deep: 0.02, head: 'gable', rise: 0.42, frieze: 0.24, out: 0.36, sill: false }, { face: 'joints', course: 0.42, len: 60, deep: 0.02, head: 'gable', rise: 0.42, frieze: 0.24, out: 0.36, apron: 'balusters' }, { face: 'joints', course: 0.42, len: 60, deep: 0.02, head: 'slab', frieze: 0.24, out: 0.32 }, { sill: false }]),
  members: [{ is: 'cornice', y: [19.4, 19.72], d: 0.22, under: 'teeth' }, { is: 'cornice', y: [23.4, 25.38], d: 1.0, under: 'none' }],
});

// ---------------------------------------------------------------- no. 5 to 7, Kärntnerringhof (Ringstraßen-Galerien, 1993): slabs of pale stone, square windows, tall panels of glass, columns of black marble at the gallery's door

const SLAB: Mat = '#cbc4b6', FRAME5: Mat = 'metal#2c2e30', MARBLE: Mat = 'metal#23272a';
/** axes of one side: glass panels and square windows; the panels go through every pair of storeys */
const grid5 = (list: Array<[number, number, 'g' | 'w']>): { x: number[]; glass: number[] } => { const x: number[] = [], glass: number[] = []; for (const [a, n, k] of list) for (let i = 0; i < n; i++) { if (k === 'g') glass.push(x.length); x.push(a + i * (k === 'g' ? 3.2 : 2.05)); } return { x, glass }; };
const side5 = (edges: number[], L: number, g: { x: number[]; glass: number[] }, shop: Array<[number, number, number, number]>, more: (q: Part, L: number) => void, skip: [number, number] | null = null) => {
  const n = Math.round((L - 1.6) / 1.03), slits = Array.from({ length: n }, (_, i) => 0.8 + ((i + 0.5) * (L - 1.6)) / n).filter((v) => !skip || v < skip[0] - 0.3 || v > skip[1] + 0.3), m = Math.round((L - 1.4) / 2.05), top = Array.from({ length: m }, (_, i) => 0.7 + ((i + 0.5) * (L - 1.4)) / m);
  const pair = (lo: number, hi: number) => ({ bays: Object.fromEntries(g.glass.map((k) => [k, { w: 2.7, lo, hi, sash: [3, 2] as [number, number] }])) });
  return { edges, L, x: g.x, bays: shop.map(([x, w, lo, hi], i) => ({ x, w, lo, hi, kind: (['fashion', 'home', 'shoes', 'gift', 'men', 'bags'] as const)[i % 6], n: Math.max(1, Math.round(w / 1.5)), doors: i % 3 === 1 && lo < 0.5 ? [0] : [], m: FRAME5, z: -0.55 })),
    rows: { 1: { at: slits.map((v) => v / L) }, 2: pair(11.0, 13.75), 3: pair(13.75, 16.3), 4: pair(17.4, 20.0), 5: pair(20.0, 22.5), 6: { at: top.map((v) => v / L) } },
    draw: (q: Part) => { for (const k of g.glass) for (const y of [13.6, 19.85]) q.box(FRAME5, g.x[k] - 1.35, g.x[k] + 1.35, y, y + 0.3, -0.28, -0.12); q.box('metal#83888a', 0, L, 26.05, 26.2, -0.3, 0.06, true); more(q, L); } };
};
const ring5 = grid5([[3.3, 3, 'g'], [13.2, 6, 'w'], [26.9, 3, 'g'], [36.9, 6, 'w']]), weiler5 = grid5([[1.9, 23, 'w']]), mahler5 = grid5([[1.9, 7, 'w'], [17.2, 3, 'g'], [27.2, 5, 'w'], [38.8, 3, 'g'], [48.8, 6, 'w']]);
const tall5 = (from: number, n: number, step: number): Array<[number, number, number, number]> => Array.from({ length: n }, (_, i) => [from + i * step, 2.75, i % 3 === 1 ? 0.05 : 0.45, 5.95]);
export const K5r7 = house({
  key: 'rk5', house: 'r151160', atticDepth: { 1: 0.32 }, photos: ['commons:Wien 01 Kärntner Ring a.jpg', 'pmx:886224ab'],
  top: 26.1, foot: 7.8, wall: SLAB, trim: SLAB, rough: SLAB, base: SLAB, sashes: FRAME5, ground: { course: 0.72, len: 1.5, deep: 0.02, from: 0, to: 7.8 },
  sides: [
    { ...side5([8, 7, 6], 48.8, ring5, tall5(2.6, 12, 3.97), (q) => { letters(q, '#33363a', 'RINGSTRASSEN-GALERIEN', 39.6, 7.0, 0.66, 0.06, 12.6, 0.1, false); }), names: [[43.9, 'CHILAI', 'restaurant']] },
    { ...side5([5, 4, 3, 2, 1], 49.13, weiler5, [...tall5(3.1, 3, 4.05), ...tall5(37.6, 3, 4.05)], (q) => {
      for (const x of [15.9, 33.2]) { q.pane({ x, w: 2.1, lo: 4.6, hi: 6.6 }, -0.55, FRAME5, 2, 2, 0.06); q.box(SLAB, x - 1.05, x + 1.05, 3.5, 4.6, -0.6, -0.002, true); q.shop('gift', x - 1.05, x + 1.05, 0.9, 3.5, -0.5, { frame: FRAME5 }); }
      // the gallery's door: a niche of two storeys with columns of black marble
      const [a, b] = [19.4, 29.7]; q.box('metal#3a3e40', a, b, -0.6, 8.6, -2.62, -2.5); for (let i = 0; i < 5; i++) { const l = a + 0.1 + (i * (b - a - 0.2)) / 5, r = l + (b - a - 0.2) / 5; q.pane({ x: (l + r) / 2, w: r - l - 0.08, lo: 3.5, hi: 8.2 }, -2.48, FRAME5, 2, 4, 0.06); if (i === 2 || i === 3) q.shop('fashion', l, r, 0.02, 3.3, -2.46, { frame: 'metal#a98f55', unit: [a, b], door: true }); else q.shop('gift', l, r, 0.5, 3.3, -2.46, { frame: FRAME5, unit: [a, b] }); } letters(q, '#c9b27a', 'GALERIEN', 25.8, 3.42, 0.3, -2.4, 3.4, 0.03, true);
      for (const x of [21.0, 28.1]) { q.lathe(MARBLE, [[0.62, -0.6], [0.62, 8.62]], x, -0.75, 18); q.detail(0.08, () => { for (let k = 0; k < 7; k++) q.limb('metal#8d9490', [x + 0.4 * Math.cos(k * 2.1 + x), 0.6 + k * 1.1, -0.75 + 0.5 * Math.abs(Math.sin(k * 2.1 + x)) + 0.12], [x + 0.35 * Math.cos(k * 2.1 + x + 0.9), 1.1 + k * 1.1, -0.75 + 0.5 * Math.abs(Math.sin(k * 2.1 + x + 0.9)) + 0.14], 0.012, 0.006, 3); }); }
      for (const [a1, b1] of [[13.5, 22.2], [26.8, 36.0]]) attic(q, a1, b1, 26.2, 29.3, { glass: true });
      letters(q, '#33363a', 'RINGSTRASSEN-GALERIEN', 8.3, 7.0, 0.66, 0.06, 12.4, 0.1, false);
    }), holes: [...[15.9, 33.2].map((x) => ({ x, w: 2.1, lo: 0.9, hi: 6.6, as: 'none' as const, open: true, ring: 0 })), { x: 24.55, w: 10.3, lo: -1, hi: 7.8, as: 'way' as const, ring: 0, deep: 2.6 }] },
    { ...side5([0], 61.45, mahler5, tall5(3.0, 15, 3.96), () => {}), names: [[61.4, 'TESTA ROSSA', 'cafe']] },
  ],
  rows: [{ y: [7.8, 10.35], lo: 8.1, hi: 10.0, w: 0.52, sash: [1, 1] }, { y: [10.35, 13.75], lo: 11.2, hi: 12.95 }, { y: [13.75, 16.85], lo: 14.35, hi: 16.1 }, { y: [16.85, 20.0], lo: 17.45, hi: 19.2 }, { y: [20.0, 23.1], lo: 20.55, hi: 22.3 }, { y: [23.1, 26.1], lo: 23.6, hi: 25.1 }].map((r) => ({ w: 1.2, frame: 0, sill: false, sash: [1, 1] as [number, number], face: 'joints' as const, course: 0.72, len: 1.5, deep: 0.02, ...r })) as FrontRow[],
  members: [],
});

// ---------------------------------------------------------------- no. 6: plain yellow front of the 1860s, straight hoods, an iron balcony on two consoles with heads

const CREAM6: Mat = '#d3cab2', CREAM6b: Mat = '#d9d1bb', X6 = even(1.5, 24.2, 9);
export const K6r = house({
  key: 'rk6', house: 'context-168', atticTrim: [0], photos: ['commons:Kaerntnerring6.jpg', 'pmx:86ed7f43', 'pmx:52a8b051', 'pmx:eb630115'],
  top: 21.95, foot: 4.65, wall: CREAM6, trim: CREAM6b, rough: CREAM6, base: '#dcd8ce', sashes: 'sash#4c423a', ground: { course: 0.62, len: 60, deep: 0.02, from: 0.5, to: 4.0, foot: [0.5, 0.06, '#b7a795'] },
  sides: [{
    edges: [16], L: 25.7, x: X6, names: [[7.7, '123 GOLD', 'jewelry'], [16.0, 'STEPANEK', 'men']],
    bays: [{ x: 2.6, w: 3.0, hi: 3.1, lo: 0.4, kind: 'watches', n: 2, m: 'metal#33373a' }, { x: 7.6, w: 4.6, hi: 3.95, lo: 0.08, kind: 'jewelry', n: 4, doors: [1], m: 'metal#33373a', board: '123 GOLD', bm: '#d9d6ce', ink: '#2a2c2e', bh: 0.8 }, { x: 18.2, w: 5.4, hi: 3.95, lo: 0.5, kind: 'men', n: 4, doors: [1], m: 'sash#46231d', board: 'STEPANEK', bm: '#dcd8cd', ink: '#5a4636', bh: 0.75 }, { x: 23.6, w: 2.6, hi: 3.0, lo: 0.5, kind: 'men', n: 2, m: 'sash#46231d' }],
    holes: [{ x: X6[4], w: 2.35, lo: -1, hi: 3.7, as: 'door', arch: false, rise: 0.75, m: 'sash#3b2320', light: 'glass', ring: 0.28, out: 0.08, deep: 0.35 }],
    draw: (q, L) => {
      const S = CREAM6b, c = X6[4], w = CREAM6; q.box(w, c - 1.75, c - 1.5, -0.6, 4.2, 0, 0.03); q.box(w, 0, L, 4.0, 4.4, 0, 0.04); steps(q, S, 0, L, 4.38, [[0.08, 0.1], [0.12, 0.2], [0.1, 0.28]]); for (const s of [-1, 1]) q.box('#aaa69d', c + s * 1.36 - 0.24, c + s * 1.36 + 0.24, -0.6, 0.55, 0, 0.3, true);
      for (const x of [15.7, 18.2, 20.7]) { q.limb('metal#8b8d8c', [x, 4.28, 0], [x, 4.05, 0.55], 0.025, 0.025, 5); q.box('metal#8b8d8c', x - 0.14, x + 0.14, 4.0, 4.12, 0.45, 0.68, true); }
      // balcony of the middle on two scrolls with heads
      for (const s of [-1, 1]) stamp(q, 'rk6 console', c + s * 1.3, 7.35, 0, (p) => { bracket(p, S, 0, 0.35, 1.95, 0, 0.95, 0.42); mask(p, S, 0, 0.5, 0.36, 0.42); p.lathe(S, [[0.02, -0.12], [0.14, 0.0], [0.24, 0.2], [0.26, 0.32], [0, 0.34]], 0, 0.2, 10); });
      q.box(S, c - 1.85, c + 1.85, 9.3, 9.42, 0, 1.1, true); q.box(S, c - 1.95, c + 1.95, 9.42, 9.6, 0, 1.22, true); railing(q, IRON, c - 1.85, c + 1.85, 9.6, 1.18, 1.0, true);
      for (const x of X6) { q.box(S, x - 0.98, x + 0.98, 13.35, 13.6, 0, 0.3, true); q.box('metal#7c8280', x - 1.0, x + 1.0, 13.6, 13.64, 0, 0.33, true); q.box(S, x - 0.94, x + 0.94, 17.35, 17.55, 0, 0.26, true); for (const s of [-0.55, 0.55]) q.box(S, x + s - 0.12, x + s + 0.12, 14.28, 14.44, 0, 0.13); }
      blocks(q, S, 0, L, 20.75, 20.93, 0.16, 0.2, 0.12); for (const v of even(0.7, L - 0.7, 18)) mask(q, S, v, 21.62, 0.62, 0.16);
      // attic of sheet metal over the eaves, where the roof model has its wall
      eaves(q, L, 21.98, 0.55, 0.5, -0.4, 'metal#7f8684'); attic(q, 9.0, 16.55, 22.0, 27.9);
    },
  }],
  rows: plainRow([[4.65, 8.95, 5.5, 7.75], [8.95, 13.9, 9.75, 12.45], [13.9, 18.1, 14.62, 16.75], [18.1, 21.95, 18.55, 20.0]], { w: 1.2, frame: 0.16, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.72, len: 1.5, deep: 0.025, frame: 0.14 }, {}, { sill: true }, { frame: 0.14, bays: Object.fromEntries(X6.map((_, i) => [i, { arch: true, w: 1.05 }])) }]),
  members: [{ is: 'cornice', y: [8.75, 9.08], d: 0.24, under: 'none' }, { is: 'belt', y: [9.55, 9.72], d: 0.12 }, { is: 'cornice', y: [17.95, 18.35], d: 0.26, under: 'none' }, { is: 'cornice', y: [20.95, 22.0], d: 0.66, under: 'none' }],
});

import type { Pt2 } from '../../../types';
import { Part, type V3 } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf } from '../../heroes/ringOrnament';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { base, none, placed, share } from './ringKit';
import { bayWalls, column, deck, deep, eaves, ionicCap, parapet, pier, round, stoneBalcony, window, type Dress } from './textilKit';
import { smoothRing } from './werdertorgasseA';

/** Werdertorgasse 15: orange plaster between grey stone, a gate at either end, a bay with fluted columns on the left and a balcony on the right. */
const S = 'werdertor', flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2];
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };

const L = 23.56, X = [2.37, 6.03, 8.92, 11.78, 14.64, 17.53, 21.19], G = [X[0], X[6]], PAIR = 0.7;
const C = { wall: '#b69a83', trim: '#a5a194', low: '#a9a28e', shade: '#7f7b6e', sash: 'sash#352a22', door: 'sash#2b211b', iron: 'iron#2c2e2f', soot: '#8f8b7e' };
const W2: Dress = { h: 0.605, lo: 10.98, hi: 13.5, f: [0.1, 0.06], pier: { w: 0.38, d: 0.13, cap: 'ionic', foot: 0.14 }, ap: { y: 10.0, as: 'bal', d: 0.12 }, top: 14.42, out: 0.36 };
const W3: Dress = { h: 0.555, lo: 15.62, hi: 17.74, f: [0.1, 0.05], pier: { w: 0.32, d: 0.11, cap: 'leaves', foot: 0.12 }, top: 18.78, out: 0.38, rise: 0.4 };
const W4: Dress = { h: 0.515, lo: 19.9, hi: 22.1, f: [0.24, 0.07], top: 22.86, out: 0.3 };
const wide2: Dress = { ...W2, h: 0.95, ap: undefined }, wide3: Dress = { ...W3, h: 0.96, rise: 0.5 };

/** gate with a round arch between two columns that carry an entablature */
const gate15 = (q: Part, x: number, open: boolean): void => at(q, x, 0, (t) => {
  const m = C.trim, r = 1.18, y = 3.42, z = open ? -2.2 : -0.45; smoothRing(t, m, 0, y, r, 0.3, 3.5, 0.08); t.detail(0.09, () => { for (const s of [-1, 1]) { t.arc(m, s * 1.2, 4.6, 0.14, 0.2, 0, 0.05, 0, Math.PI * 2, 12); } });
  for (const s of [-1, 1]) { t.box(m, s * 1.33 - 0.15, s * 1.33 + 0.15, 0.55, 3.24, 0, 0.09); t.box(m, s * 1.33 - 0.19, s * 1.33 + 0.19, 3.24, 3.44, -0.3, 0.17); t.box(m, s * 1.33 - 0.17, s * 1.33 + 0.17, 3.1, 3.16, -0.02, 0.13); t.box(m, s * 1.33 - 0.17, s * 1.33 + 0.17, -0.8, 0.55, -0.02, 0.14); }
  // the columns stand half free on pedestals
  for (const s of [-1, 1]) { const c = s * 1.76; t.box(m, c - 0.34, c + 0.34, -0.9, 0.42, 0, 0.62); t.box(m, c - 0.3, c + 0.3, 0.42, 0.92, 0, 0.58); t.box(m, c - 0.34, c + 0.34, 0.92, 1.02, 0, 0.62); t.curve(() => t.lathe(m, [[0.31, 1.02], [0.32, 1.1], [0.26, 1.16], [0.25, 1.24], [0.215, 4.72], [0.24, 4.76]], c, 0.29, 12, -Math.PI * 0.62, Math.PI * 0.62)); at(t, c, 0.08, (u) => { ionicCap(u, m, 0, 5.1, 0.44, 0.42); }); }
  scroll(t, m, 0, 4.58, 5.06, 0.06, 0.2, 0.22);
  round(t, m, [[-2.04, 0], [-2.04, 0.5], [2.04, 0.5], [2.04, 0]], 5.1, 5.24, 0.04); t.box(m, -2.04, 2.04, 5.1, 5.98, 0, 0.5); round(t, m, [[-2.04, 0], [-2.04, 0.5], [2.04, 0.5], [2.04, 0]], 5.4, 5.5, 0.05); round(t, m, [[-2.04, 0], [-2.04, 0.5], [2.04, 0.5], [2.04, 0]], 5.92, 6.34, 0.3, true);
  // plinth of the storey above, set back
  t.box(m, -2.0, 2.0, 6.3, 6.72, 0, 0.3); t.box(m, -2.05, 2.05, 6.64, 6.74, 0, 0.35);
  const back = -0.42; t.pane({ x: 0, w: r * 2, lo: 3.2, hi: y + r, arch: true }, back, C.door, 1, 0, 0.1, '#272b2a'); t.detail(0.03, () => { for (let k = 1; k < 12; k++) { const a = (k / 12) * Math.PI; t.limb(C.iron, [Math.cos(a) * 0.2, y + Math.sin(a) * 0.2, back + 0.05], [Math.cos(a) * 0.85, y + Math.sin(a) * 0.85, back + 0.05], 0.012, 0.012, 4); } t.arc(C.iron, 0, y, 0.83, 0.87, back + 0.03, back + 0.07, 0, Math.PI, 14); t.arc(C.iron, 0, y, 0.17, 0.21, back + 0.03, back + 0.07, 0, Math.PI, 8); });
  if (open) { // a drive into the yard with its shutter half down
    for (const s of [-1, 1]) { const o: V3[] = [[s * r, -0.8, -0.3], [s * r, -0.8, z], [s * r, 3.3, z], [s * r, 3.3, -0.3]]; t.quad('#6f6c63', ...((s < 0 ? o : o.reverse()) as [V3, V3, V3, V3]), 0.7); } t.quad('#5b5850', [-r, 2.2, z], [r, 2.2, z], [r, 2.2, -0.3], [-r, 2.2, -0.3], 0.6); t.box('#1f1e1c', -r, r, -0.8, 3.3, z - 0.05, z); t.box('#6b6962', -r, r, -1, -0.08, z, 0.1);
    t.box(C.door, -r, r, 1.98, 2.42, back - 0.04, back + 0.06); for (let k = 0; k < 10; k++) t.box('#4d463f', -r, r, 2.44 + k * 0.078, 2.5 + k * 0.078, back - 0.03, back + 0.03); return; }
  t.box(C.door, -r, r, -0.8, 3.3, back - 0.05, back); t.box(C.door, -r, r, 3.14, 3.36, back, back + 0.14); t.box(C.door, -r, r, 2.84, 2.96, back, back + 0.08); t.box(C.door, -0.08, 0.08, -0.05, 2.84, back, back + 0.11); t.box(m, -r, r, -1, -0.05, back - 0.05, 0.12);
  for (const s of [-1, 1]) for (const [a, b] of [[0.08, 0.32], [0.42, 1.1], [1.2, 1.6], [1.7, 2.4], [2.5, 2.78]]) { panel(t, C.door, s * 0.63 - 0.44, s * 0.63 + 0.44, a, b, back, 0.09, 0.06); if (b - a > 0.5) panel(t, C.door, s * 0.63 - 0.28, s * 0.63 + 0.28, a + 0.16, b - 0.16, back, 0.05, 0.035); } for (const s of [-1, 1]) t.box('metal#8c6a45', s * 0.17 - 0.03, s * 0.17 + 0.03, 1.02, 1.42, back + 0.1, back + 0.18);
  t.box('#23262a', -0.22, 0.22, 4.2, 4.56, back + 0.12, back + 0.15); t.text('#d9d6cc', '15', 0, 4.32, 0.2, back + 0.152, 0.003);
});
/** two windows between pillars over a gate; brackets under the bay or the balcony */
const loggia = (q: Part, x: number): void => at(q, x, 0, (t) => {
  const m = C.trim; for (const s of [-1, 1]) { pier(t, m, s * 1.76, 0.42, 6.74, 9.42, 0.2, 'plain', { foot: 0.14 }); pier(t, m, s * 1.3, 0.36, 6.74, 8.7, 0.3, 'plain', { foot: 0.14 }); t.box(C.shade, s * 1.53 - 0.06, s * 1.53 + 0.06, 6.8, 9.4, 0, 0.012); }
  pier(t, m, 0, 0.42, 6.74, 8.7, 0.3, 'plain', { foot: 0.14 }); t.box(m, -1.5, 1.5, 9.0, 9.46, 0, 0.05);
});
/** bay on three brackets with fluted columns at its corners and in the middle, a balcony on its top */
const bay15 = (q: Part): void => at(q, G[0], 0, (t) => {
  const m = C.trim, h = 1.52, d = 1.02, o: Pt2[] = [[-h, 0], [-h, d], [h, d], [h, 0]], b = 0.36, i: Pt2[] = [[-h + b, 0], [-h + b, d - 0.32], [h - b, d - 0.32], [h - b, 0]];
  for (const x of [-1.3, 0, 1.3]) { scroll(t, m, x, 8.42, 9.62, 0.1, 0.86, 0.36); t.box(m, x - 0.21, x + 0.21, 9.24, 9.58, 0.1, 0.9); t.detail(0.1, () => { panel(t, m, x - 0.14, x + 0.14, 9.3, 9.52, 0.9, 0.03, 0.02); leaf(t, m, [x, 8.5], [x, 9.15], 0.32, 0.55, 0.2, 0, true); leaf(t, m, [x, 8.5], [x, 8.1], 0.28, 0.3, 0.1, 0, true); }); }
  t.quad(C.shade, [-h - 0.1, 9.58, 0], [h + 0.1, 9.58, 0], [h + 0.1, 9.58, d + 0.1], [-h - 0.1, 9.58, d + 0.1], 0.7); round(t, m, o, 9.56, 10.02, 0.28);
  // parapet with pedestals under the columns
  bayWalls(t, o, { y0: 9.98, y1: 10.1, wall: m, trim: m, holes: () => [] }); for (const x of [-h + 0.24, 0, h - 0.24]) { t.box(m, x - 0.24, x + 0.24, 10.06, 11.02, d - 0.48, d); t.box(m, x - 0.28, x + 0.28, 11.02, 11.14, d - 0.5, d + 0.05); } for (const s of [-1, 1]) at(t, s * 0.76, 0, (u) => parapet(u, m, -0.52, 0.52, 10.08, 11.1, d - 0.06, 0.2)); for (const s of [-1, 1] as const) { t.box(m, s * h - (s > 0 ? 0.2 : 0), s * h + (s > 0 ? 0 : 0.2), 10.06, 11.1, 0, d - 0.4); }
  bayWalls(t, i, { y0: 10.0, y1: 14.0, wall: m, trim: m, holes: (k, l): Hole[] => (k === 1 ? [-0.6, 0.6].map((x) => ({ x: x + l / 2, w: 0.96, lo: 11.06, hi: 13.72, arch: false, as: 'sash' as const, m: C.sash, ring: 0 })) : [{ x: l / 2, w: 0.36, lo: 11.06, hi: 13.72, arch: false, as: 'sash', m: C.sash, ring: 0 }]) });
  for (const x of [-h + 0.24, 0, h - 0.24]) column(t, m, C.shade, x, d - 0.22, 0.17, 11.14, 13.86); for (const s of [-1, 1]) { at(t, s * (h + 0.14), 0, (u) => pier(u, m, 0, 0.28, 10.98, 13.86, 0.14, 'ionic', { foot: 0.14 })); t.box(m, s * (h + 0.14) - 0.2, s * (h + 0.14) + 0.2, 10.0, 10.98, 0, 0.18); }
  bayWalls(t, [[-h + 0.02, 0], [-h + 0.02, d - 0.02], [h - 0.02, d - 0.02], [h - 0.02, 0]], { y0: 13.86, y1: 14.6, wall: m, trim: m, holes: () => [] }); t.quad(C.shade, [-h, 13.86, 0], [h, 13.86, 0], [h, 13.86, d - 0.02], [-h, 13.86, d - 0.02], 0.75); round(t, m, o, 14.02, 14.1, 0.03); round(t, m, o, 14.44, 14.86, 0.32); deck(t, m, o, 14.88, true);
  for (const x of [-h + 0.2, 0, h - 0.2]) { t.box(m, x - 0.2, x + 0.2, 14.86, 15.52, d - 0.4, d); t.box(m, x - 0.24, x + 0.24, 15.52, 15.6, d - 0.44, d + 0.04); } for (const s of [-1, 1]) { at(t, s * 0.76, 0, (u) => parapet(u, m, -0.56, 0.56, 14.86, 15.58, d - 0.08, 0.2)); t.box(m, s * (h - 0.1) - 0.1, s * (h - 0.1) + 0.1, 14.86, 15.56, 0, d - 0.4); }
  t.box(C.iron, -h, h, 15.97, 16.0, d - 0.16, d - 0.12); t.detail(0.03, () => { for (let k = 0; k <= 22; k++) { const x = -h + (k * 2 * h) / 22; t.box(C.iron, x - 0.008, x + 0.008, 15.6, 15.98, d - 0.15, d - 0.13); if (k < 22) t.arc(C.iron, x + h / 22, 15.79, 0.045, 0.062, d - 0.15, d - 0.13, 0, Math.PI * 2, 8); } });
});
const REC: [number, number][] = [[5.05, 7.05], [7.95, 9.95], [10.73, 13.1], [13.7, 15.62], [16.62, 18.54]];
const no15 = base([{ a: 0, b: L, top: 6.1, wall: C.low, trim: C.trim, course: 0, holes: [...G.map((x): Hole => ({ x, w: 2.36, lo: -0.9, hi: 4.6, arch: true, as: 'none', open: true, ring: 0 })), ...REC.map(([a, b], k): Hole => ({ x: (a + b) / 2, w: b - a, lo: k ? 0.62 : 0, hi: 4.75, arch: false, as: 'none', open: true, ring: 0 }))] }], (q) => {
  const m = C.trim; deep(q, C.low, 0, L, 0.05); G.forEach((x, k) => { gate15(q, x, k === 1); loggia(q, x); });
  // smooth ground floor: sunk fields with the panes deeper in them, blinds down in the two right ones
  REC.forEach(([a, b], k) => { const w = b - a, e = 0.17, lo = k ? 0.82 : 0.04, hi = 4.32, z = -0.1; at(q, a, 0, (t) => {
    t.wall(C.low, 0, w, k ? 0.62 : 0, 4.75, [{ x: w / 2, w: w - 2 * e, lo, hi, arch: false }], z, 0.25); if (k) t.box(m, 0.06, w - 0.06, 0.74, 0.82, -0.36, 0.04);
    if (k < 3) { const v = k ? 3.34 : 2.4, i = 'sash#26282a'; t.box(i, e, w - e, v - 0.05, v + 0.05, -0.34, -0.26); if (!k) { t.box(i, w * 0.55 - 0.04, w * 0.55 + 0.04, 0, v, -0.34, -0.26); t.box('metal#a9aaa6', w * 0.55 + 0.1, w * 0.55 + 0.13, 0.9, 2.0, -0.26, -0.2); } }
    else { t.box('#55534d', e, w - e, lo, hi, -0.37, -0.34); for (let j = 0; j < 34; j++) { const y = lo + 0.02 + j * 0.102; if (Math.abs(y - 3.4) > 0.08) t.quad(j % 2 ? '#8f8e89' : '#87867f', [e + 0.02, y, -0.27], [w - e - 0.02, y, -0.27], [w - e - 0.02, y + 0.095, -0.32], [e + 0.02, y + 0.095, -0.32]); } t.box('#9c9b95', e, w - e, 3.33, 3.5, -0.36, -0.24); t.box('#77756f', w / 2 - 0.01, w / 2 + 0.01, lo, hi, -0.27, -0.26); } });
    if (k < 3) q.shop('generic', a + e, b - e, lo, hi, -0.32, { frame: '#26282a', door: !k, seed: 61 + k, unit: [5.0, 13.2] }); });
  q.run([[0, 0], [L, 0]], [[0, 5.98], [0.04, 6.0], [0.06, 6.08], [0.14, 6.16], [0.16, 6.28], [0, 6.32]], m);
  // first floor: plain frames between the blocks
  for (const x of X.slice(1, 6)) { panel(q, m, x - 0.74, x + 0.74, 6.68, 9.2, 0, 0.14, 0.05); q.box(m, x - 0.78, x + 0.78, 6.58, 6.68, 0, 0.12); }
  const belt = (a: number, b: number): void => { round(q, m, [[a, 0], [b, 0]], 9.62, 10.0, 0.36); q.detail(0.08, () => { const n = Math.round((b - a) / 0.3); for (let k = 0; k < n; k++) { const x = a + ((k + 0.5) * (b - a)) / n; q.box(m, x - 0.075, x + 0.075, 9.5, 9.66, 0, 0.2); } }); q.box(m, a, b, 10.0, 10.12, 0, 0.12); q.box(m, a, b, 10.12, 10.86, 0, 0.05); q.box(m, a, b, 10.86, 10.98, 0, 0.1); };
  belt(0, G[0] - 1.76); belt(G[0] + 1.76, G[1] - 1.55); belt(G[1] + 1.55, L);
  for (const x of X.slice(1, 6)) { window(q, m, x, W2); for (const s of [-1, 1]) q.box(m, x + s * 0.93 - 0.24, x + s * 0.93 + 0.24, 10.02, 10.96, 0, 0.16); q.box(m, x - 1.06, x + 1.06, 14.44, 15.46, 0, 0.09); for (const s of [-1, 1]) q.box(m, x + s * 0.84 - 0.2, x + s * 0.84 + 0.2, 14.44, 15.46, 0, 0.14); q.box(m, x - 1.12, x + 1.12, 15.46, 15.62, 0, 0.18); window(q, m, x, W3); } window(q, m, G[1], wide2); q.box(m, G[1] - 1.4, G[1] + 1.4, 14.44, 15.46, 0, 0.09); q.box(m, G[1] - 1.46, G[1] + 1.46, 15.46, 15.62, 0, 0.18); for (const x of G) window(q, m, x, wide3);
  bay15(q);
  // balcony on three flat brackets
  stoneBalcony(q, m, G[1] - 1.6, G[1] + 1.6, 9.98, 1.02, [], { posts: [G[1]], h: 0.98, shade: C.shade }); for (const x of [-1.3, 0, 1.3]) at(q, G[1] + x, 0, (t) => { t.on([-0.17, 0], [-0.17, 0.9], () => undefined); t.box(m, -0.17, 0.17, 9.4, 9.64, 0, 0.92); t.detail(0.06, () => { for (const u of [-0.1, 0, 0.1]) t.box(C.shade, u - 0.015, u + 0.015, 9.44, 9.6, 0.92, 0.925); }); scroll(t, m, 0, 8.7, 9.42, 0, 0.42, 0.34); t.box(m, -0.21, 0.21, 9.36, 9.42, 0, 0.6); });
  for (const [x, r, h] of [[-1.15, 0.26, 0.5], [-0.3, 0.36, 1.0], [0.85, 0.24, 0.45]]) at(q, G[1] + x, 0.62, (t) => { t.box('#6f4a38', -0.2, 0.2, 10.0, 10.55, -0.15, 0.15); t.detail(0.12, () => { for (let k = 0; k < 14; k++) { const a = k * 2.4, y = 10.55 + (k / 14) * h, w = r * (1 - k / 18); t.quad(k % 2 ? '#3f4a35' : '#4c5840', [0, y, 0], [Math.cos(a) * w, y - 0.05, Math.sin(a) * w], [Math.cos(a + 0.7) * w * 1.1, y + 0.2, Math.sin(a + 0.7) * w * 1.1], [0, y + 0.35, 0]); t.quad(k % 2 ? '#3f4a35' : '#4c5840', [0, y + 0.35, 0], [Math.cos(a + 0.7) * w * 1.1, y + 0.2, Math.sin(a + 0.7) * w * 1.1], [Math.cos(a) * w, y - 0.05, Math.sin(a) * w], [0, y, 0]); } }); });
  round(q, m, [[0, 0], [L, 0]], 19.56, 19.88, 0.16); for (const x of X) window(q, m, x, W4);
  // eaves on brackets with leaves
  const p: Pt2[] = [[-0.02, -0.4], [-0.02, 0], [L + 0.02, 0], [L + 0.02, -0.4]]; eaves(q, m, p, { teeth: [23.02, 23.24], con: [23.36, 23.84], top: 24.4 }, 1.05, 0.76);
});
const own = share([G[0] - PAIR, G[0] + PAIR, ...X.slice(1, 6), G[1] - PAIR, G[1] + PAIR], L), pairs = Object.fromEntries([0, 1, 7, 8].map((k) => [String(k), { w: 0.84, lo: 6.74, hi: 8.96 }]));
const N15: FrontPlan = {
  house: 'context-2012', photos: ['commons:Werdertorgasse 15.jpg'], shop: -1, open: true, top: 24.31, wall: C.wall, trim: C.trim, rough: C.trim, sashes: C.sash, lines: [{ edges: [10], at: share(X, L) }],
  rows: [none, { ...flat, y: [6.1, 9.64], at: own, bays: pairs, lo: 6.68, hi: 9.06, w: 1.2, sash: two, wall: C.trim, face: 'rough', course: 0.4, len: 0.98, deep: 0.06 }, { ...flat, y: [9.64, 14.9], lo: 10.98, hi: 13.5, w: 1.21, sash: two, bays: { '0': null, '6': { w: 1.9 } } }, { ...flat, y: [14.9, 19.6], lo: 15.62, hi: 17.74, w: 1.11, sash: two, bays: { '0': { w: 1.92 }, '6': { w: 1.92 } } }, { ...flat, y: [19.6, 24.31], lo: 19.9, hi: 22.1, w: 1.03, sash: two }],
  members: [...placed(S, [['No15', 0]])],
};
export const frontsC: FrontPlan[] = [N15];
export const werdertorC: Pieces = { werdertorNo15: no15 };

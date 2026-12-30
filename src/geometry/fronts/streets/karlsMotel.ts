import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { field, IRON, steps } from './ringPieces';
import { house, pipe } from './viertelKit';

/** Friedrichstraße 4, Elisabethstraße 3: smooth grey house of about 1912, two bays with three lights each, a storey of deep arches behind a long iron balcony, wide arches on the ground. After photographs of Commons, see photos.md. */

const W: Mat = '#c4c6c9', S: Mat = '#cbcccd', T: Mat = '#d3d5d6', F: Mat = 'sash#e9eae9', G: Mat = '#8f8b83', DARK: Mat = 'sash#23292b', AQUA: Mat = '#3fb4c0', TOP = 26.8;
const FL: Array<[number, number]> = [[10.24, 13.2], [15.05, 17.3], [19.07, 21.16]], HALF = 1.85, FACE = 0.8, OUT = 0.9;
const plan = (c: number, d = 0): Pt2[] => [[c - HALF - d * 0.5, 0], [c - FACE - d * 0.45, OUT + d], [c + FACE + d * 0.45, OUT + d], [c + HALF + d * 0.5, 0]];
/** upright iron bars in pairs with a small ring between them */
const bars = (q: Part, x0: number, x1: number, y: number, z = 0, h = 0.98): void => {
  for (const v of [0.08, h]) q.box(IRON, x0, x1, y + v - 0.02, y + v + 0.02, z - 0.02, z + 0.02); q.box(IRON, x0, x1, y + h - 0.16, y + h - 0.13, z - 0.012, z + 0.012);
  q.detail(0.05, () => { const n = Math.max(1, Math.round((x1 - x0) / 0.36)), u = (x1 - x0) / n; for (let k = 0; k <= n; k++) for (const s of k === 0 ? [1] : k === n ? [-1] : [-1, 1]) q.box(IRON, x0 + k * u + s * 0.05 - 0.009, x0 + k * u + s * 0.05 + 0.009, y + 0.08, y + h - 0.14, z - 0.009, z + 0.009); for (let k = 0; k < n; k++) q.box(IRON, x0 + (k + 0.5) * u - 0.008, x0 + (k + 0.5) * u + 0.008, y + 0.08, y + h, z - 0.008, z + 0.008); });
};
/** two flat curls that swing up to the middle, under a window */
const curls = (q: Part, x: number, y: number, w: number): void => q.detail(0.06, () => { for (const s of [-1, 1]) { q.arc(T, x + s * w * 0.62, y + 0.24, 0.24, 0.29, 0, 0.035, s < 0 ? Math.PI * 1.1 : Math.PI * 1.5, s < 0 ? Math.PI * 1.5 : Math.PI * 1.9, 5); q.arc(T, x + s * w * 0.28, y - 0.12, 0.2, 0.25, 0, 0.035, Math.PI * (s < 0 ? 0.42 : 0.1), Math.PI * (s < 0 ? 0.9 : 0.58), 5); q.box(T, x + s * w * 0.45 - 0.09, x + s * w * 0.45 + 0.09, y - 0.02, y + 0.03, 0, 0.03); } });
/** outline of a shield in thin relief on the mezzanine */
const shield = (q: Part, x: number, w: number): void => q.detail(0.06, () => { const h = w / 2, y0 = 7.35, y1 = 9.1; for (const s of [-1, 1]) { const v = x + s * h; q.box(T, v - 0.025, v + 0.025, y0 + 0.5, y1 - 0.42, 0, 0.04); q.arc(T, v - s * 0.02, y1 - 0.24, 0.12, 0.17, 0, 0.05, 0, Math.PI * 2, 8); q.arc(T, v - s * 0.24, y0 + 0.5, 0.2, 0.25, 0, 0.04, s > 0 ? -Math.PI / 2 : Math.PI, s > 0 ? 0 : Math.PI * 1.5, 5); q.box(T, x + s * 0.02, v - s * 0.24, y0 + 0.25, y0 + 0.3, 0, 0.04); } q.box(T, x - h + 0.1, x + h - 0.1, y1 - 0.02, y1 + 0.03, 0, 0.04); });
/** the bay: three lights over three storeys on a rounded foot */
const bayOn = (q: Part, c: number, seed: number): void => {
  const P = plan(c); for (let i = 0; i < 3; i++) q.on(P[i], P[i + 1], (p, l) => {
    const w = i === 1 ? 0.92 : 0.8, wins = FL.map(([lo, hi]) => ({ x: l / 2, w, lo, hi })); p.wall(W, 0, l, 9.94, 21.72, wins, 0, 0.16); for (const o of wins) p.casement(o, -0.13, F, 2, 3); veil(p, [l / 2], FL.map(([a, b]) => [a, b, w]), seed + i);
    for (const x of [0.1, l - 0.1]) p.box(S, x - 0.08, x + 0.08, 9.94, 21.5, 0, 0.05); for (const [lo] of FL.slice(1)) { p.box(S, 0, l, lo - 0.14, lo, 0, 0.12, true); field(p, S, 0.26, l - 0.26, lo - 1.5, lo - 0.3, 0.03, 0.05); p.arc(T, l / 2, lo - 0.9, 0.22, 0.3, 0, 0.05, 0, Math.PI * 2, 10); p.detail(0.1, () => { p.ball(T, [l / 2, lo - 0.9, 0.02], [0.12, 0.12, 0.06], 6); for (const s of [-1, 1]) p.arc(T, l / 2 + s * 0.02, lo - 0.9, 0.36, 0.41, 0, 0.04, s < 0 ? 2.3 : -0.85, s < 0 ? 4 : 0.85, 4); }); } for (const [lo] of FL) bars(p, l / 2 - w / 2, l / 2 + w / 2, lo - 0.02, 0.03, 0.24);
  });
  // foot: three rounded steps back to the wall
  const foot: Pt2[] = [[-0.9, 8.98], [-0.62, 9.02], [-0.32, 9.18], [-0.08, 9.45], [0.06, 9.66], [0.1, 9.78], [0.1, 9.92], [0, 9.96]]; q.run(P, foot.map(([d, y]): Pt2 => [Math.max(d, -0.7), y]), S);
};
/** slab and railing along a line of corners */
const walk = (q: Part, P: Pt2[], y: number, under = S): void => { q.run(P, [[-0.74, y - 0.42], [-0.3, y - 0.36], [-0.12, y - 0.2], [-0.02, y - 0.16], [0, y - 0.03], [0, y]], under); for (let i = 1; i < P.length; i++) if (P[i][0] > P[i - 1][0]) q.quad('#a7a9ab', [P[i - 1][0], y, P[i - 1][1]], [P[i][0], y, P[i][1]], [P[i][0], y, 0], [P[i - 1][0], y, 0]); };
const fence = (q: Part, P: Pt2[], y: number): void => { for (let i = 1; i < P.length; i++) q.on(P[i - 1], P[i], (p, l) => { bars(p, 0, l, y); for (const x of [0, l]) p.box(IRON, x - 0.02, x + 0.02, y, y + 1.04, -0.02, 0.02); }); };
/** flat frame round a window, ledge on two small feet */
const dress = (q: Part, x: number, h: number, i: number): void => {
  const [lo, hi] = FL[i]; for (const s of [-1, 1]) { q.box(S, x + s * (h + 0.09) - 0.05, x + s * (h + 0.09) + 0.05, lo, hi + 0.14, 0, 0.05); q.box(S, x + s * (h + 0.4) - 0.035, x + s * (h + 0.4) + 0.035, lo - 0.5, hi + 0.42, 0, 0.03); } q.box(S, x - h - 0.04, x + h + 0.04, hi + 0.04, hi + 0.14, 0, 0.05); q.box(S, x - h - 0.43, x + h + 0.43, hi + 0.42, hi + 0.49, 0, 0.04, true);
  if (i) { q.box(S, x - h - 0.24, x + h + 0.24, lo - 0.16, lo, 0, 0.2, true); q.box(S, x - h - 0.14, x + h + 0.14, lo - 0.26, lo - 0.16, 0, 0.1); curls(q, x, lo - 0.95, h * 1.5); bars(q, x - h, x + h, lo, 0.03, 0.24); }
};
/** wide deep band round the arches of the top floor */
const hood = (q: Part, x: number, h: number, crown: number): void => { const y = crown - h, r = h + 0.4; q.arc(S, x, y, r - 0.03, r + 0.07, 0, 0.07, 0, Math.PI, 16); q.arc('#aeb0b3', x, y, h, r - 0.03, 0, 0.012, 0, Math.PI, 16); for (const s of [-1, 1]) q.box(S, x + s * (r + 0.02) - 0.05, x + s * (r + 0.02) + 0.05, y - 0.62, y, 0, 0.07); };
/** row of ten windows in the roof under a flat ledge */
const loft = (q: Part, x0: number, x1: number, y0: number, y1: number, z: number, n: number): void => {
  const u = (x1 - x0 - 1.1) / n, wins = Array.from({ length: n }, (_, k) => ({ x: x0 + 0.55 + (k + 0.5) * u, w: 0.86, lo: y0 + 0.62, hi: y1 - 0.72 })), g = new Part();
  g.wall(W, x0, x1, y0, y1, wins, 0, 0.18); for (const o of wins) { g.casement(o, -0.14, F, 2, 3); g.box(S, o.x - 0.52, o.x + 0.52, o.lo - 0.1, o.lo, 0, 0.1, true); } for (const x of [x0, x1]) g.on(x === x0 ? [x, -3.4] : [x, 0], x === x0 ? [x, 0] : [x, -3.4], (p, l) => p.flat(W, 0, l, y0, y1, 0));
  g.box(S, x0 - 0.06, x1 + 0.06, y0 + 0.36, y0 + 0.5, 0, 0.14, true); steps(g, S, x0 - 0.15, x1 + 0.15, y1 - 0.26, [[0.12, 0.16], [0.14, 0.32]]); g.quad('metal#5d6366', [x0 - 0.15, y1, 0.32], [x1 + 0.15, y1, 0.32], [x1 + 0.15, y1 + 0.35, -3.6], [x0 - 0.15, y1 + 0.35, -3.6]); q.add(g, 0, 0, z);
};
const oval = (cx: number, cy: number, a: number, b: number, tilt: number, n = 26): Pt2[] => Array.from({ length: n }, (_, k) => { const t = (k / n) * Math.PI * 2, x = Math.cos(t) * a, y = Math.sin(t) * b; return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]; });
const hollow = (q: Part, m: Mat, o: Pt2[], i: Pt2[], z0: number, z1: number): void => { const at = (p: Pt2, z: number): V3 => [p[0], p[1], z]; for (let k = 0; k < o.length; k++) { const n = (k + 1) % o.length; q.quad(m, at(o[k], z1), at(o[n], z1), at(i[n], z1), at(i[k], z1)); q.quad(m, at(o[k], z0), at(o[n], z0), at(o[n], z1), at(o[k], z1)); q.quad(m, at(i[n], z0), at(i[k], z0), at(i[k], z1), at(i[n], z1)); q.quad(m, at(o[n], z0), at(o[k], z0), at(i[k], z0), at(i[n], z0)); } };
/** the sign on the roof: white letters, a turquoise ring with a slanting one */
const sign = (q: Part, c: number, y: number, z: number, k = 1): void => {
  const g = new Part(); letters(g, '#e4e6e7', 'MOTEL', -2.85, 0.62, 0.95, 0, 3.2, 0.2, false); letters(g, '#e4e6e7', 'ONE', 2.45, 0.62, 0.95, 0, 2.3, 0.2, false); hollow(g, AQUA, oval(0.22, 0.62, 1.12, 0.64, 0.24), oval(0.22, 0.62, 0.9, 0.44, 0.24), 0, 0.22); g.prism(AQUA, [[0.1, 0.24], [0.28, 0.24], [0.44, 0.98], [0.3, 0.98], [0.06, 0.84], [0.05, 0.72], [0.19, 0.76]], 0, 0.2);
  g.box('metal#7d8488', -4.6, 3.7, 0.02, 0.1, -0.08, 0); for (const x of [-3.9, -1.4, 1.2, 3.2]) { g.box('metal#7d8488', x - 0.05, x + 0.05, -0.75, 1.0, -0.1, -0.02); g.limb('metal#7d8488', [x, 0.7, -0.1], [x, -0.6, -1.1], 0.035, 0.035, 4); } q.add(g, c, y, z, 0, k);
};
const L3 = 25.58, L0 = 25.5, X: number[] = [2.5, 5.65, 7.95, 11.15, 14.43, 17.63, 19.93, 23.08], BAYS = [6.8, 18.78], BIG = [0, 3, 4, 7];
const X0: number[] = [2.4, 5.45, 7.35, 9.25, 12.75, 16.25, 18.15, 20.05, 23.1], BAY0 = [7.35, 18.15];
const long = (z: number, more: number): Pt2[] => [[0.02, z], [BAYS[0] - HALF - 0.25, z], ...plan(BAYS[0], more).slice(1, 3), [BAYS[0] + HALF + 0.25, z], [BAYS[1] - HALF - 0.25, z], ...plan(BAYS[1], more).slice(1, 3), [BAYS[1] + HALF + 0.25, z], [L3 - 0.02, z]];
const arch = (x: number, w: number, hi: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.12, hi, arch: true, as: 'glazed', kind: 'restaurant', m: DARK, ring: 0, cols: 2, rows: 2, wedge: 0, deep: 0.4, ...o });
/** band round the arches and rough stone between them up to the springing */
const arcade = (q: Part, L: number, xs: number[], w: number, hi: number): void => {
  const spring = hi - w / 2; for (const x of xs) q.arc(S, x, spring, w / 2 + 0.02, w / 2 + 0.1, 0, 0.03, 0, Math.PI, 18); const e = [0, ...xs.flatMap((x) => [x - w / 2, x + w / 2]), L];
  for (let i = 0; i < e.length; i += 2) if (e[i + 1] - e[i] > 0.15) { q.box(G, e[i], e[i + 1], -0.6, spring - 0.35, 0, 0.05); q.box(G, e[i], e[i + 1], spring - 0.35, spring, 0, 0.1, true); q.detail(0.1, () => { for (const x of [e[i] + 0.12, e[i + 1] - 0.12]) q.arc(G, x, spring - 0.17, 0.05, 0.12, 0.1, 0.14, 0, Math.PI * 2, 8); }); }
};
const eaves = (q: Part, L: number): void => { q.run([[0, 0], [L, 0]], [[0, 25.72], [0.06, 25.9], [0.22, 26.14], [0.46, 26.3], [0.6, 26.34], [0.6, 26.42], [0.68, 26.46], [0.68, 26.62], [0.74, 26.66], [0.74, 26.78], [0, TOP]], S); q.quad('metal#5d6366', [0, TOP - 0.03, 0.7], [L, TOP - 0.03, 0.7], [L, TOP + 0.75, -1.9], [0, TOP + 0.75, -1.9]); };
export const Frie4 = house({
  key: 'frie4', house: 'context-460', photos: ['commons:Friedrichstraße 03.JPG', 'commons:Elisabethstraße 05.JPG'], top: TOP, foot: 6.8, wall: W, trim: S, rough: W, base: W, sashes: F, ground: { foot: [0.3, 0.07, '#7d7a74'] },
  sides: [
    { edges: [3], L: L3, x: X, rows: { 1: { bays: Object.fromEntries([1, 2, 5, 6].map((i) => [i, { w: 1.2, sash: [2, 3] }])) }, 2: { bays: { 1: null, 2: null, 5: null, 6: null } }, 3: { bays: { 1: null, 2: null, 5: null, 6: null } }, 4: { bays: { 1: null, 2: null, 5: null, 6: null } }, 5: { bays: Object.fromEntries([1, 2, 5, 6].map((i) => [i, { w: 1.14, hi: 24.78, arch: true, sash: [2, 3] }])) } },
      holes: [2.15, 6.4, 10.65, 14.93, 19.18, 23.43].map((x, i) => arch(x, 3.3, 4.85, i === 1 ? { as: 'shop', lo: 0.4, cols: 3 } : i === 3 || i === 4 ? { lo: -1, cols: 3 } : { cols: 3 })), draw: (q, L) => {
        arcade(q, L, [2.15, 6.4, 10.65, 14.93, 19.18, 23.43], 3.3, 4.85); for (const [i, c] of BAYS.entries()) bayOn(q, c, 3 + i * 4); for (const i of BIG) for (const k of [0, 1, 2]) dress(q, X[i], 0.82, k); veil(q, BIG.map((i) => X[i]), FL.map(([a, b]) => [a, b, 1.6]), 5);
        // mezzanine: shields between the windows
        for (const [x, w] of [[0.85, 0.9], [4.25, 1.05], [9.4, 1.15], [12.79, 1.15], [16.2, 1.15], [21.4, 1.05], [24.65, 0.9]]) shield(q, x, w);
        // small balconies of the first floor
        for (const i of BIG) { const x = X[i], P: Pt2[] = [[x - 1.25, 0], [x - 1.25, 0.62], [x + 1.25, 0.62], [x + 1.25, 0]]; q.box(S, x - 1.3, x + 1.3, 9.98, 10.16, 0, 0.72, true); q.box(S, x - 1.2, x + 1.2, 9.84, 9.98, 0, 0.56, true); q.detail(0.08, () => { for (let v = -1.05; v < 1.1; v += 0.21) q.box(S, x + v - 0.05, x + v + 0.05, 9.74, 9.84, 0, 0.3); }); fence(q, P, 10.16); }
        // long balcony round both bays
        const edge = long(0.75, 0.62); walk(q, edge, 22.08); fence(q, long(0.68, 0.55), 22.08); for (const x of [4.35, 9.3, 12.79, 16.3, 21.2]) { q.limb(IRON, [x, 22.1, 0.7], [x, 24.3, 0.7], 0.02, 0.02, 4); q.limb(IRON, [x, 24.3, 0.7], [x, 24.55, 0.02], 0.02, 0.02, 4); }
        for (const [i, x] of X.entries()) hood(q, x, BIG.includes(i) ? 0.8 : 0.57, BIG.includes(i) ? 25.0 : 24.78); eaves(q, L); loft(q, 5.0, 20.6, 27.55, 30.35, -1.15, 10); sign(q, 12.3, 31.15, -1.7, 1.05);
        letters(q, AQUA, 'MOTEL ONE', 19.18, 3.72, 0.26, -0.2, 1.7, 0.02, false); letters(q, AQUA, 'MOTEL ONE', 6.4, 3.62, 0.26, -0.2, 1.7, 0.02, false); pipe(q, 12.79, 21.6, 'metal#c0c2c4'); pipe(q, 0.12, 21.6, 'metal#8d9295'); pipe(q, L - 0.12, 21.6, 'metal#8d9295');
        q.box('#26304f', 16.81, 17.29, 3.5, 3.74, 0, 0.03); letters(q, '#e6e6e4', '4', 17.05, 3.62, 0.15, 0.03, 0.12, 0.008, true);
      } },
    { edges: [0], L: L0, x: X0, rows: { 1: { bays: Object.fromEntries([1, 2, 3, 5, 6, 7].map((i) => [i, i % 4 === 2 ? null : { w: 1.15, sash: [2, 3] }])) }, 2: { bays: Object.fromEntries([1, 2, 3, 5, 6, 7].map((i) => [i, null])) }, 3: { bays: Object.fromEntries([1, 2, 3, 5, 6, 7].map((i) => [i, null])) }, 4: { bays: Object.fromEntries([1, 2, 3, 5, 6, 7].map((i) => [i, null])) }, 5: { bays: Object.fromEntries([1, 2, 3, 5, 6, 7].map((i) => [i, { w: 1.0, hi: 24.6, arch: true, sash: [2, 3] }])) } },
      holes: [2.4, 6.0, 9.2, 16.3, 19.5, 23.1].map((x) => arch(x, 2.3, 4.0, { lo: 0.6, as: 'shop', kind: 'restaurant' })).concat([{ x: 12.75, w: 2.6, lo: -1, hi: 4.2, arch: true, as: 'door', m: 'sash#2f2b29', light: 'glass', ring: 0, deep: 0.5, wedge: 0 }]), draw: (q, L) => {
        for (const x of [2.4, 6.0, 9.2, 16.3, 19.5, 23.1]) q.arc(S, x, 2.85, 1.17, 1.27, 0, 0.04, 0, Math.PI, 14); q.arc(S, 12.75, 2.9, 1.32, 1.5, 0, 0.09, 0, Math.PI, 16); for (const s of [-1, 1]) q.box(S, 12.75 + s * 1.41 - 0.09, 12.75 + s * 1.41 + 0.09, -0.6, 2.9, 0, 0.09);
        for (const [i, c] of BAY0.entries()) { bayOn(q, c, 6 + i * 4); const edge = plan(c, 0.36); walk(q, edge, 22.08); fence(q, plan(c, 0.3), 22.08); } for (const [a, b] of [[0, BAY0[0] - HALF], [BAY0[0] + HALF, BAY0[1] - HALF], [BAY0[1] + HALF, L]]) steps(q, S, a, b, 21.72, [[0.12, 0.16], [0.18, 0.32]]);
        for (const i of [0, 4, 8]) for (const k of [0, 1, 2]) dress(q, X0[i], 0.82, k); veil(q, [0, 4, 8].map((i) => X0[i]), FL.map(([a, b]) => [a, b, 1.6]), 2); for (const [x, w] of [[4.2, 1.0], [10.9, 0.95], [14.6, 0.95], [21.4, 1.0]]) shield(q, x, w);
        for (const [i, x] of X0.entries()) hood(q, x, i % 4 ? 0.5 : 0.8, i % 4 ? 24.6 : 25.0); eaves(q, L); loft(q, 4.9, 20.6, 27.0, 29.9, -0.95, 10);
        // gable over the row of windows with a small arched one
        const c = 12.75, g = new Part(); g.prism(W, [[4.8, 29.9], [20.7, 29.9], [c, 33.5]], -0.3, 0); for (const s of [-1, 1]) { const A: Pt2 = s < 0 ? [4.45, 29.88] : [c, 33.72], B: Pt2 = s < 0 ? [c, 33.72] : [21.05, 29.88], d: Pt2 = s < 0 ? [0.1, -0.24] : [-0.1, -0.24]; g.prism(S, [[A[0] + d[0], A[1] + d[1]], [B[0] + d[0], B[1] + d[1]], B, A], -0.3, 0.32); } g.arc(S, c, 31.55, 0.55, 0.68, 0, 0.08, 0, Math.PI, 12); g.pane({ x: c, w: 1.1, lo: 30.5, hi: 32.1, arch: true }, 0.03, F, 3, 3, 0.05); q.add(g, 0, 0, -0.95);
        for (const s of [-1, 1]) q.quad('metal#5d6366', ...(s < 0 ? [[4.45, 29.9, -0.65], [c, 33.74, -0.65], [c, 33.74, -5], [4.45, 29.9, -5]] : [[c, 33.74, -0.65], [21.05, 29.9, -0.65], [21.05, 29.9, -5], [c, 33.74, -5]]) as [V3, V3, V3, V3]);
        pipe(q, L - 0.12, 25.6, 'metal#8d9295'); q.box('#26304f', 14.55, 15.03, 3.3, 3.54, 0, 0.03); letters(q, '#e6e6e4', '3', 14.79, 3.42, 0.15, 0.03, 0.12, 0.008, true);
      } },
  ],
  rows: plainRow([[6.8, 10.0, 7.05, 9.06], [10.0, 14.2, 10.24, 13.2], [14.2, 18.2, 15.05, 17.3], [18.2, 22.08, 19.07, 21.16], [22.08, TOP, 22.12, 25.0]], { w: 1.64, frame: 0, sill: false, sash: [4, 4] }, [{ w: 1.58 }, {}, {}, {}, { w: 1.6, arch: true }]),
  members: [{ is: 'belt', y: [6.62, 6.84], d: 0.12 }],
});

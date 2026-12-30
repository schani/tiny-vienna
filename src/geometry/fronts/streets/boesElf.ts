import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { corbels, field, IRON, steps } from './ringPieces';
import { slimPil } from './towerPieces';
import { house, pipe } from './viertelKit';

/** Bösendorferstraße 11: a sand-coloured house of 1862, nine axes, the middle ones further apart; a balcony on large scrolls along the whole first floor, a shorter one above it, frosted panes between panelled piers. After a photograph of Commons and a street picture of 2017, see photos.md. */

const W: Mat = '#d2c7b1', S: Mat = '#d8ceba', J: Mat = '#ada390', GREY: Mat = '#aeaaa0', FRAME: Mat = 'sash#77706a', TOP = 23.8, L = 25.39, C = L / 2;
const X = [-11.05, -8.82, -6.55, -3.45, 0, 3.45, 6.55, 8.82, 11.05].map((x) => C + x), V: Pt2[] = [[6.45, 8.95], [10.9, 13.25], [15.2, 17.3], [19.2, 21.15]], H = X.map((_, i) => (i > 2 && i < 6 ? 0.64 : 0.6)), P: Pt2[] = [[0, 0], [L, 0]];
/** openings of the ground floor: middle and width, the gate left out */
const G: Array<[number, number]> = [[X[0], 1.62], [X[1], 1.62], [X[2], 1.66], [X[3], 2.1], [X[5], 2.1], [X[6], 1.66], [X[7], 1.62], [X[8], 1.62]], GATE = 1.12;
const quoinless = (i: number): Pt2 => [i ? (X[i - 1] + X[i]) / 2 : 0, i < 8 ? (X[i] + X[i + 1]) / 2 : L];
/** iron rail: thin bars, crosses in a band under the hand rail */
const rail = (q: Part, x0: number, x1: number, y: number, z: number): void => { for (const v of [0.08, 0.66, 0.92]) q.box(IRON, x0, x1, y + v, y + v + (v > 0.9 ? 0.05 : 0.025), z - 0.02, z + 0.02); q.detail(0.05, () => { const n = Math.max(1, Math.round((x1 - x0) / 0.14)), u = (x1 - x0) / n; for (let k = 1; k < n; k++) q.box(IRON, x0 + k * u - 0.009, x0 + k * u + 0.009, y + 0.08, y + 0.67, z - 0.009, z + 0.009); const c = Math.max(1, Math.round((x1 - x0) / 0.55)), w = (x1 - x0) / c; for (let k = 0; k < c; k++) for (const s of [0, 1]) q.limb(IRON, [x0 + (k + s) * w, y + 0.68, z], [x0 + (k + 1 - s) * w, y + 0.92, z], 0.01, 0.01, 4); }); };
/** balcony between `x0` and `x1`: slab up to y, posts of stone at `at` with a large scroll under each */
const balcony = (q: Part, x0: number, x1: number, y: number, out: number, at: number[], drop: number, w: number): void => {
  q.box(S, x0, x1, y - 0.34, y - 0.22, 0, out - 0.08, true); q.box(S, x0, x1, y - 0.22, y - 0.1, 0, out - 0.03, true); q.box('#8f8c84', x0, x1, y - 0.1, y, 0, out + 0.04, true);
  for (const x of at) { bracket(q, S, x, y - 0.44 - drop, y - 0.44, 0, out * 0.84, w); q.box(S, x - w / 2 - 0.05, x + w / 2 + 0.05, y - 0.44, y - 0.34, 0, out - 0.1, true); q.detail(0.1, () => { q.ball(S, [x, y - 0.5 - drop, 0.09], [w * 0.36, 0.13, 0.1], 6); for (const s of [-1, 1]) for (const [v, z, r] of [[0.3, out * 0.6, 0.13], [drop - 0.12, 0.17, 0.1]]) q.on([x + (s * w) / 2 + s * 0.012, s > 0 ? z + r : z - r], [x + (s * w) / 2 + s * 0.012, s > 0 ? z - r : z + r], (p, l) => p.arc(S, l / 2, y - 0.44 - v, r * 0.55, r, 0, 0.015, 0, Math.PI * 2, 10)); }); q.box(S, x - 0.17, x + 0.17, y, y + 0.92, out - 0.32, out + 0.0, true); q.box(S, x - 0.22, x + 0.22, y + 0.92, y + 1.0, out - 0.37, out + 0.05, true); q.box(S, x - 0.2, x + 0.2, y, y + 0.1, out - 0.35, out + 0.03, true); }
  for (let k = 0; k < at.length - 1; k++) rail(q, at[k] + 0.17, at[k + 1] - 0.17, y, out - 0.16); for (const x of [at[0], at[at.length - 1]]) q.on(x < C ? [x, 0] : [x, out - 0.3], x < C ? [x, out - 0.3] : [x, 0], (p, l) => rail(p, 0, l, y, 0));
};
/** frosted pane with round upper corners, grey frame and a cross bar */
const pane = (q: Part, x: number, w: number, slats: boolean): void => {
  const h = w / 2, lo = 0.78, hi = 4.22, z = -0.2, r = 0.26; for (const s of [-1, 1]) { const a = s > 0 ? 0 : z, b = s > 0 ? z : 0; q.quad(W, [x + s * h, lo, a], [x + s * h, lo, b], [x + s * h, hi, b], [x + s * h, hi, a]); const o: Pt2[] = [[x + s * h, hi]]; for (let k = 0; k <= 5; k++) { const t = (k * Math.PI) / 10; o.push(s > 0 ? [x + h - r + Math.sin(t) * r, hi - r + Math.cos(t) * r] : [x - h + r - Math.cos(t) * r, hi - r + Math.sin(t) * r]); } q.prism(W, s > 0 ? [o[0], ...o.slice(1)] : [o[0], ...o.slice(1).reverse()].reverse(), z + 0.02, 0); }
  q.quad(W, [x - h, hi, z], [x + h, hi, z], [x + h, hi, 0], [x - h, hi, 0]); q.box(GREY, x - h, x + h, lo - 0.06, lo, z, 0.06, true);
  q.box('sash#70877f', x - h + 0.05, x + h - 0.05, lo + 0.05, 2.32, z - 0.03, z); q.box(slats ? '#3b403e' : 'sash#5d726b', x - h + 0.05, x + h - 0.05, 2.32, hi, z - 0.03, z); for (const [a, b, c, d] of [[-h, -h + 0.08, lo, hi], [h - 0.08, h, lo, hi], [-h, h, lo, lo + 0.1], [-h, h, 2.24, 2.42], [-h, h, hi - 0.08, hi]]) q.box(FRAME, x + a, x + b, c, d, z, z + 0.06); q.detail(0.05, () => q.box(FRAME, x - h, x + h, 2.31, 2.35, z + 0.06, z + 0.08)); if (slats) { q.box(FRAME, x - h, x + h, 3.38, 3.46, z, z + 0.06); for (let k = 0; k < 8; k++) q.box(FRAME, x - h + 0.08, x + h - 0.08, 3.49 + k * 0.085, 3.54 + k * 0.085, z, z + 0.05); }
};
const flatPanel = (q: Part, x0: number, x1: number, y0: number, y1: number): void => { const d = 0.035, c = 0.09, i: V3 = [(x0 + x1) / 2, (y0 + y1) / 2, 0.11], a: V3[] = [[x0 + c, y0 + c, d], [x1 - c, y0 + c, d], [x1 - c, y1 - c, d], [x0 + c, y1 - c, d]], e = Math.min(0.2, (x1 - x0) / 2 - c - 0.02), l: V3 = [x0 + c + e, i[1], 0.085], r: V3 = [x1 - c - e, i[1], 0.085]; q.box(S, x0, x1, y0, y1, 0, d); q.quad(S, a[0], a[1], r, l); q.quad(S, a[2], a[3], l, r); q.tri(S, a[1], a[2], r); q.tri(S, a[3], a[0], l); };
const pier = (q: Part, x0: number, x1: number): void => { q.box(W, x0, x1, 0.7, 4.3, 0, 0.06); steps(q, S, x0 - 0.02, x1 + 0.02, 0.7, [[0.1, 0.14], [0.07, 0.11], [0.08, 0.09]]); for (let k = 0; k < 5; k++) { const y = 1.03 + k * 0.655; q.on([x0, 0.06], [x1, 0.06], (p, l) => { flatPanel(p, 0.05, l - 0.05, y, y + 0.42); p.box(S, 0, l, y + 0.48, y + 0.58, 0, 0.035, true); }); } };
const axis = (q: Part, x: number, i: number): void => {
  const h = H[i], mid = i > 2 && i < 6, [a, b] = quoinless(i);
  // horizontal joints between the frames
  q.detail(0.07, () => { for (const [r, y0, n] of [[0, 6.3, 7], [1, 10.95, 7], [2, 15.3, 6], [3, 19.3, 6]]) for (let k = 0; k < n; k++) for (const [u, v] of [[a, x - h - (r < 2 ? 0.42 : 0.36)], [x + h + (r < 2 ? 0.42 : 0.36), b]]) if (v - u > 0.05) q.box(J, u, v, y0 + k * 0.42 - 0.013, y0 + k * 0.42 + 0.013, 0, 0.005); });
  // main floor and second floor between slim pilasters with scrolled capitals
  for (const [r, foot, hi] of [[0, 5.86, 9.1], [1, 10.88, 13.38]]) { const [lo, top] = V[r]; for (const s of [-1, 1]) { const e = x + s * (h + 0.24); slimPil(q, S, e, 0.24, foot, hi, false, 0.1); q.box(S, x + s * (h + 0.06) - 0.06, x + s * (h + 0.06) + 0.06, lo, top, 0, 0.05); } q.box(S, x - h - 0.42, x + h + 0.42, hi, hi + 0.14, 0, 0.1); q.box(S, x - h - 0.46, x + h + 0.46, hi + 0.14, hi + 0.2, 0, 0.17, true); q.box(S, x - h - 0.12, x + h + 0.12, top, hi, 0, 0.04); if (r === 0 && i !== 4) { steps(q, S, x - h - 0.1, x + h + 0.1, 6.27, [[0.08, 0.12], [0.1, 0.18]]); field(q, S, x - h - 0.05, x + h + 0.05, 5.95, 6.2, 0.05, 0.05); } }
  // upper floors: frames with small ears, sills on two feet
  for (const r of [2, 3]) { const [lo, hi] = V[r]; for (const s of [-1, 1]) { const e = x + s * (h + 0.1); q.box(S, e - 0.1, e + 0.1, lo, hi, 0, 0.05); q.box(S, x + s * (h + 0.21) - 0.025, x + s * (h + 0.21) + 0.025, lo, hi + 0.2, 0, 0.085); q.box(S, x + s * (h + 0.27) - 0.04, x + s * (h + 0.27) + 0.04, hi - 0.2, hi + 0.25, 0, 0.085); } q.box(S, x - h - 0.2, x + h + 0.2, hi, hi + 0.2, 0, 0.05); q.box(S, x - h - 0.31, x + h + 0.31, hi + 0.2, hi + 0.25, 0, 0.1); }
  for (const y of [10.45, 14.72, 18.75]) if (!(mid && y < 11)) for (const s of [-1, 1]) q.box(S, x + s * (h + 0.1) - 0.13, x + s * (h + 0.1) + 0.13, y, y + 0.22, 0, 0.13);
};
const HOLES: Hole[] = [...G.map(([x, w]): Hole => ({ x, w, lo: 0.78, hi: 4.22, as: 'none', open: true, ring: 0 })), { x: C, w: GATE * 2, lo: -1, hi: 4.3, arch: true, as: 'door', m: 'sash#5a3825', light: 'wood', ring: 0, deep: 0.5, wedge: 0 }];
export const Boes11 = house({
  key: 'boes11', house: 'context-189', photos: ['commons:Bösendorferstraße 19.JPG', 'kartaview:31131857'], top: TOP, foot: 5.8, wall: W, trim: S, base: W, rough: W, sashes: 'sash#e2e3df', members: [], ground: { foot: [0.7, 0.05, GREY] },
  rows: plainRow([[5.8, 10.1, ...V[0]], [10.1, 14.4, ...V[1]], [14.4, 18.4, ...V[2]], [18.4, TOP, ...V[3]]] as Array<[number, number, number, number]>, { w: 1.22, frame: 0, sill: false, sash: [2, 3] }),
  sides: [{ edges: [3], L, x: X, holes: HOLES, draw: (q) => {
    const run = (l: Pt2[], m: Mat = S): void => q.run(P, l, m); for (const [i, x] of X.entries()) axis(q, x, i);
    // ground floor: panes between piers, joints of a flat arch over them, gate in a round moulding
    for (const [k, [x, w]] of G.entries()) { pane(q, x, w, k === 1 || k === 2); q.detail(0.08, () => { for (const s of [-0.32, 0.32]) q.box(J, x + s * w - 0.01, x + s * w + 0.01, 4.24, 4.62, 0, 0.005); }); q.box('#4c4c49', x - 0.28, x + 0.28, 0.2, 0.36, 0.05, 0.056); q.detail(0.04, () => { for (let v = 0; v < 4; v++) q.box(GREY, x - 0.28, x + 0.28, 0.225 + v * 0.035, 0.24 + v * 0.035, 0.056, 0.066); }); }
    const cut: number[] = [0.02, ...G.slice(0, 4).flatMap(([x, w]) => [x - w / 2, x + w / 2]), C - GATE - 0.36, C + GATE + 0.36, ...G.slice(4).flatMap(([x, w]) => [x - w / 2, x + w / 2]), L - 0.02]; for (let k = 0; k < cut.length; k += 2) pier(q, cut[k], cut[k + 1]);
    for (const s of [-1, 1]) { q.box(S, C + s * (GATE + 0.18) - 0.18, C + s * (GATE + 0.18) + 0.18, 0.7, 3.18, 0, 0.1); q.box(S, C + s * (GATE + 0.05) - 0.05, C + s * (GATE + 0.05) + 0.05, 0.7, 3.18, 0, 0.05); q.box(GREY, C + s * (GATE + 0.18) - 0.2, C + s * (GATE + 0.18) + 0.2, -0.8, 0.7, 0, 0.14); steps(q, S, C + s * (GATE + 0.18) - 0.2, C + s * (GATE + 0.18) + 0.2, 0.7, [[0.12, 0.16], [0.08, 0.13]]); } for (const [a, b, d] of [[0, 0.1, 0.05], [0.1, 0.36, 0.1], [0.3, 0.38, 0.14]]) q.arc(S, C, 3.18, GATE + a, GATE + b, 0, d, 0, Math.PI, 24);
    for (const s of [-1, 1]) q.detail(0.08, () => { for (let k = 0; k < 3; k++) q.arc('sash#3c2517', C + s * 0.5, 3.45 + k * 0.17, 0.1 + 0.05 * (2 - k), 0.13 + 0.05 * (2 - k), -0.46, -0.44, 0, Math.PI * 2, 10); });
    q.box('#dcdcd6', C - 1.72 - 0.15, C - 1.72 + 0.15, 3.3, 3.54, 0.1, 0.16); q.box('#8a8a86', C - 1.72 - 0.165, C - 1.72 + 0.165, 3.285, 3.555, 0.1, 0.15); letters(q, '#1d1d1f', '11', C - 1.72, 3.42, 0.15, 0.16, 0.24, 0.006, true); q.box('#6d6a66', C - 1.4, C - 1.24, 1.35, 1.65, 0.1, 0.13); q.box('#e4e6e6', C + 1.58, C + 1.86, 1.55, 1.87, 0.1, 0.17); q.box('#2f6f93', C + 1.58, C + 1.86, 1.55, 1.68, 0.1, 0.174);
    run([[0, 4.62], [0.06, 4.64], [0.06, 4.78], [0.12, 4.82], [0.12, 4.9], [0, 4.92]]); q.dentils(S, 0, L, 5.18, 5.32, 0, 0.13, 0.17); run([[0, 5.32], [0.16, 5.33], [0.24, 5.44], [0.24, 5.5], [0, 5.52]]);
    const at = [0.3, ...X.slice(1).map((x, i) => (x + X[i]) / 2), L - 0.3]; balcony(q, 0.02, L - 0.02, 5.86, 1.1, at, 0.95, 0.4); bracket(q, S, C, 4.55, 5.42, 0, 0.5, 0.28);
    // belts and cornices of the floors, the upper balcony over the three middle axes
    const heavy = (y: number): void => { run([[0, y - 0.5], [0.05, y - 0.48], [0.05, y - 0.36], [0, y - 0.34]]); run([[0, y - 0.2], [0.08, y - 0.18], [0.16, y - 0.08], [0.32, y - 0.04], [0.32, y + 0.06], [0.38, y + 0.12], [0, y + 0.2]]); run([[0.39, y + 0.115], [0.4, y + 0.14], [0, y + 0.22]], 'metal#8a8781'); };
    heavy(10.02); heavy(14.32); heavy(18.35); for (const y of [10.67, 14.94, 18.97]) run([[0, y], [0.1, y + 0.02], [0.18, y + 0.1], [0.18, y + 0.18], [0, y + 0.22]]); q.run([[0, 0], [L, 0]], [[0, 10.4], [0.05, 10.42], [0.05, 10.62], [0, 10.67]], S);
    balcony(q, C - 4.62, C + 4.62, 10.82, 0.95, [C - 4.4, C - 1.73, C + 1.73, C + 4.4], 0.75, 0.36); for (const i of [3, 4, 5]) { bracket(q, S, X[i], 9.72, 10.44, 0, 0.55, 0.26); q.detail(0.1, () => q.ball(S, [X[i], 9.66, 0.08], [0.09, 0.12, 0.08], 5)); }
    run([[0, 21.72], [0.05, 21.74], [0.05, 21.9], [0.12, 21.97], [0.12, 22.03], [0, 22.05]]); corbels(q, S, 0, L, 22.38, 22.98, 0.66, 0.53, 0.26); run([[0, 22.24], [0.08, 22.26], [0.08, 22.36], [0, 22.38]]); run([[0, 22.98], [0.74, 22.99], [0.76, 23.16], [0.84, 23.22], [0.94, 23.48], [0.94, 23.58], [0, TOP]]); run([[0.95, 23.56], [0.97, 23.62], [0, TOP + 0.05]], 'metal#7d7f7e'); q.box('metal#77797a', 0, L, TOP - 0.1, TOP + 0.4, -0.7, 0.02);
    for (const x of [(X[2] + X[3]) / 2 + 0.2, (X[5] + X[6]) / 2 - 0.2]) pipe(q, x, 22.3, 'metal#cbbfa8'); veil(q, X, V.map(([a, b]): [number, number, number] => [a, b, 1.14]), 3);
  } }],
});

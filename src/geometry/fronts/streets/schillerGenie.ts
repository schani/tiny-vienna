import { Part, type Mat } from '../../heroes/iconicKit';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { Hole } from './herrengassePieces';
import { sprig, veil } from './opernPieces';
import { blocks, corbels, IRON, steps } from './ringPieces';
import { hoodOn, jamb, sillOn } from './schillerPieces';
import { house, pipe, type Side } from './viertelKit';

/** The engineers' building of the army on the Getreidemarkt, now a house of the university: white boards of plaster between eight-sided corner posts, balustrades of pierced roses. After two photographs of Commons, see photos.md. */

const W: Mat = '#d6d6d4', S: Mat = '#dbdbd9', G: Mat = '#c3b397', D: Mat = '#8d8c88', F: Mat = 'sash#4a3a30', BLUE: Mat = 'metal#1f5fae';
/** balustrade of pierced roses: dark behind, a ring with four leaves in each square */
const roses = (q: Part, x0: number, x1: number, y: number, h: number, z = 0): void => {
  const n = Math.max(1, Math.round((x1 - x0) / (h - 0.12))), u = (x1 - x0) / n, r = Math.min(u, h - 0.14) * 0.48; q.box(D, x0, x1, y, y + h, z, z + 0.02);
  q.box(S, x0, x1, y, y + 0.07, z, z + 0.1, true); q.box(S, x0 - 0.02, x1 + 0.02, y + h - 0.08, y + h, z, z + 0.14, true);
  for (let k = 0; k < n; k++) stamp(q, `rose${r.toFixed(3)}`, x0 + (k + 0.5) * u, y + h / 2, z + 0.02, (p) => p.detail(0.08, () => { p.arc(S, 0, 0, r * 0.72, r, 0, 0.06, 0, Math.PI * 2, 10); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a), t = r * 0.78, b = r * 0.24; p.prism(S, [[0, 0], [c * t * 0.5 + s * b, s * t * 0.5 - c * b], [c * t, s * t], [c * t * 0.5 - s * b, s * t * 0.5 + c * b]], 0, 0.05); } for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.box(S, i * r * 0.9 - 0.03, i * r * 0.9 + 0.03, j * r * 0.9 - 0.03, j * r * 0.9 + 0.03, 0, 0.05); }));
};
/** eight-sided post at a corner, given by radius and height, closed only where one sees it */
const octo = (q: Part, m: Mat, x: number, z: number, list: Array<[number, number]>): void => {
  const at = (r: number, k: number): [number, number] => { const t = -Math.PI * 0.375 + (k * Math.PI) / 4; return [x - r * Math.cos(t), z + r * Math.sin(t)]; };
  for (let i = 1; i < list.length; i++) for (let k = 0; k < 7; k++) { const [r0, y0] = list[i - 1], [r1, y1] = list[i], a = at(r0, k), b = at(r0, k + 1), c = at(r1, k + 1), d = at(r1, k); q.quad(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]]); }
};
const post = (q: Part, x: number, top: number, r = 0.56): void => {
  const z = -0.12, belts: Array<[number, number]> = []; for (const y of [4.72, 5.18]) belts.push([r, y], [r + 0.13, y + 0.05], [r + 0.13, y + 0.16], [r, y + 0.22]);
  octo(q, G, x, z, [[r + 0.2, -1.4], [r + 0.2, 0.74], [r + 0.08, 0.84]]); octo(q, W, x, z, [[r + 0.08, 0.84], [r, 0.95], ...belts, [r - 0.04, 5.5], [r - 0.04, top - 2.42], [r + 0.08, top - 2.36], [r + 0.08, top - 2.2], [r - 0.04, top - 2.14], [r - 0.04, top - 1.12], [r + 0.05, top - 1.06], [r + 0.05, top - 0.96]]);
  // the head swings out like a cup, small scrolls round it
  octo(q, S, x, z, [[r, top - 0.96], [r + 0.12, top - 0.7], [r + 0.42, top - 0.34], [r + 0.52, top - 0.3], [r + 0.52, top - 0.12], [r + 0.66, top - 0.06], [r + 0.66, top + 0.06], [0.42, top + 0.16]]);
  octo(q, S, x, z, [[0.28, top + 0.1], [0.28, top + 0.95], [0.36, top + 1.0], [0.36, top + 1.1], [0.02, top + 1.42]]);
  q.detail(0.08, () => { for (let k = 0; k < 4; k++) { const t = Math.PI * (0.05 + k * 0.3); q.on([x - (r + 0.04) * Math.cos(t - 0.14), z + (r + 0.04) * Math.sin(t - 0.14)], [x - (r + 0.04) * Math.cos(t + 0.14), z + (r + 0.04) * Math.sin(t + 0.14)], (p, l) => bracket(p, S, l / 2, top - 0.95, top - 0.32, 0, 0.36, 0.13)); } });
};
/** frieze under the eaves: a small barred vent at each axis, three scrolls at both sides of it */
const vents = (q: Part, L: number, xs: number[], y0: number, y1: number): void => {
  q.box(S, 0, L, y0 - 0.16, y0 - 0.04, 0, 0.1, true); q.box(S, 0, L, y1, y1 + 0.1, 0, 0.12, true);
  const triple = (x: number): void => { for (const s of [-0.19, 0, 0.19]) bracket(q, S, x + s, y0 + 0.08, y1, 0, 0.2, 0.13); q.box(S, x - 0.3, x + 0.3, y0 + 0.02, y0 + 0.1, 0, 0.1); };
  const all = xs.flatMap((x) => [x - 0.72, x + 0.72]).filter((x, i, l) => i === 0 || x - l[i - 1] > 0.62); for (const x of all) triple(x);
  for (const x of xs) { q.box('#2e2f31', x - 0.27, x + 0.27, y0 + 0.12, y0 + 0.62, 0, 0.012); jamb(q, S, x, 0.27, y0 + 0.12, y0 + 0.62, 0.07, 0.05); q.detail(0.05, () => { for (const v of [-0.13, 0, 0.13]) q.box(IRON, x + v - 0.012, x + v + 0.012, y0 + 0.12, y0 + 0.62, 0.012, 0.03); }); }
  blocks(q, S, 0, L, y1 + 0.1, y1 + 0.24, 0.16, 0.24); corbels(q, S, 0.5, L - 0.5, y1 + 0.24, y1 + 0.62, 0.72, 0.5, 0.2);
};
const low = (q: Part, x: number): void => { jamb(q, S, x, 0.56, 1.75, 3.78, 0.15, 0.09); q.box(S, x - 0.86, x + 0.86, 1.58, 1.75, 0, 0.22, true); for (const s of [-1, 1]) { q.box(S, x + s * 0.58 - 0.13, x + s * 0.58 + 0.13, 0.98, 1.58, 0, 0.13); q.detail(0.06, () => { for (const v of [-0.075, 0, 0.075]) q.box(S, x + s * 0.58 + v - 0.02, x + s * 0.58 + v + 0.02, 1.02, 1.54, 0.13, 0.155); }); } };
const straight = (q: Part, x: number, y: number, hi: number, half = 0.565): void => { jamb(q, S, x, half, y, hi, 0.17, 0.09); q.box(S, x - half - 0.24, x + half + 0.24, hi + 0.24, hi + 0.62, 0, 0.07); sprig(q, S, x, hi + 0.45, half * 1.2, 0.3, 0.08); hoodOn(q, S, W, x, hi + 0.68, half + 0.42, 's', { out: 0.42, drop: 0 }); for (const s of [-1, 1]) bracket(q, S, x + s * (half + 0.2), hi + 0.3, hi + 0.72, 0, 0.2, 0.13); };
const gabled = (q: Part, x: number, y: number, hi: number, half = 0.565): void => { jamb(q, S, x, half, y, hi, 0.17, 0.09); q.box(S, x - half - 0.22, x + half + 0.22, hi + 0.24, hi + 0.5, 0, 0.07); sprig(q, S, x, hi + 0.38, half * 1.2, 0.26, 0.08); hoodOn(q, S, W, x, hi + 0.52, half + 0.44, 'g', { out: 0.42, rise: 0.42, drop: 0.42, w: 0.14 }); };
/** the balustrade in the wall under a window */
const under = (q: Part, x: number, y: number, h: number, half = 0.66): void => { roses(q, x - half, x + half, y, h); for (const s of [-1, 1]) q.box(S, x + s * (half + 0.14) - 0.14, x + s * (half + 0.14) + 0.14, y, y + h, 0, 0.14); };
const terraceOf = (q: Part, x0: number, x1: number, y: number, h: number, out: number, posts: number[]): void => {
  steps(q, S, x0 - 0.1, x1 + 0.1, y - 0.36, [[0.16, out], [0.2, out + 0.12]]); const at = [x0 + 0.13, ...posts, x1 - 0.13];
  for (const [i, x] of at.entries()) { q.box(S, x - 0.15, x + 0.15, y, y + h + 0.04, out - 0.26, out + 0.03, true); if (i) { const a = at[i - 1] + 0.15, b = x - 0.15; roses(q, a, b, y, h, out - 0.14); q.box(S, a, b, y, y + h, out - 0.2, out - 0.14); } }
  for (const s of [0, 1]) q.on(s ? [x1, out - 0.2] : [x0, 0], s ? [x1, 0] : [x0, out - 0.2], (p, l) => { roses(p, 0, l, y, h, -0.12); p.box(S, 0, l, y, y + h, -0.18, -0.12); });
};
const X = [2.2, 5.1, 8.65, 12.2, 15.1], ALL = [2.2, 3.65, 5.1, 8.05, 8.65, 9.25, 12.2, 13.65, 15.1];
/** the sides of the middle part, seen over the wings: plain, with the same eaves */
const flank = (edge: number, L: number): Side => ({ edges: [edge], L, x: [], holes: [], draw: (q) => { q.box(S, 0, L, 17.08, 17.2, 0, 0.1, true); q.box(S, 0, L, 18.14, 18.24, 0, 0.12, true); corbels(q, S, 0.5, L - 0.5, 18.38, 18.76, 0.72, 0.5, 0.2); } });
/** weapons and flags hung in a panel beside the middle window */
const trophy = (q: Part, x: number, y: number): void => {
  q.box(D, x - 0.4, x + 0.4, y - 1.15, y + 1.15, 0, 0.012); jamb(q, S, x, 0.4, y - 1.15, y + 1.15, 0.08, 0.05); q.box(S, x - 0.48, x + 0.48, y - 1.24, y - 1.15, 0, 0.07, true);
  q.detail(0.1, () => { q.box(S, x - 0.03, x + 0.03, y - 1.0, y + 1.0, 0.01, 0.06); for (const [a, b, c, d] of [[-0.3, 0.75, 0.28, -0.6], [0.3, 0.8, -0.28, -0.55], [-0.34, 0.2, 0.3, 0.55], [0.32, -0.15, -0.3, -0.95]]) q.limb(S, [x + a, y + b, 0.05], [x + c, y + d, 0.05], 0.035, 0.03, 4); q.ball(S, [x, y + 0.82, 0.07], [0.14, 0.16, 0.09], 6); q.ball(S, [x, y + 0.42, 0.07], [0.2, 0.22, 0.09], 7); q.ball(S, [x - 0.06, y - 0.1, 0.07], [0.22, 0.16, 0.08], 6); q.ball(S, [x + 0.08, y - 0.5, 0.06], [0.15, 0.2, 0.07], 6); q.ball(S, [x, y - 0.9, 0.05], [0.08, 0.13, 0.05], 5); for (const s of [-1, 1]) q.prism(S, [[x + s * 0.1, y + 0.5], [x + s * 0.36, y + 0.98], [x + s * 0.3, y + 0.5], [x + s * 0.34, y + 0.24]], 0.01, 0.05); });
};
/** parapet with the arms of the emperor: mantle, shield and crown between flags, drums and barrels */
const arms = (q: Part, x: number, y: number): void => {
  const z = -0.1; q.box(W, x - 2.75, x + 2.75, y - 0.3, y + 1.0, -0.6, z, true); q.box(S, x - 2.85, x + 2.85, y + 1.0, y + 1.14, -0.66, z + 0.08, true); for (const s of [-1, 1]) roses(q, x + s * 2.0 - 0.6, x + s * 2.0 + 0.6, y + 0.32, 0.56, z);
  const g = y + 1.14, m: Mat = '#c9c5ba', c = z - 0.2; q.prism(m, [[x - 0.62, g], [x + 0.62, g], [x + 0.78, g + 0.7], [x + 0.42, g + 1.32], [x, g + 1.46], [x - 0.42, g + 1.32], [x - 0.78, g + 0.7]], c - 0.1, c + 0.14);
  q.prism(m, [[x, g + 0.18], [x + 0.32, g + 0.42], [x + 0.34, g + 1.0], [x - 0.34, g + 1.0], [x - 0.32, g + 0.42]], c + 0.14, c + 0.24); q.detail(0.1, () => { q.ball(m, [x, g + 0.68, c + 0.24], [0.17, 0.24, 0.07], 7);
    // folds of the mantle, crown
    for (const s of [-1, 1]) for (const [a, b] of [[0.5, 0.1], [0.62, 0.45], [0.55, 0.85]]) q.limb(m, [x + s * a, g + b, c + 0.15], [x + s * (a - 0.12), g + b + 0.42, c + 0.17], 0.09, 0.06, 5); q.ball(m, [x, g + 1.62, c + 0.05], [0.3, 0.13, 0.26], 8); for (let k = 0; k < 5; k++) { const a = Math.PI * (k / 4); q.limb(m, [x - 0.28 * Math.cos(a), g + 1.7, c + 0.05 + 0.2 * Math.sin(a)], [x - 0.05 * Math.cos(a), g + 2.05, c + 0.05], 0.045, 0.03, 4); } q.ball(m, [x, g + 2.12, c + 0.05], 0.08, 6); q.box(m, x - 0.02, x + 0.02, g + 2.16, g + 2.36, c + 0.03, c + 0.07);
    for (const s of [-1, 1]) { for (const [l, h, r] of [[1.75, 0.95, 0.05], [1.55, 1.25, 0.045], [1.6, 0.5, 0.09], [1.85, 0.3, 0.1]]) { q.limb(m, [x + s * 0.55, g + 0.25, c], [x + s * l, g + h, c + 0.05], r, r * 0.8, 5); } q.prism(m, [[x + s * 0.8, g + 0.5], [x + s * 1.72, g + 1.0], [x + s * 1.62, g + 0.62], [x + s * 1.2, g + 0.3]] as Array<[number, number]>, c - 0.04, c + 0.06); q.ball(m, [x + s * 1.02, g + 0.2, c + 0.1], [0.24, 0.2, 0.16], 7); q.ball(m, [x + s * 1.42, g + 0.14, c + 0.1], [0.16, 0.14, 0.14], 6); q.ball(m, [x + s * 0.92, g + 0.85, c + 0.06], [0.15, 0.2, 0.1], 6); } });
};
const sash = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.12, lo: 1.75, hi: 3.78, as: 'sash', m: F, ring: 0, out: 0.012, cols: 2, rows: 3, sill: false, wedge: 0, ...o });
const same = { top: 0, foot: 4.9, wall: W, trim: S, rough: '#d4d4d2' as Mat, base: '#d4d4d2' as Mat, sashes: F, photos: ['commons:Getreidemarkt 12.JPG', 'commons:Getreidemarkt 13.JPG'], ground: { course: 0.41, len: 1.25, deep: 0.07, from: 0.86, to: 4.7, foot: [0.86, 0.14, G] as [number, number, Mat] } };
const boards = { face: 'joints', course: 0.31, len: 90, deep: 0.014, frame: 0, sill: false, sash: [2, 3] as [number, number], w: 1.13 } as const;
const wide = { 1: null, 3: null, 4: { w: 2.05, sash: [4, 3] as [number, number] }, 5: null, 7: null };
export const GenieB = house({
  ...same, key: 'genieb', house: 'context-513', top: 19.4,
  sides: [flank(3, 12.3), { edges: [7], L: 17.13, x: ALL, holes: [sash(X[0]), sash(X[1]), { x: 8.65, w: 2.6, lo: -1, hi: 4.05, rise: 0.4, as: 'glazed', kind: 'hotel', m: 'iron#33322f', ring: 0, cols: 6, rows: 4, deep: 0.5 }, sash(X[3]), sash(X[4])], draw: (q, L) => {
    for (const x of [X[0], X[1], X[3], X[4]]) { low(q, x); straight(q, x, 5.9, 8.07); under(q, x, 5.16, 0.56); gabled(q, x, 9.9, 12.4); under(q, x, 9.42, 0.44); }
    // gate: posts of yellow stone, their upper ends carry the balcony
    for (const s of [-1, 1]) { const a = 8.65 + s * 1.3, b = 8.65 + s * 1.95; q.box(G, Math.min(a, b), Math.max(a, b), -1, 4.3, 0, 0.2); q.box(G, Math.min(a, b) - 0.08, Math.max(a, b) + 0.08, -1, 0.8, 0, 0.3, true); q.box(G, Math.min(a, b) + 0.17, Math.max(a, b) - 0.17, 0.9, 4.2, 0.2, 0.24); } q.box(G, 6.7, 10.6, 4.42, 4.74, 0, 0.24, true); q.prism(G, [[7.3, 3.62], ...[0, 1, 2, 3, 4, 5, 6].map((k): [number, number] => [7.35 + (k * 2.6) / 6, 3.65 + 0.4 * (1 - ((k - 3) / 3) ** 2)]), [10.0, 3.62], [10.0, 4.45], [7.3, 4.45]], 0, 0.2); bracket(q, S, 8.65, 4.1, 4.76, 0, 0.75, 0.3);
    for (const [x, d] of [[3.75, 0.7], [6.35, 0.7], [7.02, 1.02], [10.28, 1.02], [10.95, 0.7], [13.55, 0.7]]) { bracket(q, S, x, 4.02, 4.78, 0, d, 0.34); q.box(S, x - 0.21, x + 0.21, 4.7, 4.8, 0, d + 0.05, true); }
    terraceOf(q, 3.35, 6.72, 5.14, 0.7, 0.78, []); terraceOf(q, 10.58, 13.95, 5.14, 0.7, 0.78, []); terraceOf(q, 6.7, 10.6, 5.14, 0.74, 1.14, []);
    // middle axis
    jamb(q, S, 8.65, 1.02, 5.9, 8.07, 0.2, 0.1); q.box(S, 7.25, 10.05, 8.36, 8.9, 0, 0.09); sprig(q, S, 8.65, 8.62, 1.5, 0.34, 0.1); for (const s of [-1, 1]) bracket(q, S, 8.65 + s * 1.36, 8.2, 9.04, 0, 0.72, 0.26); terraceOf(q, 7.1, 10.2, 9.42, 0.6, 0.82, []); trophy(q, 6.78, 7.0); trophy(q, 10.52, 7.0); gabled(q, 8.65, 9.9, 12.4, 1.02);
    // top floor: three, two and three windows on one sill, slim posts between
    for (const [a, b] of [[1.5, 5.8], [7.35, 9.95], [11.5, 15.8]]) { q.box(S, a - 0.1, b + 0.1, 13.56, 13.86, 0, 0.1); q.box(S, a - 0.2, b + 0.2, 13.74, 13.9, 0, 0.24, true); for (const v of [a + 0.12, b - 0.12]) bracket(q, S, v, 13.24, 13.72, 0, 0.18, 0.2); for (const v of b - a > 3 ? [a + 0.85, (a + b) / 2, b - 0.85] : [(a + b) / 2]) sprig(q, S, v, 13.42, 0.9, 0.24, 0.02); q.box(S, a - 0.02, b + 0.02, 16.42, 16.58, 0, 0.1); q.box(S, a - 0.1, b + 0.1, 16.58, 16.68, 0, 0.18, true); }
    for (const x of ALL) if (x !== 8.65) { for (const s of [-1, 1]) q.box(S, x + s * 0.6 - 0.09, x + s * 0.6 + 0.09, 13.9, 16.44, 0, 0.08); }
    vents(q, L, [2.2, 5.1, 7.92, 9.38, 12.2, 15.1], 17.24, 18.14); arms(q, 8.65, 19.5); post(q, -0.62, 19.4, 0.8); post(q, L + 0.62, 19.4, 0.8); veil(q, X, [[5.9, 8.07, 1.13], [9.9, 12.4, 1.13]], 4);
    // letters of the university, a blue board beside the gate
    const u = 6.05, h = 1.55, z = 0.62; q.box(BLUE, 2.88, 3.2, u, u + h, z, z + 0.18, true); q.box('#dfe6ee', 3.0, 3.07, u + 0.12, u + 1.2, z + 0.18, z + 0.186);
    const c = 3.34; q.box(BLUE, c, c + 0.26, u, u + h, z, z + 0.18, true); for (const [v, k] of [[0, 0.7], [0.65, 0.66], [1.3, 0.66]]) q.box(BLUE, c + 0.26, c + k, u + v, u + v + 0.25, z, z + 0.18, true); q.box(BLUE, c + 0.6, c + 0.88, u + 0.14, u + 0.68, z, z + 0.18, true); q.box(BLUE, c + 0.56, c + 0.82, u + 0.84, u + 1.42, z, z + 0.18, true);
    const e = 4.42; for (const v of [0, 1.3]) q.box(BLUE, e, e + 1.0, u + v, u + v + 0.25, z, z + 0.18, true); q.prism(BLUE, [[e, u + 0.25], [e + 0.34, u + 0.25], [e + 1.0, u + 1.3], [e + 0.66, u + 1.3]], z, z + 0.18); for (const x of [3.45, 5.0]) q.box('metal#8c8e90', x - 0.02, x + 0.02, u + 0.7, u + 0.74, 0, z); q.box(BLUE, 11.02, 11.5, 0.35, 2.55, 0.3, 0.42, true); q.box('#d9e2ea', 11.08, 11.44, 2.2, 2.42, 0.42, 0.426);
  } }, flank(1, 12.0)],
  rows: [{ ...boards, y: [4.9, 9.2], lo: 5.9, hi: 8.07, bays: wide }, { ...boards, y: [9.2, 13.2], lo: 9.9, hi: 12.4, bays: wide }, { ...boards, y: [13.2, 17.08], lo: 13.9, hi: 16.36, bays: { 4: null }, w: 1.02 }, { ...boards, y: [17.08, 19.4], lo: 17.5, hi: 17.6, bays: Object.fromEntries(ALL.map((_, i) => [i, null])) }],
  members: [{ is: 'cornice', y: [4.86, 5.1], d: 0.22, under: 'none' }, { is: 'belt', y: [9.2, 9.36], d: 0.1 }, { is: 'cornice', y: [18.76, 19.4], d: 0.95, under: 'none' }],
});
const wingOf = (q: Part, L: number, xs: number[], seed: number): void => { q.box(G, 0, L, -1.6, 0.03, 0, 0.14); for (const x of xs) { low(q, x); straight(q, x, 5.9, 8.07); under(q, x, 5.16, 0.56); straight(q, x, 9.9, 12.2); under(q, x, 9.32, 0.5); } vents(q, L, xs, 13.84, 14.74); veil(q, xs, [[5.9, 8.07, 1.13], [9.9, 12.2, 1.13]], seed); };
const X6 = [2.1, 5.08, 8.06, 11.04, 14.02, 17.0], X3 = [2.2, 5.2, 8.2];
const wing = (key: string, id: string, sides: Side[]): ReturnType<typeof house> => house({
  ...same, key, house: id, top: 16.0, sides,
  rows: [{ ...boards, y: [4.9, 9.2], lo: 5.9, hi: 8.07 }, { ...boards, y: [9.2, 13.4], lo: 9.9, hi: 12.2 }, { ...boards, y: [13.4, 16.0], lo: 13.9, hi: 14.0, bays: { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null } }],
  members: [{ is: 'cornice', y: [4.86, 5.1], d: 0.22, under: 'none' }, { is: 'belt', y: [9.1, 9.26], d: 0.1 }, { is: 'belt', y: [13.4, 13.56], d: 0.12 }, { is: 'cornice', y: [15.36, 16.0], d: 0.95, under: 'none' }],
});
/** low wall with an iron fence before a wing that stands back */
const fence = (o: Part, x0: number, x1: number, z: number, y0 = 0): void => { const q = new Part(); q.box(G, x0, x1, -1.4, 0.75, z - 0.18, z + 0.18, true); q.box('#cdbfa6', x0 - 0.02, x1 + 0.02, 0.75, 0.87, z - 0.24, z + 0.24, true); for (const y of [1.0, 1.9]) q.box(IRON, x0, x1, y, y + 0.04, z - 0.02, z + 0.02); q.detail(0.05, () => { for (let x = x0 + 0.08; x < x1; x += 0.16) q.box(IRON, x - 0.011, x + 0.011, 0.87, 2.05, z - 0.011, z + 0.011); }); for (const x of [x0 + 0.2, x1 - 0.2]) { q.box(G, x - 0.26, x + 0.26, -1.4, 2.0, z - 0.26, z + 0.26, true); q.box('#cdbfa6', x - 0.32, x + 0.32, 2.0, 2.14, z - 0.32, z + 0.32, true); } o.add(q, 0, y0, 0); };
export const GenieL = wing('geniel', 'context-514', [
  { edges: [2], L: 10.4, x: X3, holes: X3.map((x) => sash(x)), draw: (q, L) => { wingOf(q, L, X3, 1); q.box(BLUE, 3.35, 4.25, 10.2, 11.7, 0.02, 0.16, true); q.box('#dfe6ee', 3.55, 4.05, 11.2, 11.28, 0.16, 0.166); q.box('#dfe6ee', 3.76, 3.84, 10.75, 11.2, 0.16, 0.166); } },
  { edges: [3], L: 19.12, x: X6, holes: X6.map((x) => sash(x)), draw: (q, L) => { wingOf(q, L, X6, 5); post(q, 0.3, 16); pipe(q, L - 0.3, 15.3, 'metal#d3d3d1'); fence(q, 0.9, L - 0.1, 1.05, -0.7); } }]);
export const GenieR = wing('genier', 'context-545', [
  { edges: [3], L: 19.0, x: X6.map((x) => 19.0 - x).reverse(), holes: X6.map((x) => sash(19.0 - x)).reverse(), draw: (q, L) => { wingOf(q, L, X6.map((x) => L - x).reverse(), 2); post(q, L - 0.3, 16); pipe(q, 0.3, 15.3, 'metal#d3d3d1'); fence(q, 0.1, L - 0.9, 1.05); } },
  { edges: [0], L: 10.4, x: X3, holes: X3.map((x) => sash(x)), draw: (q, L) => { wingOf(q, L, X3, 7); } }]);

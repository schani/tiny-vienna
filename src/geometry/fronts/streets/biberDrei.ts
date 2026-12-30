import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { bouquet, bowBalcony, bowBay, bowRail, bowRim, canopy, cartouche, curl, IRONS } from './biberKit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { blocks, corbels, pierced, pil, trellis } from './ringPieces';
import { jamb, slim } from './schillerPieces';
import { turned } from './schillerRow';
import { eaves, house, pipe } from './viertelKit';

/** Biberstraße 3 (about 1905): two bowed bays tied together by one long balcony on scrolls, round iron canopies, a curved gable over the middle. After a photograph of Commons, see photos.md. */

const W: Mat = '#d8d3c4', S: Mat = '#dcd7c9', L0: Mat = '#d3cebf', D: Mat = 'sash#dfdcd0', DARK: Mat = 'sash#4b4a45';
const X = [1.43, 2.87, 6.9, 10.67, 12.97, 15.27, 19.04, 23.07, 24.51], BAY = [6.9, 19.04], MID = [10.67, 12.97, 15.27], PAIR = [2.15, 23.79], EDGE = [0, 4.3, 21.64, 25.94];
/** low arch over a window: a moulding of `w`, foot at y */
const low = (q: Part, x: number, half: number, y: number, rise: number, w: number, d: number): void => { const r = (half * half + rise * rise) / (2 * rise), t = Math.asin(half / r); q.arc(S, x, y + rise - r, r, r + w, 0, d, Math.PI / 2 - t, Math.PI / 2 + t, 10); };
const crown = (q: Part, x: number): void => {
  // the bay: ground storey of the balcony, two window bands, balcony with an iron rail and the canopy over it
  const B = bowBay(q, x, 2.4, 0.9, { y0: 7.95, y1: 20.75, wall: W, trim: S, sash: D, floors: [[8.75, 11.05], [13.15, 15.25], [16.95, 19.2]], at: [[0, 1.62]] });
  for (const [a, b, e] of [[12.0, 12.18, 0.08], [12.18, 12.42, 0.2], [13.1, 13.24, 0.1], [19.75, 19.95, 0.1], [19.95, 20.2, 0.16], [20.45, 20.6, 0.2], [20.6, 20.78, 0.32]]) B.rim(a, b, e, S);
  q.detail(0.05, () => { for (const [y0, y1] of [[8.9, 11.9], [13.4, 19.6]]) for (let y = y0; y < y1; y += 0.42) for (const s of [-1, 1]) turned(q, L0, x, 0.9 - B.r, s > 0 ? B.t * 0.62 : -B.t, s > 0 ? B.t : -B.t * 0.62, 3, [[B.r, y], [B.r + 0.045, y + 0.04], [B.r + 0.045, y + 0.35], [B.r, y + 0.39]]); });
  B.face(0, (g) => {
    for (const [lo, hi] of [[8.75, 11.05], [13.15, 15.25], [16.95, 19.2]]) jamb(g, S, 1, 0.7, lo, hi, 0.13, 0.08); for (const s of [-1, 1]) { slim(g, S, 1 + s * 0.98, 0.22, 8.7, 11.3, 0.12); g.box(S, 1 + s * 0.98 - 0.16, 1 + s * 0.98 + 0.16, 11.3, 11.5, 0, 0.3, true); }
    // broken hoods with a head below and a shell above
    curl(g, S, 1, 11.5, 1.25, 0.62, 0.42); g.ball(S, [1, 11.52, 0.14], [0.17, 0.24, 0.17], 9); g.prism(S, [[0.7, 11.05], [1.3, 11.05], [1.2, 11.4], [0.8, 11.4]], 0, 0.16); g.detail(0.1, () => { for (let k = -3; k <= 3; k++) g.limb(S, [1, 11.72, 0.16], [1 + k * 0.12, 12.1 - Math.abs(k) * 0.05, 0.12], 0.03, 0.06, 5); for (const s of [-1, 1]) g.limb(S, [1 + s * 0.2, 11.3, 0.14], [1 + s * 0.62, 11.42, 0.06], 0.07, 0.03, 5); });
    curl(g, S, 1, 15.75, 1.2, 0.5, 0.36); cartouche(g, S, 1, 15.95, 1.5, 1.0, 0.03); g.box(S, 0.2, 1.8, 16.76, 16.92, 0, 0.16, true); g.prism(S, [[0.88, 19.2], [1.12, 19.2], [1.18, 19.62], [0.82, 19.62]], 0, 0.16);
  });
  // cut parapet of the long balcony before the bay, and what carries it
  bowRim(q, S, x, 2.5, 1.12, 7.5, 7.7, 0, 0.5); bowRim(q, S, x, 2.5, 1.12, 7.7, 7.95, 0.12, 0.5); for (const s of [-1, 1]) { bracket(q, S, x + s * 1.75, 6.05, 7.5, 0, 0.85, 0.42); q.ball(S, [x + s * 1.75, 5.95, 0.1], [0.2, 0.26, 0.1], 7); } cartouche(q, S, x, 7.1, 1.9, 0.62, 0.05); turned(q, S, x, 0, -1.5, 1.5, 12, [[0.2, 7.0], [0.62, 7.15], [0.95, 7.5]]);
  const P = bowBay(q, x, 2.5, 1.12, { y0: 7.95, y1: 8.72, wall: S, trim: S, sash: D, floors: [], at: [] }); P.rim(8.6, 8.74, 0.07, S); for (const a of [-0.62, 0, 0.62]) P.face(a * P.t, (g) => pierced(g, S, a ? 0.55 : 0.35, a ? 1.45 : 1.65, 8.06, 0.52, 0.01, 'keys', 0.04)); turned(q, S, x, 1.12 - P.r, -P.t, P.t, 8, [[P.r, 8.72], [P.r - 0.24, 8.72]]);
  // balcony on top
  bowRail(q, x, 1.5, 0.86, 20.78, 0.95); for (const s of [-1, 1]) { const p = B.at(s * B.t * 0.74, -0.12); q.box(S, p[0] - 0.24, p[0] + 0.24, 20.78, 21.75, p[1] - 0.2, p[1] + 0.14, true); q.box(S, Math.min(p[0], x + s * 2.4), Math.max(p[0], x + s * 2.4), 20.78, 21.7, 0, 0.22, true); }
  turned(q, 'metal#8c8f8c', x, 0.9 - B.r, -B.t, B.t, 8, [[B.r, 20.79], [B.r - 0.9, 20.8]]); canopy(q, x, 23.5, 1.75, 1.0);
  q.box(S, x - 1.25, x + 1.25, 23.1, 23.24, 0, 0.12, true); cartouche(q, S, x, 23.42, 1.2, 0.5, 0.04);
  // the cornice rises over it in a bow
  const n = 12, f = (k: number): Pt2 => { const a = -1 + (2 * k) / n; return [x + a * 2.35, 24.95 + 1.35 * Math.sqrt(Math.max(0, 1 - a * a * 0.96))]; }; for (let k = 0; k < n; k++) { const a = f(k), b = f(k + 1); q.prism(S, [[a[0], a[1]], [b[0], b[1]], [b[0], b[1] + 0.3], [a[0], a[1] + 0.3]], 0, 0.86); q.prism(W, [[a[0], 24.2], [b[0], 24.2], b, a], -0.3, 0.12); q.quad('metal#6f7677', [a[0], a[1] + 0.31, 0.9], [b[0], b[1] + 0.31, 0.9], [b[0], b[1] + 0.31, -1.4], [a[0], a[1] + 0.31, -1.4]); q.on([(a[0] + b[0]) / 2 - 0.5, 0.12], [(a[0] + b[0]) / 2 + 0.5, 0.12], (g) => bracket(g, S, 0.5, (a[1] + b[1]) / 2 - 0.36, (a[1] + b[1]) / 2 + 0.02, 0, 0.5, 0.16)); }
  // door to the balcony, small stone balcony of the mezzanine
  jamb(q, S, x, 0.85, 4.05, 6.55, 0.14, 0.08); bowBalcony(q, S, x, 1.45, 4.05, 0.85, { rail: 'none' }); const M = bowBay(q, x, 1.4, 0.8, { y0: 4.05, y1: 4.98, wall: S, trim: S, sash: D, floors: [], at: [] }); M.rim(4.86, 5.0, 0.06, S); for (const a of [-0.6, 0.6]) M.face(a * M.t, (g) => pierced(g, S, 0.62, 1.38, 4.2, 0.58, 0.01, 'keys', 0.04)); turned(q, S, x, 0.8 - M.r, -M.t, M.t, 6, [[M.r, 4.98], [M.r - 0.2, 4.98]]);
};
const holes: Hole[] = [
  { x: PAIR[0], w: 2.3, lo: 0.25, hi: 3.15, as: 'shop', kind: 'art', m: 'metal#3a3b3b', cols: 1, ring: 0 }, { x: BAY[0], w: 1.95, lo: 0.05, hi: 3.0, as: 'glazed', kind: 'art', m: 'metal#d2cfc5', cols: 2, bars: true, ring: 0 },
  ...MID.map((x): Hole => ({ x, w: 1.6, lo: 0.6, hi: 2.95, as: 'shop', kind: 'art', m: 'metal#d2cfc5', cols: 1, ring: 0 })), { x: BAY[1], w: 1.95, lo: 0, hi: 3.0, as: 'door', m: 'sash#3b3029', light: 'glass', deep: 0.45, ring: 0 }, { x: PAIR[1], w: 2.3, lo: 0.25, hi: 3.15, as: 'shop', kind: 'art', m: 'metal#3a3b3b', cols: 2, ring: 0 },
];
export const Bib3 = house({
  key: 'bib3', house: 'context-3001', photos: ['commons:Biberstraße 04.JPG', 'commons:Biberstraße 03.JPG'], top: 25.9, foot: 3.4, wall: W, trim: S, rough: L0, base: L0, sashes: D, ground: { course: 0.46, len: 9, deep: 0.05, foot: [0.45, 0.08, '#8f8b82'] },
  sides: [{ edges: [10], L: 25.94, x: X, holes, rows: { 1: { bays: { 2: { w: 1.7, lo: 4.05, hi: 6.55 }, 6: { w: 1.7, lo: 4.05, hi: 6.55 } } }, 2: { bays: { 2: null, 6: null } }, 3: { bays: { 2: null, 6: null } }, 4: { bays: { 2: null, 6: null } }, 5: { bays: { 2: { w: 1.7, lo: 20.9, hi: 23.05, arch: false, sash: [3, 2] }, 6: { w: 1.7, lo: 20.9, hi: 23.05, arch: false, sash: [3, 2] } } } }, draw: (q, L) => {
    eaves(q, L, 25.88, 0.75, 0.4, -0.8, 'metal#6f7677'); veil(q, X.filter((x) => !BAY.includes(x)), [[8.75, 11.0, 0.95], [13.15, 15.2, 0.95], [16.75, 19.0, 0.95]], 4); for (const x of BAY) crown(q, x);
    // pairs at the ends: flat stones over the shop, a shield under the balcony, one frame for both windows on each floor
    for (const c of PAIR) {
      for (const k of [-2, -1, 0, 1, 2]) q.prism(S, [[c + k * 0.42 - 0.19, 3.2], [c + k * 0.42 + 0.19, 3.2], [c + k * 0.5 + 0.22, 3.72], [c + k * 0.5 - 0.22, 3.72]], 0, k ? 0.07 : 0.14); q.box(S, c - 1.45, c + 1.45, 4.46, 4.6, 0, 0.16, true);
      for (const s of [-1, 1]) { low(q, c + s * 0.72, 0.52, 6.75, 0.24, 0.12, 0.08); q.box(S, c + s * 1.3 - 0.05, c + s * 1.3 + 0.05, 4.6, 6.8, 0, 0.07); } cartouche(q, S, c, 7.25, 1.8, 0.7, 0.03); q.box(S, c - 0.16, c + 0.16, 4.6, 6.95, 0, 0.05);
      for (const [lo, hi] of [[8.75, 11.0], [13.15, 15.2], [16.75, 19.0]]) { for (const s of [-1, 1]) jamb(q, S, c + s * 0.72, 0.48, lo, hi, 0.1, 0.07); }
      for (const s of [-1, 1]) q.detail(0.1, () => { q.box(S, c + s * 0.72 - 0.62, c + s * 0.72 + 0.62, 11.28, 11.42, 0, 0.14, true); q.ball(S, [c + s * 0.72, 11.18, 0.06], [0.17, 0.17, 0.1], 6); for (const t of [-1, 1]) q.limb(S, [c + s * 0.72 + t * 0.12, 11.16, 0.06], [c + s * 0.72 + t * 0.5, 11.22, 0.02], 0.06, 0.02, 5); });
      for (const s of [-1, 1]) q.on([c + s * 0.72 - 0.6, 0.06], [c + s * 0.72 + 0.6, 0.06], (g, l) => pierced(g, S, 0, l, 8.02, 0.55, 0, 'keys', 0.04));
      q.balustrade(S, c - 1.25, c - 0.2, 12.42, 0.72, 0.04, 0.22, 0.2); q.balustrade(S, c + 0.2, c + 1.25, 12.42, 0.72, 0.04, 0.22, 0.2); q.box(S, c - 0.2, c + 0.2, 12.42, 13.14, 0, 0.26, true);
      q.box(S, c - 1.3, c + 1.3, 15.42, 15.54, 0, 0.12, true); cartouche(q, S, c, 15.95, 2.0, 0.86, 0.03); q.box(S, c - 1.32, c + 1.32, 16.52, 16.7, 0, 0.2, true); for (const s of [-1, 1]) { q.prism(S, [[c + s * 0.72 - 0.1, 19.0], [c + s * 0.72 + 0.1, 19.0], [c + s * 0.72 + 0.17, 19.55], [c + s * 0.72 - 0.17, 19.55]], 0, 0.17); bouquet(q, S, c + s * 1.62, 21.7, 1.3); }
      for (const s of [-1, 1]) { const x = c + s * 1.66; q.box(S, x - 0.34, x + 0.34, 12.42, 13.2, 0, 0.26, true); pil(q, S, x, 0.52, 13.2, 19.75, 0.15, { ionic: true }); }
    }
    // middle: three windows between pilasters, small bowed balcony before the second
    for (const [i, x] of MID.entries()) {
      for (const k of [-1, 0, 1]) q.prism(S, [[x + k * 0.5 - 0.23, 3.02], [x + k * 0.5 + 0.23, 3.02], [x + k * 0.58 + 0.26, 3.55], [x + k * 0.58 - 0.26, 3.55]], 0, k ? 0.07 : 0.14); low(q, x, 0.52, 6.75, 0.24, 0.12, 0.08); q.prism(S, [[x - 0.1, 6.95], [x + 0.1, 6.95], [x + 0.15, 7.3], [x - 0.15, 7.3]], 0, 0.14);
      for (const [lo, hi] of [[8.75, 11.0], [13.15, 15.2], [16.75, 19.0]]) jamb(q, S, x, 0.48, lo, hi, 0.13, 0.07); q.box(S, x - 0.72, x + 0.72, 16.52, 16.7, 0, 0.18, true); q.prism(S, [[x - 0.1, 19.0], [x + 0.1, 19.0], [x + 0.17, 19.55], [x - 0.17, 19.55]], 0, 0.17);
      if (i === 1) { for (const s of [-1, 1]) q.prism(S, s > 0 ? [[x, 15.98], [x + 0.95, 15.66], [x + 0.95, 15.78], [x, 16.12]] : [[x - 0.95, 15.66], [x, 15.98], [x, 16.12], [x - 0.95, 15.78]], 0, 0.3); cartouche(q, S, x, 15.75, 1.1, 0.6, 0.04); } else { q.box(S, x - 0.7, x + 0.7, 15.42, 15.54, 0, 0.12, true); cartouche(q, S, x, 15.95, 1.35, 0.8, 0.03); q.balustrade(S, x - 0.62, x + 0.62, 12.42, 0.72, 0.04, 0.22, 0.2); }
      if (i !== 1) q.detail(0.1, () => { q.box(S, x - 0.62, x + 0.62, 11.28, 11.42, 0, 0.14, true); q.ball(S, [x, 11.18, 0.06], [0.17, 0.17, 0.1], 6); for (const t of [-1, 1]) q.limb(S, [x + t * 0.12, 11.16, 0.06], [x + t * 0.5, 11.22, 0.02], 0.06, 0.02, 5); });
      q.detail(0.1, () => { q.arc(S, x, 22.65, 0.5, 0.64, 0, 0.08, 0, Math.PI, 12); q.ball(S, [x, 23.42, 0.05], [0.16, 0.24, 0.1], 7); for (const t of [-1, 1]) q.limb(S, [x + t * 0.12, 23.45, 0.05], [x + t * 0.42, 23.3, 0.02], 0.06, 0.02, 5); });
    }
    bowBalcony(q, S, MID[1], 1.05, 12.42, 0.95, { drop: 1.05, rail: 'stone', h: 0.86, w: 0.3 }); for (const x of [9.52, 11.82, 14.12, 16.42]) { q.box(S, x - 0.3, x + 0.3, 12.42, 13.2, 0, 0.26, true); pil(q, S, x, 0.42, 13.2, 19.75, 0.14, { ionic: true }); } for (const x of [9.52, 11.82, 14.12, 16.42]) { bouquet(q, S, x, 21.5, 1.35); }
    // long balcony between the bays: floor on pairs of scrolls, parapet cut through in fields
    const [a, b] = [BAY[0] + 2.35, BAY[1] - 2.35], c = (a + b) / 2; bowRim(q, S, c, (b - a) / 2 + 0.25, 0.95, 7.5, 7.7, 0, 0.95); bowRim(q, S, c, (b - a) / 2 + 0.25, 0.95, 7.7, 7.95, 0.12, 0.95); const n = 12, r = ((b - a) ** 2 / 4 + 0.3 ** 2) / 0.6; const z = (v: number): number => 0.85 + Math.sqrt(Math.max(0, r * r - (v - c) ** 2)) - r + 0.0; for (let k = 0; k < n; k++) { const u = a + ((b - a) * k) / n, v = a + ((b - a) * (k + 1)) / n; q.quad(L0, [u, 7.95, 0], [u, 7.95, z(u)], [v, 7.95, z(v)], [v, 7.95, 0]); q.quad(L0, [v, 7.53, 0], [v, 7.53, z(v)], [u, 7.53, z(u)], [u, 7.53, 0], 0.7); }
    const m = 6; for (let k = 0; k < m; k++) { const u = a + ((b - a) * k) / m, v = a + ((b - a) * (k + 1)) / m; q.on([u, z(u)], [v, z(v)], (g, l) => { g.box(S, 0, l, 7.95, 8.72, -0.2, 0, true); g.box(S, -0.02, l + 0.02, 8.6, 8.74, -0.24, 0.07, true); pierced(g, S, 0.24, l - 0.24, 8.04, 0.54, 0.01, 'keys', 0.04); g.box(S, -0.13, 0.13, 7.95, 8.74, -0.2, 0.07, true); }); }
    for (const x of [9.55, 11.82, 14.12, 16.39]) { bracket(q, S, x, 6.35, 7.5, 0, 0.82, 0.4); q.detail(0.1, () => { for (const k of [-1, 0, 1]) q.limb(S, [x + k * 0.12, 6.35, 0.1], [x + k * 0.12, 6.0 - (k ? 0 : 0.15), 0.05], 0.06, 0.03, 5); }); }
    // iron rails before the round-headed windows of the top floor
    for (const x of X) if (!BAY.includes(x)) { trellis(q, x - 0.62, x + 0.62, 20.92, 0.82, 0.2, IRONS); for (const s of [-1, 1]) q.box(S, x + s * 0.68 - 0.06, x + s * 0.68 + 0.06, 20.9, 21.82, 0, 0.26); }
    for (const c of PAIR) for (const s of [-1, 1]) q.arc(S, c + s * 0.72, 22.65, 0.5, 0.6, 0, 0.07, 0, Math.PI, 10);
    blocks(q, S, 0, L, 19.95, 20.1, 0.13, 0.32, 0.16); for (const [u, v] of [[0, 4.4], [9.4, 16.55], [21.55, L]]) corbels(q, S, u, v, 24.45, 25.0, 0.72, 0.8, 0.26);
    // curved gable over the middle, windows in its corners and a pier with an arched one
    const g = (k: number): Pt2 => { const v = -1 + k / 10; return [MID[1] + v * 4.25, 25.9 + 3.0 * (1 - v * v) ** 0.62]; }; for (let k = 0; k < 20; k++) { const u = g(k), v = g(k + 1); q.prism(W, [[u[0], 25.85], [v[0], 25.85], v, u], -0.6, -0.1); q.prism(S, [u, v, [v[0], v[1] + 0.2], [u[0], u[1] + 0.2]], -0.6, 0.16); q.quad('metal#6f7677', [u[0], u[1] + 0.21, 0.18], [v[0], v[1] + 0.21, 0.18], [v[0], v[1] + 0.21, -2.2], [u[0], u[1] + 0.21, -2.2]); }
    q.on([MID[1] - 2, -0.1], [MID[1] + 2, -0.1], (p) => { p.box(S, 0.9, 3.1, 25.9, 29.0, 0, 0.16, true); p.box(S, 0.75, 3.25, 29.0, 29.3, 0, 0.34, true); p.box(DARK, 1.6, 2.4, 26.4, 27.6, 0.16, 0.19); p.arc(DARK, 2, 27.6, 0, 0.4, 0.16, 0.19, 0, Math.PI, 8); p.arc(S, 2, 27.6, 0.4, 0.54, 0.16, 0.26, 0, Math.PI, 10); for (const s of [-1, 1]) { p.box(S, 2 + s * 0.47 - 0.07, 2 + s * 0.47 + 0.07, 26.3, 27.6, 0.16, 0.26); pil(p, S, 2 + s * 0.86, 0.3, 26.0, 28.7, 0.24, { ionic: true }); p.box(DARK, 2 + s * 2.1 - 0.62, 2 + s * 2.1 + 0.62, 26.35, 27.5, 0.0, 0.03); p.box(D, 2 + s * 2.1 - 0.03, 2 + s * 2.1 + 0.03, 26.35, 27.5, 0.03, 0.05); jamb(p, S, 2 + s * 2.1, 0.62, 26.35, 27.5, 0.1, 0.07); } cartouche(p, S, 2, 28.35, 1.3, 0.6, 0.17); });
    pipe(q, 0.12, 24.2, '#c4bfb1'); q.box('#24305c', 17.36, 17.66, 2.72, 2.98, 0.06, 0.1); letters(q, '#e6e6e2', '3', 17.51, 2.85, 0.15, 0.102, 0.24, 0.004, true); void EDGE;
  } }],
  rows: plainRow([[3.4, 7.7, 4.6, 6.95], [7.7, 12.1, 8.75, 11.0], [12.1, 16.4, 13.15, 15.2], [16.4, 20.6, 16.75, 19.0], [20.6, 25.9, 20.95, 23.1]], { w: 0.96, frame: 0, sash: [2, 2], sill: false, face: 'plain' }, [{ w: 1.04, face: 'bands', course: 0.46, len: 9, deep: 0.05, wall: L0 }, { face: 'bands', course: 0.42, len: 9, deep: 0.04 }, {}, {}, { arch: true, w: 0.96 }]),
  members: [{ is: 'cornice', y: [7.5, 7.95], d: 0.24, under: 'none' }, { is: 'belt', y: [8.6, 8.74], d: 0.1 }, { is: 'cornice', y: [12.04, 12.42], d: 0.3, under: 'none' }, { is: 'belt', y: [13.1, 13.2], d: 0.08 }, { is: 'belt', y: [19.75, 19.95], d: 0.1 }, { is: 'cornice', y: [20.45, 20.9], d: 0.38, under: 'none' }, { is: 'belt', y: [24.2, 24.42], d: 0.14 }, { is: 'cornice', y: [25.0, 25.9], d: 0.92, under: 'none' }],
});

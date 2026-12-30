import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { oriel } from './bayKit';
import { letters, type Hole } from './herrengassePieces';
import { old } from './inferred';
import { plainRow, stucco } from './krugerPieces';
import { archway, col, corbels, field, OAK, scrolls } from './ringPieces';
import { eaves, even, house, pipe } from './viertelKit';

/** Krugerstraße 18, Schulerstraße 18 and 20, Singerstraße 14: photographs show no more of them than a portal or an edge, or nothing; the rest is inferred, see photos.md. */

/** blocks with a broken face: courses of `h`, every block a small relief of its own */
const rocky = (q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, h = 0.46, len = 0.95): void => {
  const rows = Math.max(1, Math.round((y1 - y0) / h)), u = (y1 - y0) / rows, rnd = (a: number, b: number): number => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let r = 0; r < rows; r++) { const n = Math.max(1, Math.round((x1 - x0) / len)), w = (x1 - x0) / n, half = n > 1 && r % 2 ? w / 2 : 0; for (let i = 0; i < n + (half ? 1 : 0); i++) {
    const a = Math.max(x0, x0 + i * w - half) + 0.015, b = Math.min(x1, x0 + (i + 1) * w - half) - 0.015, c = y0 + r * u + 0.015, d = c + u - 0.03, nx = Math.max(2, Math.round((b - a) / 0.24)), ny = 3, z = (k: number, l: number): number => k === 0 || l === 0 || k === nx || l === ny ? 0.05 : 0.09 + 0.09 * rnd(x0 * 3 + i * 9.7 + k, y0 + r * 5.3 + l * 1.9);
    q.box(m, a, b, c, d, 0, 0.05); q.detail(0.1, () => { for (let k = 0; k < nx; k++) for (let l = 0; l < ny; l++) { const X = (t: number): number => a + ((b - a) * t) / nx, Y = (t: number): number => c + ((d - c) * t) / ny; q.quad(m, [X(k), Y(l), z(k, l)], [X(k + 1), Y(l), z(k + 1, l)], [X(k + 1), Y(l + 1), z(k + 1, l + 1)], [X(k), Y(l + 1), z(k, l + 1)]); } });
  } }
};

// ---------------------------------------------------------------- Krugerstraße 18 / Schwarzenbergstraße 2: cream-white, broken blocks at the foot and courses above them, the portal with its columns, split gable and round balcony after photographs, a bay with a round cap at the south end

const C8: Mat = '#d2ccbd', C8b: Mat = '#dad5c8', W8: Mat = 'sash#dcdad3', BRG: Mat = 'sash#4a2b20';
const low8 = (q: Part, L: number, holes: Hole[]): void => { const e = holes.map((h): [number, number] => [h.x - h.w / 2 - 0.12, h.x + h.w / 2 + 0.12]).sort((a, b) => a[0] - b[0]); let x = 0.02; for (const [a, b] of [...e, [L - 0.02, L]] as Array<[number, number]>) { if (a - x > 0.3) rocky(q, C8b, x, a, 0.84, 2.75, 0.48); if (a - x > 0.06) q.box(C8b, x - (x > 0.1 ? 0.1 : 0.02), a + (a < L - 0.1 ? 0.1 : 0.02), 2.78, 3.0, 0, 0.13, true); x = b; } };
const win8 = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.35, lo: 1.05, hi: 3.95, as: 'sash', m: BRG, ring: 0, wedge: 0.36, arch: true, cols: 2, rows: 2, ...o });
const K8a = [win8(1.35, { as: 'glazed', kind: 'art', w: 1.7, lo: 0.35, m: BRG }), win8(3.8, { as: 'glazed', kind: 'art', w: 1.7, lo: 0.35 }), win8(6.2)], K8b = [win8(1.3), win8(3.75, { as: 'glazed', kind: 'art', w: 1.8, lo: 0.35 }), win8(6.1, { as: 'glazed', kind: 'art', w: 1.8, lo: 0.35 })];
const S8 = [1.95, 5.05, 7.6, 10.1, 12.4], S8g = [win8(1.95, { w: 1.8, as: 'glazed', kind: 'bar', lo: 0.35 }), win8(5.05, { w: 1.8, as: 'glazed', kind: 'bar', lo: 0.35 }), { ...win8(7.6, { w: 1.5 }), lo: -1, as: 'door' as const, m: OAK, light: 'glass' as const, deep: 0.45 }, win8(10.1, { w: 1.8, as: 'glazed', kind: 'bar', lo: 0.35 }), win8(12.4, { w: 1.5 })];
const portal8 = (q: Part): void => {
  const c = 2.06, M = C8b; for (const s of [-1, 1]) { rocky(q, M, c + s * 1.62 - 0.36, c + s * 1.62 + 0.36, 0.42, 0.98, 0.56, 0.8); q.box(M, c + s * 1.62 - 0.4, c + s * 1.62 + 0.4, -0.6, 0.42, 0, 0.66, true); q.box(M, c + s * 1.62 - 0.36, c + s * 1.62 + 0.36, 0.42, 1.02, 0, 0.58, true); q.box(M, c + s * 1.62 - 0.33, c + s * 1.62 + 0.33, 1.02, 1.42, 0, 0.6, true); col(q, M, c + s * 1.62, 0.34, 1.42, 4.55, 0.215); q.box(M, c + s * 1.62 - 0.34, c + s * 1.62 + 0.34, 4.55, 5.0, 0, 0.62, true); q.box(M, c + s * 1.62 - 0.3, c + s * 1.62 + 0.3, 5.0, 5.42, 0, 0.56, true); q.detail(0.08, () => { for (const t of [-0.14, 0, 0.14]) q.box('#b7b1a1', c + s * 1.62 + t - 0.03, c + s * 1.62 + t + 0.03, 5.06, 5.36, 0.56, 0.565); }); }
  // jambs, the arch over the door, the pointed moulding above it with its scrolls and leaves
  archway(q, M, c, 1.72, 4.0, { rim: 0.2, d: 0.14, impost: 0.2 }); const og = (r: number): Array<[number, number]> => Array.from({ length: 15 }, (_, k): [number, number] => { const t = -1 + k / 7; return [c + t * (1.12 + r), 3.05 + r * 0.6 + (1 - t * t) * 1.15 + Math.max(0, 1 - Math.abs(t) * 2.2) * 0.22]; }); const a = og(0), b = og(0.13); q.curve(() => { for (let k = 0; k < 14; k++) { q.quad(M, [...a[k], 0.2], [...a[k + 1], 0.2], [...b[k + 1], 0.26], [...b[k], 0.26]); q.quad(M, [...b[k], 0.26], [...b[k + 1], 0.26], [...b[k + 1], 0], [...b[k], 0]); q.quad(M, [...a[k + 1], 0.2], [...a[k], 0.2], [...a[k], 0], [...a[k + 1], 0]); } });
  scrolls(q, M, c - 0.55, c + 0.55, 4.5, 0.3, 0.24); q.ball(M, [c, 4.55, 0.26], [0.13, 0.2, 0.1], 8); for (const s of [-1, 1]) q.arc(M, c + s * 1.16, 3.0, 0.05, 0.11, 0.1, 0.24, 0, Math.PI * 2, 10);
  // entablature swinging out in the middle, with grooved blocks
  const swing = (t: number): number => 0.42 + 0.42 * Math.max(0, 1 - t * t) ** 1.5, N = 12; for (const [y0, y1, d] of [[4.72, 4.86, 0.02], [4.86, 5.42, -0.06], [5.42, 5.56, 0.1], [5.56, 5.72, 0.22]] as const) for (let k = 0; k < N; k++) { const t0 = -1 + (2 * k) / N, t1 = t0 + 2 / N, xa = c + t0 * 1.3, xb = c + t1 * 1.3, za = swing(t0) + d, zb = swing(t1) + d; q.quad(M, [xa, y0, za], [xb, y0, zb], [xb, y1, zb], [xa, y1, za]); q.quad(M, [xa, y1, za], [xb, y1, zb], [xb, y1, 0], [xa, y1, 0]); q.quad(M, [xb, y0, zb], [xa, y0, za], [xa, y0, 0], [xb, y0, 0]); }
  q.detail(0.08, () => { for (const t of [-0.66, -0.34, 0, 0.34, 0.66]) { const z = swing(t) - 0.06; q.box(M, c + t * 1.3 - 0.12, c + t * 1.3 + 0.12, 4.9, 5.38, z - 0.05, z + 0.035); for (const u of [-0.06, 0, 0.06]) q.box('#b7b1a1', c + t * 1.3 + u - 0.012, c + t * 1.3 + u + 0.012, 4.98, 5.34, z + 0.035, z + 0.038); } });
  // halves of the gable on both sides, balcony with its rail of stone between them
  for (const s of [-1, 1]) { q.box(M, c + s * 1.5 - 0.62, c + s * 1.5 + 0.62, 5.56, 5.74, 0, 0.78, true); const o: Array<[number, number]> = [[c + s * 2.14, 5.74], [c + s * 0.9, 5.74], [c + s * 0.9, 6.36], [c + s * 2.14, 5.86]]; q.prism(M, s > 0 ? [o[1], o[0], o[3], o[2]] : o, 0, 0.8); q.quad('metal#80867f', [c + s * 0.88, 6.38, 0.83], [c + s * 0.88, 6.38, 0], [c + s * 2.18, 5.87, 0], [c + s * 2.18, 5.87, 0.83]); q.quad('metal#80867f', [c + s * 2.18, 5.87, 0.83], [c + s * 2.18, 5.87, 0], [c + s * 0.88, 6.38, 0], [c + s * 0.88, 6.38, 0.83]); }
  q.curve(() => { for (const [y0, y1, r] of [[5.72, 5.9, 0.95], [6.36, 6.48, 0.93], [5.9, 5.96, 0.9]] as const) for (let k = 0; k < 10; k++) { const A = Math.PI * (k / 10), B = Math.PI * ((k + 1) / 10), P = (t: number, y: number, rr: number = r): [number, number, number] => [c + Math.cos(t) * rr * 0.93, y, 0.1 + Math.sin(t) * rr]; q.quad(M, P(B, y0), P(A, y0), P(A, y1), P(B, y1)); q.quad(M, P(B, y1), P(A, y1), P(A, y1, 0.7), P(B, y1, 0.7)); } }); for (let k = 0; k <= 12; k++) { const A = (Math.PI * k) / 12; q.limb(M, [c + Math.cos(A) * 0.8, 5.94, 0.1 + Math.sin(A) * 0.86], [c + Math.cos(A) * 0.8, 6.38, 0.1 + Math.sin(A) * 0.86], 0.05, 0.035, 6); }
};
/** three windows close together over the portal, storey by storey as beside it */
const middle8 = (q: Part): void => { for (const x of [0.76, 2.06, 3.36]) for (const [i, [lo, hi]] of [[6.95, 9.88], [11.85, 14.68], [16.65, 19.14], [21.05, 23.13]].entries()) { for (const s of [-1, 1]) q.box(C8b, x + s * 0.55 - 0.08, x + s * 0.55 + 0.08, lo, hi + 0.1, 0, 0.09, true); q.box(C8b, x - 0.63, x + 0.63, hi + 0.08, hi + 0.22, 0, 0.12, true); if (i) q.box(C8b, x - 0.63, x + 0.63, lo - 0.14, lo, 0, 0.18, true); if (i < 3) q.box(C8b, x - 0.64, x + 0.64, hi + 0.4, hi + 0.52, 0, 0.26, true); } for (const x of [0.1, 4.02]) for (const [a, b] of [[6.4, 10.4], [11.2, 15.2], [15.9, 19.7]]) q.box(C8b, x - 0.1, x + 0.1, a, b, 0, 0.12, true); };
const cap8 = (q: Part): void => {
  const c = 1.95; oriel(q, { c, half: 1.05, out: 0.75, slant: 0.42, y0: 6.0, y1: 19.55, floors: [[6.95, 9.6], [11.85, 14.4], [16.65, 18.75]], wall: C8, trim: C8b, sash: W8, n: 1, w: 1.25, side: 0.42 });
  for (const s of [-1, 1]) bracket(q, C8b, c + s * 0.85, 4.75, 5.75, 0, 0.66, 0.3); q.box(C8b, c - 1.5, c + 1.5, 5.75, 6.02, 0, 0.8, true); q.box(C8b, c - 1.42, c + 1.42, 19.4, 19.65, 0, 0.92, true);
  q.curve(() => { const R = [[1.45, 19.65], [1.38, 19.98], [1.18, 20.3], [0.85, 20.58], [0.4, 20.76], [0.03, 20.82]]; for (let j = 0; j + 1 < R.length; j++) for (let k = 0; k < 10; k++) { const A = (Math.PI * k) / 10, B = (Math.PI * (k + 1)) / 10, P = (t: number, [r, y]: number[]): [number, number, number] => [c + Math.cos(t) * r, y, Math.sin(t) * r * 0.62]; q.quad('metal#6f7a76', P(B, R[j]), P(A, R[j]), P(A, R[j + 1]), P(B, R[j + 1])); } }); q.ball('metal#6f7a76', [c, 20.9, 0.12], 0.12, 7);
};
export const Kr18 = old({
  key: 'kr18', house: 'r2449054', photos: ['commons:Wien Innere Stadt Krugerstraße 18 861.jpg', 'commons:Wien Innere Stadt Krugerstraße 18 862.jpg'], top: 25.8, foot: 5.9, wall: C8, trim: C8b, plinth: '#a7a5a3', sash: W8, roof: 'metal#757b78', storeys: [1.08, 1.06, 0.98, 0.88], hoods: ['gable', 'bow', 'slab', 'ledge'], aprons: ['balusters', 'panel', 'panel', 'none'], face: ['joints', 'plain', 'plain', 'plain'], posts: ['none', 'pilasters', 'none', 'none'], keys: [true, false, false, false], quoins: true, under: 'brackets', step: 0.7, frieze: 'stucco', low: { arch: true, w: 1.5, hi: 3.95, course: 0.46 },
  sides: [
    { edges: [0, 1, 2], L: 13.69, x: S8, cut: S8g, draw: (q) => { low8(q, 13.69, S8g); cap8(q); q.box('#1f3a2c', 8.75, 11.45, 4.5, 5.02, 0, 0.12, true); letters(q, '#d9c07a', '1516 Brewing Company', 10.1, 4.76, 0.27, 0.125, 2.5, 0.01, true); pipe(q, 13.45, 24.9, 'metal#8c908d'); } },
    { edges: [3], L: 7.64, x: [1.35, 3.8, 6.2], cut: K8a, draw: (q) => { low8(q, 7.64, K8a); } },
    { edges: [4], L: 0.58, x: [], cut: [], bare: true },
    { edges: [5, 6, 7], L: 4.12, x: [0.76, 2.06, 3.36], w: 0.94, bare: true, cut: [{ x: 2.06, w: 1.72, lo: -1, hi: 4.0, arch: true, as: 'door', m: 'sash#5a2c1e', light: 'glass', ring: 0, deep: 0.5 }], draw: (q) => { portal8(q); middle8(q); q.box('#e4e2da', 1.92, 2.2, 2.92, 3.16, -0.42, -0.4); } },
    { edges: [8], L: 0.56, x: [], cut: [], bare: true },
    { edges: [9], L: 7.32, x: [1.3, 3.75, 6.1], cut: K8b, draw: (q) => { low8(q, 7.32, K8b); q.box('#2b2c2d', 2.7, 7.15, 4.5, 4.96, 0, 0.1, true); letters(q, '#d8d2c2', 'Schwab & Patzl', 4.92, 4.73, 0.26, 0.105, 3.4, 0.01, true); pipe(q, 7.2, 24.9, 'metal#8c908d'); } },
  ],
});

// ---------------------------------------------------------------- Schulerstraße 20: grey-brown rough plaster and white windows in pairs, round arches and an iron balcony on the third floor (its edge beside no. 22 is on a photograph), the shape of the rest inferred

const G20: Mat = '#9b948a', G20b: Mat = '#aaa398', W20: Mat = 'sash#d9dad6', IR20: Mat = 'iron#26282a', L20 = 15.96, P20 = [1.35, 2.95, 5.75, 7.98, 10.21, 13.01, 14.61], M20 = [5.75, 7.98, 10.21];
const LIST20 = [[4.7, 8.6, 5.5, 7.5], [8.6, 12.5, 9.45, 11.45], [12.5, 16.6, 13.2, 15.6], [16.6, 20.3, 17.45, 19.3], [20.3, 25.4, 21.15, 22.75]] as const;
export const Sr20 = house({
  key: 'sr20', house: 'context-276', photos: ['commons:Schulerstr22.jpg'], top: 25.4, foot: 4.7, wall: G20, trim: G20b, base: G20b, sashes: W20, ground: { foot: [0.6, 0.06, '#7f7a72'], course: 0.5, len: 60, deep: 0.035, from: 0.8, to: 4.1 },
  sides: [{ edges: [3], L: L20, x: P20, rise: [[5.6, 25.4, 7.98, 26.5], [7.98, 26.5, 10.2, 25.4]], holes: [{ x: 2.15, w: 2.7, lo: 0.4, hi: 3.45, as: 'glazed', kind: 'generic2', m: 'sash#3a3d38', ring: 0, arch: false, rise: 0.25 }, { x: 5.6, w: 2.0, lo: 0.4, hi: 3.45, as: 'glazed', kind: 'generic2', m: 'sash#3a3d38', ring: 0, rise: 0.25 }, { x: 7.98, w: 1.65, lo: -1, hi: 3.7, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.18, deep: 0.5 }, { x: 10.36, w: 2.0, lo: 0.4, hi: 3.45, as: 'glazed', kind: 'generic', m: 'sash#3a3d38', ring: 0, rise: 0.25 }, { x: 13.81, w: 2.7, lo: 0.4, hi: 3.45, as: 'glazed', kind: 'generic', m: 'sash#3a3d38', ring: 0, rise: 0.25 }],
    draw: (q, L) => {
      const S = G20b;
      for (const c of [2.15, 13.81]) {
        // pairs at the ends: a post between the windows, ledges, the balcony of the third floor on two brackets
        for (const [i, [, , lo, hi]] of LIST20.entries()) { q.box(S, c - 1.45, c + 1.45, lo - 0.14, lo, 0, 0.17, true); if (i !== 2) { q.box(S, c - 1.4, c + 1.4, hi + 0.1, hi + 0.2, 0, 0.08, true); q.box(S, c - 0.17, c + 0.17, lo, hi, 0, 0.06, true); } if (i === 0) { for (const s of [-1, 1]) field(q, S, c + s * 0.8 - 0.5, c + s * 0.8 + 0.5, hi + 0.35, hi + 0.8, 0.03, 0.03); } if (i === 3) for (const s of [-1, 1]) q.detail(0.1, () => { q.arc(S, c + s * 0.8, hi + 0.45, 0.13, 0.19, 0, 0.05, 0, Math.PI * 2, 12); q.box(S, c + s * 0.8 - 0.02, c + s * 0.8 + 0.02, hi + 0.64, hi + 0.95, 0, 0.04); }); }
        for (const s of [-1, 1]) { q.arc(S, c + s * 0.8, 15.06, 0.55, 0.68, 0, 0.09, 0, Math.PI, 14); bracket(q, S, c + s * 1.05, 12.0, 12.85, 0, 0.85, 0.26); } q.box(S, c - 1.6, c + 1.6, 12.85, 13.02, 0, 1.02, true); q.box(S, c - 1.52, c + 1.52, 12.75, 12.85, 0, 0.92, true); terraceRail(q, c - 1.55, c + 1.55, 13.02, 0.96);
      }
      for (const x of M20) { for (const [i, [, , lo, hi]] of LIST20.entries()) { q.box(S, x - 0.78, x + 0.78, lo - 0.14, lo, 0, 0.17, true); if (i === 2) q.arc(S, x, 15.06, 0.55, 0.68, 0, 0.09, 0, Math.PI, 14); else q.box(S, x - 0.72, x + 0.72, hi + 0.1, hi + 0.2, 0, 0.08, true); if (i === 1) stucco(q, S, x, hi + 0.62, 0.7); } }
      // flat strips through the middle storeys, roundels at their heads
      for (const x of [4.35, 6.87, 9.1, 11.61]) { q.box(S, x - 0.2, x + 0.2, 8.9, 19.9, 0, 0.09, true); q.detail(0.1, () => { q.arc(S, x, 19.45, 0.1, 0.17, 0.09, 0.14, 0, Math.PI * 2, 12); for (const t of [-0.08, 0, 0.08]) q.box(S, x + t - 0.015, x + t + 0.015, 18.0, 19.1, 0.09, 0.12); }); }
      corbels(q, S, 0.2, L - 0.2, 24.0, 24.55, 0.6, 0.85, 0.24); eaves(q, L, 25.4, 0.95, 0.3, -0.7, 'metal#6b7174'); pipe(q, 0.16, 24.3, 'metal#7e8482');
    } }],
  rows: plainRow(LIST20, { w: 1.1, frame: 0, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.5, len: 60, deep: 0.03 }, {}, { arch: true }]),
  members: [{ is: 'cornice', y: [4.3, 4.72], d: 0.28, under: 'none' }, { is: 'belt', y: [8.4, 8.62], d: 0.14 }, { is: 'cornice', y: [20.0, 20.3], d: 0.24, under: 'none' }, { is: 'cornice', y: [24.55, 25.4], d: 0.92, under: 'none' }],
});
function terraceRail(q: Part, x0: number, x1: number, y: number, out: number): void {
  q.railing(IR20, x0, x1, y, 0.95, out - 0.03, 0.12, 0.022); q.detail(0.1, () => { for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.48) for (const s of [-1, 1]) q.arc(IR20, x + s * 0.1, y + 0.5 + s * 0.13, 0.07, 0.1, out - 0.05, out - 0.02, 0, Math.PI * 1.5, 10); });
  for (const [x, s] of [[x0, -1], [x1, 1]] as const) q.on(s < 0 ? [x, 0] : [x, out - 0.03], s < 0 ? [x, out - 0.03] : [x, 0], (p, l) => p.railing(IR20, 0, l, y, 0.95, 0, 0.12, 0.022));
}

// ---------------------------------------------------------------- Schulerstraße 18 / Kumpfgasse 1: no photograph; a house of the 1880s in warm grey-beige beside the white Neuberger Hof

export const Sr18 = old({
  key: 'sr18', house: 'context-275', top: 23.7, foot: 4.6, wall: '#bdb4a4', trim: '#c9c1b2', sash: 'sash#5b4a3c', roof: 'metal#767b78', storeys: [1.05, 1.04, 0.96, 0.86], hoods: ['slab', 'gable', 'ledge', 'ledge'], aprons: ['panel', 'balusters', 'none', 'none'], face: ['bands', 'plain', 'plain', 'plain'], posts: ['none', 'pilasters', 'none', 'none'], keys: [true, false, true, false], quoins: true, under: 'corbels', step: 0.62, frieze: 'eyes', low: { w: 1.5, hi: 3.5, course: 0.44, cellar: true }, w: 1.1,
  sides: [
    { edges: [5], L: 15.63, rise: [[5.3, 23.7, 7.85, 25.15], [7.85, 25.15, 10.4, 23.7]], n: 6, door: 2, stores: [{ x: 9.45, w: 2.9, name: 'Da Capo', kind: 'restaurant', board: '#4f2222', ink: '#dccb9a' }, { x: 13.4, w: 2.6, kind: 'restaurant' }], pipes: [0.18] },
    { edges: [0], L: 27.17, n: 10, doorX: 13.6, pipes: [26.95] },
  ],
});

// ---------------------------------------------------------------- Singerstraße 14: pale plaster in courses and a cornice on small blocks at its edge beside the bank (photograph of no. 12); the rest inferred

export const Si14 = old({
  key: 'si14', house: 'w185195994', photos: ['commons:HypobankVorarlberg in Vienna.JPG'], top: 26.1, foot: 6.1, wall: '#cbc7bd', trim: '#d4d1c8', sash: 'sash#d6d4cc', roof: 'metal#737a79', storeys: [1.08, 1.04, 0.96, 0.92], hoods: ['bow', 'slab', 'slab', 'ledge'], aprons: ['swag', 'panel', 'panel', 'none'], face: ['joints', 'joints', 'plain', 'plain'], posts: ['pilasters', 'none', 'none', 'none'], keys: [false, true, false, false], quoins: false, under: 'pairs', step: 1.5, frieze: 'scrolls', low: { w: 1.7, hi: 4.4, course: 0.5, smooth: true }, w: 1.18,
  sides: [{ edges: [0], L: 24.3, n: 8, doorX: 10.6, stores: [{ x: 1.95, w: 2.5, name: 'Cuisinarum', kind: 'home', board: '#33383b', ink: '#dcd8cc' }, { x: 5.2, w: 2.5, kind: 'home' }, { x: 16.7, w: 2.4, kind: 'generic' }, { x: 19.75, w: 2.4, kind: 'generic' }], balcony: [0, 3, 4], pipes: [24.1],
    draw: (q) => { corbels(q, '#d4d1c8', 0.1, 24.2, 5.5, 5.68, 0.26, 0.34, 0.15); for (const x of [7.6, 13.6, 22.6]) mask(q, '#d4d1c8', x, 5.0, 0.1, 0.34); } }],
});

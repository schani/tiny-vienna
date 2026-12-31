import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { arch, bar, field, hanging, moulded, pierced, rise } from './biberSpitz';
import { plants } from './laneKit';
import { letters } from './herrengassePieces';
import type { Win } from './biberWall';
import { house } from './viertelKit';

/** Wolfengasse 4, house of the guild of master builders: two storeys of pointed arches standing out before a plain Gothic front, the low gate building of 1651 with the gilt inscription across the end of the lane, behind it the blind wall of the Heiligenkreuzerhof. After photographs. See photos.md. */

const W: Mat = '#bdb4a1', T: Mat = '#b0a58d', T2: Mat = '#a0957d', J: Mat = '#a39a87', U: Mat = '#c0b8a7', LEAD: Mat = 'metal#6d6f6f', SASH: Mat = 'sash#57504a', WOOD: Mat = 'sash#46342a', DARK: Mat = '#2b2e31', GRAN: Mat = '#7b766c', IRON: Mat = 'iron#26282a';
const P0 = 4.9, BAY = 2.95, A = 4.2, L = 23.61, F = 0.4, TOP = 25.9, X = [0, 1, 2, 3, 4].map((k) => P0 + (k + 0.5) * BAY), LAST = 21.3, ARCHES = [...X, LAST], PIL = [0, 1, 2, 3, 4, 5].map((k) => P0 + k * BAY);
/** two storeys that stand out */
const GH = 0.98, GC = 0.245, GS = 2.4, FH = 1.24, FC = 0.7, FS = 7.95, FL = 5.68;
const edge = (i: number): number => (i <= 0 ? A : i >= ARCHES.length ? L : (ARCHES[i - 1] + ARCHES[i]) / 2);
/** tracery of a tall window: two lights, circle over them */
const tracery = (q: Part, x: number, sp: number, z: number, lo: number): void => {
  const h = 0.8, l = 0.4, s = sp - 0.12; q.box(T, x - 0.045, x + 0.045, lo, s + 0.1, z - 0.02, z + 0.12); for (const d of [-1, 1]) { const c = x + d * l; bar(q, T, c, l - 0.035, 0.2, s - 0.05, s, 0.07, z, z + 0.1); q.detail(0.06, () => { for (const e of [-1, 1]) q.prism(T, e < 0 ? [[c - l + 0.05, s + 0.02], [c - 0.13, s + 0.14], [c - l * 0.62, s + 0.32]] : [[c + l - 0.05, s + 0.02], [c + l * 0.62, s + 0.32], [c + 0.13, s + 0.14]], z, z + 0.07); }); }
  const y = s + 0.83; q.arc(T, x, y, 0.235, 0.3, z, z + 0.1, 0, Math.PI * 2, 12); q.detail(0.05, () => { for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; q.arc(T, x + Math.cos(a) * 0.115, y + Math.sin(a) * 0.115, 0.085, 0.12, z, z + 0.075, a - 1.9, a + 1.9, 6); } for (const d of [-1, 1]) { q.arc(T, x + d * 0.5, s + 0.62, 0.1, 0.145, z, z + 0.08, 0, Math.PI * 2, 8); q.limb(T, [x + d * 0.2, y + 0.22, z + 0.04], [x + d * 0.02, sp + rise(h, FC) - 0.04, z + 0.04], 0.03, 0.03, 4); } });
};
/** tall window of the first floor; `from`: lower edge of what can be seen */
const tall = (q: Part, x: number, zf: number, k: number, from = 0): void => {
  const lo = Math.max(FL, from), z = zf - 0.42; moulded(q, T, x, FC, lo, FS, [[FH, zf], [FH, zf + 0.06], [FH - 0.07, zf + 0.06], [FH - 0.12, zf - 0.02], [FH - 0.2, zf - 0.04], [FH - 0.25, zf - 0.16], [FH - 0.33, zf - 0.17], [0.8, z + 0.02]]);
  const s = FS - 0.12, g = Math.max(6.42, from); for (const d of [-1, 1]) { const v = { x: x + d * 0.41, w: 0.74, lo: g, hi: s + 0.05 }; q.casement(v, z - 0.06, WOOD, 1, 0); q.box(WOOD, v.x - 0.37, v.x + 0.37, 7.28, 7.35, z - 0.04, z + 0.05); }
  field(q, 'glass#33424a', x, 0.82, FC, s, FS, z - 0.05); tracery(q, x, FS, z - 0.03, g); if (from) return;
  // pierced parapet before the sill
  q.box(T2, x - 0.82, x + 0.82, FL, 6.4, z - 0.05, z + 0.1); q.box(T, x - 0.84, x + 0.84, 6.33, 6.42, z, z + 0.27, true); q.box(T, x - 0.84, x + 0.84, FL, FL + 0.1, z, z + 0.2, true); q.detail(0.05, () => { for (let i = 0; i < 4; i++) { const c = x - 0.6 + i * 0.4; q.arc(T, c, 6.05, 0.12, 0.17, z + 0.1, z + 0.17, 0, Math.PI * 2, 8); q.box(T, c + (i < 3 ? 0.18 : -0.02), c + (i < 3 ? 0.22 : 0.02), FL + 0.1, 6.33, z + 0.1, z + 0.17); if (k % 2 === i % 2) q.ball(T, [c, 6.05, z + 0.12], [0.05, 0.05, 0.03], 5); } });
};
/** what stands in the arches of the ground floor: 0 tall window over a panel, 1 glazed door, 2 dark leaf, 3 window with a grating */
const KIND = [0, 0, 1, 2, 1, 2];
const low = (q: Part, x: number, i: number): void => {
  const z = -0.1, kind = KIND[i], h = 0.62, t = 2.42; q.box(DARK, x - 0.72, x + 0.72, -0.6, 3.25, z - 0.2, z - 0.12); for (const d of [-1, 1]) q.box(WOOD, x + d * 0.65 - 0.05, x + d * 0.65 + 0.05, -0.6, t, z - 0.13, z - 0.005); moulded(q, T, x, GC, -0.9, GS, [[GH, F], [GH, F + 0.05], [GH - 0.06, F + 0.05], [GH - 0.1, F - 0.03], [GH - 0.17, F - 0.05], [GH - 0.21, F - 0.18], [GH - 0.28, F - 0.2], [h, z]]);
  field(q, DARK, x, h + 0.03, GC, t, GS, z - 0.04); q.detail(0.05, () => { for (const d of [-1, 1]) bar(q, kind > 1 ? IRON : WOOD, x + d * 0.29, 0.26, 0.12, t, t + 0.12, 0.035, z - 0.04, z); q.arc(kind > 1 ? IRON : WOOD, x, t + 0.52, 0.1, 0.13, z - 0.04, z, 0, Math.PI * 2, 8); }); q.box(WOOD, x - h, x + h, t - 0.12, t + 0.02, z - 0.04, z + 0.1, true);
  if (kind === 2) { q.box(WOOD, x - h, x + h, -0.6, t - 0.1, z - 0.1, z); for (const d of [-1, 1]) for (const [a, b] of [[0.2, 0.75], [0.9, 2.1]]) { q.box('sash#54402f', x + d * 0.31 - 0.2, x + d * 0.31 + 0.2, a, b, z, z + 0.025); q.detail(0.05, () => q.box(WOOD, x + d * 0.31 - 0.14, x + d * 0.31 + 0.14, a + 0.06, b - 0.06, z + 0.02, z + 0.035)); } q.ball('brass#a08a56', [x + 0.06, 1.05, z + 0.06], 0.035, 6); }
  else { q.box(WOOD, x - h, x + h, -0.6, kind ? 0.28 : 0.62, z - 0.08, z + 0.02); for (const d of [-1, 1]) q.casement({ x: x + d * 0.31, w: 0.6, lo: kind ? 0.26 : 0.6, hi: t - 0.1 }, z - 0.06, WOOD, 1, 0); }
  // foot of granite left and right, steps
  if (kind) { q.box(GRAN, x - 0.85, x + 0.85, -0.9, 0.16, F - 0.45, F + 0.12, true); q.box(GRAN, x - 1.05, x + 1.05, -0.9, 0.03, F - 0.3, F + 0.42, true); } else q.box(GRAN, x - 0.7, x + 0.7, -0.9, 0.1, 0, F + 0.02, true);
};
/** leafy corbel that carries a shelf */
const corbel = (q: Part, x: number): void => {
  q.box(T, x - 0.36, x + 0.36, 3.93, 4.02, F - 0.02, F + 0.36, true); q.box(W, x - 0.31, x + 0.31, 4.02, 4.62, F, F + 0.27); q.arc(T, x, 4.33, 0.13, 0.19, F + 0.27, F + 0.3, 0, Math.PI * 2, 10); q.ball(T2, [x, 4.33, F + 0.27], [0.1, 0.1, 0.05], 7);
  q.lathe(T2, [[0.02, 3.18], [0.09, 3.22], [0.1, 3.27], [0.06, 3.3], [0.11, 3.42], [0.17, 3.62], [0.27, 3.93]], x, F, 10, 0, Math.PI); q.detail(0.05, () => { for (const [y, r, n, s] of [[3.55, 0.17, 5, 0.06], [3.8, 0.28, 6, 0.075]]) for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * Math.PI; q.ball(k % 2 ? T : T2, [x + Math.cos(a) * r, y + (k % 2) * 0.05, F + Math.sin(a) * r], [s, s * 1.1, s], 5); } });
};
const stage = (q: Part): void => {
  for (let i = 0; i < ARCHES.length; i++) { const x = ARCHES[i], a = edge(i), b = edge(i + 1); pierced(q, W, x, GH, GC, -0.9, GS, [a, b, -0.9, 4.75], F); low(q, x, i); pierced(q, W, x, FH, FC, FL, FS, [a, b, 5.5, 10.4], F); tall(q, x, F, i); }
  // hewn joints, granite foot
  q.detail(0.02, () => { for (let i = 0; i <= ARCHES.length; i++) { const a = i ? ARCHES[i - 1] : A - 1, b = i < ARCHES.length ? ARCHES[i] : L + 1, [l, r] = [Math.max(A, a + GH + 0.02), Math.min(L, b - GH - 0.02)], [u, v] = [Math.max(A, a + FH + 0.02), Math.min(L, b - FH - 0.02)]; for (const y of [1.25, 1.85, 2.45]) if (r > l) q.box(J, l, r, y, y + 0.014, F, F + 0.004); for (let y = 6.1; y < 8; y += 0.46) if (v > u) q.box(J, u, v, y, y + 0.014, F, F + 0.004); } for (let y = 8.4; y < 9.8; y += 0.46) for (const p of PIL) { const w = 0.24 + (y - 8) * 0.34; q.box(J, Math.max(A, p - w), p + w, y, y + 0.014, F, F + 0.004); } });
  for (let i = 0; i <= ARCHES.length; i++) { const l = i ? ARCHES[i - 1] + GH - 0.05 : A - 0.04, r = i < ARCHES.length ? ARCHES[i] - GH + 0.05 : L; if (r > l) { q.box(GRAN, l, r, -0.9, 0.66, F - 0.2, F + 0.07); q.quad(GRAN, [l, 0.66, F + 0.07], [r, 0.66, F + 0.07], [r, 0.74, F], [l, 0.74, F]); } }
  for (const p of PIL) corbel(q, p); for (let k = 0; k < 5; k++) { const [a, b] = [PIL[k] + 0.36, PIL[k + 1] - 0.36]; q.box(T2, a, b, 3.93, 4.62, F, F + 0.03); q.detail(0.05, () => hanging(q, T, a, b, 4.62, 0.44, 0.6, F + 0.03, F + 0.24)); } { const a = PIL[5] + 0.36, b = L; q.box(T, a, b, 4.5, 4.62, F, F + 0.08, true); }
  // ledge over the ground floor, great cornice over the first floor
  const run = (prof: Pt2[], m: Mat): void => q.run([[A, F], [L, F]], prof, m); run([[0, 4.6], [0.27, 4.62], [0.27, 4.74], [0.31, 4.78], [0.31, 4.9]], T); q.detail(0.05, () => q.dentils(T2, A, L, 4.9, 4.99, F + 0.28, F + 0.36, 0.13, 0.07)); run([[0.28, 4.9], [0.29, 5.0], [0.37, 5.0], [0.44, 5.12], [0.44, 5.2]], T); run([[0.46, 5.19], [0.46, 5.23], [0.05, 5.55], [0, 5.55]], LEAD);
  q.detail(0.06, () => hanging(q, T, A, L, 10.32, 0.285, 0.4, F, F + 0.13)); run([[0, 10.3], [0.14, 10.3], [0.16, 10.36]], T); q.detail(0.05, () => q.dentils(T2, A, L, 10.37, 10.46, F + 0.1, F + 0.24, 0.15, 0.09)); q.box(T, A, L, 10.36, 10.48, F, F + 0.12); run([[0.14, 10.46], [0.26, 10.47], [0.3, 10.56], [0.42, 10.66], [0.44, 10.78]], T); run([[0.46, 10.77], [0.46, 10.81], [-F, 11.02]], LEAD);
  // its ends
  for (const [a, b, m] of [[A - 0.02, A, W]] as Array<[number, number, Mat]>) q.box(m, a, b, -0.9, 10.5, -0.02, F, true); q.box(T, A - 0.14, A + 0.3, 10.5, 10.78, F - 0.1, F + 0.44, true); q.box(T, A - 0.1, A + 0.02, 4.76, 5.2, F - 0.1, F + 0.4, true);
};
/** plain storeys over the cornice */
const upper = (q: Part): void => {
  const S: Array<[number, number, number]> = [[12.6, 15.3, 1.3], [17.35, 19.55, 1.24], [21.35, 23.25, 1.16]], pair = [1.2, 2.95, 20.85, 22.45];
  for (const [i, [lo, hi, w]] of S.entries()) {
    const y0 = [10.4, 16.2, 20.5][i], y1 = [16.2, 20.5, 24.05][i], v = [...X.map((x): Win => ({ x, w, lo, hi })), ...pair.map((x): Win => ({ x, w: w - 0.16, lo, hi }))]; q.wall(U, 0, L, y0, y1, v, 0, 0.24);
    for (const [k, o] of v.entries()) { q.casement(o, -0.22, SASH, 2, 0); if ((k * 5 + i * 3) % 7 < 3) { const e = o.w / 2 - 0.08; for (const s of [-1, 1]) q.box('#c9c5ba', o.x + s * e - (s > 0 ? 0.24 : 0), o.x + s * e + (s > 0 ? 0 : 0.24), lo + 0.08, hi - 0.08, -0.21, -0.2); } const h = o.w / 2; for (const s of [-1, 1]) { const a = o.x + s * h, b = a + s * 0.17; q.box(T, Math.min(a, b), Math.max(a, b), lo - 0.38, hi, 0, 0.05); q.detail(0.05, () => q.box(T, Math.min(a + s * 0.11, b), Math.max(a + s * 0.11, b), lo - 0.38, hi, 0.05, 0.09)); } q.box(T, o.x - h - 0.17, o.x + h + 0.17, hi, hi + 0.17, 0, 0.07, true);
      q.box(T, o.x - h, o.x + h, lo - 0.08, lo, -0.2, 0.13, true); q.box(T2, o.x - h, o.x + h, lo - 0.38, lo - 0.08, 0, 0.03); q.detail(0.05, () => { const n = 5; for (let j = 0; j < n; j++) { const c = o.x - h + ((j + 0.5) * o.w) / n; q.arc(T, c, lo - 0.21, 0.06, 0.1, 0.03, 0.075, 0, Math.PI, 5); q.box(T, c - 0.115, c - 0.085, lo - 0.36, lo - 0.18, 0.03, 0.075); } }); q.box(T, o.x - h - 0.22, o.x + h + 0.22, lo - 0.46, lo - 0.38, 0, 0.1, true); }
  }
  q.detail(0.02, () => { for (let y = 11.5; y < 24; y += 0.62) for (const [a, b] of [[0.05, 0.36], [3.75, P0 - 0.25], ...X.map((x, i) => [x + 0.9, X[i + 1] !== undefined ? X[i + 1] - 0.9 : PIL[5] - 0.25]), [23.1, L]]) if (b > a) q.box(J, a, b, y, y + 0.012, 0, 0.003); });
  // slender shafts between the windows, stronger ones at the ends of the middle part
  for (let k = 1; k < 5; k++) { const x = PIL[k]; q.box(U, x - 0.07, x + 0.07, 20.95, 24.2, 0, 0.13); q.lathe(T2, [[0.02, 20.5], [0.08, 20.56], [0.05, 20.62], [0.13, 20.95]], x, 0.02, 8, 0, Math.PI); q.box(T, x - 0.12, x + 0.12, 20.93, 21.0, 0, 0.18, true); }
  for (const x of [PIL[0], PIL[5]]) { q.box(U, x - 0.17, x + 0.17, 11.9, 24.1, 0, 0.2); q.prism(LEAD, [[x - 0.24, 11.85], [x + 0.24, 11.85], [x + 0.17, 12.1], [x - 0.17, 12.1]], 0, 0.27); q.box(T, x - 0.24, x + 0.24, 11.0, 11.86, 0, 0.25); q.lathe(T2, [[0.17, 24.0], [0.2, 24.1], [0.17, 24.16], [0.21, 24.4], [0.34, 24.62]], x, 0.1, 8, 0, Math.PI); q.box(T, x - 0.36, x + 0.36, 24.62, 25.5, 0, 0.5); }
  // frieze of pointed arches, cornice, spouts as beasts
  q.box(T2, 0, L, 24.05, 24.95, 0, 0.05); q.detail(0.06, () => hanging(q, T, 0, L, 24.85, 0.36, 0.55, 0.05, 0.17)); q.box(T, 0, L, 24.05, 24.13, 0, 0.13, true); const run = (prof: Pt2[], m: Mat): void => q.run([[0, 0], [L, 0]], prof, m); run([[0.05, 24.85], [0.2, 24.86], [0.22, 24.98]], T); q.box(T, 0, L, 24.98, 25.12, 0, 0.2); q.detail(0.06, () => q.dentils(T2, 0, L, 25.0, 25.11, 0.2, 0.32, 0.22, 0.12)); run([[0.2, 25.12], [0.34, 25.14], [0.4, 25.26], [0.6, 25.42], [0.64, 25.6]], T); run([[0.66, 25.58], [0.68, 25.68], [0, TOP]], LEAD);
  for (const x of [2.1, PIL[1], (PIL[2] + PIL[3]) / 2, PIL[4], 21.45]) { q.limb(T, [x, 25.35, 0.5], [x, 25.62, 0.98], 0.12, 0.08, 6); q.ball(T, [x, 25.7, 1.02], [0.09, 0.09, 0.13], 6); q.detail(0.05, () => { for (const s of [-1, 1]) { q.prism(T, s > 0 ? [[x + 0.06, 25.5], [x + 0.24, 25.62], [x + 0.08, 25.72]] : [[x - 0.06, 25.5], [x - 0.08, 25.72], [x - 0.24, 25.62]], 0.6, 0.64); } }); }
};
/** low gate building across the lane, seen from the lane; u from the hotel to the guild house */
const LOW: Mat = '#c3bfb5', LT: Mat = '#aba48f', GOLD: Mat = 'brass#c49a35', RED: Mat = '#8c342c';
const gate = (q: Part, l: number): void => {
  const c = 2.93, E = 5.86, o: Pt2[] = [[0.16, -0.6], [0.16, 2.55], [0.2, 2.95], [0.32, 3.3], [0.56, 3.6], [0.95, 3.85], [1.85, 4.12], [c, 4.33]], out = [...o, ...o.slice(0, -1).reverse().map(([u, v]): Pt2 => [2 * c - u, v])];
  q.flat(LOW, -0.1, 0.16, -0.9, 7.75, 0); q.flat(LOW, 2 * c - 0.16, l, -0.9, 7.75, 0); const win = [1.56, 4.38].map((x): Win => ({ x, w: 1.58, lo: 5.85, hi: 7.05 }));
  for (let i = 1; i + 1 < out.length - 1; i++) q.quad(LOW, [...out[i], 0], [...out[i + 1], 0], [out[i + 1][0], 4.6, 0], [out[i][0], 4.6, 0]); q.wall(LOW, 0.16, 2 * c - 0.16, 4.6, 7.75, win, 0, 0.26);
  for (let i = 0; i + 1 < out.length; i++) { const [a, b] = [out[i], out[i + 1]]; q.quad(LT, [...a, -0.5], [...b, -0.5], [...b, 0], [...a, 0]); const n = (p: Pt2): Pt2 => [p[0] + (p[0] < c ? -0.1 : 0.1) * (p[1] < 3.6 ? 1 : 0.35), p[1] + (p[1] < 2.9 ? 0 : 0.14)]; if (a[1] > 2 || b[1] > 2) { const [e, d] = [n(b), n(a)]; q.quad(LT, [...a, 0.05], [...b, 0.05], [...e, 0.05], [...d, 0.05]); q.quad(LT, [...d, 0.05], [...e, 0.05], [...e, 0], [...d, 0]); } }
  // sheets of glass with their fittings, dim passage behind them
  for (let i = 1; i + 1 < out.length - 1; i++) q.quad('glass#2b302f', [out[i][0], 0.02, -0.5], [out[i + 1][0], 0.02, -0.5], [...out[i + 1], -0.5], [...out[i], -0.5]); const STEEL: Mat = 'metal#a9adae'; q.box(STEEL, 0.16, 2 * c - 0.16, 0.0, 0.07, -0.52, -0.44); for (const x of [1.86, c, 4.0]) { const y = 4.33 - Math.abs(x - c) * 0.21; q.box('#8b9391', x - 0.006, x + 0.006, 0.07, y, -0.5, -0.49); } q.box('#8b9391', 0.2, 2 * c - 0.2, 2.42, 2.432, -0.5, -0.49); q.detail(0.04, () => { for (const x of [1.86, 4.0]) for (const y of [2.42, 3.55]) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { q.limb(STEEL, [x, y, -0.47], [x + a * 0.1, y + b * 0.1, -0.47], 0.012, 0.012, 4); q.ball(STEEL, [x + a * 0.1, y + b * 0.1, -0.47], 0.024, 5); } for (const s of [-1, 1]) q.limb(STEEL, [c + s * 0.09, 0.9, -0.44], [c + s * 0.09, 1.9, -0.44], 0.016, 0.016, 6); }); q.box('#dcdedb', 3.45, 3.62, 1.55, 1.63, -0.49, -0.485); q.box('#dcdedb', 4.75, 4.9, 1.55, 1.63, -0.49, -0.485); q.box(GRAN, 0.1, 2 * c - 0.1, -0.9, 0.02, -0.7, 0.06, true);
  q.detail(0.02, () => { for (let y = 4.62, k = 0; y < 7.6; y += 0.3, k++) { if (y > 4.8 && y < 5.75) continue; for (const [a, b] of y > 5.75 ? [[0, 0.72], [2.42, 3.5], [5.2, E]] : [[0, E]]) q.box('#b2aea4', a, b, y, y + 0.01, 0, 0.003); } });
  // band with the inscription, windows under hoods, gable with the arms
  for (const [y, d] of [[4.92, 0.1], [5.62, 0.12]]) { q.box(LT, -0.05, l, y, y + 0.09, 0, d, true); q.box(LT, -0.05, l, y - 0.05, y, 0, d * 0.5); } letters(q, GOLD, 'Innung der Baumeister, uralte Haupthütte in Wien', c, 5.3, 0.36, 0.03, 5.6, 0.03, true);
  for (const v of win) { q.casement(v, -0.2, SASH, 3, 1); const h = v.w / 2; q.box(LT, v.x - h - 0.2, v.x + h + 0.2, 7.12, 7.25, 0, 0.13, true); for (const s of [-1, 1]) { const a = v.x + s * (h + 0.06), b = v.x + s * (h + 0.2); q.box(LT, Math.min(a, b), Math.max(a, b), 6.86, 7.12, 0, 0.1); const e = v.x + s * (h + 0.4); q.box(LT, Math.min(a, e), Math.max(a, e), 6.78, 6.87, 0, 0.13, true); } for (const [k, u] of [[0, 0.3], [2, 0.36]]) q.box(k ? '#bdb7a9' : '#cfcbc0', v.x - h + 0.08 + k * 0.5, v.x - h + 0.08 + k * 0.5 + u, 5.92, 6.98, -0.19, -0.18); }
  const g = 1.36; q.prism(LOW, [[c - g, 7.7], [c + g, 7.7], [c + g, 8.0], [c, 8.85], [c - g, 8.0]], -0.3, 0); for (const s of [-1, 1]) { const p: Pt2[] = [[c + s * (g + 0.16), 7.88], [c, 8.86], [c, 9.02], [c + s * (g + 0.16), 8.06]]; q.prism(LT, s > 0 ? p : [...p].reverse(), -0.32, 0.12); const a = c + s * (g + 0.08), b = s > 0 ? l : -0.05; q.box(LT, Math.min(a, b), Math.max(a, b), 7.68, 7.8, 0, 0.12, true); q.box(LEAD, Math.min(a, b), Math.max(a, b), 7.8, 7.84, -0.2, 0.15, true); q.box(LT, a - 0.12, a + 0.12, 7.62, 7.86, 0, 0.32, true); q.box(T2, a - 0.09, a + 0.09, 7.6, 7.72, 0.05, 0.36); q.box(LT, c + s * g - 0.06, c + s * g + 0.06, 7.6, 7.95, 0, 0.1); }
  const y = 8.03; for (const s of [-1, 1]) q.box(LT, c + s * 0.4 - 0.04, c + s * 0.4 + 0.04, 7.6, 8.25, 0, 0.05); q.prism(LT, [[c - 0.44, 8.22], [c + 0.44, 8.22], [c, 8.48]], 0, 0.05); const shield: Pt2[] = [[c - 0.3, 8.22], [c - 0.31, 7.82], [c - 0.16, 7.66], [c, 7.6], [c + 0.16, 7.66], [c + 0.31, 7.82], [c + 0.3, 8.22], [c, 8.3]]; q.prism(GOLD, shield, 0.02, 0.075); q.prism(RED, shield.map(([u, v]): Pt2 => [c + (u - c) * 0.9, y - 0.03 + (v - y + 0.03) * 0.9]), 0.05, 0.09);
  q.detail(0.03, () => { const Wh: Mat = '#d9d5cc'; q.limb(Wh, [c + 0.17, 8.12, 0.11], [c + 0.09, 7.93, 0.11], 0.055, 0.05, 6); q.limb(Wh, [c + 0.09, 7.93, 0.11], [c - 0.13, 7.97, 0.11], 0.05, 0.03, 6); q.limb('#6d5338', [c - 0.15, 7.93, 0.12], [c - 0.05, 8.17, 0.12], 0.012, 0.012, 4); q.box(IRON, c - 0.13, c + 0.0, 8.14, 8.19, 0.1, 0.14); letters(q, GOLD, '1651', c, 7.76, 0.11, 0.09, 0.4, 0.01, true); });
};
/** blind wall behind it, up to the balustrade */
const back = (q: Part, l: number): void => {
  const B: Mat = '#cdc9c2', B2: Mat = '#c2bdb4', z = 0.1; q.box(B, 0, l, 7.6, 20.05, -0.1, z, true); const line = (y: number, d: number): void => { q.box(B2, 0, l, y - 0.14, y, z, z + d * 0.4); q.detail(0.05, () => q.dentils(B2, 0, l, y - 0.12, y, z + d * 0.4, z + d * 0.75, 0.13, 0.07)); q.box(LT, 0, l, y, y + 0.13, z, z + d, true); };
  line(10.45, 0.24); q.quad(LEAD, [0, 10.6, z + 0.25], [l, 10.6, z + 0.25], [l, 10.95, z], [0, 10.95, z]);
  for (const a of [0.55, 3.35]) { const e = 2.35; for (const [p, r] of [[a - 0.12, a - 0.06], [a + e + 0.06, a + e + 0.12]]) q.box(B2, p, r, 11.0, 19.0, z, z + 0.03); q.box(LT, a - 0.12, a + e + 0.12, 14.72, 14.84, z, z + 0.1, true); q.detail(0.05, () => q.dentils(B2, a - 0.1, a + e + 0.1, 14.62, 14.72, z, z + 0.07, 0.13, 0.07));
    for (const [lo, hi] of [[11.7, 14.3], [15.7, 17.95]]) for (const c of [a + 0.62, a + 1.73]) { q.box(B, c - 0.44, c + 0.44, lo, hi, z, z + 0.035); q.detail(0.02, () => { for (const s of [-1, 1]) q.box(B2, c + s * 0.44 - 0.02, c + s * 0.44 + 0.02, lo, hi, z, z + 0.045); q.box(B2, c - 0.44, c + 0.44, hi - 0.02, hi + 0.02, z, z + 0.045); }); q.box(LT, c - 0.5, c + 0.5, lo - 0.07, lo, z, z + 0.09, true); }
    q.box(B2, a, a + e, 18.6, 19.0, z, z + 0.02); for (let k = 0; k < 6; k++) { const c = a + 0.17 + k * 0.402; q.box(B, c - 0.09, c + 0.09, 18.42, 19.05, z, z + 0.13); q.box(B, a + k * 0.402 - 0.03, a + k * 0.402 + 0.43, 18.92, 19.05, z, z + 0.13); } for (let k = 0; k < 5; k++) { const c = a + 0.25 + k * 0.46; q.box(B2, c - 0.1, c + 0.1, 9.55, 9.85, z, z + 0.05); q.box(B2, c - 0.02, c + 0.18, 9.05, 9.3, z, z + 0.05); } q.box(LT, a, a + 0.95, 8.6, 8.68, z, z + 0.07, true); q.box(LT, a + 1.35, a + e, 8.6, 8.68, z, z + 0.07, true); }
  line(19.5, 0.3); q.quad(LEAD, [0, 19.65, z + 0.31], [l, 19.65, z + 0.31], [l, 20.05, z], [0, 20.05, z]);
  // balustrade with square posts
  q.box(B, 0, l, 20.05, 20.3, -0.2, z + 0.03, true); q.box(B, 0, l, 21.35, 21.62, -0.2, z + 0.05, true); q.box(LEAD, 0, l, 21.62, 21.66, -0.24, z + 0.08, true); for (const [a, b] of [[0, 0.42], [2.95, 3.45], [l - 0.42, l]]) q.box(B, a, b, 20.3, 21.35, -0.2, z + 0.05); for (const [a, b] of [[0.42, 2.95], [3.45, l - 0.42]]) { const n = 8, u = (b - a) / n; for (let k = 0; k <= n; k++) q.box(B, Math.max(a, a + k * u - u * 0.26), Math.min(b, a + k * u + u * 0.26), 20.3, 21.35, -0.16, z); } q.box('#b9b4aa', 0, l, 20.05, 21.6, -0.32, -0.3);
};
const pot = (q: Part, x: number, z: number, h: number, seed: number): void => { q.box('#33312f', x - 0.4, x + 0.4, 0, 0.42, z - 0.26, z + 0.26, true); q.limb('#5a4a38', [x, 0.4, z], [x + 0.05, h * 0.7, z], 0.025, 0.015, 5); plants(q, x - 0.65, x + 0.65, 0.5, z, 0.45, h, seed); plants(q, x - 0.5, x + 0.5, 0.75, z, 0.35, h * 0.85, seed + 3); };

export const Innung = house({
  key: 'innung', house: 'context-91', photos: ['commons:Wien 01 Wolfengasse 04 a.jpg', 'commons:Wien 01 Wolfengasse 04 b.jpg', 'commons:Wien 01 Wolfengasse 04 c.jpg', 'commons:Wien 01 Wolfengasse a.jpg', 'commons:Wien-Innenstadt, Haus Wolfengasse 4.JPG'], top: TOP, foot: 0.02, wall: U, trim: T, base: W, sashes: SASH, rows: [], members: [], ground: { foot: [0.01, 0.01, GRAN] },
  sides: [{ edges: [10], L, x: [], holes: [{ x: L / 2, w: L - 0.02, lo: -1, hi: 0.01, as: 'none', open: true, ring: 0 }], draw: (q) => {
    upper(q); stage(q); tall(q, 2.1, 0, 1, 7.6); q.flat(U, 0, 2.1 - FH, 7.6, 10.42, 0); pierced(q, U, 2.1, FH, FC, 7.6, FS, [0.8, A, 7.6, 10.42], 0);
    // lane's end: gate building, its roof, the wall behind
    q.on([A, 6.3], [A, 0], gate); q.quad(LEAD, [0.02, 7.95, 6.4], [A - 0.1, 7.8, 6.4], [A - 0.1, 7.8, 0], [0.02, 7.95, 0]); q.on([0.42, 6.32], [0.02, 0], back);
    q.box('#c9c0ae', L, L + 0.02, 2.5, 24.6, -0.4, 0.02, true); pot(q, A + 0.75, 1.05, 1.45, 3); pot(q, A + 2.1, 1.0, 1.25, 8);
    for (const x of [PIL[1] + 1.05, PIL[4] - 0.35]) { q.limb(IRON, [x, 2.7, F], [x, 3.0, F + 0.55], 0.02, 0.02, 5); q.box(IRON, x - 0.03, x + 0.03, 2.45, 3.0, F, F + 0.04); }
  } }],
});

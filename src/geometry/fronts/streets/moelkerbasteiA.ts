import { Part, type V3 } from '../../heroes/iconicKit';
import { scroll } from '../../heroes/palaceKit';
import { festoon, leaf, mask, rosette } from '../../heroes/ringOrnament';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import { pocked } from './bartensteingasseB';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, consoles, house, type Side, type Storey } from './rathausKit';
import { parapet, window, type Dress } from './textilKit';

/**
 * Mölker Bastei 3 (Carl Tietz, 1869): two storeys of light stone, over them red brick between white frames and gables, a pale storey with
 * pilasters under heavy eaves; two men with a hand on the brow carry the balcony. After three photographs, one of them straight from the front.
 */
type V2 = [number, number];
const M = { wall: '#d6cfc8', trim: '#c9c8c2', stone: '#b9b8b2', rough: '#adaca5', apron: '#bab7a9', shade: '#8d8b84', brick: 'clinker#a26c60', foot: '#a09e96', sheet: '#7f868e', sash: 'sash#472a2a', post: 'wood#4d2527', door: 'wood#707c87', body: '#cdccc7', iron: '#33383c' } as const;
const L = 22.79, TOP = 25.0, X = [1.5, 4.69, 7.88, 11.45, 15.02, 18.21, 21.4], G = X[3], side = X.filter((x) => x !== G);

const d3 = (h: number): Dress => ({ h, lo: 12.24, hi: 14.72, f: [0.16, 0.07], pier: { w: 0.2, d: 0.09, cap: 'plain', foot: 0.12 }, ap: { y: 11.42, as: 'bal', d: 0.13 } });
const THREE = d3(0.61), WIDE3 = d3(0.94);
/** cut stones of a storey in courses: two short ones and a long one in turn, rough or fine */
const stones = (q: Part, y0: number, y1: number, n: number, stops: readonly V2[], o: { m: string; pock?: boolean; long?: number }): void => {
  const h = (y1 - y0) / n; for (let i = 0; i < n; i++) { let x = 0.02; const y = y0 + i * h; for (const [c, w] of [...stops, [L + 9, 9.02] as V2]) { const e = Math.min(L - 0.02, c - w), l = e - x; if (l > 0.12) { const k = o.long ? Math.max(1, Math.round(l / o.long)) : l < 0.75 ? 1 : i % 2 ? 1 : 2; for (let j = 0; j < k; j++) { const a = x + (j * l) / k + 0.02, b = x + ((j + 1) * l) / k - 0.02; bevel(q, o.m, [[a, y + 0.022], [b, y + 0.022], [b, y + h - 0.022], [a, y + h - 0.022]], 0, 0.055, 0.035); if (o.pock) pocked(q, o.m, a + 0.06, b - 0.06, y + 0.07, y + h - 0.07, 0.055, { d: 0.035, step: 0.24 }); } } x = Math.max(x, c + w); } }
};
const hood = (t: Part, h: number, y: number, d: number): void => { const o: V2[] = [[-h + d, 0], [-h + d, 0.06], [h - d, 0.06], [h - d, 0]]; t.run(o, [[-0.03, y - 0.34], [0, y - 0.32], [0.03, y - 0.22], [d * 0.62, y - 0.17], [d * 0.66, y - 0.08], [d - 0.06, y - 0.02]], M.trim); t.run(o, [[d - 0.06, y - 0.02], [d - 0.05, y], [-0.06, y + 0.04]], M.sheet); };
/** gable of the main storey: rosettes in a frieze, brackets beside the frame */
const gable = (q: Part, x: number, h: number): void => stamp(q, `mb3 gable ${h}`, x, 0, 0, (t) => {
  const m = M.trim, e = h + 0.36, y = 15.08, u = e + 0.36; for (const s of [-1, 1]) { const c = s * (e - 0.09); scroll(t, m, c, 14.2, 14.92, 0.09, 0.17, 0.17); t.box(m, c - 0.11, c + 0.11, 14.92, 14.99, 0, 0.3); t.detail(0.08, () => leaf(t, m, [c, 14.26], [c, 14.06], 0.14, 0.09, 0.04, 0, true)); }
  t.box(m, -e, e, 14.86, y - 0.02, 0, 0.1); t.run([[-e, 0], [-e, 0.05], [e, 0.05], [e, 0]], [[0.04, 14.98], [0.09, 15.02], [0.09, y], [0, y + 0.01]], m); t.box(m, -e, e, y, 15.42, 0, 0.07); t.detail(0.07, () => { for (let i = 0; i < 5; i++) rosette(t, m, -e + 0.16 + (i * (2 * e - 0.32)) / 4, 15.24, 0.07, 0.085, 0.04); });
  t.run([[-e, 0], [-e, 0.05], [e, 0.05], [e, 0]], [[0, 15.36], [0.05, 15.4], [0.1, 15.48], [0.3, 15.52], [0.31, 15.6], [0.34, 15.64], [0, 15.66]], m);
  t.prism(M.stone, [[-u + 0.4, 15.64], [u - 0.4, 15.64], [0, 15.94]], 0, 0.12); const rise = 0.5, up = (a: number): number => 15.64 + rise * (1 - Math.abs(a) / u);
  for (const s of [-1, 1]) for (const [lo, hi, d] of [[0, 0.09, 0.3], [0.09, 0.17, 0.39]]) { const o: V2[] = [[0, up(0) + lo], [s * u, up(u) + lo], [s * u, up(u) + hi], [0, up(0) + hi]]; t.prism(m, s > 0 ? o : o.reverse(), 0, d); }
  for (const s of [-1, 1]) { const a: V3 = [0, up(0) + 0.175, 0.41], b: V3 = [s * (u + 0.03), up(u) + 0.175, 0.41], c: V3 = [s * (u + 0.03), up(u) + 0.2, -0.02], d: V3 = [0, up(0) + 0.2, -0.02]; if (s > 0) t.quad(M.sheet, a, b, c, d); else t.quad(M.sheet, b, a, d, c); }
});
const pilaster = (q: Part, x: number): void => stamp(q, 'mb3 pilaster', x, 0, 0, (t) => {
  const m = M.trim, w = 0.17; t.box(m, -w - 0.03, w + 0.03, 20.86, 21.06, 0, 0.13); t.box(m, -w, w, 21.06, 23.42, 0, 0.09); t.box(m, -w - 0.02, w + 0.02, 23.4, 23.45, 0, 0.115); t.box(m, -w - 0.01, w + 0.01, 23.45, 23.76, 0, 0.1); t.box(m, -w - 0.07, w + 0.07, 23.76, 23.84, 0, 0.19);
  t.detail(0.07, () => { for (const [u, y0, y1, d] of [[-0.12, 23.46, 23.62, 0.07], [0, 23.46, 23.64, 0.08], [0.12, 23.46, 23.62, 0.07], [-0.14, 23.58, 23.76, 0.09], [0.14, 23.58, 23.76, 0.09]]) leaf(t, m, [u, y0], [u * 1.35, y1], 0.13, 0.1, d, 0, true); });
});
/** man with one hand on the brow and one on the hip, a pelt round his loins, a cloth behind him; 2.4 m, s: the side of the raised arm */
export const bearer = (q: Part, m: string, x: number, y: number, z: number, s: 1 | -1): void => stamp(q, `mb3 bearer ${m}${s}`, x, y, z, (t) => {
  const p = (a: number, b: number, c: number): V3 => [s * a, b, c], ball = (c: V3, r: V3, n = 9): void => t.ball(m, c, r, n);
  // limb in one skin: middle line and thickness flow through the given points
  const flow = (o: Array<[number, number, number, number]>, k = 4, n = 10): void => {
    const f = (i: number, u: number, j: number): number => { const g = (l: number): number => o[Math.min(o.length - 1, Math.max(0, l))][j], [w, x, y, z] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return 0.5 * (2 * x + (y - w) * u + (2 * w - 5 * x + 4 * y - z) * u * u + (3 * x - w - 3 * y + z) * u * u * u); };
    const c: Array<[number, number, number, number]> = []; for (let i = 0; i + 1 < o.length; i++) for (let j = 0; j < k; j++) c.push([0, 1, 2, 3].map((l) => f(i, j / k, l)) as [number, number, number, number]); c.push(o[o.length - 1]);
    const ring = c.map((v, i) => { const e = c[Math.max(0, i - 1)], h = c[Math.min(c.length - 1, i + 1)], d = [h[0] - e[0], h[1] - e[1], h[2] - e[2]], l = Math.hypot(...d), [x, y, z] = d.map((q1) => q1 / l), up = Math.abs(z) < 0.8 ? [0, 0, 1] : [0, 1, 0], ax = [y * up[2] - z * up[1], z * up[0] - x * up[2], x * up[1] - y * up[0]], al = Math.hypot(...ax), A = ax.map((q1) => q1 / al), B = [y * A[2] - z * A[1], z * A[0] - x * A[2], x * A[1] - y * A[0]]; return Array.from({ length: n }, (_, j): V3 => { const w = (j * 2 * Math.PI) / n, r = v[3]; return p(v[0] + (A[0] * Math.cos(w) + B[0] * Math.sin(w)) * r, v[1] + (A[1] * Math.cos(w) + B[1] * Math.sin(w)) * r, v[2] + (A[2] * Math.cos(w) + B[2] * Math.sin(w)) * r); }); });
    for (let i = 0; i + 1 < ring.length; i++) for (let j = 0; j < n; j++) { const [e, g, h, l] = [ring[i][j], ring[i][(j + 1) % n], ring[i + 1][(j + 1) % n], ring[i + 1][j]]; if (s > 0) t.quad(m, e, g, h, l); else t.quad(m, g, e, l, h); }
  };
  t.curve(() => {
    // legs: the outer one bears the weight, the inner one is set forward
    flow([[-0.11, 1.34, 0.1, 0.13], [-0.13, 1.18, 0.12, 0.165], [-0.145, 0.95, 0.15, 0.142], [-0.15, 0.74, 0.17, 0.1], [-0.15, 0.65, 0.185, 0.098], [-0.15, 0.55, 0.15, 0.085], [-0.155, 0.42, 0.12, 0.098], [-0.15, 0.24, 0.09, 0.062], [-0.15, 0.1, 0.07, 0.052], [-0.15, 0.02, 0.07, 0.06]]);
    flow([[0.1, 1.34, 0.1, 0.13], [0.13, 1.18, 0.14, 0.16], [0.155, 0.96, 0.23, 0.14], [0.17, 0.76, 0.29, 0.1], [0.175, 0.67, 0.31, 0.098], [0.18, 0.57, 0.27, 0.083], [0.19, 0.43, 0.23, 0.096], [0.2, 0.24, 0.22, 0.06], [0.2, 0.1, 0.22, 0.05], [0.2, 0.02, 0.22, 0.058]]);
    for (const [x1, z1] of [[-0.15, 0.07], [0.2, 0.22]]) { ball(p(x1, 0.045, z1 + 0.11), [0.066, 0.05, 0.15]); for (let i = 0; i < 4; i++) ball(p(x1 - 0.045 + i * 0.03, 0.022, z1 + 0.245), [0.017, 0.02, 0.035], 5); }
    // trunk in rings, with chest, ribs, belly and the hollow lines between them
    const T: Array<[number, number, number, number]> = [[1.12, 0.2, 0.15, 0.13], [1.24, 0.25, 0.185, 0.13], [1.36, 0.235, 0.175, 0.135], [1.46, 0.21, 0.16, 0.14], [1.58, 0.225, 0.165, 0.14], [1.7, 0.255, 0.18, 0.135], [1.8, 0.28, 0.195, 0.13], [1.9, 0.29, 0.185, 0.125], [1.98, 0.25, 0.15, 0.125], [2.04, 0.15, 0.115, 0.14], [2.12, 0.1, 0.1, 0.17]], n = 30, hill = (u: number, c: number, w: number): number => Math.exp(-(((u - c) / w) ** 2));
    const at3 = (k: number, i: number): V3 => { const j = Math.min(T.length - 2, Math.floor(k / 3)), f = (k - j * 3) / 3, [y1, a1, b1, z1] = [0, 1, 2, 3].map((l) => T[j][l] + (T[j + 1][l] - T[j][l]) * f), u = (i * 2 * Math.PI) / n, w = Math.atan2(Math.sin(u), Math.cos(u)); let d = 0; for (const e of [-1, 1]) { d += 0.05 * hill(w, e * 0.45, 0.36) * hill(y1, 1.84, 0.075); for (const [h, g] of [[1.63, 0.018], [1.53, 0.02], [1.43, 0.02]]) d += g * hill(w, e * 0.2, 0.15) * hill(y1, h, 0.036); d += 0.022 * hill(w, e * 1.15, 0.3) * hill(y1, 1.68, 0.12); } d -= 0.012 * hill(w, 0, 0.07) * hill(y1, 1.65, 0.25); return p(Math.sin(u) * (a1 + d), y1, z1 + Math.cos(u) * (b1 + d)); };
    for (let k = 0; k < (T.length - 1) * 3; k++) for (let i = 0; i < n; i++) { const [e, g, h, l] = [at3(k, i), at3(k, i + 1), at3(k + 1, i + 1), at3(k + 1, i)]; if (s > 0) t.quad(m, e, g, h, l); else t.quad(m, g, e, l, h); }
    // raised arm: out and up, the forearm level across, hand on the brow
    flow([[0.17, 1.93, 0.12, 0.11], [0.28, 1.98, 0.13, 0.125], [0.38, 2.07, 0.16, 0.105], [0.47, 2.17, 0.19, 0.095], [0.57, 2.27, 0.23, 0.074], [0.47, 2.29, 0.29, 0.084], [0.33, 2.3, 0.35, 0.07], [0.18, 2.3, 0.41, 0.046], [0.08, 2.3, 0.43, 0.05]]); ball(p(0.03, 2.3, 0.42), [0.075, 0.055, 0.035], 8); for (let i = 0; i < 4; i++) t.limb(m, p(0.01 - i * 0.004, 2.335 - i * 0.026, 0.43), p(-0.11, 2.28 - i * 0.028, 0.39), 0.017, 0.012, 5);
    // other arm: elbow out, hand on the hip
    flow([[-0.17, 1.91, 0.12, 0.11], [-0.29, 1.91, 0.12, 0.125], [-0.37, 1.82, 0.11, 0.102], [-0.45, 1.73, 0.09, 0.094], [-0.55, 1.61, 0.07, 0.072], [-0.47, 1.56, 0.12, 0.08], [-0.38, 1.5, 0.17, 0.066], [-0.28, 1.43, 0.22, 0.045], [-0.22, 1.4, 0.25, 0.05]]); for (let i = 0; i < 4; i++) t.limb(m, p(-0.22, 1.43 - i * 0.026, 0.27), p(-0.11, 1.41 - i * 0.03, 0.31), 0.017, 0.013, 5);
    // bent head with beard and hair
    ball(p(-0.02, 2.24, 0.25), [0.112, 0.15, 0.135], 12); ball(p(-0.02, 2.315, 0.2), [0.135, 0.11, 0.15], 11); ball(p(-0.02, 2.2, 0.38), [0.02, 0.035, 0.03], 5); for (let i = 0; i < 9; i++) { const a = -2.2 + i * 0.55; ball(p(-0.02 + Math.sin(a) * 0.125, 2.35 - Math.abs(a) * 0.045, 0.19 + Math.cos(a) * 0.13), [0.045, 0.04, 0.04], 6); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7 - r; i++) { const a = -1.25 + r * 0.2 + (i * (2.5 - r * 0.4)) / (6 - r); ball(p(-0.02 + Math.sin(a) * (0.1 - r * 0.018), 2.14 - r * 0.045 - Math.cos(a) * 0.02, 0.27 + Math.cos(a) * (0.1 - r * 0.012)), [0.032, 0.036, 0.03], 6); }
    // cloth wound round the hips, a pelt hanging from it before the lap
    for (const [y1, r1] of [[1.33, 0.032], [1.285, 0.026]]) flow(Array.from({ length: 11 }, (_, i): [number, number, number, number] => { const a = -1.6 + i * 0.32; return [Math.sin(a) * 0.245, y1 + Math.sin(a) * 0.05, 0.13 + Math.cos(a) * 0.185, r1]; }), 2, 7); ball(p(0.12, 1.34, 0.33), [0.075, 0.05, 0.045], 8);
    flow([[-0.07, 1.3, 0.29, 0.05], [-0.05, 1.18, 0.31, 0.062], [-0.02, 1.05, 0.32, 0.045], [0, 0.96, 0.32, 0.02]], 3, 8); flow([[0.08, 1.3, 0.29, 0.055], [0.06, 1.18, 0.32, 0.068], [0.03, 1.04, 0.33, 0.055], [0.01, 0.9, 0.33, 0.03]], 3, 8);
  });
  // cloth behind the legs, in folds from the hip to the ground
  t.curve(() => { const n = 18, g = (i: number, y1: number): V3 => { const u = -0.42 + (i * 0.84) / n; return [u * (1 - 0.1 * y1), y1, -0.02 + 0.045 * Math.sin(i * 1.9 + y1 * 1.2) + 0.05 * Math.abs(u)]; }; for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) t.quad(m, g(i, 0.04 + k * 0.34), g(i + 1, 0.04 + k * 0.34), g(i + 1, 0.38 + k * 0.34), g(i, 0.38 + k * 0.34)); });
  t.box(m, -0.3, 0.32, -0.1, 0.02, -0.1, 0.46);
});

const portal = (q: Part): void => at(q, 0, (t) => {
  const m = M.trim, r = 1.12, sp = 3.5, S = 1.86, deepZ = -0.32;
  for (const s of [-1, 1] as const) {
    // pedestal: rough foot, plinth, stone with a lion's head and a garland, slab
    const c = s * S; t.box(M.rough, c - 0.48, c + 0.48, -0.5, 0.66, 0, 0.98); pocked(t, M.rough, c - 0.46, c + 0.46, 0.12, 0.6, 0.98, { d: 0.05, step: 0.17 }); t.run([[c - 0.44, 0], [c - 0.44, 0.92], [c + 0.44, 0.92], [c + 0.44, 0]], [[0.03, 0.64], [0.06, 0.72], [0.02, 0.84], [-0.05, 0.9], [-0.07, 1.28], [0, 1.36], [0, 1.44], [-0.1, 1.47]], m);
    t.box(m, c - 0.32, c + 0.32, 1.44, 2.36, 0, 0.8); t.run([[c - 0.32, 0], [c - 0.32, 0.8], [c + 0.32, 0.8], [c + 0.32, 0]], [[0, 2.28], [0.04, 2.32], [0.12, 2.42], [0.12, 2.5], [-0.06, 2.56]], m); mask(t, m, c, 2.06, 0.79, 0.34, true); festoon(t, m, c - 0.26, c + 0.26, 1.9, 0.82, 0.24, 0.075); for (const k of [-1, 1]) t.detail(0.06, () => leaf(t, m, [c + k * 0.27, 1.94], [c + k * 0.24, 1.6], 0.09, 0.8, 0.04, 0, true));
    bearer(t, M.body, c, 2.6, 0.36, (s * -1) as 1 | -1);
    // block over the head, cut like a triglyph, and the pier behind
    t.box(m, c - 0.3, c + 0.3, 5.0, 5.18, 0, 0.86); t.detail(0.06, () => { for (let i = 0; i < 4; i++) t.box(m, c - 0.25 + i * 0.145, c - 0.17 + i * 0.145, 4.94, 5.16, 0.8, 0.9); }); t.run([[c - 0.29, 0], [c - 0.29, 0.88], [c + 0.29, 0.88], [c + 0.29, 0]], [[0, 5.16], [0.06, 5.2], [0.08, 5.28], [0, 5.32], [0, 5.72], [0.08, 5.8], [0.1, 5.88]], m); t.box(M.stone, c - 0.34, c + 0.34, 2.5, 5.2, 0, 0.1);
    // jamb with its head
    t.box(m, s * (r + 0.2) - 0.2, s * (r + 0.2) + 0.2, -0.5, 3.34, 0, 0.1); t.run([[s * (r + 0.2) - 0.2, 0], [s * (r + 0.2) - 0.2, 0.1], [s * (r + 0.2) + 0.2, 0.1], [s * (r + 0.2) + 0.2, 0]], [[0, 3.28], [0.03, 3.32], [0.09, 3.42], [0.09, 3.5], [0, 3.52]], m);
  }
  // arch: moulded ring, five blocks standing out of it, keystone up to the slab
  for (const [a, b, d] of [[r, r + 0.16, 0.07], [r + 0.16, r + 0.3, 0.1], [r + 0.3, r + 0.38, 0.14]]) t.arc(m, 0, sp, a, b, 0, d, 0, Math.PI, 28);
  for (const g of [26, 58, 122, 154]) { const u = (g * Math.PI) / 180, w = 0.155, P = (k: number, e: number): V2 => [Math.cos(u + e) * k, sp + Math.sin(u + e) * k]; t.prism(m, [P(r - 0.01, -w), P(r + 0.55, -w * 0.82), P(r + 0.55, w * 0.82), P(r - 0.01, w)], 0, 0.2); }
  t.prism(m, [[-0.16, sp + r - 0.02], [0.16, sp + r - 0.02], [0.21, 5.12], [-0.21, 5.12]], 0, 0.26); t.box(m, -0.27, 0.27, 5.12, 5.2, 0, 0.32); t.prism(m, [[-0.2, 5.2], [0.2, 5.2], [0.25, 5.8], [-0.25, 5.8]], 0, 0.55); t.box(m, -0.29, 0.29, 5.8, 5.88, 0, 0.62); t.run([[-1.55, 0], [1.55, 0]], [[0, 5.1], [0.05, 5.13], [0.07, 5.2], [0, 5.22]], m);
  t.box('#e9e8e2', -0.17, 0.17, 4.74, 4.99, 0.26, 0.285); letters(t, '#23262a', '3', 0, 4.89, 0.13, 0.286, 0.2, 0.004); letters(t, '#23262a', 'Mölker-Bastei', 0, 4.79, 0.045, 0.286, 0.28, 0.003);
  // balcony
  const e = 2.44, D = 1.12, y = 6.14, ring: V2[] = [[-e, 0], [-e, D], [e, D], [e, 0]]; t.run(ring, [[-0.22, 5.88], [-0.2, 5.94], [-0.08, 5.99], [-0.06, 6.06], [0, 6.1]], m); t.run(ring, [[0, 6.1], [0.01, 6.13], [-0.28, 6.2]], M.sheet); t.quad(m, [-e + 0.2, 5.88, 0], [e - 0.2, 5.88, 0], [e - 0.2, 5.88, D - 0.2], [-e + 0.2, 5.88, D - 0.2], 0.68); t.quad(M.sheet, [-e, 6.19, D - 0.2], [e, 6.19, D - 0.2], [e, 6.19, 0], [-e, 6.19, 0]);
  for (const s of [-1, 1]) { const c = s * (e - 0.5); t.box(m, c - 0.27, c + 0.27, y, y + 0.7, D - 0.56, D - 0.12); t.box(m, c - 0.3, c + 0.3, y, y + 0.16, D - 0.6, D - 0.08); const u = s * (e - 0.35); t.box(m, u - 0.1, u + 0.1, y, y + 0.14, 0, D - 0.4); t.box(m, u - 0.1, u + 0.1, y + 0.6, y + 0.72, 0, D - 0.4); t.detail(0.1, () => { for (let i = 0; i < 3; i++) t.lathe(m, [[0.05, y + 0.14], [0.08, y + 0.3], [0.035, y + 0.48], [0.06, y + 0.6]], u, 0.12 + i * 0.19, 7); }); }
  parapet(t, m, -e + 0.77, e - 0.77, y, y + 0.72, D - 0.2, 0.2); t.run([[-e + 0.23, 0], [-e + 0.23, D - 0.12], [e - 0.23, D - 0.12], [e - 0.23, 0]], [[-0.26, 6.84], [0.03, 6.84], [0.05, 6.9], [0.05, 6.95], [-0.3, 6.98]], m);
  // two leaves of boards laid in squares, slits of glass, glazed fan over them
  const o = M.door, hi = 3.36; for (const s of [-1, 1]) { t.quad(m, [s * r, -0.5, s < 0 ? 0 : deepZ], [s * r, -0.5, s < 0 ? deepZ : 0], [s * r, sp, s < 0 ? deepZ : 0], [s * r, sp, s < 0 ? 0 : deepZ], 0.85); }
  t.curve(() => { const n = 16, P = (g: number, d: number): V3 => [Math.cos(g) * r, sp + Math.sin(g) * r, d]; for (let k = 0; k < n; k++) { const [a, b] = [(k * Math.PI) / n, ((k + 1) * Math.PI) / n]; t.quad(m, P(a, 0), P(a, deepZ), P(b, deepZ), P(b, 0), 0.75); } });
  t.box(o, -r, r, -0.5, hi, deepZ - 0.08, deepZ); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const f = 0.06 + i * 0.088, a = s < 0 ? -r + f : f, b = s < 0 ? -f : r - f; for (const [u0, u1, v0, v1] of [[a, b, hi - f - 0.08, hi - f], [a, a + 0.08, 0.1 + f, hi - f - 0.085], [b - 0.08, b, 0.1 + f, hi - f - 0.085], [a + 0.085, b - 0.085, 0.1 + f, 0.18 + f]]) t.detail(0.05, () => t.box(o, u0 + 0.004, u1 - 0.004, v0 + 0.004, v1 - 0.004, deepZ, deepZ + 0.018)); } for (const s of [-1, 1]) t.box('#1f2427', s * (r / 2) - 0.045, s * (r / 2) + 0.045, 0.72, 2.6, deepZ, deepZ + 0.022); t.box('metal#b9bcbc', 0.1, 0.13, 1.0, 1.5, deepZ + 0.06, deepZ + 0.09);
  t.run([[-r, deepZ], [r, deepZ]], [[0, hi], [0.05, hi + 0.02], [0.07, hi + 0.1], [0.1, hi + 0.14], [0, hi + 0.18]], o); t.pane({ x: 0, w: 2 * r, lo: sp, hi: sp + r, arch: true }, deepZ - 0.02, o, 1, 0, 0.09, '#2b3338'); t.detail(0.05, () => { for (const g of [30, 60, 90, 120, 150]) { const u = (g * Math.PI) / 180; t.limb(o, [Math.cos(u) * 0.14, sp + Math.sin(u) * 0.14, deepZ + 0.02], [Math.cos(u) * (r - 0.05), sp + Math.sin(u) * (r - 0.05), deepZ + 0.02], 0.02, 0.02, 4); } t.arc(o, 0, sp, 0, 0.17, deepZ, deepZ + 0.05, 0, Math.PI, 10); });
  bluePlate(t, 0, 4.25, deepZ + 0.05, 'Mölkerbastei', '3', 0.34);
}, G);

const front: Side = {
  edges: [12, 13, 14, 15, 16], L, xs: X, rows: { 1: { own: { 3: { win: { w: 1.9 } } } }, 2: { own: { 3: { win: { w: 1.88 }, dress: WIDE3 } } }, 3: { own: { 3: { win: { w: 1.88 } } } }, 4: { own: { 3: { win: { w: 1.8 } } } } },
  base: [{ a: 0, b: L, top: 5.82, wall: M.stone, trim: M.trim, course: 0, foot: [0.02, 0.05, M.foot], holes: [...side.map((x): Hole => ({ x, w: 1.2, lo: 2.64, hi: 5.06, as: 'sash', m: M.sash, ring: 0 })), { x: G, w: 2.24, lo: -0.8, hi: 4.62, arch: true, as: 'none', open: true }] }],
  more: (q) => {
    const m = M.trim, wide = (x: number): number => (x === G ? 0.94 : 0.6), line = (p: V2[], a = 0, b = L, k: string = m): void => q.run([[a, 0], [b, 0]], p, k), free = (h: number): V2[] => side.map((x): V2 => [x, h]), P = 2.32;
    // foot with gratings of the cellar, plain band, rough stones between the windows
    const low = [...side.slice(0, 3).map((x): V2 => [x, 0.44]), [G, P] as V2, ...side.slice(3).map((x): V2 => [x, 0.44])]; stones(q, 0.28, 0.78, 1, low, { m: M.rough, pock: true, long: 1.5 });
    for (const x of side) { q.box(M.sheet, x - 0.38, x + 0.38, 0.3, 0.76, 0, 0.03); q.detail(0.05, () => { for (let i = 0; i < 10; i++) { const g = (i * Math.PI) / 5; q.limb(M.iron, [x + Math.cos(g) * 0.05, 0.53 + Math.sin(g) * 0.05, 0.034], [x + Math.cos(g) * 0.16, 0.53 + Math.sin(g) * 0.15, 0.034], 0.018, 0.01, 4); } }); }
    for (const [a, b] of [[0, G - P], [G + P, L]]) { line([[0, 0.8], [0.09, 0.82], [0.12, 0.88], [0.09, 0.94], [0.03, 1.0], [0, 1.02]], a, b); q.box(M.apron, a, b, 1.0, 1.46, 0, 0.03); line([[0, 5.76], [0.08, 5.8], [0.12, 5.92], [0.27, 5.98], [0.3, 6.08]], a, b); line([[0.3, 6.08], [0.31, 6.1], [0, 6.2]], a, b, M.sheet); }
    stones(q, 1.48, 5.78, 10, [...side.slice(0, 3).map((x): V2 => [x, 0.94]), [G, 2.24], ...side.slice(3).map((x): V2 => [x, 0.94])], { m: M.rough, pock: true });
    for (const x of side) stamp(q, 'mb3 ground', x, 0, 0, (t) => {
      window(t, m, 0, { h: 0.6, lo: 2.64, hi: 5.06, f: [0.32, 0.06] }); t.box(m, -0.92, 0.92, 2.36, 2.5, 0, 0.06); t.run([[-0.98, 0], [-0.98, 0.1], [0.98, 0.1], [0.98, 0]], [[0, 2.44], [0.08, 2.48], [0.1, 2.58]], M.sheet); t.run([[-0.98, 0], [-0.98, 0.1], [0.98, 0.1], [0.98, 0]], [[0.1, 2.58], [0, 2.66]], M.sheet);
      t.box(M.apron, -0.92, 0.92, 1.44, 2.38, 0, 0.02); for (const [a, b, c, d] of [[-0.92, -0.62, 1.44, 2.38], [0.62, 0.92, 1.44, 2.38], [-0.62, 0.62, 1.44, 1.56], [-0.62, 0.62, 2.26, 2.38]]) t.box(M.apron, a, b, c, d, 0, 0.05);
      for (const s of [-1, 1]) { const c = s * 1.06; scroll(t, m, c, 4.98, 5.5, 0, 0.3, 0.2); t.box(m, c - 0.13, c + 0.13, 5.5, 5.56, 0, 0.36); t.detail(0.08, () => leaf(t, m, [c, 5.04], [c, 4.82], 0.16, 0.02, 0.07, 0, true)); } t.box(m, -0.92, 0.92, 5.38, 5.54, 0, 0.09); hood(t, 1.3, 5.82, 0.42);
    });
    // first storey: long stones under the windows, courses beside them, wedge-shaped lintels
    const all = X.map((x): V2 => [x, x === G ? 1.24 : 0.9]); stones(q, 6.42, 6.94, 1, [[G, 2.24]], { m: M.stone, long: 1.05 }); line([[0, 6.94], [0.07, 6.97], [0.09, 7.05], [0, 7.08]]); stones(q, 7.12, 9.86, 6, all, { m: M.stone }); stones(q, 9.88, 10.3, 1, X.map((x): V2 => [x, x === G ? 1.42 : 1.08]), { m: M.stone, long: 0.8 });
    for (const x of X) { const h = wide(x), a = h + 0.3; window(q, m, x, x === G ? { h, lo: 7.08, hi: 9.62, f: [0.28, 0.06] } : ONE); bevel(q, M.stone, [[x - a + 0.03, 9.9], [x + a - 0.03, 9.9], [x + a + 0.17, 10.28], [x - a - 0.17, 10.28]], 0, 0.06, 0.035); }
    line([[0, 10.3], [0.05, 10.32], [0.06, 10.4], [0.1, 10.44], [0.1, 10.5], [0, 10.54]]); const n = 35; consoles(q, m, Array.from({ length: n }, (_, i) => 0.33 + (i * (L - 0.66)) / (n - 1)), { y: [10.56, 11.0], d: 0.42, w: 0.24, bare: true });
    line([[0, 10.98], [0.5, 11.0], [0.52, 11.12], [0.58, 11.18], [0.64, 11.28]]); line([[0.64, 11.28], [0.65, 11.31], [0, 11.42]], 0, L, M.sheet);
    // brick between white frames, two storeys
    q.wall(M.brick, 0, L, 11.36, 20.0, [...X.map((x) => ({ x, w: 2 * wide(x) + 0.02, lo: 12.2, hi: 14.73 })), ...X.map((x) => ({ x, w: 2 * wide(x) + 0.02, lo: 16.93, hi: 19.2 }))], 0.012, 0.012);
    for (const x of X) { const h = wide(x); gable(q, x, h); stamp(q, `mb3 third ${h}`, x, 0, 0, (t) => { window(t, m, 0, { h: h - 0.02, lo: 16.93, hi: 19.2, f: [0.24, 0.08] }); const e = h + 0.4; t.run([[-e, 0], [-e, 0.05], [e, 0.05], [e, 0]], [[0, 16.68], [0.06, 16.7], [0.12, 16.78], [0.13, 16.86]], m); t.run([[-e, 0], [-e, 0.05], [e, 0.05], [e, 0]], [[0.13, 16.86], [0.135, 16.88], [0, 16.94]], M.sheet); for (const s of [-1, 1]) { const c = s * (h + 0.18); t.box(m, c - 0.14, c + 0.14, 16.38, 16.7, 0, 0.14); t.box(m, c - 0.11, c + 0.11, 16.3, 16.38, 0, 0.08); t.detail(0.07, () => rosette(t, m, c, 16.52, 0.14, 0.09, 0.03)); } t.box(m, -h - 0.22, h + 0.22, 19.4, 19.5, 0, 0.09); hood(t, h + 0.55, 19.76, 0.32); }); }
    // cornice with teeth and a running wave
    line([[0, 19.76], [0.05, 19.78], [0.05, 20.04], [0.09, 20.08], [0.09, 20.24], [0.2, 20.27], [0.22, 20.34], [0.17, 20.36], [0.17, 20.52], [0.34, 20.6], [0.38, 20.7]]); line([[0.38, 20.7], [0.39, 20.73], [0, 20.86]], 0, L, M.sheet); q.detail(0.06, () => { q.dentils(m, 0.04, L - 0.04, 20.1, 20.22, 0.08, 0.17, 0.13, 0.08); const k = Math.round(L / 0.24), s = L / k; for (let i = 0; i < k; i++) stamp(q, 'mb3 wave', (i + 0.5) * s, 20.44, 0.17, (t) => { t.limb(m, [-s / 2, -0.05, 0], [-0.01, 0.045, 0.012], 0.013, 0.02, 4); t.limb(m, [-0.01, 0.045, 0.012], [0.055, 0.0, 0.012], 0.02, 0.012, 4); }); });
    for (const x of X) { const h = wide(x) - 0.04, c = h + 0.27; for (const s of [-1, 1]) pilaster(q, x + s * c); q.box(m, x - c, x + c, 23.34, 23.86, 0, 0.04); for (const s of [-1, 1]) q.box(m, x + s * (h + 0.055) - 0.055, x + s * (h + 0.055) + 0.055, 20.9, 23.34, 0, 0.035); }
    // frieze: brackets over the pilasters, garlands between the axes, sunk panels over the windows, teeth behind the brackets
    line([[0, 23.84], [0.12, 23.85], [0.12, 23.96], [0.16, 23.99], [0.2, 24.06], [0.05, 24.1]]); q.box(M.stone, 0, L, 24.06, 24.7, 0, 0.04); const con = X.flatMap((x) => [x - wide(x) - 0.23, x + wide(x) + 0.23]); consoles(q, m, con, { y: [24.02, 24.66], d: 0.8, w: 0.28 });
    con.forEach((a, i) => { if (i % 2) { const b = con[i + 1]; if (b) { festoon(q, m, a + 0.24, b - 0.24, 24.4, 0.05, 0.22, 0.07); q.detail(0.07, () => rosette(q, m, (a + b) / 2, 24.32, 0.06, 0.12)); } } else { const x = X[i / 2]; q.box(M.shade, x - 0.36, x + 0.36, 24.16, 24.42, 0.04, 0.045); for (const [u0, u1, v0, v1] of [[-0.42, 0.42, 24.42, 24.47], [-0.42, 0.42, 24.11, 24.16], [-0.42, -0.36, 24.16, 24.42], [0.36, 0.42, 24.16, 24.42]]) q.box(m, x + u0, x + u1, v0, v1, 0.04, 0.075); } });
    q.detail(0.06, () => q.dentils(m, 0.05, L - 0.05, 24.52, 24.63, 0.04, 0.2, 0.15, 0.08)); line([[0, 24.62], [0.22, 24.64], [0.24, 24.68], [0.94, 24.7], [0.96, 24.82], [1.02, 24.86], [1.1, 24.96], [1.12, TOP]]); line([[1.12, TOP], [1.13, TOP + 0.03], [-0.3, TOP + 0.12]], 0, L, M.sheet);
    // thick posts in the middle of the double windows
    for (const [lo, hi, w] of [[7.08, 9.62, 0.11], [12.24, 14.72, 0.11], [16.93, 19.2, 0.1], [21.15, 23.32, 0.1]]) q.box(M.post, G - w, G + w, lo, hi, -0.26, -0.1);
    portal(q);
  },
};
const ONE: Dress = { h: 0.6, lo: 7.08, hi: 9.62, f: [0.28, 0.06] };
const storeys: Storey[] = [{ y: [5.82, 10.98], w: 1.2, lo: 7.08, hi: 9.62, wall: M.stone }, { y: [10.98, 16.2], w: 1.22, lo: 12.22, hi: 14.72, dress: THREE }, { y: [16.2, 20.0], w: 1.16, lo: 16.93, hi: 19.2 }, { y: [20.0, TOP], w: 1.1, lo: 21.12, hi: 23.32 }];
export const m3 = house('moelker', 'M3', { id: 'context-1468', photos: ['commons:Mölker Bastei 02.JPG', 'commons:Mölker Bastei 03.JPG', 'commons:Mölker Bastei 04.JPG', 'commons:Mölker Bastei 10.JPG'], top: TOP, wall: M.wall, trim: M.trim, rough: M.rough, sash: M.sash, foot: M.foot, sides: [front], storeys, members: [] });

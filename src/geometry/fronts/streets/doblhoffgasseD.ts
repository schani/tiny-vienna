import type { Part } from '../../heroes/iconicKit';
import { scroll } from '../../heroes/palaceKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { pocked } from './bartensteingasseB';
import { bluePlate } from './hohenstaufengassePieces';
import { at, consoles, depth, house, run, type Side, type Storey } from './rathausKit';
import { carve } from './ringKit';
import { column, leafCap, parapet, stoneBalcony, type Dress } from './textilKit';

/**
 * Doblhoffgasse 9: red brick over a base of rough stone, corner tower with a mansard over the cut corner. The front to the Doblhoffgasse was read off
 * a photograph and off its mirror image in the glass house that stood opposite, both laid flat against the outline; the front to the big street is its repetition.
 */
const S = 'doblhoff';
const M = { wall: '#b3a47f', trim: '#b9ab88', shade: '#85795c', rough: '#a49670', brick: 'clinker#8f5a45', foot: '#a39a8c', niche: '#bfb08c', sash: 'sash#54402f', white: 'sash#d9dad4', wood: 'sash#55301f', iron: 'iron#26282a', roof: 'slate#8b8c82', lip: 'metal#6f7672' } as const;
type V2 = [number, number];
const LN = 36.77, PN = 29.54, LC = 5.16, LW = 23.12, PW = 7.21, BACK = -0.2, OUT = 0.2, TURN = 0.11, SP = 2.77, R = 0.68;
const nx = [...run(1.14, 28.0, 10), 33.1], wx = [3.62, ...run(8.8, 21.7, 5)];
const sq = (h: number, lo: number, hi: number, f = 0.2): Dress => ({ h, lo, hi, f: [f, 0.07] });
const storeys: Storey[] = [
  { y: [5.5, 9.3], w: 1.2, lo: 5.6, hi: 7.95, dress: sq(0.6, 5.6, 7.95, 0.18) }, { y: [9.3, 14.6], w: 1.28, lo: 10.4, hi: 13.0, dress: sq(0.64, 10.4, 13.0, 0.17), wall: M.brick }, { y: [14.6, 18.8], w: 1.24, lo: 15.1, hi: 17.15, dress: sq(0.62, 15.1, 17.15), wall: M.brick }, { y: [18.8, 22.6], w: 1.12, lo: 19.05, hi: 21.4, dress: sq(0.56, 19.05, 21.4, 0.12) },
];
const tall = { 1: { win: { w: 1.4, lo: 10.05, hi: 13.0 }, dress: sq(0.7, 10.05, 13.0, 0.12) }, 2: { win: { parts: 2, w: 1.62, post: 0.17, lo: 15.1, hi: 17.15 }, dress: sq(0.81, 15.1, 17.15) }, 3: { win: { parts: 2, w: 1.62, post: 0.17, lo: 19.45, hi: 21.45 }, dress: sq(0.81, 19.45, 21.45) } };
const members: FrontMember[] = [
  { is: 'belt', y: [4.5, 4.64], d: 0.1 }, { is: 'belt', y: [5.28, 5.56], d: 0.3 }, { is: 'belt', y: [8.46, 8.58], d: 0.07 }, { is: 'belt', y: [8.98, 9.32], d: 0.52 }, { is: 'belt', y: [18.02, 18.14], d: 0.07 },
];
/** rough stone over any four corners, each point of its net at a depth of its own */
const crag = (q: Part, A: V2, B: V2, C: V2, D: V2, z: number, n: number, k: number): void => {
  const p = (i: number, j: number): [number, number, number] => { const u = i / n, v = j / k, e = i === 0 || i === n || j === 0 || j === k ? 0 : 0.02 + 0.05 * ((((Math.sin(i * 127.1 + j * 311.7 + A[0] * 13.3 + A[1] * 71.9) * 43758.5453) % 1) + 1) % 1), m = (c: 0 | 1): number => (A[c] * (1 - u) + B[c] * u) * (1 - v) + (D[c] * (1 - u) + C[c] * u) * v; return [m(0), m(1), z + e]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const [a, b, c, e] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; q.tri(M.rough, a, b, c); q.tri(M.rough, a, c, e); }
};
const block = (t: Part, a: number, b: number, y0: number, y1: number): void => { if (b - a < 0.12) return; bevel(t, M.rough, [[a + 0.02, y0 + 0.02], [b - 0.02, y0 + 0.02], [b - 0.02, y1 - 0.02], [a + 0.02, y1 - 0.02]], 0.1, 0.05, 0.04); if (b - a > 0.25) pocked(t, M.rough, a + 0.07, b - 0.07, y0 + 0.07, y1 - 0.07, 0.09, { step: 0.21 }); };
type Kind = 'shop' | 'blind' | 'glass' | 'door' | 'gate';
/** arch of the ground floor in its rough stones: `half` the stretch of wall it answers for */
const arch = (q: Part, x: number, z: number, kind: Kind, half: [number, number], lo: number): void => {
  at(q, z, (t) => { for (let i = 0; i < 6; i++) { const y0 = 0.4 + i * 0.395, y1 = y0 + 0.395; block(t, x - half[0], x - R - 0.04, y0, y1); block(t, x + R + 0.04, x + half[1], y0, y1); } t.box(M.foot, x - half[0], x - R - 0.02, -1.6, 0.36, 0, 0.16); t.box(M.foot, x + R + 0.02, x + half[1], -1.6, 0.36, 0, 0.16); for (const [a, b] of [[x - half[0], x - R - 0.02], [x + R + 0.02, x + half[1]]]) t.run([[a, 0], [a, 0.02], [b, 0.02], [b, 0]], [[0.14, 0.34], [0.12, 0.4], [0.04, 0.44], [0, 0.45]], M.foot);
    const H = 4.48 - SP; for (const s of [-1, 1]) { const w = s < 0 ? half[0] : half[1], c = Math.atan2(H, w), G = [0, c * 0.5, c, (c + 1.36) / 2, 1.36], out = (g: number): V2 => { const k = Math.min(w / Math.cos(g), H / Math.sin(g || 1e-9)); return [x + s * Math.cos(g) * k, SP + Math.sin(g) * k]; }, inn = (g: number): V2 => [x + s * Math.cos(g) * (R + 0.04), SP + Math.sin(g) * (R + 0.04)];
      for (let i = 0; i < 4; i++) { const [a, b] = [G[i] + 0.018, G[i + 1] - 0.018], P: V2[] = [inn(a), out(a), out(b), inn(b)], Q = s > 0 ? P : [P[1], P[0], P[3], P[2]] as V2[]; const cx = (Q[0][0] + Q[1][0] + Q[2][0] + Q[3][0]) / 4, cy = (Q[0][1] + Q[1][1] + Q[2][1] + Q[3][1]) / 4, I = Q.map(([u, v]): V2 => [u + (cx - u) * 0.1, v + (cy - v) * 0.1]); for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; t.quad(M.rough, [Q[k][0], Q[k][1], 0], [Q[n][0], Q[n][1], 0], [I[n][0], I[n][1], 0.1], [I[k][0], I[k][1], 0.1]); } crag(t, I[0], I[1], I[2], I[3], 0.095, 6, 3); } }
  });
  at(q, z, (t) => {
    t.prism(M.trim, [[x - 0.14, SP + R], [x + 0.14, SP + R], [x + 0.3, 4.48], [x - 0.3, 4.48]], 0, 0.22); if (kind === 'door') { scroll(t, M.trim, x, SP + R + 0.1, 4.62, 0.1, 0.32, 0.26); t.detail(0.08, () => leaf(t, M.trim, [x, SP + R + 0.3], [x, SP + R - 0.05], 0.24, 0.28, 0.07, 0, true)); }
    const deep = kind === 'blind' ? -0.22 : -0.4, foot = kind === 'door' || kind === 'gate' ? lo : 0.36, wall = kind === 'shop' ? M.wall : M.niche; t.arc(M.trim, x, SP, R, R + 0.06, 0, 0.06, 0, Math.PI, 14);
    for (const s of [-1, 1]) { const u = x + s * R, A: [number, number, number] = [u, foot, 0], B: [number, number, number] = [u, foot, deep], C: [number, number, number] = [u, SP, deep], D: [number, number, number] = [u, SP, 0]; if (s < 0) t.quad(wall, A, B, C, D, 0.8); else t.quad(wall, B, A, D, C, 0.8); }
    t.curve(() => { const n = 12; for (let k = 0; k < n; k++) { const p = (g: number, d: number): [number, number, number] => [x + Math.cos(g) * R, SP + Math.sin(g) * R, d], a = (k * Math.PI) / n, b = ((k + 1) * Math.PI) / n; t.quad(wall, p(a, 0), p(a, deep), p(b, deep), p(b, 0), 0.7); } });
    if (kind === 'blind') { t.box(M.niche, x - R, x + R, foot, SP, deep - 0.05, deep); t.arc(M.niche, x, SP, 0, R, deep - 0.05, deep, 0, Math.PI, 14); t.box(M.foot, x - R, x + R, -1.6, 0.36, deep, 0.1); }
    if (kind === 'shop' || kind === 'glass') { const m = kind === 'shop' ? M.white : M.sash; t.pane({ x, w: 2 * R, lo: 2.36, hi: SP + R, arch: true }, deep, m, 1, 0, 0.06, '#46525a'); t.box(m, x - R, x + R, 2.24, 2.38, deep - 0.03, deep + 0.09); t.pane({ x, w: 2 * R, lo: 0.72, hi: 2.26 }, deep, m, 1, 0, 0.06, '#46525a'); t.box(kind === 'shop' ? M.white : M.foot, x - R, x + R, -1.6, 0.74, deep - 0.05, kind === 'shop' ? deep + 0.03 : 0.1); }
    if (kind === 'door' || kind === 'gate') { t.pane({ x, w: 2 * R, lo: 2.5, hi: SP + R, arch: true }, deep, M.wood, 3, 1, 0.05, '#39434a'); t.box(M.wood, x - R, x + R, 2.32, 2.5, deep - 0.02, deep + 0.14); t.run([[x - R, deep + 0.1], [x + R, deep + 0.1]], [[0, 2.38], [0.06, 2.4], [0.1, 2.5], [0, 2.54]], M.wood);
      for (const s of [-1, 1]) { const [a, b] = s < 0 ? [x - R, x] : [x, x + R]; t.box(M.wood, a + 0.01, b - 0.01, lo, 2.32, deep - 0.06, deep); for (const [u, v] of [[lo + 0.14, lo + 0.85], [lo + 1.0, 2.2]]) { t.box(M.wood, a + 0.1, b - 0.1, u, v, deep, deep + 0.04); t.detail(0.05, () => t.box(M.wood, a + 0.18, b - 0.18, u + 0.09, v - 0.09, deep + 0.04, deep + 0.06)); } if (kind === 'door') t.prism(M.wood, [[a + 0.06, 1.62], [b - 0.06, 1.62], [(a + b) / 2, 1.82]], deep, deep + 0.12); } t.detail(0.04, () => t.box('metal#a08a55', x + 0.05, x + 0.09, lo + 1.0, lo + 1.3, deep + 0.04, deep + 0.08)); t.box(M.foot, x - R, x + R, -1.8, lo + 0.02, deep - 0.1, 0.04); }
  });
};
/** plain courses of rough stone beside an arch, up to the ledge */
const rubble = (q: Part, a: number, b: number, z: number): void => at(q, z, (t) => { t.box(M.foot, a, b, -1.6, 0.36, 0, 0.16); t.run([[a, 0], [a, 0.02], [b, 0.02], [b, 0]], [[0.14, 0.34], [0.12, 0.4], [0.04, 0.44], [0, 0.45]], M.foot); for (let i = 0; i < 10; i++) { const y = 0.4 + i * 0.408, w = b - a, n = Math.max(1, Math.round(w / 1.1)), c = i % 2 && n > 1 ? [a, ...Array.from({ length: n }, (_, k) => a + ((k + 0.5) * w) / n), b] : Array.from({ length: n + 1 }, (_, k) => a + (k * w) / n); for (let k = 0; k + 1 < c.length; k++) block(t, c[k], c[k + 1], y, y + 0.408); } });
/** broad slabs beside the windows of the mezzanine and three wedges over each */
const slabs = (q: Part, a: number, b: number, z: number, xs: number[]): void => at(q, z, (t) => {
  let x = a; for (const c of [...xs, NaN]) { const e = Number.isNaN(c) ? b : c - 0.84; if (e - x > 0.2) for (let i = 0; i < 4; i++) { const y = 5.6 + i * 0.7, n = e - x > 2.2 ? 2 : 1; for (let k = 0; k < n; k++) bevel(t, M.wall, [[x + (k * (e - x)) / n + 0.03, y + 0.03], [x + ((k + 1) * (e - x)) / n - 0.03, y + 0.03], [x + ((k + 1) * (e - x)) / n - 0.03, y + 0.66], [x + (k * (e - x)) / n + 0.03, y + 0.66]], 0.09, 0.09, 0.07); } x = c + 0.84; }
  for (const c of xs) stamp(t, 'dob9 wedges', c, 0, 0, (p) => { p.prism(M.trim, [[-0.13, 7.98], [0.13, 7.98], [0.2, 8.46], [-0.2, 8.46]], 0, 0.2); for (const s of [-1, 1]) { const o: V2[] = [[s * 0.18, 8.06], [s * 0.42, 8.06], [s * 0.6, 8.42], [s * 0.26, 8.42]]; p.prism(M.trim, s > 0 ? o : o.reverse(), 0, 0.14); } });
});
/** window with balusters below and a round hood on brackets */
const noble = (q: Part, x: number, z: number): void => stamp(q, 'dob9 noble', x, 0, z, (t) => {
  const m = M.trim; for (const s of [-1, 1]) { t.box(m, s * 0.86 - 0.16, s * 0.86 + 0.16, 9.32, 10.26, 0, 0.2); t.box(m, s * 0.9 - 0.09, s * 0.9 + 0.09, 10.4, 13.16, 0, 0.08); scroll(t, m, s * 0.96, 13.02, 13.72, 0, 0.32, 0.17); t.detail(0.09, () => leaf(t, m, [s * 0.96, 13.1], [s * 0.96, 12.72], 0.17, 0.08, 0.06, 0, true)); }
  parapet(t, m, -0.72, 0.72, 9.36, 10.26, 0.18, 0.19); t.run([[-1.12, 0], [1.12, 0]], [[0, 10.22], [0.14, 10.24], [0.2, 10.3], [0.26, 10.32], [0.26, 10.39], [0, 10.42]], m);
  t.box(m, -0.84, 0.84, 13.18, 13.72, 0, 0.07); t.detail(0.09, () => carve(t, m, 0, 13.46, 0.7, 0.3, 0.07, false)); t.run([[-1.22, 0], [1.22, 0]], [[0, 13.72], [0.24, 13.74], [0.28, 13.82], [0.42, 13.86], [0.44, 13.95], [0, 13.98]], m);
  const w = 1.24, r = 0.44, C = (w * w + r * r) / 2 / r, a = Math.asin(w / C), cy = 13.95 + r - C; t.arc(m, 0, cy, C, C + 0.13, 0, 0.46, Math.PI / 2 - a, Math.PI / 2 + a, 12); t.arc(m, 0, cy, C - 0.09, C, 0, 0.3, Math.PI / 2 - a, Math.PI / 2 + a, 12); t.arc(m, 0, cy, C - 0.5, C - 0.05, 0, 0.1, Math.PI / 2 - a * 0.92, Math.PI / 2 + a * 0.92, 10);
});
const ledge = (q: Part, x: number, z: number, w: number, y: number): void => stamp(q, `dob9 ledge ${w}${y}`, x, 0, z, (t) => { t.run([[-w, 0], [w, 0]], [[0, y - 0.2], [0.09, y - 0.18], [0.16, y - 0.1], [0.23, y - 0.08], [0.23, y - 0.01], [0, y + 0.02]], M.trim); for (const s of [-1, 1]) { t.box(M.trim, s * (w - 0.2) - 0.1, s * (w - 0.2) + 0.1, y - 0.46, y - 0.18, 0, 0.14); t.detail(0.05, () => { for (let k = -1; k <= 1; k++) t.box(M.trim, s * (w - 0.2) + k * 0.06 - 0.02, s * (w - 0.2) + k * 0.06 + 0.02, y - 0.52, y - 0.46, 0, 0.1); }); } });
/** ears and keystone on the frame of the third floor */
const ears = (q: Part, x: number, z: number, h: number, hi: number): void => stamp(q, `dob9 ears ${h}${hi}`, x, 0, z, (t) => { for (const s of [-1, 1]) t.box(M.trim, s * (h + 0.24) - 0.06, s * (h + 0.24) + 0.06, hi - 0.3, hi + 0.26, 0, 0.09); t.box(M.trim, -h - 0.3, h + 0.3, hi + 0.2, hi + 0.28, 0, 0.12); t.prism(M.trim, [[-0.1, hi], [0.1, hi], [0.15, hi + 0.36], [-0.15, hi + 0.36]], 0, 0.15); });
/** long balcony of the top floor on brackets with an iron rail, and the eaves with a shell over each window */
const crownWing = (q: Part, a: number, b: number, z: number, xs: number[]): void => at(q, z, (t) => {
  const m = M.trim, d = 0.86; t.run([[a, 0], [a, d], [b, d], [b, 0]], [[-0.12, 18.62], [-0.04, 18.66], [0, 18.76], [0.04, 18.8], [0.04, 18.9], [-0.1, 18.92]], m); t.quad(M.shade, [a, 18.63, 0], [b, 18.63, 0], [b, 18.63, d - 0.1], [a, 18.63, d - 0.1], 0.6); t.quad(m, [a, 18.92, d], [b, 18.92, d], [b, 18.92, 0], [a, 18.92, 0]);
  const n = Math.round((b - a) / 0.75), xc = Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (b - a)) / n); consoles(t, m, xc, { y: [18.1, 18.62], d: 0.64, w: 0.2, bare: true });
  for (const y of [19.0, 19.78]) t.box(M.iron, a, b, y, y + 0.03, d - 0.06, d - 0.03, true); t.box(M.iron, a, b, 19.18, 19.2, d - 0.055, d - 0.035, true); t.detail(0.05, () => { const k = Math.round((b - a) / 0.5), s = (b - a) / k; for (let i = 0; i < k; i++) { const c = a + (i + 0.5) * s; for (const e of [-1, 1]) t.arc(M.iron, c + e * 0.1, 19.58, 0.07, 0.09, d - 0.05, d - 0.035, 0, Math.PI * 2, 7); t.arc(M.iron, c, 19.3, 0.09, 0.11, d - 0.055, d - 0.035, 0, Math.PI, 5); t.box(M.iron, c - s / 2 - 0.009, c - s / 2 + 0.009, 18.92, 19.8, d - 0.055, d - 0.035, true); } });
  for (const x of xs) stamp(t, 'dob9 attic', x, 0, 0, (p) => { for (const s of [-1, 1]) { p.box(m, s * 0.92 - 0.14, s * 0.92 + 0.14, 18.95, 21.75, 0, 0.08); p.box(m, s * 0.92 - 0.18, s * 0.92 + 0.18, 21.62, 21.8, 0, 0.13); } p.box(m, -0.72, 0.72, 21.5, 21.62, 0, 0.12); });
  t.run([[a, 0], [b, 0]], [[0, 21.8], [0.06, 21.84], [0.1, 21.98], [0, 22.0]], m); t.run([[a, 0], [b, 0]], [[0, 22.18], [0.08, 22.2], [0.14, 22.34], [0.42, 22.42], [0.46, 22.5], [0.5, 22.62], [-0.3, 22.66]], m); t.box(m, a, b, 22.6, 23.16, -0.3, 0.12, true); t.box(m, a, b, 23.12, 23.24, -0.36, 0.2, true);
  for (const x of xs) stamp(t, 'dob9 shell', x, 23.16, 0.12, (p) => { p.arc(m, 0, 0.06, 0, 0.7, -0.4, 0.02, 0, Math.PI, 16); p.arc(m, 0, 0.06, 0.56, 0.72, 0.02, 0.18, 0, Math.PI, 16); p.box(m, -0.8, 0.8, -0.04, 0.08, -0.4, 0.2, true); p.arc(m, 0, 0.1, 0, 0.12, 0.02, 0.12, 0, Math.PI, 8); p.detail(0.07, () => { for (let i = 0; i < 9; i++) { const g = (Math.PI * (i + 0.5)) / 9; p.limb(m, [Math.cos(g) * 0.1, 0.1 + Math.sin(g) * 0.1, 0.04], [Math.cos(g) * 0.54, 0.08 + Math.sin(g) * 0.48, 0.04], 0.025, 0.07, 5); } }); p.box(m, -0.34, 0.34, -0.42, -0.06, 0, 0.1); p.detail(0.08, () => { for (const s of [-1, 1]) leaf(p, m, [0, -0.36], [s * 0.3, -0.12], 0.16, 0.1, 0.05, s * 0.05, true); }); });
});
/** stones at the edge of the tower, x to the side s: rough and slanted in turn */
const edge = (q: Part, x: number, s: 1 | -1, z: number): void => stamp(q, `dob9 edge ${s}`, x, 0, z, (t) => { const row = (y: number, h: number, i: number): void => { const w = i % 2 ? 0.62 : 0.8, [a, b] = s > 0 ? [0, w] : [-w, 0], m = i % 2 ? M.trim : M.rough; bevel(t, m, [[a + 0.015, y + 0.02], [b - 0.015, y + 0.02], [b - 0.015, y + h - 0.02], [a + 0.015, y + h - 0.02]], i % 2 ? 0.15 : 0.1, i % 2 ? 0.13 : 0.06, 0.05); if (i % 2 === 0) pocked(t, M.rough, a + 0.08, b - 0.08, y + 0.07, y + h - 0.07, 0.09, { step: 0.2 }); }; for (let i = 0; i < 25; i++) row(9.36 + i * 0.346, 0.346, i); for (let i = 0; i < 9; i++) row(18.96 + i * 0.356, 0.356, i); });
/** the one bay of a face of the tower: balcony, columns under a gable, windows above */
const bayOf = (q: Part, x: number, z: number): void => {
  const m = M.trim; stoneBalcony(q, m, x - 1.5, x + 1.5, 9.5, 1.05, [x - 1.05, x + 1.05], { z, h: 0.86, con: 1.0, shade: M.shade, posts: [x - 0.75, x + 0.75] });
  for (const s of [-1, 1]) { column(q, m, M.shade, x + s * 1.02, z + 0.26, 0.15, 9.5, 12.72); at(q, z, (t) => { t.box(m, x + s * 1.02 - 0.18, x + s * 1.02 + 0.18, 9.5, 13.1, 0, 0.08); leafCap(t, m, x + s * 1.02, 13.1, 0.32, 0.42); t.box(m, x + s * 1.02 - 0.21, x + s * 1.02 + 0.21, 13.1, 13.6, 0, 0.46); }); }
  stamp(q, 'dob9 gable', x, 0, z, (t) => { t.box(m, -1.2, 1.2, 13.12, 13.6, 0, 0.16); t.detail(0.09, () => carve(t, m, 0, 13.36, 0.8, 0.3, 0.16, false)); t.run([[-1.36, 0], [1.36, 0]], [[0, 13.58], [0.3, 13.6], [0.4, 13.68], [0.6, 13.72], [0.63, 13.82], [0, 13.86]], m); t.prism(m, [[-1.4, 13.84], [1.4, 13.84], [0, 14.42]], 0, 0.2); for (const s of [-1, 1]) { const o: V2[] = [[0, 14.36], [0, 14.52], [s * 1.46, 13.94], [s * 1.46, 13.8]]; t.prism(m, s > 0 ? o.reverse() : o, 0, 0.66); } t.detail(0.09, () => rosette(t, m, 0, 14.04, 0.2, 0.15)); });
  ledge(q, x, z, 1.14, 15.1); ears(q, x, z, 0.81, 17.15); ledge(q, x, z, 1.2, 19.45); ears(q, x, z, 0.81, 21.45); at(q, z, (t) => { t.run([[x - 1.24, 0], [x + 1.24, 0]], [[0, 21.8], [0.14, 21.84], [0.3, 21.9], [0.32, 22.0], [0, 22.04]], m); t.box(m, x - 0.9, x + 0.9, 18.98, 19.26, 0, 0.1); t.detail(0.08, () => carve(t, m, x, 19.12, 0.7, 0.26, 0.1, false)); });
};
/** red wall of the tower's top storey, over the pale one of the plan */
const redTop = (q: Part, a: number, b: number, z: number, x: number): void => q.wall(M.brick, a, b, 18.95, 22.6, [{ x, w: 1.62, lo: 19.45, hi: 21.45 }], z + 0.012, 0.02);
/** what goes round the cut corner in one piece, drawn in the plane of the corner: belts, eaves, mansard with three dormers */
const TILT = (56.6 * Math.PI) / 180, [cx, cz] = [Math.cos(TILT), Math.sin(TILT)];
const tower = (q: Part): void => {
  const w = 7.2, p0: V2 = [-w * cx, -w * cz], p5: V2 = [LC + w * cx, -w * cz], back = 6.2, path: V2[] = [[p0[0] + back * cz, p0[1] - back * cx], p0, [0, 0], [LC, 0], p5, [p5[0] - back * cz, p5[1] - back * cx]], m = M.trim, o = OUT;
  const face: V2[] = path.slice(1, 5); q.run(face, [[o, 8.98], [o + 0.14, 9.0], [o + 0.2, 9.1], [o + 0.5, 9.16], [o + 0.54, 9.34], [o - 0.1, 9.36]], m);
  q.run(face, [[o, 18.12], [o + 0.05, 18.16], [o + 0.05, 18.52], [o + 0.16, 18.58], [o + 0.22, 18.7], [o + 0.46, 18.76], [o + 0.5, 18.94], [o - 0.1, 18.97]], m); for (let i = 0; i < 3; i++) q.on(face[i], face[i + 1], (t, l) => { const n = Math.round(l / 0.42); t.detail(0.08, () => { for (let k = 0; k < n; k++) leaf(t, m, [((k + 0.5) * l) / n, 18.2], [((k + 0.5) * l) / n, 18.5], 0.24, o + 0.05, 0.06, 0, true); }); });
  q.run(path, [[o, 22.55], [o, 23.0], [o + 0.05, 23.02], [o + 0.08, 23.12], [o + 0.02, 23.16], [o + 0.02, 23.72], [o + 0.3, 23.8], [o + 0.74, 23.86], [o + 0.78, 24.06], [o + 0.9, 24.14], [o + 0.96, 24.42], [-0.2, 24.5]], m);
  for (let i = 0; i < 5; i++) q.on(path[i], path[i + 1], (t, l) => { const n = Math.max(2, Math.round(l / 0.62)); consoles(t, m, Array.from({ length: n }, (_, k) => ((k + 0.5) * l) / n), { y: [23.2, 23.82], d: 0.62, w: 0.22, z: () => o, bare: i === 0 || i === 4 }); });
  q.run(path, [[0.1, 24.44], [0.02, 24.9], [-0.16, 25.9], [-0.36, 27.3], [-0.58, 29.0], [-0.66, 29.8]], M.roof); q.run(path, [[-0.7, 29.76], [-0.48, 29.8], [-0.44, 29.94], [-0.56, 30.08], [-1.0, 30.12]], M.lip); q.run(path, [[-0.9, 30.1], [-3.0, 30.5]], M.roof);
  q.detail(0.05, () => { for (const i of [2, 3]) { const P = path[i], c: V2 = [LC / 2, -5.2], L = Math.hypot(c[0] - P[0], c[1] - P[1]), u: V2 = [(c[0] - P[0]) / L, (c[1] - P[1]) / L], k = 1.13; let prev: V2 = [-0.02, 24.5]; for (const s of [[-0.02, 24.9], [0.16, 25.9], [0.36, 27.3], [0.58, 29.0], [0.66, 29.8]] as V2[]) { q.limb(M.lip, [P[0] + u[0] * prev[0] * k, prev[1], P[1] + u[1] * prev[0] * k], [P[0] + u[0] * s[0] * k, s[1], P[1] + u[1] * s[0] * k], 0.05, 0.05, 5); prev = s; } } });
  // stone dormers: a window between short piers, scrolls beside it, a shell on top
  for (let i = 1; i < 4; i++) q.on(path[i], path[i + 1], (t, l) => stamp(t, 'dob9 dormer', l / 2, 0, 0.16, (p) => {
    p.box(m, -0.95, 0.95, 24.45, 25.0, -0.9, 0, true); p.wall(m, -0.74, 0.74, 25.0, 26.9, [{ x: 0, w: 0.86, lo: 25.05, hi: 26.6 }], 0, 0.2); p.pane({ x: 0, w: 0.86, lo: 25.05, hi: 26.6 }, -0.16, M.sash, 2, 2, 0.06, '#49545a'); for (const s of [-1, 1]) { p.box(m, s * 0.735 - 0.01, s * 0.735 + 0.01, 25.0, 26.9, -1.6, 0, true); p.box(m, s * 0.6 - 0.12, s * 0.6 + 0.12, 25.0, 26.62, 0, 0.1); p.box(m, s * 0.6 - 0.15, s * 0.6 + 0.15, 26.5, 26.64, 0, 0.14); const f: V2[] = [[s * 0.74, 25.0], [s * 1.3, 25.0], [s * 1.22, 25.3], [s * 0.94, 25.7], [s * 0.92, 26.3], [s * 0.74, 26.4]]; for (let k = 1; k + 1 < f.length; k++) { const T: V2[] = [f[0], f[k], f[k + 1]]; p.prism(m, s > 0 ? T : T.reverse(), -0.2, 0); } p.arc(m, s * 1.1, 25.2, 0.08, 0.2, 0, 0.09, 0, Math.PI * 2, 12); p.arc(m, s * 0.86, 26.26, 0.04, 0.13, 0, 0.09, 0, Math.PI * 2, 10); }
    p.run([[-0.8, -1.5], [-0.8, 0], [0.8, 0], [0.8, -1.5]], [[0, 26.68], [0.08, 26.72], [0.12, 26.84], [0.26, 26.88], [0.28, 27.0], [-0.4, 27.06]], m); p.arc(m, 0, 27.0, 0, 0.46, -0.3, 0.06, 0, Math.PI, 14); p.arc(m, 0, 27.0, 0.36, 0.5, 0.06, 0.18, 0, Math.PI, 14); p.detail(0.08, () => { for (let k = 0; k < 7; k++) { const g = (Math.PI * (k + 0.5)) / 7; p.limb(m, [Math.cos(g) * 0.06, 27.04, 0.08], [Math.cos(g) * 0.34, 27.0 + Math.sin(g) * 0.34, 0.08], 0.02, 0.05, 5); } }); p.ball(m, [0, 27.62, 0], [0.09, 0.13, 0.09], 7); p.quad(M.roof, [-0.78, 27.02, 0], [0.78, 27.02, 0], [0.78, 27.1, -1.7], [-0.78, 27.1, -1.7]);
  }));
};
const G = { top: 5.5, wall: M.wall, trim: M.trim, course: 0, foot: [0.1, 0.04, M.foot] as [number, number, string] };
const hole = (x: number, kind: Kind) => ({ x, w: 2 * R, lo: kind === 'door' || kind === 'gate' ? -1.4 : 0.36, hi: SP + R, arch: true, as: 'none' as const, open: true, ring: 0 });
/** a wing of brick with equal bays from a to b */
const wing = (q: Part, side: Side, a: number, b: number, xs: number[], kinds: Kind[], lo: (x: number) => number): void => {
  const z = depth(side, (a + b) / 2), st = (xs[1] - xs[0]) / 2; xs.forEach((x, i) => arch(q, x, z, kinds[i], [i ? st : x - a - 0.01, i < xs.length - 1 ? st : b - x - 0.01], lo(x))); slabs(q, a, b, z, xs);
  for (const x of xs) { noble(q, x, z); ledge(q, x, z, 0.98, 15.1); ears(q, x, z, 0.62, 17.15); } const n = Math.round((b - a) / 0.42); for (let i = 0; i < n; i++) q.box(M.trim, a + ((i + 0.5) * (b - a)) / n - 0.09, a + ((i + 0.5) * (b - a)) / n + 0.09, 8.74, 9.0, z, z + 0.38); crownWing(q, a, b, z, xs);
};
/** a face of the tower */
const face = (q: Part, a: number, b: number, x: number): void => { const z = OUT; arch(q, x, z, 'shop', [1.47, 1.47], 0); if (x - 1.47 - a > 0.2) rubble(q, a, x - 1.47, z); if (b - x - 1.47 > 0.2) rubble(q, x + 1.47, b, z); slabs(q, a, b, z, [x]); redTop(q, a, b, z, x); edge(q, a, 1, z); edge(q, b, -1, z); bayOf(q, x, z); };
const own = (j: number): Side['rows'] => ({ 2: { own: { [j]: tall[1] } }, 3: { own: { [j]: tall[2] } }, 4: { own: { [j]: tall[3] } } });
const KN: Kind[] = ['gate', 'blind', 'blind', 'glass', 'door', 'blind', 'shop', 'shop', 'shop', 'shop'];
const north: Side = {
  edges: [12, 13, 14], L: LN, xs: nx, out: [[0, PN, BACK], [PN, LN, OUT]], turn: [0, TURN], rows: own(10),
  base: [{ ...G, a: 0, b: PN, z: BACK, holes: nx.slice(0, 10).map((x, i) => hole(x, KN[i])) }, { ...G, a: PN, b: LN, z: OUT, holes: [hole(nx[10], 'shop')] }],
  more: (q) => { const lo = (x: number): number => -0.79 + (x / PN) * 0.86 + 0.04; wing(q, north, 0, PN, nx.slice(0, 10), KN, lo); face(q, PN, LN + TURN, nx[10]); bluePlate(q, nx[5] + 0.02, 4.06, BACK + 0.2, 'Doblhoffgasse', '', 0.9); bluePlate(q, nx[4] - 1.0, 3.2, BACK + 0.2, 'Doblhoffgasse', '9', 0.34); bluePlate(q, LN - 1.0, 2.6, OUT + 0.18, 'Doblhoffgasse', '', 0.9); },
};
const corner: Side = { edges: [0], L: LC, xs: [LC / 2], out: [[0, LC, OUT]], turn: [TURN, TURN], rows: own(0), base: [{ ...G, a: 0, b: LC, z: OUT, holes: [hole(LC / 2, 'shop')] }], more: (q) => { face(q, -TURN, LC + TURN, LC / 2); tower(q); } };
const west: Side = {
  edges: [1, 2, 3], L: LW, xs: wx, out: [[0, PW, OUT], [PW, LW, BACK]], turn: [TURN, 0], rows: own(0),
  base: [{ ...G, a: 0, b: PW, z: OUT, holes: [hole(wx[0], 'shop')] }, { ...G, a: PW, b: LW, z: BACK, holes: wx.slice(1).map((x) => hole(x, 'shop')) }],
  more: (q) => { face(q, -TURN, PW, wx[0]); wing(q, west, PW, LW, wx.slice(1), ['shop', 'shop', 'shop', 'shop', 'shop'], () => 0.2); },
};
export const d9 = house(S, 'N9', { id: 'context-1086', photos: ['commons:Doblhoffgasse 10.JPG', 'commons:Wien 01 Doblhoffgasse a.jpg'], top: 22.6, wall: M.wall, trim: M.trim, sash: M.sash, foot: M.foot, sides: [north, corner, west], members, storeys });

import type { Part } from '../../heroes/iconicKit';
import { festoon, leaf, rosette } from '../../heroes/ringOrnament';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, consoles, house, type Side, type Storey } from './rathausKit';
import { scaled } from './stadiongasseA';
import { parapet, window, type Dress } from './textilKit';

/**
 * Landesgerichtsstraße 18 and Liebiggasse 9 (Anton Adametz, 1881/82): cream-coloured house of eleven windows, two storeys of cut stone, smooth
 * walls with gables over them, a balcony on two women with baskets on their heads before the gate. After one photograph of the corner laid flat on
 * both streets and two of the gate.
 */
type V2 = [number, number];
type V3 = [number, number, number];
const M = { wall: '#cfcabb', trim: '#d5d0c3', low: '#c5c0b1', cut: '#c9c4b6', shade: '#9d988a', foot: '#a9a598', stone: '#c9c7c2', sash: 'sash#4a3028', oak: 'wood#54352a', green: '#2c5a44' } as const;
const LW = 35.94, LG = 25.02, TOP = 24.15, W = Array.from({ length: 11 }, (_, i) => +(2.36 + i * 3.124).toFixed(3)), G = [2.3, 5.25, 8.25, 11.3, 14.2, 16.75, 21.35], GATE = W[5], PAV = 17.7;
const d1: Dress = { h: 0.575, lo: 2.31, hi: 4.68, f: [0.27, 0.09], top: 5.12, out: 0.32, eave: 1.18 }, d2: Dress = { h: 0.55, lo: 6.97, hi: 9.3, f: [0.22, 0.08] };
const d3: Dress = { h: 0.56, lo: 11.48, hi: 13.85, f: [0.09, 0.04], pier: { w: 0.2, d: 0.1, cap: 'ionic', foot: 0.16 }, fz: 0.2, top: 14.6, rise: 0.56, out: 0.42, eave: 1.24, ap: { y: 10.5, as: 'panel' } };
const d4: Dress = { h: 0.55, lo: 16.36, hi: 18.42, f: [0.09, 0.04], pier: { w: 0.18, d: 0.08, cap: 'ionic', foot: 0.12 }, top: 19.02, out: 0.34, eave: 1.14 }, d5: Dress = { h: 0.54, lo: 20.36, hi: 22.36, f: [0.13, 0.05] };

/** cut stone in courses with sunk joints, blocks of one course over the joints of the other */
const ashlar = (q: Part, a: number, b: number, y0: number, y1: number, n: number, free: (y: number) => V2[]): void => {
  const h = (y1 - y0) / n; for (let i = 0; i < n; i++) { const y = y0 + i * h, stops = [...free(y + h / 2)].sort((u, v) => u[0] - v[0]); let x = a; for (const [c, w] of [...stops, [b, 0] as V2]) { const u = x, v = Math.min(b, c - w), l = v - u; x = Math.max(x, c + w); if (l < 0.1) continue; const k = Math.max(1, Math.round(l / 0.92)), odd = i % 2 && l > 0.7; for (let j = 0; j < k + (odd ? 1 : 0); j++) { const e = odd ? u + Math.max(0, j - 0.5) * (l / k) : u + (j * l) / k, f = odd ? Math.min(v, u + (j + 0.5) * (l / k)) : u + ((j + 1) * l) / k; bevel(q, M.cut, [[e + 0.018, y + 0.018], [f - 0.018, y + 0.018], [f - 0.018, y + h - 0.018], [e + 0.018, y + h - 0.018]], 0.06, 0.03, 0.03); } } }
};
/** what both streets have, over a length L with windows at xs; `gate` where the balcony stands */
const walls = (q: Part, L: number, xs: readonly number[], gate?: number): void => {
  const m = M.trim, low = xs.filter((x) => x !== gate), line = (p: V2[], k: string = m): void => q.run([[0, 0], [L, 0]], p, k), split = (y0: number, d: number, y1: number): void => { for (const [a, b] of gate === undefined ? [[0, L]] : [[0, gate - 2.25], [gate + 2.25, L]]) q.run([[a, 0], [b, 0]], [[0, y0], [d * 0.4, y0 + 0.03], [d * 0.6, (y0 + y1) / 2], [d, y1 - 0.08], [d, y1], [0, y1 + 0.03]], M.low); };
  split(1.12, 0.13, 1.28); split(2.02, 0.15, 2.2); split(5.92, 0.24, 6.28); split(6.78, 0.16, 6.95);
  const door = (w: number): V2[] => (gate === undefined ? [] : [[gate, w]]);
  ashlar(q, 0.02, L - 0.02, 1.32, 1.98, 2, () => door(2.3)); ashlar(q, 0.02, L - 0.02, 2.24, 5.88, 10, (y) => [...low.map((x): V2 => [x, y < 4.8 ? 0.86 : y < 5.16 ? 1.02 : 0]), ...door(y < 5.2 ? 2.2 : 2.3)]); ashlar(q, 0.02, L - 0.02, 6.32, 6.74, 1, () => door(2.3)); ashlar(q, 0.02, L - 0.02, 7.0, 9.76, 8, (y) => xs.map((x): V2 => [x, y < 9.48 ? 0.78 : 0]));
  for (const x of low) window(q, m, x, d1); for (const x of low) q.box(M.trim, x - 0.68, x + 0.68, 0.88, 1.0, 0, 0.05);
  // cornice with teeth over the cut stone, plinth of the main storey
  line([[0, 9.78], [0.06, 9.8], [0.06, 9.9], [0.1, 9.96], [0.12, 10.06], [0.36, 10.1], [0.38, 10.2], [0.44, 10.26], [0.44, 10.34], [0, 10.4]]); q.detail(0.07, () => q.dentils(m, 0.05, L - 0.05, 9.94, 10.06, 0.08, 0.24, 0.2)); line([[0, 11.24], [0.06, 11.27], [0.1, 11.36], [0.1, 11.42], [0, 11.45]]);
  for (const x of xs) {
    stamp(q, 'lg18 sill', x, 0, 0, (t) => { t.run([[-0.98, 0], [-0.98, 0.08], [0.98, 0.08], [0.98, 0]], [[0, 16.1], [0.06, 16.13], [0.12, 16.24], [0.12, 16.32], [-0.08, 16.35]], m); consoles(t, m, [-0.82, 0.82], { y: [15.78, 16.12], d: 0.17, w: 0.17 }); });
    stamp(q, 'lg18 attic', x, 0, 0, (t) => { for (const s of [-1, 1]) { t.box(m, s * 0.98 - 0.2, s * 0.98 + 0.2, 20.06, 22.62, 0, 0.05); t.box(m, s * 0.98 - 0.14, s * 0.98 + 0.14, 20.06, 22.5, 0, 0.075); } t.box(m, -1.18, 1.18, 22.5, 22.6, 0, 0.06); t.box(m, -1.22, 1.22, 22.6, 22.68, 0, 0.1); });
  }
  line([[0, 19.68], [0.05, 19.7], [0.08, 19.82], [0.16, 19.9], [0.16, 19.98], [0, 20.02]]); line([[0, 22.72], [0.05, 22.74], [0.08, 22.84], [0.08, 22.88], [0, 22.9]]);
  // eaves: small brackets, between them teeth and hanging garlands
  const n = Math.round(L / 0.82), s = L / n; for (let i = 0; i < n; i++) stamp(q, `lg18 eaves ${s.toFixed(3)}`, (i + 0.5) * s, 0, 0, (t) => {
    t.box(m, -0.12, 0.12, 23.36, 23.62, 0, 0.62); t.run([[-0.11, 0], [0.11, 0]], [[0, 22.98], [0.16, 23.02], [0.2, 23.12], [0.15, 23.24], [0.32, 23.36], [0, 23.37]], m); t.detail(0.07, () => { leaf(t, m, [0, 23.24], [0, 22.94], 0.2, 0.15, 0.07, 0, true); t.dentils(m, 0.14, s - 0.14, 23.36, 23.46, 0, 0.12, 0.11); }); festoon(t, m, 0.12, s - 0.12, 23.24, 0.02, 0.17, 0.05);
  });
  line([[0, 23.5], [0.1, 23.54], [0.66, 23.62], [0.68, 23.8], [0.74, 23.86], [0.82, 24.0], [0.88, 24.06], [0.88, TOP], [0, TOP + 0.04]]);
};
/** long and short stones on an edge */
const edge = (q: Part, x: number, s: 1 | -1, y0: number, y1: number): void => { const n = Math.round((y1 - y0) / 0.4), h = (y1 - y0) / n; for (let i = 0; i < n; i++) { const w = i % 2 ? 0.78 : 0.56, [a, b] = s > 0 ? [x, x + w] : [x - w, x]; bevel(q, M.trim, [[a, y0 + i * h + 0.02], [b, y0 + i * h + 0.02], [b, y0 + (i + 1) * h - 0.02], [a, y0 + (i + 1) * h - 0.02]], 0.08, 0.04, 0.03); } };

/** woman in a long robe with a basket on her head, 2.9 m with it; s: the side of the arm that hangs down */
const basketWoman = (q: Part, x: number, y: number, z: number, s: 1 | -1): void => stamp(q, `lg18 woman ${s}`, x, y, z, (t) => {
  const m = M.stone; t.box(m, -0.36, 0.36, -0.04, 0.06, -0.3, 0.34);
  // body in rings: the folds run down the skirt, gather at the hip and cross the breast aslant
  const R: Array<[number, number, number, number, number]> = [[0.06, 0.3, 0.25, 0.03, 0], [0.3, 0.28, 0.23, 0.032, 0.1], [0.62, 0.275, 0.225, 0.028, 0.25], [0.9, 0.285, 0.23, 0.024, 0.5], [1.08, 0.315, 0.255, 0.03, 1.0], [1.24, 0.32, 0.262, 0.026, 1.7], [1.4, 0.295, 0.245, 0.02, 2.4], [1.55, 0.255, 0.215, 0.014, 3.0], [1.68, 0.255, 0.225, 0.014, 3.4], [1.8, 0.275, 0.25, 0.012, 3.8], [1.92, 0.285, 0.225, 0.01, 4.2], [2.02, 0.25, 0.17, 0.005, 4.4], [2.09, 0.14, 0.11, 0, 4.4], [2.16, 0.075, 0.075, 0, 4.4]];
  const N = 30, P = (k: number, i: number): V3 => { const [h, a, b, f, g] = R[k], u = (i * Math.PI * 2) / N, c = 1 + (f / a) * (Math.sin(u * 9 + g * s) + 0.5 * Math.sin(u * 15 - g * s)); return [Math.sin(u) * a * c, h, Math.cos(u) * b * c]; };
  t.curve(() => { for (let k = 0; k + 1 < R.length; k++) for (let i = 0; i < N; i++) t.quad(m, P(k, i), P(k, i + 1), P(k + 1, i + 1), P(k + 1, i)); });
  // mantle over the hips: it lies on the body, its folds fall aslant from the arm, its end hangs before the leg in a zigzag
  const body = (u: number, h: number, o: number): V3 => { let k = 0; while (k < R.length - 2 && h > R[k + 1][0]) k++; const f = (h - R[k][0]) / (R[k + 1][0] - R[k][0]), r = (i: 1 | 2): number => R[k][i] + (R[k + 1][i] - R[k][i]) * f + o; return [Math.sin(u) * r(1) * s, h, Math.cos(u) * r(2)]; };
  const cloth = (u0: number, u1: number, n: number, rows: number, top: (u: number) => number, low: (u: number) => number, off: (u: number, v: number) => number): void => { const g = (i: number, k: number): V3 => { const u = u0 + ((u1 - u0) * i) / n, v = k / rows; return body(u, low(u) + (top(u) - low(u)) * v, off(u, v)); }, face = (a: V3, b: V3, c: V3, d: V3): void => (s > 0 ? t.quad(m, a, b, c, d) : t.quad(m, b, a, d, c)); for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) face(g(i, k), g(i + 1, k), g(i + 1, k + 1), g(i, k + 1)); for (let i = 0; i < n; i++) { const e = (j: number): V3 => { const u = u0 + ((u1 - u0) * j) / n; return body(u, low(u) + 0.02, 0.005); }; face(e(i), e(i + 1), g(i + 1, 0), g(i, 0)); } };
  t.curve(() => cloth(-1.75, 1.75, 40, 7, (u) => 1.5 - 0.1 * u, (u) => 0.62 + 0.12 * Math.cos(u * 2.2) - 0.1 * u + 0.025 * Math.sin(u * 13), (u, v) => 0.026 + 0.02 * Math.sin(u * 12 + v * 4.2) * (1 - 0.4 * v) + 0.03 * v * v));
  t.curve(() => cloth(-0.42, 0.08, 12, 8, () => 1.62, (u) => 0.72 + 0.36 * Math.abs(((u + 0.42) / 0.5) * 3 % 1 - 0.5) + (u + 0.42) * 0.5, (u, v) => 0.07 + 0.026 * Math.sin((u + 0.42) * 38 + v * 1.5)));
  t.curve(() => {
    for (const u of [-1, 1]) t.ball(m, [u * 0.095, 1.83, 0.165], [0.115, 0.12, 0.085], 12);
    // hanging arm, bare from the shoulder; the other laid before the waist
    t.limb(m, [s * 0.24, 1.97, 0.0], [s * 0.35, 1.52, 0.02], 0.1, 0.075, 8); t.limb(m, [s * 0.35, 1.52, 0.02], [s * 0.31, 1.12, 0.12], 0.07, 0.045, 8); t.ball(m, [s * 0.3, 1.04, 0.14], [0.045, 0.08, 0.05], 7); t.limb(m, [-s * 0.24, 1.97, 0.0], [-s * 0.38, 1.56, 0.06], 0.105, 0.09, 8); t.limb(m, [-s * 0.38, 1.56, 0.06], [-s * 0.08, 1.62, 0.3], 0.085, 0.05, 8); t.ball(m, [-s * 0.03, 1.63, 0.31], [0.07, 0.04, 0.04], 7);
    t.limb(m, [0, 2.1, 0.01], [0, 2.26, 0.03], 0.07, 0.065, 8); t.ball(m, [0, 2.36, 0.045], [0.095, 0.135, 0.115], 12); t.ball(m, [0, 2.42, -0.01], [0.135, 0.12, 0.14], 10); t.ball(m, [0, 2.36, 0.16], [0.018, 0.035, 0.024], 5); for (let i = -4; i <= 4; i++) t.ball(m, [Math.sin(i * 0.37) * 0.122, 2.455 - Math.abs(i) * 0.014, 0.02 + Math.cos(i * 0.37) * 0.118], [0.034, 0.036, 0.03], 6); for (const u of [-1, 1]) t.limb(m, [u * 0.115, 2.38, -0.01], [u * 0.125, 2.1, 0.0], 0.045, 0.025, 6); for (const u of [-1, 1]) t.ball(m, [u * 0.13, 0.07, 0.27], [0.055, 0.035, 0.09], 6);
  });
  t.lathe(m, [[0.12, 2.5], [0.15, 2.56], [0.25, 2.66], [0.29, 2.72], [0.29, 2.76]], 0, 0.02, 14); t.detail(0.06, () => { for (let i = 0; i < 12; i++) { const u = (i * Math.PI) / 6; t.limb(m, [Math.sin(u) * 0.14, 2.54, 0.02 + Math.cos(u) * 0.14], [Math.sin(u) * 0.27, 2.7, 0.02 + Math.cos(u) * 0.27], 0.022, 0.026, 4); } }); t.box(m, -0.33, 0.33, 2.76, 2.86, -0.31, 0.35);
});
const gate = (q: Part): void => at(q, 0, (t) => {
  const m = M.trim, w = 1.17, hi = 4.74, X = 1.86;
  for (const s of [-1, 1]) {
    t.box(m, s * X - 0.42, s * X + 0.42, -0.4, 0.22, 0, 1.02); t.box(m, s * X - 0.37, s * X + 0.37, 0.22, 1.18, 0, 0.96); t.run([[s * X - 0.37, 0], [s * X - 0.37, 0.96], [s * X + 0.37, 0.96], [s * X + 0.37, 0]], [[0, 1.12], [0.05, 1.16], [0.07, 1.24], [-0.3, 1.27]], m);
    const d = M.stone; t.box(d, s * X - 0.34, s * X + 0.34, 1.24, 1.98, 0.2, 0.9); t.run([[s * X - 0.34, 0.2], [s * X - 0.34, 0.9], [s * X + 0.34, 0.9], [s * X + 0.34, 0.2]], [[0, 1.94], [0.06, 1.98], [0.08, 2.08], [0.02, 2.12], [-0.02, 2.2], [-0.3, 2.21]], d); festoon(t, d, s * X - 0.24, s * X + 0.24, 1.8, 0.9, 0.18, 0.06); rosette(t, d, s * X, 1.72, 0.9, 0.08);
    basketWoman(t, s * X, 2.22, 0.55, (s * -1) as 1 | -1); t.box(m, s * X - 0.3, s * X + 0.3, 1.2, 5.06, 0, 0.12); t.box(m, s * (w + 0.13) - 0.13, s * (w + 0.13) + 0.13, -0.4, hi + 0.2, 0, 0.07);
  }
  t.box(m, -w, w, hi, 5.1, -0.02, 0.07);
  // beam with three steps, cornice, floor of the balcony, its stone rail with balusters in the middle
  const e = 2.2, D = 1.0, ring: V2[] = [[-e, 0], [-e, D], [e, D], [e, 0]]; t.run(ring, [[-0.06, 5.08], [-0.06, 5.2], [-0.03, 5.21], [-0.03, 5.36], [0, 5.37], [0, 5.5], [0.07, 5.56], [0.07, 5.62], [-0.04, 5.64], [-0.04, 5.86], [0.05, 5.9], [0.16, 5.98], [0.18, 6.1], [-0.1, 6.14]], m); t.quad(m, [-e, 5.08, 0], [e, 5.08, 0], [e, 5.08, D], [-e, 5.08, D], 0.7); t.quad(m, [-e, 6.12, D], [e, 6.12, D], [e, 6.12, 0], [-e, 6.12, 0]);
  for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-e, -e + 0.92] : [e - 0.92, e]; t.box(m, a, b, 6.12, 6.92, D - 0.26, D); t.box(m, s > 0 ? e - 0.24 : -e, s > 0 ? e : -e + 0.24, 6.12, 6.92, 0, D); } parapet(t, m, -e + 0.92, e - 0.92, 6.12, 6.92, D - 0.02, 0.24); t.run(ring, [[-0.24, 6.9], [0.04, 6.9], [0.07, 6.96], [0.07, 7.02], [-0.28, 7.04]], m);
  // two leaves with small grated windows, dark grating over them
  const o = M.oak; t.quad(m, [-w, -0.4, 0], [-w, -0.4, -0.34], [-w, hi, -0.34], [-w, hi, 0]); t.quad(m, [w, -0.4, -0.34], [w, -0.4, 0], [w, hi, 0], [w, hi, -0.34]); t.quad(m, [-w, hi, -0.34], [w, hi, -0.34], [w, hi, 0], [-w, hi, 0], 0.7);
  t.quad('#24272a', [-w, 3.6, -0.3], [w, 3.6, -0.3], [w, hi, -0.3], [-w, hi, -0.3]); t.detail(0.05, () => { for (let i = 1; i < 8; i++) t.box('#3a2c26', -w + (i * w) / 4 - 0.012, -w + (i * w) / 4 + 0.012, 3.6, hi, -0.3, -0.28); for (let i = 1; i < 4; i++) t.box('#3a2c26', -w, w, 3.6 + i * 0.285 - 0.012, 3.6 + i * 0.285 + 0.012, -0.3, -0.28); }); t.box(o, -w, w, 3.42, 3.62, -0.34, -0.2); t.detail(0.06, () => t.dentils(o, -w, w, 3.34, 3.42, -0.3, -0.22, 0.09));
  t.box('#2e1d17', -0.04, 0.04, -0.4, 3.44, -0.36, -0.3);
  for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-w, 0] : [0, w], c = (a + b) / 2; t.box(o, a + 0.01, b - 0.01, -0.4, 3.42, -0.34, -0.27); t.box(o, c - 0.47, c + 0.47, 2.02, 3.2, -0.27, -0.23); t.box(o, c - 0.4, c + 0.4, 2.1, 3.1, -0.23, -0.21); t.box('#6d7370', c - 0.22, c + 0.22, 2.34, 2.86, -0.21, -0.2); t.detail(0.04, () => { for (const [u, v] of [[-1, 1], [1, -1]]) for (const k of [0, 1]) t.limb(o, [c + (k ? 0 : u * 0.22), 2.6 + (k ? 0 : v * 0.26), -0.19], [c + (k ? -u * 0.22 : 0), 2.6 + (k ? -v * 0.26 : 0), -0.19], 0.01, 0.01, 4); t.box(o, c - 0.012, c + 0.012, 2.34, 2.86, -0.2, -0.185); t.box(o, c - 0.22, c + 0.22, 2.588, 2.612, -0.2, -0.185); }); t.box(o, c - 0.47, c + 0.47, 0.36, 1.78, -0.27, -0.23); t.prism(o, [[c - 0.46, 1.78], [c + 0.46, 1.78], [c, 1.95]], -0.27, -0.2); t.ball(o, [c, 1.2, -0.23], [0.13, 0.17, 0.05], 9); t.box('metal#a18a50', a + 0.02, b - 0.02, -0.4, 0.16, -0.27, -0.25); t.box('metal#a18a50', s * 0.09 - 0.02, s * 0.09 + 0.02, 1.0, 1.3, -0.26, -0.18); }
  t.box('#23272b', -0.17, 0.17, 3.68, 3.98, -0.28, -0.25); letters(t, '#dedfdc', '18', 0, 3.86, 0.17, -0.248, 0.26, 0.005, true); letters(t, '#dedfdc', 'Landesgerichtsstr.', 0, 3.73, 0.045, -0.248, 0.3, 0.004, true);
}, GATE);

const holes = (xs: readonly number[]): Hole[] => [...xs.map((x): Hole => ({ x, w: 1.15, lo: 0.04, hi: 0.88, as: 'sash', m: M.sash, ring: 0, rows: 1 })), ...xs.map((x): Hole => ({ x, w: 1.15, lo: 2.31, hi: 4.68, as: 'sash', m: M.sash, ring: 0 }))];
const base = (L: number, xs: readonly number[], more: Hole[] = []): Side['base'] => [{ a: 0, b: L, top: 5.94, wall: M.low, trim: M.low, course: 0, split: 1.16, foot: [0.02, 0.05, M.foot], holes: [...holes(xs), ...more] }];
const west: Side = {
  edges: [0, 1, 2, 3, 4, 5], L: LW, xs: W, base: base(LW, W.filter((x) => x !== GATE), [{ x: GATE, w: 2.34, lo: -0.8, hi: 4.74, as: 'none', open: true }]),
  more: (q) => {
    walls(q, LW, W, GATE); gate(q); edge(q, 0, 1, 11.5, 19.6); edge(q, LW, -1, 11.5, 19.6);
    // board of the inn in the cellar, name of the street at the corner
    const x = W[9]; q.box(M.green, x - 1.45, x + 1.45, 1.42, 1.96, 0, 0.1); letters(q, '#d9c98c', 'Bogside Inn', x, 1.69, 0.3, 0.102, 2.5, 0.012, true); bluePlate(q, 0.72, 2.86, 0.07, 'Landesgerichtsstraße', '18', 0.4);
  },
};
const north: Side = { edges: [18], L: LG, xs: G, base: base(LG, G), more: (q) => { walls(q, LG, G); edge(q, LG, -1, 11.5, 19.6); edge(q, PAV, 1, 11.5, 19.6); bluePlate(q, 12.75, 3.0, 0.07, 'Liebiggasse', '9', 0.4); } };
const storeys: Storey[] = [{ y: [5.94, 9.8], w: 1.1, lo: 6.97, hi: 9.3, wall: M.low, dress: d2 }, { y: [9.8, 15.4], w: 1.12, lo: 11.48, hi: 13.85, dress: d3 }, { y: [15.4, 19.8], w: 1.1, lo: 16.36, hi: 18.42, dress: d4 }, { y: [19.8, TOP], w: 1.08, lo: 20.36, hi: 22.36, dress: d5 }];
export const l18 = scaled(house('landesgericht', 'L18', { id: 'context-1272', photos: ['commons:Landesgerichtsstraße 04.JPG', 'commons:Landesgerichtsstraße 05.JPG', 'commons:Landesgerichtsstraße 06.JPG'], top: TOP, wall: M.wall, trim: M.trim, rough: M.cut, sash: M.sash, foot: M.foot, up: 0.2, sides: [west, north], storeys, members: [] }), 1.04);

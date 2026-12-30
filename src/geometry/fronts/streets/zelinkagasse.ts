import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { frame as panel } from '../../heroes/palaceKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { base, carve, none, placed, share } from './ringKit';
import { deep, eaves, ionicCap, lift, parapet, pier, round, window, type Dress } from './textilKit';
import { smoothRing } from './werdertorgasseA';

/** Zelinkagasse 4 and 6: two houses under one cornice, cream above and yellower below, sixteen axes of gables, meander and running waves; photographs in zelinkagasse.photos.md */
const S = 'zelinka', flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2];
const M = { wall: '#b7b2a2', trim: '#bbb6a7', low: '#b4ab8f', shade: '#8d887a', sash: 'sash#57413b', dark: 'sash#33332f', door: 'sash#5a4230', foot: '#a89f86' };
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };

const D2: Dress = { h: 0.575, lo: 11.3, hi: 13.7, f: [0.2, 0.06], con: 0.7, fz: 0.4, top: 14.85, out: 0.42, rise: 0.72 };
const D3: Dress = { h: 0.575, lo: 16.3, hi: 18.7, f: [0.18, 0.06], con: 0.3, top: 19.5, out: 0.36 };
const D4: Dress = { h: 0.54, lo: 21.1, hi: 22.85, f: [0.15, 0.05] };
/** everything over the ground floor, in the heights of no. 4 */
const upper = (q: Part, L: number, X: readonly number[]): void => {
  const m = M.trim, along: Pt2[] = [[0, 0], [L, 0]], run = (y0: number, y1: number, d: number, teeth = false): void => round(q, m, along, y0, y1, d, teeth);
  for (const x of X) {
    stamp(q, 'zelinka first', x, 0, 0, (t) => { panel(t, m, -0.8, 0.8, 6.43, 9.14, 0, 0.2, 0.09); t.box(m, -0.92, 0.92, 9.14, 9.24, 0, 0.13); t.box(m, -0.96, 0.96, 9.24, 9.34, 0, 0.2); t.box(m, -0.8, 0.8, 5.9, 5.98, 0, 0.12); for (const s of [-1, 1]) t.box(m, s * 0.7 - 0.1, s * 0.7 + 0.1, 5.85, 6.36, 0, 0.12); parapet(t, m, -0.6, 0.6, 5.9, 6.36, 0.12, 0.2); t.box(m, -0.84, 0.84, 6.36, 6.45, 0, 0.18); });
    stamp(q, 'zelinka apron', x, 0, 0, (t) => { t.box(m, -0.86, 0.86, 10.42, 11.16, 0, 0.09); panel(t, m, -0.62, 0.62, 10.5, 11.06, 0.09, 0.05, 0.035); carve(t, m, 0, 10.78, 0.52, 0.42, 0.095, true); t.box(m, -0.92, 0.92, 11.16, 11.3, 0, 0.19); });
    window(q, m, x, D2); stamp(q, 'zelinka field', x, 0, 0, (t) => t.detail(0.08, () => { t.tri(M.shade, [-0.62, 14.97, 0.1], [0.62, 14.97, 0.1], [0, 15.42, 0.1], 0.85); }));
    window(q, m, x, D3); stamp(q, 'zelinka teeth', x, 0, 0, (t) => t.detail(0.05, () => t.dentils(m, -0.72, 0.72, 19.08, 19.22, 0.05, 0.15, 0.12)));
    window(q, m, x, D4); stamp(q, 'zelinka top', x, 0, 0, (t) => { t.box(m, -0.72, 0.72, 23.02, 23.1, 0, 0.1); carve(t, m, 0, 23.36, 0.66, 0.4, 0.02, false); });
  }
  q.box(m, 0, L, 9.62, 9.98, 0, 0.1); run(9.98, 10.4, 0.3); q.box(m, 0, L, 11.16, 11.28, 0, 0.07);
  // meander between two fillets
  run(15.72, 15.8, 0.06); q.detail(0.07, () => { const n = Math.round(L / 0.36), w = L / n; for (let k = 0; k < n; k++) { const x = k * w, b = (a: number, c: number, y0: number, y1: number): void => q.flat(M.shade, x + a * w, x + c * w, y0, y1, 0.012); b(0.05, 0.9, 16.05, 16.09); b(0.05, 0.16, 15.84, 16.09); b(0.05, 0.62, 15.82, 15.86); b(0.52, 0.62, 15.82, 15.98); b(0.3, 0.62, 15.94, 15.98); b(0.8, 0.9, 15.82, 16.05); b(0.8, 1.05, 15.82, 15.86); } }); run(16.12, 16.3, 0.2);
  // running waves
  q.box(m, 0, L, 20.0, 20.07, 0, 0.06); q.detail(0.07, () => { const n = Math.round(L / 0.42), w = L / n; for (let k = 0; k < n; k++) { const x = (k + 0.5) * w; q.arc(m, x, 20.3, 0.1, 0.155, 0, 0.045, -0.4, Math.PI * 1.25, 6); leaf(q, m, [x + 0.08, 20.16], [x + 0.26, 20.44], 0.12, 0, 0.05, 0.03, true); } }); run(20.55, 21.0, 0.34);
  // flat piers with leaves under the eaves
  [0.4, ...X.slice(0, -1).map((x, i) => (x + X[i + 1]) / 2), L - 0.4].forEach((x, i) => { const end = i === 0 || i === X.length, w = end ? 0.5 : 0.62; pier(q, m, x, w, 21.0, 23.62, 0.1, 'leaves', { flutes: 3, dark: M.shade, foot: 0.2 }); if (!end) for (const s of [-1, 1]) q.box(m, x + s * 0.44 - 0.07, x + s * 0.44 + 0.07, 21.0, 23.5, 0, 0.05); });
  eaves(q, m, [[0, 0], [L, 0]], { teeth: [23.9, 24.1], con: [24.22, 24.86], top: 25.35 }, 1.05, 0.66);
};
const rows: FrontPlan['rows'] = [{ ...flat, y: [5.85, 10.4], lo: 6.43, hi: 8.94, w: 1.2, sash: two, face: 'rough', course: 0.36, len: 1.05, deep: 0.07 }, { ...flat, y: [10.4, 15.72], lo: 11.3, hi: 13.7, w: 1.15, sash: two, face: 'joints', course: 0.35 }, { ...flat, y: [15.72, 20.0], lo: 16.3, hi: 18.7, w: 1.15, sash: two, face: 'joints', course: 0.35 }, { ...flat, y: [20.0, 25.35], lo: 21.1, hi: 22.85, w: 1.08, sash: two }];

/** passage behind a round opening, from the wall back to `z` */
const vault = (q: Part, m: string, x: number, w: number, lo: number, hi: number, z: number): void => { const r = w / 2, y = hi - r, a = -0.3, p: Pt2[] = [[x + r, lo], ...Array.from({ length: 11 }, (_, i): Pt2 => [x + Math.cos((i * Math.PI) / 10) * r, y + Math.sin((i * Math.PI) / 10) * r]), [x - r, lo]]; for (let i = 0; i + 1 < p.length; i++) { const [u, v] = [p[i], p[i + 1]]; q.quad(m, [v[0], v[1], a], [v[0], v[1], z], [u[0], u[1], z], [u[0], u[1], a], 0.72); } q.quad(M.foot, [x - r, lo, a], [x + r, lo, a], [x + r, lo, z], [x - r, lo, z], 0.7); };

// ---------------------------------------------------------------- Zelinkagasse 4
const L4 = 22.61, X4 = [1.86, 4.91, 7.53, 10.17, 12.8, 15.46, 18.09, 20.88], G4 = 20.88, A4 = X4.slice(0, 7);
const gate4 = (q: Part): void => at(q, G4, 0, (t) => {
  const z = -0.8, r = 0.75, m = M.low, d = M.door; vault(t, m, 0, 1.5, -0.6, 4.35, z); smoothRing(t, m, 0, 3.6, r, 0.16, 0, 0.05);
  t.pane({ x: 0, w: 1.5, lo: 3.28, hi: 4.35, arch: true }, z, d, 1, 0, 0.09, '#33393a'); t.box(d, -r, r, -0.8, 3.3, z - 0.08, z - 0.01); t.box(d, -r, r, 2.78, 2.86, z, z + 0.1); t.box(d, -r, r, 3.16, 3.3, z, z + 0.17); t.box(d, -0.05, 0.05, 0, 2.78, z, z + 0.08);
  for (const s of [-1, 1]) { const c = s * 0.38; for (const [a, b] of [[0.12, 0.62], [0.74, 1.92]]) panel(t, d, c - 0.24, c + 0.24, a, b, z, 0.06, 0.05); t.box(d, c - 0.2, c + 0.2, 2.02, 2.28, z, z + 0.04); t.box(d, c - 0.31, c + 0.31, 2.3, 2.37, z, z + 0.12); t.prism(d, [[c - 0.31, 2.37], [c + 0.31, 2.37], [c, 2.6]], z, z + 0.11); }
  t.box('metal#a18d58', 0.06, 0.09, 1.0, 1.24, z + 0.09, z + 0.14); t.box('#26386f', -0.17, 0.17, 3.42, 3.78, z + 0.12, z + 0.15); t.text('#dedcd4', '4', 0, 3.52, 0.17, z + 0.152, 0.003); t.box(M.dark, -0.05, 0.05, 3.84, 4.0, z + 0.04, z + 0.2);
  // plates of the tenants beside the door
  t.box('metal#8e8f8d', 1.02, 1.3, 1.66, 1.86, 0.1, 0.12); t.box('#d5d4ce', 1.05, 1.38, 0.62, 1.5, 0.1, 0.125);
});
const no4 = base([{ a: 0, b: L4, top: 5.86, wall: M.low, trim: M.low, course: 0, holes: [...A4.map((x): Hole => ({ x, w: 1.6, lo: -0.6, hi: 4.15, arch: true, as: 'none', open: true, ring: 0 })), { x: G4, w: 1.5, lo: -0.6, hi: 4.35, arch: true, as: 'none', open: true, ring: 0 }] }], (q) => {
  const m = M.low; deep(q, M.foot, 0, 1.06, 0.03); A4.forEach((x, k) => {
    vault(q, m, x, 1.6, -0.6, 4.15, -1.0); at(q, x, -1.0, (t) => { t.pane({ x: 0, w: 1.6, lo: 2.9, hi: 4.15, arch: true }, 0, M.dark, 2, 0, 0.09, '#2b3131'); if (k === 6) { t.box(M.dark, -0.8, 0.8, -0.8, 2.92, -0.08, -0.01); t.box(M.dark, -0.8, 0.8, 2.74, 2.92, 0, 0.1); for (const s of [-1, 1]) for (const [a, b] of [[0.1, 0.8], [0.92, 1.3], [1.42, 1.98], [2.1, 2.62]]) panel(t, M.dark, s * 0.38 - 0.32, s * 0.38 + 0.32, a, b, 0, 0.06, 0.05); } else { t.shop('restaurant', -0.8, 0.8, 0.0, 2.9, -0.02, { frame: M.dark, door: k === 3, seed: 44, unit: [-0.8 - (x - X4[0]), 0.8 + X4[5] - x] }); } });
  });
  // piers of blocks between the arches
  const P = [0.42, ...A4.slice(0, 6).map((x, i) => (x + A4[i + 1]) / 2)]; P.forEach((x, i) => { const w = i ? 0.98 : 0.8; for (let k = 0; k < 13; k++) { const y = 0.12 + k * 0.42; q.box(m, x - w / 2, x + w / 2, y, y + 0.29, 0, 0.12); } q.box(M.foot, x - w / 2 - 0.02, x + w / 2 + 0.02, -1.4, 0.08, 0, 0.1); if (i > 1) { q.box(M.dark, x - 0.06, x + 0.06, 0.86, 1.02, 0.08, 0.2); } });
  // flat pilasters beside the gate
  for (const [a, b] of [[19.0, 19.66], [21.9, L4]] as const) { q.box(m, a, b, -1.4, 4.72, 0, 0.1); q.box(m, a - 0.04, b === L4 ? b : b + 0.04, 4.72, 5.3, 0, 0.17); q.box(m, a - 0.06, b === L4 ? b : b + 0.06, 4.72, 4.8, 0, 0.2); }
  gate4(q); q.run([[0, 0], [18.96, 0], [18.96, 0.1], [L4, 0.1]], [[0, 5.28], [0.06, 5.32], [0.1, 5.46], [0.3, 5.58], [0.36, 5.72], [0.42, 5.84], [-0.3, 5.92]], m);
});
const N4: FrontPlan = {
  house: 'context-1932', photos: ['commons:Haus-Zelinkagasse 4-01.jpg', 'commons:Wien 01 Zelinkagasse a.jpg', 'commons:Wien 01 Zelinkagasse b.jpg'], shop: -1, open: true, top: 25.35, wall: M.wall, trim: M.trim, sashes: M.sash,
  lines: [{ edges: [0], at: share(X4, L4) }], rows: [none, ...rows], members: [...placed(S, [['No4', 0], ['Up4', 0]])],
};

// ---------------------------------------------------------------- Zelinkagasse 6, its zero lies half a metre lower
const L6 = 22.72, X6 = [1.92, 4.92, 7.47, 10.07, 12.67, 15.27, 17.82, 20.82], D6 = 0.49, { up, raise } = lift(D6);
const A6 = X6.map((x, i) => (i === 0 || i === 7 ? { x, w: 1.4, big: true } : { x, w: 1.16, big: false })), C6 = [0.5, 3.36, 19.36, 22.22];
const grille = (t: Part, r: number, y: number): void => t.detail(0.03, () => { const i = 'iron#24272a'; t.arc(i, 0, y + r * 0.42, r * 0.2, r * 0.2 + 0.025, 0, 0.03, 0, Math.PI * 2, 10); for (const s of [-1, 1]) t.arc(i, s * r * 0.48, y + r * 0.26, r * 0.16, r * 0.16 + 0.022, 0, 0.03, 0, Math.PI * 2, 8); for (let k = 1; k < 6; k++) { const a = (k * Math.PI) / 6; t.limb(i, [Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, 0.015], [Math.cos(a) * r, y + Math.sin(a) * r, 0.015], 0.011, 0.011, 4); } });
const no6 = base([{ a: 0, b: L6, top: 5.86, wall: M.low, trim: M.low, course: 0, holes: A6.map((c): Hole => ({ x: c.x, w: c.w, lo: 0.62, hi: 4.2, arch: true, as: 'none', open: true, ring: 0 })) }], (q) => {
  const m = M.low; for (const c of A6) {
    const r = c.w / 2, y = 4.2 - r; smoothRing(q, m, c.x, y, r, c.big ? 0.3 : 0.32, 3.24, 0.1);
    at(q, c.x, -0.32, (t) => { t.pane({ x: 0, w: c.w, lo: 3.3, hi: 4.2, arch: true }, 0, M.dark, 1, 0, 0.06, '#2c3231'); grille(t, r, y); t.box(M.dark, -r, r, 2.86, 3.34, -0.02, 0.05); t.box(M.dark, -r, r, 3.24, 3.34, 0.05, 0.12); t.shop('generic', -r, r, 0.62, 2.86, -0.02, { frame: M.dark, seed: 60 }); t.box(M.dark, -r, r, 1.72, 1.79, -0.02, 0.05); });
    // cellar window
    q.box('#2a2b29', c.x - r * 0.75, c.x + r * 0.75, -0.42, 0.2, -0.05, 0.03); q.detail(0.03, () => { for (let k = -2; k <= 2; k++) q.box('iron#3a3b3a', c.x + k * r * 0.3 - 0.012, c.x + k * r * 0.3 + 0.012, -0.42, 0.2, 0.03, 0.06); });
  }
  // jambs, blocks and imposts between the narrow arches, carving over them
  for (let i = 1; i < 6; i++) { const x = (X6[i] + X6[i + 1]) / 2, f = (X6[i + 1] - X6[i]) / 2 - 0.58; q.box(m, x - f, x + f, 3.1, 3.24, 0, 0.18); q.box(m, x - f, x + f, 2.82, 2.9, 0, 0.1); q.detail(0.06, () => { for (let k = 0; k < 6; k++) q.box(m, x - f * 0.8 + k * f * 0.32 - 0.03, x - f * 0.8 + k * f * 0.32 + 0.03, 2.92, 3.08, 0, 0.06); }); for (let k = 0; k < 5; k++) q.box(m, x - 0.4, x + 0.4, 0.74 + k * 0.42, 1.02 + k * 0.42, 0, 0.15); for (const s of [-1, 1]) q.box(m, x + s * (f - 0.13) - 0.12, x + s * (f - 0.13) + 0.12, 0.62, 2.82, 0, 0.05);
    stamp(q, 'zelinka spandrel', x, 0, 0, (t) => t.detail(0.08, () => { rosette(t, m, 0, 4.26, 0.02, 0.17); leaf(t, m, [0, 4.1], [0, 3.42], 0.24, 0.02, 0.08, 0, true); for (const s of [-1, 1]) { leaf(t, m, [s * 0.12, 4.3], [s * 0.34, 4.52], 0.2, 0.02, 0.08, s * 0.08, true); leaf(t, m, [s * 0.36, 4.42], [s * 0.66, 4.53], 0.13, 0.02, 0.06, -s * 0.05, true); leaf(t, m, [s * 0.06, 4.08], [s * 0.2, 3.78], 0.13, 0.02, 0.06, s * 0.04, true); } })); }
  for (const x of [3.98, 18.74]) { q.box(m, x - 0.16, x + 0.2, 3.1, 3.24, 0, 0.16); for (let k = 0; k < 5; k++) q.box(m, x - 0.14, x + 0.14, 0.74 + k * 0.42, 1.02 + k * 0.42, 0, 0.15); }
  for (const c of A6) if (c.big) for (const s of [-1, 1]) { q.box(m, c.x + s * 0.86 - 0.16, c.x + s * 0.86 + 0.16, 3.08, 3.24, 0, 0.16); q.box(m, c.x + s * 0.86 - 0.14, c.x + s * 0.86 + 0.14, 2.7, 3.08, 0, 0.09); q.detail(0.08, () => leaf(q, m, [c.x + s * 0.5, 4.3], [c.x + s * 0.86, 4.0], 0.22, 0.02, 0.08, s * 0.05, true)); }
  // half columns of the end bays
  for (const x of C6) stamp(q, 'zelinka column', x, 0, 0, (t) => { t.box(m, -0.42, 0.42, -1.6, 0.5, 0, 0.4); t.box(m, -0.38, 0.38, 0.62, 0.74, 0, 0.42); t.curve(() => t.lathe(m, [[0.37, 0.74], [0.38, 0.82], [0.31, 0.88], [0.33, 0.95], [0.28, 1.0], [0.245, 4.12]], 0, 0.08, 12, -Math.PI * 0.6, Math.PI * 0.6)); t.box(m, -0.25, 0.25, 4.1, 4.5, 0, 0.3); t.box(m, -0.35, 0.35, 4.5, 4.6, 0, 0.42); at(t, 0, 0.06, (u) => { ionicCap(u, m, 0, 4.52, 0.5, 0.3); u.detail(0.08, () => { for (const v of [-0.16, 0, 0.16]) leaf(u, m, [v, 4.08], [v * 1.3, 4.36], 0.18, 0.28, 0.07, 0, true); }); }); });
  // plinth, sill, entablature stepping out over the columns
  q.box(M.foot, 0, L6, -1.6, 0.5, -0.3, 0.02); for (const x of X6.slice(1, 6).map((v, i) => (v + X6[i + 2]) / 2)) for (const y of [-0.45, -0.02]) q.box(m, x - 0.46, x + 0.46, y, y + 0.32, 0, 0.12);
  const e: Pt2[] = [[0, 0]]; for (const x of C6) { const a = Math.max(0, x - 0.42), b = Math.min(L6, x + 0.42); e.push([a, 0], [a, 0.28], [b, 0.28], [b, 0]); } e.push([L6, 0]); const line = e.filter((p, i) => i === 0 || p[0] !== e[i - 1][0] || p[1] !== e[i - 1][1]);
  q.run(line.map(([x, z]): Pt2 => [x, z ? z + 0.1 : 0.04]), [[0, 0.44], [0.08, 0.46], [0.1, 0.56], [0.02, 0.62], [-0.3, 0.64]], m);
  q.run(line.map(([x, z]): Pt2 => [x, z ? z : 0.06]), [[0, 4.6], [0.02, 4.62], [0.02, 4.76], [0.05, 4.78], [0.05, 4.92], [0.1, 4.98], [0, 5.02], [0, 5.36], [0.06, 5.4], [0.12, 5.52], [0.3, 5.6], [0.34, 5.74], [0.42, 5.84], [-0.4, 5.92]], m);
});
const N6: FrontPlan = {
  house: 'context-1936', photos: ['commons:Haus-Zelinkagasse 4-01.jpg', 'commons:Wien 01 Zelinkagasse a.jpg'], shop: -1, open: true, top: 25.35 + D6, wall: M.wall, trim: M.trim, sashes: M.sash,
  lines: [{ edges: [0, 1, 2, 3, 4, 5, 6], at: share(X6, L6) }], rows: [none, ...up(rows)], members: [...placed(S, [['No6', 0], ['Up6', 0]])],
};

export const fronts: FrontPlan[] = [N4, N6];
export const pieces: Pieces = { [`${S}No4`]: no4, [`${S}Up4`]: (p) => { const t = new Part(); upper(t, L4, X4); p.add(t, 0, 0, 0); }, [`${S}No6`]: raise(no6), [`${S}Up6`]: raise((p) => { const t = new Part(); upper(t, L6, X6); p.add(t, 0, 0, 0); }) };

import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll, shell } from '../../heroes/palaceKit';
import { festoon } from '../../heroes/ringOrnament';
import type { Pieces } from '../plan';
import { crownedShield } from '../../heroes/edgeKit';
import { each, from, ground, type Hole } from './herrengassePieces';
import { both, gabled, ledge, number, pipe, shelf } from './suedwestKit';

/** What the houses of the Löwelstraße have. Each piece stands on the plane z = 0 of its front, metres from its left end. */

/** closes the upper corners of a square opening so that its head is a flat arch */
export const flatArch = (q: Part, m: Mat, x: number, half: number, hi: number, rise: number, z0 = -0.2, z1 = 0.004): void => { for (const s of both) { const o: Pt2[] = [[s * half, hi - rise], ...Array.from({ length: 6 }, (_, i): Pt2 => { const u = 1 - i / 5; return [s * half * u, hi - rise * u * u]; }), [s * half, hi]]; q.prism(m, (s > 0 ? o : o.reverse()).map(([a, b]): Pt2 => [x + a, b]), z0, z1); } };
/** balustrade of stone along a path that runs from the wall round to the wall again; thick posts at its bends */
export const stoneRail = (q: Part, m: Mat, path: readonly Pt2[], y: number, h: number, step = 0.3): void => {
  q.run([...path], [[-0.08, y], [0.05, y], [0.05, y + 0.12], [-0.08, y + 0.12]], m); q.run([...path], [[-0.1, y + h - 0.16], [0.07, y + h - 0.14], [0.07, y + h - 0.02], [-0.02, y + h], [-0.12, y + h]], m);
  for (let i = 1; i < path.length - 1; i++) { const [x, z] = path[i]; q.box(m, x - 0.17, x + 0.17, y, y + h + 0.02, z - 0.17, z + 0.1); }
  for (let i = 0; i + 1 < path.length; i++) { const [a, b] = [path[i], path[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round((l - 0.36) / step)); q.detail(0.08, () => { for (let k = 0; k < n; k++) { const t = (0.18 + ((k + 0.5) * (l - 0.36)) / n) / l; q.lathe(m, [[0.05, y + 0.1], [0.095, y + 0.24], [0.085, y + 0.36], [0.045, y + h * 0.62], [0.06, y + h - 0.2], [0.07, y + h - 0.14]], a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 6); } }); }
};

// ---------------------------------------------------------------- no. 12, corner of Bankgasse and Schenkenstraße: rusticated ground floor, gables, balconies of stone

export const L12 = { wall: '#cfc6b4', trim: '#d3cabb', foot: '#c2b9a9', sash: 'sash#4a302a', wide: 3.35, main: Array.from({ length: 9 }, (_, i) => 15.42 + (i - 4) * 3.35), bank: Array.from({ length: 7 }, (_, i) => 12.12 + (i - 3) * 3.35), schenken: [2.15, 5.5, 10.5], corner: [2.685, 4.985, 7.285] } as const;
const gable12 = (t: Part): void => { const m = L12.trim, h = 0.65; t.box(m, -h - 0.14, h + 0.14, 14.18, 14.62, 0, 0.05); t.prism(m, [[-0.11, 14.0], [0.11, 14.0], [0.17, 14.6], [-0.17, 14.6]], 0, 0.12); for (const s of both) { scroll(t, m, s * (h + 0.34), 13.85, 14.6, 0, 0.26, 0.17); t.box(m, s * (h + 0.34) - 0.09, s * (h + 0.34) + 0.09, 11.55, 13.9, 0, 0.045); } gabled(t, m, h + 0.56, 14.84, 0.55, 0.4); };
const hood12 = (t: Part): void => { const m = L12.trim, h = 0.6; t.box(m, -h - 0.12, h + 0.12, 18.6, 18.88, 0, 0.05); shelf(t, m, h + 0.42, 19.12, 0.34, 0.25); for (const s of both) { t.box(m, s * (h + 0.02) - 0.13, s * (h + 0.02) + 0.13, 15.78, 16.06, 0, 0.14); t.box(m, s * (h + 0.02) - 0.09, s * (h + 0.02) + 0.09, 15.68, 15.78, 0, 0.09); } };
const top12 = (t: Part): void => { const m = L12.trim, h = 0.58; flatArch(t, m, 0, h, 22.15, 0.16); panel(t, m, -h - 0.17, h + 0.17, 20.02, 22.34, 0, 0.17, 0.06); for (const s of both) { t.box(m, s * (h + 0.24) - 0.07, s * (h + 0.24) + 0.07, 21.7, 22.05, 0, 0.055); t.box(m, s * (h + 0.24) - 0.07, s * (h + 0.24) + 0.07, 20.02, 20.35, 0, 0.055); } t.prism(m, [[-0.11, 22.1], [0.11, 22.1], [0.16, 22.52], [-0.16, 22.52]], 0, 0.12); };
const mezz12 = (t: Part): void => { const m = L12.trim, h = 0.6; panel(t, m, -h - 0.17, h + 0.17, 7.36, 9.45, 0, 0.17, 0.06); t.prism(m, [[-0.14, 9.42], [0.14, 9.42], [0.22, 9.98], [-0.22, 9.98]], 0, 0.11); for (const s of both) t.prism(m, ([[s * 0.42 - 0.12, 9.46], [s * 0.42 + 0.12, 9.46], [s * 0.52 + 0.14, 9.84], [s * 0.52 - 0.14, 9.84]] as Pt2[]), 0, 0.08); };
/** balcony of one window on two brackets with leaves */
const balcony12 = (t: Part): void => { const m = L12.trim, w = 1.42, d = 1.0; for (const s of both) { scroll(t, m, s * 0.98, 9.35, 10.42, 0, 0.8, 0.3); } const P: Pt2[] = [[-w, 0], [-w, d], [w, d], [w, 0]]; t.volume(P, 10.36, 10.62, m, m); t.run(P, [[0, 10.36], [0.06, 10.38], [0.12, 10.52], [0.12, 10.6], [0, 10.64]], m); stoneRail(t, m, [[-w + 0.1, 0], [-w + 0.1, d - 0.12], [w - 0.1, d - 0.12], [w - 0.1, 0]], 10.62, 0.92); };
interface Wing { length: number; axes: readonly number[]; upper?: readonly number[]; gate?: number; balconies?: readonly number[]; festoons?: boolean; ovals?: readonly number[] }
const wing12 = (o: Wing) => from((q) => {
  const { wall, trim: m, foot, sash } = L12, { length: L, axes: X, gate } = o, up = o.upper ?? X, holes: Hole[] = [];
  for (const [i, x] of X.entries()) if (i === gate) holes.push({ x, w: 2.1, lo: -1, hi: 5.35, arch: true, as: 'door', m: 'sash#5b3a2b', light: 'glass', ring: 0.34, out: 0.16 }); else { const beside = gate !== undefined && Math.abs(i - gate) === 1; holes.push({ x, w: 1.35, lo: 2.62, hi: 5.2, arch: true, as: 'sash', m: sash, cols: 2, rows: 2, ring: beside ? 0.24 : 0.14, out: 0.07, wedge: beside ? 0 : 0.5, half: 1.5, sill: true }); holes.push({ x, w: 1.05, lo: 0.45, hi: 1.3, as: 'slot' }); }
  ground(q, { length: L, top: 6.25, wall, trim: m, foot: [1.88, 0.1, foot], course: 0.44, len: 1.15, deep: 0.06, holes });
  if (!X.length) return;
  each(q, 'loewel12 plinth', X.filter((_, i) => i !== gate), (t) => { t.prism(foot, [[-0.13, 1.3], [0.13, 1.3], [0.2, 1.82], [-0.2, 1.82]], 0, 0.17); });
  each(q, 'loewel12 transom', X.filter((_, i) => i !== gate), (t) => t.box(sash, -0.66, 0.66, 4.44, 4.6, -0.24, -0.13)); each(q, 'loewel12 mezzanine', [...X], mezz12); if (!o.festoons) each(q, 'loewel12 gable', [...X], gable12); each(q, 'loewel12 hood', [...up], hood12); each(q, 'loewel12 top', [...up], top12);
  each(q, 'loewel12 balcony', (o.balconies ?? []).map((i) => X[i]), balcony12);
  // eyes of the attic between the windows
  each(q, 'loewel12 eye', [...(o.ovals ?? X.slice(0, -1).map((x, i) => (x + X[i + 1]) / 2))], (t) => { t.box('#2b2927', -0.33, 0.33, 22.84, 23.06, 0, 0.012); panel(t, m, -0.46, 0.46, 22.72, 23.18, 0, 0.12, 0.05); });
  if (X.length === 1 || o.festoons) q.detail(0.1, () => { const n = Math.round(L / 1.25); for (let i = 0; i < n; i++) festoon(q, m, 0.35 + (i * (L - 0.7)) / n, 0.35 + ((i + 1) * (L - 0.7)) / n, 23.12, 0.03, 0.26, 0.09); });
  if (gate !== undefined) { const t = new Part(); portal12(t); q.add(t, X[gate], 0, 0); }
  if (o.festoons) { const t = new Part(); terrace12(t); q.add(t, L / 2, 0, 0); }
});
/** porch: four Tuscan columns on high blocks, on them a long balcony that comes forward over the door */
const portal12 = (q: Part): void => {
  const m = L12.trim, foot = L12.foot, z = 0.62, W = 5.5;
  for (const x of [-4.98, -1.98, 1.98, 4.98]) { q.box(foot, x - 0.52, x + 0.52, -1, 1.7, 0, 1.12); q.run([[x - 0.52, 0], [x - 0.52, 1.12], [x + 0.52, 1.12], [x + 0.52, 0]], [[0, 1.66], [0.07, 1.7], [0.07, 1.84], [-0.06, 1.92]], foot); q.box(foot, x - 0.42, x + 0.42, 1.9, 2.06, z - 0.42, z + 0.42); q.lathe(m, [[0.4, 2.06], [0.42, 2.14], [0.36, 2.24], [0.34, 2.3], [0.34, 3.2], [0.285, 5.42], [0.34, 5.46], [0.34, 5.52], [0.29, 5.55], [0.29, 5.68], [0.4, 5.8]], x, z, 16); q.box(m, x - 0.42, x + 0.42, 5.8, 5.94, z - 0.42, z + 0.42); q.box(m, x - 0.32, x + 0.32, 1.9, 5.94, 0, 0.12); }
  // steps between the blocks
  for (let k = 0; k < 2; k++) q.box('#a9a49a', -1.4, 1.4, -1, 0.14 + k * 0.14, 0, 0.7 - k * 0.32);
  const P: Pt2[] = [[-W, 0], [-W, 1.02], [-1.75, 1.02], [-1.35, 1.32], [1.35, 1.32], [1.75, 1.02], [W, 1.02], [W, 0]]; q.volume(P, 5.92, 6.5, m, m); q.run(P, [[0, 6.16], [0.04, 6.18], [0.06, 6.26], [0.16, 6.34], [0.18, 6.46], [0, 6.52]], m); q.detail(0.08, () => { for (let k = 0; k < 40; k++) q.box(m, -W + 0.15 + k * 0.275, -W + 0.28 + k * 0.275, 6.16, 6.26, 1.0, Math.abs(-W + 0.2 + k * 0.275) < 1.5 ? 1.4 : 1.1); });
  stoneRail(q, m, P.map(([x, v], i): Pt2 => [x + (i < 2 ? 0.12 : i > 5 ? -0.12 : 0), v ? v - 0.12 : 0]), 6.5, 0.88);
  q.box('#3c2720', -0.06, 0.06, 0.28, 4.2, -0.2, -0.1); for (const s of both) for (const [a, b] of [[0.6, 1.5], [1.7, 3.95]]) panel(q, 'sash#6d4a38', s * 0.52 - 0.38, s * 0.52 + 0.38, a, b, -0.2, 0.07, 0.04); number(q, -1.5, 3.4, '12', '#26345c', 0.02);
};
/** corner towards the Burgtheater: three windows under one entablature with pilasters, long balcony below, terrace with a balustrade above */
const terrace12 = (q: Part): void => {
  const m = L12.trim, W = 4.1; for (const x of [-3.55, -1.15, 1.15, 3.55]) { q.box(m, x - 0.24, x + 0.24, 11.5, 14.5, 0, 0.16); q.box(m, x - 0.31, x + 0.31, 11.5, 11.7, 0, 0.22); q.box(m, x - 0.31, x + 0.31, 14.35, 14.5, 0, 0.24); } for (const x of [-2.3, 0, 2.3]) panel(q, m, x - 0.8, x + 0.8, 11.55, 14.15, 0, 0.15, 0.06);
  q.box(m, -4.55, 4.55, 14.5, 15.3, 0, 0.2); q.run([[-4.55, 0], [-4.55, 0.2], [4.55, 0.2], [4.55, 0]], [[0, 15.2], [0.06, 15.24], [0.1, 15.4], [0.42, 15.5], [0.46, 15.68], [0, 15.74]], m); const T: Pt2[] = [[-4.7, 0], [-4.7, 0.62], [-1.5, 0.62], [1.5, 0.62], [4.7, 0.62], [4.7, 0]]; q.volume(T, 15.6, 15.76, m, m); stoneRail(q, m, T.map(([x, z]): Pt2 => [x, z ? 0.5 : 0]), 15.76, 0.86);
  const P: Pt2[] = [[-W, 0], [-W, 0.95], [-1.25, 0.95], [1.25, 0.95], [W, 0.95], [W, 0]]; for (const x of [-3.6, -1.25, 1.25, 3.6]) scroll(q, m, x, 9.7, 10.42, 0, 0.75, 0.3); q.volume(P, 10.36, 10.62, m, m); q.run(P, [[0, 10.36], [0.06, 10.38], [0.12, 10.52], [0.12, 10.6], [0, 10.64]], m); stoneRail(q, m, P.map(([x, z]): Pt2 => [x + (x < -2 ? 0.1 : x > 2 ? -0.1 : 0), z ? 0.83 : 0]), 10.62, 0.92);
};

const W12: Record<string, Wing> = {
  Schenken: { length: 13.66, axes: L12.schenken }, PavilionA: { length: 6.3, axes: [3.15], balconies: [0], ovals: [] }, StepA: { length: 0.46, axes: [] }, Main: { length: 30.84, axes: L12.main, gate: 4, balconies: [3, 5] }, StepB: { length: 0.45, axes: [] }, PavilionB: { length: 6.29, axes: [3.14], balconies: [0], ovals: [] },
  StripA: { length: 1.1, axes: [] }, CheekA: { length: 1.75, axes: [] }, Corner: { length: 9.97, axes: L12.corner, upper: [L12.corner[0], L12.corner[2]], festoons: true, ovals: [3.3, 6.67] }, CheekB: { length: 1.71, axes: [] }, StripB: { length: 1.09, axes: [] },
  PavilionC: { length: 6.31, axes: [3.15], ovals: [] }, StepC: { length: 0.32, axes: [] }, Bank: { length: 24.42, axes: L12.bank }, StepD: { length: 0.33, axes: [] }, PavilionD: { length: 6.41, axes: [3.2], ovals: [] },
};
/** its parts from left to right, with the edges of the outline they stand on */
export const PARTS12: Array<{ name: string; edges: number[]; wing: Wing }> = [['Schenken', [0]], ['PavilionA', [1]], ['StepA', [2]], ['Main', [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]], ['StepB', [20]], ['PavilionB', [21]], ['StripA', [22]], ['CheekA', [23]], ['Corner', [24]], ['CheekB', [25]], ['StripB', [26]], ['PavilionC', [27]], ['StepC', [28]], ['Bank', [29, 30]], ['StepD', [31]], ['PavilionD', [32]]].map(([n, e]) => ({ name: n as string, edges: e as number[], wing: W12[n as string] }));

// ---------------------------------------------------------------- no. 6, Palais Montenuovo, corner of Metastasiogasse: pink over grey blocks

export const L6 = { wall: '#cdb6ab', low: '#b9b5ae', trim: '#c6c3bd', foot: '#aeaaa3', sash: 'sash#d9d8d4', long: 19.33, side: 22.75, axes: [2.61, 6.16, 9.71, 13.26, 16.81], sides: [3.07, 6.76, 10.45, 14.14, 17.83, 21.35] } as const;
const slab6 = (t: Part, y: number, h: number): void => { const m = L6.trim; t.box(m, -h, h, y - 0.62, y - 0.2, 0, 0.05); shelf(t, m, h + 0.24, y, 0.3, 0.22); };
const first6 = (t: Part): void => { const m = L6.trim, h = 0.58; panel(t, m, -h - 0.18, h + 0.18, 5.72, 8.4, 0, 0.18, 0.05); slab6(t, 9.0, h + 0.14); t.box(m, -h - 0.2, h + 0.2, 4.98, 5.5, 0, 0.04); t.box(L6.wall, -h - 0.04, h + 0.04, 5.08, 5.42, 0.04, 0.05); };
const second6 = (rail: boolean, balcony = false) => (t: Part): void => { const m = L6.trim, h = 0.58; panel(t, m, -h - 0.18, h + 0.18, 9.9, 12.58, 0, 0.18, 0.05); slab6(t, 13.18, h + 0.14); if (balcony) return; ledge(t, m, h + 0.34, 9.88, 0.24, rail ? 0 : 0.14); if (rail) { t.railing('iron#26282a', -h - 0.12, h + 0.12, 9.92, 0.62, 0.16, 0.1, 0.012); for (const s of both) t.box('iron#26282a', s * (h + 0.12) - 0.01, s * (h + 0.12) + 0.01, 9.92, 10.54, 0, 0.17); } };
const third6 = (t: Part): void => panel(t, L6.trim, -0.68, 0.68, 14.56, 16.12, 0, 0.12, 0.05);
const low6 = (t: Part): void => { const m = L6.low, h = 0.58; for (const s of both) { t.box(m, s * (h + 0.26) - 0.07, s * (h + 0.26) + 0.07, 1.72, 1.98, 0, 0.13); t.box(m, s * (h + 0.26) - 0.04, s * (h + 0.26) + 0.04, 1.78, 1.96, 0.13, 0.15); } t.box(m, -h - 0.36, h + 0.36, 1.98, 2.1, 0, 0.2); t.box(m, -h - 0.3, h + 0.3, 3.86, 3.98, 0, 0.1); };
const house6 = (L: number, X: readonly number[], door: number | null) => from((q) => {
  const { wall, low, trim: m, foot, sash } = L6, holes: Hole[] = []; for (const [i, x] of X.entries()) if (i === door) holes.push({ x, w: 1.5, lo: -1, hi: 3.45, arch: true, as: 'door', m: 'sash#2e5550', light: 'glass', ring: 0.22, out: 0.12 }); else { holes.push({ x, w: 1.15, lo: 2.12, hi: 3.72, as: 'sash', m: sash, cols: 2, rows: 1, ring: 0.2, out: 0.06, sill: true }); holes.push({ x, w: 1.0, lo: 0.2, hi: 1.25, as: 'slot' }); }
  ground(q, { length: L, top: 4.56, wall: low, trim: low, foot: [0.42, 0.06, foot], course: 0.41, len: 1.05, deep: 0.035, from: 1.75, to: 4.06, holes });
  // plinth of larger blocks under a ledge
  { const cuts = X.map((x, i): Pt2 => (i === door ? [x - 1.55, x + 1.55] : [x - 0.62, x + 0.62])); let a = 0; for (const [u, v] of [...cuts, [L, L] as Pt2]) { const n = Math.max(1, Math.round((u - a) / 1.25)), w = (u - a) / n; if (u - a > 0.1) for (let k = 0; k < n; k++) q.box(low, a + k * w + 0.015, a + (k + 1) * w - 0.015, 0.5, 1.5, 0, 0.035); a = v; } const run = (u: number, v: number): void => q.run([[u, 0], [v, 0]], [[0, 1.52], [0.05, 1.54], [0.1, 1.62], [0.1, 1.7], [0, 1.74]], low); if (door === null) run(0, L); else { run(0, X[door] - 1.5); run(X[door] + 1.5, L); } }
  each(q, 'montenuovo low', X.filter((_, i) => i !== door), low6);
  each(q, 'montenuovo first', X.filter((_, i) => i !== door), first6); each(q, 'montenuovo top', [...X], third6);
  if (door === null) { // the last two axes of the second floor share a window of three lights
    each(q, 'montenuovo second', X.slice(0, 4), second6(false)); const t = new Part(), h = 2.0; panel(t, m, -h - 0.18, h + 0.18, 9.9, 12.58, 0, 0.18, 0.05); for (const x of [-0.7, 0.7]) t.box(m, x - 0.15, x + 0.15, 9.9, 12.5, -0.02, 0.05); slab6(t, 13.18, h + 0.14); ledge(t, m, h + 0.34, 9.88, 0.24, 0.14); q.add(t, (X[4] + X[5]) / 2, 0, 0); q.box(wall, 0, 0.75, 4.98, 13.9, 0, 0.07); q.box(wall, 0, 0.75, 14.5, 16.2, 0, 0.07); pipe(q, L - 0.15, 15.9, 0.12);
    q.box('#d8d6cf', 1.05, 1.85, 3.0, 3.5, 0.04, 0.07); q.detail(0.02, () => { panel(q, '#35302c', 1.07, 1.83, 3.02, 3.48, 0.07, 0.02, 0.004); q.text('#35302c', 'Metastasio-', 1.45, 3.26, 0.11, 0.072, 0, 6.4, true); q.text('#35302c', 'Gasse.', 1.45, 3.1, 0.1, 0.072, 0, 6.4, true); }); return; }
  each(q, 'montenuovo second rail', X.filter((_, i) => i !== door), second6(true)); const t = new Part(); second6(false, true)(t); gate6(t); q.add(t, X[door], 0, 0);
});
const nook6 = from((q) => ground(q, { length: 1.1, top: 4.56, wall: L6.low, trim: L6.low, foot: [0.42, 0.06, L6.foot], course: 0.41, len: 1.05, deep: 0.035, from: 1.75, to: 4.06, holes: [] }));
const gate6 = (q: Part): void => {
  const m = L6.low, foot = L6.foot, iron = 'iron#26282a';
  for (const s of both) for (const [x, w, z] of [[s * 1.12, 0.36, 0.2], [s * 1.62, 0.3, 0.12]]) { q.box(m, x - w / 2, x + w / 2, 0.9, 3.72, 0, z); q.box(foot, x - w / 2 - 0.06, x + w / 2 + 0.06, -1, 0.92, 0, z + 0.06); q.run([[x - w / 2, 0], [x - w / 2, z], [x + w / 2, z], [x + w / 2, 0]], [[0, 3.68], [0.03, 3.7], [0.03, 3.78], [0.09, 3.86], [0.11, 3.98], [0, 4.02]], m); q.detail(0.05, () => { for (const k of both) q.ball(m, [x + k * w * 0.22, 3.62, z], [0.04, 0.04, 0.02], 6); }); }
  q.box(m, -1.88, 1.88, 4.0, 4.55, 0, 0.24); q.run([[-1.88, 0], [-1.88, 0.24], [1.88, 0.24], [1.88, 0]], [[0, 4.5], [0.06, 4.54], [0.1, 4.7], [0.32, 4.8], [0.34, 4.94], [0, 5.0]], m);
  { const t = new Part(); crownedShield(t, '#8f8c85', 0, 0, 0, 0.95, '#8f8c85'); q.add(t, 0, 3.3, 0.16); q.detail(0.06, () => { for (const s of both) { q.ball('#8f8c85', [s * 0.13, 4.02, 0.3], [0.09, 0.11, 0.09], 7); q.limb('#8f8c85', [s * 0.16, 3.92, 0.26], [s * 0.42, 3.62, 0.24], 0.08, 0.04, 6); } }); }
  // plates of the two house numbers, bell, sign
  number(q, 1.12, 3.4, '6', '#d8d6cf', 0.2); q.detail(0.02, () => { panel(q, '#35302c', 0.96, 1.28, 3.29, 3.51, 0.23, 0.015, 0.004); q.text('#35302c', '6', 1.12, 3.34, 0.13, 0.234, 0, 6.4, true); }); q.box('#a08a4e', -1.72, -1.52, 1.9, 2.05, 0.12, 0.14);
  // leaves of the door with iron grilles
  for (const s of both) { panel(q, 'sash#3b6660', s * 0.37 - 0.29, s * 0.37 + 0.29, 0.3, 1.15, -0.2, 0.06, 0.03); q.box('#1d2422', s * 0.37 - 0.24, s * 0.37 + 0.24, 1.35, 2.5, -0.2, -0.185); q.detail(0.05, () => { for (let k = 0; k < 4; k++) { const x = s * 0.37 - 0.18 + k * 0.12; q.box(iron, x - 0.01, x + 0.01, 1.35, 2.5, -0.185, -0.17); } for (let k = 0; k < 4; k++) q.arc(iron, s * 0.37, 1.55 + k * 0.26, 0.09, 0.11, -0.185, -0.165, 0, Math.PI * 2, 10); }); }
  // field with a pierced lattice under the window above
  q.box(L6.trim, -1.62, 1.62, 4.98, 5.62, 0, 0.13); for (const [a, b] of [[-1.36, -0.92], [-0.66, 0.66], [0.92, 1.36]]) { q.box('#6d6a65', a, b, 5.1, 5.5, 0.13, 0.133); q.detail(0.05, () => { const n = Math.round((b - a) / 0.22); for (let k = 0; k < n; k++) { const x = a + ((k + 0.5) * (b - a)) / n; for (const y of [5.2, 5.4]) q.arc(L6.trim, x, y, 0.06, 0.11, 0.133, 0.17, 0, Math.PI * 2, 8); } }); } panel(q, L6.trim, -0.76, 0.76, 5.68, 8.4, 0, 0.18, 0.05); slab6(q, 9.0, 0.72);
  // balcony of the second floor
  const w = 1.5, d = 1.05, P: Pt2[] = [[-w, 0], [-w, d], [w, d], [w, 0]], y = 9.62; q.volume(P, y - 0.12, y, L6.trim, L6.trim); q.run(P, [[-0.1, y - 0.22], [-0.04, y - 0.2], [0, y - 0.12], [0.05, y - 0.04], [0, y + 0.02]], L6.trim); for (const s of both) scroll(q, L6.trim, s * 0.98, 8.92, y - 0.12, 0, 0.92, 0.3); shell(q, L6.trim, 0, 9.12, 0.05, 0.34);
  for (const [u, v, k] of [[-w + 0.05, w - 0.05, 3]] as const) { for (const h of [0.08, 0.98]) q.box(iron, u, v, y + h - 0.015, y + h + 0.015, d - 0.09, d - 0.05); for (let i = 0; i <= 30; i++) { const x = u + (i * (v - u)) / 30, f = ((x - u) / (v - u)) * k, near = Math.abs(f - Math.floor(f) - 0.5) < 0.2; if (!near) q.box(iron, x - 0.009, x + 0.009, y, y + 0.98, d - 0.08, d - 0.062); } for (let i = 0; i < k; i++) { const c = u + ((i + 0.5) * (v - u)) / k; for (const [r, e] of [[0.17, 0.022], [0.07, 0.018]]) for (const h of r > 0.1 ? [0.3, 0.76] : [0.3, 0.53, 0.76]) q.arc(iron, c, y + h, r - e, r, d - 0.085, d - 0.06, 0, Math.PI * 2, 12); } }
  for (const s of both) q.on(s < 0 ? [-w + 0.07, 0] : [w - 0.07, d - 0.07], s < 0 ? [-w + 0.07, d - 0.07] : [w - 0.07, 0], (t, l) => { t.railing(iron, 0, l, y, 0.98, 0, 0.12, 0.009); });
};

export const loewel: Pieces = Object.fromEntries(PARTS12.map((p) => [`loewelTwelve${p.name}`, wing12(p.wing)]));
Object.assign(loewel, { loewelSixFront: house6(L6.long, L6.axes, 2), loewelSixSide: house6(L6.side, L6.sides, null), loewelSixNook: nook6 });

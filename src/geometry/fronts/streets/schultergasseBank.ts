import type { FrontMember, FrontPlan, Pieces } from '../plan';
import type { Mat, Part, V3, Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { festoon } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { peak, swing } from './hoodKit';
import { chance, curl, sprig } from './laneKit';
import { NONE, place } from './lineKit';
import { leaves } from './herrengassePieces';
import { number } from './suedwestKit';

/** Hoher Markt 6, Wipplingerstraße 1, Schultergasse 2: three storeys of the 1870s in pale plaster with columns, gables and a frieze with oval windows, over a foot of dark panels with slim strips of light and hollow pale niches; an old carved gate and shops at the sides. */
export const pieces: Pieces = {};
const WALL = '#c9ccc9', T = '#cfc7c0', T2 = '#c4bcb4', SASH = 'sash#4b4a49', BROWN = 'sash#40372f', BROWN2 = 'sash#383029', WOOD = 'sash#76604f', PALE = '#c6cfc9', GLASS = '#3b444a', LOW = 8.5, EAVES = 26.3;
const LS = 24.82, LH = 26.22, LA = 10.39, LB = 18.91, OUT = 0.5;
const XS = [2.2, 5.4, 8.2, 11.0, 13.8, 16.6, 19.4, 22.6], XH = [2.3, 5.4, 7.85, 10.65, 13.1, 15.55, 18.35, 20.8, 23.9], XA = [2.2, 5.5, 8.4], XB = [1.7, 4.2, 6.7, 9.2, 11.7, 14.2, 16.75];
const ROWS: Pt2[] = [[10.0, 12.45], [14.9, 17.45], [20.3, 22.2]];

/** a pier with a head of leaves */
const pier = (p: Part, x: number): void => stamp(p, 'sb pier', x, 0, 0, (q) => {
  for (const [a, b] of [[9.3, 13.2], [14.2, 18.85]]) { q.box(T, -0.36, 0.36, a, a + 0.55, 0, 0.2, true); q.box(T, -0.29, 0.29, a + 0.55, b - 0.6, 0, 0.13, true); q.detail(0.05, () => { for (const s of [-1, 0, 1]) q.box(T2, s * 0.15 - 0.03, s * 0.15 + 0.03, a + 0.75, b - 0.8, 0.13, 0.136); }); q.prism(T, [[-0.27, b - 0.6], [0.27, b - 0.6], [0.38, b - 0.1], [-0.38, b - 0.1]], 0, 0.18); q.detail(0.05, () => { for (const s of [-1, 0, 1]) sprig(q, T, s * 0.18, b - 0.58, Math.PI / 2 - s * 0.3, 0.32, 0.18, 0.18, 0.07); for (const s of [-1, 1]) curl(q, T, s * 0.3, b - 0.18, 0.08, s, 0.12, 0.26); }); q.box(T, -0.42, 0.42, b - 0.1, b, 0, 0.26, true); }
});
/** half columns beside a window on a sill with balusters: foot, head of the window */
const order = (q: Part, lo: number, hi: number): void => { for (const s of [-1, 1]) { const x = s * 0.8; q.box(T, x - 0.17, x + 0.17, lo - 0.72, lo, 0, 0.26, true); q.box(T, x - 0.2, x + 0.2, lo - 0.08, lo, 0, 0.31, true); q.column(T, x, 0.1, lo, hi + 0.16, 0.115, 10, 0.2); q.box(T, x - 0.17, x + 0.17, hi + 0.1, hi + 0.2, 0, 0.26, true); q.detail(0.05, () => { for (const e of [-1, 1]) curl(q, T, x + e * 0.12, hi + 0.08, 0.065, e, 0.12, 0.27); q.box(T2, x - 0.1, x + 0.1, lo - 0.62, lo - 0.2, 0.26, 0.28, true); }); } q.box(T, -0.63, 0.63, lo - 0.14, lo, 0, 0.18, true); q.detail(0.05, () => { for (let k = 0; k < 6; k++) q.lathe(T, [[0.035, lo - 0.66], [0.06, lo - 0.5], [0.03, lo - 0.3], [0.045, lo - 0.16]], -0.5 + k * 0.2, 0.1, 6); }); };
const frame = (q: Part, lo: number, hi: number, f = 0.14): void => { for (const s of [-1, 1]) q.box(T, s < 0 ? -0.53 - f : 0.53, s < 0 ? -0.53 : 0.53 + f, lo, hi, 0, 0.07, true); q.box(T, -0.53 - f, 0.53 + f, hi, hi + f, 0, 0.07, true); q.box(T, -0.6 - f, 0.6 + f, lo - 0.12, lo, 0, 0.16, true); };
const wing = (q: Part): void => {
  order(q, ...(ROWS[0] as [number, number])); q.box(T, -1.05, 1.05, 12.65, 12.95, 0, 0.27, true); q.box(T, -1.12, 1.12, 12.95, 13.12, 0, 0.38, true); q.detail(0.05, () => q.ball(T, [0, 12.78, 0.28], [0.08, 0.1, 0.04], 6));
  order(q, ...(ROWS[1] as [number, number])); q.box(T, -1.02, 1.02, 17.65, 17.98, 0, 0.27, true); peak(q, T, 'metal#8d9494', 0, 17.98, 2.3, 0.62, 0.42);
  frame(q, 20.3, 22.2); q.box(T, -0.78, 0.78, 22.34, 22.58, 0, 0.1, true); for (const s of [-1, 1]) q.box(T, s * 0.7 - 0.07, s * 0.7 + 0.07, 22.1, 22.6, 0, 0.2, true); q.box(T, -0.95, 0.95, 22.6, 22.78, 0, 0.32, true);
};
const middle = (q: Part): void => {
  frame(q, 10.0, 12.45); q.box(T, -0.62, 0.62, 9.35, 9.78, 0, 0.05, true); q.detail(0.05, () => festoon(q, T, -0.42, 0.42, 13.05, 0.04, 0.2, 0.04)); q.box(T, -0.12, 0.12, 12.45, 12.85, 0, 0.16, true);
  order(q, ...(ROWS[1] as [number, number])); q.box(T, -1.02, 1.02, 17.65, 17.92, 0, 0.27, true); q.box(T, -1.08, 1.08, 17.92, 18.06, 0, 0.36, true);
  frame(q, 20.3, 22.2); swing(q, T, 'metal#8d9494', 0, 22.42, 1.6, 0.26, 0.3, 'arc', 0.2);
};
/** the three old storeys with everything on them up to the parapet */
const upper = (p: Part, long: number, xs: number[], wings: number[], piers: number[], ends: Pt2): void => {
  const wins = ROWS.flatMap(([lo, hi]) => xs.map((x): Win => ({ x, w: 1.06, lo, hi }))); p.wall(WALL, 0, long, LOW, EAVES, wins, 0, 0.26);
  wins.forEach((w, k) => { p.casement(w, -0.21, SASH, 1, 0, GLASS); if (chance(k, long) > 0.55) p.box('#c5c3bb', w.x - 0.46, w.x + 0.46, w.hi - 0.5 - chance(k, 3) * 0.9, w.hi - 0.05, -0.15, -0.13); });
  xs.forEach((x, k) => stamp(p, wings.includes(k) ? 'sb wing' : 'sb mid', x, 0, 0, wings.includes(k) ? wing : middle)); piers.forEach((x) => pier(p, x));
  p.detail(0.03, () => { for (const [a, b] of [[9.3, 13.2], [14.2, 19.1], [19.7, 23.2]]) for (let y = a + 0.45; y < b; y += 0.45) { let s = 0; for (const [l, r] of [...xs.map((x): Pt2 => [x - 1.0, x + 1.0]), [long, long] as Pt2]) { if (l - s > 0.05) p.box('#b4b7b4', s, l, y, y + 0.018, 0, 0.004); s = Math.max(s, r); } } });
  // rough blocks at the ends of the house
  for (const [k, on] of ends.entries()) if (on) for (let i = 0; i < 32; i++) { const y = 9.32 + i * 0.44; if (y > 23) break; if ((y > 13.0 && y < 14.1) || (y > 18.9 && y < 19.6)) continue; const w = i % 2 ? 0.42 : 0.6; p.box(T, k ? long - w : 0, k ? long : w, y, y + 0.38, 0, 0.07, true); p.detail(0.05, () => p.box(T2, (k ? long - w : 0) + 0.06, (k ? long : w) - 0.06, y + 0.06, y + 0.32, 0.07, 0.1, true)); }
  // frieze: oval windows in wreaths, hanging leaves between
  xs.forEach((x) => stamp(p, 'sb oval', x, 24.05, 0, (q) => { q.curve(() => { const n = 14, e = (a: number, f: number): Pt2 => [Math.cos(a) * (0.36 + f), Math.sin(a) * (0.25 + f)]; for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2], [u, v, w, t] = [e(a, 0), e(b, 0), e(b, 0.11), e(a, 0.11)]; q.tri('#30383c', [0, 0, 0.012], [...u, 0.012], [...v, 0.012]); q.quad(T, [...u, 0.07], [...t, 0.07], [...w, 0.07], [...v, 0.07]); q.quad(T2, [...t, 0.0], [...w, 0.0], [...w, 0.07], [...t, 0.07]); q.quad(T2, [...v, 0.012], [...u, 0.012], [...u, 0.07], [...v, 0.07]); } }); for (const s of [-1, 1]) q.detail(0.05, () => { festoon(q, T, s < 0 ? -1.15 : 0.55, s < 0 ? -0.55 : 1.15, 0.22, 0.02, 0.32, 0.06); curl(q, T, s * 0.52, -0.1, 0.08, s, 0, 0.07); }); }));
};
/** ledges, corbels and parapet along a path */
const LEDGES: Array<[number, Pt2[]]> = [[0, [[0, 8.42], [0.18, 8.5], [0.3, 8.72], [0.3, 8.86], [0, 9.02]]], [0, [[0, 9.02], [0.1, 9.05], [0.1, 9.22], [0, 9.27]]], [0, [[0, 13.22], [0.12, 13.28], [0.28, 13.5], [0.28, 13.62], [0, 13.75]]], [0, [[0, 19.08], [0.14, 19.14], [0.34, 19.34], [0.34, 19.48], [0, 19.6]]], [0, [[0, 23.2], [0.1, 23.25], [0.16, 23.4], [0.16, 23.48], [0, 23.52]]], [0, [[0, 24.72], [0.12, 24.78], [0.18, 25.0], [0.26, 25.36], [0.86, 25.5], [0.9, 25.8], [1.02, 26.0], [1.02, 26.16], [0, EAVES]]]];
const ledges = (p: Part, path: Pt2[]): void => { for (const [, prof] of LEDGES) p.run(path, prof, T); p.run(path, [[0, EAVES - 0.02], [0.04, 26.3], [0.04, 26.5], [-0.12, 26.52], [-0.12, 27.02], [0.04, 27.03], [0.1, 27.07], [0.1, 27.2], [-0.25, 27.24], [-0.25, 26.2]], T); p.run(path, [[1.03, 26.14], [1.05, 26.2], [0, 26.36]], 'metal#8f9a98'); };
const teeth = (p: Part, long: number): void => { for (let x = 1.3; x < long - 0.6; x += 3.35) p.box(T, x - 0.3, x + 0.3, 26.5, 27.05, -0.15, 0.06, true); p.detail(0.09, () => { for (let x = 0.2, k = 0; x < long; x += 0.27, k++) p.box(T2, x - 0.055, x + 0.055, 26.5, 27.04, -0.1, 0.01, true); }); for (let x = 0.45; x < long - 0.2; x += 0.82) p.box(T, x - 0.14, x + 0.14, 25.02, 25.42, 0.1, 0.8, true); p.detail(0.07, () => { for (let x = 0.2; x < long; x += 0.3) { p.box(T, x - 0.07, x + 0.07, 24.8, 24.98, 0, 0.2, true); p.box(T, x - 0.07, x + 0.07, 18.98, 19.1, 0, 0.13, true); } }); };

// ---------------------------------------------------------------- the bank at the foot of it
/** a hollow niche: middle, width in front, width of its glass; white walls that curve back to a door with a window over it */
const niche = (p: Part, x: number, w: number, g: number, door: boolean): void => {
  const back = -1.05, top = 7.9, n = 7, at = (s: number, i: number): Pt2 => { const t = (Math.PI / 2) * (i / n); return [x + s * (g / 2 + (w - g) / 2 * (1 - Math.sin(t))), back * (1 - Math.cos(t))]; };
  p.curve(() => { for (let i = 0; i < n; i++) { const [a, b] = [at(-1, i), at(-1, i + 1)], [c, d] = [at(1, i), at(1, i + 1)]; p.quad(PALE, [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], 0.97); p.quad(PALE, [d[0], 0, d[1]], [c[0], 0, c[1]], [c[0], top, c[1]], [d[0], top, d[1]], 0.97); p.quad(BROWN2, [a[0], top, a[1]], [b[0], top, b[1]], [d[0], top, d[1]], [c[0], top, c[1]], 0.7); p.quad('#8d8b86', [b[0], 0.03, b[1]], [a[0], 0.03, a[1]], [c[0], 0.03, c[1]], [d[0], 0.03, d[1]]); } });
  const [a, b] = [x - g / 2, x + g / 2]; p.shop('bank', a, b, 0.05, 3.35, back, { frame: 'sash#4a4c4d', door }); p.box('sash#232526', a, b, 3.35, 3.85, back, back + 0.12, true); p.pane({ x, w: g, lo: 3.85, hi: top }, back + 0.02, 'sash#6d7072', g > 2 ? 3 : 2, 0, 0.06, '#3d474c'); for (const e of [a, b]) p.box('sash#5a5c5d', e - 0.04, e + 0.04, 0, top, back, back + 0.08);
};
/** brown panels from `a` to `b` with open joints, a strip of light at an edge */
const panels = (p: Part, a: number, b: number, m: Mat, strip?: number): void => { p.flat(m, a, b, 0, 7.9, 0); p.detail(0.03, () => { for (const y of [2.6, 5.25]) p.box('#221d19', a, b, y, y + 0.02, 0, 0.004); for (let x = a + 1.3; x < b - 0.3; x += 1.3) p.box('#221d19', x, x + 0.018, 0, 7.9, 0, 0.004); }); p.box('#2e2727', a, b, 0, 0.12, 0, 0.03, true); if (strip !== undefined) { p.box('sash#8d3a34', strip - 0.05, strip + 0.05, 0.5, 7.4, 0, 0.04, true); } };
const brow = (p: Part, a: number, b: number): void => { p.box(BROWN, a, b, 7.9, 8.46, -1.1, 0.06, true); p.detail(0.03, () => { for (let x = a + 2.5; x < b; x += 2.5) p.box('#221d19', x, x + 0.018, 7.9, 8.46, 0.06, 0.064); }); };
pieces.sbSquare = (p) => {
  p.on([0, OUT], [LH, OUT], (q, l) => {
    const N: Array<[number, number, number, boolean]> = [[3.3, 3.2, 1.35, false], [8.25, 3.2, 1.35, true], [13.11, 4.7, 2.5, true], [17.95, 3.2, 1.35, true], [22.9, 3.2, 1.35, false]]; let s = 0; N.forEach(([x, w, g, d], k) => { panels(q, s, x - w / 2, k % 2 ? BROWN2 : BROWN, k ? (s + x - w / 2) / 2 : undefined); niche(q, x, w, g, d); s = x + w / 2; }); panels(q, s, l, BROWN, s + 0.35); brow(q, 0, l);
    // the name of the insurance on the balustrade, white letters on a frame of steel, as in 2026
    q.box('metal#8b8d90', 13.3, 25.2, 26.62, 26.7, 0.2, 0.28, true); q.box('metal#8b8d90', 13.3, 25.2, 28.12, 28.2, 0.2, 0.28, true); for (let x = 13.4; x < 25.3; x += 1.95) { q.box('metal#8b8d90', x - 0.03, x + 0.03, 26.4, 28.2, 0.14, 0.2, true); q.limb('metal#8b8d90', [x, 28.0, 0.15], [x, 27.2, -0.1], 0.025, 0.025, 5); }
    q.box('sash#9c3a35', 13.5, 14.75, 26.85, 28.0, 0.28, 0.34, true); q.detail(0.05, () => { q.ball('sash#e0dfdb', [14.12, 27.5, 0.35], [0.3, 0.34, 0.05], 8); for (const e of [-1, 1]) q.limb('sash#e0dfdb', [14.12 + e * 0.12, 27.3, 0.36], [14.12 + e * 0.28, 26.98, 0.36], 0.06, 0.05, 5); }); q.text('sash#e0dfdb', 'GENERALI', 20.0, 26.86, 1.12, 0.28, 0.08, 8.0, true);
    upper(q, l, XH, [0, 8], [6.62 + 2.63, 16.95, 3.95, 22.35], [1, 1]); teeth(q, l);
  });
  // short returns at both corners, then the ledges round them
  for (const [a, b] of [[[0, 0], [0, OUT]], [[LH, OUT], [LH, 0]]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => { q.flat(BROWN, 0, l, 0, 8.46, 0); q.flat(WALL, 0, l, 8.46, EAVES, 0); for (let i = 0; i < 32; i++) { const y = 9.32 + i * 0.44; if (y > 23 || (y > 13.0 && y < 14.1) || (y > 18.9 && y < 19.6)) continue; q.box(T, 0, l, y, y + 0.38, 0, 0.07, true); } });
  ledges(p, [[0, 0], [0, OUT], [LH, OUT], [LH, 0]]);
};
// Wipplingerstraße: two niches beside the corner, wood and brown panels, the old gate, a grey shop front beside number 3
pieces.sbWest = (p) => {
  panels(p, 0, 1.9, BROWN, 1.5); niche(p, 3.5, 3.2, 1.35, false); panels(p, 5.1, 7.0, BROWN2, 6.05); niche(p, 8.6, 3.2, 1.35, true); panels(p, 10.2, LA, BROWN); brow(p, 0, LA); upper(p, LA, XA, [0], [3.85, 6.95], [1, 0]); teeth(p, LA); ledges(p, [[0, 0], [LA, 0]]);
};
pieces.sbGate = (p) => {
  const G = 10.6, D: Mat = 'sash#372b25', D2: Mat = 'sash#42352e', IR: Mat = 'iron#232323';
  panels(p, 0, 2.6, WOOD); panels(p, 5.4, G - 1.85, WOOD); panels(p, G + 1.85, 13.4, BROWN2); niche(p, 4.0, 2.8, 1.35, false); brow(p, 0, 13.4); p.box(WOOD, G - 1.85, G + 1.85, 5.1, 7.9, -0.02, 0, true); for (const x of [G - 1.0, G + 0.6]) { p.box(PALE, x - 0.28, x + 0.28, 5.2, 7.9, 0, 0.02); }
  p.flat(D, G - 1.85, G + 1.85, 0, 5.1, -0.33); for (const [a, b] of [[G - 1.85, -1], [G + 1.85, 1]]) p.quad(D, ...((b < 0 ? [[a, 0, 0], [a, 0, -0.33], [a, 5.1, -0.33], [a, 5.1, 0]] : [[a, 0, -0.33], [a, 0, 0], [a, 5.1, 0], [a, 5.1, -0.33]]) as [V3, V3, V3, V3]));
  // gate of oak: posts with volutes and small twisted columns, spandrels with rings, two leaves with bars of wrought iron behind an arch, a pent cover
  for (const s of [-1, 1]) { const x = G + s * 1.6; p.box(D, x - 0.22, x + 0.22, 0, 0.95, -0.3, 0.2, true); p.box(D, x - 0.18, x + 0.18, 0.95, 3.3, -0.3, 0.12, true); p.box(D2, x - 0.24, x + 0.24, 3.3, 3.42, -0.3, 0.22, true); p.box(D, x - 0.17, x + 0.17, 3.42, 4.75, -0.3, 0.12, true); p.detail(0.05, () => { for (const e of [-1, 1]) curl(p, D2, x + e * 0.2, 3.38, 0.09, e, 0.05, 0.24); for (let k = 0; k < 5; k++) p.ball(D2, [x, 3.0 - k * 0.16, 0.14], [0.05 - k * 0.005, 0.07, 0.04], 5); p.limb(D2, [x, 3.75, 0.2], [x, 4.45, 0.2], 0.05, 0.05, 7); for (let k = 0; k < 6; k++) p.ball(D, [x + (k % 2 ? 0.02 : -0.02), 3.82 + k * 0.11, 0.2], [0.065, 0.045, 0.065], 6); p.box(D2, x - 0.13, x + 0.13, 1.55, 1.8, 0.12, 0.17, true); p.box(D2, x - 0.11, x + 0.11, 0.2, 0.75, 0.2, 0.23, true); p.box(D2, x - 0.21, x + 0.21, 4.45, 4.6, 0.1, 0.26, true); }); }
  const spring = 2.95, r = 1.32, n = 14; for (let i = 0; i < n; i++) { const f = (k: number): Pt2 => [G - Math.cos((Math.PI * k) / n) * r, spring + Math.sin((Math.PI * k) / n) * r], [a, b] = [f(i), f(i + 1)]; p.quad(D2, [a[0], a[1], -0.06], [b[0], b[1], -0.06], [b[0], 4.7, -0.06], [a[0], 4.7, -0.06]); p.quad(D, [a[0], a[1], -0.3], [b[0], b[1], -0.3], [b[0], b[1], -0.06], [a[0], a[1], -0.06], 0.7); } for (const s of [-1, 1]) p.box(D, s < 0 ? G - 1.4 : G + r, s < 0 ? G - r : G + 1.4, 0, spring, -0.3, -0.06, true);
  p.arc(D, G, spring, r - 0.02, r + 0.13, -0.06, 0.02, 0, Math.PI, 18); p.detail(0.05, () => { for (const s of [-1, 1]) p.arc(D, G + s * 1.08, 4.3, 0.19, 0.24, -0.06, -0.02, 0, Math.PI * 2, 14); }); p.box(D, G - 0.13, G + 0.13, 4.05, 4.75, -0.06, 0.22, true); p.detail(0.05, () => { curl(p, D2, G, 4.6, 0.12, 1, 0, 0.28); sprig(p, D2, G, 4.5, -Math.PI / 2, 0.5, 0.24, 0.22, 0.06); });
  p.flat(D, G - r, G + r, 0, spring, -0.3); p.arc(D, G, spring, 0, r, -0.32, -0.3, 0, Math.PI, 18); p.box('#7d7b76', G - 1.5, G + 1.5, 0, 0.14, -0.3, 0.35, true);
  for (const s of [-1, 1]) { const x = G + s * 0.66, W = 0.86; p.flat('#26302f', x - W / 2, x + W / 2, 1.05, 3.0, -0.28); p.arc('#26302f', x, 3.0, 0, W / 2, -0.29, -0.28, 0, Math.PI, 12); for (const e of [-1, 1]) p.box(D2, x + e * (W / 2 + 0.03) - 0.03, x + e * (W / 2 + 0.03) + 0.03, 1.0, 3.0, -0.3, -0.24); p.arc(D2, x, 3.0, W / 2, W / 2 + 0.06, -0.3, -0.24, 0, Math.PI, 12); p.box(D2, x - 0.49, x + 0.49, 0.95, 1.05, -0.3, -0.22, true); p.box(D2, x - 0.4, x + 0.4, 0.3, 0.8, -0.3, -0.25, true);
    p.detail(0.03, () => { for (let k = 0; k < 3; k++) { const a = x - 0.34 + k * 0.23 + 0.11; p.prism(D, [[a - 0.1, 0.42], [a + 0.1, 0.42], [a, 0.66]], -0.25, -0.21); } for (let k = 1; k < 4; k++) p.limb(IR, [x - W / 2 + (k * W) / 4, 1.05, -0.24], [x - W / 2 + (k * W) / 4, 3.0 + (k === 2 ? 0.4 : 0.25), -0.24], 0.012, 0.012, 4); for (const y of [1.3, 1.6, 2.75, 3.05]) for (const e of [-1, 1]) for (const u of [0.1, 0.3]) { p.arc(IR, x + e * u, y, 0.06, 0.077, -0.25, -0.235, e > 0 ? 0 : Math.PI, (e > 0 ? 0 : Math.PI) + Math.PI * 1.6, 9); } for (const y of [2.05, 2.25]) p.limb(IR, [x - W / 2, y, -0.24], [x + W / 2, y, -0.24], 0.012, 0.012, 4); for (let k = 0; k < 7; k++) p.prism(IR, [[x - 0.38 + k * 0.125 - 0.03, 2.15], [x - 0.38 + k * 0.125, 2.0], [x - 0.38 + k * 0.125 + 0.03, 2.15], [x - 0.38 + k * 0.125, 2.3]], -0.25, -0.235); }); }
  p.limb(D2, [G, 0.9, -0.24], [G, 4.1, -0.24], 0.07, 0.07, 8); p.detail(0.04, () => { for (let k = 0; k < 22; k++) p.limb(D, [G - 0.065, 1.0 + k * 0.13, -0.2], [G + 0.065, 1.09 + k * 0.13, -0.2], 0.018, 0.018, 4); p.limb('metal#b9babb', [G + 0.1, 1.15, -0.2], [G + 0.26, 1.15, -0.2], 0.014, 0.014, 5); });
  p.quad('metal#6d6a67', [G - 1.95, 4.86, 0.75], [G + 1.95, 4.86, 0.75], [G + 1.95, 5.1, 0], [G - 1.95, 5.1, 0]); p.box(D, G - 1.95, G + 1.95, 4.72, 4.86, -0.06, 0.75, true); p.detail(0.05, () => { for (let k = 0; k < 24; k++) p.box(D2, G - 1.35 + k * 0.115, G - 1.29 + k * 0.115, 4.6, 4.7, -0.06, 0.02); }); number(p, G + 1.3, 2.7, '1', '#26345c', -0.05);
  // grey shop front with a white wall and a wide window of three panes over it
  const a = 13.4, W2 = '#b9bdbb', sh: Win[] = [{ x: 15.1, w: 2.7, lo: 0.45, hi: 3.3 }, { x: 17.55, w: 1.5, lo: 0.05, hi: 3.3 }]; p.on([a, 0], [LB, 0], (q, l) => { q.wall(W2, 0, l, 0, 4.4, sh.map((w) => ({ ...w, x: w.x - a })), 0.05, 0.3); q.wall(WALL, 0, l, 4.4, LOW, [{ x: 2.7, w: 3.9, lo: 4.85, hi: 7.55 }], 0, 0.2); q.pane({ x: 2.7, w: 3.9, lo: 4.85, hi: 7.55 }, -0.16, 'sash#72787a', 3, 0, 0.08, '#6a767c'); for (const x of [0.3, l - 0.3]) { q.box(T, x - 0.24, x + 0.24, 4.6, 7.8, 0, 0.08, true); q.box(T, x - 0.3, x + 0.3, 7.6, 7.85, 0, 0.16, true); } });
  for (const [k, w] of sh.entries()) p.shop(k ? 'hair' : 'food', w.x - w.w / 2, w.x + w.w / 2, w.lo, w.hi, -0.2, { frame: 'sash#8a8f90', door: k === 1 }); p.box('metal#7d8385', a, LB, 4.32, 4.44, 0, 0.42, true);
  for (const [x, m, words, c] of [[13.62, 'sash#cfd6c4', ['Fresh', '& more'], 'sash#6a9a35'], [18.62, 'sash#d9d8d3', ['hair', 'basics'], 'sash#a8283c']] as Array<[number, Mat, string[], Mat]>) { for (const e of [1, -1]) p.on(e > 0 ? [x + 0.09, 1.25] : [x - 0.09, 0.15], e > 0 ? [x + 0.09, 0.15] : [x - 0.09, 1.25], (q, l) => { q.box(m, 0.02, l - 0.02, 3.2, 4.2, 0, 0.012); q.detail(0.04, () => words.forEach((s, i) => q.text(c, s, l / 2, 3.78 - i * 0.34, 0.26, 0.013, 0, 5.2))); }); p.box('metal#8b8f90', x - 0.09, x + 0.09, 3.15, 4.25, 0.15, 1.25, true); p.limb('metal#6b6f70', [x, 3.9, 0], [x, 3.9, 0.2], 0.03, 0.03, 5); }
  upper(p, LB, XB, [6], [2.95, 7.95, 12.95, 15.45], [0, 1]); teeth(p, LB); ledges(p, [[0, 0], [LB, 0]]);
};
// Schultergasse: piers with heads of leaves between tall red windows, black shop fronts with a pent cover under them, the bank again at the corner
pieces.sbLane = (p) => {
  const E = 18.0, X = [1.9, 4.5, 7.1, 9.7, 12.3, 14.9], RED: Mat = 'sash#573b38', BL: Mat = 'sash#232222', W = X.map((x): Win => ({ x, w: 1.75, lo: 4.75, hi: 7.6 }));
  p.wall(T, 0, E, 4.3, LOW, W, 0, 0.35); W.forEach((w) => { p.casement(w, -0.28, RED, 2, 0, '#4a4644'); for (const s of [-1, 1]) p.box(RED, w.x + s * 0.8 - 0.075, w.x + s * 0.8 + 0.075, w.lo, w.hi, -0.3, -0.1, true); p.box(RED, w.x - 0.87, w.x + 0.87, 4.7, 4.95, -0.3, -0.06, true); }); for (const x of [0.6, ...X.slice(1).map((v) => v - 1.3), 16.2, 17.6]) stamp(p, 'sb lane pier', x, 0, 0, (q) => { q.box(T, -0.2, 0.2, 4.6, 7.55, 0, 0.12, true); q.box(T, -0.25, 0.25, 4.45, 4.7, 0, 0.18, true); q.prism(T, [[-0.2, 7.55], [0.2, 7.55], [0.3, 7.95], [-0.3, 7.95]], 0, 0.16); q.detail(0.05, () => { for (const s of [-1, 1]) curl(q, T, s * 0.23, 7.86, 0.07, s, 0.1, 0.22); sprig(q, T, 0, 7.56, Math.PI / 2, 0.3, 0.2, 0.16, 0.06); }); q.box(T, -0.32, 0.32, 7.95, 8.05, 0, 0.22, true); });
  // cooling machine before a window, as in the picture
  p.box('#b3b4af', 3.75, 4.7, 4.85, 5.75, 0.05, 0.4, true); p.detail(0.03, () => { p.arc('#6a6c6b', 4.15, 5.3, 0.06, 0.3, 0.4, 0.405, 0, Math.PI * 2, 14); for (let k = 0; k < 8; k++) p.box('#8c8e8b', 4.5, 4.66, 4.95 + k * 0.09, 4.98 + k * 0.09, 0.4, 0.404); });
  const shops: Array<[number, number, 'fashion' | 'fashion2' | 'men' | 'bags', boolean]> = [[0.75, 3.35, 'fashion', false], [3.6, 4.8, 'fashion', true], [5.05, 7.7, 'fashion', false], [8.6, 11.2, 'men', false], [11.45, 12.65, 'men', true], [12.9, 15.4, 'men', false]]; p.wall(BL, 0, E, 0, 3.75, [...shops.map(([a, b, , d]): Win => ({ x: (a + b) / 2, w: b - a, lo: d ? 0.05 : 0.5, hi: 3.2 })), { x: 16.8, w: 1.4, lo: 0, hi: 2.9 }], 0.05, 0.35); for (const [a, b, kind, d] of shops) p.shop(kind, a, b, d ? 0.05 : 0.5, 3.2, -0.2, { frame: BL, door: d, unit: a < 8 ? [0.75, 7.7] : [8.6, 15.4] });
  leaves(p, 'sash#493932', 16.8, 1.4, 0, 2.9, -0.29);
  p.box('#8a847b', 16.1, 17.5, -0.12, 0.05, -0.3, 0.11);
  p.quad('metal#3a3a3a', [0, 3.78, 0.85], [15.9, 3.78, 0.85], [15.9, 4.4, 0.02], [0, 4.4, 0.02]); p.quad(BL, [15.9, 3.76, 0.85], [0, 3.76, 0.85], [0, 3.76, 0.02], [15.9, 3.76, 0.02], 0.6); p.box(BL, 0, 15.9, 3.7, 3.82, 0.8, 0.87, true); for (const [x, f] of [[0, 1], [15.9, 0]]) p.tri(BL, ...((f ? [[x, 3.76, 0], [x, 3.76, 0.85], [x, 4.4, 0.02]] : [[x, 3.76, 0.85], [x, 3.76, 0], [x, 4.4, 0.02]]) as [V3, V3, V3])); p.box(T, 15.9, E, 3.75, 4.3, 0, 0.05, true); p.detail(0.04, () => p.text('sash#3c3b39', 'GUYS+DOLLS', 4.2, 3.36, 0.24, 0.06, 0.03, 6.4));
  // the lit yellow box
  const x = 1.0; for (const e of [1, -1]) p.on(e > 0 ? [x + 0.13, 2.1] : [x - 0.13, 0.95], e > 0 ? [x + 0.13, 0.95] : [x - 0.13, 2.1], (q, l) => { q.box('glow#d9cb72', 0.05, l - 0.05, 3.1, 3.98, 0, 0.012); q.detail(0.04, () => { q.text('sash#26241f', 'GUYS+DOLLS', l / 2, 3.42, 0.1, 0.014, 0, 6.6); q.text('sash#26241f', 'MODE', l / 2 - 0.1, 3.2, 0.17, 0.014, 0, 6); }); }); p.box(BL, x - 0.13, x + 0.13, 3.05, 4.03, 0.95, 2.1, true); p.limb('iron#262626', [x, 3.95, 0], [x, 3.95, 1.0], 0.03, 0.03, 5);
  panels(p, E, 19.9, BROWN); niche(p, 21.4, 3.0, 1.35, false); panels(p, 22.9, LS, BROWN2, 23.6); brow(p, E, LS); upper(p, LS, XS, [0, 7], [3.8, 9.6, 15.2, 21.0], [1, 1]); teeth(p, LS); ledges(p, [[0, 0], [LS, 0]]);
};
const seq = (a: number, b: number): number[] => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const BANK: FrontPlan = {
  house: 'context-677', photos: ['commons:Wien 01 Hoher Markt a.jpg', 'commons:Haus-Wipplingerstraße 3-01.jpg', 'commons:Wien-Innenstadt, die Schultergasse.JPG', 'commons:Wipplinger Straße 1.jpg', 'commons:Schultergasse, Wien.jpeg', 'pmx:4132d5a6-6856-4b4b-9d0b-0a288147ff95'], shop: -1, open: true, bare: seq(5, 36), top: EAVES, wall: WALL, trim: T, sashes: SASH,
  lines: [{ edges: [5, 6], at: [0.5] }, { edges: seq(7, 25), at: [0.5] }, { edges: seq(26, 34), at: [0.5] }, { edges: [35, 36], at: [0.5] }], rows: [NONE],
  members: [place(0, LS, []).put('sbLane'), place(1, LH, []).put('sbSquare'), place(2, LA, []).put('sbWest'), place(3, LB, []).put('sbGate')] as FrontMember[],
};
export const fronts: FrontPlan[] = [BANK];

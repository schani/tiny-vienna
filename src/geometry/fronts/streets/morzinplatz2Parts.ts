import { type Mat, Part } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance, type Pt } from './laneKit';
import { band, cap, win } from './sterngasse11';
import { acan, knob, volute } from './vorlaufhofParts';
import { cheek, leafage } from './wollzeileOdd';

/** Pieces of Morzinplatz 2: windows of the five storeys with their hoods, columns, parapets, rough stone. See morzinplatz2.photos.md. */
type V3 = [number, number, number];
export const WALL = '#cdcac2', LOW = '#c5c2ba', TRIM = '#d1cec6', JOINT = '#928e86', SHADE = '#aca89f', LEAD: Mat = 'sash#5b5b58', PALE: Mat = 'sash#c9c8c3';
export const S1 = { lo: 1.64, hi: 3.92 }, S2 = { lo: 5.96, hi: 8.1 }, S3 = { lo: 10.02, hi: 12.48 }, S4 = { lo: 14.42, hi: 16.4 }, S5 = { lo: 18.46, hi: 20.14 };
/** three short railings of white iron before a window */
const rail = (g: Part, x: number, w: number, y: number): void => g.detail(0.02, () => { g.box(PALE, x - w / 2, x + w / 2, y + 0.24, y + 0.265, -0.06, -0.04, true); for (const s of w > 1.7 ? [-0.25, 0.25] : [0]) for (const k of [-1, 1]) { g.limb(PALE, [x + s * w, y + 0.02, -0.05], [x + s * w + k * 0.12, y + 0.24, -0.05], 0.012, 0.012, 4); g.limb(PALE, [x + s * w + k * 0.12, y + 0.04, -0.05], [x + s * w + k * 0.04, y + 0.2, -0.05], 0.012, 0.012, 4); } });
/** stone with an uneven face */
export const rough = (g: Part, a: number, b: number, y0: number, y1: number, z: number, seed: number, out = 0.045): void => {
  const n = Math.max(2, Math.round((b - a) / 0.17)), m = Math.max(2, Math.round((y1 - y0) / 0.17)), at = (i: number, j: number): V3 => [a + ((b - a) * (i + (i && i < n ? 0.5 * chance(seed + j, i * 3.7) - 0.25 : 0))) / n, y0 + ((y1 - y0) * (j + (j && j < m ? 0.5 * chance(seed + i, j * 2.9) - 0.25 : 0))) / m, z + out * (i === 0 || j === 0 || i === n || j === m ? 0.3 : 0.45 + 0.55 * chance(seed * 3 + i * 7.31, j * 5.17 + i + 3))]; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) g.quad(LOW, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
};
/** thin dark line round a sunk field */
export const rim = (g: Part, a: number, b: number, y0: number, y1: number, z: number, t = 0.022, m: Mat = JOINT): void => { for (const [u, v, p, q] of [[a, b, y0, y0 + t], [a, b, y1 - t, y1], [a, a + t, y0, y1], [b - t, b, y0, y1]]) g.flat(m, u, v, p, q, z); };
/** row of balusters between a and b */
export const balusters = (g: Part, a: number, b: number, y0: number, y1: number, z: number, step = 0.18): void => { const n = Math.max(1, Math.round((b - a) / step)), h = y1 - y0; g.curve(() => { for (let k = 0; k < n; k++) g.lathe(TRIM, ([[0.045, 0], [0.07, 0.32], [0.026, 0.78], [0.05, 1]] as Pt[]).map(([r, u]): Pt => [r, y0 + u * h]), a + ((k + 0.5) * (b - a)) / n, z, 5, -1.77, 1.77); }); };
/** horizontal joints of the plaster from a to b */
export const lines = (g: Part, a: number, b: number, ys: number[], z = 0.004): void => { if (b - a > 0.05) for (const y of ys) g.flat(JOINT, a, b, y - 0.013, y + 0.013, z); };

/** wide windows over the shops */
export const mezz = (g: Part, x: number, w: number, seed: number): void => { win(g, x, w, S1, 0.64, PALE, seed); if (w > 1.7) g.box(PALE, x - 0.13, x + 0.13, S1.lo, S1.hi, -0.3, -0.14); g.box(TRIM, x - w / 2, x + w / 2, S1.lo - 0.05, S1.lo + 0.01, -0.3, 0.03, true); rail(g, x, w, S1.lo); };
/** parapet with balusters under a window of the first storey */
export const lowRail = (g: Part, x: number, w: number): void => { g.flat('#7c7870', x - w / 2, x + w / 2, 0.9, 1.46, 0.005); balusters(g, x - w / 2 + 0.03, x + w / 2 - 0.03, 0.92, 1.45, 0.07, 0.185); };
/** pier with rough courses, a row of studs and a toothed cap */
export const block = (g: Part, a: number, b: number, seed: number, l = 0, r = 0): void => {
  g.box(LOW, a, b, 1.6, 1.98, 0, 0.06); g.box(LOW, a, b, 1.98, 4.06, 0, 0.03); for (const [k, y] of [2.0, 2.54, 3.08].entries()) rough(g, a + 0.02 + l, b - 0.02 - r, y + 0.03, y + 0.52, 0.03, seed + k * 7); for (const y of [2.0, 2.545, 3.085, 3.625]) g.flat('#7f7b73', a, b, y - 0.012, y + 0.022, 0.034); const c = b - a; g.detail(0.03, () => { for (let k = 0; k < Math.round(c / 0.24); k++) knob(g, TRIM, [a + ((k + 0.5) * c) / Math.round(c / 0.24), 3.74, 0.03], [0.04, 0.04, 0.025], 5); });
  g.box(TRIM, a, b, 3.82, 3.86, 0, 0.07); g.dentils(TRIM, a, b, 3.86, 3.97, 0.03, 0.12, 0.085); g.box(TRIM, a - 0.03, b + 0.03, 3.97, 4.07, 0, 0.16); rough(g, a + 0.06 + l, b - 0.06 - r, 0.98, 1.4, 0.11, seed + 40, 0.03);
};
/** pilaster with a hanging ornament */
export const ornament = (g: Part, x: number, w: number): void => stamp(g, `mp2 ornament ${w.toFixed(2)}`, x, 0, 0, (q) => { const e = w / 2; q.box(TRIM, -e, e, 1.6, 1.86, 0, 0.1); q.box(TRIM, -e + 0.04, e - 0.04, 1.86, 3.78, 0, 0.06); rim(q, -e + 0.11, e - 0.11, 1.98, 3.6, 0.063); for (let k = 0; k < 5; k++) { const y = 2.14 + k * 0.29; knob(q, TRIM, [0, y + 0.06, 0.065], [0.06, 0.085, 0.04], 5); for (const s of [-1, 1]) { volute(q, TRIM, s * 0.1, y, 0.065, k % 2 ? s : -s, 0.06, 0.095, 5, true); if (k % 2) leafage(q, TRIM, s * 0.03, y + 0.1, 0.13, 2, 0.065, s > 0 ? 0.3 : 1.9, s > 0 ? 1.2 : 2.8); } } q.box(TRIM, -e, e, 3.7, 3.76, 0, 0.09); q.dentils(TRIM, -e, e, 3.86, 3.97, 0.03, 0.12, 0.085); q.box(TRIM, -e - 0.03, e + 0.03, 3.97, 4.07, 0, 0.16); rim(q, -e + 0.08, e - 0.08, 0.98, 1.4, 0.123); });

/** plain window between rough courses */
export const second = (g: Part, x: number, w: number, seed: number): void => { win(g, x, w, S2, 0.62, PALE, seed); for (const s of [-1, 1]) g.box(TRIM, s < 0 ? x - w / 2 - 0.06 : x + w / 2, s < 0 ? x - w / 2 : x + w / 2 + 0.06, S2.lo, S2.hi + 0.06, 0, 0.02); g.box(TRIM, x - w / 2, x + w / 2, S2.hi, S2.hi + 0.06, 0, 0.02); };
/** courses of the second storey between two windows: joints, uneven stones here and there */
export const courses = (g: Part, a: number, b: number, seed: number): void => { if (b - a < 0.12) return; const ys = [6.4, 6.84, 7.28, 7.72, 8.14], w = b - a; lines(g, a, b, ys, 0.005); if (w > 0.7) [5.96, ...ys].forEach((y, k) => { const u = a + w * (k % 2 ? 0.36 : 0.62), h = (ys[k] ?? 8.32) - y; g.flat(JOINT, u - 0.011, u + 0.011, y, y + h, 0.005); if (w > 0.9 && k < 5 && chance(seed, k) < 0.55) rough(g, k % 2 ? a + 0.03 : u + 0.03, k % 2 ? u - 0.03 : b - 0.03, y + 0.03, y + h - 0.03, 0.002, seed + k, 0.022); }); };
/** lion's head under the ledge */
export const lion = (g: Part, x: number): void => stamp(g, 'mp2 lion', x, 8.12, 0, (q) => { cheek(q, TRIM, [[0, 0], [0.16, 0.03], [0.24, 0.2], [0.3, 0.44], [0.52, 0.56], [0.56, 0.62], [0, 0.62]], 0, 0.34); knob(q, TRIM, [0, 0.3, 0.24], [0.16, 0.18, 0.14], 8); knob(q, TRIM, [0, 0.2, 0.34], [0.09, 0.07, 0.09], 6); for (const s of [-1, 1]) { knob(q, TRIM, [s * 0.13, 0.4, 0.22], [0.07, 0.08, 0.08], 5); knob(q, TRIM, [s * 0.15, 0.2, 0.2], [0.07, 0.13, 0.08], 5); knob(q, JOINT, [s * 0.055, 0.33, 0.35], [0.022, 0.016, 0.02], 4); } acan(q, TRIM, 0, -0.1, 0.2, 0.2, 0.12, 0.06); });

/** column whose lower part is wrapped in leaves, on its pedestal */
export const column = (g: Part, x: number): void => stamp(g, 'mp2 column', x, 0, 0, (q) => {
  const z = 0.16, a0 = -2.07, a1 = 2.07; q.box(TRIM, -0.24, 0.24, 9.08, 9.98, 0, 0.32); rim(q, -0.15, 0.15, 9.3, 9.75, 0.323); q.box(TRIM, -0.27, 0.27, 9.93, 10.04, 0, 0.37); q.box(TRIM, -0.19, 0.19, 10.04, 10.1, 0, 0.33);
  q.curve(() => { q.lathe(TRIM, [[0.185, 10.1], [0.18, 10.18], [0.15, 10.2], [0.155, 10.8], [0.175, 10.86], [0.145, 10.9], [0.12, 12.52], [0.15, 12.56]], 0, z, 7, a0, a1); }); for (const u of [-0.75, 0, 0.75]) { const s = Math.sin(u), c = Math.cos(u); knob(q, TRIM, [s * 0.15, 10.42, z + c * 0.15], [0.075, 0.14, 0.05], 5); knob(q, TRIM, [s * 0.15, 10.68, z + c * 0.15], [0.05, 0.06, 0.05], 5); }
  for (const s of [-1, 1]) volute(q, TRIM, s * 0.13, 12.63, 0.085, s, 0.06, z + 0.17, 6); q.box(TRIM, -0.12, 0.12, 12.56, 12.7, 0, z + 0.13); q.box(TRIM, -0.2, 0.2, 12.7, 12.79, 0, z + 0.19);
});
/** arched opening with its mouldings, roundels and wedge stone */
const arch = (g: Part, x: number, w: number, wide = false): void => stamp(g, `mp2 arch ${w} ${wide}`, x, 0, 0, (q) => {
  const e = w / 2, y = S3.hi - e; for (const [a, b, d] of [[e, e + 0.17, 0.04], [e + 0.17, e + 0.25, 0.085]]) { q.arc(TRIM, 0, y, a, b, 0, d, 0, Math.PI, 10); for (const s of [-1, 1]) q.box(TRIM, s < 0 ? -b : a, s < 0 ? -a : b, S3.lo, y - 0.1, 0, d * 0.75); }
  for (const s of [-1, 1]) { q.box(TRIM, s < 0 ? -e - 0.3 : e - 0.02, s < 0 ? -e + 0.02 : e + 0.3, y - 0.1, y + 0.01, 0, 0.11); q.arc(TRIM, s * (e + 0.16), 12.48, 0.05, 0.08, 0, 0.05, 0, Math.PI * 2, 7); leafage(q, TRIM, s * (e + 0.05), 12.52, 0.12, 2, 0.02, s > 0 ? 1.2 : 1.4, s > 0 ? 1.8 : 2.0); }
  q.prism(TRIM, [[-0.075, 12.46], [0.075, 12.46], [0.12, 12.78], [-0.12, 12.78]], 0, 0.17); volute(q, TRIM, 0, 12.68, 0.075, 1, 0.17, 0.22, 6); acan(q, TRIM, 0, 12.44, 0.2, 0.12, 0.16, 0.05);
});
const HOOD: Pt[] = [[-0.02, 0], [0.05, 0.01], [0.08, 0.08], [0.12, 0.1], [0.3, 0.13], [0.33, 0.21], [0.38, 0.24], [0.41, 0.31], [-0.02, 0.32]];
/** round or pointed gable: ledge below, curved mouldings above, sunk field with small teeth */
const gable = (g: Part, h: number, r: number, round: boolean): void => {
  cap(g, -h + 0.05, h - 0.05, [[-0.02, 0], [0.05, 0.01], [0.08, 0.06], [0.28, 0.09], [0.3, 0.16], [0.36, 0.2], [-0.02, 0.21]], TRIM); g.dentils(TRIM, -h + 0.16, h - 0.16, -0.075, 0, 0, 0.13, 0.17); const n = round ? 8 : 2, top: Pt[] = Array.from({ length: n + 1 }, (_, i): Pt => { const t = -1 + (2 * i) / n; return [t * h, round ? r * (Math.sqrt(1.35 - t * t) - Math.sqrt(0.35)) / (Math.sqrt(1.35) - Math.sqrt(0.35)) : r * (1 - Math.abs(t))]; }), b = 0.29, cut = (k: number): Pt[] => top.map(([u, v]) => [u * (1 - k), v]);
  g.curve(() => { band(g, LEAD, top, b + 0.014, 0.015, 0.42); band(g, TRIM, top, b, 0.07, 0.41); band(g, TRIM, cut(0.04), b - 0.06, 0.06, 0.32); band(g, TRIM, cut(0.1), b - 0.11, 0.05, 0.16); }); const inner = cut(0.1).map(([u, v]): Pt => [u, v + b - 0.13]); g.prism(WALL, [[-h * 0.9, 0.18], [h * 0.9, 0.18], ...[...inner].reverse()], 0, 0.06);
  g.detail(0.03, () => { for (let k = 0; k < 7; k++) { const u = (-0.51 + k * 0.17) * h, v = round ? r * 0.72 * Math.sqrt(1 - (u / h) ** 2) : r * 0.86 * (1 - Math.abs(u) / h); if (v > 0.12) g.box(TRIM, u - 0.045, u + 0.045, v * 0.72 + 0.12, v + 0.1, 0.06, 0.11); } rim(g, -h * 0.55, h * 0.55, 0.2, 0.225, 0.13); });
};
/** arched window of the great storey: straight hood on strips, or round gable on columns or on strips */
export const third = (g: Part, x: number, w: number, kind: 'flat' | 'columns' | 'strips' | 'none', seed: number): void => {
  const y = S3.hi - w / 2, z = -0.26; g.pane({ x, w, lo: S3.lo, hi: S3.hi, arch: true }, z, PALE, 1, 1, 0.08, '#3a4a54'); g.box(PALE, x - w / 2, x + w / 2, y - 0.3, y - 0.19, z, z + 0.08, true); g.box(PALE, x - 0.055, x + 0.055, S3.lo, y - 0.25, z, z + 0.06); for (const s of [-1, 1]) if (chance(seed, s + 4) < 0.5) g.flat('sash#bfbfb9', s < 0 ? x - w / 2 + 0.08 : x + 0.06, s < 0 ? x - 0.06 : x + w / 2 - 0.08, S3.lo + 0.08, y - 0.3, z + 0.01); arch(g, x, w);
  // parapet
  g.flat('#8f8b82', x - w / 2, x + w / 2, 9.2, 9.78, 0.005); balusters(g, x - w / 2 + 0.02, x + w / 2 - 0.02, 9.22, 9.76, 0.08, 0.18); g.box(TRIM, x - w / 2 - 0.28, x + w / 2 + 0.28, 9.76, 9.94, 0, 0.17, true); if (kind === 'none') return;
  stamp(g, `mp2 third ${kind}`, x, 0, 0, (q) => { if (kind !== 'columns') for (const s of [-1, 1]) { q.box(TRIM, s < 0 ? -0.93 : 0.8, s < 0 ? -0.8 : 0.93, 9.94, 12.8, 0, 0.05); q.box(TRIM, s < 0 ? -0.99 : 0.55, s < 0 ? -0.55 : 0.99, 9.08, 9.94, 0, 0.12); q.box(TRIM, s < 0 ? -0.96 : 0.77, s < 0 ? -0.77 : 0.96, 11.8, 11.95, 0, 0.08); }
    if (kind === 'flat') { q.box(TRIM, -0.95, 0.95, 12.8, 12.98, 0, 0.08); const h = new Part(); cap(h, -1.1, 1.1, HOOD, TRIM); h.dentils(TRIM, -0.96, 0.96, -0.07, 0, 0, 0.12, 0.15); cap(h, -1.11, 1.11, [[-0.02, 0.3], [0.42, 0.3], [0.41, 0.325], [0.05, 0.4], [-0.02, 0.4]], LEAD); q.add(h, 0, 12.98, 0); return; }
    const e = kind === 'columns' ? 1.14 : 1.0; q.box(TRIM, -e, e, 12.79, 12.93, 0, kind === 'columns' ? 0.34 : 0.12); q.box(WALL, -e + 0.03, e - 0.03, 12.93, 13.12, 0, kind === 'columns' ? 0.31 : 0.09); if (kind === 'strips') cap(q, -1.05, 1.05, [[-0.02, 12.72], [0.06, 12.74], [0.2, 12.8], [0.22, 12.86], [-0.02, 12.88]], TRIM); const h = new Part(); gable(h, 1.3, 0.5, true); q.add(h, 0, 13.12, 0); });
  if (kind === 'columns') for (const s of [-1, 1]) column(g, x + s * 0.91);
};
/** window of the fourth storey with a pointed or round gable */
export const fourth = (g: Part, x: number, w: number, kind: 'round' | 'point' | 'none', seed: number): void => {
  win(g, x, w, S4, 0.63, PALE, seed); if (w > 1.2) g.box(PALE, x - 0.1, x + 0.1, S4.lo, S4.hi, -0.29, -0.16); stamp(g, `mp2 fourth ${w} ${kind}`, x, 0, 0, (q) => { const e = w / 2; for (const s of [-1, 1]) { q.box(TRIM, s < 0 ? -e - 0.14 : e, s < 0 ? -e : e + 0.14, S4.lo, S4.hi + 0.14, 0, 0.05); q.box(TRIM, s < 0 ? -e - 0.19 : e + 0.14, s < 0 ? -e - 0.14 : e + 0.19, S4.lo, S4.hi + 0.19, 0, 0.08); q.box(WALL, s < 0 ? -e - 0.36 : e + 0.19, s < 0 ? -e - 0.19 : e + 0.36, S4.lo, 16.5, 0, 0.035); knob(q, TRIM, [s * (e + 0.38), 16.16, 0.05], [0.07, 0.05, 0.05], 5); }
    q.box(TRIM, -e, e, S4.hi, S4.hi + 0.14, 0, 0.05); q.box(TRIM, -e - 0.14, e + 0.14, S4.hi + 0.14, S4.hi + 0.19, 0, 0.08); if (kind === 'none') return; const round = kind === 'round', h = new Part(), hw = round ? 1.08 : e + 0.76; gable(h, hw, round ? 0.52 : 0.54, round); q.add(h, 0, 16.86, 0); q.box(TRIM, -e - 0.3, e + 0.3, 16.6, 16.79, 0, 0.03); q.arc(TRIM, 0, 16.69, 0.03, 0.06, 0.03, 0.05, 0, Math.PI * 2, 8); if (round) for (const s of [-1, 1]) q.prism(TRIM, [[s * 0.17, 16.63], [s * 0.17 + 0.06, 16.69], [s * 0.17, 16.75], [s * 0.17 - 0.06, 16.69]], 0.03, 0.045); else rim(q, -e * 0.7, e * 0.7, 16.63, 16.76, 0.035);
    for (const s of [-1, 1]) { const u = s * (e + 0.29); if (round) { cheek(q, TRIM, [[0, 0], [0.12, 0.02], [0.2, 0.15], [0.26, 0.4], [0, 0.4]].map(([a, b]): Pt => [a, b + 16.46]), u, 0.24); knob(q, TRIM, [u, 16.66, 0.2], [0.13, 0.12, 0.08], 6); volute(q, TRIM, u, 16.78, 0.1, s, 0.1, 0.28, 6); acan(q, TRIM, u, 16.4, 0.2, 0.2, 0.08, 0.1); } else { cheek(q, TRIM, [[0, 0], [0.08, 0.02], [0.1, 0.4], [0.2, 0.6], [0.22, 0.72], [0, 0.72]].map(([a, b]): Pt => [a, b + 16.14]), u, 0.15); volute(q, TRIM, u, 16.74, 0.075, s, 0.1, 0.24, 6); acan(q, TRIM, u, 16.1, 0.26, 0.15, 0.07, 0.05); } } });
};
/** sill of the fourth storey on two small consoles */
export const sill = (g: Part, x: number): void => stamp(g, 'mp2 sill', x, 0, 0, (q) => { cap(q, -1.0, 1.0, [[-0.02, 14.12], [0.08, 14.13], [0.12, 14.2], [0.26, 14.24], [0.29, 14.33], [-0.02, 14.35]], TRIM); cap(q, -1.01, 1.01, [[-0.02, 14.33], [0.3, 14.33], [0.29, 14.35], [0.02, 14.42], [-0.02, 14.42]], LEAD); for (const s of [-1, 1]) { cheek(q, TRIM, [[0, 13.8], [0.1, 13.82], [0.2, 13.98], [0.24, 14.13], [0, 14.13]], s * 0.72, 0.22); knob(q, TRIM, [s * 0.72, 13.97, 0.18], [0.09, 0.1, 0.06], 6); } });
/** running leaves under the sills */
export const relief = (g: Part, a: number, b: number): void => { const n = Math.max(1, Math.round((b - a) / 0.34)), w = (b - a) / n; for (let k = 0; k < n; k++) stamp(g, `mp2 relief ${k % 2}`, a + (k + 0.5) * w, 13.93, 0, (q) => { const s = k % 2 ? 1 : -1; volute(q, TRIM, -0.05, 0.02 * s, 0.09, s, 0, 0.05, 6, true); leafage(q, TRIM, 0.05, 0, 0.15, 3, 0.02, s > 0 ? 0.2 : -1.1, s > 0 ? 1.1 : -0.2); }); };
/** window of the top storey between two flat pilasters */
export const fifth = (g: Part, x: number, w: number, seed: number): void => { win(g, x, w, S5, 0.6, PALE, seed); stamp(g, `mp2 fifth ${w}`, x, 0, 0, (q) => { const e = w / 2; q.box(TRIM, -e, e, 18.2, 18.48, 0, 0.05, true); for (const s of [-1, 1]) { const c = s * (e + 0.19); q.box(TRIM, c - 0.17, c + 0.17, 18.2, 20.2, 0, 0.05); q.box(TRIM, c - 0.18, c + 0.18, 18.2, 18.34, 0, 0.075); q.box(TRIM, c - 0.19, c + 0.19, 20.02, 20.07, 0, 0.09); q.box(TRIM, c - 0.21, c + 0.21, 20.12, 20.22, 0, 0.12); } }); };
/** sunk field between two pilasters of the top storey */
export const field = (g: Part, a: number, b: number): void => { if (b - a < 0.3) return; for (const [u, v, p, q] of [[a, b, 18.42, 18.47], [a, b, 19.93, 19.98], [a, a + 0.045, 18.47, 19.93], [b - 0.045, b, 18.47, 19.93]]) g.box(TRIM, u, v, p, q, 0, 0.03); rim(g, a + 0.05, b - 0.05, 18.48, 19.92, 0.004, 0.018, SHADE); };
/** bracket under the main ledge */
export const modillion = (g: Part, x: number): void => stamp(g, 'mp2 modillion', x, 20.96, 0, (q) => { cheek(q, TRIM, [[0, 0], [0.14, 0.01], [0.24, 0.12], [0.48, 0.17], [0.66, 0.14], [0.74, 0.2], [0.76, 0.34], [0, 0.34]], 0, 0.2); knob(q, TRIM, [0, 0.2, 0.74], [0.1, 0.08, 0.06], 6); knob(q, JOINT, [0, 0.21, 0.79], [0.03, 0.03, 0.02], 5); acan(q, TRIM, 0, -0.02, 0.18, 0.18, 0.14, 0.12); });
/** corner stones, scratched when they stand at the street corner */
export const quoin = (g: Part, a: number, b: number, y0: number, y1: number, scratched: boolean): void => { const n = Math.round((y1 - y0) / 0.37), h = (y1 - y0) / n; for (let k = 0; k < n; k++) { const y = y0 + k * h; g.box(TRIM, a, b, y + 0.03, y + h - 0.015, 0, 0.055); if (scratched) g.detail(0.015, () => { for (let i = 0; i < 7; i++) { const u = a + 0.07 + ((b - a - 0.14) * i) / 6; g.flat(SHADE, u - 0.012, u + 0.012, y + 0.07, y + h - 0.06, 0.058); } }); } };

import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance, sprig, type Pt } from './laneKit';
import { GLASS } from './councilKit';
import { cheek } from './wollzeileOdd';

/** What the two fronts and the round corner of the Vorlauf-Hof share: banded piers, sashes, capitals, hoods and the profiles that run round the house. */
export const WALL = '#cfcabe', TRIM = '#d3cec3', FIELD = '#c9c4b7', JOINT = '#8f8a7f', LEAD: Mat = 'sash#5b5a56', WHITE: Mat = 'sash#d3d2cb', BLACK: Mat = 'sash#242322', IRON: Mat = 'iron#232426';
type V3 = [number, number, number];
export const CAP = 12.1, SPAN = 1.32, BACK = -0.45, DEEP = -0.18, /** where the two houses meet in the Sterngasse, metres along the front */ SEAM = 14.99;

/** courses of plaster with a joint between them, returned into the openings beside */
export const banded = (g: Part, a: number, b: number, y0: number, y1: number, n: number, z = 0, back = BACK): void => { const h = (y1 - y0) / n; g.box(JOINT, a === SEAM ? a : a + 0.03, b === SEAM ? b : b - 0.03, y0, y1, back, z - 0.03); for (let k = 0; k < n; k++) g.box(WALL, a, b, y0 + k * h + 0.03, y0 + (k + 1) * h, back, z); };
/** front half of a small round body in few faces */
export const knob = (g: Part, m: Mat, [x, y, z]: V3, [a, b, c]: V3, n = 6): void => g.curve(() => { const at = (t: number, k: number): V3 => [x + Math.cos((k * 2 * Math.PI) / n) * Math.sin(t) * a, y + Math.sin((k * 2 * Math.PI) / n) * Math.sin(t) * b, z + Math.cos(t) * c]; for (let k = 0; k < n; k++) { g.tri(m, at(0, 0), at(0.85, k), at(0.85, k + 1)); g.quad(m, at(0.85, k), at(Math.PI / 2, k), at(Math.PI / 2, k + 1), at(0.85, k + 1)); } });
/** scroll: a flat ring that opens to one side with a knob in it */
export const volute = (g: Part, m: Mat, x: number, y: number, r: number, s: number, z0: number, z: number, n = 9, low = false): void => { const at = (k: number, f: number): Pt => { const a = (s > 0 ? 1 : -1) * ((k / n) * 5.2 - 0.6), q = r * f * (1 - 0.035 * k); return [x + (s > 0 ? 1 : -1) * Math.cos(a) * q * (s > 0 ? 1 : 1), y + Math.sin(a) * (s > 0 ? 1 : -1) * q]; };
  g.curve(() => { for (let k = 0; k < n; k++) { const [a, b, c, d] = [at(k, 0.55), at(k, 1), at(k + 1, 1), at(k + 1, 0.55)], ccw = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0; if (ccw) { g.quad(m, [...a, z], [...b, z], [...c, z], [...d, z]); if (!low) g.quad(m, [...b, z], [...b, z0], [...c, z0], [...c, z]); } else { g.quad(m, [...d, z], [...c, z], [...b, z], [...a, z]); if (!low) g.quad(m, [...c, z], [...c, z0], [...b, z0], [...b, z]); } } }); knob(g, m, [x, y, z0 + (z - z0) * 0.5], [r * 0.45, r * 0.45, (z - z0) * 0.62]); };
/** casement of two leaves under a transom, some with blinds or curtains */
export const sash = (g: Part, x: number, lo: number, w: number, h: number, z: number, seed: number, o: { cross?: number; arch?: boolean; upper?: boolean; one?: boolean } = {}): void => {
  const t = lo + h * (o.cross ?? 0.66), e = w / 2; g.pane({ x, w, lo, hi: lo + h, arch: o.arch }, z, WHITE, 1, 1, 0.07, GLASS); g.box(WHITE, x - e, x + e, t - 0.05, t + 0.05, z, z + 0.075, true);
  if (!o.one) g.box(WHITE, x - 0.055, x + 0.055, lo, t, z, z + 0.065, true); if (o.upper) g.box(WHITE, x - 0.035, x + 0.035, t, lo + h - (o.arch ? 0.02 : 0), z, z + 0.05, true);
  const c = chance(seed, 3); if (c < 0.35 && !o.arch) g.flat('sash#bcb9ae', x - e + 0.07, x + e - 0.07, t + 0.05, lo + h - 0.07, z + 0.012); for (const s of [-1, 1]) if (chance(seed, s + 7) < 0.42) g.flat('sash#c3c0b6', s < 0 ? x - e + 0.07 : x + 0.06, s < 0 ? x - 0.06 : x + e - 0.07, lo + 0.07, t - 0.05, z + 0.012);
};
/** leaf of acanthus that rolls over at its tip */
export const acan = (g: Part, m: Mat, x: number, y: number, h: number, w: number, z: number, out: number, lean = 0): void => {
  const R: Array<[number, number, number]> = [[0, 0.62, 0], [0.4, 1, 0.12], [0.76, 0.86, 0.5], [1, 0.5, 1], [0.86, 0.2, 1.12]], at = (k: number, s: number): V3 => { const [u, v, d] = R[k]; return [x + lean * u * h + (s * v * w) / 2, y + u * h, z + d * out + (s ? 0 : 0.035)]; };
  for (let k = 0; k + 1 < R.length; k++) for (const s of [-1, 0]) g.quad(m, at(k, s), at(k, s + 1), at(k + 1, s + 1), at(k + 1, s));
};
/** composite capital of a pilaster 0.82 m wide; the wall stands at z = 0 */
export const capital = (g: Part, x: number, z = 0): void => stamp(g, 'vh capital', x, 18.24, z, (q) => {
  q.box(TRIM, -0.45, 0.45, 0, 0.07, DEEP, 0.05, true); q.box(TRIM, -0.37, 0.37, 0.07, 0.74, DEEP, 0.05, true); q.box(TRIM, -0.5, 0.5, 0.75, 0.86, DEEP, 0.2, true); q.box(TRIM, -0.44, 0.44, 0.69, 0.75, DEEP, 0.13, true);
  for (const u of [-0.27, 0, 0.27]) acan(q, TRIM, u, 0.07, 0.36, 0.27, 0.05, 0.16, u * 0.3); for (const u of [-0.15, 0.15]) acan(q, TRIM, u, 0.22, 0.4, 0.24, 0.05, 0.14, u);
  for (const s of [-1, 1]) { volute(q, TRIM, s * 0.39, 0.6, 0.15, -s, 0.03, 0.22); q.limb(TRIM, [s * 0.1, 0.42, 0.09], [s * 0.34, 0.7, 0.14], 0.03, 0.045, 5); } knob(q, TRIM, [0, 0.76, 0.2], [0.11, 0.1, 0.06]); knob(q, TRIM, [0, 0.6, 0.08], [0.16, 0.07, 0.06]);
});
/** hood of the third storey: consoles, two wings and an arch between them with a mask over a shell */
export const hood = (g: Part, x: number, z: number): void => stamp(g, 'vh hood', x, 14.4, z, (q) => {
  for (const s of [-1, 1]) {
    { const c = new Part(); cheek(c, TRIM, [[0, 0.02], [0.05, 0.02], [0.09, 0.16], [0.13, 0.34], [0.26, 0.5], [0.28, 0.64], [0, 0.64]], 0, 0.17); q.add(c, s * 0.56, 0, 0); } knob(q, TRIM, [s * 0.56, 0.1, 0.09], [0.1, 0.12, 0.07]);
    const [a, b] = [s * 0.34, s * 0.8]; for (const [y0, y1, d, e] of [[0.64, 0.7, 0.29, 0], [0.7, 0.78, 0.34, 0.04], [0.78, 0.85, 0.4, 0.08]]) q.box(TRIM, Math.min(a, b + s * e), Math.max(a, b + s * e), y0, y1, 0, d, true);
    q.quad(LEAD, ...((s < 0 ? [[b + s * 0.09, 0.85, 0.41], [a, 0.85, 0.41], [a, 0.93, 0], [b + s * 0.09, 0.93, 0]] : [[a, 0.85, 0.41], [b + s * 0.09, 0.85, 0.41], [b + s * 0.09, 0.93, 0], [a, 0.93, 0]]) as [V3, V3, V3, V3]));
    for (let k = 0; k < 4; k++) knob(q, TRIM, [s * (0.2 + k * 0.085), 0.34 - 0.05 * Math.sin((k * Math.PI) / 3) - k * 0.03, 0.09], [0.055, 0.05, 0.05]); acan(q, TRIM, s * 0.34, 0.5, 0.26, 0.16, 0.02, 0.09, s * 0.5);
  }
  q.box(TRIM, -0.7, 0.7, 0.5, 0.64, 0, 0.1, true); q.arc(TRIM, 0, 0.74, 0.32, 0.43, 0, 0.4, 0, Math.PI, 8); q.arc(LEAD, 0, 0.74, 0.43, 0.45, 0, 0.41, 0, Math.PI, 8); q.arc(FIELD, 0, 0.74, 0, 0.32, 0, 0.05, 0, Math.PI, 8);
  for (let k = 0; k < 7; k++) { const a = Math.PI * (0.08 + k * 0.14); sprig(q, TRIM, 0, 0.72, a, 0.31, 0.13, 0.06, 0.1); }
  q.ball(TRIM, [0, 0.62, 0.2], [0.115, 0.155, 0.11], 7); knob(q, TRIM, [0, 0.72, 0.18], [0.15, 0.1, 0.11]); knob(q, TRIM, [0, 0.61, 0.31], [0.022, 0.04, 0.025]); for (const s of [-1, 1]) { knob(q, TRIM, [s * 0.14, 0.6, 0.17], [0.06, 0.12, 0.07]); knob(q, TRIM, [s * 0.05, 0.655, 0.295], [0.022, 0.014, 0.014]); } acan(q, TRIM, 0, 0.36, 0.16, 0.24, 0.1, 0.06); knob(q, TRIM, [0, 0.4, 0.12], [0.1, 0.09, 0.07]);
});
/** relief between the windows of the top storey: a vase with branches in a sunk frame; `h` high */
export const panel = (g: Part, x: number, y: number, w: number, z: number): void => stamp(g, `vh panel ${w.toFixed(2)}`, x, y, z, (q) => {
  const e = w / 2, h = 1.68; for (const s of [-1, 1]) q.box(TRIM, Math.min(s * e, s * (e - 0.05)), Math.max(s * e, s * (e - 0.05)), 0, h, 0, 0.045, true); for (const y0 of [0, h - 0.05]) q.box(TRIM, -e, e, y0, y0 + 0.05, 0, 0.045, true); q.flat(FIELD, -e + 0.05, e - 0.05, 0.05, h - 0.05, 0.004);
  const s0 = Math.min(1, (w - 0.1) / 0.8); knob(q, TRIM, [0, 0.5, 0.01], [0.15 * s0, 0.13, 0.05]); q.box(TRIM, -0.07, 0.07, 0.2, 0.38, 0, 0.04, true); knob(q, TRIM, [0, 1.05, 0.01], [0.09, 0.12, 0.045]); q.limb(TRIM, [0, 0.55, 0.02], [0, 1.45, 0.02], 0.022, 0.012, 5);
  for (const s of [-1, 1]) { const m = s * s0; volute(q, TRIM, m * 0.24, 0.72, 0.105, m, 0, 0.045, 6, true); volute(q, TRIM, m * 0.25, 1.18, 0.1, -m, 0, 0.045, 6, true); volute(q, TRIM, m * 0.23, 0.27, 0.085, -m, 0, 0.04, 6, true); for (const [u, v, a, l] of [[0.05, 0.62, 0.35, 0.3], [0.03, 0.85, 0.6, 0.32], [0.03, 1.0, 0.1, 0.3], [0.02, 1.28, 0.95, 0.26], [0.1, 0.4, -0.35, 0.24], [0.08, 0.3, -1.0, 0.2], [0.22, 0.98, 1.2, 0.2]]) sprig(q, TRIM, m * u, v, s > 0 ? a : Math.PI - a, l * s0, 0.13, 0.008, 0.05); }
});
// ---------------------------------------------------------------- what runs round the house
export const BIG: Pt[] = [[-0.3, 7.74], [0, 7.74], [0.05, 7.76], [0.05, 7.86], [0.08, 7.88], [0.08, 7.95], [0.03, 7.98], [0.03, 8.36], [0.07, 8.38], [0.1, 8.47], [0.16, 8.52], [0.32, 8.57], [0.48, 8.6], [0.5, 8.72], [0.56, 8.78], [0.6, 8.86], [0.6, 8.92]];
export const MID: Pt[] = [[-0.25, 19.09], [0, 19.09], [0.03, 19.1], [0.03, 19.2], [0.06, 19.22], [0.06, 19.3], [0.12, 19.34], [0.17, 19.4], [0.3, 19.44], [0.32, 19.52], [0.38, 19.57], [0.4, 19.62], [0.4, 19.66]];
const CROWN: Pt[] = [[-0.3, 21.52], [0, 21.52], [0.05, 21.54], [0.05, 21.62], [0.08, 21.65], [0.08, 21.86], [0.17, 21.88], [0.2, 21.92], [0.2, 22.12], [0.66, 22.13], [0.68, 22.18], [0.68, 22.32], [0.74, 22.36], [0.8, 22.46], [0.9, 22.56], [0.94, 22.58], [0.94, 22.66]];
/** a profile drawn along the wall from a to b; its ends stay open unless `ends` closes them against the wall */
export const strip = (g: Part, a: number, b: number, prof: Pt[], m: Mat, ends: [boolean, boolean] = [false, false]): void => { for (let i = 0; i + 1 < prof.length; i++) { const [[d, y], [e, z]] = [prof[i], prof[i + 1]]; g.quad(m, [a, y, d], [b, y, d], [b, z, e], [a, z, e]); if (z - y < 1e-4) continue; if (ends[0]) g.quad(m, [a, y, -0.1], [a, y, d], [a, z, e], [a, z, -0.1]); if (ends[1]) g.quad(m, [b, y, d], [b, y, -0.1], [b, z, -0.1], [b, z, e]); } };
type Ends = [boolean, boolean];
const lid = (g: Part, a: number, b: number, y: number, d: number, rise: number, back = 0, ends?: Ends): void => strip(g, a, b, [[d, y], [d + 0.03, y + 0.005], [d + 0.03, y + 0.045], [back, y + 0.045 + rise]], LEAD, ends);
export const bigCornice = (g: Part, a: number, b: number, ends?: Ends): void => { strip(g, a, b, BIG, TRIM, ends); lid(g, a, b, 8.92, 0.6, 0.08, 0, ends); };
export const middle = (g: Part, a: number, b: number, ends?: Ends): void => { strip(g, a, b, MID, TRIM, ends); lid(g, a, b, 19.66, 0.4, 0.05, 0, ends); };
export const crown = (g: Part, a: number, b: number, c = a, d = b, ends?: Ends): void => {
  strip(g, c, d, CROWN, TRIM, ends); lid(g, c, d, 22.66, 0.94, 0.12, -0.4, ends); g.dentils(TRIM, a, b, 21.7, 21.85, 0.08, 0.17, 0.2, 0.12); const n = Math.round((b - a) / 0.47);
  for (let k = 0; k < n; k++) stamp(g, 'vh modillion', a + ((k + 0.5) * (b - a)) / n, 21.9, 0.2, (q) => { cheek(q, TRIM, [[0, 0], [0.12, 0.02], [0.28, 0.1], [0.4, 0.1], [0.43, 0.15], [0.43, 0.225], [0, 0.225]], 0, 0.19); });
};
/** half round and full columns: base from 12.14 to 12.68, shaft with a slight swelling, capital to 19.1 */
export const column = (g: Part, x: number, z: number): void => stamp(g, 'vh column', x, 0, z, (q) => {
  const r = 0.335; q.lathe(TRIM, [[0.47, 12.1], [0.47, 12.22], [0.44, 12.24], [0.46, 12.3], [0.44, 12.38], [0.38, 12.41], [0.37, 12.48], [0.41, 12.52], [0.41, 12.58], [0.36, 12.63], [r, 12.68]], 0, 0, 13, -2, 2); q.lathe(WALL, [[r, 12.68], [r + 0.006, 14.4], [r - 0.012, 16.6], [r - 0.04, 18.2], [r - 0.01, 18.24], [r - 0.01, 18.3], [r - 0.05, 18.32], [r - 0.05, 19.0]], 0, 0, 13, -2, 2);
  for (let k = -3; k <= 3; k++) { const c = new Part(); acan(c, TRIM, 0, k % 2 ? 18.44 : 18.32, k % 2 ? 0.42 : 0.36, 0.23, 0.28, 0.17); q.add(c, 0, 0, 0, (k * Math.PI) / 5); }
  for (let k = 0; k < 4; k++) { const c = new Part(); volute(c, TRIM, 0, 18.86, 0.14, 1, -0.1, 0.1); { const e = new Part(); volute(e, TRIM, 0, 18.86, 0.14, 1, -0.1, 0.1); c.add(e, 0, 0, 0, Math.PI); } const d = new Part(); d.add(c, 0.02, 0, 0, Math.PI / 2); const f = new Part(); f.add(d, 0, 0, 0.46); q.add(f, 0, 0, 0, Math.PI / 4 + (k * Math.PI) / 2); q.ball(TRIM, [Math.sin((k * Math.PI) / 2) * 0.4, 18.98, Math.cos((k * Math.PI) / 2) * 0.4], [0.1, 0.09, 0.1], 6); }
  q.box(TRIM, -0.45, 0.45, 18.99, 19.1, -0.45, 0.45, true);
});
export type { Win };

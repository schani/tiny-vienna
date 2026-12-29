import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';

/** Outline of the house as straight fronts with their steps, from the city's records 1678, 1679 and 1743; roofs from the laser survey of 2015, 1.9 m less than its heights. */
export interface Step { from: number; to: number; z: number }
export interface Front { a: Pt2; b: Pt2; steps: Step[] }
/** corners: west, south, east, north */
const [W, S, E, N]: Pt2[] = [[-13.13, -622.62], [57.0, -580.84], [82.3, -619.4], [12.02, -662.07]];
export const SQUARE: Front = { a: W, b: S, steps: [{ from: 0, to: 6, z: 0.1 }, { from: 6, to: 15.95, z: 0.7 }, { from: 15.95, to: 29.26, z: 0.78 }, { from: 29.26, to: 36.13, z: 1.3 }, { from: 36.13, to: 43.7, z: 1.42 }, { from: 43.7, to: 50.4, z: 1.3 }, { from: 50.4, to: 64.05, z: 0.78 }, { from: 64.05, to: 74.1, z: 0.65 }, { from: 74.1, to: 81.63, z: 0.1 }] };
export const EAST: Front = { a: S, b: E, steps: [{ from: 0, to: 10.64, z: 0 }, { from: 10.64, to: 33.65, z: 1.98 }, { from: 33.65, to: 46.12, z: 0.03 }] };
export const WIPP: Front = { a: E, b: N, steps: [{ from: 0, to: 17.4, z: 0.1 }, { from: 17.4, to: 31.1, z: 0.62 }, { from: 31.1, to: 52.6, z: 0.2 }, { from: 52.6, to: 66.3, z: 0.7 }, { from: 66.3, to: 82.2, z: 0.1 }] };
export const FUETTERER: Front = { a: N, b: W, steps: [{ from: 0, to: 10.8, z: 0.05 }, { from: 10.8, to: 35.07, z: 0.36 }, { from: 35.07, to: 46.8, z: 0 }] };
export const FRONTS = [SQUARE, EAST, WIPP, FUETTERER];
export const length = (f: Front) => Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]);
/** point s metres along a front and d out from its line */
export function spot(f: Front, s: number, d = 0): Pt2 {
  const l = length(f);
  const [u, v] = [(f.b[0] - f.a[0]) / l, (f.b[1] - f.a[1]) / l];
  return [f.a[0] + u * s - v * d, f.a[1] + v * s + u * d];
}
/** the whole outline, left to right as seen from the streets */
export const OUTLINE: Pt2[] = FRONTS.flatMap((f, i) => {
  const l = length(f);
  const before = FRONTS[(i + 3) % 4];
  const out: Pt2[] = [];
  f.steps.forEach((s, k) => {
    if (k) out.push(spot(f, s.from, s.z));
    // corners where two fronts meet: both first steps move out from the corner point
    else { const d = before.steps[before.steps.length - 1].z; const p = spot(f, 0, s.z); const m = length(before); const [u, v] = [(before.b[0] - before.a[0]) / m, (before.b[1] - before.a[1]) / m]; out.push([p[0] - v * d, p[1] + u * d]); }
    if (k + 1 < f.steps.length) out.push(spot(f, Math.min(l, s.to), s.z));
  });
  return out;
});
export const COURTS: Pt2[][] = [[[42.29, -619.68], [57.92, -609.36], [51.24, -599.19], [35.61, -609.52]], [[17.76, -638.95], [26.79, -633.11], [19.56, -621.87], [10.46, -627.75]]];
export const SHAFT: Pt2[] = [[38.24, -628.84], [40.99, -627.06], [38.74, -623.56], [35.99, -625.33]];

/** height of the terrace between the outer and the inner roofs, of the ridge towards the square, of the eaves in the courts */
export const [DECK, RIDGE, YARD] = [23.3, 22.15, 15.8];
const EAVE = 17.6;
const e = (p: Pt2): V3 => [p[0], p[1], EAVE];
const out = 0.05;
const We = e([W[0] - out, W[1]]), Se = e([S[0], S[1] + out]), Ee = e([E[0] + out, E[1]]), Ne = e([N[0], N[1] - out]);
const w: V3 = [-2.9, -627.3, DECK], n: V3 = [13.9, -653.6, DECK], o: V3 = [72.8, -618, DECK];
const w2: V3 = [-1.2, -625.3, RIDGE], s: V3 = [54.6, -590.4, RIDGE];
const a: V3 = [6.9, -630, DECK], b: V3 = [15.8, -644.5, DECK], c: V3 = [37.2, -630.4, DECK], d: V3 = [61.3, -614.5, DECK], d2: V3 = [67.2, -609.7, DECK], a2: V3 = [2.2, -623.1, DECK];
const m: V3 = [27.6, -615.7, 21.6], r: V3 = [23.4, -609.3, RIDGE], g: V3 = [26, -612.7, RIDGE - 0.1], g2: V3 = [5.8, -625.5, RIDGE - 0.1];
const y = (p: Pt2, h = YARD): V3 => [p[0], p[1], h];
const [e4, e3, e2, e1] = COURTS[0].map((p) => y(p));
const [w4, w3, w2c, w1] = COURTS[1].map((p) => y(p));
/** slopes with the old dark tiles towards the streets */
export const OUTER: V3[][] = [[We, Se, s, w2], [We, w2, w], [Se, Ee, o, d2, s], [Ee, Ne, n, o], [Ne, We, w, n]];
/** red slopes round the courts */
export const INNER: V3[][] = [[w1, w2c, g, g2], [w1, g2, a], [w4, w1, a, b], [w3, w4, b, c], [w2c, w3, c], [w2c, c, m], [w2c, m, g], [e4, e1, c], [e1, m, c], [e3, e4, c, d], [e2, e3, d, d2, s], [e1, e2, s, r, m]];
/** slopes with solar panels, eaves first */
export const [WESTWARD, EASTWARD, NORTH]: V3[][] = [[w2c, w3, c, m], [e4, e1, m, c], [e3, e4, c, d]];
/** terraces covered with sheet */
export const FLATS: V3[][] = [[w, a2, a, b, c, d, d2, o, n], [w2, r, m, g, g2]];
/** upstands where a terrace ends above a lower one */
export const STANDS: Array<[V3, V3, number]> = [[w, a2, RIDGE - 0.6], [a2, a, RIDGE - 0.6]];
export const VASES: V3[] = [[w[0], w[1], DECK], [n[0], n[1], DECK], [o[0], o[1], DECK], [s[0], s[1], RIDGE]];

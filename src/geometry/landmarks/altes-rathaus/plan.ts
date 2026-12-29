import type { Pt2 } from '../../../types';

/** Plan of the Old Town Hall from the city's records 1698, 1699 and 1769 to 1777 and of St. Salvator from 1695, 1696 and 1772. */
const [A, B]: Pt2[] = [[58.76, -644.25], [107.96, -612.41]];
const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
const [U, V] = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
/** s metres along Wipplingerstraße and d towards it, from the west end of record 1699 */
export const street = (s: number, d = 0): Pt2 => [A[0] + U * s - V * d, A[1] + V * s + U * d];

export interface Front { a: Pt2; b: Pt2 }
/** the five straight fronts to Wipplingerstraße; the two portals stand in hollows between them */
export const WEST: Front = { a: [28.88, -661.03], b: [57.55, -643.89] };
export const EIGHT: Front = { a: street(-0.04, 0), b: street(11.64, -0.41) };
export const MIDDLE: Front = { a: street(12.24, 0.49), b: street(31.32, -0.32) };
export const SIX: Front = { a: street(31.92, -1.15), b: street(43.6, -1.06) };
export const EAST: Front = { a: street(44.18, -0.2), b: street(58.6, 0) };
export const length = (f: Front) => Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]);

/** hollow quarter between a front and the recess beside it, from left to right */
export function hollow(from: Pt2, to: Pt2, out: boolean, n = 8): Pt2[] {
  // it leaves the recessed wall along that wall and meets the front at a right angle
  const [du, dv] = [to[0] - from[0], to[1] - from[1]];
  const [s, d] = [du * U + dv * V, -du * V + dv * U];
  return Array.from({ length: n - 1 }, (_, i) => {
    const a = (((i + 1) / n) * Math.PI) / 2;
    const [k, m] = out ? [Math.sin(a), 1 - Math.cos(a)] : [1 - Math.cos(a), Math.sin(a)];
    return [from[0] + U * s * k - V * d * m, from[1] + V * s * k + U * d * m];
  });
}
export const HOLLOWS: Array<[Pt2, Pt2, boolean]> = [[WEST.b, EIGHT.a, false], [EIGHT.b, MIDDLE.a, true], [MIDDLE.b, SIX.a, false], [SIX.b, EAST.a, true]];
/** the whole street line, left to right */
export const LINE: Pt2[] = [WEST.a, WEST.b, ...hollow(...HOLLOWS[0]), EIGHT.a, EIGHT.b, ...hollow(...HOLLOWS[1]), MIDDLE.a, MIDDLE.b, ...hollow(...HOLLOWS[2]), SIX.a, SIX.b, ...hollow(...HOLLOWS[3]), EAST.a, EAST.b];
/** the same line with a gap where the portals interrupt the mouldings */
export function cut(half: number): Pt2[][] {
  const at = (f: Front, x: number): Pt2 => { const l = length(f); return [f.a[0] + ((f.b[0] - f.a[0]) * x) / l, f.a[1] + ((f.b[1] - f.a[1]) * x) / l]; };
  return [
    [WEST.a, WEST.b, ...hollow(...HOLLOWS[0]), EIGHT.a, at(EIGHT, 5.84 - half)],
    [at(EIGHT, 5.84 + half), EIGHT.b, ...hollow(...HOLLOWS[1]), MIDDLE.a, MIDDLE.b, ...hollow(...HOLLOWS[2]), SIX.a, at(SIX, 5.84 - half)],
    [at(SIX, 5.84 + half), SIX.b, ...hollow(...HOLLOWS[3]), EAST.a, EAST.b],
  ];
}

/** courts, clockwise as seen on the map from their west corner */
export const COURT: Pt2[] = [[72.45, -656.11], [82.2, -670.18], [101.56, -655.45], [91.48, -640.92], [91.14, -644.23]];
export const YARD: Pt2[] = [[58.07, -668.56], [63.01, -674.2], [71.77, -668.63], [67.33, -662.47]];

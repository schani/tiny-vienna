import type { Pt2 } from '../../../types';

/** Plan of the museum from the city's survey. Lines run left to right seen from outside: towards the Ring they go south, towards the Weiskirchnerstraße east. */

export type Line = [Pt2, Pt2];
const mix = (a: Pt2, b: Pt2, t: number): Pt2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const length = ([a, b]: Line) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** the line moved outwards by d and cut to the metres s…e */
export const shift = ([a, b]: Line, d: number, s = 0, e = length([a, b])): Line => {
  const l = length([a, b]);
  const n: Pt2 = [(-(b[1] - a[1]) / l) * d, ((b[0] - a[0]) / l) * d];
  const [p, q] = [mix(a, b, s / l), mix(a, b, e / l)];
  return [[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]]];
};

/** the wings stand this much behind the pavilions */
const BACK = -0.32;
/** middle block: towards the Ring, south, court, north */
export const C: Pt2[] = [[849.35, -186.86], [833.83, -164.12], [871.06, -138.68], [886.46, -161.44]];
export const side = (r: Pt2[], i: number): Line => [r[i], r[(i + 1) % r.length]];
/** north and south pavilion, both from their corner towards the Ring */
export const N: Pt2[] = [[874.02, -212.95], [866.77, -202.29], [892.85, -184.18], [900.5, -195.01]];
export const S: Pt2[] = [[825.84, -142.26], [818.57, -131.55], [844.64, -113.7], [852.14, -124.36]];
/** wings: towards the Ring and towards the garden */
export const NW = shift([[866.77, -202.29], [854.12, -183.58]], BACK);
export const SW = shift([[838.63, -160.88], [825.86, -142.23]], BACK);
export const NG = shift([[879.23, -166.38], [891.68, -184.88]], BACK);
export const SG = shift([[851.4, -124.84], [864.03, -143.48]], BACK);

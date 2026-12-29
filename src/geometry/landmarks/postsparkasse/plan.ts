import type { Pt2 } from '../../../types';
import { along } from '../../heroes/palaceKit';
import { PITCH, W, type Axis, type Style } from './wall';

/** One stretch of the outer wall, left to right seen from the street. */
export interface Leg {
  a: Pt2;
  b: Pt2;
  style: Style;
  axes: Axis[];
  /** middle of the portal with its three openings */
  portal?: number;
  kind: 'corner' | 'wing' | 'flank' | 'centre' | 'cut' | 'return';
}

const dist = (a: Pt2, b: Pt2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const every = (from: number, n: number): Axis[] => Array.from({ length: n }, (_, i) => ({ x: from + i * PITCH }));
/** corner bays stand this much before the wings */
const STEP = 0.13;
/** a corner bay is this long, its window sits this far from the corner */
const [BAY, MID] = [6.64, 3.32];

const [SE, NE, NW, SW, S2]: Pt2[] = [[820.84, -369.29], [824.33, -493.86], [748.21, -464.03], [746.35, -403.6], [816.57, -367.23]];
const N0: Pt2 = [820.3, -496.28];
/** corners of the front part on the square */
export const FRONT: [Pt2, Pt2] = [[830.11, -416.29], [831.03, -446.44]];

/** corner bay, wing and corner bay between two street corners; `portal`: middle of the gate from the left */
function side(a: Pt2, b: Pt2, axes: number[], portal?: number): Leg[] {
  const l = dist(a, b);
  return [
    { a, b: along(a, b, BAY), style: 'wing', axes: [{ x: MID }], kind: 'corner' },
    { a: along(a, b, BAY, -STEP), b: along(a, b, l - BAY, -STEP), style: 'wing', axes: axes.map((x) => ({ x: x - BAY })), kind: 'wing', portal: portal === undefined ? undefined : portal - BAY },
    { a: along(a, b, l - BAY), b, style: 'wing', axes: [{ x: BAY - MID }], kind: 'corner' },
  ];
}

export const LEGS: Leg[] = (() => {
  const out: Leg[] = [];
  const [c, d] = [[821.83, -375.88], [828.89, -416.41]] as Pt2[];
  const wing = dist(c, d);
  out.push({ a: SE, b: [821.96, -375.86], style: 'wing', axes: [{ x: 3.44 }], kind: 'corner' });
  out.push({ a: c, b: d, style: 'wing', axes: every(wing - 1.94 - 12 * PITCH, 13), kind: 'wing' });
  const [e, f] = FRONT;
  const l = dist(e, f);
  out.push({ a: along(e, f, 0, 0.1), b: along(e, f, l / 2 - 9, 0.1), style: 'rolled', axes: [{ x: l / 2 - 11.3 }], kind: 'flank' });
  out.push({ a: along(e, f, l / 2 - 9), b: along(e, f, l / 2 + 9), style: 'centre', axes: Array.from({ length: 5 }, (_, i) => ({ x: 9 + (i - 2) * 3.41 })), kind: 'centre' });
  out.push({ a: along(e, f, l / 2 + 9, 0.1), b: along(e, f, l, 0.1), style: 'rolled', axes: [{ x: 2.3 }], kind: 'flank' });
  const [g, h] = [[829.79, -446.5], [824.97, -487.27]] as Pt2[];
  const [k, n] = [along(g, h, dist(g, h), STEP), NE];
  out.push({ a: g, b: h, style: 'wing', axes: every(1.94, 13), kind: 'wing' });
  out.push({ a: k, b: n, style: 'wing', axes: [{ x: 3.3 }], kind: 'corner' });
  out.push({ a: [823.82, -493.83], b: [820.5, -495.84], style: 'wing', axes: [{ x: 1.94, w: 1.55 }], kind: 'cut' });
  const north = dist(N0, NW);
  const axes = Array.from({ length: 21 }, (_, i) => 7.97 + i * PITCH);
  out.push(...side(N0, NW, axes, axes[7]));
  const west = dist(NW, SW);
  const [m0, m1] = [24.8, 35.64];
  const six = Array.from({ length: 6 }, (_, i) => 6.64 + ((i + 0.5) * (m0 - 6.64)) / 6);
  const [w0, , w2] = side(NW, SW, []);
  out.push(w0);
  out.push({ a: along(NW, SW, BAY, -STEP), b: along(NW, SW, m0, -STEP), style: 'wing', axes: six.map((x) => ({ x: x - BAY })), kind: 'wing' });
  out.push({ a: along(NW, SW, m0, 0.45), b: along(NW, SW, m1, 0.45), style: 'wing', axes: [0, 1, 2].map((i) => ({ x: (m1 - m0) / 2 + (i - 1) * 3.41 })), kind: 'wing' });
  out.push({ a: along(NW, SW, m1, -STEP), b: along(NW, SW, west - BAY, -STEP), style: 'wing', axes: six.map((x) => ({ x: m0 - x })).reverse(), kind: 'wing' });
  out.push(w2);
  // the south side mirrors the north side
  const south = dist(SW, S2);
  out.push(...side(SW, S2, axes.map((x) => south - x * (south / north)).reverse(), south - axes[7] * (south / north)));
  out.push({ a: [816.81, -367.71], b: [820.29, -369.44], style: 'wing', axes: [{ x: 1.94, w: 1.55 }], kind: 'cut' });
  // short walls where one stretch stands before the next
  return out.flatMap((leg, i): Leg[] => {
    const next = out[(i + 1) % out.length];
    return dist(leg.b, next.a) > 0.05 ? [leg, { a: leg.b, b: next.a, style: 'wing', axes: [], kind: 'return' }] : [leg];
  });
})();

/** outer wall as a closed line */
export const RING: Pt2[] = LEGS.map((leg) => leg.a);
export { W };

import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import { ground } from './ground';

/** Forms on the bastion that the model and level.ts share: house walls, steps, kerbs; nothing here draws. */

/** outer walls of the two blocks of houses, from the city's block model */
export const HOUSES: Pt2[][] = [
  [[-537.51, -671.53], [-537.16, -671.33], [-534.62, -665.86], [-534.27, -665.8], [-526.98, -658.38], [-524.29, -660.4], [-523.6, -659.5], [-519.36, -661.37], [-518.77, -660.23], [-516.95, -662.78], [-515.71, -663.19], [-518.38, -670.42], [-519.32, -670.74], [-524.64, -685.11], [-524.13, -685.88], [-525.01, -688.02], [-529.01, -686.25], [-529.37, -687.08], [-534.81, -684.74], [-537.63, -683.39], [-540.54, -679.28], [-540.59, -678.73]],
  [[-584.13, -700.21], [-563.27, -683.53], [-554.93, -676.49], [-548.89, -672.11], [-545.28, -676.96], [-548.2, -679.08], [-538.59, -690.02], [-536.38, -693.19], [-534.41, -697.44], [-534.86, -700.59], [-551.54, -719.17], [-550.41, -720.15], [-547.6, -717.24], [-533.36, -724.2], [-523.38, -729.5], [-527.41, -735.69], [-525.95, -736.64], [-522.4, -738.73], [-529.21, -743.91], [-536.69, -738.44], [-536.86, -738.63], [-538.32, -737.57], [-538.18, -737.35], [-555.02, -724.92], [-584.13, -700.84]],
];
/** height of the yard and the little garden */
export const YARD = 6.08;
/** brick wall round the garden, its top; a rail of 0.95 stands on it */
export const GARDEN: Pt2[] = [[-523.0, -727.09], [-513.34, -731.87], [-513.6, -732.38], [-515.76, -733.59], [-516.0, -734.0]];
export const GARDEN_TOP = 6.1;
/** pavement of setts before the houses on the Ring side: along the houses, and its kerb */
export const HOUSE_LINE: Pt2[] = [[-530.19, -743.19], [-540.7, -735.51], [-555.0, -724.92], [-565.51, -716.19], [-584.13, -700.84]];
export const KERB_LINE = HOUSE_LINE.map(([x, z]): Pt2 => [x - 0.63 * 1.9, z - 0.776 * 1.9]);
export const SETTS = HOUSE_LINE.slice(1).map((b, i): Pt2[] => [HOUSE_LINE[i], KERB_LINE[i], KERB_LINE[i + 1], b]);
/** joint between the lane and the head of the steps */
export const PATCH: Pt2[] = [[-522.2, -726.3], [-518.2, -726.3], [-518.2, -724.2], [-522.2, -724.2]];
/** corner of the street before the ramp */
export const CORNER: V3[] = [[-597.4, 0.19, -704], [-595.1, 0.19, -698.4], [-597.4, 0.19, -698.4], [-597.4, 0.19, -704], [-595.1, 0.19, -704], [-595.1, 0.19, -698.4]];

/** Mölker Steig: two flights of `n` steps, d down the way, w from the outer edge towards the Melkerhof */
const [A, B]: Pt2[] = [[-522.35, -727.16], [-512.1, -732.24]];
const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
const [UX, UZ] = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
export const HIGH = 6.02, LOW = 0.3, WIDTH = 1.4, STEPS = 18;
export const MID = (HIGH + LOW) / 2;
export const FLIGHTS = [[0.15, 5.15, HIGH, MID], [6.15, 11.15, MID, LOW]];
// Reach the ramp across the seam at the upper landing (OSM 29067252).
export const LANDINGS = [[-1.2, 0.15, HIGH], [5.15, 6.15, MID]];
export const steig = (d: number, w: number, y: number): V3 => [A[0] + UX * d - UZ * w, y, A[1] + UZ * d + UX * w];
/** walking line, for rails and side walls */
export const steigY = (d: number) => { for (const [d0, d1, y0, y1] of FLIGHTS) { if (d < d0) return y0; if (d <= d1) return y0 + ((y1 - y0) * (d - d0)) / (d1 - d0); } return LOW; };
/** planted terraces between the steps and the house: from, to, height */
export const TERRACES = Array.from({ length: 6 }, (_, k) => [0.2 + (k * 11) / 6, 0.2 + ((k + 1) * 11) / 6, HIGH - 0.25 - (k * (HIGH - 0.9)) / 5]);
export const TERRACE_W: Pt2 = [WIDTH + 0.2, 2.62];

/** kerb stones a metre long following the ground; `at`: d along the stretch, w across it, y over the ground */
export const stones = (line: Pt2[]) => line.slice(1).flatMap((b, i) => {
  const a = line[i];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (l < 0.02) return [];
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const n = Math.max(1, Math.round(l / 1.05));
  const at = (d: number, w: number, y: number): V3 => [a[0] + ux * d - uz * w, ground(a[0] + ux * d, a[1] + uz * d) + y, a[1] + uz * d + ux * w];
  return Array.from({ length: n }, (_, k) => ({ at, s: (l * k) / n + 0.006, t: (l * (k + 1)) / n - 0.006, seed: i * 13 + k, l }));
});

// Schottengasse, OSM 29067238. The retaining wall on the Ring side
// fixes one edge. The top spans the opening in the surveyed kerb.
// In the landmark's rigid frame the pavement at the foot is at -0.30.
export const ringSteps = 33;
export const ringPoint = (i: number, w: number, h = 0): V3 => {
  const t = i / ringSteps;
  return [-535.93 + 1.75 * w - 5.54 * t, 5.18 - 5.48 * t + h, -748.7 - 1.48 * w - 7.42 * t];
};
export function ringTread(i: number): [V3, V3, V3, V3] {
  const rise = 5.48 / ringSteps;
  return [ringPoint(i, 0, -rise), ringPoint(i + 1, 0), ringPoint(i + 1, 1), ringPoint(i, 1, -rise)];
}

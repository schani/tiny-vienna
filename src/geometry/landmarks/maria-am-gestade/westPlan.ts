import type { Pt2 } from '../../../types';

export const NW: Pt2 = [11.8, -763.9];
export const SW: Pt2 = [10.2, -754.4];
export const LEN = Math.hypot(SW[0] - NW[0], SW[1] - NW[1]);
/**
 * The two cameras were solved with corners high above and an eye on level ground, so what lies low came out too high. Measured again from the eaves down in
 * "Wien Maria am Gestade 1", and set against the survey's yard: the porch stands 0.9 m lower, its canopy reaches up to where it was.
 */
export const LOWER = (y: number): number =>
  y < 6.32 ? -0.9 : y < 9.3 ? -0.9 + ((y - 6.32) / 2.98) * 0.65 : y < 12.75 ? -0.25 * ((12.75 - y) / 3.45) : 0;

/** sill of the door, eight steps above the platform inside the fence */
export const FLOOR = 1.8;
export const RISE = 0.19;
export const TREAD = 0.31;
/** level the fence stands on */
export const YARD = FLOOR - 8 * RISE;
/** outline of the fence: half of a long eight-sided figure */
export const RIM: Pt2[] = [
  [3.35, 0],
  [3.35, 1.3],
  [2.3, 2.27],
  [1.2, 2.27],
];

export const nose = (i: number) => -0.62 + i * TREAD + (i ? 0.05 : 0);
const dx = (SW[0] - NW[0]) / LEN,
  dz = (SW[1] - NW[1]) / LEN;
/** Horizontal frame of stairs.ts, at the centre of the west front. */
export const porchAt = (x: number, z: number): Pt2 => {
  const u = LEN / 2 - 0.02 + x;
  return [NW[0] + dx * u - dz * z, NW[1] + dz * u + dx * z];
};

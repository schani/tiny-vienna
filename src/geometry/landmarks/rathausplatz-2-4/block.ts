import type { Pt2 } from '../../../types';

/** Outline of the block between Felderstraße, Rathausplatz, Grillparzerstraße and Ebendorferstraße, from the building model of the City of Vienna. */
export const A: Pt2 = [-910.83, -627.34];
export const B: Pt2 = [-858.84, -617.1];
export const C: Pt2 = [-843.01, -697.66];
export const D: Pt2 = [-893.36, -708.13];
/** start of the west front, past the cut corner */
export const D2: Pt2 = [-895.12, -708.11];
export const RIM: Pt2[] = [A, B, C, D, D2];
export const COURTS: Pt2[][] = [
  [[-885.66, -671.91], [-883.25, -684.14], [-865.66, -680.62], [-866.39, -676.9], [-869.28, -677.46], [-870.24, -672.61], [-867.36, -672.02], [-868.08, -668.42]],
  [[-890.95, -645.16], [-888.47, -657.66], [-870.59, -654.27], [-873.01, -641.81]],
];
/** plot of Ebendorferstraße 4, which has a landmark of its own */
export const EBENDORFER4: Pt2[] = [[-901.3, -677.3], [-905.0, -658.0], [-904.9, -656.9], [-888.2, -653.9], [-878.31, -655.74], [-875.57, -669.63], [-885.4, -672.2], [-891.86, -675.71]];
export const inRing = (x: number, z: number, r: Pt2[]): boolean => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

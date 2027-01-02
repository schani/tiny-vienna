import type { Part } from './types';

export function wing(x: number, z: number) {
  if (z < -9.8 || x < -77.45 || x > -1.1) return null;
  if (x < -32.8) return z <= (x < -69.15 ? 1.43 : 2.6) ? 'butterfly' : null;
  return z <= 5.09 ? 'brasserie' : null;
}
type Floor = Pick<Part, 'free'>;
/** A number is local floor height, false a wall, null delegates to
 * the street grid. Include the shoulder probes either side of a door. */
export function passage(x: number, z: number, y: number, butterfly?: Floor, brasserie?: Floor, exterior?: Floor) {
  const room = wing(x, z);
  if (room === 'butterfly') {
    if (x < -69.15 && z > 0.95 && Math.abs(x + 73.3) > 0.87) return false;
    return butterfly?.free(x, z, y) ?? false;
  }
  if (room === 'brasserie') {
    if (z > 4.84 && Math.abs(x + 16.95) > 1.39) return false;
    return brasserie?.free(x, z) ?? false;
  }
  if (Math.abs(x + 73.3) < 0.87 && z > 1.43 && z < 4.2) return 0.14;
  if (Math.abs(x + 16.95) < 1.39 && z > 5.09 && z < 9.5)
    return 0.95 - 0.164 * Math.min(5, Math.max(0, 1 + Math.floor((z - 7.05) / 0.36)));
  if (x > -77.45 && x < 34 && z > 0 && z < 18.7) {
    const f = exterior?.free(x, z);
    if (f === true && x >= -46.7 && x <= 17.4 && z >= 5.6 && z <= 11.8) return 0.13;
    if (f !== undefined && f !== true) return f;
  }
  return null;
}

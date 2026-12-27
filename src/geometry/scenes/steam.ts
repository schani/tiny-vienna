import type { PlumeSource } from '../life/smoke';
import type { StreetscapeData } from '../streetscape';
import { groundHeight } from '../terrain';

/** The vent on Bitzinger's roof, elsewhere the awning over the counter. */
const vents = (kiosks: StreetscapeData['kiosks']): PlumeSource[] =>
  kiosks.map(([x, z, yaw, r, name]) => {
    const [px, pz, y] = name === 'Bitzinger' ? [x, z, 3.5] : [x + Math.sin(yaw) * (r + 0.5), z + Math.cos(yaw) * (r + 0.5), 2.4];
    return { kind: 'vent', x: px, y: y + groundHeight(x, z), z: pz };
  });

const MANHOLES: Array<[number, number]> = [
  [-61.6, 380.34],
  [-68.08, 388.15],
  [-110.45, 386.73],
  [-130.39, 214.6],
  [-104.43, 236.63],
  [-84.58, 215.88],
  [-259.76, -241.77],
  [-251.76, -184.89],
  [213.55, -339.02],
  [23.18, 50.49],
  [-12.01, -343.43],
  [134.78, -524.33],
  [414.11, -560.3],
  [-257.7, -417.77],
  [295.74, -124.39],
];

export const steamSources = (kiosks: StreetscapeData['kiosks']): PlumeSource[] => [
  ...vents(kiosks),
  ...MANHOLES.map(([x, z]): PlumeSource => ({ kind: 'manhole', x, y: 0.25 + groundHeight(x, z), z })),
];

import type { PlumeSource } from '../life/smoke';
import type { StreetscapeData } from '../streetscape';
import { groundHeight } from '../terrain';

/** The vent on Bitzinger's roof, elsewhere the awning over the counter. */
const vents = (kiosks: StreetscapeData['kiosks']): PlumeSource[] =>
  kiosks.map(([x, z, yaw, r, name]) => {
    const [px, pz, y] = name === 'Bitzinger' ? [x, z, 3.5] : [x + Math.sin(yaw) * (r + 0.5), z + Math.cos(yaw) * (r + 0.5), 2.4];
    return { kind: 'vent', x: px, y: y + groundHeight(x, z), z: pz };
  });

/** Only kitchens steam in Vienna; its manholes do not. */
export const steamSources = (kiosks: StreetscapeData['kiosks']): PlumeSource[] => vents(kiosks);

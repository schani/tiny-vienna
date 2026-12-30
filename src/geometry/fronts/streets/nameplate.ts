import { blackletter } from './blackletter';
import type { Draw } from './laneKit';

/** street sign of the city: white enamel with a red rim, the name in black letter */
export const nameplate = (s: string, w: number, y: number, h = 0.5, z = 0): Draw => (p, { x0: x }) => { p.box('#a5322c', x - w / 2, x + w / 2, y, y + h, 0, z + 0.03); p.box('#e6e3da', x - w / 2 + 0.03, x + w / 2 - 0.03, y + 0.03, y + h - 0.03, z + 0.03, z + 0.036); blackletter(p, 'sash#1d1d1f', s, x - w * 0.42, x + w * 0.42, y + h * 0.24, h * 0.3, z + 0.038); };

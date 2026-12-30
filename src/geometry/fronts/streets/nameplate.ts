import { blackletter } from './blackletter';
import type { Part } from '../../heroes/iconicKit';
import type { Draw, Pt } from './laneKit';

/** street sign of the city: white enamel with a red rim, the name in black letter */
export const nameplate = (s: string, w: number, y: number, h = 0.5, z = 0): Draw => (p, { x0: x }) => { p.box('#a5322c', x - w / 2, x + w / 2, y, y + h, 0, z + 0.03); p.box('#e6e3da', x - w / 2 + 0.03, x + w / 2 - 0.03, y + 0.03, y + h - 0.03, z + 0.03, z + 0.036); blackletter(p, 'sash#1d1d1f', s, x - w * 0.42, x + w * 0.42, y + h * 0.24, h * 0.3, z + 0.038); };

/** the old plates of the 1st district: cut corners, red rim, "I. Stadt.", the name, "Gasse." or "Platz."; middle (x, y), `r` their share of the usual 1 by 0.6 metres */
export const oldPlate = (p: Part, x: number, y: number, name: string, last: string, r = 0.85, z = 0): void => { const w = 0.5 * r, h = 0.3 * r, c = 0.07 * r, o = (k: number): Pt[] => [[-w + c + k, -h + k], [w - c - k, -h + k], [w - k, -h + c + k], [w - k, h - c - k], [w - c - k, h - k], [-w + c + k, h - k], [-w + k, h - c - k], [-w + k, -h + c + k]].map(([a, b]): Pt => [x + a, y + b]); p.prism('sash#8c2f2c', o(0), z, z + 0.022); p.prism('sash#e4e2da', o(0.035 * r), z, z + 0.028); const ink = 'sash#1d1d1f', t = z + 0.03, n = name.length;
  blackletter(p, ink, 'I. Stadt.', x - 0.24 * r, x + 0.24 * r, y + 0.13 * r, 0.062 * r, t); blackletter(p, ink, name, x - Math.min(0.42, n * 0.042) * r, x + Math.min(0.42, n * 0.042) * r, y - 0.075 * r, 0.1 * r, t); blackletter(p, ink, last, x - 0.17 * r, x + 0.17 * r, y - 0.225 * r, 0.062 * r, t); };

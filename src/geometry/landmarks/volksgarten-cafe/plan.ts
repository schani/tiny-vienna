import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';

/**
 * Plan of the café in its own frame: the origin is the middle of the curved colonnade, +z points to the Ring (south-west), +x to the
 * Heldenplatz side (south-east). In this frame every later wall stands square. Heights are model metres (0.2 is the street outside; the
 * garden court lies 0.7 m lower).
 */
export const PLACE = { x: -659.375, z: -107.939, ry: Math.atan2(-0.74934, 0.66219) };

/** stucco, stone, white joinery */
export const [WALL, STONE, SASH, STEP] = ['#efdcb4', '#dad6ca', 'clean#e6e4dc', '#a3a096'];
/** wall line of the colonnade towards the court and at its back */
export const [IN, OUT] = [14.156, 21.93];
/** middle of its bow and one of its bays, in degrees from +z towards +x: fifty would close the circle */
export const [MID, BAY] = [4.4, 7.2];
/** the open part between the solid ends, to each side of the middle */
export const OPEN = 84.2;
/** ends of the bow: corner at the court, corner at the back */
export const NW: [Pt2, Pt2] = [[-14.28, 0.64], [-21.92, 1.24]];
export const SE: [Pt2, Pt2] = [[14.11, -1.58], [21.8, -2.19]];

export const polar = (r: number, deg: number): Pt2 => [r * Math.sin((deg * Math.PI) / 180), r * Math.cos((deg * Math.PI) / 180)];
export const angleOf = ([x, z]: Pt2): number => (Math.atan2(x, z) * 180) / Math.PI;
export const rnd = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
/** points on a circle from one angle to another, both ends included */
export const bow = (r: number, a: number, b: number, step = 1.8): Pt2[] => { const n = Math.max(1, Math.round(Math.abs(b - a) / step)); return Array.from({ length: n + 1 }, (_, i) => polar(r, a + ((b - a) * i) / n)); };
export const mix = (a: V3, b: V3, t: number): V3 => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as V3;
/** colour made darker or lighter; a prefix such as `clean` (paint without soot, see volksgarten-cafe.ts) stays */
export const shade = (m: string, k: number): string => { const [kind, hex] = [m.slice(0, m.indexOf('#')), m.slice(m.indexOf('#'))]; return `${kind}#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')}`; };

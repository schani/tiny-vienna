import type { V2 } from '../heroes/churchKit';

/**
 * Measures of the State Hall in metres, for a quarter of it: x from the middle of the oval outward, z from the hall's axis outward, y from
 * its floor. The plan is that of the library's own leaflet; heights and what the leaflet leaves out were measured in photographs whose
 * cameras were recovered against that plan ("State Hall of the Austrian National Library, 2019 (01), (14), (15)", "INTERIOR DE LA
 * BIBLIOTECA", "Prunksaal Hofbibliothek Wien 2009 PD 20091008 012", all Commons), good to about 0.2 m.
 */
/** the great order: plinth, gilt base, shaft, capital; then the entablature */
export const ORDER = { plinth: 0.62, base: 1.02, neck: 10.05, top: 11.35, frieze: 11.76, cornice: 12.46, crown: 13.45 };
/** columns between the parts of a wing */
export const COLUMN = { x: 20.1, z: 2.43, r: 0.52 };
/** half the thickness of the beam over them */
export const BEAM = 0.7;
export const END = 38.6;
/** the vault: half width and rise over the crown of the cornice */
export const VAULT = { a: 7.15, b: 5.75, y: 13.45 };
/** Its section along a wing: at the arch to the oval, soon after it, before and at the wall over the columns, behind that wall, and at the end. It comes down steeply to the painted fields over the cornice: x, half width, rise. Three photographs whose cameras stand on the order of the columns ("2019 (11)", "ÖNB 4", "ÖNB 7") agree on it to 0.2 m. */
export const SECTION: Array<[number, number, number]> = [[9.3, 5.85, 4.85], [10.75, 5.85, 4.85], [10.95, 7.15, 5.75], [18.85, 7.15, 5.75], [19.42, 5.5, 4.35], [20.78, 5.5, 4.35], [21.35, 7.15, 5.75], [38.08, 7.15, 5.75], [38.65, 5.5, 4.35]];
export const section = (x: number): V2 => { const S = SECTION; if (x <= S[0][0]) return [S[0][1], S[0][2]]; for (let i = 0; i + 1 < S.length; i++) if (x <= S[i + 1][0]) { const f = (x - S[i][0]) / (S[i + 1][0] - S[i][0]); return [S[i][1] + (S[i + 1][1] - S[i][1]) * f, S[i][2] + (S[i + 1][2] - S[i][2]) * f]; } return [S[7][1], S[7][2]]; };
export const vault = (z: number, y = VAULT.y, a = VAULT.a, b = VAULT.b) => y + b * Math.sqrt(Math.max(0, 1 - (z / a) ** 2));
/** front of the lower cases, of the upper ones, the wall behind, the outer wall */
export const FRONT = 5.6, UPPER = 6.3, WALL = 7.06, OUTER = 9.05;
export const GALLERY = { floor: 6.12, soffit: 5.8, edge: 4.38 };
export const CASES: Array<{ x0: number; x1: number }> = [{ x0: 12.75, x1: 16.45 }, { x0: 24.3, x1: 27.9 }, { x0: 31.5, x1: 35.1 }];
/** the oval's piers toward the wing */
export const PIER = { x: 10.85, z: 4.5, deep: 2.6, wide: 1.65 };
/** windows of the wings: middle, half width of the niche in the wall, and the openings themselves: width, foot, height, head */
export const NICHES = [
  { x: 17.3, half: 0.82, low: { w: 1.6, y: 0.92, h: 3.65, top: 'flat' as const }, high: { w: 1.6, y: 7.42, h: 3.65, top: 'flat' as const } },
  { x: 29.7, half: 1.55, low: { w: 2.5, y: 0.98, h: 4.4, top: 'seg' as const }, high: { w: 2.5, y: 7.42, h: 6.0, top: 'round' as const } },
];
/** a line from a to b that swells by `sag` to its right-hand side, which is where the hall is */
export function swell(a: V2, b: V2, sag: number, n = 16): V2[] {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dz);
  return Array.from({ length: n + 1 }, (_, i): V2 => { const u = i / n, s = 4 * sag * u * (1 - u); return [a[0] + dx * u - (dz / l) * s, a[1] + dz * u + (dx / l) * s]; });
}
/** the bulging walls beside the columns and in the corners of the end walls, with doors to the spiral stairs */
export const BULGES = [
  swell([22.05, WALL], [COLUMN.x + BEAM, 5.08], 0.26),
  swell([COLUMN.x - BEAM, 5.08], [18.15, WALL], 0.26),
  swell([END, 5.3], [37.2, WALL], 0.26),
];

/**
 * The oval under the dome, a quarter of it: half axes of its wall, the painted wall above the cornice (upright to `y`, then a dome of
 * that rise whose section is a little fuller than a cone and flatter than an ellipse), the great arches toward the wings, the eight
 * windows in the dome. From points that 44 photographs have in common.
 */
export const OVAL = { a: 8.75, b: 14.2 };
export const DOME = { y: 17.5, rise: 11.7, e: 1.8 };
export const ARCH = { half: 6.5, rise: 5.4 };
/** the piers between oval and wing: from x to x, face toward the axis */
export const BLOCK = { x0: 7.6, x1: 10.5, z: 4.55 };
/** window in the oval's end: half its width, springing; then the glass */
export const BAY = { half: 1.78, spring: 11.7, low: 4.75, z: 17.25 };
/** where the bookcases of the oval are divided, in degrees of its plan from the wing toward the window */
export const SPLIT = { from: 21.5, first: 35.3, second: 57.9, to: 80.6 };
/** windows of the dome: angle, height of the middle, half width in degrees, half height */
export const EYES = [{ at: 0, y: 22.2, w: 8, h: 1.8 }, { at: 39.3, y: 20.95, w: 7.7, h: 1.8 }, { at: 90, y: 22.4, w: 13.4, h: 1.75 }];
export const onOval = (deg: number, k = 1): V2 => { const a = (deg * Math.PI) / 180; return [Math.cos(a) * OVAL.a * k, Math.sin(a) * OVAL.b * k]; };
const ease = (a: number, b: number, v: number) => { const f = Math.max(0, Math.min(1, (v - a) / (b - a))); return f * f * (3 - 2 * f); };
/** over the arches to the wings the wall steps back */
export const back = (deg: number, y: number) => 0.8 * (1 - ease(25, 42, Math.min(Math.abs(deg % 180), 180 - Math.abs(deg % 180)))) * (1 - ease(20.4, 23.8, y));
/** place on the painted wall and dome at an angle and height */
export const onDome = (deg: number, y: number): [number, number, number] => { const h = Math.max(0, (y - DOME.y) / DOME.rise), [x, z] = onOval(deg, Math.max(0, 1 - h ** DOME.e) ** (1 / DOME.e)); return [x + Math.sign(x) * back(deg, y), y, z]; };

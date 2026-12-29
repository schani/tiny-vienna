import type { Pt2 } from '../../../types';

/**
 * The house's own frame: x along the Ring to the south, z out to the Ring, both from the middle of the Ring front; street at 0.2.
 * Outline and roof from the city's survey, storey heights read off the frontal photograph of 1873 (Wien Museum 163756).
 */
export const AT: [number, number, number, number] = [-638.02, 0, -616.5, Math.atan2(-0.97990795, -0.19945029)];

export const TRIM = 'clean#f0e9dc';
export const WALL = 'clean#e9e1d2';
export const STONE = 'clean#e6decf';
export const PANEL = 'clean#ecd6c5';
export const SEAM = '#cbb3a2';
export const SASH = '#46362b';
export const SHEET = 'seam#a3aaaa';
export const LEAD = '#878e8f';
export const STEEL = '#2b2f31';

/** levels: ground cornice, sills and heads of the storeys, floor band, entablature of the order, main cornice, parapet */
export const Y = { plinth: 0.78, arch: 4.4, base: 5.1, ledge: 5.65, mezz: [7.0, 9.35], band: 10.0, foot: 10.72, bel: [11.86, 14.36], hood: 14.98, third: [16.78, 18.86], order: 19.42, attic: 21.2, top: [21.66, 23.16], frieze: 24.0, eaves: 26.47, rail: 28.05 };

const turn = (x: number, z: number, r: number): Pt2[] => [1, 2, 3].map((i): Pt2 => [x + Math.sin((i * Math.PI) / 8) * r, z + Math.cos((i * Math.PI) / 8) * r]);
/** the fronts from left to right as seen from outside */
export const RING: [Pt2, Pt2] = [[-15, 0], [9.0, -0.2]];
export const END: [Pt2, Pt2] = [[9.0, 0.08], [14.92, 0.06]];
export const SOUTH: [Pt2, Pt2] = [[15.47, -0.5], [15.45, -5.97]];
export const BAY: [Pt2, Pt2] = [[17.68, -5.96], [17.62, -17.6]];
export const FAR: [Pt2, Pt2] = [[15.42, -17.58], [15.42, -22.75]];
export const REAR: [Pt2, Pt2] = [[14.93, -23.55], [-8.54, -35.3]];
export const CORNER = [END[1], ...turn(14.92, -0.49, 0.55), SOUTH[0]];
export const PATH: Pt2[] = [...RING, ...END.slice(0, 1), ...CORNER, SOUTH[1], ...BAY, ...FAR, ...REAR];
/** party wall behind */
export const PARTY: Pt2[] = [REAR[1], [-8.95, -35.2], [-15.22, -22.98], [-15.01, -2.21], RING[0]];
export const COURT: Pt2[] = [[-10.19, -13.36], [-10.1, -20.16], [-8.99, -21.25], [-2.91, -21.3], [-3.49, -19.77], [-3.44, -18.99], [-2.88, -18.21], [-2.13, -17.81], [-0.79, -18.09], [0, -19.36], [1.39, -18.62], [1.38, -13.28], [0.22, -12.27], [-9.14, -12.15]];

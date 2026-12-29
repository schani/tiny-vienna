import type { Pt2 } from '../../../types';

/**
 * The Secession's own frame: x along the front towards the Karlsplatz, +z out to the Friedrichstrasse, both from the middle of the front.
 * Sizes from the city's survey (outlines, roof model, laser heights); street at 0.2.
 */
export const AT: [number, number, number, number] = [-300.905, 0, 635.675, Math.atan2(0.6783592, 0.7347304)];

export const WHITE = 'clean#f3f1ea';
export const SHADE = 'clean#dedbd0';
export const STONE = '#cfcabd';
export const GOLD = 'metal#e9bf55';
export const SHEET = 'seam#a9b0af';
export const LEAD = '#8b9291';

/** closed cubes left and right of the entrance: [x0, x1], both from z 0 back to CUBE.z */
export const CUBE = { l: [-13.12, -4.67] as Pt2, r: [4.46, 13.13] as Pt2, z: -9.6, top: 9.6 };
/** entrance block, the niche of the door in it */
export const DOOR = { x0: -4.67, x1: 4.46, z: -2.26, top: 12.2, niche: [-2.33, 2.27] as Pt2, back: -1 };
/** drum under the dome with a pylon at each corner */
export const DRUM = { x0: -4.97, x1: 4.83, z0: -12.17, z1: -2.26, top: 16.35, wall: 13.6 };

/**
 * Lines of the walls, eastern half, left to right seen from outside; the other half is its mirror image. The surveyed outlines are those of the cornices.
 * 0 side of the niche, 1 front, 2 side of the cube, 3 step, 4 wall between cube and aisle, 5 to 7 aisle, 8 and 9 rear hall
 */
export const LINE_OF_WALLS: Pt2[] = [[2.62, -1.3], [2.62, -0.3], [12.8, -0.3], [12.8, -8.5], [12.45, -8.5], [12.45, -10.6], [15.0, -10.6], [15.0, -30.15], [10.45, -30.15], [10.45, -36.7], [0, -36.7]];
/** heights read off the photographs with a camera fitted to the surveyed corners */
export const Y = { ground: -0.9, plinth: 2.2, ledge: 2.7, block: 3.88, crown: 7.2, eaves: 9.02, cornice: 9.6, sill: 2.3, soffit: 9.95, motto: 12.2, aisle: 8.32, aisleTop: 8.92 };

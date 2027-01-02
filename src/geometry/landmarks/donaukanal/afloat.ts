import { offset } from '../../rings';
import type { Pt2 } from '../../../types';

/** Decks beside the quays on which people stand, for water/level.ts and the modules that draw them; plan data only. */

/** landing stages: ships.ts draws them, the survey has them as paved ground */
export const AFLOAT: Array<[number, number][]> = [
  [[528, -697], [534, -704], [566, -691], [607, -674], [605, -668.5], [575, -679.5], [562, -684], [540, -694]],
  [[688, -648], [742, -640], [742, -637], [688, -638.4]], [[752, -638], [779, -636], [779, -627.5], [752, -629.5]],
  [[806, -642], [911, -642], [911, -627.3], [806, -628.5]], [[919, -634], [944, -636], [944, -624.8], [919, -624]],
];
/** floor of the Schiffstation, level with the street, and the hall below it */
export const DECK: Pt2[] = [[519.4, -682.6], [551.1, -685.6], [602.8, -671.1], [621.2, -657.4], [637.3, -639.6], [634.4, -637], [615, -649.2], [600.6, -654.4], [586.1, -661.1], [560.6, -676.7], [550.3, -677.8], [524.8, -678.3]];
export const HALL: Pt2[] = [[554, -682.4], [602, -668.8], [618, -656.6], [613.5, -651.6], [600, -656.6], [585.4, -663.4], [560.4, -678.4]];
/** its western entrance: slab from the street over the head of the stairs, between the ends of the railings */
export const ENTRY: Pt2[] = [[518.9, -681.5], [520.4, -680.55], [521.7, -680.85], [520.3, -681.95]];
export const FLOOR = 0.34;

/** place of each float as in ships.ts: a corner, a point along its side; decks x0, x1, z0, z1, height over the water; gangways x, from z, to z, heights, width */
export interface Float { at: [Pt2, Pt2]; decks: number[][]; ways: number[][] }
export const FLOATS: Float[] = [
  { at: [[534.6, -701.5], [563, -688.4]], decks: [[0, 30, 0, 6.8, 0.8]], ways: [[1.6, 6.6, 10.4, 0.8, 2.6, 1.5]] },
  { at: [[574.6, -684], [606, -671.6]], decks: [[0, 28, 0, 3.4, 0.8]], ways: [] },
  { at: [[701.6, -644.6], [721, -640.6]], decks: [[0, 19.5, 0, 5.2, 0.8]], ways: [[9.2, 5, 11.6, 0.8, 2.8, 1.5]] },
  { at: [[754.8, -636.5], [777.4, -634]], decks: [[0, 22.6, 0, 5.2, 0.8]], ways: [[11.6, 5, 12.4, 0.8, 2.5, 1.5]] },
  // the Badeschiff: barge with a terrace on its cabin, frame of the pools
  { at: [[809.8, -638], [874.4, -637.2]], decks: [[0, 64.5, 0, 8.2, 2.55], [0.4, 19.6, 0.3, 7.9, 5.32], [66, 99, 0, 8.5, 1.7]], ways: [[8.8, 8.2, 17.4, 2.5, 2.6, 1.5], [49.6, 8.2, 20.9, 2.5, 2.88, 2.2]] },
  { at: [[270.65, -1070.3], [281, -1048.3]], decks: [[0, 24.3, 0, 2.9, 0.8]], ways: [[13, 2.7, 6.8, 0.8, 2.62, 1.2]] },
  { at: [[922, -629.6], [937, -629.2]], decks: [[0, 15, 0, 3.8, 0.8]], ways: [[7.4, 3.6, 8.7, 0.8, 2.66, 1.2]] },
];

export const ROOF: Pt2[] = [[558.1, -678.3], [580.6, -671.9], [603.9, -662.8], [619.4, -654.4], [615, -649.2], [600.6, -654.4], [586.1, -661.1], [560.6, -676.7]];
export const RESTAURANT = offset(ROOF, -0.75, true);

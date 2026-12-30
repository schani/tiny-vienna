import type { Party, Spot, Visitors } from '../../render/guests';
import { FLOOR } from './kit';

/** Who walks about in the State Hall, and what they stop for: a few of them, as on a weekday; what stands there see plan.ts. */
const spots: Spot[] = [
  // round the emperor: from the front, from both sides, from behind
  [0.9, 3.6, 0, 0], [3.4, 0.9, 0, 0], [-3.5, 0.6, 0, 0], [-0.8, -3.7, 0, 0],
  // a globe each
  [6.6, 2.3, 6.95, 4.12], [-6.8, 2.3, -6.95, 4.12], [6.7, -2.2, 6.95, -4.12], [-6.5, -2.3, -6.95, -4.12],
  // cases with open books, from the middle of the hall
  [13.4, 2.5, 13.4, 3.6], [16.4, -2.5, 16.4, -3.6], [25.2, 2.45, 25.2, 3.6], [28.3, -2.45, 28.3, -3.6], [-13.5, -2.5, -13.5, -3.6], [-16.4, 2.5, -16.4, 3.6], [-25.1, 2.45, -25.1, 3.6], [-28.2, -2.45, -28.2, -3.6], [33.6, 2.45, 33.6, 3.6], [-33.6, -2.45, -33.6, -3.6],
  // looking along the hall and up into the dome
  [23.0, 0.5, 0, 0], [-23.4, -0.4, 0, 0], [-35.6, 0.9, 0, 0], [9.6, -0.6, 0, 0], [35.4, -0.8, 0, 0],
  // the deep bays of the oval
  [0.6, 11.7, 0, 14.6], [-0.5, -11.8, 0, -16],
  // the pairs of statues beside the columns
  [18.0, 2.6, 18.9, 3.9], [-22.4, 2.7, -21.4, 3.9],
];
const parties: Party[] = [
  { who: [['man', 0.32], ['woman', 0.71]], spots: [0, 4, 8, 23, 21], long: 32 },
  { who: [['woman', 0.18], ['man', 0.83], ['woman', 0.46]], spots: [14, 19, 26, 5, 13], long: 45 },
  { who: [['woman', 0.93]], spots: [9, 6, 11, 18, 25], long: 24, holds: 'folded' },
  { who: [['man', 0.12]], spots: [2, 7, 12, 24, 3], long: 28, holds: 'pockets' },
  { who: [['man', 0.55], ['woman', 0.29]], spots: [16, 10, 18, 22, 1], long: 34 },
  // somebody of the house, who stays near the door
  { who: [['man', 0.68]], spots: [20, 15, 17], long: 80, holds: 'folded' },
];
export const VISITORS: Visitors & { floor: number } = { floor: FLOOR, spots, parties };
export const MANY = parties.reduce((n, p) => n + p.who.length, 0);

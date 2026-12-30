import type { Pt2 } from '../../../types';
import { groundHeight, landmarkLift } from '../../terrain';

/**
 * Plan of the terrace before the Ruprechtskirche, of the Ruprechtsstiege and of the yard below, from the city's surface map; heights from its laser
 * survey (survey height 16.1 m is 0 here), railings, copings and doors from "Wien 01 Ruprechtsstiege a" on Commons. Shared by the model and by what
 * one stands on.
 */
/** head of the stairs, the two landings, place before the corner house, shelf below the railing, yard, pavement of the street, top of the parapets */
export const [ALLEY, REST, FOOT, SIDE, SHELF, YARD, STREET, COPE] = [0.3, -3.0, -5.4, -3.9, -2.7, -7.25, -7.72, 1.5];

const clamp = (v: number): number => Math.max(0, Math.min(1, v));
export const mix = (a: Pt2, b: Pt2, t: number): Pt2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** where the model meets the ground of the app: how high that is paved, and points with the height of the paving there should the app not know its ground */
interface Rim { paved: number; at: Array<[x: number, z: number, y: number]> }
const LOW: Rim = { paved: 0.27, at: [
  [353.62, -687.5, -7.73], [352.6, -688.59, -7.72], [351.57, -689.67, -7.74], [350.07, -690.75, -7.78], [348.57, -691.82, -7.82], [347.87, -690.86, -7.73], [347.17, -689.9, -7.62], [345.98, -690.77, -7.64],
  [344.79, -691.63, -7.66], [343.6, -692.5, -7.65], [343.37, -693.88, -7.74], [343.13, -695.25, -7.83], [342.9, -696.62, -7.9], [342.67, -698, -7.92], [342.43, -699.38, -7.93], [342.2, -700.75, -7.93],
  [341.38, -701.83, -7.9], [340.55, -702.91, -7.87], [339.46, -703.68, -7.82], [338.37, -704.45, -7.79], [337.28, -705.22, -7.77], [335.92, -706.18, -7.76], [334.56, -707.15, -7.78], [333.2, -708.11, -7.79],
  [332.11, -708.88, -7.81], [331.03, -709.66, -7.82], [329.94, -710.43, -7.84], [329.14, -709.19, -7.12], [328.35, -707.95, -6.27],
] };
const HIGH: Rim = { paved: 0.32, at: [[308, -669, 0.23], [310.77, -668.31, 0.21], [313.55, -667.62, 0.23], [316.33, -666.94, 0.28], [319.1, -666.25, 0.3]] };
const EAST: Rim = { paved: 0.27, at: [[340.2, -650.5, -0.23], [341.7, -650.5, -0.5], [343.3, -650.5, -0.82]] };

/** height y drawn towards the rim within `reach` of it */
function towards({ paved, at: rim }: Rim, x: number, z: number, y: number, reach: number): number {
  const lift = landmarkLift('ruprechtskirche');
  let [near, at] = [reach, y];
  for (let i = 0; i + 1 < rim.length; i++) {
    const [a, b] = [rim[i], rim[i + 1]];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz));
    const [px, pz] = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(px - x, pz - z);
    if (d < near) [near, at] = [d, lift === undefined ? a[2] + (b[2] - a[2]) * t : groundHeight(px, pz) - lift + paved];
  }
  return at + (y - at) * (near / reach);
}
/** paving round the church: falls a little to the east, rises into the alley */
export const square = (x: number, z: number): number => {
  const y = 0.2 - 0.62 * clamp((x - 320) / 21) + (ALLEY - 0.2) * clamp((-672 - z) / 8) * clamp((325 - x) / 4);
  return towards(EAST, x, z, towards(HIGH, x, z, y, 3), 2.5);
};
/** pavement at the foot of the wall */
export const pavement = (x: number, z: number): number => towards(LOW, x, z, STREET, x < 331.5 ? 1.3 : 2.6);

/** a flight: edges at its head and foot; `lane` the far side of the strip with the two ramps for prams, on the side of the second points */
export interface Flight { head: [Pt2, Pt2]; foot: [Pt2, Pt2]; lane?: [Pt2, Pt2]; n: number; y0: number; y1: number }
export const FLIGHTS: Flight[] = [
  { head: [[318.9, -685.31], [320.92, -684.04]], foot: [[322.54, -691.79], [324.97, -690.3]], lane: [[321.71, -683.55], [326.09, -690.17]], n: 24, y0: ALLEY, y1: REST },
  { head: [[329.62, -695.61], [327.63, -696.86]], foot: [[332.39, -699.93], [330.41, -701.17]], lane: [[326.72, -697.42], [329.77, -702.15]], n: 15, y0: REST, y1: FOOT },
  { head: [[332.85, -700.19], [334.2, -702.2]], foot: [[336.79, -697.47], [338.1, -699.42]], lane: [[334.75, -703.03], [338.9, -700.2]], n: 15, y0: FOOT, y1: STREET },
];
/** short flight to the place before the corner house */
export const SIDE_STEPS: Flight = { head: [[325.9, -697.55], [323.23, -699.37]], foot: [[326.8, -698.95], [324.15, -700.77]], n: 5, y0: REST, y1: SIDE };
/** from the yard to the pavement, on both sides of the small bed */
export const YARD_STEPS: Flight[] = [
  { head: [[346.95, -689.6], [336.0, -697.2]], foot: [[347.45, -690.32], [336.55, -697.95]], n: 2, y0: YARD, y1: STREET },
  { head: [[353.1, -686.8], [351.2, -688.36]], foot: [[353.62, -687.5], [351.6, -689.1]], n: 2, y0: YARD, y1: STREET },
];
/** steps behind the gate, down to the shelf: three short flights */
export const SHELF_STEPS: Flight[] = ([[[320.49, -678.27], [319.49, -676.83], [322.03, -677.23], [321.08, -675.82]], [[323.35, -676.33], [322.43, -674.9], [324.74, -675.41], [323.78, -673.98]], [[326.0, -674.53], [325.06, -673.09], [327.35, -673.61], [326.42, -672.19]]] as Pt2[][])
  .map(([a, b, c, d], i): Flight => ({ head: [b, a], foot: [d, c], n: 5, y0: 0.22 - i * 0.97, y1: 0.22 - (i + 1) * 0.973 }));
export const ALL_STEPS = [...FLIGHTS, SIDE_STEPS, ...YARD_STEPS, ...SHELF_STEPS];

/** edge i of a flight, and the height of the tread below that edge */
export const edge = (f: Flight, i: number): [Pt2, Pt2] => [mix(f.head[0], f.foot[0], i / f.n), mix(f.head[1], f.foot[1], i / f.n)];
export const tread = (f: Flight, i: number): number => f.y0 - ((f.y0 - f.y1) * (i + 1)) / (f.n + 1);

// ground that is part of the model
export const PLATFORM: Pt2[] = [[308, -669], [319.2, -666.3], [323.2, -663.8], [324, -664.2], [334.9, -656.5], [340.2, -653.2], [340.2, -650.5], [343.35, -650.5], [345.55, -654], [342.2, -657.2], [344.43, -659.62], [343.6, -660.1], [342.9, -660.1], [342.4, -659.65], [336.0, -663.95], [336.2, -664.8], [326.24, -671.9], [319.2, -676.8], [320.5, -678.7], [323.3, -683.0], [321.71, -683.55], [318.9, -685.31]];
export const LANDING: Pt2[] = [[325.9, -697.55], [323.23, -699.37], [319.29, -693.26], [322.24, -691.32], [322.54, -691.79], [326.09, -690.17], [329.62, -695.61], [326.72, -697.42]];
export const LOWER: Pt2[] = [[332.85, -700.19], [334.75, -703.03], [331.72, -705.17], [329.77, -702.15], [332.5, -700.45]];
export const CORNER: Pt2[] = [[328.4, -707.4], [324.15, -700.77], [326.8, -698.95], [331.0, -705.55]];
/** the yard, the niche at its back with the way into the cellar included */
export const YARD_RING: Pt2[] = [[353.1, -686.8], [351.2, -688.36], [346.95, -689.6], [336.0, -697.2], [333, -700], [322.2, -684.3], [323.6, -682.9], [321, -678.9], [329.5, -674.5], [338.9, -668.3], [342.6, -663.4], [345.9, -661.1], [352.6, -668.4], [344.45, -675.25]];
export const SHELF_RING: Pt2[] = [[329.6, -674.7], [328.34, -672.94], [327.35, -673.61], [326.1, -671.8], [336.12, -664.0], [338.5, -667.3], [339.3, -668.5]];
/** pavement of the street up to the wall */
export const PAVEMENT: Pt2[] = [...LOW.at.slice(2, 6).map(([x, z]): Pt2 => [x, z]), ...LOW.at.slice(6).map(([x, z]): Pt2 => [x, z]), [331.6, -705.6], [338.8, -700.5], [338.1, -699.42], [336.55, -697.95], [347.45, -690.32], [348.5, -691.7], [351.6, -689.1], [353.62, -687.5], [352.6, -688.59]];

/** planted ground: ring, height, how high the shrubs grow and how far they stand apart */
export interface Bed { ring: Pt2[]; y: number; tall: number; every: number; dark?: number }
export const BEDS: Bed[] = [
  { ring: [[336.2, -697.2], [332.7, -699.7], [322.6, -684.3], [324.1, -682.9], [325.39, -682.23], [333.5, -694.64], [334.16, -694.16], [335.6, -696.3]], y: YARD + 0.1, tall: 1.9, every: 1.45, dark: 0.4 },
  { ring: [[334.6, -682.2], [341.1, -677.8], [346.4, -684.9], [339.6, -689.75]], y: YARD + 0.36, tall: 0.35, every: 0.95 },
  { ring: [[349.36, -690.95], [348.63, -691.4], [345.1, -686.35], [346.65, -685.2], [348.7, -688.05], [349.95, -687.2], [351.2, -689], [351.2, -689.55]], y: YARD + 0.2, tall: 0.45, every: 0.85 },
  { ring: [[342.4, -663.95], [338.44, -666.75], [336.45, -664.0], [342.38, -660.0], [343.1, -660.6], [343.5, -660.4], [344.4, -661.85]], y: -0.62, tall: 1.5, every: 1.35, dark: 0.7 },
  { ring: [[339.5, -668.05], [338.65, -667.05], [342.65, -664.25], [343.1, -664.85]], y: SHELF, tall: 1.1, every: 0.9, dark: 0.5 },
  { ring: [[345.5, -661.18], [344.7, -661.7], [343.76, -660.13], [344.44, -659.7]], y: -0.62, tall: 0.7, every: 0.8 },
  // along the steps to the shelf, falling with them
  { ring: [[321.2, -678.55], [320.95, -678.3], [323.0, -676.9], [324.0, -677.0]], y: 0.1, tall: 0.75, every: 0.7 },
  { ring: [[323.9, -677.0], [323.0, -676.9], [325.8, -674.95], [326.0, -676.8], [324.8, -677.9]], y: -0.7, tall: 0.8, every: 0.75, dark: 0.3 },
  { ring: [[326.0, -676.7], [325.8, -674.95], [328.27, -673.3], [329.4, -674.9], [328.5, -675.5]], y: -1.6, tall: 0.8, every: 0.75, dark: 0.4 },
];

export type Face = 'pebble' | 'white' | 'smooth' | 'stone' | 'ashlar';
/**
 * Walls: a to b left to right seen from the face, thickness behind it, foot, top as [way along, height] or one height, what it is made of,
 * overhang of the coping, height of the railing on it
 */
export interface Wall { a: Pt2; b: Pt2; t: number; foot: number; top: number | Pt2[]; m: Face; lip?: number; rail?: number }
const UP = 0.45;
export const STREET_WALL: Wall = { a: [338.81, -700.46], b: [331.65, -705.54], t: 0.27, foot: STREET - 0.4, top: [[0, STREET + 0.62], [0.45, STREET + 0.62], [4.95, FOOT + UP], [8.78, FOOT + UP]], m: 'pebble', lip: 0.05, rail: 0.76 };
export const CORNER_WALL: Wall = { a: [331.65, -705.54], b: [328.4, -707.84], t: 0.55, foot: STREET - 0.4, top: -2.8, m: 'white', lip: 0.04 };
export const WALLS: Wall[] = [
  STREET_WALL, CORNER_WALL,
  { a: [332.64, -699.91], b: [336.42, -697.45], t: 0.25, foot: YARD - 0.6, top: [[0, FOOT + UP], [0.3, FOOT + UP], [4.05, STREET + 0.66], [4.51, STREET + 0.66]], m: 'smooth', lip: 0.05, rail: 0.76 },
  { a: [322.42, -684.22], b: [332.64, -699.91], t: 0.25, foot: YARD - 0.6, top: [[0, ALLEY + UP], [0.3, ALLEY + UP], [7.6, REST + UP], [13.95, REST + UP], [18.72, FOOT + UP]], m: 'smooth', lip: 0.05, rail: 0.76 },
  { a: [321.95, -683.5], b: [322.42, -684.22], t: 0.25, foot: YARD - 0.6, top: ALLEY + UP, m: 'smooth' },
  { a: [326.62, -697.3], b: [331.8, -705.44], t: 0.75, foot: FOOT - 0.4, top: -2.8, m: 'white', lip: 0.04 },
  // parapets at the alley, with the gate between them
  { a: [323.0, -682.21], b: [320.58, -678.5], t: 0.55, foot: YARD - 0.2, top: COPE, m: 'pebble', lip: 0.07 },
  { a: [323.9, -682.42], b: [321.68, -683.82], t: 0.6, foot: YARD - 0.2, top: COPE, m: 'pebble', lip: 0.07 },
  { a: [318.98, -676.56], b: [326.2, -671.88], t: 0.46, foot: SHELF - 0.2, top: COPE, m: 'pebble', lip: 0.07 },
  // edge of the terrace, over the shelf and round the bed
  { a: [336.4, -664.45], b: [326.2, -671.55], t: 0.2, foot: SHELF - 0.2, top: [[0, -0.18], [12.4, 0.16]], m: 'pebble', rail: 0.95 },
  { a: [342.42, -659.6], b: [336.05, -663.95], t: 0.2, foot: SHELF - 0.2, top: -0.24, m: 'pebble', rail: 0.95 },
  // retaining wall of the shelf, and of the beds at its east end
  { a: [339.1, -668.6], b: [329.5, -675.0], t: 0.27, foot: YARD - 0.2, top: SHELF + 0.3, m: 'smooth', lip: 0.03 },
  { a: [343.62, -664.98], b: [339.0, -668.15], t: 0.27, foot: YARD - 0.2, top: SHELF + 0.3, m: 'smooth', lip: 0.03 },
  { a: [345.95, -661.2], b: [342.5, -663.6], t: 0.27, foot: YARD - 0.2, top: -0.48, m: 'smooth', lip: 0.03 },
  // dark masonry at the back of the yard, under the corner house whose own walls end at the street
  { a: [352.42, -668.45], b: [345.8, -661.14], t: 0.35, foot: YARD - 0.2, top: -1.3, m: 'stone' },
  // base of the house beside the stairs, behind its shop windows: its own walls end higher up
  { a: [322.4, -698.99], b: [318.59, -693.12], t: 0.3, foot: FOOT, top: REST + 1, m: 'stone' },
  { a: [318.59, -693.12], b: [321.92, -690.88], t: 0.3, foot: FOOT, top: REST + 1, m: 'stone' },
  { a: [342.7, -664.17], b: [338.38, -667.2], t: 0.25, foot: SHELF - 0.2, top: -0.48, m: 'smooth', lip: 0.03 },
  { a: [338.38, -667.2], b: [336.15, -664.17], t: 0.25, foot: SHELF - 0.2, top: -0.48, m: 'smooth', lip: 0.03 },
  // older masonry under the steps to the shelf: rubble between piers
  { a: [329.75, -674.99], b: [328.35, -675.92], t: 1.0, foot: YARD - 0.2, top: -1.15, m: 'ashlar' },
  { a: [328.4, -675.3], b: [325.1, -677.52], t: 0.5, foot: YARD - 0.2, top: [[0, -1.2], [3.5, -0.4]], m: 'stone' },
  { a: [325.75, -677.4], b: [324.6, -678.25], t: 1.0, foot: YARD - 0.2, top: -0.2, m: 'smooth' },
  { a: [324.95, -677.6], b: [321.3, -678.95], t: 0.5, foot: YARD - 0.2, top: [[0, -0.3], [3.9, 0.55]], m: 'stone' },
  // low walls of the beds in the yard and by the street
  ...([[[339.52, -690.17], [334.22, -682.16]], [[334.22, -682.16], [341.22, -677.44]], [[341.22, -677.44], [346.87, -684.93]], [[346.87, -684.93], [339.52, -690.17]]] as Pt2[][]).map(([a, b]): Wall => ({ a, b, t: 0.24, foot: YARD - 0.2, top: YARD + 0.46, m: 'smooth', lip: 0.02 })),
  ...([[[348.57, -691.82], [344.74, -686.45]], [[351.4, -689.85], [348.57, -691.82]], [[351.56, -688.87], [351.4, -689.85]], [[350.04, -686.72], [351.56, -688.87]], [[348.79, -687.63], [350.04, -686.72]], [[346.87, -684.93], [348.79, -687.63]]] as Pt2[][]).map(([a, b]): Wall => ({ a, b, t: 0.22, foot: STREET - 0.3, top: YARD + 0.3, m: 'smooth', lip: 0.02 })),
];
/** height of a wall's top at x along it */
export const topAt = (w: Wall, x: number): number => {
  if (typeof w.top === 'number') return w.top;
  let i = 0;
  while (i < w.top.length - 2 && x > w.top[i + 1][0]) i++;
  const [p, q] = [w.top[i], w.top[i + 1]];
  return p[1] + (q[1] - p[1]) * clamp((x - p[0]) / (q[0] - p[0]));
};
/** way into the cellar club: front of the low porch in the niche of the yard, left to right, and how deep it is */
export const PORCH: { a: Pt2; b: Pt2; deep: number; h: number } = { a: [350.35, -670.3], b: [347.45, -667.1], deep: 2.6, h: 3.05 };

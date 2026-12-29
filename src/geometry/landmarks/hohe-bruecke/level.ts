import type { Pt2 } from '../../../types';
import { slopeHeight } from '../../terrain';
import type { Block } from '../schottentor/faces';
import { ENDS, high, KERB_N, KERB_S, local, low, LOW_EAST, LOW_WEST, NE, NORTH, O, side, SOUTH, STAIR, survey, SW, world } from './plan';

/**
 * The two streets of the Hohe Brücke for whoever moves on them. The ground of the city is there what one sees from above: Wipplingerstrasse with the deck,
 * and the Tiefer Graben north and south of it (`seen`, asked by terrain.ts). Below the deck lies the other storey: `level` and `blocks` for people,
 * `laneFloor` for vehicles. The stairs in the south-east join both.
 */
/** what the app adds to that ground; bridge, walls and lower street rise by it as one */
export const lift = (x: number, z: number): number => { const g = slopeHeight(x, z); return g ? g - survey(x, z) : 0; };
const REACH = 32;
/** paving over the carriageway */
const K = 0.12;
/** houses stand on the edge of these streets */
const WALL = 0.4;
const near = (x: number, z: number) => Math.abs(x - O[0]) < REACH && Math.abs(z - O[1]) < REACH;
const spans = (x: number, z: number, by = 0): boolean => {
  if (x < ENDS.west || x > ENDS.east) return false;
  const free = x > -8.05 && x < 8.5 ? 0 : by;
  return z >= NORTH(x) - free && z <= SOUTH(x) + free;
};
const ravine = (x: number, z: number, by = 0): boolean => z > ENDS.north && z < ENDS.south && x > side(z, 1) - by && x < side(z, 2) + by;

/** height of the open ground over the datum, as groundHeight(): of the deck, else of the lower street; null outside the opening */
export function seen(x: number, z: number): number | null {
  if (!near(x, z)) return null;
  const [u, v] = local(x, z);
  if (spans(u, v, WALL)) return high(u, v) - 0.2 + lift(x, z);
  return ravine(u, v, WALL) ? low(u, v) - 0.2 + lift(x, z) : null;
}
/** is the deck over the lower street here? */
export function covered(x: number, z: number): boolean {
  if (!near(x, z)) return false;
  const [u, v] = local(x, z);
  return spans(u, v) && ravine(u, v);
}
/** carriageway of the lower street, where the deck is over it */
export function laneFloor(x: number, z: number): number {
  return low(...local(x, z)) + lift(x, z);
}
/** does a way lead through below the bridge, or up the stairs? */
export function runsUnder(pts: ReadonlyArray<readonly number[]>): boolean {
  if (!pts.some(([x, z]) => Math.hypot(x - O[0], z - O[1]) < 400)) return false;
  const l = pts.map(([x, z]) => local(x, z));
  return l.some(([u, v], i) => {
    if (!i) return false;
    const [a, b] = l[i - 1];
    const at = (z: number) => a + ((u - a) * (z - b)) / (v - b);
    // across an edge or the middle line of the deck, or along the stairs
    if (Math.abs(v - b) > Math.abs(u - a) && [NE, 0, SW].some((z) => (b - z) * (v - z) < 0 && at(z) > side(z, 1) && at(z) < side(z, 2))) return true;
    const m = (a + u) / 2;
    return Math.abs(b - STAIR.z) < 0.2 && Math.abs(v - STAIR.z) < 0.2 && m > STAIR.foot && m < STAIR.head;
  });
}

/** stairs from the lower pavement up to that of the bridge */
const [Y0, Y1] = [low(STAIR.foot, STAIR.z) + K, high(STAIR.head, STAIR.z) + K];
const flight = (u: number) => Y0 + ((Y1 - Y0) * (u - STAIR.foot)) / (STAIR.head - STAIR.foot);

/** Surface below the deck or on the stairs, as somebody with the feet at `from` finds it; undefined where one stands on the street. */
export function level(x: number, z: number, from?: number): { y: number; kind: string } | undefined {
  if (!near(x, z)) return undefined;
  const [u, v] = local(x, z), up = lift(x, z);
  const most = from === undefined ? Infinity : from + 0.6;
  // inside the hill a little into the walls: squares of half a metre lie askew to them
  if (u >= STAIR.foot && u <= STAIR.head && Math.abs(v - STAIR.z) <= STAIR.half + (u < STAIR.open - 0.5 ? 0.25 : 0)) {
    const y = flight(u) + up;
    // under the open sky from `open` on
    if (from === undefined ? u > STAIR.open : u > STAIR.open || most < high(u, v) + up) return y <= most || u > STAIR.open ? { y, kind: 'stairs' } : undefined;
    return undefined;
  }
  // the door at the foot
  const door = u > side(v, 2) - 0.1 && u < STAIR.foot && Math.abs(v - STAIR.z) <= STAIR.half;
  const road = u > LOW_WEST(v) && u < LOW_EAST(v), y = low(u, v) + up + (road ? 0 : K), kind = road ? 'road' : 'quay';
  // in front of the arch the map of the streets has the fences of the deck
  if (from !== undefined && !spans(u, v) && brink(x, z)) return y <= most ? { y, kind } : undefined;
  if (from === undefined || most > high(u, v) + up || !spans(u, v) || !(door || ravine(u, v))) return undefined;
  return { y, kind };
}

const wall = (pts: Pt2[], y0: number, y1: number): Block[] => pts.slice(1).map((p, i) => [...world(...pts[i]), ...world(...p), y0, y1] as Block);
const { z: S, half: H, foot, open, head } = STAIR;
/** sides of the passage and of the stairs, railings of the bridge; heights of the model */
export const blocks: Block[] = [
  ...wall([[side(-10, 1), -10], [side(0, 1), 0], [side(10, 1), 10]], -9, -0.6),
  ...wall([[side(-10, 2), -10], [side(0, 2), 0], [side(S - H - 0.12, 2), S - H - 0.12], [foot + 0.3, S - H - 0.24], [head, S - H - 0.24]], -9, -0.6),
  ...wall([[side(10, 2), 10], [side(S + H + 0.12, 2), S + H + 0.12], [foot + 0.3, S + H + 0.24], [head, S + H + 0.24]], -9, -0.6),
  ...wall([[-6.4, -8.5], [8.45, -8.5]], 0, 1.4),
  ...wall([[-8.3, 9.6], [-8.1, 7.55], [7, 7.55]], 0, 1.4),
  ...wall([[head, S - H - 0.12], [open, S - H - 0.12], [open, S + H + 0.12]], 0, 1.4),
];

/** Paving that the landmark brings with it, for the map of the streets: type as in the city's survey, height, outline. */
export const PAVING: Array<[type: 'FF' | 'GG', y: number, ring: Pt2[]]> = (() => {
  const ring = (a: (t: number) => Pt2, b: (t: number) => Pt2, t0: number, t1: number): Pt2[] => {
    const ts = Array.from({ length: 25 }, (_, i) => t0 + ((t1 - t0) * i) / 24);
    return [...ts.map(a), ...ts.reverse().map(b)].map(([x, z]) => world(x, z));
  };
  const across = (f: (z: number) => number) => (z: number): Pt2 => [f(z), z], along = (f: (x: number) => number) => (x: number): Pt2 => [x, f(x)];
  const { north, south, west, east } = ENDS;
  return [
    ['GG', 0.32, ring(across((z) => side(z, 1)), across((z) => side(z, 2)), north, south)],
    ['FF', 0.2, ring(across(LOW_WEST), across(LOW_EAST), north, south)],
    ['GG', 0.32, ring(along(NORTH), along(SOUTH), west, east)],
    ['FF', 0.2, ring(along(KERB_N), along(KERB_S), west, east)],
  ];
})();
/** The squares of the map along the edges of the deck lie half in either street: closed above, for the people below they are none of their business. */
export function brink(x: number, z: number): boolean {
  if (!near(x, z)) return false;
  const [u, v] = local(x, z);
  return ravine(u, v) && ((v > SW - 0.4 && v < SW + 0.9) || (v < NE + 0.4 && v > NE - 0.9));
}
/** what keeps people from the edge of the deck and from the opening of the stairs; vehicles below have nothing to do with it */
export const FENCES: Pt2[][] = ([
  [[-6.6, NE - 0.5], [8.7, NE - 0.5], [8.7, -7.8], [-6.6, -7.8]], [[-8.3, SW + 0.5], [7, SW + 0.5], [7, 6.85], [-8.1, 6.85]], [[open - 0.6, S - H - 0.45], [head, S - H - 0.45], [head, 7.8], [open - 0.6, 7.8]],
  // corners of the deck in the south, over the lower pavements
  [[-8.8, 7.6], [-7.7, 7.6], [-7.85, 10.8], [-8.95, 10.8]], [[6.4, 7.2], [8.3, 7.2], [8.3, 8.7], [6.3, 8.7]],
  // the granite cubes along the kerbs
  ...[-7.1, -4.3, -1.5, 1.3, 4.1, 6.9].flatMap((u, i) => [-5.35 - i * 0.05, 0.95 - i * 0.046].map((v) => [[u - 0.4, v - 0.4], [u + 0.4, v - 0.4], [u + 0.4, v + 0.4], [u - 0.4, v + 0.4]])),
] as Pt2[][]).map((r) => r.map(([x, z]) => world(x, z)));

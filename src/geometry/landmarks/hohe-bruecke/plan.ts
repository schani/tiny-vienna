import type { Pt2 } from '../../../types';
import raw from './terrain.json';

/**
 * Hohe Brücke in its own frame: x along the Wipplingerstrasse to the south-east, +z towards the Freyung, both from the middle of the bridge;
 * the roadway lies at 0.2, which is 17.35 m over Wiener Null, the Tiefer Graben below at 8.6 to 9.0 m.
 * Kerbs, walls and posts from the city's survey and the 2025 aerial photograph.
 */
export const O: Pt2 = [-104, -739];
const [C, S] = [0.8196, 0.5729];
export const AT: [number, number, number, number] = [O[0], 0, O[1], Math.atan2(-S, C)];
export const world = (x: number, z: number): Pt2 => [O[0] + x * C - z * S, O[1] + x * S + z * C];
export const local = (x: number, z: number): Pt2 => [(x - O[0]) * C + (z - O[1]) * S, -(x - O[0]) * S + (z - O[1]) * C];
/** model height of a height over Wiener Null */
export const wn = (h: number) => h - 17.15;

/** walls of the ravine: [z, west, east], along the houses */
export const SIDES: Array<[number, number, number]> = [[-24, -5, 9.75], [-19.6, -5.35, 9.25], [-14.4, -5.85, 8.85], [-8.5, -6.35, 8.5], [7.9, -8, 6.95], [11, -8.4, 6.6], [16.5, -9.1, 5.85], [24, -10.15, 4.85]];
export const side = (z: number, k: 1 | 2): number => {
  const i = Math.max(0, Math.min(SIDES.length - 2, SIDES.findIndex((s) => s[0] > z) - 1));
  const [a, b] = [SIDES[i], SIDES[i + 1]];
  return a[k] + ((b[k] - a[k]) * (z - a[0])) / (b[0] - a[0]);
};
/** edges of the deck: railing towards the Danube canal, railing towards the Freyung */
export const [NE, SW] = [-8.65, 7.7];
/** where the opening ends: arms of the Wipplingerstrasse and of the Tiefer Graben */
export const ENDS = { west: -20, east: 19.5, north: -24, south: 24 };

/** the app's ground before its hills are drawn higher, over the same triangles as there */
const at = (i: number, j: number) => raw.mm[j * raw.nx + i] / 1000;
export function survey(x: number, z: number): number {
  const [u, v] = [(x - raw.x) / raw.step, (z - raw.z) / raw.step];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const [a, b] = [u - i, v - j];
  const [h0, h1] = [at(i, j), at(i + 1, j + 1)];
  return a >= b ? h0 * (1 - a) + at(i + 1, j) * (a - b) + h1 * b : h0 * (1 - b) + at(i, j + 1) * (b - a) + h1 * a;
}

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** height of the pavement's bed in the lower street and on the approaches; near the ends it runs out into the app's own ground */
export function low(x: number, z: number): number {
  const y = wn(z < 0 ? 8.6 : 8.6 + Math.min(0.3, z * 0.035));
  const t = Math.max(ease((ENDS.north + 6 - z) / 5.5), ease((z - ENDS.south + 6) / 5.5));
  return y + (survey(...world(x, z)) + 0.2 - y) * t;
}
export function high(x: number, z: number): number {
  // from the houses at the bridge evenly to the street at the ends of the opening, whose own ground already falls into the ravine here
  const [end, t] = x < 0 ? [ENDS.west, ease((-8.6 - x) / (-8.6 - ENDS.west))] : [ENDS.east, ease((x - 8.6) / (ENDS.east - 8.6))];
  return t ? 0.2 + survey(...world(end, z)) * t : 0.2;
}
/** opening in the city's ground, map metres */
export const CUT: Pt2[] = ([[-20, -8.4], [-6.4, -8.6], [-5, -24], [9.75, -24], [8.5, -8.95], [19.5, -9.05], [19.5, 7.75], [7, 7.9], [4.85, 24], [-10.15, 24], [-8.35, 10.6], [-10.7, 8.15], [-20, 8.45]] as Pt2[]).map(([x, z]) => world(x, z));

/** middle of the opening between the walls, which lean to the west going south; the vault and its two fronts are drawn round it */
export const mid = (z: number): number => (side(z, 1) + side(z, 2)) / 2;
/** half the width between the walls */
export const HALF = 7.45;
/** fronts of the arch towards the canal and the Freyung: the footways stand out over them by two metres */
export const [NF, SF] = [-6.5, 5.6];
/** where the rounded corners of the deck meet the walls */
export const [NC, SC] = [-9.75, 8.75];
/** heights: springing of the arch and its rise, underside of the deck, pavement over it, paving below */
export const SPRING = -4.7;
export const RISE = 3.15;
export const UNDER = -0.42;
export const DECK = 0.32;
export const PAVED = -8.32;
/** ends of the straight railings, [from, to] */
export const RAIL_N: Pt2 = [-5.35, 6.55];
export const RAIL_S: Pt2 = [-6.5, 5.5];
/** stairs from the lower street up to the pavement in the south-east: middle line, half width, foot and head */
export const STAIR = { z: 6.8, half: 0.68, foot: 7.55, head: 19.2, open: 14.4 };

export type Line = (t: number) => number;
/** piecewise line through [along, across] */
const through = (pts: Pt2[]): Line => (t) => {
  let i = 0;
  while (i < pts.length - 2 && t > pts[i + 1][0]) i++;
  const [a, b] = [pts[i], pts[i + 1]];
  return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]);
};
/** Tiefer Graben: x of the kerbs in the west and east by z */
export const [LOW_WEST, LOW_EAST] = [through([[-24, -2.2], [-13.4, -3.1], [-8.4, -3.6], [7.9, -5.1], [10.2, -5.4], [24, -7.3]]), through([[-24, 7.1], [-13.8, 6.2], [-8.5, 5.8], [7.7, 4.2], [13.8, 3.5], [24, 2.15]])];
/** Wipplingerstrasse: z of its edges and kerbs by x, first those towards the canal */
export const NORTH = through([[-20, -8.35], [-6.5, -8.6], [-6.4, NE], [8.4, NE], [8.5, -8.95], [19.5, -9.05]]);
export const SOUTH = through([[-20, 8.4], [-10.7, 8.12], [-8.4, 10.55], [-8.3, 9.7], [-8.05, SW], [6.95, SW], [7, 7.85], [19.5, 7.7]]);
export const KERB_N = through([[-20, -5.55], [-8.75, -5.75], [-8.3, -4.35], [-7.2, -4.1], [7.6, -4.4], [8.9, -4.7], [9.3, -6.2], [19.5, -6.4]]);
export const KERB_S = through([[-20, 4.5], [-10.4, 3.5], [-9.85, 1.5], [-8.5, 0.4], [7.6, 0.02], [9.1, 0.3], [9.5, 2.8], [19.5, 3.35]]);

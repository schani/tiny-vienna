import type { Pt2 } from '../types';

/**
 * The raised ground before the Palmenhaus, modelled on a level street: its slopes to the Heldenplatz side, to the
 * Goethegasse and to the garden path run out on it, and terrain.ts bends their feet to the relief; heights are world metres, plans are local:
 * x along the front of the Palmenhaus from north-west to south-east, z towards the garden.
 */
export const PALMENHAUS_ID = 'w28798683';
export const ORIGIN: Pt2 = [-224.59, 127.42];
export const TURN = (-51.21 * Math.PI) / 180;
const STREET = 0.2;
/** foot of the building above the street, paving above that */
export const RAISE = 2.97;
export const PAVING = 0.13;
export const TOP = STREET + RAISE + PAVING;
/** level the slopes run out at, just over the paving of the squares */
const FOOT = 0.3;

const [COS, SIN] = [Math.cos(-TURN), Math.sin(-TURN)];
export const toWorld = ([x, z]: Pt2): Pt2 => [ORIGIN[0] + x * COS - z * SIN, ORIGIN[1] + x * SIN + z * COS];
const toLocal = (x: number, z: number): Pt2 => [(x - ORIGIN[0]) * COS + (z - ORIGIN[1]) * SIN, (z - ORIGIN[1]) * COS - (x - ORIGIN[0]) * SIN];

/** The arch in the east wing, in the same frame as the terrace. Local +z faces Goethegasse. */
export const GOETHE = { x: 73.78, z: 2.2, yaw: Math.atan2(0.73, -0.684), depth: 1.9, width: 3.3, hinge: 1.56 };
const gatePoint = (x: number, z: number): Pt2 => {
  const c = Math.cos(GOETHE.yaw), s = Math.sin(GOETHE.yaw);
  return toWorld([GOETHE.x + x * c + z * s, GOETHE.z - x * s + z * c]);
};
/** Extend beyond the padded footprint on both sides. terraceLevel supplies the slope under this floor. */
export const GATE_FLOOR = {
  y: FOOT,
  open: [[gatePoint(-GOETHE.hinge, -3), gatePoint(GOETHE.hinge, -3), gatePoint(GOETHE.hinge, 1), gatePoint(-GOETHE.hinge, 1)]],
  piers: [-GOETHE.hinge, GOETHE.hinge].map((x) => [gatePoint(x, -GOETHE.depth / 2), gatePoint(x, -(GOETHE.depth + GOETHE.width) / 2)]),
};

/** middle of the hall, on the axis of the stairs */
const AXIS = -16.95;
/** balustrade over the garden wall: from the north-west, along the front, to the south-east */
export const WEST: Pt2[] = [[-70.6, 36.5], [-70.6, 27.5], [-69.6, 24.2], [-67.6, 21.6], [-65, 19.7], [-62, 18.7]];
export const EAST: Pt2[] = [[47.2, 18.7], [47.6, 20.3], [49.5, 23.2], [52.4, 25.7], [55.5, 27.2], [60.5, 28.3]];
/** stairs, for the north-west half: first step, corner landing, outer edge, wall beside the fountain, foot */
export const STAIR = { half: 3.1, front: 18.7, wall: 21.9, start: 3.2, corner: 9.75, outer: 13.55, foot: 27.3, steps: [13, 14] };
export const LANDING = STREET + ((TOP - STREET) * STAIR.steps[1]) / (STAIR.steps[0] + STAIR.steps[1]);
/** slope towards the Heldenplatz: run, and the corner it fans out from */
export const SLOPE = 19;
export const CORNER: Pt2 = [-78, 0.9];
/** edge of the level terrace from the garden path round to the gate; a grass bank falls away from it */
export const BANK: Pt2[] = [[66.4, 28.4], [70, 23.7], [72.4, 19.5], [73.3, 15], [74.2, 12.6]];
export const BANK_FOOT: Pt2[] = [[68.6, 31.6], [73.4, 26.2], [75.9, 21], [76.7, 15.6], [76.9, 12.7]];
/** Level part, stairs left out. Meet the surveyed southeast facade return at the end of the bank. */
export const LEVEL: Pt2[] = [CORNER, [-78, 18.7], [-62, 18.7], [47.2, 18.7], ...EAST.slice(1), ...BANK, toLocal(-183.68, 190.08), [74.3, 6.6], [76.3, 6.2], [77.25, 4.5], [71.7, -1.45], [69.5, -1.1], [69.5, 0.9]];
/** garden path up to the terrace, and the way in from the Goethegasse: middle line from the top down, half width */
export const RAMPS: Array<{ from: Pt2; to: Pt2; half: number }> = [
  { from: [64.4, 27.6], to: [65.8, 45.6], half: 1.6 },
  { from: [74.42, 1.6], to: [83.6, -7.4], half: 1.9 },
];

const inside = ([x, z]: Pt2, p: Pt2[]) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
};
const mix = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t));

/** height of the slope to the Heldenplatz at a local point outside the level part */
export const slopeLevel = (x: number, z: number) => mix(TOP, FOOT, Math.hypot(Math.max(0, CORNER[0] - x), Math.max(0, z - STAIR.front, CORNER[1] - z)) / SLOPE);
export const rampLevel = (t: number) => mix(TOP, FOOT, t);

/** World height of the raised ground at a world position, null off it. */
export function terraceLevel(wx: number, wz: number): number | null {
  if (wx < -300 || wx > -158 || wz < 30 || wz > 215) return null;
  const [x, z] = toLocal(wx, wz);
  if (inside([x, z], LEVEL)) return TOP;
  const u = Math.abs(x - AXIS);
  const S = STAIR;
  if (z >= S.front && z < S.foot && u < S.outer) {
    if (z < S.wall) return u < S.start ? TOP : mix(TOP, LANDING, (u - S.start) / (S.corner - S.start));
    return u > S.corner ? mix(LANDING, STREET, (z - S.wall) / (S.foot - S.wall)) : null;
  }
  for (const r of RAMPS) {
    const [dx, dz] = [r.to[0] - r.from[0], r.to[1] - r.from[1]];
    const l = Math.hypot(dx, dz);
    const t = ((x - r.from[0]) * dx + (z - r.from[1]) * dz) / (l * l);
    if (t >= 0 && t < 1 && Math.abs((x - r.from[0]) * dz - (z - r.from[1]) * dx) / l < r.half + 0.3) return rampLevel(t);
  }
  const west = x < CORNER[0] || (z >= S.front && x < -62 && inside([x, z], [CORNER, [CORNER[0], S.front + SLOPE], [WEST[0][0], S.front + SLOPE], ...WEST]));
  const level = west ? slopeLevel(x, z) : FOOT;
  return level > FOOT ? level : null;
}

const mirror = (l: Pt2[]): Pt2[] => l.map(([x, z]) => [2 * AXIS - x, z]);
const side = (r: (typeof RAMPS)[number], s: number, a: number, b: number): Pt2[] => {
  const [dx, dz] = [r.to[0] - r.from[0], r.to[1] - r.from[1]];
  const k = (s * (r.half + 0.3)) / Math.hypot(dx, dz);
  return [a, b].map((t) => [r.from[0] + dx * t - dz * k, r.from[1] + dz * t + dx * k]);
};
const [L, R] = [AXIS - STAIR.outer, AXIS - STAIR.corner];
const FLIGHT: Pt2[][] = [
  [[L, STAIR.front], [L, STAIR.foot]],
  [[AXIS - STAIR.half, STAIR.wall], [R, STAIR.wall], [R, STAIR.foot]],
];
/** What nobody walks through, in world coordinates: balustrades, garden wall, stair cheeks, edges of the ramps and the bank. */
export const TERRACE_WALLS: Pt2[][] = ([
  [...WEST, [AXIS - STAIR.start, STAIR.front]],
  [[AXIS + STAIR.start, STAIR.front], ...EAST, [62.4, 28.6]],
  // The two fluted urns stand on square plinths just off the façade.
  ...[-66.2, 32.3].map((x) => [[x - 0.8, 3.5], [x + 0.8, 3.5]]),
  ...FLIGHT,
  ...FLIGHT.map(mirror),
  BANK,
  BANK_FOOT,
  ...RAMPS.flatMap((r) => [side(r, -1, 0.02, 0.86), side(r, 1, 0.02, 0.86)]),
] as Pt2[][]).map((l) => l.map(toWorld));
/** the landing over the fountain, and the café */
export const BALCONY: Pt2[] = ([[AXIS - 9, 20.2], [AXIS + 9, 20.2]] as Pt2[]).map(toWorld);
export const CAFE: Pt2[][] = [[[-46.7, 6], [AXIS - 3, 6], [AXIS - 3, 11.2], [-46.7, 11.2]], [[AXIS + 3, 6], [17.4, 6], [17.4, 11.2], [AXIS + 3, 11.2]]].map((r) => (r as Pt2[]).map(toWorld));

/** Half width of the way walkers keep to on the raised ground: narrow on stairs and ramps; null elsewhere. */
export function terraceWay(wx: number, wz: number): number | null {
  if ((terraceLevel(wx, wz) ?? 0) < 0.6) {
    const [x, z] = toLocal(wx, wz);
    const u = Math.abs(x - AXIS);
    return u > STAIR.corner && u < STAIR.outer && z > STAIR.wall && z < STAIR.foot + 1.5 ? 0.8 : null;
  }
  const [gx, gz] = gatePoint(0, -GOETHE.depth / 2);
  if (Math.hypot(wx - gx, wz - gz) < 3) return 0.8;
  return terraceLevel(wx, wz) === TOP && toLocal(wx, wz)[1] < STAIR.front - 2 ? 2.2 : 0.8;
}
/** whether a line of the walk graph runs through a wall or the bank */
export const meetsWall = (pts: Pt2[]): boolean => {
  const turn = (a: Pt2, b: Pt2, c: Pt2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const cross = (a: Pt2, b: Pt2, c: Pt2, d: Pt2) => turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0;
  return pts.slice(1).some((b, i) => TERRACE_WALLS.some((w) => w.slice(1).some((d, j) => cross(pts[i], b, w[j], d))));
};

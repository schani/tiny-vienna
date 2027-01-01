import type { Pt2 } from '../../types';
import type { TrafficData } from './types';
import type { WalkGrid } from './grid';

// Two spare bits of the walk raster. Neither is an obstacle to a pedestrian.
export const NO_PARK = 64, CROSSING = 128;
export interface Markings {
  zebras?: number[][];
  stopLines?: number[][];
  bike?: Array<{ k: string; pts: number[] }>;
  trams?: number[][];
}

const points = (flat: number[]): Pt2[] => {
  const pts: Pt2[] = [];
  for (let i = 0; i < flat.length; i += 2) pts.push([flat[i], flat[i + 1]]);
  return pts;
};

/** Keep the entire body out of the swept lane, including at short connectors.
 * Buffer the painted stripes themselves, not just the OSM crossing node. */
export function markKerbs(grid: WalkGrid, T: TrafficData, rd: Markings | null) {
  for (const [, , flags, n, width, , , pts] of T.edges) {
    if (!(flags & 3)) continue;
    const lanes = flags & 8 ? n : 2 * n;
    grid.stampLine(pts, Math.min(width, lanes * 3) - 0.35, NO_PARK);
  }
  for (const line of T.driveways ?? []) grid.stampLine(line, 3.6, NO_PARK);
  for (const [x, z] of T.crossings) grid.stampCircle(x, z, 5.5, NO_PARK);
  for (const { x, z } of T.stops) grid.stampCircle(x, z, 15, NO_PARK);
  for (const { ring, kind } of T.zones) if (kind === 'ped') grid.fillPoly(ring, NO_PARK);
  for (const t of rd?.trams ?? []) grid.stampLine(points(t), 3.1, NO_PARK);
  for (const { k, pts } of rd?.bike ?? []) {
    // 'c' marks the entire street where bicycles may go both ways.
    if (k !== 'c') grid.stampLine(points(pts), k === 'x' ? 12 : 2, NO_PARK);
  }
  for (const z of rd?.zebras ?? []) {
    const a: Pt2 = [(z[0] + z[2]) / 2, (z[1] + z[3]) / 2], b: Pt2 = [(z[4] + z[6]) / 2, (z[5] + z[7]) / 2];
    grid.stampLine([a, b], 11.8, NO_PARK);
    grid.stampLine([a, b], 1.45, CROSSING);
  }
  for (const line of rd?.stopLines ?? []) grid.stampLine(points(line), 1.2, NO_PARK | CROSSING);
}

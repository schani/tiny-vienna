import type { BuildingRecord, CityData, Pt2 } from '../types';
import { contextRecords } from './context';
import { correct, isOpen, levelRoofs, sheathe } from './corrections';
import { parseRoofs, withRealHeights, type Roofs } from './roofModel';
import type { RoadsDetail } from './streets';

/** metres along the sides of the squares the houses are built in and the ground is cut into */
export const SQUARE = 256;

/** The outlines of the city model, then those at the edge of the map; `buildings` with the heights that were measured. */
export function recordsOf(data: CityData, context: RoadsDetail['context'], meta: ContextMeta, roofs: Roofs | null): { records: BuildingRecord[]; buildings: BuildingRecord[] } {
  const records = [...data.buildings, ...contextRecords(context ?? [], meta).filter((b) => b.h && !isOpen(b))];
  levelRoofs(records, roofs);
  return { records, buildings: withRealHeights(records, roofs) };
}
/** name, address, and the courtyards if there are any */
export type ContextMeta = Array<[string, string, Pt2[][]?]>;
export const openRoofs = (bin: ArrayBuffer | null, ridges: Roofs['ridges']): Roofs | null => (bin ? sheathe({ ...parseRoofs(bin), ridges }) : null);

/** The city as it is, not as the files have it. Page and workers must do the same: the houses go by their numbers. */
export function prepare(data: CityData, roads: RoadsDetail | null, around: number[] | null, landmarks: string[]): void {
  correct(data, roads);
  if (!around) return;
  const [x, z, r] = around, keep = new Set(landmarks);
  data.buildings = data.buildings.filter((b) => keep.has(b.id) || b.outer.some((p) => Math.hypot(p[0] - x, p[1] - z) < r));
}

import type { BuildingRecord, CityData, Pt2 } from '../types';
import { contextRecords } from './context';
import { isOpen, levelRoofs } from './corrections';
import { parseRoofs, withRealHeights, type Roofs } from './roofModel';
import type { RoadsDetail } from './streets';

/** The outlines of the city model, then those at the edge of the map; `buildings` with the heights that were measured. */
export function recordsOf(data: CityData, context: RoadsDetail['context'], meta: ContextMeta, roofs: Roofs | null): { records: BuildingRecord[]; buildings: BuildingRecord[] } {
  const records = [...data.buildings, ...contextRecords(context ?? [], meta).filter((b) => !isOpen(b))];
  levelRoofs(records, roofs);
  return { records, buildings: withRealHeights(records, roofs) };
}
/** name, address, and the courtyards if there are any */
export type ContextMeta = Array<[string, string, Pt2[][]?]>;
export const openRoofs = (bin: ArrayBuffer | null, ridges: Roofs['ridges']): Roofs | null => (bin ? { ...parseRoofs(bin), ridges } : null);

import type { BuildingRecord } from '../types';
import type { LandmarkFile } from './heroes';
import type { Grounded } from './terrain';

/** surveyed heights of the ground that some of heroes/ stand on, by one of their records: metres over the datum */
const SURVEYED: Record<string, number> = {
  w1105055548: 4.6, // Neue Burg: between Heldenplatz (4.4), Ring (5.7) and Burggarten (3.4)
  'context-161': 1.35, // Akademie der bildenden Künste: foot of the stairs on Schillerplatz; the site falls 2.8 m to the south
};

/**
 * All models that stand on the true ground, for trueGroundUnder(): the landmarks with a file of their own, and those of heroes/, whose records
 * (`replaced`) are found by the groups they move in.
 */
export function groundedModels(files: Array<[key: string, file: LandmarkFile]>, replaced: string[], buildings: BuildingRecord[], groupOf: (i: number) => number): Grounded[] {
  const byId = new Map(buildings.map((b, i) => [b.id, i])), taken = new Set(files.flatMap(([, f]) => f.replaces)), heroes = new Map<number, BuildingRecord[]>();
  for (const id of replaced) {
    const i = byId.get(id);
    if (i === undefined || taken.has(id) || buildings[i].minH > 2) continue;
    heroes.set(groupOf(i), [...(heroes.get(groupOf(i)) ?? []), buildings[i]]);
  }
  return [
    ...files.map(([key, { replaces, base, cuts, yard }]) => ({ key, records: replaces.flatMap((id) => buildings[byId.get(id) ?? -1] ?? []), base, cuts, yard })),
    ...[...heroes.values()].map((records) => ({ key: records[0].id, records, base: records.map((b) => SURVEYED[b.id]).find((h) => h !== undefined) })),
  ];
}

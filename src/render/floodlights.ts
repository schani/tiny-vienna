import { LANDMARK_FILES } from '../geometry/heroes';
import { landmarkOf } from '../landmarks';
import type { BuildingRecord } from '../types';

/** Landmarks lit from below after dusk, checked against night photographs except Peterskirche, for which none was found: strength, negative where the light is cool white. */
const LIT: Record<string, number> = {
  Stephansdom: -1,
  'Wiener Staatsoper': 1,
  'Neue Burg': 1,
  Michaelertrakt: 0.9,
  Peterskirche: 0.8,
  Albertina: 0.6,
  'Äußeres Burgtor': 0.6,
  Minoritenkirche: 0.7,
};

/** the same for the landmarks that have a file of their own, by record */
const own = new Map(LANDMARK_FILES.flatMap(([, { replaces, lit }]) => (lit ? replaces.map((id) => [id, lit] as const) : [])));

export const floodlight = (b: BuildingRecord): number => own.get(b.id) ?? LIT[landmarkOf(b)?.name ?? ''] ?? 0;

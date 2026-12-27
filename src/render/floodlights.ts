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

export const floodlight = (b: BuildingRecord): number => LIT[landmarkOf(b)?.name ?? ''] ?? 0;

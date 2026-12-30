import type { FrontPlan, Pieces } from '../plan';
import { frontsA, rennA } from './renngassePieces';
import { frontsB, rennB } from './renngasseSchool';

/** Renngasse, from the Freyung to Wipplingerstraße; photographs in renngasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB];
export const pieces: Pieces = { ...rennA, ...rennB };

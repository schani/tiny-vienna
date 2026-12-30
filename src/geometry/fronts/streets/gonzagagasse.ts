import type { FrontPlan, Pieces } from '../plan';
import { frontsA, gonzagaA } from './gonzagagasseA';
import { frontsB, gonzagaB } from './gonzagagasseB';

/** Gonzagagasse, from Salzgries to Zelinkagasse; photographs in gonzagagasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB];
export const pieces: Pieces = { ...gonzagaA, ...gonzagaB };

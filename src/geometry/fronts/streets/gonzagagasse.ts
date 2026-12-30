import type { FrontPlan, Pieces } from '../plan';
import { frontsA, gonzagaA } from './gonzagagasseA';
import { frontsB, gonzagaB } from './gonzagagasseB';
import { frontsC, gonzagaC } from './gonzagagasseC';
import { frontsD, gonzagaD } from './gonzagagasseD';
import { frontsE, gonzagaE } from './gonzagagasseE';

/** Gonzagagasse, from Salzgries to Zelinkagasse; photographs in gonzagagasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC, ...frontsD, ...frontsE];
export const pieces: Pieces = { ...gonzagaA, ...gonzagaB, ...gonzagaC, ...gonzagaD, ...gonzagaE };

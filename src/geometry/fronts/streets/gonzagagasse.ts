import type { FrontPlan, Pieces } from '../plan';
import { frontsA, gonzagaA } from './gonzagagasseA';
import { frontsB, gonzagaB } from './gonzagagasseB';
import { frontsC, gonzagaC } from './gonzagagasseC';
import { frontsD, gonzagaD } from './gonzagagasseD';
import { frontsE, gonzagaE } from './gonzagagasseE';
import { frontsF, gonzagaF } from './gonzagagasseF';
import { frontsG, gonzagaG } from './gonzagagasseG';

/** Gonzagagasse, from Salzgries to Zelinkagasse; photographs in gonzagagasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC, ...frontsD, ...frontsE, ...frontsF, ...frontsG];
export const pieces: Pieces = { ...gonzagaA, ...gonzagaB, ...gonzagaC, ...gonzagaD, ...gonzagaE, ...gonzagaF, ...gonzagaG };

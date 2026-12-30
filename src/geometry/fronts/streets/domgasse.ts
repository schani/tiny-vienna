import type { FrontPlan, Pieces } from '../plan';
import * as houses from './domgassePieces';
import { gather } from './viertelKit';

/** Domgasse, Grünangergasse, Schulerstraße and Kumpfgasse, read off photographs; see ../README.md. */
const { G1, G35, G4, G6, G8, G10, D1, M5, D6, D8, S6, S12, S22, S24, K5, K9 } = houses;
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([G1, G35, G4, G6, G8, G10, D1, M5, D6, D8, S6, S12, S22, S24, K5, K9]);
export const { fronts, pieces } = all;

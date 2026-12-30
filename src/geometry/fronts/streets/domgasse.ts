import type { FrontPlan, Pieces } from '../plan';
import * as houses from './domgassePieces';
import * as more from './schulerPieces';
import { gather } from './viertelKit';

/** Domgasse, Grünangergasse, Schulerstraße and Kumpfgasse, read off photographs; see ../README.md. */
const { G1, G35, G4, G6, G8, G10, D1, M5, D6, D8, S6, S12, S22, S24, K5, K9 } = houses, { D4, U10, S7, S9, S14, K3 } = more;
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([G1, G35, G4, G6, G8, G10, D1, M5, D6, D8, S6, S12, S22, S24, K5, K9, D4, U10, S7, S9, S14, K3]);
export const { fronts, pieces } = all;

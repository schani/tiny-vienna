import type { FrontPlan, Pieces } from '../plan';
import * as anna from './johannesAnna';
import { gather } from './viertelKit';

/** Johannesgasse and Annagasse between Kärntner Straße and the Ring, read off photographs; see ../README.md. */
const { A3, A4, A5, A6, A7, A8, A10, A11, A12, A14, A16, A18, A20 } = anna;
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([A3, A4, A5, A6, A7, A8, A10, A11, A12, A14, A16, A18, A20]);
export const { fronts, pieces } = all;

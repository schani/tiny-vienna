import type { FrontPlan, Pieces } from '../plan';
import * as houses from './himmelpfortPieces';
import { gather } from './viertelKit';

/** Himmelpfortgasse between Kärntner Straße and the Ring, read off photographs; see ../README.md. */
const { H3, H5, H6, R7, H9, H10, H10U, H11, H12, H13, H14, H15, H17, H19 } = houses;
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([H3, H5, H6, R7, H9, H10, H10U, H11, H12, H13, H14, H15, H17, H19]);
export const { fronts, pieces } = all;

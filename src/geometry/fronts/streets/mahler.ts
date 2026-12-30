import type { FrontPlan, Pieces } from '../plan';
import { M7 } from './mahlerHof';
import { M11, M14, M15, M5, MC } from './mahlerPieces';
import { gather } from './viertelKit';

/** Mahlerstraße with its corners at Akademiestraße and Schwarzenbergstraße, read off photographs; see ../README.md. */
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([M5, M7, M11, M14, M15, MC]);
export const { fronts, pieces } = all;

import type { FrontPlan, Pieces } from '../plan';
import { gather } from './viertelKit';
import { MR, MR2, W10, W11, W12, W13, W2b, W4, W7 } from './walfischPieces';

/** Walfischgasse, read off photographs; see ../README.md. */
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([MR, MR2, W2b, W4, W7, W10, W11, W12, W13]);
export const { fronts, pieces } = all;

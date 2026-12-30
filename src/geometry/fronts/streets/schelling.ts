import type { FrontPlan, Pieces } from '../plan';
import { F14, F19, S13, SE22 } from './schellingPieces';
import { gather } from './viertelKit';

/** Schellinggasse, Fichtegasse, and Seilerstätte 22, read off photographs; see ../README.md. */
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([SE22, F19, F14, S13]);
export const { fronts, pieces } = all;

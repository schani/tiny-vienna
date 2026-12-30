import type { FrontPlan, Pieces } from '../plan';
import { F14, F19, S13, SE22, SU5 } from './schellingPieces';
import { gather } from './viertelKit';

/** Schellinggasse, Fichtegasse, Seilerstätte 22 and Schulerstraße 5, read off photographs; see ../README.md. */
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([SE22, SU5, F19, F14, S13]);
export const { fronts, pieces } = all;

import type { FrontPlan, Pieces } from '../plan';
import * as houses from './seilerPieces';
import { gather } from './viertelKit';

/** Seilerstätte, Schellinggasse and Hegelgasse with the ends of the lanes between, read off photographs; see ../README.md. */
const { S15, S16, S18, S24, J14, J16, C5, G8, W23, W26, W27, W30, C3, G5 } = houses;
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([S15, S16, S18, S24, J14, J16, C5, G8, W23, W26, W27, W30, C3, G5]);
export const { fronts, pieces } = all;

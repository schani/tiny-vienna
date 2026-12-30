import type { FrontPlan, Pieces } from '../plan';
import * as houses from './krugerPieces';
import { gather } from './viertelKit';

/** Krugerstraße and the corners of Akademiestraße, read off photographs; see ../README.md. */
const { K3r, K4, K5r, K8, K11, K12, K13, K14, K15, K17 } = houses;
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([K3r, K4, K5r, K8, K11, K12, K13, K14, K15, K17]);
export const { fronts, pieces } = all;

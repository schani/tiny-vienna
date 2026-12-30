import type { FrontPlan, Pieces } from '../plan';
import * as corner from './wollzeileCorner';
import * as south from './wollzeileSouth';
import { gather } from './viertelKit';

/** Wollzeile 18 to 26 with the back of the row in Schulerstraße 11 to 21, read off photographs; see ../README.md. */
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([...Object.values(south), ...Object.values(corner)]);
export const { fronts, pieces } = all;

import { BASE_PIECES, cage } from './basePieces';
import { setDefaultPieces } from './build';
import type { Pieces } from './plan';
import { STREETS } from './streets';

export { cage };

/** All front pieces across all streets, used by offline checks/tools; runtime workers load streets lazily via load.ts. */
export const PIECES: Pieces = Object.assign({ ...BASE_PIECES }, ...Object.values(STREETS).map((s) => s.pieces));
setDefaultPieces(PIECES);

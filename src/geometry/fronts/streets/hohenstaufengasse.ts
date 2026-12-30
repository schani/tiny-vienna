import type { FrontPlan, Pieces } from '../plan';
import { frontsA, hohenstA } from './hohenstaufengassePieces';

/** Hohenstaufengasse, from Renngasse to Schottenring; photographs in hohenstaufengasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA];
export const pieces: Pieces = { ...hohenstA };

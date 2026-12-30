import type { FrontPlan, Pieces } from '../plan';
import { frontsA, hohenstA } from './hohenstaufengassePieces';
import { frontsB, hohenstB } from './hohenstaufengasseB';
import { frontsC, hohenstC } from './hohenstaufengasseC';
import { frontsD, hohenstD } from './hohenstaufengasseD';

/** Hohenstaufengasse, from Renngasse to Schottenring; photographs in hohenstaufengasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC, ...frontsD];
export const pieces: Pieces = { ...hohenstA, ...hohenstB, ...hohenstC, ...hohenstD };

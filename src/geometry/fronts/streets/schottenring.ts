import type { FrontPlan, Pieces } from '../plan';
import { frontsA, ringA } from './schottenringA';
import { frontsB, ringB } from './schottenringB';
import { frontsC, ringC } from './schottenringC';
import { frontsD, ringD } from './schottenringD';
import { frontsE, ringE } from './schottenringE';
import { frontsF, ringF } from './schottenringF';

/** Schottenring, the side of the 1st district; photographs in schottenring.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC, ...frontsD, ...frontsE, ...frontsF];
export const pieces: Pieces = { ...ringA, ...ringB, ...ringC, ...ringD, ...ringE, ...ringF };

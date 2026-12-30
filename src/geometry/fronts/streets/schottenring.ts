import type { FrontPlan, Pieces } from '../plan';
import { frontsA, ringA } from './schottenringA';
import { frontsB, ringB } from './schottenringB';
import { frontsC, ringC } from './schottenringC';
import { frontsD, ringD } from './schottenringD';

/** Schottenring, the side of the 1st district; photographs in schottenring.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC, ...frontsD];
export const pieces: Pieces = { ...ringA, ...ringB, ...ringC, ...ringD };

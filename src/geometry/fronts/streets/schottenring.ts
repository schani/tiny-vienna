import type { FrontPlan, Pieces } from '../plan';
import { frontsA, ringA } from './schottenringA';

/** Schottenring, the side of the 1st district; photographs in schottenring.photos.md */
export const fronts: FrontPlan[] = [...frontsA];
export const pieces: Pieces = { ...ringA };

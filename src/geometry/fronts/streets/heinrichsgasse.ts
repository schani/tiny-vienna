import type { FrontPlan, Pieces } from '../plan';
import { frontsA, heinrichsgasseA } from './heinrichsgasseA';
import { frontsB, heinrichsgasseB } from './heinrichsgasseB';
import { frontsC, heinrichsgasseC } from './heinrichsgasseC';

/** Heinrichsgasse with its corner on Franz-Josefs-Kai, and no. 39 on the quay; photographs in heinrichsgasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC];
export const pieces: Pieces = { ...heinrichsgasseA, ...heinrichsgasseB, ...heinrichsgasseC };

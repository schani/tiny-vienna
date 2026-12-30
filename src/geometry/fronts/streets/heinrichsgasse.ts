import type { FrontPlan, Pieces } from '../plan';
import { frontsA, heinrichsgasseA } from './heinrichsgasseA';
import { frontsB, heinrichsgasseB } from './heinrichsgasseB';

/** Heinrichsgasse with its corner on Franz-Josefs-Kai; photographs in heinrichsgasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB];
export const pieces: Pieces = { ...heinrichsgasseA, ...heinrichsgasseB };

import type { FrontPlan, Pieces } from '../plan';
import { frontsA, heinrichsgasseA } from './heinrichsgasseA';

/** Heinrichsgasse with its corner on Franz-Josefs-Kai; photographs in heinrichsgasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA];
export const pieces: Pieces = { ...heinrichsgasseA };

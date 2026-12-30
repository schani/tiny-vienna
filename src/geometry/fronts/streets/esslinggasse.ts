import type { FrontPlan, Pieces } from '../plan';
import { esslingA, frontsA } from './esslinggasseA';

/** Eßlinggasse, from Börseplatz to the canal; photographs in esslinggasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA];
export const pieces: Pieces = { ...esslingA };

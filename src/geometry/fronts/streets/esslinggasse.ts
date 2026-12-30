import type { FrontPlan, Pieces } from '../plan';
import { esslingA, frontsA } from './esslinggasseA';
import { esslingB, frontsB } from './esslinggasseB';

/** Eßlinggasse, from Börseplatz to the canal; photographs in esslinggasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB];
export const pieces: Pieces = { ...esslingA, ...esslingB };

import type { FrontPlan, Pieces } from '../plan';
import { esslingA, frontsA } from './esslinggasseA';
import { esslingB, frontsB } from './esslinggasseB';
import { esslingC, frontsC } from './esslinggasseC';

/** Eßlinggasse, from Börseplatz to the canal; photographs in esslinggasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC];
export const pieces: Pieces = { ...esslingA, ...esslingB, ...esslingC };

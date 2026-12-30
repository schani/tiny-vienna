import type { FrontPlan, Pieces } from '../plan';
import { frontsA, platzA } from './boerseplatzA';
import { frontsB, platzB } from './boerseplatzB';

/** Börseplatz, the side opposite the exchange (no. 3 and 4 stand in boersegasse.ts); photographs in boerseplatz.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB];
export const pieces: Pieces = { ...platzA, ...platzB };

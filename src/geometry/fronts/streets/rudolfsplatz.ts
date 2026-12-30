import type { FrontPlan, Pieces } from '../plan';
import { frontsA, rudolfA } from './rudolfsplatzA';
import { frontsB, rudolfB } from './rudolfsplatzB';

/** Rudolfsplatz; photographs in rudolfsplatz.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB];
export const pieces: Pieces = { ...rudolfA, ...rudolfB };

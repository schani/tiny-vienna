import type { FrontPlan, Pieces } from '../plan';
import { concordiaA, frontsA } from './concordiaplatzA';
import { concordiaB, frontsB } from './concordiaplatzB';

/** Concordiaplatz; photographs in concordiaplatz.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB];
export const pieces: Pieces = { ...concordiaA, ...concordiaB };

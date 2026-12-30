import type { FrontPlan, Pieces } from '../plan';
import { concordiaA, frontsA } from './concordiaplatzA';

/** Concordiaplatz; photographs in concordiaplatz.photos.md */
export const fronts: FrontPlan[] = [...frontsA];
export const pieces: Pieces = { ...concordiaA };

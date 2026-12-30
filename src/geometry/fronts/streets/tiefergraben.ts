import type { FrontPlan, Pieces } from '../plan';
import { frontsA, tiefergrabenA } from './tiefergrabenA';
import { frontsB, tiefergrabenB } from './tiefergrabenB';

/** Tiefer Graben between Am Hof and Concordiaplatz; photographs in tiefergraben.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB];
export const pieces: Pieces = { ...tiefergrabenA, ...tiefergrabenB };

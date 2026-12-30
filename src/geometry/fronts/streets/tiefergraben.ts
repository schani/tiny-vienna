import type { FrontPlan, Pieces } from '../plan';
import { frontsA, tiefergrabenA } from './tiefergrabenA';
import { frontsB, tiefergrabenB } from './tiefergrabenB';
import { frontsC, tiefergrabenC } from './tiefergrabenC';
import { frontsD, tiefergrabenD } from './tiefergrabenD';

/** Tiefer Graben between Am Hof and Concordiaplatz; photographs in tiefergraben.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC, ...frontsD];
export const pieces: Pieces = { ...tiefergrabenA, ...tiefergrabenB, ...tiefergrabenC, ...tiefergrabenD };

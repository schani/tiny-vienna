import type { FrontPlan, Pieces } from '../plan';
import { boerseA, frontsA } from './boersegasseA';
import { boerseB, frontsB } from './boersegasseB';

/** Börsegasse, from Tiefer Graben to Börseplatz; photographs in boersegasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB];
export const pieces: Pieces = { ...boerseA, ...boerseB };

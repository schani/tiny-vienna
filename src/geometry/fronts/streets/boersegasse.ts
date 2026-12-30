import type { FrontPlan, Pieces } from '../plan';
import { boerseA, frontsA } from './boersegasseA';

/** Börsegasse, from Tiefer Graben to Börseplatz; photographs in boersegasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA];
export const pieces: Pieces = { ...boerseA };

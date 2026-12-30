import type { FrontPlan, Pieces } from '../plan';
import { frontsA, salzgriesA } from './salzgriesA';

/** Salzgries from Concordiaplatz to Schwedenplatz; photographs in salzgries.photos.md */
export const fronts: FrontPlan[] = [...frontsA];
export const pieces: Pieces = { ...salzgriesA };

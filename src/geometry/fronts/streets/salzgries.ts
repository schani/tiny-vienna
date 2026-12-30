import type { FrontPlan, Pieces } from '../plan';
import { frontsA, salzgriesA } from './salzgriesA';
import { frontsB, salzgriesB } from './salzgriesB';

/** Salzgries from Concordiaplatz to Schwedenplatz; photographs in salzgries.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB];
export const pieces: Pieces = { ...salzgriesA, ...salzgriesB };

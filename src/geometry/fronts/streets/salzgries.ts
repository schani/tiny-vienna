import type { FrontPlan, Pieces } from '../plan';
import { frontsA, salzgriesA } from './salzgriesA';
import { frontsB, salzgriesB } from './salzgriesB';
import { frontsC, salzgriesC } from './salzgriesC';
import { frontsD, salzgriesD } from './salzgriesD';
import { frontsE, salzgriesE } from './salzgriesE';

/** Salzgries from Concordiaplatz to Schwedenplatz; photographs in salzgries.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC, ...frontsD, ...frontsE];
export const pieces: Pieces = { ...salzgriesA, ...salzgriesB, ...salzgriesC, ...salzgriesD, ...salzgriesE };

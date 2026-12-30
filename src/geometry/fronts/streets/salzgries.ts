import type { FrontPlan, Pieces } from '../plan';
import { frontsA, salzgriesA } from './salzgriesA';
import { frontsB, salzgriesB } from './salzgriesB';
import { frontsC, salzgriesC } from './salzgriesC';
import { frontsD, salzgriesD } from './salzgriesD';
import { frontsE, salzgriesE } from './salzgriesE';
import { frontsF, salzgriesF } from './salzgriesF';
import { frontsG, salzgriesG } from './salzgriesG';

/** Salzgries from Concordiaplatz to Schwedenplatz; photographs in salzgries.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC, ...frontsD, ...frontsE, ...frontsF, ...frontsG];
export const pieces: Pieces = { ...salzgriesA, ...salzgriesB, ...salzgriesC, ...salzgriesD, ...salzgriesE, ...salzgriesF, ...salzgriesG };

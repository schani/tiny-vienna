import type { FrontPlan, Pieces } from '../plan';
import { boerseA, frontsA } from './boersegasseA';
import { boerseB, frontsB } from './boersegasseB';
import { boerseC, frontsC } from './boersegasseC';
import { boerseD, frontsD } from './boersegasseD';
import { boerseE, frontsE } from './boersegasseE';
import { boerseF, frontsF } from './boersegasseF';
import { boerseG, frontsG } from './boersegasseG';

/** Börsegasse, from Tiefer Graben to Börseplatz; photographs in boersegasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC, ...frontsD, ...frontsE, ...frontsF, ...frontsG];
export const pieces: Pieces = { ...boerseA, ...boerseB, ...boerseC, ...boerseD, ...boerseE, ...boerseF, ...boerseG };

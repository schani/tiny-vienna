import type { FrontPlan, Pieces } from '../plan';
import { l20 } from './landesgerichtsstrasseA';
import { l6 } from './landesgerichtsstrasseB';
import { l12 } from './landesgerichtsstrasseC';

/** Landesgerichtsstraße, from the university to the palace of justice  */
const all = [l6, l12, l20];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

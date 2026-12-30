import type { FrontPlan, Pieces } from '../plan';
import { l20 } from './landesgerichtsstrasseA';

/** Landesgerichtsstraße, from the university to the palace of justice  */
const all = [l20];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

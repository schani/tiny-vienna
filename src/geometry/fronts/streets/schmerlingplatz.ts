import type { FrontPlan, Pieces } from '../plan';
import { s4, s5 } from './schmerlingplatzA';
import { s8, s8b } from './schmerlingplatzB';

/** Schmerlingplatz, the houses across from the Parliament and round the palace of justice. */
const all = [s5, s4, s8, s8b];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

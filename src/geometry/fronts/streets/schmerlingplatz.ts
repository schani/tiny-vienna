import type { FrontPlan, Pieces } from '../plan';
import { s4, s5 } from './schmerlingplatzA';

/** Schmerlingplatz, the houses across from the Parliament and the palace of justice. */
const all = [s5, s4];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

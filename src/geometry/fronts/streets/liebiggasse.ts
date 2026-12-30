import type { FrontPlan, Pieces } from '../plan';
import { l5 } from './liebiggasseA';

/** Liebiggasse, between the city hall quarter and the university. */
const all = [l5];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

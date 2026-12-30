import type { FrontPlan, Pieces } from '../plan';
import { d6 } from './doblhoffgasseA';

/** Doblhoffgasse between Bartensteingasse and Rathausstraße. */
const all = [d6];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

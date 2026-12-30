import type { FrontPlan, Pieces } from '../plan';
import { d6 } from './doblhoffgasseA';
import { d3h } from './doblhoffgasseB';

/** Doblhoffgasse between Bartensteingasse and Rathausstraße. */
const all = [d6, d3h];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

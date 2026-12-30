import type { FrontPlan, Pieces } from '../plan';
import { d6 } from './doblhoffgasseA';
import { d3h } from './doblhoffgasseB';
import { d7 } from './doblhoffgasseC';
import { d9 } from './doblhoffgasseD';

/** Doblhoffgasse between Bartensteingasse and Rathausstraße. */
const all = [d6, d3h, d7, d9];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

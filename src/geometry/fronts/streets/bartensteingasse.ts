import type { FrontPlan, Pieces } from '../plan';
import { b1, b3, b5 } from './bartensteingasseA';

/** Bartensteingasse behind the Parliament, with the corners to the Schmerlingplatz and the Doblhoffgasse. */
const all = [b1, b3, b5];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

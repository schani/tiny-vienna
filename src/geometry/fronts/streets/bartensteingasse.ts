import type { FrontPlan, Pieces } from '../plan';
import { b1, b3, b5 } from './bartensteingasseA';
import { b13, b14, b4 } from './bartensteingasseB';
import { b8, b9 } from './bartensteingasseC';
import { b12 } from './bartensteingasseD';

/** Bartensteingasse behind the Parliament, with the corners to the Schmerlingplatz and the Doblhoffgasse. */
const all = [b1, b3, b4, b5, b8, b9, b12, b13, b14];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

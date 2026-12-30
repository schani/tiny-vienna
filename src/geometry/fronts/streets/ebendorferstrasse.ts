import type { FrontPlan, Pieces } from '../plan';
import { e8 } from './ebendorferstrasseA';
import { e10 } from './ebendorferstrasseB';
import { e7 } from './ebendorferstrasseC';

/** Ebendorferstraße, from the city hall to the university. */
const all = [e7, e8, e10];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

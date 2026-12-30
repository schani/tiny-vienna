import type { FrontPlan, Pieces } from '../plan';
import { u11 } from './universitaetsstrasseA';

/** Universitätsstraße, behind the university. */
const all = [u11];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

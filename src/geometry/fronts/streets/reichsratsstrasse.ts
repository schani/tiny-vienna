import type { FrontPlan, Pieces } from '../plan';
import { r5 } from './reichsratsstrasseA';

/** Reichsratsstraße, the houses that have no arcade. */
const all = [r5];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

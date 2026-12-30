import type { FrontPlan, Pieces } from '../plan';
import { s5 } from './stadiongasseA';
import { s10 } from './stadiongasseB';

/** Stadiongasse between the city hall and Landesgerichtsstraße. */
const all = [s5, s10];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

import type { FrontPlan, Pieces } from '../plan';
import { g5 } from './grillparzerstrasseA';
import { g7 } from './grillparzerstrasseB';
import { g11 } from './grillparzerstrasseC';
import { g9 } from './grillparzerstrasseD';

/** Grillparzerstraße, between city hall and Landesgerichtsstraße. */
const all = [g5, g7, g9, g11];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

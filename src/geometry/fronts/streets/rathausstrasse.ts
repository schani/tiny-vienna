import type { FrontPlan, Pieces } from '../plan';
import { n20 } from './rathausstrasseA';
import { n5 } from './landesgerichtsstrasseB';
import { n2 } from './rathausstrasseB';
import { n21 } from './rathausstrasseC';
import { n4 } from './rathausstrasseD';
import { n8 } from './rathausstrasseE';
import { n11 } from './rathausstrasseF';

/** Rathausstraße, on both sides of the city hall. */
const all = [n2, n4, n5, n8, n11, n20, n21];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

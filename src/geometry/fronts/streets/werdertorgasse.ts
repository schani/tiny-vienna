import type { FrontPlan, Pieces } from '../plan';
import { frontsA, werdertorA } from './werdertorgasseA';
import { frontsB, werdertorB } from './werdertorgasseB';
import { frontsC, werdertorC } from './werdertorgasseC';
import { frontsD, werdertorD } from './werdertorgasseD';
import { frontsE, werdertorE } from './werdertorgasseE';

/** Werdertorgasse with its corners at the quay; photographs in werdertorgasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC, ...frontsD, ...frontsE];
export const pieces: Pieces = { ...werdertorA, ...werdertorB, ...werdertorC, ...werdertorD, ...werdertorE };

import type { FrontPlan, Pieces } from '../plan';
import { frontsA, werdertorA } from './werdertorgasseA';
import { frontsB, werdertorB } from './werdertorgasseB';
import { frontsC, werdertorC } from './werdertorgasseC';
import { frontsD, werdertorD } from './werdertorgasseD';

/** Werdertorgasse with its corners at the quay; photographs in werdertorgasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB, ...frontsC, ...frontsD];
export const pieces: Pieces = { ...werdertorA, ...werdertorB, ...werdertorC, ...werdertorD };

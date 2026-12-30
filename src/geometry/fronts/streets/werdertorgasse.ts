import type { FrontPlan, Pieces } from '../plan';
import { frontsA, werdertorA } from './werdertorgasseA';
import { frontsB, werdertorB } from './werdertorgasseB';

/** Werdertorgasse with its corners at the quay; photographs in werdertorgasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB];
export const pieces: Pieces = { ...werdertorA, ...werdertorB };

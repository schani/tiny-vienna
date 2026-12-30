import type { FrontPlan, Pieces } from '../plan';
import { frontsA, neutorA } from './neutorgasseA';
import { frontsB, neutorB } from './neutorgasseB';

/** Neutorgasse, from Concordiaplatz to the Schottenring; photographs in neutorgasse.photos.md */
export const fronts: FrontPlan[] = [...frontsA, ...frontsB];
export const pieces: Pieces = { ...neutorA, ...neutorB };

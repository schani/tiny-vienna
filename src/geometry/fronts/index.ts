import { GRABEN } from './graben';
import type { FrontPlan } from './plan';

/** fronts drawn from photographs, by building */
export const FRONTS: ReadonlyMap<string, FrontPlan> = new Map([...GRABEN].map((p) => [p.house, p]));

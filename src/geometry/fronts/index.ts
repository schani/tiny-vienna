import type { FrontPlan } from './plan';
import { STREETS } from './streets';

/** fronts drawn from photographs, by building */
export const FRONTS: ReadonlyMap<string, FrontPlan> = new Map(Object.values(STREETS).flatMap((s) => s.fronts.map((p) => [p.house, p])));

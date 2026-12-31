import type { FrontPlan, Pieces } from '../plan';
import { m3 } from './moelkerbasteiA';

/** Mölker Bastei, the houses on the old bastion between the Ring and the Schottengasse */
const all = [m3];
export const fronts: FrontPlan[] = all.map((h) => h.plan);
export const pieces: Pieces = Object.assign({}, ...all.map((h) => h.pieces));

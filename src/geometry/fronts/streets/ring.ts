import type { FrontPlan, Pieces } from '../plan';
import * as kaerntner from './ringKaerntner';
import * as kaerntner2 from './ringKaerntner2';
import * as kaerntner3 from './ringKaerntner3';
import * as park from './ringPark';
import * as schubert from './ringSchubert';
import * as schubert2 from './ringSchubert2';
import * as stuben from './ringStuben';
import { gather } from './viertelKit';

/** The Ring from the Opera to the Danube canal with the streets behind it, read off photographs; see ../README.md. */
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([...Object.values(kaerntner), ...Object.values(kaerntner2), ...Object.values(kaerntner3), ...Object.values(schubert), ...Object.values(schubert2), ...Object.values(park), ...Object.values(stuben)]);
export const { fronts, pieces } = all;

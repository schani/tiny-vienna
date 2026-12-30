import type { FrontPlan, Pieces } from '../plan';
import * as beethoven from './ringBeethoven';
import * as christinen from './ringChristinen';
import * as hegel from './ringHegel';
import * as schwarz from './ringSchwarz';
import * as himmel from './ringHimmel';
import * as kant from './ringKant';
import * as kaerntner from './ringKaerntner';
import * as kaerntner2 from './ringKaerntner2';
import * as kaerntner3 from './ringKaerntner3';
import * as marriott from './ringMarriott';
import * as park from './ringPark';
import * as park2 from './ringPark2';
import * as platz from './ringPlatz';
import * as schell from './ringSchell';
import * as schubert from './ringSchubert';
import * as schubert2 from './ringSchubert2';
import * as seiler from './ringSeiler';
import * as stuben from './ringStuben';
import * as stuben2 from './ringStuben2';
import * as stuben3 from './ringStuben3';
import * as weihburg from './ringWeihburg';
import * as zedlitz from './ringZedlitz';
import * as zedlitz2 from './ringZedlitz2';
import { gather } from './viertelKit';

/** The Ring from the Opera to the Danube canal with the streets behind it, read off photographs; see ../README.md. */
const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([...Object.values(kaerntner), ...Object.values(kaerntner2), ...Object.values(kaerntner3), ...Object.values(schubert), ...Object.values(schubert2), ...Object.values(christinen), ...Object.values(park), ...Object.values(park2), ...Object.values(stuben), ...Object.values(stuben2), ...Object.values(marriott), ...Object.values(beethoven), ...Object.values(platz), hegel.Fi5, hegel.He19, hegel.Fi3, hegel.He7a, hegel.He7, hegel.Jo29, hegel.He21, hegel.He17, hegel.He15, hegel.He13, ...Object.values(schwarz), ...Object.values(kant), ...Object.values(seiler), ...Object.values(stuben3), ...Object.values(zedlitz), ...Object.values(zedlitz2), ...Object.values(schell), ...Object.values(weihburg), ...Object.values(himmel)]);
export const { fronts, pieces } = all;

import type { FrontPlan, Pieces } from '../plan';
import * as graben from './graben';
import * as kaerntner from './kaerntner';
import * as kohlmarkt from './kohlmarkt';
import * as stephansplatz from './stephansplatz';
import * as rotenturm from './rotenturm';
import * as neuerMarkt from './neuerMarkt';
import * as josefsplatz from './josefsplatz';
import * as herrengasse from './herrengasse';
import * as hoherMarkt from './hoherMarkt';
import * as lugeck from './lugeck';
import * as braeunerstrasse from './braeunerstrasse';
import * as dorotheergasse from './dorotheergasse';
import * as plankengasse from './plankengasse';
import * as spiegelgasse from './spiegelgasse';

/** One file for each street, so that several people can work at the same time. A house on a corner belongs to the one that comes first here. */
export const STREETS: Record<string, { fronts: FrontPlan[]; pieces: Pieces }> = { graben, kaerntner, kohlmarkt, stephansplatz, rotenturm, neuerMarkt, josefsplatz, herrengasse, hoherMarkt, lugeck, braeunerstrasse, dorotheergasse, plankengasse, spiegelgasse };

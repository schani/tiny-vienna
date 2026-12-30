import type { FrontPlan, Pieces } from '../plan';
import * as graben from './graben';
import * as kaerntner from './kaerntner';
import * as kohlmarkt from './kohlmarkt';
import * as stephansplatz from './stephansplatz';
import * as rotenturm from './rotenturm';
import * as neuerMarkt from './neuerMarkt';
import * as josefsplatz from './josefsplatz';
import * as herrengasse from './herrengasse';
import * as albertinaplatz from './albertinaplatz';
import * as hoherMarkt from './hoherMarkt';
import * as lugeck from './lugeck';
import * as braeunerstrasse from './braeunerstrasse';
import * as dorotheergasse from './dorotheergasse';
import * as plankengasse from './plankengasse';
import * as spiegelgasse from './spiegelgasse';
import * as bankgasse from './bankgasse';
import * as loewelstrasse from './loewelstrasse';
import * as teinfaltstrasse from './teinfaltstrasse';
import * as minoritenplatz from './minoritenplatz';
import * as fleischmarkt from './fleischmarkt';
import * as schoenlaterngasse from './schoenlaterngasse';
import * as sonnenfelsgasse from './sonnenfelsgasse';
import * as baeckerstrasse from './baeckerstrasse';
import * as kurrentgasse from './kurrentgasse';

/** One file for each street, so that several people can work at the same time. A house on a corner belongs to the one that comes first here. */
export const STREETS: Record<string, { fronts: FrontPlan[]; pieces: Pieces }> = { graben, kaerntner, kohlmarkt, stephansplatz, rotenturm, neuerMarkt, josefsplatz, herrengasse, hoherMarkt, lugeck, albertinaplatz, fleischmarkt, schoenlaterngasse, sonnenfelsgasse, baeckerstrasse, kurrentgasse, braeunerstrasse, dorotheergasse, plankengasse, spiegelgasse, bankgasse, loewelstrasse, teinfaltstrasse, minoritenplatz };

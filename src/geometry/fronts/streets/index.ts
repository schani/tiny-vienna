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
import * as franziskaner from './franziskaner';
import * as himmelpfort from './himmelpfort';
import * as johannes from './johannes';
import * as seiler from './seiler';
import * as singer from './singer';
import * as domgasse from './domgasse';
import * as kruger from './kruger';
import * as walfisch from './walfisch';
import * as ring from './ring';
import * as mahler from './mahler';
import * as schelling from './schelling';
import * as braeunerstrasse from './braeunerstrasse';
import * as dorotheergasse from './dorotheergasse';
import * as plankengasse from './plankengasse';
import * as spiegelgasse from './spiegelgasse';
import * as bankgasse from './bankgasse';
import * as loewelstrasse from './loewelstrasse';
import * as teinfaltstrasse from './teinfaltstrasse';
import * as minoritenplatz from './minoritenplatz';
import * as schottengasse from './schottengasse';
import * as schauflergasse from './schauflergasse';
import * as helferstorferstrasse from './helferstorferstrasse';
import * as wipplingerstrasse from './wipplingerstrasse';
import * as renngasse from './renngasse';
import * as hohenstaufengasse from './hohenstaufengasse';
import * as boersegasse from './boersegasse';
import * as boerseplatz from './boerseplatz';
import * as schottenring from './schottenring';
import * as neutorgasse from './neutorgasse';
import * as rudolfsplatz from './rudolfsplatz';
import * as werdertorgasse from './werdertorgasse';
import * as esslinggasse from './esslinggasse';
import * as gonzagagasse from './gonzagagasse';
import * as salzgries from './salzgries';
import * as concordiaplatz from './concordiaplatz';
import * as zelinkagasse from './zelinkagasse';
import * as heinrichsgasse from './heinrichsgasse';
import * as tiefergraben from './tiefergraben';
import * as faerbergasse from './faerbergasse';
import * as wollzeile from './wollzeile';
import * as clusius from './clusius';
import * as wollzeileMiddle from './wollzeileMiddle';
import * as rabensteig from './rabensteig';
import * as bermuda from './bermuda';
import * as rotenturmCurve from './rotenturmCurve';
import * as rotenturmReliefs from './rotenturmReliefs';
import * as castelletto from './castelletto';
import * as griechengasse from './griechengasse';
import * as griechenkirche from './griechenkirche';
import * as rabensteigCrow from './rabensteigCrow';
import * as rabensteigThree from './rabensteigThree';
import * as judengasseCorner from './judengasseCorner';
import * as seitenstettenhof from './seitenstettenhof';
import * as judengasse14 from './judengasse14';
import * as judengasse11 from './judengasse11';
import * as judengasse9 from './judengasse9';
import * as judengasse7 from './judengasse7';
import * as friedmannplatz2 from './friedmannplatz2';
import * as judengasseFour from './judengasseFour';
import * as sterngasse3 from './sterngasse3';
import * as ruprechtsplatz1 from './ruprechtsplatz1';
import * as ruprechtsstiege1 from './ruprechtsstiege1';
import * as vorlaufhof from './vorlaufhof';
import * as marcaurel5 from './marcaurel5';
import * as marcaurel3 from './marcaurel3';
import * as sterngasse11 from './sterngasse11';
import * as sterngasse13 from './sterngasse13';
import * as sterngasse6a from './sterngasse6a';
import * as marcaurel7 from './marcaurel7';
import * as morzinplatz2 from './morzinplatz2';
import * as vorlauf5 from './vorlauf5';
import * as marcaurel4 from './marcaurel4';
import * as marcaurel2 from './marcaurel2';
import * as vorlauf4 from './vorlauf4';
import * as vorlauf3 from './vorlauf3';
import * as mercure from './mercure';
import * as fleischmarkt26 from './fleischmarkt26';
import * as altePost from './altePost';
import * as laurenzerberg1 from './laurenzerberg1';
import * as fleischmarkt20 from './fleischmarkt20';
import * as judengasseThree from './judengasseThree';
import * as judengasse1a from './judengasse1a';
import * as wollzeileOdd from './wollzeileOdd';
import * as wollzeileWest from './wollzeileWest';
import * as gassen from './gassen';
import * as opern from './opern';
import * as biber from './biber';
import * as fleischmarkt from './fleischmarkt';
import * as schoenlaterngasse from './schoenlaterngasse';
import * as sonnenfelsgasse from './sonnenfelsgasse';
import * as baeckerstrasse from './baeckerstrasse';
import * as kurrentgasse from './kurrentgasse';
import * as amHof from './amHof';
import * as judenplatz from './judenplatz';
import * as tuchlauben from './tuchlauben';
import * as bauernmarkt from './bauernmarkt';
import * as goldschmiedgasse from './goldschmiedgasse';
import * as amGestade from './amGestade';
import * as petersplatz from './petersplatz';
import * as drahtgasse from './drahtgasse';
import * as pazelthof from './pazelthof';
import * as schulhof from './schulhof';
import * as steindlgasse from './steindlgasse';
import * as brandstaette from './brandstaette';
import * as ertlgasse from './ertlgasse';
import * as lichtensteg from './lichtensteg';
import * as landskrongasse from './landskrongasse';
import * as schultergasse from './schultergasse';
import * as collalto from './collalto';
import * as eisgruebl from './eisgruebl';
import * as schwertgasse from './schwertgasse';
import * as stossImHimmel from './stossImHimmel';
import * as salvatorgasse from './salvatorgasse';
import * as jasomirgottstrasse from './jasomirgottstrasse';
import * as parisergasse from './parisergasse';
import * as fischerstiege from './fischerstiege';
import * as fischerstiegeEven from './fischerstiegeEven';
import * as seitzergasse from './seitzergasse';
import * as rathausstrasse from './rathausstrasse';
import * as grillparzerstrasse from './grillparzerstrasse';
import * as ebendorferstrasse from './ebendorferstrasse';
import * as liebiggasse from './liebiggasse';
import * as universitaetsstrasse from './universitaetsstrasse';
import * as schmerlingplatz from './schmerlingplatz';
import * as bartensteingasse from './bartensteingasse';
import * as landesgerichtsstrasse from './landesgerichtsstrasse';
import * as moelkerbastei from './moelkerbastei';
import * as doblhoffgasse from './doblhoffgasse';
import * as reichsratsstrasse from './reichsratsstrasse';
import * as stadiongasse from './stadiongasse';

/** One file for each street, so that several people can work at the same time. A house on a corner belongs to the one that comes first here. */
export const STREETS: Record<string, { fronts: FrontPlan[]; pieces: Pieces }> = {
  graben,
  kaerntner,
  kohlmarkt,
  stephansplatz,
  rotenturm,
  neuerMarkt,
  josefsplatz,
  herrengasse,
  hoherMarkt,
  lugeck,
  albertinaplatz,
  franziskaner,
  himmelpfort,
  johannes,
  seiler,
  singer,
  domgasse,
  kruger,
  walfisch,
  mahler,
  schelling,
  ring,
  wollzeile,
  clusius,
  wollzeileMiddle,
  rabensteig,
  bermuda,
  rabensteigCrow,
  rabensteigThree,
  judengasseCorner,
  seitenstettenhof,
  judengasse14,
  judengasse11,
  judengasse9,
  judengasse7,
  friedmannplatz2,
  judengasseThree,
  judengasse1a,
  judengasseFour,
  sterngasse3,
  ruprechtsplatz1,
  ruprechtsstiege1,
  vorlaufhof,
  marcaurel5,
  marcaurel3,
  sterngasse11,
  sterngasse13,
  sterngasse6a,
  marcaurel7,
  morzinplatz2,
  vorlauf5,
  marcaurel4,
  marcaurel2,
  vorlauf4,
  vorlauf3,
  mercure,
  fleischmarkt26,
  altePost,
  laurenzerberg1,
  fleischmarkt20,
  rotenturmCurve,
  rotenturmReliefs,
  castelletto,
  griechengasse,
  griechenkirche,
  wollzeileOdd,
  wollzeileWest,
  gassen,
  fleischmarkt,
  schoenlaterngasse,
  sonnenfelsgasse,
  baeckerstrasse,
  kurrentgasse,
  amHof,
  judenplatz,
  tuchlauben,
  brandstaette,
  bauernmarkt,
  braeunerstrasse,
  dorotheergasse,
  plankengasse,
  spiegelgasse,
  bankgasse,
  loewelstrasse,
  teinfaltstrasse,
  minoritenplatz,
  schottengasse,
  schauflergasse,
  helferstorferstrasse,
  wipplingerstrasse,
  renngasse,
  hohenstaufengasse,
  boersegasse,
  boerseplatz,
  schottenring,
  neutorgasse,
  esslinggasse,
  gonzagagasse,
  rudolfsplatz,
  werdertorgasse,
  zelinkagasse,
  concordiaplatz,
  salzgries,
  heinrichsgasse,
  tiefergraben,
  goldschmiedgasse,
  petersplatz,
  amGestade,
  drahtgasse,
  pazelthof,
  schulhof,
  steindlgasse,
  faerbergasse,
  ertlgasse,
  lichtensteg,
  landskrongasse,
  schultergasse,
  jasomirgottstrasse,
  collalto,
  eisgruebl,
  schwertgasse,
  stossImHimmel,
  salvatorgasse,
  parisergasse,
  fischerstiege,
  fischerstiegeEven,
  seitzergasse,
  rathausstrasse,
  grillparzerstrasse,
  ebendorferstrasse,
  liebiggasse,
  landesgerichtsstrasse,
  doblhoffgasse,
  reichsratsstrasse,
  stadiongasse,
  universitaetsstrasse,
  schmerlingplatz,
  bartensteingasse,
  moelkerbastei,
  biber,
  opern,
};

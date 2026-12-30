import * as burg from './opernBurg';
import * as gasse from './opernGasse';
import * as hanusch from './opernHanusch';
import * as hof from './opernHof';
import * as museum from './opernMuseum';
import * as ring from './opernRing';
import * as sued from './opernSued';
import * as west from './opernWest';
import * as apo from './schillerApo';
import * as elis from './schillerElis';
import * as esch from './schillerEsch';
import * as eins from './schillerEins';
import * as pesch from './schillerPalais';
import * as vier from './schillerVier';
import * as gelb from './schillerGelb';
import * as gauer from './schillerGauer';
import * as sieben from './schillerSieben';
import * as turm from './schillerTurm';
import * as monte from './schillerMonte';
import * as getr from './schillerGetr';
import * as genie from './schillerGenie';
import * as elwest from './schillerWest';
import * as opg from './schillerOpg';
import * as shof from './schillerHof';
import * as nib from './schillerNib';
import { gather } from './viertelKit';

/** The quarter south-west of the Opera, read off photographs; see ../README.md. */
export const { fronts, pieces } = gather([...Object.values(ring), ...Object.values(sued), ...Object.values(west), ...Object.values(burg), ...Object.values(gasse), ...Object.values(museum), ...Object.values(hanusch), ...Object.values(hof), ...Object.values(nib), ...Object.values(apo), ...Object.values(opg), ...Object.values(shof), ...Object.values(elis), ...Object.values(esch), ...Object.values(elwest), ...Object.values(eins), ...Object.values(pesch), ...Object.values(vier), ...Object.values(gelb), ...Object.values(gauer), ...Object.values(sieben), ...Object.values(turm), ...Object.values(monte), ...Object.values(getr), ...Object.values(genie)]);

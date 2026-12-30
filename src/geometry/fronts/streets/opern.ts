import * as burg from './opernBurg';
import * as gasse from './opernGasse';
import * as ring from './opernRing';
import * as sued from './opernSued';
import * as west from './opernWest';
import { gather } from './viertelKit';

/** The quarter south-west of the Opera, read off photographs; see ../README.md. */
export const { fronts, pieces } = gather([...Object.values(ring), ...Object.values(sued), ...Object.values(west), ...Object.values(burg), ...Object.values(gasse)]);

import * as ring from './opernRing';
import * as sued from './opernSued';
import { gather } from './viertelKit';

/** The quarter south-west of the Opera, read off photographs; see ../README.md. */
export const { fronts, pieces } = gather([...Object.values(ring), ...Object.values(sued)]);

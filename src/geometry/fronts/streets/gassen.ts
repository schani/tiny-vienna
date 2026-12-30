import * as ecken from './gassenEcken';
import * as kruger from './gassenKruger';
import * as mahler from './gassenMahler';
import * as riemer from './gassenRiemer';
import * as ost from './gassenRiemerOst';
import * as singer from './gassenSinger';
import { gather } from './viertelKit';

/** Side streets round Krugerstraße and the lanes at Singerstraße: the houses that were still missing between those of the other files. */
export const { fronts, pieces } = gather([...Object.values(ecken), ...Object.values(kruger), ...Object.values(mahler), ...Object.values(riemer), ...Object.values(ost), ...Object.values(singer)]);

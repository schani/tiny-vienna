import * as kruger from './gassenKruger';
import * as mahler from './gassenMahler';
import { gather } from './viertelKit';

/** Side streets round Krugerstraße: the houses that were still missing between those of kruger.ts, walfisch.ts and mahler.ts. */
export const { fronts, pieces } = gather([...Object.values(kruger), ...Object.values(mahler)]);

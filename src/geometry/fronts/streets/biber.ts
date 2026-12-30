import { gather } from './viertelKit';
import * as drei from './biberDrei';

/** The streets round Biberstraße, Dominikanerbastei and Wiesingerstraße; one file for every few houses. */
export const { fronts, pieces } = gather([...Object.values(drei)]);

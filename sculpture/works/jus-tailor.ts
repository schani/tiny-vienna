import type { Work } from '../lib/work.ts';
import { type Ctx } from './park-lib.ts';
import { type V3 } from './jus-lib.ts';

/** The tailor's helpers of the park figures under one roof for jus-plaetze.ts. */
export { SIDES, arc, buttons, coat, cord, crease, man, mass, patch, revers, saw, say, shoe, sleeve, stud, trousers, tress, vest, type Ctx, type Mass } from './park-lib.ts';
export { moustache as moustacheOf } from './park-ring.ts';
/** point on the front of the clothes at torso (x, y), d before it */
export const on = (c: Ctx, x: number, y: number, d = 0): V3 => { let z = 0.34; while (z > 0) { const v = c.s.probe(c.T(x, y, z)); if (v < 0.0012) break; z -= Math.max(0.0015, v * 0.8); } return c.T(x, y, Math.max(z, 0.02) + d); };
export default [] satisfies Work[];

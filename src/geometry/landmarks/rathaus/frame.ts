import type { Part } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';

/** the building is the same left and right of this line */
export const AXIS = -0.35;

/** part whose x runs from the middle of a front, put between a and b (left to right seen from outside) */
export function face(w: Part, q: Part, a: Pt2, b: Pt2) {
  w.add(q, (a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]));
}
/** plan points given on the right-hand side, mirrored with the walking order kept */
export const both = (a: Pt2, b: Pt2, draw: (a: Pt2, b: Pt2, s: number) => void) => {
  draw([AXIS + a[0], a[1]], [AXIS + b[0], b[1]], 1);
  draw([AXIS - b[0], b[1]], [AXIS - a[0], a[1]], -1);
};

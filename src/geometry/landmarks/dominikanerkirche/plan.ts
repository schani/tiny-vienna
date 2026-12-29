import { Part } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';

/**
 * Frame of the church: x runs along the front from its north to its south end, 0 is its middle; z points out into the square, 0 is the face
 * of the wall between the pilasters. The nave lies at negative z. Outlines from the city's survey, turned into this frame.
 */
const O: Pt2 = [659.748, -312.345];
/** direction of the front and of the way out of it on the map */
const U: Pt2 = [-0.622183, 0.782872];

export function church(p: Part, draw: (q: Part) => void) {
  const q = new Part();
  draw(q);
  p.add(q, O[0], 0, O[1], Math.atan2(-U[1], U[0]));
}

/** half of a plan and its mirror image, left to right */
export const both = (half: Pt2[]): Pt2[] => [...half, ...half.map(([x, z]): Pt2 => [-x, z]).reverse()];

/** lower storey: outer pilaster, bay with the niche, coupled pilasters with a strip beside each */
export const LOWER: Pt2[] = [[-12.3, -2], [-12.3, 0.3], [-10.97, 0.3], [-10.97, 0], [-8.42, 0], [-8.42, 0.35], [-7.95, 0.35], [-7.95, 0.6], [-6.6, 0.6], [-6.6, 0.22], [-4.92, 0.22], [-4.92, 0.45], [-4.45, 0.45], [-4.45, 0.75], [-3.05, 0.75], [-3.05, 0.22]];
/** the same for mouldings that stand far out: the strips are swallowed */
export const LOWER_WIDE: Pt2[] = [[-12.3, -2], [-12.3, 0.3], [-10.97, 0.3], [-10.97, 0.02], [-8.36, 0.02], [-8.36, 0.6], [-4.7, 0.6], [-4.7, 0.78], [-3.05, 0.78], [-3.05, 0.24]];
/** upper storey */
export const UPPER: Pt2[] = [[-7.75, -1.35], [-7.75, 0.1], [-7.05, 0.1], [-7.05, 0.32], [-6.05, 0.32], [-6.05, 0.1], [-3.95, 0.1], [-3.95, 0.28], [-3.45, 0.28], [-3.45, 0.46], [-2.5, 0.46], [-2.5, 0.16]];
export const UPPER_WIDE: Pt2[] = [[-7.75, -1.35], [-7.75, 0.12], [-7.05, 0.12], [-7.05, 0.32], [-3.95, 0.32], [-3.95, 0.48], [-2.5, 0.48], [-2.5, 0.18]];

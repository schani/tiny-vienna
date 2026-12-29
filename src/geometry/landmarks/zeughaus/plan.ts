import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';

/**
 * Frame of the armoury: x along its front on Am Hof to the east, z out to the square; origin near the middle of the front, street at 0.2.
 * The survey's outline leaves out the slab of the front; its place is taken from the aerial photograph and the laser heights, its members from a frontal photograph of 2025.
 */
export const AT: [number, number, number, number] = [-134.46, 0, -633.8, Math.atan2(-0.667, 0.745)];
/** middle of the front and its centre plane; the drawing of the front is centred there */
export const FRONT = { x: 0.475, z: 0.75, half: 6.725, wing: 0.3, mid: 0.12, inner: 3.95, centre: 2.2, back: -2.15 };

export const WALL = 'clean#f1e5c6';
export const PALE = 'clean#f4eedd';
export const TRIM = '#c9bfab';
export const RELIEF = '#b8ab93';
export const WHITE = 'clean#f3f0e8';
export const GOLD = 'metal#e3b64a';
export const LEAD = '#747a78';
export const FRAME = '#bdb6a6';
export const SASH = '#d9d7cf';
export const FIRE = 'clean#f2f0e9';
export const COPPER = 'seam#a3c4ae';
export const TILE = 'tile#b0583e';

export const E: Pt2[] = [[7.2, -3.05], [7.28, -42.2], [6.1, -68.0]];
export const W: Pt2[] = [[-26.1, -66.3], [-25.23, -0.76]];
export const COURT: Pt2[] = [[-2.19, -8.36], [-2.54, -56.5], [-15.49, -55.84], [-14.51, -8.39]];
/** fire station: long front along x = -7.07, short one to the south */
export const STATION = { e: -7.06, w: -25.24, n: -0.8, s: 36.2, base: 5.65, eaves: 19.75, ridge: 27.9 };

/** a drawing carried over point by point; `mirror` when the map turns left into right */
export function moved(p: Part, draw: (q: Part) => void, map: (v: V3) => V3, mirror = false) {
  const q = new Part();
  draw(q);
  q.tint.forEach((m: Mat, i: number) => {
    const [a, b, c] = [0, 3, 6].map((k) => map([q.pos[i * 9 + k], q.pos[i * 9 + k + 1], q.pos[i * 9 + k + 2]]));
    p.tri(m, a, ...((mirror ? [c, b] : [b, c]) as [V3, V3]), q.light[i]);
    p.like(q, i);
  });
}
/** the same drawing at another depth */
export const deep = (p: Part, z: number, draw: (q: Part) => void) => { const q = new Part(); draw(q); p.add(q, 0, 0, z); };
/** turned by a in its own plane round (x, y) and moved there */
export const turned = (p: Part, x: number, y: number, z: number, a: number, k: number, draw: (q: Part) => void) =>
  moved(p, draw, ([u, v, w]) => [x + (u * Math.cos(a) - v * Math.sin(a)) * k, y + (u * Math.sin(a) + v * Math.cos(a)) * k, z + w * k]);

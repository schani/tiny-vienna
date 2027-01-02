import { barrel, ceiling } from './portalSection';
import type { Pt2 } from '../types';
import type { Hole } from './heroes/hofburgWays';
import routes from './throughWays.json';
import { offset } from './rings';

// Centre lines of the covered parts only. Each passage has a single
// builder, even where it crosses cadastral boundaries between batches.
export interface ThroughWay {
  /** Only after comparing both mouths and the interior with photographs. */
  approved?: boolean;
  reviewed?: string;
  pictures?: string[];
  finish?: 'tea' | 'singer' | 'orderGate' | 'orderCourt' | 'zwettl' | 'domherren';
  osm: string;
  houses: string[];
  path: Pt2[];
  width: number;
  skylight?: boolean;
  gilded?: boolean;
  arcade?: boolean;
  joins?: string[];
  grille?: Pt2;
  /** A closed drive has two approaches meeting at path[1]. The
   * Gonzagagasse grating stands in an existing gap between houses. */
  barrier?: 'lift' | 'doors' | 'grating';
}
// Keep 185196007 shut until the Domgasse 2 rear door can be resolved
// from the street. For 353893664 the Zwettlhof photo only shows the
// courtyard. The rear opening on the Wollzeile side still lacks a view.
export const ways = (routes as ThroughWay[]).filter((way) => way.approved === true);
// Street fixtures beside a passage can extend beyond the hole in the wall.
export const portalFixtures = new Map<string, Hole[]>();
export const driveGates: Pt2[][] = [];
export const hallsByHouse = new Map<string, ThroughWay[]>();
export const cutsOf = new Map<ThroughWay, Hole[]>();
export const openings = new Map<string, Hole[]>();
// The central court between the two arms of the Ferstelpassage.
export const wayFloors: Pt2[][] = ways.some((way) => way.osm === '184553838') ? [
  [
    [-357.4, -519.6],
    [-359.7, -525.3],
    [-355.9, -530.1],
    [-349.9, -529.3],
    [-347.6, -523.6],
    [-351.4, -518.8],
  ],
] : [];
for (const way of ways) {
  const { houses, width } = way;
  const halls = hallsByHouse.get(houses[0]) ?? [];
  halls.push(way);
  hallsByHouse.set(houses[0], halls);
  const path = way.grille ? [...way.path, way.grille] : way.path;
  const hw = width / 2;
  const cuts: Hole[] = [];
  cutsOf.set(way, cuts);
  if (way.barrier) {
    const [[a, b], [x, z]] = path;
    const l = Math.hypot(x - a, z - b);
    const side = (w: number): Pt2 => [x - ((z - b) * w) / l, z + ((x - a) * w) / l];
    driveGates.push([side(-hw), side(hw)]);
    if (way.barrier === 'grating') continue;
  }
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i],
      length = Math.hypot(u - x, v - z);
    const dx = (u - x) / length,
      dz = (v - z) / length;
    const a: Pt2 = [x - dx * 1.2, z - dz * 1.2],
      b: Pt2 = [u + dx * 1.2, v + dz * 1.2];
    // At 5a the two jambs and both leaves have precise body collisions.
    // Include cells touched by a shoulder probe in the open half.
    const clearance = way.finish === 'domherren' ? hw + 0.14 : hw - 0.12;
    const left = offset([a, b], clearance, false),
      right = offset([a, b], -clearance, false);
    if (i < way.path.length) wayFloors.push([left[0], left[1], right[1], right[0]]);
    if (way.finish === 'singer') {
      // The wall plate sits on the right, outside the stone surround.
      const at = (t: number): Pt2 => [x + t * dx - 2.81 * dz, z + t * dz + 2.81 * dx];
      portalFixtures.set(houses[0], [{ a: at(-0.65), b: at(0.65), hw: 0.61, top: 3.25 }]);
    }
    const cut = { a, b, hw, top: ceiling(way), arch: barrel(way) };
    cuts.push(cut);
    for (const id of houses) {
      const holes = openings.get(id) ?? [];
      holes.push(cut);
      openings.set(id, holes);
    }
  }
}

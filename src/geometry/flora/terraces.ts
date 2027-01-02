import { clippedCrown } from '../lawnShrubs';
import type { Pt2, TreeRecord } from '../../types';

/**
 * Trees on terraces, which stand on the level of a house and not on that of the street. `within`: outline in which the list of the city, read off the
 * orthophoto as if all stood on the ground, does not count.
 */
interface Terrace { within: Pt2[]; level: number; trees: Array<Pick<TreeRecord, 'x' | 'z' | 'r' | 'h' | 's' | 'col'>> }

const TERRACES: Terrace[] = [
  // garden of the Palais Coburg on the Braunbastei: the plane over the Coburgbastei, a large tree and its neighbours in the west; crowns after the orthophoto of 2025, kinds of the western ones made up
  {
    within: [[466, 52], [503, 18], [515, 4], [533, 8], [534, 24], [528, 38], [500, 62], [487, 67.5], [473, 72.5], [466, 73]],
    level: 5.84,
    trees: [
      { x: 526.4, z: 18.4, r: 6, h: 13.5, s: 'platanus', col: '#6fa24d' },
      { x: 523.6, z: 33.2, r: 3.4, h: 6.5, s: 'crataegus', col: '#5f8d4a' },
      { x: 481.8, z: 61.2, r: 8.6, h: 16, s: 'acer', col: '#6b8959' },
      { x: 490.8, z: 58.4, r: 4.4, h: 9.5, s: 'tilia', col: '#5f8d4a' },
      { x: 468.9, z: 68.2, r: 5, h: 11, s: 'acer', col: '#70a04e' },
      { x: 469.8, z: 56.4, r: 2.4, h: 6, s: 'prunus', col: '#84a766' },
    ],
  },
];

const inside = (x: number, z: number, ring: Pt2[]) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[a, b], [c, d]] = [ring[i], ring[j]];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) odd = !odd;
  }
  return odd;
};

/** The trees of the city that stand on its ground. */
export const onGround = (trees: TreeRecord[]): TreeRecord[] => trees.filter((t) => !clippedCrown(t.x, t.z) && !TERRACES.some((o) => inside(t.x, t.z, o.within)));
/** All of them, with those on terraces where they really stand. */
export const onTerraces = (trees: TreeRecord[]): TreeRecord[] => [
  ...onGround(trees),
  ...TERRACES.flatMap((o) => o.trees.map((t) => ({ ...t, conifer: false, y: o.level }))),
];

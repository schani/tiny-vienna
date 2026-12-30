import type { FrontPlan, Pieces } from '../plan';
import { STA, STARHEMBERG, minoriten } from './minoritenplatzPieces';
import { none, setOf } from './suedwestKit';

/** The palaces round the Minoritenplatz, read off photographs storey by storey; see ../README.md. */

const set = setOf('minoriten');
const bare = { frame: 0, sill: false } as const;

// ---------------------------------------------------------------- no. 5, Palais Starhemberg, with its fronts in Bankgasse, Petrarcagasse and Abraham-a-Sancta-Clara-Gasse

const W = STARHEMBERG, sides = [['Bank', [0, 1, 2, 3, 4, 5]], ['Abraham', [6]], ['Square', [7, 8, 9, 10, 11, 12, 13, 14]], ['Petrarca', [15]]] as Array<[keyof typeof W, number[]]>;
const M5: FrontPlan = {
  house: 'context-500', photos: ['commons:Minoritenplatz 5.jpg', 'commons:Palais Starhemberg Minoritenplatz 5 Portal.jpg', 'commons:Palais Starhemberg Vienna October 2006 007.jpg', 'commons:Palais Starhemberg Vienna October 2006 005.jpg', 'commons:Wien 01 Petrarcagasse a.jpg', 'commons:Wien 01 Petrarcagasse b.jpg'], shop: -1, open: true, top: 21.45, wall: STA.wall, trim: STA.trim, sashes: STA.sash,
  lines: sides.map(([n, edges]) => ({ edges, at: W[n].axes.map((x) => x / W[n].length) })),
  rows: [none, { ...bare, y: [5.62, 10.9], w: 1.6, lo: 6.25, hi: 8.95, sash: [2, 3] }, { ...bare, y: [10.9, 17.1], w: 1.54, lo: 12.05, hi: 14.65, sash: [2, 3] }, { ...bare, y: [17.1, 21.45], w: 1.6, lo: 17.58, hi: 18.7, sash: [2, 2] }],
  members: [...sides.flatMap(([n], i) => set(`Starhemberg${n}`, i)), { is: 'cornice', y: [20.4, 21.45], d: 1.12, under: 'none', roof: 'metal#6f7679' }],
};

export const fronts: FrontPlan[] = [M5];
export const pieces: Pieces = minoriten;

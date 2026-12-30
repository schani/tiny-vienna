import type { FrontPlan, Pieces } from '../plan';
import { STA, STARHEMBERG, minoriten } from './minoritenplatzPieces';
import { DIE, DIETRICHSTEIN, bend } from './minoritenplatzBend';
import { none, setOf } from './suedwestKit';

/** The palaces round the Minoritenplatz, read off photographs storey by storey; see ../README.md. */

const set = setOf('minoriten');
const bare = { frame: 0, sill: false } as const;

// ---------------------------------------------------------------- no. 5, Palais Starhemberg, with its fronts in Bankgasse, Petrarcagasse and Abraham-a-Sancta-Clara-Gasse

const W = STARHEMBERG, sides = [['Bank', [0, 1, 2, 3, 4, 5]], ['Abraham', [6]], ['Square', [7, 8, 9, 10, 11, 12, 13, 14]], ['Petrarca', [15]]] as Array<[keyof typeof W, number[]]>;
const M5: FrontPlan = {
  house: 'context-500', photos: ['commons:Minoritenplatz 5.jpg', 'commons:Palais Starhemberg-Minoritenplatz 5 Portal.JPG', 'commons:Palais Starhemberg Vienna October 2006 007.jpg', 'commons:Palais Starhemberg Vienna October 2006 005.jpg', 'commons:Wien 01 Petrarcagasse a.jpg', 'commons:Wien 01 Petrarcagasse b.jpg'], shop: -1, open: true, top: 21.45, wall: STA.wall, trim: STA.trim, sashes: STA.sash,
  lines: sides.map(([n, edges]) => ({ edges, at: W[n].axes.map((x) => x / W[n].length) })),
  rows: [none, { ...bare, y: [5.62, 10.9], w: 1.6, lo: 6.25, hi: 8.95, sash: [2, 3] }, { ...bare, y: [10.9, 17.1], w: 1.54, lo: 12.05, hi: 14.65, sash: [2, 3] }, { ...bare, y: [17.1, 21.45], w: 1.6, lo: 17.58, hi: 18.7, sash: [2, 2] }],
  members: [...sides.flatMap(([n], i) => set(`Starhemberg${n}`, i)), { is: 'cornice', y: [20.4, 21.45], d: 1.12, under: 'none', roof: 'metal#6f7679' }],
};

// ---------------------------------------------------------------- no. 3, Palais Dietrichstein-Ulfeld, round the bend into the Metastasiogasse

const D = Object.entries(DIETRICHSTEIN), die = { ...bare, w: DIE.w };
const M3: FrontPlan = {
  house: 'context-499', photos: ['commons:Palais Dietrichstein - 1.jpg', 'commons:Palais Dietrichstein - 2.jpg', 'commons:Palais Dietrichstein-Ulfeld.jpg'], shop: -1, open: true, top: 17.85, wall: DIE.wall, trim: DIE.trim, sashes: DIE.sash,
  lines: D.map(([, s]) => ({ edges: s.edges, at: s.axes.map((x) => x / s.length) })),
  rows: [none, { ...die, y: [3.9, 8.2], lo: 4.35, hi: 6.95, sash: [2, 4] }, { ...die, y: [8.2, 13], lo: 8.7, hi: 11.35, sash: [2, 4] }, { ...die, y: [13, 17.85], lo: 14.2, hi: 16.2, sash: [2, 3] }],
  members: [...D.flatMap(([n], i) => set(`Dietrichstein${n}`, i)), { is: 'belt', y: [3.86, 4.22], d: 0.3 }, { is: 'belt', y: [16.7, 17.2], d: 0.56 }, { is: 'cornice', y: [16.85, 17.85], d: 0.85, under: 'none', roof: 'metal#4c4e50' }, { is: 'seated', line: 9, at: [2.06], y: 19.42, h: 1.95, z: 0.3 }, { is: 'seated', line: 9, at: [0.72], y: 19.05, h: 1.95, z: 0.3 }],
};

export const fronts: FrontPlan[] = [M5, M3];
export const pieces: Pieces = { ...minoriten, ...bend };

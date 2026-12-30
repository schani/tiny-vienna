import type { FrontPlan, Pieces } from '../plan';
import { F1, F2, F3, F4, F5sides, F6, f5 } from './franziskanerPlatz';
import { W10, W13, W16, W5, W8 } from './franziskanerWeihburg';
import { W11, W14, W21, W22, W3, W4, W9 } from './franziskanerWeihburg2';
import { B4, B5, B6, B8, R1, R3, R4 } from './franziskanerLanes';
import { gather, house } from './viertelKit';

/** The houses round Franziskanerplatz and in Weihburggasse, Ballgasse, Blumenstockgasse and Rauhensteingasse that have no model of their own, read off photographs; see ../README.md. */

/** Franziskanerplatz 5 and Ballgasse 5: grey sand, gables over the windows, a balcony of stone */
const F5 = house({
  key: 'fr5', shopNames: { 1: [[6.6, 'Mama\'s Ramen', 'restaurant']], 2: [[4.3, 'Pepper and Ginny', 'food']] }, house: 'r1570359', photos: ['commons:Wien 01 Franziskanerplatz a.jpg', 'commons:Franziskanerplatz Wien 2022-08-08 02.jpg', 'commons:Franziskanerplatz 5.jpg', 'commons:Ballgasse 18.JPG', 'commons:Wien 01 Ballgasse a.jpg'],
  top: 20.35, drop: [0.9, 5.0], foot: 5.1, wall: f5.SAND5, trim: f5.TRIM5, sashes: 'sash#dedcd6',
  sides: [F5sides.square, ...F5sides.lane],
  rows: [
    { y: [5.1, 9.75], w: 1.3, lo: 5.75, hi: 8.25, head: 'gable', frieze: 0.3, rise: 0.42, out: 0.32, frame: 0.17, sash: [2, 3] },
    { y: [9.75, 13.85], w: 1.3, lo: 10.35, hi: 12.55, head: 'gable', frieze: 0.3, rise: 0.42, out: 0.32, frame: 0.17, sash: [2, 3] },
    { y: [13.85, 17.75], w: 1.28, lo: 14.3, hi: 16.35, head: 'slab', frieze: 0.26, out: 0.26, frame: 0.17, sash: [2, 3] },
    { y: [17.75, 20.35], w: 1.15, lo: 17.92, hi: 19.1, frame: 0.1, sill: false, sash: [3, 1] },
  ],
  members: [{ is: 'cornice', y: [4.95, 5.3], d: 0.24, under: 'none' }, { is: 'belt', y: [17.55, 17.8], d: 0.18 }, { is: 'cornice', y: [19.4, 20.36], d: 0.6, under: 'none' }],
});

const all: { fronts: FrontPlan[]; pieces: Pieces } = gather([F1, F2, F3, F4, F5, F6, W5, W8, W10, W13, W16, W3, W4, W9, W11, W14, W21, W22, B4, B5, B6, B8, R1, R3, R4]);
export const { fronts, pieces } = all;

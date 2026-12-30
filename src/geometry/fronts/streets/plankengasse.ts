import type { FrontPlan, Pieces } from '../plan';
import { BRU, HEI, HOF, KET, LEO, cloisterAxes as A, pieces as drawn } from './plankengassePieces';
import { none, setOf } from './suedwestKit';

/** Plankengasse with its corners to Dorotheergasse, Spiegelgasse and Seilergasse, read off photographs storey by storey; see ../README.md. */

const set = setOf('planken');
const share = (x: readonly number[], length: number): number[] => x.map((v) => v / length);

// ---------------------------------------------------------------- nos. 6 and 7

const tall = { w: 1.24, frame: 0, sill: false, sash: [2, 4] as [number, number] };
const cloister: FrontPlan['rows'] = [none, { ...tall, y: [4.95, 9.9], lo: 5.75, hi: 8.35 }, { ...tall, y: [9.9, 13.9], lo: 10.2, hi: 12.7 }, { ...tall, y: [13.9, 18.45], lo: 14.65, hi: 16.85 }];
const upper: FrontPlan['members'] = [{ is: 'belt', y: [13.65, 14.12], d: 0.22 }];
const P6: FrontPlan = {
  house: 'r1552546', photos: ['commons:Haus-Plankengasse 6-01.jpg', 'commons:20231222.Wien.Spiegelgasse.-01.jpg', 'commons:Wien 01 Plankengasse a.jpg'], shop: -1, open: true, top: 21.9, wall: LEO.wall, trim: LEO.trim, sashes: LEO.sash,
  lines: [{ edges: [7], at: share(A.leoD, LEO.dorotheer) }, { edges: [6], at: share(A.leoP, LEO.planken) }, { edges: [5], at: share(A.leoS, LEO.spiegel) }],
  rows: [...cloister, { ...tall, y: [18.45, 21.9], lo: 18.85, hi: 20.3, sash: [2, 2] }],
  members: [...set('LeoD', 0), ...set('LeoP', 1), ...set('LeoS', 2), ...upper, { is: 'cornice', y: [20.75, 21.9], d: 0.7, under: 'blocks', step: 0.62, roof: '#8d5a48' }],
};
const P7: FrontPlan = {
  house: 'w108526989', photos: ['commons:Haus-Plankengasse 7-01.jpg'], shop: -1, open: true, top: 22.2, wall: KET.wall, trim: KET.trim, sashes: KET.sash,
  lines: [{ edges: [8], at: share(A.ketS, KET.spiegel) }, { edges: [9], at: share(A.ketP, KET.planken) }, { edges: [10], at: share(A.ketD, KET.dorotheer) }],
  rows: [...cloister, { ...tall, y: [18.45, 22.2], lo: 18.85, hi: 20.3, sash: [2, 2] }],
  members: [...set('KetS', 0), ...set('KetP', 1), ...set('KetD', 2), ...upper, { is: 'cornice', y: [20.9, 22.2], d: 0.7, under: 'blocks', step: 0.62, roof: '#8d5a48' }],
};

// ---------------------------------------------------------------- no. 3

const wide = { w: 1.5, frame: 0, sill: false, sash: [2, 2] as [number, number] };
const P3: FrontPlan = {
  house: 'w139378838', photos: ['commons:Haus-Plankengasse 3-01.jpg', 'commons:Haus-Plankengasse 5-01.jpg'], shop: -1, open: true, top: 29.0, wall: HOF.wall, trim: HOF.trim, sashes: HOF.sash,
  lines: [{ edges: [0], at: share(HOF.axes, HOF.length) }],
  rows: [none, { ...wide, y: [5.2, 9.0], lo: 5.42, hi: 8.1, wall: HOF.low, rough: HOF.low, face: 'bands', course: 0.7, deep: 0.045 }, { ...wide, y: [9.0, 13.4], lo: 9.5, hi: 12.5, arch: true }, { ...wide, y: [13.4, 17.0], lo: 14.0, hi: 16.25 }, { ...wide, y: [17.0, 21.3], lo: 17.75, hi: 19.8 }, { y: [21.3, 24.7], at: HOF.axes.flatMap((x) => [(x - 0.52) / HOF.length, (x + 0.52) / HOF.length]), w: 0.6, lo: 22.3, hi: 23.6, frame: 0, sill: false, arch: true }, { y: [24.7, 29.0], at: [], wall: 'metal#4c5254' }],
  members: [...set('Ashlar', 0), { is: 'cornice', y: [24.3, 24.8], d: 0.35, under: 'none', roof: 'metal#4c5254' }],
};

// ---------------------------------------------------------------- no. 5, "Zum Heiducken"

const hei = { w: 1.3, frame: 0, sill: false, sash: [2, 2] as [number, number] }, thin = { 0: { w: 1.1 }, [HEI.axesP.length - 1]: { w: 1.1 } };
const P5: FrontPlan = {
  house: 'w109567412', photos: ['commons:Haus-Plankengasse 5-01.jpg'], shop: -1, open: true, top: 24.75, wall: HEI.wall, trim: HEI.trim, sashes: HEI.sash,
  lines: [{ edges: [3], at: share(HEI.axesP, HEI.planken) }, { edges: [4], at: share(HEI.axesS, HEI.spiegel) }],
  rows: [none, { ...hei, y: [5.0, 9.0], lo: 5.5, hi: 7.65, bays: thin }, { ...hei, y: [9.0, 12.7], lo: 9.35, hi: 11.6, bays: thin }, { ...hei, y: [12.7, 16.2], lo: 13.0, hi: 15.2, bays: thin }, { ...hei, y: [16.2, 19.9], lo: 16.7, hi: 18.7, bays: thin }, { ...hei, y: [19.9, 24.75], lo: 20.8, hi: 22.6, w: 0.95, bays: thin }],
  members: [...set('HeiP', 0), ...set('HeiS', 1), { is: 'cornice', y: [23.35, 24.75], d: 0.85, under: 'corbels', step: 0.58, roof: 'metal#6f777a' }],
};

// ---------------------------------------------------------------- no. 4, "Zum silbernen Brunnen"

const P4: FrontPlan = {
  house: 'w170277884', photos: ['commons:Plankengasse 4 Ansicht 1.jpg', 'commons:Plankengasse 4 Ansicht 2.jpg'], shop: -1, open: true, top: 25.4, wall: BRU.wall, trim: BRU.wall,
  lines: [{ edges: [0], at: [] }, { edges: [1], at: [] }, { edges: [2, 3, 4], at: [] }, { edges: [5], at: [] }, { edges: [6], at: [] }, { edges: [7], at: [] }],
  rows: [none, { y: [23.4, 25.4], at: [] }],
  members: [...set('BruLeft', 0), ...set('BruFirst', 1), ...set('BruMid', 2), ...set('BruLast', 3), ...set('BruEnd', 4), ...set('BruRight', 5), { is: 'belt', y: [22.95, 23.6], d: 0.26 }, { is: 'cornice', y: [23.9, 25.4], d: 1.1, under: 'none', roof: 'metal#8db3a2' }],
};

export const fronts: FrontPlan[] = [P3, P4, P5, P6, P7];
export const pieces: Pieces = drawn;

import type { FrontPlan, Pieces } from '../plan';
import { BAT, EMB, bank } from './bankgassePieces';
import { none, setOf } from './suedwestKit';

/** Bankgasse from Herrengasse to Löwelstraße, read off photographs storey by storey; see ../README.md. */

const set = setOf('bank');
const share = (x: readonly number[], length: number): number[] => x.map((v) => v / length);
const bare = { frame: 0, sill: false } as const;

// ---------------------------------------------------------------- nos. 4 and 6, Hungarian embassy; the front bends a little between the two gates

const emb = { ...bare, sash: [2, 2] as [number, number] };
const B46: FrontPlan = {
  house: 'context-517', photos: ['commons:Bankgasse 4-6 - 1.jpg', 'commons:Bankgasse 4-6 - 2.jpg', 'commons:Palais Strattman Bankgasse 4-6 Ung Botschaft.JPG', 'commons:Bankgasse 08 Nr. 6 Ungarische Hofkanzlei 1692-94 Johann Bernhard Fischer von Erlach.JPG'], shop: -1, open: true, top: 14.95, wall: EMB.wall, trim: EMB.trim, sashes: EMB.sash,
  lines: [{ edges: [2, 3, 4, 5, 6, 7, 8, 9, 10], at: share(EMB.axesW, EMB.west) }, { edges: [11, 12, 13, 14, 15, 16, 17, 18], at: share(EMB.axesE, EMB.east) }],
  rows: [none, { ...emb, y: [5.5, 11.2], w: 1.42, lo: 6.5, hi: 9.2 }, { ...emb, y: [11.2, 14.95], w: 1.26, lo: 11.95, hi: 12.95, sash: [2, 1] }],
  members: [...set('EmbassyWest', 0), ...set('EmbassyEast', 1), { is: 'cornice', y: [14.1, 14.95], d: 0.85, under: 'none', roof: 'metal#7b7d78' }],
};

// ---------------------------------------------------------------- no. 2, Palais Batthyány

const bat = { ...bare, sash: [2, 4] as [number, number] }, all = share([...BAT.axes.slice(0, 5), BAT.mid, ...BAT.axes.slice(5)], BAT.length);
const B2: FrontPlan = {
  house: 'context-708', photos: ['commons:Batthyány Palais-Bankgasse 2.JPG', 'commons:AT-30538-Wien - Innere Stadt - Bankgasse 2 - 04.jpg', 'commons:Wien - Innere Stadt - Bankgasse 2 - 01.JPG'], shop: -1, open: true, top: 18.85, wall: BAT.wall, trim: BAT.trim, sashes: BAT.sash,
  lines: [{ edges: [5], at: all }],
  rows: [none, { ...bat, y: [4.2, 8.05], at: share(BAT.axes, BAT.length), w: 1.44, lo: 4.75, hi: 6.85, sash: [2, 3], wall: BAT.low }, { ...bat, y: [8.05, 13.8], w: 1.44, lo: 8.95, hi: 11.85 }, { ...bat, y: [13.8, 18.85], w: 1.28, lo: 14.35, hi: 16.5, bays: { 5: { w: 1.28, lo: 14.45 } }, sash: [2, 3] }],
  members: [...set('Batthyany', 0), { is: 'cornice', y: [17.75, 18.85], d: 0.75, under: 'none', roof: '#8a4f3f' }],
};

export const fronts: FrontPlan[] = [B46, B2];
export const pieces: Pieces = bank;

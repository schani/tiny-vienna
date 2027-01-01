import type { FrontPlan, Pieces } from '../plan';
import { S7, schotten } from './schottengassePieces';
import { none, setOf } from './suedwestKit';

/** Schottengasse from the Schottentor to the Freyung, read off photographs storey by storey; see ../README.md. */

const set = setOf('schotten');
const bare = { frame: 0, sill: false } as const;
const share = (x: readonly number[], length: number): number[] => x.map((v) => v / length);

// ---------------------------------------------------------------- no. 7, corner of the Mölker Bastei, with its side in the Mölker Steig; the slate of its mansard stands on the eaves

const s7 = { ...bare, w: S7.w, sash: [2, 0] as [number, number] }, slim = { w: 1.1 }, one = { bays: { 0: { w: 0.95 } } }, gone = { bays: { 0: null } };
const N7: FrontPlan = {
  house: 'context-1482', atticTrim: [0, 1, 2, 3, 4], photos: ['commons:Schottengasse 7.jpg', 'commons:Schottengasse 17.JPG', 'commons:Schottengasse 18.JPG', 'commons:Wien 01 Mölker Steig a.jpg'], shop: -1, open: true, top: 21.15, wall: S7.wall, trim: S7.trim, sashes: S7.sash,
  lines: [{ edges: [12, 13, 14], at: share(S7.steigAt, S7.steig), rows: { 1: slim, 2: slim, 3: slim, 4: slim } }, { edges: [15, 16, 17, 18], at: share(S7.long5, S7.long) }, { edges: [19] }, { edges: [20] }, { edges: [0, 1, 2, 3, 4, 5, 6, 7], at: share(S7.right, S7.school), rows: { 1: one, 2: gone, 3: gone, 4: one } }],
  rows: [none, { ...s7, y: [5.0, 7.7], lo: 5.4, hi: 7.26 }, { ...s7, y: [7.7, 12.4], lo: 8.9, hi: 11.4 }, { ...s7, y: [12.4, 16.6], lo: 13.32, hi: 15.75 }, { ...s7, y: [16.6, 21.15], lo: 17.72, hi: 19.4 }],
  members: [...set('Steig', 0), ...set('Long', 1), ...set('Strip', 2), ...set('Corner', 3), ...set('Right', 4), { is: 'cornice', y: [20.4, 21.15], d: 0.72, under: 'none', roof: 'metal#5c6664' },
    { is: 'awning', line: 1, over: [0.05, 1.42], y: 3.32, z: 0.05, awning: { m: '#27473c', d: 1.0, drop: 0.35, valance: 0.1 } },
    { is: 'awning', line: 1, over: [2.52, 4.62], y: 3.98, z: 0.1, awning: { m: '#d9d8cf', stripe: '#3d6b66', strip: 0.16, d: 2.6, drop: 1.25, valance: 0.3, s: 'LEUPOLD   WIENER KÜCHE   SEIT 1952   LEUPOLD', ink: '#3b4a46' } }],
};

export const fronts: FrontPlan[] = [N7];
export const pieces: Pieces = schotten;

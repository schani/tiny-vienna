import type { FrontMember, FrontPlan, Pieces } from '../plan';
import { GOV, LAND, gov, land } from './herrengasseLand';
import * as own from './herrengassePieces';

/** The palaces in the Herrengasse and on the Freyung, read off photographs storey by storey; see ../README.md. Hochhaus, Looshaus and the palaces Modena, Ferstel, Harrach and Kinsky have models of their own. */

const set = (name: string, line: number, y: number, at: number[], m?: string): FrontMember[] => at.map((k) => ({ is: 'piece', name: `herrengasse${name}`, at: k, y, line, ...(m ? { m } : {}) }));
const none: FrontPlan['rows'][number] = { y: [-1, -0.9], at: [] };

// ---------------------------------------------------------------- no. 21, Palais Trauttmansdorff

const T = own.TRAUT;
const N21: FrontPlan = {
  house: 'context-200', photos: ['herrengasse/furn-3.jpg'], shop: -1, open: true, top: 15.25, wall: T.wall, trim: T.trim, rough: T.rough, sashes: T.sash,
  lines: [{ edges: [9], at: [...T.left] }, { edges: [10], n: 0 }, { edges: [11], n: 1, rows: { 1: { y: [5.7, 10.6], face: 'bands', apron: undefined }, 2: { face: 'bands' } } }, { edges: [12], n: 0 }, { edges: [13], at: [...T.right] }],
  rows: [
    none,
    { y: [4.8, 10.6], w: 1.46, lo: 6.42, hi: 8.98, frame: 0.17, apron: 'panel', course: 0.31, deep: 0.04 },
    { y: [10.6, 15.25], w: 1.46, lo: 11.52, hi: 13.5, frame: 0.14, sill: false, sash: [2, 3], course: 0.31, deep: 0.04 },
  ],
  members: [
    ...set('TrautLeft', 0, 0, [-1]), ...set('TrautMiddle', 2, 0, [-1]), ...set('TrautRight', 4, 0, [-1]), ...set('TrautCheek', 1, 0, [-1]), ...set('TrautCheek', 3, 0, [-1]),
    { is: 'belt', y: [4.78, 5.34], d: 0.2, line: [0, 1] }, { is: 'belt', y: [4.78, 5.34], d: 0.2, line: [3, 4] },
    { is: 'cornice', y: [14.42, 15.25], d: 0.62, under: 'none', roof: 'metal#6e7274' },
    ...set('TrautLantern', 0, 3.9, [1.5]), ...set('TrautLantern', 4, 3.9, [0.5]),
    { is: 'awning', line: 0, at: [0, 1, 2], w: 1.5, y: 3.5, z: 0.1, awning: { m: '#e4e4e2', d: 0.75, drop: 0.5, valance: 0.14 } },
    { is: 'awning', line: 4, at: [0, 1, 2], w: 1.5, y: 3.5, z: 0.1, awning: { m: '#e4e4e2', d: 0.75, drop: 0.5, valance: 0.24, s: 'urban speed', ink: '#2a2a2a' } },
    ...set('TrautDormer', 0, 15.75, [-0.4, 0.45, 1.5, 2.6]), ...set('TrautDormer', 2, 15.75, [0]), ...set('TrautDormer', 4, 15.75, [-0.35, 0.5, 1.5, 2.45]),
  ],
};

// ---------------------------------------------------------------- no. 13, Palais Niederösterreich

const flat3 = { 1: { at: [] }, 2: { at: [] }, 3: { at: [] } };
const flag = (at: number, m: string, ink: string, s: string): FrontMember => ({ is: 'flag', line: 4, at: [at], y: 7.9, z: 0.1, flag: { m: [m], pole: 3.4, rise: 42, w: 1.3, h: 3.4, inner: 2.6, s, ink } });
const N13: FrontPlan = {
  house: 'r150043', photos: ['commons:Herrengasse 13.jpg', 'herrengasse/4.jpg', 'commons:GuentherZ 2014-09-13 (11) Wien01 Herrengasse Niederoesterreichisches Landhaus.JPG'], shop: -1, open: true, top: 25.35, wall: LAND.wall, trim: LAND.trim, rough: LAND.rough, sashes: LAND.sash,
  lines: [{ edges: [5], at: [0.1, 0.3, 0.5, 0.7, 0.89] }, { edges: [6], n: 0, rows: flat3 }, { edges: [7, 8], at: [...LAND.left] }, { edges: [9], n: 0 }, { edges: [10, 11], n: 7 }, { edges: [12], n: 0 }, { edges: [13], at: [...LAND.right] }],
  rows: [
    none,
    { lines: [0, 1, 2, 6], y: [7.05, 13.1], w: 1.32, lo: 8.5, hi: 11.4, frame: 0.18, sill: false },
    { lines: [0, 1, 2, 6], y: [13.1, 17.6], w: 1.32, lo: 13.95, hi: 16.05, frame: 0.17, sill: false, sash: [2, 3] },
    { lines: [0, 1, 2, 6], y: [17.6, 20.95], w: 1.32, lo: 18.3, hi: 20.15, frame: 0.17, sill: false, sash: [2, 3] },
    { y: [20.95, 25.3], at: [], wall: LAND.trim },
  ],
  members: [
    ...set('LandSide', 0, 0, [-1]), ...set('LandEnd', 1, 0, [-1]), ...set('LandLeft', 2, 0, [-1]), ...set('LandCheek', 3, 0, [-1]), ...set('LandMiddle', 4, 0, [-1]), ...set('LandCheek', 5, 0, [-1]), ...set('LandRight', 6, 0, [-1]),
    ...[[0, 1, 2], [6]].flatMap((line): FrontMember[] => [{ is: 'belt', y: [8.3, 8.52], d: 0.18, line }, { is: 'belt', y: [13.1, 13.72], d: 0.22, line }, { is: 'belt', y: [17.6, 18.22], d: 0.2, line }]),
    { is: 'belt', y: [20.9, 21.35], d: 0.1 }, { is: 'belt', y: [21.35, 21.95], d: 0.2 }, { is: 'belt', y: [22.9, 23.55], d: 0.36, teeth: true },
    { is: 'cornice', y: [23.5, 25.35], d: 1.12, under: 'corbels', step: 0.92, roof: 'metal#555c5b' },
    ...set('LandAttic', 4, 0, [-1]), ...set('LandRailLeft', 2, 0, [-1]), ...set('LandRailRight', 6, 0, [-1]),
    flag(0.5, '#e9e8e4', '#5a6f8f', 'Palais Niederösterreich'), flag(1.5, '#27504a', '#d9b84a', 'KUNSTRAUM'), flag(4.5, '#e9e8e4', '#5a6f8f', 'Palais Niederösterreich'), flag(5.5, '#27504a', '#d9b84a', 'KUNSTRAUM'),
  ],
};

// ---------------------------------------------------------------- no. 11, Statthalterei

const N11: FrontPlan = {
  house: 'r2471425', photos: ['commons:Herrengasse 11.jpg', 'commons:Haus-Herrengasse 11-01.jpg', 'commons:Herrengasse 13.jpg'], shop: -1, open: true, top: 24, wall: GOV.wall, trim: GOV.trim, sashes: GOV.sash,
  lines: [{ edges: [9], n: 13, pad: [GOV.pad, GOV.pad] }, { edges: [8, 7, 6], n: 5, pad: [2.6, 2.4] }],
  rows: [
    none,
    { y: [5.65, 11.3], w: 1.5, lo: 7.06, hi: 10.12, arch: true, frame: 0.2, sill: false },
    { y: [11.3, 16.3], w: 1.5, lo: 12.0, hi: 15.2, arch: true, frame: 0.2, sill: false },
    { y: [16.3, 24], w: 1.5, lo: 16.96, hi: 19.98, arch: true, frame: 0.2, sill: false },
  ],
  members: [
    ...set('GovFront', 0, 0, [-1]), ...set('GovSide', 1, 0, [-1]),
    { is: 'belt', y: [6.08, 6.46], d: 0.36 }, { is: 'belt', y: [11.72, 11.9], d: 0.08 }, { is: 'belt', y: [20.98, 21.3], d: 0.16 },
    { is: 'cornice', y: [22.85, 24.02], d: 0.98, under: 'none', roof: 'metal#a9bcb8' },
  ],
};

export const fronts: FrontPlan[] = [N21, N13, N11];
export const pieces: Pieces = { ...own.trauttmansdorff, ...land, ...gov };

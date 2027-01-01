import type { FrontMember, FrontPlan, Pieces } from '../plan';
import { BAT, POR, barock } from './herrengasseBarock';
import { BANK, ZIR, ecken } from './herrengasseEcken';
import { HAR, KUF, TEI, freyung, hardeggSide } from './herrengasseFreyung';
import { HER, herberstein } from './herrengasseHerberstein';
import { HOF, STY, hotels } from './herrengasseHotels';
import { GOV, LAND, gov, land } from './herrengasseLand';
import { MOL, WIL, palais } from './herrengassePalais';
import * as own from './herrengassePieces';

/** The palaces in the Herrengasse and on the Freyung, read off photographs storey by storey; see ../README.md. Hochhaus, Looshaus and the palaces Modena, Ferstel, Harrach and Kinsky have models of their own. */

const set = (name: string, line: number, y: number, at: number[], m?: string): FrontMember[] => at.map((k) => ({ is: 'piece', name: `herrengasse${name}`, at: k, y, line, ...(m ? { m } : {}) }));
const none: FrontPlan['rows'][number] = { y: [-1, -0.9], at: [] };

// ---------------------------------------------------------------- no. 21, Palais Trauttmansdorff

const T = own.TRAUT;
const N21: FrontPlan = {
  house: 'context-200', photos: ['herrengasse/furn-3.jpg'], shop: -1, open: true, drop: [0.87, 4.7], top: 15.25, wall: T.wall, trim: T.trim, rough: T.rough, sashes: T.sash,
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
  house: 'r150043', photos: ['commons:Herrengasse 13.jpg', 'herrengasse/4.jpg', 'commons:GuentherZ 2014-09-13 (11) Wien01 Herrengasse Niederoesterreichisches Landhaus.JPG'], shop: -1, open: true, drop: [0.88, 7], top: 25.35, wall: LAND.wall, trim: LAND.trim, rough: LAND.rough, sashes: LAND.sash,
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
  house: 'r2471425', photos: ['commons:Herrengasse 11.jpg', 'commons:Haus-Herrengasse 11-01.jpg', 'commons:Herrengasse 13.jpg'], shop: -1, open: true, drop: [0.8, 5.6], top: 24, wall: GOV.wall, trim: GOV.trim, sashes: GOV.sash,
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

// ---------------------------------------------------------------- no. 5, Palais Wilczek

const wil = WIL.axes.map((x) => x / WIL.length);
const N5: FrontPlan = {
  house: 'r2471423', photos: ['commons:Herrengasse 5.jpg', 'commons:Wien, Palais Wilczek, Fassade.jpg', 'commons:Wien, Palais Wilczek, Portal.jpg', 'commons:Palais Wilzcek Vienna June 2006 319.jpg'], shop: -1, open: true, top: 21.1, wall: WIL.wall, trim: WIL.trim, sashes: WIL.sash,
  lines: [{ edges: [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0], at: wil }],
  rows: [
    none,
    { y: [7.05, 13.1], w: 1.42, lo: 7.2, hi: 11.2, frame: 0.16, sill: false, bays: { 2: { w: 1.36, frame: 0.1 }, 4: { w: 1.36, frame: 0.1 } } },
    { y: [13.1, 17.3], w: 1.42, lo: 13.4, hi: 16.0, frame: 0.16, sill: false, bays: { 2: { w: 1.3, frame: 0.1 }, 4: { w: 1.3, frame: 0.1 } } },
    { y: [17.3, 21.1], w: 1.24, lo: 17.72, hi: 19.22, frame: 0.12, sash: [2, 3], bays: { 2: { frame: 0.07 }, 4: { frame: 0.07 } } },
  ],
  members: [
    ...set('Wilczek', 0, 0, [-1]), ...set('Pipe5', 0, 0, [-0.88, 6.9]),
    { is: 'flag', at: [4.35], y: 7.5, z: 0.4, flag: { m: ['#22345c'], pole: 2.4, rise: 40, w: 1.0, h: 2.3, s: "Sotheby's", ink: '#d8dce6' } },
  ],
};

// ---------------------------------------------------------------- no. 9, Palais Mollard-Clary

const N9: FrontPlan = {
  house: 'w23901432', photos: ['commons:Wien - Palais Mollard-Clary 20180506.jpg', 'commons:Herrengasse 9 Palais Mollard-Clary.jpg'], shop: -1, open: true, top: 19.7, wall: MOL.wall, trim: MOL.trim, rough: MOL.rough, sashes: MOL.sash,
  lines: [{ edges: [29, 28], at: [...MOL.axes], out: [[-1, 0.67, 0.13], [3.37, 5, 0.13]] }],
  rows: [
    none,
    { y: [4.95, 10.65], w: 1.45, lo: 6.24, hi: 9.2, frame: 0.17, sill: false, head: 'segment', frieze: 0.16, rise: 0.4, out: 0.34 },
    { y: [10.65, 15.95], w: 1.4, lo: 11.82, hi: 14.28, frame: 0.17, sash: [2, 4] },
    { y: [15.95, 19.7], w: 1.36, lo: 16.82, hi: 18.08, frame: 0.12, sash: [2, 2], sill: false },
  ],
  members: [
    ...set('Mollard', 0, 0, [-1]), ...set('Pipe9', 0, 0, [4.72]),
    { is: 'pilaster', at: [1.515, 2.52], w: 0.92, y: [6.5, 14.8], d: 0.18, order: 'ionic' },
    { is: 'frieze', y: [14.98, 15.52], over: [-0.9, 0.6], motif: 'tendril' }, { is: 'frieze', y: [14.98, 15.52], over: [0.68, 1.43], motif: 'tendril' }, { is: 'frieze', y: [14.98, 15.52], over: [1.6, 2.42], motif: 'tendril' }, { is: 'frieze', y: [14.98, 15.52], over: [2.62, 3.3], motif: 'tendril' }, { is: 'frieze', y: [14.98, 15.52], over: [3.45, 4.9], motif: 'tendril' },
    { is: 'belt', y: [14.78, 14.96], d: 0.09 }, { is: 'belt', y: [15.7, 16.4], d: 0.32 }, { is: 'cornice', y: [18.98, 19.7], d: 0.5, under: 'none', roof: 'metal#6d7174' },
    { is: 'banner', at: [1.515], y: 13.5, z: 0.2, banner: { m: '#b8483e', w: 0.72, h: 6.1, flat: true, gap: 0.1, s: 'Globenmuseum', ink: '#33201d', way: 'up' } },
    { is: 'banner', at: [2.52], y: 13.5, z: 0.2, banner: { m: '#cfcac0', w: 0.72, h: 6.1, flat: true, gap: 0.1, s: 'Esperantomuseum', ink: '#3a3632', way: 'up' } },
    { is: 'banner', at: [0.6], y: 13.7, z: 0.15, banner: { m: '#b8483e', w: 0.72, h: 6.1, held: true, s: 'Globenmuseum', ink: '#33201d' } },
  ],
};

// ---------------------------------------------------------------- no. 19, Palais Batthyány

const mothwurf = { m: '#dddbd4', d: 0.95, drop: 0.62, valance: 0.24, s: 'Mothwurf', ink: '#3a3733' } as const, trenker = { ...mothwurf, s: 'Luis Trenker' } as const;
const N19: FrontPlan = {
  house: 'context-495', photos: ['commons:Herrengasse 19.jpg', 'commons:Batthyány Palais-Portal Herrengasse 19.JPG', 'commons:Batthyány Palais Herrengasse 19.JPG', 'commons:Palais Orsini-Rosenberg Vienna Sept. 2006 006.jpg'], shop: -1, open: true, drop: [0.45, 4.85], top: 19.2, wall: BAT.wall, trim: BAT.trim, sashes: BAT.sash,
  lines: [{ edges: [7], n: 6, pad: [BAT.pad, BAT.pad] }, { edges: [8, 9, 10, 11, 12], at: BAT.axes.map((x) => x / BAT.length), rows: { 1: { bays: { 2: null } }, 2: { head: 'gable', carved: true, frieze: 0.42, bays: { 5: { head: 'slab', carved: false }, 6: { head: 'slab', carved: false } } } } }],
  rows: [
    none,
    { y: [4.9, 7.75], w: 1.24, lo: 5.78, hi: 7.4, frame: 0.18, sill: false, sash: [2, 4], face: 'bands', course: 0.47, deep: 0.045 },
    { y: [7.75, 13.95], w: 1.26, lo: 9.24, hi: 12.2, frame: 0.18, sill: false, head: 'slab', frieze: 0.36, rise: 0.46, out: 0.34, sash: [2, 5] },
    { y: [13.95, 19.2], w: 1.26, lo: 15.0, hi: 17.1, frame: 0.16, sash: [2, 4] },
  ],
  members: [
    ...set('BatSide', 0, 0, [-1]), ...set('BatMain', 1, 0, [-1]),
    { is: 'belt', y: [7.72, 8.12], d: 0.2 }, { is: 'belt', y: [17.86, 18.0], d: 0.07 }, { is: 'cornice', y: [18.3, 19.22], d: 0.78, under: 'none', roof: 'metal#4d5a56' },
    { is: 'awning', line: 0, at: [2, 3, 4], w: 1.5, y: 3.68, z: 0.12, awning: mothwurf }, { is: 'awning', line: 1, at: [0, 1], w: 1.5, y: 3.68, z: 0.12, awning: mothwurf }, { is: 'awning', line: 1, at: [3, 4, 5, 6], w: 1.5, y: 3.68, z: 0.12, awning: trenker },
    ...set('TrautLantern', 0, 4.75, [1.5, 5.6]), ...set('TrautLantern', 1, 4.75, [0.5, 3.5, 5.5]),
  ],
};

// ---------------------------------------------------------------- no. 23, Palais Porcia

const N23: FrontPlan = {
  house: 'context-795', photos: ['commons:Herrengasse 23.jpg', 'commons:Herrengasse 23 Portal.JPG'], shop: -1, open: true, top: 13.35, wall: POR.yellow, trim: POR.trim, sashes: POR.sash,
  lines: [{ edges: [10, 11, 12, 13, 14], at: POR.axes.map((x) => x / POR.length) }],
  rows: [
    none,
    { y: [4.0, 8.62], w: 1.54, lo: 4.98, hi: 7.12, parts: 2, post: 0.1, frame: 0.2, sill: false, head: 'gable', frieze: 0.24, rise: 0.56, out: 0.36, sash: [2, 3], bays: { 3: null } },
    { y: [8.62, 13.35], w: 1.54, lo: 9.36, hi: 11.36, parts: 2, post: 0.1, frame: 0.2, sill: false, head: 'broken', frieze: 0.22, rise: 0.34, out: 0.3, sash: [2, 3] },
  ],
  members: [
    ...set('Porcia', 0, 0, [-1]),
    { is: 'cornice', y: [13.0, 13.38], d: 0.95, under: 'none', roof: 'metal#4e5355' },
  ],
};

// ---------------------------------------------------------------- no. 17, corner of the Bankgasse

const blank = (k: number[]) => Object.fromEntries(k.map((i) => [i, { hi: 10.02, frame: 0.14 }]));
const N17: FrontPlan = {
  house: 'context-531', photos: ['commons:AT-30537 ehemalige österreichische Nationalbank Herrengasse 17 01.JPG', 'commons:Haus-Herrengasse 17-01.jpg', 'commons:Wien 01 Galerie Artziwna a.jpg'], shop: -1, open: true, drop: [0.55, 6.5], top: 22, wall: BANK.wall, trim: BANK.trim, sashes: BANK.sash,
  lines: [{ edges: [25, 26, 27, 28, 29, 0], at: BANK.axes.map((x) => x / BANK.length), out: [[2.41, 5.653, BANK.out]] }, { edges: [1], at: BANK.sideAxes.map((x) => x / BANK.side), rows: { 1: { bays: {} }, 2: { bays: {} } } }],
  rows: [
    none,
    { y: [6.65, 13.1], w: 1.24, lo: 7.72, hi: 10.7, frame: 0.05, sill: false, sash: [2, 4], bays: blank([3, 4, 5]) },
    { y: [13.1, 17.3], w: 1.24, lo: 13.55, hi: 16.2, frame: 0.15, sill: false, sash: [2, 4], bays: { 3: { hi: 15.7 }, 4: { hi: 15.7 }, 5: { hi: 15.7 } } },
    { y: [17.3, 22], w: 1.14, lo: 19.62, hi: 21.2, frame: 0.14, sill: false, sash: [2, 3] },
  ],
  members: [
    ...set('Bank', 0, 0, [-1]), ...set('BankSide', 1, 0, [-1]),
    { is: 'belt', y: [6.58, 6.98], d: 0.24 }, { is: 'belt', y: [7.52, 7.7], d: 0.12 }, { is: 'belt', y: [13.08, 13.4], d: 0.18 }, { is: 'belt', y: [17.22, 17.46], d: 0.1 },
    { is: 'cornice', y: [18.3, 19.4], d: 0.62, under: 'teeth', roof: 'metal#6f7672' }, { is: 'cornice', y: [21.5, 22.02], d: 0.4, under: 'none', roof: 'metal#4e6a60' },
  ],
};

// ---------------------------------------------------------------- no. 15, corner of the Landhausgasse

const N15: FrontPlan = {
  house: 'context-506', photos: ['commons:Landhausgasse 2-IMG 9105.JPG', 'commons:Landhausgasse 2-IMG 9107.JPG'], shop: -1, open: true, top: 24.4, wall: ZIR.wall, trim: ZIR.trim, rough: ZIR.rough, sashes: ZIR.sash,
  lines: [{ edges: [12], at: ZIR.side.map((x) => x / ZIR.long), rows: { 2: { bays: { 16: { head: 'none' } } } } }, { edges: [13], at: ZIR.axes.map((x) => x / ZIR.length), rows: { 2: { bays: { 0: { head: 'none' }, 4: { head: 'none' } } } } }],
  rows: [
    none,
    { y: [7.4, 12.7], w: 1.3, lo: 8.75, hi: 11.9, frame: 0.17, face: 'rough', course: 0.44, len: 1.15, deep: 0.05, sash: [2, 3] },
    { y: [12.7, 17.75], w: 1.26, lo: 14.16, hi: 16.7, frame: 0.16, sill: false, head: 'slab', frieze: 0.24, out: 0.3, sash: [2, 3] },
    { y: [17.75, 21.0], w: 1.22, lo: 18.3, hi: 20.4, frame: 0.14, head: 'slab', frieze: 0.06, out: 0.2, sash: [2, 3] },
    { y: [21.0, 24.4], w: 1.16, lo: 21.3, hi: 22.72, frame: 0.12, sash: [2, 2] },
  ],
  members: [
    ...set('ZirkusLong', 0, 0, [-1]), ...set('Zirkus', 1, 0, [-1]),
    { is: 'belt', y: [12.66, 13.14], d: 0.32 }, { is: 'belt', y: [13.96, 14.12], d: 0.12 }, { is: 'belt', y: [22.94, 23.08], d: 0.07 },
    { is: 'cornice', y: [23.3, 24.42], d: 0.92, under: 'corbels', step: 0.78, roof: 'metal#50565a' },
  ],
};

// ---------------------------------------------------------------- no. 12, the hotel with the reliefs

const styAt = (X: readonly number[], L: number) => X.map((x) => x / L);
const N12: FrontPlan = {
  house: 'w35392543', photos: ['commons:Herrengasse 12 Ansicht 1.jpg', 'commons:Herrengasse 12 Ansicht 3.jpg', 'commons:Herrengasse 12 Ansicht 4.jpg', 'commons:Haus-Herrengasse 12-01.jpg', 'commons:Herrengasse 12 relief 01, Vienna.jpg'], shop: -1, open: true, top: 25.1, wall: STY.wall, trim: STY.trim, sashes: STY.sash,
  lines: [
    { edges: [0], at: styAt(STY.left, STY.strauch), rows: Object.fromEntries([1, 2, 3, 4, 5].map((k) => [k, { w: 1.35, bays: { 3: k > 1 && k < 5 ? null : { w: 1.0 }, 4: k > 1 && k < 5 ? null : { w: 1.0 }, 6: { w: 1.9, parts: 2, post: 0.06 } } }])) },
    { edges: [11], at: styAt(STY.axes, STY.main), rows: { 1: { at: styAt(STY.low, STY.main) } } }, { edges: [10], at: styAt(STY.right, STY.figl) }],
  rows: [
    none,
    { y: [4.1, 8.5], w: 1.02, lo: 5.6, hi: 7.35, frame: 0, sill: false, sash: [2, 2] },
    { y: [8.5, 12.7], w: 1.0, lo: 9.3, hi: 11.65, frame: 0, sash: [2, 3] },
    { y: [12.7, 16.9], w: 1.0, lo: 13.5, hi: 15.6, frame: 0, sash: [2, 3] },
    { y: [16.9, 21.2], w: 1.0, lo: 17.6, hi: 19.72, frame: 0, sash: [2, 3] },
    { y: [21.2, 25.1], w: 1.0, lo: 21.95, hi: 23.5, frame: 0, sash: [2, 2] },
  ],
  members: [
    ...set('StyLeft', 0, 0, [-1]), ...set('StyMain', 1, 0, [-1]), ...set('StyRight', 2, 0, [-1]),
    { is: 'belt', y: [8.12, 8.26], d: 0.06 }, { is: 'belt', y: [8.5, 8.94], d: 0.26 }, { is: 'belt', y: [24.3, 24.75], d: 0.2, teeth: true },
    { is: 'cornice', y: [24.75, 25.35], d: 1.9, under: 'none', roof: 'metal#8db09f' },
  ],
};

// ---------------------------------------------------------------- no. 10, Hotel Herrenhof

const hofFlags = (at: number, z: number, a: string[], b: string[]): FrontMember[] => [{ is: 'flag', at: [at - 0.045], y: 7.6, z, flag: { m: a, pole: 2.1, rise: 62, w: 1.0, h: 1.9 } }, { is: 'flag', at: [at + 0.045], y: 7.6, z, flag: { m: b, pole: 2.1, rise: 38, w: 1.0, h: 1.9 } }];
const RED = '#c43a3a', WHITE = '#e8e6e0', side10 = (edges: number[], at: number[], rows?: FrontPlan['lines'][number]['rows']) => ({ edges, at, rows });
const twin = { 1: { w: 1.3 }, 2: { w: 1.5 }, 3: { w: 1.5 }, 4: { w: 2.3, parts: 3, post: 0.16 } }, joint = { 1: { at: [] }, 2: { at: [] }, 3: { at: [] }, 4: { at: [] } };
const N10: FrontPlan = {
  house: 'r151792', photos: ['commons:Wien Herrengasse 10.jpg', 'commons:Haus-Herrengasse 10-01.jpg', 'commons:Wien 01 Herrengasse b.jpg'], shop: -1, open: true, top: 28.7, wall: HOF.wall, trim: HOF.trim, sashes: HOF.sash,
  lines: [
    { edges: [26, 25, 24, 23, 22], at: HOF.axes.map((x) => x / HOF.length), out: [[4.45, 7.59, HOF.out]], rows: { 1: { bays: { 0: { w: 1.3 }, 12: { w: 1.3 } } }, 2: { bays: { 0: { w: 1.5 }, 12: { w: 1.5 } } }, 3: { bays: { 0: { w: 1.5 }, 12: { w: 1.5 } } }, 4: { bays: { 0: { w: 2.3, parts: 3, post: 0.16 }, 12: { w: 2.3, parts: 3, post: 0.16 } } } } },
    side10([21], [3.7 / 6.47], twin), side10([20], [], joint), side10([19], [1.6 / 8.12, 0.5, 6.5 / 8.12]), side10([18], [], joint), side10([17], [2.1 / 12.16, 0.5, 10.06 / 12.16]), side10([16], [], joint), side10([15], [1.6 / 8.24, 0.5, 6.6 / 8.24]), side10([14], [], joint), side10([13], [0.5], twin),
  ],
  rows: [
    { y: [-1, 9.7], at: [], wall: HOF.marble, lines: [2, 4, 6, 8] }, 
    { y: [9.7, 14.3], w: 1.12, lo: 10.9, hi: 13.2, frame: 0.05, face: 'bands', course: 0.92, deep: 0.05, sash: [2, 3] },
    { y: [14.3, 19.4], w: 1.16, lo: 15.45, hi: 18.3, frame: 0.12, sill: true, sash: [2, 3] },
    { y: [19.4, 23.5], w: 1.16, lo: 20.15, hi: 22.5, frame: 0.12, sash: [2, 3] },
    { y: [23.5, 28.7], w: 1.12, lo: 24.2, hi: 26.6, frame: 0.12, sash: [2, 3] },
  ],
  members: [
    ...set('HofMain', 0, 0, [-1]), ...[1, 3, 5, 7, 9].flatMap((line, i) => set(`HofSide${i + 1}`, line, 0, [-1])),
    { is: 'belt', y: [9.6, 10.2], d: 0.34, m: HOF.marble }, { is: 'belt', y: [14.0, 14.42], d: 0.2 }, { is: 'belt', y: [26.75, 26.92], d: 0.08 },
    { is: 'cornice', y: [27.5, 28.72], d: 0.95, under: 'teeth', roof: 'metal#8a9296' },
    ...hofFlags(3.5, 0.12, [RED, WHITE, RED], ['#27418c']), ...hofFlags(8.55, 0.12, ['#27418c'], [RED, WHITE, RED]), ...hofFlags(0.42, 0.12, ['#c9552f'], ['#2b5a3c', WHITE, RED]), ...hofFlags(11.6, 0.12, ['#c9552f'], [RED, WHITE, RED]),
    ...[4.62, 7.44].map((k): FrontMember => ({ is: 'banner', at: [k], y: 26.2, z: 0.25, banner: { m: '#b94a38', w: 1.05, h: 10.2, flat: true, held: true, gap: 0.35, s: 'STEIGENBERGER', ink: '#e8ddd2', way: 'down' } })),
  ],
};

// ---------------------------------------------------------------- Palais Herberstein

const four = (L: number, a: number): number[] => Array.from({ length: 4 }, (_, i) => (a + (i * (L - 2 * a)) / 3) / L), step = (edge: number) => ({ edges: [edge], at: [] });
const perched = { 1: { lo: 10.66 } };
const HERS: FrontPlan = {
  house: 'w185412001', photos: ['commons:Wien Palais Herberstein 2010.jpg', 'commons:Café Griensteidl building - Michaelerplatz.jpg', 'commons:Michaelerplatz 2 building in Vienna, 2022-02-20 (1).jpg', 'commons:Wien Palais Herberstein Portal Schauflergasse2.jpg'], shop: -1, open: true, top: 27.3, wall: HER.wall, trim: HER.trim, sashes: HER.sash,
  lines: [
    { edges: [1], at: [0.5], rows: perched }, step(2), { edges: [3], at: four(12.22, 1.62) }, step(4), { edges: [5], at: [2.5 / 13.2, 0.5, 10.7 / 13.2], rows: { 1: { bays: { 1: { lo: 10.66 } } } } }, step(6), { edges: [7], at: four(12.55, 1.66) }, step(8), { edges: [9], at: [0.5], rows: perched }, step(10),
    { edges: [11, 12, 13, 14, 15, 16, 17], at: [] },
    step(18), { edges: [19, 20, 21, 22, 23], at: [0.5], rows: perched }, step(24), { edges: [25, 26, 27], at: four(13.195, 1.75) }, step(28), { edges: [29, 30, 31, 32, 33, 34, 35], at: [0.5], rows: perched },
  ],
  rows: [
    { y: [-1, 10.3], at: [], lines: [1, 3, 5, 7, 9, 11, 13, 15] },
    { y: [10.3, 16.9], w: 1.35, lo: 11.3, hi: 14.95, arch: true, frame: 0.17, sill: false },
    { y: [16.9, 21], w: 1.25, lo: 17.45, hi: 19.8, frame: 0.16, sill: false, sash: [2, 3] },
    { y: [21, 27.3], w: 1.15, lo: 22.7, hi: 24.4, frame: 0.16, sill: false, sash: [2, 2] },
  ],
  members: [
    ...['A', 'B', 'C', 'D', 'E'].flatMap((k, i) => set(`Her${k}`, i * 2, 0, [-1])), ...set('HerCorner', 10, 0, [-1]), ...['F', 'G', 'H'].flatMap((k, i) => set(`Her${k}`, 12 + i * 2, 0, [-1])),
    ...[[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [11, 12, 13, 14, 15, 16]].flatMap((line): FrontMember[] => [
      { is: 'belt', y: [10.28, 10.64], d: 0.26, line }, { is: 'belt', y: [20.7, 21.56], d: 0.4, line }, { is: 'belt', y: [25.66, 25.9], d: 0.14, line },
      { is: 'cornice', y: [26.3, 27.4], d: 1.0, under: 'blocks', step: 0.82, roof: HER.roof, line },
    ]),
    { is: 'flag', line: 8, at: [0.78], y: 11.6, z: 0.3, flag: { m: ['#c0303c'], pole: 4.6, rise: 84, w: 2.6, h: 0.9, s: 'VICTORINOX', ink: '#efe9e4' } },
  ],
};

// ---------------------------------------------------------------- Freyung 1, Palais Hardegg

const N1: FrontPlan = {
  house: 'context-473', photos: ['commons:Palais Hardegg- Freyung 1.JPG', 'commons:Wien-Innenstadt, Palais Hardegg.JPG'], shop: -1, open: true, top: 24.9, wall: HAR.wall, trim: HAR.trim, rough: HAR.rough, sashes: HAR.sash,
  lines: [{ edges: [6], at: hardeggSide.map((x) => x / HAR.side), rows: { 1: { bays: {} }, 2: { bays: {} }, 3: { bays: {} }, 4: { bays: {} } } }, { edges: [7], at: HAR.axes.map((x) => x / HAR.length) }],
  rows: [
    none,
    { y: [5.95, 11.75], w: 1.42, lo: 7.4, hi: 10.1, frame: 0.24, sill: false, head: 'slab', frieze: 0.42, out: 0.34, sash: [2, 3], face: 'joints', course: 0.5, len: 1.5, bays: { 4: { w: 2.6, head: 'none', sash: [4, 3] }, 0: { head: 'none' }, 8: { head: 'none' } } },
    { y: [11.75, 16.6], w: 1.36, lo: 12.5, hi: 14.75, frame: 0.26, sill: false, head: 'slab', frieze: 0.26, out: 0.3, sash: [2, 3], face: 'joints', course: 0.5, len: 1.5, bays: { 4: { w: 3.0, parts: 2, post: 0.36, sash: undefined, lo: 12.75 } } },
    { y: [16.6, 19.95], w: 1.3, lo: 17.2, hi: 18.9, frame: 0.24, sill: false, head: 'slab', frieze: 0.16, out: 0.22, sash: [2, 2], face: 'joints', course: 0.5, len: 1.5, bays: { 4: { w: 2.9, parts: 2, post: 0.36, sash: undefined } } },
    { y: [19.95, 24.9], w: 1.24, lo: 20.35, hi: 21.95, frame: 0.2, sill: false, head: 'segment', frieze: 0.04, rise: 0.2, out: 0.2, sash: [2, 2], face: 'joints', course: 0.5, len: 1.5, bays: { 4: { w: 2.8, parts: 2, post: 0.36, sash: undefined } } },
  ],
  members: [
    ...set('HarSide', 0, 0, [-1]), ...set('HarMain', 1, 0, [-1]), { is: 'belt', y: [5.92, 6.24], d: 0.3 }, { is: 'belt', y: [6.96, 7.16], d: 0.18 }, { is: 'belt', y: [11.72, 11.86], d: 0.1 }, { is: 'belt', y: [12.04, 12.2], d: 0.16 }, { is: 'belt', y: [16.5, 17.0], d: 0.26, teeth: true }, { is: 'belt', y: [22.98, 23.08], d: 0.08 },
    { is: 'cornice', y: [23.5, 24.95], d: 1.0, under: 'corbels', step: 0.56, roof: 'metal#6d7470' },
  ],
};

// ---------------------------------------------------------------- Teinfaltstraße 1, two records

const teiRows: FrontPlan['rows'] = [
  none,
  { y: [6.4, 11.4], w: 1.42, lo: 6.95, hi: 9.45, frame: 0.17, sill: false, sash: [2, 0] },
  { y: [11.4, 16.4], w: 1.22, lo: 11.65, hi: 14.0, frame: 0.17, sill: false, sash: [2, 0] },
  { y: [16.4, 22.7], w: 1.16, lo: 16.95, hi: 18.95, frame: 0.17, sill: false, sash: [2, 0] },
];
const teiMembers: FrontMember[] = [{ is: 'belt', y: [5.95, 6.42], d: 0.32 }, { is: 'belt', y: [14.78, 14.9], d: 0.1 }, { is: 'belt', y: [15.8, 16.45], d: 0.42 }, { is: 'belt', y: [21.05, 21.3], d: 0.14 }];
const teinfalt = { photos: ['commons:Teinfaltstrasse 1.jpg'], shop: -1, open: true, top: 22.7, wall: TEI.wall, trim: TEI.trim, sashes: TEI.sash, rows: teiRows };
const TEI1: FrontPlan = { house: 'context-800', ...teinfalt, lines: [{ edges: [11], at: TEI.axes.map((x) => x / TEI.length) }], members: [...set('TeiMain', 0, 0, [-1]), ...teiMembers] };
const TEI2: FrontPlan = { house: 'context-811', ...teinfalt, lines: [{ edges: [3], at: [1.7 / TEI.corner] }, { edges: [0], at: [] }, { edges: [1], at: [2.1 / TEI.side, 5.6 / TEI.side] }], members: [...set('TeiCorner', 0, 0, [-1]), ...set('TeiRound', 1, 0, [-1]), ...set('TeiSide', 2, 0, [-1]), ...teiMembers, { is: 'cornice', y: [22.3, 22.82], d: 1.0, under: 'none', roof: 'metal#7a7468' }] };

// ---------------------------------------------------------------- Freyung 8

const N8: FrontPlan = {
  house: 'context-883', atticTrim: [0, 1], photos: ['commons:Wien-Innere Stadt - Verfassungsgerichtshof und Kunstforum.jpg', 'commons:Freyung8.JPG', 'commons:BA-CA Kunstforum, ehem. Österr. Creditanstalt für Handel und Gewerbe (90738) stitch IMG 5152 - IMG 5157.jpg', 'commons:Creditanstalt (Freyung 8), Vienna, 2019.jpg', 'commons:Freyung Banks.jpg'], shop: -1, open: true, top: 26.3, wall: KUF.wall, trim: KUF.trim, sashes: KUF.sash,
  lines: [
    { edges: Array.from({ length: 46 }, (_, i) => i), at: KUF.axes.map((x) => x / KUF.length), rows: { 1: { bays: { 0: { w: 1.6, hi: 13.0 }, 6: { w: 1.6, hi: 13.0 } } }, 2: { bays: { 0: { w: 3.9, parts: 3, post: 0.36, sash: undefined, frame: 0.2 }, 6: { w: 3.9, parts: 3, post: 0.36, sash: undefined, frame: 0.2 } } }, 3: { bays: { 0: { w: 3.7, parts: 3, post: 0.34, sash: undefined }, 6: { w: 3.7, parts: 3, post: 0.34, sash: undefined } } } } },
    { edges: [46, 47], at: KUF.artAxes.map((x) => x / KUF.art) }, { edges: [48], at: KUF.lowAxes.map((x) => x / KUF.low) },
  ],
  rows: [
    none,
    { y: [7.5, 14.3], w: 1.35, lo: 9.8, hi: 12.8, arch: true, frame: 0, sill: false, sash: [2, 4], face: 'joints', course: 0.6, len: 1.6 },
    { y: [14.3, 18.7], w: 1.24, lo: 15.05, hi: 17.1, frame: 0, sill: false, sash: [2, 3], face: 'joints', course: 0.6, len: 1.6 },
    { y: [18.7, 22.2], w: 1.2, lo: 19.3, hi: 21.0, frame: 0.2, sill: false, sash: [2, 3], face: 'joints', course: 0.6, len: 1.6 },
    { y: [22.2, 26.3], w: 1.1, lo: 22.85, hi: 23.95, frame: 0.1, sill: false, sash: [2, 1] },
  ],
  members: [
    ...set('KufMain', 0, 0, [-1]), ...set('KufArt', 1, 0, [-1]), ...set('KufLow', 2, 0, [-1]), { is: 'belt', y: [18.6, 18.86], d: 0.2 }, { is: 'belt', y: [22.14, 22.42], d: 0.18 },
    { is: 'cornice', y: [24.98, 26.3], d: 1.5, under: 'none', roof: 'metal#5f5b55' },
    ...[0.5, 6.4].map((k): FrontMember => ({ is: 'banner', line: 1, at: [k], y: 17.9, z: 0.2, banner: { m: '#e3e2e6', w: 1.35, h: 8, held: true, s: 'Kunstforum Wien', ink: '#2c2b2e', way: 'down' } })),
  ],
};

export const fronts: FrontPlan[] = [N21, N13, N11, N9, N5, N19, N23, N17, N15, N12, N10, HERS, N1, TEI1, TEI2, N8];
export const pieces: Pieces = { ...own.trauttmansdorff, ...land, ...gov, ...palais, ...barock, ...ecken, ...hotels, ...herberstein, ...freyung };

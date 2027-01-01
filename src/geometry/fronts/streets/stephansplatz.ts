import type { Win } from '../../heroes/iconicKit';
import { spot, type FrontMember, type FrontPlan, type FrontRow, type Pieces } from '../plan';
import { all } from './laneKit';
import {
  arcade, becherPaint, becherTurret, blinds, cafe, churArms, churBase, churPortal, consoles, curled, drawn, paintedDrum, dormers, fields, glassBox, glassSlope, goblet, joinSeam, lanterns, lozengeFields, marbleBase, marbles, mast, ordenHall,
  ordenSkirt, portal, redAttic, seams, shared, slate, strips, terrace,
} from './stephansplatzPieces';

/**
 * The houses on Stephansplatz and Stock-im-Eisen-Platz, read off photographs storey by storey; see ../README.md. Heights are fitted to the
 * eaves of the roof model, places of windows to the length of each front. `photos`: `commons:` Wikimedia Commons, `pmx:` Panoramax.
 */

const pieces: Pieces = { ...shared };
/** metres from the left end of a front `long` metres long, as shares of it */
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);

// ---------------------------------------------------------------- north-east

const X6 = [2.27, 5.82, 9.37, 13.5, 17.05, 20.6, 24.15, 27.7, 31.25, 34.8, 38.35, 41.9, 46.05, 49.6, 53.15], L6 = 55.9, A6 = shares(L6, X6);
const k6 = (x: number) => spot(A6, x / L6);
const wing6 = (o: NonNullable<FrontRow['bays']>[string]) => Object.fromEntries([0, 1, 2, 12, 13, 14].map((k) => [k, o]));
/** Stephansplatz 6, Zwettlhof: pale grey, nine axes between pilasters with cut joints, a plain wing of three at either side */
const N6: FrontPlan = {
  house: 'r1541661', photos: ['commons:Zwettlerhof Wien Stephansplatz 6.jpg', 'pmx:73495463-4da2-4f28-8cf6-aa35e8cbb48c', 'pmx:160fa1c0-e3ad-4a13-aff6-0f223f9e4b54'],
  shop: 5.75, bare: [3, 4, 5], top: 25.2, wall: '#cac9c5', trim: '#b8b6b0', rough: '#aba9a3', sashes: 'sash#eeeeea',
  lines: [{ edges: [3, 4, 5], at: A6, out: [[k6(11.4), k6(44.0), 0.12]] }],
  rows: [
    { y: [5.75, 10.6], w: 1.3, lo: 6.95, hi: 9.4, head: 'slab', frieze: 0.1, out: 0.3, posts: 'pilasters', frame: 0.24, apron: 'carved', bays: wing6({ posts: undefined, frame: 0.24, apron: undefined, frieze: 0.02 }) },
    { y: [10.6, 14.6], w: 1.3, lo: 11.15, hi: 13.5, head: 'slab', frieze: 0.1, out: 0.3, posts: 'pilasters', frame: 0.24, apron: 'panel', bays: wing6({ posts: undefined, frame: 0.24, apron: undefined, frieze: 0.02 }) },
    { y: [14.6, 19.0], w: 1.3, lo: 15.1, hi: 17.2, head: 'gable', frieze: 0.08, rise: 0.3, out: 0.3, posts: 'pilasters', frame: 0.24, apron: 'panel', bays: wing6({ posts: undefined, frame: 0.24, apron: undefined, head: 'slab', frieze: 0.02 }) },
    { y: [19.0, 22.0], w: 1.25, lo: 19.5, hi: 21.1, head: 'slab', frieze: 0, out: 0.14, frame: 0.16 },
    { y: [22.0, 25.1], w: 1.25, lo: 22.35, hi: 24.0, frame: 0.14, sash: [2, 3] },
  ],
  members: [
    { is: 'belt', y: [5.72, 5.95], d: 0.2 }, { is: 'belt', y: [19.0, 19.24], d: 0.15 }, { is: 'belt', y: [22.0, 22.24], d: 0.15 },
    { is: 'cornice', y: [24.35, 25.2], d: 0.62, under: 'none' },
    { is: 'piece', name: 'stephansplatzSeams6', at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzArcade6', at: -1, y: 0 },
    { is: 'awning', at: [2], w: 2.2, y: 3.36, z: 0.46, awning: { m: '#2b2b2d', d: 1.15, valance: 0.22 } }, { is: 'awning', at: [6], w: 2.2, y: 3.36, z: 0.46, awning: { m: '#a5a6a4', d: 1.05, valance: 0.24, s: 'LUXARDO', ink: '#55575a' } },
    // it hangs from a mast on the island within the ramp of the garage
    { is: 'piece', name: 'stephansplatzMast6', at: -1, y: 0 }, { is: 'banner', at: [k6(34.08)], y: 8.72, z: 10.86, banner: { m: '#aaa9b8', w: 0.98, h: 5.3, gap: 0.02, flat: true, s: 'DOM MUSEUM WIEN', ink: '#3b3a55', way: 'down' } },
  ],
};
pieces.stephansplatzSeams6 = (p, at) => N6.rows.slice(0, 4).forEach((r) => {
  const wins = X6.map((x): Win => ({ x, w: r.w! + 1.0, lo: r.lo! - 0.35, hi: r.hi! + 0.75 }));
  seams(32.4, r.y[0] + 0.25, r.y[1], 0.56, 1.9, '#a3a19a', wins, 0.12)(p, { ...at, x0: 11.5 });
});

pieces.stephansplatzMast6 = mast(33.5, 11.0, 9, 1.12);
pieces.stephansplatzArcade6 = arcade(L6, X6, { 3: 'KECKSILBER', 4: 'SEIDENSTICKER', 5: 'VINOTHEK', 6: 'LUXARDO', 11: 'Kunst und Kirche', 12: 'Kunst und Kirche', 13: 'Kunst und Kirche', 14: 'Kunst und Kirche' });

const L5 = 47.1, A5 = Array.from({ length: 13 }, (_, i) => (2.55 + i * 3.46) / L5);
/** Stephansplatz 5, Domherrenhof: cream, sunk fields with a frieze on the first floor, gables on brackets above, a cornice on long consoles */
const N5: FrontPlan = {
  house: 'r2253273', photos: ['commons:Domherrenhof Stephansplatz 5.jpg', 'pmx:48691700-5aec-4820-84f9-621ce2f3041a', 'pmx:2f3f7ec5-a072-41f1-b973-c19f066d300f'],
  // no shops where the two gates stand
  shop: 4.7, top: 23.4, bare: [[1, 14.6, 16.33], [0, 0, 1.85], [0, 12.1, 15.7]], wall: '#d5d1c6', trim: '#c5c0b4', rough: '#bcb7ab', sashes: 'sash#efefec',
  lines: [{ edges: [2], n: 7, pad: [3.05, 3.05] }, { edges: [1, 0], at: A5 }],
  rows: [
    { y: [4.7, 9.0], w: 1.16, lo: 5.3, hi: 7.75, frame: 0.14, face: 'joints', course: 0.44, len: 0 },
    { y: [9.0, 13.9], w: 1.16, lo: 9.95, hi: 12.55, head: 'gable', frieze: 0.24, rise: 0.36, out: 0.42, frame: 0.17 },
    { y: [13.9, 17.8], w: 1.16, lo: 14.45, hi: 16.75, head: 'slab', frieze: 0.06, out: 0.24, frame: 0.17 },
    { y: [17.8, 23.3], w: 1.12, lo: 18.55, hi: 20.1, head: 'slab', frieze: 0.02, out: 0.16, frame: 0.19 },
  ],
  members: [
    { is: 'belt', y: [4.55, 4.8], d: 0.12 },
    { is: 'belt', y: [8.85, 9.35], d: 0.42 },
    { is: 'pilaster', line: 0, at: [-0.72, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.72], w: 0.92, y: [4.85, 8.8], d: 0.07, order: 'panel' },
    { is: 'pilaster', line: 1, at: [-0.66, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5, 12.7], w: 0.92, y: [4.85, 8.8], d: 0.07, order: 'panel' },
    { is: 'cornice', y: [20.95, 23.4], d: 1.15, under: 'corbels', step: 0.94, roof: 'metal#7f8b90' },
    { is: 'piece', name: 'stephansplatzPortal5', line: 1, at: 4, y: 0 }, { is: 'piece', name: 'stephansplatzPortal5', line: 1, at: 8, y: 0 },
  ],
};
N5.members.push(...[0, 1].flatMap((line): FrontMember[] => Array.from({ length: line ? 13 : 7 }, (_, k): FrontMember => ({ is: 'frieze', line, over: [k - 0.27, k + 0.27], y: [8.05, 8.5], motif: 'tendril' }))));
pieces.stephansplatzPortal5 = portal(1.72, 4.62, 'sandstone#d5c5ad', 'sash#6a4632');

// ---------------------------------------------------------------- west

const A9 = [0.116, 0.222, 0.384, 0.483, 0.582, 0.738, 0.832];
const tall = (o: { lo: number }) => Object.fromEntries([2, 3, 4].map((k) => [k, o]));
/** Stephansplatz 9, Hotel am Stephansplatz: smooth yellow plaster, pairs of windows beside three tall ones, wide panes in grey stone below, a storey of glass on the roof */
const N9: FrontPlan = {
  house: 'r1527377', photos: ['commons:Stephansplatz 10 and 9, Vienna.jpg'], shop: 4.2, top: 26.6, base: '#8f918f', wall: '#cbba8f', trim: '#77786f', sashes: 'sash#565a54',
  lines: [{ edges: [5, 6], at: A9 }],
  rows: [
    { y: [4.2, 7.35], at: [0.175, 0.49, 0.79], w: 3.6, lo: 4.65, hi: 7.0, parts: 2, post: 0.1, frame: 0.12, sill: false, wall: '#9a9b99', trim: 'sash#4b4f50', sashes: 'sash#3b3f40', bays: { 1: { w: 5.4, parts: 3 } } },
    { y: [7.35, 11.4], w: 1.06, lo: 8.85, hi: 10.75, frame: 0.09, sill: false, sash: [2, 0], bays: tall({ lo: 8.2 }) },
    { y: [11.4, 15.4], w: 1.06, lo: 12.8, hi: 14.7, frame: 0.09, sill: false, sash: [2, 0], bays: tall({ lo: 12.1 }) },
    { y: [15.4, 19.3], w: 1.06, lo: 16.75, hi: 18.65, frame: 0.09, sill: false, sash: [2, 0], bays: tall({ lo: 16.05 }) },
    { y: [19.3, 24.0], w: 1.06, lo: 20.65, hi: 22.55, frame: 0.09, sill: false, sash: [2, 0], bays: tall({ lo: 19.95 }) },
  ],
  members: [
    { is: 'belt', y: [7.25, 7.42], d: 0.06, m: '#8a8b89' },
    { is: 'text', s: 'HOTEL AM STEPHANSPLATZ', at: 3, y: 7.65, h: 0.5, m: 'sash#4a3a30', z: 0.1 },
    { is: 'cornice', y: [23.85, 24.5], d: 0.85, under: 'none', m: '#c3beb0', roof: 'metal#8b9290' },
    { is: 'piece', name: 'stephansplatzHotelTop', at: -1, y: 0 },
    { is: 'piece', name: 'stephansplatzPanes9', at: -1, y: 0 },
  ],
};
// panes before the lower part of the tall windows, sign bands under the wide ones
pieces.stephansplatzPanes9 = (p) => {
  for (const r of N9.rows.slice(1)) for (const k of [2, 3, 4]) { const x = A9[k] * 20.2, lo = r.bays![k]!.lo!; p.quad('sky#8aa09a', [x - 0.52, lo + 0.05, -0.06], [x + 0.52, lo + 0.05, -0.06], [x + 0.52, lo + 0.95, -0.06], [x - 0.52, lo + 0.95, -0.06]); p.box('sash#565a54', x - 0.52, x + 0.52, lo + 0.93, lo + 0.98, -0.08, -0.03); }
  for (const [t, w] of [[0.175, 3.8], [0.49, 5.7], [0.79, 3.6]]) { p.box('metal#4b5052', t * 20.2 - w / 2, t * 20.2 + w / 2, 4.22, 4.62, 0, 0.16, true); p.text('sash#e3e2dc', 'CAFE BAR ARAGALL', t * 20.2, 4.33, 0.18, 0.16, 0.01); }
};

const [L11, L10] = [7.9, 21.6];
const X10 = [0.89, 2.89, 4.89, 8.03, 10.26, 14.23, 16.29, 18.26, 20.27];
const A10 = shares(L10, X10);
const floors = [[8.75, 10.65, 8.2], [12.75, 14.55, 12.05], [16.7, 18.45, 15.95], [20.55, 22.35, 19.95]];
/** Stephansplatz 11 and 10: slabs of pale stone with a box of glass on the corner, beside it a narrow house of black slabs */
const N11: FrontPlan = {
  house: 'w110546361', photos: ['commons:Stephansplatz 10 and 9, Vienna.jpg'], shop: 4.2, top: 31.0, base: '#9d9891', wall: '#c1bbb4', trim: '#b9b3ac', sashes: 'sash#6a6c6c',
  lines: [{ edges: [15], at: shares(L11, [3.67, 5.67]), rows: { 0: { at: [4.5 / L11], w: 3.6, parts: 3 }, 4: { y: [19.2, 23.3] } } }, { edges: [14], at: [], rows: { 0: null, 4: { y: [19.19, 23.3] } } }, { edges: [13], at: A10 }],
  rows: [
    { y: [4.2, 7.4], at: shares(L10, [2.92, 9.42, 14.37, 17.2, 20.0]), w: 5.2, lo: 4.4, hi: 7.05, parts: 4, post: 0.08, frame: 0.07, sill: false, wall: '#a79f94', trim: 'sash#3d4042', sashes: 'sash#33373a', bays: { 1: { w: 4.1, parts: 3 }, 2: { w: 1.95, parts: 2 }, 3: { w: 2.5, parts: 2 }, 4: { w: 1.95, parts: 2 } } },
    ...floors.map(([lo, hi, low], i): FrontRow => ({
      y: [i ? 7.4 + i * 3.93 : 7.4, i < 3 ? 7.4 + (i + 1) * 3.93 : 24.3], w: 1.22, lo, hi, frame: 0, sill: false, sash: [2, 0], face: 'joints', course: 0.98, len: 1.95,
      bays: Object.fromEntries([0, 1, 2, 5, 6, 7, 8].map((k) => [k, { lo: low, ...(k > 4 ? { w: 1.28 } : {}) }])),
    })),
  ],
  members: [
    { is: 'belt', y: [7.3, 7.42], d: 0.05, m: '#b5ada2' },
    { is: 'piece', name: 'stephansplatzBlindsA', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzBlindsB', line: 2, at: -1, y: 0 },
    { is: 'piece', name: 'stephansplatzGlassA', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzGlassB', line: 2, at: -1, y: 0 },
    { is: 'piece', name: 'stephansplatzAttic11', line: 2, at: -1, y: 0 },
    { is: 'piece', name: 'stephansplatzSlate', line: 2, at: -1, y: 0 },
  ],
};
// the first line has two axes only, low windows both
N11.lines[0].rows![1] = { bays: {} }; N11.lines[0].rows![2] = { bays: {} }; N11.lines[0].rows![3] = { bays: {} };
N11.lines[0].rows![4] = { y: [19.19, 23.3], bays: {} };
pieces.stephansplatzBlindsA = blinds(floors.flatMap(([lo, hi]) => [3.67, 5.67].map((x): [number, number, number, number] => [x, 1.22, lo, hi])), 'metal#86888a');
pieces.stephansplatzBlindsB = blinds(floors.flatMap(([lo, hi, low]) => X10.map((x, k): [number, number, number, number] => [x, 1.2, k < 3 || k > 4 ? low : lo, hi])), 'metal#808285');
const railsB: Pieces[string] = (p) => { for (const [, , low] of floors) for (const x of X10.slice(0, 3)) p.railing('metal#a5a7a6', x - 0.58, x + 0.58, low + 0.03, 1.0, -0.05, 0.1, 0.02); };
pieces.stephansplatzGlassA = glassBox(L11, 23.35, [2.15, 4.3, 6.4]);
pieces.stephansplatzGlassB = (p, at) => { railsB(p, at); glassBox(4.25, 24.3, [2.1], 0)(p, at); };
pieces.stephansplatzSlate = slate(12.84, L10, X10.slice(5), floors.map(([, hi, low]) => [low, hi]));

/** Karl-Innitzer-Hof, two office houses of 1950: a base of stone slabs with a row of wide windows, stone frames in smooth plaster, a flat eave */
const innitzer = (house: string, wall: string, lines: FrontPlan['lines'], low: Partial<FrontRow>, members: FrontMember[]): FrontPlan => ({
  house, photos: ['commons:Kardinal-Innitzer-Hof 04, Vienna.jpg', 'commons:Brandstätte 02.JPG', 'stephansplatz/furn-7.jpg'], shop: 4.4, top: 25.4, base: '#c3beb3', wall, trim: '#9d978b', rough: '#b3ada1', sashes: 'sash#e9e9e4',
  lines,
  rows: [
    { y: [4.4, 8.0], w: 2.7, lo: 4.95, hi: 7.1, parts: 2, post: 0.12, frame: 0.12, sill: true, wall: '#c3beb3', trim: '#a39d91', sashes: 'sash#c9c8c1', face: 'joints', course: 0.9, len: 1.5, rough: '#aaa599', ...low },
    ...[[8.8, 11.05], [12.55, 14.85], [16.25, 18.7], [19.95, 22.5]].map(([lo, hi], i): FrontRow => ({ y: [i ? 8.0 + i * 3.75 : 8.0, i < 3 ? 8.0 + (i + 1) * 3.75 : 24.5], w: 1.4, lo, hi, frame: 0.13, sill: true, sash: [2, 2] })),
  ],
  members: [{ is: 'belt', y: [7.95, 8.25], d: 0.2, m: '#9f998d' }, { is: 'cornice', y: [24.45, 25.4], d: 1.0, under: 'none', m: wall === '#dddbd4' ? '#cfccc3' : '#b7b0a5', roof: 'metal#7d8488' }, ...members],
});
const N8A = innitzer('w93793263', '#dddbd4', [{ edges: [4, 5, 6], n: 7, pad: [2.4, 4.1] }, { edges: [7, 8], n: 5, pad: [3.2, 1.85] }], {}, [
  { is: 'piece', name: 'stephansplatzMosaic', line: 1, at: 4.86, y: 12.85 },
]);
const N8 = innitzer('w185832580', '#c2bbb0', [{ edges: [0], n: 5, pad: [1.75, 3.15] }, { edges: [1], n: 8, pad: [1.85, 1.85], rows: { 0: { at: undefined, w: 2.3, lo: 4.6, hi: 7.5, bays: {} } } }], { at: [0.27, 0.62, 0.86], bays: { 0: { w: 7.6, parts: 4, lo: 4.6, hi: 7.5 }, 1: { w: 2.5, lo: 4.6, hi: 7.5 }, 2: { w: 2.5, lo: 4.6, hi: 7.5 } } }, [{ is: 'piece', name: 'stephansplatzSeam8', at: -1, y: 0 }]);
// the records leave 0.28 m between the two houses
pieces.stephansplatzSeam8 = joinSeam(0.28);

// ---------------------------------------------------------------- south

const [LC, LM, LA] = [22.05, 9.28, 22.36];
const XC = [2.33, 5.68, 9.14, 13.1, 17.05, 21.0], XM = [2.69, 6.31], XA = [1.3, 5.0, 8.85, 12.5, 15.95, 19.45], X1 = [0.76];
const curls = (xs: number[]) => curled(xs.flatMap((x): Array<[number, number]> => [[x, 9.2], [x, 14.05], [x, 18.2]]), 0.68, '#9b968d');
const churRows: FrontRow[] = [
  { y: [7.66, 13.35], w: 1.15, lo: 9.2, hi: 11.5, frame: 0.17, head: 'slab', frieze: 0.62, out: 0.34, sash: [2, 3] },
  { y: [13.35, 17.7], w: 1.15, lo: 14.05, hi: 16.15, frame: 0.17, head: 'slab', frieze: 0.5, out: 0.3, sash: [2, 3] },
  { y: [17.7, 21.4], w: 1.12, lo: 18.2, hi: 20.1, frame: 0.2, sash: [2, 3] },
  { y: [21.4, 25.0], w: 1.1, lo: 21.95, hi: 23.7, frame: 0.1, sill: false, sash: [2, 3] },
];
const churMembers: FrontMember[] = [
  { is: 'belt', y: [7.6, 8.02], d: 0.46 }, { is: 'belt', y: [21.35, 21.65], d: 0.16 },
  { is: 'cornice', y: [24.5, 25.4], d: 0.62, under: 'blocks', step: 0.52, m: '#a5a097', roof: 'metal#4f5a55' },
];
const churhaus = { wall: '#aba69e', trim: '#9b968d', sashes: 'sash#e9e8e2', top: 25.4 };
/** Stephansplatz 3, the eastern part of the Churhaus with its middle; no shops on the square: its base stands before them. On Churhausgasse shops under a plain wall */
const N3: FrontPlan = {
  house: 'w185196003', photos: ['commons:Curhaus Wien.jpg', 'commons:Wien-Innenstadt, das erzbischöfliche Churhaus.JPG'], shop: 4.3, ...churhaus,
  lines: [
    { edges: [8], n: 10, pad: [3.3, 3.3] },
    { edges: [7, 6, 5, 4, 3, 2], at: shares(LC, XC), rows: { 0: null } },
    { edges: [1], at: [], rows: { 0: null, 1: null, 2: null, 3: null, 4: null } },
    { edges: [0], at: shares(LM, XM), rows: { 0: null, 1: { bays: { 0: { head: 'segment', carved: true, frieze: 0.2, rise: 0.5 }, 1: { head: 'none' } } } } },
  ],
  rows: [{ y: [4.3, 7.66], w: 1.1, lo: 4.5, hi: 6.1, frame: 0.12, sash: [2, 3], face: 'bands', course: 0.56, rough: '#aba69e' }, ...churRows],
  members: [
    ...churMembers,
    { is: 'pilaster', line: 3, at: [spot(shares(LM, XM), 0.62 / LM), 0.5, spot(shares(LM, XM), 8.05 / LM)], w: 0.95, y: [8.0, 21.3], d: 0.1, order: 'plain' },
    { is: 'pilaster', line: 3, at: [spot(shares(LM, XM), 0.62 / LM), 0.5, spot(shares(LM, XM), 8.05 / LM)], w: 0.95, y: [21.66, 24.4], d: 0.08, order: 'plain' },
    { is: 'piece', name: 'stephansplatzBase3', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzBase3m', line: 3, at: -1, y: 0 },
    { is: 'piece', name: 'stephansplatzPortalChur', line: 1, at: 4, y: 0 },
    { is: 'piece', name: 'stephansplatzArms', line: 3, at: 1, y: 11.85 },
    { is: 'piece', name: 'stephansplatzCurls3s', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzCurls3', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzCurls3m', line: 3, at: -1, y: 0 },
    { is: 'piece', name: 'stephansplatzDormers3', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzDormers3m', line: 3, at: -1, y: 0 },
  ],
};
pieces.stephansplatzBase3 = churBase(LC, XC, [XC[4]]);
pieces.stephansplatzBase3m = churBase(LM, XM, [], [1.0, 4.35, 7.95]);
pieces.stephansplatzPortalChur = churPortal;
pieces.stephansplatzArms = churArms;
pieces.stephansplatzCurls3s = curls(Array.from({ length: 10 }, (_, i) => 3.3 + (i * (35.1 - 6.6)) / 9));
pieces.stephansplatzCurls3 = curls(XC);
pieces.stephansplatzCurls3m = curls(XM);
const COPPER = 'metal#5f8272';
pieces.stephansplatzDormers3 = dormers([...[5.2, 9.0, 12.8, 16.9, 21.0].map((x): [number, number] => [x, 26.2]), [11.6, 29.3], [19.0, 29.3]], 1.0, 2.6, COPPER);
pieces.stephansplatzDormers3m = dormers([[3.2, 26.2], [7.0, 26.2], [5.0, 29.3]], 1.0, 2.6, COPPER);
/** Stephansplatz 3A, the western part of the Churhaus */
const N3A: FrontPlan = {
  house: 'w185195991', photos: N3.photos, shop: 2.9, ...churhaus,
  lines: [
    { edges: [9], at: shares(3.51, X1), rows: { 0: null, 1: { bays: { 0: { head: 'segment', carved: true, frieze: 0.2, rise: 0.5 } } } } },
    { edges: [8], at: [], rows: { 0: null, 1: null, 2: null, 3: null, 4: null } },
    { edges: [7, 6, 5, 4, 3, 2, 1], at: shares(LA, XA), rows: { 0: null } },
  ],
  rows: [{ y: [2.9, 7.66] }, ...churRows],
  members: [
    ...churMembers,
    { is: 'wall', line: 0, over: [-1, 1], y: [25.0, 25.42], d: -0.3, back: 1.7, m: 'metal#6b4038' }, { is: 'wall', line: 2, over: [-1, 6], y: [25.0, 25.42], d: -0.3, back: 1.7, m: 'metal#6b4038' },
    { is: 'pilaster', line: 0, at: [spot(shares(3.51, X1), 2.65 / 3.51)], w: 0.95, y: [8.0, 21.3], d: 0.1, order: 'plain' },
    { is: 'pilaster', line: 0, at: [spot(shares(3.51, X1), 2.65 / 3.51)], w: 0.95, y: [21.66, 24.4], d: 0.08, order: 'plain' },
    { is: 'piece', name: 'stephansplatzBase3w', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzBase3A', line: 2, at: -1, y: 0 },
    { is: 'piece', name: 'stephansplatzPortalChur', line: 2, at: 1, y: 0 },
    { is: 'piece', name: 'stephansplatzCurls3w', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzCurls3A', line: 2, at: -1, y: 0 },
    { is: 'piece', name: 'stephansplatzDormers3A', line: 2, at: -1, y: 0 },
  ],
};
pieces.stephansplatzBase3w = churBase(3.51, X1, [], [2.5]);
pieces.stephansplatzBase3A = churBase(LA, XA, [XA[1]]);
pieces.stephansplatzCurls3w = curls(X1);
pieces.stephansplatzCurls3A = curls(XA);
pieces.stephansplatzDormers3A = dormers([...[1.7, 5.4, 9.1, 12.8, 16.4].map((x): [number, number] => [x, 26.1]), [6.4, 29.3], [13.4, 29.3]], 1.6, 3.4, 'metal#6b4038');

const [LO, LP, LQ] = [26.8, 22.5, 31.1];
const XO = [3.1, 7.0, 10.95, 14.65, 18.5, 22.6];
const twin = (o: Partial<FrontRow> = {}): FrontRow['bays'] => ({ 0: { w: 2.4, parts: 2, post: 0.18, ...o } });
/** Stephansplatz 4, house of the Teutonic Order: low and cream, dark green windows; beside Stephansplatz 5 a hall behind pilasters with masks and swags */
const N4: FrontPlan = {
  house: 'r20567', photos: ['pmx:2f3f7ec5-a072-41f1-b973-c19f066d300f', 'pmx:48691700-5aec-4820-84f9-621ce2f3041a', 'commons:Stephansplatz 4.jpg'],
  shop: 3.3, top: 18.6, bare: [12, 11], wall: '#d8d5cc', trim: '#c7c3b8', rough: '#c7c3b8', sashes: 'sash#2f4a45',
  lines: [{ edges: [12, 11], at: shares(LO, XO), rows: { 0: null } }],
  rows: [
    { y: [3.3, 7.05], w: 1.12, lo: 3.85, hi: 5.45, frame: 0.12, sash: [2, 2], bays: twin() },
    { y: [7.05, 10.75], w: 1.1, lo: 7.85, hi: 9.4, frame: 0.12, head: 'slab', frieze: 0.46, out: 0.22, sash: [2, 2], bays: twin() },
    { y: [10.75, 14.4], w: 1.1, lo: 11.65, hi: 13.2, frame: 0.12, head: 'slab', frieze: 0.22, out: 0.22, sash: [2, 2], bays: twin() },
    { y: [14.4, 18.5], w: 1.1, lo: 15.25, hi: 16.95, frame: 0.12, sash: [2, 2], bays: twin() },
  ],
  members: [
    { is: 'cornice', y: [17.75, 18.6], d: 0.5, under: 'none', roof: 'metal#7d2f2c' },
    { is: 'piece', name: 'stephansplatzHall4', at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzSkirt4', at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzDormers4', at: -1, y: 0 },
  ],
};
pieces.stephansplatzHall4 = ordenHall(XO, LO);
pieces.stephansplatzSkirt4 = ordenSkirt(LO, 18.62);
pieces.stephansplatzDormers4 = dormers([[3.0, 20.0], [13.9, 20.0], [17.6, 20.0]], 0.9, 2.4, '#8a5546', '#cfc8b8', 0.95, 0.95);

// ---------------------------------------------------------------- Stock-im-Eisen-Platz

// the outline of the two painted houses in the measures of their fronts: x along the front, z out of it
const PATHB: Array<[number, number]> = [[0, 0], [12.03, 0], [12.67, 0.64], [13.67, 0.87], [14.64, 0.42], [15.31, -0.06], [15.73, -1.14], [15.42, -2.3], [14.65, -3.08], [15.27, -18.52]];
const LB = 12.03, XB = [1.5, 4.5, 6.0, 7.5, 10.5], OCHRE = '#c9bb9d', MARBLE = '#97685b';
const LW = 15.45, XW = [1.75, 4.7, 7.65, 10.6, 13.55];
const facet = (w: number): FrontPlan['lines'][number]['rows'] => ({
  0: null, 1: { w, lo: 10.62, hi: 13.32, frame: 0.1, sill: false, bays: {} }, 2: { w, lo: 15.1, hi: 17.22, frame: 0.1, sill: false, bays: {}, wall: OCHRE },
  3: { w: w - 0.14, lo: 18.85, hi: 20.35, arch: true, frame: 0.08, bays: {} }, 4: { w: w - 0.14, lo: 21.95, hi: 24.15, parts: 1, frame: 0.08, bays: {} },
});
/** Stock-im-Eisen-Platz 2 / Singerstraße 1, Zum goldenen Becher: pale stone with paintings as restored by 2022 (darker and worn in the pictures of 2013 and 2018), a round corner under a lantern, a balcony all along the top floor */
const NB: FrontPlan = {
  house: 'w185195996', photos: ['commons:Stock im Eisen square - Vienna.jpg', 'commons:Wien - Stefansplatz (42807086240).jpg', 'stephansplatz/furn-13.jpg'],
  shop: 4.9, top: 25.6, base: '#8f7f6e', wall: OCHRE, trim: '#d1c6ac', rough: '#bdae8e', sashes: 'sash#5b322d',
  lines: [
    { edges: [22, 21], at: shares(LB, XB) },
    { edges: [20], at: [], rows: { 0: null, 1: null, 2: null, 3: null, 4: null } },
    ...[0.62, 0.66, 0.5, 0.7, 0.72].map((w, i) => ({ edges: [19 - i], at: [0.5], rows: facet(w) })),
    { edges: [14], at: [], rows: { 0: null, 1: null, 2: null, 3: null, 4: null } },
    { edges: [13, 12, 11], at: shares(LW, XW), rows: { 0: { at: [0.3, 0.72], bays: { 0: { w: 5.6, parts: 4 }, 1: { w: 5.6, parts: 4 } } }, 3: { bays: {} }, 4: { bays: {} } } },
  ],
  rows: [
    { y: [4.9, 9.7], at: shares(LB, [2.2, 5.95, 10.0]), w: 3.7, lo: 5.35, hi: 8.05, parts: 3, post: 0.1, frame: 0, sill: false, wall: '#cfc8ba', trim: 'metal#e3e3df', sashes: 'metal#d4d4d0', bays: { 0: { w: 2.2, parts: 2 } } },
    { y: [9.7, 14.3], w: 1.12, lo: 10.62, hi: 13.4, arch: true, frame: 0.26, sash: [2, 0] },
    { y: [14.3, 18.45], w: 1.12, lo: 15.05, hi: 17.22, arch: true, frame: 0.26, head: 'key', sash: [2, 0], wall: '#7a7ea6', bays: { 2: null } },
    { y: [18.45, 21.5], w: 1.05, lo: 18.78, hi: 20.52, frame: 0.14, sill: false, sash: [2, 0], bays: { 2: null } },
    { y: [21.5, 25.1], w: 1.42, lo: 21.92, hi: 24.3, arch: true, parts: 2, post: 0.18, frame: 0.12, sill: false, sash: [1, 0], bays: { 2: null } },
  ],
  members: [
    { is: 'belt', y: [9.62, 9.98], d: 0.26 }, { is: 'belt', y: [14.08, 14.55], d: 0.36, teeth: true }, { is: 'belt', y: [18.32, 18.64], d: 0.22 },
    { is: 'cornice', y: [24.8, 25.6], d: 0.55, under: 'corbels', step: 1.5, roof: 'metal#6e3631' },
    { is: 'balcony', over: [0.86, 3.14], y: 10.3, d: 1.0, rail: 'scroll', drop: 1.0, step: 2.0 },
    ...['Cafe', 'Paint', 'Consoles', 'Marbles', 'Terrace', 'Turret', 'Attic', 'Lanterns', 'Drum', 'Blinds'].map((n): FrontMember => ({ is: 'piece', name: `stephansplatzBecher${n}`, at: -1, y: 0 })),
    { is: 'piece', name: 'stephansplatzGoblet', at: 2, y: 15.05 },
    ...['Paint', 'Consoles', 'Blinds'].map((n): FrontMember => ({ is: 'piece', name: `stephansplatzBecher${n}W`, line: 8, at: -1, y: 0 })),
    { is: 'text', s: 'CAFE KONDITOREI', at: 3.75, y: 4.32, h: 0.44, m: 'sash#77736c', plate: 'metal#e2e1dc', z: 0.1 },
  ],
};
const beside = (xs: number[], d: number) => xs.flatMap((x) => [x - d, x + d]);
pieces.stephansplatzBecherCafe = cafe(LB, [[1.1, 3.3, 2], [4.1, 7.8, 3], [8.15, 11.85, 3]], 5.35, 8.05);
pieces.stephansplatzBecherPaint = becherPaint([3.0, 9.0], [0.32, 3.0, 6.0, 9.0, 11.7], [3.0, 6.0, 9.0], LB);
pieces.stephansplatzBecherPaintW = becherPaint(XW.slice(1).map((x) => x - 1.475), XW.slice(1).map((x) => x - 1.475), XW.slice(1).map((x) => x - 1.475), LW, false);
pieces.stephansplatzBecherConsoles = consoles(beside([1.5, 4.5, 7.5, 10.5], 0.86), 20.0, 21.44, 0.86, '#c6b796', '#d1c6ac', 18.64);
pieces.stephansplatzBecherConsolesW = consoles(beside(XW, 0.86), 20.0, 21.44, 0.86, '#c6b796', '#d1c6ac', 18.64);
pieces.stephansplatzBecherMarbles = marbles([[5.25, 10.95, 12.78], [6.75, 10.95, 12.78], [5.25, 15.05, 16.6], [6.75, 15.05, 16.6]], MARBLE, '#d1c6ac');
pieces.stephansplatzBecherTerrace = terrace(PATHB, 21.85, 1.0, OCHRE);
pieces.stephansplatzBecherTurret = becherTurret(PATHB, OCHRE, MARBLE);
pieces.stephansplatzBecherAttic = redAttic(0.1, 11.7, 25.68, 26.95, -0.45, 9);
pieces.stephansplatzBecherLanterns = lanterns([4.05, 7.95], 10.32, 0.86);
pieces.stephansplatzGoblet = goblet;

pieces.stephansplatzBecherDrum = paintedDrum(PATHB, 1, 8, [[17.42, 18.3], [13.52, 14.06]]);
pieces.stephansplatzBecherBlinds = all(drawn([1.5, 4.5, 7.5, 10.5].map((x) => [x, 1.12, 15.05, 17.22]), true), drawn([1.5, 4.5, 7.5, 10.5].map((x) => [x, 1.05, 18.78, 20.52]), false), drawn([1.5, 10.5].map((x) => [x, 1.12, 10.62, 13.4]), true));
pieces.stephansplatzBecherBlindsW = all(drawn([XW[0], XW[2], XW[3]].map((x) => [x, 1.12, 15.05, 17.22]), true), drawn([XW[1], XW[2], XW[4]].map((x) => [x, 1.05, 18.78, 20.52]), false));
const PATH2: Array<[number, number]> = [[0, 0], [17.79, 0.49], [20.14, 0], [21.54, -1.41], [23.09, -7.16]];
const L2 = 17.8, X2 = [2.2, 6.65, 11.1, 15.55], WHITE = '#d9d6d2', BROWN = '#7f706a', RED = '#8c4038';
const twins: NonNullable<FrontPlan['lines'][number]['rows']> = { 0: null, ...Object.fromEntries([[9.8, 12.75], [14.45, 16.75], [18.75, 20.3], [22.0, 24.2]].map(([lo, hi], i) => [i + 1, { w: 1.62, lo, hi, arch: true, parts: 2, post: 0.24, frame: 0.12, sill: false, head: 'none', bays: {} }])) };
/** Stephansplatz 2: white pilasters, brown sunk fields and red consoles over two storeys of marble, its corner rounded with pairs of arches */
const N2: FrontPlan = {
  house: 'w185195993', photos: ['stephansplatz/2.jpg', 'stephansplatz/furn-13.jpg', 'commons:Wien - Stefansplatz (42807086240).jpg'],
  shop: 2.9, top: 25.6, wall: WHITE, trim: '#d2cfcb', rough: '#c4c0bb', sashes: 'sash#33302f',
  lines: [{ edges: [5, 4], at: shares(L2, X2), rows: { 0: null } }, { edges: [3], at: [0.5], rows: twins }, { edges: [2], at: [0.5], rows: twins }, { edges: [1, 0], at: [0.5], rows: { 0: null } }],
  rows: [
    { y: [2.9, 9.0] },
    { y: [9.0, 13.95], w: 1.2, lo: 9.72, hi: 12.95, arch: true, frame: 0.2, sill: false, sash: [2, 0] },
    { y: [13.95, 18.35], w: 1.15, lo: 14.45, hi: 16.8, arch: true, frame: 0.2, head: 'key', sash: [2, 0] },
    { y: [18.35, 21.6], w: 1.15, lo: 18.72, hi: 20.35, frame: 0.18, sash: [2, 0] },
    { y: [21.6, 25.1], w: 1.45, lo: 22.0, hi: 24.2, arch: true, parts: 2, post: 0.2, frame: 0.12, sill: false, sash: [1, 0] },
  ],
  members: [
    { is: 'belt', y: [9.15, 9.6], d: 0.34 }, { is: 'belt', y: [13.6, 13.78], d: 0.14, m: RED }, { is: 'belt', y: [13.78, 14.1], d: 0.3 }, { is: 'belt', y: [18.12, 18.26], d: 0.12, m: RED }, { is: 'belt', y: [18.26, 18.55], d: 0.22 },
    { is: 'cornice', y: [24.75, 25.6], d: 0.72, under: 'none', roof: 'metal#4a4d50' },
    { is: 'balcony', over: [2.62, 3.38], y: 9.72, d: 0.85, rail: 'scroll', drop: 1.1, step: 2.6 }, { is: 'balcony', line: 3, over: [-0.42, 0.42], y: 9.72, d: 0.85, rail: 'scroll', drop: 1.1, step: 2.6 },
    ...[0, 3].flatMap((line): FrontMember[] => [
      { is: 'pilaster', line, at: line ? [-0.94, 0.94] : [spot(shares(L2, X2), 0.25 / L2), 0.5, 1.5, 2.5, spot(shares(L2, X2), 17.5 / L2)], w: 0.46, y: [9.6, 13.6], d: 0.1, order: 'plain' },
      { is: 'pilaster', line, at: line ? [-0.94, 0.94] : [spot(shares(L2, X2), 0.25 / L2), 0.5, 1.5, 2.5, spot(shares(L2, X2), 17.5 / L2)], w: 0.46, y: [14.1, 18.1], d: 0.1, order: 'plain' },
      ...['Fields', 'Strips', 'Lozenges', 'Consoles', 'Base'].map((n): FrontMember => ({ is: 'piece', name: `stephansplatzTwo${n}${line}`, line, at: -1, y: 0 })),
    ]),
    { is: 'piece', name: 'stephansplatzTwoBase1', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzTwoBase2', line: 2, at: -1, y: 0 },
    { is: 'piece', name: 'stephansplatzTwoTerrace', at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzTwoGlass', at: -1, y: 0 }, { is: 'piece', name: 'stephansplatzTwoEaves', at: -1, y: 0 },
  ],
};
for (const [line, long, xs] of [[0, L2, X2], [3, 5.86, [2.93]]] as const) {
  const side = (a: number, b: number) => xs.flatMap((x): Array<[number, number]> => [[x - b, x - a], [x + a, x + b]]);
  pieces[`stephansplatzTwoFields${line}`] = fields(xs.map((x): [number, number, number, number, number] => [x, 0.86, 1.62, 14.3, 17.1]), 14.3, 17.95, BROWN, '#cbc7c2', false);
  pieces[`stephansplatzTwoStrips${line}`] = (p, at) => { strips(side(0.98, 1.62), 9.9, 13.35, '#a08a6e', '#75665f')(p, at); strips(side(1.0, 1.62), 18.75, 21.2, BROWN, BROWN)(p, at); };
  pieces[`stephansplatzTwoLozenges${line}`] = lozengeFields(side(1.05, 1.75), 21.95, 24.4);
  pieces[`stephansplatzTwoConsoles${line}`] = consoles(beside([...xs], 0.84), 20.2, 21.5, 0.8, RED, '#d2cfcb', 18.55);
  pieces[`stephansplatzTwoBase${line}`] = marbleBase(long, xs.map((x): [number, number] => [x, 2.5]), 9.2, line ? -1 : 3);
}
pieces.stephansplatzTwoBase1 = marbleBase(2.4, [[1.2, 1.6]], 9.2, -1);
pieces.stephansplatzTwoBase2 = marbleBase(1.99, [[1.0, 1.35]], 9.2, -1);
pieces.stephansplatzTwoTerrace = terrace([[13.2, 0.36], ...PATH2.slice(1)], 21.85, 0.9, '#d2cfcb');
pieces.stephansplatzTwoEaves = (p) => p.run(PATH2, [[0.02, 24.62], [0.12, 24.66], [0.12, 24.95], [0.02, 25.0]], RED);
pieces.stephansplatzTwoGlass = glassSlope(PATH2, 25.75, 28.1, 0.15, 2.0);

export const fronts: FrontPlan[] = [N6, N5, N4, N3, N3A, N2, NB, N9, N11, N8A, N8];

export { pieces };

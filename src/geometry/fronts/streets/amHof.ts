import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import { Part } from '../../heroes/iconicKit';
import { banded, mullions } from './lugeckPieces';
import { all, bay, type Bay, type Draw, ground, type Hole, lantern } from './laneKit';
import { pipe, swingHoods } from './kurrentgassePieces';
import { knotHoods, rococoHoods } from './baeckerstrassePieces';
import { dormers } from './stephansplatzPieces';
import { bellies, bowBalcony, bustTablet, copperCap, droopStrips, fireGates, gableDormer, giantOrder, glassLoft, headHoods, kattusDoor, keys, leafCaps, lionBoard, moved, niches, rocaille, shoulders, sideBalcony, swellingBalcony, volutePortal, whiteFrieze, wreathSign } from './amHofPieces';
import { cellarLights, childrenGroup, copperStoreys, fluteBand, flutedStrips, forward, garlandFields, greatGable, herms, porch, putFrieze, reclining, wedges, whiteBars } from './amHofHyatt';
import { keyBelt } from './hoherMarktPieces';

/** Am Hof: the houses round the square that have no model of their own */
export const pieces: Pieces = {};
const even = (long: number, n: number): number[] => Array.from({ length: n }, (_, i) => ((i + 0.5) * long) / n);
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, WHITE = 'sash#dcdcd8';
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);
const line = (i: number, long: number, xs: number[]) => {
  const at = shares(long, xs), on = (x: number): number => spot(at, x / long);
  return { at, on, long, xs, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};

// ---------------------------------------------------------------- 7, Märkleinsches Haus: headquarters of the fire brigade, before it the low building with the five gates
const SAND = '#d6caa8', GREY = '#aca79c', WOOD = 'sash#5a3526', A7 = line(0, 28.15, [1.75, 4.55, 8.0, 11.05, 14.1, 17.15, 20.2, 23.55, 26.35]), MID7 = [8.0, 11.05, 14.1, 17.15, 20.2], ORDER7 = [6.5, 9.53, 12.58, 15.63, 18.68, 21.7];
const none = { head: 'none' as const, apron: 'carved' as const }, mid = Object.fromEntries([2, 3, 4, 5, 6].map((i) => [String(i), none]));
const N7: FrontPlan = {
  house: 'context-869', photos: ['commons:Wien Innere Stadt Am Hof 963.jpg', 'commons:Am Hof 05.JPG', 'commons:Am Hof 07.JPG', 'commons:Wien Innere Stadt Am Hof 964.jpg', 'commons:Wien 01 Am Hof a.jpg'],
  shop: -1, open: true, bare: [4], top: 26.1, wall: SAND, trim: GREY, sashes: WHITE,
  lines: [{ edges: [4], at: A7.at, out: [[A7.on(5.75), A7.on(22.45), 0.14]] }],
  rows: [
    NONE,
    { y: [6.5, 10.75], w: 1.35, lo: 7.1, hi: 9.45, frame: 0.2, sill: true, head: 'slab', frieze: 0.34, out: 0.3, sash: [2, 3], face: 'bands', course: 0.62, deep: 0.04 },
    { y: [10.75, 16.5], w: 1.35, lo: 12.35, hi: 15.05, frame: 0.2, sill: true, head: 'slab', frieze: 0.42, out: 0.3, sash: [2, 3], bays: mid },
    { y: [16.5, 21.9], w: 1.35, lo: 17.8, hi: 20.2, frame: 0.2, sill: true, apron: 'carved', head: 'slab', frieze: 0.34, out: 0.26, sash: [2, 3], bays: mid },
    { y: [21.9, 26.1], w: 1.3, lo: 22.75, hi: 24.3, frame: 0.2, sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [10.7, 11.05], d: 0.2 }, { is: 'cornice', y: [24.95, 26.1], d: 0.72, under: 'none', roof: 'metal#6d7174' },
    A7.put('ahGround7'), A7.put('ahOrder7'), A7.put('ahHoods7'), A7.put('ahQuoins7'), A7.put('ahDormers7'), A7.put('ahTablet7', 27.45, 7.25), A7.put('ahLamp7', 3.0),
  ],
};
const low7 = { wall: SAND, h: 0.58, d: 0.04, gap: 0.05, from: 0.8, foot: 0.8, footM: '#b9b2a2', footD: 0.06 }, small7 = (x: number): Hole => ({ x, w: 1.9, hi: 3.5, is: 'gate', m: WOOD, deep: 0.3, parts: [0.2] });
pieces.ahGround7 = all(ground(3.6, 6.5, [small7(1.75)], low7), moved(24.6, ground(3.55, 6.5, [small7(1.6)], low7)), fireGates([1.75, 26.2], 1.9, 3.5, -0.27, WOOD, false), (p) => { p.box(GREY, 0, 3.6, 6.1, 6.5, 0, 0.16, true); p.box(GREY, 24.6, 28.15, 6.1, 6.5, 0, 0.16, true); p.box('#33456e', 27.5, 27.9, 3.6, 3.85, 0, 0.03); p.text('#dcdcd8', '7', 27.7, 3.65, 0.15, 0.032, 0.004); });
pieces.ahOrder7 = giantOrder(ORDER7, [11.05, 20.45, 21.6, 25.0], 0.98, 0.3, SAND, GREY);
pieces.ahHoods7 = headHoods([...MID7.map((x): [number, number, number, boolean] => [x, 16.15, 1.02, true]), ...MID7.map((x): [number, number, number, boolean] => [x, 21.1, 0.96, false])].map(([x, y, h, g]): [number, number, number, boolean] => [x, y, h, g]), GREY, 0.86);
pieces.ahQuoins7 = all(banded([[0, 0.72], [27.4, 28.15]], [[11.1, 24.9]], 0.6, SAND, 0.05), keys([...A7.xs.map((x): [number, number, number] => [x, 9.45, 9.98]), ...[1.75, 4.55, 23.55, 26.35].map((x): [number, number, number] => [x, 15.05, 15.66])], GREY));
pieces.ahDormers7 = dormers(A7.xs.map((x): [number, number] => [x, 26.5]), 0.6, 3.4, 'metal#6f6e6a', '#a9a8a2', 1.4, 1.7);
pieces.ahTablet7 = bustTablet('#b5b2a8'); pieces.ahLamp7 = lantern(4.1, 0.6, 0.8);

const G7 = 21.17, GATES = Array.from({ length: 5 }, (_, i) => 1.2 + 1.4 + i * 3.993), S7 = line(1, G7, GATES);
const N7g: FrontPlan = {
  house: 'context-872', photos: ['commons:Wien Innere Stadt Am Hof 963.jpg', 'commons:Am Hof 05.JPG'],
  shop: -1, open: true, bare: [1, 2, 3], top: 6.5, wall: SAND, trim: SAND, sashes: WHITE,
  lines: [{ edges: [1], at: [0.5] }, { edges: [2], at: S7.at }, { edges: [3], at: [0.5] }],
  rows: [NONE],
  members: [
    { is: 'piece', name: 'ahSide7a', line: 0, at: -1, y: 0 }, S7.put('ahGates7'), { is: 'piece', name: 'ahSide7b', line: 2, at: -1, y: 0 }, S7.put('ahLamp7g', GATES[0] + 2.0), S7.put('ahLamp7g', GATES[3] + 2.0), S7.put('ahPlate7', G7 - 0.6),
    ...[-0.25, 0.25].map((d): FrontMember => ({ is: 'flag', line: 1, at: [S7.on(G7 - 0.5 + d)], y: 5.3, flag: { m: ['#b8363a', '#dedbd4', '#b8363a'], across: true, pole: 1.7, rise: 48, w: 1.2, h: 0.75 } })),
  ],
};
const gate7 = { ...low7, h: 0.62, footM: '#b3aa96', foot: 1.0, from: 1.0 };
pieces.ahGates7 = all(ground(G7, 5.3, GATES.map((x) => ({ x, w: 2.8, hi: 4.25, is: 'gate' as const, m: WOOD, deep: 0.36, parts: [0.22] })), { ...gate7, h: 0 }), (p) => { const c = [0, ...GATES.flatMap((x) => [x - 1.4, x + 1.4]), G7]; for (let i = 0; i < c.length; i += 2) p.courses(SAND, c[i], c[i + 1], 1.02, 4.1, 0, 0.05, 0.62, [], 0, 0.05); p.box(SAND, 0, G7, 4.38, 4.5, 0, 0.08, true); p.box(SAND, 0, G7, 5.28, 6.5, -0.3, 0); }, fireGates(GATES, 2.8, 4.25, -0.33, WOOD), swellingBalcony(G7, 5.45, 6.5, SAND, '#cfcdc4'));
pieces.ahSide7a = all(ground(3.1, 6.5, [], { ...gate7, wall: SAND }), sideBalcony(3.1, 5.45, 6.5, SAND, '#cfcdc4', 1)); pieces.ahSide7b = all(ground(3.1, 6.5, [], gate7), sideBalcony(3.1, 5.45, 6.5, SAND, '#cfcdc4', 0));
pieces.ahLamp7g = lantern(3.75, 0.6, 0.95);
pieces.ahPlate7 = (p, { x0: x }) => { p.box('#d8d8d3', x - 0.36, x + 0.36, 3.3, 4.0, 0.05, 0.09); p.text('#4a4a48', 'W', x, 3.74, 0.18, 0.092, 0.004); for (let k = 0; k < 4; k++) p.box('#77766f', x - 0.24, x + 0.24, 3.4 + k * 0.075, 3.42 + k * 0.075, 0.09, 0.093); };

// ---------------------------------------------------------------- 8, Schmales Haus
const ROSE = '#9b625b', OLD = '#a39c8a', PALE = '#d5d3cb', A8 = line(0, 8.78, [1.55, 4.5, 7.4]);
const two = { 1: { w: 2.75, parts: 2, post: 0.16 } };
const N8: FrontPlan = {
  house: 'context-859', photos: ['commons:Am Hof 07.JPG', 'commons:Wien Innere Stadt Am Hof 963.jpg'],
  shop: -1, open: true, bare: [2], top: 17.2, wall: ROSE, trim: OLD, sashes: WHITE,
  lines: [{ edges: [2], at: A8.at }],
  rows: [
    NONE,
    { y: [3.6, 7.6], w: 1.12, lo: 4.35, hi: 6.05, frame: 0.17, sill: true, head: 'slab', frieze: 0.05, out: 0.2, sash: [2, 3], bays: two },
    { y: [7.6, 11.1], w: 1.12, lo: 8.35, hi: 10.0, frame: 0.17, sill: true, head: 'slab', frieze: 0.05, out: 0.2, sash: [2, 3], bays: two },
    { y: [11.1, 14.5], w: 1.12, lo: 11.8, hi: 13.25, frame: 0.17, sill: true, head: 'slab', frieze: 0.03, out: 0.16, sash: [2, 2], bays: two },
    { y: [14.5, 17.2], w: 1.05, lo: 15.0, hi: 16.2, frame: 0.13, sash: [2, 2], bays: { 1: { w: 2.5, parts: 2, post: 0.14 } } },
  ],
  members: [
    { is: 'cornice', y: [16.75, 17.2], d: 0.42, under: 'none', roof: 'tile#4d4540' },
    A8.put('ahGround8'), A8.put('ahFrieze8', 0, 13.72), A8.put('ahDress8'), A8.put('ahDoor8', 4.6), A8.put('ahDormer8', 4.4),
  ],
};
pieces.ahGround8 = ground(8.78, 3.6, [{ x: 1.7, w: 1.05, lo: 0.75, hi: 2.45, is: 'window', m: WHITE, sash: [2, 3], trim: 0.07, tm: PALE, td: 0.03 }, { x: 4.6, w: 1.4, hi: 2.55, is: 'open' }, { x: 7.35, w: 1.05, lo: 0.75, hi: 2.45, is: 'window', m: WHITE, sash: [2, 3], trim: 0.07, tm: PALE, td: 0.03 }], { wall: ROSE, h: 0.56, d: 0.035, gap: 0.06, from: 0.75, foot: 0.5, footM: '#b3aa93', footD: 0.07 });
pieces.ahFrieze8 = moved(0, whiteFrieze(8.78, 0, 0.42, ROSE, PALE), 13.72); pieces.ahDoor8 = kattusDoor(0.7, 2.55, '#8d8779');
pieces.ahDress8 = all(mullions([[4.5, 4.35, 6.05], [4.5, 8.35, 10.0], [4.5, 11.8, 13.25], [4.5, 15.0, 16.2]], 0.17, OLD, OLD), banded([[0, 0.62], [8.16, 8.78]], [[3.65, 13.6], [14.65, 16.7]], 0.38, ROSE, 0.05), (p) => { p.text('#3a3230', 'JOHANN KATTUS', 4.5, 6.72, 0.42, 0.05, 0.06, 6.0); p.text('#3a3230', 'SEKTKELLEREI SEIT 1857', 4.5, 7.35, 0.13, 0.03, 0.02); for (const x of [3.05, 5.75]) p.box('#4d4a46', x - 0.05, x + 0.05, 7.3, 7.36, 0, 0.02); });
pieces.ahDormer8 = gableDormer(17.3, 0.25, 2.8, '#97645d', PALE, WHITE, 'tile#4f4642');

// ---------------------------------------------------------------- 12, Urbanihaus: white shell work, two round bays with green copper
const SNOW = '#d6d6d2', SNOWT = '#dededa', A12 = line(0, 12.98, [1.65, 4.9, 8.1, 11.35]), IN = [4.9, 8.1], OUT = [1.65, 11.35], plain = { 1: { head: 'none' as const }, 2: { head: 'none' as const } };
const N12: FrontPlan = {
  house: 'context-860', photos: ['commons:Am Hof 04.JPG'],
  shop: -1, open: true, bare: [0], top: 20.85, wall: SNOW, trim: SNOWT, sashes: WHITE,
  lines: [{ edges: [0], at: A12.at }],
  rows: [
    NONE,
    { y: [4.6, 8.5], w: 1.2, lo: 5.55, hi: 7.7, frame: 0.17, sill: true, head: 'slab', frieze: 0.26, out: 0.26, sash: [2, 3], bays: { 1: null, 2: null } },
    { y: [8.5, 12.5], w: 1.2, lo: 9.55, hi: 11.45, frame: 0.17, sill: true, sash: [2, 3] },
    { y: [12.5, 16.3], w: 1.2, lo: 13.35, hi: 15.15, frame: 0.17, sill: true, sash: [2, 3] },
    { y: [16.3, 20.85], w: 1.15, lo: 17.15, hi: 18.65, frame: 0.17, sill: true, sash: [2, 3] },
  ],
  members: [
    { is: 'belt', y: [4.45, 4.7], d: 0.14 }, { is: 'belt', y: [8.3, 8.52], d: 0.16 }, { is: 'cornice', y: [19.75, 20.85], d: 0.62, under: 'none', roof: 'tile#4d4844' },
    A12.put('ahGround12'), A12.put('ahStrips12'), A12.put('ahDress12'), A12.put('ahBay12', 4.9), A12.put('ahBay12', 8.1), A12.put('ahCap12', 4.9, 8.42), A12.put('ahCap12', 8.1, 8.42), A12.put('ahGate12', 4.9), A12.put('ahGate12', 8.1),
    A12.put('ahWreath12', 9.75, 7.0), A12.put('ahPipe12', 0.12), A12.put('ahPipe12', 12.86), A12.put('ahDormers12'), A12.put('ahSign12'),
  ],
};
const old12 = 'sash#3a2620';
pieces.ahGround12 = all(ground(12.98, 4.6, [
  { x: 1.65, w: 1.1, hi: 3.05, is: 'door', m: old12, fan: 2.2, trim: 0.16, td: 0.05, deep: 0.24 },
  { x: 4.9, w: 1.7, hi: 3.45, arch: true, is: 'gate', m: old12, fan: 2.5, deep: 0.4 },
  { x: 8.1, w: 1.7, lo: 0.55, hi: 3.45, arch: true, is: 'shop', kind: 'generic2', m: old12, deep: 0.3 },
  { x: 11.35, w: 1.75, hi: 3.3, is: 'shop', kind: 'generic2', enter: true, m: old12, trim: 0.18, td: 0.05, deep: 0.3 },
], { wall: SNOW, h: 0.5, d: 0.025, gap: 0.035, from: 0.6, foot: 0.6, footM: '#aaa597', footD: 0.05 }), shoulders([[1.65, 0.55, 3.05], [11.35, 0.875, 3.3]], SNOWT, SNOW));
pieces.ahGate12 = volutePortal(0.85, 2.6, 4.45, SNOWT, '#a29c8d');
pieces.ahStrips12 = droopStrips([3.28, 6.5, 9.72], [8.52, 12.75, 18.75, 19.85], 0.72, SNOWT);
const BAY12: Bay = { w: 2.55, face: 1.75, d: 0.85, round: 5, rows: [[4.62, 8.35]], wins: [[5.65, 7.65]], front: 1.18, side: 0.46, wall: SNOW, trim: SNOWT, sash: WHITE, foot: 0.3, cap: 0.05, roof: 'metal#4f7a68', ledge: 0.13, frame: 0.08, grid: [2, 3] };
pieces.ahBay12 = all(bay(BAY12), bellies(BAY12, SNOW, SNOWT));
pieces.ahCap12 = copperCap(1.5, 1.08, 'metal#4f7a68');
pieces.ahDress12 = all(
  swingHoods([...IN.map((x): [number, number, number, 'gable'] => [x, 11.85, 0.95, 'gable']), ...IN.map((x): [number, number, number, 'round'] => [x, 15.55, 0.95, 'round'])], SNOWT, SNOW, 0.3, '#c9c9c4'),
  knotHoods([...OUT.map((x): [number, number, number] => [x, 11.9, 0.98]), ...OUT.map((x): [number, number, number] => [x, 15.6, 0.95])], SNOWT),
  rocaille([...IN.map((x): [number, number, number, number, boolean] => [x, 9.38, 0.8, 0.5, false]), ...OUT.map((x): [number, number, number, number, boolean] => [x, 9.38, 0.82, 0.82, true]), ...A12.xs.map((x): [number, number, number, number, boolean] => [x, 13.18, 0.78, 0.66, true]), ...A12.xs.map((x): [number, number, number, number, boolean] => [x, 16.98, 0.72, 0.45, false])], SNOWT),
  banded([[0.25, 0.85], [2.48, 2.8], [10.18, 10.5], [12.15, 12.73]], [[4.72, 8.28], [8.55, 19.7]], 0.44, SNOW, 0.03),
);
pieces.ahWreath12 = wreathSign; pieces.ahPipe12 = pipe(0.2, 20.2); pieces.ahDormers12 = dormers([2.0, 5.0, 8.0, 11.0].map((x): [number, number] => [x, 20.9]), 0.45, 2.6, 'tile#4f4a45', '#cfcfca', 1.4, 1.3);
pieces.ahSign12 = (p) => { p.box('#dcdcd8', 10.0, 12.72, 3.62, 4.12, 0.03, 0.1); p.text('#2c2c2c', 'ENGEL&VÖLKERS', 11.36, 3.77, 0.2, 0.103, 0.01, 6.0); p.text('#2c2c2c', '12', 10.17, 3.79, 0.13, 0.103, 0.01); p.text('#2c2c2c', '12', 12.56, 3.79, 0.13, 0.103, 0.01); for (const x of [6.5]) { p.box('#d9d4c8', x - 0.15, x + 0.15, 3.68, 3.98, 0.02, 0.05); p.text('#8c2f2a', '12', x, 3.76, 0.15, 0.052, 0.005); } };

// ---------------------------------------------------------------- 11, Zur goldenen Kugel: left end, middle with its bow, right end, and the oval crown of glass on the roof
const IVORY = '#d3ceb9', IVORYT = '#d6d2c1', LOFT = 'metal#8f989d', kugel: string[] = ['commons:Wien 01 Am Hof a.jpg', 'commons:Färbergasse 02.JPG'];
const storeys11: FrontRow[] = [
  NONE,
  { y: [7.7, 12.75], w: 1.25, lo: 8.95, hi: 11.4, arch: true, frame: 0.17, sash: [2, 2], face: 'bands', course: 0.56, deep: 0.03 },
  { y: [12.75, 16.7], w: 1.2, lo: 13.35, hi: 15.45, arch: true, frame: 0.17, sill: true, sash: [2, 2], face: 'bands', course: 0.56, deep: 0.03 },
  { y: [16.7, 21.5], w: 1.2, lo: 17.65, hi: 19.65, arch: true, frame: 0.17, sill: true, sash: [2, 2], face: 'bands', course: 0.56, deep: 0.03 },
];
const bands11: FrontMember[] = [{ is: 'belt', y: [7.25, 7.7], d: 0.32 }, { is: 'belt', y: [16.3, 16.95], d: 0.34 }, { is: 'cornice', y: [20.7, 21.6], d: 0.62, under: 'corbels', step: 0.42 }];
/** crests over the windows of one front: axes, half width */
const crests11 = (xs: number[], half: number) => all(rococoHoods([...xs.map((x): [number, number, number, boolean] => [x, 12.05, half, false]), ...xs.map((x): [number, number, number, boolean] => [x, 15.95, half * 0.88, false])], IVORYT, IVORY), knotHoods(xs.map((x): [number, number, number] => [x, 20.05, half * 0.9]), IVORYT));
const low11 = { wall: IVORY, h: 0.6, d: 0.05, gap: 0.06, from: 1.15, foot: 1.15, footM: '#aea896', footD: 0.06 };
const arch11 = (x: number, kind: 'generic2' | 'food'): Hole => ({ x, w: 2.35, hi: 6.15, arch: true, is: 'shop', kind, enter: true, m: 'sash#c9c8c2', trim: 0.22, td: 0.07, deep: 0.34 });
const WINE = { m: '#b9552f', d: 1.0, drop: 0.7, valance: 0.3, s: 'WEINHANDLUNG', ink: '#e6e0d4', cheeks: true };
const A11 = line(1, 6.26, [4.1]), F11 = line(0, 16.55, Array.from({ length: 6 }, (_, i) => 1.75 + i * 2.62));
const N11a: FrontPlan = {
  house: 'context-1665', photos: kugel, shop: -1, open: true, bare: [0, 1], top: 24.7, wall: IVORY, trim: IVORYT, sashes: WHITE,
  lines: [{ edges: [0], at: F11.at }, { edges: [1], at: A11.at, rows: { 4: { at: [0.18, 0.5, 0.82], w: 1.4 } } }],
  rows: [...storeys11, { y: [21.5, 24.7], w: 1.45, lo: 21.95, hi: 24.0, frame: 0, sash: [1, 1], wall: LOFT, sashes: 'metal#5d6569', at: [0.14, 0.38, 0.62, 0.86] }],
  members: [...bands11, { is: 'belt', y: [24.4, 24.75], d: 0.12, m: LOFT }, A11.put('ahGround11a'), F11.put('ahGround11f'), A11.put('ahDress11a'), F11.put('ahDress11f'), A11.put('ahBow11', 4.1, 7.7), A11.put('ahWine11', 4.1, 3.2), F11.put('ahBow11', F11.xs[1], 7.7), F11.put('ahBow11', F11.xs[4], 7.7),
    { is: 'awning', line: 1, at: [A11.on(4.1)], w: 2.5, y: 3.15, awning: WINE }],
};
pieces.ahGround11a = ground(6.26, 7.4, [arch11(4.1, 'food')], low11);
pieces.ahGround11f = ground(16.55, 7.4, F11.xs.map((x, i): Hole => i === 5 ? arch11(x, 'food') : { x, w: 1.5, lo: 1.5, hi: 5.6, arch: true, is: 'window', m: WHITE, sash: [2, 3], trim: 0.18, td: 0.06 }), low11);
pieces.ahDress11a = crests11([4.1], 1.12); pieces.ahDress11f = crests11(F11.xs, 1.02); pieces.ahBow11 = bowBalcony(1.42, 0.95, IVORYT);
pieces.ahWine11 = (p, { x0: x, y }) => { p.box('#dcdad4', x - 1.2, x + 1.2, y, y + 0.85, -0.2, -0.08); p.box('#a5322f', x - 1.14, x - 0.62, y + 0.12, y + 0.74, -0.08, -0.06); p.text('#a5322f', 'ALPE ADRIA', x + 0.72, y + 0.58, 0.1, -0.075, 0.004); p.text('#a5322f', 'WEINHANDLUNG AM HOF', x + 0.28, y + 0.36, 0.13, -0.075, 0.004, 5.6); };

const L11 = line(1, 5.51, [3.05]), C11 = line(3, 4.4, [2.2]), R11 = line(5, 5.61, [2.45]), pair = { parts: 2, w: 2.55, post: 0.28 };
const N11m: FrontPlan = {
  house: 'context-1668', photos: kugel, shop: -1, open: true, bare: [0, 1, 2, 3, 4, 5, 6], top: 24.7, wall: IVORY, trim: IVORYT, sashes: WHITE,
  lines: [{ edges: [0], at: [0.5], rows: { 1: null, 2: null, 3: null, 4: null } }, { edges: [1], at: L11.at }, { edges: [2], at: [0.5], rows: { 1: { w: 0.62, parts: 1 }, 2: { w: 0.62, parts: 1 }, 3: { w: 0.62, parts: 1 }, 4: { w: 0.7, parts: 1 } } }, { edges: [3], at: C11.at, rows: { 3: { w: 1.25, parts: 1, lo: 17.25 } } }, { edges: [4], at: [0.5], rows: { 1: { w: 0.62, parts: 1 }, 2: { w: 0.62, parts: 1 }, 3: { w: 0.62, parts: 1 }, 4: { w: 0.7, parts: 1 } } }, { edges: [5], at: R11.at }, { edges: [6], at: [0.5], rows: { 1: null, 2: null, 3: null, 4: null } }],
  rows: [NONE, ...storeys11.slice(1).map((r) => ({ ...r, ...pair, face: 'plain' as const })), { y: [21.5, 24.7], ...pair, w: 2.35, lo: 22.05, hi: 23.3, frame: 0.12, sash: [2, 2] }],
  members: [
    ...bands11, { is: 'cornice', y: [23.85, 24.7], d: 0.5, under: 'teeth' },
    ...[0, 1, 2, 3, 4, 5, 6].map((i): FrontMember => ({ is: 'piece', name: `ahGround11${i}`, line: i, at: -1, y: 0 })),
    L11.put('ahDress11l'), R11.put('ahDress11r'), C11.put('ahDress11c'), L11.put('ahBow11b', 3.05, 7.7), R11.put('ahBow11b', 2.45, 7.7), { is: 'balcony', line: 3, over: [-0.95, 0.95], y: 17.05, d: 0.55, rail: 'stone' }, { is: 'balustrade', line: 3, y: 7.7, h: 1.0, z: 0.12 },
    R11.put('ahLion11', 2.45, 3.25), L11.put('ahWine11', 3.05, 3.2), { is: 'awning', line: 1, at: [L11.on(3.05)], w: 2.5, y: 3.15, awning: WINE },
    { is: 'balustrade', y: 24.7, h: 0.55, z: -0.1, line: [1, 3, 5] },
  ],
};
[4.6, 5.51, 1.68, 4.4, 1.49, 5.61, 4.74].forEach((long, i) => { pieces[`ahGround11${i}`] = i === 1 ? ground(long, 7.4, [arch11(3.05, 'food')], low11) : i === 5 ? ground(long, 7.4, [arch11(2.45, 'generic2')], low11) : i === 3 ? all(ground(long, 7.4, [{ x: 2.2, w: 2.5, hi: 6.2, arch: true, is: 'gate', m: 'sash#4d3a2c', fan: 3.1, trim: 0.26, td: 0.08, key: true, deep: 0.3, parts: [0.3] }], low11)) : i === 2 || i === 4 ? all(ground(long, 7.4, [], { ...low11, h: 0 }), niches([[long / 2, 5.5, 0.3, 0.42], [long / 2, 2.6, 0.3, 0.55]], IVORYT, '#a9a592')) : ground(long, 7.4, [], low11); });
const strips11 = (x: number, w: number) => all((p) => { p.box(IVORY, x - w / 2, x + w / 2, 7.7, 16.3, 0, 0.12); p.box(IVORY, x - w / 2 - 0.08, x + w / 2 + 0.08, 7.7, 8.8, 0, 0.2, true); p.box(IVORY, x - w / 2, x + w / 2, 16.95, 20.7, 0, 0.1); p.box(IVORY, x - w / 2, x + w / 2, 21.6, 23.85, 0, 0.1); }, leafCaps([x], 16.3, w, IVORYT));
pieces.ahDress11l = all(crests11([3.05], 1.62), strips11(0.5, 0.86), banded([[1.0, 1.4], [4.7, 5.45]], [[7.75, 16.2], [17, 20.6]], 0.56, IVORY, 0.03), mullions([[3.05, 8.95, 10.8], [3.05, 13.35, 14.9], [3.05, 17.65, 19.1]], 0.28, IVORY, IVORYT));
pieces.ahDress11r = all(crests11([2.45], 1.62), strips11(5.1, 0.86), banded([[0.06, 0.8], [4.1, 4.6]], [[7.75, 16.2], [17, 20.6]], 0.56, IVORY, 0.03), mullions([[2.45, 8.95, 10.8], [2.45, 13.35, 14.9], [2.45, 17.65, 19.1]], 0.28, IVORY, IVORYT));
pieces.ahDress11c = all(leafCaps([0.36, 4.04], 16.3, 0.6, IVORYT), rocaille([[2.2, 13.15, 1.25, 0.95, true]], IVORYT), knotHoods([[2.2, 20.05, 1.0]], IVORYT), mullions([[2.2, 8.95, 10.8], [2.2, 13.35, 14.9]], 0.28, IVORY, IVORYT));
pieces.ahBow11b = bowBalcony(1.75, 0.95, IVORYT); pieces.ahLion11 = lionBoard(3.0, 0.95);

const E11 = line(0, 5.88, [2.1]), S11 = line(1, 13.4, Array.from({ length: 5 }, (_, i) => 1.4 + i * 2.65));
const N11b: FrontPlan = {
  house: 'context-1669', photos: kugel, shop: -1, open: true, bare: [3, 4, 5], top: 24.1, wall: IVORY, trim: IVORYT, sashes: WHITE,
  lines: [{ edges: [3], at: E11.at, rows: { 4: { at: [0.17, 0.5, 0.83], w: 1.35, lo: 21.95, hi: 23.7, frame: 0, sash: [1, 1], wall: LOFT, sashes: 'metal#5d6569' } } }, { edges: [4], at: S11.at }, { edges: [5], at: [0.3, 0.7] }],
  rows: [...storeys11, { y: [21.5, 24.1], w: 1.1, lo: 21.95, hi: 23.2, frame: 0.12, sash: [2, 2] }],
  members: [...bands11, E11.put('ahGround11g'), S11.put('ahGround11s'), { is: 'piece', name: 'ahGround11h', line: 2, at: -1, y: 0 }, E11.put('ahDress11g'), S11.put('ahDress11s'), { is: 'belt', line: [1, 2], y: [23.6, 24.1], d: 0.3 }, { is: 'belt', line: 0, y: [23.9, 24.12], d: 0.12, m: LOFT }, E11.put('ahBow11', 2.1, 7.7), S11.put('ahBow11', S11.xs[1], 7.7), S11.put('ahBow11', S11.xs[3], 7.7), E11.put('ahLion11', 2.1, 3.25), E11.put('ahLoft11')],
};
pieces.ahGround11g = ground(5.88, 7.4, [arch11(2.1, 'generic2')], low11);
pieces.ahGround11s = ground(13.4, 7.4, S11.xs.map((x, i): Hole => i === 0 ? arch11(x, 'generic2') : { x, w: 1.5, lo: 1.5, hi: 5.6, arch: true, is: 'window', m: WHITE, sash: [2, 3], trim: 0.18, td: 0.06 }), low11);
pieces.ahGround11h = ground(6.4, 7.4, [], low11); pieces.ahDress11g = crests11([2.1], 1.12); pieces.ahDress11s = crests11(S11.xs, 1.02);
pieces.ahLoft11 = glassLoft(0.1, 5.7, 24.0, 24.1, 26.3, 5.2, []);

/** the oval: louvres, a pale ring, over it the dark cap with the name */
const OVAL = [2.35, 1.27, 1.26, 1.88, 3.3, 2.89, 3.52, 3.08, 2.4, 1.52, 1.56, 1.57, 1.57, 9.02];
const N11o: FrontPlan = {
  house: 'context-1666', photos: kugel, shop: 21, bare: OVAL.map((_, i) => i), top: 28.1, wall: '#4c555b', trim: '#c3c7c8', base: '#4c555b',
  lines: OVAL.map((_, i) => ({ edges: [i], at: [0.5] })), rows: [{ y: [21, 28.1], at: [], face: 'bands', course: 0.36, deep: 0.05 }],
  members: [{ is: 'belt', y: [26.7, 27.6], d: 0.22, m: '#c3c7c8' }, { is: 'belt', y: [27.6, 28.15], d: 0.12, m: 'metal#3c464d' }, { is: 'piece', name: 'ahName11', line: 6, at: -1, y: 0 }],
};
pieces.ahName11 = (p) => p.text('#dfe1df', 'GENERALI', 1.4, 28.3, 0.85, -0.1, 0.12, 6.2, true);

// ---------------------------------------------------------------- 2, once the Länderbank, now the Park Hyatt
const LIME = '#c4bcac', LIMET = '#c8c1b2', PLINTH = '#cac3b6', COPPER = 'metal#6f978a', HY = 42.11, FWD = 0.95, H0 = 8.83, H1 = 33.9;
const WING = [3.53, 7.28, 35.05, 38.66], CENTRE = [11.95, 16.65, 21.25, 25.95, 30.6], H2 = line(0, HY, [3.53, 7.28, ...CENTRE, 35.05, 38.66]), HB = line(1, 22.01, Array.from({ length: 6 }, (_, i) => 1.95 + i * 3.62));
/** the other street sides go on in the same way, with shops on Bognergasse: edge, length, line */
const REST2 = ([[8, 42.85, 12], [7, 6.18, 2], [6, 7.19, 2], [5, 54.22, 15]] as Array<[number, number, number]>).map(([edge, long, n], i): [number, number, ReturnType<typeof line>] => [edge, long, line(2 + i, long, even(long, n))]);
const own2 = Object.fromEntries([2, 3, 4, 5, 6].map((i) => [String(i), { sill: false, frame: 0.12 }]));
const N2: FrontPlan = {
  house: 'w1435247368', photos: ['commons:Am Hof 2 Ansicht 1.jpg', 'commons:Park Hyatt Vienna - panoramio.jpg', 'commons:Wien-Innenstadt, Park Hyatt Vienna.jpg'],
  shop: -1, open: true, bare: [5, 6, 7, 8, 9, 10], top: 21.2, wall: LIME, trim: LIMET, sashes: WHITE,
  lines: [{ edges: [10], at: H2.at, out: [[H2.on(H0), H2.on(H1), FWD]], rows: { 2: { bays: own2 } } }, { edges: [9], at: HB.at }, ...REST2.map(([edge, , l]) => ({ edges: [edge], at: l.at }))],
  rows: [
    NONE,
    { y: [6.8, 10.2], w: 1.6, lo: 7.3, hi: 9.2, frame: 0.14, sill: true, sash: [2, 3] },
    { y: [10.2, 16.45], w: 1.65, lo: 11.4, hi: 14.4, frame: 0.2, sill: true, head: 'slab', frieze: 0.06, out: 0.14, sash: [2, 4] },
    { y: [16.45, 21.2], w: 1.65, lo: 17.0, hi: 18.95, frame: 0.18, sash: [2, 3] },
  ],
  members: [
    { is: 'belt', y: [6.75, 6.95], d: 0.08 }, { is: 'belt', y: [16.4, 16.75], d: 0.3 }, { is: 'cornice', y: [20.35, 21.2], d: 0.85, under: 'blocks', step: 0.85, roof: COPPER },
    ...['Ground', 'Dress', 'Attic'].flatMap((n): FrontMember[] => [HB.put(`ah${n}2b`), H2.put(`ah${n}2`)]), ...REST2.flatMap(([edge, , l]) => [l.put(`ahGround2${edge}`), l.put(`ahDress2${edge}`), l.put(`ahAttic2${edge}`)]), H2.put('ahMiddle2'), H2.put('ahPorch2'), H2.put('ahGable2'),
    H2.put('ahFigures2'),
  ],
};
const low2 = { wall: PLINTH, h: 0.57, len: 1.5, d: 0.05, gap: 0.05, from: 1.15, foot: 1.12, footM: '#bdb6a9', footD: 0.07 }, bars2 = (x: number): Hole => ({ x, w: 2.05, lo: 1.9, hi: 5.2, is: 'window', m: WHITE, sash: [2, 3], deep: 0.28 });
/** ground floor of a stretch that begins at `from` */
const stretch2 = (from: number, to: number, xs: number[], more: Hole[] = []) => moved(from, ground(to - from, 6.8, [...xs.map((x) => bars2(x - from)), ...more.map((h) => ({ ...h, x: h.x - from }))], low2));
const under2 = (xs: number[]) => all(whiteBars(xs.map((x): [number, number, number, number] => [x, 2.05, 1.9, 5.2]), 'metal#c9c8c0'), wedges(xs.map((x): [number, number] => [x, 1.02]), 5.2, 6.62, PLINTH), cellarLights(xs.map((x): [number, number] => [x, 1.7]), PLINTH));
pieces.ahGround2 = all(stretch2(0, H0, WING.slice(0, 2)), stretch2(H1, HY, WING.slice(2)), under2(WING), (p) => { p.box(PLINTH, H0, H0 + 0.12, 0, 6.8, 0, FWD); p.box(PLINTH, H1 - 0.12, H1, 0, 6.8, 0, FWD); }, forward(FWD, all(stretch2(H0, H1, [11.95, 30.6], [{ x: 16.45, w: 2.06, hi: 5.4, is: 'open' }, { x: 21.35, w: 3.52, hi: 5.4, is: 'open' }, { x: 25.95, w: 2.06, hi: 5.4, is: 'open' }]), under2([11.95, 30.6]))));
pieces.ahGround2b = all(ground(22.01, 6.8, HB.xs.map(bars2), low2), under2(HB.xs));
/** wings: blocks at the corners, garlands over the small windows, the Greek key, flutes under the cornice */
const wings2 = (long: number, spans: Array<[number, number]>, ends: Array<[number, number]>, xs: number[]) => all(...spans.flatMap(([a, b]) => [keyBelt(a, b, 15.0, 0.85, 0.05, LIMET), fluteBand(a, b, 19.65, 20.25, LIMET)]), banded(ends, [[7.0, 14.85]], 0.57, LIME, 0.04), garlandFields(xs.map((x): [number, number] => [x, 2.2]), 9.4, LIMET));
pieces.ahDress2 = wings2(HY, [[0, H0], [H1, HY]], [[0, 1.5], [40.6, HY]], WING); pieces.ahDress2b = wings2(22.01, [[0, 22.01]], [[0, 0.75], [21.3, 22.01]], HB.xs);
const PIL = [10.2, 13.63, 14.97, 18.35, 19.6, 22.95, 24.27, 27.65, 28.95, 32.3], between = [0, 2, 4, 6, 8].map((i): [number, number] => [PIL[i] + 0.4, PIL[i + 1] - 0.4]);
pieces.ahMiddle2 = forward(FWD, all(
  (p) => { p.box(LIMET, 9.7, 32.8, 9.95, 10.12, 0, 0.34, true); p.box(LIMET, 9.6, 32.9, 10.12, 10.42, 0, 0.46, true); p.box(LIMET, 9.6, 32.9, 16.25, 16.4, 0, 0.32, true); for (const [a, b] of between) { p.balustrade(LIMET, a, b, 10.42, 0.95, 0.12, 0.27, 0.18); p.box(LIMET, (a + b) / 2 - 1.12, (a + b) / 2 + 1.12, 14.62, 14.78, 0, 0.2, true); p.box(LIMET, (a + b) / 2 - 0.3, (a + b) / 2 + 0.3, 14.78, 15.3, 0, 0.13); } },
  flutedStrips(PIL, 10.42, 15.5, 0.78, LIMET), putFrieze(between, 15.52, 0.68, LIMET), herms([14.3, 18.95, 23.6, 28.27], 16.85, 19.1, LIMET), fluteBand(H0, H1, 19.65, 20.25, LIMET),
  banded([[H0, 10.9], [13.05, 15.55], [17.75, 20.15], [22.35, 24.85], [27.05, 29.5], [31.7, H1]], [[7.0, 9.4]], 0.5, LIME, 0.06), garlandFields(CENTRE.map((x): [number, number] => [x, 2.1]), 9.42, LIMET)));
pieces.ahPorch2 = forward(FWD, porch(13.65, 29.05, [14.66, 18.45, 24.25, 28.04], 1.25, LIMET, PLINTH));
pieces.ahGable2 = forward(FWD, greatGable(7.45, 35.25, 21.2, 26.05, LIMET, LIME, COPPER));
const onto = (z: number, x: number, y: number, d: Draw): Draw => (p) => { const q = new Part(); d(q, { x0: 0, x1: 0, y: 0, h: 0, deep: 0, m: LIME }); p.add(q, x, y, z); };
pieces.ahFigures2 = all(onto(FWD + 0.75, 18.85, 7.35, reclining('#d0cabd', 1)), onto(FWD + 0.75, 23.75, 7.35, reclining('#d0cabd', -1)), onto(FWD + 0.35, 10.35, 23.45, childrenGroup('#d0cabd', false)), onto(FWD + 0.35, 32.3, 23.45, childrenGroup('#d0cabd', true)));
pieces.ahAttic2 = copperStoreys(0.55, HY, [21.2, 23.0, 26.75], [3.3, 5.45, 7.4, 34.85, 36.95, 39.05], [3.7, 7.8, 12.2, 30.3, 34.75, 38.7], [[14.3, 16.8], [25.75, 28.25]], COPPER);
pieces.ahAttic2b = copperStoreys(0, 22.01, [21.2, 23.0, 26.75], HB.xs, HB.xs, [], COPPER);
for (const [edge, long, l] of REST2) {
  const shops = edge !== 5, kinds = ['luxury', 'fashion', 'watches', 'luxury2', 'jewelry', 'fashion2'] as const;
  pieces[`ahGround2${edge}`] = all(ground(long, 6.8, l.xs.map((x, i): Hole => shops ? { x, w: 2.35, lo: i % 3 === 1 ? 0 : 0.5, hi: 5.0, is: 'shop', kind: kinds[(Math.floor(i / 3) + edge) % 6], unit: [x - 1.18, x + 1.18], enter: i % 3 === 1, m: 'metal#4a4540', deep: 0.3 } : bars2(x)), low2), shops ? wedges(l.xs.map((x): [number, number] => [x, 1.18]), 5.2, 6.62, PLINTH) : under2(l.xs));
  pieces[`ahDress2${edge}`] = wings2(long, [[0, long]], [[0, 0.6], [long - 0.6, long]], l.xs);
  pieces[`ahAttic2${edge}`] = copperStoreys(0, long, [21.2, 23.0, 26.75], l.xs, l.xs.filter((_, i) => i % 2 === 0), [], COPPER);
}

export const fronts: FrontPlan[] = [N7, N7g, N8, N12, N11a, N11m, N11b, N11o, N2];

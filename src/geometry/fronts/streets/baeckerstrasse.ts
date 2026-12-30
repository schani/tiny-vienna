import { type FrontMember, type FrontPlan, type FrontRow, type FrontWindow, type Pieces, spot } from '../plan';
import { Part } from '../../heroes/iconicKit';
import { all, bay, type Draw, ground, type Hole, sunk } from './laneKit';
import { banded, cases, mullions } from './lugeckPieces';
import { before, letters } from './rotenturmPieces';
import { rimmed } from './schoenlaterngassePieces';
import { dormers } from './stephansplatzPieces';
import {
  archStorey, ballLamps, blackCrest, bowGate, cartouches, clubPlates, clubWall, columnGate, greenBoards, greenRope, herringbone, inigoDoor, innBar, innFront, ironDoor, keyBrackets, knotHoods, maidenGate, morawa,
  oldDoor, oldNiche, parasolLady, plankGate, railArms, ribbedFeet, risenLedge, rococoHoods, rolledArms, steppedHoods, swells, tendrilFields, wallLanterns, wavingLedge,
} from './baeckerstrassePieces';

/** Bäckerstraße from no. 5 on with the corner of Dr.-Ignaz-Seipel-Platz, house by house after photographs; how the plans are written: ../README.md */
export const pieces: Pieces = {};
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);
const NONE: FrontRow = { y: [-1, -0.9], at: [] };
/** a line of a front with its length and its axes in metres, and the place on it that lies x metres from its left end */
const line = (i: number, long: number, xs: number[]) => {
  const at = shares(long, xs), on = (x: number): number => spot(at, x / long);
  return { at, on, long, xs, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};
/** the same thing, moved so far to the right */
const beside = (x: number, draw: Draw): Draw => (p, at) => { const q = new Part(); draw(q, at); p.add(q, x, 0, 0); };
/** barred window of a ground floor on the side street */
const side = (x: number, m: string, tm: string, w = 1.1): Hole => ({ x, w, lo: 1.2, hi: 2.95, is: 'window', m, trim: 0.15, tm, td: 0.05, bars: 'bars' });
const WHITE = 'sash#e2e1dc', BROWN = 'sash#4a342b', FLAG = ['#b3353b', '#dcdad4', '#b3353b'];

// ---------------------------------------------------------------- 6, Figlmüller
const A6 = line(0, 16.27, [1.45, 4.15, 6.85, 9.5, 12.15, 14.8]), OCHRE = '#a8946d', OCHRED = '#9c8860', EGG = '#c6a05a';
const N6: FrontPlan = {
  house: 'r2341344', photos: ['commons:Bäckerstr 6.jpg'],
  shop: -1, open: true, bare: [15], top: 22.3, wall: OCHRE, rough: OCHRE, trim: OCHRED, sashes: 'sash#77684f',
  lines: [{ edges: [15], at: A6.at }],
  rows: [
    NONE,
    { y: [5.0, 10.3], w: 1.2, lo: 6.4, hi: 8.75, frame: 0.2, sill: false, head: 'slab', frieze: 0.42, carved: true, out: 0.36, sash: [2, 3], face: 'joints', course: 0.4, len: 0.95 },
    { y: [10.3, 14.1], w: 1.15, lo: 11.0, hi: 12.85, frame: 0.18, sill: true, head: 'slab', frieze: 0.24, out: 0.3, sash: [2, 3], face: 'joints', course: 0.4, len: 0.95 },
    { y: [14.1, 17.7], w: 1.12, lo: 14.75, hi: 16.4, frame: 0.17, sill: true, head: 'slab', frieze: 0.16, out: 0.26, sash: [2, 3], sashes: WHITE, face: 'joints', course: 0.4, len: 0.95 },
    { y: [17.7, 22.3], w: 1.1, lo: 18.4, hi: 19.85, frame: 0.17, sill: true, sash: [2, 2], sashes: WHITE, face: 'joints', course: 0.4, len: 0.95 },
  ],
  members: [
    A6.put('baGround6'), A6.put('baKeys6'), A6.put('baLamps6'), A6.put('baBoards6'),
    { is: 'belt', y: [5.0, 5.3], d: 0.2, m: '#9a8358' }, { is: 'belt', y: [6.15, 6.38], d: 0.2 }, { is: 'panel', at: [0, 1, 2, 3, 4, 5], w: 1.7, y: [5.42, 6.05], d: 0.05 }, ...A6.xs.map((_, i): FrontMember => ({ is: 'frieze', y: [5.5, 5.97], over: [i - 0.26, i + 0.26], motif: 'tendril', z: 0.05 })), { is: 'panel', at: [0.5, 1.5, 2.5, 3.5, 4.5], w: 0.62, y: [5.42, 6.05], d: 0.04 },
    { is: 'belt', y: [10.15, 10.4], d: 0.2, teeth: true }, { is: 'belt', y: [14.0, 14.2], d: 0.16 }, { is: 'belt', y: [17.6, 17.8], d: 0.16 }, { is: 'cornice', y: [20.9, 22.3], d: 0.8, under: 'corbels', roof: 'metal#6f7f76' },
    ...A6.xs.map((_, i): FrontMember => ({ is: 'awning', at: [i], w: 1.75, y: 4.05, z: -0.05, awning: { m: '#2a5c58', d: 0.6, drop: 0.85, shape: 'basket', valance: 0.2, s: i === 2 ? 'BÄCKERSTRASSE 6' : 'FIGLMÜLLER', ink: '#d9d6cb' } })),
  ],
};
pieces.baGround6 = ground(A6.long, 5.0, A6.xs.map((x, i): Hole => i === 2 ? { x, w: 1.7, hi: 4.1, arch: true, is: 'gate', m: 'sash#3b2a25', deep: 0.35, trim: 0.3, tm: '#d3d0c8', td: 0.12, parts: [0.3, 0.7] } : { x, w: 1.75, lo: i === 3 || i === 0 ? 0.1 : 0.55, hi: 4.1, arch: true, is: 'shop', kind: 'restaurant', enter: i === 3 || i === 0, m: 'sash#4a2125', deep: 0.35, trim: 0.3, tm: '#d3d0c8', td: 0.12 }), { wall: EGG, h: 0.5, d: 0.06, gap: 0.06, from: 0.95, foot: 0.9, footM: '#a7a6a2', footD: 0.1 });
pieces.baKeys6 = keyBrackets(A6.xs.map((x) => [x, 4.16, 4.96]), '#bf9850'); pieces.baLamps6 = ballLamps([2.8, 5.5, 8.17, 10.82, 13.47], 2.75);
pieces.baBoards6 = greenBoards([[A6.xs[0], 1.65, 'FIGLMÜLLER'], [A6.xs[1], 1.65, 'WIENER SPEZIALITÄTEN'], [A6.xs[3], 1.65, 'WEINBAUTRADITION'], [A6.xs[4], 1.65, 'SCHNITZEL'], [A6.xs[5], 1.65, 'FIGLMÜLLER']], 2.5);

// ---------------------------------------------------------------- 8, Palais Seilern: two axes, three between giant pilasters, two
const VANILLA = '#cfc8ac', VAN = '#cbc3a6', ASH = '#c2c1bd', A8 = line(0, 5.93, [1.55, 4.3]), B8 = line(1, 16.21, [2.3, 5.05, 7.7, 11.8, 14.6]), L8 = [A8, B8], M8 = 9.95, F8 = 0.32;
const N8: FrontPlan = {
  house: 'r1550197', photos: ['commons:Palais Seitern-Bäckerstr 8.JPG'],
  shop: -1, open: true, bare: [7, 6, 5, 4, 3, 2, 1], top: 20.2, wall: VANILLA, trim: VAN, sashes: WHITE,
  lines: [{ edges: [7, 6], at: A8.at }, { edges: [5, 4, 3, 2, 1], at: B8.at, out: [[-1, B8.on(M8), F8]] }],
  rows: [
    NONE,
    { y: [5.35, 9.65], w: 1.2, lo: 6.15, hi: 8.3, frame: 0.16, sill: true, sash: [2, 3], face: 'bands', course: 0.46, deep: 0.035 },
    { y: [9.65, 14.6], w: 1.2, lo: 11.05, hi: 13.0, frame: 0.16, sill: false, sash: [2, 3] },
    { y: [14.6, 17.4], w: 1.15, lo: 15.05, hi: 16.6, frame: 0.14, sill: true, sash: [2, 3] },
    { y: [17.4, 20.2], w: 1.1, lo: 18.0, hi: 19.1, frame: 0.12, sill: false, sash: [2, 2] },
  ],
  members: [
    ...L8.flatMap((l, i): FrontMember[] => [l.put(`baGround8${i}`), l.put(`baTrim8${i}`), { is: 'belt', line: i, y: [4.55, 4.75], d: 0.18, m: ASH }, { is: 'belt', line: i, y: [5.25, 5.45], d: 0.18, m: ASH }, { is: 'belt', line: i, y: [9.55, 9.8], d: 0.2 }, { is: 'belt', line: i, y: [10.55, 10.75], d: 0.24 }, { is: 'belt', line: i, y: [16.95, 17.15], d: 0.14 }, { is: 'belt', line: i, y: [17.15, 17.45], d: 0.36 }, { is: 'cornice', line: i, y: [19.5, 20.2], d: 0.5, under: 'none', roof: 'metal#7d7f78' }]),
    ...[0.72, 9.25].map((x): FrontMember => ({ is: 'pilaster', line: 1, at: [B8.on(x)], w: 1.05, y: [10.75, 16.95], d: 0.16, order: 'corinthian' })),
    B8.put('baMorawa8', undefined, 4.85), { is: 'flag', line: 1, at: [B8.on(1.1)], y: 5.9, z: F8, flag: { m: FLAG, pole: 1.7, rise: 30, w: 1.0, h: 1.5 } },
  ],
};
const low8 = { wall: ASH, h: 0.46, d: 0.04, gap: 0.045, from: 0.6, foot: 0.55, footM: '#adaca8', footD: 0.06 }, arch8 = { hi: 3.65, arch: true, trim: 0.26, tm: '#c6c5c1', td: 0.14, key: true, ears: true };
const win8 = (x: number): Hole => ({ x, w: 1.5, lo: 0.6, hi: 3.25, is: 'shop', kind: 'books', m: BROWN, trim: 0.22, td: 0.08, key: true });
pieces.baGround80 = ground(A8.long, 5.35, A8.xs.map((x): Hole => ({ x, w: 0.95, lo: 1.35, hi: 3.0, is: 'window', m: BROWN, trim: 0.18, td: 0.07, key: true })), low8);
pieces.baGround81 = all(before(F8, (p, at) => { ground(M8, 5.35, [{ x: 2.3, w: 1.8, lo: 0.1, ...arch8, is: 'shop', kind: 'books', enter: true, m: 'sash#a03a34' }, { x: 7.7, w: 1.95, ...arch8, is: 'gate', m: 'sash#6e675c', deep: 0.7, parts: [0.3, 0.62] }], low8)(p, at); for (const x of [0, M8 - 0.02]) p.box(ASH, x, x + 0.02, 0, 5.35, -F8, 0); }), beside(M8, ground(B8.long - M8, 5.35, [win8(11.8 - M8), win8(14.6 - M8)], low8)));
const trim8 = (from: number, to: number, hoods: number[]) => all(steppedHoods(hoods.map((x) => [x, 13.35, 0.98]), VAN), swells(hoods.map((x): [number, number, number, number] => [x - 1.0, x + 1.0, 9.85, 10.5]), VAN, 0.24), swells([[from, to, 4.78, 5.22]], ASH, 0.12), sunk(hoods.map((x) => [x, 1.1, 8.75, 9.35]), VANILLA, VAN, 0.04, 0.07), sunk(hoods.map((x) => [x, 1.5, 14.62, 14.95]), VANILLA, VAN, 0.04, 0.06));
pieces.baTrim80 = trim8(0.1, 5.85, A8.xs);
pieces.baTrim81 = all(before(F8, all(trim8(0.1, M8 - 0.05, [2.3, 5.05, 7.7]), ribbedFeet([[0.72, 1.05], [9.25, 1.05]], 9.95, 10.75, VAN), rolledArms([[0.1, 1.3, 4.75], [M8 - 0.1, 8.75, 4.75]], ASH))), trim8(M8 + 0.1, 16.1, [11.8, 14.6]));
pieces.baMorawa8 = morawa(3.7, 6.3);

// ---------------------------------------------------------------- 10, Palais Nimptsch
const SALMON = '#b89e93', RUST = '#906f63', ROSE = '#c2ada4', A10 = line(0, 5.3, [1.45, 4.05]), B10 = line(1, 4.51, [1.15, 3.36]), C10 = line(2, 8.19, [1.3, 3.9, 6.55]), L10 = [A10, B10, C10];
const N10: FrontPlan = {
  house: 'context-784', photos: ['commons:Palais Nimptsch-Bäckerstr 10.JPG'],
  shop: -1, open: true, bare: [3, 5, 7], top: 17.1, wall: SALMON, trim: RUST, sashes: WHITE,
  lines: [{ edges: [3], at: A10.at }, { edges: [5], at: B10.at }, { edges: [7], at: C10.at }],
  rows: [
    NONE,
    { y: [4.8, 8.95], w: 1.2, lo: 5.65, hi: 7.6, frame: 0.18, sill: true, head: 'slab', frieze: 0.24, out: 0.36, sash: [2, 3], face: 'joints', course: 0.46 },
    { y: [8.95, 13.1], w: 1.15, lo: 9.75, hi: 11.95, frame: 0.18, sill: false, head: 'gable', frieze: 0.1, rise: 0.42, out: 0.34, sash: [2, 3], face: 'joints', course: 0.46 },
    { y: [13.1, 17.1], w: 1.1, lo: 13.85, hi: 15.4, frame: 0.16, sill: true, sash: [2, 3], face: 'joints', course: 0.46 },
  ],
  members: [
    ...L10.flatMap((l, i): FrontMember[] => [l.put(`baGround10${i}`), { is: 'belt', line: i, y: [4.7, 4.95], d: 0.2 }, { is: 'belt', line: i, y: [4.95, 5.12], d: 0.32 }, { is: 'belt', line: i, y: [8.8, 9.1], d: 0.26 }, { is: 'belt', line: i, y: [9.5, 9.68], d: 0.14 }, { is: 'belt', line: i, y: [13.0, 13.2], d: 0.18 }, { is: 'cornice', line: i, y: [16.0, 17.1], d: 0.7, under: 'none', roof: 'metal#6f7674' }]),
    B10.put('baGate10', 2.25), { is: 'balcony', line: 1, over: [-0.95, 1.95], y: 4.75, d: 0.95, rail: 'scroll' }, B10.put('baArms10', 2.25, 5.25),
    { is: 'sign', line: 0, at: A10.on(3.0), y: 3.75, sign: { w: 0.95, h: 0.62, s: ['Kecksilber'], m: '#d9d8d2', ink: '#2c2c2a', shape: 'oval', rim: true } }, { is: 'sign', line: 2, at: C10.on(7.7), y: 3.85, sign: { w: 1.0, h: 0.6, s: ['Antiquitäten'], m: '#2c5040', ink: '#cfc79a', arrow: 1, fill: 0.4 } },
  ],
};
const low10 = { wall: ROSE, h: 0.46, len: 1.15, d: 0.05, gap: 0.06, from: 0.55, foot: 0.5, footM: '#94897e', footD: 0.05 }, br = 'metal#77604a';
pieces.baGround100 = ground(A10.long, 4.8, [{ x: 1.5, w: 1.75, lo: 0.5, hi: 2.95, is: 'shop', kind: 'gift', m: br, trim: 0.12, tm: '#85776a', td: 0.04 }, { x: 4.1, w: 1.35, lo: 0.08, hi: 2.95, is: 'shop', kind: 'gift', enter: true, m: br, trim: 0.12, tm: '#85776a', td: 0.04 }], low10);
pieces.baGround101 = ground(B10.long, 4.8, [{ x: 2.25, w: 2.3, hi: 3.55, rise: 0.9, is: 'gate', m: 'sash#77705c', deep: 0.3, parts: [0.3, 0.62] }], { wall: ROSE });
pieces.baGround102 = ground(C10.long, 4.8, [{ x: 1.2, w: 1.0, lo: 0.08, hi: 2.95, is: 'shop', kind: 'gift', enter: true, m: 'sash#2f3a3a', trim: 0.12, tm: '#85776a', td: 0.04 }, { x: 3.7, w: 1.6, lo: 0.6, hi: 2.95, is: 'shop', kind: 'gift', m: 'sash#2f3a3a', trim: 0.12, tm: '#85776a', td: 0.04 }, { x: 6.6, w: 1.25, lo: 0.08, hi: 2.9, is: 'shop', kind: 'gift', enter: true, m: br, trim: 0.12, tm: '#85776a', td: 0.04 }], low10);
pieces.baGate10 = maidenGate('#aca28e', 'sash#77705c', '#8d8372'); pieces.baArms10 = railArms(0.93);

// ---------------------------------------------------------------- 12, Wo die Kuh am Brett spielt
const PEARL = '#cfcec9', PEARLD = '#c2c0b9', SEPIA = 'sash#3f302b', W12 = 6.35, A12 = line(0, 14.12, [1.7, 4.75, 7.65, 10.15, 12.7]);
const N12: FrontPlan = {
  house: 'context-783', photos: ['commons:Wien Zentrum ed 2009 PD a 20091007 055.JPG'],
  shop: -1, open: true, bare: [9], top: 16.2, wall: PEARL, trim: PEARLD, sashes: SEPIA,
  lines: [{ edges: [9], at: A12.at }],
  rows: [
    NONE,
    { y: [4.1, 8.3], w: 1.12, lo: 5.35, hi: 7.4, frame: 0.12, sill: true, head: 'slab', frieze: 0.12, out: 0.26, sash: [2, 3], bays: { 0: null, 1: null } },
    { y: [8.3, 12.0], w: 1.12, lo: 9.2, hi: 11.05, frame: 0.12, sill: true, head: 'slab', frieze: 0.12, out: 0.26, sash: [2, 3] },
    { y: [12.0, 16.2], w: 1.08, lo: 12.75, hi: 14.35, frame: 0.12, sill: true, head: 'slab', frieze: 0.1, out: 0.22, sash: [2, 3] },
  ],
  members: [
    A12.put('baGround12'), A12.put('baStorey12'), A12.put('baBoards12', 3.0), A12.put('baDoor12', 5.55), A12.put('baRope12'), A12.put('baStrips12'), A12.put('baDormers12'),
    { is: 'cornice', y: [15.45, 16.2], d: 0.5, under: 'none', roof: 'tile#7d4a3b' }, { is: 'sign', at: A12.on(9.2), y: 3.3, sign: { w: 1.0, h: 0.5, s: ['Specht'], m: '#d6d0bf', ink: '#8c3a33', rim: true, shape: 'oval' } },
  ],
};
pieces.baGround12 = ground(A12.long, 4.1, [
  { x: 3.0, w: 2.35, hi: 3.3, arch: true, is: 'gate', m: 'sash#2e2c2a', deep: 0.3, parts: [0.62], trim: 0.36, tm: '#b3ac9c', td: 0.13, ears: true, key: true }, { x: 7.75, w: 1.15, hi: 2.55, rise: 0.16, is: 'door', leaves: 2, m: 'sash#2d2b29', parts: [0.5], deep: 0.12 }, { x: 10.2, w: 1.15, lo: 0.85, hi: 2.55, rise: 0.16, is: 'door', leaves: 2, m: 'sash#2d2b29', parts: [0.5], deep: 0.12 }, { x: 12.7, w: 1.15, lo: 0.85, hi: 2.55, rise: 0.16, is: 'door', leaves: 2, m: 'sash#2d2b29', parts: [0.5], deep: 0.12 },
], { wall: '#cac8c1', h: 0.5, d: 0.03, gap: 0.03, from: 0.85, foot: 0.8, footM: '#aaa497', footD: 0.04 });
pieces.baStorey12 = archStorey(W12, 0.62, 3.75, 8.15, [[1.7, 1.15, 5.35, 7.4], [4.75, 1.15, 5.35, 7.4]], PEARL, PEARLD, SEPIA); pieces.baBoards12 = herringbone(1.17, 2.12, -0.24, '#3d3a37'); pieces.baDoor12 = oldDoor('sash#3c342e', '#8f8371');
pieces.baRope12 = greenRope(6.5, 13.9, 3.75, [7.2, 8.9, 11.2, 13.4]); pieces.baStrips12 = banded([[0, 0.72], [13.4, 14.12]], [[8.7, 15.2]], 0.46, PEARL, 0.04);
pieces.baDormers12 = dormers([2.4, 5.6, 8.8, 12.0].map((x): [number, number] => [x, 16.9]), -0.8, 3.0, 'tile#8d4b3c', '#cdc9c0', 1.1, 1.25);

// ---------------------------------------------------------------- 14, Zum Goldenen Löwen
const MOSS = '#a9a798', MOSSD = '#aeae9c', FAWN = '#b9a67c', SAND = '#b9ad90', A14 = line(0, 8.41, [2.1, 5.4]), B14 = line(1, 4.54, [2.27]), C14 = line(2, 13.77, [2.35, 5.35, 7.35, 9.3, 11.2, 12.95]), L14 = [A14, B14, C14];
const twin = (w: number): FrontWindow => ({ w, sash: [4, 3] });
const N14: FrontPlan = {
  house: 'context-772', photos: ['commons:Bäckerstraße 14.jpg'],
  shop: -1, open: true, bare: [9, 11, 13], top: 17.0, wall: MOSS, rough: MOSS, trim: FAWN, sashes: WHITE,
  lines: [{ edges: [9], at: A14.at }, { edges: [11], at: B14.at, rows: { 1: { ...twin(3.1), hi: 7.45 }, 2: twin(2.9), 3: twin(2.2) } }, { edges: [13], at: C14.at, rows: { 1: { bays: { 0: twin(2.35) } }, 2: { bays: { 0: twin(2.2) } }, 3: { bays: { 0: twin(2.1) } } } }],
  rows: [
    NONE,
    { y: [5.0, 8.55], w: 1.05, lo: 5.45, hi: 7.25, frame: 0.14, sill: true, head: 'slab', frieze: 0.22, carved: true, out: 0.28, sash: [2, 3] },
    { y: [8.55, 12.0], w: 1.05, lo: 9.15, hi: 10.85, frame: 0.12, sill: true, head: 'slab', frieze: 0.14, out: 0.26, sash: [2, 3] },
    { y: [12.0, 17.0], w: 1.05, lo: 12.75, hi: 14.35, frame: 0.12, sill: true, sash: [2, 3] },
  ],
  members: [
    ...L14.flatMap((l, i): FrontMember[] => [l.put(`baGround14${i}`), { is: 'belt', line: i, y: [8.42, 8.68], d: 0.07, m: '#b1b19d' }, { is: 'belt', line: i, y: [11.88, 12.12], d: 0.07, m: '#b1b19d' }, { is: 'cornice', line: i, y: [16.0, 17.0], d: 0.62, under: 'none', roof: 'tile#75503f' }]),
    B14.put('baPosts141'), C14.put('baPosts142'), C14.put('baGate14', 2.35), C14.put('baLady14', 2.35, 7.95), C14.put('baInn14'),
  ],
};
const low14 = { wall: MOSSD, h: 0.56, len: 1.5, d: 0.03, gap: 0.035, from: 0.6, foot: 0.55, footM: '#96937f', footD: 0.04 };
pieces.baGround140 = all(ground(A14.long, 5.0, [{ x: 2.1, w: 1.6, lo: 0.6, hi: 2.8, is: 'shop', kind: 'generic', m: BROWN }, { x: 5.5, w: 1.6, lo: 0.6, hi: 2.8, is: 'shop', kind: 'generic', m: BROWN }], low14), (p) => { p.box('sash#5a3a2c', 7.05, 8.25, 1.0, 2.0, 0, 0.09); p.box('#8b8f8d', 7.12, 8.18, 1.07, 1.93, 0.09, 0.093); (['#b8923e', '#7f9a55', '#a8564a', '#d1cfc6', '#4f7596', '#c0b9a0'] as string[]).forEach((m, i) => p.box(m, 7.2 + (i % 3) * 0.33, 7.45 + (i % 3) * 0.33, 1.15 + Math.floor(i / 3) * 0.38, 1.46 + Math.floor(i / 3) * 0.38, 0.093, 0.096)); });
// under the bay the wall lies back behind a flat arch on corbels
pieces.baGround141 = (p, at) => { before(-0.36, ground(B14.long, 4.2, [{ x: 2.27, w: 2.2, lo: 0.55, hi: 2.95, is: 'shop', kind: 'generic', m: BROWN }], low14))(p, at); archUnder(p); };
const archUnder = (p: Parameters<Pieces[string]>[0]): void => { const w = B14.long, d = 0.36, y0 = 3.45; const n = 12, f = (t: number): number => y0 + 0.7 * (1 - t * t), a = 0.55, b = w - 0.55, c = w / 2, h = (b - a) / 2; for (let i = 0; i < n; i++) { const [s, t] = [(i / n) * 2 - 1, ((i + 1) / n) * 2 - 1], [u, v] = [c + s * h, c + t * h]; p.quad(MOSSD, [u, f(s), 0], [v, f(t), 0], [v, 5.0, 0], [u, 5.0, 0]); p.quad(MOSSD, [u, f(s), -d], [v, f(t), -d], [v, f(t), 0], [u, f(s), 0], 0.7); if (i) p.box('#8e8d7b', u - 0.012, u + 0.012, f(s) + 0.02, f(s) + 0.48, 0, 0.004); } for (const [l, r] of [[0, a], [b, w]]) { p.flat(MOSSD, l, r, y0, 5.0, 0); p.box(FAWN, l + (l ? 0 : 0.02), r, y0 - 0.12, y0 + 0.04, -d, 0.05, true); p.box(FAWN, l + 0.06, r - 0.06, y0 - 0.5, y0 - 0.12, -d, -0.08, true); } for (const [x, s] of [[0, 1], [w, -1]]) { const q: Array<[number, number, number]> = [[x, y0, -d], [x, y0, 0], [x, 5.0, 0], [x, 5.0, -d]]; if (s > 0) p.quad(MOSSD, q[0], q[1], q[2], q[3], 0.9); else p.quad(MOSSD, q[1], q[0], q[3], q[2], 0.9); } };
pieces.baGround142 = ground(C14.long, 5.0, [{ x: 2.35, w: 1.9, hi: 3.45, arch: true, is: 'gate', m: 'sash#38302b', deep: 0.4, parts: [0.32, 0.68] }, { x: 6.5, w: 2.6, hi: 2.7, is: 'open' }, { x: 9.35, w: 0.95, lo: 0.1, hi: 2.55, arch: true, is: 'door', m: 'sash#5d2229', trim: 0.24, tm: SAND, td: 0.12, ears: true }, { x: 11.9, w: 1.5, lo: 0.6, hi: 2.65, is: 'shop', kind: 'restaurant', m: 'sash#5d2229' }], low14);
const posts14 = (x: number, top: number): Draw => mullions([[x, 5.45, top], [x, 9.15, 10.85], [x, 12.75, 14.35]], 0.16, FAWN, FAWN);
pieces.baPosts141 = posts14(2.27, 7.45); pieces.baPosts142 = posts14(2.35, 7.25);
pieces.baGate14 = columnGate(0.95, 2.5, 4.2, SAND); pieces.baLady14 = parasolLady; pieces.baInn14 = innFront(4.85, 8.15, 'OSWALD & KALB');

// ---------------------------------------------------------------- 16, the light blue house
const SKY = '#a5b8bd', CREAM = '#c9c1b0', CREAMD = '#b9ad97', E16 = 12.54, W16 = line(0, 18.9, [E16 + 3.2]), A16 = line(1, 8.98, [1.5, 4.4, 7.3]), B16 = line(2, 10.42, [1.15, 3.7, 6.6, 9.1]), L16 = [A16, B16];
const N16: FrontPlan = {
  house: 'context-771', photos: ['commons:Bäckerstraße 16.jpg', 'commons:Wien 01 Bäckerstraße a.jpg'],
  shop: -1, open: true, bare: [11, 12, 13], top: 18.7, wall: SKY, trim: CREAM, sashes: WHITE,
  lines: [{ edges: [11], at: W16.at, rows: { 1: null, 2: { w: 1.3, lo: 11.2, hi: 13.35 }, 3: null } }, { edges: [12], at: A16.at }, { edges: [13], at: B16.at }],
  rows: [
    NONE,
    { y: [4.8, 9.95], w: 1.25, lo: 5.95, hi: 8.3, frame: 0.2, sill: true, sash: [2, 3] },
    { y: [9.95, 13.75], w: 1.2, lo: 10.85, hi: 12.65, frame: 0.18, sill: true, sash: [2, 3] },
    { y: [13.75, 18.7], w: 1.15, lo: 14.9, hi: 16.4, frame: 0.17, sill: false, sash: [2, 3] },
  ],
  members: [
    ...L16.flatMap((l, i): FrontMember[] => [l.put(`baGround16${i}`), l.put(`baHoods16${i}`), { is: 'belt', line: i + 1, y: [4.5, 4.66], d: 0.12 }, { is: 'belt', line: i + 1, y: [4.66, 4.9], d: 0.28 }, { is: 'cornice', line: i + 1, y: [17.4, 18.7], d: 0.65, under: 'corbels', step: 1.35, roof: 'metal#6f6a62' }]),
    W16.put('baGround16E'), W16.put('baWall16'), { is: 'belt', line: 0, y: [4.5, 4.66], d: 0.12 }, { is: 'belt', line: 0, y: [4.66, 4.9], d: 0.28 }, { is: 'cornice', line: 0, y: [17.4, 18.7], d: 0.65, under: 'corbels', step: 1.35, roof: 'metal#6f6a62' },
    B16.put('baGate16', 2.45), B16.put('baPlates16'),
    { is: 'flag', line: 2, at: [B16.on(0.75)], y: 4.35, flag: { m: FLAG, pole: 1.6, rise: 35, w: 0.95, h: 1.45 } },
    { is: 'sign', line: 2, at: B16.on(5.2), y: 6.9, sign: { w: 1.05, h: 1.05, s: ['ÖTK'], m: '#d9dad6', ink: '#6f5a4a', shape: 'oval', rim: true } }, { is: 'sign', line: 2, at: B16.on(5.2), y: 6.0, sign: { w: 0.85, h: 0.6, s: ['ÖTK', 'KLETTERHALLE'], m: '#7a5a48', ink: '#d9cf9d', fill: 0.4 } },
  ],
};
const low16 = { wall: CREAM, h: 0.42, d: 0.045, gap: 0.05, from: 0.95, foot: 0.9, footM: '#8f8d88', footD: 0.1 }, pane16 = (x: number, w: number, enter = false): Hole => ({ x, w, lo: enter ? 0.08 : 0.35, hi: 3.45, is: 'shop', kind: 'generic', enter, m: 'metal#8b8d8a', trim: 0.24, tm: '#cbc4b4', td: 0.1 });
pieces.baGround160 = ground(A16.long, 4.8, [pane16(1.5, 1.45), pane16(4.4, 1.75), pane16(7.3, 1.45, true)], low16);
pieces.baGround161 = ground(B16.long, 4.8, [{ x: 2.45, w: 1.6, hi: 3.35, arch: true, is: 'gate', m: 'sash#2b4654', deep: 0.35, fan: 2.5, parts: [0.4] }, pane16(6.6, 1.35), pane16(9.1, 1.35)], low16);
pieces.baGround16E = ground(W16.long, 4.8, [{ x: E16 + 3.05, w: 4.9, lo: 1.1, hi: 2.66, is: 'shop', kind: 'generic', m: 'metal#7b8791' }], { ...low16, foot: 1.05, footD: 0.06 });
pieces.baWall16 = all(clubWall(E16, CREAM, SKY), banded([[E16, E16 + 0.6], [E16 + 5.57, W16.long]], [[4.95, 17.3]], 0.44, CREAM, 0.05));
const hoods16 = (xs: number[], from: number, strips: Array<[number, number]>) => all(rococoHoods(xs.map((x, i) => [x, 8.86, 0.96, (i + from) % 2 === 0]), CREAMD, SKY), knotHoods(xs.map((x) => [x, 13.12, 0.92]), CREAMD), rimmed(xs.map((x) => [x, 10.3, 1.05, 0.5]), SKY, CREAM), rimmed(xs.map((x) => [x, 14.32, 0.95, 0.5]), SKY, CREAM), sunk(xs.map((x) => [x, 1.5, 5.0, 5.7]), SKY, CREAM, 0.07, 0.1), banded(strips, [[4.95, 17.3]], 0.44, CREAM, 0.05));
pieces.baHoods160 = all(hoods16(A16.xs, 1, [[5.5, 6.2]]), sunk([[2.95, 0.9, 5.0, 5.7]], SKY, CREAM, 0.05, 0.08)); pieces.baHoods161 = all(hoods16(B16.xs, 0, [[4.8, 5.5], [9.98, 10.42]]), sunk([[2.42, 0.7, 5.0, 5.7], [7.85, 0.7, 5.0, 5.7]], SKY, CREAM, 0.05, 0.08));
pieces.baGate16 = bowGate(0.8, 2.55, CREAM); pieces.baPlates16 = clubPlates([1.0, 3.9]);

// ---------------------------------------------------------------- Dr.-Ignaz-Seipel-Platz 3 (Bäckerstraße 18), two halves with a bay each
const PUTTY = '#beb8aa', PUTTYD = '#b8b1a2', BLUSH = '#b7a69a', A18 = line(0, 17.33, [1.6, 5.35, 9.9, 14.55]), B18 = line(1, 1.9, [0.95]), C18 = line(2, 17.21, [2.7, 7.35, 11.9, 15.65]), L18 = [A18, B18, C18];
const two = (): FrontWindow => ({ w: 2.5, sash: [4, 2] }), three: FrontWindow = { w: 2.6, sash: [6, 2] }, wide18 = { 0: { bays: { 1: two(), 2: two(), 3: two() } }, 2: { bays: { 0: two(), 1: two(), 2: two() } } };
const up18 = (i: 0 | 2): Partial<FrontRow> => ({ bays: i ? { 0: two(), 1: null, 2: two() } : { 1: two(), 2: null, 3: two() } }), top18 = (i: 0 | 2): Partial<FrontRow> => ({ bays: i ? { 0: three, 1: three, 2: three } : { 1: three, 2: three, 3: three } });
const N18: FrontPlan = {
  house: 'context-770', photos: ['commons:Bäckerstraße 18.jpg', 'commons:Dr.-Ignaz-Seipel-Platz 09.JPG'],
  shop: -1, open: true, bare: [15, 17, 19], top: 25.2, wall: PUTTY, trim: PUTTYD, sashes: WHITE,
  lines: [{ edges: [15], at: A18.at, rows: { 1: wide18[0], 2: up18(0), 3: up18(0), 4: up18(0), 5: top18(0) } }, { edges: [17], at: B18.at }, { edges: [19], at: C18.at, rows: { 1: wide18[2], 2: up18(2), 3: up18(2), 4: up18(2), 5: top18(2) } }],
  rows: [
    NONE,
    { y: [4.75, 8.4], w: 1.05, lo: 5.25, hi: 7.35, frame: 0.06, sill: false, sash: [2, 2] },
    { y: [8.4, 12.2], w: 1.05, lo: 9.35, hi: 11.35, frame: 0.1, sill: true, sash: [2, 2] },
    { y: [12.2, 15.8], w: 1.05, lo: 13.0, hi: 14.9, frame: 0.1, sill: true, apron: 'panel', sash: [2, 2] },
    { y: [15.8, 19.4], w: 1.05, lo: 16.55, hi: 18.3, frame: 0.1, sill: true, apron: 'panel', sash: [2, 2] },
    { y: [19.4, 25.2], w: 1.05, lo: 20.3, hi: 21.9, frame: 0.1, sill: true, sash: [2, 2] },
  ],
  members: [
    ...L18.flatMap((l, i): FrontMember[] => [l.put(`baGround18${i}`), l.put(`baTrim18${i}`), { is: 'belt', line: i, y: [4.6, 4.85], d: 0.2, teeth: true }, { is: 'belt', line: i, y: [7.55, 7.75], d: 0.08 }, { is: 'belt', line: i, y: [8.25, 8.5], d: 0.24 }, { is: 'belt', line: i, y: [19.3, 19.6], d: 0.22 }, { is: 'belt', line: i, y: [22.6, 22.75], d: 0.08 }, { is: 'cornice', line: i, y: [23.7, 25.2], d: 0.95, under: 'corbels', roof: 'metal#6b6f6c' }]),
    A18.put('baPosts180'), C18.put('baPosts182'), A18.put('baBay18', 9.9), C18.put('baBay18', 7.35), C18.put('baInigo18', 9.9), B18.put('baDoor18', 0.95),
    ...[3.0, 7.3].map((x): FrontMember => ({ is: 'awning', line: 2, at: [C18.on(x)], w: 3.4, y: 4.3, awning: { m: '#33657a', d: 1.5, drop: 1.1, valance: 0.25, s: x < 5 ? 'SPEISEN' : 'MEHLSPEISEN', ink: '#d3dade' } })),
  ],
};
const pale18 = { wall: '#cbc8bf', foot: 0.45, footM: '#a9a69d', footD: 0.05 };
pieces.baGround180 = ground(A18.long, 4.75, [{ x: 1.7, w: 1.6, lo: 0.7, hi: 3.7, is: 'window', m: WHITE, sash: [2, 3] }, { x: 5.4, w: 2.6, lo: 0.1, hi: 3.7, is: 'shop', kind: 'generic', enter: true, m: 'sash#39403d' }, { x: 9.9, w: 2.6, lo: 0.6, hi: 3.7, is: 'shop', kind: 'generic', m: 'sash#39403d' }, { x: 14.55, w: 2.1, lo: 0.8, hi: 3.7, is: 'window', m: WHITE, sash: [3, 3] }], pale18);
pieces.baGround181 = ground(B18.long, 4.75, [{ x: 0.95, w: 1.35, hi: 3.0, is: 'gate', m: 'sash#2d2f2d', deep: 0.2, parts: [0.25] }], pale18);
pieces.baGround182 = ground(C18.long, 4.75, [{ x: 3.0, w: 3.1, lo: 0.08, hi: 4.1, is: 'shop', kind: 'restaurant', enter: true, m: 'sash#33484c' }, { x: 7.3, w: 3.1, lo: 0.6, hi: 4.1, is: 'shop', kind: 'restaurant', m: 'sash#33484c' }, { x: 9.9, w: 1.25, hi: 2.45, is: 'door', leaves: 2, m: 'sash#4a2c28' }, { x: 12.0, w: 1.15, lo: 0.5, hi: 3.9, is: 'shop', kind: 'restaurant', m: 'sash#8a6a3c' }, { x: 15.4, w: 1.6, lo: 0.7, hi: 3.7, is: 'window', m: WHITE, sash: [2, 3] }], pale18);
const trim18 = (long: number, blush: number[], fields: Array<[number, number]>, ovals: number[]): Draw => all(sunk(blush.map((x) => [x, 0.85, 8.7, 19.2]), BLUSH, PUTTYD, 0.02, 0.03), tendrilFields(fields.map(([x, w]) => [x, w, 16.2, 18.7]), PUTTYD, BLUSH), cartouches(ovals, 18.9, PUTTYD), sunk(blush.map((x) => [x, 1.0, 7.0, 7.45]), PUTTY, PUTTYD, 0.05, 0.06), (p) => { p.detail(0.06, () => { for (const x of blush) for (let k = 0; k < 4; k++) p.box(PUTTYD, x - 0.5, x + 0.5, 6.78 - k * 0.09, 6.83 - k * 0.09, 0, 0.05); }); void long; });
const rows18: Array<[number, number]> = [[5.25, 7.35], [9.35, 11.35], [13.0, 14.9], [16.55, 18.3]];
const posts18 = (pairs: number[], bayAt: number): Draw => all(mullions([...pairs.flatMap((x) => rows18.map(([a, b]): [number, number, number] => [x, a, b])), [bayAt, 5.25, 7.35]], 0.4, PUTTY, PUTTYD), mullions([...pairs, bayAt].flatMap((x): Array<[number, number, number]> => [[x - 0.45, 20.3, 21.9], [x + 0.45, 20.3, 21.9]]), 0.14, PUTTYD, PUTTYD));
pieces.baPosts180 = posts18([5.35, 14.55], 9.9); pieces.baPosts182 = posts18([2.7, 11.9], 7.35);
pieces.baTrim180 = trim18(A18.long, [3.25, 7.35, 12.45, 16.7], [[7.35, 0.8], [12.45, 0.8]], [3.25, 16.7]); pieces.baTrim181 = () => {}; pieces.baTrim182 = trim18(C18.long, [0.55, 4.8, 9.9, 14.05], [[4.8, 0.8], [9.9, 0.8]], [0.55, 14.05]);
pieces.baBay18 = all(bay({ w: 4.05, face: 3.05, d: 0.85, rows: [[8.4, 12.2], [12.2, 15.8], [15.8, 19.4]], wins: [[9.35, 11.35], [13.0, 14.9], [16.55, 18.3]], front: 2.55, side: 0.5, parts: 2, grid: [2, 2], wall: PUTTY, trim: PUTTYD, sash: WHITE, foot: 0.12, cap: 0.5, roof: 'metal#6b6f6c', ledge: 0.09, frame: 0.08, panels: PUTTYD }), keyBrackets([], PUTTYD));
pieces.baInigo18 = inigoDoor; pieces.baDoor18 = ironDoor(0.68, 3.0);

// ---------------------------------------------------------------- 22, corner of Postgasse, Gastwirtschaft Pfudl
const SHELL = '#d2cec4', SHELLD = '#ccc7bc', A22 = line(0, 5.89, [2.95]), B22 = line(1, 18.37, [1.75, 4.25, 6.75, 9.25, 11.75, 14.25, 16.7]), L22 = [A22, B22];
const N22: FrontPlan = {
  house: 'context-965', photos: ['commons:Wien, Haus Bäckerstraße 22 (Restaurant Pfudl).jpg'],
  shop: -1, open: true, bare: [8, 9], top: 24.8, wall: SHELL, trim: SHELLD, sashes: WHITE,
  lines: [{ edges: [8], at: A22.at }, { edges: [9], at: B22.at }],
  rows: [
    NONE,
    { y: [4.6, 8.9], w: 1.1, lo: 5.4, hi: 7.9, arch: true, frame: 0.18, head: 'key', sill: false, sash: [2, 2], face: 'bands', course: 0.48, deep: 0.05 },
    { y: [8.9, 12.7], w: 1.1, lo: 9.75, hi: 11.75, frame: 0.16, sill: true, apron: 'carved', head: 'slab', frieze: 0.3, carved: true, out: 0.24, sash: [2, 2], face: 'bands', course: 0.48, deep: 0.05 },
    { y: [12.7, 16.9], w: 1.1, lo: 13.55, hi: 15.55, frame: 0.18, sill: true, apron: 'carved', head: 'segment', frieze: 0.2, rise: 0.42, carved: true, out: 0.32, sash: [2, 2], face: 'plain' },
    { y: [16.9, 20.5], w: 1.08, lo: 17.6, hi: 19.4, frame: 0.18, sill: true, apron: 'carved', head: 'segment', frieze: 0.14, rise: 0.36, carved: true, out: 0.28, sash: [2, 2] },
    { y: [20.5, 24.8], w: 1.0, lo: 21.15, hi: 22.85, arch: true, frame: 0.14, sill: true, sash: [2, 1] },
  ],
  members: [
    ...L22.flatMap((l, i): FrontMember[] => [l.put(`baGround22${i}`), l.put(`baLedge22${i}`), { is: 'belt', line: i, y: [4.35, 4.7], d: 0.22 }, { is: 'belt', line: i, y: [8.75, 9.0], d: 0.18 }, { is: 'belt', line: i, y: [12.5, 12.85], d: 0.26 }, { is: 'cornice', line: i, y: [23.4, 24.8], d: 0.85, under: 'corbels', roof: 'metal#6b6f6c' }, { is: 'balcony', line: i, at: l.xs.map((_, k) => k), w: 1.2, y: 5.3, d: 0.12, rail: 'bars', drop: 0 }]),
    B22.put('baBar22', undefined, 4.75), B22.put('baLamps22'),
  ],
};
const low22 = { wall: SHELL, h: 0.46, d: 0.05, gap: 0.05, from: 1.0, foot: 0.95, footM: '#a3a9b2', footD: 0.06 }, red22 = (x: number): Hole => ({ x, w: 1.35, lo: 0.95, hi: 3.7, is: 'shop', kind: 'books', m: 'sash#7d2c38' });
pieces.baGround220 = ground(A22.long, 4.6, [{ x: 2.95, w: 3.6, lo: 0.7, hi: 3.75, is: 'shop', kind: 'books', m: 'sash#7d2c38' }], low22);
pieces.baGround221 = ground(B22.long, 4.6, [red22(1.75), red22(4.25), red22(6.75), { x: 9.25, w: 1.2, hi: 3.6, is: 'door', leaves: 2, m: 'sash#6d2430', fan: 2.6 }, ...[11.75, 14.25, 16.7].map((x): Hole => ({ x, w: 1.1, lo: 1.1, hi: 3.5, is: 'window', m: WHITE, sash: [2, 2] }))], low22);
pieces.baLedge220 = wavingLedge(A22.xs, 0.1, A22.long - 0.1, 22.55, 0.82, SHELLD); pieces.baLedge221 = wavingLedge(B22.xs, 0.1, B22.long - 0.1, 22.55, 0.82, SHELLD);
pieces.baBar22 = innBar(11.0, 17.4, 4.75); pieces.baLamps22 = wallLanterns([10.5, 13.0, 15.5, 17.9], 2.35);

// ---------------------------------------------------------------- 5
const BISQUE = '#d2cab4', HAY = '#c9b68a', HAYL = '#cebb8d', A5 = line(0, 13.22, [1.55, 4.7, 8.05, 11.45]), S5 = line(1, 13.58, [1.9, 5.15, 8.45, 11.7]);
const N5: FrontPlan = {
  house: 'context-697', photos: ['commons:Bäckerstraße 5.jpg'],
  shop: -1, open: true, bare: [1, 3], top: 19.9, wall: BISQUE, trim: HAY, sashes: WHITE,
  // on Sonnenfelsgasse no photograph: the same storeys, all hoods level
  lines: [{ edges: [1], at: A5.at }, { edges: [3], at: S5.at, rows: { 1: { bays: {} }, 2: { bays: {} } } }],
  rows: [
    NONE,
    { y: [4.6, 9.3], w: 1.15, lo: 5.85, hi: 7.95, frame: 0.18, sill: true, apron: 'panel', head: 'slab', frieze: 0.28, out: 0.34, sash: [2, 3], bays: { 1: { head: 'gable', rise: 0.42 }, 2: { head: 'gable', rise: 0.42 } } },
    { y: [9.3, 12.9], w: 1.12, lo: 9.95, hi: 11.75, frame: 0.17, sill: true, apron: 'panel', head: 'slab', frieze: 0.2, out: 0.3, sash: [2, 3], bays: { 1: { head: 'segment', rise: 0.34 }, 2: { head: 'segment', rise: 0.34 } } },
    { y: [12.9, 16.3], w: 1.1, lo: 13.6, hi: 15.2, frame: 0.16, sill: true, apron: 'panel', sash: [2, 3] },
    { y: [16.3, 19.9], w: 1.05, lo: 17.0, hi: 18.35, frame: 0.12, sill: true, sash: [2, 2] },
  ],
  members: [
    A5.put('baGround5'), S5.put('baSide5'), A5.put('baCases5'), { is: 'belt', y: [4.45, 4.8], d: 0.22 }, { is: 'belt', y: [5.55, 5.7], d: 0.1 }, { is: 'belt', y: [12.75, 12.95], d: 0.1 }, { is: 'belt', y: [16.2, 16.4], d: 0.1 }, { is: 'cornice', y: [18.95, 19.9], d: 0.6, under: 'none', roof: 'metal#77756a' },
    { is: 'sign', at: A5.on(12.75), y: 3.8, sign: { w: 0.8, h: 1.15, s: ['Mamaia', 'Zipfer'], m: '#dddcd6', ink: '#2a2a2a', rim: true, fill: 0.32 } },
  ],
};
pieces.baGround5 = all(ground(A5.long, 4.6, [
  { x: 1.0, w: 0.95, hi: 2.85, is: 'door', m: 'sash#b9b2a2', deep: 0.5 }, { x: 4.75, w: 1.0, lo: 0.1, hi: 2.95, is: 'shop', kind: 'restaurant', enter: true, m: 'sash#2b2b28' }, { x: 8.7, w: 2.45, hi: 3.65, arch: true, is: 'gate', m: 'sash#1f1f1d', deep: 0.45, trim: 0.55, tm: '#a99d88', td: 0.12, ears: true, parts: [0.5] }, { x: 12.15, w: 1.6, lo: 0.1, hi: 3.1, is: 'shop', kind: 'restaurant', enter: true, m: 'sash#2b2b28' },
], { wall: HAYL, h: 0.42, len: 1.3, d: 0.025, gap: 0.03, from: 1.1, foot: 1.05, footM: '#a39c8c', footD: 0.04 }), (p) => { p.text('#33322e', 'MAMAIA', 4.75, 3.35, 0.42, 0.03, 0.05, 6.4, true); for (const x of [6.85, 10.55]) p.arc('#8a5a4a', x, 4.05, 0, 0.13, 0.02, 0.06, 0, Math.PI * 2, 12); for (const [x, y] of [[8.1, 1.4], [8.1, 2.2]]) p.box('#b3a56a', x - 0.22, x + 0.22, y, y + 0.6, -0.42, -0.38); });
pieces.baSide5 = ground(S5.long, 4.6, [side(1.9, WHITE, HAY), { x: 5.15, w: 2.3, hi: 3.5, arch: true, is: 'gate', m: 'sash#2e2a27', deep: 0.4, trim: 0.32, tm: '#a99d88', td: 0.1, ears: true }, side(8.45, WHITE, HAY), side(11.7, WHITE, HAY)], { wall: HAYL, h: 0.42, len: 1.3, d: 0.025, gap: 0.03, from: 1.1, foot: 1.05, footM: '#a39c8c', footD: 0.04 });
pieces.baCases5 = cases([[3.7, 1.35, 0.75, 1.05], [5.95, 1.25, 0.85, 1.3]], 'sash#2b2b28', '#b7ae88');

// ---------------------------------------------------------------- 7, Haus Stampa: the long front with the arch at its end and the raised part at the other
const GREIGE = '#bfbbb0', STRAW = '#c4b48e', A7 = line(0, 7.69, [2.0, 5.5]), B7 = line(1, 10.78, [1.3, 4.8, 8.3]), C7 = line(2, 6.58, [1.4, 5.1]), L7 = [A7, B7, C7], SHUT = 'sash#54382a', S7 = line(2, 25.25, [1.75, 4.85, 7.95, 11.05, 14.2, 17.3, 20.4, 23.5]);
const rows7: FrontRow[] = [
  NONE,
  { y: [4.2, 8.45], w: 1.15, lo: 5.2, hi: 7.2, frame: 0.18, sill: true, apron: 'panel', head: 'slab', frieze: 0.2, out: 0.34, sash: [2, 3] },
  { y: [8.45, 12.15], w: 1.15, lo: 9.25, hi: 11.0, frame: 0.18, sill: true, apron: 'panel', head: 'slab', frieze: 0.18, out: 0.32, sash: [2, 3] },
  { y: [12.15, 16.0], w: 1.05, lo: 12.95, hi: 14.15, frame: 0.18, sill: false, sash: [2, 2] },
];
const belts7 = (i: number): FrontMember[] => [{ is: 'belt', line: i, y: [3.95, 4.3], d: 0.2 }, { is: 'belt', line: i, y: [8.35, 8.55], d: 0.09 }, { is: 'belt', line: i, y: [12.05, 12.25], d: 0.09 }];
const N7: FrontPlan = {
  house: 'context-696', photos: ['commons:Bäckerstr Nr 7.jpg'],
  shop: -1, open: true, bare: [3, 5, 6, 8], top: 16.0, wall: GREIGE, trim: STRAW, sashes: 'sash#a9adac',
  lines: [{ edges: [3], at: B7.at }, { edges: [5, 6], at: C7.at }, { edges: [8], at: S7.at }], rows: rows7, // on Sonnenfelsgasse no photograph: the same storeys
  members: [
    S7.put('baSide7'), ...[0, 1, 2].flatMap((i): FrontMember[] => [...belts7(i), { is: 'cornice', line: i, y: [15.0, 16.0], d: 0.7, under: 'none', roof: 'metal#7a7f7a' }]), { ...B7.put('baGround71'), line: 0 }, { ...C7.put('baGround72'), line: 1 }, { ...C7.put('baArch7', 2.75), line: 1 }, { ...C7.put('baPlanks7', 2.75), line: 1 }, { is: 'quoins', line: 1, at: [2], y: [0.4, 14.9], w: 0.75, h: 0.62, d: 0.05 },
    { is: 'sign', line: 1, at: C7.on(5.3), y: 3.65, sign: { w: 0.95, h: 0.6, s: ['VIENNA', 'BAG'], m: '#d9d8d3', ink: '#2c2c2c' } },
  ],
};
const N7A: FrontPlan = {
  house: 'context-699', photos: ['commons:Bäckerstr Nr 7.jpg'],
  shop: -1, open: true, bare: [1], top: 24.7, wall: GREIGE, trim: STRAW, sashes: 'sash#a9adac',
  lines: [{ edges: [1], at: A7.at }],
  rows: [...rows7.slice(0, 3), { ...rows7[3], y: [12.15, 16.0] }, { y: [16.0, 20.0], w: 1.05, lo: 17.1, hi: 18.6, frame: 0.16, sill: true, sash: [2, 3] }, { y: [20.0, 24.7], w: 1.05, lo: 21.0, hi: 22.5, frame: 0.16, sill: true, sash: [2, 3] }],
  members: [A7.put('baGround70'), ...belts7(0), { is: 'belt', y: [15.0, 15.5], d: 0.45 }, { is: 'belt', y: [15.5, 16.0], d: 0.7 }, { is: 'belt', y: [19.8, 20.15], d: 0.3 }, { is: 'cornice', y: [23.8, 24.7], d: 0.6, under: 'none', roof: 'metal#7a7f7a' }, { is: 'quoins', at: [-1, 2], y: [16.1, 23.7], w: 0.6, h: 0.5, d: 0.04 }],
};
const low7 = { wall: STRAW, h: 0.36, d: 0.03, gap: 0.03, from: 2.0, foot: 0.95, footM: '#a59e8f', footD: 0.03 }, pane7 = (x: number, enter = false): Hole => ({ x, w: enter ? 1.0 : 0.9, lo: enter ? 0.08 : 1.15, hi: 2.75, is: 'shop', kind: 'men', enter, m: BROWN, shutters: SHUT });
pieces.baGround70 = ground(A7.long, 4.2, [pane7(1.5), pane7(4.0, true), pane7(6.4)], low7);
pieces.baGround71 = all(ground(B7.long, 4.2, [pane7(1.4), pane7(4.0), pane7(6.5, true), pane7(9.1)], low7), letters('SCHWANDA', 4.6, 7.6, 3.2, 0.42, 0.12, '#3a322b'), letters('BERGSPORT', 3.0, 4.1, 3.24, 0.17, 0.1, '#3a322b'));
pieces.baGround72 = ground(C7.long, 4.2, [{ x: 2.75, w: 2.4, hi: 3.3, arch: true, is: 'gate', m: 'sash#6f7b78', deep: 0.35, trim: 0.34, tm: '#c4b48e', td: 0.14, key: true, ears: true, parts: [0.999] }, { x: 5.65, w: 1.1, lo: 0.1, hi: 2.7, is: 'shop', kind: 'bags', enter: true, m: BROWN }], low7);
pieces.baSide7 = ground(S7.long, 4.2, [side(1.75, BROWN, STRAW), side(4.85, BROWN, STRAW), pane7(7.95), pane7(11.05, true), { x: 14.2, w: 2.3, hi: 3.3, arch: true, is: 'gate', m: 'sash#6f7b78', deep: 0.35, trim: 0.3, tm: '#c4b48e', td: 0.1, ears: true }, side(17.3, BROWN, STRAW), side(20.4, BROWN, STRAW), { x: 23.5, w: 1.1, hi: 2.85, is: 'door', m: 'sash#6f7b78', fan: 2.2, trim: 0.16, tm: STRAW, td: 0.06 }], low7);
pieces.baArch7 = risenLedge(2.0, 4.06, 0.62, STRAW); pieces.baPlanks7 = plankGate(1.2, 2.1, -0.28, 'sash#5d6866', '#566260');

// ---------------------------------------------------------------- 9, the dark house with the Kaffee Alt Wien
const SMOKE = '#8d8579', SMOKED = '#7f776a', A9 = line(0, 25.79, [1.9, 4.55, 7.6, 11.9, 15.9, 19.1, 22.5]), B9 = line(1, 28.64, [1.9, 5.0, 8.1, 11.2, 14.3, 17.4, 20.5, 23.6, 26.7]), C9 = line(2, 26.18, [1.9, 5.1, 8.3, 11.5, 14.7, 17.9, 21.1, 24.3]);
const N9: FrontPlan = {
  house: 'context-698', photos: ['commons:Bäckerstraße Nr 9.jpg'],
  shop: -1, open: true, bare: [17, 18, 19], top: 16.3, wall: SMOKE, trim: SMOKED, sashes: 'sash#d6d3ca',
  // in the lane at its end and on Sonnenfelsgasse no photograph: the same storeys
  lines: [{ edges: [17], at: A9.at }, { edges: [18], at: B9.at, rows: { 1: { bays: {} } } }, { edges: [19], at: C9.at, rows: { 1: { bays: {} } } }],
  rows: [
    NONE,
    { y: [4.5, 8.55], w: 1.2, lo: 5.35, hi: 7.25, frame: 0.16, sill: true, head: 'slab', frieze: 0.26, out: 0.36, sash: [2, 3], bays: { 3: { w: 1.85, sash: [4, 3] } } },
    { y: [8.55, 12.1], w: 1.1, lo: 9.45, hi: 11.0, frame: 0.16, sill: false, sash: [2, 3] },
    { y: [12.1, 16.3], w: 1.1, lo: 12.85, hi: 14.25, frame: 0.16, sill: false, sash: [2, 3] },
  ],
  members: [
    A9.put('baGround9'), B9.put('baLane9'), C9.put('baSide9'), A9.put('baNiche9', 10.05, 5.25), A9.put('baCrest9', 11.9), A9.put('baKaffee9'), A9.put('baMorawa9'), A9.put('baDormer9'), { is: 'quoins', at: [-1], y: [4.6, 15.2], w: 0.75, h: 0.55, d: 0.05 },
    { is: 'belt', y: [4.4, 4.62], d: 0.07 }, { is: 'belt', y: [8.45, 8.65], d: 0.07 }, { is: 'cornice', y: [15.35, 16.3], d: 0.55, under: 'none', roof: 'metal#6a6a66' },
  ],
};
const frame9 = { trim: 0.2, tm: '#857d70', td: 0.06 }, kaffee9 = { kind: 'cafe' as const, m: 'sash#d6cfae', trim: 0.1, tm: '#d3cbab', td: 0.04 };
pieces.baGround9 = all(ground(A9.long, 4.5, [
  { x: 1.9, w: 1.25, lo: 1.0, hi: 3.0, is: 'shop', ...kaffee9 }, { x: 4.2, w: 1.15, lo: 0.1, hi: 3.0, is: 'shop', enter: true, ...kaffee9 }, { x: 7.0, w: 1.25, lo: 1.0, hi: 3.0, is: 'shop', ...kaffee9 }, { x: 10.9, w: 2.3, hi: 3.7, arch: true, is: 'gate', m: 'sash#9a6638', deep: 0.4, trim: 0.42, tm: '#77716a', td: 0.16, ears: true, key: true, parts: [0.32, 0.86] },
  { x: 15.3, w: 1.35, lo: 0.95, hi: 3.0, is: 'window', m: 'sash#cbc8be', sash: [2, 3], ...frame9 }, { x: 18.9, w: 1.5, hi: 3.2, is: 'door', leaves: 2, m: 'sash#7b4a32', fan: 2.35, bars: 'bars', ...frame9 }, { x: 22.7, w: 1.45, lo: 0.95, hi: 3.0, is: 'window', m: 'sash#cbc8be', sash: [2, 3], ...frame9 },
], { wall: SMOKE, foot: 0.65, footM: '#9b958a', footD: 0.04 }), (p) => { for (const [x, w] of [[0.65, 0.7], [3.1, 0.55], [5.5, 0.7], [8.35, 0.8]]) { p.box('#26282a', x - w / 2, x + w / 2, 0.85, 2.7, 0, 0.05); p.box('#b99a3e', x - w / 2, x + w / 2, 2.7, 3.05, 0, 0.06); for (let k = 0; k < 11; k++) p.box('#8e8c84', x - w / 2 + 0.06, x + w / 2 - 0.1 - (k % 3) * 0.05, 1.0 + k * 0.15, 1.02 + k * 0.15, 0.05, 0.053); } p.box('#6d665c', 9.7, 12.1, 4.5, 5.0, 0, 0.03); });
const low9 = { wall: SMOKE, foot: 0.65, footM: '#9b958a', footD: 0.04 }, bar9 = (x: number): Hole => ({ ...side(x, 'sash#cbc8be', '#857d70', 1.2), hi: 2.9 });
pieces.baLane9 = ground(B9.long, 4.5, B9.xs.map((x, i): Hole => i === 6 ? { x, w: 1.2, hi: 2.8, is: 'door', m: 'sash#7b4a32', fan: 2.15, ...frame9 } : bar9(x)), low9);
pieces.baSide9 = ground(C9.long, 4.5, C9.xs.map((x, i): Hole => i === 3 ? { x, w: 2.4, hi: 3.5, arch: true, is: 'gate', m: 'sash#7b4a32', deep: 0.4, trim: 0.36, tm: '#77716a', td: 0.12, ears: true, key: true } : i === 6 ? { x, w: 1.2, hi: 2.8, is: 'door', m: 'sash#7b4a32', fan: 2.15, ...frame9 } : bar9(x)), low9);
pieces.baNiche9 = oldNiche; pieces.baCrest9 = blackCrest(1.25, 7.92, 5.35); pieces.baKaffee9 = letters('KAFFEE ALT WIEN', 1.8, 7.4, 3.5, 0.42, 0.14, '#26282a'); pieces.baMorawa9 = letters('MORAWA', 17.0, 21.4, 3.65, 0.62, 0.14, '#5b5a45');
pieces.baDormer9 = dormers([[5.2, 17.1]], -0.6, 2.8, 'metal#7b8080', '#b9b7ae', 1.1, 1.2);

export const fronts: FrontPlan[] = [N6, N8, N10, N12, N14, N16, N18, N22, N5, N7, N7A, N9];

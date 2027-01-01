import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import { banded, mullions } from './lugeckPieces';
import { all, ground, type Hole, lantern, sunk } from './laneKit';
import { notches } from './schoenlaterngassePieces';
import { childrenGate, griffinGate, hungAprons, innShutters, museumGable, museumName, piercedBalcony, pipe, shellGate, swingHoods } from './kurrentgassePieces';
import { fronts as ten, pieces as piecesTen } from './kurrentgasse10';

/** Kurrentgasse from the watch museum to Judenplatz, and Schulhof 4 */
export const pieces: Pieces = { ...piecesTen };
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, WHITE = 'sash#dcdcd8', BROWN = 'sash#4a3a33';
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);
const line = (i: number, long: number, xs: number[]) => {
  const at = shares(long, xs), on = (x: number): number => spot(at, x / long);
  return { at, on, long, xs, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};
const even = (long: number, n: number): number[] => Array.from({ length: n }, (_, i) => ((i + 0.5) * long) / n);

// ---------------------------------------------------------------- 1, Uhrenmuseum in Palais Obizzi: the narrow end with its gable, long sides on both lanes
const CREAM = '#cfc6b3', STONE = '#b5b5ae', A1 = line(0, 8.92, even(8.92, 3)), B1 = line(1, 12.65, even(12.65, 4)), C1 = line(2, 4.71, [2.35]), D1 = line(3, 4.52, [2.26]), E1 = line(4, 20.96, even(20.96, 7)), L1 = [A1, B1, C1, D1, E1];
const N1: FrontPlan = {
  house: 'context-664', atticDepth: { 2: 0.3, 3: 0.28 }, photos: ['commons:Palais Obizzi Vienna July 2008 (1).JPG', 'commons:Wien 01 Kurrentgasse a.jpg'],
  shop: -1, open: true, bare: [0, 1, 2, 3, 4], top: 14.8, wall: CREAM, trim: STONE, sashes: WHITE,
  lines: L1.map((l, i) => ({ edges: [i], at: l.at })),
  rows: [
    NONE,
    { y: [4.2, 7.85], w: 1.05, lo: 4.75, hi: 6.6, frame: 0.16, sill: true, head: 'slab', frieze: 0.1, out: 0.26, sash: [2, 3] },
    { y: [7.85, 11.0], w: 1.05, lo: 8.2, hi: 9.95, frame: 0.16, sill: true, head: 'slab', frieze: 0.08, out: 0.24, sash: [2, 3] },
    { y: [11.0, 14.8], w: 1.0, lo: 11.5, hi: 13.0, frame: 0.16, sill: true, sash: [2, 3] },
  ],
  members: [
    ...L1.flatMap((l, i): FrontMember[] => [l.put(`kuGround1${i}`), l.put(`kuFields1${i}`), { is: 'belt', line: i, y: [4.0, 4.25], d: 0.12 }, { is: 'cornice', line: i, y: [13.75, 14.8], d: 0.75, under: 'none', roof: 'tile#5d4a40' }]),
    C1.put('kuStrip1C'), D1.put('kuStrip1D'), D1.put('kuGable1'), B1.put('kuPipe1', 12.45), E1.put('kuPipe1', 11.95), E1.put('kuLamp1', 4.4), D1.put('kuKerb1', 0.35), D1.put('kuKerb1', 4.2),
  ],
};
const low1 = { wall: '#b9b9b2', foot: 0.55, footM: '#a9a08d', footD: 0.04 }, arch1 = (x: number, door = false): Hole => door ? { x, w: 1.25, hi: 2.55, is: 'door', m: 'sash#3a4038', trim: 0.14, tm: STONE, td: 0.05 } : { x, w: 1.35, lo: 0.75, hi: 2.5, is: 'shop', kind: 'watches', m: 'sash#3a4038', trim: 0.14, tm: STONE, td: 0.05 };
/** blind round fields over the windows of the ground floor, sunk a little into the wall */
const blind = (xs: number[]) => all((p) => { for (const x of xs) { p.arc(STONE, x, 2.86, 0.76, 0.86, 0, 0.055, 0, Math.PI, 14); p.box(STONE, x - 0.9, x + 0.9, 2.62, 2.8, 0, 0.13, true); for (const s of [-1, 1]) p.box(STONE, x + s * 0.81 - 0.03, x + s * 0.81 + 0.03, 2.8, 2.88, 0, 0.035); } });
L1.forEach((l, i) => {
  pieces[`kuGround1${i}`] = all(ground(l.long, 4.0, l.xs.map((x, k) => arch1(x, (i === 1 && k === 2) || (i === 4 && k === 4))), low1), blind(l.xs));
  pieces[`kuFields1${i}`] = notches(l.xs.flatMap((x): Array<[number, number, number, number]> => [[x, 7.42, 0.86, 0.46], [x, 10.72, 0.86, 0.46]]), '#c9c3b2', 0.03);
});
const strips1 = (long: number, a: number, b: number) => all(banded([[0, a], [long - b, long]], [[4.3, 13.7]], 0.52, STONE, 0.05));
pieces.kuStrip1C = all(strips1(4.71, 0.4, 1.05), museumName(4.3, 6.9, 0.36, -1)); pieces.kuStrip1D = all(strips1(4.52, 1.0, 1.0), museumName(0.3, 6.9, 0.36));
pieces.kuGable1 = museumGable(4.52, 14.8, CREAM, STONE, WHITE, 'metal#4f4a45'); pieces.kuPipe1 = pipe(0.3, 13.7); pieces.kuLamp1 = lantern(3.75, 0.8, 0.85);
pieces.kuKerb1 = (p, { x0: x }) => { p.curve(() => p.lathe('#a59f92', [[0.24, 0], [0.22, 0.4], [0.17, 0.72], [0.1, 0.86], [0, 0.9]], x, 0.2, 8)); };

// ---------------------------------------------------------------- 2, Zur goldenen Schlange: joints over all the wall, on Steindlgasse six axes
const DUST = '#c6c2b5', DUSTT = '#bdb8aa', A2 = line(0, 12.51, [2.0, 5.2, 8.2, 11.1]), C2 = line(2, 16.4, [1.4, 4.1, 6.85, 9.6, 12.3, 15.0]), L2 = [A2, C2];
const N2: FrontPlan = {
  house: 'context-617', photos: ['commons:Wien 01 Steindlgasse 06 a.jpg', 'commons:Wien 01 Kurrentgasse a.jpg'],
  shop: -1, open: true, bare: [0, 1, 2, 3, 4, 5, 6, 7, 8], top: 14.6, wall: DUST, trim: DUSTT, sashes: BROWN,
  lines: [{ edges: [0], at: A2.at, rows: { 1: { bays: { 0: null } } } }, { edges: [1, 2, 3], at: [0.5], rows: { 1: null, 2: null, 3: null } }, { edges: [4, 5, 6, 7, 8], at: C2.at }],
  rows: [
    NONE,
    { y: [3.9, 7.55], w: 1.2, lo: 4.6, hi: 6.7, frame: 0.17, sill: true, head: 'slab', frieze: 0.12, out: 0.24, sash: [2, 3], face: 'bands', course: 0.56, deep: 0.035 },
    { y: [7.55, 11.15], w: 1.2, lo: 8.35, hi: 10.3, frame: 0.17, sill: true, apron: 'panel', head: 'crest', frieze: 0.14, out: 0.26, sash: [2, 3], face: 'bands', course: 0.56, deep: 0.035 },
    { y: [11.15, 14.6], w: 1.15, lo: 11.95, hi: 13.5, frame: 0.15, sill: true, apron: 'panel', sash: [2, 2], face: 'bands', course: 0.56, deep: 0.035 },
  ],
  members: [
    ...[0, 1, 2].flatMap((i): FrontMember[] => [{ is: 'belt', line: i, y: [7.3, 7.5], d: 0.14 }, { is: 'cornice', line: i, y: [13.9, 14.6], d: 0.55, under: 'none', roof: 'tile#6a5145' }]),
    A2.put('kuGround20'), { is: 'piece', name: 'kuGround21', line: 1, at: -1, y: 0 }, C2.put('kuGround22'), A2.put('kuChildren2', 2.0), A2.put('kuBars2'),
  ],
};
const low2 = { wall: DUST, h: 0.56, d: 0.04, gap: 0.05, from: 0.75, foot: 0.7, footM: '#b0a993', footD: 0.05 };
pieces.kuGround20 = ground(12.51, 3.9, [{ x: 2.0, w: 1.15, hi: 2.6, arch: true, is: 'door', m: 'sash#55564e', fan: 2.0, deep: 0.3 }, { x: 5.2, w: 1.1, lo: 0.75, hi: 2.45, is: 'window', m: WHITE, trim: 0.14, tm: DUSTT, td: 0.05, bars: 'bars' }, { x: 8.2, w: 1.1, lo: 0.75, hi: 2.45, is: 'window', m: WHITE, trim: 0.14, tm: DUSTT, td: 0.05, bars: 'bars' }, { x: 11.1, w: 1.1, lo: 0.75, hi: 2.45, is: 'window', m: WHITE, trim: 0.14, tm: DUSTT, td: 0.05, bars: 'bars' }], low2);
pieces.kuGround21 = ground(0.71, 3.9, [], { wall: DUST, foot: 0.7, footM: '#b0a993', footD: 0.05 });
pieces.kuGround22 = all(ground(16.4, 3.9, [{ x: 1.5, w: 1.0, hi: 2.5, is: 'door', m: 'sash#a9a698', trim: 0.14, tm: DUSTT, td: 0.05 }, { x: 4.1, w: 1.0, hi: 2.5, is: 'door', m: 'sash#a9a698', trim: 0.14, tm: DUSTT, td: 0.05 }, { x: 7.0, w: 1.45, lo: 0.95, hi: 2.75, arch: true, is: 'window', m: WHITE, trim: 0.24, tm: '#aea793', td: 0.05 }, { x: 11.0, w: 2.0, hi: 3.1, arch: true, is: 'gate', m: 'sash#4d392c', trim: 0.32, tm: '#aea793', td: 0.07, parts: [0.35, 0.7], deep: 0.45 }, { x: 15.0, w: 1.95, lo: 0.95, hi: 3.0, arch: true, is: 'window', m: WHITE, trim: 0.26, tm: '#aea793', td: 0.05 }], low2), (p) => { p.box('#3e4a44', 9.05, 9.6, 1.75, 2.05, 0.03, 0.07); p.box('#26334d', 10.82, 11.18, 3.42, 3.68, 0.03, 0.06); p.text('#e8e8e4', '6', 11.0, 3.48, 0.15, 0.06, 0.004); });
pieces.kuChildren2 = childrenGate(0.72, 4.1, '#d0cdc3');
pieces.kuBars2 = (p) => { for (const x of [5.2, 8.2, 11.1]) p.detail(0.04, () => { for (let i = 0; i < 6; i++) p.limb('iron#b9b7ae', [x - 0.5 + i * 0.2, 4.62, 0.06], [x - 0.5 + i * 0.2, 6.68, 0.06], 0.013, 0.013, 4); for (const y of [4.95, 5.6, 6.3]) p.box('iron#b9b7ae', x - 0.58, x + 0.58, y, y + 0.03, 0.045, 0.075); }); };

// ---------------------------------------------------------------- 4: yellow below a heavy ledge, pale above
const HONEY = '#cfc198', MIST = '#d3d1ca', MISTT = '#c6c4bd', A4 = line(0, 14.2, [1.25, 3.4, 5.8, 8.75, 11.0, 13.05]);
const N4: FrontPlan = {
  house: 'context-674', photos: ['commons:Wien01 Kurrentgasse04 2011-09-24 GuentherZ 0139.jpg', 'commons:Wien 01 Kurrentgasse a.jpg'],
  shop: -1, open: true, bare: [0], top: 17.4, wall: MIST, trim: MISTT, sashes: WHITE,
  lines: [{ edges: [0], at: A4.at }],
  rows: [
    NONE,
    { y: [3.85, 7.4], w: 1.15, lo: 4.45, hi: 6.5, frame: 0.2, sill: true, sash: [2, 3], wall: HONEY },
    { y: [7.4, 11.2], w: 1.1, lo: 8.35, hi: 10.1, frame: 0.14, sill: true, head: 'slab', frieze: 0.12, out: 0.24, sash: [2, 3], bays: { 2: { head: 'gable', rise: 0.36 }, 3: { head: 'gable', rise: 0.36 } } },
    { y: [11.2, 14.4], w: 1.1, lo: 11.95, hi: 13.4, frame: 0.14, sill: true, head: 'slab', frieze: 0.08, out: 0.2, sash: [2, 3] },
    { y: [14.4, 17.4], w: 1.05, lo: 15.0, hi: 16.05, frame: 0.12, sill: true, sash: [2, 2] },
  ],
  members: [
    A4.put('kuGround4'), { is: 'belt', y: [3.65, 3.9], d: 0.14 }, { is: 'belt', y: [7.0, 7.15], d: 0.14 }, { is: 'belt', y: [7.15, 7.45], d: 0.38 }, { is: 'belt', y: [7.75, 7.88], d: 0.08 }, { is: 'belt', y: [14.3, 14.45], d: 0.12 }, { is: 'cornice', y: [16.6, 17.4], d: 0.5, under: 'none', roof: 'metal#6f9384' },
    A4.put('kuLamp4', 4.6), { is: 'sign', at: A4.on(12.6), y: 3.25, sign: { w: 0.75, h: 0.75, s: ['gallery', 'STEINER'], m: '#dddcd8', ink: '#5a4a48', rim: true, fill: 0.34 } },
  ],
};
pieces.kuGround4 = all(ground(14.2, 3.85, [{ x: 2.0, w: 1.9, lo: 0.75, hi: 3.0, arch: true, is: 'shop', kind: 'art', m: 'sash#2b2926', trim: 0.3, tm: '#4d463f', td: 0.06 }, { x: 5.8, w: 1.4, hi: 2.75, rise: 0.16, is: 'door', leaves: 2, m: 'sash#2e2a27', trim: 0.24, tm: '#aeaca5', td: 0.08, deep: 0.3 }, { x: 10.0, w: 1.55, lo: 0.08, hi: 3.0, arch: true, is: 'shop', kind: 'art', enter: true, m: 'sash#33241f', trim: 0.27, tm: '#aeaca5', td: 0.05 }], { wall: HONEY, foot: 0.6, footM: '#b1afa9', footD: 0.05 }), (p) => {
  p.box('#aeaca5', 4.72, 6.88, 3.42, 3.56, 0, 0.2, true); p.box('#a5a39c', 4.66, 6.94, 3.56, 3.68, 0, 0.32, true); for (const s of [-1, 1]) p.box('#aeaca5', 5.8 + s * 0.98 - 0.12, 5.8 + s * 0.98 + 0.12, 0, 3.42, 0, 0.1);
  p.box('#2f2925', 1.25, 2.75, 3.3, 3.58, 0.02, 0.07); p.text('#b9a678', 'ANTIQUITÄTEN', 2.0, 3.37, 0.14, 0.07, 0.004); p.box('#26334d', 7.0, 7.4, 2.3, 2.62, 0.03, 0.06); p.text('#e8e8e4', '4', 7.2, 2.38, 0.17, 0.06, 0.004);
  for (const [x, y, w, h] of [[7.15, 1.95, 0.34, 0.17], [7.58, 1.98, 0.3, 0.12], [7.12, 1.35, 0.22, 0.48], [11.55, 1.9, 0.26, 0.32]]) p.box('#a7a49b', x - w / 2, x + w / 2, y, y + h, 0, 0.03);
});
pieces.kuLamp4 = lantern(5.6, 0.62, 0.85);

// ---------------------------------------------------------------- 6: yellow hoods on a pale wall, the inn on the ground floor
const ROSY = '#d6cfc9', SUN = '#cdb067', A6 = line(0, 10.63, [1.2, 3.2, 5.3, 7.4, 9.4]), H6 = 0.86;
const N6: FrontPlan = {
  house: 'context-669', photos: ['commons:Wien01 Kurrentgasse06 2011-09-24 GuentherZ 0136.jpg', 'commons:Wien 01 Kurrentgasse a.jpg'],
  shop: -1, open: true, bare: [0], top: 19.3, wall: ROSY, trim: SUN, sashes: BROWN,
  lines: [{ edges: [0], at: A6.at }],
  rows: [
    NONE,
    { y: [4.1, 8.3], w: 1.1, lo: 5.0, hi: 6.95, frame: 0.2, sill: true, sash: [2, 3] },
    { y: [8.3, 12.0], w: 1.1, lo: 8.95, hi: 10.75, frame: 0.18, sill: true, sash: [2, 3] },
    { y: [12.0, 15.3], w: 1.05, lo: 12.75, hi: 14.2, frame: 0.16, sill: true, sash: [2, 3], bays: {} },
    { y: [15.3, 19.3], w: 1.0, lo: 16.2, hi: 17.3, frame: 0.13, sill: true, head: 'slab', frieze: 0.05, out: 0.16, sash: [2, 2] },
  ],
  members: [
    A6.put('kuGround6'), A6.put('kuHoods6'), A6.put('kuGate6', 5.3), A6.put('kuShut6'), ...[1.4, 3.35, 7.25, 9.2].map((x) => A6.put('kuLamp6', x)), { is: 'cornice', y: [18.5, 19.3], d: 0.5, under: 'none', roof: 'metal#5f7a6d', m: ROSY },
    ...[1.75, 8.85].map((x): FrontMember => ({ is: 'awning', at: [A6.on(x)], w: 3.3, y: 3.95, z: 0.05, awning: { m: '#4a3f38', stripe: '#8a7a66', strip: 0.16, d: 1.5, drop: 0.55, valance: 0.26, cut: 'scallops' } })),
  ],
};
pieces.kuGround6 = all(ground(10.63, 4.1, [{ x: 0.95, w: 0.95, lo: 0.9, hi: 2.75, is: 'window', m: 'sash#33241d', trim: 0.13, tm: '#a99a7c', td: 0.05, sash: [2, 1] }, { x: 2.75, w: 1.05, lo: 0.85, hi: 2.75, is: 'shop', kind: 'restaurant', m: 'sash#33241d', trim: 0.13, tm: '#a99a7c', td: 0.05 }, { x: 5.3, w: 1.95, hi: 3.15, arch: true, is: 'gate', m: 'sash#26221f', deep: 0.4, parts: [0.35, 0.7] }, { x: 7.75, w: 1.0, lo: 0.08, hi: 2.75, is: 'shop', kind: 'restaurant', enter: true, m: 'sash#33241d', trim: 0.13, tm: '#a99a7c', td: 0.05 }, { x: 9.75, w: 0.8, lo: 0.9, hi: 2.75, is: 'window', m: 'sash#33241d', trim: 0.13, tm: '#a99a7c', td: 0.05, sash: [2, 1] }], { wall: '#c5ab6c', h: 0.46, d: 0.035, gap: 0.045, from: 0.55, foot: 0.5, footM: '#a3987f', footD: 0.05 }), (p) => { p.box('#c9b36a', 5.98, 6.2, 1.5, 1.68, -0.36, -0.33); });
pieces.kuHoods6 = all(swingHoods(A6.xs.map((x) => [x, 7.42, H6, 'gable']), SUN, SUN, 0.42), swingHoods(A6.xs.map((x) => [x, 11.18, H6 * 0.92, 'gable']), SUN, SUN, 0.36), swingHoods(A6.xs.map((x) => [x, 14.55, H6 * 0.82, 'gable']), SUN, SUN, 0.26), sunk(A6.xs.flatMap((x): Array<[number, number, number, number]> => [[x, 1.55, 4.25, 4.86], [x, 1.5, 8.35, 8.82], [x, 1.4, 12.15, 12.62]]), SUN, SUN, 0.09, 0.09), (p) => { for (const x of A6.xs) { p.arc(SUN, x, 4.55, 0.07, 0.13, 0.05, 0.12, 0, Math.PI * 2, 9); p.arc(SUN, x, 8.58, 0.05, 0.1, 0.05, 0.12, 0, Math.PI * 2, 8); } });
pieces.kuGate6 = shellGate(1.02, 3.95, '#a99b80', '#6d655a'); pieces.kuShut6 = innShutters([1.8, 3.62, 9.0], 0.85, 2.8, 'sash#2c2622'); pieces.kuLamp6 = lantern(3.4, 0.24, 0.42);

// ---------------------------------------------------------------- 12: the red house with the griffins over its gate
const RED = '#c09b92', REDD = '#b8928a', DOVE = '#bdb9ae', A12 = line(0, 3.42, [2.2]), B12 = line(1, 4.7, [2.35]), C12 = line(2, 14.55, [1.45, 4.3, 7.15, 10.0, 12.85]), L12 = [A12, B12, C12];
const win12 = { w: 1.12, frame: 0.17, sill: true, sash: [2, 3] as [number, number] }, twin = (o: Partial<FrontRow>): Partial<FrontRow> => ({ w: 2.35, sash: [4, 3], ...o });
const N12: FrontPlan = {
  house: 'context-613', photos: ['commons:Kurrentg 12..jpg', 'commons:1010 Kurrentgasse 12 - Putti mit Greif spielend IMG 0758.jpg', 'commons:Wien kamienica Judenpl 3-4.jpg'],
  shop: -1, open: true, bare: [0, 1, 2, 3, 4, 5, 6], top: 18.9, wall: RED, trim: DOVE, sashes: WHITE,
  lines: [{ edges: [0], at: A12.at }, { edges: [1, 2, 3, 4, 5], at: B12.at, rows: { 1: twin({}), 2: twin({}), 3: twin({}), 4: twin({ sash: [4, 2] }) } }, { edges: [6], at: C12.at }],
  rows: [
    NONE,
    { y: [4.15, 8.4], ...win12, lo: 4.95, hi: 7.1 },
    { y: [8.4, 12.0], ...win12, lo: 9.05, hi: 10.95 },
    { y: [12.0, 15.1], ...win12, lo: 12.6, hi: 14.25 },
    { y: [15.1, 18.9], ...win12, lo: 15.75, hi: 17.0, sash: [2, 2] },
  ],
  members: [
    ...L12.flatMap((l, i): FrontMember[] => [l.put(`kuGround12${i}`), l.put(`kuDress12${i}`), { is: 'belt', line: i, y: [3.95, 4.2], d: 0.12 }, { is: 'belt', line: i, y: [8.32, 8.5], d: 0.08 }, { is: 'cornice', line: i, y: [17.75, 18.9], d: 0.6, under: 'none', roof: 'tile#6b5047' }]),
    B12.put('kuGate12', 2.35), C12.put('kuPipe12', 2.85),
    { is: 'awning', line: 0, at: [A12.on(1.75)], w: 3.1, y: 3.75, awning: { m: '#6b2c33', d: 1.1, drop: 0.35, valance: 0.3, s: 'DaConte RISTORANTE', ink: '#d9d2c4', cut: 'scallops' } }, { is: 'awning', line: 2, at: [C12.on(4.4)], w: 4.6, y: 3.75, awning: { m: '#6b2c33', d: 1.1, drop: 0.35, valance: 0.3, s: 'DaConte RISTORANTE', ink: '#d9d2c4', cut: 'scallops' } },
  ],
};
const low12 = { wall: REDD, h: 0.5, d: 0.035, gap: 0.05, from: 1.0, foot: 0.95, footM: '#9ea0a2', footD: 0.05 }, inn12 = (x: number): Hole => ({ x, w: 1.0, lo: 0.95, hi: 2.6, is: 'window', m: 'sash#5a2b2c', trim: 0.17, tm: '#c9c3b2', td: 0.05, sash: [2, 2] });
pieces.kuGround120 = all(ground(3.42, 4.15, [{ x: 1.75, w: 1.55, lo: 0.06, hi: 2.75, is: 'door', leaves: 2, m: 'sash#5a2b2c', trim: 0.2, tm: '#c9c3b2', td: 0.05 }], low12), (p) => { p.box('#3a3431', 2.95, 3.3, 1.75, 2.2, 0.03, 0.08); p.box('#cfcabb', 2.99, 3.26, 1.8, 2.15, 0.08, 0.085); });
pieces.kuGround121 = ground(4.7, 4.15, [{ x: 2.35, w: 2.25, hi: 3.25, arch: true, is: 'gate', m: 'sash#2d4a4c', deep: 0.35, parts: [0.3, 0.68] }], { wall: DOVE, foot: 0.5, footM: '#aaa69b', footD: 0.05 });
pieces.kuGround122 = ground(14.55, 4.15, [inn12(1.45), inn12(4.3), { ...inn12(7.15), lo: 0.06, is: 'door' }, inn12(10.0), inn12(12.85)], low12);
/** grey strips that bind the windows of one axis together, red fields between them */
const bind = (xs: number[], half: number) => all((p) => { for (const x of xs) for (const s of [-1, 1]) for (const [a, b] of [[4.2, 8.32], [8.5, 17.75]]) p.box(DOVE, x + s * half - 0.1, x + s * half + 0.1, a, b, 0, 0.035); for (const x of xs) for (const [a, b] of [[4.2, 4.4], [8.0, 8.34], [8.5, 8.6], [11.75, 12.05], [14.7, 15.2], [17.25, 17.75]]) p.box(DOVE, x - half, x + half, a, b, 0, 0.03); });
const dress12 = (xs: number[], w: number) => { const half = w / 2 + 0.24; return all(bind(xs, half), swingHoods(xs.map((x) => [x, 7.55, half * 1.12, 'peak']), DOVE, DOVE, 0.34), swingHoods(xs.map((x) => [x, 11.38, half * 1.08, 'round']), DOVE, DOVE, 0.3)); };
pieces.kuDress120 = dress12(A12.xs, 1.12); pieces.kuDress122 = dress12(C12.xs, 1.12); pieces.kuDress121 = all(dress12(B12.xs, 2.35), mullions([[2.35, 4.95, 7.1], [2.35, 9.05, 10.95], [2.35, 12.6, 14.25], [2.35, 15.75, 17.0]], 0.2, DOVE, DOVE));
pieces.kuGate12 = griffinGate(1.3, 4.45, '#b4b0a5'); pieces.kuPipe12 = pipe(0.4, 17.7);

// ---------------------------------------------------------------- Schulhof 4: hoods in turn round and pointed, balcony of pierced stone
const CHALK = '#c9c6bd', CHALKT = '#bdb9af', X9 = [12.75, 15.3, 17.85, 20.4, 22.95], A9 = line(0, 24.27, X9), turn = (y: number, from: number, half: number): Array<[number, number, number, 'round' | 'peak']> => X9.map((x, i) => [x, y, half, (i + from) % 2 ? 'peak' : 'round']);
const N9: FrontPlan = {
  house: 'context-558', photos: ['commons:Schulhof4.jpg'],
  shop: -1, open: true, bare: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], top: 24.0, wall: CHALK, trim: CHALKT, sashes: BROWN,
  lines: [{ edges: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], at: A9.at }],
  rows: [
    NONE,
    { y: [5.2, 10.2], w: 1.2, lo: 5.85, hi: 8.65, frame: 0.15, sill: true, sash: [2, 4] },
    { y: [10.2, 15.0], w: 1.2, lo: 11.1, hi: 13.5, frame: 0.15, sill: true, sash: [2, 3] },
    { y: [15.0, 19.3], w: 1.15, lo: 16.1, hi: 17.9, frame: 0.14, sill: true, sash: [2, 3] },
    { y: [19.3, 24.0], w: 1.1, lo: 20.2, hi: 21.95, frame: 0.13, sill: true, sash: [2, 3] },
  ],
  members: [A9.put('kuGround9'), A9.put('kuDress9'), A9.put('kuBalcony9', 17.85), { is: 'belt', y: [4.75, 5.0], d: 0.16 }, { is: 'belt', y: [5.0, 5.25], d: 0.3 }, { is: 'belt', y: [18.75, 18.95], d: 0.2 }, { is: 'belt', y: [18.95, 19.3], d: 0.42 }, { is: 'cornice', y: [22.8, 24.0], d: 0.65, under: 'none', roof: 'tile#6a5145' }],
};
pieces.kuGround9 = ground(24.27, 5.2, [...[12.75, 15.0, 20.7, 22.95].map((x): Hole => ({ x, w: 1.05, lo: 1.1, hi: 3.3, is: 'window', m: BROWN, trim: 0.15, tm: CHALKT, td: 0.05, bars: 'bars' })), { x: 17.85, w: 2.2, hi: 3.9, arch: true, is: 'gate', m: 'sash#3a3029', trim: 0.25, tm: CHALKT, td: 0.1, key: true, ears: true, parts: [0.3, 0.68], deep: 0.45 }], { wall: CHALK, h: 0.5, d: 0.035, gap: 0.045, from: 0.75, foot: 0.7, footM: '#a5a298', footD: 0.06 });
pieces.kuDress9 = all(swingHoods(turn(9.35, 0, 0.95), CHALKT, CHALKT, 0.6), swingHoods(turn(14.15, 1, 0.95), CHALKT, CHALKT, 0.55), hungAprons(X9.flatMap((x): Array<[number, number, number, number]> => [[x, 10.95, 0.86, 0.75], [x, 15.95, 0.84, 0.7]]), CHALKT), sunk(X9.map((x) => [x, 1.35, 5.28, 5.7]), CHALK, CHALKT, 0.05, 0.08), banded([[11.6, 11.95], [23.85, 24.27]], [[5.3, 18.7]], 0.5, CHALKT, 0.03));
pieces.kuBalcony9 = piercedBalcony(2.15, 5.05, CHALKT);

export const fronts: FrontPlan[] = [N1, N2, N4, N6, N12, N9, ...ten];

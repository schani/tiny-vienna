import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import { Part } from '../../heroes/iconicKit';
import { all, type Bay, ground, type Hole, lantern, sunk } from './laneKit';
import { pipe, swingHoods } from './kurrentgassePieces';
import { knotHoods } from './baeckerstrassePieces';
import { leafCaps, moved } from './amHofPieces';
import { cellarLights, whiteBars } from './amHofHyatt';
import { banded, mullions } from './lugeckPieces';
import { blackletter } from './blackletter';
import { blackBalcony, bossFields, bowCrest, cornerCrown, cornerTurret, crownKeys, earHoods, giltRails, headStrips, innDoor, ivyPots, lattice, mainHoods, ridgeRail, roundBoard, roundDormers, seamAttic, shieldParapet, stems, terraceBay, wideGable } from './judenplatzPieces';

/** Judenplatz: the houses round the square that have no model of their own */
export const pieces: Pieces = {};
const even = (long: number, n: number): number[] => Array.from({ length: n }, (_, i) => ((i + 0.5) * long) / n);
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, WHITE = 'sash#dcdcd8';
const line = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long);
  return { at, on, long, xs, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};

// ---------------------------------------------------------------- 3-4, Haus der Wiener Gastwirte: pale walls and ochre dressings, round bay at the corner of Kurrentgasse; there the school of the trade with a garage
const PALE = '#d8d6cb', OCH = '#c6b091', FRAME = '#cbb698', COPPER = '#6d8f85';
const K3 = line(0, 37.19, [1.5, 4.05, 6.6, 9.1, 11.65, 14.2, 16.7, 19.25, 21.8, 24.3, 26.8, 33.6]), A3 = line(1, 21.03, [3.05, 7.81, 10.65, 13.49, 16.33, 19.17]), F3 = A3.xs.slice(1);
const plain3 = { arch: false, hi: 11.9 };
const N3: FrontPlan = {
  house: 'context-667', photos: ['commons:Wien kamienica Judenpl 3-4.jpg', 'commons:Wien 01 Kurrentgasse b.jpg'],
  shop: -1, open: true, bare: [10, 11], top: 25, wall: PALE, trim: FRAME, sashes: WHITE,
  lines: [{ edges: [10], at: K3.at, out: [[K3.on(30.2), K3.on(37.19), 0.12]], rows: { 2: { bays: { 0: plain3, 1: plain3, 2: plain3, 3: plain3 } } } }, { edges: [11], at: A3.at, out: [[A3.on(0), A3.on(6.15), 0.12]], rows: { 1: { bays: { 0: { hi: 6.75 } } }, 2: { bays: { 0: null } }, 3: { bays: { 0: null } } } }],
  rows: [
    NONE,
    { y: [4.1, 8.4], w: 1.1, lo: 4.95, hi: 7.1, frame: 0.16, sill: true, sash: [2, 3], face: 'bands', course: 0.56, deep: 0.05, wall: OCH, rough: OCH, trim: OCH },
    { y: [8.4, 13.4], w: 1.2, lo: 9.3, hi: 12.1, arch: true, frame: 0.17, sill: true, sash: [2, 4] },
    { y: [13.4, 17.5], w: 1.15, lo: 14.0, hi: 16.2, frame: 0.18, sill: true, sash: [2, 3] },
    { y: [17.5, 21.2], w: 1.1, lo: 18.1, hi: 19.95, frame: 0.17, sill: true, sash: [2, 3], face: 'joints', course: 0.56, deep: 0.02 },
    { y: [21.2, 25], w: 1.0, lo: 21.75, hi: 23.3, frame: 0.18, sill: true, sash: [2, 2], face: 'joints', course: 0.56, deep: 0.02 },
  ],
  members: [
    ...[0, 1].flatMap((i): FrontMember[] => [{ is: 'belt', line: i, y: [3.95, 4.2], d: 0.12, m: OCH }, { is: 'belt', line: i, y: [8.05, 8.4], d: 0.24, m: OCH }, { is: 'belt', line: i, y: [17.3, 17.52], d: 0.18 }]),
    { is: 'belt', line: 1, y: [8.98, 9.15], d: 0.12 }, { is: 'cornice', line: 0, y: [24.2, 25.95], d: 0.7, under: 'blocks', step: 0.5, roof: 'metal#7f8a82' }, { is: 'cornice', line: 1, y: [24.2, 25], d: 0.78, under: 'blocks', step: 0.42, roof: 'metal#64877c' },
    K3.put('juGround30'), A3.put('juGround31'), K3.put('juDress30'), A3.put('juDress31'), A3.put('juBay3', 3.05), A3.put('juAttic31'), K3.put('juAttic30'), A3.put('juDoor3', 13.49), A3.put('juName3'), K3.put('juSchool3'), K3.put('juLamp3', 24.3), K3.put('juPipe3', 29.8),
  ],
};
const low3 = { wall: OCH, h: 0.62, d: 0.05, gap: 0.05, from: 0.62, foot: 0.6, footM: '#9b9a96', footD: 0.07 }, win3 = (x: number, w = 1.5): Hole => ({ x, w, lo: 1.0, hi: 3.55, is: 'window', m: WHITE, sash: [2, 3] });
pieces.juGround31 = all(ground(21.03, 4.0, [win3(3.05, 1.3), win3(7.81), win3(10.65), { x: 13.49, w: 1.75, hi: 3.85, arch: true, is: 'door', m: 'sash#27412f', fan: 2.72, leaves: 2, trim: 0.26, tm: OCH, td: 0.1 }, win3(16.33), win3(19.17)], low3), whiteBars([[7.81, 1.5, 1.05, 3.0], [10.65, 1.5, 1.05, 3.0]], '#d6d6d1'), lattice([[16.33, 1.5, 1.05, 2.85], [19.17, 1.5, 1.05, 2.85]], '#d6d6d1'), cellarLights([[7.81, 1.3], [10.65, 1.3], [16.33, 1.3], [19.17, 1.3]].map(([x, w]) => [x, w] as [number, number]), '#9b9a96'));
pieces.juDoor3 = innDoor(0.86, 3.83, 'sash#27412f', OCH, '3·4');
const G3 = K3.xs.slice(3, 11), piers3 = [...G3.map((x) => x - 1.27), 28.05];
pieces.juGround30 = all(ground(37.19, 4.0, [{ x: 2.55, w: 2.75, hi: 2.95, is: 'gate', leaves: 1, m: 'sash#2f5a42', parts: [0.25, 0.5, 0.75] }, { x: 6.3, w: 1.2, hi: 3.0, is: 'door', m: 'sash#5b3b26', fan: 2.35 }, ...G3.map((x) => ({ ...win3(x, 1.1), hi: 3.65 })), { ...win3(33.6, 1.2) }], { wall: OCH, foot: 0.45, footM: '#9b9a96', footD: 0.05 }), (p) => {
  // flat piers with flared feet between the windows
  for (const x of piers3) { p.box(OCH, x - 0.36, x + 0.36, 1.25, 3.95, 0, 0.09); p.box(OCH, x - 0.42, x + 0.42, 1.12, 1.25, 0, 0.16, true); p.prism(OCH, [[x - 0.5, 0.45], [x + 0.5, 0.45], [x + 0.38, 1.12], [x - 0.38, 1.12]], 0, 0.14); p.box('#9b9a96', x - 0.52, x + 0.52, 0, 0.45, 0, 0.17); }
  p.detail(0.05, () => { for (const x of [...G3, 33.6]) { p.box('#2c2d2c', x - 0.42, x + 0.42, 0.2, 0.72, 0.052, 0.06); p.box('metal#8e9190', x - 0.46, x + 0.46, 0.7, 0.76, 0.05, 0.09); } });
  p.box('#cfc6ab', 4.25, 5.25, 1.35, 2.9, 0, 0.04); p.arc('#6d4a30', 4.75, 2.5, 0, 0.17, 0.04, 0.05, 0, Math.PI * 2, 12); for (let i = 0; i < 6; i++) p.box('#8a8062', 4.4, 5.1 - (i % 3) * 0.12, 1.55 + i * 0.11, 1.59 + i * 0.11, 0.04, 0.046); p.box('#2f4164', 6.18, 6.42, 3.1, 3.38, 0, 0.03); p.text('#dcdcd8', '5', 6.3, 3.16, 0.17, 0.033, 0.004);
});
pieces.juSchool3 = (p) => { p.box('#d3d3cd', 4.45, 9.5, 3.4, 4.0, 0.12, 0.2); blackletter(p, '#4d6a55', 'Gastgewerbefachschule', 4.65, 9.3, 3.55, 0.34, 0.205); };
pieces.juName3 = (p) => blackletter(p, '#38503d', 'Haus der Wiener Gastwirte', 9.1, 17.3, 7.42, 0.44, 0.1, '#2c3e30');
pieces.juLamp3 = lantern(4.0, 0.8, 0.85); pieces.juPipe3 = pipe(0.4, 24.2);
const stem3 = [...F3.map((x) => x - 1.42), 20.62];
pieces.juDress31 = all(
  mainHoods(F3.map((x, i): [number, number, boolean] => [x, 12.72, i % 2 === 0]), 1.05, 3.55, FRAME, '#c9c1ab'), knotHoods(F3.map((x): [number, number, number] => [x, 16.78, 0.88]), FRAME), swingHoods(A3.xs.map((x) => [x, 20.45, 0.84, 'round']), FRAME, FRAME, 0.36), crownKeys(A3.xs.map((x): [number, number] => [x, 23.3]), FRAME), stems(stem3, 21.9, 24.3, 0.52, FRAME),
  sunk(F3.map((x, i): [number, number, number, number] => [x, i % 2 ? 1.5 : 1.25, 8.42, 8.96]), PALE, FRAME, 0.05, 0.05),
  banded([[0, 1.05], [5.05, 6.15]], [[8.6, 17.2], [17.6, 24.1]], 0.56, PALE, 0.17), stems([0.5, 5.62], 21.4, 24.3, 0.5, FRAME));
const LK: Bay = { w: 3.35, face: 2.5, d: 1.0, round: 5, rows: [[8.5, 12.7], [12.7, 16.5]], wins: [[9.3, 11.8], [13.4, 15.6]], front: 0.95, side: 0.66, wall: PALE, trim: PALE, sash: WHITE, foot: 1.6, cap: 0.06, roof: 'metal#7f8a82', ledge: 0.12, frame: 0.1, panels: '#cfcbbb', grid: [2, 3] };
pieces.juBay3 = all(terraceBay(LK, FRAME, true), (p, { x0: x }) => { const q = new Part(); swingHoods([[0, 12.35, 0.8, 'round']], PALE, PALE, 0.4)(q, { x0: 0, x1: 0, y: 0 } as never); p.add(q, x, 0, 1.02); });
pieces.juDress30 = crownKeys(K3.xs.map((x): [number, number] => [x, 23.3]), FRAME);
pieces.juAttic31 = seamAttic(0, 21.03, 25, 28.72, 0.62, [0.62, 0], [[2.5, 1.0], [4.0, 1.0], [5.5, 1.0], [8.35, 2.35], [11.2, 2.35], [14.1, 2.5], [17.3, 2.7]], COPPER);
pieces.juAttic30 = seamAttic(30.4, 37.19, 25.9, 28.72, 0.55, [0, 0.55], [[32.0, 1.0], [33.6, 1.0], [35.2, 1.0]], COPPER);

// ---------------------------------------------------------------- 5: white, windows in threes over the shops, the corner of Parisergasse a round turret with a terrace
const CHALK = '#d3d5d7', IRONS = 'sash#33363a', SLATE = '#474b52';
const A5 = line(0, 14.4, [1.75, 5.72, 9.75]), C5 = line(1, 1.21, [0.6]), P5 = line(2, 20.83, [4.0, 6.95, 9.9, 12.85, 15.8, 18.75]), S5 = [0.5, 3.1, 8.45, 11.25], G5 = [1.45, 4.25, 7.0, 9.75, 12.45], LA5 = [2.45, 5.45, 8.4, 11.35, 14.3, 17.25, 20.3], three = { parts: 3, post: 0.35 };
const N5: FrontPlan = {
  house: 'context-878', photos: ['commons:Wien-Innenstadt, Haus Judenplatz 5.JPG', 'pmx:d14e22ae-2539-4a28-813f-4fa8da60f6a1'],
  shop: -1, open: true, bare: [13, 0, 1], top: 26.3, wall: CHALK, trim: CHALK, sashes: IRONS,
  lines: [{ edges: [13], at: A5.at, rows: { 1: { bays: { 1: { w: 3.85, sash: [6, 1], apron: undefined } } }, 2: { bays: { 1: { w: 3.8, sash: [6, 1] } } }, 3: { bays: { 1: { w: 3.75, sash: [6, 1] } } }, 4: { bays: { 1: { w: 3.5, ...three } } } } }, { edges: [0], at: C5.at, rows: { 1: null, 2: null, 3: null } }, { edges: [1], at: P5.at, rows: { 1: { apron: 'panel', face: 'plain' }, 2: { face: 'plain' }, 3: { apron: 'panel' } } }],
  rows: [
    NONE,
    { y: [8.3, 13.3], w: 1.3, lo: 9.55, hi: 11.95, frame: 0.17, apron: 'carved', head: 'none', sash: [2, 1], face: 'joints', course: 0.62, deep: 0.02 },
    { y: [13.3, 17.3], w: 1.3, lo: 13.8, hi: 16.1, frame: 0.15, sill: true, head: 'slab', frieze: 0.5, out: 0.24, sash: [2, 1], face: 'joints', course: 0.62, deep: 0.02 },
    { y: [17.3, 21.3], w: 1.25, lo: 17.85, hi: 19.85, frame: 0.14, sill: true, apron: 'carved', head: 'none', sash: [2, 1] },
    { y: [21.3, 26.3], w: 1.0, lo: 21.85, hi: 23.85, arch: true, frame: 0.16, head: 'key', sash: [2, 1], face: 'joints', course: 0.62, deep: 0.02 },
  ],
  members: [
    ...[0, 1, 2].flatMap((i): FrontMember[] => [{ is: 'belt', line: i, y: [8.3, 8.55], d: 0.2 }, { is: 'belt', line: i, y: [13.3, 13.5], d: 0.12 }, { is: 'cornice', line: i, y: [20.45, 21.35], d: 0.55, under: 'blocks', step: 0.4, roof: 'metal#8b9094' }, { is: 'cornice', line: i, y: [24.35, 25.0], d: 0.45, under: 'teeth', roof: 'metal#8b9094' }]),
    { is: 'frieze', line: 2, y: [7.72, 8.2], motif: 'rosettes', step: 0.42 },
    A5.put('juGround50'), C5.put('juGround51'), P5.put('juGround52'), A5.put('juDress50'), P5.put('juDress52'), A5.put('juBalcony5', 5.72, 8.95), A5.put('juTurret5'), A5.put('juRoof50'), P5.put('juRoof52'), C5.put('juRoof51'), C5.put('juCrown5', 0.6, 26.3), A5.put('juPots5'), P5.put('juSigns5'),
    { is: 'banner', line: 0, at: [A5.on(5.62)], y: 4.75, banner: { m: '#7c2b31', w: 0.95, h: 2.4, s: 'LA PERLA', ink: '#d8cfc4' } },
  ] as FrontMember[],
};
const high5 = { wall: CHALK, h: 0.55, d: 0.045, gap: 0.05, from: 0.2 }, low5 = { ...high5, from: 0.55, foot: 0.5, footM: '#c3c5c6', footD: 0.08 }, up5 = (x: number): Hole => ({ x, w: 1.72, lo: 0.65, hi: 3.0, rise: 0.36, is: 'window', m: IRONS, sash: [3, 2] }), shop5 = (x: number, kind: Hole['kind'], enter = false, unit?: [number, number]): Hole => ({ x, w: 1.8, lo: enter ? 0 : 0.12, hi: 3.55, is: 'shop', kind, enter, unit, m: IRONS });
pieces.juGround50 = all(moved(0, ground(14.4, 4.15, G5.map(up5), high5), 4.2), ground(14.4, 4.2, [{ x: 1.45, w: 1.72, hi: 3.55, is: 'gate', m: 'sash#2b2d30', parts: [0.28, 0.76] }, shop5(4.25, 'lace', false, [3.35, 7.9]), shop5(7.0, 'lace', false, [3.35, 7.9]), shop5(9.75, 'hair', true, [8.85, 13.35]), shop5(12.45, 'hair', false, [8.85, 13.35])], low5), giltRails(G5.map((x) => [x, 1.6, 4.9])), sunk(G5.map((x) => [x, 1.72, 3.75, 4.68]), CHALK, CHALK, 0.05, 0.08), crownKeys([1.45, 9.75].map((x) => [x, 7.42]), CHALK), (p) => {
  p.box('#bdb8a9', 8.86, 10.64, 2.62, 3.5, -0.16, -0.1); p.text('#6e5a3c', 'Dante Cancino', 9.75, 3.0, 0.24, -0.095, 0.006, 6.4, true); p.box('#8fa0c0', 13.75, 14.2, 1.7, 2.65, 0.05, 0.1); p.text('#dfe4ee', 'Dante', 13.97, 2.15, 0.1, 0.103, 0.004);
  p.box('#cfc7b2', 0.2, 0.5, 3.85, 4.1, 0.03, 0.06); p.text('#8c2f2b', '5', 0.35, 3.9, 0.16, 0.062, 0.004); p.box('#cfc7b2', 10.85, 11.6, 3.95, 4.4, 0.03, 0.07); blackletter(p, '#3b3430', 'Judenplatz', 10.9, 11.55, 4.05, 0.17, 0.072);
  // white bench under the window of the hairdresser
  for (const u of [11.75, 13.2]) { p.box('#d9d9d4', u - 0.04, u + 0.04, 0, 0.86, 0.2, 0.28); p.box('#d9d9d4', u - 0.04, u + 0.04, 0, 0.44, 0.62, 0.7); p.box('#d9d9d4', u - 0.04, u + 0.04, 0.6, 0.65, 0.2, 0.72); } p.box('#d9d9d4', 11.7, 13.25, 0.42, 0.47, 0.2, 0.7, true); p.box('#2f3032', 12.05, 12.9, 0.66, 0.84, 0.2, 0.25); p.text('#d9d9d4', 'REDKEN', 12.47, 0.7, 0.11, 0.252, 0.004);
});
pieces.juGround51 = all(ground(1.21, 4.2, [], low5), moved(0, ground(1.21, 4.15, [], high5), 4.2)); pieces.juPots5 = ivyPots([2.85, 8.4]);
const L5: Hole[] = P5.xs.map((x, i) => i === 1 || i === 4 ? { x, w: 1.75, hi: 3.0, is: 'door', leaves: 2, m: 'sash#4a4c4d', fan: 2.3, deep: 0.28 } : { x, w: 1.75, lo: 0.1, hi: 3.0, is: 'shop', kind: 'beauty', enter: i === 2, m: IRONS });
pieces.juGround52 = all(ground(20.83, 4.2, L5, low5), moved(0, ground(20.83, 4.15, P5.xs.map((x): Hole => ({ x, w: 1.5, lo: 0.75, hi: 3.15, is: 'window', m: IRONS, sash: [2, 1] })), high5), 4.2), bossFields(P5.xs.map((x) => [x, 1.72, 3.55, 4.5]), CHALK), sunk(P5.xs.map((x) => [x, 1.45, 4.52, 4.88]), CHALK, CHALK, 0.05, 0.06), crownKeys(P5.xs.map((x) => [x, 7.42]), CHALK));
pieces.juSigns5 = (p) => { for (const x of [6.95, 9.9]) { p.box('#d6d6d3', x - 0.85, x + 0.85, 2.42, 3.3, 0.02, 0.09); for (const s of [-1, 1]) p.arc('#6f6f6c', x + s * 0.07, 2.98, 0.1, 0.118, 0.09, 0.095, 0, Math.PI * 2, 14); p.text('#6f6f6c', 'BODY CONCEPT', x, 2.62, 0.1, 0.092, 0.004); } };
const all5 = (xs: number[], y0: number, y1: number) => headStrips(xs.map((x): [number, number, number] => [x, y0, y1]), CHALK);
const top5 = (xs: number[]) => all((p) => { for (const x of xs) { p.box(CHALK, x - 0.28, x + 0.28, 21.5, 24.3, 0, 0.06); p.box(CHALK, x - 0.36, x + 0.36, 24.1, 24.35, 0, 0.2, true); } }, crownKeys(xs.map((x) => [x, 23.4]), CHALK));
const flute5 = (xs: number[]) => all((p) => { for (const x of xs) { for (const u of [-0.15, 0, 0.15]) p.box(CHALK, x + u - 0.04, x + u + 0.04, 17.6, 20.0, 0, 0.05); p.box(CHALK, x - 0.3, x + 0.3, 20.0, 20.4, 0, 0.12, true); } });
const post5 = (lo: number, hi: number): Array<[number, number, number]> => [[5.0, lo, hi], [6.44, lo, hi]];
pieces.juDress50 = all(mullions([...post5(9.55, 11.95), ...post5(13.8, 16.1), ...post5(17.85, 19.85)], 0.34, CHALK, CHALK), earHoods([[1.75, 12.6, 1.0], [9.75, 12.6, 1.0]], CHALK), all5(S5, 17.4, 20.4), top5(S5), (p) => { p.box(CHALK, 3.55, 7.9, 12.55, 12.8, 0, 0.26, true); const q = new Part(); bowCrest(0.86, CHALK)(q, { x0: 0, x1: 0, y: 0 } as never); p.add(q, 5.72, 12.5, 0.05); });
pieces.juDress52 = all(earHoods(P5.xs.map((x) => [x, 12.6, 1.0]), CHALK), flute5(LA5), top5(LA5));
pieces.juBalcony5 = blackBalcony(3.1, 1.15, CHALK, '#55585c');
const T5: Bay = { w: 4, face: 3.6, d: 1.75, round: 5, rows: [[8.55, 13.35], [13.35, 17.35], [17.35, 21.2]], wins: [[9.6, 12.0], [13.95, 16.2], [17.95, 19.95]], front: 1.0, side: 0.9, wall: CHALK, trim: CHALK, sash: IRONS, foot: 1.7, cap: 0.05, roof: 'metal#8b9094', ledge: 0.14, frame: 0.1, panels: CHALK, grid: [2, 1] };
pieces.juTurret5 = cornerTurret(15.1, 2.75, -0.07, -1, T5, CHALK);
pieces.juRoof50 = all(shieldParapet(14.4, S5.concat(13.9), 25.0, 1.3, CHALK), roundDormers([1.78, 5.7, 9.7], 26.45, 0.2, '#b9bdc1', SLATE), ridgeRail(0.1, 13.6, 30.85, -1.6), (p) => { for (const x of [3.75, 7.7]) { p.box(SLATE, x - 0.85, x + 0.85, 26.5, 27.75, -1.2, -0.25, true); p.pane({ x, w: 1.4, lo: 26.65, hi: 27.6 }, -0.24, 'metal#8b9094', 2, 1); } });
pieces.juRoof52 = all(shieldParapet(20.83, LA5, 25.0, 1.3, CHALK), roundDormers([4.0, 9.9, 15.8], 26.45, 0.2, '#b9bdc1', SLATE), ridgeRail(1.6, 20.7, 30.85, -1.6));
pieces.juRoof51 = shieldParapet(1.21, [], 25.0, 1.3, CHALK); pieces.juCrown5 = cornerCrown(0.86, 2.2, CHALK, CHALK, 'metal#7f858b');

// ---------------------------------------------------------------- 10, Haus der bürgerlichen Schneider: white and smooth, four flat pilasters with leaves, a gable over the whole width, the corner round
const SNOW = '#d9dad7', ASH = 'sash#aab4ba', STONE = '#cbc9c1';
const A10 = line(0, 19.81, even(19.4, 7).map((x) => x + 0.2)), R10 = line(1, 1.83, [0.95]), Q10 = line(2, 1.95, [0.97]), F10 = line(3, 19.5, even(19.5, 7)), L10 = [A10, R10, Q10, F10];
const slab10 = { frame: 0.15, sill: true, head: 'slab' as const, frieze: 0.16, out: 0.24, sash: [2, 2] as [number, number] };
const N10: FrontPlan = {
  house: 'context-1671', photos: ['commons:Judenplatz10.jpg', 'commons:Fütterergasse 02.JPG', 'commons:Wien-Innenstadt, Blick von der Parisergasse zum Haus Judenplatz 10.JPG'],
  shop: -1, open: true, bare: [8, 9, 10, 11], top: 21.2, wall: SNOW, trim: STONE, sashes: ASH,
  lines: L10.map((l, i) => ({ edges: [8 + i], at: l.at, rows: i === 2 ? { 1: null, 2: null, 3: null, 4: null } : undefined })) as FrontPlan['lines'],
  rows: [
    NONE,
    { y: [5.05, 9.15], w: 1.2, lo: 5.5, hi: 7.9, ...slab10 },
    { y: [9.15, 13.35], w: 1.2, lo: 9.6, hi: 11.75, ...slab10 },
    { y: [13.35, 17.1], w: 1.15, lo: 14.15, hi: 15.95, ...slab10 },
    { y: [17.1, 21.2], w: 1.1, lo: 17.65, hi: 19.2, frame: 0.12, sill: true, sash: [2, 2] },
  ],
  members: [
    ...L10.flatMap((_, i): FrontMember[] => [{ is: 'belt', line: i, y: [4.8, 5.1], d: 0.16, m: SNOW }, { is: 'belt', line: i, y: [9.0, 9.32], d: 0.2, m: SNOW }, { is: 'belt', line: i, y: [13.2, 13.32], d: 0.06, m: SNOW }, { is: 'cornice', line: i, y: [20.2, 21.2], d: 0.66, under: 'corbels', step: 0.72, roof: 'metal#8a8d8c', m: SNOW }]),
    ...L10.map((l, i) => l.put(`juGround10${i}`)), A10.put('juOrder10'), A10.put('juGable10'), A10.put('juName10'), R10.put('juBoards10'), F10.put('juBoard10', 1.0, 4.1), A10.put('juPlates10'),
    { is: 'awning', line: 0, over: [A10.on(0.4), A10.on(19.3)], y: 4.55, awning: { m: '#cfccc2', d: 1.6, drop: 0.75, valance: 0.35, s: 'ELLAs', ink: '#77746c' } },
  ] as FrontMember[],
};
const low10 = { wall: SNOW, foot: 0.6, footM: '#a5a296', footD: 0.05 }, arch10 = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, hi: 3.55, arch: true, is: 'shop', kind: 'restaurant', m: 'sash#34373a', trim: 0.2, tm: SNOW, td: 0.07, ears: true, ...o });
pieces.juGround100 = ground(19.81, 5.0, A10.xs.map((x, i) => arch10(x, 1.7, { lo: 0.05, enter: i === 3, unit: [0.8, 19.0] })), low10);
pieces.juGround101 = ground(1.83, 5.0, [arch10(0.95, 1.15, { hi: 3.3, enter: true, trim: 0.16 })], low10); pieces.juGround102 = ground(1.95, 5.0, [], low10);
pieces.juGround103 = ground(19.5, 5.0, F10.xs.map((x, i) => i === 2 || i === 5 ? arch10(x, 1.5, { is: 'door', m: 'sash#5b4a3a', fan: 2.55, leaves: 2 }) : arch10(x, 1.5, { is: 'window', lo: 0.95, m: ASH, sash: [2, 3], ears: false })), low10);
const PIL = [2, 3, 4, 5].map((i) => (A10.xs[i - 1] + A10.xs[i]) / 2);
pieces.juOrder10 = all((p) => { for (const x of PIL) { p.box(SNOW, x - 0.5, x + 0.5, 9.55, 19.9, 0, 0.12); p.box(SNOW, x - 0.62, x + 0.62, 9.32, 9.45, 0, 0.24, true); p.box(SNOW, x - 0.56, x + 0.56, 9.45, 9.62, 0, 0.18, true); p.box(SNOW, x - 0.6, x + 0.6, 19.86, 20.02, 0, 0.24, true); } }, leafCaps(PIL, 19.86, 0.94, STONE), sunk(A10.xs.map((x) => [x, 1.42, 13.42, 13.95]), SNOW, SNOW, 0.04, 0.05));
pieces.juGable10 = wideGable(19.81, 21.15, 3.1, SNOW, SNOW, 'metal#8a8d8c');
pieces.juName10 = (p) => { p.text('#3a3b3c', 'HAUS DER BUERGERL. SCHNEIDER', 9.9, 8.56, 0.3, 0.02, 0.035, 9.6, true); };
pieces.juPlates10 = (p) => { for (const x of [1.55 + 1.4, 14.3]) { p.box('#d6d2c4', x - 0.42, x + 0.42, 5.25, 5.72, 0.0, 0.04); p.box('#a33a36', x - 0.42, x + 0.42, 5.25, 5.28, 0.04, 0.046); p.box('#a33a36', x - 0.42, x + 0.42, 5.69, 5.72, 0.04, 0.046); blackletter(p, '#3b3430', 'Judenplatz', x - 0.36, x + 0.36, 5.38, 0.18, 0.045); } };
pieces.juBoards10 = (p) => { p.box('#2c5d3c', 0.42, 1.48, 4.12, 4.6, 0.0, 0.05); p.text('#d6d9cf', 'ZAHNARZT', 0.95, 4.35, 0.15, 0.053, 0.004, 6.4, true); p.box('#cfcabb', 0.5, 1.4, 2.72, 3.0, -0.18, -0.13); p.text('#5a564e', 'ELLAs', 0.95, 2.78, 0.16, -0.126, 0.004); };
pieces.juBoard10 = roundBoard('ELLAs', '#c9c09c', '#5a5444', 0.5, 0.95);

export const fronts: FrontPlan[] = [N3, N5, N10];

import { type FrontMember, type FrontPlan, type FrontRow, type FrontWindow, type Pieces, spot } from '../plan';
import { all, ground, type Hole } from './laneKit';
import { moved, shoulders } from './amHofPieces';
import { archTriple, behind, type Drum, drumTower, type DrumLook, lionDrops, maiden, panelShop, ringAprons, ringGable, scrollBows, slateBox, twinBalcony } from './tuchlaubenPieces';

/** Tuchlauben, from the Graben to Hoher Markt */
export const pieces: Pieces = {};
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, WHITE = 'sash#dcdcd8';
const line = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long);
  return { at, on, long, xs, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};

// ---------------------------------------------------------------- 1, on the narrow end between Naglergasse and Bognergasse: two round towers on caryatids, a gable between them
const GREY = '#c0c0bc', GREYT = '#c6c6c2', LEAD = '#7f888b', SLATE = '#55585b', CREAM = '#cdc3a2', LOOK: DrumLook = { wall: GREY, trim: GREYT, sash: WHITE, roof: LEAD };
// left to right: the far part on Naglergasse, step, the part that stands out, step, narrow part, tower, front, tower, Bognergasse in three
const T1 = [line(0, 5.99, [1.5, 4.4]), line(1, 1.55, [0.78]), line(2, 8.0, [1.4, 4.0, 6.6]), line(3, 1.42, [0.72]), line(4, 2.83, [1.35]), line(5, 8, [4]), line(6, 6.9, [2.25, 3.45, 4.65]), line(7, 7.1, [3.5]), line(8, 4.5, [1.55, 3.55]), line(9, 4.37, [2.2]), line(10, 8.28, [1.5, 4.2, 6.9])];
const EDGES = [[29, 30], [31], [0], [1], [2], [3, 4, 5, 6, 7, 8, 9], [10], [11, 12, 13, 14, 15], [16], [17], [18]], F1 = T1[6];
const only = (o: FrontWindow | null): Record<number, FrontWindow | null> => ({ 1: o, 2: o, 3: o, 4: o }), dark = { 1: null, 2: null, 3: null, 4: null }, slit: FrontWindow = { w: 0.36, head: 'none', arch: false, frame: 0.08, sash: [1, 2] };
const three = (w: number, mid: FrontWindow, side: FrontWindow = {}) => ({ bays: { 0: { w, ...side }, 1: mid, 2: { w, ...side } } });
const N1: FrontPlan = {
  house: 'r2474003', photos: ['commons:Wien - Wohnhaus Tuchlauben 1.JPG', 'commons:Wien Tuchlauben Bognergasse Naglergasse.jpg', 'commons:Wien Innere Stadt Tuchlauben 1 961.jpg'],
  shop: -1, open: true, bare: [...EDGES.flat()], top: 27.9, back: { line: [4, 5, 7, 8, 9], down: 2.6 }, wall: GREY, trim: GREYT, sashes: WHITE,
  lines: T1.map((l, i) => ({ edges: EDGES[i], at: l.at, rows: i === 5 || i === 7 || i === 9 ? dark : i === 1 || i === 3 ? only(slit) : i === 6 ? { 1: three(0.5, { w: 0.95 }), 2: three(0.52, { w: 0.95, lo: 15.0, hi: 17.15, arch: true }, { arch: false, lo: 14.75, hi: 16.45, frame: 0.1 }), 3: three(0.55, { w: 1.0, head: 'gable', frieze: 0.42, rise: 0.42, out: 0.24 }, { head: 'slab', frieze: 0.42 }), 4: three(0.5, { w: 1.05 }) } : undefined })) as FrontPlan['lines'],
  rows: [
    NONE,
    { y: [9.0, 13.75], w: 1.05, lo: 9.7, hi: 12.2, frame: 0.12, sill: true, head: 'key', sash: [2, 2], face: 'bands', course: 0.56, deep: 0.04 },
    { y: [13.75, 18.45], w: 1.1, lo: 15.0, hi: 17.2, arch: true, frame: 0.13, apron: 'balusters', sash: [2, 3] },
    { y: [18.45, 22.95], w: 1.05, lo: 19.25, hi: 21.55, frame: 0.12, sill: true, head: 'slab', frieze: 0.4, out: 0.22, sash: [2, 2] },
    { y: [22.95, 27.9], w: 1.05, lo: 23.6, hi: 25.75, frame: 0.12, sill: true, head: 'slab', frieze: 0.24, out: 0.2, sash: [2, 2] },
  ],
  members: [
    ...[0, 1, 2, 3, 4, 6, 8, 9, 10].flatMap((i): FrontMember[] => [{ is: 'belt', line: i, y: [8.7, 9.1], d: 0.28 }, { is: 'belt', line: i, y: [13.55, 13.8], d: 0.22 }, { is: 'belt', line: i, y: [18.35, 18.55], d: 0.12 }, { is: 'cornice', line: i, y: [22.3, 23.05], d: 0.55, under: 'corbels', step: 0.62 }, { is: 'cornice', line: i, y: [27.15, 27.9], d: 0.5, under: 'none', roof: 'metal#8b9094' }]),
    F1.put('tuGround1'), F1.put('tuTowers1'), F1.put('tuBalcony1', 3.45, 13.75), F1.put('tuDress1'), F1.put('tuGable1'), F1.put('tuLetters1'), T1[8].put('tuBay1'),
    ...[0, 1, 2, 3, 4, 8, 9, 10].map((i) => T1[i].put(`tuSide1${i}`)), T1[8].put('tuRoof18'), T1[10].put('tuRoof110'), T1[2].put('tuRoof12'),
    { is: 'pilaster', line: 6, at: [F1.on(0.55), F1.on(6.35)], w: 0.55, y: [14.0, 22.3], d: 0.12, order: 'corinthian' },
  ] as FrontMember[],
};
const PANEL = '#c2c2bf', BLACK = 'sash#232426', TOWERS: Drum[] = [{ x: -1.64, z: -0.6, r: 2.2, wins: [-90, -30, 30], from: -130, to: 100 }, { x: 8.96, z: -0.5, r: 2.2, wins: [-30, 30, 90], from: -100, to: 150 }];
const LEVELS: Array<[number, number, number, number, 0 | 1 | 2 | 3]> = [[9.0, 13.75, 9.75, 12.2, 0], [13.75, 18.45, 15.0, 17.15, 1], [18.45, 22.95, 19.3, 21.5, 2], [22.95, 27.6, 23.65, 25.75, 3]];
const shop1 = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, hi: 3.45, is: 'shop', kind: 'luxury2', m: BLACK, lo: 0.06, ...o }), up1 = (x: number, w: number): Hole => ({ x, w, lo: 0.15, hi: 2.35, is: 'window', m: 'sash#cfcfcc', sash: [w > 2 ? 2 : 1, 1] });
pieces.tuGround1 = all(ground(6.9, 6.0, [shop1(0.95, 1.2, { unit: [0.35, 6.55] }), shop1(3.45, 2.5, { enter: true, unit: [0.35, 6.55] }), shop1(5.95, 1.2, { unit: [0.35, 6.55] })], { wall: PANEL }), moved(0, ground(6.9, 2.75, [up1(0.95, 1.2), up1(3.45, 2.9), up1(5.95, 1.2)], { wall: PANEL }), 6.0), shoulders([[0.95, 0.6, 8.35], [3.45, 1.45, 8.35], [5.95, 0.6, 8.35]], GREYT, PANEL), panelShop(6.9, [[0.17, 0.32], [1.87, 0.5], [5.03, 0.5], [6.73, 0.32]], 3.5, 6.0, PANEL),
  behind([[-2.01, -2.37], [-2.1, -1.5], [-0.7, 0], [0, 0]], 8.95, GREY), behind([[6.9, 0], [7.4, 0], [9.9, -1.25], [10.26, -1.9]], 8.95, GREY), lionDrops([-0.36], 7.9, GREYT, -1), lionDrops([7.2], 7.9, GREYT, 1));
pieces.tuTowers1 = all(...TOWERS.map((t) => drumTower(t, LEVELS, 34.9, LOOK)), maiden(-1.8, -0.35, [2.95, 7.4, 8.9], -0.72, 2.2, -1.64, -0.6, CREAM, GREY, 1), maiden(8.95, -0.12, [2.95, 7.4, 8.9], 0.45, 2.2, 8.96, -0.5, CREAM, GREY, -1));
pieces.tuBalcony1 = twinBalcony(0.6, 6.3, 1.2, GREYT, '#c9bc96');
pieces.tuDress1 = all(archTriple(3.45, 15.0, 17.15, 1.2, GREYT), ringAprons([[0.55, 26.4], [6.35, 26.4]], GREYT));
pieces.tuGable1 = all(ringGable(3.45, 2.95, 27.85, 34.0, GREY, GREYT, LEAD), slateBox(-0.4, 7.4, 27.9, 31.3, -0.7, -1.7, 5.2, SLATE, LEAD, [0.6, 6.3]));
pieces.tuLetters1 = (p) => { p.text('#26272a', 'CHANEL', 3.45, 3.72, 0.3, 0.02, 0.05, 6.4); };
pieces.tuBay1 = (p) => { drumTower({ x: 6.55, z: -1.15, r: 2.15, wins: [-52, 8, 68], from: -75, to: 95 }, LEVELS, 33.4, LOOK)(p, { x0: 0, x1: 0, y: 0 } as never); p.curve(() => p.lathe(GREY, [[0.2, 6.9], [0.5, 7.1], [0.75, 7.6], [1.3, 8.2], [1.9, 8.6], [2.35, 8.85], [2.38, 9.0], [2.1, 9.1]], 6.55, -1.15, 22)); };
// ground floors on the lanes: shop panes between grey strips, round-shouldered windows above
const side1 = (long: number, list: Pt1[]) => all(ground(long, 6.0, list.map(([x, w]) => shop1(x, w, { kind: 'luxury2' })), { wall: PANEL }), moved(0, ground(long, 2.75, list.map(([x, w]) => up1(x, w)), { wall: PANEL }), 6.0), panelShop(long, [[0.14, 0.28], [long - 0.14, 0.28], ...list.slice(1).map(([x, w], i): Pt1 => [(x - w / 2 + list[i][0] + list[i][1] / 2) / 2, 0.34])], 3.5, 6.0, PANEL));
type Pt1 = [number, number];
const LOW1: Record<number, Pt1[]> = { 0: [[1.5, 2.1], [4.4, 2.1]], 1: [], 2: [[1.4, 1.9], [4.0, 1.9], [6.6, 1.9]], 3: [], 4: [[1.4, 1.9]], 8: [[1.3, 1.8], [3.4, 1.8]], 9: [[2.2, 2.9]], 10: [[1.5, 2.1], [4.2, 2.1], [6.9, 2.0]] };
for (const [k, list] of Object.entries(LOW1)) { const l = T1[Number(k)], arched = [1, 3, 9].includes(Number(k)) ? [] : l.xs; pieces[`tuSide1${k}`] = all(side1(l.long, list), scrollBows(arched.map((x) => [x, 15.0, 17.2]), 0.62, GREYT), ringAprons((arched.length > 1 ? arched.slice(1).map((x, i) => (x + arched[i]) / 2) : []).map((x) => [x, 26.4]), GREYT)); }
pieces.tuRoof18 = slateBox(0.2, 8.9, 27.9, 31.0, -0.6, -1.6, 4.4, SLATE, LEAD, [1.2, 2.3, 3.4]); pieces.tuRoof110 = () => undefined; pieces.tuRoof12 = () => undefined;

export const fronts: FrontPlan[] = [N1];

import { type FrontMember, type FrontPlan, type FrontRow, type FrontWindow, type Pieces, spot } from '../plan';
import { type V3 } from '../../heroes/iconicKit';
import { all, ground, type Hole } from './laneKit';
import { hungAprons, pipe, swingHoods } from './kurrentgassePieces';
import { banded, mullions } from './lugeckPieces';
import { keys, moved, shoulders } from './amHofPieces';
import { archTriple, behind, type Drum, drumTower, type DrumLook, lionDrops, maiden, panelShop, ringAprons, ringGable, scrollBows, slateBox, twinBalcony } from './tuchlaubenPieces';
import { archBars, bandGate, beadArch, bellGable, type Bow, bowPairs, bowRail, bowRing, crestLedge, drops, eggBand, fields, flowerUrns, frameEars, garlandArch, hermStrips, madonnaOval, marbleBand, metalLoft, plainDormers, plainHoods, rayBoard, rayFloor, roundBay, shellFoot, shieldPiers, shoulderSprigs, softBay, softRing, swungParapet, tailBrackets, vineHood } from './tuchlaubenMiddle';
import { front as N8, pieces as pieces8 } from './schoenbrunnerhaus';
import { fronts as west, pieces as piecesWest } from './tuchlaubenWest';
import { fronts as east, pieces as piecesEast } from './tuchlaubenEast';
import { fronts as south, pieces as piecesSouth } from './tuchlaubenSouth';
import { fronts as north, pieces as piecesNorth } from './tuchlaubenNorth';
import { fronts as hof, pieces as piecesHof } from './tuchlaubenhof';

/** Tuchlauben, from the Graben to Hoher Markt */
export const pieces: Pieces = { ...pieces8, ...piecesWest, ...piecesEast, ...piecesSouth, ...piecesNorth, ...piecesHof };
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, WHITE = 'sash#dcdcd8';
const line = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long);
  return { at, on, long, xs, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};

// ---------------------------------------------------------------- 1, on the narrow end between Naglergasse and Bognergasse: two round towers on caryatids, a gable between them
const GREY = '#c0c0bc', GREYT = '#c6c6c2', LEAD = '#7f888b', SLATE = '#55585b', CREAM = '#cbc5b4', LOOK: DrumLook = { wall: GREY, trim: GREYT, sash: WHITE, roof: LEAD };
// left to right: the far part on Naglergasse, step, the part that stands out, step, narrow part, tower, front, tower, Bognergasse in three
const T1 = [line(0, 5.99, [1.5, 4.4]), line(1, 1.55, [0.78]), line(2, 8.0, [1.4, 4.0, 6.6]), line(3, 1.42, [0.72]), line(4, 2.83, [1.35]), line(5, 8, [4]), line(6, 6.9, [2.25, 3.45, 4.65]), line(7, 7.1, [3.5]), line(8, 4.5, [1.55, 3.55]), line(9, 4.37, [2.2]), line(10, 8.28, [1.5, 4.2, 6.9])];
const EDGES = [[29, 30], [31], [0], [1], [2], [3, 4, 5, 6, 7, 8, 9], [10], [11, 12, 13, 14, 15], [16], [17], [18]], F1 = T1[6];
const only = (o: FrontWindow | null): Record<number, FrontWindow | null> => ({ 1: o, 2: o, 3: o, 4: o }), dark = { 1: null, 2: null, 3: null, 4: null }, slit: FrontWindow = { w: 0.36, head: 'none', arch: false, frame: 0.08, sash: [1, 2] };
const three = (w: number, mid: FrontWindow, side: FrontWindow = {}) => ({ bays: { 0: { w, ...side }, 1: mid, 2: { w, ...side } } });
const N1: FrontPlan = {
  house: 'r2474003', photos: ['commons:Wien - Wohnhaus, Tuchlauben 1.JPG', 'commons:Wien Tuchlauben Bognergasse Naglergasse.jpg', 'commons:Wien Innere Stadt Tuchlauben 1 961.jpg'],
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
pieces.tuBalcony1 = twinBalcony(0.6, 6.3, 1.2, GREYT, '#c8c1ac');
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

// ---------------------------------------------------------------- 18, cream house with a bay on a fluted shell; three shops in dark metal below
const C18 = '#ccc4b4', CT18 = '#cfc8b6', S18 = '#bcb4a0', A18 = line(0, 12.19, [2.35, 6.1, 9.84]), P18 = [2.35, 9.84], pair = (xs: number[], d: number, long: number): number[] => xs.flatMap((x) => [(x - d) / long, (x + d) / long]);
const N18: FrontPlan = {
  house: 'context-615', photos: ['commons:Tuchlauben 18.jpg', 'commons:Haus-Tuchlauben 18-01.jpg'], shop: -1, open: true, bare: [0], top: 27.7, wall: C18, trim: CT18, sashes: WHITE, rough: S18,
  lines: [{ edges: [0], at: A18.at }],
  rows: [
    NONE,
    { y: [4.7, 8.95], w: 2.5, lo: 5.05, hi: 7.95, arch: true, frame: 0, head: 'none', sash: [3, 2], face: 'bands', course: 0.5, deep: 0.05, wall: S18, rough: S18 },
    { y: [8.95, 13.2], at: pair(P18, 0.62, 12.19), w: 0.98, lo: 10.05, hi: 12.25, frame: 0.12, head: 'none', apron: 'carved', sash: [1, 2], face: 'bands', course: 0.48, deep: 0.05, rough: C18 },
    { y: [13.2, 17.6], at: pair(P18, 0.55, 12.19), w: 0.86, lo: 14.35, hi: 16.35, arch: true, frame: 0.13, head: 'key', sash: [2, 2], face: 'joints', course: 0.36 },
    { y: [17.6, 21.8], at: pair(P18, 0.55, 12.19), w: 0.86, lo: 18.75, hi: 20.7, arch: true, frame: 0.13, head: 'key', sill: true, sash: [2, 2], face: 'joints', course: 0.36 },
    { y: [21.8, 27.7], at: [...pair([2.35], 0.58, 12.19), 6.1 / 12.19, ...pair([9.84], 0.58, 12.19)], w: 0.8, lo: 22.75, hi: 24.5, frame: 0.12, sill: true, head: 'none', sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [8.7, 9.05], d: 0.2 }, { is: 'belt', y: [9.75, 9.88], d: 0.1 }, { is: 'belt', y: [12.95, 13.38], d: 0.32 }, { is: 'belt', y: [21.55, 22.05], d: 0.3, teeth: true }, { is: 'cornice', y: [26.9, 27.7], d: 0.85, under: 'none', roof: 'metal#4a4a4c' },
    A18.put('tuGround18'), A18.put('tuDress18'), A18.put('tuBay18'), A18.put('tuTop18'), A18.put('tuHood18', 1.75, 3.1),
  ],
};
const DARK18 = '#2b2e2d', RED18 = 'sash#3b2724';
pieces.tuGround18 = all(ground(12.19, 4.7, [{ x: 2.25, w: 3.5, lo: 0.1, hi: 3.0, is: 'shop', kind: 'jewelry', m: 'sash#24372f', enter: true }, { x: 6.15, w: 3.5, lo: 0.08, hi: 4.35, is: 'shop', kind: 'fashion2', m: 'sash#202123', enter: true }, { x: 10.05, w: 3.7, lo: 0.08, hi: 4.45, is: 'shop', kind: 'shoes', m: RED18, enter: true }], { wall: DARK18 }), (p) => {
  const g = '#24372f'; for (const x of [0.28, 4.12]) { p.box(g, x - 0.2, x + 0.2, 0, 4.05, 0, 0.16); p.box(g, x - 0.14, x + 0.14, 0.6, 3.7, 0.16, 0.19, true); } p.box(g, 0.05, 4.35, 3.05, 4.05, 0, 0.12); for (const x of [1.0, 2.2, 3.4]) p.box(g, x - 0.5, x + 0.5, 3.75, 3.95, 0.12, 0.16, true); p.box(g, 0, 4.4, 4.05, 4.2, 0, 0.34, true); p.box(g, 0.05, 4.35, 4.2, 4.5, 0, 0.2, true);
  p.box('#1c1d1f', 5.25, 6.05, 2.3, 4.3, 0.02, 0.1); [...'emis'].forEach((c, i) => p.text('#d9d9d6', c, 5.65, 3.78 - i * 0.46, 0.3, 0.1, 0.01)); p.box('#1c1d1f', 4.38, 7.98, 4.4, 4.62, 0, 0.12); for (const y of [2.35, 3.55]) p.box('#3b2724', 8.2, 11.9, y, y + 0.07, 0, 0.09); for (const x of [8.14, 11.96]) p.box('#3b2724', x - 0.08, x + 0.08, 0, 4.6, 0, 0.13); p.box('#3b2724', 8.06, 12.04, 4.5, 4.66, 0, 0.13);
});
pieces.tuHood18 = vineHood(1.0, 1.1, 0.78, 'GALERIE');
pieces.tuDress18 = all(archBars([2.35, 6.1, 9.84].map((x) => [x, 0.42, 6.68, 7.84]), WHITE), beadArch([[2.35, 2.5, 7.95], [6.1, 2.5, 7.95], [9.84, 2.5, 7.95]], 4.7, '#c3b99f'), keys([[2.35, 12.4, 12.95], [9.84, 12.4, 12.95]], CT18), bowPairs([[2.35, 1.28, 14.3, 16.8, 0], [9.84, 1.28, 14.3, 16.8, 0]], CT18, true), bowPairs([[6.1, 0.76, 14.3, 16.8, 0.75]], CT18, false), shoulderSprigs([[2.35, 1.15, 20.5], [9.84, 1.15, 20.5]], 0.02, CT18), shoulderSprigs([[6.1, 0.72, 20.5]], 0.77, CT18),
  (p) => { for (const [a, b, z] of [[1.3, 3.4, 0.2], [8.8, 10.9, 0.2], [5.58, 6.62, 0.97]]) p.balustrade(CT18, a, b, 13.38, 0.88, z - 0.05, 0.26, 0.2); });
const RING18: Array<[number, number]> = [[0, -0.36], [0.1, -0.3], [0.16, -0.12], [0.3, 0], [0.3, 0.12], [0, 0.18]];
pieces.tuBay18 = all(softBay(6.1, 1.62, 0.75, [[9.0, 13.2], [13.2, 17.6], [17.6, 21.75]], [[1.0, 10.05, 12.25, false], [0.92, 14.35, 16.35, true], [0.92, 18.75, 20.7, true]], C18, CT18, WHITE), shellFoot(6.1, 1.62, 0.75, 7.98, 9.0, CT18), softRing(6.1, 1.62, 0.75, 9.0, [[0, -0.14], [0.14, -0.1], [0.2, 0.02], [0, 0.1]], CT18), softRing(6.1, 1.62, 0.75, 9.8, [[0, -0.06], [0.1, -0.04], [0.1, 0.06], [0, 0.08]], CT18), softRing(6.1, 1.62, 0.75, 13.22, RING18, CT18), softRing(6.1, 1.62, 0.75, 21.85, [...RING18.slice(0, 5), [-0.7, 0.2]], CT18), bowRail(6.1, 0.85, 0.85, 22.0, CT18));
pieces.tuTop18 = all(hermStrips([0.4, 4.25, 7.95, 11.8], 22.05, 26.9, CT18), drops([1.7, 3.0, 5.5, 6.7, 9.2, 10.5], 26.9, CT18), metalLoft(0.02, 12.17, 27.7, 29.75, [2.9, 9.6], '#434448'));

// ---------------------------------------------------------------- 19, white baroque house: hoods that swing, a Madonna over the gate
const W19 = '#cfcfcc', T19 = '#d4d4d1', CAP19 = 'metal#7b7f83', L19 = [line(0, 5.81, [1.25, 3.75]), line(1, 0.44, [0.22]), line(2, 3.86, [1.18, 2.68]), line(3, 0.43, [0.21]), line(4, 6.37, [2.0, 4.45])];
const none19 = { 1: null, 2: null, 3: null, 4: null };
const N19: FrontPlan = {
  house: 'context-668', photos: ['commons:Tuchlauben 19.jpg', 'commons:Haus-Tuchlauben 19-01.jpg', 'commons:Tuchlauben 19, Madonnamedaillon im 1. Stock 01.jpg'], shop: -1, open: true, bare: [2, 3, 4, 5, 6], top: 19.4, wall: W19, trim: T19, sashes: WHITE,
  lines: L19.map((l, i) => ({ edges: [i + 2], at: l.at, rows: i % 2 ? none19 : i === 2 ? { 1: { w: 1.12 }, 2: { w: 1.08 }, 3: { w: 1.05 }, 4: { w: 1.02 } } : undefined })) as FrontPlan['lines'],
  rows: [
    NONE,
    { y: [4.6, 8.6], w: 1.2, lo: 5.05, hi: 7.3, frame: 0.13, sill: true, head: 'none', sash: [2, 2] },
    { y: [8.6, 12.35], w: 1.15, lo: 9.05, hi: 11.05, frame: 0.12, sill: true, head: 'none', apron: 'panel', sash: [2, 2] },
    { y: [12.35, 15.7], w: 1.12, lo: 12.85, hi: 14.55, frame: 0.12, sill: true, head: 'none', sash: [2, 2] },
    { y: [15.7, 19.4], w: 1.08, lo: 16.15, hi: 17.7, frame: 0.12, sill: true, head: 'none', sash: [2, 2] },
  ],
  members: [
    ...[0, 1, 2, 3, 4].flatMap((i): FrontMember[] => [...(i === 2 ? [] : [{ is: 'belt', line: i, y: [4.4, 4.62], d: 0.16 } as FrontMember]), { is: 'cornice', line: i, y: [18.75, 19.4], d: 0.42, under: 'none', roof: 'metal#7b7f83' }]),
    ...[0, 1, 2, 3, 4].map((i) => L19[i].put(`tuNo19${i}`)), L19[2].put('tuMadonna19', 1.93, 7.72), L19[4].put('tuBoard19', 3.3, 3.62), L19[4].put('tuPipe19', 6.22),
  ],
};
const arch19 = (x: number, w: number, kind: Hole['kind'], enter = false): Hole => ({ x, w, hi: 3.2, arch: true, is: 'shop', kind, enter, m: 'sash#d2d2cf', trim: 0.2, tm: '#a59f94', td: 0.05 }), GROUND19 = { wall: W19, foot: 0.35, footM: '#b3b1ab', footD: 0.04 };
const ear19 = (xs: number[], w: number): V3[] => xs.flatMap((x): V3[] => [[x, w / 2, 11.0], [x, w / 2 - 0.02, 14.5], [x, w / 2 - 0.04, 17.65]]);
pieces.tuNo190 = all(plainHoods([[1.25, 1.95, 14.92], [3.75, 1.95, 14.92]], T19, CAP19), ground(5.81, 4.6, [arch19(1.25, 1.75, 'restaurant'), arch19(3.85, 2.0, 'restaurant', true)], GROUND19), swingHoods([[1.25, 7.72, 0.86, 'peak'], [3.75, 7.72, 0.86, 'peak']], T19, W19, 0.36, CAP19), crestLedge(0, 5.81, 11.62, [[1.25, 0.86], [3.75, 0.86]], T19, CAP19), banded([[4.98, 5.79]], [[4.7, 8.5], [8.6, 11.5], [12.4, 18.6]], 0.52, T19, 0.05), frameEars(ear19([1.25, 3.75], 1.15), T19), hungAprons([[1.25, 16.05, 0.66, 0.4], [3.75, 16.05, 0.66, 0.4]], T19), plainDormers([1.2, 4.3], 20.3, 0.85, T19, T19, WHITE, 'tile#6e4a3e'),
  (p) => { p.text('#1f2022', 'HUMMUSBAR', 3.05, 3.62, 0.44, 0.02, 0.08, 6.4); p.arc('#dededb', 1.05, 3.84, 0, 0.3, 0.02, 0.09, 0, Math.PI * 2, 16); p.arc('#1f2022', 1.05, 3.84, 0.27, 0.31, 0.02, 0.1, 0, Math.PI * 2, 16); p.text('#1f2022', 'HUNGRY', 1.05, 3.86, 0.1, 0.092, 0.004); p.text('#1f2022', 'GUY', 1.05, 3.7, 0.1, 0.092, 0.004); });
for (const i of [1, 3]) pieces[`tuNo19${i}`] = all(ground(L19[i].long, 4.6, [], GROUND19), crestLedge(0, L19[i].long, 11.62, [], T19, CAP19));
pieces.tuNo192 = all(plainHoods([[1.93, 3.2, 14.92]], T19, CAP19), ground(3.86, 4.6, [{ x: 1.93, w: 2.3, hi: 3.7, arch: true, is: 'gate', leaves: 2, m: '#3c2e25', deep: 0.28 }], GROUND19), bandGate(1.93, 1.15, 3.7, 4.1, 4.62, 3.86, '#bdbcb7', '19'), crestLedge(0, 3.86, 11.62, [[1.18, 0.72], [2.68, 0.72]], T19, CAP19), frameEars([[1.18, 0.5, 14.5], [2.68, 0.5, 14.5], [1.18, 0.48, 17.65], [2.68, 0.48, 17.65]], T19), hungAprons([[1.93, 16.05, 1.36, 0.4]], T19), plainDormers([1.93], 19.9, 0.9, T19, T19, WHITE, 'tile#6e4a3e'));
pieces.tuMadonna19 = madonnaOval(1.42, T19, CAP19, '#a3937a');
pieces.tuNo194 = all(plainHoods([[2.0, 1.95, 14.92], [4.45, 1.95, 14.92]], T19, CAP19), ground(6.37, 4.6, [arch19(1.95, 1.9, 'art', true), arch19(4.6, 2.25, 'art')], GROUND19), swingHoods([[2.0, 7.72, 0.9, 'peak'], [4.45, 7.72, 0.9, 'peak']], T19, W19, 0.36, CAP19), crestLedge(0, 6.37, 11.62, [[2.0, 0.9], [4.45, 0.9]], T19, CAP19), banded([[0.02, 0.86]], [[4.7, 8.5], [8.6, 11.5], [12.4, 18.6]], 0.52, T19, 0.05), frameEars(ear19([2.0, 4.45], 1.15), T19), hungAprons([[2.0, 16.05, 0.66, 0.4], [4.45, 16.05, 0.66, 0.4]], T19), plainDormers([1.6, 4.6], 20.3, 0.85, T19, T19, WHITE, 'tile#6e4a3e'));
pieces.tuBoard19 = rayBoard(4.0, 0.62, 'BILDER', 'macher'); pieces.tuPipe19 = pipe(0.4, 19, 'metal#94989a');

// ---------------------------------------------------------------- 21, "Zum schwarzen Bock": green marble, glass, a round bay under a swung gable
const G21 = '#bbb7ae', T21 = '#c1bdb4', M21 = '#222d29', LID = '#7e898c', A21 = line(0, 15.3, [2.95, 7.65, 12.35]), U21 = pair([2.95, 12.35], 0.72, 15.3), BOW: Bow = { x: 7.65, half: 1.95, d: 1.0, n: 3, w: 1.0 };
const N21: FrontPlan = {
  house: 'context-557', photos: ['commons:Haus-Tuchlauben 21-01.jpg', 'commons:Haus-Tuchlauben 23-01.jpg', 'commons:Wien 01 Tuchlauben 17 a.jpg'], shop: -1, open: true, bare: [2], top: 26.0, wall: G21, trim: T21, sashes: WHITE,
  lines: [{ edges: [2], at: A21.at }],
  rows: [
    NONE,
    { y: [4.7, 8.75], w: 4.0, lo: 4.95, hi: 7.95, frame: 0, head: 'none', sash: [4, 1], bays: { 1: { w: 3.4 } } },
    { y: [8.75, 12.6], w: 2.5, lo: 9.35, hi: 11.55, frame: 0, sill: true, head: 'none', sash: [3, 2], face: 'joints', course: 0.62, bays: { 1: null } },
    { y: [12.6, 16.4], at: U21, w: 0.98, lo: 13.25, hi: 15.5, frame: 0.08, sill: true, head: 'none', sash: [2, 2], face: 'joints', course: 0.62 },
    { y: [16.4, 20.1], at: U21, w: 0.98, lo: 17.1, hi: 19.2, frame: 0.08, sill: true, head: 'none', apron: 'panel', sash: [2, 2], face: 'joints', course: 0.62 },
    { y: [20.1, 26.0], at: U21, w: 1.0, lo: 21.45, hi: 23.55, frame: 0.08, sill: true, head: 'none', sash: [2, 2] },
  ],
  members: [
    { is: 'cornice', y: [8.1, 8.8], d: 0.36, under: 'blocks', step: 0.55 }, { is: 'cornice', y: [20.05, 20.85], d: 0.42, under: 'teeth', roof: `metal${LID}` },
    A21.put('tuGround21'), A21.put('tuPiers21'), A21.put('tuBow21'), A21.put('tuDress21'), A21.put('tuTop21'),
    { is: 'awning', at: [A21.on(2.7), A21.on(7.6), A21.on(12.6)], w: 4.85, y: 3.75, z: 0.1, awning: { m: '#cdcbc2', d: 0.35, shape: 'shut', valance: 0.2 } }, { is: 'sign', at: A21.on(15.05), y: 5.4, sign: { w: 1.25, h: 1.15, s: ['COR'], m: '#c9c9c6', ink: '#2a2c2e', fill: 0.4 } },
  ],
};
const shop21 = (x: number, w: number, enter = false): Hole => ({ x, w, lo: 0.1, hi: 3.3, is: 'shop', kind: 'home', m: 'sash#2a2d2d', enter });
pieces.tuGround21 = all(ground(15.3, 4.7, [shop21(2.95, 3.9, true), shop21(7.65, 3.5), shop21(12.45, 4.2)], { wall: M21 }), marbleBand(15.3, 3.45, 4.72, M21), (p) => {
  const w = '#d6d6d3'; p.text(w, 'COR', 2.0, 3.92, 0.5, 0.12, 0.05); p.text(w, 'interl\u00fcbke', 4.35, 4.0, 0.36, 0.12, 0.04); for (const [a, b, c, e] of [[3.2, 5.5, 3.86, 3.92], [3.2, 5.5, 4.48, 4.54], [3.2, 3.26, 3.86, 4.54], [5.44, 5.5, 3.86, 4.54]]) p.box(w, a, b, c, e, 0.1, 0.15);
  p.arc('#d6d6d3', 0.5, 2.95, 0, 0.19, 0.0, 0.03, 0, Math.PI * 2, 14); p.text('#26282c', '21', 0.5, 2.88, 0.15, 0.031, 0.003);
});
pieces.tuPiers21 = all(shieldPiers([[0.48, 0.92], [5.42, 0.92], [9.88, 0.92], [14.82, 0.92]], 4.72, 8.1, T21, '#46504d'), mullions([[7.65, 4.95, 7.95]], 0.34, T21, T21));
const EDGE21: Array<[number, number]> = [[0, -0.42], [0.1, -0.36], [0.14, -0.14], [0.34, -0.02], [0.34, 0.1], [0, 0.18]];
pieces.tuBow21 = all(rayFloor({ ...BOW, half: 2.15, d: 1.32 }, 8.12, 8.95, T21, '#aaa69d'), roundBay(BOW, [[8.95, 12.4, 9.2, 11.8, 0], [12.4, 16.3, 13.45, 15.6, 1], [16.3, 20.1, 17.3, 19.3, 1], [20.1, 24.75, 21.5, 23.6, 2]], G21, T21, WHITE), bowRing(BOW, 20.6, EDGE21, T21), bowRing(BOW, 24.9, [...EDGE21.slice(0, 5), [-0.95, 0.2]], T21));
pieces.tuDress21 = all(garlandArch([[2.95, 2.5, 9.35, 11.55, 0.5], [12.35, 2.5, 9.35, 11.55, 0.5]], G21, T21), flowerUrns([[0.5, 8.8, 1], [5.2, 8.8, 0], [10.1, 8.8, 0], [14.8, 8.8, -1]], T21), tailBrackets([[0.45, 1], [5.2, -1], [10.1, 1], [14.85, -1]], 20.1, 1.0, T21));
pieces.tuTop21 = all(swungParapet(15.3, 7.65, 24.9, 29.35, 2.0, G21, T21, LID, WHITE), eggBand(0.7, 14.6, 24.0, 0.42, T21, [5.4, 9.9]), flowerUrns([[0.5, 20.85, 2], [14.8, 20.85, 2]], T21));

// ---------------------------------------------------------------- 23, three windows wide, cream and pale green under a bell gable
const Y23 = '#cdc8b4', F23 = '#c0c3b8', X23 = [0.98, 3.29, 5.68], A23 = line(0, 7.16, X23), B23 = 'sash#1f1f21';
const N23: FrontPlan = {
  house: 'context-647', photos: ['commons:Haus-Tuchlauben 23-01.jpg'], shop: -1, open: true, bare: [6], top: 20.4, wall: Y23, trim: Y23, sashes: WHITE,
  lines: [{ edges: [6], at: A23.at }],
  rows: [
    NONE,
    { y: [4.5, 8.05], w: 1.2, lo: 4.95, hi: 7.15, frame: 0.12, sill: true, head: 'none', sash: [2, 2] },
    { y: [8.05, 11.35], w: 1.17, lo: 8.75, hi: 10.95, frame: 0.12, sill: true, head: 'none', sash: [2, 2] },
    { y: [11.35, 15.0], w: 1.15, lo: 12.4, hi: 14.4, frame: 0.12, sill: true, head: 'none', sash: [2, 2] },
    { y: [15.0, 18.5], w: 1.05, lo: 15.7, hi: 17.3, frame: 0.12, sill: true, head: 'none', sash: [2, 1] },
    { y: [18.5, 20.4], at: [2.25 / 7.16, 4.75 / 7.16], w: 0.92, lo: 18.95, hi: 19.95, frame: 0.1, sill: true, head: 'none', sash: [2, 1] },
  ],
  members: [
    { is: 'belt', y: [4.45, 4.62], d: 0.1 }, { is: 'belt', y: [11.28, 11.5], d: 0.2 }, { is: 'cornice', y: [17.75, 18.55], d: 0.42, under: 'none', roof: 'metal#6f6a60' }, { is: 'belt', y: [20.24, 20.44], d: 0.14 },
    A23.put('tuGround23'), A23.put('tuFields23'), A23.put('tuGable23'),
    { is: 'awning', over: [A23.on(0.25), A23.on(6.95)], y: 4.35, awning: { m: '#29282a', d: 1.45, drop: 1.2, valance: 0.1, cheeks: true, on: 'slope', s: "Kiehl's", ink: '#dededb' } },
  ],
};
pieces.tuGround23 = ground(7.16, 4.5, [{ x: 1.1, w: 1.7, lo: 0.1, hi: 3.1, is: 'shop', kind: 'beauty', m: B23 }, { x: 3.7, w: 3.0, lo: 0.1, hi: 3.1, is: 'shop', kind: 'beauty', m: B23 }, { x: 6.2, w: 1.35, lo: 0.05, hi: 3.1, is: 'shop', kind: 'beauty', m: B23, enter: true }], { wall: '#262527' });
pieces.tuFields23 = all(plainHoods(X23.flatMap((x): V3[] => [[x, 1.75, 7.5], [x, 1.75, 14.62]]), Y23, 'metal#6f6a60'), fields([2.14, 4.49].flatMap((x) => ([[4.85, 7.75], [8.4, 11.1], [11.75, 14.9], [15.2, 17.6]] as Array<[number, number]>).map(([a, b]): [number, number, number, number] => [x, 0.62, a, b])), F23, Y23), fields(X23.map((x): [number, number, number, number] => [x, 0.95, 7.95, 8.55]), F23, Y23), fields(X23.flatMap((x): Array<[number, number, number, number]> => [[x, 0.95, 11.65, 12.15], [x, 0.95, 15.02, 15.48]]), F23, Y23, 0.1), fields([[0.85, 1.1, 18.75, 20.1], [3.5, 1.0, 18.75, 20.1], [6.25, 1.2, 18.75, 20.1]], F23, Y23), banded([[0, 0.18], [6.78, 7.16]], [[4.65, 11.25], [11.55, 17.7]], 0.55, Y23, 0.04));
pieces.tuGable23 = bellGable([[0, 20.56], [0.35, 20.72], [0.75, 21.12], [1.2, 21.62], [1.6, 22.2], [1.95, 22.85], [2.3, 23.35], [2.75, 23.68], [3.2, 23.82], [3.6, 23.85], [4.0, 23.82], [4.45, 23.68], [4.9, 23.35], [5.25, 22.85], [5.6, 22.2], [5.96, 21.62], [6.41, 21.12], [6.81, 20.72], [7.16, 20.56]], 20.4, F23, Y23, 'metal#6d5a50', WHITE, [3.6, 0.62, 21.55, 22.4]);

export const fronts: FrontPlan[] = [N1, ...west, ...south, N8, ...east, ...north, ...hof, N18, N19, N21, N23];

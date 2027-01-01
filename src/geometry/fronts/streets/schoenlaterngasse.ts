import { type FrontMember, type FrontPlan, type FrontRow, type FrontWindow, type Pieces, spot } from '../plan';
import { all, ground, type Hole, IRON, lantern, sunk } from './laneKit';
import { barrel, blindFields, mural, stoneArms } from './heiligenkreuzerhofPieces';
import { dormers } from './stephansplatzPieces';
import { basilisk, cornerBay, fairLantern, gableWall, kerbStone, lowGable, notches, painting, rimmed, saint, slopedAttic, ridgeTurret, smallGable, smithSign, towerArms } from './schoenlaterngassePieces';

/** Schönlaterngasse with the gate of the Heiligenkreuzerhof, house by house after photographs; how the plans are written: ../README.md */
export const pieces: Pieces = {};
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);
const NONE: FrontRow = { y: [-1, -0.9], at: [] };
/** pieces that stand at a place in metres on a front with these axes */
const placed = (at: number[], long: number, home = 0) => (name: string, x?: number, y = 0, line = home): FrontMember => ({ is: 'piece', name, line, at: x === undefined ? -1 : spot(at, x / long), y });

// ---------------------------------------------------------------- 3, Zum Basilisk
const L3 = 18, X3 = [1.7, 4.15, 6.6, 9.05, 11.5, 13.95, 16.3], SAND = '#c9c0ab', SANDT = '#bdb5a3', LEAF = 'sash#3c4e49', CREAM = '#d8ceb0';
const at3 = placed(shares(L3, X3), L3);
const N3: FrontPlan = {
  house: 'context-689', photos: ['commons:Haus-Schönlaterngasse 3-01.jpg'],
  shop: -1, open: true, bare: [2], top: 14.5, wall: SAND, trim: SANDT, sashes: LEAF,
  lines: [{ edges: [2], at: shares(L3, X3) }],
  rows: [
    NONE,
    { y: [4.0, 7.75], w: 1.1, lo: 4.95, hi: 6.95, frame: 0.16, sill: true, sash: [2, 3] },
    { y: [7.75, 11.05], w: 1.1, lo: 8.6, hi: 10.3, frame: 0.16, sill: true, sash: [2, 3] },
    { y: [11.05, 14.5], w: 1.05, lo: 11.85, hi: 13.25, frame: 0.16, sill: true, sash: [2, 2] },
  ],
  members: [at3('slGround3'), at3('slFields3'), at3('slLamp3', 16.4), at3('slLamp3', 7.8), at3('slLamp3', 4.2), { is: 'belt', y: [3.78, 4.05], d: 0.16 }, { is: 'cornice', y: [13.7, 14.5], d: 0.5, under: 'none', roof: 'tile#6d4a3e' }],
};
pieces.slGround3 = all(ground(L3, 4.0, [
  { x: 1.6, w: 0.95, lo: 1.0, hi: 2.75, is: 'window', m: LEAF, shutters: 'sash#2f4a42' }, { x: 4.6, w: 0.95, lo: 1.0, hi: 2.75, is: 'window', m: LEAF, shutters: 'sash#2f4a42' }, { x: 7.4, w: 0.95, lo: 1.0, hi: 2.75, is: 'window', m: LEAF, shutters: 'sash#2f4a42' }, { x: 10.0, w: 0.95, lo: 1.0, hi: 2.75, is: 'window', m: LEAF, shutters: 'sash#2f4a42' },
  { x: 12.4, w: 1.25, hi: 2.8, is: 'door', m: 'sash#3a3128', trim: 0.2, tm: '#8f887a', td: 0.06, fan: 2.25 }, { x: 15.7, w: 1.25, lo: 0.85, hi: 2.85, is: 'window', m: LEAF, shutters: 'sash#2f4a42' },
], { wall: CREAM, foot: 0.45, footM: '#b5ae9c', footD: 0.04 }), (p) => {
  // string of little lamps under the ledge, menu boards on the wall
  p.detail(0.05, () => { for (let k = 0; k < 60; k++) { const x = 0.4 + k * 0.29, y = 3.62 - Math.abs(Math.sin(k * 0.45)) * 0.16; p.ball('glow#f0cf90', [x, y, 0.06], 0.022, 4); } }); for (const x of [11.35, 13.45]) { p.box('#26302c', x - 0.25, x + 0.25, 0.9, 2.6, 0, 0.05); p.box('#b8a468', x - 0.22, x + 0.22, 2.42, 2.52, 0.05, 0.055); for (let i = 0; i < 9; i++) p.box('#a9a591', x - 0.17, x + 0.08 + (i % 3) * 0.04, 1.05 + i * 0.14, 1.08 + i * 0.14, 0.05, 0.053); }
  p.limb(IRON, [12.4, 3.35, 0], [12.4, 3.4, 0.8], 0.02, 0.02, 5); p.curve(() => { p.ball('metal#a8863c', [12.4, 3.1, 0.62], [0.1, 0.2, 0.16], 7); p.ball('metal#a8863c', [12.4, 3.24, 0.78], [0.07, 0.09, 0.08], 6); });
});
pieces.slFields3 = all(rimmed(X3.flatMap((x): Array<[number, number, number, number]> => [[x, 4.48, 0.85, 0.36], [x, 8.15, 0.85, 0.36], [x, 11.4, 0.85, 0.36]]), SAND, SANDT), notches([10.28, 12.73, 15.12, 17.45].flatMap((x): Array<[number, number, number, number]> => [[x, 5.9, 0.85, 2.4], [x, 9.4, 0.85, 1.9]]), '#c2b9a5'));
pieces.slLamp3 = lantern(3.55, 0.35, 0.42);

// ---------------------------------------------------------------- 5, Heiligenkreuzerhof: the low wing of the chapel and the gate tower
const LC = 9.6, XC = [1.5, 4.75, 8.0], WHITE = '#dbdad4', YOLK = '#be9f67', atC = placed(shares(LC, XC), LC), GREEN = 'sash#33463f';
const CHAPEL: FrontPlan = {
  house: 'context-688', photos: ['commons:Schönlaterngasse, Vienna.jpg', 'commons:Die Schönlaterngasse in der Wiener Innenstadt. - panoramio.jpg'],
  shop: -1, open: true, bare: [8], top: 9.0, wall: WHITE, trim: YOLK, sashes: GREEN,
  lines: [{ edges: [8], at: shares(LC, XC) }],
  rows: [NONE, { y: [3.35, 9.0], w: 0.95, lo: 4.35, hi: 6.05, frame: 0.2, sill: true, apron: 'panel', head: 'slab', frieze: 0.42, out: 0.3, sash: [2, 3] }],
  members: [atC('slGroundC'), atC('slTurretC', 4.6, 17.4), { is: 'belt', y: [2.95, 3.15], d: 0.12, m: YOLK }, { is: 'belt', y: [3.35, 3.5], d: 0.14, m: YOLK }, { is: 'belt', y: [7.45, 7.62], d: 0.1, m: YOLK }, { is: 'cornice', y: [8.1, 9.0], d: 0.55, under: 'none', roof: 'metal#5d6a60' }],
};
pieces.slTurretC = ridgeTurret(4.9);
pieces.slGroundC = all(ground(LC, 3.35, [{ x: 1.2, w: 1.3, hi: 2.1, is: 'gate', m: GREEN }, { x: 4.7, w: 1.65, lo: 0.35, hi: 2.45, arch: true, is: 'gate', m: 'sash#365048', trim: 0.17, tm: '#c9bfa6', td: 0.06 }, { x: 8.3, w: 1.0, lo: 0.9, hi: 1.85, is: 'window', m: GREEN, bars: 'mesh', trim: 0.1, tm: '#c9b98e', td: 0.05 }], { wall: WHITE, foot: 0.32, footM: '#b3a27c', footD: 0.05 }), (p) => { for (const x of [2.75, 6.9]) { p.box('#242a27', x - 0.4, x + 0.4, 1.35, 2.2, 0, 0.05); for (let i = 0; i < 5; i++) p.box('#9b978a', x - 0.28, x + 0.2 - (i % 2) * 0.12, 1.5 + i * 0.12, 1.52 + i * 0.12, 0.05, 0.053); } p.box(WHITE, 0, LC, 3.15, 3.35, 0, 0.05); });

/** the whole Heiligenkreuzerhof: its lines are the edges of the outline one after the other, from Grashofgasse (0, 1) over the backs (2 to 13) round the court (14 to 21) to the tower on Schönlaterngasse (22) */
const LT = 5.3, XT = [2.65], atT = placed([0.5], LT, 22), t = (o: FrontWindow): FrontWindow => ({ w: 1.2, frame: 0.22, sill: true, head: 'none', ...o });
const COURT: Record<number, [number, number, number]> = { 14: [21.72, 7, 14.8], 15: [16.04, 5, 16.6], 16: [38.33, 12, 14.8], 17: [18.19, 5, 15.1], 18: [48.71, 16, 15.1], 19: [33.27, 11, 15.1], 20: [22.3, 7, 14.8] }, court = Object.keys(COURT).map(Number), BACKS: Record<number, [number, number]> = { 6: [37.57, 11], 12: [30.76, 9] };
const even = (long: number, n: number): number[] => Array.from({ length: n }, (_, i) => ((i + 0.5) * long) / n), PALE = '#d9d8d1', PALED = '#cfcdc4', DUN = 'sash#4d4a3f', LG = [10.99, 16.58], XG = [2.2, 5.9], atG = placed(shares(LG[0], XG), LG[0]);
const lineH = (e: number): FrontPlan['lines'][number] => e === 22 ? { edges: [22], at: [0.5] } : e === 0 ? { edges: [0], at: shares(LG[0], XG) } : { edges: [e], at: COURT[e] ? shares(COURT[e][0], even(COURT[e][0], COURT[e][1])) : BACKS[e] ? shares(BACKS[e][0], even(...BACKS[e])) : [0.5] };
const plainH: FrontWindow = { w: 1.05, frame: 0.12, sill: true, sash: [2, 3] }, hoodH: FrontWindow = { ...plainH, head: 'slab', frieze: 0.14, out: 0.26 };
const TOWER: FrontPlan = {
  house: 'context-372', photos: ['commons:Schönlaterngasse, Vienna.jpg', 'commons:Die Schönlaterngasse in der Wiener Innenstadt. - panoramio.jpg', 'commons:WienHeiligenkreuzerhof.jpg', 'commons:Wien 01 Grashofgasse a.jpg', 'commons:Wien Heiligenkreuzerhof Eingang Grashofgasse.jpg'],
  stray: [512.8, -439.2], shop: -1, open: true, bare: [0, 1, ...court, 22], top: 18.75, wall: WHITE, trim: YOLK, sashes: GREEN,
  lines: Array.from({ length: 23 }, (_, e) => lineH(e)),
  rows: [
    { ...NONE, lines: [0, 1, ...court, 22] },
    ...([{ y: [4.7, 9.6], ...t({ lo: 5.4, hi: 7.6 }), sash: [2, 3] }, { y: [9.6, 13.9], ...t({ lo: 10.0, hi: 12.0 }), sash: [2, 3] }, { y: [13.9, 18.75], ...t({ lo: 14.7, hi: 16.4 }), sash: [2, 2] }] as FrontRow[]).map((r): FrontRow => ({ ...r, lines: [22] })),
    // round the court: three storeys under a low eave
    ...([{ y: [3.8, 7.5], ...hoodH, lo: 4.75, hi: 6.55 }, { y: [7.5, 10.9], ...hoodH, lo: 8.2, hi: 9.95 }] as FrontRow[]).map((r): FrontRow => ({ ...r, lines: court, wall: PALE, trim: PALED, sashes: DUN })),
    ...court.map((e): FrontRow => ({ y: [10.9, COURT[e][2]], ...plainH, lo: 11.45, hi: 12.95, sash: [2, 2], lines: [e], wall: PALE, trim: PALED, sashes: DUN })),
    // Grashofgasse
    ...([{ y: [4.2, 8.45], ...hoodH, w: 1.3, lo: 5.4, hi: 7.4 }, { y: [8.45, 12.2], ...hoodH, w: 1.3, lo: 9.25, hi: 11.1 }, { y: [12.2, 16.1], ...plainH, w: 1.3, lo: 12.95, hi: 14.7 }, { y: [16.1, 21], ...plainH, w: 1.25, lo: 17.2, hi: 18.75, sash: [2, 2] }] as FrontRow[]).flatMap((r): FrontRow[] => [{ ...r, lines: [0], wall: PALE, trim: PALED, sashes: DUN }, { y: r.y, at: [], lines: [1], wall: PALE }]),
    // the backs towards the yards, without photographs: plain windows
    ...([[4.75, 6.5], [8.2, 9.9], [11.45, 12.9]] as Array<[number, number]>).map(([lo, hi], i): FrontRow => ({ y: [[3.8, 7.5], [7.5, 10.9], [10.9, 14.7]][i] as [number, number], ...plainH, lo, hi, lines: [6, 12], wall: PALE, trim: PALED, sashes: DUN })), { y: [0, 3.8], ...plainH, lo: 1.1, hi: 2.6, lines: [6, 12], wall: PALE, trim: PALED, sashes: DUN }, { y: [0, 14.7], at: [], lines: [2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 21], wall: PALE, trim: PALED }, { y: [14.7, 20.6], ...plainH, lo: 15.6, hi: 17.2, lines: [12], wall: PALE, trim: PALED, sashes: DUN },
  ],
  members: [
    ...([
      atT('slGateT', XT[0]), atT('slWallT'), atT('slArmsT', XT[0], 13.1), atT('slGableT', XT[0], 8.05), atT('slGableT', XT[0], 16.75),
      ...[0.42, 4.88].map((x): FrontMember => ({ is: 'panel', at: [spot([0.5], x / LT)], w: 0.6, y: [5.2, 17.4], d: 0.07 })), { is: 'panel', at: [0], w: 1.9, y: [5.2, 17.4], d: 0.04 },
      { is: 'belt', y: [4.75, 5.05], d: 0.16, m: YOLK }, { is: 'belt', y: [9.5, 9.66], d: 0.1, m: YOLK }, { is: 'cornice', y: [17.5, 18.75], d: 0.6, under: 'none', roof: 'metal#4f5a55' },
      { is: 'flag', at: [spot([0.5], 1.2 / LT)], y: 5.2, flag: { m: ['#b3353b', '#dcdad4', '#b3353b'], pole: 1.7, rise: 40, w: 0.9, h: 1.5 } },
    ] as FrontMember[]).map((o): FrontMember => ({ ...o, line: 22 })),
    ...court.flatMap((e): FrontMember[] => [{ is: 'piece', name: `slCourt${e}`, line: e, at: -1, y: 0 }, { is: 'belt', line: e, y: [3.62, 3.85], d: 0.12, m: PALED }, { is: 'cornice', line: e, y: [COURT[e][2] - 0.75, COURT[e][2]], d: 0.45, under: 'none', roof: 'tile#6f4c40', m: PALED }]),
    ...[0, 1].flatMap((i): FrontMember[] => [{ is: 'belt', line: i, y: [4.0, 4.3], d: 0.16, m: PALED }, { is: 'belt', line: i, y: [15.75, 16.2], d: 0.3, m: PALED }, { is: 'cornice', line: i, y: [20.2, 21], d: 0.4, under: 'none', roof: 'metal#8d9290', m: PALED }]),
    atG('slGrashof0'), { is: 'piece', name: 'slGrashof1', line: 1, at: -1, y: 0 }, atG('slGateG', 6.3), atG('slArmsG', 4.05, 5.35), atG('slMural'),
  ],
};
pieces.slWallT = ground(LT, 4.75, [{ x: 2.65, w: 3.0, hi: 3.95, arch: true, is: 'open', trim: 0.34, tm: '#b0a78f', td: 0.14, ears: true, key: true }], { wall: WHITE, foot: 0.5, footM: '#b3a27c' });
pieces.slGateT = (p, at) => { barrel(3.0, 3.95, 2.45, 8.5, WHITE, [2.5, 3.2])(p, at); lowGable(1.95, 4.15, '#b8ae94')(p, at); };
// Grashofgasse: arch to the court, one window, the abbey's painting across the bend of the wall
pieces.slGrashof0 = all(ground(LG[0], 4.2, [{ x: 2.0, w: 1.35, lo: 1.0, hi: 3.0, is: 'window', m: 'sash#2f4a42', sash: [2, 2] }, { x: 6.3, w: 2.5, hi: 3.3, arch: true, is: 'open', trim: 0.32, tm: '#b3aa97', td: 0.12, ears: true, key: true }, { x: 10.0, w: 1.3, lo: 0.1, hi: 2.9, is: 'shop', kind: 'generic', enter: true, m: 'sash#2f4a42' }], { wall: PALE, foot: 0.5, footM: '#bcb8ad', footD: 0.05 }), blindFields([[9.4, 1.3, 17.2, 18.75], [9.4, 1.3, 5.4, 7.4]], PALE, PALED));
pieces.slGrashof1 = all(ground(LG[1], 4.2, [{ x: 2.2, w: 1.5, lo: 0.8, hi: 2.9, is: 'window', m: 'sash#5b2f34', sash: [2, 2] }], { wall: PALE, foot: 0.5, footM: '#bcb8ad', footD: 0.05 }), blindFields([[2.2, 1.3, 17.2, 18.75], [2.2, 1.3, 5.4, 7.4]], PALE, PALED));
pieces.slGateG = barrel(2.5, 3.3, 2.05, 6.1, PALE, [2.5, 3.2], 3.4); pieces.slArmsG = stoneArms('#a39c8b'); pieces.slMural = mural(8.7, 15.1, 8.9, 14.95, LG[0], 0.0875, 16.2);
// ground floors of the court: windows and doors in turn, arches where the two passages come out: which opening, and where so that one sees through
const arches: Record<number, [number, number]> = { 17: [4, 16.4], 20: [5, 17.85] };
for (const e of court) {
  const [long, n] = COURT[e], [gate, gateX] = arches[e] ?? [], xs = even(long, n).map((x, i) => (i === gate ? gateX! : x)), door = (i: number): boolean => (i * 7 + e) % 4 === 1;
  pieces[`slCourt${e}`] = all(ground(long, 3.8, xs.map((x, i): Hole => i === gate ? { x, w: 2.5, hi: 3.2, arch: true, is: 'open', trim: 0.26, tm: '#b3aa97', td: 0.1, ears: true } : door(i) ? { x, w: 1.1, hi: 2.6, is: 'door', m: i % 2 ? 'sash#33463f' : 'sash#5a5a4c', fan: 2.1, trim: 0.14, tm: PALED, td: 0.04 } : { x, w: 1.0, lo: 1.0, hi: 2.5, is: 'window', m: DUN, sash: [2, 2], trim: 0.1, tm: PALED, td: 0.04 }), { wall: PALE, foot: 0.4, footM: '#bcb8ad', footD: 0.04 }), (p, at) => { for (let i = 2; i < n; i += 6) lantern(3.0, 0.6, 0.5)(p, { ...at, x0: xs[i] - long / n / 2 }); });
}
pieces.slArmsT = towerArms('#c9c0a4', YOLK); pieces.slGableT = smallGable(0.95, YOLK, '#d9d2bd');

// ---------------------------------------------------------------- 4, the yellow house with the round bay on the corner
const L4 = 4.08, S4 = 12.33, R4 = 5.68, X4 = [1.55], Y4 = [3.1, 5.75, 8.4, 11.0], Z4 = [1.35, 4.05], HONEY = '#cebb8f', HONEYT = '#bfb8a7', FIR = 'sash#33504a', GREY = '#8c8d8a';
const at4 = placed(shares(L4, X4), L4), at4b = placed(shares(S4, Y4), S4), at4c = placed(shares(R4, Z4), R4);
const N4: FrontPlan = {
  house: 'context-954', photos: ['commons:Haus-Schönlaterngasse 4-01.jpg', 'commons:Schönlaterngasse, Vienna.jpg'],
  shop: -1, open: true, bare: [0, 1, 9], top: 18.0, wall: HONEY, trim: HONEYT, sashes: FIR,
  lines: [{ edges: [9], at: shares(L4, X4) }, { edges: [0], at: shares(S4, Y4) }, { edges: [1], at: shares(R4, Z4) }],
  rows: [
    NONE,
    { y: [4.35, 8.15], w: 1.1, lo: 5.05, hi: 7.15, frame: 0.2, sill: true, apron: 'panel', head: 'slab', frieze: 0.18, out: 0.26, sash: [2, 3] },
    { y: [8.15, 11.65], w: 1.05, lo: 8.95, hi: 10.8, frame: 0.2, sill: true, apron: 'panel', head: 'slab', frieze: 0.12, out: 0.24, sash: [2, 3] },
    { y: [11.65, 14.75], w: 1.0, lo: 12.4, hi: 13.95, frame: 0.2, sill: true, apron: 'panel', head: 'slab', frieze: 0.1, out: 0.22, sash: [2, 2] },
    { y: [14.75, 18.0], w: 0.95, lo: 15.35, hi: 16.5, frame: 0.18, sill: true, sash: [2, 2] },
  ],
  members: [
    at4('slGround4a'), at4('slBay4'), at4('slStone4', 4.0), at4b('slGround4b', undefined, 0, 1), at4c('slGround4c', undefined, 0, 2), ...[2.4, 5.0, 7.7].map((x) => at4b('slLamp4', x, 0, 1)),
    ...[0, 1, 2].flatMap((line): FrontMember[] => [{ is: 'belt', line, y: [4.15, 4.45], d: 0.18 }, { is: 'cornice', line, y: [17.2, 18.0], d: 0.5, under: 'none', roof: 'tile#6b4d42' }]),
  ],
};
pieces.slGround4a = all(ground(L4, 4.35, [{ x: 1.55, w: 1.45, lo: 0.12, hi: 3.0, is: 'door', leaves: 2, m: FIR, trim: 0.26, tm: GREY, td: 0.09, key: true, parts: [0.22, 0.42, 0.74] }], { wall: HONEY, h: 0.44, d: 0.03, gap: 0.03, from: 0.62, foot: 0.6, footM: GREY, footD: 0.05 }), (p) => { p.box(GREY, 0.45, 2.65, 0, 0.12, 0, 0.32, true); p.box('#c9c6bb', 1.33, 1.77, 3.38, 3.72, 0.02, 0.06); p.text('#33383a', '4', 1.55, 3.45, 0.2, 0.06, 0.005); p.box('#8a8b85', 2.85, 3.5, 0.55, 1.15, 0.05, 0.08); p.box('#c6c6c0', 1.1, 1.45, 2.1, 2.55, -0.18, -0.12); });
pieces.slBay4 = cornerBay(L4, 1.4, 0.82, -0.57, { w: 0, face: 0, d: 1.0, round: 5, rows: [[4.4, 8.2], [8.2, 11.7], [11.7, 14.8], [14.8, 17.3]], wins: [[5.2, 7.2], [9.05, 10.85], [12.5, 14.0], [15.4, 16.5]], front: 0.92, side: 0.8, grid: [1, 3], wall: HONEY, trim: HONEYT, sash: FIR, foot: 0.55, cap: 0.4, roof: 'metal#5d6a60', panels: '#d0ba86', ledge: 0.13, frame: 0.05 }, '#c4c1b6');
pieces.slStone4 = kerbStone('#a09d94'); pieces.slLamp4 = lantern(3.6, 0.55, 0.5);
const side4 = (long: number, xs: number[], door: number) => ground(long, 4.35, xs.map((x, i): Hole => i === door ? { x, w: 1.15, hi: 3.0, is: 'door', m: 'sash#2f3d3a', trim: 0.2, tm: GREY, td: 0.06, fan: 2.3 } : { x, w: 1.0, lo: 1.15, hi: 3.0, is: 'window', m: 'sash#2f3d3a', trim: 0.2, tm: GREY, td: 0.06 }), { wall: HONEY, h: 0.44, d: 0.03, gap: 0.03, from: 0.62, foot: 0.6, footM: GREY, footD: 0.05 });
pieces.slGround4b = side4(S4, Y4, 2); pieces.slGround4c = side4(R4, Z4, -1);

// ---------------------------------------------------------------- 6, Zur schönen Laterne
const L6 = 11.46, X6 = [1.75, 2.95, 6.05, 8.3, 9.65], DOVE = '#a9abab', DOVED = '#9c9e9e', BONE = '#d3cfc0', PURE = 'sash#dfe0dd', at6 = placed(shares(L6, X6), L6);
const N6: FrontPlan = {
  house: 'context-955', atticDepth: { 0: 0.21 }, photos: ['commons:Schönlaterngasse 8.jpg', 'commons:Haus-Schönlaterngasse 6-01.jpg', 'commons:Wien-Schönlaterngasse-1.jpg'],
  shop: -1, open: true, bare: [10], top: 13.35, wall: DOVE, trim: DOVED, sashes: PURE,
  lines: [{ edges: [10], at: shares(L6, X6) }],
  rows: [
    NONE,
    { y: [3.75, 7.0], w: 1.0, lo: 4.45, hi: 6.1, frame: 0.09, sill: false, sash: [2, 3] },
    { y: [7.0, 9.95], w: 0.95, lo: 7.8, hi: 9.2, frame: 0.09, sill: false, sash: [2, 3] },
    { y: [9.95, 13.35], w: 0.92, lo: 10.75, hi: 12.05, frame: 0.09, sill: false, sash: [2, 3] },
  ],
  members: [
    at6('slGround6'), at6('slFields6'), at6('slLedges6'), at6('slPainting6', 4.5, 5.35), at6('slSaint6', 4.5, 8.5), at6('slLantern6', 7.2, 5.75), at6('slAttic6'),
    { is: 'quoins', at: [-1, 5], y: [0.2, 12.6], w: 0.85, h: 0.62, d: 0.035 }, { is: 'belt', y: [3.55, 3.68], d: 0.05 }, { is: 'belt', y: [3.85, 3.98], d: 0.08 }, { is: 'cornice', y: [12.55, 13.35], d: 0.5, under: 'none', roof: 'metal#8f9292' },
  ],
};
pieces.slGround6 = all(ground(L6, 3.75, [
  { x: 2.25, w: 1.75, hi: 2.75, rise: 0.2, is: 'gate', m: 'sash#232323', leaves: 2, parts: [0.3], deep: 0.28 }, { x: 5.35, w: 1.15, lo: 0.1, hi: 2.45, is: 'door', leaves: 2, m: PURE, fan: 0, parts: [0.42], deep: 0.25, trim: 0.1, tm: DOVED, td: 0.03 }, { x: 8.35, w: 1.4, lo: 0.1, hi: 2.55, is: 'door', leaves: 2, m: PURE, parts: [0.42], deep: 0.25, trim: 0.1, tm: DOVED, td: 0.03 },
], { wall: DOVE }), (p) => {
  const black = 'sash#1f2021'; for (const [a, b] of [[4.05, 4.65], [6.1, 6.7], [6.72, 7.35], [9.3, 9.95]]) { p.box(black, a, b, 0.12, 2.65, 0.04, 0.1, true); for (const y of [0.55, 1.4, 2.2]) p.box(black, a + 0.03, b - 0.03, y, y + 0.09, 0.1, 0.12); p.limb(IRON, [(a + b) / 2, 0.35, 0.12], [(a + b) / 2, 0.75, 0.13], 0.012, 0.012, 4); }
  for (const [x, w] of [[5.35, 0.5], [8.35, 0.62]]) for (const s of [-1, 1]) p.box('#7f8783', x + s * w * 0.56 - w * 0.28, x + s * w * 0.56 + w * 0.28, 1.35, 2.2, -0.22, -0.19); p.curve(() => p.ball('#c4c2ba', [3.35, 0.06, 0.2], [0.24, 0.17, 0.18], 7)); p.box('#4a4c4d', 3.42, 3.52, 1.4, 1.7, 0, 0.04);
});
const low = (y: number, h: number): Array<[number, number, number, number]> => [[1.75, y, 0.85, h], [2.95, y, 0.85, h], [4.5, y, 1.0, h], [6.05, y, 1.0, h], [7.2, y, 0.85, h], [8.3, y, 0.95, h], [9.65, y, 0.95, h]];
pieces.slFields6 = all(notches([...low(7.38, 0.42), ...low(10.36, 0.4)], BONE), (p) => { for (const [a, b, c, e] of [[1.15, 3.55, 6.2, 6.5], [5.45, 6.65, 6.2, 6.5], [7.7, 10.3, 6.2, 6.5], [3.62, 5.38, 4.05, 6.75], [6.85, 7.55, 4.15, 6.55], [1.15, 3.55, 9.28, 9.5], [7.75, 10.2, 9.28, 9.5], [3.75, 5.3, 7.75, 9.5]]) p.box(BONE, a, b, c, e, 0, 0.012); }, notches([[7.2, 8.55, 0.62, 1.6], [4.05, 11.4, 0.62, 1.6], [4.95, 11.4, 0.62, 1.6], [7.2, 11.4, 0.7, 1.6]], BONE));
pieces.slLedges6 = (p) => { for (const [a, b] of [[1.05, 3.65], [5.35, 6.75], [7.6, 10.35]]) for (const [y, h] of [[4.32, 6.62], [7.67, 9.62]]) { p.box(DOVED, a, b, y, y + 0.12, 0, 0.12, true); p.box(DOVED, a - 0.02, b + 0.02, h, h + 0.1, 0, 0.14, true); p.box(DOVED, a - 0.1, b + 0.1, h + 0.1, h + 0.22, 0, 0.27, true); } for (const [a, b] of [[1.15, 3.55], [5.45, 6.65], [7.7, 10.25]]) p.box(DOVED, a, b, 10.62, 10.73, 0, 0.11, true); };
pieces.slPainting6 = painting; pieces.slSaint6 = saint; pieces.slLantern6 = fairLantern;
pieces.slAttic6 = all(slopedAttic(L6, 13.35, 15.8, 2.2, [[4.55, 0.85], [7.25, 0.8], [8.25, 0.8]], 14.05, 15.05, DOVE, DOVED, PURE, 'metal#5c3a34'), notches([[3.0, 14.5, 0.8, 0.8], [5.6, 14.5, 0.75, 0.9], [6.45, 14.5, 0.6, 0.9]], BONE, 0.032));

// ---------------------------------------------------------------- 8, the red house at the corner of Jesuitengasse
const J8 = 25.56, W8 = [7.79, 4.37, 6.69], X8 = [[1.75, 4.0, 6.2], [1.25, 2.68], [1.1, 3.3, 5.5]], BRICK = '#996d62', EGG = '#d5cbbd', at8 = W8.map((w, i) => placed(shares(w, X8[i]), w));
const N8: FrontPlan = {
  house: 'context-956', photos: ['commons:Schönlaterng.8 447.JPG', 'commons:Schönlaterngasse, Vienna.jpg', 'commons:Schönlaterngasse 8.jpg'],
  shop: -1, open: true, bare: [2, 3, 4, 5, 6], top: 14.0, wall: BRICK, trim: EGG, sashes: 'sash#e3e0d8',
  lines: [{ edges: [2], at: [0.5] }, { edges: [3], at: shares(J8, even(J8, 9)) }, { edges: [4], at: shares(W8[0], X8[0]) }, { edges: [5], at: shares(W8[1], X8[1]) }, { edges: [6], at: shares(W8[2], X8[2]) }],
  rows: [
    NONE,
    { y: [4.05, 7.65], w: 1.05, lo: 4.95, hi: 6.75, frame: 0.17, sill: true, sash: [2, 3], bays: {} },
    { y: [7.65, 10.75], w: 1.05, lo: 8.4, hi: 10.05, frame: 0.17, sill: true, sash: [2, 3] },
    { y: [10.75, 14.0], w: 1.0, lo: 11.35, hi: 12.75, frame: 0.17, sill: true, sash: [2, 3] },
  ],
  members: [
    ...([
      ...[0, 1, 2].flatMap((line): FrontMember[] => [at8[line](`slGround8${line}`, undefined, 0, line), at8[line](`slGrid8${line}`, undefined, 0, line), { is: 'belt', line, y: [3.85, 4.12], d: 0.14 }, { is: 'cornice', line, y: [13.2, 14.0], d: 0.5, under: 'none', roof: 'metal#6f8a7d' }]),
      at8[0]('slSwell8', 4.0, 7.35, 0), at8[1]('slSwell8b', 1.96, 7.35, 1), at8[2]('slSwell8c', 3.3, 7.35, 2), at8[1]('slPipe8', 4.3, 0, 1),
    ] as FrontMember[]).map((o): FrontMember => ({ ...o, line: (o.line as number) + 2 })),
    // Jesuitengasse, without a photograph: the same red wall, plain
    ...[0, 1].flatMap((line): FrontMember[] => [{ is: 'piece', name: `slGroundJ${line}`, line, at: -1, y: 0 }, { is: 'belt', line, y: [3.85, 4.12], d: 0.14 }, { is: 'cornice', line, y: [13.2, 14.0], d: 0.5, under: 'none', roof: 'metal#6f8a7d' }]),
  ],
};
const HOLE8 = { trim: 0.17, tm: EGG, td: 0.06, m: 'sash#4d5a52' };
pieces.slGround80 = ground(W8[0], 4.05, [{ x: 1.75, w: 1.35, lo: 0.95, hi: 3.0, is: 'window', ...HOLE8, sash: [1, 1] }, { x: 4.0, w: 1.05, lo: 0.95, hi: 2.8, is: 'window', ...HOLE8, sash: [1, 1] }, { x: 6.2, w: 1.05, lo: 0.95, hi: 2.8, is: 'window', ...HOLE8, sash: [1, 1] }], { wall: BRICK, foot: 0.6, footM: '#a58f72', footD: 0.04 });
pieces.slGround81 = ground(W8[1], 4.05, [{ x: 1.95, w: 1.75, hi: 3.15, arch: true, is: 'gate', m: 'sash#33261f', trim: 0.26, tm: '#a89c88', td: 0.08, parts: [0.4], deep: 0.3 }], { wall: BRICK, foot: 0.6, footM: '#a58f72', footD: 0.04 });
pieces.slGround82 = ground(W8[2], 4.05, [{ x: 0.95, w: 0.95, lo: 0.75, hi: 2.75, is: 'window', ...HOLE8, sash: [1, 1] }, { x: 3.05, w: 1.05, lo: 0.75, hi: 2.75, is: 'window', ...HOLE8, sash: [1, 1] }, { x: 5.5, w: 1.05, hi: 3.0, is: 'door', ...HOLE8, trim: 0.2, fan: 2.3, deep: 0.5 }], { wall: BRICK, foot: 0.6, footM: '#a58f72', footD: 0.04 });
pieces.slGroundJ0 = ground(3.61, 4.05, [], { wall: BRICK, foot: 0.6, footM: '#a58f72', footD: 0.04 });
pieces.slGroundJ1 = ground(J8, 4.05, even(J8, 9).map((x, i): Hole => i === 5 ? { x, w: 1.1, hi: 2.75, is: 'door', ...HOLE8, fan: 2.2 } : { x, w: 1.05, lo: 1.0, hi: 2.75, is: 'window', ...HOLE8, sash: [2, 2] }), { wall: BRICK, foot: 0.6, footM: '#a58f72', footD: 0.04 });
/** cream strips between the axes and round the fields under the windows */
const grid = (long: number, xs: number[], pairs: number[]) => all((p) => {
  const mids = [0.18, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2).filter((_, i) => !pairs.includes(i)), long - 0.18]; for (const [y0, y1] of [[4.12, 7.35], [7.7, 13.25]]) for (const x of mids) p.box(EGG, x - 0.15, x + 0.15, y0, y1, 0, 0.045);
  for (const y of [7.05, 10.35, 10.75, 12.98]) p.box(EGG, 0, long, y, y + 0.17, 0, 0.05); p.box(EGG, 0, long, 4.12, 4.28, 0, 0.05);
}, sunk(xs.flatMap((x): Array<[number, number, number, number]> => [[x, 1.25, 4.28, 4.84], [x, 1.25, 7.72, 8.28], [x, 1.2, 10.86, 11.24]]), BRICK, EGG, 0.055, 0.1));
pieces.slGrid80 = grid(W8[0], X8[0], []); pieces.slGrid81 = grid(W8[1], X8[1], [0]); pieces.slGrid82 = grid(W8[2], X8[2], []);
/** ledge between the storeys that swells over the middle window; y is its lower edge */
const swell = (half: number, from: number, to: number) => (p: Parameters<typeof basilisk>[0], { x0: x, y }: Parameters<typeof basilisk>[1]): void => { const pts: Array<[number, number]> = [[-from, 0], [-half * 1.25, 0], [-half, 0.06], [-half * 0.62, 0.3], [-half * 0.3, 0.4], [half * 0.3, 0.4], [half * 0.62, 0.3], [half, 0.06], [half * 1.25, 0], [to, 0]]; for (let i = 0; i + 1 < pts.length; i++) { const [[a, u], [b, v]] = [pts[i], pts[i + 1]]; for (const [c, e, z] of [[0, 0.12, 0.13], [0.12, 0.26, 0.26]]) { p.quad(EGG, [x + a, y + u + c, z], [x + b, y + v + c, z], [x + b, y + v + e, z], [x + a, y + u + e, z]); p.quad(EGG, [x + a, y + u + c, 0], [x + b, y + v + c, 0], [x + b, y + v + c, z], [x + a, y + u + c, z], 0.76); } p.quad('metal#7b8b80', [x + a, y + u + 0.26, 0.28], [x + b, y + v + 0.26, 0.28], [x + b, y + v + 0.31, 0], [x + a, y + u + 0.31, 0]); } };
pieces.slSwell8 = swell(0.95, 3.95, 3.75); pieces.slSwell8b = swell(1.2, 1.94, 2.38); pieces.slSwell8c = swell(0.95, 3.28, 3.36); pieces.slPipe8 = (p, { x0: x }) => { p.limb('metal#5c7468', [x, 3.6, 0.1], [x, 13.2, 0.1], 0.055, 0.055, 7); for (const y of [4.2, 7.2, 10.3, 12.9]) p.lathe('metal#5c7468', [[0.06, y], [0.08, y + 0.03], [0.08, y + 0.09], [0.06, y + 0.12]], x, 0.1, 7); };

// ---------------------------------------------------------------- 7, Basiliskenhaus
const L7 = 10.77, K7 = 7.32, X7 = [1.35, 4.2, 6.8, 9.2], Y7 = [2.1, 5.2], MOSS = '#bcc3a6', MOSST = '#b4ad9f', SLATE = '#92968a', put7 = placed(shares(L7, X7), L7), at7 = (name: string, x?: number): FrontMember => put7(name, x, 0, 1), at7b = placed(shares(K7, Y7), K7);
const N7: FrontPlan = {
  house: 'context-921', photos: ['commons:Basiliskenhaus Wien stitched a 2009 PD.jpg', 'commons:Haus-Schönlaterngasse 7-01.jpg', 'commons:Wien-Schönlaterngasse-3.jpg', 'commons:Wien-Schönlaterngasse-2.jpg'],
  shop: -1, open: true, bare: [1, 2], top: 16.35, wall: MOSS, trim: MOSST, sashes: 'sash#e2e2dc',
  lines: [{ edges: [1], at: shares(K7, Y7) }, { edges: [2], at: shares(L7, X7) }],
  rows: [
    NONE,
    { y: [4.35, 8.5], w: 1.15, lo: 5.55, hi: 7.5, frame: 0.2, sill: true, head: 'slab', frieze: 0.24, out: 0.34, sash: [2, 3] },
    { y: [8.5, 12.1], w: 1.1, lo: 9.35, hi: 11.05, frame: 0.2, sill: true, head: 'slab', frieze: 0.22, out: 0.3, sash: [2, 3] },
    { y: [12.1, 16.35], w: 1.05, lo: 12.75, hi: 14.25, frame: 0.18, sill: true, sash: [2, 3] },
  ],
  members: [
    at7('slGround7'), at7('slFields7'), at7('slBasilisk7', 2.77), at7('slDormers7'), at7('slPipe7', 10.55), at7b('slGround7b'), at7b('slFields7b'), at7b('slDormers7b'),
    ...[0, 1].flatMap((line): FrontMember[] => [{ is: 'belt', line, y: [4.2, 4.42], d: 0.1, m: '#a5a396' }, { is: 'cornice', line, y: [15.3, 16.35], d: 0.62, under: 'none', roof: 'tile#6d4338' }]),
    { is: 'flag', at: [spot(shares(K7, Y7), 6.5 / K7)], y: 4.5, flag: { m: ['#b3353b', '#dcdad4', '#b3353b'], pole: 1.5, rise: 42, w: 0.8, h: 1.3 } },
  ],
};
const SHOP7 = { is: 'shop', kind: 'books', m: 'sash#d5d3cc', unit: [0.4, 10] } as const, base7 = { wall: SLATE, foot: 0.4, footM: '#85887d', footD: 0.03 };
pieces.slGround7 = all(ground(L7, 4.35, [{ x: 1.0, w: 1.0, lo: 0.8, hi: 2.75, ...SHOP7, unit: [0.5, 10] }, { x: 2.75, w: 0.95, lo: 0.7, hi: 2.75, ...SHOP7, unit: [0.5, 10] }, { x: 4.7, w: 1.15, hi: 3.05, ...SHOP7, unit: [0.5, 10], enter: true }, { x: 6.6, w: 1.0, lo: 0.6, hi: 2.75, ...SHOP7, unit: [0.5, 10] }, { x: 8.85, w: 1.7, lo: 0.7, hi: 3.0, ...SHOP7, unit: [0.5, 10] }], base7), (p) => { p.box('#c9beb5', 0.3, 9.4, 3.38, 4.05, 0, 0.05); p.text('#4d4a52', 'ANTIQUARIAT & BUCHHANDEL', 4.85, 3.54, 0.34, 0.05, 0.008, 9, true); });
pieces.slGround7b = all(ground(K7, 4.35, [{ x: 2.4, w: 1.1, lo: 0.95, hi: 2.75, is: 'window', m: 'sash#4b4a44' }, { x: 5.0, w: 1.1, hi: 2.75, is: 'door', m: 'sash#4a3a2e', fan: 2.2 }], base7), (p) => p.box('#4d6558', 6.2, 6.7, 1.7, 2.3, 0, 0.03));
const fields7 = (xs: number[]) => rimmed(xs.flatMap((x): Array<[number, number, number, number]> => [[x, 4.95, 0.95, 0.42], [x, 8.83, 0.9, 0.38], [x, 12.36, 0.85, 0.3]]), MOSS, MOSST); pieces.slFields7 = fields7(X7); pieces.slFields7b = fields7(Y7);
pieces.slBasilisk7 = basilisk; pieces.slDormers7 = dormers([[1.6, 16.4], [5.2, 16.4], [8.8, 16.4]], 0.9, 2.2, 'tile#6d4338', '#c9c6bb', 1.0, 1.15); pieces.slDormers7b = dormers([[3.6, 16.4]], 0.9, 2.2, 'tile#6d4338', '#c9c6bb', 1.0, 1.15);
pieces.slPipe7 = (p, { x0: x }) => { p.limb('metal#8b8f8a', [x, 0.3, 0.1], [x, 15.3, 0.1], 0.055, 0.055, 7); };

// ---------------------------------------------------------------- 7a, the red house with the gable
const LA = 9.79, XA = [1.6, 5.0, 8.35], RUBY = '#a5524e', RUBYD = '#8c4640', PLASTER = '#c9c4b9', atA = placed(shares(LA, XA), LA);
const N7A: FrontPlan = {
  house: 'context-923', atticDepth: { 0: 0.24 }, photos: ['commons:Schönlaterngasse 7A, Vienna.jpg', 'commons:Schönlaterngasse, Vienna.jpg'],
  shop: -1, open: true, bare: [3], top: 14.2, wall: RUBY, trim: PLASTER, sashes: 'sash#e3e1da',
  lines: [{ edges: [3], at: shares(LA, XA) }],
  rows: [
    NONE,
    { y: [4.2, 8.35], w: 1.2, lo: 5.05, hi: 7.3, frame: 0.18, sill: true, head: 'slab', frieze: 0.14, out: 0.3, sash: [2, 3] },
    { y: [8.35, 11.4], w: 1.15, lo: 9.05, hi: 10.6, frame: 0.17, sill: true, head: 'slab', frieze: 0.05, out: 0.24, sash: [2, 3] },
    { y: [11.4, 14.2], w: 1.05, lo: 11.95, hi: 13.25, frame: 0.17, sill: true, head: 'slab', frieze: 0.04, out: 0.22, sash: [2, 3] },
  ],
  members: [atA('slGround7a'), atA('slGable7a'), atA('slTablet7a', 3.3, 6.2), atA('slTablet7a2', 6.75, 5.35), { is: 'belt', y: [3.98, 4.28], d: 0.2, m: '#8f8a80' }],
};
pieces.slGround7a = all(ground(LA, 4.2, [{ x: 1.55, w: 0.95, hi: 2.95, is: 'door', m: 'sash#2d2422', trim: 0.17, tm: '#cbc8bf', td: 0.05, fan: 2.25 }, { x: 4.2, w: 1.0, lo: 0.1, hi: 2.95, is: 'shop', kind: 'gift', m: 'sash#3a3836', trim: 0.17, tm: '#cbc8bf', td: 0.05 }, { x: 7.9, w: 1.25, hi: 2.95, is: 'shop', kind: 'gift', m: 'sash#3a3836', enter: true, trim: 0.17, tm: '#cbc8bf', td: 0.05 }], { wall: RUBYD, foot: 0.35, footM: '#7d4a44', footD: 0.03 }), (p) => { p.text('#2f2b2a', 'GALERIE', 5.9, 3.3, 0.5, 0.08, 0.08, 7.4, true); p.box('#2f3f5e', 0.75, 1.2, 3.35, 3.65, 0, 0.03); p.text('#e2e2de', '7A', 0.97, 3.42, 0.17, 0.03, 0.004); });
pieces.slGable7a = gableWall(LA, 14.2, 15.85, 19.45, [[1.75, 0.75, 14.75, 15.55, false], [4.9, 1.35, 14.65, 16.2, true], [8.05, 0.75, 14.75, 15.55, false], [4.9, 0.7, 17.3, 18.05, false]], RUBY, PLASTER, 'sash#e3e1da', 'tile#6b4237');
pieces.slTablet7a = (p, { x0: x, y }) => { p.box('#c9c0b4', x - 0.5, x + 0.5, y - 0.45, y + 0.45, 0, 0.04); p.text('#7a6f66', 'ROBERT SCHUMANN', x, y + 0.2, 0.075, 0.04, 0); for (let k = 0; k < 6; k++) p.box('#8b8078', x - 0.38, x + 0.38 - (k % 2) * 0.06, y + 0.08 - k * 0.08, y + 0.095 - k * 0.08, 0.04, 0.043); };
pieces.slTablet7a2 = (p, { x0: x, y }) => p.box('#9d938a', x - 0.15, x + 0.15, y - 0.13, y + 0.13, 0, 0.02);

// ---------------------------------------------------------------- 9, Alte Schmiede
const L9 = 11.5, X9 = [1.3, 3.55, 5.8, 8.0, 10.2], VANILLA = '#d3ccb4', CHALK = '#dcdbd5', BLUSH = '#c2b0a6', at9 = placed(shares(L9, X9), L9);
const N9: FrontPlan = {
  house: 'context-1005', photos: ['commons:Haus-Schönlaterngasse 9-01.jpg', 'commons:Alte Schmiede Wien 1010.JPG', 'commons:Wien 01 Schönlaterngasse a.jpg'],
  shop: -1, open: true, bare: [3], top: 18.1, wall: VANILLA, trim: CHALK, sashes: 'sash#e3e3de',
  lines: [{ edges: [3], at: shares(L9, X9) }],
  rows: [
    NONE,
    { y: [4.3, 8.2], w: 1.1, lo: 5.25, hi: 7.3, frame: 0.17, sill: true, apron: 'panel', head: 'slab', frieze: 0.2, out: 0.3, sash: [2, 3] },
    { y: [8.2, 11.75], w: 1.1, lo: 9.05, hi: 10.9, frame: 0.17, sill: true, apron: 'panel', head: 'slab', frieze: 0.16, out: 0.28, sash: [2, 3] },
    { y: [11.75, 14.95], w: 1.05, lo: 12.5, hi: 14.15, frame: 0.17, sill: true, apron: 'panel', head: 'slab', frieze: 0.1, out: 0.24, sash: [2, 3] },
    { y: [14.95, 18.1], w: 1.0, lo: 15.5, hi: 16.75, frame: 0.16, sill: true, sash: [2, 2] },
  ],
  members: [at9('slGround9'), at9('slKey9', 4.65, 5.15), { is: 'belt', y: [4.1, 4.38], d: 0.18, m: '#c4bfb0' }, { is: 'cornice', y: [17.2, 18.1], d: 0.55, under: 'none', roof: 'tile#6d4a3e' }],
};
pieces.slGround9 = all(ground(L9, 4.3, [{ x: 1.3, w: 1.1, hi: 2.75, is: 'shop', kind: 'books', m: 'sash#2e2c2b', trim: 0.22, tm: CHALK, td: 0.05, enter: true, unit: [0.5, 7] }, { x: 3.55, w: 1.15, hi: 2.75, is: 'shop', kind: 'books', m: 'sash#2e2c2b', trim: 0.22, tm: CHALK, td: 0.05, enter: true, unit: [0.5, 7] }, { x: 5.95, w: 1.2, lo: 0.1, hi: 2.8, is: 'shop', kind: 'books', m: 'sash#2e2c2b', trim: 0.22, tm: CHALK, td: 0.05, unit: [0.5, 7] }, { x: 9.55, w: 2.6, hi: 3.25, rise: 0.75, is: 'gate', m: 'sash#2b2523', trim: 0.2, tm: CHALK, td: 0.05, parts: [0.45], deep: 0.32 }], { wall: BLUSH, foot: 0.3, footM: '#a89a90', footD: 0.02 }), (p) => { p.text('#3c3a38', 'ALTE SCHMIEDE', 3.75, 3.32, 0.55, 0.05, 0.08, 7.6, true); p.box('#4a4038', 7.3, 8.0, 1.5, 2.6, 0, 0.07); p.box('#c9c6bc', 7.38, 7.68, 1.75, 2.45, 0.07, 0.075); p.box('#56659a', 7.72, 7.94, 1.9, 2.4, 0.07, 0.075); });
pieces.slKey9 = smithSign;

export const fronts: FrontPlan[] = [N3, CHAPEL, TOWER, N4, N6, N8, N7, N7A, N9];

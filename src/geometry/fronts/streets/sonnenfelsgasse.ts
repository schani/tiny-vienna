import { type FrontMember, type FrontPlan, type FrontRow, type FrontWindow, type Pieces, spot } from '../plan';
import { all, bay, ground, type Hole, sunk } from './laneKit';
import { banded, mullions } from './lugeckPieces';
import { kerbStone } from './schoenlaterngassePieces';
import { dormers } from './stephansplatzPieces';
import { basketBars, cellarDoor, cellarName, cellarSign, cloudLady, flowerDrops, ivyGate, lionGate, scrollCrests, shellCorbels, strapStrips, swungHoods, vineFields } from './sonnenfelsgassePieces';

/** Sonnenfelsgasse, house by house after photographs; how the plans are written: ../README.md */
export const pieces: Pieces = {};
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);
const NONE: FrontRow = { y: [-1, -0.9], at: [] };
/** pieces that stand at a place in metres on a front with these axes */
const placed = (at: number[], long: number, line = 0) => (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line, at: x === undefined ? -1 : spot(at, x / long), y });

// ---------------------------------------------------------------- 3, the Hildebrandt house with the Zwölf-Apostelkeller
const L3 = 19.59, X3 = [1.83, 4.79, 7.75, 11.28, 14.81, 17.77], S3 = [0.4, 3.31, 6.27, 9.23, 13.33, 16.29, 19.19], GREY = '#cbc7bc', PALE = '#d2cec4', UMBER = '#8b8171', WHITE = 'sash#e2e1dc';
const at3 = placed(shares(L3, X3), L3);
const N3: FrontPlan = {
  house: 'context-729', photos: ['commons:Sonnenfelsgasse 3 Ansicht 2.JPG', 'commons:Wien 01 Sonnenfelsgasse 03 a.jpg'],
  shop: -1, open: true, bare: [2], top: 21.1, wall: GREY, trim: '#c0bbb0', sashes: WHITE,
  lines: [{ edges: [2], at: shares(L3, X3) }],
  rows: [
    NONE,
    { y: [4.85, 10.5], w: 1.3, lo: 5.95, hi: 8.6, frame: 0.17, sill: true, sash: [2, 4], bays: { 3: { w: 2.65, sash: [4, 4] } } },
    { y: [10.5, 15.5], w: 1.3, lo: 11.25, hi: 13.45, frame: 0.17, sill: true, sash: [2, 4], bays: { 3: { w: 2.65, sash: [4, 4] } } },
    { y: [15.5, 21.1], w: 1.3, lo: 16.35, hi: 18.45, frame: 0.15, sill: true, sash: [2, 4], bays: { 3: { w: 2.65, sash: [4, 4] } } },
  ],
  members: [
    at3('soGround3'), at3('soPosts3'), at3('soCellar3', X3[3]), at3('soStrips3'), at3('soHoods3'), at3('soLady3', X3[3], 9.0), at3('soVines3'), at3('soName3', undefined, 5.2), at3('soSign3', 0.75, 5.7), at3('soDormers3'),
    { is: 'belt', y: [4.55, 4.72], d: 0.12 }, { is: 'belt', y: [4.72, 5.0], d: 0.3 }, { is: 'cornice', y: [19.8, 21.1], d: 0.75, under: 'none', roof: 'tile#7d4a3b' },
    { is: 'flag', at: [spot(shares(L3, X3), 19.0 / L3)], y: 4.3, flag: { m: ['#b3353b', '#dcdad4', '#b3353b'], pole: 1.6, rise: 38, w: 0.9, h: 1.4 } },
    { is: 'sign', at: spot(shares(L3, X3), 16.4 / L3), y: 3.75, sign: { w: 0.7, h: 0.7, s: ['SAMY', 'ARCHITEKT'], m: '#2b2c2a', ink: '#cfcf9a' } },
  ],
};
pieces.soGround3 = all(ground(L3, 4.85, [
  { x: 2.0, w: 1.9, lo: 0.15, hi: 3.3, is: 'shop', kind: 'generic', enter: true, m: WHITE, trim: 0.2, tm: '#dedbd3', td: 0.07 }, { x: 5.1, w: 1.35, lo: 0.65, hi: 3.3, is: 'shop', kind: 'generic', m: WHITE, trim: 0.2, tm: '#dedbd3', td: 0.07 }, { x: 7.95, w: 1.2, lo: 0.65, hi: 3.3, is: 'shop', kind: 'generic', m: WHITE, trim: 0.2, tm: '#dedbd3', td: 0.07 },
  { x: X3[3], w: 1.75, hi: 3.3, rise: 0.4, is: 'gate', m: 'sash#4a3529', deep: 0.45 }, { x: 14.4, w: 1.1, lo: 0.1, hi: 3.25, is: 'door', m: 'sash#8fa294', fan: 2.35, trim: 0.18, tm: '#dedbd3', td: 0.06 }, { x: 17.75, w: 1.5, lo: 0.75, hi: 3.2, is: 'shop', kind: 'generic', m: 'sash#7d6a55', trim: 0.18, tm: '#dedbd3', td: 0.06 },
], { wall: PALE, h: 0.5, d: 0.03, gap: 0.035, from: 0.55, foot: 0.5, footM: '#b5b0a6', footD: 0.05 }));
pieces.soPosts3 = mullions([[X3[3], 5.95, 8.6], [X3[3], 11.25, 13.45], [X3[3], 16.35, 18.45]], 0.2, '#c0bbb0', '#c0bbb0');
pieces.soCellar3 = cellarDoor('#c9c4b9', UMBER); pieces.soStrips3 = strapStrips(S3, [5.0, 9.75, 10.5, 18.9], 0.72, '#c3bfb5', UMBER);
pieces.soHoods3 = swungHoods([...X3.filter((_, i) => i !== 3).flatMap((x): Array<[number, number, number, number]> => [[x, 1.02, 9.18, 0.52], [x, 1.0, 14.05, 0.5]]), [X3[3], 1.62, 14.05, 0.72]], UMBER, '#9d9484');
pieces.soLady3 = cloudLady; pieces.soVines3 = scrollCrests([5.45, 10.85, 15.9].flatMap((y) => X3.map((x, i): [number, number, number, number] => [x, y - 0.22, i === 3 ? 1.1 : 0.62, 0.36])), '#a59c8b'); pieces.soName3 = cellarName(8.6, 16.0); pieces.soSign3 = cellarSign;
pieces.soDormers3 = dormers([2.6, 6.3, 10.0, 13.6, 17.0].map((x): [number, number] => [x, 21.75]), -1.0, 3.2, 'tile#7d4a3b', '#b8784e', 1.1, 1.3);

// ---------------------------------------------------------------- 5, Zur kleinen Weintraube
const L5 = 12.45, X5 = [2.75, 6.7, 10.05], OLIVE = '#a49a82', OLIVET = '#a09680', at5 = placed(shares(L5, X5), L5), pair = (w: number, up = 3): FrontRow['bays'] => ({ 0: { w, sash: [4, up] }, 2: { w, sash: [4, up] } });
const N5: FrontPlan = {
  house: 'context-90', photos: ['commons:Wien 01 Sonnenfelsgasse 05 a.jpg', 'commons:Wien 01 Sonnenfelsgasse 03 a.jpg'],
  shop: -1, open: true, bare: [2], top: 19.6, wall: OLIVE, trim: OLIVET, sashes: WHITE,
  lines: [{ edges: [2], at: shares(L5, X5) }],
  rows: [
    NONE,
    { y: [4.45, 9.2], w: 1.15, lo: 5.2, hi: 7.25, frame: 0.05, sill: true, head: 'slab', frieze: 0.36, carved: true, out: 0.34, sash: [2, 3], bays: pair(2.4) },
    { y: [9.2, 12.6], w: 1.1, lo: 9.85, hi: 11.6, frame: 0.05, sill: true, head: 'slab', frieze: 0.24, carved: true, out: 0.32, sash: [2, 3], bays: pair(2.3) },
    { y: [12.6, 15.5], w: 1.05, lo: 13.05, hi: 14.6, frame: 0.04, sill: false, sash: [2, 3], bays: pair(2.2) },
    { y: [15.5, 19.6], w: 1.05, lo: 16.2, hi: 17.7, frame: 0.04, sill: false, sash: [2, 2], bays: pair(2.15, 2) },
  ],
  members: [
    at5('soGround5'), at5('soPosts5'), at5('soFields5'), at5('soSills5'), { is: 'quoins', at: [-1, 3], y: [4.7, 15.3], w: 0.75, h: 0.6, d: 0.05 },
    { is: 'belt', y: [4.3, 4.5], d: 0.16 }, { is: 'belt', y: [15.35, 15.6], d: 0.2 }, { is: 'cornice', y: [18.55, 19.6], d: 0.6, under: 'teeth', roof: 'metal#7a7f80' },
    { is: 'sign', at: spot(shares(L5, X5), 4.35 / L5), y: 3.95, sign: { w: 0.75, h: 1.05, s: ['all', 'isola'], m: '#c7cedb', ink: '#30486e', fill: 0.4 } }, { is: 'sign', at: spot(shares(L5, X5), 11.95 / L5), y: 3.9, sign: { w: 1.3, h: 0.55, s: ['2nd Deal'], m: '#232323', ink: '#dedbd2' } },
  ],
};
pieces.soGround5 = all(ground(L5, 4.45, [
  { x: 2.75, w: 2.5, lo: 0.12, hi: 2.95, is: 'shop', kind: 'restaurant', enter: true, m: 'sash#4c2a24', deep: 0.45, trim: 0.32, tm: '#d3d0c8', td: 0.05 }, { x: 7.1, w: 1.8, hi: 3.15, is: 'gate', m: 'sash#23241f', trim: 0.22, tm: OLIVET, td: 0.07, parts: [0.28, 0.5] }, { x: 10.5, w: 2.0, lo: 0.55, hi: 3.0, is: 'shop', kind: 'fashion', m: WHITE, trim: 0.26, tm: '#d3d0c8', td: 0.06 },
], { wall: OLIVE, foot: 0.4, footM: '#8f8874', footD: 0.04 }), (p) => {
  for (const [a, b] of [[0.2, 1.85], [3.75, 5.55]]) { p.box('#aeb9cc', a, b, 3.5, 4.05, 0, 0.12); p.box('#cfd6e0', a + 0.03, b - 0.03, 3.53, 4.02, 0.12, 0.125); p.text('#3b5480', "ALL'ISOLA", (a + b) / 2 + 0.2, 3.72, 0.19, 0.125, 0.004); p.box('#6c8fb8', a + 0.05, b - 0.05, 3.57, 3.63, 0.125, 0.128); }
  for (const [a, b] of [[0.25, 1.05], [4.5, 5.35]]) { p.box('#3c6a92', a, b, 0.75, 3.2, 0, 0.04); p.box('#c2d0da', a + 0.03, b - 0.03, 2.45, 3.17, 0.04, 0.043); p.box('#c8a44c', a + 0.12, b - 0.12, 2.6, 2.66, 0.043, 0.046); for (let i = 0; i < 9; i++) p.box('#a9c0d2', a + 0.1, b - 0.18 - (i % 3) * 0.08, 0.95 + i * 0.14, 0.975 + i * 0.14, 0.04, 0.043); } p.box('#2c4275', 6.95, 7.25, 3.62, 3.92, 0, 0.05); p.text('#dedfe0', '5', 7.1, 3.69, 0.16, 0.05, 0.004);
});
pieces.soPosts5 = mullions([X5[0], X5[2]].flatMap((x): Array<[number, number, number]> => [[x, 5.2, 7.25], [x, 9.85, 11.6], [x, 13.05, 14.6], [x, 16.2, 17.7]]), 0.2, OLIVET, OLIVET);
pieces.soFields5 = vineFields([[X5[0], 8.85, 2.45, 0.85, false], [X5[1], 8.85, 1.2, 0.85, true], [X5[2], 8.85, 2.3, 0.85, false]], '#aaa089', '#93886f');
pieces.soSills5 = (p) => { for (const [x, w] of [[X5[0], 1.4], [X5[1], 0.78], [X5[2], 1.35]]) { p.box(OLIVET, x - w, x + w, 12.78, 12.9, 0, 0.26, true); p.box('metal#6f7271', x - w - 0.02, x + w + 0.02, 12.9, 12.93, 0, 0.28, true); for (const s of [-1, 1]) p.box(OLIVET, x + s * (w - 0.2) - 0.09, x + s * (w - 0.2) + 0.09, 12.42, 12.78, 0, 0.16, true); } };

// ---------------------------------------------------------------- 11, Zu den sechs Schimmeln
const W11 = [7.87, 3.93, 7.88], X11 = [[1.5, 4.2, 6.75], [1.965], [1.1, 3.65, 6.4]], OCHRE = '#b8a781', YELLOW = '#c6b586', STONE = '#c0b69e', at11 = W11.map((w, i) => placed(shares(w, X11[i]), w, i));
const N11: FrontPlan = {
  house: 'context-692', photos: ['commons:Wien 01 Sonnenfelsgasse 11 a.jpg', 'commons:Wien 01 Sonnenfelsgasse 11 b.jpg', 'commons:Wien 01 Sonnenfelsgasse 13 a.jpg'],
  shop: -1, open: true, bare: [3, 4, 6, 8], top: 21.1, wall: OCHRE, trim: YELLOW, sashes: WHITE,
  lines: [{ edges: [3, 4], at: shares(W11[0], X11[0]) }, { edges: [6], at: shares(W11[1], X11[1]) }, { edges: [8], at: shares(W11[2], X11[2]) }],
  rows: [
    NONE,
    { y: [4.75, 9.4], w: 1.25, lo: 5.65, hi: 7.95, frame: 0.2, sill: true, head: 'slab', frieze: 0.28, carved: true, out: 0.32, sash: [2, 3] },
    { y: [9.4, 13.2], w: 1.15, lo: 10.05, hi: 11.85, frame: 0.18, sill: true, head: 'slab', frieze: 0.14, out: 0.3, sash: [2, 3] },
    { y: [13.2, 16.8], w: 1.12, lo: 13.85, hi: 15.5, frame: 0.17, sill: true, head: 'slab', frieze: 0.14, out: 0.28, sash: [2, 3] },
    { y: [16.8, 21.1], w: 1.08, lo: 17.4, hi: 18.85, frame: 0.16, sill: true, sash: [2, 2] },
  ],
  members: [
    ...[0, 1, 2].flatMap((i): FrontMember[] => [at11[i](`soGround11${i}`), at11[i](`soCrests11${i}`), { is: 'belt', line: i, y: [4.55, 4.85], d: 0.16 }, { is: 'belt', line: i, y: [5.05, 5.17], d: 0.07 }, { is: 'cornice', line: i, y: [20.0, 21.1], d: 0.6, under: 'none', roof: 'metal#6f7f76' }]),
    at11[1]('soGate11', X11[1][0]), at11[1]('soDrops11'), ...([[0, 5.48], [2, 2.38]] as Array<[number, number]>).map(([line, x]): FrontMember => ({ is: 'pilaster', line, at: [spot(shares(W11[line], X11[line]), x / W11[line])], w: 0.62, y: [0.6, 20.0], d: 0.09, order: 'plain' })),
    { is: 'pilaster', line: 0, at: [-0.76], w: 0.62, y: [0.6, 20.0], d: 0.09, order: 'plain' }, { is: 'pilaster', line: 2, at: [2.76], w: 0.62, y: [0.6, 20.0], d: 0.09, order: 'plain' },
  ],
};
const g11 = (long: number, holes: Hole[]) => all(ground(long, 4.75, holes, { wall: OCHRE, foot: 0.55, footM: '#b39b72', footD: 0.06 }), sunk(holes.filter((k) => k.is !== 'open').map((k) => [k.x, k.w + 0.5, 3.68, 4.38]), OCHRE, YELLOW, 0.05, 0.07)), yel = { trim: 0.2, tm: YELLOW, td: 0.07, m: WHITE };
pieces.soGround110 = g11(W11[0], [{ x: 1.5, w: 1.2, lo: 0.75, hi: 3.3, is: 'shop', kind: 'generic', ...yel }, { x: 4.0, w: 1.0, hi: 3.3, is: 'door', fan: 2.5, ...yel, m: 'sash#a58c50' }, { x: 6.75, w: 1.2, lo: 0.75, hi: 3.3, is: 'shop', kind: 'generic', ...yel }]);
pieces.soGround111 = ground(W11[1], 4.75, [{ x: X11[1][0], w: 2.4, hi: 3.55, rise: 0.75, is: 'gate', m: 'sash#3a2c25', deep: 0.35, parts: [0.3, 0.66] }], { wall: OCHRE });
pieces.soGround112 = all(g11(W11[2], [{ x: 1.2, w: 1.35, lo: 1.35, hi: 3.3, is: 'window', sash: [2, 2], ...yel }, { x: 5.0, w: 1.95, lo: 0.1, hi: 3.35, is: 'shop', kind: 'gift', enter: true, ...yel }]), (p) => { p.box('#5b5a56', 0.6, 1.8, 0.35, 1.0, 0.05, 0.09); p.box('#262625', 2.95, 3.5, 1.75, 2.5, 0.09, 0.13); p.text('#d8d5cc', 'GALERIE', 3.22, 2.28, 0.085, 0.13, 0.004); p.text('#d8d5cc', 'BIELER', 3.22, 2.13, 0.085, 0.13, 0.004); p.box('#cfcfca', 0.15, 0.5, 3.35, 3.65, 0, 0.05); p.text('#33383a', '11', 0.325, 3.42, 0.17, 0.05, 0.004); });
W11.forEach((_, i) => { pieces[`soCrests11${i}`] = scrollCrests(X11[i].flatMap((x): Array<[number, number, number, number]> => [[x, 8.62, 0.82, 0.86], [x, 12.36, 0.6, 0.58], [x, 15.98, 0.5, 0.44]]), YELLOW); });
pieces.soGate11 = ivyGate(STONE, 1.2, 2.8, 3.55, 4.9); pieces.soDrops11 = flowerDrops([X11[1][0] - 0.95, X11[1][0] + 0.95], 5.9, 8.3, YELLOW);

// ---------------------------------------------------------------- 13, Zum braunen Hirschen
const L13 = 13.13, X13 = [2.05, 5.2, 8.3, 11.25], CHALK = '#d5d5d1', at13 = placed(shares(L13, X13), L13);
const N13: FrontPlan = {
  house: 'context-112', photos: ['commons:Wien 01 Sonnenfelsgasse 13 a.jpg'],
  shop: -1, open: true, bare: [1], top: 19.0, wall: CHALK, trim: '#cdcdc9', sashes: WHITE,
  lines: [{ edges: [1], at: shares(L13, X13) }],
  rows: [
    NONE,
    { y: [4.65, 8.5], w: 1.12, lo: 5.4, hi: 7.4, frame: 0.17, sill: true, sash: [2, 3] },
    { y: [8.5, 12.2], w: 1.08, lo: 9.2, hi: 11.05, frame: 0.17, sill: true, head: 'gable', frieze: 0.1, rise: 0.36, out: 0.34, sash: [2, 3] },
    { y: [12.2, 15.3], w: 1.05, lo: 12.75, hi: 14.35, frame: 0.16, sill: true, head: 'slab', frieze: 0.1, out: 0.3, sash: [2, 3] },
    { y: [15.3, 19.0], w: 1.0, lo: 15.95, hi: 17.35, frame: 0.12, sill: false, sash: [2, 2] },
  ],
  members: [
    at13('soGround13'), { is: 'belt', y: [4.4, 4.72], d: 0.2 }, { is: 'belt', y: [8.38, 8.62], d: 0.06 }, { is: 'belt', y: [15.2, 15.45], d: 0.08 }, { is: 'cornice', y: [18.0, 19.0], d: 0.6, under: 'blocks', step: 0.6, roof: 'metal#7f8486' },
  ],
};
pieces.soGround13 = all(ground(L13, 4.65, [
  { x: 1.15, w: 0.95, hi: 3.1, is: 'door', m: WHITE, fan: 2.3, trim: 0.12, td: 0.05 }, { x: 4.75, w: 1.35, hi: 3.0, is: 'door', leaves: 2, m: 'sash#8f8c86', bars: 'mesh' }, { x: 8.2, w: 0.85, hi: 3.05, is: 'door', m: WHITE, fan: 2.35, trim: 0.12, td: 0.05 },
  { x: 11.2, w: 2.2, hi: 3.75, arch: true, is: 'gate', m: 'sash#d3d3ce', deep: 0.35, trim: 0.4, tm: '#bfb8a6', td: 0.16, ears: true, key: true, parts: [0.32, 0.6] },
], { wall: CHALK, foot: 0.4, footM: '#bfbfba', footD: 0.04 }), (p) => { for (const x of [0.3, 3.3, 9.4]) p.box('#e0dfda', x - 0.13, x + 0.13, 3.75, 3.95, 0, 0.14); p.box('#cfd2d2', 6.3, 6.6, 1.5, 1.85, 0, 0.02); for (const s of [-1, 1]) { p.box('#dedbd4', 11.2 + s * 0.55 - 0.33, 11.2 + s * 0.55 + 0.33, 1.35, 1.8, -0.29, -0.27); p.box('#a8443c', 11.2 + s * 0.55 - 0.28, 11.2 + s * 0.55 + 0.28, 1.62, 1.74, -0.27, -0.265); } p.box('#2c4275', 9.28, 9.56, 3.0, 3.28, 0, 0.04); p.text('#dedfe0', '13', 9.42, 3.07, 0.14, 0.04, 0.004); });

// ---------------------------------------------------------------- 15, corner of Schönlaterngasse
const W15 = [8.22, 9.51, 0.71, 25.31], X15 = [[2.35, 5.85], [2.35, 6.75], [0.355], [2.2, 5.2, 8.2, 11.2, 14.2, 17.2, 20.2, 23.2]], CLAY = '#a59c8c', ROSE = '#c3b7a7', WEDGE = '#b3a88f', at15 = W15.map((w, i) => placed(shares(w, X15[i]), w, i));
const wide15 = (w: number): FrontWindow => ({ w, sash: [4, 3] });
const N15: FrontPlan = {
  house: 'context-695', photos: ['commons:Wien 01 Sonnenfelsgasse 15 a.jpg', 'commons:Wien 01 Sonnenfelsgasse 15 b.jpg', 'commons:Wien 01 Sonnenfelsgasse 13 a.jpg'],
  shop: -1, open: true, bare: [2, 4, 5, 6], top: 16.4, wall: CLAY, trim: '#8d8474', sashes: WHITE,
  lines: [{ edges: [2], at: shares(W15[0], X15[0]) }, { edges: [4], at: shares(W15[1], X15[1]), rows: { 1: { bays: { 0: wide15(2.3) } }, 2: { bays: { 0: wide15(2.25) } }, 3: { bays: { 0: wide15(2.2) } } } }, { edges: [5], at: [0.5], rows: { 1: null, 2: null, 3: null } }, { edges: [6], at: shares(W15[3], X15[3]) }],
  rows: [
    NONE,
    { y: [4.4, 8.5], w: 1.2, lo: 5.45, hi: 7.4, frame: 0.08, sill: true, head: 'slab', frieze: 0.2, out: 0.38, sash: [2, 3] },
    { y: [8.5, 12.3], w: 1.15, lo: 9.35, hi: 11.1, frame: 0.08, sill: true, head: 'slab', frieze: 0.18, out: 0.36, sash: [2, 3] },
    { y: [12.3, 16.4], w: 1.1, lo: 12.95, hi: 14.5, frame: 0.08, sill: true, sash: [2, 3] },
  ],
  members: [
    ...[0, 1, 2, 3].flatMap((i): FrontMember[] => [at15[i](`soGround15${i}`), { is: 'belt', line: i, y: [8.42, 8.58], d: 0.06 }, { is: 'belt', line: i, y: [12.22, 12.38], d: 0.06 }, { is: 'cornice', line: i, y: [15.5, 16.4], d: 0.55, under: 'none', roof: 'tile#6f4c40' }]),
    at15[1]('soGate15', 2.35), at15[1]('soPosts15'), at15[1]('soKerb15', 9.35),
    { is: 'flag', line: 1, at: [spot(shares(W15[1], X15[1]), 4.6 / W15[1])], y: 5.0, flag: { m: ['#b3353b', '#dcdad4', '#b3353b'], pole: 1.6, rise: 38, w: 0.9, h: 1.4 } },
    { is: 'sign', line: 0, at: spot(shares(W15[0], X15[0]), 4.3 / W15[0]), y: 3.9, sign: { w: 0.6, h: 1.7, s: ['bor', 'ist', 'erie'], m: '#c9c6cc', ink: '#5a7a54', fill: 0.4 } }, { is: 'sign', line: 1, at: spot(shares(W15[1], X15[1]), 8.5 / W15[1]), y: 3.8, sign: { w: 0.75, h: 0.75, s: ['LA CAVE'], m: '#27463a', ink: '#c9b987', rim: true, fill: 0.3 } },
  ],
};
const rough = { wall: ROSE, foot: 0.55, footM: '#b5b0a5', footD: 0.05 }, bask = { is: 'window' as const, rise: 0.42, m: 'sash#4b4a46', deep: 0.3 };
pieces.soGround150 = all(ground(W15[0], 4.4, [{ x: 2.35, w: 1.9, lo: 0.85, hi: 2.75, is: 'shop', kind: 'gift', rise: 0.42, m: WHITE, deep: 0.3 }, { x: 5.95, w: 1.15, hi: 2.75, is: 'door', rise: 0.42, m: 'sash#5b5850', deep: 0.3 }], rough), basketBars([[2.35, 1.9, 0.7, 2.75], [5.95, 1.15, 0.1, 2.75]], '#d2d0c9'));
pieces.soGround151 = all(ground(W15[1], 4.4, [{ x: 2.35, w: 1.95, hi: 2.95, arch: true, is: 'gate', m: 'sash#2b4a40', deep: 0.3, fan: 1.98, parts: [0.3, 0.7] }, { x: 5.6, w: 0.85, lo: 1.1, hi: 2.65, ...bask }, { x: 7.65, w: 1.15, hi: 2.75, is: 'door', rise: 0.42, m: 'sash#5b5850', deep: 0.3 }], rough), basketBars([[5.6, 0.85, 1.05, 2.65], [7.65, 1.15, 0.1, 2.75]], '#d2d0c9'), (p) => { p.box('#c8b43e', 0.25, 0.7, 1.45, 1.9, 0, 0.03); p.box('#2c4275', 0.35, 0.68, 3.05, 3.38, 0, 0.05); p.text('#dedfe0', '15', 0.515, 3.14, 0.16, 0.05, 0.004); });
pieces.soGround152 = ground(W15[2], 4.4, [], rough);
pieces.soGround153 = all(ground(W15[3], 4.4, X15[3].map((x, i): Hole => ({ x, w: 1.0, lo: 1.1, hi: 2.65 + (i % 3) * 0.02, ...bask })), rough), basketBars(X15[3].map((x, i): [number, number, number, number] => [x, 1.0, 1.05, 2.65 + (i % 3) * 0.02]), '#d2d0c9'));
pieces.soPosts15 = mullions([[2.35, 5.45, 7.4], [2.35, 9.35, 11.1], [2.35, 12.95, 14.5]], 0.2, '#8d8474', '#8d8474');
pieces.soGate15 = lionGate(0.98, 1.97, WEDGE, '#9a8f78'); pieces.soKerb15 = kerbStone('#a5a197');

// ---------------------------------------------------------------- 17, the white house with the square bay
const L17 = 13.65, X17 = [1.75, 3.6, 6.0, 9.35, 11.5], MILK = '#dad9d3', at17 = placed(shares(L17, X17), L17), none = { 2: null };
const N17: FrontPlan = {
  house: 'context-690', photos: ['commons:Haus-Sonnenfelsgasse 17-01.jpg', 'commons:Wien 01 Sonnenfelsgasse 15 a.jpg'],
  shop: -1, open: true, bare: [2], top: 15.9, wall: MILK, trim: '#d2d1cb', sashes: WHITE,
  lines: [{ edges: [2], at: shares(L17, X17) }],
  rows: [
    NONE,
    { y: [4.1, 8.1], w: 1.05, lo: 4.95, hi: 7.05, frame: 0.12, sill: true, head: 'slab', frieze: 0.2, out: 0.28, sash: [2, 3], bays: none },
    { y: [8.1, 11.8], w: 1.0, lo: 8.95, hi: 10.8, frame: 0.12, sill: true, head: 'slab', frieze: 0.18, out: 0.26, sash: [2, 3], bays: none },
    { y: [11.8, 15.9], w: 1.0, lo: 12.6, hi: 14.15, frame: 0.12, sill: true, sash: [2, 3], bays: none },
  ],
  members: [
    at17('soGround17'), at17('soBay17', X17[2]), at17('soShell17'), at17('soStrips17'), at17('soStone17', 13.4),
    { is: 'belt', y: [4.0, 4.18], d: 0.07 }, { is: 'belt', y: [8.02, 8.18], d: 0.07 }, { is: 'cornice', y: [15.15, 15.9], d: 0.42, under: 'none', roof: 'metal#7c8286' },
    { is: 'sign', at: spot(shares(L17, X17), 0.35 / L17), y: 3.85, sign: { w: 1.15, h: 0.8, s: ['Restaurant', 'BAUER'], m: '#dcdad4', ink: '#2a2a2a', rim: true, fill: 0.5 } }, { is: 'sign', at: spot(shares(L17, X17), 10.3 / L17), y: 3.55, sign: { w: 0.95, h: 0.95, s: [' '], m: '#3a3230', ink: '#4a403c' } },
  ],
};
pieces.soGround17 = ground(L17, 4.1, [
  { x: 1.35, w: 0.85, hi: 2.75, is: 'door', m: WHITE, fan: 2.15, trim: 0.1, td: 0.04 }, { x: 3.7, w: 0.85, lo: 1.05, hi: 2.75, is: 'window', m: WHITE, trim: 0.13, td: 0.05 }, { x: 6.0, w: 1.55, hi: 3.0, arch: true, is: 'gate', m: 'sash#2f2a26', deep: 0.4, trim: 0.26, tm: '#cfccc2', td: 0.12, ears: true, parts: [0.35, 0.68] },
  { x: 9.25, w: 0.95, lo: 0.95, hi: 2.85, is: 'door', leaves: 2, parts: [0.5], m: 'sash#3d332d', deep: 0.08, trim: 0.12, td: 0.05 }, { x: 11.65, w: 1.3, hi: 3.15, is: 'door', leaves: 2, m: 'sash#3a3632', deep: 0.5, trim: 0.16, td: 0.06 },
], { wall: MILK, foot: 0.75, footM: '#cfcec8', footD: 0.04 });
pieces.soBay17 = bay({ w: 2.7, face: 2.7, d: 0.75, rows: [[3.95, 8.15], [8.15, 11.85], [11.85, 15.35]], wins: [[5.0, 7.05], [9.0, 10.85], [12.65, 14.2]], front: 2.0, side: 0.34, parts: 3, grid: [1, 3], wall: MILK, trim: '#d2d1cb', sash: WHITE, foot: 0.05, cap: 0.3, roof: 'metal#7c8286', ledge: 0.1, frame: 0.05 });
pieces.soShell17 = shellCorbels(6.0, 2.7, 3.95, 0.75, '#cfcec7'); pieces.soStrips17 = banded([[0, 0.95], [12.75, L17]], [[4.2, 15.1]], 0.48, MILK, 0.05); pieces.soStone17 = kerbStone('#d0cfca');

export const fronts: FrontPlan[] = [N3, N5, N11, N13, N15, N17];

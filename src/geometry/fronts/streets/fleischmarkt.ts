import { type FrontMember, type FrontPlan, type FrontRow, type FrontWindow, type Pieces, spot } from '../plan';
import { cassettes, curvedAttic, diglas, dropStrips, fans, front14, glassPorch, ironName, issakides, kaffee, lozenge, portal14, postGable, reliefs, riverGod, schwindPortal, scrolls, shopRow, verse } from './fleischmarktPieces';
import { all, bay, ground, type Hole } from './laneKit';
import { bracketPairs } from './lugeckPieces';
import { consoles } from './rotenturmPieces';
import { dormers } from './stephansplatzPieces';

/** Fleischmarkt, house by house after photographs; how the plans are written: ../README.md */
export const pieces: Pieces = {};
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);
const piece = (name: string, at = -1, line = 0, y = 0): FrontMember => ({ is: 'piece', name, line, at, y });
const GILT = 'metal#c9a044', NONE: FrontRow = { y: [-1, -0.9], at: [] };

// ---------------------------------------------------------------- 7, the coffee house of Julius Meinl
const L7 = 12.83, X7 = [1.9, 4.9, 7.95, 10.95], P7 = [3.4, 6.42, 9.45], SAND = '#b5ada0', SANDT = '#aaa193', LOAM = '#9c9181';
const F7: FrontPlan = {
  house: 'context-104', photos: ['commons:Fleischmarkt 7.jpg'],
  shop: -1, open: true, bare: [4], top: 23.3, wall: SAND, trim: SANDT, sashes: 'sash#e2e0d8',
  lines: [{ edges: [4], at: shares(L7, X7) }],
  rows: [
    NONE,
    { y: [5.75, 10.6], w: 1.4, lo: 6.3, hi: 9.05, frame: 0.17, sill: false, rail: true, head: 'slab', frieze: 0.62, out: 0.42 },
    { y: [10.6, 14.65], w: 1.35, lo: 10.8, hi: 12.95, frame: 0.17, sill: false, rail: true, head: 'slab', frieze: 0.42, out: 0.36 },
    { y: [14.65, 18.3], w: 1.35, lo: 14.95, hi: 16.75, frame: 0.17, sill: true, rail: true, head: 'slab', frieze: 0.36, out: 0.34 },
    { y: [18.3, 23.3], w: 1.35, lo: 19.05, hi: 20.35, frame: 0.1, sill: false, sash: [2, 1] },
  ],
  members: [
    piece('fmGround7'), piece('fmKaffee7'), piece('fmName7'), piece('fmEaves7'), piece('fmLozenge7'),
    { is: 'belt', y: [5.35, 5.8], d: 0.26 }, { is: 'belt', y: [6.0, 6.12], d: 0.1 }, { is: 'panel', at: [0.5, 1.5, 2.5], w: 1.35, y: [6.2, 10.2], d: 0.07 }, { is: 'belt', y: [18.62, 18.8], d: 0.14 }, { is: 'belt', y: [20.62, 20.86], d: 0.16, teeth: true },
    { is: 'cornice', y: [22.75, 23.3], d: 1.15, under: 'none', roof: 'metal#70685e' },
  ],
};
pieces.fmGround7 = all(ground(L7, 5.75, X7.map((x, i): Hole => i ? { x, w: 1.95, lo: 0.95, hi: 4.1, is: 'shop', kind: 'bags', unit: [3.9, 12], m: 'sash#a07a4a', trim: 0.14, tm: LOAM, td: 0.08 } : { x, w: 1.7, hi: 4.1, is: 'gate', m: 'sash#4a3627', fan: 3.0, trim: 0.14, tm: LOAM, td: 0.08 }), { wall: LOAM, foot: 0.75, footM: '#857a6c' }),
  (p) => { for (const x of P7) { for (const [a, b, c, d] of [[-0.42, 0.42, 1.1, 1.18], [-0.42, 0.42, 4.0, 4.08], [-0.42, -0.34, 1.1, 4.08], [0.34, 0.42, 1.1, 4.08]]) p.box(SANDT, x + a, x + b, c, d, 0, 0.05); } for (const x of [4.9, 7.95, 10.95]) { p.text(GILT, 'Picard', x, 3.35, 0.24, -0.1, 0.004, 6.4, true); } p.box(LOAM, 0, L7, 4.5, 4.62, 0, 0.1, true); });
pieces.fmKaffee7 = kaffee(P7, L7, { scene: 10.95, plaque: 14.4, arms: 16.0, low: 10.0 }, SAND, SANDT);
pieces.fmName7 = ironName([['JULIUS', 1.0, 2.5], ["MEINL'S", 4.2, 5.7], ['KAFFEE', 7.2, 8.7], ['IMPORT', 10.2, 11.7]], P7, 18.0, 0.42, 0.42, L7);
pieces.fmEaves7 = cassettes(L7, 21.35, 22.8, 1.05, 9, SANDT, '#8d8374'); pieces.fmLozenge7 = lozenge([...P7, 0.62, L7 - 0.62], 0.55, 18.95, 20.5, SANDT);

// ---------------------------------------------------------------- 12, Darvar-Hof, the corner of Köllnerhofgasse
const L12 = 22.5, S12 = 33.53, X12 = [2.9, 6.3, 8.8, 11.25, 13.7, 16.2, 19.6], K12 = [2.9, 6.35, 8.9, 11.45, 14.0, 16.6, 19.2, 21.8, 24.4, 27.0, 30.6], STONE = '#c9c0b1', STONET = '#cfc7b9';
const M12 = [[2.9, 7.1, 11.25, 15.4, 19.6], [2.9, 7.62, 12.72, 17.9, 23.1, 27.0, 30.6]];
const ends = (n: number, o: FrontWindow | null): FrontRow['bays'] => ({ 0: o, [n]: o });
const row12 = (o: Partial<FrontRow> & { y: [number, number] }, outer: FrontWindow | null | undefined): FrontRow[] => [0, 1].map((line): FrontRow => ({ ...o, lines: [line], ...(outer === undefined ? {} : { bays: ends(line ? 10 : 6, outer) }) }));
const F12: FrontPlan = {
  house: 'context-61', photos: ['commons:Fleischmarkt 12.jpg', 'commons:Köllnerhofgasse 6 - 1.jpg', 'commons:Wien-Innenstadt, die Köllnerhofgasse.JPG'],
  shop: 4.45, top: 26.4, base: '#bdb4a6', wall: STONE, trim: STONET, rough: '#c4bbab', sashes: 'sash#4c3128',
  lines: [{ edges: [14], at: shares(L12, X12) }, { edges: [0], at: shares(S12, K12) }],
  rows: [
    ...[0, 1].map((line): FrontRow => ({ y: [4.45, 8.45], at: shares(line ? S12 : L12, M12[line]), w: 2.35, lo: 5.05, hi: 7.35, frame: 0.12, sill: false, head: 'key', rail: true, sash: [3, 1], lines: [line] })),
    ...row12({ y: [8.45, 12.4], w: 1.2, lo: 9.3, hi: 11.3, frame: 0, sill: false, face: 'bands', course: 0.5, deep: 0.05 }, undefined),
    ...row12({ y: [12.4, 16.35], w: 1.15, lo: 13.45, hi: 15.3, frame: 0.17, sill: true, apron: 'panel', head: 'slab', frieze: 0.4, out: 0.34, carved: true, face: 'joints', course: 0.42, len: 40 }, null),
    ...row12({ y: [16.35, 20.1], w: 1.15, lo: 17.05, hi: 18.75, frame: 0.17, sill: true, apron: 'panel', head: 'slab', frieze: 0.34, out: 0.3, carved: true, face: 'joints', course: 0.42, len: 40 }, null),
    ...row12({ y: [20.1, 26.4], w: 1.1, lo: 21.2, hi: 22.75, frame: 0.17, sill: true }, undefined),
  ],
  members: [0, 1].flatMap((line): FrontMember[] => [
    { is: 'belt', line, y: [4.35, 4.95], d: 0.3, m: '#2c2422' }, { is: 'belt', line, y: [8.2, 8.55], d: 0.16 }, { is: 'belt', line, y: [12.05, 12.55], d: 0.34 }, { is: 'belt', line, y: [23.15, 23.35], d: 0.12 },
    { is: 'cornice', line, y: [24.3, 26.4], d: 1.0, under: 'corbels', step: 0.86, roof: 'metal#5a5c5c' },
    piece(`fmBays12${line}`, -1, line), piece(`fmArms12${line}`, -1, line), piece(`fmGables12${line}`, -1, line),
  ]).concat([
    { is: 'balcony', line: 0, over: [1.55, 4.45], y: 12.5, d: 1.0, rail: 'scroll', drop: 0.8, step: 1.5 }, piece('fmGate12', 5, 1),
    { is: 'banner', line: 1, at: [0.62], y: 7.5, banner: { w: 0.8, h: 2.3, m: '#c06a3c' } },
  ]),
};
const bay12 = bay({ w: 3.0, face: 1.7, d: 0.95, rows: [[12.75, 16.4], [16.4, 20.35]], wins: [[13.75, 15.6], [17.3, 18.95]], front: 1.2, side: 0.52, wall: STONE, trim: STONET, sash: 'sash#4c3128', foot: 1.5, cap: 0.35, roof: 'metal#77756f', panels: STONET, ledge: 0.16 });
const at12 = [[2.9, 19.6], [2.9, 30.6]];
[0, 1].forEach((line) => {
  const xs = at12[line];
  pieces[`fmBays12${line}`] = (p, at) => { for (const x of xs) { bay12(p, { ...at, x0: x }); p.run([[x - 1.02, 0.96], [x + 1.02, 0.96]], [[0, 16.15], [0.2, 16.2], [0.26, 16.32], [0, 16.4]], STONET); p.prism(STONET, [[x - 1.05, 16.4], [x + 1.05, 16.4], [x, 16.95]], 0.9, 1.14); } };
  pieces[`fmArms12${line}`] = consoles(xs, 1.55, 23.3, 24.3, STONET, 0.2, 0.5);
  pieces[`fmGables12${line}`] = dormers(xs.map((x): [number, number] => [x, 26.35]), 0.35, 2.4, 'metal#5a5c5c', STONET, 1.9, 1.7);
});
pieces.fmGate12 = (p, { x0: x }) => {
  const wood = 'sash#35241f'; p.box(wood, x - 1.35, x + 1.35, 0, 3.0, 0.12, 0.17); for (const s of [-1, 1]) { p.box(wood, x + s * 1.2 - 0.2, x + s * 1.2 + 0.2, 0, 4.2, 0.12, 0.42); p.box(wood, x + s * 1.2 - 0.26, x + s * 1.2 + 0.26, 3.0, 3.2, 0.12, 0.5, true); p.detail(0.08, () => { for (let k = 0; k < 7; k++) p.ball(wood, [x + s * 1.2, 1.3 + k * 0.24, 0.43], [0.09, 0.12, 0.05], 5); }); p.prism(wood, s < 0 ? [[x - 1.6, 4.95], [x - 0.45, 5.55], [x - 0.45, 5.7], [x - 1.6, 5.1]] : [[x + 0.45, 5.55], [x + 1.6, 4.95], [x + 1.6, 5.1], [x + 0.45, 5.7]], 0.1, 0.62); }
  p.box(wood, x - 1.5, x + 1.5, 4.1, 4.35, 0.12, 0.55, true); p.box('#2b1d19', x - 0.95, x + 0.95, 3.35, 4.05, 0.12, 0.34); p.text('#8f7650', 'DARVAR-HOF', x, 3.68, 0.22, 0.34, 0.02); p.box('#e9ebee', x - 0.13, x + 0.13, 3.38, 3.58, 0.34, 0.36); p.text('#2b2b2b', '6', x, 3.41, 0.14, 0.36, 0.004);
  for (const s of [-1, 1]) { p.box(wood, x + s * 0.47 - 0.4, x + s * 0.47 + 0.4, 0.25, 1.1, 0.17, 0.21); p.box('#33424a', x + s * 0.47 - 0.36, x + s * 0.47 + 0.36, 1.3, 2.6, 0.17, 0.185); }
};

// ---------------------------------------------------------------- 14, by Dehm and Olbricht
const L14 = 21.98, SAGE = '#ced2c8', WINE = 'sash#4b3a33', X14 = [1.98, 3.07, 4.16, 7.94, 10.98, 14.02, L14 - 4.16, L14 - 3.07, L14 - 1.98];
const lights = (o: FrontWindow = {}, mid: FrontWindow = {}): FrontRow['bays'] => ({ ...Object.fromEntries([0, 2, 6, 8].map((i) => [i, { w: 0.62, sash: [1, 2] as [number, number], frame: 0, sill: false, head: 'none' as const, ...o }])), ...Object.fromEntries([1, 7].map((i) => [i, { w: 1.12, frame: 0, sill: false, head: 'none' as const, ...o, ...mid }])) });
const F14: FrontPlan = {
  house: 'context-63', photos: ['commons:Fleischmarkt 14 Ansicht 2.jpg', 'commons:Fleischmarkt 12.jpg'],
  shop: -1, open: true, bare: [10], top: 24.8, wall: SAGE, trim: '#d3d7cd', sashes: WINE,
  lines: [{ edges: [10], at: shares(L14, X14) }],
  rows: [
    NONE,
    { y: [4.75, 8.8], w: 1.25, lo: 5.1, hi: 7.15, frame: 0.14, sill: true, bays: lights({ lo: 5.1, hi: 6.95 }, { hi: 7.35, arch: true }) },
    { y: [8.8, 12.75], w: 1.3, lo: 9.0, hi: 11.45, frame: 0.17, sill: false, head: 'slab', frieze: 0, out: 0.14, bays: lights() },
    { y: [12.75, 16.8], w: 1.3, lo: 13.35, hi: 15.4, frame: 0.17, sill: true, bays: lights({ lo: 13.3, hi: 15.35 }) },
    { y: [16.8, 20.7], w: 1.25, lo: 17.35, hi: 19.2, frame: 0, sill: false, bays: lights({ lo: 17.35, hi: 19.2 }) },
    { y: [20.7, 24.8], w: 1.2, lo: 21.2, hi: 22.85, frame: 0.15, sill: false, bays: lights({ lo: 21.1, hi: 22.75 }) },
  ],
  members: [
    piece('fmShops14'), piece('fmFront14'), piece('fmPortal14', 4), { is: 'belt', y: [4.65, 4.95], d: 0.2 }, { is: 'belt', y: [8.75, 8.92], d: 0.18 },
    { is: 'balcony', at: [4], w: 2.5, y: 8.75, d: 0.62, rail: 'scroll', drop: 0 }, { is: 'cornice', y: [24.05, 25.1], d: 0.42, under: 'none', roof: 'metal#8a9296' },
  ],
};
pieces.fmShops14 = shopRow(L14, 4.75, [
  { x: [0.15, 5.3], kind: 'fashion', board: '#2b2725', frame: 'sash#231f1d', door: 3.4, head: 3.15, band: [3.15, 4.4], foot: 0.25, s: 'KAPUZINA', h: 0.34, ink: '#d9d2c2' },
  { x: [5.5, 8.95], kind: 'gift', board: '#4a2a22', frame: 'sash#3b221c', door: 8.0, head: 2.75, band: [2.75, 4.4], s: 'BRIEFMARKEN', h: 0.26, ink: GILT },
  { x: [13.0, 16.45], kind: 'gift', board: '#2b2321', frame: 'sash#4a2a22', door: 13.95, head: 3.05, band: [3.05, 4.4], s: 'JUWELEN', under: 'UHREN', h: 0.36, ink: '#a88f5c' },
  { x: [16.6, 21.85], kind: 'generic', board: '#38231d', frame: 'sash#38231d', door: 19.2, head: 2.95, band: [2.95, 4.4], foot: 0.3 },
], 0.4, '#c3c7be', [10.98, 2.2]);
pieces.fmFront14 = all(front14(L14, SAGE), (p) => { p.box('#cfb02c', 16.75, 21.7, 3.05, 4.25, 0.18, 0.24); p.text('#2a2620', 'PERSERTEPPICHE', 19.22, 3.68, 0.42, 0.24, 0.03); p.text('#2a2620', 'GALERIE', 18.2, 3.17, 0.3, 0.24, 0.03); });
pieces.fmPortal14 = portal14('#c6cac0');

// ---------------------------------------------------------------- 16, Zur weißen Rose
const L16 = 22.94, X16 = Array.from({ length: 8 }, (_, i) => 1.95 + i * 2.69), MIST = '#bcbab0', MISTT = '#b1aea3', SOOT = '#6f6a60';
const F16: FrontPlan = {
  house: 'context-65', photos: ['commons:Fleischmarkt 16.jpg', 'commons:Fleischmarkt 14 Ansicht 2.jpg'],
  shop: -1, open: true, bare: [3], top: 19.9, wall: MIST, trim: MISTT, rough: '#b6b3a8', sashes: 'sash#dddcd6',
  lines: [{ edges: [3], at: shares(L16, X16) }],
  rows: [
    NONE,
    { y: [4.75, 8.75], w: 1.2, lo: 5.05, hi: 7.15, frame: 0.1, sill: false, sash: [2, 3], face: 'joints', course: 0.4, len: 1.6 },
    { y: [8.75, 12.7], w: 1.15, lo: 9.15, hi: 11.2, frame: 0.12, sill: false, head: 'slab', frieze: 0.42, out: 0.36, carved: true },
    { y: [12.7, 16.2], w: 1.1, lo: 13.35, hi: 15.05, frame: 0.12, sill: true, head: 'slab', frieze: 0.16, out: 0.32, sash: [2, 3] },
    { y: [16.2, 19.9], w: 1.05, lo: 16.85, hi: 18.15, frame: 0.12, sill: true, sash: [2, 2] },
  ],
  members: [
    piece('fmGround16'), piece('fmDiglas16'), piece('fmRelief16'), piece('fmConsoles16'), { is: 'belt', y: [4.6, 4.85], d: 0.14 }, { is: 'belt', y: [8.6, 9.0], d: 0.3 }, { is: 'cornice', y: [18.6, 19.9], d: 0.72, under: 'corbels', step: 0.45, roof: 'metal#6e7270' },
    { is: 'flag', at: [2.55], y: 5.4, flag: { m: ['#a83a44'], pole: 2.3, rise: 52, w: 0.95, h: 2.7 } }, { is: 'flag', at: [3.7], y: 5.4, flag: { m: ['#4c5055'], pole: 2.3, rise: 52, w: 0.95, h: 2.7 } }, { is: 'flag', at: [4.7], y: 5.4, flag: { m: ['#a83a44'], pole: 2.3, rise: 52, w: 0.95, h: 2.7 } },
    { is: 'awning', over: [spot(shares(L16, X16), 12.6 / L16), spot(shares(L16, X16), 17.6 / L16)], y: 4.35, awning: { m: '#d2d1cb', d: 1.35, drop: 1.0, valance: 0.22 } },
  ],
};
pieces.fmGround16 = ground(L16, 4.75, [
  { x: 10.15, w: 2.5, hi: 4.0, is: 'gate', m: 'iron#2a2c2e', deep: 0.7, parts: [0.5], trim: 0.18, tm: '#a9a69b' },
  { x: 15.1, w: 5.0, lo: 0.45, hi: 3.55, is: 'shop', kind: 'gift', m: 'sash#cfcabd' }, { x: 18.35, w: 0.9, hi: 3.1, is: 'door', m: 'sash#cfcabd', fan: 2.3 }, { x: 20.85, w: 3.3, lo: 0.4, hi: 3.3, is: 'shop', kind: 'optician', m: 'sash#2c2a28' },
], { wall: '#aaa79c', foot: 0.4, footM: '#8f8c82' });
pieces.fmDiglas16 = all(diglas(0.25, 8.6), (p) => { p.box('#2f2a28', 19.1, 22.6, 3.45, 4.35, 0, 0.18); p.text(GILT, 'FOTO SOYKA', 20.85, 3.72, 0.36, 0.18, 0.03); for (let k = 0; k < 9; k++) for (const e of [-1, 1]) p.arc('iron#2a2c2e', 10.15 + (k - 4) * 0.27, 2.2 + e * 0.5, 0.08, 0.11, -0.64, -0.6, 0, Math.PI * 2, 7); });
pieces.fmRelief16 = reliefs(X16.map((x, i) => [x, i === 3]), 0.74, 7.42, SOOT, MIST);
pieces.fmConsoles16 = consoles(X16, 0.66, 12.95, 13.35, MISTT, 0.16, 0.14);

// ---------------------------------------------------------------- 18, the house with the verse on Joseph II
const W18 = [5.3, 19.39, 5.37], X18 = [[1.45, 3.95], [1.45, 3.9, 6.4, 9.7, 13.0, 15.5, 17.95], [1.35, 3.9]], BUTTER = '#d3c9b1', BUTTERT = '#dcd7c9', STRIP = '#dad8cf';
const F18: FrontPlan = {
  house: 'context-96', photos: ['commons:Fleischmarkt 18.jpg', 'commons:Wien 01 Fleischmarkt a.jpg'],
  shop: -1, open: true, bare: [16, 17, 18], top: 24.0, wall: BUTTER, trim: BUTTERT, sashes: 'sash#e6e5df',
  lines: [{ edges: [16], at: shares(W18[0], X18[0]) }, { edges: [17], at: shares(W18[1], X18[1]) }, { edges: [18], at: shares(W18[2], X18[2]) }],
  rows: [
    NONE,
    { y: [5.2, 10.2], w: 1.2, lo: 6.15, hi: 8.6, frame: 0.13, sill: true, head: 'gable', frieze: 0.42, rise: 0.36, out: 0.38, sash: [2, 3], bays: { 3: { w: 1.25, lo: 6.0, hi: 8.45, head: 'segment', frieze: 0.72, rise: 0.42, carved: true, out: 0.45 } }, lines: [1] },
    { y: [5.2, 10.2], w: 1.15, lo: 6.15, hi: 8.6, frame: 0.13, sill: true, head: 'slab', frieze: 0.3, out: 0.3, sash: [2, 3], lines: [0, 2] },
    { y: [10.2, 14.55], w: 1.2, lo: 10.95, hi: 13.15, frame: 0.13, sill: true, sash: [2, 3] },
    { y: [14.55, 18.15], w: 1.15, lo: 15.5, hi: 17.35, frame: 0.12, sill: false, sash: [2, 3], lines: [1] },
    { y: [14.55, 18.15], w: 1.1, lo: 15.5, hi: 17.3, frame: 0.12, sill: true, head: 'slab', frieze: 0.12, out: 0.28, sash: [2, 3], lines: [0, 2] },
    { y: [18.15, 21.45], w: 1.1, lo: 18.95, hi: 20.55, frame: 0.12, sill: true, sash: [2, 3] },
    { y: [21.45, 24.0], w: 1.05, lo: 21.85, hi: 22.75, frame: 0.1, sill: false, sash: [2, 2] },
  ],
  members: [
    piece('fmGround18a', -1, 0), piece('fmGround18b', -1, 1), piece('fmGround18c', -1, 2), piece('fmVerse18', -1, 1), piece('fmPairs18', -1, 1), piece('fmBracket18', -1, 1),
    ...[0, 1, 2].flatMap((line): FrontMember[] => [{ is: 'belt', line, y: [4.95, 5.3], d: 0.26 }, { is: 'cornice', line, y: [23.1, 24.0], d: line === 1 ? 0.78 : 0.6, under: 'none', roof: 'metal#767a78' }, { is: 'belt', line, y: [21.15, 21.5], d: line === 1 ? 0.42 : 0.16 }]),
    { is: 'cornice', line: 1, y: [13.75, 14.55], d: 0.5, under: 'blocks', step: 0.62 }, { is: 'belt', line: [0, 2], y: [14.2, 14.5], d: 0.24 }, { is: 'belt', line: 1, y: [5.75, 5.95], d: 0.14 },
    ...X18[1].map((x): FrontMember => ({ is: 'balustrade', line: 1, y: 14.62, h: 0.66, z: 0.14, over: [spot(shares(W18[1], X18[1]), (x - 0.72) / W18[1]), spot(shares(W18[1], X18[1]), (x + 0.72) / W18[1])] })),
    { is: 'pilaster', line: 1, at: [0.25, 2.68, 5.15, 7.65, 11.75, 14.25, 16.72, 19.14].map((x) => spot(shares(W18[1], X18[1]), x / W18[1])), w: 0.8, y: [14.6, 21.2], d: 0.2, order: 'ionic', m: STRIP },
    { is: 'belt', line: 1, y: [15.3, 15.42], d: 0.12 },
  ],
};
const BAND = '#c8bfa8';
pieces.fmGround18a = ground(W18[0], 5.2, [{ x: 2.7, w: 3.9, lo: 0.55, hi: 3.9, is: 'shop', kind: 'restaurant', m: 'sash#6d7466' }], { wall: BAND, foot: 0.5, footM: '#a29b88' });
pieces.fmGround18b = all(ground(W18[1], 5.2, [
  { x: 1.9, w: 2.4, lo: 0.55, hi: 3.9, is: 'shop', kind: 'restaurant', m: 'sash#6d7466', unit: [0.7, 8] }, { x: 4.45, w: 2.4, hi: 3.9, is: 'shop', kind: 'restaurant', m: 'sash#6d7466', enter: true, unit: [0.7, 8] }, { x: 7.0, w: 2.0, lo: 0.55, hi: 3.9, is: 'shop', kind: 'restaurant', m: 'sash#6d7466', unit: [0.7, 8] },
  { x: 9.7, w: 2.5, hi: 4.3, arch: true, is: 'gate', m: 'sash#3f342b', fan: 3.05, trim: 0.26, tm: BUTTERT, td: 0.12, key: true, ears: true },
  { x: 13.6, w: 3.0, lo: 0.4, hi: 3.5, is: 'shop', kind: 'gift', m: 'sash#2f2e2d', unit: [12.1, 18.6] }, { x: 17.0, w: 3.0, hi: 3.5, is: 'shop', kind: 'gift', m: 'sash#2f2e2d', enter: true, unit: [12.1, 18.6] },
], { wall: BAND, foot: 0.5, footM: '#a29b88' }), (p) => { p.box('#6d7466', 0.6, 8.05, 3.95, 4.75, 0, 0.16); p.text('#e2dfd2', 'TOP-LOKAL', 4.3, 4.18, 0.34, 0.16, 0.03); p.box('#dcdad4', 11.95, 18.7, 3.6, 4.75, 0, 0.14); p.text('#a5352f', 'LUFTBALLON', 15.3, 3.98, 0.42, 0.14, 0.02); p.box('#24457d', 9.5, 9.9, 4.72, 4.92, 0.02, 0.05); p.text('#e8e8e4', '18', 9.7, 4.75, 0.13, 0.05, 0.004); });
pieces.fmGround18c = ground(W18[2], 5.2, [{ x: 1.35, w: 1.3, lo: 1.0, hi: 3.4, is: 'window', trim: 0.13, tm: BUTTERT, m: 'sash#e6e5df' }, { x: 3.9, w: 1.3, lo: 1.0, hi: 3.4, is: 'window', trim: 0.13, tm: BUTTERT, m: 'sash#e6e5df' }], { wall: BAND, foot: 0.5, footM: '#a29b88' });
const lines18 = ['VERGÄNGLICH IST', 'DIES HAUS, DOCH', 'JOSEPHS NACHRUHM NIE', 'ER GAB UNS', 'TOLERANZ, UN-', 'STERBLICHKEIT GAB SIE'];
pieces.fmVerse18 = verse([0, 1, 2, 4, 5, 6].map((k, i): [number, string] => [X18[1][k], lines18[i]]), 9.7, 0.78, 17.55, 18.45, BUTTERT);
pieces.fmPairs18 = bracketPairs([0.35, 2.68, 5.15, 7.65, 11.75, 14.25, 16.72, 19.04], 21.6, 23.15, STRIP);
pieces.fmBracket18 = consoles(X18[1], 0.72, 10.42, 10.92, BUTTERT, 0.16, 0.14);

// ---------------------------------------------------------------- 15, Schwindhof
const L15 = 12.33, X15 = [1.56, 3.87, 6.08, 8.25, 10.45], SNOW = '#dcdcd9', SNOWT = '#dedcd5', TAN = '#c3ad8a';
const F15: FrontPlan = {
  house: 'context-969', atticDepth: { 0: 0.2 }, photos: ['commons:Schwindhof 33379 in A-1010 Wien.jpg', 'commons:Wien Schwindhof Portal.jpg'],
  shop: -1, open: true, bare: [5], top: 21.7, wall: SNOW, trim: SNOWT, sashes: 'sash#c9d3d6',
  lines: [{ edges: [5], at: shares(L15, X15) }],
  rows: [
    NONE,
    { y: [5.55, 10.55], w: 1.22, lo: 6.65, hi: 9.15, frame: 0.15, sill: true, head: 'swung', frieze: 0.62, rise: 0.36, out: 0.3, carved: true, sash: [2, 3] },
    { y: [10.55, 14.55], w: 1.15, lo: 11.15, hi: 13.05, frame: 0.14, sill: true, head: 'swung', frieze: 0.52, rise: 0.26, out: 0.28, carved: true, sash: [2, 3] },
    { y: [14.55, 17.75], w: 1.1, lo: 15.05, hi: 16.65, frame: 0.13, sill: true, head: 'slab', frieze: 0.22, out: 0.26, sash: [2, 3] },
    { y: [17.75, 21.7], w: 1.05, lo: 18.55, hi: 19.7, frame: 0.08, sill: true, sash: [2, 2] },
  ],
  members: [
    piece('fmGround15'), { is: 'piece', name: 'fmPortal15', at: spot(shares(L15, X15), 9.4 / L15), y: 0 }, piece('fmStucco15'), piece('fmAttic15'), { is: 'piece', name: 'fmSign15', at: spot(shares(L15, X15), 0.3 / L15), y: 0 },
    { is: 'cornice', y: [20.5, 21.7], d: 0.62, under: 'none', roof: 'metal#43474b' }, { is: 'belt', y: [14.5, 14.62], d: 0.05 },
  ],
};
pieces.fmGround15 = all(ground(L15, 5.55, [
  { x: 1.8, w: 1.35, hi: 3.55, lo: 0.6, is: 'shop', kind: 'generic', unit: [1, 7], m: 'sash#a8a294', trim: 0.2, tm: TAN, td: 0.07, deep: 0.27 }, { x: 4.0, w: 1.4, lo: 0.7, hi: 3.55, is: 'shop', kind: 'generic', unit: [1, 7], m: 'sash#a8a294', trim: 0.2, tm: TAN, td: 0.07, deep: 0.27 }, { x: 6.25, w: 1.35, lo: 0.6, hi: 3.55, is: 'shop', kind: 'generic', unit: [1, 7], m: 'sash#a8a294', trim: 0.2, tm: TAN, td: 0.07, deep: 0.27 },
  { x: 9.4, w: 2.3, hi: 4.25, arch: true, is: 'gate', m: 'sash#5a2b25', fan: 3.05, trim: 0.3, tm: TAN, td: 0.13, ears: true, parts: [0.12, 0.5] },
], { wall: SNOW, foot: 0.62, footM: TAN, h: 0.62, d: 0.02, len: 40, from: 0.65 }), (p) => {
  for (const [a, b] of [[0, 7.25], [11.55, L15]]) { p.box(SNOWT, a, b, 5.0, 5.2, 0, 0.12); p.box(SNOWT, a, b, 5.2, 5.4, 0, 0.26, true); p.box(SNOWT, a, b, 5.4, 5.52, 0, 0.36, true); p.box('metal#6d6a66', a, b, 5.52, 5.56, 0, 0.38, true); }
  p.text('#5a3a35', 'ISSAKIDES', 3.95, 4.25, 0.42, 0.06, 0.07, 9, true); p.box('#8a4a36', 11.45, 12.2, 4.35, 4.95, 0, 0.03); p.text(GILT, 'MORIZ von SCHWIND', 11.82, 4.72, 0.06, 0.03, 0.004); for (let k = 0; k < 3; k++) p.box(GILT, 11.55, 12.1, 4.45 + k * 0.08, 4.47 + k * 0.08, 0.03, 0.034);
});
pieces.fmPortal15 = schwindPortal(1.15, 3.1, 5.16, SNOWT, TAN);
pieces.fmStucco15 = all(scrolls(X15.map((x) => [x, 6.28, 1.35]), SNOWT, 0.3), scrolls(X15.flatMap((x): Array<[number, number, number]> => [[x, 10.86, 1.1], [x, 14.78, 0.95]]), SNOWT, 0.2), scrolls(X15.map((x) => [x, 18.2, 1.1]), SNOWT, 0.32), scrolls([0.42, ...X15.slice(1).map((x, i) => (x + X15[i]) / 2), 11.75].map((x) => [x, 19.35, 0.62]), SNOWT, 0.34), scrolls([...X15.map((x): [number, number, number] => [x, 20.15, 2.0])], SNOWT, 0.36));
pieces.fmAttic15 = curvedAttic(0.75, 11.6, 21.7, 23.95, [3.9, 6.1, 8.3], SNOW, 'sash#c9d3d6'); pieces.fmSign15 = issakides(6.3);

// ---------------------------------------------------------------- 24, Hotel Post
const L24 = 23.8, X24 = [2.65, 6.45, 9.1, 11.9, 14.7, 17.35, 21.15], MILK = '#d6d4cd', MILKT = '#dad8d2', GRIT = '#c4c0b6', FERN = 'sash#6f8274';
const wide = (o: FrontWindow, mid: FrontWindow = o): FrontRow['bays'] => ({ 0: o, 6: o, 3: mid });
const F24: FrontPlan = {
  house: 'context-918', photos: ['commons:Fleischmarkt Hotel Post .jpg'],
  shop: -1, open: true, bare: [24], top: 26.5, wall: MILK, trim: MILKT, rough: GRIT, sashes: FERN,
  lines: [{ edges: [24], at: shares(L24, X24) }],
  rows: [
    NONE,
    { y: [5.3, 9.75], w: 1.15, lo: 6.35, hi: 8.5, frame: 0, sill: true, face: 'stripes', course: 0.42, deep: 0.07, bays: wide({ w: 2.0, parts: 2, post: 0.22 }) },
    { y: [9.75, 14.0], w: 1.15, lo: 10.7, hi: 12.95, frame: 0, sill: true, head: 'key', face: 'stripes', course: 0.5, deep: 0.05, rough: '#d2d0c8', bays: wide({ w: 2.0, sash: [3, 2] }, { w: 1.7, sash: [3, 2] }) },
    { y: [14.0, 18.25], w: 1.1, lo: 14.75, hi: 16.75, frame: 0.13, sill: true, head: 'slab', frieze: 0.5, out: 0.34, carved: true, bays: wide({ w: 1.85, sash: [3, 2], head: 'segment', rise: 0.55, frieze: 0.42 }, { w: 1.5, sash: [3, 2], head: 'segment', rise: 0.5, frieze: 0.42 }) },
    { y: [18.25, 22.3], w: 1.05, lo: 18.8, hi: 20.65, frame: 0, sill: true, face: 'joints', course: 0.44, len: 40, bays: wide({ w: 1.8, sash: [3, 2] }, { w: 1.5, sash: [3, 2] }) },
    { y: [22.3, 26.5], w: 1.0, lo: 23.05, hi: 24.6, frame: 0.1, sill: true, bays: wide({ w: 1.9, parts: 2, post: 0.28 }, { w: 1.7, parts: 2, post: 0.26 }) },
  ],
  members: [
    piece('fmGround24'), piece('fmPorch24', 4), piece('fmStrips24'), piece('fmGable24', 0, 0, 26.45), piece('fmGable24', 6, 0, 26.45), piece('fmBrackets24'),
    { is: 'belt', y: [5.15, 5.4], d: 0.14 }, { is: 'belt', y: [9.4, 9.85], d: 0.26, teeth: true }, { is: 'belt', y: [13.7, 14.05], d: 0.24 }, { is: 'cornice', y: [21.35, 22.35], d: 0.68, under: 'blocks', step: 0.55 }, { is: 'cornice', y: [25.3, 26.5], d: 0.55, under: 'teeth', roof: 'metal#56705f' },
    { is: 'balcony', over: [1.55, 4.45], y: 14.05, d: 1.15, rail: 'scroll', drop: 0 }, { is: 'pilaster', at: [-0.72, 0.42, 5.58, 6.72], w: 0.42, y: [9.9, 13.7], d: 0.13, order: 'panel' }, { is: 'mask', at: [0.5, 2.5, 3.5, 5.5], y: 25.0, w: 0.5, h: 0.5 },
    { is: 'sign', at: spot(shares(L24, X24), 1.35 / L24), y: 8.1, sign: { w: 1.5, h: 0.95, gap: 0.2, s: ['HOTEL', 'POST'], m: '#4b4038', ink: '#e8e6df', fill: 0.8 } },
  ],
};
const A24: Array<[number, number, number, number]> = [[2.65, 2.9, 4.0, 0.3], [6.45, 1.55, 3.95, 0.3], [9.1, 1.45, 3.95, 0.3], [11.9, 2.0, 4.0, 0.3], [14.7, 1.45, 3.95, 0.3], [17.35, 1.55, 3.95, 0.3], [21.15, 2.9, 4.0, 0.3]];
pieces.fmGround24 = all(ground(L24, 5.3, A24.map(([x, w, hi, rise], i): Hole => ({ x, w, hi, rise, lo: i === 3 ? 0 : 0.1, is: 'shop', kind: 'restaurant', unit: i < 3 ? [1, 10] : i === 3 ? undefined : [13.5, 22.8], m: 'sash#3d4543', enter: i === 3 })), { wall: MILK, h: 0.5, d: 0.07, gap: 0.09, len: 0.95, foot: 0.45, footM: '#b9b6ae' }), fans(A24, 4.95, MILKT, GRIT),
  (p) => { for (const v of [2.25, 3.15]) p.box('#26292b', 0.25, 1.05, v - 0.4, v + 0.35, 0.07, 0.1); });
pieces.fmPorch24 = glassPorch(8.4, 5.55, 1.5, 'HOTEL POST'); pieces.fmStrips24 = dropStrips([0.68, 4.55, 10.45, 13.35, 19.25, 23.12], 0.8, 14.15, 21.3, MILKT); pieces.fmGable24 = (p, at) => postGable(at.y, MILK)(p, at);
pieces.fmBrackets24 = consoles([7.75, 10.45, 13.35, 16.05], 0, 12.6, 13.95, MILKT, 0.5, 0.17);

// ---------------------------------------------------------------- 28, the corner of Postgasse
const L28 = 20.9, X28 = [2.1, 4.1, 6.9, 9.45, 11.65, 14.1, 16.9, 18.85], CHALK = '#d2d2cd', CHALKT = '#d6d6d1', PUTTY = '#a5a39b';
const F28: FrontPlan = {
  house: 'context-2564', photos: ['commons:Haus-Fleischmarkt 28-01.jpg'],
  shop: -1, open: true, bare: [23, 24], top: 25.0, wall: CHALK, trim: CHALKT, sashes: 'sash#e3e3df',
  lines: [{ edges: [23, 24], at: shares(L28, X28) }],
  rows: [
    NONE,
    { y: [5.5, 9.6], w: 1.2, lo: 6.35, hi: 8.55, frame: 0, sill: true, face: 'bands', course: 0.62, deep: 0.07 },
    { y: [9.6, 13.65], w: 1.2, lo: 10.4, hi: 12.5, frame: 0, sill: true, face: 'bands', course: 0.46, deep: 0.05 },
    { y: [13.65, 17.15], w: 1.15, lo: 14.35, hi: 16.4, frame: 0, sill: true, head: 'key', face: 'joints', course: 0.5, len: 40, bays: { 2: { head: 'slab', frieze: 0.1, out: 0.2 }, 5: { head: 'slab', frieze: 0.1, out: 0.2 }, 3: { head: 'none' }, 4: { head: 'none' } } },
    { y: [17.15, 20.6], w: 1.15, lo: 17.75, hi: 19.6, frame: 0.08, sill: true, head: 'slab', frieze: 0.1, out: 0.2, face: 'joints', course: 0.5, len: 40, bays: { 3: { head: 'none' }, 4: { head: 'none' } } },
    { y: [20.6, 25.0], w: 1.1, lo: 21.2, hi: 22.9, frame: 0, sill: true, face: 'joints', course: 0.5, len: 40 },
  ],
  members: [
    piece('fmGround28'), { is: 'piece', name: 'fmGod28', at: 0.5, y: 4.75 }, piece('fmStucco28'),
    { is: 'belt', y: [9.2, 9.4], d: 0.14, teeth: true }, { is: 'belt', y: [9.4, 9.7], d: 0.32 }, { is: 'belt', y: [13.45, 13.8], d: 0.26 }, { is: 'belt', y: [13.1, 13.18], d: 0.08 }, { is: 'cornice', y: [24.2, 25.0], d: 0.55, under: 'none', roof: 'metal#8b9094' }, { is: 'quoins', at: [-1], y: [5.6, 13.4], w: 0.8, h: 0.62 },
    { is: 'sign', at: spot(shares(L28, X28), 0.7 / L28), y: 4.6, sign: { w: 0.95, h: 0.9, gap: 0.25, s: ['Zwettler'], m: '#e3e0d8', ink: '#a5352f', rim: true, shape: 'oval', fill: 0.8 } },
  ],
};
const A28: Array<[number, number, number, number]> = [[3.05, 3.2, 4.0, 0], [6.9, 1.25, 4.0, 0], [9.45, 1.35, 4.0, 0], [11.65, 1.5, 4.0, 0], [16.5, 5.2, 4.0, 0]];
pieces.fmGround28 = all(ground(L28, 5.5, [
  { x: 3.05, w: 3.2, lo: 0.85, hi: 4.0, is: 'shop', kind: 'cafe', m: 'sash#55524c', unit: [1.4, 7.6] }, { x: 6.9, w: 1.25, hi: 4.0, is: 'shop', kind: 'cafe', m: 'sash#c9c6bd', unit: [1.4, 7.6], enter: true }, { x: 9.45, w: 1.35, hi: 4.0, is: 'gate', m: 'sash#7a5a3c', fan: 2.7, leaves: 2, deep: 0.28 },
  { x: 11.65, w: 1.5, lo: 0.1, hi: 4.0, is: 'shop', kind: 'gift', m: 'sash#d5d3cc' }, { x: 16.5, w: 5.2, lo: 0.3, hi: 3.0, is: 'shop', kind: 'generic', m: 'sash#2c2725', unit: [13.9, 19.1] },
], { wall: CHALK, h: 0.5, d: 0.07, gap: 0.09, foot: 1.2, footM: PUTTY, footD: 0.09 }), fans(A28, 5.35, CHALKT, '#cbcbc5', 3), (p) => {
  p.box('#e2dfd7', 1.5, 4.6, 3.2, 4.0, -0.2, -0.05); p.text('#a5352f', 'TRA-RA', 3.05, 3.46, 0.46, -0.05, 0.03); p.text('#2c2a28', 'Café', 3.05, 3.24, 0.17, -0.05, 0.01); p.box('#e2dfd7', 6.32, 7.48, 3.35, 3.95, -0.2, -0.08); p.text('#a5352f', 'Zwettler', 6.9, 3.55, 0.2, -0.08, 0.01);
  p.box('#2c2725', 13.9, 19.1, 3.0, 4.0, -0.22, 0.02); p.box('#e2e1dc', 10.95, 12.35, 3.45, 4.35, 0, 0.12); p.text('#8b8b86', 'Gin Gallery', 11.65, 3.8, 0.2, 0.12, 0.01);
});
pieces.fmGod28 = riverGod(CHALKT); pieces.fmStucco28 = all(scrolls([9.45, 11.65].flatMap((x): Array<[number, number, number]> => [[x, 14.0, 1.2], [x, 20.2, 2.0], [x, 17.45, 1.0]]), CHALKT, 0.34), consoles([3.1, 6.9, 14.1, 17.9], 0, 4.9, 5.4, CHALKT, 0.14, 0.24), (p) => { for (let r = 0; r < 4; r++) for (let x = 5.6; x < 15.5; x += 0.42) if (![6.9, 9.45, 11.65, 14.1].some((a) => Math.abs(a - x) < 0.72 && r < 2)) p.detail(0.09, () => p.box(CHALKT, x - 0.06 + (r % 2) * 0.21, x + 0.06 + (r % 2) * 0.21, 22.2 + r * 0.45, 22.32 + r * 0.45, 0, 0.05)); });

export const fronts: FrontPlan[] = [F7, F12, F14, F16, F18, F15, F24, F28];

import type { Awning } from '../cloth';
import { BENT, ground } from './josefsplatzGround';
import type { FrontMember, FrontPlan, FrontRow, Pieces } from '../plan';
import { spot } from '../plan';
import * as own from './josefsplatzPieces';

/** The houses on Josefsplatz, read off photographs storey by storey; see ../README.md. */

/** one member `piece` for each axis */
const set = (name: string, line: number, y: number, at: number[], m?: string): FrontMember[] => at.map((k) => ({ is: 'piece', name, at: k, y, line, ...(m ? { m } : {}) }));
const nine = [0, 1, 2, 3, 4, 5, 6, 7, 8];

// ---------------------------------------------------------------- the two wings of the Hofburg, heights as in the model of the library between them

const MID = [0.206, 0.5, 0.794];
const plain: Record<string, Partial<FrontRow>> = { 1: { face: 'plain' }, 2: { face: 'plain' } };
const wing = (front: number[], high = front): FrontRow[] => [
  { y: [-1, -0.9], at: [] },
  { y: [8.5, 16], w: 1.6, lo: 9.82, hi: 13.45, frame: 0, sill: false, sash: [4, 7], face: 'bands', course: 0.62, deep: 0.055, lines: front },
  { y: [16, 22.6], w: 1.6, lo: 16.3, hi: 19.95, frame: 0, sill: false, sash: [4, 7], face: 'bands', course: 0.62, deep: 0.055, lines: front },
  { y: [22.6, 28.1], at: [], lines: high },
];
/** mouldings of the wings on the lines `on` */
const mouldings = (on: number[], high: number[], ledge: string, sheet: string): FrontMember[] => [
  { is: 'belt', y: [8.48, 8.82], d: 0.3, line: on }, { is: 'belt', y: [15.74, 16.0], d: 0.17, line: on }, { is: 'belt', y: [22.44, 22.86], d: 0.2, line: on },
  { is: 'cornice', y: [23.72, 24.9], d: 0.95, under: 'blocks', step: 0.95, roof: ledge, line: on },
  { is: 'cornice', y: [27.7, 28.12], d: 0.2, under: 'none', roof: sheet, hood: 1.25, line: high },
];
const middle = (line: number): FrontMember[] => [
  ...set('josefsplatzBayRich', line, 0, [0, 1, 2]), ...set('josefsplatzPilaster', line, 0, [0.059, 0.353, 0.647, 0.941].map((t) => spot(MID, t))),
  { is: 'balcony', at: [1], w: 5.2, y: 8.88, d: 1.35, rail: 'stone', drop: 0.2, step: 9, line },
  ...set('josefsplatzConsoles', line, 8.68, [1]), ...set('josefsplatzDormer', line, 28.75, [1]), ...set('josefsplatzUrn', line, 28.1, [0.06, 0.94].map((t) => spot(MID, t))),
];

const REDOUTE: FrontPlan = {
  house: 'w293340845', photos: ['commons:Redouten Hofburg Vienna Sept. 2006 001.jpg', 'commons:Redouten Hofburg Vienna Sept. 2006 002.jpg', 'commons:Vienna buildings 10.JPG', 'commons:Josefsplatz Wien 2022-08-08 03.jpg', 'josefsplatz/3.jpg'],
  shop: -1, open: true, top: 28.1, wall: own.HOFBURG.wall, trim: own.HOFBURG.trim, sashes: own.HOFBURG.sash,
  lines: [
    { edges: [16, 15], n: 9, pad: own.PADS.left }, { edges: [14], n: 0, rows: plain }, { edges: [13], at: MID, rows: plain }, { edges: [12], n: 0, rows: plain },
    { edges: [11, 10, 9, 8], n: 9, pad: own.PADS.right }, { edges: [7], n: 0 }, { edges: [6, 5, 4], n: 0 },
  ],
  rows: [...wing([0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4]), { y: [8.5, 25.1], at: [], lines: [6], wall: '#d3cfc2' }],
  members: [
    ...mouldings([0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4], 'metal#8b9290', 'metal#6b6f70'),
    ...set('josefsplatzGroundLeft', 0, 0, [-1]), ...set('josefsplatzGroundMiddle', 2, 0, [-1]), ...set('josefsplatzGroundRight', 4, 0, [-1]), ...[1, 3].flatMap((l) => set('josefsplatzGroundCheek', l, 0, [-1])),
    ...set('josefsplatzBay', 0, 0, nine), ...set('josefsplatzBay', 4, 0, nine), ...set('josefsplatzCaps0', 0, 0, [-1]), ...set('josefsplatzCaps1', 4, 0, [-1]), ...middle(2),
    ...set('josefsplatzAtticLeft', 0, 0, [-1]), ...set('josefsplatzAtticMiddle', 2, 0, [-1]), ...set('josefsplatzAtticRight', 4, 0, [-1]),
    ...set('josefsplatzVase', 0, 28.1, [2.75, 5.65]), ...set('josefsplatzDormerSmall', 0, 28.85, [4.15]), ...set('josefsplatzVase', 4, 28.1, [2.48, 5.5]), ...set('josefsplatzDormerSmall', 4, 28.85, [4.03]),
    ...set('josefsplatzAtticEnd', 5, 0, [-1]),
    // masts on the pavement, as in the photo of 2022
    ...set('josefsplatzMastHouse', 0, 0, [4.45]), ...set('josefsplatzMastAustria', 0, 0, [5.6]), ...set('josefsplatzMastEurope', 0, 0, [6.75]),
    // side to the Reitschulgasse
    ...set('josefsplatzGateBack', 6, 0, [-1]), { is: 'belt', y: [8.46, 8.86], d: 0.24, line: 6, m: '#d3cfc2' }, { is: 'belt', y: [22.3, 22.6], d: 0.14, line: 6, m: '#d3cfc2' }, { is: 'cornice', y: [23.75, 25.05], d: 0.85, under: 'blocks', step: 0.8, line: 6, m: '#d3cfc2' },
  ],
};

const AUGUSTINER: FrontPlan = {
  house: 'w293340834', photos: ['josefsplatz/1.jpg', 'commons:Josefsplatz Wien 2022-08-08 01.jpg', "commons:Wien - Josefplatz - View SE along Hofburg 'Hofbibliothek' towards Hofburg 'Augustinertrakt'.jpg", 'augustinerstrasse/1.jpg'],
  shop: -1, open: true, top: 28.1, wall: own.HOFBURG.wall, trim: own.HOFBURG.trim, sashes: own.HOFBURG.sash,
  lines: [{ edges: [9], at: [0.945], rows: { 1: { bays: { 0: null } }, 2: { bays: { 0: null } } } }, { edges: [8, 7, 6], at: MID, rows: plain }, { edges: [5], n: 0, rows: plain }, { edges: [4, 3], n: 9, pad: own.PADS.south }],
  rows: wing([0, 1, 2, 3]),
  members: [
    ...mouldings([0, 1, 2, 3], [0, 1, 2, 3], 'metal#9db5a7', 'metal#7f9388'),
    ...set('josefsplatzGroundEnd', 0, 0, [-1]), ...set('josefsplatzGroundMiddleSouth', 1, 0, [-1]), ...set('josefsplatzGroundCheek', 2, 0, [-1]), ...set('josefsplatzGroundSouth', 3, 0, [-1]),
    ...set('josefsplatzPilaster', 0, 0, [0]), ...middle(1), ...set('josefsplatzBay', 3, 0, nine), ...set('josefsplatzCaps2', 3, 0, [-1]),
    ...set('josefsplatzAtticSouthMiddle', 1, 0, [-1]), ...set('josefsplatzAtticSouth', 3, 0, [-1]),
    ...set('josefsplatzVase', 3, 28.1, [2.45, 5.5]), ...set('josefsplatzDormerSmall', 3, 28.85, [4]),
  ],
};

// ---------------------------------------------------------------- Stallburg

const up = (n: number) => Array.from({ length: n }, (_, k) => k);
const S = own.STALLBURG;
/** lines of the Stallburg with the number of their windows */
const stalls: Array<[number, number]> = [[0, 2], [1, 15], [2, 13], [4, 14], [5, 5]];
const quoins = (line: number, at: number[]): FrontMember[] => ([[[0, 5.86], 1.9], [[6.1, 10.92], 1.68], [[11.16, 14.75], 1.45]] as Array<[[number, number], number]>).map(([y, w]) => ({ is: 'quoins', at, y, w, d: 0.1, h: 0.49, m: S.quoin, line }));

const STALLBURG: FrontPlan = {
  house: 'r1360517', photos: ['commons:Stallburg - Vienna.jpg', 'commons:Stallburg.Josefsplatz.jpg', 'commons:Stallburg071029.jpg', 'commons:Вена. ул. Райшульгассе (Reitschulgasse) - panoramio.jpg', 'habsburgergasse/furn-1.jpg'],
  shop: -1, open: true, top: 16, clear: 17.6, wall: S.wall, trim: S.frame, sashes: S.sash,
  lines: [
    { edges: [2], at: [0.097, 0.594] }, { edges: [3, 4], n: 15, pad: [3, 3] }, { edges: [5], n: 13, pad: [3, 3] }, { edges: [6], n: 0 }, { edges: [7, 8], n: 14, pad: [3, 3] }, { edges: [0], at: own.STALLREIT },
  ],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [5.9, 11], w: 1.3, lo: 6.12, hi: 8.65, frame: 0.27, sill: false, sash: [2, 3] },
    { y: [11, 16], w: 1.3, lo: 11.18, hi: 13.4, frame: 0.27, sill: false, sash: [2, 3] },
  ],
  members: [
    ...['Platz', 'Braeuner', 'Gasse', 'Corner', 'Habsburger', 'Reit'].flatMap((n, l) => set(`josefsplatzStall${n}`, l, 0, [-1])),
    ...stalls.flatMap(([l, n]) => [...set('josefsplatzStallHood', l, 8.92, up(n)), ...set('josefsplatzStallHood', l, 13.67, up(n))]),
    { is: 'belt', y: [5.84, 6.12], d: 0.17 }, { is: 'belt', y: [10.9, 11.18], d: 0.17 },
    { is: 'cornice', y: [14.78, 16], d: 0.72, under: 'corbels', step: 0.5, m: S.cornice, roof: 'metal#6b6f70' },
    ...quoins(0, [2]), ...quoins(1, [-1, 15]), ...quoins(2, [-1, 13]), ...quoins(4, [-1, 14]), ...quoins(5, [-1]),
  ],
};

// ---------------------------------------------------------------- Kleines Michaelerhaus

const front = [0.071, 0.216, 0.348, 0.489, 0.631, 0.765, 0.905];
/** the three middle axes of the front on Michaelerplatz have richer hoods */
const mid = [2, 3, 4];
/** green awning between two places of the yellow house, metres from its left end */
const yellow = (a: number, b: number, y: number, o: { d: number; drop: number; valance: number }): FrontMember[] => {
  const at = own.YELLOW.wins.map((x) => x / own.YELLOW.length), k = (x: number) => spot(at, x / own.YELLOW.length);
  return [{ is: 'awning', line: 3, over: [k(a), k(b)], y, z: 0.24, awning: { m: '#2c7a5a', cut: 'scallops', ...o } }];
};
const MICHAELER: FrontPlan = {
  house: 'r2498898', bare: [9, 10], photos: ['commons:Michaelerplatz 6-IMG 9150.JPG', 'commons:Wien 01 Reitschulgasse a.jpg', 'commons:Wien-Innenstadt, die Reitschulgasse und Turm der Michaelerkirche.JPG', 'commons:Wien-Habsburggasse.jpg'],
  shop: 5.35, top: 20.6, base: '#d9d6cd', wall: '#cdc1a4', trim: '#a8a190', rough: '#cbbfa2', sashes: 'sash#e2e2dd',
  lines: [{ edges: [4, 5], at: front, out: [[1.5, 4.5, 0.06]] }, { edges: [6], n: 9, pad: [2.15, 1.87] }, { edges: [7], n: 9, pad: [2.6, 2.15] }, { edges: [9, 10], at: own.YELLOW.wins.map((x) => x / own.YELLOW.length) }],
  rows: [
    { lines: [0, 1, 2], y: [5.35, 9.1], w: 1.2, lo: 5.68, hi: 7.72, frame: 0.2, sill: false, sash: [2, 3] },
    { lines: [0, 1, 2], y: [9.1, 12.9], w: 1.2, lo: 9.68, hi: 11.68, frame: 0.2, sill: false, sash: [2, 3] },
    { lines: [0, 1, 2], y: [12.9, 16.4], w: 1.2, lo: 13.45, hi: 15.25, frame: 0.18, sill: false, sash: [2, 3] },
    { lines: [0, 1, 2], y: [16.4, 20.6], w: 1.12, lo: 16.98, hi: 18.6, frame: 0.13, sash: [2, 3] },
    { lines: [3], y: [5.35, 7.4], at: [], wall: own.YELLOW.wall },
  ],
  members: [
    { is: 'belt', line: [0, 1, 2], y: [5.35, 5.66], d: 0.2 }, { is: 'belt', line: [0, 1, 2], y: [16.42, 16.68], d: 0.13 },
    { is: 'cornice', line: [0, 1, 2], y: [19.55, 20.6], d: 0.62, under: 'none', m: '#cfc5ad' },
    ...[0, 1, 2].flatMap((l) => {
      const all = up(l ? 9 : 7), some = l ? [] : mid, rest = all.filter((k) => !some.includes(k));
      return [...set('josefsplatzHoodGable', l, 7.92, rest), ...set('josefsplatzHoodShell', l, 7.92, some), ...set('josefsplatzHoodFlat', l, 11.88, rest), ...set('josefsplatzHoodBow', l, 11.88, some), ...set('josefsplatzHoodFlat', l, 15.43, all), ...set('josefsplatzSill', l, 9.68, all), ...set('josefsplatzSill', l, 13.45, all)];
    }),
    ...set('josefsplatzFlowers', 0, 5.68, up(7)), ...set('josefsplatzFlowers', 1, 9.7, [6, 7, 8]), ...set('josefsplatzFlowers', 1, 5.68, [0]),
    ...set('josefsplatzStrip', 1, 0, [-0.99], 'rough'), ...set('josefsplatzStrip', 2, 0, [-0.99], 'rough'), ...set('josefsplatzStripEnd', 0, 0, [7], 'rough'), ...set('josefsplatzStripEnd', 1, 0, [9], 'rough'),
    // the low yellow house beside it, Habsburgergasse 14
    ...set('josefsplatzYellow', 3, 0, [-1]),
    ...yellow(0.1, 3.75, 3.5, { d: 0.42, drop: 0.12, valance: 0.42 }), ...yellow(7.0, 13.0, 3.55, { d: 1.7, drop: 0.85, valance: 0.34 }), ...yellow(13.5, 18.5, 3.55, { d: 1.7, drop: 0.85, valance: 0.34 }),
  ],
};

// ---------------------------------------------------------------- the two houses of Count Fries

const F = own.FRIES;
/** storeys and mouldings that both houses share */
const fries = (): Pick<FrontPlan, 'open' | 'shop' | 'top' | 'wall' | 'trim' | 'sashes' | 'rows'> => ({
  shop: -1, open: true, top: 18.2, wall: F.wall, trim: F.trim, sashes: F.sash,
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [5.8, 9.35], w: 1.2, lo: 6.55, hi: 8.5, frame: 0.17, sill: false, sash: [2, 3] },
    { y: [9.35, 14], w: 1.25, lo: 10.05, hi: 12.8, frame: 0.17, head: 'slab', frieze: 0.42, out: 0.34, sill: false, sash: [2, 3] },
    { y: [14, 18.2], w: 1.2, lo: 14.72, hi: 16.5, frame: 0.17, sash: [2, 2] },
  ],
});
const friesBelts: FrontMember[] = [{ is: 'belt', y: [5.78, 6.36], d: 0.24, m: F.low }, { is: 'cornice', y: [17.1, 18.2], d: 0.72, under: 'none', roof: 'metal#7f9a86' }];
const FRIES11: FrontPlan = {
  house: 'r1541404', photos: ['commons:Bräunerstraße 23.JPG', 'commons:Bräunerstraße 24.JPG', 'commons:Bräunerstraße 25.JPG'], ...fries(),
  lines: [{ edges: [1], at: own.FRIESAT.gasse }, { edges: [0], at: own.FRIESAT.braeuner }],
  members: [
    ...friesBelts, ...set('josefsplatzFries3', 0, 0, [-1]), ...set('josefsplatzFries11', 1, 0, [-1]),
    ...set('josefsplatzFriesSill', 0, 10.05, up(5)), ...set('josefsplatzFriesSill', 1, 10.05, up(7)), ...set('josefsplatzRoundSign', 1, 3.7, [6.6]),
  ],
};

const FRIES11A: FrontPlan = {
  house: 'r1541402', photos: ['commons:Bräunerstraße 24.JPG', 'commons:Vienna buildings 09.JPG'], ...fries(), lines: [{ edges: [7], n: 6, pad: [1.97, 1.97] }],
  members: [...friesBelts, ...set('josefsplatzFries11a', 0, 0, [-1]), ...set('josefsplatzFriesSill', 0, 10.05, up(6))],
};

// ---------------------------------------------------------------- college of the Barnabites at the Habsburgergasse, one front over two records

const B = own.BARNABITES;
const college = (house: string, photo: string, edge: number, at: number[], portal: number, piece: string): FrontPlan => {
  const pair = (lo: number, hi: number) => ({ [portal]: { w: 2.62, parts: 2, post: 0.22, lo, hi } }), rest = up(at.length).filter((k) => k !== portal);
  return {
    house, photos: [photo], shop: -1, open: true, top: 19.1, wall: B.wall, trim: B.trim, sashes: B.sash, lines: [{ edges: [edge], at }],
    rows: [
      { y: [-1, -0.9], at: [] },
      { y: [6.15, 11.2], w: 1.36, lo: 8.06, hi: 10.08, frame: 0.2, sill: false, sash: [2, 3], bays: { [portal]: { w: 2.62, parts: 2, post: 0.22, lo: 8.06, hi: 10.0, frame: 0 } } },
      { y: [11.2, 15.1], w: 1.36, lo: 12.7, hi: 14.45, frame: 0.18, sill: false, sash: [2, 3], bays: pair(12.7, 14.45) },
      { y: [15.1, 19.1], w: 1.32, lo: 16.45, hi: 17.95, frame: 0.16, sill: false, sash: [2, 2], bays: pair(16.45, 17.95) },
    ],
    members: [
      ...[6.15, 11.2, 15.1].flatMap((y): FrontMember[] => [{ is: 'belt', y: [y - 0.07, y + 0.05], d: 0.06, m: B.wall }]), { is: 'belt', y: [18.1, 18.2], d: 0.05, m: B.wall },
      { is: 'cornice', y: [18.4, 19.1], d: 0.6, under: 'none', m: B.wall, roof: 'metal#6b6259' }, ...set(piece, 0, 0, [-1]),
      ...set('josefsplatzShelf', 0, 8.06, rest), ...[12.7, 16.45].flatMap((y) => [...set('josefsplatzShelf', 0, y, rest), ...set('josefsplatzShelfWide', 0, y, [portal])]),
    ],
  };
};
const COLLEGE = college('w107974070', 'pmx:42dcdbff-52a4-400c-986a-893edd175b47', 7, own.COLLEGE.south, 1, 'josefsplatzCollege');
const COLLEGENORTH = college('w107974063', 'pmx:575d25c3-cc41-4275-8b37-3d2740e1e88b', 4, own.COLLEGE.north, 4, 'josefsplatzCollegeNorth');

// ---------------------------------------------------------------- Palais Attems-Gilleis

const A = own.ATTEMS;
const [HABS, STALL, BRAEU] = [23.87, 42.65, 33.2];
/** window axes: Habsburgergasse with an oriel at its end; Stallburggasse with a wide axis in each pavilion and twelve between them; Bräunerstraße */
const attems = { habs: [...up(7).map((k) => 2.07 + 2.83 * k), 21.45].map((x) => x / HABS), stall: [3.05, ...up(12).map((k) => 6.7 + 2.655 * k), STALL - 3.05].map((x) => x / STALL), braeu: [3.05, ...up(10).map((k) => 6.7 + 2.72 * k)].map((x) => x / BRAEU) };
/** wide windows of the mezzanine, one under each pair of axes */
const mezz: Array<Partial<FrontRow>> = [
  { at: [...attems.habs.slice(0, 5), 17.6 / HABS, 21.45 / HABS], w: 2.6, parts: 3, sash: [3, 2], bays: Object.fromEntries(up(5).map((k) => [k, { w: 1.2, parts: 1, sash: [2, 2] as [number, number] }])) },
  { at: [3.05, ...up(6).map((k) => 8.03 + 5.31 * k), STALL - 3.05].map((x) => x / STALL), w: 3.75, parts: 3, sash: [6, 2] },
  { w: 2.4, sash: [3, 2] },
  { at: [3.05, ...up(5).map((k) => 8.06 + 5.44 * k)].map((x) => x / BRAEU), w: 3.75, parts: 3, sash: [6, 2] },
];
const inner = up(12).map((k) => k + 1);
/** axes of a line in a pavilion, between them, and where an oriel takes the window */
const sides: Array<{ line: number; pavilions: number[]; plain: number[]; oriel?: number }> = [
  { line: 0, pavilions: [], plain: up(7), oriel: 7 }, { line: 1, pavilions: [0, 13], plain: inner }, { line: 2, pavilions: [], plain: [], oriel: 0 }, { line: 3, pavilions: [0], plain: up(10).map((k) => k + 1) },
];
const storeys = ([first, second, third, top]: Array<Partial<FrontRow>>): FrontRow[] => [
  { y: [8.35, 13], w: 1.35, lo: 9.6, hi: 11.8, frame: 0.17, sill: false, face: 'bands', course: 0.47, sash: [2, 2], ...first },
  { y: [13, 16.7], w: 1.16, lo: 13.6, hi: 15.66, arch: true, frame: 0.2, face: 'bands', course: 0.47, sash: [2, 2], ...second },
  { y: [16.7, 20], w: 1.16, lo: 17.5, hi: 19.3, frame: 0.17, sill: false, face: 'bands', course: 0.47, sash: [2, 2], ...third },
  { y: [20, 24.7], w: 1.14, lo: 21.35, hi: 23.05, frame: 0.13, sash: [2, 2], ...top },
];
const pavilion = (line: number, k: number, at: number[], groups: number[]): FrontMember[] => [
  { is: 'pilaster', at, w: 0.86, y: [9.5, 12.66], d: 0.1, order: 'plain', line }, { is: 'pilaster', at, w: 0.94, y: [13.32, 14.2], d: 0.26, order: 'plain', line }, { is: 'pilaster', at, w: 0.84, y: [14.2, 19.72], d: 0.16, order: 'corinthian', line },
  ...set('josefsplatzAttemsArch', line, 11.85, [k]), ...set('josefsplatzAttemsGroup', line, 20.65, groups),
];
/** awnings over the shops of the Stallburggasse: from, to in metres */
const ATTEMSCLOTH: Array<[number, number, Awning]> = [
  [6.25, 10.15, { m: '#26304a', d: 0.5, drop: 0.35, valance: 0.24, s: 'BRUNNER', ink: '#e2e0d8' }], [10.75, 16.25, { m: '#d6d2c6', d: 1.6, drop: 0.9 }],
  [22.95, 25.7, { m: '#d8d2c4', d: 1.3, drop: 0.75 }], [26.0, 28.7, { m: '#d8d2c4', d: 1.3, drop: 0.75 }], [33.7, 37.0, { m: '#cfd2c6', d: 1.3, drop: 0.75, stripe: '#dedbd0' }], [37.4, 41.45, { m: '#cfd2c6', d: 1.3, drop: 0.75, stripe: '#dedbd0' }],
];
const ATTEMSPALAIS: FrontPlan = {
  house: 'r2480163', photos: ['commons:Stallburggasse 4.jpg', 'commons:Wien-Innenstadt, Haus Stallburggasse 4.JPG', 'commons:Vienna buildings 07.JPG', 'pmx:37279616-af28-4062-a7d2-b99a73fb9e55', 'habsburgergasse/furn-1.jpg'],
  shop: 5, bare: [[22, 6, 23.9], 21, 20, 19, 18, 17, 16], top: 24.7, clear: 24.9, wall: A.wall, trim: A.trim, rough: A.rough, sashes: A.sash,
  lines: [
    { edges: [22], at: attems.habs }, { edges: [21, 20, 19, 18, 17, 16], at: attems.stall, out: [[-1, 0.46, 0.14], [12.54, 14, 0.14]] }, { edges: [15], at: [0.5] }, { edges: [14, 13], at: attems.braeu, out: [[-1, 0.46, 0.14]] },
  ],
  rows: [
    ...mezz.map((r, l): FrontRow => ({ y: [5, 8.35], lo: 5.5, hi: 7.6, post: 0.16, frame: 0, sill: false, face: 'bands', course: 0.52, ...r, lines: [l] })),
    ...sides.flatMap(({ line, pavilions, oriel }) => {
      const bays = (w: number) => ({ lines: [line], bays: { ...Object.fromEntries(pavilions.map((k) => [k, { w }])), ...(oriel === undefined ? {} : { [oriel]: null }) } });
      return storeys([bays(1.75), bays(1.3), bays(1.3), { lines: [line], bays: Object.fromEntries(pavilions.map((k) => [k, { w: 1.3 }])) }]);
    }),
  ],
  members: [
    { is: 'cornice', y: [7.75, 8.5], d: 0.72, under: 'corbels', step: 1 }, { is: 'belt', y: [9.28, 9.5], d: 0.18 },
    { is: 'belt', y: [12.68, 13.32], d: 0.4 }, { is: 'cornice', y: [19.75, 20.6], d: 0.55, under: 'teeth' },
    { is: 'cornice', y: [23.6, 24.7], d: 0.82, under: 'blocks', step: 0.9, roof: 'metal#6f7674' },
    ...sides.flatMap(({ line, pavilions, plain, oriel }) => {
      const all = [...pavilions, ...plain];
      return [
        ...set('josefsplatzAttemsHead', line, 11.8, plain), ...set('josefsplatzAttemsHood', line, 15.66, all), ...set('josefsplatzAttemsSill', line, 17.5, all),
        ...set('josefsplatzAttemsTop', line, 23.05, oriel === undefined ? plain : [...plain, oriel]), ...set('josefsplatzAttemsTopOut', line, 23.05, pavilions), ...set('josefsplatzAttemsPanel', line, 22.6, plain.slice(1).map((k) => k - 0.5)),
        ...(oriel === undefined ? [] : set('josefsplatzAttemsBay', line, 0, [oriel])),
      ];
    }),
    ...pavilion(1, 0, [-0.8, -0.42, 0.33, 0.68], [-0.6, 0.52]), ...pavilion(1, 13, [12.32, 12.67, 13.42, 13.8], [12.48, 13.6]), ...pavilion(3, 0, [-0.8, -0.42, 0.33, 0.68], [-0.6, 0.52]),
    { is: 'pilaster', at: [4.5, 5.5, 6.5, 7.5, 8.5], w: 0.8, y: [13.32, 14.2], d: 0.24, order: 'plain', line: 1 }, { is: 'pilaster', at: [4.5, 5.5, 6.5, 7.5, 8.5], w: 0.72, y: [14.2, 19.72], d: 0.15, order: 'corinthian', line: 1 },
    { is: 'balcony', at: [6.5], w: 10.6, y: 9.5, d: 1.15, rail: 'scroll', drop: 0.16, step: 99, line: 1 }, ...set('josefsplatzAttemsUnder', 1, 9.3, [6.5]),
    { is: 'balcony', at: [6.5], w: 5.4, y: 13.4, d: 1.05, rail: 'scroll', drop: 0.16, step: 99, line: 1 }, ...set('josefsplatzAttemsUnderSmall', 1, 13.2, [6.5]),
    ...set('josefsplatzAttemsHabs', 0, 0, [-1]), ...set('josefsplatzAttemsLong', 1, 0, [-1]),
    ...ATTEMSCLOTH.map(([a, b, awning]): FrontMember => ({ is: 'awning', line: 1, over: [spot(attems.stall, a / STALL), spot(attems.stall, b / STALL)], y: 3.5, z: 0.17, awning })),
    ...set('josefsplatzAttemsCrown', 1, 24.7, [6.5]), ...set('josefsplatzAttemsTurretLeft', 1, 24.72, [-1]), ...set('josefsplatzAttemsTurretRight', 1, 24.72, [-1]),
  ],
};

// ---------------------------------------------------------------- Augustinerstraße: convent (no. 3) and Hungarian house (no. 12)

const C = own.CONVENT, H = own.HUNGARIAN;
const CONVENT: FrontPlan = {
  house: 'w293340833', photos: ['commons:Wien Augustinerkloster.JPG'], shop: -1, open: true, top: 18.05, wall: C.wall, trim: C.trim, sashes: C.sash, lines: [{ edges: [7], at: own.CONVENTAT.map((x) => x / 60) }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [5.9, 9.87], w: 1.12, lo: 7.0, hi: 8.5, frame: 0.14, head: 'slab', frieze: 0.24, out: 0.26, sash: [2, 3] },
    { y: [9.87, 13.9], w: 1.12, lo: 11.1, hi: 12.6, frame: 0.14, head: 'slab', frieze: 0.24, out: 0.26, sash: [2, 3] },
    { y: [13.9, 18.05], w: 1.12, lo: 14.75, hi: 16.35, frame: 0.13, sash: [2, 1], sashes: C.blue },
  ],
  members: [
    ...[5.74, 9.72, 13.76].map((y): FrontMember => ({ is: 'belt', y: [y, y + 0.32], d: 0.045, m: C.band })), { is: 'belt', y: [16.62, 16.68], d: 0.03, m: C.trim },
    { is: 'cornice', y: [17.25, 18.05], d: 0.5, under: 'none', m: C.band, roof: 'metal#5a5650' }, ...set('josefsplatzConvent', 0, 0, [-1]),
  ],
};

const aug = (x: number): number => spot([2.8, 6.0, 9.4, 13.0, 16.35, 19.7, 22.8, 28.0].map((v) => v / 30.7), x / 30.7);
const HUNGARIAN: FrontPlan = {
  house: 'r2302028', photos: ['commons:Augustinerstraße 02.JPG', 'commons:Augustinerstraße 03.JPG'], shop: 4.8, bare: [[3, 1.6, 13], 4, 5, 6], top: 16.5, wall: H.wall, trim: H.trim, base: H.base, sashes: H.sash,
  lines: [
    { edges: [2, 3], at: [4.9, 8.75, 12.6, 16.45, 20.15, 24.0].map((x) => x / 26.4) }, { edges: [4, 5], at: [2.5, 6.1].map((x) => x / 8.8) },
    { edges: [6], at: [2.8, 6.0, 9.4, 13.0, 16.35, 19.7, 22.8, 28.0].map((x) => x / 30.7) },
  ],
  rows: [
    { y: [4.8, 9.3], w: 1.22, lo: 5.05, hi: 6.72, frame: 0.17, head: 'slab', frieze: 0.26, out: 0.27, sill: false, sash: [2, 2] },
    { y: [9.3, 13.5], w: 1.22, lo: 9.62, hi: 12.05, frame: 0.17, head: 'slab', frieze: 0.24, out: 0.27, sill: false, sash: [2, 3] },
    { y: [13.5, 16.5], w: 1.18, lo: 13.95, hi: 15.3, frame: 0.15, sill: false, sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [4.76, 4.93], d: 0.11, m: H.trim }, { is: 'belt', y: [9.14, 9.38], d: 0.07 }, { is: 'belt', y: [9.38, 9.56], d: 0.2 }, { is: 'belt', y: [13.42, 13.62], d: 0.12 },
    { is: 'cornice', y: [15.72, 16.5], d: 0.5, under: 'none', m: '#b4b0a6', roof: 'metal#6d6a62' }, ...set('josefsplatzHungarianGate', 2, 0, [1]),
    ...set('josefsplatzHungarianSide', 0, 0, [-1]), ...set('josefsplatzHungarianCorner', 1, 0, [-1]), ...set('josefsplatzHungarianLong', 2, 0, [-1]), ...set('josefsplatzMozart', 2, 6.15, [aug(24.9)]),
    // small flags along the souvenir shop
    { is: 'flag', line: 2, at: [14.4, 15.8, 18.2, 20.2, 21.9, 23.9, 25.9, 27.3, 28.8, 30.1].map(aug), y: 4.5, z: 0.3, flag: { m: ['#dcdbe2'], pole: 0.72, rise: 8, w: 0.36, h: 0.5, inner: 0.44 } },
    { is: 'sign', line: 1, at: spot([2.5 / 8.8, 6.1 / 8.8], 0.5 / 8.8), y: 4.0, z: 0.05, sign: { w: 1.0, h: 0.95, s: ['Gösser'], m: '#1d211d', ink: '#e3dfcf', shape: 'oval', fill: 0.3 } },
    { is: 'balcony', at: [5], w: 1.75, y: 9.05, d: 0.34, rail: 'scroll', drop: 0.1, step: 99, line: 0 },
  ],
};

// ---------------------------------------------------------------- Bräuner-Hof

const N = own.BRAEUNER;
/** fifteen axes between two ribbed strips, a window of the corner bay beyond each; three axes at the Bräunerstraße, six at the Dorotheergasse */
const hof = { braeuner: [1.6, 4.2, 6.8, 11.25].map((x) => x / 12.58), long: [1.3, ...up(15).map((k) => 4.9 + 2.45 * k), 42.77].map((x) => x / 44.07), dorothea: [1.3, ...up(6).map((k) => 4.9 + 2.45 * k)].map((x) => x / 19.27) };
const fifteen = up(15).map((k) => k + 1), PORCHES = [4, 12], TOPS = [4, 12];
/** windows of the ordinary axes on each line, and those of the round corners */
const on: Array<{ line: number; plain: number[]; bay: number[] }> = [{ line: 0, plain: [0, 1, 2], bay: [3] }, { line: 2, plain: [], bay: [0] }, { line: 4, plain: fifteen, bay: [0, 16] }, { line: 6, plain: [], bay: [0] }, { line: 8, plain: [1, 2, 3, 4, 5, 6], bay: [0] }];
const between = (list: number[]) => list.filter((k) => list.includes(k + 1)).map((k) => k + 0.5);
const mezzanine = (line: number, L: number, n: number): FrontRow => ({ y: [3.9, 7.6], at: up(n).map((k) => (k + 0.5) / n), w: L / n - 0.42, lo: 4.15, hi: 6.75, parts: 3, post: 0.07, frame: 0, sill: false, sash: [3, 2], wall: N.black, trim: N.black, sashes: N.frame, lines: [line] });
const CREAM = { m: '#dcd8cc', d: 1.7, drop: 0.95 }, bays = (k: number, awning: Awning): [number, number, number, Awning] => [4, (k + 0.05) * (44.07 / 12), (k + 0.95) * (44.07 / 12), awning];
const HOFCLOTH: Array<[number, number, number, Awning]> = [
  [0, 4.4, 8.2, CREAM], bays(0, CREAM), bays(1, CREAM), bays(6, { m: '#a5302f', d: 1.5, drop: 0.9 }), bays(7, { m: '#d9d6cd', d: 1.5, drop: 0.9 }), bays(8, { m: '#cf9b90', d: 1.5, drop: 0.9, stripe: '#dcd6cb' }), bays(9, { m: '#b9bbb8', d: 1.5, drop: 0.9, stripe: '#dddbd3' }),
];
const HOF: FrontPlan = {
  house: 'r18269260', photos: ['commons:Wien - Stallburggasse.JPG', 'commons:Wien 01 Stallburggasse 02 a.jpg', 'commons:Stallburggasse 2, 1010 Wien, Austria. Bräuner-Hof, F1.jpg', 'commons:Stallburggasse 2, 1010 Wien, Austria. Bräuner-Hof, F2.jpg', 'commons:Stallburggasse 2, 1010 Wien, Austria. Bräuner-Hof, F3.jpg', 'commons:Stallburggasse 2, 1010 Wien, Austria. Bräuner-Hof, F4.jpg', 'commons:Stallburggasse 2, 1010 Wien, Austria. Bräuner-Hof, F5.jpg', 'commons:Stallburggasse 2, 1010 Wien, Austria. Bräuner-Hof, F6.jpg', 'commons:Bräunerstraße 22.JPG'],
  shop: 3.9, bare: up(13).map((k) => 15 + k), top: 25.6, clear: 25.7, wall: N.wall, trim: N.trim, rough: N.wall, base: N.black, sashes: N.sash,
  lines: [{ edges: [15], at: hof.braeuner }, { edges: [16], n: 0 }, { edges: [17, 18], at: [0.5] }, { edges: [19], n: 0 }, { edges: [20, 21, 22], at: hof.long }, { edges: [23], n: 0 }, { edges: [24, 25], at: [0.5] }, { edges: [26], n: 0 }, { edges: [27], at: hof.dorothea }],
  rows: [
    mezzanine(0, 12.58, 3), mezzanine(2, 1.8, 1), mezzanine(4, 44.07, 12), mezzanine(6, 2.12, 1),
    // the glass storey ends after two bays, stone with single windows goes on
    { y: [3.9, 7.6], at: [1.925, 5.775, ...up(4).map((k) => 9.8 + 2.45 * k)].map((x) => x / 19.27), w: 1.2, lo: 4.75, hi: 6.75, frame: 0.1, sash: [2, 2], face: 'plain', bays: { 0: null, 1: null }, lines: [8] }, { y: [3.9, 7.6], at: [], wall: N.black, lines: [1, 3, 5, 7] },
    { y: [7.6, 10.75], w: 1.2, lo: 8.42, hi: 10.2, frame: 0, sill: false, face: 'bands', course: 0.5, deep: 0.035, sash: [2, 2], apron: 'balusters' },
    { y: [10.75, 15.0], w: 1.12, lo: 11.8, hi: 13.75, frame: 0, sill: false, sash: [2, 2] },
    { y: [15.0, 18.9], w: 1.12, lo: 15.8, hi: 17.55, frame: 0, sill: false, sash: [2, 2] },
    { y: [18.9, 25.6], w: 1.12, lo: 19.8, hi: 21.5, frame: 0, sill: false, sash: [2, 2] },
  ],
  members: [
    { is: 'canopy', y: [6.95, 7.62], d: 0.34, m: N.black, line: up(8) }, ...set('josefsplatzHofGlassEnd', 8, 0, [-1]), { is: 'belt', line: 8, y: [7.3, 7.6], d: 0.12 },
    ...set('josefsplatzHofBraeuner', 0, 0, [-1]), ...set('josefsplatzHofCorner', 2, 0, [-1]), ...set('josefsplatzHofLong', 4, 0, [-1]), ...set('josefsplatzHofCity', 6, 0, [-1]), ...set('josefsplatzHofDorothea', 8, 0, [-1]), ...[1, 3, 5, 7].flatMap((l) => set(`josefsplatzHofTurn${l}`, l, 0, [-1])),
    ...HOFCLOTH.map(([line, a, b, awning]): FrontMember => { const [at, L] = line ? [hof.long, 44.07] : [hof.braeuner, 12.58]; return { is: 'awning', line, over: [spot(at, a / L), spot(at, b / L)], y: 3.18, z: 0.2 + (line ? Math.min(1, a / BENT[0][0], (L - b) / (L - BENT[1][0])) * 0.28 : 0), awning }; }), { is: 'belt', y: [10.28, 10.56], d: 0.16 }, { is: 'belt', y: [10.56, 10.75], d: 0.24 },
    { is: 'belt', y: [22.35, 22.6], d: 0.1 }, { is: 'belt', y: [23.55, 23.75], d: 0.12, teeth: true }, { is: 'cornice', y: [23.75, 25.6], d: 1.15, under: 'blocks', step: 1.225, roof: 'metal#7a827f' },
    ...on.flatMap(({ line, plain, bay }): FrontMember[] => {
      const porch = line === 4 ? PORCHES : [], seats = line === 4 ? [8] : [], tops = line === 4 ? TOPS : line === 8 ? [6] : [], all = [...plain, ...bay], free = plain.filter((k) => ![...porch, ...seats].includes(k)), ends = plain.length ? [plain[0] - 0.42, plain[plain.length - 1] + 0.42] : [];
      const child = (k: number) => bay.includes(k) || (line === 4 && k > 4 && k < 12);
      return [
        ...set('josefsplatzBeads', line, 7.62, all), ...set('josefsplatzField', line, 11.8, free),
        ...set('josefsplatzBellied', line, 15.8, all.filter((k) => !child(k) && !porch.includes(k))), ...set('josefsplatzBelliedChild', line, 15.8, all.filter(child)), ...set('josefsplatzBasket', line, 19.8, all.filter((k) => !tops.includes(k))),
        // flat strips between the axes, carved fields on their upper ends
        { is: 'pilaster', at: between(plain), w: 0.86, y: [10.75, 22.35], d: 0.055, order: 'plain', line },
        ...between(plain).flatMap((k, i) => set(i % 4 === 1 || i % 4 === 2 ? 'josefsplatzCarvedRings' : 'josefsplatzCarvedTall', line, 19.35, tops.some((t) => Math.abs(t - k) < 0.6) ? [] : [k])),
        { is: 'pilaster', at: ends, w: 0.2, y: [10.75, 22.35], d: 0.055, order: 'plain', line },
        ...set('josefsplatzPorch', line, 11.05, porch), ...set('josefsplatzSeat', line, 11.05, seats), ...set('josefsplatzRibsBeside', line, 0, porch),
        ...tops.map((k): FrontMember => ({ is: 'balcony', at: [k], w: 1.9, y: 19.35, d: 0.75, rail: 'bars', drop: 0.18, step: 1.3, line })),
      ];
    }),
    ...set('josefsplatzRibs', 0, 0, [8.65].map((x) => spot(hof.braeuner, x / 12.58))), ...set('josefsplatzRibs', 4, 0, [3.05, 41.02].map((x) => spot(hof.long, x / 44.07))), ...set('josefsplatzRibs', 8, 0, [spot(hof.dorothea, 3.05 / 19.27)]),
    ...set('josefsplatzAroundLeft', 4, 11.05, [-1]), ...set('josefsplatzAroundRight', 4, 11.05, [-1]), ...set('josefsplatzBraeunerRoof', 4, 25.6, [-1]),
  ],
};

// ---------------------------------------------------------------- Bräunerstraße 7

const S7 = own.SEVEN;
const BRAEUNER7: FrontPlan = {
  house: 'r2499023', photos: ['commons:Wien 01 Bräunerstraße a.jpg', 'commons:Wien Bräunerstraße7 Portal.jpg', 'commons:Bräunerstraße 22.JPG'], shop: 3.65, top: 17, wall: S7.wall, trim: S7.trim, base: S7.base, sashes: S7.sash, lines: [{ edges: [16], at: own.SEVENAT.map((x) => x / 35) }],
  rows: [
    { y: [3.65, 8.7], w: 1.2, lo: 4.8, hi: 7.5, frame: 0.16, head: 'slab', frieze: 0.32, out: 0.26, sill: false, sash: [2, 3] },
    { y: [8.7, 13.1], w: 1.2, lo: 9.65, hi: 12.1, frame: 0.16, head: 'slab', frieze: 0.28, out: 0.26, sill: false, sash: [2, 3] },
    { y: [13.1, 17], w: 1.16, lo: 13.9, hi: 15.6, frame: 0.14, sill: false, sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [3.62, 3.86], d: 0.1 }, { is: 'cornice', y: [16.35, 17], d: 0.5, under: 'none', roof: 'metal#6e4a42' }, ...set('josefsplatzSevenFields', 0, 0, [-1]),
    ...set('josefsplatzFriesSill', 0, 4.8, up(9)), ...[9.65, 13.9].flatMap((y) => [...set('josefsplatzCloth', 0, y, up(10)), ...set('josefsplatzShelf', 0, y, up(10))]),
    ...set('josefsplatzSevenGate', 0, 0, [9]), ...set('josefsplatzHorn', 0, 0, [9.72]),
  ],
};

export const fronts: FrontPlan[] = [REDOUTE, AUGUSTINER, STALLBURG, MICHAELER, FRIES11, FRIES11A, COLLEGE, COLLEGENORTH, ATTEMSPALAIS, CONVENT, HUNGARIAN, HOF, BRAEUNER7];

const long = (draw: typeof own.josefsplatzAttic, length: number): Pieces[string] => (p, at) => draw(p, { ...at, x1: length });
export const pieces: Pieces = {
  josefsplatzLamp: own.josefsplatzLamp, josefsplatzGroundLeft: own.josefsplatzGroundLeft, josefsplatzGroundMiddle: own.josefsplatzGroundMiddle, josefsplatzGroundMiddleSouth: own.josefsplatzGroundMiddleSouth,
  josefsplatzGroundRight: own.josefsplatzGroundRight, josefsplatzGroundSouth: own.josefsplatzGroundSouth, josefsplatzGroundEnd: own.josefsplatzGroundEnd, josefsplatzGroundCheek: long(own.josefsplatzGroundCheek, 0.9),
  josefsplatzGateBack: own.josefsplatzGateBack, josefsplatzBay: own.josefsplatzBay, josefsplatzBayRich: own.josefsplatzBayRich, josefsplatzPilaster: own.josefsplatzPilaster, josefsplatzConsoles: own.josefsplatzConsoles,
  josefsplatzAtticLeft: long(own.josefsplatzAttic, 33.79), josefsplatzAtticRight: long(own.josefsplatzAttic, 33.49), josefsplatzAtticSouth: long(own.josefsplatzAttic, 32.43),
  josefsplatzAtticMiddle: long(own.josefsplatzAtticMiddle, 17.94), josefsplatzAtticSouthMiddle: long(own.josefsplatzAtticMiddle, 16.96),
  josefsplatzAtticEnd: own.josefsplatzAtticEnd, josefsplatzMastHouse: own.mastHouse, josefsplatzMastAustria: own.mastAustria, josefsplatzMastEurope: own.mastEurope, josefsplatzVase: own.josefsplatzVase, josefsplatzCaps0: long(own.josefsplatzCaps, 0), josefsplatzCaps1: long(own.josefsplatzCaps, 1), josefsplatzCaps2: long(own.josefsplatzCaps, 2),
  josefsplatzStallHood: own.josefsplatzStallHood, josefsplatzStallPlatz: own.josefsplatzStallPlatz, josefsplatzStallBraeuner: own.josefsplatzStallBraeuner, josefsplatzStallGasse: own.josefsplatzStallGasse, josefsplatzStallCorner: own.josefsplatzStallCorner, josefsplatzStallHabsburger: own.josefsplatzStallHabsburger, josefsplatzStallReit: own.josefsplatzStallReit,
  josefsplatzHoodGable: own.josefsplatzHood('gable'), josefsplatzHoodFlat: own.josefsplatzHood('flat'), josefsplatzHoodBow: own.josefsplatzHood('bow'), josefsplatzHoodShell: own.josefsplatzHood('shell'), josefsplatzSill: own.josefsplatzSill, josefsplatzFlowers: own.josefsplatzFlowers,
  josefsplatzStrip: own.josefsplatzStrip, josefsplatzStripEnd: (p, at) => own.josefsplatzStrip(p, { ...at, x0: at.x0 - 1.36 }),
  josefsplatzFries3: own.josefsplatzFries3, josefsplatzFries11: own.josefsplatzFries11, josefsplatzFries11a: own.josefsplatzFries11a, josefsplatzFriesSill: own.josefsplatzFriesSill, josefsplatzRoundSign: own.josefsplatzRoundSign,
  josefsplatzCollege: own.josefsplatzCollege, josefsplatzCollegeNorth: own.josefsplatzCollegeNorth, josefsplatzShelf: own.josefsplatzShelf, josefsplatzShelfWide: own.josefsplatzShelfWide,
  josefsplatzAttemsHead: own.josefsplatzAttemsHead, josefsplatzAttemsHood: own.josefsplatzAttemsHood, josefsplatzAttemsSill: own.josefsplatzAttemsSill, josefsplatzAttemsTop: own.josefsplatzAttemsTop, josefsplatzAttemsTopOut: own.josefsplatzAttemsTopOut, josefsplatzAttemsPanel: own.josefsplatzAttemsPanel,
  josefsplatzAttemsArch: own.josefsplatzAttemsArch, josefsplatzAttemsCrown: own.josefsplatzAttemsCrown, josefsplatzAttemsTurretLeft: own.josefsplatzAttemsTurretLeft, josefsplatzAttemsTurretRight: own.josefsplatzAttemsTurretRight, josefsplatzAttemsGroup: own.josefsplatzAttemsGroup, josefsplatzAttemsBay: own.josefsplatzAttemsBay, josefsplatzAttemsUnder: own.josefsplatzAttemsUnder, josefsplatzAttemsUnderSmall: own.josefsplatzAttemsUnderSmall,
  josefsplatzConvent: own.josefsplatzConvent, josefsplatzHungarianGate: own.josefsplatzHungarianGate, josefsplatzBeads: own.josefsplatzBeads, josefsplatzField: own.josefsplatzField, josefsplatzBellied: own.josefsplatzBellied, josefsplatzBelliedChild: own.josefsplatzBelliedChild, josefsplatzBasket: own.josefsplatzBasket, josefsplatzCarvedTall: own.josefsplatzCarvedTall, josefsplatzCarvedRings: own.josefsplatzCarvedRings, josefsplatzRibs: own.josefsplatzRibs, josefsplatzRibsBeside: own.josefsplatzRibsBeside, josefsplatzSeat: own.josefsplatzSeat, josefsplatzPorch: own.josefsplatzPorch, josefsplatzAroundLeft: own.josefsplatzAroundLeft, josefsplatzAroundRight: own.josefsplatzAroundRight, josefsplatzBraeunerRoof: own.josefsplatzBraeunerRoof,
  josefsplatzSevenFields: own.josefsplatzSevenFields, josefsplatzCloth: own.josefsplatzCloth, josefsplatzSevenGate: own.josefsplatzSevenGate, josefsplatzHorn: own.josefsplatzHorn, josefsplatzYellow: own.josefsplatzYellow,
  ...ground, josefsplatzUrn: own.josefsplatzUrn, josefsplatzDormer: own.josefsplatzDormer, josefsplatzDormerSmall: own.josefsplatzDormerSmall,
};

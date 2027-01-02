import interiors from '../../interiors.json';
import { spot, type FrontMember, type FrontPlan, type FrontRow, type Pieces } from '../plan';
import { arcGable, bowl, grooved, hangers, hats, herms, ledges, lions, longBalcony, paneRoof, panes, parapets, penthouse, redPeak, ribbons, slats, stepGable, stoneArch, stoneDoor, vases, vault, whiteBand } from './rotenturmPieces';
import { armsOver, before, frames, groundWall, letters, lunettes, ravenBalcony, ravenBay, ravenDeck, ravenGable, ravenGate, ravenHoods, ravenSlope, ravenStucco, ravenTower, ground12, shops, slabs, starGate, swans, swietenGate, swietenRoof, wings } from './rotenturmPieces';
import { mullions } from './lugeckPieces';
import { curled } from './stephansplatzPieces';

/**
 * The houses on Rotenturmstraße, read off photographs storey by storey; see ../README.md. The city model ends behind nos. 12 and 13. Heights are
 * fitted to the eaves of the roof model, places of windows to the length of each front. `photos`: `commons:` Wikimedia Commons, `pmx:` Panoramax.
 */

const pieces: Pieces = {};
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);
const evenly = (n: number, from: number, step: number): number[] => Array.from({ length: n }, (_, i) => from + i * step);

// ---------------------------------------------------------------- west side

// 1–3: six floors alike over two storeys of black stone
const [LK, LB] = [18.6, 28.1], XK = evenly(8, 3.3, 2.04), XB = evenly(13, 2.0, 2.04), feet = evenly(6, 6.6, 3.05);
/** Rotenturmstraße 1–3, John-F.-Kennedy-Haus: grey stone piers between steel windows with parapets of black glass, a blind strip of slabs at the corner */
const R1: FrontPlan = {
  house: 'w108985518', photos: ['commons:Austria-00868 - Looking Down (21059152732).jpg', 'commons:Outlook of the city from the Stephansdom - panoramio.jpg', 'commons:Brandstätte 02.JPG'],
  shop: 3.95, top: 25.1, base: '#2a2b2d', wall: '#b7b2a7', trim: '#a8a398', rough: '#969188', sashes: 'metal#a9abab',
  lines: [{ edges: [7, 6], at: shares(LB, XB), rows: { 0: { at: shares(LB, evenly(6, 2.6, 4.55)) } } }, { edges: [5], at: shares(LK, XK) }],
  rows: [
    { y: [3.95, 6.6], at: shares(LK, [3.4, 8.0, 12.4, 16.4]), w: 3.7, parts: 3, post: 0.09, lo: 4.3, hi: 6.15, frame: 0, sill: false, wall: '#2a2b2d', trim: '#3c3e41', face: 'joints', course: 1.3, len: 1.5, rough: '#17181a' },
    ...feet.map((y): FrontRow => ({ y: [y, y + 3.05], w: 1.42, lo: y + 0.2, hi: y + 2.72, frame: 0, sash: [2, 1] })),
  ],
  members: [
    { is: 'cornice', y: [24.86, 25.1], d: 0.22, under: 'none', m: '#8f8c85', roof: 'metal#7f8486' },
    { is: 'belt', y: [6.42, 6.6], d: 0.12, m: '#3a3c3e' }, { is: 'belt', y: [3.86, 4.02], d: 0.1, m: '#3a3c3e' },
    { is: 'piece', name: 'rotenturmParapets1B', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmParapets1', line: 1, at: -1, y: 0 },
    { is: 'piece', name: 'rotenturmLedges1B', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmLedges1', line: 1, at: -1, y: 0 },
    { is: 'piece', name: 'rotenturmTop1', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmTop1B', line: 0, at: -1, y: 0 },
    { is: 'flag', line: 0, at: [8.5], y: 6.75, z: 0.12, flag: { m: ['#a8332f', '#e4e1da', '#a8332f'], pole: 2.2, rise: 40, w: 1.5, h: 1.1 } },
    { is: 'text', line: 1, s: 'J. F. KENNEDY', at: spot(shares(LK, XK), 1.14 / LK), y: 8.35, h: 0.2, z: 0.03, m: '#2b2b2b' },
    { is: 'text', line: 1, s: 'HAUS', at: spot(shares(LK, XK), 1.14 / LK), y: 8.0, h: 0.2, z: 0.03, m: '#2b2b2b' },
  ],
};
const guard = feet.map((y): [number, number] => [y + 0.2, y + 1.08]);
pieces.rotenturmParapets1 = parapets(XK, 1.5, guard, 'sky#2a2c2f', 'metal#3a3c3e');
pieces.rotenturmParapets1B = parapets(XB, 1.5, guard, 'sky#2a2c2f', 'metal#3a3c3e');
pieces.rotenturmLedges1 = ledges(2.24, LK, feet, 'metal#55575a');
pieces.rotenturmLedges1B = ledges(0, LB - 0.6, feet, 'metal#55575a');
pieces.rotenturmTop1 = penthouse(3.3, 18.5, 25.05, 2.6, 2.62, 'metal#4d5358', 'sash#e6e6e2', 2.15);
pieces.rotenturmTop1B = penthouse(3.2, 25.6, 25.05, 2.6, 2.92, 'metal#4d5358', 'sash#e6e6e2', 2.6, false);

// 5–9
const L5 = 41.5, X5 = evenly(21, 1.05, 1.97), five = evenly(6, 4.7, 3.42);
/** Rotenturmstraße 5–9: a long white office house of narrow piers, panes of violet glass under its windows, above it a terrace storey and a vault of sheet metal */
const R5: FrontPlan = {
  house: 'r1546843', photos: ['commons:Austria-00868 - Looking Down (21059152732).jpg', 'commons:Outlook of the city from the Stephansdom - panoramio.jpg', 'commons:Rotenturmstr 11.JPG'],
  shop: 4.7, top: 25.9, base: '#8b8b87', wall: '#d8d6cf', trim: '#cfcdc6', sashes: 'sash#e7e6e1',
  lines: [{ edges: [11], at: shares(L5, X5) }],
  rows: five.map((y, i): FrontRow => ({ y: [y, i < 5 ? y + 3.42 : 25.3], w: 1.14, lo: y + 0.98, hi: y + 2.78, frame: 0, sill: true, sash: [2, 0] })),
  members: [
    { is: 'belt', y: [4.55, 4.85], d: 0.3 },
    ...five.slice(1, 5).map((y): FrontMember => ({ is: 'belt', y: [y - 0.05, y + 0.09], d: 0.08 })),
    { is: 'belt', y: [21.62, 21.98], d: 0.42 },
    { is: 'pilaster', at: evenly(20, 0.5, 1), w: 0.42, y: [4.85, 21.6], d: 0.09, order: 'plain' },
    { is: 'cornice', y: [25.2, 25.9], d: 0.95, under: 'none', roof: 'metal#8a8f90' },
    { is: 'sign', at: 13.5, y: 7.7, z: 0.1, sign: { w: 1.6, h: 1.6, s: ['THE', 'BODY', 'SHOP'], m: '#2f6b4c', ink: '#e8ede6', rim: true, fill: 0.55 } },
    { is: 'piece', name: 'rotenturmGlass5', at: -1, y: 0 }, { is: 'piece', name: 'rotenturmVault5', at: -1, y: 0 },
  ],
};
// violet panes in one storey, pale ones in the others
const low5 = parapets(X5, 1.2, five.slice(1, 4).map((y) => [y + 0.2, y + 0.92]), 'sky#8b9995', 'metal#c9cac8', 0.13), high5 = parapets(X5, 1.2, [[five[4] + 0.2, five[4] + 0.92]], 'sky#474560', 'metal#c9cac8', 0.13);
pieces.rotenturmGlass5 = (p, at) => { low5(p, at); high5(p, at); };
pieces.rotenturmVault5 = vault(L5, 25.95, 28.6, 2.52, 32.35);

// 11
const [LS, LF] = [16.9, 22.0], XS = [2.35, 5.6, 8.45, 11.3, 14.55], XF = [2.3, 5.65, 8.25, 10.85, 13.5, 16.05, 19.3], S = shares(LS, XS), F = shares(LF, XF);
const [kS, kF] = [(x: number) => spot(S, x / LS), (x: number) => spot(F, x / LF)];
const side11 = (o: NonNullable<FrontRow['bays']>[string]): FrontRow['bays'] => ({ 0: { w: 1.72, ...o }, 4: { w: 1.72, ...o } });
const front11 = (o: NonNullable<FrontRow['bays']>[string]): FrontRow['bays'] => ({ 0: { w: 1.8, ...o }, 6: { w: 1.8, ...o } });
const PF = [0.6, 3.68, 4.42, 7.0, 9.55, 12.15, 14.75, 17.25, 17.95, 21.35], PS = [0.5, 3.75, 7.0, 9.9, 13.15, 16.35];
/** Rotenturmstraße 11: 1900s, white; cut stone with great scrolls below, tall Corinthian pilasters, windows under shells, round balconies at the wide bays */
const R11: FrontPlan = {
  house: 'r1546845', photos: ['commons:Rotenturmstr 11.JPG', 'commons:Wien-Innenstadt, Ecke Rotenturmstraße - Ertlgasse.JPG'],
  shop: 4.6, top: 24.9, bare: [[1, 14.85, 18.91]], base: '#a5a49e', wall: '#d2d1cc', trim: '#c4c2bc', rough: '#cac8c3', sashes: 'sash#efeeea',
  lines: [
    { edges: [3], at: S, rows: { 0: { bays: side11({}) }, 2: { bays: side11({}) }, 3: { bays: { ...side11({ head: 'none', carved: false }), 2: { apron: undefined, sill: false, lo: 13.55 } } }, 4: { bays: side11({ sill: false }) }, 5: { bays: side11({}) } } },
    { edges: [2, 1], at: F },
  ],
  rows: [
    { y: [4.6, 7.65], w: 1.16, lo: 4.85, hi: 7.35, frame: 0, sill: false, rail: true, face: 'bands', course: 0.76, deep: 0.07, bays: front11({}) },
    { y: [7.65, 9.4], bays: { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null } },
    { y: [9.4, 13.3], w: 1.1, lo: 9.62, hi: 12.05, frame: 0.2, sill: false, face: 'bands', course: 0.5, deep: 0.06, bays: front11({}) },
    { y: [13.3, 18.2], w: 1.12, lo: 14.12, hi: 16.4, frame: 0.12, head: 'segment', frieze: 0.18, rise: 0.62, out: 0.34, carved: true, apron: 'balusters', bays: { ...front11({ head: 'none', carved: false }), 6: { w: 1.8, head: 'none', carved: false } } },
    { y: [18.2, 21.6], w: 1.08, lo: 18.5, hi: 20.5, frame: 0.14, bays: front11({ sill: false }) },
    { y: [21.6, 24.9], w: 1.12, lo: 22.98, hi: 24.3, frame: 0.1, sill: false, bays: front11({}) },
  ],
  members: [
    { is: 'belt', y: [4.42, 4.68], d: 0.14 }, { is: 'belt', y: [7.6, 7.72], d: 0.1 }, { is: 'belt', y: [9.22, 9.46], d: 0.24 },
    { is: 'belt', y: [12.75, 13.35], d: 0.5, teeth: true },
    { is: 'cornice', y: [21.55, 22.75], d: 0.82, under: 'teeth' }, { is: 'cornice', y: [24.45, 24.9], d: 0.62, under: 'none', roof: 'metal#81878a' },
    { is: 'pilaster', line: 1, at: PF.map(kF), w: 0.66, y: [14.55, 21.45], d: 0.17, order: 'corinthian' },
    { is: 'pilaster', line: 0, at: [PS[0], PS[1], PS[4], PS[5]].map(kS), w: 0.72, y: [14.55, 21.45], d: 0.17, order: 'corinthian' },
    { is: 'pilaster', line: 0, at: [PS[2], PS[3]].map(kS), w: 0.6, y: [14.55, 21.45], d: 0.1, order: 'plain' },
    ...PF.map((x): FrontMember => ({ is: 'wall', line: 1, over: [kF(x - 0.42), kF(x + 0.42)], y: [13.35, 14.42], d: 0.24, back: 0.02 })),
    ...PS.map((x): FrontMember => ({ is: 'wall', line: 0, over: [kS(x - 0.42), kS(x + 0.42)], y: [13.35, 14.42], d: 0.24, back: 0.02 })),
    ...PF.map((x): FrontMember => ({ is: 'wall', line: 1, over: [kF(x - 0.47), kF(x + 0.47)], y: [14.42, 14.55], d: 0.3, back: 0.02 })),
    ...PS.map((x): FrontMember => ({ is: 'wall', line: 0, over: [kS(x - 0.47), kS(x + 0.47)], y: [14.42, 14.55], d: 0.3, back: 0.02 })),
    { is: 'piece', name: 'rotenturmHangers11', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmHangers11S', line: 0, at: -1, y: 0 },
    { is: 'piece', name: 'rotenturmHerms11', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmHerms11S', line: 0, at: -1, y: 0 },
    { is: 'piece', name: 'rotenturmBowl11', line: 1, at: 0, y: 18.25 }, { is: 'piece', name: 'rotenturmBowl11', line: 0, at: 0, y: 18.25 }, { is: 'piece', name: 'rotenturmBowl11', line: 0, at: 4, y: 18.25 },
    { is: 'wreath', line: 1, at: [0, 1, 2, 3, 4, 5, 6], y: 21.2, w: 0.4, h: 0.4, z: 0.02 },
    { is: 'piece', name: 'rotenturmArch11', line: 1, at: kF(19.52), y: 0 },
    // the balcony over the middle of the narrow side, on two great scrolls
    { is: 'balcony', line: 0, at: [2], w: 3.3, y: 13.5, d: 1.15, rail: 'scroll', drop: 1.6, step: 2.75 },
  ],
};
pieces.rotenturmHangers11 = hangers([0.6, 4.05, 7.0, 9.55, 12.15, 14.75, 17.6, 21.35], 12.75, 1.55, 0.74, '#c4c2bc');
pieces.rotenturmHangers11S = hangers([0.5, 3.75, 13.15, 16.35], 12.75, 1.55, 0.74, '#c4c2bc');
pieces.rotenturmHerms11 = herms([[0.6, 0], [3.68, 0], [4.42, 0], [7.0, 1.0], [9.55, 1.0], [12.15, 1.0], [14.75, 1.0], [17.25, 0], [17.95, 0], [21.35, 0]], 22.78, 24.44, '#c4c2bc');
pieces.rotenturmHerms11S = herms([[16.3, 0]], 22.78, 24.44, '#c4c2bc');
pieces.rotenturmArch11 = stoneArch(1.52, 4.4, 1.02, 1.95, '#a59a84');
pieces.rotenturmBowl11 = bowl(2.5, 1.0, '#cbc9c4');

// 13
const [LE, LC, LR] = [20.7, 4.1, 33.4], XE = [2.5, 6.9, 9.15, 11.45, 13.7, 18.0], XR = [2.45, 5.15, 7.87, 12.85, 15.3, 17.7, 20.3, 24.4, 27.0, 29.8];
const [E, R] = [shares(LE, XE), shares(LR, XR)], [kE, kR] = [(x: number) => spot(E, x / LE), (x: number) => spot(R, x / LR)];
const midR = (o: NonNullable<FrontRow['bays']>[string]) => Object.fromEntries([3, 4, 5, 6].map((k) => [k, o])), midE = (o: NonNullable<FrontRow['bays']>[string]) => Object.fromEntries([1, 2, 3, 4].map((k) => [k, o]));
const glazed = (long: number): number[] => { const n = Math.round(long / 2.5); return Array.from({ length: n }, (_, i) => (i + 0.5) / n); };
const french = { lo: 16.15, hi: 18.75, rail: true, sill: false };
/** Rotenturmstraße 13, Ertl'sches Stiftungshaus: beige slabs between grooved strips, vases of fruit in relief, a cornice on blocks under the top floor, two storeys of glass below */
const R13: FrontPlan = {
  house: 'w109126976', atticTrim: [1], photos: ["commons:Wien 01 Ertl'sches Stiftungshaus a.jpg", 'commons:Wien-Innenstadt, Ecke Rotenturmstraße - Ertlgasse.JPG'],
  shop: 4.6, top: 25.6, base: '#a3a6a4', wall: '#cbc2b5', trim: '#c2b8a9', rough: '#a49b8d', sashes: 'sash#ecebe6',
  lines: [
    { edges: [15], at: E, out: [[kE(4.9), kE(15.7), 0.14]], rows: { 0: null, 1: { at: glazed(LE) }, 3: { bays: midE(french) } } },
    { edges: [14], n: 1, rows: { 0: null, 1: { at: [0.27, 0.73], w: 1.76 } } },
    { edges: [13], at: R, out: [[kR(9.55), kR(23.0), 0.3]], rows: { 0: null, 1: { at: glazed(LR) }, 3: { bays: midR(french) } } },
  ],
  rows: [
    { y: [4.6, 6.75] },
    { y: [6.75, 9.4], w: 2.3, lo: 6.85, hi: 8.95, frame: 0, sill: false, sash: [2, 2], wall: '#8c9190', sashes: 'metal#9aa09f' },
    { y: [9.4, 15.0], w: 1.08, lo: 11.4, hi: 13.8, frame: 0.1, face: 'joints', course: 0.56, len: 1.9, sash: [2, 3] },
    { y: [15.0, 20.1], w: 1.08, lo: 16.35, hi: 18.6, frame: 0.1, face: 'joints', course: 0.56, len: 1.9, sash: [2, 3] },
    { y: [20.1, 25.6], w: 1.08, lo: 21.1, hi: 22.95, frame: 0.1, face: 'joints', course: 0.6, len: 1.9, rail: true, sill: false, sash: [2, 3] },
  ],
  members: [
    { is: 'belt', y: [9.3, 9.62], d: 0.3, m: '#a39b8d' }, { is: 'belt', y: [6.72, 6.84], d: 0.44, m: 'metal#9aa09f' }, { is: 'belt', y: [9.0, 9.1], d: 0.14, m: 'metal#9aa09f' },
    { is: 'cornice', y: [19.95, 21.0], d: 0.72, under: 'blocks', step: 0.62 },
    { is: 'cornice', y: [24.1, 25.6], d: 0.95, under: 'teeth', roof: 'metal#77807d' },
    ...([[2, R, 0], [0, E, 0], [1, [0.5], 0]] as Array<[number, number[], number]>).map(([line, at]): FrontMember => ({ is: 'panel', line, at: at.map((_, k) => k), w: 1.3, y: [9.75, 11.1], d: 0.05 })),
    { is: 'piece', name: 'rotenturmBase13E', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmBase13C', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmBase13', line: 2, at: -1, y: 0 },
    { is: 'piece', name: 'rotenturmGrooves13E', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmGrooves13C', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmGrooves13', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmGrooves13M', line: 2, at: -1, y: 0 },
    { is: 'piece', name: 'rotenturmVases13E', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmVases13C', line: 1, at: 0, y: 0 }, { is: 'piece', name: 'rotenturmVases13', line: 2, at: -1, y: 0 },
    { is: 'piece', name: 'rotenturmSlats13', line: 0, at: 2, y: 0 },
    { is: 'piece', name: 'rotenturmHats13', line: 2, at: -1, y: 0 },
    { is: 'piece', name: 'rotenturmHats13E', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmGable13', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmGable13E', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmPeak13', line: 1, at: -1, y: 0 },
    { is: 'flag', line: 2, at: [kR(10.2)], y: 13.9, flag: { m: ['#c6c6cf'], pole: 4.6, rise: 46, w: 2.6, h: 2.3 } }, { is: 'flag', line: 2, at: [kR(23.3)], y: 13.9, flag: { m: ['#a8332f', '#e4e1da', '#a8332f'], pole: 4.6, rise: 46, w: 2.6, h: 2.3 } },
  ],
};
R13.members.push(...[[2, [0, 1, 2, 7, 8, 9]], [0, [0, 5]], [1, [0]]].flatMap(([line, at]): FrontMember[] => [{ is: 'panel', line: line as number, at: at as number[], w: 1.12, y: [18.95, 19.85], d: 0.05 }, { is: 'wreath', line: line as number, at: at as number[], y: 19.4, w: 0.62, h: 0.62, z: 0.04 }]));
pieces.rotenturmBase13E = whiteBand(LE, 5.0, LE, 4.62, 6.75, [16.0], [0, 0.16]);
pieces.rotenturmBase13C = whiteBand(LC, 0, LC, 4.62, 6.75, [], [0.16, 0.16]);
pieces.rotenturmBase13 = whiteBand(LR, 0, 25.6, 4.62, 6.75, [17.2], [0.16, 0]);
pieces.rotenturmGrooves13 = grooved([XR[0], XR[1], XR[2], XR[7], XR[8], XR[9]], 9.7, 19.9, 0.86, [0.3, LR - 0.3]);
pieces.rotenturmGrooves13M = grooved(XR.slice(3, 7), 9.7, 19.9, 0.82, [], '#c0b7a6', 0.3);
pieces.rotenturmGrooves13E = grooved([XE[0], XE[5]], 9.7, 19.9, 0.86, [0.3, LE - 0.3]);
pieces.rotenturmGrooves13C = grooved([LC / 2], 9.7, 19.9, 0.86, [0.3, LC - 0.3]);
pieces.rotenturmVases13 = vases([0, 1, 2, 7, 8, 9].map((k) => [XR[k], 14.12, 16.05]), 1.05, '#bbb1a2');
pieces.rotenturmVases13E = vases([0, 5].map((k) => [XE[k], 14.12, 16.05]), 1.05, '#bbb1a2');
pieces.rotenturmVases13C = (p, at) => vases([[at.x0, 14.12, 16.05]], 1.05, '#bbb1a2')(p, at);
pieces.rotenturmSlats13 = (p) => slats([1, 2, 3, 4].flatMap((k): Array<[number, number, number, number]> => [[XE[k], 1.06, 11.4, 13.8], [XE[k], 1.06, 16.15, 18.75]]), '#8a5f45')(p, { x0: 0, x1: 0, y: 0, h: 0, deep: 0, m: '' });
pieces.rotenturmHats13 = hats([[1.9, 25.9], [7.0, 25.9]], 0.7, 1.6);
pieces.rotenturmHats13E = hats([[18.6, 25.9], [2.6, 25.9]], 0.7, 1.6);
pieces.rotenturmGable13 = stepGable(9.75, 22.8, 25.6, 0.3, '#cbc2b5', '#c2b8a9');
pieces.rotenturmGable13E = stepGable(5.1, 15.5, 25.6, 0.14, '#cbc2b5', '#c2b8a9');
pieces.rotenturmPeak13 = redPeak(LC, 25.62, 5.5);

// ---------------------------------------------------------------- east side

const RE = 19.8, M12 = [1.85, 4.55, 7.25, 9.95, 12.65, 15.3, 17.95];
/** Rotenturmstraße 12: 1870s; dark stone with wide panes in oak frames and lions' heads below, a balcony along the whole front, gables, slab hoods and swung heads above */
const west = (long: number): FrontPlan => {
  const k = long / RE, X = M12.map((x) => x * k), A = shares(long, X), t = (x: number) => spot(A, (x * k) / long), stone = '#726a5f', deep = '#625b51';
  pieces.rotenturmLions12 = lions([0.4, 2.45, 6.65, 8.25, 11.66, 13.25, 17.3, 19.4].map((x) => x * k), 6.1, 8.75, stone);
  pieces.rotenturmBalcony12 = longBalcony(long, 9.78, 0.95, 2.95 * k, [6.4, 8.45, 11.4, 13.35].map((x) => x * k), '#b3a994');
  pieces.rotenturmCurls12 = curled(X.map((x): [number, number] => [x, 18.98]), 0.78, '#b9af9c');
  pieces.rotenturmGround12 = ground12([[3.35, 6.35, 'bar'], [6.95, 7.95, 'vent'], [8.55, 11.36, 'dm'], [11.96, 12.95, 'vent'], [13.55, 16.55, 'dm door']].map(([a, b, what]) => [(a as number) * k, (b as number) * k, what as string]), [6.65, 8.25, 11.66, 13.25].map((x) => x * k), long, 4.75, stone, deep);
  pieces.rotenturmDoor12 = stoneDoor(1.12, 4.6, stone);
  pieces.rotenturmGables12 = arcGable(1.3, 0.62, stone);
  return {
    house: 'w109302526', photos: ['commons:Rotenturmstrasse 12.jpg', 'commons:Wien, Haus Rotenturmstraße 12.jpg'],
    shop: 4.75, open: true, top: 23.4, bare: [15, 16, 17, 18, 19], base: stone, wall: '#aca39f', trim: '#b9af9c', rough: '#8d8580', sashes: 'sash#4b2f28',
    lines: [{ edges: [15, 16, 17, 18, 19], at: A }],
    rows: [
      { y: [4.75, 9.3], at: [1.85, 5.2, 7.45, 9.98, 12.45, 14.9, 17.95].map((x) => x / RE), w: 1.1, lo: 6.35, hi: 8.1, frame: 0.09, sill: true, wall: stone, trim: '#9c7a52', sashes: 'sash#a07b50', sash: [1, 0], bays: { 1: { w: 2.45, lo: 5.75 }, 2: { w: 0.86, lo: 5.75 }, 3: { w: 2.55, lo: 5.75 }, 4: { w: 0.86, lo: 5.75 }, 5: { w: 2.55, lo: 5.75 } } },
      { y: [9.3, 14.1], w: 1.14, lo: 9.95, hi: 12.3, head: 'gable', frieze: 0.24, rise: 0.5, out: 0.4, carved: true, frame: 0.26, sill: false, face: 'joints', course: 0.62, len: 1.5, sash: [2, 2] },
      { y: [14.1, 18.3], w: 1.12, lo: 14.75, hi: 16.7, head: 'slab', frieze: 0.24, out: 0.3, carved: true, frame: 0.26, face: 'joints', course: 0.62, len: 1.5, sash: [2, 2] },
      { y: [18.3, 23.4], w: 1.08, lo: 18.98, hi: 20.35, head: 'key', frame: 0.28, face: 'joints', course: 0.62, len: 1.5, sash: [2, 2] },
    ],
    members: [
      { is: 'belt', y: [4.6, 4.95], d: 0.2, m: deep }, { is: 'belt', y: [8.72, 8.95], d: 0.16, m: '#a49880' },
      { is: 'frieze', y: [8.95, 9.28], motif: 'panels', step: 0.82, m: '#a49880' },
      { is: 'pilaster', at: [2.45, 6.65, 8.25, 11.66, 13.25, 17.3].map(t), w: 0.46, y: [4.95, 6.1], d: 0.14, order: 'panel', m: stone },
      { is: 'piece', name: 'rotenturmLions12', at: -1, y: 0 }, { is: 'piece', name: 'rotenturmBalcony12', at: -1, y: 0 },
      { is: 'piece', name: 'rotenturmGround12', at: -1, y: 0 }, { is: 'awning', over: [t(3.3), t(6.4)], y: 3.2, awning: { m: '#35363a', d: 1.3, drop: 0.75, valance: 0.24, s: 'MATCH BOX', ink: '#d6d3ca', on: 'slope' } }, { is: 'piece', name: 'rotenturmDoor12', at: 0, y: 0 }, { is: 'piece', name: 'rotenturmDoor12', at: 6, y: 0 },
      { is: 'sign', at: 5.62, y: 4.05, z: 0.12, sign: { w: 1.9, h: 0.95, s: ['WIENER KÜCHE', 'LINDENKELLER', 'RESTAURANT'], m: '#6a2430', ink: '#eee6d6', rim: true, fill: 0.55 } },
      { is: 'piece', name: 'rotenturmGables12', at: 0, y: 5.35 }, { is: 'piece', name: 'rotenturmGables12', at: 6, y: 5.35 },
      { is: 'belt', y: [21.05, 21.7], d: 0.16 }, { is: 'cornice', y: [21.75, 23.4], d: 1.0, under: 'corbels', step: 0.72, roof: 'metal#848a8b' },
      { is: 'piece', name: 'rotenturmCurls12', at: -1, y: 0 },
    ],
  };
};
// 6, from Lugeck round to the Rotenturmstraße
const corner6 = Object.fromEntries([0, 1, 2, 3, 4].map((k) => [k, { w: 1.68, sash: [3, k < 4 ? 2 : 1] as [number, number] }]));
/** Lugeck 7 / Rotenturmstraße 6: about 1850, white; courses of cut stone on every floor, slab hoods, a frieze and a low top floor with shutters, wine-red shops towards Lugeck */
const R6: FrontPlan = {
  house: 'r1549981', photos: ['pmx:1586c121-12d5-46a9-a121-ade2c54bda2e', 'commons:Crossing Rotenturmstraße - Lichtensteg, Vienna.jpg'],
  shop: 5.0, top: 25.5, base: '#4b2d32', wall: '#cbcac7', trim: '#bdbbb6', rough: '#a09e99', sashes: 'sash#eeeeeb',
  lines: [
    { edges: [5], n: 2, pad: [1.9, 1.9] }, { edges: [4], n: 1, rows: corner6 }, { edges: [3], n: 14, pad: [2.1, 2.1] }, { edges: [2], n: 1, rows: corner6 }, { edges: [1], n: 9, pad: [2.16, 2.16] },
  ],
  rows: [
    { y: [5.0, 10.2], w: 1.2, lo: 6.1, hi: 8.55, head: 'slab', frieze: 0.12, out: 0.3, frame: 0.1, face: 'joints', course: 0.36, len: 1.1, apron: 'panel', sash: [2, 2] },
    { y: [10.2, 14.6], w: 1.2, lo: 10.75, hi: 13.0, head: 'slab', frieze: 0.12, out: 0.3, frame: 0.1, face: 'joints', course: 0.36, len: 1.1, sash: [2, 2] },
    { y: [14.6, 18.7], w: 1.2, lo: 15.1, hi: 17.2, head: 'slab', frieze: 0.12, out: 0.26, frame: 0.1, face: 'joints', course: 0.36, len: 1.1, sash: [2, 2] },
    { y: [18.7, 22.3], w: 1.15, lo: 19.25, hi: 21.05, frame: 0.12, face: 'joints', course: 0.36, len: 1.1, sash: [2, 2] },
    { y: [22.3, 25.5], w: 1.05, lo: 22.85, hi: 24.05, frame: 0.05, sash: [2, 1] },
  ],
  members: [
    { is: 'belt', y: [4.85, 5.2], d: 0.24 }, { is: 'belt', y: [10.1, 10.32], d: 0.14 }, { is: 'belt', y: [14.5, 14.72], d: 0.14 }, { is: 'belt', y: [18.6, 18.8], d: 0.13 }, { is: 'belt', y: [22.2, 22.42], d: 0.2 },
    { is: 'frieze', y: [21.72, 22.12], motif: 'panels', step: 1.45 }, { is: 'frieze', y: [18.24, 18.54], motif: 'panels', step: 1.45 },
    { is: 'cornice', y: [25.0, 25.5], d: 0.55, under: 'none', roof: 'metal#6f7678' },
    { is: 'piece', name: 'rotenturmPaneRoof6', line: 3, at: -1, y: 0 }, ...[[3, 0.6], [4, 0.45]].map(([line, at]): FrontMember => ({ is: 'sign', line, at, y: 6.0, z: 0.1, sign: { w: 2.2, h: 0.95, s: ['ZANONI', '& ZANONI'], m: 'glow#ecebe5', ink: '#27406e', fill: 0.62 } })),
    { is: 'sign', line: 2, at: 0.5, y: 6.1, sign: { w: 2.0, h: 0.9, s: ['CAFE-RESTAURANT', 'GUTENBERG'], m: '#d2c19a', ink: '#2c2620', rim: true, fill: 0.5 } },
    { is: 'sign', line: 2, at: 0.5, y: 6.98, sign: { w: 0.85, h: 0.8, gap: 0.95, s: ['CAFE'], m: '#d2c19a', ink: '#2c2620', shape: 'oval', fill: 0.3 } },
  ],
};
const C6 = 4.2;
pieces.rotenturmPaneRoof6 = paneRoof([[-4.6, -3.9], [0, 0], [C6, 0], [C6 + 2.9, -2.45]], 4.8, 2.0);

// 8–10
const bandsOf = evenly(7, 4.4, 3.02), windows8 = bandsOf.map((y): [number, number] => [y + 0.55, y + 2.1]);
const strips8 = [4.4, ...windows8.map(([, b]) => b + 0.1)].map((a, i): [number, number] => [a, i < 7 ? windows8[i][0] - 0.12 : 25.35]);
/** Rotenturmstraße 8–10 / Lugeck 1–2: office house with a skin of pale green glass, dark ribbon windows round all its fronts */
const R8: FrontPlan = {
  house: 'w109296055', photos: ['pmx:70738618-5a33-4ba2-b396-66a49cce0f5c', 'commons:Wien 01 Lugeck a.jpg', 'commons:Regensburger Hof from above.jpg', 'commons:Rotenturmstrasse 12.jpg'],
  shop: 4.4, top: 25.7, base: '#3f4443', wall: '#c9d4cb', trim: '#aeb8b1', sashes: 'metal#3f4a4f',
  lines: [{ edges: [13, 12] }, { edges: [11] }, { edges: [10, 9] }, { edges: [8, 7] }],
  rows: [{ y: [4.4, 25.7] }],
  members: [
    { is: 'belt', y: [4.25, 4.45], d: 0.12, m: 'metal#8c9592' }, { is: 'cornice', y: [25.45, 25.75], d: 0.18, under: 'none', m: 'metal#9ba4a1', roof: 'metal#7f8885' },
    ...[0, 1, 2, 3].flatMap((line): FrontMember[] => [{ is: 'piece', name: `rotenturmRibbons8${line}`, line, at: -1, y: 0 }, { is: 'piece', name: `rotenturmPanes8${line}`, line, at: -1, y: 0 }]),
  ],
};
[28.0, 19.9, 8.0, 37.4].forEach((long, i) => { pieces[`rotenturmRibbons8${i}`] = ribbons(long, windows8, [0.35, 0.35]); pieces[`rotenturmPanes8${i}`] = panes(long, strips8, 3.9, '#8d9a92'); });

// 14
const L14 = 33.8, X14 = evenly(11, 1.6, 3.06), S14 = shares(L14, X14), k14 = (x: number): number => spot(S14, x / L14), BRICK = '#bf8d6f', BRICKT = '#ba8769';
/** Rotenturmstraße 14, Alpenvereinshaus: long plain house in red plaster, hoods on small scrolls, a band of ornament under the third floor, its name in green letters; in the middle a gate with a balcony */
const R14: FrontPlan = {
  house: 'context-6', photos: ['commons:Wien-Innenstadt, Haus Rotenturmstraße 14.JPG', 'commons:Rotenturmstraße 14.jpg', 'commons:Wien, Haus Rotenturmstraße 14 (Alpenvereinshaus).jpg', 'pmx:3c65a342-d603-44e7-ac3a-fe500b3b5edf', 'pmx:9e73982e-45b0-49ab-bc05-fdac5216714b'],
  shop: -1, open: true, top: 21.95, bare: [0, 1, 2, 3], base: '#b9a08f', wall: BRICK, trim: BRICKT, rough: '#b48064', sashes: 'sash#e9e8e3',
  lines: [{ edges: [0, 1, 2, 3], at: S14, out: [[k14(14.7), k14(18.85), 0.14]] }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.55, 9.05], w: 1.2, lo: 5.22, hi: 7.62, frame: 0, sill: false, head: 'slab', frieze: 0.62, out: 0.36, sash: [2, 4], bays: { 5: { lo: 4.75, sash: [2, 4] } } },
    { y: [9.05, 13.2], w: 1.2, lo: 9.65, hi: 12.0, frame: 0, sill: true, sash: [2, 4] },
    { y: [13.2, 17.2], w: 1.2, lo: 14.0, hi: 16.15, frame: 0, sill: false, sash: [2, 3] },
    { y: [17.2, 21.95], w: 1.2, lo: 17.95, hi: 20.0, frame: 0, sill: false, sash: [2, 3] },
  ],
  members: [
    { is: 'belt', y: [4.88, 5.06], d: 0.12 }, { is: 'belt', y: [13.02, 13.16], d: 0.09 }, { is: 'belt', y: [13.66, 13.8], d: 0.12 }, { is: 'frieze', y: [13.2, 13.62], motif: 'rosettes', step: 0.42 },
    ...[[16.42, 17.5], [20.25, 20.8]].map(([a, b]): FrontMember => ({ is: 'panel', at: evenly(11, 0, 1), w: 1.2, y: [a, b], d: 0.045 })),
    { is: 'cornice', y: [21.0, 21.95], d: 0.7, under: 'corbels', step: 0.46, roof: 'tile#7d4a3a' },
    { is: 'piece', name: 'rotenturmConsoles14', at: -1, y: 0 }, { is: 'piece', name: 'rotenturmLetters14', at: -1, y: 0 }, { is: 'piece', name: 'rotenturmGate14', at: 5, y: 4.75 }, { is: 'piece', name: 'rotenturmShops14', at: -1, y: 0 },
    { is: 'awning', over: [k14(19.2), k14(24.0)], y: 3.35, awning: { m: '#4d4c51', d: 1.9, drop: 1.15, valance: 0.26, s: 'DANIEL MOSER', ink: '#d9d7d0', on: 'slope' } },
    { is: 'sign', at: k14(6.1), y: 4.15, z: 0.1, sign: { w: 1.25, h: 1.05, s: ['Turek'], m: 'glow#eae9e4', ink: '#2b2a2a', fill: 0.62 } }, { is: 'sign', at: k14(12.6), y: 3.95, z: 0.1, sign: { w: 0.8, h: 0.8, s: ['TABAK'], m: '#b8b2a6', ink: '#a2282c', shape: 'oval', fill: 0.72 } }, { is: 'sign', at: k14(1.2), y: 4.5, z: 0.1, sign: { w: 1.7, h: 0.75, s: ['ÖAV', 'Alpenverein'], m: 'glow#e8e8e3', ink: '#2f6b4c', fill: 0.62 } },
  ],
};
pieces.rotenturmConsoles14 = slabs(X14, 0.92, 12.62, 12.92, 0.32, BRICKT);
pieces.rotenturmLetters14 = letters('ALPENVEREINSHAUS', 10.6, 22.2, 8.72, 0.62, 0.46, 'metal#2f6b4c');
const wall14 = groundWall(L14, 4.6, '#b9a08f', [14.7, 18.85, 0.14], [16.9, 1.1, 2.35]);
pieces.rotenturmGate14 = before(0.14, starGate(1.1, 2.35, 4.75, 2.05, BRICKT, '#b9b2a4'));
// Rotenturmstraße 14, Eis-Greissler. The narrow glazed doorway sits
// between two fixed gingham panels. Keep the arch clear of a centre post.
const eis14: typeof wall14 = (p) => {
  const x = 25.45, white = 'sash#eceae4', enamel = '#143d4c', steel = 'metal#b0babb';
  const model = 1 + interiors.findIndex((shop) => shop.slug === 'eis-greissler');
  p.shop('sweets', x - 0.62, x + 0.62, 0.04, 3.01, 0.05, { model, door: true, frame: white, arch: 0.62 });
  p.box(steel, x - 0.62, x + 0.62, 0, 0.04, 0, 0.16, true);
  for (const side of [-1, 1]) {
    const centre = x + side * 0.9, edge = x + side * 0.637;
    p.box(white, centre - 0.25, centre + 0.25, 0, 3.12, 0, 0.116);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 23; j++) {
      const a = centre - 0.25 + i * 0.125, y = 0.245 + j * 0.125;
      const colour = ['#e2e7e3', '#b7d0d9', '#87b0c2'][(i % 2) + (j % 2)];
      p.flat(colour, a, a + 0.125, y, y + 0.125, 0.118);
    }
    p.box(white, edge - 0.022, edge + 0.022, 0, 2.39, 0.045, 0.143);
    p.box(white, centre - 0.247, centre + 0.247, 0.21, 0.245, 0.11, 0.142);
    p.limb(steel, [edge, 0.54, 0.204], [edge, 2.03, 0.204], 0.011, 0.011, 8);
    for (const y of [0.58, 1.98]) p.limb(steel, [edge, y, 0.138], [edge, y, 0.204], 0.01, 0.01);
  }
  // The springing and arch run back to the glass.
  p.arc(white, x, 2.39, 0.62, 0.664, 0.046, 0.142, 0, Math.PI, 24);
  for (let i = 0; i < 24; i++) {
    const a = Math.PI * i / 24, b = Math.PI * (i + 1) / 24;
    const l = x + 0.66 * Math.cos(b), r = x + 0.66 * Math.cos(a);
    p.quad('#b7d0d9', [l, 2.39 + 0.66 * Math.sin(b), 0.115], [r, 2.39 + 0.66 * Math.sin(a), 0.115], [r, 3.12, 0.115], [l, 3.12, 0.115]);
  }
  p.box(white, x - 1.15, x + 1.15, 3.12, 4.05, 0, 0.126);
  p.box(enamel, x - 1.15, x + 1.15, 3.12, 3.332, 0.125, 0.172);
  p.arc(enamel, x - 0.554, 3.446, 0.001, 0.323, 0.17, 0.215, 0, 2 * Math.PI, 36);
  p.text('#f8f3e6', 'eis', x - 0.554, 3.421, 0.191, 0.215, 0.014);
  p.text('#f8f3e6', 'GREISSLER', x - 0.554, 3.318, 0.054, 0.215, 0.009);
};
pieces.rotenturmShops14 = (p, at) => { wall14(p, at); shops14(p, at); eis14(p, at); };
const shops14 = shops([
  { x: [0.3, 8.6], kind: 'fashion', board: '#c9cac6', frame: 'sash#8f9290', s: 'TUREK', ink: '#2a2a2a', door: 4.4 },
  { x: [8.9, 14.4], kind: 'tobacco', board: '#33486a', frame: 'sash#a9aaa6', s: 'TABAK', ink: '#e8e6df', door: 12.6 },
  { x: [19.2, 24.0], kind: 'cafe', board: '#b6a88a', frame: 'sash#2d2826', s: 'Daniel Moser', ink: '#2b2624', door: 21.6, h: 0.44 },
  { x: [26.9, 33.5], kind: 'fashion', board: '#d8d5cd', frame: 'sash#8a5a35', s: 'Bise', ink: '#8d8a83', door: 30.2, h: 0.42 },
], 3);

// 19
const L19 = 63.8, W19 = [1.85, 17.2, 46.6, 61.95], M19 = [6.3, 12.4, 21.5, 27.1, 36.7, 42.3, 51.4, 57.5], C19 = 31.9, X19 = [...W19, ...M19, C19].sort((a, b) => a - b), S19 = shares(L19, X19), k19 = (x: number): number => spot(S19, x / L19);
const TOP19 = [1.85, 5.0, 7.9, 10.9, 13.8, 17.2, 20.3, 23.05, 25.8, 28.55, 31.2, 32.6, 35.25, 38.0, 40.75, 43.5, 46.6, 50.0, 52.9, 55.9, 58.8, 61.95];
const wing = (o: NonNullable<FrontRow['bays']>[string], mid: NonNullable<FrontRow['bays']>[string] | null): FrontRow['bays'] => ({ 0: o, 3: o, 6: mid, 9: o, 12: o }), fieldsOf: Array<[number, number]> = [[3.67, 15.2], [19.2, 29.7], [34.1, 44.6], [48.6, 60.1]];
const PALE19 = '#cfc4b9', STONE19 = '#c3bbae', WORN = '#a1988b', RUST19 = 'sash#6b3626';
/** Rotenturmstraße 19, Van-Swieten-Hof, 1896: four wings of banded stone, between them triple windows under half rounds and twin arches under broken gables; in the middle a gate with two giants, over the roof a temple with the goddess of health */
const R19: FrontPlan = {
  house: 'context-5', reveal: 0.2, photos: ['commons:Rotenturmstrasse 19.jpg', 'commons:Rotenturmstraße 19.jpg', 'commons:Rotenturmstraße 19 IMG 6959.JPG', 'commons:Wien-Innenstadt, Haus Rotenturmstraße 19.JPG', 'commons:Wien - Van-Swieten-Hof (29720184847).jpg'],
  shop: -1, open: true, top: 23.4, clear: 23.2, bare: [6, 7, 8, 9], base: '#8f8a83', wall: PALE19, trim: WORN, rough: STONE19, sashes: 'sash#dcdad3',
  lines: [{ edges: [6, 7, 8, 9], at: S19, out: [[k19(15.2), k19(19.2), 0.16], [k19(29.7), k19(34.1), 0.22], [k19(44.6), k19(48.6), 0.16]] }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.2, 8.5], w: 4.0, lo: 4.5, hi: 7.4, frame: 0.05, sill: false, sash: [3, 2], trim: RUST19, sashes: RUST19, wall: STONE19, bays: wing({ w: 1.4, sash: [1, 2] }, { w: 1.4, lo: 5.05, hi: 7.0, sash: [2, 2] }) },
    { y: [8.5, 13.55], w: 3.05, lo: 9.5, hi: 12.1, parts: 3, post: 0.3, posts: 'pilasters', frame: 0.12, sill: true, sash: [1, 2], bays: wing({ w: 1.25, parts: 1, posts: undefined, sash: [2, 2] }, { w: 1.35, lo: 9.75, hi: 12.9, parts: 1, posts: undefined, frame: 0.2, sash: [2, 3] }) },
    { y: [13.55, 18.1], w: 1.95, lo: 13.98, hi: 16.15, parts: 2, post: 0.24, arch: true, posts: 'columns', frame: 0.1, sill: true, sash: [1, 2], bays: wing({ w: 1.15, parts: 1, posts: undefined, sash: [2, 2] }, { w: 1.3, lo: 14.7, hi: 16.8, parts: 1, posts: undefined, sash: [2, 2] }) },
    { y: [18.1, 23.4], at: shares(L19, TOP19), w: 0.98, lo: 18.5, hi: 20.3, arch: true, frame: 0.12, sill: false, sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [4.18, 4.42], d: 0.2, m: '#6e6860' }, { is: 'belt', y: [7.5, 7.66], d: 0.14, m: WORN }, { is: 'belt', y: [8.32, 8.55], d: 0.3, m: WORN }, { is: 'belt', y: [9.3, 9.42], d: 0.08, m: WORN }, { is: 'belt', y: [18.05, 18.3], d: 0.22, m: WORN },
    { is: 'cornice', y: [21.75, 23.4], d: 1.0, under: 'corbels', step: 0.86, m: WORN, roof: 'metal#6c9c86' },
    ...W19.map((x): FrontMember => ({ is: 'frieze', y: [8.62, 9.26], over: [k19(x - 1.6), k19(x + 1.6)], motif: 'tendril', step: 0.8, m: WORN })),
    ...['Lunettes', 'Swans', 'Frames', 'Arms', 'Wings', 'Shops', 'Roof'].map((n): FrontMember => ({ is: 'piece', name: `rotenturm${n}19`, at: -1, y: 0 })), { is: 'piece', name: 'rotenturmGate19', at: 6, y: 0 },
    { is: 'sign', at: k19(15.4), y: 4.0, z: 0.2, sign: { w: 2.1, h: 0.5, s: ["Marc O'Polo"], m: '#3a3d42', ink: '#e8e6e0', fill: 0.86 } }, { is: 'sign', at: k19(36.0), y: 3.75, z: 0.2, sign: { w: 1.5, h: 1.05, s: ['Turek'], m: 'glow#eae9e4', ink: '#2b2a2a', fill: 0.62 } },
  ],
};
pieces.rotenturmLunettes19 = lunettes(M19, 3.05, 12.2, WORN); pieces.rotenturmSwans19 = swans(M19, 1.95, 16.32, WORN);
pieces.rotenturmFrames19 = frames(fieldsOf.map(([a, b]) => [a + 0.05, b - 0.05]), 7.72, 8.26, '#b1a798');
pieces.rotenturmArms19 = armsOver(W19, 16.5, WORN);
pieces.rotenturmWings19 = wings([[0, 3.67], [15.2, 19.2], [44.6, 48.6], [60.1, 63.8]], [[4.45, 7.5, 1.4, 4.5, 7.4], [9.45, 13.9, 1.25, 9.5, 12.1], [13.9, 16.45, 1.15, 13.98, 16.15], [18.32, 21.7, 0.98, 18.5, 20.3]], STONE19);
const wall19 = groundWall(L19, 4.25, '#8f8a83', [29.7, 34.1, 0.22], [C19, 1.2, 2.7]);
pieces.rotenturmGate19 = before(0.22, swietenGate('#b5ac9e', '#8f8474'));
pieces.rotenturmRoof19 = swietenRoof(W19.map((x) => Math.min(61.6, x)), C19);
pieces.rotenturmShops19 = (p, at) => { wall19(p, at); shops19(p, at); };
const shops19 = shops([
  { x: [0.3, 14.9], kind: 'men', board: '#55585e', frame: 'sash#3a3c40', s: "Marc O'Polo", ink: '#e9e7e1', door: 6.4, at: 6.4, h: 0.62 },
  { x: [15.3, 23.9], kind: 'shoes', board: '#8f2a22', frame: 'sash#3a2422', s: 'Alligator', ink: '#e3d6b4', door: 18.2, h: 0.62 },
  { x: [24.2, 29.4], kind: 'restaurant', board: '#c57a35', frame: 'sash#7a4a2a', s: 'SABABA', ink: '#7e2f22', door: 27.2, h: 0.34 },
  { x: [34.4, 44.4], kind: 'fashion', board: '#6b6e70', frame: 'sash#8c8f90', s: 'TUREK', ink: '#e9e7e1', door: 39.2, h: 0.46 },
  { x: [44.8, 63.4], kind: 'fashion', board: '#74777a', frame: 'sash#8c8f90', door: 54.0 },
], 5);

// 21
const L21 = 24.7, F21 = 12.4, A21 = [3.44, 9.8, 16.6], P21 = [[3.21, 1.42], [9.92, 1.46], [16.69, 1.44]] as Array<[number, number]>, S21 = shares(L21, A21), k21 = (x: number): number => spot(S21, x / L21), YOLK = '#c9ad70', YOLKT = '#d2bc87';
const pair = { w: 2.16, sash: [4, 3] as [number, number] }, TOP21 = P21.flatMap(([x, d]) => [x - d, x + d]), rad = Math.PI / 180;
/** Rotenturmstraße 21 / Fleischmarkt, Zu den drei Raben: yellow with light stucco, a round tower of windows with an onion of lead at both corners, a square bay over three floors, slate between green copper above */
const R21: FrontPlan = {
  house: 'context-605', photos: ['commons:Wien Fleischmarkt 8.JPG', 'commons:Rotenturmstrasse 21.jpg'],
  shop: 4.95, top: 24.7, clear: 24.1, bare: [9, 10, 11], base: '#85868b', wall: YOLK, trim: '#e0d2a8', rough: '#c4a868', sashes: 'sash#ecebe6',
  lines: [
    { edges: [9], at: S21 }, { edges: [10], rows: { 0: null, 1: null, 2: null, 3: null, 4: null } },
    { edges: [11], at: shares(F21, [3.55, 6.25, 8.95]), rows: { 0: { at: shares(F21, [3.55, 6.25, 8.95]), w: 0.95, bays: { 1: { w: 1.25, arch: true } } }, 1: { bays: {}, w: 1.0, sash: [2, 3] }, 2: { bays: {}, w: 1.0, sash: [2, 3] }, 3: { bays: {}, w: 1.0, sash: [2, 3] }, 4: { at: shares(F21, [3.55, 6.25, 8.95]) } } },
  ],
  rows: [
    { y: [4.95, 8.45], at: shares(L21, [2.62, 4.62, 9.97, 16.6, 21.25]), w: 1.05, lo: 5.6, hi: 7.48, frame: 0.12, sill: true, sash: [2, 2], face: 'rough', course: 0.62, len: 1.25, bays: { 2: { w: 1.5, arch: true, sash: [3, 2] }, 3: { w: 1.5, arch: true, sash: [3, 2] } } },
    { y: [8.45, 12.3], w: 1.0, lo: 9.14, hi: 11.4, frame: 0.15, sill: true, sash: [2, 3], face: 'rough', course: 0.62, len: 1.25, bays: { 0: pair, 1: null, 2: pair } },
    { y: [12.3, 16.35], w: 1.0, lo: 13.3, hi: 15.45, frame: 0.15, sill: true, sash: [2, 3], bays: { 0: pair, 1: null, 2: pair } },
    { y: [16.35, 20.45], w: 1.0, lo: 17.25, hi: 19.36, frame: 0.15, sill: true, sash: [2, 3], bays: { 0: pair, 1: null, 2: pair } },
    { y: [20.45, 24.7], at: shares(L21, TOP21), w: 1.0, lo: 21.3, hi: 22.98, frame: 0.1, sill: false, sash: [2, 2] },
  ],
  members: [
    ...[0, 2].flatMap((line): FrontMember[] => [{ is: 'belt', line, y: [4.9, 5.12], d: 0.16, m: YOLKT }, { is: 'belt', line, y: [8.25, 8.65], d: 0.2, m: YOLKT }, { is: 'belt', line, y: [12.1, 12.32], d: 0.16, m: YOLKT }, { is: 'belt', line, y: [13.08, 13.26], d: 0.12, m: YOLKT }, { is: 'belt', line, y: [20.3, 20.52], d: 0.16, m: YOLKT }, { is: 'belt', line, y: [20.52, 20.78], d: 0.36, m: YOLKT }, { is: 'cornice', line, y: [24.3, 24.7], d: 0.42, under: 'none', m: YOLKT, roof: 'metal#7f8890' }]),
    { is: 'piece', name: 'rotenturmMullions21', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmBay21', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmStucco21', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmHoods21', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmStrips21', line: 0, at: -1, y: 0 },
    { is: 'piece', name: 'rotenturmTower21', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmTower21B', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmRoof21', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmRoof21B', line: 2, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmGable21', line: 2, at: -1, y: 0 },
    { is: 'piece', name: 'rotenturmBalcony21', line: 2, at: 1, y: 8.95 }, { is: 'piece', name: 'rotenturmGate21', line: 0, at: 2, y: 0 }, { is: 'piece', name: 'rotenturmShops21', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmShops21C', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'rotenturmShops21B', line: 2, at: -1, y: 0 },
    { is: 'sign', line: 0, at: k21(22.0), y: 5.75, z: 0.1, sign: { w: 1.25, h: 0.75, s: ['KIANG'], m: '#a8262b', ink: '#ece8e0', fill: 0.72 } },
  ],
};
pieces.rotenturmMullions21 = mullions([3.44, 16.6].flatMap((x): Array<[number, number, number]> => [[x, 9.14, 11.4], [x, 13.3, 15.45], [x, 17.25, 19.36]]), 0.3, YOLK, '#e0d2a8');
pieces.rotenturmBay21 = ravenBay(9.82, 3.4, 1.0, [[9.3, 11.4], [13.47, 15.47], [17.47, 19.31]]);
pieces.rotenturmStucco21 = ravenStucco(P21, [6.55, 13.3, 19.85]); pieces.rotenturmHoods21 = ravenHoods([[3.44, 1.08], [16.6, 1.08]]);
pieces.rotenturmStrips21 = (p) => { p.courses(YOLKT, 0, 0.62, 13.3, 20.2, 0, 0.055, 0.42, [], 0, 0.06); p.courses(YOLKT, 21.0, 22.5, 13.3, 20.2, 0, 0.055, 0.42, [], 0, 0.06); p.courses(YOLK, 21.0, 22.5, 20.9, 24.2, 0, 0.03, 0.56, [], 0, 0.04); };
pieces.rotenturmTower21 = ravenTower(24.3, -0.95, 2.0, [-16 * rad, 40 * rad, 96 * rad], -1.08, 2.36); pieces.rotenturmTower21B = ravenTower(12.1, -1.05, 1.9, [-16 * rad, 40 * rad, 96 * rad], -1.02, 2.3);
pieces.rotenturmRoof21 = (p, at) => { ravenSlope(0, 24.5, -0.6, 23.7, 1.9, [3.0, 9.9, 16.7], [6.5, 20.5])(p, at); ravenDeck(p, at); }; pieces.rotenturmRoof21B = ravenSlope(0, 12.4, 0.98, 12.9, 1.9, [], [0, 0]);
pieces.rotenturmGable21 = ravenGable(6.25, 4.6, 24.7); pieces.rotenturmBalcony21 = ravenBalcony(2.7, 1.0); pieces.rotenturmGate21 = ravenGate(0.95, 3.1, 4.95);
pieces.rotenturmShops21 = shops([
  { x: [0.3, 7.0], kind: 'shoes', board: '#d9d8d2', frame: 'sash#5b5d60', s: 'BAREFOOT', ink: '#34373c', door: 3.6, h: 0.42, band: [3.25, 4.5] },
  { x: [7.3, 14.7], kind: 'books', board: '#2b4f9e', frame: 'sash#33476f', s: 'COMICS', ink: '#d9b23a', door: 11.0, h: 0.82, band: [3.25, 4.6] },
  { x: [18.4, 24.65], kind: 'sweets', board: '#252526', frame: 'sash#5a5c5e', s: 'BÄRENLAND', ink: '#e6e4dd', under: 'Ihr Fruchtgummi-Paradies', door: 20.6, at: 21.6, h: 0.42, band: [2.75, 3.95], head: 2.75 },
], 7);
pieces.rotenturmShops21C = shops([{ x: [0.02, 0.96], kind: 'sweets', board: '#252526', frame: 'sash#5a5c5e', band: [2.75, 3.95], head: 2.75 }], 8);
pieces.rotenturmShops21B = shops([
  { x: [0.05, 3.9], kind: 'sweets', board: '#252526', frame: 'sash#5a5c5e', s: 'BÄRENLAND', ink: '#e6e4dd', under: 'Ihr Fruchtgummi-Paradies', h: 0.42, band: [2.75, 3.95], head: 2.75 },
  { x: [4.3, 12.2], kind: 'restaurant', board: '#7d7f83', frame: 'sash#2f3133', s: 'KIANG', ink: '#a8262b', door: 8.6, at: 10.4, h: 0.4 },
], 9);

export const fronts: FrontPlan[] = [R1, R5, R11, R13, R6, R8, west(18.9), R14, R19, R21];

export { pieces };

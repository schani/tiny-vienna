import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import { cases, diamonds, dress6, figlArch, flatArcade, hofBack, hofFront, madonna, mullions, passage, ringBand, taverns, zeltGround, zeltStucco } from './lugeckPieces';

/** Lugeck and the beginnings of Wollzeile and Bäckerstraße, house by house after photographs; how the plans are written: ../README.md */
export const pieces: Pieces = {};
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);

// ---------------------------------------------------------------- Regensburger Hof, Lugeck 4
/** its two long sides with the short pieces beside the towers: no photograph shows them whole */
const SIDES = [0, 1, 5, 6];
const HOF: FrontPlan = {
  house: 'w109296057', photos: ['pmx:d5c6b5f3-9e7f-4f3c-a1b8-013c1d971d51', 'commons:Lugeck.jpg', 'commons:Lugeck 2.jpg', 'commons:Regensburger Hof from above.jpg', 'commons:Wien 01 Lugeck a.jpg'],
  shop: -1, open: true, bare: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 25, 26, 27, 28, 29, 30, 31], top: 25.3, clear: 24, wall: '#d9d6d0', trim: '#dedbd5', rough: '#d3d0ca', sashes: 'sash#4a2f27',
  lines: [
    { edges: [11], n: 7, pad: [1.7, 1.7] }, { edges: [10], n: 1, pad: [1.6, 1.9] }, { edges: [9, 8, 7, 6, 5, 4, 3], at: [], out: [[-1, 0, -0.9]] },
    { edges: [2, 1, 0], at: [3.3 / 13.26, 9.94 / 13.26], out: [[-1, 2, -1.2]], rows: { 0: null, 1: null } },
    { edges: [31, 30, 29, 28, 27, 26, 25], at: [], out: [[-1, 0, -0.9]] }, { edges: [24], n: 1, pad: [1.9, 1.6] }, { edges: [23], n: 7, pad: [1.7, 1.7] },
  ],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [-0.9, 4.4], at: [], lines: SIDES },
    { y: [4.4, 8.2], w: 1.35, lo: 4.9, hi: 7.0, arch: true, frame: 0, sill: false, face: 'joints', course: 0.72, len: 40, lines: SIDES },
    { y: [8.2, 11.95], w: 1.05, lo: 9.1, hi: 11.0, frame: 0.1, sill: true, lines: SIDES },
    { y: [11.95, 15.75], w: 1.05, lo: 13.2, hi: 15.2, frame: 0.1, sill: true, lines: SIDES },
    { y: [15.75, 20], w: 1.05, lo: 17.0, hi: 19.1, frame: 0.12, sill: true, head: 'segment', frieze: 0.2, rise: 0.35, out: 0.28, apron: 'panel', lines: SIDES },
    { y: [20, 25.3], w: 1.05, lo: 20.7, hi: 22.5, frame: 0.1, sill: true, lines: SIDES },
  ],
  members: [
    { is: 'piece', name: 'lugeckHof', line: 3, at: -1, y: 0 },
    ...SIDES.flatMap((line): FrontMember[] => [{ is: 'belt', line, y: [11.75, 12.15], d: 0.26 }, { is: 'belt', line, y: [12.88, 13.04], d: 0.14 }, { is: 'cornice', line, y: [23.2, 24.5], d: 0.75, under: 'none', roof: 'metal#868e95' }]),
    { is: 'awning', line: 3, at: [0, 1], w: 3.0, y: 7.45, z: -0.2, awning: { m: '#9ea263', d: 1.5, drop: 0.95, valance: 0.24 } },
  ],
};
pieces.lugeckHof = (p, at) => { hofFront(p, at); hofBack(p, at); };


// ---------------------------------------------------------------- Lugeck 6
const L6 = 18.34, X6 = [2.55, 6.0, 9.1, 12.25, 15.6], MILK = '#dcdbd7', MILKT = '#e0dfdb', BLACK = 'sash#2f3336';
/** the outer windows are pairs under one hood */
const pairs = (o: Partial<FrontRow>): FrontRow['bays'] => ({ 0: { w: 2.45, parts: 2, post: 0.3, ...o }, 4: { w: 2.45, parts: 2, post: 0.3, ...o } });
const N6: FrontPlan = {
  house: 'r2341342', photos: ['commons:Lugeck 6.jpg', 'commons:Lugeck 2.jpg'],
  shop: -1, open: true, bare: [4], top: 21.8, wall: MILK, trim: MILKT, rough: '#d6d5d1', sashes: BLACK,
  lines: [{ edges: [4], at: shares(L6, X6) }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [5.62, 9.6], w: 1.25, lo: 6.3, hi: 8.55, frame: 0.17, sill: false, head: 'slab', frieze: 0.12, out: 0.22, sash: [2, 2], face: 'joints', course: 0.4, len: 1.1, bays: pairs({ posts: 'pilasters', frame: 0.24, frieze: 0.3, sill: false }) },
    { y: [9.6, 13.72], w: 1.25, lo: 10.3, hi: 12.2, frame: 0.17, sill: true, head: 'slab', frieze: 0.1, out: 0.22, sash: [2, 2], face: 'joints', course: 0.4, len: 1.1, bays: pairs({ posts: 'pilasters', frame: 0.24, frieze: 0.3, sill: true, apron: 'carved' }) },
    { y: [13.72, 17.0], w: 1.25, lo: 13.98, hi: 15.75, frame: 0.15, sill: false, head: 'slab', frieze: 0, out: 0.18, sash: [2, 2], face: 'joints', course: 0.4, len: 1.1, bays: pairs({ frieze: 0.22, sill: false, sash: [4, 2] }) },
    { y: [17.0, 21.8], w: 1.2, lo: 17.4, hi: 18.95, frame: 0.14, sill: true, sash: [2, 2], face: 'joints', course: 0.4, len: 1.1, bays: pairs({ sill: true, sash: [4, 2] }) },
  ],
  members: [
    { is: 'piece', name: 'lugeckGround6', at: -1, y: 0 }, { is: 'piece', name: 'lugeckDress6', at: -1, y: 0 },
    { is: 'belt', y: [4.98, 5.1], d: 0.1 }, { is: 'belt', y: [5.42, 5.62], d: 0.22 }, { is: 'belt', y: [6.14, 6.3], d: 0.16 }, { is: 'belt', y: [13.72, 13.95], d: 0.2 },
    { is: 'panel', at: [1, 2, 3], w: 1.5, y: [5.7, 6.08], d: 0.05 }, { is: 'frieze', y: [5.72, 6.08], over: [spot(shares(L6, X6), 1.25 / L6), spot(shares(L6, X6), 3.85 / L6)], motif: 'tendril' }, { is: 'frieze', y: [5.72, 6.08], over: [spot(shares(L6, X6), 14.3 / L6), spot(shares(L6, X6), 16.9 / L6)], motif: 'tendril' },
    { is: 'belt', y: [20.42, 20.68], d: 0.14, teeth: true }, { is: 'cornice', y: [20.68, 21.8], d: 0.78, under: 'corbels', step: 0.46, roof: 'metal#8b949b' },
    { is: 'awning', over: [spot(shares(L6, X6), 13.75 / L6), spot(shares(L6, X6), 18.2 / L6)], y: 4.35, awning: { m: '#dedad0', d: 3.0, drop: 1.25, valance: 0.42, cut: 'scallops', s: 'RESTAURANT GUTENBERG', ink: '#3b3a37' } },
  ],
};
const G6: Array<[number, number, number]> = [[2.5, 2.1, 4.75], [6.05, 2.1, 4.75], [9.3, 2.3, 4.85], [12.45, 2.1, 4.75], [15.85, 2.1, 4.75]];
pieces.lugeckGround6 = (p, at) => {
  flatArcade(0, L6, 5.62, G6, 3.6, MILK, MILKT)(p, at); passage(9.3, 2.3, 4.85, 9, '#cfcdc7')(p, at);
  taverns([[2.5, 2.1, 4.75, false], [6.05, 2.1, 4.75, true]], [1.4, 7.1], 0.2)(p, at); taverns([[12.45, 2.1, 4.75, true], [15.85, 2.1, 4.75, false]], [11.4, 16.9], 0.7)(p, at);
  cases([[4.25, 2.6, 0.36, 0.8], [10.95, 1.2, 0.42, 1.9], [14.15, 2.7, 0.55, 0.42]], 'metal#26282a', '#3d3f3e')(p, at);
};
pieces.lugeckDress6 = (p, at) => { dress6(L6, X6, MILKT, '#c9c8c3')(p, at); mullions([2.55, 15.6].flatMap((x): Array<[number, number, number]> => [[x, 13.98, 15.75], [x, 17.4, 18.95]]), 0.36, MILK, MILKT)(p, at); };

// ---------------------------------------------------------------- Lugeck 3, the white house at the corner of Köllnerhofgasse
const L3 = 14.51, S3 = 33.1, CHALK = '#dedddb', CHALKT = '#e2e1de', PALE = 'sash#e8e7e2';
const N3: FrontPlan = {
  house: 'w109302529', photos: ['commons:Gutenberg-Denkmal Lugeck Wien 1.JPG', 'commons:Lugeck.jpg', 'commons:Die Köllnerhofgasse zwischen Lugeck und Fleischmarkt in der Wiener Innenstadt - panoramio.jpg'],
  shop: 4.35, top: 19.8, base: '#d6d4cf', wall: CHALK, trim: CHALKT, sashes: PALE,
  lines: [{ edges: [5], at: shares(L3, [2.55, 5.75, 9.1, 12.5]) }, { edges: [4], n: 11, pad: [1.6, 1.6] }],
  rows: [
    { y: [4.35, 9.0], w: 1.25, lo: 5.5, hi: 7.8, frame: 0.16, sill: true, apron: 'panel', head: 'slab', frieze: 0.32, out: 0.36, sash: [2, 3] },
    { y: [9.0, 12.3], w: 1.25, lo: 9.8, hi: 11.9, frame: 0.16, sill: true, apron: 'panel', sash: [2, 3] },
    { y: [12.3, 16.6], w: 1.2, lo: 13.75, hi: 15.5, frame: 0.16, sill: true, head: 'slab', frieze: 0.2, out: 0.32, sash: [2, 2] },
    { y: [16.6, 19.8], w: 1.15, lo: 17.2, hi: 18.45, frame: 0.16, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.35, 4.62], d: 0.16 }, { is: 'belt', y: [12.3, 12.62], d: 0.26 }, { is: 'cornice', y: [18.95, 19.8], d: 0.62, under: 'none', roof: 'metal#6d6f6e' }],
};

// ---------------------------------------------------------------- Lugeck 5, the brown house of the Figlmüller
const L5 = 10.14, X5 = [1.35, 3.8, 6.3, 8.8], BROWN = '#6d5a4b', BROWNT = '#64524a';
const N5: FrontPlan = {
  house: 'w175222082', photos: ['commons:Wien-Innenstadt, das Zeltschneiderisches Haus.JPG', 'commons:Wien Innere Stadt Bäckerstraße 2 939.jpg', 'commons:Wiener Wirtshaus - Zum Figlmüller - panoramio.jpg', 'commons:Lugeck 6.jpg'],
  shop: -1, open: true, top: 19.55, bare: [0, [1, 0, 1.05]], wall: BROWN, trim: BROWNT, rough: '#584b41', sashes: 'sash#e4e2db',
  lines: [{ edges: [0, 1], at: shares(L5, X5) }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.95, 8.05], w: 1.15, lo: 5.65, hi: 7.6, frame: 0, sill: true, sash: [2, 2], face: 'bands', course: 0.46, deep: 0.05, wall: '#5d5046', rough: '#574a41' },
    { y: [8.05, 12.1], w: 1.15, lo: 9.35, hi: 11.1, frame: 0.17, sill: false, head: 'gable', frieze: 0.18, rise: 0.42, out: 0.32, carved: true, sash: [2, 2] },
    { y: [12.1, 15.4], w: 1.15, lo: 12.75, hi: 14.4, frame: 0.17, sill: true, head: 'slab', frieze: 0.16, out: 0.28, sash: [2, 2] },
    { y: [15.4, 19.55], w: 1.1, lo: 16.05, hi: 17.5, frame: 0.17, sill: true, sash: [2, 2] },
  ],
  members: [
    { is: 'piece', name: 'lugeckArch5', at: spot(shares(L5, X5), 1.6 / L5), y: 0 }, { is: 'piece', name: 'lugeckWall5', at: -1, y: 0 }, { is: 'piece', name: 'lugeckRings5', at: -1, y: 0 },
    { is: 'belt', y: [4.8, 5.0], d: 0.2 }, { is: 'belt', y: [15.3, 15.5], d: 0.12 }, { is: 'cornice', y: [18.3, 19.55], d: 0.8, under: 'corbels', step: 0.62, roof: 'tile#7c5546' },
    { is: 'sign', at: spot(shares(L5, X5), 0.3 / L5), y: 8.75, z: 0.34, sign: { w: 2.2, h: 1.15, gap: 0.1, s: ['FIGL-', 'MÜLLER'], m: '#1f5a3c', ink: '#e6e6de', fill: 0.62 } },
    { is: 'sign', at: spot(shares(L5, X5), 0.18 / L5), y: 5.35, z: 0.1, sign: { w: 1.6, h: 0.78, gap: 0.3, s: ['Figlmüller', 'Das berühmteste Schnitzel Wiens'], m: '#1f3b30', ink: '#e2dcc4', rim: true, fill: 0.8 } },
  ],
};
pieces.lugeckArch5 = figlArch;
pieces.lugeckWall5 = (p) => { const [a, b, r] = [0, L5, 1.12], x = 1.6, m = '#5d5046', n = 10; p.flat(m, a, x - r, 0, 4.95, 0); p.flat(m, x + r, b, 0, 4.95, 0); for (let i = 0; i < n; i++) { const [s, t] = [Math.cos(Math.PI * (1 - i / n)), Math.cos(Math.PI * (1 - (i + 1) / n))], y = (c: number): number => 3.05 + r * Math.sqrt(Math.max(0, 1 - c * c)); p.quad(m, [x + s * r, y(s), 0], [x + t * r, y(t), 0], [x + t * r, 4.95, 0], [x + s * r, 4.95, 0]); } };
pieces.lugeckRings5 = ringBand(0, L5, 8.45, '#665448', X5);

// ---------------------------------------------------------------- Bäckerstraße 2, Zeltschneiderisches Haus
const LZ = 24.18, XZ: Array<[number, number]> = [[1.95, 2.8], [6.1, 2.8], [10.3, 2.8], [14.6, 2.8], [19.0, 1.2], [22.15, 1.2]];
const two = { w: 2.75, sash: [4, 3] as [number, number] }, four = (o: Partial<FrontRow> = {}): FrontRow['bays'] => ({ 0: { ...two, ...o }, 1: { ...two, ...o }, 2: { ...two, ...o }, 3: { ...two, ...o } });
const ZELT: FrontPlan = {
  house: 'r2341343', photos: ['commons:Wien Innere Stadt Bäckerstraße 2 939.jpg', 'commons:Wien-Innenstadt, das Zeltschneiderisches Haus.JPG', 'commons:Bäckerstrasse 2.jpg'],
  shop: -1, open: true, bare: [9], top: 15.5, wall: '#d3cfc4', trim: '#c8bc9f', sashes: 'sash#a59d8e',
  lines: [{ edges: [9], at: shares(LZ, XZ.map(([x]) => x)) }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.2, 7.85], w: 1.2, lo: 4.6, hi: 6.6, frame: 0.17, sill: true, head: 'slab', frieze: 0, out: 0.24, sash: [2, 3], bays: four() },
    { y: [7.85, 11.75], w: 1.2, lo: 8.5, hi: 10.25, frame: 0.17, sill: true, apron: 'panel', head: 'slab', frieze: 0, out: 0.24, sash: [2, 3], bays: four() },
    { y: [11.75, 15.5], w: 1.2, lo: 12.35, hi: 13.85, frame: 0.15, sill: true, sash: [2, 3], bays: four() },
  ],
  members: [
    { is: 'piece', name: 'lugeckZeltGround', at: -1, y: 0 }, { is: 'piece', name: 'lugeckZeltStucco', at: -1, y: 0 }, { is: 'piece', name: 'lugeckZeltBlocks', at: -1, y: 0 }, { is: 'piece', name: 'lugeckMadonna', at: spot(shares(LZ, XZ.map(([x]) => x)), 20.6 / LZ), y: 5.6 },
    { is: 'belt', y: [7.78, 7.92], d: 0.05 }, { is: 'belt', y: [12.18, 12.26], d: 0.05 }, { is: 'belt', y: [14.02, 14.1], d: 0.06 },
    { is: 'sign', at: spot(shares(LZ, XZ.map(([x]) => x)), 9.0 / LZ), y: 3.65, sign: { w: 0.95, h: 1.0, gap: 0.25, s: ['Weinorgel'], m: '#5a1f28', ink: '#e6ddc8', fill: 0.85 } },
  ],
};
pieces.lugeckZeltGround = zeltGround(LZ, 4.2); pieces.lugeckZeltStucco = (p, at) => { zeltStucco(XZ.map(([x, w]) => [x, w / 2]), LZ)(p, at); mullions(XZ.slice(0, 4).flatMap(([x]): Array<[number, number, number]> => [[x, 4.6, 6.6], [x, 8.5, 10.25], [x, 12.35, 13.85]]), 0.26, '#c8bc9f', '#cbbfa3')(p, at); }; pieces.lugeckMadonna = madonna;
pieces.lugeckZeltBlocks = diamonds([[0, 0.5], [LZ - 0.6, LZ]], 0.6, 14.0, '#c9c2b2', '#a89c84');

export const fronts: FrontPlan[] = [HOF, N6, N3, N5, ZELT];

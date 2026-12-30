import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import { all, ground, type Draw, type Hole, lantern } from './laneKit';
import { banded, bracketPairs, cases, diamonds, dress6, figlArch, figlGround, flatArcade, flatCourses, hofBack, hofFront, madonna, mezzanine, mullions, passage, ringBand, stoneBow, taverns, vaseGate, watchSign, zeltGround, zeltStucco } from './lugeckPieces';

/** Lugeck and the beginnings of Wollzeile and Bäckerstraße, house by house after photographs; how the plans are written: ../README.md */
export const pieces: Pieces = {};
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);

// ---------------------------------------------------------------- Regensburger Hof, Lugeck 4
/** its two long sides with the short pieces beside the towers: no photograph shows them whole, one the ground floor on Bäckerstraße */
const SIDES = [0, 1, 5, 6];
const HOF: FrontPlan = {
  house: 'w109296057', photos: ['pmx:d5c6b5f3-9e7f-4f3c-a1b8-013c1d971d51', 'commons:Lugeck.jpg', 'commons:Lugeck 2.jpg', 'commons:Regensburger Hof from above.jpg', 'commons:Wien 01 Lugeck a.jpg'],
  shop: -1, open: true, bare: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 23, 24, 25, 26, 27, 28, 29, 30, 31], top: 25.3, clear: 24, wall: '#d9d6d0', trim: '#dedbd5', rough: '#d3d0ca', sashes: 'sash#4a2f27',
  lines: [
    { edges: [11], n: 7, pad: [1.7, 1.7] }, { edges: [10], n: 1, pad: [1.6, 1.9] }, { edges: [9, 8, 7, 6, 5, 4, 3], at: [] },
    { edges: [2, 1, 0], at: [3.3 / 13.26, 9.94 / 13.26], out: [[-1, 2, -1.2]], rows: { 0: null, 1: null } },
    { edges: [31, 30, 29, 28, 27, 26, 25], at: [] }, { edges: [24], n: 1, pad: [1.9, 1.6] }, { edges: [23], n: 7, pad: [1.7, 1.7] },
  ],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.4, 8.2], w: 1.35, lo: 4.9, hi: 7.0, arch: true, frame: 0, sill: false, face: 'joints', course: 0.72, len: 40, lines: SIDES },
    { y: [8.2, 11.95], w: 1.05, lo: 9.1, hi: 11.0, frame: 0.1, sill: true, lines: SIDES },
    { y: [11.95, 15.75], w: 1.05, lo: 13.2, hi: 15.2, frame: 0.1, sill: true, lines: SIDES },
    { y: [15.75, 20], w: 1.05, lo: 17.0, hi: 19.1, frame: 0.12, sill: true, head: 'segment', frieze: 0.2, rise: 0.35, out: 0.28, apron: 'panel', lines: SIDES },
    { y: [20, 25.3], w: 1.05, lo: 20.7, hi: 22.5, frame: 0.1, sill: true, lines: SIDES },
  ],
  members: [
    { is: 'piece', name: 'lugeckHof', line: 3, at: -1, y: 0 }, ...SIDES.map((line, i): FrontMember => ({ is: 'piece', name: `lugeckHofSide${i}`, line, at: -1, y: 0 })),
    { is: 'sign', line: 6, at: 6, y: 3.5, sign: { w: 1.0, h: 0.62, s: ['AFTERWORK', 'HAIRCUT'], m: '#d9d8d4', ink: '#26262a' } },
    ...SIDES.flatMap((line): FrontMember[] => [{ is: 'belt', line, y: [11.75, 12.15], d: 0.26 }, { is: 'belt', line, y: [12.88, 13.04], d: 0.14 }, { is: 'cornice', line, y: [23.2, 24.5], d: 0.75, under: 'none', roof: 'metal#868e95' }]),
    { is: 'awning', line: 3, at: [0, 1], w: 3.0, y: 7.45, z: -0.2, awning: { m: '#9ea263', d: 1.5, drop: 0.95, valance: 0.24 } },
  ],
};
/** ground floor of the long sides: white piers on granite feet, deep openings in dark wood between them, slats over the panes, a tablet in an oval; seen on Bäckerstraße, drawn alike on Sonnenfelsgasse */
const hofSide = (long: number, xs: number[], kinds: Hole['kind'][], oval?: number): Draw => all(
  ground(long, 4.4, xs.map((x, i): Hole => kinds[i] ? { x, w: 1.75, lo: i % 3 === 1 ? 0.12 : 0.4, hi: 3.2, is: 'shop', kind: kinds[i], enter: i % 3 === 1, m: 'sash#4a2f27', deep: 0.42 } : { x, w: 1.5, hi: 3.2, is: 'door', leaves: 2, m: 'sash#4a2f27', deep: 0.42, fan: 2.45 }), { wall: '#d9d6d0', foot: 0.12, footM: '#a8a49c', footD: 0.03 }),
  (p) => {
    xs.forEach((x) => { p.box('#3b2a25', x - 0.88, x + 0.88, 3.2, 3.95, 0, 0.02); p.detail(0.05, () => { for (let k = 0; k < 7; k++) p.box('#33241f', x - 0.82, x + 0.82, 3.27 + k * 0.095, 3.31 + k * 0.095, 0.02, 0.05, true); }); p.box('#dedbd5', x - 0.98, x + 0.98, 3.95, 4.08, 0, 0.16, true); });
    const cuts = [0, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), long];
    cuts.forEach((c, i) => {
      const [a, b] = [i ? c - 0.42 : 0, i < cuts.length - 1 ? c + 0.42 : long], [u, v] = i === 0 ? [0, Math.max(0.3, xs[0] - 1.0)] : i === cuts.length - 1 ? [Math.min(long - 0.3, xs[xs.length - 1] + 1.0), long] : [a, b];
      p.box('#a8a49c', u - (i ? 0.05 : 0), v + (i < cuts.length - 1 ? 0.05 : 0), 0, 0.62, 0, 0.24, true); p.box('#dedbd5', u, v, 0.62, 1.75, 0, 0.2); p.prism('#dedbd5', [[u, 1.75], [v, 1.75], [v, 1.95], [u, 1.95]], 0, 0.14); p.box('#dedbd5', u, v, 1.95, 3.7, 0, 0.11); p.box('#dedbd5', u - (i ? 0.05 : 0), v + (i < cuts.length - 1 ? 0.05 : 0), 3.7, 3.9, 0, 0.17, true);
      if (i % 3 === 1) lantern(2.95, 0.55, 0.45)(p, { x0: (u + v) / 2 } as Parameters<Draw>[1]);
    });
    if (oval !== undefined) p.curve(() => { for (const [r, m, d] of [[1.12, '#dedbd5', 0.17], [1, '#b7a493', 0.18]] as Array<[number, string, number]>) { const o = Array.from({ length: 18 }, (_, k): [number, number] => [oval + Math.cos((k / 18) * Math.PI * 2) * 0.3 * r, 2.85 + Math.sin((k / 18) * Math.PI * 2) * 0.55 * r]); p.prism(m, o, 0.1, d); } });
  },
);
const HX = (long: number): number[] => Array.from({ length: 7 }, (_, i) => 1.7 + (i * (long - 3.4)) / 6);
pieces.lugeckHofSide0 = hofSide(21.82, HX(21.82), ['gift', 'books', 'gift', undefined, 'art', 'art', 'restaurant']); pieces.lugeckHofSide1 = hofSide(3.88, [1.94], ['restaurant']);
pieces.lugeckHofSide2 = hofSide(4.08, [2.04], ['restaurant']); pieces.lugeckHofSide3 = hofSide(21.53, HX(21.53), ['restaurant', 'restaurant', 'bar', 'generic', undefined, 'hair', 'hair'], HX(21.53)[4] + 1.52);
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
pieces.lugeckWall5 = figlGround(L5, 4.92, 1.6);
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

// ---------------------------------------------------------------- Köllnerhofgasse 2, the ochre house opposite; its twin is Lugeck 3
const LK = 14.3, OCHRE = '#cbbd9c', OCHRET = '#c2b18a';
const K2: FrontPlan = {
  house: 'w109138044', photos: ['pmx:70738618-5a33-4ba2-b396-66a49cce0f5c', 'commons:Die Köllnerhofgasse zwischen Lugeck und Fleischmarkt in der Wiener Innenstadt - panoramio.jpg'],
  shop: 4.7, top: 20.4, base: '#c4b592', wall: OCHRE, trim: OCHRET, sashes: PALE,
  lines: [{ edges: [10], n: 10, pad: [1.7, 2.9] }, { edges: [11], at: shares(LK, [2.2, 5.35, 8.55, 11.8]) }],
  rows: [
    { y: [4.7, 9.05], w: 1.2, lo: 5.85, hi: 7.95, frame: 0.13, sill: true, apron: 'panel', head: 'slab', frieze: 0.32, out: 0.36, sash: [2, 3] },
    { y: [9.05, 12.6], w: 1.2, lo: 9.8, hi: 11.85, frame: 0.13, sill: true, apron: 'panel', sash: [2, 3] },
    { y: [12.6, 16.95], w: 1.15, lo: 14.0, hi: 15.8, frame: 0.13, sill: true, head: 'slab', frieze: 0.2, out: 0.32, sash: [2, 2] },
    { y: [16.95, 20.4], w: 1.1, lo: 17.55, hi: 18.95, frame: 0.13, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'belt', y: [4.7, 4.98], d: 0.18 }, { is: 'belt', y: [12.6, 12.95], d: 0.28 }, { is: 'cornice', y: [19.5, 20.4], d: 0.6, under: 'none', roof: 'tile#7d4a3a' }],
};

// ---------------------------------------------------------------- Bäckerstraße 3
const LB = 21.8, XB = [1.5, 4.8, 7.55, 10.9, 14.25, 17.0, 20.3], CREAM = '#d5cfc3', YOLK = '#c2a062', STONE = '#b3a89c';
const LB2 = 23.65, XB2 = [1.7, 4.55, 7.45, 10.35, 13.3, 16.2, 19.1, 21.95];
const swung: Partial<FrontRow> = { head: 'swung', frieze: 0.42, rise: 0.62, out: 0.34 };
const B3: FrontPlan = {
  house: 'r1549888', photos: ['commons:Bäckerstraße 3.jpg'],
  shop: -1, open: true, bare: [0, 8, 14], top: 17.7, wall: CREAM, trim: YOLK, sashes: 'sash#3a2822',
  // on Sonnenfelsgasse and round its corner no photograph: the same storeys without the swung hoods
  lines: [{ edges: [8], at: shares(LB, XB) }, { edges: [14], at: shares(LB2, XB2), rows: { 1: { bays: {} }, 2: { bays: {} } } }, { edges: [0], at: [0.5], rows: { 1: { bays: {} }, 2: { bays: {} } } }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.55, 9.95], w: 1.4, lo: 5.6, hi: 8.25, frame: 0.2, sill: true, apron: 'panel', head: 'slab', frieze: 0.42, out: 0.3, sash: [2, 4], bays: { 2: swung, 3: { ...swung, lo: 4.98, sill: false, rise: 0.75 }, 4: swung } },
    { y: [9.95, 13.75], w: 1.4, lo: 10.4, hi: 12.3, frame: 0.2, sill: true, head: 'slab', frieze: 0.28, out: 0.3, sash: [2, 3], bays: { 2: { head: 'segment', rise: 0.42 }, 3: { head: 'gable', rise: 0.45 }, 4: { head: 'segment', rise: 0.42 } } },
    { y: [13.75, 17.7], w: 1.4, lo: 14.05, hi: 15.75, frame: 0.18, sill: true, sash: [2, 3] },
  ],
  members: [
    { is: 'piece', name: 'lugeckGround3B', at: -1, y: 0 }, { is: 'piece', name: 'lugeckGate3B', at: 3, y: 0 }, { is: 'piece', name: 'lugeckStrips3B', at: -1, y: 0 },
    { is: 'belt', y: [4.4, 4.62], d: 0.16, m: STONE }, { is: 'belt', y: [15.98, 16.1], d: 0.08 }, { is: 'cornice', y: [16.25, 17.7], d: 0.75, under: 'none', roof: 'tile#5f544c' },
    { is: 'panel', at: [0, 1, 5, 6], w: 1.5, y: [13.42, 13.75], d: 0.04 }, { is: 'panel', line: 1, at: XB2.map((_, i) => i), w: 1.5, y: [13.42, 13.75], d: 0.04 },
    { is: 'piece', name: 'lugeckSide3B', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'lugeckEnd3B', line: 2, at: -1, y: 0 },
  ],
};
pieces.lugeckGround3B = flatCourses(LB, 4.45, [[1.5, 1.7, 0.85, 3.4, 'shop'], [4.4, 1.7, 0, 3.4, 'door'], [7.25, 1.75, 0.85, 3.4, 'shop'], [10.9, 3.4, 0, 3.9, 'door'], [14.4, 1.8, 0.55, 3.45, 'shop'], [17.2, 1.75, 0.55, 3.45, 'shop'], [20.2, 1.7, 0.55, 3.45, 'shop']], STONE, '#92887d');
const barred = (x: number): Hole => ({ x, w: 1.25, lo: 1.15, hi: 3.0, is: 'window', m: 'sash#3a2822', trim: 0.16, tm: STONE, td: 0.06, bars: 'bars' });
const low3B = { wall: STONE, h: 0.48, d: 0.035, gap: 0.045, from: 0.8, foot: 0.75, footM: '#92887d', footD: 0.06 };
pieces.lugeckSide3B = all(ground(LB2, 4.45, [barred(1.7), barred(4.55), barred(7.45), { x: 10.35, w: 2.5, hi: 3.45, arch: true, is: 'gate', m: 'sash#40302a', deep: 0.4, trim: 0.3, tm: '#cbc7bc', td: 0.12, key: true, ears: true }, barred(13.3), barred(16.2), { x: 19.1, w: 1.15, hi: 2.95, is: 'door', leaves: 2, fan: 2.3, m: 'sash#40302a', trim: 0.18, tm: '#cbc7bc', td: 0.07 }, barred(21.95)], low3B), lantern(3.75, 0.7, 0.6));
pieces.lugeckEnd3B = ground(2.95, 4.45, [barred(1.475)], low3B);
pieces.lugeckGate3B = vaseGate('#cbc7bc', 'sash#40302a');
pieces.lugeckStrips3B = banded([[0.1, 0.55], [2.75, 3.6], [6.05, 6.5], [15.3, 15.75], [18.2, 19.05], [21.25, 21.7]], [[4.75, 9.9], [10.0, 15.9]], 0.82, CREAM, 0.035);

// ---------------------------------------------------------------- Wollzeile 6-8, the corner of Strobelgasse
const LW = 30.1, LS = 41.5, XW = Array.from({ length: 10 }, (_, i) => 2.75 + i * 2.733), XS = [3.7, ...Array.from({ length: 9 }, (_, i) => 9.0 + i * 2.94), 37.8];
const CLOUD = '#d2d4d5', CLOUDT = '#d8dadb', between = (xs: number[]): number[] => xs.slice(1).map((x, i) => (x + xs[i]) / 2);
const W6: FrontPlan = {
  house: 'r2468793', photos: ['commons:Wollzeile 6-8.jpg', 'commons:Wollzeile Wien 2022-08-08 01.jpg', 'commons:Wien, die Straße Wollzeile.jpg'],
  shop: 3.8, top: 24.7, base: '#c8cacb', wall: CLOUD, trim: CLOUDT, rough: '#cccecf', sashes: 'sash#49302d',
  lines: [{ edges: [1], at: shares(LS, XS) }, { edges: [2], at: shares(LW, XW) }],
  rows: [
    { y: [3.8, 7.6], w: 1.12, lo: 5.02, hi: 6.7, frame: 0, sill: false, sash: [2, 2] },
    { y: [7.6, 12.3], w: 1.15, lo: 8.95, hi: 11.15, frame: 0.2, posts: 'columns', sill: false, head: 'slab', frieze: 0.32, out: 0.3, apron: 'balusters', sash: [2, 2] },
    { y: [12.3, 17.0], w: 1.15, lo: 13.25, hi: 15.35, frame: 0.2, sill: false, head: 'segment', frieze: 0.42, rise: 0.72, out: 0.42, carved: true, apron: 'balusters', sash: [2, 2], face: 'joints', course: 0.42, len: 40 },
    { y: [17.0, 20.45], w: 1.12, lo: 17.6, hi: 19.2, frame: 0.18, sill: true, head: 'slab', frieze: 0.1, out: 0.28, sash: [2, 2], face: 'joints', course: 0.42, len: 40 },
    { y: [20.45, 24.7], w: 1.0, lo: 21.3, hi: 22.5, frame: 0.12, sill: false, sash: [2, 2] },
  ],
  members: [
    ...[0, 1].flatMap((line): FrontMember[] => [
      { is: 'piece', name: `lugeckWollMezz${line}`, line, at: -1, y: 0 }, { is: 'piece', name: `lugeckWollPairs${line}`, line, at: -1, y: 0 }, { is: 'piece', name: `lugeckWollBands${line}`, line, at: -1, y: 0 },
      { is: 'cornice', line, y: [7.55, 8.55], d: 0.55, under: 'blocks', step: 0.62 }, { is: 'belt', line, y: [12.15, 12.45], d: 0.36 }, { is: 'belt', line, y: [13.02, 13.2], d: 0.16 }, { is: 'belt', line, y: [20.3, 20.62], d: 0.24, teeth: true }, { is: 'cornice', line, y: [22.85, 24.7], d: 1.0, under: 'corbels', step: 0.9, roof: 'metal#7f8a88' },
    ]),
    { is: 'piece', name: 'lugeckWollBow', line: 1, at: 1, y: 8.75 }, { is: 'piece', name: 'lugeckWollBow', line: 1, at: 8, y: 8.75 }, { is: 'piece', name: 'lugeckWollClock', line: 1, at: spot(shares(LW, XW), 0.75 / LW), y: 5.35 },
  ],
};
pieces.lugeckWollMezz0 = mezzanine(XS, [1.95, 5.45, ...between(XS.slice(1, 10)), 36.05, 39.55], 1.12, CLOUDT, CLOUD); pieces.lugeckWollMezz1 = mezzanine(XW, [1.45, ...between(XW), 28.65], 1.12, CLOUDT, CLOUD);
pieces.lugeckWollPairs0 = bracketPairs([0.6, 2.3, 5.1, 7.4, ...between(XS.slice(1, 10)), 34.1, 36.4, 39.2, 40.9], 20.75, 22.95, CLOUDT); pieces.lugeckWollPairs1 = bracketPairs([0.55, ...between(XW), 29.55], 20.75, 22.95, CLOUDT);
const floors: Array<[number, number]> = [[8.95, 12.1], [13.25, 20.25]];
pieces.lugeckWollBands0 = (p, at) => { banded([[0, 1.45], [5.95, 7.55], [33.95, 35.55], [LS - 1.45, LS]], floors, 0.36, CLOUD)(p, at); banded([[0, 1.45], [LS - 1.45, LS]], [[4.9, 7.5]], 0.62, CLOUD)(p, at); };
pieces.lugeckWollBands1 = (p, at) => { banded([[0, 1.2], [LW - 1.2, LW]], floors, 0.36, CLOUD)(p, at); banded([[0, 1.1], [LW - 1.1, LW]], [[4.9, 7.5]], 0.62, CLOUD)(p, at); };
pieces.lugeckWollBow = stoneBow(1.3, 1.05, CLOUDT); pieces.lugeckWollClock = watchSign('E. Arnold');

export const fronts: FrontPlan[] = [HOF, N6, N3, N5, ZELT, K2, B3, W6];

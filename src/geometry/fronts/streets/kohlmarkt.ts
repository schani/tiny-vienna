import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import { caryatid, scroll } from '../../heroes/palaceKit';
import { spot, type FrontMember, type FrontPlan, type Pieces } from '../plan';
import { balcony7, shop7, shop9, bays9, bolts9, circles7, dormer11, eave9, portal9, attic4, balcony6, bay3, black2, corner11, corner8, crown2, hood7, demelFoot, ground14, ground16, ground2, ground5, ground8k, ground8w, ledge16, spectacles16, pillar8, trophy8, demelArch, demelPutti, demelScrolls, dome16, dome6, drops4, eye5, foot6, gable12, gable3, gilded2, head5, leaves16, pair16, pair8, pavilion16, portal12, roof16, roof5, round3, small8, wide8, wood5 } from './kohlmarktPieces';

/**
 * The houses on Kohlmarkt, read off photographs storey by storey; see ../README.md. `photos`: files of Wikimedia Commons, `pmx:` pictures
 * of Panoramax, or paths under reference/streets; all with their authors in kohlmarkt.photos.md.
 */

/** for houses whose side walls are lines too, so that a tower of the roof model can be cut off there: storeys and mouldings only on line `k`, plain walls up to `top` beside it */
const street = (p: FrontPlan, k: number, top: number): FrontPlan => ({
  ...p,
  rows: [...p.rows.map((r) => ({ lines: [k], ...r })), { y: [p.open ? -0.9 : p.shop, top], lines: p.lines.map((_, i) => i).filter((i) => i !== k) }],
  members: p.members.map((m) => ({ line: k, ...m })),
});

// ---------------------------------------------------------------- north-west side, from the Graben up

const BLACK2 = 'sash#23262b', WHITE2 = 'sash#eceae2';
/** Kohlmarkt 2: tower of black granite, gilded front over the shop, windows over the whole width, red eaves between seated women */
const N2: FrontPlan = {
  house: 'w107954493', photos: ['commons:Vienna buildings 97.JPG', 'commons:Haus-Kohlmarkt 2-01.jpg', 'commons:Kohlmarkt 2010.jpg'],
  shop: -1, open: true, top: 28.4, clear: 29.6, wall: '#a59893', trim: '#a59893', sashes: WHITE2,
  lines: [{ edges: [8], at: [0.5] }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.2, 8.25], w: 8.0, lo: 4.35, hi: 7.3, wall: 'metal#a88f58', frame: 0, sash: [1, 0], sashes: 'metal#a88f58' },
    { y: [8.25, 11.9], w: 7.2, lo: 8.55, hi: 11.4, wall: BLACK2, frame: 0, sash: [9, 0], sill: false },
    { y: [11.9, 16.7], w: 7.2, lo: 12.75, hi: 16.05, wall: BLACK2, frame: 0, sash: [9, 0], sill: false },
    { y: [16.7, 21.1], at: [0.215, 0.5, 0.785], w: 1.95, lo: 17.25, hi: 20.2, arch: true, wall: BLACK2, frame: 0, sash: [3, 2], sill: false, bays: { 1: { w: 2.5, hi: 20.5 } } },
    { y: [21.1, 28.4], at: [0.215, 0.5, 0.785], w: 1.86, parts: 2, post: 0.32, lo: 21.95, hi: 25.3, arch: true, frame: 0, sash: [1, 0], sill: false },
  ],
  members: [
    { is: 'piece', name: 'kohlmarktGround2', at: -1, y: 0 }, { is: 'piece', name: 'kohlmarktGilded', at: -1, y: 4.2 },
    { is: 'belt', y: [11.75, 12.4], d: 0.2, m: 'metal#6a5747' },
    { is: 'piece', name: 'kohlmarktBlackArch', at: 0, y: 14.3, m: BLACK2 },
    { is: 'piece', name: 'kohlmarktRail', at: 0, y: 8.6 }, { is: 'piece', name: 'kohlmarktRail', at: 0, y: 12.8 },
    { is: 'piece', name: 'kohlmarktRails3', at: -1, y: 17.3 },
    { is: 'piece', name: 'kohlmarktCrown', at: -1, y: 21.95 },
  ],
};

/** Kohlmarkt 4: smooth and pale grey, six uneven axes, white casements; the attic storey leans back behind sharp glazed bays */
const A4 = [0.082, 0.258, 0.467, 0.667, 0.796, 0.923];
const N4: FrontPlan = {
  house: 'r1534836', photos: ['commons:Kohlmarkt 4-IMG 2879.JPG', 'commons:Kohlmarkt 4-IMG 2882.JPG', 'commons:Vienna buildings 97.JPG'],
  shop: 4.85, top: 24.6, wall: '#dcdcd8', trim: '#e2e2df', sashes: 'sash#efeeea',
  lines: [{ edges: [8], at: A4 }],
  rows: [
    { y: [4.85, 9.0], w: 1.3, lo: 5.35, hi: 7.85, frame: 0.17, sash: [2, 4] },
    { y: [9.0, 13.3], w: 1.15, lo: 9.85, hi: 11.75, frame: 0.17, head: 'slab', frieze: 0.26, out: 0.2, sash: [2, 4], apron: 'panel' },
    { y: [13.3, 18.5], w: 1.15, lo: 14.55, hi: 16.6, frame: 0.17, head: 'slab', frieze: 0.26, out: 0.2, sash: [2, 4], apron: 'panel' },
    { y: [18.5, 24.6], w: 1.15, lo: 19.7, hi: 21.35, frame: 0.17, sash: [2, 3] },
  ],
  members: [
    { is: 'belt', y: [4.7, 4.95], d: 0.1 },
    { is: 'panel', at: [0.5, 1.5, 2.5], w: 1.35, y: [5.35, 7.95], d: 0.03 }, { is: 'panel', at: [3.5, 4.5], w: 0.5, y: [5.35, 7.95], d: 0.03 },
    { is: 'belt', y: [8.75, 9.02], d: 0.16 }, { is: 'belt', y: [13.1, 13.35], d: 0.14 }, { is: 'belt', y: [18.3, 18.55], d: 0.14 },
    ...A4.flatMap((_, k): FrontMember[] => [{ is: 'piece', name: 'kohlmarktDrops', at: k, y: 9.0 + 3.13 }, { is: 'piece', name: 'kohlmarktDrops', at: k, y: 16.98 }]),
    { is: 'belt', y: [22.9, 23.1], d: 0.08 },
    { is: 'cornice', y: [23.4, 24.6], d: 0.62, under: 'none' },
    { is: 'piece', name: 'kohlmarktAttic', at: -1, y: 24.65, m: '#dedfdc' },
  ],
};

const S6 = 54.6, A6w = [3.4, 9.2, 14.1, 19.0, 23.9, 29.7, 35.6, 40.5, 45.4, 51.2].map((x) => x / S6), w6 = (x: number) => spot(A6w, x / S6);
const A6 = [2.95, 7.4, 10.8, 14.2, 18.65].map((x) => x / 21.6), k6 = (x: number) => spot(A6, x / 21.6);
/** Kohlmarkt 6: sand-coloured stone, fluted giant pilasters over wreaths, arched windows, balconies on heavy scrolls; an attic storey over the lower cornice */
const N6: FrontPlan = {
  house: 'r1484847', photos: ['commons:Vienna buildings 99.JPG', 'pmx:1b905ece-4e5f-4736-9aae-cadf55b64538', 'commons:Kohlmarkt 4-IMG 2879.JPG', 'commons:Wien - Kohlmarkt - View SW towards Hofburg.jpg'],
  shop: 4.4, top: 29.8, wall: '#d3c5b3', trim: '#d9cdbd', rough: '#cfc0ad', sashes: 'sash#e4e0d8',
  lines: [{ edges: [15, 14, 13], at: A6w }, { edges: [12], at: A6 }],
  rows: [
    { y: [4.4, 7.7], w: 1.7, lo: 4.9, hi: 7.0, frame: 0.12, face: 'rough', course: 0.46, len: 1.2, deep: 0.07, sill: false, bays: {} },
    { y: [7.7, 12.8], w: 1.35, lo: 8.95, hi: 11.8, frame: 0.18, face: 'joints', course: 0.55 },
    { y: [12.8, 19.6], w: 1.5, lo: 14.2, hi: 17.1, arch: true, frame: 0.24, head: 'slab', frieze: 0.36, out: 0.36, face: 'joints', course: 0.55, apron: 'balusters', bays: { 0: { head: 'gable', rise: 0.7, carved: true }, 2: { head: 'gable', rise: 0.7, carved: true }, 5: { head: 'gable', rise: 0.7, carved: true }, 7: { head: 'gable', rise: 0.7, carved: true }, 9: { head: 'gable', rise: 0.7, carved: true }, 4: {} } },
    { y: [19.6, 24.2], w: 1.35, lo: 20.2, hi: 22.5, frame: 0.16, face: 'joints', course: 0.55 },
    { y: [24.2, 29.8], w: 1.3, lo: 26.1, hi: 27.8, frame: 0.12, face: 'joints', course: 0.5 },
  ],
  members: [
    { is: 'belt', y: [4.3, 4.6], d: 0.16 },
    { is: 'cornice', y: [7.55, 8.35], d: 0.42, under: 'teeth' }, { is: 'belt', y: [12.55, 12.9], d: 0.24 },
    ...([[0, w6, [0.7, 6.3, 26.5, 32.9, 48.1, 53.9]], [1, k6, [0.62, 5.35, 16.25, 20.98]]] as Array<[number, (x: number) => number, number[]]>).flatMap(([line, at, xs]): FrontMember[] => [
      { is: 'pilaster', line, at: xs.map(at), w: 0.86, y: [15.6, 23.9], d: 0.24, order: 'fluted' },
      ...xs.map((x): FrontMember => ({ is: 'piece', name: 'kohlmarktFoot6', line, at: at(x), y: 12.75 })),
      { is: 'shield', line, at: xs.map(at), y: 26.9, w: 0.7, h: 1.0 },
    ]),
    { is: 'pilaster', line: 1, at: [1.5, 2.5], w: 0.42, y: [12.9, 23.9], d: 0.1, order: 'plain' }, { is: 'pilaster', line: 0, at: [1.5, 2.5, 5.5 + 1, 7.5], w: 0.42, y: [12.9, 23.9], d: 0.1, order: 'plain' },
    { is: 'shield', line: 1, at: [1.5, 2.5], y: 26.9, w: 0.8, h: 0.7 }, { is: 'shield', line: 0, at: [1.5, 2.5, 3.5, 6.5, 7.5], y: 26.9, w: 0.8, h: 0.7 },
    { is: 'piece', name: 'kohlmarktBalcony6', line: 1, at: 0, y: 8.55 }, { is: 'piece', name: 'kohlmarktBalcony6', line: 1, at: 4, y: 8.55 },
    { is: 'balcony', line: 1, at: [2], w: 3.1, y: 13.0, d: 1.15, rail: 'stone', drop: 1.35, step: 1.3 }, { is: 'balcony', line: 0, at: [7], w: 3.6, y: 13.0, d: 1.15, rail: 'stone', drop: 1.35, step: 1.6 },
    { is: 'cornice', y: [23.9, 25.45], d: 0.75, under: 'teeth' },
    { is: 'cornice', y: [28.4, 29.8], d: 0.9, under: 'blocks', step: 0.5 },
    // the two restaurants round the corner have their boards here
    { is: 'sign', line: 1, at: k6(0.75), y: 5.85, z: 0.12, sign: { w: 2.7, h: 0.78, gap: 0.3, s: ['RESTAURANT', 'LEVANTE'], m: '#22304a', ink: '#eeeae2', rim: true, fill: 0.66 } },
    { is: 'sign', line: 1, at: k6(0.75), y: 4.88, z: 0.12, sign: { w: 2.7, h: 0.72, gap: 0.3, s: ['IL TEMPO', 'CAFE·BISTRO'], m: '#e6e3da', ink: '#3b2226', rim: true, fill: 0.62 } },
    { is: 'piece', name: 'kohlmarktDome6', line: 1, at: 0, y: 29.8 }, { is: 'piece', name: 'kohlmarktDome6', line: 1, at: 4, y: 29.8 },
  ],
};

const A8 = [1.6, 4.4, 7.2, 10.0, 12.8, 16.8, 20.7, 23.8, 26.9, 30.0, 33.9].map((x) => x / 38.2), k8 = (x: number) => spot(A8, x / 38.2);
const A8w = [2.6, 6.2, 8.7, 11.2, 13.8, 16.4, 19.7, 22.4, 25.2, 28.0, 30.8, 33.9].map((x) => x / 36.6), w8 = (x: number) => spot(A8w, x / 36.6);
const PAIR = { w: 2.3, parts: 2, post: 0.34 };
/** Kohlmarkt 8 and 10, two houses with one front: glazed shops of two storeys, pairs of windows behind columns and shell balconies, gables, deep cornice on scrolls */
const N8: FrontPlan = {
  house: 'r1527364', photos: ['commons:Kohlmarkt 8-10 Gesamt.jpg', 'commons:Kohlmarkt 8-10.jpg', 'commons:Kohlmarkt 12-IMG 2662.JPG', 'pmx:1b905ece-4e5f-4736-9aae-cadf55b64538'],
  shop: -1, open: true, top: 25.0, wall: '#d8d0c4', trim: '#dfd8cd', rough: '#d8d0c4', sashes: 'sash#e9e6de',
  lines: [{ edges: [8], at: A8 }, { edges: [7], at: A8w }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.4, 6.75], lines: [0], at: [2.0, 5.6, 9.2, 12.8, 16.8, 20.9, 24.8, 28.7, 33.6].map((x) => x / 38.2), w: 2.75, lo: 4.5, hi: 6.3, frame: 0.06, trim: 'sash#1f2224', sashes: 'sash#24282a', sash: [4, 3], sill: false },
    { y: [4.4, 6.75], lines: [1], at: [3.0, 7.0, 10.9, 14.6, 19.0, 23.6, 28.2, 32.8].map((x) => x / 36.6), w: 2.9, lo: 4.5, hi: 6.3, frame: 0.06, trim: 'sash#1f2224', sashes: 'sash#24282a', sash: [2, 0], sill: false },
    { y: [6.75, 10.4], w: 1.15, lo: 7.4, hi: 9.6, frame: 0.17, face: 'joints', course: 0.4, bays: { 5: { ...PAIR, lo: 7.1, posts: 'columns', sill: false }, 10: { ...PAIR, lo: 7.1, posts: 'columns', sill: false }, 0: { lo: 7.1 }, 4: { lo: 7.1 } } },
    { y: [10.4, 14.95], w: 1.15, lo: 11.0, hi: 13.0, frame: 0.15, head: 'gable', frieze: 0.16, rise: 0.46, out: 0.34, face: 'joints', course: 0.4, apron: 'panel', bays: { 0: { head: 'segment', carved: true, lo: 10.55 }, 4: { head: 'segment', carved: true, lo: 10.55 }, 5: { ...PAIR, lo: 10.6, head: 'none', posts: 'pilasters', sill: false }, 10: { ...PAIR, lo: 10.6, head: 'none', posts: 'pilasters', sill: false } } },
    { y: [14.95, 18.5], w: 1.12, lo: 15.35, hi: 17.15, frame: 0.15, head: 'slab', frieze: 0.12, out: 0.24, face: 'joints', course: 0.4, bays: { 5: { ...PAIR, frame: 0.17 }, 10: { ...PAIR, frame: 0.17 } } },
    { y: [18.5, 25.0], w: 1.05, lo: 19.75, hi: 21.4, frame: 0.13, bays: { 5: { ...PAIR, w: 2.1 }, 10: { ...PAIR, w: 2.1 } } },
  ],
  members: [
    { is: 'belt', y: [6.45, 6.95], d: 0.3 }, { is: 'belt', y: [10.0, 10.4], d: 0.24 }, { is: 'belt', y: [14.75, 14.98], d: 0.12 },
    { is: 'balcony', over: [k8(18.95), k8(31.7)], y: 7.05, d: 0.85, rail: 'scroll', drop: 0.55, step: 3.1 },
    { is: 'balcony', at: [5], w: 4.1, y: 7.05, d: 1.25, rail: 'scroll', drop: 1.0, step: 3.5 }, { is: 'balcony', at: [10], w: 4.1, y: 7.05, d: 1.25, rail: 'scroll', drop: 1.0, step: 3.5 },
    { is: 'balcony', at: [0, 4], w: 2.5, y: 7.05, d: 1.1, rail: 'stone', drop: 1.0, step: 1.9 },
    { is: 'balcony', line: 1, over: [w8(0.6), w8(6.9)], y: 7.05, d: 1.1, rail: 'scroll', drop: 0.95, step: 5.6 },
    ...([[0, [5, 10], [0, 4]], [1, [0], []]] as Array<[number, number[], number[]]>).flatMap(([line, pairs, ones]): FrontMember[] => [
      ...pairs.flatMap((at): FrontMember[] => [{ is: 'piece', name: 'kohlmarktWide8', line, at, y: 10.5 }, { is: 'piece', name: 'kohlmarktPair8', line, at, y: 13.15 }]),
      ...ones.map((at): FrontMember => ({ is: 'piece', name: 'kohlmarktSmall8', line, at, y: 10.45 })),
    ]),
    // strips of blocks beside the pairs and at the corner, with shields
    { is: 'pilaster', at: [k8(14.7), k8(18.8), k8(31.95), k8(35.95)], w: 0.55, y: [10.45, 18.45], d: 0.12, order: 'corinthian' }, { is: 'pilaster', line: 1, at: [w8(4.6)], w: 0.55, y: [10.45, 18.45], d: 0.12, order: 'corinthian' },
    { is: 'piece', name: 'kohlmarktGround8k', line: 0, at: -1, y: 0, m: '#d2c9bc' }, { is: 'piece', name: 'kohlmarktGround8w', line: 1, at: -1, y: 0, m: '#d2c9bc' },
    // the rounded corner between two pilasters
    { is: 'piece', name: 'kohlmarktCorner8', line: 1, at: -1, y: 0 },
    ...([[0, k8(37.1)], [1, w8(1.08)]] as Pt2[]).flatMap(([line, at]): FrontMember[] => [
      { is: 'pilaster', line, at: [at], w: 0.62, y: [11.5, 18.45], d: 0.16, order: 'corinthian' }, { is: 'pilaster', line, at: [at], w: 0.62, y: [7.1, 9.95], d: 0.14, order: 'banded' }, { is: 'piece', name: 'kohlmarktTrophy8', line, at, y: 10.42 },
    ]),
    ...[0.35, 3.8, 7.4, 11, 14.8, 18.85, 22.85, 26.75, 31.0, 36.2].map((x): FrontMember => ({ is: 'piece', name: 'kohlmarktPillar8', at: k8(x), y: 6.42 })), ...[1.12, 5.0, 8.95, 12.75, 16.8, 21.3, 25.9, 30.5, 35].map((x): FrontMember => ({ is: 'piece', name: 'kohlmarktPillar8', line: 1, at: w8(x), y: 6.42 })),
    // flags of the houses' shops and firms
    { is: 'flag', at: [k8(36.6)], y: 8.3, z: 0.14, flag: { m: ['#4a3f46'], pole: 4.1, rise: 52, w: 3.3, h: 3.7, inner: 1.1, s: 'DOLCE & GABBANA', ink: '#d9d4cf', size: 0.34 } },
    ...[30.6, 24.9, 18.9].map((x): FrontMember => ({ is: 'flag', at: [k8(x)], y: 8.6, z: 0.1, flag: { m: ['#d3d1dc'], pole: 3.7, rise: 50, w: 2.9, h: 3.2, inner: 1.0, s: 'BDO', ink: '#27346e', way: 'level', size: 0.42 } })),
    { is: 'pilaster', line: 1, at: [w8(18.05)], w: 0.3, y: [7.0, 22.4], d: 0.05, order: 'plain' }, { is: 'pilaster', at: [k8(14.72)], w: 0.3, y: [18.6, 22.4], d: 0.05, order: 'plain' },
    { is: 'cornice', y: [18.4, 19.3], d: 0.36, under: 'teeth' },
    { is: 'frieze', y: [21.75, 22.25], motif: 'panels', step: 1.4 },
    { is: 'cornice', y: [22.45, 25.0], d: 1.05, under: 'corbels', step: 0.78 }, { is: 'belt', y: [23.75, 23.95], d: 0.3, teeth: true },
  ],
};
// round the corner: a pair first, then single windows under gables
N8.lines[1].rows = {
  3: { bays: { 0: { ...PAIR, lo: 7.1, posts: 'columns', sill: false } } },
  4: { bays: { 0: { ...PAIR, lo: 10.6, head: 'none', posts: 'pilasters', sill: false }, 1: { carved: true, rise: 0.56 } } },
  5: { bays: { 0: { ...PAIR, frame: 0.17 } } },
  6: { bays: { 0: { ...PAIR, w: 2.1 } } },
};

/** Kohlmarkt 12: narrow, pale stone round bands of windows, over a portal of black marble with gilded capitals; gable with curved shoulders */
const N12: FrontPlan = {
  house: 'w107970918', photos: ['commons:Kohlmarkt 12-IMG 2662.JPG', 'commons:Vienna buildings 106.JPG', 'commons:Wien-Kohlmarkt-12-Nr 4-Chegini-2009-gje.jpg'],
  shop: 4.05, top: 21.3, clear: 22, base: '#26282a', wall: '#d3cfc3', trim: '#dcd8cd', sashes: 'sash#eceae4',
  lines: [{ edges: [6], at: [0.165, 0.5, 0.835] }, { edges: [7], n: 0 }],
  rows: [
    { y: [4.05, 7.25], at: [0.5], w: 5.3, lo: 4.55, hi: 6.5, wall: 'sash#1d1f21', frame: 0, sill: false, sash: [1, 0], sashes: 'metal#7d6238' },
    { y: [7.25, 10.5], w: 1.05, lo: 7.7, hi: 9.8, frame: 0.05, bays: { 1: { w: 3.15, parts: 3, post: 0.14 } } },
    { y: [10.5, 14.0], w: 1.05, lo: 11.2, hi: 13.25, frame: 0.05, bays: { 1: { w: 3.15, parts: 3, post: 0.14 } } },
    { y: [14.0, 18.3], w: 1.05, lo: 14.7, hi: 17.05, frame: 0.05, bays: { 1: { w: 3.15, parts: 3, post: 0.14 } } },
    { y: [18.3, 21.3], at: [0.14, 0.32, 0.5, 0.68, 0.86], w: 0.98, lo: 18.95, hi: 20.5, frame: 0.06 },
  ],
  members: [
    { is: 'piece', name: 'kohlmarktPortal', at: -1, y: 4.05 },
    { is: 'belt', y: [10.35, 10.5], d: 0.07 }, { is: 'belt', y: [13.85, 14.0], d: 0.07 },
    { is: 'canopy', y: [18.0, 18.3], d: 0.62 }, { is: 'piece', name: 'kohlmarktLedge', at: -1, y: 18.34 },
    { is: 'canopy', y: [21.05, 21.25], d: 0.34 },
    { is: 'piece', name: 'kohlmarktGable', at: -1, y: 21.3, m: 'metal#6f9484' },
  ],
};

/** Kohlmarkt 14, Demel: white-grey, brown sashes, giant pilasters, leafy arches over the windows, tall scrolls under the eaves */
const N14: FrontPlan = {
  house: 'r1535350', photos: ['commons:Vienna buildings 106.JPG', 'commons:Kohlmarkt 14 2.jpg', 'commons:Kohlmarkt 16.jpg'],
  shop: -1, open: true, top: 21.0, clear: 29.8, wall: '#d9d8d3', trim: '#e3e2dd', rough: '#d9d8d3', sashes: 'sash#6a3f27',
  lines: [{ edges: [5, 6], n: 0 }, { edges: [7], n: 7 }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.4, 7.5], w: 1.5, lo: 4.7, hi: 7.2, frame: 0, face: 'bands', course: 0.4, deep: 0.12, sash: [2, 3], sill: false },
    { y: [7.5, 12.9], w: 1.35, lo: 9.1, hi: 11.55, frame: 0.08, sash: [2, 3], sill: false },
    { y: [12.9, 17.0], w: 1.3, lo: 13.6, hi: 15.5, frame: 0.1, sash: [2, 3] },
    { y: [17.0, 21.0], w: 1.25, lo: 18.35, hi: 19.75, frame: 0.05, sash: [2, 3], sill: false },
  ],
  members: [
    { is: 'piece', name: 'kohlmarktGround14', at: -1, y: 0 }, { is: 'sign', at: -0.75, y: 5.05, z: 0.12, sign: { shape: 'oval', w: 1.15, h: 0.78, gap: 0.3, s: ['DEMEL', 'KOHLMARKT 14'], m: '#17161a', ink: '#d9c48a' } },
    { is: 'cornice', y: [7.45, 8.25], d: 0.62, under: 'blocks', step: 0.62 },
    { is: 'pilaster', at: [-0.6, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.6], w: 0.8, y: [9.2, 16.95], d: 0.32, order: 'corinthian' },
    ...[-0.6, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.6].map((k): FrontMember => ({ is: 'piece', name: 'kohlmarktDemelFoot', at: k, y: 8.27 })),
    { is: 'piece', name: 'kohlmarktSill', at: -1, y: 8.28 },
    ...[0, 1, 2, 3, 4, 5, 6].flatMap((k): FrontMember[] => [{ is: 'piece', name: 'kohlmarktDemelArch', at: k, y: 11.6 }, { is: 'piece', name: 'kohlmarktPutti', at: k, y: 15.95 }]),
    { is: 'cornice', y: [16.95, 17.75], d: 0.6, under: 'none' },
    ...[-0.6, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.6].map((k): FrontMember => ({ is: 'piece', name: 'kohlmarktDemelScrolls', at: k, y: 18.15 })),
    { is: 'cornice', y: [19.95, 21.0], d: 1.0, under: 'none', roof: 'metal#4a4038' },
    { is: 'piece', name: 'kohlmarktGableEnd', at: -1, y: 21.0, m: '#c9c6be' },
  ],
};

const A16 = [0.1036, 0.2657, 0.3829, 0.5, 0.6171, 0.7343, 0.8964];
const k16 = (t: number) => spot(A16, t);
/** Kohlmarkt 16: white stone, free columns and shell balconies on the pavilions at either end, two slate domes, figures on every cornice */
const N16: FrontPlan = {
  house: 'r1535259', photos: ['commons:Kohlmarkt 16 Gesamtansicht.jpg', 'commons:Kohlmarkt 16.jpg', 'commons:Vienna buildings 107.JPG', 'commons:Kohlmarkt 16-IMG 2846.JPG', 'commons:Kohlmarkt 16-IMG 2850.JPG'],
  shop: -1, open: true, top: 25.4, clear: 27.75, wall: '#d8d6cf', trim: '#e0ded8', rough: '#d8d6cf', sashes: 'sash#ba9650',
  lines: [{ edges: [24], n: 0 }, { edges: [23], at: A16 }, { edges: [22], n: 0 }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.3, 8.4], w: 1.7, lo: 4.6, hi: 6.55, frame: 0.12, rail: true, sill: false, bays: { 0: { w: 2.9, parts: 2, post: 0.32, hi: 6.9, arch: true }, 6: { w: 2.9, parts: 2, post: 0.32, hi: 6.9, arch: true } } },
    { y: [8.4, 13.4], w: 1.3, lo: 9.55, hi: 12.1, arch: true, frame: 0.2, head: 'slab', frieze: 0.3, out: 0.52, face: 'joints', course: 0.42, sash: [2, 0], apron: 'balusters', bays: { 0: { w: 2.9, parts: 2, post: 0.36, posts: 'columns', head: 'none', lo: 9.0, apron: undefined, sill: false }, 6: { w: 2.9, parts: 2, post: 0.36, posts: 'columns', head: 'none', lo: 9.0, apron: undefined, sill: false } } },
    { y: [13.4, 17.2], w: 1.2, lo: 14.35, hi: 16.25, frame: 0.16, frieze: 0.24, carved: true, face: 'joints', course: 0.42, bays: { 0: { w: 2.6, parts: 2, post: 0.32, posts: 'pilasters', lo: 13.75, sill: false }, 6: { w: 2.6, parts: 2, post: 0.32, posts: 'pilasters', lo: 13.75, sill: false } } },
    { y: [17.2, 21.0], w: 1.15, lo: 18.6, hi: 20.15, frame: 0.17, head: 'key', face: 'joints', course: 0.42, sill: false, bays: { 0: { w: 2.5, parts: 2, post: 0.42, head: 'none', frame: 0.08 }, 6: { w: 2.5, parts: 2, post: 0.42, head: 'none', frame: 0.08 } } },
    { y: [21.0, 25.4], w: 1.0, lo: 21.65, hi: 23.4, arch: true, frame: 0.17, sash: [2, 0], bays: { 0: { w: 2.3, parts: 2, post: 0.42, arch: true }, 6: { w: 2.3, parts: 2, post: 0.42, arch: true } } },
  ],
  members: [
    { is: 'piece', name: 'kohlmarktGround16', at: -1, y: 0 },
    // what hangs over the street, from the left: diamond dealer, spectacles, watchmaker; awnings of linen
    { is: 'sign', at: k16(7.6 / 25.1), y: 5.25, z: 0.05, sign: { w: 2.5, h: 0.95, gap: 0.45, s: ['KISS & ROZSA', 'JUWELEN·ANTIKSCHMUCK'], m: '#1b1a1d', ink: '#ece9e2', rim: true, fill: 0.52 } },
    { is: 'piece', name: 'kohlmarktSpectacles', at: k16(9.0 / 25.1), y: 4.62 },
    { is: 'sign', at: k16(17.0 / 25.1), y: 5.45, z: 0.05, sign: { shape: 'oval', w: 1.3, h: 0.85, gap: 0.55, s: ['CHOPARD', 'GENEVE'], m: '#18171a', ink: '#d9b45a' } },
    { is: 'awning', over: [k16(1.0 / 25.1), k16(4.7 / 25.1)], y: 3.24, z: 0.05, awning: { m: '#cfc6b8', d: 1.5, drop: 0.75, valance: 0.24 } },
    { is: 'awning', over: [k16(14.05 / 25.1), k16(16.05 / 25.1)], y: 3.16, z: 0.08, awning: { m: '#e2dccb', d: 1.05, drop: 0.55, valance: 0.24, s: 'CHOPARD', ink: '#8d7440' } }, { is: 'awning', over: [k16(16.95 / 25.1), k16(18.8 / 25.1)], y: 3.16, z: 0.08, awning: { m: '#e2dccb', d: 1.05, drop: 0.55, valance: 0.24, s: 'CHOPARD', ink: '#8d7440' } },
    { is: 'belt', y: [4.2, 4.45], d: 0.12 }, { is: 'belt', y: [6.85, 7.0], d: 0.1 },
    ...[1.5, 2.5, 3.5, 4.5].map((k): FrontMember => ({ is: 'piece', name: 'kohlmarktPair', at: k, y: 7.15 })),
    { is: 'cornice', y: [7.75, 8.5], d: 0.6, under: 'none' },
    { is: 'pilaster', at: [k16(0.212), 1.5, 2.5, 3.5, 4.5, k16(0.788)], w: 0.62, y: [9.45, 17.2], d: 0.3, order: 'corinthian' },
    ...[1, 2, 3, 4, 5].map((k): FrontMember => ({ is: 'piece', name: 'kohlmarktLedge16', at: k, y: 14.32 })),
    { is: 'wall', over: [1.36, 1.64], y: [8.5, 9.45], d: 0.44 }, { is: 'wall', over: [2.36, 2.64], y: [8.5, 9.45], d: 0.44 }, { is: 'wall', over: [3.36, 3.64], y: [8.5, 9.45], d: 0.44 }, { is: 'wall', over: [4.36, 4.64], y: [8.5, 9.45], d: 0.44 },
    ...[1.5, 2.5, 3.5, 4.5].map((k): FrontMember => ({ is: 'piece', name: 'kohlmarktLeaves', at: k, y: 9.95 })),
    { is: 'cornice', y: [17.15, 18.35], d: 0.85, under: 'blocks', step: 0.5 },
    { is: 'seated', at: [1.5, 2.5, 3.5, 4.5], y: 18.4, h: 1.5, z: 0.38 },
    { is: 'cornice', y: [20.75, 21.3], d: 0.36, under: 'none' },
    { is: 'piece', name: 'kohlmarktHerm', at: 0.5, y: 21.35 }, ...[1.5, 2.5, 3.5, 4.5, 5.5].map((k): FrontMember => ({ is: 'piece', name: 'kohlmarktHerm', at: k, y: 21.35 })),
    { is: 'frieze', y: [23.78, 24.2], motif: 'tendril' },
    { is: 'cornice', y: [24.2, 25.45], d: 1.1, under: 'corbels', step: 0.62 },
    { is: 'piece', name: 'kohlmarktPavilion', at: 0, y: 0 }, { is: 'piece', name: 'kohlmarktPavilion', at: 6, y: 0 },
    { is: 'piece', name: 'kohlmarktDome', at: 0, y: 25.45 }, { is: 'piece', name: 'kohlmarktDome', at: 6, y: 25.45 },
    { is: 'piece', name: 'kohlmarktRoof', at: -1, y: 25.4 },
  ],
};

// ---------------------------------------------------------------- south-east side, from the Graben up

const A3 = [2.15, 5.95, 8.6, 11.25, 15.05].map((x) => x / 17.2);
/** Kohlmarkt 3: cream-white and swelling, a bay of three axes on curved ribs, half-round balconies on either side, gable before a dark steep roof */
const N3: FrontPlan = {
  house: 'w107970441', atticTrim: [0], photos: ['commons:Kohlmarkt 3.jpg', 'commons:Haus-Kohlmarkt 3-01.jpg', 'commons:Wien - Kohlmarkt - View SW towards Hofburg.jpg'],
  shop: 4.3, top: 26.5, wall: '#d9cfc5', trim: '#ded6cd', rough: '#d9cfc5', sashes: 'sash#eae8e3',
  lines: [{ edges: [0], at: A3 }],
  rows: [
    { y: [4.3, 7.4], w: 1.75, lo: 4.65, hi: 6.75, arch: true, frame: 0.14, sash: [3, 0], bays: { 0: { w: 2.3, hi: 6.9 }, 4: { w: 2.3, hi: 6.9 } } },
    { y: [7.4, 11.95], w: 1.45, lo: 8.05, hi: 10.75, frame: 0.18, sill: false, bays: { 1: null, 2: null, 3: null } },
    { y: [11.95, 15.95], w: 1.45, lo: 12.15, hi: 14.75, frame: 0.18, sill: false, frieze: 0.24, carved: true, bays: { 1: null, 2: null, 3: null } },
    { y: [15.95, 20.0], w: 1.4, lo: 16.15, hi: 18.65, frame: 0.16, sill: false, frieze: 0.24, carved: true, bays: { 1: null, 2: null, 3: null } },
    { y: [20.0, 26.5], w: 1.35, lo: 20.9, hi: 22.75, frame: 0.17, head: 'key', bays: { 1: null, 2: null, 3: null } },
  ],
  members: [
    { is: 'belt', y: [4.2, 4.5], d: 0.3 },
    { is: 'belt', y: [7.3, 7.65], d: 0.2 }, { is: 'belt', y: [11.6, 11.95], d: 0.22 }, { is: 'belt', y: [15.6, 15.95], d: 0.22 }, { is: 'belt', y: [19.75, 20.05], d: 0.24 },
    ...[8.05, 12.15, 16.15].flatMap((y): FrontMember[] => [{ is: 'piece', name: 'kohlmarktRound3', at: 0, y }, { is: 'piece', name: 'kohlmarktRound3', at: 4, y }]),
    { is: 'pilaster', at: [-0.8, 4.8], w: 0.62, y: [7.7, 15.6], d: 0.1, order: 'panel' }, { is: 'pilaster', at: [-0.8, 4.8], w: 0.62, y: [16, 24.6], d: 0.1, order: 'panel' },
    { is: 'shield', at: [-0.8, 4.8], y: 14.7, w: 0.6, h: 0.75, z: 0.11 }, { is: 'shield', at: [-0.8, 4.8], y: 18.9, w: 0.6, h: 0.75, z: 0.11 }, { is: 'shield', at: [-0.8, 4.8], y: 23.7, w: 0.6, h: 0.75, z: 0.11 },
    { is: 'piece', name: 'kohlmarktHalf3', at: -0.8, y: 5.4 }, { is: 'piece', name: 'kohlmarktHalf3', at: 4.8, y: 5.4 },
    { is: 'piece', name: 'kohlmarktBay3', at: -1, y: 0 },
    { is: 'frieze', y: [23.5, 24.2], motif: 'tendril' }, { is: 'frieze', over: [1, 3], y: [22.0, 23.2], motif: 'panels', step: 1.35 },
    { is: 'cornice', y: [24.6, 26.5], d: 0.8, under: 'blocks', step: 0.6 },
    { is: 'balustrade', over: [-1, 0.72], y: 26.55, h: 0.8, z: 0.35 }, { is: 'balustrade', over: [3.4, 5], y: 26.55, h: 0.8, z: 0.35 },
    { is: 'piece', name: 'kohlmarktGable3', at: 2, y: 26.55 },
  ],
};

const A5 = Array.from({ length: 7 }, (_, i) => (i + 0.5) / 7);
/** Kohlmarkt 5: cream, heavy key stones and raised blocks, richer second and sixth axes between giant pilasters, brown wooden front over the shops */
const N5: FrontPlan = {
  house: 'w107970446', photos: ['commons:Haus-Kohlmarkt 5-01.jpg', 'commons:Kohlmarkt 5.jpg'],
  shop: -1, open: true, top: 28.0, wall: '#d9cdbc', trim: '#ddd3c4', rough: '#d6c9b7', sashes: 'sash#e8e5df',
  lines: [{ edges: [4], n: 7, out: [[2.5, 3.5, 0.14]] }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [4.7, 8.6], w: 2.5, lo: 5.05, hi: 7.15, wall: 'sash#4e342c', frame: 0, sash: [1, 0], sashes: 'metal#8d7a4a', sill: false },
    { y: [8.6, 12.4], w: 1.25, lo: 9.4, hi: 11.45, frame: 0.14, head: 'key', face: 'rough', course: 0.52, len: 1.1, deep: 0.09, rail: true },
    { y: [12.4, 17.0], w: 1.25, lo: 13.75, hi: 16.0, frame: 0.18, head: 'key', apron: 'balusters', bays: { 1: { head: 'segment', carved: true, rise: 0.6, frieze: 0.1, hi: 15.75 }, 5: { head: 'segment', carved: true, rise: 0.6, frieze: 0.1, hi: 15.75 }, 3: { head: 'crest', rise: 1.0, frieze: 0.06, hi: 15.75, lo: 12.75, apron: undefined, sill: false } } },
    { y: [17.0, 21.2], w: 1.2, lo: 18.0, hi: 20.0, frame: 0.18, apron: 'panel', head: 'slab', frieze: 0.06, out: 0.16 },
    { y: [21.2, 28.0], w: 1.2, lo: 22.6, hi: 24.75, arch: true, frame: 0.18, head: 'key' },
  ],
  members: [
    { is: 'piece', name: 'kohlmarktGround5', at: -1, y: 0 }, { is: 'awning', over: [spot(A5, 19.05 / 27.1), spot(A5, 26.85 / 27.1)], y: 3.72, z: 0.1, awning: { m: '#e4e1da', d: 1.7, drop: 0.75, valance: 0.3, s: 'GUCCI', ink: '#3a3532' } },
    { is: 'piece', name: 'kohlmarktWood5', at: -1, y: 4.7 },
    { is: 'belt', y: [12.1, 12.45], d: 0.24 },
    { is: 'balcony', at: [3], w: 3.5, y: 12.65, d: 1.15, rail: 'stone', drop: 1.7, step: 2.7 },
    { is: 'pilaster', at: [0.5, 1.5, 4.5, 5.5], w: 0.95, y: [12.5, 21.1], d: 0.16, order: 'banded' },
    ...[0.5, 1.5, 4.5, 5.5].flatMap((at): FrontMember[] => [{ is: 'piece', name: 'kohlmarktHead5', at, y: 19.7 }, { is: 'piece', name: 'kohlmarktEye5', at, y: 16.6 }]),
    { is: 'quoins', at: [-1, 7], y: [12.5, 21.1], w: 0.8, h: 0.52 },
    { is: 'cornice', y: [21.0, 21.75], d: 0.38, under: 'none' },
    { is: 'panel', at: [2.5, 3.5], w: 1.4, y: [22.9, 24.6] },
    { is: 'frieze', y: [25.5, 26.0], motif: 'panels', step: 1.9 },
    { is: 'cornice', y: [26.1, 28.0], d: 1.0, under: 'corbels', step: 0.86 },
    { is: 'piece', name: 'kohlmarktRoof5', at: -1, y: 28.0 },
  ],
};

const N7: FrontPlan = {
  house: 'r1535404', photos: ['commons:Kohlmarkt 2010.jpg', 'commons:Wien - Kohlmarkt - View SW towards Hofburg.jpg', 'commons:Kohlmarkt 5.jpg', 'commons:Wien - Artaria-Haus (42807076640).jpg', 'kohlmarkt/furn-10.jpg', 'commons:Kohlmarkt 7, barockisierendes Ladenportal.jpg'],
  shop: 5.0, bare: [[9, 12.95, 16.0], [9, 19.76, 28.95]], top: 27.0, wall: '#d0b08f', trim: '#b5aa9b', sashes: 'sash#e9e7e1',
  lines: [{ edges: [10], n: 0 }, { edges: [9], n: 13, pad: [1.85, 1.29] }, { edges: [8], n: 0 }],
  rows: [
    { y: [5.0, 6.6], at: [], wall: '#d8cdb0', lines: [1, 2] },
    { y: [5.0, 6.6], at: [], lines: [0] },
    { y: [6.6, 11.0], w: 1.3, lo: 6.88, hi: 9.86, posts: 'pilasters', frame: 0.26, head: 'slab', frieze: 0.24, out: 0.42, sill: false, sash: [2, 3] },
    { y: [11.0, 16.2], w: 1.3, lo: 11.95, hi: 15.0, frame: 0.18, head: 'slab', frieze: 0.5, out: 0.46, sash: [2, 3] },
    { y: [16.2, 20.8], w: 1.3, lo: 17.3, hi: 19.85, frame: 0.16, apron: 'panel', sash: [2, 3] },
    { y: [20.8, 24.12], w: 1.3, lo: 21.85, hi: 23.95, frame: 0.12, sash: [2, 3] },
    { y: [24.12, 24.52], at: [], wall: '#d5cebf' },
    { y: [24.52, 27.0], at: [] },
  ],
  members: [
    { is: 'panel', line: 1, at: [0, 1, 2, 3, 4, 8, 9, 10, 11, 12], w: 1.75, y: [5.3, 6.42], d: 0.06, m: '#dedacd' },
    { is: 'belt', line: 1, y: [6.55, 6.85], d: 0.28 },
    ...Array.from({ length: 13 }, (_, k): FrontMember => ({ is: 'piece', line: 1, name: 'kohlmarktHood7', at: k, y: 20.0 })),
    { is: 'piece', line: 1, name: 'kohlmarktBalcony7', at: 6, y: 5.5, m: '#c9c0ae' },
    { is: 'piece', line: 1, name: 'kohlmarktShop7', at: (14.47 - 1.85) / 2.738, y: 0 },
    // the sticker on the door in the photo names the shop, shops.json has its place
    { is: 'piece', line: 1, name: 'kohlmarktHood', at: (25.1 - 1.85) / 2.738, y: 0 },
    { is: 'piece', line: 2, name: 'kohlmarktCircles', at: -1, y: 5, m: '#d3d0c9' },
    { is: 'belt', line: [0, 1, 2], y: [24.5, 24.85], d: 0.16 },
    { is: 'cornice', line: [0, 1, 2], y: [25.6, 27.0], d: 1.0, under: 'corbels', step: 0.52 },
  ],
};

const A9 = [0.183, 0.487, 0.8];
const N9: FrontPlan = {
  house: 'w107974075', photos: ['commons:Wien - Artaria-Haus (42807076640).jpg', 'commons:Kohlmarkt 9-IMG 2796.JPG', 'commons:Vienna buildings 101.JPG', 'commons:Vienna buildings 103.JPG'],
  shop: 3.6, bare: [4, 5], top: 25.1, wall: '#cdcdc8', trim: '#75665d',
  lines: [{ edges: [4, 5], at: A9 }],
  rows: [
    { y: [3.6, 7.2], at: [] },
    { y: [7.2, 10.9], at: [] },
    { y: [10.9, 14.85], at: [], face: 'joints', rough: '#b9b9b4', course: 1.32, len: 1.75 },
    { y: [14.85, 18.45], at: [], face: 'joints', rough: '#b9b9b4', course: 1.2, len: 1.75 },
    { y: [18.45, 25.1], at: [], face: 'joints', rough: '#b9b9b4', course: 1.65, len: 1.75 },
  ],
  members: [
    { is: 'piece', name: 'kohlmarktPortal9', at: -1, y: 3.6 }, { is: 'piece', name: 'kohlmarktShop9', at: -1, y: 0 },
    { is: 'cornice', y: [6.32, 7.12], d: 0.55, under: 'none', roof: '#75665d' },
    { is: 'piece', name: 'kohlmarktBolts', at: -1, y: 7.2 },
    ...[7.3, 11.12, 15.05, 18.66].flatMap((y, i): FrontMember[] => [...[0, 1, 2].map((k): FrontMember => ({ is: 'piece', name: `kohlmarktArtaria${i}`, at: k, y })), ...(i ? [{ is: 'belt', y: [y - 0.3, y - 0.08], d: 0.16 } as FrontMember] : [])]),
    { is: 'piece', name: 'kohlmarktEave', at: -1, y: 23.4 },
  ],
};

const s11 = (x: number) => spot([0.42, 0.88], x / 10.67), k11 = (x: number) => spot(Array.from({ length: 13 }, (_, i) => (2.9 + (i * 48.2) / 12) / 54.1), x / 54.1);
const GENT = { m: '#6b1f2a', d: 1.65, drop: 1.0, valance: 0.2, cut: 'scallops', s: 'HOUSE OF GENTLEMEN', on: 'slope', oval: true, ink: '#e3d6c4' } as const;
const N11: FrontPlan = {
  house: 'w107974076', photos: ['commons:Wien, Kohlmarkt 11-20160621-001.jpg', 'commons:Groszesmichaelerhausvomplatzaus.jpg', 'commons:Vienna, Austria (38308253026).jpg', 'kohlmarkt/shop-5.jpg'],
  shop: 4.9, top: 21.85, base: '#54282c', wall: '#d0cec6', trim: '#c6a67c', sashes: 'sash#a9aaa6',
  bare: [[16, 46.13, 53.3], 17, 18, 19, 20], lines: [{ edges: [15], n: 0, rows: Object.fromEntries([0, 1, 2, 3].map((k) => [k, { wall: '#d3d2ce' }])) }, { edges: [16, 17], n: 13, pad: [2.9, 3.0] }, { edges: [18, 19, 20], at: [0.42, 0.88] }],
  rows: [
    { y: [4.9, 8.85], w: 1.35, lo: 5.3, hi: 8.0, frame: 0.2, head: 'swung', frieze: 0.12, rise: 0.36, out: 0.28, carved: true, sash: [2, 3] },
    { y: [8.85, 13.2], w: 1.35, lo: 9.9, hi: 12.7, frame: 0.2, head: 'swung', frieze: 0.06, rise: 0.4, out: 0.3, apron: 'panel', sash: [2, 3] },
    { y: [13.2, 17.35], w: 1.3, lo: 14.35, hi: 16.6, frame: 0.2, head: 'slab', frieze: 0.06, out: 0.26, apron: 'panel', sash: [2, 3] },
    { y: [17.35, 21.85], w: 1.3, lo: 18.3, hi: 19.9, frame: 0.2, apron: 'panel', sash: [2, 2] },
  ],
  members: [
    { is: 'canopy', line: [1, 2], y: [4.72, 4.9], d: 0.62, m: 'metal#7f8a86' },
    { is: 'piece', name: 'kohlmarktCorner11', line: 2, at: -1, y: 0 },
    { is: 'awning', line: 2, over: [s11(0.5), s11(5.2)], y: 3.44, z: 0.33, awning: GENT }, { is: 'awning', line: 2, over: [s11(5.4), s11(10.1)], y: 3.44, z: 0.33, awning: GENT },
    { is: 'awning', line: 1, over: [k11(47.1), k11(50.2)], y: 3.44, z: 0.2, awning: GENT }, { is: 'awning', line: 1, over: [k11(50.4), k11(53.5)], y: 3.44, z: 0.2, awning: GENT },
    { is: 'belt', line: [1, 2], y: [13.02, 13.42], d: 0.16 },
    { is: 'cornice', line: [1, 2], y: [20.4, 21.85], d: 0.72, under: 'none', roof: 'metal#4c4a48' },
    ...Array.from({ length: 13 }, (_, k): FrontMember => ({ is: 'piece', line: 1, name: 'kohlmarktDormer', at: k, y: 22.75, m: '#d5d3cc' })),
    ...[0, 1].map((k): FrontMember => ({ is: 'piece', line: 2, name: 'kohlmarktDormer', at: k, y: 22.75, m: '#d5d3cc' })),
  ],
};

export const fronts: FrontPlan[] = [N2, N3, N4, N5, N6, N7, N8, N9, N11, street(N12, 0, 24.2), street(N14, 1, 21), street(N16, 1, 25.4)];

export const pieces: Pieces = {
  kohlmarktHood7: (p, { x0, y, m }) => { p.box(m, x0 - 0.78, x0 + 0.78, y, y + 0.28, 0, 0.09); p.run([[x0 - 0.86, 0], [x0 + 0.86, 0]], [[0, y + 0.28], [0.14, y + 0.3], [0.18, y + 0.38], [0.34, y + 0.4], [0.34, y + 0.5], [0.4, y + 0.56], [0.4, y + 0.6], [0, y + 0.66]], m); },
  kohlmarktBalcony7: balcony7, kohlmarktShop7: shop7, kohlmarktShop9: shop9, kohlmarktCircles: circles7, kohlmarktPortal9: portal9, kohlmarktBolts: bolts9, kohlmarktEave: eave9, kohlmarktDormer: dormer11,
  ...Object.fromEntries(bays9.map((draw, i) => [`kohlmarktArtaria${i}`, draw])),
  kohlmarktBay3: bay3, kohlmarktRound3: round3, kohlmarktGable3: gable3, kohlmarktHalf3: (p, { x0, y, m }) => scroll(p, m, x0, y, y + 1.85, 0, 0.42, 0.52),
  kohlmarktWood5: wood5, kohlmarktHead5: head5, kohlmarktEye5: eye5, kohlmarktRoof5: roof5,
  kohlmarktFoot6: foot6, kohlmarktDome6: dome6, kohlmarktBalcony6: balcony6, kohlmarktWide8: wide8, kohlmarktSmall8: small8, kohlmarktPair8: pair8,
  kohlmarktGilded: gilded2, kohlmarktBlackArch: black2, kohlmarktCrown: crown2, kohlmarktRail: (p, { x0, y }) => p.railing('iron#5c5148', x0 - 3.6, x0 + 3.6, y, 0.95, 0.03, 0.13, 0.022),
  kohlmarktRails3: (p, { y }) => { for (const [x, w] of [[1.935, 1.95], [4.5, 2.5], [7.065, 1.95]]) p.railing('iron#5c5148', x - w / 2, x + w / 2, y, 0.95, -0.03, 0.13, 0.022); },
  kohlmarktAttic: attic4, kohlmarktDrops: drops4,
  kohlmarktPortal: portal12, kohlmarktGable: gable12, kohlmarktLedge: (p, { y }) => p.railing('iron#6f746f', 0.15, 6.75, y, 0.55, 0.55, 0.16, 0.022),
  kohlmarktGround2: ground2, kohlmarktHood: hood7, kohlmarktGround5: ground5, kohlmarktGround8k: ground8k, kohlmarktGround8w: ground8w, kohlmarktGround14: ground14, kohlmarktGround16: ground16, kohlmarktSpectacles: spectacles16, kohlmarktDemelArch: demelArch, kohlmarktDemelFoot: demelFoot, kohlmarktLedge16: ledge16, kohlmarktCorner8: corner8, kohlmarktCorner11: corner11, kohlmarktTrophy8: trophy8, kohlmarktPillar8: pillar8, kohlmarktPutti: demelPutti, kohlmarktDemelScrolls: demelScrolls,
  kohlmarktGableEnd: (p, { y, m }) => { for (const [a, b, c] of [[[0, y - 0.3, -0.1], [0.6, y - 0.3, -7.1], [0.6, y + 6.85, -7.1]], [[0.6, y - 0.3, -7.1], [0, y - 0.3, -0.1], [0.6, y + 6.85, -7.1]]] as V3[][]) p.tri(m, a, b, c); },
  kohlmarktSill: (p, { y, m }) => { for (let k = 0; k < 7; k++) { const x = 18.3 * ((k + 0.5) / 7); p.balustrade(m, x - 0.72, x + 0.72, y, 0.8, 0.24, 0.24, 0.2); } },
  kohlmarktPavilion: pavilion16, kohlmarktPair: pair16, kohlmarktLeaves: leaves16, kohlmarktDome: dome16, kohlmarktRoof: roof16,
  kohlmarktHerm: (p, { x0, y, m }) => { p.box(m, x0 - 0.24, x0 + 0.24, y, y + 0.4, 0, 0.34); p.box(m, x0 - 0.2, x0 + 0.2, y + 0.4, y + 2.5, 0, 0.08); caryatid(p, m, x0, y + 0.4, 0.2, 1.95, 0, 1); },
};

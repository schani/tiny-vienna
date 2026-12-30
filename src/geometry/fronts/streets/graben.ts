import { GOLD, spot, type FrontLine, type FrontMember, type FrontPlan, type FrontRow, type Pieces } from '../plan';
import { bee, braun, niche } from './grabenPieces';

/**
 * The houses on the Graben, read off photographs storey by storey. Heights are fitted to the eaves of the roof model, the rhythm of
 * the axes to the length of each front. `photos`: files of Wikimedia Commons, `pmx:` pictures of Panoramax, or paths under reference/streets.
 */

// ---------------------------------------------------------------- south side, from Stock im Eisen up

/** Graben 7, corner of Seilergasse: ochre, a balcony on heavy brackets over arched shop windows */
const N7: FrontPlan = {
  house: 'r2480129', photos: ['graben/furn-3.jpg', 'graben/life-4.jpg'], shop: 6.2, top: 26.1, wall: '#cec2ac', trim: '#d4cbb7', rough: '#c2b49c', sashes: 'sash#8b8070',
  lines: [{ edges: [6], n: 8 }, { edges: [5, 4, 3, 2, 1], at: [0.5] }, { edges: [0], n: 5, out: [[1.5, 2.5, 0.12]] }],
  rows: [
    { y: [6.2, 9.9], w: 1.9, lo: 6.5, hi: 9.3, arch: true, head: 'key', frame: 0.24, face: 'rough', course: 0.46 },
    { y: [9.9, 14.0], w: 1.25, lo: 10.4, hi: 12.6, head: 'segment', frieze: 0.24, rise: 0.42, posts: 'columns', carved: true, out: 0.36 },
    { y: [14.0, 17.6], w: 1.2, lo: 14.7, hi: 16.7, head: 'gable', frieze: 0.18, rise: 0.4, apron: 'panel' },
    { y: [17.6, 21.2], w: 1.2, lo: 18.3, hi: 20.2, head: 'slab', frieze: 0.16, face: 'joints', course: 0.45 },
    { y: [21.2, 26.0], w: 1.1, lo: 21.9, hi: 23.5, frame: 0.18 },
  ],
  members: [
    { is: 'belt', y: [9.7, 10.0], d: 0.2 },
    { is: 'balcony', line: 2, over: [-0.8, 4.8], y: 10.05, d: 1.15, rail: 'scroll', drop: 1.5, step: 3.18 },
    { is: 'balcony', line: 0, over: [1.6, 5.4], y: 10.05, d: 1.0, rail: 'scroll', drop: 1.1, step: 2.9 },
    { is: 'belt', y: [13.75, 14.05], d: 0.24, teeth: true },
    { is: 'belt', y: [21.0, 21.3], d: 0.24 },
    { is: 'frieze', y: [24.0, 24.5], motif: 'rosettes', step: 1.0 },
    { is: 'cornice', y: [24.55, 26.1], d: 0.95, under: 'corbels', step: 0.8 },
    { is: 'urn', line: 2, at: [-0.9, 1.5, 2.5, 4.9], y: 26.15, h: 1.3 },
  ],
};

/** Graben 8, E. Braun & Co.: white, atlantes by the windows of the first floor, corinthian giant order, paired round windows, clock tower on the cut corner */
const N8: FrontPlan = {
  house: 'w160760225', photos: ['commons:Graben 29A, Wien.jpg', 'commons:E. Braun & Co. Am Graben 8 Spiegelgasse in Wien.JPG'],
  shop: 4.3, top: 25.8, clear: 31.4, base: '#3c4440', wall: '#e1ddd5', trim: '#e8e5dd', rough: '#dcd8d0', sashes: 'sash#574c42',
  lines: [{ edges: [6], n: 5 }, { edges: [5], at: [0.5], out: [[-1, 1, 0.35]] }, { edges: [4, 3, 2], n: 5 }],
  rows: [
    { y: [7.4, 12.1], w: 1.25, lo: 8.3, hi: 11.0, head: 'none', frame: 0.16, face: 'rough', course: 0.4, len: 1.3, bays: { 1: { head: 'gable', rise: 0.55, frieze: 0.1, w: 1.35 } } },
    { y: [12.1, 16.7], w: 1.2, lo: 13.2, hi: 15.4, head: 'gable', rise: 0.46, frieze: 0.16, posts: 'pilasters', carved: true, apron: 'panel', bays: { 1: { head: 'segment' }, 3: { head: 'segment' } } },
    { y: [16.7, 20.9], w: 1.2, lo: 17.6, hi: 19.6, head: 'slab', frieze: 0.1, frame: 0.17 },
    { y: [20.9, 25.7], lines: [0, 2], w: 0.72, lo: 22.2, hi: 23.7, arch: true, frame: 0.13, sash: [1, 0], bays: {} },
    { y: [20.9, 26.0], lines: [1], w: 0.72, lo: 22.2, hi: 23.7, arch: true, frame: 0.13, sash: [1, 0] },
    // shop windows of two storeys between slabs of green marble, framed in bronze
    { y: [4.3, 7.4], w: 1.95, lo: 4.75, hi: 6.85, wall: 'sash#2e3b35', trim: 'metal#7d6238', frame: 0.07, sill: false, sashes: 'sash#432a1d' },
  ],
  members: [
    { is: 'belt', y: [4.25, 4.5], d: 0.1, m: 'metal#7d6238' }, { is: 'belt', y: [6.98, 7.08], d: 0.05, m: 'metal#7d6238' },
    { is: 'belt', y: [7.4, 7.75], d: 0.26 },
    { is: 'balcony', at: [1], w: 3.0, y: 7.9, d: 0.95, rail: 'stone', drop: 0.5 },
    { is: 'balcony', line: 1, at: [0], w: 4.0, y: 7.9, d: 0.95, rail: 'stone', drop: 0.5 },
    { is: 'balcony', line: 2, at: [1], w: 3.0, y: 7.9, d: 0.95, rail: 'stone', drop: 0.5 },
    { is: 'text', line: 0, s: 'E. BRAUN & CO', at: 1, y: 8.28, h: 0.3, plate: '#1d2b2c', m: '#ece6d6', z: 0.96 },
    { is: 'text', line: 1, s: 'E. BRAUN & CO', at: 0, y: 8.28, h: 0.32, plate: '#1d2b2c', m: '#ece6d6', z: 0.96 },
    { is: 'text', line: 2, s: 'E. BRAUN & CO', at: 1, y: 8.28, h: 0.3, plate: '#1d2b2c', m: '#ece6d6', z: 0.96 },
    { is: 'atlantes', at: [0.72, 1.28], w: 0.62, y: [8.6, 11.35] },
    { is: 'atlantes', line: 1, at: [-0.44, 0.44], w: 0.66, y: [8.6, 11.35] },
    { is: 'atlantes', line: 2, at: [0.72, 1.28], w: 0.62, y: [8.6, 11.35] },
    { is: 'belt', y: [11.85, 12.3], d: 0.34, teeth: true },
    { is: 'balcony', at: [3], w: 3.0, y: 12.35, d: 0.95, rail: 'stone', drop: 0.9 },
    { is: 'balcony', line: 2, at: [3], w: 3.0, y: 12.35, d: 0.95, rail: 'stone', drop: 0.9 },
    { is: 'pilaster', line: [0, 2], at: [-0.72, 0.5, 1.5, 2.5, 3.5, 4.72], w: 0.52, y: [12.4, 20.9], d: 0.16, order: 'corinthian' },
    { is: 'column', line: 1, at: [-0.72, 0.72], r: 0.33, y: [13.6, 20.9], order: 'corinthian', out: 0.12 },
    { is: 'cornice', y: [20.95, 21.95], d: 0.5, under: 'teeth' },
    { is: 'panel', line: [0, 2], at: [0.5, 1.5, 2.5, 3.5], w: 0.6, y: [22.2, 23.8] },
    { is: 'cornice', line: [0, 2], y: [24.1, 25.8], d: 0.95, under: 'corbels', step: 0.62 },
    { is: 'piece', name: 'braun', line: 1, at: 0, y: 26.0 },
  ],
};
// the round-headed windows of the top floor stand in pairs
for (const k of [0, 1, 2, 3, 4]) N8.rows[3].bays![k] = { w: 1.62, parts: 2, post: 0.18, arch: true };
N8.rows[4].bays = { 0: { w: 1.7, parts: 2, post: 0.18, arch: true } };

/** Graben 11, Palais Bartolotti-Partenfeld: pale yellow baroque, hoods swinging over carved fields, low attic behind the cornice */
const N11: FrontPlan = {
  house: 'w185894316', photos: ['commons:Wien Palac Bartolotti-Partenfeld.jpg', 'commons:Palais Bartolotti-Partenfeld 2009 stitched.jpg'],
  shop: 4.8, top: 20.6, wall: '#dedcd1', trim: '#d6d3c8', sashes: 'sash#d9dcdc',
  lines: [{ edges: [18, 17, 16], n: 10 }, { edges: [15], at: [0.15, 0.37, 0.63, 0.86] }],
  rows: [
    { y: [4.8, 10.1], w: 1.35, lo: 6.0, hi: 8.3, head: 'swung', frieze: 0.34, rise: 0.75, out: 0.34, carved: true, frame: 0.22, apron: 'panel' },
    { y: [10.1, 14.3], w: 1.3, lo: 10.95, hi: 12.8, head: 'swung', frieze: 0.24, rise: 0.6, out: 0.3, carved: true, frame: 0.2 },
    { y: [14.3, 17.9], w: 1.25, lo: 14.9, hi: 16.4, frame: 0.2, apron: 'panel' },
    { y: [17.9, 20.6], w: 1.2, lo: 18.45, hi: 19.6, frame: 0.16 },
  ],
  members: [
    { is: 'belt', y: [4.7, 4.95], d: 0.2 }, { is: 'belt', y: [10.0, 10.3], d: 0.24 },
    { is: 'frieze', y: [16.75, 17.1], motif: 'panels', step: 1.3 },
    { is: 'cornice', y: [16.8, 17.95], d: 0.75, under: 'corbels', step: 1.33, m: '#cfc5a4' },
    { is: 'cornice', y: [19.95, 20.6], d: 0.4, under: 'none' },
    { is: 'piece', name: 'niche', line: 1, at: 1.5, y: 6.1, m: '#8f8676' },
    // the corner of Dorotheergasse, one below the other
    { is: 'sign', line: 1, at: -0.72, y: 7.25, sign: { w: 2.9, h: 0.62, s: ['GALERIE ERNST HILGER', 'SINDBADS REISEN'], m: '#e6e3dc', ink: '#8e2f35', rim: true } },
    { is: 'sign', line: 1, at: -0.72, y: 6.45, sign: { w: 2.0, h: 0.6, s: ['TRZEŚNIEWSKI'], m: '#ece5cf', ink: '#2a2824', fill: 0.6 } },
    { is: 'sign', line: 1, at: -0.72, y: 5.5, sign: { w: 0.86, h: 0.86, s: [], m: '#3b3e42', ink: '#2a2824', shape: 'clock' } },
  ],
};

const A12 = [0.118, 0.285, 0.392, 0.5, 0.608, 0.715, 0.882];
const k12 = (t: number) => spot(A12, t);
/** Graben 12: grey-white, a triple window with iron balconies at either side, five axes between, glass pyramids on the roof */
const N12: FrontPlan = {
  house: 'r1541447', photos: ['commons:Wien, Graben 12-20160625-001.jpg', 'graben/life-1.jpg'], shop: 5.3, top: 24.6, wall: '#d3cfc8', trim: '#dbd7d0', rough: '#cbc7c0', sashes: 'sash#efece4',
  lines: [{ edges: [1], at: A12, out: [[-1, k12(0.225), 0.16], [k12(0.775), 7, 0.16]] }],
  rows: [
    { y: [5.3, 8.6], w: 1.45, lo: 5.9, hi: 8.0, frame: 0, face: 'rough', course: 0.44, deep: 0.07, sash: [1, 1], bays: { 0: { w: 3.0 }, 6: { w: 3.0 } } },
    { y: [8.6, 12.9], w: 1.4, lo: 9.3, hi: 11.8, frame: 0.14, face: 'rough', course: 0.46, bays: { 0: { w: 2.9, parts: 3, post: 0.3, posts: 'pilasters', rail: true }, 6: { w: 2.9, parts: 3, post: 0.3, posts: 'pilasters', rail: true } } },
    { y: [12.9, 17.2], w: 1.25, lo: 13.75, hi: 15.75, head: 'gable', frieze: 0.42, rise: 0.4, carved: true, out: 0.36, apron: 'carved', bays: { 0: { w: 2.9, parts: 3, post: 0.28, posts: 'pilasters', head: 'none', lo: 13.2, apron: undefined }, 3: { head: 'segment' }, 6: { w: 2.9, parts: 3, post: 0.28, posts: 'pilasters', head: 'none', lo: 13.2, apron: undefined } } },
    { y: [17.2, 21.0], w: 1.2, lo: 17.7, hi: 19.5, head: 'slab', frieze: 0.34, carved: true, bays: { 0: { w: 2.9, parts: 3, post: 0.28, posts: 'columns', head: 'crest', frieze: 0.05, rise: 0.9, lo: 17.3, hi: 19.3 }, 6: { w: 2.9, parts: 3, post: 0.28, posts: 'columns', head: 'crest', frieze: 0.05, rise: 0.9, lo: 17.3, hi: 19.3 } } },
    { y: [21.0, 24.5], w: 1.2, lo: 21.35, hi: 22.85, frame: 0.14, bays: { 0: { w: 2.5, parts: 2, post: 0.35 }, 6: { w: 2.5, parts: 2, post: 0.35 } } },
  ],
  members: [
    { is: 'belt', y: [5.2, 5.5], d: 0.2 }, { is: 'belt', y: [8.4, 8.75], d: 0.26 }, { is: 'belt', y: [12.6, 12.95], d: 0.28 }, { is: 'belt', y: [20.75, 21.1], d: 0.26 },
    { is: 'balcony', at: [0, 6], w: 3.7, y: 13.1, d: 1.05, rail: 'scroll', drop: 0.85, step: 1.6 },
    { is: 'balcony', at: [0, 6], w: 3.5, y: 17.25, d: 0.95, rail: 'scroll', drop: 0.7, step: 1.5 },
    { is: 'balcony', at: [3], w: 2.7, y: 13.1, d: 1.0, rail: 'scroll', drop: 0.8, step: 1.2 },
    { is: 'pilaster', at: [-0.9, k12(0.215), k12(0.785), 6.9], w: 0.62, y: [13.2, 20.75], d: 0.14, order: 'corinthian' },
    { is: 'atlantes', at: [-0.88, k12(0.215), k12(0.785), 6.88], w: 0.7, y: [21.15, 23.2] },
    { is: 'panel', at: [1.5, 2.5, 3.5, 4.5], w: 0.8, y: [21.4, 22.9] },
    { is: 'frieze', y: [23.0, 23.45], motif: 'tendril' },
    { is: 'cornice', y: [23.45, 24.6], d: 0.85, under: 'corbels', step: 0.55, roof: 'metal#86a497' },
    { is: 'mask', at: [3], y: 8.1, w: 0.5, h: 0.6 },
    ...[0, 1.6, 3, 4.4, 6].map((k): FrontMember => ({ is: 'crystal', over: [k - 0.45, k + 0.45], y: 24.7, h: 2.0, deep: 1.8, m: 'iron#8fc7b4' })),
  ],
};

const A13 = [0.085, 0.243, 0.367, 0.5, 0.633, 0.757, 0.915];
const k13 = (t: number) => spot(A13, t);
const STONE13 = '#9c8f81';
/** Graben 13, Generalihof: pink with bands of rough brown stone, gilded pilasters above, gable and statues before the attic */
const N13: FrontPlan = {
  house: 'r1541448', photos: ['commons:Generalihof 64121 in A-1010 Wien.jpg'], shop: 5.3, top: 22.9, wall: '#d6c9c3', trim: '#d7d1c7', rough: STONE13, sashes: 'sash#eef0f0',
  lines: [{ edges: [9], at: A13, out: [[k13(0.16), k13(0.84), 0.2]] }, { edges: [8], n: 15 }],
  rows: [
    { y: [5.3, 10.6], w: 1.35, lo: 6.7, hi: 9.0, head: 'segment', frieze: 0.24, rise: 0.36, out: 0.36, carved: true, face: 'stripes', course: 0.55, apron: 'panel', bays: { 0: { head: 'gable', rise: 0.42 }, 6: { head: 'gable', rise: 0.42 }, 3: { arch: true, w: 1.6, lo: 6.4, hi: 9.6, head: 'key' } } },
    { y: [10.6, 14.3], w: 1.35, lo: 11.5, hi: 13.75, frame: 0.18, face: 'stripes', course: 0.55 },
    { y: [14.3, 18.9], w: 1.25, lo: 16.45, hi: 18.0, head: 'segment', frieze: 0.06, rise: 0.3, out: 0.28, frame: 0.16, face: 'joints', course: 0.5, bays: { 0: { head: 'slab' }, 6: { head: 'slab' } } },
    { y: [18.9, 22.8], w: 1.2, lo: 19.55, hi: 20.7, frame: 0.14, face: 'joints', course: 0.5 },
  ],
  members: [
    { is: 'belt', y: [5.2, 5.5], d: 0.2 },
    { is: 'sign', at: 5.5, y: 9.9, z: 0.2, sign: { w: 2.7, h: 0.78, s: ['Berlitz'], m: '#26378f', ink: '#f2f2ee', fill: 0.62 } },
    ...[1.5, 3.5, 4.5].map((at): FrontMember => ({ is: 'sign', at, y: 8.4, z: 0.2, sign: { w: 0.8, h: 0.8, s: ['KNIZE'], m: '#e9e6dc', ink: '#23211f', shape: 'oval', gap: 0.2 } })),
    { is: 'pilaster', at: [0.5, 1.5, 2.5, 3.5, 4.5, 5.5], w: 0.95, y: [5.5, 14.25], d: 0.2, order: 'banded', m: '#b2a99d' },
    { is: 'frieze', over: [k13(0.16), k13(0.84)], y: [14.75, 15.35], motif: 'triglyphs', step: 1.4 },
    { is: 'belt', y: [14.25, 14.7], d: 0.18 }, { is: 'belt', y: [15.4, 15.95], d: 0.5, teeth: true },
    { is: 'text', s: 'GENERALI-HOF', at: 3, y: 14.86, h: 0.42, plate: '#a8443c', m: '#ecd9a0', z: 0.13 },
    { is: 'balcony', at: [3], w: 3.6, y: 6.2, d: 1.0, rail: 'scroll', drop: 1.0, step: 3 },
    { is: 'balcony', at: [3], w: 2.5, y: 11.3, d: 0.8, rail: 'scroll', drop: 0.7, step: 2 },
    { is: 'pilaster', at: [0.5, 1.5, 2.5, 3.5, 4.5, 5.5], w: 0.55, y: [16.0, 21.4], d: 0.14, order: 'gilt' },
    { is: 'cornice', y: [21.45, 22.9], d: 0.8, under: 'blocks', step: 0.42 },
    { is: 'pediment', over: [k13(0.285), k13(0.715)], y: 22.9, h: 1.75, d: 0.75, teeth: true },
    { is: 'shield', at: [3], y: 23.6, w: 1.6, h: 0.9, z: 0.06 },
    { is: 'wall', over: [k13(0.17), k13(0.83)], y: [22.9, 24.75], d: -0.35, back: 0.8, m: '#e2ddd3' },
    { is: 'balustrade', over: [k13(0.17), k13(0.83)], y: 24.75, h: 0.95, z: -0.55, posts: [k13(0.3), k13(0.42), k13(0.58), k13(0.7)], m: '#e6e2d8' },
    { is: 'balustrade', over: [-1, k13(0.16)], y: 22.95, h: 0.95, z: 0.1, m: '#e6e2d8' }, { is: 'balustrade', over: [k13(0.84), 7], y: 22.95, h: 0.95, z: 0.1, m: '#e6e2d8' },
    { is: 'statue', at: [k13(0.185), k13(0.3), k13(0.7), k13(0.815)], y: 25.7, h: 2.0, z: -0.55, m: '#e4e1d8' },
    { is: 'winged', at: [3], y: 25.9, h: 3.7, z: -0.55, m: '#e4e1d8' }, { is: 'statue', at: [2.55, 3.45], y: 25.7, h: 1.8, z: -0.55, m: '#e4e1d8' },
  ],
};

/** Graben 16: cream Jugendstil house whose round corner rises above the wings; grooved walls, arched windows on small balconies */
const N16: FrontPlan = {
  house: 'w107971974', photos: ['commons:Graben Vienna Oct. 2006 001.jpg'], shop: 7.2, top: 24.3, wall: '#d4cab7', trim: '#d6cebc', rough: '#c9bfab', sashes: 'sash#efece0',
  lines: [{ edges: [15], n: 8 }, ...[14, 13, 12, 11].map((e): FrontLine => ({ edges: [e], at: [0.5] })), { edges: [10], at: [0.5] }, { edges: [9], n: 5 }],
  rows: [
    { y: [7.2, 11.9], lines: [0, 6], w: 1.15, lo: 8.4, hi: 10.8, frame: 0.12, head: 'slab', frieze: 0.5, out: 0.24, face: 'bands', course: 0.48, deep: 0.05 },
    { y: [11.9, 16.0], lines: [0, 6], w: 1.15, lo: 12.6, hi: 15.0, frame: 0.12, face: 'bands', course: 0.48, deep: 0.05 },
    { y: [16.0, 24.2], lines: [0, 6], w: 1.2, lo: 17.1, hi: 20.0, arch: true, frame: 0.26 },
    { y: [7.2, 11.9], lines: [1, 2, 3, 4, 5], w: 0.86, lo: 8.4, hi: 10.8, frame: 0.05, sash: [1, 0], sill: false },
    { y: [11.9, 16.0], lines: [1, 2, 3, 4, 5], w: 0.86, lo: 12.6, hi: 15.0, frame: 0.05, sash: [1, 0], apron: 'panel', sill: false },
    { y: [16.0, 21.4], lines: [1, 2, 3, 4, 5], w: 0.8, lo: 17.4, hi: 20.0, frame: 0.1, sash: [1, 0] },
    { y: [21.4, 29.2], lines: [1, 2, 3, 4, 5], w: 0.72, lo: 25.6, hi: 27.8, frame: 0.12, sash: [1, 0] },
  ],
  members: [
    { is: 'belt', y: [7.1, 7.5], d: 0.3 }, { is: 'belt', y: [11.75, 12.0], d: 0.1, line: [1, 2, 3, 4, 5] }, { is: 'belt', y: [15.7, 16.15], d: 0.26 },
    { is: 'frieze', y: [16.2, 16.7], motif: 'panels', step: 1.5 },
    { is: 'balcony', line: 6, at: [0, 1, 2, 3, 4], w: 1.9, y: 16.9, d: 0.7, rail: 'bars', drop: 0.7, step: 1.4 },
    { is: 'balcony', line: 0, at: [0, 1, 2, 3, 4, 5, 6, 7], w: 1.9, y: 16.9, d: 0.7, rail: 'bars', drop: 0.7, step: 1.4 },
    { is: 'balcony', line: 6, over: [-0.6, 4.6], y: 7.6, d: 0.75, rail: 'scroll', drop: 0.4, step: 3 },
    { is: 'balcony', line: 0, over: [0.4, 7.6], y: 7.6, d: 0.75, rail: 'scroll', drop: 0.4, step: 3 },
    { is: 'shield', line: [0, 6], at: [0.5, 1.5, 2.5, 3.5], y: 20.4, w: 0.7, h: 1.6, m: '#6f6552' },
    { is: 'frieze', line: [0, 6], y: [21.2, 22.6], motif: 'flutes', step: 0.24, over: [-1, 9] },
    { is: 'cornice', line: 0, y: [22.7, 24.2], d: 1.15, under: 'blocks', step: 1.45 }, { is: 'cornice', line: 6, y: [22.7, 24.2], d: 1.15, under: 'blocks', step: 1.45 },
    { is: 'belt', line: [1, 2, 3, 4, 5], y: [21.1, 21.5], d: 0.14 },
    ...[1, 2, 3, 4, 5].flatMap((line): FrontMember[] => [{ is: 'panel', line, at: [0], w: 0.62, y: [21.9, 24.9], d: 0.05 }, { is: 'pilaster', line, at: [-1], w: 0.22, y: [16.2, 29.2], d: 0.1, order: 'plain' }]),
    { is: 'cornice', line: [1, 2, 3, 4, 5], y: [29.0, 30.3], d: 0.35, under: 'none', roof: 'metal#7d868e', hood: 1.5 },
    // mosaics where the wings meet the corner
    { is: 'wall', line: 6, over: [-0.93, -0.72], y: [20.3, 22.6], d: 0.05, m: 'sash#4e5570' }, { is: 'rosette', line: 6, at: [-0.825], y: 23.3, w: 1.0, h: 1.0, m: '#4e5570' },
  ],
};

/** Graben 17: pale grey, flat pilasters, balconies with ironwork on every floor */
const N17: FrontPlan = {
  house: 'w107970438', photos: ['shops/shop-64.jpg', 'graben/15.jpg'], shop: 7.0, top: 26.3, wall: '#dcdad1', trim: '#e3e1d9', rough: '#d3d0c6', sashes: 'sash#f0eee8',
  lines: [{ edges: [3], n: 8, out: [[-1, 1.5, 0.3], [5.5, 8, 0.3]] }],
  rows: [
    { y: [7.0, 11.2], w: 1.3, lo: 7.9, hi: 10.3, frame: 0.16, face: 'bands', course: 0.5, deep: 0.05, head: 'key' },
    { y: [11.2, 14.9], w: 1.3, lo: 11.8, hi: 14.0, frame: 0.14, carved: true, head: 'slab', frieze: 0.24, out: 0.24 },
    { y: [14.9, 18.5], w: 1.3, lo: 15.4, hi: 17.5, frame: 0.14, apron: 'panel' },
    { y: [18.5, 22.0], w: 1.3, lo: 19.0, hi: 21.0, frame: 0.14, apron: 'panel' },
    { y: [22.0, 26.2], w: 1.25, lo: 22.5, hi: 24.2, frame: 0.14 },
  ],
  members: [
    { is: 'belt', y: [6.9, 7.3], d: 0.3 }, { is: 'belt', y: [11.0, 11.3], d: 0.2 }, { is: 'belt', y: [21.8, 22.1], d: 0.22 },
    { is: 'balcony', at: [0.5, 6.5], w: 5.2, y: 11.35, d: 0.95, rail: 'scroll', drop: 0.7, step: 2.4 },
    { is: 'balcony', at: [0.5, 6.5], w: 4.8, y: 15.0, d: 0.8, rail: 'bars', drop: 0.5, step: 2.3 },
    { is: 'balcony', at: [3.5], w: 5.6, y: 18.6, d: 0.7, rail: 'bars', drop: 0.5, step: 2.6 },
    { is: 'pilaster', at: [-0.8, 1.42, 2.5, 3.5, 4.5, 5.58, 7.8], w: 0.5, y: [11.4, 24.4], d: 0.14, order: 'panel' },
    { is: 'shield', at: [0.5, 6.5], y: 24.6, w: 1.4, h: 0.9 },
    { is: 'cornice', y: [25.0, 26.3], d: 0.75, under: 'blocks', step: 0.6 },
    { is: 'wall', over: [-1, 1.5], y: [26.3, 27.4], d: 0.1, back: 0.35 }, { is: 'wall', over: [5.5, 8], y: [26.3, 27.4], d: 0.1, back: 0.35 },
    { is: 'balustrade', over: [1.5, 5.5], y: 26.35, h: 0.9 },
  ],
};

/** Graben 18, Zum Husaren: white stone, wide green triple windows, a round bay on the corner of the Kohlmarkt */
const N18: FrontPlan = {
  house: 'w107970448', photos: ['shops/shop-64.jpg', 'kohlmarkt/11.jpg'], shop: 4.6, top: 27.0, back: { line: [2, 3, 4, 5, 6, 7, 8], down: 5.5 }, wall: '#e3e1d8', trim: '#e8e6de', rough: '#dcd9cf', sashes: 'sash#4d6f66',
  lines: [{ edges: [4], n: 3 }, { edges: [5, 6, 7] }, ...[8, 9, 10, 11, 12, 13, 14].map((e): FrontLine => ({ edges: [e], at: [0.5] })), { edges: [15, 16], n: 4 }],
  rows: [
    { y: [4.6, 8.6], w: 2.1, lo: 5.2, hi: 7.8, frame: 0.1, sash: [3, 0] },
    { y: [8.6, 13.4], w: 2.1, lo: 9.8, hi: 12.4, frame: 0.12, sash: [3, 0], apron: 'balusters' },
    { y: [13.4, 17.6], w: 2.1, lo: 14.2, hi: 16.7, frame: 0.12, sash: [3, 0], apron: 'panel' },
    { y: [17.6, 21.6], w: 2.1, lo: 18.3, hi: 20.7, frame: 0.12, sash: [3, 0], apron: 'panel' },
    { y: [21.6, 26.9], w: 2.0, lo: 22.2, hi: 24.2, frame: 0.12, sash: [3, 0] },
  ],
  members: [
    { is: 'belt', y: [4.5, 4.9], d: 0.25 }, { is: 'belt', y: [8.4, 8.8], d: 0.3 }, { is: 'belt', y: [21.4, 21.7], d: 0.2 },
    { is: 'pilaster', line: 0, at: [-0.88, 0.5, 1.5, 2.88], w: 0.4, y: [8.9, 25.4], d: 0.12, order: 'panel' }, { is: 'pilaster', line: 9, at: [-0.88, 0.5, 1.5, 2.5, 3.88], w: 0.4, y: [8.9, 25.4], d: 0.12, order: 'panel' },
    { is: 'cornice', y: [25.4, 27.0], d: 0.8, under: 'blocks', step: 0.7 },
    { is: 'statue', line: 5, at: [0], y: 27.1, h: 2.4, z: -0.4, m: 'metal#5d7a6c' },
  ],
};
const bow18 = [2, 3, 4, 5, 6, 7, 8];
for (const l of bow18) N18.lines[l].rows = Object.fromEntries([0, 1, 2, 3, 4].map((k) => [k, { w: 0.82, sash: [1, 0] as [number, number], apron: undefined }]));

// ---------------------------------------------------------------- the two houses that close the view

/** Graben 19: pale pink, plain hoods */
const N19: FrontPlan = {
  house: 'r1535239', photos: ['shops/shop-64.jpg', 'shops/shop-1.jpg'], shop: 6.0, top: 24.9, wall: '#e2d4cd', trim: '#e8dfd7', sashes: 'sash#eff0ee',
  lines: [{ edges: [13], n: 1 }, { edges: [14], n: 6 }, { edges: [15], n: 1 }],
  rows: [
    { y: [6.0, 9.3], w: 1.15, lo: 6.6, hi: 8.4, frame: 0.15, face: 'joints', course: 0.5 },
    { y: [9.3, 13.4], w: 1.2, lo: 10.2, hi: 12.3, head: 'slab', frieze: 0.26, frame: 0.17, carved: true },
    { y: [13.4, 17.0], w: 1.2, lo: 14.1, hi: 16.0, head: 'slab', frieze: 0.16, frame: 0.17 },
    { y: [17.0, 20.4], w: 1.15, lo: 17.6, hi: 19.4, frame: 0.16 },
    { y: [20.4, 24.8], w: 1.1, lo: 21.1, hi: 22.6, frame: 0.16 },
  ],
  members: [{ is: 'belt', y: [5.9, 6.2], d: 0.2 }, { is: 'belt', y: [9.1, 9.5], d: 0.26 }, { is: 'belt', y: [20.2, 20.5], d: 0.2 }, { is: 'cornice', y: [23.5, 24.9], d: 0.75, under: 'blocks', step: 0.55 }],
};

const A20 = [0.09, 0.18, 0.29, 0.405, 0.5, 0.595, 0.71, 0.82, 0.91];
const k20 = (t: number) => spot(A20, t);
/** Graben 20, Haus Liebig (Julius Meinl): orange, two-storey bay of arches between slim columns, borne by caryatids */
const N20: FrontPlan = {
  house: 'r1534838', names: [[5, 6.0, 9.0]], photos: ['commons:Haus Liebig mit Geschäft Meinl Graben 20 Naglergasse 1, Wien 1.JPG', 'shops/shop-64.jpg'], shop: 5.15, top: 25.7, wall: '#b69d87', trim: '#c0aa97', rough: '#ac927e', sashes: 'sash#6b4a34',
  lines: [{ edges: [5], at: A20, out: [[k20(0.035), k20(0.965), 0.55]] }, { edges: [6], n: 15 }],
  rows: [
    { y: [5.15, 9.4], w: 1.06, lo: 6.2, hi: 8.65, arch: true, frame: 0.12, posts: 'columns', sill: false, sash: [1, 1], bays: { 2: { arch: false, frame: 0.1, posts: undefined }, 6: { arch: false, frame: 0.1, posts: undefined } } },
    { y: [9.4, 13.6], w: 0.98, lo: 10.6, hi: 12.7, frame: 0.12, posts: 'pilasters', apron: 'carved' },
    { y: [13.6, 17.6], w: 0.98, lo: 14.5, hi: 16.6, frame: 0.13, head: 'slab', frieze: 0.12, out: 0.2, apron: 'panel', bays: { 2: null, 6: null } },
    { y: [17.6, 21.3], w: 0.98, lo: 18.3, hi: 20.3, frame: 0.13, apron: 'panel', bays: { 2: null, 6: null } },
    { y: [21.3, 25.6], w: 0.8, lo: 22.0, hi: 23.7, arch: true, frame: 0.12, sash: [1, 0] },
  ],
  members: [
    { is: 'belt', y: [5.05, 5.45], d: 0.25 }, { is: 'frieze', line: 0, y: [5.5, 6.05], motif: 'rosettes', step: 0.56 }, { is: 'belt', y: [9.2, 9.55], d: 0.28 }, { is: 'belt', y: [13.4, 13.75], d: 0.26 }, { is: 'belt', y: [17.4, 17.7], d: 0.16 }, { is: 'belt', y: [21.1, 21.45], d: 0.22 },
    { is: 'atlantes', at: [0.045, 0.245, 0.345, 0.65, 0.755, 0.955].map(k20), w: 0.62, y: [0.05, 5.05], m: '#cfab84' },
    { is: 'pilaster', at: [0.045, 0.245, 0.345, 0.65, 0.755, 0.955].map(k20), w: 0.34, y: [5.5, 9.2], d: 0.12, order: 'corinthian' },
    { is: 'pilaster', at: [0.015, 0.245, 0.345, 0.65, 0.755, 0.985].map(k20), w: 0.42, y: [9.6, 23.9], d: 0.1, order: 'panel' },
    { is: 'cornice', y: [24.0, 25.7], d: 0.8, under: 'corbels', step: 0.6 },
    // attic: a carved gable between statues
    { is: 'balustrade', line: 0, y: 25.75, h: 0.9 }, { is: 'wall', over: [k20(0.4), k20(0.6)], y: [25.75, 27.0], d: 0.2, back: 0.7 }, { is: 'pediment', over: [k20(0.38), k20(0.62)], y: 27.0, h: 0.8, d: 0.4 },
    { is: 'shield', at: [k20(0.5)], y: 26.4, w: 1.3, h: 1.1, z: 0.24 }, { is: 'statue', at: [k20(0.25), k20(0.75)], y: 26.6, h: 2.3 },
  ],
};

// ---------------------------------------------------------------- north side, back towards St Stephen's

const A21 = [0.048, 0.111, 0.173, 0.244, 0.308, 0.371, 0.434, 0.497, 0.56, 0.624, 0.687, 0.751, 0.822, 0.886, 0.948];
const k21 = (t: number) => spot(A21, t);
/** Graben 21, Erste Österreichische Spar-Casse: white, fifteen axes, a wide pediment with the bee */
const N21: FrontPlan = {
  house: 'r2474004', photos: ['commons:Graben 21 Wien.jpg'], shop: 6.15, top: 25.2, wall: '#e7e5e3', trim: '#e9e7e4', sashes: 'sash#f3f3f1',
  lines: [{ edges: [12, 11], n: 6 }, { edges: [10, 9, 8], at: A21, out: [[k21(0.193), k21(0.803), 0.14]] }],
  rows: [
    { y: [6.15, 9.9], w: 1.22, lo: 6.95, hi: 9.3, frame: 0.12, face: 'joints', course: 0.36, len: 1.1, sash: [2, 4] },
    { y: [9.9, 15.4], w: 1.22, lo: 11.75, hi: 14.15, head: 'gable', frieze: 0.2, rise: 0.34, out: 0.34, frame: 0.17, sash: [2, 4] },
    { y: [15.4, 19.9], w: 1.22, lo: 16.45, hi: 18.65, head: 'slab', frieze: 0.24, out: 0.28, frame: 0.16, sash: [2, 4] },
    { y: [19.9, 25.1], w: 1.18, lo: 20.75, hi: 22.5, frame: 0.12, sash: [2, 3] },
  ],
  members: [
    { is: 'belt', y: [6.05, 6.35], d: 0.16 }, { is: 'belt', y: [9.75, 10.0], d: 0.14 },
    { is: 'frieze', y: [10.05, 10.7], motif: 'panels', step: 2.62 }, { is: 'belt', y: [10.75, 11.15], d: 0.34, teeth: true },
    { is: 'pilaster', line: 1, at: [-0.85, k21(0.207), k21(0.789), 14.85], w: 0.85, y: [11.15, 23.0], d: 0.1, order: 'plain' },
    { is: 'text', line: 1, s: 'ERSTE ÖSTERREICHISCHE SPAR-CASSE', at: 7, y: 15.55, h: 0.55 },
    { is: 'cornice', y: [23.95, 25.2], d: 0.72, under: 'teeth' },
    { is: 'pediment', line: 1, over: [k21(0.176), k21(0.82)], y: 25.25, h: 4.5, d: 0.72, teeth: true },
    { is: 'wreath', line: 1, at: [7], y: 27.2, w: 2.0, h: 2.0, z: 0.08, m: '#2f2c22' }, { is: 'piece', line: 1, name: 'bee', at: 7, y: 27.2, m: GOLD },
    { is: 'frieze', line: 1, over: [4.0, 5.1], y: [25.7, 26.3], motif: 'tendril', m: GOLD, z: 0.06 }, { is: 'frieze', line: 1, over: [8.9, 10.0], y: [25.7, 26.3], motif: 'tendril', m: GOLD, z: 0.06 },
  ],
};

/** Graben 22: yellow, every storey with another hood, heavy cornice; oriel over the Jungferngasse */
const N22: FrontPlan = {
  house: 'w107968778', photos: ['commons:Graben 21 Wien.jpg', 'pmx:19f1b859-f7bd-41c7-b95f-b3ad95e73aab'], shop: 6.3, top: 28.0, base: '#c2beb4', wall: '#cac6bc', trim: '#d1cdc2', rough: '#bfbbb1', sashes: 'sash#f1efe6',
  lines: [{ edges: [4, 3, 2], n: 8 }, { edges: [1, 0, 19, 18], n: 1 }, { edges: [17, 16, 15], n: 7, out: [[2.5, 4.5, 1.0]] }, { edges: [14], n: 1 }, { edges: [13], n: 6 }],
  rows: [
    { y: [6.3, 8.4], w: 1.15, lo: 6.6, hi: 7.9, frame: 0, posts: 'pilasters', sill: false },
    { y: [8.4, 13.6], w: 1.18, lo: 9.75, hi: 12.2, head: 'gable', frieze: 0.28, rise: 0.4, out: 0.36, apron: 'panel' },
    { y: [13.6, 17.9], w: 1.18, lo: 14.5, hi: 16.9, head: 'slab', frieze: 0.24, out: 0.3 },
    { y: [17.9, 22.3], w: 1.18, lo: 18.7, hi: 21.0, head: 'segment', frieze: 0.16, rise: 0.36, out: 0.32, rail: true },
    { y: [22.3, 27.9], w: 1.1, lo: 23.2, hi: 25.3, arch: true, frame: 0.22 },
  ],
  members: [
    { is: 'belt', y: [8.25, 8.7], d: 0.34, teeth: true }, { is: 'belt', y: [13.4, 13.7], d: 0.16 }, { is: 'belt', y: [22.0, 22.35], d: 0.24 },
    { is: 'quoins', line: 0, at: [-1, 8], y: [8.75, 25.6], w: 0.8 },
    { is: 'frieze', y: [25.75, 26.25], motif: 'tendril' }, { is: 'cornice', y: [26.3, 28.0], d: 1.0, under: 'corbels', step: 0.52 },
    { is: 'balustrade', line: 0, y: 28.05, h: 1.15 }, { is: 'balustrade', line: 1, y: 28.05, h: 1.15 }, { is: 'balustrade', line: 2, y: 28.05, h: 1.15 },
  ],
};

const RUST = '#a99474';
/** the three houses 26 to 28 are one composition of 1870: rusticated pavilions with arched windows, gables over the attic storey */
const palace = (house: string, wall: string, trim: string, lines: FrontLine[], arches: number[], members: FrontMember[], photos: string[]): FrontPlan => ({
  house, photos, shop: 5.0, top: 21.7, wall, trim, rough: RUST, sashes: 'sash#eef0f0', lines,
  rows: ((): FrontRow[] => {
    const by = (o: NonNullable<FrontRow['bays']>[string]) => Object.fromEntries(arches.map((k) => [k, o]));
    return [
      { y: [5.0, 8.3], w: 1.5, lo: 5.5, hi: 7.0, frame: 0.12, face: 'bands', course: 0.46, deep: 0.05, rough: shadeOf(wall), sill: false },
      { y: [8.3, 13.3], w: 1.35, lo: 9.35, hi: 11.75, head: 'segment', frieze: 0.24, rise: 0.38, out: 0.36, apron: 'balusters', face: 'joints', course: 0.5, carved: true, bays: by({ arch: true, w: 1.5, hi: 12.2, frame: 0.26, posts: 'pilasters', head: 'key' }) },
      { y: [13.3, 17.5], w: 1.3, lo: 14.35, hi: 16.25, head: 'gable', frieze: 0.16, rise: 0.36, out: 0.32, apron: 'balusters', face: 'joints', course: 0.5, bays: by({ w: 1.55 }) },
      { y: [17.5, 21.6], w: 1.25, lo: 18.0, hi: 19.7, frame: 0.17, face: 'joints', course: 0.5 },
      { y: [21.6, 25.0], w: 1.2, lo: 22.5, hi: 24.0, frame: 0.15, bays: by({ arch: true, w: 1.5, lo: 22.2, hi: 24.9, frame: 0.22 }) },
    ];
  })(),
  members: [
    { is: 'belt', y: [4.9, 5.2], d: 0.2 }, { is: 'belt', y: [7.95, 8.4], d: 0.34 }, { is: 'belt', y: [13.0, 13.4], d: 0.26 }, { is: 'belt', y: [17.3, 17.6], d: 0.18 },
    { is: 'cornice', y: [20.3, 21.7], d: 0.85, under: 'corbels', step: 0.6 },
    { is: 'cornice', y: [24.45, 25.1], d: 0.4, under: 'none' },
    ...members,
  ],
});
function shadeOf(wall: string): string { return wall === '#e0cfc6' ? '#d2c0b4' : '#d0c4aa'; }
const lesenes = (at: number[], line?: number): FrontMember => ({ is: 'pilaster', line, at, w: 0.42, y: [21.75, 24.45], d: 0.1, order: 'plain' });
const PMX = ['pmx:19f1b859-f7bd-41c7-b95f-b3ad95e73aab', 'pmx:b43ecc16-7ef1-4609-a7f0-44b022660558', 'shops/shop-63.jpg'];
const N26 = palace('w185698024', '#ddd0c9', '#e5dbd3', [{ edges: [8], n: 7 }, { edges: [7], n: 1 }, { edges: [6, 5, 4, 3, 2], n: 7 }, { edges: [1], n: 7 }], [], [
  lesenes([0.5, 1.5, 2.5, 3.5, 4.5, 5.5], 3), lesenes([0.5, 1.5, 2.5, 3.5, 4.5, 5.5], 2), { is: 'balustrade', y: 25.15, h: 0.95 },
], PMX);
const A27 = [0.12, 0.31, 0.437, 0.563, 0.69, 0.88];
const k27 = (t: number) => spot(A27, t);
const TEAL = 'iron#5f8f8a';
const N27 = palace('r1532200', '#dad4bf', '#e0dac8', [{ edges: [0], at: A27, out: [[-1, k27(0.24), 0.22], [k27(0.76), 6, 0.22]] }], [0, 5], [
  { is: 'quoins', at: [-1, k27(0.2399)], y: [8.4, 20.1], w: 0.95, h: 0.5, m: RUST }, { is: 'quoins', at: [k27(0.7601), 6], y: [8.4, 20.1], w: 0.95, h: 0.5, m: RUST },
  lesenes([1.5, 2.5, 3.5]), { is: 'column', at: [-0.42, 0.72, 4.28, 5.42], r: 0.2, y: [21.8, 24.4], out: 0.24 },
  { is: 'pediment', over: [-0.9, 0.9], y: 25.4, h: 0.95, d: 0.45 }, { is: 'pediment', over: [4.1, 5.9], y: 25.4, h: 0.95, d: 0.45 },
  { is: 'balustrade', over: [0.95, 4.05], y: 25.15, h: 0.95 },
  { is: 'crystal', cage: true, over: [-0.98, k27(0.331)], y: 25.4, h: 5.1, deep: 6.55, m: TEAL }, { is: 'crystal', cage: true, over: [k27(0.763), 5.98], y: 25.4, h: 5.1, deep: 6.45, m: TEAL },
], PMX);
const N28 = palace('r2480083', '#d8d4cc', '#e0dcd3', [{ edges: [14], n: 8 }], [], [
  { is: 'quoins', at: [8], y: [8.4, 20.1], w: 0.95, h: 0.5, m: RUST }, lesenes([0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5]), { is: 'balustrade', y: 25.15, h: 0.95 },
  { is: 'text', s: 'UHRMACHERMEISTER', at: 1.75, y: 7.2, h: 0.5, m: '#e9e6df', z: 0.12 }, { is: 'text', s: 'RUDOLF HÜBNER', at: 5.05, y: 7.2, h: 0.5, m: '#e9e6df', z: 0.12 },
  { is: 'sign', at: 3.5, y: 7.75, sign: { w: 1.35, h: 1.35, s: [], m: '#8d8f8e', ink: '#26282a', shape: 'clock', gap: 0.5 } },
  { is: 'sign', at: 3.5, y: 6.5, sign: { w: 2.6, h: 0.62, s: ['HÜBNER'], m: '#54565a', ink: '#eceae4', gap: 0.9, fill: 0.55 } },
  { is: 'sign', at: -0.7, y: 7.2, sign: { w: 1.9, h: 0.92, s: ['wienerin'], m: '#3c4853', ink: '#d9a441', fill: 0.42 } },
  { is: 'sign', at: -0.7, y: 6.24, sign: { w: 1.9, h: 0.92, s: ['BRAMO'], m: '#e8e8e4', ink: '#4c5a66', fill: 0.5 } },
], PMX);

/** Trattnerhof, two office houses of 1912: flat giant pilasters, close rows of narrow windows, a roof of sheet metal over the shops */
const trattner = (house: string, wall: string, top: number, lines: FrontLine[], members: FrontMember[]): FrontPlan => ({
  house, photos: ['commons:Trattnerhof-01.jpg', 'commons:Wien - Graben - View NE into Trattnerhof.jpg', 'graben/16.jpg'], shop: 4.3, top, wall, trim: wall, rough: wall, sashes: 'sash#4a4640', lines,
  rows: [
    { y: [7.6, 12.0], lo: 9.35, hi: 11.2, frame: 0, sill: false },
    { y: [12.0, 16.2], lo: 13.2, hi: 15.3, frame: 0, sill: false },
    { y: [16.2, 19.4], lo: 16.75, hi: 18.6, frame: 0, sill: false },
    { y: [19.4, 22.6], lo: 19.95, hi: 21.8, frame: 0, sill: false },
    // attic over the main cornice
    { y: [22.6, top], lo: 24.05, hi: 25.85, frame: 0, sill: false },
  ].map((r): FrontRow => ({ ...r, y: r.y as [number, number], w: 0.86, sash: [2, 0] }))
    // under the canopy one wide window of three lights for each group
    .concat({ y: [4.3, 7.6], lo: 4.95, hi: 7.15, frame: 0, sill: true, parts: 3, post: 0.09, sashes: 'sash#d9d9d4', trim: 'sash#d9d9d4' }),
  members: [
    { is: 'canopy', y: [7.6, 8.75], d: 1.25, m: 'metal#7d878b', seams: 0.62 }, { is: 'belt', y: [4.25, 4.5], d: 0.12 }, { is: 'belt', y: [11.75, 12.3], d: 0.35 },
    { is: 'cornice', y: [22.0, 23.25], d: 1.0, under: 'blocks', step: 0.7 }, { is: 'cornice', y: [top - 0.6, top], d: 0.4, under: 'none' }, ...members,
  ],
});
/** `groups` of narrow windows, each `count` strong, over a front `length` metres long */
const groups = (edges: number[], length: number, count: number[], step = 1.22): { line: FrontLine; piers: number[] } => {
  const gap = (length - count.reduce((s, c) => s + c * step, 0)) / (count.length + 1);
  const at: number[] = [], piers: number[] = [gap / 2 / length];
  let x = gap;
  const low = { at: [] as number[], bays: {} as NonNullable<FrontRow['bays']> };
  for (const [k, c] of count.entries()) { low.at.push((x + (c * step) / 2) / length); low.bays[k] = { w: Math.min(c, 4) * step - 0.3 }; for (let i = 0; i < c; i++) at.push((x + (i + 0.5) * step) / length); x += c * step + gap; piers.push((x - gap / 2) / length); }
  return { line: { edges, at, rows: { 5: low } }, piers: piers.map((t) => spot(at, t)) };
};
const giant = (g: ReturnType<typeof groups>, line: number): FrontMember[] => [
  { is: 'pilaster', line, at: g.piers, w: 0.78, y: [12.3, 22.0], d: 0.24, order: 'panel' }, { is: 'pilaster', line, at: g.piers, w: 0.7, y: [8.9, 11.75], d: 0.16, order: 'plain' }, { is: 'pilaster', line, at: g.piers, w: 0.62, y: [4.5, 7.6], d: 0.12, order: 'plain' },
  // slim posts between the windows of a group
  { is: 'pilaster', line, at: g.line.at!.slice(1).map((_, i) => i + 0.5).filter((k) => !g.piers.some((q) => Math.abs(q - k) < 0.2)), w: 0.2, y: [12.9, 21.9], d: 0.1, order: 'plain' },
];
const [G29, G29B, G29C] = [groups([10], 19, [4, 5, 4]), groups([11], 12.9, [4, 4]), groups([13], 39.3, [4, 4, 4, 4, 4, 4, 4])];
const N29 = trattner('w107803498', '#c9c0ae', 27.6, [G29.line, G29B.line, G29C.line], [...giant(G29, 0), ...giant(G29B, 1), ...giant(G29C, 2),
  { is: 'sign', line: 0, at: 0.4, y: 7.3, z: 0.1, sign: { w: 1.9, h: 1.0, s: ['WORSEG', 'WIEN'], m: '#dfe3df', ink: '#3b4a44', shape: 'oval' } },
]);
const [G30, G30B, G30C, G30D] = [groups([7], 13.9, [5, 4]), groups([6], 5.2, [3]), groups([5], 6.1, [3]), groups([8], 13.7, [4, 4])];
const N30 = trattner('w110548897', '#c8c1b1', 26.9, [G30D.line, G30.line, G30B.line, G30C.line], [
  ...giant(G30D, 0), ...giant(G30, 1), ...giant(G30B, 2), ...giant(G30C, 3), { is: 'wall', line: 3, over: [-1, 3], y: [23.4, 26.8], d: -0.45, back: 0.7 },
  { is: 'sign', line: 1, at: 4.5, y: 7.5, z: 0.24, sign: { w: 2.5, h: 0.52, s: ['GERRY WEBER'], m: '#23272a', ink: '#eceae4', fill: 0.56 } },
  { is: 'sign', line: 1, at: 4.5, y: 6.6, z: 0.24, sign: { w: 2.5, h: 0.8, s: ['WIENER STADTBRÄU'], m: '#a8343c', ink: '#f0e8d4', rim: true, fill: 0.5 } },
  { is: 'sign', line: 1, at: -0.75, y: 7.6, z: 0.12, sign: { w: 2.3, h: 0.55, s: ['JANECKA'], m: 'glow#efeee8', ink: '#1d1d1f', fill: 0.62 } },
  { is: 'sign', line: 1, at: -0.75, y: 6.5, z: 0.12, sign: { w: 2.0, h: 0.52, s: ['LONGINES'], m: '#1f2b45', ink: '#e8e6e0' } },
]);

/** Graben 31: smooth pale stone of the fifties, tall windows over the shops, small ones above */
const N31: FrontPlan = {
  house: 'w185832579', photos: ['graben/life-4.jpg', 'pmx:60731d5b-c93c-409c-8afa-7024c4d711bc'], shop: 6.4, top: 28.7, wall: '#dbd7cd', trim: '#d1cdc2', sashes: 'sash#5b5650',
  lines: [{ edges: [3], n: 8 }],
  rows: [
    { y: [6.4, 11.4], w: 1.25, lo: 7.4, hi: 10.3, frame: 0.05, sill: false, rail: true, sash: [2, 0] },
    ...[11.4, 14.8, 18.2, 21.6].map((y): FrontRow => ({ y: [y, y + 3.4], w: 1.0, lo: y + 0.9, hi: y + 2.65, frame: 0.07, sill: false, sash: [2, 0] })),
    { y: [25.0, 28.6], w: 1.0, lo: 25.6, hi: 27.2, frame: 0.07, sill: false, sash: [2, 0] },
  ],
  members: [{ is: 'belt', y: [6.3, 6.6], d: 0.16 }, { is: 'belt', y: [11.2, 11.45], d: 0.1 }, { is: 'cornice', y: [28.05, 28.7], d: 0.5, under: 'none' }],
};

/** Graben 32: grey render, white casements with a slatted rail */
const N32: FrontPlan = {
  house: 'w110548892', photos: ['pmx:60731d5b-c93c-409c-8afa-7024c4d711bc', 'graben/life-4.jpg'], shop: 6.0, top: 25.9, wall: '#c3c4bf', trim: '#dcdbd5', sashes: 'sash#f0f0ed',
  lines: [{ edges: [17], n: 3 }, { edges: [16, 15], n: 2 }, { edges: [14, 13], n: 1 }],
  rows: [6.0, 9.9, 13.8, 17.7].map((y): FrontRow => ({ y: [y, y + 3.9], w: 1.45, lo: y + 0.75, hi: y + 2.85, frame: 0.13, sill: false, sash: [2, 3], rail: true })).concat({ y: [21.6, 25.8], w: 1.45, lo: 22.3, hi: 24.3, frame: 0.13, sill: false, sash: [2, 3], rail: true }),
  members: [{ is: 'belt', y: [5.8, 6.1], d: 0.5 }, { is: 'cornice', y: [25.2, 25.9], d: 0.55, under: 'none' }],
};

export const fronts: FrontPlan[] = [N7, N8, N11, N12, N13, N16, N17, N18, N19, N20, N21, N22, N26, N27, N28, N29, N30, N31, N32];

export const pieces: Pieces = { bee, braun, niche };

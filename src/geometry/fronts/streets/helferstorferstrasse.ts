import type { FrontPlan, Pieces } from '../plan';
import { H3, H6, X3, X6L, X6R, helferstorfer } from './helferstorferstrassePieces';
import { H2, PARTS, block } from './helferstorferstrasseBlock';
import { none, placed, share } from './ringKit';

/** Helferstorferstraße, read off photographs storey by storey; see ../README.md. */

// ---------------------------------------------------------------- no. 3, nine axes, the middle ones between Corinthian pilasters

const bays = (of: number[], w: object): Record<string, object> => Object.fromEntries(of.map((k) => [k, w]));
const N3: FrontPlan = {
  house: 'context-1636', photos: ['commons:Helferstorferstrasse 3.jpg'], shop: -1, open: true, top: 24.4, wall: H3.wall, trim: H3.trim, rough: H3.rough, sashes: H3.sash,
  lines: [{ edges: [12, 13, 14], at: share(X3, H3.L), out: [[2.5, 5.5, 0.25]] }],
  rows: [none,
    { y: [5.05, 9.05], w: 1.32, lo: 6.2, hi: 8.4, face: 'rough', course: 0.4, len: 0.6, deep: 0.07, frame: 0.16, sill: false, bays: bays([3, 4, 5], { apron: 'balusters' }) },
    { y: [9.05, 14.15], w: 1.26, lo: 10.35, hi: 12.4, frame: 0.18, sill: false },
    { y: [14.15, 18.3], w: 1.22, lo: 14.5, hi: 16.55, frame: 0.18, sill: false },
    { y: [18.3, 24.4], w: 1.2, lo: 18.65, hi: 20.95, frame: 0.12, sill: false }],
  members: [...placed('helferstorfer', [['No3', 0]]),
    { is: 'belt', y: [5.02, 5.42], d: 0.34, teeth: true }, { is: 'belt', y: [5.98, 6.18], d: 0.24 }, { is: 'belt', y: [9.0, 9.55], d: 0.46, teeth: true }, { is: 'belt', y: [10.12, 10.33], d: 0.26 }, { is: 'belt', y: [14.1, 14.45], d: 0.32 }, { is: 'belt', y: [18.2, 18.6], d: 0.38, teeth: true },
    { is: 'belt', y: [21.7, 22.05], d: 0.16 }, { is: 'belt', y: [22.35, 22.85], d: 0.3, teeth: true }, { is: 'cornice', y: [23.0, 24.4], d: 1.05, under: 'corbels', step: 0.8 }, { is: 'balustrade', y: 24.5, h: 0.85, z: 0.55 },
    { is: 'sign', at: 2.72, y: 3.75, z: 0.42, sign: { w: 1.05, h: 0.5, s: ['G&N', 'Bilderrahmen'], m: '#d6d5d0', ink: '#2b2b2b', fill: 0.62 } }, { is: 'sign', at: 5.62, y: 3.55, z: 0.1, sign: { w: 0.95, h: 0.5, s: ['antiquariat', 'ankauf und verkauf'], m: '#cfd0cc', ink: '#262626', fill: 0.62 } }],
};

// ---------------------------------------------------------------- no. 6, corner of the Rockhgasse

const six = { frame: 0, sill: false, w: 1.16 } as const;
const N6: FrontPlan = {
  house: 'context-1502', photos: ['commons:Helferstorferstrasse 6 - 1.jpg', 'commons:Helferstorferstrasse 6 - 2.jpg'], shop: -1, open: true, top: 24.05, wall: H6.wall, trim: H6.trim, rough: H6.rough, sashes: H6.sash,
  lines: [{ edges: [0, 1], at: share(X6L, H6.short) }, { edges: [2, 3], rows: { 1: null, 2: null, 3: null, 4: null } }, { edges: [4], at: share(X6R, H6.long) }],
  rows: [none, { ...six, y: [6.2, 9.86], lo: 6.5, hi: 8.56, face: 'rough', course: 0.44, len: 1.3, deep: 0.1 }, { ...six, y: [9.86, 14.35], lo: 10.45, hi: 12.9, face: 'rough', course: 0.44, len: 1.5, deep: 0.07 }, { ...six, y: [14.35, 18.1], lo: 14.75, hi: 16.6, face: 'rough', course: 0.44, len: 1.5, deep: 0.07 }, { ...six, y: [18.1, 24.05], w: 1.1, lo: 18.95, hi: 20.72, face: 'joints', course: 0.44, len: 1.5 }],
  members: [...placed('helferstorfer', [['No6L', 0], ['No6C', 1], ['No6R', 2]]), { is: 'belt', y: [6.18, 6.5], d: 0.22 }, { is: 'belt', y: [9.28, 9.88], d: 0.28, teeth: true }, { is: 'belt', y: [18.08, 18.86], d: 0.34 }, { is: 'belt', y: [21.45, 21.75], d: 0.14 }, { is: 'cornice', y: [22.4, 24.05], d: 0.95, under: 'corbels', step: 0.95 }],
};

// ---------------------------------------------------------------- nos. 2 and 4 with Rockhgasse 2: one house in several parts

const blockParts = ([['RockEnd', PARTS.RockEnd.edges], ['StepD', [1]], ['RockMid', PARTS.RockMid.edges], ['StepE', [3]], ['RockLong', PARTS.RockLong.edges], ['RockBay', PARTS.RockBay.edges], ['Corner', PARTS.Corner.edges], ['Bay', PARTS.Bay.edges], ['StepA', [8]], ['Plain', PARTS.Plain.edges], ['StepB', [10]], ['Middle', PARTS.Middle.edges], ['StepC', [14]], ['Far', PARTS.Far.edges]] as Array<[string, number[]]>);
const wide = { frame: 0, sill: false } as const;
const N24: FrontPlan = {
  house: 'context-1637', photos: ['commons:Helferstorferstrasse 2 - 1.jpg', 'commons:Helferstorferstrasse 2 - 2.jpg', 'commons:Helferstorferstrasse 2 - 3.jpg', 'commons:Giebel Helferstorferstr 4 Rockhgasse 2 vom Juridicum.jpg', 'commons:Wien 01 Rockhgasse b.jpg', 'commons:Wien 01 Rockhgasse e.jpg', 'commons:Wien 01 Helferstorferstraße a.jpg'], shop: -1, open: true, top: 25.05, clear: 28.85, wall: H2.wall, trim: H2.trim, rough: H2.rough, sashes: H2.sash,
  lines: blockParts.map(([k, edges]) => { const p = PARTS[k]; return p ? { edges, at: share([...p.plain, ...p.proud].sort((a, b) => a - b), p.length), ...(p.out ? { out: [p.out] } : {}) } : { edges }; }),
  rows: [none, { ...wide, y: [6.7, 11.5], w: 1.24, lo: 7.7, hi: 10.25, face: 'rough', course: 0.48, len: 1.5, deep: 0.08 }, { ...wide, y: [11.5, 16.3], w: 1.22, lo: 12.52, hi: 14.84, face: 'joints', course: 0.5, len: 1.6 }, { ...wide, y: [16.3, 20.2], w: 1.18, lo: 16.84, hi: 18.78, face: 'joints', course: 0.5, len: 1.6 }, { ...wide, y: [20.2, 25.05], w: 1.06, lo: 20.74, hi: 22.38, face: 'joints', course: 0.5, len: 1.6 }],
  members: [...placed('helferstorferBlock', blockParts.map(([k], i) => [k, i])), { is: 'belt', y: [6.64, 7.04], d: 0.24 }, { is: 'belt', y: [11.28, 11.76], d: 0.44, teeth: true }, { is: 'belt', y: [20.1, 20.52], d: 0.34 }, { is: 'belt', y: [23.55, 23.95], d: 0.28, teeth: true }, { is: 'cornice', y: [24.0, 25.05], d: 0.95, under: 'corbels', step: 0.92 }],
};

export const fronts: FrontPlan[] = [N3, N6, N24];
export const pieces: Pieces = { ...helferstorfer, ...block };

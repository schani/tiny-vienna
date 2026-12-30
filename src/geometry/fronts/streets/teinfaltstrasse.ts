import type { FrontPlan, Pieces } from '../plan';
import { none, setOf } from './suedwestKit';
import { T4, tein4 } from './teinfaltstrasseBay';
import { PAIR, T7, tein7 } from './teinfaltstrasseCorner';
import { T11, tein11 } from './teinfaltstrasseRound';
import { T3, T9, tein } from './teinfaltstrassePieces';

/** Teinfaltstraße between Freyung and Burgtheater, read off photographs storey by storey; see ../README.md. */

const set = setOf('tein');
const share = (x: readonly number[], length: number): number[] => x.map((v) => v / length);
const bare = { frame: 0, sill: false } as const;

// ---------------------------------------------------------------- no. 9

const b9 = { ...bare, w: 1.16, sash: [2, 2] as [number, number] }, pair = { w: 2.2, parts: 2, post: 0.3 };
const N9: FrontPlan = {
  house: 'context-1415', photos: ['commons:Teinfaltstrasse 9.jpg'], shop: -1, open: true, top: 25.35, wall: T9.brick, trim: T9.trim, sashes: T9.sash,
  lines: [{ edges: [0], at: share(T9.axes, T9.length) }],
  rows: [none, { ...b9, y: [5.0, 8.45], wall: T9.low, rough: T9.rock, face: 'rough', course: 0.34, len: 1.0, deep: 0.05, lo: 5.14, hi: 7.0, bays: { 0: pair, 5: pair } }, { ...b9, y: [8.45, 13.2], lo: 9.2, hi: 11.65, bays: { 0: pair, 5: pair } }, { ...b9, y: [13.2, 17.95], w: 1.12, lo: 14.1, hi: 16.4, bays: { 0: { ...pair, w: 2.1 }, 5: { ...pair, w: 2.1 } } }, { ...b9, y: [17.95, 25.35], w: 1.12, lo: 18.72, hi: 20.8, arch: true, bays: { 0: { w: 2.14, parts: 2, post: 0.26 }, 5: { w: 2.14, parts: 2, post: 0.26 } } }],
  members: [...set('Nine', 0), { is: 'cornice', y: [7.8, 8.46], d: 0.45, under: 'blocks', step: 0.69 }, { is: 'belt', y: [17.9, 18.7], d: 0.2 }, { is: 'cornice', y: [23.95, 25.3], d: 0.85, under: 'corbels', step: 0.62, roof: 'metal#6f7276' }, { is: 'quoins', at: [-1, 6], y: [8.5, 21.9], w: 0.85, d: 0.09, h: 0.42 }, { is: 'quoins', at: [0.62, 4.38], y: [8.5, 21.9], w: 0.8, d: 0.09, h: 0.42 }],
};

// ---------------------------------------------------------------- no. 3

const b3 = { ...bare, w: 1.2, sash: [2, 2] as [number, number] }, first = { ...bare, y: [6.0, 9.15] as [number, number], w: 1.5, lo: 6.1, hi: 8.4, sash: [2, 1] as [number, number], face: 'rough' as const, rough: T3.rock, course: 0.42, len: 1.0, deep: 0.05 }, triple = { w: 4.4, sash: [3, 1] as [number, number] };
const N3: FrontPlan = {
  house: 'context-803', photos: ['commons:Teinfaltstrasse 3.jpg'], shop: -1, open: true, top: 26.35, wall: T3.wall, trim: T3.trim, sashes: T3.sash,
  lines: [{ edges: [0], at: share(T3.left, T3.side) }, { edges: [1], at: [] }, { edges: [2, 3, 4], at: share(T3.centre, T3.mid) }, { edges: [5], at: [] }, { edges: [6], at: share(T3.east, T3.right) }],
  rows: [{ ...none, lines: [0, 2, 4] }, { ...first, lines: [0], at: share([2.63, 6.92, 11.21], T3.side), bays: { 1: triple } }, { ...first, lines: [2], at: share([3.41, T3.centre[2], 12.72], T3.mid), bays: { 0: triple, 1: { w: 1.1 }, 2: triple } }, { ...first, lines: [4], at: share([1.17, 5.46, 9.95], T3.right), bays: { 1: triple, 2: { w: 1.9, sash: [1, 1] } } },
    { ...b3, lines: [0, 2, 4], y: [9.15, 13.95], lo: 10.3, hi: 12.92, face: 'rough', rough: T3.rock, course: 0.42, len: 1.3, deep: 0.04 }, { ...b3, lines: [0, 2, 4], y: [13.95, 18.9], lo: 14.82, hi: 17.35, face: 'bands', course: 0.42, deep: 0.03 }, { ...b3, lines: [0, 2, 4], y: [18.9, 22.3], w: 1.16, lo: 19.05, hi: 20.95, face: 'bands', course: 0.42, deep: 0.03 }, { ...b3, lines: [0, 2, 4], y: [22.3, 26.35], w: 1.12, lo: 22.56, hi: 24.22, face: 'bands', course: 0.42, deep: 0.03 },
    { ...bare, lines: [1, 3], at: [], y: [-1, 26.35] }],
  members: [...set('ThreeLeft', 0), ...set('ThreeMiddle', 2), ...set('ThreeRight', 4), { is: 'cornice', y: [8.6, 9.15], d: 0.36, under: 'teeth' }, { is: 'belt', y: [10.08, 10.28], d: 0.14 }, { is: 'cornice', y: [13.4, 14.04], d: 0.42, under: 'blocks', step: 0.95 }, { is: 'belt', y: [22.06, 22.44], d: 0.16 }, { is: 'cornice', y: [24.95, 26.35], d: 0.85, under: 'corbels', step: 0.6, roof: 'metal#4a4c50' },
    ...([[0, -1, 0.95], [0, 4, 0.36], [4, -1, 0.36], [4, 4, 0.95]] as const).map(([line, k, w]) => ({ is: 'quoins' as const, line, at: [k], y: [9.2, 24.9] as [number, number], w, d: 0.1, h: 0.42 }))],
};

// ---------------------------------------------------------------- no. 7, corner of the Rosengasse

const b7 = { ...bare, sash: [2, 2] as [number, number], face: 'joints' as const, course: 0.42, len: 1.3 }, walls7 = { ...b7, lines: [0, 3], ...PAIR }, one7 = (lo: number, hi: number) => ({ 2: { w: 1.05, parts: 1, lo, hi } }), sides7 = (row: object): FrontPlan['rows'] => [0, 3].map((line) => ({ ...walls7, ...row, lines: [line], ...(line === 0 ? { bays: undefined } : {}) }) as FrontPlan['rows'][number]);
const N7: FrontPlan = {
  house: 'context-1412', photos: ['commons:Haus-Teinfaltstraße 7-01.jpg'], shop: -1, open: true, top: 24.85, wall: T7.wall, trim: T7.trim, sashes: T7.sash,
  lines: [{ edges: [26], at: share(T7.pairs, T7.rose) }, { edges: [27], at: [] }, { edges: [28], at: [0.5] }, { edges: [0], at: share(T7.axes, T7.long) }],
  rows: [{ ...none, lines: [0, 2, 3] }, ...sides7({ y: [8.3, 13.2], lo: 9.6, hi: 12.15, arch: true, bays: one7(9.6, 12.15) }), ...sides7({ y: [13.2, 18.0], lo: 13.95, hi: 16.35, arch: true, bays: one7(13.95, 16.35) }), ...sides7({ y: [18.0, 21.4], lo: 18.3, hi: 20.42, bays: one7(18.3, 20.42) }), ...sides7({ y: [21.4, 24.85], lo: 21.6, hi: 23.3, arch: true, bays: { 2: { w: 1.0, parts: 1 } } }),
    { ...b7, lines: [2], at: [], y: [8.8, 21.4] }, { ...b7, lines: [2], y: [21.4, 24.85], w: 1.16, lo: 21.5, hi: 23.28, arch: true }, { ...bare, lines: [1], at: [], y: [-1, 8.3], wall: T7.low }, { ...bare, lines: [1], at: [], y: [8.3, 24.85] }],
  members: [...set('SevenRose', 0), ...set('SevenCorner', 2), ...set('SevenLong', 3), { is: 'cornice', y: [8.16, 8.76], d: 0.4, under: 'none', line: [0, 1, 3] }, { is: 'belt', y: [17.72, 18.02], d: 0.14 }, { is: 'belt', y: [21.2, 21.52], d: 0.16 }, { is: 'cornice', y: [23.95, 24.9], d: 0.75, under: 'corbels', step: 0.95, roof: 'metal#6d6f70' }],
};

// ---------------------------------------------------------------- no. 11 = Löwelstraße 18, round corner with the dome

const w11 = { ...bare, lines: [0, 2], w: T11.w, sash: [2, 2] as [number, number], face: 'joints' as const, course: 0.45, len: 1.2 };
const N11: FrontPlan = {
  house: 'context-1406', photos: ['commons:Teinfaltstrasse 11-Löwelstr.jpg'], shop: -1, open: true, top: 24.9, wall: T11.wall, trim: T11.trim, rough: T11.rough, sashes: T11.sash, clear: 27.2, parts: ['context-1407'],
  lines: [{ edges: [12], at: share(T11.leftX, T11.left) }, { edges: [13, 14, 15, 16, 17, 18], at: [] }, { edges: [0], at: share(T11.rightX, T11.right) }],
  rows: [{ ...none, lines: [0, 1, 2] }, { ...w11, y: [7.0, 7.72], at: [], face: 'plain' }, { ...w11, y: [7.72, 10.6], lo: T11.lo[0], hi: T11.hi[0], face: 'rough', course: 0.4, len: 0.72, deep: 0.05 }, { ...w11, y: [10.6, 12.1], at: [], face: 'plain' },
    { ...w11, y: [12.1, 16.6], lo: T11.lo[1], hi: T11.hi[1] }, { ...w11, y: [16.6, 20.6], lo: T11.lo[2], hi: T11.hi[2] }, { ...w11, y: [20.6, 24.9], lo: T11.lo[3], hi: T11.hi[3] }],
  members: [...set('ElevenLeft', 0), ...set('ElevenCorner', 1), ...set('ElevenRight', 2), ...([
    { is: 'belt', y: [5.62, 5.82], d: 0.05 }, { is: 'cornice', y: [6.3, 6.88], d: 0.3, under: 'teeth' }, { is: 'belt', y: [7.52, 7.8], d: 0.2 }, { is: 'cornice', y: [10.55, 11.55], d: 0.54, under: 'corbels', step: 0.43 }, { is: 'belt', y: [16.5, 16.82], d: 0.2 }, { is: 'belt', y: [20.5, 20.82], d: 0.2, teeth: true }, { is: 'cornice', y: [23.35, 24.92], d: 0.95, under: 'corbels', step: 0.68, roof: 'metal#4b4c47' },
  ] as const).map((v) => ({ ...v, y: [v.y[0], v.y[1]] as [number, number], line: [0, 2] }))],
};

// ---------------------------------------------------------------- no. 4, round bay with herms

const w4 = { ...bare, w: T4.w, sash: [2, 2] as [number, number] };
const N4: FrontPlan = {
  house: 'context-806', photos: ['commons:Teinfaltstrasse 4.jpg'], shop: -1, open: true, top: 26.6, wall: T4.wall, trim: T4.trim, sashes: T4.sash, lines: [{ edges: [1], at: share(T4.axes, T4.length) }],
  rows: [none, { ...w4, y: [9.4, 13.4], lo: T4.lo[0], hi: T4.hi[0] }, { ...w4, y: [13.4, 14.2], at: [] }, { ...w4, y: [14.2, 18.6], lo: T4.lo[1], hi: T4.hi[1], face: 'joints', course: 0.6, len: 9 }, { ...w4, y: [18.6, 22.9], lo: T4.lo[2], hi: T4.hi[2], face: 'joints', course: 0.6, len: 9 }, { ...w4, y: [22.9, 26.6], lo: T4.lo[3], hi: T4.hi[3] }],
  members: [...set('Four', 0), { is: 'belt', y: [4.72, 5.12], d: 0.2 }, { is: 'cornice', y: [8.62, 9.4], d: 0.46, under: 'none' }, { is: 'cornice', y: [13.35, 14.2], d: 0.32, under: 'teeth' }, { is: 'belt', y: [22.88, 23.2], d: 0.22 }, { is: 'cornice', y: [25.6, 26.72], d: 0.85, under: 'none', roof: 'metal#6f7376' }],
};

export const fronts: FrontPlan[] = [N3, N4, N7, N9, N11];
export const pieces: Pieces = { ...tein, ...tein4, ...tein7, ...tein11 };

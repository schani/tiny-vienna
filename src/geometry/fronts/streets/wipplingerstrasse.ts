import type { FrontPlan, Pieces } from '../plan';
import { none, placed, share } from './ringKit';
import { frontsB, wipplingerB } from './wipplingerstrasseB';
import { frontsC, wipplingerC } from './wipplingerstrasseC';
import { frontsD, wipplingerD } from './wipplingerstrasseD';
import { X6S } from './schultergasseYard';
import { JOR, W3, W5, X3, X5, wipplingerA } from './wipplingerstrassePieces';

const S = 'wipplinger';
/** pairs of lights at the given axes in the storeys `rows` */
const pairs = (rows: number[], axes: number[], w: number, more: Record<string, null> = {}): NonNullable<FrontPlan['lines'][number]['rows']> => Object.fromEntries(rows.map((r) => [r, { bays: { ...Object.fromEntries(axes.map((a) => [a, { w, parts: 2, post: 0.36 }])), ...more } }]));
const NO5: FrontPlan = {
  house: 'context-1681', photos: ['commons:Haus-Wipplingerstraße 5-01.jpg', 'commons:Wipplinger Straße 5.jpg', 'commons:Wien 01 Schultergasse a.jpg'], shop: -1, open: true, top: 24.6, wall: W5.wall, trim: W5.trim, rough: W5.rough, sashes: W5.sash,
  lines: [{ edges: [13], at: share(X5, 14.15), rows: pairs([1, 2, 3, 4], [4], 1.86) }, { edges: [0] }, { edges: [1], at: [0.5], rows: { ...pairs([1, 2, 4], [0], 1.86), 3: { bays: { 0: null } } } }, { edges: [2] }, { edges: [3], at: share(JOR, 10.21), rows: pairs([3, 4], [0, 2], 1.86, { 1: null }) }, { edges: [4] }, { edges: [5], at: [0.5], rows: pairs([1, 2, 3, 4], [0], 1.86) }, { edges: [6], at: [0.5] }, { edges: [7], at: X6S, rows: pairs([1, 2, 3, 4], [0], 1.86) }],
  rows: [none,
    ...([[[7.7, 12.9], 8.95, 11.3], [[12.9, 17.1], 13.25, 15.4], [[17.1, 20.65], 17.4, 19.25], [[20.65, 24.6], 20.88, 22.7]] as Array<[[number, number], number, number]>).map(([y, lo, hi]) => ({ y, lo, hi, w: 1, frame: 0, sill: false, face: 'joints' as const, course: 0.45, len: 1.5 })),
  ],
  members: [...placed(S, [['No5', 0], ['No5C', 1], ['No5J1', 2], ['No5S1', 3], ['No5J2', 4], ['No5S2', 5], ['No5J3', 6]]), { is: 'piece', name: 'sg6nose', line: 7, at: -1, y: 0 }, { is: 'piece', name: 'sg6', line: 8, at: -1, y: 0 }, { is: 'belt', y: [7.6, 8.16], d: 0.36, teeth: true }, { is: 'belt', y: [12.86, 13.0], d: 0.12 }, { is: 'belt', y: [17.0, 17.26], d: 0.18 }, { is: 'belt', y: [20.55, 20.82], d: 0.2 }, { is: 'cornice', y: [23.5, 24.6], d: 0.9, under: 'corbels', step: 0.56, roof: 'metal#8c9599' }],
};
const NO3: FrontPlan = {
  house: 'context-1680', photos: ['commons:Haus-Wipplingerstraße 3-01.jpg', 'commons:Wipplingerstraße 3, Vienna, 2018.jpg', 'commons:Wien-Innenstadt, die Schultergasse.JPG'], shop: -1, open: true, top: 25.1, wall: W3.wall, trim: W3.trim, rough: W3.rough, sashes: W3.sash,
  lines: [{ edges: [9], at: share(X3, 16.93) }, { edges: [3], at: [0.5], rows: { 1: null, 2: null, 3: null, 4: null } }],
  rows: [none, ...([[[7.4, 12.4], 8.6, 10.95], [[12.4, 17.0], 13.03, 15.13], [[17.0, 20.5], 17.25, 19.2], [[20.5, 25.1], 21.2, 22.95]] as Array<[[number, number], number, number]>).map(([y, lo, hi]) => ({ y, lo, hi, w: 0.95, frame: 0, sill: false, face: 'joints' as const, course: 0.45, len: 1.5, lines: [0] }))],
  members: [...placed(S, [['No3', 0]]), { is: 'piece', name: 'sg4', line: 1, at: -1, y: 0 }, { is: 'belt', line: 0, y: [7.34, 7.82], d: 0.4 }, { is: 'belt', line: 0, y: [12.3, 12.42], d: 0.1 }, { is: 'belt', line: 0, y: [16.66, 17.08], d: 0.26, teeth: true }, { is: 'cornice', line: 0, y: [24.0, 25.1], d: 0.95, under: 'corbels', step: 0.6, roof: W3.copper }],
};

export const fronts: FrontPlan[] = [NO5, NO3, ...frontsB, ...frontsC, ...frontsD];
export const pieces: Pieces = { ...wipplingerA, ...wipplingerB, ...wipplingerC, ...wipplingerD };

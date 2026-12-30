import type { FrontPlan, Pieces } from '../plan';
import { L14, L16, bank } from './loewelstrasseBank';
import { L12, L6, PARTS12, loewel } from './loewelstrassePieces';
import { none, setOf } from './suedwestKit';

/** Löwelstraße between Ballhausplatz and Teinfaltstraße, read off photographs storey by storey; see ../README.md. */

const set = setOf('loewel');
const share = (x: readonly number[], length: number): number[] => x.map((v) => v / length);
const bare = { frame: 0, sill: false } as const;

// ---------------------------------------------------------------- no. 12 with its fronts in Schenkenstraße and Bankgasse

const wide = PARTS12.flatMap((p, i) => (p.wing.axes.length ? [i] : [])), narrow = PARTS12.flatMap((p, i) => (p.wing.axes.length ? [] : [i])), corner = PARTS12.findIndex((p) => p.name === 'Corner'), rest = wide.filter((i) => i !== corner), two = share([L12.corner[0], L12.corner[2]], 9.97);
const w12 = { ...bare, lines: wide, sash: [2, 2] as [number, number] };
const N12: FrontPlan = {
  house: 'context-798', photos: ['commons:Haus-Löwelstraße 12-01.jpg', 'commons:Löwelstraße 12 from Palace of Justice, Vienna.jpg', 'commons:Wien, Josef-Meinrad-Platz, Blick zur Bankgasse.JPG', 'commons:Wien 01 Bankgasse b.jpg'], shop: -1, open: true, top: 24.15, wall: L12.wall, trim: L12.trim, sashes: L12.sash,
  lines: PARTS12.map(({ edges, wing }) => ({ edges, at: wing.axes.length ? share(wing.axes, wing.length) : [] })),
  rows: [none, { ...w12, y: [6.25, 10.1], w: 1.2, lo: 7.4, hi: 9.35, face: 'joints', course: 0.52, len: 1.5 }, { ...w12, y: [10.1, 16.0], w: 1.3, lo: 11.55, hi: 14.0, frame: 0.17 },
    { ...w12, lines: rest, y: [16.0, 19.6], w: 1.2, lo: 16.4, hi: 18.45, frame: 0.16 }, { ...w12, lines: rest, y: [19.6, 24.15], w: 1.16, lo: 20.15, hi: 22.15 }, { ...w12, lines: [corner], at: two, y: [16.0, 19.6], w: 1.3, lo: 16.1, hi: 18.45, frame: 0.16 }, { ...w12, lines: [corner], at: two, y: [19.6, 24.15], w: 1.16, lo: 20.15, hi: 22.15 },
    { ...bare, lines: narrow, at: [], y: [6.25, 10.1], face: 'joints', course: 0.52, len: 1.5 }, { ...bare, lines: narrow, at: [], y: [10.1, 24.15] }],
  members: [...PARTS12.flatMap((p, i) => set(`Twelve${p.name}`, i)), { is: 'belt', y: [6.15, 6.55], d: 0.24 }, { is: 'belt', y: [7.14, 7.36], d: 0.12 }, { is: 'cornice', y: [9.98, 10.62], d: 0.5, under: 'blocks', step: 0.42 }, { is: 'belt', y: [11.3, 11.52], d: 0.12 }, { is: 'belt', y: [16.04, 16.32], d: 0.16 }, { is: 'cornice', y: [23.3, 24.15], d: 0.95, under: 'corbels', step: 0.62, roof: 'metal#5a524d' },
    ...[1, 5, 8, 11, 15].map((line) => ({ is: 'quoins' as const, line, at: [-1, line === corner ? 3 : 1], y: [6.6, 9.95] as [number, number], w: 1.05, d: 0.08, h: 0.42 })), ...[1, 5, 8, 11, 15].map((line) => ({ is: 'quoins' as const, line, at: [-1, line === corner ? 3 : 1], y: [10.66, 22.7] as [number, number], w: 1.0, d: 0.08, h: 0.42 }))],
};

// ---------------------------------------------------------------- no. 6, Palais Montenuovo

const w6 = { ...bare, lines: [1, 2], w: 1.15, sash: [2, 2] as [number, number] }, front6 = share(L6.axes, L6.long), side6 = share(L6.sides, L6.side), second = L6.sides.slice(0, 4);
const N6: FrontPlan = {
  house: 'context-221', photos: ['commons:Haus-Löwelstraße 6-01.jpg', 'commons:AT-40775 Wien - Innere Stadt - Löwelstraße 6 - 01.JPG', 'commons:Wien 01 Metastasiogasse a.jpg'], shop: -1, open: true, top: 16.7, wall: L6.wall, trim: L6.trim, sashes: L6.sash,
  lines: [{ edges: [8], at: [] }, { edges: [9], at: front6 }, { edges: [10], at: side6 }],
  rows: [none, { ...w6, y: [4.56, 9.2], lo: 5.78, hi: 8.32 }, { ...w6, lines: [1], y: [9.2, 13.9], lo: 9.95, hi: 12.5, bays: { 2: { lo: 9.66, hi: 12.5 } } }, { ...w6, lines: [2], at: share([...second, (L6.sides[4] + L6.sides[5]) / 2], L6.side), y: [9.2, 13.9], lo: 9.95, hi: 12.5, bays: { 4: { w: 4.0, parts: 3, post: 0.3 } } }, { ...w6, y: [13.9, 16.7], w: 1.1, lo: 14.62, hi: 16.06 }, { ...bare, lines: [0], at: [], y: [4.56, 16.7] }],
  members: [...set('SixNook', 0), ...set('SixFront', 1), ...set('SixSide', 2), { is: 'belt', y: [3.98, 4.14], d: 0.09, m: L6.low }, { is: 'cornice', y: [4.52, 5.0], d: 0.36, under: 'none', m: L6.low }, { is: 'belt', y: [5.5, 5.72], d: 0.14 }, { is: 'belt', y: [13.9, 14.5], d: 0.12 }, { is: 'cornice', y: [16.12, 16.75], d: 0.62, under: 'none', roof: 'metal#6e6a66' }],
};

// ---------------------------------------------------------------- no. 14 and 16, seat of the cooperatives

const w14 = { ...bare, lines: [2, 4], w: L14.w, sash: [2, 2] as [number, number], wall: L14.wall }, w16 = { ...bare, lines: [0], w: L16.w, sash: [2, 2] as [number, number] }, joints = { face: 'joints' as const, course: 0.45, len: 1.2 }, rough = { face: 'rough' as const, course: 0.42, len: 0.8, deep: 0.05 }, wide14 = { ...bare, lines: [3], w: 1.38, sash: [2, 2] as [number, number], wall: L14.wall };
const N14: FrontPlan = {
  house: 'context-808', photos: ['commons:Wien-Loewelstrasse-04-2013-gje.jpg', 'commons:Wien-Loewelstrasse-02-2013-gje.jpg', 'commons:Wien-Innenstadt, die Löwelstraße.JPG', 'commons:Wien 01 Löwelstraße a.jpg'], shop: -1, open: true, top: 25.5, wall: L16.wall, trim: L16.trim, rough: L16.rough, sashes: L16.sash,
  lines: [{ edges: [1], at: share(L16.axes, L16.length) }, { edges: [2], at: [] }, { edges: [3], at: share(L14.axes, L14.front) }, { edges: [4], at: [0.5] }, { edges: [5], at: share(L14.sides, L14.side) }],
  rows: [{ ...none, lines: [0, 2, 3, 4] }, { ...bare, lines: [1], at: [], y: [-1, 25.5] },
    { ...w16, y: [5.9, 9.7], lo: L16.lo[0], hi: L16.hi[0], ...rough }, { ...w16, y: [9.7, 10.4], at: [] }, { ...w16, y: [10.4, 15.7], lo: L16.lo[1], hi: L16.hi[1], ...joints }, { ...w16, y: [15.7, 19.6], lo: L16.lo[2], hi: L16.hi[2], ...joints }, { ...w16, y: [19.6, 20.5], at: [] }, { ...w16, y: [20.5, 25.5], lo: L16.lo[3], hi: L16.hi[3], arch: true, w: 1.05 },
    { ...w14, y: [5.9, 9.7], lo: L14.lo[0], hi: L14.hi[0], ...rough, wall: L14.trim }, { ...w14, y: [9.7, 11.2], at: [], wall: L14.trim }, { ...w14, y: [11.2, 16.2], lo: L14.lo[1], hi: L14.hi[1], ...joints }, { ...w14, y: [16.2, 20.9], lo: L14.lo[2], hi: L14.hi[2], ...joints }, { ...w14, y: [20.9, 25.5], lo: L14.lo[3], hi: L14.hi[3], ...joints },
    { ...wide14, y: [5.9, 9.7], lo: L14.lo[0], hi: L14.hi[0], ...rough, wall: L14.trim }, { ...wide14, at: [], y: [9.7, 20.9] }, { ...wide14, y: [20.9, 25.5], lo: L14.lo[3], hi: L14.hi[3], ...joints }],
  members: [...set('Sixteen', 0), ...set('Step', 1), ...set('Fourteen', 2), ...set('FourteenCorner', 3), ...set('FourteenSide', 4),
    { is: 'belt', y: [5.05, 5.25], d: 0.06 }, { is: 'cornice', y: [5.28, 5.92], d: 0.3, under: 'teeth' }, { is: 'belt', y: [6.44, 6.68], d: 0.18 }, { is: 'cornice', y: [9.72, 10.42], d: 0.5, under: 'corbels', step: 0.43, line: 0 }, { is: 'cornice', y: [9.75, 10.7], d: 0.5, under: 'corbels', step: 0.43, line: [1, 2, 4] },
    { is: 'cornice', y: [19.55, 20.5], d: 0.42, under: 'teeth', line: 0 }, { is: 'belt', y: [16.12, 16.46], d: 0.18, line: [2, 4] }, { is: 'belt', y: [20.76, 21.05], d: 0.18, teeth: true, line: [2, 3, 4] }, { is: 'cornice', y: [24.2, 26.02], d: 0.98, under: 'corbels', step: 0.62, roof: 'metal#7c807d', line: 0 }, { is: 'cornice', y: [23.98, 25.52], d: 0.9, under: 'corbels', step: 0.62, roof: 'metal#7c807d', line: [2, 3, 4] }],
};

export const fronts: FrontPlan[] = [N12, N6, N14];
export const pieces: Pieces = { ...loewel, ...bank };

import type { FrontPlan, Pieces } from '../plan';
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

export const fronts: FrontPlan[] = [N12, N6];
export const pieces: Pieces = loewel;

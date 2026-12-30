import type { Pt2 } from '../../../types';
import type { FrontLine, FrontMember, FrontPlan, FrontRow, Pieces } from '../plan';
import type { Mat, Part, Win } from '../../heroes/iconicKit';
import { caryatid } from '../../heroes/palaceKit';
import { festoon, mask, rosette } from '../../heroes/ringOrnament';
import { basket, peak, swing } from './hoodKit';
import { bay, type BayFloor, loft } from './houseKit';
import { all, curl, type Draw, ground, type Hole, sprig } from './laneKit';
import { NONE, place } from './lineKit';

/** Judenplatz 9 of 1883, the other side of Wipplingerstraße 13: four axes that lie back (most of them in the record of that house) and three that stand forward, with a bay on two women. */
export const pieces: Pieces = {};
const W = '#d6d0bf', T = '#dad5c6', SH = '#c8c2b1', CAP = 'metal#8a8f8f', S = 'sash#4a302a', L = 8.29;
/** the axes that lie back, and those of the part with the bay */
const A = [1.3, 3.45, 5.6, 7.7], B = place(1, 7.73, [1.5, 3.87, 6.24]), C = 3.87;

/** blocks of rough stone on a pier beside the windows of the mezzanine */
const rustic = (p: Part, x: number, w: number): void => { p.box(T, x - w / 2, x + w / 2, 4.95, 8.35, 0, 0.09, true); for (let k = 0; k < 8; k++) p.box(k % 2 ? '#cdc7b6' : T, x - w / 2 - 0.05, x + w / 2 + 0.05, 5.12 + k * 0.36, 5.31 + k * 0.36, 0.09, 0.17, true); p.box(T, x - w / 2 - 0.07, x + w / 2 + 0.07, 8.02, 8.35, 0, 0.17, true); };
const mezz = (p: Part, long: number, xs: number[], piers: number[], bare = false): void => {
  const wins = xs.map((x): Win => ({ x, w: 1.02, lo: 5.25, hi: 7.85 })); p.wall(W, 0, long, 4.6, 8.9, wins, 0, 0.3);
  for (const v of wins) { p.casement(v, -0.16, S, 2, 0); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI / 2, b = ((k + 1) / 4) * Math.PI / 2, r = 0.2, e = v.x + s * 0.51, P = (t: number): [number, number, number] => [e - s * r * (1 - Math.cos(t)), 7.85 - r * (1 - Math.sin(t)), -0.02], c: [number, number, number] = [e, 7.85, -0.02]; if (s > 0) p.tri(W, c, P(b), P(a)); else p.tri(W, c, P(a), P(b)); } p.box(T, v.x - 0.6, v.x + 0.6, 5.12, 5.25, 0, 0.12, true); }
  if (!bare) piers.forEach((x) => rustic(p, x, 0.62));
  p.box(T, 0, long, 4.6, 4.95, 0, 0.16, true); p.box(T, 0, long, 8.35, 8.62, 0, 0.1, true); p.box(T, 0, long, 8.72, 8.92, 0, 0.32, true); p.box(CAP, 0, long, 8.92, 8.96, 0, 0.36, true); p.detail(0.08, () => { for (let x = 0.08; x < long; x += 0.2) p.box(T, x, x + 0.1, 8.6, 8.72, 0, 0.2); });
};
/** dress of the storeys at one axis */
const axis = (p: Part, x: number, first = true, second = true): void => {
  const flank = (y0: number, y1: number, w: number): void => { for (const s of [-1, 1]) { const u = x + s * 0.72; p.box(T, u - w / 2, u + w / 2, y0, y1, 0, 0.1); p.box(T, u - w / 2 - 0.05, u + w / 2 + 0.05, y1 - 0.2, y1, 0, 0.17, true); p.box(T, u - w / 2 - 0.05, u + w / 2 + 0.05, y0, y0 + 0.16, 0, 0.16, true); p.detail(0.06, () => { rosette(p, T, u, (y0 + y1) / 2, 0.1, 0.07, 0.03); sprig(p, SH, u, (y0 + y1) / 2 + 0.12, Math.PI / 2, 0.42, 0.12, 0.1); sprig(p, SH, u, (y0 + y1) / 2 - 0.12, -Math.PI / 2, 0.42, 0.12, 0.1); curl(p, T, u, y1 - 0.32, 0.07, 1, 0.1, 0.17); }); } };
  const shield = (y: number): void => { p.box(T, x - 0.5, x + 0.5, y - 0.26, y + 0.26, 0, 0.04); p.box(SH, x - 0.42, x + 0.42, y - 0.19, y + 0.19, 0.04, 0.045); p.prism(T, [[x - 0.24, y], [x - 0.12, y - 0.13], [x + 0.12, y - 0.13], [x + 0.24, y], [x + 0.12, y + 0.13], [x - 0.12, y + 0.13]], 0.045, 0.09); };
  if (first) { shield(9.42); flank(9.85, 12.3, 0.24); p.box(T, x - 0.86, x + 0.86, 12.3, 12.68, 0, 0.12); p.detail(0.08, () => { for (let k = 0; k < 6; k++) p.box(T, x - 0.72 + k * 0.26, x - 0.6 + k * 0.26, 12.44, 12.64, 0.12, 0.24); }); peak(p, T, CAP, x, 12.68, 1.95, 0.55, 0.36); }
  if (second) { p.box(T, x - 0.72, x + 0.72, 14.32, 14.46, 0, 0.18, true); p.detail(0.06, () => { for (const s of [-1, 1]) { curl(p, T, x + s * 0.34, 14.14, 0.1, s, 0, 0.09); sprig(p, T, x + s * 0.08, 14.12, s > 0 ? 0 : Math.PI, 0.26, 0.12, 0.01, 0.05); } }); flank(14.5, 16.5, 0.18); p.box(T, x - 0.62, x + 0.62, 16.5, 16.78, 0, 0.06); mask(p, T, x, 16.72, 0.07, 0.42); swing(p, T, CAP, x, 16.86, 1.85, 0.42, 0.34, 'gable', 0.24); }
  p.box(T, x - 0.72, x + 0.72, 18.18, 18.32, 0, 0.16, true); p.detail(0.06, () => festoon(p, T, x - 0.45, x + 0.45, 18.1, 0.04, 0.14, 0.035)); for (const s of [-1, 1]) p.box(T, x + s * 0.64 - 0.08, x + s * 0.64 + 0.08, 18.32, 20.4, 0, 0.07); rosette(p, T, x, 20.42, 0.05, 0.2, 0.07); swing(p, T, CAP, x, 20.38, 1.75, 0.26, 0.3, 'round', 0.22);
  // attic: a blind arch over each window with a carved key, panels in the belt below
  p.box(T, x - 0.5, x + 0.5, 21.32, 21.62, 0, 0.1); p.detail(0.06, () => { for (let k = 0; k < 9; k++) p.box(SH, x - 0.42 + k * 0.1, x - 0.38 + k * 0.1, 21.37, 21.57, 0.1, 0.12); }); for (const [r, d] of [[0.68, 0.06], [0.84, 0.11]] as Pt2[]) p.arc(T, x, 23.3, r, r + 0.11, 0, d, 0, Math.PI, 16); for (const s of [-1, 1]) p.box(T, x + s * 0.85 - 0.1, x + s * 0.85 + 0.1, 21.85, 23.3, 0, 0.08); p.prism(T, [[x - 0.17, 23.62], [x + 0.17, 23.62], [x + 0.24, 24.08], [x - 0.24, 24.08]], 0, 0.16); mask(p, T, x, 23.86, 0.16, 0.28);
};
/** hanging volutes on the piers of the attic */
const drops = (p: Part, xs: number[]): void => { for (const x of xs) { p.box(T, x - 0.17, x + 0.17, 21.85, 24.2, 0, 0.08); p.box(T, x - 0.22, x + 0.22, 23.7, 24.2, 0, 0.2, true); p.detail(0.06, () => { for (let k = 0; k < 7; k++) p.ball(T, [x, 23.55 - k * 0.15, 0.1], [0.1 - k * 0.011, 0.075, 0.07], 6); curl(p, T, x, 23.88, 0.12, 1, 0.2, 0.28); }); } };
const LOW = { wall: W, h: 0.42, d: 0.06, gap: 0.05, foot: 0.6, footM: '#aaa598', footD: 0.1 };
const shop = (x: number, w: number, kind: NonNullable<Hole['kind']>, enter = false): Hole => ({ x, w, lo: enter ? undefined : 0.5, hi: 3.5, rise: 0.3, is: 'shop', kind, enter, m: 'sash#3a2d29', trim: 0.14, tm: T, td: 0.05, deep: 0.34 });
pieces.jnBack = all(ground(L, 4.6, [shop(1.3, 1.45, 'art'), shop(3.45, 1.45, 'art', true), shop(5.6, 1.45, 'restaurant'), shop(7.55, 1.15, 'restaurant', true)], LOW), (p) => { mezz(p, L, A, [0.3, 2.38, 4.53, 6.65]); for (const x of A) axis(p, x); drops(p, [0.25, 2.38, 4.53, 6.65]); p.box('sash#a5322c', 4.42, 4.48, 3.55, 4.2, 0.1, 0.8); });
pieces.jnNook = all(ground(1.3, 4.6, [], LOW), (p) => { mezz(p, 1.3, [], [0.4]); drops(p, [0.35]); });
pieces.jnStep = all(ground(0.75, 4.6, [], LOW), (p) => mezz(p, 0.75, [], [0.37], true));
const RING: Pt2[] = ([[-1.5, 0], [-0.86, 0.92], [0.86, 0.92], [1.5, 0]] as Pt2[]).map(([x, z]) => [C + x, z]);
const women: Draw = (p) => {
  // bowl with ribs on the heads of two women on tapering posts
  const bowl: Pt2[] = Array.from({ length: 13 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 12; return [C + Math.sin(a) * 1.42, Math.max(0, Math.cos(a)) ** 0.6 * 0.98]; });
  loft(p, T, bowl, C, 0, [[8.08, 0.42], [8.2, 0.62], [8.42, 0.8], [8.66, 0.92], [8.92, 1]]); p.volume(bowl, 8.92, 9.12, T, T); p.detail(0.05, () => { for (let i = 1; i < 12; i++) { const [x, z] = bowl[i], P = (y: number, s: number): [number, number, number] => [C + (x - C) * s, y, z * s + 0.02]; p.limb(T, P(8.1, 0.44), P(8.42, 0.81), 0.025, 0.035, 5); p.limb(T, P(8.42, 0.81), P(8.88, 0.99), 0.035, 0.04, 5); } });
  for (const s of [-1, 1] as const) { const x = C + s * 0.92; p.box(T, x - 0.24, x + 0.24, 4.95, 5.3, 0, 0.56, true); p.prism(T, [[x - 0.11, 5.3], [x + 0.11, 5.3], [x + 0.21, 6.75], [x - 0.21, 6.75]], 0, 0.42); p.box(T, x - 0.26, x + 0.26, 6.68, 6.8, 0, 0.5, true); caryatid(p, T, x, 6.2, 0.36, 1.95, 0, s); p.box(T, x - 0.28, x + 0.28, 8.02, 8.36, 0, 0.62, true); }
};
const fl = (y: [number, number], lo: number, hi: number, more: Partial<BayFloor>): BayFloor => ({ y, lo, hi, wins: { 0: 0.66, 1: 1.05, 2: 0.66 }, frame: 0.1, below: 'panel', ...more });
pieces.jnFore = all(ground(7.73, 4.6, [shop(1.35, 1.5, 'restaurant'), { x: C, w: 1.8, hi: 3.75, is: 'gate', m: 'sash#4e3326', fan: 2.75, leaves: 2, trim: 0.2, tm: T, td: 0.08, key: true, deep: 0.45 }, shop(6.4, 1.5, 'restaurant', true)], LOW), (p) => {
  mezz(p, 7.73, B.xs, [0.4, 2.68, 5.06, 7.33]); for (const s of [-1, 1]) { const x = C + s * 1.42; p.box(T, x - 0.24, x + 0.24, 0, 0.8, 0, 0.5, true); p.lathe(T, [[0.2, 0.8], [0.2, 0.95], [0.165, 1.0], [0.16, 2.0], [0.14, 3.5], [0.2, 3.6], [0.2, 3.75]], x, 0.26, 14); p.box(T, x - 0.27, x + 0.27, 3.75, 4.6, 0, 0.55, true); } p.box(T, C - 1.75, C + 1.75, 4.45, 4.98, 0, 0.62, true); women(p, { x0: 0 } as never);
  axis(p, B.xs[0]); axis(p, B.xs[2]); axis(p, C, false, false); drops(p, [0.3, 2.68, 5.06, 7.43]);
  bay(p, { ring: RING, wall: W, trim: T, sash: S, floors: [fl([9.12, 13.35], 10.0, 12.3, { ledge: [0.5, 0.36], more: (t, long, i) => { if (i === 1) { t.box(T, 0.12, long - 0.12, 12.42, 12.76, 0, 0.05); festoon(t, T, 0.35, long - 0.35, 12.68, 0.06, 0.14, 0.04); } } }), fl([13.35, 17.3], 14.4, 16.4, { ledge: [0.5, 0.42], more: (t, long, i) => { if (i === 1) festoon(t, T, 0.35, long - 0.35, 16.72, 0.04, 0.14, 0.04); } })] });
  peak(p, T, CAP, C, 13.05, 1.7, 0.45, 1.16); p.volume(RING, 17.28, 17.42, T, 'metal#9aa09e'); basket(p, 'iron#26272a', undefined, C, 17.42, 1.9, 0.86, 0.92, 0.14); p.detail(0.05, () => { for (let k = 0; k < 26; k++) sprig(p, k % 3 ? '#4d6140' : '#617549', C - 0.85 + (k % 13) * 0.05, 17.6 + (k % 5) * 0.12, k * 1.7, 0.3, 0.12, 0.8, 0.05); });
});
const rows = (n: number): FrontRow[] => ([[[8.9, 13.4], 9.95, 12.25], [[13.4, 17.6], 14.5, 16.45], [[17.6, 21.05], 18.35, 20.15], [[21.05, 25.3], 21.95, 23.55]] as Array<[Pt2, number, number]>).map(([y, lo, hi], k): FrontRow => ({ y, lo, hi, w: 1.0, frame: k ? 0.08 : 0.1, head: 'none', sill: false, sash: [2, 0], face: 'joints', course: 0.42, deep: 0.02, ...(n && k < 2 ? { bays: { 1: null } } : {}) }));
/** for the plan of the house in the Wipplingerstraße, whose record holds this part: the line and its piece */
export const nineLine: FrontLine = { edges: [15], at: A.map((x) => x / L), rows: Object.fromEntries(rows(0).map((r, k) => [k + 1, { ...r, wall: W, trim: T, sashes: S }])) };
export const nineMembers: FrontMember[] = [{ is: 'piece', name: 'jnBack', line: 1, at: -1, y: 0 }, { is: 'belt', line: 1, y: [21.05, 21.3], d: 0.26 }, { is: 'belt', line: 1, y: [21.66, 21.84], d: 0.2 }, { is: 'cornice', line: 1, y: [24.15, 25.2], d: 0.95, under: 'corbels', step: 0.58, roof: CAP }];
const NINE: FrontPlan = {
  house: 'context-1676', photos: ['commons:Wien-Innenstadt, Haus Judenplatz 9.JPG'], shop: -1, open: true, bare: [0, 1, 2], top: 25.3, base: W, wall: W, trim: T, sashes: S,
  lines: [{ edges: [0], at: [0.5], rows: Object.fromEntries([1, 2, 3, 4].map((k) => [k, { at: [] }])) }, { edges: [1], at: [0.5], rows: Object.fromEntries([1, 2, 3, 4].map((k) => [k, { at: [] }])) }, { edges: [2], at: B.at }],
  rows: [NONE, ...rows(1)],
  members: [{ is: 'piece', name: 'jnNook', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'jnStep', line: 1, at: -1, y: 0 }, { ...B.put('jnFore'), line: 2 } as FrontMember, { is: 'belt', line: [0, 1, 2], y: [21.05, 21.3], d: 0.26 }, { is: 'belt', line: [0, 1, 2], y: [21.66, 21.84], d: 0.2 }, { is: 'cornice', line: [0, 1, 2], y: [24.15, 25.2], d: 0.95, under: 'corbels', step: 0.58, roof: CAP }],
};
export const fronts: FrontPlan[] = [NINE];

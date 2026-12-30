import type { FrontMember, FrontPlan, Pieces } from '../plan';
import type { Mat, Part, Win } from '../../heroes/iconicKit';
import type { DisplayTile } from '../../shopRooms';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance } from './laneKit';
import { NONE, place } from './lineKit';

/** Goldschmiedgasse 7 at the corner of the Trattnerhof: a business house in buff stone, two storeys of show windows between round piers, a pent roof of slate, tall windows in groups of two and three between slim shafts. */
export const pieces: Pieces = {};
const S = '#c1b6a3', S2 = '#b3a894', S3 = '#c9bfae', IRON: Mat = 'sash#2b2826', SASH: Mat = 'sash#4a4640', PALE: Mat = 'sash#bdbcb6', TOP = 26.4, GLASS = '#353d42';
const LG = 14.05, LT = 36.09, ROWS: Array<[number, number]> = [[13.85, 16.25], [17.65, 20.0], [21.3, 23.55]];
interface Group { x: number; w: number; n: number }
/** a group of windows over all storeys: slim round shafts between them, sunk panels under them, small lights with rings of lead on top */
const group = (p: Part, { x, w, n }: Group): void => {
  const c = w / n, one = c - 0.42; for (let i = 0; i < n; i++) { const m = x - w / 2 + c * (i + 0.5); for (const [k, [lo, hi]] of [[9.85, 12.1] as [number, number], ...ROWS].entries()) { const v: Win = { x: m, w: one, lo, hi }; p.pane(v, -0.3, SASH, one > 1.6 ? 4 : 2, 0, 0.06, GLASS); p.box(SASH, m - one / 2, m + one / 2, hi - 0.62, hi - 0.55, -0.3, -0.24, true); p.detail(0.03, () => { for (let j = 0; j < Math.round(one / 0.3); j++) p.arc('metal#8b8a83', m - one / 2 + 0.15 + j * 0.3, hi - 0.3, 0.075, 0.095, -0.24, -0.23, 0, Math.PI * 2, 9); }); if (chance(k * 5 + i, Math.round(x * 7)) > 0.6) p.box('#b9b5a8', m - one / 2 + 0.06, m + one / 2 - 0.06, hi - 0.7 - chance(i, k) * 0.9, hi - 0.66, -0.25, -0.23); } }
  for (let i = 1; i < n; i++) { const m = x - w / 2 + c * i; stamp(p, 'g7 shaft', m, 0, 0, (q) => { q.lathe(S3, [[0.17, 13.1], [0.17, 13.35], [0.115, 13.5], [0.105, 23.4], [0.15, 23.55], [0.19, 23.75], [0.19, 23.9]], 0, 0.06, 10); }); }
  for (const [a, b] of [[16.5, 17.35], [20.25, 21.0]]) for (let i = 0; i < n; i++) { const m = x - w / 2 + c * (i + 0.5); p.box(S2, m - one / 2 + 0.08, m + one / 2 - 0.08, a, b, 0, 0.04, true); }
  p.box(S3, x - w / 2 - 0.05, x + w / 2 + 0.05, 9.72, 9.85, 0, 0.12, true); p.box(S3, x - w / 2 - 0.05, x + w / 2 + 0.05, 13.72, 13.85, 0, 0.12, true);
};
/** everything above the pent roof */
const upper = (p: Part, long: number, groups: Group[]): void => {
  const wins = groups.flatMap(({ x, w, n }) => Array.from({ length: n }, (_, i) => x - w / 2 + (w / n) * (i + 0.5)).flatMap((m) => [[9.85, 12.1] as [number, number], ...ROWS].map(([lo, hi]): Win => ({ x: m, w: w / n - 0.42, lo, hi })))); p.wall(S, 0, long, 8.3, TOP, wins, 0, 0.36); groups.forEach((g) => group(p, g));
  // broad piers between the groups with flat strips, joints of the slabs
  const ends = [0, ...groups.flatMap(({ x, w }) => [x - w / 2, x + w / 2]), long]; for (let i = 0; i < ends.length; i += 2) { const [a, b] = [ends[i] + 0.1, ends[i + 1] - 0.1]; if (b - a < 0.35) continue; p.box(S3, a, b, 13.1, 24.0, 0, 0.09, true); p.box(S3, a - 0.05, b + 0.05, 23.7, 24.0, 0, 0.16, true); p.box(S3, a, b, 9.6, 12.4, 0, 0.09, true); p.detail(0.03, () => { for (let y = 14.2; y < 23.6; y += 1.05) p.box('#a0957f', a, b, y, y + 0.014, 0.09, 0.093); }); }
  p.run([[0, 0], [long, 0]], [[0, 12.45], [0.14, 12.5], [0.3, 12.78], [0.42, 12.82], [0.42, 12.98], [0, 13.1]], S3); p.run([[0, 0], [long, 0]], [[0, 24.0], [0.1, 24.05], [0.16, 24.3], [0.16, 24.4], [0, 24.45]], S3);
  for (let x = 0.35; x < long - 0.2; x += 0.62) p.box(S3, x - 0.12, x + 0.12, 24.75, 25.25, 0, 0.62, true); p.box(S3, 0, long, 25.25, 25.4, 0, 0.78, true); p.run([[0, 0], [long, 0]], [[0.7, 25.4], [0.82, 25.46], [0.98, 25.75], [1.02, 25.8], [1.02, 25.95], [0, TOP]], S3); p.box('metal#7a7a74', 0, long, 25.93, 25.98, 0, 1.06, true);
};
/** pent roof of slate on a gutter; at its ends it is cut on the slant to meet the one round the corner */
const pent = (p: Part, long: number, l: number, r: number): void => { const d = 0.95; p.quad('metal#5b6268', [-l * d, 8.25, d], [long + r * d, 8.25, d], [long, 9.3, 0.03], [0, 9.3, 0.03]); p.box('metal#4b5054', 0, long + r * d, 8.1, 8.25, 0, d, true); p.box(S2, 0, long, 7.75, 8.1, -0.3, 0.35, true); p.detail(0.06, () => { for (let k = 1; k < 4; k++) { const t = k / 4, y = 8.25 + 1.05 * t, z = d * (1 - t) + 0.03 * t; p.box('metal#4a5157', 0, long, y, y + 0.025, z - 0.01, z + 0.02); } for (let x = 0.5; x < long; x += 0.55) p.limb('metal#666d73', [x, 8.27, d], [x, 9.28, 0.05], 0.018, 0.018, 4); }); };
/** two storeys of show windows from `a` to `b` */
const bay = (p: Part, a: number, b: number, kind: Exclude<DisplayTile, 'vacant'>, name: string | undefined, door: boolean): void => {
  p.shop(kind, a, b, 0.42, 3.5, -0.3, { frame: IRON, door }); p.box('#3a332d', a, b, 0, 0.42, -0.35, 0.02, true); for (let k = 0; k <= 3; k++) { const x = a + ((b - a) * k) / 3; p.box(IRON, x - 0.05, x + 0.05, 0, 3.5, -0.3, -0.16, true); }
  p.detail(0.03, () => { p.box(IRON, a, b, 3.02, 3.5, -0.29, -0.25); for (let x = a + 0.15; x < b; x += 0.28) p.box('metal#6a6660', x, x + 0.03, 3.04, 3.48, -0.25, -0.235); });
  p.box(IRON, a, b, 3.5, 4.75, -0.3, 0.05, true); if (name) p.text('sash#b99a62', name, (a + b) / 2, 3.9, Math.min(0.5, ((b - a) / name.length) * 0.95), 0.055, 0.03, 5.8, true);
  p.pane({ x: (a + b) / 2, w: b - a, lo: 4.75, hi: 7.0 }, -0.2, PALE, Math.max(2, Math.round((b - a) / 0.95)), 0, 0.07, '#4b555a'); p.box(PALE, a, b, 4.72, 4.84, -0.2, -0.06, true); p.box('#332c29', a, b, 7.0, 7.75, -0.3, -0.02, true); p.detail(0.03, () => { for (let k = 0; k < Math.round((b - a) / 0.12); k++) p.box('#8d8f8a', a + 0.05 + k * 0.12, a + 0.1 + k * 0.12, 4.9, 6.95, -0.196, -0.19); });
};
/** round pier of stone in a sleeve of lead */
const pillar = (p: Part, x: number, w: number, z = -0.05): void => { if (z > -0.1) p.box(S2, x - w / 2, x + w / 2, 0, 7.75, -0.4, -0.05, true); p.lathe(S, [[w * 0.42, 0.55], [w * 0.42, 7.1], [w * 0.5, 7.3], [w * 0.55, 7.75]], x, z, 14); p.lathe('metal#4c4a47', [[w * 0.5, 0], [w * 0.5, 0.5], [w * 0.43, 0.6]], x, z, 14); p.lathe('metal#54524e', [[w * 0.43, 2.9], [w * 0.47, 2.95], [w * 0.47, 3.75], [w * 0.43, 3.85]], x, z, 14); };
/** oval sign across the street with a tree in gold */
const sign = (p: Part, x: number, y: number): void => { for (const e of [1, -1]) p.on(e > 0 ? [x + 0.07, 1.4] : [x - 0.07, 0.3], e > 0 ? [x + 0.07, 0.3] : [x - 0.07, 1.4], (q, l) => { q.box('sash#1f1d1b', 0.02, l - 0.02, y, y + 1.0, 0, 0.012); q.detail(0.04, () => { q.text('sash#c0a066', 'Timberland', l / 2, y + 0.14, 0.17, 0.014, 0, 5, true); q.ball('sash#c0a066', [l / 2, y + 0.68, 0.014], [0.2, 0.17, 0.006], 8); q.box('sash#c0a066', l / 2 - 0.02, l / 2 + 0.02, y + 0.4, y + 0.6, 0.012, 0.018); }); }); p.box(IRON, x - 0.07, x + 0.07, y - 0.03, y + 1.03, 0.3, 1.4, true); p.limb(IRON, [x, y + 0.8, 0], [x, y + 0.8, 0.35], 0.03, 0.03, 5); };
pieces.gsSevenLane = (p) => { bay(p, 0.9, 6.55, 'men', undefined, false); bay(p, 7.55, 13.1, 'men', 'Timberland', false); pillar(p, 0.42, 0.84); pillar(p, 7.05, 0.95); p.flat(S2, 13.1, 13.4, 0, 7.75, -0.3); p.flat(S2, 0, LG, 7.75, 8.3, -0.02); pent(p, LG, 0, 1); sign(p, 12.7, 4.6); upper(p, LG, [{ x: 2.0, w: 2.7, n: 1 }, { x: 7.0, w: 5.7, n: 3 }, { x: 12.05, w: 2.7, n: 1 }]); };
pieces.gsSevenCourt = (p) => {
  const xs = [0.47, 5.0, 11.1, 17.6, 24.1, 30.6, 35.6], kinds = ['men', 'men', 'shoes', 'generic', 'home', 'fashion2'] as const; for (let i = 0; i + 1 < xs.length; i++) bay(p, xs[i] + 0.47, xs[i + 1] - 0.47, kinds[i], i === 1 ? 'Timberland' : undefined, i !== 1 && i !== 4); pillar(p, 0.47, 1.12, -0.47); xs.slice(1).forEach((x) => pillar(p, x, 0.94)); p.flat(S2, 0, LT, 7.75, 8.3, -0.02); pent(p, LT, 1, 0); sign(p, 1.0, 4.75);
  upper(p, LT, [{ x: 2.9, w: 3.4, n: 2 }, { x: 8.15, w: 5.1, n: 3 }, { x: 14.5, w: 5.1, n: 3 }, { x: 21.0, w: 5.1, n: 3 }, { x: 27.4, w: 5.1, n: 3 }, { x: 32.9, w: 3.4, n: 2 }]);
};
const SEVEN: FrontPlan = {
  house: 'r2498228', photos: ['commons:Goldschmiedgasse 05.JPG', 'commons:Goldschmiedgasse 10.JPG'], shop: -1, open: true, bare: [5, 0], top: TOP, wall: S, trim: S3, sashes: SASH, lines: [{ edges: [5], at: [0.5] }, { edges: [0], at: [0.5] }], rows: [NONE],
  members: [place(0, LG, []).put('gsSevenLane'), place(1, LT, []).put('gsSevenCourt')] as FrontMember[],
};
export const fronts: FrontPlan[] = [SEVEN];

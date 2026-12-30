import { type FrontMember, type FrontPlan, type FrontRow, type FrontWindow, type Pieces } from '../plan';
import type { Mat, Part } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { fronts as generali, pieces as piecesGenerali } from './bauernmarktGenerali';
import { fronts as taube, pieces as piecesTaube } from './bauernmarktTaube';
import { all, curl, type Draw, ground, type Hole, type Pt } from './laneKit';

/** Bauernmarkt 2a to 4: the yellow corner house of 1905, its windows in groups of three between scalloped strips, a wavy ledge over beasts with a crown. */
export const pieces: Pieces = { ...piecesGenerali, ...piecesTaube };
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, W = '#c6b88f', T = '#cbbe97', ORN = '#bbae8a', CAP = 'metal#5b625f', WHITE = 'sash#d5d6d4', BLACK = 'sash#1a1b1c', PANEL = '#77766f';
interface Line { at: number[]; long: number; /** middles of the groups, of the single windows, of the wide windows over the shops */ groups: number[]; singles: number[]; wide: number[]; xs: number[]; /** a group is so wide */ w: number }
const line = (long: number, groups: number[], singles: number[], wide: number[], w = 2.95): Line => { const xs = [...groups, ...singles].sort((a, b) => a - b); return { long, groups, singles, wide, w, xs, at: xs.map((x) => x / long) }; };
const L: Line[] = [
  line(6.35, [3.2], [], [3.2]), line(1.82, [], [0.91], []), line(1.94, [], [0.97], []),
  line(19.88, [4.5, 15.6], [8.7, 11.5], [4.5, 10.1, 15.6]), line(2.66, [1.33], [], [1.33], 1.9),
  line(40.53, [4.4, 15.0, 25.6, 36.2], [8.3, 11.1, 18.9, 21.7, 29.5, 32.3], [4.4, 9.7, 15.0, 20.3, 25.6, 30.9, 36.2]),
];
const EDGES = [14, 13, 12, 11, 10, 9];
/** how far a ledge runs on at each corner for every metre that it stands out */
const MITRE = [0, 0.113, 0.105, 0.096, 0.5, 0.456, 0];

/** a ledge that follows a path in the plane of the wall, `h` high and `d` deep */
const ledge = (p: Part, m: Mat, path: Pt[], h: number, d: number, z = 0, e0 = 0, e1 = 0): void => { for (let i = 0; i + 1 < path.length; i++) { const [[a, u], [b, v]] = [path[i], path[i + 1]]; if (b - a < 0.005) continue; const A = i ? a : a - e0 * d, B = i + 2 < path.length ? b : b + e1 * d; p.quad(m, [A, u, z + d], [B, v, z + d], [B, v + h, z + d], [A, u + h, z + d]); p.quad(m, [A, u + h, z + d], [B, v + h, z + d], [b, v + h, z], [a, u + h, z]); p.quad(m, [a, u, z], [b, v, z], [B, v, z + d], [A, u, z + d], 0.72); } };
/** over each group the ledge swings up in an arch with short shoulders */
const wavy = (s: Line, y: number, rise: number): Pt[] => {
  const k = s.w / 2 + (s.w > 2.5 ? 0.62 : 0.3), path: Pt[] = [[0, y]];
  for (const x of s.groups) { path.push([Math.max(0, x - k), y]); for (let i = 0; i <= 10; i++) { const t = (i / 10) * 2 - 1; path.push([x + t * (k - 0.28), y + rise * (0.3 + 0.7 * Math.cos((t * Math.PI) / 2))]); } path.push([Math.min(s.long, x + k), y]); }
  path.push([s.long, y]); return path;
};
/** a strip of scales, one over the other */
const scales = (p: Part, x: number, side: 1 | -1, y0: number, y1: number): void => stamp(p, `bm scales ${side}${y1 - y0}`, x, y0, 0, (q) => { const n = Math.round((y1 - y0) / 0.36), h = (y1 - y0) / n; q.box(T, -0.07, 0.07, 0, y1 - y0, 0, 0.09); q.detail(0.1, () => { for (let k = 0; k < n; k++) q.prism(T, side > 0 ? [[0.05, k * h + 0.02], [0.2, k * h + 0.1], [0.22, k * h + 0.22], [0.05, k * h + h]] : [[-0.05, k * h + h], [-0.22, k * h + 0.22], [-0.2, k * h + 0.1], [-0.05, k * h + 0.02]], 0, 0.07); }); });
/** two winged beasts hold a shield with a crown; leaves run out to both sides */
const beasts = (p: Part, x: number, y: number, k: number): void => stamp(p, `bm beasts ${k}`, x, y, 0, (q) => {
  q.ball(ORN, [0, 0.42 * k, 0.1], [0.24 * k, 0.32 * k, 0.12], 8); q.box(ORN, -0.2 * k, 0.2 * k, 0.74 * k, 0.8 * k, 0, 0.22, true);
  q.detail(0.08, () => { for (const u of [-0.16, 0, 0.16]) q.ball(ORN, [u * k, (0.92 - Math.abs(u) * 0.3) * k, 0.14], 0.065 * k, 5); });
  for (const s of [-1, 1]) {
    q.limb(ORN, [s * 0.95 * k, 0.12 * k, 0.08], [s * 0.42 * k, 0.5 * k, 0.16], 0.12 * k, 0.15 * k, 7); q.limb(ORN, [s * 0.42 * k, 0.5 * k, 0.16], [s * 0.38 * k, 0.78 * k, 0.2], 0.11 * k, 0.08 * k, 6); q.ball(ORN, [s * 0.34 * k, 0.84 * k, 0.22], [0.12 * k, 0.09 * k, 0.09], 7); q.limb(ORN, [s * 0.44 * k, 0.42 * k, 0.2], [s * 0.2 * k, 0.2 * k, 0.2], 0.06 * k, 0.045 * k, 5);
    for (const [a, b, w] of [[1.05, 0.72, 0.17], [1.2, 0.52, 0.16], [0.82, 0.86, 0.15]]) leaf(q, ORN, [s * 0.52 * k, 0.5 * k], [s * a * k, b * k], w * k, 0.08, 0.1, 0.04, true);
    q.detail(0.08, () => { curl(q, ORN, s * 1.18 * k, 0.16 * k, 0.15 * k, s, 0, 0.12); leaf(q, ORN, [s * 0.95 * k, 0.05 * k], [s * 1.5 * k, 0.02], 0.13 * k, 0.03, 0.06, 0.03, true); leaf(q, ORN, [s * 0.15 * k, 0.12 * k], [s * 0.6 * k, -0.06], 0.13 * k, 0.04, 0.06, 0.03, true); });
  }
});
/** four blocks one over the other, each cut to a low roof */
const bosses = (p: Part, x: number, w: number, y0: number, y1: number): void => stamp(p, `bm bosses ${w.toFixed(2)}`, x, y0, 0, (q) => {
  const n = 5, h = (y1 - y0) / n, k = w / 2; q.box(W, -k, k, 0, y1 - y0, 0, 0.04);
  for (let i = 0; i < n; i++) { const [a, b, c, d, z] = [-k + 0.03, k - 0.03, i * h + 0.05, (i + 1) * h - 0.05, 0.05]; const [u, v, y]: [number, number, number] = [a + 0.17, b - 0.17, (c + d) / 2]; q.quad(T, [a, c, z], [b, c, z], [v, y, 0.24], [u, y, 0.24]); q.quad(T, [u, y, 0.24], [v, y, 0.24], [b, d, z], [a, d, z]); q.tri(T, [a, d, z], [a, c, z], [u, y, 0.24]); q.tri(T, [b, c, z], [b, d, z], [v, y, 0.24]); }
});
/** three thin ribs side by side */
const ribs = (p: Part, x: number, y0: number, y1: number): void => { for (const u of [-0.2, 0, 0.2]) p.box(T, x + u - 0.055, x + u + 0.055, y0, y1, 0, 0.07); };
/** low gable of the attic over a group: shoulders in a hollow curve, a ledge on top */
const attic = (p: Part, x: number, k: number, h: number): void => stamp(p, `bm attic ${k}${h}`, x, 26.2, 0, (q) => {
  const half: Pt[] = [[k, 0], [k, h * 0.34], [k * 0.86, h * 0.4], [k * 0.72, h * 0.6], [k * 0.6, h * 0.92], [k * 0.5, h]], path: Pt[] = [...half.map(([a, b]): Pt => [-a, b]), ...[...half].reverse()];
  q.prism(W, [...path].reverse().map(([a, b]): Pt => [a, b]), -0.35, 0.3); ledge(q, T, path.slice(1, -1), 0.12, 0.78, -0.38);
});

const shopHole = (x: number, w: number, kind: Hole['kind'], enter = false): Hole => ({ x, w, lo: enter ? 0.04 : 0.32, hi: 3.95, is: 'shop', kind, m: BLACK, enter, deep: 0.3 });
const SHOPS: Hole[][] = [
  [shopHole(3.2, 5.0, 'fashion2', true)], [shopHole(0.95, 1.3, 'fashion2')], [shopHole(0.97, 1.3, 'fashion2')],
  [shopHole(2.6, 4.0, 'fashion'), shopHole(7.0, 3.8, 'fashion', true), shopHole(11.4, 4.0, 'fashion'), shopHole(16.4, 5.0, 'fashion')], [shopHole(1.33, 2.0, 'fashion')],
  [shopHole(3.2, 5.0, 'fashion'), shopHole(8.6, 4.4, 'fashion', true), shopHole(13.6, 4.4, 'fashion'), { x: 18.3, w: 2.2, hi: 3.6, is: 'gate', m: 'sash#3a3029', leaves: 2, fan: 2.75, deep: 0.4 }, shopHole(22.8, 4.4, 'jewelry'), shopHole(27.6, 4.0, 'jewelry', true), shopHole(32.4, 4.2, 'home'), shopHole(37.4, 4.6, 'home', true)],
];
L.forEach((s, i) => {
  pieces[`bmYellow${i}`] = all(ground(s.long, 5.42, SHOPS[i], { wall: '#232425', foot: 0.2, footM: '#1b1b1c' }), (p) => {
    // grey panels between the wide windows over the shops, in raised frames
    const cuts = [0, ...s.wide.flatMap((x) => [x - (s.w > 2.5 ? 1.72 : 1.12), x + (s.w > 2.5 ? 1.72 : 1.12)]), s.long];
    for (let k = 0; k + 1 < cuts.length; k += 2) { const [a, b] = [cuts[k], cuts[k + 1]], m = (a + b) / 2; if (b - a < 0.18) continue; if (b - a > 0.7) { const w = Math.min(0.62, (b - a) / 2 - 0.12); p.box(PANEL, m - w, m + w, 6.15, 9.3, 0, 0.05); for (const u of [m - w - 0.11, m + w]) p.box(T, u, u + 0.11, 5.6, 9.62, 0, 0.12); p.box(T, m - w, m + w, 9.3, 9.42, 0, 0.12); } else p.box(T, a, b, 5.6, 9.62, 0, 0.07); }
    // stacks of cut blocks beside the wide windows of the next storey
    if (s.w > 2.5) for (const x of s.groups) for (const e of [-1, 1]) { const at = x + e * 2.12; if (at > 0.4 && at < s.long - 0.4) bosses(p, at, 0.86, 10.75, 14.1); }
    for (const x of s.groups) {
      for (const e of [-1, 1] as const) scales(p, x + e * (s.w / 2 + 0.17), e, 15.25, 21.75);
      beasts(p, x, 21.95, s.w > 2.5 ? 1 : 0.72); attic(p, x, s.w > 2.5 ? 2.45 : s.long / 2, s.w > 2.5 ? 1.4 : 1.6);
    }
    const free = s.groups.flatMap((x) => [x - s.w / 2 - 0.72, x + s.w / 2 + 0.72]).filter((x) => x > 0.3 && x < s.long - 0.3), pairs = s.singles.slice(1).map((x, k) => (x + s.singles[k]) / 2).filter((_, k) => s.singles[k + 1] - s.singles[k] < 3.5);
    for (const x of free) { ribs(p, x, 15.05, 21.85); ribs(p, x, 22.6, 25.55); } for (const x of pairs) { ribs(p, x, 15.05, 21.85); ribs(p, x, 22.6, 25.55); }
    const path = wavy(s, 21.98, s.w > 2.5 ? 1.0 : 0.85); const e: Pt = [MITRE[i], MITRE[i + 1]]; ledge(p, T, path, 0.26, 0.2, 0, ...e); ledge(p, T, path.map(([x, y]): Pt => [x, y + 0.26]), 0.1, 0.34, 0, ...e); ledge(p, T, path.map(([x, y]): Pt => [x, y - 0.16]), 0.1, 0.08, 0, ...e);
    // posts between the three lights
    for (const x of s.groups) for (const [lo, hi] of [[15.75, 17.95], [19.45, 21.65], [23.5, 25.35]]) for (const u of [-1, 1]) p.box(T, x + (u * s.w) / 6 - (s.w > 2.5 ? 0.12 : 0.07), x + (u * s.w) / 6 + (s.w > 2.5 ? 0.12 : 0.07), lo, hi, -0.2, 0.02);
  });
});
const words = (s: string, m: string, h: number, x: number): Draw => (p) => p.text(m, s, x, 4.42, h, 0.165, 0.05, 6.4);
pieces.bmCos = all(words('COS', '#e4e2dc', 0.42, 16.4)); pieces.bmCosSide = all(words('COS', '#e4e2dc', 0.42, 3.2)); pieces.bmMusette = words('MUSETTE', '#b9b4a6', 0.32, 3.2);

const group = (s: Line): FrontWindow => ({ w: s.w, sash: [3, 2] });
const rowsOf = (s: Line): Record<string, Partial<FrontRow>> => {
  const own = Object.fromEntries(s.xs.map((x, k): [string, FrontWindow] => [String(k), s.groups.includes(x) ? group(s) : {}])), first = Object.fromEntries(s.xs.map((x, k): [string, FrontWindow] => [String(k), s.groups.includes(x) ? { w: s.w > 2.5 ? 2.75 : 1.95, sash: [3, 1] } : {}]));
  return { 1: { at: s.wide.map((x) => x / s.long), w: s.w > 2.5 ? 2.85 : 1.75 }, 2: { bays: first }, 3: { bays: own }, 4: { bays: own }, 5: { bays: own } };
};
const YELLOW: FrontPlan = {
  house: 'w93793269', photos: ['commons:Bauernmarkt2a.jpg', 'commons:Brandstätte 05.JPG'], shop: -1, open: true, bare: EDGES, top: 26.2, wall: W, trim: T, sashes: WHITE, rough: W,
  lines: L.map((s, i) => ({ edges: [EDGES[i]], at: s.at, rows: rowsOf(s) })),
  rows: [
    NONE, { y: [5.42, 9.9], lo: 6.45, hi: 9.05, frame: 0.12, sill: true, head: 'none', sash: [4, 1] }, { y: [9.9, 14.6], w: 1.12, lo: 11.2, hi: 13.75, frame: 0.12, sill: true, head: 'none', sash: [2, 1] },
    { y: [14.6, 18.5], w: 1.0, lo: 15.75, hi: 17.95, frame: 0, sill: true, head: 'none', sash: [1, 2] }, { y: [18.5, 22.3], w: 1.0, lo: 19.45, hi: 21.65, frame: 0, sill: true, head: 'none', sash: [1, 2] }, { y: [22.3, 26.2], w: 1.0, lo: 23.5, hi: 25.35, frame: 0.1, head: 'none', sash: [1, 1] },
  ],
  members: [
    // the shops are framed in black from the pavement to the ledge
    { is: 'belt', y: [4.15, 4.98], d: 0.16, m: '#1f2021' }, { is: 'belt', y: [4.98, 5.24], d: 0.34, m: '#2b2c2d' }, { is: 'belt', y: [9.75, 10.35], d: 0.2 }, { is: 'belt', y: [14.45, 14.95], d: 0.24 }, { is: 'cornice', y: [25.55, 26.25], d: 0.62, under: 'teeth', roof: CAP },
    ...L.map((_, i): FrontMember => ({ is: 'piece', name: `bmYellow${i}`, line: i, at: -1, y: 0 })), { is: 'piece', name: 'bmMusette', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'bmCos', line: 3, at: -1, y: 0 }, { is: 'piece', name: 'bmCosSide', line: 5, at: -1, y: 0 },
  ],
};
export const fronts: FrontPlan[] = [YELLOW, ...generali, ...taube];

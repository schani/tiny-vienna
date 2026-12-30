import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import type { Part, V3 } from '../../heroes/iconicKit';
import { all, type Draw, ground, grille, type Hole, IRON, lantern, type Pt } from './laneKit';

/** Kurrentgasse 10: the bakery of Arthur Grimm with its flat arches, the gate between stone pillars, ledges on small scrolls under every window. */
export const pieces: Pieces = {};
const W = '#b3b0a7', LOW = '#b4b7b8', CREAM = '#cdc8b7', STONE = '#a0927a', T = '#a9a498', WHITE = 'sash#d6d4cc', BROWN = 'sash#5a3a2c', GREEN = 'sash#1f3a31', RUST = '#43322a', GOLD = 'metal#c79f45', LONG = 18.86;
const XS = [1.25, 3.65, 6.1, 8.55, 11.05, 13.55, 16.75], at = XS.map((x) => x / LONG), put = (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: 0, at: x === undefined ? -1 : spot(at, x / LONG), y });
const arch = (x: number, door: boolean): Hole => ({ x, w: door ? 1.05 : 1.15, lo: door ? 0.04 : 0.95, hi: 2.95, rise: 0.2, is: 'shop', kind: 'sweets', m: BROWN, enter: door, deep: 0.3, trim: 0.2, tm: CREAM, td: 0.06 });
/** a pretzel under a crown between two lions, in gilt sheet on an arm of wrought iron */
const pretzel: Draw = (p, { x0: x, y }) => {
  const tube = (m: string, pts: Pt[], r: number): void => { for (let i = 0; i + 1 < pts.length; i++) p.limb(m, [x, y + pts[i][1], pts[i][0]], [x, y + pts[i + 1][1], pts[i + 1][0]], r, r, 5); };
  tube(IRON, [[0, 0.62], [1.35, 0.62]], 0.022); tube(IRON, [[0, 0.1], [0.3, 0.18], [0.42, 0.4], [0.3, 0.56], [0.18, 0.46], [0.24, 0.36]], 0.014); tube(IRON, [[1.35, 0.62], [1.46, 0.7], [1.42, 0.8], [1.32, 0.76]], 0.014); for (const z of [0.62, 1.12]) tube(IRON, [[z, 0.62], [z, 0.42]], 0.01);
  const loop: Pt[] = Array.from({ length: 19 }, (_, i): Pt => { const a = -2.1 + (i / 18) * (Math.PI * 2 - 1.1) + 0.55; return [0.87 + Math.sin(a) * 0.17, 0.1 - Math.cos(a) * -0.13]; }); tube(GOLD, loop, 0.03); tube(GOLD, [[0.76, 0.02], [0.87, 0.1], [0.95, 0.2]], 0.026); tube(GOLD, [[0.98, 0.02], [0.87, 0.1], [0.79, 0.2]], 0.026);
  p.curve(() => { for (const s of [-1, 1]) { const z = 0.87 + s * 0.31; p.limb(GOLD, [x, y - 0.12, z + s * 0.02], [x, y + 0.2, z], 0.05, 0.07, 6); p.ball(GOLD, [x, y + 0.29, z - s * 0.02], [0.05, 0.07, 0.075], 6); p.limb(GOLD, [x, y + 0.14, z], [x, y + 0.16, z - s * 0.15], 0.03, 0.025, 5); p.limb(GOLD, [x, y - 0.1, z + s * 0.03], [x, y - 0.2, z - s * 0.05], 0.045, 0.03, 5); } p.ball(GOLD, [x, y + 0.34, 0.87], [0.04, 0.05, 0.11], 7); });
  tube(GOLD, [[0.5, -0.22], [1.24, -0.22]], 0.025);
};
pieces.kgBaker = all(ground(LONG, 4.55, [arch(1.55, false), arch(4.15, true), arch(6.5, false), arch(8.75, false), arch(11.05, true), arch(13.35, false), { x: 16.75, w: 1.95, hi: 3.55, is: 'open', deep: 0.3 }], { wall: LOW }), (p) => {
  // stone foot between the arches, the pillars of the gate with their caps, the smooth stone over it
  const skirt: Pt[] = [[0, 0.75], [2.35, 3.4], [4.9, 5.7], [7.3, 7.95], [9.55, 10.3], [11.8, 12.55], [14.15, 14.72]]; for (const [a, b] of skirt) p.box('#bdb098', a, b, 0, 0.72, 0, 0.03);
  p.box(STONE, 14.75, 15.77, 0, 4.55, 0, 0.1); p.box(STONE, 17.73, LONG, 0, 4.55, 0, 0.1); p.box(STONE, 15.77, 17.73, 3.55, 4.55, 0, 0.1); for (const [a, b] of [[14.95, 15.82], [17.68, 18.55]]) { p.box(STONE, a + 0.06, b - 0.05, 0, 3.36, 0.1, 0.2); p.box('#b0a288', a, b, 3.36, 3.44, 0.1, 0.26, true); p.box('#b0a288', a - 0.04, b + 0.04, 3.44, 3.56, 0.1, 0.32, true); }
  // green gate with a dark board for the number over it
  p.flat(GREEN, 15.77, 17.73, 0.04, 2.95, -0.29, 0.86); p.box(GREEN, 15.77, 17.73, 2.95, 3.08, -0.29, -0.12, true); p.flat('#1d2624', 15.77, 17.73, 3.08, 3.55, -0.29); p.box(GREEN, 16.72, 16.78, 0.04, 2.95, -0.29, -0.23); for (const c of [16.26, 17.24]) for (const [y0, y1] of [[0.2, 0.95], [1.1, 2.2], [2.32, 2.85]]) p.box(GREEN, c - 0.38, c + 0.38, y0, y1, -0.29, -0.25); p.ball('metal#b08d4e', [16.86, 1.1, -0.2], 0.035, 6);
  p.box('#c9b98e', 16.58, 16.92, 3.14, 3.46, -0.2, -0.17); p.text('#7a2c22', '10', 16.75, 3.21, 0.18, -0.17, 0.01, 6.2);
  p.text(RUST, 'BÄCKEREI', 5.35, 3.52, 0.4, 0.03, 0.05, 5.2); p.text(RUST, 'ARTHUR', 8.75, 3.52, 0.4, 0.03, 0.05, 5.2); p.text(RUST, 'GRIMM', 11.7, 3.52, 0.4, 0.03, 0.05, 5.2);
  // wrought iron before the feet of the shop windows
  for (const x of [1.55, 6.5, 8.75, 13.35]) { p.box('#3d3a36', x - 0.57, x + 0.57, 0.1, 0.81, 0, 0.012); grille(p, x - 0.52, x + 0.52, 0.12, 0.8, 0.03, true); }
  for (const [y, m] of [[1.5, '#9a5a78'], [0.95, '#4e4556']] as Array<[number, string]>) p.box(m, 14.82, 15.0, y, y + 0.5, 0.1, 0.12);
});
/** a ledge on two small scrolls under a window, a flat hood on a frieze over it: [middle, half width, sill, head] */
pieces.kgLedges = (p) => { for (const [k, [lo, hi]] of ([[5.85, 8.15], [9.65, 11.8], [13.3, 15.35], [16.9, 18.8]] as Pt[]).entries()) for (const x of XS) {
  const h = x === XS[6] && k < 2 ? 0.98 : 0.68; p.box(T, x - h, x + h, lo - 0.1, lo, 0, 0.26, true); p.box(T, x - h + 0.05, x + h - 0.05, lo - 0.18, lo - 0.1, 0, 0.18, true);
  if (k < 2) { for (const s of [-1, 1]) scroll(p, x + s * (h - 0.16), lo - 0.18); p.box(T, x - h + 0.02, x + h - 0.02, hi + 0.12, hi + 0.38, 0, 0.05); p.box(T, x - h - 0.04, x + h + 0.04, hi + 0.38, hi + 0.46, 0, 0.18, true); p.box(T, x - h - 0.1, x + h + 0.1, hi + 0.46, hi + 0.56, 0, 0.34, true); p.quad('metal#6f716e', [x - h - 0.1, hi + 0.565, 0.34], [x + h + 0.1, hi + 0.565, 0.34], [x + h + 0.04, hi + 0.68, 0], [x - h - 0.04, hi + 0.68, 0]); }
} };
const scroll = (p: Part, x: number, y: number): void => p.curve(() => { const side: Pt[] = [[0, 0], [0.17, 0], [0.18, -0.08], [0.1, -0.16], [0.09, -0.26], [0, -0.34]]; for (let i = 1; i + 1 < side.length; i++) { const [a, b] = [side[i], side[i + 1]]; p.quad(T, [x - 0.055, y + b[1], b[0]], [x + 0.055, y + b[1], b[0]], [x + 0.055, y + a[1], a[0]], [x - 0.055, y + a[1], a[0]]); } for (const s of [-1, 1]) for (let i = 1; i + 1 < side.length; i++) { const f = [side[0], side[i], side[i + 1]].map(([z, v]): V3 => [x + s * 0.055, y + v, z]); if (s > 0) p.tri(T, f[0], f[2], f[1]); else p.tri(T, f[0], f[1], f[2]); } });
/** the window over the gate: a glazed box that stands out over its ledge */
pieces.kgBox = (p) => { const [x, h, lo, hi, d] = [16.75, 0.8, 5.85, 8.15, 0.2]; p.casement({ x, w: h * 2, lo, hi }, d - 0.02, WHITE, 3, 2); p.box(WHITE, x - h - 0.03, x + h + 0.03, hi, hi + 0.08, 0, d + 0.05, true); for (const s of [-1, 1]) { p.box(WHITE, x + s * h - 0.035, x + s * h + 0.035, lo, hi, 0, d + 0.02); } };
pieces.kgPretzel = pretzel; pieces.kgLantern = lantern(4.4, 0.95, 0.85);
const row = (y: Pt, lo: number, hi: number, w = 1.05): FrontRow => ({ y, lo, hi, w, frame: 0.09, head: 'none', sill: false, sash: [2, 3], bays: { 6: { w: 1.5, sash: [3, 3] } } });
const N10: FrontPlan = {
  house: 'context-645', photos: ['commons:Wien 01 Kurrentgasse b.jpg'], shop: -1, open: true, bare: [0], top: 23.1, wall: W, trim: T, sashes: WHITE, rough: W,
  lines: [{ edges: [0], at }], rows: [{ y: [-1, -0.9], at: [] }, row([4.55, 9.0], 5.85, 8.15), row([9.0, 12.7], 9.65, 11.8), row([12.7, 16.3], 13.3, 15.35), row([16.3, 19.7], 16.9, 18.8), { ...row([19.7, 23.1], 20.3, 21.9), sill: true }],
  members: [{ is: 'belt', y: [4.5, 4.85], d: 0.26, m: '#bdb8aa' }, { is: 'cornice', y: [22.45, 23.1], d: 0.55, under: 'none', roof: 'metal#6b6e6a' }, put('kgBaker'), put('kgLedges'), put('kgBox'), put('kgPretzel', 2.85, 3.85), put('kgLantern', 14.3, 0)],
};
export const fronts: FrontPlan[] = [N10];

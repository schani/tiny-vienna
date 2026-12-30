import type { FrontPlan, FrontRow, Pieces } from '../plan';
import type { Mat, Part, Win } from '../../heroes/iconicKit';
import { wreath } from '../../heroes/ringOrnament';
import { blackletter } from './blackletter';
import { swing, volutes } from './hoodKit';
import { all, chance, curl, type Draw, ground, type Hole, IRON, type Pt, sprig } from './laneKit';
import { NONE, place } from './lineKit';
import { nameplate } from './nameplate';

export const pieces: Pieces = {};
const CAP = 'metal#74797b', WHITE = 'sash#cdccc4', GOLD = 'gilt#c79c4b';

/** something flat that stands out from the wall at x, from z0 to z1, drawn on both of its sides: `u` runs from the wall outwards, `f` is -1 on the side where that is to the left */
const across = (p: Part, x: number, z0: number, z1: number, t: number, draw: (q: Part, long: number) => void): void => { p.on([x - t, z0], [x - t, z1], draw); p.on([x + t, z1], [x + t, z0], draw); };
/** arm of wrought iron: a rail with scrolls below a second one, a flower at its tip */
const arm = (p: Part, x: number, y: number, long: number, h: number): void => {
  p.limb(IRON, [x, y - 0.35, 0.02], [x, y + h + 0.3, 0.02], 0.025, 0.025, 5); p.limb(IRON, [x, y, 0], [x, y, long], 0.022, 0.022, 5); p.limb(IRON, [x, y + h, 0], [x, y + h * 0.35, long * 0.94], 0.014, 0.014, 4); p.ball(IRON, [x, y + 0.1, long + 0.04], [0.05, 0.1, 0.05], 6);
  p.detail(0.03, () => p.on([x - 0.01, 0], [x - 0.01, long], (q) => { const n = Math.round(long / 0.28), c = long / n; for (let k = 0; k < n; k++) { const r = (h * (1 - 0.62 * (k + 0.5) / n)) / 2.1; for (const e of [r, r * 0.55]) q.arc(IRON, (k + 0.5) * c + (e < r ? 0.02 : 0), y + r + 0.01, e - 0.013, e, -0.008, 0.02, k, k + Math.PI * 1.6, 10); } }));
};
/** a lantern that hangs at (x, y, z) */
const lamp = (p: Part, x: number, y: number, z: number, h = 0.42): void => { p.lathe(IRON, [[0.02, y], [0.05, y - h * 0.12], [h * 0.3, y - h * 0.34], [h * 0.27, y - h * 0.36]], x, z, 6); p.lathe('glow#d9d2b4', [[h * 0.25, y - h * 0.36], [h * 0.18, y - h * 0.94]], x, z, 6); p.lathe(IRON, [[h * 0.2, y - h * 0.93], [h * 0.1, y - h], [0, y - h]], x, z, 6); p.detail(0.02, () => { for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, [c, s] = [Math.cos(a), Math.sin(a)]; p.limb(IRON, [x + c * h * 0.25, y - h * 0.35, z + s * h * 0.25], [x + c * h * 0.18, y - h * 0.94, z + s * h * 0.18], 0.009, 0.009, 4); } }); };
/** outline of a sign like a shield with ears: width, height, middle at the top */
const shield = (w: number, h: number): Pt[] => [[-0.5, -0.04], [-0.42, -0.1], [-0.3, 0], [0.3, 0], [0.42, -0.1], [0.5, -0.04], [0.46, -0.3], [0.5, -0.72], [0.36, -0.86], [0.14, -0.88], [0, -1], [-0.14, -0.88], [-0.36, -0.86], [-0.5, -0.72], [-0.46, -0.3]].map(([a, b]) => [a * w, b * h]);
const bierklinik = (p: Part, x: number, y: number, z: number, w: number, h: number, ribbon = false): void => {
  const o = shield(w, h), c = z + w / 2; across(p, x, z, z + w, 0.05, (q, long) => { const m = long / 2; o.forEach((a, i) => { const b = o[(i + 1) % o.length]; q.tri('sash#e8ebe6', [m, y - h * 0.45, 0.012], [m + b[0] * 0.93, y - h * 0.02 + b[1] * 0.94, 0.012], [m + a[0] * 0.93, y - h * 0.02 + a[1] * 0.94, 0.012]); q.tri(IRON, [m, y - h * 0.45, 0], [m + b[0], y + b[1], 0], [m + a[0], y + a[1], 0]); });
    blackletter(q, 'sash#3f7f79', 'Gösser', m - w * 0.3, m + w * 0.3, y - h * 0.38, h * 0.16, 0.02); blackletter(q, 'sash#3f7f79', 'Bierklinik', m - w * 0.4, m + w * 0.4, y - h * 0.7, h * 0.15, 0.02);
    if (ribbon) { const at = (t: number): Pt => [m + t * w * 0.5, y - h * 1.2 + t * t * h * 0.09]; for (let k = 0; k < 10; k++) { const [a, b] = [at(k / 5 - 1), at((k + 1) / 5 - 1)]; q.quad('sash#e8ebe6', [a[0], a[1], 0.01], [b[0], b[1], 0.01], [b[0], b[1] + h * 0.15, 0.01], [a[0], a[1] + h * 0.15, 0.01]); } q.text('sash#23403c', 'RESTAURANT', m, y - h * 1.17, h * 0.08, 0.02, 0.003, 5.8); } });
  for (const s of [-1, 1]) p.limb(IRON, [x, y - 0.03, c + s * w * 0.3], [x, y + 0.16, c + s * w * 0.3], 0.01, 0.01, 4);
};
const banner = (p: Part, x: number, y: number, z: number, w: number, h: number): void => {
  across(p, x, z, z + w, 0.012, (q, m) => { q.flat('cloth#5e8a4a', 0, m, y - h, y, 0); for (const [s, v, e] of [['WILLKOMMEN', 0.09, 0.055], ['IN DER', 0.19, 0.055], ['BIERKLINIK', 0.93, 0.06]] as Array<[string, number, number]>) q.text('sash#d8c878', s, m / 2, y - h * v, h * e, 0.004, 0.002, 5.7); q.arc('sash#d8c878', m / 2, y - h * 0.52, 0, w * 0.33, 0, 0.005, 0, Math.PI * 2, 18); q.arc('sash#2f5a33', m / 2, y - h * 0.52, 0, w * 0.3, 0, 0.009, 0, Math.PI * 2, 18); blackletter(q, 'sash#ecebe2', 'Gösser', m / 2 - w * 0.25, m / 2 + w * 0.25, y - h * 0.55, w * 0.13, 0.014); });
  p.limb('sash#8c6a3a', [x, y + 0.02, z - 0.08], [x, y + 0.02, z + w + 0.08], 0.018, 0.018, 6); for (const u of [z, z + w]) p.limb(IRON, [x, y + 0.02, u], [x, y + 0.28, u], 0.007, 0.007, 4);
};
/** twigs of fir with yellow flowers round an arched opening */
const garland = (p: Part, x: number, w: number, lo: number, hi: number, seed: number): void => p.detail(0.06, () => {
  const r = w / 2 + 0.1, s = hi - w / 2, path: Pt[] = []; for (let y = lo; y < s; y += 0.11) path.push([-r, y]); for (let k = 0; k <= 14; k++) { const a = Math.PI * (1 - k / 14); path.push([Math.cos(a) * r, s + Math.sin(a) * r]); } for (let y = s; y > lo; y -= 0.11) path.push([r, y]);
  path.forEach(([u, v], i) => { const q = path[i + 1]; if (q) p.limb('#3c4c38', [x + u, v, 0.1], [x + q[0], q[1], 0.1], 0.07, 0.07, 5); for (let k = 0; k < 4; k++) sprig(p, k % 2 ? '#455a3f' : '#52684a', x + u, v, chance(i * 4 + k, seed) * 6.28, 0.17 + 0.1 * chance(i * 4 + k, seed + 1), 0.06, 0.08 + 0.09 * chance(i + k, seed + 2), 0.06); if (chance(i, seed + 3) > 0.8) p.ball('#c9a53c', [x + u + 0.03, v, 0.2], 0.035, 5); });
});
/** green board with a round head and its lines in white */
const board = (p: Part, x: number, w: number, lo: number, hi: number, head: string): void => { const s = hi - w * 0.32; p.box('sash#23392d', x - w / 2, x + w / 2, lo, s, 0, 0.05); const o: Pt[] = Array.from({ length: 11 }, (_, k): Pt => [x + Math.cos((Math.PI * k) / 10) * w * 0.5, s + Math.sin((Math.PI * k) / 10) * w * 0.32]); p.prism('sash#23392d', o, 0, 0.05); p.box('sash#d5d6cd', x - w / 2 + 0.02, x + w / 2 - 0.02, s - 0.16, s - 0.02, 0.05, 0.055); p.detail(0.03, () => { blackletter(p, 'sash#cfd2c6', 'Bierklinik', x - w * 0.34, x + w * 0.34, s + 0.06, 0.07, 0.055); p.text('sash#1f2f26', head, x, s - 0.12, 0.07, 0.055, 0.002, 5.8); for (let k = 0; k * 0.12 < s - lo - 0.4; k++) p.box('sash#a9b3a4', x - w * 0.4, x - w * 0.4 + w * (0.4 + 0.35 * chance(k, 7)), s - 0.32 - k * 0.12, s - 0.27 - k * 0.12, 0.05, 0.052); }); };

// ---------------------------------------------------------------- 4: Zum goldenen Drachen, the Gösser Bierklinik
const G4 = '#aba79b', W4 = '#aca289', T4 = '#a19d90', D4 = place(0, 15.09, [1.85, 4.0, 7.8, 10.4, 13.1]), WOOD = 'sash#7a4a28';
const arch = (x: number, w: number, lo: number, is: Hole['is'], m: Mat, trim = 0.09): Hole => ({ x, w, lo: lo || undefined, hi: 2.78, arch: true, is, m, trim: trim || undefined, tm: WOOD, td: 0.03, deep: 0.34, ...(is === 'window' ? { bars: 'mesh' as const, sash: [2, 3] as [number, number] } : { leaves: 2 }) });
pieces.stDragon = all(ground(15.09, 3.95, [arch(2.45, 1.25, 0, 'door', 'sash#2f5a41', 0), arch(7.4, 1.0, 0.95, 'window', 'sash#4a3626'), arch(9.95, 1.3, 0, 'door', WOOD), arch(13.05, 1.25, 0.95, 'window', 'sash#4a3626')], { wall: G4, h: 0.5, d: 0.03, gap: 0.04, foot: 0.86, footM: '#8f8773', footD: 0.05 }), (p) => {
  garland(p, 2.45, 1.25, 0.9, 2.78, 1); garland(p, 7.4, 1.05, 0.95, 2.78, 2); garland(p, 9.95, 1.4, 0.75, 2.78, 3); garland(p, 13.05, 1.35, 0.95, 2.78, 4); board(p, 5.9, 0.8, 1.05, 2.45, 'FLASCHEN'); board(p, 11.5, 0.86, 1.05, 2.6, 'BIER FRISCH');
  for (const x of [3.75, 8.75]) { p.box('sash#2a2b2b', x - 0.17, x + 0.17, 1.2, 1.85, 0, 0.1); p.box('glow#b9b49f', x - 0.13, x + 0.13, 1.25, 1.8, 0.1, 0.104); }
  p.box('metal#6f6e67', 14.2, 14.72, 2.35, 3.0, 0, 0.03); p.detail(0.03, () => { for (let k = 0; k < 9; k++) p.box('metal#4e4e4a', 14.24, 14.68, 2.39 + k * 0.066, 2.42 + k * 0.066, 0.03, 0.045); }); p.box('metal#4a4a47', 14.0, 14.35, 0.25, 0.6, 0.05, 0.06);
  // green letters that stand out from the wall
  blackletter(p, 'sash#2f7a55', 'Gösser', 6.0, 8.3, 3.2, 0.4, 0.06, 'sash#1e4a35'); blackletter(p, 'sash#2f7a55', 'Bierklinik', 9.0, 13.3, 3.2, 0.4, 0.06, 'sash#1e4a35'); blackletter(p, 'sash#4b4a42', 'Zum goldenen Drachen', 0.6, 3.6, 3.38, 0.14, 0.035);
  p.arc(IRON, 2.45, 3.12, 0.1, 0.17, 0, 0.08, 0, Math.PI * 2, 14); p.arc('sash#cfcabb', 2.45, 3.12, 0, 0.1, 0, 0.05, 0, Math.PI * 2, 12);
  // first floor: grotesques under slabs, then hoods with scrolls below the windows of the second
  p.box(T4, 0, 15.09, 3.85, 4.05, 0, 0.14, true); p.box(T4, 0, 15.09, 7.02, 7.16, 0, 0.1, true);
  for (const x of D4.xs) { p.box(T4, x - 0.62, x + 0.62, 6.22, 6.7, 0, 0.025); volutes(p, '#99958a', x, 6.27, 1.0, 0.36, 0.025); swing(p, T4, CAP, x, 6.72, 1.75, 0, 0.32, 'flat', 0.2); p.box(T4, x - 0.72, x + 0.72, 7.38, 7.5, 0, 0.17, true); p.detail(0.05, () => { for (const s of [-1, 1]) { curl(p, T4, x + s * 0.56, 7.28, 0.08, s, 0, 0.1); curl(p, T4, x + s * 0.14, 7.24, 0.06, -s, 0, 0.07); sprig(p, T4, x + s * 0.18, 7.25, s > 0 ? 0.1 : Math.PI - 0.1, 0.32, 0.1, 0.01, 0.05); } }); swing(p, T4, CAP, x, 9.72, 1.7, 0, 0.3, 'flat', 0.22); p.box(T4, x - 0.62, x + 0.62, 9.58, 9.72, 0, 0.05); }
  for (let k = 0; k < 13; k++) p.box(G4, 14.3, 15.04, 7.2 + k * 0.4, 7.56 + k * 0.4, 0, 0.045); p.limb('metal#b9b8b0', [15.0, 0.1, 0.13], [15.0, 12.3, 0.13], 0.06, 0.06, 7); for (const y of [2, 5, 8, 11]) p.box('metal#8c8b84', 14.92, 15.08, y, y + 0.06, 0, 0.2);
  // niche with a figure of dark wood, boxes on the ledges
  p.box('#8d8878', 8.66, 9.32, 4.5, 5.62, 0, 0.06); p.arc('#8d8878', 8.99, 5.62, 0, 0.33, 0, 0.06, 0, Math.PI, 12); p.box('#3a332a', 8.74, 9.24, 4.56, 5.6, 0.06, 0.066); p.arc('#3a332a', 8.99, 5.6, 0, 0.25, 0.06, 0.066, 0, Math.PI, 12); p.figure('#5e4a33', 8.99, 4.6, 0.16, 0.95); p.arc(IRON, 8.99, 5.62, 0.33, 0.42, 0, 0.3, 0, Math.PI, 12);
  for (const x of [4.0, 7.8, 10.4]) { p.box(IRON, x - 0.45, x + 0.45, 4.1, 4.28, 0.14, 0.34, true); p.detail(0.04, () => { for (let k = 0; k < 14; k++) sprig(p, '#4f6341', x - 0.42 + k * 0.065, 4.28, 1.2 + chance(k, 9), 0.2, 0.07, 0.24, 0.04); }); }
  arm(p, 14.6, 6.35, 1.75, 0.62); bierklinik(p, 14.6, 6.12, 0.55, 1.15, 0.95); arm(p, 11.6, 6.1, 1.6, 0.55); lamp(p, 11.6, 6.05, 1.5, 0.55); banner(p, 11.75, 5.75, 0.3, 0.85, 1.6); arm(p, 5.4, 5.9, 1.6, 0.55); lamp(p, 5.4, 5.85, 1.5, 0.5); banner(p, 5.55, 5.55, 0.3, 0.85, 1.6);
  p.limb(IRON, [9.4, 3.05, 0], [9.4, 3.15, 0.6], 0.016, 0.016, 5); lamp(p, 9.4, 3.13, 0.58, 0.4);
});
const DRAGON: FrontPlan = {
  house: 'context-635', photos: ['commons:Wien 01 Steindlgasse 04 a.jpg'], shop: -1, open: true, bare: [1, 2], top: 12.8, base: G4, wall: W4, trim: T4, sashes: WHITE,
  lines: [{ edges: [1, 2], at: D4.at }],
  rows: [NONE, { y: [3.95, 7.1], w: 1.08, lo: 4.18, hi: 6.15, frame: 0.1, head: 'none', sill: false, sash: [2, 3], wall: G4, face: 'joints', course: 0.5, deep: 0.03 }, { y: [7.1, 10.25], w: 1.08, lo: 7.5, hi: 9.5, frame: 0.12, head: 'none', sill: false, sash: [2, 3] }, { y: [10.25, 12.8], w: 1.02, lo: 10.62, hi: 12.02, frame: 0.05, head: 'none', sill: false, sash: [2, 2] }],
  members: [D4.put('stDragon'), { is: 'cornice', y: [12.35, 12.8], d: 0.42, under: 'none', roof: CAP }],
};

// ---------------------------------------------------------------- Kleeblattgasse 1 and 3: the long plain house between both lanes, up to the pharmacy
const GY = '#a59e92', GR = '#b3ac97', TR = '#b9b3a6', BRW = '#b0a48d', OCH = '#cdb684', FT = '#6b6a68', DK = '#4b4a49';
const g1 = { y: [4.75, 8.0] as Pt, w: 1.0, lo: 5.15, hi: 7.05, frame: 0.24, head: 'none', sill: false, sash: [2, 3], face: 'joints', course: 0.48, deep: 0.025 } satisfies FrontRow, g2 = { y: [8.0, 11.6] as Pt, w: 1.0, lo: 8.8, hi: 10.65, frame: 0.06, head: 'none', sill: true, sash: [2, 3] } satisfies FrontRow, g3 = { ...g2, y: [11.6, 16.3] as Pt, lo: 12.35, hi: 14.15 } satisfies FrontRow;
/** belts of the long house: broad pale strip under the first floor, a ledge with sheet metal under the second */
const belts = (p: Part, a: number, b: number): void => { p.box(TR, a, b, 4.62, 5.02, 0, 0.05); p.box(GY, a, b, 4.5, 4.62, 0, 0.09, true); p.box(GY, a, b, 7.86, 8.0, 0, 0.12, true); p.box(CAP, a, b, 8.0, 8.05, 0, 0.17, true); };
/** the same ledges on the side of the Kleeblattgasse, heavier */
const ledges = (p: Part, m: Mat, a: number, b: number): void => { for (const y of [4.45, 7.72]) { p.box(m, a, b, y, y + 0.14, 0, 0.08, true); p.box(m, a, b, y + 0.14, y + 0.3, 0, 0.17, true); p.box(CAP, a, b, y + 0.3, y + 0.36, 0, 0.26, true); } };
/** window of its ground floor: deep pale frame on a dark foot; some of them are cases with lit goods */
const low = (x: number, k: number): Hole => (k % 3 === 2 ? { x, w: 1.05, hi: 3.05, is: 'shop', kind: 'beauty', enter: true, m: 'sash#4b463f', trim: 0.24, tm: '#c3beb2', td: 0.07, deep: 0.3 } : { x, w: 1.05, lo: 0.78, hi: 3.05, is: 'shop', kind: k % 2 ? 'beauty' : 'generic2', m: 'sash#5b564d', trim: 0.24, tm: '#c3beb2', td: 0.07, deep: 0.3 });
const LOW = { wall: GR, h: 0.46, d: 0.022, gap: 0.03, foot: 0.72, footM: FT, footD: 0.09 };
/** quoins of blocks at an end: `s` the way they reach */
const blocks = (p: Part, m: Mat, x: number, s: number, y0: number, y1: number, w = 0.62, h = 0.46, d = 0.07): void => { for (let k = 0; y0 + (k + 1) * h <= y1 + 0.02; k++) { const e = x + s * (k % 2 ? w : w * 1.45); p.box(m, Math.min(x, e), Math.max(x, e), y0 + k * h + 0.03, y0 + (k + 1) * h - 0.03, 0, d, true); } };
/** ground-floor window or door towards the Kleeblattgasse, under its small hood */
const barred = (x: number, bars = true): Hole => ({ x, w: 1.0, lo: 0.95, hi: 3.0, is: 'window', m: 'sash#4d3a2a', sash: [2, 3], trim: 0.24, tm: '#aba294', td: 0.07, deep: 0.3, bars: bars ? 'bars' : undefined });
const eaved = (p: Part, m: Mat, xs: number[], y: number): void => { for (const x of xs) swing(p, m, m, x, y, 1.75, 0, 0.2, 'flat', 0.16); };

const A2 = place(0, 6.45, [3.4]), B2 = place(1, 7.12, [0.95, 4.05]), C2 = place(2, 4.19, [0.95, 2.6]), D2 = place(4, 10.2, [1.95, 4.6, 8.2]);
pieces.stEnd = all(ground(6.45, 4.75, [low(3.4, 0)], LOW), (p) => { belts(p, 0, 6.45); blocks(p, '#b9ad8a', 0, 1, 0.75, 4.5); blocks(p, GY, 0, 1, 5.05, 7.8); blocks(p, '#b9ad8a', 6.45, -1, 0.75, 4.5); blocks(p, GY, 6.45, -1, 5.05, 7.8); });
pieces.stBend = all(ground(7.12, 4.75, [low(0.95 + 0.1, 1), low(4.05, 2)], LOW), (p) => { belts(p, 0, 7.12); p.limb('metal#8f8d86', [0.12, 0.1, 0.1], [0.12, 15.9, 0.1], 0.055, 0.055, 7); });
/** the end of the lane under the Madonna */
const MA = 'metal#5c5d60';
const madonna = (p: Part, x: number, y: number): void => {
  p.arc('#6b6c6e', x, y, 0, 0.44, 0, 0.03, 0, Math.PI * 2, 24); p.arc(MA, x, y, 0.38, 0.41, 0.03, 0.06, 0, Math.PI * 2, 24); wreath(p, MA, x, y, 0.06, 0.48, 0.08);
  p.ball(MA, [x + 0.04, y - 0.12, 0.04], [0.24, 0.2, 0.09], 9); p.ball(MA, [x + 0.05, y + 0.16, 0.08], [0.1, 0.12, 0.09], 8); p.limb(MA, [x + 0.12, y + 0.16, 0.05], [x + 0.2, y - 0.1, 0.05], 0.06, 0.07, 6); p.ball(MA, [x - 0.12, y + 0.1, 0.1], [0.06, 0.065, 0.06], 7); p.ball(MA, [x - 0.1, y - 0.04, 0.1], [0.08, 0.11, 0.06], 7); p.limb(MA, [x - 0.06, y - 0.1, 0.12], [x + 0.1, y - 0.14, 0.13], 0.04, 0.03, 6); p.limb(MA, [x - 0.12, y, 0.13], [x + 0.03, y + 0.1, 0.14], 0.025, 0.02, 5); p.limb(MA, [x + 0.2, y - 0.12, 0.1], [x - 0.08, y - 0.12, 0.15], 0.045, 0.03, 6);
  p.box(MA, x - 0.13, x + 0.13, y - 0.72, y - 0.46, 0, 0.09); p.ball('#7a7b7d', [x, y - 0.59, 0.09], [0.07, 0.1, 0.03], 8); p.detail(0.04, () => { for (const s of [-1, 1]) { curl(p, MA, x + s * 0.16, y - 0.47, 0.05, s, 0.03, 0.12); curl(p, MA, x + s * 0.12, y - 0.74, 0.04, -s, 0.03, 0.1); } });
};
pieces.stMadonna = all(ground(4.19, 4.75, [{ ...barred(0.95, false), hi: 3.15, w: 0.95, m: 'sash#8f6236', trim: 0.26, tm: '#a9a395' }, { ...barred(2.6), hi: 3.15, w: 0.95, m: 'sash#7a5530', trim: 0.26, tm: '#a9a395' }], { wall: OCH, foot: 0.52, footM: DK, footD: 0.06 }), (p, at) => {
  ledges(p, BRW, 0, 4.19); madonna(p, 1.78, 4.0); nameplate('Kleeblatt', 0.74, 3.82, 0.46)(p, { ...at, x0: 3.7 });
  swing(p, BRW, CAP, 1.78, 11.15, 3.3, 0, 0.3, 'flat', 0.3); p.box('#a89c85', 1.78 - 0.16, 1.78 + 0.16, 8.75, 11.1, 0, 0.05); for (const x of C2.xs) p.box('#a89c85', x - 0.68, x + 0.68, 8.28, 8.82, 0, 0.03); p.box(BRW, 0.05, 3.5, 12.1, 12.3, 0, 0.24, true); p.box(CAP, 0.02, 3.53, 12.3, 12.35, 0, 0.28, true); for (const x of [0.5, 1.5, 2.05, 3.1]) p.prism('#a89c85', [[x - 0.09, 11.8], [x + 0.09, 11.8], [x + 0.11, 12.1], [x - 0.11, 12.1]], 0, 0.17);
  for (const s of [-1, 1]) p.box('#a89c85', 1.78 + s * 1.5 - 0.08, 1.78 + s * 1.5 + 0.08, 8.3, 8.8, 0, 0.04);
});
pieces.stTurn = all(ground(2.42 + 0.47, 4.75, [], { wall: OCH, foot: 0.52, footM: DK, footD: 0.06 }), (p) => ledges(p, BRW, 0, 2.89));
pieces.stBack = all(ground(10.2, 4.75, [{ x: 1.95, w: 1.0, hi: 2.45, is: 'door', m: 'sash#4f3a29', leaves: 2, trim: 0.18, tm: '#857660', td: 0.05 }, { ...barred(4.6), w: 0.9 }, { ...barred(8.2), w: 0.9 }], { wall: '#ada28d', foot: 0.52, footM: DK, footD: 0.05 }), (p) => { for (const [a, b] of [[2.65, 3.88], [5.32, 7.48], [8.92, 10.2]]) p.box(OCH, a, b, 0.5, 2.5, 0, 0.006); for (const x of [4.6, 8.2]) p.box(OCH, x - 0.72, x + 0.72, 0.5, 0.8, 0, 0.006); p.box(OCH, 0, 1.25, 0.5, 2.5, 0, 0.006); ledges(p, BRW, 0, 10.2); eaved(p, BRW, D2.xs, 10.95); eaved(p, BRW, D2.xs, 14.45); p.box('#e1ded3', 1.8, 2.12, 3.75, 4.02, 0, 0.03); p.text('sash#1d1d1f', '3', 1.96, 3.79, 0.18, 0.03, 0.003); });
const back: Partial<FrontRow> = { wall: BRW, face: 'plain' };
const LONG: FrontPlan = {
  house: 'context-642', photos: ['commons:Wien 01 Steindlgasse a.jpg', 'commons:Wien Kleeblattgasse1bis3.jpg', 'commons:Kleeblattgasse (125297803).jpeg', 'commons:Tondo Madonna & Child, Tuchlauben 9, Vienna.jpg'], shop: -1, open: true, bare: [2, 3, 6, 7, 8, 9, 10], top: 16.3, base: GR, wall: GY, trim: TR, sashes: WHITE,
  lines: [{ edges: [2], at: A2.at }, { edges: [3], at: B2.at }, { edges: [6], at: C2.at, rows: { 1: { ...back, frame: 0.22 }, 2: { ...back, lo: 8.95, hi: 10.95, frame: 0.18, sill: false }, 3: { ...back, lo: 12.45, hi: 14.4, frame: 0.16, sill: false } } }, { edges: [7, 8], at: [0.5], rows: { 1: { ...back, at: [] }, 2: { ...back, at: [] }, 3: { ...back, at: [] } } }, { edges: [9, 10], at: D2.at, rows: { 1: { ...back, frame: 0.2 }, 2: { ...back, lo: 8.95, hi: 10.75, frame: 0.16 }, 3: { ...back, lo: 12.45, hi: 14.25, frame: 0.16 } } }],
  rows: [NONE, g1, g2, g3],
  members: [A2.put('stEnd'), B2.put('stBend'), C2.put('stMadonna'), { is: 'piece', name: 'stTurn', line: 3, at: -1, y: 0 }, D2.put('stBack'), { is: 'cornice', line: [0, 1, 2, 3, 4], y: [15.7, 16.3], d: 0.5, under: 'none', roof: CAP }],
};

const E1 = place(0, 9.44, [2.0, 5.1, 8.2]), F1 = place(1, 9.47, [0.95, 6.3]);
/** wall towards the Kleeblattgasse: smooth courses, a foot half white, half black */
const LANE = { wall: '#aba08b', h: 0.46, d: 0.02, gap: 0.03, foot: 0.62, footM: '#bfbbb0', footD: 0.05 };
pieces.stLong = all(ground(9.44, 4.75, [low(2.0, 1), low(5.1, 2), low(8.2, 0)], LOW), (p) => belts(p, 0, 9.44));
pieces.stLane = all(ground(9.47, 4.75, [barred(0.95), { x: 6.3, w: 0.95, hi: 3.0, is: 'door', m: 'sash#4a4238', fan: 2.3, trim: 0.24, tm: '#aba294', td: 0.07, deep: 0.3 }], LANE), (p) => { ledges(p, '#a4998a', 0, 9.47); eaved(p, '#a4998a', [0.95, 6.3], 3.28); eaved(p, '#a4998a', [0.95, 6.3], 7.28); p.box(FT, 0, 4.6, 0, 0.62, 0.05, 0.056); p.box('sash#cfcdc4', 3.7, 3.95, 1.3, 2.3, 0, 0.05); p.limb('metal#6d6a64', [4.5, 0, 0.35], [4.5, 0.8, 0.1], 0.08, 0.06, 6); });
const MIDDLE: FrontPlan = {
  house: 'context-666', photos: ['commons:Wien 01 Steindlgasse a.jpg', 'commons:Kleeblattgasse (125297803).jpeg'], shop: -1, open: true, bare: [1, 3], top: 18.3, base: GR, wall: GY, trim: TR, sashes: WHITE,
  lines: [{ edges: [1], at: E1.at }, { edges: [3], at: F1.at, rows: { 1: { ...back, wall: '#aba08b', face: 'plain' }, 2: { ...back, wall: '#aba08b' }, 3: { ...back, wall: '#aba08b' } } }],
  rows: [NONE, g1, g2, { ...g3, y: [11.6, 18.3] }],
  members: [E1.put('stLong'), F1.put('stLane'), { is: 'cornice', line: [0, 1], y: [15.7, 16.3], d: 0.5, under: 'none', roof: CAP }],
};

// ---------------------------------------------------------------- Tuchlauben 9: pharmacy Zum weißen Storch; behind it, in the same record, the first 6.4 and 7.2 m of the long house
const YL = '#d0ba8b', YT = '#c9b283', PW = '#c4c3bf', BLK = 'sash#1d1e20', CL = '#6f7073', K9 = place(2, 15.73, [2.6, 6.0, 9.8, 13.5]), T9 = place(1, 6.94, [2.4, 4.95]), S9 = place(0, 14.92, [1.87, 4.97, 8.9, 12.3]);
const moll = (p: Part, x: number, y: number, w: number): void => { p.box(BLK, x - w / 2, x + w / 2, y, y + 0.62, 0, 0.09); p.detail(0.015, () => { for (const v of [y + 0.05, y + 0.555]) p.box(GOLD, x - w / 2 + 0.05, x + w / 2 - 0.05, v, v + 0.014, 0.09, 0.093); for (const s of [-1, 1]) p.box(GOLD, x + s * (w / 2 - 0.055) - 0.007, x + s * (w / 2 - 0.055) + 0.007, y + 0.05, y + 0.57, 0.09, 0.093); }); p.text('sash#c5d0d4', 'APOTHEKE', x - w * 0.175, y + 0.16, 0.3, 0.09, 0.01, 6.2, true); p.text('sash#c5d0d4', 'A', x + w * 0.165, y + 0.16, 0.3, 0.09, 0.01, 6.2, true); p.box('sash#c5d0d4', x + w * 0.21 - 0.02, x + w * 0.21 + 0.02, y + 0.29, y + 0.33, 0.09, 0.1); p.text('sash#c5d0d4', 'MOLL', x + w * 0.33, y + 0.16, 0.3, 0.09, 0.01, 6.2, true); };
const black = (p: Part, x: number, w: number, lo: number, hi: number): void => { p.box(GOLD, x - w / 2 - 0.02, x + w / 2 + 0.02, lo - 0.02, hi + 0.02, 0.07, 0.1); p.box(BLK, x - w / 2, x + w / 2, lo, hi, 0.1, 0.11); p.text('sash#b9c6ca', 'A MOLL', x, hi - 0.42, 0.13, 0.11, 0.003, 5.8, true); blackletter(p, 'sash#a9adac', 'Apotheke', x - w * 0.36, x + w * 0.36, hi - 0.72, 0.09, 0.115); blackletter(p, 'sash#a9adac', 'zum', x - w * 0.12, x + w * 0.12, hi - 0.9, 0.06, 0.115); blackletter(p, 'sash#a9adac', 'Storch', x - w * 0.3, x + w * 0.3, hi - 1.12, 0.09, 0.115); };
/** the white stork of the pharmacy on its gilt bracket */
const stork = (p: Part, x: number, y: number, z: number): void => {
  const w = '#d4d3cd', leg = '#b5674a'; p.box('#c2ab7c', x - 0.2, x + 0.26, y - 0.1, y + 0.85, 0, 0.012);
  p.lathe(GOLD, [[0.21, y], [0.23, y - 0.05], [0.18, y - 0.09], [0.17, y - 0.2], [0.11, y - 0.4], [0.05, y - 0.5], [0.06, y - 0.55], [0, y - 0.6]], x, z * 0.62, 12); p.ball(GOLD, [x, y - 0.24, z * 0.62 + 0.14], [0.08, 0.1, 0.05], 8); p.detail(0.04, () => { for (const s of [-1, 1]) curl(p, GOLD, x + s * 0.15, y - 0.13, 0.05, s, z * 0.5, z * 0.5 + 0.12); });
  for (const s of [-1, 1]) p.limb(leg, [x + s * 0.04, y, z * 0.7], [x + s * 0.035, y + 0.32, z * 0.7], 0.016, 0.022, 6); p.ball(w, [x - 0.01, y + 0.46, z * 0.7], [0.12, 0.2, 0.13], 10); for (const s of [-1, 1]) { p.ball(w, [x + s * 0.09, y + 0.48, z * 0.66], [0.05, 0.16, 0.1], 8); p.ball('#33343a', [x + s * 0.09, y + 0.34, z * 0.6], [0.04, 0.15, 0.07], 8); }
  p.limb(w, [x + 0.01, y + 0.6, z * 0.75], [x + 0.06, y + 0.7, z * 0.92], 0.06, 0.04, 7); p.limb(w, [x + 0.06, y + 0.7, z * 0.92], [x + 0.04, y + 0.83, z * 0.92], 0.04, 0.035, 7); p.ball(w, [x + 0.05, y + 0.86, z * 0.95], [0.05, 0.05, 0.06], 8); p.limb('#c0603a', [x + 0.07, y + 0.86, z * 0.98], [x + 0.2, y + 0.77, z * 1.1], 0.02, 0.005, 6);
};
const pier = (p: Part, x: number, y: number): void => { p.box(PW, x - 0.17, x + 0.17, 0, y, 0, 0.14, true); p.box(PW, x - 0.21, x + 0.21, 0, 0.55, 0, 0.18, true); p.box(PW, x - 0.23, x + 0.23, y - 0.14, y, 0, 0.2, true); p.box(PW, x - 0.2, x + 0.2, y - 0.24, y - 0.14, 0, 0.17, true); };
const YG = { wall: YL, h: 0.45, d: 0.02, gap: 0.03, foot: 0.75, footM: CL, footD: 0.07 };
/** the ledges of the pharmacy: they stand further out over the shop and at the corners */
const cap9 = (p: Part, a: number, b: number): void => { p.box(YT, a, b, 4.36, 4.5, 0, 0.1, true); p.box(YT, a, b, 4.5, 4.66, 0, 0.24, true); p.box(CAP, a, b, 4.66, 4.71, 0, 0.3, true); p.box(YT, a, b, 7.35, 7.5, 0, 0.1, true); p.box(YT, a, b, 7.5, 7.66, 0, 0.22, true); p.box(YT, a, b, 7.66, 7.84, 0, 0.36, true); p.box(CAP, a, b, 7.84, 7.9, 0, 0.42, true); };
const edge9 = (p: Part, x: number, s: number): void => { blocks(p, YL, x, s, 0.8, 4.35, 0.6); blocks(p, YL, x, s, 4.75, 7.3, 0.6); blocks(p, YL, x, s, 7.95, 15.0, 0.42, 0.44); const e = x + s * 1.0; p.box(CL, Math.min(x, e), Math.max(x, e), 0, 0.78, 0, 0.15, true); };
/** the grey house begins on this wall: its plaster and its courses lie before the yellow one, with room for the windows */
const grey = (p: Part, a: number, b: number, xs: number[], m: Mat): void => {
  const wins = xs.flatMap((x): Win[] => [{ x, w: 0.98, lo: 5.16, hi: 7.04 }, { x, w: 0.98, lo: 8.81, hi: 10.64 }, { x, w: 0.98, lo: 12.36, hi: 14.14 }]); p.wall(m, a, b, 4.7, 15.2, wins, 0.03, 0.2);
  for (const v of wins) { const t = v.lo < 6 ? 0.24 : 0.08, d = v.lo < 6 ? 0.1 : 0.05, [l, r] = [v.x - v.w / 2, v.x + v.w / 2]; p.box(TR, l - t, l, v.lo, v.hi + t, 0.03, d); p.box(TR, r, r + t, v.lo, v.hi + t, 0.03, d); p.box(TR, l, r, v.hi, v.hi + t, 0.03, d); p.box(TR, l - t, r + t, v.lo - 0.1, v.lo, 0.03, d + 0.07, true); }
  for (const x of xs) for (const s of [-1, 1]) p.box(m, Math.min(x + s * 0.5, x + s * 0.488), Math.max(x + s * 0.5, x + s * 0.488), 0.95, 2.98, -0.26, 0.01);
  p.box(m, a - 0.02, b, 15.15, 15.75, 0, 0.52, true); p.courses(m, a, b, 5.05, 7.7, 0.03, 0.02, 0.48, wins.map((w) => ({ ...w, w: w.w + 0.5, hi: w.hi + 0.25, lo: w.lo - 0.25 })), 0, 0.03); };
pieces.stFront = all(ground(6.94, 4.4, [2.48, 3.57, 4.66].map((x, k): Hole => ({ x, w: 0.82, hi: 3.02, is: 'shop', kind: 'pharmacy', enter: k === 1, m: 'sash#3b2a22', deep: 0.32 })), YG), (p, at) => {
  edge9(p, 0, 1); edge9(p, 6.94, -1); cap9(p, 0, 6.94); p.box(PW, 1.6, 5.55, 3.28, 4.3, 0, 0.12, true); p.box(YT, 1.55, 5.6, 3.1, 3.26, 0, 0.16, true); p.on([1.62, 0.12], [5.53, 0.12], (q) => moll(q, 1.955, 3.48, 3.5)); for (const x of [1.88, 5.26]) pier(p, x, 3.1);
  for (const x of [3.03, 4.12]) { p.lathe(PW, [[0.2, 0], [0.2, 0.55], [0.17, 0.58], [0.19, 0.64], [0.155, 0.72], [0.15, 1.6], [0.13, 2.8], [0.16, 2.86], [0.13, 2.9], [0.2, 3.0], [0.2, 3.1]], x, 0.06, 14); }
  black(p, 1.2, 0.72, 1.15, 2.6); p.box('sash#c9b48a', 5.82, 6.42, 1.2, 2.45, 0.07, 0.11); p.box('#7e9db0', 5.86, 6.38, 1.65, 2.41, 0.11, 0.115); p.box('#6f8a4e', 5.86, 6.38, 1.24, 1.65, 0.11, 0.115); p.ball('#dcdad2', [6.14, 1.88, 0.115], [0.08, 0.15, 0.01], 8); p.limb('#c0603a', [6.13, 1.5, 0.12], [6.13, 1.75, 0.12], 0.01, 0.01, 4); p.limb('#dcdad2', [6.1, 2.0, 0.12], [6.06, 2.18, 0.12], 0.02, 0.02, 5);
  stork(p, 0.32, 3.5, 0.42); nameplate('Tuchlauben', 0.95, 5.15, 0.5, 0.07)(p, { ...at, x0: 0.62 }); p.box('#e1ded3', 6.1, 6.42, 3.2, 3.45, 0.07, 0.1); p.text('sash#1d1d1f', '9', 6.26, 3.24, 0.17, 0.1, 0.003);
  // cross of the pharmacy and its name, side by side over the street
  p.limb(IRON, [3.7, 5.0, 0.1], [3.7, 7.1, 0.1], 0.02, 0.02, 5); p.box(BLK, 3.64, 3.76, 5.15, 5.52, 0.12, 1.75); across(p, 3.7, 0.12, 1.75, 0.062, (q, long) => q.text('sash#d5dcdc', 'APOTHEKE', long / 2, 5.23, 0.2, 0, 0.004, 6.2, true)); p.box('sash#2c6a52', 3.63, 3.77, 6.2, 6.5, 0.12, 1.35); p.box('sash#2c6a52', 3.63, 3.77, 5.85, 6.85, 0.62, 0.95); across(p, 3.7, 0.3, 1.3, 0.072, (q, long) => p.detail(0.02, () => { for (let k = 0; k < 7; k++) q.box('glow#4fb98a', long / 2 - 0.11, long / 2 + 0.11, 5.92 + k * 0.13, 5.95 + k * 0.13, 0, 0.004); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) q.box('glow#4fb98a', long / 2 + s * 0.3 - 0.13, long / 2 + s * 0.3 + 0.13, 6.25 + k * 0.08, 6.28 + k * 0.08, 0, 0.004); }));
  // the sign of the Bierklinik hangs at this corner, high over the mouth of the Steindlgasse
  arm(p, 0.5, 11.2, 1.9, 0.6); bierklinik(p, 0.5, 11.0, 0.35, 1.5, 1.3, true);
});
pieces.stSide = all(ground(14.92, 4.4, [low(1.87, 0), low(4.97, 1), { x: 9.35, w: 1.2, lo: 0.75, hi: 2.95, is: 'shop', kind: 'pharmacy', m: 'sash#33343a', trim: 0.22, tm: PW, td: 0.06 }, { x: 11.05, w: 1.2, lo: 0.75, hi: 2.95, is: 'shop', kind: 'pharmacy', m: 'sash#33343a', trim: 0.22, tm: PW, td: 0.06 }, { x: 12.7, w: 1.0, hi: 2.95, is: 'shop', kind: 'pharmacy', enter: true, m: 'sash#3b2a22', trim: 0.16, tm: PW, td: 0.05, deep: 0.34 }], YG), (p, at) => {
  p.box(GR, 0, 6.42, 3.35, 4.4, 0, 0.03); p.box(GR, 0, 1.05, 0.78, 3.35, 0, 0.03); p.box(GR, 2.7, 4.15, 0.78, 3.35, 0, 0.03); p.box(GR, 5.8, 6.42, 0.78, 3.35, 0, 0.03); grey(p, 0, 6.42, [1.87, 4.97], GY); belts(p, 0, 6.42); edge9(p, 14.92, -1); cap9(p, 6.42, 14.92); for (const [a, b] of [[8.0, 8.5], [10.17, 10.23], [11.87, 12.02]]) p.box(PW, a, b, 0.75, 3.1, 0, 0.06); p.box(PW, 8.0, 12.02, 2.95 + 0.2, 3.3, 0, 0.06); p.box(YL, 8.0, 13.2, 3.42, 4.32, 0, 0.05); p.on([8.3, 0.05], [12.7, 0.05], (q) => moll(q, 2.2, 3.55, 3.7)); nameplate('Steindl', 0.86, 5.2, 0.5, 0.07)(p, { ...at, x0: 14.35 });
});
pieces.stLane9 = all(ground(15.73, 4.4, [{ x: 5.35, w: 1.2, hi: 2.95, is: 'shop', kind: 'pharmacy', enter: true, m: 'sash#3b2a22', deep: 0.34 }, barred(9.8), { x: 13.5, w: 1.0, lo: 0.95, hi: 3.0, is: 'shop', kind: 'beauty', m: 'sash#4d3a2a', trim: 0.24, tm: '#aba294', td: 0.07 }], YG), (p) => {
  const m = '#aba08b'; edge9(p, 0, 1); cap9(p, 0, 8.5); for (const x of [1.7, 4.5, 6.2]) pier(p, x, 3.1); black(p, 3.1, 1.15, 1.0, 2.75); p.box(PW, 1.5, 6.45, 3.12, 3.3, 0, 0.16, true); blocks(p, YL, 8.5, -1, 0.8, 4.35, 0.55); blocks(p, YL, 8.5, -1, 4.75, 7.3, 0.55); blocks(p, YL, 8.5, -1, 7.95, 15.0, 0.42, 0.44);
  for (const [a, b, y0, y1] of [[8.5, 15.73, 3.28, 4.4], [8.5, 9.05, 0.6, 3.28], [10.55, 12.75, 0.6, 3.28], [14.25, 15.73, 0.6, 3.28]]) p.box(m, a, b, y0, y1, 0, 0.03); grey(p, 8.5, 15.73, [9.8, 13.5], m); p.box('#bfbbb0', 8.5, 15.73, 0, 0.62, 0, 0.09); ledges(p, '#a4998a', 8.5, 15.73); eaved(p, '#a4998a', [9.8, 13.5], 3.28); eaved(p, '#a4998a', [9.8, 13.5], 7.28); p.box('#e1ded3', 11.5, 11.82, 3.85, 4.12, 0.03, 0.06); p.text('sash#1d1d1f', '1', 11.66, 3.89, 0.18, 0.06, 0.003);
});
const w9 = (lo: number, hi: number, frame: number, lo1: number, hi1: number, f1: number): Pick<FrontRow, 'w' | 'lo' | 'hi' | 'frame' | 'head' | 'sill' | 'sash'> & { g: NonNullable<FrontRow['bays']>[string] } => ({ w: 1.0, lo, hi, frame, head: 'none', sill: false, sash: [2, 2], g: { lo: lo1, hi: hi1, frame: f1, sash: [2, 3] } });
const row9 = (y: Pt, o: ReturnType<typeof w9>, more: Partial<FrontRow> = {}): { row: FrontRow; g: ReturnType<typeof w9>['g'] } => { const { g, ...r } = o; return { row: { y, ...r, ...more }, g }; };
const R9 = [row9([4.4, 7.85], w9(5.0, 6.8, 0.2, 5.15, 7.05, 0), { face: 'joints', course: 0.46, deep: 0.022 }), row9([7.85, 11.3], w9(8.55, 10.25, 0.13, 8.8, 10.65, 0)), row9([11.3, 15.7], w9(11.9, 13.5, 0.13, 12.35, 14.15, 0))];
const mixed = (axes: number[]): Record<number, Partial<FrontRow>> => Object.fromEntries(R9.map(({ g }, k) => [k + 1, { bays: Object.fromEntries(axes.map((a) => [a, g])) }]));
const STORCH: FrontPlan = {
  house: 'w107959698', photos: ['commons:Bierklinik - panoramio.jpg', 'commons:Wien Apotheke zum weißen Storch 02.jpg', 'commons:GuentherZ 2008-02-16 0130 Wien01 Tuchlauben Storchenapotheke Moll.jpg', 'commons:Wien Tuchlauben - Storchapotheke.jpg', 'commons:Kleeblattgasse (125297803).jpeg'], shop: -1, open: true, bare: [1, 2, 3], top: 15.7, base: YL, wall: YL, trim: YT, sashes: WHITE,
  lines: [{ edges: [3], at: S9.at, rows: mixed([0, 1]) }, { edges: [2], at: T9.at }, { edges: [1], at: K9.at, rows: mixed([2, 3]) }],
  rows: [NONE, ...R9.map((r) => r.row)],
  members: [K9.put('stLane9'), T9.put('stFront'), S9.put('stSide'), { is: 'cornice', line: [0, 1, 2], y: [15.15, 15.7], d: 0.5, under: 'none', roof: CAP }],
};
export const fronts: FrontPlan[] = [DRAGON, LONG, MIDDLE, STORCH];

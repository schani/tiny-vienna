import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { dormer, eaves, fence, figure, GLASS, IRON, LEAD, leaf, ledge, low, PLASTER, RIM, rim, ROUGH, rows, settle, STONE, TILE, WHITE } from './councilKit';
import { type Pt } from './laneKit';
import { NONE, place } from './lineKit';

/** Salvatorgasse 10 and Fischerstiege 1 to 7: one estate of the city of 1950 that turns from the lane down the stairs and swings round to the Salzgries. Heights are over the foot of the house, the pavement falls to -5.3. */
export const pieces: Pieces = {};
const JOINT = '#85868a', MINT = '#a9c3ae', LIME: Mat = 'sash#a9bd45', DARK: Mat = 'sash#34383d', BLUE = '#1f2f55';
const C: Pt[] = [[86.2, -693.66], [102.97, -681.06], [114.07, -671.93], [121.16, -679.9], [119.43, -681.44], [124.72, -688.44], [128.76, -696.23], [129.82, -698.97], [137.41, -729.01], [134.74, -729.69], [139.56, -750.01]];
const len = (i: number): number => Math.hypot(C[i + 1][0] - C[i][0], C[i + 1][1] - C[i][1]);
/** point `q` of the plan as the front between corners i and i + 1 sees it: along, out */
const seen = (i: number, q: Pt): Pt => { const l = len(i), [ux, uz] = [(C[i + 1][0] - C[i][0]) / l, (C[i + 1][1] - C[i][1]) / l], [x, z] = [q[0] - C[i][0], q[1] - C[i][1]]; return [x * ux + z * uz, -x * uz + z * ux]; };
const [LA, LB, LD, LR, LE, LF] = [len(0), len(1), len(2), len(3), len(8), len(9)];
/** grey joints: a wall of smooth courses, dark lines between them cut by the openings */
const joints = (p: Part, m: Mat, long: number, y0: number, y1: number, h: number, wins: Win[]): void => {
  const n = Math.round((y1 - y0) / h), s = (y1 - y0) / n;
  for (let k = 0; k <= n; k++) { const y = y0 + k * s, cuts = wins.filter((w) => w.lo < y + 0.03 && w.hi > y - 0.03).map((w): Pt => { const r = w.arch && y > w.hi - w.w / 2 ? Math.sqrt(Math.max(0, (w.w / 2) ** 2 - (y - w.hi + w.w / 2) ** 2)) : w.w / 2; return [w.x - r, w.x + r]; }).sort((a, b) => a[0] - b[0]); let a = 0; for (const [u, v] of [...cuts, [long, long] as Pt]) { if (u - a > 0.05) { p.box(m, a, u, y - 0.022, y + 0.022, 0, 0.004, true); } a = Math.max(a, v); } }
};

// ---------------------------------------------------------------- Salvatorgasse: the plain part and the corner house
const FALL_A: [number[], number[]] = [[0.91, 0.88, 0.85, 0.82, 0.8, 0.76, 0.72, 0.68], [0.89, 0.86, 0.83, 0.8, 0.77, 0.74, 0.7, 0.66]], FALL_B: [number[], number[]] = [[0.68, 0.58, 0.46, 0.35, 0.24, -0.09], [0.66, 0.65, 0.58, 0.51, 0.44, 0.43]];
/** the eight doves of the frieze, each as it sits there: `front` with or without spread wings, `lying` and `turned` towards the side s */
const DOVES: Array<['front' | 'wings' | 'lying' | 'turned', number, number]> = [['wings', 0.26, 1], ['lying', 0.57, 1], ['front', 0.95, 1], ['turned', 1.19, -1], ['lying', 1.65, -1], ['wings', 2.01, 1], ['turned', 2.42, 1], ['wings', 2.74, 1]];
const dove = (q: Part, [kind, x, s]: (typeof DOVES)[number]): void => {
  const m = '#7c7a72', dark = '#67655e';
  if (kind === 'front' || kind === 'wings') { q.ball(m, [x, 0.21, 0.08], [0.11, 0.17, 0.09], 9); q.ball(m, [x, 0.375, 0.1], [0.06, 0.062, 0.062], 7); q.limb(m, [x, 0.365, 0.15], [x, 0.345, 0.18], 0.013, 0.005, 4); for (const e of [-1, 1]) { q.limb(m, [x + e * 0.045, 0.09, 0.09], [x + e * 0.05, 0.02, 0.11], 0.03, 0.036, 5); if (kind === 'wings') { const t: Pt[] = [[x + e * 0.07, 0.3], [x + e * 0.14, 0.35], [x + e * 0.22, 0.29], [x + e * 0.24, 0.08], [x + e * 0.17, 0.05], [x + e * 0.08, 0.14]]; q.prism(m, e < 0 ? t : [...t].reverse(), 0, 0.07); q.detail(0.03, () => { for (const k of [0, 1]) q.limb(dark, [x + e * (0.13 + k * 0.045), 0.3 - k * 0.02, 0.072], [x + e * (0.15 + k * 0.045), 0.08 + k * 0.01, 0.072], 0.007, 0.007, 3); }); } } }
  else if (kind === 'lying') { q.ball(m, [x, 0.14, 0.08], [0.18, 0.115, 0.09], 9); q.limb(m, [x + s * 0.1, 0.16, 0.08], [x + s * 0.15, 0.27, 0.09], 0.075, 0.05, 7); q.ball(m, [x + s * 0.155, 0.29, 0.09], [0.058, 0.052, 0.055], 7); q.limb(m, [x + s * 0.2, 0.285, 0.1], [x + s * 0.235, 0.275, 0.1], 0.015, 0.005, 4); q.limb(m, [x - s * 0.08, 0.15, 0.11], [x - s * 0.28, 0.11, 0.07], 0.07, 0.022, 6); q.detail(0.03, () => q.limb(dark, [x + s * 0.06, 0.16, 0.168], [x - s * 0.24, 0.12, 0.1], 0.007, 0.005, 3)); }
  else { q.limb(m, [x, 0.29, 0.09], [x - s * 0.06, 0.12, 0.08], 0.085, 0.1, 8); q.ball(m, [x + s * 0.03, 0.375, 0.1], [0.06, 0.055, 0.058], 7); q.limb(m, [x + s * 0.08, 0.37, 0.11], [x + s * 0.115, 0.36, 0.11], 0.014, 0.005, 4); q.limb(m, [x - s * 0.02, 0.26, 0.13], [x - s * 0.23, 0.04, 0.07], 0.06, 0.022, 6); q.limb(m, [x, 0.08, 0.08], [x + s * 0.01, 0.01, 0.1], 0.035, 0.045, 5); }
};
pieces.fiLane = (p) => {
  const q = new Part(), xs = Array.from({ length: 6 }, (_, k) => 1.85 + 3.46 * k), up = rows(q, 'fi a', xs, [5.38, 8.73, 12.08, 15.43], 1.25, 1.64), arches = xs.slice(0, 4).map((x): Win => ({ x, w: 1.45, lo: 0, hi: 3.55, arch: true })), [g0, g1] = [14.6, 20.2], door: Win = { x: 16.1, w: 1.5, lo: 0, hi: 3.25 }, pane: Win = { x: 18.55, w: 2.1, lo: 1.75, hi: 3.25 };
  q.wall(PLASTER, 0, LA, 4.45, 18.6, up, 0, 0.3); q.wall(JOINT, 0, LA, -0.1, 4.45, [...arches, door, pane], 0, 0.4); joints(q, '#5d5e62', LA, 1.25, 4.2, 0.62, [...arches, door, pane]);
  for (const a of arches) { const g = new Part(); g.pane({ x: 0, w: 1.45, lo: 0.9, hi: 3.55, arch: true }, -0.36, DARK, 2, 1, 0.07, GLASS); q.add(g, a.x, 0, 0); }
  q.box(DARK, 15.35, 16.85, 0.6, 3.25, -0.42, -0.36, true); q.pane({ x: 16.1, w: 1.3, lo: 1.1, hi: 3.15 }, -0.34, DARK, 2, 0, 0.09, GLASS); q.pane(pane, -0.3, DARK, 3, 0, 0.07, GLASS);
  q.box('metal#54565a', g0, g1, 3.62, 3.8, 0, 1.25, true); for (const x of [g0 + 0.7, g1 - 0.7]) q.limb(IRON, [x, 4.4, 0.02], [x, 3.8, 1.05], 0.03, 0.03, 5);
  q.run([[0, 0], [LA, 0]], ledge(5.0, 0.3, 0.2), STONE); q.run([[0, 0], [LA, 0]], ledge(4.2, 0.26, 0.14), STONE); q.box('#6b6961', 15.86, 18.85, 4.5, 4.94, 0, 0.02, true);
  q.curve(() => { const g = new Part(); for (const d of DOVES) dove(g, d); q.add(g, 15.86, 4.5, 0.02); });
  q.run([[0, 0], [LA, 0]], eaves(18.6), RIM); q.limb('metal#5d6f66', [13.96, 0.9, 0.09], [13.96, 18.1, 0.09], 0.06, 0.06, 8); q.detail(0.05, () => { for (let k = 0; k < 6; k++) q.limb('metal#4e5f57', [13.96, 2.4 + k * 3, 0.09], [13.96, 2.5 + k * 3, 0.09], 0.078, 0.078, 8); });
  for (const x of xs) stamp(q, 'fi dormer', x, 18.6, 0, (g) => dormer(g, 0)); q.box(STONE, 0, 1.0, 0, 1.22, 0, 0.05, true); for (let k = 0; k < 3; k++) q.box(STONE, xs[k] + 0.75, xs[k + 1] - 0.75, 0, 1.22, 0, 0.05, true); q.box(STONE, xs[3] + 0.75, 15.35, 0, 1.22, 0, 0.05, true); q.box(STONE, 16.85, LA, 0, 1.18, 0, 0.05, true);
  p.add(settle(q, LA, FALL_A), 0, 0, 0);
};
/** window of the corner house: hood of a straight slab, sill on a sunk panel; `round`: the slab swings up in the middle */
const hooded = (q: Part, hood: boolean, apron: boolean, round = false): void => {
  const w = 1.25, h = 1.65, e = w / 2 + 0.22; leaf(q, w, h); rim(q, w, h);
  if (hood) { if (round) { const l: Pt[] = [[-e - 0.06, h + 0.33], [-e + 0.28, h + 0.33], ...Array.from({ length: 9 }, (_, i): Pt => { const a = Math.PI * (1 - i / 8); return [Math.cos(a) * 0.48, h + 0.36 + Math.sin(a) * 0.3]; }), [e - 0.28, h + 0.33], [e + 0.06, h + 0.33]]; for (let i = 0; i + 1 < l.length; i++) { const [a, b] = [l[i], l[i + 1]]; if (b[0] - a[0] < 1e-3) continue; q.prism(STONE, [a, b, [b[0], b[1] + 0.13], [a[0], a[1] + 0.13]], 0, 0.24); q.prism(RIM, [[a[0], h + 0.17], [b[0], h + 0.17], b, a], 0, 0.05); } } else { q.box(RIM, -e, e, h + 0.17, h + 0.3, 0, 0.06, true); q.box(STONE, -e - 0.03, e + 0.03, h + 0.3, h + 0.37, 0, 0.17, true); q.box(STONE, -e - 0.07, e + 0.07, h + 0.37, h + 0.45, 0, 0.24, true); } }
  if (apron) { q.box(STONE, -e - 0.04, e + 0.04, -0.16, -0.05, 0, 0.17, true); q.box(RIM, -e, e, -0.68, -0.16, 0, 0.03, true); q.box(PLASTER, -e + 0.12, e - 0.12, -0.6, -0.26, 0.03, 0.034, true); for (const s of [-1, 1]) q.box(RIM, s < 0 ? -e + 0.1 : e - 0.13, s < 0 ? -e + 0.13 : e - 0.1, -0.61, -0.25, 0.03, 0.045, true); }
};
const SILLS = [5.05, 8.2, 11.35, 14.5, 17.65], TOPB = 21.1;
const corner = (q: Part, long: number, xs: number[], swung: number): Win[] => { xs.forEach((x, i) => SILLS.forEach((y, k) => { const round = i === swung && k === 1; stamp(q, `fi c${k > 3 ? 'top' : k ? (round ? 'round' : k === 3 ? 'last' : 'mid') : 'low'}`, x, y, 0, (g) => hooded(g, k < 4, k > 0 && k < 4, round)); })); q.wall(PLASTER, 0, long, 4.0, TOPB, xs.flatMap((x) => SILLS.map((lo): Win => ({ x, w: 1.25, lo, hi: lo + 1.65 }))), 0, 0.3); return []; };
const plate = (q: Part, s: string, x: number, y: number, w: number): void => { q.box(BLUE, x - w / 2, x + w / 2, y - 0.13, y + 0.13, 0.012, 0.035, true); q.detail(0.015, () => q.text('#e8e8e4', s, x, y - 0.045, 0.095, 0.036, 0.002)); };
pieces.fiCorner = (p) => {
  const q = new Part(), xs = [2.15, 5.45, 8.75, 12.05], arches = xs.slice(0, 3).map((x): Win => ({ x: x - 0.4, w: 1.5, lo: 0, hi: 3.0, arch: true })); corner(q, LB, xs, -1);
  q.wall(JOINT, 0, LB, -0.2, 4.0, arches, 0, 0.4); joints(q, '#4c4d51', LB, 0.75, 3.72, 0.6, arches); for (const a of arches) { q.pane({ x: a.x, w: 1.5, lo: 0.75, hi: 3.0, arch: true }, -0.36, DARK, 1, 0, 0.08, GLASS); }
  q.box('#5a5b5e', 12.95, 13.65, 2.4, 2.86, 0.01, 0.03, true);
  // guard stone at the corner
  q.curve(() => q.lathe('#8f8e8a', [[0.34, -0.2], [0.33, 0.5], [0.29, 0.86], [0.18, 1.0], [0, 1.04]], LB - 0.02, 0.14, 12));
  p.add(settle(q, LB, FALL_B), 0, 0, 0);
  p.run([[0, 0], [LB, 0], seen(1, C[3]), seen(1, C[4])], ledge(3.88, 0.38, 0.24), STONE); p.run([[0, 0], [LB, 0], seen(1, C[3]), seen(1, C[4])], ledge(4.9, 0.12, 0.08), STONE); p.run([[0, 0], [LB, 0], seen(1, C[3]), seen(1, C[4])], eaves(TOPB, 0.6), RIM); p.run([[0, 0], [LB, 0], seen(1, C[3]), seen(1, C[4])], [[0.5, TOPB], [0.04, TOPB + 0.6]], TILE);
};
const FALL_D: [number[], number[]] = [[-0.09, -0.48, -0.86, -1.23, -1.54, -1.86, -2.15, -2.31], [-0.11, -0.66, -1.04, -1.4, -1.71, -2.0, -2.18, -2.33]];
pieces.fiSteps = (p) => {
  const q = new Part(), xs = [2.55, 5.95, 9.35], mid = xs.map((x): Win => ({ x, w: 1.2, lo: 1.5, hi: 3.15 })), arch: Win = { x: 8.3, w: 2.05, lo: -2.4, hi: 0.05 }, slit: Win = { x: 4.2, w: 0.85, lo: -0.9, hi: -0.15 }; corner(q, LD, xs, 1);
  q.wall(PLASTER, 0, LD, 0.55, 4.0, mid, 0, 0.3); joints(q, '#6b665a', LD, 0.72, 3.75, 0.62, mid); for (const w of mid) stamp(q, 'fi mid', w.x, w.lo, 0, (g) => { leaf(g, 1.2, 1.65, 3, -0.13); g.box(STONE, -0.75, 0.75, -0.13, 0, -0.1, 0.13, true); });
  // the salon below: a flat arch, green reveal, door and pane set back
  q.wall(MINT, 0, LD, -2.75, 0.55, [arch, slit], 0, 0.75); const n = 10, y = (t: number): number => 0.05 - 0.5 * t * t; for (let i = 0; i < n; i++) { const [s, t] = [(i / n) * 2 - 1, ((i + 1) / n) * 2 - 1], [u, v] = [8.3 + s * 1.025, 8.3 + t * 1.025]; q.prism(MINT, [[u, y(s)], [v, y(t)], [v, 0.06], [u, 0.06]], -0.75, 0.001); }
  q.pane({ x: 7.75, w: 0.95, lo: -2.1, hi: 0.05 }, -0.7, LIME, 1, 0, 0.09, GLASS); q.pane({ x: 8.8, w: 1.05, lo: -2.1, hi: -0.35 }, -0.68, 'sash#8f9496', 1, 0, 0.1, GLASS); q.box(LIME, 7.275, 9.325, -0.38, -0.3, -0.7, -0.62, true); q.box('#9a9a94', 7.275, 9.325, -2.75, -2.05, -0.75, 0.05, true); q.box('metal#b4b4ae', 8.38, 8.42, -1.4, -0.95, -0.64, -0.56, true);
  q.pane(slit, -0.2, LIME, 1, 0, 0.06, GLASS); { let x = 7.42; for (const s of ['die', 'schererei']) { const w = s.length * 0.165; q.text('metal#4d5052', s, x + w / 2, 0.16, 0.24, 0.03, 0.05, 5.2); x += w + 0.16; } }
  q.run([[0, 0], [LD, 0]], ledge(0.47, 0.24, 0.16), STONE); plate(q, '1., Fischerstiege', 0.95, 3.02, 1.05);
  // hand rail on the wall beside the steps
  q.limb(IRON, [0.45, 0.85, 0.1], [1.3, 0.55, 0.1], 0.02, 0.02, 5); q.limb(IRON, [1.3, 0.55, 0.1], [6.6, -0.85, 0.1], 0.02, 0.02, 5); q.detail(0.03, () => { for (const x of [0.8, 2.4, 4.2, 6.2]) q.limb(IRON, [x, 0.75 - x * 0.25, 0], [x, 0.78 - x * 0.25, 0.1], 0.012, 0.012, 4); });
  p.add(settle(q, LD, FALL_D), 0, 0, 0);
};
pieces.fiReturn = (p) => { const q = new Part(); q.wall(PLASTER, 0, LR, 0.55, TOPB, [], 0, 0.1); q.wall(MINT, 0, LR, -2.9, 0.55, [], 0, 0.1); q.run([[0, 0], [LR, 0]], ledge(0.47, 0.24, 0.16), STONE); p.add(settle(q, LR, [[-2.31, -2.26, -2.13], [-2.39, -2.34, -2.28]]), 0, 0, 0); };

// ---------------------------------------------------------------- the long bend, seen from its first straight piece
const N = 30, S: number[] = [0], Q = C.slice(4, 9); for (let i = 0; i < 4; i++) S.push(S[i] + len(4 + i)); const LONG = S[4], STEP = LONG / N, TOPC = 21.2;
/** point of the bend at `s` metres along it */
const along = (s: number): Pt => { const next = S.findIndex((v) => v > s + 1e-9), i = next < 0 ? 3 : Math.max(0, next - 1), t = (s - S[i]) / (S[i + 1] - S[i]); return seen(4, [Q[i][0] + (Q[i + 1][0] - Q[i][0]) * t, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * t]); };
const GROUND = [-2.13, -2.34, -2.52, -2.79, -2.9, -3.24, -3.49, -3.62, -3.75, -3.93, -3.97, -4.18, -4.32, -4.52, -4.81, -5.08, -5.32, -5.48, -5.54], before = (s: number): number => { const t = (Math.min(Math.max(s / LONG, 0), 1)) * 18, i = Math.min(17, Math.floor(t)); return GROUND[i] + (GROUND[i + 1] - GROUND[i]) * (t - i); };
const EDGE = Array.from({ length: N + 1 }, (_, k) => along(k * STEP));
/** draws on the flat wall over some steps and lays it on the bend; every step is a plane of its own */
const bent = (p: Part, a: number, b: number, draw: (q: Part, w: number) => void): void => p.on(EDGE[a], EDGE[b], (t, w) => { const q = new Part(); draw(q, w); const g = (z: number): number[] => [before(a * STEP) - z * 0.07, before(b * STEP) - z * 0.07]; t.add(settle(q, w, [g(0), g(1.5)]), 0, 0, 0); });
const KIND = ['generic2', 'home', 'generic', 'antiques', 'generic2', 'art', 'home', 'generic', 'books', 'generic2'] as const;
/** a shop of three steps: show window up to the mezzanine with a dark band across, door at one side */
const shop = (k: number) => (q: Part, w: number): void => {
  const m = w / 2, o = 1.8, g0 = before(k * 3 * STEP) + 0.2, g1 = before((k * 3 + 3) * STEP) + 0.2, g = Math.max(g0, g1), left = k % 2 === 0, z = -0.42, band = g < -2.9 - 0.9 ? -1.75 : -1.35, frame: Mat = k % 3 === 1 ? 'sash#454f5b' : DARK, hole: Win = { x: m, w: o * 2, lo: g - 0.75, hi: 0.5 };
  q.wall(ROUGH, 0, w, Math.min(g0, g1) - 0.55, 1.1, [hole], 0, 0.5); q.box(STONE, m - o, m + o, g - 0.8, g + 0.06, z - 0.1, 0.0, true);
  const [d0, d1] = left ? [m - o, m - o + 1.05] : [m + o - 1.05, m + o], [s0, s1] = left ? [d1, m + o] : [m - o, d0]; q.shop(KIND[k], s0 + 0.03, s1 - 0.03, g + 0.42, band - 0.12, z, { frame, unit: [k % 2, 1], seed: k + 3 }); q.box(frame, s0, s1, g + 0.06, g + 0.42, z - 0.04, z + 0.07, true);
  q.pane({ x: (d0 + d1) / 2, w: d1 - d0, lo: g + 0.06, hi: band - 0.12 }, z, frame, 1, 0, 0.11, GLASS); q.box('metal#a9a69c', left ? d1 - 0.2 : d0 + 0.16, left ? d1 - 0.16 : d0 + 0.2, g + 0.95, g + 1.4, z + 0.05, z + 0.1, true);
  q.box(k % 3 === 1 ? '#56616e' : '#4a4e53', m - o, m + o, band - 0.16, band + 0.28, z, z + 0.14, true); q.pane({ x: m, w: o * 2, lo: band + 0.28, hi: 0.5 }, z, frame, 3, 0, 0.07, GLASS);
};
const FIRM: string = 'WOHNHAUSANLAGE DER GEMEINDE WIEN';
pieces.fiBend = (p) => {
  const odd = (k: number): boolean => k % 2 === 1, up = [5.15, 8.34, 11.53, 14.72, 17.91];
  for (let k = 0; k < N; k++) bent(p, k, k + 1, (q, w) => {
    // windows sit on the seams of the grid: half a step on, the last one keeps clear of the corner
    const x = w / 2, a: Win[] = odd(k) ? rows(q, 'fi b', [x], up, 1.1, 1.72, (g) => { leaf(g, 1.1, 1.72); rim(g, 1.1, 1.72, 0.13); }) : []; q.wall(PLASTER, 0, w, 4.6, TOPC, a, 0, 0.3); stamp(q, 'fi small', x, 2.2, 0, (g) => low(g, 0.92, 1.45)); q.wall(ROUGH, 0, w, 1.1, 4.6, [{ x, w: 0.92, lo: 2.2, hi: 3.65 }], 0, 0.3); if (odd(k)) stamp(q, 'fi dormer', x, TOPC, 0, (g) => dormer(g, 0));
  });
  for (let k = 0; k < 10; k++) bent(p, k * 3, k * 3 + 3, shop(k));
  const line = EDGE, tail: Pt[] = [seen(4, C[9])]; for (const [f, m] of [[ledge(4.45, 0.4, 0.26), STONE], [ledge(1.08, 0.46, 0.3), STONE], [eaves(TOPC, 0.6), RIM]] as Array<[Pt[], Mat]>) p.run([...line, ...tail], f, m);
  // the tiles come down to the gutter; the survey has the wall a little higher here and there
  p.run([...line, ...tail], [[0.5, TOPC], [0.04, TOPC + 0.62]], TILE); p.run(EDGE.slice(0, 7), [[0.5, TOPC], [0.03, TOPC + 1.1]], TILE);
  // the city's arms and the inscription, letter by letter along the bend
  const put = (s: number, draw: (q: Part) => void): void => { const a = along(s - 0.1), b = along(s + 0.1); p.on(a, b, (t) => { const q = new Part(); draw(q); t.add(q, 0.1, 0, 0); }); };
  put(1.35, (q) => { q.prism('#7c2f2a', [[-0.15, 1.95], [0, 1.72], [0.15, 1.95], [0.15, 2.12], [-0.15, 2.12]], 0, 0.03); q.box('#c9c2b4', -0.03, 0.03, 1.8, 2.12, 0.03, 0.04, true); q.box('#c9c2b4', -0.15, 0.15, 1.97, 2.03, 0.03, 0.04, true); }); [...FIRM].forEach((c, i) => { if (c !== ' ') put(1.85 + i * 0.255, (q) => q.text('#7c2f2a', c, 0, 1.74, 0.24, 0.004, 0.03)); });
};

// ---------------------------------------------------------------- the end of the bend with the relief, and the last part with its own stairs
const FALL_F: [number[], number[]] = [[-5.21, -5.41, -5.6, -5.82, -6.07, -6.31, -6.62, -6.86], [-5.49, -5.58, -5.69, -5.91, -6.16, -6.39, -6.69, -6.9]], LAND = -2.4;
pieces.fiEnd = (p) => {
  const q = new Part(), x = 1.6, up = rows(q, 'fi b', [x], [5.15, 8.34, 11.53, 14.72, 17.91], 1.1, 1.72, (g) => { leaf(g, 1.1, 1.72); rim(g, 1.1, 1.72, 0.13); }); q.wall(PLASTER, 0, LE, 1.1, TOPC, up, 0, 0.3); q.wall(PLASTER, 0, LE, -2.0, 1.1, [], 0, 0.1); q.wall(ROUGH, 0, LE, -6.0, -2.0, [], 0, 0.1);
  // two rows of figures in a sunk field
  const g = new Part(), m = '#8a867c'; g.box('#4f4c46', -0.63, 0.63, -1.6, 0.7, 0, 0.012, true); for (const [a, b, c, d] of [[-0.68, -0.63, -1.65, 0.75], [0.63, 0.68, -1.65, 0.75], [-0.68, 0.68, 0.7, 0.75], [-0.68, 0.68, -1.65, -1.6], [-0.63, 0.63, -0.5, -0.44]]) g.box(m, a, b, c, d, 0, 0.09, true);
  g.curve(() => { figure(g, m, -0.42, -0.43, 1.02, true, 0.8); figure(g, m, -0.13, -0.43, 1.04, true, -0.4, 0.04); figure(g, m, 0.15, -0.43, 0.66, false, 0.3); figure(g, m, 0.43, -0.43, 1.0, false, -0.9); figure(g, m, -0.4, -1.59, 1.02, false, 0.9, 0.1); figure(g, m, 0.03, -1.59, 1.0, true, -0.6); figure(g, m, 0.42, -1.59, 0.98, false, -0.5, -0.05); g.ball(m, [-0.14, -1.2, 0.06], [0.17, 0.11, 0.07], 7); g.limb(m, [0.2, -1.55, 0.05], [0.24, -0.62, 0.05], 0.016, 0.016, 4); });
  q.add(g, 1.42, 0, 0); p.add(settle(q, LE, [[-5.54, -5.48, -5.21], [-5.59, -5.53, -5.31]]), 0, 0, 0);
};
const TOPF = 20.0;
pieces.fiStairs = (p) => {
  const q = new Part(), xs = [4.5, 7.2, 9.9, 12.6, 15.5, 18.6], ups = [5.55, 9.05, 12.55, 16.05], small = [4.5, 6.2, 7.9, 9.6, 11.35, 13.2, 15, 16.8, 18.7];
  const a = rows(q, 'fi f', xs, ups, 1.15, 1.85, (g) => { leaf(g, 1.15, 1.85); rim(g, 1.15, 1.85); }), b = rows(q, 'fi g', [1.7], ups.map((y) => y - 0.45), 1.05, 2.3, (g) => { leaf(g, 1.05, 2.3, 4); rim(g, 1.05, 2.3, 0.14); fence(g, [[-0.62, 0.02, 0.0], [-0.62, 0.02, 0.16], [0.62, 0.02, 0.16], [0.62, 0.02, 0]], 0.95, 0.12); });
  q.wall(PLASTER, 0, LF, 4.6, TOPF, [...a, ...b], 0, 0.3);
  const c = [2.05, -1.2].flatMap((lo) => small.map((x): Win => ({ x, w: 1.12, lo, hi: lo + 1.6 }))), arch: Win = { x: 1.75, w: 2.3, lo: LAND, hi: 3.7, arch: true }, bars = [6.15, 7.9, 9.45].map((x): Win => ({ x, w: 0.85, lo: -4.1, hi: -2.95 })), shops: Win[] = [[13.55, 3.9], [18.0, 3.9]].map(([x, w]) => ({ x, w, lo: -6.7, hi: -2.75 }));
  for (const w of c) stamp(q, 'fi low', w.x, w.lo, 0, (g) => low(g, 1.12, 1.6)); q.wall(ROUGH, 3.5, LF, -2.0, 4.6, c, 0, 0.3); q.wall(PLASTER, 3.5, LF, -7.3, -2.0, [...bars, ...shops], 0, 0.45);
  // arch of grey blocks, a passage behind it with a gate of bars and a lamp
  q.wall(JOINT, 0, 3.5, LAND, 4.6, [arch], 0.03, 1.5); { const j = new Part(); joints(j, '#4c4d51', 3.5, LAND + 0.3, 4.4, 0.62, [arch]); q.add(j, 0, 0, 0.032); } q.box('#4b463e', 0.6, 2.9, LAND, 3.7, -1.6, -1.5, true); fence(q, [[0.6, LAND, -0.9], [2.9, LAND, -0.9]], 2.6, 0.13); q.box(IRON, 0.62, 2.88, LAND + 0.1, LAND + 1.1, -0.92, -0.9, true);
  q.limb(IRON, [2.9, 0.75, -0.3], [2.5, 0.75, -0.3], 0.02, 0.02, 5); q.curve(() => q.ball('glow#e9efb8', [2.45, 0.5, -0.3], [0.17, 0.2, 0.17], 9)); q.box(IRON, 2.27, 2.63, 0.7, 0.75, -0.48, -0.12, true); q.box('#dcdcd6', 0.12, 0.5, -1.0, -0.72, 0.033, 0.045, true); q.box('#dcdcd6', 3.05, 3.32, -0.5, -0.22, 0.033, 0.045, true);
  // barred windows over the steps: iron laid crosswise
  for (const w of bars) { q.box('#3a3e40', w.x - 0.42, w.x + 0.42, w.lo, w.hi, -0.32, -0.3, true); q.detail(0.03, () => { for (let k = -3; k < 6; k++) for (const s of [-1, 1]) { const u = (t: number): number => w.x + s * (-0.55 + k * 0.24 + t), v0 = Math.max(0, 0.0 - k * 0.24), v1 = Math.min(1.3, 1.1 - k * 0.24); if (v1 - v0 > 0.08) q.limb(IRON, [u(v0), w.lo - 0.08 + v0, 0.07], [u(v1), w.lo - 0.08 + v1, 0.07], 0.013, 0.013, 4); } }); }
  q.box('#45433f', 10.5, 11.1, -3.35, -2.95, 0.01, 0.04, true); q.box('#d8d6cc', 11.25, 11.45, -4.6, -4.3, 0.01, 0.03, true);
  // two shops with shutters down, a long red awning over them
  for (const w of shops) { const [u, v] = [w.x - w.w / 2, w.x + w.w / 2]; q.box('#3f4144', u, v, -7.2, -2.75, -0.42, -0.36, true); q.detail(0.04, () => { for (let k = 0; k < 26; k++) q.box('#34363a', u, v, -6.1 + k * 0.125, -6.06 + k * 0.125, -0.36, -0.345, true); }); q.box(STONE, u, v, -7.3, before(LONG) - 0.55, -0.42, 0.0, true); }
  { const [x0, x1, y0, y1, d]: number[] = [11.4, 20.1, -3.05, -2.35, 1.35], m = '#8a4433', f = 24; q.quad(m, [x0, y0, d], [x1, y0, d], [x1, y1, 0.05], [x0, y1, 0.05]); q.quad(m, [x0, y1, 0.05], [x1, y1, 0.05], [x1, y0, d], [x0, y0, d], 0.6); q.quad(m, [x0, y0 - 0.2, d], [x1, y0 - 0.2, d], [x1, y0, d], [x0, y0, d]); q.quad(m, [x0, y0, d - 0.004], [x1, y0, d - 0.004], [x1, y0 - 0.2, d - 0.004], [x0, y0 - 0.2, d - 0.004], 0.6); for (const x of [x0, x1]) { q.tri(m, [x, y0, d], [x, y1, 0.05], [x, y0, 0.05]); q.tri(m, [x, y0, d], [x, y0, 0.05], [x, y1, 0.05]); } q.detail(0.03, () => { for (let k = 1; k < f; k++) { const x = x0 + ((x1 - x0) * k) / f; q.box('#7b3b2c', x - 0.006, x + 0.006, y0 - 0.2, y0, d, d + 0.004, true); } }); q.limb('metal#8c8a84', [x0, y1 + 0.03, 0.08], [x1, y1 + 0.03, 0.08], 0.05, 0.05, 7); }
  q.box(STONE, 0, 3.5, 4.55, 4.75, 0, 0.12, true); q.run([[3.5, 0], [LF, 0]], ledge(4.42, 0.4, 0.26), STONE); q.run([[3.5, 0], [LF, 0]], ledge(-2.15, 0.28, 0.2), STONE); q.run([[0, 0], [LF, 0]], eaves(TOPF, 0.6), RIM); q.run([[0, 0], [LF, 0]], [[0.5, TOPF], [0.04, TOPF + 0.35]], TILE); for (const x of [7.2, 12.6, 18.0]) stamp(q, 'fi dormer', x, TOPF, 0, (g) => dormer(g, 0));
  // the stairs of the house: a landing in the corner, 20 steps down along the wall, side of grey blocks
  const [x0, x1, w, n]: number[] = [2.6, 10.5, 2.0, 20], low0 = -5.72, rise = (LAND - low0) / n, run = (x1 - x0) / n; q.box('#97968f', 0, x0, LAND - 0.18, LAND, 0, LE - 0.02, true); q.box(JOINT, 0, x0, -6.1, LAND - 0.18, 0, LE - 0.08, true); { const j = new Part(); joints(j, '#5a5b5f', x0, -5.0, LAND - 0.3, 0.45, [{ x: 0.95, w: 1.2, lo: -6, hi: -3.1 }]); q.add(j, 0, 0, LE - 0.08); } q.box('#33343a', 0.4, 1.5, -5.9, -3.1, LE - 0.1, LE - 0.07, true);
  for (let k = 0; k < n; k++) { const y = LAND - (k + 1) * rise, a0 = x0 + k * run; q.box('#a3a29b', a0, a0 + run + 0.03, y, y + rise * 0.0 + 0.0001, 0, w, true); q.box('#a3a29b', a0, a0 + run, y - 0.16, y, 0, w + 0.04, true); q.box(JOINT, a0, a0 + run, -6.5, y - 0.16, w - 0.08, w, true); }
  const z = w - 0.05; fence(q, [[0.05, LAND, LE - 0.1], [x0, LAND, LE - 0.1]], 0.95); q.limb(IRON, [x0, LAND + 0.95, LE - 0.1], [x0, LAND + 0.95, z], 0.024, 0.024, 5); fence(q, [[x0, LAND, z], [x1, low0 + rise, z], [x1 + 0.4, low0, z]], 0.95);
  p.add(settle(q, LF, FALL_F), 0, 0, 0);
};
const at = (line: number, long: number) => place(line, long, []);
export const fronts: FrontPlan[] = [{
  house: 'context-2193', atticDepth: { 4: 0.88, 6: 0.88, 7: 0.88 }, photos: ['commons:Salvatorgasse10.jpg', 'commons:Fischerstiege 02.JPG', 'commons:Fischerstiege 07.JPG', 'commons:Wien 01 Fischerstiege a.jpg', 'commons:Wien 01 Fischerstiege b.jpg', 'commons:Wien 01 Salvatorgasse a.jpg'], shop: -1, open: true, bare: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19], top: 21.1, wall: PLASTER, trim: RIM, sashes: WHITE,
  lines: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((e) => ({ edges: [e], at: [0.5] })), rows: [NONE],
  members: [at(0, LA).put('fiLane'), at(1, LB).put('fiCorner'), at(2, LD).put('fiSteps'), at(3, LR).put('fiReturn'), at(4, len(4)).put('fiBend'), at(8, LE).put('fiEnd'), at(9, LF).put('fiStairs')],
}];

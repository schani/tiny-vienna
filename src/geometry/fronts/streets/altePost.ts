import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { chance, type Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { go, home, ledge, unit } from './marcaurel5';
import { side } from './seitenstettenhof';
import { knob } from './vorlaufhofParts';
import { band } from './sterngasse11';
import { cheek, wide } from './wollzeileOdd';
import { blind, border, box, DARK, G0, hole, IRON, joints, JOINT, LEAD, LOW, low, N1, N2, N3, N4, NEW, NEWLOW, NW, PALE, parapet, PLINTH, pointed, quoins, R1, R2, R3, RED, ribbon, scrollwork, small, straight, three, TRIM, trophy, W, WALL, WHITE, YELLOW } from './altePostParts';

/** Fleischmarkt 19, the old main post: long front of 1850 with a stepped-forward middle under a gable, a plain side along the Laurenzerberg with police and café, and the plain part of the fifties towards the Auwinkel. See altePost.photos.md. Heights over the foot of the house in the city model. */
export const pieces: Pieces = {};
const K1 = 5.55, K2 = 4.06, FOOT = -4.8, TOP = 16.55;
const P3: Pt = [624.97, -545.57], P4: Pt = [597.98, -475.83], P5: Pt = [621.4, -464.92], P6: Pt = [621.29, -464.61], P7: Pt = [636.67, -457.91], P8: Pt = [636.8, -458.17], P9: Pt = [660.92, -448.84], P10: Pt = [679.82, -494.02], P11: Pt = [681.74, -520.35], P12: Pt = [676.34, -528.31], P0: Pt = [631.53, -549.24], P1: Pt = [630.34, -546.69], P2: Pt = [626.31, -545.16];

// ---------------------------------------------------------------- storeys shared by the old parts
/** three storeys with hoods; the ground floor is drawn by itself */
const noble = (g: Part, xs: number[], seed: number): void => xs.forEach((x, i) => { pointed(g, x, R1); straight(g, x, R2); small(g, x, R3); [R1, R2, R3].forEach((r, k) => box(g, x, r, W, seed + i * 5 + k)); blind(g, x, K2 + 0.24); });
const nobles = (xs: number[]): Win[] => xs.flatMap((x) => [R1, R2, R3].map((r) => hole(x, r)));
const Q1 = { lo: 6.8, hi: 8.96 }, Q2 = { lo: 10.75, hi: 12.8 }, Q3 = { lo: 15.02, hi: 16.45 }, Q0 = { lo: 1.95, hi: 3.93 }, TALL = { lo: 6.38, hi: 8.96 };
const plain = (g: Part, xs: number[], seed: number, first?: number): void => xs.forEach((x, i) => { const r1 = x === first ? TALL : Q1; border(g, x, r1, false); border(g, x, Q2, false); border(g, x, Q3, true); [r1, Q2, Q3].forEach((r, k) => box(g, x, r, W, seed + i * 7 + k)); });
const plains = (xs: number[], first?: number): Win[] => xs.flatMap((x) => [x === first ? TALL : Q1, Q2, Q3].map((r) => hole(x, r)));
/** cellar window */
const cellar = (g: Part, x: number, y: number): void => { g.box('sash#c9c6be', x - 0.44, x + 0.44, y - 0.08, y + 0.64, 0, 0.035, true); g.flat('sash#525c5c', x - 0.33, x + 0.33, y + 0.02, y + 0.54, 0.038); g.detail(0.03, () => { for (const u of [-0.11, 0.11]) g.box('metal#8b8e8c', x + u - 0.008, x + u + 0.008, y + 0.02, y + 0.54, 0.038, 0.05); }); };
const pipe = (g: Part, x: number, y0: number, y1: number, z = 0.08): void => { g.limb('metal#8f8d86', [x, y0, z], [x, y1, z], 0.05, 0.05, 6); g.detail(0.05, () => { for (let y = Math.ceil(y0) + 0.4; y < y1; y += 2.4) g.box(LEAD, x - 0.07, x + 0.07, y, y + 0.05, 0, z + 0.07, true); }); };

// ---------------------------------------------------------------- Fleischmarkt
const E = [1.17, 4.84, 8.24, 11.8, 15.33, 18.94, 22.64];
/** right wing, up to the corner of the Postgasse */
const east = (g: Part, l: number): void => {
  const door = { x: 18.85, w: 1.75, lo: FOOT, hi: 3.42 }; g.wall(WALL, 0, l, K1, TOP, nobles(E), 0, 0.3); g.wall(WALL, 0, l, K2, K1, [], 0); g.wall(LOW, 0, l, FOOT, K2, [...E.filter((_, i) => i !== 5).map((x) => hole(x, G0)), door], 0, 0.85); noble(g, E, 3); E.forEach((x, i) => { if (i !== 5) low(g, x, G0, i * 3 + 2); }); quoins(g, l, 1, 6.0, 16.5);
  g.box(PLINTH, 0, door.x - 0.87, FOOT, 0.98, 0, 0.05, true); g.box(PLINTH, door.x + 0.88, l + 0.05, FOOT, 0.98, 0, 0.05, true);
  // entrance: deep, plain, the door at its right
  const z = -0.8; g.box('#6c6964', 17.95, 19.75, FOOT, 3.45, z - 0.1, z, true); g.box('sash#23211f', 18.75, 19.65, 0, 2.3, z, z + 0.05); g.box(WHITE, 18.68, 18.76, 0, 3.3, z, z + 0.08); g.box(WHITE, 18.68, 19.7, 2.3, 2.42, z, z + 0.08, true); for (const k of [0, 1]) g.pane({ x: 18.98 + k * 0.45, w: 0.45, lo: 2.42, hi: 3.3 }, z + 0.01, WHITE, 1, 1, 0.05, '#59646b');
  // signs, notices, letter box
  g.box(RED, 18.6, 20.0, 3.42, 3.95, 0.03, 0.13, true); g.text('sash#d8d3cf', 'PET SCAN', 19.3, 3.58, 0.2, 0.131, 0.004); g.box(RED, 19.85, 21.15, 1.02, 1.66, 0, 0.05, true); g.text('sash#d8d3cf', 'PET SCAN', 20.4, 1.42, 0.12, 0.051, 0.003); g.flat('sash#c8bfbb', 20.0, 21.0, 1.27, 1.29, 0.052); g.box('sash#d8d7d1', 17.15, 17.55, 1.35, 1.85, 0, 0.02, true); g.flat(YELLOW, 17.2, 17.5, 1.4, 1.52, 0.022); g.box('sash#23292f', 24.25, 25.15, 2.62, 2.95, 0, 0.02, true); g.text('sash#dedfdd', '1. Fleischmarkt', 24.7, 2.73, 0.1, 0.021, 0.002); g.box('metal#8d9090', 24.2, 24.95, 1.05, 1.4, 0, 0.05, true);
  g.box(YELLOW, 1.75, 2.75, 1.1, 1.75, 0.02, 0.42, true); g.box('sash#c79f0a', 1.72, 2.78, 1.75, 1.8, 0.02, 0.45, true); for (const x of [2.0, 2.5]) g.flat('#4b3d10', x - 0.18, x + 0.18, 1.55, 1.6, 0.422); pipe(g, 2.75, 1.0, 16.5, 0.07);
};
/** left wing up to the corner of the Laurenzerberg */
const west = (g: Part, l: number): void => {
  const xs = E.map((x) => l - x); g.wall(WALL, 0, l, K1, TOP, nobles(xs), 0, 0.3); g.wall(WALL, 0, l, K2, K1, [], 0); g.wall(LOW, 0, l, FOOT, K2, xs.map((x) => hole(x, G0)), 0, 0.3); noble(g, xs, 61); quoins(g, 0, -1, 6.0, 16.5);
  xs.forEach((x, i) => low(g, x, G0, i * 3 + 40)); g.box(PLINTH, -0.05, l, FOOT, 1.0, 0, 0.05, true);
};
/** red awning with a white edge */
const awning = (g: Part, a: number, b: number, y: number): void => { const d = 2.55, t = y - 0.4; g.quad('cloth#6f1c24', [a, t, d], [b, t, d], [b, y, 0.06], [a, y, 0.06]); g.quad('cloth#4f141a', [b, t - 0.02, d], [a, t - 0.02, d], [a, y - 0.02, 0.06], [b, y - 0.02, 0.06]); g.box('metal#c3c1bc', a, b, y - 0.03, y + 0.12, 0, 0.14, true); g.box('metal#c3c1bc', a, b, t - 0.03, t + 0.04, d - 0.03, d + 0.03, true); g.box('cloth#6f1c24', a, b, t - 0.27, t - 0.03, d - 0.01, d + 0.01, true); for (const x of [a + 0.4, (a + b) / 2, b - 0.4]) g.limb('metal#b5b3ae', [x, y - 0.3, 0.03], [x, t, d - 0.04], 0.018, 0.018, 5); for (let x = a + 1.1; x < b - 0.6; x += 2.3) g.text('sash#cfcac4', 'SOMESO', x, t - 0.21, 0.13, d + 0.011, 0.002); };

// ---------------------------------------------------------------- the middle with its gable
const F = [2.11, 5.25, 8.39, 11.53, 14.67], OUT = 0.35, FL = 1.15, MA = -0.05, MB = 16.83;
const R2M = { lo: 10.78, hi: 12.85 }, R3M = { lo: 14.76, hi: 16.24 };
const middle = (g: Part): void => {
  const q = new Part(); q.wall(WALL, MA, MB, K1, TOP + 0.05, F.flatMap((x): Win[] => [{ x, w: 1.22, lo: 6.0, hi: 9.6, arch: true }, hole(x, R2M), hole(x, R3M)]), 0, 0.34); q.wall(WALL, MA, MB, K2, K1, F.slice(0, 2).map((x): Win => ({ x, w: 1.05, lo: 4.52, hi: 4.98 })), 0, 0.2); q.wall(LOW, MA, MB, FL, K2, F.map((x): Win => ({ x, w: 1.45, lo: FL, hi: 4.0 })), 0, 0.95);
  for (const x of F.slice(0, 2)) { q.pane({ x, w: 1.05, lo: 4.52, hi: 4.98 }, -0.15, DARK, 2, 1, 0.05, '#3b4144'); }
  F.forEach((x, i) => { parapet(q, x); box(q, x, { lo: 6.82, hi: 8.95 }, 1.22, 90 + i, { z: -0.22 }); q.box(WHITE, x - 0.61, x + 0.61, 8.9, 9.02, -0.22, -0.12, true); fan(q, x); pointed(q, x, R2M, true); small(q, x, R3M); scrollwork(q, x); box(q, x, R2M, W, 120 + i * 3); box(q, x, R3M, W, 121 + i * 3); });
  // banded piers of the porch
  const cut = [MA, ...F.flatMap((x) => [x - 0.725, x + 0.725]), MB]; for (let i = 0; i < cut.length; i += 2) joints(q, cut[i] - (i ? 0 : 0.003), cut[i + 1] + (i > 9 ? 0.003 : 0), FL, 4.05, 0.36); joints(q, MA - 0.003, F[0] - 0.55, 4.3, K1, 0.36); joints(q, F[0] + 0.55, F[1] - 0.55, 4.3, K1, 0.36); joints(q, F[1] + 0.55, MB + 0.003, 4.3, K1, 0.36);
  const d = -0.95; q.box('#5f5c58', MA + 0.3, MB - 0.3, FL - 0.3, 4.1, d - 1.6, d - 1.5, true); q.quad('#aaa69d', [MA, FL, 0.02], [MB, FL, 0.02], [MB, FL, d - 1.5], [MA, FL, d - 1.5]); q.quad('#8a867f', [MA, 4.04, d - 1.5], [MB, 4.04, d - 1.5], [MB, 4.04, -0.9], [MA, 4.04, -0.9]); for (const x of F) { const z = d - 1.48; for (const s of [-1, 1]) q.pane({ x: x + s * 0.5, w: 1.0, lo: FL + 0.05, hi: 3.7 }, z, 'metal#5d5f60', 1, 1, 0.07, '#343b3d'); q.box('glow#e8dfc8', x - 0.3, x + 0.3, 4.0, 4.03, d - 0.9, d - 0.6, true); }
  // side walls of the step forward
  for (const [x, s] of [[MA, -1], [MB, 1]]) { const p: Array<[number, number, number]> = [[x, FOOT, -0.75], [x, FOOT, 0], [x, TOP + 0.4, 0], [x, TOP + 0.4, -0.75]]; if (s < 0) q.quad(WALL, p[0], p[1], p[2], p[3]); else q.quad(WALL, p[1], p[0], p[3], p[2]); for (let y = FL + 0.36; y < 5.5; y += 0.362) if (Math.abs(y - 4.2) > 0.16) q.box(JOINT, x + (s < 0 ? -0.004 : 0), x + (s < 0 ? 0 : 0.004), y - 0.016, y + 0.016, -0.74, 0.0); }
  q.box(LOW, MA, MB, FOOT, FL, -0.4, 0, true);
  // letters of the post, the second board, the yellow column of the cash machine
  const z = 0.1; q.arc(YELLOW, 7.7, 4.78, 0.16, 0.3, 0.02, z + 0.02, 0, Math.PI * 2, 18); q.prism(YELLOW, [[7.62, 4.7], [7.86, 4.62], [7.86, 4.94]], 0.02, z + 0.02); wide(q, DARK, 'Post', 8.7, 4.56, 0.44, 1.3, 0.02, z); q.prism(DARK, [[9.62, 4.56], [9.98, 4.56], [9.8, 5.34]], 0.02, z); [0.3, 0.16, 0.34, 0.2, 0.3].reduce((x, n) => (q.box(DARK, x, x + n, 4.56, 5.0, 0.02, z, true), x + n + 0.09), 10.15); q.box(DARK, 13.6, 15.35, 4.5, 5.05, 0, 0.09, true); q.box('sash#b7b6b0', 15.42, 15.8, 4.5, 5.05, 0, 0.09, true); q.detail(0.05, () => { for (let k = 0; k < 6; k++) q.flat('sash#9a9890', 13.75 + k * 0.26, 13.9 + k * 0.26, 4.65, 4.9, 0.092); });
  q.box(YELLOW, 13.2, 13.5, 1.5, 3.5, 0, 0.14, true); q.box('sash#8b8d8c', 12.45, 13.08, 1.5, 3.3, 0, 0.06, true); q.flat('sash#d9d8d2', 12.52, 13.0, 2.5, 3.1, 0.062); q.flat(YELLOW, 12.52, 13.0, 3.12, 3.26, 0.062);
  // blocks under the cornice
  const n = 44; for (let k = 0; k < n; k++) q.box(TRIM, MA + ((k + 0.28) * (MB - MA)) / n, MA + ((k + 0.72) * (MB - MA)) / n, 16.88, 17.06, 0.1, 0.42, true);
  gable(q); g.add(q, 0, 0, OUT); steps(g);
};
const fan = (g: Part, x: number): void => stamp(g, 'post fan', x, 9.0, 0, (q) => { q.arc('sash#66747c', 0, 0, 0, 0.6, -0.3, -0.24, 0, Math.PI, 14); q.arc(DARK, 0, 0, 0.18, 0.22, -0.24, -0.2, 0, Math.PI, 10); q.arc(WHITE, 0, 0, 0.54, 0.61, -0.24, -0.16, 0, Math.PI, 14); q.detail(0.03, () => { for (let k = 1; k < 6; k++) { const a = (k * Math.PI) / 6; q.limb(DARK, [Math.cos(a) * 0.2, Math.sin(a) * 0.2, -0.22], [Math.cos(a) * 0.56, Math.sin(a) * 0.56, -0.22], 0.012, 0.012, 4); } }); });
/** wall over the cornice: low ends, a flat gable in the middle, the relief before it */
const gable = (g: Part): void => {
  const z = -0.42, back = -1.5, a = 0.05, b = 16.73, m = 8.39, sh = 19.95, top = 22.35, u = 2.65, line: Pt[] = [[a, sh], [u, sh], [m, top], [2 * m - u, sh], [b, sh]]; g.prism(WALL, [[a, 17.2], [b, 17.2], ...[...line].reverse()], back, z); const o: Pt[] = line.map(([x, y], i): Pt => [i === 0 ? x - 0.14 : i === 4 ? x + 0.14 : x, y]);
  for (const [t, d, h] of [[0.12, 0.08, 0], [0.1, 0.16, 0.1]]) band(g, TRIM, o, h + 0.1, t, z + d); band(g, LEAD, o, 0.225, 0.03, z + 0.19); for (let i = 0; i + 1 < o.length; i++) { const [p, q] = [o[i], o[i + 1]]; g.quad(LEAD, [p[0], p[1] + 0.225, z + 0.19], [q[0], q[1] + 0.225, z + 0.19], [q[0], q[1] + 0.225, back - 0.05], [p[0], p[1] + 0.225, back - 0.05]); } for (const s of [-1, 1]) g.box(TRIM, s < 0 ? a - 0.14 : b, s < 0 ? a : b + 0.14, sh - 0.02, sh + 0.22, back, z + 0.16, true);
  const q = new Part(); trophy(q, 0, 0); g.add(q, m, 17.75, z + 0.02, 0, 1.18); g.box(LEAD, a, b, 17.36, 17.42, z, 0.72, true);
};
/** stairs before the porch and the first axes of the left wing */
const steps = (g: Part): void => { const a = -6.2, b = 17.2; for (let k = 0; k < 5; k++) g.box(k % 2 ? '#a8a49c' : '#b0aca3', a - 0, b, FOOT, FL - k * 0.13, 0.1, OUT + 1.35 + k * 0.33, true); for (const x of [a + 0.1, b - 0.12]) { const z0 = OUT + 0.15, z1 = OUT + 2.6; for (const [z, y] of [[z0, FL], [OUT + 1.3, FL], [z1, FL - 0.52]]) g.limb('metal#9da0a0', [x, y - 0.1, z], [x, y + 0.92, z], 0.024, 0.024, 6); for (const h of [0.5, 0.92]) { g.limb('metal#9da0a0', [x, FL + h, z0], [x, FL + h, OUT + 1.3], 0.024, 0.024, 6); g.limb('metal#9da0a0', [x, FL + h, OUT + 1.3], [x, FL - 0.52 + h, z1], 0.024, 0.024, 6); } } };

// ---------------------------------------------------------------- the new part
const later = (g: Part, a: number, b: number, xs: number[], seed: number, o: { gate?: Pt; holes?: Win[] } = {}): void => {
  const rows = [N1, N2, N3, N4], gate = o.gate; g.wall(NEW, a, b, 1.2, 14.7, xs.flatMap((x) => rows.map((r): Win => ({ x, w: NW, ...r }))), 0, 0.26); g.wall(NEWLOW, a, b, FOOT, 1.2, [...(gate ? [{ x: (gate[0] + gate[1]) / 2, w: gate[1] - gate[0], lo: FOOT, hi: 0.12 }] : []), ...(o.holes ?? [])], 0, 0.5); g.box(NEW, a, b, 14.95, 15.12, -0.3, -0.02, true); g.box(NEW, a, b, 16.78, 17.0, -0.3, 0, true); ribbon(g, a + 0.05, b - 0.05, seed * 3); xs.forEach((x, i) => rows.forEach((r, k) => three(g, x, r, seed + i * 9 + k * 2, r === N2)));
};
const auwinkel = (g: Part, l: number): void => {
  const gate: Pt = [8.26, 13.17]; later(g, 0, l, [1.36, 5.14, 8.94, 12.72, 16.49, 20.28, 24.07], 5, { gate, holes: [{ x: 17.75, w: 0.95, lo: FOOT, hi: -0.75 }] }); g.box(YELLOW, 0, l, 0.16, 0.7, 0, 0.09, true); wide(g, '#26231c', 'Post.at', 11.65, 0.28, 0.3, 1.5, 0.091, 0.01); g.box('#2d2a28', gate[0], gate[1], FOOT, 0.12, -0.5, -0.4, true); g.detail(0.05, () => { for (let y = -3.2; y < 0.1; y += 0.3) g.flat('#3d3a37', gate[0], gate[1], y - 0.012, y + 0.012, -0.395); }); g.box('sash#2e3437', 17.28, 18.22, FOOT, -0.75, -0.3, -0.2, true); g.box(PALE, 17.72, 17.78, FOOT, -0.75, -0.2, -0.15); g.box(PLINTH, 0, gate[0], FOOT, -2.75, 0, 0.04, true); g.box(PLINTH, gate[1], 17.27, FOOT, -2.75, 0, 0.04, true); g.box(PLINTH, 18.23, l, FOOT, -2.75, 0, 0.04, true);
};
const quay = (g: Part, l: number): void => { const xs = Array.from({ length: 13 }, (_, i) => 1.93 + i * 3.8); later(g, 0, l, xs, 31); xs.forEach((x, i) => { if (i % 3 !== 1) cellar(g, x, -1.7); }); g.box(PLINTH, 0, l, FOOT, -2.6, 0, 0.04, true); };

// ---------------------------------------------------------------- Laurenzerberg and Postgasse
const S0 = 18.1, S1 = 65.75, SP = [22.4, 25.95, 29.8, 33.66, 36.95, 40.42, 43.97, 47.4, 50.8, 54.15, 57.55, 60.97, 64.35], SN = [67.76, 71.28];
const hill = (g: Part, l: number): void => {
  later(g, 0, S0, [1.95, 5.75, 9.55, 13.35], 17); const upper = SP.map((x): Win[] => plains([x], 64.35)).flat(), lows = SP.slice(0, 12).map((x): Win => (x === 50.8 ? hole(x, { lo: 2.6, hi: 3.9 }) : hole(x, Q0)));
  const police = { x: 50.8, w: 1.42, lo: FOOT, hi: 1.6 }, side = { x: 64.35, w: 1.7, lo: FOOT, hi: 3.98 }; g.wall(WALL, S0, S1, 4.6, TOP, upper, 0, 0.3); g.wall(WALL, S0, S1, FOOT, 4.6, [...lows.filter((w) => w.x > 28), police, side, ...[21.6, 24.4, 27.2].map((x): Win => ({ x, w: 2.1, lo: FOOT, hi: 1.35 })), ...lows.filter((w) => w.x < 28)], 0, 0.5); plain(g, SP, 200, 64.35);
  for (const x of SP.slice(0, 12)) if (x === 50.8) { border(g, x, { lo: 2.6, hi: 3.9 }, true); box(g, x, { lo: 2.6, hi: 3.9 }, W, 9); } else { border(g, x, Q0, false); box(g, x, Q0, W, Math.round(x * 3)); }
  // string course and rough foot below it, up to the door of the police
  g.box('#a89a91', 28.9, 50.05, 0.62, 0.86, 0, 0.07, true); g.box('#b9aca4', 28.9, 50.05, FOOT, 0.62, 0, 0.03, true); g.box(PLINTH, 51.6, 63.45, FOOT, -0.05, 0, 0.05, true); for (const [x, y] of [[33.66, -0.95], [37, -0.85], [40.4, -0.75], [43.97, -0.7], [47.0, -0.55]]) cellar(g, x, y); for (const x of [57.55, 60.97]) cellar(g, x, 0.42);
  // door of the police, its hood, lit sign across the pavement
  g.box(TRIM, 49.85, 51.75, 1.62, 1.74, 0, 0.2, true); g.box(TRIM, 49.75, 51.85, 1.74, 1.86, 0, 0.3, true); g.box(LEAD, 49.74, 51.86, 1.86, 1.88, 0, 0.31, true); g.box('sash#4a4541', 50.09, 51.51, FOOT, 1.6, -0.5, -0.42, true); g.box('sash#3a3633', 50.77, 50.83, FOOT, 1.6, -0.42, -0.38); for (const s of [0, 1]) g.box('sash#5a544f', 50.2 + s * 0.68, 50.68 + s * 0.68, -0.35, 1.3, -0.42, -0.39, true);
  { const q = new Part(); for (const f of [0, 1]) { const b = new Part(); b.box('sash#1d2a48', -0.52, 0.52, 2.72, 3.2, 0, 0.08, true); b.flat(RED, -0.52, 0.52, 3.13, 3.2, 0.082); b.text('glow#d9dde2', 'POLIZEI', 0, 2.86, 0.17, 0.082, 0.004); q.add(b, 0, 0, 0, f * Math.PI); } g.add(q, 48.46, 0, 0.72, Math.PI / 2); for (const y of [2.8, 3.1]) g.limb(IRON, [48.46, y, 0], [48.46, y, 0.22], 0.02, 0.02, 5); }
  // tall doorway beside the café
  g.box(TRIM, 62.85, 63.45, FOOT, 4.0, 0, 0.05); g.box(TRIM, 65.25, S1, FOOT, 4.0, 0, 0.05); g.box(TRIM, 62.65, S1, 4.0, 4.12, 0, 0.16, true); g.box(TRIM, 62.5, S1, 4.12, 4.26, 0, 0.3, true); g.box('#5b5854', 63.5, 65.2, FOOT, 3.98, -0.5, -0.45, true); for (const s of [0, 1]) g.box('sash#47433f', 63.58 + s * 0.8, 64.33 + s * 0.8, 0.1, 3.0, -0.45, -0.38, true); g.pane({ x: 64.35, w: 1.6, lo: 3.05, hi: 3.95 }, -0.44, DARK, 2, 1, 0.06, '#4a5256');
  // entrance under the glass roof at the joint of old and new
  for (const x of [21.6, 24.4, 27.2]) { for (const s of [-1, 1]) g.pane({ x: x + s * 0.525, w: 1.05, lo: -2.5, hi: 1.33 }, -0.35, 'metal#4a4d4e', 1, 2, 0.06, '#3b4549'); g.box('#6f6c67', x - 1.05, x + 1.05, FOOT, -2.5, -0.5, -0.3, true); } g.box('metal#8d9394', 17.2, 28.6, 1.75, 1.95, 0, 2.6, true); g.box('metal#7b8182', 17.15, 28.65, 1.7, 2.08, 2.55, 2.62, true); g.quad('metal#5c6162', [17.2, 1.74, 0], [28.6, 1.74, 0], [28.6, 1.74, 2.55], [17.2, 1.74, 2.55]); for (const x of [18.5, 22.9, 27.4]) g.limb('metal#9a9ea0', [x, 4.4, 0.02], [x, 1.95, 2.2], 0.02, 0.02, 5);
  // two flags on slanting poles
  for (const [y, c] of [[14.35, ['cloth#a3202c', 'cloth#d6d3cf', 'cloth#a3202c']], [7.7, ['cloth#6d2028', 'cloth#6d2028', 'cloth#2c2d38']]] as Array<[number, Mat[]]>) { const x = 31.75, u = (t: number): [number, number, number] => [x, y + t * 0.75, t * 1.0]; g.limb('metal#b9b8b2', [x, y, 0], u(2.3), 0.03, 0.022, 6); const n = 7; for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const p = (i0: number, s: number): [number, number, number] => { const t = 0.55 + s * 1.7, [, h, z] = u(t), f = i0 / n; return [x + Math.sin(f * 5 + s * 3) * 0.12 * f, h - f * 1.7, z - f * 0.12]; }, a = k / 3, b = (k + 1) / 3, [p0, p1, p2, p3] = [p(i, a), p(i, b), p(i + 1, b), p(i + 1, a)]; g.quad(c[k], p0, p1, p2, p3); g.quad(c[k], p3, p2, p1, p0); } knob(g, 'metal#b9b8b2', u(2.33), [0.05, 0.05, 0.05], 5); }
  pipe(g, S0 + 0.2, -2.2, 16.5); pipe(g, S1 - 0.12, 4.4, 16.5, 0.06);
  // last two axes: ledges, arches, café
  const c = new Part(), n = l - S1; c.wall(WALL, 0, n, K1, TOP, nobles(SN.map((x) => x - S1)), 0, 0.3); c.wall(WALL, 0, n, K2, K1, [], 0); c.wall(LOW, 0, n, FOOT, K2, SN.map((x) => hole(x - S1, { lo: 1.75, hi: 3.5 })), 0, 0.3); noble(c, SN.map((x) => x - S1), 300); SN.forEach((x, i) => low(c, x - S1, { lo: 1.75, hi: 3.5 }, 310 + i)); quoins(c, n, 1, 6.0, 16.5); c.box(PLINTH, 0, n + 0.05, FOOT, 0.95, 0, 0.04, true); awning(c, 0.15, n + 0.02, 3.95); for (const x of [1.0, 3.35, 6.6]) { c.box('glow#e0a53c', x - 0.08, x + 0.08, 2.75, 3.05, 0.05, 0.2, true); c.box(IRON, x - 0.1, x + 0.1, 3.05, 3.09, 0, 0.22, true); } c.box('sash#c9c6be', 2.9 + 0.75, 2.9 + 1.55, 2.2, 3.05, 0, 0.03, true); c.detail(0.04, () => c.text('#8a867d', 'someso', 4.05, 2.6, 0.13, 0.031, 0.002));
  wide(c, '#4a4643', 'SOMESO', 5.1, 4.92, 0.52, 3.4, 0.2, 0.05);
  // two paper clouds over the awning
  for (const [x, w] of [[3.6, 0.85], [6.0, 1.1]]) for (const [u, v, r] of [[0, 0, 1], [-0.62, -0.08, 0.7], [0.6, -0.05, 0.75], [0.1, 0.3, 0.62], [-0.25, 0.22, 0.6]]) knob(c, chance(x + u, 3) > 0.5 ? '#cfd0d1' : '#c5c7ca', [x + u * w, 4.5 + v * w, 0.55], [0.52 * r * w, 0.42 * r * w, 0.4 * r * w], 6); g.add(c, S1, 0, 0);
};
const T0 = 9.03, T1 = 30.6, TN = [3.5, 7.02], TP = [10.43, 13.85, 17.27, 20.69, 24.11, 27.53];
/** Postgasse: no picture shows it; the parts of the Laurenzerberg side in the order they have there, seen from the other corner */
const postgasse = (g: Part, l: number): void => {
  const c = new Part(); c.wall(WALL, 0, T0, K1, TOP, nobles(TN), 0, 0.3); c.wall(WALL, 0, T0, K2, K1, [], 0); c.wall(LOW, 0, T0, FOOT, K2, TN.map((x) => hole(x, G0)), 0, 0.3); noble(c, TN, 400); TN.forEach((x, i) => low(c, x, G0, 410 + i)); quoins(c, 0, -1, 6.0, 16.5); c.box(PLINTH, -0.05, T0, FOOT, 0.95, 0, 0.04, true); g.add(c, 0, 0, 0);
  g.wall(WALL, T0, T1, FOOT, TOP, [...plains(TP), ...TP.map((x) => hole(x, Q0))], 0, 0.3); plain(g, TP, 420); TP.forEach((x, i) => { border(g, x, Q0, false); box(g, x, Q0, W, 450 + i); }); g.box(PLINTH, T0, T1, FOOT, -0.3, 0, 0.05, true); pipe(g, T0 + 0.12, 0.2, 16.5, 0.06); pipe(g, T1 - 0.2, -1.5, 16.5); later(g, T1, l, [32.55, 36.35, 40.15, 43.95, 47.4].map((x) => Math.min(x, l - 1.45)), 55); g.box(PLINTH, T1, l, FOOT, -1.9, 0, 0.04, true); for (const x of [34.4, 38.2, 42]) cellar(g, x, -0.9);
};

// ---------------------------------------------------------------- what runs round the house
const D6 = unit(P6, P7), at = (t: number, o: number): Pt => go(P6, D6, t, o), D3 = unit(P3, P4), D9 = unit(P9, P10);
const FRONT: Pt[] = [P4, at(MA, -0.36), at(MA, OUT), at(MB, OUT), at(MB, -0.34), P9], OLD: Pt[] = [go(P3, D3, S1), ...FRONT, go(P9, D9, T0)], ALL: Pt[] = [go(P3, D3, S0), ...FRONT, go(P9, D9, T1)], FRESH: Pt[] = [go(P9, D9, T1), P10, P11, P12, P0, P1, P2, P3, go(P3, D3, S0)];
const LEDGES: Array<[Pt[], Mat, Pt[]]> = [
  [OLD, TRIM, [[-0.05, K2 - 0.06], [0.05, K2 - 0.05], [0.08, K2 + 0.03], [0.17, K2 + 0.08], [0.19, K2 + 0.19], [-0.05, K2 + 0.21]]], [OLD, LEAD, [[-0.02, K2 + 0.19], [0.2, K2 + 0.19], [0.2, K2 + 0.205], [-0.02, K2 + 0.26]]],
  [OLD, TRIM, [[-0.05, K1 - 0.08], [0.05, K1 - 0.07], [0.08, K1 + 0.01], [0.12, K1 + 0.04], [0.24, K1 + 0.1], [0.26, K1 + 0.2], [0.3, K1 + 0.23], [-0.05, K1 + 0.25]]], [OLD, LEAD, [[-0.02, K1 + 0.23], [0.31, K1 + 0.23], [0.31, K1 + 0.25], [-0.02, K1 + 0.32]]],
  [ALL, TRIM, [[-0.05, 16.44], [0.05, 16.45], [0.07, 16.56], [0.12, 16.6], [0.14, 16.7], [0.24, 16.8], [0.27, 16.88], [0.46, 17.04], [0.6, 17.08], [0.62, 17.2], [0.68, 17.24], [0.72, 17.34], [-0.05, 17.36]]], [ALL, LEAD, [[-0.02, 17.34], [0.76, 17.34], [0.78, 17.44], [0.74, 17.45], [-0.12, 17.62]]],
  [FRESH, NEW, [[-0.3, 14.62], [0.3, 14.62], [0.3, 14.92], [-0.3, 14.97]]], [FRESH, LEAD, [[0.0, 14.92], [0.32, 14.92], [0.32, 14.95], [-0.3, 15.0]]], [FRESH, PALE, [[-0.05, 16.92], [0.42, 16.92], [0.46, 16.96], [0.46, 17.34], [-0.05, 17.36]]], [FRESH, LEAD, [[-0.02, 17.34], [0.48, 17.34], [0.54, 17.38], [0.54, 17.5], [0.5, 17.51], [-0.12, 17.6]]],
];
/** what is open between the cornice and the uneven lower edge of the roof in the city model: [from, to, heights along the side] */
const FILL: Array<[Pt, Pt, Pt[], Mat]> = [[P3, P4, [[0, 17.82], [13, 17.82], [47.7, 17.5], [74.78, 17.45]], LEAD], [P4, P5, [[0, 17.45], [0.95, 18.17], [25.84, 17.6]], LEAD], [P8, P9, [[0, 17.7], [0.45, 17.55], [23.9, 18.14], [25.4, 18.18], [25.86, 17.72]], LEAD], [P9, P10, [[0, 17.75], [27, 17.75], [48.97, 17.5]], LEAD], [P10, P11, [[0, 17.5], [5.1, 18.96], [5.4, 17.66], [26.4, 17.68]], LEAD], [P11, P12, [[0, 17.7], [9.62, 17.7]], LEAD], [P12, P0, [[0, 17.66], [49.46, 17.66]], LEAD], [P0, P3, [[0, 17.62], [2.2, 19.4], [3.31, 20.34], [6.2, 18.55], [7.52, 17.78]], NEW]];
type Four = [[number, number, number], [number, number, number], [number, number, number], [number, number, number]];
pieces.altePost = (p) => {
  const w = new Part(), S = (a: Pt, b: Pt, f: [number[], number[]], draw: (g: Part, l: number) => void): void => side(w, a, b, f, draw);
  S(P3, P4, [[-2.82, -2.63, -2.44, -2.24, -2.04, -1.86, -1.65, -1.46, -1.24, -0.93, -0.59, -0.18, 0.2, 0.6, 0.76], [-2.82, -2.61, -2.42, -2.22, -2.03, -1.85, -1.64, -1.47, -1.25, -0.93, -0.6, -0.21, 0.16, 0.6, 0.74]], hill);
  S(P4, P5, [[0.76, 0.82, 0.89, 0.87, 0.79, 0.74, 0.76], [0.79, 0.85, 0.85, 0.8, 0.77, 0.71, 0.71]], west); S(P6, P7, [[0.75, 0.74, 0.66, 0.57, 0.49], [0.69, 0.64, 0.64, 0.56, 0.48]], middle); S(P8, P9, [[0.49, 0.41, 0.34, 0.26, 0.2, 0.16, 0.05, 0, -0.02], [0.48, 0.4, 0.34, 0.25, 0.18, 0.15, 0.12, 0.05, 0.03]], east);
  S(P9, P10, [[-0.02, -0.29, -0.64, -0.88, -1.15, -1.36, -1.55, -1.77, -1.96, -2.21, -2.43, -2.66, -2.88], [-0.02, -0.33, -0.65, -0.9, -1.18, -1.4, -1.6, -1.77, -1.98, -2.23, -2.44, -2.66, -2.84]], postgasse); S(P10, P11, [[-2.88, -3.1, -3.3, -3.37, -3.41, -3.41, -3.42], [-2.87, -3.07, -3.26, -3.31, -3.33, -3.33, -3.37]], auwinkel);
  S(P11, P12, [[-3.42, -3.43, -3.35], [-3.36, -3.41, -3.34]], (g, l) => { later(g, 0, l, [2.91, 6.71], 71); g.box(PLINTH, 0, l, FOOT, -2.75, 0, 0.04, true); }); S(P12, P0, [[-3.35, -3.3, -3.32, -3.3, -3.26, -3.2, -3.14, -3.07, -2.99], [-3.33, -3.26, -3.31, -3.3, -3.26, -3.22, -3.16, -3.1, -3.03]], quay);
  for (const [a, b, f] of [[P0, P1, -2.96], [P1, P2, -2.88], [P2, P3, -2.83]] as Array<[Pt, Pt, number]>) S(a, b, [[f, f], [f, f]], (g, l) => { g.wall(NEW, 0, l, 1.2, 17.1, [], 0); g.wall(NEWLOW, 0, l, FOOT, 1.2, [], 0); });
  for (const [path, m, prof] of LEDGES) ledge(w, path, prof, m); for (const [a, b, line, m] of FILL) w.on(a, b, (g) => { const o: Pt[] = [[0, 17.0], [line[line.length - 1][0], 17.0], ...[...line].reverse()]; g.prism(m, o, -0.14, -0.06); }); w.quad(NEW, ...([P0, P1, P2, P3].map(([x, z]): [number, number, number] => [x, 17.34, z]) as Four)); home(p, w, P4, P5);
};
const own = Array.from({ length: 13 }, (_, i) => i);
export const fronts: FrontPlan[] = [{ house: 'context-2692', photos: ['commons:Fleischmarkt 07.JPG', 'commons:Fleischmarkt 19 2.jpg', 'commons:Wien 01 Laurenzerberg a.jpg', 'commons:Polizeiinspektion Laurenzerberg.JPG', 'commons:Wien 01 Auwinkel a.jpg'], shop: -1, open: true, bare: own, top: 17.6, wall: WALL, trim: TRIM, sashes: WHITE, lines: own.map((e) => ({ edges: [e], at: [0.5] })), rows: [NONE], members: [place(4, 25.84, []).put('altePost')] }];

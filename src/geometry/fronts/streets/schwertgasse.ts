import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { swing, tag, volutes } from './hoodKit';
import { chance, curl, type Pt, sprig } from './laneKit';
import { from, NONE, place } from './lineKit';

/**
 * Zu den sieben Schwertern, Schwertgasse 3: a grey front of sixteen axes of about 1720 with a portal carried by two atlantes, a Pietà under a canopy over it,
 * and a narrow front on Wipplingerstraße with two river gods on a broken gable.
 */
export const pieces: Pieces = {};
/** corners on the map: from the neighbour on Wipplingerstraße round to Passauer Platz; the third is where the long front bends */
const [K0, K1, K2, K3]: Pt[] = [[-42.46, -718.14], [-36.88, -714.92], [-17.71, -740.82], [-9.3, -753.64]], far = (a: Pt, b: Pt): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
const seen = (a: Pt, b: Pt, q: Pt): Pt => { const l = far(a, b), [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], [x, z] = [q[0] - a[0], q[1] - a[1]]; return [x * ux + z * uz, -x * uz + z * ux]; };
const L0 = far(K0, K1), L1 = far(K1, K2), L2 = far(K2, K3), PORTAL = 29.75, TOP = 19.0;
const W = '#aeaaa0', G = '#9c978c', T = '#98948a', H = '#827e76', STONE = '#8f8d87', STATUE = '#b4aea2', FOOT = '#999ba0', DUST = '#7d7a72', PALE: Mat = 'sash#e2e2df', GLASS = '#434d53', LEAD: Mat = 'metal#7b7d7e', WOOD: Mat = 'sash#5e2d1c', GILT: Mat = 'metal#b98f3a';
const BEL: Pt = [6.85, 9.1], SECOND: Pt = [11.2, 13.15], THIRD: Pt = [14.95, 16.75], LEDGE = 5.3;
/** what a line from left to right leaves open below a level, filled */
const over = (q: Part, m: Mat, line: Pt[], top: number, z0: number, z1: number): void => { for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; if (b[0] - a[0] > 1e-3 && top - Math.min(a[1], b[1]) > 1e-3) q.prism(m, [a, b, [b[0], top], [a[0], top]], z0, z1); } };
type Bone = [V3, V3, number, number];
const bones = (q: Part, m: Mat, list: Bone[], n = 7): void => { for (const [a, b, r, s] of list) { q.limb(m, a, b, r, s, n); q.ball(m, b, s, n); } };

// ---------------------------------------------------------------- windows of the long front
const sashes = (q: Part, x: number, w: number, [lo, hi]: Pt, z = -0.13): void => { q.pane({ x, w, lo, hi }, z, PALE, 2, 2, 0.075, GLASS); const y = lo + (hi - lo) * 0.64; q.box(PALE, x - w / 2, x + w / 2, y - 0.045, y + 0.045, z - 0.02, z + 0.035, true); };
/** frame of plaster and the strip behind it */
const edge = (q: Part, h: number, lo: number, hi: number, f: number, d: number, m: Mat = T): void => { for (const s of [-1, 1]) q.box(m, s < 0 ? -h - f : h, s < 0 ? -h : h + f, lo, hi, 0, d, true); q.box(m, -h - f, h + f, hi, hi + f, 0, d, true); };
const sill = (q: Part, w: number, y: number, d = 0.2): void => { q.box(H, -w / 2 + 0.05, w / 2 - 0.05, y - 0.17, y - 0.09, 0, d * 0.6, true); q.box(H, -w / 2, w / 2, y - 0.09, y, 0, d, true); };
/** field under a window: a raised rim and a sunk middle */
const field = (q: Part, h: number, lo: number, hi: number): void => { q.box(W, -h, h, lo, hi, 0, 0.04, true); for (const [a, b, c, d] of [[-h, h, lo, lo + 0.07], [-h, h, hi - 0.07, hi], [-h, -h + 0.07, lo, hi], [h - 0.07, h, lo, hi]]) q.box(T, a, b, c, d, 0.04, 0.065, true); };
const noble = (q: Part): void => {
  sashes(q, 0, 1.27, BEL); q.box(T, -0.9, -0.78, 5.68, 9.6, 0, 0.03, true); q.box(T, 0.78, 0.9, 5.68, 9.6, 0, 0.03, true); edge(q, 0.635, ...BEL, 0.15, 0.06); sill(q, 1.98, BEL[0]); field(q, 0.82, 5.86, 6.6);
  for (const s of [-1, 1]) tag(q, H, s * 0.86, 9.14, 0.13, 0.24, 0.1); q.box(H, -0.86, 0.86, 9.25, 9.33, 0, 0.09, true); volutes(q, H, 0, 9.36, 1.42, 0.6, 0.03); q.box(H, -0.98, -0.62, 9.4, 9.68, 0, 0.16, true); q.box(H, 0.62, 0.98, 9.4, 9.68, 0, 0.16, true);
  swing(q, H, LEAD, 0, 9.66, 2.06, 0.4, 0.38, 'round', 0.22); q.detail(0.05, () => { for (let k = -2; k <= 2; k++) q.lathe(H, [[0.02, 9.92], [0.045, 9.97], [0.045, 10.08], [0.02, 10.12]], k * 0.075, 0.12, 5); });
};
const second = (q: Part): void => {
  sashes(q, 0, 1.24, SECOND); edge(q, 0.62, ...SECOND, 0.15, 0.06); sill(q, 1.86, SECOND[0], 0.18); field(q, 0.78, 10.52, 11.0); for (const s of [-1, 1]) q.box(T, s * 0.84 - 0.06, s * 0.84 + 0.06, SECOND[0], 13.6, 0, 0.03, true);
  for (const s of [-1, 1]) q.box(H, s * 0.8 - 0.14, s * 0.8 + 0.14, 13.38, 13.62, 0, 0.14, true); swing(q, H, LEAD, 0, 13.62, 1.92, 0.36, 0.32, 'gable', 0.18);
  q.detail(0.05, () => { for (const s of [-1, 1]) { curl(q, H, s * 0.5, 13.56, 0.12, s, 0.02, 0.12); curl(q, H, s * 0.22, 13.72, 0.1, -s, 0.02, 0.1); q.limb(H, [s * 0.42, 13.6, 0.06], [s * 0.24, 13.78, 0.06], 0.035, 0.03, 4); sprig(q, H, s * 0.36, 13.45, s > 0 ? 0.6 : Math.PI - 0.6, 0.2, 0.1, 0.04, 0.05); } for (let k = 0; k < 5; k++) { const a = Math.PI * (0.18 + k * 0.16); q.limb(H, [0, 13.5, 0.05], [Math.cos(a) * 0.16, 13.52 + Math.sin(a) * 0.2, 0.07], 0.02, 0.035, 4); } });
};
const third = (q: Part): void => { sashes(q, 0, 1.22, THIRD); edge(q, 0.61, ...THIRD, 0.14, 0.05); sill(q, 1.8, THIRD[0], 0.16); field(q, 0.74, 14.28, 14.76); };
/** the red dormers, one over each axis */
const dormer = (q: Part): void => { const [h, y, z] = [0.52, TOP + 0.55, -0.15]; q.box(RED, -h, h, y - 0.6, y + 1.2, z - 1.9, z, true); q.pane({ x: 0, w: 0.74, lo: y + 0.12, hi: y + 1.05 }, z + 0.02, PALE, 2, 1, 0.06, GLASS); q.box(RED, -h - 0.1, h + 0.1, y + 1.18, y + 1.27, z - 2.6, z + 0.16, true); };
const RED: Mat = 'metal#8a3f33';
const upper = (p: Part, long: number, xs: number[], plain: Pt[] = []): void => {
  const wins = [BEL, SECOND, THIRD].flatMap(([lo, hi], i) => xs.map((x): Win => ({ x, w: 1.27 - i * 0.025, lo, hi }))); p.wall(W, 0, long, LEDGE, TOP, wins, 0, 0.26);
  for (const x of xs) { stamp(p, 'sg noble', x, 0, 0, noble); stamp(p, 'sg second', x, 0, 0, second); stamp(p, 'sg third', x, 0, 0, third); stamp(p, 'sg dormer', x, 0, 0, dormer); }
  // wide sunk fields between the axes, their rims very thin
  p.detail(0.03, () => { const s = [...xs]; for (let i = 0; i + 1 < s.length; i++) { const [a, b] = [s[i] + 1.08, s[i + 1] - 1.08]; if (b - a > 0.3) for (const [y0, y1] of [[5.85, 9.35], [10.5, 13.4], [14.2, 17.0]]) { for (const [u, v, e, f] of [[a, b, y0, y0 + 0.03], [a, b, y1 - 0.03, y1], [a, a + 0.03, y0, y1], [b - 0.03, b, y0, y1]]) p.box(DUST, u, v, e, f, 0, 0.012); } } });
  for (const [a, b] of plain) quoins(p, a, b);
};
const quoins = (p: Part, a: number, b: number): void => { for (let y = 5.72, k = 0; y < 17.4; y += 0.5, k++) p.box(W, a + (a > 1 ? (k % 2) * 0.18 : 0), b - (a > 1 ? 0 : (k % 2) * 0.18), y + 0.02, Math.min(17.45, y + 0.48), 0, 0.05, true); };
const pipe = (p: Part, x: number, y0 = 0.1): void => { const m: Mat = 'metal#a3a6a8'; p.limb(m, [x, y0, 0.14], [x, 17.6, 0.14], 0.06, 0.06, 7); p.limb(m, [x, 17.6, 0.14], [x, 18.7, 0.7], 0.06, 0.06, 7); p.detail(0.05, () => { for (let y = 1.3; y < 17; y += 2.4) p.arc(m, x, y, 0.05, 0.09, 0, 0.2, 0, Math.PI * 2, 8); }); };

// ---------------------------------------------------------------- ground floor of the long front
/** joints that fan out over a flat opening, and the wedge in the middle */
const fan = (q: Part, h: number, y: number): void => { q.prism(G, [[-0.17, y + 0.1], [0.17, y + 0.1], [0.27, LEDGE], [-0.27, LEDGE]], 0, 0.1); q.detail(0.03, () => { q.prism(T, [[-0.1, y + 0.2], [0.1, y + 0.2], [0.18, LEDGE - 0.12], [-0.18, LEDGE - 0.12]], 0.1, 0.13); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) q.limb(DUST, [s * (h * 0.45 + k * h * 0.4), y + 0.1, 0.052], [s * (h * 0.7 + k * h * 0.62), y + 0.62 - k * 0.12, 0.052], 0.013, 0.013, 3); }); };
const joints = (p: Part, long: number, wins: Win[], y0: number): void => { p.courses(G, 0, long, y0, LEDGE, 0, 0.045, 0.42, wins.map((w) => ({ ...w, w: w.w + 0.34, hi: w.hi + 0.2, lo: Math.max(0, w.lo - 0.12) })), 0, 0.035); };
const XL = from(2.1, 9, 2.9).slice(0, 9), XP = [PORTAL - 1.55, PORTAL + 1.55], XR = from(1.9, 5, 2.75);
/** tall openings left of the portal: frame of stone, in it panes, boards or a folding grille */
const TALL = 4.05;
const tall = (p: Part, x: number, kind: number): void => {
  for (const s of [-1, 1]) p.box(STONE, x + s * 0.76 - 0.09, x + s * 0.76 + 0.09, 0, TALL, -0.05, 0.08, true); p.box(STONE, x - 0.85, x + 0.85, TALL, TALL + 0.2, -0.05, 0.08, true); p.box(H, x - 0.9, x + 0.9, TALL + 0.2, TALL + 0.27, 0, 0.13, true); stamp(p, 'sg fan', x, 0, 0, (q) => fan(q, 0.8, TALL + 0.2));
  const z = -0.24, m: Mat = 'sash#b9b7ad'; p.box(m, x - 0.67, x + 0.67, 2.98, 3.1, z, z + 0.08, true);
  if (kind === 0) { p.pane({ x, w: 1.34, lo: 3.1, hi: TALL }, z, m, 2, 0, 0.07, GLASS); p.pane({ x, w: 1.34, lo: 1.55, hi: 2.98 }, z, m, 2, 0, 0.07, '#8d9290'); p.box('#8a6b4d', x - 0.67, x + 0.67, 0.55, 1.55, z, z + 0.05, true); p.box(FOOT, x - 0.67, x + 0.67, 0, 0.55, z, 0.02, true); }
  else if (kind === 1) { p.pane({ x, w: 1.34, lo: 3.1, hi: TALL }, z, m, 2, 0, 0.07, GLASS); p.shop('generic', x - 0.67, x + 0.67, 0.5, 2.98, z, { frame: m }); p.box(FOOT, x - 0.67, x + 0.67, 0, 0.5, z, 0.02, true); }
  else if (kind === 2) { p.pane({ x, w: 1.34, lo: 3.1, hi: TALL }, z, m, 2, 0, 0.07, GLASS); p.flat('#3a3936', x - 0.67, x + 0.67, 0, 2.98, z); p.detail(0.03, () => { const g: Mat = 'metal#a48c55'; for (let k = 0; k <= 9; k++) p.box(g, x - 0.65 + k * 0.144 - 0.012, x - 0.65 + k * 0.144 + 0.012, 0.03, 2.96, z + 0.05, z + 0.08); for (let r = 0; r < 9; r++) for (let k = 0; k < 9; k++) for (const s of [0, 1]) p.limb(g, [x - 0.65 + (k + s) * 0.144, 0.1 + r * 0.32, z + 0.07], [x - 0.65 + (k + 1 - s) * 0.144, 0.42 + r * 0.32, z + 0.07], 0.008, 0.008, 3); }); }
  else { p.pane({ x, w: 1.34, lo: 3.1, hi: TALL }, z, m, 2, 0, 0.07, GLASS); p.shop('generic2', x - 0.67, x + 0.67, 0.05, 2.98, z, { frame: m, door: true }); }
};
pieces.sgLeft = (p) => {
  const holes = XL.map((x): Win => ({ x, w: 1.34, lo: 0, hi: TALL })), gate: Win = { x: PORTAL, w: 4.8, lo: 0, hi: LEDGE }; p.wall(G, 0, L1, 0, LEDGE, [...holes, gate].filter((w) => w.x + w.w / 2 < L1 + 1).map((w) => w === gate ? { ...w, w: 4.8 } : w), 0, 0.3);
  p.courses(G, 0, PORTAL - 2.5, 0.55, LEDGE, 0, 0.045, 0.42, holes.map((w) => ({ ...w, w: 1.74, hi: TALL + 0.3 })), 0, 0.035); let s = 0; for (const x of [...XL, PORTAL - 1.55]) { if (x - 0.86 > s) p.box(FOOT, s, x - 0.86, 0, 0.55, 0, 0.07, true); s = x + 0.86; }
  XL.forEach((x, i) => tall(p, x, [0, 1, 2, 1, 3, 1, 0, 3, 1][i]));
  // worn plaster beside the gate: the brass plates, the bells
  p.box('#a9a59b', PORTAL - 3.7, PORTAL - 2.5, 1.2, 2.7, 0.045, 0.052); for (const [x, w] of [[-3.5, 0.4], [-3.05, 0.4]]) p.box(x < -3.3 ? GILT : 'metal#6b4a33', PORTAL + x, PORTAL + x + w, 1.65, 1.92, 0.05, 0.075, true); p.box(GILT, PORTAL - 2.86, PORTAL - 2.62, 1.2, 1.75, 0.05, 0.08, true); p.detail(0.02, () => { for (let k = 0; k < 14; k++) p.ball('metal#6f5a2a', [PORTAL - 2.79 + (k % 2) * 0.1, 1.27 + Math.floor(k / 2) * 0.065, 0.085], 0.012, 4); });
  upper(p, L1, [...XL, ...XP], [[0, 0.62]]); pipe(p, 0.3);
};
pieces.sgRight = (p) => {
  const hi = XR.map((x): Win => ({ x, w: 1.25, lo: 2.5, hi: 4.15 })), low: Win[] = [{ x: XR[0], w: 0.9, lo: 0.45, hi: 1.55 }, { x: XR[1], w: 0.9, lo: 0.45, hi: 1.55 }, { x: XR[2], w: 1.05, lo: 0, hi: 2.35 }, { x: XR[3], w: 1.5, lo: 0.25, hi: 1.75 }, { x: XR[4], w: 1.6, lo: 0.1, hi: 1.75 }], all = [...hi, ...low];
  p.wall(G, 0, L2, 0, LEDGE, all, 0, 0.3); joints(p, L2, all, 2.25);
  // grey band at the foot, up to the sills
  { let s = 0; for (const w of [...low, { x: L2, w: 0, lo: 0, hi: 0 }]) { const [a, b] = [w.x - w.w / 2 - 0.1, w.x + w.w / 2 + 0.1]; if (a > s) p.box(FOOT, s, Math.min(L2, a), 0, 2.2, 0, 0.055, true); if (w.w) { if (w.hi + 0.1 < 2.2) p.box(FOOT, a, b, w.hi + 0.1, 2.2, 0, 0.055, true); if (w.lo > 0.15) p.box(FOOT, a, b, 0, w.lo - 0.05, 0, 0.055, true); } s = b; } } p.detail(0.03, () => { for (const y of [0.55, 1.1, 1.65]) for (let i = 0; i <= XR.length; i++) { const [a, b] = [i ? XR[i - 1] + 0.95 : 0, i < XR.length ? XR[i] - 0.95 : L2]; p.box('#85878c', a, b, y, y + 0.025, 0.055, 0.058); } });
  const DARK: Mat = 'sash#3a3d40'; XR.forEach((x) => { stamp(p, 'sg parlour', x, 0, 0, (q) => { sashes(q, 0, 1.25, [2.5, 4.15], -0.05); edge(q, 0.625, 2.5, 4.15, 0.2, 0.05); q.box(T, -0.83, 0.83, 2.34, 2.5, 0, 0.05, true); q.box(H, -0.87, 0.87, 2.24, 2.34, 0, 0.12, true); fan(q, 0.8, 4.3); }); });
  for (const w of low.slice(0, 2)) { edge2(p, w); p.pane(w, -0.16, DARK, 2, 1, 0.06, GLASS); } edge2(p, low[2]); p.pane({ ...low[2], lo: 1.85 }, -0.2, DARK, 2, 0, 0.06, GLASS); p.box(DARK, low[2].x - 0.52, low[2].x + 0.52, 0, 1.85, -0.26, -0.2, true); p.pane({ x: low[2].x, w: 0.7, lo: 0.7, hi: 1.75 }, -0.19, DARK, 1, 1, 0.05, GLASS);
  { const w = low[3], x = w.x; p.arc(FOOT, x, 1.25, 0.75, 1.02, 0, 0.09, 0, Math.PI, 14); for (const s of [-1, 1]) p.box(FOOT, x + s * 0.885 - 0.135, x + s * 0.885 + 0.135, 0, 1.25, 0, 0.09, true); over(p, FOOT, Array.from({ length: 13 }, (_, i): Pt => { const a = Math.PI * (1 - i / 12); return [x + Math.cos(a) * 0.75, 1.25 + Math.sin(a) * 0.5]; }), 1.76, -0.12, 0.03); p.pane({ ...w, lo: 0.25 }, -0.16, DARK, 2, 2, 0.08, '#2c3235'); p.box(FOOT, x - 0.75, x + 0.75, 0, 0.25, -0.1, 0.06, true); }
  { const w = low[4]; edge2(p, w); p.flat('#23262a', w.x - 0.8, w.x + 0.8, 0.1, 1.75, -0.28); p.pane({ ...w, lo: 0.5 }, -0.22, 'sash#1f2123', 3, 0, 0.06, '#1d2225'); }
  // round sign on an arm with a scroll, the flag over the board of the monument, the enamel plate of the street
  const c = (XR[2] + XR[3]) / 2; p.limb('iron#26272a', [c, 1.98, 0.04], [c, 1.98, 0.95], 0.02, 0.02, 5); p.box('iron#26272a', c - 0.05, c + 0.05, 1.8, 2.3, 0.05, 0.08, true); p.detail(0.04, () => { const n = 16; let u: V3 = [c, 2.28, 0.08]; for (let k = 1; k <= n; k++) { const t = k / n, v: V3 = [c, 2.28 + Math.sin(t * 5.2) * 0.16 * (1 - t * 0.5), 0.08 + t * 0.8]; p.limb('iron#26272a', u, v, 0.012, 0.012, 4); u = v; } }); p.on([c - 0.0, 0.62], [c + 0.0001, 1.22], (q) => { q.arc('metal#e3e3df', 0.3, 2.2, 0, 0.27, -0.03, 0.03, 0, Math.PI * 2, 20); q.arc('iron#26272a', 0.3, 2.2, 0.27, 0.3, -0.04, 0.04, 0, Math.PI * 2, 20); });
  { const u = (XR[0] + XR[1]) / 2; p.box('sash#d8d7d2', u - 0.2, u + 0.2, 2.75, 3.45, 0.05, 0.08, true); p.detail(0.02, () => { for (let k = 0; k < 7; k++) p.box('sash#8b8a84', u - 0.14, u + 0.14 - chance(k) * 0.06, 2.85 + k * 0.07, 2.865 + k * 0.07, 0.08, 0.083); }); p.limb('metal#3a3b3d', [u, 4.0, 0.03], [u, 4.15, 0.7], 0.018, 0.018, 5); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) for (let k = 0; k < 6; k++) { const f = (v: number, w: number): V3 => [u + s * (0.05 + v * 0.055 + 0.03 * Math.sin(v + w)), 4.1 - v * 0.17, 0.62 - w * 0.16 * (1 - v * 0.04) + 0.04 * Math.sin(v * 0.9)], m: Mat = j === 1 ? 'cloth#d9d8d3' : 'cloth#a83331'; p.quad(m, f(k + 1, j), f(k + 1, j + 1), f(k, j + 1), f(k, j)); p.quad(m, f(k, j), f(k, j + 1), f(k + 1, j + 1), f(k + 1, j), 0.85); } }
  p.box('sash#e4e3de', L2 - 1.75, L2 - 0.95, 4.35, 4.85, 0.045, 0.075, true); p.detail(0.02, () => { p.text('sash#2a2a2b', '1., Stadt', L2 - 1.35, 4.7, 0.08, 0.076, 0.003); p.text('sash#2a2a2b', 'Schwertgasse', L2 - 1.35, 4.5, 0.12, 0.076, 0.003); });
  upper(p, L2, XR, [[L2 - 0.95, L2]]); pipe(p, 0.62);
};
const edge2 = (p: Part, w: Win): void => { const [a, b] = [w.x - w.w / 2, w.x + w.w / 2]; for (const [u, v] of [[a - 0.12, a], [b, b + 0.12]]) p.box(STONE, u, v, w.lo, w.hi, 0, 0.09, true); p.box(STONE, a - 0.12, b + 0.12, w.hi, w.hi + 0.12, 0, 0.09, true); };

// ---------------------------------------------------------------- the portal
/** giant down to his hips; `one`: only one arm over his head, the other one across his cloth */
const atlas = (q: Part, one: boolean): void => {
  const m = STATUE, s = one ? -1 : 1, B = (l: Bone[]): void => bones(q, m, l, 8);
  q.curve(() => {
    B([[[0, 0.72, 0.16], [0, 1.02, 0.2], 0.2, 0.2], [[0, 1.02, 0.2], [0.01, 1.32, 0.2], 0.19, 0.25]]); q.ball(m, [-0.12, 1.36, 0.33], [0.13, 0.1, 0.09], 8); q.ball(m, [0.13, 1.36, 0.33], [0.13, 0.1, 0.09], 8); for (let k = 0; k < 6; k++) q.ball(m, [(k % 2 ? 0.07 : -0.07), 0.9 + Math.floor(k / 2) * 0.12, 0.38], [0.065, 0.055, 0.035], 6);
    B([[[0, 1.45, 0.22], [s * 0.05, 1.62, 0.28], 0.09, 0.08]]); q.ball(m, [s * 0.06, 1.72, 0.32], [0.115, 0.155, 0.135], 9); q.ball(m, [s * 0.06, 1.62, 0.42], [0.08, 0.1, 0.06], 7); q.ball(m, [s * 0.06, 1.71, 0.46], [0.022, 0.04, 0.03], 5); for (let k = 0; k < 9; k++) { const a = (k / 8) * Math.PI; q.ball(m, [s * 0.06 + Math.cos(a) * 0.12, 1.75 + Math.sin(a) * 0.1, 0.3 + chance(k) * 0.06], 0.055, 5); }
    const up = (e: number): void => { B([[[e * 0.2, 1.42, 0.2], [e * 0.4, 1.56, 0.2], 0.1, 0.085], [[e * 0.4, 1.56, 0.2], [e * 0.36, 1.9, 0.22], 0.085, 0.07], [[e * 0.36, 1.9, 0.22], [e * 0.06, 1.97, 0.24], 0.065, 0.05]]); };
    up(s); if (one) B([[[0.22, 1.4, 0.2], [0.42, 1.12, 0.26], 0.1, 0.075], [[0.42, 1.12, 0.26], [0.1, 0.82, 0.42], 0.07, 0.05]].map(([a, b, r, t]) => [[-(a as V3)[0] * -1, (a as V3)[1], (a as V3)[2]], [(b as V3)[0], (b as V3)[1], (b as V3)[2]], r, t] as Bone)); else up(-1);
    // the cloth: over his head and in heavy folds round his hips
    B([[[-0.32, 1.93, 0.14], [0.3, 1.96, 0.14], 0.09, 0.09], [[s * 0.33, 1.9, 0.08], [s * 0.36, 1.2, 0.06], 0.08, 0.06]]); for (let k = 0; k < 9; k++) { const u = (k - 4) / 4, y = 0.02 + chance(k, 4) * 0.28; q.limb(m, [u * 0.2, 0.82 + u * s * 0.08, 0.26 - Math.abs(u) * 0.12], [u * 0.32 + 0.04 * s, y, 0.2 - Math.abs(u) * 0.08], 0.055, 0.075, 6); } for (let k = 0; k < 4; k++) q.limb(m, [-0.24, 0.84 - k * 0.07 + s * 0.04, 0.2], [0.24, 0.84 - k * 0.07 - s * 0.05, 0.22], 0.06, 0.06, 6); q.limb(m, [s * -0.2, 0.76, 0.3], [s * -0.34, 0.1, 0.2], 0.07, 0.1, 6);
  });
};
/** child with wings on a small scroll that holds up a gilded star for a lamp; `s`: the side to which he turns */
const starry = (q: Part, s: number): void => {
  const m = STATUE, P = (x: number, y: number, z: number): V3 => [x * s, y, z]; q.box(m, -0.3, 0.3, 0, 0.1, 0.0, 0.42, true); q.curve(() => {
    curl(q, m, 0.02 * s, 0.24, 0.15, s, 0.08, 0.36); bones(q, m, [[P(0, 0.42, 0.2), P(-0.02, 0.66, 0.2), 0.12, 0.11], [P(0.03, 0.4, 0.24), P(0.18, 0.34, 0.36), 0.08, 0.06], [P(0.18, 0.34, 0.36), P(0.14, 0.14, 0.38), 0.055, 0.04], [P(-0.08, 0.4, 0.22), P(-0.16, 0.2, 0.34), 0.08, 0.05], [P(-0.16, 0.2, 0.34), P(-0.12, 0.08, 0.36), 0.05, 0.035], [P(0.08, 0.7, 0.22), P(0.22, 0.62, 0.32), 0.05, 0.04], [P(0.22, 0.62, 0.32), P(0.36, 0.68, 0.34), 0.04, 0.03], [P(-0.06, 0.68, 0.26), P(0.12, 0.5, 0.4), 0.05, 0.035], [P(0.12, 0.5, 0.4), P(0.34, 0.54, 0.38), 0.035, 0.028]], 7); q.ball(m, P(0.02, 0.88, 0.22), [0.1, 0.115, 0.105], 8); for (let k = 0; k < 6; k++) q.ball(m, P(-0.05 + chance(k) * 0.12, 0.94 + chance(k, 2) * 0.05, 0.16 + chance(k, 3) * 0.1), 0.045, 5); });
  q.detail(0.05, () => { for (let k = 0; k < 4; k++) q.limb(m, P(-0.08, 0.66, 0.1), P(-0.3 - k * 0.03, 0.78 - k * 0.1, 0.06), 0.04, 0.015, 5); });
  const [cx, cy, z] = [s * 0.46, 0.62, 0.42]; for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2, d = 0.16; q.prism(GILT, [[cx + Math.cos(a - d * 1.9) * 0.19, cy + Math.sin(a - d * 1.9) * 0.19], [cx + Math.cos(a) * 0.34, cy + Math.sin(a) * 0.34], [cx + Math.cos(a + d * 1.9) * 0.19, cy + Math.sin(a + d * 1.9) * 0.19]], z - 0.03, z + 0.02); } q.arc(GILT, cx, cy, 0.13, 0.19, z - 0.06, z + 0.05, 0, Math.PI * 2, 16); q.arc('#d6d5cc', cx, cy, 0, 0.14, z - 0.05, z + 0.03, 0, Math.PI * 2, 14);
};
/** crown with five leaves over `y`, half as wide as `r` */
const crown = (q: Part, m: Mat, x: number, y: number, r: number, h: number, z: number): void => { const n = 14, at = (i: number, k: number, e: number): V3 => { const a = Math.PI * (i / n); return [x - Math.cos(a) * (r + e), y + k, z + Math.sin(a) * (r + e) * 0.55]; }; for (let i = 0; i < n; i++) { q.quad(m, at(i, 0, 0), at(i + 1, 0, 0), at(i + 1, h * 0.35, 0.03), at(i, h * 0.35, 0.03)); q.limb(m, at(i, 0, 0.01), at(i + 1, 0, 0.01), 0.025, 0.025, 5); q.limb(m, at(i, h * 0.35, 0.03), at(i + 1, h * 0.35, 0.03), 0.02, 0.02, 5); if (i % 2 === 0) { const b = at(i + 1, h * 0.35, 0.03), big = (i / 2) % 2 ? 0.55 : 1, t: V3 = [b[0], b[1] + h * 0.62 * big, b[2] + 0.02]; q.limb(m, b, t, 0.05, 0.02, 5); q.detail(0.05, () => { q.ball(m, t, 0.035, 5); if (big === 1) for (const s of [-1, 1]) q.limb(m, [b[0], b[1] + h * 0.3, b[2]], [b[0] + s * 0.07, b[1] + h * 0.42, b[2]], 0.025, 0.015, 4); }); } } };
/** shield bulging out of a frame of scrolls: middle, half width, half height */
const shield = (q: Part, m: Mat, x: number, y: number, a: number, b: number, z: number): void => {
  q.ball(m, [x, y, z], [a, b, 0.16], 14); const n = 20; let u: V3 | undefined; for (let i = 0; i <= n; i++) { const t = (i / n) * Math.PI * 2, v: V3 = [x + Math.cos(t) * a * 1.04, y + Math.sin(t) * b * 1.04 - (Math.sin(t) < 0 ? 0.02 : 0), z + 0.03]; if (u) q.limb(m, u, v, 0.035, 0.035, 5); u = v; }
  for (const s of [-1, 1]) { for (const [dx, dy, r, k] of [[1.32, 0.72, 0.17, s], [1.38, -0.25, 0.13, -s], [0.82, -1.05, 0.12, s]]) curl(q, m, x + s * a * dx, y + b * dy, r, k, z - 0.14, z + 0.12); q.limb(m, [x + s * a * 1.42, y + b * 0.55, z], [x + s * a * 1.12, y + b * 0.05, z], 0.06, 0.04, 6); q.limb(m, [x + s * a * 1.12, y + b * 0.05, z], [x + s * a * 1.42, y - b * 0.12, z], 0.04, 0.06, 6); q.limb(m, [x + s * a * 1.42, y - b * 0.35, z], [x + s * a * 0.95, y - b * 0.9, z], 0.07, 0.05, 6); }
};
const swords = (q: Part, m: Mat, x: number, y: number, a: number, b: number, z: number): void => q.detail(0.04, () => { q.limb(m, [x, y - b * 0.8, z + 0.13], [x, y + b * 0.62, z + 0.15], 0.012, 0.022, 4); q.limb(m, [x - 0.07, y + b * 0.5, z + 0.16], [x + 0.07, y + b * 0.5, z + 0.16], 0.014, 0.014, 4); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const o = (k - 1) * 0.3; q.limb(m, [x + s * a * (0.55 - k * 0.3 + 0.1), y - b * (0.55 + o * 0.5), z + 0.1], [x - s * a * (0.35 + k * 0.18), y + b * (0.55 - k * 0.3), z + 0.12], 0.012, 0.022, 4); } });
const E0 = 3.1, RISE = 0.95, HALF = 1.5;
const arch = (r: number, h: number, n = 18): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * r, E0 + Math.sin(a) * h]; });
const portal = (q: Part): void => {
  // stone round the gate, up to the cornice
  const inner = arch(HALF, RISE), n = inner.length - 1; for (const s of [-1, 1]) { q.box(STONE, s < 0 ? -2.0 : HALF, s < 0 ? -HALF : 2.0, 0, E0, -0.45, 0.14, true); q.box(STONE, s < 0 ? -2.55 : 2.0, s < 0 ? -2.0 : 2.55, 0, E0, -0.05, 0.3, true); q.box(STONE, s < 0 ? -2.6 : 2.0, s < 0 ? -2.0 : 2.6, E0 + 0.02, LEDGE, -0.05, 0.14, true); }
  over(q, '#8b8a85', [[-2.0, E0], ...inner, [2.0, E0]], LEDGE, -0.02, 0.1); for (let i = 0; i < n; i++) { const [a, b] = [inner[i], inner[i + 1]]; q.quad(STONE, [a[0], a[1], -0.45], [b[0], b[1], -0.45], [b[0], b[1], 0.1], [a[0], a[1], 0.1], 0.8); }
  for (const [r, w, d] of [[0, 0.16, 0.16], [0.16, 0.1, 0.24], [0.42, 0.05, 0.14]] as const) { const [u, v] = [arch(HALF + r, RISE + r), arch(HALF + r + w, RISE + r + w)]; for (let i = 0; i < n; i++) q.prism(STONE, [u[i], u[i + 1], v[i + 1], v[i]], 0.08, d); }
  for (const s of [-1, 1]) { // impost, feet and guard stones
    const P: Pt[] = s < 0 ? [[-2.55, 0], [-2.55, 0.3], [-2.0, 0.3], [-2.0, 0.14], [-HALF, 0.14], [-HALF, -0.3]] : [[HALF, -0.3], [HALF, 0.14], [2.0, 0.14], [2.0, 0.3], [2.55, 0.3], [2.55, 0]]; q.run(P, [[0, E0 - 0.24], [0.05, E0 - 0.2], [0.05, E0 - 0.12], [0.13, E0 - 0.05], [0.13, E0 + 0.02], [0, E0 + 0.05]], STONE); q.run(P, [[0.05, 0], [0.05, 0.85], [0, 0.95]], STONE);
    q.lathe('#9b9892', [[0.42, 0], [0.4, 0.4], [0.3, 0.72], [0.16, 0.85], [0, 0.88]], s * 1.62, 0.1, 9); q.box(STONE, s * 2.27 - 0.2, s * 2.27 + 0.2, 1.05, E0 - 0.35, 0.3, 0.325, true);
  }
  // cornice, forward over the giants
  const C: Pt[] = [[-2.75, 0], [-2.75, 0.52], [-1.8, 0.52], [-1.62, 0.26], [1.62, 0.26], [1.8, 0.52], [2.75, 0.52], [2.75, 0]]; q.run(C, [[0, LEDGE - 0.24], [0.04, LEDGE - 0.2], [0.04, LEDGE - 0.02], [0.12, LEDGE + 0.05], [0.24, LEDGE + 0.2], [0.27, LEDGE + 0.32], [0, LEDGE + 0.42]], STONE); q.volume(C, LEDGE - 0.24, LEDGE + 0.42, LEAD, null);
  { const g = new Part(); atlas(g, false); q.add(g, -2.27, E0 + 0.03, 0.1, 0, 0.95); const h = new Part(); atlas(h, true); q.add(h, 2.27, E0 + 0.03, 0.1, 0, 0.95); }
  for (const s of [-1, 1]) { const g = new Part(); starry(g, -s); q.add(g, s * 2.25, LEDGE + 0.36, 0.1); }
  // the gate: two leaves of red brown wood, panels with a cartouche each
  q.prism(WOOD, [[-HALF, 0.02], [HALF, 0.02], ...arch(HALF, RISE).reverse()], -0.5, -0.4); q.box('sash#4b2114', -0.07, 0.07, 0.02, E0 + RISE - 0.03, -0.4, -0.33, true); q.box('sash#4b2114', -HALF, HALF, E0 + 0.42, E0 + 0.56, -0.4, -0.31, true);
  for (const s of [-1, 1]) for (const [y0, y1] of [[0.68, 1.42], [1.6, 2.36], [2.62, 3.1]]) { const [a, b]: Pt = s < 0 ? [-1.3, -0.2] : [0.2, 1.3], M: Mat = 'sash#6b3420'; q.box('sash#4b2114', a, b, y0, y1, -0.4, -0.36, true); q.box(M, a + 0.09, b - 0.09, y0 + 0.09, y1 - 0.09, -0.36, -0.33, true); const [c, d] = [(a + b) / 2, (y0 + y1) / 2], k = Math.min(1, (y1 - y0) / 0.7); q.detail(0.05, () => { const e = Array.from({ length: 24 }, (_, i): Pt => { const t = (i / 24) * Math.PI * 2; return [c + Math.cos(t) * (0.31 + 0.035 * Math.cos(t * 4)), d + Math.sin(t) * (0.17 + 0.03 * Math.cos(t * 4)) * k]; }); e.forEach((u, i) => { const v = e[(i + 1) % 24]; q.limb('sash#4b2114', [...u, -0.32], [...v, -0.32], 0.022, 0.022, 4); }); for (const o of [-1, 1]) sprig(q, 'sash#4b2114', c + o * 0.3, d, o > 0 ? 0 : Math.PI, 0.12, 0.1, -0.33, 0.03); }); }
  for (const s of [-1, 1]) q.box('sash#4b2114', s < 0 ? -1.42 : 0.12, s < 0 ? -0.12 : 1.42, 0.36, 0.44, -0.4, -0.34, true); q.box(GILT, 0.09, 0.13, 1.3, 1.52, -0.33, -0.26, true); q.box('#d6b425', 0.62, 0.9, 1.48, 1.64, -0.33, -0.32, true); q.box('#eceae4', -0.16, 0.16, E0 + 0.38, E0 + 0.58, -0.31, -0.28, true); q.detail(0.02, () => q.text('#1f1f20', '3', 0, E0 + 0.44, 0.12, -0.279, 0.003));
  // the arms with the seven swords, the children beside them
  shield(q, STATUE, 0.02, 5.02, 0.4, 0.55, 0.42); swords(q, STONE, 0.02, 5.02, 0.4, 0.55, 0.42); crown(q, STATUE, 0.02, 5.66, 0.5, 0.5, 0.42); mask(q, STATUE, 0.02, 4.18, 0.3, 0.4); q.box(STATUE, -0.42, 0.42, 4.4, 5.75, 0.08, 0.34, true);
  q.curve(() => { const m = STATUE; // child on the right, falling along the arch; two heads with wings on the left
    bones(q, m, [[[0.86, 5.08, 0.38], [1.0, 4.82, 0.4], 0.12, 0.12], [[1.0, 4.82, 0.4], [1.18, 4.6, 0.46], 0.09, 0.07], [[1.18, 4.6, 0.46], [1.4, 4.42, 0.36], 0.06, 0.04], [[0.98, 4.78, 0.36], [1.24, 4.74, 0.34], 0.08, 0.06], [[1.24, 4.74, 0.34], [1.38, 4.56, 0.3], 0.055, 0.035], [[0.82, 5.08, 0.42], [0.62, 5.0, 0.52], 0.05, 0.04], [[0.62, 5.0, 0.52], [0.54, 5.16, 0.54], 0.035, 0.03]]); q.ball(m, [0.88, 5.3, 0.42], [0.115, 0.13, 0.12], 8); for (let k = 0; k < 5; k++) { q.ball(m, [0.8 + k * 0.04, 5.4, 0.38], 0.05, 5); q.limb(m, [0.96, 5.02, 0.28], [1.24 + k * 0.03, 5.14 - k * 0.07, 0.24], 0.04, 0.015, 5); }
    for (const [x, y] of [[-0.5, 5.72], [-0.82, 5.9]]) { q.ball(m, [x, y, 0.42], [0.115, 0.13, 0.12], 8); for (let k = 0; k < 4; k++) q.ball(m, [x - 0.07 + k * 0.045, y + 0.1, 0.4], 0.045, 5); for (let k = 0; k < 4; k++) q.limb(m, [x - 0.08, y - 0.08, 0.36], [x - 0.36, y + 0.08 - k * 0.07, 0.3], 0.04, 0.018, 5); } });
};
/** Mary with her dead son under a canopy whose curtains two children hold open */
const pieta = (q: Part): void => {
  const m = STATUE, y = LEDGE + 0.42; for (const [w, a, b, d] of [[0.8, 0, 0.18, 0.4], [0.66, 0.18, 0.4, 0.34], [0.5, 0.4, 0.62, 0.3]]) { q.box(m, -w, w, y + a, y + b, 0, d, true); q.box(m, -w - 0.04, w + 0.04, y + b - 0.05, y + b, 0, d + 0.05, true); }
  q.box('#a19b8d', -0.4, 0.4, 6.3, 8.0, 0, 0.03, true); q.arc('#a19b8d', 0, 8.0, 0, 0.4, 0, 0.03, 0, Math.PI, 12); q.arc(T, 0, 8.0, 0.4, 0.5, 0, 0.1, 0, Math.PI, 12); for (const s of [-1, 1]) q.box(T, s * 0.45 - 0.05, s * 0.45 + 0.05, 6.4, 8.0, 0, 0.1, true);
  q.curve(() => {
    // rock, robe, her body and her head under the veil
    q.ball(m, [0, 6.42, 0.24], [0.5, 0.22, 0.26], 9); q.ball(m, [0.18, 6.52, 0.3], [0.3, 0.18, 0.2], 8); for (let k = 0; k < 8; k++) { const u = (k - 3.5) / 3.5; q.limb(m, [u * 0.18, 6.95, 0.38], [u * 0.36, 6.42, 0.42], 0.08, 0.075, 6); }
    bones(q, m, [[[0, 6.75, 0.22], [0, 7.15, 0.2], 0.24, 0.2], [[0, 7.15, 0.2], [-0.02, 7.36, 0.2], 0.17, 0.08], [[0.18, 7.2, 0.2], [0.34, 6.98, 0.32], 0.08, 0.06], [[0.34, 6.98, 0.32], [0.2, 6.92, 0.46], 0.05, 0.04]], 8); q.ball(m, [-0.03, 7.46, 0.24], [0.095, 0.125, 0.11], 8); q.ball(m, [-0.03, 7.49, 0.19], [0.14, 0.15, 0.13], 8); for (const s of [-1, 1]) q.limb(m, [s * 0.1 - 0.03, 7.44, 0.18], [s * 0.2, 7.12, 0.22], 0.06, 0.07, 6);
    // the body across her knees
    bones(q, m, [[[-0.28, 7.06, 0.44], [0.0, 6.92, 0.5], 0.13, 0.12], [[0.0, 6.92, 0.5], [0.18, 6.86, 0.5], 0.12, 0.12], [[0.18, 6.88, 0.5], [0.34, 6.96, 0.52], 0.09, 0.075], [[0.34, 6.96, 0.52], [0.42, 6.62, 0.52], 0.07, 0.05], [[0.42, 6.62, 0.52], [0.5, 6.42, 0.52], 0.045, 0.035], [[0.16, 6.82, 0.54], [0.26, 6.78, 0.6], 0.09, 0.07], [[0.26, 6.78, 0.6], [0.3, 6.44, 0.52], 0.07, 0.04], [[-0.18, 7.0, 0.54], [-0.02, 6.74, 0.6], 0.05, 0.04], [[-0.02, 6.74, 0.6], [0.04, 6.52, 0.58], 0.04, 0.03]], 8); q.ball(m, [-0.42, 7.14, 0.46], [0.11, 0.1, 0.105], 8); q.limb(m, [-0.44, 7.1, 0.44], [-0.54, 7.0, 0.42], 0.08, 0.04, 6); for (let k = 0; k < 5; k++) q.limb(m, [-0.2 + k * 0.1, 6.86, 0.56], [-0.16 + k * 0.09, 6.62 - chance(k) * 0.1, 0.54], 0.05, 0.04, 5);
    // curtains and the children that hold them
    for (const s of [-1, 1]) { for (let k = 0; k < 5; k++) { const x = s * (0.5 + k * 0.055); let u: V3 = [s * 0.3, 8.34, 0.24]; for (let j = 1; j <= 6; j++) { const t = j / 6, v: V3 = [x + s * 0.05 * Math.sin(t * 9 + k * 1.3), 8.34 - Math.min(0.5, t * 1.4) * 0.8 - t * (0.85 + (k % 2) * 0.16), 0.16 + 0.05 * Math.sin(j * 2 + k)]; q.limb(m, u, v, 0.05, 0.06, 5); u = v; } } const c = s * 0.62; bones(q, m, [[[c, 7.84, 0.26], [c + s * 0.03, 8.02, 0.28], 0.1, 0.09], [[c, 7.84, 0.28], [c - s * 0.12, 7.66, 0.36], 0.07, 0.05], [[c - s * 0.12, 7.66, 0.36], [c - s * 0.06, 7.48, 0.34], 0.045, 0.03], [[c - s * 0.04, 8.02, 0.28], [c - s * 0.22, 8.1, 0.32], 0.045, 0.03]], 6); q.ball(m, [c + s * 0.02, 8.18, 0.3], [0.09, 0.1, 0.095], 7); for (let k = 0; k < 4; k++) q.ball(m, [c - 0.06 + k * 0.04, 8.26, 0.28], 0.04, 5); }
  });
  // dome of the canopy, ribbed, and its cross
  q.lathe(m, [[0.42, 8.42], [0.46, 8.46], [0.46, 8.52], [0.4, 8.56], [0.38, 8.72], [0.3, 8.92], [0.16, 9.04], [0.05, 9.08]], 0, 0.1, 16); q.detail(0.05, () => { for (let k = 0; k <= 8; k++) { const a = (k / 8) * Math.PI, f = (r: number, v: number): V3 => [Math.cos(a) * r, v, 0.1 + Math.sin(a) * r]; q.limb(m, f(0.4, 8.56), f(0.38, 8.74), 0.025, 0.025, 4); q.limb(m, f(0.38, 8.74), f(0.29, 8.93), 0.025, 0.02, 4); q.limb(m, f(0.29, 8.93), f(0.08, 9.06), 0.02, 0.015, 4); q.limb(m, f(0.44, 8.46), f(0.45, 8.3 - (k % 2) * 0.06), 0.05, 0.035, 5); } }); q.ball(m, [0, 9.12, 0.1], 0.06, 7); q.box(m, -0.02, 0.02, 9.14, 9.34, 0.08, 0.12); q.box(m, -0.07, 0.07, 9.24, 9.28, 0.08, 0.12);
};
pieces.sgPortal = (p) => { const g = new Part(); portal(g); pieta(g); p.add(g, PORTAL, 0, 0); };

// ---------------------------------------------------------------- the narrow front on Wipplingerstraße
const C0 = 2.5, BLUE: Mat = 'sash#456487';
/** god of a river who leans on his jar, at the left of the arms; mirrored for the right */
const river = (q: Part, s: 1 | -1): void => {
  const m = STATUE, y = 5.68, P = (x: number, h: number, z: number): V3 => [s * x, y + h, z]; q.curve(() => {
    bones(q, m, [[P(-1.14, 0.2, 0.3), P(-1.08, 0.48, 0.28), 0.15, 0.17], [P(-1.08, 0.48, 0.28), P(-1.04, 0.62, 0.27), 0.17, 0.09], ...(s > 0 ? [[P(-1.16, 0.16, 0.36), P(-1.58, 0.42, 0.4), 0.12, 0.085], [P(-1.58, 0.42, 0.4), P(-1.7, 0.08, 0.4), 0.08, 0.05], [P(-1.2, 0.14, 0.42), P(-1.66, 0.12, 0.48), 0.12, 0.08], [P(-1.66, 0.12, 0.48), P(-2.02, 0.0, 0.46), 0.075, 0.045]] : [[P(-1.2, 0.16, 0.34), P(-1.56, 0.36, 0.38), 0.12, 0.085], [P(-1.56, 0.36, 0.38), P(-1.86, 0.06, 0.38), 0.08, 0.05], [P(-1.16, 0.14, 0.44), P(-1.36, 0.1, 0.62), 0.12, 0.09], [P(-1.36, 0.1, 0.62), P(-1.5, -0.38, 0.58), 0.08, 0.045]]) as Bone[], [P(-1.24, 0.56, 0.3), P(-1.28, 0.32, 0.4), 0.065, 0.055], [P(-1.28, 0.32, 0.4), P(-1.0, 0.3, 0.5), 0.05, 0.035], [P(-0.92, 0.56, 0.3), P(-0.8, 0.4, 0.42), 0.065, 0.05], [P(-0.8, 0.4, 0.42), P(-0.96, 0.32, 0.5), 0.045, 0.035]], 8); q.ball(m, P(-1.03, 0.76, 0.3), [0.1, 0.125, 0.115], 9); q.ball(m, P(-1.02, 0.67, 0.38), [0.06, 0.08, 0.05], 6); for (let k = 0; k < 8; k++) { const a = (k / 7) * Math.PI; q.ball(m, P(-1.03 + Math.cos(a) * 0.1, 0.8 + Math.sin(a) * 0.08, 0.28), 0.045, 5); }
    q.limb(m, P(-0.72, 0.16, 0.26), P(-0.9, 0.17, 0.46), 0.15, 0.12, 9); q.limb('#4b4944', P(-0.89, 0.17, 0.455), P(-0.9, 0.17, 0.47), 0.085, 0.085, 9); for (let k = 0; k < 5; k++) q.limb(m, P(-1.02 - k * 0.09, 0.22, 0.44), P(-0.94 - k * 0.12, 0.02, 0.5), 0.06, 0.05, 6);
  });
};
const wip = (q: Part): void => {
  // broken gable of two arches that end in the air, the arms between the two gods
  for (const s of [-1, 1]) { const cx = s * 1.3, cy = 5.66, n = 12; for (const [r0, r1, d] of [[1.0, 1.08, 0.24], [1.08, 1.16, 0.4], [1.16, 1.24, 0.5]]) { const f = (r: number, i: number): Pt => { const a = Math.PI * (0.36 + (0.64 * i) / n); return [cx - s * Math.cos(a) * r * -1 * -1, cy + Math.sin(a) * r * 0.92]; }; for (let i = 0; i < n; i++) q.prism(T, [f(r0, i), f(r0, i + 1), f(r1, i + 1), f(r1, i)], 0, d); } q.box(T, s < 0 ? -2.78 : 2.4, s < 0 ? -2.4 : 2.78, 5.62, 5.8, 0, 0.5, true); }
  const m = STATUE; q.box(T, -0.5, 0.5, 4.75, 6.3, 0, 0.16, true); shield(q, m, 0, 5.72, 0.4, 0.52, 0.34); swords(q, H, 0, 5.72, 0.4, 0.52, 0.34); crown(q, m, 0, 6.32, 0.46, 0.36, 0.28); for (const s of [-1, 1]) curl(q, m, s * 0.17, 5.02, 0.1, s, 0.1, 0.36); for (let k = 0; k < 5; k++) { const a = -Math.PI * (0.2 + k * 0.15); q.limb(m, [0, 5.05, 0.26], [Math.cos(a) * 0.17, 5.05 + Math.sin(a) * 0.24, 0.24], 0.03, 0.045, 5); } river(q, 1); river(q, -1);
  // over the first storey: a cartouche between two sweeping hoods
  const sweep = (y: number): void => { for (const s of [-1, 1]) { const f = (t: number): Pt => [s * (1.75 - t * 1.35), y + 0.5 * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2) ** 2 - (t > 0.8 ? (t - 0.8) * 0.9 : 0)]; for (let i = 0; i < 12; i++) { const [a, b] = [f(i / 12), f((i + 1) / 12)]; for (const [e, g, d] of [[0, 0.09, 0.2], [0.09, 0.2, 0.34]]) q.prism(H, [[a[0], a[1] + e], [b[0], b[1] + e], [b[0], b[1] + g], [a[0], a[1] + g]], 0, d); } q.box(H, s < 0 ? -1.95 : 1.62, s < 0 ? -1.62 : 1.95, y - 0.05, y + 0.2, 0, 0.36, true); curl(q, H, s * 0.4, y + 0.42, 0.14, -s, 0, 0.3); curl(q, H, s * 1.05, y + 0.1, 0.16, s, 0, 0.12); curl(q, H, s * 1.42, y - 0.12, 0.11, -s, 0, 0.1); for (let k = 0; k < 4; k++) sprig(q, H, s * (0.75 + k * 0.16), y - 0.15 + (k % 2) * 0.12, s > 0 ? -0.5 + k * 0.4 : Math.PI + 0.5 - k * 0.4, 0.24, 0.12, 0.02, 0.06); } };
  sweep(9.52); q.ball(STATUE, [0, 9.66, 0.1], [0.3, 0.36, 0.14], 12); for (const s of [-1, 1]) q.limb(H, [s * 0.3, 9.95, 0.1], [s * 0.36, 9.35, 0.1], 0.05, 0.05, 6); q.box(H, -1.6, 1.6, 9.24, 9.3, 0, 0.08, true);
  // over the second: two shells in a round
  for (const s of [-1, 1]) { const n = 10, f = (r: number, i: number): Pt => { const a = Math.PI * (0.16 + (0.84 * i) / n); return [s * (0.95 + Math.cos(a) * -r * -1 * (1)), 13.72 + Math.sin(a) * r * 0.62]; }; for (let i = 0; i < n; i++) for (const [r0, r1, d] of [[0.76, 0.84, 0.18], [0.84, 0.96, 0.32]]) q.prism(H, [f(r0, i), f(r0, i + 1), f(r1, i + 1), f(r1, i)], 0, d); for (let k = 0; k < 9; k++) { const a = Math.PI * (0.1 + (k * 0.8) / 8); q.limb(T, [s * 0.95, 13.74, 0.05], [s * 0.95 + Math.cos(a) * 0.68, 13.74 + Math.sin(a) * 0.42, 0.08], 0.03, 0.06, 5); } } q.box(H, -1.95, 1.95, 13.56, 13.7, 0, 0.3, true); q.box(H, -1.8, 1.8, 13.42, 13.56, 0, 0.16, true); q.ball(STATUE, [0, 14.02, 0.12], [0.26, 0.34, 0.15], 12); for (const s of [-1, 1]) { curl(q, H, s * 0.3, 14.3, 0.12, s, 0.02, 0.24); curl(q, H, s * 0.3, 13.82, 0.1, -s, 0.02, 0.22); }
  // three consoles with shells that carry the cornice
  for (const x of [-1.72, 0, 1.72]) { q.box(H, x - 0.24, x + 0.24, 17.28, 18.2, 0, 0.12, true); for (const [y, r, z] of [[17.95, 0.17, 0.26], [17.55, 0.12, 0.18]]) q.limb(H, [x - 0.2, y, z], [x + 0.2, y, z], r, r, 9); for (let k = -2; k <= 2; k++) q.limb(H, [x + k * 0.08, 17.95, 0.42], [x + k * 0.045, 17.5, 0.28], 0.04, 0.03, 5); q.box(H, x - 0.3, x + 0.3, 18.14, 18.24, 0, 0.52, true); }
};
pieces.sgFront = (p) => {
  // the shop in blue wood under a flat arch
  const [h, s0, s1] = [2.1, 3.15, 4.25], cap = (r: number, e: number, n = 14): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const t = -1 + (2 * i) / n; return [C0 + t * r, s0 + e + (s1 - s0) * Math.sqrt(Math.max(0, 1 - t * t))]; }), a = cap(h, 0), n = a.length - 1;
  p.wall(G, 0, L0, 0, LEDGE, [{ x: C0, w: h * 2, lo: 0, hi: s1 }], 0, 0.3); over(p, G, a, s1 + 0.01, -0.3, 0); p.courses(G, 0, L0, 0.5, LEDGE, 0, 0.045, 0.42, [{ x: C0, w: h * 2 + 0.5, lo: 0, hi: s1 + 0.55 }], 0, 0.035);
  { const b = cap(h + 0.24, 0.3); for (let i = 0; i < n; i++) p.prism(T, [a[i], a[i + 1], b[i + 1], b[i]], 0, 0.06 + (i % 2) * 0.012); for (const s of [-1, 1]) p.box(T, C0 + s * (h + 0.12) - 0.12, C0 + s * (h + 0.12) + 0.12, 0, s0, 0, 0.06, true); p.prism(T, [[C0 - 0.34, s1 - 0.02], [C0 + 0.34, s1 - 0.02], [C0 + 0.42, 4.85], [C0 - 0.42, 4.85]], 0, 0.16); }
  p.prism(BLUE, [...cap(h, 0)].reverse(), -0.2, -0.14); p.box(BLUE, C0 - h, C0 + h, s0 - 0.12, s0 + 0.04, -0.2, -0.04, true); for (const s of [-1, 1]) p.box(BLUE, C0 + s * (h - 0.05) - 0.05, C0 + s * (h - 0.05) + 0.05, 0, s0, -0.2, -0.05, true); p.shop('generic', C0 - h + 0.1, C0 - 0.62, 0.45, s0 - 0.12, -0.18, { frame: BLUE }); p.shop('generic', C0 + 0.52, C0 + h - 0.1, 0.45, s0 - 0.12, -0.18, { frame: BLUE }); p.box(BLUE, C0 - h, C0 - 0.62, 0, 0.45, -0.2, -0.08, true); p.box(BLUE, C0 + 0.52, C0 + h, 0, 0.45, -0.2, -0.08, true); p.shop('generic2', C0 - 0.62, C0 + 0.52, 0.03, s0 - 0.5, -0.3, { frame: BLUE, door: true }); p.box(BLUE, C0 - 0.66, C0 + 0.56, s0 - 0.52, s0 - 0.12, -0.3, -0.12, true); p.box('#8d8a83', C0 + h + 0.3, L0, 0, 0.5, 0, 0.07, true);
  // pairs of windows between flat strips
  const wins = [BEL, SECOND, THIRD].flatMap(([lo, hi]) => [-0.76, 0.76].map((d): Win => ({ x: C0 + d, w: 1.2, lo, hi }))); p.wall(W, 0, L0, LEDGE, TOP, wins, 0, 0.26); p.on([C0, 0], [C0 + 1, 0], (q) => { for (const y of [BEL, SECOND, THIRD]) { for (const d of [-0.76, 0.76]) sashes(q, d, 1.2, y); q.box(T, -0.16, 0.16, y[0], y[1], 0, 0.05, true); edge(q, 1.36, ...y, 0.2, 0.05); sill(q, 3.5, y[0], 0.2); } q.box(W, -1.5, 1.5, 10.35, 11.0, 0, 0.04, true); q.box(W, -1.5, 1.5, 14.5, 14.76, 0, 0.04, true); wip(q); });
  // red sheet metal at the end of the roof, two windows in it
  p.prism(RED, [[0.02, TOP], [L0 - 0.02, TOP], [0.72, 23.72], [0.02, 23.1]], -0.4, -0.12); for (const x of [1.75, 3.1]) { p.box(RED, x - 0.52, x + 0.52, TOP + 0.4, TOP + 1.85, -0.12, 0.02, true); p.pane({ x, w: 0.84, lo: TOP + 0.55, hi: TOP + 1.7 }, 0.04, PALE, 2, 1, 0.07, GLASS); } p.box(RED, 0.02, 4.0, 21.3, 21.42, -0.12, 0.1, true);
  for (let y = 5.72, k = 0; y < 17.4; y += 0.5, k++) p.box('#b5b0a5', 4.75, L0 - 0.02, y + 0.02, Math.min(17.45, y + 0.47), 0, 0.055, true);
};
/** ledges and the cornice round the corner and the bend */
pieces.sgLedges = (p) => {
  const path = [K0, K1, K2, K3].map((k) => seen(K1, K2, k)), LOW: Pt[] = [[0, LEDGE - 0.05], [0.07, LEDGE], [0.12, LEDGE + 0.1], [0.26, LEDGE + 0.17], [0.28, LEDGE + 0.3], [0, LEDGE + 0.4]]; p.run(path, LOW, H); p.run(path.slice(1), [[0, 10.2], [0.05, 10.22], [0.08, 10.34], [0, 10.38]], T);
  p.run(path, [[0, 17.1], [0.05, 17.12], [0.05, 17.22], [0, 17.26]], T); p.run(path, [[0, 17.95], [0.08, 18.0], [0.1, 18.14], [0.5, 18.24], [0.58, 18.3], [0.6, 18.5], [0.72, 18.62], [0.86, 18.86], [0.88, 19.0], [0, 19.12]], '#a19c91'); p.run(path, [[0.86, 18.94], [0.96, 18.94], [0.97, 19.08], [0.84, 19.1]], 'metal#7a4438');
  for (const [a, b, xs] of [[path[1], path[2], [...XL, ...XP]], [path[2], path[3], XR]] as const) p.on(a, b, (q) => { for (const x of xs) for (const s of [-1, 1]) { q.box(H, x + s * 0.62 - 0.1, x + s * 0.62 + 0.1, 17.55, 18.16, 0, 0.24, true); q.box(H, x + s * 0.62 - 0.13, x + s * 0.62 + 0.13, 18.12, 18.24, 0, 0.44, true); q.limb(H, [x + s * 0.62 - 0.1, 17.66, 0.2], [x + s * 0.62 + 0.1, 17.66, 0.2], 0.08, 0.08, 6); } });
};

export const fronts: FrontPlan[] = [{
  house: 'context-1861', photos: ['commons:Wien Schwertgasse 3.jpg', 'commons:Schwertgasse 3 IMG 6978.JPG', 'commons:Schwertgasse 3 IMG 6982.JPG', 'commons:Schwertgasse 3 IMG 6979 Fassadendetail.JPG'], shop: -1, open: true, top: TOP, wall: W, trim: T, sashes: PALE,
  lines: [{ edges: [11], at: [0.5] }, { edges: [12, 13, 14, 15], at: [0.5] }, { edges: [16], at: [0.5] }], rows: [NONE],
  members: [place(0, L0, []).put('sgFront'), place(1, L1, []).put('sgLeft'), place(1, L1, []).put('sgPortal'), place(1, L1, []).put('sgLedges'), place(2, L2, []).put('sgRight')],
}];

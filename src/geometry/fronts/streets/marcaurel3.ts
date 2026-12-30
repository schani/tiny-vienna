import earcut from 'earcut';
import type { FrontPlan, Pieces } from '../plan';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { GLASS } from './councilKit';
import { bluePlate } from './hohenstaufengassePieces';
import type { Pt } from './laneKit';
import { NONE, place } from './lineKit';
import { side } from './seitenstettenhof';
import { cross, go, home, ledge, unit } from './marcaurel5';
import { A1, ANT, AW, BANDS, diamonds, drop, fan, front, gable, giant, GREY, HALF, herm, JOINT, joints, LEAD, LOW, PALE, ridge, rings, ROUGH, strip5, tabs, tall, top, TRIM, UP, type V3, W3, W4, W5, W6, WALL, WHITE, win, ZINC, ZINCD } from './marcaurel3Parts';
import { hung, wide } from './wollzeileOdd';

/** Marc-Aurel-Straße 3 between Salvatorgasse and Sterngasse, five entries of the city model: two towers and eleven axes between them. See marcaurel3.photos.md. */
export const pieces: Pieces = {};
const S0: Pt = [165.29, -625.42], M9: Pt = [197.85, -648.26], T1: Pt = [197.31, -650.66], T9: Pt = [185.29, -657.57], SD = unit(S0, [172.82, -618.14]), MD = unit([175.25, -618.37], M9), TD = unit(T1, T9), C = cross(S0, SD, M9, MD);
const at = (p: Pt, q: Pt, d: Pt): number => (q[0] - p[0]) * d[0] + (q[1] - p[1]) * d[1], CUT = 0.72, SL = at(S0, C, SD) - CUT, ML = at(C, M9, MD), D = cross(M9, MD, T1, TD), TA = go(D, TD, CUT), TL = at(TA, T9, TD);
const SX = [2.12, 4.62, 7.12, 9.6], MX = Array.from({ length: 11 }, (_, i) => 7.55 + i * 2.49), TX = Array.from({ length: 6 }, (_, i) => 1.75 + i * ((TL - 3.3) / 5)), NEAR = 3.33, FAR = at(C, D, MD) - 3.33, J1 = 6.54, J2 = 18.6, J3 = 34.23, FW = 0.72;
/** heights of the straightened photograph into heights over the foot of a house that lies `s` higher than no. 1684 */
const tune = (q: Part, s: number): Part => { const { pos } = q; for (let i = 1; i < pos.length; i += 3) pos[i] = pos[i] * 1.0216 - 0.49 - s; return q; };
const SH = [0.56, 0, -0.49, -1.46];
type Falls = [number[], number[]];
const lay = (W: Part, p: Pt, d: Pt, x0: number, x1: number, falls: Falls, s: number, draw: (q: Part) => void): void => side(W, go(p, d, x0), go(p, d, x1), falls, (g) => { const q = new Part(); draw(q); g.add(tune(q, s), -x0, 0, 0); });

// ---------------------------------------------------------------- storeys over the shops
const arches = (xs: number[], w: number, lo: number, hi: number): Win[] => xs.map((x) => ({ x, w, lo, hi, arch: true }));
/** walls with their openings from x0 to x1; `three`: middle of the tower with its three narrow windows, `attic` what stands over the main ledge */
const walls = (g: Part, x0: number, x1: number, xs: number[], three: number | null, attic: 'windows' | 'blind' | 'none'): void => {
  const t = three === null ? [] : [-0.93, 0, 0.93].map((u) => three + u), c = three === null ? [] : [three]; for (const [k, y0, y1] of [[0, 5.7, 9.0], [1, 9.0, 12.7]]) g.wall(LOW, x0, x1, y0, y1, [...arches(xs, AW, A1.lo + k * UP, A1.hi + k * UP), ...arches(t, FW, A1.lo + k * UP, A1.hi + k * UP)].sort((a, b) => a.x - b.x), 0, 0.42);
  const w = (m: number, lo: number, hi: number, big: number): Win[] => [...xs.map((x) => ({ x, w: m, lo, hi })), ...c.map((x) => ({ x, w: big, lo, hi }))].sort((a, b) => a.x - b.x); g.wall(WALL, x0, x1, 12.7, 17.0, w(W3.w, W3.lo, W3.hi, 1.3), 0, 0.38); g.wall(WALL, x0, x1, 17.0, 20.6, w(W4.w, W4.lo, W4.hi, W4.w), 0, 0.38);
  if (attic === 'windows') g.wall(WALL, x0, x1, 20.6, 26.2, xs.flatMap((x) => [{ x, w: W5.w, lo: W5.lo, hi: W5.hi }, { x, w: W6.w, lo: W6.lo, hi: W6.hi }]), 0, 0.36); if (attic === 'blind') { g.wall('#cac6c0', x0, x1, 20.6, 25.05, arches(xs, 1.05, 21.05, 23.48), 0, 0.46); g.box(LEAD, x0, x1, 25.05, 25.1, -0.35, 0.05, true); }
};
const axis = (g: Part, x: number, seed: number, attic: 'windows' | 'blind'): void => {
  for (const k of [0, 1]) { win(g, x, A1.lo + k * UP, AW, A1.hi - A1.lo, -0.4, seed + k, { arch: true }); fan(g, x, AW, k * UP); g.box(LEAD, x - AW / 2, x + AW / 2, A1.lo + k * UP - 0.03, A1.lo + k * UP, -0.38, 0.03); for (const s of [-1, 1]) for (const y of [6.72, 7.02, 7.58]) g.box(JOINT, x + s * (AW / 2 + 0.11) - 0.11, x + s * (AW / 2 + 0.11) + 0.11, y + k * UP, y + k * UP + 0.018, -0.01, 0.003); }
  win(g, x, W3.lo, W3.w, W3.hi - W3.lo, -0.36, seed + 2); win(g, x, W4.lo, W4.w, W4.hi - W4.lo, -0.36, seed + 3, { cross: 0.58 }); frames(g, x, W3.w); gable(g, x, 0.9, false); rings(g, x, 1.2, 0.1); for (const s of [-1, 1]) tabs(g, x + s * 0.71);
  if (attic === 'windows') top(g, x, seed + 4); else { win(g, x, 21.05, 1.05, 2.43, -0.42, seed + 4, { arch: true, cross: 0.55 }); }
};
const frames = (g: Part, x: number, w: number): void => stamp(g, `m3 frame ${w}`, x, 0, 0, (q) => { const e = w / 2; for (const s of [-1, 1]) for (const [a, b, d] of [[0, 0.06, 0.025], [0.06, 0.12, 0.05]]) { const [u, v] = s < 0 ? [-e - b, -e - a] : [e + a, e + b]; q.box(TRIM, u, v, W3.lo, W3.hi, 0, d); q.box(TRIM, u, v, 17.52, W4.hi, 0, d * 0.7); } });
const bay = (g: Part, x: number, seed: number): void => { // the axis of a tower below the main ledge
  for (const k of [0, 1]) { for (const u of [-1, 0, 1]) { win(g, x + u * 0.93, A1.lo + k * UP, FW, A1.hi - A1.lo, -0.4, seed + k * 3 + u, { arch: true, one: true }); g.box(LEAD, x + u * 0.93 - FW / 2, x + u * 0.93 + FW / 2, A1.lo + k * UP - 0.03, A1.lo + k * UP, -0.38, 0.03); } for (const s of [-1, 1]) drop(g, x + s * 0.465, k * UP); half(g, x, k * UP); }
  win(g, x, W3.lo, 1.3, W3.hi - W3.lo, -0.36, seed + 7); win(g, x, W4.lo, W4.w, W4.hi - W4.lo, -0.36, seed + 8, { cross: 0.58 }); frames(g, x, 1.3); gable(g, x, 1.35, true); rings(g, x, 1.45, 0.1); for (const s of [-1, 1]) { herm(g, x + s * 0.94); tabs(g, x + s * 0.71); tabs(g, x + s * 1.0); }
};
/** outer halves of the fans of the three narrow windows with their scrolls */
const half = (g: Part, x: number, dy: number): void => stamp(g, 'm3 half', x, dy, 0, (q) => { for (const s of [-1, 1]) { const e = 0.93 + FW / 2, a: Pt[] = [[s * (e - 0.16), 7.9], [s * (e + 0.04), 7.62], [s * (e + 0.34), 8.0], [s * (e + 0.1), 8.48], [s * (e - 0.24), 8.48]]; q.prism(LOW, s > 0 ? a : [...a].reverse(), -0.05, 0.028); } });
const fields = (g: Part, list: Pt[]): void => { for (const [a, b] of list) for (const k of [0, 1]) for (const r of BANDS) ridge(g, a, b, r, k * UP); };
const posts = (g: Part, xs: number[]): void => { for (const x of xs) { tall(g, x); g.box(TRIM, x - 0.46, x + 0.46, 13.0, 13.6, 0.05, 0.17); } };

// ---------------------------------------------------------------- mouldings, along lines on the map
const LEDGES: Array<[Mat, Pt[]]> = [
  [TRIM, [[-0.2, 5.55], [0.03, 5.56], [0.05, 5.66], [0.12, 5.7], [0.14, 5.82], [-0.2, 5.86]]],
  [TRIM, [[-0.1, 8.76], [0.02, 8.78], [0.09, 8.83], [0.11, 8.9], [0.09, 8.97], [0.02, 9.02], [-0.1, 9.04]]],
  [TRIM, [[-0.2, 9.6], [0.04, 9.61], [0.06, 9.66], [0.12, 9.68], [0.13, 9.74], [-0.2, 9.77]]],
  [TRIM, [[-0.25, 12.4], [0.03, 12.42], [0.05, 12.5], [0.03, 12.52], [0.06, 12.58], [0.16, 12.68], [0.3, 12.76], [0.32, 12.84], [0.38, 12.88], [0.39, 12.95], [-0.25, 12.97]]], [LEAD, [[0.39, 12.95], [0.405, 12.955], [0.4, 12.975], [0.05, 13.03], [-0.1, 13.03], [-0.1, 12.95]]],
  [TRIM, [[-0.2, 12.98], [0.1, 12.98], [0.1, 13.58], [0.14, 13.6], [0.18, 13.66], [0.18, 13.71], [-0.2, 13.72]]],
  [TRIM, [[-0.2, 19.55], [0.05, 19.56], [0.05, 19.68], [0.08, 19.7], [0.08, 19.82], [0.14, 19.85], [0.14, 19.92], [0.04, 19.94], [0.04, 20.2], [0.1, 20.24], [0.12, 20.32], [0.2, 20.4], [0.36, 20.52], [0.48, 20.62], [0.5, 20.72], [0.56, 20.78], [0.58, 20.92], [-0.2, 20.93]]], [LEAD, [[0.58, 20.92], [0.6, 20.925], [0.59, 20.95], [0.0, 21.03], [-0.2, 21.03], [-0.2, 20.92]]],
];
const EAVES: Array<[Mat, Pt[]]> = [[TRIM, [[-0.2, 25.7], [0.04, 25.72], [0.05, 25.84], [0.02, 25.87], [0.02, 25.97], [0.1, 26.02], [0.24, 26.1], [0.34, 26.22], [0.36, 26.38], [-0.3, 26.4]]], [LEAD, [[0.36, 26.38], [0.38, 26.385], [0.37, 26.41], [-0.1, 26.46], [-0.3, 26.46], [-0.3, 26.38]]]];
const BENT: Pt[] = [[-0.1, 26.4], [-0.08, 27.0], [-0.13, 27.65], [-0.28, 28.3], [-0.52, 28.85], [-0.82, 29.28], [-1.15, 29.55]];
/** courses, joints and top storey of a corner cut off between two fronts, a: last metre of the first, b, c: the cut, d: first metre of the second */
const corner = (W: Part, a: Pt, b: Pt, c: Pt, d: Pt): void => {
  for (const [y0, y1] of BANDS) for (const k of [0, 1]) for (const i of [0, 1]) { const h = (y1 - y0) / 2, y = y0 + k * UP + i * h; ledge(W, [a, b, c, d], [[-0.02, y + 0.012], [0.085, y + 0.012 + (h - 0.024) * 0.4], [-0.02, y + h - 0.012]], ROUGH); }
  const l = Math.hypot(c[0] - b[0], c[1] - b[1]); W.on(b, c, (g) => { g.wall(LOW, 0, l, 3.9, 12.7, [], 0, 0.3); g.wall(WALL, 0, l, 12.7, 26.2, [], 0, 0.3); joints(g, 0, l); g.box(LOW, 0.06, l - 0.06, 9.12, 9.55, 0, 0.02); giant(g, 0.19, 0.36); giant(g, l - 0.19, 0.36); });
};
const along = (W: Part, path: Pt[]): void => { for (const [m, p] of LEDGES) ledge(W, path, p, m); };

// ---------------------------------------------------------------- roofs
const face = (W: Part, m: Mat, r: V3[]): void => { const t = earcut(r.flatMap(([x, , z]) => [x, z])); for (let i = 0; i < t.length; i += 3) W.up(m, r[t[i]], r[t[i + 1]], r[t[i + 2]]); };
/** bent zinc roof along a path with its standing seams */
const zinc = (W: Part, path: Pt[]): void => { W.curve(() => ledge(W, path, BENT, ZINC, [false, false])); for (let i = 0; i + 1 < path.length; i++) W.on(path[i], path[i + 1], (g, l) => { const n = Math.max(1, Math.round(l / 0.62)); for (let k = i ? 0 : 1; k <= n; k++) { const x = (k * l) / n, inner = path.length > 2 && ((i > 0 && k === 0) || (i + 2 < path.length && k === n)); if (!inner) for (let j = 0; j + 2 < BENT.length; j++) { const [p, q] = [BENT[j], BENT[j + 1]]; g.limb(ZINCD, [x, p[1], p[0] + 0.01], [x, q[1], q[0] + 0.01], 0.022, 0.022, 4); } } }); };
const dormer = (g: Part, x: number): void => stamp(g, 'm3 dormer', x, 0, 0, (q) => { q.box(ZINC, -0.44, 0.44, 26.4, 28.1, -1.3, -0.1, true); q.curve(() => { for (let k = 0; k < 8; k++) { const [a, b] = [(k * Math.PI) / 8, ((k + 1) * Math.PI) / 8], p = (t: number, z: number): V3 => [Math.cos(t) * 0.5, 28.08 + Math.sin(t) * 0.24, z]; q.quad(ZINC, p(a, 0.0), p(a, -1.5), p(b, -1.5), p(b, 0.0)); q.tri(ZINC, [0, 28.08, 0.0], p(a, 0.0), p(b, 0.0)); } }); q.box(ZINCD, -0.5, 0.5, 28.05, 28.1, -1.3, 0.0, true); win(q, 0, 26.75, 0.62, 1.25, -0.08, 5, { cross: 0.55, one: true }); q.box(WHITE, -0.31, 0.31, 27.42, 27.48, -0.08, -0.01); });
const ball = (W: Part, x: number, z: number, y: number, r: number, tip: number): void => { W.lathe(ZINCD, [[r * 1.1, y - r * 1.2], [r * 0.5, y - r * 0.8], [r * 0.9, y - r * 0.4], [r, y], [r * 0.8, y + r * 0.6], [r * 0.25, y + r * 1.0], [r * 0.18, y + r * 1.6]], x, z, 10); W.limb(ZINCD, [x, y + r, z], [x, tip, z], 0.035, 0.008, 5); };

// ---------------------------------------------------------------- ground floor
const SIGN = 'VON POLL IMMOBILIEN';
const board = (g: Part, a: number, b: number): void => { g.box(ANT, a, b, 4.38, 5.5, 0, 0.1, true); wide(g, 'sash#d3d3cf', SIGN, (a + b) / 2 + (b - a) * 0.13, 4.78, 0.36, (b - a) * 0.68, 0.102, 0.015); };
/** dark shop windows between two piers, `cut`: where they are parted */
const dark = (g: Part, a: number, b: number, cut: number[], floor: number, seed: number): void => { const e = [a, ...cut, b]; for (let i = 0; i + 1 < e.length; i++) g.shop('art', e[i] + 0.03, e[i + 1] - 0.03, floor, 3.72, -0.12, { frame: '#30353b', unit: [a, b], seed }); for (const u of e) g.box(ANT, u - 0.04, u + 0.04, floor - 0.05, 3.8, -0.16, -0.05, true); g.box(ANT, a, b, 3.7, 3.85, -0.16, -0.04, true); g.box(ANT, a, b, floor - 0.08, floor, -0.16, -0.04, true); };
const salvator = (g: Part): void => {
  walls(g, 0, SL, SX, null, 'windows'); SX.forEach((x, i) => axis(g, x, 11 + i * 9, 'windows')); posts(g, [3.37, 5.87, 8.36]); fields(g, [[0.03, SX[0] - 0.84], [SX[0] + 0.84, SX[1] - 0.84], [SX[1] + 0.84, SX[2] - 0.84], [SX[2] + 0.84, SX[3] - 0.84]]); joints(g, 0, 1.2); joints(g, 10.5, SL); diamonds(g, 0, SL); for (const x of [3.37, 5.87, 8.36]) strip5(g, x, 0.5); strip5(g, 0.4, 0.5); giant(g, SL - 0.32, 0.6);
  g.wall(GREY, 0, SL, 3.9, 5.7, [], 0, 0.3); g.wall(GREY, 0, 10.4, -3, 3.9, [{ x: 5.75, w: 9.4, lo: 1.16, hi: 3.85 }], 0, 0.2); dark(g, 1.05, 10.45, [3.1, 5.55, 7.2, 8.8], 1.2, 0.21); board(g, 1.5, 9.9); // cooling unit and small things
  g.box('sash#b9bab6', 0.55, 1.9, 4.2, 4.85, 0.12, 0.5, true); g.flat('sash#6b6e6d', 1.12, 1.72, 4.26, 4.8, 0.502); g.box('sash#c9cac6', 9.98, 10.2, 4.3, 4.62, 0, 0.12, true); bluePlate(g, 10.85, 4.62, 0.0, 'Salvatorgasse', undefined, 0.85);
};
const nearM = (g: Part): void => {
  walls(g, CUT, J1, [], NEAR, 'none'); bay(g, NEAR, 60); fields(g, [[NEAR + 1.62, MX[0] - 0.84]]); posts(g, [6.3]); joints(g, CUT, 1.85); joints(g, 4.85, 5.86); diamonds(g, CUT, J1); g.wall(WALL, CUT, 6.0, 20.6, 26.1, [], -0.02, 0.3); { const f = new Part(); front(f, 1); g.add(f, NEAR, 0, 0); } g.box(WALL, 5.6, NEAR + HALF, 20.6, 26.3, -3.2, -0.02, true); g.box(TRIM, 5.5, NEAR + HALF + 0.06, 25.9, 26.36, -3.2, -0.2, true); g.wall('#cac6c0', NEAR + HALF, J1, 20.6, 25.05, [], 0, 0.3); g.box(LEAD, NEAR + HALF, J1, 25.05, 25.1, -0.35, 0.05, true);
  g.wall(GREY, CUT, J1, 3.9, 5.7, [], 0, 0.3); g.wall(GREY, 1.87, J1, -3, 3.9, [{ x: 4.4, w: 4.4, lo: 1.15, hi: 3.85 }], 0, 0.2); dark(g, 2.2, J1 + 0.03, [4.55], 1.2, 0.6); board(g, 2.35, 8.0);
};
/** cut corner below the canopy with the door, and the canopy round it */
const below = (W: Part, s: Pt, m: Pt, a: Pt, b: Pt, ends: [Pt, Pt]): void => {
  const l = Math.hypot(m[0] - s[0], m[1] - s[1]); W.on(s, m, (g) => { const c = l * 0.52; g.wall(GREY, 0, l, -3, 3.92, [{ x: c, w: 1.12, lo: 1.1, hi: 3.45 }], 0, 0.3); g.pane({ x: c, w: 1.1, lo: 1.12, hi: 3.42 }, -0.25, ANT, 1, 1, 0.1, GLASS); g.box('sash#a9abac', c + 0.38, c + 0.42, 1.6, 2.9, -0.2, -0.14, true); g.box('sash#c9cac8', c - 0.2, c + 0.08, 2.6, 2.95, -0.245, -0.24, true); g.box('sash#d8d8d4', c + 0.7, c + 1.0, 2.35, 2.6, 0, 0.03, true); g.box(PALE, 0, l, -3, 1.1, -0.3, 0.02, true); g.box('#8f8b89', c - 0.7, c + 0.7, -3, 1.12, -0.3, 0.32, true); }); face(W, GREY, [[s[0], 3.9, s[1]], [a[0], 3.9, a[1]], [b[0], 3.9, b[1]], [m[0], 3.9, m[1]]]);
  ledge(W, [ends[0], a, b, ends[1]], [[-0.1, 3.88], [0.95, 3.84], [1.0, 3.84], [1.0, 4.06], [0.97, 4.1], [0.05, 4.16], [-0.1, 4.16]], ANT);
};
const middle = (g: Part, x0: number, x1: number, xs: number[], seed: number, mids: number[]): void => { walls(g, x0, x1, xs, null, 'blind'); xs.forEach((x, i) => axis(g, x, seed + i * 9, 'blind')); posts(g, mids); fields(g, xs.map((x, i): Pt => [x + 0.84, i + 1 < xs.length || x < 30 ? x + 2.49 - 0.84 : FAR - 1.62])); diamonds(g, x0, x1); };
/** row of low arches over the small shops with the joints that run into them */
const lowArches = (g: Part, xs: number[], a: number, b: number, lo: number, hi: number, y1: number, m: string): void => { const w = 1.15; g.wall(m, a, b, lo - 0.02, y1, xs.map((x) => ({ x, w, lo, hi, arch: true })), 0, 0.35); xs.forEach((x, i) => { win(g, x, lo, w, hi - lo, -0.33, i + 3, { arch: true, cross: 0.3 }); const sp = hi - w / 2; for (let k = 0; k < 6; k++) { const t = -1.1 + k * 0.44, r = w / 2 + 0.02, q = (y1 - 0.12 - sp) / Math.max(0.5, Math.cos(t)), u: Pt = [x + Math.sin(t) * r, sp + Math.cos(t) * r], v: Pt = [x + Math.sin(t) * Math.min(q, 1.05), Math.min(y1 - 0.1, sp + Math.cos(t) * Math.min(q, 1.05))]; g.limb(JOINT, [...u, -0.006], [...v, -0.006], 0.012, 0.012, 4); } }); const c = [a, ...xs.flatMap((x) => [x - 0.75, x + 0.75]), b]; for (let i = 0; i < c.length; i += 2) if (c[i + 1] - c[i] > 0.1) for (const y of [lo + 0.42, lo + 0.84, lo + 1.26]) if (y < y1 - 0.1) g.box(JOINT, c[i], c[i + 1], y, y + 0.02, -0.01, 0.003); };
const shopsOne = (g: Part): void => { // to the joint of the two houses
  middle(g, J1, J2, MX.slice(0, 5), 101, [0, 1, 2, 3, 4].map((i) => MX[i] + 1.245)); const f = 0.35;
  g.wall(GREY, J1, 11.4, 3.9, 5.7, [], 0, 0.3); g.wall(GREY, J1, 11.4, -3, 3.9, [{ x: 8.83, w: 4.56, lo: 1.15, hi: 3.85 }], 0, 0.2); dark(g, J1 - 0.02, 11.1, [8.35], 1.2, 0.6);
  // kiosk behind a yellow board
  const K = 12.55; g.wall(GREY, 11.4, 13.75, -3, 5.7, [{ x: K, w: 1.7, lo: -3, hi: 5.0 }], 0, 0.4); g.box('sash#4b4a49', K - 0.85, K + 0.85, 4.6, 5.0, -0.2, 0.2, true); for (let k = 0; k < 6; k++) g.box('sash#353535', K - 0.85, K + 0.85, 4.63 + k * 0.06, 4.65 + k * 0.06, 0.2, 0.205); g.box('sash#4b4a49', K - 0.85, K + 0.85, 2.5, 2.95, -0.25, 0.05, true); const Y: Mat = 'sash#e3c421'; g.box(Y, K - 0.88, K + 0.88, 2.95, 4.6, 0, 0.26, true); for (let k = 0; k < 5; k++) { g.box('sash#3f8fc4', K - 0.72 + k * 0.29, K - 0.46 + k * 0.29, 4.0 + (k % 2) * 0.05, 4.42 + (k % 2) * 0.05, 0.26, 0.268, true); } wide(g, Y, 'CAMEL', K, 4.1, 0.24, 1.32, 0.269, 0.004); wide(g, 'sash#25323c', 'TRAFIK', K - 0.12, 3.42, 0.24, 1.05, 0.262, 0.004); g.text('sash#3f7fae', 'LOTTO TOTO', K - 0.12, 3.18, 0.1, 0.262, 0); g.shop('tobacco', K - 0.6, K + 0.6, f + 0.15, 2.5, -0.35, { frame: '#3a3836', unit: [K - 0.6, K + 0.6], door: true, seed: 0.3 }); for (const s of [-1, 1]) { g.box(Y, K + s * 0.72 - 0.13, K + s * 0.72 + 0.13, f + 0.1, 2.5, -0.35, -0.02, true); for (let k = 0; k < 4; k++) g.box(['sash#d9d7cf', 'sash#b0382f', 'sash#d9d7cf', 'sash#3f6fa0'][k], K + s * 0.72 - 0.1, K + s * 0.72 + 0.1, 0.75 + k * 0.42, 1.05 + k * 0.42, -0.02, -0.014, true); }
  // pale part with two arches and the tailor
  lowArches(g, [MX[3], MX[4]], 13.75, J2, 3.32, 4.42, 5.35, PALE); g.box(PALE, 13.75, J2, 5.35, 5.7, -0.3, 0, true); hung(g, PALE, [[0, 0], [0.05, 0.02], [0.07, 0.08], [0, 0.1]], 13.75, J2, 5.2); g.wall(PALE, 13.75, J2, -3, 3.3, [{ x: 14.72, w: 1.5, lo: -3, hi: 2.72 }, { x: 16.75, w: 1.95, lo: -3, hi: 2.72 }], 0, 0.3); g.box('sash#2b2c2e', 13.95, 17.75, 2.74, 3.24, 0, 0.09, true); wide(g, 'sash#cfcdc6', 'ÄNDERUNGSSCHNEIDEREI', 15.85, 2.86, 0.25, 3.45, 0.092, 0.006); for (const [x, w, s] of [[14.72, 1.5, 0.2], [16.75, 1.95, 0.7]]) g.shop('fashion', x - w / 2, x + w / 2, f + 0.1, 2.7, -0.26, { frame: '#3b3e41', unit: [x - w / 2, x + w / 2], door: true, seed: s }); wide(g, 'sash#cdb26a', 'OO', 17.15, 1.9, 0.26, 0.5, -0.24, 0.006);
  g.box('sash#dfe0de', J2 - 0.2, J2, 2.68, 3.35, 0, 0.1, true); g.box('sash#c9c6bf', 14.3, 15.65, 3.32, 3.6, 0.02, 0.4, true); wide(g, 'sash#8c2f2a', 'AUTOMAT', 14.97, 3.38, 0.16, 1.1, 0.402, 0.004);
  // round sign of the tobacconist, across the pavement
  const t = new Part(); t.limb('metal#2b2c2e', [0, 4.25, 0], [0.35, 4.25, 0], 0.025, 0.025, 5); for (const s of [-1, 1]) { const q = new Part(); q.arc('sash#9c2a28', 0, 0, 0.17, 0.44, 0, 0.05, 0, Math.PI * 2, 24); q.arc('sash#e4e2dc', 0, 0, 0.44, 0.47, 0, 0.05, 0, Math.PI * 2, 24); q.arc('sash#e4e2dc', 0, 0, 0.15, 0.17, 0, 0.055, 0, Math.PI * 2, 18); q.arc('sash#2a2a2a', 0, 0, 0, 0.15, 0, 0.03, 0, Math.PI * 2, 18); const b = new Part(); b.box('sash#dad8d0', -0.72, 0.72, -0.09, 0.09, 0.05, 0.075, true); q.add(b, 0, 0, 0); q.text('sash#e4e2dc', 'TABAK', 0, 0.25, 0.11, 0.052, 0, 5.6); q.text('sash#e4e2dc', 'TRAFIK', 0, -0.36, 0.11, 0.052, 0, 5.6); t.add(q, 0.85, 4.25, 0, s > 0 ? 0 : Math.PI); } g.add(t, 14.0, 0, 0.02, -Math.PI / 2);
};
const shopsTwo = (g: Part): void => {
  const xs = MX.slice(5), f = -0.25; middle(g, J2, J3, xs, 151, xs.map((x) => x + 1.245)); lowArches(g, MX.slice(6), J2, 33.75, 3.38, 4.42, 5.35, PALE); g.box(PALE, J2, 33.75, 5.35, 5.7, -0.3, 0, true); hung(g, PALE, [[0, 0], [0.05, 0.02], [0.07, 0.08], [0, 0.1]], J2, 33.75, 5.2);
  const S = '#a59f97', doors: Win[] = [{ x: 19.7, w: 1.2, lo: -4, hi: 2.6 }, { x: 23.4, w: 3.8, lo: -4, hi: 2.35 }, { x: 27.1, w: 1.4, lo: 0.35, hi: 2.35 }, { x: 29.55, w: 1.4, lo: 0.35, hi: 2.35 }, { x: 31.95, w: 1.4, lo: 0.35, hi: 2.35 }]; g.wall(S, J2, 33.75, -4, 3.38, doors, 0.02, 0.3); g.box(TRIM, 25.6, 33.7, 3.1, 3.3, 0, 0.12, true);
  g.box('sash#dfe0de', J2, 21.3, 2.68, 3.35, 0, 0.1, true); { const m = new Part(), K: Mat = 'sash#2c2d2f'; m.box(K, -0.2, 0.2, 0, 0.05, 0, 0.004); m.box(K, -0.16, 0.13, 0.17, 0.24, 0, 0.004); m.box(K, 0.07, 0.13, 0.05, 0.2, 0, 0.004); m.box(K, -0.15, -0.12, 0.07, 0.19, 0, 0.004); g.add(m, 19.75, 2.98, 0.102); g.box(K, 19.1, 20.7, 2.86, 2.866, 0.1, 0.104); for (let k = 0; k < 6; k++) g.limb(K, [19.2 + k * 0.24, 2.84, 0.102], [19.32 + k * 0.24, 2.93, 0.102], 0.006, 0.006, 4); } g.box('sash#7e7a75', 19.12, 20.28, f, 2.58, -0.28, -0.24, true); g.pane({ x: 19.7, w: 0.8, lo: 0.9, hi: 2.4 }, -0.24, 'sash#5d5a56', 1, 1, 0.07, GLASS);
  const J: Mat = 'sash#222a26'; g.box(J, 21.35, 25.45, 2.35, 3.3, 0, 0.14, true); g.box(J, 21.3, 25.5, 3.26, 3.36, 0, 0.24, true); wide(g, 'sash#4d5650', 'JUWELIER', 23.4, 2.6, 0.42, 3.0, 0.142, 0.02); for (const x of [21.5, 23.45, 25.3]) g.box(J, x - 0.08, x + 0.08, -4, 2.35, -0.2, 0.08, true); g.shop('jewelry', 21.6, 23.35, f + 0.35, 2.33, -0.14, { frame: '#222a26', unit: [21.6, 25.2], seed: 0.4 }); g.box(J, 21.5, 23.45, -4, f + 0.35, -0.2, 0.04, true); g.box('sash#a5602c', 23.55, 25.2, f + 0.1, 2.33, -0.2, -0.15, true); g.pane({ x: 24.1, w: 0.95, lo: f + 0.1, hi: 2.33 }, -0.14, J, 1, 1, 0.07, GLASS);
  for (const x of [27.1, 29.55, 31.95]) { g.shop('fashion', x - 0.7, x + 0.7, 0.38, 2.33, -0.24, { frame: '#7f7b74', unit: [26.4, 32.7], seed: 0.5 }); g.box('#8f8a83', x - 0.76, x + 0.76, 0.28, 0.37, -0.25, 0.08, true); } g.box('sash#6d655c', 28.3, 30.8, 2.55, 2.98, 0, 0.12, true); g.box('sash#8b8379', 28.4, 30.7, 2.6, 2.93, 0.12, 0.125, true); g.wall(GREY, 33.75, J3, -4, 5.7, [], 0, 0.3); g.box(GREY, 33.8, J3, -4, 5.1, -0.1, 0.12, true); g.box(TRIM, 33.75, J3, 5.1, 5.18, 0, 0.17, true);
};
const PLASTER = '#a8a49f';
const farM = (g: Part): void => {
  walls(g, J3, ML, [], FAR, 'none'); bay(g, FAR, 260); joints(g, J3 + 0.05, FAR - 1.5); joints(g, FAR + 1.5, ML); diamonds(g, J3, ML); g.wall(WALL, J3 - 0.05, ML, 20.6, 26.1, [], -0.02, 0.3); { const f = new Part(); front(f, -1); g.add(f, FAR, 0, 0); } g.box(WALL, FAR - HALF, J3 + 0.3, 20.6, 26.3, -3.2, -0.02, true); g.box(TRIM, FAR - HALF - 0.06, J3 + 0.4, 25.9, 26.36, -3.2, -0.2, true);
  const x = 35.95, V: Mat = 'sash#3d3560'; g.wall(GREY, J3, ML, 5.1, 5.7, [], 0, 0.3); g.wall(PLASTER, J3, ML, -5, 5.1, [{ x, w: 2.3, lo: -0.25, hi: 3.95 }], 0.12, 0.3); g.box(PLASTER, J3, 37.2, 5.1, 5.16, -0.2, 0.18, true); g.shop('fashion', x - 1.13, x + 1.13, -0.2, 1.9, -0.14, { frame: '#3d3560', unit: [x - 1.13, x + 1.13], seed: 0.8 }); g.box(V, x - 1.2, x + 1.35, 1.95, 2.55, -0.1, 0.3, true); g.pane({ x: x + 0.12, w: 1.9, lo: 2.6, hi: 3.9 }, -0.12, 'sash#6f7276', 1, 1, 0.07, GLASS); g.box(V, x - 1.15, x - 0.83, 2.55, 3.95, -0.14, 0.1, true); g.box('#8f8b89', x - 1.2, x + 1.2, -0.33, -0.24, -0.1, 0.2, true);
};
const stern = (g: Part): void => {
  walls(g, 0, TL, TX, null, 'windows'); const p = TX[1] - TX[0], m = TX.slice(0, 5).map((x) => x + p / 2); TX.forEach((x, i) => axis(g, x, 311 + i * 9, 'windows')); posts(g, m); fields(g, [...TX.slice(0, 5).map((x): Pt => [x + 0.8, x + p - 0.8]), [TX[5] + 0.8, TL - 0.03]]); joints(g, 0, 0.75); joints(g, TL - 0.7, TL); diamonds(g, 0, TL); for (const x of m) strip5(g, x, 0.42); strip5(g, TL - 0.4, 0.5); giant(g, 0.32, 0.6);
  // pale plaster with six dark arches and four high openings
  const d: Win[] = [{ x: 2.0, w: 1.0, lo: -0.4, hi: 2.35 }, { x: 4.2, w: 1.5, lo: -5, hi: 2.35 }, { x: 6.5, w: 1.5, lo: -5, hi: 2.35 }, { x: 8.8, w: 1.5, lo: -5, hi: 2.35 }, { x: 11.6, w: 1.3, lo: -0.4, hi: 2.35 }]; g.wall(PLASTER, 0, TL, -5, 5.7, [...d, ...TX.map((x) => ({ x, w: 0.95, lo: 3.42, hi: 5.0, arch: true }))], 0.08, 0.34); TX.forEach((x, i) => win(g, x, 3.42, 0.95, 1.58, -0.26, 400 + i, { arch: true })); d.forEach(({ x, w, lo }, i) => { g.shop('fashion', x - w / 2, x + w / 2, lo < -1 ? -0.95 : lo, 2.33, -0.24, { frame: '#2c2f3a', unit: [x - w / 2, x + w / 2], door: lo < -1 && i === 2, seed: 0.2 + i * 0.15 }); if (lo > -1) g.box('#8f8b89', x - w / 2 - 0.04, x + w / 2 + 0.04, lo - 0.08, lo, -0.2, 0.13, true); });
  g.box('sash#c9cac9', 3.0, 9.2, 2.5, 3.32, 0.05, 0.16, true); { const t = new Part(); t.text('sash#1f1f21', 'funky', 0, 0, 0.42, 0, 0.01, 6.4, true); g.add(t, 6.1, 2.76, 0.162, 0); }
  bluePlate(g, 0.62, 3.0, 0.132, 'Sterngasse', undefined, 0.8);
};

// ---------------------------------------------------------------- the four houses
const Sc = go(S0, SD, SL), Mc = go(C, MD, CUT), Me = go(C, MD, ML);
pieces.marcaurel3 = (p) => {
  const W = new Part(), A = new Part(), sG: Falls = [[0.03, 0.03, 0.02, 0, -0.02, -0.04, -0.07], [0.04, 0.04, 0.03, 0.02, 0, -0.02, -0.06]], mG: Falls = [[-0.1, -0.13, -0.18, -0.28], [-0.1, -0.17, -0.25, -0.35]];
  lay(W, S0, SD, 0, SL, sG, SH[0], salvator); lay(W, C, MD, CUT, J1, mG, SH[0], nearM);
  corner(A, go(S0, SD, SX[3] + 0.84), Sc, Mc, go(C, MD, NEAR - 1.62)); along(A, [S0, Sc, Mc, go(C, MD, J1)]); for (const [m, l] of EAVES) ledge(A, [S0, Sc, Mc, go(C, MD, CUT + 0.4)], l, m); below(A, go(S0, SD, 10.4), go(C, MD, 1.87), Sc, Mc, [S0, go(C, MD, J1 + 4.9)]);
  zinc(A, [S0, Sc, Mc, go(C, MD, NEAR + HALF - 0.05)]); A.on(S0, Sc, (g) => { for (const x of [SX[0] + 0.15, SX[2]]) dormer(g, x); }); A.on(go(C, MD, 0), go(C, MD, J1), (g) => dormer(g, NEAR - 0.6));
  { const R0: V3 = [167.52, 32.3, -627.93], R1: V3 = [173.0, 32.3, -622.4], Y = 29.55, d = -1.15, i = (q: Pt, y = Y): V3 => [q[0], y, q[1]], s0 = go(S0, SD, 0, d), s1 = go(S0, SD, SL - 0.5, d), m0 = go(C, MD, CUT + 0.5, d), m1 = go(C, MD, NEAR + HALF, d); face(A, ZINCD, [i(s0), i(s1), R1, R0]); face(A, ZINCD, [i(s1), i(m0), R1]); face(A, ZINCD, [i(m0), i(m1), [177.4, 28.5, -622.5], R1]); face(A, 'tile#6d625c', [R0, R1, [177.4, 28.5, -622.5], [169.44, 28.5, -630.09]]); const c = go(go(S0, SD, SL - 0.55, -1.35), MD, 0.1); ball(A, c[0], c[1], 29.95, 0.3, 31.6); }
  W.add(tune(A, SH[0]), 0, 0, 0); home(p, W, S0, [172.82, -618.14]);
};
const MG: Falls = [[0.28, 0.21, 0.11, -0.02, -0.12, -0.13, -0.15, -0.18, -0.24], [0.22, 0.15, 0.07, -0.04, -0.12, -0.13, -0.18, -0.23, -0.29]];
pieces.marcaurel3Middle = (p) => { const W = new Part(), A = new Part(); lay(W, C, MD, J1, J2, MG, SH[1], shopsOne); along(A, [go(C, MD, J1), go(C, MD, J2)]); W.add(tune(A, SH[1]), 0, 0, 0); home(p, W, [178.06, -622.1], [185.27, -631.77]); };
pieces.marcaurel3Second = (p) => { const W = new Part(), A = new Part(); lay(W, C, MD, J2, J3, [[0.25, 0.12, -0.02, -0.16, -0.21, -0.25, -0.29, -0.33, -0.42, -0.51, -0.6], [0.2, 0.12, -0.02, -0.17, -0.21, -0.24, -0.29, -0.36, -0.44, -0.54, -0.63]], SH[2], shopsTwo); along(A, [go(C, MD, J2), go(C, MD, J3)]); W.add(tune(A, SH[2]), 0, 0, 0); home(p, W, [185.27, -631.77], [194.74, -644.18]); };
pieces.marcaurel3Far = (p) => {
  const W = new Part(), A = new Part(); lay(W, C, MD, J3, ML, [[0.36, 0.3, 0.23, 0.14], [0.4, 0.3, 0.21, 0.13]], SH[3], farM); lay(W, TA, TD, 0, TL, [[0, -0.02, -0.04, -0.05, -0.06, -0.1, -0.14, -0.18, -0.19, -0.2], [-0.09, -0.12, -0.14, -0.16, -0.18, -0.2, -0.22, -0.23, -0.24, -0.25]], SH[3], stern);
  const Te = go(TA, TD, TL); corner(A, go(C, MD, FAR + 1.62), Me, TA, go(TA, TD, TX[0] - 0.8)); along(A, [go(C, MD, J3), Me, TA, Te]); for (const [m, l] of EAVES) ledge(A, [go(C, MD, ML - 0.4), Me, TA, Te], l, m); { const l = Math.hypot(TA[0] - Me[0], TA[1] - Me[1]); A.on(Me, TA, (g) => { g.wall(PLASTER, 0, l, -5, 5.7, [], 0.1, 0.3); }); ledge(A, [go(C, MD, 37.16), Me, TA, go(TA, TD, 1.22)], [[-0.2, -5], [0.13, -5], [0.13, 5.52], [-0.2, 5.55]], PLASTER); }
  zinc(A, [go(C, MD, FAR - HALF + 0.05), Me, TA, Te]); A.on(TA, Te, (g) => { for (const x of [TX[1], TX[3], TX[5]]) dormer(g, x); }); A.on(go(C, MD, J3), Me, (g) => dormer(g, FAR - J3 + 0.6));
  { const Y = 29.55, d = -1.15, i = (q: Pt): V3 => [q[0], Y, q[1]], a = go(C, MD, FAR - HALF, d), b = go(C, MD, ML - 0.5, d), c = go(TA, TD, 0.5, d), e = go(TA, TD, TL, d), R0: V3 = [193.9, 32.1, -648.69], R1: V3 = [185.29, 32.1, -653.93], back: V3[] = [[193.68, 28.9, -645.27], [185.28, 28.9, -650.38]]; face(A, ZINCD, [i(a), i(b), R0]); face(A, ZINCD, [i(b), i(c), R0]); face(A, ZINCD, [i(c), i(e), R1, R0]); face(A, 'tile#6d625c', [R0, R1, back[1], back[0]]); face(A, ZINCD, [back[0], i(a), R0]); { const q = back[0], rim = [[-0.3, 20], [-0.3, 26.35], ...BENT].map(([o, y]): V3 => { const t = go(C, MD, FAR - HALF + 0.04, o); return [t[0], y, t[1]]; }), f: V3 = [q[0], 20, q[2]]; rim.push(q); for (let k = 0; k + 1 < rim.length; k++) { A.tri(WALL, f, rim[k], rim[k + 1]); A.tri(WALL, f, rim[k + 1], rim[k]); } } const [x, z] = [194.6, -649.0]; A.lathe(ZINC, [[1.42, 29.6], [1.42, 30.86], [1.5, 30.9], [1.45, 31.5], [1.5, 31.55], [1.1, 31.75], [0.6, 32.15], [0.36, 32.75], [0.36, 32.9]], x, z, 8); ball(A, x, z, 33.35, 0.3, 35.0); }
  W.add(tune(A, SH[3]), 0, 0, 0); home(p, W, [195.58, -645.28], M9);
};
/** slice of 1.4 metres behind the far tower that the city model counts as a house of its own: its front belongs to the tower, here is only the gutter behind the attic wall */
pieces.marcaurel3Slice = (p) => { const W = new Part(); W.on([194.74, -644.18], [195.58, -645.28], (g, l) => g.box(LEAD, 0, l, 25.9, 26.02, -0.6, -0.35, true)); home(p, W, [194.74, -644.18], [195.58, -645.28]); };
const photos = ['commons:Miethaus Marc-Aurel-Straße 3, Vienna.jpg', 'commons:Wien 01 Sterngasse c.jpg'], base = { photos, shop: -1, open: true, wall: WALL, trim: TRIM, sashes: 'sash#3f3331', rows: [NONE] };
const lines = (E: number[]): FrontPlan['lines'] => E.map((e) => ({ edges: [e], at: [0.5] }));
export const fronts: FrontPlan[] = [
  { ...base, house: 'context-1682', top: 26.2, clear: 1.4, bare: [1, 2, 3, 4, 5], lines: lines([1, 2, 3, 4, 5]), members: [place(0, 10.47, []).put('marcaurel3')] },
  { ...base, house: 'context-1684', top: 25.1, bare: [6], lines: lines([6]), members: [place(0, 12.06, []).put('marcaurel3Middle')] },
  { ...base, house: 'context-2583', top: 25.6, bare: [2], lines: lines([2]), members: [place(0, 15.61, []).put('marcaurel3Second')] },
  { ...base, house: 'context-2730', top: 26.2, bare: [0, 4], lines: lines([4, 0]), members: [place(0, 1.38, []).put('marcaurel3Slice')] },
  { ...base, house: 'context-2729', top: 27.5, clear: 1.4, bare: [1, 2, 3, 4, 5, 6], lines: lines([2, 3, 4, 5, 6, 1]), members: [place(0, 3.75, []).put('marcaurel3Far')] },
];

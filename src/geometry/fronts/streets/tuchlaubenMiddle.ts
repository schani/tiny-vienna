import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { festoon, leaf, mask, palmette, rosette, shape, stroke } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { curl, type Draw, IRON, type Pt } from './laneKit';
import { coping, flatArch } from './lugeckPieces';

/** Things that only the houses in the middle of Tuchlauben have, 18 to 23. They stand on the plane z = 0 of their front, x in metres from its left end. */

// ---------------------------------------------------------------- 23, the narrow house with the bell gable
/** fields of another colour let into the plaster, their corners cut in; `cut` 0: square corners. [middle, width, foot, head] */
export const fields = (list: Array<[number, number, number, number]>, m: Mat, edge: Mat, cut = 0): Draw => (p) => { for (const [x, w, a, b] of list) {
  const k = w / 2, c = cut, o: Pt[] = c ? [[-k + c, a], [k - c, a], [k - c, a + c], [k, a + c], [k, b - c], [k - c, b - c], [k - c, b], [-k + c, b], [-k + c, b - c], [-k, b - c], [-k, a + c], [-k + c, a + c]] : [[-k, a], [k, a], [k, b], [-k, b]], q = new Part();
  shape(q, m, o, 0.008); q.detail(0.04, () => o.forEach((s, i) => { const e = o[(i + 1) % o.length]; q.limb(edge, [s[0], s[1], 0.008], [e[0], e[1], 0.008], 0.022, 0.022, 4); })); p.add(q, x, 0, 0);
} };
/** gable in the shape of a bell: its outline from left to right, a small window with ears in it */
export const bellGable = (pts: Pt[], y: number, wall: Mat, m: Mat, cap: Mat, sash: Mat, win: [number, number, number, number]): Draw => (p) => {
  const [x, w, lo, hi] = win; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]]; p.quad(wall, [a[0], y, 0.05], [b[0], y, 0.05], [b[0], b[1], 0.05], [a[0], a[1], 0.05]); p.quad(wall, [b[0], y, -0.32], [a[0], y, -0.32], [a[0], a[1], -0.32], [b[0], b[1], -0.32]); }
  const [s, e] = [pts[0], pts[pts.length - 1]]; p.quad(wall, [s[0], y, -0.32], [s[0], y, 0.05], [s[0], s[1], 0.05], [s[0], s[1], -0.32]); p.quad(wall, [e[0], y, 0.05], [e[0], y, -0.32], [e[0], e[1], -0.32], [e[0], e[1], 0.05]);
  coping(p, m, pts, 0.13, 0.05, 0.15, -0.14); coping(p, m, pts, 0.1, -0.36, 0.26, -0.02); coping(p, cap, pts, 0.03, -0.4, 0.31, 0.08);
  p.box(m, x - w / 2 - 0.16, x + w / 2 + 0.16, lo - 0.1, hi + 0.16, 0.05, 0.1); p.box(m, x - w / 2 - 0.26, x + w / 2 + 0.26, lo - 0.14, lo - 0.02, 0.05, 0.26, true); p.pane({ x, w, lo, hi }, 0.105, sash, 2, 2, 0.06); p.box(m, x - w / 2 - 0.06, x + w / 2 + 0.06, hi, hi + 0.08, 0.1, 0.17, true);
};

// ---------------------------------------------------------------- 19, the baroque house with the Madonna
/** ledge of a storey that swings up over each window, wedges and drops under every crest: from, to, foot, [middle, half width] of the crests */
export const crestLedge = (a: number, b: number, y: number, list: Pt[], m: Mat, cap: Mat): Draw => (p) => {
  const UP: Pt[] = [[-1, 0], [-0.72, 0.03], [-0.58, 0.1], [-0.5, 0.26], [-0.26, 0.31], [-0.1, 0.44], [0, 0.48], [0.1, 0.44], [0.26, 0.31], [0.5, 0.26], [0.58, 0.1], [0.72, 0.03], [1, 0]];
  const pts: Pt[] = [[a, y], ...list.flatMap(([x, k]) => UP.map(([u, v]): Pt => [x + u * k, y + v])), [b, y]];
  coping(p, m, pts, 0.09, 0, 0.13); coping(p, m, pts, 0.1, 0, 0.24, 0.08); coping(p, cap, pts, 0.025, 0, 0.28, 0.18);
  for (const [x, k] of list) wedgeFan(p, m, x, y - 0.12, k * 0.5);
};
/** three fluted wedges side by side with a small shell on them */
const wedgeFan = (p: Part, m: Mat, x: number, y: number, k: number): void => stamp(p, `tu fan ${m}${k.toFixed(2)}`, x, y, 0, (q) => {
  for (const s of [-1, 0, 1]) { const c = s * k * 0.66, w = k * 0.24; q.prism(m, [[c - w * 0.75, 0], [c + w * 0.75, 0], [c + w + s * 0.05, 0.34 - Math.abs(s) * 0.07], [c - w + s * 0.05, 0.34 - Math.abs(s) * 0.07]], 0, 0.1); q.detail(0.04, () => { for (const u of [-0.5, 0, 0.5]) q.limb(m, [c + u * w, 0.03, 0.1], [c + u * w * 1.3 + s * 0.04, 0.27, 0.1], 0.016, 0.02, 4); }); }
});
/** oval picture of the Virgin with the child on a gold ground, in a frame of stone with a shell on top and scrolls below; the ledge of the hood swings over it: half width of the hood */
export const madonnaOval = (half: number, m: Mat, cap: Mat, stone: Mat): Draw => (p, { x0: x, y }) => {
  const q = new Part(), n = 28, rx = 0.42, ry = 0.56, cy = 0.42, o: Pt[] = Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; }), arc = Array.from({ length: 13 }, (_, i): Pt => { const a = Math.PI * (1 - i / 12); return [Math.cos(a) * 0.66, cy + 0.1 + Math.sin(a) * 0.74]; });
  const pts: Pt[] = [[-half, 0], [-half * 0.86, 0.02], [-half * 0.76, 0.16], [-half * 0.62, 0.32], [-half * 0.46, 0.36], ...arc, [half * 0.46, 0.36], [half * 0.62, 0.32], [half * 0.76, 0.16], [half * 0.86, 0.02], [half, 0]];
  shape(q, m, [[-half * 0.8, -0.3], [half * 0.8, -0.3], ...[...pts].reverse().filter(([u]) => Math.abs(u) < half * 0.82)], 0.05); coping(q, m, pts, 0.09, 0, 0.17); coping(q, m, pts, 0.1, 0, 0.3, 0.08); coping(q, cap, pts, 0.025, 0, 0.34, 0.18);
  o.forEach(([u, v], i) => { const [s, t] = o[(i + 1) % n], at = (a: number, b: number, f: number, z: number): V3 => [a * (rx + f), cy + b * (ry + f), z]; q.tri('#b08a42', [0, cy, 0.07], at(u, v, 0, 0.07), at(s, t, 0, 0.07)); for (const [f, z, g, w] of [[0, 0.07, 0.02, 0.18], [0.02, 0.18, 0.09, 0.2], [0.09, 0.2, 0.13, 0.05]]) q.quad(stone, at(u, v, f, z), at(u, v, g, w), at(s, t, g, w), at(s, t, f, z)); });
  q.curve(() => { const red = '#7c3f3d', blue = '#39474f', skin = '#b3947a'; q.ball(red, [0.02, cy - 0.3, 0.11], [0.3, 0.18, 0.12], 9); q.ball(red, [0.05, cy - 0.12, 0.12], [0.2, 0.2, 0.1], 9); q.ball(blue, [0.12, cy, 0.11], [0.19, 0.24, 0.1], 9); q.ball(blue, [0, cy + 0.27, 0.12], [0.13, 0.15, 0.1], 9); q.ball(skin, [-0.02, cy + 0.25, 0.19], [0.075, 0.1, 0.06], 8); q.ball(skin, [-0.14, cy + 0.12, 0.2], [0.065, 0.07, 0.06], 7); q.ball(skin, [-0.12, cy - 0.04, 0.2], [0.085, 0.13, 0.07], 7); q.limb(skin, [-0.13, cy - 0.12, 0.2], [-0.05, cy - 0.27, 0.21], 0.04, 0.035, 6); q.limb(blue, [0.2, cy + 0.04, 0.18], [-0.06, cy - 0.1, 0.24], 0.055, 0.04, 6); });
  palmette(q, m, 0, cy + 0.62, 0.12, 0.42, 0.2, 0.1, 5); for (const s of [-1, 1]) { curl(q, m, s * 0.22, cy + 0.7, 0.07, s, 0.12, 0.22); curl(q, stone, s * 0.12, cy - 0.7, 0.09, s, 0.05, 0.22); leaf(q, stone, [0, cy - 0.62], [s * 0.22, cy - 0.78], 0.12, 0.1, 0.06); q.box(m, s * half * 0.9 - 0.08, s * half * 0.9 + 0.08, -0.42, 0, 0, 0.15); curl(q, m, s * half * 0.9, -0.1, 0.09, s, 0.12, 0.24); }
  p.add(q, x, y, 0);
};
/** drops of three pearls on the ears of a window frame: [middle, half width, head] */
export const frameEars = (list: V3[], m: Mat): Draw => (p) => { for (const [x, k, y] of list) for (const s of [-1, 1]) { const c = x + s * (k + 0.17); p.box(m, c - 0.09, c + 0.09, y - 0.34, y + 0.16, 0, 0.06); p.detail(0.05, () => { for (const u of [-0.05, 0, 0.05]) p.ball(m, [c + u, y - 0.4, 0.03], [0.022, 0.05, 0.03], 5); }); } };
/** gate of banded piers under a heavy ledge, the number on its keystone: middle and half width of the opening, its crown, foot and head of the ledge */
export const bandGate = (x: number, half: number, hi: number, y0: number, y1: number, long: number, m: Mat, num: string): Draw => (p) => {
  for (const s of [-1, 1]) { const c = x + s * (half + 0.36); p.box(m, c - 0.3, c + 0.3, 0, y0 - 0.5, 0, 0.1); for (let y = 0.5; y < y0 - 0.75; y += 0.62) p.box(m, c - 0.34, c + 0.34, y, y + 0.5, 0.1, 0.17); p.box(m, c - 0.38, c + 0.38, 0, 0.44, 0, 0.22, true); p.box(m, c - 0.38, c + 0.38, y0 - 0.5, y0 - 0.36, 0, 0.24, true); p.box(m, c - 0.34, c + 0.34, y0 - 0.36, y0, 0, 0.16); }
  p.arc(m, x, hi - half, half, half + 0.16, -0.25, 0.09, 0, Math.PI, 20); for (const s of [-1, 1]) p.box(m, x + s * (half + 0.08) - 0.08, x + s * (half + 0.08) + 0.08, 0, hi - half, -0.25, 0.09);
  p.prism(m, [[x - 0.2, hi - 0.12], [x + 0.2, hi - 0.12], [x + 0.3, y0], [x - 0.3, y0]], 0, 0.2); p.box('#d9dad8', x - 0.17, x + 0.17, hi + 0.12, hi + 0.38, 0.2, 0.215); p.text('#26282c', num, x, hi + 0.17, 0.16, 0.216, 0.004);
  p.box(m, 0, long, y0, y0 + 0.12, 0, 0.14, true); p.box(m, -0.05, long + 0.05, y0 + 0.12, y1 - 0.1, 0, 0.26, true); p.box(m, -0.12, long + 0.12, y1 - 0.1, y1, 0, 0.36, true);
};
/** board of the picture framers: rays of orange and blue behind red letters */
export const rayBoard = (w: number, h: number, a: string, b: string): Draw => (p, { x0: x, y }) => {
  p.box('#40464e', x - w / 2, x + w / 2, y, y + h, 0, 0.14); const n = 16, z = 0.145, c: Pt = [0, 0], rim = (k: number): Pt => { const t = (k / n) * Math.PI, u = Math.cos(t), v = Math.sin(t), f = Math.min(w / 2 / Math.max(0.001, Math.abs(u)), h / Math.max(0.001, v)); return [u * f, v * f]; };
  for (let k = 0; k < n; k++) { const [s, e] = [rim(k), rim(k + 1)], m = ['#b8773a', '#3f5f85', '#c2925a', '#55778a'][k % 4]; p.tri(m, [x + c[0], y + 0.01, z], [x + s[0], y + s[1] * 0.98 + 0.01, z], [x + e[0], y + e[1] * 0.98 + 0.01, z]); if (Math.abs(s[1] - e[1]) > 0.01 && Math.abs(s[0] - e[0]) > 0.01) { const q: Pt = [Math.sign(s[0] + e[0]) * (w / 2), h]; p.tri(m, [x + s[0], y + s[1] * 0.98 + 0.01, z], [x + q[0], y + q[1] * 0.98 + 0.01, z], [x + e[0], y + e[1] * 0.98 + 0.01, z]); } }
  for (const d of [-0.012, 0.012]) { p.text('#8e2a2c', a, x - w * 0.19 + d, y + h * 0.24, h * 0.56, z + 0.004, 0.05, 6.4, true); p.text('#8e2a2c', b, x + w * 0.27 + d, y + h * 0.24, h * 0.52, z + 0.004, 0.05, 6.4, true); }
};

// ---------------------------------------------------------------- 21, "Zum schwarzen Bock": round bay under a gable that swings
/** a flat bow before the wall: middle, half its chord, depth; windows of width `w`, `n` of them, with equal strips between */
export interface Bow { x: number; half: number; d: number; n: number; w: number }
const bowPath = (o: Bow, grow = 0): { path: Pt[]; wins: boolean[] } => {
  const r = (o.half * o.half + o.d * o.d) / (2 * o.d), cz = o.d - r, top = Math.acos(Math.max(-1, Math.min(1, -cz / r))), win = 2 * Math.asin(o.w / 2 / r), gap = (top * 2 - win * o.n) / (o.n + 1), a = [-top], wins: boolean[] = [];
  for (let i = 0; i <= o.n; i++) { const s = a[a.length - 1]; a.push(s + gap / 2, s + gap); wins.push(false, false); if (i < o.n) { a.push(s + gap + win); wins.push(true); } }
  return { path: a.map((t): Pt => [o.x + Math.sin(t) * (r + grow), Math.max(0, cz + Math.cos(t) * (r + grow))]), wins };
};
/** round bay of several storeys: [foot, head, sill, head of the window, kind]; kind 0: tall windows between fluted strips, 1: a framed panel under each window on a small ledge, 2: plain sill */
export const roundBay = (o: Bow, rows: Array<[number, number, number, number, 0 | 1 | 2]>, wall: Mat, m: Mat, sash: Mat): Draw => (p) => {
  const { path, wins } = bowPath(o); for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (s, long) => { for (const [y0, y1, lo, hi, kind] of rows) {
    const w: Win = { x: long / 2, w: long - 0.06, lo, hi }; s.wall(wall, 0, long, y0, y1, wins[i] ? [w] : [], 0, 0.2);
    if (!wins[i]) { if (kind === 0 && i > 1 && i < path.length - 3) { s.box(m, i % 3 ? 0.03 : 0.0, long - (i % 3 ? 0 : 0.03), lo + 0.5, hi, 0, 0.05); s.box(m, 0, long, lo + 0.36, lo + 0.5, 0, 0.1, true); } continue; }
    s.casement(w, -0.15, sash, 2, 2); s.box(m, 0, long, hi, hi + 0.1, 0, 0.05); s.box(m, 0.05, long - 0.05, hi + 0.1, hi + 0.16, 0, 0.08, true);
    if (kind) { s.box(m, -0.03, long + 0.03, lo - 0.13, lo, 0, 0.17, true); s.detail(0.05, () => s.dentils(m, 0.06, long - 0.06, lo - 0.24, lo - 0.13, 0, 0.1, 0.16)); }
    if (kind === 1) { const [a, b] = [y0 + 0.3, lo - 0.34]; if (b - a > 0.4) for (const [u, v, f, g] of [[0.06, long - 0.06, a, a + 0.07], [0.06, long - 0.06, b - 0.07, b], [0.06, 0.13, a, b], [long - 0.13, long - 0.06, a, b]]) s.box(m, u, v, f, g, 0, 0.04); }
  } });
};
/** ledge that runs round the bay: [out, up] from its wall */
export const bowRing = (o: Bow, y: number, profile: Pt[], m: Mat): Draw => (p) => { const q = new Part(), { path } = bowPath(o); q.run(path, profile.map(([d, h]): Pt => [d, y + h]), m); p.add(q, 0, 0, 0); };
/** half-round floor the bay stands on, rays of leaves on its underside round a small console */
export const rayFloor = (o: Bow, y0: number, y1: number, m: Mat, low: Mat): Draw => (p) => {
  const q = new Part(), { path } = bowPath(o); q.run(path, [[-0.12, y0], [0.0, y0 + 0.02], [0.02, y0 + 0.1], [0.12, y0 + 0.2], [0.2, y0 + 0.24], [0.2, y0 + 0.34], [0.02, y0 + 0.4], [0.02, y1 - 0.08], [0.08, y1 - 0.06], [0.08, y1], [-0.4, y1 + 0.03]], m);
  for (let i = 0; i + 1 < path.length; i++) { q.tri(low, [path[i + 1][0], y0 + 0.02, path[i + 1][1]], [path[i][0], y0 + 0.02, path[i][1]], [o.x, y0 + 0.02, 0]); q.tri(m, [path[i][0], y1 + 0.02, path[i][1]], [path[i + 1][0], y1 + 0.02, path[i + 1][1]], [o.x, y1 + 0.02, 0]); }
  q.detail(0.05, () => { for (let k = 1; k < 12; k++) { const a = (k / 12) * Math.PI, [c, s] = [Math.cos(a), Math.sin(a)], f = o.half * 0.78, g = o.d * 0.78; q.limb(m, [o.x + c * 0.5, y0, s * 0.4], [o.x + c * f, y0, s * g], 0.02, 0.045, 4); q.ball(m, [o.x + c * f, y0, s * g], [0.07, 0.03, 0.07], 5); } });
  curl(q, m, o.x - 0.12, y0 - 0.12, 0.13, -1, 0, 0.34); curl(q, m, o.x + 0.12, y0 - 0.12, 0.13, 1, 0, 0.34); leaf(q, m, [o.x, y0 - 0.1], [o.x, y0 - 0.75], 0.24, 0.1, 0.1); p.add(q, 0, 0, 0);
};
/** pedestal with long flutes, on it an urn full of flowers, garlands over its sides: [middle, foot, sides], sides 0: both, -1: left, 1: right, 2: none */
export const flowerUrns = (list: V3[], m: Mat): Draw => (p) => { for (const [x, y, side] of list) stamp(p, `tu flower ${m}${side}`, x, y, 0, (q) => {
  q.box(m, -0.3, 0.3, 0, 0.95, 0, 0.3); q.box(m, -0.36, 0.36, 0, 0.12, 0, 0.36, true); q.box(m, -0.34, 0.34, 0.86, 0.96, 0, 0.34, true); for (const u of [-0.15, 0, 0.15]) q.box('#8c8983', u - 0.028, u + 0.028, 0.26, 0.8, 0.3, 0.303);
  q.curve(() => q.lathe(m, [[0.2, 0.96], [0.14, 1.04], [0.24, 1.22], [0.29, 1.4], [0.27, 1.52]], 0, 0.14, 10)); q.detail(0.06, () => { for (let k = 0; k < 15; k++) { const a = k * 2.4, r = 0.1 + (k % 4) * 0.075; q.ball(m, [Math.sin(a) * r, 1.62 + Math.cos(k * 1.7) * 0.09 - r * 0.25, 0.16 + Math.cos(a) * r], [0.1, 0.085, 0.09], 5); } for (const s of [-1, 1]) for (let k = 0; k < 6; k++) q.ball(m, [s * (0.29 + 0.03 * Math.sin(k)), 1.45 - k * 0.13, 0.2], [0.075 - k * 0.006, 0.08, 0.075], 5); });
  q.ball(m, [0, 1.62, 0.14], [0.28, 0.15, 0.22], 7); for (const s of [-1, 1]) { if (side && side !== s) continue; festoon(q, m, s > 0 ? 0.36 : -0.92, s > 0 ? 0.92 : -0.36, 0.7, 0.05, 0.3, 0.07); q.detail(0.06, () => { stroke(q, m, [[s * 0.94, 0.75], [s * 0.98, 0.5], [s * 0.92, 0.25]], 0.07, 0.07); curl(q, m, s * 0.5, 0.92, 0.1, s, 0.04, 0.14); }); }
}); };
/** dark panel in a pier with a shield between scrolls as its capital: [middle, width], foot and head */
export const shieldPiers = (list: Pt[], y0: number, y1: number, m: Mat, dark: Mat): Draw => (p) => { for (const [x, w] of list) { p.box(m, x - w / 2, x + w / 2, y0, y1, 0, 0.12); p.box(dark, x - w * 0.3, x + w * 0.3, y0 + 0.55, y1 - 0.75, 0.12, 0.125); for (const s of [-1, 1]) p.box(m, x + s * w * 0.34 - 0.03, x + s * w * 0.34 + 0.03, y0 + 0.5, y1 - 0.7, 0.12, 0.15); stamp(p, `tu shield ${m}`, x, y1 - 0.36, 0.12, (q) => {
  q.box(m, -0.42, 0.42, 0.2, 0.36, 0, 0.16, true); q.ball(m, [0, -0.02, 0.05], [0.17, 0.21, 0.09], 8); for (const s of [-1, 1]) { curl(q, m, s * 0.3, 0.08, 0.11, s, 0, 0.14); stroke(q, m, [[s * 0.3, -0.02], [s * 0.26, -0.24], [s * 0.05, -0.4]], 0.07, 0.07); leaf(q, m, [s * 0.05, -0.28], [s * 0.02, -0.62], 0.12, 0.05, 0.05); }
}); } };
/** window under a flat arch in a sunk moulding, over it a head between garlands that end in drops: [middle, width, sill, head, rise] */
export const garlandArch = (list: Array<[number, number, number, number, number]>, wall: Mat, m: Mat): Draw => (p) => { for (const [x, w, lo, hi, rise] of list) {
  flatArch(p, wall, x, w, hi, rise, -0.3, 0.0, 8); const n = 14, line = (g: number): Pt[] => [[x - w / 2 - g, lo], ...Array.from({ length: n + 1 }, (_, i): Pt => { const t = (i / n) * 2 - 1; return [x + t * (w / 2 + g), hi + g - rise * t * t]; }), [x + w / 2 + g, lo]];
  for (const [g, z] of [[0, 0.05], [0.12, 0.09]]) { const o = line(g), e = line(g + 0.08); for (let i = 0; i + 1 < o.length; i++) { const [a, b, c, d] = [o[i], o[i + 1], e[i + 1], e[i]]; p.quad(m, [a[0], a[1], z], [b[0], b[1], z], [c[0], c[1], z], [d[0], d[1], z]); p.quad(m, [d[0], d[1], z], [c[0], c[1], z], [c[0], c[1], 0], [d[0], d[1], 0]); } }
  const y = hi + 0.72; mask(p, m, x, y, 0.05, 0.5); for (const s of [-1, 1]) { const [a, b] = [x + s * 0.24, x + s * (w / 2 - 0.05)]; festoon(p, m, Math.min(a, b), Math.max(a, b), y + 0.1, 0.05, 0.3, 0.085); p.detail(0.06, () => { stroke(p, m, [[b, y + 0.55], [b + s * 0.12, y + 0.2], [b, y - 0.1], [b + s * 0.1, y - 0.55]], 0.09, 0.08); for (let k = 0; k < 7; k++) p.ball(m, [b + s * (0.05 + 0.05 * Math.sin(k * 2)), y + 0.45 - k * 0.15, 0.08], [0.08, 0.07, 0.06], 5); leaf(p, m, [x + s * 0.16, y + 0.24], [x + s * 0.6, y + 0.34], 0.14, 0.05, 0.06); }); }
} };
/** parapet that hangs between a scroll at each corner and a round gable with an arched window: length, middle, foot, crown, half width of the gable */
export const swungParapet = (long: number, x: number, y0: number, crown: number, r: number, wall: Mat, m: Mat, cap: Mat, sash: Mat): Draw => (p) => {
  const c = crown - r, side: Pt[] = [[0, c + 0.05], [0.12, c - 0.55], [0.4, c - 0.98], [0.85, c - 1.2], [1.5, c - 1.28], [2.6, c - 1.24], [3.6, c - 1.08], [4.4, c - 0.8], [4.85, c - 0.52]].filter(([u]) => u < x - r - 0.55) as Pt[], end = x - r;
  const left: Pt[] = [[0, c - 0.42], [0.42, c - 0.42], ...[...side].reverse().map(([u, v]): Pt => [end - u, v]).filter(([u]) => u > 0.5)], arc = Array.from({ length: 19 }, (_, i): Pt => { const a = Math.PI * (1 - i / 18); return [x + Math.cos(a) * r, c + 0.05 + Math.sin(a) * (r - 0.05)]; });
  const pts: Pt[] = [...left.slice(0, -1), ...arc, ...[...left.slice(0, -1)].reverse().map(([u, v]): Pt => [2 * x - u, v])].map(([u, v]): Pt => [Math.min(long, u), v]);
  for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]]; if (b[0] - a[0] < 0.001) continue; p.quad(wall, [a[0], y0, 0.03], [b[0], y0, 0.03], [b[0], b[1], 0.03], [a[0], a[1], 0.03]); p.quad(wall, [b[0], y0, -0.5], [a[0], y0, -0.5], [a[0], a[1], -0.5], [b[0], b[1], -0.5]); }
  for (const e of [0, long]) p.box(wall, e ? long - 0.02 : 0, e ? long : 0.02, y0, c - 0.42, -0.5, 0.03); coping(p, m, pts, 0.14, 0.03, 0.14, -0.14); coping(p, cap, pts, 0.09, -0.6, 0.34); for (const s of [-1, 1]) curl(p, cap, s < 0 ? 0.36 : long - 0.36, c - 0.46, 0.22, s, -0.1, 0.38);
  const w: Win = { x, w: r * 1.18, lo: c - 0.95, hi: c + r * 0.62, arch: true }, h = w.w / 2; p.arc(m, x, w.hi - h, h, h + 0.2, 0.03, 0.24, 0, Math.PI, 22); for (const s of [-1, 1]) p.box(m, x + s * (h + 0.1) - 0.1, x + s * (h + 0.1) + 0.1, w.lo - 0.3, w.hi - h, 0.03, 0.24); p.pane(w, 0.09, sash, 3, 3, 0.07);
};
/** eggs in a row on a band, flutes left and right of the windows: from, to, height */
export const eggBand = (a: number, b: number, y: number, h: number, m: Mat, skip: Pt): Draw => (p) => { p.box(m, a, b, y - 0.05, y, 0, 0.07, true); p.box(m, a, b, y + h, y + h + 0.05, 0, 0.07, true); p.detail(0.05, () => { const n = Math.round((b - a) / (h * 1.15)); for (let i = 0; i < n; i++) { const x = a + ((b - a) * (i + 0.5)) / n; if (x > skip[0] && x < skip[1]) continue; if (i % 2) rosette(p, m, x, y + h / 2, 0.01, h * 0.34, 0.06); else p.ball(m, [x, y + h / 2, 0.01], [h * 0.42, h * 0.3, 0.06], 6); } }); };
/** scrolled bracket with a long tail and a garland frieze beside it, under a ledge: [middle, side of the garland], head, length of the garland */
export const tailBrackets = (list: Array<[number, 1 | -1]>, y: number, long: number, m: Mat): Draw => (p) => { for (const [x, s] of list) { stamp(p, `tu tail ${m}`, x, y, 0, (q) => { q.box(m, -0.2, 0.2, -0.75, 0, 0, 0.3); q.prism(m, [[-0.2, -0.75], [-0.13, -1.6], [0.13, -1.6], [0.2, -0.75]], 0, 0.12); q.box(m, -0.26, 0.26, -0.12, 0, 0, 0.4, true); curl(q, m, 0, -0.36, 0.17, 1, 0.1, 0.4); curl(q, m, 0, -0.68, 0.1, 1, 0.1, 0.3); q.detail(0.05, () => { leaf(q, m, [0, -0.8], [0, -1.4], 0.22, 0.13, 0.05); q.box(m, -0.17, 0.17, -1.75, -1.6, 0, 0.16, true); }); }); const a = s > 0 ? x + 0.26 : x - 0.26 - long; for (let k = 0; k < 2; k++) festoon(p, m, a + (long * k) / 2 + 0.04, a + (long * (k + 1)) / 2 - 0.04, y - 0.4, 0.02, 0.2, 0.05); p.box(m, a, a + long, y - 0.34, y - 0.27, 0, 0.05); } };
/** green marble with white veins round the shops, white names on it */
export const marbleBand = (long: number, y0: number, y1: number, m: Mat): Draw => (p) => { p.box(m, 0, long, y0, y1, 0, 0.1); p.detail(0.03, () => { for (let i = 0; i < 26; i++) { const a = (Math.sin(i * 91.7) * 43758.5) % 1, u = Math.abs(a) * (long - 1), v = y0 + 0.1 + Math.abs(Math.sin(i * 37.1)) * (y1 - y0 - 0.35), l = 0.2 + Math.abs(Math.cos(i * 13.3)) * 0.5, s = i % 3 ? 1 : -1; p.limb(i % 4 ? '#56655e' : '#8d9993', [u, v, 0.1], [u + l, v + s * l * 0.22 + 0.04, 0.1], 0.004, 0.011, 3); } }); for (let y = y0 + 0.42; y < y1 - 0.1; y += 0.42) p.box('#171d1b', 0, long, y - 0.006, y + 0.006, 0.1, 0.102); };

// ---------------------------------------------------------------- 18, cream house with a bay on a fluted shell
/** ring of beads round a wide arch, a bearded head on its keystone: [middle, width, crown] */
export const beadArch = (list: V3[], y0: number, m: Mat): Draw => (p) => list.forEach(([x, w, hi], i) => {
  const r = w / 2, c = hi - r; p.arc(m, x, c, r, r + 0.12, 0, 0.1, 0, Math.PI, 24); p.arc(m, x, c, r + 0.24, r + 0.3, 0, 0.12, 0, Math.PI, 24); for (const s of [-1, 1]) { p.box(m, x + s * (r + 0.06) - 0.06, x + s * (r + 0.06) + 0.06, y0, c, 0, 0.1); p.box(m, x + s * (r + 0.27) - 0.03, x + s * (r + 0.27) + 0.03, y0, c, 0, 0.12); }
  p.detail(0.05, () => { const n = 30; for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI; p.ball(m, [x + Math.cos(a) * (r + 0.18), c + Math.sin(a) * (r + 0.18), 0.04], [0.05, 0.05, 0.06], 5); } for (const s of [-1, 1]) for (let y = y0 + 0.08; y < c - 0.05; y += 0.13) p.ball(m, [x + s * (r + 0.18), y, 0.04], [0.05, 0.05, 0.06], 5); });
  if (i !== 1) { p.prism(m, [[x - 0.17, hi - 0.1], [x + 0.17, hi - 0.1], [x + 0.26, hi + 0.66], [x - 0.26, hi + 0.66]], 0, 0.2); p.box(m, x - 0.31, x + 0.31, hi + 0.66, hi + 0.76, 0, 0.3, true); mask(p, m, x, hi + 0.26, 0.18, 0.62, true); }
});
/** square bay with rounded corners, joints in its walls: middle, half width, depth; storeys [foot, head] and the window of each: [width, sill, head, arched] */
export const softBay = (x: number, half: number, d: number, rows: Pt[], wins: Array<[number, number, number, boolean]>, wall: Mat, trim: Mat, sash: Mat): Draw => (p) => {
  const path = softPath(half, d), q = new Part(), mid = (path.length - 2) / 2; for (let i = 0; i + 1 < path.length; i++) q.on(path[i], path[i + 1], (s, long) => rows.forEach(([y0, y1], k) => {
    const [w, lo, hi, arch] = wins[k], o: Win = { x: long / 2, w, lo, hi, arch }, front = i === mid; s.wall(wall, 0, long, y0, y1, front ? [o] : [], 0, 0.22); s.courses(wall, 0, long, y0 + 0.16, y1 - 0.3, 0, k ? 0.022 : 0.05, k ? 0.36 : 0.48, front ? [{ ...o, w: w + 0.44, hi: hi + 0.24, lo: lo - 0.1 }] : [], 0, k ? 0.03 : 0.06); if (!front) return;
    s.casement(o, -0.16, sash, 2, arch ? 3 : 2); for (const e of [-1, 1]) s.box(trim, o.x + e * (w / 2 + 0.09) - 0.09, o.x + e * (w / 2 + 0.09) + 0.09, lo, arch ? hi - w / 2 : hi, 0, 0.07); if (arch) { s.arc(trim, o.x, hi - w / 2, w / 2, w / 2 + 0.18, 0, 0.08, 0, Math.PI, 16); s.prism(trim, [[o.x - 0.09, hi - 0.03], [o.x + 0.09, hi - 0.03], [o.x + 0.15, hi + 0.34], [o.x - 0.15, hi + 0.34]], 0, 0.16); } else s.box(trim, o.x - w / 2 - 0.18, o.x + w / 2 + 0.18, hi, hi + 0.18, 0, 0.07); s.box(trim, o.x - w / 2 - 0.26, o.x + w / 2 + 0.26, lo - 0.14, lo, 0, 0.16, true);
  })); p.add(q, x, 0, 0);
};
const softPath = (half: number, d: number): Pt[] => { const r = 0.32, left: Pt[] = [[-half, 0], [-half, d - r], ...[1, 2, 3].map((k): Pt => { const a = (k / 3) * (Math.PI / 2); return [-half + r - Math.cos(a) * r, d - r + Math.sin(a) * r]; })]; return [...left, ...[...left].reverse().map(([u, v]): Pt => [-u, v])]; };
/** ledge round that bay */
export const softRing = (x: number, half: number, d: number, y: number, profile: Pt[], m: Mat): Draw => (p) => { const q = new Part(); q.run(softPath(half, d), profile.map(([a, h]): Pt => [a, y + h]), m); p.add(q, x, 0, 0); };
/** what carries it: a shell of long flutes with leaves at the rim, a head and scrolls below: foot and head */
export const shellFoot = (x: number, half: number, d: number, y0: number, y1: number, m: Mat): Draw => (p) => {
  const q = new Part(), path = softPath(half, d), h = y1 - y0, S: Pt[] = [[0, 1], [0.14, 0.97], [0.42, 0.84], [0.68, 0.6], [0.86, 0.32], [0.93, 0.12]], ring = ([u, k]: Pt): V3[] => path.map(([a, b]): V3 => [a * (0.52 + 0.48 * k), y1 - u * h, b * k]);
  q.curve(() => { for (let i = 0; i + 1 < S.length; i++) { const [A, B] = [ring(S[i]), ring(S[i + 1])]; for (let j = 0; j + 1 < path.length; j++) q.quad(m, B[j], B[j + 1], A[j + 1], A[j], 0.95); } });
  q.detail(0.06, () => { const at = (t: number, s: Pt): V3 => { const u = -half + t * 2 * half, k = 0.52 + 0.48 * s[1]; return [u * k, y1 - s[0] * h, (Math.abs(u) > half - 0.1 ? d - 0.2 : d) * s[1] + 0.01]; }; for (let i = 0; i <= 18; i++) for (let j = 1; j + 1 < S.length; j++) q.limb(m, at(i / 18, S[j]), at(i / 18, S[j + 1]), 0.055, 0.045, 5); for (let i = 0; i < 9; i++) { const u = -half * 0.86 + (i / 8) * half * 1.72; leaf(q, m, [u * 0.9, y1 - h * 0.42], [u, y1 - h * 0.1], 0.24, d * 0.86, 0.12); } for (let i = 0; i < 3; i++) for (const s of [-1, 1]) q.ball(m, [s * (half * 0.5 - i * 0.12), y0 + 0.16 - i * 0.05, 0.2], [0.09, 0.1, 0.09], 5); });
  mask(q, m, 0, y0 + 0.2, 0.2, 0.5, true); for (const s of [-1, 1]) curl(q, m, s * 0.34, y0 + 0.14, 0.15, s, 0.05, 0.28); q.box(m, -half * 0.55, half * 0.55, y0 - 0.04, y0 + 0.1, 0, 0.12, true); p.add(q, x, 0, 0);
};
/** round-arched pair in a frame of two small columns on carved pedestals, entablature with teeth, both ends of a bow broken in the middle: [middle, half distance of the columns, sill, foot of the entablature, depth of the wall it stands on]; `bow` false: a flat ledge */
export const bowPairs = (list: Array<[number, number, number, number, number]>, m: Mat, bow: boolean): Draw => (p) => { for (const [x, k, lo, y, z] of list) stamp(p, `tu pair ${m}${k}${bow}${(y - lo).toFixed(2)}`, x, lo, z, (q) => {
  const h = y - lo; for (const s of [-1, 1]) { q.box(m, s * k - 0.21, s * k + 0.21, -0.95, 0, 0, 0.34); q.box(m, s * k - 0.26, s * k + 0.26, -0.08, 0.02, 0, 0.4, true); q.detail(0.05, () => { palmette(q, m, s * k, -0.7, 0.34, 0.24, 0.42, 0.05, 5); }); q.column(m, s * k, 0.17, 0.02, h - 0.02, 0.115, 10, 0.32); q.curve(() => q.lathe(m, [[0.14, 0.18], [0.15, 0.24], [0.15, 0.72], [0.135, 0.76]], s * k, 0.17, 10)); q.box(m, s * k - 0.2, s * k + 0.2, h, h + 0.36, 0, 0.32); }
  q.box(m, -k + 0.2, k - 0.2, h, h + 0.36, 0, 0.1); q.detail(0.05, () => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) leaf(q, m, [s * (0.12 + i * 0.2), h + 0.17], [s * (0.32 + i * 0.2), h + 0.17], 0.13, 0.1, 0.03); rosette(q, m, 0, h + 0.17, 0.1, 0.09, 0.04); q.dentils(m, -k - 0.18, k + 0.18, h + 0.36, h + 0.46, 0, 0.3, 0.13); });
  q.box(m, -k - 0.2, k + 0.2, h + 0.34, h + 0.46, 0, 0.22, true); q.box(m, -k - 0.3, k + 0.3, h + 0.46, h + 0.58, 0, 0.44, true);
  if (bow) for (const s of [-1, 1]) { const n = 9, pts = Array.from({ length: n + 1 }, (_, i): Pt => { const t = 1 - (i / n) * 0.56; return [s * t * (k + 0.28), h + 0.6 + 0.62 * Math.sqrt(Math.max(0, 1 - t * t))]; }), o = s < 0 ? pts : [...pts].reverse(); coping(q, m, o, 0.1, 0, 0.34); coping(q, m, o.map(([u, v]): Pt => [u * 1.02, v]), 0.09, 0, 0.46, 0.09); }
}); };
/** bust of a woman in a long scrolled bracket under the great cornice, on a tall panel: [middle], foot and head */
export const hermStrips = (xs: number[], y0: number, y1: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `tu herm ${m}${(y1 - y0).toFixed(2)}`, x, y0, 0, (q) => {
  const h = y1 - y0; q.box(m, -0.36, 0.36, 0, 0.34, 0, 0.16, true); q.detail(0.05, () => { for (const s of [-1, 1]) curl(q, m, s * 0.12, 0.17, 0.09, s, 0.14, 0.2); }); q.box(m, -0.27, 0.27, 0.34, h * 0.42, 0, 0.09); q.prism(m, [[-0.1, h * 0.4], [0.1, h * 0.4], [0.24, h * 0.62], [-0.24, h * 0.62]], 0.05, 0.24); q.curve(() => { q.ball(m, [0, h * 0.62, 0.2], [0.24, 0.15, 0.13], 8); q.ball(m, [0, h * 0.72, 0.24], [0.1, 0.14, 0.11], 8); q.limb(m, [0, h * 0.64, 0.2], [0, h * 0.7, 0.22], 0.06, 0.055, 6); }); mask(q, m, 0, h * 0.72, 0.26, 0.3);
  for (const s of [-1, 1]) curl(q, m, s * 0.24, h * 0.7, 0.1, s, 0.02, 0.2); q.box(m, -0.3, 0.3, h * 0.79, h * 0.82, 0, 0.3, true); q.prism(m, [[-0.2, h * 0.82], [0.2, h * 0.82], [0.24, h], [-0.24, h]], 0, 0.34); curl(q, m, 0, h * 0.94, 0.2, 1, 0.2, 0.62); curl(q, m, 0, h * 0.85, 0.12, 1, 0.16, 0.42); q.box(m, -0.36, 0.36, h - 0.06, h, 0, 0.78, true);
}); };
/** blocks that hang under a wide cornice: middles, head */
export const drops = (xs: number[], y: number, m: Mat): Draw => (p) => { for (const x of xs) { p.box(m, x - 0.27, x + 0.27, y - 0.2, y, 0, 0.62, true); p.quad(m, [x - 0.2, y - 0.52, 0.3], [x + 0.2, y - 0.52, 0.3], [x + 0.27, y - 0.2, 0.56], [x - 0.27, y - 0.2, 0.56]); p.box(m, x - 0.2, x + 0.2, y - 0.52, y - 0.2, 0, 0.3, true); } };
/** sheets of dark metal over the cornice with a band of windows in the middle: from, to, foot, head, [from, to] of the windows */
export const metalLoft = (a: number, b: number, y0: number, y1: number, [c, d]: Pt, m: Mat): Draw => (p) => {
  const t = 0.45, back = -3.2; p.quad(m, [a, y0, -0.1], [b, y0, -0.1], [b, y1, -0.1 - t], [a, y1, -0.1 - t]); p.quad(m, [a, y1, -0.1 - t], [b, y1, -0.1 - t], [b, y1 + 0.25, back], [a, y1 + 0.25, back]); p.quad(m, [a, y0, back], [a, y0, -0.1], [a, y1, -0.1 - t], [a, y1 + 0.25, back]); p.quad(m, [b, y0, -0.1], [b, y0, back], [b, y1 + 0.25, back], [b, y1, -0.1 - t]);
  p.detail(0.03, () => { for (let x = a + 0.3; x < b; x += 0.6) if (x < c - 0.1 || x > d + 0.1) p.limb(m, [x, y0, -0.08], [x, y1, -0.08 - t], 0.018, 0.018, 4); }); const h = y1 - y0, n = Math.round((d - c) / 0.92), at = (u: number, s: number, f: number): V3 => [u, y0 + h * s, -0.1 - t * s + f];
  p.box(m, c - 0.08, d + 0.08, y1 - 0.12, y1 + 0.04, -t - 0.1, 0.02, true); for (let i = 0; i < n; i++) { const [l, r] = [c + ((d - c) * i) / n + 0.05, c + ((d - c) * (i + 1)) / n - 0.05]; p.quad('sash#cfd0ce', at(l, 0.1, 0.03), at(r, 0.1, 0.03), at(r, 0.86, 0.03), at(l, 0.86, 0.03)); p.quad('#7d8f9a', at(l + 0.06, 0.15, 0.04), at(r - 0.06, 0.15, 0.04), at(r - 0.06, 0.8, 0.04), at(l + 0.06, 0.8, 0.04)); }
};
/** bowed rail of iron scrolls between two posts of stone on the roof of a bay: half width, depth, foot */
export const bowRail = (x: number, half: number, d: number, y: number, m: Mat): Draw => (p) => {
  const n = 12, at = (i: number, z = 1): Pt => { const a = Math.PI * (1 - i / n); return [x + Math.cos(a) * half, 0.1 + Math.sin(a) * (d - 0.15) * z]; }; for (let i = 0; i < n; i++) { const [a, b] = [at(i), at(i + 1)]; for (const h of [0.08, 0.86]) p.limb(IRON, [a[0], y + h, a[1]], [b[0], y + h, b[1]], h > 0.5 ? 0.03 : 0.018, h > 0.5 ? 0.03 : 0.018, 5); p.detail(0.03, () => { const c: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.limb(IRON, [a[0], y + 0.08, a[1]], [c[0], y + 0.46, c[1] + 0.07], 0.013, 0.013, 4); p.limb(IRON, [c[0], y + 0.46, c[1] + 0.07], [a[0], y + 0.86, a[1]], 0.013, 0.013, 4); p.limb(IRON, [b[0], y + 0.08, b[1]], [c[0], y + 0.6, c[1] + 0.04], 0.013, 0.013, 4); }); }
  for (const s of [-1, 1]) { p.box(m, x + s * (half + 0.24) - 0.24, x + s * (half + 0.24) + 0.24, y, y + 0.42, 0.05, d, true); p.box(m, x + s * (half + 0.24) - 0.3, x + s * (half + 0.24) + 0.3, y + 0.42, y + 0.52, 0, d + 0.06, true); }
};
/** round hood of iron tendrils and panes over the jeweller's door, his name in its front: half width, depth, height */
export const vineHood = (half: number, d: number, h: number, name: string): Draw => (p, { x0: x, y }) => {
  const n = 12, at = (i: number, z: number): V3 => { const a = Math.PI * (1 - i / n); return [x + Math.cos(a) * half, y + Math.sin(a) * h, z]; }; for (let i = 0; i < n; i++) { const [a, b] = [at(i, 0), at(i + 1, 0)], [c, e] = [at(i + 1, d), at(i, d)]; p.quad(i % 2 ? '#6d4a3e' : '#7a5648', e, c, b, a); p.quad('#6d4a3e', a, b, c, e); p.tri('#3a3734', [x, y, d], e.map((v, k) => (k === 2 ? d : v)) as V3, c); p.limb('#2d3a34', e, c, 0.035, 0.035, 5); p.detail(0.04, () => p.limb('#2d3a34', a, e, 0.02, 0.02, 4)); }
  p.box('#2d3a34', x - half, x + half, y - 0.05, y + 0.02, 0, d + 0.02); p.detail(0.03, () => { for (let k = 0; k < 7; k++) { const a = Math.PI * (0.12 + (k / 6) * 0.76), r = 0.8; curl(p, '#8c7a5a', x + Math.cos(a) * half * r, y + Math.sin(a) * h * r, 0.07, k % 2 ? 1 : -1, d, d + 0.03); } }); p.text('#a8946a', name, x, y + h * 0.22, h * 0.24, d + 0.01, 0.02);
};
/** sprigs of leaves at the shoulders of arched windows: [middle, half width, y] */
export const shoulderSprigs = (list: V3[], z: number, m: Mat): Draw => (p) => p.detail(0.05, () => { for (const [x, k, y] of list) for (const s of [-1, 1]) { stroke(p, m, [[x + s * k, y - 0.2], [x + s * (k + 0.03), y + 0.12], [x + s * (k - 0.2), y + 0.34]], 0.045, z + 0.05); leaf(p, m, [x + s * k, y], [x + s * (k + 0.16), y + 0.2], 0.12, z, 0.05); leaf(p, m, [x + s * (k - 0.08), y + 0.18], [x + s * (k - 0.36), y + 0.36], 0.12, z, 0.05); } });
/** small plastered dormers with a tiled gable roof: middles, foot, how far behind the front */
export const plainDormers = (xs: number[], y: number, back: number, wall: Mat, m: Mat, sash: Mat, tile: Mat): Draw => (p) => { for (const x of xs) stamp(p, `tu dormer ${wall}${tile}`, x, y, -back, (q) => {
  const k = 0.52, h = 1.25, e = 0.5; q.box(wall, -k, k, 0, h, -1.9, 0); q.prism(wall, [[-k, h], [k, h], [0, h + e]], -0.1, 0); q.box(m, -k - 0.06, k + 0.06, h - 0.06, h + 0.04, 0, 0.1, true); q.box(m, -0.4, 0.4, 0.22, 1.12, 0, 0.04); q.pane({ x: 0, w: 0.64, lo: 0.3, hi: 1.05 }, 0.045, sash, 2, 2, 0.06); coping(q, m, [[-k - 0.1, h], [0, h + e + 0.04], [k + 0.1, h]], 0.07, 0, 0.12);
  for (const s of [-1, 1]) { const o: V3 = [s * (k + 0.16), h - 0.08, 0], t = h + e + 0.12; q.quad(tile, ...(s > 0 ? [[o[0], o[1], 0.16], [o[0], o[1], -1.9], [0, t, -1.9], [0, t, 0.16]] : [[o[0], o[1], -1.9], [o[0], o[1], 0.16], [0, t, 0.16], [0, t, -1.9]]) as [V3, V3, V3, V3]); }
}); };
/** plain ledges over windows, without brackets: [middle, width, foot] */
export const plainHoods = (list: V3[], m: Mat, cap: Mat): Draw => (p) => { for (const [x, w, y] of list) { const k = w / 2; p.box(m, x - k + 0.1, x + k - 0.1, y - 0.1, y, 0, 0.1, true); p.box(m, x - k + 0.04, x + k - 0.04, y, y + 0.09, 0, 0.19, true); p.box(m, x - k, x + k, y + 0.09, y + 0.17, 0, 0.29, true); p.quad(cap, [x - k - 0.01, y + 0.175, 0.31], [x + k + 0.01, y + 0.175, 0.31], [x + k - 0.05, y + 0.27, 0], [x - k + 0.05, y + 0.27, 0]); } };
/** upright bars that go on into the round heads of wide windows: [middle, half distance, foot, crown] */
export const archBars = (list: Array<[number, number, number, number]>, m: Mat): Draw => (p) => { for (const [x, k, a, b] of list) for (const s of [-1, 1]) p.box(m, x + s * k - 0.035, x + s * k + 0.035, a, b, -0.2 + 0.05, -0.2 + 0.1); };

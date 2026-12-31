import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import type { DisplayTile } from '../../shopRooms';
import type { Place } from '../plan';

/** What the houses of the old quarter east of the Rotenturmstraße share: ground floors with gates, doors, barred windows and shops, and bays on corbels. Everything stands on the plane z = 0 of a front, x in metres from its left end. */

export type Draw = (p: Part, at: Place) => void;
export type Pt = [number, number];
export const IRON = 'iron#26272a';
/** the same few numbers for the same thing at each start */
export const chance = (i: number, k = 1): number => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
export const all = (...list: Draw[]): Draw => (p, at) => list.forEach((d) => d(p, at));

/** what a line from left to right leaves open below a level, filled */
export const over = (q: Part, m: Mat, line: Pt[], top: number, z0: number, z1: number): void => { for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; if (b[0] - a[0] > 1e-3 && top - Math.min(a[1], b[1]) > 1e-3) q.prism(m, [a, b, [b[0], top], [a[0], top]], z0, z1); } };
/** a small leaf of two faces from (x, y) in the direction `a`, `l` long and `w` wide */
export const sprig = (p: Part, m: Mat, x: number, y: number, a: number, l: number, w: number, z: number, d = 0.03): void => {
  const [c, s] = [Math.cos(a), Math.sin(a)], tip: V3 = [x + c * l, y + s * l, z + d * 0.4], foot: V3 = [x, y, z + d], [u, v] = [x + c * l * 0.42, y + s * l * 0.42];
  p.tri(m, foot, [u + (s * w) / 2, v - (c * w) / 2, z], tip); p.tri(m, foot, tip, [u - (s * w) / 2, v + (c * w) / 2, z]);
};
/** ring with a ball in it: the end of a scroll */
export const curl = (p: Part, m: Mat, x: number, y: number, r: number, s: number, z0: number, z: number): void => { p.arc(m, x, y, r * 0.6, r, z0, z, 0, Math.PI * 1.85, 9); p.ball(m, [x + s * r * 0.1, y, (z0 + z) / 2], [r * 0.42, r * 0.42, (z - z0) * 0.6], 6); };

/** iron bars before a window: upright ones with a few across; `mesh`: crossed slantwise */
export const grille = (p: Part, x0: number, x1: number, y0: number, y1: number, z: number, mesh = false, m: Mat = IRON): void => p.detail(0.035, () => {
  const r = 0.011;
  if (mesh) {
    const [w, h, s] = [x1 - x0, y1 - y0, 0.24];
    for (let c = -h + s / 2; c < w; c += s) for (const f of [0, 1]) { const [t0, t1] = [Math.max(0, -c), Math.min(h, w - c)]; if (t1 - t0 < 0.05) continue; const at = (t: number): V3 => [f ? x1 - c - t : x0 + c + t, y0 + t, z + f * 0.01]; p.limb(m, at(t0), at(t1), r, r, 3); }
  } else { const n = Math.max(2, Math.round((x1 - x0) / 0.15)); for (let i = 1; i < n; i++) p.limb(m, [x0 + ((x1 - x0) * i) / n, y0, z], [x0 + ((x1 - x0) * i) / n, y1, z], r, r, 4); }
  for (const y of mesh ? [y0, y1] : [y0 + 0.12, (y0 + y1) / 2, y1 - 0.12]) p.box(m, x0 - 0.05, x1 + 0.05, y - 0.014, y + 0.014, z - 0.012, z + 0.012);
  if (mesh) for (const x of [x0, x1]) p.box(m, x - 0.014, x + 0.014, y0, y1, z - 0.012, z + 0.012);
});

/** leaves of a wooden gate with sunk panels, from x0 to x1 */
const leaves = (p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, n: number, rows: number[]): void => {
  p.flat(m, x0, x1, y0, y1, z, 0.86);
  for (let k = 0; k < n; k++) {
    const [a, b] = [x0 + ((x1 - x0) * k) / n, x0 + ((x1 - x0) * (k + 1)) / n], c = 0.1, ys = [0, ...rows, 1].map((t) => y0 + (y1 - y0) * t);
    for (const [u, v] of [[a, a + c], [b - c, b]]) p.box(m, u, v, y0, y1, z, z + 0.05);
    ys.forEach((y, i) => p.box(m, a + c, b - c, Math.max(y0, y - (i === 0 ? 0 : c / 2)), Math.min(y1, y + (i === ys.length - 1 ? 0 : c / 2)), z, z + 0.05, true));
    for (let i = 0; i + 1 < ys.length; i++) p.box(m, a + c + 0.07, b - c - 0.07, ys[i] + 0.13, ys[i + 1] - 0.13, z, z + 0.03);
  }
};

/** an opening of a ground floor. `gate`, `door`: wood `m` in the wall; `window`: casement, `shop`: panes with a room; `case`: a shallow box on the wall */
export interface Hole {
  x: number; w: number; lo?: number; hi: number;
  /** round head; `hi` is the crown */
  arch?: boolean;
  /** flat arch that rises so much, `hi` is its crown */
  rise?: number;
  is: 'gate' | 'door' | 'window' | 'shop' | 'open';
  m?: Mat;
  /** fan light over the door: its foot */
  fan?: number;
  /** leaves of the gate and where their panels part, 0 to 1 */
  leaves?: number; parts?: number[];
  kind?: Exclude<DisplayTile, 'vacant'>; unit?: Pt; enter?: boolean; model?: number;
  sash?: [number, number];
  bars?: 'bars' | 'mesh';
  /** frame of stone or plaster: width, colour, how far it stands out; `key`: with a keystone; `ears`: imposts where the arch starts */
  trim?: number; tm?: Mat; td?: number; key?: boolean; ears?: boolean;
  /** depth of the reveal */
  deep?: number;
  /** wooden shutters, open, on both sides */
  shutters?: Mat;
}
export interface GroundOptions {
  wall: Mat;
  /** joints: height of the courses, length of the blocks; 0: smooth */
  h?: number; len?: number; d?: number; gap?: number; from?: number;
  foot?: number; footM?: Mat; footD?: number;
}
/** wall of a ground floor with all its openings */
export const ground = (long: number, top: number, holes: Hole[], o: GroundOptions): Draw => (p) => {
  const wins = holes.map((k): Win => ({ x: k.x, w: k.w, lo: k.lo ?? 0, hi: k.hi, arch: k.arch })), grow = (t: number) => holes.map((k, i): Win => { const g = (k.trim ?? 0) * t; return { ...wins[i], w: k.w + g * 2, hi: k.hi + g, lo: wins[i].lo && k.trim ? wins[i].lo - g : wins[i].lo }; });
  // the sides of the openings reach back to the deepest pane
  const back = Math.max(0.3, ...holes.map((k) => k.deep ?? 0.22)); p.wall(o.wall, 0, long, 0, top, wins, 0, back);
  if (o.h) p.courses(o.wall, 0, long, o.from ?? (o.foot ?? 0) + 0.02, top, 0, o.d ?? 0.035, o.h, grow(1), o.len ?? 0, o.gap ?? 0.05);
  if (o.foot) { const cuts = holes.filter((k) => (k.lo ?? 0) < o.foot! - 0.02).map((k): Pt => [k.x - k.w / 2 - (k.trim ?? 0), k.x + k.w / 2 + (k.trim ?? 0)]).sort((a, b) => a[0] - b[0]); let s = 0; for (const [a, b] of [...cuts, [long, long] as Pt]) { if (a - s > 0.05) { p.box(o.footM ?? o.wall, s, a, 0, o.foot - 0.05, 0, o.footD ?? 0.07); p.box(o.footM ?? o.wall, s, a, o.foot - 0.05, o.foot, 0, (o.footD ?? 0.07) * 0.6, true); } s = Math.max(s, b); } }
  holes.forEach((k, i) => {
    const [x, w, lo, hi] = [k.x, k.w, k.lo ?? 0, k.hi], [a, b] = [x - w / 2, x + w / 2], z = -(k.deep ?? 0.22), m = k.m ?? 'sash#3c2e26', spring = k.arch ? hi - w / 2 : hi - (k.rise ?? 0);
    // a low arch is a part of a circle, a high one the half of an ellipse
    const oval = (k.rise ?? 0) > w * 0.3, flat = (t: number): number => hi - (k.rise ?? 0) * (oval ? 1 - Math.sqrt(Math.max(0, 1 - t * t)) : t * t), n = oval ? 16 : 8, step = (j: number): number => (oval ? -Math.cos((j / n) * Math.PI) : (j / n) * 2 - 1);
    if (k.rise) for (let j = 0; j < n; j++) { const [s, t] = [step(j), step(j + 1)], [u, v] = [x + (s * w) / 2, x + (t * w) / 2]; p.quad(o.wall, [u, flat(s), 0], [v, flat(t), 0], [v, hi, 0], [u, hi, 0]); p.quad(o.wall, [u, flat(s), -back], [v, flat(t), -back], [v, flat(t), 0], [u, flat(s), 0], 0.8); }
    if (k.trim) {
      const t = k.trim, d = k.td ?? 0.09, tm = k.tm ?? o.wall, jamb = k.arch || k.rise ? spring : hi;
      for (const s of [-1, 1]) for (const [e, f, g] of [[0, 0.62, 0.65], [0.62, 1, 1]]) { const [u, v] = [x + s * (w / 2 + t * e), x + s * (w / 2 + t * f)]; p.box(tm, Math.min(u, v), Math.max(u, v), lo ? lo - 0.02 : 0, jamb, 0, d * g); }
      if (k.arch) for (const [e, f, g] of [[0, 0.62, 0.65], [0.62, 1, 1]]) p.arc(tm, x, spring, w / 2 + t * e, w / 2 + t * f, 0, d * g, 0, Math.PI, 16);
      else for (const [e, f, g] of [[0, 0.62, 0.65], [0.62, 1, 1]]) for (let j = 0; j < (k.rise ? n : 1); j++) { const [s, r] = k.rise ? [step(j), step(j + 1)] : [-1, 1], W = w / 2 + t * f, [u, v] = [x + s * W, x + r * W], y = (q: number, c: number): number => flat(q) + t * c * (oval ? Math.sqrt(Math.max(0, 1 - q * q)) : 1); p.quad(tm, [u, y(s, e), d * g], [v, y(r, e), d * g], [v, y(r, f), d * g], [u, y(s, f), d * g]); p.quad(tm, [u, y(s, f), d * g], [v, y(r, f), d * g], [v, y(r, f), 0], [u, y(s, f), 0]); p.quad(tm, [u, y(s, e), 0], [v, y(r, e), 0], [v, y(r, e), d * g], [u, y(s, e), d * g], 0.75); }
      if (lo) p.box(tm, a - t - 0.05, b + t + 0.05, lo - 0.13, lo, 0, d + 0.08, true);
      if (k.ears) for (const s of [-1, 1]) { const u = x + s * (w / 2 + t / 2); p.box(tm, u - t / 2 - 0.05, u + t / 2 + 0.05, spring - 0.16, spring, 0, d + 0.06, true); p.box(tm, u - t / 2 - 0.05, u + t / 2 + 0.05, 0, 0.5, 0, d + 0.05, true); }
      if (k.key) p.prism(tm, [[x - 0.11, hi - 0.03], [x + 0.11, hi - 0.03], [x + 0.18, hi + t + 0.12], [x - 0.18, hi + t + 0.12]], 0, d + 0.08);
    }
    if (k.is === 'gate' || k.is === 'door') {
      const fan = k.fan ?? (k.arch ? 0 : 0), end = fan || (k.arch || k.rise ? spring : hi);
      leaves(p, m, a, b, 0.03, end, z, k.leaves ?? (w > 1.3 ? 2 : 1), k.parts ?? [0.3, 0.72]); p.box('#8a877f', a, b, 0, 0.05, z - 0.05, 0.03, true);
      if (fan) { p.box(m, a, b, fan - 0.05, fan + 0.09, z, z + 0.08, true); const g: Win = { x, w: w - 0.04, lo: fan + 0.09, hi: hi - 0.02, arch: k.arch }; if (k.arch && fan + 0.09 >= spring - 0.02) { const r = w / 2 - 0.02; for (let j = 0; j < 12; j++) { const [s, t] = [(j / 12) * Math.PI, ((j + 1) / 12) * Math.PI]; p.tri('#33424a', [x, spring, z], [x + Math.cos(s) * r, spring + Math.sin(s) * r, z], [x + Math.cos(t) * r, spring + Math.sin(t) * r, z]); } p.arc(m, x, spring, r - 0.07, r, z, z + 0.05, 0, Math.PI, 14); p.arc(m, x, spring, r * 0.3, r * 0.3 + 0.05, z, z + 0.05, 0, Math.PI, 8); for (const t of [0.25, 0.5, 0.75]) p.limb(m, [x + Math.cos(t * Math.PI) * r * 0.3, spring + Math.sin(t * Math.PI) * r * 0.3, z + 0.03], [x + Math.cos(t * Math.PI) * r, spring + Math.sin(t * Math.PI) * r, z + 0.03], 0.025, 0.025, 4); } else p.pane(g, z, m, w > 1.3 ? 3 : 2, 1, 0.06); }
      else if (k.arch) { const r = w / 2; for (let j = 0; j < 12; j++) { const [s, t] = [(j / 12) * Math.PI, ((j + 1) / 12) * Math.PI]; p.tri(m, [x, spring, z], [x + Math.cos(s) * r, spring + Math.sin(s) * r, z], [x + Math.cos(t) * r, spring + Math.sin(t) * r, z], 0.88); } p.arc(m, x, spring, r - 0.14, r, z, z + 0.05, 0, Math.PI, 14); p.box(m, a, b, spring - 0.06, spring + 0.06, z, z + 0.06, true); p.box(m, x - 0.07, x + 0.07, spring, hi - 0.1, z, z + 0.05); }
      else if (k.rise) p.flat(m, a, b, spring, hi, z, 0.86);
      p.curve(() => p.ball('metal#b08d4e', [x + (w > 1.3 ? 0.1 : w * 0.34), 1.08, z + 0.09], 0.035, 6));
    } else if (k.is === 'window') {
      p.casement(wins[i], z, m, ...(k.sash ?? [2, 2])); if (!k.trim) p.box(o.wall, a - 0.06, b + 0.06, lo - 0.09, lo, 0, 0.09, true);
    } else if (k.is === 'shop') {
      const foot = Math.max(lo, 0.04), opt = { frame: m, model: k.model, unit: k.unit ?? [a, b] as Pt, seed: chance(i, long) }, c = 0.06;
      if (k.arch) { p.shop(k.kind ?? 'generic', a, b, foot, hi, z, { ...opt, door: k.enter, arch: w / 2 }); p.arc(m, x, spring, w / 2 - c, w / 2, z, z + 0.08, 0, Math.PI, 14); if (!lo) p.box(m, a, b, spring - 0.04, spring + 0.04, z, z + 0.07, true); }
      else p.shop(k.kind ?? 'generic', a, b, foot, hi, z, { ...opt, door: k.enter });
      for (const u of k.enter ? [a + c / 2, x, b - c / 2] : w > 2.6 ? [a + c / 2, x, b - c / 2] : [a + c / 2, b - c / 2]) p.box(m, u - c / 2, u + c / 2, foot, spring - 0.01, z, z + 0.08);
      p.box(m, a, b, foot, foot + 0.08, z, z + 0.09, true); if (!k.arch && !k.rise) p.box(m, a, b, hi - 0.08, hi, z, z + 0.08); if (k.enter && hi > 2.7) p.box(m, a, b, 2.25, 2.33, z, z + 0.08, true);
    }
    if (k.bars) grille(p, a + 0.02, b - 0.02, lo + 0.02, hi - (k.arch ? w / 2 : 0.02), -0.04, k.bars === 'mesh');
    if (k.shutters) for (const s of [-1, 1]) { const u = x + s * (w / 2 + (k.trim ?? 0) + w * 0.25), h = w * 0.24; p.box(k.shutters, u - h, u + h, lo, hi, 0.03, 0.08, true); for (const [c, e] of [[lo + 0.1, (lo + hi) / 2 - 0.05], [(lo + hi) / 2 + 0.05, hi - 0.1]]) p.box(k.shutters, u - h + 0.08, u + h - 0.08, c, e, 0.08, 0.1); }
  });
};

/** a bay on a corbel: width at the wall and in front (the same for a square one), depth; storeys [foot, head]; windows of each [sill, head]; widths of the windows in front and in the slanting sides */
export interface Bay {
  w: number; face: number; d: number;
  /** so many faces round a curve instead of three */
  round?: number;
  rows: Pt[]; wins: Pt[]; front: number; side: number;
  /** lights in front, side by side */
  parts?: number;
  wall: Mat; trim: Mat; sash: Mat;
  /** height of the corbel below, of the roof above; what the roof is made of */
  foot: number; cap: number; roof?: Mat;
  /** depth of the ledges, moulded frames round the windows */
  ledge?: number; frame?: number;
  /** panels under the windows */
  panels?: Mat;
  grid?: [number, number];
}
export const bayPath = (o: Bay): Pt[] => o.round
  ? Array.from({ length: o.round + 1 }, (_, i): Pt => { const a = Math.PI * (i / o.round!), s = -Math.cos(a), f = (o.face / o.w); return [(o.w / 2) * Math.sign(s) * Math.pow(Math.abs(s), 1 / (1 + f * 0.6)), o.d * Math.pow(Math.sin(a), 0.62)]; })
  : o.face >= o.w - 0.01 ? [[-o.w / 2, 0], [-o.w / 2, o.d], [o.w / 2, o.d], [o.w / 2, 0]] : [[-o.w / 2, 0], [-o.face / 2, o.d], [o.face / 2, o.d], [o.w / 2, 0]];
export const bay = (o: Bay): Draw => (p, { x0: x }) => {
  const q = new Part(), path = bayPath(o), l = o.ledge ?? 0.12, mid = (path.length - 2) / 2, f = o.frame ?? 0.09;
  for (let e = 0; e + 1 < path.length; e++) q.on(path[e], path[e + 1], (s, long) => o.rows.forEach(([y0, y1], k) => {
    const main = Math.abs(e - mid) < 0.6, [lo, hi] = o.wins[k] ?? [0, 0], w = Math.min(main ? o.front : o.side, long - 0.12), n = main ? o.parts ?? 1 : 1, post = 0.12, one = (w - (n - 1) * post) / n;
    const list = o.wins[k] && w > 0.22 ? Array.from({ length: n }, (_, i): Win => ({ x: long / 2 - w / 2 + one / 2 + i * (one + post), w: one, lo, hi })) : [];
    s.wall(o.wall, 0, long, y0, y1, list, 0, 0.16);
    for (const v of list) s.casement(v, -0.13, o.sash, ...(o.grid ?? [one > 0.7 ? 2 : 1, 2]) as [number, number]);
    if (list.length && f) { const [a, b] = [long / 2 - w / 2, long / 2 + w / 2]; for (const [u, v] of [[a - Math.min(f, a), a], [b, b + Math.min(f, long - b)]]) if (v - u > 0.02) s.box(o.trim, u, v, lo, hi + f, 0, 0.05); s.box(o.trim, a, b, hi, hi + f, 0, 0.05); s.box(o.trim, Math.max(0, a - f - 0.04), Math.min(long, b + f + 0.04), lo - 0.1, lo, 0, 0.1, true); }
    if (o.panels && list.length && lo - y0 > 0.45) s.box(o.panels, long / 2 - w / 2, long / 2 + w / 2, y0 + 0.24, lo - 0.18, 0, 0.03, true);
  }));
  const [y0, y1] = [o.rows[0][0], o.rows[o.rows.length - 1][1]];
  for (const [y] of o.rows) q.run(path, [[0, y - 0.1], [l * 0.6, y - 0.06], [l, y + 0.02], [l, y + 0.1], [l * 0.3, y + 0.16], [0, y + 0.2]], o.trim);
  q.run(path, [[0, y1 - 0.26], [l * 0.7, y1 - 0.18], [l * 1.7, y1 - 0.06], [l * 1.7, y1 + 0.02], [0, y1 + 0.05]], o.trim);
  // underneath: the outline draws in to a point on the wall in a hollow and a round; above: the slope of sheet metal
  const ring = (k: number, y: number): V3[] => path.map(([u, v]): V3 => [u * (0.42 + 0.58 * k), y, v * k]), low = [[1, 0], [0.94, 0.16], [0.7, 0.36], [0.55, 0.62], [0.3, 0.84], [0.04, 1]];
  q.curve(() => { for (let k = 0; k + 1 < low.length; k++) { const [A, B] = [ring(low[k][0], y0 - low[k][1] * o.foot), ring(low[k + 1][0], y0 - low[k + 1][1] * o.foot)]; for (let i = 0; i + 1 < path.length; i++) q.quad(o.trim, B[i], B[i + 1], A[i + 1], A[i], 0.95); } });
  q.quad(o.trim, ...([ring(1, y0 - 0.1)[0], ring(1, y0 - 0.1)[path.length - 1], [path[path.length - 1][0], y0 - 0.1, 0.01], [path[0][0], y0 - 0.1, 0.01]] as [V3, V3, V3, V3]));
  const grown = path.map(([u, v]): Pt => [u * (1 + (l * 3) / o.w), v ? v + l * 1.7 : 0]); for (let i = 0; i + 1 < path.length; i++) { const [a, b] = [grown[i], grown[i + 1]]; q.quad(o.roof ?? 'metal#7c8286', [a[0], y1 + 0.03, a[1]], [b[0], y1 + 0.03, b[1]], [b[0] * 0.86, y1 + o.cap, 0], [a[0] * 0.86, y1 + o.cap, 0]); }
  p.add(q, x, 0, 0);
};

/** iron lantern on a scrolled arm before the wall */
export const lantern = (y: number, out = 0.75, h = 0.62): Draw => (p, { x0: x }) => {
  p.limb(IRON, [x, y, 0], [x, y + 0.06, out], 0.022, 0.018, 5); p.detail(0.05, () => { p.limb(IRON, [x, y - 0.5, 0.02], [x, y - 0.12, out * 0.5], 0.016, 0.014, 4); p.limb(IRON, [x, y - 0.12, out * 0.5], [x, y + 0.03, out * 0.72], 0.014, 0.012, 4); });
  const t = y + 0.02; p.lathe(IRON, [[0.03, t - h * 0.98], [0.1, t - h * 0.9]], x, out, 6); p.lathe('glow#f2e4be', [[0.1, t - h * 0.9], [0.17, t - h * 0.34]], x, out, 6); p.lathe(IRON, [[0.2, t - h * 0.34], [0.17, t - h * 0.28], [0.06, t - h * 0.1], [0.07, t - h * 0.04], [0, t + 0.08]], x, out, 6);
};
/** panels in thin frames on a wall: [middle, width, foot, head] */
export const sunk = (list: Array<[number, number, number, number]>, m: Mat, edge: Mat, d = 0.035, f = 0.07): Draw => (p) => { for (const [x, w, a, b] of list) { const [l, r] = [x - w / 2, x + w / 2]; p.box(m, l + f, r - f, a + f, b - f, 0, d * 0.4, true); for (const [u, v, e, g] of [[l, r, a, a + f], [l, r, b - f, b], [l, l + f, a + f, b - f], [r - f, r, a + f, b - f]]) p.box(edge, u, v, e, g, 0, d, true); } };

/** plants in a flower box from x0 to x1: loose leaves at all angles over a dark heart, small blossoms between them; `y` the soil, `z` the middle, `d` half the depth, `h` how high they stand */
export const plants = (q: Part, x0: number, x1: number, y: number, z: number, d: number, h: number, seed: number, flower?: Mat): void => q.detail(0.05, () => {
  const n = Math.round((x1 - x0) * 150), GREENS: Mat[] = ['#4b5d33', '#5c6f3d', '#3f5030', '#6b7b48'];
  for (let i = 0; i < n; i++) {
    const [a, b, c, e, f] = [1, 2, 3, 4, 5].map((k) => chance(i, seed * 7 + k)), t = (i + a) / n, hill = 0.62 + 0.38 * Math.sin(t * 9 + seed), out = b * 2 - 1, x = x0 + (x1 - x0) * t, y0 = y + h * hill * (0.08 + 0.72 * c * (1 - 0.35 * Math.abs(out))), z0 = z + out * d;
    const turn = e * Math.PI * 2, up = 0.25 + f * 0.9 - (Math.abs(out) > 0.6 ? 0.55 : 0), l = 0.08 + 0.07 * a, w = l * 0.4, u: V3 = [Math.cos(turn) * Math.cos(up), Math.sin(up), Math.sin(turn) * Math.cos(up)], v: V3 = [-Math.sin(turn), 0, Math.cos(turn)], P = (s: number, r: number, drop = 0): V3 => [x + u[0] * s + v[0] * r, y0 + u[1] * s - drop, z0 + u[2] * s + v[2] * r], [foot, L, R, tip] = [P(0, 0), P(l * 0.5, w), P(l * 0.5, -w), P(l, 0, l * 0.18)], m = GREENS[Math.floor(chance(i, seed + 11) * 4)];
    for (const [r, s, o] of [[foot, L, tip], [foot, tip, R]]) { q.tri(m, r, s, o); q.tri(m, r, o, s); }
    if (flower && i % 7 === 0) { const c0 = P(l * 0.7, 0, -0.02), r = 0.016 + 0.01 * b; for (let k = 0; k < 4; k++) { const g = (k * Math.PI) / 2, o: V3 = [c0[0] + Math.cos(g) * r, c0[1], c0[2] + Math.sin(g) * r], p: V3 = [c0[0] + Math.cos(g + Math.PI / 2) * r, c0[1], c0[2] + Math.sin(g + Math.PI / 2) * r]; q.tri(flower, p, o, [c0[0], c0[1] + r, c0[2]]); q.tri(flower, o, p, [c0[0], c0[1] - r, c0[2]]); } }
  }
});

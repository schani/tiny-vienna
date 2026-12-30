import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { curl } from './boersegasseF';
import { opening, type Hole } from './herrengassePieces';
import { carve, roofed } from './ringKit';
import { ledge } from './suedwestKit';
import type { Place } from '../plan';

/** What the corner houses of the textile quarter share: the dress of a window written as data, bays with three sides, balconies. */

/** wall below the zero on a slope */
export const deep = (q: Part, m: Mat, a: number, b: number, d: number): void => { q.box(m, a, b, -1.6, -0.2, -0.3, d); };

export interface Dress {
  /** half the clear width, lower and upper edge of the glass */
  h: number; lo: number; hi: number;
  /** moulded frame: width, depth */
  f?: [number, number];
  /** piers beside the frame: width, depth, head */
  pier?: { w: number; d: number; cap?: 'ionic' | 'leaves' | 'plain'; flutes?: number; foot?: number };
  /** long brackets under the hood: height */
  con?: number;
  /** height of the frieze with carving */
  fz?: number;
  /** upper edge of the straight part of the hood */
  top?: number; out?: number; rise?: number; round?: boolean;
  /** half the width of the hood, and where its brackets stand, when they are not those of the frame */
  eave?: number; stand?: number;
  /** field in the gable */
  field?: Mat;
  /** below the sill: balusters, sunk field, plain, carved */
  ap?: { y: number; as: 'bal' | 'panel' | 'plain' | 'carve'; d?: number };
  /** head on the frame */
  key?: 'head' | 'scroll' | 'rose';
}
const seen = new Map<Dress, number>(); let count = 0;
const id = (o: Dress): number => { let n = seen.get(o); if (n === undefined) seen.set(o, (n = count++)); return n; };

export const ionicCap = (t: Part, m: Mat, x: number, y: number, w: number, d: number): void => { t.box(m, x - w / 2 - 0.05, x + w / 2 + 0.05, y - 0.07, y, 0, d + 0.07); t.box(m, x - w / 2 - 0.02, x + w / 2 + 0.02, y - 0.17, y - 0.07, 0, d + 0.03); t.detail(0.07, () => { for (const s of [-1, 1] as const) curl(t, x + s * (w / 2 + 0.03), y - 0.16, d - 0.02, 0.1, s, 0.08, 1.4, m); }); };
export const leafCap = (t: Part, m: Mat, x: number, y: number, w: number, d: number): void => { t.box(m, x - w / 2 - 0.06, x + w / 2 + 0.06, y - 0.07, y, 0, d + 0.09); t.box(m, x - w / 2 + 0.01, x + w / 2 - 0.01, y - w * 1.15, y - 0.07, 0, d); t.box(m, x - w / 2 - 0.02, x + w / 2 + 0.02, y - w * 1.15 - 0.05, y - w * 1.15, 0, d + 0.02); t.detail(0.08, () => { for (const u of [-0.33, 0, 0.33]) leaf(t, m, [x + u * w, y - w * 1.13], [x + u * w * 1.35, y - w * 0.5], w * 0.34, d, 0.06, 0, true); for (const s of [-1, 1] as const) curl(t, x + s * w * 0.42, y - w * 0.3, d, w * 0.2, s, 0.05, 1.2, m); }); };
/** pier with foot and head */
export const pier = (t: Part, m: Mat, x: number, w: number, y0: number, y1: number, d: number, cap: 'ionic' | 'leaves' | 'plain' = 'plain', o: { flutes?: number; foot?: number; dark?: Mat } = {}): void => {
  const f = o.foot ?? 0.24; t.box(m, x - w / 2, x + w / 2, y0, y1 - 0.02, 0, d); if (f) { t.box(m, x - w / 2 - 0.05, x + w / 2 + 0.05, y0, y0 + f * 0.6, 0, d + 0.05); t.box(m, x - w / 2 - 0.025, x + w / 2 + 0.025, y0 + f * 0.6, y0 + f, 0, d + 0.025); }
  if (cap === 'ionic') ionicCap(t, m, x, y1, w, d); else if (cap === 'leaves') leafCap(t, m, x, y1, w, d); else { t.box(m, x - w / 2 - 0.05, x + w / 2 + 0.05, y1 - 0.09, y1, 0, d + 0.05); t.box(m, x - w / 2 - 0.025, x + w / 2 + 0.025, y1 - 0.2, y1 - 0.14, 0, d + 0.025); }
  if (o.flutes) t.detail(0.05, () => { const n = o.flutes!, s = (w - 0.08) / n, top = y1 - (cap === 'leaves' ? w * 1.25 : 0.32); for (let k = 0; k < n; k++) t.flat(o.dark ?? m, x - w / 2 + 0.04 + (k + 0.25) * s, x - w / 2 + 0.04 + (k + 0.75) * s, y0 + f + 0.12, top, d + 0.004, 0.8); });
};
/** light baluster: four sides toward the street, the belly low */
const turnedPost = (t: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number): void => { const h = y1 - y0; t.detail(0.14, () => t.curve(() => t.lathe(m, [[r * 0.7, y0], [r, y0 + h * 0.3], [r * 0.45, y0 + h * 0.8], [r * 0.75, y1]], x, z, 4, -Math.PI / 2, Math.PI / 2))); };
/** row of balusters between two pedestals, open or before the wall */
export const parapet = (t: Part, m: Mat, a: number, b: number, y0: number, y1: number, d: number, step = 0.24): void => { t.box(m, a, b, y1 - 0.13, y1, d - 0.22, d); t.box(m, a, b, y0, y0 + 0.09, d - 0.22, d); const n = Math.max(1, Math.round((b - a) / step)), r = Math.min(0.075, step * 0.32); for (let k = 0; k < n; k++) turnedPost(t, m, a + ((k + 0.5) * (b - a)) / n, d - 0.11, y0 + 0.09, y1 - 0.13, r); };

/** dress of one window, centre x, `z` out of the wall */
export const window = (q: Part, m: Mat, x: number, o: Dress, z = 0): void => stamp(q, `textil ${id(o)} ${m}`, x, 0, z, (t) => {
  const { h, lo, hi, f = [0.14, 0.06], con, out = 0.4 } = o, e = h + f[0], w = o.pier ? e + o.pier.w : e;
  if (f[0]) { panel(t, m, -e, e, lo, hi + f[0], 0, f[0], f[1]); if (f[0] > 0.12) panel(t, m, -e, e, lo, hi + f[0], 0, 0.045, f[1] + 0.035); }
  if (o.pier) for (const s of [-1, 1]) pier(t, m, s * (e + o.pier.w / 2), o.pier.w, lo, hi + f[0], o.pier.d, o.pier.cap ?? 'plain', { flutes: o.pier.flutes, foot: o.pier.foot });
  if (o.ap) { const { y, as, d = 0.12 } = o.ap; if (as === 'bal') { for (const s of [-1, 1]) t.box(m, s * (h + 0.16) - 0.16, s * (h + 0.16) + 0.16, y, lo - 0.03, 0, d + 0.04); parapet(t, m, -h, h, y, lo - 0.03, d); } else if (as === 'panel') { t.box(m, -e, e, y, lo - 0.1, 0, d * 0.5); panel(t, m, -e + 0.1, e - 0.1, y + 0.08, lo - 0.18, d * 0.5, 0.06, 0.04); } else { t.box(m, -e, e, y, lo - 0.1, 0, d * 0.6); if (as === 'carve') carve(t, m, 0, (y + lo - 0.1) / 2, h * 0.9, (lo - 0.1 - y) * 0.6, d * 0.6, false); } }
  ledge(t, m, w + 0.06, lo, Math.max(0.14, (o.ap?.d ?? 0) + 0.07));
  if (o.top !== undefined) {
    const y1 = o.top, base = hi + f[0]; if (o.fz) carve(t, m, 0, (base + y1 - 0.24) / 2, h * 0.92, o.fz, 0.06, false);
    if (con) for (const s of [-1, 1]) { const c = s * (o.stand ?? w + 0.1); scroll(t, m, c, y1 - 0.24 - con, y1 - 0.24, 0, out * 0.72, 0.17); t.detail(0.09, () => leaf(t, m, [c, y1 - 0.24 - con * 0.9], [c, y1 - 0.24 - con * 1.55], 0.15, 0.04, 0.08, 0, true)); }
    roofed(t, m, o.eave ? o.eave - 0.42 : w - 0.2, base, y1, { out, rise: o.rise, round: o.round, brackets: 0 });
    if (o.rise && o.field) { const c = o.eave ? o.eave - 0.2 : w + 0.02, r = o.rise; t.prism(o.field, o.round ? [[-c, y1], [c, y1], [c * 0.6, y1 + r * 0.62], [0, y1 + r * 0.94], [-c * 0.6, y1 + r * 0.62]] : [[-c, y1], [c, y1], [0, y1 + r * 0.92]], 0, 0.12); t.detail(0.09, () => { rosette(t, m, 0, y1 + o.rise! * 0.42, 0.12, Math.min(0.2, o.rise! * 0.34)); for (const s of [-1, 1]) leaf(t, m, [s * 0.12, y1 + 0.12], [s * c * 0.72, y1 + 0.08], o.rise! * 0.3, 0.12, 0.05, 0, true); }); }
  }
  if (o.key === 'head') mask(t, m, 0, hi + 0.16, 0.1, 0.36); else if (o.key === 'scroll') scroll(t, m, 0, hi - 0.02, hi + 0.4, 0, 0.2, 0.2); else if (o.key === 'rose') t.detail(0.09, () => { rosette(t, m, 0, hi + 0.2, 0.06, 0.18); for (const s of [-1, 1]) leaf(t, m, [s * 0.08, hi + 0.2], [s * h * 0.8, hi + 0.18], 0.14, 0.06, 0.05, 0, true); });
});

/** keystone and springers of a round-headed window in a banded wall */
export const archKey = (q: Part, m: Mat, x: number, w: number, hi: number, o: { r?: number; head?: boolean; z?: number } = {}): void => stamp(q, `textil key ${m}${w}${hi}${JSON.stringify(o)}`, x, 0, o.z ?? 0, (t) => { const r = o.r ?? 0.2; t.prism(m, [[-0.13, hi - 0.02], [0.13, hi - 0.02], [0.2, hi + r + 0.34], [-0.2, hi + r + 0.34]], 0, 0.2); t.box(m, -0.24, 0.24, hi + r + 0.34, hi + r + 0.42, 0, 0.24); if (o.head) mask(t, m, 0, hi + 0.2, 0.2, 0.42); else scroll(t, m, 0, hi + 0.02, hi + r + 0.3, 0.18, 0.1, 0.17); for (const s of [-1, 1]) t.box(m, s * (w / 2 + r * 0.5) - r * 0.62, s * (w / 2 + r * 0.5) + r * 0.62, hi - w / 2 - 0.08, hi - w / 2 + 0.06, 0, 0.13); });

/** balcony of stone on scrolls: floor at y */
export const stoneBalcony = (q: Part, m: Mat, a: number, b: number, y: number, d: number, at: readonly number[], o: { posts?: readonly number[]; h?: number; con?: number; shade?: Mat; iron?: Mat; z?: number } = {}): void => {
  const z = o.z ?? 0, h = o.h ?? 0.95, con = o.con ?? 0.9, dark = o.shade ?? m;
  q.run([[a, z], [a, z + d], [b, z + d], [b, z]], [[-0.16, y - 0.34], [-0.06, y - 0.26], [-0.03, y - 0.2], [0.04, y - 0.06], [0.04, y], [-0.1, y]], m); q.quad(dark, [a + 0.14, y - 0.34, z], [b - 0.14, y - 0.34, z], [b - 0.14, y - 0.34, z + d - 0.14], [a + 0.14, y - 0.34, z + d - 0.14], 0.66); q.quad(m, [a, y, z + d], [b, y, z + d], [b, y, z], [a, y, z]);
  for (const x of at) { scroll(q, m, x, y - 0.34 - con, y - 0.34, z, d * 0.82, 0.32); q.detail(0.1, () => leaf(q, m, [x, y - 0.34 - con * 0.8], [x, y - 0.4 - con * 1.35], 0.28, z + 0.03, 0.12, 0, true)); }
  const side = (p: Pt2, r: Pt2, posts: readonly number[]): void => q.on(p, r, (t, l) => {
    if (o.iron) { const i = o.iron; t.box(i, 0, l, y + h - 0.04, y + h, -0.04, 0); t.box(i, 0, l, y + 0.07, y + 0.1, -0.03, -0.01); t.detail(0.04, () => { const n = Math.max(2, Math.round(l / 0.13)); for (let k = 0; k <= n; k++) t.box(i, (k * l) / n - 0.008, (k * l) / n + 0.008, y, y + h, -0.028, -0.012); for (let k = 0; k < Math.floor(l / 0.52); k++) for (const s of [-1, 1] as const) curl(t, (k + 0.5) * 0.52 + s * 0.1, y + h * 0.45, -0.02, 0.12, s, 0.02, 1.2, i); }); return; }
    const e = [0.17, ...posts, l - 0.17]; for (const x of e) { t.box(m, x - 0.17, x + 0.17, y, y + h - 0.1, -0.34, 0); t.box(m, x - 0.21, x + 0.21, y + h - 0.1, y + h, -0.38, 0.04); } for (let k = 0; k + 1 < e.length; k++) parapet(t, m, e[k] + 0.17, e[k + 1] - 0.17, y, y + h - 0.02, -0.04, 0.26); });
  side([a, z], [a, z + d], []); side([a, z + d], [b, z + d], (o.posts ?? []).map((x) => x - a)); side([b, z + d], [b, z], []);
};

/** wall of a bay with three (or more) sides, `pts` from left to right as [x, z] */
export interface BayWall { y0: number; y1: number; wall: Mat; trim: Mat; holes: (i: number, l: number) => Hole[] }
export const bayWalls = (q: Part, pts: readonly Pt2[], w: BayWall): void => { for (let i = 0; i + 1 < pts.length; i++) q.on(pts[i], pts[i + 1], (t, l) => { const hs = w.holes(i, l); t.wall(w.wall, 0, l, w.y0, w.y1, hs.map((h) => ({ x: h.x, w: h.w, lo: h.lo, hi: h.hi, arch: h.arch })), 0, 0.3); for (const h of hs) opening(t, h, w.trim); }); };
/** flat top or underside of a bay */
export const deck = (q: Part, m: Mat, pts: readonly Pt2[], y: number, up: boolean, light = 1): void => { for (let i = 1; i + 1 < pts.length; i++) { const p = (k: number): V3 => [pts[k][0], y, pts[k][1]]; if (up) q.tri(m, p(0), p(i), p(i + 1), light); else q.tri(m, p(0), p(i + 1), p(i), light); } };
/** moulding round a bay */
export const round = (q: Part, m: Mat, pts: readonly Pt2[], y0: number, y1: number, d: number, teeth = false): void => { const h = y1 - y0; q.run([...pts], [[0, y0], [d * 0.24, y0 + h * 0.1], [d * 0.3, y0 + h * 0.36], [d * 0.62, y0 + h * 0.46], [d * 0.7, y0 + h * 0.7], [d * 0.95, y0 + h * 0.84], [d, y1], [-0.04, y1 + 0.05]], m); if (teeth) for (let i = 0; i + 1 < pts.length; i++) q.on(pts[i], pts[i + 1], (t, l) => t.detail(0.06, () => t.dentils(m, 0.05, l - 0.05, y0 + h * 0.2, y0 + h * 0.44, 0, d * 0.55, 0.14))); };

/** the same storeys, bands and pieces for a neighbour whose zero lies `d` lower */
export const lift = (d: number): { up: <X>(r: X) => X; raise: (f: (p: Part, a: Place) => void) => (p: Part, a: Place) => void } => {
  const up = <X>(r: X): X => (Array.isArray(r) ? r.map(up) : r && typeof r === 'object' ? Object.fromEntries(Object.entries(r).map(([k, v]) => [k, k === 'y' ? (Array.isArray(v) ? v.map((n: number) => n + d) : (v as number) + d) : k === 'lo' || k === 'hi' ? (v as number) + d : typeof v === 'object' && k !== 'sash' ? up(v) : v])) : r) as X;
  return { up, raise: (f) => (p, a) => { const t = new Part(); f(t, a); p.add(t, 0, d, 0); } };
};
/** main cornice drawn along a line of points, with teeth and scrolled brackets under it, so that it may stop, jump and turn a corner */
export const eaves = (q: Part, m: Mat, pts: Pt2[], y: { teeth: [number, number]; con: [number, number]; top: number }, d = 1.1, step = 0.72): void => {
  const [t0, t1] = y.teeth, [b0, b1] = y.con; q.run(pts, [[0, t0 - 0.16], [0.06, t0 - 0.12], [0.08, t0], [0.05, t0 + 0.01], [0.05, t1 - 0.02], [0.24, t1], [0.3, t1 + 0.08], [0.08, t1 + 0.12], [0.08, b1 - 0.1], [d * 0.72, b1], [d * 0.78, b1 + 0.08], [d * 0.9, b1 + 0.1], [d * 0.9, b1 + (y.top - b1) * 0.55], [d * 0.97, y.top - 0.14], [d, y.top], [-0.5, y.top + 0.08]], m);
  for (let i = 0; i + 1 < pts.length; i++) q.on(pts[i], pts[i + 1], (t, l) => {
    if (l < 0.5) return; t.detail(0.1, () => { const n = Math.round(l / 0.34); for (let k = 0; k < n; k++) t.box(m, ((k + 0.25) * l) / n, ((k + 0.75) * l) / n, t0 + 0.06, t1, 0.05, 0.22); });
    const n = Math.max(1, Math.round(l / step)); for (let k = 0; k < n; k++) stamp(t, `textil console ${m}${b0}${b1}${d}`, ((k + 0.5) * l) / n, 0, 0, (u) => { scroll(u, m, 0, b0, b1 - 0.06, 0.06, d * 0.6, 0.24); u.box(m, -0.17, 0.17, b1 - 0.1, b1, 0.06, d * 0.7); u.detail(0.1, () => leaf(u, m, [0, b1 - 0.2], [0, b0 + 0.1], 0.22, d * 0.42, 0.08, 0, true)); });
  });
};
/** upright field with a carved plant */
export const plantField = (q: Part, m: Mat, x: number, w: number, y0: number, y1: number, z: number): void => stamp(q, `textil plant ${m}${w}${y0}${y1}`, x, 0, z, (t) => { panel(t, m, -w / 2, w / 2, y0, y1, 0, 0.06, 0.05); t.detail(0.1, () => { const h = y1 - y0, c = (y0 + y1) / 2; mask(t, m, 0, c + h * 0.08, 0.02, h * 0.17); for (const s of [-1, 1]) { leaf(t, m, [s * w * 0.05, y0 + h * 0.1], [s * w * 0.34, y0 + h * 0.36], w * 0.26, 0.01, 0.06, s * 0.06, true); leaf(t, m, [s * w * 0.3, c - h * 0.08], [s * w * 0.12, c + h * 0.02], w * 0.2, 0.01, 0.05, 0, true); leaf(t, m, [s * w * 0.1, c + h * 0.16], [s * w * 0.36, y1 - h * 0.1], w * 0.26, 0.01, 0.06, -s * 0.06, true); } }); });
/** fluted column with a ring at its foot and an ionic head, free before the wall */
export const column = (q: Part, m: Mat, shade: Mat, x: number, z: number, r: number, y0: number, y1: number): void => stamp(q, `textil column ${m}${r}${y0}${y1}`, x, 0, z, (t) => {
  t.box(m, -r * 1.5, r * 1.5, y0, y0 + 0.08, -r * 1.5, r * 1.5, true); t.lathe(m, [[r * 1.42, y0 + 0.08], [r * 1.45, y0 + 0.15], [r * 1.12, y0 + 0.2], [r * 1.25, y0 + 0.28], [r, y0 + 0.34], [r * 0.86, y1 - 0.24], [r * 1.02, y1 - 0.2]], 0, 0, 14);
  t.detail(0.05, () => { for (let k = 0; k < 8; k++) { const a = -1.4 + k * 0.4; t.limb(shade, [Math.sin(a) * r * 1.0, y0 + 0.44, Math.cos(a) * r * 1.0], [Math.sin(a) * r * 0.875, y1 - 0.34, Math.cos(a) * r * 0.875], r * 0.075, r * 0.065, 4); } });
  t.box(m, -r * 1.3, r * 1.3, y1 - 0.08, y1, -r * 1.3, r * 1.3, true); t.box(m, -r * 0.95, r * 0.95, y1 - 0.22, y1 - 0.08, -r * 1.05, r * 1.05, true); for (const s of [-1, 1]) t.arc(m, s * r * 1.05, y1 - 0.17, 0, r * 0.5, -r * 1.05, r * 1.18, 0, Math.PI * 2, 9);
});
/** woman lying on the back of an arch, s: which side */
export const spandrelWoman = (q: Part, m: Mat, x: number, y: number, z: number, s: 1 | -1): void => stamp(q, `textil woman ${m}${s}`, x, y, z, (u) => { u.limb(m, [0, -0.1, 0.08], [s * 0.18, 0.36, 0.1], 0.14, 0.12, 6); u.ball(m, [s * 0.2, 0.58, 0.12], [0.09, 0.115, 0.1], 7); u.limb(m, [s * 0.1, 0.3, 0.12], [-s * 0.36, 0.42, 0.12], 0.05, 0.035, 5); u.limb(m, [s * 0.2, 0.34, 0.1], [s * 0.42, 0.06, 0.12], 0.05, 0.04, 5); u.limb(m, [0, -0.08, 0.08], [s * 0.34, -0.5, 0.06], 0.13, 0.05, 6); u.box(m, -s * 0.42 - 0.12, -s * 0.42 + 0.12, 0.2, 0.62, 0.03, 0.1); u.detail(0.1, () => { leaf(u, m, [s * 0.24, 0.3], [s * 0.62, 0.42], 0.26, 0.02, 0.09, 0.05, true); leaf(u, m, [s * 0.26, 0.1], [s * 0.56, -0.24], 0.24, 0.02, 0.08, 0, true); leaf(u, m, [s * 0.36, -0.46], [s * 0.42, -1.0], 0.2, 0.02, 0.07, 0, true); }); });
/** blocks at a corner, long and short in turn, from x to the side dir */
export const cornerBlocks = (q: Part, m: Mat, x: number, dir: number, z: number, y0: number, y1: number, o: { h?: number; long?: number; short?: number; d?: number } = {}): void => { const { h: hh = 0.44, long = 0.7, short = 0.42, d = 0.08 } = o, n = Math.round((y1 - y0) / hh), h = (y1 - y0) / n; for (let k = 0; k < n; k++) { const w = k % 2 ? short : long; q.box(m, dir > 0 ? x : x - w, dir > 0 ? x + w : x, y0 + k * h + 0.03, y0 + (k + 1) * h - 0.03, z, z + d); } };
/** place on the scale of the axes, for `out` and members */
export const onAxes = (xs: readonly number[], x: number, L: number): number => { if (x <= xs[0]) return -1 + x / xs[0]; for (let i = 0; i + 1 < xs.length; i++) if (x <= xs[i + 1]) return i + (x - xs[i]) / (xs[i + 1] - xs[i]); return xs.length - 1 + (x - xs[xs.length - 1]) / (L - xs[xs.length - 1]); };

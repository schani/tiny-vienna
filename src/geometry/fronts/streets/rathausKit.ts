import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { scroll } from '../../heroes/palaceKit';
import { leaf, mask } from '../../heroes/ringOrnament';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember, FrontPlan, FrontRow, FrontWindow, Pieces } from '../plan';
import { IRON, letters, type Hole } from './herrengassePieces';
import { base, none, placed, share, type Stretch } from './ringKit';
import { bayWalls, deck, deep, lift, onAxes, round, window, type Dress } from './textilKit';

/**
 * Houses of the city hall quarter, written in metres as read from the photographs, which were flattened into elevations with a camera
 * found from the outline of the house on the city map: axes, openings and ledges are measured, not counted.
 */

/** courses of plaster or stone with open joints that lie in the shade: height, depth, width of the joint, length of the blocks */
export interface Band { h: number; d?: number; gap?: number; m: Mat; dark: Mat; len?: number; y?: [number, number]; /** wall left smooth beside a window */ free?: number }
/** a storey: the wall of the plan and the dress of its windows, drawn by hand */
export interface Storey extends Omit<FrontRow, 'bays' | 'lines' | 'at'> { dress?: Dress; paint?: Mat; band?: Band }
/** what differs on one front: `xs` axes of its own, `blind` axes that have a dress but no window, `own` by axis */
export interface Other extends Partial<Storey> { xs?: number[]; blind?: Array<number | [number, Dress | null]>; own?: Record<number, { win?: FrontWindow | null; dress?: Dress | null }> }
export interface Side {
  edges: number[];
  L: number;
  xs: number[];
  /** what stands out: from, to, how far, in metres */
  out?: Array<[number, number, number]>;
  rows?: Record<number, Other | null>;
  base: Stretch[];
  /** courses of the ground floor */
  band?: Band | Band[];
  /** how much longer the wall is drawn at the left and right end, where it stands out round a corner */
  turn?: [number, number];
  more?: (q: Part, L: number) => void;
}
export interface House {
  id: string;
  photos: string[];
  top: number;
  wall: Mat;
  trim: Mat;
  rough?: Mat;
  sash: Mat;
  /** stone below the pavement */
  foot: Mat;
  storeys: Storey[];
  sides: Side[];
  members?: FrontMember[];
  /** height of the zero of the photograph over the foot of the house: all heights count from there */
  up?: number;
  plan?: Partial<FrontPlan>;
}

/** how far the wall stands out at x */
export const depth = (s: Side, x: number): number => s.out?.find(([a, b]) => x >= a && x <= b)?.[2] ?? 0;
/** stretches of a front in one plane: from, to, how far out */
export const planes = (s: Side): Array<[number, number, number]> => { const r: Array<[number, number, number]> = []; let x = 0; for (const [a, b, d] of [...(s.out ?? [])].sort((u, v) => u[0] - v[0])) { if (a - x > 0.02) r.push([x, a, 0]); r.push([a, b, d]); x = b; } if (s.L - x > 0.02) r.push([x, s.L, 0]); const [a, b] = s.turn ?? [0, 0]; r[0][0] -= a; r[r.length - 1][1] += b; return r; };
/** courses with the joints between them in shade */
export function courses(q: Part, b: Band, x0: number, x1: number, y0: number, y1: number, z: number, wins: Win[]): void {
  const { d = 0.07, gap = 0.07, m, dark, len = 0, free = 0 } = b, rows = Math.max(1, Math.round((y1 - y0) / b.h)), h = (y1 - y0) / rows, cut = wins.map((w) => ({ ...w, w: w.w + 2 * free }));
  q.courses(m, x0, x1, y0, y1, z, d, h, cut, len, gap);
  q.courses(dark, x0, x1, y0 + h - gap, y1 + h - gap, z, 0.004, h, [...cut, { x: (x0 + x1) / 2, w: x1 - x0 + 1, lo: y1 - 0.001, hi: y1 + h }], 0, h - gap);
}
/** draws in the plane z */
export const at = (q: Part, z: number, draw: (t: Part) => void, x = 0): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };

/** plan and pieces of a house; `S` the street and `no` the house in the names of the pieces */
export function house(S: string, no: string, h: House): { plan: FrontPlan; pieces: Pieces } {
  const pieces: Pieces = {}, names: Array<[string, number]> = [];
  const lines = h.sides.map((s, i) => {
    const name = `${no}${'ABCDEFGH'[i]}`;
    names.push([name, i]);
    const ends = s.base.map((t) => ({ ...t, a: t.a === 0 ? -(s.turn?.[0] ?? 0) : t.a, b: t.b === s.L ? s.L + (s.turn?.[1] ?? 0) : t.b })), rise = h.up ?? 0;
    const draw = base(ends, (q) => {
      h.storeys.forEach((r, k) => {
        const o = s.rows?.[k + 1];
        if (o === null) return;
        const dress = o?.dress ?? r.dress, xs = o?.xs ?? s.xs, m = o?.paint ?? r.paint ?? h.trim;
        xs.forEach((x, j) => { const d = o?.own?.[j]?.dress === undefined ? dress : o.own[j].dress; if (d) window(q, m, x, d, depth(s, x)); });
        for (const b of o?.blind ?? []) { const [x, d] = typeof b === 'number' ? [b, dress] : b; if (d) window(q, m, x, d, depth(s, x)); }
      });
      const flat = (l: number, u: number, list: Win[], b: Band): void => { for (const [a, e, z] of planes(s)) courses(q, b, a, e, b.y?.[0] ?? l, b.y?.[1] ?? u, z, list.filter((w) => w.x > a && w.x < e)); };
      h.storeys.forEach((r, k) => {
        const o = s.rows?.[k + 1], b = o?.band ?? r.band; if (o === null || !b) return;
        const xs = o?.xs ?? s.xs; flat(r.y[0], r.y[1], xs.flatMap((x, j): Win[] => (o?.own?.[j]?.win === null ? [] : [{ x, w: o?.w ?? r.w ?? 1.2, lo: o?.lo ?? r.lo!, hi: o?.hi ?? r.hi!, arch: r.arch }])), b);
      });
      for (const b of s.band ? [s.band].flat() : []) for (const t of ends) courses(q, b, t.a, t.b, b.y?.[0] ?? t.foot?.[0] ?? 0, b.y?.[1] ?? t.top, t.z ?? 0, t.holes.filter((w) => w.as !== 'slot').map((w) => ({ x: w.x, w: w.w + 2 * (w.ring ?? 0), lo: w.lo, hi: w.hi + (w.arch ? w.ring ?? 0 : 0), arch: w.arch })));
      for (const t of ends) if (rise) q.box(h.foot, t.a, t.b, -1.6 - rise, -0.96, -0.3, t.z ?? 0); else deep(q, h.foot, t.a, t.b, (t.z ?? 0) + (t.foot?.[1] ?? 0.05));
      s.more?.(q, s.L);
    });
    pieces[S + name] = rise ? lift(rise).raise(draw) : draw;
    const rows: NonNullable<FrontPlan['lines'][number]['rows']> = {};
    h.storeys.forEach((_, k) => {
      const o = s.rows?.[k + 1];
      if (o === undefined) return;
      if (o === null) { rows[k + 1] = null; return; }
      const { xs, own, blind, dress, paint, band, ...rest } = o;
      rows[k + 1] = { ...rest, ...(xs ? { at: share(xs, s.L) } : {}), ...(own ? { bays: Object.fromEntries(Object.entries(own).filter(([, v]) => v.win !== undefined).map(([j, v]) => [j, v.win!])) } : {}) };
    });
    return { edges: s.edges, at: share(s.xs, s.L), ...(s.out ? { out: s.out.map(([a, b, d]): [number, number, number] => [onAxes(s.xs, a, s.L), onAxes(s.xs, b, s.L), d]) } : {}), rows };
  });
  const { up } = lift(h.up ?? 0);
  const rows = h.storeys.map(({ dress, paint, band, ...r }): FrontRow => ({ frame: 0, sill: false, ...r }));
  return { plan: { house: h.id, photos: h.photos, shop: -1, open: true, top: h.top + (h.up ?? 0), wall: h.wall, trim: h.trim, rough: h.rough, sashes: h.sash, lines: lines.map((l) => ({ ...l, rows: up(l.rows) })), rows: [none, ...up(rows)], members: [...up(h.members ?? []), ...placed(S, names)], ...h.plan }, pieces };
}

/** plinth: a ledge along the top and bossed stones between the windows of the cellar; xs their middles, w their width */
export function plinth(q: Part, o: { a: number; b: number; xs: readonly number[]; w: number; y: [number, number]; ledge: [number, number, number]; m: Mat; boss: Mat; d: number; z?: number; gaps?: Array<[number, number]> }): void {
  const { a, b, xs, w, y: [y0, y1], ledge: [l0, l1, ld], m, boss, d, z = 0, gaps = [] } = o;
  const stops = [...xs.map((x): [number, number] => [x - w / 2, x + w / 2]), ...gaps].sort((u, v) => u[0] - v[0]);
  let x = a;
  for (const [s, e] of [...stops, [b, b]]) {
    if (s - x > 0.35) at(q, z, (t) => bevel(t, boss, [[x + 0.1, y0], [s - 0.1, y0], [s - 0.1, y1], [x + 0.1, y1]], d, 0.09, 0.05));
    x = Math.max(x, e);
  }
  x = a;
  for (const [s, e] of [...gaps].sort((u, v) => u[0] - v[0]).concat([[b, b]])) { if (s - x > 0.05) q.run([[x, z], [s, z]], [[d - 0.02, l0], [ld, l0 + 0.03], [ld, l1 - 0.12], [ld - 0.05, l1 - 0.04], [0, l1]], m); x = e; }
}
/** windows of the cellar behind iron bars */
export const cellar = (xs: readonly number[], w: number, lo: number, hi: number): Hole[] => xs.map((x) => ({ x, w, lo, hi, as: 'slot' }));
/** window sill on two small consoles, drawn once and set at every axis */
export const shelf = (q: Part, m: Mat, xs: readonly number[], half: number, y: number, o: { d?: number; h?: number; con?: number; z?: (x: number) => number } = {}): void => {
  const { d = 0.24, h = 0.24, con = 0.2 } = o;
  for (const x of xs) stamp(q, `rathaus shelf ${m}${half}${y}${d}${h}${con}`, x, 0, o.z?.(x) ?? 0, (t) => {
    t.run([[-half, 0], [half, 0]], [[0, y - h], [d * 0.55, y - h + 0.02], [d * 0.62, y - h * 0.5], [d, y - h * 0.4], [d, y - 0.03], [0, y]], m);
    if (con) for (const s of [-1, 1]) { t.box(m, s * (half - 0.24) - 0.12, s * (half - 0.24) + 0.12, y - h - con, y - h + 0.02, 0, d * 0.6); t.box(m, s * (half - 0.24) - 0.09, s * (half - 0.24) + 0.09, y - h - con - 0.06, y - h - con, 0, d * 0.4); }
  });
};
/** half or three-quarter column in drums: every other drum wider, `flat` for square ones */
export function drums(q: Part, m: Mat, x: number, z: number, r: number, y0: number, y1: number, o: { course?: number; wide?: number; flat?: boolean; cap?: Mat } = {}): void {
  const { course = 0.48, wide = 0.055, flat = false, cap = m } = o;
  stamp(q, `rathaus drums ${m}${r}${y0}${y1}${JSON.stringify(o)}`, x, 0, z, (t) => {
    const a = y0 + 0.36, b = y1 - 0.3, n = Math.max(1, Math.round((b - a) / course)), h = (b - a) / n;
    t.box(m, -r * 1.3, r * 1.3, y0, y0 + 0.16, -r, r * 1.3); t.lathe(m, [[r * 1.22, y0 + 0.16], [r * 1.24, y0 + 0.24], [r * 1.06, y0 + 0.36]], 0, 0, 16);
    for (let i = 0; i < n; i++) {
      const [u, v] = [a + i * h, a + (i + 1) * h], k = 1 - 0.1 * (i / n), R = r * k;
      if (flat && i % 2 === 0) t.box(m, -R - wide, R + wide, u + 0.03, v - 0.03, -r, R + wide);
      else t.lathe(m, i % 2 ? [[R, u], [R, v]] : [[R, u], [R + wide, u + 0.05], [R + wide, v - 0.05], [R, v]], 0, 0, 16);
    }
    t.lathe(cap, [[r * 0.92, b], [r * 0.98, b + 0.03], [r * 0.92, b + 0.07], [r * 1.18, y1 - 0.12]], 0, 0, 16); t.box(cap, -r * 1.24, r * 1.24, y1 - 0.12, y1, -r, r * 1.24);
  });
}
/** opening above an iron grating or a leaf of wood: deep reveal, arch, door at its end */
export const passageDoor = (q: Part, o: { x: number; w: number; hi: number; z: number; back: number; wall: Mat; wood: Mat; /** pavement */ lo?: number }): void => {
  const { x, w, hi, z, back, wall, wood, lo = 0 } = o, r = w / 2, y = hi - r;
  at(q, z, (t) => {
    for (const s of [-1, 1]) { const u = x + s * r; t.quad(wall, s < 0 ? [u, lo - 1, 0] : [u, lo - 1, back], s < 0 ? [u, lo - 1, back] : [u, lo - 1, 0], s < 0 ? [u, y, back] : [u, y, 0], s < 0 ? [u, y, 0] : [u, y, back], 0.8); }
    t.curve(() => { const n = 12; for (let k = 0; k < n; k++) { const [a, b] = [(k * Math.PI) / n, ((k + 1) * Math.PI) / n], p = (g: number, d: number): [number, number, number] => [x + Math.cos(g) * r, y + Math.sin(g) * r, d]; t.quad(wall, p(a, 0), p(a, back), p(b, back), p(b, 0), 0.7); } });
    t.pane({ x, w, lo: y, hi, arch: true }, back + 0.04, wood, 2, 0, 0.08, '#2c3234'); t.box(wood, x - r, x + r, y - 0.16, y + 0.05, back, back + 0.16);
    for (const s of [-1, 1]) { const [a, b] = s < 0 ? [x - r, x] : [x, x + r]; t.box(wood, a + 0.01, b - 0.01, lo, y - 0.16, back, back + 0.07); for (const [u, v] of [[lo + 0.18, lo + 0.95], [lo + 1.08, y - 0.34]]) { t.box(wood, a + 0.16, b - 0.16, u, v, back + 0.07, back + 0.1); t.detail(0.06, () => t.box(wood, a + 0.26, b - 0.26, u + 0.1, v - 0.1, back + 0.1, back + 0.125)); } }
    t.detail(0.04, () => t.box('metal#a08a55', x + 0.08, x + 0.12, lo + 1.0, lo + 1.35, back + 0.1, back + 0.14)); t.box('#77736b', x - r, x + r, lo - 1, lo + 0.03, back, 0.02);
  });
};
/** bracket in one swing from the wall to its front, for rows high under the eaves */
const sway = (t: Part, m: Mat, a: number, b: number, d: number, w: number): void => {
  const h = b - a, o: Array<[number, number]> = [[0.02, 0], [0.2, 0.02], [0.28, 0.12], [0.24, 0.3], [0.36, 0.46], [0.7, 0.54], [0.94, 0.64], [1, 0.8], [0.96, 1]].map(([u, v]) => [u * d, a + v * h]);
  t.curve(() => { for (let i = 0; i + 1 < o.length; i++) { const [[z0, y0], [z1, y1]] = [o[i], o[i + 1]]; t.quad(m, [-w / 2, y0, z0], [w / 2, y0, z0], [w / 2, y1, z1], [-w / 2, y1, z1]); } });
  for (let i = 0; i + 1 < o.length; i++) { const [[z0, y0], [z1, y1]] = [o[i], o[i + 1]]; t.tri(m, [w / 2, b, 0], [w / 2, y1, z1], [w / 2, y0, z0]); t.tri(m, [-w / 2, b, 0], [-w / 2, y0, z0], [-w / 2, y1, z1]); }
};
/** scrolled consoles under a cornice, where they stand */
export const consoles = (q: Part, m: Mat, xs: readonly number[], o: { y: [number, number]; d: number; w?: number; z?: (x: number) => number; foot?: number; /** without leaf work */ bare?: boolean }): void => {
  const { y: [a, b], d, w = 0.24, foot = 0, bare = false } = o;
  for (const x of xs) stamp(q, `rathaus console ${m}${a}${b}${d}${w}${foot}${bare}`, x, 0, o.z?.(x) ?? 0, (t) => {
    if (bare) sway(t, m, a, b, d, w); else scroll(t, m, 0, a, b, 0, d, w); t.box(m, -w / 2 - 0.03, w / 2 + 0.03, b - 0.05, b, 0, d + 0.05);
    if (!bare) t.detail(0.09, () => leaf(t, m, [0, a + (b - a) * 0.62], [0, a - 0.02], w * 0.9, d * 0.36, 0.09, 0, true));
    if (foot) { t.box(m, -w / 2 - 0.02, w / 2 + 0.02, a - foot, a, 0, 0.06); t.detail(0.07, () => leaf(t, m, [0, a], [0, a - foot], w * 0.8, 0.05, 0.05, 0, true)); }
  });
};
/** square blocks under the slab of a cornice */
export const mods = (q: Part, m: Mat, xs: readonly number[], o: { y: [number, number]; d: number; w: number; z?: (x: number) => number }): void => { for (const x of xs) { const z = o.z?.(x) ?? 0; q.box(m, x - o.w / 2, x + o.w / 2, o.y[0], o.y[1], z, z + o.d); } };
/** thin raised frame round a field of wall */
export const field = (q: Part, m: Mat, a: number, b: number, y0: number, y1: number, z = 0, w = 0.05, d = 0.03): void => q.detail(0.06, () => { for (const [u, v, s, e] of [[a, b, y0, y0 + w], [a, b, y1 - w, y1], [a, a + w, y0, y1], [b - w, b, y0, y1]]) q.box(m, u, v, s, e, z, z + d); });
/** n points in even steps from a to b, both ends included */
export const run = (a: number, b: number, n: number): number[] => Array.from({ length: n }, (_, i) => +(a + ((b - a) * i) / Math.max(1, n - 1)).toFixed(3));
export { IRON };
/** three wedges as a keystone, the middle one higher */
export const fan = (q: Part, m: Mat, x: number, y0: number, y1: number, d: number, z = 0): void => stamp(q, `rathaus fan ${m}${y0}${y1}${d}`, x, 0, z, (t) => { t.prism(m, [[-0.13, y0], [0.13, y0], [0.21, y1], [-0.21, y1]], 0, d); for (const s of [-1, 1]) { const o: Array<[number, number]> = [[s * 0.16, y0], [s * 0.4, y0], [s * 0.56, y1 - 0.12], [s * 0.24, y1 - 0.12]]; t.prism(m, s > 0 ? o : o.reverse(), 0, d * 0.62); } });
/** column of bossed stones, long and short in turn, middle x */
export const cornerStones = (q: Part, m: Mat, x: number, w: number, y0: number, y1: number, z = 0, h = 0.44, d = 0.07): void => { const n = Math.round((y1 - y0) / h), s = (y1 - y0) / n; stamp(q, `rathaus stones ${m}${w}${y0}${y1}${h}${d}`, x, 0, z, (t) => { for (let i = 0; i < n; i++) { const u = (i % 2 ? w * 0.78 : w) / 2; bevel(t, m, [[-u, y0 + i * s + 0.03], [u, y0 + i * s + 0.03], [u, y0 + (i + 1) * s - 0.03], [-u, y0 + (i + 1) * s - 0.03]], d, 0.04, 0.03); } }); };
/** hood with a gable open in the middle, half its width, y the upper edge of its straight part */
export const openGable = (q: Part, m: Mat, x: number, half: number, y: number, rise: number, out: number, gap = 0.3, z = 0): void => stamp(q, `rathaus open ${m}${half}${y}${rise}${out}${gap}`, x, 0, z, (t) => {
  t.run([[-half, 0], [half, 0]], [[0, y - 0.24], [out * 0.55, y - 0.22], [out * 0.62, y - 0.14], [out * 0.95, y - 0.1], [out, y], [0, y + 0.03]], m);
  const u = half * gap, up = y + rise * (1 - gap);
  for (const s of [-1, 1]) { const f = (o: Array<[number, number]>): Array<[number, number]> => (s > 0 ? o.map(([a, b]): [number, number] => [a, b]).reverse() : o.map(([a, b]): [number, number] => [-a, b])); t.prism(m, f([[u, up], [u, up + 0.14], [half, y + 0.13], [half, y]]), 0, out + 0.02); t.prism(m, f([[u, y], [u, up], [half, y]]), 0, out * 0.4); }
});
/** moulded frame round an arched window: half its width, springing, width and depth of the frame; `foot` where its sides begin */
export const archFrame = (q: Part, m: Mat, x: number, half: number, foot: number, hi: number, o: { w?: number; d?: number; z?: number; key?: 'head' | 'scroll' } = {}): void => { const { w = 0.16, d = 0.08, z = 0, key } = o, fine = half > 0.3; stamp(q, `rathaus arch ${m}${half}${foot}${hi}${w}${d}${key}`, x, 0, z, (t) => { const y = hi - half; for (const [a, b, e] of fine ? [[0, 0.55, d * 0.6], [0.55, 1, d]] : [[0, 1, d]]) { t.arc(m, 0, y, half + w * a, half + w * b, 0, e, 0, Math.PI, fine ? 14 : 8); for (const s of [-1, 1]) t.box(m, s > 0 ? half + w * a : -half - w * b, s > 0 ? half + w * b : -half - w * a, foot, y, 0, e); } if (key) { t.prism(m, [[-0.1, hi - 0.03], [0.1, hi - 0.03], [0.15, hi + 0.32], [-0.15, hi + 0.32]], 0, d + 0.08); if (key === 'head') t.detail(0.09, () => mask(t, m, 0, hi + 0.2, d + 0.06, 0.32)); } }); };
/** bay on a plan with several sides: `pts` from left to right, walls with their windows, mouldings all round, `foot` its underside */
export interface Bay { pts: Array<[number, number]>; m: Mat; trim: Mat; shade: Mat; sash: Mat; foot: number; top: number; floors: Array<{ lo: number; hi: number; /** width by side; 0: none */ w: number[]; n?: number[] }>; bands: Array<[number, number, number, boolean?]>; piers?: number }
export const bay = (q: Part, o: Bay): void => {
  const { pts, m, trim, foot, top } = o, cuts = [foot, ...o.floors.slice(1).map((f, i) => (o.floors[i].hi + f.lo) / 2), top];
  o.floors.forEach((f, k) => bayWalls(q, pts, { y0: cuts[k], y1: cuts[k + 1], wall: m, trim, holes: (i, l) => { const w = f.w[i], n = f.n?.[i] ?? 1; return w ? Array.from({ length: n }, (_, j) => ({ x: (l * (j + 0.5)) / n, w, lo: f.lo, hi: f.hi, as: 'sash' as const, m: o.sash, ring: 0, cols: w < 0.7 ? 1 : 2 })) : []; } }));
  for (const [y0, y1, d, teeth] of o.bands) round(q, trim, pts, y0, y1, d, teeth);
  deck(q, o.shade, pts, foot, false, 0.7); deck(q, trim, pts, top, true);
  if (o.piers) for (const f of o.floors) for (let i = 0; i + 1 < pts.length; i++) q.on(pts[i], pts[i + 1], (t, l) => { const w = f.w[i], n = f.n?.[i] ?? 1; for (let j = 0; j <= n; j++) { const c = Math.max(o.piers! / 2, Math.min(l - o.piers! / 2, (l * j) / n)); void w; t.box(trim, c - o.piers! / 2, c + o.piers! / 2, f.lo - 0.02, f.hi, 0, 0.06); t.box(trim, c - o.piers! / 2 - 0.03, c + o.piers! / 2 + 0.03, f.hi, f.hi + 0.12, 0, 0.1); t.box(trim, c - o.piers! / 2 - 0.03, c + o.piers! / 2 + 0.03, f.lo - 0.02, f.lo + 0.1, 0, 0.09); } });
};
/** faceted stones: courses of blocks with four slopes meeting in a ridge, the joints of one course over the middle of the other; `free` how far they keep from an opening */
export function facets(q: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, o: { h: number; len: number; d?: number; wins?: Array<Win & { free?: number }> }): void {
  const { h, len, d = 0.1, wins = [] } = o, n = Math.max(1, Math.round((y1 - y0) / h)), s = (y1 - y0) / n, j = 0.025;
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + i * s + j, y0 + (i + 1) * s - j], c = (a + b) / 2, gaps: Array<[number, number]> = [];
    for (const w of wins) { const f = w.free ?? 0; if (b < w.lo - 0.02 || a > w.hi + f || w.x + w.w / 2 < x0 || w.x - w.w / 2 > x1) continue; const half = w.w / 2, sp = w.arch ? w.hi - half : 99, r = c <= sp ? half + f : Math.sqrt(Math.max(0, (half + f) ** 2 - (c - sp) ** 2)); if (r > 0) gaps.push([w.x - r, w.x + r]); }
    gaps.sort((u, v) => u[0] - v[0]); let x = x0;
    for (const [g0, g1] of [...gaps, [x1, x1]]) {
      const w = g0 - x, k = Math.max(1, Math.round(w / len)), cuts = w < 0.12 ? [] : i % 2 && w > len * 0.7 ? [x, ...Array.from({ length: k }, (_, t) => x + ((t + 0.5) * w) / k), g0] : Array.from({ length: k + 1 }, (_, t) => x + (t * w) / k);
      for (let t = 0; t + 1 < cuts.length; t++) { const [u, v] = [cuts[t] + j, cuts[t + 1] - j], e = Math.min((b - a) / 2, (v - u) / 2), D = z + d; const l: [number, number, number] = [u + e, c, D], r: [number, number, number] = [v - e, c, D]; q.tri(m, [u, a, z], l, [u, b, z]); q.tri(m, [v, a, z], [v, b, z], r); if (v - u - 2 * e > 0.03) { q.quad(m, [u, a, z], [v, a, z], r, l); q.quad(m, l, r, [v, b, z], [u, b, z]); } else { q.tri(m, [u, a, z], [v, a, z], l); q.tri(m, l, [v, b, z], [u, b, z]); } }
      x = Math.max(x, g1);
    }
  }
}
/** faceted wedges round an arch of radius r to the radius R, y its springing, `skip` leaves room for a keystone */
export const facetRing = (q: Part, m: Mat, x: number, y: number, r: number, R: number, n: number, d: number, z = 0, skip = true): void => stamp(q, `rathaus facet ring ${m}${r}${R}${n}${d}${skip}`, x, y, z, (t) => { for (let i = 0; i < n; i++) { if (skip && i === (n - 1) / 2) continue; const a = (Math.PI * (i + 0.05)) / n, b = (Math.PI * (i + 0.95)) / n, c = (a + b) / 2, p = (g: number, k: number, e: number): [number, number, number] => [Math.cos(g) * k, Math.sin(g) * k, e], A = p(a, r, 0), B = p(a, R, 0), C = p(b, R, 0), D = p(b, r, 0), M = p(c, (r + R) / 2 + 0.04, d); t.tri(m, A, B, M); t.tri(m, B, C, M); t.tri(m, C, D, M); t.tri(m, D, A, M); } });
/** bearded man who carries a balcony: feet hidden in cloth at y, his raised hand at y + h; s: the side of the raised arm */
export const atlant = (q: Part, m: Mat, x: number, y: number, h: number, z: number, s: 1 | -1): void => { const t = new Part(), k = h / 2.3;
  t.limb(m, [0, -0.3, 0.06], [0, 0, 0.12], 0.05, 0.2, 7);  t.limb(m, [0, 0, 0.1], [0, 0.5, 0.26], 0.2, 0.34, 9); t.limb(m, [0, 0.45, 0.26], [0, 0.95, 0.26], 0.36, 0.27, 10); t.limb(m, [0, 0.9, 0.26], [0, 1.38, 0.3], 0.25, 0.31, 10); t.ball(m, [0.14, 1.36, 0.44], [0.16, 0.13, 0.12], 7); t.ball(m, [-0.14, 1.36, 0.44], [0.16, 0.13, 0.12], 7);
  t.limb(m, [0, 1.4, 0.3], [-s * 0.03, 1.64, 0.36], 0.13, 0.11, 7); t.ball(m, [-s * 0.04, 1.78, 0.4], [0.14, 0.18, 0.16], 9); t.ball(m, [-s * 0.04, 1.62, 0.5], [0.11, 0.15, 0.09], 7); t.limb(m, [-s * 0.04, 1.9, 0.38], [-s * 0.02, 2.02, 0.34], 0.17, 0.2, 8);
  t.limb(m, [s * 0.26, 1.44, 0.3], [s * 0.6, 1.5, 0.36], 0.12, 0.1, 7); t.limb(m, [s * 0.6, 1.5, 0.36], [s * 0.4, 1.98, 0.36], 0.1, 0.07, 7); t.ball(m, [s * 0.37, 2.03, 0.36], [0.09, 0.09, 0.09], 6);
  t.limb(m, [-s * 0.28, 1.42, 0.3], [-s * 0.42, 1.08, 0.36], 0.12, 0.1, 7); t.limb(m, [-s * 0.42, 1.08, 0.36], [s * 0.06, 0.94, 0.56], 0.095, 0.065, 7);
  t.limb(m, [-0.34, 0.86, 0.36], [0.3, 0.96, 0.44], 0.13, 0.12, 7); t.detail(0.07, () => { for (let i = 0; i < 6; i++) t.limb(m, [-0.26 + i * 0.1, 0.84, 0.52], [-0.2 + i * 0.075, 0.08, 0.3], 0.05, 0.035, 4); t.limb(m, [s * 0.34, 0.95, 0.4], [s * 0.42, 0.2, 0.3], 0.09, 0.05, 5); t.limb(m, [-s * 0.3, 1.6, 0.24], [-s * 0.42, 0.9, 0.2], 0.1, 0.06, 5); });
  q.add(t, x, y, z, 0, k); };
/** small plate with a name in brass letters beside a door, where a list of shops names the house's tenant and no photograph shows a sign */
export const namePlate = (q: Part, x: number, y: number, z: number, name: string, m: string, w: number): void => { q.box(m, x - w / 2, x + w / 2, y - 0.17, y + 0.17, z - 0.1, z + 0.03); letters(q, 'metal#c9a765', name, x, y - 0.05, 0.12, z + 0.032, w - 0.12, 0.01, false); };

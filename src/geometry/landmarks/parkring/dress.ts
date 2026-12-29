import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { eye } from '../universitaet/light';
import { along, boss, bow, bracket, curl, glaze, leaf, ledge, stamp, trace, turned, type Look } from '../palais-schwarzenbergplatz/parts';

/**
 * Members of the five Parkring palaces that Palais Wertheim's kit lacks or that have to be lighter here, where 118 window axes stand
 * in one model: casings, hoods, balconies, parapets, terms, mansards. Shapes after the photographs named in `parkring.ts`.
 */
export interface House extends Look { rough: Mat; stone: Mat }

// ---------------------------------------------------------------- walls and openings

export interface Row {
  /** stretch of wall and the opening in it */
  y0: number; y1: number; lo: number; hi: number; w: number;
  xs?: number[]; arch?: boolean; wall?: Mat; bars?: boolean; pane?: boolean; cols?: number; rows?: number;
  /** stretches left open for a portal drawn on its own */
  gaps?: Array<[number, number]>;
  dress?: (q: Part, x: number, i: number) => void;
}
/** storeys of a front from the ground up */
export function storeys(p: Part, k: House, l: number, xs: number[], rows: Row[]): void {
  for (const [n, r] of rows.entries()) {
    const at = r.xs ?? xs;
    p.wall(r.wall ?? k.wall, 0, l, r.y0, r.y1, [...at.map((x): Win => ({ x, w: r.w, lo: r.lo, hi: r.hi, arch: r.arch })), ...(r.gaps ?? []).map(([a, b]): Win => ({ x: (a + b) / 2, w: b - a, lo: r.y0, hi: r.y1 }))], 0, 0.3);
    at.forEach((x, i) => {
      if (r.pane !== false) {
        if (r.arch || r.cols || r.rows) p.pane({ x, w: r.w, lo: r.lo, hi: r.hi, arch: r.arch }, -0.24 - 0.002 * (i % 5), k.sash, r.cols ?? 2, r.rows ?? 0, 0.075, k.glass);
        else glaze(p, k, x, r.w, r.lo, r.hi, -0.24, 2, i + n * 3);
      }
      if (r.bars) grille(p, x, r.w, r.lo, r.hi, -0.08);
      r.dress?.(p, x, i);
    });
  }
}
/** iron bars before a basement window, rings in the middle */
export function grille(p: Part, x: number, w: number, lo: number, hi: number, z: number, m: Mat = '#33383a'): void {
  stamp(p, `grille${w.toFixed(2)}/${(hi - lo).toFixed(2)}`, x, lo, z, (q) => q.detail(0.05, () => {
    const h = hi - lo;
    const n = Math.round(w / 0.16);
    for (let i = 1; i < n; i++) q.box(m, -w / 2 + (i * w) / n - 0.011, -w / 2 + (i * w) / n + 0.011, 0, h, -0.022, 0);
    for (const y of [h * 0.12, h * 0.42, h * 0.62, h * 0.9]) q.box(m, -w / 2, w / 2, y - 0.012, y + 0.012, -0.022, 0.006);
  }));
}
/** moulded casing round an opening; `rise` for a flat arch, `ears` for a wider head */
export function casing(p: Part, m: Mat, w: number, h: number, o: { b?: number; d?: number; rise?: number; ears?: number } = {}): void {
  const { b = 0.22, d = 0.1, rise = 0, ears = 0 } = o;
  const top: Pt2[] = rise ? bow(w, h - rise, rise, 6) : [[-w / 2, h], [w / 2, h]];
  trace(p, m, [[-w / 2, 0], ...top, [w / 2, 0]], [[0, -0.12], [0, d * 0.6], [b * 0.52, d * 0.62], [b * 0.62, d], [b, d], [b, 0]]);
  if (rise) for (const s of [0, 1]) { const g = top.slice(s ? 3 : 0, s ? 7 : 4); for (let i = 0; i + 1 < g.length; i++) p.tri(m, [s ? w / 2 : -w / 2, h, -0.1], [...g[i], -0.1] as V3, [...g[i + 1], -0.1] as V3, 0.8); }
  if (ears) for (const s of [-1, 1]) { const x = s * (w / 2 + b); p.box(m, Math.min(x, x + s * ears), Math.max(x, x + s * ears), h + b - 0.45, h + b, 0, d); }
}
/** hood over a ledge whose underside is y: 0 straight, 1 triangular, 2 bowed */
export function hood(p: Part, m: Mat, hw: number, y: number, kind: 0 | 1 | 2, d = 0.4, rise = 0.55): void {
  ledge(p, m, -hw, hw, 0, [[0, y], [0.07, y + 0.05], [0.12, y + 0.09], [d - 0.07, y + 0.11], [d - 0.06, y + 0.2], ...(kind ? [[0, y + 0.23]] : [[d, y + 0.28], [d, y + 0.31], [0, y + 0.38]]) as Pt2[]]);
  if (!kind) return;
  const [e, b] = [hw + d - 0.06, y + 0.2];
  const pts: Pt2[] = kind === 1 ? [[-e, b], [0, b + rise], [e, b]] : bow(e * 2, b, rise, 8);
  trace(p, m, pts, [[-0.15, 0.02], [-0.14, 0.15], [-0.05, d - 0.09], [0.03, d - 0.05], [0.09, d], [0.09, 0]]);
  const g = kind === 1 ? pts : pts.filter((_, i) => i % 2 === 0);
  for (let i = 0; i + 1 < g.length; i++) p.tri(m, [0, b, 0.02], [g[i + 1][0], g[i + 1][1], 0.02], [g[i][0], g[i][1], 0.02], 0.9);
}
/** sill on two small brackets */
export function sill(p: Part, m: Mat, hw: number, y: number, d = 0.24, feet = 0.32): void {
  ledge(p, m, -hw, hw, 0, [[0, y - 0.17], [0.06, y - 0.14], [d - 0.03, y - 0.09], [d, y - 0.02], [0, y + 0.01]]);
  if (feet) for (const s of [-1, 1]) bracket(p, m, s * (hw - 0.2), y - 0.14, feet, 0.2, d - 0.05);
}
/** wedge stones over a straight opening: middle one and one at either side */
export function wedges(p: Part, m: Mat, y: number, h: number, w: number, d = 0.12): void {
  for (const [a, b, t, e] of [[-0.15, 0.15, 0.06, 0.07], [-w * 0.42, -0.24, -0.1, 0], [0.24, w * 0.42, 0.1, 0]]) p.prism(m, [[a, y], [b, y], [b + (e ? t : t), y + h], [a + (e ? -t : t), y + h]], 0, d + e);
}

// ---------------------------------------------------------------- balustrades

export type Fill = 'bal' | 'oval' | 'iron';
export function baluster(p: Part, m: Mat, x: number, y0: number, y1: number, z: number, r = 0.085, half = false): void {
  const h = y1 - y0;
  if (half) return stamp(p, `hbal${m}${h.toFixed(2)}${r}`, x, y0, z, (q) => q.detail(0.16, () => turned(q, m, [[r, 0], [r * 0.5, h * 0.14], [r * 1.02, h * 0.36], [r * 0.45, h * 0.76], [r, h]], 0, 0, 4)));
  stamp(p, `lbal${m}${h.toFixed(2)}${r}`, x, y0, z, (q) => q.detail(0.16, () => {
    turned(q, m, [[r, 0], [r, h * 0.08], [r * 0.5, h * 0.15], [r * 1.02, h * 0.36], [r * 0.45, h * 0.74], [r * 0.95, h * 0.92], [r * 0.95, h]], 0, 0, 6, Math.PI * 2);
  }));
}
/** upright oval ring, a link of the pierced parapets */
export function oval(p: Part, m: Mat, x: number, y: number, rx: number, ry: number, t: number, z0: number, z1: number, free = false): void {
  stamp(p, `oval${m}${rx.toFixed(2)}${ry.toFixed(2)}${t}${(z1 - z0).toFixed(2)}${free}`, x, y, z0, (q) => q.detail(0.12, () => {
    const n = 10;
    const d = z1 - z0;
    const at = (i: number, k: number, z: number): V3 => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * (rx - k), Math.sin(a) * (ry - k), z]; };
    q.curve(() => { for (let i = 0; i < n; i++) {
      q.quad(m, at(i, t, d), at(i, 0, d), at(i + 1, 0, d), at(i + 1, t, d));
      q.quad(m, at(i + 1, t, d), at(i + 1, t, 0), at(i, t, 0), at(i, t, d), 0.85);
      if (free) q.quad(m, at(i + 1, t, 0), at(i + 1, 0, 0), at(i, 0, 0), at(i, t, 0), 0.9);
    } });
  }));
}
export const IRON = '#2b2f30';
/** stone parapet or iron railing along z between x0 and x1; `posts` are the middles of its stone posts */
export function parapet(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, posts: number[], fill: Fill = 'bal', o: { pw?: number; step?: number; blind?: boolean } = {}): void {
  const { pw = 0.36, blind = false } = o;
  const t = blind ? 0.07 : 0.13;
  if (fill !== 'iron') {
    p.box(m, x0, x1, y0, y0 + 0.13, blind ? 0 : z - t, z + t, !blind);
    p.box(m, x0, x1, y1 - 0.14, y1, blind ? 0 : z - t - 0.03, z + t + 0.03, !blind);
  }
  for (const x of posts) { p.box(m, x - pw / 2, x + pw / 2, y0, y1 - 0.02, blind ? 0 : z - t - 0.04, z + t + 0.05, !blind); if (!blind) p.box(m, x - pw / 2 - 0.04, x + pw / 2 + 0.04, y1 - 0.12, y1 + 0.02, z - t - 0.08, z + t + 0.09, true); }
  const at = [x0 - pw / 2, ...posts, x1 + pw / 2];
  for (let i = 0; i + 1 < at.length; i++) {
    const [a, b] = [at[i] + pw / 2 + 0.03, at[i + 1] - pw / 2 - 0.03];
    if (b - a < 0.15) continue;
    if (fill === 'iron') { scrollRail(p, a - 0.03, b + 0.03, y0, y1 - 0.04, z); continue; }
    const step = o.step ?? (fill === 'bal' ? 0.27 : 0.36);
    const n = Math.max(1, Math.round((b - a) / step));
    const s = (b - a) / n;
    for (let k = 0; k < n; k++) {
      const x = a + (k + 0.5) * s;
      if (fill === 'bal') baluster(p, m, x, y0 + 0.13, y1 - 0.14, blind ? z - 0.02 : z, 0.085, blind);
      else { oval(p, m, x, (y0 + y1) / 2, s * 0.5, (y1 - y0 - 0.27) / 2, 0.065, blind ? 0.01 : z - 0.07, z + 0.05, !blind); if (k) p.detail(0.09, () => p.box(m, x - s / 2 - 0.035, x - s / 2 + 0.035, (y0 + y1) / 2 - 0.05, (y0 + y1) / 2 + 0.05, blind ? 0 : z - 0.07, z + 0.07)); }
    }
  }
}
/** wrought railing: two rails, bars and scrolls between them */
export function scrollRail(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, m: Mat = IRON): void {
  for (const y of [y0 + 0.06, y1 - 0.14, y1]) p.box(m, x0, x1, y - 0.016, y + 0.016, z - 0.02, z + 0.02, true);
  const n = Math.max(1, Math.round((x1 - x0) / 0.52));
  const s = (x1 - x0) / n;
  for (let i = 0; i < n; i++) stamp(p, `srail${s.toFixed(2)}${(y1 - y0).toFixed(2)}`, x0 + (i + 0.5) * s, y0, z, (q) => q.detail(0.05, () => {
    const h = y1 - y0;
    for (const x of [-s / 2, 0]) q.box(m, x - 0.011, x + 0.011, 0.06, h, -0.011, 0.011, true);
    for (const e of [-1, 1] as const) for (const [a, b, r, d] of [[0.25, 0.32, 0.11, 1], [0.25, 0.62, 0.1, -1]]) curl(q, m, e * a * s, 0.06 + (h - 0.2) * b, -0.012, Math.min(r, s * 0.22), (e * d) as 1 | -1, 0.026, 1.3, 7);
  }));
}
/** balcony slab on scroll brackets with a parapet round it */
export function balcony(p: Part, m: Mat, x0: number, x1: number, d: number, y0: number, y1: number, top: number, o: { at?: number[]; h?: number; w?: number; fill?: Fill; posts?: number[]; stone?: Mat } = {}): void {
  const path: Pt2[] = [[x0, 0], [x0, d], [x1, d], [x1, 0]];
  p.run(path, [[-0.1, y0], [-0.06, y0 + 0.02], [-0.06, y0 + 0.1], [0.02, y0 + 0.16], [0.02, y1 - 0.12], [0.1, y1 - 0.06], [0.1, y1], [-0.3, y1 + 0.02]], m);
  p.quad(o.stone ?? '#bdb6a8', [x0, y1, d], [x1, y1, d], [x1, y1, 0], [x0, y1, 0]);
  p.quad(m, [x0 + 0.1, y0, 0], [x1 - 0.1, y0, 0], [x1 - 0.1, y0, d - 0.1], [x0 + 0.1, y0, d - 0.1], 0.72);
  // coffers under it
  p.detail(0.1, () => { const n = Math.max(1, Math.round((x1 - x0) / 1.6)); for (let i = 0; i <= n; i++) { const x = x0 + 0.14 + (i * (x1 - x0 - 0.28)) / n; p.box(m, x - 0.05, x + 0.05, y0 - 0.05, y0, 0, d - 0.12); } });
  const posts = o.posts ?? [x0 + 0.18, ...(o.at ?? []), x1 - 0.18];
  parapet(p, m, x0, x1, y1, top, d - 0.18, posts, o.fill);
  for (const s of [0, 1]) p.on(s ? [x1 - 0.18, d - 0.18] : [x0 + 0.18, 0], s ? [x1 - 0.18, 0] : [x0 + 0.18, d - 0.18], (q, l) => parapet(q, m, s ? 0.2 : 0, s ? l : l - 0.2, y1, top, 0, [], o.fill));
  for (const x of o.at ?? []) corbel(p, m, x, y0, o.h ?? 0.9, o.w ?? 0.34, d - 0.2, true);
}
/** S-shaped bracket hanging from y1 */
export function corbel(p: Part, m: Mat, x: number, y1: number, h: number, w: number, d: number, rich = false): void {
  stamp(p, `corb${m}${h}${w}${d.toFixed(2)}${rich}`, x, y1, 0, (q) => {
    const line: Pt2[] = !rich ? [[0.03, -h], [0.26 * d, -h * 0.84], [0.42 * d, -h * 0.52], [0.9 * d, -h * 0.34], [0.94 * d, -0.06]] : [[0.02, -h], [0.12 * d + 0.03, -h * 0.97], [0.26 * d, -h * 0.84], [0.3 * d, -h * 0.66], [0.42 * d, -h * 0.5], [0.72 * d, -h * 0.4], [0.94 * d, -h * 0.28], [0.97 * d, -h * 0.13], [0.9 * d, -0.06]];
    q.curve(() => { for (let i = 0; i + 1 < line.length; i++) { const [[a, b], [c, e]] = [line[i], line[i + 1]]; q.quad(m, [-w / 2, b, a], [w / 2, b, a], [w / 2, e, c], [-w / 2, e, c], 0.94); } });
    for (const s of [-1, 1]) for (let i = 0; i + 1 < line.length; i++) { const [[a, b], [c, e]] = [line[i], line[i + 1]]; const t: V3[] = [[s * w / 2, b, 0], [s * w / 2, b, a], [s * w / 2, e, c], [s * w / 2, e, 0]]; q.quad(m, ...(s > 0 ? [t[1], t[0], t[3], t[2]] : t) as [V3, V3, V3, V3], 0.88); }
    q.box(m, -w / 2 - 0.04, w / 2 + 0.04, -0.06, 0, 0, d);
    if (!rich) return;
    for (const s of [-1, 1] as const) { const e = new Part(); eye(e, m, 0, 0, 0, Math.min(h * 0.15, d * 0.2), 0.03, 9); q.add(e, s * w / 2, -h * 0.2, d * 0.78, s * Math.PI / 2); }
    q.detail(0.1, () => { const f = new Part(); leaf(f, m, [0, -h * 0.3], [0, -h * 0.86], w * 1.05, 0, 0.09); leaf(f, m, [-w * 0.2, -h * 0.34], [-w * 0.42, -h * 0.66], w * 0.5, 0.02, 0.05); leaf(f, m, [w * 0.2, -h * 0.34], [w * 0.42, -h * 0.66], w * 0.5, 0.02, 0.05); q.add(f, 0, 0, d * 0.4); });
  });
}

// ---------------------------------------------------------------- ornament

/** half-round loft through [height, half width, depth] */
export function loft(q: Part, m: Mat, rows: V3[], z0: number, n = 7, fold = 0): void {
  const at = ([y, u, d]: V3, k: number): V3 => { const t = -Math.PI / 2 + (Math.PI * k) / n; const c = 1 + fold * Math.sin(t * 8 + y * 40); return [Math.sin(t) * u * c, y, z0 + Math.cos(t) * d * c]; };
  q.curve(() => { for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < n; k++) q.quad(m, at(rows[i], k), at(rows[i], k + 1), at(rows[i + 1], k + 1), at(rows[i + 1], k)); });
}
/** term beside a window: tapering post, draped bust, head with a cushion; h high in all */
export function term(p: Part, m: Mat, x: number, y: number, h: number): void {
  stamp(p, `term${m}`, x, y, 0, (q) => {
    q.box(m, -0.1, 0.1, 0, 0.07, 0, 0.17);
    loft(q, m, [[0.07, 0.055, 0.06], [0.42, 0.085, 0.09], [0.45, 0.1, 0.11], [0.52, 0.09, 0.1], [0.61, 0.112, 0.13], [0.67, 0.112, 0.1], [0.71, 0.036, 0.05], [0.755, 0.036, 0.055], [0.775, 0.053, 0.09], [0.835, 0.055, 0.09], [0.89, 0.025, 0.04]], 0.05, 6, 0.03);
    for (const s of [-1, 1]) { q.limb(m, [s * 0.108, 0.66, 0.08], [s * 0.12, 0.55, 0.1], 0.03, 0.026, 5); q.limb(m, [s * 0.12, 0.55, 0.1], [-s * 0.01, 0.57, 0.175], 0.026, 0.02, 5); }
    q.tri(m, [-0.01, 0.795, 0.14], [0.01, 0.795, 0.14], [0, 0.8, 0.165]);
    q.box(m, -0.075, 0.075, 0.89, 0.93, 0, 0.15); q.box(m, -0.12, 0.12, 0.93, 1, 0, 0.21);
  }, 0, h);
}
/** half column on a pedestal beside a window, with a leaf capital; y0 foot of the pedestal */
export function sideColumn(p: Part, m: Mat, x: number, y0: number, y1: number, r: number, ped = 0.7): void {
  const h = y1 - y0;
  stamp(p, `side${m}${h.toFixed(2)}${r}${ped}`, x, y0, 0, (q) => {
    q.box(m, -r * 1.35, r * 1.35, 0, ped, 0, r * 1.5);
    q.box(m, -r * 1.5, r * 1.5, ped - 0.08, ped, 0, r * 1.7); q.box(m, -r * 1.5, r * 1.5, 0, 0.1, 0, r * 1.7);
    turned(q, m, [[r * 1.35, ped], [r, ped + 0.12]], 0, 0, 6);
    // fluted shaft: every other strip of it lies deeper
    const [a, b] = [ped + 0.12, h - r * 2.4];
    const n = 9;
    for (let i = 0; i < n; i++) { const [u, v] = [-Math.PI / 2 + (i * Math.PI) / n, -Math.PI / 2 + ((i + 1) * Math.PI) / n]; const c = i % 2 ? 0.88 : 1; q.quad(m, [Math.sin(u) * r * c, a, Math.cos(u) * r * c], [Math.sin(v) * r * c, a, Math.cos(v) * r * c], [Math.sin(v) * r * c * 0.9, b, Math.cos(v) * r * c * 0.9], [Math.sin(u) * r * c * 0.9, b, Math.cos(u) * r * c * 0.9], i % 2 ? 0.88 : 1); }
    leafCap(q, m, b, h, r, true);
  });
}
/** small leaf capital between y0 and y1 round the z axis' front half */
export function leafCap(q: Part, m: Mat, y0: number, y1: number, r: number, small = false): void {
  const h = y1 - y0;
  turned(q, m, small ? [[r * 1.05, y0], [r * 0.86, y0 + h * 0.14], [r * 1.25, y0 + h * 0.86]] : [[r * 0.9, y0], [r * 1.05, y0 + h * 0.08], [r * 0.86, y0 + h * 0.14], [r * 0.95, y0 + h * 0.6], [r * 1.25, y0 + h * 0.86]], 0, 0, small ? 6 : 8);
  q.detail(0.1, () => { for (const t of small ? [-0.7, 0, 0.7] : [-1.1, -0.37, 0.37, 1.1]) { const f = new Part(); leaf(f, m, [0, y0 + h * 0.14], [0, y0 + h * 0.66], r * 0.85, 0, 0.05); q.add(f, Math.sin(t) * r * 0.92, 0, Math.cos(t) * r * 0.92, t); } });
  for (const s of [-1, 1] as const) if (small) boss(q, m, s * r * 0.98, y0 + h * 0.74, r * 0.6, h * 0.16, h * 0.16, 0.05, 6); else curl(q, m, s * r * 0.95, y0 + h * 0.74, r * 0.55, h * 0.17, s === 1 ? -1 : 1, 0.05, 1.2, 7);
  q.box(m, -r * 1.35, r * 1.35, y0 + h * 0.87, y1, 0, r * 1.4);
}
/** fluted pilaster with an Ionic capital */
export function ionicPilaster(p: Part, m: Mat, x: number, w: number, y0: number, y1: number, d: number, n = 6): void {
  stamp(p, `ipil${m}${w}${(y1 - y0).toFixed(2)}${d}`, x, y0, 0, (q) => {
    const h = y1 - y0;
    q.run([[-w / 2, 0], [-w / 2, d], [w / 2, d], [w / 2, 0]], [[0.1, 0], [0.1, 0.12], [0.05, 0.16], [0.07, 0.24], [0, 0.3]], m);
    const [a, b] = [0.3, h - w * 0.62];
    const s = w / (n + 0.35);
    const at: Pt2[] = [[-w / 2, 0], [-w / 2, d]];
    for (let i = 0; i < n; i++) { const u = -w / 2 + s * (i + 0.35); at.push([u, d], [u + s * 0.12, d - 0.035], [u + s * 0.53, d - 0.035], [u + s * 0.65, d]); }
    at.push([w / 2, d], [w / 2, 0]);
    for (let i = 0; i + 1 < at.length; i++) q.quad(m, [at[i][0], a, at[i][1]], [at[i + 1][0], a, at[i + 1][1]], [at[i + 1][0], b, at[i + 1][1]], [at[i][0], b, at[i][1]], at[i][1] < d && at[i + 1][1] < d ? 0.84 : 1);
    ionicHead(q, m, w, b, h, d, 0);
  });
}
/** scrolls, egg band and slab of an Ionic capital, standing before z = d */
export function ionicHead(q: Part, m: Mat, w: number, b: number, h: number, d: number, back: number): void {
  const t = h - b;
  q.box(m, -w / 2 - 0.02, w / 2 + 0.02, b, b + t * 0.12, back, d + 0.03);
  q.box(m, -w / 2 - 0.02, w / 2 + 0.02, b + t * 0.36, b + t * 0.84, back, d + 0.06);
  for (const s of [-1, 1] as const) {
    q.arc(m, s * w * 0.52, b + t * 0.44, 0, t * 0.42, back, d + 0.05, 0, Math.PI * 2, 10);
    curl(q, m, s * w * 0.52, b + t * 0.44, d + 0.05, t * 0.42, s === 1 ? -1 : 1, 0.04, 1.7, 11);
  }
  q.detail(0.08, () => { for (const x of [-0.22, 0, 0.22]) boss(q, m, x * w, b + t * 0.28, d + 0.02, w * 0.09, t * 0.15, 0.06, 6); });
  q.box(m, -w * 0.72, w * 0.72, b + t * 0.86, h, back, d + 0.12);
}
/** upright ribs of a fluted frieze */
export function ribs(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, step = 0.21, skip: number[] = []): void {
  const n = Math.round((x1 - x0) / step);
  const s = (x1 - x0) / n;
  p.detail(0.1, () => { for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * s;
    if (skip.some((v) => Math.abs(v - x) < 0.3)) continue;
    const [a, b] = [x - s * 0.3, x + s * 0.3];
    p.quad(m, [a, y0, z + 0.03], [b, y0, z + 0.03], [b, y1 - 0.08, z + 0.07], [a, y1 - 0.08, z + 0.07]);
    p.quad(m, [a, y1 - 0.08, z + 0.07], [b, y1 - 0.08, z + 0.07], [b, y1, z], [a, y1, z], 1.05);
    p.quad(m, [b, y0, z + 0.03], [b, y0, z], [b, y1 - 0.08, z], [b, y1 - 0.08, z + 0.07], 0.82);
    p.quad(m, [a, y0, z], [a, y0, z + 0.03], [a, y1 - 0.08, z + 0.07], [a, y1 - 0.08, z], 0.82);
  } });
}
/** shield under a crown between lances, flags and leaves, w wide and h high round its middle */
export function trophy(p: Part, m: Mat, x: number, y: number, z: number, w: number, h: number): void {
  stamp(p, `trophy${m}${w.toFixed(1)}${h.toFixed(1)}`, x, y, z, (q) => {
    boss(q, m, 0, -h * 0.06, 0.03, h * 0.26, h * 0.34, 0.12, 12);
    trace(q, m, Array.from({ length: 12 }, (_, i): Pt2 => { const a = (i / 12) * Math.PI * 2; return [Math.cos(a) * h * 0.3, -h * 0.06 - Math.sin(a) * h * 0.38]; }), [[-0.02, 0.05], [0.0, 0.11], [0.05, 0.05], [0.06, 0]], 0, true);
    q.box(m, -h * 0.17, h * 0.17, h * 0.31, h * 0.37, 0, 0.12); for (const i of [-1, 0, 1]) boss(q, m, i * h * 0.12, h * 0.42, 0.02, h * 0.06, h * 0.08, 0.09, 6);
    const k = Math.min(1, (w / 2 - 0.05) / (h * 0.9));
    for (const s of [-1, 1] as const) {
      for (const [a, b, r] of [[0.92, 0.42, 0.02], [0.72, 0.48, 0.018], [0.95, 0.1, 0.018], [0.8, -0.4, 0.02]]) { q.detail(0.05, () => q.limb(m, [s * h * 0.14, -h * 0.1, 0.05], [s * h * a * k, h * b, 0.05], r, r * 0.8, 5)); }
      boss(q, m, s * h * 0.52 * k, -h * 0.22, 0.02, h * 0.17, h * 0.22, 0.09, 8);
      boss(q, m, s * h * 0.55 * k, h * 0.14, 0.02, h * 0.12, h * 0.15, 0.08, 7);
      leaf(q, m, [s * h * 0.3, h * 0.2], [s * h * 0.86 * k, h * 0.3], h * 0.26, 0.02, 0.07); leaf(q, m, [s * h * 0.3, -h * 0.3], [s * h * 0.9 * k, -h * 0.12], h * 0.26, 0.02, 0.07);
    }
  });
}

// ---------------------------------------------------------------- doors, roofs, courts

/** two-leaved wooden door with panels, a barred light above when `arch` */
export function door(p: Part, m: Mat, x: number, w: number, lo: number, hi: number, z: number, o: { arch?: boolean; light?: Mat; rows?: number } = {}): void {
  const top = o.arch ? hi - w / 2 : hi;
  p.flat(m, x - w / 2, x + w / 2, lo, top, z, 0.9);
  const rows = o.rows ?? 4;
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [x - w / 2 + 0.06, x - 0.04] : [x + 0.04, x + w / 2 - 0.06];
    for (let i = 0; i < rows; i++) {
      const [u, v] = [lo + 0.12 + (i * (top - lo - 0.3)) / rows, lo + 0.02 + ((i + 1) * (top - lo - 0.3)) / rows];
      p.box(m, a + 0.08, b - 0.08, u, v, z, z + 0.05);
      p.box(m, a + 0.18, b - 0.18, u + 0.1, v - 0.1, z + 0.05, z + 0.09, false, 0.92);
    }
    p.box(m, a - 0.02, b + 0.02, lo, lo + 0.1, z, z + 0.08);
    p.ball('metal#b9a878', [x + s * 0.13, lo + 1.05, z + 0.11], 0.035, 6);
  }
  p.box(m, x - 0.045, x + 0.045, lo, top, z, z + 0.11);
  p.box(m, x - w / 2, x + w / 2, top - 0.14, top + 0.04, z, z + 0.15);
  if (!o.arch) return;
  p.pane({ x, w, lo: top + 0.02, hi, arch: true }, z, m, 2, 1, 0.07, o.light ?? '#46545f');
  p.detail(0.06, () => { for (let i = 1; i < 6; i++) { const a = (i * Math.PI) / 6; p.limb(m, [x + Math.cos(a) * w * 0.16, top + Math.sin(a) * w * 0.16, z + 0.06], [x + Math.cos(a) * w * 0.47, top + Math.sin(a) * w * 0.47, z + 0.06], 0.018, 0.018, 4); } });
  p.arc(m, x, top, w * 0.14, w * 0.18, z, z + 0.07, 0, Math.PI, 8);
}
/** ring with every side moved inwards by its own distance */
export function inset(ring: Pt2[], d: number[]): Pt2[] {
  const n = ring.length;
  const line = (i: number): [Pt2, Pt2] => { const [a, b] = [ring[i], ring[(i + 1) % n]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const u: Pt2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [[a[0] + u[1] * d[i], a[1] - u[0] * d[i]], u]; };
  return ring.map((_, i) => {
    const [[p, u], [q, v]] = [line((i + n - 1) % n), line(i)];
    const k = u[0] * v[1] - u[1] * v[0];
    if (Math.abs(k) < 1e-3) return q;
    const t = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / k;
    return [p[0] + u[0] * t, p[1] + u[1] * t];
  });
}
/** broken roof over a ring (streets seen left to right): steps [inset, height, covering]; sides listed in `party` stay upright. Gives the last ring */
export function mansard(p: Part, ring: Pt2[], steps: Array<[number, number, Mat]>, party: number[], wall: Mat, y: number): Pt2[] {
  let [a, h] = [ring, y];
  for (const [d, y1, m] of steps) {
    const b = inset(ring, ring.map((_, i) => (party.includes(i) ? 0 : d)));
    ring.forEach((_, i) => {
      const j = (i + 1) % ring.length;
      const c: V3[] = [[a[i][0], h, a[i][1]], [a[j][0], h, a[j][1]], [b[j][0], y1, b[j][1]], [b[i][0], y1, b[i][1]]];
      if (party.includes(i)) p.quad(wall, c[0], c[1], c[2], c[3], 0.95);
      else { p.up(m, c[0], c[1], c[2]); p.up(m, c[0], c[2], c[3]); }
    });
    [a, h] = [b, y1];
  }
  return a;
}
/** plain walls round a yard, windows in even rows; the ring runs like the street fronts of a house, so its sides face inwards when turned round */
export function yard(p: Part, k: House, ring: Pt2[], y0: number, y1: number, rows: Array<[number, number]>, o: { w?: number; step?: number; skip?: number[] } = {}): void {
  const c = [...ring].reverse();
  c.forEach((a, i) => { if (!o.skip?.includes(i)) plain(p, k, a, c[(i + 1) % c.length], y0, y1, rows, o); });
}
export function plain(p: Part, k: House, a: Pt2, b: Pt2, y0: number, y1: number, rows: Array<[number, number]>, o: { w?: number; step?: number } = {}): void {
  p.on(a, b, (q, l) => {
    const n = l < 1.8 ? 0 : Math.max(1, Math.round(l / (o.step ?? 2.9)));
    const w = o.w ?? 1.1;
    const xs = Array.from({ length: n }, (_, i) => ((i + 0.5) * l) / n);
    const cut = [y0, ...rows.slice(1).map(([lo], i) => (lo + rows[i][1]) / 2), y1];
    if (!rows.length || !n) { q.wall(k.wall, 0, l, y0, y1, [], 0); return; }
    storeys(q, k, l, xs, rows.map(([lo, hi], i) => ({ y0: cut[i], y1: cut[i + 1], lo, hi, w, dress: (r, x) => stamp(r, `yard${k.trim}${w}${(hi - lo).toFixed(2)}`, x, lo, 0, (s) => { trace(s, k.trim, [[-w / 2, 0], [-w / 2, hi - lo], [w / 2, hi - lo], [w / 2, 0]], [[0, 0], [0, 0.04], [0.14, 0.04], [0.14, 0]]); s.box(k.trim, -w / 2 - 0.18, w / 2 + 0.18, -0.12, 0, 0, 0.12); }) })));
    q.run([[0, 0], [l, 0]], [[0, y1 - 0.42], [0.1, y1 - 0.36], [0.14, y1 - 0.2], [0.28, y1 - 0.08], [0.28, y1], [-0.1, y1 + 0.02]], k.trim);
  });
}
/** glass roof with ribs over a yard, its ridge along the longer way */
export function glassRoof(p: Part, a: Pt2, b: Pt2, half: number, y: number, rise: number, rib: Mat = '#5d6668', glass: Mat = 'sky#7c8f97'): void {
  p.on(a, b, (q, l) => {
    const n = Math.round(l / 1.1);
    for (const s of [-1, 1]) {
      const g: V3[] = [[0, y, s * half], [l, y, s * half], [l, y + rise, 0], [0, y + rise, 0]];
      q.up(glass, g[0], g[1], g[2]); q.up(glass, g[0], g[2], g[3]);
      q.detail(0.08, () => { for (let i = 0; i <= n; i++) q.limb(rib, [(i * l) / n, y + 0.03, s * half], [(i * l) / n, y + rise + 0.03, 0], 0.03, 0.03, 4); for (const t of [0.33, 0.66]) q.limb(rib, [0, y + rise * t + 0.03, s * half * (1 - t)], [l, y + rise * t + 0.03, s * half * (1 - t)], 0.022, 0.022, 4); });
    }
    for (const x of [0, l]) { const t: V3[] = [[x, y, half], [x, y, -half], [x, y + rise, 0]]; q.tri('#b5bab8', t[0], t[1], t[2]); q.tri('#b5bab8', t[1], t[0], t[2]); }
    q.limb(rib, [0, y + rise + 0.03, 0], [l, y + rise + 0.03, 0], 0.05, 0.05, 5);
  });
}
/** blocks from y0 up to y1 under a gutter; light S-shaped ones */
export function corbels(p: Part, m: Mat, path: Pt2[], y1: number, h: number, d0: number, d: number, step: number, w: number, pair = 0): void {
  along(p, path, (q, l) => {
    const n = l < w * 1.3 ? 0 : Math.max(1, Math.round(l / step));
    for (let i = 0; i < n; i++) for (const e of pair ? [-pair / 2, pair / 2] : [0]) { const r = new Part(); corbel(r, m, 0, y1, h, w, d - d0); q.add(r, ((i + 0.5) * l) / n + e, 0, d0); }
  });
}

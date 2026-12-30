import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { corbels, field, railing, steps } from './ringPieces';
import { hoodOn, jamb, sillOn } from './schillerPieces';

/** Storeys and round corners of the houses along Elisabethstraße, as lists of measures. */

export type Kind = 'g' | 'b' | 's';
/** one storey: opening, frame, sill, hood and what lies between them, the same at every axis */
export interface Storey {
  lo: number;
  hi: number;
  /** half width of the opening */
  half: number;
  /** width and depth of the frame */
  frame?: [number, number];
  /** the frame grows wider by this at its upper end */
  ears?: number;
  /** half width, depth, on scrolls */
  sill?: [number, number, boolean?];
  hood?: { y: number; half: number; kind?: Kind; at?: (i: number) => Kind | null; out?: number; rise?: number; drop?: number; w?: number; carved?: boolean };
  /** smooth plate between frame and hood */
  plate?: number;
  /** strips beside the frame that carry the scrolls: distance of their middle from the axis, width, depth, with beads */
  strips?: [number, number, number, boolean?];
  /** panel under the sill: from, to, half width */
  apron?: [number, number, number];
}
export const storey = (q: Part, m: Mat, wall: Mat, xs: number[], s: Storey): void => {
  for (const [i, x] of xs.entries()) {
    const [w, d] = s.frame ?? [0.16, 0.08], h = s.hood, kind = h ? (h.at ? h.at(i) : h.kind ?? 's') : null;
    if (w) jamb(q, m, x, s.half, s.lo, s.hi, w, d);
    if (s.ears) for (const e of [-1, 1]) q.box(m, x + e * (s.half + w + s.ears / 2) - s.ears / 2, x + e * (s.half + w + s.ears / 2) + s.ears / 2, s.hi - 0.32, s.hi + w, 0, d);
    if (s.sill) sillOn(q, m, x, s.sill[0], s.lo, s.sill[1], s.sill[2] ?? false);
    if (s.strips && h) for (const e of [-1, 1]) { const [c, b, t, beads] = s.strips, a = x + e * c; q.box(m, a - b / 2, a + b / 2, s.lo, h.y - (h.drop ?? 0.6), 0, t); if (beads) q.detail(0.06, () => { const n = Math.round((h.y - (h.drop ?? 0.6) - s.lo - 0.2) / 0.2); for (let k = 0; k < n; k++) q.box(m, a - b * 0.28, a + b * 0.28, s.lo + 0.12 + k * 0.2, s.lo + 0.25 + k * 0.2, t, t + 0.03); }); }
    if (h && kind) { if (s.plate) q.box(m, x - h.half + 0.3, x + h.half - 0.3, s.hi + w + 0.08, h.y, 0, s.plate); hoodOn(q, m, wall, x, h.y, h.half, kind, { out: h.out, rise: h.rise, drop: h.drop, w: h.w, carved: h.carved }); }
    if (s.apron) field(q, m, x - s.apron[2], x + s.apron[2], s.apron[0], s.apron[1], 0.05, 0.07);
  }
};

/** Round corner between two sides: the wall on an arc that goes over into both without a bend, a flat piece with the windows in its middle. `turn` is the angle between the sides. */
export interface Turret {
  /** ledge along the arc, `from` and `to` in metres along the wall from its middle */
  rim: (y0: number, y1: number, e: number, m?: Mat, from?: number, to?: number) => void;
  /** the plane of the windows, moved back so that wide hoods go into the round wall */
  mid: (draw: (g: Part, x: number) => void, back?: number) => void;
  corbels: (y0: number, y1: number, d: number, step: number, w?: number) => void;
  /** half the length of the wall along the arc */
  reach: number;
}
export function turret(q: Part, L: number, o: { turn: number; wall: Mat; trim: Mat; y0: number; y1: number; w: number; wins: Array<{ lo: number; hi: number; w: number; arch?: boolean; sash?: Mat; rows?: number }>; sash: Mat }): Turret {
  const t = (o.turn * Math.PI) / 360, r = L / 2 / Math.sin(t), zc = -r * Math.cos(t), at = (f: number, R: number): Pt2 => [L / 2 + R * Math.sin(f), zc + R * Math.cos(f)], fm = Math.asin(o.w / 2 / r), k = Math.max(2, Math.ceil((t - fm) / 0.16));
  for (const s of [-1, 1]) for (let i = 0; i < k; i++) { const a = fm + ((t - fm) * i) / k, b = fm + ((t - fm) * (i + 1)) / k; q.on(at(s < 0 ? -b : a, r), at(s < 0 ? -a : b, r), (p, l) => p.flat(o.wall, 0, l, o.y0, o.y1, 0)); }
  const plane = (draw: (g: Part, l: number) => void, back = 0): void => { const a = at(-fm, r), b = at(fm, r); q.on([a[0], a[1] - back], [b[0], b[1] - back], draw); };
  plane((p, l) => { const wins = o.wins.map((w) => ({ ...w, x: l / 2 })); p.wall(o.wall, 0, l, o.y0, o.y1, wins, 0, 0.18); for (const w of wins) p.casement(w, -0.18, w.sash ?? o.sash, 2, w.rows ?? 3); });
  return {
    reach: t * r,
    mid: (draw, back = 0) => plane((g, l) => draw(g, l / 2), back),
    rim: (y0, y1, e, m = o.trim, from = -t * r, to = t * r) => { const [f0, f1] = [Math.max(-t, from / r), Math.min(t, to / r)], n = Math.max(1, Math.ceil((f1 - f0) / 0.17)), R = r + e, B = r - 0.12, up = y0 > 1.6 ? 0.7 : 0.9; for (let i = 0; i < n; i++) { const a = f0 + ((f1 - f0) * i) / n, b = f0 + ((f1 - f0) * (i + 1)) / n, [p, u, v, w] = [at(a, R), at(b, R), at(a, B), at(b, B)]; q.on(p, u, (g, l) => g.flat(m, 0, l, y0, y1, 0)); q.quad(m, [v[0], y1, v[1]], [p[0], y1, p[1]], [u[0], y1, u[1]], [w[0], y1, w[1]]); q.quad(m, [w[0], y0, w[1]], [u[0], y0, u[1]], [p[0], y0, p[1]], [v[0], y0, v[1]], up); } for (const s of [-1, 1]) { const f = s < 0 ? f0 : f1, p = at(f, R), v = at(f, B); if (s < 0) q.quad(m, [v[0], y0, v[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [v[0], y1, v[1]]); else q.quad(m, [p[0], y0, p[1]], [v[0], y0, v[1]], [v[0], y1, v[1]], [p[0], y1, p[1]]); } },
    corbels: (y0, y1, d, step, w = 0.2) => { const n = Math.max(2, Math.round((2 * t * r) / step)), u = (2 * t) / n; for (let i = 0; i < n; i++) { const c = -t + (i + 0.5) * u; q.on(at(c - u / 2, r), at(c + u / 2, r), (g, l) => bracket(g, o.trim, l / 2, y0, y1, -0.05, d + 0.05, w)); } },
  };
}
/** balcony of stone on a round corner: slab and rail along the arc between two angles, on scrolls */
export const ring = (T: Turret, q: Part, m: Mat, y: number, half: number, out: number, drop = 0.75): void => {
  T.rim(y - 0.3, y - 0.14, out - 0.06, m, -half, half); T.rim(y - 0.14, y, out + 0.08, m, -half - 0.06, half + 0.06); T.mid((g, x) => { for (const s of [-1, 1]) bracket(g, m, x + s * (half - 0.35), y - 0.3 - drop, y - 0.3, 0, out + 0.12, 0.28); }, 0.18);
  T.rim(y, y + 0.14, out, m, -half, half); T.rim(y + 0.74, y + 0.88, out + 0.04, m, -half, half); for (const s of [-1, 1]) T.rim(y + 0.14, y + 0.74, out, m, s < 0 ? -half : half - 0.32, s < 0 ? -half + 0.32 : half);
  T.mid((g, x) => { const n = Math.max(3, Math.round((half * 2 - 0.7) / 0.24)); for (let k = 0; k < n; k++) { const v = x - half + 0.44 + ((k + 0.5) * (half * 2 - 0.88)) / n; g.baluster(m, v, out - 0.1 - (v - x) ** 2 * 0.18, y + 0.14, y + 0.74, 0.08); } });
  void q;
};
/** iron basket before a window: upright bars that swell out below, three bars across, scrolls at the sides */
export const basket = (q: Part, x: number, half: number, lo: number, hi: number, m: Mat = 'iron#222426', belly = 0.34): void => q.detail(0.05, () => {
  const n = 7, h = hi - lo, prof: Pt2[] = [[0.1, hi], [0.1, lo + h * 0.56], [0.14, lo + h * 0.44], [belly * 0.72, lo + h * 0.27], [belly, lo + h * 0.13], [belly * 0.8, lo + 0.1], [0.1, lo + 0.02]];
  for (let k = 0; k <= n; k++) { const v = x - half + (k * 2 * half) / n; for (let i = 0; i + 1 < prof.length; i++) q.limb(m, [v, prof[i][1], prof[i][0]], [v, prof[i + 1][1], prof[i + 1][0]], 0.012, 0.012, 3); q.arc(m, v, hi + 0.04, 0.03, 0.05, 0.09, 0.11, 0, Math.PI * 2, 6); if (k < n) q.arc(m, v + half / n, lo + h * 0.72, half / n * 0.66, half / n * 0.9, 0.09, 0.11, 0, Math.PI * 2, 7); }
  for (const y of [lo + 0.05, lo + h * 0.6, hi - 0.12]) { q.box(m, x - half - 0.16, x + half + 0.16, y - 0.018, y + 0.018, 0.08, 0.12); for (const s of [-1, 1]) q.box(m, x + s * (half + 0.13) - 0.02, x + s * (half + 0.13) + 0.02, y - 0.11, y + 0.11, 0.0, 0.12); }
  for (const s of [-1, 1]) q.on(s < 0 ? [x - half, 0.02] : [x + half, 0.1 + belly], s < 0 ? [x - half, 0.1 + belly] : [x + half, 0.02], (p, l) => { for (const [e, r] of [[0.16, 0.09], [0.32, 0.07]]) p.arc(m, s < 0 ? l * 0.55 : l * 0.45, lo + h * e, r * 0.75, r, -0.008, 0.012, 0, Math.PI * 2, 8); });
});
export { bracket, corbels };
/** surface turned round an upright axis between two angles (0: to the front, in radians), its outline from the foot up: radius, height */
export const turned = (q: Part, m: Mat, cx: number, cz: number, t0: number, t1: number, n: number, prof: Pt2[], light?: number): void => { const P = (i: number, j: number): [number, number, number] => { const f = t0 + ((t1 - t0) * i) / n; return [cx + prof[j][0] * Math.sin(f), prof[j][1], cz + prof[j][0] * Math.cos(f)]; }; q.curve(() => { for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < n; i++) q.quad(m, P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), light); }); };
/** balcony of stone at one axis on two scrolls, its floor at y */
export const perch = (q: Part, m: Mat, x: number, half: number, y: number, out: number, drop: number, w = 0.3): void => { for (const s of [-1, 1]) bracket(q, m, x + s * (half - 0.35), y - 0.32 - drop, y - 0.32, 0, out * 0.88, w); steps(q, m, x - half - 0.06, x + half + 0.06, y - 0.32, [[0.14, out], [0.18, out + 0.14]]); railing(q, m, x - half, x + half, y, out, 0.9); };
/** round bay on a corner, standing on a shell: walls, windows and ledges on one arc */
export const roundBay = (q: Part, o: { c: number; r: number; z: number; open: number; wall: Mat; trim: Mat; sash: Mat; y0: number; y1: number; floors: Array<readonly [number, number, boolean?]>; at: Array<[number, number]>; shell: number }): { rim: Turret['rim']; face: (a: number, draw: (g: Part) => void, back?: number) => void; at: (a: number, e?: number) => Pt2 } => {
  const { c, r, z, open: t } = o, at = (f: number, e = 0): Pt2 => [c + (r + e) * Math.sin(f), z + (r + e) * Math.cos(f)], half = (w: number): number => Math.asin(w / 2 / r), cut = o.at.map(([a, w]) => [a - half(w), a + half(w), a, w]).sort((a, b) => a[0] - b[0]);
  const wall = (f0: number, f1: number): void => { const n = Math.max(1, Math.round((f1 - f0) / 0.2)); turned(q, o.wall, c, z, f0, f1, n, [[r, o.y0], [r, o.y1]]); };
  let f = -t; for (const [a, b, , w] of cut) { wall(f, a); q.on(at(a), at(b), (p, l) => { const wins = o.floors.map(([lo, hi, arch]) => ({ x: l / 2, w: w - 0.24, lo, hi, arch })); p.wall(o.wall, 0, l, o.y0, o.y1, wins, 0, 0.16); for (const v of wins) p.casement(v, -0.16, o.sash, v.w > 0.75 ? 2 : 1, 2); }); f = b; } wall(f, t);
  const rim: Turret['rim'] = (y0, y1, e, m = o.trim, from = -t, to = t) => { turned(q, m, c, z, from, to, Math.max(2, Math.round((to - from) / 0.2)), [[r - 0.1, y0], [r + e, y0], [r + e, y1], [r - 0.1, y1]]); if (from > -t) for (const [v, s] of [[from, -1], [to, 1]]) { const p = at(v, e), b = at(v, -0.1); q.on(s < 0 ? b : p, s < 0 ? p : b, (g, l) => g.flat(m, 0, l, y0, y1, 0)); } };
  // shell under it
  const h = o.shell; turned(q, o.trim, c, z, -t, t, 16, [[0.25, o.y0 - h], [r * 0.35, o.y0 - h * 0.92], [r * 0.66, o.y0 - h * 0.7], [r * 0.88, o.y0 - h * 0.4], [r * 0.98, o.y0 - h * 0.08], [r, o.y0]], 0.92); q.detail(0.1, () => { for (let k = -5; k <= 5; k++) { const a = (k / 5) * 1.35; for (const [g, e] of [[0.7, 0.4], [0.4, 0.08]]) { const p = at(a, -r * (1 - (g > 0.5 ? 0.68 : 0.9))), v = at(a, -r * (1 - (g > 0.5 ? 0.9 : 1))); q.limb(o.trim, [p[0], o.y0 - h * g, p[1]], [v[0], o.y0 - h * e, v[1]], 0.035, 0.045, 4); } } });
  return { at, rim, face: (a, draw, back = 0) => { const p = at(a, -back), u = [Math.cos(a), -Math.sin(a)]; q.on([p[0] - u[0], p[1] - u[1]], [p[0] + u[0], p[1] + u[1]], draw); } };
};

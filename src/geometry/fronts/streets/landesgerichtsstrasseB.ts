import type { Mat, Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { scroll } from '../../heroes/palaceKit';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { pocked } from './bartensteingasseB';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { at, consoles, facets, field, house, run, type Side, type Storey } from './rathausKit';
import { scaled } from './stadiongasseA';
import { leafCap, parapet, pier, stoneBalcony } from './textilKit';

/**
 * One house with two fronts: Landesgerichtsstraße 6, nearly white, and its back, Rathausstraße 5, ochre over dark rough stone. The skeleton is
 * the same (pair of windows, five single ones, pair), the measures and the ornament are not. Each after one photograph laid flat.
 */
type V2 = [number, number];
type Span = [number, number];
export interface Look {
  S: string; no: string; id: string; edge: number; photo: string; L: number; X: number[]; P: Span; up: number; k: number; top: number;
  /** pavement, top of the faceted stones, ledge over them, sunk strip, ledge under the first row of windows */
  ground: number; shop: number; led1: Span; strip1: Span; led2: Span;
  r1: Span; /** top of the rough stones */ rough: number; led3: Span; strip2: Span; led4: Span; r2: Span; /** top of the grooved wall */ groove: number;
  /** architrave, cornice over the second row of windows */ belt: Span; dado: number; r3: Span; cap: number; gable: number; rise: number;
  sill4: Span; r4: Span; hood4: number; belt5: Span; r5: Span; piers: number;
  m: { wall: string; trim: string; low: string; rough: string; shade: string; foot: string; sash: Mat; sash1: Mat; flute: string };
  /** storeys above the eaves, pieces of its own */
  over?: Storey; overX?: number[]; own: (q: Part) => void; ground0: Hole[]; members: FrontMember[]; rich: boolean;
}
const S1 = 1.28, SX = 0.77;
/** ledge along the whole front */
const ledge = (q: Part, m: Mat, a: number, b: number, [y0, y1]: Span, d: number): void => { const h = y1 - y0; q.run([[a, 0], [b, 0]], [[0, y0], [d * 0.3, y0 + h * 0.08], [d * 0.4, y0 + h * 0.4], [d * 0.8, y0 + h * 0.62], [d, y0 + h * 0.72], [d, y1], [0, y1 + 0.03]], m); };
/** field of rough stone in a frame */
const rug = (q: Part, m: Mat, a: number, b: number, y0: number, y1: number, d: number): void => { if (b - a < 0.1) return; bevel(q, m, [[a, y0], [b, y0], [b, y1], [a, y1]], d, 0.045, 0.05); if (b - a > 0.3) pocked(q, m, a + 0.07, b - 0.07, y0 + 0.06, y1 - 0.06, d - 0.005, { step: 0.25, d: 0.04 }); };
/** stones round the head of a window, the middle one smooth */
const wedges = (q: Part, o: Look, x: number, half: number, n: number): void => stamp(q, `lg6 wedges ${o.no}${half}`, x, 0, 0, (t) => {
  const y0 = o.r1[1], y1 = o.rough - 0.03, g = 1.5, key = 0.15;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u = (k: number): number => key + ((half + 0.02 - key) * k) / n, a = u(i) + 0.012, b = u(i + 1) - 0.012, e = i === n - 1 ? y1 - 0.3 : y1, c: V2[] = [[s * a, y0], [s * b, y0], [s * b * g, e], [s * a * g, e]]; bevel(t, o.m.rough, (s > 0 ? c : [c[1], c[0], c[3], c[2]]) as [V2, V2, V2, V2], 0.1, 0.035, 0.04); }
  t.prism(o.m.trim, [[-key + 0.01, y0 - 0.04], [key - 0.01, y0 - 0.04], [key * g, y1], [-key * g, y1]], 0, 0.15);
});
/** half column before the main storey, on the first house with a carved foot */
const post = (q: Part, o: Look, x: number): void => stamp(q, `lg6 post ${o.no}`, x, 0, 0.2, (t) => {
  const m = o.m.trim, r = 0.155, y0 = o.dado + 0.02, y1 = o.cap; t.box(m, -0.21, 0.21, y0, y0 + 0.08, -0.2, 0.21);
  t.lathe(m, [[r * 1.3, y0 + 0.08], [r * 1.32, y0 + 0.14], [r * 1.08, y0 + 0.19], ...(o.rich ? [[r * 1.12, y0 + 0.24], [r * 1.12, y0 + 0.78], [r * 1.26, y0 + 0.8], [r * 1.26, y0 + 0.87], [r, y0 + 0.9]] as V2[] : [[r, y0 + 0.24]] as V2[]), [r * 0.99, y0 + 1.1], [r * 0.86, y1 - 0.42]], 0, 0, 12);
  if (o.rich) { mask(t, m, 0, y0 + 0.56, r * 1.05, 0.34); t.detail(0.08, () => { for (const s of [-1, 1]) { leaf(t, m, [s * 0.03, y0 + 0.4], [s * 0.1, y0 + 0.24], 0.12, r * 1.05, 0.05, 0, true); leaf(t, m, [s * 0.1, y0 + 0.5], [s * 0.13, y0 + 0.74], 0.1, r * 0.8, 0.05, 0, true); } }); }
  at(t, -0.2, (u) => leafCap(u, m, 0, y1, 0.31, 0.36));
});
/** gable on its beam over columns at both ends */
const gable = (q: Part, o: Look, x: number, half: number): void => stamp(q, `lg6 gable ${o.no}${half}`, x, 0, 0, (t) => {
  const m = o.m.trim, h = o.gable - o.cap, w = half + 0.21, e = w + 0.3, y = o.gable, D = 0.52;
  t.box(m, -w, w, o.cap, o.cap + h * 0.24, 0, 0.36); t.box(m, -w - 0.02, w + 0.02, o.cap + h * 0.24, o.cap + h * 0.44, 0, 0.39); t.box(m, -w, w, o.cap + h * 0.44, y - h * 0.24, 0, 0.35);
  t.detail(0.06, () => t.dentils(m, -w, w, y - h * 0.34, y - h * 0.24, 0.3, 0.41, 0.09)); t.run([[-w, 0], [-w, 0.35], [w, 0.35], [w, 0]], [[0, y - h * 0.24], [0.06, y - h * 0.2], [0.1, y - h * 0.1], [D - 0.35, y - h * 0.06], [D - 0.33, y], [-0.36, y + 0.01]], m);
  t.prism(o.m.wall, [[-e + 0.2, y], [e - 0.2, y], [0, y + o.rise - 0.1]], 0, 0.3);
  // the two slopes: a band of stone with a lip
  for (const s of [-1, 1]) for (const [u, v, d] of [[0, 0.11, D + 0.02], [0.1, 0.19, D - 0.1]] as const) { const c: V2[] = [[s * e, y + 0.02 + (v - u) * 0.2 - u * 0.4], [s * e, y + 0.1 - u * 0.8], [0, y + o.rise + 0.02 - u], [0, y + o.rise + 0.02 - v]]; if (u > 0) { c[0] = [s * (e - 0.3), y]; c[1] = [s * (e - 0.12), y + 0.05]; } t.prism(m, s > 0 ? c : [...c].reverse(), 0, d); }
});
/** sill on two small scrolls */
const sill = (q: Part, o: Look, x: number, half: number): void => stamp(q, `lg6 sill ${o.no}${half}`, x, 0, 0, (t) => { const [a, b] = o.sill4, w = half; t.run([[-w, 0], [-w, 0.1], [w, 0.1], [w, 0]], [[0, a], [0.04, a + 0.03], [0.1, b - 0.08], [0.12, b - 0.06], [0.12, b], [-0.1, b + 0.02]], o.m.trim); consoles(t, o.m.trim, [-w + 0.14, w - 0.14], { y: [a - 0.36, a], d: 0.18, w: 0.2 }); });
/** keystone of three steps under the hood */
const steps = (q: Part, o: Look, x: number): void => stamp(q, `lg6 steps ${o.no}`, x, 0, 0, (t) => { const y0 = o.r4[1], y1 = o.hood4 - 0.16; for (const [a, b, d, e] of [[0.13, 0.17, 0.17, 0], [0.25, 0.32, 0.13, 0.06], [0.36, 0.46, 0.1, 0.12]]) t.prism(o.m.trim, [[-a, y0], [a, y0], [b, y1 - e], [-b, y1 - e]], 0, d); });

const front = (q: Part, o: Look): void => {
  const { m, L, X, P } = o, all: V2[] = [[P[0], 0.87], ...X.map((x): V2 => [x, 0.52]), [P[1], 0.87]], mid = X[2];
  const gaps = (free: (w: number) => number, a = 0.04, b = L - 0.04): V2[] => { let x = a; const r: V2[] = []; for (const [c, w] of all) { r.push([x, c - free(w)]); x = c + free(w); } r.push([x, b]); return r.filter(([u, v]) => v - u > 0.06); };
  // faceted stones between the shops
  const wins = o.ground0.map((h) => ({ x: h.x, w: h.w, lo: h.lo - 2, hi: h.hi, free: 0.1 })); facets(q, m.low, 0.02, L - 0.02, o.ground + 0.62, o.shop - 0.04, 0, { h: 0.42, len: 1.6, d: 0.13, wins });
  ledge(q, m.trim, 0, L, o.led1, 0.24); ledge(q, m.low, 0, L, o.led2, 0.15); ledge(q, m.low, 0, L, o.led3, 0.2); ledge(q, m.low, 0, L, o.led4, 0.14);
  // sunk strips under the two rows, a field under each window and each pier
  for (const [i, s] of [o.strip1, o.strip2].entries()) for (const [a, b] of [...gaps((w) => w + 0.1), ...all.map(([x, w]): V2 => [x - w - 0.02, x + w + 0.02])]) if (!(i === 0 && a < mid && b > mid) && !(i === 1 && Math.abs((a + b) / 2 - mid) < 1.7)) { const [u, v] = i === 1 && Math.abs(a - mid) < 1.8 && a < mid + 1.8 && a > mid ? [mid + 1.75, b] : [a, b]; if (v > u) rug(q, m.rough, u + 0.05, v - 0.05, s[0] + 0.05, s[1] - 0.05, 0.05); }
  // rough stones in courses, wedges over the windows
  at(q, 0, (t) => {
    const [y0, y1] = [o.r1[0], o.rough], n = Math.round((y1 - y0) / 0.33), h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) {
      const y = y0 + i * h, c = y + h / 2, over = Math.max(0, (c - o.r1[1] + h * 0.3) / (o.rough - o.r1[1]));
      for (const [a, b] of gaps((w) => (over > 0 ? (c > o.rough - 0.3 ? w * 1.28 : w * (1 + 0.5 * over) + 0.03) : w + 0.02))) { const l = b - a, k = Math.max(1, Math.round(l / 0.8)), odd = i % 2 === 1 && k > 1; for (let j = 0; j < k + (odd ? 1 : 0); j++) { const u = a + (odd ? Math.max(0, j - 0.5) : j) * (l / k), v = a + (odd ? Math.min(k, j + 0.5) : j + 1) * (l / k); bevel(t, m.rough, [[u + 0.014, y + 0.014], [v - 0.014, y + 0.014], [v - 0.014, y + h - 0.014], [u + 0.014, y + h - 0.014]], 0.08, 0.035, 0.04); if (v - u > 0.4) pocked(t, m.rough, u + 0.06, v - 0.06, y + 0.055, y + h - 0.055, 0.075, { step: 0.27, d: 0.04 }); } }
    }
    for (const [x, w] of all) wedges(t, o, x, w, w > 0.6 ? 3 : 2);
  });
  // grooved wall: long and short stones in turn, the short ones in a frame
  { const [y0, y1] = [o.r2[0], o.groove], n = 7, h = (y1 - y0) / n;
    for (let i = 0; i < n; i++) for (const [a, b] of gaps((w) => w + 0.05)) { const l = a < 0.1, r = b > L - 0.1, y = y0 + i * h; if (i % 2 === 0) { q.box(m.low, a, b, y + 0.02, y + h - 0.02, 0, 0.05); rug(q, m.rough, a + 0.02, b - 0.02, y + 0.05, y + h - 0.05, 0.12); } else rug(q, m.rough, a + (l ? 0.02 : 0.2), b - (r ? 0.02 : 0.2), y + 0.07, y + h - 0.07, 0.08); }
    for (const [x, w] of all) { q.box(m.trim, x - w - 0.1, x - w, y0, o.r2[1], 0, 0.06); q.box(m.trim, x + w, x + w + 0.1, y0, o.r2[1], 0, 0.06); q.box(m.trim, x - w - 0.1, x + w + 0.1, o.r2[1], o.groove, 0, 0.06); if (w < 0.6) stamp(q, `lg6 key ${o.no}`, x, 0, 0, (t) => { t.prism(m.trim, [[-0.13, o.r2[1] - 0.02], [0.13, o.r2[1] - 0.02], [0.2, o.belt[0] + 0.2], [-0.2, o.belt[0] + 0.2]], 0, 0.15); for (const s of [-1, 1]) { const c: V2[] = [[s * 0.16, o.r2[1]], [s * 0.34, o.r2[1]], [s * 0.42, o.belt[0]], [s * 0.23, o.belt[0]]]; t.prism(m.trim, s > 0 ? c : c.reverse(), 0, 0.1); } }); } }
  // beam and cornice under the main storey
  { const [a, b] = o.belt; q.run([[0, 0], [L, 0]], [[0.02, a], [0.05, a + 0.02], [0.05, a + 0.12], [0.08, a + 0.14], [0.08, a + 0.24], [0.12, a + 0.28], [0.03, a + 0.32], [0.03, b - 0.3], [0.12, b - 0.26], [0.2, b - 0.16], [0.42, b - 0.13], [0.45, b], [0, b + 0.04]], m.trim); }
  // main storey: columns, beams, gables, what they stand on
  const wide = (x: number): boolean => x === P[0] || x === P[1];
  q.run([[0, 0], [L, 0]], [[0, o.dado - 0.12], [0.05, o.dado - 0.09], [0.1, o.dado - 0.03], [0.1, o.dado + 0.01], [0, o.dado + 0.03]], m.trim);
  for (const x of [P[0], ...X, P[1]]) {
    const at0 = wide(x) ? [-S1, 0, S1] : [-SX, SX], half = at0[at0.length - 1]; for (const u of at0) post(q, o, x + u); gable(q, o, x, half);
    const y0 = o.belt[1] + 0.02, y1 = o.dado + 0.02;
    if (o.rich) { for (const u of at0) { q.box(m.trim, x + u - 0.25, x + u + 0.25, y0, y1 - 0.1, 0, 0.4); q.box(m.trim, x + u - 0.29, x + u + 0.29, y0, y0 + 0.12, 0, 0.44); q.box(m.trim, x + u - 0.3, x + u + 0.3, y1 - 0.1, y1, 0, 0.45); } for (let i = 0; i + 1 < at0.length; i++) parapet(q, m.trim, x + at0[i] + 0.25, x + at0[i + 1] - 0.25, y0, y1 - 0.02, 0.28, 0.21); }
    else { const w = half + 0.27; q.box(m.trim, x - w, x + w, y0, y1 - 0.1, 0, 0.4); q.run([[x - w, 0], [x - w, 0.4], [x + w, 0.4], [x + w, 0]], [[0, y1 - 0.14], [0.05, y1 - 0.1], [0.09, y1 - 0.03], [0.09, y1], [-0.4, y1 + 0.01]], m.trim); q.run([[x - w, 0], [x - w, 0.4], [x + w, 0.4], [x + w, 0]], [[0, y0], [0.05, y0], [0.05, y0 + 0.08], [0, y0 + 0.12]], m.trim); }
    // storey above: hood on a frame or on three fluted piers, sill, keystone
    const e = wide(x) ? S1 + 0.42 : 1.02, w = wide(x) ? S1 + 0.21 : 0.8, h = o.hood4; sill(q, o, x, wide(x) ? S1 + 0.36 : 0.96);
    q.run([[x - w, 0], [x - w, 0.12], [x + w, 0.12], [x + w, 0]], [[0, h - 0.36], [0.02, h - 0.3], [0.05, h - 0.2], [e - w - 0.02, h - 0.12], [e - w, h - 0.09], [e - w, h], [-0.12, h + 0.03]], m.trim); q.box(m.trim, x - w, x + w, h - 0.36, h - 0.02, 0, 0.12);
    if (wide(x)) for (const u of at0) pier(q, m.trim, x + u, 0.36, o.r4[0] - 0.05, h - 0.34, 0.1, u ? 'ionic' : 'plain', { flutes: 6, foot: 0.12, dark: m.flute });
    else { for (const s of [-1, 1]) { q.box(m.trim, x + s * 0.56 - 0.09, x + s * 0.56 + 0.09, o.r4[0] - 0.05, h - 0.34, 0, 0.08); q.box(m.trim, x + s * 0.7 - 0.05, x + s * 0.7 + 0.05, o.r4[0] - 0.05, h - 0.62, 0, 0.05); if (o.rich) q.detail(0.07, () => { for (let y = o.r4[0]; y < h - 0.5; y += 0.12) q.ball(m.trim, [x + s * 0.7, y, 0.05], [0.03, 0.04, 0.025], 5); }); } steps(q, o, x); }
  }
  // top storey: flat piers beside the windows, sunk fields between them
  q.run([[0, 0], [L, 0]], [[0, o.belt5[0]], [0.04, o.belt5[0] + 0.02], [0.05, o.belt5[0] + 0.16], [0.14, o.belt5[1] - 0.14], [0.22, o.belt5[1] - 0.1], [0.22, o.belt5[1]], [0, o.belt5[1] + 0.05]], m.trim);
  { const e: V2[] = []; for (const x of [P[0], ...X, P[1]]) { const w = wide(x) ? 1.02 : 0.5; for (const s of [-1, 1]) q.box(m.trim, x + s * (w + 0.17) - 0.17, x + s * (w + 0.17) + 0.17, o.belt5[1], o.piers, 0, 0.09); if (wide(x)) q.box(m.trim, x - 0.24, x + 0.24, o.belt5[1], o.piers, 0, 0.09); e.push([x - w - 0.34, x + w + 0.34]); }
    let a = 0.08; for (const [u, v] of [...e, [L - 0.08, 0] as V2]) { if (u - a > 0.4) { field(q, m.trim, a + 0.1, u - 0.1, o.r5[0] + 0.02, o.piers - 0.08, 0, 0.055, 0.05); if (o.rich) field(q, m.trim, a + 0.2, u - 0.2, o.r5[0] + 0.12, o.piers - 0.18, 0, 0.03, 0.03); } a = v; } }
  q.run([[0, 0], [L, 0]], [[0, o.piers], [0.1, o.piers + 0.01], [0.11, o.piers + 0.1], [0.16, o.piers + 0.14], [0.16, o.piers + 0.18], [0, o.piers + 0.2]], m.trim);
  o.own(q);
};
const make = (o: Look): ReturnType<typeof house> => {
  const { X, P, m } = o, xs = [P[0], ...X, P[1]], nine = [P[0] - 0.63, P[0] + 0.63, ...X, P[1] - 0.63, P[1] + 0.63], pair = Object.fromEntries([0, 1, 7, 8].map((i) => [i, { win: { w: 0.78 } }])), wide = { win: { w: 1.74, sash: [3, 2] as [number, number] } };
  const side: Side = {
    edges: [o.edge], L: o.L, xs, rows: { 1: { own: o.rich ? { 0: wide, 3: { win: { lo: o.led4[0] + 0.03 } }, 6: wide } : { 0: wide, 6: wide } }, 2: { xs: nine, own: pair }, 3: { xs: nine, own: pair }, 4: { xs: nine, own: pair }, 5: { xs: o.overX ?? [] } },
    base: [{ a: 0, b: o.L, top: o.led4[0], wall: m.low, trim: m.trim, course: 0, split: o.led1[1], foot: [o.ground + 0.6, 0.1, m.foot], holes: [...o.ground0, ...xs.map((x, i): Hole => ({ x, w: i % 6 ? 1.04 : 1.74, lo: o.r1[0], hi: o.r1[1], as: 'sash', m: m.sash1, ring: 0, cols: i % 6 ? 2 : 3, rows: 2 }))] }],
    more: (q) => front(q, o),
  };
  const storeys: Storey[] = [{ y: [o.led4[0], o.belt[1]], w: 1.04, lo: o.r2[0], hi: o.r2[1], wall: m.low, sashes: m.sash1 as string }, { y: [o.belt[1], (o.r3[1] + o.r4[0]) / 2], w: 0.95, lo: o.r3[0], hi: o.r3[1] }, { y: [(o.r3[1] + o.r4[0]) / 2, o.belt5[1]], w: 0.94, lo: o.r4[0], hi: o.r4[1] }, { y: [o.belt5[1], o.over ? o.over.y[0] : o.top], w: 0.92, lo: o.r5[0], hi: o.r5[1] }, ...(o.over ? [o.over] : [])];
  return scaled(house(o.S, o.no, { id: o.id, photos: [o.photo], top: o.over ? o.over.y[1] : o.top, wall: m.wall, trim: m.trim, rough: m.rough, sash: m.sash, foot: m.foot, up: o.up, sides: [side], storeys, members: o.members }), o.k);
};

/** ledge with scrolls and carved leaf between two smooth jambs over the door of the house */
const portal = (q: Part, m: Mat, x: number, half: number, y0: number, y1: number, top: number): void => { for (const s of [-1, 1]) { q.box(m, x + s * (half + 0.17) - 0.17, x + s * (half + 0.17) + 0.17, y0, y1 + 0.3, 0, 0.26); consoles(q, m, [x + s * (half + 0.17)], { y: [top - 0.9, top - 0.2], d: 0.3, w: 0.28, foot: 0.02 }); } q.box(m, x - half - 0.34, x + half + 0.34, y1, top - 0.2, 0, 0.22); q.run([[x - half - 0.44, 0], [x - half - 0.44, 0.3], [x + half + 0.44, 0.3], [x + half + 0.44, 0]], [[-0.04, top - 0.22], [0.02, top - 0.18], [0.12, top - 0.08], [0.14, top], [-0.3, top + 0.03]], m); q.detail(0.08, () => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) leaf(q, m, [x + s * (0.12 + i * 0.22), top - 0.5], [x + s * (0.34 + i * 0.2), top - 0.36 - (i % 2) * 0.2], 0.16, 0.22, 0.07, s * 0.05, true); rosette(q, m, x, top - 0.45, 0.22, 0.13); }); };
const step = (x: number, n: number, d: number): number[] => Array.from({ length: n }, (_, i) => +(x + i * d).toFixed(3));

/* ---------- Landesgerichtsstraße 6 ---------- */
const A = { wall: '#cfcdc9', trim: '#d4d2ce', low: '#c6c4c0', rough: '#bab8b3', shade: '#94928e', foot: '#a5a39e', sash: 'sash#dddcd8', sash1: 'sash#dddcd8', flute: '#c2c0bc', iron: 'metal#2b2d30', blue: 'sash#2b5290', yellow: '#d9bb3a', oak: 'wood#5a3a28', cloth: '#d8c3a4' } as const;
const LA = 23.77, XA = step(6.48, 5, 2.734);
const ownA = (q: Part): void => {
  const m = A.trim, mid = XA[2];
  // balcony of stone with an iron rail, before the middle window
  q.run([[mid - 1.72, 0], [mid - 1.72, 1.05], [mid + 1.72, 1.05], [mid + 1.72, 0]], [[-0.2, 5.8], [-0.12, 5.84], [-0.04, 5.98], [0.03, 6.02], [0.03, 6.14], [-0.3, 6.15]], m); q.quad(m, [mid - 1.75, 6.15, 0], [mid - 1.75, 6.15, 1.0], [mid + 1.75, 6.15, 1.0], [mid + 1.75, 6.15, 0]); q.quad(A.shade, [mid - 1.6, 5.8, 0], [mid + 1.6, 5.8, 0], [mid + 1.6, 5.8, 0.9], [mid - 1.6, 5.8, 0.9]);
  for (const s of [-1, 1]) { scroll(q, m, mid + s * 1.34, 5.02, 5.82, 0, 0.8, 0.36); q.detail(0.1, () => { rosette(q, m, mid + s * 1.34, 4.6, 0.08, 0.17); leaf(q, m, [mid + s * 1.34, 5.0], [mid + s * 1.34, 4.72], 0.24, 0.08, 0.08, 0, true); }); }
  { const y0 = 6.15, y1 = 7.05, bars = (a: [number, number], b: [number, number]): void => q.on(a, b, (t, l) => { t.box(A.iron, 0, l, y1 - 0.04, y1, -0.02, 0.02); t.box(A.iron, 0, l, y0 + 0.08, y0 + 0.11, -0.012, 0.012); t.detail(0.04, () => { const n = Math.round(l / 0.135); for (let i = 0; i <= n; i++) t.box(A.iron, (i * l) / n - 0.009, (i * l) / n + 0.009, y0, y1 - 0.03, -0.009, 0.009); }); }); bars([mid - 1.68, 0], [mid - 1.68, 1.0]); bars([mid - 1.68, 1.0], [mid + 1.68, 1.0]); bars([mid + 1.68, 1.0], [mid + 1.68, 0]); }
  consoles(q, m, [1.62, 4.22, LA - 4.22, LA - 1.62], { y: [6.42, 6.92], d: 0.22, w: 0.26 });
  { const word = 'ZENTRALVERBAND DER HAUSBESITZER', a = 3.75, w = 16.3 / (word.length - 1); for (let i = 0; i < word.length; i++) if (word[i] !== ' ') letters(q, 'metal#3a3c40', word[i], a + i * w, 10.2, 0.44, 0.12, 1, 0.05, false); }
  // carved frieze and scrolls under the eaves
  q.detail(0.1, () => { for (let i = 0; i < 66; i++) { const x = 0.18 + i * 0.36; if (x > LA - 0.1) break; leaf(q, m, [x, 22.36], [x, 22.62], 0.2, 0.02, 0.05, 0, true); q.arc(m, x + 0.18, 22.48, 0.05, 0.085, 0.01, 0.04, 0, Math.PI * 2, 7); } });
  consoles(q, m, run(0.42, LA - 0.42, 33), { y: [22.68, 23.06], d: 0.5, w: 0.24 });
  q.run([[0, 0], [LA, 0]], [[0, 22.64], [0.06, 22.66], [0.06, 22.72], [0.02, 22.74]], m); q.run([[0, 0], [LA, 0]], [[0, 23.04], [0.62, 23.06], [0.64, 23.12], [0.66, 23.24], [0.74, 23.3], [0.8, 23.42], [0.8, 23.46], [0, 23.5]], m);
  // long window in the roof, higher in the middle; its lid runs back into the tiles
  const top = (x: number): number => { const u = Math.max(0, 1 - Math.abs(x - 11.9) / 4.6); return 24.42 + 0.95 * u * u * (3 - 2 * u); }, z = -0.12, posts = [0.55, ...run(4.0, 19.8, 9), 23.2];
  for (let i = 0; i + 1 < posts.length; i++) { const [a, b] = [posts[i], posts[i + 1]], n = 4; for (let k = 0; k < n; k++) { const [u, v] = [a + ((b - a) * k) / n, a + ((b - a) * (k + 1)) / n]; q.quad('metal#38424a', [u, 23.5, z], [v, 23.5, z], [v, top(v) - 0.1, z], [u, top(u) - 0.1, z]); q.prism('metal#55585b', [[u, top(u) - 0.12], [v, top(v) - 0.12], [v, top(v)], [u, top(u)]], z - 0.04, z + 0.14); const d = (x: number): number => z - (top(x) - 23.46) * 0.95; q.quad('metal#6b6e70', [u, top(u), z + 0.14], [v, top(v), z + 0.14], [v, top(v) + 0.06, d(v)], [u, top(u) + 0.06, d(u)]); if (k) q.detail(0.05, () => q.box('metal#23272a', u - 0.025, u + 0.025, 23.5, top(u) - 0.08, z, z + 0.04)); } }
  for (const x of posts) q.box('#b9b7b2', x - 0.09, x + 0.09, 23.46, top(x) - 0.06, z - 0.3, z + 0.08);
  // ground floor: blue frames of the shops, door, sign of the café
  for (const [x, w] of [[2.97, 1.76], [XA[0], 1.2], [XA[1], 1.2]]) { q.box(A.blue, x - w / 2, x + w / 2, 1.42, 1.86, -0.1, 0.05); q.box(A.yellow, x - w / 2, x + w / 2, 1.34, 1.42, -0.1, 0.06); }
  letters(q, '#e4e6ea', 'Bella Volen Gallery', 2.97, 1.65, 0.17, 0.052, 1.56, 0.01, false);
  portal(q, m, mid, 0.8, -1.2, 1.92, 2.86); q.box(A.oak, mid - 0.8, mid + 0.8, -0.96, -0.04, -0.3, -0.24); for (const s of [-1, 1]) q.box(A.oak, mid + s * 0.4 - 0.26, mid + s * 0.4 + 0.26, -0.78, -0.16, -0.24, -0.2); bluePlate(q, mid + 1.36, 2.2, 0.05, 'Landesgerichtsstraße', '6', 0.4); q.box('#7c7564', mid - 2.05, mid - 1.2, 0.0, 0.72, 0, 0.1); letters(q, '#d9d2bd', 'ZENTRALVERBAND', mid - 1.62, 0.5, 0.09, 0.102, 0.74, 0.008, false); letters(q, '#d9d2bd', 'DER HAUSBESITZER', mid - 1.62, 0.34, 0.09, 0.102, 0.74, 0.008, false);
  letters(q, 'metal#a07a34', 'Café Bendl', 17.35, 2.52, 0.5, 0.12, 2.9, 0.05, true);
};
const shopA = (x: number, w: number, as: Hole['as'], kind: Hole['kind'], unit: V2, m: Mat): Hole => ({ x, w, lo: as === 'glazed' ? -0.85 : -0.2, hi: 1.86, as, m, ring: 0, kind, unit } as Hole);
const cloth = { m: A.cloth, d: 1.3, drop: 0.66, valance: 0.2 };
export const l6 = make({
  S: 'landesgericht', no: 'L6', id: 'context-1162', edge: 0, photo: 'commons:Landesgerichtsstraße 02.JPG', L: LA, X: XA, P: [2.97, 20.89], up: 0.9, k: 1.04, top: 23.46, rich: true, m: A,
  ground: -0.9, shop: 1.95, led1: [1.95, 2.2], strip1: [2.26, 2.82], led2: [2.84, 3.05], r1: [3.08, 5.13], rough: 6.05, led3: [6.05, 6.4], strip2: [6.42, 6.94], led4: [6.95, 7.14], r2: [7.18, 9.49], groove: 9.72, belt: [9.74, 10.72], dado: 11.58, r3: [11.71, 14.1], cap: 14.25, gable: 14.72, rise: 0.6,
  sill4: [15.82, 16.02], r4: [16.18, 18.36], hood4: 18.92, belt5: [19.42, 19.88], r5: [20.25, 22.02], piers: 22.1, own: ownA,
  ground0: [shopA(2.97, 1.76, 'shop', 'art', [0.6, 10], A.blue), shopA(XA[0], 1.2, 'shop', 'art', [0.6, 10], A.blue), shopA(XA[1], 1.2, 'glazed', 'art', [0.6, 10], A.blue), { x: XA[2], w: 1.6, lo: -0.9, hi: 1.92, as: 'door', m: A.oak, ring: 0 }, shopA(XA[3], 1.5, 'shop', 'cafe', [13.2, 23.2], 'wood#4a3a2c'), shopA(XA[4], 1.2, 'glazed', 'cafe', [13.2, 23.2], 'wood#4a3a2c'), shopA(20.89, 2.1, 'shop', 'cafe', [13.2, 23.2], 'wood#4a3a2c')],
  members: [{ is: 'awning', over: [3.52, 4.92], y: 1.98, z: 0.12, awning: cloth }, { is: 'awning', over: [5.2, 6.42], y: 1.98, z: 0.12, awning: cloth }],
});

/* ---------- Rathausstraße 5, its back ---------- */
const B = { wall: '#bcab91', trim: '#cbbfaa', low: '#938b7b', rough: '#7f7869', shade: '#6a6456', foot: '#87827a', sash: 'sash#4a3a30', sash1: 'sash#3f322a', flute: '#b3a690', pale: '#d6d0c3', slate: '#5d6064', green: 'wood#24382d', oak: 'wood#33261d' } as const;
const LB = 23.75, XB = step(6.42, 5, 2.68), TB = 23.36, MID: V2 = [5.05, 18.3];
/** steep slate roof, curved, with a dormer of stone that has a gable and four panes */
const mansard = (q: Part, a: number, b: number, x: number): void => {
  const bow: V2[] = [[0.44, TB], [0.28, 24.2], [0.16, 25.4], [0.08, 26.6]]; q.run([[a, 0], [b, 0]], [...bow, [0.02, 26.7]], [B.slate, B.slate, B.slate, B.slate]); q.run([[a, 0], [b, 0]], [[0.08, 26.66], [0.2, 26.72], [0.22, 26.86], [0, 26.92]], 'metal#4a4d50');
  const m = B.pale, h = 1.04; for (const s of [-1, 1]) { q.box(m, x + s * (h + 0.17) - 0.17, x + s * (h + 0.17) + 0.17, TB, 24.5, 0, 0.5); const o: V2[] = [[s * (h + 0.34), TB], [s * (h + 0.62), TB], [s * (h + 0.4), 24.0], [s * (h + 0.34), 24.4]]; q.prism(m, (s > 0 ? o : o.reverse()).map(([u, v]): V2 => [x + u, v]), 0, 0.46); }
  q.box(m, x - h, x + h, 24.24, 24.5, 0, 0.5); q.pane({ x, w: 2 * h, lo: TB, hi: 24.24 }, 0.36, B.sash, 4, 0, 0.08);
  q.run([[x - h - 0.4, 0], [x - h - 0.4, 0.5], [x + h + 0.4, 0.5], [x + h + 0.4, 0]], [[-0.02, 24.48], [0.06, 24.52], [0.12, 24.62], [-0.5, 24.66]], m); q.prism(m, [[x - h - 0.5, 24.62], [x + h + 0.5, 24.62], [x, 25.2]], 0, 0.56); q.prism(B.wall, [[x - h + 0.02, 24.68], [x + h - 0.02, 24.68], [x, 25.06]], 0.55, 0.565);
};
const ownB = (q: Part): void => {
  const m = B.trim, mid = XB[2];
  // stone balcony on two broad scrolls with leaves
  stoneBalcony(q, m, mid - 1.92, mid + 1.92, 7.5, 1.2, [], { posts: [mid - 0.75, mid + 0.75], h: 0.82 });
  for (const s of [-1, 1]) { scroll(q, m, mid + s * 1.42, 6.1, 7.18, 0, 1.0, 0.42); q.detail(0.1, () => { for (const u of [-1, 1]) leaf(q, m, [mid + s * 1.42 + u * 0.08, 6.4], [mid + s * 1.42 + u * 0.1, 5.75], 0.22, 0.14, 0.1, u * 0.06, true); rosette(q, m, mid + s * 1.42, 6.85, 0.86, 0.14); }); }
  // smooth beam and deep cornice without scrolls
  q.run([[0, 0], [LB, 0]], [[0, 22.42], [0.05, 22.44], [0.05, 22.6], [0.1, 22.64], [0.12, 22.74], [0.22, 22.86], [0.36, 22.94], [0.66, 22.98], [0.68, 23.12], [0.74, 23.18], [0.82, 23.32], [0.82, TB], [0, TB + 0.04]], m);
  // above it: slate on both sides, between them the storey built up later
  mansard(q, 0, MID[0] - 0.1, 2.92); mansard(q, MID[1] + 0.1, LB, 20.75);
  { const [a, b] = MID, p = B.pale; for (const [y, h, d] of [[25.4, 0.12, 0.05], [25.86, 0.16, 0.12]]) q.box(p, a, b, y, y + h, 0, d); q.run([[a, 0], [a, 0.08], [b, 0.08], [b, 0]], [[0, 26.2], [0.08, 26.32], [0.24, 26.48], [0.3, 26.6], [0.44, 26.64], [0.44, 26.9], [-0.08, 26.96]], p); for (const [x, s] of [[a, -1], [b, 1]]) q.box(p, Math.min(x, x + s * 0.12), Math.max(x, x + s * 0.12), TB, 26.7, 0, 0.3); }
  portal(q, B.low, mid, 0.72, -0.4, 3.02, 4.2); bluePlate(q, mid + 1.42, 2.5, 0.05, 'Rathausstraße', '5', 0.4);
  // wooden front of the restaurant with its long blind of cloth
  const g = B.green, a = 13.75, b = 22.9; q.box(g, a, b, 2.42, 2.98, -0.1, 0.1); for (const x of [a + 0.08, 15.95, 18.6, b - 0.08]) q.box(g, x - 0.08, x + 0.08, -0.4, 2.42, -0.1, 0.09); letters(q, '#c9b45c', 'Dorfstube', 18.9, 2.72, 0.32, 1.02, 3, 0.012, true);
  for (const x of [a - 0.32, b + 0.3]) { q.box('metal#26282a', x - 0.03, x + 0.03, 2.4, 2.5, 0, 0.3); q.prism('#d9cfa6', [[x - 0.07, 1.98], [x + 0.07, 1.98], [x + 0.12, 2.34], [x - 0.12, 2.34]], 0.2, 0.42); q.prism('metal#26282a', [[x - 0.14, 2.34], [x + 0.14, 2.34], [x, 2.48]], 0.18, 0.44); }
};
export const n5 = make({
  S: 'rathaus', no: 'N5', id: 'context-1234', edge: 14, photo: 'commons:Landesgerichtsstraße 02a.JPG', L: LB, X: XB, P: [2.95, 20.7], up: 0.05, k: 1.065, top: TB, rich: false, m: B,
  ground: 0, shop: 3.0, led1: [3.0, 3.32], strip1: [3.52, 4.1], led2: [4.12, 4.32], r1: [4.34, 6.48], rough: 7.16, led3: [7.16, 7.48], strip2: [7.56, 8.0], led4: [8.0, 8.2], r2: [8.27, 10.54], groove: 10.92, belt: [10.94, 11.72], dado: 12.62, r3: [12.9, 14.9], cap: 15.02, gable: 15.5, rise: 0.62,
  sill4: [16.5, 16.72], r4: [16.87, 18.72], hood4: 19.34, belt5: [19.72, 20.2], r5: [20.48, 22.1], piers: 22.2, own: ownB,
  over: { y: [TB, 26.9], w: 0.95, lo: 23.95, hi: 24.98, wall: B.pale, trim: B.pale }, overX: [6.35, 8.95, 11.55, 14.1, 16.65],
  ground0: [{ x: 2.95, w: 1.8, lo: 0.7, hi: 2.92, as: 'shop', m: B.sash1, ring: 0, kind: 'generic', unit: [0.6, 10] }, ...[0, 1].map((i): Hole => ({ x: XB[i], w: 1.16, lo: 0.7, hi: 2.92, as: 'shop', m: B.sash1, ring: 0, kind: 'generic', unit: [0.6, 10] })), { x: XB[2], w: 1.44, lo: -0.1, hi: 3.0, as: 'door', m: B.oak, ring: 0 }, ...([[14.88, 1.9, 0], [17.27, 2.4, 1], [20.72, 3.9, 0]] as const).map(([x, w, d]): Hole => ({ x, w, lo: d ? -0.1 : 0.55, hi: 2.44, as: d ? 'glazed' : 'shop', m: B.green, ring: 0, kind: 'restaurant', unit: [13.8, 22.8] }))],
  members: [{ is: 'awning', over: [3.62, 6.65], y: 3.02, z: 0.1, awning: { m: '#24382d', d: 0.95, drop: 0.22, valance: 0.26 } }],
});

import { Part, type V3 } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { AXIS, face } from './frame';
import { CARVED, corbels, DARK, glaze, head, IRON, LEAD, mould, noise, op, outline, PALE, reseed, SHADE, SHAFT, shaft, SLATE, STONE, sweep, vane, wall, WOOD, ZINC, type Op } from './gothic';
import { balcony, crown, dormer, impost, L, noble, PROF, stoneDormer, triple } from './wings';
import { archway, HALL, petals, pillar } from './towers';
import { backBay, vault } from './loggia';
import { ironwork, roll, twice } from './roofs';
import { wide, wideOp } from './arms';

/**
 * The Arkadenhof and the six small courts.
 * Arkadenhof after "Wiener Rathaus, Innenhof" (long side) and "1010 Wien, Wiener Rathaus Innenhof 01 2024-01-22" (view to the tower), Commons.
 */
const FLOOR = 0.62;

/** pair of windows with flat round heads on the low floor */
function low(p: Part, x: number, d: number, w: number, bar = 0.065): Op[] {
  return [-1, 1].map((s) => {
    const o = op(x + s * d, w, 10.75, 13.35, 0.24);
    glaze(p, o, -0.26, WOOD, { bar, n: 2, transom: 12.55 });
    sweep(p, CARVED, outline(o, 2), [[0, 0], [0.03, 0.07], [0.1, 0]], false, 0.09);
    return o;
  });
}

/** one bay of the Arkadenhof; `arch` false where the terrace or the stair turret hides the walk */
function bay(b: number, v: number, arch: boolean, lamp: boolean): Part {
  reseed(70 + v);
  const p = new Part();
  const [l, r] = [-b / 2, b / 2];
  if (arch) {
    const a = archway(p, 0, 0, b - 0.98, 5.2, 8.35, 0.95);
    wall(p, STONE, l, r, 5.2, L.string, [{ ...a, lo: 5.2 }], 0, 0.95, 7);
    const q = new Part();
    wall(q, STONE, l, r, 5.2, 9, [{ ...a, lo: 5.2 }], 0.95, 0, 7);
    p.add(q, 0, 0, 0, Math.PI);
    vault(p, l, r, -0.85, -5, 5.3, 3.3, lamp);
    backBay(p, 0, b, -5);
    p.quad('slab#a9a49a', [l, 0.65, 0.2], [r, 0.65, 0.2], [r, 0.65, -5], [l, 0.65, -5]);
    p.flat(PALE, l, r, 0.4, 0.65, 0.2);
  }
  mould(p, PALE, l, r, PROF.string, 0);
  p.dentils(CARVED, l, r, L.string + 0.12, L.string + 0.32, 0.05, 0.2, 0.4);
  const m = low(p, 0, 0.72, 1);
  wall(p, STONE, l, r, 10.3, 15, m, 0, 0.26, 2);
  p.detail(0.12, () => { for (const x of [l + 0.06, r - 0.06, 0]) p.box(CARVED, x - 0.06, x + 0.06, 10.6, 13.6, 0, 0.08); });
  mould(p, PALE, l, r, PROF.sill, 0);
  const big = noble(p, 0, 0, 2.5, false);
  p.add(petals(), 0, 20.22, -0.3, 0, 0.17);
  wall(p, STONE, l, r, 14.9, 22.5, [big], 0, 0.36, 4);
  impost(p, l, -1.25, 0); impost(p, 1.25, r, 0);
  mould(p, PALE, l, r, PROF.upper, 0);
  const t = triple(p, 0, 0);
  wall(p, STONE, l, r, 23.5, 28.2, t, 0, 0.3, 3);
  crown(p, l, r, 0, { bare: true, out: 0.62 });
  dormer(p, 0, 29.45, -0.3, 1.47, 0.95, 1.65, 1.2);
  return p;
}
function row(w: Part, a: Pt2, b: Pt2, n: number, arch: (i: number) => boolean) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) / n;
  const cache = new Map<string, Part>();
  for (let i = 0; i < n; i++) {
    const [v, open, lamp] = [i % 2, arch(i), i % 2 === 0];
    const k = `${v}${open}`;
    let q = cache.get(k);
    if (!q) cache.set(k, (q = bay(len, v, open, lamp)));
    face(w, q, [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], [a[0] + ((b[0] - a[0]) * (i + 1)) / n, a[1] + ((b[1] - a[1]) * (i + 1)) / n]);
    if (open && i && arch(i - 1)) pillarAt(w, a, b, i / n);
  }
}
function pillarAt(w: Part, a: Pt2, b: Pt2, t: number) {
  const q = new Part();
  pillar(q, 0, -0.47, 0.65, 5.2, 0.45);
  w.add(q, a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, Math.atan2(a[1] - b[1], b[0] - a[0]));
}

/** middle of the long sides: three wide bays with a balcony, tympana with the double eagle and stone dormers */
function risalit(len: number): Part {
  reseed(90);
  const p = new Part();
  const [h, b] = [len / 2, 5.0];
  const xs = [-b, 0, b];
  const arches = xs.map((x) => archway(p, x, 0, 4.05, 5, 8.85, 1.6));
  wall(p, STONE, -h, h, 0.65, L.string, arches, 0, 1.6, 7);
  const q = new Part();
  wall(q, STONE, -h, h, 0.65, 9.2, arches.map((a) => ({ ...a, x: -a.x })), 1.6, 0, 7);
  p.add(q, 0, 0, 0, Math.PI);
  for (const x of xs) {
    vault(p, x - len / 6, x + len / 6, -1.5, -5.7, 5.3, 3.4, true);
    backBay(p, x, len / 3, -5.7, x === 0);
    for (const s of [-1, 1]) for (const [d, e] of [[-0.12, 0], [0.14, 0.4], [0.14, 1.2]]) shaft(p, SHAFT, x + s * (2.025 - d), -e, 1.5, 5.05, 0.14, true, 0.6);
  }
  p.quad('slab#a9a49a', [-h, 0.65, 0.2], [h, 0.65, 0.2], [h, 0.65, -5.7], [-h, 0.65, -5.7]);
  p.flat(PALE, -h, h, 0.4, 0.65, 0.2);
  for (const [l, r] of [[-h, -b - 2.05], [-b + 2.05, -2.05], [2.05, b - 2.05], [b + 2.05, h]]) { mould(p, PALE, l, r, [[0.24, 0.65], [0.24, 1.2], [0.12, 1.42], [0, 1.5]], 0); mould(p, PALE, l, r, [[0, 4.6], [0.12, 4.7], [0.2, 4.95], [0.2, 5.1], [0, 5.2]], 0); }
  mould(p, PALE, -h, h, PROF.string, 0);
  p.dentils(CARVED, -h, h, L.string + 0.12, L.string + 0.32, 0.05, 0.2, 0.4);
  const m = xs.flatMap((x) => low(p, x, 0.92, 1.18));
  wall(p, STONE, -h, h, 10.3, 15, m, 0, 0.26, 2);
  balcony(p, -h + 0.05, h - 0.05, 0.02, [-h + 0.35, -h + 1.35, -3.05, -1.95, 1.95, 3.05, h - 1.35, h - 0.35], 1.3, true);
  // wide arches of three lights
  const big = xs.map(wideOp);
  wall(p, STONE, -h, h, 14.9, 22.8, big, 0, 0.42, 6);
  for (const o of big) wide(p, o);
  impost(p, -h, -b - 2.1, 0); impost(p, -b + 2.1, -2.1, 0); impost(p, 2.1, b - 2.1, 0); impost(p, b + 2.1, h, 0);
  mould(p, PALE, -h, h, PROF.upper, 0);
  const tops = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].flatMap((k) => triple(p, k * 2.3, 0, 2, L.light, 26.1, 0.72, 0.92));
  wall(p, STONE, -h, h, 23.5, 28.2, tops, 0, 0.3, 3);
  crown(p, -h, h, 0, { bare: true, out: 0.7 });
  for (const x of xs) stoneDormer(p, x * 0.82, 28.85, 0.2, 2.5, true);
  // ends that meet the wall of the wing
  for (const s of [-1, 1]) {
    p.on(s > 0 ? [h, 0] : [-h, -0.75], s > 0 ? [h, -0.75] : [-h, 0], (e, l) => { e.flat(STONE, 0, l, 0.65, 28.9, 0); for (const f of [PROF.string, PROF.sill, PROF.upper]) mould(e, PALE, 0, l, f, 0); });
    p.box(CARVED, s > 0 ? h : -h - 0.55, s > 0 ? h + 0.55 : -h, 27.95, 28.8, -0.75, 0.7);
  }
  return p;
}
/** polygonal stair tower at the west end */
function turret(w: Part) {
  const p = new Part();
  const [R, n] = [4.85, 8];
  const h = R * Math.tan(Math.PI / n);
  for (const i of [-2, -1, 0, 1, 2]) {
    reseed(100 + i);
    const f = new Part();
    const gate = Math.abs(i) < 2;
    const g = gate ? op(0, 1.9, 0.65, 4.9, 1.5) : op(0, 1.2, 2.2, 5.4, 0.9);
    wall(f, STONE, -h, h, 0.65, L.string, [g], R, 0.5, 5);
    if (gate) { f.flat('#573525', -0.95, 0.95, 0.65, 3.45, R - 0.45); f.detail(0.1, () => { for (const s of [-1, 1]) for (const [a, b] of [[0.9, 1.6], [1.75, 3.2]]) f.box('#4c3022', s * 0.47 - 0.33, s * 0.47 + 0.33, a, b, R - 0.45, R - 0.4); f.box('metal#b59a5a', 0.08, 0.12, 1.6, 1.85, R - 0.4, R - 0.32); }); glaze(f, { ...g, lo: 3.45 }, R - 0.45, WOOD, { lit: 1 }); }
    else glaze(f, g, R - 0.45, WOOD);
    sweep(f, CARVED, outline(g, 5), [[0, R], [0.04, R + 0.13], [0.18, R + 0.09], [0.32, R + 0.18], [0.4, R]]);
    mould(f, PALE, -h, h, PROF.string, R);
    // tall windows of the stairs, each pair a storey
    for (const [lo, hi, w2] of [[10.8, 13.5, 0.95], [15.9, 21.3, 1.1], [23.6, 27.2, 0.95]]) {
      const two = [-1, 1].map((s) => op(s * 0.78, w2, lo, hi, w2 * 0.75));
      wall(f, STONE, -h, h, lo < 11 ? L.string + 0.3 : lo - 1.1, lo < 11 ? 15 : lo < 16 ? 22.6 : 30.6, two, R, 0.4, 3);
      for (const q of two) { glaze(f, q, R - 0.36, WOOD, { n: 3 }); sweep(f, CARVED, outline(q, 3), [[0, R], [0.04, R + 0.09], [0.17, R]]); }
      shaft(f, SHAFT, 0, R + 0.03, lo, two[0].sp, 0.1);
    }
    mould(f, PALE, -h, h, PROF.sill, R); mould(f, PALE, -h, h, PROF.upper, R);
    f.flat(STONE, -h, h, 30.4, 33.4, R);
    const eye = op(0, 1, 30.6, 32.1, 0.5);
    f.flat(DARK, -0.5, 0.5, 30.6, 31.6, R + 0.01); for (let k = 0, e = head(eye, 3); k + 1 < e.length; k++) f.tri(DARK, [0, 31.6, R + 0.01], [...e[k + 1], R + 0.01], [...e[k], R + 0.01]);
    sweep(f, CARVED, outline(eye, 3), [[0, R], [0, R + 0.1], [0.16, R + 0.1], [0.2, R]]);
    mould(f, PALE, -h, h, [[0, 29.3], [0.12, 29.4], [0.12, 29.6], [0, 29.8]], R);
    corbels(f, CARVED, -h, h, 32.5, 33.3, R, 0.5, 0.5);
    p.add(f, 0, 0, 0, (i * Math.PI) / 4);
  }
  const c = R / Math.cos(Math.PI / n);
  const at = (i: number, k = 1): V3 => { const a = ((i + 0.5) / n) * Math.PI * 2; return [Math.sin(a) * c * k, 0, Math.cos(a) * c * k]; };
  for (const i of [-3, -2, -1, 0, 1, 2]) { const [x, , z] = at(i); shaft(p, SHAFT, x, z, 0.65, 9.7, 0.2, false, 0.5); shaft(p, SHAFT, x, z, 10.45, 32.4, 0.17, false, 0.5); }
  const ring = Array.from({ length: n }, (_, i): Pt2 => { const [x, , z] = at(i); return [x, z]; });
  p.run(ring, [[0, 33.25], [0.55, 33.3], [0.55, 33.45], [0.72, 33.6], [0.72, 33.85], [0.35, 34]], PALE, true);
  // slate pyramid in two pitches with lead ribs and a stone dormer on every other side
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i, 1.06), at(i + 1, 1.06)];
    const [e, f] = [at(i, 0.09), at(i + 1, 0.09)];
    a[1] = b[1] = 33.95; e[1] = f[1] = 48.4;
    p.quad(SLATE, a, b, f, e);
    p.limb(LEAD, a, e, 0.14, 0.09, 5);
  }
  p.lathe(LEAD, [[0.62, 48], [0.42, 48.6], [0.5, 48.75], [0.24, 49], [0.16, 49.9], [0.27, 50.05], [0.1, 50.3]], 0, 0, 8);
  vane(p, 0, 50.1, 0, 2.6, IRON);
  const d = new Part();
  dormer(d, 0, 34.6, 4.82, 3.05, 1.1, 1.9, 1.7);
  for (const i of [-2, 0, 2]) p.add(d, 0, 0, 0, (i * Math.PI) / 4);
  w.add(p, AXIS, 0, -110.3);
}

/** plain storeys round the small courts, one bay */
function plain(b: number, v: number): Part {
  reseed(120 + v);
  const p = new Part();
  const [l, r] = [-b / 2, b / 2];
  const m = '#d3c7ae';
  const rows: Op[] = [op(0, 1.25, 1.7, 4.2, 0.3), op(0, 1.25, 6, 8.7, 0.3), op(0, 1.3, 10.75, 13.2, 0), op(0, 1.4, 16, 20.2, 0.7), op(0, 1.3, 23.6, 26, 0)];
  const at = [0.4, 5.2, 9.9, 14.7, 22.4, 27.4];
  rows.forEach((o, i) => {
    wall(p, m, l, r, at[i], at[i + 1], [o], 0, 0.22, 1, m);
    glaze(p, o, -0.2, i % 2 ? '#e8e2d4' : '#7a4a30', { n: 1, bar: 0.074 });
    sweep(p, PALE, outline(o, 1), [[0, 0], [0.03, 0.08], [0.16, 0]], false, 0.15);
    mould(p, PALE, -o.w / 2 - 0.2, o.w / 2 + 0.2, [[0, o.lo - 0.18], [0.16, o.lo - 0.08], [0, o.lo]], 0);
  });
  for (const [y, d] of [[5.3, 0.12], [9.8, 0.16], [14.4, 0.2], [22.4, 0.14]]) mould(p, PALE, l, r, [[0, y], [d, y + 0.14], [0, y + 0.35]], 0);
  mould(p, PALE, l, r, [[0, 27.4], [0.12, 27.5], [0.12, 27.9], [0.4, 28.3], [0.5, 28.5], [0.5, 28.8], [-0.2, 29.05]], 0);
  return p;
}

export function courts(w: Part) {
  const [c, e, f] = [17.15, -30, -110.1];
  // Arkadenhof: the east bays of the walk are inside the terrace building
  for (const s of [1, -1]) {
    const x = AXIS + s * c;
    const rows: Array<[number, number]> = [[e, -61.8], [-78.1, f]];
    for (const [a, b] of rows) {
      // seen from the court the south side runs away from the tower, the north side towards it
      const [p, q]: Pt2[] = s > 0 ? [[x, b], [x, a]] : [[x, a], [x, b]];
      const near = a === e;
      row(w, p, q, 9, (i) => !near || (s > 0 ? i < 8 : i > 0));
    }
    face(w, risalit(16.3), [AXIS + s * 16.4, s > 0 ? -78.1 : -61.8], [AXIS + s * 16.4, s > 0 ? -61.8 : -78.1]);
    // west end on both sides of the stair turret
    if (s > 0) row(w, [AXIS + 5.7, f], [AXIS + c, f], 3, () => true); else row(w, [AXIS - c, f], [AXIS - 5.7, f], 3, () => true);
    // solid ends of the walks: at the terrace building, and round the corner at the west end
    const [u0, u1] = s > 0 ? [x - 0.4, x + 5.2] : [x - 5.2, x + 0.4];
    w.on([u1, e - 5.72], [u0, e - 5.72], (q, l) => q.flat(HALL, 0, l, 0.6, 9.4, 0));
    w.flat(HALL, u0 - (s > 0 ? 0 : 0.5), u1 + (s > 0 ? 0.5 : 0), 0.6, 9.4, f - 5);
    w.on(s > 0 ? [x + 5, f] : [x - 5, f - 5.1], s > 0 ? [x + 5, f - 5.1] : [x - 5, f], (q, l) => { const t = new Part(); t.flat(HALL, 0, l, 0.6, 9.4, 0); q.add(t, l, 0, 0, Math.PI); });
    w.on(s > 0 ? [AXIS + 5.7, f] : [AXIS - 5.7, f - 5.1], s > 0 ? [AXIS + 5.7, f - 5.1] : [AXIS - 5.7, f], (q, l) => q.flat(HALL, 0, l, 0.6, 9.4, 0));
    w.volume([[Math.min(x, x + s * 5.2), f - 5.1], [Math.max(x, x + s * 5.2), f - 5.1], [Math.max(x, x + s * 5.2), f + 0.1], [Math.min(x, x + s * 5.2), f + 0.1]], 0.5, 0.65, 'slab#a9a49a', SHADE);
    w.quad('#c9bb9f', [Math.min(x, x + s * 5.2), 8.7, f - 5.1], [Math.max(x, x + s * 5.2), 8.7, f - 5.1], [Math.max(x, x + s * 5.2), 8.7, f + 0.1], [Math.min(x, x + s * 5.2), 8.7, f + 0.1]);
    // roof of the middle part
    twice(w, SLATE, s > 0 ? [[16.6, -62, 29], [16.6, -78, 29], [21.9, -74.4, 39.7], [21.9, -65.6, 39.7]] : []);
  }
  twice(w, SLATE, [[16.6, -62, 29], [21.9, -65.6, 39.7], [24.3, -65.6, 36], [24.3, -62, 35.6]]);
  twice(w, SLATE, [[16.6, -78, 29], [21.9, -74.4, 39.7], [24.3, -74.4, 36], [24.3, -78, 35.6]]);
  twice(w, ZINC, [[21.9, -65.6, 39.7], [21.9, -74.4, 39.7], [24.3, -74.4, 36], [24.3, -65.6, 36]]);
  for (const z of [[-62, -65.6], [-78, -74.4]]) roll(w, [16.6, z[0], 29], [21.9, z[1], 39.7], 0.15);
  roll(w, [21.9, -65.6, 39.75], [21.9, -74.4, 39.75], 0.14);
  ironwork(w, [21.9, -65.8], [21.9, -74.2], 39.85, 1);
  for (const s of [1, -1]) for (const z of [-65.6, -74.4]) vane(w, AXIS + s * 21.9, 39.7, z, 3.4, IRON);
  w.flat(STONE, AXIS - 5.8, AXIS + 5.8, 0.6, 29.5, f);
  row(w, [AXIS + c, e], [AXIS - c, e], 9, () => false);
  turret(w);
  terrace(w, c);
  w.volume([[AXIS - c - 0.1, f], [AXIS + c + 0.1, f], [AXIS + c + 0.1, e], [AXIS - c - 0.1, e]], 0.45, FLOOR, 'slab#aaa69d', SHADE);
  small(w);
}

/** low building in front of the east end with a terrace on its roof */
function terrace(w: Part, c: number) {
  const p = new Part();
  const b = (2 * c) / 9;
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * b;
    reseed(110 + i);
    const a = archway(p, x, 0, b - 0.95, 5.2, 8.35, 0.5);
    wall(p, STONE, x - b / 2, x + b / 2, 0.62, 9.3, [a], 0, 0.5, 7);
    glaze(p, a, -0.46, WOOD, { n: 7, transom: 5.2, lit: 0.8 });
    p.detail(0.08, () => { for (const y of [1.5, 3.3]) p.box(WOOD, x - a.w / 2, x + a.w / 2, y, y + 0.08, -0.46, -0.4); for (const k of [-0.7, 0.7]) p.box(WOOD, x + k - 0.035, x + k + 0.035, 0.65, 6.8, -0.46, -0.4); });
    for (const s of [-1, 1]) shaft(p, SHAFT, x + s * (a.w / 2 + 0.06), 0.02, 1.3, 5.2, 0.13, true, 0.5);
    p.box(PALE, x + b / 2 - 0.55, x + b / 2 + 0.55, 0.62, 1.3, 0, 0.18);
  }
  mould(p, PALE, -c, c, [[0, 9.1], [0.12, 9.2], [0.3, 9.45], [0.3, 9.7], [0, 9.9]], 0);
  // rail of the terrace
  p.box(IRON, -c, c, 10.92, 10.98, -0.12, -0.06, true);
  p.detail(0.03, () => { for (let i = 0; i <= 170; i++) p.box(IRON, -c + (i * 2 * c) / 170 - 0.012, -c + (i * 2 * c) / 170 + 0.012, 9.9, 10.95, -0.1, -0.08, true); });
  p.quad('slab#8f8c86', [-c, 9.9, 0], [c, 9.9, 0], [c, 9.9, -5.75], [-c, 9.9, -5.75]);
  w.add(p, AXIS, 0, -35.7, Math.PI);
}

/** the six small courts with the low buildings in them */
function small(w: Part) {
  const kinds = new Map<string, Part[]>();
  for (const [z0, z1] of [[-51.1, -29.3], [-78, -62], [-114.4, -88.9]]) for (const s of [1, -1]) {
    const [x0, x1] = [AXIS + (s > 0 ? 36.8 : -58.85), AXIS + (s > 0 ? 58.85 : -36.8)];
    // walls look inward: walk the ring clockwise seen from above
    const ring: Pt2[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % 4]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.round(len / 3.65);
      const k = (len / n).toFixed(3);
      let set = kinds.get(k);
      if (!set) kinds.set(k, (set = [0, 1, 2].map((v) => plain(len / n, v))));
      for (let j = 0; j < n; j++) {
        const at = (t: number): Pt2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        face(w, set[Math.floor(noise(j + i * 7, a[0]) * 3)], at(j / n), at((j + 1) / n));
      }
    }
    w.volume([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0.45, FLOOR, 'slab#99958d', SHADE);
  }
  const wallOf = (ring: Pt2[], y: number, step: number, top: string) => {
    ring.forEach((a, i) => w.on(a, ring[(i + 1) % ring.length], (q, l) => {
      const n = Math.max(1, Math.round(l / step));
      for (let j = 0; j < n; j++) {
        const o = op(((j + 0.5) * l) / n, (l / n) * 0.62, 1.3, y - 1, 0);
        wall(q, '#d8cfba', (j * l) / n, ((j + 1) * l) / n, 0.6, y, [o], 0, 0.15);
        glaze(q, o, -0.13, '#5b5f60', { bar: 0.07 });
      }
      mould(q, PALE, 0, l, [[0, y - 0.35], [0.2, y - 0.25], [0.2, y + 0.12], [-0.25, y + 0.16]], 0);
    }));
    w.volume(ring.map(([a, b]): Pt2 => [a, b]), y, y + 0.02, top, top);
  };
  const box = (x0: number, x1: number, z0: number, z1: number): Pt2[] => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  // round pavilion, glass hall (north), stepped block and timber-roofed hall (south): outlines from the surface map
  wallOf(Array.from({ length: 16 }, (_, i): Pt2 => { const a = (i / 16) * Math.PI * 2; return [47.6 + Math.sin(a) * 8.2, -40.5 + Math.cos(a) * 8.2]; }), 5, 3, ZINC);
  wallOf(box(-58.8, -37.1, -42.7, -29.5), 6.6, 3.2, ZINC);
  wallOf(box(-47, -37.1, -50.5, -42.7), 6.2, 3.2, ZINC);
  wallOf(box(-52.7, -37.7, -113.5, -106.3), 4.6, 3, '#6d5644');
  wallOf(box(39.4, 55.7, -111.2, -91.7), 4.2, 2.6, ZINC);
  // glass roof of three ridges over the north hall
  for (let k = 0; k < 3; k++) {
    const [a, b] = [39.7 + k * 5.24, 39.7 + (k + 1) * 5.24];
    const m = (a + b) / 2;
    const [n, s] = [-111, -91.9];
    w.up('sky#7d97a3', [a, 4.3, n], [a, 4.3, s], [m, 5.5, s]); w.up('sky#7d97a3', [a, 4.3, n], [m, 5.5, s], [m, 5.5, n]);
    w.up('sky#7d97a3', [b, 4.3, n], [b, 4.3, s], [m, 5.5, s]); w.up('sky#7d97a3', [b, 4.3, n], [m, 5.5, s], [m, 5.5, n]);
    for (const [z, d] of [[s, 1], [n, -1]]) { const t: V3[] = [[a, 4.2, z], [b, 4.2, z], [m, 5.5, z]]; if (d > 0) w.tri(ZINC, t[0], t[1], t[2]); else w.tri(ZINC, t[1], t[0], t[2]); }
    w.detail(0.07, () => { for (let i = 0; i <= 12; i++) { const z = n + ((s - n) * i) / 12; w.limb('#5b5f60', [a, 4.33, z], [m, 5.53, z], 0.035, 0.035, 4); w.limb('#5b5f60', [b, 4.33, z], [m, 5.53, z], 0.035, 0.035, 4); } });
  }
}

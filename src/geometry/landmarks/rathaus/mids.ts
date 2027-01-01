import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { Tracery } from '../../heroes/domTracery';
import type { Pt2 } from '../../../types';
import { AXIS } from './frame';
import { BED, bars, bud, CARVED, corbels, crest, finial, flowers, glaze, head, IRON, LEAD, mould, op, outline, PALE, parapet, reseed, rustic, SHADE, SHAFT, shaft, SLATE, STONE, sweep, vane, wall, WOOD, ZINC, type Op } from './gothic';
import { balcony, dormer, impost, noble, pair, PROF, stoneDormer, triple, twin } from './wings';
import { vault } from './loggia';
import { archway, bowBalcony, door, HALL, pedestal, petals, statueStorey } from './towers';
import { ironwork, roll, twice } from './roofs';
import { doubleEagle, shield, wide, wideOp } from './arms';

/**
 * The centres of the west front and of the two side fronts: a hall between two towers with steep roofs.
 * Upper storeys after "Ayuntamiento, Viena, Austria, 2020-01-31, DD 40" (west) and "Wien 01 Lichtenfelsgasse a" (side), both Commons.
 */

/** half width of a tower, half width of the recess between its piers, depth of the recess, depth of the whole block */
const [W, R, Q, D] = [3.82, 2.5, -0.4, 10.4];

/** walls and windows between two piers, x from the middle, r half the width; the wall lies at z = Q */
function panel(r: number, bow: boolean): Part {
  const p = new Part();
  const low = op(0, 1.2, 2.5, 4.5, 0.6);
  wall(p, BED, -r, r, 0.2, 5.6, [low], Q, 0.4, 4, SHADE);
  glaze(p, low, Q - 0.38, WOOD);
  sweep(p, CARVED, outline(low, 4), [[0, Q], [0.03, Q + 0.12], [0.16, Q + 0.14], [0.22, Q]]);
  rustic(p, STONE, -r, r, 0.2, 1.85, Q, 0.2, 0.55, 1.25, [], 0.12);
  rustic(p, STONE, -r, r, 2.25, 5.2, Q, 0.08, 0.49, 1.25, [low], 0.05, 0.05, 0.2);
  const tw = twin(p, 0, Q);
  wall(p, STONE, -r, r, 5.6, 9.9, [tw], Q, 0.22);
  rustic(p, STONE, -r, r, 5.97, 9.6, Q, 0.045, 0.6, 1.25, [tw], 0.012, 0.04, 0.36);
  const m = pair(p, 0, Q, 0.93, 0.95);
  wall(p, STONE, -r, r, 9.9, 14.6, m, Q, 0.26);
  if (bow) {
    p.prism(CARVED, [[-0.12, 10.65], [0.12, 10.65], [0.2, 11.25], [-0.2, 11.25]], Q, Q + 0.4);
    shaft(p, SHAFT, 0, Q + 0.26, 11.25, 13.45, 0.14, false);
    bowBalcony(p, 0, 14.75, Q + 0.02, 1.62);
  }
  // single window of the main floor, a little higher and longer than those of the wings
  const q = new Part();
  const n = noble(q, 0, 0);
  const lift = (y: number) => (y <= 18 ? 14.85 + (y - 15.85) * 1.884 : y + 0.9);
  for (let i = 1; i < q.pos.length; i += 3) q.pos[i] = lift(q.pos[i]);
  p.add(q, 0, 0, Q);
  const big: Op = { ...n, lo: 14.85, sp: n.sp + 0.9, hi: n.hi + 0.9 };
  wall(p, STONE, -r, r, 14.5, 24.1, [big], Q, 0.36);
  for (const s of [-1, 1]) mould(p, CARVED, s > 0 ? 1.25 : -r, s > 0 ? r : -1.25, [[0, 19.1], [0.07, 19.14], [0.05, 19.5], [0.18, 19.65], [0.18, 19.76], [0, 19.86]], Q);
  const three = triple(p, 0, Q, 3, 24.75, 27.2, 0.72, 0.95);
  wall(p, STONE, -r, r, 24, 31.7, three, Q, 0.3, 3);
  for (let i = 0; i < 3; i++) p.add(petals(), (i - 1) * 1.6, 28.75, Q + 0.01, 0, 0.24);
  // the wall above continues in the plane of the piers; its underside, or one looks from the street past its foot into the sky
  p.quad(PALE, [-r, 31.56, 0.02], [r, 31.56, 0.02], [r, 31.56, Q], [-r, 31.56, Q]);
  p.quad(SHADE, [-r, 31.62, Q - 0.05], [r, 31.62, Q - 0.05], [r, 31.62, 0.03], [-r, 31.62, 0.03]);
  return p;
}

/** depth of a pier; how far the west towers stand out before the wings */
const [E, OUT] = [1.32, 5.65];

/**
 * one of the six towers; x from its middle, z = 0 the front of its piers. `out` is the side turned away from the hall;
 * in the west that side stands so far out that it has windows of its own ("Wien 01 Friedrich-Schmidt-Platz b", Commons).
 */
function tower(v: number, out: number, west: boolean): Part {
  reseed(40 + v);
  const p = new Part();
  const side = (s: number, d: number): Pt2[] => (west && s === out
    ? [[s * W, 0], [s * W, -E], [s * (W + Q), -E], [s * (W + Q), -Math.min(d, OUT)], ...(d > OUT ? [[s * W, -OUT], [s * W, -d]] as Pt2[] : [])]
    : [[s * W, 0], [s * W, -d]]);
  const plan = (d: number): Pt2[] => [...side(-1, d).reverse(), [-R, 0], [-R, Q], [R, Q], [R, 0], ...side(1, d)];
  p.add(panel(R, true), 0, 0, 0);
  if (west) {
    p.add(panel((OUT - E) / 2, false), out * W, 0, -(OUT + E) / 2, (out * Math.PI) / 2);
    // the front of the wing continues behind that panel
    p.flat(STONE, out > 0 ? W + Q - 0.05 : -W - 0.02, out > 0 ? W + 0.02 : -W - Q + 0.05, 0.2, 31.7, -OUT);
  }
  // piers
  for (const s of [-1, 1]) {
    p.flat(STONE, s > 0 ? R : -W, s > 0 ? W : -R, 0.2, 31.7, 0);
    p.on(s > 0 ? [R, Q] : [-R, 0], s > 0 ? [R, 0] : [-R, Q], (e, l) => e.flat(STONE, 0, l, 0.2, 31.7, 0));
    if (west && s === out) p.on(s > 0 ? [W, -E] : [-W - Q, -E], s > 0 ? [W + Q, -E] : [-W, -E], (e, l) => e.flat(STONE, 0, l, 0.2, 31.7, 0));
    p.on(s > 0 ? [W, 0] : [-W, -D], s > 0 ? [W, -D] : [-W, 0], (e, l) => {
      const [a, b] = s > 0 ? [0, E] : [l - E, l];
      if (west && s === out) {
        e.flat(STONE, a, b, 0.2, 31.7, 0);
        if (s > 0) e.flat(STONE, OUT, l, 14, 31.7, 0); else e.flat(STONE, 0, l - OUT, 14, 31.7, 0);
      } else e.flat(STONE, 0, l, 0.2, 31.7, 0);
      rustic(e, STONE, a, b, 2.25, 9.5, 0.01, 0.1, 0.56, 3, [], 0.02, 0.09);
      rustic(e, STONE, a, b, 10.55, 13.7, 0.01, 0.1, 0.56, 3, [], 0.02, 0.09);
      rustic(e, STONE, a, b, 0.2, 1.85, 0, 0.22, 0.55, 1.4, [], 0.12);
    });
    rustic(p, STONE, s > 0 ? R : -W, s > 0 ? W : -R, 2.25, 9.5, 0.01, 0.1, 0.56, 3, [], 0.02, 0.09);
    rustic(p, STONE, s > 0 ? R : -W, s > 0 ? W : -R, 10.55, 13.7, 0.01, 0.1, 0.56, 3, [], 0.02, 0.09);
    rustic(p, STONE, s > 0 ? R : -W, s > 0 ? W : -R, 0.2, 1.85, 0, 0.22, 0.55, 1.4, [], 0.12);
  }
  // ledges go round piers and recess
  const bands: Pt2[][] = [
    PROF.plinth,
    [[0, 5.2], [0.1, 5.24], [0.2, 5.44], [0.2, 5.6], [0, 5.9]],
    PROF.string,
    [[0, 13.8], [0.14, 13.88], [0.14, 14.08], [0.34, 14.28], [0.38, 14.45], [0.38, 14.6], [0.16, 14.8], [0.16, 15.5], [0, 15.75]],
    [[0, 23.75], [0.12, 23.85], [0.12, 24], [0.24, 24.15], [0.24, 24.3], [0, 24.6]],
    [[0, 29.3], [0.14, 29.38], [0.14, 29.55], [0.34, 29.75], [0.46, 29.95], [0.46, 30.15], [0.18, 30.5], [0.18, 31.2], [0, 31.5]],
  ];
  bands.forEach((b, i) => p.run(plan(i > 3 ? D : 5.8), b, PALE));
  // storey of the statues
  const [y, deck] = [31.6, 38.85];
  p.add(statueStorey(2 * W, { y0: y }), 0, 0, 0);
  for (const s of [-1, 1]) p.add(statueStorey(D, { y0: y, plain: s > 0 ? [0, 1] : [1, 0], at: s * -1.72 }), s * W, 0, -D / 2, (s * Math.PI) / 2);
  const back = new Part();
  back.flat(STONE, -W, W, 30, deck, 0);
  corbels(back, CARVED, -W, W, y + 6.1, y + 6.95, 0, 0.55, 0.42);
  p.add(back, 0, 0, -D, Math.PI);
  // cornice, deck and parapet
  const ring: Pt2[] = [[-W, 0], [W, 0], [W, -D], [-W, -D]];
  p.run(ring, [[0.02, deck - 0.25], [0.56, deck - 0.22], [0.56, deck - 0.08], [0.7, deck + 0.04], [0.76, deck + 0.2], [0.76, deck + 0.36], [0.2, deck + 0.5], [-0.9, deck + 0.52]], PALE, true);
  for (let i = 0; i < 4; i++) p.on(ring[i], ring[(i + 1) % 4], (e, l) => {
    // dormers: one in front, two on the outer side, one beside the roof of the hall
    const at = i === 0 ? [l / 2] : i === 2 ? [] : (i === 1 ? 1 : -1) === out ? [3.1, 8.2] : [2.6];
    const spots = i === 3 ? at.map((x) => l - x).reverse() : at;
    const cut = [-0.25, ...spots.flatMap((x) => [x - 1.2, x + 1.2]), l + 0.25];
    for (let k = 0; k < cut.length; k += 2) parapet(e, CARVED, cut[k], cut[k + 1], deck + 0.5, 1.15, 0.38, 0.4);
    e.box(CARVED, l + 0.14, l + 0.62, deck + 0.48, deck + 1.75, 0.14, 0.62, true);
    finial(e, CARVED, l + 0.38, deck + 1.75, 0.38, 0.95);
    for (const x of spots) stoneDormer(e, x, deck + 0.45, 0.42, 2.35, true);
  });
  steep(p, deck + 0.5);
  return p;
}

/** steep slate roof with ribbed lead hips; the ridge runs from front to back between two vanes */
function steep(p: Part, y0: number) {
  const [y1, w] = [48.9, 2.95];
  const base: V3[] = [[-w, y0, -0.75], [w, y0, -0.75], [w, y0, -D + 0.75], [-w, y0, -D + 0.75]];
  const [a, b]: V3[] = [[0, y1, -3.6], [0, y1, -7.9]];
  p.tri(SLATE, base[0], base[1], a); p.tri(SLATE, base[2], base[3], b);
  p.quad(SLATE, base[1], base[2], b, a); p.quad(SLATE, base[3], base[0], a, b);
  // foot of zinc and hips
  p.run([[-w, -0.75], [w, -0.75], [w, -D + 0.75], [-w, -D + 0.75]], [[0.25, y0], [0.12, y0 + 0.3], [-0.1, y0 + 0.5]], LEAD, true);
  for (const [c, t] of [[base[0], a], [base[1], a], [base[2], b], [base[3], b]]) p.limb(LEAD, c, t, 0.17, 0.12, 5);
  // lead cap along the ridge with its own steeper hood at both ends
  const k = 0.16;
  const at = (s: number, z: number, t: number): V3 => [s * w * t, y1 + (y0 - y1) * t, z];
  for (const s of [-1, 1]) { const q = [at(s, -3.6 + 2.85 * k, k), at(s, -7.9 - 1.75 * k, k), [s * 0.1, y1 + 0.12, -7.9], [s * 0.1, y1 + 0.12, -3.6]] as V3[]; for (const v of q) v[0] += s * 0.05; p.up(LEAD, q[0], q[1], q[2]); p.up(LEAD, q[0], q[2], q[3]); }
  const ridge = new Part();
  crest(ridge, 0, 3.9, y1 + 0.12, 0.85);
  p.add(ridge, 0, 0, -3.8, Math.PI / 2);
  for (const z of [-3.6, -7.9]) {
    p.lathe(LEAD, [[0.62, y1 - 1.35], [0.24, y1 + 0.2], [0.3, y1 + 0.3], [0.17, y1 + 0.42], [0.13, y1 + 1.2], [0.24, y1 + 1.35], [0.26, y1 + 1.5], [0.08, y1 + 1.7]], 0, z, 8);
    vane(p, 0, y1 + 1.5, z, 3, IRON);
  }
}

interface Centre { half: number; n: number; pitch: number; arch: number; west: boolean; sill: number; cap: number; top: number; w: number; band: number; small: { y0: number; y1: number; n: number; pitch: number; blind?: number[] }; corbel: number; rail: number; statues: number[]; dormers: number; slope: number }

/** what stands between two towers; x from the middle, z = 0 the plane of the hall */
function centre(o: Centre): Part {
  reseed(o.west ? 60 : 61);
  const p = new Part();
  const h = o.half;
  const xs = Array.from({ length: o.n }, (_, i) => (i - (o.n - 1) / 2) * o.pitch);
  // ground floor: open porch of five arches in the west, of three at the sides
  const step = o.west ? 4 : o.pitch;
  const gates = xs.map((_, i) => (i - (o.n - 1) / 2) * step);
  const [sp, hi, deep] = o.west ? [4.15, 7.7, 1.15] : [5.2, 8.5, 1.15];
  const arches = gates.map((x) => archway(p, x, 0, o.arch, sp, hi, deep, 0.2));
  wall(p, STONE, -h, h, 0.2, 9.7, arches, 0, deep, 7);
  for (const x of gates) for (const s of [-1, 1]) for (const [d, e] of [[-0.12, 0.02], [0.14, 0.4]]) shaft(p, SHAFT, x + s * (o.arch / 2 - d), -e, 1.3, sp + 0.05, 0.13, true, 0.55);
  porch(p, h, gates, step, arches, deep, o.west);
  const free = [-h, ...arches.flatMap((a) => [a.x - a.w / 2 + 0.02, a.x + a.w / 2 - 0.02]), h];
  for (let i = 0; i < free.length; i += 2) {
    mould(p, PALE, free[i], free[i + 1], [[0.3, 0.2], [0.3, 0.95], [0.2, 1.1], [0.16, 1.25], [0, 1.35]], 0);
    // capital band of the piers
    { mould(p, PALE, free[i], free[i + 1], [[0, sp - 0.6], [0.08, sp - 0.55], [0.03, sp - 0.45], [0.05, sp - 0.2], [0.2, sp - 0.05], [0.2, sp + 0.06], [0, sp + 0.12]], 0); flowers(p, CARVED, free[i], free[i + 1], sp - 0.33, 0.05, 0.3, 0.12); }
  }
  // coats of arms in the spandrels
  if (o.west) for (let i = 0; i <= o.n; i++) shield(p, (i - o.n / 2) * step, 7.75, 0.02, 0.58);
  else for (const s of [-1, 1]) { shield(p, (s * step) / 2, 8.55, 0.02, 0.68, CARVED, false); doubleEagle(p, (s * step) / 2, 8.6, 0.13, 0.55); }
  mould(p, PALE, -h, h, PROF.string, 0);
  // low floor
  const mez: Op[] = [];
  if (o.west) for (let i = 0; i < 10; i++) {
    const q = op((i - 4.5) * 1.932, 0.98, 10.75, 13.2, 0);
    glaze(p, q, -0.26, WOOD, { bar: 0.065 });
    sweep(p, CARVED, outline(q), [[0, 0], [0, 0.06], [0.09, 0.06], [0.1, 0]], false, 0.09);
    mez.push(q);
  } else for (const x of xs) mez.push(...pair(p, x, 0, 0.95, 1.07));
  wall(p, STONE, -h, h, 9.9, 14.6, mez, 0, 0.26);
  if (o.west) balcony(p, -10.28, 10.28, 0.02, Array.from({ length: 11 }, (_, i) => (i - 5) * 1.932), 1.15, true);
  else p.detail(0.12, () => { for (let i = 0; i < 3; i++) for (const d of [-2.35, -0.15, 0.15, 2.35]) p.box(CARVED, xs[i] + d - 0.1, xs[i] + d + 0.1, 10.7, 13.4, 0, 0.09); });
  mould(p, PALE, -h, h, PROF.sill, 0);
  if (o.west) hallWindows(p, o, xs); else sideWindows(p, h, xs);
  // band of flowers, ledge, balustrade with the pedestals of the statues
  const y = o.band;
  const count = Math.round((2 * h) / 1.28);
  for (let i = 0; i < count; i++) p.add(petals(), ((i + 0.5) / count - 0.5) * 2 * h, y, 0.01, 0, 0.27);
  mould(p, PALE, -h, h, [[0, y + 0.5], [0.12, y + 0.56], [0.12, y + 0.72], [0.34, y + 0.92], [0.5, y + 1.1], [0.5, y + 1.28], [0.3, y + 1.5], [0.3, y + 1.7], [-0.75, y + 1.72]], 0);
  const b = y + 1.7;
  const stops = [-h, ...o.statues, h];
  for (let i = 0; i + 1 < stops.length; i++) parapet(p, CARVED, stops[i] + (i ? 0.44 : 0), stops[i + 1] - (i + 2 < stops.length ? 0.44 : 0), b, 1.2, 0.08, 0.44, false);
  for (const x of o.statues) pedestal(p, x, -0.34, b, b + 1.45, 0.86, 0.8);
  // low storey set back behind it
  const [zs, s] = [-0.7, o.small];
  const ops = Array.from({ length: s.n }, (_, i) => op((i - (s.n - 1) / 2) * s.pitch, s.pitch * 0.52, s.y0, s.y1, s.pitch * 0.36));
  wall(p, STONE, -h, h, b - 0.1, o.corbel + 0.2, ops, zs, 0.3, 3);
  for (const [i, q] of ops.entries()) {
    if (s.blind?.includes(i)) p.flat(STONE, q.x - q.w / 2, q.x + q.w / 2, q.lo, q.hi, zs - 0.22);
    else glaze(p, q, zs - 0.28, WOOD, { bar: 0.065 });
    sweep(p, CARVED, head(q, 3), [[0, zs], [0.05, zs + 0.09], [0.16, zs + 0.07], [0.28, zs + 0.16], [0.34, zs]]);
  }
  for (let i = 0; i <= s.n; i++) { const x = (i - s.n / 2) * s.pitch; for (const d of [-0.18, 0.18]) if (Math.abs(x + d) < h - 0.1) shaft(p, SHAFT, x + d, zs + 0.03, s.y0, ops[0].sp + 0.02, 0.075, true, 0.3); }
  mould(p, PALE, -h, h, [[0, s.y0 - 0.3], [0.12, s.y0 - 0.2], [0.12, s.y0 - 0.1], [0, s.y0]], zs);
  const c = o.corbel;
  mould(p, PALE, -h, h, [[0, c - 0.2], [0.08, c - 0.16], [0.08, c - 0.02], [0, c]], zs);
  corbels(p, CARVED, -h, h, c, c + 0.8, zs, 0.55, 0.46);
  mould(p, PALE, -h, h, [[0, c + 0.78], [0.6, c + 0.8], [0.6, c + 0.95], [0.78, c + 1.1], [0.78, c + 1.3], [0.2, c + 1.45], [-0.4, c + 1.45]], zs);
  p.flat(STONE, -h, h, c + 0.1, c + 0.85, zs);
  const lap = o.west ? 3.77 : 4.85;
  const posts = Array.from({ length: o.dormers + 1 }, (_, i) => (i - o.dormers / 2) * lap).filter((x) => Math.abs(x) < h - 0.5);
  const cut = [-h, ...posts, h];
  for (let i = 0; i + 1 < cut.length; i++) parapet(p, CARVED, cut[i] + (i ? 0.2 : 0), cut[i + 1] - (i + 2 < cut.length ? 0.2 : 0), c + 1.42, o.rail, zs + 0.42, 0.42);
  for (const x of posts) { p.box(CARVED, x - 0.2, x + 0.2, c + 1.4, c + 1.45 + o.rail, zs + 0.22, zs + 0.62, true); finial(p, CARVED, x, c + 1.45 + o.rail, zs + 0.42, 0.7); }
  for (let i = 0; i < o.dormers; i++) dormer(p, (i - (o.dormers - 1) / 2) * lap, c + 1.95, zs - 0.45, o.slope, 0.95, 1.75, 1.3);
  return p;
}
/** the open porch behind the arches: vault, inner wall with traceried grilles, the entrance or the passage to the courts in the middle */
function porch(p: Part, h: number, gates: number[], step: number, arches: Op[], deep: number, west: boolean) {
  const zb = -4.4;
  const q = new Part();
  wall(q, STONE, -h, h, 0.2, 8.6, arches, deep, 0, 7);
  p.add(q, 0, 0, 0, Math.PI);
  for (const x of gates) {
    vault(p, x - step / 2, x + step / 2, -deep + 0.05, zb, west ? 4.4 : 5.4, west ? 3.5 : 3.3, true);
    const o = op(x, 2.7, 0.2, 7, 2.2);
    wall(p, STONE, x - step / 2, x + step / 2, 0.2, 8.6, [o], zb, 0.92, 5);
    p.flat('#544d42', x - 1.4, x + 1.4, 0.2, 7.2, zb - 0.9);
    sweep(p, CARVED, outline(o, 5), [[0, zb], [0.05, zb + 0.12], [0.2, zb + 0.08], [0.28, zb]]);
    for (const s of [-1, 1]) shaft(p, SHAFT, x + s * (step / 2 - 0.12), zb + 0.1, 0.4, 4.45, 0.14, true, 0.5);
    if (!x && !west) {
      // carriageway through to the Arkadenhof, with the gates folded back
      const g = op(0, 2.3, 0.2, 4.1, 0.85);
      wall(p, STONE, -1.4, 1.4, 0.2, 4.6, [g], zb - 0.3, 0.55, 4);
      glaze(p, op(0, 2.6, 4.7, 7, 1.8), zb - 0.32, '#5b4a3a', { n: 5, lit: 1 });
      p.flat('#2e2a26', -1.3, 1.3, 0.2, 4.4, zb - 0.88);
      for (const s of [-1, 1]) p.box('#4c3022', s * 1.08 - 0.05, s * 1.08 + 0.05, 0.2, 3.3, zb - 0.86, zb - 0.4);
      continue;
    }
    if (!x) {
      door(p, 0, 0.86, zb - 0.2, 2.2, 3.5);
      p.flat(STONE, -1.4, 1.4, 4.4, 7.1, zb - 0.22);
      shield(p, 0, 5.4, zb - 0.22, 0.55);
      continue;
    }
    // two lights with a trefoil, iron grille below
    const t = new Tracery(0.14);
    for (const s of [-1, 1]) t.line([[s * 0.06, 0.2], ...(s > 0 ? head : flip)({ x: s * 0.68, w: 1.24, lo: 0, sp: 4.5, hi: 5.4 }, 4)], 0.8);
    t.foils(0, 5.85, 0.36, 3, Math.PI / 2, 0.7);
    bars(p, CARVED, t.bars, x, 0, zb - 0.15);
    p.detail(0.04, () => {
      for (let k = 0; k < 14; k++) p.box(IRON, x - 1.22 + k * 0.188 - 0.014, x - 1.22 + k * 0.188 + 0.014, 0.2, 2.35 + 0.12 * (k % 2), zb - 0.24, zb - 0.21, true);
      for (const y of [0.4, 1.3, 2.2]) p.box(IRON, x - 1.33, x + 1.33, y, y + 0.05, zb - 0.25, zb - 0.2, true);
    });
  }
  const e = gates[gates.length - 1] + step / 2;
  for (const s of [-1, 1]) {
    const f: V3[] = [[s * e, 0.2, -deep], [s * e, 0.2, zb], [s * e, 8.6, zb], [s * e, 8.6, -deep]];
    if (s < 0) p.quad(STONE, f[0], f[1], f[2], f[3]); else p.quad(STONE, f[1], f[0], f[3], f[2]);
  }
  // in the west the square rises to half a metre over the datum and the floor lies a step above it; at the sides it follows the street
  const y = west ? 0.86 : 0.22;
  p.quad('slab#a9a49a', [-e, y, 0.12], [e, y, 0.12], [e, y, zb - 0.9], [-e, y, zb - 0.9]);
  if (west) for (const x of gates) p.flat(PALE, x - 1.4, x + 1.4, 0.4, 0.86, 0.12);
}
/** the five windows of the hall in the west */
function hallWindows(p: Part, o: Centre, xs: number[]) {
  const h = o.half;
  // hall windows: two lights under a foiled rose, dark leaded glass
  const hall = xs.map((x) => op(x, o.w, o.sill, o.top, (o.w / 2) * 1.5));
  const slots: Op[] = [-1, 1].map((s) => op(s * 2 * o.pitch, 0.95, 15.9, 17.35, 0));
  wall(p, STONE, -h, h, 14.5, o.sill - 0.4, slots, 0, 0.4);
  wall(p, STONE, -h, h, o.sill - 0.4, o.band + 1, hall, 0, 0.62, 6);
  for (const q of slots) { p.flat('#4a4a48', q.x - 0.5, q.x + 0.5, q.lo, q.hi, -0.3); p.detail(0.05, () => { for (let k = 0; k < 9; k++) p.box('#6b6a66', q.x - 0.46, q.x + 0.46, q.lo + 0.08 + k * 0.155, q.lo + 0.13 + k * 0.155, -0.3, -0.22); }); sweep(p, CARVED, outline(q), [[0, 0], [0, 0.08], [0.18, 0.08], [0.2, 0]]); }
  for (const q of hall) {
    sweep(p, CARVED, head(q, 6), [[0, -0.02], [0.04, 0.08], [0.2, 0.05], [0.36, 0.2], [0.5, 0.16], [0.54, 0]]);
    sweep(p, CARVED, outline(q, 6), [[-0.2, -0.6], [-0.12, -0.36], [0, -0.3]]);
    const t = new Tracery(0.17);
    const r = q.w * 0.31;
    t.line(head({ x: 0, w: q.w - 0.3, lo: 0, sp: q.sp, hi: q.hi - 0.18 }, 6), 1);
    for (const s of [-1, 1]) t.line([[s * (q.w / 4) - s * q.w * 0.21, q.lo], ...(s > 0 ? head : flip)({ x: (s * (q.w - 0.2)) / 4, w: q.w * 0.42, lo: 0, sp: o.cap, hi: o.cap + q.w * 0.36 }, 4)], 0.75);
    t.foiled(0, o.cap + q.w * 0.36 + r * 0.92, r, 6, Math.PI / 2, 0.8);
    bars(p, CARVED, t.bars, q.x, 0, -0.42);
    glaze(p, q, -0.58, '#3a3733', { mull: false, bar: 0.05, n: 6, transom: q.lo + 1.3, lit: 0.5, glass: '#39404b' });
    leads(p, q, -0.57);
    shaft(p, SHAFT, q.x, -0.42, q.lo, o.cap + 0.05, 0.09);
    mould(p, PALE, q.x - q.w / 2 - 0.1, q.x + q.w / 2 + 0.1, [[0, q.lo - 0.55], [0.06, q.lo - 0.5], [0.06, q.lo - 0.32], [0.2, q.lo - 0.18], [0.2, q.lo - 0.08], [0, q.lo + 0.02]], 0);
  }
  // bundles of shafts between the windows, down to the balcony
  const foot = 14.85;
  for (let i = 0; i <= o.n; i++) {
    const x = i < o.n ? xs[i] - o.pitch / 2 : xs[o.n - 1] + o.pitch / 2;
    const e = (o.pitch - o.w) / 2 - 0.1;
    for (const [d, z, r] of [[0, 0.1, 0.15], [-e, 0.02, 0.1], [e, 0.02, 0.1]]) if ((i || d >= 0) && (i < o.n || d <= 0)) shaft(p, CARVED, x + d, z, foot, hall[0].sp + 0.02, r, true, 0.42);
    if (i && i < o.n) bud(p, CARVED, [x, hall[0].sp + 0.3, 0.1], [0, 0, 1], 0.32);
  }
  const imp = (a: number, b: number) => mould(p, CARVED, a, b, [[0, hall[0].sp - 0.4], [0.08, hall[0].sp - 0.36], [0.06, hall[0].sp - 0.1], [0.18, hall[0].sp - 0.02], [0.18, hall[0].sp + 0.08], [0, hall[0].sp + 0.16]], 0);
  imp(-h, xs[0] - o.pitch / 2); imp(xs[o.n - 1] + o.pitch / 2, h);
}
/** main and second floor of the side fronts */
function sideWindows(p: Part, h: number, xs: number[]) {
  const big = xs.map(wideOp);
  wall(p, STONE, -h, h, 14.5, 23.2, big, 0, 0.42, 6);
  for (const q of big) wide(p, q);
  const gaps = [-h, ...xs.flatMap((x) => [x - 2.1, x + 2.1]), h];
  for (let i = 0; i < gaps.length; i += 2) impost(p, gaps[i], gaps[i + 1], 0);
  mould(p, PALE, -h, h, PROF.upper, 0);
  const tops = [-6.17, -3.9, -1.12, 1.12, 3.9, 6.17].flatMap((x) => triple(p, x, 0, 2, 23.75, 26.3, 0.72, 0.92));
  wall(p, STONE, -h, h, 23, 28.4, tops, 0, 0.3, 3);
}
const flip = (o: Op, n: number) => head(o, n).reverse();
/** diamond leads of the hall windows */
function leads(p: Part, q: Op, z: number) {
  p.detail(0.03, () => {
    for (let y = q.lo + 0.45; y < q.sp + 0.2; y += 0.45) p.flat('#2c2b29', q.x - q.w / 2 + 0.1, q.x + q.w / 2 - 0.1, y - 0.012, y + 0.012, z);
    for (let k = 1; k < 6; k++) p.flat('#2c2b29', q.x + (k / 6 - 0.5) * q.w - 0.01, q.x + (k / 6 - 0.5) * q.w + 0.01, q.lo + 0.1, q.sp + 0.2, z);
  });
}
export function mids(w: Part) {
  const [w0, w1, t0, t1] = [tower(2, -1, true), tower(3, 1, true), tower(0, -1, false), tower(1, 1, false)];
  // west front, looking at it from the west: north is on the left
  for (const s of [1, -1]) w.add(s > 0 ? w0 : w1, AXIS + s * 15.4, 0, -137.3, Math.PI);
  w.add(centre({ half: 11.62, n: 5, pitch: 3.77, arch: 2.75, west: true, sill: 19.2, cap: 22.25, top: 26.1, w: 2.8, band: 28.35, small: { y0: 31.75, y1: 34.1, n: 12, pitch: 1.905 }, corbel: 35.05, rail: 1.15, statues: [-7.7, -3.85, 0, 3.85, 7.7], dormers: 7, slope: 1.5 }), AXIS, 0, -135.9, Math.PI);
  // side fronts
  const mid = centre({ half: 7.8, n: 3, pitch: 5, arch: 3.3, west: false, sill: 16, cap: 20.2, top: 24.9, w: 3.1, band: 27.2, small: { y0: 30.4, y1: 32.75, n: 10, pitch: 1.56, blind: [0, 3, 6, 9] }, corbel: 33.4, rail: 1.1, statues: [-2.4, 2.4], dormers: 4, slope: 1.38 });
  for (const s of [1, -1]) {
    for (const z of [-58.5, -81.4]) w.add(z > -60 === s > 0 ? t0 : t1, AXIS + s * 78.1, 0, z, (s * Math.PI) / 2);
    w.add(mid, AXIS + s * 77.5, 0, -69.95, (s * Math.PI) / 2);
  }
  roofs(w);
}

function roofs(p: Part) {
  // over the west hall
  twice(p, SLATE, [[0, -135.2, 36.5], [18, -135.2, 36.5], [14.85, -131.7, 42.5], [0, -131.7, 42.5]]);
  twice(p, ZINC, [[0, -131.7, 42.5], [14.85, -131.7, 42.5], [14.85, -126.7, 43.1], [0, -126.7, 43.1]]);
  twice(p, ZINC, [[0, -122.1, 42.5], [14.85, -122.1, 42.5], [14.85, -126.7, 43.1], [0, -126.7, 43.1]]);
  twice(p, SLATE, [[0, -118.7, 37.3], [18.25, -118.7, 37.3], [14.85, -122.1, 42.5], [0, -122.1, 42.5]]);
  twice(p, SLATE, [[18.25, -118.7, 37.3], [18.25, -135.2, 36.5], [14.85, -131.7, 42.5], [14.85, -122.1, 42.5]]);
  twice(p, ZINC, [[14.85, -131.7, 42.5], [14.85, -122.1, 42.5], [14.85, -126.7, 43.1]]);
  roll(p, [0, -131.7, 42.5], [14.85, -131.7, 42.5], 0.11); roll(p, [0, -122.1, 42.5], [14.85, -122.1, 42.5], 0.11); roll(p, [18.25, -118.7, 37.3], [14.85, -122.1, 42.5], 0.11);
  ironwork(p, [0, -131.7], [14.6, -131.7], 42.55); ironwork(p, [0, -122.1], [14.8, -122.1], 42.55);
  // walls that carry it above the flat roofs
  p.flat(SHADE, AXIS - 18.3, AXIS + 18.3, 34.8, 37.3, -118.65);
  for (const s of [1, -1]) p.on(s > 0 ? [AXIS + 18.3, -118.65] : [AXIS - 18.3, -136], s > 0 ? [AXIS + 18.3, -136] : [AXIS - 18.3, -118.65], (q, l) => q.flat(SHADE, 0, l, 34.8, 37.3, 0));
  mould(p, PALE, AXIS - 18.4, AXIS + 18.4, [[0, 36.9], [0.16, 37], [0.16, 37.2], [-0.2, 37.35]], -118.65);
  for (let i = 0; i < 9; i++) dormer(p, AXIS + (i - 4) * 3.8, 37.9, -119.05, 1.53);
  // over the side halls
  twice(p, SLATE, [[76.75, -61, 34.6], [76.75, -79, 34.6], [72.35, -79, 42.4], [72.35, -61, 42.4]].map(([u, z, y]) => [u, z, y] as [number, number, number]));
  twice(p, SLATE, [[67.55, -61, 35.6], [67.55, -79, 35.6], [72.2, -79, 42.4], [72.2, -61, 42.4]].map(([u, z, y]) => [u, z, y] as [number, number, number]));
  roll(p, [72.3, -61, 42.4], [72.3, -79, 42.4], 0.13);
  ironwork(p, [72.3, -61.5], [72.3, -78.5], 42.5);
}

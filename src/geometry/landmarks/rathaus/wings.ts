import { Part, type Mat } from '../../heroes/iconicKit';
import { Tracery } from '../../heroes/domTracery';
import type { Pt2 } from '../../../types';
import { BED, bars, bud, CARVED, corbels, crockets, DARK, finial, flowers, gablet, glaze, head, IRON, knob, LEAD, ledge, mould, noise, op, outline, PALE, parapet, pinnacle, post, quatrefoil, reseed, rustic, SHADE, SHAFT, shaft, SLATE, STONE, sweep, turn, wall, WOOD, type Op } from './gothic';

/**
 * The five rows of windows that run round the building, one bay at a time, and the corner pavilions.
 * Heights after "Wien Rathaus hochauflösend" and "Ayuntamiento, Viena … DD 40" (Commons), fitted to the surveyed eaves.
 */
export const L = { plinth: 1.95, ground: 5.3, first: 5.95, string: 9.7, mezz: 10.5, ledge: 13.95, sill: 15.85, impost: 18.75, second: 22.75, light: 23.6, corbel: 27, cornice: 28.35, parapet: 29.1 };

/** mouldings [out, y] of the wings, in one place because they also have to turn the corners */
const TOP = (y: number, out: number): Pt2[] => [[out * 0.78, y + 0.95], [out * 0.78, y + 1.1], [out * 0.84, y + 1.14], [out * 0.84, y + 1.25], [out * 0.95, y + 1.4], [out, y + 1.55], [out, y + 1.7], [out * 0.8, y + 1.85], [-0.3, y + 1.95]];
export const PROF = {
  plinth: [[0.24, 1.82], [0.27, 1.9], [0.2, 2.06], [0.05, 2.2], [0, 2.22]] as Pt2[],
  ground: [[0, 5.2], [0.1, 5.24], [0.12, 5.36], [0.24, 5.44], [0.24, 5.58], [0.02, 5.8], [-0.1, 5.95]] as Pt2[],
  string: [[0, L.string - 0.05], [0.12, L.string], [0.12, L.string + 0.08], [0.06, L.string + 0.1], [0.06, L.string + 0.4], [0.14, L.string + 0.42], [0.24, L.string + 0.52], [0.24, L.string + 0.62], [0, L.string + 0.76]] as Pt2[],
  sill: [[0, 13.8], [0.08, 13.84], [0.08, 14], [0.2, 14.02], [0.2, 14.2], [0.3, 14.22], [0.38, 14.42], [0.44, 14.48], [0.44, 14.62], [0.22, 14.84], [0.22, 15.6], [0.32, 15.68], [0.32, 15.78], [0, 15.86]] as Pt2[],
  upper: [[0, 22.45], [0.1, 22.5], [0.1, 22.6], [0.22, 22.72], [0.22, 22.84], [0.08, 22.95], [0.08, 23.4], [0.16, 23.44], [0.16, 23.54], [0, 23.6]] as Pt2[],
};

/** end of a pavilion front at x: mouldings go round the corner and run `back` deep to the wall behind */
function turned(p: Part, x: number, s: number, back: number) {
  const ring: Pt2[] = s > 0 ? [[x - 0.01, 0], [x, 0], [x, -back]] : [[x, -back], [x, 0], [x + 0.01, 0]];
  const shift = (q: Pt2[], d: number) => q.map(([a, y]): Pt2 => [a + d, y]);
  for (const q of [shift(PROF.plinth, 0.3), shift(PROF.ground, 0.3), shift(PROF.string, 0.05), PROF.sill, PROF.upper, [[0, 26.78], [0.09, 26.82], [0.09, 27], [0, 27.02]] as Pt2[], TOP(L.corbel, 0.8)]) p.run(ring, q, PALE);
  p.run(ring, [[0, 27.95], [0.63, 27.95]], SHADE);
  p.box(CARVED, x - 0.05 + (s < 0 ? -0.4 : 0), x + 0.05 + (s > 0 ? 0.4 : 0), 27.05, 27.95, -0.05, 0.4);
  // corner post of the parapet
  const c = x + s * 0.2;
  p.box(CARVED, c - 0.34, c + 0.34, 28.86, 30.2, back > 0.1 ? -back : -0.14, 0.7, true);
  p.box(CARVED, c - 0.4, c + 0.4, 30.2, 30.32, back > 0.1 ? -back : -0.2, 0.76, true);
  finial(p, CARVED, c, 30.32, 0.25, 0.95);
  if (back < 0.1) return;
  for (const [u, z, y0, y1] of [[x + s * 0.3, 0.3, 0.2, 5.9], [x + s * 0.18, 0.18, 5.9, 9.8], [x, 0, 9.8, 28.9]]) {
    if (s > 0) p.quad(STONE, [u, y0, z], [u, y0, -back], [u, y1, -back], [u, y1, z]);
    else p.quad(STONE, [u, y0, -back], [u, y0, z], [u, y1, z], [u, y1, -back]);
  }
}

/** stone that fills a pointed arch round the lights below; everything springs at the same height */
export function plate(p: Part, m: Mat, big: Op, lights: Op[], z: number, n = 4) {
  const y = lights[0].sp;
  const h = head(big, n);
  const along = (c: Pt2[], u: number, miss: number) => { for (let k = 0; k + 1 < c.length; k++) if (u >= c[k][0] - 1e-6 && u <= c[k + 1][0] + 1e-6) return c[k][1] + ((c[k + 1][1] - c[k][1]) * (u - c[k][0])) / (c[k + 1][0] - c[k][0] || 1); return miss; };
  let l = big.x - big.w / 2;
  for (const q of lights) { p.flat(m, l, q.x - q.w / 2, big.lo, y, z); l = q.x + q.w / 2; }
  p.flat(m, l, big.x + big.w / 2, big.lo, y, z);
  const heads = lights.map((q) => head(q, 3));
  // strips between the heads of the lights and the arch
  const xs = [...h, ...heads.flat()].map((v) => v[0]).sort((a, b) => a - b);
  for (let k = 0; k + 1 < xs.length; k++) {
    const [u, v] = [xs[k], xs[k + 1]];
    if (v - u < 1e-4) continue;
    const e = heads.find((c) => (u + v) / 2 > c[0][0] && (u + v) / 2 < c[c.length - 1][0]);
    const [a, b] = [along(h, u, y), along(h, v, y)];
    p.quad(m, [u, Math.min(a, e ? along(e, u, y) : y), z], [v, Math.min(b, e ? along(e, v, y) : y), z], [v, b, z], [u, a, z]);
  }
}

/** big pointed window of the main floor: two lights and a ringed shield; the wall gets the returned opening */
export function noble(p: Part, x: number, z: number, w = 2.5, shield = true): Op {
  const o = op(x, w, L.sill, 21.05, 2.3);
  const n = 4;
  sweep(p, CARVED, head(o, n), [[0, z - 0.02], [0.05, z + 0.09], [0.2, z + 0.03], [0.34, z + 0.16], [0.47, z]]);
  sweep(p, CARVED, outline(o, n), [[-0.17, z - 0.34], [-0.05, z - 0.18]]);
  const i = op(x, w, L.sill, 21.05, 2.3);
  const ops = [-1, 1].map((s) => op(x + s * 0.55, 0.92, L.sill, 19.78, 0.6));
  const zp = z - 0.34;
  plate(p, CARVED, i, ops, zp, n);
  for (const q of ops) {
    sweep(p, CARVED, outline(q, 3), [[-0.07, zp - 0.18], [-0.06, zp - 0.02], [0.07, zp]]);
    glaze(p, { ...q, w: q.w - 0.1, hi: q.hi - 0.04 }, zp - 0.16, WOOD, { transom: 18.2, mull: false, box: { ...o, lo: L.sill } });
  }
  quatrefoil(p, CARVED, x, 20.22, zp, 0.46, 0.12, 0.08);
  if (shield) p.prism(PALE, [[x - 0.14, 20.36], [x - 0.13, 20.14], [x, 20.0], [x + 0.13, 20.14], [x + 0.14, 20.36]], zp, zp + 0.07);
  shaft(p, SHAFT, x, zp + 0.1, L.sill, 18.98, 0.085);
  for (const s of [-1, 1]) shaft(p, SHAFT, x + s * (w / 2 - 0.05), z - 0.1, L.sill, L.impost, 0.085);
  return o;
}

/** three lights under one row of hoods */
export function triple(p: Part, x: number, z: number, lights = 3, lo = L.light, hi = 26.05, w = 0.62, step = 0.82): Op[] {
  const ops = Array.from({ length: lights }, (_, i) => op(x + (i - (lights - 1) / 2) * step, w, lo, hi, w * 0.68));
  const sp = ops[0].sp;
  for (const o of ops) {
    sweep(p, CARVED, head(o, 3), [[0, z - 0.02], [0.1, z + 0.12], [0.2, z]]);
    glaze(p, o, z - 0.3, WOOD, { mull: false, bar: 0.055, box: { x, w: lights * step, lo, sp, hi } });
  }
  for (let i = 0; i <= lights; i++) shaft(p, SHAFT, x + (i - lights / 2) * step, z - 0.02, lo, sp + 0.02, 0.07);
  return ops;
}

/** round-headed window of two lights in a moulded frame that ends on carved heads */
export function twin(p: Part, x: number, z: number, frame = true): Op {
  const o = op(x, 1.7, 6, 8.85, 0.85);
  const zp = z - 0.2;
  const ops = [-1, 1].map((s) => op(x + s * 0.42, 0.7, 6, 8.35, 0.35));
  const h = head(o, 4);
  // tympanum
  const c: Pt2 = [x, 8];
  wall(p, CARVED, x - 0.85, x + 0.85, 6, 8, ops, zp, 0.14, 3);
  for (let i = 0; i + 1 < h.length; i++) p.tri(CARVED, [...c, zp - 0.005], [...h[i + 1], zp - 0.005], [...h[i], zp - 0.005]);
  for (const q of ops) {
    sweep(p, CARVED, outline(q, 3), [[0, zp], [0.03, zp + 0.06], [0.07, zp]], false, 0.07);
    glaze(p, q, zp - 0.13, WOOD, { mull: false, bar: 0.06, box: o });
  }
  flowers(p, CARVED, x - 0.1, x + 0.1, 8.52, zp + 0.01, 0.2, 0.19);
  shaft(p, SHAFT, x, zp + 0.08, 6, 8.08, 0.075);
  if (frame) {
    sweep(p, CARVED, outline(o, 4, 6.25), [[0, z], [0.05, z + 0.12], [0.16, z + 0.08], [0.27, z + 0.19], [0.36, z]]);
    for (const s of [-1, 1]) knob(p, CARVED, [x + s * 1.03, 6.17, z + 0.08], [0.15, 0.17, 0.14], 5, 3);
  }
  mould(p, PALE, x - 0.85, x + 0.85, ledge(5.84, 0.18, 0.2), z);
  return o;
}

/** pair of straight windows between flat piers */
export function pair(p: Part, x: number, z: number, d = 0.72, w = 0.98): Op[] {
  return [-1, 1].map((s) => {
    const o = op(x + s * d, w, 10.75, 13.2, 0);
    glaze(p, o, z - 0.26, WOOD, { bar: 0.065 });
    sweep(p, CARVED, outline(o), [[0, z], [0, z + 0.06], [0.09, z + 0.06], [0.1, z]], false, 0.09);
    mould(p, PALE, o.x - w / 2 - 0.12, o.x + w / 2 + 0.12, ledge(10.58, 0.17, 0.16), z);
    return o;
  });
}

/** small slate dormer: x middle, z of its front, y of its sill; `back` is where its ridge meets the roof */
export function dormer(p: Part, x: number, y: number, z: number, slope: number, w = 0.95, h = 1.75, tall = 1.35) {
  const [l, r] = [x - w / 2, x + w / 2];
  const in_ = (yy: number) => z - Math.max(0, yy - y) / slope;
  const o = op(x, w * 0.62, y + 0.25, y + h - 0.12, 0);
  wall(p, LEAD, l, r, y, y + h, [o], z, 0.12);
  glaze(p, o, z - 0.1, WOOD, { bar: 0.05, transom: y + h * 0.62 });
  for (const [u, s] of [[l, -1], [r, 1]] as Pt2[]) {
    const tri = [[u, y, z], [u, y + h, z], [u, y + h, in_(y + h)]] as Array<[number, number, number]>;
    if (s < 0) p.tri(SLATE, tri[0], tri[1], tri[2]); else p.tri(SLATE, tri[0], tri[2], tri[1]);
    p.box(LEAD, u - 0.05, u + 0.05, y, y + h, z - 0.04, z + 0.05);
  }
  // steep little roof with an overhang
  const [e, f] = [w / 2 + 0.16, z + 0.16];
  const top: [number, number, number] = [x, y + h + tall, f];
  const far: [number, number, number] = [x, y + h + tall, in_(y + h + tall)];
  const lb: [number, number, number] = [x - e, y + h - 0.08, f];
  const rb: [number, number, number] = [x + e, y + h - 0.08, f];
  const lf: [number, number, number] = [x - e, y + h - 0.08, in_(y + h)];
  const rf: [number, number, number] = [x + e, y + h - 0.08, in_(y + h)];
  p.quad(SLATE, lf, lb, top, far);
  p.quad(SLATE, rb, rf, far, top);
  p.prism(LEAD, [[x - w / 2, y + h - 0.08], [x + w / 2, y + h - 0.08], [x, y + h + tall * 0.86]], z, z + 0.04);
  for (const s of [-1, 1]) {
    const q: Pt2[] = [[x + s * (e + 0.05), y + h - 0.12], [x, y + h + tall + 0.08], [x, y + h + tall - 0.16], [x + s * (e - 0.1), y + h - 0.12]];
    p.prism(LEAD, s > 0 ? q : [...q].reverse(), z + 0.04, f + 0.03);
  }
  p.detail(0.08, () => turn(p, LEAD, [[0.05, y + h + tall - 0.05], [0.03, y + h + tall + 0.22], [0.09, y + h + tall + 0.32], [0.02, y + h + tall + 0.44], [0, y + h + tall + 0.9]], x, z + 0.1, 4));
}

/** cornice on brackets with a parapet over it; straight piece without ends */
export function crown(p: Part, x0: number, x1: number, z: number, o: { y?: number; out?: number; posts?: number[]; bare?: boolean; arched?: boolean; h?: number } = {}) {
  const [y, out] = [o.y ?? L.corbel, o.out ?? 0.8];
  mould(p, PALE, x0, x1, [[0, y - 0.22], [0.09, y - 0.18], [0.09, y], [0.02, y + 0.02]], z);
  corbels(p, CARVED, x0, x1, y, y + 0.95, z, out * 0.72, 0.6);
  mould(p, SHADE, x0, x1, [[0, y + 0.95], [out * 0.78, y + 0.95]], z);
  mould(p, PALE, x0, x1, TOP(y, out), z);
  if (o.bare) return;
  const top = y + 1.88;
  const cuts = [x0, ...(o.posts ?? []), x1];
  const zp = z + out * 0.55;
  const h = o.h ?? 1.25;
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i] + (i ? 0.2 : 0), cuts[i + 1] - (i + 2 < cuts.length ? 0.2 : 0)];
    if (b - a > 0.3) parapet(p, CARVED, a, b, top, h, zp, 0.42, o.arched ?? true);
  }
  for (const x of o.posts ?? []) post(p, CARVED, x, zp, top, h + 0.05);
}

/** string course with a row of flowers */
export const flowered = (p: Part, x0: number, x1: number, z: number) => {
  mould(p, PALE, x0, x1, PROF.string, z);
  flowers(p, CARVED, x0, x1, L.string + 0.25, z + 0.06, 0.4, 0.12);
};
/** the ledge below the main floor */
export const sillband = (p: Part, x0: number, x1: number, z: number) => {
  mould(p, PALE, x0, x1, PROF.sill, z);
  p.dentils(CARVED, x0, x1, 14.02, 14.2, z, z + 0.24, 0.55);
};
/** carved band at the springing of the big windows between their openings */
export const impost = (p: Part, x0: number, x1: number, z: number) => {
  if (x1 - x0 < 0.05) return;
  mould(p, CARVED, x0, x1, [[0, 18.2], [0.07, 18.24], [0.07, 18.34], [0.03, 18.36], [0.05, 18.62], [0.12, 18.64], [0.18, 18.72], [0.18, 18.82], [0, 18.92]], z);
  flowers(p, CARVED, x0, x1, 18.49, z + 0.04, 0.3, 0.1);
};
/** ledge between main and second floor */
export const upperband = (p: Part, x0: number, x1: number, z: number) => {
  mould(p, PALE, x0, x1, PROF.upper, z);
};

const DOOR = op(0, 2, 0.2, 3.65, 0.95);
/** one bay of the three outer wings, b wide */
export function bay(b: number, variant = 0, door = false): Part {
  reseed(variant);
  const p = new Part();
  const [l, r] = [-b / 2, b / 2];
  // ground floor: hewn plinth and bossed courses
  const low = door ? DOOR : op(0, 1.12, 2.5, 4.42, 0.56);
  const zg = 0.24;
  wall(p, BED, l, r, 0.2, L.ground, door ? [low] : [low], zg, 0.4, 4, SHADE);
  const cell = op(0, 1, 0.75, 1.35, 0);
  rustic(p, STONE, l, r, 0.2, L.plinth - 0.1, zg, 0.2, 0.55, 1.15, [door ? op(0, 3.2, 0.2, 4.2, 0) : cell], 0.12);
  if (!door) { p.flat(DARK, -0.5, 0.5, 0.75, 1.35, zg + 0.01); for (let i = 0; i < 5; i++) p.box(IRON, -0.42 + i * 0.2, -0.38 + i * 0.2, 0.75, 1.35, zg + 0.02, zg + 0.06); }
  for (const [e, f] of door ? [[l, -1.6], [1.6, r]] : [[l, r]]) mould(p, PALE, e, f, PROF.plinth, zg);
  rustic(p, STONE, l, r, 2.25, L.ground - 0.08, zg, 0.08, 0.48, 1.25, [door ? op(0, 3.2, 0.2, 4.2, 0) : low], 0.05, 0.05, 0.04);
  if (door) {
    p.box('#573525', -1, 1, 0.2, 3.65, zg - 0.42, zg - 0.36);
    p.detail(0.1, () => { for (const s of [-1, 1]) for (const [y, v] of [[0.45, 1.05], [1.2, 2.55]]) p.box('#4c3022', s * 0.44 - 0.3, s * 0.44 + 0.3, y, v, zg - 0.36, zg - 0.32); p.box('#4c3022', -0.03, 0.03, 0.2, 2.7, zg - 0.36, zg - 0.3); p.box('metal#b59a5a', 0.1, 0.14, 1.25, 1.45, zg - 0.32, zg - 0.24); });
    sweep(p, CARVED, outline(DOOR, 4), [[0, zg], [0.02, zg + 0.14], [0.12, zg + 0.18], [0.24, zg + 0.1]]);
    // straight-topped surround with a flower in each corner
    wall(p, CARVED, -1.42, 1.42, 0.2, 4.05, [op(0, 2.4, 0.2, 3.87, 1.15)], zg + 0.1, 0.1, 4);
    sweep(p, PALE, [[-1.42, 0.2], [-1.42, 4.05], [1.42, 4.05], [1.42, 0.2]], [[0, zg + 0.1], [0.04, zg + 0.2], [0.16, zg + 0.2], [0.18, zg]]);
    flowers(p, PALE, -1.42, -0.94, 3.76, zg + 0.1, 0.4, 0.19); flowers(p, PALE, 0.94, 1.42, 3.76, zg + 0.1, 0.4, 0.19);
  } else {
    glaze(p, low, zg - 0.38, WOOD, { bar: 0.07 });
    sweep(p, CARVED, outline(low, 4), [[-0.1, zg - 0.2], [-0.02, zg - 0.05], [0, zg]]);
  }
  mould(p, PALE, l, r, PROF.ground, zg);
  // first floor: finer courses
  const zf = 0.14;
  const t = twin(p, 0, zf);
  wall(p, STONE, l, r, L.first - 0.02, L.string, [t], zf, 0.22);
  rustic(p, STONE, l, r, L.first + 0.02, L.string - 0.08, zf, 0.045, 0.61, 1.8, [t], 0.012, 0.04, 0.36);
  flowered(p, l, r, 0.02);
  // low floor with pairs of windows
  const m = pair(p, 0, 0);
  wall(p, STONE, l, r, L.string + 0.3, 15.8, m, 0, 0.26);
  p.detail(0.12, () => {
    for (const x of [l + 0.29, r - 0.29]) p.box(CARVED, x - 0.17, x + 0.17, 10.7, 13.3, 0, 0.07);
    p.box(CARVED, -0.11, 0.11, 10.7, 13.3, 0, 0.09);
  });
  mould(p, PALE, l, r, [[0, 13.6], [0.06, 13.62], [0.06, 13.8], [0, 13.82]], 0);
  sillband(p, l, r, 0);
  // main floor
  const big = noble(p, 0, 0);
  wall(p, STONE, l, r, 15.8, 22.5, [big], 0, 0.36, 4);
  impost(p, l, -1.25, 0);
  impost(p, 1.25, r, 0);
  upperband(p, l, r, 0);
  const three = triple(p, 0, 0);
  wall(p, STONE, l, r, 23.5, 28.2, three, 0, 0.3, 3);
  mould(p, CARVED, l, -1.24, [[0, 25.5], [0.06, 25.53], [0.06, 25.66], [0, 25.7]], 0);
  mould(p, CARVED, 1.24, r, [[0, 25.5], [0.06, 25.53], [0.06, 25.66], [0, 25.7]], 0);
  crown(p, l, r, 0, { posts: [0] });
  dormer(p, 0, 29.9, -0.69, 1.94);
  return p;
}

/** bays from a to b, left to right seen from outside; `door` is the number of the bay with a gate */
export function wing(w: Part, a: Pt2, b: Pt2, n: number, door = -1) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const step = len / n;
  const ry = Math.atan2(a[1] - b[1], b[0] - a[0]);
  const kinds = [0, 1, 2].map((v) => bay(step, v));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    w.add(i === door ? bay(step, 5, true) : kinds[Math.floor(noise(i * 1.3 + a[0], a[1]) * 3)], a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, ry);
  }
}

/** window balcony: slab on brackets that rest on short columns, between the windows of the low floor */
export function balcony(p: Part, x0: number, x1: number, z: number, n: number | number[], out = 1.25, flowersOn = false) {
  for (const x of typeof n === 'number' ? Array.from({ length: n }, (_, i) => x0 + 0.28 + (i * (x1 - x0 - 0.56)) / (n - 1)) : n) {
    // carved foot, column, scrolled bracket
    p.prism(CARVED, [[x - 0.12, 10.65], [x + 0.12, 10.65], [x + 0.2, 11.25], [x - 0.2, 11.25]], z, z + 0.42);
    p.box(PALE, x - 0.24, x + 0.24, 11.25, 11.41, z, z + 0.52);
    knob(p, CARVED, [x, 10.92, z + 0.36], [0.15, 0.26, 0.2]);
    shaft(p, SHAFT, x, z + 0.26, 11.41, 13.35, 0.13, false);
    const s: Pt2[] = [[0, 13.35], [0.42, 13.35], [0.55, 13.5], [0.62, 13.8], [out * 0.8, 14.02], [out * 0.86, 14.28], [0, 14.28]];
    for (const k of [-1, 1]) {
      const pts = s.map(([d, y]): [number, number, number] => [x + k * 0.17, y, z + d]);
      for (let j = 1; j + 1 < pts.length; j++) if (k < 0) p.tri(CARVED, pts[0], pts[j], pts[j + 1]); else p.tri(CARVED, pts[0], pts[j + 1], pts[j]);
    }
    for (let j = 1; j + 1 < s.length; j++) p.quad(CARVED, [x - 0.17, s[j][1], z + s[j][0]], [x + 0.17, s[j][1], z + s[j][0]], [x + 0.17, s[j + 1][1], z + s[j + 1][0]], [x - 0.17, s[j + 1][1], z + s[j + 1][0]]);
    p.detail(0.12, () => knob(p, CARVED, [x, 13.72, z + 0.6], [0.2, 0.14, 0.14]));
  }
  const ring: Pt2[] = [[x0, z], [x0, z + out], [x1, z + out], [x1, z]];
  p.run(ring, [[-0.12, 14.28], [-0.02, 14.34], [0.02, 14.5], [0.1, 14.56], [0.1, 14.7], [0, 14.78]], PALE);
  p.quad(PALE, [x0, 14.78, z + out], [x1, 14.78, z + out], [x1, 14.78, z], [x0, 14.78, z]);
  p.quad(SHADE, [x0, 14.28, z], [x1, 14.28, z], [x1, 14.28, z + out], [x0, 14.28, z + out]);
  const zf = z + out - 0.18;
  parapet(p, CARVED, x0 + 0.4, x1 - 0.4, 14.78, 1.02, zf, 0.3, false, 0.2);
  for (const x of [x0 + 0.2, x1 - 0.2]) {
    p.box(CARVED, x - 0.2, x + 0.2, 14.78, 15.86, zf - 0.2, zf + 0.2, true);
    const q = new Part();
    parapet(q, CARVED, 0, out - 0.38, 14.78, 1.02, 0, 0.3, false, 0.2);
    p.add(q, x, 0, z, -Math.PI / 2);
  }
  if (flowersOn) blossoms(p, x0 + 0.3, x1 - 0.3, 15.8, z + out + 0.02);
}

/** hanging geraniums along a rail */
export function blossoms(p: Part, x0: number, x1: number, y: number, z: number, w = 0.34) {
  p.box('#5f4a38', x0, x1, y - 0.14, y, z - 0.02, z + 0.14, true);
  const n = Math.round((x1 - x0) / 0.19);
  p.detail(0.16, () => {
    for (let i = 0; i < n * 2; i++) {
      const [a, b, c] = [noise(i, x0), noise(i + 40, y), noise(i + 90, z)];
      const s = 0.19 + 0.1 * a;
      const at: [number, number, number] = [x0 + ((i % n) + b) * ((x1 - x0) / n), y + 0.12 - 0.42 * c * c + (i >= n ? 0.06 : 0), z + 0.1 + (w - 0.12) * a];
      bud(p, i % 5 ? ['#b8322c', '#c8423a', '#a92a2b'][i % 3] : '#587f41', at, [b - 0.5, 0, 0.85], s);
      bud(p, i % 3 ? '#a62d28' : '#4b7439', [at[0] + 0.05, at[1] - 0.07, at[2] - 0.06], [0.5 - b, -0.2, 0.8], s);
    }
  });
}

/** stone dormer with two lights, tracery gable and pinnacles, standing on the parapet of the pavilions */
export function stoneDormer(p: Part, x: number, y: number, z: number, w = 2.9, single = false) {
  const h = 3.1;
  const [l, r] = [x - w / 2, x + w / 2];
  p.box(CARVED, l - 0.1, r + 0.1, y, y + 1.3, z - 0.6, z + 0.12);
  bars(p, PALE, new Tracery(0.06).foiled(0, 0, 0.36, 4).bars, x, y + 0.68, z + 0.13);
  const y0 = y + 1.3;
  const ops = single ? [op(x, 0.9, y0 + 0.15, y0 + 2.6, 0.75)] : [-1, 1].map((s) => op(x + s * 0.48, 0.74, y0 + 0.15, y0 + 2.2, 0.5));
  // front with its gable in one plane
  const apex = y0 + h + w * 0.72;
  wall(p, CARVED, x - w * 0.36, x + w * 0.36, y0, y0 + h, ops, z, 0.35, 4);
  p.prism(CARVED, [[x - w * 0.36, y0 + h], [x + w * 0.36, y0 + h], [x, apex]], z - 0.35, z);
  for (const o of ops) {
    glaze(p, o, z - 0.33, WOOD, { mull: false, bar: 0.06 });
    sweep(p, CARVED, outline(o, 4), [[0, z], [0, z + 0.07], [0.08, z + 0.07], [0.1, z]]);
  }
  if (!single) {
    shaft(p, SHAFT, x, z - 0.05, y0 + 0.15, y0 + 1.75, 0.07);
    const o = op(x, 1.8, y0 + 1.7, y0 + 3.3, 1.55);
    sweep(p, CARVED, head(o, 5), [[0, z], [0, z + 0.12], [0.1, z + 0.16], [0.18, z + 0.1], [0.2, z]]);
    bars(p, CARVED, new Tracery(0.06).foiled(0, 0, 0.32, 4).bars, x, y0 + 2.62, z + 0.03);
  }
  for (const s of [-1, 1]) {
    const e: Pt2[] = [[x + s * (w * 0.4), y0 + h - 0.25], [x, apex + 0.16], [x, apex - 0.22], [x + s * (w * 0.36 - 0.18), y0 + h - 0.25]];
    p.prism(PALE, s > 0 ? e : [...e].reverse(), z - 0.35, z + 0.16);
    crockets(p, CARVED, [x + s * w * 0.4, y0 + h - 0.2, z], [x + s * 0.06, apex + 0.1, z], [s, 0, 0], 0.32, 4);
    pinnacle(p, CARVED, x + s * (w / 2 - 0.22), z - 0.12, y0, 0.5, 2.5, 1.7);
    // cheek back into the roof
    const u = x + s * w * 0.36;
    const c: Array<[number, number, number]> = [[u, y0 - 1.3, z - 0.3], [u, y0 + h, z - 0.3], [u, y0 + h, z - 2.6], [u, y0 - 1.3, z - 1.2]];
    if (s < 0) p.quad(LEAD, c[0], c[1], c[2], c[3]); else p.quad(LEAD, c[3], c[2], c[1], c[0]);
  }
  // roof behind the gable
  const [e, f] = [w * 0.38, z - 0.3];
  p.quad(SLATE, [x - e, y0 + h - 0.1, f - 2.4], [x - e, y0 + h - 0.1, f], [x, apex - 0.2, f], [x, apex - 0.2, f - 3.4]);
  p.quad(SLATE, [x + e, y0 + h - 0.1, f], [x + e, y0 + h - 0.1, f - 2.4], [x, apex - 0.2, f - 3.4], [x, apex - 0.2, f]);
  finial(p, CARVED, x, apex + 0.05, z - 0.08, 1.1);
}

/** hewn quoins of a corner: courses that turn at both ends of a front */
export function quoins(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, w = 1.15) {
  for (const [a, b] of [[x0, x0 + w], [x1 - w, x1]]) rustic(p, CARVED, a, b, y0, y1, z, 0.1, 0.5, w, [], 0.07, 0.07);
}

/** one front of a corner pavilion, w wide, x from the middle; `gate`: arched door instead of the small windows */
export function pavilion(w: number, v = 0, gate = false, back: Pt2 = [0.02, 0.02]): Part {
  reseed(10 + v);
  const p = new Part();
  const [l, r] = [-w / 2, w / 2];
  const at = [-1.95, 1.95];
  const zg = 0.3;
  const low = gate ? [op(0, 2.1, 0.2, 4.3, 1.05)] : at.map((x) => op(x, 1.12, 2.5, 4.42, 0.56));
  wall(p, BED, l - zg, r + zg, 0.2, L.ground, low, zg, 0.45, 4, SHADE);
  rustic(p, STONE, l - zg, r + zg, 0.2, L.plinth - 0.1, zg, 0.2, 0.55, 1.2, gate ? low : [], 0.12);
  for (const [e, f] of gate ? [[l - zg, -1.05], [1.05, r + zg]] : [[l - zg, r + zg]]) mould(p, PALE, e, f, PROF.plinth, zg);
  rustic(p, STONE, l - zg, r + zg, 2.25, L.ground - 0.08, zg, 0.09, 0.48, 1.3, low, 0.06, 0.05, 0.04);
  for (const o of low) {
    if (!gate) { glaze(p, o, zg - 0.4, WOOD); sweep(p, CARVED, outline(o, 4), [[-0.1, zg - 0.2], [-0.02, zg - 0.05], [0, zg]]); continue; }
    // double door under a glazed fan
    p.box('#573525', -1.05, 1.05, 0.2, 3.1, zg - 0.5, zg - 0.42);
    p.detail(0.1, () => { for (const s of [-1, 1]) for (const [y, t] of [[0.45, 1.1], [1.25, 2.9]]) p.box('#4c3022', s * 0.52 - 0.36, s * 0.52 + 0.36, y, t, zg - 0.42, zg - 0.37); p.box('#4c3022', -0.04, 0.04, 0.2, 3.1, zg - 0.42, zg - 0.34); });
    glaze(p, { ...o, lo: 3.15 }, zg - 0.44, WOOD, { transom: 3.2, n: 4, lit: 1 });
    sweep(p, CARVED, outline(o, 4), [[0, zg], [0.02, zg + 0.16], [0.12, zg + 0.2], [0.24, zg + 0.12], [0.36, zg + 0.18], [0.4, zg]]);
  }
  mould(p, PALE, l - zg, r + zg, PROF.ground, zg);
  const zf = 0.18;
  const tw = at.map((x) => twin(p, x, zf));
  wall(p, STONE, l - zf, r + zf, L.first - 0.02, L.string, tw, zf, 0.22);
  rustic(p, STONE, l - zf + 1.3, r + zf - 1.3, L.first + 0.02, L.string - 0.08, zf, 0.045, 0.6, 1.25, tw, 0.012, 0.04, 0.36);
  quoins(p, l - zf, r + zf, L.first + 0.02, L.string - 0.08, zf, 1.25);
  flowered(p, l - 0.05, r + 0.05, 0.05);
  const four = [-3.05, -1.02, 1.02, 3.05].map((x) => {
    const o = op(x, 1.05, 10.75, 13.2, 0);
    glaze(p, o, -0.26, WOOD);
    sweep(p, CARVED, outline(o), [[0, 0], [0, 0.06], [0.09, 0.06], [0.1, 0]], false, 0.09);
    return o;
  });
  wall(p, STONE, l, r, L.string + 0.3, 15.8, four, 0, 0.26);
  quoins(p, l, r, 10.55, 13.5, 0);
  sillband(p, l, r, 0);
  balcony(p, -4.35, 4.35, 0.02, 5, 1.3, v === 1);
  const big = at.map((x) => noble(p, x, 0, 2.7));
  wall(p, STONE, l, r, 15.8, 22.5, big, 0, 0.36, 4);
  impost(p, l, at[0] - 1.35, 0); impost(p, at[0] + 1.35, at[1] - 1.35, 0); impost(p, at[1] + 1.35, r, 0);
  upperband(p, l, r, 0);
  const three = at.flatMap((x) => triple(p, x, 0));
  wall(p, STONE, l, r, 23.5, 28.2, three, 0, 0.3, 3);
  crown(p, l, r, 0, { posts: [-w / 2 + 1.1, -2, 2, w / 2 - 1.1] });
  stoneDormer(p, 0, L.parapet - 0.25, 0.42);
  turned(p, r, 1, back[1]);
  turned(p, l, -1, back[0]);
  return p;
}

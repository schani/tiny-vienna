import type { Pt2 } from '../../../types';
import { type Mat, type Part, type V3, type Win } from '../../heroes/iconicKit';
import { crest } from '../../heroes/edgeKit';
import { roof, roofAt, smooth, spiral, strip } from '../../heroes/palaceKit';
import { leaf, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { rears } from '../arkaden/block';
import { bracket, hash, stamp } from '../palais-ephrussi/kit';

/** What the single houses along the Schottenring and round the Rudolfsplatz share: the body behind the front, openings cut into special walls, chimneys, dormers. */

/** a house as Vienna's survey has it, see `survey.ts` of each house */
export interface Survey { RING: Pt2[]; COURTS: Pt2[][]; WALLS: number[][]; FACES: V3[][] }
export interface Skin { wall: Mat; trim: Mat; sash: Mat; tile: Mat | ((f: V3[], slope: number) => Mat | undefined); flat: Mat; side: Mat }

/** walls to neighbours and courts, and the roof; `fronts` are the walls that are drawn elsewhere, `floors` the sills and heads of the windows to the courts */
export function body(p: Part, s: Survey, fronts: number[], floors: Pt2[], k: Skin, base: number): void {
  const list = s.WALLS.filter((_, i) => !fronts.includes(i));
  // a wall to the neighbour is drawn up to the roof even where the model has none over it
  const high = Math.min(...s.WALLS.map((w) => w[4]).filter((v) => v > 5));
  rears(p, list.map((w) => [...w.slice(0, 4), w[4] || high, w[5]]), floors, k.wall, k.trim, k.sash);
  roof(p, s.FACES, base, k.tile, k.flat, k.side, [s.RING, ...s.COURTS]);
}

/** cheeks, sill and head of an opening in a wall that is made of something else than one flat colour */
export function reveal(p: Part, m: Mat, w: Win, z: number, depth: number): void {
  const [l, r, b] = [w.x - w.w / 2, w.x + w.w / 2, z - depth];
  p.quad(m, [l, w.lo, z], [l, w.lo, b], [l, w.hi, b], [l, w.hi, z], 0.8);
  p.quad(m, [r, w.lo, b], [r, w.lo, z], [r, w.hi, z], [r, w.hi, b], 0.8);
  p.quad(m, [l, w.lo, z], [r, w.lo, z], [r, w.lo, b], [l, w.lo, b]);
  p.quad(m, [l, w.hi, b], [r, w.hi, b], [r, w.hi, z], [l, w.hi, z], 0.72);
}

/** chimney head with clay pots, turned by ry, standing on the roof */
export function stack(p: Part, s: Survey, x: number, z: number, h: number, pots: number, ry: number, brick: Mat = '#b8ab98', clay: Mat = '#8d5a42'): void {
  const y = roofAt(s.FACES, x, z);
  if (y < 0) return;
  const w = 0.42 * pots + 0.2;
  stamp(p, `stack${pots}${h}${brick}${clay}`, x, y, z, (q) => {
    q.box(brick, -w / 2, w / 2, -1.2, h, -0.32, 0.32, true);
    q.box('#a39c90', -w / 2 - 0.07, w / 2 + 0.07, h, h + 0.12, -0.39, 0.39, true);
    for (let i = 0; i < pots; i++) q.lathe(clay, [[0.13, h + 0.12], [0.11, h + 0.5], [0.15, h + 0.54], [0.15, h + 0.62], [0.09, h + 0.63], [0, h + 0.5]], -w / 2 + 0.31 + i * 0.42, 0, 9);
  }, ry);
}

/** roof light lying on the slope; `a` and `b` its foot, `up` the way uphill in metres on the map */
export function skylight(p: Part, s: Survey, c: Pt2, along: Pt2, w: number, d: number, lit = false): void {
  const [u, v] = [along, [-along[1], along[0]] as Pt2];
  const at = (a: number, b: number, lift: number): V3 => { const [x, z] = [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b]; return [x, roofAt(s.FACES, x, z) + lift, z]; };
  const q = [at(-w / 2, d / 2, 0.09), at(w / 2, d / 2, 0.09), at(w / 2, -d / 2, 0.09), at(-w / 2, -d / 2, 0.09)] as [V3, V3, V3, V3];
  if (q.some((o) => o[1] < 5)) return;
  p.up(`${lit ? 'warm' : 'glass'}#46606c`, q[0], q[1], q[2]);
  p.up(`${lit ? 'warm' : 'glass'}#46606c`, q[0], q[2], q[3]);
  q.forEach((a, i) => p.limb('metal#6d7274', a, q[(i + 1) % 4], 0.05, 0.05, 5));
}

/** unit vector from a to b on the map */
export const dir = (a: Pt2, b: Pt2): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
/** turn that lays the x axis of a part along a front from a to b */
export const turn = (a: Pt2, b: Pt2): number => Math.atan2(a[1] - b[1], b[0] - a[0]);

/** dense carved field w by h metres round (x, y): scrolls with flowers in pairs about a stem, leaves in every corner */
export const arabesque = (p: Part, m: Mat, x: number, y: number, z: number, w: number, h: number, d = 0.05): void => stamp(p, `arabesque${m}${w.toFixed(2)}${h.toFixed(2)}${d}`, x, y, z, (q) => {
  // broad fields lie on their side
  const lying = w > h * 1.25;
  const [a, b] = lying ? [h, w] : [w, h];
  const n = Math.max(1, Math.round(b / a / (b / a > 3.2 ? 1.15 : 0.72)));
  const s = b / n;
  const r = Math.min(a * 0.23, s * 0.42);
  const t = new Part2(lying, q);
  for (let i = 0; i < n; i++) {
    const c = -b / 2 + (i + 0.5) * s;
    const up = i % 2 ? 1 : -1;
    for (const e of [-1, 1]) {
      const turns = spiral(e * a * 0.25, c, r, e > 0 ? 0.5 : 0, e * up * -1.4, 11);
      t.strip(m, [[0, c - up * s * 0.42], [e * a * 0.05, c - up * s * 0.2], ...turns], 0.055 + r * 0.12, d);
      t.leaf(m, [e * (a * 0.25 + r * 0.5), c + up * r * 0.7], [e * a * 0.47, c + up * s * 0.46], 0.5, d, e * 0.15);
      t.leaf(m, [e * (a * 0.25 + r * 0.6), c - up * r * 0.6], [e * a * 0.47, c - up * s * 0.42], 0.45, d, -e * 0.15);
      t.leaf(m, [e * a * 0.04, c + up * s * 0.05], [e * a * 0.14, c + up * s * 0.44], 0.4, d, e * 0.1);
      t.rosette(m, e * a * 0.25, c, Math.max(0.05, r * 0.45));
    }
    t.leaf(m, [0, c - s * 0.3], [0, c + s * 0.3], 0.34, d * 1.3, 0);
  }
  t.strip(m, [[0, -b / 2], [0, 0], [0, b / 2]], 0.035, d * 0.8);
});
/** draws upright ornament on a part, or the same lying down */
class Part2 {
  constructor(private lying: boolean, private q: Part) {}
  private at = ([x, y]: Pt2): Pt2 => (this.lying ? [y, -x] : [x, y]);
  /** stem with one ridge, thinner towards its end */
  strip(m: Mat, line: Pt2[], w: number, d: number): void {
    const o = line.map(this.at);
    const side = (i: number, k: number): V3 => { const [a, b] = [o[Math.max(0, i - 1)], o[Math.min(o.length - 1, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const e = (k * w * (1 - (0.5 * i) / o.length)) / 2 / l; return [o[i][0] + (b[1] - a[1]) * e, o[i][1] - (b[0] - a[0]) * e, k ? 0 : d]; };
    this.q.detail(w, () => this.q.curve(() => { for (let i = 0; i + 1 < o.length; i++) { this.q.quad(m, side(i, 1), side(i + 1, 1), side(i + 1, 0), side(i, 0)); this.q.quad(m, side(i, 0), side(i + 1, 0), side(i + 1, -1), side(i, -1)); } }));
  }
  leaf(m: Mat, a: Pt2, b: Pt2, w: number, d: number, bow: number): void { leaf(this.q, m, this.at(a), this.at(b), w, 0.004, d, bow, true); }
  rosette(m: Mat, x: number, y: number, r: number): void { rosette(this.q, m, ...this.at([x, y]), 0.01, r); }
}

const DIGITS: Record<string, Pt2[][]> = {
  0: [spiral(0.3, 0.5, 0.3, 0, 1, 16).map((_, i): Pt2 => [0.3 + 0.27 * Math.cos((i / 16) * 6.283), 0.5 + 0.46 * Math.sin((i / 16) * 6.283)])], 1: [[[0.1, 0.78], [0.32, 0.97], [0.32, 0.02]]],
  2: [[[0.05, 0.75], [0.12, 0.92], [0.3, 0.97], [0.5, 0.88], [0.53, 0.7], [0.42, 0.45], [0.04, 0.05], [0.56, 0.05]]], 3: [[[0.06, 0.86], [0.26, 0.97], [0.48, 0.88], [0.5, 0.68], [0.28, 0.53], [0.52, 0.42], [0.55, 0.2], [0.34, 0.03], [0.05, 0.12]]],
  4: [[[0.42, 0.02], [0.42, 0.96], [0.03, 0.3], [0.58, 0.3]]], 5: [[[0.5, 0.94], [0.12, 0.94], [0.08, 0.55], [0.34, 0.62], [0.54, 0.46], [0.54, 0.2], [0.32, 0.03], [0.05, 0.1]]],
  6: [[[0.48, 0.95], [0.18, 0.7], [0.06, 0.36], [0.14, 0.08], [0.36, 0.03], [0.54, 0.2], [0.5, 0.44], [0.3, 0.54], [0.09, 0.42]]], 7: [[[0.04, 0.94], [0.55, 0.94], [0.2, 0.02]]],
  8: [[[0.3, 0.53], [0.08, 0.72], [0.14, 0.92], [0.3, 0.97], [0.48, 0.9], [0.52, 0.72], [0.3, 0.53], [0.06, 0.34], [0.1, 0.1], [0.3, 0.03], [0.52, 0.12], [0.54, 0.34], [0.3, 0.53]]], 9: [[[0.12, 0.05], [0.42, 0.3], [0.54, 0.64], [0.46, 0.92], [0.24, 0.97], [0.06, 0.8], [0.1, 0.56], [0.3, 0.46], [0.51, 0.58]]],
};
/** house number, h high, its middle at x and its foot at y */
export function number(p: Part, m: Mat, s: string, x: number, y: number, h: number, z: number): void {
  [...s].forEach((c, i) => { for (const o of DIGITS[c] ?? []) for (let k = 0; k + 1 < o.length; k++) {
    const [a, b] = [o[k], o[k + 1]].map(([u, v]): Pt2 => [x + (u + (i - s.length / 2) * 0.72 + 0.06) * h, y + v * h]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [e, f] = [(-(b[1] - a[1]) / l) * h * 0.06, ((b[0] - a[0]) / l) * h * 0.06];
    p.quad(m, [a[0] - e, a[1] - f, z], [b[0] - e, b[1] - f, z], [b[0] + e, b[1] + f, z], [a[0] + e, a[1] + f, z]);
  } });
}

/** window gable that swings up in a double curve: moulding over a carved field; `y` its ends, `half` half its width */
export const swung = (p: Part, m: Mat, x: number, y: number, half: number, rise: number, out: number): void => stamp(p, `swung${m}${half}${rise}${out}`, x, y, 0, (q) => {
  const left: Pt2[] = [[-half, 0], [-half * 0.62, 0.02], [-half * 0.5, rise * 0.16], [-half * 0.42, rise * 0.42], [-half * 0.26, rise * 0.72], [0, rise]];
  const line = smooth([...left, ...left.slice(0, -1).reverse().map(([u, v]): Pt2 => [-u, v])], 4);
  crest(q, m, 0, 0, line, 0, out * 0.62, 0.1);
  crest(q, m, 0, 0.09, line, 0, out, 0.1);
  palmette(q, m, 0, -0.02, 0.1, half * 0.95, rise * 0.86, 0.1, 9);
  for (const s of [-1, 1]) { strip(q, m, spiral(s * half * 0.42, 0.1, half * 0.13, s > 0 ? 0.5 : 0, s * 1.3, 14), Array(15).fill(0.05), 0.03, 0.07); leaf(q, m, [s * half * 0.5, 0], [s * half * 0.8, -0.06], 0.4, 0.03, 0.08, 0, true); }
  q.ball(m, [0, rise * 0.94, out * 0.7], [0.1, 0.09, 0.08], 8);
  palmette(q, m, 0, rise * 0.98, out * 0.72, 0.26, 0.22, 0.06, 5);
});

/** lion's or man's head on a bracket under a cornice */
export const headed = (p: Part, m: Mat, x: number, y0: number, y1: number, d: number, w: number, beard = false): void => stamp(p, `headed${m}${y1 - y0}${d}${w}${beard}`, x, y0, 0, (q) => {
  const h = y1 - y0;
  q.box(m, -w / 2, w / 2, 0, h, 0, d * 0.34);
  q.box(m, -w / 2 - 0.04, w / 2 + 0.04, 0, h * 0.09, 0, d * 0.42);
  bracket(q, m, 0, h * 0.42, h * 0.94, d * 0.3, d * 0.7, w * 0.92);
  q.box(m, -w / 2 - 0.05, w / 2 + 0.05, h * 0.92, h, 0, d);
  mask(q, m, 0, h * 0.62, d * 0.62, h * 0.52, beard);
  for (const s of [-1, 1]) q.box(m, s * w * 0.3 - 0.03, s * w * 0.3 + 0.03, h * 0.12, h * 0.36, d * 0.34, d * 0.42);
});

/** shield with a bulging field in a frame of scrolls, shell above and leaf below; w by h metres round (x, y) */
export const escutcheon = (p: Part, m: Mat, x: number, y: number, z: number, w: number, h: number): void => stamp(p, `escutcheon${m}${w.toFixed(2)}${h.toFixed(2)}`, x, y, z, (q) => {
  // field: broad shoulders, pointed foot
  const half: Pt2[] = [[0, 0.3], [0.13, 0.31], [0.24, 0.24], [0.25, 0.08], [0.21, -0.1], [0.12, -0.24], [0, -0.33]];
  const o = smooth([...half, ...half.slice(1, -1).reverse().map(([u, v]): Pt2 => [-u, v])].concat([[0, 0.3]]), 3);
  const at = ([u, v]: Pt2, k: number, d: number): V3 => [u * w * k, v * h * k, d];
  q.curve(() => { for (let i = 0; i + 1 < o.length; i++) for (const [a, b, d, e] of [[0.001, 0.5, 0.17, 0.155], [0.5, 0.82, 0.155, 0.1], [0.82, 1, 0.1, 0.02]]) { const f = Math.min(1, w); q.quad(m, at(o[i], b, e * f), at(o[i], a, d * f), at(o[i + 1], a, d * f), at(o[i + 1], b, e * f)); } });
  const t = Math.min(w, h) * 0.12;
  for (const s of [-1, 1]) {
    const line = (l: Pt2[], n: number, d: number): void => strip(q, m, smooth(l.map(([u, v]): Pt2 => [s * u * w, v * h]), 3), Array((l.length - 1) * 3 + 1).fill(0).map((_, i) => n * (1 - i * 0.03)), 0, d);
    line([[0.04, -0.4], [0.2, -0.3], [0.32, -0.12], [0.35, 0.06], [0.33, 0.2]], t, t);
    strip(q, m, spiral(s * 0.36 * w, 0.31 * h, t * 1.35, s > 0 ? 0.5 : 0, -s * 1.5, 15), Array(16).fill(t * 0.8), 0, t * 1.3);
    strip(q, m, spiral(s * 0.14 * w, -0.41 * h, t * 1.1, s > 0 ? 0.5 : 0, s * 1.4, 13), Array(14).fill(t * 0.7), 0, t * 1.1);
    strip(q, m, spiral(s * 0.38 * w, -0.1 * h, t * 0.8, s > 0 ? 0.5 : 0, s * 1.2, 11), Array(12).fill(t * 0.55), 0, t);
    leaf(q, m, [s * 0.3 * w, -0.18 * h], [s * 0.46 * w, -0.36 * h], 0.42, 0.01, t * 0.7, s * 0.15, true);
    leaf(q, m, [s * 0.34 * w, 0.2 * h], [s * 0.5 * w, 0.05 * h], 0.42, 0.01, t * 0.7, -s * 0.15, true);
  }
  palmette(q, m, 0, 0.3 * h, 0.02, 0.4 * w, 0.2 * h, t, 7);
  leaf(q, m, [0, -0.34 * h], [0, -0.5 * h], 0.5, 0.02, t, 0, true);
});

/** block with a pecked face: raised edge, front in small uneven facets */
export function pecked(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number, seed = 0): void {
  const e = Math.min(0.035, (y1 - y0) * 0.12);
  const n = Math.max(2, Math.round((x1 - x0) / 0.4));
  const t = 0.93 + 0.12 * hash(x0 * 3.7 + seed, y0 * 5.1);
  const at = (i: number, j: number): V3 => {
    const edge = i === 0 || i === n || j === 0 || j === 2;
    const jig = (k: number): number => hash(i * 7.3 + k + seed + x0, j * 3.1 + y0 * 2.7) - 0.5;
    return [x0 + e + ((x1 - x0 - 2 * e) * i) / n + (edge ? 0 : jig(1) * 0.12), y0 + e + ((y1 - y0 - 2 * e) * j) / 2 + (edge ? 0 : jig(2) * 0.08), z + d + (edge ? 0 : 0.05 * (hash(i + seed, j + x0 * 9 + y0) - 0.42))]; // to both sides of the face, else the row reads as a crooked ridge
  };
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) p.quad(m, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), t);
  const o: V3[] = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
  const f = [at(0, 0), at(n, 0), at(n, 2), at(0, 2)];
  for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; p.quad(m, o[i], o[k], f[k], f[i], t * [0.8, 0.95, 1.05, 0.95][i]); }
}

/** calls `draw` for every block of a wall in courses; stretches are cut at the openings, joints shift from course to course */
export function coursed(x0: number, x1: number, y0: number, y1: number, h: number, len: number, holes: Win[], draw: (a: number, b: number, y0: number, y1: number, row: number, i: number) => void): void {
  const rows = Math.max(1, Math.round((y1 - y0) / h));
  const s = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    const [lo, hi] = [y0 + r * s, y0 + (r + 1) * s];
    let runs: Pt2[] = [[x0, x1]];
    for (const o of holes) if (hi > o.lo + 0.03 && lo < o.hi - 0.03) runs = runs.flatMap(([a, b]): Pt2[] => [[a, Math.min(b, o.x - o.w / 2)], [Math.max(a, o.x + o.w / 2), b]]).filter(([a, b]) => b - a > 0.12);
    for (const [a, b] of runs) {
      const n = Math.max(1, Math.round((b - a) / len));
      const cut = [a, ...Array.from({ length: n - 1 + (r % 2 && n > 1 ? 1 : 0) }, (_, i) => a + ((b - a) * (i + (r % 2 && n > 1 ? 0.5 : 1))) / n), b];
      for (let i = 0; i + 1 < cut.length; i++) draw(cut[i], cut[i + 1], lo, hi, r, i);
    }
  }
}

/** plain red brickwork: deep joints between the courses, single bricks burnt lighter or darker */
export function bricks(p: Part, m: Mat, joint: Mat, x0: number, x1: number, y0: number, y1: number, z: number, holes: Win[] = []): void {
  const h = 0.077;
  for (let r = Math.floor(y0 / h); r * h < y1; r++) {
    const y = r * h;
    if (y < y0 + 0.01 || y > y1 - 0.02) continue;
    let runs: Pt2[] = [[x0, x1]];
    for (const o of holes) if (y > o.lo && y < o.hi) runs = runs.flatMap(([a, b]): Pt2[] => [[a, Math.min(b, o.x - o.w / 2)], [Math.max(a, o.x + o.w / 2), b]]).filter(([a, b]) => b - a > 0.05);
    for (const [a, b] of runs) {
      p.detail(0.017, () => p.flat(joint, a, b, y - 0.006, y + 0.006, z + 0.004));
      p.detail(0.07, () => { for (let i = 0; i < (b - a) / 0.8; i++) { const x = a + hash(i + a * 3, r) * (b - a - 0.25); if (b - a > 0.3) p.flat(m, x, x + 0.24, y + 0.009, y + h - 0.009, z + 0.003, 0.72 + 0.55 * hash(r * 1.7, i + b)); } });
    }
  }
}

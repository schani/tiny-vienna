import earcut from 'earcut';
import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import { getRelief, groundHeight } from '../../terrain';
import canalInfo from '../donaukanal.json';
import { AFLOAT, DECK, ENTRY, FLOATS, FLOOR, HALL } from '../donaukanal/afloat';
import canalPlan from '../donaukanal/plan.json';
import pondInfo from '../stadtpark-teich.json';
import { EDGE, islandRows } from '../stadtpark-teich/ground';
import pondPlan from '../stadtpark-teich/plan.json';
import wienInfo from '../wienfluss.json';
import { BACK, ground, levels, mend, POOL, SILL, UNDER, unwanted } from '../wienfluss/ground';
import wienPlan from '../wienfluss/plan.json';
import { liftOf, type Lift } from './height';
import { deckAt, flat2, flat3, moved, plan, slices, turned, waterAt, within, type Plan } from './plan';

/**
 * Height of the ground below the streets: quays, stairs, lawns, bridges and water of the three waters, as their models draw it. Made from
 * the same plan data and with the same triangles and lift, but without anything of the drawing. Each is sorted at the first call
 * near it, and again when the relief has changed; the triangles of a place are made at the first question about it.
 */
export type BedKind = 'quay' | 'stairs' | 'lawn' | 'bank' | 'island' | 'bridge' | 'water' | 'wall';
export interface BedLevel {
  /** in the app: the level street lies at 0.2 + groundHeight */
  y: number;
  /** wall: the top of a wall or parapet, nothing to walk on */
  kind: BedKind;
}
const KINDS: BedKind[] = ['quay', 'stairs', 'lawn', 'bank', 'island', 'bridge', 'water', 'wall'];
const [QUAY, STAIRS, LAWN, BANK, ISLAND, BRIDGE, WATER, WALL] = KINDS.map((_, i) => i);
/** the opening itself, not a surface */
const CUT = 99;
/** how much higher than the feet a surface may lie that is still stepped on */
const STEP = 0.6;
/** so far below the street somebody is on a quay, which goes on under the road bridges */
const BELOW = 1.5;
const CELL = 3;

/** height over the plan at a point, for what is bent */
type Bent = (x: number, z: number) => number;

const boxOf = (r: V3[]): number[] => {
  const [x, z] = [r.map((q) => q[0]), r.map((q) => q[2])];
  return [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)];
};
/** middle, box, lowest and first corner of a coded ring, k numbers a corner, beginning at number `from` */
function measure(v: number[], k: number, right?: (x: number, z: number, y: number) => number, from = 0) {
  let x = 0, z = 0, y = 0, sx = 0, sz = 0, sy = 0, low = Infinity;
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  let at = [0, 0, 0];
  const n = (v.length - from) / k;
  for (let i = from; i < v.length; i += k) {
    x += v[i];
    z += v[i + 1];
    if (k === 3) y += v[i + 2];
    const h = right ? right(x / 100, z / 100, y / 100) : y / 100;
    if (i === from) at = [x / 100, z / 100, h];
    sx += x;
    sz += z;
    sy += h;
    if (h < low) low = h;
    if (x < x0) x0 = x;
    if (z < z0) z0 = z;
    if (x > x1) x1 = x;
    if (z > z1) z1 = z;
  }
  return { n, x: sx / n / 100, z: sz / n / 100, y: sy / n, low, at, box: [x0 / 100, z0 / 100, x1 / 100, z1 / 100] };
}

/** whether one side of the triangle has the whole square outside; x, z: middle of the square, h: half its side */
function apart(ax: number, az: number, bx: number, bz: number, cx: number, cz: number, x: number, z: number, h: number): boolean {
  const turn = (bx - ax) * (cz - az) - (cx - ax) * (bz - az) > 0 ? 1 : -1;
  const out = (ox: number, oz: number, u: number, v: number) => (u * (z - oz) - v * (x - ox)) * turn < -(Math.abs(u) + Math.abs(v)) * h;
  return out(ax, az, bx - ax, bz - az) || out(bx, bz, cx - bx, cz - bz) || out(cx, cz, ax - cx, az - cz);
}

/** one piece of ground: its triangles are made when somebody comes near */
interface Piece {
  kind: number;
  /** x0, z0, x1, z1 */
  box: number[];
  make: () => V3[];
  /** its triangles by the wide squares they may touch */
  tris?: Map<number, V3[]>;
  bent?: Bent;
}
/** squares of CELL that share one list of pieces */
const WIDE = 8;
/** numbers for each triangle: origin, two rows that give the shares of the second and third corner, then its height over the square: c0 + c1 u + c2 v + c3 uv,
 * and 1 if that is the height of the plan, to be lifted yet */
const ROW = 11;
interface Square {
  kind: number[];
  at: Float64Array;
}
const NONE: Square = { kind: [], at: new Float64Array(0) };

/** triangles seen from above, found by squares that are filled at the first visit */
class Field {
  private readonly pieces: Piece[] = [];
  private box = [Infinity, Infinity, -Infinity, -Infinity];
  private nx = 0;
  private nz = 0;
  private wide = 0;
  private near: Piece[][] = [];
  private squares: Array<Square | undefined> = [];

  constructor(private readonly lift: Lift, private readonly water: Bent) {}

  piece(kind: number, box: number[], make: () => V3[], bent?: Bent): void {
    this.pieces.push({ kind, box, make, bent });
  }
  /** rings cut into triangles as sloped() in banks.ts does */
  area(kind: number, rings: V3[][], bent?: Bent): void {
    this.rings(kind, boxOf(rings[0]), () => rings, bent);
  }
  private rings(kind: number, box: number[], of: () => V3[][], bent?: Bent): void {
    this.piece(kind, box, () => {
      const rings = of();
      const all = rings.flat();
      const starts: number[] = [];
      let n = rings[0].length;
      for (const h of rings.slice(1)) {
        starts.push(n);
        n += h.length;
      }
      return earcut(all.flatMap(([x, , z]) => [x, z]), starts).map((i) => all[i]);
    }, bent);
  }
  flat(kind: number, rings: Pt2[][], y: number, bent?: Bent): void {
    this.area(kind, rings.map((r) => r.map(([x, z]): V3 => [x, y, z])), bent);
  }
  /** surveyed ground, stairs, walls and water */
  survey(p: Plan, kindOf: (floor: number, x: number, z: number, y: number) => number, skip: (x: number, z: number, kind: string, low?: number) => boolean, right: (x: number, z: number, y: number) => number = (_, __, y) => y): void {
    // most of it is never asked for: only what it is and where it lies is read here
    for (const [kind, ...rings] of p.floors) {
      const m = measure(rings[0], 3, right);
      if (!skip(m.x, m.z, 'f', m.low)) this.rings(kindOf(kind, m.at[0], m.at[1], m.n > 60 ? m.at[2] : m.y), m.box, () => rings.map((r) => flat3(r).map(([x, y, z]): V3 => [x, right(x, z, y), z])));
    }
    for (const rings of p.cap) this.area(QUAY, rings.map(flat3));
    for (const s of p.steps) {
      const y = s[0] / 100;
      const m = measure(s, 2, undefined, 1);
      if (!skip(m.x, m.z, 't', y)) this.rings(STAIRS, m.box, () => [flat2(s.slice(1)).map(([x, z]): V3 => [x, y, z])]);
    }
    for (const [kind, , ring] of p.walls) {
      const m = measure(ring, 3);
      if (!skip(m.at[0], m.at[1], kind)) this.rings(WALL, m.box, () => [flat3(ring)]);
    }
    for (const w of p.water) this.flat(WATER, w.map(flat2), 0, this.water);
  }

  /** the field reaches as far as its cuts */
  seal(): this {
    const b = this.box;
    for (const { kind, box } of this.pieces) if (kind === CUT) [b[0], b[1], b[2], b[3]] = [Math.min(b[0], box[0]), Math.min(b[1], box[1]), Math.max(b[2], box[2]), Math.max(b[3], box[3])];
    [this.nx, this.nz] = [Math.ceil((b[2] - b[0]) / CELL) + 1, Math.ceil((b[3] - b[1]) / CELL) + 1];
    this.squares = new Array(this.nx * this.nz).fill(undefined);
    this.wide = Math.ceil(this.nx / WIDE);
    const deep = Math.ceil(this.nz / WIDE);
    this.near = Array.from({ length: this.wide * deep }, () => []);
    const W = CELL * WIDE;
    for (const p of this.pieces) {
      const [i0, j0] = [Math.max(0, Math.floor((p.box[0] - b[0]) / W)), Math.max(0, Math.floor((p.box[1] - b[1]) / W))];
      const [i1, j1] = [Math.min(this.wide - 1, Math.floor((p.box[2] - b[0]) / W)), Math.min(deep - 1, Math.floor((p.box[3] - b[1]) / W))];
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) this.near[j * this.wide + i].push(p);
    }
    return this;
  }

  private sorted(t: V3[]): Map<number, V3[]> {
    const m = new Map<number, V3[]>();
    const [W, [x, z]] = [CELL * WIDE, this.box];
    for (let k = 0; k < t.length; k += 3) {
      const [a, b, c] = [t[k], t[k + 1], t[k + 2]];
      const i1 = Math.floor((Math.max(a[0], b[0], c[0]) - x) / W), j1 = Math.floor((Math.max(a[2], b[2], c[2]) - z) / W);
      for (let j = Math.floor((Math.min(a[2], b[2], c[2]) - z) / W); j <= j1; j++) for (let i = Math.floor((Math.min(a[0], b[0], c[0]) - x) / W); i <= i1; i++) {
        if (apart(a[0], a[2], b[0], b[2], c[0], c[2], x + (i + 0.5) * W, z + (j + 0.5) * W, W / 2)) continue;
        const key = j * this.wide + i;
        const l = m.get(key);
        if (l) l.push(a, b, c);
        else m.set(key, [a, b, c]);
      }
    }
    return m;
  }
  private fill(i: number, j: number): Square {
    const [x0, z0] = [this.box[0] + i * CELL, this.box[1] + j * CELL];
    const [x1, z1] = [x0 + CELL, z0 + CELL];
    const kinds: number[] = [];
    const at: number[] = [];
    const wide = Math.floor(j / WIDE) * this.wide + Math.floor(i / WIDE);
    for (const p of this.near[wide]) {
      if (p.box[0] > x1 || p.box[2] < x0 || p.box[1] > z1 || p.box[3] < z0) continue;
      const t = (p.tris ??= this.sorted(p.make())).get(wide);
      if (!t) continue;
      let bend: number[] | undefined;
      for (let k = 0; k < t.length; k += 3) {
        const ax = t[k][0], az = t[k][2], bx = t[k + 1][0], bz = t[k + 1][2], cx = t[k + 2][0], cz = t[k + 2][2];
        if (Math.min(ax, bx, cx) > x1 || Math.max(ax, bx, cx) < x0 || Math.min(az, bz, cz) > z1 || Math.max(az, bz, cz) < z0) continue;
        const [e, f, g, h] = [bx - ax, bz - az, cx - ax, cz - az];
        const area = e * h - g * f;
        if (Math.abs(area) < 1e-6) continue;
        if (apart(ax, az, bx, bz, cx, cz, x0 + CELL / 2, z0 + CELL / 2, CELL / 2)) continue;
        const d = 1 / area;
        const [s0, s1, r0, r1] = [h * d, -g * d, -f * d, e * d];
        kinds.push(p.kind);
        at.push(ax, az, s0, s1, r0, r1);
        if (p.kind === CUT) {
          at.push(0, 0, 0, 0, 0);
        } else if (p.bent) {
          if (!bend) {
            const [a, b, c, q] = [p.bent(x0, z0), p.bent(x1, z0), p.bent(x0, z1), p.bent(x1, z1)];
            bend = [a, b - a, c - a, q - b - c + a];
          }
          at.push(...bend, 1);
        } else {
          const [h0, h1, h2] = [t[k][1], t[k + 1][1], t[k + 2][1]];
          const [ya, yb, yc] = [h0 + this.lift(ax, h0, az), h1 + this.lift(bx, h1, bz), h2 + this.lift(cx, h2, cz)];
          const [gx, gz] = [s0 * (yb - ya) + r0 * (yc - ya), s1 * (yb - ya) + r1 * (yc - ya)];
          at.push(ya + (x0 - ax) * gx + (z0 - az) * gz, gx * CELL, gz * CELL, 0, 0);
        }
      }
    }
    return kinds.length ? { kind: kinds, at: new Float64Array(at) } : NONE;
  }

  /** what lies at the last point asked for */
  inside = false;
  found = -1;
  height = 0;
  /** the highest surface up to `most`, or failing that the lowest */
  look(x: number, z: number, most: number): boolean {
    this.inside = false;
    this.found = -1;
    const u = (x - this.box[0]) / CELL;
    const v = (z - this.box[1]) / CELL;
    const i = Math.floor(u);
    const j = Math.floor(v);
    if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) return false;
    const { kind, at } = (this.squares[j * this.nx + i] ??= this.fill(i, j));
    for (let t = 0, o = 0; t < kind.length; t++, o += ROW) {
      const dx = x - at[o];
      const dz = z - at[o + 1];
      const s = dx * at[o + 2] + dz * at[o + 3];
      if (s < -1e-9 || s > 1 + 1e-9) continue;
      const r = dx * at[o + 4] + dz * at[o + 5];
      if (r < -1e-9 || s + r > 1 + 1e-9) continue;
      if (kind[t] === CUT) {
        this.inside = true;
        continue;
      }
      let y = at[o + 6] + (u - i) * at[o + 7] + (v - j) * (at[o + 8] + (u - i) * at[o + 9]);
      if (at[o + 10]) y += this.lift(x, y, z);
      if (this.found < 0 || (y <= most ? y > this.height || this.height > most : y < this.height)) {
        this.found = kind[t];
        this.height = y;
      }
    }
    return this.inside;
  }
}

const cutsOf = (f: Field, info: { cuts: number[][][] }) => info.cuts.forEach((r) => f.flat(CUT, [r as Pt2[]], 0));

function canal(): Field {
  const p = plan(canalPlan);
  const [lift, water] = [liftOf(p.axis, p.edge), waterAt(p)];
  const f = new Field(lift, water);
  cutsOf(f, canalInfo);
  f.survey(p, (k) => (k === 2 ? LAWN : QUAY), (x, z, kind) => kind === 'f' && AFLOAT.some((r) => within(x, z, r)));
  f.flat(QUAY, [DECK], FLOOR);
  f.flat(QUAY, [ENTRY], FLOOR);
  f.flat(QUAY, [HALL], -6.08);
  for (const { at: [a, b], decks, ways } of FLOATS) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, v, y] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l, water(...a)];
    const spot = (x: number, h: number, z: number): V3 => [a[0] + x * u - z * v, y + h, a[1] + x * v + z * u];
    for (const [x0, x1, z0, z1, h] of decks) f.area(QUAY, [[spot(x0, h, z0), spot(x1, h, z0), spot(x1, h, z1), spot(x0, h, z1)]]);
    for (const [x, z0, z1, h0, h1, w] of ways) f.area(BRIDGE, [[spot(x - w / 2, h0, z0), spot(x + w / 2, h0, z0), spot(x + w / 2, h1, z1), spot(x - w / 2, h1, z1)]]);
  }
  return f.seal();
}

function wien(): Field {
  const p = plan(wienPlan);
  const [lift, water] = [liftOf(p.axis, p.edge), waterAt(p)];
  const f = new Field(lift, water);
  cutsOf(f, wienInfo);
  // the bed of concrete lies a little above the water, the promenades a storey
  f.survey(p, (k, x, z, y) => (y - water(x, z) < 1.6 ? BANK : k === 2 ? LAWN : QUAY), unwanted, mend);
  f.piece(QUAY, boxOf(UNDER.map(([x, z]): V3 => [x, 0, z])), () => {
    const t: V3[] = [];
    ground(levels(p), (a, b, c, d) => t.push(a, b, c, a, c, d));
    return t;
  });
  f.flat(WATER, [[SILL[0], ...BACK, SILL[1]]], POOL);
  for (const d of p.decks) {
    const y = deckAt(d);
    if (d.id === '5574434' || d.id === '5566781') for (const [, , ring] of d.parts) for (const r of slices(flat2(ring), d, 5)) f.area(BRIDGE, [r.map(([x, z]): V3 => [x, y(x, z), z])]);
    // drawn narrower than surveyed: planks and the beams beside them, level across
    else if (d.id === '5566767') {
      const at = (x: number, t: number): Pt2 => [d.o[0] + x * d.u[0] - t * d.u[1], d.o[1] + x * d.u[1] + t * d.u[0]];
      f.flat(BRIDGE, [[at(-20.3, -1.75), at(20.3, -1.75), at(20.3, 1.75), at(-20.3, 1.75)]], 0, (x, z) => y(...at((x - d.o[0]) * d.u[0] + (z - d.o[1]) * d.u[1], 0)));
    }
    // track bed of the U4
    else if (d.id === '5717448') {
      const at = (x: number, t: number): Pt2 => [d.o[0] + x * d.u[0] - t * d.u[1], d.o[1] + x * d.u[1] + t * d.u[0]];
      f.flat(BRIDGE, [[at(-5.1, -8.56), at(4.1, -23.97), at(4.1, 37.8), at(-5.1, 53.72)]], -5.55);
    }
  }
  return f.seal();
}

function pond(): Field {
  const p = pondPlan as unknown as Pick<Plan, 'axis' | 'edge' | 'level'> & { ring: Pt2[]; island: Pt2[]; decks: Pt2[][] };
  const water = waterAt(p);
  const f = new Field(liftOf(p.axis, p.edge, 0.2), water);
  cutsOf(f, pondInfo);
  f.flat(WATER, [p.ring, p.island], 0, water);
  const out = moved(p.ring, (turned(p.ring) > 0 ? -1 : 1) * (EDGE + 0.12));
  const shore: V3[] = [];
  p.ring.forEach((a, i) => {
    const j = (i + 1) % p.ring.length;
    const at = ([x, z]: Pt2, y: number): V3 => [x, y, z];
    const [k, l] = [at(a, water(...a) + 0.07), at(p.ring[j], water(...p.ring[j]) + 0.07)];
    shore.push(k, l, at(out[j], 0.2), k, at(out[j], 0.2), at(out[i], 0.2));
  });
  f.piece(BANK, boxOf(shore), () => shore);
  const { rows } = islandRows(p.island, p.level[0]);
  const rise: V3[] = [];
  for (let j = 0; j < 3; j++) p.island.forEach((_, i) => {
    const k = (i + 1) % p.island.length;
    rise.push(rows[j][i], rows[j][k], rows[j + 1][k], rows[j][i], rows[j + 1][k], rows[j + 1][i]);
  });
  f.piece(ISLAND, boxOf(rise), () => rise);
  f.area(ISLAND, [rows[3]]);
  for (const r of p.decks) f.flat(BRIDGE, [r], 0, () => 0.26);
  return f.seal();
}

const FIELDS = [
  { info: canalInfo, make: canal },
  { info: wienInfo, make: wien },
  { info: pondInfo, make: pond },
].map(({ info, make }) => {
  const [xs, zs] = [0, 1].map((k) => info.cuts.flatMap((r: number[][]) => r.map((q) => q[k])));
  return { box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], make, field: undefined as Field | undefined };
});
let built: Float32Array | null | undefined;
/** ways to look past the hair cracks between the pieces of the survey */
const NEAR = [0.12, 0.3, 0.6].flatMap((r) => Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r]));

/**
 * What the models of the Donaukanal, the Wien and the pond draw at (x, z), undefined outside their `cuts`. The highest surface, so a bridge before
 * what lies below it; with `from`, the height of somebody's feet, the highest that is at most a step above them, and for somebody down
 * on a quay also the way below the road bridges, which lie outside the cuts.
 */
export function bedLevel(x: number, z: number, from?: number): BedLevel | undefined {
  const { heights } = getRelief();
  if (built !== heights) {
    built = heights;
    for (const f of FIELDS) f.field = undefined;
  }
  const most = from === undefined ? Infinity : from + STEP;
  for (const w of FIELDS) {
    const b = w.box;
    if (x < b[0] || z < b[1] || x > b[2] || z > b[3]) continue;
    const f = (w.field ??= w.make());
    if (!f.look(x, z, most)) {
      if (from === undefined || f.found < 0 || f.height > most || from > 0.2 - BELOW + groundHeight(x, z)) continue;
      return { y: f.height, kind: KINDS[f.found] };
    }
    if (f.found < 0) for (const [u, v] of NEAR) {
      f.look(x + u, z + v, most);
      if (f.found >= 0) break;
    }
    return f.found < 0 ? { y: 0.2 + groundHeight(x, z), kind: 'quay' } : { y: f.height, kind: KINDS[f.found] };
  }
  return undefined;
}

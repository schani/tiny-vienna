import type { AreaRecord, Pt2, RoadRecord } from '../types';
import { gardenPath, gardenWay, walkStroke } from './gardenPaths';
import { belowAt } from './below';
import { HUTS } from './christmas/sites';
import { LANDMARK_FILES } from './heroes';
import { BLOCK, type WalkGrid } from './life/grid';
import { terraceLevel } from './terrace';
import { groundHeight } from './terrain';

/** Where grass grows in the city, and how high its ground lies: asked for squares near the viewer only. */

/** a surface of the survey: type, material, height, angle, rings x, z, x, z, … the later ones holes */
export type Surveyed = [string, string, number, number, ...number[][]];
export interface LawnSite { lawns: Surveyed[]; parks: AreaRecord[]; plazas: AreaRecord[]; roads: RoadRecord[] }

const enum Kind { Lawn, Park, Over, Path, Cut }
interface Piece { kind: Kind; y: number; rings: number[][]; box: number[]; key?: string }
/** side of the squares of the index, and how far beyond its box a piece is entered */
const CELL = 8, REACH = 0.4;
/** a tuft's own width */
const WIDE = 0.26;
const key = (i: number, j: number) => (i + 4096) * 8192 + j + 4096;

function inside(x: number, z: number, r: number[]): boolean {
  let c = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
    if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c;
  return c;
}
const holds = (p: Piece, x: number, z: number) => x > p.box[0] && z > p.box[1] && x < p.box[2] && z < p.box[3] && inside(x, z, p.rings[0]) && !p.rings.some((h, i) => i > 0 && inside(x, z, h));
const boxOf = (r: number[]): number[] => {
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < r.length; i += 2) {
    b[0] = Math.min(b[0], r[i]); b[1] = Math.min(b[1], r[i + 1]);
    b[2] = Math.max(b[2], r[i]); b[3] = Math.max(b[3], r[i + 1]);
  }
  return b;
};
/** The joined paths can span a whole park. Clip them once per row so a tuft
 * only tests a few dozen edges. The new seams lie beyond the square's reach. */
function clipped(ring: number[], z: number, keepAbove: boolean) {
  const out: number[] = [];
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const a = ring[j + 1], b = ring[i + 1];
    if ((a > z) !== (b > z)) out.push(ring[j] + (ring[i] - ring[j]) * (z - a) / (b - a), z);
    if ((b > z) === keepAbove) out.push(ring[i], b);
  }
  return out;
}

/** metres from a point to a line a–b */
const beside = (x: number, z: number, [ax, az, bx, bz]: number[]): number => {
  const [dx, dz] = [bx - ax, bz - az], t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
};

/** what grows at a place: height of its foot, 0..1 of its full width where a path is near, never mown beside trunks, walls and fences */
export interface Sod { y: number; room: number; tall: boolean }

export class Lawns {
  private readonly cells = new Map<number, Piece[]>();
  private readonly huts = Object.values(HUTS).flat();
  /** the stalls of the Christmas markets stand */
  advent = false;

  constructor(site: LawnSite, private readonly grid: WalkGrid) {
    const flat = (r: Pt2[]) => r.flat();
    for (const [, m, y, , ...rings] of site.lawns) this.enter({ kind: gardenPath(m, y) ? Kind.Path : Kind.Lawn, y, rings, box: boxOf(rings[0]) });
    // as ground.ts lays them
    for (const p of site.parks) if (!this.surveyed(p.outer)) this.enter({ kind: Kind.Park, y: p.kind === 'grass' ? 0.16 : 0.1, rings: [flat(p.outer)], box: [] });
    for (const p of site.plazas) this.enter({ kind: Kind.Over, y: 0, rings: [flat(p.outer)], box: [] });
    for (const road of site.roads) {
      if (gardenWay(road)) continue;
      const { pts, width, kind } = road;
      if (kind === 'footway' || kind === 'path' || kind === 'pedestrian') {
        walkStroke(pts, width, (r) => this.enter({ kind: Kind.Over, y: 0, rings: [r], box: [] }));
        continue;
      }
      for (let i = 1; i < pts.length; i++) {
        const [[ax, az], [bx, bz]] = [pts[i - 1], pts[i]], l = Math.hypot(bx - ax, bz - az) || 1, w = Math.max(width, 2.8) / 2;
        const [u, v] = [((bx - ax) / l) * w, ((bz - az) / l) * w];
        this.enter({ kind: Kind.Over, y: 0, rings: [[ax - u + v, az - v - u, bx + u + v, bz + v - u, bx + u - v, bz + v + u, ax - u - v, az - v + u]], box: [] });
      }
    }
    for (const [key, { cuts }] of LANDMARK_FILES) for (const c of cuts ?? []) this.enter({ kind: Kind.Cut, y: 0, rings: [flat(c as Pt2[])], box: [], key });
    // round platform of stone in the Burggarten
    this.enter({ kind: Kind.Over, y: 0, rings: [Array.from({ length: 24 }, (_, i) => [-273.8 + 3 * Math.cos((i * Math.PI) / 12), 258 + 3 * Math.sin((i * Math.PI) / 12)]).flat()], box: [] });
  }
  /** is all of it paved or laid with lawn by the survey? as ground.ts, by its middle parts and not its outline */
  private surveyed(ring: Pt2[]): boolean {
    const r = ring.flat(), [x0, z0, x1, z1] = boxOf(r), [w, d] = [x1 - x0, z1 - z0], n = Math.max(6, Math.ceil(Math.max(w, d) / 2));
    for (let i = 0.5; i < n; i++) for (let j = 0.5; j < n; j++) {
      const [x, z] = [x0 + (w * i) / n, z0 + (d * j) / n];
      if (inside(x, z, r) && !this.grid.surfAt(x, z)) return false;
    }
    return true;
  }
  private enter(p: Piece): void {
    if (!p.rings[0] || p.rings[0].length < 6) return;
    p.box = boxOf(p.rings[0]);
    const [i0, j0, i1, j1] = [p.box[0] - REACH, p.box[1] - REACH, p.box[2] + REACH, p.box[3] + REACH].map((v) => Math.floor(v / CELL));
    for (let j = j0; j <= j1; j++) {
      const row = p.kind === Kind.Path ? { ...p, rings: p.rings.map((r) => clipped(clipped(r, j * CELL - 1, true), (j + 1) * CELL + 1, false)) } : p;
      for (let i = i0; i <= i1; i++) {
        // paving counts only where a lawn is; so lawns come first
        if (p.kind === Kind.Over && !this.cells.has(key(i, j))) continue;
        const l = this.cells.get(key(i, j));
        if (l) l.push(row);
        else this.cells.set(key(i, j), [row]);
      }
    }
  }

  /** what grows within a square of `size` metres, which must not reach over a multiple of 8 m; null where nothing does */
  square(x0: number, z0: number, size: number): ((x: number, z: number) => Sod | null) | null {
    const pieces = this.cells.get(key(Math.floor((x0 + size / 2) / CELL), Math.floor((z0 + size / 2) / CELL)));
    if (!pieces) return null;
    const [x1, z1] = [x0 + size, z0 + size];
    const here = pieces.filter(({ box: b }) => b[0] < x1 + REACH && b[1] < z1 + REACH && b[2] > x0 - REACH && b[3] > z0 - REACH);
    if (!here.some((p) => p.kind !== Kind.Over)) return null;
    // borders that run through the square; without any it is the same all over
    const borders: number[][] = [];
    for (const { rings } of here) for (const r of rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      if (Math.min(r[i], r[j]) > x1 + REACH || Math.max(r[i], r[j]) < x0 - REACH || Math.min(r[i + 1], r[j + 1]) > z1 + REACH || Math.max(r[i + 1], r[j + 1]) < z0 - REACH) continue;
      borders.push([r[j], r[j + 1], r[i], r[i + 1]]);
    }
    const what = (x: number, z: number): Piece | null => {
      let best: Piece | null = null;
      for (const p of here) {
        if (best && best.kind !== Kind.Park && p.kind === Kind.Park) continue;
        if (!holds(p, x, z)) continue;
        if (p.kind === Kind.Cut || p.kind === Kind.Path) return p;
        // a surveyed lawn lies over all the rest, squares and streets over the plain parks
        if (!best || p.kind === Kind.Lawn || (p.kind === Kind.Over && best.kind === Kind.Park)) best = p;
      }
      return best;
    };
    const same = borders.length ? undefined : what(x0 + size / 2, z0 + size / 2);
    if (same === null || same?.kind === Kind.Over || same?.kind === Kind.Path) return null;
    return (x, z) => {
      const p = same ?? what(x, z);
      if (!p || p.kind === Kind.Over) return null;
      if (p.kind === Kind.Cut) return this.low(p.key!, x, z);
      const { grid } = this;
      // other paving of the survey, arcades and yards
      if (p.kind === Kind.Park) {
        const h = grid.heightAt(Math.max(0, grid.index(x, z)));
        // The half-metre walking raster is too coarse along the gravel edge.
        if (h !== 13 && (h || grid.surfAt(x, z))) return null;
      }
      if (terraceLevel(x, z) !== null || belowAt(x, z)) return null;
      const tall = !grid.free(x, z, BLOCK) && !this.hut(x, z);
      if (tall && !this.open(x, z)) return null;
      let room = 1;
      for (const b of borders) room = Math.min(room, beside(x, z, b) / WIDE);
      // A few clipped tufts root in loose gravel within a hand's breadth of the sod.
      if (p.kind === Kind.Path) {
        if (room > 0.39 || tall || Math.sin(x * 39 + z * 17) < 0.22) return null;
        return { y: p.y + groundHeight(x, z), room: 0.55 - room * 0.6, tall: false };
      }
      // a seam between two lawns is no border
      if (room < 1 && [[WIDE, 0], [-WIDE, 0], [0, WIDE], [0, -WIDE]].every(([u, v]) => { const q = what(x + u, z + v); return q && q.kind < Kind.Over; })) room = 1;
      return { y: p.y + groundHeight(x, z), room: 0.23 + 0.77 * room, tall };
    };
  }
  /** on the edge of what stands in the way: at the foot of a trunk, a wall, a fence */
  private open(x: number, z: number): boolean {
    return [[0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]].some(([u, v]) => this.grid.free(x + u, z + v, BLOCK));
  }
  /** kept clear all year for a stall */
  private hut(x: number, z: number): boolean {
    return !this.advent && this.huts.some(([u, v, , w, d]) => Math.hypot(x - u, z - v) < Math.hypot(w, d) / 2 + 0.7);
  }
  /** lawns that lie off the level of the streets */
  private low(key: string, x: number, z: number): Sod | null {
    // its meadow has blades of its own
    if (key === 'schottentor') return null;
    const pond = key === 'stadtpark-teich';
    const green = (u: number, v: number) => {
      const at = belowAt(u, v);
      return at && (at.kind === 'lawn' || (pond && (at.kind === 'island' || (at.kind === 'bank' && v > 58)))) ? at : null;
    };
    const at = green(x, z);
    if (!at) return null;
    const room = [[WIDE, 0], [-WIDE, 0], [0, WIDE], [0, -WIDE]].every(([u, v]) => green(x + u, z + v)) ? 1 : 0.5;
    return { y: at.y, room, tall: !this.grid.free(x, z, BLOCK) && this.open(x, z) };
  }
}

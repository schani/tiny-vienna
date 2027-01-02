import { masonry, ashlarCuts } from '../masonry';
import { offset } from '../rings';
import { handCorner, fitHands } from '../clockHands';
import * as THREE from 'three';
import { Greens } from '../greens';
import { Growing } from '../growing';
import { free } from '../../render/free';
import earcut from 'earcut';
import type { CityData, Pt2 } from '../../types';
import { rock } from '../wallStone';
import { tagMesh } from '../cutaway';
import { plainGlass, UNMAPPED, windowAddresses } from '../windowAddress';
import { mark } from '../../render/shading';
import { roomMaterial, roomOf, type DisplayTile } from '../shopRooms';
import { laidByHand, ROOF_SPAN, seamTexture, tileTexture } from '../roofSheets';
import { ownGlow } from '../shopfronts';

/**
 * Building parts for the landmarks of the inner streets.
 * A colour is '#rrggbb', optionally with a surface in front of it: 'plaster#…' painted render, 'glass#…' dark pane, 'warm#…' pane lit in the evening,
 * 'sky#…' mirror glass, 'clear#…' glass to look through, 'hall#…' walls of a lit room behind it, 'dom#…' curtain glass with local reflections, 'domwarm#…' the same, lit in the evening, 'metal#…', 'glow#…' lettering, 'lamp#…' white light boxes that are kept clean, 'bush#…' the triangle of a shrub, see greens.ts, and the textured ones, see TEXTURES.
 */
export type V3 = [number, number, number];
export type Mat = string;

export interface Win {
  /** middle, width, sill and top */
  x: number;
  w: number;
  lo: number;
  hi: number;
  /** round top; `hi` is the crown */
  arch?: boolean;
}

const hash = (a: number, b: number) => {
  const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return k - Math.floor(k);
};

let pieces = 0;
/** sides a full circle of radius r needs to look round close up */
export const sides = (r: number): number => Math.max(6, Math.min(40, Math.ceil(Math.PI / Math.acos(1 - Math.min(0.5, 0.008 / Math.max(0.012, r))))));

/** how light the top of a stone is in the joint below the next */
export const JOINT = 0.42;

/**
 * Numbers one after the other, outside of the memory for JavaScript: the page and all workers share 4 GB of that, and a plain list leaves
 * its old self behind there whenever it grows.
 */
class Row {
  private view: Float32Array | null = null;
  length: number;
  constructor(public all: Float32Array, public size: number) {
    this.length = all.length;
  }
  static of(v: ArrayLike<number>, size: number): Row {
    return new Row(Float32Array.from(v), size);
  }
  /** makes room for so many more, and says where they go */
  room(n: number): number {
    const at = this.length;
    this.length += n;
    if (this.length > this.all.length) {
      const old = this.all;
      this.all = new Float32Array(Math.max(this.length, old.length * 2, 8 * this.size));
      this.all.set(old);
      free(old);
    }
    this.view = null;
    return at;
  }
  one(v: number): void {
    const at = this.room(1);
    this.all[at] = v;
  }
  get(): Float32Array {
    return (this.view ??= this.all.subarray(0, this.length));
  }
  release(): void {
    free(this.all);
    this.all = NOTHING;
    this.length = 0;
    this.view = null;
  }
}
const NOTHING = new Float32Array(0);

let drawingFront: string | undefined;
export function frontPart<T>(wall: string, draw: () => T) {
  const previous = drawingFront;
  drawingFront = wall;
  try { return draw(); } finally { drawingFront = previous; }
}

export class Part {
  private places = new Row(NOTHING, 9);
  private lights = new Row(NOTHING, 1);
  private softs = new Row(NOTHING, 1);
  private slims = new Row(NOTHING, 1);
  tint: Mat[] = [];
  /** the lists may be read and changed in place; they are of the length they had when they were asked for */
  get pos(): Float32Array { return this.places.get(); }
  set pos(v: ArrayLike<number>) { this.places.release(); this.places = Row.of(v, 9); }
  get light(): Float32Array { return this.lights.get(); }
  set light(v: ArrayLike<number>) { this.lights.release(); this.lights = Row.of(v, 1); }
  /** number of the curved piece a triangle belongs to, 0 for flat ones, negative for a roof face shaded as one plane */
  get soft(): Float32Array { return this.softs.get(); }
  set soft(v: ArrayLike<number>) { this.softs.release(); this.softs = Row.of(v, 1); }
  /** width in metres of the detail a triangle belongs to; from afar it is left out */
  get slim(): Float32Array { return this.slims.get(); }
  set slim(v: ArrayLike<number>) { this.slims.release(); this.slims = Row.of(v, 1); }
  free(): void {
    this.places.release();
    this.lights.release();
    this.softs.release();
    this.slims.release();
    this.tint.length = 0;
    this.levels.length = 0;
    this.rooms.length = 0;
    this.wares.length = 0;
  }
  /** UV pairs for each triangle, for the room behind a pane or the deflection of cloth */
  rooms: Array<number[] | undefined> = [];
  /** what the shop behind a pane of `shop` is like, by triangle; see shopRooms.ts */
  wares: Array<ReturnType<typeof roomOf> | undefined> = [];
  private bent = 0;
  private width = 0;
  // -1 original detail, 0 ordinary clustering, 1 fixed surface, 2 coarse
  // replacement, 3 visible in both and locked through thinning. The fourth byte of the normal
  // carries them through placement and the terrain lift to the worker.
  private level = 0;
  private readonly front = drawingFront;
  readonly levels: number[] = [];
  version(level: -1 | 1 | 2 | 3, draw: () => void) {
    const old = this.level;
    this.level = old || level;
    try { draw(); } finally { this.level = old; }
  }

  /** Preserve the dye when the caller supplied a bare colour or a fascia finish. */
  canvas(m: Mat): Mat {
    return 'cloth' + m.slice(m.indexOf('#'));
  }
  tri(m: Mat, a: V3, b: V3, c: V3, light = 1) {
    const { places } = this, at = places.room(9), { all } = places;
    all[at] = a[0];
    all[at + 1] = a[1];
    all[at + 2] = a[2];
    all[at + 3] = b[0];
    all[at + 4] = b[1];
    all[at + 5] = b[2];
    all[at + 6] = c[0];
    all[at + 7] = c[1];
    all[at + 8] = c[2];
    if (this.level) this.levels[this.tint.length] = this.level;
    this.tint.push(m);
    this.lights.one(light);
    this.softs.one(this.bent);
    this.slims.one(this.width);
  }
  /** the last triangle is made from triangle i of p: same curve, detail and, unless `cut`, room */
  like(p: Part, i: number, cut = false) {
    const n = this.tint.length - 1;
    if (p.levels[i]) this.levels[n] = p.levels[i];
    this.softs.all[n] = p.softs.all[i];
    this.slims.all[n] = p.slims.all[i];
    if (p.rooms[i] && !cut) this.rooms[n] = p.rooms[i];
    if (p.wares[i]) this.wares[n] = p.wares[i];
  }
  /** what is drawn within is one curved piece with soft shading */
  curve(draw: () => void) {
    const old = this.bent;
    this.bent = old || ++pieces;
    draw();
    this.bent = old;
  }
  /** what is drawn within is detail w metres wide */
  detail(w: number, draw: () => void) {
    const old = this.width;
    this.width = old || w;
    draw();
    this.width = old;
  }
  quad(m: Mat, a: V3, b: V3, c: V3, d: V3, light = 1) {
    this.tri(m, a, b, c, light);
    this.tri(m, a, c, d, light);
  }
  /** Local coordinates edge to edge. Each pair of UV units encodes a bend
   * in radians and a stable pane number. The low digits of the second
   * number locate the pane between floor and ceiling (up to three rows). */
  curtain(m: Mat, w: number, y0: number, y1: number, z: number, seed: number, angle = 0, light = 1, row = 0, rows = 1) {
    const u = 2 * Math.round(angle / 0.025), v = 2 * (9 * seed + 3 * (rows - 1) + row);
    this.rooms[this.tint.length] = [u, v, u + 1, v, u + 1, v + 1];
    this.rooms[this.tint.length + 1] = [u, v, u + 1, v + 1, u, v + 1];
    this.flat(m, 0, w, y0, y1, z, light);
  }
  /** upright rectangle facing +z */
  flat(m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, light = 1) {
    if (x1 - x0 < 1e-4 || y1 - y0 < 1e-4) return;
    const old = this.level;
    if (this.front && !old && !this.width && Math.max(x1 - x0, y1 - y0) > .8 && Math.min(x1 - x0, y1 - y0) > .1) this.level = 1;
    this.quad(m, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], light);
    this.level = old;
  }
  box(m: Mat, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, back = false, light = 1, up?: number) {
    const [w, h, d] = [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)];
    const girth = w + h + d - Math.max(w, h, d) - Math.min(w, h, d);
    // Seen down the street, the return can be wider than the post.
    const post = this.front && !this.level && h > 1.9 && Math.min(w, d) >= .04 - 1e-5 &&
      (Math.max(w, d) >= .1 - 1e-5 ? !this.width || back : back && Math.min(w, d) >= .055);
    this.detail(girth < 0.17 ? girth : 0, () => {
      const old = this.level;
      const face = this.front && !old && ((Math.max(w, h) >= .8 && Math.min(w, h) >= .11 && (d <= .38 || w > 1.5 || h > 2)) ||
        (h >= 1.5 && w >= .055 && w <= .45 && d <= 1 && !this.width));
      if (face || post) this.level = 1;
      this.quad(m, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], light);
      this.level = face && d < .17 && !back ? -1 : old;
      // a shallow ledge has the wall at its back and sees half the sky, and dust lies on it: `up`, how light its top is, less still in a joint
      this.quad(m, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], light * (up ?? (d < 0.12 ? 0.72 : 1)));
      if (back || d > 0.03) {
        if (post) this.level = 1;
        this.quad(m, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], light);
        this.quad(m, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], light);
      }
      if (post) this.level = old;
      // Shallow applied trim normally sits against a solid backing.
      if (back || d > 0.12) this.quad(m, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], light);
      if (post || (face && w >= 1)) this.level = 1;
      if (back) this.quad(m, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], light);
      this.level = old;
    });
  }
  /** Simple outline in x,y. Orient the sides and cap together, even on a mirrored ornament. */
  prism(m: Mat, o: Pt2[], z0: number, z1: number, back = false) {
    // area() is positive looking down on x,z, negative facing x,y.
    if (o.length < 3) return;
    if (area(o) > 0) o = [...o].reverse();
    // Keep the fast fan when every diagonal stays inside the outline.
    const [x, y] = o[0];
    let fan = true;
    for (let i = 1; i + 1 < o.length; i++) {
      const a = o[i], b = o[i + 1];
      if ((a[0]-x)*(b[1]-y) - (a[1]-y)*(b[0]-x) < -1e-9) { fan = false; break; }
    }
    const face = (a: Pt2, b: Pt2, c: Pt2) => {
      this.tri(m, [...a, z1], [...b, z1], [...c, z1]);
      if (back) this.tri(m, [...c, z0], [...b, z0], [...a, z0]);
    };
    if (fan) {
      for (let i = 1; i + 1 < o.length; i++) face(o[0], o[i], o[i + 1]);
    } else {
      const t = earcut(o.flat());
      for (let i = 0; i < t.length; i += 3) face(o[t[i]], o[t[i+1]], o[t[i+2]]);
    }
    o.forEach((p, i) => {
      const q = o[(i + 1) % o.length];
      this.quad(m, [...p, z1], [...p, z0], [...q, z0], [...q, z1]);
    });
  }
  /** A connected ribbon with eight spans per semicircle. */
  ring(m: Mat, cx: number, cy: number, r0: number, r1: number, z: number, a0 = 0, a1 = Math.PI, back = z) {
    const steps = Math.max(3, Math.round(8 * Math.abs(a1 - a0) / Math.PI));
    const at = (r: number, i: number): V3 => {
      const a = a0 + (a1 - a0) * i / steps;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a), z];
    };
    for (let i = 0; i < steps; i++) {
      const a = at(r0, i), b = at(r1, i), c = at(r1, i + 1), d = at(r0, i + 1);
      this.quad(m, a, b, c, d);
      // A deep barrel also forms the silhouette of a roof or a passage.
      if (z - back > .38) {
        this.quad(m, b, [b[0], b[1], back], [c[0], c[1], back], c);
        this.quad(m, d, [d[0], d[1], back], [a[0], a[1], back], a);
      }
    }
  }
  /** part of a flat ring around (cx, cy), angles from the right, counter-clockwise */
  arc(m: Mat, cx: number, cy: number, r0: number, r1: number, z0: number, z1: number, a0 = 0, a1 = Math.PI, n = 8, back = false) {
    const at = (r: number, a: number): Pt2 => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    n = Math.max(n, Math.ceil((Math.abs(a1 - a0) / (2 * Math.PI)) * sides(r1)));
    const w = r0 > 0.01 ? r1 - r0 : r1 * 2;
    const old = this.level;
    const ring = this.front && !old && !this.width && r0 >= .18 && r1 - r0 >= .07 && Math.abs(a1 - a0) >= Math.PI / 3;
    if (ring) {
      this.version(2, () => this.ring(m, cx, cy, r0, r1, z1, a0, a1, z0));
      this.level = -1;
    }
    this.detail(w < 0.17 ? w : 0, () => this.curve(() => {
      for (let i = 0; i < n; i++) {
        const s = a0 + ((a1 - a0) * i) / n;
        const e = a0 + ((a1 - a0) * (i + 1)) / n;
        const [p, q, u, v] = [at(r0, s), at(r1, s), at(r1, e), at(r0, e)];
        if (r0 > 0.01) this.quad(m, [...p, z1], [...q, z1], [...u, z1], [...v, z1]);
        else this.tri(m, [...p, z1], [...q, z1], [...u, z1]);
        if (back) {
          if (r0 > 0.01) this.quad(m, [...v, z0], [...u, z0], [...q, z0], [...p, z0]);
          else this.tri(m, [...u, z0], [...q, z0], [...p, z0]);
        }
        if (z1 - z0 < 0.02) continue;
        this.quad(m, [...q, z1], [...q, z0], [...u, z0], [...u, z1]);
        if (r0 > 0.01) this.quad(m, [...v, z1], [...v, z0], [...p, z0], [...p, z1]);
      }
    }));
    this.level = old;
  }
  /** surface of revolution, [radius, height] from the bottom up */
  lathe(m: Mat, profile: Pt2[], x: number, z: number, seg = 10, a0 = 0, a1 = Math.PI * 2) {
    const R = Math.max(...profile.map((q) => q[0]));
    // few sides on something large or on a lantern are meant: it is a prism
    const angular = (seg < 9 && R > 0.7) || m.startsWith('glow');
    if (!angular) seg = Math.max(seg, Math.ceil((Math.abs(a1 - a0) / (2 * Math.PI)) * sides(R)));
    const turn = () => this.turned(m, profile, x, z, seg, a0, a1);
    this.detail(R < 0.085 ? R * 2 : 0, () => (angular ? turn() : this.curve(turn)));
  }
  private turned(m: Mat, profile: Pt2[], x: number, z: number, seg: number, a0: number, a1: number) {
    const q = (r: number, y: number, k: number): V3 => {
      const a = a0 + ((a1 - a0) * k) / seg;
      return [x + Math.sin(a) * r, y, z + Math.cos(a) * r];
    };
    for (let j = 0; j + 1 < profile.length; j++) {
      const [r0, y0] = profile[j];
      const [r1, y1] = profile[j + 1];
      for (let i = 0; i < seg; i++) {
        if (r0 > 0) this.tri(m, q(r0, y0, i), q(r0, y0, i + 1), q(r1, y1, i + 1));
        if (r1 > 0) this.tri(m, q(r0, y0, i), q(r1, y1, i + 1), q(r1, y1, i));
      }
    }
  }
  ball(m: Mat, c: V3, r: V3 | number, seg = 8) {
    const [a, b, d] = typeof r === 'number' ? [r, r, r] : r;
    seg = Math.max(seg, sides(Math.max(a, d)));
    const rows = Math.max(4, Math.min(seg >> 1, sides(b) >> 1));
    const girth = 2 * (a + b + d - Math.max(a, b, d) - Math.min(a, b, d));
    const q = (i: number, j: number): V3 => {
      const v = (j / rows) * Math.PI;
      const u = (i / seg) * 2 * Math.PI;
      return [c[0] + Math.sin(v) * Math.sin(u) * a, c[1] - Math.cos(v) * b, c[2] + Math.sin(v) * Math.cos(u) * d];
    };
    this.detail(girth < 0.17 ? girth : 0, () => this.curve(() => {
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < seg; i++) {
          if (j > 0) this.tri(m, q(i, j), q(i + 1, j), q(i + 1, j + 1));
          if (j < rows - 1) this.tri(m, q(i, j), q(i + 1, j + 1), q(i, j + 1));
        }
    }));
  }
  limb(m: Mat, a: V3, b: V3, r0: number, r1: number, seg = 6) {
    const A = new THREE.Vector3(...a);
    const D = new THREE.Vector3(...b).sub(A);
    const X = new THREE.Vector3(0, 0, 1).cross(D);
    if (X.lengthSq() < 1e-6) X.set(1, 0, 0);
    X.normalize();
    const Y = D.clone().normalize().cross(X);
    const R = Math.max(r0, r1);
    if (R > 0.03) seg = Math.max(seg, sides(R));
    const q = (t: number, r: number, i: number): V3 => {
      const [c, s] = [Math.cos((i / seg) * 2 * Math.PI) * r, Math.sin((i / seg) * 2 * Math.PI) * r];
      return [A.x + D.x * t + X.x * c + Y.x * s, A.y + D.y * t + X.y * c + Y.y * s, A.z + D.z * t + X.z * c + Y.z * s];
    };
    this.detail(R < 0.085 ? R * 2 : 0, () => this.curve(() => {
      for (let i = 0; i < seg; i++) {
        this.quad(m, q(0, r0, i), q(0, r0, i + 1), q(1, r1, i + 1), q(1, r1, i));
        if (R < 0.03) continue;
        this.tri(m, q(0, 0, 0), q(0, r0, i + 1), q(0, r0, i));
        this.tri(m, q(1, 0, 0), q(1, r1, i), q(1, r1, i + 1));
      }
    }));
  }

  // ------------------------------------------------------------ walls and windows

  /** wall at z with openings and their reveals back to z - depth */
  wall(m: Mat, x0: number, x1: number, y0: number, y1: number, wins: Win[] = [], z = 0, depth = 0.28) {
    const list = wins.filter((w) => w.hi > y0 && w.lo < y1).sort((a, b) => a.x - b.x);
    // openings one above the other: the wall is built in courses, each with one row of them
    const over = list.flatMap((a, i) => list.slice(i + 1).flatMap((b) => { const [u, v] = a.lo < b.lo ? [a, b] : [b, a]; return Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 0.01 && u.hi < v.lo + 0.001 ? [[u.hi, v.lo]] : []; }));
    for (const [a, b] of over) {
      const cut = [(a + b) / 2, a, b, ...list.flatMap((w) => [w.lo, w.hi])].find((y) => y >= a && y <= b && y > y0 && y < y1 && list.every((w) => w.hi <= y || w.lo >= y));
      if (cut === undefined) {
        // no course goes through: a tall opening stands beside them, so the wall is parted between the two first
        const side = list.flatMap((w) => [w.x - w.w / 2, w.x + w.w / 2]).find((x) => x > x0 + 0.001 && x < x1 - 0.001 && list.some((w) => w.x < x) && list.some((w) => w.x > x) && list.every((w) => w.x + w.w / 2 <= x + 0.0001 || w.x - w.w / 2 >= x - 0.0001));
        if (side === undefined) continue;
        this.wall(m, x0, side, y0, y1, wins.filter((w) => w.x < side), z, depth);
        this.wall(m, side, x1, y0, y1, wins.filter((w) => w.x > side), z, depth);
        return;
      }
      this.wall(m, x0, x1, y0, cut, wins.filter((w) => w.hi <= cut), z, depth);
      this.wall(m, x0, x1, cut, y1, wins.filter((w) => w.lo >= cut), z, depth);
      return;
    }
    // Across a row of matching openings two continuous courses replace
    // the little panels above and below each separate window.
    if (this.front && !depth && this.level === 2 && list.length > 1 &&
        list.every(w => !w.arch && w.lo === list[0].lo && w.hi === list[0].hi)) {
      const { lo, hi } = list[0];
      this.flat(m, x0, x1, y0, lo, z);
      this.flat(m, x0, x1, hi, y1, z);
      let edge = x0;
      for (const w of list) {
        this.flat(m, edge, w.x - w.w / 2, lo, hi, z);
        edge = w.x + w.w / 2;
      }
      this.flat(m, edge, x1, lo, hi, z);
      return;
    }
    const old = this.level;
    if (this.front && list.length && !old) this.level = 1;
    let x = x0;
    const back = z - depth;
    for (const o of list) {
      const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
      this.flat(m, x, l, y0, y1, z);
      const lo = Math.max(y0, o.lo);
      this.flat(m, l, r, y0, lo, z);
      const top = o.arch ? o.hi - o.w / 2 : o.hi;
      if (!depth && !o.arch) {
        this.flat(m, l, r, o.hi, y1, z);
        x = r;
        continue;
      }
      this.quad(m, [l, lo, z], [l, lo, back], [l, top, back], [l, top, z], 0.8);
      this.quad(m, [r, lo, back], [r, lo, z], [r, top, z], [r, top, back], 0.8);
      if (o.lo > y0) this.quad(m, [l, lo, z], [r, lo, z], [r, lo, back], [l, lo, back]);
      if (o.arch) {
        const n = Math.max(8, sides(o.w / 2) >> 1);
        const at = (i: number): Pt2 => [o.x - Math.cos((Math.PI * i) / n) * (o.w / 2), top + Math.sin((Math.PI * i) / n) * (o.w / 2)];
        for (let i = 0; i < n; i++) {
          let [p, q] = [at(i), at(i + 1)];
          // an arch that reaches into the strip of wall above this one is cut off at the seam
          if (p[1] >= y1 && q[1] >= y1) continue;
          const seam = (a: Pt2, b: Pt2): Pt2 => [a[0] + ((b[0] - a[0]) * (y1 - a[1])) / (b[1] - a[1]), y1];
          if (p[1] > y1) p = seam(q, p);
          if (q[1] > y1) q = seam(p, q);
          this.quad(m, [...p, z], [...q, z], [q[0], y1, z], [p[0], y1, z]);
        }
        this.curve(() => {
          for (let i = 0; i < n; i++) {
            const [p, q] = [at(i), at(i + 1)];
            this.quad(m, [...p, back], [...q, back], [...q, z], [...p, z], 0.72);
          }
        });
      } else {
        this.flat(m, l, r, o.hi, y1, z);
        if (o.hi < y1) this.quad(m, [l, o.hi, back], [r, o.hi, back], [r, o.hi, z], [l, o.hi, z], 0.72);
      }
      x = r;
    }
    this.flat(m, x, x1, y0, y1, z);
    this.level = old;
  }
  /** one light of glass with a room behind it; `sill` and `head` bound the whole window */
  /**
   * A double window as Viennese houses have it: the fixed frame, the casements in it a little further back, a broad rail where they meet
   * and one under the fanlight. Frame and casement together show 7 to 9 cm on each side, the rail `meet` 12 to 13 cm in houses since 1840 and
   * 10 cm in older ones (photographs of ten houses from Schönlaterngasse to Kärntner Ring); most have white curtains.
   * The frame lies up to 9 cm before the glass, which is at z.
   */
  casement(o: Win, z: number, frame: Mat, cols = 2, rows = 0, glass = '#3a4a54', meet = 0.125) {
    const { x, w, lo, hi } = o, [l, r] = [x - w / 2, x + w / 2], top = o.arch ? hi - w / 2 : hi;
    const slight = Math.min(1, w / 1.1), [out, sash] = [0.034 * slight, 0.046 * slight];
    meet *= slight;
    this.pane(o, z, frame, 0, 0, 0, glass, CURTAINED[Math.floor(hash(x * 1.7 + hi, lo + z * 3) * CURTAINED.length)]);
    const [f, g] = [z + 0.09, z + 0.05], side = out + sash;
    // each part goes when it is about to become narrower than a pixel, or it would flicker: first what lies round the glass, then the rails
    this.detail(0.1, () => {
      for (const s of [-1, 1]) {
        const [a, b, c] = [x + (s * w) / 2, x + s * (w / 2 - out), x + s * (w / 2 - side)];
        this.flat(frame, Math.min(a, b), Math.max(a, b), lo, top, f);
        this.flat(frame, Math.min(b, c), Math.max(b, c), lo, top, g);
        this.quad(frame, ...((s < 0 ? [[b, lo, f], [b, lo, g], [b, top, g], [b, top, f]] : [[b, lo, g], [b, lo, f], [b, top, f], [b, top, g]]) as [V3, V3, V3, V3]), 0.8);
      }
      if (o.arch) {
        this.arc(frame, x, top, w / 2 - out, w / 2, z, f);
        this.arc(frame, x, top, w / 2 - side, w / 2 - out, z, g);
      } else {
        this.flat(frame, l + out, r - out, hi - out, hi, f);
        this.flat(frame, l + side, r - side, hi - side, hi - out, g);
      }
      // the lower rail throws the water off
      this.box(frame, l + out, r - out, lo, lo + side, z, g + 0.02);
      for (let i = 1; i < rows; i++) { const y = lo + ((top - lo) * i) / rows; this.flat(frame, l + side, r - side, y - 0.025, y + 0.025, g); }
    });
    this.detail(this.front ? 0.1 : 0.16, () => {
      const fan = o.arch ? top : rows ? 0 : lo + (hi - lo) * (0.62 + 0.08 * hash(w, hi - lo)), end = hi - side;
      if (fan) this.box(frame, l + out, r - out, fan - meet / 2, fan + meet / 2, z, f);
      for (let i = 1; i < cols; i++) {
        const c = l + (w * i) / cols;
        this.box(frame, c - meet / 2, c + meet / 2, lo + side, fan ? fan - meet / 2 : end, z, g + 0.025);
        if (fan) this.box(frame, c - meet * 0.3, c + meet * 0.3, fan + meet / 2, o.arch ? top + Math.sqrt(Math.max(0, (w / 2 - side) ** 2 - (c - x) ** 2)) : end, z, g);
      }
    });
  }
  /**
   * Shop window or glazed shop door with a furnished room behind it: the glass and the rooms of shopfronts.ts, two triangles a sheet.
   * The room needs no space, so the pane may lie right before a wall. `frame`: colour of the narrow frame along each sheet.
   * `unit`: from and to of the whole shop, so that all its panes look into one room; `floor`: height of its floor; `arch`: rise of a round top.
   */
  shop(kind: Exclude<DisplayTile, 'vacant'>, x0: number, x1: number, y0: number, y1: number, z: number, o: { frame?: Mat; unit?: Pt2; model?: number; seed?: number; door?: boolean; empty?: boolean; floor?: number; arch?: number } = {}) {
    const [from, to] = o.unit ?? [x0, x1], w = x1 - x0, h = y1 - y0, m = `shop${(o.frame ?? '#2b2420').replace(/^[^#]*/, '')}`;
    const unit = { from, model: o.model, width: to - from, seed: o.seed ?? hash(from * 1.7 + to * 5.3, h + z * 3) }, rise = Math.min(o.arch ?? 0, w / 2, h);
    const n = rise ? 1 : o.door ? (w > 1.5 ? 2 : 1) : Math.max(1, Math.round(w / 2.4));
    for (let k = 0; k < n; k++) {
      const a = x0 + (w * k) / n, b = x0 + (w * (k + 1)) / n, ware = roomOf(kind, b - a, h, a - from, y0 - (o.floor ?? 0), unit, [x0 - from, x1 - from], !!o.door, o.empty);
      const put = (...c: Pt2[]) => { const i = this.tint.length; this.tri(m, [...c[0], z], [...c[1], z], [...c[2], z]); this.wares[i] = ware; this.rooms[i] = c.flatMap(([x, y]) => [(x - a) / (b - a), (y - y0) / h]); };
      const top = y1 - rise;
      if (top > y0) { put([a, y0], [b, y0], [b, top]); put([a, y0], [b, top], [a, top]); }
      if (!rise) continue;
      const c = (a + b) / 2, r = (w * w) / 8 / rise + rise / 2, half = Math.asin(Math.min(1, w / 2 / r)), steps = Math.max(8, sides(r) >> 1);
      const at = (i: number): Pt2 => { const t = half - (2 * half * i) / steps; return [c + Math.sin(t) * r, y1 - r + Math.cos(t) * r]; };
      for (let i = 0; i < steps; i++) put([c, top], at(i), at(i + 1));
    }
  }
  /** marks of rain on a wall, from y1 down to y0: a run from the end of a sill, or a veil under a ledge; see G_STAIN */
  stain(x0: number, x1: number, y0: number, y1: number, z: number, run: boolean) {
    const n = this.tint.length, luck = Math.floor(hash(x0 * 5.3 + y1, x1 - y0) * 255).toString(16).padStart(2, '0');
    this.detail(0.16, () => this.flat(`stain#${run ? 'ff' : '00'}${luck}00`, x0, x1, y0, y1, z));
    if (this.tint.length === n) return;
    this.rooms[n] = [0, 1, 1, 1, 1, 0];
    this.rooms[n + 1] = [0, 1, 1, 0, 0, 0];
  }
  private glazed(m: Mat, l: number, r: number, y0: number, y1: number, z: number, room: number, sill: number, head: number, x0 = l, x1 = r) {
    const [u, v] = [room % 8, room >> 3];
    const at = (x: number, y: number): [number, number] => [(u + 0.02 + (0.96 * (x - x0)) / (x1 - x0)) / 8, ROOMS * (1 - (v + 0.98 - (0.96 * (y - sill)) / (head - sill)) / 2) + 1 - ROOMS];
    const n = this.tint.length;
    this.flat(m, l, r, y0, y1, z);
    if (this.tint.length === n) return;
    const [a, b, c, d] = [at(l, y0), at(r, y0), at(r, y1), at(l, y1)];
    this.rooms[n] = [...a, ...b, ...c];
    this.rooms[n + 1] = [...a, ...c, ...d];
  }
  /** Glazing at the back of an entrance hall. Store the direction toward
   * the real pendant in the pane basis, before placement in the street. */
  vestibule(o: Win, z: number, frame: Mat, rows: number, pendant?: V3) {
    const first = this.tint.length;
    this.pane(o, z, frame, 2, rows, 0.07, '#27302f');
    const pos = this.pos;
    for (let i = first; i < this.tint.length; i++) {
      if (!this.tint[i].startsWith('warm#') && !this.tint[i].startsWith('glass#')) continue;
      this.tint[i] = 'vestibule#27302f';
      const uv = this.rooms[i]!;
      for (let j = 0; j < 3; j++) {
        const p = 9*i + 3*j;
        uv[2*j] = pendant ? (pendant[0] - pos[p]) / (pendant[2] - z) : 50;
        uv[2*j+1] = pendant ? (pendant[1] - pos[p+1]) / (pendant[2] - z) : 50;
      }
    }
    // A short return, three treads and an amber light beyond the stair.
    const x = o.x, r = o.w / 2, lo = o.lo;
    this.flat('#242a2a', x-r, x+r, lo, o.hi, z-0.68);
    for (const s of [-1, 1]) {
      const u = x + s*r;
      this.box('#484440', u-0.035, u+0.035, lo, o.arch ? o.hi-r : o.hi, z-0.68, z-0.055);
    }
    for (let i = 0; i < 3; i++) {
      const a = z - 0.025 - i*0.21;
      this.box(i === 1 ? '#615d55' : '#757066', x-r, x+r, lo, lo+0.16*(i+1), a-0.21, a);
    }
    // The wall lamp sits well behind the glass, with a hood and a rail
    // rising beside the steps. Keep all of it within the reveal.
    const y = lo + Math.min(1.62, (o.hi-lo)*0.55);
    this.box('hall#816039', x+r*0.45, x+r*0.62, y, y+0.22, z-0.68, z-0.59);
    this.box('metal#4f4943', x+r*0.39, x+r*0.68, y+0.22, y+0.25, z-0.68, z-0.55);
    this.limb('metal#81725f', [x-r+0.1,lo+1.02,z-0.08], [x-r+0.1,lo+1.43,z-0.68], 0.028, 0.028, 6);
    for (const i of [0,2]) {
      const a = z-0.08-i*0.25;
      this.box('metal#524d44', x-r+0.085, x-r+0.115, lo+0.16*(i+1), lo+1.02+i*0.17, a-0.015, a+0.015);
    }
  }

  /** glass with frame bars; `cols` x `rows` lights, or a casement with a transom when rows is 0 */
  pane(o: Win, z: number, frame: Mat, cols = 2, rows = 0, bar = 0.09, glass = '#3a4a54', room = Math.floor(hash(o.x * 1.7 + o.hi, o.lo + z * 3) * 16)) {
    const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
    const top = o.arch ? o.hi - o.w / 2 : o.hi;
    const pick = hash(o.x * 3.1 + o.lo, o.w + z);
    const m = `${pick < 0.55 ? 'warm' : 'glass'}${glass}`;
    this.glazed(m, l, r, o.lo, top, z, room, o.lo, o.hi);
    const f = z + 0.045;
    if (o.arch) {
      // A free fanlight can extend below the nominal sill. Its whole
      // arc must remain within the same UV tile, even after copying.
      const sill = Math.min(o.lo, top);
      const n = Math.max(8, sides(o.w / 2) >> 1);
      const at = (i: number): V3 => [o.x + Math.cos((Math.PI * i) / n) * o.w * 0.5, top + Math.sin((Math.PI * i) / n) * o.w * 0.5, z];
      const uv = ([x, y]: V3) => [((room % 8) + 0.02 + (0.96 * (x - l)) / o.w) / 8, ROOMS * (1 - ((room >> 3) + 0.98 - (0.96 * (y - sill)) / (o.hi - sill)) / 2) + 1 - ROOMS];
      for (let i = 0; i < n; i++) {
        const c: V3[] = [[o.x, top, z], at(i), at(i + 1)];
        this.rooms[this.tint.length] = c.flatMap(uv);
        this.tri(m, c[0], c[1], c[2]);
      }
    }
    if (!bar) return;
    /** bar with its upper face */
    const level = (y: number, w: number, x0 = l, x1 = r) => {
      this.flat(frame, x0, x1, y - w / 2, y + w / 2, f);
      this.quad(frame, [x0, y + w / 2, f], [x1, y + w / 2, f], [x1, y + w / 2, z], [x0, y + w / 2, z]);
    };
    const upright = (x: number, w: number, y0: number, y1: number) => {
      this.flat(frame, x - w / 2, x + w / 2, y0, y1, f);
      this.quad(frame, [x + w / 2, y0, f], [x + w / 2, y0, z], [x + w / 2, y1, z], [x + w / 2, y1, f], 0.9);
      this.quad(frame, [x - w / 2, y0, z], [x - w / 2, y0, f], [x - w / 2, y1, f], [x - w / 2, y1, z], 0.9);
    };
    const [a, b] = [o.lo + bar, top - (o.arch ? 0 : bar)];
    this.detail(this.front ? Math.min(bar, 0.1) : bar, () => {
      if (o.arch) {
        this.arc(frame, o.x, top, o.w / 2 - bar, o.w / 2, z, f);
        level(top, bar);
        this.flat(frame, o.x - bar / 2, o.x + bar / 2, top, o.hi, f);
      } else this.flat(frame, l, r, o.hi - bar, o.hi, f);
      this.flat(frame, l, l + bar, o.lo, top, f);
      this.flat(frame, r - bar, r, o.lo, top, f);
      level(o.lo + bar / 2, bar);
      for (let i = 1; i < cols; i++) upright(l + (o.w * i) / cols, bar, a, b);
      if (rows) for (let i = 1; i < rows; i++) level(o.lo + ((top - o.lo) * i) / rows, bar);
      else if (!o.arch) level(o.lo + (o.hi - o.lo) * 0.68, bar * 1.15);
      // cover strip where the two casements meet
      if (cols === 2 && bar > 0.07) this.box(frame, o.x - bar * 0.2, o.x + bar * 0.2, a, rows || o.arch ? b : o.lo + (o.hi - o.lo) * 0.68 - bar * 0.55, f, f + 0.025);
    });
  }
  /** moulded frame round an opening, with sill */
  surround(m: Mat, o: Win, z: number, w = 0.2, d = 0.1, sill = 0.16) {
    const top = o.arch ? o.hi - o.w / 2 : o.hi;
    // flat inner band, raised outer one
    const [i, f] = [w * 0.62, d * 0.55];
    for (const s of [-1, 1]) {
      const [a, b, c] = [o.x + (s * o.w) / 2, o.x + s * (o.w / 2 + i), o.x + s * (o.w / 2 + w)];
      this.flat(m, Math.min(a, b), Math.max(a, b), o.lo, top, z + f);
      this.box(m, Math.min(b, c), Math.max(b, c), o.lo, top, z, z + d);
    }
    if (o.arch) {
      this.arc(m, o.x, top, o.w / 2, o.w / 2 + i, z + f - 0.01, z + f);
      this.arc(m, o.x, top, o.w / 2 + i, o.w / 2 + w, z, z + d);
    } else {
      this.flat(m, o.x - o.w / 2 - i, o.x + o.w / 2 + i, o.hi, o.hi + i, z + f);
      this.box(m, o.x - o.w / 2 - w, o.x + o.w / 2 + w, o.hi + i, o.hi + w, z, z + d);
    }
    if (sill) this.box(m, o.x - o.w / 2 - w - 0.06, o.x + o.w / 2 + w + 0.06, o.lo - sill, o.lo, z, z + d + 0.1);
  }
  /** hood over an opening: 0 straight, 1 triangular, 2 segmental; b is its underside, hw half its width */
  hood(m: Mat, x: number, hw: number, b: number, z: number, kind: 0 | 1 | 2, d = 0.42, rise = hw * 0.42) {
    this.box(m, x - hw, x + hw, b, b + 0.1, z, z + d * 0.7);
    this.box(m, x - hw - 0.06, x + hw + 0.06, b + 0.1, b + 0.22, z, z + d);
    if (!kind) return;
    const y = b + 0.22;
    if (kind === 1) {
      this.prism(m, [[x - hw + 0.1, y], [x + hw - 0.1, y], [x, y + rise - 0.1]], z, z + d * 0.4);
      for (const s of [-1, 1]) {
        const o: Pt2[] = [[x + s * (hw + 0.06), y], [x + s * (hw + 0.06), y + 0.14], [x, y + rise + 0.14], [x, y + rise]];
        this.prism(m, s > 0 ? o : o.reverse(), z, z + d);
      }
    } else {
      const W = hw + 0.06;
      const R = (W * W + rise * rise) / (2 * rise);
      const a = Math.asin(Math.min(1, W / R));
      this.arc(m, x, y + rise - R, R, R + 0.14, z, z + d, Math.PI / 2 - a, Math.PI / 2 + a, 12);
      const n = 12;
      const o: Pt2[] = Array.from({ length: n + 1 }, (_, i) => {
        const t = Math.PI / 2 - a + (2 * a * i) / n;
        return [x + Math.cos(t) * R, y + rise - R + Math.sin(t) * R];
      });
      this.prism(m, o, z, z + d * 0.4);
    }
  }
  /** horizontal courses with sunk joints; `len` also cuts them into blocks */
  courses(m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number, h: number, wins: Win[] = [], len = 0, gap = 0.07) {
    const rows = Math.max(1, Math.round((y1 - y0) / h));
    const step = (y1 - y0) / rows;
    for (let r = 0; r < rows; r++) {
      const a = y0 + r * step;
      const b = a + step - gap;
      let runs: Pt2[] = [[x0, x1]];
      for (const o of wins) {
        if (b <= o.lo || a >= o.hi) continue;
        let w = o.w / 2;
        const c = o.hi - o.w / 2;
        if (o.arch && a > c) w = Math.sqrt(Math.max(0, w * w - (a - c) ** 2));
        runs = runs.flatMap(([s, e]): Pt2[] => [[s, Math.min(e, o.x - w)], [Math.max(s, o.x + w), e]]).filter(([s, e]) => e - s > 0.05);
      }
      for (const [s, e] of runs) {
        const n = len ? Math.max(1, Math.round((e - s) / len)) : 1;
        const off = len && r % 2 && n > 1 ? (e - s) / n / 2 : 0;
        const cuts = [s, ...Array.from({ length: n - 1 + (off ? 1 : 0) }, (_, i) => s + ((i + (off ? 0 : 1)) * (e - s)) / n + off), e];
        for (let i = 0; i + 1 < cuts.length; i++) {
          const l = cuts[i] + (i ? gap / 2 : 0), rgt = cuts[i + 1] - (i + 2 < cuts.length ? gap / 2 : 0);
          const light = 0.96 + hash(r + y0, cuts[i]) * 0.08;
          this.box(m, l, rgt, a, b, z, z + d, false, light, JOINT);
          // The first projecting course over an arch is visible from below
          // even when the stone projects less than the usual box cutoff.
          if (d > 0 && d <= 0.12 && wins.some(o => o.arch && b >= o.hi - o.w / 2 && a < o.hi + 2 * step && l < o.x + o.w / 2 && rgt > o.x - o.w / 2))
            this.quad(m, [l, a, z], [rgt, a, z], [rgt, a, z + d], [l, a, z + d], light);
        }
      }
    }
  }
  /** row of blocks: dentils, brackets */
  dentils(m: Mat, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, step: number, w = step * 0.5) {
    const n = Math.max(1, Math.round((x1 - x0) / step));
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
      this.box(m, x - w / 2, x + w / 2, y0, y1, z0, z1);
    }
  }
  balustrade(m: Mat, x0: number, x1: number, y0: number, h: number, z: number, step = 0.34, d = 0.26) {
    const n = Math.max(2, Math.round((x1 - x0) / step));
    this.box(m, x0, x1, y0, y0 + h * 0.16, z - d / 2, z + d / 2, true);
    this.box(m, x0, x1, y0 + h * 0.82, y0 + h, z - d / 2 - 0.05, z + d / 2 + 0.05, true);
    const r = Math.min(0.11, step * 0.34);
    for (let i = 0; i < n; i++) this.baluster(m, x0 + ((i + 0.5) * (x1 - x0)) / n, z, y0 + h * 0.16, y0 + h * 0.82, r);
  }
  /** turned vase; its far side is a flat strip */
  baluster(m: Mat, x: number, z: number, y0: number, y1: number, r: number) {
    const h = y1 - y0;
    this.detail(0.16, () => {
      const a = Math.PI * 0.55;
      this.curve(() => this.turned(m, [[r * 0.72, y0], [r * 0.6, y0 + h * 0.1], [r, y0 + h * 0.34], [r * 0.78, y0 + h * 0.55], [r * 0.42, y0 + h * 0.84], [r * 0.72, y1]], x, z, 5, -a, a));
      this.quad(m, [x + r * 0.7, y0, z], [x - r * 0.7, y0, z], [x - r * 0.7, y1, z], [x + r * 0.7, y1, z], 0.8);
    });
  }
  /** Front projection of the actual iron or balusters. Rasterise their
   * union so intersections and the two faces of a bar only count once. */
  screen(m: Mat, x0: number, x1: number, y: number, h: number, z: number, fill?: number) {
    if (!this.front || x1 <= x0 || h <= 0) return;
    if (fill === undefined) {
      const w = Math.min(512, Math.ceil(48 * (x1 - x0))), n = 48;
      const covered = new Uint8Array(w * n), p = this.pos;
      let count = 0;
      for (let i = 0; i < this.tint.length; i++) {
        if (this.tint[i] !== m || this.levels[i] === 2) continue;
        const j = i * 9, dx = w / (x1 - x0), dy = n / h;
        const a = (p[j] - x0) * dx, b = (p[j + 1] - y) * dy;
        const u = (p[j + 3] - p[j]) * dx, v = (p[j + 4] - p[j + 1]) * dy;
        const r = (p[j + 6] - p[j]) * dx, t = (p[j + 7] - p[j + 1]) * dy, det = u*t - v*r;
        if (det <= 0) continue;
        const left = Math.max(0, Math.floor(a + Math.min(0,u,r))), right = Math.min(w, a + Math.max(0,u,r));
        const low = Math.max(0, Math.floor(b + Math.min(0,v,t))), high = Math.min(n, b + Math.max(0,v,t));
        for (let row = low; row < high; row++) for (let col = left; col < right; col++) {
          const at = row * w + col;
          if (covered[at]) continue;
          const x = col + .5 - a, y = row + .5 - b;
          const s = x*t - y*r, q = y*u - x*v;
          if (s >= 0 && q >= 0 && s + q <= det) { covered[at] = 1; count++; }
        }
      }
      fill = count / covered.length;
    }
    const ink = new THREE.Color(m.slice(m.indexOf('#')));
    const wall = new THREE.Color(this.front.slice(this.front.indexOf('#')));
    this.flat('#' + wall.lerp(ink, fill).getHexString(), x0, x1, y, y + h, z);
  }
  /** iron railing in the plane z, seen from both sides */
  railing(m: Mat, x0: number, x1: number, y0: number, h: number, z: number, step = 0.2, bar = 0.04) {
    const strip = (a: number, b: number, c: number, d: number) => this.detail(Math.min(b - a, d - c), () => {
      this.quad(m, [a, c, z], [b, c, z], [b, d, z], [a, d, z]);
      this.quad(m, [b, c, z], [a, c, z], [a, d, z], [b, d, z]);
    });
    const n = Math.max(1, Math.round((x1 - x0) / step));
    if (this.front && !this.level && x1 > x0 && h > .15) {
      const share = n * bar / (x1 - x0);
      const fill = Math.min(1, share + .11 / h * (1 - share));
      this.version(2, () => this.screen(m, x0, x1, y0, h, z, fill));
    }
    this.box(m, x0, x1, y0 + h - 0.06, y0 + h, z - 0.04, z + 0.04, true);
    strip(x0, x1, y0, y0 + 0.05);
    for (let i = 0; i <= n; i++) strip(x0 + ((x1 - x0) * i) / n - bar / 2, x0 + ((x1 - x0) * i) / n + bar / 2, y0, y0 + h);
  }
  /** flat pilaster with base and capital */
  pilaster(m: Mat, x: number, w: number, y0: number, y1: number, z: number, d: number, cap = w * 0.9, capM = m) {
    this.box(m, x - w * 0.58, x + w * 0.58, y0, y0 + w * 0.35, z, z + d + 0.06);
    this.box(m, x - w / 2, x + w / 2, y0 + w * 0.35, y1 - cap, z, z + d);
    this.box(capM, x - w * 0.52, x + w * 0.52, y1 - cap, y1 - cap * 0.45, z, z + d + 0.05);
    this.box(capM, x - w * 0.62, x + w * 0.62, y1 - cap * 0.45, y1 - cap * 0.16, z, z + d + 0.12);
    this.box(m, x - w * 0.68, x + w * 0.68, y1 - cap * 0.16, y1, z, z + d + 0.16);
  }
  column(m: Mat, x: number, z: number, y0: number, y1: number, r: number, seg = 10, cap = r * 2) {
    // torus, hollow, torus; swelling shaft; ring, neck and rounded cushion
    this.lathe(m, [[r * 1.26, y0], [r * 1.36, y0 + r * 0.09], [r * 1.36, y0 + r * 0.24], [r * 1.24, y0 + r * 0.34], [r * 1.12, y0 + r * 0.4], [r * 1.12, y0 + r * 0.5], [r * 1.2, y0 + r * 0.58], [r * 1.14, y0 + r * 0.7], [r, y0 + r * 0.82], [r, y0 + (y1 - y0) * 0.35], [r * 0.95, y0 + (y1 - y0) * 0.7], [r * 0.86, y1 - cap], [r * 0.96, y1 - cap + r * 0.04], [r * 0.96, y1 - cap + r * 0.14], [r * 0.87, y1 - cap + r * 0.18], [r * 0.87, y1 - r * 0.85], [r * 1.1, y1 - r * 0.62], [r * 1.26, y1 - r * 0.42], [r * 1.28, y1 - r * 0.35]], x, z, seg);
    this.box(m, x - r * 1.35, x + r * 1.35, y1 - r * 0.35, y1, z - r * 1.35, z + r * 1.35, true);
  }
  /** raised letters, centred on x; y is the foot, h the height; pitch sets the spacing; painted on when d is 0; `serif` puts feet to the stems */
  text(m: Mat, s: string, x: number, y: number, h: number, z: number, d = 0.05, pitch = 6.4, serif = false) {
    const c = h / 7;
    const w = c * 0.86;
    const glyphs = [...s].map((ch) => GLYPHS[ch] ?? GLYPHS[' ']);
    let at = x - (glyphs.reduce((sum, g) => sum + g.width + pitch - 5, 5 - pitch) * w) / 2;
    this.detail(c, () => {
    for (const g of glyphs) {
      for (const { left, right } of g.strokes) {
        const [l, r] = [left, right].map((side) => side.map(([u, v]): Pt2 => [at + u * w, y + v * c]));
        for (let i = 0; i + 1 < l.length; i++) {
          this.quad(m, [...r[i], z + d], [...r[i + 1], z + d], [...l[i + 1], z + d], [...l[i], z + d]);
          if (!d) continue;
          this.quad(m, [...r[i], z], [...r[i + 1], z], [...r[i + 1], z + d], [...r[i], z + d]);
          this.quad(m, [...l[i + 1], z], [...l[i], z], [...l[i], z + d], [...l[i + 1], z + d]);
        }
        if (d) for (const [p, q] of [[l[0], r[0]], [r[r.length - 1], l[l.length - 1]]]) this.quad(m, [...p, z], [...q, z], [...q, z + d], [...p, z + d]);
        if (serif) for (const [i, j] of [[0, 1], [l.length - 1, l.length - 2]]) {
          const [u, v, steep] = [(l[i][0] + r[i][0]) / 2, (l[i][1] + r[i][1]) / 2, Math.abs(l[j][1] - l[i][1]) > Math.abs(l[j][0] - l[i][0])];
          const foot = v - y < h / 2;
          if (steep && (foot ? v - y : y + h - v) < c * 0.7) this.box(m, u - w * 1.25, u + w * 1.25, foot ? y : y + h - c * 0.45, foot ? y + c * 0.45 : y + h, z, z + d);
        }
      }
      at += (g.width + pitch - 5) * w;
    }
    });
  }
  /** standing draped figure about h tall, facing +z */
  figure(m: Mat, x: number, y: number, z: number, h: number, o: { reach?: V3; seated?: boolean } = {}) {
    const p = new Part();
    const s = o.seated ? 0.22 : 0;
    p.lathe(m, o.seated ? [[0.24, 0], [0.24, 0.3], [0.13, 0.36], [0.14, 0.52], [0.1, 0.61], [0.045, 0.65]] : [[0.21, 0], [0.19, 0.14], [0.145, 0.34], [0.15, 0.5], [0.105, 0.6], [0.14, 0.74], [0.1, 0.83], [0.045, 0.87]], 0, 0, 7);
    if (o.seated) for (const k of [-1, 1]) p.limb(m, [k * 0.09, 0.32, 0.05], [k * 0.1, 0.3, 0.3], 0.08, 0.07);
    p.ball(m, [0, 0.935 - s, 0.02], [0.06, 0.075, 0.065], 6);
    const r: V3 = o.reach ?? [0.2, 0.55 - s, 0.14];
    p.limb(m, [0.13, 0.79 - s, 0], r, 0.045, 0.028, 5);
    p.limb(m, [-0.13, 0.79 - s, 0], [-0.22, 0.61 - s, 0.05], 0.045, 0.036, 5);
    p.limb(m, [-0.22, 0.61 - s, 0.05], [-0.13, 0.5 - s, 0.17], 0.036, 0.028, 5);
    this.add(p, x, y, z, 0, h);
  }
  urn(m: Mat, x: number, y: number, z: number, h: number) {
    const q = 0.17 * h;
    this.box(m, x - q, x + q, y, y + 0.07 * h, z - q, z + q, true);
    this.lathe(m, [[0.15, 0.07], [0.15, 0.1], [0.07, 0.15], [0.065, 0.19], [0.1, 0.22], [0.2, 0.3], [0.28, 0.43], [0.31, 0.58], [0.3, 0.66], [0.22, 0.72], [0.22, 0.76], [0.3, 0.79], [0.3, 0.81], [0.2, 0.86], [0.09, 0.9], [0.05, 0.92], [0.075, 0.95], [0.06, 0.985], [0, 1]].map(([r, v]): Pt2 => [r * h, y + v * h]), x, z, 12);
  }

  // ------------------------------------------------------------ plan shapes, x and z

  /** solid with a flat top */
  volume(ring: Pt2[], y0: number, y1: number, top: Mat, side: Mat | null, holes: Pt2[][] = [], soffit?: Mat) {
    const o = area(ring) > 0 ? ring : [...ring].reverse();
    const hs = holes.map((h) => (area(h) > 0 ? [...h].reverse() : h));
    const pts = [o, ...hs].flat();
    const starts: number[] = [];
    let n = o.length;
    for (const h of hs) {
      starts.push(n);
      n += h.length;
    }
    const t = earcut(pts.flat(), starts);
    for (let i = 0; i < t.length; i += 3) this.up(top, ...([t[i], t[i + 1], t[i + 2]].map((k) => [pts[k][0], y1, pts[k][1]]) as [V3, V3, V3]));
    // Balcony slabs and projecting canopies expose the underside. Reuse
    // the top triangulation (including any holes) in the opposite winding.
    if (soffit) for (let i = 0; i < t.length; i += 3) {
      const [a, b, c] = [pts[t[i]], pts[t[i + 1]], pts[t[i + 2]]];
      this.tri(soffit, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y0, c[1]], 0.75);
    }
    if (side) for (const r of [o, ...hs]) r.forEach((p, i) => {
      const q = r[(i + 1) % r.length];
      this.quad(side, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]);
    });
  }
  /** triangle turned to face up */
  up(m: Mat, a: V3, b: V3, c: V3) {
    if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0) this.tri(m, a, b, c);
    else this.tri(m, a, c, b);
  }
  /**
   * moulding [outward, height][] carried along points that run left to right seen from outside; one colour per step or one for all.
   * The ends of an open run are filled as a fan from the first point, which gives spikes where the profile is hollow: `ends` says for the
   * left and the right end whether it is closed by a flat face of exactly the profile, or left open. With `ends` the mitre is a full one
   * at sharp corners too, where it is otherwise cut back
   */
  run(pts: Pt2[], profile: Pt2[], m: Mat | Mat[], closed = false, ends?: [boolean, boolean]) {
    if (this.front && !this.level && profile.length === 2 && Math.abs(profile[1][1] - profile[0][1]) > 1.5) {
      this.version(1, () => this.run(pts, profile, m, closed, ends));
      return;
    }
    const rows = profile.map(([d, y]) => offset(pts, d, closed, ends ? 0.02 : 0.3).map(([x, z]): V3 => [x, y, z]));
    const n = closed ? pts.length : pts.length - 1;
    for (let j = 0; j + 1 < rows.length; j++)
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % pts.length;
        this.quad(typeof m === 'string' ? m : m[j], rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]);
      }
    if (closed) return;
    if (ends) {
      const t = earcut(profile.flat());
      for (const [at, shut] of ends.entries())
        for (let k = 0; shut && k < t.length; k += 3) {
          const [[a, u], [b, v], [c, w]] = [profile[t[k]], profile[t[k + 1]], profile[t[k + 2]]], i = at ? pts.length - 1 : 0;
          const left = (b - a) * (w - u) - (v - u) * (c - a) > 0;
          const [x, y, z] = [rows[t[k]][i], rows[t[k + 1]][i], rows[t[k + 2]][i]], mat = typeof m === 'string' ? m : m[Math.min(t[k], m.length - 1)];
          if (left === !at) this.tri(mat, x, y, z);
          else this.tri(mat, x, z, y);
        }
      return;
    }
    for (const i of [0, pts.length - 1])
      for (let j = 1; j + 1 < rows.length; j++) {
        const [a, b, c] = [rows[0][i], rows[j][i], rows[j + 1][i]];
        const mat = typeof m === 'string' ? m : m[j];
        this.tri(mat, a, b, c);
        this.tri(mat, a, c, b);
      }
  }
  /** roof faces [x, z, y]; every edge drops to `base` */
  faces(list: V3[][], m: (f: V3[], slope: number) => Mat, base: number, side: Mat) {
    for (const f of list) {
      const xz = f.map(([x, z]): Pt2 => [x, z]);
      const o = area(xz) > 0 ? f : [...f].reverse();
      const t = earcut(o.flatMap(([x, z]) => [x, z]));
      const at = (k: number): V3 => [o[k][0], o[k][2], o[k][1]];
      const n = new THREE.Vector3();
      for (let i = 0; i < t.length; i += 3) {
        const [a, b, c] = [at(t[i]), at(t[i + 1]), at(t[i + 2])].map((v) => new THREE.Vector3(...v));
        const k = b.sub(a).cross(c.sub(a));
        n.add(k.y < 0 ? k.negate() : k);
      }
      const mat = m(f, Math.acos(Math.min(1, n.y / (n.length() || 1))));
      // the corners of the model's faces lie a little off their plane
      const old = this.bent;
      this.bent = -++pieces;
      for (let i = 0; i < t.length; i += 3) this.up(mat, at(t[i]), at(t[i + 1]), at(t[i + 2]));
      this.bent = old;
      o.forEach((_, i) => {
        const [p, q] = [at(i), at((i + 1) % o.length)];
        if (p[1] > base + 0.05 || q[1] > base + 0.05) this.quad(side, [p[0], Math.min(base, p[1]), p[2]], [q[0], Math.min(base, q[1]), q[2]], q, p, 0.92);
      });
    }
  }

  /** put a part down: moved, turned by ry, scaled */
  add(p: Part, x: number, y: number, z: number, ry = 0, s = 1) {
    // A stamp can have a coarse replacement of its own. When the whole
    // assembly is replaced, omit the nested replacement from both views.
    if (this.level === -1 && p.levels.includes(2)) {
      const q = new Part(), { pos, light } = p;
      for (let i = 0; i < p.tint.length; i++) {
        if (p.levels[i] === 2) continue;
        const point = (k: number): V3 => [pos[k], pos[k + 1], pos[k + 2]];
        q.tri(p.tint[i], point(9 * i), point(9 * i + 3), point(9 * i + 6), light[i]);
        q.like(p, i);
      }
      this.add(q, x, y, z, ry, s);
      q.free();
      return;
    }
    const c = Math.cos(ry) * s;
    const n = Math.sin(ry) * s;
    const { pos, light, soft, slim } = p, corner = this.places.room(pos.length), { all } = this.places;
    for (let i = 0, to = corner; i < pos.length; i += 3, to += 3) {
      all[to] = x + pos[i] * c + pos[i + 2] * n;
      all[to + 1] = y + pos[i + 1] * s;
      all[to + 2] = z - pos[i] * n + pos[i + 2] * c;
    }
    const at = this.tint.length, count = p.tint.length;
    for (let i = 0; i < count; i++) this.tint.push(p.tint[i]);
    const l = this.lights.room(light.length);
    this.lights.all.set(light, l);
    // a small copy shrinks its detail too
    const a = this.softs.room(count), b = this.slims.room(count);
    for (let i = 0; i < count; i++) {
      if (this.level || p.levels[i]) this.levels[at + i] = this.level || p.levels[i];
      this.softs.all[a + i] = soft[i] ?? 0;
      this.slims.all[b + i] = (slim[i] ?? 0) * s;
    }
    // The final position determines room and light, even for copies.
    p.rooms.forEach((r, i) => (this.rooms[at + i] = r));
    p.wares.forEach((r, i) => (this.wares[at + i] = r));
  }
  /** what is drawn so far moves out with a wall that does not run straight: [x, z] of its corners, 0 beyond the ends of the front; long faces need a corner there */
  follow(wall: Pt2[], length: number): this {
    const line: Pt2[] = [[0, 0], ...wall, [length, 0]], { pos } = this;
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i], k = line.findIndex(([u]) => u > x);
      if (k > 0) pos[i + 2] += line[k - 1][1] + ((line[k][1] - line[k - 1][1]) * (x - line[k - 1][0])) / (line[k][0] - line[k - 1][0]);
    }
    return this;
  }
  /** front from a to b, left to right seen from outside; the part's x starts at a and its +z points out */
  on(a: Pt2, b: Pt2, draw: (p: Part, length: number) => void) {
    const p = new Part();
    draw(p, Math.hypot(b[0] - a[0], b[1] - a[1]));
    this.add(p, a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]));
  }

  // ------------------------------------------------------------ things on roofs

  /** cooling plant with fans on top */
  plant(x: number, z: number, y: number, w: number, d: number, ry: number, cols: number, rows: number, h = 1.5) {
    const p = new Part();
    p.box('#c9c9c4', -w / 2, w / 2, 0.25, h, -d / 2, d / 2, true);
    p.box('#6e7272', -w / 2 + 0.1, w / 2 - 0.1, 0, 0.25, -d / 2 + 0.1, d / 2 - 0.1, true);
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) p.lathe('#2e3335', [[Math.min(w / cols, d / rows) * 0.4, h + 0.02], [0, h + 0.02]], -w / 2 + ((i + 0.5) * w) / cols, -d / 2 + ((j + 0.5) * d) / rows, 9);
    this.add(p, x, y, z, ry);
  }
  parasol(x: number, z: number, y: number, w: number, d: number, ry: number, m: Mat = '#e9e2d2') {
    const p = new Part();
    m = p.canvas(m);
    const c: V3 = [0, 3, 0];
    const o: V3[] = [[-w / 2, 2.45, d / 2], [w / 2, 2.45, d / 2], [w / 2, 2.45, -d / 2], [-w / 2, 2.45, -d / 2]];
    o.forEach((a, i) => {
      p.tri(m, a, o[(i + 1) % 4], c);
      p.tri(m, o[(i + 1) % 4], a, c, 1.5);
    });
    p.limb('#7c7a74', [0, 0, 0], [0, 3, 0], 0.05, 0.05, 4);
    this.add(p, x, y, z, ry);
  }
  chimney(x: number, z: number, y0: number, y1: number, w: number, d: number, ry: number, m: Mat = '#b9a48c') {
    const p = new Part();
    p.box(m, -w / 2, w / 2, y0, y1, -d / 2, d / 2, true);
    p.box('#9c978d', -w / 2 - 0.1, w / 2 + 0.1, y1, y1 + 0.18, -d / 2 - 0.1, d / 2 + 0.1, true);
    this.add(p, x, 0, z, ry);
  }
}

export function area(r: Pt2[]): number {
  let a = 0;
  r.forEach(([x, z], i) => {
    const [u, w] = r[(i + 1) % r.length];
    a += x * w - u * z;
  });
  return -a / 2;
}

export { offset };

interface Glyph {
  width: number;
  strokes: Array<{ left: Pt2[]; right: Pt2[] }>;
}

/** how wide Part.text sets a line, in metres */
export const textWidth = (s: string, h: number, pitch = 6.4): number => ([...s].reduce((sum, ch) => sum + (GLYPHS[ch] ?? GLYPHS[' ']).width + pitch - 5, 5 - pitch) * h * 0.86) / 7;

/** capitals 7 high: a stroke of two points is cut level, longer ones are bent; six numbers in a row are an arc (cx, cy, rx, ry, from, to in degrees) */
const GLYPHS: Record<string, Glyph> = (() => {
  const T = 0.5;
  const g = (width: number, ...lines: number[][][]): Glyph => ({
    width,
    strokes: lines.map((line) => {
      const pts = line.flatMap((q): Pt2[] => {
        if (q.length === 2) return [[q[0], q[1]]];
        const [cx, cy, rx, ry, a, b] = q;
        const n = Math.ceil(Math.abs(b - a) / 15);
        return Array.from({ length: n + 1 }, (_, i): Pt2 => {
          const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
          return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry];
        });
      });
      const dir = (i: number): Pt2 => {
        const [p, q] = [pts[Math.max(0, i)], pts[Math.min(pts.length - 1, i + 1)]];
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
      };
      const closed = pts.length > 2 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-6;
      const last = pts.length - 1;
      const side = (s: number) => pts.map(([x, y], i): Pt2 => {
        if (last === 1) {
          const [dx, dy] = dir(0);
          return Math.abs(dy) < 0.01 ? [x, y + s * T * Math.sign(dx)] : [x - (s * T) / dy, y];
        }
        const e = dir(i ? i - 1 : closed ? last - 1 : 0);
        const f = dir(i < last ? i : closed ? 0 : last - 1);
        const k = 1 + e[0] * f[0] + e[1] * f[1];
        return [x - (s * T * (e[1] + f[1])) / k, y + (s * T * (e[0] + f[0])) / k];
      });
      return { left: side(1), right: side(-1) };
    }),
  });
  const stem = (x = 0.5) => [[x, 0], [x, 7]];
  const bar = (y: number, x0: number, x1: number) => [[x0, y], [x1, y]];
  const round = [[2.9, 3.5, 2.4, 3, 0, 360]];
  const bowl = [[0.5, 6.5], [2.7, 4.9, 1.6, 1.6, 90, -90], [0.5, 3.3]];
  const a = [[[0.55, 0], [2.7, 7]], [[4.85, 0], [2.7, 7]], bar(2.2, 1.2, 4.2)];
  const u = [[0.5, 7], [2.6, 2.5, 2.1, 2, 180, 360], [4.7, 7]];
  const dot = (x: number) => [[x, 7.7], [x, 8.7]];
  const low = (x: number) => [[x, 5.7], [x, 6.7]];
  const ring = [[2.2, 2.4, 1.7, 1.9, 0, 360]];
  const cup = [[[0.5, 4.8], [2.05, 2, 1.55, 1.5, 180, 360], [3.6, 2.2]], [[3.6, 0], [3.6, 4.8]]];
  const bow = [[0.6, 2.5], [3.8, 2.5], [2.2, 2.4, 1.65, 1.9, 10, 315]];
  return {
    // ΕΣΤΙΑ in Gonzagagasse and Cà Phê Lalot in Wipplingerstraße.
    Ε: g(4.4, stem(), bar(6.5, 0.5, 4.4), bar(3.6, 0.5, 4), bar(0.5, 0.5, 4.4)),
    Σ: g(5.3, bar(6.5, 0.3, 5.1), bar(0.5, 0.3, 5.1), [[0.7, 6.5], [3.3, 3.5], [0.7, 0.5]]),
    Τ: g(5, bar(6.5, 0, 5), stem(2.5)), Ι: g(1, stem()), Α: g(5.4, ...a),
    ê: g(4.1, bow, [[0.7, 5.6], [2.1, 6.7], [3.5, 5.6]]),
    'º': g(3.5, [[1.75, 5.7, 1.2, 1.2, 0, 360]], bar(3.3, 0.25, 3.25)),
    Ş: g(4.8, [[2.4, 5.05, 1.75, 1.45, 30, 270], [2.4, 2.05, 1.9, 1.55, 67.5, -150]], [[2.4, 0.3], [2, -0.65], [2.8, -0.85], [2.8, -1.6], [1.7, -1.9]]),
    '–': g(4.6, bar(3, 0.1, 4.5)), '°': g(3.2, [[1.6, 5.9, 1.05, 1.05, 0, 360]]),
    ' ': g(2.4), '.': g(1, [[0.5, 0], [0.5, 1]]), '·': g(1, [[0.5, 3], [0.5, 4]]), '-': g(2.4, bar(3, 0.1, 2.3)), '!': g(1, [[0.5, 2.2], [0.5, 7]], [[0.5, 0], [0.5, 1]]),
    A: g(5.4, ...a), Ä: g(5.4, ...a, dot(1.5), dot(3.9)),
    B: g(5, stem(), [[0.5, 6.5], [2.9, 5.1, 1.4, 1.4, 90, -90], [0.5, 3.7]], [[0.5, 3.7], [3, 2.1, 1.5, 1.6, 90, -90], [0.5, 0.5]]),
    C: g(5.2, [[2.9, 3.5, 2.4, 3, 45, 315]]),
    D: g(5.4, stem(), [[0.5, 6.5], [2.4, 3.5, 2.5, 3, 90, -90], [0.5, 0.5]]),
    E: g(4.4, stem(), bar(6.5, 0.5, 4.4), bar(3.6, 0.5, 4), bar(0.5, 0.5, 4.4)),
    F: g(4.3, stem(), bar(6.5, 0.5, 4.3), bar(3.5, 0.5, 3.9)),
    G: g(5.6, [[2.9, 3.5, 2.4, 3, 45, 320]], [[5.1, 0.3], [5.1, 3.7]], bar(3.2, 3.1, 5.1)),
    H: g(5.2, stem(), stem(4.7), bar(3.6, 0.5, 4.7)),
    I: g(1, stem()),
    J: g(3.8, [[3.3, 7], [1.9, 1.9, 1.4, 1.4, 0, -160]]),
    K: g(5, stem(), [[0.8, 2.4], [4.2, 7]], [[2, 3.8], [4.4, 0]]),
    L: g(4.2, stem(), bar(0.5, 0.5, 4.2)),
    M: g(6.2, stem(), stem(5.7), [[3.1, 0.8], [0.6, 7]], [[3.1, 0.8], [5.6, 7]]),
    N: g(5.2, stem(), stem(4.7), [[4.6, 0], [0.6, 7]]),
    O: g(5.8, round), Ö: g(5.8, round, dot(1.7), dot(4.1)),
    P: g(4.8, stem(), bowl),
    Q: g(5.8, round, [[5.2, -0.3], [3.4, 1.9]]),
    R: g(4.9, stem(), bowl, [[4.3, 0], [2.4, 3.3]]),
    S: g(4.8, [[2.4, 5.05, 1.75, 1.45, 30, 270], [2.4, 2.05, 1.9, 1.55, 67.5, -150]]),
    Ś: g(4.8, [[2.4, 5.05, 1.75, 1.45, 30, 270], [2.4, 2.05, 1.9, 1.55, 67.5, -150]], [[2.1, 7.5], [3.2, 8.7]]),
    T: g(5, bar(6.5, 0, 5), stem(2.5)),
    U: g(5.2, u), Ü: g(5.2, u, dot(1.5), dot(3.7)),
    V: g(5.2, [[2.6, 0], [0.5, 7]], [[2.6, 0], [4.7, 7]]),
    W: g(7.4, [[2.1, 0], [0.5, 7]], [[2.1, 0], [3.7, 7]], [[5.3, 0], [3.7, 7]], [[5.3, 0], [6.9, 7]]),
    X: g(5, [[0.6, 0], [4.4, 7]], [[4.4, 0], [0.6, 7]]),
    Y: g(5, [[2.5, 2.8], [0.5, 7]], [[2.5, 2.8], [4.5, 7]], [[2.5, 0], [2.5, 3.2]]),
    Z: g(4.8, bar(6.5, 0.3, 4.6), bar(0.5, 0.2, 4.7), [[0.7, 0.3], [4.1, 6.7]]),
    0: g(4.8, [[2.4, 3.5, 1.9, 3, 0, 360]]), 1: g(2.8, stem(2), [[0.4, 5.3], [2, 6.9]]),
    2: g(4.8, [[2.4, 5.05, 1.75, 1.45, 165, -35], [0.8, 0.7]], bar(0.5, 0.3, 4.5)), 3: g(4.6, [[2.2, 5.1, 1.5, 1.4, 150, -90], [1.5, 3.7]], [[1.5, 3.7], [2.3, 2.1, 1.75, 1.6, 90, -150]]),
    4: g(4.9, [[3.5, 0], [3.5, 7]], [[0.6, 1.6], [3.3, 7]], bar(2, 0.2, 4.7)), 5: g(4.6, bar(6.5, 0.8, 4.1), [[0.85, 3.2], [1.05, 6.9]], [[2.3, 2.25, 1.75, 1.75, 125, -150]]),
    6: g(4.8, [[2.4, 2.3, 1.85, 1.8, 0, 360]], [[3.2, 2.3, 2.65, 4.2, 180, 80]]), 7: g(4.6, bar(6.5, 0.2, 4.4), [[1.4, 0], [3.9, 6.8]]),
    8: g(4.8, [[2.4, 5.15, 1.45, 1.35, 0, 360]], [[2.4, 2.1, 1.8, 1.6, 0, 360]]), 9: g(4.8, [[2.4, 4.7, 1.85, 1.8, 0, 360]], [[1.6, 4.7, 2.65, 4.2, 0, -100]]),
    ',': g(1.2, [[0.3, -1.2], [0.8, 1]]), "'": g(1, [[0.5, 5], [0.5, 7]]), '’': g(1, [[0.5, 5], [0.5, 7]]), ':': g(1, [[0.5, 0], [0.5, 1]], [[0.5, 3.6], [0.5, 4.6]]), '/': g(3.2, [[0.4, -0.4], [2.8, 7.4]]),
    '+': g(3.8, bar(3.2, 0.2, 3.6), [[1.9, 1.5], [1.9, 4.9]]), '(': g(2, [[2.3, 3.1, 1.8, 4.6, 120, 240]]), ')': g(2, [[-0.3, 3.1, 1.8, 4.6, 60, -60]]),
    É: g(4.4, stem(), bar(6.5, 0.5, 4.4), bar(3.6, 0.5, 4), bar(0.5, 0.5, 4.4), [[2.1, 7.5], [3.2, 8.7]]), È: g(4.4, stem(), bar(6.5, 0.5, 4.4), bar(3.6, 0.5, 4), bar(0.5, 0.5, 4.4), [[2.7, 7.5], [1.6, 8.7]]), À: g(5.4, ...a, [[3, 7.5], [1.9, 8.7]]),
    // small letters: 4.8 high, stems 7, tails to -2
    a: g(4.4, [[2.2, 2.4, 1.7, 1.9, 0, 360]], [[3.9, 0], [3.9, 4.8]]), d: g(4.4, [[2.2, 2.4, 1.7, 1.9, 0, 360]], [[3.9, 0], [3.9, 7]]), i: g(1, [[0.5, 0], [0.5, 4.8]], [[0.5, 5.8], [0.5, 6.8]]),
    s: g(3.6, [[1.8, 3.4, 1.25, 0.95, 30, 270], [1.8, 1.45, 1.35, 1, 67.5, -150]]),
    b: g(4.4, stem(), [[2.2, 2.4, 1.7, 1.9, 0, 360]]), c: g(3.6, [[2.2, 2.4, 1.7, 1.9, 45, 315]]), e: g(4.1, [[0.6, 2.5], [3.8, 2.5], [2.2, 2.4, 1.65, 1.9, 10, 315]]),
    h: g(4.1, stem(), [[0.5, 2.6], [2.05, 2.8, 1.55, 1.5, 180, 0], [3.6, 0]]), l: g(1, stem()), n: g(4.1, [[0.5, 0], [0.5, 4.8]], [[0.5, 2.6], [2.05, 2.8, 1.55, 1.5, 180, 0], [3.6, 0]]),
    r: g(2.7, [[0.5, 0], [0.5, 4.8]], [[0.5, 2.6], [2.1, 2.7, 1.6, 1.6, 180, 75]]), t: g(2.8, [[1.2, 0], [1.2, 6.4]], bar(4.3, 0, 2.7)), w: g(5.8, [[1.7, 0], [0.4, 4.8]], [[1.7, 0], [2.9, 4.8]], [[4.1, 0], [2.9, 4.8]], [[4.1, 0], [5.4, 4.8]]),
    x: g(3.8, [[0.5, 0], [3.3, 4.8]], [[3.3, 0], [0.5, 4.8]]), z: g(3.6, bar(4.3, 0.2, 3.4), bar(0.5, 0.1, 3.5), [[0.6, 0.3], [3, 4.5]]), '&': g(5.4, [[4.9, 0], [1.3, 4.6], [2.4, 5.4, 1.2, 1.1, 200, -20], [2.2, 1.8, 1.8, 1.4, 130, 360]]),
    ś: g(3.6, [[1.8, 3.4, 1.25, 0.95, 30, 270], [1.8, 1.45, 1.35, 1, 67.5, -150]], [[1.6, 5.6], [2.6, 6.8]]),
    f: g(2.6, [[1.1, 0], [2.5, 5.1, 1.4, 1.4, 180, 75]], bar(4.3, 0, 2.6)), g: g(4.4, ring, [[3.9, 4.8], [2.3, -0.4, 1.6, 1.4, 0, -145]]), j: g(1.6, [[1.1, 4.8], [-0.1, -0.5, 1.2, 1.2, 0, -80]], [[1.1, 5.8], [1.1, 6.8]]),
    k: g(4, stem(), [[0.8, 1.6], [3.5, 4.8]], [[1.7, 2.7], [3.6, 0]]), m: g(6.4, [[0.5, 0], [0.5, 4.8]], [[0.5, 2.9], [1.85, 3, 1.35, 1.3, 180, 0], [3.2, 0]], [[3.2, 2.9], [4.55, 3, 1.35, 1.3, 180, 0], [5.9, 0]]),
    o: g(4.4, ring), p: g(4.4, [[0.5, -2], [0.5, 4.8]], ring), q: g(4.4, ring, [[3.9, -2], [3.9, 4.8]]), u: g(4.1, ...cup), v: g(3.9, [[1.95, 0], [0.4, 4.8]], [[1.95, 0], [3.5, 4.8]]), y: g(3.9, [[1.05, -2], [3.5, 4.8]], [[1.95, 0.4], [0.4, 4.8]]),
    ä: g(4.4, ring, [[3.9, 0], [3.9, 4.8]], low(1.3), low(3.1)), ö: g(4.4, ring, low(1.3), low(3.1)), ü: g(4.1, ...cup, low(1.1), low(3)), à: g(4.4, ring, [[3.9, 0], [3.9, 4.8]], [[2.6, 5.7], [1.5, 6.9]]),
    ß: g(4.3, [[0.5, 0], [1.95, 5.2, 1.45, 1.3, 180, -90], [1.6, 3.9]], [[1.6, 3.9], [2.1, 2.2, 1.7, 1.7, 90, -110]]),
    é: g(4.1, bow, [[1.8, 5.7], [2.9, 6.9]]), è: g(4.1, bow, [[2.6, 5.7], [1.5, 6.9]]),
  };
})();

// ---------------------------------------------------------------- surfaces

function texture(size: number, draw: (c: CanvasRenderingContext2D, n: number) => void, height = size): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = height;
  draw(c.getContext('2d')!, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** smooth noise that repeats after nx, ny cells */
function blur(x: number, y: number, nx: number, ny: number): number {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j].map((k) => k * k * (3 - 2 * k));
  const at = (a: number, b: number) => hash((((i + a) % nx) + nx) % nx, ((j + b) % ny) + nx);
  return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v;
}

/** Preserve the atlas coordinates used by authored fronts and their copies. */
const ROOMS = 256 / 272;
/** Legacy tile indices. Window dressing now depends on the final street address. */
const CURTAINED = [8, 2, 8, 2, 8, 1, 3, 12, 6, 10, 13, 5, 15, 7, 0, 2, 8, 12];
const TEXTURES: Record<string, [number, () => THREE.Texture]> = {
  // Quarter-sawn oak. Annual rings turn slowly around knots. The texture
  // repeats on both axes and is allocated only by models that use oak.
  oak: [1.4, () => texture(256, (c, n) => {
    const img = c.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n, v = y / n;
      const wave = blur(7 * u, 2 * v, 7, 2);
      const rings = Math.sin(2 * Math.PI * (54 * u + 2.4 * wave));
      const pores = blur(124 * u, 12 * v, 124, 12);
      const t = 221 + 24 * wave - 26 * Math.max(0, rings) ** 4 + 27 * (pores - 0.5);
      img.data.set([t, t, t, 255], 4 * (y * n + x));
    }
    c.putImageData(img, 0, 0);
  })],
  // clouds and thin pale and dark veins that wander steeply across the slab
  marble: [2.6, () => {
    const n = 256, bytes = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const [u, v] = [(x + .5) / n, (y + .5) / n];
        // At fixed height every phase must increase across the slab.
        // Smoothstep interpolation bounds |d warp / du| by
        // 1.5*(2*.24 + 4*.07 + 8*.016) < 3/1.9, the palest vein's limit.
        const warp = .91 + blur(u * 2, v * 3, 2, 3) * .24 + blur(u * 4, v * 11, 4, 11) * .07 + blur(u * 8, v * 37, 8, 37) * .016;
        const vein = (f: number, k: number) => Math.exp(-Math.abs(Math.sin(Math.PI * (u * f + warp * k))) * 11);
        const cloud = blur(u * 7 + warp, v * 4, 7, 4);
        const g = 0.8 + 0.17 * cloud - 0.2 * vein(5, 1.4) + 0.12 * vein(3, -1.9) - 0.1 * vein(11, 2.3) + 0.05 * (hash(x, y) - 0.5);
        // Linear interpolation of both bytes reconstructs the continuous
        // phase even across a carry. Alpha stores mip-filterable luminance.
        const o = ((n - y - 1) * n + x) * 4, code = Math.round(warp * 65535 / 2.55);
        bytes[o] = code >> 8;
        bytes[o + 1] = code & 255;
        bytes[o + 2] = Math.round(255 * (0.8 + .17 * cloud + .05 * (hash(x, y) - .5)));
        bytes[o + 3] = Math.round(255 * Math.min(1, ((g + .055) / 1.055) ** 2.4));
      }
    const t = new THREE.DataTexture(bytes, n, n);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = t.needsUpdate = true;
    t.anisotropy = 8;
    return t;
  }],
  lozenge: [1.2, () => texture(256, (c, n) => {
    const h = n / 2;
    for (let i = -1; i < 3; i++)
      for (let j = -1; j < 4; j++) {
        const [x, y] = [(i + (j & 1) / 2) * h, (j * h) / 2];
        const p = () => {
          c.beginPath();
          c.moveTo(x, y + h / 2);
          c.lineTo(x + h / 2, y);
          c.lineTo(x + h, y + h / 2);
          c.lineTo(x + h / 2, y + h);
          c.closePath();
        };
        p();
        c.fillStyle = (i + j) & 1 ? '#f6f7f3' : '#ffffff';
        c.fill();
        c.strokeStyle = '#cfd1cb';
        c.lineWidth = 2.5;
        c.stroke();
      }
  })],
  slab: [3, () => texture(256, (c, n) => {
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 2; i++) {
        c.fillStyle = ['#ffffff', '#f6f7f5', '#eef1ef'][Math.floor(hash(r + 9, i) * 3)];
        c.fillRect((i * n) / 2, (r * n) / 4, n / 2, n / 4);
        c.fillStyle = '#b4bab7';
        c.fillRect((i * n) / 2, (r * n) / 4, 1, n / 4);
        c.fillRect(0, (r * n) / 4, n, 1);
      }
  })],
  // blocks of uneven length and tone between pale joints
  ashlar: [2.2, () => texture(512, (c, n) => {
    const h = n / 8;
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, n, n);
    for (let r = 0; r < 8; r++) {
      const cuts = ashlarCuts[r].map(x => x * n);
      cuts.forEach((x, i) => {
        const w = (cuts[i + 1] ?? cuts[0] + n) - x - 2.5;
        const v = Math.round(238 + 12 * hash(i + 21, r));
        c.fillStyle = `rgb(${v},${v - 3},${v - 7})`;
        for (const o of [0, -n]) c.fillRect(x + o, r * h, w, h - 2.5);
      });
    }
  })],
  seam: [ROOF_SPAN.seam, seamTexture],
  tile: [ROOF_SPAN.tile, tileTexture],
  scale: [2.4, () => texture(512, (c, n) => {
    // round-tailed copper shingles, from the ridge down
    const w = n / 8;
    c.fillStyle = '#7d9087';
    c.fillRect(0, 0, n, n);
    for (let r = -1; r <= 8; r++)
      for (let i = -1; i <= 8; i++) {
        const [x, y] = [(i + (r & 1) / 2) * w, r * w];
        const g = c.createLinearGradient(0, y, 0, y + w * 1.25);
        const v = Math.round(228 + 24 * hash(((r % 8) + 8) % 8, ((i % 8) + 8) % 8));
        g.addColorStop(0, '#a3b5ad');
        g.addColorStop(0.35, `rgb(${v - 8},${v},${v - 4})`);
        g.addColorStop(1, `rgb(${v - 26},${v - 14},${v - 20})`);
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x + 1.5, y);
        c.lineTo(x + 1.5, y + w * 0.7);
        c.arc(x + w / 2, y + w * 0.7, w / 2 - 1.5, Math.PI, 0, true);
        c.lineTo(x + w - 1.5, y);
        c.fill();
      }
  })],
  // polished granite cubes with thin joints
  rub: [1.6, () => texture(512, (c, n) => {
    const w = n / 8;
    c.fillStyle = '#c2bab2';
    c.fillRect(0, 0, n, n);
    for (let r = 0; r < 8; r++)
      for (let i = 0; i < 9; i++) {
        c.fillStyle = ['#ffffff', '#f3efeb', '#e8e3de'][Math.floor(hash(r + 3, i % 8) * 3)];
        c.fillRect((i - (r % 2) / 2) * w + 1.5, r * w + 1.5, w - 3, w - 3);
      }
  })],
  // facing bricks in running bond, pale so that they take the colour they are given; 'brick' below has its own colours
  clinker: [2, () => texture(1024, (c, n) => {
    const h = n / 26, w = n / 8;
    c.fillStyle = '#d2cfca';
    c.fillRect(0, 0, n, n);
    for (let r = 0; r < 26; r++)
      for (let i = 0; i < 8; i++) {
        const v = Math.round(255 - 34 * hash(i + 5, r) ** 2);
        c.fillStyle = `rgb(${v},${v - 2},${v - 5})`;
        for (const o of [0, -n]) c.fillRect((i + (r % 2) / 2) * w + o + 2, r * h + 2.5, w - 4, h - 5);
      }
  })],
  // red courses and patterned yellow ones, in their own colours
  brick: [1.7, () => {
    const t = texture(384, (c, n) => {
      const row = n / 12;
      for (let j = 0; j < 12; j++) {
        const light = j % 6 > 2 && j % 6 < 5;
        c.fillStyle = '#7d4033';
        c.fillRect(0, j * row, n, row);
        for (let i = 0; i < 6; i++) {
          c.fillStyle = (light ? ['#c4a27c', '#cba985', '#bd9a74'] : ['#98523f', '#8f4b39', '#a05a46'])[Math.floor(hash(j, i) * 3)];
          for (const wrap of [0, n]) c.fillRect((i + (j % 2) / 2) * (n / 6) + 1.5 - wrap, j * row + 2, n / 6 - 3, row - 4);
        }
      }
      // small crosses in the yellow courses
      for (const j of [4, 10]) for (let i = 0; i < 6; i++) {
        const [x, y] = [(i + 0.5) * (n / 6), j * row];
        c.fillStyle = '#98523f';
        c.fillRect(x - 13, y - 5, 26, 10);
        c.fillRect(x - 5, y - 13, 10, 26);
      }
    });
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = 8;
    return t;
  }],
};

const skins = new Map<string, THREE.MeshStandardMaterial>();
function skin(kind: string): THREE.MeshStandardMaterial {
  let m = skins.get(kind);
  if (m) return m;
  const base = { vertexColors: true, roughness: 0.84 };
  if (kind === 'glass') m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.2 });
  else if (kind === 'vestibule') {
    m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.19, transparent: true, opacity: 0.57, depthWrite: false });
    m.defines = { ...m.defines, USE_UV: '', G_VESTIBULE: '' };
    mark(m, 'G_CLEAN', 'G_GLAZING');
  }
  else if (kind === 'sky') mark((m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.2 })), 'G_GLAZING');
  else if (kind === 'display') mark((m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.09, transparent: true, opacity: 0.105, depthWrite: false, side: THREE.DoubleSide })), 'G_CLEAN', 'G_MIRROR');
  else if (kind === 'inox') mark((m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.32, metalness: 0.46 })), 'G_CLEAN', 'G_INOX');
  else if (kind === 'food') mark((m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.45 })), 'G_CLEAN');
  else if (kind === 'clear') mark((m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.06, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide })), 'G_CLEAN', 'G_GLAZING');
  else if (kind === 'hall') {
    // walls of a lit room behind glass: by night they glow faintly in the light of its lamps
    mark((m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.7, emissive: new THREE.Color('#8f7a55'), emissiveIntensity: 0 })), 'G_CLEAN');
    m.userData.share = 0.26;
  } else if (kind === 'dom') mark((m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.2 })), 'G_MIRROR');
  else if (kind === 'domwarm') mark((m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.2, emissive: new THREE.Color('#ffa440'), emissiveIntensity: 0 })), 'G_MIRROR');
  else if (kind === 'warm') m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.2, emissive: new THREE.Color('#ffa440'), emissiveIntensity: 0 });
  // like the shops next door in the evening: the kit's other surfaces shine a tenth less
  else if (kind === 'shop') (m = roomMaterial()).userData.share = 1 / 0.9;
  // coloured glass gives coloured light; what the pale kind swallows is made up for
  else if (kind === 'glow') (m = ownGlow(new THREE.MeshStandardMaterial({ ...base, roughness: 0.5, emissive: new THREE.Color('#fff0d0'), emissiveIntensity: 0 }))).userData.share = 1.3;
  else if (kind === 'lamp') mark((m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.45, emissive: new THREE.Color('#f3f5ff'), emissiveIntensity: 0 })), 'G_CLEAN');
  else if (kind === 'plaster') mark((m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.88 })), 'G_PLASTER');
  else if (kind === 'metal') mark((m = new THREE.MeshStandardMaterial({ ...base, roughness: 0.38, metalness: 0.4 })), 'G_SHEET', 'G_PANES');
  else m = new THREE.MeshStandardMaterial({ ...base, roughness: kind === 'marble' ? 0.4 : 0.8, map: TEXTURES[kind]?.[1]() ?? null });
  if (kind === 'limestone' || kind === 'sandstone' || kind === 'granite' || kind === 'conglomerate') {
    m.defines = { ...m.defines, G_MINERAL: rock[kind] };
  }
  if (kind === 'cloth') mark(m, 'G_CLOTH', 'G_CLEAN');
  if (kind === 'fabric') mark(m, 'G_CLOTH', 'G_FLAG', 'G_CLEAN', 'G_NO_SNOW');
  if (kind === 'hewn' || kind === 'vermiculated') {
    m.defines = { ...m.defines, G_MINERAL: rock.limestone, USE_UV: '' };
    masonry(m, kind);
  }
  if (kind === 'marble' || kind === 'slab' || kind === 'clinker' || kind === 'ashlar' || kind === 'rub') masonry(m, kind);
  if (kind === 'tile') laidByHand(m, 16, 18);
  if (kind === 'seam') laidByHand(m, 0, 0, 0.6);
  if (m.map && !m.map.name) m.map.name = `kit-${kind}`;
  // windows show the sky and the houses across the street
  if (kind === 'glass' || kind === 'warm') {
    m.defines = { ...m.defines, USE_UV: '', G_CASEMENT: '' };
    mark(m, 'G_PANES', 'G_PANE');
  }
  skins.set(kind, m);
  return m;
}

/** surfaces whose glow follows the time of day */
export const litSkins = (): THREE.MeshStandardMaterial[] => ['warm', 'domwarm', 'glow', 'lamp', 'shop', 'hall'].map(skin);

/** corner normals: flat, or shared where the faces of a curved piece meet at less than 60° */
export function normals({ pos, soft }: Part): Float32Array {
  const out = new Float32Array(pos.length);
  const face = new Float32Array(pos.length / 3);
  for (let i = 0, o = 0; i < pos.length; i += 9, o += 3) {
    const ax = pos[i], ay = pos[i + 1], az = pos[i + 2];
    const ux = pos[i + 3] - ax, uy = pos[i + 4] - ay, uz = pos[i + 5] - az;
    const vx = pos[i + 6] - ax, vy = pos[i + 7] - ay, vz = pos[i + 8] - az;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    face[o] = nx / l;
    face[o + 1] = ny / l;
    face[o + 2] = nz / l;
    for (let k = 0; k < 9; k++) out[i + k] = face[o + (k % 3)];
  }
  if (soft.length * 9 !== pos.length) {
    free(face);
    return out;
  }
  const heads = new Map<number, number>();
  const next: number[] = [];
  for (let from = 0, to = 0; from < soft.length; from = to) {
    while (to < soft.length && soft[to] === soft[from]) to++;
    if (!soft[from] || to - from < 2) continue;
    heads.clear();
    const [a, b] = [from * 3, to * 3];
    if (soft[from] < 0) {
      const sum = [0, 0, 0];
      for (let f = a; f < b; f += 3) {
        const [p, q, r] = [f * 3, f * 3 + 3, f * 3 + 6];
        const big = Math.abs((pos[q] - pos[p]) * (pos[r + 2] - pos[p + 2]) - (pos[q + 2] - pos[p + 2]) * (pos[r] - pos[p]));
        for (let k = 0; k < 3; k++) sum[k] += (face[f + k] * big) / (face[f + 1] || 1);
      }
      const l = Math.hypot(...sum) || 1;
      for (let f = a; f < b; f += 3)
        if (face[f] * sum[0] + face[f + 1] * sum[1] + face[f + 2] * sum[2] > 0.93 * l) for (let k = 0; k < 9; k++) out[f * 3 + k] = sum[k % 3] / l;
      continue;
    }
    const key = (c: number) => (Math.round(pos[c * 3] * 2000) * 73856093) ^ (Math.round(pos[c * 3 + 1] * 2000) * 19349663) ^ (Math.round(pos[c * 3 + 2] * 2000) * 83492791);
    for (let c = a; c < b; c++) {
      const k = key(c);
      next[c - a] = heads.get(k) ?? -1;
      heads.set(k, c);
    }
    for (let c = a; c < b; c++) {
      const f = Math.floor(c / 3) * 3;
      let [x, y, z] = [0, 0, 0];
      for (let d = heads.get(key(c)) ?? -1; d >= 0; d = next[d - a]) {
        const g = Math.floor(d / 3) * 3;
        if (face[f] * face[g] + face[f + 1] * face[g + 1] + face[f + 2] * face[g + 2] < 0.5) continue;
        x += face[g];
        y += face[g + 1];
        z += face[g + 2];
      }
      const l = Math.sqrt(x * x + y * y + z * z) || 1;
      out[c * 3] = x / l;
      out[c * 3 + 1] = y / l;
      out[c * 3 + 2] = z / l;
    }
  }
  free(face);
  return out;
}

/** detail up to these widths in metres goes to meshes of their own, which are left out once it is thinner than a pixel */
const FINE = [0.065, 0.11, 0.17];

/**
 * Meshes of a part, one per surface, tied to a building for the cutaway; without an id main.ts finds the building by position.
 * `dress`: another material for a kind of surface. `beds`: where the shrubs go, and the number of their building, if the caller plants them.
 * Consumes the finished part. Each lot owns its copy of the corners.
 */
export function meshes(p: Part, data: Pick<CityData, 'buildings'>, id = '', dress = (_kind: string, usual: () => THREE.MeshStandardMaterial): THREE.MeshStandardMaterial => usual(), beds?: { greens: Greens; index: number; front?: boolean; paint?: (hex: string) => string }): THREE.Mesh[] {
  const index = data.buildings.findIndex((b) => b.id === id);
  const rgb = new Map<string, number[]>();
  interface Lot { kind: string; fine: number; pos: Growing; nor: Growing; col: Growing; uv: Growing; room: Growing; shop: Growing }
  const lots = new Map<string, Lot>();
  const windowAddress = windowAddresses();
  const [a, b, c, n, t, v] = Array.from({ length: 6 }, () => new THREE.Vector3());
  const nor = normals(p), { pos, light, soft, slim } = p, greens = beds?.greens ?? new Greens(), house = beds?.index ?? index;
  p.tint.forEach((m, i) => {
    const at = m.indexOf('#');
    const surface = m.slice(0, at);
    const pointer = surface === 'minute' || surface === 'hour';
    const kind = pointer ? '' : surface;
    const hex = m.slice(at);
    if (kind === 'bush') return greens.add(pos, i * 9, hex, house);
    const curtain = kind === 'dom' || kind === 'domwarm';
    const paned = kind === 'vestibule' || kind === 'ink' || curtain || kind === 'glass' || kind === 'warm' || kind === 'stain' || kind === 'shop';
    const role = beds?.front ? p.levels[i] || (kind === 'glass' || kind === 'warm' ? 1 : 0) : 0;
    const w = role > 0 ? 0 : slim[i];
    const fine = (w && !paned && kind !== 'fabric' && FINE.find((f) => w < f)) || 0;
    const key = `${kind}|${fine}`;
    let lot = lots.get(key);
    if (!lot) lots.set(key, (lot = { kind, fine, pos: new Growing(Float32Array), nor: new Growing(Int8Array), col: new Growing(Float32Array), uv: new Growing(Float32Array), room: new Growing(Float32Array), shop: new Growing(Float32Array) }));
    if (pointer) handCorner(lot.pos, lot.pos.length / 3, surface === 'minute');
    const seen = p.rooms[i];
    // a room behind the glass brings its own colours; the tint of the glass only leans on them
    const tinted = seen && kind !== 'hewn' && kind !== 'vermiculated' && kind !== 'fabric' && kind !== 'vestibule' && kind !== 'ink' && !curtain && kind !== 'stain' && kind !== 'shop', paint = kind ? undefined : beds?.paint, shade = `${tinted ? '*' : paint ? '+' : ''}${hex}`;
    let tone = rgb.get(shade);
    if (!tone) {
      const q = new THREE.Color(paint ? paint(hex) : hex);
      if (tinted) q.multiplyScalar(0.62 / Math.max(q.r, q.g, q.b, 0.02)).lerp(new THREE.Color(1, 1, 1), 0.55);
      rgb.set(shade, (tone = q.toArray()));
    }
    for (let k = i * 9; k < i * 9 + 9; k += 3) {
      lot.pos.three(pos[k], pos[k + 1], pos[k + 2]);
      lot.nor.four(Math.round(nor[k] * 127), Math.round(nor[k + 1] * 127), Math.round(nor[k + 2] * 127), role);
      lot.col.three(tone[0] * light[i], tone[1] * light[i], tone[2] * light[i]);
    }
    if (kind === 'hewn' || kind === 'vermiculated') {
      for (const k of [1, 3, 5]) lot.uv.two(kind === 'vermiculated' ? seen?.[k - 1] ?? 0 : 0, seen?.[k] ?? .5);
      return;
    }
    if (paned || kind === 'fabric') {
      if (kind === 'glass' || kind === 'warm') {
        if (!seen || !windowAddress(pos, i * 9, seen, (x, y) => lot.uv.two(x, y))) {
          // Recover any untextured panes when the entire fan is available.
          for (let k = 0; k < 3; k++) lot.uv.two(UNMAPPED, UNMAPPED);
        }
        return;
      }
      for (let k = 0; k < 6; k += 2) lot.uv.two(seen ? seen[k] : paned ? 0.5 : 0, seen ? seen[k + 1] : paned ? 0.02 : 0);
      if (kind === 'shop') for (let k = 0; k < 3; k++) { lot.room.four(...(p.wares[i]?.room ?? [1, 1, 0, 0])); lot.shop.four(...(p.wares[i]?.shop ?? [0, 4, 0, 0])); }
      return;
    }
    const size = TEXTURES[kind]?.[0];
    if (!size) return;
    // u runs level across the face, v up it
    a.fromArray(pos, i * 9);
    b.fromArray(pos, i * 9 + 3);
    c.fromArray(pos, i * 9 + 6);
    if (soft[i] < 0) n.fromArray(nor, i * 9);
    else n.copy(b).sub(a).cross(t.copy(c).sub(a)).normalize();
    t.set(n.z, 0, -n.x);
    if (t.lengthSq() < 1e-4) t.set(1, 0, 0);
    t.normalize();
    v.copy(n).cross(t);
    for (const q of [a, b, c]) lot.uv.two(q.dot(t) / size, q.dot(v) / size);
  });
  free(nor);
  p.free();
  const solid = [...lots.values()].map(({ kind, fine, pos, nor, col, uv, room, shop }) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos.take(), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor.take(), 4, true));
    geo.setAttribute('color', new THREE.BufferAttribute(col.take(), 3));
    if (uv.length) geo.setAttribute('uv', new THREE.BufferAttribute(uv.take(), 2));
    if (kind === 'glass' || kind === 'warm') plainGlass(geo.attributes.position.array as Float32Array, geo.attributes.uv.array as Float32Array, geo.attributes.color.array as Float32Array);
    if (room.length) {
      geo.setAttribute('aRoom', new THREE.BufferAttribute(room.take(), 4));
      geo.setAttribute('aShop', new THREE.BufferAttribute(shop.take(), 4));
    }
    const mesh = new THREE.Mesh(geo, fitHands(pos, geo, dress(kind, () => skin(kind))));
    mesh.castShadow = kind !== 'vestibule' && kind !== 'shop' && kind !== 'clear' && kind !== 'display' && kind !== 'ink' && (!fine || fine === FINE[2]);
    mesh.receiveShadow = true;
    if (kind === 'fabric') mesh.userData.moves = 6;
    if (fine) mesh.userData.fine = fine;
    if (index >= 0) tagMesh(mesh, () => index);
    return mesh;
  });
  return beds ? solid : [...solid, ...greens.meshes(index >= 0)];
}

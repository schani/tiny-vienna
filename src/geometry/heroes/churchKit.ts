import { rock } from '../wallStone';
import { hands, handCorner, fitHands } from '../clockHands';
import { roofCross } from './finials';
import { romanRing } from './hoop';
import * as THREE from 'three';
import { writing, type Epitaph, type Written } from './epitaphs';
import { free } from '../../render/free';
import { Growing } from '../growing';
import earcut from 'earcut';
import { laidByHand } from '../roofSheets';

export type V2 = [number, number];
export type V3 = [number, number, number];

/** `#rrggbb` for a plain surface, `finish:#rrggbb` for one of the textured finishes */
export type Tint = string;
const FINISHES = ['plain', 'limestone', 'rubble', 'tile', 'sheet', 'block', 'joint', 'glass', 'gilt'] as const;
type Finish = (typeof FINISHES)[number];

const parsed = new Map<Tint, { finish: Finish; rgb: number[] }>();
function read(t: Tint) {
  let p = parsed.get(t);
  if (!p) {
    const [finish, color] = t.includes(':') ? t.split(':') : ['plain', t];
    parsed.set(t, (p = { finish: finish as Finish, rgb: new THREE.Color(color).toArray() }));
  }
  return p;
}

/** opening in a wall: centre x, bottom y, width, total height */
export type Opening = {
  x: number;
  y: number;
  w: number;
  h: number;
  top?: 'flat' | 'round' | 'seg' | 'gothic' | 'blunt' | 'oval';
  fill?: Tint | null;
  /** panes across and up; `bar` is the colour of the glazing bars */
  bars?: V2;
  bar?: Tint;
  deep?: number;
};

const STEPS = 18;
const OVAL = 40;
/** counter-clockwise outline of an opening, grown by b; the number of points does not depend on b */
export function outline(o: Opening, b = 0): V2[] {
  const hw = o.w / 2 + b;
  const y0 = o.y - (o.top === 'oval' ? b : 0);
  const y1 = o.y + o.h + b;
  if (o.top === 'oval') {
    const c = (y0 + y1) / 2;
    return Array.from({ length: OVAL }, (_, i): V2 => [o.x + Math.cos((i / OVAL) * 2 * Math.PI) * hw, c + (Math.sin((i / OVAL) * 2 * Math.PI) * (y1 - y0)) / 2]);
  }
  const p: V2[] = [[o.x - hw, y0], [o.x + hw, y0]];
  if (!o.top || o.top === 'flat') return [...p, [o.x + hw, y1], [o.x - hw, y1]];
  const n = o.w > 2 ? STEPS * 2 : STEPS;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    if (o.top === 'round') p.push([o.x + Math.cos(u * Math.PI) * hw, y1 - hw + Math.sin(u * Math.PI) * hw]);
    else if (o.top === 'seg') p.push([o.x + hw - 2 * hw * u, y1 - hw * 0.36 * (2 * u - 1) ** 2]);
    else {
      const s = u < 0.5 ? 1 : -1;
      const v = u < 0.5 ? u * 2 : 2 - u * 2;
      // arc centres off the axis, in half widths
      const e = o.top === 'blunt' ? 0.41 : 1;
      const a = v * Math.acos(e / (1 + e));
      p.push([o.x + s * hw * ((1 + e) * Math.cos(a) - e), y1 - hw * Math.sqrt(1 + 2 * e) + (1 + e) * hw * Math.sin(a)]);
    }
  }
  return p;
}

const area = (p: V2[]) => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0) / 2;

interface Triangles { pos: Growing; col: Growing; uv: Growing; nor: Growing; soft: Growing }
const triangles = (): Triangles => ({ pos: new Growing(Float32Array), col: new Growing(Float32Array), uv: new Growing(Float32Array), nor: new Growing(Float32Array), soft: new Growing(Float32Array) });
export const blank = (): Partial<Record<Finish, Triangles>> => ({});
export interface Raw { pos: Float32Array; col: Float32Array; uv: Float32Array; nor: Float32Array }

/** Collects coloured triangles, written in nested frames, into one mesh per finish. */
export class Kit {
  protected buf = blank();
  private readonly crowns = [blank(), blank()];

  /** The same silhouette in both views. Presswork and folded edges only within about 1 cm per pixel. */
  crown(draw: (close: boolean) => void) {
    const saved = this.buf;
    for (const [i, buf] of this.crowns.entries()) {
      this.buf = buf;
      draw(i === 1);
    }
    this.buf = saved;
  }
  protected m = new THREE.Matrix4();
  protected flip = false;
  private n = 0;
  protected soft = 0;

  /** faces drawn inside that meet at less than `deg` degrees share their shading */
  smooth(draw: () => void, deg = 40) {
    const keep = this.soft;
    this.soft = Math.cos((deg * Math.PI) / 180);
    draw();
    this.soft = keep;
  }

  private readonly written: Written[] = [];
  /** a slab with writing on it */
  inscribe(e: Epitaph) {
    this.written.push({ ...e, at: this.m.clone() });
  }

  protected frame(): number[] {
    return this.m.elements;
  }
  /** repeatable value in 0..1 */
  rnd() {
    const k = Math.sin(++this.n * 12.9898) * 43758.5453;
    return k - Math.floor(k);
  }
  /** draws in a frame at x, y, z turned by ry about the vertical */
  at(x: number, y: number, z: number, ry: number, draw: () => void, s: number | V3 = 1) {
    const keep = this.m;
    const flip = this.flip;
    const v = typeof s === 'number' ? [s, s, s] : s;
    this.m = keep.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(v[0], v[1], v[2])));
    if (v[0] * v[1] * v[2] < 0) this.flip = !flip;
    draw();
    this.m = keep;
    this.flip = flip;
  }
  /** the same again, mirrored left to right */
  both(draw: () => void) {
    draw();
    this.at(0, 0, 0, 0, draw, [-1, 1, 1]);
  }
  /** one frame per edge of a plan (x, z), centred on the edge, +z outward; the outside is on the right of a path running toward +x */
  edges(path: V2[], closed: boolean, draw: (length: number, i: number) => void) {
    const p = closed && area(path) > 0 ? [...path].reverse() : path;
    for (let i = 0; i < p.length - (closed ? 0 : 1); i++) {
      const [x0, z0] = p[i];
      const [x1, z1] = p[(i + 1) % p.length];
      this.at((x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(z0 - z1, x1 - x0), () => draw(Math.hypot(x1 - x0, z1 - z0), i));
    }
  }
  /** n frames around an upright axis at distance r */
  ring(n: number, r: number, draw: (i: number) => void, turn = 0) {
    for (let i = 0; i < n; i++) {
      const a = turn + (i / n) * 2 * Math.PI;
      this.at(Math.sin(a) * r, 0, Math.cos(a) * r, a, () => draw(i));
    }
  }

  /** `nor`: normals of the corners for curved surfaces; without them the face is flat */
  tri(t: Tint, a: V3, b: V3, c: V3, light = 1, uv?: [V2, V2, V2], nor?: [V3, V3, V3]) {
    const pointer = t.startsWith('minute#') || t.startsWith('hour#');
    const { finish, rgb } = read(pointer ? t.slice(t.indexOf('#')) : t);
    const o = (this.buf[finish] ??= triangles());
    if (pointer) handCorner(o.pos, o.pos.length / 3, t.startsWith('minute'));
    o.soft.one(nor ? 0 : this.soft);
    const e = this.m.elements;
    const p = this.flip ? [a, c, b] : [a, b, c];
    const q: number[] = [];
    for (const [x, y, z] of p) q.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
    for (let i = 0; i < 9; i += 3) {
      o.pos.three(q[i], q[i + 1], q[i + 2]);
      o.col.three(rgb[0] * light, rgb[1] * light, rgb[2] * light);
    }
    const [ux, uy, uz, vx, vy, vz] = [q[3] - q[0], q[4] - q[1], q[5] - q[2], q[6] - q[0], q[7] - q[1], q[8] - q[2]];
    let [nx, ny, nz] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    if (nor) {
      for (const [x, y, z] of this.flip ? [nor[0], nor[2], nor[1]] : nor) {
        const [r, s, w] = [e[0] * x + e[4] * y + e[8] * z, e[1] * x + e[5] * y + e[9] * z, e[2] * x + e[6] * y + e[10] * z];
        const k = Math.hypot(r, s, w) || 1;
        o.nor.three(r / k, s / k, w / k);
      }
    } else for (let i = 0; i < 3; i++) o.nor.three(nx, ny, nz);
    if (uv) {
      const w = this.flip ? [uv[0], uv[2], uv[1]] : uv;
      for (const [u, v] of w) o.uv.two(u, v);
      return;
    }
    // u runs level along the face, v up it
    const h = Math.hypot(nx, nz);
    const [a0, a2] = h < 1e-4 ? [1, 0] : [nz / h, -nx / h];
    let [b0, b1, b2] = [ny * a2, nz * a0 - nx * a2, -ny * a0];
    if (b1 < 0) [b0, b1, b2] = [-b0, -b1, -b2];
    for (let i = 0; i < 9; i += 3) o.uv.two(q[i] * a0 + q[i + 2] * a2, q[i] * b0 + q[i + 1] * b1 + q[i + 2] * b2);
  }
  /** sides that make a circle of radius r look round close up, at least `least` */
  round(r: number, least = 7) {
    const e = this.m.elements;
    return Math.max(least, Math.min(56, Math.round(26 * Math.sqrt(r * Math.hypot(e[0], e[1], e[2])))));
  }
  quad(t: Tint, a: V3, b: V3, c: V3, d: V3, light = 1) {
    this.tri(t, a, b, c, light);
    this.tri(t, a, c, d, light);
  }
  /** Joinery mounted on the recessed fill of a rectangular door. */
  doorFields(o: Opening, wood: Tint, trim: Tint, count: 2 | 3, single = false) {
    const z = -(o.deep ?? 0), top = o.y + o.h, half = o.w/2;
    this.box('#a69b8b', o.x-half, o.x+half, o.y-0.1, o.y+0.055, z, 0.09);
    if (!single) this.box(trim, o.x-0.028, o.x+0.028, o.y+0.055, top, z, z+0.06);
    for (const side of single ? [0] : [-1,1]) {
      const x = o.x + side*half/2, r = (single ? half : half/2)-0.09;
      const heights = count === 2 ? [o.y+0.16, o.y+0.92, top-0.06] : [o.y+0.16, o.y+0.94, top-0.74, top-0.06];
      for (let i=1; i<heights.length; i++) {
        const a = heights[i-1], b = heights[i]-0.08;
        this.box(trim, x-r, x+r, a, b, z, z+0.025);
        this.box(wood, x-r+0.04, x+r-0.04, a+0.04, b-0.04, z+0.025, z+0.052);
      }
      const u = o.x + (single ? half-0.05 : side*0.063);
      this.box('#372f24', u-0.023, u+0.023, o.y+0.89, o.y+1.12, z, z+0.04);
      this.box('gilt:#a78952', u-0.019, u+0.019, o.y+0.98, o.y+1.06, z+0.04, z+0.11);
    }
  }

  box(t: Tint, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, light = 1) {
    this.quad(t, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], light);
    this.quad(t, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], light);
    this.quad(t, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], light);
    this.quad(t, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], light);
    this.quad(t, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], light);
    this.quad(t, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], light);
  }

  /** flat front in the x, y plane with holes */
  sheet(t: Tint, outer: V2[], holes: V2[][], z: number, light = 1) {
    const all = [outer, ...holes];
    const flat = all.flat();
    const starts: number[] = [];
    all.slice(0, -1).reduce((s, r) => { starts.push(s + r.length); return s + r.length; }, 0);
    const ix = earcut(flat.flat(), holes.length ? starts : undefined);
    for (let i = 0; i < ix.length; i += 3) {
      const [a, b, c] = [flat[ix[i]], flat[ix[i + 1]], flat[ix[i + 2]]];
      const ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
      this.tri(t, [...a, z], [...(ccw ? b : c), z], [...(ccw ? c : b), z], light);
    }
  }
  /** solid with an outline in the x, y plane between z0 and z1 */
  slab(t: Tint, o: V2[], z0: number, z1: number, back = false) {
    const p = area(o) < 0 ? [...o].reverse() : o;
    this.sheet(t, p, [], z1);
    if (back) this.at(0, 0, z0, Math.PI, () => this.sheet(t, p.map(([x, y]): V2 => [-x, y]).reverse(), [], 0));
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      this.quad(t, [...a, z1], [...a, z0], [...b, z0], [...b, z1]);
    });
  }
  /** wall front at z with openings cut through it; pass `outer` for a gable or other shape */
  wall(t: Tint, x0: number, x1: number, y0: number, y1: number, z: number, holes: Opening[] = [], outer?: V2[]) {
    this.sheet(t, outer ?? [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], holes.map((o) => outline(o)), z);
    for (const o of holes) this.inset(t, o, z);
  }
  /** reveal, pane and bars of an opening behind a wall front at z */
  inset(t: Tint, o: Opening, z: number) {
    const p = outline(o);
    const zi = z - (o.deep ?? 0.45);
    this.smooth(() => p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      this.quad(t, [...a, zi], [...a, z], [...b, z], [...b, zi], 0.86);
    }));
    if (o.fill === null) return;
    this.sheet(o.fill ?? 'glass:#39444d', p, [], zi);
    if (!o.bars) return;
    const [nx, ny] = o.bars;
    const w = 0.045;
    const bar = o.bar ?? '#8f8a7e';
    // the ends of the bars disappear behind the wall front beside an arched head
    for (let i = 1; i < nx; i++) {
      const x = o.x - o.w / 2 + (i * o.w) / nx;
      this.box(bar, x - w, x + w, o.y, o.y + o.h - (o.top && o.top !== 'flat' ? Math.abs(x - o.x) * 0.5 : 0), zi, zi + 0.07);
    }
    for (let j = 1; j < ny; j++) {
      const y = o.y + (j * o.h) / ny;
      this.box(bar, o.x - o.w / 2, o.x + o.w / 2, y - w, y + w, zi, zi + 0.07);
    }
  }
  /** raised band of width b around an opening, optionally open at the foot */
  surround(t: Tint, o: Opening, b: number, z0: number, z1: number, foot = false) {
    const i = outline(o);
    const e = outline(o, b);
    this.smooth(() => i.forEach((a, k) => {
      if (!foot && k === 0 && o.top !== 'oval') return;
      const n = (k + 1) % i.length;
      this.quad(t, [...a, z1], [...e[k], z1], [...e[n], z1], [...i[n], z1]);
      this.quad(t, [...e[k], z1], [...e[k], z0], [...e[n], z0], [...e[n], z1]);
      this.quad(t, [...i[n], z1], [...i[n], z0], [...a, z0], [...a, z1]);
    }));
  }

  /** degrees up to which the faces of a moulding turn softly into each other */
  protected fold = 13;
  /** profile of (projection, height) points, bottom to top, swept with mitred corners along a plan path (x, z) */
  mould(t: Tint, path: V2[], prof: V2[], closed = false, light = 1) {
    const p = closed && area(path) > 0 ? [...path].reverse() : path;
    const N = p.length;
    const nor = (i: number): V2 => {
      const [a, b] = [p[(i + N) % N], p[(i + 1 + N) % N]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    };
    const mit = p.map((_, i): V2 => {
      const a = nor(!closed && i === 0 ? 0 : i - 1);
      const b = nor(!closed && i === N - 1 ? i - 1 : i);
      const k = Math.max(0.3, 1 + a[0] * b[0] + a[1] * b[1]);
      return [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
    });
    const q = (i: number, j: number): V3 => [p[i][0] + mit[i][0] * prof[j][0], prof[j][1], p[i][1] + mit[i][1] * prof[j][0]];
    this.smooth(() => {
      for (let i = 0; i < N - (closed ? 0 : 1); i++)
        for (let j = 0; j + 1 < prof.length; j++) this.quad(t, q(i, j), q((i + 1) % N, j), q((i + 1) % N, j + 1), q(i, j + 1), light);
    }, this.fold);
    if (closed) return;
    for (let j = 1; j + 1 < prof.length; j++) {
      this.tri(t, q(0, 0), q(0, j), q(0, j + 1), light);
      this.tri(t, q(N - 1, 0), q(N - 1, j + 1), q(N - 1, j), light);
    }
  }
  /** flat or sloping polygon seen from above */
  roof(t: Tint, p: V3[], light = 1) {
    const ix = earcut(p.flatMap(([x, , z]) => [x, z]));
    for (let i = 0; i < ix.length; i += 3) {
      const [a, b, c] = [p[ix[i]], p[ix[i + 1]], p[ix[i + 2]]];
      const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
      this.tri(t, a, up ? b : c, up ? c : b, light);
    }
  }
  /** horizontal polygon on a plan path */
  deck(t: Tint, path: V2[], y: number) {
    this.roof(t, path.map(([x, z]): V3 => [x, y, z]));
  }

  /** Stone supports have bearing faces even where a narrower shaft or a figure stands on them.
   * Return to the axis in the profile so the cap uses the same rings at every detail level.
   * Keep hollow work (pipes, galleries and shells) on lathe. */
  solidLathe(t: Tint, prof: V2[], x = 0, z = 0, seg = 12, s: V2 = [1, 1], turn = 0) {
    const bottom = prof[0], top = prof[prof.length - 1];
    const closed = prof.slice();
    if (bottom[0] > 0) closed.unshift([0, bottom[1]]);
    if (top[0] > 0) closed.push([0, top[1]]);
    this.lathe(t, closed, x, z, seg, s, turn);
  }
  /** surface of revolution from (radius, height) points, bottom to top; `s` stretches it along x and z. With a turn or four sides it is a prism of `seg` sides, else round. */
  lathe(t: Tint, prof: V2[], x = 0, z = 0, seg = 12, s: V2 = [1, 1], turn = 0) {
    const R = Math.max(...prof.map((p) => p[0])) * (s[0] + s[1]) * 0.5;
    const soft = seg > 4 && turn === 0;
    if (soft) seg = this.round(R, seg);
    const ring = Array.from({ length: seg + 1 }, (_, k): V2 => { const a = turn + (k / seg) * 2 * Math.PI; return [Math.sin(a), Math.cos(a)]; });
    const q = (r: number, y: number, k: number): V3 => [x + ring[k][0] * r * s[0], y, z + ring[k][1] * r * s[1]];
    const pitch = t.startsWith('sheet:') ? 0.625 : 1;
    const du = pitch * Math.max(1, Math.round(2 * Math.PI * R / pitch)) / seg;
    const slope = prof.slice(1).map(([r1, y1], j): V2 => { const [r0, y0] = prof[j]; const l = Math.hypot(r1 - r0, y1 - y0) || 1; return [(y1 - y0) / l, (r0 - r1) / l]; });
    /** normal at the lower (e = 0) or upper end of piece j, shared with the next piece unless there is an edge */
    const at = (j: number, e: number): V2 => {
      const [a, b] = [slope[j], slope[e ? j + 1 : j - 1]];
      return b && a[0] * b[0] + a[1] * b[1] > 0.55 ? [a[0] + b[0], a[1] + b[1]] : a;
    };
    const nor = ([a, b]: V2, k: number): V3 => [(ring[k][0] * a) / s[0], b, (ring[k][1] * a) / s[1]];
    let v = 0;
    for (let j = 0; j + 1 < prof.length; j++) {
      const [r0, y0] = prof[j];
      const [r1, y1] = prof[j + 1];
      const w = v + Math.hypot((r1 - r0) * (s[0] + s[1]) / 2, y1 - y0);
      const [lo, hi] = [at(j, 0), at(j, 1)];
      for (let i = 0; i < seg; i++) {
        const [u0, u1] = [i * du, (i + 1) * du];
        if (r0 > 0) this.tri(t, q(r0, y0, i), q(r0, y0, i + 1), q(r1, y1, i + 1), 1, [[u0, v], [u1, v], [u1, w]], soft ? [nor(lo, i), nor(lo, i + 1), nor(hi, i + 1)] : undefined);
        if (r1 > 0) this.tri(t, q(r0, y0, i), q(r1, y1, i + 1), q(r1, y1, i), 1, [[u0, v], [u1, w], [u0, w]], soft ? [nor(lo, i), nor(hi, i + 1), nor(hi, i)] : undefined);
      }
      v = w;
    }
  }
  ball(t: Tint, c: V3, r: V3 | number, seg = 8) {
    const [a, b, d] = typeof r === 'number' ? [r, r, r] : r;
    const n = this.round(Math.max(a, b, d), seg);
    const rows = Math.max(4, n >> 1);
    this.at(c[0], c[1], c[2], 0, () => this.lathe(t, Array.from({ length: rows + 1 }, (_, j): V2 => [j === 0 || j === rows ? 0 : Math.sin((j / rows) * Math.PI), -Math.cos((j / rows) * Math.PI) * b]), 0, 0, n, [a, d]));
  }
  limb(t: Tint, a: V3, b: V3, r0: number, r1 = r0, seg = 6) {
    if (Math.max(r0, r1) > 0.03) seg = this.round(Math.max(r0, r1), seg);
    const D: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = Math.hypot(...D) || 1;
    const X = new THREE.Vector3(-D[1], D[0], 0);
    if (X.lengthSq() < 1e-6) X.set(1, 0, 0);
    X.normalize();
    const Y = new THREE.Vector3(...D).divideScalar(l).cross(X);
    const lean = (r0 - r1) / l;
    const dir = Array.from({ length: seg + 1 }, (_, i): V3 => {
      const [c, s] = [Math.cos((i / seg) * 2 * Math.PI), Math.sin((i / seg) * 2 * Math.PI)];
      return [X.x * c + Y.x * s, X.y * c + Y.y * s, X.z * c + Y.z * s];
    });
    const nor = dir.map((d): V3 => [d[0] + (D[0] / l) * lean, d[1] + (D[1] / l) * lean, d[2] + (D[2] / l) * lean]);
    const q = (o: V3, r: number, i: number): V3 => [o[0] + dir[i][0] * r, o[1] + dir[i][1] * r, o[2] + dir[i][2] * r];
    for (let i = 0; i < seg; i++) {
      const [p, u, v, w] = [q(a, r0, i), q(a, r0, i + 1), q(b, r1, i + 1), q(b, r1, i)];
      this.tri(t, p, u, v, 1, undefined, [nor[i], nor[i + 1], nor[i + 1]]);
      this.tri(t, p, v, w, 1, undefined, [nor[i], nor[i + 1], nor[i]]);
      this.tri(t, a, u, p);
      this.tri(t, b, w, v);
    }
  }
  /** ridge tiles from a to b, each bedded a little askew and lapping over the one before */
  ridge(t: Tint, a: V3, b: V3, r: number) {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.42));
    const at = (u: number, off: V3): V3 => [a[0] + (b[0] - a[0]) * u + off[0], a[1] + (b[1] - a[1]) * u + off[1], a[2] + (b[2] - a[2]) * u + off[2]];
    for (let i = 0; i < n; i++) {
      const j = (k: number) => (chance(i + a[0] * 3.1 + b[2], k + b[0]) - 0.5) * 0.24 * r;
      const off: V3 = [j(1), j(2), j(3)];
      this.limb(t, at(i / n, off), at(Math.min(1, (i + 1.12) / n), [off[0] + j(4), off[1] + j(5), off[2] + j(6)]), r * 0.95 + j(7), r * 1.1 + j(8), 5);
    }
  }
  /** part of a flat ring in the x, y plane, angles from the right, counter-clockwise */
  arc(t: Tint, cx: number, cy: number, r0: number, r1: number, z0: number, z1: number, a0 = 0, a1 = Math.PI, n = 12) {
    n = Math.max(n, Math.ceil((this.round(r1) * Math.abs(a1 - a0)) / (2 * Math.PI)));
    const dir = Array.from({ length: n + 1 }, (_, i): V2 => { const a = a0 + ((a1 - a0) * i) / n; return [Math.cos(a), Math.sin(a)]; });
    const at = (r: number, i: number): V2 => [cx + dir[i][0] * r, cy + dir[i][1] * r];
    for (let i = 0; i < n; i++) {
      const [p, q, u, v] = [at(r0, i), at(r1, i), at(r1, i + 1), at(r0, i + 1)];
      const [a, b]: V3[] = [[...dir[i], 0], [...dir[i + 1], 0]];
      const [c, d]: V3[] = [[-a[0], -a[1], 0], [-b[0], -b[1], 0]];
      if (r0 > 0) this.quad(t, [...p, z1], [...q, z1], [...u, z1], [...v, z1]);
      else this.tri(t, [...p, z1], [...q, z1], [...u, z1]);
      this.tri(t, [...q, z1], [...q, z0], [...u, z0], 1, undefined, [a, a, b]);
      this.tri(t, [...q, z1], [...u, z0], [...u, z1], 1, undefined, [a, b, b]);
      if (r0 <= 0) continue;
      this.tri(t, [...v, z1], [...v, z0], [...p, z0], 1, undefined, [d, d, c]);
      this.tri(t, [...v, z1], [...p, z0], [...p, z1], 1, undefined, [d, c, c]);
    }
  }

  // ---------------------------------------------------------------- classical members

  /** pilaster centred on x with base and capital */
  pilaster(t: Tint, x: number, y0: number, y1: number, w: number, z: number, d: number, order: 'ionic' | 'corinth' | 'tuscan' = 'tuscan', cap: Tint = t) {
    const h = order === 'corinth' ? w * 1.05 : order === 'ionic' ? w * 0.55 : w * 0.4;
    this.box(t, x - w * 0.58, x + w * 0.58, y0, y0 + w * 0.28, z, z + d + 0.1);
    this.box(t, x - w / 2, x + w / 2, y0 + w * 0.28, y1 - h, z, z + d);
    this.box(cap, x - w * 0.62, x + w * 0.62, y1 - h * 0.18, y1, z, z + d + 0.16);
    if (order === 'tuscan') {
      this.box(cap, x - w * 0.55, x + w * 0.55, y1 - h * 0.45, y1 - h * 0.18, z, z + d + 0.08);
      this.box(cap, x - w * 0.54, x + w * 0.54, y1 - h, y1 - h * 0.8, z, z + d + 0.05);
      return;
    }
    const f = z + d;
    if (order === 'ionic') {
      this.box(cap, x - w * 0.5, x + w * 0.5, y1 - h, y1 - h * 0.18, z, f + 0.05, 0.92);
      for (const s of [-1, 1]) this.volute(cap, x + s * w * 0.47, y1 - h * 0.62, h * 0.46, z, f + 0.2, s);
      this.box(cap, x - w * 0.34, x + w * 0.34, y1 - h * 0.34, y1 - h * 0.18, z, f + 0.15);
      // egg and dart between the volutes
      const n = 3;
      for (let i = 0; i < n; i++) this.ball(cap, [x + ((i + 0.5) / n - 0.5) * w * 0.62, y1 - h * 0.52, f + 0.05], [w * 0.075, h * 0.17, 0.08]);
      return;
    }
    this.box(cap, x - w * 0.46, x + w * 0.46, y1 - h, y1 - h * 0.18, z, f + 0.02, 0.86);
    this.box(cap, x - w * 0.5, x + w * 0.5, y1 - h * 1.03, y1 - h * 0.97, z, f + 0.05);
    for (const [n, y, tall, out] of [[4, 0.97, 0.36, 0.08], [3, 0.9, 0.52, 0.11]])
      for (let i = 0; i < n; i++) this.leaf(cap, x + ((i + 0.5) / n - 0.5) * w * 0.98, y1 - h * y, f, (w / n) * 0.96, h * tall, out);
    for (const s of [-1, 1]) this.volute(cap, x + s * w * 0.46, y1 - h * 0.31, h * 0.15, z, f + 0.17, s, 1.4);
    this.ball(cap, [x, y1 - h * 0.12, f + 0.14], [w * 0.1, h * 0.11, 0.07]);
  }
  /** spiral on a disc of radius r in the x, y plane, its band coming in from above and winding down on the side `s` */
  volute(t: Tint, x: number, y: number, r: number, z0: number, z1: number, s: number, turns = 2.2) {
    const deep = Math.max(Math.min(0.06, r * 0.28), r * 0.07);
    const small = r < 0.22;
    if (small) this.disc(t, x, y, r * 0.97, z0, z1 - deep);
    else this.arc(t, x, y, 0, r * 0.97, z0, z1 - deep);
    const N = Math.round(turns * (small ? 11 : 16));
    const at = (i: number, e: number, z: number): V3 => {
      const u = i / N;
      const a = u * turns * 2 * Math.PI;
      const R = r * (1 - 0.8 * u ** 0.8) * e;
      return [x + s * Math.sin(a) * R, y + Math.cos(a) * R, z];
    };
    this.smooth(() => {
      for (let i = 0; i < N; i++) {
        const [a, b] = s > 0 ? [i, i + 1] : [i + 1, i];
        const w = 0.76;
        this.quad(t, at(b, w, z1), at(b, 1, z1), at(a, 1, z1), at(a, w, z1));
        this.quad(t, at(b, 1, z1), at(b, 1, z1 - deep), at(a, 1, z1 - deep), at(a, 1, z1));
        this.quad(t, at(a, w, z1), at(a, w, z1 - deep), at(b, w, z1 - deep), at(b, w, z1));
      }
    });
    if (!small) this.ball(t, [x, y, z1 - deep * 0.6], [r * 0.2, r * 0.2, deep]);
  }
  /** disc of a small scroll, its middle raised */
  private disc(t: Tint, x: number, y: number, r: number, z0: number, z1: number) {
    const n = 10;
    const at = (i: number, z: number, k = 1): V3 => [x + Math.cos((i / n) * 2 * Math.PI) * r * k, y + Math.sin((i / n) * 2 * Math.PI) * r * k, z];
    this.smooth(() => {
      for (let i = 0; i < n; i++) {
        this.quad(t, at(i, z1), at(i, z0), at(i + 1, z0), at(i + 1, z1));
        this.tri(t, at(i, z1), at(i + 1, z1), [x, y, z1 + r * 0.22]);
      }
    });
  }
  /** acanthus leaf w wide and h tall on a wall at z, its tip curling `out` */
  leaf(t: Tint, x: number, y: number, z: number, w: number, h: number, out: number) {
    const rows: V3[][] = [[0, 0.62, 0.02], [0.34, 0.92, 0.07], [0.7, 0.98, 0.5], [0.97, 0.56, 1.05], [0.86, 0.16, 1.25]].map(([v, b, o]) =>
      [-1, -0.5, 0, 0.5, 1].map((u): V3 => [x + u * w * 0.5 * b, y + v * h - Math.abs(u) * h * 0.06, z + o * out + 0.025 + (1 - Math.abs(u)) * 0.03 - (Math.abs(u) === 0.5 ? 0.012 : 0)])
    );
    this.smooth(() => {
      for (let j = 0; j + 1 < rows.length; j++)
        for (let i = 0; i < 4; i++) this.quad(t, rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]);
      for (let j = 0; j + 1 < rows.length; j++)
        for (const i of [0, 4]) {
          const [a, b] = [rows[j][i], rows[j + 1][i]];
          const [p, q]: V3[] = [[a[0], a[1], z], [b[0], b[1], z]];
          if (i) this.quad(t, a, p, q, b);
          else this.quad(t, p, a, b, q);
        }
    }, 60);
  }
  column(t: Tint, x: number, z: number, y0: number, y1: number, r: number, order: 'ionic' | 'corinth' | 'tuscan' = 'tuscan', seg = 10, cap: Tint = t) {
    const h = order === 'corinth' ? r * 2.4 : r * 1.1;
    this.box(t, x - r * 1.4, x + r * 1.4, y0, y0 + r * 0.4, z - r * 1.4, z + r * 1.4);
    this.lathe(t, [[r * 1.3, y0 + r * 0.4], [r * 1.3, y0 + r * 0.7], [r * 1.05, y0 + r * 0.9], [r, y0 + (y1 - y0) * 0.35], [r * 0.84, y1 - h], [r * 0.97, y1 - h + 0.03], [r * 0.97, y1 - h + 0.12], [r * 0.86, y1 - h + 0.14]], x, z, seg);
    if (order === 'corinth') {
      this.lathe(cap, [[r * 0.86, y1 - h + 0.1], [r * 0.9, y1 - h * 0.6], [r * 1.05, y1 - h * 0.3], [r * 1.3, y1 - h * 0.16]], x, z, 16);
      this.at(x, 0, z, 0, () => {
        for (const [y, tall, out, turn] of [[0.96, 0.42, 0.3, 0], [0.9, 0.62, 0.42, Math.PI / 8]])
          this.ring(8, r * 0.84, () => this.leaf(cap, 0, y1 - h * y, 0, r * 0.66, h * tall, r * out), turn);
        this.ring(4, r * 1.2, () => this.at(0, 0, 0, Math.PI / 2, () => { for (const s of [-1, 1]) this.at(0, 0, 0, s < 0 ? Math.PI : 0, () => this.volute(cap, 0, y1 - h * 0.31, h * 0.13, 0, r * 0.14, -s, 1.4)); }), Math.PI / 4);
      });
    } else {
      this.lathe(cap, [[r * 0.86, y1 - h + 0.1], [r * 1.2, y1 - r * 0.36]], x, z, seg);
      if (order === 'ionic') for (const s of [-1, 1]) this.limb(cap, [x + s * r * 1.15, y1 - r * 0.6, z - r * 1.15], [x + s * r * 1.15, y1 - r * 0.6, z + r * 1.15], r * 0.38, r * 0.38, 8);
    }
    this.box(cap, x - r * 1.35, x + r * 1.35, y1 - r * 0.36, y1, z - r * 1.35, z + r * 1.35);
  }
  balusters(t: Tint, x0: number, x1: number, y0: number, y1: number, z: number, step = 0.42, thick = 0.24) {
    const h = y1 - y0;
    const n = Math.max(1, Math.round((x1 - x0) / step));
    this.box(t, x0, x1, y0, y0 + h * 0.16, z - thick * 0.8, z + thick * 0.8);
    this.box(t, x0, x1, y1 - h * 0.17, y1, z - thick, z + thick);
    for (let i = 0; i < n; i++)
      this.lathe(t, [[0.1, y0 + h * 0.16], [0.075, y0 + h * 0.23], [0.15, y0 + h * 0.4], [0.12, y0 + h * 0.52], [0.07, y0 + h * 0.7], [0.12, y1 - h * 0.17]], x0 + ((i + 0.5) * (x1 - x0)) / n, z, 5);
  }
  /** triangular or segmental pediment on a cornice of thickness c; the field lies back at zf */
  pediment(t: Tint, field: Tint, x0: number, x1: number, y: number, h: number, zf: number, z1: number, c = 0.22, kind: 'tri' | 'seg' = 'tri') {
    const m = (x0 + x1) / 2;
    const w = (x1 - x0) / 2;
    const n = kind === 'tri' ? 2 : 20;
    const rise = (u: number) => (kind === 'tri' ? 1 - Math.abs(u) : 1 - u * u) * (h - c);
    const top = Array.from({ length: n + 1 }, (_, i): V2 => { const u = -1 + (2 * i) / n; return [m + u * w, y + c + rise(u)]; });
    this.box(t, x0, x1, y, y + c, zf - 0.3, z1);
    this.sheet(field, [[x1, y + c], ...[...top].reverse(), [x0, y + c]], [], zf);
    for (let i = 0; i < n; i++) {
      const [a, b] = [top[i], top[i + 1]];
      this.slab(t, [a, b, [b[0], b[1] + c], [a[0], a[1] + c]], zf - 0.3, z1, true);
      this.slab(t, [[a[0], a[1] - c * 0.8], [b[0], b[1] - c * 0.8], b, a], zf - 0.3, (zf + z1) / 2);
    }
  }
  /** scroll of radius r standing in the x, y plane; it unrolls toward `dir` along x */
  scroll(t: Tint, x: number, y: number, r: number, z0: number, z1: number) {
    this.volute(t, x, y, r, z0, z1, x < 0 ? -1 : 1, r > 0.8 ? 3 : 2.2);
  }
  /** Roman hour ring of a dial with radius r, strokes flat at depth z */
  numerals(t: Tint, x: number, y: number, z: number, r: number) {
    romanRing(x, y, z, r, (...q) => this.quad(t, ...q));
  }
  /** round dial with Roman numerals, a ring of minutes and tapering hands */
  clock(x: number, y: number, z: number, r: number, dial: Tint, marks: Tint, rim: Tint, ink: Tint = marks) {
    this.arc(dial, x, y, 0, r, z - 0.1, z + 0.06, 0, 2 * Math.PI, 48);
    this.arc(rim, x, y, r, r * 1.1, z - 0.1, z + 0.14, 0, 2 * Math.PI, 48);
    const f = z + 0.066;
    this.arc(marks, x, y, r * 0.952, r * 0.964, z, f, 0, 2 * Math.PI, 48);
    this.arc(marks, x, y, r * 0.895, r * 0.907, z, f, 0, 2 * Math.PI, 48);
    /** straight stroke in the frame of a mark standing at angle a, from and to in radii (across, outward) */
    const stroke = (a: number, [u0, v0]: V2, [u1, v1]: V2, w0: number, w1 = w0, at = f, t = marks) => {
      const [s, c] = [Math.sin(a), Math.cos(a)];
      const l = Math.hypot(u1 - u0, v1 - v0);
      const [nu, nv] = [(v1 - v0) / l, (u0 - u1) / l];
      const p = (u: number, v: number): V3 => [x + (s * v + c * u) * r, y + (c * v - s * u) * r, at];
      this.quad(t, p(u0 + nu * w0, v0 + nv * w0), p(u1 + nu * w1, v1 + nv * w1), p(u1 - nu * w1, v1 - nv * w1), p(u0 - nu * w0, v0 - nv * w0));
    };
    for (let i = 0; i < 60; i++) stroke((i / 30) * Math.PI, [0, 0.905], [0, 0.955], i % 5 ? 0.005 : 0.013);
    const [lo, hi] = [0.67, 0.86];
    const wide: Record<string, number> = { I: 0.05, V: 0.12, X: 0.125 };
    ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => {
      const a = (i / 6) * Math.PI;
      let u = -[...n].reduce((q, g) => q + wide[g], 0) / 2;
      for (const g of n) {
        const [b, e] = [u + 0.012, u + wide[g] - 0.012];
        const m = (b + e) / 2;
        if (g === 'I') stroke(a, [m, lo], [m, hi], 0.013);
        if (g === 'V') { stroke(a, [b + 0.008, hi], [m, lo], 0.015); stroke(a, [e, hi], [m, lo], 0.006); }
        if (g === 'X') { stroke(a, [b + 0.008, hi], [e - 0.008, lo], 0.015); stroke(a, [e, hi], [b, lo], 0.006); }
        u += wide[g];
      }
    });
    hands(this, ink, x, y, f + 0.03, r);
    this.arc(ink, x, y, 0, r * 0.06, f, f + 0.05, 0, 2 * Math.PI, 16);
  }
  /** ball and cross on a rod, h tall in all */
  cross(t: Tint, x: number, y: number, z: number, h: number, arms: 'latin' | 'double' = 'latin', orb: Tint = t) {
    this.at(x, y, z, 0, () => roofCross(this, t, orb, h, h * 0.14, arms));
  }
  urn(t: Tint, x: number, y: number, z: number, h: number) {
    this.lathe(t, [[0.2 * h, y], [0.2 * h, y + 0.06 * h], [0.09 * h, y + 0.14 * h], [0.24 * h, y + 0.42 * h], [0.26 * h, y + 0.58 * h], [0.15 * h, y + 0.66 * h], [0.2 * h, y + 0.72 * h], [0.08 * h, y + 0.85 * h], [0.1 * h, y + 0.92 * h], [0, y + h]], x, z, 16);
  }
  obelisk(t: Tint, x: number, y: number, z: number, h: number, w = h * 0.2) {
    this.box(t, x - w * 0.6, x + w * 0.6, y, y + h * 0.16, z - w * 0.6, z + w * 0.6);
    this.lathe(t, [[w * 0.62, y + h * 0.16], [w * 0.2, y + h * 0.9], [0, y + h]], x, z, 4, [1, 1], Math.PI / 4);
  }
  /** standing draped figure h tall, facing +z */
  figure(t: Tint, x: number, y: number, z: number, h: number, o: { turn?: number; reach?: V3; other?: V3; staff?: Tint; halo?: boolean; wings?: Tint; seated?: boolean; child?: boolean; book?: boolean } = {}) {
    this.at(x, y, z, o.turn ?? 0, () => {
      const s = o.seated ? 0.24 : 0;
      if (o.seated) {
        this.box(t, -0.17, 0.17, 0, 0.3, -0.2, 0.1);
        this.lathe(t, [[0.2, 0], [0.17, 0.2], [0.15, 0.32]], 0, 0.14, 8, [1, 0.8]);
        this.lathe(t, [[0.16, 0.26], [0.13, 0.4], [0.15, 0.52], [0.05, 0.63]], 0, 0, 8, [1, 0.75]);
      } else {
        this.lathe(t, [[0.17, 0], [0.16, 0.08], [0.13, 0.34], [0.145, 0.5], [0.115, 0.6], [0.145, 0.74], [0.12, 0.82], [0.045, 0.87]], 0, 0, 9, [1, 0.78]);
        this.limb(t, [0.07, 0.46, 0.06], [0.1, 0.02, 0.14], 0.06, 0.05);
        this.limb(t, [-0.14, 0.7, 0.03], [0.12, 0.42, 0.12], 0.045, 0.055);
        this.limb(t, [0.12, 0.42, 0.1], [0.17, 0.12, 0.04], 0.05, 0.02);
      }
      const at = (p: V3): V3 => [p[0], p[1] - s, p[2]];
      this.ball(t, at([0, 0.93, 0.015]), [0.055, 0.07, 0.06], 8);
      this.ball(t, at([0, 0.955, -0.02]), [0.064, 0.058, 0.06], 6);
      const r = o.reach ?? [0.22, 0.58, 0.16];
      const l = o.other ?? [-0.05, 0.56, 0.2];
      for (const [hand, k] of [[r, 1], [l, -1]] as Array<[V3, number]>) {
        const e: V3 = [(0.14 * k + hand[0]) / 2 + 0.06 * k, (0.79 + hand[1]) / 2 - 0.04, hand[2] / 2];
        this.limb(t, at([0.13 * k, 0.79, 0]), at(e), 0.046, 0.036, 5);
        this.limb(t, at(e), at(hand), 0.036, 0.024, 5);
      }
      if (o.staff) this.limb(o.staff, [r[0], -0.02 + s * 0.5, r[2] + 0.02], at([r[0], 1.08, r[2] - 0.03]), 0.013, 0.013, 4);
      if (o.book) this.box(t, l[0] - 0.05, l[0] + 0.07, l[1] - 0.02 - s, l[1] + 0.13 - s, l[2] - 0.02, l[2] + 0.02);
      if (o.halo) this.at(0, 0.98 - s, -0.03, 0, () => this.arc('gilt:#e0b040', 0, 0, 0.085, 0.11, -0.008, 0.008, 0, 2 * Math.PI, 12));
      if (o.child) this.figure(t, 0.2, 0, 0.1, 0.45);
      if (o.wings)
        for (const k of [-1, 1])
          for (let i = 0; i < 5; i++) {
            const a = 1.25 - i * 0.5;
            const b: V3 = [k * 0.05, 0.76 - i * 0.03 - s, -0.09];
            const d: V2 = [k * Math.cos(a) * 0.4, Math.sin(a) * 0.4];
            const e: V3 = [b[0] + d[0], b[1] + d[1], -0.18];
            const f: V3 = [b[0] + d[0] * 0.7 + d[1] * 0.16 * k, b[1] + d[1] * 0.7 - d[0] * 0.16 * k, -0.16];
            this.tri(o.wings, b, e, f);
            this.tri(o.wings, b, f, e);
          }
    }, h);
  }

  /** the triangles of each finish as plain numbers, whatever its name; empties the kit */
  protected raw(): Array<Raw & { finish: string }> {
    const all = Object.entries(this.buf).filter(([, t]) => t.pos.length);
    this.buf = blank();
    return all.map(([finish, { pos, col, uv, nor, soft }]) => {
      const at = pos.take() as Float32Array;
      return { finish, pos: at, col: col.take() as Float32Array, uv: uv.take() as Float32Array, nor: normals(at, nor.take(), soft.take()) as Float32Array };
    });
  }
  /** Empties the kit. */
  meshes(mats: Record<Finish, THREE.Material>): THREE.Mesh[] {
    const main = this.buf;
    const base = this.surfaces(mats);
    const parts = this.crowns.flatMap((buf, i) => {
      this.buf = buf;
      const meshes = this.surfaces(mats);
      for (const m of meshes) m.userData.lod = { block: 'crowns', ...(i ? { over: 0, upTo: 0.014 } : { over: 0.014 }) };
      return meshes;
    });
    this.buf = main;
    return [...base, ...parts];
  }
  private surfaces(mats: Record<Finish, THREE.Material>): THREE.Mesh[] {
    const slabs = this.written.splice(0);
    return [...(slabs.length ? writing(slabs) : []), ...FINISHES.filter((f) => this.buf[f]?.pos.length).map((f) => {
      const { pos, col, uv, nor, soft } = this.buf[f]!;
      const g = new THREE.BufferGeometry();
      const at = pos.take();
      g.setAttribute('position', new THREE.BufferAttribute(at, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col.take(), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(uv.take(), 2));
      g.setAttribute('normal', new THREE.BufferAttribute(normals(at, nor.take(), soft.take()), 3));
      const m = new THREE.Mesh(g, fitHands(pos, g, mats[f]));
      m.castShadow = m.receiveShadow = true;
      return m;
    })];
  }
}

/** the normals `out`; corners of soft faces average those of the neighbours that turn away by less than the faces allow */
function normals(pos: THREE.TypedArray, out: THREE.TypedArray, soft: THREE.TypedArray): THREE.TypedArray {
  const T = soft.length;
  let corners = 0;
  for (const limit of soft) if (limit) corners += 3;
  // corners of soft faces, sorted by position into chains
  // from already addresses the original positions. A second copy cost 24 bytes per corner.
  const limit = new Float32Array(corners);
  const from = new Int32Array(corners);
  const slot = new Int32Array(corners);
  const next = new Int32Array(corners);
  const size = 1 << Math.ceil(Math.log2(corners * 1.5 + 2));
  const head = new Int32Array(size).fill(-1);
  for (let t = 0, j = 0; t < T; t++) {
    if (!soft[t]) continue;
    for (let c = t * 9; c < t * 9 + 9; c += 3, j++) {
      const x = pos[c], y = pos[c + 1], z = pos[c + 2];
      from[j] = c;
      limit[j] = soft[t];
      const s = (slot[j] = (Math.imul(Math.round(x * 500), 73856093) ^ Math.imul(Math.round(y * 500), 19349663) ^ Math.imul(Math.round(z * 500), 83492791)) & (size - 1));
      next[j] = head[s];
      head[s] = j;
    }
  }
  free(soft);
  if (!corners) return out;
  const flat = out.slice();
  for (let i = 0; i < corners; i++) {
    const c = from[i];
    const px = pos[c], py = pos[c + 1], pz = pos[c + 2];
    const fx = flat[c], fy = flat[c + 1], fz = flat[c + 2];
    let x = 0, y = 0, z = 0;
    for (let j = head[slot[i]]; j >= 0; j = next[j]) {
      const g = from[j];
      if (Math.abs(pos[g] - px) + Math.abs(pos[g + 1] - py) + Math.abs(pos[g + 2] - pz) > 2e-3) continue;
      if (fx * flat[g] + fy * flat[g + 1] + fz * flat[g + 2] < Math.max(limit[i], limit[j])) continue;
      x += flat[g];
      y += flat[g + 1];
      z += flat[g + 2];
    }
    const l = Math.sqrt(x * x + y * y + z * z);
    if (l > 0) {
      out[c] = x / l;
      out[c + 1] = y / l;
      out[c + 2] = z / l;
    }
  }
  for (const a of [limit, from, slot, next, head, flat]) free(a);
  return out;
}

/** regular polygon plan with a flat side toward +z; r is the distance to the sides */
export const ngon = (n: number, r: number, x = 0, z = 0, turn = 0): V2[] =>
  Array.from({ length: n }, (_, i) => {
    const a = turn + ((i + 0.5) / n) * 2 * Math.PI;
    const k = r / Math.cos(Math.PI / n);
    return [x + Math.sin(a) * k, z + Math.cos(a) * k];
  });
export const rect = (x0: number, x1: number, z0: number, z1: number): V2[] => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];

/** cornice profile: `o` how far it stands out, from y0 to y1 */
export const cornice = (o: number, y0: number, y1: number): V2[] => {
  const h = y1 - y0;
  return [[0, y0], [o * 0.18, y0], [o * 0.22, y0 + h * 0.22], [o * 0.5, y0 + h * 0.42], [o * 0.55, y0 + h * 0.5], [o * 0.88, y0 + h * 0.5], [o * 0.88, y0 + h * 0.72], [o, y0 + h * 0.92], [o, y0 + h * 0.96], [0, y1]];
};
export const band = (o: number, y0: number, y1: number): V2[] => [[0, y0], [o, y0], [o, y1], [0, y1]];

/** arched frieze hanging below y across a wall `len` wide */
export function archFrieze(k: Kit, t: Tint, len: number, y: number, z: number, step = 0.7, cusps = false) {
  const n = Math.max(1, Math.round(len / step));
  const w = len / n;
  for (let i = 0; i < n; i++) {
    const x = -len / 2 + (i + 0.5) * w;
    k.arc(t, x, y - w * 0.5, w * 0.32, w * 0.5, z, z + 0.12, 0, Math.PI, 6);
    if (cusps) k.arc(t, x, y - w * 0.55, w * 0.1, w * 0.2, z, z + 0.1, 0, Math.PI, 4);
    k.box(t, x - w * 0.62, x - w * 0.38, y - w * 0.8, y - w * 0.45, z, z + 0.14);
  }
}
/** name plate with four small flags on a wall */
export function flags(k: Kit, x: number, y: number) {
  k.box('#efece4', x - 0.32, x + 0.32, y - 0.75, y - 0.1, 0, 0.08);
  for (const [a, b] of [[-0.75, -0.42], [-0.35, -0.12], [0.35, 0.12], [0.75, 0.42]]) {
    k.quad('#c23a30', [x + b, y - 0.1, 0.12], [x + b + 0.14, y - 0.1, 0.12], [x + a + 0.14, y + 0.75, 0.3], [x + a - 0.1, y + 0.75, 0.3]);
    k.quad('#c23a30', [x + a - 0.1, y + 0.75, 0.29], [x + a + 0.14, y + 0.75, 0.29], [x + b + 0.14, y - 0.1, 0.11], [x + b, y - 0.1, 0.11]);
    k.box('#f2efe8', x + (a + b) / 2 - 0.02, x + (a + b) / 2 + 0.1, y - 0.05, y + 0.65, 0.13, 0.23);
  }
}
/** small gabled dormer; origin at the foot of its front, the roof behind falls toward +z */
export function dormer(k: Kit, wall: Tint, roof: Tint, w: number, h: number, back: number) {
  k.box(wall, -w / 2, w / 2, -0.3, h, -back, 0);
  k.box('glass:#39444d', -w * 0.28, w * 0.28, h * 0.2, h * 0.85, 0, 0.03);
  k.box(wall, -0.03, 0.03, h * 0.2, h * 0.85, 0, 0.06);
  const [e, r] = [w / 2 + 0.12, h + w * 0.45];
  k.sheet(wall, [[-w / 2, h], [w / 2, h], [0, r - 0.05]], [], 0);
  for (const s of [-1, 1]) k.roof(roof, [[s * e, h - 0.1, 0.15], [0, r, 0.15], [0, r, -back], [s * e, h - 0.1, -back]]);
}

/** walls and roof of an annexe leaning on the church; plan as [x, z, roof height] */
export function lean(k: Kit, wall: Tint, roof: Tint, p: V3[], open: number[], draw?: (len: number, i: number, y: number) => void) {
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    if (open.includes(i)) return;
    k.edges([[a[0], a[1]], [b[0], b[1]]], false, (l) => {
      k.sheet(wall, [[-l / 2, 0.2], [l / 2, 0.2], [l / 2, b[2]], [-l / 2, a[2]]], [], 0);
      draw?.(l, i, Math.min(a[2], b[2]));
    });
  });
  const c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]);
  k.roof(roof, p.map(([x, z, y]): V3 => [x + Math.sign(x - c[0]) * 0.3, y, z + Math.sign(z - c[1]) * 0.2]));
}

/** Smooth texture that repeats every `metres`; `draw` paints on a white square canvas. */
export function pattern(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void, metres: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, size, size);
  draw(g, size);
  const t = smooth(new THREE.CanvasTexture(c));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / metres, 1 / metres);
  return t;
}
export function smooth<T extends THREE.Texture>(t: T): T {
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** repeatable value in 0..1 for a pair of numbers */
export const chance = (a: number, b: number) => {
  const k = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return k - Math.floor(k);
};
const grey = (v: number, a = 1) => `rgba(${v},${v},${v},${a})`;
/** Soft clouds of `n` by `m` patches over a w by h canvas, without a seam; `depth` is how dark or light they get at most. */
export function mottle(c: CanvasRenderingContext2D, w: number, h: number, n: number, m: number, depth: number, seed = 1) {
  const s = document.createElement('canvas');
  [s.width, s.height] = [n + 2, m + 2];
  const g = s.getContext('2d') as CanvasRenderingContext2D, all = g.createImageData(n + 2, m + 2);
  for (let j = 0, k = 0; j < m + 2; j++)
    for (let i = 0; i < n + 2; i++, k += 4) {
      const v = chance(((i + n - 1) % n) + seed * 17, ((j + m - 1) % m) + seed * 5) * 2 - 1;
      all.data[k] = all.data[k + 1] = all.data[k + 2] = v < 0 ? 0 : 255;
      all.data[k + 3] = Math.abs(v) * depth * 255;
    }
  g.putImageData(all, 0, 0);
  c.imageSmoothingEnabled = true;
  c.drawImage(s, -w / n, -h / m, w + (2 * w) / n, h + (2 * h) / m);
}
/** Squared stone in courses, drawn `px` pixels to the metre on w by h metres, seamless; blocks about `long` and `high` metres. */
export function ashlar(c: CanvasRenderingContext2D, w: number, h: number, px: number, long: number, high: number, o: { vary: number; joint: string; edge: string; line: number }) {
  const rows = Math.round(h / high);
  let y = 0;
  for (let r = 0; r < rows; r++) {
    const y1 = r === rows - 1 ? h : ((r + 1 + (chance(r, 3) - 0.5) * 0.35 * o.vary) * h) / rows;
    const start = chance(r, 5) * long;
    for (let x = start, i = 0; x < start + w - 0.01; i++) {
      let e = x + long * (1 + (chance(r * 7 + 1, i) - 0.5) * 1.1 * o.vary);
      if (e > start + w - long * 0.45) e = start + w;
      const k = chance(r * 13, i + 7);
      const tone = 1 - o.vary * (k < 0.1 ? 0.2 : k > 0.93 ? 0 : 0.03 + 0.1 * chance(i, r + 91));
      const warm = (chance(i + 5, r) - 0.5) * 9 * o.vary;
      for (const s of x + long * 2 > w ? [0, -w] : [0]) {
        const [a, b, d, q] = [(x + s) * px, y * px, (e - x) * px, (y1 - y) * px];
        c.fillStyle = `rgb(${255 * tone + warm},${255 * tone},${255 * tone - warm * 1.4})`;
        c.fillRect(a, b, d + 0.5, q + 0.5);
        c.fillStyle = o.edge;
        c.fillRect(a, b + o.line * px, d, o.line * px * 0.8);
        c.fillStyle = o.joint;
        c.fillRect(a, b, d, o.line * px);
        c.fillRect(a, b, o.line * px, q);
      }
      x = e;
    }
    y = y1;
  }
}
/** Beaver-tail tiles, `n` across and `m` up a square of `s` pixels. */
function beaverTails(c: CanvasRenderingContext2D, s: number, n: number, m: number) {
  const [w, h] = [s / n, s / m];
  // from the eaves up: every course covers the heads of the one below
  for (let r = m + 1; r >= 1; r--)
    for (let i = -1; i <= n; i++) {
      const x = (i + (r % 2) / 2) * w;
      const y = (r - 1) * h;
      const v = 214 + 41 * chance((i + n) % n, r % m);
      const tail = () => {
        c.beginPath();
        c.moveTo(x + w * 0.03, y - h);
        c.lineTo(x + w * 0.03, y + h * 0.72);
        c.quadraticCurveTo(x + w * 0.08, y + h, x + w * 0.5, y + h);
        c.quadraticCurveTo(x + w * 0.92, y + h, x + w * 0.97, y + h * 0.72);
        c.lineTo(x + w * 0.97, y - h);
      };
      tail();
      c.fillStyle = grey(v);
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.42)';
      c.lineWidth = w * 0.045;
      c.stroke();
    }
}
/** Sheet metal: standing seams `n` across, cross welts staggered. */
export function seams(c: CanvasRenderingContext2D, s: number, n: number) {
  const w = s / n;
  for (let i = 0; i < n; i++) {
    c.fillStyle = grey(238 + 17 * chance(i, 2));
    c.fillRect(i * w, 0, w, s);
  }
  mottle(c, s, s, 9, 5, 0.09, 3);
  mottle(c, s, s, 60, 14, 0.05, 4);
}

/** Materials shared by the churches; colours come from the vertices, the maps only add the grain of tiles, sheets and blocks. */
export function churchFinishes(): Record<Finish, THREE.MeshStandardMaterial> {
  const make = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84, ...o });
  const plaster = (c: CanvasRenderingContext2D, s: number) => {
    mottle(c, s, s, 5, 4, 0.035, 1);
    mottle(c, s, s, 23, 17, 0.03, 2);
    mottle(c, s, s, 170, 170, 0.05, 3);
  };
  const whiteJoints = (c: CanvasRenderingContext2D, s: number) => {
    const h = s / 8;
    for (let r = 0; r < 8; r++)
      for (let i = -1; i < 4; i++) {
        c.fillStyle = grey(200 + 12 * chance((i + 4) % 4, r));
        c.fillRect((i + (r % 2) / 2) * 2 * h + 1.5, r * h + 1.5, 2 * h - 3, h - 3);
      }
  };
  const leads = pattern(256, (c, s) => {
    // panes of 12 by 16 cm between lead, a little uneven
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 8; i++) {
        c.fillStyle = grey(226 + 29 * chance(i, j));
        c.fillRect((i * s) / 8, (j * s) / 6, s / 8 + 1, s / 6 + 1);
      }
    c.fillStyle = grey(70, 0.75);
    for (let i = 0; i < 8; i++) c.fillRect(((i + 0.5) * s) / 8 - 1, 0, 2.2, s);
    for (let j = 0; j < 6; j++) c.fillRect(0, ((j + 0.5) * s) / 6 - 1, s, 2.2);
  }, 0.96);
  const plain = make({ map: pattern(512, plaster, 4) });
  return {
    plain,
    rubble: make({ map: plain.map, defines: { G_MINERAL: rock.rubble } }),
    limestone: make({ map: plain.map, defines: { G_MINERAL: rock.limestone } }),
    tile: laidByHand(make({ map: pattern(1024, (c, s) => { beaverTails(c, s, 20, 24); mottle(c, s, s, 6, 5, 0.09, 6); }, 4) }), 20, 24, 0.8),
    sheet: laidByHand(make({ map: pattern(512, (c, s) => seams(c, s, 8), 5), roughness: 0.6, metalness: 0.05 }), 0, 0, 0.5),
    block: make({ defines: { G_MINERAL: rock.limestone }, map: pattern(1024, (c, s) => { ashlar(c, 6.4, 6.4, s / 6.4, 1.05, 0.46, { vary: 0.8, joint: grey(0, 0.2), edge: grey(255, 0.16), line: 0.011 }); mottle(c, s, s, 7, 5, 0.05, 1); mottle(c, s, s, 200, 200, 0.06, 5); }, 6.4) }),
    joint: make({ map: pattern(512, whiteJoints, 5.4) }),
    glass: make({ map: leads, emissiveMap: leads, roughness: 0.3, emissive: new THREE.Color('#ffbd5c'), emissiveIntensity: 0 }),
    gilt: make({ roughness: 0.23, metalness: 0.87, defines: { G_GILT: 1 } }),
  };
}

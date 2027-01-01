import * as THREE from 'three';
import { free } from '../../render/free';
import { Growing } from '../growing';
import type { Lod } from '../mergeStatic';
import { laidByHand } from '../roofSheets';
import { ashlar, band, blank, chance as hash, Kit, mottle, outline, pattern, seams, smooth, type Opening, type Tint, type V2, type V3 } from './churchKit';
import { type Bar, gableTracery, type Head, lightFoot, roseTracery, Tracery, windowTracery } from './domTracery';

/** Stone of the cathedral, "Stephansdom von Südwesten", Panoramax 76a721e3, 2026: grey-beige, darker where the rain does not reach */
export const WALL: Tint = 'block:#acaaa5';
export const TRIM: Tint = '#b3b0ab';
export const DEEP: Tint = '#86827b';
export const DARK: Tint = '#57534e';
export const HOLE: Tint = '#26262a';
/** undercut foliage keeps the old dark brown crust */
const LEAF: Tint = '#877d6f';
/** foliage of the great finials */
const FOIL: Tint = '#827d75';
/** single stones of the lower walls: limestone and sandstone of eight centuries, old and new ones side by side */
const MASONRY: Tint[] = ['#aeaaa1', '#a8a39a', '#b3afa7', '#a59d8f', '#aaa498', '#b8b1a2', '#9c968c', '#b0a48f', '#a7a5a0', '#938d83'];
const HALF = Math.PI / 2;
/** what lies behind openwork */
export const GLOOM: Tint = '#3a3631';
export const COPPER: Tint = 'sheet:#7fae9b';
export const GILT: Tint = 'gilt:#e8b83c';

/** Glazing: dark leaded glass, pale lozenges of the west chapels, small square panes, louvres. Each fills one upright strip of the glass texture. */
export type Pane = 'dark' | 'blue' | 'grid' | 'louvre';
const STRIPS: Pane[] = ['dark', 'blue', 'grid', 'louvre'];
const GLASS: Tint = 'glass:#ffffff';
/** height in metres after which the glass texture repeats */
const GLAZED = 2.7;

/** Unlike a plain Opening, this takes glass unless fill is null. A colour would leave a pane and a dark rim. */
export type Glazed = Opening & { fill?: null; lights?: number; pane?: Pane; /** colour laid over the pane */ tint?: Tint; splay?: number; hood?: boolean; head?: Head; /** height of the blind panels under the glass */ apron?: number; jamb?: Tint; /** what a stained window shows: old panes one above the other, a design over all lights, or only small pieces */ show?: 'panes' | 'design' | 'ground' };

/** part of a convex polygon between two uprights */
function strip(p: V2[], x0: number, x1: number): V2[] {
  const cut = (q: V2[], at: number, s: number) =>
    q.flatMap((a, i): V2[] => {
      const b = q[(i + 1) % q.length];
      const [u, v] = [(a[0] - at) * s, (b[0] - at) * s];
      const m: V2 = [at, a[1] + ((b[1] - a[1]) * u) / (u - v || 1)];
      return [...(u >= 0 ? [a] : []), ...(u > 0 !== v > 0 && u !== 0 && v !== 0 ? [m] : [])];
    });
  return cut(cut(p, x0, 1), x1, -1);
}

const cells = new Map<number, Bar[]>();
const fronts = new Map<string, Bar[]>();
/** ring with four foils, the pattern of the parapets */
const foiled = (r: number): Bar[] => {
  const k = Math.round(r * 100) / 100;
  let c = cells.get(k);
  if (!c) cells.set(k, (c = new Tracery(Math.max(0.06, k * 0.17)).foiled(0, 0, k, 4, Math.PI / 4, 1).bars));
  return c;
};

// ---------------------------------------------------------------- Gothic members

/** width in metres of the parts that only the close version has, and of those that the version between has as well */
const FINE = 0.061;
const COARSE = 0.15;
export type Level = 'near' | 'mid' | 'far';
/** stand-ins may stray this far from the true shape, in metres */
const STRAY: Record<Level, number> = { near: 0, mid: 0.05, far: 0.07 };
const LEVELS: Record<Level, Lod> = { near: { over: 0, upTo: FINE }, mid: { over: FINE, upTo: COARSE }, far: { over: COARSE } };
/** Side and height of the blocks into which the stonework is cut. The same for all levels: where one is still to come, the next one of the same block stands in for it. */
const BLOCK: V2 = [26, 32];

/** the same drawing at both levels, where the parts differ in themselves */
const both = (draw: () => void): [() => void, () => void] => [draw, draw];

/** the line without the points that lie closer than `off` to it */
function straighter(p: V2[], off: number): V2[] {
  if (p.length < 3) return p;
  const [[x0, y0], [x1, y1]] = [p[0], p[p.length - 1]];
  const l = Math.hypot(x1 - x0, y1 - y0);
  let [far, at] = [off, 0];
  for (let i = 1; i < p.length - 1; i++) {
    const [x, y] = [p[i][0] - x0, p[i][1] - y0];
    const d = l > 1e-6 ? Math.abs(x * (y1 - y0) - y * (x1 - x0)) / l : Math.hypot(x, y);
    if (d > far) [far, at] = [d, i];
  }
  return at ? [...straighter(p.slice(0, at + 1), off), ...straighter(p.slice(at), off).slice(1)] : [p[0], p[p.length - 1]];
}
const plainer = new Map<number, WeakMap<Bar[], Bar[]>>();
/** the same tracery for views from afar, without bars up to `least` wide; the others grow by `more` to make up for them */
const fewer = (list: Bar[], least: number, stray: number, more: number): Bar[] => {
  let known = plainer.get(least);
  if (!known) plainer.set(least, (known = new WeakMap()));
  let q = known.get(list);
  if (!q) known.set(list, (q = list.filter((b) => b.w > least).map((b) => ({ ...b, w: b.w * more, p: straighter(b.p, b.w > 0.05 ? stray : stray * 2) }))));
  return q;
};

/** a mesh cut into blocks, so that a view draws only those in it */
function blocks(m: THREE.Mesh, [side, height]: V2): Array<[string, THREE.Mesh]> {
  const from = m.geometry;
  const at = from.attributes.position.array;
  const cells = new Map<string, number[]>();
  for (let i = 0; i < at.length; i += 9) {
    const key = [Math.round(at[i] / side), Math.floor(at[i + 1] / height), Math.round(at[i + 2] / side)].join();
    const list = cells.get(key);
    if (list) list.push(i / 9);
    else cells.set(key, [i / 9]);
  }
  const parts = [...cells].map(([key, tris]): [string, THREE.Mesh] => {
    const g = new THREE.BufferGeometry();
    for (const [name, { array, itemSize }] of Object.entries(from.attributes) as Array<[string, THREE.BufferAttribute]>) {
      const n = itemSize * 3;
      const to = new Float32Array(tris.length * n);
      tris.forEach((t, k) => { for (let j = 0; j < n; j++) to[k * n + j] = array[t * n + j]; });
      g.setAttribute(name, new THREE.BufferAttribute(to, itemSize));
    }
    const part = new THREE.Mesh(g, m.material);
    part.castShadow = part.receiveShadow = true;
    return [key, part];
  });
  for (const a of Object.values(from.attributes)) free(a.array);
  return parts;
}

/** Kit with the cathedral's tracery and its recurring stonework */
export class DomKit extends Kit {
  private readonly twins: Record<Level, ReturnType<typeof blank>> = { near: blank(), mid: blank(), far: blank() };
  /** what goes on below the street and keeps its shape there */
  private readonly deepest = blank();
  protected level: Level | null = null;
  private get stray() {
    return STRAY[this.level!];
  }

  /** versions of the same thing: one for close up, one for afar and for shadows */
  either(near: () => void, far: () => void) {
    if (this.level) return this.level === 'near' ? near() : far();
    const whole = this.buf;
    for (const level of ['near', 'mid', 'far'] as const) {
      this.level = level;
      this.buf = this.twins[level];
      (level === 'near' ? near : far)();
    }
    this.level = null;
    this.buf = whole;
  }
  /** what stands in several places in the same way: for whoever keeps it only once, scripts/bake_dom_out.ts */
  again(_key: string, draw: () => void) {
    draw();
  }
  /** carvings that only a close view shows */
  /** what stands on the foot of a buttress; from near it is drawn otherwise, see geometry/dom/outKit.ts */
  shaft(_w: number, _depth: number, _o: { head: number; pin: number; saint?: number; extra?: [number, number, number, number] }, draw: () => void) {
    draw();
  }
  /** draws rooms behind openings, see `hall` */
  readonly hollow: boolean = false;
  /** what one sees through the three arches of a porch half as wide as `w`, their points at `top`; from afar darkness and boards */
  hall(w: number, top: number, _leaves: () => void) {
    const g = (w * 2) / 3;
    for (const i of [-1, 0, 1]) {
      this.box(HOLE, i * g - g * 0.32, i * g + g * 0.32, 0.2, top - 0.2, -1.58, -1.5);
      this.box('#4a3a2c', i * g - g * 0.26, i * g + g * 0.26, 0.2, 3.4, -1.5, -1.42);
    }
  }
  /** a bent rod */
  tube(t: Tint, p: V3[], r: number, seg = 6) {
    const step = Math.max(1, Math.round(p.length / 8));
    for (let i = 0; i + 1 < p.length; i += step) this.limb(t, p[i], p[Math.min(p.length - 1, i + step)], r, r, Math.min(seg, 4));
  }
  fine(draw: () => void) {
    this.either(draw, () => {});
  }
  /** stonework for a close view that starts well below y 0.2: where the street is lower more of it shows, and nothing is stretched down to it */
  sunk(draw: () => void) {
    if (this.level && this.level !== 'near') return;
    const { buf, level } = this;
    this.buf = this.deepest;
    this.level = 'near';
    draw();
    this.buf = buf;
    this.level = level;
  }
  meshes(mats: Parameters<Kit['meshes']>[0]): THREE.Mesh[] {
    const whole = this.buf;
    const list = super.meshes(mats);
    for (const level of ['near', 'mid', 'far', 'deepest'] as const) {
      this.buf = level === 'deepest' ? this.deepest : this.twins[level];
      const as = level === 'deepest' ? 'near' : level;
      for (const m of super.meshes(mats)) for (const [block, part] of blocks(m, BLOCK)) {
        part.userData.lod = { ...LEVELS[as], block };
        if (level === 'deepest') part.userData.rigid = true;
        list.push(part);
      }
    }
    this.buf = whole;
    return list;
  }
  /** the plain numbers of what is the same from everywhere, and of the versions of the rest; empties the kit */
  layers(): Array<{ level: Level | 'all'; parts: ReturnType<Kit['raw']> }> {
    const whole = { level: 'all' as const, parts: this.raw() };
    const twins = (['near', 'mid', 'far'] as const).map((level) => {
      this.buf = this.twins[level];
      const parts = this.raw();
      this.twins[level] = blank();
      return { level, parts };
    });
    this.buf = blank();
    return [whole, ...twins];
  }
  round(r: number, least = 7) {
    return this.level && this.level !== 'near' ? Math.max(Math.min(least, 5), Math.round(super.round(r, least) * 0.4)) : super.round(r, least);
  }
  /** from afar rods go, thin plates keep only their fronts and small blocks their fronts and tops */
  box(t: Tint, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, light = 1) {
    const [w, h, d] = [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)];
    const draw = () => super.box(t, x0, x1, y0, y1, z0, z1, light);
    const small = Math.max(w, h, d) < 0.6;
    if (Math.min(w, h) > FINE && d > FINE && !small) return draw();
    this.either(draw, () => {
      if (Math.min(w, h) <= (this.level === 'far' ? COARSE : FINE)) return;
      this.quad(t, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], light);
      if (d > FINE) this.quad(t, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], light);
    });
  }
  limb(t: Tint, a: V3, b: V3, r0: number, r1 = r0, seg = 6) {
    this.either(() => super.limb(t, a, b, r0, r1, seg), () => {
      if (this.level === 'mid' || Math.max(r0, r1) >= COARSE / 2) super.limb(t, a, b, r0, r1, 4);
    });
  }
  ridge(t: Tint, a: V3, b: V3, r: number) {
    // The overlap of neighbouring tiles is below the map's resolution.
    this.either(() => super.ridge(t, a, b, r), () => super.limb(t, a, b, r, r, 5));
  }
  arc(t: Tint, cx: number, cy: number, r0: number, r1: number, z0: number, z1: number, a0 = 0, a1 = Math.PI, n = 12) {
    const draw = (n: number) => super.arc(t, cx, cy, r0, r1, z0, z1, a0, a1, n);
    this.either(() => draw(n), () => {
      // Hairline rings of the clocks and frieze sit on continuous stone.
      if (this.level === 'far' && r1 - r0 < COARSE && z1 - z0 < COARSE) return;
      draw(Math.ceil(n / 3));
    });
  }
  mould(t: Tint, path: V2[], prof: V2[], closed = false, light = 1) {
    const draw = (p: V2[]) => super.mould(t, path, p, closed, light);
    this.either(() => draw(prof), () => draw(straighter(prof, this.stray)));
  }
  lathe(t: Tint, prof: V2[], x = 0, z = 0, seg = 12, s: V2 = [1, 1], turn = 0) {
    const draw = (p: V2[], n: number) => super.lathe(t, p, x, z, n, s, turn);
    if (seg <= 4 || turn) return draw(prof, seg);
    this.either(() => draw(prof, seg), () => draw(straighter(prof, this.stray), 5));
  }

  /** moulded bars standing out from the plane z */
  bars(t: Tint, list: Bar[], x: number, y: number, z: number, deep = 1, lean?: (y: number) => number) {
    this.either(() => this.moulded(t, list, x, y, z, deep, lean), () => this.moulded(t, this.level === 'mid' ? fewer(list, 0.035, this.stray, 1.1) : fewer(list, COARSE, this.stray, 1.1), x, y, z, deep, lean));
  }
  private moulded(t: Tint, list: Bar[], x: number, y: number, z: number, deep: number, lean?: (y: number) => number) {
    for (const { p, w, d } of list) {
      const n = p.length;
      const closed = n > 3 && Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) < 1e-6;
      const dir = (i: number): V2 => {
        const [a, b] = [p[i], p[i + 1]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      };
      const side = p.map((_, i): V2 => {
        const a = dir(i > 0 ? i - 1 : closed ? n - 2 : 0);
        const b = dir(i < n - 1 ? i : closed ? 0 : n - 2);
        const k = Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]);
        return [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
      });
      const top = z + d * deep;
      const h = w / 2;
      const f = w > 0.13 && this.level === 'near' ? w * 0.17 : 0;
      const q = (i: number, o: number, at: number): V3 => [x + p[i][0] + side[i][0] * o, y + p[i][1] + side[i][1] * o, at + (lean ? lean(p[i][1]) : 0)];
      const tilt = (h - f) / (d * deep);
      const nor = (i: number, s: number): V3 => [side[i][0] * s, side[i][1] * s, tilt];
      const mid = this.level === 'mid';
      // a flat bar has no flank in the shade
      const light = mid && w >= 0.09 ? 0.94 : 1;
      for (let i = 0; i + 1 < n; i++) {
        if (w < (this.level === 'near' ? 0.08 : mid && n === 2 ? 0.09 : 0.15)) {
          const [a, b, c, e] = [q(i, h, top), q(i, -h, top), q(i + 1, -h, top), q(i + 1, h, top)];
          const [u, v, s, r] = [nor(i, 1), nor(i, -1), nor(i + 1, -1), nor(i + 1, 1)];
          this.tri(t, a, b, c, light, undefined, [u, v, s]);
          this.tri(t, a, c, e, light, undefined, [u, s, r]);
          continue;
        }
        for (const s of [1, -1]) {
          const [a, b, c, e] = [q(i, s * h, z), q(i + 1, s * h, z), q(i + 1, s * f, top), q(i, s * f, top)];
          const [u, v] = [nor(i, s), nor(i + 1, s)];
          if (s < 0) { this.tri(t, a, b, c, 1, undefined, [u, v, v]); this.tri(t, a, c, e, 1, undefined, [u, v, u]); }
          else { this.tri(t, b, a, e, 1, undefined, [v, u, u]); this.tri(t, b, e, c, 1, undefined, [v, u, v]); }
        }
        if (f) this.quad(t, q(i, f, top), q(i, -f, top), q(i + 1, -f, top), q(i + 1, f, top));
      }
    }
  }
  /** panelled wall on a rectangle: n sunk lights with trefoil heads, under gablets if they are tall */
  blind(x0: number, x1: number, y0: number, y1: number, z: number, n = Math.max(1, Math.round((x1 - x0) / 0.95)), t: Tint = WALL) {
    if (!this.level) return this.either(...both(() => this.blind(x0, x1, y0, y1, z, n, t)));
    const far = this.level !== 'near';
    const l = (x1 - x0) / n;
    // The recess is shallower than a far pixel. Keep the entire bearing
    // face instead of subpixel strips standing in front of the backing.
    if (this.level === 'far') return this.quad(t, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], 0.9);
    const hw = l * 0.4;
    const back = z - Math.min(0.12, l * 0.16);
    const tall = y1 - y0 > l * 3.2;
    const spring = y1 - hw * 1.75 - l * (tall ? 0.75 : 0.14);
    this.quad(t, [x0, y0, back], [x1, y0, back], [x1, y1, back], [x0, y1, back], 0.84);
    const K = far ? 2 : 3;
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * l;
      for (const s of [-1, 1]) {
        const face = (a: V3, b: V3, d: V3, e: V3, tint: Tint, light = 1) => (s > 0 ? this.quad(tint, a, b, d, e, light) : this.quad(tint, b, a, e, d, light));
        const X = (v: number) => c + s * v;
        // upright and the reveal beside the panel
        face([X(hw), y0, z], [X(l / 2), y0, z], [X(l / 2), spring, z], [X(hw), spring, z], TRIM);
        face([X(hw), y0, back], [X(hw), y0, z], [X(hw), spring, z], [X(hw), spring, back], TRIM, 0.8);
        const on = (k: number): V2 => { const a = (k / K) * (Math.PI / 3); return [-hw + 2 * hw * Math.cos(a), spring + 2 * hw * Math.sin(a)]; };
        for (let k = 0; k < K; k++) {
          const [[a, b], [d, e]] = [on(k), on(k + 1)];
          const [u, v] = [k === 0 ? l / 2 : (l / 2) * (1 - k / K), (l / 2) * (1 - (k + 1) / K)];
          const [g, h] = [k === 0 ? spring : y1, y1];
          face([X(a), b, z], [X(u), g, z], [X(v), h, z], [X(d), e, z], TRIM);
          if (k === 0) s > 0 ? this.tri(TRIM, [X(u), g, z], [X(u), y1, z], [X(v), y1, z]) : this.tri(TRIM, [X(u), g, z], [X(v), y1, z], [X(u), y1, z]);
          if (!far) face([X(a), b, back], [X(a), b, z], [X(d), e, z], [X(d), e, back], TRIM, 0.68);
        }
        if (far) continue;
        // cusp of the trefoil
        const [p, q]: V2[] = [on(0.4), on(1.7)];
        const tip: V3 = [X(hw * 0.42), spring + hw * 0.62, z - 0.02];
        s > 0 ? this.tri(TRIM, tip, [X(p[0]), p[1], z - 0.02], [X(q[0]), q[1], z - 0.02]) : this.tri(TRIM, tip, [X(q[0]), q[1], z - 0.02], [X(p[0]), p[1], z - 0.02]);
      }
      if (tall) {
        const [f, a] = [spring + hw * 0.5, y1 - l * 0.16];
        this.bars(TRIM, [{ p: [[-l * 0.5, f], [0, a], [l * 0.5, f]], w: l * 0.1, d: 0.09 }], c, 0, z);
        this.finial(TRIM, c, a - 0.05, z + 0.05, l * 0.75);
      }
    }
  }
  /**
   * Courses of ashlar laid before the wall at z, every stone by itself: uneven in length, colour and depth, its edges worn round.
   * `skip`: [x0, x1, y0, y1] that stay free. `ends`: whether the stones turn a corner on the left and on the right.
   */
  masonry(x0: number, x1: number, y0: number, y1: number, z: number, o: { skip?: Array<[number, number, number, number]>; ends?: [boolean, boolean]; course?: number } = {}) {
    const { skip = [], ends = [false, false], course = 0.34 } = o;
    const e = this.frame();
    const seed = Math.round(e[12] * 7 + e[14] * 13 + z * 3 + x0 * 5);
    const chance = (i: number, j: number, k: number) => { const v = Math.sin((seed + i * 57.3 + j * 131.7 + k * 23.9) * 12.9898) * 43758.5453; return v - Math.floor(v); };
    this.sunk(() => {
      for (let y = y0, row = 0; y < y1 - 0.02; row++) {
        let top = y + course * (0.72 + 0.6 * chance(row, 0, 1));
        if (y1 - top < course * 0.6) top = y1;
        // what of the course is free
        let free: V2[] = [[x0, x1]];
        for (const [a, b, c, d] of skip) if (c < top - 0.01 && d > y + 0.01) free = free.flatMap(([u, v]): V2[] => [[u, Math.min(v, a)], [Math.max(u, b), v]].filter(([p, q]) => q - p > 0.03) as V2[]);
        for (const [from, to] of free) {
          let x = from;
          for (let i = Math.round(from * 3); x < to - 0.01; i++) {
            let end = x + course * (1.1 + 2 * chance(row, i, 2));
            if (to - end < course * 0.9) end = to;
            const c = chance(row, i, 3);
            const out = 0.019 + 0.011 * chance(row, i, 4) - (c > 0.94 ? 0.01 : 0);
            this.stone(MASONRY[Math.floor(chance(row, i, 5) * MASONRY.length)], x, end, y, top, z, out, 0.86 + 0.2 * c, x === x0 && ends[0], end === x1 && ends[1], (k) => chance(row, i, 6 + k));
            x = end;
          }
        }
        y = top;
      }
    });
  }
  /** one stone standing out from the plane z; its corners are knocked off a little, each differently */
  private stone(t: Tint, x0: number, x1: number, y0: number, y1: number, z: number, out: number, light: number, left: boolean, right: boolean, chance: (k: number) => number) {
    const j = 0.003;
    const [l, r] = [left ? x0 - 0.02 : x0 + j, right ? x1 + 0.02 : x1 - j];
    const w = (k: number) => 0.008 + 0.014 * chance(k);
    /** outlines at the joint, on the shoulder and on the face; round corners */
    const ring = (g: number, d: number): V3[] => {
      const [a, b, c, e] = [l + g * (left ? 1.2 : w(0) * 50), r - g * (right ? 1.2 : w(1) * 50), y0 + j + g * w(2) * 50, y1 - j - g * w(3) * 50];
      const q = Math.min(0.02, (e - c) * 0.2) * (0.5 + chance(4));
      return ([[a + q, c], [b - q, c], [b, c + q], [b, e - q], [b - q, e], [a + q, e], [a, e - q], [a, c + q]] as V2[]).map(([x, y]): V3 => [x, y, z + d]);
    };
    const rings = [ring(0, 0.004), ring(0.004, out * 0.75), ring(0.018, out)];
    this.smooth(() => {
      for (let i = 0; i < 2; i++) rings[i].forEach((a, k) => { const n = (k + 1) % 8; this.quad(t, a, rings[i][n], rings[i + 1][n], rings[i + 1][k], light); });
      const f = rings[2];
      this.quad(t, f[0], f[1], f[2], f[7], light);
      this.quad(t, f[7], f[2], f[3], f[6], light);
      this.quad(t, f[6], f[3], f[4], f[5], light);
    }, 50);
  }
  /** moulded foot of a wall along a plan path, `h` high and standing out by `o` */
  plinth(path: V2[], h: number, o: number, closed = false) {
    const y = 0.2 + h;
    // two set-offs, each a steep weathering over a roll and a hollow
    const roll = (at: number, out: number, r: number): V2[] => [0, 1, 2, 3, 4].map((i): V2 => { const a = -Math.PI / 2 + (i / 4) * Math.PI; return [out + r * Math.cos(a), at + r * Math.sin(a)]; });
    const prof: V2[] = [[o + 0.05, y - h * 0.5], ...roll(y - h * 0.4, o + 0.02, 0.035), [o - 0.02, y - h * 0.3], [o * 0.72, y - h * 0.24], [o * 0.66, y - 0.2], ...roll(y - 0.14, o * 0.66, 0.04), [o * 0.5, y - 0.08], [o * 0.2, y - 0.02], [0.02, y + 0.05]];
    if (!this.level) return this.either(...both(() => this.plinth(path, h, o, closed)));
    if (this.level !== 'near') return this.mould(TRIM, path, [[o + 0.04, 0.2], [o + 0.04, y - h * 0.35], [o * 0.66, y - h * 0.24], [o * 0.66, y - 0.1], [0, y + 0.05]], closed);
    this.sunk(() => {
      this.mould(TRIM, path, prof, closed);
      const wide = path.map((p) => [...p] as V2);
      this.edges(wide, closed, (l, i) => {
        const [a, b] = [closed || i > 0, closed || i < path.length - 2];
        // a stretch of a convex plan grows by what stands out before it
        const grow = o + 0.02;
        const turn = (at: boolean) => (at ? grow * 0.98 : 0);
        this.masonry(-l / 2 - turn(a), l / 2 + turn(b), -1.5, y - h * 0.5, grow, { course: 0.4, ends: [a, b] });
        this.quad(DEEP, [-l / 2 - turn(a), -1.5, grow], [l / 2 + turn(b), -1.5, grow], [l / 2 + turn(b), y - h * 0.5, grow], [-l / 2 - turn(a), y - h * 0.5, grow]);
        this.quad(TRIM, [-l / 2 - turn(a), y - h * 0.5, grow + 0.05], [l / 2 + turn(b), y - h * 0.5, grow + 0.05], [l / 2 + turn(b), y - h * 0.5, 0], [-l / 2 - turn(a), y - h * 0.5, 0]);
      });
    });
  }
  /** wall front at z with splayed tracery windows let into it */
  /** hollows and rolls of a jamb from the wall to the glass: [share of the splay, share of the depth] */
  protected jambs(size: number, far: boolean): V2[] {
    if (this.level === 'far') return [[1, 0], [0, 1]];
    return far
      ? [[1, 0], [0.72, 0.12], [0.45, 0.42], [0.18, 0.55], [0, 1]]
      : size > 0.3
      ? [[1, 0], [0.9, 0.07], [0.8, 0.05], [0.74, 0.2], [0.6, 0.27], [0.5, 0.25], [0.45, 0.42], [0.3, 0.5], [0.2, 0.48], [0.16, 0.7], [0, 1]]
      : [[1, 0], [0.74, 0.12], [0.6, 0.12], [0.5, 0.5], [0.24, 0.55], [0, 1]];
  }
  pierced(t: Tint, x0: number, x1: number, y0: number, y1: number, z: number, wins: Glazed[], outer?: V2[]) {
    if (!this.level) return this.either(...both(() => this.pierced(t, x0, x1, y0, y1, z, wins, outer)));
    const far = this.level !== 'near';
    /** from afar a third of the points of an arch */
    const line = (o: Glazed, b: number) => outline(o, b).filter((_, i) => !far || o.top === 'flat' || (o.top === 'oval' ? i % 3 === 0 : i < 2 || i % 3 === 2));
    this.sheet(t, outer ?? [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], wins.map((o) => line(o, o.splay ?? 0.4)), z);
    for (const o of wins) {
      const sp = o.splay ?? 0.4;
      const deep = o.deep ?? 0.8;
      const jamb = o.jamb ?? TRIM;
      // hollows and rolls of the jamb: [share of the splay, share of the depth]
      const steps = this.jambs(sp * deep, far);
      const rings = steps.map(([a, b]): [V2[], number] => [line(o, sp * a), z - deep * b]);
      for (let r = 0; r + 1 < rings.length; r++) {
        const [[a, za], [b, zb]] = [rings[r], rings[r + 1]];
        a.forEach((_, i) => {
          if (i === 0 && o.top !== 'oval' && r) return;
          const j = (i + 1) % a.length;
          if (i === 0 && o.top !== 'oval') return this.quad(jamb, [...rings[rings.length - 1][0][0], z - deep], [...a[0], za], [...a[1], za], [...rings[rings.length - 1][0][1], z - deep], 0.95);
          this.quad(jamb, [...b[i], zb], [...a[i], za], [...a[j], za], [...b[j], zb], r % 2 ? 0.9 : 0.74);
        });
      }
      if (o.fill !== null) this.pane(o, z - deep);
      if (o.hood !== false) {
        const p = outline(o, sp + 0.08);
        this.bars(TRIM, [{ p: [...p.slice(1), p[0]], w: 0.2, d: 0.15 }], 0, 0, z);
      }
    }
  }
  /** glass and tracery of a window without its reveal */
  pane(whole: Glazed, z: number) {
    const { apron = 0 } = whole;
    const o = { ...whole, y: whole.y + apron, h: whole.h - apron };
    if (apron) {
      this.blind(o.x - o.w / 2, o.x + o.w / 2, whole.y, o.y - 0.1, z + 0.12, o.lights);
      this.box(TRIM, o.x - o.w / 2, o.x + o.w / 2, o.y - 0.12, o.y, z, z + 0.3);
    }
    const n = o.top === 'oval' ? 1 : (o.lights ?? 2);
    const edge = outline(o);
    const at = STRIPS.indexOf(o.pane ?? 'dark');
    const l = o.w / n;
    const wide = Math.max(1, l / 0.95);
    for (let i = 0; i < n; i++) {
      const x0 = o.x - o.w / 2 + i * l;
      const p = strip(edge, x0, x0 + l);
      const uv = ([x, y]: V2): V2 => [(at + 0.04 + (0.92 * (x - x0)) / l) / STRIPS.length, (y / wide + i * 0.77) / GLAZED];
      for (let k = 1; k + 1 < p.length; k++) this.tri(o.tint ?? (o.pane === 'grid' ? 'glass:#7c7c7c' : GLASS), [...p[0], z], [...p[k], z], [...p[k + 1], z], 1, [uv(p[0]), uv(p[k]), uv(p[k + 1])]);
    }
    if (o.pane === 'louvre' && o.top !== 'gothic') return;
    if (o.top === 'oval') return this.bars(TRIM, roseTracery(o.w / 2), o.x, o.y + o.h / 2, z);
    if (o.top !== 'gothic') return this.bars(TRIM, Array.from({ length: n - 1 }, (_, i): Bar => ({ p: [[-o.w / 2 + (i + 1) * l, 0], [-o.w / 2 + (i + 1) * l, o.h]], w: 0.12, d: 0.12 })), o.x, o.y, z);
    const head = o.head ?? 'four';
    this.bars(TRIM, windowTracery(o.w, o.h, n, head), o.x, o.y + o.h - (o.w / 2) * Math.sqrt(3), z);
    // iron bars that carry the glass
    const top = o.h - (o.w / 2) * (Math.sqrt(3) - lightFoot(head, n));
    if (o.w > 1.2 && o.pane !== 'louvre') for (let y = 1.35; y < top - 0.5; y += 1.35) this.box('#2c2c2e', o.x - o.w / 2, o.x + o.w / 2, o.y + y - 0.02, o.y + y + 0.02, z, z + 0.035);
  }

  /** leaf crocket pointing along +z from the origin of the frame, ending in a bulge */
  bud(t: Tint, x: number, y: number, z: number, s: number): void {
    if (!this.level) return this.either(...both(() => this.bud(t, x, y, z, s)));
    if (this.level === 'far') {
      if (s >= COARSE * 3) this.sprig(t, x, y, z, s);
      return;
    }
    // large ones are bunches of leaves
    if (s > 0.42) {
      this.bud(t, x, y, z, s * 0.62);
      for (const e of [-1, 1]) this.bud(t, x + e * s * 0.26, y + s * 0.22, z + s * 0.2, s * 0.42);
      return this.bud(t, x, y + s * 0.42, z + s * 0.3, s * 0.42);
    }
    const root: V3 = [x, y - s * 0.16, z - s * 0.1];
    const tip: V3 = [x, y + s * 0.74, z + s * 0.8];
    this.either(
      () => {
        const N = s < 0.3 ? 3 : 4;
        const rim = Array.from({ length: N + 1 }, (_, i): { p: V3; n: V3 } => {
          const a = ((i + 0.5) / N) * Math.PI * 2;
          const [c, d] = [Math.cos(a), Math.sin(a)];
          return { p: [x + c * s * 0.41, y + (0.22 + d * 0.31) * s, z + (0.42 - d * 0.16) * s], n: [c, d * 0.9, 0.3] };
        });
        for (let i = 0; i < N; i++) {
          const [a, b] = [rim[i], rim[i + 1]];
          this.tri(t, root, b.p, a.p, 1, undefined, [[(a.n[0] + b.n[0]) / 2, (a.n[1] + b.n[1]) / 2, -0.2], b.n, a.n]);
          this.tri(t, a.p, b.p, tip, 1, undefined, [a.n, b.n, [0, 0.35, 1]]);
        }
      },
      () => this.sprig(t, x, y, z, s),
    );
  }
  /** what is left of a crocket from afar */
  private sprig(t: Tint, x: number, y: number, z: number, s: number) {
    const [root, tip]: V3[] = [[x, y + s * 0.12, z - s * 0.1], [x, y + s * 0.84, z + s * 0.76]];
    const [l, r]: V3[] = [[x - s * 0.4, y, z + s * 0.52], [x + s * 0.4, y, z + s * 0.52]];
    this.tri(t, root, tip, r, 1, undefined, [[0.5, 0.6, 0], [0.4, 0.5, 0.8], [1, 0.1, 0.4]]);
    this.tri(t, root, l, tip, 1, undefined, [[-0.5, 0.6, 0], [-1, 0.1, 0.4], [-0.4, 0.5, 0.8]]);
    this.tri(t, l, r, tip, 1, undefined, [[-0.8, 0, 0.6], [0.8, 0, 0.6], [0, 0.35, 1]]);
    this.tri(t, root, r, l);
  }
  /** cross-shaped flower of leaves on a stem, h tall */
  finial(t: Tint, x: number, y: number, z: number, h: number) {
    if (!this.level) return this.either(...both(() => this.finial(t, x, y, z, h)));
    this.at(x, y, z, 0, () => {
      if (h < 0.7 && this.level === 'far') return;
      if (h < 0.7) return this.lathe(t, [[0, 0], [h * 0.24, h * 0.5], [0, h]], 0, 0, 4);
      if (this.level !== 'near') {
        if (this.level === 'far') return super.lathe(t, [[0, 0], [h * 0.19, h * 0.52], [0, h]], 0, 0, 4);
        const big = h >= 1.5;
        this.lathe(t, big ? [[h * 0.1, 0], [h * 0.05, h * 0.72], [h * 0.085, h * 0.88], [0, h]] : [[h * 0.08, 0], [0, h]], 0, 0, 4);
        return this.ring(4, 0, () => {
          if (!big) return this.sprig(t, 0, h * 0.4, h * 0.05, h * 0.27);
          const leaf = (y: number, s: number) => this.bud(FOIL, 0, y, h * 0.06, s);
          leaf(h * 0.36, h * 0.38);
          leaf(h * 0.62, h * 0.28);
        });
      }
      if (h < 1.5) {
        this.lathe(t, [[h * 0.07, 0], [h * 0.09, h * 0.85], [0, h]], 0, 0, 4);
        return this.ring(4, 0, () => this.bud(t, 0, h * 0.4, h * 0.06, h * 0.25));
      }
      // moulded foot, two tiers of foliage, block on top
      this.lathe(t, [[h * 0.1, 0], [h * 0.075, h * 0.1], [h * 0.075, h * 0.24], [h * 0.12, h * 0.29], [h * 0.12, h * 0.33], [h * 0.06, h * 0.37], [h * 0.055, h * 0.8], [h * 0.085, h * 0.87], [h * 0.08, h * 0.92], [h * 0.03, h * 0.97], [0, h]], 0, 0, 8, [1, 1], Math.PI / 8);
      this.ring(4, 0, () => {
        this.bud(FOIL, 0, h * 0.36, h * 0.07, h * 0.38);
        this.bud(FOIL, 0, h * 0.62, h * 0.06, h * 0.28);
      });
    });
  }
  /** pinnacle on a square shaft: h tall from its foot, w wide, crocketed */
  pinnacle(t: Tint, x: number, y: number, z: number, h: number, w: number, turn = 0, rows = Math.max(2, Math.round(h * 0.45)), shaft = 0.4) {
    if (!this.level) return this.either(...both(() => this.pinnacle(t, x, y, z, h, w, turn, rows, shaft)));
    this.at(x, y, z, turn, () => {
      const s = h * shaft;
      const g = Math.min(h * 0.2, w * 1.5);
      const r = w / 2;
      if (this.level === 'far') {
        // Keep the shaft, coping and taper on the same four arrises. At
        // this distance the separate gables would be thinner than a pixel.
        const a = r * Math.SQRT2;
        super.lathe(t, [[0, 0], [a, 0], [a * 1.08, s + g * 0.12], [0, h]], 0, 0, 4, [1, 1], Math.PI / 4);
        return;
      }
      for (let i = 0; i < 4; i++)
        this.at(0, 0, 0, (i * Math.PI) / 2, () => {
          if (w > 0.55 && s > w * 2.4) this.blind(-r, r, 0, s, r, 1);
          else this.quad(t, [-r, 0, r], [r, 0, r], [r, s, r], [-r, s, r]);
          this.tri(t, [-r * 1.25, s - g * 0.2, r * 1.2], [r * 1.25, s - g * 0.2, r * 1.2], [0, s + g, r * 1.05]);
          this.tri(DEEP, [r * 1.25, s - g * 0.2, r * 1.2], [r * 0.2, s, 0], [0, s + g, r * 1.05]);
          this.tri(DEEP, [-r * 1.25, s - g * 0.2, r * 1.2], [0, s + g, r * 1.05], [-r * 0.2, s, 0]);
          if (w > 0.4) this.bars(t, [{ p: [[-r * 1.25, s - g * 0.2], [0, s + g], [r * 1.25, s - g * 0.2]], w: w * 0.16, d: w * 0.1 }], 0, 0, r * 1.12);
        });
      const y0 = s + g * 0.2;
      const top = h * 0.93;
      this.lathe(t, [[r * 1.05, y0], [this.level === 'near' ? r * 0.14 : 0, top]], 0, 0, 4, [1, 1], Math.PI / 4);
      for (let i = 0; i < 4; i++)
        this.at(0, 0, 0, ((i + 0.5) * Math.PI) / 2, () => {
          for (let k = 0; k < rows; k++) {
            const u = (k + 0.6) / rows;
            this.bud(t, 0, y0 + (top - y0) * u, r * 1.05 * (1 - u * 0.87), w * 0.3);
          }
        });
      this.finial(t, 0, top - w * 0.4, 0, h - top + w * 0.9);
    });
  }
  /** gable standing in the plane z: raking copings with crockets, a finial and openwork */
  gable(x: number, y: number, z: number, hw: number, h: number, o: { fill?: 'open' | 'blind' | 'none'; lights?: number; cope?: number; thick?: number; step?: number; finial?: number; t?: Tint; back?: boolean } = {}) {
    const t = o.t ?? TRIM;
    const c = o.cope ?? Math.max(0.14, hw * 0.1);
    const d = o.thick ?? 0.35;
    if (o.fill !== 'none') {
      const back = z - d * 0.7;
      this.tri(o.fill === 'blind' ? WALL : GLOOM, [x - hw, y, back], [x + hw, y, back], [x, y + h, back]);
      const a = hw * (h / hw > 2.6 ? 0.66 : 0.58);
      this.bars(t, gableTracery(a, h * 0.1, h * 0.93, hw < 1.6 ? 2 : (o.lights ?? 1) > 1 ? 4 : 3, 'five'), x, y, back, 1.5);
    }
    this.rake(x, y, z, hw, h, c, d, t, o.back ?? true, o.step ?? 0.8);
    if (o.finial !== 0) this.finial(t, x, y + h + c * 0.6, z - d / 2, o.finial ?? Math.max(0.9, h * 0.17));
  }
  /** the two copings of a gable and their crockets */
  rake(x: number, y: number, z: number, hw: number, h: number, c: number, d: number, t: Tint, back: boolean, step: number) {
    const len = Math.hypot(hw, h);
    const [nx, ny] = [h / len, hw / len];
    for (const s of [-1, 1]) {
      this.slab(t, [[x + s * hw, y], [x + s * (hw + nx * c), y + ny * c], [x, y + h + c * (len / hw)], [x, y + h]], z - d, z, back);
      if (c > 0.12) this.bars(t, [{ p: [[x + s * (hw + nx * c * 0.55), y + ny * c * 0.55], [x, y + h + c * 0.55 * (len / hw)]], w: c * 0.6, d: c * 0.3 }], 0, 0, z);
      const n = Math.floor(len / step);
      const b = Math.min(0.42, 0.18 + hw * 0.1);
      // crockets stand on the coping, growing out of its upper edge
      for (let i = 1; i < n; i++) {
        const u = i / n;
        this.at(x + s * (hw * (1 - u) + nx * c), y + h * u + ny * c, z - d * 0.5, (s * Math.PI) / 2, () => this.bud(t, 0, 0, 0, b));
      }
    }
  }
  /** Openwork front with a gable on it, as over the nave windows: panel of foils, rail, lights under a pointed arch, foils in the corners up to the copings. */
  wimperg(x: number, y: number, z: number, hw: number, o: { rail: number; spring: number; eave: number; h: number; lights: number; kind: Head; finial: number; arch?: number; wings?: number }) {
    const { wings = 0 } = o;
    const a = o.arch ?? hw * 0.8;
    const top = o.spring + a * Math.sqrt(3);
    const rise = o.h - o.eave;
    const edge = (v: number) => (v < o.eave ? hw : hw * (1 - (v - o.eave) / rise));
    const key = JSON.stringify([hw, a, o]);
    let list = fronts.get(key);
    if (!list) {
      const t = new Tracery(Math.min(0.12, 0.055 + hw * 0.022));
      let from = Math.max(o.eave, o.spring);
      if (wings) {
        // narrow lights beside the great arch
        const m = a + 0.16 + wings / 2;
        const foot = edge(0) > m ? (1 - (m + wings * 0.4) / hw) * o.h - wings * 0.95 : 0;
        for (const s of [-1, 1]) {
          t.line([[s * (a + 0.08), 0], [s * (a + 0.08), o.spring]], 1.3).line([[s * (m + wings / 2), 0], [s * (m + wings / 2), Math.max(0.1, foot)]], 1);
          t.light(s * m, wings / 2, foot, 0.8).foiled(s * m, foot - wings * 0.42, wings * 0.42, 4);
        }
        from = foot + wings * 0.9;
      }
      t.spandrels(a + 0.05, o.spring, from, o.h, edge, rise / Math.hypot(hw, rise), hw > 2 ? 0.13 : 0.09);
      fronts.set(key, (list = [...gableTracery(a, o.spring, top + 0.01, o.lights, o.kind, o.rail), ...t.bars]));
    }
    const bars = list;
    this.at(x, y, 0, 0, () => {
      this.sheet(GLOOM, o.eave ? [[-hw, 0], [hw, 0], [hw, o.eave], [0, o.h], [-hw, o.eave]] : [[-hw, 0], [hw, 0], [0, o.h]], [], z - (hw > 2 ? 0.9 : 0.45));
      this.bars(TRIM, bars, 0, 0, z - 0.24, 1.5);
      if (o.eave) for (const s of [-1, 1]) this.box(TRIM, s * (hw + a) * 0.5 - (hw - a) * 0.42, s * (hw + a) * 0.5 + (hw - a) * 0.42, 0, o.eave + 0.05, z - 0.4, z + 0.08);
      this.rake(0, o.eave, z + 0.12, hw, rise, hw > 2 ? 0.3 : 0.17, 0.5, TRIM, true, hw > 2 ? 9 : 0.62);
      this.finial(TRIM, 0, o.h + 0.1, z - 0.1, o.finial);
    });
  }
  /** panels of the west gallery: two quatrefoils in circles, fish bladders fanning out over them */
  fans(x0: number, x1: number, y: number, h: number, z: number, n: number) {
    const w = (x1 - x0) / n;
    this.box(TRIM, x0, x1, y, y + h * 0.13, z - 0.14, z + 0.14);
    this.box(TRIM, x0, x1, y + h * 0.9, y + h, z - 0.2, z + 0.2);
    const [low, high, r] = [h * 0.13, h * 0.9, w * 0.235];
    const t = new Tracery(0.085);
    for (const s of [-1, 1]) {
      const c = s * w * 0.245;
      t.foiled(c, low + r, r, 4, 0, 0.95);
      const top = low + 2 * r;
      const b = high - top;
      // ribs from the middle outwards to the upper corners, and from the outer edge to the top of the circle
      t.line([[0, low], [0, top + b * 0.1], [s * w * 0.05, top + b * 0.42], [s * w * 0.16, top + b * 0.76], [s * w * 0.3, high]], 0.95);
      t.line([[s * w * 0.49, top + b * 0.62], [s * w * 0.4, top + b * 0.36], [s * w * 0.27, top + b * 0.12], [s * w * 0.1, top - r * 0.2]], 0.95);
      t.line([[s * w * 0.49, top + b * 0.62], [s * w * 0.44, top + b * 0.88], [s * w * 0.36, top + b * 0.7]], 0.6);
      t.line([[0, high], [s * w * 0.05, top + b * 0.7]], 0.5);
    }
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * w;
      this.box(TRIM, c - w / 2 - 0.05, c - w / 2 + 0.05, y + low, y + high, z - 0.1, z + 0.1);
      this.bars(TRIM, t.bars, c, y, z - 0.02);
    }
  }
  /** openwork parapet along x at the plane z */
  parapet(x0: number, x1: number, y: number, h: number, z: number, t: Tint = TRIM, step = 1.15) {
    const n = Math.max(1, Math.round((x1 - x0) / step));
    const w = (x1 - x0) / n;
    this.box(t, x0, x1, y, y + h * 0.12, z - 0.14, z + 0.14);
    this.box(t, x0, x1, y + h * 0.88, y + h, z - 0.17, z + 0.17);
    const r = Math.min(w, h * 0.76) * 0.47;
    const cell = foiled(r);
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * w;
      this.box(t, c - w / 2 - 0.05, c - w / 2 + 0.05, y + h * 0.12, y + h * 0.88, z - 0.09, z + 0.09);
      this.bars(t, cell, c, y + h * 0.5, z - 0.03);
      // the ring seen from behind, over the roof
      const p = cell[0].p;
      for (let q = 0; q + 1 < p.length; q++) {
        const at = (k: number, u: number): V3 => [c + p[k][0] * u, y + h * 0.5 + p[k][1] * u, z - 0.03];
        this.quad(t, at(q, 0.9), at(q, 1.1), at(q + 1, 1.1), at(q + 1, 0.9));
      }
    }
  }
  /** choir parapet: under each round arch a foiled ring over two lights, slim pinnacles between the pairs */
  arcade(x0: number, x1: number, y: number, h: number, z: number) {
    const n = Math.max(1, Math.round((x1 - x0) / 1.45));
    const w = (x1 - x0) / n;
    const H = w / 2;
    this.box(TRIM, x0, x1, y, y + 0.14, z - 0.16, z + 0.16);
    this.box(TRIM, x0, x1, y + h - 0.16, y + h, z - 0.2, z + 0.2);
    const top = h - 0.16;
    const s = top - H;
    const t = new Tracery(0.085).round(0, s, H);
    const r = H * 0.44;
    t.foiled(0, top - r - 0.06, r, 4, HALF, 0.85).line([[0, 0.14], [0, top - r * 2]], 1);
    for (const e of [-1, 1]) t.light((e * H) / 2, H / 2, s - H * 0.32, 0.85).foils(e * H * 0.72, s + H * 0.12, H * 0.13, 3, HALF, 0.4);
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * w;
      this.box(TRIM, c - H - 0.06, c - H + 0.06, y + 0.14, y + top, z - 0.12, z + 0.12);
      this.bars(TRIM, t.bars, c, y, z - 0.03);
      if (i && i % 2 === 0) this.pinnacle(TRIM, c - H, y + 0.1, z + 0.16, h * 1.12, 0.2, 0, 2, 0.62);
    }
  }
  /** place for a statue h tall against the plane z: bracket, colonnettes and a crocketed canopy; the statues are works of the sculpture kit */
  saint(x: number, y: number, z: number, h: number, spire = true) {
    const w = h * 0.36;
    if (!this.level) return this.either(...both(() => this.saint(x, y, z, h, spire)));
    const far = this.level !== 'near';
    this.at(x, y, z, 0, () => {
      if (this.level === 'far') {
        // A closed corbel and hood, centred on the same seat as the statue.
        // Do not straighten the profiles again or the end caps disappear.
        super.lathe(TRIM, [[0, -h * 0.46], [h * 0.23, -h * 0.04], [h * 0.23, 0], [0, 0]], 0, h * 0.16, 6);
        if (!spire) return super.lathe(TRIM, [[0, h * 1.04], [0.4, h * 1.04], [0.4, h * 1.04 + 0.4], [0, h * 1.04 + 0.5]], 0, 0.02, 6);
        const r = w * 0.85 * Math.SQRT2;
        return super.lathe(TRIM, [[0, h * 1.04], [r, h * 1.04], [r, h * 1.14], [w * 0.45, h * 1.55], [0, h * 2.35]], 0, w * 0.6, 4, [1, 0.71], Math.PI / 4);
      }
      this.lathe(TRIM, [[0.02, -h * 0.46], [h * 0.07, -h * 0.42], [h * 0.07, -h * 0.35], [h * 0.12, -h * 0.32], [h * 0.12, -h * 0.26], [h * 0.19, -h * 0.22], [h * 0.17, -h * 0.17], [h * 0.17, -h * 0.07], [h * 0.23, -h * 0.03], [h * 0.23, 0], [0, 0]], 0, h * 0.16, 8);
      const top = h * (spire ? 1.1 : 1.04);
      if (!spire) {
        // little canopy within the cornice
        for (let i = -1; i <= 1; i++) this.at(i * 0.24, 0, 0.42 - Math.abs(i) * 0.12, i * 0.7, () => this.gable(0, top, 0, 0.17, 0.36, { fill: 'none', cope: 0.045, thick: 0.1, step: 0.13, finial: 0.18, back: false }));
        return this.lathe(TRIM, [[0.02, top], [0.38, top + 0.04], [0.4, top + 0.4], [0.02, top + 0.5]], 0, 0.02, 10);
      }
      for (const s of [-1, 1]) this.box(TRIM, s * w * 0.85 - 0.035, s * w * 0.85 + 0.035, 0, top, h * 0.03, h * 0.03 + 0.07);
      // hollow vault under a steep hood, a cusped arch in each gable
      const foot: V3[] = [[-w * 0.85, top, w * 1.2], [w * 0.85, top, w * 1.2], [w * 0.85, top, 0], [-w * 0.85, top, 0]];
      foot.forEach((p, i) => {
        const q = foot[(i + 1) % 4];
        this.tri(DEEP, p, q, [0, top + h * 0.44, w * 0.6]);
        this.tri(DEEP, q, p, [0, top + h * 0.3, w * 0.6]);
      });
      const arch: V2[] = [[0.78, 0], [0.76, 0.14], [0.65, 0.25], [0.48, 0.24], [0.44, 0.37], [0.26, 0.51]];
      const front = [[-1, 0], ...arch.map(([x, y]) => [-x, y]), [0, 0.64], ...[...arch].reverse(), [1, 0], [0, 1]].map(([x, y]): V2 => [x * w * 0.85, y * h * 0.46]);
      for (const [turn, u, v] of [[0, 0, w * 1.2], [-HALF, -w * 0.85, w * 0.6], [HALF, w * 0.85, w * 0.6]])
        this.at(u, top - h * 0.06, v, turn, () => {
          if (far) return this.tri(TRIM, [-w * 0.85, 0, 0.02], [w * 0.85, 0, 0.02], [0, h * 0.55, 0.02]);
          this.slab(TRIM, front, -0.05, 0.02);
          this.gable(0, 0, 0.04, w * 0.85, h * 0.46, { fill: 'none', cope: 0.05, thick: 0.08, step: 0.24, finial: h * 0.2 });
        });
      if (spire) this.pinnacle(TRIM, 0, top, w * 0.6, h * 1.25, w * 0.8, 0, 5, 0.22);
    });
  }
  /** lobed leaf lying on the plane z, its middle raised, turned by a */
  leaf(t: Tint, x: number, y: number, z: number, r: number, a: number) {
    this.either(
      () => this.lobes(t, x, y, z, r, a),
      () => {
        if (this.level === 'far' && r < COARSE * 2) return;
        const at = (i: number): V3 => { const b = a + (i / 5) * Math.PI * 2; return [x + Math.cos(b) * r * 0.8, y + Math.sin(b) * r * 0.8, z]; };
        for (let i = 0; i < 5; i++) this.tri(t, [x, y, z + 0.13], at(i), at(i + 1), 0.89);
      },
    );
  }
  private lobes(t: Tint, x: number, y: number, z: number, r: number, a: number) {
    // five lobes with blunt ends, the notches between them raised
    const L = [0.94, 0.52, 0.84, 0.86, 0.5, 0.7, 0.72, 0.46, 0.72, 0.7, 0.5, 0.86, 0.84, 0.52, 0.94];
    const at = (i: number): V3 => { const k = i % 15; const b = a + ((k + 0.5) / 15) * Math.PI * 2; return [x + Math.cos(b) * L[k] * r, y + Math.sin(b) * L[k] * r, z + (k % 3 === 1 ? 0.05 : 0)]; };
    for (let i = 0; i < 15; i++) this.tri(t, [x, y, z + 0.13], at(i), at(i + 1), i % 3 === 2 ? 1 : i % 3 ? 0.88 : 0.8);
  }
  /** string course around a plan */
  course(path: V2[], y: number, h: number, o: number, closed = true, t: Tint = TRIM) {
    this.mould(t, path, [[0, y - h * 0.5], [o * 0.6, y - h * 0.1], [o, y + h * 0.1], [o, y + h * 0.35], [0, y + h * 0.75]], closed);
  }
  /** cornice with a frieze of leaves under it */
  leafCornice(len: number, y: number, z: number, o = 0.4) {
    this.mould(TRIM, [[-len / 2, z], [len / 2, z]], [[0, y - 0.75], [o * 0.4, y - 0.7], [o * 0.4, y - 0.6]], false);
    this.box(DARK, -len / 2, len / 2, y - 0.62, y - 0.18, z, z + 0.06);
    const n = Math.round(len / 0.46);
    const l = len / n;
    for (let i = 0; i < n; i++) {
      const k = hash(i, len);
      this.leaf(LEAF, -len / 2 + (i + 0.5) * l, y - (i % 2 ? 0.33 : 0.47), z + 0.05 + (i % 2) * 0.05, l * 0.72, (i % 2 ? 1.2 : -1.4) + (k - 0.5) * 1.4);
    }
    this.mould(TRIM, [[-len / 2, z], [len / 2, z]], band(o, y - 0.18, y + 0.12), false);
  }
}

// ---------------------------------------------------------------- weathering and materials

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
function noise(x: number, y: number, z: number) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const u = ease(x - i), v = ease(y - j), w = ease(z - k);
  const p = i + k * 57, q = i + (k + 1) * 57;
  return lerp(
    lerp(lerp(hash(p, j), hash(p + 1, j), u), lerp(hash(p, j + 1), hash(p + 1, j + 1), u), v),
    lerp(lerp(hash(q, j), hash(q + 1, j), u), lerp(hash(q, j + 1), hash(q + 1, j + 1), u), v),
    w
  );
}
/** darkens stone in upright streaks; `soot` gives how black a place has become, 0 to 1; faces below `least` square metres stay whole */
export function weather(g: THREE.BufferGeometry, soot: (x: number, y: number, z: number) => number, least: number, LIMIT = 1.7) {
  /** the streaks are longer than wide */
  const RISE = 0.45;
  const attributes = Object.entries(g.attributes) as Array<[string, THREE.BufferAttribute]>;
  const sizes = attributes.map(([, a]) => a.itemSize);
  const src = attributes.map(([, a]) => a.array as Float32Array);
  const pi = attributes.findIndex(([name]) => name === 'position');
  const out = attributes.map(() => new Growing(Float32Array));
  const put = (dst: Growing, a: ArrayLike<number>, o: number, s: number) => {
    if (s === 3) dst.three(a[o], a[o + 1], a[o + 2]);
    else if (s === 2) dst.two(a[o], a[o + 1]);
    else if (s === 4) dst.four(a[o], a[o + 1], a[o + 2], a[o + 3]);
    else for (let k = 0; k < s; k++) dst.one(a[o + k]);
  };
  type Vertex = number[][];
  const vertex = (i: number): Vertex => src.map((a, q) => Array.from(a.subarray(i * sizes[q], (i + 1) * sizes[q])));
  const middle = (a: Vertex, b: Vertex): Vertex => a.map((v, q) => v.map((c, n) => (c + b[q][n]) / 2));
  const span = (a: Vertex, b: Vertex) => Math.hypot(a[pi][0] - b[pi][0], (a[pi][1] - b[pi][1]) * RISE, a[pi][2] - b[pi][2]);
  // large faces are halved along their longest edge so that the stains find corners to sit on
  const split = (a: Vertex, b: Vertex, c: Vertex) => {
    const [ab, bc, ca] = [span(a, b), span(b, c), span(c, a)];
    const long = Math.max(ab, bc, ca);
    const area = Math.sqrt(Math.max(0, (ab + bc + ca) * (ab + bc - ca) * (ab - bc + ca) * (bc + ca - ab))) / 4 / RISE;
    if (long < LIMIT || area < least) {
      for (const v of [a, b, c]) for (let q = 0; q < sizes.length; q++) put(out[q], v[q], 0, sizes[q]);
    } else if (long === ab) {
      const m = middle(a, b);
      split(a, m, c);
      split(m, b, c);
    } else if (long === bc) {
      const m = middle(b, c);
      split(a, b, m);
      split(a, m, c);
    } else {
      const m = middle(c, a);
      split(a, b, m);
      split(m, b, c);
    }
  };
  const count = g.attributes.position.count;
  const at = src[pi];
  for (let i = 0; i < count; i += 3) {
    const o = i * 3;
    // From the street even the smallest soffits are visible while the detailed shell loads.
    const small = LIMIT === Infinity || [[0, 3], [3, 6], [6, 0]].every(([a, b]) => Math.hypot(at[o + a] - at[o + b], (at[o + a + 1] - at[o + b + 1]) * RISE, at[o + a + 2] - at[o + b + 2]) < LIMIT);
    if (small) {
      for (let q = 0; q < src.length; q++) {
        const a = src[q], s = sizes[q], dst = out[q], base = i * s;
        put(dst, a, base, s);
        put(dst, a, base + s, s);
        put(dst, a, base + s * 2, s);
      }
    } else split(vertex(i), vertex(i + 1), vertex(i + 2));
  }
  attributes.forEach(([name], q) => g.setAttribute(name, new THREE.BufferAttribute(out[q].take(), sizes[q])));
  for (const a of src) free(a);
  const p = g.attributes.position.array as Float32Array;
  const n = g.attributes.normal.array as Float32Array;
  const c = g.attributes.color.array as Float32Array;
  for (let i = 0; i < p.length; i += 3) {
    const [x, y, z] = [p[i], p[i + 1], p[i + 2]];
    // streaks run down the wall
    const k = noise(x * 0.22, y * 0.07, z * 0.22) * 0.5 + noise(x * 0.5, y * 0.12, z * 0.5) * 0.5;
    const s = soot(x, y, z);
    const dark = THREE.MathUtils.smoothstep(k, 0.7 - s * 0.3, 0.86 - s * 0.42) * (0.35 + 0.65 * s);
    const v = (n[i + 1] > 0.5 ? 0.84 : n[i + 1] < -0.4 ? 0.7 : 1) * lerp(1.08 + s * 0.22, 0.24, dark);
    c[i] *= v;
    c[i + 1] *= v * lerp(0.985, 1, Math.min(1, v));
    c[i + 2] *= v * lerp(0.965, 1, Math.min(1, v));
  }
}

/** squared stone, 16 by 8 metres: courses of uneven height, a few pale or dark blocks, thin joints, stains */
function stoneTexture(): THREE.CanvasTexture {
  const [w, h] = [16, 8];
  const c = document.createElement('canvas');
  [c.width, c.height] = [2048, 1024];
  const g = c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  const px = c.width / w;
  ashlar(g, w, h, px, 0.82, 0.42, { vary: 0.5, joint: 'rgba(40,34,28,0.3)', edge: 'rgba(255,250,240,0.13)', line: 0.012 });
  mottle(g, c.width, c.height, 11, 4, 0.08, 1);
  mottle(g, c.width, c.height, 64, 19, 0.07, 2);
  mottle(g, c.width, c.height, 500, 250, 0.085, 3);
  // pits
  g.fillStyle = 'rgba(30,24,18,0.2)';
  g.beginPath();
  for (let i = 0; i < 1300; i++) {
    const [x, y, r] = [hash(i, 1) * c.width, hash(i, 2) * c.height, 0.7 + 1.6 * hash(i, 3) ** 3];
    g.moveTo(x + r, y);
    g.arc(x, y, r, 0, Math.PI * 2);
  }
  g.fill();
  const t = smooth(new THREE.CanvasTexture(c));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / w, 1 / h);
  return t;
}

/** the four kinds of glazing side by side, and how brightly each part shines at night */
function glassTextures(): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const S = 1024;
  const W = S / STRIPS.length;
  const m = S / GLAZED;
  const paint = (night: boolean) => {
    const c = document.createElement('canvas');
    const fine = night ? 0.5 : 1;
    c.width = c.height = S * fine;
    const g = c.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
    g.scale(fine, fine);
    const grey = (v: number, a = 1) => `rgba(${v},${v},${v},${a})`;
    const inside = (i: number, draw: () => void) => {
      g.save();
      g.beginPath();
      g.rect(i * W, 0, W, S);
      g.clip();
      g.translate(i * W, 0);
      draw();
      g.restore();
    };
    const panes = (nx: number, ny: number, base: number[], spread: number, lead: string, width: number) => {
      const [w, h] = [W / nx, S / ny];
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const k = hash(i + 3, j + 11);
          const v = 1 + (k - 0.5) * spread;
          const tint = (hash(j, i + 5) - 0.5) * spread * 0.35;
          g.fillStyle = night ? grey(95 + 120 * k) : `rgb(${base[0] * (v + tint)},${base[1] * v},${base[2] * (v - tint)})`;
          g.fillRect(i * w, j * h, w + 0.5, h + 0.5);
        }
      g.fillStyle = lead;
      for (let i = 0; i <= nx; i++) g.fillRect(i * w - width / 2, 0, width, S);
      for (let j = 0; j <= ny; j++) g.fillRect(0, j * h - width / 2, W, width);
    };
    const lead = night ? grey(10) : 'rgba(18,18,20,0.85)';
    // figured glass seen from outside: near black, with lead lines wandering between the bars
    inside(0, () => {
      panes(6, 20, [46, 49, 54], 0.16, lead, 2);
      g.strokeStyle = lead;
      g.lineWidth = 2.4;
      for (let i = 0; i < 26; i++) {
        const [x, y, r] = [hash(i, 21) * W, hash(i, 22) * S, 14 + 40 * hash(i, 23)];
        const a = hash(i, 24) * 6;
        g.beginPath();
        g.arc(x, y, r, a, a + 1.6 + 2 * hash(i, 25));
        g.stroke();
      }
    });
    inside(1, () => {
      g.fillStyle = night ? grey(170) : '#7e9fae';
      g.fillRect(0, 0, W, S);
      const [w, h] = [W / 3, S / 12];
      for (let j = -1; j < 25; j++)
        for (let i = -1; i < 4; i++) {
          const [x, y] = [(i + (j % 2 ? 0.5 : 0)) * w, (j * h) / 2];
          g.beginPath();
          g.moveTo(x + w / 2, y);
          g.lineTo(x + w, y + h / 2);
          g.lineTo(x + w / 2, y + h);
          g.lineTo(x, y + h / 2);
          g.closePath();
          const k = hash((i + 3) % 3, (j + 24) % 24);
          g.fillStyle = night ? grey(130 + 90 * k) : `rgb(${112 + 26 * k},${146 + 24 * k},${162 + 22 * k})`;
          g.fill();
          g.strokeStyle = night ? grey(20) : 'rgba(52,64,72,0.9)';
          g.lineWidth = 2.6;
          g.stroke();
        }
      g.strokeRect(9, -9, W - 18, S + 18);
    });
    inside(2, () => panes(8, 26, [160, 160, 154], 0.1, night ? grey(10) : 'rgba(44,43,42,0.75)', 2));
    inside(3, () => {
      g.fillStyle = grey(night ? 0 : 24);
      g.fillRect(0, 0, W, S);
      const n = 9;
      for (let j = 0; j < n; j++) {
        const y = (j * S) / n;
        const f = g.createLinearGradient(0, y, 0, y + 0.17 * m);
        f.addColorStop(0, night ? '#000' : '#4d463f');
        f.addColorStop(1, night ? '#120f0c' : '#2c2824');
        g.fillStyle = f;
        g.fillRect(0, y, W, 0.17 * m);
      }
    });
    const t = smooth(new THREE.CanvasTexture(c));
    t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  return [paint(false), paint(true)];
}

export interface DomMaterials {
  finishes: Parameters<Kit['meshes']>[0];
  /** windows, and the stone, which glows a little under the floodlights */
  lit: THREE.MeshStandardMaterial[];
}
export function domMaterials(): DomMaterials {
  const [windowMap, windowGlow] = glassTextures();
  const make = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, ...o });
  const flood = (map: THREE.Texture) => make({ map, emissive: new THREE.Color('#ffb566'), emissiveMap: map, emissiveIntensity: 0 });
  const stones = [flood(pattern(512, (c, s) => { mottle(c, s, s, 5, 5, 0.06, 1); mottle(c, s, s, 22, 13, 0.06, 2); mottle(c, s, s, 180, 180, 0.09, 3); }, 4)), flood(stoneTexture())];
  const windows = make({ map: windowMap, emissive: new THREE.Color('#ffba58'), emissiveMap: windowGlow, emissiveIntensity: 0, roughness: 0.4 });
  for (const m of stones) m.userData.share = 0.1;
  const finishes = {
    plain: stones[0],
    block: stones[1],
    joint: stones[1],
    tile: make({ roughness: 0.6 }),
    sheet: laidByHand(make({ map: pattern(512, (c, s) => seams(c, s, 8), 5), roughness: 0.65 }), 0, 0, 0.5),
    glass: windows,
    gilt: make({ roughness: 0.23, metalness: 0.87, defines: { G_GILT: 1 } }),
  };
  // somebody in the street sees all this from other shapes, see render/facade.ts
  for (const [name, m] of Object.entries(finishes)) {
    m.userData.carved = true;
    // several workers draw them; the page keeps one of each
    if (m.map) m.map.name = `kit-dom-${name}`;
    if (m.emissiveMap && m.emissiveMap !== m.map) m.emissiveMap.name = `kit-dom-${name}-glow`;
  }
  return { finishes: { ...finishes, limestone: finishes.plain, rubble: finishes.plain }, lit: [windows, ...stones] };
}

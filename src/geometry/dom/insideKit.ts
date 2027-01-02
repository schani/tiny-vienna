import * as THREE from 'three';
import { DomKit, type Glazed, type Level } from '../heroes/domKit';
import { AXIS } from '../heroes/domRoof';
import { blank, Kit, outline, type Raw, type Tint, type V2, type V3 } from '../heroes/churchKit';
import { lightFoot, windowHead } from '../heroes/domTracery';
import { SHEET, type Sheet } from './sheet';

/**
 * Kit for the inside of the cathedral. The part of a tint before the colon says what a thing is made of, see `STUFF`; the renderer,
 * src/render/nave.ts, gives each stuff its grain and its shine.
 * Axes as outside: x along the nave to the east, z toward the south tower, y = 0.2 on the paving outside.
 */

/** what surfaces are made of; the place in the list goes with every corner */
export const STUFF = ['plain', 'block', 'plaster', 'marble', 'gilt', 'wood', 'iron', 'cloth', 'paint', 'glass', 'stained', 'floor', 'brass', 'wax', 'flame', 'lamp', 'skin', 'silver', 'script', 'leaf', 'red'] as const;
export type Stuff = (typeof STUFF)[number];

/** stone inside, "Wien, Stephansdom, Pilgramkanzel" and "Interior of St. Stephen's Cathedral", Commons: warm grey, browner than the cleaned outside */
export const STONE: Tint = '#8f877d';
export const PALE: Tint = '#a19789';
export const DEEPER: Tint = '#756c61';
export const ASHLAR: Tint = 'block:#918a80';
export const CELL: Tint = 'plaster:#c2b7a0';
export const FLOOR = 0.24;

const INSIDE = new Map<Tint, Tint>([
  ['block:#acaaa5', ASHLAR],
  ['#b3b0ab', STONE],
  ['#86827b', DEEPER],
  ['#57534e', '#5c5348'],
  ['#877d6f', '#8f8475'],
  ['#827d75', '#988d7e'],
  ['#3a3631', '#4a4238'],
]);

/** something lit by itself: place, colour in linear light, strength in candela-like units, how far it is from being a point */
export interface Light { at: V3; color: V3; power: number; /** where a spot shines, and the cosine of half its cone */ aim?: V3; cone?: number; /** an electric one, however warm its colour: it does not flicker */ steady?: boolean }
/** a work of the sculpture kit standing here */
export interface Figure { id: string; /** Already in the masonry mesh, still counted when placing other scans. */ inStone?: boolean; at: V3; turn: number; /** the part of it that is not its frame's */ own: number; h: number; /** what is lower than this above its foot is left out */ cut: number; /** stuff and colour of all of it; none: as it was sculpted */ tint?: Tint; /** room behind the middle and to each side; it moves forward or shrinks to keep to it */ back?: number; wide?: number; /** the thing it belongs to */ of?: string }
/** what one cannot walk through: outlines in x, z */
export type Solid = V2[];

/** a burning candle */
export interface Flame { at: V3; h: number }
export type InParts = Array<Raw & { finish: string }>;
export interface InPiece { key: string; parts: InParts; places: THREE.Matrix4[] }

function isRigidOrMirror(m: THREE.Matrix4): boolean {
  const e = m.elements;
  const lx = e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
  const ly = e[4] * e[4] + e[5] * e[5] + e[6] * e[6];
  const lz = e[8] * e[8] + e[9] * e[9] + e[10] * e[10];
  if (Math.abs(lx - 1) > 1e-4 || Math.abs(ly - 1) > 1e-4 || Math.abs(lz - 1) > 1e-4) return false;
  const d01 = e[0] * e[4] + e[1] * e[5] + e[2] * e[6];
  const d02 = e[0] * e[8] + e[1] * e[9] + e[2] * e[10];
  const d12 = e[4] * e[8] + e[5] * e[9] + e[6] * e[10];
  return Math.abs(d01) < 1e-4 && Math.abs(d02) < 1e-4 && Math.abs(d12) < 1e-4;
}

export function transformParts(parts: InParts, m: THREE.Matrix4): InParts {
  const e = m.elements, flip = m.determinant() < 0;
  return parts.map((p) => {
    const n = p.pos.length;
    const pos = new Float32Array(n), nor = new Float32Array(n), col = new Float32Array(n), uv = new Float32Array(p.uv.length);
    const ord = flip ? [0, 2, 1] : [0, 1, 2];
    for (let t = 0; t < n; t += 9) {
      for (let c = 0; c < 3; c++) {
        const s = t + ord[c] * 3, d = t + c * 3;
        const x = p.pos[s], y = p.pos[s + 1], z = p.pos[s + 2];
        pos[d] = e[0] * x + e[4] * y + e[8] * z + e[12];
        pos[d + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
        pos[d + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const nx = p.nor[s], ny = p.nor[s + 1], nz = p.nor[s + 2];
        nor[d] = e[0] * nx + e[4] * ny + e[8] * nz;
        nor[d + 1] = e[1] * nx + e[5] * ny + e[9] * nz;
        nor[d + 2] = e[2] * nx + e[6] * ny + e[10] * nz;
        col[d] = p.col[s]; col[d + 1] = p.col[s + 1]; col[d + 2] = p.col[s + 2];
        const su = (s / 3) * 2, du = (d / 3) * 2;
        uv[du] = p.uv[su]; uv[du + 1] = p.uv[su + 1];
      }
    }
    return { finish: p.finish, pos, nor, col, uv };
  });
}

const NON_PIECE_FINISH = new Set(['block', 'plaster', 'glass', 'paint', 'script', 'stained', 'fresco']);

export class InKit extends DomKit {
  readonly lights: Light[] = [];
  readonly figures: Figure[] = [];
  /** At bake time repeated carvings share their cluster pages. Otherwise draw them in place. */
  carvings?: Map<string, (kit: InKit) => void>;
  readonly solids: Solid[] = [];
  readonly flames: Flame[] = [];
  /** heard for every triangle, with the name of the thing it belongs to; for scripts/check_dom.ts */
  heed: ((thing: string, a: V3, b: V3, c: V3, tint: Tint) => void) | null = null;
  private thing = '';
  private things = 0;
  private _pieces: Map<string, InPiece> | null = null;
  private _allowPlaster = false;
  private _within: Array<[string, THREE.Matrix4]> = [];
  private _kids = new Map<string, Array<[string, THREE.Matrix4]>>();
  private _now: string | null = null;

  /** Opt in to deduplicating repeated geometry via `again()` at bake time. */
  enablePieces(allowPlaster = false): void {
    this._pieces = new Map();
    this._allowPlaster = allowPlaster;
    this._within = [];
    this._kids.clear();
    this._now = null;
  }
  /** Subclasses (e.g. HallKit.bent) override when triangles are warped non-linearly. */
  protected get inBend(): boolean { return false; }

  again(key: string, draw: () => void) {
    if (!this._pieces || this.inBend || !isRigidOrMirror(this.m)) return draw();
    const m = this.m, flip = this.flip;
    if (!this._pieces.has(key)) {
      const buf = this.buf, was = this._now;
      const nL = this.lights.length, nFl = this.flames.length, nFg = this.figures.length, nSo = this.solids.length, nW = this.windows;
      this.buf = blank();
      this.m = new THREE.Matrix4();
      this.flip = false;
      this._now = key;
      const piece: InPiece = { key, parts: [], places: [] };
      this._pieces.set(key, piece);
      this._kids.set(key, []);
      draw();
      if (this.lights.length !== nL || this.flames.length !== nFl || this.figures.length !== nFg || this.solids.length !== nSo || this.windows !== nW) {
        throw new Error(`InKit.again("${key}") must not emit lights/flames/figures/solids/windows`);
      }
      piece.parts = this.raw();
      for (const p of piece.parts) {
        if (NON_PIECE_FINISH.has(p.finish) && !(this._allowPlaster && p.finish === 'plaster')) {
          throw new Error(`InKit.again("${key}") emitted non-stone finish "${p.finish}"`);
        }
      }
      this.buf = buf;
      this.m = m;
      this.flip = flip;
      this._now = was;
    }
    if (this._now) this._kids.get(this._now)!.push([key, m.clone()]);
    else this._within.push([key, m.clone()]);
  }

  /** Returns un-instanced geometry (`rest`) plus deduplicated repeated pieces with world `places`.
   *  Pieces with < 2 places, fewer than `minTrisPerInstance` tris, or fewer than `minSavedTris` saved tris fold back into `rest`. */
  takePieces(minSavedTris = 1500, minTrisPerInstance = 400): { rest: InParts; pieces: InPiece[] } {
    const rest: InParts = this.raw();
    if (!this._pieces) return { rest, pieces: [] };
    for (const p of this._pieces.values()) p.places = [];
    const put = (key: string, m: THREE.Matrix4) => {
      this._pieces!.get(key)!.places.push(m);
      for (const [k, q] of this._kids.get(key)!) put(k, m.clone().multiply(q));
    };
    for (const [key, m] of this._within) put(key, m);
    const kept: InPiece[] = [];
    for (const pc of this._pieces.values()) {
      const tris = pc.parts.reduce((s, p) => s + p.pos.length / 9, 0);
      if (tris === 0 || pc.places.length === 0) continue;
      if (pc.places.length < 2 || tris < minTrisPerInstance || tris * (pc.places.length - 1) < minSavedTris) {
        for (const pl of pc.places) rest.push(...transformParts(pc.parts, pl));
      } else {
        kept.push(pc);
      }
    }
    return { rest, pieces: kept };
  }

  /** the stone in here has another colour than the drawings, which come from outside, say */
  protected tinted(t: Tint): Tint {
    return INSIDE.get(t) ?? t;
  }
  /** what is drawn within is one thing, which must not run into others */
  one<T>(name: string, draw: () => T): T {
    const keep = this.thing;
    this.thing = `${keep ? `${keep}/` : ''}${name}#${++this.things}`;
    const got = draw();
    this.thing = keep;
    return got;
  }
  get name() {
    return this.thing;
  }
  /** a flame h high whose foot is at a place */
  flame(x: number, y: number, z: number, h = 0.055) {
    if (this.level && this.level !== 'near') return;
    this.flames.push({ at: this.place([x, y, z]), h });
  }

  tri(t: Tint, a: V3, b: V3, c: V3, light = 1, uv?: [V2, V2, V2], nor?: [V3, V3, V3]) {
    super.tri(this.tinted(t), a, b, c, light, uv, nor);
    // Match Kit.tri's winding in a mirrored frame. Even unnamed vaults
    // and floors participate in the visibility check.
    if (this.heed && (!this.level || this.level === 'near')) this.heed(this.thing, this.place(a), this.place(this.flip ? c : b), this.place(this.flip ? b : c), t);
  }
  /** with seven numbers an acanthus leaf w wide and h tall, its tip curling out; else a flat one, as outside */
  leaf(t: Tint, x: number, y: number, z: number, w: number, h: number, out?: number) {
    if (out === undefined) super.leaf(t, x, y, z, w, h);
    else Kit.prototype.leaf.call(this, t, x, y, z, w, h, out);
  }
  get far() {
    return this.level === 'far';
  }
  get which(): Level | null {
    return this.level;
  }
  /** a point of the present frame in the cathedral's axes */
  place([x, y, z]: V3): V3 {
    const e = this.frame();
    return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
  }
  light(at: V3, color: V3, power: number, aim?: V3, cone = 0.8) {
    if (this.level && this.level !== 'near') return;
    this.lights.push({ at: this.place(at), color, power, aim: aim && this.place(aim), cone: aim && cone });
  }
  /** `h`: height it gets, whatever it was sculpted for */
  stand(id: string, x: number, y: number, z: number, h: number, turn = 0, tint?: Tint, cut = 0, room: { back?: number; wide?: number } = {}) {
    if (this.level && this.level !== 'near') return;
    const e = this.frame();
    this.figures.push({ id, cut: cut * Math.hypot(e[4], e[5], e[6]), at: this.place([x, y, z]), turn: turn + Math.atan2(-e[2], e[0]), h: h * Math.hypot(e[4], e[5], e[6]), tint, of: this.thing, back: room.back === undefined ? undefined : room.back * Math.hypot(e[4], e[5], e[6]), wide: room.wide === undefined ? undefined : room.wide * Math.hypot(e[4], e[5], e[6]), own: turn });
  }
  solid(p: V2[]) {
    if (this.level && this.level !== 'near') return;
    this.solids.push(p.map(([x, z]) => { const q = this.place([x, 0, z]); return [q[0], q[2]]; }));
  }
  block(x0: number, x1: number, z0: number, z1: number) {
    this.solid([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
  }
  /** Picture in a frame of its own, u and v from 0 to 1 over the part `cut` = [u0, v0, u1, v1] of the sheet. */
  picture(t: Tint, x0: number, x1: number, y0: number, y1: number, z: number, cut: [number, number, number, number], outline?: V2[]) {
    const uv = ([x, y]: V2): V2 => [cut[0] + ((x - x0) / (x1 - x0)) * (cut[2] - cut[0]), cut[1] + ((y - y0) / (y1 - y0)) * (cut[3] - cut[1])];
    const p = outline ?? [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    for (let i = 1; i + 1 < p.length; i++) this.tri(t, [...p[0], z], [...p[i], z], [...p[i + 1], z], 1, [uv(p[0]), uv(p[i]), uv(p[i + 1])]);
  }
  /** a rim behind each pane, so that no daylight slips past it */
  pierced(t: Tint, x0: number, x1: number, y0: number, y1: number, z: number, wins: Glazed[], outer?: V2[]) {
    super.pierced(t, x0, x1, y0, y1, z, wins, outer);
    if (this.far) return;
    for (const o of wins) {
      if (o.fill === null) continue;
      const [a, b] = [outline(o, -0.015), outline(o, 0.55)], d = z - (o.deep ?? 0.8) - 0.012;
      a.forEach((p, i) => { const j = (i + 1) % a.length; this.quad('plain:#4a4238', [...p, d], [...b[i], d], [...b[j], d], [...a[j], d]); this.quad('plain:#4a4238', [...a[j], d], [...b[j], d], [...b[i], d], [...p, d]); });
    }
  }
  /** Stained glass comes off the sheet of pictures: a scene in each pane of a light, flowers in the foils of the tracery. The windows of the aisles have colour only up there; below, clear panes with the arms of a town that gave money for them after the war. */
  pane(o: Glazed, z: number) {
    if (o.top !== 'gothic' || !o.tint) return super.pane(o, z);
    const n = o.lights ?? 2, H = o.w / 2, spring = o.y + o.h - H * Math.sqrt(3), l = o.w / n, hw = l / 2, head = o.head ?? 'four', t: Tint = 'stained:#ffffff', clear = o.tint.startsWith('glass');
    const foot = spring + lightFoot(head, n) * H, tracery = windowHead(o.w, o.h, n, head), no = this.windows++;
    const low = foot - 0.02, size = Math.max(o.w, H * Math.sqrt(3) + 0.3);
    this.picture(t, o.x - H, o.x - H + size, low, low + size, z, SHEET.ground, [[o.x - H, low], [o.x + H, low], ...outline(o).filter(([, y]) => y > low + 0.01)]);
    for (let i = 0; i < n; i++) {
      const c = o.x - H + l * (i + 0.5), top = foot + hw * Math.sqrt(3);
      const light = outline({ x: c, y: o.y, w: l, h: top - o.y, top: 'gothic' });
      const show = (what: Sheet, y0: number, y1: number, d = 0) => {
        const cut = [(p: V2) => p[1] - y0, (p: V2) => y1 - p[1]].reduce((q: V2[], f) => q.flatMap((a, k): V2[] => {
          const b = q[(k + 1) % q.length], [u, v] = [f(a), f(b)], s = u / (u - v);
          return [...(u >= 0 ? [a] : []), ...(u >= 0 !== v >= 0 ? [[a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s] as V2] : [])];
        }), light);
        if (cut.length > 2) this.picture(t, c - hw, c + hw, y0, y1, z + 0.012 + d, SHEET[what], cut);
      };
      if (clear) {
        this.sheet(o.tint, light, [], z + 0.012);
        const m = Math.max(1, Math.round((top - o.y) / 1.08)), h = (top - o.y) / m;
        for (let j = 1; j < m; j++) this.box('#26262a', c - hw, c + hw, o.y + j * h - 0.012, o.y + j * h + 0.012, z + 0.012, z + 0.036);
        if (i === (n > 3 ? 1 + (no % 2) : n >> 1) && o.y > 5) coat(this, no, c, o.y + 1.75 + (no % 3) * 0.27, z + 0.02, Math.min(0.46, l * 0.66));
      } else if (o.show === 'design') show(`light${i % 4}` as Sheet, o.y, top);
      else if (o.show !== 'ground') {
        const m = Math.max(1, Math.round((top - o.y) / (l * 2))), h = (top - o.y) / m;
        for (let j = 0; j < m; j++) {
          show(`glass${(no * 7 + (m - 1 - j) * n + i) % 17}` as Sheet, o.y + j * h, o.y + (j + 1) * h);
          // the iron that carries it
          if (j) this.box('#26262a', c - hw, c + hw, o.y + j * h - 0.018, o.y + j * h + 0.018, z + 0.01, z + 0.045);
        }
      } else show('ground', o.y, o.y + size);
    }
    tracery.eyes.forEach(([x, y, r, f, turn], i) => {
      const [u0, v0, u1, v1] = SHEET[f === 3 ? 'rose_leaf' : r < H * 0.28 && Math.abs(x) < 0.01 ? 'rose_red' : i % 2 ? 'rose_blue' : 'rose_green'], a = turn - Math.PI / 2, q = Math.PI / 12;
      const p = (e: number): V3 => [o.x + x + Math.cos(e) * r, spring + y + Math.sin(e) * r, z + 0.024];
      const uv = (e: number): V2 => [(u0 + u1) / 2 + (Math.cos(e - a) * (u1 - u0)) / 2, (v0 + v1) / 2 + (Math.sin(e - a) * (v1 - v0)) / 2];
      for (let k = 0; k < 24; k++) this.tri(t, [o.x + x, spring + y, z + 0.024], p(k * q), p((k + 1) * q), 1, [[(u0 + u1) / 2, (v0 + v1) / 2], uv(k * q), uv((k + 1) * q)]);
    });
    this.bars(STONE, tracery.bars, o.x, spring, z);
  }
  private windows = 0;
  /** surface over a grid of points, smooth; `p(i, j)` for i to n and j to m, seen from the side where i, j, normal are right-handed */
  net(t: Tint, n: number, m: number, p: (i: number, j: number) => V3, flip = false, light = 1) {
    const at: V3[][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => p(i, j)));
    const nor = at.map((row, i) => row.map((_, j): V3 => {
      const [a, b] = [at[Math.max(0, i - 1)][j], at[Math.min(n, i + 1)][j]];
      const [c, d] = [at[i][Math.max(0, j - 1)], at[i][Math.min(m, j + 1)]];
      const [ux, uy, uz, vx, vy, vz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2], d[0] - c[0], d[1] - c[1], d[2] - c[2]];
      const s = flip ? -1 : 1;
      const q: V3 = [(uy * vz - uz * vy) * s, (uz * vx - ux * vz) * s, (ux * vy - uy * vx) * s];
      return Math.hypot(...q) > 1e-12 ? q : [0, -1, 0];
    }));
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const [a, b, c, d]: V2[] = flip ? [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]] : [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
        const P = ([x, y]: V2) => at[x][y], N = ([x, y]: V2) => nor[x][y];
        this.tri(t, P(a), P(b), P(c), light, undefined, [N(a), N(b), N(c)]);
        this.tri(t, P(a), P(c), P(d), light, undefined, [N(a), N(c), N(d)]);
      }
  }
  /** Moulded bar along `line` on a surface: `at(u, v, out)` is a place on it, `out` metres before it. `w` wide, standing out by `d` both ways, with a narrow face between two hollows. */
  rib(t: Tint, line: V2[], at: (u: number, v: number, out: number) => V3, w: number, d: number) {
    const n = line.length - 1;
    if (n < 1) return;
    const shut = n > 2 && Math.hypot(line[0][0] - line[n][0], line[0][1] - line[n][1]) < 1e-6;
    if (this.far) return this.tube(t, line.map(([u, v]) => at(u, v, 0)), w * 0.45, 3);
    const way = (i: number): V2 => { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const side = line.map((_, i): V2 => {
      const a = way(i ? i - 1 : shut ? n - 1 : 0), b = way(i < n ? i : shut ? 0 : n - 1), k = Math.max(0.45, 1 + a[0] * b[0] + a[1] * b[1]);
      return [-(a[1] + b[1]) / k, (a[0] + b[0]) / k];
    });
    // half of the section, from the back over one flank to the face
    const S: V2[] = [[0.16, -1], [0.24, -0.94], [0.28, -0.6], [0.42, -0.3], [0.5, -0.12], [0.5, 0.12], [0.42, 0.3], [0.28, 0.6], [0.24, 0.94], [0.16, 1]];
    const ring = [...S, ...[...S].reverse().map(([x, y]): V2 => [-x, y])];
    const p = (i: number, j: number): V3 => { const [x, y] = ring[j % ring.length], [u, v] = line[i]; return at(u + side[i][0] * x * w, v + side[i][1] * x * w, y * d); };
    const [a, b, c, m] = [p(0, 4), p(1, 4), p(0, 5), at(...line[0], 0)];
    const [q, r, o] = [[0, 1, 2].map((e) => b[e] - a[e]), [0, 1, 2].map((e) => c[e] - a[e]), [0, 1, 2].map((e) => a[e] - m[e])];
    const out = (q[1] * r[2] - q[2] * r[1]) * o[0] + (q[2] * r[0] - q[0] * r[2]) * o[1] + (q[0] * r[1] - q[1] * r[0]) * o[2];
    this.net(t, n, ring.length, p, out < 0);
    if (!shut) for (const i of [0, n]) for (let j = 1; j + 1 < ring.length; j++) i ? this.tri(t, p(n, 0), p(n, j), p(n, j + 1)) : this.tri(t, p(0, 0), p(0, j + 1), p(0, j));
  }
  /** round bar through points, its ends open */
  tube(t: Tint, p: V3[], r: number, seg = 6) {
    const far = this.level === 'far' ? 3 : this.level === 'mid' ? 4 : seg;
    for (let i = 0; i + 1 < p.length; i++) this.limb(t, p[i], p[i + 1], r, r, far);
  }
}

/** letters of a few strokes on a field 4 wide and 6 high */
export const STROKES: Record<string, V2[][]> = {
  A: [[[0, 0], [2, 6], [4, 0]], [[0.8, 2.2], [3.2, 2.2]]], B: [[[0, 0], [0, 6], [2.6, 6], [3.4, 5.2], [3.4, 4], [2.6, 3.2], [0, 3.2]], [[2.6, 3.2], [3.9, 2.3], [3.9, 0.9], [2.9, 0], [0, 0]]], C: [[[3.9, 5], [3, 6], [1.2, 6], [0, 4.6], [0, 1.4], [1.2, 0], [3, 0], [3.9, 1]]],
  D: [[[0, 0], [0, 6], [2.4, 6], [4, 4.3], [4, 1.7], [2.4, 0], [0, 0]]], E: [[[3.7, 6], [0, 6], [0, 0], [3.7, 0]], [[0, 3.1], [2.9, 3.1]]], G: [[[3.9, 5], [3, 6], [1.2, 6], [0, 4.6], [0, 1.4], [1.2, 0], [3, 0], [3.9, 1], [3.9, 2.7], [2.3, 2.7]]], H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[2, 0], [2, 6]]], K: [[[0, 0], [0, 6]], [[3.9, 6], [0, 2.6]], [[1.5, 3.9], [4, 0]]], L: [[[0, 6], [0, 0], [3.6, 0]]], N: [[[0, 0], [0, 6], [4, 0], [4, 6]]], R: [[[0, 0], [0, 6], [2.8, 6], [3.8, 5.1], [3.8, 3.9], [2.8, 3], [0, 3]], [[2, 3], [4, 0]]],
  S: [[[3.7, 5.2], [2.8, 6], [1, 6], [0.1, 5.1], [0.1, 4.1], [1, 3.3], [3, 2.7], [3.9, 1.9], [3.9, 0.9], [3, 0], [1, 0], [0.1, 0.8]]], T: [[[2, 0], [2, 6]], [[0, 6], [4, 6]]], U: [[[0, 6], [0, 1.3], [1.1, 0], [2.9, 0], [4, 1.3], [4, 6]]], W: [[[0, 6], [1, 0], [2, 4], [3, 0], [4, 6]]],
  F: [[[3.7, 6], [0, 6], [0, 0]], [[0, 3.1], [2.9, 3.1]]], J: [[[3.4, 6], [3.4, 1.4], [2.4, 0], [1, 0], [0.1, 1.2]]], M: [[[0, 0], [0.3, 6], [2, 1.4], [3.7, 6], [4, 0]]], O: [[[1.2, 0], [0, 1.4], [0, 4.6], [1.2, 6], [2.8, 6], [4, 4.6], [4, 1.4], [2.8, 0], [1.2, 0]]], P: [[[0, 0], [0, 6], [2.8, 6], [3.8, 5.1], [3.8, 3.7], [2.8, 2.8], [0, 2.8]]],
  V: [[[0, 6], [2, 0], [4, 6]]], X: [[[0, 0], [4, 6]], [[0, 6], [4, 0]]], Y: [[[0, 6], [2, 3], [4, 6]], [[2, 3], [2, 0]]], Z: [[[0, 6], [4, 6], [0, 0], [4, 0]]], '.': [[[0.1, 0], [0.1, 0.5]]],
  0: [[[1.2, 0], [0.2, 1.4], [0.2, 4.6], [1.2, 6], [2.8, 6], [3.8, 4.6], [3.8, 1.4], [2.8, 0], [1.2, 0]]], 1: [[[0.8, 4.8], [2.2, 6], [2.2, 0]]], 3: [[[0.3, 5.2], [1.3, 6], [2.8, 6], [3.6, 5.1], [3.6, 4], [2.6, 3.2], [1.6, 3.2]], [[2.6, 3.2], [3.8, 2.2], [3.8, 1], [2.8, 0], [1.2, 0], [0.1, 0.9]]], 4: [[[3, 0], [3, 6], [0, 1.9], [4, 1.9]]],
  5: [[[3.5, 6], [0.6, 6], [0.3, 3.3], [2.4, 3.7], [3.8, 2.6], [3.8, 1.2], [2.6, 0], [1.1, 0], [0.1, 0.8]]], 6: [[[3.4, 5.6], [2.2, 6], [0.7, 4.7], [0.1, 2.4], [0.4, 0.8], [1.5, 0], [2.7, 0], [3.8, 1.1], [3.8, 2.3], [2.7, 3.5], [1.4, 3.3], [0.2, 2.2]]], 7: [[[0, 6], [4, 6], [1.5, 0]]],
};
STROKES.Q = [...STROKES.O, [[2.6, 1.4], [4.4, -0.6]]];
STROKES["'"] = STROKES['’'] = [[[2.3, 6], [1.8, 4.6]]];
STROKES['–'] = STROKES['-'] = [[[0, 3], [4, 3]]];
STROKES['&'] = [[[4, 0], [0.7, 4], [0.7, 5.2], [1.4, 6], [2.6, 6], [3.2, 5.2], [3.2, 4.3], [0, 1.8], [0, 0.9], [0.9, 0], [2.2, 0], [4, 2.7]]];
STROKES.ß = [[[0, 0], [0, 4.8], [1.1, 6], [2.4, 6], [3.4, 5], [3.4, 4], [2, 3], [3, 3], [4, 2.1], [4, 1], [3, 0], [2, 0]]];
for (const [c, base] of [['Ä', 'A'], ['Ö', 'O'], ['Ü', 'U']]) STROKES[c] = [...STROKES[base], [[1, 6.8], [1, 7.1]], [[3, 6.8], [3, 7.1]]];
STROKES.É = [...STROKES.E, [[1.8, 6.6], [2.9, 7.7]]];
STROKES[2] = [[[0, 4.7], [1.2, 6], [2.9, 6], [4, 4.8], [4, 3.8], [0, 0], [4, 0]]];
STROKES[8] = [[[1, 3], [0.2, 4], [0.2, 5], [1.2, 6], [2.8, 6], [3.8, 5], [3.8, 4], [3, 3], [1, 3], [0, 2], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [3, 3]]];
STROKES[9] = STROKES[6].map(line => line.map(([x, y]): V2 => [4 - x, 6 - y]));
/** A line of capitals from x on, `size` high, on the surface `at`: how far along, how far up. Drawn among the pictures, with a bare spot of a tablet, as shapes this small vanish from the clusters a few steps away. */
export function letters(k: InKit, t: Tint, text: string, x: number, y: number, size: number, at: (u: number, v: number) => V3) {
  const s = size / 6, h = 0.36 * s;
  [...text].forEach((c, i) => {
    for (const line of STROKES[c] ?? []) for (let j = 0; j + 1 < line.length; j++) {
      const [a, b] = [line[j], line[j + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [dx, dy] = [((b[0] - a[0]) / l) * h, ((b[1] - a[1]) / l) * h];
      const p = ([u, v]: V2, e: number, f: number): V3 => at(x + (i * 5.4 + u) * s + dx * e - dy * f, y + v * s + dy * e + dx * f);
      const uv: [V2, V2, V2] = [[0.45801, 0.7246], [0.45801, 0.7246], [0.45801, 0.7246]], q = [p(a, -0.7, -1), p(b, 0.7, -1), p(b, 0.7, 1), p(a, -0.7, 1)];
      k.tri(t, q[0], q[1], q[2], 1, uv);
      k.tri(t, q[0], q[2], q[3], 1, uv);
    }
  });
}
/** coat of arms of a town in leaded glass, w wide, its name on a ribbon over it; "Innsbruck", "Rattenberg" and "Hall" are in the cathedral */
function coat(k: InKit, no: number, x: number, y: number, z: number, w: number) {
  const RED: Tint = 'glass:#b01019', WHITE: Tint = 'glass:#d9d6cc', BLUE: Tint = 'glass:#1d6a74', GOLD: Tint = 'glass:#d99a10', GREEN: Tint = 'glass:#1f9a55', LEADS: Tint = '#141416', h = w * 1.16;
  const kind = no % 4, name = ['INNSBRUCK', 'RATTENBERG', 'WIEN', 'HALL'][kind];
  k.at(x, y, z, 0, () => {
    // half as wide as this at a height
    const half = (v: number) => (w / 2) * (v > h * 0.5 ? 1 : Math.sqrt(Math.max(0, 1 - (1 - v / (h * 0.5)) ** 2.1)));
    const round = (a: number, b: number, n = 14): V2[] => { const r = Array.from({ length: n + 1 }, (_, i): V2 => { const v = a + ((b - a) * i) / n; return [half(v), v]; }); return [...r, ...[...r].reverse().map(([u, v]): V2 => [-u, v])].filter(([u, v], i, all) => { const q = all[(i + 1) % all.length]; return Math.hypot(u - q[0], v - q[1]) > 1e-4; }); };
    let up = 0;
    const field = (t: Tint, p: V2[], lead = 0.009) => { k.sheet(t, p, [], ++up * 0.0012); k.bars(LEADS, [{ p: [...p, p[0]], w: lead, d: 0.006 }], 0, 0, up * 0.0012); };
    const disc = (t: Tint, u: number, v: number, r: number, n = 24) => field(t, Array.from({ length: n }, (_, i): V2 => [u + r * Math.cos((i / n) * 2 * Math.PI), v + r * Math.sin((i / n) * 2 * Math.PI)]));
    const q = w / 10;
    field(kind === 1 ? WHITE : RED, round(0, h), 0.014);
    if (kind === 0) {
      // the bridge over the Inn from above, its two piers with their boats
      for (const e of [-1, 1]) {
        field(WHITE, [[e * 2.1 * q - 1.1 * q, 7.2 * q], [e * 2.1 * q + 1.1 * q, 7.2 * q], [e * 2.1 * q + 1.1 * q, 8.3 * q], [e * 2.1 * q, 9.6 * q], [e * 2.1 * q - 1.1 * q, 8.3 * q]]);
        field(WHITE, [[e * 2.1 * q - 0.8 * q, 3.7 * q], [e * 2.1 * q + 0.8 * q, 3.7 * q], [e * 2.1 * q + 1.0 * q, 5.2 * q], [e * 2.1 * q - 1.0 * q, 5.2 * q]]);
      }
      for (let i = 0; i < 10; i++) field(WHITE, [[(-4.8 + i * 0.97) * q, 5.2 * q], [(-3.9 + i * 0.97) * q, 5.2 * q], [(-3.9 + i * 0.97) * q, 7.2 * q], [(-4.8 + i * 0.97) * q, 7.2 * q]], 0.006);
    } else if (kind === 1) {
      // a wheel over three hills
      field(GREEN, round(0, 3 * q, 8).filter(([, v]) => v < 3.01 * q));
      disc(GREEN, 0, 2.6 * q, 1.9 * q);
      k.bars('glass:#5d6b70', [{ p: Array.from({ length: 33 }, (_, i): V2 => [3.1 * q * Math.cos((i / 32) * 2 * Math.PI), 7.6 * q + 3.1 * q * Math.sin((i / 32) * 2 * Math.PI)]), w: 0.75 * q, d: 0.004 }], 0, 0, 0.009);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * Math.PI; k.bars('glass:#5d6b70', [{ p: [[0.5 * q * Math.cos(a), 7.6 * q + 0.5 * q * Math.sin(a)], [2.8 * q * Math.cos(a), 7.6 * q + 2.8 * q * Math.sin(a)]], w: 0.42 * q, d: 0.004 }], 0, 0, 0.009); }
      disc('glass:#5d6b70', 0, 7.6 * q, 0.75 * q, 16);
      for (const r of [2.72, 3.5]) k.bars(LEADS, [{ p: Array.from({ length: 33 }, (_, i): V2 => [r * q * Math.cos((i / 32) * 2 * Math.PI), 7.6 * q + r * q * Math.sin((i / 32) * 2 * Math.PI)]), w: 0.008, d: 0.007 }], 0, 0, 0.009);
    } else if (kind === 2) {
      // the white cross of Vienna
      const c = 5.8 * q, a = 0.95 * q;
      field(WHITE, [...round(0, c - a, 9).filter(([u]) => Math.abs(u) < 1e-9), [-a, 0.16 * q], [a, 0.16 * q], [a, c - a], [half(c - a), c - a], [half(c + a), c + a], [a, c + a], [a, h], [-a, h], [-a, c + a], [-half(c + a), c + a], [-half(c - a), c - a], [-a, c - a]].filter(([, v]) => v > 0.1 * q) as V2[]);
    } else {
      // a salt tub between two golden bars that stand for its lions
      field(WHITE, [[-1.25 * q, 2.6 * q], [1.25 * q, 2.6 * q], [1.6 * q, 9.8 * q], [-1.6 * q, 9.8 * q]]);
      for (const v of [4, 6.2, 8.4]) field(GOLD, [[-1.62 * q, v * q], [1.62 * q, v * q], [1.62 * q, (v + 0.55) * q], [-1.62 * q, (v + 0.55) * q]]);
      for (const e of [-1, 1]) {
        const lion: V2[] = [[2.0, 9.9], [2.5, 10.8], [3.3, 11], [4.1, 10.3], [4.3, 9.1], [3.9, 7.9], [4.2, 6.6], [3.9, 5], [3.5, 3.9], [2.9, 2.6], [2.0, 2.2], [2.5, 3.6], [2.6, 5], [2.1, 6.1], [1.7, 6.9], [2.5, 7.2], [2.4, 8.2], [1.6, 8.7], [2.2, 9.1]];
        field(GOLD, e > 0 ? lion.map(([u, v]): V2 => [u * q, v * q]) : lion.map(([u, v]): V2 => [-u * q, v * q]).reverse());
      }
    }
    // ribbon: rises to the middle, its ends fold back and hang
    const R = (u: number) => h + 1.5 * q + 0.9 * q * Math.cos((u / 6.2) * 1.5), T = 1.7 * q;
    for (const e of [-1, 1]) { const p: V2[] = [[5.4, 1.0], [7.2, 1.7], [7.3, -1.8], [6.3, -1.1], [5.4, -1.9]].map(([u, v]): V2 => [e * u * q, h + v * q]); field(BLUE, e > 0 ? [...p].reverse() : p); }
    const arc = Array.from({ length: 17 }, (_, i) => -6 + (i * 12) / 16);
    field('glass:#2b8a90', [...arc.map((u): V2 => [u * q, R(u) - T / 2]), ...[...arc].reverse().map((u): V2 => [u * q, R(u) + T / 2])]);
    const s = Math.min(0.2 * q, (10.6 * q) / (name.length * 5.2)), wide = name.length * 5.2 * s;
    [...name].forEach((c, i) => { const u = -wide / 2 + (i * 5.2 + 0.6) * s; for (const line of STROKES[c]) k.bars('glass:#c9f0e4', [{ p: line.map(([a, b]): V2 => [u + a * s, R((u + a * s) / q) + (b - 3) * s * 0.95]), w: 0.75 * s, d: 0.003 }], 0, 0, up * 0.0012 + 0.001); });
  });
}
/** draws against the inner face of a side wall, `d` metres from the middle; +z of the frame into the room; X turns places along the nave into the frame's x */
export const against = (k: InKit, s: number, d: number, draw: (X: (v: number) => number) => void) => k.at(0, 0, AXIS + s * d, s > 0 ? Math.PI : 0, () => draw((v) => (s > 0 ? -v : v)));

/** pointed arch of half width w and rise r: height above the springing at distance x from the middle */
export function pointed(w: number, r: number): (x: number) => number {
  const q = Math.max(r, w * 1.04);
  const R = (w * w + q * q) / (2 * w);
  return (x) => { const e = R - w + Math.min(w, Math.abs(x)); return Math.sqrt(Math.max(0, R * R - e * e)) * (r / q); };
}

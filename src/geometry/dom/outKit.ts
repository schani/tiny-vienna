import * as THREE from 'three';
import { type Raw, type Tint, type V2, type V3, blank, outline } from '../heroes/churchKit';
import { DARK, DEEP, type DomKit, type Glazed, TRIM, WALL } from '../heroes/domKit';
import { type Bar, Tracery } from '../heroes/domTracery';
import { FineKit } from './fineKit';

/**
 * The kit for the outside of the cathedral as one sees it from the street, scripts/bake_dom_out.ts: the same drawings as for the map
 * (geometry/stephansdom.ts), but every member carved out. Crockets are leaves that curl, pinnacles have panelled shafts with a gablet on
 * each side, saints stand in tabernacles, bars of tracery are hollowed. After "Exterior of St. Stephen's Cathedral, Vienna (2)", Commons.
 */

type Parts = Array<Raw & { finish: string }>;
export interface Piece { key: string; parts: Parts; places: THREE.Matrix4[] }
/** a niche waiting for its saint: the frame it stands in, and how tall it may be */
export interface Niche { place: THREE.Matrix4; h: number }
/** a canonical stamp mesh (bud, leaf, finial stem) built once at `refScale` */
export interface StampDef { key: string; parts: Parts; refScale: number }
/** a piece-local placement of a canonical stamp */
export interface StampRef { meshKey: string; matrix: THREE.Matrix4 }
export interface StampRegistry {
  defs: Map<string, StampDef>;
  buckets: Map<string, StampDef[]>;
  cache: Map<string, { def: StampDef; ratio: number }>;
  maxMergeErr: Map<string, number>;
}
export const createStampRegistry = (): StampRegistry => ({ defs: new Map(), buckets: new Map(), cache: new Map(), maxMergeErr: new Map() });

function isUnitSimilarity(m: THREE.Matrix4): boolean {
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

function partsMatchScaled(a: Parts, b: Parts, ratio: number, tol: number): number {
  if (a.length !== b.length) return -1;
  let maxD2 = 0;
  for (let p = 0; p < a.length; p++) {
    if (a[p].finish !== b[p].finish || a[p].pos.length !== b[p].pos.length) return -1;
    const pa = a[p].pos, pb = b[p].pos, na = a[p].nor, nb = b[p].nor, ca = a[p].col, cb = b[p].col;
    for (let i = 0; i < pa.length; i += 3) {
      const dx = pa[i] - pb[i] * ratio, dy = pa[i + 1] - pb[i + 1] * ratio, dz = pa[i + 2] - pb[i + 2] * ratio;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > tol * tol) return -1;
      if (d2 > maxD2) maxD2 = d2;
      const dn = Math.abs(na[i] - nb[i]) + Math.abs(na[i + 1] - nb[i + 1]) + Math.abs(na[i + 2] - nb[i + 2]);
      if (dn > 0.015) return -1;
      const dc = Math.abs(ca[i] - cb[i]) + Math.abs(ca[i + 1] - cb[i + 1]) + Math.abs(ca[i + 2] - cb[i + 2]);
      if (dc > 0.004) return -1;
    }
  }
  return Math.sqrt(maxD2);
}

const TAU = Math.PI * 2, HALF = Math.PI / 2;
const hex = (t: string) => { const v = parseInt(t.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
const seen = new Map<Tint, Tint>();
/** the finish by which the renderer knows a stuff, and the colour of stone that has not been cleaned for the map */
function sorted(t: Tint): Tint {
  let r = seen.get(t);
  if (r) return r;
  const i = t.indexOf(':'), kind = i < 0 || t.startsWith('plain') ? '' : t.slice(0, i), [a, b, c] = hex(t.slice(i + 1));
  const to = (k: string, m = [1, 1, 1]) => `${k}:#${[a, b, c].map((v, q) => Math.round(Math.min(255, v * m[q])).toString(16).padStart(2, '0')).join('')}`;
  const light = (a * 0.3 + b * 0.55 + c * 0.15) / 255, warm = a / Math.max(1, c), STONE = [0.87, 0.835, 0.785];
  if (kind === 'block' || kind === 'joint') r = to('block', STONE);
  // small rooms at the foot have lozenges in lead
  else if (t === 'glass:#4a5358') r = 'glass:#663333';
  else if (kind) r = to(kind);
  else if (light < 0.155 || t === '#26262a') r = to('gloom');
  else if (warm > 1.5 && light < 0.32) r = to('wood');
  else if (warm < 0.97 || light < 0.27) r = to('matt');
  else r = to('stone', STONE);
  seen.set(t, r);
  return r;
}

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export class OutKit extends FineKit {
  private readonly pieces = new Map<string, Piece>();
  private within: Array<{ places: Array<[string, THREE.Matrix4]> }> = [];
  private readonly kids = new Map<string, Array<[string, THREE.Matrix4]>>();
  private readonly niches: Array<{ of: string | null; place: THREE.Matrix4; h: number }> = [];
  private readonly pieceStamps = new Map<string, StampRef[]>();
  private now: string | null = null;
  /** drawn for a place high up, though its frame does not tell */
  lofty = false;
  /** when true, record buds/leaves/finial stems as canonical GPU stamps instead of baking triangles */
  stampMode = false;
  readonly stampRegistry: StampRegistry;

  constructor(stampRegistry: StampRegistry = createStampRegistry()) {
    super();
    this.stampRegistry = stampRegistry;
  }

  private recordStamp(meshKey: string, matrix: THREE.Matrix4) {
    const owner = this.now ?? '';
    let list = this.pieceStamps.get(owner);
    if (!list) this.pieceStamps.set(owner, (list = []));
    list.push({ meshKey, matrix });
  }

  private canonicalStamp(bucketKey: string, scale: number, build: (k: OutKit) => void): { def: StampDef; ratio: number } {
    const reg = this.stampRegistry;
    const ckey = `${bucketKey}|${scale.toFixed(6)}`;
    const hit = reg.cache.get(ckey);
    if (hit) return hit;
    const tmp = new OutKit();
    build(tmp);
    const parts = tmp.raw();
    let list = reg.buckets.get(bucketKey);
    if (!list) reg.buckets.set(bucketKey, (list = []));
    for (const def of list) {
      const ratio = scale / def.refScale;
      const err = partsMatchScaled(parts, def.parts, ratio, 0.000025);
      if (err >= 0) {
        if (err > (reg.maxMergeErr.get(def.key) ?? 0)) reg.maxMergeErr.set(def.key, err);
        const out = { def, ratio };
        reg.cache.set(ckey, out);
        return out;
      }
    }
    const def: StampDef = { key: `${bucketKey}#${list.length}`, parts, refScale: scale };
    list.push(def);
    reg.defs.set(def.key, def);
    const out = { def, ratio: 1 };
    reg.cache.set(ckey, out);
    return out;
  }

  protected tinted(t: Tint): Tint {
    return sorted(t);
  }
  // ---------------------------------------------------------------- the same thing in several places

  again(key: string, draw: () => void) {
    const [m, flip] = [this.m, this.flip];
    if (!this.pieces.has(key)) {
      const [buf, was] = [this.buf, this.now];
      this.buf = blank();
      this.m = new THREE.Matrix4();
      this.flip = false;
      this.now = key;
      const lofty = this.lofty;
      this.lofty ||= m.elements[13] > 16;
      const piece: Piece = { key, parts: [], places: [] };
      this.pieces.set(key, piece);
      this.kids.set(key, []);
      draw();
      piece.parts = this.raw();
      [this.buf, this.m, this.flip, this.now] = [buf, m, flip, was];
      this.lofty = lofty;
    }
    if (this.now) this.kids.get(this.now)!.push([key, m.clone()]);
    else this.within.push({ places: [[key, m.clone()]] });
  }
  /** all pieces with the places they stand at; what stands only once is `name` itself */
  taken(name: string): { pieces: Piece[]; niches: Niche[]; stamps: Map<string, StampRef[]> } {
    const whole: Piece = { key: name, parts: this.raw(), places: [new THREE.Matrix4()] };
    const put = (key: string, m: THREE.Matrix4) => {
      this.pieces.get(key)!.places.push(m);
      for (const [k, q] of this.kids.get(key)!) put(k, m.clone().multiply(q));
    };
    for (const { places: [[key, m]] } of this.within) put(key, m);
    const pieces = [whole, ...this.pieces.values()];
    const niches = this.niches.flatMap(({ of, place, h }): Niche[] => (of ? this.pieces.get(of)!.places.map((m) => ({ place: m.clone().multiply(place), h })) : [{ place, h }]));
    const stamps = new Map<string, StampRef[]>();
    for (const [k, list] of this.pieceStamps) stamps.set(k === '' ? name : k, list);
    return { pieces, niches, stamps };
  }

  // ---------------------------------------------------------------- foliage

  /** a leaf laid along a line in the plane x = 0, `wide` metres to each side at most, its edge lobed, its back bulging */
  private curl(t: Tint, line: V2[], wide: number, thick: number, lobes = 3, cup = 0.5) {
    // what is high up nobody sees from near
    const high = this.m.elements[13] > 16 || this.lofty, N = high ? 8 : 13, M = high ? 4 : 6;
    const at = (u: number): [V2, V2] => {
      const f = u * (line.length - 1), i = Math.min(line.length - 2, Math.floor(f)), k = f - i;
      const [a, b, c, d] = [line[Math.max(0, i - 1)], line[i], line[i + 1], line[Math.min(line.length - 1, i + 2)]];
      const p = [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k ** 3)) as V2;
      const v = [0, 1].map((q) => c[q] - a[q] + (4 * a[q] - 10 * b[q] + 8 * c[q] - 2 * d[q]) * k + 3 * (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k * k) as V2, l = Math.hypot(...v) || 1;
      return [p, [v[0] / l, v[1] / l]];
    };
    const face = (side: number) => {
      const p: V3[][] = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N, [q, d] = at(u);
        const swell = Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.93)), 0.6), lobe = 1 - 0.34 * Math.pow(Math.abs(Math.cos(u * lobes * Math.PI)), 3) * (1 - 0.4 * u);
        const w = wide * (0.22 + 0.78 * swell) * lobe;
        p.push(Array.from({ length: M + 1 }, (_, j): V3 => {
          const v = (j / M) * 2 - 1, r = 1 - v * v;
          // two folds beside the midrib, the edges bent back
          const h = thick * side * (0.25 + 0.75 * r) + wide * (cup * 0.42 * r - 0.16 * Math.exp(-14 * v * v) + 0.1 * Math.cos(v * 6.2) * r);
          return [v * w, q[0] - d[1] * -h, q[1] + d[0] * -h];
        }));
      }
      return p;
    };
    const [a, b] = [face(1), face(-1)];
    const skin = (p: V3[][], s: number) => {
      const n = p.map((row, i) => row.map((_, j): V3 => {
        const [x, y] = [sub(p[Math.min(N, i + 1)][j], p[Math.max(0, i - 1)][j]), sub(row[Math.min(M, j + 1)], row[Math.max(0, j - 1)])], c = cross(x, y);
        return [c[0] * s, c[1] * s, c[2] * s];
      }));
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
        const q: Array<[number, number]> = s > 0 ? [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]] : [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]];
        const [e, f, g, h] = q, P = ([x, y]: [number, number]) => p[x][y], Q = ([x, y]: [number, number]) => n[x][y];
        this.tri(t, P(e), P(f), P(g), 1, undefined, [Q(e), Q(f), Q(g)]);
        this.tri(t, P(e), P(g), P(h), 1, undefined, [Q(e), Q(g), Q(h)]);
      }
    };
    skin(a, -1);
    skin(b, 1);
    // edges
    for (let i = 0; i < N; i++) for (const j of [0, M]) { const [x, y, z, w] = [a[i][j], a[i + 1][j], b[i + 1][j], b[i][j]]; j ? this.quad(t, y, x, w, z) : this.quad(t, x, y, z, w); }
    this.quad(t, a[N][0], a[N][M], b[N][M], b[N][0]);
  }
  /** crocket: a stem that swings out of the stone, its leaf curling over into a bulge, two small ones beside it */
  bud(t: Tint, x: number, y: number, z: number, s: number) {
    if (this.stampMode && isUnitSimilarity(this.m)) {
      const e = this.m.elements;
      const hi = e[13] + e[1] * x + e[5] * y + e[9] * z > 16 || this.lofty;
      const col = this.tinted(t);
      const bkey = `bud|${col}|${s > 0.16 ? 1 : 0}|${hi ? 1 : 0}`;
      const { def, ratio } = this.canonicalStamp(bkey, s, (k) => { k.lofty = hi; k.bud(t, 0, 0, 0, s); });
      const mat = this.m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(ratio, ratio, ratio)));
      this.recordStamp(def.key, mat);
      return;
    }
    this.at(x, y, z, 0, () => {
      const lean: V2[] = [[-0.3, -0.12], [-0.02, 0.2], [0.2, 0.52], [0.52, 0.78], [0.86, 0.78], [0.98, 0.54], [0.82, 0.34], [0.64, 0.4]];
      this.curl(t, lean.map(([u, v]): V2 => [u * s, v * s]), s * 0.36, s * 0.07);
      if (s > 0.16) for (const e of [-1, 1]) this.at(e * s * 0.13, -s * 0.06, 0, e * 0.95, () => this.curl(t, ([[-0.18, -0.05], [0.02, 0.2], [0.2, 0.44], [0.42, 0.54], [0.56, 0.4], [0.46, 0.28]] as V2[]).map(([u, v]): V2 => [u * s, v * s]), s * 0.23, s * 0.05, 2));
      this.ball(t, [0, s * 0.42, s * 0.62], s * 0.17, 8);
    });
  }
  /** finial: stem, collar, four leaves in a cross, a smaller tier turned by an eighth, a bud on top */
  finial(t: Tint, x: number, y: number, z: number, h: number) {
    this.at(x, y, z, 0, () => {
      const r = h * 0.05;
      const stem = (k: OutKit, H: number) => {
        const R = H * 0.05;
        k.lathe(t, [[R * 1.5, 0], [R * 1.05, H * 0.12], [R, H * 0.2], [R * 1.9, H * 0.235], [R * 2, H * 0.265], [R * 1.1, H * 0.3], [R, H * 0.62], [R * 1.5, H * 0.66], [R * 1.1, H * 0.7], [R * 0.9, H * 0.84], [R * 1.7, H * 0.9], [R * 1.3, H * 0.965], [0, H]], 0, 0, 9);
      };
      if (this.stampMode && isUnitSimilarity(this.m)) {
        const col = this.tinted(t);
        const { def, ratio } = this.canonicalStamp(`fin|${col}`, h, (k) => stem(k, h));
        const mat = this.m.clone().multiply(new THREE.Matrix4().makeScale(ratio, ratio, ratio));
        this.recordStamp(def.key, mat);
      } else {
        stem(this, h);
      }
      const tier = (n: number, at: number, s: number, turn: number) => this.ring(n, r * 0.7, () => this.bud(t, 0, at, 0, s), turn);
      tier(4, h * 0.27, h * 0.2, 0);
      if (h > 0.45) tier(4, h * 0.3, h * 0.11, Math.PI / 4);
      if (h > 0.45) tier(4, h * 0.6, h * 0.14, Math.PI / 4);
    });
  }
  /** a lobed leaf on the wall */
  leaf(t: Tint, x: number, y: number, z: number, r: number, a: number, h?: number, out?: number) {
    if (h !== undefined && out !== undefined) return super.leaf(t, x, y, z, r, a, h);
    if (this.stampMode && isUnitSimilarity(this.m)) {
      const e = this.m.elements;
      const hi = e[13] + e[1] * x + e[5] * y + e[9] * z > 16 || this.lofty;
      const col = this.tinted(t);
      const bkey = `leaf|${col}|${hi ? 1 : 0}`;
      const { def, ratio } = this.canonicalStamp(bkey, r, (k) => { k.lofty = hi; k.leaf(t, 0, 0, 0, r, 0); });
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a);
      const mat = this.m.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(ratio, ratio, ratio)));
      this.recordStamp(def.key, mat);
      return;
    }
    const [c, s] = [Math.cos(a), Math.sin(a)], keep = this.m;
    // the leaf is drawn in the plane x = 0 along y and out along z; here y is its way on the wall
    this.m = keep.clone().multiply(new THREE.Matrix4().set(c, -s, 0, x, s, c, 0, y, 0, 0, 1, z, 0, 0, 0, 1));
    this.curl(t, ([[-0.02, -0.75], [0.16, -0.45], [0.3, 0], [0.34, 0.42], [0.26, 0.78], [0.1, 0.9]] as V2[]).map(([u, v]): V2 => [u * r * 0.8, v * r]), r * 0.62, r * 0.05, 3, 0.55);
    this.m = keep;
  }

  // ---------------------------------------------------------------- bars and panels

  /** moulded bars: a fillet between two hollows, the bends of a line rounded */
  bars(t: Tint, list: Bar[], x: number, y: number, z: number, deep = 1, lean?: (y: number) => number) {
    for (const { p: rough, w, d: d0 } of list) {
      const d = d0 * deep, closed = rough.length > 3 && Math.hypot(rough[0][0] - rough[rough.length - 1][0], rough[0][1] - rough[rough.length - 1][1]) < 1e-6;
      const p = rounder(rough, closed, w * 0.05), n = p.length, h = w / 2;
      const dir = (i: number): V2 => { const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
      const side = p.map((_, i): V2 => {
        const a = dir(i > 0 ? i - 1 : closed ? n - 2 : 0), b = dir(i < n - 1 ? i : closed ? 0 : n - 2), k = Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]);
        return [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
      });
      // from the ground of the bar to its middle: [share of the half width, share of the height]
      const prof: V2[] = w > 0.07 ? [[1, -0.35], [1, 0.2], [0.94, 0.27], [0.76, 0.34], [0.58, 0.5], [0.47, 0.74], [0.44, 0.9], [0.38, 0.985], [0.24, 1]] : [[1, -0.35], [0.94, 0.26], [0.62, 0.52], [0.42, 0.88], [0.24, 1]];
      const slope = prof.map((_, j): V2 => { const [a, b] = [prof[Math.max(0, j - 1)], prof[Math.min(prof.length - 1, j + 1)]], u = (b[0] - a[0]) * h, v = (b[1] - a[1]) * d, l = Math.hypot(u, v) || 1; return [v / l, -u / l]; });
      const at = (i: number, o: number, up: number): V3 => [x + p[i][0] + side[i][0] * o, y + p[i][1] + side[i][1] * o, z + up + (lean ? lean(p[i][1]) : 0)];
      for (let i = 0; i + 1 < n; i++) {
        for (const s of [1, -1]) for (let j = 0; j + 1 < prof.length; j++) {
          const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]] as V2[];
          const P = q.map(([a, b]) => at(a, s * prof[b][0] * h, prof[b][1] * d)), N = q.map(([a, b]): V3 => [side[a][0] * s * slope[b][0], side[a][1] * s * slope[b][0], slope[b][1]]);
          const [a, b, c, e] = s < 0 ? [0, 3, 2, 1] : [0, 1, 2, 3];
          this.tri(t, P[a], P[b], P[c], 1, undefined, [N[a], N[b], N[c]]);
          this.tri(t, P[a], P[c], P[e], 1, undefined, [N[a], N[c], N[e]]);
        }
        const f = prof[prof.length - 1][0] * h;
        this.quad(t, at(i, f, d), at(i, -f, d), at(i + 1, -f, d), at(i + 1, f, d));
      }
    }
  }
  /** the same bars seen from both sides, for work that stands free */
  private openwork(t: Tint, list: Bar[], x: number, y: number, z: number, deep = 1) {
    this.bars(t, list, x, y, z, deep);
    this.at(x, y, z, Math.PI, () => this.bars(t, list.map((b) => ({ ...b, p: b.p.map(([u, v]): V2 => [-u, v]) })), 0, 0, 0, deep));
  }
  /** Panelled wall: n sunk lights between hollowed mullions, cusped heads, under gablets if they are tall. */
  blind(x0: number, x1: number, y0: number, y1: number, z: number, n = Math.max(1, Math.round((x1 - x0) / 0.95)), t: Tint = WALL) {
    const l = (x1 - x0) / n, w = Math.min(0.16, l * 0.2), deep = Math.min(0.17, l * 0.24), back = z - deep;
    this.quad(t, [x0, y0, back], [x1, y0, back], [x1, y1, back], [x0, y1, back], 0.9);
    const tall = y1 - y0 > l * 3.2, hw = l / 2, head = Math.min(l * 0.95, (y1 - y0) * 0.3), spring = y1 - hw * 1.732 - (tall ? l * 0.62 : l * 0.1);
    const b = new Tracery(w), d = (deep / w) * 0.95;
    const up = (x: number, a: number, e: number) => b.bars.push({ p: [[x, a], [x, e]], w, d: deep * 0.98 });
    for (let i = 0; i <= n; i++) up(x0 + (i === 0 ? w * 0.3 : i === n ? l * n - w * 0.3 : i * l), y0, y1);
    const from = b.bars.length;
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * l;
      b.light(c, hw - w * 0.25, spring, 0.72);
      if (tall) {
        // gablet over the head, a foil between them, crockets on its slopes
        const [f, a] = [spring + hw * 0.55, y1 - l * 0.02];
        b.line([[c - hw * 0.96, f], [c, a], [c + hw * 0.96, f]], 0.62);
        b.foils(c, spring + hw * 1.98, hw * 0.2, 3, HALF, 0.3);
        for (const s of [-1, 1]) for (const u of [0.3, 0.62]) this.at(c + s * hw * 0.96 * (1 - u), f + (a - f) * u, z - deep * 0.4, s * HALF, () => this.bud(TRIM, 0, 0, 0, l * 0.17));
      } else if (l > 0.5) for (const s of [-1, 1]) b.foils(c + s * hw * 0.72, spring + hw * 1.45, hw * 0.17, 3, HALF, 0.28);
    }
    for (const q of b.bars.slice(from)) q.d = Math.min(q.d, deep * (q.w > w * 0.6 ? 0.9 : 0.62));
    void head; void d;
    this.bars(TRIM, b.bars, 0, 0, back);
    this.box(TRIM, x0, x1, y0 - 0.05, y0 + 0.05, back, z + 0.02);
  }

  // ---------------------------------------------------------------- members

  /** Pinnacle on a square shaft: panelled faces, a gablet on each, slim ones at its corners, a crocketed spire. */
  pinnacle(t: Tint, x: number, y: number, z: number, h: number, w: number, turn = 0, _rows = 0, shaft = 0.4) {
    this.at(x, y, z, turn, () => {
      const s = h * shaft, r = w / 2, g = Math.min(h * 0.22, w * 1.55), big = w > 0.42;
      const sunk = w * 0.09, e = r * 0.3;
      // shaft with a hollow on each face
      for (let i = 0; i < 4; i++) this.at(0, 0, 0, i * HALF, () => {
        const top = s - g * 0.1;
        if (s > w * 1.5) {
          this.quad(t, [-r, 0, r], [-r + e, 0, r], [-r + e, top, r], [-r, top, r]);
          this.quad(t, [r - e, 0, r], [r, 0, r], [r, top, r], [r - e, top, r]);
          this.quad(t, [-r + e, 0, r - sunk], [r - e, 0, r - sunk], [r - e, top, r - sunk], [-r + e, top, r - sunk], 0.9);
          for (const q of [-1, 1]) { const a = q * (r - e); q < 0 ? this.quad(t, [a, 0, r], [a, 0, r - sunk], [a, top, r - sunk], [a, top, r]) : this.quad(t, [a, 0, r - sunk], [a, 0, r], [a, top, r], [a, top, r - sunk]); }
          const head = new Tracery(w * 0.13), hw = r - e * 0.8, step = Math.max(w * 3.6, 1.1), n = Math.max(1, Math.floor(s / step));
          for (let q = 1; q <= n; q++) head.light(0, hw, (top * q) / n - hw * 1.75, 0.8).line([[-hw, (top * (q - 1)) / n + w * 0.12], [hw, (top * (q - 1)) / n + w * 0.12]], 1.1);
          for (const b of head.bars) b.d = Math.min(b.d, sunk * 1.05);
          this.bars(t, head.bars, 0, 0, r - sunk);
        } else this.quad(t, [-r, 0, r], [r, 0, r], [r, s, r], [-r, s, r]);
        // gablet: field, copings, crockets, flower
        const o = r * 1.22, f = s - g * 0.12, a = s + g;
        this.tri(t, [-o, f, r * 1.06], [o, f, r * 1.06], [0, a, r * 1.06]);
        this.tri(t, [o, f, r * 1.06], [r * 0.3, f + g * 0.5, 0], [0, a, r * 1.06]);
        this.tri(t, [-o, f, r * 1.06], [0, a, r * 1.06], [-r * 0.3, f + g * 0.5, 0]);
        this.bars(t, [{ p: [[-o, f], [0, a], [o, f]], w: w * 0.17, d: w * 0.15 }], 0, 0, r * 1.06);
        if (big) this.bars(t, new Tracery(w * 0.06).foiled(0, f + g * 0.34, w * 0.17, 3, HALF, 0.8).bars, 0, 0, r * 1.06);
        for (const q of [-1, 1]) for (const u of big ? [0.24, 0.52, 0.78] : [0.45]) this.at(q * o * (1 - u) + q * w * 0.05, f + (a - f) * u + w * 0.05, r * 1.1, q * HALF, () => this.bud(t, 0, 0, 0, w * (big ? 0.2 : 0.26)));
        this.finial(t, 0, a - w * 0.05, r * 1.1, w * 0.62);
        this.mould(t, [[-r * 1.02, r], [r * 1.02, r]], [[0, f - w * 0.16], [w * 0.05, f - w * 0.12], [w * 0.14, f - w * 0.02], [w * 0.15, f + w * 0.05], [0, f + w * 0.1]]);
      });
      this.lathe(t, [[r * 1.52, 0], [r * 1.52, w * 0.1], [r * 1.42, w * 0.16]], 0, 0, 4, [1, 1], Math.PI / 4);
      if (big) for (let i = 0; i < 4; i++) this.at(0, 0, 0, (i + 0.5) * HALF, () => {
        const d = r * 1.36, q = w * 0.11;
        this.at(0, s - w * 1.05, d, 0, () => {
          this.lathe(t, [[0, -w * 0.3], [q * 1.1, 0], [q * 1.2, w * 0.06], [q, w * 0.1], [q, w * 1.0], [q * 1.5, w * 1.06], [q * 1.4, w * 1.12], [0.004, w * 1.9]], 0, 0, 4, [1, 1], 0);
          for (let k = 0; k < 2; k++) this.ring(4, 0, () => this.bud(t, 0, w * (1.22 + k * 0.26), q * (0.75 - k * 0.32), w * 0.09));
          this.finial(t, 0, w * 1.78, 0, w * 0.36);
        });
      });
      // spire: four hollowed sides, crockets close together on its edges
      const y0 = s + g * 0.12, top = h * 0.93, r0 = r * 0.84, r1 = r * 0.12;
      for (let i = 0; i < 4; i++) this.at(0, 0, 0, i * HALF, () => {
        this.quad(t, [-r0, y0, r0], [r0, y0, r0], [r1, top, r1], [-r1, top, r1]);
        if (big) this.bars(t, [-1, 1].map((q) => ({ p: [[q * r0 * 0.93, 0], [q * r1 * 0.9, top - y0]] as V2[], w: w * 0.12, d: w * 0.05 })), 0, y0, 0, 1, (v) => r0 + ((r1 - r0) * v) / (top - y0) - w * 0.015);
      });
      const long = Math.hypot(top - y0, r0 * 1.414), n = Math.max(3, Math.min(20, Math.round(long / Math.max(0.2, w * 0.48))));
      for (let i = 0; i < 4; i++) this.at(0, 0, 0, (i + 0.5) * HALF, () => {
        for (let k = 0; k < n; k++) { const u = (k + 0.7) / (n + 0.4); this.bud(t, 0, y0 + (top - y0) * u - w * 0.08, (r0 + (r1 - r0) * u) * 1.36, w * (0.27 - 0.09 * u)); }
      });
      this.finial(t, 0, top - w * 0.3, 0, h - top + w * 1.15);
    });
  }
  /** the two copings of a gable: a hollowed bar in front, crockets close together on the back */
  rake(x: number, y: number, z: number, hw: number, h: number, c: number, d: number, t: Tint, back: boolean, step: number) {
    const len = Math.hypot(hw, h), [nx, ny] = [h / len, hw / len];
    for (const s of [-1, 1]) {
      this.slab(t, [[x + s * hw, y], [x + s * (hw + nx * c), y + ny * c], [x, y + h + c * (len / hw)], [x, y + h]], z - d, z, back);
      const mid = (o: number): V2[] => [[x + s * (hw + nx * c * o), y + ny * c * o], [x, y + h + c * o * (len / hw)]];
      this.bars(t, [{ p: mid(0.72), w: c * 0.5, d: c * 0.36 }, { p: mid(0.18), w: c * 0.34, d: c * 0.24 }], 0, 0, z);
      if (step > 5) continue;
      const b = Math.min(0.36, 0.13 + hw * 0.09), n = Math.max(2, Math.round(len / Math.max(0.3, Math.min(step, b * 1.7))));
      for (let i = 0; i < n; i++) {
        const u = (i + 0.55) / n;
        if (u > 0.96) continue;
        this.at(x + s * (hw * (1 - u) + nx * c), y + h * u + ny * c, z - d * 0.5, (s * Math.PI) / 2, () => this.bud(t, 0, 0, -b * 0.1, b));
      }
    }
  }
  parapet(x0: number, x1: number, y: number, h: number, z: number, t: Tint = TRIM, step = 1.15) {
    const n = Math.max(1, Math.round((x1 - x0) / (step * 0.76))), w = (x1 - x0) / n;
    this.mouldBand(t, x0, x1, y, y + h * 0.13, z, 0.15);
    this.mouldBand(t, x0, x1, y + h * 0.85, y + h, z, 0.19);
    const r = Math.min(w, h * 0.72) * 0.5, b = new Tracery(Math.max(0.07, r * 0.2));
    // foils in a ring, small ones in the corners round it
    b.foiled(0, 0, r, 4, Math.PI / 4, 0.95);
    const [cx, cy] = [w / 2, h * 0.36];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const q = (Math.hypot(cx, cy) - r) * 0.34; if (q > 0.05) b.foils(sx * (cx - q * 1.25), sy * (cy - q * 1.1), q * 0.9, 3, Math.atan2(-sy, -sx), 0.45); }
    b.line([[-w / 2, -h * 0.36], [-w / 2, h * 0.36]], 1.2);
    for (let i = 0; i < n; i++) this.openwork(t, b.bars, x0 + (i + 0.5) * w, y + h * 0.49, z, 1.1);
    this.box(t, x1 - 0.05, x1 + 0.05, y + h * 0.12, y + h * 0.88, z - 0.09, z + 0.09);
  }
  /** rail with a hollow under its edge, the same on both sides */
  private mouldBand(t: Tint, x0: number, x1: number, y0: number, y1: number, z: number, d: number) {
    const h = y1 - y0, prof: V2[] = [[d * 0.55, y0], [d * 0.6, y0 + h * 0.18], [d * 0.75, y0 + h * 0.36], [d, y0 + h * 0.5], [d, y0 + h * 0.72], [d * 0.86, y0 + h * 0.86], [d * 0.3, y1]];
    this.mould(t, [[x0, z], [x1, z]], prof);
    this.at(0, 0, z, Math.PI, () => this.mould(t, [[-x1, 0], [-x0, 0]], prof));
    this.quad(t, [x0, y1, z + d * 0.3], [x1, y1, z + d * 0.3], [x1, y1, z - d * 0.3], [x0, y1, z - d * 0.3]);
    this.quad(t, [x0, y0, z - d * 0.55], [x1, y0, z - d * 0.55], [x1, y0, z + d * 0.55], [x0, y0, z + d * 0.55]);
  }
  /** cornice over a frieze of undercut leaves on a waving stem */
  leafCornice(len: number, y: number, z: number, o = 0.4) {
    const [a, b] = [-len / 2, len / 2];
    this.mould(TRIM, [[a, z], [b, z]], [[0, y - 0.8], [o * 0.22, y - 0.76], [o * 0.34, y - 0.7], [o * 0.3, y - 0.64], [0.03, y - 0.6]]);
    this.quad(DARK, [a, y - 0.62, z + 0.02], [b, y - 0.62, z + 0.02], [b, y - 0.14, z + 0.02], [a, y - 0.14, z + 0.02], 0.8);
    this.mould(TRIM, [[a, z], [b, z]], [[0.02, y - 0.16], [o * 0.3, y - 0.15], [o * 0.55, y - 0.12], [o * 0.78, y - 0.05], [o * 0.95, y - 0.02], [o, y + 0.02], [o, y + 0.09], [o * 0.9, y + 0.13], [o * 0.45, y + 0.17], [0, y + 0.26]]);
    const n = Math.max(1, Math.round(len / 0.62)), l = len / n;
    const stem: V2[] = [];
    for (let i = 0; i <= n * 6; i++) stem.push([a + (i / 6) * l, y - 0.39 + Math.sin((i / 6) * Math.PI) * 0.1]);
    this.bars('#877d6f', [{ p: stem, w: 0.055, d: 0.08 }], 0, 0, z + 0.06);
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? 1 : -1, x = a + (i + 0.5) * l;
      this.at(0, 0, z, 0, () => {
        this.leaf('#877d6f', x, y - 0.4 + s * 0.03, 0.05, 0.27, s > 0 ? 0.35 : Math.PI - 0.35);
        this.leaf('#877d6f', x + l * 0.42, y - 0.42 - s * 0.05, 0.03, 0.19, s > 0 ? Math.PI + 0.75 : -0.75);
      });
      this.ball('#877d6f', [x + l * 0.2, y - 0.36, z + 0.16], 0.045, 8);
    }
  }
  /** string course: roll, hollow and a steep weathering */
  course(path: V2[], y: number, h: number, o: number, closed = true, t: Tint = TRIM) {
    this.mould(t, path, [[0, y - h * 0.5], [o * 0.18, y - h * 0.42], [o * 0.34, y - h * 0.3], [o * 0.42, y - h * 0.16], [o * 0.62, y - h * 0.06], [o * 0.92, y], [o, y + h * 0.1], [o, y + h * 0.28], [o * 0.88, y + h * 0.36], [0, y + h * 0.75]], closed);
  }
  /** hollows and rolls in three orders, one behind the other */
  protected jambs(size: number): V2[] {
    const out: V2[] = [[1, 0], [0.955, 0.012]], orders = size > 0.3 ? 3 : 2;
    for (let i = 0; i < orders; i++) {
      const [a, b] = [0.955 - (i / orders) * 0.9, 0.955 - ((i + 1) / orders) * 0.9], [p, q] = [0.012 + (i / orders) * 0.7, 0.012 + ((i + 1) / orders) * 0.7], w = a - b, d = q - p;
      // a hollow, a fillet, a roll that stands out before the next hollow
      for (const u of [0.25, 0.5, 0.75, 1]) out.push([a - w * 0.5 * (1 - Math.cos(u * HALF)), p + d * 0.72 * Math.sin(u * HALF)]);
      out.push([a - w * 0.56, p + d * 0.72]);
      for (const u of [0.15, 0.35, 0.55, 0.75, 1]) out.push([a - w * (0.78 - 0.22 * Math.cos(u * Math.PI)), p + d * (0.72 - 0.34 * Math.sin(u * Math.PI) + 0.28 * u)]);
    }
    out.push([0.055, 0.98], [0, 1]);
    return out;
  }

  /** moulded cap of a stage, its top sloping back to the next one: half widths and depths below and above */
  private cap(r: number, d: number, y: number, r2: number, d2: number, rise: number) {
    const o = 0.13, top = y + 0.07;
    this.mould(TRIM, [[-r, 0], [-r, d], [r, d], [r, 0]], [[0, y - 0.2], [0.025, y - 0.18], [0.035, y - 0.14], [0.02, y - 0.1], [0.03, y - 0.06], [0.075, y - 0.02], [0.115, y - 0.01], [o, y + 0.012], [o, y + 0.045], [o - 0.02, top]]);
    const a = r + o - 0.02, b = d + o - 0.02;
    this.quad(TRIM, [-a, top, b], [a, top, b], [r2, top + rise, d2], [-r2, top + rise, d2]);
    this.quad(TRIM, [a, top, b], [a, top, 0], [r2, top + rise, 0], [r2, top + rise, d2]);
    this.quad(TRIM, [-a, top, 0], [-a, top, b], [-r2, top + rise, d2], [-r2, top + rise, 0]);
  }
  /** three sides of a pier with chamfered edges */
  private trunk(t: Tint, r: number, d: number, y0: number, y1: number, c = 0.05) {
    const p: V2[] = [[-r, 0], [-r, d - c], [-r + c, d], [r - c, d], [r, d - c], [r, 0]];
    for (let i = 0; i + 1 < p.length; i++) this.quad(t, [p[i][0], y0, p[i][1]], [p[i + 1][0], y0, p[i + 1][1]], [p[i + 1][0], y1, p[i + 1][1]], [p[i][0], y1, p[i][1]]);
  }
  /** slim shaft with foot and capital */
  private reed(x: number, z: number, y0: number, y1: number, r: number, seg = 9) {
    const h = y1 - y0;
    this.lathe(TRIM, [[r * 1.9, 0], [r * 1.9, r * 1.6], [r * 1.45, r * 2.2], [r * 1.6, r * 2.8], [r, r * 3.6], [r, h - r * 5.2], [r * 1.35, h - r * 4.8], [r * 1.05, h - r * 4.2], [r * 1.5, h - r * 2], [r * 1.95, h - r * 1.4], [r * 1.95, h - r * 0.4], [0, h]].map(([a, b]) => [a, y0 + b]), x, z, seg);
  }
  /** Gablet w wide over an arch, a foiled circle in it, crockets on its slopes: from the springing up, in the plane z. */
  private gablet(w: number, y: number, z: number, h: number, thick = 0.09) {
    const H = w / 2, a = H * 0.8, apex = a * 1.5, foot = apex * 0.36;
    const arc: V2[] = [];
    for (let i = 0; i <= 12; i++) { const u = (i / 12) * 2 - 1, q = 1 - Math.abs(u); arc.push([u * a, apex * (0.18 * q + 0.82 * Math.sqrt(1 - (1 - q) ** 2))]); }
    const eye: V2 = [0, apex + (h - apex) * 0.27], r = (h - apex) * 0.2;
    // round the foiled circle the field is pierced: drawn as two halves
    for (const s of [-1, 1]) {
      const ring: V2[] = [];
      for (let i = 0; i <= 10; i++) { const q = -HALF + (i / 10) * Math.PI; ring.push([s * Math.cos(q) * r, eye[1] + Math.sin(q) * r]); }
      const side = arc.filter(([x]) => x * s >= -1e-6).sort((p, q) => Math.abs(q[0]) - Math.abs(p[0]));
      this.at(0, y, z, 0, () => this.slab(TRIM, [[s * H, 0], [s * H, foot], [0, h], ...[...ring].reverse(), ...[...side].reverse()], -thick, 0, true));
    }
    const b = new Tracery(w * 0.07);
    b.foils(eye[0], eye[1], r, 3, HALF, 0.7);
    // cusps hanging in the arch
    for (const s of [-1, 1]) b.line(Array.from({ length: 7 }, (_, i): V2 => { const u = i / 6; return [s * a * (0.98 - 0.62 * Math.sin(u * 2.2)), apex * (0.02 + 0.6 * u)]; }), 0.55);
    this.openwork(TRIM, b.bars, 0, y, z - thick * 0.5, 0.9);
    this.bars(TRIM, [{ p: arc, w: w * 0.075, d: w * 0.07 }, { p: [[-H * 1.04, foot * 0.8], [0, h], [H * 1.04, foot * 0.8]], w: w * 0.1, d: w * 0.1 }], 0, y, z);
    const n = Math.max(3, Math.round(Math.hypot(H, h - foot) / (w * 0.19)));
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; if (u < 0.93) this.at(s * H * (1 - u) + s * w * 0.05, y + foot + (h - foot) * u, z, s * HALF, () => this.bud(TRIM, 0, 0, 0, w * 0.125)); }
    this.finial(TRIM, 0, y + h - w * 0.04, z, w * 0.55);
  }
  /** needle: a square shaft, gablets at its head and a tall crocketed spire */
  private needle(x: number, y: number, z: number, h: number, w: number, turn = 0) {
    this.at(x, y, z, turn, () => {
      const s = h * 0.42, r = w / 2;
      this.box(TRIM, -r, r, 0, s, -r, r);
      for (let i = 0; i < 4; i++) this.at(0, 0, 0, i * HALF, () => {
        this.bars(TRIM, [{ p: [[-r * 1.12, s - w * 0.1], [0, s + w * 1.0], [r * 1.12, s - w * 0.1]], w: w * 0.22, d: w * 0.2 }], 0, 0, r);
        this.tri(TRIM, [-r * 1.1, s - w * 0.1, r], [r * 1.1, s - w * 0.1, r], [0, s + w, r]);
      });
      const top = h * 0.95, r0 = r * 0.8, n = Math.max(3, Math.round((top - s) / Math.max(0.17, w * 0.62)));
      this.lathe(TRIM, [[r0 * 1.3, s], [r * 0.12, top]], 0, 0, 4, [1, 1], Math.PI / 4);
      for (let k = 0; k < n; k++) { const u = (k + 0.9) / (n + 0.5); this.ring(4, r0 * 1.1 * (1 - u), () => this.bud(TRIM, 0, s + (top - s) * u, 0, w * (0.34 - 0.12 * u)), Math.PI / 4); }
      this.finial(TRIM, 0, top - w * 0.25, 0, h - top + w * 1.0);
    });
  }
  /** Tabernacle before the plane z = back: two shafts, a gablet on each free side, needles over the shafts and a tall spire between them. The saint stands at y. */
  private tabernacle(w: number, back: number, front: number, y: number, h: number, spire: number, shafts = true) {
    const H = w / 2, z = front - w * 0.09, spring = y + h * 1.0, up = w * 1.55;
    for (const s of [-1, 1]) {
      if (shafts) {
        this.reed(s * (H - w * 0.05), z, y - 0.24, spring, w * 0.05);
        this.reed(s * (H - w * 0.05), back + 0.03, y - 0.24, spring, w * 0.04, 7);
      } else this.lathe(TRIM, [[0, spring - w * 0.34], [w * 0.05, spring - w * 0.28], [w * 0.03, spring - w * 0.22], [w * 0.05, spring - w * 0.16], [w * 0.075, spring - w * 0.06], [w * 0.075, spring], [0, spring]], s * (H - w * 0.05), z, 8);
    }
    this.at(0, 0, 0, 0, () => this.gablet(w, spring, front, up));
    const deep = front - back;
    for (const s of [-1, 1]) this.at(s * H, 0, back + deep / 2, s * HALF, () => this.gablet(Math.max(deep, w * 0.5), spring, 0, up * 0.82));
    // vault over the saint
    this.lathe(DEEP, [[H * 1.2, spring + w * 0.05], [H * 0.9, spring + w * 0.42], [0, spring + w * 0.55]], 0, back + deep / 2, 4, [1, 1], Math.PI / 4);
    for (const s of [-1, 1]) {
      this.needle(s * (H - w * 0.02), spring - w * 0.05, front - w * 0.05, w * 2.1, w * 0.17);
      this.needle(s * (H - w * 0.02), spring - w * 0.05, back + 0.06, w * 2.5, w * 0.15);
    }
    // the storey behind the gablets, pierced, and its spire
    const mid = back + deep * 0.45, r = w * 0.27, y1 = spring + w * 0.5, y2 = spring + w * 1.75;
    this.at(0, 0, mid, 0, () => {
      this.box(DEEP, -r * 0.7, r * 0.7, y1, y2, -r * 0.7, r * 0.7);
      for (let i = 0; i < 4; i++) this.at(0, 0, 0, i * HALF, () => {
        const b = new Tracery(w * 0.05);
        b.light(0, r * 0.86, y2 - y1 - r * 1.8, 1);
        for (const s of [-1, 1]) b.line([[s * r * 0.9, 0], [s * r * 0.9, y2 - y1]], 1.3);
        this.bars(TRIM, b.bars, 0, y1, r * 0.72, 1.2);
        this.gablet(r * 2, y2 - r * 0.5, r * 1.02, r * 2.2, 0.05);
      });
      for (let i = 0; i < 4; i++) this.at(0, 0, 0, (i + 0.5) * HALF, () => this.needle(0, y1 + w * 0.2, r * 1.34, w * 2.1, w * 0.11));
      this.at(0, y2, 0, 0, () => {
        const r0 = r * 0.92, n = Math.max(5, Math.round(spire / 0.21));
        this.lathe(TRIM, [[r0, -0.05], [r0 * 1.04, 0.02], [w * 0.028, spire]], 0, 0, 8, [1, 1], Math.PI / 8);
        for (let k = 0; k < n; k++) { const u = (k + 1) / (n + 0.8); this.ring(4, r0 * (1 - u), () => this.bud(TRIM, 0, spire * u, 0, w * (0.17 - 0.07 * u)), Math.PI / 4); }
        this.finial(TRIM, 0, spire - w * 0.12, 0, w * 0.62);
      });
    });
  }
  override readonly hollow = true;
  /** Vestibule behind the arches: three bays of vaulting on wall shafts, panelled walls with a stone bench, two doors under a tympanum with Mary on the pillar between them. */
  hall(wide: number, top: number, leaves: () => void) {
    const w = wide - 0.07, [front, back, spring, crown] = [-1.58, -6.1, 4.9, top + 0.55], g = (w * 2) / 3, mid = (front + back) / 2, d = (front - back) / 2;
    this.deck('block:#8f867a', [[-w, front + 1.6], [w, front + 1.6], [w, back], [-w, back]], 0.235);
    // walls: bench, panels, string course; the lunettes above them are plain
    const wall = (x0: number, x1: number, z: number) => {
      this.quad(WALL, [x0, 0.2, z], [x1, 0.2, z], [x1, crown, z], [x0, crown, z]);
      this.box(TRIM, x0, x1, 0.2, 0.7, z, z + 0.42);
      this.box(TRIM, x0, x1, 0.7, 0.78, z, z + 0.47);
      this.blind(x0, x1, 0.95, 3.95, z + 0.1, Math.max(1, Math.round((x1 - x0) / 0.72)));
      this.mould(TRIM, [[x0, z + 0.1], [x1, z + 0.1]], [[0, 3.95], [0.05, 4], [0.1, 4.06], [0.1, 4.12], [0, 4.2]]);
    };
    for (const s of [-1, 1]) {
      this.at(0, 0, mid, s > 0 ? -HALF : HALF, () => wall(-d, d, -w));
      this.at(0, 0, 0, 0, () => wall(Math.min(s * 2.55, s * w), Math.max(s * 2.55, s * w), back));
    }
    // doors
    this.pierced(WALL, -2.55, 2.55, 0.2, crown, back, [{ x: 0, y: 0.2, w: 3.9, h: 5.7, top: 'gothic', fill: null, splay: 0.5, deep: 0.55, lights: 1, hood: false }]);
    this.at(0, 0, back - 0.5, 0, () => {
      for (const s of [-1, 1]) this.at(s * 1.02, 0, 0, 0, leaves);
      // nothing shines through beside the leaves
      this.quad('block:#17130f', [-2.4, 0.2, -0.06], [2.4, 0.2, -0.06], [2.4, 3.6, -0.06], [-2.4, 3.6, -0.06]);
      this.quad(WALL, [-2, 3.5, 0.02], [2, 3.5, 0.02], [2, 6, 0.02], [-2, 6, 0.02]);
      this.box(TRIM, -2, 2, 3.46, 3.74, 0, 0.16);
      this.mould(TRIM, [[-2, 0.1], [2, 0.1]], [[0, 3.72], [0.1, 3.76], [0.12, 3.82], [0, 3.88]]);
      const t = 0.045, arch = (x: number, y: number, r: number): Bar => ({ p: Array.from({ length: 13 }, (_, i): V2 => { const u = Math.abs(i - 6) / 6, a = (1 - u) * 1.047; return [x + Math.sign(i - 6) * (r - (2 * r - 2 * r * Math.cos(a))), y + 2 * r * Math.sin(a)]; }), w: t * 1.6, d: 0.09 });
      const ring = (x: number, y: number, r: number): Bar => ({ p: Array.from({ length: 21 }, (_, i): V2 => [x + r * Math.sin((i / 20) * 2 * Math.PI), y + r * Math.cos((i / 20) * 2 * Math.PI)]), w: t * 1.4, d: 0.08 });
      this.bars(TRIM, [-1.35, -0.8, 0.8, 1.35].map((x) => arch(x, 3.95, 0.25)), 0, 0, 0.02);
      this.bars(TRIM, [-0.95, 0.95].flatMap((x) => [ring(x, 4.75, 0.2), ring(x, 4.75, 0.1)]), 0, 0, 0.02);
      this.lathe(TRIM, [[0.16, 0.2], [0.16, 0.5], [0.12, 0.62], [0.12, 3.1], [0.2, 3.3], [0.24, 3.46]], 0, 0.12, 8, [1, 1], Math.PI / 8);
      this.saint(0, 4.05, 0.05, 1.25);
    });
    // vault: every bay is as high along its middle lines as a pointed arch over it
    const P = (u: number) => spring + (crown - spring) * (Math.sqrt(Math.max(0, 1 - ((u + 0.42) / 1.42) ** 2)) - 0) / Math.sqrt(1 - (0.42 / 1.42) ** 2);
    const N = 14;
    for (const i of [-1, 0, 1]) {
      const [hx, hz, cx] = [g / 2, d, i * g];
      const at = (u: number, v: number, sink = 0): V3 => [cx + u * hx, Math.max(P(Math.abs(u)), P(Math.abs(v))) - sink, mid + v * hz];
      const keep = this.soft;
      this.soft = 0.8;
      // four fields that meet along the diagonals
      for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const f = (r_: number, c_: number): V3 => { const o = r_ / N, q = (2 * c_) / N - 1; return at(a * o - b * o * q, b * o + a * o * q); };
        const [p, q, s, t] = [f(r, c), f(r + 1, c), f(r + 1, c + 1), f(r, c + 1)];
        this.tri(WALL, p, s, q, 0.95);
        if (r) this.tri(WALL, p, t, s, 0.95);
      }
      this.soft = keep;
      const rib = (list: V3[], r: number) => list.slice(1).forEach((q, j) => this.limb(TRIM, list[j], q, r, r, 8));
      const along = (f: (t: number) => V3) => Array.from({ length: 19 }, (_, j) => f(j / 9 - 1));
      rib(along((t) => at(t, t, 0.05)), 0.075);
      rib(along((t) => at(t, -t, 0.05)), 0.075);
      rib(along((t) => at(t, 0, 0.02)), 0.05);
      rib(along((t) => at(0, t, 0.02)), 0.05);
      if (i < 1) rib(along((t) => at(1, t, 0.06)), 0.1);
      this.lathe(TRIM, [[0.004, crown - 0.24], [0.16, crown - 0.2], [0.2, crown - 0.12], [0.14, crown + 0.02]], cx, mid, 10);
    }
    // shafts under the springers
    for (const x of [-w + 0.08, w - 0.08]) for (const z of [back + 0.12, front - 0.1])
      this.lathe(TRIM, [[0.2, 0.78], [0.2, 0.92], [0.11, 1.04], [0.11, spring - 0.4], [0.17, spring - 0.12], [0.2, spring - 0.06], [0.2, spring + 0.05], [0.004, spring + 0.1]], x, z, 12);
    for (const x of [-g / 2, g / 2]) {
      this.lathe(TRIM, [[0.004, spring - 0.75], [0.06, spring - 0.62], [0.09, spring - 0.45], [0.19, spring - 0.12], [0.2, spring - 0.06], [0.2, spring + 0.05], [0.004, spring + 0.1]], x, back + 0.12, 10);
      this.at(x, 0, back + 0.12, 0, () => this.ring(6, 0, () => this.bud(TRIM, 0, spring - 0.28, 0.13, 0.13)));
    }
  }
  /** a saint's place on a wall or a corner: console of leaves, tabernacle; the saint comes by itself */
  saint(x: number, y: number, z: number, h: number, spire = true) {
    this.at(x, y, z, 0, () => {
      this.niches.push({ of: this.now, place: this.m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, h * 0.19)), h });
      this.again(`tabernacle ${spire} ${h.toFixed(2)}`, () => {
        const c = h * 0.19;
        // a half-octagon that draws in downward, two rows of leaves under its edge, a small knob
        this.lathe(TRIM, [[0.004, -h * 0.44], [h * 0.035, -h * 0.415], [h * 0.04, -h * 0.38], [h * 0.022, -h * 0.355], [h * 0.035, -h * 0.33], [h * 0.075, -h * 0.2], [h * 0.115, -h * 0.13], [h * 0.165, -h * 0.095], [h * 0.185, -h * 0.085], [h * 0.185, -h * 0.05], [h * 0.165, -h * 0.03], [h * 0.165, 0], [0, 0]], 0, c, 8, [1, 1], Math.PI / 8);
        this.at(0, 0, c, 0, () => this.ring(8, 0, () => this.bud(TRIM, 0, -h * 0.215, h * 0.075, h * 0.085), Math.PI / 8));
        this.at(0, 0, c, 0, () => this.ring(8, 0, () => this.bud(TRIM, 0, -h * 0.315, h * 0.04, h * 0.07)));
        if (spire) return this.tabernacle(h * 0.44, 0.02, h * 0.42, 0, h, h * 0.75, false);
        const w = h * 0.46, top = h * 1.04;
        this.lathe(TRIM, [[w * 0.5, top], [w * 0.56, top + 0.03], [w * 0.56, top + h * 0.05], [w * 0.5, top + h * 0.07], [w * 0.36, top + h * 0.2], [0, top + h * 0.42]], 0, c, 8, [1, 1], Math.PI / 8);
        this.at(0, 0, c, 0, () => this.ring(8, 0, () => this.gablet(w * 0.42, top - h * 0.12, w * 0.52, w * 0.72, 0.04)));
      });
    });
  }
  /** Buttress from its first cap up, after "Exterior of St. Stephen's Cathedral, Vienna (2)", Commons: a saint in a tabernacle on the cap, panelled stages that draw in, slim needles past the parapet. */
  shaft(w: number, depth: number, o: { head: number; pin: number; saint?: number }) {
    const r = w / 2, foot = o.head * 0.38, nave = depth > 3, y1 = nave ? 8.5 : o.saint ? 8.85 : o.head * 0.46;
    // the ashlar goes on to the cap
    this.trunk(WALL, r, depth, 0.2, y1 - 0.2, 0.02);
    this.masonry(-r, r, foot - 0.18, y1 - 0.2, depth, { ends: [true, true] });
    for (const s of [-1, 1]) this.at(s * r, 0, depth / 2, s * HALF, () => this.masonry(-depth / 2, depth / 2, foot - 0.18, y1 - 0.2, 0, { ends: [s > 0, s < 0] }));
    /** two sunk lights on the front and on each side, a foiled circle over them */
    const panel = (r: number, d: number, a: number, b: number, eye: boolean) => {
      const face = (half: number) => {
        const hw = half - 0.05, sq = eye ? Math.min(hw * 2, (b - a) * 0.3) : 0, t = new Tracery(0.085);
        this.quad(WALL, [-half, a, -0.13], [half, a, -0.13], [half, b, -0.13], [-half, b, -0.13], 0.92);
        for (const x of [-hw, 0, hw]) t.line([[x, 0], [x, b - a - sq]], x ? 1.3 : 0.9);
        for (const s of [-1, 1]) t.light(s * hw * 0.5, hw * 0.47, b - a - sq - hw * 1.0, 0.75);
        if (eye) {
          const c = b - a - sq / 2;
          t.line([[-hw, c - sq / 2], [-hw, c + sq / 2], [hw, c + sq / 2], [hw, c - sq / 2]], 1.1).foiled(0, c, Math.min(hw, sq / 2) * 0.86, 5, HALF, 0.85);
        }
        for (const q of t.bars) q.d = Math.min(q.d * 1.5, 0.135);
        this.bars(TRIM, t.bars, 0, a, -0.13);
      };
      this.at(0, 0, d, 0, () => face(r));
      for (const s of [-1, 1]) {
        const n = Math.max(1, Math.round(d / (r * 2)));
        for (let i = 0; i < n; i++) this.at(s * r, 0, ((i + 0.5) * d) / n, s * HALF, () => face(d / n / 2));
      }
    };
    /** corner shafts of a stage, each ending in a needle at its own height */
    const reeds = (r: number, d: number, a: number, b: number, more: number[]) => {
      [[-r, d], [r, d], [-r, d * 0.45], [r, d * 0.45]].forEach(([x, z], i) => {
        const e = b + more[i % more.length];
        this.at(x, 0, z, x < 0 ? -Math.PI / 4 : Math.PI / 4, () => {
          this.box(TRIM, -0.055, 0.055, a, e, -0.055, 0.075);
          for (let y = a + 2.1; y < e - 1; y += 2.3) { this.box(TRIM, -0.08, 0.08, y - 0.03, y + 0.03, -0.055, 0.1); this.needle(0, y, 0.1, 1.15, 0.085); }
          this.needle(0, e - 0.02, 0, 1.5, 0.15);
        });
      });
    };
    let y = y1, rr = r * 0.86, d = depth * 0.86;
    if (nave) {
      // panelled stage, then the saint
      this.cap(r, depth, y1, rr, d, 0.28);
      panel(rr, d, y1 + 0.32, 13.05, true);
      this.trunk(WALL, rr * 0.98, d - 0.14, y1 + 0.3, 13.1);
      y = 13.25;
      this.cap(rr, d, y, rr * 0.72, d * 0.62, 0.3);
      this.standing(rr, d, y, 2.15);
      [rr, d] = [rr * 0.74, d * 0.66];
      this.trunk(WALL, rr, d, y + 0.3, 19.2);
      reeds(rr, d, y + 0.35, 17.6, [0.6, 0, 1.2]);
      y = 19.2;
    } else {
      this.cap(r, depth, y1, rr * 0.86, d * 0.72, 0.26);
      if (o.saint) this.lowNiche(r * 0.98, depth, y1, 2.1);
      [rr, d] = [rr * 0.86, d * 0.72];
      this.trunk(WALL, rr, d, y1 + 0.26, 13.4);
      reeds(rr, d, y1 + 0.35, o.saint ? 12.6 : 10.8, [0.4, 0]);
      y = 13.6;
      this.cap(rr, d, y, rr * 0.86, d * 0.9, 0.22);
      [rr, d] = [rr * 0.86, d * 0.9];
      panel(rr, d, y + 0.24, 19.6, false);
      this.trunk(WALL, rr * 0.98, d - 0.14, y + 0.24, 19.6);
      reeds(rr, d, y + 0.3, 17.4, [1.4, 0.2]);
      y = 19.6;
    }
    // past the parapet
    const top = o.pin - y;
    this.cap(rr, d, y, rr * 0.8, d * 0.86, 0.2);
    this.trunk(TRIM, rr * 0.78, d * 0.84, y + 0.2, y + 2.4);
    this.cap(rr * 0.78, d * 0.84, y + 2.45, rr * 0.5, d * 0.5, 0.5);
    this.pinnacle(TRIM, 0, y + 1.6, d * 0.45, top - 1.6, Math.min(0.72, rr * 1.15), 0, 6, 0.5);
    this.needle(0, y + 0.2, d * 0.92, top * 0.62, 0.3);
    for (const s of [-1, 1]) this.needle(s * rr * 0.86, y - 0.4, d * 0.72, top * 0.5, 0.2);
  }
  /** Low niches on the west buttresses. See Jorge Franganillo, Vienna
   * Stephansplatz, 23 May 2019, Commons 49579657281. The tracery stands
   * free in front of the vault. The face of the next lift of masonry is
   * at 0.86 × 0.72 of the pier depth, even on the short west returns. */
  private lowNiche(r: number, d: number, y: number, h: number) {
    const stone: Tint = '#c6b28d', shade: Tint = '#a38d6e';
    const w = r * 1.72, back = d * 0.86 * 0.72 + 0.02, z = back + 0.405, front = back + 0.69;
    const foot = y + 0.37, spring = foot + h + 0.03;
    this.niches.push({ of: this.now, place: this.m.clone().multiply(new THREE.Matrix4().makeTranslation(0, foot, z)), h });
    this.box(stone, -r * 0.73, r * 0.73, y + 0.14, y + 0.3, back - 0.22, z);
    this.lathe(stone, [[0, y - 0.065], [r * 0.61, y - 0.065], [r * 0.7, y + 0.005],
      [r * 0.74, y + 0.035], [r * 0.73, y + 0.07], [r * 0.81, y + 0.19],
      [r * 0.94, y + 0.226], [r * 0.96, y + 0.262], [r * 0.91, y + 0.285],
      [r * 0.94, y + 0.305], [r * 0.94, foot - 0.02], [r * 0.9, foot], [0, foot]],
    0, z, 24, [1, 0.77]);
    for (let i = -6; i <= 6; i++) {
      const a = i * Math.PI / 12;
      this.at(Math.sin(a) * r * 0.78, y + 0.061, z + Math.cos(a) * r * 0.6, a,
        () => this.bud(stone, 0, 0, 0, 0.155));
    }
    this.box(shade, -w * 0.46, w * 0.46, foot, spring + 0.52, back - 0.09, back);
    const hood = (width: number) => {
      // The outer drip stands proud of a second cusped arch. Stagger
      // the crocket tips up the rake so the openings remain clear.
      const b = new Tracery(width * 0.043), inner = new Tracery(width * 0.027);
      for (const s of [-1, 1]) {
        b.line([[s * 0.46 * width, 0], [s * 0.32 * width, 0.255], [0, 0.84]], 1.12);
        inner.line([[s * width * 0.415, 0], [s * width * 0.27, 0.25], [0, 0.735]], 1);
        for (let i = 0; i < 5; i++) {
          const t = 0.11 + i * 0.18, x = s * width * (0.46 - t * 0.46);
          this.at(x, t * 0.84, 0, s * 1.11, () => this.bud(stone, 0, 0, 0, 0.111 - i * 0.009));
        }
        const arc = (r: number, h: number) => Array.from({ length: 13 }, (_, i): V2 => {
          const a = Math.PI * i / 12;
          return [s * width * (0.222 + r * Math.cos(a)), h * Math.sin(a)];
        });
        b.line(arc(0.222, 0.19), 0.95);
        inner.line(arc(0.198, 0.148), 0.9);
        for (const k of [-1, 1]) inner.line([[s * width * (0.222 + k * 0.178), 0.063],
          [s * width * (0.222 + k * 0.096), 0.075], [s * width * (0.222 + k * 0.078), 0.134]], 0.82);
      }
      b.foiled(0, 0.331, width * 0.156, 3, HALF, 0.76);
      inner.foiled(0, 0.331, width * 0.129, 3, HALF, 0.88);
      this.bars(stone, inner.bars, 0, 0, -0.019, 1.28);
      this.bars(stone, b.bars, 0, 0, 0, 1.15);
      this.finial(stone, 0, 0.797, 0, 0.29);
      this.lathe(stone, [[0, -0.087], [0.054, -0.066], [0.027, -0.043], [0.042, 0.019], [0, 0.027]], 0, 0, 8);
    };
    const mid = (back + front) / 2;
    this.at(0, spring, front, 0, () => hood(w));
    for (const s of [-1, 1]) {
      const x = s * w * 0.45;
      this.at(x, spring, mid, s * HALF, () => hood(front - back));
      this.reed(x, front, foot - 0.05, spring, 0.045);
      this.reed(x, back, foot - 0.06, spring, 0.038);
      this.needle(x, spring - 0.04, front, 1.76, 0.148);
      for (const side of [-1, 1]) this.reed(x + side * 0.063, front + 0.052, spring - 0.04, spring + 0.695, 0.022);
      this.needle(x, spring - 0.04, back + 0.01, 2.02, 0.125);
    }
    this.lathe(shade, [[0, spring + 0.17], [w * 0.48, spring + 0.39],
      [w * 0.36, spring + 0.49], [0, spring + 0.51]], 0, mid, 8, [1, 0.72]);
    this.needle(0, spring + 0.425, mid, 2.35, w * 0.24);
  }
  /** saint and tabernacle on the cap of a pier: r half as wide, d deep, the cap at y */
  private standing(r: number, d: number, y: number, h: number) {
    const w = r * 1.72, front = d - 0.02, back = front - w * 0.82, z = back + w * 0.46;
    this.box(TRIM, -w * 0.5, w * 0.5, y - 0.02, y + 0.12, back - 0.2, front + 0.03);
    this.lathe(TRIM, [[w * 0.36, y + 0.1], [w * 0.36, y + 0.17], [w * 0.3, y + 0.2], [w * 0.27, y + 0.27], [w * 0.3, y + 0.33], [w * 0.3, y + 0.37], [0, y + 0.37]], 0, z, 8, [1, 1], Math.PI / 8);
    this.niches.push({ of: this.now, place: this.m.clone().multiply(new THREE.Matrix4().makeTranslation(0, y + 0.37, z)), h: h * 1.05 });
    this.box(WALL, -w * 0.42, w * 0.42, y + 0.1, y + h * 1.5, back - 0.35, back);
    this.tabernacle(w, back, front, y + 0.37, h, h * 0.95);
  }

  // ---------------------------------------------------------------- windows

  /** the colour of a pane tells the renderer how it is leaded: red 0.2 figured glass, 0.4 lozenges, 0.6 small squares, 0.8 boards */
  pane(o: Glazed, z: number) {
    if (o.pane === 'louvre') return this.boards(o, z);
    this.glazed(o, z, { dark: 'glass:#333333', blue: 'glass:#663333', grid: 'glass:#993333' }[o.pane ?? 'dark']);
  }
  private glazed(o: Glazed, z: number, code: Tint) {
    const keep = this.tinted;
    this.tinted = (t) => (t.startsWith('glass') ? code : sorted(t));
    super.pane({ ...o, tint: undefined }, z);
    this.tinted = keep;
  }
  /** sloping boards of a bell chamber */
  private boards(o: Glazed, z: number) {
    const edge = outline(o), [lo, hi] = [o.y, o.y + o.h];
    const half = (y: number) => { let m = 0; edge.forEach((a, i) => { const b = edge[(i + 1) % edge.length]; if (a[1] <= y !== b[1] <= y) m = Math.max(m, Math.abs(a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) - o.x)); }); return m; };
    this.sheet('#26262a', edge, [], z - 0.35);
    for (let y = lo + 0.12; y < hi - 0.15; y += 0.3) { const w = Math.min(half(y), half(y + 0.18)); if (w > 0.1) this.slabAt('#5a5048', o.x - w, o.x + w, y, z - 0.02); }
    const n = o.lights ?? 1, l = o.w / n, b = new Tracery(0.13);
    if (o.top === 'gothic') this.glazed({ ...o, pane: 'dark' }, z + 0.04, 'gloom:#26262a');
    else { for (let i = 1; i < n; i++) b.line([[o.x - o.w / 2 + i * l, lo], [o.x - o.w / 2 + i * l, hi]]); this.bars(TRIM, b.bars, 0, 0, z); }
  }
  private slabAt(t: Tint, x0: number, x1: number, y: number, z: number) {
    this.quad(t, [x0, y, z], [x1, y, z], [x1, y + 0.24, z - 0.2], [x0, y + 0.24, z - 0.2]);
    this.quad(t, [x0, y - 0.03, z], [x1, y - 0.03, z], [x1, y, z], [x0, y, z], 0.8);
    this.quad(t, [x1, y - 0.03, z], [x0, y - 0.03, z], [x0, y + 0.21, z - 0.2], [x1, y + 0.21, z - 0.2], 0.6);
  }
}

/** a line whose gentle bends have become curves; sharp corners stay */
function rounder(p: V2[], closed: boolean, stray: number): V2[] {
  const n = p.length - 1;
  if (n < 2) return p;
  const of = (i: number): V2 => (closed ? p[((i % n) + n) % n] : p[Math.max(0, Math.min(n, i))]);
  const out: V2[] = [];
  const cos = (a: V2, b: V2, c: V2) => { const [u, v] = [[b[0] - a[0], b[1] - a[1]], [c[0] - b[0], c[1] - b[1]]], m = Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]); return m < 1e-12 ? 1 : (u[0] * v[0] + u[1] * v[1]) / m; };
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [of(i - 1), of(i), of(i + 1), of(i + 2)], [e, f] = [cos(a, b, c), cos(b, c, d)], turn = Math.acos(Math.max(-1, Math.min(1, Math.max(0.72, Math.min(e, f)))));
    const l = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.min(e, f) > 0.9998 || Math.min(e, f) < 0.72 ? 1 : Math.max(1, Math.min(4, Math.ceil(Math.sqrt((l * turn) / 8 / Math.max(0.0008, stray)))));
    for (let k = 0; k < m; k++) { const u = k / m; out.push(m === 1 ? b : ([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3)) as V2)); }
  }
  out.push(p[n]);
  return out;
}
export type { DomKit };

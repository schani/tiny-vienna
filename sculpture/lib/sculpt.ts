import earcut from 'earcut';
import { IDENT, add, applyXf, applyR, compose, cross, dot, euler, len, mul, norm, sub, type V3, type Xf } from './math.ts';
import { shade } from './materials.ts';

/**
 * Sculpting kit. Units: metres, +Y up, the statue's FRONT faces +Z, its own LEFT is +X.
 *
 * Soft parts (ball, limb, ell, slab, tube, sheet) are signed-distance shapes that melt
 * together inside a `piece`; hard parts (block, stack, lathe, ...) are crisp flat-shaded masonry.
 */
export interface Soft {
  /** tone name (materials.ts) or '#rrggbb' */
  m?: string;
  /** blend radius in metres into whatever was added before (0 = hard crease) */
  k?: number;
  /** carve this shape out instead of adding it */
  cut?: boolean;
}
export interface LimbOpt extends Soft {
  /** drapery flutes running along the limb: n flutes, amp metres, growing toward the b end */
  folds?: { n: number; amp: number; phase?: number; twist?: number };
  /** flatten the cross-section: squash[0] = axis, squash[1] = factor (<1 thinner) */
  squash?: [V3, number];
  /** oblique pull creases across the limb, as on sleeves and trouser legs: n along its length, amp metres */
  wrinkle?: { n: number; amp: number; phase?: number };
  /** surface relief of little staggered bosses: ring mail, scales, coarse fur. size = pitch, amp = height, in metres; wave = regular wavy rows across the limb instead */
  bump?: { size: number; amp: number; long?: number; wave?: boolean };
}
interface Prim {
  /** signed distance; beyond `max` any larger value will do */
  f: (x: number, y: number, z: number, max?: number) => number;
  c: V3;
  r: number;
  k: number;
  m: string;
  cut: boolean;
  /** parts of one tube or cloth: joined without blending before the whole melts into the piece */
  g: number;
  /** a whole piece as one part, its skin moved out by `swell` */
  set?: Prim[];
  swell?: number;
}
interface Piece {
  prims: Prim[];
  cell: number;
  ao?: number;
  /** cell of the enclosing piece, for detail pieces */
  base?: number;
  kids: Piece[];
  parent?: Piece;
  raw?: MeshData;
}
export interface MeshData {
  pos: number[];
  nrm: number[];
  col: number[];
  idx: number[];
}
const emptyMesh = (): MeshData => ({ pos: [], nrm: [], col: [], idx: [] });

export interface Place {
  pos?: V3;
  /** degrees: rx pitches forward (+Y toward +Z), ry yaws (front toward +X), rz rolls */
  rx?: number;
  ry?: number;
  rz?: number;
  scale?: number;
}

interface Tri { a: V3; c: V3; r: number; p: V3; q: V3; ba: V3; cb: V3; ac: V3; n: V3; e1: V3; e2: V3; e3: V3; i1: number; i2: number; i3: number; nn: number }
/** triangle a, p, q with centre c and bounding radius r, prepared for distance queries */
function triangle(a: V3, p: V3, q: V3): Tri | null {
  const ba = sub(p, a);
  const cb = sub(q, p);
  const ac = sub(a, q);
  const n = cross(ba, ac);
  const nn = dot(n, n);
  if (nn < 1e-12) return null;
  const c = mul(add(add(a, p), q), 1 / 3);
  return { a, c, p, q, ba, cb, ac, n, nn, e1: cross(ba, n), e2: cross(cb, n), e3: cross(ac, n), i1: 1 / dot(ba, ba), i2: 1 / dot(cb, cb), i3: 1 / dot(ac, ac), r: Math.max(len(sub(a, c)), len(sub(p, c)), len(sub(q, c))) };
}
const seg2 = (x: number, y: number, z: number, e: V3, inv: number) => {
  const h = Math.max(0, Math.min(1, (x * e[0] + y * e[1] + z * e[2]) * inv));
  return (x - e[0] * h) ** 2 + (y - e[1] * h) ** 2 + (z - e[2] * h) ** 2;
};
function triDist2(t: Tri, x: number, y: number, z: number): number {
  const { a, p, q, e1, e2, e3, n } = t;
  const ax = x - a[0], ay = y - a[1], az = z - a[2];
  const bx = x - p[0], by = y - p[1], bz = z - p[2];
  const cx = x - q[0], cy = y - q[1], cz = z - q[2];
  const inside =
    Math.sign(e1[0] * ax + e1[1] * ay + e1[2] * az) + Math.sign(e2[0] * bx + e2[1] * by + e2[2] * bz) + Math.sign(e3[0] * cx + e3[1] * cy + e3[2] * cz);
  return Math.abs(inside) < 2.5
    ? Math.min(seg2(ax, ay, az, t.ba, t.i1), seg2(bx, by, bz, t.cb, t.i2), seg2(cx, cy, cz, t.ac, t.i3))
    : (n[0] * ax + n[1] * ay + n[2] * az) ** 2 / t.nn;
}

const rot = (o: { rx?: number; ry?: number; rz?: number; basis?: [V3, V3, V3] }) => {
  if (!o.basis) return euler(o.rx, o.ry, o.rz);
  const [a, b, c] = o.basis;
  return [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]];
};

export class Sculpt {
  private xf: Xf = IDENT;
  private cur: Piece | null = null;
  private pieces: Piece[] = [];
  private hard = emptyMesh();
  /** masonry left out of the far mesh */
  private hardFine = emptyMesh();
  private hardFar = emptyMesh();
  private group = 0;
  private inGroup = false;
  /** rods, hilts, reins and cords sculpted outside bodies (world space), for hands to close round */
  private shafts: Array<{ a: V3; b: V3; ra: number; rb: number; L: number }> = [];
  private quiet = 0;
  private pending: Array<() => void> = [];
  /** triangle budget of the far mesh; default follows the cell sizes */
  farTris?: number;
  /** Metres above the ground occupied by a polished granite base. */
  granite?: [number, number, 'porphyry'?];
  /** The appended scan is a relief cut into a single sheltered slab. */
  reliefScan = false;
  /** A scan supplies the heads and necks of the figures in this group. */
  castHeads = false;
  /** upper limit for the near mesh */
  nearTris?: number;
  /** On a tall monument, spend more of the budget on carving nearest the street. */
  viewingHeight?: number;
  /** how far heads come before bodies in the far mesh (with farTris) */
  headFocus = 12;
  /** spheres (world space) that keep more of the far mesh's triangles, w times the detail of the rest */
  private foci: Array<{ c: V3; r: number; w: number }> = [];
  /** default tone for parts that don't name one */
  tone = 'marble';

  // ---------------------------------------------------------------- frames
  /** Run `fn` in a moved/rotated/scaled local frame. */
  at<T>(p: Place, fn: () => T): T {
    const save = this.xf;
    this.xf = compose(save, { r: euler(p.rx, p.ry, p.rz), t: p.pos ?? [0, 0, 0], s: p.scale ?? 1 });
    try {
      return fn();
    } finally {
      this.xf = save;
    }
  }
  /** Group of soft parts that melt together. `cell` = sculpting resolution in metres (default 0.055). Nested calls join the outer piece. */
  piece<T>(fn: () => T, cell = 0.055): T {
    if (this.cur) return fn();
    this.cur = { prims: [], cell, kids: [] };
    this.pieces.push(this.cur);
    try {
      return fn();
    } finally {
      this.cur = null;
    }
  }

  /**
   * Run `fn` into a separate piece with its own `cell`, even inside another piece: fine faces, hats, cut-off skirts.
   * `ao` scales the occlusion reach. Cuts later made in the enclosing piece carve this one too (busts stay busts).
   */
  detail<T>(fn: () => T, cell: number, ao = 1): T {
    const save = this.cur;
    this.cur = { prims: [], cell, ao, base: save?.cell, kids: [], parent: save ?? undefined };
    save?.kids.push(this.cur);
    this.pieces.push(this.cur);
    try {
      return fn();
    } finally {
      this.cur = save;
    }
  }
  /** Let the far mesh (with farTris) spend more triangles within r of p: faces. */
  focus(p: V3, r: number, w = this.headFocus) {
    this.foci.push({ c: applyXf(this.xf, p), r: r * this.xf.s, w });
  }
  /** Masonry made by `fn` appears in the near mesh only: small letters, rivets. */
  nearOnly(fn: () => void) {
    [this.hard, this.hardFine] = [this.hardFine, this.hard];
    try {
      fn();
    } finally {
      [this.hard, this.hardFine] = [this.hardFine, this.hard];
    }
  }
  /** cell of the current piece (undefined outside a piece) */
  get cell(): number | undefined {
    return this.cur?.cell;
  }
  /** world scale of the current frame */
  get scale(): number {
    return this.xf.s;
  }

  private push(f: Prim['f'], c: V3, r: number, o: Soft) {
    if (!this.cur) {
      this.piece(() => this.push(f, c, r, o));
      return;
    }
    const prim = { f, c, r, k: Math.max(1e-4, (o.k ?? 0.04) * this.xf.s), m: o.m ?? this.tone, cut: !!o.cut, g: this.inGroup ? this.group : 0 };
    this.cur.prims.push(prim);
    if (prim.cut) {
      const carve = (p: Piece) => p.kids.forEach((q) => (q.prims.push(prim), carve(q)));
      carve(this.cur);
    }
  }

  /** Parts pushed by `fn` join without swelling at their seams, then melt into the piece as one (they share the first part's k). */
  joined(fn: () => void) {
    if (this.inGroup) return fn();
    if (!this.cur) {
      this.piece(() => this.joined(fn));
      return;
    }
    this.group++;
    this.inGroup = true;
    try {
      fn();
    } finally {
      this.inGroup = false;
    }
  }

  /** Run `fn` without recording its limbs and tubes as shafts. */
  muted<T>(fn: () => T): T {
    this.quiet++;
    try {
      return fn();
    } finally {
      this.quiet--;
    }
  }
  /** Run `fn` in the present frame and piece once the whole work is sculpted. Cuts made in between still carve it. */
  later(fn: () => void) {
    const { cur, xf, tone } = this;
    const n = cur?.prims.length;
    this.pending.push(() => {
      Object.assign(this, { cur, xf, tone });
      const cuts = cur ? cur.prims.slice(n).filter((p) => p.cut) : [];
      const [np, nk] = cur ? [cur.prims.length, cur.kids.length] : [0, 0];
      this.muted(fn);
      if (cur) {
        const carve = (p: Piece) => (p.prims.push(...cuts), p.kids.forEach(carve));
        cur.kids.slice(nk).forEach(carve);
        if (cur.prims.length > np) cur.prims.push(...cuts);
      }
      Object.assign(this, { cur: null, xf: IDENT });
    });
  }
  /** Shaft nearest to p within `reach` (local units) that a hand can hold, not running along `skip`. */
  shaftNear(p: V3, reach: number, skip: V3): { at: V3; axis: V3; r: number } | null {
    const { r: q, t, s } = this.xf;
    const back = (v: V3): V3 => [(q[0] * v[0] + q[3] * v[1] + q[6] * v[2]) / s, (q[1] * v[0] + q[4] * v[1] + q[7] * v[2]) / s, (q[2] * v[0] + q[5] * v[1] + q[8] * v[2]) / s];
    let best: { at: V3; axis: V3; r: number } | null = null;
    for (const h of this.shafts) {
      if (h.L < 0.2 * s) continue;
      const a = back(sub(h.a, t));
      const d = sub(back(sub(h.b, t)), a);
      const u = Math.max(0, Math.min(1, dot(sub(p, a), d) / (dot(d, d) || 1)));
      const at = add(a, mul(d, u));
      const l = len(sub(at, p));
      const axis = norm(d);
      const r = (h.ra + (h.rb - h.ra) * u) / s;
      if (r > 0.052 || l > reach + r || Math.abs(dot(axis, skip)) > 0.9) continue;
      reach = l - r;
      best = { at, axis, r: Math.min(r, 0.045) };
    }
    return best;
  }

  /** Signed distance (local units) from p to everything sculpted so far in this piece and its parents and details. */
  probe(p: V3): number {
    const q = applyXf(this.xf, p);
    let top = this.cur;
    while (top?.parent) top = top.parent;
    let d = 1e6;
    const walk = (x: Piece) => {
      d = Math.min(d, field(x.prims, q[0], q[1], q[2]));
      x.kids.forEach(walk);
    };
    if (top) walk(top);
    return d / this.xf.s;
  }

  // ---------------------------------------------------------------- soft parts
  /** Free-form solid: `f` is a signed distance in local coordinates, bounded by the sphere (p, r). */
  shape(f: Prim['f'], p: V3, r: number, o: Soft = {}) {
    const { r: q, t, s } = this.xf;
    const i = 1 / s;
    this.push(
      (x, y, z) => {
        const dx = x - t[0];
        const dy = y - t[1];
        const dz = z - t[2];
        return s * f((q[0] * dx + q[3] * dy + q[6] * dz) * i, (q[1] * dx + q[4] * dy + q[7] * dz) * i, (q[2] * dx + q[5] * dy + q[8] * dz) * i);
      },
      applyXf(this.xf, p),
      r * s,
      o
    );
  }

  ball(p: V3, r: number, o: Soft = {}) {
    const c = applyXf(this.xf, p);
    const R = r * this.xf.s;
    this.push((x, y, z) => Math.sqrt((x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2) - R, c, R, o);
  }

  /** Tapered capsule from a (radius ra) to b (radius rb). The workhorse: arms, legs, robes, trunks. */
  limb(a0: V3, b0: V3, ra: number, rb: number, o: LimbOpt = {}) {
    const a = applyXf(this.xf, a0);
    const b = applyXf(this.xf, b0);
    const S = this.xf.s;
    const r1 = ra * S;
    const r2 = rb * S;
    const d = sub(b, a);
    const l2 = dot(d, d) || 1e-9;
    const L = Math.sqrt(l2);
    const rr = r1 - r2;
    const a2 = Math.max(1e-9, l2 - rr * rr);
    const il2 = 1 / l2;
    const sq = o.squash ? { ax: norm(applyR(this.xf.r, o.squash[0])), s: o.squash[1] } : null;
    const u = mul(d, 1 / L);
    const ref: V3 = Math.abs(u[1]) < 0.95 ? [0, 1, 0] : applyR(this.xf.r, [0, 0, 1]);
    const e1 = norm(cross(u, ref));
    const e2 = cross(u, e1);
    const fo = o.folds;
    const amp = (fo?.amp ?? 0) * S;
    const wr = o.wrinkle;
    const wa = (wr?.amp ?? 0) * S;
    const bu = o.bump;
    const ba = (bu?.amp ?? 0) * S;
    const bn = bu ? Math.max(4, Math.round((Math.PI * (r1 + r2)) / (bu.size * S))) : 0;
    const f = (x: number, y: number, z: number) => {
      let px = x - a[0];
      let py = y - a[1];
      let pz = z - a[2];
      let sc = 1;
      if (sq) {
        const c = px * sq.ax[0] + py * sq.ax[1] + pz * sq.ax[2];
        const g = c * (1 / sq.s - 1);
        px += sq.ax[0] * g;
        py += sq.ax[1] * g;
        pz += sq.ax[2] * g;
        const pl = Math.hypot(px, py, pz) || 1;
        const n = (c / sq.s / pl) ** 2;
        sc = 1 - n * (1 - Math.min(1, sq.s));
      }
      const yy = px * d[0] + py * d[1] + pz * d[2];
      const zz = yy - l2;
      const qx = px * l2 - d[0] * yy;
      const qy = py * l2 - d[1] * yy;
      const qz = pz * l2 - d[2] * yy;
      const x2 = qx * qx + qy * qy + qz * qz;
      const y2 = yy * yy * l2;
      const z2 = zz * zz * l2;
      const k = Math.sign(rr) * rr * rr * x2;
      let D: number;
      if (Math.sign(zz) * a2 * z2 > k) D = Math.sqrt(x2 + z2) * il2 - r2;
      else if (Math.sign(yy) * a2 * y2 < k) D = Math.sqrt(x2 + y2) * il2 - r1;
      else D = (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
      if (fo) {
        const t = Math.max(0, Math.min(1, yy * il2));
        const ang = Math.atan2(px * e2[0] + py * e2[1] + pz * e2[2], px * e1[0] + py * e1[1] + pz * e1[2]);
        const ph = fo.phase ?? 0;
        // uneven flutes: spacing and depth wander round the limb
        const w = 0.72 + 0.28 * Math.sin(2 * ang + ph * 1.7 + 0.9);
        D -= amp * (0.25 + 0.75 * t) * w * Math.cos(fo.n * ang + ph + (fo.twist ?? 0) * t + 0.55 * Math.sin(ang + ph));
      }
      if ((wr || bu) && D < wa + ba + 0.05 * S) {
        const t = Math.max(0, Math.min(1, yy * il2));
        const ang = Math.atan2(px * e2[0] + py * e2[1] + pz * e2[2], px * e1[0] + py * e1[1] + pz * e1[2]);
        if (wr) {
          const p = wr.phase ?? 0;
          const q = wr.n * t * 3.1416 + 0.9 * Math.sin(ang + p) + 0.5 * Math.sin(2 * ang - p * 1.3 + t * 5);
          D -= wa * (1.35 * Math.abs(Math.cos(q)) - 0.85) * (0.55 + 0.45 * Math.sin(ang * 1 + p * 2.1 + t * 7));
        }
        if (bu?.wave) D += ba * (Math.cos(((t * L) / (bu.size * S) + 0.2 * Math.cos(ang * Math.round(bn * 0.5))) * 6.2832) - 0.6);
        else if (bu) {
          const row = (t * L) / (bu.size * S * (bu.long ?? 0.8));
          const i = Math.floor(row);
          const u = (ang / 6.2832) * bn + (i & 1) * 0.5;
          const h = (row - i - 0.5) * 2;
          const c = (u - Math.floor(u) - 0.5) * 2;
          D -= ba * (1 - Math.min(1, (h * h + c * c) * 0.8) * 1.5);
        }
      }
      return D * sc;
    };
    if (!this.quiet && !o.cut) this.shafts.push({ a, b, ra: r1, rb: r2, L });
    const m = mul(add(a, b), 0.5);
    this.push(f, m, L / 2 + Math.max(r1, r2) * Math.max(1, sq?.s ?? 1) + amp + wa + ba, o);
  }

  /** Polyline of limbs: tails, snakes, sashes, branches, sword belts. radii: one value or one per point. */
  tube(pts: V3[], radii: number | number[], o: LimbOpt = {}) {
    const R = (i: number) => (typeof radii === 'number' ? radii : radii[i]);
    const first = this.shafts.length;
    this.joined(() => {
      for (let i = 0; i + 1 < pts.length; i++) this.limb(pts[i], pts[i + 1], R(i), R(i + 1), o);
    });
    const run = this.shafts.slice(first);
    const L = run.reduce((v, h) => v + h.L, 0);
    for (const h of run) h.L = L;
  }

  /** Ellipsoid with half-axes r, optionally rotated (degrees) or laid along `basis` (its own x, y, z axes, orthonormal). */
  ell(p: V3, r: V3, o: Soft & { rx?: number; ry?: number; rz?: number; basis?: [V3, V3, V3] } = {}) {
    const m = compose(this.xf, { r: rot(o), t: p, s: 1 });
    const q = m.r;
    const c = m.t;
    const [A, B, C] = r.map((v) => v * m.s);
    this.push(
      (x, y, z) => {
        const dx = x - c[0];
        const dy = y - c[1];
        const dz = z - c[2];
        const lx = (q[0] * dx + q[3] * dy + q[6] * dz) / A;
        const ly = (q[1] * dx + q[4] * dy + q[7] * dz) / B;
        const lz = (q[2] * dx + q[5] * dy + q[8] * dz) / C;
        const k0 = Math.sqrt(lx * lx + ly * ly + lz * lz);
        const k1 = Math.sqrt((lx / A) ** 2 + (ly / B) ** 2 + (lz / C) ** 2);
        return k1 < 1e-9 ? -Math.min(A, B, C) : (k0 * (k0 - 1)) / k1;
      },
      c,
      Math.max(A, B, C),
      o
    );
  }

  /** Rounded box, full size `size`, corner radius `round`. Books, shields, saddles, thrones. */
  slab(p: V3, size: V3, round = 0.02, o: Soft & { rx?: number; ry?: number; rz?: number; basis?: [V3, V3, V3] } = {}) {
    const m = compose(this.xf, { r: rot(o), t: p, s: 1 });
    const q = m.r;
    const c = m.t;
    const R = round * m.s;
    const h = size.map((v) => Math.max(0, (v * m.s) / 2 - R));
    this.push(
      (x, y, z) => {
        const dx = x - c[0];
        const dy = y - c[1];
        const dz = z - c[2];
        const a = Math.abs(q[0] * dx + q[3] * dy + q[6] * dz) - h[0];
        const b = Math.abs(q[1] * dx + q[4] * dy + q[7] * dz) - h[1];
        const e = Math.abs(q[2] * dx + q[5] * dy + q[8] * dz) - h[2];
        return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(e, 0)) + Math.min(Math.max(a, b, e), 0) - R;
      },
      c,
      Math.hypot(...(h as V3)) + R,
      o
    );
  }

  /** Disc / cylinder along axis a->b with flat ends: hats, wheels, round shields, barrels. */
  drum(a0: V3, b0: V3, r: number, o: Soft = {}) {
    const a = applyXf(this.xf, a0);
    const b = applyXf(this.xf, b0);
    const R = r * this.xf.s;
    const ba = sub(b, a);
    const baba = dot(ba, ba) || 1e-9;
    this.push(
      (x, y, z) => {
        const px = x - a[0];
        const py = y - a[1];
        const pz = z - a[2];
        const paba = px * ba[0] + py * ba[1] + pz * ba[2];
        const xx = Math.sqrt((px * baba - ba[0] * paba) ** 2 + (py * baba - ba[1] * paba) ** 2 + (pz * baba - ba[2] * paba) ** 2) - R * baba;
        const yy = Math.abs(paba - baba * 0.5) - baba * 0.5;
        const x2 = xx * xx;
        const y2 = yy * yy * baba;
        const d = Math.max(xx, yy) < 0 ? -Math.min(x2, y2) : (xx > 0 ? x2 : 0) + (yy > 0 ? y2 : 0);
        return (Math.sign(d) * Math.sqrt(Math.abs(d))) / baba;
      },
      mul(add(a, b), 0.5),
      Math.sqrt(baba) / 2 + R,
      o
    );
  }

  /** Ring (torus) around `axis`: wreaths, haloes, wheels, crowns. */
  ring(p: V3, R0: number, r0: number, axis: V3 = [0, 1, 0], o: Soft = {}) {
    const c = applyXf(this.xf, p);
    const n = norm(applyR(this.xf.r, axis));
    const R = R0 * this.xf.s;
    const r = r0 * this.xf.s;
    this.push(
      (x, y, z) => {
        const dx = x - c[0];
        const dy = y - c[1];
        const dz = z - c[2];
        const h = dx * n[0] + dy * n[1] + dz * n[2];
        const w = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - h * h)) - R;
        return Math.sqrt(w * w + h * h) - r;
      },
      c,
      R + r,
      o
    );
  }

  /** Cloth / wing surface through a grid of points (rows x cols), `thick` metres thick. Cloaks, flags, wings, sails. */
  sheet(grid: V3[][], thick = 0.03, o: Soft = {}) {
    const g = grid.map((row) => row.map((p) => applyXf(this.xf, p)));
    // no thinner than the cells can hold without holes
    const T = Math.max(thick * this.xf.s, 1.55 * (this.cur?.cell ?? 0.055)) / 2;
    const cols = Math.min(...g.map((r) => r.length));
    // patches of triangles, so that distance queries can skip most of a large cloth
    const N = 4;
    this.joined(() => {
      for (let i0 = 0; i0 + 1 < g.length; i0 += N)
        for (let j0 = 0; j0 + 1 < cols; j0 += N) {
          const tris: Tri[] = [];
          for (let i = i0; i < Math.min(i0 + N, g.length - 1); i++)
            for (let j = j0; j < Math.min(j0 + N, cols - 1); j++)
              for (const t of [triangle(g[i][j], g[i + 1][j], g[i + 1][j + 1]), triangle(g[i][j], g[i + 1][j + 1], g[i][j + 1])]) if (t) tris.push(t);
          if (!tris.length) continue;
          const c = mul(tris.reduce((p, t) => add(p, t.c), [0, 0, 0] as V3), 1 / tris.length);
          const f = (x: number, y: number, z: number, max = 1e6) => {
            let best = Math.max(0, max + T);
            let d2 = best * best;
            for (const t of tris) {
              const dx = x - t.c[0], dy = y - t.c[1], dz = z - t.c[2];
              const m = best + t.r;
              if (dx * dx + dy * dy + dz * dz > m * m) continue;
              const q = triDist2(t, x, y, z);
              if (q < d2) best = Math.sqrt((d2 = q));
            }
            return best - T;
          };
          this.push(f, c, Math.max(...tris.map((t) => len(sub(t.c, c)) + t.r)) + T, { k: 0.015, ...o });
        }
    });
  }

  // ---------------------------------------------------------------- hard masonry
  private tri(a: V3, b: V3, c: V3, m: string, ao = 1) {
    const H = this.hard;
    const n = norm(cross(sub(b, a), sub(c, a)));
    const col = shade(m, ao, n[1]);
    const i = H.pos.length / 3;
    for (const p of [a, b, c]) {
      H.pos.push(...p);
      H.nrm.push(...n);
      H.col.push(...col);
    }
    H.idx.push(i, i + 1, i + 2);
  }
  private quad(a: V3, b: V3, c: V3, d: V3, m: string, ao = 1) {
    this.tri(a, b, c, m, ao);
    this.tri(a, c, d, m, ao);
  }
  private P = (p: V3) => applyXf(this.xf, p);

  /** Smooth surface patch, optionally closed in both directions for a link. */
  surfaceGrid(rows: V3[][], m: string, loop = false) {
    const H = this.hard, base = H.pos.length / 3, width = rows[0].length;
    const at = (j: number) => rows[loop ? (j + rows.length) % rows.length : Math.max(0, Math.min(rows.length - 1, j))];
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < width; i++) {
        const next = loop ? (i + 1) % width : Math.min(i + 1, width - 1);
        const prev = loop ? (i + width - 1) % width : Math.max(0, i - 1);
        const dx = sub(rows[j][next], rows[j][prev]);
        const dy = sub(at(j + 1)[i], at(j - 1)[i]);
        const n = applyR(this.xf.r, norm(cross(dx, dy)));
        H.pos.push(...this.P(rows[j][i]));
        H.nrm.push(...n);
        H.col.push(...shade(m, 0.94, n[1]));
        if (!loop && (j + 1 === rows.length || next === i)) continue;
        const a = base + j * width, b = base + ((j + 1) % rows.length) * width;
        H.idx.push(a + i, a + next, b + next, a + i, b + next, b + i);
      }
    }
  }

  /** Replace close metalwork by a simple distant silhouette. */
  farOnly(fn: () => void) {
    [this.hard, this.hardFar] = [this.hardFar, this.hard];
    try {
      fn();
    } finally {
      [this.hard, this.hardFar] = [this.hardFar, this.hard];
    }
  }

  /** A turned stone with a continuous highlight around each ring. The coarse
   * profile replaces it at distance, where the mouldings are subpixel. */
  turned(profile: V3[], distant: V3[], m = this.tone, segments = 16) {
    // Each row gives radius, height and slope of the normal in degrees
    // above the horizontal. Repeat a row with a different slope for a crease.
    const spin = (rows: V3[], count: number, mesh: MeshData) => {
      let last = 0;
      rows.forEach(([r, y, slope], j) => {
        const start = mesh.pos.length / 3;
        const a = slope * Math.PI / 180;
        for (let i = 0; i < count; i++) {
          const t = i * 2 * Math.PI / count, x = Math.sin(t), z = Math.cos(t);
          const n = applyR(this.xf.r, [x * Math.cos(a), Math.sin(a), z * Math.cos(a)]);
          mesh.pos.push(...this.P([x * r, y, z * r]));
          mesh.nrm.push(...n);
          mesh.col.push(...shade(m, 0.95, n[1]));
          if (!j || (rows[j - 1][0] === r && rows[j - 1][1] === y)) continue;
          const next = (i + 1) % count;
          if (rows[j - 1][0]) mesh.idx.push(last + i, last + next, start + next);
          if (r) mesh.idx.push(last + i, start + next, start + i);
        }
        last = start;
      });
    };
    spin(profile, segments, this.hardFine);
    spin(distant, 8, this.hardFar);
  }

  /** Vertical prism between two same-length outlines [x,z] (counter-clockwise or clockwise, either works). */
  frustum(lo: Array<[number, number]>, hi: Array<[number, number]>, y0: number, y1: number, m = this.tone, caps: boolean | 'top' | 'bottom' = true) {
    let A = 0;
    for (let i = 0; i < lo.length; i++) {
      const [x1, z1] = lo[i];
      const [x2, z2] = lo[(i + 1) % lo.length];
      A += x1 * z2 - x2 * z1;
    }
    if (A > 0) {
      lo = [...lo].reverse();
      hi = [...hi].reverse();
    }
    const N = lo.length;
    const L = lo.map(([x, z]) => this.P([x, y0, z]));
    const U = hi.map(([x, z]) => this.P([x, y1, z]));
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      this.quad(L[i], L[j], U[j], U[i], m, 0.94);
    }
    if (caps && caps !== 'bottom') {
      const c = mul(U.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / N);
      for (let i = 0; i < N; i++) this.tri(U[i], U[(i + 1) % N], c, m);
    }
    if (caps && caps !== 'top') {
      const b = mul(L.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / N);
      for (let i = 0; i < N; i++) this.tri(L[(i + 1) % N], L[i], b, m, 0.6);
    }
  }

  /** Box centred at p with full size [w,h,d]. */
  block(p: V3, size: V3, m = this.tone, rot: Omit<Place, 'pos' | 'scale'> = {}) {
    const [w, h, d] = size.map((v) => v / 2);
    const o: Array<[number, number]> = [[-w, -d], [w, -d], [w, d], [-w, d]];
    this.at({ pos: p, ...rot }, () => this.frustum(o, o, -h, h, m));
  }

  /**
   * Stack of masonry courses, bottom to top: plinths, cornices, pedestals. Returns the top y.
   * Each course: { w, d } rectangle (or { r, n } regular n-gon / drum), height h, optional top size w2/d2/r2 and tone m.
   */
  stack(
    courses: Array<{ w?: number; d?: number; w2?: number; d2?: number; r?: number; r2?: number; n?: number; h: number; m?: string }>,
    y0 = 0,
    cx = 0,
    cz = 0
  ): number {
    let y = y0;
    for (const c of courses) {
      const m = c.m ?? this.tone;
      if (c.r !== undefined) {
        const n = c.n ?? 24;
        const ringOf = (r: number) =>
          Array.from({ length: n }, (_, i): [number, number] => {
            const a = ((i + 0.5) / n) * Math.PI * 2;
            const R = n <= 12 ? r / Math.cos(Math.PI / n) : r;
            return [cx + Math.sin(a) * R, cz + Math.cos(a) * R];
          });
        this.frustum(ringOf(c.r), ringOf(c.r2 ?? c.r), y, y + c.h, m);
      } else {
        const rect = (w: number, d: number): Array<[number, number]> => [
          [cx - w / 2, cz - d / 2], [cx + w / 2, cz - d / 2], [cx + w / 2, cz + d / 2], [cx - w / 2, cz + d / 2],
        ];
        const w = c.w!;
        const d = c.d ?? w;
        this.frustum(rect(w, d), rect(c.w2 ?? w, c.d2 ?? d), y, y + c.h, m);
      }
      y += c.h;
    }
    return y;
  }

  /** Surface of revolution around Y at (cx,cz): profile [radius, y] from bottom to top. Basins, balusters, columns, vases. */
  lathe(profile: Array<[number, number]>, m = this.tone, seg = 24, cx = 0, cz = 0, sx = 1, sz = 1) {
    for (let j = 0; j + 1 < profile.length; j++) {
      const [r0, y0] = profile[j];
      const [r1, y1] = profile[j + 1];
      for (let i = 0; i < seg; i++) {
        const a = (i / seg) * Math.PI * 2;
        const b = ((i + 1) / seg) * Math.PI * 2;
        const q = (r: number, y: number, t: number): V3 => this.P([cx + Math.sin(t) * r * sx, y, cz + Math.cos(t) * r * sz]);
        if (r0 > 1e-4) this.tri(q(r0, y0, a), q(r0, y0, b), q(r1, y1, b), m, 0.95);
        if (r1 > 1e-4) this.tri(q(r0, y0, a), q(r1, y1, b), q(r1, y1, a), m, 0.95);
      }
    }
  }

  /** A concave pool needs a triangulated floor. A fan at the centre can cross the bank. */
  pool(outline: Array<[number, number]>, y: number) {
    const triangles = earcut(outline.flat());
    const p = outline.map(([x, z]) => this.P([x, y, z]));
    for (let i = 0; i < triangles.length; i += 3) this.tri(p[triangles[i]], p[triangles[i + 2]], p[triangles[i + 1]], 'water');
  }

  /** Flat still water disc or convex polygon. */
  water(outline: Array<[number, number]> | number, y: number, cx = 0, cz = 0, m = 'water') {
    const o: Array<[number, number]> =
      typeof outline === 'number'
        ? Array.from({ length: 28 }, (_, i) => [cx + Math.sin((i / 28) * 6.2832) * outline, cz + Math.cos((i / 28) * 6.2832) * outline])
        : outline;
    this.frustum(o, o, y - 0.02, y, m);
  }

  // ---------------------------------------------------------------- baking
  /** coarse 1 = near mesh; > 1 = far mesh, thinned down to what cells `coarse` times larger would give (or to farTris) */
  bake(coarse: number): MeshData {
    const out = emptyMesh();
    const push = (m: MeshData) => {
      const off = out.pos.length / 3;
      for (const v of m.pos) out.pos.push(v);
      for (const v of m.nrm) out.nrm.push(v);
      for (const v of m.col) out.col.push(v);
      for (const v of m.idx) out.idx.push(v + off);
    };
    push(this.hard);
    push(coarse <= 1 ? this.hardFine : this.hardFar);
    for (const fn of this.pending.splice(0)) fn();
    // surfaces buried inside a related piece (skull under hair, legs under a skirt) are dropped
    const root = (p: Piece): Piece => (p.parent ? root(p.parent) : p);
    const tree = (p: Piece): Piece[] => [p, ...p.kids.flatMap(tree)];
    const solid = this.pieces.filter((p) => p.prims.some((q) => !q.cut));
    for (const p of solid) {
      if (p.raw) continue;
      const others = tree(root(p)).filter((q) => q !== p && q.prims.some((r) => !r.cut)).map((q) => q.prims);
      p.raw = polygonise(p.prims, p.cell, p.ao ?? 1, others);
    }
    if (coarse <= 1) {
      const near = solid.map((p) => simplify(p.raw!, p.cell, 0, 0.18));
      // over the limit: a coarser tolerance for all, faces and hands staying ahead
      const fine = Math.max(0, ...solid.map((p) => p.cell)) * 0.45;
      const room = (this.nearTris ?? Infinity) - this.hard.idx.length / 3;
      const count = () => near.reduce((a, m) => a + m.idx.length / 3, 0);
      const distance = this.viewingHeight;
      const weight = solid.map((piece) => {
        const detail = piece.cell < fine ? 0.7 : 1;
        if (distance === undefined) return detail;
        const low = Math.min(...piece.prims.map(p => p.c[1] - p.r));
        return detail * Math.min(2.4, 0.5 + 0.18 * Math.max(0, low - distance));
      });
      for (let tol = 0.21; count() > room && tol < 3; tol *= 1.15)
        near.forEach((m, i) => (near[i] = simplify(m, solid[i].cell, 0, tol * weight[i])));
      near.forEach(push);
      return out;
    }
    if (this.farTris) {
      // one closed skin round all pieces, slightly swollen to keep thin parts whole
      const cell = Math.max(0, ...solid.map((p) => p.cell)) * 0.72;
      const skins = solid.map((p): Prim => {
        const own = p.prims.filter((q) => !q.cut);
        const c = [0, 1, 2].map((a) => (Math.min(...own.map((q) => q.c[a] - q.r)) + Math.max(...own.map((q) => q.c[a] + q.r))) / 2) as V3;
        const r = Math.max(...own.map((q) => len(sub(q.c, c)) + q.r + q.k * 0.3)) + cell;
        return { f: () => 0, c, r, k: 1e-4, m: own[0].m, cut: false, g: 0, set: p.prims, swell: cell * 0.2 };
      });
      let skin = polygonise(skins, cell);
      for (const f of this.foci) {
        // the face's own finer skin replaces the body's inside the sphere, overlapping it by a cell
        const fine = polygonise(skins.map((p) => ({ ...p, swell: cell * 0.06 })), cell * 0.42, 1, [], f);
        skin = join(within(skin, f.c, f.r - cell * 1.5, false), within(fine, f.c, f.r, true));
      }
      push(simplify(skin, cell, this.farTris - out.idx.length / 3, 1e3, this.foci));
      return out;
    }
    for (const p of solid) {
      const c = p.base ? Math.max(p.cell, p.base * 0.7) * coarse : p.cell * coarse;
      push(simplify(p.raw!, p.cell, Math.max(60, (p.raw!.idx.length / 3) * (p.cell / c) ** 2), 1e3));
    }
    return out;
  }
}

/** Combined signed distance of a set of parts; beyond `max` any larger value will do. */
function field(set: Prim[], x: number, y: number, z: number, max = 1e6): number {
  let d = 1e6;
  let g = 0;
  let gd = 1e6;
  let gp: Prim | null = null;
  const blend = (p: Prim, e: number) => {
    if (p.cut) {
      e = -e;
      const h = Math.max(p.k - Math.abs(d - e), 0) / p.k;
      d = Math.max(d, e) + h * h * p.k * 0.25;
    } else {
      const h = Math.max(p.k - Math.abs(d - e), 0) / p.k;
      d = Math.min(d, e) - h * h * p.k * 0.25;
    }
  };
  for (const p of set) {
    if (gp && p.g !== g) {
      if (gd < 1e5) blend(gp, gd);
      gp = null;
    }
    const c = p.c;
    const dx = x - c[0], dy = y - c[1], dz = z - c[2];
    const d2 = dx * dx + dy * dy + dz * dz;
    if (!p.cut) {
      const m = (p.g && gp && gd < d ? gd : d) + p.k + p.r;
      if (m <= 0 || d2 > m * m) continue;
    }
    const lb = Math.sqrt(d2) - p.r;
    if (p.cut ? -lb < d - p.k : lb > Math.min(d, max) + p.k) continue;
    if (p.g) {
      if (!gp) {
        gp = p;
        g = p.g;
        gd = 1e6;
      }
      if (lb < gd) gd = Math.min(gd, p.f(x, y, z, p.cut ? 1e6 : Math.min(gd, d + p.k, max + p.k)));
    } else blend(p, p.f(x, y, z, p.cut ? 1e6 : Math.min(d, max) + p.k));
  }
  if (gp && gd < 1e5) blend(gp, gd);
  return d;
}

/** mesh of the triangles whose corners all lie inside the sphere, or of all the others */
function within(m: MeshData, c: V3, r: number, inside: boolean): MeshData {
  const far = (i: number) => Math.hypot(m.pos[i * 3] - c[0], m.pos[i * 3 + 1] - c[1], m.pos[i * 3 + 2] - c[2]) > r;
  return compact(m, m.idx.filter((_, i) => { const t = i - (i % 3); return (far(m.idx[t]) || far(m.idx[t + 1]) || far(m.idx[t + 2])) !== inside; }));
}
const join = (a: MeshData, b: MeshData): MeshData => ({
  pos: a.pos.concat(b.pos), nrm: a.nrm.concat(b.nrm), col: a.col.concat(b.col), idx: a.idx.concat(b.idx.map((i) => i + a.pos.length / 3)),
});

/** `only` = sphere outside which the surface is not wanted */
function polygonise(prims: Prim[], cell: number, aoReach = 1, occluders: Prim[][] = [], only?: { c: V3; r: number }): MeshData {
  const lo: V3 = [1e9, 1e9, 1e9];
  const hi: V3 = [-1e9, -1e9, -1e9];
  for (const p of prims) {
    if (p.cut) continue;
    for (let i = 0; i < 3; i++) {
      lo[i] = Math.min(lo[i], p.c[i] - p.r - p.k * 0.3);
      hi[i] = Math.max(hi[i], p.c[i] + p.r + p.k * 0.3);
    }
  }
  if (only) for (let i = 0; i < 3; i++) [lo[i], hi[i]] = [Math.max(lo[i], only.c[i] - only.r), Math.min(hi[i], only.c[i] + only.r)];
  const pad = cell * 2.5;
  const n = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i] + 2 * pad) / cell) + 1);
  const [nx, ny, nz] = n;
  if (nx * ny * nz > 90e6) throw new Error(`Piece too large for its cell size: ${nx}x${ny}x${nz} cells; raise \`cell\` or split it`);
  const o = lo.map((v) => v - pad);
  const nearby = (set: Prim[], c: V3, R: number): Prim[] =>
    set.filter((p) => Math.hypot(c[0] - p.c[0], c[1] - p.c[1], c[2] - p.c[2]) - p.r < R + p.k).map((p) => {
      if (!p.set) return p;
      const own = nearby(p.set, c, R);
      return { ...p, set: own, f: (x, y, z, max = 1e6) => field(own, x, y, z, max + p.swell!) - p.swell! };
    });

  const V = new Float32Array(nx * ny * nz).fill(1);
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  const B = 8;
  const block = (i: number, j: number, k: number) => Math.floor(i / B) + 4096 * (Math.floor(j / B) + 4096 * Math.floor(k / B));
  const middle = (i: number, j: number, k: number): V3 => [
    o[0] + (Math.floor(i / B) * B + B / 2) * cell, o[1] + (Math.floor(j / B) * B + B / 2) * cell, o[2] + (Math.floor(k / B) * B + B / 2) * cell,
  ];
  const R = B * cell * 0.5 * 1.7321;
  const nearSets = new Map<number, Prim[]>();
  for (let bk = 0; bk < nz; bk += B)
    for (let bj = 0; bj < ny; bj += B)
      for (let bi = 0; bi < nx; bi += B) {
        const c = middle(bi, bj, bk);
        const near = nearby(prims, c, R + cell * 2);
        if (!near.some((p) => !p.cut) || field(near, c[0], c[1], c[2]) > R * 2.5) continue;
        const ie = Math.min(nx, bi + B);
        const je = Math.min(ny, bj + B);
        const ke = Math.min(nz, bk + B);
        nearSets.set(block(bi, bj, bk), near);
        // corners in cubes of 2, skipping cubes far from the surface
        for (let k = bk; k < ke; k += 2)
          for (let j = bj; j < je; j += 2)
            for (let i = bi; i < ie; i += 2) {
              const d = field(near, o[0] + (i + 0.5) * cell, o[1] + (j + 0.5) * cell, o[2] + (k + 0.5) * cell);
              const away = Math.abs(d) > cell * 4;
              for (let c = 0; c < 8; c++) {
                const [x, y, z] = [i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2)];
                if (x < ie && y < je && z < ke) V[at(x, y, z)] = away ? d : field(near, o[0] + x * cell, o[1] + y * cell, o[2] + z * cell);
              }
            }
      }

  const steps = [0.04, 0.1, 0.2, 0.36].map((h) => h * aoReach);
  const reach = steps[3] * 2 + R;
  const inReach = occluders.filter((set) => set.some((p) => !p.cut && p.c[0] + p.r + reach > lo[0] && p.c[0] - p.r - reach < hi[0] && p.c[1] + p.r + reach > lo[1] && p.c[1] - p.r - reach < hi[1] && p.c[2] + p.r + reach > lo[2] && p.c[2] - p.r - reach < hi[2]));
  const shadeSets = new Map<number, Prim[][]>();

  const m = emptyMesh();
  const buried: number[] = [];
  const vid = new Int32Array(nx * ny * nz).fill(-1);
  const e = cell * 0.5;
  for (let k = 0; k + 1 < nz; k++)
    for (let j = 0; j + 1 < ny; j++)
      for (let i = 0; i + 1 < nx; i++) {
        const q = at(i, j, k);
        let mask = 0;
        const v: number[] = [];
        for (let c = 0; c < 8; c++) {
          const s = V[q + (c & 1) + (c & 2 ? nx : 0) + (c & 4 ? nx * ny : 0)];
          v.push(s);
          if (s < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let sx = 0, sy = 0, sz = 0, cnt = 0;
        for (let a = 0; a < 8; a++)
          for (const bit of [1, 2, 4]) {
            if (a & bit) continue;
            const b = a | bit;
            if (v[a] < 0 === v[b] < 0) continue;
            const t = v[a] / (v[a] - v[b]);
            sx += (a & 1) + (bit === 1 ? t : 0);
            sy += ((a >> 1) & 1) + (bit === 2 ? t : 0);
            sz += ((a >> 2) & 1) + (bit === 4 ? t : 0);
            cnt++;
          }
        const x = o[0] + (i + sx / cnt) * cell;
        const y = o[1] + (j + sy / cnt) * cell;
        const z = o[2] + (k + sz / cnt) * cell;
        const bid = block(i, j, k);
        const near = nearSets.get(bid) ?? (prims[0].set ? nearby(prims, middle(i, j, k), R + cell * 2) : prims);
        const g = norm([
          field(near, x + e, y, z) - field(near, x - e, y, z),
          field(near, x, y + e, z) - field(near, x, y - e, z),
          field(near, x, y, z + e) - field(near, x, y, z - e),
        ]);
        let sets = shadeSets.get(bid);
        if (!sets) {
          const c = middle(i, j, k);
          sets = [prims, ...inReach].map((set) => nearby(set, c, reach)).filter((set, n) => !n || set.some((p) => !p.cut));
          shadeSets.set(bid, sets);
        }
        // well inside another piece of the same figure
        let hidden = 0;
        for (let n = 1; n < sets.length && !hidden; n++) if (field(sets[n], x, y, z, 0) < -cell * 0.6) hidden = 1;
        let occ = 0;
        let w = 1;
        if (!hidden)
          for (const h of steps) {
            let d = h;
            for (const set of sets) d = Math.min(d, field(set, x + g[0] * h, y + g[1] * h, z + g[2] * h, d));
            occ += (w * (h - Math.max(d, -h * 0.5))) / aoReach;
            w *= 0.6;
          }
        const ao = Math.max(0.12, 1 - occ * 3.2);
        let best = 1e9;
        let tn = prims[0].m;
        for (const p of near.flatMap((q) => q.set ?? q)) {
          if (p.cut) continue;
          const d = p.f(x, y, z);
          if (d < best) {
            best = d;
            tn = p.m;
          }
        }
        vid[q] = buried.length;
        buried.push(hidden);
        m.pos.push(x, y, z);
        m.nrm.push(...g);
        m.col.push(...shade(tn, ao, g[1]));
      }
  const face = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (buried[a] && buried[b] && buried[c] && buried[d]) return;
    if (flip) m.idx.push(a, c, b, a, d, c);
    else m.idx.push(a, b, c, a, c, d);
  };
  for (let k = 1; k + 1 < nz; k++)
    for (let j = 1; j + 1 < ny; j++)
      for (let i = 1; i + 1 < nx; i++) {
        const q = at(i, j, k);
        const s = V[q] < 0;
        if (s !== V[q + 1] < 0) face(vid[q], vid[q - nx], vid[q - nx - nx * ny], vid[q - nx * ny], s === false);
        if (s !== V[q + nx] < 0) face(vid[q], vid[q - nx * ny], vid[q - 1 - nx * ny], vid[q - 1], s === false);
        if (s !== V[q + nx * ny] < 0) face(vid[q], vid[q - 1], vid[q - 1 - nx], vid[q - nx], s === false);
      }
  return compact(m, m.idx);
}

/** keep only the vertices `idx` uses */
function compact(m: MeshData, idx: ArrayLike<number>): MeshData {
  const remap = new Int32Array(m.pos.length / 3).fill(-1);
  const out = emptyMesh();
  for (let t = 0; t < idx.length; t++) {
    const i = idx[t];
    if (remap[i] < 0) {
      remap[i] = out.pos.length / 3;
      for (let c = 0; c < 3; c++) {
        out.pos.push(m.pos[i * 3 + c]);
        out.nrm.push(m.nrm[i * 3 + c]);
        out.col.push(m.col[i * 3 + c]);
      }
    }
    out.idx.push(remap[i]);
  }
  return out;
}

/**
 * Quadric edge collapse onto existing vertices, so sculpted normals and tones stay exact.
 * Stops at `target` triangles or when the next collapse would move the surface by more than `tol` cells.
 */
function simplify(m: MeshData, cell: number, target: number, tol: number, foci: Array<{ c: V3; r: number; w: number }> = []): MeshData {
  const n = m.pos.length / 3;
  const P = m.pos;
  const N = m.nrm;
  const C = m.col;
  const T = Int32Array.from(m.idx);
  const nt = T.length / 3;
  let alive = nt;
  if (alive <= target) return m;
  const u2 = 1 / (cell * cell);
  const Q = new Float64Array(n * 10);
  const normal = (a: number, b: number, c: number): V3 => {
    const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
    const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
    return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  };
  const plane = (i: number, a: number, b: number, c: number, d: number, w: number) => {
    const q = i * 10;
    Q[q] += a * a * w; Q[q + 1] += a * b * w; Q[q + 2] += a * c * w; Q[q + 3] += a * d * w; Q[q + 4] += b * b * w;
    Q[q + 5] += b * c * w; Q[q + 6] += b * d * w; Q[q + 7] += c * c * w; Q[q + 8] += c * d * w; Q[q + 9] += d * d * w;
  };
  const edges = new Map<number, number>();
  for (let t = 0; t < nt; t++) {
    const v = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]];
    const f = norm(normal(v[0], v[1], v[2]));
    const d = -(f[0] * P[v[0] * 3] + f[1] * P[v[0] * 3 + 1] + f[2] * P[v[0] * 3 + 2]);
    for (let c = 0; c < 3; c++) {
      plane(v[c], f[0], f[1], f[2], d, 1);
      const [a, b] = [v[c], v[(c + 1) % 3]];
      const key = a < b ? a * n + b : b * n + a;
      edges.set(key, (edges.get(key) ?? 0) + 1);
    }
  }
  // hold open borders in place
  const border = new Uint8Array(n);
  for (const [key, c] of edges) if (c === 1) border[Math.floor(key / n)] = border[key % n] = 1;
  const W = new Float32Array(n).fill(1);
  for (const { c, r, w } of foci)
    for (let i = 0; i < n; i++) W[i] = Math.max(W[i], 1 + (w * w - 1) * Math.max(0, Math.min(1, 3 - (3 * Math.hypot(P[i * 3] - c[0], P[i * 3 + 1] - c[1], P[i * 3 + 2] - c[2])) / r)));
  const cost = (r: number, k: number) => {
    const a = r * 10, b = k * 10;
    const x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2];
    const q = (i: number) => Q[a + i] + Q[b + i];
    const e = q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9);
    const nd = 1 - (N[r * 3] * N[k * 3] + N[r * 3 + 1] * N[k * 3 + 1] + N[r * 3 + 2] * N[k * 3 + 2]);
    const cd = (C[r * 3] - C[k * 3]) / 255;
    return foci.length ? (Math.max(0, e) * u2 + 0.12 * nd + 1.4 * cd * cd) * W[r] + (border[r] ? 1e4 : 0) : Math.max(0, e) * u2 + 0.05 * nd + 0.7 * cd * cd + (border[r] ? 0.5 : 0);
  };
  const start = new Int32Array(n + 1);
  const list = new Int32Array(T.length);
  const busy = new Uint8Array(n);
  const mark = new Int32Array(n);
  let stamp = 0;
  const top = tol * tol;
  for (let thr = Math.min(top, 0.0004), stall = 0; ; thr = Math.min(top, thr * 1.7)) {
    start.fill(0);
    for (let t = 0; t < nt; t++) if (T[t * 3] >= 0) for (let c = 0; c < 3; c++) start[T[t * 3 + c] + 1]++;
    for (let i = 0; i < n; i++) start[i + 1] += start[i];
    const fill = start.slice(0, n);
    for (let t = 0; t < nt; t++) if (T[t * 3] >= 0) for (let c = 0; c < 3; c++) list[fill[T[t * 3 + c]]++] = t;
    busy.fill(0);
    let done = 0;
    for (let t = 0; t < nt && alive > target; t++)
      for (let c = 0; c < 3; c++) {
        if (T[t * 3] < 0) break;
        let r = T[t * 3 + c];
        let k = T[t * 3 + ((c + 1) % 3)];
        if (busy[r] || busy[k]) continue;
        const c1 = cost(r, k);
        const c2 = cost(k, r);
        if (Math.min(c1, c2) > thr) continue;
        if (c2 < c1) [r, k] = [k, r];
        // the two fans may only share the edge's own neighbours, and no kept triangle may flip or fold up
        let shared = 0;
        let ok = true;
        stamp++;
        for (let i = start[k]; i < start[k + 1]; i++) {
          const q = list[i] * 3;
          if (T[q] >= 0) for (let w = 0; w < 3; w++) mark[T[q + w]] = stamp;
        }
        for (let i = start[r]; i < start[r + 1] && ok; i++) {
          const q = list[i] * 3;
          if (T[q] < 0) continue;
          const v = [T[q], T[q + 1], T[q + 2]];
          for (const w of v) if (w !== r && w !== k && mark[w] === stamp) {
            shared++;
            mark[w] = 0;
          }
          if (v.includes(k)) continue;
          const a = normal(v[0], v[1], v[2]);
          const b = normal(v[0] === r ? k : v[0], v[1] === r ? k : v[1], v[2] === r ? k : v[2]);
          const la = len(a);
          const lb = len(b);
          if (lb < cell * cell * 0.02 || dot(a, b) < 0.35 * la * lb) ok = false;
        }
        if (!ok || shared > 2) continue;
        for (let i = start[r]; i < start[r + 1]; i++) {
          const q = list[i] * 3;
          if (T[q] < 0) continue;
          if (T[q] === k || T[q + 1] === k || T[q + 2] === k) {
            T[q] = -1;
            alive--;
          } else for (let w = 0; w < 3; w++) if (T[q + w] === r) T[q + w] = k;
        }
        for (let i = 0; i < 10; i++) Q[k * 10 + i] += Q[r * 10 + i];
        if (border[r]) border[k] = 1;
        busy[r] = busy[k] = 1;
        done++;
      }
    if (alive <= target) break;
    if (thr >= top) {
      if (done < alive * 0.002) break;
    } else if (!done && thr > 100 && ++stall > 12) break;
  }
  return compact(m, T.filter((_, i) => T[i - (i % 3)] >= 0));
}

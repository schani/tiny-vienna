import * as THREE from 'three';

/** Where a corner gets its colour: instance colours A-C, its own, the atlas, or a lamp. PLATE and DEST shift along the atlas with the instance. */
export const HUE = { A: 0, B: 1, C: 2, OWN: 3, HEAD: 4, TAIL: 5, LEFT: 6, RIGHT: 7, SIGN: 8, MAP: 9, PLATE: 10, DEST: 11 } as const;
/**
 * What moves a corner, about its pivot. WHEEL rolls, STEERED also turns with the steering, FORK only turns; DOOR_F and DOOR_B slide apart.
 * LEG + 3 * leg + part: horse, legs front left, front right, hind left, hind right; parts upper, cannon, foot.
 * CRANK turns the pedals.
 */
export const JOINT = { NONE: 0, WHEEL: 1, STEERED: 2, FORK: 3, DOOR_F: 4, DOOR_B: 5, BODY: 6, HEAD: 7, TAIL: 8, LEG: 10 } as const;

export type P3 = [number, number, number];

export interface Look {
  hue?: number;
  color?: THREE.ColorRepresentation;
  /** 0 mirror .. 1 chalk */
  rough?: number;
  joint?: number;
  pivot?: P3;
}

/** One ring of a loft: centre, half width across x, half height, tilt of its plane about x, and roundness (2 = ellipse). */
export interface Ring {
  at: P3;
  rx: number;
  ry: number;
  tilt?: number;
  n?: number;
}

const color = new THREE.Color();
const v = new THREE.Vector3();

/** Collects smooth surfaces into one indexed geometry that carries colour, joint and atlas place per corner. */
export class Solid {
  private readonly pos: number[] = [];
  private readonly nor: number[] = [];
  private readonly tint: number[] = [];
  private readonly joint: number[] = [];
  private readonly map: number[] = [];
  private readonly idx: number[] = [];
  private look: Required<Look> = { hue: HUE.OWN, color: '#ffffff', rough: 0.6, joint: JOINT.NONE, pivot: [0, 0, 0] };
  private readonly m = new THREE.Matrix4();
  private readonly n = new THREE.Matrix3();
  private flip = false;

  /** everything added in `fn` looks like this, moved by `at` */
  with(look: Look, fn: () => void, at?: THREE.Matrix4): this {
    const [old, m] = [this.look, this.m.clone()];
    this.look = { ...old, ...look };
    if (at) this.m.multiply(at);
    this.settle();
    fn();
    this.look = old;
    this.m.copy(m);
    this.settle();
    return this;
  }

  /** everything added in `fn` faces backwards */
  turned(fn: () => void): this {
    return this.with({}, fn, new THREE.Matrix4().makeRotationY(Math.PI));
  }

  private settle(): void {
    this.n.getNormalMatrix(this.m);
    this.flip = this.m.determinant() < 0;
  }

  get corners(): number {
    return this.pos.length / 3;
  }

  corner(p: P3, n: P3, uv?: [number, number]): number {
    const { look } = this;
    v.set(...p).applyMatrix4(this.m);
    this.pos.push(v.x, v.y, v.z);
    v.set(...n).applyMatrix3(this.n).normalize();
    this.nor.push(v.x, v.y, v.z);
    color.set(look.color);
    this.tint.push(color.r, color.g, color.b, look.hue + Math.min(0.98, look.rough));
    v.set(...look.pivot);
    this.joint.push(v.x, v.y, v.z, look.joint);
    this.map.push(uv ? uv[0] : -1, uv ? uv[1] : -1);
    return this.corners - 1;
  }

  tri(a: number, b: number, c: number): void {
    if (this.flip) this.idx.push(a, c, b);
    else this.idx.push(a, b, c);
  }

  /** Surface over a grid of points, counter-clockwise from outside as u runs right and v up; neighbours share smooth normals. */
  grid(nu: number, nv: number, f: (i: number, j: number) => P3, o: { closed?: boolean; uv?: (i: number, j: number) => [number, number]; caps?: boolean } = {}): this {
    const pts: P3[] = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pts.push(f(o.closed && i === nu ? 0 : i, j));
    const at = (i: number, j: number) => j * (nu + 1) + i;
    const ns = normals(pts, nu, nv, !!o.closed);
    const ids = pts.map((p, k) => this.corner(p, ns[k], o.uv?.(k % (nu + 1), Math.floor(k / (nu + 1)))));
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
        if (!same(pts[a], pts[b])) this.tri(ids[a], ids[b], ids[c]);
        if (!same(pts[c], pts[d])) this.tri(ids[a], ids[c], ids[d]);
      }
    if (o.caps) for (const j of [0, nv]) this.face(Array.from({ length: nu }, (_, i) => pts[at(j ? i : nu - 1 - i, j)]));
    return this;
  }

  /** flat convex polygon */
  face(all: P3[], uv?: Array<[number, number]>): this {
    const pts = uv ? all : all.filter((p, i) => !same(p, all[(i + 1) % all.length]));
    if (pts.length < 3) return this;
    const e1 = sub(pts[1], pts[0]);
    let n: P3 = [0, 0, 0];
    for (let k = 2; k < pts.length && Math.hypot(...n) < 1e-9; k++) n = cross(e1, sub(pts[k], pts[0]));
    const ids = pts.map((p, k) => this.corner(p, n, uv?.[k]));
    for (let k = 1; k + 1 < ids.length; k++) this.tri(ids[0], ids[k], ids[k + 1]);
    return this;
  }

  /** closed skin over rings, from the first to the last; `cut`: seen from both open ends */
  loft(rings: Ring[], seg: number, caps = true): this {
    return this.grid(seg, rings.length - 1, (i, j) => ringPoint(rings[j], (i / seg) * Math.PI * 2), { closed: true, caps });
  }

  /** round bar through points */
  bar(pts: P3[], r: number | number[], seg = 6, caps = true): this {
    const t = pts.map((_, k) => unit(sub(pts[Math.min(pts.length - 1, k + 1)], pts[Math.max(0, k - 1)])));
    let side = unit(cross(Math.abs(t[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], t[0]));
    const frames = t.map((d) => {
      side = unit(sub(side, scale(d, dot(side, d))));
      return [side, cross(d, side)] as const;
    });
    return this.grid(
      seg,
      pts.length - 1,
      (i, j) => {
        const a = (i / seg) * Math.PI * 2, rr = Array.isArray(r) ? r[j] : r;
        const [p, q] = frames[j];
        return add(pts[j], add(scale(p, Math.cos(a) * rr), scale(q, Math.sin(a) * rr)));
      },
      { closed: true, caps }
    );
  }

  /** flat strap along points, `n` its outward side */
  strap(pts: P3[], ns: P3[], width: number, thick = 0.012): this {
    const t = pts.map((_, k) => unit(sub(pts[Math.min(pts.length - 1, k + 1)], pts[Math.max(0, k - 1)])));
    const across = pts.map((_, k) => scale(unit(cross(unit(ns[k]), t[k])), width / 2));
    return this.grid(3, pts.length - 1, (i, j) => {
      const s = i === 0 || i === 3 ? 0 : thick;
      return add(pts[j], add(scale(across[j], i < 2 ? 1 : -1), scale(unit(ns[j]), s)));
    });
  }

  /** body of revolution about the x axis: [radius, x] from left to right */
  lathe(profile: Array<[number, number]>, seg: number, at: P3 = [0, 0, 0]): this {
    return this.grid(seg, profile.length - 1, (i, j) => {
      const a = (i / seg) * Math.PI * 2, [r, x] = profile[j];
      return [at[0] + x, at[1] + Math.cos(a) * r, at[2] + Math.sin(a) * r];
    }, { closed: true });
  }

  /** upright round post: [radius, height] from below */
  post(profile: Array<[number, number]>, seg: number, x = 0, z = 0): this {
    return this.grid(seg, profile.length - 1, (i, j) => {
      const a = (i / seg) * Math.PI * 2, [r, y] = profile[j];
      return [x + Math.sin(a) * r, y, z + Math.cos(a) * r];
    }, { closed: true, caps: profile[0][0] > 0.001 || profile[profile.length - 1][0] > 0.001 });
  }

  ball(r: number | P3, x: number, y: number, z: number, seg = 10): this {
    const [a, b, c] = typeof r === 'number' ? [r, r, r] : r;
    const nv = Math.max(3, Math.round(seg * 0.6));
    return this.grid(seg, nv, (i, j) => {
      const u = (i / seg) * Math.PI * 2, w = (j / nv - 0.5) * Math.PI;
      return [x + Math.sin(u) * Math.cos(w) * a, y + Math.sin(w) * b, z + Math.cos(u) * Math.cos(w) * c];
    }, { closed: true });
  }

  /** block with edges rounded by `r` */
  block(w: number, h: number, d: number, x: number, y: number, z: number, r = 0, steps = 2): this {
    const [a, b, c] = [w / 2, h / 2, d / 2];
    if (r <= 0 || steps < 1) {
      const s = (q: number[]) => q.map((k) => [x + (k & 1 ? a : -a), y + (k & 2 ? b : -b), z + (k & 4 ? c : -c)] as P3);
      for (const q of [[4, 5, 7, 6], [1, 0, 2, 3], [5, 1, 3, 7], [0, 4, 6, 2], [6, 7, 3, 2], [0, 1, 5, 4]]) this.face(s(q));
      return this;
    }
    const q = Math.min(r, a, b, c);
    // rounded outline seen from above, drawn in towards top and bottom
    const outline: Array<[number, number]> = [];
    for (let k = 0; k < 4; k++)
      for (let s = 0; s <= steps; s++) {
        const t = ((k + s / steps) * Math.PI) / 2;
        outline.push([Math.sin(t), Math.cos(t)]);
      }
    const n = outline.length;
    const layers: Array<[number, number]> = [];
    for (let s = 0; s <= steps; s++) layers.push([-b + q - Math.cos(((s / steps) * Math.PI) / 2) * q, Math.sin(((s / steps) * Math.PI) / 2) * q]);
    for (let s = steps; s >= 0; s--) layers.push([b - q + Math.cos(((s / steps) * Math.PI) / 2) * q, Math.sin(((s / steps) * Math.PI) / 2) * q]);
    return this.grid(n, layers.length - 1, (i, j) => {
      const [sx, cz] = outline[i % n], [ly, lr] = layers[j];
      const k = Math.floor((i % n) / (steps + 1));
      const cx = k === 0 || k === 1 ? a - q : -a + q, cc = k === 0 || k === 3 ? c - q : -c + q;
      return [x + cx + sx * lr, y + ly, z + cc + cz * lr];
    }, { closed: true, caps: true });
  }

  /** Atlas picture on a flat rectangle: centre, half extents along its right and up. */
  decal(at: P3, right: P3, up: P3, r: { u0: number; v0: number; u1: number; v1: number }): this {
    const c = (s: number, t: number) => add(at, add(scale(right, s), scale(up, t)));
    return this.face([c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)], [[r.u0, r.v0], [r.u1, r.v0], [r.u1, r.v1], [r.u0, r.v1]]);
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    const put = (name: string, a: number[], size: number) => g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(a), size));
    // corners without a joint say how far forward the windscreen reaches: the cab is laid out from there
    let nose = -1e3;
    for (let k = 0; k < this.corners; k++) if (this.map[k * 2] >= 0 && this.nor[k * 3 + 2] > 0.5 && Math.abs(this.pos[k * 3]) < 0.6 && this.pos[k * 3 + 1] > 1.1 && this.pos[k * 3 + 1] < 2.3) nose = Math.max(nose, this.pos[k * 3 + 2]);
    if (nose > -1e3) for (let k = 0; k < this.corners; k++) if (this.joint[k * 4 + 3] === 0) this.joint[k * 4] = nose;
    put('position', this.pos, 3);
    put('normal', this.nor, 3);
    put('aTint', this.tint, 4);
    put('aJoint', this.joint, 4);
    put('aMap', this.map, 2);
    g.setIndex(new THREE.BufferAttribute(this.corners > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

export const add = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: P3, b: P3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: P3): P3 => scale(a, 1 / (Math.hypot(...a) || 1));
const same = (a: P3, b: P3) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-7;

/** point of a ring; angle 0 is up, growing towards +x when the loft runs along -z */
export function ringPoint({ at, rx, ry, tilt = 0, n = 2 }: Ring, a: number): P3 {
  const s = Math.sin(a), c = Math.cos(a);
  const px = Math.sign(s) * Math.abs(s) ** (2 / n) * rx, py = Math.sign(c) * Math.abs(c) ** (2 / n) * ry;
  return [at[0] + px, at[1] + py * Math.cos(tilt), at[2] + py * Math.sin(tilt)];
}

function normals(pts: P3[], nu: number, nv: number, closed: boolean): P3[] {
  const ns = pts.map((): P3 => [0, 0, 0]);
  const at = (i: number, j: number) => j * (nu + 1) + i;
  const put = (n: P3, ...ks: number[]) => {
    for (const k of ks) for (let a = 0; a < 3; a++) ns[k][a] += n[a];
  };
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      put(cross(sub(pts[b], pts[a]), sub(pts[c], pts[a])), a, b, c);
      put(cross(sub(pts[c], pts[a]), sub(pts[d], pts[a])), a, c, d);
    }
  if (closed)
    for (let j = 0; j <= nv; j++) {
      const n = add(ns[at(0, j)], ns[at(nu, j)]);
      ns[at(0, j)] = n;
      ns[at(nu, j)] = n;
    }
  // a row that shrinks to one point
  for (const j of [0, nv]) {
    if (!pts.slice(at(0, j), at(nu, j) + 1).every((p) => same(p, pts[at(0, j)]))) continue;
    const n = ns.slice(at(0, j), at(nu, j) + 1).reduce(add);
    for (let i = 0; i <= nu; i++) ns[at(i, j)] = n;
  }
  return ns.map(unit);
}

/** Smooth curve through [t, ...values], sampled at `t`; flat beyond its ends. */
export function curve(keys: number[][], t: number): number[] {
  const n = keys.length;
  const up = keys[n - 1][0] > keys[0][0];
  let k = 0;
  while (k < n - 2 && (up ? t > keys[k + 1][0] : t < keys[k + 1][0])) k++;
  const [p1, p2] = [keys[k], keys[k + 1]];
  const [p0, p3] = [keys[Math.max(0, k - 1)], keys[Math.min(n - 1, k + 2)]];
  const h = p2[0] - p1[0] || 1e-6;
  const u = Math.max(0, Math.min(1, (t - p1[0]) / h));
  const slope = (a: number[], b: number[], c: number[], i: number) => {
    const l = b[0] - a[0], r = c[0] - b[0];
    if (!l || !r) return l ? (b[i] - a[i]) / l : r ? (c[i] - b[i]) / r : 0;
    const dl = (b[i] - a[i]) / l, dr = (c[i] - b[i]) / r;
    return dl * dr <= 0 ? 0 : (2 * dl * dr) / (dl + dr);
  };
  const [u2, u3] = [u * u, u * u * u];
  return p1.slice(1).map((a, i) => {
    const b = p2[i + 1];
    const m1 = slope(p0, p1, p2, i + 1) * h, m2 = slope(p1, p2, p3, i + 1) * h;
    return a * (2 * u3 - 3 * u2 + 1) + m1 * (u3 - 2 * u2 + u) + b * (3 * u2 - 2 * u3) + m2 * (u3 - u2);
  });
}

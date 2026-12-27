import * as THREE from 'three';

export type V3 = [number, number, number];

export const FIR = ['#24452a', '#1d3a26', '#2e5231'];
/** u of what carries no boards */
const PLAIN = -100;

/** Collects coloured triangles; `uv` for textured shapes, `glow` 0..1 for parts that shine at night. */
export class Kit {
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];
  private uv: number[] = [];
  private glow: number[] = [];
  private c = new THREE.Color();
  private g = 0;
  private grain: 0 | 1 | 2 = 0;
  private m = new THREE.Matrix4();
  private n = new THREE.Matrix3();

  /** `wood`: every triangle is plain or boarded and takes no uv of its own */
  constructor(private wood = false) {}

  get triangles() {
    return this.pos.length / 9;
  }

  paint(color: string, glow = 0, shade = 1): this {
    this.c.set(color).multiplyScalar(shade);
    this.g = glow;
    this.grain = 0;
    return this;
  }

  /** Until the next paint: boards standing or lying. */
  boards(lying = false): this {
    this.grain = lying ? 2 : 1;
    return this;
  }

  /** Following shapes stand at x, y, z, turned by yaw. */
  at(x: number, y: number, z: number, yaw = 0, sx = 1, sy = sx, sz = sx): this {
    this.m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(sx, sy, sz));
    this.n.getNormalMatrix(this.m);
    return this;
  }

  tri(a: V3, b: V3, c: V3, ua = [0, 0], ub = [0, 0], uc = [0, 0], normals?: V3[]) {
    const p = [a, b, c].map((v) => new THREE.Vector3(...v).applyMatrix4(this.m));
    const flat = new THREE.Vector3().subVectors(p[1], p[0]).cross(new THREE.Vector3().subVectors(p[2], p[0])).normalize();
    p.forEach((v, i) => {
      this.pos.push(v.x, v.y, v.z);
      const n = normals ? new THREE.Vector3(...normals[i]).applyMatrix3(this.n).normalize() : flat;
      this.nor.push(n.x, n.y, n.z);
      this.col.push(this.c.r, this.c.g, this.c.b);
      this.glow.push(this.g);
    });
    if (!this.wood) this.uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]);
    else if (!this.grain) this.uv.push(PLAIN, 0, PLAIN, 0, PLAIN, 0);
    else {
      const [e, f] = [new THREE.Vector3(...b), new THREE.Vector3(...c)].map((v) => v.sub(new THREE.Vector3(...a)));
      const n = e.cross(f).normalize();
      const flatways = Math.abs(n.y) > 0.8, i = Math.abs(n.x) > Math.abs(n.z) && !flatways ? 2 : 0, j = flatways ? 2 : 1;
      for (const v of [a, b, c]) this.uv.push(this.grain === 1 ? v[i] : v[j], (this.grain === 1 ? v[j] : v[i]) / 2);
    }
  }

  /** Corners counter-clockwise from the lower left. */
  quad(a: V3, b: V3, c: V3, d: V3, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
    this.tri(a, b, c, [u0, v0], [u1, v0], [u1, v1]);
    this.tri(a, c, d, [u0, v0], [u1, v1], [u0, v1]);
  }

  /** Centre of the foot, size; `open`: without top and bottom. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, open = false) {
    const [a, b, c, e, f, g] = [x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2];
    this.quad([a, c, g], [b, c, g], [b, e, g], [a, e, g]);
    this.quad([b, c, f], [a, c, f], [a, e, f], [b, e, f]);
    this.quad([b, c, g], [b, c, f], [b, e, f], [b, e, g]);
    this.quad([a, c, f], [a, c, g], [a, e, g], [a, e, f]);
    if (open) return;
    this.quad([a, e, g], [b, e, g], [b, e, f], [a, e, f]);
    this.quad([a, c, f], [b, c, f], [b, c, g], [a, c, g]);
  }

  rod(a: V3, b: V3, r: number) {
    this.rods([a, b], r);
  }

  /** Round rod along a line of points. */
  rods(pts: V3[], r: number) {
    const sides = r > 0.035 ? 8 : 4;
    const P = pts.map((p) => new THREE.Vector3(...p));
    const closed = P.length > 3 && P[0].distanceTo(P[P.length - 1]) < 1e-4;
    const dir = P.slice(1).map((p, i) => p.clone().sub(P[i]).normalize());
    let side = new THREE.Vector3().crossVectors(dir[0], Math.abs(dir[0].y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize();
    const rings = P.map((p, i) => {
      const before = dir[i - 1] ?? (closed ? dir[dir.length - 1] : dir[0]), after = dir[i] ?? (closed ? dir[0] : dir[dir.length - 1]);
      const t = before.clone().add(after).normalize();
      side = side.clone().addScaledVector(t, -side.dot(t)).normalize();
      const up = new THREE.Vector3().crossVectors(side, t);
      return Array.from({ length: sides }, (_, k) => {
        const n = side.clone().multiplyScalar(Math.cos((k / sides) * Math.PI * 2)).addScaledVector(up, Math.sin((k / sides) * Math.PI * 2));
        return { n: n.toArray() as V3, p: p.clone().addScaledVector(n, r).toArray() as V3 };
      });
    });
    for (let i = 1; i < rings.length; i++)
      for (let k = 0; k < sides; k++) {
        const [a, b, c, d] = [rings[i - 1][(k + 1) % sides], rings[i - 1][k], rings[i][k], rings[i][(k + 1) % sides]];
        this.tri(a.p, b.p, c.p, undefined, undefined, undefined, [a.n, b.n, c.n]);
        this.tri(a.p, c.p, d.p, undefined, undefined, undefined, [a.n, c.n, d.n]);
      }
  }

  /** Turned shape from a profile of radius and height, listed upwards; `mu`, `mv`: tiles round and metres of height per tile. */
  turned(x: number, y: number, z: number, profile: [number, number][], sides: number, mu = 1, mv = 1, sx = 1, sz = 1) {
    let v = 0;
    const slopes = profile.slice(1).map(([r, h], i) => Math.atan2(profile[i][0] - r, h - profile[i][1]));
    // round across the profile, but for its edges
    const at = (i: number, j: number) => (Math.abs((slopes[j] ?? 9) - slopes[i]) < 0.8 ? (slopes[i] + slopes[j]) / 2 : slopes[i]);
    for (let i = 1; i < profile.length; i++) {
      const [r0, h0] = profile[i - 1], [r1, h1] = profile[i];
      const w = v + Math.hypot(r1 - r0, h1 - h0) / mv;
      const low = at(i - 1, i - 2), top = at(i - 1, i);
      const P = (k: number, r: number, h: number): V3 => [x + Math.sin((k / sides) * Math.PI * 2) * r * sx, y + h, z + Math.cos((k / sides) * Math.PI * 2) * r * sz];
      const N = (k: number, slope: number): V3 => [Math.sin((k / sides) * Math.PI * 2) * Math.cos(slope), Math.sin(slope), Math.cos((k / sides) * Math.PI * 2) * Math.cos(slope)];
      for (let k = 0; k < sides; k++) {
        const u0 = (k / sides) * mu, u1 = ((k + 1) / sides) * mu;
        if (r0 > 0) this.tri(P(k, r0, h0), P(k + 1, r0, h0), P(k + 1, r1, h1), [u0, v], [u1, v], [u1, w], [N(k, low), N(k + 1, low), N(k + 1, top)]);
        if (r1 > 0) this.tri(P(k, r0, h0), P(k + 1, r1, h1), P(k, r1, h1), [u0, v], [u1, w], [u0, w], [N(k, low), N(k + 1, top), N(k, top)]);
      }
      v = w;
    }
  }

  ball(x: number, y: number, z: number, r: number, sides = 12, rings = 8) {
    this.turned(x, y, z, Array.from({ length: rings + 1 }, (_, i) => [Math.max(0, Math.sin((i / rings) * Math.PI) * r), -Math.cos((i / rings) * Math.PI) * r] as [number, number]), sides);
  }

  bulb(x: number, y: number, z: number, r: number) {
    this.turned(x, y, z, [[0, -r], [r * 0.87, -r * 0.5], [r * 0.87, r * 0.5], [0, r]], 6);
  }

  /** Garland of fir along a line. */
  fir(pts: V3[], r: number, seed = 0) {
    this.paint(FIR[1]).rods(pts, r * 0.5);
    let k = seed * 100;
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const d = [0, 1, 2].map((j) => (b[j] - a[j]) / l);
      for (let n = Math.ceil(l * 55); n-- > 0; k++) {
        const t = rnd(k), w = rnd(k, 1) * 6.283;
        const o = [Math.cos(w), Math.sin(w), Math.cos(w * 1.7 + k)].map((v, j) => v - d[j] * 0.3 + d[j] * 1.4 * rnd(k, 2));
        const m = (r * (0.8 + 0.6 * rnd(k, 3))) / Math.hypot(...o);
        const p = [0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * t);
        const s = [o[1] * d[2] - o[2] * d[1], o[2] * d[0] - o[0] * d[2], o[0] * d[1] - o[1] * d[0]];
        const q = (r * 0.26) / (Math.hypot(...s) || 1);
        const tip = p.map((v, j) => v + o[j] * m) as V3, one = p.map((v, j) => v + o[j] * m * 0.25 + s[j] * q) as V3, two = p.map((v, j) => v + o[j] * m * 0.25 - s[j] * q) as V3;
        const out = o as V3;
        this.paint(FIR[k % 3], 0, 0.85 + 0.5 * rnd(k, 4)).tri(one, two, tip, undefined, undefined, undefined, [out, out, out]);
        this.tri(two, one, tip, undefined, undefined, undefined, [out, out, out]);
      }
    }
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('aGlow', new THREE.Float32BufferAttribute(this.glow, 1));
    return g;
  }
}

/** Points on a rope from a to b sagging by `sag`. */
export function rope(a: V3, b: V3, sag: number, n: number): V3[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  });
}

/** Even noise in 0..1 from whole numbers. */
export const rnd = (i: number, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

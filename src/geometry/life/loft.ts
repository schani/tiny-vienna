import * as THREE from 'three';
import { TINT } from './bodyMesh';

/** One cross-section: half width, reach to the front and to the back, around (x, z) at height y. */
export interface Ring {
  y: number;
  w: number;
  f: number;
  b?: number;
  x?: number;
  z?: number;
  /** place along the bones, see bodyMesh.ts */
  u?: number;
  tint?: number;
  /** 0..1, darkens folds and hollows */
  shade?: number;
  /** 2 is an ellipse, more is boxier */
  e?: number;
  /** coarsest shape that keeps this ring: 0 close, 1 middle */
  lod?: number;
  /** moves corners: gets the angle (0 at the front, growing towards +x), returns the change of radius and a shade */
  form?: (a: number) => [grow: number, shade?: number];
  /** half angle left open at the front, for the whole tube if one ring has it */
  gap?: number;
}

export interface Part {
  bone: number;
  chain: [number, number, number, number];
  /** of WEAR */
  wear?: number;
  z0?: number;
  tint?: number;
  /** corners around, close up */
  n?: number;
  open?: boolean;
  /** seen from inside too */
  lined?: boolean;
  /** lays the loft along z (feet) or x instead of y */
  axis?: 'y' | 'z' | 'x';
  at?: [number, number, number];
  /** applied last */
  turn?: THREE.Matrix4;
}

/** Collects smooth tubes with bones and colours, for one of three levels of detail. */
export class Loft {
  private pos: number[] = [];
  private nor: number[] = [];
  private chain: number[] = [];
  private bone: number[] = [];
  private index: number[] = [];

  constructor(readonly lod: 0 | 1 | 2) {}

  tube(part: Part, rings: Ring[]): this {
    const kept = rings.filter((r) => (r.lod ?? 2) >= this.lod);
    const full = part.n ?? 14;
    const n = this.lod === 0 ? full : this.lod === 1 ? Math.max(5, Math.round(full * 0.5)) : Math.max(3, Math.round(full * 0.3));
    const [ax, ay, az] = part.at ?? [0, 0, 0];
    const split = rings.some((r) => r.gap !== undefined);
    const angle = (r: Ring, i: number) => (split ? (r.gap ?? 0) + (i / (n - 1)) * (Math.PI - (r.gap ?? 0)) * 2 : (i / n) * Math.PI * 2);
    const grid = kept.map((r) => {
      const out: THREE.Vector3[] = [];
      const p = 2 / (r.e ?? 2);
      for (let i = 0; i < n; i++) {
        const a = angle(r, i);
        const s = Math.sin(a), c = Math.cos(a);
        const grow = r.form ? r.form(a > Math.PI ? a - Math.PI * 2 : a)[0] : 0;
        const x = Math.sign(s) * Math.abs(s) ** p * (r.w + grow) + (r.x ?? 0);
        const z = Math.sign(c) * Math.abs(c) ** p * ((c >= 0 ? r.f : r.b ?? r.f) + grow) + (r.z ?? 0);
        const v = part.axis === 'z' ? new THREE.Vector3(-x, z, r.y) : part.axis === 'x' ? new THREE.Vector3(r.y, -x, z) : new THREE.Vector3(x, r.y, z);
        v.add(new THREE.Vector3(ax, ay, az));
        if (part.turn) v.applyMatrix4(part.turn);
        out.push(v);
      }
      return out;
    });
    const along = new THREE.Vector3(), around = new THREE.Vector3(), nv = new THREE.Vector3();
    const upwards = kept[kept.length - 1].y > kept[0].y ? 1 : -1;
    const normal = (j: number, i: number) => {
      along.subVectors(grid[Math.min(grid.length - 1, j + 1)][i], grid[Math.max(0, j - 1)][i]);
      const [next, last] = split ? [Math.min(n - 1, i + 1), Math.max(0, i - 1)] : [(i + 1) % n, (i + n - 1) % n];
      around.subVectors(grid[j][next], grid[j][last]);
      if (around.lengthSq() < 1e-10) {
        const k = j === 0 ? 1 : grid.length - 2;
        around.subVectors(grid[k][next], grid[k][last]);
      }
      return nv.crossVectors(along, around).multiplyScalar(-upwards).normalize();
    };
    // a ring that starts another colour is there twice
    const row = (j: number, tint: number) => {
      const r = kept[j];
      const base = this.pos.length / 3;
      for (let i = 0; i < n; i++) {
        const a = angle(r, i);
        const shade = Math.min(1, (r.shade ?? 1) * (r.form?.(a > Math.PI ? a - Math.PI * 2 : a)[1] ?? 1));
        this.corner(grid[j][i], normal(j, i), part, r.u ?? 0, tint, shade);
      }
      return base;
    };
    const quad = (p: number, q: number) => {
      for (let i = 0; i < (split ? n - 1 : n); i++) {
        const k = (i + 1) % n;
        if (upwards > 0) this.index.push(p + i, p + k, q + i, p + k, q + k, q + i);
        else this.index.push(p + i, q + i, p + k, p + k, q + i, q + k);
      }
    };
    const start = this.index.length;
    let tint = kept[0].tint ?? part.tint ?? 0;
    let low = row(0, tint);
    const first = low;
    for (let j = 1; j < kept.length; j++) {
      const high = row(j, tint);
      quad(low, high);
      const next = kept[j].tint ?? tint;
      low = next !== tint && j < kept.length - 1 ? row(j, next) : high;
      tint = next;
    }
    if (part.lined) {
      const at = this.pos.length / 3, tris = this.index.length;
      for (let i = first * 3; i < at * 3; i++) {
        this.pos.push(this.pos[i]);
        this.nor.push(-this.nor[i]);
      }
      for (let i = first * 4; i < at * 4; i++) {
        this.chain.push(this.chain[i]);
        this.bone.push(this.bone[i]);
      }
      for (let i = start; i < tris; i += 3) this.index.push(this.index[i] + at - first, this.index[i + 2] + at - first, this.index[i + 1] + at - first);
    }
    if (!part.open && !split) {
      this.cap(first, n, grid[0], -upwards, kept[0], part);
      this.cap(low, n, grid[grid.length - 1], upwards, kept[kept.length - 1], part);
    }
    return this;
  }

  private cap(base: number, n: number, ring: THREE.Vector3[], up: number, r: Ring, part: Part): void {
    if (r.w < 0.004) return;
    const start = this.pos.length / 3;
    const nv = new THREE.Vector3().crossVectors(new THREE.Vector3().subVectors(ring[Math.floor(n / 3)], ring[0]), new THREE.Vector3().subVectors(ring[Math.floor((2 * n) / 3)], ring[0])).normalize();
    // corners run from +z to +x: counter-clockwise from above
    if (up < 0) nv.negate();
    const tint = Math.floor(this.bone[base * 4 + 2]);
    for (const v of ring) this.corner(v, nv, part, r.u ?? 0, tint, r.shade ?? 1);
    for (let i = 1; i + 1 < n; i++) up > 0 ? this.index.push(start, start + i, start + i + 1) : this.index.push(start, start + i + 1, start + i);
  }

  private corner(p: THREE.Vector3, n: THREE.Vector3, part: Part, u: number, tint: number, shade: number): void {
    this.pos.push(p.x, p.y, p.z);
    this.nor.push(n.x, n.y, n.z);
    this.chain.push(...part.chain);
    this.bone.push(part.bone + 16 * (part.wear ?? 0), u, tint + shade * 0.98, part.z0 ?? 0);
  }

  /** a band or cord through points, `w` wide and `t` thick */
  strap(part: Part, pts: Array<[number, number, number]>, w: number, t: number, u: number[] | number = 0): this {
    if (this.lod === 2) return this;
    if (this.lod === 0 && pts.length > 3 && pts.length < 12) {
      // close up it bends without corners
      const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), m = (pts.length - 1) * 4, was = u;
      pts = Array.from({ length: m + 1 }, (_, i) => c.getPoint(i / m).toArray() as [number, number, number]);
      if (typeof was !== 'number') u = pts.map((_, i) => { const f = i / 4, k = Math.min(was.length - 2, Math.floor(f)); return was[k] + (was[k + 1] - was[k]) * (f - k); });
    }
    const v = pts.map((p) => new THREE.Vector3(...p));
    const base = this.pos.length / 3;
    const dir = new THREE.Vector3(), out = new THREE.Vector3(), side = new THREE.Vector3(), at = new THREE.Vector3();
    const mid = v.reduce((m, p) => m.add(p), new THREE.Vector3()).divideScalar(v.length);
    v.forEach((p, j) => {
      dir.subVectors(v[Math.min(v.length - 1, j + 1)], v[Math.max(0, j - 1)]).normalize();
      out.subVectors(p, mid);
      out.addScaledVector(dir, -out.dot(dir));
      if (out.lengthSq() < 1e-8) out.set(1, 0, 0.3);
      out.normalize();
      side.crossVectors(dir, out);
      for (const [s, o] of [[-1, 0], [-1, 1], [1, 1], [1, 0]]) {
        at.copy(p).addScaledVector(side, (s * w) / 2).addScaledVector(out, (o - 0.5) * t);
        this.corner(at, dir.clone().copy(out).multiplyScalar(o ? 1 : -1).addScaledVector(side, s * 0.7).normalize(), part, typeof u === 'number' ? u : u[j], part.tint ?? TINT.ACCENT, 1);
      }
      if (j === 0) return;
      const a = base + (j - 1) * 4, b = base + j * 4;
      for (let i = 0; i < 4; i++) {
        const k = (i + 1) % 4;
        this.index.push(a + i, a + k, b + i, a + k, b + k, b + i);
      }
    });
    return this;
  }

  /** rounded box */
  box(part: Part, w: number, h: number, d: number, x: number, y: number, z: number, e = 6, u = 0): this {
    const r = Math.min(w, h, d) * 0.12;
    const s = { x, z, e, u };
    return this.tube({ n: 12, ...part }, [
      { y: y - h / 2, w: w / 2 - r, f: d / 2 - r, ...s },
      { y: y - h / 2 + r, w: w / 2, f: d / 2, lod: 0, ...s },
      { y: y + h / 2 - r, w: w / 2, f: d / 2, lod: 0, ...s },
      { y: y + h / 2, w: w / 2 - r, f: d / 2 - r, ...s },
    ]);
  }

  /** ellipsoid */
  ball(part: Part, w: number, h: number, d: number, x: number, y: number, z: number, u = 0, shade = 1): this {
    const s = { x, z, u, shade };
    const k = [-1, -0.72, 0, 0.72, 1];
    return this.tube(part, k.map((t) => ({ y: y + t * h, w: Math.max(0.001, w * Math.sqrt(1 - t * t)), f: Math.max(0.001, d * Math.sqrt(1 - t * t)), lod: Math.abs(t) === 0.72 ? 1 : 2, ...s })));
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.nor), 3));
    g.setAttribute('aChain', new THREE.BufferAttribute(new Float32Array(this.chain), 4));
    g.setAttribute('aBone', new THREE.BufferAttribute(new Float32Array(this.bone), 4));
    g.setIndex(this.index);
    return g;
  }
}

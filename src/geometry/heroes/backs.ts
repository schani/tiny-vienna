import * as THREE from 'three';

/** what is thinner than this is a sheet, a board or a pane with two sides of its own, or two houses sharing one wall */
const THIN = 0.6;
/** how far behind its face a back lies: more would open slits along free edges, and steep roofs would come out through their other slope; only one of the two is ever drawn */
const DEEP = 0.01;
/** narrower strips, such as seams and mouldings, are left as they are */
const NARROW = 0.12;
/** size of the cells that faces are looked up in */
const CELL = 1.5;

/** a flat face: its corners, normal and size */
interface Face { a: THREE.Vector3; b: THREE.Vector3; c: THREE.Vector3; n: THREE.Vector3; size: number }

function face(pos: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, i: number, j: number, k: number): Face | null {
  const [a, b, c] = [i, j, k].map((v) => new THREE.Vector3().fromBufferAttribute(pos, v));
  const n = b.clone().sub(a).cross(c.clone().sub(a));
  const size = n.length() / 2;
  return size > 1e-4 ? { a, b, c, n: n.divideScalar(size * 2), size } : null;
}

/** faces by the cells they pass through */
class Lookup {
  private readonly cells = new Map<number, Face[]>();
  private key(x: number, y: number, z: number): number {
    return (Math.floor(x / CELL) + 4096) * 67108864 + (Math.floor(y / CELL) + 512) * 16384 + Math.floor(z / CELL) + 8192;
  }
  add(f: Face): void {
    const n = Math.max(1, Math.ceil(Math.max(f.a.distanceTo(f.b), f.b.distanceTo(f.c), f.c.distanceTo(f.a)) / (CELL * 0.7)));
    let last = NaN;
    const seen = new Set<number>();
    for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) {
      const [u, v] = [i / n, j / n];
      const w = 1 - u - v;
      const k = this.key(f.a.x * w + f.b.x * u + f.c.x * v, f.a.y * w + f.b.y * u + f.c.y * v, f.a.z * w + f.b.z * u + f.c.z * v);
      if (k === last || seen.has(k)) continue;
      seen.add((last = k));
      const list = this.cells.get(k);
      if (list) list.push(f);
      else this.cells.set(k, [f]);
    }
  }
  /** is there a face turned the other way close to the point p of a face with the normal n? */
  backed(p: THREE.Vector3, n: THREE.Vector3): boolean {
    const [q, r, s] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++)
      for (const f of this.cells.get(this.key(p.x + i * CELL, p.y + j * CELL, p.z + k * CELL)) ?? []) {
        if (f.n.dot(n) > -0.97) continue;
        const behind = q.subVectors(p, f.a).dot(n);
        if (Math.abs(behind) > THIN) continue;
        // foot of the point on the plane of f, inside its three edges
        const inside = ([[f.a, f.b], [f.b, f.c], [f.c, f.a]] as const).every(([a, b]) => r.subVectors(b, a).cross(s.subVectors(p, a)).dot(f.n) > -0.02);
        if (inside) return true;
      }
    return false;
  }
}

/**
 * Fronts, roofs and gables are drawn from outside only, so that one looks through them wherever nothing stands behind: over a lower neighbour, into a yard, out of an
 * arch. Here every flat face larger than `over` square metres gets a back. Costs a few triangles in a hundred. The backs are meshes of their own that cast no
 * shadow: in the shadow map they would lie just behind the sunlit fronts and draw stripes on them, and the fronts cast all that is needed.
 */
export function backs(list: THREE.Mesh[], over = 0.35): THREE.Mesh[] {
  const solid = list.filter((mesh) => !(mesh as unknown as THREE.InstancedMesh).isInstancedMesh && mesh.geometry.getAttribute('position') && ![mesh.material].flat().some((m) => m.side !== THREE.FrontSide || m.transparent));
  const faces = new Lookup();
  const large = solid.map((mesh) => {
    const pos = mesh.geometry.getAttribute('position');
    const idx = mesh.geometry.index;
    const corner = (i: number): number => (idx ? idx.getX(i) : i);
    const out: Array<[Face, number, number, number]> = [];
    for (let t = 0; t < Math.floor((idx ? idx.count : pos.count) / 3); t++) {
      const [i, j, k] = [corner(t * 3), corner(t * 3 + 1), corner(t * 3 + 2)];
      const f = face(pos, i, j, k);
      if (!f || f.size < Math.min(0.1, over)) continue;
      faces.add(f);
      if (f.size >= over && (2 * f.size) / Math.max(f.a.distanceTo(f.b), f.b.distanceTo(f.c), f.c.distanceTo(f.a)) > NARROW) out.push([f, i, k, j]);
    }
    return out;
  });
  const rears: THREE.Mesh[] = [];
  solid.forEach((mesh, m) => {
    const g = mesh.geometry;
    const back = large[m].filter(([f]) => {
      const mid = f.a.clone().add(f.b).add(f.c).divideScalar(3);
      // its middle and points near its three corners
      return ![mid, ...[f.a, f.b, f.c].map((v) => mid.clone().lerp(v, 0.8))].every((p) => faces.backed(p, f.n));
    });
    if (!back.length) return;
    const own = new THREE.BufferGeometry();
    for (const [key, old] of Object.entries(g.attributes) as Array<[string, THREE.BufferAttribute]>) {
      const w = old.itemSize;
      const out = new (old.array.constructor as new (n: number) => THREE.TypedArray)(back.length * 3 * w);
      let at = 0;
      for (const [f, ...corners] of back) for (const i of corners) for (let k = 0; k < w; k++) {
        const q = old.array[i * w + k];
        out[at++] = key === 'position' ? q - f.n.getComponent(k) * DEEP : key === 'normal' && k < 3 ? -q : q;
      }
      own.setAttribute(key, new THREE.BufferAttribute(out, w, old.normalized));
    }
    const rear = new THREE.Mesh(own, mesh.material);
    rear.name = mesh.name;
    rear.receiveShadow = mesh.receiveShadow;
    rear.userData = { ...mesh.userData };
    rear.matrixAutoUpdate = mesh.matrixAutoUpdate;
    rear.matrix.copy(mesh.matrix);
    rear.position.copy(mesh.position), rear.quaternion.copy(mesh.quaternion), rear.scale.copy(mesh.scale);
    rears.push(rear);
  });
  return [...list, ...rears];
}

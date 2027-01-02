import * as THREE from 'three';
import earcut from 'earcut';
import rings from './streetCuts.json';

// Ground cuts also apply to the separate vertical risers between two
// pavements, kerbs, road paint, ironwork, dirt strips and dropped objects.
type Face = number[][];
type Cut = { x0: number; z0: number; x1: number; z1: number; edges: number[][] };
type Cells = Map<number, Cut[]>;
const cells: Cells = new Map();
const cell = (x: number) => Math.floor(x / 16);
function indexCuts(cells: Cells, rings: number[][][]) {
  for (const polygon of rings) {
    const points = polygon.flat();
    let offset = 0;
    const idx = earcut(points, polygon.map(r => (offset += r.length / 2)).slice(0, -1));
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = idx.slice(i, i + 3).map(j => points.slice(j * 2, j * 2 + 2));
      const x0 = Math.min(a[0], b[0], c[0]), x1 = Math.max(a[0], b[0], c[0]);
      const z0 = Math.min(a[1], b[1], c[1]), z1 = Math.max(a[1], b[1], c[1]);
      const edges = [a,b,c].map(([x,z], j) => {
        const [u,v] = [b,c,a][j];
        // Adjacent triangles otherwise leave a zero-width face along their
        // common diagonal when the two intersections round differently.
        // Overlap by 0.1 mm, below one Float32 step at the city boundary.
        return [x,z,u-x,v-z,0.0001 * Math.hypot(u-x,v-z)];
      });
      const cut = { x0, z0, x1, z1, edges };
      for (let x = cell(x0); x <= cell(x1); x++) for (let z = cell(z0); z <= cell(z1); z++) {
        const key = x * 100003 + z;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key)!.push(cut);
      }
    }
  }
}

function overlaps(cells: Cells, x0: number, z0: number, x1: number, z1: number) {
  let found: Cut[] | undefined;
  for (let x = cell(x0); x <= cell(x1); x++) for (let z = cell(z0); z <= cell(z1); z++) {
    const list = cells.get(x * 100003 + z);
    if (!list) continue;
    for (const t of list) if (x1 >= t.x0 && z1 >= t.z0 && x0 <= t.x1 && z0 <= t.z1) {
      if (!found) found = [];
      if (!found.includes(t)) found.push(t);
    }
  }
  return found;
}

// Keep the outside of each half-plane in turn. Interpolate the *whole*
// vertex, including the kerb's running joint distance and rounded normals.
function subtract(face: Face, cut: Cut): Face[] {
  const kept: Face[] = [];
  if (cut.edges.some(([x,z,u,v,e]) => face.every(p => u*(p[2]-z) - v*(p[0]-x) < -e))) return [face];
  for (const [x,z,u,v,e] of cut.edges) {
    const d = face.map(p => u * (p[2] - z) - v * (p[0] - x) + e);
    if (d.every(a => a < 0)) return [...kept, face];
    if (d.every(a => a >= 0)) continue;
    const inside: Face = [], outside: Face = [];
    face.forEach((p,i) => {
      const j = (i + 1) % face.length;
      if (d[i] <= 0) outside.push(p);
      if (d[i] >= 0) inside.push(p);
      if (d[i] * d[j] < 0) {
        const k = d[i] / (d[i] - d[j]);
        const q = p.map((a,l) => a + k * (face[j][l] - a));
        inside.push(q);
        outside.push(q);
      }
    });
    kept.push(outside);
    face = inside;
  }
  return kept;
}

export function cutDetails(obj: THREE.Object3D) {
  if (!cells.size) indexCuts(cells, rings);
  cutMesh(obj, cells);
}

/** Use the same triangle clipping and interpolation for inset warning fields. */
export function cutter(polygons: number[][][]) {
  const index: Cells = new Map();
  indexCuts(index, polygons);
  return (obj: THREE.Object3D) => cutMesh(obj, index);
}

function cutMesh(obj: THREE.Object3D, cells: Cells) {
  if (!(obj instanceof THREE.Mesh) || !cells.size) return;
  const g = obj.geometry as THREE.BufferGeometry;
  if (obj instanceof THREE.InstancedMesh) {
    g.computeBoundingSphere();
    const m = new THREE.Matrix4(), sphere = new THREE.Sphere();
    let count = 0;
    for (let i = 0; i < obj.count; i++) {
      obj.getMatrixAt(i, m);
      sphere.copy(g.boundingSphere!).applyMatrix4(m);
      const { center: { x,z }, radius: r } = sphere;
      if (overlaps(cells,x-r,z-r,x+r,z+r)?.some(t => t.edges.every(([a,b,u,v]) => u*(z-b)-v*(x-a) >= -r*Math.hypot(u,v)))) continue;
      obj.setMatrixAt(count++, m);
    }
    obj.count = count;
    return;
  }
  const p = g.getAttribute('position').array;
  // Both street Bucket and grime Strips emit unindexed Corners.
  const attrs = Object.entries(g.attributes);
  if (g.index || attrs[0][0] !== 'position') throw new Error('Expected street triangle soup');
  const pieces = new Map<number, Face>();
  let count = p.length / 3;
  for (let i = 0; i < p.length; i += 9) {
    const cuts = overlaps(cells, Math.min(p[i],p[i+3],p[i+6]), Math.min(p[i+2],p[i+5],p[i+8]),
      Math.max(p[i],p[i+3],p[i+6]), Math.max(p[i+2],p[i+5],p[i+8]));
    if (!cuts) continue;
    const start = i / 3;
    let faces = [[start,start+1,start+2].map(j => attrs.flatMap(([,a]) => Array.from(a.array.subarray(j*a.itemSize,(j+1)*a.itemSize))))];
    for (const cut of cuts) {
      faces = faces.flatMap(f => subtract(f, cut));
      if (!faces.length) break;
    }
    const out: Face = [];
    for (const f of faces) for (let k = 2; k < f.length; k++) out.push(f[0], f[k-1], f[k]);
    pieces.set(start, out);
    count += out.length - 3;
  }
  if (!pieces.size) return;
  let offset = 0;
  for (const [name, attr] of attrs) {
    const n = attr.itemSize, data = new (attr.array.constructor as new (size: number) => THREE.TypedArray)(count*n);
    let from = 0, to = 0;
    for (const [i, out] of pieces) {
      data.set(attr.array.subarray(from, i*n), to);
      to += i*n - from;
      for (const v of out) for (let k = 0; k < n; k++) data[to++] = attr.normalized ? Math.round(v[offset+k]) : v[offset+k];
      from = (i+3)*n;
    }
    data.set(attr.array.subarray(from), to);
    g.setAttribute(name, new THREE.BufferAttribute(data, n, attr.normalized));
    offset += n;
  }
}

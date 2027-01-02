import * as T from 'three';
export const V = T.Vector3,
  pi = Math.PI,
  tau = 2 * pi;
export type Point = T.Vector3;
export function random(seed: number) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export const offset = (a: Point, angle: number, r: number, y: number) =>
  new V(a.x + r * Math.sin(angle), a.y + y, a.z + r * Math.cos(angle));
export const shape = (pos: number[], idx: number[], uv: number[] = [], rgb: number[] = []) => {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  if (uv.length) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  if (rgb.length) g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  g.computeVertexNormals();
  return g;
};
export function pigment(map?: T.Texture, leaf = false) {
  const m = new T.MeshStandardMaterial({
    map: map ?? null,
    vertexColors: leaf,
    roughness: leaf ? 0.35 : 0.73,
    side: T.DoubleSide,
  });
  m.defines = { ...m.defines, G_CLEAN: '', G_NO_SNOW: '', ...(leaf ? { G_LEAF: '' } : {}) };
  return m;
}
export class Batch {
  garden = false;
  parts = new Map<string, { g: T.BufferGeometry; m: T.Material; poses: T.Matrix4[]; colors: T.Color[] }>();
  put(id: string, geo: () => T.BufferGeometry, m: T.Material, p: Point, s: Point, q: T.Quaternion, c: number, k = 1) {
    let b = this.parts.get(id);
    if (!b) this.parts.set(id, (b = { g: geo(), m, poses: [], colors: [] }));
    b.poses.push(new T.Matrix4().compose(p, q, s));
    b.colors.push(new T.Color(c).multiplyScalar(k));
  }
  rod(a: Point, b: Point, r: number, c: number, taper = 0.65) {
    const axis = b.clone().sub(a),
      l = axis.length();
    if (l < 0.00001) return;
    this.put(
      'stem' + taper + (r < 0.021 ? 'twig' : ''),
      () => new T.CylinderGeometry(taper, 1, 1, r < 0.021 ? 3 : 7, 1, r < 0.021),
      this.solid,
      a.clone().lerp(b, 0.5),
      new V(r, l * 1.015, r),
      new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), axis.normalize()),
      c,
    );
  }
  ball(a: Point, x: number, y: number, z: number, c: number, q = new T.Quaternion()) {
    this.put('round', () => new T.SphereGeometry(1, 4, 2), this.solid, a, new V(x, y, z), q, c);
  }
  solid = pigment();
  bark?: T.Material;
  *meshes() {
    for (const [id, { g, m, poses, colors }] of this.parts) {
      const mesh = new T.InstancedMesh(g, m, poses.length);
      mesh.name = id;
      mesh.castShadow = mesh.receiveShadow = true;
      poses.forEach((p, i) => {
        mesh.setMatrixAt(i, p);
        mesh.setColorAt(i, colors[i]);
      });
      yield mesh;
    }
  }
}

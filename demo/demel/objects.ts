import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type Point = [number, number, number];
export function batches(parent: T.Object3D) {
  const groups = new Map<T.Material, T.BufferGeometry[]>();
  const colours = new Map<string, T.Material>();
  function add(g: T.BufferGeometry, mat: T.Material | string) {
    let material: T.Material;
    if (typeof mat === 'string') {
      if (!colours.has(mat)) colours.set(mat, new T.MeshStandardMaterial({ color: mat, roughness: 0.54 }));
      material = colours.get(mat)!;
    } else material = mat;
    if (!groups.has(material)) groups.set(material, []);
    groups.get(material)!.push(g.index ? g.toNonIndexed() : g);
  }
  function box(
    m: T.Material | string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.002,
    angle = 0,
  ) {
    const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d);
    add(g.rotateX(angle).translate(x, y, z), m);
  }
  function rod(m: T.Material | string, a: Point, b: Point, r: number, n = 8) {
    const u = new T.Vector3(...a),
      v = new T.Vector3(...b),
      axis = v.clone().sub(u);
    const g = new T.CylinderGeometry(r, r, axis.length(), n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize()));
    add(g.translate(...u.lerp(v, 0.5).toArray()), m);
  }
  function ball(m: T.Material | string, p: Point, x: number, y = x, z = x, n = 12) {
    add(new T.SphereGeometry(1, n, Math.ceil(n * 0.6)).scale(x, y, z).translate(...p), m);
  }
  function finish(shadows = true) {
    for (const [mat, pieces] of groups) {
      const mesh = new T.Mesh(mergeGeometries(pieces), mat);
      mesh.castShadow = mesh.receiveShadow = shadows;
      parent.add(mesh);
    }
    groups.clear();
  }
  return { add, box, rod, ball, finish };
}

export const brass = new T.MeshStandardMaterial({ color: '#daa94f', roughness: 0.26, metalness: 0.33 });
export function print(
  parent: T.Object3D,
  at: Point,
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D, w: number, h: number) => void,
  angle = 0,
  opacity = 1,
) {
  const page = document.createElement('canvas');
  page.width = w > 4 ? 4096 : w > 1.5 ? 2048 : 1024;
  page.height = Math.round((page.width * h) / w);
  const ctx = page.getContext('2d')!;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  draw(ctx, page.width, page.height);
  const texture = new T.CanvasTexture(page);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new T.MeshBasicMaterial({ map: texture, opacity, transparent: true, depthWrite: false });
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), material);
  mesh.position.set(...at);
  mesh.rotation.y = angle;
  parent.add(mesh);
  return material;
}

// The clipped box shrubs stand in black rail planters next to the entrances.
// Each leaf is a folded pair of triangles, all foliage in one draw call.
export function planters(parent: T.Group) {
  const { box, rod, ball, finish } = batches(parent);
  const vertices: number[] = [],
    colors: number[] = [];
  const iron = '#201e1b',
    soil = '#291d15';
  let seed = 412558;
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  for (const x of [-3.989, 0.345, 3.84]) {
    const z = 0.665,
      h = x < 0 ? 1.08 : 1.023;
    box(iron, x, 0.069, z, 0.422, 0.108, 0.42, 0.008);
    box(soil, x, 0.478, z, 0.377, 0.257, 0.377, 0.009);
    for (const y of [0.12, 0.575, 0.622]) box(iron, x, y, z, 0.432, 0.029, 0.432, 0.006);
    for (const side of [-1, 1])
      for (let i = -2; i <= 2; i++) {
        const a = x + 0.206 * side,
          b = z + 0.206 * side;
        rod(iron, [a, 0.085, z + i * 0.095], [a, 0.645, z + i * 0.095], 0.009, 6);
        rod(iron, [x + i * 0.095, 0.085, b], [x + i * 0.095, 0.645, b], 0.009, 6);
      }
    rod(soil, [x, 0.603, z], [x + 0.015, h, z], 0.027);
    ball('#1f3018', [x, h, z], 0.259, 0.25, 0.259, 20);
    const origin = new T.Vector3(x, h, z);
    for (let i = 0; i < 2900; i++) {
      const y = rand() * 2 - 1,
        t = rand() * Math.PI * 2,
        r = Math.sqrt(1 - y * y);
      const n = new T.Vector3(r * Math.cos(t), y, r * Math.sin(t));
      const a = origin.clone().addScaledVector(n, 0.24 + 0.05 * rand());
      const side = new T.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5)
        .cross(n)
        .normalize()
        .multiplyScalar(0.014);
      const b = a.clone().addScaledVector(n, 0.026 + rand() * 0.033);
      b.y += 0.018;
      const mid = a.clone().lerp(b, 0.53),
        l = mid.clone().add(side),
        right = mid.clone().sub(side);
      const c = new T.Color(['#3e531e', '#6b732b', '#354a22', '#687c39', '#38431c'][i % 5]);
      c.multiplyScalar((0.35 + 0.89 * rand()) * (0.68 + 0.34 * y));
      for (const p of [a, l, b, b, right, a]) {
        vertices.push(p.x, p.y, p.z);
        const f = p === a ? 0.29 : p === l ? 0.88 : 1;
        colors.push(c.r * f, c.g * f, c.b * f);
      }
    }
  }
  finish();
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mesh = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.69 }),
  );
  mesh.receiveShadow = true;
  parent.add(mesh);
}

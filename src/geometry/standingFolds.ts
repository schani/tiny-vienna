import * as THREE from 'three';
import { recipesOf } from '../render/recipes';
import { Corners } from './growing';

/** Clip each fold to the same triangles the roofer used, including dormer
 * cutouts. Half-open edge tests keep a fold on a triangle edge unique. */
export function standingFolds(m: THREE.Mesh, across: number) {
  const g = m.geometry, p = g.getAttribute('position'), uv = g.getAttribute('uv');
  const col = g.getAttribute('color'), id = g.getAttribute('aBld');
  const tint = (m.material as THREE.MeshStandardMaterial).color;
  const out = new Corners();
  const a = new THREE.Vector3(), b = a.clone(), normal = a.clone(), side = a.clone();
  const v = [a.clone(), a.clone(), a.clone()];
  const u = [0, 0, 0];
  for (let i = 0; i < (g.index?.count ?? p.count); i += 3) {
    const j = g.index?.getX(i) ?? i;
    for (let k = 0; k < 3; k++) {
      const n = g.index?.getX(i + k) ?? i + k;
      v[k].fromBufferAttribute(p, n);
      u[k] = uv.getX(n) * across;
      if (Math.abs(Math.round(u[k]) - u[k]) < 0.0001) u[k] = Math.round(u[k]);
    }
    const lo = Math.min(...u), hi = Math.max(...u);
    if (Math.ceil(lo) >= hi || hi - lo > 512) continue;
    normal.crossVectors(a.subVectors(v[1], v[0]), b.subVectors(v[2], v[0])).normalize();
    if (normal.y < 0.025) continue;
    const red = tint.r * (col?.getX(j) ?? 1), green = tint.g * (col?.getY(j) ?? 1), blue = tint.b * (col?.getZ(j) ?? 1);
    const building = id?.getX(j) ?? 0;
    for (let x = Math.ceil(lo); x < hi; x++) {
      for (let k = 0; k < 3; k++) {
        const l = (k + 1) % 3;
        if ((u[k] > x) === (u[l] > x)) continue;
        (u[k] > x ? b : a).lerpVectors(v[k], v[l], (x - u[k]) / (u[l] - u[k]));
      }
      if (a.distanceToSquared(b) < 0.000001) continue;
      // Folded standing joint 27 mm high, with its foot let into the pan.
      side.subVectors(b, a).cross(normal).normalize();
      const put = (q: THREE.Vector3, sign: number, top: boolean) => {
        const d = top ? 0 : sign * 0.009, h = top ? 0.027 : -0.002, light = top ? 1.04 : 0.53;
        out.add(q.x + d * side.x + h * normal.x, q.y + d * side.y + h * normal.y, q.z + d * side.z + h * normal.z,
          sign * side.x * 0.95 + normal.x * 0.31, sign * side.y * 0.95 + normal.y * 0.31, sign * side.z * 0.95 + normal.z * 0.31,
          0, 0, red * light, green * light, blue * light, building);
      };
      for (const s of [-1, 1]) {
        const start = s > 0 ? a : b, end = s > 0 ? b : a;
        put(start, s, false); put(end, s, false); put(end, s, true);
        put(start, s, false); put(end, s, true); put(start, s, true);
      }
    }
  }
  if (!out.count) return;
  const folds = new THREE.Mesh(out.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.63, metalness: 0.14 }));
  folds.receiveShadow = true;
  folds.userData.lod = { block: 'folds', over: 0, upTo: 0.009 };
  folds.userData.span = m.userData.span;
  folds.userData.rigid = m.userData.rigid;
  folds.geometry.deleteAttribute('uv');
  return folds;
}

/** Before the terrain lift, while building numbers and roof UVs are available.
 * The page requests this separate piece only in a close view. */
export function foldRoofs(root: THREE.Group) {
  const work: THREE.Mesh[] = [];
  root.traverse(o => {
    if (o instanceof THREE.Mesh && !(o as THREE.InstancedMesh).isInstancedMesh && !Array.isArray(o.material) && !o.userData.lod && o.geometry.hasAttribute('uv')) work.push(o);
  });
  for (const m of work) {
    const mat = m.material as THREE.MeshStandardMaterial;
    const recipe = recipesOf(mat).find(([key, cols, rows]) => key === 'laid' && !cols && !rows);
    if (!recipe || !mat.map) continue;
    const folds = standingFolds(m, mat.map.repeat.x * (recipe[3] === 0.5 ? 8 : 4));
    if (folds && m.parent) {
      // A source mesh is hidden when its coarse twin is shown. Its folds
      // must remain siblings so the detail selector controls them directly.
      if (m.matrixAutoUpdate) m.updateMatrix();
      folds.matrix.copy(m.matrix);
      folds.matrixAutoUpdate = false;
      m.parent.add(folds);
    }
  }
}

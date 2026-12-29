import type * as THREE from 'three';

/** what a draw call costs in triangles */
const CALL = 1200;
const trisOf = (m: THREE.Mesh): number => {
  const g = m.geometry, i = m as THREE.InstancedMesh, { instanceCount } = g as THREE.InstancedBufferGeometry;
  return (Math.min(g.drawRange.count, g.index ? g.index.count : g.getAttribute('position').count) / 3) * (i.isInstancedMesh ? i.count : instanceCount ?? 1);
};
export const costOf = (list: THREE.Mesh[]): number => list.reduce((sum, m) => sum + trisOf(m) + CALL, 0);

/** Portions of about the same size. */
export function cutUp(list: THREE.Mesh[], size = 50000): Array<{ meshes: THREE.Mesh[]; cost: number }> {
  const out: Array<{ meshes: THREE.Mesh[]; cost: number }> = [];
  let now: THREE.Mesh[] = [], cost = 0;
  for (const m of list) {
    now.push(m);
    cost += trisOf(m) + CALL;
    if (cost < size) continue;
    out.push({ meshes: now, cost });
    now = [];
    cost = 0;
  }
  if (now.length) out.push({ meshes: now, cost });
  return out;
}

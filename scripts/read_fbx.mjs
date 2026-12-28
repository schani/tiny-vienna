// Reads a rigged model out of an .fbx: node scripts/read_fbx.mjs in.fbx out.json — corners with their weights, joints as they stand in the bind pose.
import { readFileSync, writeFileSync } from 'node:fs';
const img = () => ({ addEventListener() {}, removeEventListener() {}, set src(v) {}, style: {} });
globalThis.document ??= { createElementNS: img, createElement: img };
globalThis.window ??= globalThis;
const THREE = await import('three');
const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js');
const b = readFileSync(process.argv[2]);
const root = new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), '');
root.updateMatrixWorld(true);
const out = { meshes: [], joints: {}, clips: root.animations.map((a) => [a.name, a.duration, a.tracks.length]) };
root.traverse((o) => { if (o.isBone) { const v = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); out.joints[o.name] = { at: v.toArray(), under: o.parent?.name ?? null, m: o.matrixWorld.toArray() }; } });
root.traverse((o) => {
  if (!o.isMesh) return;
  const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), w = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
  const P = [], N = [];
  for (let i = 0; i < p.count; i++) { P.push(...v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray()); N.push(...v.fromBufferAttribute(n, i).applyMatrix3(w).normalize().toArray()); }
  const mats = Array.isArray(o.material) ? o.material : [o.material];
  out.meshes.push({ name: o.name, skinned: !!o.isSkinnedMesh, P, N, uv: Array.from(g.attributes.uv.array), index: g.index ? Array.from(g.index.array) : null, groups: g.groups, mats: mats.map((m) => m.name),
    si: o.isSkinnedMesh ? Array.from(g.attributes.skinIndex.array) : null, sw: o.isSkinnedMesh ? Array.from(g.attributes.skinWeight.array) : null, bones: o.isSkinnedMesh ? o.skeleton.bones.map((x) => x.name) : null,
    bind: o.isSkinnedMesh ? o.skeleton.boneInverses.map((m) => m.clone().invert().toArray()) : null });
});
writeFileSync(process.argv[3], JSON.stringify(out));
console.log(process.argv[2].split('/').pop(), out.meshes.map((m) => [m.name, m.P.length / 9, m.mats.join('+'), JSON.stringify(m.groups)]).join(' | '), Object.keys(out.joints).length, 'joints', JSON.stringify(out.clips));

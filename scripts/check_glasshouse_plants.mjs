import { PerspectiveCamera, Frustum, Matrix4, Vector3 } from 'three';
import { build } from 'esbuild';
import assert from 'node:assert/strict';
// Count the full set of submitted glasshouse meshes, before view frustum
// rejection, at each known camera. Catch a budget overrun even when an
// occluding wall or the chosen view direction conceals it.
const script = await build({
  entryPoints: ['src/geometry/palmenhaus/plants/index.ts'],
  write: false,
  bundle: true,
  format: 'esm',
  platform: 'node',
});
const {
  build: grow,
  update,
  dispose,
} = await import('data:text/javascript;base64,' + Buffer.from(script.outputFiles[0].contents).toString('base64'));
const shoulder = new Vector3(-41.82, 2.37, -7.01);
let visitor = false;
const g = await grow({
  checkpoint: async () => {},
  shoulder(point) {
    if (!visitor) return false;
    point.copy(shoulder);
    return true;
  },
});
const frustum = new Frustum(),
  camera = new PerspectiveCamera(90, 1, 0.085, 2500);
// Project actual body origins. This catches a missing batch or an
// excursion out of range. Inspect the lab frames for occlusion as well.
const insects = g.getObjectByName('Glasshouse butterflies');
for (const [view, x, y, z, tx, tz] of [
  ['2b', -51.04, 2.47, -6.08, -47.08, -6.31],
  ['5l', -46.83, 2.47, 0.02, -50.83, 0.02],
  ['6f', -50.27, 5.59, -5.92, -54.1826, -5.0884],
]) {
  camera.position.set(x, y, z);
  camera.lookAt(tx, y, tz);
  camera.updateMatrixWorld();
  update(g, 5, 0, x, y, z, true);
  const pixels = [];
  for (let i = 0; i < insects.count; i++) {
    const p = new Vector3().fromArray(insects.instanceMatrix.array, i * 16 + 12);
    if (p.distanceTo(camera.position) > 3) continue;
    p.project(camera);
    if (Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && Math.abs(p.z) < 1)
      pixels.push([Math.round((1 + p.x) * 384), Math.round((1 - p.y) * 384)]);
  }
  console.log(view, 'body centres within 3 m', pixels);
  assert(pixels.length >= 3);
}
// The live nursery link used to look down an empty corridor. Check
// the whole cycle with a standing guest and with the room empty.
camera.position.set(-40.006, 2.58, -6.7);
camera.lookAt(-49, 2.94, -6.53);
camera.fov = 62;
camera.aspect = 11 / 7;
camera.updateProjectionMatrix();
camera.updateMatrixWorld();
let min = Infinity,
  max = 0,
  landed = 0;
for (let t = 0; t < 64; t++) {
  visitor = t >= 32;
  update(g, t, 0, ...camera.position.toArray(), true);
  let count = 0;
  for (let i = 0; i < insects.count; i++) {
    const p = new Vector3().fromArray(insects.instanceMatrix.array, i * 16 + 12);
    if (p.distanceTo(shoulder) < 0.013 && visitor) landed++;
    if (p.distanceTo(camera.position) > 4.6) continue;
    p.project(camera);
    if (Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && Math.abs(p.z) < 1) count++;
  }
  min = Math.min(count, min);
  max = Math.max(count, max);
}
console.log('nursery view over 64 seconds', { min, max, landed });
assert(min >= 5 && landed > 0);
camera.fov = 90;
camera.aspect = 1;
camera.updateProjectionMatrix();
visitor = false;
// The last eight butterflies leave the nursery corridor at dusk.
update(g, 64, 1, ...camera.position.toArray(), true);
const roost = [];
for (let i = insects.count - 8; i < insects.count; i++) {
  const p = new Vector3().fromArray(insects.instanceMatrix.array, i * 16 + 12);
  assert(roost.every((q) => q.distanceTo(p) > 0.09), 'overlapping butterflies at rest');
  roost.push(p);
}
// Near blades use a cloned material. Losing the shader flags there
// turns off transmission and relief just as the visitor approaches.
let pairs = 0;
const blades = new Set();
g.traverse((m) => {
  if (!m.isInstancedMesh || !m.geometry.userData.far) return;
  const far = m.parent.children.find((o) => o.geometry === m.geometry.userData.far);
  assert(far, m.name + ' has no distant mesh');
  assert.deepEqual(m.material.defines, far.material.defines, m.name + ' changes lighting with distance');
  blades.add(m.parent.name + '/' + m.name.replace(/\d+$/, '') + ': ' +
    Object.keys(m.material.defines).filter((f) => f.startsWith('G_')).join(','));
  pairs++;
});
assert(pairs > 0);
console.log(pairs, 'matching near and distant blade materials', [...blades]);

// Check shoot geometry in local space. A triangle spanning two leaf
// bases turns the inside of a shrub into a fan of long, solid sheets.
const inspected = new Set();
g.traverse((m) => {
  if (!['fig', 'upper fig', 'calathea', 'caryota', 'dracaena', 'creeping fig'].includes(m.name) || inspected.has(m.geometry)) return;
  inspected.add(m.geometry);
  const {
    index,
    attributes: { position, uv },
  } = m.geometry;
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i),
      b = index.getX(i + 1),
      c = index.getX(i + 2);
    assert(Math.max(a, b, c) - Math.min(a, b, c) <= 5, m.name + ' spans two leaves');
    assert([a, b, c].every((v) => v < position.count && v < uv.count));
  }
});
assert(inspected.size >= 4);
function count(x, y, z, inside = true, yaw = undefined) {
  if (yaw !== undefined) {
    camera.position.set(x, y, z);
    camera.rotation.set(0, yaw, 0);
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  }
  update(g, 5, 0, x, y, z, inside);
  let triangles = 0,
    draws = 0,
    instances = 0;
  g.traverseVisible((m) => {
    if (!m.isMesh || (yaw !== undefined && !frustum.intersectsObject(m))) return;
    if (['fig', 'calathea', 'caryota', 'dracaena'].includes(m.name)) {
      assert(
        !m.castShadow &&
          (m.name === 'fig' ? m.material.alphaTest === 0.4 : m.material.alphaTest === 0) &&
          m.material.transparent === false,
      );
    }
    triangles += (m.geometry.index.count / 3) * m.count;
    instances += m.count;
    draws++;
  });
  return { triangles, draws, instances };
}
for (const [name, x, y, z] of [
  ['outside', -53, 2, 4],
  ['outside40', -53, 2, 45.09],
  ['outside120', -53, 2, 125.1],
  ['2 bridge', -51.04, 2.47, -6.08],
  ['3 nursery', -42.3, 2.54, -6.8],
  ['4 banana', -37, 2.48, -5.9],
  ['5 glass', -46.83, 2.47, 0.02],
  ['6 crossing', -50.27, 5.59, -5.92],
  ['7 overview', -53, 5.6, -3.85],
  ['lounge', -26.86, 2.47, 1.41],
  ['arcade', -23.55, 2.58, 1.73],
  ['dining', -14.79, 2.42, 1.97],
  ['entrance', -12.65, 5.59, 0.73],
  ['counter', -10.9, 2.45, -3.67],
  ['mezzanine', -3.08, 7.91, -0.96],
]) {
  const result = count(x, y, z, !name.startsWith('outside'));
  console.log(name, result);
  assert(result.triangles <= ({ outside: 60000, outside40: 15000, outside120: 0 }[name] ?? 1000000));
}
// Crossing the café sill should retain both trunks and both crowns.
const pair = new Map();
for (const z of [5.54, 5.091, 5.089, 4.2, 3.1]) {
  const result = count(-16.95, 2.47, z, z < 5.09);
  if (z > 5.09) {
    console.log('doorway', result);
    assert(result.triangles <= 60000);
  }
  const seen = new Set();
  g.traverseVisible((m) => {
    if (!['entrance palm', 'entrance fig', 'entrance twigs', 'arching pinnae'].includes(m.name)) return;
    if (pair.has(m.name)) assert.equal(pair.get(m.name), m.uuid);
    pair.set(m.name, m.uuid);
    seen.add(m.name);
  });
  assert.equal(seen.size, 4);
}
// Sample the four faces of each official tour viewpoint. The ceiling
// below includes the little shadow hulls and even the obscured far beds.
let visible = 0;
for (const [x, y, z] of [
  [-51.04, 2.47, -6.08],
  [-41.85, 2.46, -6.82],
  [-40, 2.47, -6.7],
  [-37, 2.48, -5.9],
  [-46.83, 2.47, 0.02],
  [-50.27, 5.59, -5.92],
  [-55.17, 5.57, -5.4],
]) {
  for (let i = 0; i < 16; i++) visible = Math.max(visible, count(x, y, z, true, (i * Math.PI) / 8).triangles);
}
console.log('Peak in 112 views', visible);
assert(visible <= 691946);
// Test every instance (both inside and outside batches), even if hidden
// at the current viewing position. Section coordinates are the steelwork
// survey used by the exterior model, in metres along Z then Y.
const wing = [
  [2.6, 0.95],
  [2.6, 2.3],
  [2.6, 3.2],
  [2.1639, 4.7913],
  [1.7285, 5.8973],
  [1.1534, 6.9376],
  [0.4483, 7.8946],
  [-0.3749, 8.7521],
  [-1.3023, 9.4956],
  [-2.3183, 10.1126],
  [-3.4056, 10.5928],
  [-4.5461, 10.9279],
  [-6.0461, 10.9279],
  [-9.45, 8.35],
];
const hall = [
  [5.05, 8.2],
  [4.9929, 9.0987],
  [4.8225, 9.983],
  [4.5415, 10.8386],
  [4.1545, 11.6518],
  [3.6676, 12.4094],
  [3.0888, 13.0993],
  [2.4273, 13.7103],
  [1.6938, 14.2328],
  [0.9, 14.6581],
  [0.9, 15.1081],
  [0.5048, 16.1331],
  [-0.575, 16.8835],
  [-2.05, 17.1581],
  [-3.525, 16.8835],
  [-4.6048, 16.1331],
  [-5.0, 15.1081],
  [-5.0, 14.6581],
  [-5.7938, 14.2328],
  [-6.5273, 13.7103],
  [-7.1888, 13.0993],
  [-7.7676, 12.4094],
  [-8.2545, 11.6518],
  [-8.6415, 10.8386],
  [-8.9225, 9.983],
  [-9.0929, 9.0987],
  [-9.15, 8.2],
];
g.traverse((m) => {
  if (!m.isInstancedMesh) return;
  const v = m.geometry.attributes.position,
    matrix = m.instanceMatrix.array;
  for (let j = 0; j < m.count; j++) {
    const k = 16 * j;
    const roof = matrix[k + 12] < -32.8 ? wing : hall;
    for (let i = 0; i < v.count; i++) {
      const a = v.getX(i),
        b = v.getY(i),
        c = v.getZ(i);
      const dot = (o) => a * matrix[k + o] + b * matrix[k + o + 4] + c * matrix[k + o + 8] + matrix[k + o + 12];
      const x = dot(0),
        y = dot(1),
        z = dot(2);
      let height = 0;
      for (let n = 1; n < roof.length; n++) {
        const [u, h] = roof[n - 1],
          [w, t] = roof[n];
        if (u > z && z >= w) {
          height = t + ((h - t) * (z - w)) / (u - w);
          break;
        }
      }
      if (!(y <= height && x >= -69.15 && x <= -1.1)) assert.fail(m.name + ' outside glazing at ' + [x, y, z]);
    }
  }
});
let peak = 0,
  site = [];
for (let x = -69; x <= -2; x++)
  for (let z = -9; z <= 4; z++) {
    const { triangles } = count(x, 2.5, z);
    if (triangles > peak) {
      peak = triangles;
      site = [x, z];
    }
  }
console.log('peak', peak, site);
dispose(g);
assert.equal(g.children.length, 0);
assert(peak <= 1000000);

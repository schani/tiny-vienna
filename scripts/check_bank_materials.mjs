// node scripts/check_bank_materials.mjs
// Build each river/pond worker model. A canvas-only material still looks
// green in the overview, so check the mesh sent to the renderer.
import assert from 'node:assert/strict';
import { Raycaster, Vector3 } from 'three';
import { stop } from 'esbuild';
import { rm } from 'node:fs/promises';
import { openModels } from './walk_models.mjs';
import { groundFiles } from './relief.mjs';

const root = process.cwd();
let tmp;
try {
  const models = await openModels(root, [await groundFiles(root)]);
  tmp = models.tmp;
  const { raw, city } = models;
  const paths = new Set();
  const cell = (x, z) => Math.floor(x / 5) * 10000 + Math.floor(z / 5);
  for (const { kind, pts } of city.data.roads) {
    if (!['path', 'footway', 'steps', 'pedestrian'].includes(kind)) continue;
    for (let i = 1; i < pts.length; i++) {
      const [x, z] = pts[i - 1], [u, v] = pts[i];
      const n = Math.max(1, Math.ceil(Math.hypot(u - x, v - z)));
      for (let k = 0; k <= n; k++) paths.add(cell(x + (u - x) * k / n, z + (v - z) * k / n));
    }
  }
  for (const key of ['stadtpark-teich', 'wienfluss', 'donaukanal']) {
    const { group } = await raw(key);
    if (key === 'wienfluss') {
      // Section through the river-walk camera. Test both faces at the
      // surveyed inner wall lines, including the half-centimetre joint.
      const apron = group.getObjectByName('ground-lining');
      const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
      for (const [x, side] of [[688.94857, -1], [720.39351, 1]]) {
        for (const d of [-0.15, -0.01, 0, 0.005]) {
          ray.ray.origin.set(x + d * side, 50, 318);
          assert(ray.intersectObject(apron, false).length, 'open apron at ' + ray.ray.origin.x);
        }
      }
    }
    for (const [name, flag] of [['grass', 'G_LAWN'], ['soil', 'G_SOIL']]) {
      const meshes = group.getObjectsByProperty('name', 'ground-' + name);
      if (name === 'grass' || key === 'stadtpark-teich') assert(meshes.length, key + ' missing ' + name);
      for (const { material, geometry } of meshes) {
        assert(material.map && flag in material.defines, key + ' unscanned ' + name);
        const { position: p, uv } = geometry.attributes;
        assert(uv && uv.count === p.count && p.count);
        const near = new Set();
        for (let i = 0; i < p.count; i++) {
          const c = cell(p.getX(i), p.getZ(i));
          for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++)
            if (paths.has(c + dx * 10000 + dz)) near.add(c);
        }
        console.log(key, name, p.count / 3, 'triangles,', near.size, '5 m cells in or adjoining path cells');
      }
    }
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await stop();
  if (tmp) await rm(tmp, { recursive: true, force: true });
}
// The street builders also keep a MessageChannel open after the last model.
process.exit(process.exitCode ?? 0);

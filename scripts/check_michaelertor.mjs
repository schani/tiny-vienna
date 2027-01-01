// Exercise the same triangle buffers as the street scene, including the
// outer roof. A ceiling made in isolation can hide a floor through a well.
import { openModels } from './walk_models.mjs';
import { rmSync } from 'node:fs';
import assert from 'node:assert/strict';
globalThis.Path2D ??= class {};
const { load, city, tmp } = await openModels(process.cwd());
try {
  const { buildHofburgPassages, buildMichaelertrakt, ROTUNDA, MICHAELERTOR, REICHSKANZLEI, Raycaster, Vector3, shape } = await load(
    'rotunda',
    `
 export {buildHofburgPassages} from './heroes/hofburgPassages';
 export {buildMichaelertrakt} from './heroes/michaelertrakt';
 export {ROTUNDA,MICHAELERTOR,REICHSKANZLEI} from './heroes/hofburgWays';
 export {shape} from '../render/weld';
 export {Raycaster,Vector3} from 'three';`,
  );
  const hall = buildHofburgPassages(city.data, []),
    exterior = buildMichaelertrakt(-1, []);
  const [x, z] = ROTUNDA.c;
  const az = Math.atan2(MICHAELERTOR.a[0] - x, MICHAELERTOR.a[1] - z);
  const origin = new Vector3(x, 1.9, z),
    ray = new Raycaster();
  let bytes = 0,
    triangles = 0,
    indoor = 0;
  for (const group of [hall, exterior]) group.updateMatrixWorld(true);
  hall.traverse((o) => {
    if (!o.isMesh) return;
    const { attributes: a } = o.geometry;
    triangles += (o.geometry.index?.count ?? a.position.count) / 3;
    for (const attr of Object.values(a)) bytes += attr.array.byteLength;
    if (o.material.defines?.G_CUPOLA === undefined) return;
    indoor++;
    assert(o.material.defines.G_CLEAN !== undefined);
  });
  assert(indoor >= 3);
  // Rays at pier and cornice height should never leave the enclosure.
  for (const height of [4, 10, 13.6]) {
    ray.ray.origin.set(x, height, z);
    const gaps = [];
    for (let i = 0; i < 360; i++) {
      const a = az + (i * Math.PI) / 180;
      if (height < 12 && Math.abs(Math.sin(a - az)) < 0.49) continue;
      ray.ray.direction.set(Math.sin(a), 0, Math.cos(a));
      if (!ray.intersectObject(hall).length) gaps.push(i);
    }
    assert.deepEqual(gaps, [], 'open seams around ' + height + ' m: ' + gaps.join(','));
  }
  // The In der Burg passage is lower than the hall. The junction must
  // close above its barrel vault even from the opposite entrance.
  const back = Math.atan2(REICHSKANZLEI.a[0] - x, REICHSKANZLEI.a[1] - z);
  for (const offset of [-0.11, 0, 0.11]) {
    const c = Math.cos(back + offset),
      s = Math.sin(back + offset);
    for (const y of [9.82, 10.12, 10.55, 11.2]) {
      ray.set(new Vector3(x - 10 * s, 1.98, z - 10 * c), new Vector3(18.46 * s, y - 1.98, 18.46 * c).normalize());
      const hit = ray.intersectObject(hall)[0];
      assert(hit && hit.distance < 22, 'sky gap over the lower passage at ' + y);
    }
  }
  // From across the hall the edge of an apse can hide the gap behind
  // it. Aim along the inner, middle and outer edges of every reveal.
  const joints = [];
  for (let bay = 0; bay < 8; bay++) {
    const a = bay === 4 ? back : az + (bay * Math.PI) / 4;
    const { hw } = bay % 2 ? ROTUNDA.niche : ROTUNDA.arch;
    const frame = (u, h, v) => new Vector3(x + u * Math.cos(a) + v * Math.sin(a), h, z - u * Math.sin(a) + v * Math.cos(a));
    for (const sign of [-1, 1]) {
      const from = frame(sign * (hw + 2.2), 1.98, -4.2);
      for (const y of [1.72, 3.9, 6.6, 8.34])
        for (const offset of [-0.14, -0.08, 0.06]) {
          const target = frame(sign * hw, y, Math.sqrt(ROTUNDA.r ** 2 - hw ** 2) - 0.02 + offset);
          ray.set(from, target.sub(from).normalize());
          if (!ray.intersectObject(hall).some((hit) => hit.distance < 18)) joints.push({ bay, sign, y, offset });
        }
    }
  }
  assert.deepEqual(joints, [], 'daylight through the jambs: ' + JSON.stringify(joints));
  const wells = [];
  for (let i = 0; i < 8; i++) {
    const a = az + (i * Math.PI) / 4;
    let glass = 0;
    // Aim between radial bars on the attic side of each shaft.
    for (let j = 0; j < 8; j++) {
      const phi = ((j + 0.5) * Math.PI) / 4,
        side = 0.46 * Math.cos(phi),
        rad = 0.376 * Math.sin(phi);
      const goal = new Vector3(
        x + (5.84 + rad) * Math.sin(a) + side * Math.cos(a),
        31.17,
        z + (5.84 + rad) * Math.cos(a) - side * Math.sin(a),
      );
      ray.set(origin, goal.sub(origin).normalize());
      const hits = ray.intersectObjects([hall, exterior]);
      const hit = hits.find((h) => h.point.y > 3);
      if (!hit) continue;
      const c = hit.object.geometry.attributes.color;
      const vertex = hit.face.a;
      if (c && c.getZ(vertex) > 2 * c.getX(vertex) && hit.point.y > 28 && hit.object.material.defines?.G_CUPOLA !== undefined) glass++;
      else console.log(i, j, hit.point.toArray(), c?.getX(vertex), c?.getZ(vertex));
    }
    wells.push(glass);
  }
  // Weld the same attributes as the near-detail worker. Do this last,
  // as shape() takes ownership of the original buffers.
  let nearBytes = 0;
  hall.traverse((o) => {
    if (!o.isMesh) return;
    const parts = Object.entries(o.geometry.attributes).map(([name, a]) => ({
      name,
      size: a.itemSize,
      stride: a.itemSize,
      normalized: a.normalized,
      offset: 0,
      array: a.array,
    }));
    const { near } = shape({ id: o.id, index: o.geometry.index?.array ?? null, parts, near: { tile: 128 }, coarse: null });
    for (const a of [...near.arrays, near.index]) nearBytes += a.byteLength;
  });
  console.log({ triangles, bytes, nearBytes, wells });
  assert(
    wells.every((n) => n === 8),
    'a well is closed or missing',
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
process.exit(0);

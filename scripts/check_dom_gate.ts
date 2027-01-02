// node scripts/bake_dom_shape.mjs check_dom_gate.ts
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Matrix4, Mesh, Raycaster, Vector3 } from 'three';
import { cathedralPlace } from '../src/geometry/dom/place';
import { AXIS } from '../src/geometry/heroes/domRoof';

const hall = cathedralPlace(new Matrix4());
const { solids } = JSON.parse(readFileSync(join(process.env.ROOT!, 'public/data/dom/scene.json'), 'utf8'));
const plan = hall.ways(solids);
const { doors } = hall;
assert.equal(2 * hall.gate.out[1], 2.24);
assert.equal(hall.gate.near[1], 20);
// The two fixed grilles leave 2.24 m. Inside the funnel the oak jambs
// are 2.10 m apart, with a 7 cm margin for the frame at each side.
for (const dir of [-1, 1]) {
  for (let i = -19; i <= 19; i++) {
    const z = AXIS + i / 20;
    const from = new Vector3(dir > 0 ? -35 : -28, 1.68, z);
    for (let j = 0; j < 140; j++) {
      const to = new Vector3(from.x + dir * 0.05, from.y, z);
      assert.equal(plan.free(to, from), true, 'blocked at ' + to.toArray());
      from.copy(to);
    }
  }
}
for (const open of [0, 0.5, 1, 0]) {
  doors.set(open);
  doors.group.updateMatrixWorld(true);
  const rays = new Raycaster();
  for (const z of [-0.94, 0, 0.94]) {
    rays.set(new Vector3(-34, 1.68, AXIS + z), new Vector3(1, 0, 0));
    const hits = rays.intersectObject(doors.group, true).filter(h => h.object.visible);
    // While the nave is absent only its dark backing spans the passage.
    assert.equal(hits.length > 0, open === 0);
    assert(hits.every(h => h.object instanceof Mesh && h.object.geometry.type === 'PlaneGeometry'));
  }
}
console.log('West gate: 39 tracks both ways, 2.24 m outer gap, leaves clear through loading and unloading');

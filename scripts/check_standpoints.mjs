// node scripts/check_standpoints.mjs — exercise real tree groups and instance
// packing, with a full shadow selection between two identical street views.
import { buildSync, stop } from 'esbuild';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from 'three';
import { mockCanvas } from './walk_models.mjs';

mockCanvas();
const require = createRequire(import.meta.url);
const bundle = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
 export { buildTrees } from './src/geometry/trees';
 export { Field } from './src/geometry/flora/field';
 export { createDetail } from './src/render/detail';
 export { Horizon } from './src/render/horizon';
 export { buildWalkMap } from './src/geometry/life/walkmap';
 export { michaelerplatzBeds } from './src/geometry/michaelerplatzBeds';
 export { outlines, trunks, bedAt, rimSeat } from './src/geometry/michaelerplatzPlan';
 export { buildFlowerBeds } from './src/geometry/flowerbeds';
 export { streetCone, streetObjects } from './src/render/streetView';
 `,
  },
  platform: 'node',
  bundle: true,
  format: 'cjs',
  define: { 'import.meta.url': JSON.stringify(import.meta.url) },
  external: ['three'],
  write: false,
});
stop();
const mod = { exports: {} };
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(require, mod, mod.exports);
const {
  buildTrees,
  Field,
  createDetail,
  Horizon,
  buildWalkMap,
  michaelerplatzBeds,
  outlines,
  trunks,
  bedAt,
  rimSeat,
  buildFlowerBeds,
  streetCone,
  streetObjects,
} = mod.exports;
const read = (file) => JSON.parse(readFileSync('public/data/' + file + '.json', 'utf8'));
const city = read('innere-stadt'),
  ss = read('streetscape');
const grove = buildTrees(city.trees).group;
function sway(o) {
  if (o instanceof Field) return;
  if (o.isMesh)
    assert(
      [o.material].flat().every((m) => m.defines?.G_FLEX !== undefined || m.defines?.G_FLAG !== undefined),
      'still mesh in grove ' + o.name,
    );
  for (const child of o.children) sway(child);
}
sway(grove);
const bedTrees = city.trees.filter((t) => bedAt(t.x, t.z) >= 0);
assert.equal(bedTrees.length, 9);
assert.equal(ss.benchLines.filter((l) => rimSeat(...l.pts[0])).length, 3);
// Audit other planted containers and closed seating walls against every tree.
const contains = (ring, x, z) =>
  ring.reduce((inRing, [a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    return b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b) ? !inRing : inRing;
  }, false);
const closed = ss.benchLines.map((l) => l.pts).filter((r) => r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1]);
const planted = ss.planters.filter((r) => city.trees.some((t) => contains(r, t.x, t.z)));
for (const t of city.trees) {
  for (const r of closed) if (contains(r, t.x, t.z)) assert(rimSeat(...r[0]), 'unexpected tree inside solid bench loop');
  for (const [x, z] of ss.pots) assert(Math.hypot(x - t.x, z - t.z) > 0.52, 'tree intersects a pot');
}
console.log(
  planted.length,
  'of',
  ss.planters.length,
  'planters contain trees,',
  closed.length,
  'closed seating walls,',
  ss.pots.length,
  'pots.',
);
const group = new T.Group(),
  beds = michaelerplatzBeds(group, () => true);
assert.equal(group.children.filter((m) => m.name === 'Michaelerplatz granite').length, 4);
const emptyTraffic = { walkEdges: [], edges: [], crossings: [], stops: [], zones: [] };
const grid = buildWalkMap(city, emptyTraffic, [], null, null);
// A building footprint covers even the door of the glazed Oper pavilions.
// Check both sides of that threshold and retain every closed side as a wall.
const oper = buildWalkMap(city, emptyTraffic, [], ss, null);
for (const [kind,door,flat] of ss.pavilions) {
  if (kind !== 'glass' || door < 0) continue;
  for (let i=0; i<flat.length; i+=2) {
    const j=(i+2)%flat.length;
    const x=(flat[i]+flat[j])/2, z=(flat[i+1]+flat[j+1])/2;
    if (i!==2*door) assert(!oper.canWalk(x,z), 'walk through glass at '+[x,z]);
    else {
      const a=flat[(j+2)%flat.length]-flat[j], b=flat[(j+3)%flat.length]-flat[j+1];
      for (const t of [-.36,0,.25]) assert(oper.canWalk(x+t*a/Math.hypot(a,b),z+t*b/Math.hypot(a,b)), 'blocked pavilion threshold at '+[x,z,t]);
    }
  }
}
for (const ring of outlines.slice(3)) for (const [x, z] of ring) assert(grid.get(x, z) & 1, 'rim outside walk block');
for (const row of trunks.slice(3)) for (const [x, z] of row) assert(grid.get(x, z) & 1, 'walkable trunk');
for (const [x, z] of JSON.parse(readFileSync('src/geometry/lawnShrubs.json')).plants)
  assert(grid.get(x, z) & 1, 'walkable shrub');
const plants = buildFlowerBeds(beds, new T.Texture());
const all = new T.Group();
for (const m of plants.children.slice()) if (m.isInstancedMesh) all.add(m);
for (const [key, r, h] of [
  ['benches', 1.1, 0.8],
  ['bins', 0.28, 1],
  ['treeGrates', 0.7, 0.04],
]) {
  const rows = ss[key],
    m = new T.InstancedMesh(new T.BoxGeometry(2 * r, h, r).translate(0, h * 0.5, 0), new T.MeshStandardMaterial(), rows.length);
  rows.forEach(([x, z, a], i) => m.setMatrixAt(i, new T.Matrix4().makeRotationY(a || 0).setPosition(x, 0.27, z)));
  m.name = key;
  all.add(m);
}
const spots = all.children.map((m) => {
  const p = new T.Vector3(),
    s = new T.Matrix4();
  return Array.from({ length: m.count }, (_, i) => {
    m.getMatrixAt(i, s);
    return p.setFromMatrixPosition(s).clone();
  });
});
const detail = createDetail([all], 32, null);
const horizon = new Horizon(
  city.buildings,
  () => true,
  () => null,
);
const camera = new T.PerspectiveCamera(62, 1.65, 0.12, 2500);
const cone = streetCone(camera),
  p = new T.Vector3(),
  s = new T.Matrix4();
const key = (p) => [p.x, p.z].map((v) => v.toFixed(3)).join(',');
let checked = 0,
  poses = 0;
const sites = [...trunks.flat(), ...ss.benches.filter((_, i) => i % 55 === 0).map(([x, z]) => [x, z])];
for (const [x, z] of sites)
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6,
      d = [5, 10, 17, 36][j % 4];
    camera.position.set(x + d * Math.sin(a), 2, z + d * Math.cos(a));
    camera.lookAt(x, 0.6, z);
    camera.updateMatrixWorld();
    const X = Math.round(camera.position.x / 6) * 6,
      Z = Math.round(camera.position.z / 6) * 6;
    const behind = horizon.from(X, 2, Z),
      turn = (Math.round((a * 8) / Math.PI) * Math.PI) / 8;
    const ahead = streetObjects(cone, new T.Vector3(X, 2, Z), -Math.sin(turn), -Math.cos(turn));
    const inside = (x, z, r, top) => ahead(x, z, r, top) && (top === undefined || !behind.hides(x - r, z - r, x + r, z + r, top));
    const view = { zoom: 12, sharpness: 60, key: 'street ' + poses++, inside, withTop: true };
    const select = () => {
      detail.select(view);
      return all.children.map(
        (m) =>
          new Set(
            Array.from({ length: m.visible ? m.count : 0 }, (_, i) => {
              m.getMatrixAt(i, s);
              return key(p.setFromMatrixPosition(s));
            }),
          ),
      );
    };
    const before = select();
    detail.select({ zoom: 1, sharpness: 1.2, key: 'cast', shade: true, inside: () => true });
    const after = select();
    for (const [k, list] of spots.entries()) {
      assert.deepEqual(before[k], after[k]);
      for (const q of list) {
        if (q.distanceToSquared(camera.position) > 45 * 45) continue;
        p.copy(q);
        p.y += 0.2;
        p.project(camera);
        if (Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) >= 1 || behind.hides(q.x, q.z, q.x, q.z, q.y + 0.2)) continue;
        assert(before[k].has(key(q)), all.children[k].name + ' disappeared ' + key(q));
        checked++;
      }
    }
  }
console.log(
  'Grove contains only the swaying field. 9 trees, 4 raised rims, 3 duplicate wall lines excluded.',
  poses,
  'poses,',
  checked,
  'in-view instances, none missing after shadow recast.',
);
process.exit(0);

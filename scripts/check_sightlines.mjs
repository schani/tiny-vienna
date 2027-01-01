// node scripts/check_sightlines.mjs
// Use the shipped scans, including every secondary placement. Project the
// unculled vertices first, then check every occupied pixel against the
// street lists and the tiled map. Ignore occlusion here deliberately:
// even a scan behind a wall must survive the camera's broad phase.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from 'three';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';
import { NEAR, closeShape, beyondPlane, cornerReach, streetCone, inRegion } from '../src/render/streetView.ts';

await MeshoptDecoder.ready;
const read = (path) => readFileSync(new URL('../public/data/' + path, import.meta.url));
const far = read('statues.bin'),
  records = JSON.parse(read('statues.json'));
const view = new T.PerspectiveCamera(62, 1, 0.12, 2500);
const map = new T.OrthographicCamera(-45, 45, 30, -30, 0.1, 2000);
const layer = { camera: map, w: 1440, h: 960 };
const clip = new T.Matrix4(),
  p = new T.Vector3();
let copies = 0,
  roofs = 0,
  old = 0,
  tested = 0,
  tiles = 0,
  pixels = 0;
const hits = new Set();
for (const r of records) {
  const l = r.lods[1].n ? r.lods[1] : r.lods[0];
  const bytes = statueBytes(l === r.lods[1] ? far.subarray(l.off) : read('statues/' + r.id + '.bin'), l);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int16Array(bytes, 0, 4 * l.n), 4), 3, 0));
  g.computeBoundingSphere();
  const m = new T.Mesh(g);
  for (const at of [r, ...(r.also ?? [])]) {
    copies++;
    if (at.y > 10) roofs++;
    m.rotation.y = ((180 - at.facing) * Math.PI) / 180;
    m.position
      .fromArray(l.c)
      .multiplyScalar(at.scale ?? 1)
      .applyEuler(m.rotation)
      .add(p.set(at.x, at.y ?? 0.2, at.z));
    m.scale.setScalar(l.s * (at.scale ?? 1));
    m.updateMatrixWorld();
    const { center: c, radius: rad } = g.boundingSphere.clone().applyMatrix4(m.matrixWorld);
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6,
        distance = [18, 65, 116, 121, 128, 141, 148, 164, 190, 42, 9, 133][j];
      const az = a + [0.02, -0.41, 0.56, -0.63][j % 4];
      view.position.set(c.x + distance * Math.sin(a), 1.79, c.z + distance * Math.cos(a));
      view.aspect = [1.6, 2.33, 1.78, 1.12][j % 4];
      view.rotation.set(Math.atan2(c.y - 1.79, distance), az, 0, 'YXZ');
      view.updateProjectionMatrix();
      view.updateMatrixWorld();
      const turn = (Math.round((az * 8) / Math.PI) * Math.PI) / 8;
      const dx = c.x - Math.round(view.position.x / 6) * 6,
        dz = c.z - Math.round(view.position.z / 6) * 6,
        dy = c.y - 1.79;
      const d = Math.hypot(dx, dz);
      const ahead = streetCone(view)(dx, dz, dy, rad, -Math.sin(turn), -Math.cos(turn));
      const near = closeShape(d, rad),
        distant = beyondPlane(d, dy, rad);
      const close = near || (distant && d - rad < cornerReach(view));
      clip.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse).multiply(m.matrixWorld);
      let gap = false;
      hits.clear();
      const pos = g.attributes.position;
      for (let i = 0; i < l.n; i++) {
        p.fromBufferAttribute(pos, i);
        const e = clip.elements,
          depth = p.x * e[3] + p.y * e[7] + p.z * e[11] + e[15];
        p.applyMatrix4(clip);
        if (Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) >= 1) continue;
        if (!ahead || !(depth < NEAR ? close : distant)) assert.fail(r.id + ' missing at ' + [at.x, at.z, j, depth]);
        if (!(depth < NEAR ? near : d + rad > NEAR - 6)) gap = true;
        hits.add(Math.floor(960 * p.x) + 5000 * Math.floor(540 * p.y));
      }
      if (hits.size > 4) {
        tested++;
        pixels += hits.size;
        if (gap) old++;
      }
      map.position.set(c.x + 100 * Math.sin(a), c.y + 70, c.z + 100 * Math.cos(a));
      map.lookAt(c);
      map.updateMatrixWorld();
      clip.multiplyMatrices(map.projectionMatrix, map.matrixWorldInverse).multiply(m.matrixWorld);
      let mask = 0;
      for (let i = 0; i < l.n; i++) {
        p.fromBufferAttribute(pos, i).applyMatrix4(clip);
        if (Math.abs(p.x) < 1 && Math.abs(p.y) < 1) mask |= 1 << ((p.x > 0 ? 1 : 0) + (p.y < 0 ? 2 : 0));
      }
      for (let k = 0; k < 4; k++)
        if (mask & (1 << k)) {
          assert(inRegion(layer, { x: (k % 2) * 720, y: (k >> 1) * 480, w: 720, h: 480 })(m), r.id + ' missing map tile');
          tiles++;
        }
    }
  }
}
console.log(
  records.length,
  'scans,',
  copies,
  'placements,',
  roofs,
  'raised >10m,',
  tested,
  'street views,',
  pixels,
  'occupied samples,',
  tiles,
  'map tiles. Old split missed samples in',
  old,
  'views. New split missed none.',
);
assert(old > 0);

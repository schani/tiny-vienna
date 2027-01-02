// node scripts/check_street_lists.mjs
// Compare the ordered candidates, including every bit of every distance,
// against a new traversal after each step, turn, arrival and eviction.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { buildSync, stop } from 'esbuild';
import * as THREE from 'three';
import { NEAR, beyondPlane, closeShape, coarsePiece, cornerReach, streetFocal } from '../src/render/streetView.ts';

function load(name) {
  // Bundled, because the tiles now read the list of through ways.
  const file = fileURLToPath(new URL('../src/render/' + name + '.ts', import.meta.url));
  const code = buildSync({ entryPoints: [file], bundle: true, write: false, format: 'cjs', external: ['three'], logLevel: 'silent' }).outputFiles[0].text;
  const module = { exports: {} };
  new Function('module', 'exports', 'require', code)(module, module.exports, () => THREE);
  return module.exports;
}

let seed = 142;
const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
function checkTiles(StreetTiles) {
  const tiles = new StreetTiles(130), roots = [], material = new THREE.MeshBasicMaterial();
  const geometry = () => {
    const g = new THREE.BufferGeometry();
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(random(), random(), random()), random() * 40);
    return g;
  };
  for (let i = 0; i < 30; i++) {
    const root = new THREE.Group();
    for (let j = 0; j < 32; j++) {
      const m = j === 3 ? new THREE.InstancedMesh(geometry(), material, 1) : new THREE.Mesh(geometry(), material);
      m.matrixAutoUpdate = false;
      m.matrix.makeScale(1, 2, 1).setPosition(800 * random() - 400, random() * 140, 800 * random() - 400);
      root.add(m);
    }
    root.updateMatrixWorld(true);
    roots.push(root);
    tiles.add(root);
  }
  const ball = new THREE.Sphere();
  for (let frame = 0; frame < 210; frame++) {
    const step = frame % 50 < 10 ? 2 : 6;
    const x = 90 * Math.sin(frame * .04), z = frame % 11 ? frame - 100 : 270;
    const sx = step * Math.round(x / step), sz = step * Math.round(z / step);
    const changed = roots[frame % roots.length];
    changed.children[5].geometry = geometry();
    tiles.changed(changed);
    if (frame % 7 === 2) changed.remove(changed.children.at(-1));
    if (frame % 13 === 0) tiles.drop();
    const actual = [], expected = [], eyeY = 1.7 + 50 * Math.sin(frame * .09);
    for (const which of ['near', 'far']) {
      const list = [], reference = [];
      for (const root of roots) {
        for (const m of root.children) m.visible = random() > .2;
        const tile = tiles.at(root, sx, sz);
        assert.deepEqual(tile.instances.map(m => m.id), root.children.filter(m => m.isInstancedMesh).map(m => m.id));
        for (const { m, cx, cz, y, r, d } of tile.here[which]) {
          if (!m.visible || (which === 'far' && !beyondPlane(d, y - eyeY, r))) continue;
          list.push([m.id, cx, cz, r, d, y - eyeY, +(which === 'far' && !closeShape(d, r) && d - r < 225)]);
        }
        for (const m of root.children) {
          if (m.isInstancedMesh || !m.visible) continue;
          ball.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld);
          const { x: cx, z: cz, y } = ball.center, r = ball.radius, d = Math.hypot(cx - sx, cz - sz);
          if (!(d - r < 14 || d - r < 40 + 105 * r)) continue;
          if (which === 'near' ? d - r >= 136 : Math.hypot(d, y - eyeY) + r <= 124 || (d - r >= 480 && y + r <= 95)) continue;
          reference.push([m.id, cx, cz, r, d, y - eyeY, +(which === 'far' && d - r >= 136 && d - r < 225)]);
        }
      }
      if (which === 'near') for (const a of [list, reference]) a.sort((a, b) => a[4] - b[4]);
      actual.push(list.length, ...list.flat());
      expected.push(reference.length, ...reference.flat());
    }
    const bytes = a => Buffer.from(Float64Array.from(a).buffer);
    assert.ok(bytes(actual).equals(bytes(expected)), 'candidate list changed at frame ' + frame);
    tiles.ahead(x, z, step);
  }
}

function checkHorizon(Horizon) {
  const h = new Horizon([], () => true, () => null), bins = 1024, scale = bins / (2 * Math.PI);
  // Record every directional bin visited. Keep the block shortcut off.
  let first, last, count;
  const place = { x: 0, z: 0, low: [], high: new Proxy({}, { get(_, key) {
    last = +key & 1023;
    if (++count === 1) first = last;
    return Infinity;
  } }) };
  for (let i = 0; i < 30000; i++) {
    const x = i % 9 ? random() * 500 - 250 : 0, z = i % 8 ? random() * 500 - 250 : 0;
    const X = x + (i % 3 ? random() * 50 : 0), Z = z + (i % 5 ? random() * 50 : 0);
    if (Math.hypot(Math.max(x, 0, -X), Math.max(z, 0, -Z)) < 14) continue;
    const mid = Math.atan2((z + Z) / 2, (x + X) / 2) * scale;
    const delta = [0];
    for (const u of [x, X]) for (const v of [z, Z]) {
      let d = Math.atan2(v, u) * scale - mid;
      if (d > 512) d -= bins;
      if (d < -512) d += bins;
      delta.push(d);
    }
    const a = Math.floor(mid + Math.min(...delta)), b = Math.ceil(mid + Math.max(...delta));
    count = 0;
    h.shows(place, x, z, X, Z, 10);
    assert.deepEqual([first, last, count], [a & 1023, b & 1023, b - a + 1]);
  }
}

function checkLevels(StreetTiles) {
  const root = new THREE.Group(), tiles = new StreetTiles(NEAR);
  const box = new THREE.Box3(new THREE.Vector3(-8, 0, -4), new THREE.Vector3(8, 20, 4));
  const camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 1000);
  const corners = Math.ceil(cornerReach(camera));
  for (const radius of [12, 9]) {
    const mesh = new THREE.Mesh();
    mesh.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 8, 0), radius);
    mesh.matrixAutoUpdate = false;
    root.add(mesh);
  }
  tiles.add(root);
  let samples = 0;
  for (const dpr of [1, 2]) for (const error of [0.03, 0.07, 0.16]) {
    const focal = streetFocal(camera, 900 * dpr);
    let coarse = false;
    for (let i = 0; i <= 1040; i++) {
      const z = 160 - Math.abs(i - 520) / 4;
      const eye = { x: 0, z, focal };
      coarse = coarsePiece(box, error, coarse, eye);
      const { near, far } = tiles.at(root, 0, z).here;
      // At a corner the far traversal also supplies the near camera.
      // Different bounding spheres put the two twins across different cuts.
      for (const loaded of [false, true]) {
        const selected = root.children[Number(coarse || !loaded)];
        const close = near.filter(({ m }) => m === selected);
        const beyond = far.filter(({ m, d, y, r }) => m === selected && beyondPlane(d, y - 1.7, r));
        close.push(...beyond.filter(({ d, r }) => !closeShape(d, r) && d - r < corners));
        for (const offset of [-8, 0, 8]) for (const angle of [0, 0.55]) {
          const depth = (z + offset) * Math.cos(angle);
          const drawn = depth <= NEAR ? close : beyond;
          assert.equal(drawn.length, 1, JSON.stringify({ z, offset, depth, loaded, coarse }));
          assert.equal(drawn[0].m, selected);
          samples++;
        }
      }
    }
  }
  console.log(samples, 'street samples, one wall per camera depth');
}

try {
  checkLevels(load('streetTiles').StreetTiles);
  checkTiles(load('streetTiles').StreetTiles);
  checkHorizon(load('horizon').Horizon);
  console.log('210 pairs of bitwise-identical lists and 30000 horizon cases checked.');
} finally {
  await stop();
}

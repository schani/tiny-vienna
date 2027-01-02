// Walk the two real openings, foyer, entire lower circuit and the raised crossing.
// The same forward shoulder probes are used in Walk.go. No renderer is needed.
import { mockCanvas } from './walk_models.mjs';
import { build } from 'esbuild';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
const base = process.argv[2] ?? 'src/geometry/palmenhaus/';
const cafe = existsSync(base + 'brasserie/index.ts');
const plants = existsSync(base + 'plants/index.ts');
const terrace = existsSync(base + 'exterior/index.ts');
const integration = [
  cafe ? "import * as cafe from './brasserie/plan';" : 'const cafe={free:()=>.95};',
  plants ? "import * as beds from './plants';" : 'const beds={free:()=>true};',
  terrace ? "import * as outside from './exterior';" : 'const outside=undefined;',
].join('\n');
const { outputFiles } = await build({
  bundle: true,
  write: false,
  platform: 'node',
  // Building the outer shell also imports the page scheduler. The
  // headless test has no UI queue to keep alive after the assertions.
  plugins: [{
    name: 'headless',
    setup(b) {
      b.onLoad({ filter: /render\/breath\.ts$/ }, () => ({ contents: 'export const due=()=>false, breath=async()=>{}' }));
    },
  }],
  format: 'esm',
  stdin: {
    contents:
      integration +
      `
import * as house from './butterfly'
import {passage} from './passage'
export * from './butterfly/paths'
export const floor=(x,z,y)=>beds.free(x,z) && passage(x,z,y,house,cafe,outside)
export {house}
export { glasshouseEyes } from ${JSON.stringify(resolve("src/geometry/palmenhaus/eyes.ts"))}
export { greenhouse } from ${JSON.stringify(resolve('src/render/greenhouse.ts'))}
export { buildPalmenhaus } from '../heroes/palmenhaus'
export { toWorld, ORIGIN, PALMENHAUS_ID } from ${JSON.stringify(resolve('src/geometry/terrace.ts'))}
export { PerspectiveCamera, Raycaster } from 'three'
`,
    loader: 'ts',
    resolveDir: base,
  },
});
const { buildPalmenhaus, PALMENHAUS_ID, floor, way, halfWidth, house, greenhouse, glasshouseEyes, toWorld, ORIGIN, PerspectiveCamera, Raycaster } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
// A reversed rotation used to put the whole glasshouse outside the
// shader's probe grid. Round-trip the actual coefficients sent to GLSL.
const [, sin, cos] = greenhouse.match(/const vec2 garden = vec2\(([^,]+),([^)]+)\)/).map(Number);
for (const [x, z] of [[-50, -5.92], [-66, 0.6], [-14, 3.92]]) {
  const [a, b] = toWorld([x, z]).map((v, i) => v - ORIGIN[i]);
  assert(Math.hypot(a * cos - b * sin - x, a * sin + b * cos - z) < 1e-5, 'glasshouse light probes rotated away from room');
}
// A fresh lab target has a zero meter. A city target remembers the
// street. Once indoors, neither value may affect the picture.
const main = readFileSync('src/main.ts', 'utf8');
assert(main.includes('glasshouseEyes(pipeline, atmosphere.look.night, palms.inside, indoors.within, indoors.exposure)'));
for (const path of ['bodyMesh', 'citizens']) {
  assert(readFileSync('src/geometry/life/' + path + '.ts', 'utf8').includes('G_GLASSHOUSE'), path + ' lacks vault light');
}
function eyes(...input) {
  let result;
  glasshouseEyes({ setEyes: (...values) => { result = values; } }, ...input);
  return result;
}
for (const n of [0, 0.25, 0.5, 0.75, 1]) {
  const lab = eyes(n);
  const city = eyes(n, 1, 0, 1);
  assert.deepEqual(lab, city);
  assert.equal(city[1], 1);
  assert.equal(city[2], 0);
  // Mirror pipeline.ts: a never-drawn meter is zero and clamps to 0.5.
  const aperture = (input, meter) => 1 + (Math.max(0.5, meter) - 1) * input[2];
  assert.equal(aperture(lab, 0), aperture(city, 2.37));
  assert.equal(aperture(lab, 0), 1);
  const street = eyes(n, 0, 0, 1);
  assert.deepEqual(street, [1 + 0.35 * n, 0, 1 - n]);
  const ratio = city[0] / street[0];
  assert(Math.abs(Math.log2(ratio)) < 1, 'more than one stop at the door');
  for (const t of [.01, .25, .5, .75, .99]) {
    const [exposure, curve, adaptation] = eyes(n, t, 0, 1);
    assert(Math.abs(exposure - (street[0] * (1-t) + city[0] * t)) < 1e-6);
    assert.equal(curve, t);
    assert.equal(adaptation, (1-n) * (1-t));
  }
}
let count = 0;
function walk(points, initial) {
  let h = initial;
  for (let j = 1; j < points.length; j++) {
    const [a, b] = points[j - 1],
      dx = points[j][0] - a,
      dz = points[j][1] - b;
    const n = Math.ceil(Math.hypot(dx, dz) / 0.065),
      dir = Math.atan2(dz, dx);
    for (let i = 1; i <= n; i++) {
      const x = a + (dx * i) / n,
        z = b + (dz * i) / n;
      const next = floor(x, z, h);
      assert(typeof next === 'number' && Math.abs(next - h) < 0.24, `floor ${x},${z} from ${h} to ${next}`);
      for (const t of [-0.8, 0, 0.8]) {
        const f = floor(x + 0.4 * Math.cos(dir + t), z + 0.4 * Math.sin(dir + t), h);
        assert(f !== false, `shoulder at ${x},${z}, yaw ${dir + t}, floor ${h}`);
      }
      h = next;
      count++;
    }
  }
  return h;
}
for (const [points, y] of [
  [
    [
      [-73.3, 3.65],
      [-73.3, -2.1],
      [-69.15, -2.1],
      [-67, -2.5],
      [-65, -3.5],
    ],
    0.14,
  ],
  [way, 0.9],
  [
    [
      [-61.12, -6.9],
      [-61.12, -8.57],
      [-55, -8.57],
      [-55, -3.85],
      [-50, -3.85],
      [-50, -8.57],
      [-43.9, -8.57],
      [-43.9, -7.1],
    ],
    0.9,
  ],
  [
    [
      [-16.95, 8.95],
      [-16.95, 4.32],
    ],
    0.13,
  ],
])
  assert(Math.abs(walk([...points].reverse(), walk(points, y)) - y) < 0.01);
if (cafe) {
  const stairs = [
    [-5.82, -4.75],
    [-5.82, 0.28],
  ];
  assert(Math.abs(walk(stairs, 0.95) - 3.84) < 0.01);
  assert(Math.abs(walk(stairs.reverse(), 3.84) - 0.95) < 0.01);
}
// The two paving courses and their shoulders must fit between the
// plantings. Test the actual edge used by the movement controller.
assert(halfWidth >= 0.6 && halfWidth <= 0.75);
assert.equal(floor(-55, -6.7 + 0.57, 0.9), 0.9);
assert.equal(floor(-55, -6.7 + 0.81, 0.9), false);
assert.equal(floor(-55, -8.57, 0.9), false);
assert.equal(floor(-55, -6.7, 0.9), 0.9);
assert.equal(floor(-55, -6.7, 3.9), 3.9);
for (const [x, z] of [
  [-55, -3.85],
  [-52, -4],
  [-75, -3.35],
  [-72, 1.22],
  [-18.6, 5.02],
])
  assert.equal(floor(x, z, 0.9), false);
globalThis.fetch = async (url) => {
  assert.equal(url, './data/grotto.bin');
  return new Response(readFileSync('public/data/grotto.bin'));
};
const checkpoint = async () => {};
const group = await house.build({ checkpoint });
mockCanvas();
const shell = buildPalmenhaus({ buildings: [{ id: PALMENHAUS_ID }] }, []);
// The interior paint pass used to overwrite the special receiver
// material, leaving the lamps on but their wall completely unlit.
function flagged(root, key) {
  let count = 0;
  root.traverse((m) => { if (m.material?.defines?.[key] !== undefined) count++; });
  return count;
}
assert(flagged(shell, 'G_HOTHOUSE_WALL') > 0);
assert.equal(flagged(group, 'G_HOTHOUSE_LAMP'), 3);
group.updateMatrixWorld(true);
let draws = 0,
  triangles = 0,
  bytes = 0,
  rock = 0;
const sq = (x) => x * x;
const clear = (x, z, a, b, c, d) => {
  const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / (sq(c - a) + sq(d - b))));
  return sq(x - a - t * (c - a)) + sq(z - b - t * (d - b));
};
const buffers = new Set();
let wood = 0,
  heartwood = 0,
  parapet = 0,
  rear = 0,
  boards = 0,
  screws = 0;
const profile = Array.from({ length: 63 }, () => []);
group.traverse((m) => {
  if (!m.isMesh) return;
  draws++;
  const g = m.geometry;
  if (m.isInstancedMesh && ['Schmetterlinghaus edge', 'Schmetterlinghaus wood'].includes(m.name)) {
    const matrix = m.instanceMatrix.array;
    for (let i = 0; i < matrix.length; i += 16) {
      const [x, y, z] = matrix.subarray(i + 12, i + 15);
      if (Math.abs(z + 8.57) > 0.72 || y < 0.86 || Math.abs(x + 52.5) < 3.26) continue;
      const width = Math.hypot(...matrix.subarray(i, i + 3));
      if (Math.abs(width - 0.1555) < 0.0001) boards++;
      if (Math.abs(width - 0.007) < 0.0001) screws++;
    }
  }
  if (m.name === 'Baumbrücke') {
    const { position: p, color, normal } = g.attributes;
    assert(color.normalized && normal.normalized);
    assert.equal(color.offset, 0);
    assert.equal(g.attributes.woodShare.data, color.data);
    assert.equal(g.attributes.woodShare.offset, 3);
    assert.equal(normal.offset, 0);
    for (let j = 0; j < p.count; j++) {
      const x = m.position.x + p.getX(j) * m.scale.x,
        z = m.position.z + p.getZ(j) * m.scale.z;
      const y = m.position.y + p.getY(j) * m.scale.y;
      // Puppenkasten. Sample outside bark in a band with no branches
      // or root flares. The grooves must be present in the mesh itself.
      const u = x + 50,
        v = z + 3.85,
        radius = Math.hypot(u, v);
      if (radius > 1.12 && radius < 1.38 && y > 4.8 && y < 5.2 && v > 0.25) {
        profile[Math.floor(Math.atan2(v, u) * 20)].push(radius);
      }
      if (radius < 1.45 && v < -0.74 && y > 1.4 && y < 3.24 && color.getX(j) > 1.85 * color.getY(j) && color.getY(j) > 1.5 * color.getZ(j) && color.getX(j) > 0.16) heartwood++;
      // A bake shortcut used to slice the upper ledge off at y = 4.25.
      if (x > -53.7 && x < -51.3 && z > -7.65 && z < -6.62 && y > 4.65) parapet++;
      if (z < -9 && y > 5.1 && x > -56 && x < -49) rear++;
      rock++;
      wood += g.attributes.woodShare.getX(j);
      if (y > 1.04 && y < 2.79) assert(clear(x, z, -56.4, -6.69, -48.4, -6.62) > 0.39 ** 2, `arch ${x},${y},${z}`);
      if (y > 3.98 && y < 5.91)
        assert(
          Math.min(clear(x, z, -55, -8.57, -55, -3.85), clear(x, z, -55, -3.85, -50, -3.85), clear(x, z, -50, -3.85, -50, -8.57)) >
            0.38 ** 2,
          `trunk ${x},${y},${z}`,
        );
    }
  }
  g.computeBoundingSphere();
  assert(Number.isFinite(g.boundingSphere.radius));
  triangles += ((g.index?.count ?? g.attributes.position.count) * (m.count ?? 1)) / 3;
  for (const attr of [...Object.values(g.attributes), g.index, m.instanceMatrix, m.instanceColor])
    if (attr && !buffers.has(attr.array)) {
      buffers.add(attr.array);
      bytes += attr.array.byteLength;
    }
});
// 6f, upper left. The two doors once left a triangular fragment
// hanging from the crown over the visitor. Probe both edges and the tip.
const camera = new PerspectiveCamera(90,1,.08,2500);
camera.position.set(-50,5.49,-5.37);
camera.lookAt(-53.9126,5.49,-4.5384);
camera.updateMatrixWorld(true);
const ray = new Raycaster();
const trunks = group.children.filter(m => m.name === 'Baumbrücke');
for (const [x,y] of [[163,60],[207,115],[173,141],[200,53]]) {
  ray.setFromCamera({x:x/384-1,y:1-y/384},camera);
  const hit = ray.intersectObjects(trunks,false)[0];
  assert(!hit || hit.distance>1.5, `hanging crown obstructs 6f at ${x},${y} (${hit?.distance} m)`);
}
// The cutter for the upper walkway must stop short of the back
// cladding. Probe the centre and both edges of each landing.
for (const landing of [-50, -55]) {
  for (const side of [-0.44, 0, 0.44]) {
    camera.position.set(landing + side, 4.6, -8.57);
    camera.lookAt(landing + side, 4.6, -9.45);
    camera.updateMatrixWorld(true);
    ray.setFromCamera({ x: 0, y: 0 }, camera);
    const rockFace = ray.intersectObjects(trunks, false)[0];
    assert(rockFace && rockFace.distance > 0.38 && rockFace.distance < 0.87, 'open rear landing at ' + (landing + side));
  }
}
// Puppenkasten 3f. The hollow bole stands in the garden bed beside
// the nursery, behind the feeding dish and clear of the footpath.
camera.position.set(-43.43, 2.46, -6.75);
camera.lookAt(-41.75, 2.46, -4.91);
camera.updateMatrixWorld(true);
ray.setFromCamera({ x: 0, y: 0 }, camera);
const nursery = ray.intersectObjects(trunks, false)[0];
assert(nursery && nursery.distance > 1.65 && nursery.distance < 2.5, 'missing nursery trunk at 2 m');
// Also check the station beside the water. The vault above the facing
// rail is open all the way to the left edge of the tour's front face.
camera.position.set(-50.27, 5.59, -5.92);
camera.lookAt(-54.1826, 5.59, -5.0884);
camera.updateMatrixWorld(true);
for (let x = 8; x <= 320; x += 24) {
  for (let y = 8; y <= 260; y += 24) {
    ray.setFromCamera({ x: x / 384 - 1, y: 1 - y / 384 }, camera);
    const hit = ray.intersectObjects(trunks, false)[0];
    assert(!hit || hit.distance > 2, `crown in 6f at ${x},${y} (${hit?.distance} m)`);
  }
}
house.dispose(group);
assert(wood > rock * 0.15 && wood < rock * 0.9 && bytes <= 6e6);
const grooves = profile.filter((row) => row.length > 2 && Math.max(...row) - Math.min(...row) > 0.018).length;
console.log({ count, draws, triangles, bytes, rock, cafe, plants, terrace, boards, screws, heartwood, grooves, parapet });
assert(rear > 100, 'missing stone facing along rear wall of 6r');
assert(parapet > 50, 'missing rock return above the upper landing');
assert.equal(boards, 2 * 18 * 2);
assert.equal(screws, boards * 2);
assert(heartwood > 40 && grooves >= 12, 'lost the torn bark or its relief');
assert(triangles <= 419192 && readFileSync('public/data/grotto.bin').length <= 1862425, 'house exceeds the measured budget');

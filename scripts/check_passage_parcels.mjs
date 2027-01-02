// node scripts/check_passage_parcels.mjs
// Use the worker's material registry in the same bundle as the geometry.
// A direct render cannot detect a shader hook that cannot cross to the page.
import { execFileSync } from 'node:child_process';
import './drawn_models.mjs'; // headless canvas for the kit
import { build, stop } from 'esbuild';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { groundFiles } from './relief.mjs';
import assert from 'node:assert/strict';

const rows = JSON.parse(readFileSync('src/geometry/throughWays.json', 'utf8'));
const dir = mkdtempSync(join(tmpdir(), 'passage-parcels-'));
try {
  await build({
    stdin: {
      resolveDir: join(process.cwd(), 'src/geometry'),
      contents: `
        export { barrel, springOf } from './portalSection';
        export { WALKER_LIGHT } from './passageLight';
        export { Part } from './heroes/iconicKit';
        export { Group, Vector3 } from 'three';
        export { ways } from './throughWays';
        export { throughHall } from './throughHalls';
        export { frontMeshes } from './fronts/build';
        export { pack, unpack } from './parcel';
        export { courtIvy } from './orderCourt';
        export { lanePlants, blutEntry } from './blutEntry';
        export { museumFront } from './museumPassage';
      `,
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: join(dir, 'test.mjs'),
    plugins: [
      await groundFiles(process.cwd()),
      {
        name: 'all-passages',
        setup(b) {
          // No edits to the approval ledger, even on failure.
          b.onLoad({ filter: /\/throughWays\.json$/ }, () => ({
            loader: 'json',
            contents: JSON.stringify(rows.map((w) => ({ ...w, approved: true }))),
          }));
        },
      },
    ],
  });
  const M = await import(join(dir, 'test.mjs'));
  assert.equal(M.ways.length, rows.length);
  // Run the actual body fragment hook on a white shirt at street level,
  // in the covered centre of each hall, above it and after sunset.
  if (process.argv.includes('--lighting')) {
    const positions = [];
    for (const { path, finish } of M.ways) {
      if (!['singer', 'orderGate', 'domherren'].includes(finish)) continue;
      const i = Math.floor((path.length - 2) / 2), a = path[i], b = path[i + 1];
      positions.push(`vec2(${((a[0] + b[0]) / 2).toFixed(4)}, ${((a[1] + b[1]) / 2).toFixed(4)})`);
    }
    assert.ok(positions.length);
    const shader = `#version 300 es
precision highp float;
precision highp int;
out vec4 result;
float gCloud(vec2 p) { return 1.; }
void main() {
  const vec2 here[${positions.length}] = vec2[](${positions.join(',')});
  int row = int(gl_FragCoord.y);
  vec2 pos = here[int(gl_FragCoord.x)];
  float gAbove = row == 2 ? 6. : 1.35;
  vec3 gW = vec3(pos.x, gAbove, pos.y + (row == 1 ? 20. : 0.));
  vec4 gSolar = vec4(-.465, row == 3 ? -.1 : .819, .336, 0.);
  vec3 gSunLight = vec3(6.,5.5,4.5), gHorizon = vec3(.304,.428,.675), gZenith = vec3(.05,.166,.456);
  float gSkyPower = 1.;
  mat4 viewMatrix = mat4(1.);
  vec3 normal = vec3(0.,0.,1.), outgoingLight = vec3(.2), gSunPart = vec3(.15);
  vec4 diffuseColor = vec4(.75);
  ${M.WALKER_LIGHT.replace('#include <opaque_fragment>', '')}
  result = vec4(sqrt(outgoingLight), gSunPart.g);
}`;
    const exe = join(dir, 'walker');
    execFileSync('cc', ['scripts/room_probe.c', '-o', exe, '-lEGL', '-lGLESv2']);
    const pixels = execFileSync(exe, [String(positions.length), '4'], {
      input: shader, env: { ...process.env, EGL_PLATFORM: 'surfaceless', LIBGL_ALWAYS_SOFTWARE: '1', LP_NUM_THREADS: '1' },
    });
    for (let i = 0; i < positions.length; i++) {
      const green = row => (pixels[(row * positions.length + i) * 4 + 1] / 255) ** 2;
      console.log(positions[i], 'covered / street', green(0).toFixed(4), green(1).toFixed(4));
      assert.ok(green(0) > .001 && green(0) < .035);
      for (const row of [1,2,3]) assert.ok(Math.abs(green(row) - .2) < .002);
    }
  }

  // A single top edge opposite several collinear vault edges leaks
  // daylight after screen-space rounding. Compare float32 coordinates
  // on both sides of the spring line, including the transverse arches.
  let vaulted = 0, joints = 0;
  function checkSpring(part, way) {
    if (!M.barrel(way) || way.barrier === 'grating') return;
    const spring = M.springOf(way), { pos, light } = part;
    const wall = [], vault = [];
    const key = i => [pos[i], pos[i + 2]].join(',');
    for (let t = 0; t < part.tint.length; t++) {
      const vertices = [9 * t, 9 * t + 3, 9 * t + 6];
      const edge = vertices.filter(i => Math.abs(pos[i + 1] - spring) < 1e-5);
      if (edge.length !== 2) continue;
      const third = vertices.find(i => !edge.includes(i));
      const below = pos[third + 1] < spring;
      // The builder gives wall, dado, barrel and spandrel separate
      // light factors. Ignore unrelated trim crossing the same plane.
      if (!(below ? [.78, .82] : [.68, .75]).some(l => Math.abs(light[t] - l) < 1e-5)) continue;
      (below ? wall : vault).push(edge.map(key).sort().join('/'));
    }
    assert.ok(wall.length, 'no spring line on ' + way.osm);
    assert.deepEqual(vault.sort(), wall.sort(), 'unmatched spring edges on ' + way.osm);
    vaulted++;
    joints += wall.length;
  }
  let materials = 0, meshes = 0;
  // Check before the side openings clip and retriangulate the wall.
  // A twisted quad gives the shared diagonal two different weathering frames.
  const quad = M.Part.prototype.quad, faults = new Map();
  let row, panels = 0;
  const inspected = new Set();
  M.Part.prototype.quad = function (m, a, b, c, d, light) {
    if (/^(dado|slab|plaster|limestone|terrazzo)#/.test(m) && a[1] < .73 && c[1] > .32 && c[1] - a[1] > .04 &&
        Math.abs(a[1] - b[1]) < .03 && Math.abs(c[1] - d[1]) < .03 &&
        Math.hypot(a[0] - b[0], a[2] - b[2]) > .4 &&
        Math.hypot(a[0] - d[0], a[2] - d[2]) < .06) {
      const [ab, ac, ad] = [b, c, d].map(v => new M.Vector3(...v).sub(new M.Vector3(...a)));
      const angle = ab.cross(ac).angleTo(ac.cross(ad)) * 180 / Math.PI;
      panels++;
      inspected.add(row);
      if (angle > .1) {
        const fault = faults.get(row) ?? { count: 0, worst: 0 };
        faults.set(row, { count: fault.count + 1, worst: Math.max(angle, fault.worst) });
      }
    }
    quad.call(this, m, a, b, c, d, light);
  };
  const seen = new Set();
  for (const [i, way] of M.ways.entries()) {
    try {
      row = i;
      const group = new M.Group(), part = M.throughHall(way);
      checkSpring(part, way);
      if (way.finish === 'orderCourt') group.add(...M.courtIvy(part, 0, way));
      if (way.osm === M.blutEntry) group.add(...M.lanePlants(0, way));
      if (way.finish === 'zwettl') assert(M.museumFront(part, 0, 6.99, 5.62));
      const { list, lit } = M.frontMeshes([{ part, index: 0 }]);
      assert(list.length, 'empty passage');
      let innerPane = false;
      group.add(...list);
      group.traverse(({ geometry }) => {
        const shop = geometry?.attributes.aShop;
        if (!shop) return;
        for (let j = 0; j < shop.count; j++) if (shop.getZ(j) < 0) innerPane = true;
      });
      assert.equal(innerPane, way.finish === 'tea', 'incorrect indoor display marker on ' + way.osm);
      const { parcel } = M.pack(group, lit, false);
      meshes += parcel.meshes.length;
      materials += parcel.materials.length;
      // Round-trip the texture-free passage materials that can fail the
      // bake. Unrelated stock textures stay in the worker in this test.
      const lights = parcel.materials.filter((m) => m.recipes.some(([name]) => name === 'teaLight' || name === 'passageLight'));
      if (lights.length) {
        const { materials: restored } = M.unpack({ ...parcel, materials: lights, geometries: [], meshes: [], textures: [] });
        for (const m of restored) {
          assert(m.customProgramCacheKey(), 'lost shader when unpacking');
          const kind = ['DADO', 'TEA_VAULT', 'TEA_STOCK', 'TEA_GLASS', 'PASSAGE_LIGHT'].find(key => key in m.defines);
          seen.add(kind === 'PASSAGE_LIGHT' ? way.finish : kind ?? 'floor');
        }
      }
    } catch (cause) {
      throw new Error('Cannot pack row ' + i + ', OSM ' + way.osm + ' (' + way.houses.join(', ') + ')', { cause });
    }
  }
  console.log(joints, 'matched spring edges across', vaulted, 'vaulted passages');
  console.log(panels, 'wall panels inspected across', inspected.size, 'passages', faults);
  // The freestanding Gonzagagasse grating has no walls.
  assert.deepEqual(rows.filter((w, i) => !inspected.has(i)).map(w => w.barrier), ['grating']);
  assert.equal(faults.size, 0, 'nonplanar wall panels');
  assert.deepEqual([...seen].sort(), ['DADO', 'TEA_GLASS', 'TEA_STOCK', 'TEA_VAULT', 'domherren', 'floor', 'orderGate', 'singer']);
  console.log(rows.length, 'passages,', meshes, 'meshes,', materials, 'packed materials, eight finish variants');
} finally {
  await stop();
  rmSync(dir, { recursive: true, force: true });
}
// As in check_edges, the render modules keep handles after the last draw.
process.stdout.write('', () => process.exit(process.exitCode ?? 0));

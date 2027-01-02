// node scripts/check_station_entrances.mjs — walk-height sight lines after draping.
import { build, stop } from 'esbuild';
import { readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { groundFiles, GROUND, layGround } from './relief.mjs';
import { mockCanvas } from './walk_models.mjs';
import { Vector3, Ray, Matrix4 } from 'three';

const root = process.cwd(),
  outfile = join(tmpdir(), 'station-' + process.pid + '.mjs');
await build({
  stdin: {
    resolveDir: join(root, 'src'),
    contents: `
  ${GROUND}
  export { WALL_LEVEL } from './geometry/facadeSheets';
  export { buildBuildings } from './geometry/buildings';
  export { openRoofs } from './geometry/houseWorks';
  export { painted } from './palette';
  export { setDefaultPieces } from './geometry/fronts/build';
  export { clockClearing } from './geometry/scenes/flowerClock';
  export { FRONTS } from './geometry/fronts';
  export { PIECES } from './geometry/fronts/pieces';
  export { Group, Mesh, MeshStandardMaterial } from 'three';
  export { buildStreets } from './geometry/streets';
  export { buildGround, buildFurniture } from './geometry/ground';
  export { buildStairwells, setStreetscapeData, setStreetscapeSurfaces } from './geometry/streetscape';
  export { createCutaway, tagMesh } from './geometry/cutaway';
  export { concourses } from './geometry/scenes/concourse';
  export { taskFor, shapesOf } from './render/shapes';
  export { shape } from './render/weld';
  export { onGrid } from './render/streetGrid';
  export { stairInk } from './geometry/stairInk';
  export { approach } from './geometry/stairwell';
  export { entranceWalks } from './geometry/entranceWalk';
`,
  },
  bundle: true,
  preserveSymlinks: true,
  format: 'esm',
  platform: 'node',
  outfile,
  logLevel: 'error',
  define: { 'import.meta.env': '{}' },
  plugins: [await groundFiles(root)],
});
await stop();
mockCanvas();
globalThis.Path2D = class {};
// Front geometry also needs finite text metrics when it lays out shop names.
const ctx = new Proxy({
  createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  // readPier uses the canvas dimensions to turn the red channel into
  // corner relief. Supply the wall plane in the absence of a rasterizer.
  getImageData: (x, y, w, h) => ({
    width: w, height: h, data: new Uint8ClampedArray(w * h * 4).fill(Math.round(M.WALL_LEVEL * 255)),
  }),
  measureText: t => ({ width: t.length * 50, actualBoundingBoxLeft: 0, actualBoundingBoxRight: t.length * 50,
    actualBoundingBoxAscent: 70, actualBoundingBoxDescent: 20 }),
}, { get: (o, k) => o[k] ?? (() => ctx) });
globalThis.document.createElement = () => ({ getContext: () => ctx });
globalThis.window = { innerWidth: 1000, innerHeight: 700 };
globalThis.fetch = async (u) => new Response(await readFile(join(root, 'public', u)));
const M = await import(outfile);
await unlink(outfile);
const { footprints, buildings } = await layGround(M, root);
const json = async (n) => JSON.parse(await readFile('public/data/' + n + '.json'));
const [ss, rd, city] = await Promise.all(['streetscape', 'roads-detail', 'innere-stadt'].map(json));
M.setDefaultPieces(M.PIECES);
M.correct(city, rd);
M.setStreetscapeData(ss, rd);
M.setStreetscapeSurfaces(rd, city.parks);
M.settle(ss.off ?? []);
const walks = M.entranceWalks();
const captures = M.concourses(ss, null).group.children.filter((m) => m.isMesh && !m.visible);
// Read the actual building-zero weight used by the renderer. Paving and
// concourse captures have their own shaders, unlike the stair masonry.
const cut = M.createCutaway([], footprints);
const probe = new M.Group();
const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' };
const material = new M.MeshStandardMaterial();
probe.add(new M.Mesh(undefined, material));
cut.adopt(probe);
material.onBeforeCompile(shader);
const bend = shader.uniforms.uSquash.value.image.data[5];
// CPU counterpart of crooked.ts for objects without a building id.
function project(v) {
  if (!bend || v.y <= 0.2) return;
  const { x, y, z } = v,
    low = Math.floor(y / 8) * 8,
    t = (y - low) / 8;
  const a = low > 0 ? 1 - t : 0,
    b = t;
  v.x +=
    bend *
    0.07 *
    (a * Math.sin(z * 0.13 + low * 0.09 + 1.7 * Math.sin(x * 0.05)) +
      b * Math.sin(z * 0.13 + (low + 8) * 0.09 + 1.7 * Math.sin(x * 0.05)));
  v.y +=
    bend *
    (a + b) *
    (0.045 * Math.sin(x * 0.29 + z * 0.21 + 1.6 * Math.sin(z * 0.09 - x * 0.06)) +
      0.012 * Math.sin(x * 0.53 - z * 0.61 + 1.3 * Math.sin(z * 0.17 + x * 0.23)));
  v.z +=
    bend *
    0.07 *
    (a * Math.sin(x * 0.13 - low * 0.08 + 1.6 * Math.sin(z * 0.05)) +
      b * Math.sin(x * 0.13 - (low + 8) * 0.08 + 1.6 * Math.sin(z * 0.05)));
}
console.log('street bend', bend);
const sites = ss.stairwells.map((s, i) => {
  const p = M.approach(s, ss.pavilions),
    walk = walks[i];
  const errors = new Map(),
    triangles = [],
    signs = [];
  const fail = (key, ...detail) => {
    if (!errors.has(key) && process.env.DEBUG) console.log(i, key, ...detail);
    errors.set(key, 1 + (errors.get(key) ?? 0));
  };
  const plane = s.t === 'ubahn' ? captures.shift() : null;
  if (s.t === 'ubahn' && !plane) throw Error('Missing hall plane at ' + s.name);
  return { i, s, p, walk, errors, fail, triangles, signs, plane };
});
const xyz = (x, z, h) => new Vector3(x, M.groundHeight(x, z) + h, z);
async function collect(group, kind, things = false) {
  group.updateMatrixWorld(true);
  const add = (m, g = m.geometry) => {
    // cityLamps removes the light placement markers before packing.
    if (m.name === 'shop-glow') return;
    if (m.material.transparent || m.userData.lod?.over) return;
    // Furniture is welded and packed after drape. Follow the same route
    // for the fine station meshes, including the shader's 1/2048 m grid.
    if (m.userData.entrance && !m.isInstancedMesh && g === m.geometry) {
      const task = M.taskFor(m, 0, 0.55, 'sole');
      task.coarse = null;
      const result = M.shape(task),
        w = result.near;
      if (m.material.isMeshStandardMaterial) M.onGrid(w, result.layout);
      for (const part of M.shapesOf(w, result, false)) add(m, part);
      return;
    }
    const { position: v, aStreetTile: tile } = g.attributes;
    const vertex = (p, j) => {
      const k = index ? index.getX(j) : j;
      p.fromBufferAttribute(v, k);
      if (tile) {
        const t = tile.getX(k);
        p.set(p.x / 2048 + ((t & 63) - 32) * 32, p.y / 2048 + (((t >> 6) & 15) - 4) * 32, p.z / 2048 + ((t >> 10) - 32) * 32);
      }
      p.applyMatrix4(matrix);
      if (bent) project(p);
    };
    const ink = m.geometry.userData.designs && m.userData.entrance;
    if (ink) m.material = M.stairInk(new M.MeshStandardMaterial());
    const bent = m.material.isMeshStandardMaterial && (!m.material.customProgramCacheKey() || m.material.userData.press);
    const name =
      (m.userData.entrance || m.userData.enclosure === 'balustrade' ? 'stairs' : kind) +
      '/' +
      (m.name || m.userData.enclosure || 'mesh');
    const a = new Vector3(),
      b = new Vector3(),
      c = new Vector3();
    const index = g.index;
    const matrix = new Matrix4();
    if (m.isInstancedMesh && !m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    for (let n = 0; n < (m.isInstancedMesh ? m.count : 1); n++) {
      if (m.isInstancedMesh) {
        m.getMatrixAt(n, matrix);
        matrix.premultiply(m.matrixWorld);
        const {
          center: { x, z },
          radius,
        } = m.geometry.boundingSphere.clone().applyMatrix4(matrix);
        if (
          !sites.some(
            ({
              walk: {
                box: [l, t, r, d],
              },
            }) => x + radius > l && x - radius < r && z + radius > t && z - radius < d,
          )
        )
          continue;
      } else matrix.copy(m.matrixWorld);
      const limit = Math.min(index?.count ?? v.count, g.drawRange.start + g.drawRange.count);
      for (let j = g.drawRange.start; j < limit; j += 3) {
        vertex(a, j);
        vertex(b, j + 1);
        vertex(c, j + 2);
        if (!Number.isFinite(a.x + a.y + a.z + b.x + b.y + b.z + c.x + c.y + c.z))
          throw Error('Non-finite vertex in ' + name + ' at ' + j);
        const x0 = Math.min(a.x, b.x, c.x),
          x1 = Math.max(a.x, b.x, c.x),
          z0 = Math.min(a.z, b.z, c.z),
          z1 = Math.max(a.z, b.z, c.z);
        for (const site of sites) {
          const [l, t, r, d] = site.walk.box;
          if (x1 < l || x0 > r || z1 < t || z0 > d) continue;
          const tri = { double: m.material.side === 2, a: a.clone(), b: b.clone(), c: c.clone(), name, x0, x1, z0, z1 };
          if (m.geometry.userData.designs && m.userData.entrance?.[0] === site.s.x) site.signs.push(tri);
          else site.triangles.push(tri);
        }
      }
    }
  };
  if (kind === 'house') M.raiseBuildings(group, 'house', add);
  else await M.drape(group, add, things);
  group.traverse((m) => {
    if (m.isMesh && (m.userData.level || m.isInstancedMesh)) add(m);
  });
  console.log(kind, 'collected');
}
if (process.env.STAIRS_ONLY) {
  const group = new M.Group();
  M.buildStairwells(group, ss, new M.MeshStandardMaterial());
  await collect(group, 'stairs', true);
} else {
  const clearings = (await json('statues')).filter(r => r.clear).map(({x,z,clear}) => ({x,z,r:clear}));
  clearings.push(M.clockClearing);
  const furniture = await M.buildFurniture(city, (x, z) => footprints.at(x, z).some((i) => buildings[i].h >= 1), clearings);
  await collect(furniture.group, 'furniture', true);
  const bin = await readFile('public/data/roofs.bin');
  const roofs = M.openRoofs(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength), await json('ridges'));
  const { records } = M.recordsOf(city, rd.context, await json('context-meta'), roofs);
  const replaced = new Set(Object.values(JSON.parse(await readFile('src/geometry/replaced.json'))).flat());
  const skip = (b) => {
    if (replaced.has(b.id)) return true;
    const x = b.outer.map((v) => v[0]),
      z = b.outer.map((v) => v[1]);
    const x0 = Math.min(...x) - 1,
      x1 = Math.max(...x) + 1,
      z0 = Math.min(...z) - 1,
      z1 = Math.max(...z) + 1;
    return !sites.some(
      ({
        walk: {
          box: [l, t, r, d],
        },
      }) => x1 > l && x0 < r && z1 > t && z0 < d,
    );
  };
  const houses = M.buildBuildings(records, skip, await json('shops'), roofs, M.painted(await json('facades')), {
    fronts: M.FRONTS,
    pieces: M.PIECES,
    brought: new Set(),
  });
  const own = new Set(records.flatMap((r, i) => skip(r) ? [] : [i]));
  houses.group.updateMatrixWorld(true);
  houses.group.traverse(m => {
    if (m.isMesh) M.tagMesh(m, (x,z) => footprints.nearest(x,z,6,own));
  });
  await collect(houses.group, 'house');
  await collect(await M.buildGround(city, rd), 'base');
  const tiles = new Set();
  for (const {
    walk: {
      box: [l, t, r, d],
    },
  } of sites)
    for (let x = Math.floor(l / 512) * 512; x <= r; x += 512)
      for (let z = Math.floor(t / 512) * 512; z <= d; z += 512) tiles.add([x, z, x + 512, z + 512].join());
  for (const tile of tiles) await collect(await M.buildStreets(rd, city, tile.split(',').map(Number), true), 'street');
}
let rays = 0;
for (const { i, p, s, walk, triangles, signs, fail, errors, plane } of sites) {
  const { last, top, bottom, end, lanes } = p,
    G = s.level,
    floor = G - bottom;
  const ray = new Ray(),
    hit = new Vector3();
  // Put each face in the metre columns it touches. A ray over one
  // tread should not re-test every rail and lamp in the station.
  const bins = new Map(),
    key = (x, z) => x * 8192 + z;
  for (const face of triangles) {
    for (let x = Math.floor(face.x0); x <= face.x1; x++)
      for (let z = Math.floor(face.z0); z <= face.z1; z++) {
        const k = key(x, z);
        if (!bins.has(k)) bins.set(k, []);
        bins.get(k).push(face);
      }
  }
  function cast(from, to, filter = () => true) {
    rays++;
    ray.origin.copy(from);
    ray.direction.subVectors(to, from).normalize();
    const l = Math.min(from.x, to.x),
      r = Math.max(from.x, to.x),
      t = Math.min(from.z, to.z),
      d = Math.max(from.z, to.z);
    let dist = from.distanceTo(to),
      first;
    for (let x = Math.floor(l); x <= r; x++)
      for (let z = Math.floor(t); z <= d; z++)
        for (const tri of bins.get(key(x, z)) ?? []) {
          if (tri.seen === rays) continue;
          tri.seen = rays;
          if (tri.x1 < l || tri.x0 > r || tri.z1 < t || tri.z0 > d || !filter(tri)) continue;
          if (ray.intersectTriangle(tri.a, tri.b, tri.c, !tri.double, hit) && hit.distanceTo(from) < dist) {
            dist = hit.distanceTo(from);
            first = { name: tri.name, point: hit.clone(), tri };
          }
        }
    return first;
  }
  const ground = (t) => t.name.startsWith('street/') || t.name.startsWith('base/');
  for (const f of p.flights)
    for (let j = 0; j < f.steps; j++) {
      const a = ((j + 0.5) * f.length) / f.steps;
      const covered = f !== top && a >= p.coveredFrom;
      for (const lane of f === top ? lanes : [{ mid: 0, width: f.width }])
        for (const q of [-0.4, 0, 0.4]) {
          const pt = f.point(a, lane.mid + lane.width * q);
          const y = walk.level(...pt, M.groundHeight(...pt) + G - f.start)?.y;
          if (y === undefined) {
            fail('missing walk', j, pt);
            continue;
          }
          if (!lane.moving) {
            const tread = cast(new Vector3(pt[0], y + 0.08, pt[1]), new Vector3(pt[0], y - 0.1, pt[1]), (t) =>
              t.name.startsWith('stairs/'),
            );
            if (!tread || Math.abs(tread.point.y - y) > 0.01) fail('walking height', j, pt, q, y, tread?.point);
          }
          const body = cast(new Vector3(pt[0], y + 1.9, pt[1]), new Vector3(pt[0], y + 0.03, pt[1]),
            t => t.name.startsWith('furniture/') || t.name.startsWith('house/'));
          if (body) fail('headroom ' + body.name, j, body);
          if (covered) continue;
          const h = cast(xyz(...pt, G + 0.5), new Vector3(pt[0], y + 0.03, pt[1]), ground);
          if (h) fail('step ' + h.name, j, h);
        }
    }
  for (const lane of lanes)
    for (let j = 0; j < 12; j++)
      for (const q of [-0.4, 0, 0.4]) {
        const pt = top.point(-0.7 + ((j + 0.5) * 0.64) / 12, lane.mid + (lane.width - 0.17) * q);

        if (s.t !== 'ubahn' || s.name === 'Minoritenplatz') continue;
        const own = cast(xyz(...pt, G + 0.3), xyz(...pt, G - 0.2), (t) => !ground(t));
        const road = cast(xyz(...pt, G + 0.5), xyz(...pt, G - 0.35), ground);
        if (!own || (road && road.point.y > own.point.y - 0.0005)) fail('threshold ' + road?.name, own?.point, road?.point);
        if (own && Math.abs(own.point.y - xyz(...pt, G).y) > 0.015 && !lane.moving) fail('strip level', own);
      }
  // Check the join across the head, including each edge of every lane.
  for (const lane of lanes)
    for (const q of [-0.45, -0.2, 0, 0.2, 0.45]) {
      const pt = top.point(-0.025, lane.mid + lane.width * q);
      if (!cast(xyz(...pt, G + 0.12), xyz(...pt, G - 0.08))) fail('open lip', pt);
    }
  const eye = xyz(...last.point(last.length + 0.2), floor + 1.68);
  const eyes = [...lanes.map((l) => xyz(...top.point(-0.2, l.mid), G + 1.68))];
  const street = new Set(eyes);
  for (const lane of lanes) {
    const pt = top.point(top.length * .55, lane.mid);
    const y = walk.level(...pt, M.groundHeight(...pt) + G)?.y;
    if (y !== undefined) eyes.push(new Vector3(pt[0], y + 1.68, pt[1]));
  }
  if (top !== last) eyes.push(xyz(...last.point(-0.1), G - top.drop + 1.68));
  eyes.push(eye);
  const inside = (t) => t.name.startsWith('stairs/');
  // Cast even from the street, but a sightline round a corner or over
  // the lintel passes through the roof by design. Check headroom on
  // those flights independently of the rays down the passage.
  const height = Math.min(2.72, bottom - 0.25);
  function sight(from, target, kind, required = false) {
    const h = cast(from, target);
    if (!h) return;
    if (!required) {
      if (inside(h)) return;
      const [a] = last.local(from.x, from.z), [b] = last.local(target.x, target.z);
      if (top.r !== last.r && from !== eye && (street.has(from) || top.local(from.x, from.z)[0] < top.length)) return;
      if (top !== last && a < p.coveredFrom && b > p.coveredFrom) {
        const v = from.clone().lerp(target, (p.coveredFrom - a) / (b - a));
        if (v.y >= M.groundHeight(v.x,v.z) + G - .265) return;
      }
      const lintel = last.length + (top === last ? .8 : 0);
      if (a < lintel && b > lintel) {
        const v = from.clone().lerp(target, (lintel - a) / (b - a));
        if (v.y >= M.groundHeight(v.x,v.z) + floor + height) return;
      }
    }
    fail(kind + ' ' + h.name, target, h, from, M.groundHeight(h.point.x,h.point.z) + G);
  }
  if (s.t === 'ubahn' && !signs.length) fail('missing ink');
  for (const tri of signs) {
    const normal = tri.b.clone().sub(tri.a).cross(tri.c.clone().sub(tri.a)).normalize();
    if (!normal.lengthSq()) continue;
    // Sample across each triangle, including the ends of the printed line.
    const across = Math.max(tri.a.distanceTo(tri.b), tri.b.distanceTo(tri.c), tri.a.distanceTo(tri.c));
    const n = Math.max(2, Math.ceil(across / 0.075));
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      const target = tri.a.clone().lerp(tri.b, t).lerp(tri.c, 0.12);
      const back = cast(target.clone().addScaledVector(normal, 0.06), target.clone().addScaledVector(normal, -0.06));
      if (back && back.point.clone().sub(target).dot(normal) > -0.01)
        fail('sign clearance', target, back.point.clone().sub(target).dot(normal));
      const [a] = last.local(target.x, target.z);
      const axial = normal.x * Math.sin(last.r) + normal.z * Math.cos(last.r) < -0.85;
      for (const from of eyes) {
        if (normal.dot(from.clone().sub(target)) <= 0) continue;
        sight(from, target, 'sign', axial && a > end - 0.6 && from === eye);
      }
      // For side-facing displays use a perpendicular line from the aisle.
      const face = target.clone().addScaledVector(normal, 0.28);
      sight(face, target, 'ink', true);
    }
  }
  for (const q of [-0.31, -0.14, 0.14, 0.31])
    for (const y of [0.5, 1.45, height - 0.64]) {
      const target = plane
        ? new Vector3(-q * (last.width - 0.27), y, 0).applyQuaternion(plane.quaternion).add(plane.position)
        : xyz(...last.point(end - 0.2, q * (last.width - 0.27)), floor + y);
      for (const from of eyes) sight(from, target, 'door', from === eye && s.t === 'ubahn');
      if (s.t === 'ubahn') {
        const back = cast(target, xyz(...last.point(end + 0.1, q * (last.width - 0.27)), floor + y));
        if (!back || back.point.distanceTo(target) < 0.01) fail('hall clearance', target, back?.point);
      }
    }
  console.log(i, s.name, G, signs.length, triangles.length, JSON.stringify(Object.fromEntries(errors)));
}
console.log(rays, 'rays');
process.exit(sites.some((t) => t.errors.size) ? 1 : 0);

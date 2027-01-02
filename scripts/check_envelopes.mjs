// Cast from eye height at exterior walls. One row per suspect façade sample.
// node scripts/check_envelopes.mjs palmenhaus neueBurg khm ... | houses [start count]
// --feet before the names instead samples cross sections of low ledges and sills.
// A footprint is a hint, not a survey of the façade. Review the misses, especially
// porticoes, open courtyards, neighbouring wings and setbacks over two metres.
import { build } from 'esbuild';
import { readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Group, Matrix4, Ray, Vector3 } from 'three';
import { relief } from './relief.mjs';
import { openModels } from './walk_models.mjs';

const root = process.cwd(), { raw, city } = await openModels(root);
const keys = process.argv.slice(2);
const feet = keys[0] === '--feet' ? (keys.shift(), await relief(root)) : null;
const houseMode = keys[0] === 'houses';
globalThis.Path2D ??= function () { return document.createElement('path'); };
const bundle = join(tmpdir(), 'envelopes-' + process.pid + '.mjs');
await build({ stdin: { resolveDir: join(root, 'src/geometry'), contents: `
  ${keys.includes('stephansdom') ? "export { buildStephansdom } from './stephansdom';" : ''}
  export * from './footprints'; export * from './openings'; export * from './corrections';
  export * from './heroes/palmenhaus'; export * from './terrace';
  ${houseMode ? "export { buildBuildings } from './buildings'; export { openRoofs, recordsOf } from './houseWorks'; export { roofKeys } from './roofModel'; export { STREETS } from './fronts/streets'; export { BASE_PIECES } from './fronts/basePieces';" : ''}
` }, bundle: true, platform: 'node', format: 'esm', outfile: bundle, logLevel: 'error' });
globalThis.window ??= { innerWidth: 1000, innerHeight: 800 };
const M = await import(bundle);
await rm(bundle);
const json = async (path) => JSON.parse(await readFile(path, 'utf8'));
const walks = await json('src/geometry/heroes/walks.json');
M.correct(city.data, city.roads);
let buildings = city.all, index = M.indexFootprints(buildings);
const point = (a, b, t) => a.map((v, j) => v + (b[j] - v) * t);
const inRing = (ring, x, z) => {
  let yes = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j];
    if ((b > z) !== (d > z) && x < a + (c - a) * (z - b) / (d - b)) yes = !yes;
  }
  return yes;
};
// Distance inside the footprint to its next boundary, including courtyard walls.
function depth(b, x, z, dx, dz) {
  let distance = Infinity;
  for (const ring of [b.outer, ...b.holes]) ring.forEach(([u, v], i) => {
    const [p, q] = ring[(i + 1) % ring.length], det = dx * (q - v) - dz * (p - u);
    if (Math.abs(det) < 1e-8) return;
    const t = ((u - x) * (q - v) - (v - z) * (p - u)) / det;
    const f = ((u - x) * dz - (v - z) * dx) / det;
    if (t > 0.001 && f >= 0 && f <= 1) distance = Math.min(distance, t);
  });
  return Number.isFinite(distance) ? distance + 0.25 : 0;
}
function probes(records, key) {
  const rays = [];
  for (const b of records) {
    if (b.minH > 0.4 || b.h < 3) continue;
    const holes = M.holesOf(b.id) ?? [];
    b.outer.forEach((a, i) => {
      const q = b.outer[(i + 1) % b.outer.length], len = Math.hypot(a[0] - q[0], a[1] - q[1]);
      if (len < 1) return;
      const n = Math.ceil(len / 2);
      for (let j = 0; j < n; j++) {
        const [x, z] = point(a, q, (j + 0.5) / n);
        for (const s of [-1, 1]) {
          const dx = s * (q[1] - a[1]) / len, dz = s * (a[0] - q[0]) / len;
          if (index.at(x + 3 * dx, z + 3 * dz).length || !inRing(b.outer, x - dx, z - dz)) continue;
          if (walks[key]?.open?.some((o) => inRing(o, x - dx, z - dz))) continue;
          if (feet) {
            const profile = [];
            // Upright pillars are not treads. Look for a top within reach and,
            // from pavement level, the underside of a slab without a riser.
            for (let k = 0; k < 12; k++) {
              const d = 2.28 - k * 0.2, X = x + d * dx, Z = z + d * dz;
              const y = feet.ground(X, Z) + 0.2 - feet.base(b.id);
              const at = [X, y, Z];
              profile.push({ at });
              rays.push([b.id, [X, y + 1.6, Z], at, 0.24, 0, profile, k]);
              rays.push([b.id, [X, y + 0.012, Z], at, 1.6, 0, profile, k, true]);
            }
            continue;
          }
          for (const h of [0.47, 1.85, 3.4, 5.9, 8.6]) {
            if (h >= b.h - 1 || holes.some((o) => M.inHole(o, x, z, h, 0.5))) continue;
            rays.push([b.id, [x + dx * 3, 1.85, z + dz * 3], [x, h, z], 2, h === 1.85 ? depth(b, x, z, -dx, -dz) : 0]);
          }
        }
      }
    });
  }
  return rays;
}
// Extra oblique rays: the recessed returns disappear in a square-on view.
function glasshouse() {
  const rays = [], world = (x, y, z) => {
    const [u, v] = M.toWorld([x, z]);
    return [u, M.RAISE + 0.2 + y, v];
  };
  for (const side of [1, -1]) {
    const x = side > 0 ? -66.6 : 32.7;
    for (let j = 0; j < 18; j++) for (let i = 0; i < 8; i++) {
      const y = 4.85 + j * 0.1, z = 1.1 + i * 0.12;
      if (z > Math.sqrt(9.15 ** 2 - (y - 2) ** 2) - 6.6) continue;
      rays.push(['return', world(x - side * 2.3, 1.8, 7.1), world(x, y, z), 0.07]);
    }
  }
  // Photo 035. The entrance glass can hide a gap behind the pavilion.
  // Resume the same sight lines just inside the last room, beyond the bars.
  for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) {
    const eye = world(32.53, 2.06, 8.54), end = world(35.35, 1.14 + j * 0.82, -6.35 - i * 0.26);
    rays.push(['inner-return', point(eye, end, 0.94), end, 0.018]);
  }
  // Keep testing the reveals and lintels. A ray entering a public door
  // must cross the actual opening in the recessed plane of the glass.
  const doors = [[-73.3, 1.43, 0.14, 3.49, 0.87], [-16.95, 5.09, 0.95, 3.04, 1.41]];
  for (const [x, z, lo, hi, half] of doors)
    for (const dx of [-half + 0.13, 0, half - 0.13])
      for (const y of [lo + 0.1, lo + 1.2, hi - 0.05])
        rays.push(['clearance', world(x + dx, y, z + 1.6), world(x + dx, y, z - 0.4), 0]);
  for (const z of [-3.3, -2.1, -0.9])
    for (const y of [1, 2, 3.4])
      rays.push(['clearance', world(-69.6, y, z), world(-68.9, y, z), 0]);
  for (let x = -76.8; x < 70; x += 0.21) {
    const d = Math.abs(x + 16.95);
    const z = d < 15.85 ? 5.05 : d < 49.65 ? 2.6 : d < 52.3 ? 1 : x > 43.65 ? 0.3 : 2.05;
    for (let k = 0; k < 66; k++) {
      const y = 0.31 + 0.115 * k;
      const face = d >= 15.85 && d < 52.3 && y > 3.2 ? Math.min(z, Math.sqrt(9.15 ** 2 - (y - 2) ** 2) - 6.55) : z;
      const start = z + (y > 5.5 ? 10 : 2.15);
      if (doors.some(([cx, plane, lo, hi, half]) => {
        const at = 1.8 + (y - 1.8) * (start - plane) / (start - face);
        return Math.abs(x - cx) < half && at > lo && at < hi;
      })) continue;
      rays.push(['front', world(x, 1.8, start), world(x, y, face), 0.85]);
    }
  }
  return rays;
}

// Bin sight lines, then stream mesh triangles through the bins. No BVH or copies of the models.
function check(key, group, probes) {
  const bins = new Map(), bucket = (x, z) => x * 65536 + z;
  let rays = probes.map(([id, from, to, tolerance, exit = 0, profile, k, up]) => {
    const at = new Vector3(...to), origin = new Vector3(...from), dir = at.clone().sub(origin);
    if (up) dir.negate();
    const ray = new Ray(origin, dir.normalize()), length = at.distanceTo(origin) + (exit || tolerance) / (Math.hypot(dir.x, dir.z) || 1);
    const end = ray.at(length, new Vector3()), sample = { id, ray, at, length, exit, profile, k, up, hit: Infinity, back: false, front: Infinity, seen: -1 };
    // Only bin the part of a long diagonal inside each one-metre column.
    for (let i = Math.floor(Math.min(origin.x, end.x)); i <= Math.floor(Math.max(origin.x, end.x)); i++) {
      const zAt = (x) => origin.z + dir.z * Math.max(0, Math.min(length, (x - origin.x) / dir.x));
      const z0 = dir.x ? zAt(i) : origin.z, z1 = dir.x ? zAt(i + 1) : end.z;
      for (let j = Math.floor(Math.min(z0, z1)); j <= Math.floor(Math.max(z0, z1)); j++) {
        const k = bucket(i, j);
        if (!bins.has(k)) bins.set(k, []);
        bins.get(k).push(sample);
      }
    }
    return sample;
  });
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), hit = new Vector3(), matrix = new Matrix4();
  let seq = 0;
  group.updateMatrixWorld(true);
  group.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.visible) return;
    const { index, attributes: { position: p } } = mesh.geometry;
    const get = (v, i) => v.fromBufferAttribute(p, index ? index.getX(i) : i).applyMatrix4(matrix);
    for (let k = 0; k < (mesh.isInstancedMesh ? mesh.count : 1); k++) {
      if (mesh.isInstancedMesh) { mesh.getMatrixAt(k, matrix); matrix.premultiply(mesh.matrixWorld); }
      else matrix.copy(mesh.matrixWorld);
      for (let i = 0; i + 2 < (index ?? p).count; i += 3) {
        get(a, i); get(b, i + 1); get(c, i + 2);
        const lo = Math.min(a.y, b.y, c.y), hi = Math.max(a.y, b.y, c.y);
        if (lo > 15 || hi < 0) continue;
        seq++;
        for (let u = Math.floor(Math.min(a.x, b.x, c.x)); u <= Math.max(a.x, b.x, c.x); u++)
          for (let v = Math.floor(Math.min(a.z, b.z, c.z)); v <= Math.max(a.z, b.z, c.z); v++) {
            const list = bins.get(bucket(u, v));
            if (!list) continue;
            for (const r of list) {
              if (r.seen === seq) continue;
              r.seen = seq;
              const { ray, length } = r, top = ray.origin.y + ray.direction.y * length;
              if (hi < Math.min(ray.origin.y, top) || lo > Math.max(ray.origin.y, top)) continue;
              if (!ray.intersectTriangle(a, b, c, false, hit)) continue;
              const d = hit.distanceTo(ray.origin);
              if (d > length || d >= r.front) continue;
              const back = !mesh.material.side && !ray.intersectTriangle(a, b, c, true, hit);
              if (!back) r.front = d;
              if (d < r.hit) { r.hit = d; r.back = back; }
            }
          }
      }
    }
  });
  if (feet) {
    let profiles = 0, flagged = 0;
    for (const r of rays) {
      const { profile, k, up } = r;
      profile[k][up ? 'under' : 'top'] = up ? r.hit + 0.012 : 1.6 - r.hit;
      if (!up || k !== profile.length - 1) continue;
      profiles++;
      let prev = 0;
      for (const { at, top, under } of profile) {
        const delta = top - prev;
        const kind = under > 0.03 && under < top - 0.01 ? 'floating' :
          top < -0.03 && top > -0.24 ? 'buried' :
          delta > 0.202 ? 'high' : delta > 0.025 && delta < 0.078 ? 'short' : '';
        if (kind) {
          console.log(key, r.id, kind, ...at.map((q) => q.toFixed(2)), Math.round(delta * 100), 'cm');
          flagged++;
          break;
        }
        prev = Math.max(0, top);
      }
    }
    console.error(key, profiles, 'profiles', flagged, 'suspects');
    return;
  }
  const paths = rays.filter((r) => r.id === 'clearance');
  if (paths.length) {
    for (const r of paths) if (isFinite(r.hit)) {
      console.log(key, 'blocked', ...r.at.toArray().map((x) => x.toFixed(2)));
      process.exitCode = 1;
    }
    console.error(key, paths.length, 'door probes', paths.filter((r) => isFinite(r.hit)).length, 'blocked');
    rays = rays.filter((r) => r.id !== 'clearance');
  }
  if (rays.some((r) => r.id === 'inner-return' && !isFinite(r.front))) process.exitCode = 1;
  for (const r of rays) if (!isFinite(r.hit) || r.back)
    console.log(key, r.id, r.back ? isFinite(r.front) ? 'backed' : 'back' : r.exit ? 'through' : 'miss', ...r.at.toArray().map((x) => x.toFixed(2)));
  console.error(key, rays.length, 'rays', rays.filter((r) => !isFinite(r.hit)).length, 'miss', rays.filter((r) => r.back && !isFinite(r.front)).length, 'back', rays.filter((r) => r.back && isFinite(r.front)).length, 'backed', rays.filter((r) => r.exit && !isFinite(r.hit)).length, 'through');
}
if (houseMode) {
  const skip = new Set(Object.values(await json('src/geometry/replaced.json')).flat());
  for (const f of await readdir('src/geometry/landmarks')) if (f.endsWith('.json')) {
    for (const id of (await json('src/geometry/landmarks/' + f)).replaces ?? []) skip.add(id);
  }
  const streets = Object.values(M.STREETS), fronts = new Map(), shared = new Map(), pieces = { ...M.BASE_PIECES };
  for (const s of streets) {
    Object.assign(pieces, s.pieces);
    // A single hand-drawn frontage can wrap a corner across several
    // records. Only one of them carries the geometry (e.g. Salzgasse 8).
    for (const f of s.fronts) if (f.bare?.length && !f.members?.length)
      shared.set(f.house, s.fronts.filter((o) => o.members?.length).map((o) => o.house));
    for (const f of s.fronts) { fronts.set(f.house, f); for (const id of f.parts ?? []) skip.add(id); }
  }
  const shops = await json('public/data/shops.json'), facades = await json('public/data/facades.json');
  const rawRoofs = await readFile('public/data/roofs.bin');
  const roofs = M.openRoofs(rawRoofs.buffer.slice(rawRoofs.byteOffset, rawRoofs.byteOffset + rawRoofs.byteLength), await json('public/data/ridges.json'));
  const meta = await json('public/data/context-meta.json');
  buildings = M.recordsOf(city.data, city.roads.context, meta, roofs).records;
  index = M.indexFootprints(buildings);
  const names = M.roofKeys(buildings), byId = new Map(buildings.map((b) => [b.id, b]));
  const list = buildings.filter((b, i) => !skip.has(b.id) && !b.name.startsWith('Stephansdom') && !roofs.merged.has(names[i]) && b.minH < 0.4 && b.h >= 3 && !M.isOpen(b));
  const start = +(keys[1] ?? 0), end = Math.min(list.length, start + +(keys[2] ?? list.length));
  console.error('houses', start, end, 'of', list.length);
  for (let i = start; i < end; i += 48) {
    const records = list.slice(i, Math.min(end, i + 48)), set = new Set(records);
    for (const b of records) for (const id of shared.get(b.id) ?? []) if (byId.has(id)) set.add(byId.get(id));
    const { group } = M.buildBuildings(buildings, (b) => !set.has(b), shops, roofs, facades, { fronts, pieces, brought: skip });
    check('houses-' + i, group, probes(records.filter((b) => !facades[b.id]?.copyOf), 'houses'));
  }
} else for (const key of keys.length ? keys : ['palmenhaus']) {
  if (key === 'palmenhaus') check(key, M.buildPalmenhaus(city.data, []), feet ? probes(buildings.filter((b) => /Palmenhaus|Schmetterlinghaus/.test(b.name)), key) : glasshouse());
  else if (key === 'stephansdom') {
    const parts = city.data.buildings.filter((b) => b.name.startsWith('Stephansdom'));
    const group = new Group();
    for (const share of ['towers', 'choir', 'nave']) group.add(M.buildStephansdom(parts, share).group);
    check(key, group, probes(parts, key));
  } else {
    const { group, ids, skipPredicate } = await raw(key);
    const file = await json('src/geometry/landmarks/' + key + '.json').catch(() => null);
    if (file?.walks) walks[key] = file.walks;
    check(key, group, probes(buildings.filter((b) => ids.has(b.id) || skipPredicate?.(b)), key));
  }
}
process.exit(0);
